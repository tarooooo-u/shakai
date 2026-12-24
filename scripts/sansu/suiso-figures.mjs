// 水槽のカードで使う図（自作）を、算数マスターの 07_立体図形/水槽/図/ に書き出す。
// 使い方：node scripts/sansu/suiso-figures.mjs [ファイル名の一部] → npm run sansu
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const OUT = join(resolve(ROOT, process.env.SANSU_SRC ?? "../20261009_算数マスター"), "07_立体図形", "水槽", "図");
mkdirSync(OUT, { recursive: true });
const only = process.argv[2];

const [RED, BLUE, GREEN, INK, GRAY] = ["#d33a2c", "#1f63c4", "#16845b", "#222", "#888"];
// 段ごとの水の色（下から）
const W = ["#9cc7f5", "#c4e3b5", "#fbdc9a", "#e3cdf2"];

const text = (x, y, s, { size = 24, color = INK, weight = 400, anchor = "middle" } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}" dominant-baseline="central">${s}</text>`;
const line = (x1, y1, x2, y2, { color = INK, width = 3, dash } = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
const rect = (x, y, w, h, fill, stroke = "none") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const poly = (pts, fill, stroke = INK, width = 3) => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const path = (pts, color = INK, width = 4) => `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`;
const title = (x, y, s) => text(x, y, s, { size: 28, weight: 700 });
const arrow = (x1, y1, x2, y2, color = BLUE, width = 5) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (d, s) => [(x2 - d * Math.cos(a) - s * Math.sin(a)).toFixed(1), (y2 - d * Math.sin(a) + s * Math.cos(a)).toFixed(1)];
  return line(x1, y1, ...p(12, 0), { color, width }) + poly([[x2, y2], p(16, 9), p(16, -9)], color, color, 1);
};
/** グラフ。左下が (x, y)、大きさ w×h、横じく 0〜xm・縦じく 0〜ym。xt・yt は [数, 字]。marks は点線を引く点 */
const graph = ({ x, y, w, h, xm, ym, lines, xt = [], yt = [], marks = [], xl = "", yl = "" }) => {
  const X = (v) => +(x + (v / xm) * w).toFixed(1);
  const Y = (v) => +(y - (v / ym) * h).toFixed(1);
  const dash = { color: GRAY, width: 1.5, dash: "5 5" };
  return (
    marks.map(([a, b]) => line(X(a), Y(b), X(a), y, dash) + line(x, Y(b), X(a), Y(b), dash)).join("") +
    line(x, y, x + w + 25, y) +
    line(x, y, x, y - h - 25) +
    lines.map((l) => path(l.pts.map(([a, b]) => [X(a), Y(b)]), l.color ?? INK, l.width ?? 4)).join("") +
    marks.map(([a, b]) => `<circle cx="${X(a)}" cy="${Y(b)}" r="6" fill="${INK}"/>`).join("") +
    xt.map(([v, s, dy = 0]) => text(X(v), y + 24 + dy, s ?? v, { size: 22 })).join("") +
    yt.map(([v, s]) => text(x - 12, Y(v), s ?? v, { size: 22, anchor: "end" })).join("") +
    text(x - 14, y + 22, "0", { size: 22 }) +
    text(x + w + 34, y, xl, { size: 22, anchor: "start" }) +
    text(x, y - h - 44, yl, { size: 22 })
  );
};
const save = (name, w, h, body) =>
  (!only || name.includes(only)) &&
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Yu Gothic, Meiryo, sans-serif"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`,
    ),
  )
    .png()
    .toFile(join(OUT, name));

// ───── METHOD ─────

// 段のある水槽とグラフ（下の段は底面積が広く、上の段はせまい）
await save(
  "M_段とグラフ.png",
  1100,
  430,
  title(250, 35, "真横から見た図") +
    rect(90, 250, 320, 110, W[0]) +
    rect(90, 100, 150, 150, W[1]) +
    path([[90, 80], [90, 360], [410, 360], [410, 250], [240, 250], [240, 80]]) +
    text(250, 305, "① 底面積が広い") +
    text(165, 175, "② せまい") +
    title(780, 35, "グラフ") +
    graph({ x: 600, y: 370, w: 380, h: 260, xm: 10, ym: 10, xl: "時間", yl: "", marks: [[6, 4.2]], lines: [{ pts: [[0, 0], [6, 4.2]], color: BLUE, width: 6 }, { pts: [[6, 4.2], [10, 10]], color: GREEN, width: 6 }] }) +
    text(745, 285, "① ゆるやか", { color: BLUE, weight: 700, anchor: "end", size: 22 }) +
    text(875, 165, "② 急", { color: GREEN, weight: 700, anchor: "end" }) +
    text(850, 290, "← 折れ目＝段がかわる高さ", { size: 20, color: RED, anchor: "start" }),
);

// しきりのある水槽（左から水を入れる）
await save(
  "M_しきり.png",
  1160,
  430,
  title(260, 35, "水がたまる順番") +
    rect(60, 220, 140, 140, W[0]) +
    rect(200, 220, 260, 140, W[1]) +
    rect(60, 100, 400, 120, W[2]) +
    path([[60, 80], [60, 360], [460, 360], [460, 80]]) +
    line(200, 360, 200, 220, { width: 6 }) +
    text(130, 290, "①") +
    text(330, 290, "②") +
    text(260, 160, "③") +
    arrow(110, 55, 110, 95) +
    title(830, 35, "左の部屋の水面のグラフ") +
    graph({ x: 620, y: 370, w: 420, h: 260, xm: 12, ym: 12, xl: "時間", marks: [[2.1, 6], [6, 6]], yt: [[6, "しきり"]], lines: [{ pts: [[0, 0], [2.1, 6]], color: BLUE, width: 6 }, { pts: [[2.1, 6], [6, 6]], color: GREEN, width: 6 }, { pts: [[6, 6], [12, 12]], color: RED, width: 6 }] }) +
    text(660, 205, "①", { color: BLUE, weight: 700 }) +
    text(850, 275, "② 水平＝となりへ流れている", { color: GREEN, weight: 700, size: 20, anchor: "start" }) +
    text(1015, 180, "③", { color: RED, weight: 700 }),
);

// ───── カード ─────

await save(
  "SB2020-3_2つの水面.png",
  900,
  470,
  graph({
    x: 110, y: 410, w: 620, h: 320, xm: 12, ym: 12, xl: "分", yl: "深さ（cm）",
    xt: [[5, "5"], [7.5, "7.5"]], yt: [[6, "6"], [7.5, "7.5"]], marks: [[7.5, 7.5], [5, 6]],
    lines: [{ pts: [[0, 6], [5, 6], [12, 10.2]], color: RED, width: 5 }, { pts: [[0, 0], [12, 12]], color: BLUE, width: 5 }],
  }) +
    text(745, 135, "A（1分に0.6cm）", { color: RED, anchor: "start", size: 20 }) +
    text(715, 72, "B（1分に1cm）", { color: BLUE, anchor: "end", size: 20 }),
);

await save(
  "SB2024-3_段.png",
  960,
  430,
  (() => {
    const [x, b, u] = [120, 380, 80]; // 1段ぶんの高さ u
    const top = b - u * 3.6;
    return (
      rect(x, b - u, 500, u, W[0]) +
      rect(x, b - 3 * u, 500, 2 * u, W[1]) +
      rect(x, top, 500, 0.6 * u, W[2]) +
      rect(x + 80, b - 3 * u, 50, 3 * u, "#bbb", INK) +
      rect(x + 260, b - u, 150, u, "#bbb", INK) +
      text(x + 105, b - 1.5 * u, "A") +
      text(x + 335, b - u / 2, "B") +
      path([[x, top - 25], [x, b], [x + 500, b], [x + 500, top - 25]]) +
      text(x + 195, b - u / 2, "12秒", { weight: 700 }) +
      text(x + 300, b - 2 * u, "36秒", { weight: 700 }) +
      text(x + 300, b - 3.3 * u, "12秒", { weight: 700 }) +
      text(x + 520, b - u / 2, "高さ1つ分：C−A−B（C−④）", { anchor: "start", size: 20 }) +
      text(x + 520, b - 2 * u, "高さ2つ分：C−A（C−①）", { anchor: "start", size: 20 }) +
      text(x + 520, b - 3.3 * u, "上までぜんぶ：C", { anchor: "start", size: 20 }) +
      text(x - 12, b - u, "イ", { anchor: "end" }) +
      text(x - 12, b - 3 * u, "ア", { anchor: "end" }) +
      text(x - 12, top, "30", { anchor: "end" })
    );
  })(),
);

await save(
  "SB2017-1_2つの置き方.png",
  1100,
  480,
  (() => {
    const s = 4.6;
    const [x, b] = [70, 400];
    const [x2, b2] = [670, 400];
    return (
      title(x + 35 * s, 35, "面Aを下（入れる）") +
      rect(x, b - 45 * s, 70 * s, 45 * s, W[0]) +
      rect(x, b - 63 * s, 70 * s, 18 * s, W[1]) +
      rect(x + 10 * s, b - 63 * s, 30 * s, 18 * s, "#ddd", INK) +
      text(x + 25 * s, b - 54 * s, "切り取り", { size: 20 }) +
      path([[x, b - 63 * s], [x, b], [x + 70 * s, b], [x + 70 * s, b - 63 * s], [x, b - 63 * s]]) +
      text(x + 35 * s, b - 22 * s, "90秒で45cm", { weight: 700 }) +
      text(x + 55 * s, b - 54 * s, "27秒で18cm", { size: 20, weight: 700 }) +
      text(x + 35 * s, b + 28, "70cm（おくゆき60cm）", { size: 20 }) +
      title(x2 + 31 * s, 35, "面Bを下（出す）") +
      rect(x2, b2 - 70 * s, 63 * s, 10 * s, W[0]) +
      rect(x2, b2 - 60 * s, 63 * s, 30 * s, W[1]) +
      rect(x2, b2 - 30 * s, 63 * s, 30 * s, W[2]) +
      rect(x2, b2 - 60 * s, 18 * s, 30 * s, "#ddd", INK) +
      path([[x2, b2 - 70 * s], [x2, b2], [x2 + 63 * s, b2], [x2 + 63 * s, b2 - 70 * s], [x2, b2 - 70 * s]]) +
      text(x2 + 31 * s, b2 - 65 * s, "20秒で10cm", { weight: 700, size: 22 }) +
      text(x2 + 40 * s, b2 - 45 * s, "ここで 20秒 → ア", { weight: 700, size: 22 }) +
      text(x2 - 12, b2 - 60 * s, "60", { anchor: "end", size: 22 }) +
      text(x2 - 12, b2 - 30 * s, "イ", { anchor: "end" }) +
      text(x2 + 31 * s, b2 + 28, "63cm（おくゆき60cm）", { size: 20 })
    );
  })(),
);

await save(
  "SB2006-4_グラフ.png",
  960,
  500,
  graph({
    x: 110, y: 430, w: 680, h: 330, xm: 36, ym: 60, xl: "分", yl: "高さ（cm）",
    xt: [[16, "16"], [20, "20"], [28, "28"], [36, "36"]], yt: [[20], [40], [60]], marks: [[16, 40], [20, 20], [28, 40], [36, 60]],
    lines: [{ pts: [[0, 0], [16, 40]], color: BLUE, width: 6 }, { pts: [[16, 40], [20, 20]], color: RED, width: 6 }, { pts: [[20, 20], [28, 40]], color: BLUE, width: 6 }, { pts: [[28, 40], [36, 60]], color: GREEN, width: 6 }],
  }) +
    text(215, 275, "小・Bは閉", { color: BLUE, size: 20, anchor: "end" }) +
    text(480, 235, "小・B開", { color: RED, size: 20, anchor: "start" }) +
    text(590, 285, "小・Bは閉", { color: BLUE, size: 20, anchor: "start" }) +
    text(680, 150, "大・B開", { color: GREEN, size: 20, anchor: "end" }),
);

