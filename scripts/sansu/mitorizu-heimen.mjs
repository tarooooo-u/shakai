// 平面図形（入試）のカードの解説に入れる図。やさしい順に、1問ずつ { … } で書く。
// 使い方：node scripts/sansu/mitorizu-heimen.mjs [ファイル名の一部] → npm run sansu
// 道具は mitorizu-tools.mjs（座標は flat：右へ・上へ）、手順は docs/見取り図の入れ方.md
import { YELLOW, ORANGE, BLUE, INK, GRAY, HEIMEN, angle, arc, check, cross, dot, draw, flat, mid, near, save as write, square, sub, table, words } from "./mitorizu-tools.mjs";

const save = (name, w, h, body) => write(HEIMEN, name, w, h, body);
const T = (x, y, s, o) => words(x, y, s, { anchor: "middle", size: 26, ...o });
const RED = { color: "#d33a2c", weight: 700 };
const S = { size: 22 };
const area = (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return s + x * b - y * a; }, 0)) / 2;
const rectP = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const rad = (d) => (d * Math.PI) / 180;
const tan = (d) => Math.tan(rad(d));
const cos = (d) => Math.cos(rad(d));
const sin = (d) => Math.sin(rad(d));
/** 点 p から、角度 d（右が0度、左まわり）へ r 進んだ点 */
const go = (p, d, r = 1) => [p[0] + r * cos(d), p[1] + r * sin(d)];
/** 点 c を中心に d 度（左まわり）回した点 */
const turn = (p, c, d) => { const [x, y] = sub(p, c); return [c[0] + x * cos(d) - y * sin(d), c[1] + x * sin(d) + y * cos(d)]; };
const dist = (a, b) => Math.hypot(...sub(a, b));
/** 点 p から直線 ab へおろした垂線の足 */
const foot = (p, a, b) => { const u = sub(b, a); return mid(a, b, dot(sub(p, a), u) / dot(u, u)); };
/** 角 apb の大きさ（度） */
const deg = (p, a, b) => { const [u, v] = [sub(a, p), sub(b, p)]; return (Math.acos(dot(u, v) / Math.hypot(...u) / Math.hypot(...v)) * 180) / Math.PI; };
/** でっぱりだけの多角形どうしの重なり */
const clip = (a, b) => {
  const s = Math.sign(b.reduce((m, [x, y], i) => { const [u, v] = b[(i + 1) % b.length]; return m + x * v - y * u; }, 0));
  let r = a;
  b.forEach((p, i) => {
    const q = b[(i + 1) % b.length];
    const d = ([x, y]) => s * ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]));
    const o = [];
    r.forEach((u, j) => { const v = r[(j + 1) % r.length]; const [k, l] = [d(u), d(v)]; if (k >= -1e-9) o.push(u); if (k * l < -1e-12) o.push(mid(u, v, k / (k - l))); });
    r = o.filter((u, j) => !o.slice(0, j).some((v) => near(u, v)));
  });
  return r;
};
/** 曲線（点の列）を線でかく */
const curve = (t, pts, o) => t.lines(pts.slice(1).map((p, i) => [pts[i], p]), { width: 2.5, ...o });

// 早大学院 2011年 大問1(3)
{
  const h = Math.sqrt(3) / 2;
  const t = flat(60, 260, 62);
  let g = "";
  const tri = (x) => [[x, 0], [x + 3, 0], [x + 1.5, 3 * h]];
  g += draw(t, { fills: [[tri(0), YELLOW, 0.45, INK], [[[3, 0], [5, 0], [3.5, 3 * h], [2.5, h]], BLUE, 0.3, INK], [[[5, 0], [7, 0], [5.5, 3 * h], [4.5, h]], BLUE, 0.3, INK], [[[2, 0], [3, 0], [2.5, h]], ORANGE, 0.7, INK], [[[4, 0], [5, 0], [4.5, h]], ORANGE, 0.7, INK]], labels: [[[1.5, h], "9個分", 0, 0], [[3.6, h * 0.9], "＋8", 0, 0], [[5.6, h * 0.9], "＋8", 0, 0], [[0.75, 1.5 * h], "3cm", -30, -8], [[2.5, 0], "1cm", 0, 22], [[4.5, 0], "1cm", 0, 22]] });
  g += words(530, 90, "オレンジ＝重なり（1個分）") + words(530, 140, "2個目からは 9−1＝8個分ずつ") + words(530, 190, "まわりは 9−3＝6cmずつふえる", RED);
  await save("WG2011-1-3_ならべ方.png", 930, 310, g);
}

// 早実 2021年 大問1(3)
{
  const [A, B, C, D] = [[0, 1], [0, 0], [1, 0], [1, 1]];
  const F = [1 - 1 / tan(24), 0];
  const E = cross(D, F, A, B), G = cross(D, F, A, C);
  check("早実2021-1(3)", Math.round(deg(G, B, E) * 1e6) / 1e6, 42);
  const t = flat(360, 280, 230);
  const g = draw(t, { fills: [[[A, G, D], BLUE, 0.25], [[A, G, B], YELLOW, 0.4], [[A, B, C, D], "none", 1, INK]], lines: [[F, D], [F, B], [A, C], [B, G]], names: { A, B, C, D, E: [E, -16, -14], F, G: [G, 6, -20] } }) + angle(t, F, B, D, "24", { px: 40, far: 64 }) + angle(t, D, A, F, "24", { px: 50, far: 74 }) + angle(t, B, A, G, "24", { px: 46, far: 70 }) + angle(t, E, F, B, "66", { px: 24, far: 42 }) + angle(t, G, E, B, "あ", { px: 24, far: 42, color: "#d33a2c" });
  await save("WJ2021-1-3_角.png", 1010, 330, g + words(660, 90, "青と黄色は、対角線ACで") + words(660, 125, "折ると重なる") + words(660, 185, "24＋あ＝66", RED));
}

// 渋渋 2023年 大問1(3)
{
  const a = 180 / 11;
  const L = (r) => go([0, 0], -90 - a / 2, r), R = (r) => go([0, 0], -90 + a / 2, r);
  const [b, c, d] = [1, 2 * cos(a), 1 + 2 * cos(2 * a)];
  const e = c + 2 * cos(3 * a), f = d + 2 * cos(4 * a), k = e + 2 * cos(5 * a);
  if (Math.abs(f - k) > 1e-9) throw new Error("渋渋2023-1(3)");
  const [A, B, C, D, E, F, G] = [[0, 0], L(b), R(c), L(d), R(e), L(f), R(k)];
  const t = flat(200, 40, 105);
  const z = ["①", "②", "③", "④", "⑤"];
  let g = draw(t, { lines: [[A, F], [A, G], [B, C], [C, D], [D, E], [E, F], [F, G]], fills: [[[D, E, F], YELLOW, 0.5]], names: { A, B: [B, -22, 0], C: [C, 22, 0], D: [D, -22, 0], E: [E, 24, 0], F: [F, -16, 16], G: [G, 16, 16] } });
  g += angle(t, A, F, G, z[0], { px: 46, far: 66 }) + angle(t, C, A, B, z[0], { px: 40, far: 58, size: 19 }) + angle(t, D, B, C, z[1], { px: 26, far: 42, size: 19 }) + angle(t, E, C, D, z[2], { px: 24, far: 40, size: 19 }) + angle(t, F, D, E, z[3], { px: 24, far: 42, size: 19 }) + angle(t, G, E, F, z[4], { px: 20, far: 36, size: 19 }) + angle(t, E, F, D, "あ", { px: 40, far: 60, size: 20, color: "#d33a2c" });
  g += words(430, 90, "外がわの角＝はなれた2つの角の和") + words(430, 130, "A が①、次から②、③、④、⑤") + words(430, 200, "三角形AFG：①＋⑤＋⑤＝⑪＝180度") + words(430, 250, "三角形DEF：あ＝⑪−④−④＝③", RED);
  await save("SS2023-1-3_角.png", 930, 490, g);
}

// 早大学院 2014年 大問1(3)
{
  const [A, B, C, D] = [[1.2, 4], [0, 0], [5, 0], [6.2, 4]];
  const [E, F, H, G] = [mid(A, D), mid(A, B), [-2.5, 0], mid(C, D, 3 / 5)];
  const all = area([A, B, C, D]);
  check("早大学院2014-1(3)", (area([H, B, G, E]) / all) * 24, 14.4);
  const t = flat(200, 290, 60);
  const g = draw(t, { fills: [[[A, B, G, E], YELLOW, 0.35], [[H, B, F], ORANGE, 0.5], [[A, F, E], ORANGE, 0.5], [[A, B, C, D], "none", 1, INK]], lines: [[H, B], [H, E], [E, G], [G, B]], names: { A, B: [B, 0, 24], C, D, E: [E, 0, -20], F: [F, -4, -24], G: [G, 22, 4], H }, labels: [[[4.6, 3.4], "2.4"], [[3.6, 0.8], "7.2"]] }) + words(620, 90, "オレンジの2つは、ぴったり同じ形") + words(620, 125, "→ 上へうつすと 四角形ABGE") + words(620, 185, "24−2.4−7.2＝14.4", RED);
  await save("WG2014-1-3_うつす.png", 1020, 340, g);
}

// 早大学院 2023年 大問1(3)
{
  const w = 30; // 角A。答えは角Aの大きさによらない
  const [D, E] = [[0, 0], [8, 0]];
  const b = (8 * sin(148 - w)) / sin(32);
  const F = go(D, w, b);
  const G = [2.7, 0], H = [5.6, 0];
  const A = cross(G, go(G, 72), H, go(H, 180 - (108 - w)));
  const [B, C] = [go(A, 252, 8), go(A, -(108 - w), b)];
  const I = cross(F, E, A, C);
  check("早大学院2023-1(3)", Math.round(deg(I, E, H) * 1e6) / 1e6, 40);
  const t = flat(60, 260, 34);
  const g = draw(t, { fills: [[[E, H, I], YELLOW, 0.6]], lines: [[A, B], [B, C], [C, A], [D, E], [E, F], [F, D], [E, go(I, 270 - 28, 1.5)]], names: { A, B, C, D, E: [E, 18, -10], F, G: [G, -16, -16], H: [H, 16, -18], I: [I, -18, 4] } }) + angle(t, A, G, H, "○", { px: 26, far: 44 }) + angle(t, B, A, C, "△", { px: 22, far: 40 }) + angle(t, D, E, F, "○", { px: 40, far: 58 }) + angle(t, E, D, F, "△", { px: 18, far: 36 }) + angle(t, G, H, A, "72", { px: 20, far: 40 });
  await save("WG2023-1-3_角.png", 960, 560, g + words(560, 180, "○＋△＝180−32＝148") + words(560, 230, "黄色の三角形HIE で") + words(560, 265, "角H＝108−○") + words(560, 300, "角E＝180−△") + words(560, 350, "残りが 角HIE", RED));
}

// 渋渋 2020年 大問1(3)
{
  const t = flat(200, 230, 38);
  const s = Math.sqrt(10), r = Math.sqrt(10), R = Math.sqrt(20);
  const sq = rectP(-s, -s, 2 * s, 2 * s);
  const di = [[r, 0], [0, r], [-r, 0], [0, -r]];
  check("渋渋2020-1(3)", Math.round(area(sq)) - Math.round(2 * area(di)), 0);
  const g = draw(t, { fills: [[arc([0, 0], R), ORANGE, 0.5, INK], [sq, "#fff", 1, INK], [arc([0, 0], r), "none", 1, INK], [di, YELLOW, 0.5, INK]], dash: [[[-r, 0], [r, 0]], [[0, -r], [0, r]]] }) + words(430, 100, "中の正方形を45度回すと、") + words(430, 135, "外の正方形はちょうど2倍") + words(430, 170, "20×2＝40") + words(430, 235, "外の円の半径×半径") + words(430, 270, "＝正方形の半分＝20") + words(430, 335, "62.8−40＝22.8", RED);
  await save("SS2020-1-3_回した正方形.png", 780, 460, g);
}

// 筑駒 2021年 大問1
await save("TK2021-1_半径の和.png", 1010, 300, table(30, 30, [220, 130, 130, 130, 130, 200], [["時間", "はじめ", "1秒後", "2秒後", "5秒後", "□秒後"], ["2つの半径", "5と4", "6と5", "7と6", "10と9", ""], ["半径の和", "@9", "@11", "@13", "@19", "@9＋2×□"], ["面積（×3.14）", "25−16＝9", "36−25＝11", "49−36＝13", "100−81＝19", "半径の和と同じ"]], { size: 21 }));

// 早大学院 2022年 大問1(5)
{
  const B = [0, 0];
  const E = go(B, 60, 15), D = go(B, 60 - (Math.acos(0.8) * 180) / Math.PI, 12);
  const [E2, D2] = [turn(E, B, 120), turn(D, B, 120)];
  const a = Math.acos(0.8) * (180 / Math.PI);
  check("早大学院2022-1(5)", dist(D, E), 9);
  const t = flat(270, 330, 16);
  let g = T(270, 34, "辺DEが通ったところ") + draw(t, { fills: [[[...arc(B, 15, 60, 180), ...arc(B, 12, 60 - a, 180 - a).reverse()], YELLOW, 0.6, INK], [[B, E, D], BLUE, 0.3, INK], [[B, E2, D2], BLUE, 0.3, INK]], names: { B: [B, 0, 24], E, D, "E′": [E2, 0, 24], "D′": [D2, 0, -20] } });
  const u = flat(830, 330, 16);
  g += T(830, 34, "三角形を動かして、輪にする") + draw(u, { fills: [[[...arc(B, 15, 60, 180), ...arc(B, 12, 60, 180).reverse()], YELLOW, 0.6, INK]], dash: [[B, go(B, 60, 12)], [B, [-12, 0]]], names: { B: [B, 0, 24] }, labels: [[[-6, 0], "12cm", 0, 20], [go(B, 60, 7.5), "15cm", 34, 6]] }) + T(830, 390, "半径15cmの円の1/3 − 半径12cmの円の1/3", { ...S, ...RED });
  await save("WG2022-1-5_輪にする.png", 1120, 420, g);
}

// 渋渋 2024年 大問1(5)
{
  const O = [0, 0];
  const V = go(O, -30), U = go(O, 30), P = go(O, -90);
  const dec = [U, V]; for (let k = 1; k < 9; k++) dec.push(go(dec.at(-1), -90 + 36 * k));
  const W = dec[2];
  const X = cross(O, W, V, P);
  check("渋渋2024-1(5)", Math.round(deg(X, O, P) * 1e6) / 1e6, 72);
  const t = flat(150, 215, 100);
  const hex = [0, 1, 2, 3, 4, 5].map((k) => go(O, 30 + 60 * k));
  const g = draw(t, { fills: [[[O, V, X], YELLOW, 0.5], [[X, V, W], BLUE, 0.25], [hex, "none", 1, INK]], lines: [...dec.slice(1).map((p, i) => [dec[i], p]), [dec.at(-1), U], [O, W]], dash: [[O, V]], names: { O: [O, -16, -14], V: [V, 20, -12], W: [W, 0, 24] } }) + angle(t, V, O, P, "60", { px: 24, far: 42, size: 20 }) + angle(t, O, W, V, "", { px: 60 }) + t.label(O, "12", 26, 40, { size: 20, color: "#1d7a3a" }) + angle(t, X, P, W, "あ", { px: 18, far: 36, color: "#d33a2c" });
  await save("SS2024-1-5_角.png", 1010, 440, g + words(620, 120, "V のまわり") + words(620, 160, "360−60−144＝156度") + words(620, 220, "OV＝VW だから") + words(620, 260, "（180−156）÷2＝12度") + words(620, 320, "180−60−12＝108度", RED));
}

// 渋渋 2009年 大問3
{
  const u = 24;
  let g = "";
  const bar = (y, n, k) => { let x = 170; g += words(30, y + 25, n); for (const [w, s, c] of k) { g += `<rect x="${x}" y="${y}" width="${w * u}" height="50" fill="${c}" fill-opacity="0.5" stroke="${INK}" stroke-width="2.5"/>` + T(x + (w * u) / 2, y + 25, s, S); x += w * u; } };
  bar(40, "円", [[25, "ア ⑤", YELLOW], [15, "イ 15", ORANGE]]);
  bar(130, "長方形", [[5, "ウ ①", BLUE], [15, "イ 15", ORANGE]]);
  bar(220, "長方形×2", [[10, "②", BLUE], [15, "15", ORANGE], [15, "15", ORANGE]]);
  await save("SS2009-3_線分図.png", 1180, 340, g + T(620, 305, "円と「長方形×2」は同じ長さ。⑤と、②＋15 が等しい → ③＝15", RED));
}

// 早大学院 2014年 大問3
{
  let g = "";
  [["(1) 7☆0", 1, 5], ["(2) 7☆1", 2, 3], ["(4) 図5", 3, 1]].forEach(([n, k, m], i) => {
    const O = [0, 0];
    const p = [0, 1, 2, 3, 4, 5, 6].map((j) => go(O, 90 + (360 / 7) * j));
    const t = flat(190 + i * 360, 220, 140);
    const st = go(O, 90 + (360 / 7) * k, 1);
    g += T(190 + i * 360, 34, n) + curve(t, arc(O, 1), { color: GRAY, width: 1.5 }) + curve(t, arc(O, 1, 90 + (360 / 7) * k, 90 + (360 / 7) * (7 - k)), { color: ORANGE, width: 8 }) + t.lines(p.map((q, j) => [q, p[(j + k) % 7]]), { width: 2 }) + t.face([p[0], p[k], p[7 - k]], { fill: YELLOW, opacity: 0.35, color: "none" }) + t.dots(p, INK) + angle(t, p[0], st, p[7 - k], "", { px: 34 }) + T(190 + i * 360, 400, `1つの角が見ている弧：${m}本`, S) + T(190 + i * 360, 435, `180×${m}＝${180 * m}度`, RED);
  });
  await save("WG2014-3_弧の本数.png", 1100, 465, g);
}

// 渋渋 2025年 大問1(6)
{
  const O = [0, 0];
  const [A, B, C] = [90, 180, 300].map((d) => go(O, d, 10));
  const H = foot(C, O, A);
  check("渋渋2025-1(6)", Math.round(area([O, A, C]) * 1e6) / 1e6, 25);
  const t = flat(200, 200, 15.5);
  const g = draw(t, { fills: [[[O, A, B], YELLOW, 0.5, INK], [[O, ...arc(O, 10, 180, 300)], BLUE, 0.3, INK], [[O, A, C], ORANGE, 0.5, INK]], dots: Array.from({ length: 12 }, (_, i) => go(O, 30 * i, 10)), dotColor: INK, dash: [[O, H], [H, C]], labels: [[[-3.4, 3.2], "50"], [go(O, 240, 6), "120度"], [[1.6, 1.4], "25", 6, 0], [mid(H, C), "5cm", 0, 18]] }) + curve(t, arc(O, 10)) + words(440, 110, "黄色：90度の三角形 10×10÷2＝50") + words(440, 160, "青：120度のおうぎ形 314÷3") + words(440, 210, "オレンジ：150度の三角形") + words(440, 245, "　底辺10cm、高さは10cmの半分", S) + words(440, 280, "　10×5÷2＝25", S);
  await save("SS2025-1-6_3つに分ける.png", 960, 400, g);
}

