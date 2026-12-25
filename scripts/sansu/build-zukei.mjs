// 算数（平面図形・立体図形・場合の数・時計算・水槽・規則性・条件整理・数の性質）のデータを作る。
//
// 入力：算数マスター（../20261009_算数マスター。SANSU_SRC で変えられる）の md が正本
//   06_平面図形/型一覧.md・問題/*.md・図/*.jpg、07_立体図形/・08_場合の数/・01_数の性質/（同じ。場合の数は入試の問題の画像、数の性質は自作の2027年の問題）
//   05_速さ/（型一覧.md・問題・図。図は scripts/sansu/hayasa-figures.mjs）
//   05_速さ/時計算/（型一覧.md・問題・図。問題は保護者が渡した入試の問題、図は scripts/sansu/tokei-figures.mjs）
//   06_平面図形/入試/・07_立体図形/入試/（必勝手筋とは別の単元。図は scripts/sansu/zukei-figures.mjs）
//   07_立体図形/水槽/（同じ形。開成・渋幕・海城の入試の水槽、図は scripts/sansu/suiso-figures.mjs）
//   10_条件整理/（規則性・条件整理。他校の入試。図は scripts/sansu/kaisetsu-jouken.mjs）
//   問題は市販の問題集（必勝手筋）のスキャン画像をふくむので、git にも静的ファイルにも入れない
//   private/sansu/past/<学校>/ … 開成・渋幕の過去問（scripts/sansu/past.mjs）
// 出力（どれも git に入れない）
//   public/api/sansu/zukei.json, public/api/sansu/<学校>.json, public/api/sansu/img/<ハッシュ>.jpg … 手元（npm run dev）で読むコピー
//   private/sansu/upload.sql                                          … 本番の D1（private_files）に入れる SQL
// 本番：functions/api/sansu/[[path]].ts が JSON を D1 から、画像を R2（PRIVATE の sansu/img/）から返す（ログインした人だけ）。
// 入れ方：npm run sansu:upload（scripts/sansu/upload.mjs）
// 算数マスターが無いとき（Cloudflare のビルドなど）は何もしない。

import crypto from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { buildPast, SCHOOLS } from "./past.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SRC = resolve(ROOT, process.env.SANSU_SRC ?? "../20261009_算数マスター");
const OUT = join(ROOT, "public", "api", "sansu");
const IMG = join(OUT, "img");
const PRIVATE = join(ROOT, "private", "sansu");

/** アプリの単元 → 算数マスターのフォルダ */
const UNITS = [
  { id: "heimen", name: "平面図形", dir: "06_平面図形" },
  { id: "rittai", name: "立体図形", dir: "07_立体図形" },
  { id: "baai", name: "場合の数", dir: "08_場合の数" },
  { id: "hayasa", name: "速さ", dir: "05_速さ" },
  { id: "tokei", name: "時計算", dir: "05_速さ/時計算" },
  { id: "suiso", name: "水槽", dir: "07_立体図形/水槽" },
  { id: "heimen-nyushi", name: "平面図形（入試）", dir: "06_平面図形/入試" },
  { id: "rittai-nyushi", name: "立体図形（入試）", dir: "07_立体図形/入試" },
  { id: "jouken", name: "規則性・条件整理", dir: "10_条件整理" },
  { id: "seishitsu", name: "数の性質", dir: "01_数の性質" },
];
/** 算数マスターの level（必勝手筋の難易度 A=2〜D=5）→ アプリの難易度。自作（source が「オリジナル」）も level を使う。それ以外（入試の問題・親が持ってきた問題）は「入試など」 */
const LEVEL = { 2: "A", 3: "B", 4: "C", 5: "D" };
const LEVELS = ["A", "B", "C", "D", "入試"];

if (!existsSync(SRC)) {
  console.log(`sansu: 算数マスター（${SRC}）が無いので、算数のデータは作りません`);
  process.exit(0);
}

const errors = [];

// ───── md を読む（ケアレスミス防止委員会の scripts/drill-data.mjs と同じ読み方） ─────

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
const stripMd = (s) => s.replace(/\*\*/g, "").trim();
const IMAGE_LINE = /^\s*!\[([^\]]*)\]\(([^)]+)\)\s*$/;