await save(
  "SB2023-3_面いを下.png",
  800,
  400,
  (() => {
    const s = 5;
    const [x, b] = [80, 340];
    return (
      title(300, 35, "面○いを下にして、真横から見た図".replace("○い", "「い」")) +
      rect(x, b - 24 * s, 45 * s, 24 * s, W[0]) +
      rect(x, b - 24 * s, 20 * s, 24 * s, "#ddd", INK) +
      path([[x, b - 50 * s], [x, b], [x + 45 * s, b], [x + 45 * s, b - 50 * s]]) +
      text(x + 10 * s, b - 12 * s, "切り取り", { size: 20 }) +
      text(x + 33 * s, b - 12 * s, "水") +
      text(x + 10 * s, b + 24, "20cm", { size: 20 }) +
      text(x + 45 * s + 16, b - 24 * s, "← 18分後の水面", { anchor: "start", size: 22, color: RED }) +
      text(x + 45 * s + 16, b - 12 * s, "水 ＋ 切り取り ＝ 45×30×高さ", { anchor: "start", size: 22 }) +
      text(x + 45 * s + 16, b - 4 * s, "25200＋7200＝1350×高さ", { anchor: "start", size: 22 })
    );
  })(),
);

const sb2009 = [[0, 0], [3, 1], [9, 2.5], [21, 1], [27, 0]];
const g2009 = (extra = [], body = "") =>
  save(
    extra.length ? "SB2009-3_2つの水面.png" : "SB2009-3_答えのグラフ.png",
    960,
    420,
    graph({
      x: 90, y: 360, w: 740, h: 250, xm: 30, ym: 4, xl: "秒", yl: "高さ（cm）",
      xt: [[3], [9], [21], [27]].map(([v]) => [v, v]), yt: [[1], [2.5], [4]], marks: [[3, 1], [9, 2.5], [21, 1]], lines: [{ pts: sb2009, color: BLUE, width: 5 }, ...extra],
    }) + body,
  );
await g2009();
await g2009([{ pts: [[9, 0], [13, 4]], color: RED, width: 5 }], text(425, 130, "直方体の容器（1秒に1cm）", { color: RED, anchor: "start", size: 20 }) + text(560, 235, "水槽（1秒に0.125cm下がる）", { color: BLUE, anchor: "start", size: 20 }));

await save(
  "SB2013-4_3つの場面.png",
  1120,
  440,
  (() => {
    const s = 4.6;
    const b = 370;
    const tank = (x, water, bottom, name, notes, lid = true) =>
      title(x + 30 * s, 35, name) +
      rect(x, b - water * s, 60 * s, water * s, W[0]) +
      rect(x + 18 * s, b - (bottom + 30) * s, 24 * s, 30 * s, "#e2e2e2", INK) +
      line(x + 18 * s, b - (bottom + 30) * s, x + 42 * s, b - (bottom + 30) * s, { width: 9 }) +
      text(x + 30 * s, b - (bottom + 15) * s, "C") +
      path([[x, b - 50 * s], [x, b], [x + 60 * s, b], [x + 60 * s, b - 50 * s]]) +
      (lid ? line(x, b - 50 * s, x + 60 * s, b - 50 * s, { color: GRAY, width: 7 }) : "") +
      text(x + 30 * s, b + 30, notes, { size: 20 });
    return tank(50, 20, 0, "8分：浮く直前", "水の深さ20cm") + tank(420, 40, 20, "20分：ふたに当たる", "水の深さ40cm") + tank(790, 50, 20, "24分：いっぱい", "Cはもう動けない");
  })(),
);
await save(
  "SB2013-4_答えのグラフ.png",
  860,
  470,
  graph({
    x: 110, y: 410, w: 600, h: 310, xm: 30, ym: 50, xl: "分", yl: "高さ（cm）",
    xt: [[8, "8"], [20, "20"], [24, "24"]], yt: [[20], [40], [50]], marks: [[8, 20], [20, 40], [24, 50]], lines: [{ pts: [[0, 0], [8, 20], [20, 40], [24, 50]], color: RED, width: 6 }],
  }),
);

await save(
  "SB2026-3_広さ.png",
  900,
  440,
  (() => {
    const [x, b, s] = [90, 380, 5.2];
    const u = 60; // 300cm² ぶんのはば
    return (
      rect(x, b - 24 * s, 2 * u, 24 * s, W[0]) +
      rect(x + 2 * u, b - 24 * s, 3 * u, 24 * s, W[1]) +
      rect(x, b - 36 * s, 5 * u, 12 * s, W[2]) +
      rect(x + 5 * u, b - 36 * s, 4 * u, 36 * s, W[3]) +
      path([[x, b - 60 * s], [x, b], [x + 9 * u, b], [x + 9 * u, b - 60 * s]]) +
      line(x + 2 * u, b, x + 2 * u, b - 24 * s, { width: 6 }) +
      line(x + 5 * u, b, x + 5 * u, b - 36 * s, { width: 6 }) +
      text(x + u, b - 12 * s, "P 16分") +
      text(x + 3.5 * u, b - 12 * s, "Q 24分") +
      text(x + 2.5 * u, b - 30 * s, "20分") +
      text(x + 7 * u, b - 18 * s, "R") +
      text(x + u, b + 26, "600cm²", { size: 20 }) +
      text(x + 3.5 * u, b + 26, "900cm²", { size: 20 }) +
      text(x + 7 * u, b + 26, "1200cm²", { size: 20 }) +
      text(x - 10, b - 24 * s, "24", { anchor: "end", size: 22 }) +
      text(x - 10, b - 36 * s, "36", { anchor: "end", size: 22 }) +
      text(x - 10, b - 60 * s, "60", { anchor: "end", size: 22 }) +
      text(x + 9 * u + 14, b - 36 * s, "しきりYの高さ", { anchor: "start", size: 20 }) +
      text(x + 9 * u + 14, b - 24 * s, "しきりXの高さ", { anchor: "start", size: 20 })
    );
  })(),
);
await save(
  "SB2026-3_3つの水面.png",
  1100,
  620,
  graph({
    x: 100, y: 540, w: 860, h: 440, xm: 36, ym: 40, xl: "分", yl: "高さ（cm）",
    xt: [[3, "3"], [16, "16"], [21, "21"], [30, "30"], [33.6, "33.6"], [14.667, "14⅔", 28], [18, "18", 28]], yt: [[14], [24], [36]], marks: [[16, 24], [21, 24], [30, 36], [30, 14], [33.6, 24]],
    lines: [
      { pts: [[0, 0], [16, 24], [33.6, 24]], color: RED, width: 5 },
      { pts: [[0, 0], [16, 0], [30, 14], [33.6, 24]], color: GREEN, width: 5 },
      { pts: [[3, 0], [30, 36], [36, 36]], color: BLUE, width: 5 },
    ],
  }) +
    [[14.667, 0, 22], [18, 2, 24], [30, 14, 36]]
      .map(([t, lo, hi]) => {
        const X = 100 + (t / 36) * 860;
        const Y = (v) => 540 - (v / 40) * 440;
        return line(X, Y(lo), X, Y(hi), { color: "#e08a00", width: 7 }) + text(X - 8, Y(t < 16 ? 5 : (lo + hi) / 2) - (t < 16 ? 0 : 40), "22", { color: "#b36b00", weight: 700, anchor: "end", size: 22 });
      })
      .join("") +
    text(300, 300, "P", { color: RED, weight: 700, size: 30 }) +
    text(700, 470, "Q", { color: GREEN, weight: 700, size: 30 }) +
    text(720, 180, "R", { color: BLUE, weight: 700, size: 30 }),
);

await save(
  "KS2013-3_答えのグラフ.png",
  1000,
  520,
  graph({
    x: 100, y: 440, w: 760, h: 340, xm: 60, ym: 9, xl: "分", yl: "高さ（m）",
    xt: [[8, "8"], [13.263, "13と5/19", 28], [18, "18"], [50.4, "50.4"]], yt: [[2.368, "2と7/19"], [5, "5"], [9, "9"]], marks: [[8, 5], [13.263, 2.368], [50.4, 9]],
    lines: [{ pts: [[0, 9], [18, 0]], color: GRAY, width: 2 }, { pts: [[0, 0], [8, 5], [13.263, 2.368], [50.4, 9], [60, 9]], color: RED, width: 6 }],
  }) + text(215, 150, "仕切りの高さ", { color: GRAY, size: 20, anchor: "start" }),
);

await save(
  "KS2017-4_断面.png",
  1050,
  430,
  (() => {
    const s = 75;
    const b = 370;
    const tri = (x, base, h, water, name, side, top, bl) => {
      const r = base * (1 - water / h);
      return (
        title(x + (base * s) / 2, 35, name) +
        poly([[x, b], [x + base * s, b], [x + r * s, b - water * s], [x, b - water * s]], W[0], "none", 0) +
        poly([[x, b], [x + base * s, b], [x, b - h * s]], "none") +
        line(x, b - water * s, x + r * s, b - water * s, { color: BLUE }) +
        text(x - 14, b - (water * s) / 2, side, { anchor: "end", weight: 700 }) +
        text(x + (r * s) / 2, b - water * s - 18, top, { weight: 700 }) +
        text(x + (base * s) / 2, b + 28, bl, { size: 22 })
      );
    };
    return tri(110, 3, 4, 8 / 9, "図2（BCFEが下）", "あ", "い", "3cm") + tri(600, 4, 3, 2, "図3（ABEDが下）", "う", "え", "4cm");
  })(),
);

const board = (x, y, s, cols = 5, rows = 5) =>
  Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)])
    .map(([c, r]) => rect(x + c * s, y - (r + 1) * s, s, s, (c + r) % 2 ? "#fff" : "#777", GRAY))
    .join("");
await save(
  "KJ2018-6_かたむける.png",
  900,
  470,
  board(90, 420, 72) +
    poly([[90, 420], [90 + 216, 420], [90, 60]], "rgba(31,99,196,0.35)", BLUE, 5) +
    poly([[90, 420], [306, 420], [306, 60], [90, 60]], "none", RED, 4) +
    text(198, 446, "9cm", { size: 22 }) +
    text(74, 240, "15cm", { size: 22, anchor: "end" }) +
    text(490, 150, "水にふれるのは青い三角形。", { anchor: "start" }) +
    text(490, 190, "赤い長方形のちょうど半分で、", { anchor: "start" }) +
    text(490, 230, "180度回すと黒どうしが重なる", { anchor: "start" }) +
    text(490, 270, "→ 黒8個の半分＝4個分", { anchor: "start", weight: 700, color: RED }),
);
await save(
  "KJ2018-6_切った容器.png",
  900,
  480,
  (() => {
    const s = 24;
    const [x, b] = [60, 430];
    return (
      board(x, b, 3 * s) +
      poly([[x, b], [x + 3 * s, b], [x + 11 * s, b - 6 * s], [x, b - 6 * s]], "rgba(31,99,196,0.35)", BLUE, 5) +
      poly([[x + 3 * s, b], [x + 15 * s, b], [x + 15 * s, b - 9 * s]], "#fff", INK, 3) +
      text(x + 1.5 * s, b + 24, "3cm", { size: 20 }) +
      text(x + 9 * s, b + 24, "12cm", { size: 20 }) +
      text(x + 15 * s + 10, b - 4.5 * s, "9cm", { size: 20, anchor: "start" }) +
      text(490, 120, "水の深さ6cm・水面のはば11cm", { anchor: "start", size: 22 }) +
      text(490, 160, "下の段：黒1個＋小さい三角形", { anchor: "start", size: 22 }) +
      text(490, 200, "2段目：黒1個＋小さい三角形", { anchor: "start", size: 22 })
    );
  })(),
);

