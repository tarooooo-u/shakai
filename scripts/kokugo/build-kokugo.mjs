// 国語（過去問の選択肢）のデータを作る。
//
// 入力（どちらも private/ の下＝git に入れない。過去問の本文・選択肢をふくむため）
//   private/kokugo/draft/<学校>-<年>-<回>.json … scripts/kokugo/pdf-draft.py が PDF から作った下書き（本文・設問・選択肢）
//   private/kokugo/<学校>/<年>-<回>.json       … 正解・わな・ダメな部分・型・解説（手で書く）
// 出力
//   public/api/kokugo/index.json, <試験id>.json … 手元（npm run dev）で読むためのコピー（git に入れない）
//   private/kokugo/upload.sql                    … 本番の D1 に入れる SQL（npm run kokugo:upload）
//
// 本番（Cloudflare Pages）は GitHub から組み立てるので private/ が無い。画面は /api/kokugo/*.json を
// functions/api/kokugo/[file].ts から読む（D1 の private_files 表。ログインした人だけ）。
// private/kokugo が無いときは何もしない。

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SRC = join(ROOT, "private", "kokugo");
const OUT = join(ROOT, "public", "api", "kokugo");

// lib/kokugo/rules.ts の RULE_IDS と同じ
const RULE_IDS = ["matome", "dankai", "zenbu", "zure", "tsuyosa", "jiku", "shin"];
const SCHOOLS = { kaisei: "開成", kaijo: "海城", shibumaku: "渋幕" };
// 1年に1回しか試験がない学校（開成・渋幕）は「2026年」とだけ出す（海城は「2026年 ①」）
const ONE_ROUND = new Set(["kaisei", "shibumaku"]);
const ROUND = ["", "①", "②"];
const KANSUJI = ["", "一", "二", "三"];

if (!existsSync(SRC)) {
  console.log("kokugo: private/kokugo が無いので、国語のデータは作りません");
  process.exit(0);
}

const errors = [];
const warnings = [];
const tests = [];

/** 空白・改行を落とした文字列と、元の位置への対応 */
function squeeze(s) {
  let out = "";
  const map = [];
  for (let i = 0; i < s.length; i++) {
    if (/\s/.test(s[i])) continue;
    out += s[i];
    map.push(i);
  }
  return { out, map };
}

/** 本文の中で傍線の文を探す。「〜」で略されていたら最初と最後で探す。見つかれば [start, end)（元の text の位置） */
function locate(text, line) {
  if (!line) return null;
  const t = squeeze(text);
  const find = (head, tail) => {
    const a = t.out.indexOf(head);
    if (a < 0) return null;
    let b = a + head.length;
    if (tail) {
      const c = t.out.indexOf(tail, b);
      if (c < 0 || c - b > 400) return null;
      b = c + tail.length;
    }
    return [t.map[a], t.map[b - 1] + 1];
  };
  // 設問文では、本文の「」が『』になっている
  const s = line.replace(/\s/g, "").replace(/『/g, "「").replace(/』/g, "」");
  const [head, tail] = s.split(/[〜～]/);
  return (
    find(head, tail) ??
    // 「〜」が抜けている・本文と少しちがうときは、最初と最後の数字で探す
    (s.length > 16 ? find(s.slice(0, 8), s.slice(-8)) : null)
  );
}

/** 設問文から傍線部の文（「…」の中）を取り出す */
function lineOf(ask) {
  const m = ask.match(/線部[^「]{0,6}「(.+?)」[0-9０-９]*(?:とある|・|と)/);
  return m ? m[1] : "";
}

