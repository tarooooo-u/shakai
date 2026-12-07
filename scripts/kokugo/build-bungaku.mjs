// 国語・文学史ドリル：content/kokugo/bungaku/works.csv・authors.csv を検証して data/kokugo/bungaku.generated.json を作る。
// `npm run questions` の中で走る。問題（作品→作者・説明→作品・作品→時代・説明→作家・作家→作品）は画面で表から作る（lib/kokugo/bungaku.ts）。
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "csv-parse/sync";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIR = join(ROOT, "content", "kokugo", "bungaku");
const OUT = join(ROOT, "data", "kokugo", "bungaku.generated.json");

// lib/kokugo/bungaku.ts の ERAS と同じ
const ERAS = ["奈良", "平安", "鎌倉", "室町", "江戸", "明治", "大正", "昭和（戦前）", "昭和（戦後）", "平成以降", "外国"];
const ROLES = ["作者", "編者", "撰者", "筆録"];
const KANA = /^[ぁ-ゖァ-ヺー・＝]+$/;

const errors = [];
const warnings = [];

function read(file) {
  const text = readFileSync(join(DIR, file), "utf8");
  if (text.includes("�")) {
    console.error(`content/kokugo/bungaku/${file}: 文字化けしています。Excel では「CSV UTF-8（コンマ区切り）」で保存してください`);
    process.exit(1);
  }
  const [head, ...rows] = parse(text, { bom: true, relax_column_count: true, skip_empty_lines: true, info: true });
  const header = head.record.map((h) => h.trim());
  return rows
    .map(({ record, info }) => ({ r: Object.fromEntries(header.map((h, i) => [h, (record[i] ?? "").trim()])), line: info.lines }))
    .filter(({ r }) => Object.values(r).some(Boolean));
}

// ───── 作家 ─────
const authors = [];
const authorByName = new Map();
for (const { r, line } of read("authors.csv")) {
  const err = (m) => errors.push(`authors.csv ${line}行目（${r["作家"] || r.id}）: ${m}`);
  if (!/^a\d{3}$/.test(r.id)) err("id は a001 の形");
  if (authors.some((a) => a.id === r.id)) err(`id ${r.id} が重複`);
  const name = r["作家"];
  if (!name) err("作家が空");
  if (authorByName.has(name)) err(`作家「${name}」が重複`);
  if (!KANA.test(r["よみ"])) err("よみは ひらがな（カタカナ・「・」「＝」も可）");
  if (!ERAS.includes(r["時代"])) err(`時代は ${ERAS.join(" / ")} のどれか`);
  if (!r["分野"]) err("分野が空");
  const note = r["説明"];
  if (!note) err("説明が空");
  if (name && note.includes(name)) err("説明に答えの作家名が入っている");
  const a = { id: r.id, name, yomi: r["よみ"], era: r["時代"], field: r["分野"], note, works: [] };
  if (r["確認"]) a.checked = r["確認"];
  authors.push(a);
  authorByName.set(name, a);
}

// ───── 作品 ─────
const works = [];
const seenTitle = new Map();
for (const { r, line } of read("works.csv")) {
  const err = (m) => errors.push(`works.csv ${line}行目（${r["作品"] || r.id}）: ${m}`);
  if (!/^w\d{3}$/.test(r.id)) err("id は w001 の形");
  if (works.some((w) => w.id === r.id)) err(`id ${r.id} が重複`);
  const title = r["作品"];
  if (!title) err("作品が空");
  if (seenTitle.has(title)) err(`作品「${title}」は ${seenTitle.get(title)} と重複`);
  seenTitle.set(title, r.id);
  if (!KANA.test(r["よみ"].replace(/[、]/g, ""))) err("よみは ひらがな（カタカナ・「・」も可）");
  const author = r["作家"];
  const role = r["関わり"];
  if (author && !ROLES.includes(role)) err(`作家があるときは、関わりを ${ROLES.join(" / ")} のどれかにする`);
  if (!author && role) err("作家が空なのに関わりがある（作者不明なら両方空）");
  const era = r["時代"];
  if (!ERAS.includes(era)) err(`時代は ${ERAS.join(" / ")} のどれか`);
  const country = r["国"];
  if (era === "外国" && !country) err("外国の作品は国を書く");
  if (era !== "外国" && country) err("国は外国の作品だけに書く");
  if (!r["ジャンル"]) err("ジャンルが空");
  const year = r["年"];
  if (!/^\d{3,4}/.test(year)) err("年は 1905 / 1000ごろ / 1929〜1935 のように数字から書く");
  const note = r["説明"];
  if (!note) err("説明が空");
  if (title && note.includes(title)) err("説明に答えの作品名が入っている");
  if (author && note.includes(author)) err("説明に作家名が入っている");
  const w = { id: r.id, title, yomi: r["よみ"], author, role, era, country, genre: r["ジャンル"], year, note };
  if (r["確認"]) w.checked = r["確認"];
  works.push(w);
  const a = authorByName.get(author);
  if (a) {
    a.works.push(r.id);
    if (a.era !== era && a.era !== "外国" && era !== "外国") {
      // 作家の時代は「主に活やくした時代」。作品の時代とずれてよいが、大きくずれていたら知らせる
      const d = Math.abs(ERAS.indexOf(a.era) - ERAS.indexOf(era));
      if (d > 2) warnings.push(`works.csv ${line}行目（${title}）: 作家「${author}」の時代（${a.era}）と作品の時代（${era}）が離れている`);
    }
  }
}

for (const a of authors) if (a.works.length === 0 && !["俳句", "短歌", "和歌", "詩", "児童文学"].includes(a.field) && a.era !== "外国")
  warnings.push(`authors.csv（${a.name}）: 作品が1つもない（「作家→作品」の問題が作れない）`);

// ───── 師弟関係の図（lineage.json）─────
const lineage = JSON.parse(readFileSync(join(DIR, "lineage.json"), "utf8").replace(/^﻿/, "")).groups;
const groupIds = new Set();
for (const g of lineage) {
  const err = (m) => errors.push(`lineage.json（${g.title || g.id}）: ${m}`);
  if (!/^[a-z0-9-]+$/.test(g.id ?? "")) err("id は英小文字・数字・- で書く（記録のキー）");
  if (groupIds.has(g.id)) err(`id ${g.id} が重複`);
  groupIds.add(g.id);
  if (!g.title) err("title が空");
  if (!Array.isArray(g.roots) || g.roots.length === 0) err("roots が空");
  const names = new Set();
  const walk = (n, depth) => {
    if (!n.name) err("name が空の人がいる");
    if (names.has(n.name)) err(`「${n.name}」が2回出てくる`);
    names.add(n.name);
    if (!/^\d{3,4}〜\d{3,4}$/.test(n.years ?? "")) err(`「${n.name}」の years（生年〜没年。例 1867〜1916）がない・形がちがう`);
    if (depth > 0 && n.rel === undefined) err(`「${n.name}」に rel（上の人との関係）がない`);
    if (n.desc && n.name && n.desc.includes(n.name)) err(`「${n.name}」の desc に名前が入っている`);
    for (const c of n.children ?? []) walk(c, depth + 1);
  };
  for (const r of g.roots ?? []) walk(r, 0);
}

for (const w of warnings) console.warn(`注意: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`エラー: ${e}`);
  console.error(`文学史：エラー ${errors.length} 件`);
  process.exit(1);
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ works, authors, lineage }) + "\n");
console.log(`文学史：作品 ${works.length}・作家 ${authors.length}・師弟の図 ${lineage.length} → data/kokugo/bungaku.generated.json`);