await save(
  "KJ2020-6_出入り.png",
  1000,
  330,
  (() => {
    const box = (x, name, a, b) => rect(x, 110, 230, 130, "#eaf3fd", INK) + text(x + 115, 150, name, { weight: 700, size: 28 }) + text(x + 115, 200, a, { size: 22 }) + text(x + 115, 270, b, { size: 22, color: RED });
    return (
      box(190, "容器A", "＋72−48（＋ポンプ）", "ポンプの前：毎分＋24") +
      box(650, "容器B", "＋48（−ポンプ）", "ポンプの前：毎分＋48") +
      arrow(40, 175, 185, 175) +
      text(105, 145, "72", { color: BLUE, weight: 700 }) +
      arrow(425, 200, 645, 200) +
      text(535, 225, "排水管 48", { color: BLUE, size: 22 }) +
      arrow(645, 140, 425, 140, GREEN) +
      text(535, 112, "給水ポンプ", { color: GREEN, size: 22 }) +
      text(500, 40, "2つ合わせると、毎分72cm³ずつ増えるだけ", { weight: 700 })
    );
  })(),
);

// ───── 女子学院・早大学院・灘・早実・桜蔭・筑駒 ─────

const tankEdge = (x, top, w, b) => path([[x, top], [x, b], [x + w, b], [x + w, top]]);
const L20 = { anchor: "start", size: 20 };

await save(
  "JG2010-6_水の行き先.png",
  1060,
  430,
  (() => {
    const b = 360;
    const scene = (x, name, lv, full) =>
      title(x + 190, 35, name) +
      rect(x, b - lv, 380, lv, W[0]) +
      rect(x + 150, b - 230, 80, 230, "#fff") +
      rect(x + 150, b - (full ? 230 : 150), 80, full ? 230 : 150, W[2]) +
      tankEdge(x, b - 170, 380, b) +
      path([[x + 150, b - 230], [x + 150, b], [x + 230, b], [x + 230, b - 230]]) +
      text(x + 190, b - 70, "B", { weight: 700 }) +
      text(x + 40, b - 150, "A", { weight: 700 }) +
      arrow(x + 190, b - 290, x + 190, b - 240, "#b36b00") +
      text(x + 210, b - 275, "D", { color: "#b36b00", weight: 700, anchor: "start" }) +
      arrow(x + 330, b - 290, x + 330, b - lv - 8) +
      text(x + 350, b - 275, "C", { color: BLUE, weight: 700, anchor: "start" });
    return (
      scene(50, "9分まで", 40, false) +
      text(240, b + 35, "Aに入るのは C だけ", { weight: 700 }) +
      scene(620, "9分から", 90, true) +
      arrow(765, 125, 735, 255, "#b36b00") +
      text(810, b + 35, "Aに入るのは C と D", { weight: 700, color: RED })
    );
  })(),
);

await save(
  "WG2011-2_差し引き.png",
  1000,
  330,
  (() => {
    const box = (x, name, a, out, net, c) =>
      title(x + 200, 35, name) +
      rect(x + 120, 110, 160, 130, "#eaf3fd", INK) +
      arrow(x + 10, 175, x + 112, 175) +
      text(x + 58, 145, a, { color: BLUE, weight: 700 }) +
      arrow(x + 284, 175, x + 386, 175, RED) +
      text(x + 338, 145, out, { color: RED, weight: 700 }) +
      text(x + 200, 175, net, { weight: 700, color: c }) +
      text(x + 58, 205, "入る", { size: 20 }) +
      text(x + 338, 205, "もれる", { size: 20 });
    return box(40, "(1) 1600秒〜2400秒", "100", "？", "−40", RED) + box(550, "(2) 32cm〜50cm", "？", "140", "＋180", GREEN) + text(240, 285, "？＝100＋40＝140", { weight: 700 }) + text(750, 285, "？＝180＋140＝320", { weight: 700 });
  })(),
);

await save(
  "ND2016-1-2_水のうつり方.png",
  1080,
  420,
  (() => {
    const [b, s, u] = [350, 20, 35];
    // すきま7＋柱5＝12（柱は1本ずつはなして置く）
    const tank = (x, lv, gone) =>
      rect(x, b - lv * s, 12 * u, lv * s, W[0]) +
      (gone ? rect(x, b - 9 * s, 12 * u, 2 * s, "none", RED) : rect(x, b - 9 * s, 12 * u, 2 * s, W[2])) +
      [0, 1, 2, 3, 4]
        .map((i) => {
          const px = x + (1 + i * 2.25) * u;
          return i >= 3 && gone ? rect(px, b - 7 * s, u, 7 * s, W[2], RED) : rect(px, b - 13 * s, u, 13 * s, "#ccc", INK);
        })
        .join("") +
      tankEdge(x, b - 14 * s, 12 * u, b);
    return (
      title(290, 30, "柱が5本（深さ9cm）") +
      tank(80, 9, false) +
      title(830, 30, "2本ぬく（深さ7cm）") +
      tank(620, 7, true) +
      text(68, b - 9 * s, "9", { anchor: "end", size: 22 }) +
      text(68, b - 7 * s, "7", { anchor: "end", size: 22 }) +
      text(290, 385, "黄色＝すきまの上の2cm分", { size: 22 }) +
      text(830, 385, "黄色＝2本のあと（高さ7cm）", { size: 22 }) +
      arrow(520, 200, 600, 200)
    );
  })(),
);

await save(
  "WJ2009-2_3つの置き方.png",
  1080,
  400,
  (() => {
    const [b, s, w] = [320, 24, 240];
    const t = (x, name, lv, a, h, note) =>
      title(x + w / 2, 30, name) +
      rect(x, b - lv * s, w, lv * s, W[0]) +
      rect(x + w / 2 - (a * 4) / 2, b - h * s, a * 4, h * s, "#ddd", INK) +
      tankEdge(x, b - 9.5 * s, w, b) +
      text(x + w / 2, b - (h * s) / 2, `${a}cm²`, { size: 20 }) +
      text(x - 8, b - lv * s, lv, { anchor: "end", size: 22, color: BLUE, weight: 700 }) +
      text(x + w / 2, b + 35, note, { size: 20 });
    return t(70, "A の面が下", 4, 30, 8, "沈んだ部分 30×4＝120") + t(430, "B の面が下", 6, 40, 6, "沈んだ部分 40×6＝240") + t(790, "C の面が下", 6, 48, 5, "全部つかる（高さ5cm）");
  })(),
);

await save(
  "WG2021-2_2つの水面.png",
  960,
  520,
  graph({
    x: 100, y: 450, w: 660, h: 350, xm: 85, ym: 36, xl: "秒", yl: "深さ（cm）",
    xt: [[30, "30"], [45, "45"], [50, "50", 28], [60, "60"], [75, "75"]], yt: [[18, "18"], [33, "33"]], marks: [[30, 18], [45, 18], [60, 24], [75, 33]],
    lines: [{ pts: [[0, 0], [82.5, 33]], color: BLUE, width: 5 }, { pts: [[0, 0], [30, 18], [50, 18], [75, 33], [84, 33]], color: RED, width: 5 }],
  }) +
    text(250, 300, "A", { color: RED, weight: 700, size: 30 }) +
    text(290, 400, "B", { color: BLUE, weight: 700, size: 30 }) +
    text(500, 345, "Aは止まっている（30〜50秒）", { color: RED, ...L20 }) +
    text(690, 95, "75秒：Aがいっぱい", { color: RED, size: 20 }),
);

await save(
  "ND2016-2-2_2つの水面.png",
  960,
  500,
  graph({
    x: 110, y: 430, w: 660, h: 330, xm: 330, ym: 80, xl: "秒", yl: "水深（cm）",
    xt: [[168, "168"], [200, "200"], [320, "320"]], yt: [[35, "35"], [50, "50"], [80, "80"]], marks: [[168, 35], [168, 50], [200, 50], [320, 80]],
    lines: [{ pts: [[0, 0], [168, 50], [200, 50], [320, 80]], color: BLUE, width: 5 }, { pts: [[0, 0], [168, 35], [200, 50], [320, 80]], color: RED, width: 5 }],
  }) +
    text(250, 265, "Q", { color: BLUE, weight: 700, size: 30 }) +
    text(330, 370, "P", { color: RED, weight: 700, size: 30 }) +
    text(525, 300, "QからあふれてPへ", { ...L20, color: RED }),
);

await save(
  "OI2014-4_真横.png",
  900,
  440,
  (() => {
    const [x, b, s] = [140, 395, 8];
    return (
      title(300, 24, "真横から見た図（はば20cm）") +
      rect(x, b - 250, 30 * s, 250, W[0]) +
      rect(x, b - 300, 30 * s, 50, W[2]) +
      rect(x + 30 * s, b - 300, 5 * s, 18, W[2]) +
      path([[x, b - 300], [x, b], [x + 30 * s, b], [x + 30 * s, b - 282], [x + 35 * s, b - 282], [x + 35 * s, b - 300]]) +
      text(x + 15 * s, b - 125, "はじめの水 50cm") +
      text(x + 15 * s, b - 275, "あと5cm", { weight: 700 }) +
      text(x + 15 * s, b + 28, "30cm", { size: 22 }) +
      text(x + 17 * s, b - 318, "35cm", { size: 22 }) +
      text(x - 12, b - 250, "50", { anchor: "end", size: 22 }) +
      text(x - 12, b - 300, "55", { anchor: "end", size: 22 }) +
      text(x + 35 * s + 16, b - 291, "出っぱり：5cm × 高さ1.5cm", { anchor: "start", size: 22 }) +
      text(x + 35 * s + 16, b - 215, "黄色いところが、あと入る分", { anchor: "start", size: 22 }) +
      text(x + 35 * s + 16, b - 175, "30×20×5 ＋ 5×20×1.5", { anchor: "start", size: 22 })
    );
  })(),
);

await save(
  "ND2015-2-1_しくみ.png",
  1180,
  440,
  (() => {
    const [b, s] = [390, 13];
    // 水面のはじめの高さを12cmとしてかく
    const scene = (x, name, low) => {
      const lv = low ? 19 : 12;
      const bottom = low ? 9 : 12;
      return (
        title(x + 150, 30, name) +
        rect(x, b - 12 * s, 300, 12 * s, W[0]) +
        (low ? rect(x, b - 19 * s, 45, 7 * s, W[2]) + rect(x + 255, b - 19 * s, 45, 7 * s, W[2]) : "") +
        rect(x + 45, b - bottom * s - 170, 210, 170, "#e2e2e2", INK) +
        (low ? rect(x + 45, b - 12 * s, 210, 3 * s, W[2], RED) : "") +
        tankEdge(x, b - 25 * s, 300, b) +
        text(x + 150, b - bottom * s - 110, "物体A（0.7m²）", { size: 22 }) +
        line(x - 14, b - lv * s, x, b - lv * s, { color: BLUE })
      );
    };
    return (
      scene(70, "沈める前", false) +
      scene(560, "3cm下げたあと", true) +
      arrow(405, 250, 520, 250) +
      text(875, b - 10.5 * s, "追い出された水（3cm）", { color: RED, ...L20 }) +
      text(875, b - 15.5 * s, "すきまに上がる（7cm）", { color: "#b36b00", ...L20 }) +
      text(875, b - 5 * s, "0.7×3＝0.3×7", L20)
    );
  })(),
);