for (const school of readdirSync(SRC)) {
  if (!(school in SCHOOLS)) continue;
  for (const f of readdirSync(join(SRC, school)).filter((f) => /^\d{4}-\d\.json$/.test(f)).sort()) {
    const where = `${school}/${f}`;
    const meta = JSON.parse(readFileSync(join(SRC, school, f), "utf8"));
    const id = `${school}-${meta.year}-${meta.round}`;
    const draftPath = join(SRC, "draft", `${id}.json`);
    if (!existsSync(draftPath)) {
      errors.push(`${where}: 下書き ${id}.json がありません（scripts/kokugo/pdf-draft.py で作る）`);
      continue;
    }
    const draft = JSON.parse(readFileSync(draftPath, "utf8"));
    const parts = [];
    for (const dp of draft.parts) {
      const kind = meta.kinds?.[dp.no] ?? "";
      const questions = [];
      for (const p of meta.picks.filter((p) => Number(p.q.split("-")[0]) === dp.no)) {
        const at = `${where} ${p.q}`;
        const qn = Number(p.q.split("-")[1]);
        const dq = dp.questions.find((q) => q.q === qn);
        if (!dq) {
          errors.push(`${at}: 下書きにこの設問がありません`);
          continue;
        }
        const a = dq.options[p.a];
        const t = dq.options[p.t];
        if (!a || !t) errors.push(`${at}: 選択肢 ${p.a}・${p.t} が下書きにありません`);
        if (p.a === p.t) errors.push(`${at}: 正解とわなが同じです`);
        for (const b of p.bad ?? []) if (t && !t.includes(b)) errors.push(`${at}: ダメな部分「${b}」がわな（${p.t}）の中にありません`);
        if (!p.bad?.length) errors.push(`${at}: ダメな部分（bad）がありません`);
        for (const ty of p.types ?? []) if (!RULE_IDS.includes(ty)) errors.push(`${at}: 型「${ty}」がありません（${RULE_IDS.join("・")}）`);
        if (!p.types?.length) errors.push(`${at}: 型（types）がありません`);
        if (!p.note) errors.push(`${at}: 解説（note）がありません`);
        if (!a || !t) continue;
        const ask = dq.ask.replace(/^線部/, "――線部");
        // 設問文から取れないとき（「〜」が抜けた等）は、問題データに line を書く
        const line = p.line ?? lineOf(dq.ask);
        const span = locate(dp.text, line);
        // 傍線のない設問（本文全体について聞くもの）は、見つからなくてよい
        if (!span && (line || dq.ask.includes("線部"))) warnings.push(`${at}: 傍線の文が本文で見つかりません（${line.slice(0, 20) || "設問文に「」なし"}）`);
        questions.push({
          id: `${id}-${dp.no}-${qn}`,
          q: qn,
          ask,
          line,
          span,
          options: [
            { label: p.a, text: a },
            { label: p.t, text: t },
          ].sort((x, y) => x.label.localeCompare(y.label)),
          answer: p.a,
          trap: p.t,
          bad: p.bad,
          types: p.types,
          note: p.note,
          ...(p.check ? { check: p.check } : {}),
        });
      }
      // 記述（要素チェック）。要素・解答例は自作の文（公式の解答は写さない）
      const kijutsu = [];
      for (const k of (meta.kijutsu ?? []).filter((k) => Number(k.q.split("-")[0]) === dp.no)) {
        const at = `${where} ${k.q}（記述）`;
        const qn = Number(k.q.split("-")[1]);
        const dq = dp.questions.find((q) => q.q === qn);
        if (!dq) {
          errors.push(`${at}: 下書きにこの設問がありません`);
          continue;
        }
        if (Object.keys(dq.options ?? {}).length) errors.push(`${at}: 選択肢のある設問です`);
        if (!k.elements?.length) errors.push(`${at}: 要素（elements）がありません`);
        for (const e of k.elements ?? []) if (!e.role || !e.text) errors.push(`${at}: 要素には role と text が要ります`);
        if (!k.example) errors.push(`${at}: 解答例（example）がありません`);
        if (!k.form) errors.push(`${at}: 答えの形（form。文の終わり・条件）がありません`);
        if (!k.note) errors.push(`${at}: 解説（note）がありません`);
        const line = k.line ?? lineOf(dq.ask);
        const span = locate(dp.text, line);
        if (!span && (line || dq.ask.includes("線部"))) warnings.push(`${at}: 傍線の文が本文で見つかりません（${line.slice(0, 20) || "設問文に「」なし"}）`);
        kijutsu.push({
          id: `${id}-${dp.no}-${qn}`,
          q: qn,
          ask: dq.ask.replace(/^線部/, "――線部"),
          line,
          span,
          conditions: k.conditions ?? [],
          elements: k.elements.map((e) => ({ role: e.role, text: e.text, ...(e.hint ? { hint: e.hint } : {}) })),
          form: k.form,
          example: k.example,
          note: k.note,
        });
      }
      if (!questions.length && !kijutsu.length) continue;
      questions.sort((x, y) => x.q - y.q);
      kijutsu.sort((x, y) => x.q - y.q);
      parts.push({ no: dp.no, kind, lead: dp.lead.length >= 20 ? dp.lead : "", text: dp.text, questions, ...(kijutsu.length ? { kijutsu } : {}) });
    }
    tests.push({ id, school, year: meta.year, round: meta.round, label: ONE_ROUND.has(school) ? `${meta.year}年` : `${meta.year}年 ${ROUND[meta.round]}`, parts });
  }
}

for (const w of warnings) console.warn(`注意 ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`エラー ${e}`);
  process.exit(1);
}

tests.sort((a, b) => b.year - a.year || a.round - b.round);
const index = {
  schools: Object.entries(SCHOOLS)
    .map(([id, name]) => ({
      id,
      name,
      tests: tests
        .filter((t) => t.school === id)
        .map((t) => ({
          id: t.id,
          year: t.year,
          round: t.round,
          label: t.label,
          parts: t.parts.filter((p) => p.questions.length).map((p) => ({ no: p.no, kind: p.kind, title: `大問${KANSUJI[p.no]}`, ids: p.questions.map((q) => q.id) })),
        })),
    }))
    .filter((s) => s.tests.length),
  // 型ごとに解くときに使う（どの試験のファイルを読めばよいか）
  questions: tests.flatMap((t) => t.parts.flatMap((p) => p.questions.map((q) => ({ id: q.id, test: t.id, types: q.types })))),
  // 記述ドリル（要素チェック）の問題。part＝大問、n＝チェックの数（要素＋答えの形）
  kijutsu: tests.flatMap((t) => t.parts.flatMap((p) => (p.kijutsu ?? []).map((k) => ({ id: k.id, test: t.id, part: p.no, q: k.q, n: k.elements.length + 1 })))),
};

const files = { "index.json": index, ...Object.fromEntries(tests.map((t) => [`${t.id}.json`, t])) };
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const [name, body] of Object.entries(files)) writeFileSync(join(OUT, name), JSON.stringify(body));

const sq = (s) => `'${s.replace(/'/g, "''")}'`;
const now = Date.now();
const sql = [
  "DELETE FROM private_files WHERE path LIKE 'kokugo/%';",
  ...Object.entries(files).map(([name, body]) => `INSERT INTO private_files (path, body, updated_at) VALUES (${sq(`kokugo/${name}`)}, ${sq(JSON.stringify(body))}, ${now});`),
].join("\n");
writeFileSync(join(SRC, "upload.sql"), sql + "\n");

const count = index.questions.length;
console.log(`kokugo: ${tests.length}回分・${count}問・記述 ${index.kijutsu.length}問（型：${RULE_IDS.map((r) => `${r} ${index.questions.filter((q) => q.types.includes(r)).length}`).join("・")}）`);
