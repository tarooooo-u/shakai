// 時計算のカードで使う図（自作）を、算数マスターの 05_速さ/時計算/図/ に書き出す。
// 使い方：node scripts/sansu/tokei-figures.mjs → npm run sansu
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const OUT = join(resolve(ROOT, process.env.SANSU_SRC ?? "../20261009_算数マスター"), "05_速さ", "時計算", "図");

/** 中心 (cx, cy)・12時から時計回りに mark 目盛り（1周60）・半径 r の点 */
const at = (cx, cy, mark, r) => {
  const a = (mark * 6 * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)].map((v) => v.toFixed(1));
};
const text = (x, y, s, { size = 26, color = "#222", weight = 400 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="middle" dominant-baseline="central">${s}</text>`;
const textAt = (cx, cy, mark, r, s, opt) => text(...at(cx, cy, mark, r), s, opt);
const circle = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#222" stroke-width="3"/>`;
const ticks = (cx, cy, r) =>
  Array.from({ length: 60 }, (_, i) => {
    const [x1, y1] = at(cx, cy, i, r);
    const [x2, y2] = at(cx, cy, i, r - (i % 5 ? 9 : 17));
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#222" stroke-width="${i % 5 ? 1.5 : 3}"/>`;
  }).join("");
/** 針（先に矢印） */
const hand = (cx, cy, mark, len, color, width = 5) => {
  const [x, y] = at(cx, cy, mark, len - 14);
  const [tx, ty] = at(cx, cy, mark, len);
  const a = (mark * 6 * Math.PI) / 180;
  const [nx, ny] = [Math.cos(a) * 9, Math.sin(a) * 9];
  return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${color}" stroke-width="${width}"/><polygon points="${tx},${ty} ${+x + nx},${+y + ny} ${x - nx},${y - ny}" fill="${color}"/>`;
};
/** from から to まで（時計回り）の弧 */
const arc = (cx, cy, r, from, to, color, width = 4) => {
  const [x1, y1] = at(cx, cy, from, r);
  const [x2, y2] = at(cx, cy, to, r);
  return `<path d="M${x1} ${y1} A${r} ${r} 0 ${to - from > 30 ? 1 : 0} 1 ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
};
const dot = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="6" fill="#222"/>`;
const save = (name, w, h, body) =>
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Yu Gothic, Meiryo, sans-serif"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`,
    ),
  )
    .png()
    .toFile(join(OUT, name));

const [RED, BLUE, GREEN] = ["#d33a2c", "#1f63c4", "#16845b"];

// 麻布 2010 大問5：問題の時計（9時ちょうど）
await save("AZ2010-5_問題.png", 1200, 440, circle(600, 220, 195) + ticks(600, 220, 195) + hand(600, 220, 45, 105, "#222") + hand(600, 220, 0, 150, "#222") + dot(600, 220));

// 麻布 (2)(3)：2つの時刻の3本の針の位置
const azabu = (cx, title, short, long) => {
  const cy = 320;
  const third = (short + long) / 2;
  const [lo, hi] = [Math.min(short, long), Math.max(short, long)];
  return (
    text(cx, 35, title, { size: 32, weight: 700 }) +
    circle(cx, cy, 190) + ticks(cx, cy, 190) +
    arc(cx, cy, 85, lo, third, "#999") + arc(cx, cy, 85, third, hi, "#999") +
    textAt(cx, cy, (lo + third) / 2, 112, "12", { color: "#555" }) + textAt(cx, cy, (third + hi) / 2, 112, "12", { color: "#555" }) +
    hand(cx, cy, short, 115, RED, 7) + hand(cx, cy, long, 168, BLUE) + hand(cx, cy, third, 168, GREEN) + dot(cx, cy) +
    textAt(cx, cy, short, 228, `短針 ${short}`, { color: RED, weight: 700 }) +
    textAt(cx, cy, long, 252, `長針 ${long}`, { color: BLUE, weight: 700 }) +
    textAt(cx, cy, third, 226, `第3 ${third}`, { color: GREEN, weight: 700 })
  );
};
await save("AZ2010-5_針の位置.png", 1200, 600, azabu(310, "(2) 4時48分", 24, 48) + azabu(890, "(3) 7時12分", 36, 12));

// 麻布 (4)：第3の針が短針より何目盛り多く進んだか
{
  const x = (n) => 70 + (n / 636) * 1060;
  const y = 130;
  const marks = [0, ...Array.from({ length: 10 }, (_, i) => 48 + 60 * i), 636];
  const body = marks
    .map((m, i) => {
      const meet = i >= 1 && i <= 10;
      const seg = i ? text((x(marks[i - 1]) + x(m)) / 2, y + 36, m - marks[i - 1], { size: 24, color: m - marks[i - 1] === 48 ? RED : "#222", weight: 700 }) : "";
      return `<line x1="${x(m)}" y1="${y - 16}" x2="${x(m)}" y2="${y + 16}" stroke="#222" stroke-width="3"/>${seg}${meet ? text(x(m), y - 40, `${i}回目`, { size: 22, color: GREEN, weight: 700 }) : ""}`;
    })
    .join("");
  await save(
    "AZ2010-5_追いこし.png", 1200, 270,
    `<line x1="${x(0)}" y1="${y}" x2="${x(636)}" y2="${y}" stroke="#222" stroke-width="4"/>` + body +
      text(x(0), y - 40, "4:48", { size: 22 }) + text(x(636), y - 40, "7:12", { size: 22 }) +
      text(600, 30, "第3の針が、短針より多く進んだ目盛り（緑は追いこしたところ）", { size: 25 }) +
      text(600, 225, "48＋60×9＋48＝636（目盛り）", { size: 30, weight: 700 }),
  );
}

// 灘 2009：3本の針がついた円板
await save(
  "NA2009_問題.png", 1200, 440,
  circle(600, 220, 195) + hand(600, 220, 8, 180, "#222") + hand(600, 220, 24, 130, "#222") + hand(600, 220, 47, 85, "#222") + dot(600, 220) + text(580, 190, "O", { size: 30 }),
);

// 灘 2011：重なってから、次に重なるまで（短針の進みは大げさにかいてある）
{
  const [cx, cy, d] = [330, 230, 7];
  await save(
    "NA2011_重なり.png", 1200, 460,
    circle(cx, cy, 195) +
      `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 195}" stroke="#999" stroke-width="3" stroke-dasharray="8 7"/>` +
      hand(cx, cy, d, 175, BLUE) + hand(cx, cy, d, 115, RED, 8) + dot(cx, cy) +
      arc(cx, cy, 62, 0, d, RED, 6) + arc(cx, cy, 148, 0, 59.5, BLUE) + arc(cx, cy, 160, 0, d, BLUE) +
      textAt(cx, cy, d / 2, 90, "［1］", { color: RED, weight: 700, size: 30 }) +
      text(860, 90, "重なってから、次に重なるまで", { size: 30, weight: 700 }) +
      text(860, 165, "短針 … ［1］", { size: 32, color: RED, weight: 700 }) +
      text(860, 220, "秒針 … 1周＋［1］ ＝ ［720］", { size: 32, color: BLUE, weight: 700 }) +
      text(860, 295, "1周 ＝ ［720］－［1］ ＝ ［719］", { size: 34, weight: 700 }) +
      text(860, 380, "（短針の進みは、大きくかいてあるよ）", { size: 22, color: "#666" }),
  );
}
// 世田谷学園：時刻の目盛り12こだけの時計（角度は12時から時計回りの度）。保護者にもらった SVG をもとに、短針の角度を直してかいた
const ticks12 = (cx, cy, r) =>
  Array.from({ length: 12 }, (_, i) => {
    const [x1, y1] = at(cx, cy, i * 5, r + 9);
    const [x2, y2] = at(cx, cy, i * 5, r - 9);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#222" stroke-width="3"/>`;
  }).join("");
const dash = (cx, cy, deg, len) => {
  const [x, y] = at(cx, cy, deg / 6, len);
  return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#777" stroke-width="3" stroke-dasharray="9 7"/>`;
};
await save(
  "SG_問題.png", 1200, 440,
  circle(600, 220, 180) + ticks12(600, 220, 180) + hand(600, 220, 210 / 6, 162, "#222") + hand(600, 220, 250 / 6, 112, "#222") + dot(600, 220) +
    arc(600, 220, 55, 210 / 6, 250 / 6, "#222", 3) + textAt(600, 220, 230 / 6, 86, "40°", { size: 28 }),
);
await save(
  "SG_短針のずれ.png", 1200, 480,
  circle(330, 235, 180) + ticks12(330, 235, 180) + dash(330, 235, 150, 180) + hand(330, 235, 20, 165, BLUE) + hand(330, 235, 160 / 6, 118, RED, 7) + dot(330, 235) +
    arc(330, 235, 60, 20, 25, "#222") + arc(330, 235, 75, 25, 160 / 6, RED, 6) +
    textAt(330, 235, 135 / 6, 92, "30°", { size: 24 }) + textAt(330, 235, 171 / 6, 100, "10°", { size: 24, color: RED, weight: 700 }) +
    textAt(330, 235, 25, 212, "ア", { weight: 700 }) + textAt(330, 235, 20, 212, "イ", { color: BLUE, weight: 700 }) +
    text(860, 110, "イ … 長針が指す目盛り", { size: 28, color: BLUE, weight: 700 }) +
    text(860, 170, "ア … ○時ちょうどの短針", { size: 28, weight: 700 }) +
    text(860, 250, "40°－30°＝10°", { size: 34, weight: 700 }) +
    text(860, 310, "短針はアから10°進んだ", { size: 28, color: RED, weight: 700 }),
);
{
  const t = 40 / 6.5; // もどす分数
  const clock = (cx, title, long, short) =>
    text(cx, 35, title, { size: 30, weight: 700 }) + circle(cx, 280, 180) + ticks12(cx, 280, 180) + dash(cx, 280, 120, 180) +
    [3, 4, 5].map((n) => textAt(cx, 280, n * 5, 210, n, { weight: 700 })).join("") +
    hand(cx, 280, long / 6, 165, BLUE) + hand(cx, 280, short / 6, 118, RED, 7) + dot(cx, 280);
  await save(
    "SG_はさんで等しい.png", 1200, 500,
    clock(310, "5時20分", 120, 160) + arc(310, 280, 60, 20, 160 / 6, "#222") + textAt(310, 280, 140 / 6, 90, "40°", { size: 24 }) +
      clock(890, "もどしたとき（求める時刻）", 120 - 6 * t, 160 - 0.5 * t) +
      arc(890, 280, 60, (120 - 6 * t) / 6, 20, BLUE) + arc(890, 280, 60, 20, (160 - 0.5 * t) / 6, RED) +
      textAt(890, 280, (120 - 3 * t) / 6, 88, "●", { size: 24, color: BLUE }) + textAt(890, 280, (140 - 0.25 * t) / 6, 88, "●", { size: 24, color: RED }),
  );
}
// 時計算の基本（直角・重なる・一直線）。角度は12時から時計回りの度
{
  const face = (cx, cy, r, title) =>
    text(cx, 35, title, { size: 28, weight: 700 }) + circle(cx, cy, r) + ticks12(cx, cy, r) +
    Array.from({ length: 12 }, (_, i) => textAt(cx, cy, (i + 1) * 5, r - 26, i + 1, { size: 20, color: "#666" })).join("");
  const longHand = (cx, cy, deg, len) => hand(cx, cy, deg / 6, len, BLUE);
  const shortHand = (cx, cy, deg, len) => hand(cx, cy, deg / 6, len, RED, 7);

  const t1 = 30 / 5.5; // 10時から直角になるまで
  await save(
    "KH_10時から直角.png", 1200, 480,
    face(310, 265, 185, "10時ちょうど") + longHand(310, 265, 0, 145) + shortHand(310, 265, 300, 95) + dot(310, 265) +
      arc(310, 265, 50, 50, 60, "#222") + textAt(310, 265, 55, 78, "60°", { size: 24, weight: 700 }) +
      face(890, 265, 185, "10時5と5/11分（直角）") + longHand(890, 265, 6 * t1, 145) + shortHand(890, 265, 300 + t1 / 2, 95) + hand(890, 265, (360 * (t1 % 1)) / 6, 145, GREEN, 3) + dot(890, 265) +
      arc(890, 265, 50, (300 + t1 / 2) / 6, (360 + 6 * t1) / 6, "#222") + textAt(890, 265, 57.5, 80, "90°", { size: 24, weight: 700 }) +
      arc(890, 265, 62, t1, (360 * (t1 % 1)) / 6, GREEN) + textAt(890, 265, 16, 100, "？", { size: 30, color: GREEN, weight: 700 }) +
      text(600, 465, "赤：短針　青：長針　緑：秒針", { size: 22 }),
  );

  const stop = (cx, title, from) => {
    const cy = 265;
    const s = 60; // 止めた短針
    const [a, b] = [s + from, s + from + 180];
    return (
      text(cx, 35, title, { size: 26, weight: 700 }) + circle(cx, cy, 185) + dash(cx, cy, a, 160) + hand(cx, cy, b / 6, 160, BLUE) + shortHand(cx, cy, s, 110) + dot(cx, cy) +
      arc(cx, cy, 132, a / 6, b / 6 - 1.2, BLUE, 4) +
      textAt(cx, cy, (a + (from < 0 ? 130 : 75)) / 6, from < 0 ? 85 : 80, "180°", { size: 30, color: BLUE, weight: 700 }) +
      textAt(cx, cy, a / 6, 212, "はじめ", { size: 22, color: "#666" }) + textAt(cx, cy, b / 6, 212, "次", { size: 22, color: BLUE, weight: 700 })
    );
  };
  await save("KH_直角から直角.png", 1200, 500, stop(310, "ア 長針が90°おくれている", -90) + stop(890, "イ 長針が90°進んでいる", 90) + text(600, 265, "短針（赤）は", { size: 22, color: RED }) + text(600, 295, "止めて考える", { size: 22, color: RED }));

  const [ta, tb] = [120 / 5.5, 300 / 5.5];
  const small = (cx, title, t) => face(cx, 240, 160, title) + longHand(cx, 240, 6 * t, 125) + shortHand(cx, 240, 120 + t / 2, 82) + dot(cx, 240);
  await save(
    "KH_4時台.png", 1200, 440,
    small(205, "4時ちょうど", 0) + arc(205, 240, 45, 0, 20, "#222") + textAt(205, 240, 10, 88, "120°", { size: 24, weight: 700 }) +
      small(600, "ア 重なる", ta) +
      small(995, "イ 一直線", tb) + arc(995, 240, 45, (120 + tb / 2) / 6, (6 * tb) / 6, "#222") + textAt(995, 240, (120 + tb / 2 + 90) / 6, 76, "180°", { size: 24, weight: 700 }) +
      text(402, 425, "120°ちぢめる →", { size: 24, weight: 700 }) + text(797, 425, "180°ひきはなす →", { size: 24, weight: 700 }),
  );
}
// 長針が逆に回る時計（状態X・Y・Z）。角度は12時から時計回りの度
{
  const K = "#222";
  const example = (cx, long, short) =>
    circle(cx, 220, 190) + `<line x1="${cx}" y1="220" x2="${cx}" y2="360" stroke="${K}" stroke-width="4"/>` +
    hand(cx, 220, long / 6, 145, K, 4) + hand(cx, 220, short / 6, 98, K, 4) + dot(cx, 220) +
    arc(cx, 220, 40, Math.min(long, short, 180) / 6, 30, K, 3) + arc(cx, 220, 40, 30, Math.max(long, short) / 6, K, 3) +
    [(Math.min(long, short) + 180) / 2, (Math.max(long, short) + 180) / 2]
      .map((d) => {
        const [x1, y1] = at(cx, 220, d / 6, 33);
        const [x2, y2] = at(cx, 220, d / 6, 47);
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${K}" stroke-width="3"/>`;
      })
      .join("") +
    textAt(cx, 220, long / 6, 166, "L") + textAt(cx, 220, short / 6, 120, "S") + text(cx, 382, "A");
  await save("GY_問題.png", 1200, 440, example(330, 225, 135) + example(870, 330, 30));

  const goal = (cx, title, target, notes, both) => {
    const cy = 225;
    return (
      text(cx, 30, title, { size: 28, weight: 700 }) + circle(cx, cy, 160) + ticks12(cx, cy, 160) +
      Array.from({ length: 12 }, (_, i) => textAt(cx, cy, (i + 1) * 5, 134, i + 1, { size: 19, color: "#666" })).join("") +
      `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy + 115}" stroke="${K}" stroke-width="4"/>` +
      dash(cx, cy, target, 115) + (both ? dash(cx, cy, target + 180, 115) : "") +
      hand(cx, cy, 0, 115, BLUE) + hand(cx, cy, 40, 78, RED, 7) + dot(cx, cy) +
      arc(cx, cy, 55, target / 6, 60, GREEN) +
      textAt(cx, cy, target < 180 ? 49 : (target / 6 + 60) / 2, 88, `${360 - target}°`, { size: 24, color: GREEN, weight: 700 }) +
      textAt(cx, cy, target / 6, 194, "目標", { size: 20, color: GREEN, weight: 700 }) +
      notes.map((n, i) => text(cx, 440 + i * 34, n, { size: 22, weight: i ? 700 : 400 })).join("")
    );
  };
  await save(
    "GY_目標の針.png", 1200, 530,
    text(600, 512, "青：L　赤：S　黒：A　点線：目標の針", { size: 20, color: "#666" }) +
    goal(205, "X：AがSとLのまん中", 120, ["目標は反時計回りに0.5°", "240÷(6－0.5)"]) +
      goal(600, "Y：SがLとAのまん中", 300, ["目標は時計回りに1°", "60÷(6＋1)"]) +
      goal(995, "Z：LがAとSのまん中", 210, ["目標は時計回りに0.25°", "150÷(6＋0.25)"], true),
  );

  const x = (t) => 70 + (t / 90) * 1060;
  const marks = [["Y", 60 / 7, "8と4/7", RED], ["Z", 24, "24", GREEN], ["X", 480 / 11, "43と7/11", BLUE], ["Z", 52.8, "52.8", GREEN], ["Y", 60, "60", RED], ["Z", 81.6, "81.6", GREEN]];
  await save(
    "GY_順番.png", 1200, 200,
    `<line x1="${x(0)}" y1="100" x2="${x(90)}" y2="100" stroke="${K}" stroke-width="4"/>` +
      [0, 90].map((t) => `<line x1="${x(t)}" y1="88" x2="${x(t)}" y2="112" stroke="${K}" stroke-width="3"/>` + text(x(t), 140, t ? "90分" : "0分", { size: 22, color: "#666" })).join("") +
      marks.map(([n, t, l, c]) => `<circle cx="${x(t)}" cy="100" r="9" fill="${c}"/>` + text(x(t), 58, n, { size: 34, color: c, weight: 700 }) + text(x(t), 140, l, { size: 22 })).join(""),
  );
}
// METHOD と、自作の基本問題
{
  const face = (cx, cy, r, title) =>
    text(cx, 35, title, { size: 28, weight: 700 }) + circle(cx, cy, r) + ticks12(cx, cy, r) +
    Array.from({ length: 12 }, (_, i) => textAt(cx, cy, (i + 1) * 5, r - 26, i + 1, { size: 20, color: "#666" })).join("");
  await save(
    "M_覚える数.png", 1200, 480,
    face(330, 265, 185, "0時から10分後") + dash(330, 265, 0, 145) + hand(330, 265, 10, 145, BLUE) + hand(330, 265, 5 / 6, 95, RED, 7) + dot(330, 265) +
      arc(330, 265, 118, 0, 10, BLUE) + textAt(330, 265, 5.5, 92, "60°", { size: 24, color: BLUE, weight: 700 }) +
      text(860, 130, "長針 … 1分に6°", { size: 32, color: BLUE, weight: 700 }) + text(860, 195, "短針 … 1分に0.5°", { size: 32, color: RED, weight: 700 }) +
      text(860, 285, "差 … 1分に5.5°", { size: 38, weight: 700 }) + text(860, 365, "10分で 60°－5°＝55°", { size: 26, color: "#555" }),
  );
  const ev = (deg, l1, l2, color) => dash(600, 265, deg, 185) + textAt(600, 265, deg / 6, 232, l1, { size: 25, color, weight: 700 }).replace("</text>", `（${l2}）</text>`);
  await save(
    "M_あと何度.png", 1200, 560,
    circle(600, 265, 185) + ev(30, "直角", "30°", GREEN).replace('text-anchor="middle"', 'text-anchor="start"') + ev(120, "重なる", "120°", RED).replace('text-anchor="middle"', 'text-anchor="start"') +
      ev(210, "直角", "210°", GREEN).replace('text-anchor="middle"', 'text-anchor="end"') + ev(300, "一直線", "300°", "#7a3fb0").replace('text-anchor="middle"', 'text-anchor="end"') +
      hand(600, 265, 0, 155, BLUE) + hand(600, 265, 20, 105, RED, 7) + dot(600, 265) + arc(600, 265, 60, 1.5, 57, BLUE) +
      text(500, 45, "4時の長針（スタート）", { size: 24, color: BLUE, weight: 700 }) + text(600, 525, "短針（赤）は止めて、長針（青）だけを1分に5.5°ずつ回す", { size: 24 }),
  );

  // [時, 分, 角度の字, 大きいほうの角にかくか, 12と6の線をかくか, 長針が逆回りか]
  const CARDS = [
    [2, [[3, 0, "90°"], [5, 0, "150°"], [8, 0, "120°"]]],
    [3, [[7, 20, "100°"], [2, 40, "160°"], [9, 10, "145°"]]],
    [4, [[3, 0, "90°"], [3, 180 / 11, ""]]],
    [5, [[2, 0, "60°"], [2, 480 / 11, "180°"], [8, 0, "240°", true], [8, 120 / 11, "180°"]]],
    [6, [[5, 0, "150°"], [5, 120 / 11, "90°"], [5, 480 / 11, "90°"]]],
    [7, [[4, 14, "43°"]]],
    [8, [[4, 0, "120°"], [4, 140 / 11, "50°"], [4, 340 / 11, "50°"]]],
    [10, [[2, 24, "12目盛り"]]],
    [11, [[7, 0, "150°"], [7, 300 / 13, "", false, true]]],
    [14, [[4, 0, "240°", true], [4, 480 / 13, "", false, false, true]]],
  ];
  for (const [no, clocks] of CARDS) {
    const r = clocks.length > 3 ? 125 : 160;
    const body = clocks.map(([h, m, label, big, axis, back], i) => {
      const [cx, cy] = [(1200 / clocks.length) * (i + 0.5), 235];
      const long = (((back ? -6 : 6) * m) % 360 + 360) % 360;
      const short = 30 * h + m / 2;
      const gap = (short - long + 360) % 360;
      const cw = gap <= 180 !== Boolean(big); // 長針から時計回りに短針まで
      const [from, len] = cw ? [long, gap] : [short, 360 - gap];
      const whole = Math.floor(m);
      const n = Math.round((m - whole) * 143);
      const frac = m === whole ? "" : n % 13 ? `${Math.round((m - whole) * 13)}/13` : `${n / 13}/11`;
      const title = back && m ? `${whole}と${frac}分後` : m ? `${h}時${whole}${frac && `と${frac}`}分` : `${h}時ちょうど`;
      return (
        face(cx, cy, r, title) + (no === 10 ? ticks(cx, cy, r) : "") + (axis ? `<line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}" stroke="#777" stroke-width="3" stroke-dasharray="9 7"/>` : "") +
        hand(cx, cy, long / 6, r * 0.78, BLUE) + hand(cx, cy, short / 6, r * 0.5, RED, 7) + dot(cx, cy) +
        (label ? arc(cx, cy, r * 0.28, from / 6, (from + len) / 6, "#222") + textAt(cx, cy, (from + len / 2) / 6, r * (no === 10 ? 0.66 : r < 160 ? 0.54 : 0.47), label, { size: 23, weight: 700 }) : "")
      );
    });
    await save(`KI${String(no).padStart(2, "0")}_解き方.png`, 1200, 450, body.join("") + text(600, 430, "青：長針　赤：短針", { size: 20, color: "#666" }));
  }
}
console.log(`時計算の図を書き出しました：${OUT}`);