await save(
  "TK2011-1_2つの水面.png",
  980,
  520,
  graph({
    x: 100, y: 450, w: 680, h: 350, xm: 600, ym: 40, xl: "秒", yl: "高さ（cm）",
    xt: [[160, "160"], [340, "340"], [440, "440"], [580, "580"]], yt: [[10, "10"], [20, "20"], [30, "30"], [40, "40"]], marks: [[160, 30], [340, 20], [440, 10]],
    lines: [{ pts: [[0, 40], [160, 30]], color: INK, width: 5 }, { pts: [[160, 30], [580, 0]], color: BLUE, width: 5 }, { pts: [[160, 30], [340, 20], [540, 0]], color: RED, width: 5 }],
  }) +
    text(420, 215, "内側（おもりの上は広さ900cm²）", { color: RED, ...L20 }) +
    text(540, 295, "340秒から 広さ500cm²で速くなる", { color: RED, ...L20 }) +
    text(270, 340, "外側（700cm²）", { color: BLUE, size: 20, anchor: "end" }) +
    text(615, 345, "440秒で同じ高さ", { weight: 700, ...L20 }),
);

await save(
  "ND2012-2-3_差し引き.png",
  1040,
  380,
  (() => {
    const row = (y, name, a, b1, c, d, t) =>
      text(40, y + 45, name, { anchor: "start", weight: 700 }) +
      rect(260, y, 350, 90, W[0], INK) +
      rect(650, y, 350, 90, W[1], INK) +
      text(435, y + 28, a, { size: 22 }) +
      text(435, y + 63, b1, { weight: 700, color: RED }) +
      text(825, y + 28, c, { size: 22 }) +
      text(825, y + 63, d, { weight: 700, color: RED }) +
      text(630, y + 112, t, { size: 20 });
    return (
      title(435, 35, "前半（B1本＝4）") +
      title(825, 35, "後半（B1本＝3）") +
      row(70, "A2本・B3本", "出る12 − 入る3", "1分に9へる → 48分", "出る9 − 入る3", "1分に6へる → 72分", "") +
      row(210, "A8本・B6本", "出る24 − 入る12", "1分に12へる → 36分", "出る18 − 入る12", "1分に6へる → 72分", "") +
      text(630, 345, "どの箱も、へる水は同じ（タンクの半分）", { weight: 700 })
    );
  })(),
);

await save(
  "WG2023-4_入る量.png",
  1080,
  400,
  (() => {
    const g = (x, y, r, rows, red = []) =>
      rows.map((cells, j) => cells.map((v, i) => `<circle cx="${x + i * 2 * r}" cy="${y + j * 2 * r}" r="${r}" fill="${red.includes(`${j}${i}`) ? "#ffe0dc" : "#eaf3fd"}" stroke="${INK}" stroke-width="2"/>` + text(x + i * 2 * r, y + j * 2 * r, v, { size: 20, weight: 700 })).join("")).join("");
    return (
      title(150, 35, "2段目") +
      g(112, 140, 38, [["3.2", "3.2"], ["3.2", "3.2"]]) +
      title(490, 35, "3段目") +
      g(414, 115, 38, [["0.8", "イ1.6", "0.8"], ["ウ1.6", "ア3.2", "オ1.6"], ["0.8", "エ1.6", "0.8"]], ["10", "11", "20", "21"]) +
      title(880, 35, "カに入る水（130秒〜190秒）") +
      text(880, 110, "ア 3.2÷4＝0.8") +
      text(880, 155, "ウ 1.6÷4＝0.4") +
      text(880, 200, "エ 1.6÷4＝0.4") +
      text(880, 245, "角 まだあふれていない", { color: GRAY }) +
      text(880, 300, "合計 毎秒1.6mL", { weight: 700, color: RED }) +
      text(490, 350, "赤＝カの上にのっている4個", { size: 20, color: RED }) +
      text(150, 350, "数は毎秒のmL", { size: 20 })
    );
  })(),
);

await save(
  "WG2023-3_3つの段.png",
  1000,
  460,
  (() => {
    const [x, b, s, w] = [90, 400, 22, 480];
    // 容器の口は右がわ。はばは広さではなく、上から見た図の長さに合わせる
    const [p, q, r] = [x + w - 240, x + w - 96, x + w - 192];
    const Y = (v) => b - v * s;
    return (
      rect(x, Y(14.7), w, 3.7 * s, W[3]) +
      poly([[x, Y(0)], [p, Y(0)], [p, Y(3)], [q, Y(3)], [q, Y(7.667)], [r, Y(7.667)], [r, Y(11)], [x, Y(11)]], W[0], "none", 0) +
      path([[p, Y(0)], [p, Y(3)], [q, Y(3)], [q, Y(7.667)], [r, Y(7.667)], [r, Y(11)]]) +
      tankEdge(x, Y(15.5), w, b) +
      text(p + 130, Y(1.5), "200cm²", { size: 22, weight: 700 }) +
      text(q + 48, Y(5.3), "32cm²", { size: 22, weight: 700 }) +
      text(r + 96, Y(9.3), "128cm²", { size: 22, weight: 700 }) +
      text(x + 110, Y(5.5), "外側の水") +
      text(x + w / 2, Y(12.85), "ここからは全部いっしょ（400cm²）", { size: 22 }) +
      [[3, "あ"], [7.667, "い"], [11, "う"], [14.7, "え"]].map(([v, n]) => text(x - 14, Y(v), n, { anchor: "end", weight: 700 }) + line(x - 10, Y(v), x, Y(v), { width: 2 })).join("") +
      text(x + w + 24, Y(12.85), "え＝14.7", { anchor: "start", size: 22 }) +
      text(x + w + 24, Y(9.3), "上の段", { anchor: "start", size: 22 }) +
      text(x + w + 24, Y(5.3), "まん中の段", { anchor: "start", size: 22 }) +
      text(x + w + 24, Y(1.5), "下の段", { anchor: "start", size: 22 })
    );
  })(),
);

await save(
  "WG2010-4_残る水.png",
  1080,
  520,
  (() => {
    const [x, b, s] = [90, 400, 20];
    const X = (v) => x + (18 - v) * s; // v＝右の面からの長さ
    const Y = (v) => b - v * s;
    const [x2, t, k] = [680, 70, 13];
    const X2 = (v) => x2 + (18 - v) * k;
    const D = (v) => t + (30 - v) * k; // v＝手前からの長さ
    return (
      title(270, 30, "正面から見た図") +
      poly([[X(0), Y(12)], [X(0), Y(9)], [X(3), Y(9)]], W[2], "none", 0) +
      poly([[X(0), Y(0)], [X(12), Y(0)], [X(3), Y(9)], [X(0), Y(9)]], W[0], "none", 0) +
      tankEdge(x, Y(12), 18 * s, b) +
      line(X(18), Y(9), X(0), Y(9), { color: GRAY, dash: "8 6" }) +
      line(X(0), Y(12), X(12), Y(0), { color: RED, width: 5 }) +
      text(X(13.5), Y(10.2), "三角柱の高さ 9cm", { size: 20, color: "#555" }) +
      text(X(3.6), Y(4), "㋐", { weight: 700 }) +
      text(X(1), Y(10), "㋑", { weight: 700 }) +
      text(X(6), b + 28, "12cm", { size: 22 }) +
      text(X(0) + 12, Y(6), "12cm", { size: 22, anchor: "start" }) +
      text(X(8.5), Y(6), "45度の水面", { size: 20, color: RED, anchor: "end" }) +
      title(x2 + 9 * k, 30, "真上から見た図") +
      rect(x2, t, 18 * k, 30 * k, "#fff", INK) +
      poly([[X2(0), D(0)], [X2(0), D(30)], [X2(18), D(30)]], "#ddd", INK, 2) +
      poly([[X2(0), D(0)], [X2(12), D(0)], [X2(12), D(20)]], W[0], BLUE, 3) +
      poly([[X2(0), D(30)], [X2(3), D(30)], [X2(3), D(5)], [X2(0), D(0)]], W[2], "#b36b00", 3) +
      text(X2(8.6), D(5), "㋐", { weight: 700 }) +
      text(X2(1.5), D(17), "㋑", { weight: 700 }) +
      text(X2(6), D(0) + 26, "12cm", { size: 22 }) +
      text(X2(12) - 10, D(9), "20cm", { size: 22, anchor: "end" }) +
      text(X2(8), D(25), "三角柱", { size: 22 }) +
      text(X2(0) + 12, D(15), "30cm", { size: 22, anchor: "start" }) +
      text(X2(1.5), t - 14 + 0, "3", { size: 18 })
    );
  })(),
);
// ───── 栄光学園 ─────

await save(
  "EK2011-5_2つの場合.png",
  1060,
  430,
  (() => {
    const b = 360;
    // 広さ100cm²＝330px、1cm＝24px。B は左によせてかく
    const scene = (x, name, w, inB, out, first) =>
      title(x + 165, 35, name) +
      rect(x, b - inB * 24, w, inB * 24, first === "in" ? W[2] : W[0]) +
      rect(x + w, b - out * 24, 330 - w, out * 24, first === "in" ? W[0] : W[2]) +
      tankEdge(x, b - 240, 330, b) +
      line(x + w, b, x + w, b - 120, { width: 6 }) +
      line(x, b - 120, x + 330, b - 120, { color: GRAY, width: 1.5, dash: "5 5" }) +
      text(x - 12, b - 120, "5cm", { size: 22, anchor: "end" }) +
      text(x - 12, b - 240, "10cm", { size: 22, anchor: "end" }) +
      arrow(x + w / 2, b - 285, x + w / 2, b - 215) +
      arrow(x + w + (330 - w) / 2, b - 285, x + w + (330 - w) / 2, b - 215) +
      text(x + w / 2, b - 30, "Bの中", { size: 22, weight: 700 }) +
      text(x + w + (330 - w) / 2, b - 30, "Bの外", { size: 22, weight: 700 });
    return (
      scene(100, "10秒後：Bの中が先", 110, 5, 2.5, "in") +
      text(265, b + 35, "B＝33と1/3cm²", { weight: 700, color: RED }) +
      scene(640, "10秒後：Bの外が先", 220, 2.5, 5, "out") +
      text(805, b + 35, "B＝100−33と1/3＝66と2/3cm²", { weight: 700, color: RED })
    );
  })(),
);

await save(
  "EK2011-5_3つの水面.png",
  1200,
  560,
  (() => {
    const g = (x, name, a, d) =>
      title(x + 220, 30, name) +
      graph({
        x, y: 470, w: 430, h: 340, xm: 45, ym: 15, xl: "秒", yl: "cm",
        xt: [[5], [10], [20], [30], [45]],
        yt: [[5], [10], [15]],
        marks: [[5, 5], [10, 5], [20, 10], [30, 10], [45, 15]],
        lines: [
          { pts: [[0, 0], [5, 5], [10, 5], [20, 10], [30, 10], [45, 15]], color: "#ccc", width: 16 },
          { pts: d, color: BLUE, width: 4 },
          { pts: a, color: RED, width: 4 },
          { pts: [[0, 0], [5, 5], [a.find((p) => p[1] === 5)[0], 5]], color: GREEN, width: 4 },
        ],
      });
    return (
      g(80, "㋐ Aの中が先に10cm（C＝25）", [[0, 0], [5, 5 / 3], [10, 5], [20, 10], [30, 10], [45, 15]], [[0, 0], [20, 4], [30, 10], [45, 15]]) +
      g(680, "㋑ Aの外が先に10cm（C＝14と2/7）", [[0, 0], [5, 5 / 6], [17.5, 5], [20, 40 / 7], [30, 10], [45, 15]], [[0, 0], [20, 10], [30, 10], [45, 15]]) +
      text(600, 535, `<tspan fill="${GREEN}">緑＝Cの中</tspan>　<tspan fill="${RED}">赤＝Aの中（Cの外）</tspan>　<tspan fill="${BLUE}">青＝Aの外（Dの中）</tspan>　<tspan fill="#777">灰色＝問題のグラフ</tspan>`, { size: 22, weight: 700 })
    );
  })(),
);
// ───── 水槽の面積図（横＝底面積、たて＝高さ、中＝体積と時間） ─────