/** カードで使っている書き方だけを HTML にする（段落・箇条書き・番号つき・太字・```の図・1行の画像） */
function mdToHtml(md, imageUrl) {
  const lines = md.replace(/\r/g, "").split("\n");
  const out = [];
  let para = [];
  const lists = [];
  const flushPara = () => {
    if (para.length) out.push(`<p>${para.map(inline).join("<br>")}</p>`);
    para = [];
  };
  const closeList = () => out.push(`</li></${lists.pop().type}>`);
  const closeLists = () => {
    while (lists.length) closeList();
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const img = line.match(IMAGE_LINE);
    if (img) {
      flushPara();
      closeLists();
      out.push(`<img src="${esc(imageUrl(img[2].trim()))}" alt="${esc(img[1])}">`);
      continue;
    }
    if (/^\s*```/.test(line)) {
      flushPara();
      closeLists();
      const body = [];
      for (i++; i < lines.length && !/^\s*```/.test(lines[i]); i++) body.push(lines[i]);
      out.push(`<pre>${esc(body.join("\n"))}</pre>`);
      continue;
    }
    const m = line.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (m) {
      flushPara();
      const indent = m[1].length;
      const type = /\d/.test(m[2]) ? "ol" : "ul";
      while (lists.length && lists.at(-1).indent > indent) closeList();
      const top = lists.at(-1);
      if (top && top.indent === indent && top.type === type) out.push("</li>");
      else {
        if (top && top.indent === indent) closeList();
        // 図をはさんで 6. から続くときなど、md の番号から始める
        const start = type === "ol" ? parseInt(m[2], 10) : 1;
        out.push(start > 1 ? `<ol start="${start}">` : `<${type}>`);
        lists.push({ type, indent });
      }
      out.push(`<li>${inline(m[3])}`);
      continue;
    }
    if (!line.trim()) {
      flushPara();
      closeLists();
      continue;
    }
    if (lists.length && /^\s+\S/.test(line)) {
      out.push(` ${inline(line.trim())}`);
      continue;
    }
    const h = line.match(/^#{1,6}\s+(.*)$/);
    closeLists();
    if (h) {
      flushPara();
      out.push(`<h4>${inline(h[1])}</h4>`);
      continue;
    }
    para.push(line);
  }
  flushPara();
  closeLists();
  return out.join("");
}

function parseFrontMatter(text) {
  const m = text.replace(/\r/g, "").match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { meta: null, body: text };
  const meta = {};
  for (const raw of m[1].split("\n")) {
    if (/^\s*#/.test(raw) || !raw.trim()) continue;
    const kv = raw.match(/^([\w]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].replace(/\s+#.*$/, "").trim();
    if (v.startsWith("[") && v.endsWith("]")) v = splitList(v.slice(1, -1));
    else if (v === "false") v = false;
    else if (v === "true") v = true;
    else if (/^\d+$/.test(v)) v = Number(v);
    meta[kv[1]] = v;
  }
  return { meta, body: text.replace(/\r/g, "").slice(m[0].length) };
}

function splitList(s) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const c of s) {
    if ("(（[".includes(c)) depth++;
    if (")）]".includes(c)) depth--;
    if ((c === "," || c === "、") && depth === 0) {
      out.push(cur.trim());
      cur = "";
    } else cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function sections(body) {
  const out = {};
  let name = null;
  for (const line of body.split("\n")) {
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) {
      name = h[1];
      out[name] = [];
    } else if (name) out[name].push(line);
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join("\n").trim()]));
}

function tableRows(text) {
  const rows = text
    .split("\n")
    .filter((l) => /^\s*\|/.test(l))
    .map((l) =>
      l
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim()),
    );
  return rows.slice(2);
}

const CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩";
const unCircle = (s) => s.replace(new RegExp(`^[${CIRCLED}]\\s*`), "").trim();

// ───── 画像 ─────

mkdirSync(IMG, { recursive: true });
mkdirSync(PRIVATE, { recursive: true });
const imageCache = new Map();
// 前に縮めた画像（元のファイルの場所・大きさ・更新時刻 → 名前）。毎回 900 枚を縮め直さないように
const MEMO = join(PRIVATE, "image-memo.json");
const memo = existsSync(MEMO) ? JSON.parse(readFileSync(MEMO, "utf8")) : {};
const nextMemo = {};
/** 画像を縮めて public/api/sansu/img/<ハッシュ>.jpg に置き、画面で使う URL を返す（同じ画像は1枚になる） */
async function prepareImage(src) {
  if (imageCache.has(src)) return imageCache.get(src);
  const st = statSync(src);
  const key = `${relative(SRC, src)}|${st.size}|${Math.round(st.mtimeMs)}`;
  let name = memo[key];
  if (!name || !existsSync(join(IMG, name))) {
    const buf = await sharp(src).rotate().resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer();
    name = `${crypto.createHash("sha256").update(buf).digest("hex").slice(0, 16)}.jpg`;
    const file = join(IMG, name);
    if (!existsSync(file)) writeFileSync(file, buf);
  }
  nextMemo[key] = name;
  const url = `/api/sansu/img/${name}`;
  imageCache.set(src, url);
  return url;
}

// ───── 単元ごとに読む ─────

