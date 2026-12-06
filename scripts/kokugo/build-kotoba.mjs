// 国語・ことば知識ドリル：content/kokugo/kotoba/questions.csv を検証して data/kokugo/kotoba.generated.json を作る。
// `npm run questions` の中で走る。分野は kanji（同じ漢字・同じ意味）・hyogen（表現技法）・haiku（俳句・短歌）・kanyo（慣用句・ことわざ）。
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const FILE = join(ROOT, "content", "kokugo", "kotoba", "questions.csv");
const OUT = join(ROOT, "data", "kokugo", "kotoba.generated.json");

// lib/kokugo/kotoba.ts の FIELDS と同じ
const FIELDS = ["kanji", "hyogen", "haiku", "kanyo"];

const text = readFileSync(FILE, "utf8");
if (text.includes("�")) {
  console.error("content/kokugo/kotoba/questions.csv: 文字化けしています。Excel では「CSV UTF-8（コンマ区切り）」で保存してください");
  process.exit(1);
}
const [head, ...rows] = parse(text, { bom: true, relax_column_count: true, skip_empty_lines: true, info: true });
const header = head.record.map((h) => h.trim());

const errors = [];
const questions = [];
const seenAsk = new Map();
for (const { record, info } of rows) {
  const r = Object.fromEntries(header.map((h, i) => [h, (record[i] ?? "").trim()]));
  if (!Object.values(r).some(Boolean)) continue;
  const err = (m) => errors.push(`questions.csv ${info.lines}行目（${r.id}）: ${m}`);
  if (!/^c\d{3,4}$/.test(r.id)) err("id は c001 の形");
  if (questions.some((q) => q.id === r.id)) err(`id ${r.id} が重複`);
  if (!FIELDS.includes(r["分野"])) err(`分野は ${FIELDS.join(" / ")} のどれか`);
  const ask = r["問題"];
  if (!ask) err("問題が空");
  if (seenAsk.has(ask)) err(`問題が ${seenAsk.get(ask)} と同じ`);
  seenAsk.set(ask, r.id);
  const answer = r["答え"];
  const wrong = [r["誤答1"], r["誤答2"], r["誤答3"]];
  if (!answer || wrong.some((w) => !w)) err("答えと誤答3つをそろえる");
  if (new Set([answer, ...wrong]).size !== 4) err("選択肢4つに同じものがある");
  if (!r["解説"]) err("解説が空");
  const q = { id: r.id, field: r["分野"], ask, answer, wrong, note: r["解説"] };
  if (r["確認"]) q.checked = r["確認"];
  questions.push(q);
}

if (errors.length) {
  for (const e of errors) console.error(`エラー: ${e}`);
  console.error(`ことば知識：エラー ${errors.length} 件`);
  process.exit(1);
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ questions }) + "\n");
const count = Object.fromEntries(FIELDS.map((f) => [f, questions.filter((q) => q.field === f).length]));
console.log(`ことば知識：${questions.length}問（${FIELDS.map((f) => `${f} ${count[f]}`).join("・")}） → data/kokugo/kotoba.generated.json`);
