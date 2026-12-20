// データシート：content/sheets/*.json を検証して data/sheets.generated.json を作る。
// `npm run questions` で問題データといっしょに走る。書き方は content/README.md の「データシート」。
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "content", "sheets");
const OUT = join(ROOT, "data", "sheets.generated.json");
const UNITS = JSON.parse(readFileSync(join(ROOT, "content", "units.json"), "utf8"));
const KINDS = ["tree", "cards", "bars", "lines"];
// かくし方の hide に書ける種類（lib/sheets.ts の cellsOf と同じ）
const FIELDS = { tree: ["name", "desc"], cards: ["title", "label", "value"], bars: ["series", "value", "row"], lines: ["series"] };
const TONES = ["amber", "green", "gray", "blue"];

const errors = [];
const sheets = [];
const ids = new Set();

for (const file of readdirSync(DIR).filter((f) => f.endsWith(".json")).sort()) {
  const err = (msg) => errors.push(`${file}: ${msg}`);
  let s;
  try {
    s = JSON.parse(readFileSync(join(DIR, file), "utf8").replace(/^﻿/, ""));
  } catch (e) {
    err(`JSON として読めません（${e.message}）`);
    continue;
  }
  if (!s.id || !/^[a-z0-9-]+$/.test(s.id)) err("id は英小文字・数字・- で書く（学習記録のキー。一度付けたら変えない）");
  if (ids.has(s.id)) err(`id「${s.id}」が重なっています`);
  ids.add(s.id);
  if (!s.title) err("title がありません");
  if (!UNITS[s.category]) err(`category は ${Object.keys(UNITS).join(" / ")} のどれか`);
  else if (!UNITS[s.category].includes(s.unit)) err(`unit「${s.unit}」が content/units.json の ${s.category} にありません`);
  if (!KINDS.includes(s.kind)) err(`kind は ${KINDS.join(" / ")} のどれか`);
  if (!s.source) err("source（出典）がありません");
  if (!Array.isArray(s.modes) || s.modes.length === 0) err("modes（かくし方）がありません");
  for (const m of s.modes ?? []) {
    if (!m.id || !m.label || !Array.isArray(m.hide) || m.hide.length === 0) err(`modes の書き方がちがいます：${JSON.stringify(m)}`);
    for (const h of m.hide ?? []) if (!FIELDS[s.kind]?.includes(h)) err(`modes「${m.label}」の hide「${h}」は ${FIELDS[s.kind]?.join(" / ")} のどれか`);
  }

  const out = { id: s.id, title: s.title, category: s.category, unit: s.unit, kind: s.kind, modes: s.modes, note: s.note, source: s.source };

  if (s.kind === "tree") {
    // 名前は記録のキーになるので、シートの中で重ならないようにする
    const names = new Set();
    const walk = (n, path) => {
      if (!n.name && !n.label) err(`${path}: name か label が必要です`);
      if (n.name && n.label) err(`${path}: name と label は片方だけ（label はまとまりの見出し）`);
      if (n.label && n.desc) err(`${path}: label のまとまりに desc は書けません`);
      if (n.tone && !TONES.includes(n.tone)) err(`${path}: tone は ${TONES.join(" / ")} のどれか`);
      if (n.name) {
        if (names.has(n.name)) err(`名前「${n.name}」が2つあります`);
        names.add(n.name);
      }
      (n.children ?? []).forEach((c, i) => walk(c, `${path} > ${c.name ?? c.label ?? i + 1}`));
    };
    if (!s.root) err("root がありません");
    else walk(s.root, s.root.name ?? s.root.label ?? "root");
    out.root = s.root;
  } else if (s.kind === "cards") {
    if (!Array.isArray(s.columns) || s.columns.length !== 3) err("columns は3つ（例：順位・品目・割合）");
    const titles = new Set();
    for (const c of s.cards ?? []) {
      if (titles.has(c.title)) err(`カード「${c.title}」が2つあります`);
      titles.add(c.title);
      if (!c.rows?.length) err(`カード「${c.title}」に rows がありません`);
      if (c.hideTop !== undefined && !(Number.isInteger(c.hideTop) && c.hideTop >= 1 && c.hideTop <= (c.rows?.length ?? 0)))
        err(`カード「${c.title}」の hideTop は 1〜行の数 の整数で書く`);
      for (const r of c.rows ?? []) {
        if (!r.label || !r.value) err(`カード「${c.title}」の行に label・value がありません`);
        if (r.head !== undefined && (typeof r.head !== "string" || !r.head)) err(`カード「${c.title}」の head は文字で書く`);
      }
    }
    out.columns = s.columns;
    out.cards = s.cards;
  } else if (s.kind === "bars") {
    if (!s.series?.length) err("series がありません");
    out.series = s.series;
    out.rows = (s.rows ?? []).map((r) => {
      if (r.values?.length !== s.series?.length) err(`「${r.label}」の values の数が series（${s.series?.length}）とちがいます`);
      const total = r.values.reduce((a, b) => a + b, 0);
      if (!(total > 0)) err(`「${r.label}」の合計が0です`);
      return { label: r.label, percents: r.values.map((v) => Math.round((v / total) * 1000) / 10), total };
    });
    out.valueUnit = s.valueUnit ?? "";
    // 帯グラフ問題（グラフを見て、どの行か答える）。notes は行ごとの見分け方（答えのあとに出す。自作の文）
    if (s.quiz) {
      const labels = out.rows.map((r) => r.label);
      const q = s.quiz;
      if (!q.title) err("quiz.title がありません");
      for (const l of [...(q.exclude ?? []), ...(q.reference ? [q.reference] : [])]) if (!labels.includes(l)) err(`quiz の「${l}」が rows にありません`);
      const asked = labels.filter((l) => !(q.exclude ?? []).includes(l) && l !== q.reference);
      if (asked.length < 4) err("quiz で出す行が4つより少ない（4択にできない）");
      for (const l of asked) if (!q.notes?.[l]) err(`quiz.notes に「${l}」の見分け方がありません`);
      for (const l of Object.keys(q.notes ?? {})) if (!asked.includes(l)) err(`quiz.notes の「${l}」は出す行にありません`);
      out.quiz = { title: q.title, ask: q.ask ?? "この帯グラフは、どれのものか。", reference: q.reference ?? null, totalUnit: q.totalUnit ?? null, totalLabel: q.totalLabel ?? "合計", totalScale: q.totalScale ?? 1, asked, notes: q.notes };
    }
  } else if (s.kind === "lines") {
    const years = s.years ?? [];
    if (!years.length || years.some((y, i) => !Number.isInteger(y) || (i > 0 && y <= years[i - 1]))) err("years は小さい順の年（整数）で書く");
    if (!s.series?.length) err("series がありません");
    const names = new Set();
    let max = 0;
    for (const l of s.series ?? []) {
      if (!l.name) err("series の線に name がありません");
      if (names.has(l.name)) err(`線「${l.name}」が2つあります`);
      names.add(l.name);
      if (l.values?.length !== years.length) err(`「${l.name}」の values の数が years（${years.length}）とちがいます`);
      for (const v of l.values ?? []) if (v !== null && typeof v !== "number") err(`「${l.name}」の values は数か null で書く`);
      const at = years.indexOf(l.labelAt);
      if (at < 0 || typeof l.values?.[at] !== "number") err(`「${l.name}」の labelAt は、値のある年にする`);
      for (const v of l.values ?? []) if (v > max) max = v;
    }
    for (const m of s.marks ?? []) if (!m.label || !(m.year >= years[0] && m.year <= years.at(-1))) err(`marks「${m.label}」の year が years の中にありません`);
    out.yUnit = s.yUnit ?? "";
    // たて軸の上は、% なら100、ほかは最大値を切り上げる
    out.yMax = s.yUnit === "%" ? 100 : Math.ceil(max / 10) * 10;
    out.years = years;
    out.series = s.series;
    out.marks = s.marks ?? [];
  }
  sheets.push(out);
}

if (errors.length) {
  console.error(`データシートにまちがいが ${errors.length} 件あります：\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
// 歴史は時代の順にならべる（ほかの分野はファイル名の順のまま）
const era = (s) => UNITS.history.indexOf(s.unit);
const history = sheets.filter((s) => s.category === "history").sort((a, b) => era(a) - era(b));
const ordered = [...history, ...sheets.filter((s) => s.category !== "history")];
writeFileSync(OUT, JSON.stringify(ordered));
console.log(`データシート ${sheets.length} 枚 → data/sheets.generated.json`);
