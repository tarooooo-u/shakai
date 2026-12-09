// 社会の記述ドリル：content/kijutsu/questions.json を検証して data/kijutsu.generated.json を作る。
// `npm run questions` で、問題データ（data/questions.generated.json）を作ったあとに走る。
// 問題・資料・要素・解答例・解説はすべて自作（入試の問題文・図表は使わない）。書式は content/README.md の「記述ドリル」
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "content", "kijutsu", "questions.json");
const QUESTIONS = JSON.parse(readFileSync(join(ROOT, "data", "questions.generated.json"), "utf8"));
const UNITS = JSON.parse(readFileSync(join(ROOT, "content", "units.json"), "utf8"));
const OUT = join(ROOT, "data", "kijutsu.generated.json");

const FIELDS = { 歴史: "history", 地理: "geography", 公民: "civics", 時事: "current" };
// 記述の型（渋幕などの入試でよく出る形）
const TYPES = ["資料を読む", "知識でなぜ", "身近なしくみ", "立場で説明", "言い切れない", "条件でしぼる"];

const errors = [];
const QUESTION_IDS = new Set(QUESTIONS.map((q) => q.id));
const list = JSON.parse(readFileSync(FILE, "utf8"));
const seen = new Set();
const out = [];

for (const [i, q] of list.entries()) {
  const at = `questions.json ${i + 1}問目（${q.id ?? "id なし"}）`;
  const err = (m) => errors.push(`${at}: ${m}`);
  if (!/^d\d{3}$/.test(q.id ?? "")) err("id は d001 の形");
  if (seen.has(q.id)) err(`id ${q.id} が重複`);
  seen.add(q.id);
  const field = FIELDS[q.field];
  if (!field) err(`field は ${Object.keys(FIELDS).join(" / ")} のどれか`);
  if (field && !UNITS[field]?.includes(q.unit)) err(`unit「${q.unit}」は content/units.json の ${q.field} にない`);
  if (!TYPES.includes(q.type)) err(`type は ${TYPES.join(" / ")} のどれか`);
  if (!q.ask?.trim()) err("ask（問い）が空");
  if (!Array.isArray(q.elements) || q.elements.length < 1) err("elements（要素）が1つもない");
  for (const e of q.elements ?? []) if (!e.text?.trim()) err("要素の text が空");
  if (!q.form?.trim()) err("form（答えの形）が空");
  if (!q.example?.trim()) err("example（解答例）が空");
  if (!q.note?.trim()) err("note（解説）が空");
  const m = q.material;
  if (m) {
    if (!m.text && !m.table && !m.items && !m.bars) err("material には text・table・items・bars のどれかを書く");
    if (m.bars) {
      const n = m.bars.series?.length ?? 1;
      if (!Array.isArray(m.bars.rows) || !m.bars.rows.length) err("material.bars.rows が空");
      for (const r of m.bars.rows ?? []) {
        if (!Array.isArray(r) || typeof r[0] !== "string" || r.length !== n + 1 || r.slice(1).some((v) => typeof v !== "number"))
          err(`material.bars.rows の行は [見出し, 数字×${n}]：${JSON.stringify(r)}`);
      }
    }
    if (m.table && (!Array.isArray(m.table) || m.table.some((r) => !Array.isArray(r)))) err("material.table は行の配列（[[見出し…], [値…]]）");
  }
  for (const id of q.related ?? []) if (!QUESTION_IDS.has(id)) err(`related の ${id} という問題がない`);
  out.push({
    id: q.id,
    field,
    unit: q.unit,
    type: q.type,
    ask: q.ask.trim(),
    ...(m && { material: m }),
    conditions: q.conditions ?? [],
    elements: (q.elements ?? []).map((e) => ({ role: e.role ?? "要素", text: e.text })),
    form: q.form,
    example: q.example,
    note: q.note,
    related: q.related ?? [],
  });
}

if (errors.length) {
  console.error(`content/kijutsu/questions.json にまちがいがあります：\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
writeFileSync(OUT, JSON.stringify(out));
const count = (f) => out.filter((q) => q.field === f).length;
console.log(`記述ドリル：${out.length}問（歴史 ${count("history")} / 地理 ${count("geography")} / 公民 ${count("civics")} / 時事 ${count("current")}）`);