// 渋渋 2014年 大問1(6)
{
  const [A, B, C] = [[0, 4.8], [-2, 0], [2, 0]];
  check("渋渋2014-1(6)", dist(A, B), 5.2);
  const t = flat(180, 320, 52);
  let g = T(180, 34, "4cmの辺を下にする") + draw(t, { fills: [[[A, [0, 0], C], YELLOW, 0.5], [[A, B, C], "none", 1, INK]], dash: [[A, [0, 0]]], labels: [[mid(A, C), "5.2cm", 46, 0], [[1, 0], "2cm", 0, 22], [[0, 2], "4.8", -28, 10]] }) + square(t, [0, 0], C, A);
  const P = [0, 0], Q = [5.2, 0], R = [Math.sqrt(16 - (48 / 13) ** 2), 48 / 13];
  check("渋渋2014-1(6)ア", dist(R, Q), 5.2);
  const u = flat(480, 320, 52);
  g += T(620, 34, "5.2cmの辺を下にする") + draw(u, { fills: [[[P, Q, R], ORANGE, 0.35, INK]], dash: [[R, [R[0], 0]]], labels: [[[R[0], 1.7], "ア", 18, 0, { size: 26 }], [[2.6, 0], "5.2cm", 0, 22], [mid(P, R), "4cm", -32, 0]] }) + words(810, 130, "5：12：13 の三角形で") + words(810, 165, "2：4.8：5.2") + words(810, 230, "面積は、どちらも同じ") + words(810, 265, "4×4.8＝5.2×ア", RED);
  await save("SS2014-1-6_向きを変える.png", 1130, 370, g);
}

// 早大学院 2015年 大問1(3)
{
  const E = [0, 0], A = go(E, 60, 3);
  const D = go(E, 60 - 96, (3 * sin(48)) / sin(36));
  const B = [-A[0], -A[1]];
  const ad = dist(A, D);
  // C は ED の先で BC＝AD
  let r = dist(E, D); while (dist(B, go(E, -36, r)) < ad) r += 1e-4;
  const C = go(E, -36, r), C2 = [-C[0], -C[1]];
  if (Math.abs(deg(C, B, E) - 36) > 0.05) throw new Error("早大学院2015-1(3)：" + deg(C, B, E));
  const t = flat(330, 230, 56);
  const g = draw(t, { fills: [[[E, B, C], ORANGE, 0.4, INK], [[E, A, C2], ORANGE, 0.4, INK], [[A, E, D], YELLOW, 0.4, INK]], names: { A, B, C, D: [D, 20, -10], E: [E, -4, 24], "C′": C2 }, labels: [[mid(B, C), "", 0, 0]] }) + t.line(A, C2, { color: "#d33a2c", width: 5 }) + t.line(A, D, { color: "#d33a2c", width: 5 }) + t.line(B, C, { color: "#d33a2c", width: 5 }) + angle(t, C, B, E, "x", { px: 44, far: 62 }) + angle(t, C2, A, E, "x", { px: 44, far: 62 }) + angle(t, D, A, E, "36", { px: 34, far: 54 });
  await save("WG2015-1-3_回す.png", 1010, 460, g + words(630, 90, "三角形EBC を、E を中心に") + words(630, 125, "半回転 → 三角形EAC′") + words(630, 185, "赤い3本は同じ長さ") + words(630, 235, "三角形AC′D は二等辺三角形", RED));
}

// 早大学院 2020年 大問1(4)
{
  const h = 3.4;
  const [G, A, D] = [[-2, h], [0, h], [2, h]];
  const e = -2 + Math.sqrt(16 - h * h);
  const [E, C, B] = [[e, 0], [e + 4, 0], [e - 1, 0]];
  const F = cross(G, E, A, B);
  check("早大学院2020-1(4)", dist(D, C), 4);
  check("早大学院2020-1(4)②", area([A, F, E, D]) / area([A, B, C, D]), 24 / 63);
  const t = flat(200, 300, 70);
  const g = draw(t, { fills: [[[A, F, E, D], YELLOW, 0.5], [[G, F, A], ORANGE, 0.4], [[B, E, F], ORANGE, 0.4], [[D, E, C], BLUE, 0.2]], lines: [[G, D], [D, C], [C, B], [B, A], [G, E]], dash: [[D, E]], names: { G, A: [A, 0, -20], D, C, B, E: [E, 4, 22], F: [F, -22, 0] }, labels: [[mid(G, A), "2", 0, -18], [mid(A, D), "2", 0, -18], [mid(B, E), "1", -4, 20], [mid(E, C), "4", 0, 20], [[e + 0.9, 1.7], "24cm²"]] });
  await save("WG2020-1-4_折った図.png", 940, 350, g + words(570, 90, "GD＝CD、GE＝CE") + words(570, 130, "GD と EC は平行で、角も同じ") + words(570, 165, "→ EC＝GD＝4") + words(570, 225, "BC＝1＋4＝5", RED) + words(570, 280, "オレンジは同じ形で 2：1"));
}

// 渋渋 2021年 大問1(4)
{
  const t = flat(220, 230, 9);
  const [R, r] = [20, Math.sqrt(200)];
  const q = [[20, 0], [0, 20], [-20, 0], [0, -20]];
  const s = r / Math.SQRT2;
  const u = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map((v) => v.map((k) => k * s));
  const g = draw(t, { fills: [[rectP(-20, -20, 40, 40), "none", 1, INK], [[[-20, -20], ...arc([0, 0], R, 180, 270)], ORANGE, 0.6, INK], [arc([0, 0], R), "none", 1, INK], [q, "none", 1, INK], [arc([0, 0], r, -45, 45), YELLOW, 0.7, INK], [arc([0, 0], r), "none", 1, INK], [u, "none", 1, INK]], labels: [[[12.2, 0], "ア"], [[-17.3, -17.3], "イ"]] }) + words(470, 70, "中の円：半径×半径＝57÷0.285＝200") + words(470, 120, "中の円がちょうど入る正方形：200×4＝800") + words(470, 170, "外の円：半径×半径＝800÷2＝400") + words(470, 220, "外の正方形：400×4＝1600") + words(470, 290, "イ＝（1600−1256）÷4＝86", RED);
  await save("SS2021-1-4_順に2倍.png", 1010, 450, g);
}

// 早大学院 2016年 大問1(2)
{
  const [A, B, C, D] = [[0, 1], [0, 0], [1, 0], [1, 1]];
  const [E, F, F2] = [[tan(17), 0], [1, 1 - tan(28)], [-tan(28), 0]];
  const t = flat(260, 330, 270);
  const g = draw(t, { fills: [[[A, F2, E], ORANGE, 0.4, INK], [[A, E, F], YELLOW, 0.5, INK], [[A, D, F], ORANGE, 0.25, INK], [[A, B, C, D], "none", 1, INK]], names: { A, B: [B, -6, 24], C, D, E: [E, 6, 24], F: [F, 22, 0], "F′": F2 } }) + angle(t, A, F2, B, "28", { px: 60, far: 84, size: 20 }) + angle(t, A, B, E, "17", { px: 90, far: 114, size: 20 }) + angle(t, A, F, D, "28", { px: 60, far: 86, size: 20 }) + angle(t, A, E, F, "45", { px: 60, far: 86 }) + angle(t, E, F, C, "x", { px: 24, far: 40 }) + angle(t, F, A, E, "y", { px: 24, far: 40 });
  check("早大学院2016-1(2)", Math.round((180 - 2 * deg(E, A, B)) * 1e6) / 1e6, 34);
  await save("WG2016-1-2_回す.png", 1010, 390, g + words(620, 100, "三角形ADF を A のまわりに") + words(620, 135, "90度回して、左につける") + words(620, 195, "17＋28＝45、残りも45") + words(620, 245, "オレンジと黄色は", RED) + words(620, 280, "ぴったり重なる", RED));
}

// 筑駒 2012年 大問1
{
  const pos = (s) => [3 * s, 6 + 2 * s, 12 + s].map((v) => v % 18);
  const ok = (s) => { const p = pos(s).sort((a, b) => a - b); return p[1] - p[0] === 6 && p[2] - p[1] === 6 && p.every((v) => v % 3 === 0); };
  let n = 0; for (let s = 1; s <= 2012; s++) n += ok(s);
  check("筑駒2012-1", n, 223);
  await save("TK2012-1_きょりの表.png", 1060, 300, table(30, 30, [240, 150, 190, 200, 200], [["", "はじめ", "6秒後", "12秒後", "18秒後"], ["P（Aから）", "0", "18", "36", "54"], ["Q（Aから）", "6", "18", "30", "42"], ["R（Aから）", "12", "18", "24", "30"], ["となりとの間", "6cm", "@0cm（重なる）", "@6cm（正三角形）", "@12cm（正三角形）"]], { size: 21, rowH: 48 }));
}

// 早大学院 2021年 大問1(2)
{
  const u = [1.35, 2.1];
  const [B, C] = [[0, 0], [6, 0]];
  const A = u, D = [6 + u[0], u[1]];
  const E = mid(B, C, 2 / 3), F = mid(C, D, 3 / 8);
  const H = mid(A, D, 2 / 3), G = cross(A, E, D, C), I = cross(H, F, B, C);
  check("早大学院2021-1(2)", area([C, E, G]) / area([E, F, I]), 5 / 6);
  const t = flat(60, 210, 78);
  const g = draw(t, { fills: [[[C, E, G], ORANGE, 0.5, INK], [[E, F, I], YELLOW, 0.5, INK]], lines: [[A, B], [B, I], [A, D], [D, G], [A, G], [E, H], [H, I]], names: { A, B, C: [C, 8, 22], D, E: [E, -10, 22], F: [F, 20, -4], G, H: [H, 0, -20], I }, labels: [[mid(B, E), "2", 0, 20], [mid(E, C), "1", 0, -14], [mid(A, B), "8", -18, 0], [mid(C, G), "4", 20, 8], [mid(C, F), "3", -14, -6], [mid(F, D), "5", 20, 6], [mid(H, D), "1", 0, -18], [mid(C, I), "3/5", 4, 20]] });
  await save("WG2021-1-2_平行線.png", 1030, 420, g + words(690, 260, "オレンジ：底辺1、ななめ4 → 4", S) + words(690, 300, "黄色：底辺1 3/5、ななめ3 → 4.8", S) + words(690, 345, "4：4.8＝5：6", RED));
}

// 渋渋 2017年 大問1(3)
{
  const O = [0, 0];
  const F = go(O, 65, 10), D = go(O, 25, 10);
  const [E, C] = [[0, F[1]], [0, D[1]]];
  let g = "";
  const p = (x, fills, n, cap) => { const t = flat(x, 300, 23); g += T(x + 115, 34, n) + draw(t, { fills, lines: [[O, [0, 10]], [O, [10, 0]], [E, F], [C, D], [O, F], [O, D]], names: { O: [O, -8, 20], F: [F, 14, -14], D: [D, 20, -4], E: [E, -18, 0], C: [C, -18, 0] } }) + curve(t, arc(O, 10, 0, 90)) + T(x + 115, 350, cap, S); };
  p(50, [[[E, C, ...arc(O, 10, 25, 65)], YELLOW, 0.6], [[O, C, D], ORANGE, 0.5]], "色のところ全体", "斜線＋オレンジの三角形");
  p(410, [[[O, ...arc(O, 10, 25, 65)], YELLOW, 0.6], [[O, E, F], ORANGE, 0.5]], "同じ全体を、分けなおす", "おうぎ形＋オレンジの三角形");
  await save("SS2017-1-3_分けなおす.png", 1080, 385, g + words(720, 140, "オレンジの三角形は") + words(720, 175, "ぴったり同じ形") + words(720, 235, "斜線＝おうぎ形FOD", RED) + words(720, 280, "90−25−25＝40度"));
}

// 早大学院 2018年 大問3
{
  const k = 1300;
  const [A, B, C, D, P, Q] = [[0, k], [0, 0], [k, 0], [k, k], [0, 975], [975, k]];
  const R = cross(B, Q, C, P), TT = cross(B, Q, D, P);
  check("早大学院2018-3 BR", dist(B, R), 780); check("早大学院2018-3 QT", dist(Q, TT), 125);
  const H = [TT[0], k];
  check("早大学院2018-3(3)", area([Q, D, TT]), 16250);
  const t = flat(60, 400, 0.27);
  const g = draw(t, { fills: [[[B, P, R], ORANGE, 0.4], [[C, B, R], BLUE, 0.25], [[D, Q, TT], YELLOW, 0.8], [[A, B, C, D], "none", 1, INK]], lines: [[B, Q], [C, P], [D, P]], names: { A, B, C, D, P: [P, -18, 0], Q: [Q, 0, -18], R: [R, 6, -24], T: [TT, -20, -2] }, labels: [[mid(P, R), "585", 6, -16], [mid(R, C), "1040", 16, -14], [mid(B, R), "780", -8, 24]] }) + square(t, R, B, C);
  await save("WG2018-3_同じ形.png", 960, 450, g + words(480, 100, "オレンジと青は同じ形") + words(480, 140, "585：780＝780：1040＝3：4") + words(480, 210, "BC：CR：BR＝5：4：3") + words(480, 280, "BQ＝780＋845＝1625cm") + words(480, 320, "AQ＝1625×3/5＝975cm") + words(480, 360, "QD＝1300−975＝325cm", RED));
}

// 早大学院 2010年 大問3
{
  const r = 4, L = 2 * Math.PI;
  const t = flat(230, 260, 42);
  // ①Oを中心に90度 ②Bを中心に90度 ③弧の上をころがる
  const O = [0, 0], B = [4, 0];
  const O2 = [4, 4];
  const g = draw(t, { fills: [[[O, ...arc(O, r, 90, 180)], YELLOW, 0.55, INK], [[O, [0, 4], B], ORANGE, 0.5, INK], [[B, ...arc(B, r * Math.SQRT2, 45, 135)], BLUE, 0.3, INK], [rectP(4, 0, L, 4), "#5bb36a", 0.35, INK]], lines: [[[-4.4, 0], [15, 0]]], names: { A: [[-4, 0], 0, 22], O: [O, 0, 22], B: [B, 0, 22] }, labels: [[[-1.6, 1.5], "12.56"], [[1.1, 1.1], "8"], [[4, 4.8], "25.12"], [[8.2, 1.8], "25.12"], [[4 + L / 2, 0], "6.28cm", 0, 22]] }) + curve(t, [...arc(B, 4, 180, 90)], { color: "#d33a2c", width: 5 }) + t.line(O2, [4 + L, 4], { color: "#d33a2c", width: 5 }) + T(480, 345, "赤い線＝点Oが通ったあと。青と緑が重なるのは、直角二等辺三角形（8cm²）", S);
  await save("WG2010-3_通ったところ.png", 960, 375, g);
}

// 渋渋 2014年 大問1(5)
{
  const k = Math.SQRT1_2;
  const A = [[0, 0], [7 * k, 7 * k], [0, 14 * k], [-7 * k, 7 * k]];
  const s = 9 * k;
  const X = [2 * 7 * k - s, s];
  check("渋渋2014-1(5)", dist(X, A[1]), 2);
  const t = flat(270, 420, 36);
  const g = draw(t, { fills: [[[A[1], [s, s], X], ORANGE, 0.7, INK], [A, YELLOW, 0.35, INK], [rectP(0, 0, s, s), BLUE, 0.2, INK]], dash: [[A[1], [s, s]], [[0, s], [0, 14 * k]]], labels: [[mid(X, A[1]), "2", -16, 12], [mid(A[1], [s, s]), "2", 16, 12], [mid(A[2], X), "5", 16, -14], [mid(A[0], A[1]), "7", 12, 18], [mid(A[2], A[3]), "A", -16, -16, { size: 26 }], [[s, s / 2], "B", 20, 0, { size: 26 }]] }) + words(570, 130, "オレンジは直角二等辺三角形") + words(570, 170, "→ 点線も2") + words(570, 235, "B の対角線＝7＋2＝9", RED) + words(570, 290, "A＝7×7＝49") + words(570, 330, "B＝9×9÷2＝40.5");
  await save("SS2014-1-5_点線の長さ.png", 960, 460, g);
}

// 筑駒 2010年 大問3
{
  const X = (s) => 170 + s * 100;
  let g = "";
  const line = (y, n, step, c) => { g += words(20, y, n, S) + `<line x1="170" y1="${y}" x2="980" y2="${y}" stroke="${INK}" stroke-width="2.5"/>`; for (let s = 0; s <= 8; s += step) g += `<circle cx="${X(s)}" cy="${y}" r="8" fill="${c}"/>` + T(X(s), y - 26, `${s}`, { size: 20 }); };
  line(80, "O・P・Q", 2.5, ORANGE); line(170, "O・P・R", 1.5, BLUE);
  g += `<line x1="${X(7.5)}" y1="35" x2="${X(7.5)}" y2="200" stroke="#d33a2c" stroke-width="3" stroke-dasharray="8 6"/>` + T(X(7.5), 225, "7.5秒ごとにそろう", { ...S, ...RED }) + T(500, 225, "一直線になる時こく（秒）", S);
  await save("TK2010-3_そろう時こく.png", 1080, 255, g);
}

// 灘 2025年 2日目 大問3
{
  const P0 = [3.5, 1.5], Q0 = [4, 2];
  const para = [0, 1, 2].map((i) => [[2 * i, 0], [2 * i + 1, 0], [2 * i + 3, 3], [2 * i + 2, 3]]);
  const parts = (c) => para.flatMap((a) => para.map((b) => clip(a, b.map((p) => turn(p, c, -90))))).filter((p) => p.length > 2 && area(p) > 1e-9);
  const sum = (l) => l.reduce((s, p) => s + area(p), 0);
  const [two, three] = [parts(P0), parts(Q0)];
  check("灘2025-3(2)", sum(two), 33 / 13); check("灘2025-3(3)", sum(three), 51 / 26);
  let g = "";
  const t1 = flat(40, 260, 62);
  const [a, b] = [[[0, 0], [1, 0], [3, 3], [2, 3]], [[0, 2], [0, 3], [3, 1], [3, 0]]];
  g += T(133, 34, "(1)") + draw(t1, { fills: [[a, YELLOW, 0.45, INK], [b, BLUE, 0.3, INK], [clip(a, b), ORANGE, 0.8, INK], [rectP(0, 0, 3, 3), "none", 1, INK]], labels: [[[1.5, 1.5], "9/13", 0, 0, { size: 19 }]] });
  check("灘2025-3(1)", 6 - area(clip(a, b)), 69 / 13);
  const pan = (x, n, c, l, cap) => { const t = flat(x, 330, 42); g += T(x + 145, 34, n) + draw(t, { fills: [...para.map((p) => [p, YELLOW, 0.2, INK]), ...para.map((p) => [p.map((q) => turn(q, c, -90)), BLUE, 0.15, INK]), ...l.map((p) => [p, ORANGE, 0.85, INK])], dots: [c], dotColor: "#d33a2c", labels: l.map((p) => { const m = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]); const v = area(p) * 52; return [m, `${Math.round(v)}`, 0, 0, { size: 17 }]; }) }) + T(x + 145, 470, cap, S); };
  pan(330, "(2) P を中心に回す", P0, two, "36＋24×4＝132 → 132/52");
  pan(730, "(3) Q を中心に回す", Q0, three, "36×2＋12×2＋3×2＝102 → 102/52");
  await save("ND2025-3_重なり.png", 1110, 540, g + T(700, 510, "オレンジの中の数は、1cm²を52としたときの面積", S));
}

