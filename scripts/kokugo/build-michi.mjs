// 国語「考え方の道すじ」（入試の記述を、設問を分ける所から見直しまで1手ずつたどる）のデータを作る。
//
// 入力（どれも git に入れない。過去問のページ画像をふくむため）
//   private/kokugo/michi/<学校>-<年>.json … 道すじ（文章はすべて自作）。書き方は content/kokugo/michi.md
//   private/kokugo/michi/pages/<学校>-<年>/p01.jpg … 冊子のページ（scripts/kokugo/michi-pages.py）
// 出力（git に入れない）
//   public/api/kokugo-michi/michi.json・img/<ハッシュ>.jpg … 手元で読むコピー
//   private/kokugo/michi/upload.sql・images.json … 本番に入れる分（npm run kokugo:michi:upload）
// 本番：functions/api/kokugo-michi/[[path]].ts が D1（private_files）と R2（kokugo-michi/img/）から返す（ログインした人だけ）
// build-kokugo.mjs は public/api/kokugo/ と D1 の kokugo/ を消して作り直すので、置き場所を分けている。

import crypto from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SRC = join(ROOT, "private", "kokugo", "michi");
const OUT = join(ROOT, "public", "api", "kokugo-michi");
if (!existsSync(SRC)) {
  console.log("国語の道すじ：private/kokugo/michi/ が無いので作りません");
  process.exit(0);
}

const TYPES = ["split", "range", "line", "think", "reword", "build", "check"];
const errors = [];
const images = new Set();
mkdirSync(join(OUT, "img"), { recursive: true });

function image(path) {
  const buf = readFileSync(path);
  const name = `${crypto.createHash("sha256").update(buf).digest("hex").slice(0, 16)}.jpg`;
  if (!images.has(name)) writeFileSync(join(OUT, "img", name), buf);
  images.add(name);
  return `/api/kokugo-michi/img/${name}`;
}

const exams = readdirSync(SRC)
  .filter((f) => /^[a-z]+-\d{4}\.json$/.test(f))
  .sort()
  .reverse()
  .map((f) => {
    const id = f.replace(".json", "");
    // page は michi-pages.py の切り取りと同じ（130dpi の点）。奇数のページは left、偶数のページは right から始まる
    const { page: P, ...src } = JSON.parse(readFileSync(join(SRC, f), "utf8"));
    const page = (n, where) => {
      const p = join(SRC, "pages", id, `p${String(n).padStart(2, "0")}.jpg`);
      if (existsSync(p)) return image(p);
      errors.push(`${where}: ${n}ページの画像がない`);
      return "";
    };
    let total = 0;
    const questions = src.questions.map((q) => {
      const labels = new Set();
      const items = q.items.map((it) => {
        const where = `${id} 大問${q.no}${it.label}`;
        if (labels.has(it.label)) errors.push(`${where}: 小問が重なっている`);
        labels.add(it.label);
        if (!it.lines || !it.example || !(it.min > 0) || !it.steps?.length || !it.elements?.length) errors.push(`${where}: lines・example・min・steps・elements がいる`);
        if (it.elements.some((e) => !e.role || !e.text || !(e.pt > 0))) errors.push(`${where}: elements に role・text・pt がいる`);
        const points = it.elements.reduce((a, e) => a + e.pt, 0);
        total += points;
        const steps = it.steps.map((s, i) => {
          const at = `${where} の${i + 1}手目`;
          if (!TYPES.includes(s.t) || !s.ask || !s.say) errors.push(`${at}: t・ask・say がいる`);
          if (s.ask?.includes("**")) errors.push(`${at}: ask に ** は使えない`);
          if ((s.say?.split("**").length ?? 1) % 2 === 0) errors.push(`${at}: say の ** が閉じていない`);
          const out = { t: s.t, ask: s.ask, say: s.say };
          if (s.look)
            out.look = s.look.map((l) => {
              const left = l.p % 2 ? P.left : P.right;
              const [x0, x1] = l.x;
              const [y0, y1] = l.y;
              const px = (v) => +((v - left) / P.w).toFixed(4);
              const py = (v) => +((v - P.top) / P.h).toFixed(4);
              if (x0 < left || x1 > left + P.w || y0 < P.top || y1 > P.top + P.h || x0 >= x1 || y0 >= y1) errors.push(`${at}: look の x・y がページの外（${l.p}ページ）`);
              return {
                src: page(l.p, at),
                page: l.p,
                left: px(x0),
                right: px(x1),
                top: py(y0),
                bottom: py(y1),
                w: x1 - x0,
                h: y1 - y0,
                marks: l.marks.map(([x, a, b]) => {
                  if (x < x0 || x > x1 || a < y0 || b > y1 || a >= b) errors.push(`${at}: 線 [${x}, ${a}, ${b}] が切り抜きの外`);
                  return [px(x), py(a), py(b)];
                }),
              };
            });
          return out;
        });
        return { ...it, id: `${id}-${q.no}@${it.label}`, points, steps };
      });
      const min = items.reduce((a, x) => a + x.min, 0);
      if (min > q.minutes) errors.push(`${id} 大問${q.no}: 小問の時間の合計 ${min}分が、大問の ${q.minutes}分をこえている`);
      return { ...q, id: `${id}-${q.no}`, pages: q.pages.map((n) => page(n, `${id} 大問${q.no}`)), items };
    });
    if (total !== src.maxScore) errors.push(`${id}: 点の合計が ${total}（満点は ${src.maxScore}）`);
    return { ...src, id, questions };
  });

if (errors.length) {
  for (const e of errors) console.error(`エラー ${e}`);
  process.exit(1);
}

const json = JSON.stringify({ exams });
writeFileSync(join(OUT, "michi.json"), json);
writeFileSync(join(SRC, "images.json"), JSON.stringify([...images]));
// D1 は1つの文が 100KB までなので小分けにする（functions/api/kokugo-michi がつなぐ）
const CHUNK = 20000;
const now = Date.now();
const sql = ["DELETE FROM private_files WHERE path LIKE 'kokugo-michi/%';"];
for (let i = 0; i * CHUNK < json.length; i++)
  sql.push(`INSERT INTO private_files (path, body, updated_at) VALUES ('kokugo-michi/michi.json~${String(i).padStart(2, "0")}', '${json.slice(i * CHUNK, (i + 1) * CHUNK).replace(/'/g, "''")}', ${now});`);
writeFileSync(join(SRC, "upload.sql"), sql.join("\n") + "\n");

const items = exams.flatMap((e) => e.questions.flatMap((q) => q.items));
console.log(`国語の道すじ：${exams.length}年分・小問 ${items.length}・${items.reduce((a, x) => a + x.steps.length, 0)}手・画像 ${images.size}枚`);
