// 国語・語彙ドリル：content/kokugo/goi/list.csv（保護者の語彙リストから取りこんだ語）と extra.csv（追加した語）を
// 検証して data/kokugo/goi.generated.json を作る。`npm run questions` の中で走る。
// 問題（意味を選ぶ・用例に入る語を選ぶ）は画面で表から作る（lib/kokugo/goi.ts）。
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIR = join(ROOT, "content", "kokugo", "goi");
const OUT = join(ROOT, "data", "kokugo", "goi.generated.json");

// lib/kokugo/goi.ts と同じ
const LEVELS = ["A", "B", "C"];
const KINDS = ["ことば", "慣用句", "四字熟語", "カタカナ語"];
const SETS = ["", "物語", "まちがえやすい"];

const errors = [];
let noBlank = 0;
let selfInMeaning = 0;

function read(file) {
  const text = readFileSync(join(DIR, file), "utf8");
  if (text.includes("�")) {
    console.error(`content/kokugo/goi/${file}: 文字化けしています。Excel では「CSV UTF-8（コンマ区切り）」で保存してください`);
    process.exit(1);
  }
  const [head, ...rows] = parse(text, { bom: true, relax_column_count: true, skip_empty_lines: true, info: true });
  const header = head.record.map((h) => h.trim());
  return rows
    .map(({ record, info }) => ({ r: Object.fromEntries(header.map((h, i) => [h, (record[i] ?? "").trim()])), line: info.lines }))
    .filter(({ r }) => Object.values(r).some(Boolean));
}

/** 選択肢をそろえるための、語の形（動くことば・ようすのことば など） */
function shapeOf(word, kind) {
  if (kind !== "ことば") return kind;
  if (word.endsWith("的")) return "的";
  if (/する$/.test(word)) return "動";
  if (/(しい|ない|い)$/.test(word)) return "形";
  if (/[うくぐすつぬぶむる]$/.test(word)) return "動";
  if (/[にと]$/.test(word) && word.length >= 3) return "副";
  return "名";
}

const words = [];
const seen = new Map();
for (const [file, idRe, idForm] of [["list.csv", /^g\d{4}$/, "g0001"], ["extra.csv", /^m\d{3}$/, "m001"]]) {
  for (const { r, line } of read(file)) {
    const word = r["語"];
    const err = (m) => errors.push(`${file} ${line}行目（${word || r.id}）: ${m}`);
    if (!idRe.test(r.id)) err(`id は ${idForm} の形`);
    if (words.some((w) => w.id === r.id)) err(`id ${r.id} が重複`);
    if (!word) err("語が空");
    if (seen.has(word)) err(`語「${word}」が ${seen.get(word)} と重複`);
    seen.set(word, `${file} の ${r.id}`);
    const level = r["レベル"];
    if (!LEVELS.includes(level)) err(`レベルは ${LEVELS.join(" / ")} のどれか`);
    const kind = r["種類"];
    if (!KINDS.includes(kind)) err(`種類は ${KINDS.join(" / ")} のどれか`);
    const set = r["セット"];
    if (!SETS.includes(set)) err(`セットは 空 / ${SETS.filter(Boolean).join(" / ")} のどれか`);
    let mean = r["意味"];
    if (!mean) err("意味が空");
    // 意味の最後の（「一抹の不安」の形で使う）のような使い方の注意は、選択肢から外して解説にだけ出す
    let use = "";
    const tail = mean.match(/（[^（）]*）$/);
    if (tail && mean.length > tail[0].length) {
      use = tail[0].slice(1, -1);
      mean = mean.slice(0, -tail[0].length);
    }
    if (word && mean.includes(word)) selfInMeaning++;
    // 用例は、語の入るところを ● にした文か、〔 〕でかこんだ文（〔気をもん〕だ のように、文の中での形を書く）。
    // 語の入るところが1つのときだけ「用例に入る語」の問題を出す
    let ex = r["用例"];
    let form = "";
    const marked = ex.match(/〔([^〕]+)〕/g) ?? [];
    if (marked.length > 1 || (marked.length && ex.includes("●"))) err("用例の 〔 〕 は1か所だけにし、● とまぜない");
    if (marked.length === 1) {
      form = marked[0].slice(1, -1);
      ex = ex.replace(marked[0], "●".repeat(form.length));
    }
    const runs = ex.match(/●+/g) ?? [];
    if (runs.length !== 1) noBlank++;
    const shape = shapeOf(word, kind);
    // ● だけのときは、形の変わらない語で長さが同じなら、そのまま入るとみなす
    if (!form && runs.length === 1 && runs[0].length === word.length && !["動", "形", "慣用句"].includes(shape)) form = word;
    const w = { id: r.id, word, level, kind, shape, mean, ex: runs.length === 1 ? ex : "" };
    if (use) w.use = use;
    if (form) w.form = form;
    if (set) w.set = set;
    if (r["確認"]) w.checked = r["確認"];
    words.push(w);
  }
}

if (selfInMeaning) console.warn(`注意: 語彙：意味の中に語そのものが入っているものが ${selfInMeaning} 語（「意味を選ぶ」で答えがわかってしまう）`);
if (noBlank) console.warn(`注意: 語彙：用例に ● がない（または2か所以上）ものが ${noBlank} 語（「用例に入る語」は出さない）`);
if (errors.length) {
  for (const e of errors) console.error(`エラー: ${e}`);
  console.error(`語彙：エラー ${errors.length} 件`);
  process.exit(1);
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ words }) + "\n");
console.log(`語彙：${words.length} 語 → data/kokugo/goi.generated.json`);