// 筑駒 2016年 大問4
{
  const h = Math.sqrt(3) / 2;
  const [A, B, C] = [[2.5, 5 * h], [0, 0], [5, 0]];
  const D = mid(A, B, 3 / 5), E = mid(A, C, 2 / 5);
  const f = (p) => (p[1] / A[1]) * 100;
  let g = "";
  const t1 = flat(40, 335, 52), t2 = flat(400, 335, 52), t3 = flat(760, 335, 52);
  const P1 = mid(D, E, 2 / 3); check("筑駒2016-4(1)", f(P1), 160 / 3);
  const base = [[A, B], [B, C], [C, A]];
  g += T(170, 34, "(1)") + draw(t1, { fills: [[[P1, B, C], YELLOW, 0.5, INK]], lines: [...base, [D, E]], dots: [D, E, P1], names: { A, B, C, D: [D, -18, 0], E: [E, 18, 0], P: [P1, 0, -20] }, labels: [[D, "40", -48, 4, { color: "#1d7a3a" }], [E, "60", 50, 4, { color: "#1d7a3a" }]] });
  const F = mid(A, B, 1 / 5), G = mid(A, C, 4 / 5), P2 = cross(D, E, F, G);
  check("筑駒2016-4(2)", f(P2), 56);
  g += T(530, 34, "(2)") + draw(t2, { fills: [[[D, F, G], ORANGE, 0.4], [[E, F, G], BLUE, 0.35]], lines: [...base, [D, E], [F, G], [D, G], [E, F]], dots: [P2], names: { A, B, C, D: [D, -18, 0], E: [E, 18, 0], F: [F, -18, -4], G: [G, 18, 0], P: [P2, 4, 22] }, labels: [[mid(D, mid(F, G)), "32", -14, 6], [mid(E, mid(F, G)), "8", 12, -6]] });
  const perp = (p, a, b) => [p[0] + (b[1] - a[1]), p[1] - (b[0] - a[0])];
  const P3 = cross(D, perp(D, A, B), E, perp(E, A, C));
  const Lk = cross(E, P3, A, B), K = cross(D, P3, A, C);
  check("筑駒2016-4(3)", f(P3), 100 / 3);
  check("筑駒2016-4 AL", dist(A, Lk), 4); check("筑駒2016-4 AK", dist(A, K), 6);
  g += T(890, 34, "(3)") + draw(t3, { fills: [[[P3, Lk, D], ORANGE, 0.6], [[P3, E, K], BLUE, 0.3]], lines: [...base, [D, P3], [E, P3]], dash: [[P3, Lk], [P3, K], [C, K]], dots: [P3], names: { A, B, C: [C, 0, 22], D: [D, -18, -6], E: [E, 18, -4], P: [P3, 4, 22], L: [Lk, -18, 4], K: [K, 18, 4] }, labels: [[mid(D, Lk), "1", -14, -4], [mid(E, K), "4", 16, 0], [mid(A, D), "3", -16, 0], [mid(A, E), "2", 16, 0]] });
  await save("TK2016-4_3つの場合.png", 1130, 430, g);
}

// 渋渋 2007年 大問5
{
  const [A, B, C, D, F, G] = [[0, 8], [0, 0], [16, 0], [16, 8], [6, 8], [10, 0]];
  const h = foot(A, F, G), E = [2 * h[0] - A[0], 2 * h[1] - A[1]];
  check("渋渋2007-5", area([E, F, G, C, D]), 88); check("渋渋2007-5(3)", dist(G, D), 10); check("渋渋2007-5(4)", area([E, G, D]) / area([E, F, G]), 5 / 3);
  const t = flat(60, 355, 24);
  const g = draw(t, { fills: [[[E, F, D], BLUE, 0.3, INK], [[F, G, D], YELLOW, 0.6, INK], [[G, C, D], GRAY, 0.15, INK]], dash: [[F, A], [A, B], [B, G]], names: { A, B, C, D, E, F: [F, -6, -20], G: [G, 0, 24] }, labels: [[mid(F, D), "10", 0, 18], [mid(G, D), "10", 22, 6], [mid(E, F), "6", -16, -8], [mid(E, D), "8", 8, -16], [mid(A, F), "6", 0, -16], [mid(B, G), "10", 0, 20], [mid(D, C), "8", 18, 0]] });
  await save("SS2007-5_折った図.png", 950, 400, g + words(520, 120, "黄色＝紙が2枚重なるところ") + words(520, 160, "128−88＝40cm²", RED) + words(520, 230, "FD と GD は同じ長さ") + words(520, 265, "（黄色は二等辺三角形）"));
}

// 聖光 2007年 大問2
{
  const [A, B, C, D, M, N] = [[0, 6], [0, 0], [12, 0], [12, 6], [0, 2], [12, 4]];
  let g = "";
  const p = (x, P, n, s) => { const t = flat(x, 230, s); const [Q, R] = [cross(P, M, B, C), cross(P, N, B, C)]; g += T(x + 6 * s, 34, n) + draw(t, { fills: [[[A, P, M], ORANGE, 0.5], [[Q, B, M], ORANGE, 0.5], [[D, P, N], BLUE, 0.35], [[R, C, N], BLUE, 0.35], [[A, B, C, D], "none", 1, INK]], lines: [[Q, R], [P, Q], [P, R]], names: { A, D, P: [P, 0, -18], M: [M, 16, -4], N: [N, -16, 6], Q: [Q, 0, 22], R: [R, 0, 22], B: [B, 4, 22], C: [C, 0, 22] }, labels: [[mid(A, P), `${+P[0].toFixed(1)}`, 0, -16], [mid(P, D), `${+(12 - P[0]).toFixed(1)}`, 0, -16]] }); return [Q, R, P]; };
  const [Q, R, P] = p(110, [4, 6], "(3) APが4cmのとき", 24);
  check("聖光2007-2 QR", R[0] - Q[0], 30); check("聖光2007-2(3)", area([Q, R, P]) - 2 - 32, 56);
  await save("SK2007-2_同じ形.png", 1270, 280, g + words(870, 90, "オレンジどうしは 2：1") + words(870, 125, "→ BQ＝AP÷2") + words(870, 175, "青どうしは 1：2") + words(870, 210, "→ CR＝DP×2", RED));
}

// 灘 2024年 2日目 大問4
{
  const [A, B, C, D, E, F] = [[0, 0], [4, 0], [4, 5], [0, 5], [4, 1], [3, 5]];
  check("灘2024-4(1)", area([A, E, F]), 8.5);
  const t = flat(50, 330, 52);
  let g = T(155, 34, "(1)") + draw(t, { fills: [[[A, B, E], ORANGE, 0.45, INK], [[E, C, F], ORANGE, 0.45, INK], [[A, E, F], YELLOW, 0.5, INK], [[A, B, C, D], "none", 1, INK]], names: { A, B, C, D, E: [E, 20, -6], F: [F, 0, -20] }, labels: [[mid(A, B), "4", 0, 20], [mid(B, E), "1", 14, 8], [mid(E, C), "4", 16, 0], [mid(F, C), "1", 0, -18]] });
  const [G, H, K, L, J, I] = [[0, 0], [12, 0], [12, 22.5], [6.4, 12], [0, 12], [12, 12]];
  const [TT, O] = [[3, 12], [7.5, 4.5]];
  check("灘2024-4 円", dist(foot(O, G, K), O), 4.5); check("灘2024-4 半円", dist(foot(TT, G, K), TT), 3); check("灘2024-4 L", dist(cross(G, K, J, I), L), 0);
  const u = flat(440, 480, 19);
  g += T(560, 34, "(2)") + draw(u, { fills: [[[G, J, L], ORANGE, 0.25], [arc(TT, 3, 180, 360), ORANGE, 0.5, INK], [arc(O, 4.5), BLUE, 0.3, INK], [[G, H, I, J], "none", 1, INK]], lines: [[G, K], [K, H]], dash: [[G, TT], [G, O]], dots: [TT, O], names: { G, H, I: [I, 18, 0], J, K: [K, 18, 0], L: [L, -10, -18], T: [TT, 0, -20], O: [O, 18, 10] } }) + angle(u, G, O, TT, "45", { px: 50, far: 74 });
  const v = flat(800, 330, 20);
  const W = [15, 9];
  g += T(970, 34, "角TGO＝45度の使い方") + draw(v, { fills: [[[G, [3, 12], W], YELLOW, 0.4, INK], [[G, [0, 12], [3, 12]], ORANGE, 0.5, INK], [[[3, 12], [15, 12], W], ORANGE, 0.5, INK]], labels: [[[0, 6], "12", -18, 0], [[1.5, 12], "3", 0, -16], [[9, 12], "12", 0, -16], [[15, 10.5], "3", 16, 0]], names: { G, T: [[3, 12], 0, 22] }, dash: [[[0, 0], [15, 0]], [[15, 0], W]] }) + T(970, 385, "GO は「横15・たて9」の向き", { ...S, ...RED });
  await save("ND2024-4_直角二等辺三角形.png", 1200, 520, g);
}

// 聖光 2010年 大問4
{
  let g = T(200, 34, "(1) 横から見た図");
  const t = flat(200, 312, 6);
  [[30, 20, BLUE], [15, 8, ORANGE]].forEach(([h, R, c]) => { check("聖光2010-4", (5 * 40) / (40 - h), R); g += t.face([[0, 40], [-R, 0], [R, 0]], { fill: c, opacity: 0.2, color: c }) + t.line([-5, h], [5, h], { width: 6 }) + t.label([R, 0], `${R}cm`, 0, 20, { size: 20 }); });
  g += t.dots([[0, 40]]) + t.label([0, 40], "P", 18, -4) + t.label([5, 30], "上へ10cm", 74, 0, { size: 20 }) + t.label([5, 15], "下へ5cm", 84, 0, { size: 20 }) + t.line([-25, 0], [25, 0], {});
  const u = flat(620, 180, 7);
  g += T(585, 34, "(2) 真上から") + draw(u, { fills: [[[...arc([0, 0], 10, -90, 90), ...arc([-10, 0], 10, 90, 270)], YELLOW, 0.55, INK]], dash: [[[0, 10], [0, -10]], [[-10, 10], [-10, -10]]], dots: [[0, 0]], labels: [[[0, 0], "H", 16, 12], [[-5, 0], "10×20", 0, 0, { size: 19 }]] });
  const v = flat(950, 150, 7);
  const c1 = [-10, 0], c2 = [0, -10];
  g += T(910, 34, "(3) 真上から") + draw(v, { fills: [[[[0, 0], ...arc([0, 0], 20, 180, 270)], YELLOW, 0.55, INK], [arc(c1, 10, 0, 180), BLUE, 0.35, INK], [arc(c2, 10, -90, 90), BLUE, 0.35, INK]], dots: [[0, 0], c1, c2], labels: [[[0, 0], "H", 16, -12], [[-8, -8], "20cmの四分円", 0, 0, { size: 18 }], [[-10, 4.5], "半円", 0, 0, { size: 18 }], [[4.5, -10], "半円", 0, 0, { size: 18 }]] }) + curve(v, arc([0, 0], 10, 180, 270), { color: "#d33a2c", width: 4 });
  await save("SK2010-4_影の動き.png", 1090, 360, g);
}

// 渋渋 2017年 大問1(5)
{
  const [A, B, C] = [[3, 5], [0, 0], [5.4, 0]];
  const [P, Q] = [mid(A, B, 4 / 5), mid(A, C)];
  const R = mid(P, Q, 4 / 5);
  const all = area([A, B, C]);
  check("渋渋2017-1(5)", (area([R, B, C]) / all) * 50, 22); check("渋渋2017-1(5)同じ", area([B, P, R]), area([C, Q, R]));
  const t = flat(60, 320, 54);
  const g = draw(t, { fills: [[[A, P, Q], GRAY, 0.15], [[B, P, R], ORANGE, 0.5, INK], [[C, Q, R], ORANGE, 0.5, INK], [[R, B, C], YELLOW, 0.5, INK], [[A, B, C], "none", 1, INK]], lines: [[P, Q]], names: { A, B, C, P: [P, -18, 0], Q: [Q, 18, 0], R: [R, 0, -20] }, labels: [[[2.6, 2.9], "20"], [mid(A, P), "4", -14, -6], [mid(P, B), "1", -14, -6], [mid(A, Q), "1", 14, -6], [mid(Q, C), "1", 14, -6], [mid(R, mid(B, C)), "22"]] });
  await save("SS2017-1-5_三角形の面積.png", 960, 370, g + words(430, 100, "三角形APQ ＝ 50×4/5×1/2＝20") + words(430, 145, "三角形BPQ ＝ 5、三角形CPQ ＝ 20") + words(430, 205, "オレンジの2つが同じ") + words(430, 240, "→ PR：RQ＝20：5＝4：1", RED) + words(430, 290, "オレンジは 5×4/5＝4 ずつ"));
}

// 早大学院 2015年 大問2
{
  // (1) 横4・たて3。対角線ABで折る
  const [A, B, P, Q] = [[0, 0], [4, 3], [4, 0], [0, 3]];
  const f = foot(Q, A, B), Q2 = [2 * f[0] - Q[0], 2 * f[1] - Q[1]];
  const X = cross(B, Q2, A, P);
  check("早大学院2015-2(1)", area([A, X, B]), 75 / 16);
  const M = mid(A, B);
  const t = flat(50, 290, 72);
  let g = T(195, 34, "(1) 対角線で折る") + draw(t, { fills: [[[A, X, B], ORANGE, 0.5, INK], [[X, P, B], YELLOW, 0.4, INK], [[A, X, Q2], YELLOW, 0.4, INK]], dash: [[A, Q], [Q, B], [X, M]], names: { A, B }, labels: [[mid(M, X), "15/8", 30, 4], [mid(A, M), "2.5", -14, -14], [mid(M, B), "2.5", -14, -14]] }) + square(t, M, B, X);
  const s3 = Math.sqrt(3);
  const [B2, P2] = [[2.5 * s3, 2.5], [2.5 * s3, 0]];
  const Y = [(5 / s3), 0]; // AY：YP＝2：1
  check("早大学院2015-2(2)", dist(A, Y) / dist(Y, P2), 2);
  const u = flat(480, 290, 72);
  g += T(640, 34, "(2) 長方形の下半分") + draw(u, { fills: [[[A, Y, B2], ORANGE, 0.5, INK], [[Y, P2, B2], YELLOW, 0.4, INK]], names: { A, B: B2 }, labels: [[mid(A, Y), "2", 0, 20], [mid(Y, P2), "1", 0, 20], [mid(Y, B2), "2", -14, -6], [mid(P2, B2), "？", 18, 0], [mid(A, B2), "5cm", -16, -18]] }) + angle(u, A, Y, B2, "30", { px: 60, far: 84 }) + angle(u, B2, A, Y, "30", { px: 50, far: 74 }) + angle(u, B2, Y, P2, "30", { px: 50, far: 74 });
  await save("WG2015-2_折った図.png", 860, 390, g);
}

// 灘 2021年 2日目 大問3
{
  const h = Math.sqrt(3);
  const [A, F, E, D, C, B] = [[-1, h], [1, h], [2, 0], [1, -h], [-1, -h], [-2, 0]];
  const [G, J] = [[-2, -h], mid(E, D)];
  const K = cross(A, J, C, D), H = cross(F, G, B, C), I = cross(F, G, A, K), X = cross(A, F, B, C), Y = cross(A, F, D, E);
  check("灘2021-3 CH", dist(C, H), 0.8); check("灘2021-3 DK", dist(D, K), 4 / 3);
  const all = area([A, B, C, D, E, F]);
  check("灘2021-3(2)", area([A, I, F]) / all, 2 / 19); check("灘2021-3(3)", area([C, D, J, I, H]) / all, 77 / 190);
  const t = flat(330, 230, 82);
  const g = draw(t, { fills: [[[A, I, F], ORANGE, 0.45], [[C, D, J, I, H], YELLOW, 0.6], [[G, C, H], BLUE, 0.35], [[J, D, K], BLUE, 0.35], [[A, B, C, D, E, F], "none", 1, INK]], lines: [[F, G], [A, K], [G, K]], dash: [[A, X], [X, B], [F, Y], [Y, E]], names: { A, F, X, Y, B, E, G, K, C: [C, 0, 22], D: [D, 0, 22], H: [H, -18, 0], J: [J, 18, -4], I: [I, 0, -22] }, labels: [[mid(G, C), "1", 0, 18], [mid(D, K), "4/3", 6, 20], [mid(X, A), "2", 0, -16], [mid(F, Y), "2", 0, -16], [mid(E, J), "1", 14, 2], [mid(A, F), "2", 0, -16]] });
  await save("ND2021-3_のばした図.png", 1050, 430, g + words(690, 120, "X と Y は、正六角形の辺を") + words(690, 155, "のばして交わる点") + words(690, 215, "GC：XF＝1：4") + words(690, 255, "DK：YA＝1：3") + words(690, 295, "AF：GK＝2：13/3＝6：13", RED));
}