/** 面積図の1マス。中に体積（太字）と時間などを書く */
const cell = (x, y, w, h, fill, rows) =>
  rect(x, y, w, h, fill, INK) + rows.map(([s, o = {}], i) => text(x + w / 2, y + h / 2 + (i - (rows.length - 1) / 2) * 32, s, { size: 24, ...o })).join("");
const VOL = { weight: 700 };
const TIME = { color: RED, weight: 700 };
/** 高さの寸法（左がわ） */
const tall = (x, y, h, s) => line(x, y + 4, x, y + h - 4, { color: BLUE, width: 2 }) + text(x - 10, y + h / 2, s, { size: 22, color: BLUE, anchor: "end" });

await save(
  "M_面積図.png",
  1080,
  470,
  (() => {
    const [x, b] = [170, 380];
    return (
      title(800, 90, "水槽の面積図") +
      cell(x, b - 210, 450, 210, W[0], [["600×10＝6000cm³", VOL], ["12分", TIME]]) +
      cell(x, b - 315, 300, 105, W[1], [["400×5＝2000cm³", VOL], ["？分", TIME]]) +
      tall(x - 14, b - 210, 210, "10cm") +
      tall(x - 14, b - 315, 105, "5cm") +
      text(x + 225, b + 28, "底面積 600cm²", { size: 22, color: BLUE }) +
      text(x + 150, b - 335, "底面積 400cm²", { size: 22, color: BLUE }) +
      text(680, 150, "横 ＝ 底面積（cm²）", { anchor: "start", color: BLUE }) +
      text(680, 192, "たて ＝ 高さ（cm）", { anchor: "start", color: BLUE }) +
      text(680, 234, "中 ＝ 体積（cm³）と時間", { anchor: "start", weight: 700 }) +
      text(680, 300, "1分の量：6000÷12＝500cm³", { anchor: "start", size: 22 }) +
      text(680, 338, "上の段：2000÷500＝4分", { anchor: "start", size: 22, color: RED, weight: 700 })
    );
  })(),
);

await save(
  "WG2011-2_面積図.png",
  1180,
  560,
  (() => {
    const [b, s, w] = [480, 8, 330];
    const tank = (x, name, parts) =>
      title(x + w / 2, 32, name) +
      parts +
      tankEdge(x, b - 50 * s, w, b) +
      line(x - 8, b - 32 * s, x + w + 8, b - 32 * s, { color: RED, width: 2, dash: "8 6" }) +
      text(x + w + 14, b - 32 * s, "穴", { size: 22, color: RED, anchor: "start" }) +
      text(x - 12, b - 32 * s, "32cm", { size: 22, color: BLUE, anchor: "end" }) +
      text(x - 12, b - 50 * s, "50cm", { size: 22, color: BLUE, anchor: "end" }) +
      text(x + w / 2, b + 30, "底面積 4000cm²", { size: 22, color: BLUE });
    return (
      tank(
        110,
        "(1) 40cm → 32cm にへる",
        rect(110, b - 32 * s, w, 32 * s, W[0]) +
          cell(110, b - 40 * s, w, 8 * s, "#f8c9c2", [["4000×8＝32000cm³", VOL], ["800秒でへった", TIME]]) +
          text(98, b - 40 * s, "40cm", { size: 22, color: BLUE, anchor: "end" }) +
          text(110 + w / 2, b - 16 * s, "ここは変わらない", { size: 22, color: GRAY }),
      ) +
      tank(
        680,
        "(2) 32cm → 50cm にふえる",
        rect(680, b - 32 * s, w, 32 * s, W[0]) + cell(680, b - 50 * s, w, 18 * s, W[1], [["4000×18＝72000cm³", VOL], ["400秒でふえた", TIME]]) + text(680 + w / 2, b - 16 * s, "まだもれていない", { size: 22, color: GRAY }),
      ) +
      text(110 + w / 2, b + 66, "32000÷800＝毎秒40cm³ ずつへる", { size: 22, weight: 700 }) +
      text(680 + w / 2, b + 66, "72000÷400＝毎秒180cm³ ずつふえる", { size: 22, weight: 700 })
    );
  })(),
);

await save(
  "ND2016-2-2_面積図.png",
  1000,
  520,
  (() => {
    const [x, b, u, s] = [130, 440, 36, 4.8];
    const three = (v, a, c) => [[v, VOL], [`Aだけ ${a}秒`, { ...TIME, size: 22 }], [`Bだけ ${c}秒`, { color: GREEN, weight: 700, size: 22 }]];
    return (
      cell(x, b - 50 * s, 8 * u, 50 * s, W[0], three("水 240", 240, 192)) +
      cell(x + 8 * u, b - 50 * s, 7 * u, 50 * s, W[1], three("水 210", 210, 168)) +
      cell(x, b - 80 * s, 15 * u, 30 * s, W[2], three("水 270", 270, 216)) +
      line(x + 8 * u, b, x + 8 * u, b - 50 * s, { width: 8 }) +
      tall(x - 14, b - 50 * s, 50 * s, "50cm") +
      tall(x - 14, b - 80 * s, 30 * s, "30cm") +
      text(x + 4 * u, b + 28, "P（広さ 8）", { size: 22, color: BLUE }) +
      text(x + 11.5 * u, b + 28, "Q（広さ 7）", { size: 22, color: BLUE }) +
      text(700, 120, "水の「1」＝", { anchor: "start", size: 22, weight: 700 }) +
      text(700, 152, "Aが1秒に入れる量", { anchor: "start", size: 22, weight: 700 }) +
      text(700, 220, "A：1秒に 1", { anchor: "start", size: 22, color: RED }) +
      text(700, 254, "B：1秒に 1.25", { anchor: "start", size: 22, color: GREEN }) +
      text(700, 288, "AとB：1秒に 2.25", { anchor: "start", size: 22 }) +
      text(700, 356, "下の段の合計 450", { anchor: "start", size: 22 }) +
      text(700, 390, "ぜんぶの合計 720", { anchor: "start", size: 22 })
    );
  })(),
);

await save(
  "ND2016-2-2_168秒.png",
  1000,
  520,
  (() => {
    const [x, b, u, s] = [130, 440, 36, 4.8];
    return (
      title(400, 24, "AとBを同時に開ける") +
      cell(x, b - 35 * s, 8 * u, 35 * s, W[0], [["水 168", VOL], ["0〜168秒", TIME]]) +
      cell(x, b - 50 * s, 8 * u, 15 * s, "#f8c9c2", [["水 72", VOL], ["72÷2.25＝32秒", TIME]]) +
      cell(x + 8 * u, b - 50 * s, 7 * u, 50 * s, W[1], [["水 210", VOL], ["0〜168秒", TIME]]) +
      cell(x, b - 80 * s, 15 * u, 30 * s, W[2], [["水 270", VOL], ["270÷2.25＝120秒", TIME]]) +
      line(x + 8 * u, b, x + 8 * u, b - 50 * s, { width: 8 }) +
      tall(x - 14, b - 35 * s, 35 * s, "35cm") +
      tall(x - 14, b - 50 * s, 15 * s, "15cm") +
      tall(x - 14, b - 80 * s, 30 * s, "30cm") +
      text(x + 4 * u, b + 28, "P", { size: 24, color: BLUE, weight: 700 }) +
      text(x + 11.5 * u, b + 28, "Q", { size: 24, color: BLUE, weight: 700 }) +
      text(700, 180, "③ 200＋120＝320秒", { anchor: "start", size: 22 }) +
      text(700, 242, "② 168＋32＝200秒", { anchor: "start", size: 22 }) +
      text(700, 274, "（QからあふれてPへ）", { anchor: "start", size: 20, color: GRAY }) +
      text(700, 356, "① Qが先に50cm：168秒", { anchor: "start", size: 22 })
    );
  })(),
);

await save(
  "WG2021-2_動きの表.png",
  1120,
  400,
  (() => {
    const cols = [30, 230, 440, 650, 860, 1090];
    const rowsY = [30, 90, 165, 240, 350];
    const body = [
      ["", "0〜30秒", "30〜50秒", "50〜75秒", "75秒から"],
      ["A（毎秒）", "0.6cm 上がる", "止まる", "0.6cm 上がる", "いっぱいで止まる"],
      ["B（毎秒）", "0.4cm 上がる", "0.4cm 上がる", "0.4cm 上がる", "0.4cm 上がる"],
      ["差の動き", "A が 6cm 先へ", "B が 8cm つめる|（6cm → 0 → 2cm）", "A が 5cm つめる|（2cm → 0 → 3cm）", "B がつめる"],
    ];
    return (
      rect(cols[2], rowsY[0], cols[3] - cols[2], rowsY[4] - rowsY[0], "#fff3cf") +
      rowsY.map((y) => line(cols[0], y, cols[5], y, { color: GRAY, width: 2 })).join("") +
      cols.map((x) => line(x, rowsY[0], x, rowsY[4], { color: GRAY, width: 2 })).join("") +
      body
        .map((r, i) =>
          r
            .map((s, j) => {
              const parts = s.split("|");
              return parts
                .map((p, k) =>
                  text((cols[j] + cols[j + 1]) / 2, (rowsY[i] + rowsY[i + 1]) / 2 + (k - (parts.length - 1) / 2) * 32, p, {
                    size: k ? 20 : 22,
                    weight: i === 0 || j === 0 ? 700 : 400,
                    color: i === 1 ? RED : i === 2 ? BLUE : INK,
                  }),
                )
                .join("");
            })
            .join(""),
        )
        .join("") +
      text(545, 378, "↑ B だけが動く。ここから始める", { size: 22, weight: 700, color: "#b36b00" })
    );
  })(),
);

// ───── 残りの23問の面積図・場面の図 ─────

/**
 * 面積図をまとめてかく。長さは x・y とも「その図の単位」で書き、sx・sy（1あたりの px）でのばす。
 * panels：[{ x（px）, sx, sy, name, cells: [[左, 下, 横, たて, 色, [行…]]], walls: [[左, 高さ]], talls: [[下, たて, 字, 右にずらす px]], wides: [[左, 横, 字]], edge: [横, たて] }]
 * 行の頭の「!」は太字（体積）、「@」は赤（時間）、「_」は灰色の小さい字。色は W の番号か、色の名前
 */
const PINK = "#f8c9c2";
const SOLID = "#ddd";
const rowsOf = (list) => list.map((s) => (s[0] === "!" ? [s.slice(1), VOL] : s[0] === "@" ? [s.slice(1), TIME] : s[0] === "_" ? [s.slice(1), { color: "#666", size: 20 }] : [s, { size: 22 }]));
const menseki = (name, w, h, { b, panels, notes = [], extra = "" }) =>
  save(
    name,
    w,
    h,
    panels
      .map(({ x, sx, sy, name: head, cells, walls = [], talls = [], wides = [], edge, under }) => {
        const X = (v) => x + v * sx;
        const Y = (v) => b - v * sy;
        const width = edge?.[0] ?? Math.max(...cells.map((c) => c[0] + c[2]));
        return (
          (head ? title(X(width / 2), 32, head) : "") +
          cells.map(([l, d, cw, ch, fill, rows = []]) => cell(X(l), Y(d + ch), cw * sx, ch * sy, typeof fill === "number" ? W[fill] : fill, rowsOf(rows))).join("") +
          (edge ? tankEdge(x, Y(edge[1]), width * sx, b) : "") +
          walls.map(([l, wh]) => line(X(l), b, X(l), Y(wh), { width: 8 })).join("") +
          talls.map(([d, th, s, dx = 0]) => (dx ? line(X(width) + dx, Y(d + th) + 4, X(width) + dx, Y(d) - 4, { color: BLUE, width: 2 }) + text(X(width) + dx + 10, Y(d + th / 2), s, { size: 22, color: BLUE, anchor: "start" }) : tall(x - 14, Y(d + th), th * sy, s))).join("") +
          wides.map(([l, ww, s, top]) => text(X(l + ww / 2), top ? Y(top) - 18 : b + 28, s, { size: 21, color: BLUE })).join("") +
          (under ? text(X(width / 2), b + 64, under, { size: 22, weight: 700 }) : "")
        );
      })
      .join("") +
      notes.map(([x, y, s, o]) => text(x, y, s, { anchor: "start", size: 22, ...o })).join("") +
      extra,
  );
