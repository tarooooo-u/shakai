// 理科「考え方の道すじ」（入試の大問を、線を引く所・考えること・確かめ方の順にたどる）のデータを作る。
//
// 入力（どれも git に入れない。過去問のページ画像をふくむため）
//   private/rika/michi/<学校>-<年>.json … 道すじ（手で書く。文章はすべて自作）。書き方は content/rika/README.md
//   private/rika/michi/pages/<学校>-<年>/p01.jpg … 冊子のページ（scripts/rika/michi-pages.py）
// 出力（git に入れない）
//   public/api/rika/michi.json・public/api/rika/img/<ハッシュ>.jpg … 手元で読むコピー
//   private/rika/michi/upload.sql・images.json … 本番に入れる分（npm run rika:upload）
// 本番：functions/api/rika/[[path]].ts が D1（private_files）と R2（rika/img/）から返す（ログインした人だけ）

import crypto from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { FIGURES } from "./michi-figures.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SRC = join(ROOT, "private", "rika", "michi");
const OUT = join(ROOT, "public", "api", "rika");
if (!existsSync(SRC)) {
  console.log("理科の道すじ：private/rika/michi/ が無いので作りません");
  process.exit(0);
}

// michi-pages.py の切り取りと同じ（見開き 130dpi の点）。1ページずつのスキャンは JSON の page で変える（縦横の比は同じにする）
const SPREAD = { left: 100, right: 1030, top: 95, w: 760, h: 1120 };
const TYPES = ["line", "think", "calc", "check"];
const errors = [];
const images = new Set();
mkdirSync(join(OUT, "img"), { recursive: true });

function image(path) {
  const buf = readFileSync(path);
  const name = `${crypto.createHash("sha256").update(buf).digest("hex").slice(0, 16)}.jpg`;
  if (!images.has(name)) writeFileSync(join(OUT, "img", name), buf);
  images.add(name);
  return `/api/rika/img/${name}`;
}

const exams = readdirSync(SRC)
  .filter((f) => /^[a-z]+-\d{4}\.json$/.test(f))
  .sort()
  .reverse()
  .map((f) => {
    const id = f.replace(".json", "");
    const { page: crop, ...src } = JSON.parse(readFileSync(join(SRC, f), "utf8"));
    const PAGE = crop ?? SPREAD;
    if (Math.abs(PAGE.w / PAGE.h - SPREAD.w / SPREAD.h) > 0.001) errors.push(`${id}: page の縦横の比が ${SPREAD.w}:${SPREAD.h} とちがう`);
    const page = (n, where) => {
      const p = join(SRC, "pages", id, `p${String(n).padStart(2, "0")}.jpg`);
      if (existsSync(p)) return image(p);
      errors.push(`${where}: ${n}ページの画像がない`);
      return "";
    };
    return {
      ...src,
      id,
      questions: src.questions.map((q) => {
        const labels = new Set();
        return {
          ...q,
          id: `${id}-${q.no}`,
          pages: q.pages.map((n) => page(n, `${id} 大問${q.no}`)),
          items: q.items.map((it) => {
            const where = `${id} 大問${q.no}${it.label}`;
            if (labels.has(it.label)) errors.push(`${where}: 小問が重なっている`);
            labels.add(it.label);
            if (!["A", "B", "C"].includes(it.rank)) errors.push(`${where}: rank は A・B・C`);
            if (!it.answer || !(it.min > 0) || !it.steps?.length) errors.push(`${where}: answer・min・steps がいる`);
            return {
              ...it,
              id: `${id}-${q.no}@${it.label}`,
              steps: it.steps.map((s, i) => {
                const at = `${where} の${i + 1}手目`;
                if (!TYPES.includes(s.t) || !s.ask || !s.say) errors.push(`${at}: t・ask・say がいる`);
                if (s.fig && !FIGURES[s.fig]) errors.push(`${at}: 図「${s.fig}」がない`);
                const out = { t: s.t, ask: s.ask, say: s.say };
                if (s.fig && FIGURES[s.fig]) out.fig = FIGURES[s.fig]();
                if (s.look) {
                  const left = s.look.p % 2 ? PAGE.left : PAGE.right;
                  const [y0, y1] = s.look.y;
                  const pos = (v, from, size) => +((v - from) / size).toFixed(4);
                  if (!q.pages.includes(s.look.p) || y0 < PAGE.top || y1 > PAGE.top + PAGE.h || y0 >= y1) errors.push(`${at}: look のページか y がおかしい`);
                  // 位置はページの横はば・高さを 1 とした数にする
                  out.look = {
                    src: page(s.look.p, at),
                    page: s.look.p,
                    top: pos(y0, PAGE.top, PAGE.h),
                    bottom: pos(y1, PAGE.top, PAGE.h),
                    marks: s.look.marks.map(([x0, y, x1]) => {
                      if (x0 < left - 5 || x1 > left + PAGE.w || x0 >= x1 || y < y0 || y > y1) errors.push(`${at}: 線 [${x0}, ${y}, ${x1}] が切り抜きの外`);
                      return [pos(x0, left, PAGE.w), pos(y, PAGE.top, PAGE.h), pos(x1, left, PAGE.w)];
                    }),
                  };
                }
                return out;
              }),
            };
          }),
        };
      }),
    };
  });

for (const e of exams)
  for (const q of e.questions) {
    const sum = q.items.filter((x) => x.rank !== "C").reduce((a, x) => a + x.min, 0);
    if (sum > q.minutes) errors.push(`${q.id}: A・B の時間の合計 ${sum}分が、大問の ${q.minutes}分をこえている`);
  }
if (errors.length) {
  for (const e of errors) console.error(`エラー ${e}`);
  process.exit(1);
}

const json = JSON.stringify({ exams });
writeFileSync(join(OUT, "michi.json"), json);
writeFileSync(join(SRC, "images.json"), JSON.stringify([...images]));
// D1 は1つの文が 100KB までなので小分けにする（functions/api/rika がつなぐ）
const CHUNK = 20000;
const now = Date.now();
const sql = ["DELETE FROM private_files WHERE path LIKE 'rika/%';"];
for (let i = 0; i * CHUNK < json.length; i++)
  sql.push(`INSERT INTO private_files (path, body, updated_at) VALUES ('rika/michi.json~${String(i).padStart(2, "0")}', '${json.slice(i * CHUNK, (i + 1) * CHUNK).replace(/'/g, "''")}', ${now});`);
writeFileSync(join(SRC, "upload.sql"), sql.join("\n") + "\n");

const items = exams.flatMap((e) => e.questions.flatMap((q) => q.items));
console.log(`理科の道すじ：${exams.length}年分・小問 ${items.length}・${items.reduce((a, x) => a + x.steps.length, 0)}手・画像 ${images.size}枚`);