// 聖光 2025年 大問3
{
  const f = { a: (s) => s / 2, b: (s) => 1.5 * s, c: (s) => 5 - s, d: (s) => 7 - s };
  const S1 = (s) => Math.max(0, Math.min(f.b(s), f.d(s)) - Math.max(f.a(s), f.c(s)));
  check("聖光2025-3(1)", S1(3), 2); check("聖光2025-3(3)", S1(2.6), 1.5); check("聖光2025-3(3)後", S1(11 / 3), 1.5);
  const t = pen2(110, 390, 150, 52);
  function pen2(x, y, sx, sy) { return flatXY(x, y, sx, sy); }
  function flatXY(x, y, sx, sy) { const k = flat(x, y, sy); const m = ([a, b]) => [(a * sx) / sy, b]; return { ...k, at: (p) => k.at(m(p)), line: (p, q, o) => k.line(m(p), m(q), o), lines: (l, o) => k.lines(l.map((v) => v.map(m)), o), face: (l, o) => k.face(l.map(m), o), dots: (l, c) => k.dots(l.map(m), c), label: (p, ...r) => k.label(m(p), ...r) }; }
  let g = "";
  for (let i = 0; i <= 4; i++) g += t.line([i, 0], [i, 6], { color: GRAY, width: 1 }) + t.label([i, 0], `${i}秒`, 0, 22, { size: 20 });
  for (let i = 0; i <= 6; i++) g += t.line([0, i], [4, i], { color: GRAY, width: 1 }) + t.label([0, i], `${i}`, -20, 0, { size: 20 });
  g += t.face([[2, 3], [2.8, 4.2], [4, 3], [4, 2], [10 / 3, 5 / 3]], { fill: YELLOW, opacity: 0.6, color: "none" });
  g += t.line([0, 0], [4, 2], { color: BLUE, width: 3 }) + t.line([0, 0], [4, 6], { color: BLUE, width: 3 }) + t.line([0, 5], [4, 1], { color: ORANGE, width: 3 }) + t.line([1, 6], [4, 3], { color: ORANGE, width: 3 });
  g += t.label([4, 6], "PQ", 26, 0) + t.label([4, 2], "BP", 26, 0) + t.label([4, 1], "XY", 26, 0) + t.label([4, 3], "XZ", 26, 0) + t.dots([[2, 3], [2.8, 4.2], [10 / 3, 5 / 3]], "#d33a2c") + t.label([2, 3], "ア", -20, -10) + t.label([2.8, 4.2], "イ", 0, -22) + t.label([10 / 3, 5 / 3], "ウ", 0, 22);
  g += t.line([2.6, f.c(2.6)], [2.6, f.b(2.6)], { color: "#d33a2c", width: 5 }) + t.line([11 / 3, f.a(11 / 3)], [11 / 3, f.d(11 / 3)], { color: "#d33a2c", width: 5 });
  await save("SK2025-3_MNの上の場所.png", 1080, 440, g + T(410, 40, "たて＝Mからの長さ（cm）、横＝時間", S) + words(790, 130, "黄色のたての長さが S") + words(790, 190, "赤い線＝S が1.5cm", RED));
}

// 灘 2013年 2日目 大問3
{
  const put = (t, l) => l.map(([x, y, s, n, c]) => t.face(rectP(x, y, s, s), { fill: c, opacity: 0.35, color: INK }) + t.label([x + s / 2, y + s / 2], n, 0, 0, { size: s < 3 ? 18 : 22 })).join("");
  const tile = (l, w, h) => { check("灘2013-3", l.reduce((s, v) => s + v[2] ** 2, 0), w * h); return l; };
  const t = flat(50, 350, 25), u = flat(520, 350, 8.4);
  const g = T(212, 34, "(1) 小さい正方形を1とすると") + put(t, tile([[0, 4, 7, "7", YELLOW], [7, 5, 6, "□＝6", ORANGE], [7, 4, 1, "1", GRAY], [0, 0, 4, "4", BLUE], [4, 0, 4, "4", BLUE], [8, 0, 5, "5", YELLOW]], 13, 11)) + T(212, 385, "たて11、横13", { ...S, ...RED });
  await save("ND2013-3_正方形の1辺.png", 1000, 410, g + T(660, 34, "(2) 小さい正方形を4とすると") + put(u, tile([[0, 16, 19, "19", YELLOW], [19, 20, 15, "15", ORANGE], [19, 16, 4, "4", GRAY], [23, 9, 11, "11", YELLOW], [16, 9, 7, "7", BLUE], [0, 0, 16, "16", BLUE], [16, 0, 9, "9", YELLOW], [25, 0, 9, "9", YELLOW]], 34, 35)) + T(660, 385, "たて35、横34", { ...S, ...RED }));
}

// 渋渋 2018年 大問1(6)
{
  let v = { P: go([0, 0], 60, 6), Q: [0, 0], R: [6, 0] };
  const t = flat(60, 400, 28);
  let g = "", sum = 0;
  const tri = () => t.face([v.P, v.Q, v.R], { fill: YELLOW, opacity: 0.18, color: GRAY, width: 1.5 });
  g += tri();
  [["R", 120], ["P", 30], ["Q", 120], ["R", 30], ["P", 120], ["Q", 30], ["R", 120]].forEach(([c, d]) => {
    if (c !== "P") { const p = Array.from({ length: 31 }, (_, k) => turn(v.P, v[c], (-d * k) / 30)); g += curve(t, p, { color: ORANGE, width: 5 }); sum += d; }
    const o = v[c];
    v = Object.fromEntries(Object.entries(v).map(([k, p]) => [k, turn(p, o, -d)]));
    if (d === 120) g += tri();
  });
  check("渋渋2018-1(6)", sum, 420);
  if (!Object.values(v).some((p) => dist(p, [0, 0]) < 1e-6)) throw new Error("渋渋2018-1(6)");
  g += t.face(rectP(0, 0, 12, 12), { color: INK, width: 3 }) + [["A", [0, 0], -16, 14], ["B", [12, 0], 16, 14], ["C", [12, 12], 16, -10], ["D", [0, 12], -16, -10]].map(([n, p, a, b]) => t.label(p, n, a, b)).join("");
  await save("SS2018-1-6_Pの動き.png", 830, 445, g + words(460, 130, "オレンジ＝点P が動いた線") + words(460, 180, "辺の上でころがる：120度") + words(460, 215, "角で向きを変える：30度") + words(460, 280, "120×3＋30×2＝420度", RED));
}

// 筑駒 2015年 大問4
{
  let g = "";
  [["(1)", 8, 4], ["(2)(ア)", 8, 2], ["(2)(イ)", 6.25, 3.75]].forEach(([n, bp, pq], i) => {
    const h = 5;
    const [A, D, P, Q] = [[9, h], [15, h], [bp, 0], [bp + pq, 0]];
    const R = cross(A, P, D, Q);
    const [s1, s2] = [area([A, [0, 0], P]), area([P, Q, R])];
    if (i !== 1) check("筑駒2015-4" + n, s1, s2); else check("筑駒2015-4(ア)", s2 / 20, 1 / 8);
    const t = flat(40 + i * 370, 175, 15.5);
    g += T(190 + i * 370, 34, n) + draw(t, { fills: [[[A, [0, 0], P], ORANGE, 0.45], [[P, Q, R], YELLOW, 0.6]], lines: [[[0, 0], [20, 0]], [[0, 0], A], [A, D], [D, [20, 0]], [A, R], [D, R]], names: { A, D, B: [[0, 0], -12, 16], C: [[20, 0], 12, 16], P: [P, -14, 16], Q: [Q, 16, 16], R: [R, 0, 22] }, labels: [[mid(A, D), "6", 0, -16], [[bp / 2, 0], `${bp}`, 0, 18], [mid(P, Q), `${pq}`, 0, -12, { size: 19 }]] });
  });
  await save("TK2015-4_3つの図.png", 1130, 365, g);
}

// 灘 2013年 2日目 大問4
{
  const [D, E, F, G, M] = [[0, 4], [0, 0], [6, 0], [6, 4], [3, 0]];
  const N = foot(E, D, M), H = [2 * N[0], 2 * N[1]];
  check("灘2013-4①", dist(E, H), 4.8); check("灘2013-4②", area([E, F, G, H]), 12.96);
  check("灘2013-4 H", H[0], 3.84); check("灘2013-4 H", H[1], 2.88); check("灘2013-4 DH", dist(D, H), 4); check("灘2013-4 MH", dist(M, H), 3);
  const t = flat(60, 330, 62);
  const g = draw(t, { fills: [[[D, E, M], ORANGE, 0.35, INK], [[D, H, M], ORANGE, 0.2, INK], [[D, E, F, G], "none", 1, INK]], lines: [[E, H, { color: "#d33a2c", width: 4 }]], dots: [N, H], names: { D, E, F, G, H: [H, 18, -10], M: [M, 0, 22] }, labels: [[mid(D, E), "4", -18, 0], [mid(E, M), "3", 0, 20], [mid(D, H), "4", 4, -18], [mid(M, H), "3", 18, 6], [mid(D, M), "5", -10, 26], [mid(E, N), "2.4", 6, -18]] }) + square(t, N, D, E) + curve(t, arc(D, 4, -90, 0), { color: GRAY }) + curve(t, arc(M, 3, 0, 180), { color: GRAY });
  await save("ND2013-4_折り返しの形.png", 960, 390, g + words(500, 110, "三角形DEM と 三角形DHM は") + words(500, 145, "DM で折ると重なる") + words(500, 205, "EH は DM と垂直で、") + words(500, 240, "まん中で交わる") + words(500, 300, "EH＝2.4×2＝4.8cm", RED));
}

// 聖光 2006年 大問6
{
  const [A, B, C, D, P, Q, R, SS, O, TT] = [[0, 6], [0, 0], [12, 0], [12, 10], [4, 14], [8, 2], [0, 2], [12, 2], [6, 8], [1, 8]];
  check("聖光2006-6(2)", area([P, A, Q, D]), 80); check("聖光2006-6(3)", area([A, O, TT]), 5); check("聖光2006-6", dist(cross(A, P, TT, O), TT), 0);
  const t = flat(60, 420, 25);
  const g = draw(t, { fills: [[[A, R, Q], ORANGE, 0.45, INK], [[Q, SS, D], ORANGE, 0.45, INK], [[A, O, TT], YELLOW, 0.8, INK], [[P, A, Q, D], "none", 1, INK]], lines: [[A, B], [B, C], [C, D], [A, D]], names: { A, B, C, D, P, Q: [Q, 0, 22], R, S: SS, O: [O, 12, 18], T: [TT, -18, -4] }, labels: [[mid(A, R), "4", -16, 0], [mid(R, Q), "8", 0, 18], [mid(Q, SS), "4", 0, 18], [mid(SS, D), "8", 18, 0], [mid(TT, O), "5", 0, -14]] });
  await save("SK2006-6_同じ三角形.png", 960, 470, g + words(460, 120, "オレンジの2つは、ぴったり同じ形") + words(460, 160, "RQ＝SD、AR＝QS") + words(460, 220, "RQ＋QS＝12") + words(460, 255, "RQ−QS＝SD−AR＝10−6＝4", RED));
}

// 灘 2017年 2日目 大問4
{
  const [A, B, C] = [[1.8, 2.4], [0, 0], [5, 0]];
  // 辺 pq の右（d＝1）か左（d＝−1）に正方形をかいたときの、p のとなりの点
  const sq = (p, q, d) => { const [x, y] = sub(q, p); return [p[0] + d * y, p[1] - d * x]; };
  const h = sq(A, B, 1), i = [B[0] + h[0] - A[0], B[1] + h[1] - A[1]];
  const g0 = sq(A, C, -1), f = [C[0] + g0[0] - A[0], C[1] + g0[1] - A[1]];
  const [d, e] = [[0, -5], [5, -5]];
  const j = [d[0] - (i[1] - d[1]), d[1] + (i[0] - d[0])], o = [i[0] + j[0] - d[0], i[1] + j[1] - d[1]];
  const k = [e[0] + (f[1] - e[1]), e[1] - (f[0] - e[0])], l = [f[0] + k[0] - e[0], f[1] + k[1] - e[1]];
  const v = sub(g0, h), n = [h[0] - v[1], h[1] + v[0]], m = [n[0] + v[0], n[1] + v[1]];
  check("灘2017-4(1)", area([d, e, f, g0, h, i]), 74); check("灘2017-4(2)", dist(j, k), 20); check("灘2017-4 LM", dist(l, m), 16); check("灘2017-4 NO", dist(n, o), 12); check("灘2017-4(3)", area([j, k, l, m, n, o]), 314);
  const t = flat(290, 300, 25);
  const R = [i[0], 0], Q = [f[0], 0];
  let g = draw(t, { fills: [[[A, B, C], YELLOW, 0.7, INK], [[i, B, d], ORANGE, 0.45], [[f, C, e], ORANGE, 0.45], [[A, h, g0], ORANGE, 0.45], [[d, e, k, j], BLUE, 0.3], ...[[B, d, e, C], [A, C, f, g0], [A, h, i, B], [i, o, j, d], [f, e, k, l], [h, n, m, g0]].map((p) => [p, "none", 1, INK])], lines: [[j, k], [l, m], [n, o]], dash: [[i, R], [R, B], [f, Q], [Q, C], [j, [j[0], -5]], [[j[0], -5], [k[0], -5]], [k, [k[0], -5]]], names: { A: [A, 2, 20], B: [B, 12, 14], C: [C, -10, 14], D: [d, 2, 22], E: [e, -2, 22], F: [f, 14, -14], G: [g0, 16, -4], H: [h, -16, -4], I: [i, -14, -12], J: j, K: k, L: l, M: m, N: n, O: o }, labels: [[mid(R, B), "2.4", 2, 14, { size: 18 }], [mid(i, R), "1.8", -18, 0, { size: 18 }], [mid(C, Q), "2.4", 0, 14, { size: 18 }], [mid(f, Q), "3.2", 18, 0, { size: 18 }], [mid([j[0], -5], d), "6.8", 0, -14, { size: 20 }], [mid(e, [k[0], -5]), "8.2", 0, -14, { size: 20 }]] });
  g += words(720, 180, "オレンジの3つは、三角形ABC と") + words(720, 215, "底辺も高さも同じ（6cm²）") + words(720, 285, "JK＝6.8＋5＋8.2＝20cm", RED) + words(720, 335, "青い台形は、3つとも30cm²");
  await save("ND2017-4_つけたした長さ.png", 1130, 540, g);
}

// 筑駒 2018年 大問3
{
  const h = Math.sqrt(28 * 28 - 49);
  const [A, B, C] = [[7, h], [0, 0], [14, 0]];
  const P = [10.5, (2.5 * h) / 7], D = [10.5, 0];
  const [F, E, G] = [foot(P, A, B), foot(P, A, C), [8, 0]];
  const at = (y) => [cross([0, y], [1, y], A, B), cross([0, y], [1, y], A, C)];
  const [H, K] = at(P[1]);
  check("筑駒2018-3 AF", dist(A, F), 16); check("筑駒2018-3 HF", dist(H, F), 2); check("筑駒2018-3(1)イ", dist(C, E), 10.25);
  const t = flat(60, 505, 15.5);
  let g = T(168, 34, "(1)") + draw(t, { fills: [[[H, B, G, P], BLUE, 0.25], [[P, G, [13, 0]], ORANGE, 0.5, INK], [[H, F, P], YELLOW, 0.8, INK], [[A, B, C], "none", 1, INK]], lines: [[H, K]], dash: [[P, D], [P, E]], names: { A, B, C, D: [D, 0, 20], E: [E, 18, -8], F: [F, -16, -8], G: [G, -4, 20], H: [H, -18, 4], K: [K, 18, 14], P: [P, -4, -20] }, labels: [[mid(A, F), "16", -20, 0], [mid(H, B), "10", -20, 0], [mid(P, G), "10", -14, 0], [mid(H, P), "8", 0, 16]] });
  const s = 50 / 3, k = (s * Math.sqrt(3)) / 2;
  const [a, b, c] = [[s / 2, k], [0, 0], [s, 0]];
  const f = mid(a, b, 7 / s), d = [8, 0], e = mid(c, a, 10 / s);
  const p = cross(d, [8, 1], f, turn(b, f, 90));
  if (dist(foot(p, a, c), e) > 1e-6) throw new Error("筑駒2018-3(2)");
  const cut = (q, u) => [q, [q[0] + u[0], q[1] + u[1]]];
  const dirs = [[1, 0], sub(a, b), sub(a, c)];
  const L = dirs.map((u) => cut(p, u));
  const [x1, x2] = [cross(...L[0], a, b), cross(...L[0], a, c)], [y1, y2] = [cross(...L[1], b, c), cross(...L[1], a, c)], [z1, z2] = [cross(...L[2], b, c), cross(...L[2], a, b)];
  const u = flat(430, 465, 24);
  g += T(630, 34, "(2)") + draw(u, { fills: [[[p, x1, z2], ORANGE, 0.45], [[p, y1, z1], ORANGE, 0.45], [[p, x2, y2], ORANGE, 0.45], [[a, b, c], "none", 1, INK]], lines: [[x1, x2, { width: 2 }], [y1, y2, { width: 2 }], [z1, z2, { width: 2 }]], dash: [[p, d], [p, e], [p, f]], names: { A: a, B: b, C: c, D: [d, 0, 20], E: [e, 18, -6], F: [f, -18, -6], P: [p, 16, 14] }, labels: [[mid(a, f), "7", -26, 0], [mid(b, d), "8", 0, 20], [mid(c, e), "10", 26, 0]] });
  await save("TK2018-3_平行な線.png", 900, 545, g);
}

// 聖光 2008年 大問3
{
  const r = (p) => turn(p, [0, 0], (-Math.atan2(3, 6) * 180) / Math.PI);
  const [A, B, C, D, F, G, P] = [[0, 3], [-4, -3], [2, 0], [0, -1], [-2, 0], [0, 1.5], [0, 0]].map(r);
  const E = cross(B, P, A, C);
  check("聖光2008-3(4)", area([A, B, C]), 12); check("聖光2008-3(3)", dist(F, G), 2.5);
  const t = flat(370, 250, 62);
  const g = draw(t, { fills: [[[A, F, P], YELLOW, 0.55], [[A, P, C], BLUE, 0.3], [[A, B, C], "none", 1, INK]], lines: [[A, D], [B, E], [C, F], [F, G]], names: { A, B, C, D, E, F: [F, -16, -10], G: [G, 18, 2], P: [P, 8, 22] }, labels: [[mid(P, F), "2", 0, 14], [mid(P, C), "2", 0, -14], [mid(P, G), "1.5", 24, 4], [mid(P, D), "1", 14, 4], [mid(F, G), "2.5", -12, -14], [mid(B, P), "5", -4, 18]] }) + square(t, P, G, F);
  await save("SK2008-3_直角の三角形.png", 1010, 460, g + words(610, 130, "FG は BP の半分で2.5cm") + words(610, 170, "PG は AP の半分で1.5cm") + words(610, 210, "PF＝2cm") + words(610, 270, "1.5：2：2.5＝3：4：5", RED) + words(610, 310, "→ P のところは直角", RED));
}

