// 速さのカードで使う図（自作）を、算数マスターの 05_速さ/図/ に書き出す。
// 元の問題の図が手元にないので、問題文と答えに合うように計算してかいたもの。
// 使い方：node scripts/sansu/hayasa-figures.mjs → npm run sansu
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const OUT = join(resolve(ROOT, process.env.SANSU_SRC ?? "../20261009_算数マスター"), "05_速さ", "図");
mkdirSync(OUT, { recursive: true });

const [RED, BLUE, GREEN, INK, GRAY] = ["#d33a2c", "#1f63c4", "#16845b", "#222", "#888"];
const text = (x, y, s, { size = 26, color = INK, weight = 400, anchor = "middle" } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}" dominant-baseline="central">${s}</text>`;
const line = (x1, y1, x2, y2, { color = INK, width = 3, dash } = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="${INK}"/>`;
const save = (name, w, h, body) =>
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Yu Gothic, Meiryo, sans-serif"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`,
    ),
  )
    .png()
    .toFile(join(OUT, name));

// ───── つるかめ_04：2つの正方形の道。CD・DE の長さは答えになるので、わざと正確にかかない ─────
const [dx, dy] = [380, 330];
await save(
  "つるかめ04_問題.png",
  780,
  640,
  `<rect x="${dx - 260}" y="${dy}" width="260" height="260" fill="none" stroke="${INK}" stroke-width="4"/>` +
    `<rect x="${dx}" y="${dy - 234}" width="234" height="234" fill="none" stroke="${INK}" stroke-width="4"/>` +
    line(dx - 90, dy, dx + 150, dy, { width: 13 }) +
    [[dx - 90, dy], [dx, dy], [dx + 150, dy], [dx - 260, dy + 260], [dx + 234, dy - 234]].map((p) => dot(...p)).join("") +
    text(dx - 90, dy - 30, "C") +
    text(dx - 20, dy - 30, "D") +
    text(dx + 150, dy + 32, "E") +
    text(dx - 284, dy + 278, "A") +
    text(dx + 258, dy - 252, "B") +
    text(dx - 130, dy + 130, "(あ)", { size: 30 }) +
    text(dx + 117, dy - 117, "(い)", { size: 30 }) +
    text(dx - 130, dy + 288, "2km", { size: 24 }) +
    text(dx + 270, dy - 117, "1.8km", { size: 24, anchor: "middle" }),
);

// ───── 流水算_01：1周できる水路（流れの向きは矢印） ─────
const arc = (a) => [350 + 235 * Math.cos(a), 250 + 165 * Math.sin(a)];
const flow = (a) => {
  const [x, y] = arc(a);
  const t = Math.atan2(165 * Math.cos(a), -235 * Math.sin(a));
  const p = (d, s) => `${(x + d * Math.cos(t) - s * Math.sin(t)).toFixed(1)},${(y + d * Math.sin(t) + s * Math.cos(t)).toFixed(1)}`;
  return `<polygon points="${p(18, 0)} ${p(-12, 12)} ${p(-12, -12)}" fill="${BLUE}"/>`;
};
await save(
  "流水算01_問題.png",
  700,
  500,
  `<ellipse cx="350" cy="250" rx="235" ry="165" fill="none" stroke="${INK}" stroke-width="58"/>` +
    `<ellipse cx="350" cy="250" rx="235" ry="165" fill="none" stroke="#d6e9fb" stroke-width="52"/>` +
    [0, 1, 3, 4, 5].map((k) => flow(Math.PI / 2 + (k * Math.PI) / 3 + Math.PI / 6)).join("") +
    dot(350, 415) +
    text(350, 465, "P", { size: 30 }) +
    text(350, 250, "矢印は水の流れの向き", { size: 22, color: BLUE }),
);

// ───── 旅人算_05：角のグラフ。1周は A 10秒・B 15秒・C 60秒 ─────
const angle = (p, q) => (t) => {
  const d = (((360 / p - 360 / q) * t) % 360 + 360) % 360;
  return Math.min(d, 360 - d);
};
const graph = (curves) => {
  const [x0, y0, w, h] = [110, 390, 840, 300];
  const X = (t) => +(x0 + (t / 60) * w).toFixed(1);
  const Y = (a) => +(y0 - (a / 180) * h).toFixed(1);
  return (
    line(x0, Y(180), X(60), Y(180), { color: GRAY, width: 1.5, dash: "6 6" }) +
    [30, 60].map((t) => line(X(t), y0, X(t), Y(180), { color: GRAY, width: 1.5, dash: "6 6" }) + text(X(t), y0 + 28, t, { size: 24 })).join("") +
    line(x0, y0, x0 + w + 30, y0) +
    line(x0, y0, x0, Y(180) - 30) +
    curves
      .map(({ f, color, dash }) => `<polyline points="${Array.from({ length: 601 }, (_, i) => `${X(i / 10)},${Y(f(i / 10))}`).join(" ")}" fill="none" stroke="${color}" stroke-width="4"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`)
      .join("") +
    text(x0 - 14, Y(180), "180°", { size: 24, anchor: "end" }) +
    text(x0 - 18, y0 + 20, "0", { size: 24 }) +
    text(x0 + w + 36, y0, "秒", { size: 24, anchor: "start" }) +
    text(x0, 34, "角の大きさ", { size: 24 }) +
    curves.map(({ name, color, dash }, i) => line(330 + i * 230, 34, 380 + i * 230, 34, { color, width: 4, dash }) + text(390 + i * 230, 34, name, { size: 24, color, anchor: "start" })).join("")
  );
};
const AB = { f: angle(10, 15), color: RED, name: "㋐（AOとBO）" };
const AC = { f: angle(10, 60), color: BLUE, name: "㋑（AOとCO）", dash: "12 6" };
await save("旅人算05_問題.png", 1040, 450, graph([AB, AC]));
await save("旅人算05_答え.png", 1040, 450, graph([AB, AC, { f: angle(15, 60), color: GREEN, name: "BOとCO" }]));