/** 区切りごとの表。head＝見出しの行、rows＝[見出し, …]。hi＝目立たせる列 */
const table = (name, widths, head, rows, { hi, note, rowH = 62 } = {}) => {
  const xs = widths.reduce((a, v) => [...a, a.at(-1) + v], [30]);
  const all = [head, ...rows];
  const H = 30 + all.length * rowH;
  return save(
    name,
    xs.at(-1) + 30,
    H + (note ? 60 : 30),
    (hi ? rect(xs[hi], 30, widths[hi], H - 30, "#fff3cf") : "") +
      Array.from({ length: all.length + 1 }, (_, i) => line(30, 30 + i * rowH, xs.at(-1), 30 + i * rowH, { color: GRAY, width: 2 })).join("") +
      xs.map((x) => line(x, 30, x, H, { color: GRAY, width: 2 })).join("") +
      all.map((r, i) => r.map((s, j) => text((xs[j] + xs[j + 1]) / 2, 30 + (i + 0.5) * rowH, s.replace(/^[@!]/, ""), { size: 22, weight: i === 0 || j === 0 || /^[@!]/.test(s) ? 700 : 400, color: s[0] === "@" ? RED : INK })).join("")).join("") +
      (note ? text(xs.at(-1) / 2 + 15, H + 28, note, { size: 22, weight: 700, color: "#b36b00" }) : ""),
  );
};
const BIG = { weight: 700 };
const R = { color: RED, weight: 700 };

await menseki("SB2020-3_面積図.png", 1080, 560, {
  b: 480,
  panels: [
    { x: 130, sx: 60, sy: 10.5, name: "A（深さ30cm）", edge: [5, 30], cells: [[0, 0, 5, 6, SOLID, ["はじめの水"]], [0, 6, 5, 21, 0, ["!0.6×35＝21cm", "@5分〜40分の35分"]], [0, 27, 5, 3, PINK, ["!3cm 足りない"]]], talls: [[0, 6, "6cm"], [6, 21, "21cm"], [27, 3, "3cm"]], wides: [[0, 5, "底面積 ⑤"]] },
    { x: 620, sx: 60, sy: 10.5, name: "B（深さ40cm）", edge: [3, 40], cells: [[0, 0, 3, 40, 1, ["!1×40＝40cm", "@40分"]]], talls: [[0, 40, "40cm"]], wides: [[0, 3, "底面積 ③"]] },
  ],
  notes: [[830, 250, "40分のとき", BIG], [830, 290, "Bはいっぱい"], [830, 325, "Aはあと3cm", R]],
});

await menseki("EK2011-5_面積図.png", 1080, 470, {
  b: 390,
  panels: [
    {
      x: 130, sx: 5.4, sy: 32, edge: [100, 10], walls: [[100 / 3, 5]],
      cells: [[0, 0, 100 / 3, 5, 0, ["蛇口1つで", "@10秒"]], [100 / 3, 0, 200 / 3, 2.5, 1, ["蛇口1つで", "@同じ10秒"]], [100 / 3, 2.5, 200 / 3, 2.5, PINK, ["蛇口2つで", "@5秒（水平の間）"]], [0, 5, 100, 5, 2, ["!100×5＝500cm³", "@蛇口2つで15秒"]]],
      talls: [[0, 5, "5cm"], [5, 5, "5cm"]], wides: [[0, 100 / 3, "先に5cmになる部屋"], [100 / 3, 200 / 3, "もう1つの部屋"]],
    },
  ],
  notes: [[715, 95, "① まず、上の段を見る", BIG], [715, 135, "蛇口2つで1秒に"], [715, 167, "500÷15＝33と1/3cm³"], [715, 230, "② 次に、左下の部屋", BIG], [715, 270, "蛇口1つで10秒"], [715, 302, "広さ×5＝166と2/3cm³", R]],
});

await menseki("JG2010-6_面積図.png", 1120, 560, {
  b: 460,
  panels: [
    { x: 140, sx: 0.8, sy: 6, name: "Bの中", edge: [210, 60], cells: [[0, 0, 210, 60, 2, ["!12600", "!cm³", "@Dで9分"]]], talls: [[0, 60, "60cm"]], wides: [[0, 210, "210cm²"]] },
    { x: 490, sx: 0.34, sy: 26, name: "Aの中（Bのまわり）", edge: [1050, 14], cells: [[0, 0, 1050, 6, 0, ["!6300cm³", "@Cだけで9分"]], [0, 6, 1050, 6, 1, ["!6300cm³（下と同じ量）", "@CとDで3分"]]], talls: [[0, 6, "6cm"], [6, 6, "6cm"]], wides: [[0, 1050, "広さ ？cm²"]] },
  ],
  notes: [[870, 210, "同じ6cm分", BIG], [870, 250, "9分 → 3分"], [870, 290, "CとDの速さは", BIG], [870, 325, "Cの3倍", R]],
  extra: text(560, 535, "（左と右で、たての1cmの大きさはちがう）", { size: 20, color: "#666" }),
});

await menseki("KS2013-3_面積図.png", 1180, 500, {
  b: 400,
  panels: [
    { x: 110, sx: 7.4, sy: 38, name: "8分：あふれ始める", edge: [56, 9], walls: [[16, 5]], cells: [[0, 0, 16, 5, 0, ["!80m³"]], [16, 0, 40, 5, "#fff", ["!あと 40×5＝200m³", "_（まだ空っぽ）"]]], talls: [[0, 5, "5m"]], wides: [[0, 16, "A 16m²"], [16, 40, "B 40m²"]], under: "水80m³ ／ 仕切りまで 280m³" },
    { x: 690, sx: 7.4, sy: 38, name: "13と5/19分：等しくなる", edge: [56, 9], walls: [[16, 45 / 19]], cells: [[0, 0, 16, 45 / 19, 0, []], [16, 0, 40, 45 / 19, 0, ["!56×高さ＝入れた水"]]], talls: [[0, 45 / 19, "2と7/19m"]], wides: [[0, 16, "A 16m²"], [16, 40, "B 40m²"]], under: "仕切りも水面も同じ高さ" },
  ],
  extra: line(690 + 0, 400 - 5 * 38, 690 + 56 * 7.4, 400 - 5 * 38, { color: GRAY, width: 2, dash: "8 6" }) + text(890, 400 - 5 * 38 - 18, "8分のときの仕切り", { size: 20, color: GRAY }) + arrow(890, 220, 890, 290, RED),
});

await menseki("SB2026-3_面積図.png", 1180, 600, {
  b: 520,
  panels: [
    {
      x: 110, sx: 0.23, sy: 7.6, edge: [2700, 60], walls: [[600, 24], [1500, 36]],
      cells: [[0, 0, 600, 24, 0, ["!14400", "@A 16分"]], [600, 0, 900, 24, 1, ["!21600", "@A 24分"]], [0, 24, 1500, 12, 2, ["!18000cm³", "@A 20分"]], [1500, 0, 1200, 36, 3, ["!43200cm³", "@B 27分"]], [0, 36, 2700, 24, "#f1f1f1", ["!64800cm³", "@B 40.5分"]]],
      talls: [[0, 24, "24cm"], [24, 12, "12cm"], [36, 24, "24cm"]], wides: [[0, 600, "P 600"], [600, 900, "Q 900"], [1500, 1200, "R 1200（cm²）"]],
    },
  ],
  notes: [[775, 110, "赤＝その管だけで入れた時間", R], [775, 170, "PとQの3つの合計", BIG], [775, 205, "管A：16＋24＋20＝60分"], [775, 240, "管B：60.75−27＝33.75分"], [775, 275, "→ どちらも54000cm³"], [775, 340, "上の段とその下（管B）", BIG], [775, 375, "40.5分：60.75分＝2：3"], [775, 410, "→ 高さも 2：3"]],
});
await menseki("SB2026-3_30分.png", 1060, 540, {
  b: 450,
  panels: [{ x: 110, sx: 0.23, sy: 7.6, name: "30分後のようす", edge: [2700, 48], walls: [[600, 24], [1500, 36]], cells: [[0, 0, 600, 24, 0, ["24cm", "いっぱい"]], [600, 0, 900, 14, 1, ["14cm"]], [600, 14, 900, 10, PINK, ["!9000cm³"]], [1500, 0, 1200, 36, 3, ["36cm", "いっぱい"]]], talls: [[0, 24, "24cm"]], wides: [[0, 600, "P 600"], [600, 900, "Q 900"], [1500, 1200, "R 1200（cm²）"]] }],
  notes: [[775, 200, "Pからも Rからも", BIG], [775, 235, "Qにあふれてくる", BIG], [775, 285, "1分に 900＋1600", R], [775, 320, "＝2500cm³", R], [775, 375, "9000÷2500＝3.6分"]],
  extra: arrow(110 + 560 * 0.23, 235, 110 + 800 * 0.23, 300, BLUE) + arrow(110 + 1600 * 0.23, 150, 110 + 1300 * 0.23, 290, BLUE),
});

await menseki("TK2011-1_面積図.png", 1080, 560, {
  b: 480,
  panels: [
    {
      x: 120, sx: 0.32, sy: 10.5, edge: [1600, 40], walls: [[700, 30]],
      cells: [[0, 0, 700, 30, 0, ["!21000cm³", "@210秒"]], [700, 0, 900, 30, 1, []], [1200, 0, 400, 20, SOLID, ["おもり"]], [0, 30, 1600, 10, 2, ["!16000cm³　100×160", "@160秒"]]],
      talls: [[0, 30, "30cm"], [30, 10, "10cm"]], wides: [[0, 700, "外側 700cm²"], [700, 900, "内側 900cm²"]],
    },
  ],
  notes: [[690, 120, "内側に入った時間", BIG], [690, 155, "560−210−160＝190秒", R], [690, 205, "入った水", BIG], [690, 240, "100×190＝19000cm³"], [690, 290, "おもりがなければ", BIG], [690, 325, "900×30＝27000cm³"], [690, 375, "差の8000cm³が、おもり", R]],
  extra: text(120 + 950 * 0.32, 480 - 24 * 10.5, "19000cm³", { weight: 700 }) + text(120 + 950 * 0.32, 480 - 13 * 10.5, "190秒", TIME),
});
await menseki("TK2011-1_340秒.png", 1040, 500, {
  b: 410,
  panels: [{ x: 120, sx: 0.32, sy: 10.5, name: "340秒後のようす", edge: [1600, 30], walls: [[700, 30]], cells: [[0, 0, 700, 120 / 7, 0, ["17と1/7cm"]], [700, 0, 500, 20, 1, ["20cm"]], [1200, 0, 400, 20, SOLID, ["おもり"]]], talls: [[0, 30, "30cm"]], wides: [[0, 700, "700cm²"], [700, 500, "500cm²"], [1200, 400, "400cm²"]] }],
  notes: [[690, 150, "ここから1秒に", BIG], [690, 190, "内側 50÷500＝1/10cm", R], [690, 225, "外側 50÷700＝1/14cm", { color: BLUE, weight: 700 }], [690, 280, "差 20−17と1/7＝2と6/7cm"], [690, 330, "内側のほうが速いので"], [690, 365, "差がちぢまっていく"]],
});