// 筑駒 2014年 大問2
{
  let g = "";
  const w = Math.sqrt(3);
  [["(1) 横3・高さ7", 3, 7, 1, 1.5], ["(2) 横5・高さ3", 5, 3, 1.25, 3], ["(3) 横5・高さ9", 5, 9, 1, 15 / 7]].forEach(([n, dx, dy, p, q], i) => {
    const sc = 24;
    const m = ([x, y]) => [x * w, -y];
    const t = flat([250, 640, 1030][i], i === 1 ? 205 : 125, sc);
    const l = []; const seen = new Set();
    for (let j = -1; j <= Math.ceil(dy / 3); j++) for (let c = -7; c <= 3; c++) { const x = 2 * c + (((j % 2) + 2) % 2), y = 3 * j; if (x < -dx - 1 || x > 1 || y + 4 > dy + 5 || y < -3) continue; const h = [[x, y], [x + 1, y + 1], [x + 1, y + 3], [x, y + 4], [x - 1, y + 3], [x - 1, y + 1]]; h.forEach((a, k) => { const b = h[(k + 1) % 6], key = [a, b].map(String).sort().join("|"); if (!seen.has(key)) { seen.add(key); l.push([m(a), m(b)]); } }); }
    const at = (x) => m([-x, (x * dy) / dx]);
    g += T([190, 545, 935][i], 30, n) + t.lines(l, { color: GRAY, width: 1.5 });
    for (let x = 0; x <= dx; x++) g += t.line(m([-x, -1.5]), m([-x, dy + 1.5]), { color: BLUE, width: 1.5, dash: true });
    g += t.line(m([0, 0]), at(dx), { color: "#d33a2c", width: 3.5 }) + t.dots([m([0, 0]), at(p), at(q), at(dx)]) + t.label(m([0, 0]), "A", 16, -8) + t.label(at(p), "P", -16, -8) + t.label(at(q), "Q", 18, 8) + t.label(at(dx), "B", -16, 8);
  });
  check("筑駒2014-2(2)", (30 * 1.25) / 5, 7.5);
  await save("TK2014-2_たての線で分ける.png", 1120, 415, g);
}

// 筑駒 2022年 大問3
{
  const t = flat(300, 275, 22);
  let g = T(220, 28, "図③を、A から見ると");
  [["ア", 9, 1], ["イ", 6, 2 / 3], ["エ", 3, 1 / 3], ["ウ", 0, 0]].forEach(([n, y, k]) => { g += t.line([-10, y], [6, y], { width: 2 }) + t.label([-10, y], n, -20, 0) + (k ? t.line([-9 * k, y], [-9 * k + 9 * k, y], { color: "#d33a2c", width: 6 }) + t.label([6, y], ["1", "2/3", "1/3"][(9 - y) / 3] + "m", 40, 0) : ""); });
  g += t.line([0, 0], [-9, 9], { dash: true }) + t.line([0, 0], [0, 9], { dash: true }) + t.dots([[0, 0], [-9, 9]]) + t.label([0, 0], "A", 0, 22) + t.label([-9, 9], "P", 0, -20) + T(220, 340, "赤＝1秒に動く長さ（図は大きくかいた）", S);
  const X = 560, u = 72;
  const bar = (y, s, l, c, n) => `<rect x="${X + s * u}" y="${y}" width="${l * u}" height="36" fill="${c}" fill-opacity="0.55" stroke="${INK}" stroke-width="2"/>` + T(X + (s + l / 2) * u, y + 18, n, { size: 20 });
  g += words(X, 28, "もっとも短い：全部が重なる") + bar(55, 0, 3.75, ORANGE, "イの壁 3 3/4秒") + bar(96, 0.8, 15 / 7, BLUE, "エの壁") + words(X, 180, "もっとも長い：すき間なく続く") + bar(207, 0, 15 / 7, BLUE, "2 1/7秒") + bar(207, 15 / 7, 3.75, ORANGE, "イの壁 3 3/4秒") + words(X, 285, "3 3/4＋2 1/7＝5 25/28秒", RED);
  await save("TK2022-3_かくれる時間.png", 1050, 350, g);
}

// 灘 2020年 2日目 大問4
{
  const [A, B, C] = [[3, 3 * Math.sqrt(3)], [0, 0], [6, 0]];
  // 輪が通る ⇔ 通り道までのいちばん近いきょり ≦6≦ いちばん遠いきょり
  const seg = (p, a, b) => { const k = Math.min(1, Math.max(0, dot(sub(p, a), sub(b, a)) / 36)); return dist(p, mid(a, b, k)); };
  const pass = (ps) => { const n = 0.02; let s = 0; for (let x = -7 + n / 2; x < 13; x += n) for (let y = -7 + n / 2; y < 13; y += n) { const lo = Math.min(...ps.slice(1).map((q, i) => seg([x, y], ps[i], q))), hi = Math.max(...ps.map((q) => dist([x, y], q))); if (lo <= 6 && hi >= 6) s += n * n; } return s; };
  const [s1, s2] = [pass([B, C]), pass([B, A, C])];
  if (Math.abs(s1 - 140.86) > 0.3 || Math.abs(s2 - 209.72) > 0.3) throw new Error(`灘2020-4 ${s1} ${s2}`);
  const t = flat(150, 320, 17), u = flat(560, 320, 17);
  let g = T(200, 34, "(1)") + draw(t, { fills: [[[...arc(B, 6, 90, 270), ...arc(C, 6, -90, 90)], ORANGE, 0.5, INK], [[...arc(B, 6, -60, 60), ...arc(C, 6, 120, 240)], "#fff", 1, INK], [[A, B, C], "none", 1, INK]], names: { A: [A, 0, 14], B: [B, -14, 0], C: [C, 14, 0] }, dash: [[[0, 6], [0, -6]], [[6, 6], [6, -6]]] }) + T(200, 460, "白＝ずっと輪の中", S);
  const b1 = arc(B, 6, 150, 300), a1 = arc(A, 6, 30, 150), c1 = arc(C, 6, -120, 30);
  const gap = [[0, -6], [6, -6], ...arc(C, 6, -90, -120).slice(1), ...arc(B, 6, -60, -90)];
  if (Math.abs(area(gap) - 1.57) > 0.02) throw new Error("灘2020-4 すき間");
  g += T(610, 34, "(2)") + draw(u, { fills: [[[...b1, ...c1, ...a1], ORANGE, 0.5, INK], [[...arc(A, 6, 240, 300), ...arc(B, 6, 0, 60), ...arc(C, 6, 120, 180)], "#fff", 1, INK], [gap, BLUE, 0.8, INK], [[A, B, C], "none", 1, INK]], dash: [[B, [0, -6]], [C, [6, -6]], [B, go(B, 150, 6)], [A, go(A, 150, 6)], [A, go(A, 30, 6)], [C, go(C, 30, 6)]], names: { A: [A, 0, -16], B: [B, -14, 0], C: [C, 14, 0] } }) + T(610, 460, "白＝3つの円の全部に入る", S);
  await save("ND2020-4_輪が通るところ.png", 1130, 490, g + words(800, 150, "青いすき間は、通らない") + words(800, 185, "（中心が BC の上を", S) + words(800, 215, "　通らないから）", S) + words(800, 275, "全体−青−白", RED));
}

// 聖光 2012年 大問4
{
  const O = [0, 0];
  const [A, B, C, D, E] = [[0, 10], [10, 0], go(O, 60, 10), go(O, 30, 10), [0, 5]];
  const X = cross(E, D, O, C);
  const F = mid(A, C, 10 / dist(A, C)), G = cross(F, D, O, B);
  check("聖光2012-4(3)", Math.round(deg(G, B, D) * 1e6) / 1e6, 67.5);
  let g = "";
  const q = (x) => { const t = flat(x, 320, 25); return [t, curve(t, arc(O, 10, 0, 90)) + t.line(O, A) + t.line(O, B)]; };
  const [t1, b1] = q(50);
  g += T(175, 34, "(2)") + draw(t1, { fills: [[[O, E, X], ORANGE, 0.6, INK], [[X, D, ...arc(O, 10, 30, 60)], BLUE, 0.45, INK], [[O, X, D], YELLOW, 0.5, INK]], names: { A: [A, -14, -6], B: [B, 10, 18], C, D: [D, 18, 0], E: [E, -16, 0], O: [O, -12, 16] }, labels: [[[1.1, 3.4], "い"], [[6.6, 6.6], "う"]] }) + b1;
  const [t2, b2] = q(430);
  g += T(555, 34, "(3)") + b2 + draw(t2, { fills: [[[A, D, F], YELLOW, 0.55, INK], [[O, A, D], BLUE, 0.2, INK]], lines: [[F, G], [O, D]], names: { A: [A, -14, -6], B: [B, 12, 18], C: [C, 6, -20], D: [D, 20, 4], F: [F, 18, 0], G: [G, 0, 20], O: [O, -12, 16] } }) + angle(t2, A, O, D, "60", { px: 34, far: 54, size: 20 }) + angle(t2, A, D, F, "15", { px: 80, far: 104, size: 20 });
  await save("SK2012-4_くらべる図.png", 1130, 370, g + words(740, 110, "(2) 黄色を両方にたす") + words(740, 145, "→ 三角形EOD と", S) + words(740, 175, "　 おうぎ形COD をくらべる", S) + words(740, 235, "(3) AD＝AF＝10cm") + words(740, 270, "三角形ADF は二等辺三角形", RED));
}

// 筑駒 2016年 大問3
{
  let g = "";
  [30, 150].forEach((s, i) => {
    const O = [0, 0];
    const t = flat(170 + i * 330, 190, 120);
    const [P, Q, R] = [go(O, s), go(O, 90 + 2 * s), go(O, -3 * s)];
    check("筑駒2016-3 " + s, dist(P, Q), dist(Q, R));
    g += T(170 + i * 330, 34, `${s}秒後`) + curve(t, arc(O, 1)) + draw(t, { fills: [[[P, Q, R], YELLOW, 0.55, INK]], dash: [[O, [1, 0]]], names: { P, Q, R, A: [[1, 0], 18, 0] }, dots: [P, Q, R] });
  });
  await save("TK2016-3_正三角形.png", 1050, 350, g + words(690, 130, "P：30度 → 150度") + words(690, 170, "Q：150度 → 390度（30度）") + words(690, 210, "R：反対まわりに90度 → 450度") + words(690, 270, "となりとの開きが120度ずつ", RED));
}

// 渋渋 2024年 大問4
{
  let g = "";
  [["(2) 3 1/8分後", 3.125, "AQ＝PA"], ["(3) 3 4/7分後", 25 / 7, "QP＝PA"]].forEach(([n, m, c], i) => {
    const O = [0, 0], t = flat(170 + i * 350, 205, 115);
    const [A, P, Q] = [go(O, 90), go(O, 90 + 72 * m), go(O, 90 + 43.2 * m)];
    if (i) check("渋渋2024-4", dist(Q, P), dist(P, A)); else check("渋渋2024-4", dist(A, Q), dist(P, A));
    g += T(170 + i * 350, 34, n) + curve(t, arc(O, 1)) + draw(t, { fills: [[[A, P, Q], YELLOW, 0.55, INK]], names: { A, P, Q }, dots: [A, P, Q] }) + T(170 + i * 350, 350, c, RED);
  });
  await save("SS2024-4_二等辺三角形.png", 1070, 380, g + words(690, 110, "弧の角度（□分後）") + words(690, 155, "A→Q：43.2×□") + words(690, 195, "Q→P：28.8×□") + words(690, 235, "P→A：360−72×□") + words(690, 295, "2つが同じ → 二等辺三角形", RED));
}

// 灘 2007年 2日目 大問5
{
  const [A, B, C, D, E] = [[0, 15], [-8, 0], [-8, -8], [8, -8], [8, 0]];
  const a = (Math.atan2(15, 8) * 180) / Math.PI;
  const outline = [A, B, ...arc([0, -8], 8, 180, 360), E];
  const outer = [...arc(A, 2, 90 - a, 90 + a).map((p) => p), ...arc(B, 2, 90 + a, 180), ...arc([0, -8], 10, 180, 360), ...arc(E, 2, 0, 90 - a)];
  const t = flat(230, 330, 15);
  const [y1, y2] = [15 - 17 / 4, -0.5];
  check("灘2007-5(2)", (y1 - y2) * 6, 67.5);
  const g = draw(t, { fills: [[outer, ORANGE, 0.45, INK], [outline, "#fff", 1, INK], [outline, BLUE, 0.3, INK], [[[0, y1], [-6, y2], [6, y2]], YELLOW, 0.95, INK], [rectP(-6, -8, 12, 7.5), YELLOW, 0.95, INK], [[...arc([0, -8], 6, 180, 360)], YELLOW, 0.95, INK]], dash: [[B, E], [C, D]], names: { A: [A, 0, 4], B: [B, -44, 0], C: [C, -44, 0], D: [D, 44, 0], E: [E, 44, 0] }, labels: [[[0, 3.6], "①"], [[0, -4.3], "②"], [[0, -0.5], "12cm", 0, -14, { size: 19 }]] });
  await save("ND2007-5_通るところ.png", 980, 660, g + words(500, 190, "オレンジ＝外側（はば2cm）") + words(500, 240, "青＝内側で、円が通る") + words(500, 290, "黄色＝円が通らない") + words(500, 360, "かどのおうぎ形3つは", S) + words(500, 392, "合わせると半円1つ分", { ...S, ...RED }));
}

// 筑駒 2013年 大問2
{
  let g = "";
  const go4 = (d, c) => { d %= 8; for (let i = 0; i < 4; i++) { const [p, q] = [c[i], c[(i + 1) % 4]], l = dist(p, q); if (d <= l + 1e-9) return mid(p, q, d / l); d -= l; } };
  const [A, B, C, D] = [[0, 1], [0, 0], [3, 0], [3, 1]];
  [["1 3/8分後", 11], ["1 23/40分後", 12.6], ["2 19/40分後", 19.8], ["2 31/40分後", 22.2]].forEach(([n, d], i) => {
    const t = flat(65 + (i % 2) * 460, 155 + Math.floor(i / 2) * 190, 105);
    const [P, Q] = [go4(d, [A, D, C, B]), go4((d * 5) / 3, [A, B, C, D])];
    check("筑駒2013-2 " + n, area([A, P, Q]), 1.5);
    g += T(222 + (i % 2) * 460, 22 + Math.floor(i / 2) * 190, n) + draw(t, { fills: [[[A, P, Q], YELLOW, 0.6, INK], [[A, B, C, D], "none", 1, INK]], names: { A: [A, -16, -4], B: [B, -16, 6], C: [C, 16, 6], D: [D, 16, -10], P: [P, near(P, D) ? 34 : 0, near(P, D) ? 8 : P[1] ? -16 : 18], Q: [Q, near(Q, B) ? -38 : near(Q, D) ? 34 : 0, near(Q, B) ? 0 : near(Q, D) ? 8 : 18] }, dots: [P, Q] });
  });
  await save("TK2013-2_半分になる時.png", 930, 380, g);
}

// 聖光 2009年 大問4
{
  const A = [0, 0], B = go(A, 240, 5), C = go(B, 300, 3), D = go(C, 0, 3), E = go(D, 60, 4), F = go(E, 120, 4);
  const u = (Math.sqrt(3) / 4);
  check("聖光2009-4(1)", area([A, B, C, D, E, F]) / u, 71); check("聖光2009-4 AF", dist(A, F), 2);
  const [X, Y] = [cross(A, D, C, F), cross(A, D, B, E)];
  check("聖光2009-4(3)", dist(A, X) / dist(A, D), 18 / 45); check("聖光2009-4(3)", dist(A, Y) / dist(A, D), 25 / 45);
  const [T1, L, R] = [go(A, 60, 2), go(B, 240, 3), go(D, 0, 4)];
  const hex = [A, B, C, D, E, F];
  let g = "";
  const t1 = flat(180, 150, 32);
  g += T(210, 34, "(1)") + draw(t1, { fills: [[[A, F, T1], ORANGE, 0.45, INK], [[B, L, C], ORANGE, 0.45, INK], [[D, R, E], ORANGE, 0.45, INK], [hex, YELLOW, 0.4, INK]], names: { A: [A, -16, 0], B: [B, -16, 0], C: [C, 0, 20], D: [D, 0, 20], E: [E, 16, 0], F: [F, 16, 0] }, labels: [[mid(A, F, 0.5), "2", 0, -14], [mid(B, C), "3", -14, 4], [mid(D, E), "4", 14, 4], [mid(A, B), "5", 16, 4]] });
  const P = [0.5, 0], Q = go(B, 300, 0.5), Rr = go(E, 240, 1.5);
  check("聖光2009-4(2)", dist(P, Q), dist(P, Rr)); check("聖光2009-4(2)", dist(P, Q), dist(Q, Rr));
  const t2 = flat(510, 150, 32);
  g += T(540, 34, "(2)") + draw(t2, { fills: [[[A, B, Q, P], ORANGE, 0.45], [[P, F, E, Rr], BLUE, 0.3], [[P, Q, Rr], YELLOW, 0.4, INK], [hex, "none", 1, INK]], names: { A: [A, -8, -16], B: [B, -16, 0], E: [E, 16, 0], F: [F, 12, -14], P: [P, 0, -18], Q: [Q, -18, 8], R: [Rr, 18, 8] } });
  const t3 = flat(840, 150, 32);
  g += T(870, 34, "(3)") + draw(t3, { fills: [[[A, F, X], ORANGE, 0.5], [[C, D, X], ORANGE, 0.5], [hex, "none", 1, INK]], lines: [[A, D], [C, F], [B, E, { color: BLUE, width: 3 }]], names: { A: [A, -12, -12], B: [B, -16, 0], C: [C, 0, 20], D: [D, 0, 20], E: [E, 16, 0], F: [F, 12, -12], X: [X, 20, -6], Y: [Y, 16, 16] } });
  await save("SK2009-4_正三角形にもどす.png", 1060, 440, g);
}