/**
 * 並べる順（カードに order があれば、そちらを使う）。必勝手筋は番号（「平面図形B問題 必勝手筋 25-8」→ [25, 8]）、
 * 自作は番号（「オリジナル 2027年の問題 3」→ [0, 3, 0]）、
 * 入試は年度の古い順（「渋谷教育学園幕張 2026年 1次 大問1」→ [2026, 1, 1]。上が古く、下が新しい）
 */
function sourceNo(s) {
  const t = String(s);
  const own = t.match(/^オリジナル.*?(\d+)\s*$/);
  if (own) return [0, Number(own[1]), 0];
  const book = t.match(/(\d+)-(\d+)\s*$/);
  if (book) return [Number(book[1]), Number(book[2]), 0];
  const year = t.match(/(\d{4})年/);
  if (year) return [Number(year[1]), Number(t.match(/(\d+)次/)?.[1] ?? 0), Number(t.match(/大問\s*(\d+)/)?.[1] ?? 0)];
  return [999, 999, 999];
}
/** 画面に出す出典（「必勝手筋」の字はとる） */
const sourceLabel = (s) =>
  String(s ?? "")
    .replace(/問題\s*必勝手筋\s*/, " ")
    .trim();

const units = [];
const cards = [];
for (const u of UNITS) {
  const dir = join(SRC, u.dir);
  const cardDir = join(dir, "問題");
  const secs = sections(readFileSync(join(dir, "型一覧.md"), "utf8").replace(/\r/g, ""));
  const cardKey = Object.keys(secs).find((k) => k.startsWith("入口カード"));
  const cueKey = Object.keys(secs).find((k) => k.includes("きっかけ"));
  if (!cardKey) errors.push(`${u.dir}/型一覧.md: 「入口カード」の表がない`);
  const cues = Object.fromEntries((cueKey ? tableRows(secs[cueKey]) : []).map((r) => [unCircle(r[0]), stripMd(r[1] || "")]));
  const entrances = (cardKey ? tableRows(secs[cardKey]) : []).map((r, i) => {
    const name = stripMd(r[2]);
    const bold = r[1].match(/\*\*(.+?)\*\*/);
    return { no: i + 1, mark: CIRCLED[i], name, question: bold ? bold[1] : stripMd(r[1]), first: stripMd(r[3] || ""), cues: cues[name] ?? "" };
  });
  const names = new Set(entrances.map((e) => e.name));
  // 単元の解き方のまとめ（あれば）。単元のページの最初に出す。図のパスは METHOD.md からの相対パス
  const methodFile = join(dir, "METHOD.md");
  let method;
  if (existsSync(methodFile)) {
    const md = readFileSync(methodFile, "utf8").replace(/\r/g, "").replace(/^# .*\n/, "");
    const urls = new Map();
    for (const line of md.split("\n")) {
      const ref = line.match(IMAGE_LINE)?.[2].trim();
      if (!ref) continue;
      if (existsSync(resolve(dir, ref))) urls.set(ref, await prepareImage(resolve(dir, ref)));
      else errors.push(`${u.dir}/METHOD.md: 画像「${ref}」がない`);
    }
    method = mdToHtml(md, (ref) => urls.get(ref) ?? "");
  }
  units.push({ id: u.id, name: u.name, entrances, ...(method && { method }) });

  for (const f of readdirSync(cardDir)
    .filter((f) => f.endsWith(".md"))
    .sort()) {
    const where = `${u.dir}/問題/${f}`;
    const { meta, body } = parseFrontMatter(readFileSync(join(cardDir, f), "utf8"));
    if (!meta) {
      errors.push(`${where}: メタ情報（---）がない`);
      continue;
    }
    if (meta.drill === false) continue;
    const s = sections(body);
    const ents = Array.isArray(meta.entrances) ? meta.entrances : [meta.entrances].filter(Boolean);
    for (const e of [...ents, meta.main_entrance]) if (!names.has(e)) errors.push(`${where}: 入口「${e}」が型一覧.md の入口カードにない`);
    if (!s["問題"]) errors.push(`${where}: 「## 問題」がない`);
    if (!s["答え"]) errors.push(`${where}: 「## 答え」がない`);
    const graded = /必勝手筋|^オリジナル/.test(String(meta.source ?? ""));
    const level = graded ? LEVEL[meta.level] : "入試";
    if (!level) errors.push(`${where}: level（${meta.level}）が 2〜5 ではない`);

    // 画像を用意してから HTML にする（パスは md ファイルからの相対パス）
    const urls = new Map();
    for (const text of Object.values(s))
      for (const line of text.split("\n")) {
        const m = line.match(IMAGE_LINE);
        if (!m) continue;
        const p = resolve(cardDir, m[2].trim());
        if (!existsSync(p)) {
          errors.push(`${where}: 画像「${relative(SRC, p)}」がない`);
          continue;
        }
        urls.set(m[2].trim(), await prepareImage(p));
      }
    const html = (name) => (s[name] ? mdToHtml(s[name], (ref) => urls.get(ref) ?? "") : "");
    cards.push({
      id: meta.id,
      unit: u.id,
      level,
      source: sourceLabel(meta.source),
      title: meta.title ?? meta.id,
      main: meta.main_entrance,
      entrances: ents,
      techniques: Array.isArray(meta.techniques) ? meta.techniques : [],
      problem: html("問題"),
      cue: html("きっかけ"),
      first: html("最初の一手"),
      flow: html("解答の流れ"),
      answer: html("答え"),
      point: html("ポイント・ひっかけ"),
      sort: [UNITS.findIndex((x) => x.id === u.id), LEVELS.indexOf(level), ...(meta.order ? [meta.order, 0, 0] : sourceNo(meta.source))],
    });
  }
}

// 「場合の数」「水槽」のカードと同じ大問には、過去問の画面にもカードの解き方をつける
const guides = new Map();
for (const c of cards) {
  const m = c.source.match(/^(渋谷教育学園幕張|開成|海城) (\d{4})年(?: 1次| 一般②)? 大問(\d+)$/);
  const school = m && { 渋谷教育学園幕張: "shibumaku", 開成: "kaisei", 海城: "kaijo" }[m[1]];
  if (m && c.flow) guides.set(`${school}-${m[2]}-${m[3]}`, c.flow + (c.point ? `<h4>ポイント・ひっかけ</h4>${c.point}` : ""));
}
const past = [];
for (const school of SCHOOLS) {
  const dir = join(PRIVATE, "past", school.id);
  // 無いまま本番に入れると、その学校の問題が本番から消えるので知らせる
  if (existsSync(dir)) past.push({ school, data: await buildPast(school, dir, prepareImage, errors, guides) });
  else console.warn(`注意：private/sansu/past/${school.id}/ が無いので、${school.name}の入試は入りません`);
}

const ids = new Set();
for (const c of cards) {
  if (ids.has(c.id)) errors.push(`カードの id「${c.id}」が重なっている`);
  ids.add(c.id);
}
if (errors.length) {
  for (const e of errors) console.error(`エラー ${e}`);
  process.exit(1);
}

cards.sort((a, b) => {
  for (let i = 0; i < a.sort.length; i++) if (a.sort[i] !== b.sort[i]) return a.sort[i] - b.sort[i];
  return a.id.localeCompare(b.id);
});
const data = { levels: LEVELS, units, cards: cards.map((c) => { const out = { ...c }; delete out.sort; return out; }) };
const json = JSON.stringify(data);
writeFileSync(join(OUT, "zukei.json"), json);
const files = [["zukei.json", json]];
for (const { school, data: pastData } of past) {
  const body = JSON.stringify(pastData);
  writeFileSync(join(OUT, `${school.id}.json`), body);
  files.push([`${school.id}.json`, body]);
}

writeFileSync(MEMO, JSON.stringify(nextMemo));
const sq = (s) => `'${s.replace(/'/g, "''")}'`;
// D1 は1つの文が 100KB までなので、小分け（sansu/zukei.json~00, ~01 …）にして入れる。functions/api/sansu がつなぎ直す
const CHUNK = 20000;
const chunks = files.flatMap(([name, body]) =>
  Array.from({ length: Math.ceil(body.length / CHUNK) }, (_, i) => [`sansu/${name}~${String(i).padStart(2, "0")}`, body.slice(i * CHUNK, (i + 1) * CHUNK)]),
);
const now = Date.now();
writeFileSync(
  join(PRIVATE, "upload.sql"),
  [
    "DELETE FROM private_files WHERE path LIKE 'sansu/%';",
    ...chunks.map(([path, c]) => `INSERT INTO private_files (path, body, updated_at) VALUES ('${path}', ${sq(c)}, ${now});`),
  ].join("\n") + "\n",
);

const count = (unit) => LEVELS.map((l) => `${l} ${cards.filter((c) => c.unit === unit && c.level === l).length}`).join("・");
console.log(
  `算数：${units.map((u) => `${u.name} ${cards.filter((c) => c.unit === u.id).length}問（${count(u.id)}）`).join("／")}・画像 ${new Set(imageCache.values()).size}枚・データ ${Math.round(json.length / 1024)}KB`,
);
for (const { school, data: d } of past) {
  const items = d.questions.flatMap((q) => q.items);
  console.log(`${school.name}の入試：${d.years.length}年分・大問 ${d.questions.length}・小問 ${items.length}（${["A", "B", "C"].map((r) => `${r} ${items.filter((x) => x.rank === r).length}`).join("・")}）`);
}
// 画像の一覧（本番の R2 に入れるとき scripts/sansu/upload.mjs が使う）
writeFileSync(join(PRIVATE, "images.json"), JSON.stringify([...new Set(imageCache.values())].map((u) => u.split("/").pop())));