await menseki("WG2023-3_面積図.png", 1080, 540, {
  b: 460,
  panels: [
    {
      x: 120, sx: 1.35, sy: 25, edge: [400, 15.5],
      cells: [[0, 0, 267, 11, 0, ["!外側の水", "!3224cm³", "@8.06分"]], [267, 0, 133, 11, 1, ["!容器", "!1176cm³"]], [0, 11, 400, 3.7, 2, ["!全体が上がる"]]],
      talls: [[0, 11, "う cm"], [0, 14.7, "え cm", 22]], wides: [[0, 400, "合わせて、底面積 400cm²"]],
    },
  ],
  notes: [[790, 180, "容器の形は", BIG], [790, 215, "でこぼこでも、", BIG], [790, 250, "水と合わせれば", BIG], [790, 285, "ただの直方体", R], [790, 350, "3224＋1176"], [790, 385, "＝4400cm³"]],
});
await menseki("WG2023-3_つるかめ.png", 1060, 500, {
  b: 420,
  panels: [
    {
      x: 180, sx: 3.1, sy: 41,
      cells: [[0, 0, 32, 14 / 3, 0, ["まん中"]], [32, 0, 96, 14 / 3, PINK, ["!多い分 448cm³", "たて？cm × 96cm²"]], [0, 14 / 3, 128, 10 / 3, 1, ["上の段"]]],
      talls: [[0, 14 / 3, "？cm"], [0, 8, "8cm", 22]], wides: [[0, 32, "32"], [32, 96, "128−32＝96"]],
    },
  ],
  notes: [[700, 130, "全部が128cm²なら", BIG], [700, 165, "128×8＝1024cm³"], [700, 215, "本当は 576cm³"], [700, 265, "多すぎた分（赤）", R], [700, 300, "1024−576＝448cm³", R], [700, 350, "448÷96＝4と2/3cm"]],
});

await menseki("KJ2020-6_面積図.png", 1120, 520, {
  b: 430,
  panels: [
    { x: 130, sx: 0.8, sy: 19, name: "容器A", edge: [360, 18], cells: [[0, 0, 360, 6, SOLID, ["はじめの水"]], [0, 6, 360, 3.6, 0, ["!1296cm³ ・ 毎分24", "@54分"]], [0, 9.6, 360, 8.4, 1, ["!3024cm³ ・ 毎分37.8", "@80分"]]], talls: [[0, 6, "6cm"], [6, 3.6, "3.6cm"], [9.6, 8.4, "8.4cm"]], wides: [[0, 360, "360cm²"]] },
    { x: 650, sx: 0.8, sy: 19, name: "容器B", edge: [360, 18], cells: [[0, 0, 360, 7.2, 0, ["!2592cm³ ・ 毎分48", "@54分"]], [0, 7.2, 360, 7.6, 1, ["!2736cm³ ・ 毎分34.2", "@80分"]]], talls: [[0, 7.2, "7.2cm"], [7.2, 7.6, "7.6cm"]], wides: [[0, 360, "360cm²"]] },
  ],
  extra: text(530, 500, "青＝ポンプが動く前　　緑＝動いたあと（ここの 7.6cm から始める）", { size: 22, weight: 700 }),
});
await menseki("KJ2020-6_2の面積図.png", 1120, 520, {
  b: 430,
  panels: [
    { x: 130, sx: 0.8, sy: 19, name: "容器A", edge: [360, 18], cells: [[0, 0, 360, 6, SOLID, ["はじめの水"]], [0, 6, 360, 12, 2, ["!あと 4320cm³"]]], talls: [[6, 12, "12cm"]], wides: [[0, 360, "360cm²"]] },
    { x: 650, sx: 0.8, sy: 19, name: "容器B", edge: [360, 18], cells: [[0, 0, 360, 7.2, 0, ["!2592cm³", "@54分"]], [0, 7.2, 360, 10.8, 1, ["!3888cm³", "@150−54＝96分"]]], talls: [[0, 7.2, "7.2cm"], [7.2, 10.8, "10.8cm"]], wides: [[0, 360, "360cm²"]] },
  ],
  extra: text(530, 500, "2つ合わせて あと 4320＋6480＝10800cm³　→　10800÷72＝150分", { size: 22, weight: 700 }),
});

await menseki("ND2012-2-3_面積図.png", 1120, 500, {
  b: 400,
  panels: [
    { x: 100, sx: 3.6, sy: 22, name: "(1) A2本・B3本", cells: [[0, 0, 48, 9, 0, ["!前半", "@48分"]], [48, 0, 72, 6, 1, ["!後半", "@72分"]]], talls: [[0, 9, "9"], [0, 6, "6", 14]], wides: [[0, 48, "48分"], [48, 72, "72分"]] },
    { x: 670, sx: 3.6, sy: 22, name: "(2) A8本・B6本", cells: [[0, 0, 36, 12, 0, ["!前半", "@36分"]], [36, 0, 72, 6, 1, ["!後半", "@72分"]]], talls: [[0, 12, "12"], [0, 6, "6", 14]], wides: [[0, 36, "36分"], [36, 72, "72分"]] },
  ],
  extra: text(560, 470, "たて＝1分にへる量、横＝時間。4つの長方形の面積は、どれも「タンク半分」で同じ", { size: 22, weight: 700 }),
});

await table(
  "SB2006-4_動きの表.png",
  [150, 220, 220, 220, 220],
  ["1分に", "0〜16分", "16〜20分", "20〜28分", "28〜36分"],
  [["C（入る）", "小 ＋10L", "小 ＋10L", "小 ＋10L", "大 ＋34L"], ["A（出る）", "−2L", "−2L", "−2L", "−2L"], ["B（出る）", "閉", "開 −24L", "閉", "開 −24L"], ["差し引き", "@＋8L", "@−16L", "@＋8L", "@＋8L"], ["高さ", "0 → 40cm", "40 → 20cm", "20 → 40cm", "40 → 60cm"]],
  { hi: 2, note: "赤の行は、グラフの線のかたむきから出る。黄色の列（Bだけが変わった）からBがわかる" },
);

await save(
  "WG2023-4_時間の表.png",
  1120,
  450,
  (() => {
    const [x0, k] = [190, 4];
    const X = (t) => x0 + t * k;
    const rows = [["1段目", 0, 10, "12.8", W[0]], ["2段目", 10, 50, "3.2", W[0]], ["ア", 50, 90, "3.2", W[1]], ["イ〜オ", 50, 130, "1.6", W[1]], ["角", 50, 210, "0.8", W[1]]];
    const y = (i) => 60 + i * 55;
    return (
      [10, 50, 90, 130, 190, 210].map((t) => line(X(t), 45, X(t), 385, { color: GRAY, width: 1.5, dash: "5 5" }) + text(X(t), 405, t, { size: 22, color: t === 190 ? RED : INK, weight: t === 190 ? 700 : 400 })).join("") +
      rows.map(([n, a, b, v, c], i) => rect(X(a), y(i), (b - a) * k, 40, c, INK) + (i ? text(X((a + b) / 2), y(i) + 20, `毎秒${v}`, { size: 20 }) : "") + text(170, y(i) + 20, n, { anchor: "end", weight: 700 })).join("") +
      rect(X(90), y(5), 40 * k, 40, W[2], INK) + text(X(110), y(5) + 20, "32mL", { size: 20, weight: 700 }) +
      rect(X(130), y(5), 60 * k, 40, PINK, INK) + text(X(160), y(5) + 20, "96mL（毎秒1.6）", { size: 20, weight: 700 }) +
      text(170, y(5) + 20, "カ", { anchor: "end", weight: 700, color: RED }) +
      text(X(214), 405, "秒", { size: 22, anchor: "start" , color: INK}) .replace(/x="[^"]*"/, `x="${X(210) + 30}"`) +
      text(X(90), 435, "帯の右はし＝いっぱいになって、あふれ始める時刻", { size: 22 })
    );
  })(),
);

await save(
  "KJ2018-6_段ごとの黒.png",
  1000,
  460,
  board(70, 420, 72) +
    [["3個", 0], ["2個", 1], ["3個", 2], ["2個", 3], ["3個", 4]].map(([s, i]) => text(450, 420 - 72 * (i + 0.5), s, { anchor: "start", weight: 700 })).join("") +
    [["0秒", "底だけ", "13×9＝117", ""], ["3秒", "1段目", "＋3×4×9＝108", "→ 225（ウ）"], ["6秒", "2段目", "＋2×4×9＝72", "→ 297（イ）"], ["9秒", "3段目", "＋3×4×9＝108", "→ 405（ア）"]].map(([t, a, b, c], i) => { const y = 420 - 72 * (i + 0.5) + 0; return text(560, y, t, { anchor: "start", color: RED, weight: 700, size: 22 }) + text(625, y, `${a} ${b}`, { anchor: "start", size: 21 }) + text(860, y, c, { anchor: "start", size: 21, weight: 700 }); }).join("") +
    text(250, 30, "板1枚の黒は13個", { weight: 700 }) +
    text(745, 80, "横の面は4枚 → 段ごとに4倍", { weight: 700, size: 22 }),
);

await table(
  "KS2017-4_動きの表.png",
  [230, 190, 230, 190],
  ["あ の長さ", "0cm なら", "1cm のびると", "8/9cm のとき"],
  [["い", "3cm", "3/4cm ちぢむ", "2と1/3cm"], ["う（あの9/4倍）", "0cm", "9/4cm のびる", "2cm"], ["え", "4cm", "3cm ちぢむ", "1と1/3cm"], ["「え−い」", "@＋1cm", "@9/4cm へる", "@−1cm"]],
  { hi: 2, note: "＋1cm から −1cm まで、差は2cm動く → 2÷9/4＝8/9cm" },
);
await save(
  "KS2017-4_5の断面.png",
  980,
  430,
  (() => {
    // 底辺5cm・高さ2.4cm。直角の頂点は左から 1.8cm（BC=3 の側）
    const [x, b, s] = [70, 370, 105];
    const p = [[x, b], [x + 5 * s, b], [x + 1.8 * s, b - 2.4 * s]];
    const t = 1 - 2.24 / 2.4;
    const l = [p[2][0] + (p[0][0] - p[2][0]) * t, b - 2.24 * s];
    const r = [p[2][0] + (p[1][0] - p[2][0]) * t, b - 2.24 * s];
    return (
      title(330, 30, "面ACFDを下にしたとき") + poly([p[0], p[1], r, l], W[0], "none", 0) + poly(p, "none") + line(...l, ...r, { color: BLUE, width: 5 }) +
      line(p[2][0], p[2][1], p[2][0], b, { color: GRAY, width: 2, dash: "7 6" }) + text(p[2][0] + 14, b - 0.45 * s, "三角形の高さ 2.4cm", { anchor: "start", size: 22 }) +
      text(x + 2.5 * s, b + 28, "AC＝5cm", { size: 22 }) + text(p[2][0] + 22, p[2][1] - 4, "B", { weight: 700 }) + text(r[0] + 14, r[1], "上の辺 1/3cm", { anchor: "start", size: 22, color: BLUE, weight: 700 }) +
      text(620, 130, "(5＋上の辺)×BE＝12", { anchor: "start", size: 22 }) + text(620, 168, "BE＝9/4cm → 上の辺＝1/3cm", { anchor: "start", size: 22 }) +
      text(620, 230, "1/3cm は 5cm の 1/15", { anchor: "start", size: 22 }) + text(620, 268, "上に残るのも 2.4cm の 1/15", { anchor: "start", size: 22 }) + text(620, 306, "2.4−0.16＝2.24cm", { anchor: "start", size: 22, ...R })
    );
  })(),
);