// 渋渋 2011年 大問3
{
  const t0 = (x, w, h) => { const t = flat(x, 60 + h * 28, 28); let s = ""; for (let i = 0; i <= w; i++) for (let j = 0; j <= h; j++) s += `<circle cx="${x + i * 28}" cy="${60 + j * 28}" r="2.5" fill="${GRAY}"/>`; return [t, s]; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const edge = (p) => p.flatMap((a, i) => { const v = sub(p[(i + 1) % p.length], a), k = gcd(...v); return Array.from({ length: k }, (_, j) => mid(a, p[(i + 1) % p.length], j / k)); });
  const on = (p) => { const e = edge(p); return [e, area(p) - e.length / 2 + 1]; };
  let g = "";
  const f1 = [[5, 9], [1, 5], [9, 1]], [e1, n1] = on(f1);
  check("渋渋2011-3(1)", e1.length, 12); check("渋渋2011-3(1)", n1, 19);
  const [t1, s1] = t0(30, 10, 10);
  const inn = []; for (let x = 0; x <= 10; x++) for (let y = 0; y <= 10; y++) if (!e1.some((p) => near(p, [x, y])) && clip([[x - 0.01, y - 0.01], [x + 0.01, y - 0.01], [x + 0.01, y + 0.01], [x - 0.01, y + 0.01]], f1).length > 2) inn.push([x, y]);
  check("渋渋2011-3(1)内", inn.length, 19);
  g += T(170, 30, "(1)") + s1 + draw(t1, { fills: [[f1, YELLOW, 0.3, INK]], names: { A: f1[0], B: f1[1], C: f1[2] } }) + t1.dots(e1) + t1.dots(inn, BLUE);
  const f2 = [[5, 11], [1, 7], [3, 1], [7, 3]];
  check("渋渋2011-3(2)", area(f2), 34); check("渋渋2011-3(3)", on(f2)[0].length, 10);
  const [t2, s2] = t0(370, 10, 12);
  g += T(510, 30, "(2)") + s2 + draw(t2, { fills: [[rectP(1, 1, 6, 10), ORANGE, 0.25, ORANGE], [f2, "#fff", 1, INK], [f2, YELLOW, 0.4, INK]], names: { A: [f2[0], 0, -16], B: [f2[1], -16, 0], C: [f2[2], 0, 18], D: [f2[3], 16, 0] }, labels: [[[2, 10.2], "8", 0, 0], [[6.6, 9.2], "8", 0, 0], [[1.6, 2.6], "6", 0, 0], [[6, 1.6], "4", 0, 0]] }) + s2.replace(/2\.5/g, "1.5");
  const [a, b, c, e] = [[3, 8], [1, 7], [4, 1], [6, 8]], d = [7, 3];
  check("渋渋2011-3(4)", area([a, b, c, e]), 18); check("渋渋2011-3(4)", area([a, b, c, d, e]), 26.5);
  const [t3, s3] = t0(710, 8, 8);
  g += T(740, 30, "(4)") + s3 + draw(t3, { fills: [[[a, b, c, e], YELLOW, 0.4, INK], [[c, d, e], ORANGE, 0.5, INK]], names: { A: [a, 0, -16], B: b, C: [c, 0, 18], D: [d, 16, 6], E: [e, 0, -16] }, labels: [[[3.4, 5.6], "18"], [[5.7, 4], "8.5"]] });
  await save("SS2011-3_点の図.png", 980, 430, g);
}

// 筑駒 2020年 大問4
{
  const [A, B, C, D] = [[0, 0], [2, 0], [2, 1], [0, 1]];
  const P = [5 / 6, 1 / 4], R = [1 / 2, 1 / 4], Q = [0, 1 / 4];
  check("筑駒2020-4(2)", area([D, R, A, P]) || area([D, R, A]), 1 / 6);
  const t = flat(50, 250, 200), u = flat(560, 250, 200);
  const v = [area([P, A, B]), area([P, D, A]), area([P, B, C]), area([P, C, D])];
  v.slice(1).forEach((x, i) => check("筑駒2020-4 差", x - v[i], 1 / 6));
  const g = T(250, 28, "(2) 小さい順に ア・イ・ウ・エ") + draw(t, { fills: [[[D, R, A, P], ORANGE, 0.55, INK], [[A, B, C, D], "none", 1, INK]], lines: [[P, A], [P, B], [P, C], [P, D], [Q, P]], names: { A, B, C, D, P: [P, 4, -20], Q: [Q, -18, 0], R: [R, -4, 16] }, labels: [[[1.1, 0.1], "ア 1/4"], [[0.17, 0.4], "イ 5/12", 0, 0, { size: 19 }], [[1.6, 0.45], "ウ 7/12"], [[1, 0.75], "エ 3/4"]] })
    + T(760, 28, "(3) 点P がいるところ") + draw(u, { fills: [[[A, B, C, D], "none", 1, INK]], dash: [[[0, 0.5], [2, 0.5]], [[1, 0], [1, 1]], [A, C], [B, D]], lines: [[[2 / 3, 0], [1, 0.5], { color: "#d33a2c", width: 5 }], [[4 / 3, 0], [1, 0.5], { color: "#d33a2c", width: 5 }]], names: { A, B, C, D }, labels: [[[1 / 3, 0], "2/3m", 0, 22], [[5 / 3, 0], "2/3m", 0, 22]] });
  for (const h of [0.1, 0.25, 0.4]) { const x = mid([2 / 3, 0], [1, 0.5], h * 2)[0]; const w = [h, x / 2, 1 - x / 2, 1 - h]; check("筑駒2020-4(3)", w[1] - w[0], w[2] - w[1]); check("筑駒2020-4(3)", w[2] - w[1], w[3] - w[2]); }
  await save("TK2020-4_点Pの場所.png", 1010, 300, g);
}

// 聖光 2017年 大問3
{
  const pts = [0, 1, 2, 3].map((k) => k / 3);
  const res = { 0.667: [], 0.5: [] };
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) for (let c = 0; c < 4; c++) for (let d = c + 1; d < 4; d++) { const X = cross([pts[a], 1], [pts[d], 0], [pts[b], 1], [pts[c], 0]); for (const [k, v] of [[0.667, 2 / 3], [0.5, 0.5]]) if (Math.abs(X[1] - v) < 1e-9 && !res[k].some((p) => near(p, X))) res[k].push(X); }
  check("聖光2017-3ア", res[0.667].length, 6); check("聖光2017-3イ", res[0.5].length, 5);
  let g = "";
  const pan = (x, n, f) => { const t = flat(x, 270, 200); g += T(x + 100, 34, n) + draw(t, { fills: [[rectP(0, 0, 1, 1), "none", 1, INK]], names: { A: [0, 1], B: [0, 0], C: [1, 0], D: [1, 1] }, ...f }); };
  pan(60, "(2)", { fills: [[rectP(0, 0, 1, 1), "none", 1, INK], [[[2 / 3, 1], [1, 1], [0.75, 0.75]], ORANGE, 0.6, INK], [[[0, 0], [1, 0], [0.75, 0.75]], YELLOW, 0.5, INK]], dash: [[[0.75, 0.75], [0.75, 0]]], labels: [[[5 / 6, 1], "1/3", 0, -16, { size: 19 }], [[0.75, 0.35], "3/4", -20, 0]], names: { A: [0, 1], B: [0, 0], C: [1, 0], D: [1, 1], Q: [[2 / 3, 1], -4, -18], X: [[0.75, 0.75], -18, 6], H: [[0.75, 0], 0, 20] } });
  pan(400, "(ア) 6個", { dash: [[[0, 2 / 3], [1, 2 / 3]]], dots: res[0.667] });
  pan(740, "(イ) 5個", { dash: [[[0, 0.5], [1, 0.5]]], dots: res[0.5] });
  await save("SK2017-3_交わる点.png", 1000, 320, g);
}

// 筑駒 2019年 大問4
{
  const A = [0, 0], B = go(A, -105, 5), C = go(A, -75, 5);
  const A1 = turn(A, C, -60);
  const bc = 2.6, B0 = go(C, 180, bc), Bp = go(C, 150, bc);
  if (Math.abs(dist(B, C) - bc) > 0.02) throw new Error("筑駒2019-4");
  const s = (25 * 3.14) / 6 + (bc * bc * 3.14) / 12 + 6.25 - 1.69;
  check("筑駒2019-4(3)", Math.round(s * 1e4) / 1e4, 19.4122);
  const t = flat(200, 200, 30), u = flat(470, 190, 50);
  const B2 = go(A, 45, 5);
  let g = T(200, 24, "(1) 円周の上を進む") + curve(t, arc(A, 5)) + draw(t, { fills: [[[A, B, C], YELLOW, 0.5, INK], [[A, C, A1], ORANGE, 0.35, INK], [[A, A1, B2], BLUE, 0.3, INK]], names: { B: [B, -8, 20], C: [C, 8, 20], A: [A1, 18, 0], "B ": [B2, 16, -10] }, labels: [[go(A, -90, 3.4), "30"], [go(A, -45, 3), "60"], [go(A, 15, 3), "60"]] }) + T(200, 410, "30＋60＋60＝150度", RED);
  g += T(640, 24, "(3) 三角形が通ったところ") + draw(u, { fills: [[[C, ...arc(C, 5, 45, 105)], ORANGE, 0.45, INK], [[C, ...arc(C, bc, 150, 180)], BLUE, 0.4, INK], [[A, Bp, C], YELLOW, 0.6, INK]], names: { A: [A, 0, -18], C: [C, 0, 20], B: [B0, -18, 6], "B′": [Bp, -22, -6] }, labels: [[go(C, 75, 3), "60度・5cm"], [go(C, 165, 1.7), "30度", 0, 0, { size: 19 }]] });
  await save("TK2019-4_通ったところ.png", 1010, 470, g + words(740, 90, "オレンジ＋青＋黄色", RED) + words(740, 125, "黄色＝三角形ABC −", S) + words(740, 155, "　　　三角形CBB′", S));
}

// 渋渋 2008年 大問5
{
  const [A, B, C, P, E, F, G, I, J] = [[18, 24], [0, 0], [50, 0], [30, 0], [6, -12], [30, -30], [30, 20], [15, 0], [30, 15]];
  const H = cross(A, C, G, E);
  check("渋渋2008-5(3)", area([H, I, P, J]), 144); check("渋渋2008-5", area([G, H, J]), 6);
  const t = flat(50, 240, 7.6);
  const g = draw(t, { fills: [[[H, I, P, J], YELLOW, 0.55], [[G, H, J], ORANGE, 0.7, INK], [[J, P, C], BLUE, 0.3, INK], [[A, B, C], "none", 1, INK], [[E, F, G], "none", 1, INK]], names: { A, B, C, E, F, G, H: [H, -18, 0], I: [I, -10, -16], J: [J, 18, -8], P: [P, 14, 16] }, labels: [[mid(I, P), "15", 0, 16], [mid(P, C), "20", 0, 16], [mid(P, J), "15", -18, 0], [mid(G, J), "5", 14, 0]] });
  await save("SS2008-5_同じ形.png", 940, 500, g + words(500, 110, "角G＝角C だから、どれも") + words(500, 145, "3：4：5の三角形") + words(500, 205, "三角形GIP＝15×20÷2＝150") + words(500, 245, "三角形GHJ＝3×4÷2＝6") + words(500, 305, "150−6＝144cm²", RED));
}

// 聖光 2011年 大問3
{
  const [A, B, C, D] = [[0, 6], [0, 0], [6, 0], [6, 6]];
  let g = "";
  const sq = [[A, B, C, D], "none", 1, INK];
  const t1 = flat(40, 210, 18), [p1, p2] = [go(C, 45, 6), go(C, 225, 6)];
  g += T(120, 34, "(2)") + draw(t1, { fills: [[[B, D, p1], YELLOW, 0.4], [[B, D, p2], ORANGE, 0.35], sq], lines: [[B, D]], dash: [[p2, p1]], names: { A, B: [B, -14, 6], C: [C, 14, 12], D, P: p1, "P′": [p2, 0, 20] }, dots: [p1, p2] });
  [[67.5, "(3) ○＝67.5度"], [105, "(3) ○＝105度"]].forEach(([a, n], i) => {
    const t = flat(370 + i * 370, 230, 22), P = go(C, 90 - a, 6);
    const y = deg(B, C, P);
    check("聖光2011-3", deg(D, C, P) / y, 5);
    g += T(470 + i * 370, 34, n) + draw(t, { fills: [[[D, C, P], YELLOW, 0.5, INK], [[B, C, P], ORANGE, 0.45, INK], sq], names: { A, B, C: [C, i ? -10 : 8, 22], D, P } }) + angle(t, C, D, P, "○", { px: 22, far: 40 }) + T(500 + i * 370, 310, ["角CBP＝11.25度", "角CBP＝7.5度"][i], RED);
  });
  await save("SK2011-3_二等辺三角形.png", 1090, 345, g);
}

// 筑駒 2025年 大問3
{
  const V = [[0, 0]]; for (let k = 0; k < 11; k++) V.push(go(V.at(-1), 30 * k, 6));
  const t = flat(195, 485, 19);
  let g = "";
  const lens = [];
  for (let k = 0; k < 12; k += 3) {
    const d = 30 * k, a = go(V[k], d + 60, 6), [p, q, r] = [V[(k + 1) % 12], V[(k + 2) % 12], V[(k + 3) % 12]];
    g += t.face([V[k], p, a], { fill: BLUE, opacity: 0.35, color: INK });
    g += t.face([p, ...arc(p, 6, d + 30, d + 120)], { fill: ORANGE, opacity: 0.35, color: "none" }) + t.face([r, ...arc(r, 6, d + 150, d + 240)], { fill: ORANGE, opacity: 0.35, color: "none" });
    const l = [...arc(p, 6, d + 30, d + 60), ...arc(r, 6, d + 210, d + 240)];
    lens.push([p, q, r, l, d]);
    g += t.face(l, { fill: YELLOW, opacity: 1, color: "none" });
    g += t.lines(arc(p, 6, d + 30, d + 120).slice(1).map((x, i) => [arc(p, 6, d + 30, d + 120)[i], x]), { color: "#d33a2c", width: 3 }) + t.lines(arc(r, 6, d + 150, d + 240).slice(1).map((x, i) => [arc(r, 6, d + 150, d + 240)[i], x]), { color: "#d33a2c", width: 3 });
  }
  g += t.face(V, { color: INK, width: 2.5 });
  const [p, q, r] = lens[0], x = [p[0] + r[0] - q[0], p[1] + r[1] - q[1]];
  check("筑駒2025-3", dist(p, x), 6); check("筑駒2025-3", Math.round(deg(p, q, x) * 1e6) / 1e6, 30);
  check("筑駒2025-3(2)イ", Math.round((28.26 * 8 + 15.6 * 4 - 0.84 * 8) * 100) / 100, 281.76);
  const u = flat(640, 330, 28);
  const m = (v) => sub(v, p);
  g += T(760, 34, "レンズの形を大きく") + draw(u, { fills: [[[m(p), ...arc([0, 0], 6, 30, 60)], ORANGE, 0.25], [[m(r), ...arc(m(r), 6, 210, 240)], ORANGE, 0.25], [[...arc([0, 0], 6, 30, 60), ...arc(m(r), 6, 210, 240)], YELLOW, 0.9, INK], [[p, q, r, x].map(m), "none", 1, INK]], labels: [[[2.6, 1.5], "6cm", 10, 18, { size: 20 }]] }) + angle(u, m(p), m(q), m(x), "30", { px: 46, far: 70 });
  await save("TK2025-3_Aの動いた線.png", 1130, 540, g + words(620, 390, "黄色（レンズ）＝0.84cm²", RED) + words(620, 430, "赤い線＝点A が動いたあと", S) + words(620, 465, "オレンジ＝おうぎ形8つ、青＝正三角形4つ", S));
}

// 聖光 2022年 大問5
{
  const m = ([x, y]) => [x * 2.2, y];
  const t = flat(90, 290, 25);
  let g = "";
  for (let i = 0; i <= 18; i++) g += t.line(m([i, 0]), m([i, 9]), { color: GRAY, width: i % 3 ? 0.6 : 1.4 }) + (i % 3 ? "" : t.label(m([i, 0]), `${i}`, 0, 20, { size: 20 }));
  for (let j = 0; j <= 9; j++) g += t.line(m([0, j]), m([18, j]), { color: GRAY, width: j % 3 ? 0.6 : 1.4 }) + (j % 3 ? "" : t.label(m([0, j]), `${j}`, -18, 0, { size: 20 }));
  const fa = [[0, 0], [3, 0], [6, 9], [9, 0], [18, 9]], fb = [[0, 9], [9, 0], [12, 9], [15, 0], [18, 0]];
  const at = (f, x) => { const i = f.findIndex((p, k) => k && x <= p[0]); return mid(f[i - 1], f[i], (x - f[i - 1][0]) / (f[i][0] - f[i - 1][0]))[1]; };
  for (let s = 0; s <= 18; s += 0.5) { const [r, q] = [s, s <= 9 ? 18 - 2 * s : 2 * s - 18], q2 = s <= 9 ? 2 * s : 36 - 2 * s; check("聖光2022-5ア", at(fa, s), Math.max(0, 9 - Math.abs(r - q))); check("聖光2022-5イ", at(fb, s), Math.max(0, 9 - Math.abs(r - q2))); }
  check("聖光2022-5エ", at(fa, 4.5), at(fb, 4.5)); check("聖光2022-5エ", at(fa, 13.5), at(fb, 13.5)); check("聖光2022-5ウ", at(fa, 5) * at(fb, 5), 24);
  g += curve(t, fa.map(m), { color: ORANGE, width: 5 }) + curve(t, fb.map(m), { color: BLUE, width: 5 }) + t.dots([m([4.5, 4.5]), m([13.5, 4.5])], "#d33a2c") + t.label(m([4.5, 4.5]), "4.5秒", -42, 8, RED) + t.label(m([13.5, 4.5]), "13.5秒", 50, 10, RED);
  await save("SK2022-5_2つのグラフ.png", 1140, 340, T(590, 30, "たて：重なりの長さ（cm）、横：時間（秒）", S) + g);
}

// 早大学院 2012年 大問3
{
  const O = [0, 0], w = 9 * Math.sqrt(3), h = 3 * Math.sqrt(3);
  const out = [], inn = [], star = [];
  for (let k = 0; k < 6; k++) {
    const d = 90 - 60 * k, tip = go(O, d, w), n = go(O, d - 30, 9), n0 = go(O, d + 30, 9);
    star.push(tip, n);
    out.push(...arc(tip, 9, d - 90, d + 90).reverse());
    // 小さい正三角形：へこみのとなり（辺の上6cm）を中心に60度、とがりを中心に120度
    const [e0, e] = [mid(n0, tip, 2 / 3), mid(n, tip, 2 / 3)];
    inn.push(...arc(e0, 6, d + 90, d + 30).map((p) => p), ...arc(tip, h, d + 60, d - 60), ...arc(e, 6, d - 30, d - 90));
  }
  if (Math.abs(area(out) - area(star) - 1184.22) > 1.5) throw new Error("早大学院2012-3 外 " + (area(out) - area(star)));
  if (Math.abs(area(inn) - area(star) - 676.69) > 1.5) throw new Error("早大学院2012-3 内 " + (area(inn) - area(star)));
  const t = flat(280, 285, 10.5);
  const tip = go(O, 90, w), n = go(O, 60, 9);
  const g = draw(t, { fills: [[out, YELLOW, 0.65, INK], [inn, "#fff", 1, INK], [inn, BLUE, 0.25, INK], [star, "#fff", 1, INK], [star, GRAY, 0.2, INK]], dash: [[tip, go(tip, 0, 9)], [tip, go(tip, 180, 9)], [n, go(O, 60, 18)]], labels: [[go(tip, 0, 5), "9", 0, -14]] });
  await save("WG2012-3_通ったところ.png", 1080, 570, g + words(600, 150, "黄色＝図形Q") + words(600, 200, "外側の線：半径9cmの半円が6つ") + words(600, 250, "内側の線（青いところのふち）") + words(600, 285, "　半径6cm・60度の弧が12本", S) + words(600, 315, "　半径5.2cm・120度の弧が6本", S) + words(600, 375, "Q＝（黄＋青）−青", RED));
}

