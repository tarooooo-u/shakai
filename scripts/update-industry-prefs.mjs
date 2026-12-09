// 開成対策：e-Stat の経済構造実態調査（製造業事業所調査）から、特色のある都道府県の業種別の製造品出荷額等を作り、
// データシート content/sheets/industry-prefs.json に保存する（帯グラフで都道府県を当てる問題に使う）。
//   npm run industry:prefs
// 表・年は scripts/update-industry.mjs と同じものを使う。新しい年のデータが出たら両方を差し替える。
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { data } from "./estat.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TABLE = "0004068336"; // 2025年経済構造実態調査 製造業事業所調査 地域編（2024年の実績）
const YEAR = "2024";
const SHIPMENTS = "000004010050"; // 製造品出荷額等【百万円】

// 入試で「どの県か」を問われやすい、業種の組み合わせに特色のある都道府県
const PREFS = ["北海道", "茨城県", "埼玉県", "千葉県", "東京都", "神奈川県", "富山県", "長野県", "静岡県", "愛知県", "三重県", "大阪府", "兵庫県", "岡山県", "広島県", "山口県", "愛媛県", "福岡県", "熊本県", "大分県", "鹿児島県"];

// 業種のまとめ方（産業中分類の番号）。県の見分けに使うので、工業地帯のシートより細かく分ける
const SERIES = [
  ["輸送用機械", ["31"]],
  ["電気・電子・情報機械", ["28", "29", "30"]],
  ["そのほかの機械", ["25", "26", "27"]],
  ["化学・石油", ["16", "17"]],
  ["金属", ["22", "23", "24"]],
  ["食料品・飲料", ["09", "10"]],
  ["印刷", ["15"]],
];

const d = await data(TABLE, { cdCat01: SHIPMENTS });
const table = {}; // 都道府県 → 中分類番号 → 百万円
const secret = [];
for (const r of d.rows) {
  const p = r.cat02.split("_");
  if (p[1] !== YEAR) continue;
  const [code, area] = [p[2], p[5]];
  const v = /^\d+$/.test(r.value) ? Number(r.value) : null;
  if (v === null) {
    if (r.value !== "-") secret.push(`${area}:${code}:${r.value}`);
    continue;
  }
  ((table[area] ??= {})[code] = v);
}

const rows = PREFS.map((label) => {
  const t = table[label] ?? {};
  const total = t["00"];
  if (!total) throw new Error(`${label}: 製造業計がありません`);
  const parts = SERIES.map(([, codes]) => codes.reduce((s, c) => s + (t[c] ?? 0), 0));
  const other = total - parts.reduce((s, v) => s + v, 0);
  if (other < 0) throw new Error(`${label}: その他がマイナスです`);
  const values = [...parts, other].map((v) => Math.round(v / 1000)); // 十億円
  const pct = values.map((v) => ((v / (total / 1000)) * 100).toFixed(1));
  console.log(`${label}: 計 ${(total / 1e6).toFixed(1)}兆円  ${SERIES.map(([n], i) => `${n}${pct[i]}`).join(" ")} その他${pct[SERIES.length]}`);
  const hidden = secret.filter((s) => s.startsWith(`${label}:`));
  if (hidden.length) console.warn(`  注意 ${label}: 数字がかくされた業種 ${hidden.join(" ")}（その他に入る）`);
  return { label, values, _total: total, _hidden: hidden };
});

const sheet = {
  id: "industry-prefs",
  title: "開成対策：都道府県の業種別出荷額",
  category: "geography",
  unit: "工業",
  kind: "bars",
  modes: [
    { id: "row", label: "都道府県の名前をかくす", hide: ["row"] },
    { id: "value", label: "割合をかくす", hide: ["value"] },
    { id: "series", label: "業種をかくす", hide: ["series"] },
  ],
  valueUnit: "十億円",
  series: [...SERIES.map(([n]) => n), "その他"],
  rows: rows.map(({ label, values }) => ({ label, values })),
  note: `${YEAR}年の製造品出荷額等の、業種ごとの割合（％）。開成などの入試では「業種の内わけの表から都道府県を当てる」問題がよく出る。電気・電子・情報機械は電気機械・電子部品・情報通信機械、そのほかの機械は生産用・はん用・業務用機械、化学・石油は化学工業と石油製品、金属は鉄鋼・非鉄金属・金属製品、食料品・飲料は飼料・たばこをふくむ。`,
  source: `経済産業省「経済構造実態調査（製造業事業所調査）」${YEAR}年実績（2025年調査）`,
  sourceNote: `npm run industry:prefs（scripts/update-industry-prefs.mjs）で e-Stat から作成。表ID：${TABLE}。値は十億円（製造品出荷額等、全事業所）。秘匿（X）の業種はその他に入る：${rows.flatMap((r) => r._hidden).join(" ") || "なし"}。合計（兆円）：${rows.map((r) => `${r.label} ${(r._total / 1e6).toFixed(1)}`).join("、")}`,
};
// 帯グラフ問題の見分け方（quiz）は手で書いたものなので、前のファイルから引きつぐ。数字が大きく変わったら notes を見直す
const FILE = join(ROOT, "content", "sheets", "industry-prefs.json");
if (existsSync(FILE)) {
  const old = JSON.parse(readFileSync(FILE, "utf8").replace(/^﻿/, ""));
  if (old.quiz) sheet.quiz = old.quiz;
}
writeFileSync(FILE, JSON.stringify(sheet, null, 2) + "\n");
console.log("→ content/sheets/industry-prefs.json");