{
  // 灘 2015：水面 lv・物体の底 bt（どちらも水そうの底からの cm）
  const s = 4.6;
  const b = 425;
  const scene = (x, name, lv, bt, notes) =>
    title(x + 110, 30, name) +
    rect(x, b - lv * s, 220, lv * s, W[0]) +
    rect(x + 33, b - (bt + 50) * s, 154, 50 * s, "#e2e2e2", INK) +
    tankEdge(x, b - 50 * s, 220, b) +
    line(x - 16, b - lv * s, x + 220, b - lv * s, { color: BLUE, width: 3 }) +
    text(x - 22, b - lv * s, lv, { anchor: "end", color: BLUE, weight: 700, size: 22 }) +
    (lv > bt ? line(x + 170, b - lv * s, x + 170, b - bt * s, { color: RED }) + text(x + 162, b - ((lv + bt) / 2) * s, `${lv - bt}cm`, { anchor: "end", ...R, size: 22 }) : "") +
    notes.map((n, i) => text(x + 110, b + 30 + i * 32, n, { size: 21 })).join("");
  await save(
    "ND2015-2-1_4つの場面.png", 1230, 510,
    scene(60, "(ア) 沈める前", 29, 29, ["水面と物体の底が", "同じところ"]) + scene(360, "30cmまで沈めた", 50, 20, ["物体は9cm下がり", "水面は21cm上がった"]) + scene(660, "底まで沈めた", 50, 0, ["あふれて、のこりは", "0.3m²×50cm"]) + scene(960, "(イ) 引き上げた", 29, 9, ["水面は21cm下がる", "→ 目盛りは30へる"]),
  );
}

await menseki("ND2016-1-2_面積図.png", 1120, 400, {
  b: 310,
  panels: [
    { x: 90, sx: 24, sy: 26, name: "柱5本", cells: [[0, 0, 7, 9, 0, ["!⑦×9", "!＝63"]]], talls: [[0, 9, "9cm"]], wides: [[0, 7, "すきま ⑦"]] },
    { x: 380, sx: 24, sy: 26, name: "柱3本", cells: [[0, 0, 7, 7, 0, ["!⑦×7"]], [7, 0, 2, 7, 2, ["!②"]]], talls: [[0, 7, "7cm"]], wides: [[0, 9, "⑦＋②＝⑨"]] },
    { x: 740, sx: 24, sy: 26, name: "柱なし", cells: [[0, 0, 12, 5.25, 1, ["!63÷⑫", "@＝5.25cm"]]], talls: [[0, 5.25, "？cm"]], wides: [[0, 12, "⑦＋⑤＝⑫"]] },
  ],
  extra: text(560, 375, "3つの面積（水の量）は、どれも同じ63", { weight: 700 }),
});

await save(
  "OI2014-4_入った量.png",
  1100,
  400,
  (() => {
    const [x, k] = [250, 0.2];
    const bar = (y, name, a, c, sum, over) => text(x - 15, y + 28, name, { anchor: "end", size: 22, weight: 700 }) + rect(x, y, a * k, 56, W[0], INK) + rect(x + a * k, y, c * k, 56, W[2], INK) + text(x + (a * k) / 2, y + 28, `水 ${a}`, { size: 22 }) + text(x + (a + c / 2) * k, y + 28, `おもり ${c}`, { size: 22 }) + text(x + (a + c) * k + (over ? 12 : 26), y + 28, sum, { anchor: "start", size: 22, weight: 700, color: over ? RED : INK });
    return (
      bar(70, "(2) 405秒", 1215, 1600, "　　　2815（あと335）", false) + bar(170, "430秒（43回）", 1290, 1849, "3139（あと11）", false) + bar(270, "440秒（44回）", 1320, 1936, "3256 こえる", true) +
      line(x + 3150 * k, 45, x + 3150 * k, 345, { color: RED, dash: "8 6" }) + text(x + 3150 * k, 28, "いっぱい 3150cm³", { size: 22, ...R }) + text(550, 375, "1回・2回・3回…で、おもりの合計は 1、4、9…＝回数×回数", { size: 22 })
    );
  })(),
);

await menseki("SB2009-3_面積図.png", 1120, 460, {
  b: 380,
  panels: [
    { x: 130, sx: 18, sy: 82, name: "0〜9秒：毎秒4cm³ずつふえる", edge: [16, 4], cells: [[2, 0, 12, 1, 0, ["!12cm³　@3秒".replace("@", "")]], [0, 1, 16, 1.5, 1, ["!24cm³", "@6秒"]]], talls: [[0, 1, "1cm"], [1, 1.5, "1.5cm"]], wides: [[2, 12, "広さ 12cm²（まん中の段は16cm²）"]] },
    { x: 690, sx: 18, sy: 82, name: "9秒から：毎秒2cm³ずつへる", edge: [16, 4], cells: [[2, 0, 12, 1, PINK, ["!12cm³　6秒"]], [0, 1, 16, 1.5, PINK, ["!24cm³", "@12秒"]]], talls: [[0, 1, "1cm"], [1, 1.5, "1.5cm"]], wides: [[2, 12, "上から順にへる"]] },
  ],
});

await menseki("SB2013-4_面積図.png", 1120, 560, {
  b: 470,
  panels: [
    { x: 110, sx: 0.055, sy: 6.8, name: "(1) 26分のようす", edge: [6000, 50], cells: [[0, 0, 6000, 50, 0, []], [2000, 30, 2000, 30, SOLID, []]], talls: [[0, 50, "50cm"]], wides: [[0, 6000, "底面積 6000cm²"]], under: "300000−40000＝260000cm³" },
    { x: 660, sx: 0.055, sy: 6.8, name: "(2) ふたをしたとき", edge: [6000, 50], cells: [[0, 0, 4000, 20, 0, ["!80000cm³", "@8分"]], [4000, 0, 2000, 20, SOLID, ["C"]], [0, 20, 6000, 20, 1, ["!120000cm³", "@12分"]], [0, 40, 4000, 10, 2, ["!40000cm³　4分"]], [4000, 40, 2000, 10, SOLID, ["C"]]], talls: [[0, 20, "20cm"], [20, 20, "20cm"], [40, 10, "10cm"]], wides: [[0, 4000, "4000cm²"], [4000, 2000, "2000"]] },
  ],
  extra: line(110 + 2000 * 0.055, 470 - 340, 110 + 4000 * 0.055, 470 - 340, { color: BLUE, width: 3, dash: "7 5" }) + text(275, 470 - 55 * 6.8, "出る 10cm", { size: 19 }) + text(275, 470 - 40 * 6.8, "沈む20cm", { size: 19, ...R }) + text(275, 470 - 15 * 6.8, "水", BIG),
});

await menseki("SB2017-1_面積図.png", 1120, 600, {
  b: 510,
  panels: [
    { x: 120, sx: 0.085, sy: 6.2, name: "面Aが下（入れる・毎秒2100）", edge: [4200, 63], cells: [[0, 0, 4200, 45, 0, ["!4200×45", "!＝189000cm³", "@90秒"]], [0, 45, 3150, 18, 1, ["!56700cm³", "@27秒"]], [3150, 45, 1050, 18, SOLID, ["切り取り"]]], talls: [[0, 45, "45cm"], [45, 18, "18cm"]], wides: [[0, 4200, "底面積 4200cm²"]] },
    { x: 670, sx: 0.085, sy: 6.2, name: "面Bが下（出す・毎秒1890）", edge: [3780, 70], cells: [[0, 0, 3780, 30, 0, ["!113400cm³", "@60秒"]], [0, 30, 3150, 30, 1, ["!3150×30", "!＝94500cm³", "@50秒"]], [3150, 30, 630, 30, SOLID, []], [0, 60, 3780, 10, 2, ["!37800cm³", "@20秒"]]], talls: [[0, 30, "30cm"], [30, 30, "30cm"], [60, 10, "10cm"]], wides: [[0, 3780, "底面積 3780cm²"]] },
  ],
});

await menseki("SB2023-3_ふれる面積.png", 1220, 560, {
  b: 420,
  panels: [
    { x: 40, sx: 1.8, sy: 5, name: "あが下・深さ5cm", cells: [[0, 0, 180, 5, 1, []], [20, 6, 140, 24, 0, ["!底（面あ）", "？cm²"]]], talls: [[0, 5, "5cm", 10]], wides: [[0, 180, "横の面 180cm×5cm＝900"]], under: "合わせて 2340cm²" },
    { x: 430, sx: 1.8, sy: 5, name: "あが下・段の深さ", cells: [[0, 0, 180, 20, 1, ["横の面 180×深さ"]], [20, 21, 140, 24, 0, ["!底（面あ）", "1440cm²"]]], talls: [[0, 20, "？cm", 10]], wides: [[0, 180, "まわり 180cm"]], under: "合わせて 5040cm²" },
    { x: 860, sx: 1.8, sy: 5, name: "いが下・18分後", cells: [[0, 0, 150, 24, 1, ["横の面 150×24", "＝3600"]], [15, 25, 120, 24, 0, ["!底（面い）", "1050cm²"]]], talls: [[0, 24, "24cm", 10]], wides: [[0, 150, "まわり 150cm"]], under: "合わせて ア cm²" },
  ],
  extra: text(590, 525, "横の面をひらくと、「まわりの長さ×深さ」の長方形になる", { weight: 700 }),
});

await menseki("SB2024-3_同じ高さ.png", 1080, 500, {
  b: 400,
  panels: [
    {
      x: 110, sx: 48, sy: 84, edge: [10, 3.75],
      cells: [[0, 0, 6, 1, 0, ["!水 12"]], [6, 0, 3, 1, SOLID, ["B 6"]], [9, 0, 1, 3, SOLID, ["A"]], [0, 1, 9, 1, 1, ["!水 18"]], [0, 2, 9, 1, 1, ["!水 18"]], [0, 3, 10, 0.6, 2, ["!水 12"]]],
      talls: [[0, 1, "イ"], [1, 1, "イ"], [2, 1, "イ"], [3, 0.6, "？"]], wides: [[0, 6, "C−④"], [6, 3, "③"], [9, 1, "①"]],
    },
  ],
  notes: [[640, 110, "数は、1秒分の水を1とした量", { color: "#666", size: 20 }], [640, 165, "同じ高さ「イ」1つ分でくらべる", BIG], [640, 205, "まん中 36÷2＝18"], [640, 240, "下　　 12"], [640, 290, "差の6が、Bの分（③）", R], [640, 325, "→ Aの分（①）は2", R], [640, 375, "C全体は 18＋2＝20（⑩）", BIG]],
});

await menseki("WJ2009-2_面積図.png", 1120, 430, {
  b: 340,
  panels: [
    { x: 100, sx: 4, sy: 36, name: "Aの面が下", edge: [60, 7], cells: [[0, 0, 30, 4, 0, ["!水"]], [30, 0, 30, 4, SOLID, ["30×4", "＝120"]]], talls: [[0, 4, "4cm"]], wides: [[0, 60, "水＋120"]] },
    { x: 460, sx: 4, sy: 36, name: "Bの面が下", edge: [60, 7], cells: [[0, 0, 20, 6, 0, ["!水"]], [20, 0, 40, 6, SOLID, ["40×6", "＝240"]]], talls: [[0, 6, "6cm"]], wides: [[0, 60, "水＋240"]] },
    { x: 820, sx: 4, sy: 36, name: "Cの面が下", edge: [60, 7], cells: [[0, 5, 60, 1, 0, ["水"]], [0, 0, 12, 5, 0, []], [12, 0, 48, 5, SOLID, ["48×5＝240"]]], talls: [[0, 6, "？cm"]], wides: [[0, 60, "水120＋240＝360"]] },
  ],
  extra: text(560, 405, "かたまりを水の横によせてかくと、2cm分のちがいが 240−120＝120cm³ とわかる", { size: 22, weight: 700 }),
});
console.log(`水槽の図を書き出しました：${OUT}`);
