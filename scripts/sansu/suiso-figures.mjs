// 水槽のカードで使う図（自作）を、算数マスターの 07_立体図形/水槽/図/ に書き出す。
// 使い方：node scripts/sansu/suiso-figures.mjs → npm run sansu
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const OUT = join(resolve(ROOT, process.env.SANSU_SRC ?? "../20261009_算数マスター"), "07_立体図形", "水槽", "図");
mkdirSync(OUT, { recursive: true });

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
console.log(`水槽の図を書き出しました：${OUT}`);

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