// 聖光 2023年 大問2
{
  const [A, B, C] = [[6, 8], [0, 0], [12, 0]];
  const P = (s) => mid(B, A, s / 10), Q = (s) => mid(C, A, s / 10), R = (s) => [12 - 1.2 * s, 0];
  const X = cross(P(5), Q(5), P(8), R(8)), Y = cross(P(5), R(5), P(8), R(8)), Z = cross(P(5), R(5), Q(8), R(8));
  check("聖光2023-2①", area([P(5), X, Y]), 0.36); check("聖光2023-2②", dist(Y, Z), 1);
  const t = flat(50, 370, 40);
  const g = draw(t, { fills: [[[P(5), X, Y], YELLOW, 0.9, INK], [[P(8), P(5), Y], ORANGE, 0.45, INK], [[Y, R(8), Z], ORANGE, 0.45, INK], [[A, B, C], "none", 1, INK]], lines: [[P(5), Q(5)], [P(5), R(5)], [P(8), R(8)], [Q(8), R(8)]], names: { A, B, C, P5: [P(5), -26, 0], Q5: [Q(5), 26, 0], R5: [R(5), 0, 22], P8: [P(8), -26, 0], Q8: [Q(8), 26, 0], R8: [R(8), 0, 22], X: [X, 12, -16], Y: [Y, 18, -4], Z: [Z, 18, 4] }, labels: [[mid(P(8), P(5)), "3", -14, -8, { size: 20 }], [mid(R(8), Z), "3", 14, 10, { size: 20 }]] });
  await save("SK2023-2_5秒後と8秒後.png", 1010, 420, g + words(590, 130, "オレンジの2つは同じ形で、") + words(590, 165, "P8P5＝R8Z＝3cm") + words(590, 225, "→ P5Y＝YZ＝1cm", RED));
}

// 筑駒 2024年 大問3
{
  const O = [0, 0], V = [90, 150, 210, 270, 330, 30].map((d) => go(O, d, 12));
  const [A, B, C, , , F] = V;
  const G = mid(O, A), H = mid(O, C);
  const at = (s) => mid(V[Math.floor(s / 12) % 6], V[(Math.floor(s / 12) + 1) % 6], (s % 12) / 12);
  const s0 = area([A, G, F]);
  const root = (f) => { const r = []; for (let s = 0; s < 72; s += 0.5) if (Math.abs(f(s)) < 1e-9) r.push(s); return r.join(); };
  const sg = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
  check("筑駒2024-3(1)", root((s) => sg(at(s), G, H)) === "27,69" ? 1 : 0, 1);
  check("筑駒2024-3(2)", root((s) => sg(at(s), G, H) - s0) === "6,18,33,63" ? 1 : 0, 1);
  check("筑駒2024-3(3)", root((s) => sg(at(s), G, H) - sg(at(s), B, H)) === "6,21,30,51" ? 1 : 0, 1);
  let g = "";
  const pan = (i, n, o) => { const t = flat(170 + i * 370, 245, 12.5); g += T(170 + i * 370, 28, n) + draw(t, { names: { A, B, C, D: V[3], E: V[4], F, G: [G, 14, -10], H: [H, -4, -18] }, ...o, fills: [[V, "none", 1, INK], ...(o.fills ?? [])] }) + ["", (t, l) => l.map((s) => t.label(at(s), `${s}`, 0, 0, RED)).join("")][1](t, o.at); };
  pan(0, "(1) 直線GH の上", { at: [27, 69], lines: [[at(27), at(69), { color: BLUE, width: 3 }]], dash: [[A, C]] });
  const par = (s1, s2) => [at(s1), at(s2)];
  pan(1, "(2) GH から6cm", { at: [6, 18, 33, 63], lines: [[at(27), at(69), { color: BLUE, width: 3 }]], dash: [par(6, 18), par(33, 63)], fills: [[[A, G, F], ORANGE, 0.4, INK]] });
  const M = mid(G, B);
  pan(2, "(3) H を通る2本の線", { at: [6, 21, 30, 51], lines: [[at(6), at(30), { color: BLUE, width: 3 }], [at(21), at(51), { color: ORANGE, width: 3 }]], dash: [[G, B]], dots: [M, H] });
  await save("TK2024-3_点Pの場所.png", 1090, 440, g);
}

// 渋渋 2018年 大問4
{
  let g = "";
  const [A, B, C, D] = [[0, 10], [0, 0], [10, 0], [10, 10]];
  [[20 / 3, "6 2/3秒後", (P, Q) => [P, B, C, Q], "四角形PBCQ"], [50 / 9, "5 5/9秒後", (P, Q) => [A, P, C, Q], "四角形APCQ"], [70 / 9, "7 7/9秒後", (P, Q) => [P, B, Q, D], "四角形PBQD"]].forEach(([s, n, f, c], i) => {
    const [P, Q] = [[0, 10 - s], [10, 2 * s - 10]];
    check("渋渋2018-4", area(f(P, Q)), 100 / 3);
    const t = flat(60 + i * 330, 280, 20);
    g += T(160 + i * 330, 28, n) + draw(t, { fills: [[f(P, Q), YELLOW, 0.6, INK], [[A, B, C, D], "none", 1, INK]], names: { A, B, C, D, P: [P, -18, 0], Q: [Q, 18, 0] }, dots: [P, Q] }) + T(160 + i * 330, 330, c, S);
  });
  await save("SS2018-4_3つの四角形.png", 980, 355, g);
}

// 聖光 2013年 大問4
{
  const [A, B, C, D] = [[1.2, 2.2], [0, 0], [3, 0], [4.2, 2.2]];
  const [E, F, I, P] = [[1, 0], mid(C, D), mid(A, D, 2 / 3), [7.2, 2.2]];
  const G = cross(B, F, D, E), H = cross(G, [G[0] + 1, G[1]], C, D), J = cross(B, F, C, I), K = cross(G, H, C, I);
  check("聖光2013-4(1)", dist(G, H) / dist(E, C), 3 / 4); check("聖光2013-4(2)", dist(G, J) / dist(J, F), 5 / 2); check("聖光2013-4(3)", dist(G, K) / dist(K, H), 5);
  check("聖光2013-4(4)", area([J, G, K]) / area([A, B, C, D]), 25 / 672);
  const t = flat(50, 330, 125);
  const g = draw(t, { fills: [[[B, E, G], ORANGE, 0.35], [[G, D, P], ORANGE, 0.35], [[J, G, K], YELLOW, 1, INK], [[A, B, C, D], "none", 1, INK]], lines: [[D, E], [G, H], [C, I], [B, F]], dash: [[F, P], [D, P]], names: { A, B, C, D, E: [E, 0, 20], F: [F, 14, 14], G: [G, -8, -18], H: [H, 18, 6], I: [I, 0, -18], J: [J, 14, -14], K: [K, 0, 18], P }, labels: [[mid(B, E), "1", 0, 18], [mid(E, C), "2", 0, 18], [mid(A, I), "2", 0, -16], [mid(I, D), "1", 0, -16], [mid(D, P), "3", 0, -16]] });
  await save("SK2013-4_のばした図.png", 1000, 390, g);
}

// 筑駒 2023年 大問3
{
  const [a, i] = [(Math.atan2(3, 4) * 180) / Math.PI, (Math.atan2(7, 24) * 180) / Math.PI];
  let g = "";
  { const [A, B, C] = [[0, 0], [30, 0], go([0, 0], a + i, 25)], H = foot(A, B, C); check("筑駒2023-3(1)", dist(B, C), 25);
    const t = flat(40, 330, 10); g += T(190, 34, "(1)") + draw(t, { fills: [[[A, H, C], BLUE, 0.3, INK], [[A, B, H], YELLOW, 0.5, INK]], names: { A, B, C, H: [H, 16, -8] }, labels: [[mid(A, B), "30", 0, 18], [mid(A, H), "24", 8, 14], [mid(B, H), "18", 16, -6], [mid(H, C), "7", 14, -6], [mid(A, C), "25", -18, -6]] }) + square(t, H, A, B) + angle(t, A, B, H, "あ", { px: 34, far: 54, size: 20 }) + angle(t, A, H, C, "い", { px: 50, far: 70, size: 20 }); }
  { const [D, E] = [[0, 0], [30, 0]], F = go(E, 180 - a - i, 11), H = foot(D, E, F); check("筑駒2023-3(2)", dist(D, H), 24); check("筑駒2023-3(2)", Math.round(deg(D, E, F) * 1e6) / 1e6, Math.round((a - i) * 1e6) / 1e6);
    const t = flat(425, 330, 10); g += T(560, 34, "(2)") + draw(t, { fills: [[[D, F, H], BLUE, 0.3, INK], [[D, E, F], YELLOW, 0.5, INK]], names: { D, E, F: [F, 16, -4], H: [H, 14, -10] }, labels: [[mid(D, E), "30", 0, 18], [mid(D, H), "24", -14, -10], [mid(F, H), "7", 14, -4], [mid(E, F), "11", 16, -4]] }) + square(t, H, D, E); }
  { const [G, H, I] = [[0, 0], [975, 0], [448, 336]]; check("筑駒2023-3(3)", dist(G, I), 560); check("筑駒2023-3(3)", dist(H, I), 625);
    const t = flat(805, 330, 0.33); g += T(945, 34, "(3)") + draw(t, { fills: [[[G, [448, 0], I], YELLOW, 0.5, INK], [[H, [448, 0], I], BLUE, 0.3, INK]], names: { G, H, I }, labels: [[mid(G, I), "560", -20, -12], [mid(I, H), "625", 20, -12], [[224, 0], "448", 0, 18], [[711, 0], "527", 0, 18], [[448, 150], "336", 24, 0, { size: 20 }]] }); }
  await save("TK2023-3_垂線を引く.png", 1165, 385, g);
}

/** 線分が通ったところの面積（細かいマスをぬって数える。ふちの分だけ多く出るので、マスを半分にしたときとの差で直す）。segs：[始点, 終点] の列、inside：数える点だけ true */
const swept = (segs, inside = () => true, n = 0.06) => 2 * painted(segs, inside, n / 2) - painted(segs, inside, n);
const painted = (segs, inside, n) => { const s = new Set(); for (const [a, b] of segs) { const m = Math.ceil((dist(a, b) / n) * 1.5); for (let i = 0; i <= m; i++) { const [x, y] = mid(a, b, i / m); s.add(Math.floor(x / n) * 1e5 + Math.floor(y / n)); } } let c = 0; for (const v of s) { const x = Math.round(v / 1e5), y = v - x * 1e5; if (inside([(x + 0.5) * n, (y + 0.5) * n])) c++; } return c * n * n; };
const about = (name, got, want, e) => { if (Math.abs(got - want) > e) throw new Error(`${name}：${got}（答えは ${want}）`); };
const inPoly = (poly) => (p) => poly.every((a, i) => { const b = poly[(i + 1) % poly.length]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0; });

// 筑駒 2011年 大問4
{
  const h = Math.sqrt(3) / 2;
  let g = "";
  const run = (n) => {
    const tri = [[0, 0], [n, 0], [n / 2, n * h]];
    const on = (p) => tri.some((a, i) => { const b = tri[(i + 1) % 3]; return Math.abs(dist(a, p) + dist(p, b) - n) < 1e-6; });
    let [P, Q] = [[0.5, h], [1, 0]]; const s = P; let sum = 0; const arcs = [];
    for (let k = 0; k < 500; k++) { const c = k % 2 ? P : Q, m = k % 2 ? Q : P; let d = 60; while (!on(turn(m, c, -d))) d += 60; const p = Array.from({ length: d / 3 + 1 }, (_, i) => turn(m, c, -3 * i)); if (k % 2) Q = p.at(-1); else { P = p.at(-1); sum += d; arcs.push([p, d]); if (near(P, s)) break; } }
    return [sum, arcs, tri];
  };
  [[3, "(1) 1辺3cm", 1], [4, "(2) 1辺4cm", 3.5]].forEach(([n, t0, w], i) => {
    const [sum, arcs, tri] = run(n);
    check("筑駒2011-4 " + n, sum / 360, w);
    const t = flat([60, 440][i], 330, 72);
    g += T([168, 584][i], 28, t0) + draw(t, { fills: [[tri, "none", 1, INK]], names: { A: [tri[2], 0, -16], B: tri[0], C: tri[1] }, dash: [[[0.5, h], [1, 0]]] });
    for (const [p, d] of arcs) g += curve(t, p, { color: d === 180 ? "#d33a2c" : ORANGE, width: 4 });
    g += t.dots([[0.5, h]], INK) + t.label([0.5, h], "P", -16, -6) + t.label([1, 0], "Q", 0, 20);
  });
  const [big] = run(10); check("筑駒2011-4 きまり", big, (240 + 180 * (10 / 2 - 2 + (10 - 2) / 2)) * 3);
  await save("TK2011-4_Pの動き.png", 1080, 375, g + words(790, 130, "オレンジ＝120度の弧") + words(790, 170, "赤＝180度の弧（半円）") + words(790, 230, "(1) 120×3＝360度", RED) + words(790, 270, "(2) 120×6＋180×3", RED) + words(790, 305, "　　＝1260度", RED));
}

// 聖光 2019年 大問3
{
  const [A, B, C, D, E, F] = [120, 180, 240, 300, 0, 60].map((d) => go([0, 0], d, 2));
  const hex = [A, B, C, D, E, F], X = mid(A, D, 2 / 3), all = area(hex);
  const Q1 = mid(D, E, 0.5);
  check("聖光2019-3(2)", (area([A, B, X]) + area([D, Q1, X])) / all, 5 / 18);
  const [P, Q] = [mid(B, C), mid(D, E, 0.75)], Y = cross(P, Q, B, D);
  check("聖光2019-3(3)", area([C, D, Q, P]) / all, 13 / 48); check("聖光2019-3(4)", dist(B, Y) / dist(Y, D), 7 / 9);
  const t = flat(200, 222, 72), u = flat(610, 222, 72);
  const p5 = mid(A, B, 0.5), q5 = mid(D, E, 0.25);
  const g = T(200, 28, "(2) 1秒間に通るところ") + draw(t, { fills: [[[A, B, X], ORANGE, 0.5, INK], [[D, Q1, X], ORANGE, 0.5, INK], [hex, "none", 1, INK]], lines: [[A, D], [p5, q5, { color: "#d33a2c", width: 3 }]], names: { A, B, C, D, E, F, X: [X, -14, 16], P: [p5, -18, -4], Q: [q5, 16, 10] }, dots: [X, p5, q5] })
    + T(610, 28, "(3)(4) 1.5秒後") + draw(u, { fills: [[[P, D, C], ORANGE, 0.45], [[P, D, Q], YELLOW, 0.55], [hex, "none", 1, INK]], lines: [[P, Q], [B, D], [P, D]], names: { A, B, C, D, E, F, P: [P, -16, 8], Q: [Q, 18, 8], Y: [Y, 0, -18] }, dots: [P, Q, Y] }) + words(810, 130, "オレンジ：三角形CDP") + words(810, 170, "黄色：三角形PDQ") + words(810, 230, "正六角形を6とすると", S) + words(810, 265, "1/2＋9/8＝13/8", RED);
  await save("SK2019-3_2つの時こく.png", 1100, 395, g);
}

// 聖光 2021年 大問4
{
  const path = [[0, 0]];
  const mv = [[4, 0], [0, 3], [-3, -4]];
  for (let i = 0; i < 9; i++) path.push([path.at(-1)[0] + mv[i % 3][0], path.at(-1)[1] + mv[i % 3][1]]);
  const [, B, C1, A1, , C2, A2] = path;
  const D = cross(B, C1, C2, A2);
  check("聖光2021-4(2)", dist(B, D), 2 / 3);
  const f = foot(D, C1, A1); check("聖光2021-4(3)", dist(D, f), 1.4);
  const t = flat(60, 220, 58);
  let g = curve(t, path, { width: 2.5 });
  g += t.line(D, f, { color: "#d33a2c", width: 4 }) + square(t, f, D, C1) + t.dots([D, ...path.slice(0, 8)], INK) + Object.entries({ A: [path[0], -16, 0], B: [B, -12, 16], C1: [C1, 0, -18], A1: [A1, -20, 8], B1: [path[4], 20, 8], C2: [C2, 0, -18], A2: [A2, -20, 8], D: [D, 16, -4] }).map(([n, [p, a, b]]) => t.label(p, n, a, b, { size: 22 })).join("");
  await save("SK2021-4_Qの動き.png", 960, 460, g + words(480, 90, "1周するごとに、三角形が") + words(480, 125, "右へ1cm・下へ1cm ずれる") + words(480, 185, "赤い線＝平行な2本の間", RED) + words(480, 225, "4/5＋3/5＝1 2/5cm", RED));
}

// 聖光 2020年 大問5
{
  const [A, B, C, D, E, F] = [120, 180, 240, 300, 0, 60].map((d) => go([0, 0], d, 1)), hex = [A, B, C, D, E, F], all = area(hex);
  const P = mid(A, C, 1 / 3);
  const w = hex.map((a, i) => (area([P, a, hex[(i + 1) % 6]]) / all) * 18);
  [1, 2, 4, 5, 4, 2].forEach((v, i) => check("聖光2020-5(1)", w[i], v));
  for (let k = 0; k < 60; k++) { const q = mid(hex[k % 6], hex[(k + 1) % 6], (k * 0.37) % 1).map((v) => v / 2); check("聖光2020-5(3)", Math.max(...hex.map((a, i) => area([q, a, hex[(i + 1) % 6]]))) / all, 1 / 4); }
  const t = flat(200, 225, 145), u = flat(610, 225, 145);
  const m = (i, s) => { const c = [P, hex[i], hex[(i + 1) % 6]].reduce((a, p) => [a[0] + p[0] / 3, a[1] + p[1] / 3], [0, 0]); return [c, s, 0, 0, { size: 19 }]; };
  const g = T(200, 28, "(1) 18こに分けた何こ分か") + draw(t, { fills: [[[P, A, B], ORANGE, 0.5], [[P, D, E], ORANGE, 0.5], [[P, B, C], BLUE, 0.3], [[P, E, F], BLUE, 0.3], [hex, "none", 1, INK]], lines: [...hex.map((p) => [P, p, { width: 2 }]), [A, C, { color: "#d33a2c", width: 2 }]], names: { A, B, C, D, E, F, P: [P, 14, -12] }, labels: ["1", "2", "4", "5", "4", "2"].map((s, i) => m(i, s)) })
    + T(610, 28, "(3) 点P がいるところ") + draw(u, { fills: [[hex, "none", 1, INK]], dash: hex.map((p) => [[0, 0], p]), names: { A, B, C, D, E, F } }) + u.face(hex.map((p) => p.map((v) => v / 2)), { color: "#d33a2c", width: 5 });
  await save("SK2020-5_6つの三角形.png", 820, 400, g);
}

// 灘 2022年 2日目 大問4
{
  const [A, B, C, D, E] = [[0, 0], [5, 5], [5, 10], [-5, 10], [-5, 5]], pen5 = [A, B, C, D, E];
  const trace = (x, n) => { const r = [A]; let p = A, v = [x, 10], last = -1; for (let k = 0; k < n; k++) { let best = null; pen5.forEach((a, i) => { if (i === last || (k === 0 && (i === 0 || i === 4))) return; const b = pen5[(i + 1) % 5], q = cross(p, [p[0] + v[0], p[1] + v[1]], a, b); if (dot(sub(q, p), v) < 1e-9 || dist(a, q) + dist(q, b) > dist(a, b) + 1e-6) return; if (!best || dist(p, q) < dist(p, best[0])) best = [q, i, sub(b, a)]; }); const [q, i, u] = best; r.push(q); const k2 = (2 * dot(v, u)) / dot(u, u); v = [k2 * u[0] - v[0], k2 * u[1] - v[1]]; p = q; last = i; } return r; };
  const r1 = trace(-2, 3), r2 = trace(-5 / 3, 4), r3 = trace(20 / 7, 4);
  check("灘2022-4(1)", dist(r1.at(-1), B), 0); check("灘2022-4(2)", dist(r2.at(-1), C), 0); check("灘2022-4(2)", dist(r3.at(-1), C), 0);
  let g = "";
  const t = flat(130, 490, 17);
  const refl = ([x, y]) => [x, 20 - y], b2 = [-5, 25];
  const Er = refl(E);
  const Qr = cross(A, b2, refl(A), Er); // 折り返した図の中のQ
  g += T(130, 28, "(1) まっすぐにのばす") + draw(t, { fills: [[pen5, YELLOW, 0.3, INK], [pen5.map(refl), BLUE, 0.15, GRAY]], lines: [[A, b2, { color: "#d33a2c", width: 4 }]], names: { A, B, C, D, E, "B′": [b2, -20, 0], P: [r1[1], 16, -12] }, dots: [r1[1], b2, Qr] });
  [["(1) CP＝7cm", r1], ["(2) CR＝6 2/3cm", r2], ["(2) CR＝2 1/7cm", r3]].forEach(([n, r], i) => { const u = flat(390 + i * 285, 390, 20); g += T(390 + i * 285, 120, n) + draw(u, { fills: [[pen5, YELLOW, 0.3, INK]], names: { A, B, C, D, E, [i ? "R" : "P"]: [r[1], 0, -16], ...(i ? {} : { Q: [r[2], -14, 12] }) } }) + curve(u, r, { color: "#d33a2c", width: 3.5 }); });
  await save("ND2022-4_光の道.png", 1100, 525, g);
}

// 渋渋 2013年 大問3
{
  const O = [0, 0];
  const t = flat(200, 215, 6), u = flat(650, 215, 6);
  const [r, b] = [go(O, 50, 18), go(O, -10, 18)];
  check("渋渋2013-3(1)", dist(r, b), 18);
  let g = T(200, 28, "(1) 2秒後にぶつかる") + draw(t, { fills: [[arc(O, 9), "none", 1, INK], [arc([0, 18], 9), "none", 1, GRAY], [arc([0, -18], 9), "none", 1, GRAY], [arc(r, 9), ORANGE, 0.5, INK], [arc(b, 9), BLUE, 0.4, INK]], dash: [[O, [0, 18]], [O, [0, -18]], [O, r], [O, b], [r, b]], labels: [[r, "赤", 10, -12], [b, "青", 12, 10], [O, "白", -16, 0]] }) + angle(t, O, b, r, "60", { px: 26, far: 46, size: 20 });
  const [s, e] = [go(O, 50, 18), go(O, 130, 18)];
  g += T(650, 28, "(3) 赤が通ったところ") + draw(u, { fills: [[[...arc(O, 27, 50, 130), ...arc(O, 9, 50, 130).reverse()], YELLOW, 0.6, INK], [arc(s, 9, -130, 50), ORANGE, 0.5, INK], [arc(e, 9, 130, 310), ORANGE, 0.5, INK], [arc(O, 9), "none", 1, INK]], dash: [[O, go(O, 50, 27)], [O, go(O, 130, 27)]], labels: [[go(O, 90, 18), "80度"], [mid(O, go(O, 50, 9)), "9", 12, 6, { size: 18 }]] });
  await save("SS2013-3_赤の円板.png", 1090, 410, g + words(850, 130, "赤は 右へ40度") + words(850, 165, "→ もどって左へ40度") + words(850, 200, "→ また右へ40度") + words(850, 260, "オレンジ2つで円1つ", RED));
}

// 早実 2021年 大問5
{
  const w = [[2, 0], [3, 1], [4, 0], [6, 2], [7, 1], [9, 3]];
  const half = w.slice(1).reduce((s, [y, v], i) => s + ((v + w[i][1]) * (y - w[i][0])) / 2, 0);
  check("早実2021-5②", (3 * 20) / (half * 2), 60 / 17);
  const t = flat(50, 335, 32);
  let g = "";
  for (let i = 0; i <= 12; i++) g += t.line([i, 0], [i, 9], { color: GRAY, width: 0.7 });
  for (let i = 0; i <= 9; i++) g += t.line([0, i], [12, i], { color: GRAY, width: 0.7 });
  const p = ([y, v], s) => [6 + s * v, 9 - y];
  g += t.face([...w.map((q) => p(q, 1)), ...w.map((q) => p(q, -1)).reverse()], { fill: YELLOW, opacity: 0.75, color: INK });
  for (const y of [3, 4, 6, 7]) g += t.line([0, 9 - y], [12, 9 - y], { color: BLUE, width: 2, dash: true });
  g += t.line([6, 0], [6, 9], { dash: true }) + t.face(rectP(0, 0, 12, 9), { color: INK }) + t.label([6, 7], "P", 16, -10) + t.label([6, 9], "E", 0, -16) + t.label([6, 0], "F", 0, 20);
  // 横から見た折り方（たての位置）
  const u = flat(600, 235, 40);
  const zz = [[0, 5], [0.7, 2], [1.4, 3], [2.1, 1], [2.8, 2], [3.5, 0]];
  g += curve(u, zz, { color: BLUE, width: 4 }) + [3, 1, 2, 1, 2].map((v, i) => u.label(mid(zz[i], zz[i + 1]), `${v}`, 14, -6, { size: 20 })).join("") + T(670, 285, "横から見た折り方", S) + T(670, 315, "3−1＋2−1＋2＝5cm", { ...S, ...RED });
  await save("WJ2021-5_広げた形.png", 1130, 375, g + words(820, 80, "はば（片側）を書くと", S) + words(820, 120, "2cmのところ：0") + words(820, 155, "3cmのところ：1") + words(820, 190, "4cmのところ：0") + words(820, 225, "6cmのところ：2") + words(820, 260, "7cmのところ：1") + words(820, 295, "9cmのところ：3"));
}

// 灘 2023年 2日目 大問4
{
  const O = [0, 0], hex = [0, 60, 120, 180, 240, 300].map((d) => go(O, d, 6)), h = 3 * Math.sqrt(3);
  let g = "";
  [["(1) BC：55.92cm²", [0, 0], [-3, h], 55.92], ["(2) CE：71.52cm²", [-3, h], [-3, -h], 71.52], ["(3) DF：32.76cm²", [6, 0], [3, h], 32.76]].forEach(([n, a, b, w], i) => {
    const sg = Array.from({ length: 3601 }, (_, k) => { const v = go(O, k / 10, 6); return [[a[0] + v[0], a[1] + v[1]], [b[0] + v[0], b[1] + v[1]]]; });
    about("灘2023-4 " + n, swept(sg, inPoly(hex)), w, 0.6);
    const t = flat(180 + i * 350, 190, 21);
    let f = "";
    for (let k = 0; k < 3600; k += 20) { const [p, q] = [sg[k], sg[k + 20]]; const c = clip([p[0], p[1], q[1], q[0]], hex); if (c.length > 2 && area(c) > 1e-6) f += t.face(c, { fill: "#f9b98c", color: "#f9b98c", width: 1.5 }); }
    g += T(180 + i * 350, 28, n) + f;
    // 線のはしがえがく円のうち、正六角形の中のところ
    for (const c of [a, b]) { const l = arc(c, 6).map((p) => p); g += t.lines(l.slice(1).map((p, k) => [l[k], p]).filter(([p, q]) => inPoly(hex)(mid(p, q))), { color: BLUE, width: 2.5 }); }
    g += t.face(hex, { color: INK, width: 3 }) + t.dots([O]) + t.label(O, "A", 14, -12) + hex.slice(0, 3).map((p, k) => t.line(p, hex[k + 3], { color: GRAY, width: 1, dash: true })).join("");
  });
  await save("ND2023-4_線が通るところ.png", 1060, 380, g + T(530, 350, "青い線＝線のはしの点がえがく円", S));
}

// 聖光 2016年 大問5
{
  const be = (Math.atan2(24, 7) * 180) / Math.PI;
  const [A, B, C, M] = [[0, 24], [-7, 0], [7, 0], [0, 0]], tr = [A, B, C];
  let g = "";
  const r1 = tr.map((p) => turn(p, M, -be)), o1 = clip(tr, r1);
  check("聖光2016-5(1)ア", area(o1), 47.04);
  const t1 = flat(110, 290, 10);
  g += T(180, 28, "(1)(ア)") + draw(t1, { fills: [[o1, YELLOW, 0.8, INK], [tr, "none", 1, GRAY], [r1, "none", 1, INK]], names: { M: [M, -14, 14], A: [r1[0], 14, -10], B: [r1[1], -14, -10], C: r1[2] }, labels: [[mid(M, C), "7", 0, 14, { size: 19 }], [mid(M, r1[1]), "7", -12, 0, { size: 19 }]] });
  const P = mid(A, B), r2 = tr.map((p) => turn(p, P, -be)), Q = cross(r2[0], r2[1], A, C), R = cross(r2[0], r2[2], A, C);
  check("聖光2016-5(1)イ", dist(Q, R), 3 + 2 / 25); check("聖光2016-5(1)イ", dist(Q, r2[0]), 5.5);
  const t2 = flat(550, 300, 10);
  g += T(560, 28, "(1)(イ)") + draw(t2, { fills: [[[r2[0], Q, R], YELLOW, 0.8, INK], [tr, "none", 1, GRAY], [r2, "none", 1, INK]], names: { P: [P, -6, -16], Q: [Q, 8, -16], R: [R, 12, 14], A: [r2[0], 16, 0], B: [r2[1], -16, 0], C: r2[2] }, labels: [[mid(P, Q), "7", 0, 14, { size: 19 }], [mid(Q, r2[0]), "5.5", 6, -14, { size: 19 }]] });
  const [E, F, D, s] = [[0, 0], [4, 0], [2, Math.sqrt(5)], [3, 0]], ga = (Math.acos(2 / 3) * 180) / Math.PI;
  const td = [E, F, D], r3 = td.map((p) => turn(p, s, -ga)), o3 = clip(td, r3);
  check("聖光2016-5(2)", area(o3) / area(td), 31 / 72);
  const t3 = flat(800, 250, 62);
  g += T(930, 28, "(2)") + draw(t3, { fills: [[o3, YELLOW, 0.8, INK], [td, "none", 1, INK], [r3, "none", 1, GRAY]], names: { D, E, F: [F, 18, 4], S: [s, -6, 20] }, dots: [s] });
  await save("SK2016-5_重なり.png", 1130, 395, g);
}

// 渋渋 2019年 大問4
{
  const [A, B, C] = [[-2, 0], [2, 0], [0, 0]];
  const sec = [[A, ...arc(A, 2, 0, 270)], [B, ...arc(B, 2, -90, 180)]];
  const has = (p) => { const f = (c, bad) => { const [x, y] = sub(p, c); return x * x + y * y <= 4 && !bad(x, y); }; return f(A, (x, y) => x > 0 && y < 0) || f(B, (x, y) => x < 0 && y < 0); };
  let g = "";
  [["(2) A を中心に90度", A, 47.1], ["(3) C を中心に90度", C, 41.68]].forEach(([n, c, w], i) => {
    let s = 0; const e = 0.05;
    for (let x = -7; x < 7; x += e) for (let y = -7; y < 7; y += e) { for (let d = 0; d <= 90; d += 1) if (has(turn([x, y], c, d))) { s += e * e; break; } }
    about("渋渋2019-4 " + n, s, w, 0.5);
    const t = flat([230, 640][i], [190, 200][i], 36);
    g += T([210, 640][i], 28, n);
    for (let d = 0; d <= 90; d += 1.5) for (const p of sec) g += t.face(p.map((q) => turn(q, c, -d)), { fill: "#fae07a", color: "#fae07a", width: 1 });
    g += sec.map((p) => t.face(p, { color: INK, width: 2.5 })).join("") + sec.map((p) => t.face(p.map((q) => turn(q, c, -90)), { color: "#d33a2c", width: 2.5 })).join("");
    g += t.dots([c]) + t.label(c, i ? "C" : "A", -14, -12);
  });
  await save("SS2019-4_通ったところ.png", 1060, 440, g + words(840, 130, "黒＝はじめ") + words(840, 170, "赤＝終わり", RED) + words(840, 210, "黄色＝通ったところ"));
}

// 聖光 2015年 大問4
{
  const sq = [[-3, 6], [-3, 3], [0, 3], [0, 6]]; // P,Q,R,S
  const big = rectP(0, 0, 6, 6);
  const sweep = (l, c, a, b) => Array.from({ length: a * 4 + 1 }, (_, k) => [turn(l[b[0]], c, k / 4), turn(l[b[1]], c, k / 4)]);
  let g = "";
  const R = sq[2];
  const paint = (t, s, col) => { let f = ""; for (let k = 0; k + 4 < s.length + 3; k += 4) { const [p, q] = [s[k], s[Math.min(k + 4, s.length - 1)]]; f += t.face([p[0], q[0], mid(q[0], q[1]), mid(p[0], p[1])], { fill: col, color: col, width: 1.2 }) + t.face([mid(p[0], p[1]), mid(q[0], q[1]), q[1], p[1]], { fill: col, color: col, width: 1.2 }); } return f; };
  const s1 = sweep(sq, R, 90, [0, 2]), s2 = sweep(sq, R, 90, [1, 3]);
  about("聖光2015-4(1)", swept(s1), 14.13, 0.1); about("聖光2015-4(2)", swept(s2), 6.0975, 0.1);
  [["(1) PR が通るところ", s1], ["(2) QS が通るところ", s2]].forEach(([n, s], i) => { const t = flat([190, 500][i], 280, 32); g += T([160, 470][i], 28, n) + paint(t, s, "#f9d95c") + t.face(rectP(0, 0, 3.2, 6), { color: INK, width: 2 }) + t.dots([R]) + t.label(R, "R", 14, 0) + t.label([0, 6], i ? "S" : "A", 12, -14) + t.label([0, 0], "B", 12, 18) + (i ? t.lines([[R, go(R, 135, 3 / Math.SQRT2)], [R, go(R, 225, 3 / Math.SQRT2)]], { dash: true, width: 2 }) + t.label([-3, 3], "Q", -16, 0) : t.label([-3, 6], "P", -14, -8)); });
  // 1周
  let l = sq, all = [];
  [[2, 90], [1, 180], [0, 90], [3, 180], [2, 90], [1, 180], [0, 90], [3, 180]].forEach(([i, a]) => { const c = l[i]; const s = sweep(l, c, a, [1, 3]); all.push([s, a]); l = l.map((p) => turn(p, c, a)); });
  sq.forEach((p, i) => check("聖光2015-4 1周", dist(p, l[i]), 0));
  about("聖光2015-4(3)", swept(all.flatMap(([s]) => s), () => true), 116.91, 0.4);
  const t = flat(840, 285, 24);
  g += T(912, 28, "(3) 1周") + all.filter(([, a]) => a === 180).map(([s]) => paint(t, s, "#f9d95c")).join("") + all.filter(([, a]) => a === 90).map(([s]) => paint(t, s, "#f3a46b")).join("") + t.face(big, { fill: "#fff", color: INK });
  await save("SK2015-4_対角線が通るところ.png", 1130, 445, g + words(60, 420, "黄（(3)）＝かどの半円4つ、オレンジ＝辺の上の(2)の形4つ", S));
}

// 渋渋 2022年 大問3
{
  const [B, V, C, M] = [[0, 0], go([0, 0], 60, 7), [14, 0], [7, 0]], K = mid(V, C, 7 / dist(V, C));
  check("渋渋2022-3(2)", area([B, V, K]), 24.5); check("渋渋2022-3(2)", area([B, V, C]) / 2 - area([M, C, K]), 12.25);
  const t = flat(40, 245, 30);
  let g = T(250, 28, "(2) 図3を2通りに分ける") + draw(t, { fills: [[[B, V, K], ORANGE, 0.5, INK], [[B, M, K], YELLOW, 0.6, INK], [[M, C, K], YELLOW, 0.35, INK]], dash: [[V, M]], labels: [[mid(B, V), "7", -14, -6], [mid(V, K), "7", 8, -14], [mid(B, M), "7", 0, 18], [mid(M, C), "7", 0, 18], [[4.1, 3.6], "24.5"], [[10.3, 0.9], "図2"]] }) + square(t, V, B, K);
  const L = 9 * Math.SQRT2, s = L / (1 + Math.sqrt(3)), h = (s * Math.sqrt(3)) / 2;
  check("渋渋2022-3(3)", s * s + s * h, 40.5);
  const r = (p) => { const [x, y] = turn(p, [0, 0], 45); return [x, y]; };
  const [a, b, c, d, e, f] = [[0, 0], [h, s / 2], [h, -s / 2], [h + s, s / 2], [h + s, -s / 2], [L, 0]].map(r);
  const u = flat(620, 320, 30);
  g += T(755, 28, "(3)") + draw(u, { fills: [[[a, b, c], ORANGE, 0.45, INK], [[b, d, e, c], YELLOW, 0.5, INK], [[d, f, e], ORANGE, 0.45, INK], [rectP(0, 0, 9, 9), "none", 1, INK]], lines: [[a, f, { color: "#d33a2c", width: 3 }]], labels: [[mid(a, mid(b, c)), "△", 14, 10], [mid(mid(b, c), mid(d, e)), "□", 14, 12], [mid(mid(d, e), f), "△", 14, 10], [[4.5, 0], "9cm", 0, 18]] });
  await save("SS2022-3_分けた図.png", 960, 365, g);
}
