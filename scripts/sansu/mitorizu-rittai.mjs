// 立体図形（入試）のカードの解説に入れる図。やさしい順に、1問ずつ { … } で書く。
// 使い方：node scripts/sansu/mitorizu-rittai.mjs [ファイル名の一部] → npm run sansu
// 道具は mitorizu-tools.mjs、手順は docs/見取り図の入れ方.md
import { YELLOW, ORANGE, BLUE, INK, GRAY, RITTAI, angle, arc, body, box, check, cross, draw, flat, hull, mid, named, near, outer, dot, save as write, section, sketch, square, sub, table, top, volume, words } from "./mitorizu-tools.mjs";

const save = (name, w, h, body) => write(RITTAI, name, w, h, body);
const T = (x, y, s, o) => words(x, y, s, { anchor: "middle", size: 26, ...o });
const RED = { color: "#d33a2c", weight: 700 };
const DIR = { right: [1, 0], front: [-0.34, 0.42], down: [0, 1] };
/** 見取り図のペン（1cm＝scale px） */
const view = (x, y, scale, dir = DIR) => sketch({ origin: [x, y], scale, ...dir });
/** 多角形の面積（2次元） */
const area = (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return s + x * b - y * a; }, 0)) / 2;
const rectP = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

// 渋渋 2005年 大問3：円すいと円柱の表面を開いた図
{
  const t = flat(0, 0, 1);
  const s = 26;
  const net = (x, y, pts, fill) => t.face(pts.map(([a, b]) => [x + a * s, -(y - b * s)]), { fill, opacity: 0.4, color: INK });
  let g = T(260, 30, "円すい") + net(160, 330, arc([0, 0], 3), ORANGE) + net(340, 160, [[0, 0], ...arc([0, 0], 5, 162, 378)], YELLOW);
  g += T(160, 330, "底 3×3＝9", { size: 21 }) + T(340, 205, "側面", { size: 21 }) + T(340, 235, "5×3＝15", { size: 21 }) + T(260, 440, "9＋15＝24", RED);
  g += T(800, 30, "円柱") + net(620, 130, arc([0, 0], 3), ORANGE) + net(620, 330, arc([0, 0], 3), ORANGE) + net(740, 280, rectP(0, 0, 6 * Math.PI, 4).map(([a, b]) => [a * 0.75, b]), YELLOW);
  g += T(620, 130, "底 9", { size: 21 }) + T(620, 330, "底 9", { size: 21 }) + T(925, 215, "側面", { size: 21 }) + T(925, 245, "たて4 × 横6", { size: 21 }) + T(925, 300, "（円周＝6×3.14）", { size: 20 }) + T(800, 440, "9×2＋24＝42", RED);
  await save("SS2005-3_開いた図.png", 1150, 480, g + T(575, 465, "数は、どれも「×3.14」を書かないでおいたもの", { size: 20, color: "#666" }));
}

// 早実 2021年 大問1(4)：影の断面
{
  const t = flat(395, 330, 60);
  const [L, P, Q] = [[0, 4], [6, 0], [-6, 0]];
  const [a, b] = [[3, 2], [-3, 2]];
  let g = draw(t, { fills: [[[a, P, [3, 0]], ORANGE, 0.6], [[b, Q, [-3, 0]], ORANGE, 0.6], [rectP(-3, 0, 6, 2), GRAY, 0.3, INK], [[L, a, b], YELLOW, 0.35]], lines: [[L, P], [L, Q], [Q, P]], dash: [[L, [0, 0]]], dots: [L], labels: [[[0, 1], "円柱 18"], [[0, 2.6], "6"], [[4, 0.55], "影"], [[-4, 0.55], "影"], [L, "電球", 0, -24], [[1.5, 0], "3cm", 0, 24], [[4.5, 0], "3cm", 0, 24], [[0, 3], "2cm", -40, 0], [[-3, 1], "2cm", 34, -4]] });
  g += words(785, 110, "大きい円すい（半径6・高さ4）") + words(785, 145, "6×6×4÷3＝48") + words(785, 205, "上の小さい円すい（半径3・高さ2）") + words(785, 240, "3×3×2÷3＝6") + words(785, 300, "影 ＝ 48−6−18 ＝ 24", RED);
  await save("WJ2021-1-4_断面.png", 1180, 390, g);
}

// 渋渋 2024年 大問1(4)：影の三角形の大きさ
{
  const t = flat(150, 40, 15);
  const [a, b, c] = [[0, 0], [0, -16], [16, -16]];
  const [d, e, f] = [[0, -12], [12, -12], [0, -36]];
  const g0 = cross(e, f, b, c);
  check("渋渋2024-1(4)", g0[0], 10);
  const g = draw(t, { fills: [[[b, g0, f], ORANGE, 0.6], [[a, b, c], "none", 1, INK], [[d, e, f], "none", 1, INK]], lines: [[[0, 2], [0, -38], { color: BLUE, dash: "8 6", width: 2 }]], len: [[d, e, "12cm", [0, -16]], [b, g0, "10cm", [0, 20]]], labels: [[[0, -6], "12cm", -40, 0], [[0, -14], "4cm", -34, 0], [[0, -26], "20cm", -40, 0]], dots: [g0] });
  const s = flat(620, 80, 17);
  const k = draw(s, { fills: [[[[0, 0], [12, 0], [0, -24]], YELLOW, 0.3, INK], [[[0, -4], [10, -4], [0, -24]], ORANGE, 0.6, INK]], labels: [[[6, 0], "12cm", 0, -20], [[5, -4], "？cm", 0, 20], [[0, -2], "4cm", -34, 0], [[0, -14], "20cm", -40, 0]] });
  await save("SS2024-1-4_断面.png", 1200, 660, g + k + T(720, 34, "同じ形の三角形") + words(850, 220, "たて 24：20 ＝ 6：5") + words(850, 260, "横も 12：？ ＝ 6：5", RED) + words(850, 330, "回すと、オレンジが") + words(850, 365, "半径10cm・高さ20cmの円すい"));
}

// 早大学院 2011年 大問4：90度回したときの A の動き
{
  let g = "";
  // 立方体を回して A の動きを数える（床の x は左へ、y はおくへ）
  const walk = (route) => {
    const pos = (n) => [(n - 1) % 3, Math.floor((n - 1) / 3)];
    let A = [0, 0, 0]; // ①の右手前の下
    return route.slice(1).map((n, i) => {
      const [[x0, y0], [x1]] = [pos(route[i]), pos(n)];
      const axis = x1 > x0 ? 0 : 1; // 0＝左へ、1＝おくへ
      const e = (axis ? y0 : x0) + 1; // 回る辺の場所
      const [u, z] = [A[axis] - e, A[2]];
      A = A.map((v, k) => (k === axis ? e + z : k === 2 ? -u : v));
      const d = u * u + z * z;
      return d === 0 ? 0 : d === 1 ? 20 : 28;
    });
  };
  const route = walk([1, 2, 5, 8, 9, 12, 15]);
  if (route.join() !== "20,28,20,20,20,0") throw new Error("早大学院2011-4：" + route);
  const all = [];
  const go = (r) => (r.at(-1) === 15 ? all.push([r, walk(r)]) : [1, 3].forEach((d) => { const n = r.at(-1); if (d === 1 && n % 3 === 0) return; if (n + d <= 15) go([...r, n + d]); }));
  go([1]);
  const len = (l) => l.reduce((s, v) => s + (v === 28 ? 28 : v), 0);
  const min = Math.min(...all.map((v) => len(v[1])));
  if (all.length !== 15 || all.filter((v) => len(v[1]) === min).length !== 4 || min !== 96) throw new Error("早大学院2011-4：最短");
  const panel = (x, name, p, r, note) => {
    const t = flat(x, 230, 120);
    g += draw(t, { fills: [[rectP(-1, 0, 1, 1), YELLOW, 0.25, INK], [rectP(0, 0, 1, 1), "none", 1, GRAY]], lines: [[[-1.3, 0], [1.3, 0]]], dots: [[0, 0], ...(r ? [p] : [])], labels: [[[0, 0], "回る辺", 0, 26], [p, "A", r ? -18 : -20, -18, { size: 26 }]] });
    if (r) { const s = (Math.atan2(p[1], p[0]) * 180) / Math.PI; const l = arc([0, 0], r, s, s - 90); g += l.slice(1).map((q, i) => t.line(l[i], q, { color: ORANGE, width: 4 })).join("") + t.line([0, 0], p, { color: ORANGE, dash: "7 6" }) + t.dots([l.at(-1)]); }
    g += T(x, 40, name) + T(x, 300, note, { size: 22, ...RED });
  };
  panel(210, "Aが、回る辺の上", [0, 0], 0, "動かない ＝ 0cm");
  panel(600, "Aが、1辺だけはなれる", [-1, 0], 1, "20×2×3.14÷4＝31.4cm");
  panel(1000, "Aが、対角線だけはなれる", [-1, 1], Math.SQRT2, "28×2×3.14÷4＝43.96cm");
  await save("WG2011-4_3つの動き.png", 1220, 330, g);
  const head = ["(1)の道", "①→②", "②→⑤", "⑤→⑧", "⑧→⑨", "⑨→⑫", "⑫→⑮"];
  await save("WG2011-4_道の表.png", 1130, 330, table(30, 30, [170, 150, 150, 150, 150, 150, 150], [head, ["はなれ方", "1辺", "対角線", "1辺", "1辺", "1辺", "@0"]]) + table(30, 180, [170, 150, 150, 150, 150, 150, 150], [["(2)の例", "①→④", "④→⑦", "⑦→⑧", "⑧→⑪", "⑪→⑫", "⑫→⑮"], ["はなれ方", ...walk([1, 4, 7, 8, 11, 12, 15]).map((v) => (v === 0 ? "@0" : v === 20 ? "1辺" : "対角線"))]]));
}

// 渋渋 2021年 大問1(5)：左がわを軸で折り返して重ねる
{
  const t = flat(260, 420, 55);
  let g = T(230, 34, "もとの図") + draw(t, { fills: [[[[-4, 0], [0, 0], [0, 4]], BLUE, 0.3], [[[0, 0], [2, 0], [2, 6], [0, 4]], ORANGE, 0.45], [[[-4, 0], [2, 0], [2, 6]], "none", 1, INK]], lines: [[[0, 6.4], [0, -0.4], { color: BLUE, dash: "8 6", width: 2 }]], labels: [[[-2, 0], "4cm", 0, 24], [[1, 0], "2cm", 0, 24], [[2, 3], "6cm", 36, 0], [[0, 2], "4cm", -34, 0]] });
  const s = flat(640, 420, 55);
  g += T(740, 34, "左を右へ折り返す") + draw(s, { fills: [[[[0, 0], [2, 0], [2, 6], [0, 4]], ORANGE, 0.45, INK], [[[2, 0], [4, 0], [2, 2]], BLUE, 0.35, INK]], dash: [[[0, 4], [2, 2]]], lines: [[[0, 6.4], [0, -0.4], { color: BLUE, dash: "8 6", width: 2 }]], labels: [[[1, 0], "2cm", 0, 24], [[3, 0], "2cm", 0, 24], [[1, 2.3], "ア", 0, 0, { size: 26 }], [[2.6, 0.6], "イ", 0, 0, { size: 26 }]] });
  g += words(960, 130, "ア：半径2・高さ6の円柱から") + words(960, 165, "　　上のくぼみを引く") + words(960, 200, "　　24 − 8/3") + words(960, 265, "イ：大きい円すいの外がわ") + words(960, 300, "　　64/3 −（8 ＋ 8/3）") + words(960, 365, "合わせて 32（×3.14）", RED);
  await save("SS2021-1-5_折り返し.png", 1300, 470, g);
}

// 聖光 2017年 大問1(3)：外側の立方体が1つずつ、かどを切られる
{
  const { p } = box(1);
  const faces = [[p.A, p.B, p.C, p.D], [p.E, p.F, p.G, p.H], [p.A, p.B, p.F, p.E], [p.B, p.C, p.G, p.F], [p.C, p.D, p.H, p.G], [p.D, p.A, p.E, p.H]];
  const v = view(110, 110, 170);
  const cut = [p.B, p.D, p.G];
  check("聖光2017-1(3)", volume([[p.C, p.B, p.D], [p.C, p.B, p.G], [p.C, p.D, p.G], cut]), 1 / 6);
  let g = T(170, 40, "外側の立方体1個") + body(v, faces, DIR, { fill: GRAY, opacity: 0.12 }) + draw(v, { fills: [[cut, ORANGE, 0.55, ORANGE]], names: { P: [p.B, -22, 0], Q: [p.D, 22, -12], R: [p.G, 10, 28] } }) + T(170, 420, "かどが 1/6 だけへる", { size: 22, ...RED });
  [1, 2, 3, 4].forEach((n, i) => {
    const t = top({ origin: [390 + [0, 110, 270, 480][i], 130], scale: 48 });
    for (let x = 0; x < n; x++) for (let y = 0; y < n - x; y++) g += t.face(rectP(x, y, 1, 1), { fill: x + y === n - 1 ? ORANGE : GRAY, opacity: x + y === n - 1 ? 0.6 : 0.2, color: INK });
    g += t.label([n / 2, 0], `${n}段目`, 0, -28, { size: 22 }) + t.label([n / 2, n], `${(n * (n + 1)) / 2}個`, 0, 26, { size: 22 });
  });
  await save("SK2017-1-3_かどと段.png", 1130, 460, g + words(390, 395, "真上から見た各段。オレンジ＝切られる外側（1個、2個、3個、4個、…）", { size: 22 }));
}

// 灘 2012年 2日目 大問2：方眼に3つの辺をならべる
{
  const t = flat(70, 350, 80);
  const [n, m, e] = [[3, 0], [2, 2], [0, 1]].map(([x, y]) => [3 - x, y]);
  let g = "";
  const grid = (s, w, h, y0 = 0) => [...Array(w + 1).keys()].map((x) => s.line([x, y0], [x, h], { color: GRAY, width: 1 })).join("") + [...Array(h - y0 + 1).keys()].map((y) => s.line([0, y + y0], [w, y + y0], { color: GRAY, width: 1 })).join("");
  const [E, N, M] = [[0, 0], [3, 1], [2, 3]];
  check("灘2012-2", area([E, N, M]), 3.5);
  g += T(200, 34, "(1) 三角形EMN") + grid(t, 3, 3) + draw(t, { fills: [[[E, N, M], YELLOW, 0.55, INK]], dots: [E, N, M], names: { E, N, M }, labels: [[mid(E, N), "3と1", 26, 22], [mid(E, M), "2と3", -34, -12], [mid(N, M), "1と2", 38, -6]] });
  void n; void m; void e;
  const s = flat(560, 210, 95);
  const [O, P, Q] = [[0, 0], [2, 1], [3, -1]];
  g += T(700, 34, "(3) 余った角を2つならべる") + grid(s, 3, 1, -1) + draw(s, { fills: [[[O, P, Q], BLUE, 0.18, INK]], dash: [[O, [3, 0]]], dots: [O, P, Q], labels: [[mid(O, P), "2と1", -10, -22], [mid(O, Q), "3と1", -10, 26], [mid(P, Q), "2と1", 38, 0]] }) + square(s, P, O, Q) + angle(s, O, P, [3, 0], "90−x", { px: 56, far: 92 }) + angle(s, O, [3, 0], Q, "90−y", { px: 72, far: 110 });
  await save("ND2012-2_方眼.png", 1240, 420, g + words(900, 150, "2と1の辺が2本、直角") + words(900, 185, "→ 直角二等辺三角形") + words(900, 245, "2つ合わせて45度", RED));
}

// 灘 2009年 2日目 大問1(3)：正面から見た切り口の線
{
  const t = top({ origin: [80, 70], scale: 78, from: [-5, 0] });
  const L = (z) => -2 * (z - 2); // 段の下へ1cmで左へ2cm
  let g = "";
  let v = 0;
  for (let k = 1; k <= 5; k++) {
    const [z0, z1] = [k - 1, k];
    g += t.face(rectP(-k, z0, 2 * k, 1), { fill: GRAY, opacity: 0.12, color: INK });
    if (k > 2) g += t.face(rectP(-(k - 2), z0, 2 * (k - 2), 1), { fill: "#fff", opacity: 1, color: GRAY, width: 1.5 });
    // 切った左がわ
    const N = 4000;
    for (let i = 0; i < N; i++) { const z = z0 + (i + 0.5) / N; const r = Math.min(k, Math.max(-k, L(z))); const hole = k > 2 ? Math.max(0, r + (k - 2)) : 0; v += ((r + k) * 2 * k - (k > 2 ? Math.min(hole, 2 * (k - 2)) * 2 * (k - 2) : 0)) / N; }
    const cutp = [[-k, z0], [Math.max(-k, Math.min(k, L(z0))), z0], ...(k === 5 ? [[-5, 4.5]] : [[Math.max(-k, Math.min(k, L(z1))), z1], [-k, z1]])];
    g += t.face(cutp, { fill: YELLOW, opacity: 0.5, color: "none" });
    g += t.label([k, z0 + 0.5], `${k}段目`, 48, 0, { size: 22 });
  }
  if (Math.abs(v - 38) > 0.01) throw new Error("灘2009-1：" + v);
  g += t.face([[0, 2], [-1, 2], [-1, 2.5]], { fill: "#fff", opacity: 1, color: ORANGE }) + t.line([2.6, 0.7], [-5, 4.5], { color: ORANGE, width: 4 }) + t.dots([[2, 1], [0, 2]]) + t.label([2, 1], "ア・イ", -36, -16) + t.label([0, 2], "ウ", 14, 26) + t.label([-1, 3], "2cm", 0, 20, { size: 20 });
  await save("ND2009-1_正面から.png", 1180, 500, g + words(930, 120, "オレンジの線は", { size: 22 }) + words(930, 152, "1cm下がると2cm左へ", { size: 22 }) + words(930, 212, "黄色＝1段目をふくむ方", { size: 22 }) + words(930, 262, "白い四角＝まん中の穴", { size: 22 }));
}

// 早大学院 2022年 大問2：正八面体と、切り取った三角すい
{
  const O = [0, 0, 0];
  const V = { a: [-3, 0, 0], b: [3, 0, 0], c: [0, -3, 0], d: [0, 3, 0], e: [0, 0, -3], f: [0, 0, 3] };
  const faces = ["a", "b"].flatMap((x) => ["c", "d"].flatMap((y) => ["e", "f"].map((z) => [V[x], V[y], V[z]])));
  check("早大学院2022-2", volume(faces), 36);
  const dir = { right: [1, 0.12], front: [-0.42, 0.36], down: [0, 1] };
  const s = view(230, 210, 48, dir);
  let g = T(230, 34, "はり合わせる正八面体") + body(s, faces, dir, { fill: YELLOW, opacity: 0.25 }) + s.face([V.d, V.b, V.e], { fill: ORANGE, opacity: 0.55, color: INK }) + s.lines([["a", "b"], ["c", "d"], ["e", "f"]].map((l) => l.map((k) => V[k])), { color: BLUE, width: 2, dash: "7 6" }) + s.dots([O]) + s.label([1.5, 0, 0], "3cm", 6, 20, { size: 22 });
  const k = view(560, 210, 48, dir);
  g += T(620, 34, "8つに分けた1つ") + body(k, [[O, V.d, V.b], [O, V.d, V.e], [O, V.b, V.e], [V.d, V.b, V.e]], dir, { fill: ORANGE }) + k.label(mid(O, V.b), "3", 0, 18, { size: 22 }) + k.label(mid(O, V.e), "3", 16, 0, { size: 22 }) + k.label(mid(O, V.d), "3", 0, 22, { size: 22 });
  await save("WG2022-2_正八面体.png", 1230, 410, g + words(780, 120, "まん中から見ると、正八面体は") + words(780, 155, "切り取った三角すい8個分", RED) + words(780, 215, "AP＝3cm：4.5×8＝36cm³") + words(780, 250, "AP＝2cm：4/3×8＝32/3cm³") + words(780, 310, "ふえるのは 8−1＝7個分", RED));
}

// 筑駒 2021年 大問4：P・Q・R の高さのグラフ
{
  const [H, V] = [5, 2.2]; // 高さ1cm＝何px、横は1秒＝22px
  const tri = (top0, half, up) => { const pts = []; for (let i = 0; i * half <= 40.0001; i++) pts.push([i * half, (i % 2 === 0) === !up ? top0 : 0]); return pts; };
  const [P, Q, R] = [tri(5, 2.5, false), tri(10, 10 / 3, false), tri(4, 4, true)];
  const at = (l, x) => { const i = l.findIndex(([a]) => a >= x - 1e-9); if (i <= 0) return l[0][1]; const [[a, b], [c, d]] = [l[i - 1], l[i]]; return b + ((d - b) * (x - a)) / (c - a); };
  const hit = [];
  for (let k = 0; k < 40 * 60; k++) { const x = k / 60; if (Math.abs(at(P, x) - at(Q, x)) < 1e-6 && Math.abs(at(P, x) - at(R, x)) < 1e-6) hit.push([x, Math.round(at(P, x))]); }
  if (hit.join("|") !== "11,3|17,1|23,1|29,3") throw new Error("筑駒2021-4：" + hit.join("|"));
  void H; void V;
  const t = pen2(80, 400, 26, 32);
  function pen2(x, y, a, b) { const f = flat(x, y, 1); const c = ([u, v]) => [u * a, v * b]; return { l: (p, q, o) => f.line(c(p), c(q), o), d: (p) => f.dots(p.map(c)), t: (p, s, dx, dy, o) => f.label(c(p), s, dx, dy, { size: 22, ...o }) }; }
  const draw1 = (pts, color) => pts.slice(1).map((q, i) => t.l(pts[i], q[0] > 40 ? q : q, { color, width: 3.5 })).join("");
  let g = [0, 1, 2, 3, 4, 5, 10].map((v) => t.l([0, v], [40, v], { color: GRAY, width: 1 }) + t.t([0, v], `${v}`, -18, 0)).join("") + hit.map(([x, v]) => t.l([x, 0], [x, 10], { color: GRAY, dash: "5 5", width: 1.5 }) + t.t([x, 0], `${x}秒`, 0, 24, RED) + "").join("");
  g += draw1(Q, "#16845b") + draw1(P, "#d33a2c") + draw1(R, "#1f63c4") + t.d(hit) + t.t([40, 0], "40秒", 0, 24) + t.t([0, 10], "cm", -18, -28) + t.l([0, 0], [40, 0]) + t.l([0, 0], [0, 10.4]);
  await save("TK2021-4_高さのグラフ.png", 1230, 460, g + words(1140, 90, "Q", { color: "#16845b", weight: 700 }) + words(1140, 240, "P", { color: "#d33a2c", weight: 700 }) + words(1140, 300, "R", { color: "#1f63c4", weight: 700 }));
}

// 聖光 2008年 大問4：上から見た段の数と、正面から見た図
{
  const M = [[10, 9, 8, 7], [11, 16, 15, 6], [12, 13, 14, 5], [1, 2, 3, 4]]; // おく→手前
  const t = top({ origin: [80, 130], scale: 80 });
  let g = T(240, 40, "真上から見た図（数は段の数）");
  M.forEach((r, y) => r.forEach((v, x) => (g += t.face(rectP(x, y, 1, 1), { fill: ORANGE, opacity: v / 32, color: INK }) + t.label([x + 0.5, y + 0.5], `${v}`))));
  g += T(240, 480, "↑ 手前（矢印の方向から見る）", { size: 22 });
  const col = [0, 1, 2, 3].map((x) => Math.max(...M.map((r) => r[x])));
  const row = M.map((r) => Math.max(...r));
  if (col.join() !== "12,16,15,7" || row.join() !== "10,16,14,4") throw new Error("聖光2008-4");
  check("聖光2008-4 表面積", 200 * 2 * (50 + 44) + 400 * 32, 50400);
  const see = (x, h) => [3, 2, 1, 0].find((y) => M[y][x] > h); // 高さ h で見えるマス
  const s = flat(560, 450, 1);
  const [a, b] = [80, 24];
  const P = (x, h) => [x * a, h * b];
  for (let x = 0; x < 4; x++) for (let h = 0; h < col[x]; h++) { const y = see(x, h); g += s.face([P(x, h), P(x + 1, h), P(x + 1, h + 1), P(x, h + 1)], { fill: YELLOW, opacity: 0.15 + 0.17 * (3 - y), color: "none" }); }
  for (let x = 0; x <= 4; x++) for (let h = 0; h < 16; h++) if ((x > 0 && h < col[x - 1] ? see(x - 1, h) : -1) !== (x < 4 && h < col[x] ? see(x, h) : -1)) g += s.line(P(x, h), P(x, h + 1), { width: 3 });
  for (let x = 0; x < 4; x++) for (let h = 0; h <= 16; h++) if ((h > 0 && h - 1 < col[x] ? see(x, h - 1) : -1) !== (h < col[x] ? see(x, h) : -1)) g += s.line(P(x, h), P(x + 1, h), { width: 3 });
  col.forEach((v, x) => (g += s.label(P(x + 0.5, v), `${v}段`, 0, -18, { size: 22 })));
  await save("SK2008-4_上と正面.png", 960, 510, g + T(720, 24, "正面から見た図", { size: 24 }).replace('y="24"', 'y="490"'));
}

// 灘 2008年 2日目 大問2(2)：立方体から切り落とす部分
{
  const { p, front, back } = box(12);
  const { A, B, C, D, E, F, G, H } = p; // E＝三角すいの直角のかど
  const [m, n, z] = [[12, 9, 12], [9, 12, 12], [12, 12, 16]];
  const big = [[C, B, D], [C, B, z], [C, D, z], [B, D, z]];
  check("灘2008-2", 1728 - (volume(big) - volume([[G, m, n], [G, m, z], [G, n, z], [m, n, z]])), 1350);
  const s = view(210, 100, 24);
  let g = s.lines(back, { width: 2, dash: "7 6" }) + s.face([B, D, m, n], { fill: YELLOW, opacity: 0.6, color: "none" }) + s.face([m, n, z], { fill: ORANGE, opacity: 0.35, color: "none" }) + s.lines(front, { width: 2 }) + s.lines([[B, D], [D, m], [B, n]], { width: 3.5, color: ORANGE }) + s.lines([[m, n]], { width: 3, color: ORANGE, dash: "7 6" }) + s.lines([[m, z], [n, z], [G, z]], { width: 2.5, dash: "7 6" });
  g += s.dots([B, D, m, n, z]) + s.label(E, "A（E）", 40, -16) + s.label(C, "カ", 18, 18) + s.label(z, "キ", 0, 28) + s.label(mid(B, C), "12cm", 0, 22, { size: 22 }) + s.label(mid(C, D), "12cm", 40, 4, { size: 22 }) + s.label(mid(G, z), "4cm", 34, 6, { size: 22 }) + s.label(mid(C, G), "12cm", 36, 0, { size: 22 });
  void A; void F; void H;
  await save("ND2008-2_見取り図.png", 1130, 660, g + T(300, 40, "立方体と、三角すいのななめの面") + words(640, 170, "カから キまで 12＋4＝16cm") + words(640, 230, "大きい三角すい") + words(640, 265, "12×12÷2×16÷3＝384cm³") + words(640, 325, "はみ出した小さい三角すい") + words(640, 360, "3×3÷2×4÷3＝6cm³") + words(640, 420, "切り落とすのは 384−6＝378cm³", RED));
}

/** 直方体の6つの面 */
const sixFaces = ({ A, B, C, D, E, F, G, H }) => [[A, B, C, D], [E, F, G, H], [A, B, F, E], [B, C, G, F], [C, D, H, G], [D, A, E, H]];
/** 立体を平面で切った、点 keep のある側の面の一覧（切り口もふくむ） */
const cutBy = (faces, [a, b, c], keep) => {
  const n = [0, 1, 2].map((i) => { const [j, k] = [(i + 1) % 3, (i + 2) % 3]; return (b[j] - a[j]) * (c[k] - a[k]) - (b[k] - a[k]) * (c[j] - a[j]); });
  const d = (p) => n.reduce((s, v, i) => s + v * (p[i] - a[i]), 0);
  const sign = Math.sign(d(keep));
  const edges = [];
  const out = faces.map((f) => {
    const r = [];
    f.forEach((p, i) => { const q = f[(i + 1) % f.length]; const [s, t] = [d(p) * sign, d(q) * sign]; if (s >= -1e-9) r.push(p); if (s * t < -1e-9) r.push(mid(p, q, s / (s - t))); edges.push([p, q]); });
    return r.filter((p, i) => !r.slice(0, i).some((q) => q.every((v, k) => Math.abs(v - p[k]) < 1e-9)));
  }).filter((f) => f.length > 2);
  const sec = section(edges, [a, b, c]);
  return { faces: [...out, sec], sec };
};
/** 直方体の辺（細い線）と切り口をかく */
const boxCut = (s, b, fills, names, o = {}) => draw(s, { dash: b.back, fills, lines: b.front, names, center: mid(b.p.A, b.p.G), ...o });

// 渋渋 2017年 大問4・聖光 2006年 大問5：切り口の辺をのばして、大きい三角すいを作る
for (const [name, w, h, want, near0, m] of [["SS2017-4", 6, 24, 300, true, "M・N"], ["SK2006-5", 4, 8, 128 - (128 - 48 + 32 / 9) + 0, true, "P・Q"]]) {
  const b = box(w, w, h);
  const q = named(b, "DABC", "HEFG");
  const [M, N] = [mid(q.B, q.C), mid(q.C, q.D)];
  const [X, Y] = [cross(M, N, q.A, q.B), cross(M, N, q.A, q.D)];
  const [R1, R2] = [cross(X, q.E, q.B, q.F), cross(Y, q.E, q.D, q.H)];
  const { faces, sec } = cutBy(sixFaces(b.p), [M, N, q.E], q.A);
  if (sec.length !== 5) throw new Error(name);
  check(name, volume(faces), want);
  void near0;
  const s = view(230, 120, h > 10 ? 20 : 42);
  const dark = { width: 2.5, dash: "7 6", color: ORANGE };
  const [n1, n2] = m.split("・");
  let g = boxCut(s, b, [[[M, X, R1, q.B], ORANGE, 0.3], [[N, Y, R2, q.D], ORANGE, 0.3], [sec, YELLOW, 0.55, ORANGE]], { ...q, [n1]: [M, 14, -18], [n2]: [N, -6, -24], ア: X, イ: Y, ウ: [R1, 24, 10], エ: [R2, -22, -8] }, { dots: [M, N, X, Y, R1, R2] });
  g += s.lines([[M, X], [N, Y], [X, R1], [Y, R2], [q.B, X], [q.D, Y]], dark);
  // 三角すいの横の面を正面から見る：AE と、Aからアまで
  const big = (w * 3) / 2;
  const t = flat(h > 10 ? 700 : 640, h > 10 ? 560 : 440, h > 10 ? 18 : 42);
  const low = (h * (big - w)) / big;
  g += T(h > 10 ? 790 : 760, 40, "正面から見た図") + draw(t, { fills: [[[[0, 0], [0, h], [big, h]], YELLOW, 0.3, INK], [[[w, h], [big, h], [w, h - low]], ORANGE, 0.5, INK]], lines: [[[w, 0], [w, h]], [[0, 0], [w, 0]]], names: { A: [[0, h], -18, -16], E: [[0, 0], -20, 10], B: [[w, h], 0, -20], F: [[w, 0], 18, 14], ア: [[big, h], 18, -14], ウ: [[w, h - low], 24, 12] }, labels: [[[w / 2, h], `${w}cm`, 0, -20], [[w + (big - w) / 2, h], `${big - w}cm`, 8, -20], [[0, h / 2], `${h}cm`, -38, 0]] });
  const x = h > 10 ? 960 : 1010;
  g += words(x, 200, "大きい三角形と小さい三角形は") + words(x, 235, `同じ形で ${big}：${big - w}＝3：1`, RED) + words(x, 295, `Bからウまで ＝ ${h}÷3 ＝ ${h === 24 ? "8cm" : "2と2/3cm"}`);
  await save(`${name}_のばした三角すい.png`, 1400, h > 10 ? 720 : 560, g);
}

// 筑駒 2024年 大問4：段ごとに見た、ブロックのある場所
{
  const A = [[[0, 0], [0, 1], [0, 2]], [[0, 0], [0, 1]], [[0, 0]]]; // 1段目から。[横, おくから]
  const cell = (x0, y0, s, on, add, more, area1) => {
    let g = "";
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) {
      const has = (l) => l.some(([a, b]) => a === x && b === y);
      g += top({ origin: [x0, y0], scale: s }).face(rectP(x, y, 1, 1), { fill: has(on) ? GRAY : has(add) ? ORANGE : has(more) ? BLUE : "#fff", opacity: 0.55, color: INK, width: 2 });
    }
    return g + T(x0 + 1.5 * s, y0 + 3 * s + 20, area1, { size: 20 });
  };
  const c = [1, 1];
  const r = [2, 1];
  const rows = [["Aだけ", [[], [], []], [[], [], []], "18と4/7cm"], ["ⅰ Bがたて（下）", [[c], [c], []], [[], [], []], "21と1/4cm"], ["ⅱ Bがたて（上）", [[], [c], [c]], [[], [], []], "20cm"], ["ⅲ Bが横", [[], [], [[0, 1], c]], [[], [], []], "18と4/7cm"]];
  const sheet = (list, y0) => list.map(([name, B, C, h], i) => {
    const x0 = 40 + i * 290;
    let left = 12000;
    let height = 0;
    let g = T(x0 + 125, y0, name, { size: 22, weight: 700 });
    for (let z = 0; z < 3; z++) { const sq = 9 - A[z].length - B[z].length - C[z].length; const v = Math.min(left, sq * 1000); if (left > 0) height = z * 10 + v / (sq * 100); left -= v; g += cell(x0 + 75, y0 + 30 + (2 - z) * 150, 38, A[z], B[z], C[z], `${sq * 100}cm² ・ ${v ? `水${Math.round(v)}` : "水なし"}`) + T(x0 + 35, y0 + 87 + (2 - z) * 150, `${z + 1}段目`, { size: 20 }); }
    const want = { "18と4/7cm": 130 / 7, "21と1/4cm": 21.25, "20cm": 20, "22cm": 22, "23と1/3cm": 70 / 3, "24と2/7cm": 170 / 7 }[h];
    check(`筑駒2024-4 ${name}`, height, want);
    return g + T(x0 + 125, y0 + 495, h, RED);
  }).join("");
  await save("TK2024-4_段ごと.png", 1200, 570, sheet(rows, 35) + T(600, 555, "灰色＝A、オレンジ＝B。1段の高さは10cm", { size: 20, color: "#666" }));
  const up = [[c], [c], [c]];
  const ur = [[r], [r], [r]];
  const flat3 = [[], [], [[0, 1], c, r]];
  await save("TK2024-4_4つの答え.png", 1200, 570, sheet([["Cが3段目に横", [[], [[0, 2]], [[0, 2]]], flat3, "20cm"], ["Cが3段目に横", [[c], [c], []], flat3, "22cm"], ["Cがたて・Bが上", [[], [r], [r]], up, "23と1/3cm"], ["Cがたて・Bが下", [[r], [r], []], up, "24と2/7cm"]], 35) + T(600, 555, "灰色＝A、オレンジ＝B、青＝C（同じ高さになる、ほかの置き方もある）", { size: 20, color: "#666" }));
  void ur;
}

// 渋渋 2010年 大問3：正面から見た台形と、①の切り方
{
  const t = flat(60, 330, 15);
  const h = (x) => 6 + x / 4;
  let g = T(480, 36, "手前から見た台形（1cm上がるのに4cm）") + draw(t, { fills: [[[[0, 0], [18, 0], [18, 10.5], [0, 6]], YELLOW, 0.4, INK], [[[18, 0], [32, 0], [32, 14], [18, 10.5]], ORANGE, 0.4, INK], [[[32, 0], [56, 0], [56, 20], [32, 14]], BLUE, 0.3, INK]], dash: [[[0, 6], [56, 6]]], labels: [[[0, 3], "6cm", -34, 0], [[56, 10], "20cm", 40, 0], [[9, 0], "18cm", 0, 24], [[25, 0], "14cm", 0, 24], [[44, 0], "24cm", 0, 24], [[18, 10.5], "A", -8, -22, { size: 26 }], [[18, 0], "B", 0, 26, { size: 26 }], [[9, 3], "①"], [[25, 4.5], "②"], [[44, 5], "③"], [[32, 10], "14cm", 36, 0], [[44, 6], "6cmの線", 0, -16, { size: 19 }]] });
  check("渋渋2010-3", h(32), 14);
  const dir = { right: [1, 0], front: [0.55, 0.32], down: [0, 1] };
  const s = view(80, 600, 14, dir);
  const V = (x, y, z) => [x, y, -z];
  const [a, b, c, d] = [V(0, 18, 6), V(18, 18, 6), V(18, 0, 0), V(0, 0, 0)];
  const f0 = [V(0, 0, 0), V(18, 0, 0), V(18, 18, 0), V(0, 18, 0)];
  const f1 = [V(0, 0, 6), V(18, 0, 10.5), V(18, 18, 10.5), V(0, 18, 6)];
  const wedge = [[d, a, V(0, 18, 0)], [c, b, V(18, 18, 0)], [d, c, V(18, 18, 0), V(0, 18, 0)], [a, b, V(18, 18, 0), V(0, 18, 0)], [a, b, c, d]];
  check("渋渋2010-3(3)", 2673 - volume(wedge), 1701);
  g += T(200, 405, "(3) ①をななめに切る") + body(s, wedge, dir, { fill: ORANGE, opacity: 0.45 }) + s.lines([[f1[0], f1[1]], [f1[1], f1[2]], [f1[2], f1[3]], [f1[3], f1[0]], [f0[2], f1[2]], [f0[3], f1[3]], [f1[0], f0[0]]], { width: 2.5 }) + s.line(f1[1], f0[1], { width: 2, dash: "7 6" }) + s.label(a, "ア", -20, -10) + s.label(d, "イ", -20, 6) + s.label(c, "ウ", -4, -20) + s.label(V(18, 18, 10.5), "A", 20, -8) + s.label(V(18, 18, 0), "B", 22, 8) + s.label(V(0, 18, 3), "6cm", 30, 4, { size: 20 }) + s.label(V(9, 18, 0), "18cm", 0, 24, { size: 20 }) + s.label(V(0, 9, 0), "18cm", -34, 12, { size: 20 });
  g += words(620, 480, "オレンジ＝切り落とす三角柱") + words(620, 520, "底面：6×18÷2＝54cm²") + words(620, 555, "長さ：18cm") + words(620, 590, "54×18＝972cm³", RED);
  await save("SS2010-3_台形と切り方.png", 1010, 730, g);
}

/** 真上から見た図に、かどの深さを書く。outside＝[[点…], 字] */
const depthMap = (t, w, d, corners, cut, { extra = [], names = {}, dots = [], labels = [] } = {}) =>
  draw(t, { fills: [[cut, YELLOW, 0.5], ...extra.map(([p]) => [p, ORANGE, 0.45]), [rectP(0, 0, w, d), "none", 1, INK, 3]], names, dots, center: [w / 2, d / 2], labels: [...corners.map(([p, s, dx, dy]) => [p, s, dx, dy, { ...RED }]), ...extra.filter((e) => e[1]).map(([p, s]) => [p.reduce((a, v) => a.map((x, i) => x + v[i] / p.length), [0, 0]), s]), ...labels] });

// 灘 2017年 2日目 大問3：深さの平均で出す
{
  const b = box(8, 6, 5);
  // 問題の図：A左おく・D右おく…をまわして、AB を手前にかく
  const q = named(b, "DABC", "HEFG");
  const P = mid(q.A, q.B, 2 / 8);
  const Q = mid(q.B, q.F, 3 / 5);
  const pl = [P, Q, q.G];
  const { faces, sec } = cutBy(sixFaces(b.p), pl, q.C);
  check("灘2017-3", volume(faces), 97);
  check("灘2017-3 真上", area(sec.map((v) => v.slice(0, 2))), 45);
  const s = view(190, 120, 46);
  let g = boxCut(s, b, [[sec, YELLOW, 0.6, ORANGE]], { ...q, P: [P, 0, 26], Q: [Q, 26, 0] }, { dots: sec }) + T(320, 40, "見取り図");
  const t = top({ origin: [740, 150], scale: 50 });
  g += T(940, 40, "真上から見た図（赤＝面までの深さ）") + depthMap(t, 8, 6, [[q.A, "−1", 26, -22], [q.B, "3", -18, -22], [q.C, "5", -18, 22], [q.D, "1", 20, 22]], sec, { extra: [[[[0, 6], [0, 3], [2, 6]], ""]], names: { A: q.A, B: q.B, C: q.C, D: q.D, P: [P, 0, 24] }, dots: [P, [0, 3]], labels: [[[1, 6], "2cm", 0, 22], [[0, 4.5], "3cm", -32, 0]] });
  g += words(720, 530, "平均 (−1＋3＋5＋1)÷4＝2cm", { size: 22 }) + words(720, 565, "オレンジは、直方体の上にはみ出した三角すい", { size: 22 });
  await save("ND2017-3_見取り図と深さ.png", 1260, 600, g);
}

// 渋渋 2007年 大問6
await save("SS2007-6_くらべる表.png", 1110, 300, table(30, 30, [250, 220, 250, 330], [["回す図形", "面積", "中心と軸のきょり", "体積"], ["図1（正方形1つ）", "4cm²", "5cm", "125.6cm³"], ["図2（正方形5つ）", "20cm²　@5倍".replace("@", ""), "5cm　同じ", "@125.6×5"], ["図3（円）", "4×3.14　3.14倍", "4cm　0.8倍", "@125.6×3.14×0.8"]], { hi: 3 }));

// 渋渋 2024年 大問2：横から見たマスと、高さのはんい
{
  const side = (x, w, name, n) => {
    const t = flat(x, 330, 62);
    let c = 0;
    let g = T(x + (w * 62) / 2, 40, name);
    for (let i = 0; i < w; i++) for (let j = 0; j < 3; j++) {
      const L = (u) => 3 - (3 * u) / w;
      const [hi, lo] = [L(i), L(i + 1)];
      const on = hi > j + 1e-9 && lo < j + 1 - 1e-9;
      if (on) c++;
      g += t.face(rectP(i, j, 1, 1), { fill: on ? YELLOW : "#fff", opacity: 0.5, color: INK, width: 2 });
    }
    check("渋渋2024-2", c, n);
    return g + t.line([0, 3], [w, 0], { color: ORANGE, width: 4 }) + T(x + (w * 62) / 2, 375, `通るマス ${n}こ × 横3列`, { size: 22 });
  };
  let g = side(60, 2, "(1) 横から見る", 4) + side(300, 4, "(2) 横から見る", 6);
  const t = top({ origin: [660, 80], scale: 92 });
  const F = (v) => String(v);
  let sum = 0;
  for (let x = 0; x < 3; x++) for (let j = 0; j < 4; j++) {
    const lo = x + 0.75 * j;
    const hi = lo + 1.75;
    const n = lo >= 3 ? 0 : Math.ceil(Math.min(3, hi) - 1e-9) - Math.floor(lo);
    sum += n;
    g += t.face(rectP(x, 3 - j, 1, 1), { fill: n ? YELLOW : "#fff", opacity: 0.12 + n * 0.16, color: INK, width: 2 }) + (n ? t.label([x + 0.5, 3.5 - j], `${F(lo)}〜${F(Math.min(3, hi))}`, 0, -14, { size: 17 }) + t.label([x + 0.5, 3.5 - j], `${n}こ`, 0, 16, { size: 22, color: "#d33a2c" }) : t.label([x + 0.5, 3.5 - j], "なし", 0, 0, { size: 18 }));
  }
  check("渋渋2024-2(3)", sum, 15);
  g += T(798, 40, "(3) 真上から見る") + t.label([0, 4], "B", -18, 14) + t.label([0, 0], "A", -20, -10) + t.label([3, 4], "D", 20, 14) + t.label([3, 0], "C", 20, -10) + words(980, 130, "マスの中の数は", { size: 22 }) + words(980, 162, "切り口の高さ（cm）", { size: 22 }) + words(980, 222, "右へ1で 1上がる", { size: 22 }) + words(980, 254, "おくへ1で 3/4上がる", { size: 22 }) + words(980, 314, "8＋5＋2＝15こ", RED);
  await save("SS2024-2_通るマス.png", 1240, 480, g);
}

// 早大学院 2016年 大問3：残る立体
{
  const b = box(10);
  const q = named(b, "BCDA", "FGHE");
  const [I, J, K, L] = [["A", "E"], ["B", "F"], ["C", "G"], ["D", "H"]].map(([m, n]) => mid(q[m], q[n]));
  const s1 = [[q.E, q.F, q.G, q.H], [q.E, J, L], [q.G, J, L], [q.E, q.F, J], [q.G, q.F, J], [q.G, q.H, L], [q.E, q.H, L]];
  check("早大学院2016-3(3)", volume(s1), 1000 / 3);
  const O = mid(mid(q.F, q.H), mid(q.B, q.D), 0.5);
  const m = Object.fromEntries([["E", "F"], ["F", "G"], ["G", "H"], ["H", "E"]].map(([u, v]) => [u + v, mid(mid(q[u], q[v]), mid(q[{ E: "A", F: "B", G: "C", H: "D" }[u]], q[{ E: "A", F: "B", G: "C", H: "D" }[v]]), 0.25)]));
  const s2 = [[q.E, q.F, q.G, q.H], [q.E, m.EF, O, m.HE], [q.F, m.FG, O, m.EF], [q.G, m.GH, O, m.FG], [q.H, m.HE, O, m.GH], [q.E, q.F, m.EF], [q.F, q.G, m.FG], [q.G, q.H, m.GH], [q.H, q.E, m.HE]];
  check("早大学院2016-3(6)", volume(s2), 250);
  const dir = { right: [1, -0.1], front: [-0.5, 0.32], down: [0, 1] };
  const one = (x, faces, name, names, dots, labels) => {
    const s = view(x, 110, 28, dir);
    return T(x + 80, 36, name) + s.lines([...b.front, ...b.back], { color: GRAY, width: 1.3, dash: "4 5" }) + body(s, faces, dir, { opacity: 0.45 }) + draw(s, { names, dots, center: mid(b.p.A, b.p.G), labels });
  };
  const bottom = { E: q.E, F: [q.F, -4, -20], G: q.G, H: q.H };
  let g = one(200, s1, "(1)〜(3) 高さ 0・5・0・5", { ...bottom, J: [J, -20, -10], L: [L, 22, 6] }, [J, L], [[mid(L, q.H), "5cm", 34, 0]]);
  g += one(700, s2, "(4)〜(6) まん中が5cm", bottom, [O, ...Object.values(m)], [[O, "5cm", 0, -20], [m.GH, "2.5cm", 10, 26], [m.HE, "2.5cm", 44, 2]]);
  g += T(280, 545, "底1＋上の三角形2＋まわり4＝7面", { size: 22 }) + T(800, 545, "底1＋ひし形4＋まわりの三角形4＝9面", { size: 22 });
  await save("WG2016-3_残る立体.png", 1110, 580, g);
}

// 渋渋 2019年 大問2：4つの切り方
{
  const b = box(1);
  const q = named(b, "CDAB", "GHEF");
  const [I, J, K] = [mid(q.C, q.B), mid(q.C, q.D), mid(q.D, q.A)];
  const six = sixFaces(b.p);
  const inA = (pts, from = six) => cutBy(from, pts, q.A);
  const cuts = [[q.H, I, K], [q.B, q.D, q.E], [q.F, I, J]].map((v) => inA(v));
  [3 / 4, 1 / 6, 17 / 24].forEach((v, i) => check(`渋渋2019-2(${i + 1})`, volume(cuts[i].faces), v));
  const half = cutBy(six, [q.B, q.D, q.H], q.A);
  const both = cutBy(half.faces, [q.H, I, K], q.A);
  check("渋渋2019-2(4)", volume(both.faces), 11 / 24);
  const dir = { right: [1, 0], front: [-0.36, 0.4], down: [0, 1] };
  let g = "";
  const put = (i, name, faces, sec, extra) => {
    const [x, y] = [120 + (i % 2) * 560, 100 + Math.floor(i / 2) * 430];
    const s = view(x, y, 210, dir);
    g += T(x + 70, y - 58, name, { size: 24 }) + s.lines([...b.front, ...b.back], { color: GRAY, width: 1.5, dash: "4 5" }) + body(s, faces, dir, { opacity: 0.25 }) + sec.map((f) => s.face(f, { fill: ORANGE, opacity: 0.4, color: ORANGE })).join("") + draw(s, { names: { ...q, ...extra }, dots: Object.values(extra).map((v) => (Array.isArray(v[0]) ? v[0] : v)), center: mid(b.p.A, b.p.G) });
    return [x + 270, y];
  };
  let [x, y] = put(0, "(1) 長方形で切る", cuts[0].faces, [cuts[0].sec], { I: [I, 0, -22], K: [K, 0, 22] });
  g += words(x, y + 60, "のぞくのは三角柱", { size: 21 }) + words(x, y + 92, "1/2×1÷2＝1/4", { size: 21 }) + words(x, y + 134, "1−1/4＝3/4", { size: 22, ...RED });
  [x, y] = put(1, "(2) 三角すいが残る", cuts[1].faces, [cuts[1].sec], {});
  g += words(x, y + 60, "1/2×1÷3", { size: 21 }) + words(x, y + 102, "＝1/6", { size: 22, ...RED });
  [x, y] = put(2, "(3) 台形で切る", cuts[2].faces, [cuts[2].sec], { I: [I, 0, -22], J: [J, -20, -10] });
  g += words(x, y + 40, "Cの方は、大きい", { size: 21 }) + words(x, y + 72, "三角すいの7/8", { size: 21 }) + words(x, y + 112, "1/3×7/8＝7/24", { size: 21 }) + words(x, y + 154, "1−7/24＝17/24", { size: 22, ...RED });
  [x, y] = put(3, "(4) 2つの面で切る", both.faces, [both.sec], { I: [I, 0, -22], K: [K, 0, 22] });
  g += words(x, y + 60, "半分の1/2から", { size: 21 }) + words(x, y + 92, "三角すい1/24を引く", { size: 21 }) + words(x, y + 134, "1/2−1/24＝11/24", { size: 22, ...RED });
  await save("SS2019-2_4つの切り方.png", 1190, 870, g);
}

// 灘 2025年 2日目 大問4
{
  const b = box(6);
  const q = named(b, "DABC", "HEFG");
  const [I, J, K] = [mid(q.D, q.C, 1 / 6), mid(q.A, q.E, 2 / 6), mid(q.G, q.F, 2 / 6)];
  const { faces, sec } = cutBy(sixFaces(b.p), [I, J, K], q.H);
  check("灘2025-4", volume(faces), 92 + 1 / 3);
  const flat2 = (v) => v.slice(0, 2);
  check("灘2025-4(2)", area(sec.map(flat2)) / area([I, J, K].map(flat2)), 31 / 16);
  const s = view(215, 120, 56, { right: [1, 0.12], front: [-0.5, 0.26], down: [0, 1] });
  let g = T(290, 40, "見取り図") + boxCut(s, b, [[sec, YELLOW, 0.55, ORANGE]], { ...q, I: [I, 4, -24], J: [J, -24, 6], K: [K, 8, 26] }, { dots: sec }) + s.lines([[I, J], [J, K], [K, I]], { color: BLUE, dash: "8 6" });
  const t = top({ origin: [750, 150], scale: 62 });
  const cr = [[0, 0], [1, 0], [0, 2]];
  const br = [[6, 6], [6, 2], [4, 6]];
  g += T(936, 40, "真上から見た図（赤＝面までの深さ）") + depthMap(t, 6, 6, [[q.D, "−1", -8, -24], [q.C, "5", -14, -22], [q.B, "8", 24, 26], [q.A, "2", 24, 24]], sec, { extra: [[cr, "1"], [br, "4"]], names: { A: q.A, B: [q.B, 26, -4], C: q.C, D: [q.D, -24, 4], I: [I, 12, -20], J: [J, -20, -16], K: [K, 24, 0] }, dots: [I, J, K, [0, 2], [4, 6]] }) + t.lines([[I, J], [J, K], [K, I]], { color: BLUE, dash: "8 6" });
  g += words(700, 585, "切り口 36−1−4＝31cm²、三角形IJK（青）16cm²", { size: 22 });
  await save("ND2025-4_見取り図と深さ.png", 1240, 620, g);
}

// 渋渋 2008年 大問3：長方形DBFHを取り出す
{
  const b = box(6);
  const q = named(b, "DABC", "HEFG");
  const P = mid(q.A, q.G);
  const Q = mid(q.H, q.F);
  const R = cross(q.D, Q, q.H, q.B);
  check("渋渋2008-3", volume([[q.E, q.F, q.G], [q.E, q.F, P], [q.F, q.G, P], [q.E, q.G, R], [q.E, P, R], [q.G, P, R]]), 24);
  const s = view(190, 120, 52);
  let g = T(300, 40, "見取り図") + boxCut(s, b, [[[q.D, q.B, q.F, q.H], BLUE, 0.15, BLUE], [[q.E, q.G, R], YELLOW, 0.65, ORANGE]], { ...q, R: [R, -4, -26], Q: [Q, 0, 24], P: [P, 22, -6] }, { dots: [P, Q, R] }) + s.lines([[P, q.E], [P, q.F], [P, q.G], [P, q.H]], { width: 2 }) + s.line(q.D, Q, { color: BLUE });
  const t = flat(720, 420, 46);
  const W = 6 * Math.SQRT2;
  const [D, B, H, F] = [[0, 6], [W, 6], [0, 0], [W, 0]];
  const [p2, q2] = [[W / 2, 3], [W / 2, 0]];
  const r2 = cross(D, q2, H, B);
  g += T(915, 40, "青い長方形DBFHを正面から") + draw(t, { fills: [[[D, B, r2], YELLOW, 0.35], [[H, q2, r2], ORANGE, 0.45], [[D, B, F, H], "none", 1, INK]], lines: [[H, B], [D, q2, { color: BLUE }]], dots: [p2, q2, r2], names: { D, B, H, F, P: [p2, 18, -14], Q: [q2, 0, 26], R: [r2, -26, -4] }, labels: [[mid(H, r2), "2", 18, 10, { color: "#1d7a3a" }], [mid(r2, p2), "1", 16, 12, { color: "#1d7a3a" }], [mid(p2, B), "3", 14, 14, { color: "#1d7a3a" }]] });
  await save("SS2008-3_長方形で見る.png", 1190, 600, g);
}

// 灘 2010年 2日目 大問4：真上（軸の方向）から見た正方形
{
  const t = flat(230, 240, 150);
  const V = { E: [-1, 0], F: [0, -1], G: [1, 0], H: [0, 1] };
  let g = T(230, 40, "(2) 軸の真上から見る") + draw(t, { fills: [[arc([0, 0], 1), BLUE, 0.15, BLUE], [Object.values(V), YELLOW, 0.5, INK]], dash: [[V.E, V.G], [V.F, V.H]], dots: [[0, 0]], names: V, labels: [[[0.5, 0], "1", 0, -16]] });
  const s = flat(690, 240, 150);
  const m = mid(V.E, V.F);
  g += T(690, 40, "(3) 辺EFが通るところ") + draw(s, { fills: [[arc([0, 0], 1), YELLOW, 0.5, INK], [arc([0, 0], Math.SQRT1_2), "#fff", 1, INK]], lines: [[V.E, V.F, { color: ORANGE, width: 5 }], [[0, 0], m, { color: BLUE }]], dash: [[[0, 0], V.E]], dots: [[0, 0], V.E, V.F, m], names: { E: V.E, F: V.F }, labels: [[m, "まん中", -46, 18]] });
  g += words(890, 130, "外の円：1×1＝1") + words(890, 175, "内の円：0.5（半分）") + words(890, 240, "正方形EFGHの半分の") + words(890, 275, "面積から、中の円の") + words(890, 310, "半径×半径が出る") + words(890, 370, "通るのは半分だけ", RED);
  check("灘2010-4", Math.hypot(...m) ** 2, 0.5);
  await save("ND2010-4_真上から.png", 1170, 450, g);
}

// 聖光 2024年 大問3：操作ごとの、FGの動き
{
  const p = (n, x) => T(x, 34, n, { weight: 700 });
  const ring = (t, r0, a0, o = {}) => draw(t, { fills: [[[...arc([0, 0], 1, a0, a0 + 90), ...arc([0, 0], r0, a0, a0 + 90).reverse()], ORANGE, 0.45, ORANGE]], lines: [[[-1.45, 0], [1.45, 0]]], dots: [[0, 0]], ...o });
  let g = "";
  const s1 = flat(170, 230, 85);
  g += p("操作1（手前から見る）", 170) + draw(s1, { fills: [[[[0, 0], ...arc([0, 0], 1, 90, 180)], ORANGE, 0.45, ORANGE]], lines: [[[-1.4, 0], [1.4, 0]], [[-1, 0], [0, 0], { width: 6 }]], dots: [[0, 0]], names: { F: [[-1, 0], 0, 24], G: [[0, 0], 0, 24] } }) + T(170, 290, "Gが中心の四分円", { size: 22 }) + T(170, 325, "10×10×3.14÷4＝78.5", { size: 20 });
  const s2 = flat(480, 230, 75);
  const R = Math.SQRT2;
  g += p("操作2（横から見る）", 480) + draw(s2, { fills: [[[...arc([0, 0], R, 45, 135), ...arc([0, 0], 1, 90, 180), ], "none", 0, "none"], [[...arc([0, 0], R, 45, 135), ...arc([0, 0], 1, 0, 90).reverse().map(([x, y]) => [x, y])], "none", 0, "none"]], lines: [[[-1.5, 0], [1.6, 0]]], dash: [[[0, 0], [1, 1]], [[0, 0], [-1, 1]]], labels: [] });
  // FG（手前のたての辺）が O を中心に四分円だけ回る：外の線はF、内の線はG
  const F0 = arc([0, 0], R, 45, 135), G0 = arc([0, 0], 1, 0, 90);
  g += s2.face([...F0, ...G0.slice().reverse()], { fill: ORANGE, opacity: 0.45, color: ORANGE }) + s2.line([1, 0], [1, 1], { width: 6 }) + s2.line([0, 1], [-1, 1], { width: 6 }) + s2.dots([[0, 0]]) + s2.label([1, 1], "F", 20, -8) + s2.label([1, 0], "G", 16, 22) + s2.label([0, 0], "O", 0, 24);
  g += T(480, 290, "大きい四分円 − 小さい四分円", { size: 22 }) + T(480, 325, "（200−100）×3.14÷4＝78.5", { size: 20 });
  const s3 = sketch({ origin: [810, 230], scale: 95, right: [1, 0], front: [-0.5, 0.35], down: [0, 1] });
  const c = arc([0, 0], 1, 90, 180).map(([x, y]) => [x, -y]);
  g += p("操作3（ななめから見る）", 800) + s3.face([...c.map(([x, z]) => [x, 0, z]), ...c.slice().reverse().map(([x, z]) => [x, -1, z])], { fill: ORANGE, opacity: 0.45, color: ORANGE }) + s3.line([0, 0.4, 0], [0, -1.5, 0], { color: BLUE, dash: "8 6" }) + s3.line([0, 0, -1], [0, -1, -1], { width: 6 }) + s3.line([-1, 0, 0], [-1, -1, 0], { width: 6 }) + s3.label([0, 0, -1], "G", -16, -16) + s3.label([0, -1, -1], "F", 16, -14);
  g += T(800, 290, "円柱の側面の1/4", { size: 22 }) + T(800, 325, "20×3.14÷4×10＝157", { size: 20 });
  const s4 = flat(1110, 230, 85);
  g += p("操作4（横から見る）", 1110) + draw(s4, { fills: [[[[0, 0], ...arc([0, 0], 1, 90, 180)], ORANGE, 0.45, ORANGE]], lines: [[[-1.4, 0], [1.4, 0]], [[-1, 0], [0, 0], { width: 6 }]], dots: [[0, 0]], names: { F: [[-1, 0], 0, 24], G: [[0, 0], 0, 24] } }) + T(1110, 290, "Gが中心の四分円", { size: 22 }) + T(1110, 325, "78.5", { size: 20 });
  check("聖光2024-3", 78.5 * 3 + 157, 392.5);
  await save("SK2024-3_FGの動き.png", 1280, 360, g);
}
// 聖光 2024年 大問3：頂点の場所のうつりかわり
{
  // [右, 手前, 上]。O が原点
  const V = { A: [-1, 0, 1], B: [-1, 1, 1], C: [0, 1, 1], D: [0, 0, 1], E: [-1, 0, 0], F: [-1, 1, 0], G: [0, 1, 0], H: [0, 0, 0] };
  const ops = [([x, y, z]) => [z, y, -x], ([x, y, z]) => [x, -z, y], ([x, y, z]) => [-z, y, x], ([x, y, z]) => [x, z, -y]];
  const end = Object.fromEntries(Object.entries(V).map(([k, v]) => [k, Object.entries(V).find(([, w]) => near(w, ops.reduce((q, f) => f(q), v)))[0]]));
  if (end.F !== "A" || end.G !== "E" || Object.entries(end).filter(([a, b]) => a === b).map((v) => v[0]).join("") !== "BH") throw new Error("聖光2024-3" + JSON.stringify(end));
  let g = "";
  ["はじめ", "操作1のあと", "操作2のあと", "操作3のあと", "操作4のあと"].forEach((n, i) => {
    const s = view(155 + i * 250, 215, 76, { right: [1, 0], front: [-0.42, 0.42], down: [0, 1] });
    const at = (v) => [v[0], v[1], -v[2]];
    const now = Object.fromEntries(Object.entries(V).map(([k, v]) => [k, at(ops.slice(0, i).reduce((q, f) => f(q), v))]));
    const fs = ["ABCD", "EFGH", "ABFE", "BCGF", "CDHG", "DAEH"].map((f) => [...f].map((k) => now[k]));
    g += s.face([[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]], { fill: GRAY, opacity: 0.12, color: GRAY, width: 1.5 }) + s.lines([[[-1, 0, 0], [1, 0, 0]], [[0, -1, 0], [0, 1, 0]]], { color: GRAY, width: 1.5 }) + body(s, fs, { right: [1, 0], front: [-0.42, 0.42], down: [0, 1] }, { opacity: 0.25 });
    for (const k of "FGBH") g += s.dots([now[k]], k === "F" ? ORANGE : k === "G" ? BLUE : INK) + s.label(now[k], k, k === "H" ? 14 : -14, k === "H" ? 16 : -14, { size: 24, color: k === "F" ? ORANGE : k === "G" ? BLUE : INK });
    g += T(150 + i * 250, 34, n, { size: 22, weight: 700 });
  });
  await save("SK2024-3_頂点の場所.png", 1290, 310, g);
}

// 灘 2019年 2日目 大問3：横から見た図と、かげ
{
  const t = flat(330, 200, 13);
  let g = T(210, 30, "横から見た図") + draw(t, { fills: [[[[-10, 0], [-10, 10], [0, 10], [0, 0]], GRAY, 0]], lines: [[[-22, 0], [0, 0]], [[0, 0], [0, 12]], [[-20, 10], [-20, 0], { dash: "6 5" }], [[-10, 0], [-10, 10], { color: ORANGE, width: 6 }]], thin: [[[-20, 10], [0, 10]], [[-20, 10], [0, 0]]], dots: [[-20, 10]], names: { F: [[-20, 10], 0, -22], "B": [[-20, 0], 0, 22], A: [[-10, 0], 0, 22], E: [[0, 0], 0, 22] }, labels: [[[-15, 0], "10", 0, 22], [[-5, 0], "10", 0, 22], [[0, 9], "かべ", 34, 0]] });
  g += T(210, 262, "Bからかべまでは、BからAまでの2倍", { size: 20 }) + T(210, 290, "→ かべでは、はばも高さの差も2倍", { size: 20, ...RED });
  const panel = (x, name, wall, floor, W, o = []) => {
    const w = top({ origin: [x, 170], scale: 8.5 });
    const line = (a, b) => w.line(a, b, { color: GRAY, width: 1 });
    let k = T(x + W * 4.25, 30, name);
    for (let i = 0; i <= W; i += 5) k += line([i, -15], [i, 0]) + line([i, 3], [i, 25]);
    for (const y of [-15, -10, -5, 0]) k += line([0, y], [W, y]);
    for (const y of [3, 8, 13, 18, 23]) k += line([0, y], [W, y]);
    k += w.face(wall.map(([a, h]) => [a, -h]), { fill: YELLOW, opacity: 0.65, color: INK }) + w.face(floor.map(([a, y]) => [a, y + 3]), { fill: ORANGE, opacity: 0.5, color: INK }) + w.face(rectP(0, 13, 10, 10), { color: INK }) + w.line([0, 0], [W, 0], { width: 4 }) + w.line([0, 3], [W, 3], { width: 4 });
    [["A", 0, 13, -14, 0], ["B", 0, 23, -14, 6], ["C", 10, 23, 14, 6], ["D", 10, 13, 14, 12], ["E", 0, 0, -14, 12]].forEach(([n, a, b, c, d]) => (k += w.label([a, b], n, c, d, { size: 21 })));
    return k + o.map(([a, h, s]) => w.label([a, -h], s, 0, 0, { size: 21 })).join("") + T(x + W * 4.25, 405, `かべ ${area(wall)}　ゆか ${area(floor)}`, { size: 22 });
  };
  const f3 = [[0, 10], [10, 0], [30, 0], [10, 20], [10, 10]];
  check("灘2019-3", area(f3) + area([[10, 0], [30, 0], [20, 10]]), 350);
  g += panel(450, "(1)", [[0, 0], [20, 0], [20, 10], [0, 10]], [[0, 10], [10, 10], [20, 0], [0, 0]], 25) + panel(710, "(2)", [[5, 0], [15, 0], [10, 10]], [[0, 10], [10, 10], [15, 0], [5, 0]], 25) + panel(970, "(3)", [[10, 0], [30, 0], [20, 10]], f3, 35);
  await save("ND2019-3_かげ.png", 1300, 435, g);
}

// 渋渋 2006年 大問6：段ごとにくりぬいたマス
{
  const cut = (x, y, z) => ((x === 1 || x === 2) && (z === 1 || z === 2) ? 1 : 0) || (x === 0 && y === 0 ? 2 : 0) || (z === 1 && (y === 1 || y === 2) ? 3 : 0);
  let [n, red, all] = [0, 0, 0];
  for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) {
    if (cut(x, y, z)) continue;
    n++;
    for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      const [u, v, w] = [x + a, y + b, z + c];
      const out = [u, v, w].some((k) => k < 0 || k > 3);
      if (out) red++;
      if (out || cut(u, v, w)) all++;
    }
  }
  check("渋渋2006-6(1)", red * 4, 296); check("渋渋2006-6(2)", n * 8, 320); check("渋渋2006-6(3)", all * 4, 464);
  let g = "";
  const col = [null, ORANGE, BLUE, YELLOW];
  for (let z = 0; z < 4; z++) {
    const t = top({ origin: [50 + z * 270, 80], scale: 50 });
    let left = 0;
    for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { const c = cut(x, y, z); left += !c; g += t.face(rectP(x, y, 1, 1), { fill: c ? col[c] : "#fff", opacity: 0.55, color: INK, width: 2 }); }
    g += T(150 + z * 270, 40, `${z + 1}段目`) + T(150 + z * 270, 305, `のこり ${left}個`, { size: 22 });
  }
  g += T(560, 355, "どの図も下が手前。オレンジ＝前から、青＝上から、黄色＝右から（もう穴になっているマスは、数えない）", { size: 21 });
  await save("SS2006-6_段ごと.png", 1130, 380, g);
}

// 早大学院 2023年 大問2：切り口の正三角形と正六角形
{
  const b = box(1);
  const { p } = b;
  const s = view(120, 110, 200, { right: [1, 0], front: [-0.4, 0.4], down: [0, 1] });
  const hex = [[p.B, p.C], [p.C, p.D], [p.D, p.H], [p.H, p.E], [p.E, p.F], [p.F, p.B]].map(([a, c]) => mid(a, c));
  let g = T(180, 40, "立方体の切り口") + draw(s, { fills: [[[p.B, p.D, p.E], ORANGE, 0.4, ORANGE], [hex, BLUE, 0.35, BLUE]], lines: [...b.front, [p.A, p.G, { color: INK, dash: "3 5" }]], dash: b.back, names: { A: p.A, B: p.B, C: [p.C, 24, 0], D: p.D, E: [p.E, -20, -8], F: p.F, G: p.G, H: p.H, M: [hex[0], 0, 22] } });
  const h = Math.sqrt(3) / 2;
  const t = flat(560, 330, 110);
  const tri = [[-1, 0], [1, 0], [0, 2 * h]];
  g += T(560, 40, "P：1辺2の正三角形") + draw(t, { fills: [[tri, ORANGE, 0.4, INK]], thin: [[[-0.5, h], [0.5, h]], [[-0.5, h], [0, 0]], [[0.5, h], [0, 0]]], lines: [[[0, (2 * h) / 3], [0, 2 * h], { color: "#1d7a3a", width: 4 }]], dots: [[0, (2 * h) / 3]] }) + T(560, 375, "小さい正三角形 4個分", { size: 22 });
  const u = flat(900, 235, 110);
  const hx = arc([0, 0], 1, 0, 300, 5);
  g += T(900, 40, "Q：1辺1の正六角形") + draw(u, { fills: [[hx, BLUE, 0.35, INK]], thin: hx.map((q) => [[0, 0], q]), lines: [[[0, 0], hx[0], { color: "#1d7a3a", width: 4 }]], dots: [[0, 0]], labels: [[[0.5, 0], "1", 0, -16]] }) + T(900, 375, "小さい正三角形 6個分", { size: 22 }) + T(730, 420, "緑の線が、回したときの円の半径", { size: 22, color: "#1d7a3a" });
  await save("WG2023-2_切り口.png", 1060, 450, g);
}

// 灘 2006年 2日目 大問5：3つの切り口
{
  const b = box(3);
  const { p } = b;
  const dir = { right: [1, 0], front: [-0.42, 0.4], down: [0, 1] };
  let g = "";
  const panel = (x, name, faces, sec, want, labels) => {
    check(`灘2006-5${name}`, volume(faces), want);
    const s = view(x, 110, 62, dir);
    g += T(x + 75, 34, name) + s.lines([...b.front, ...b.back], { color: GRAY, width: 1.5 }) + body(s, faces, dir, { fill: GRAY, opacity: 0.15 }) + s.face(sec, { fill: YELLOW, opacity: 0.65, color: ORANGE }) + draw(s, { labels, names: { "": p.A } });
  };
  const L = (x, y, h) => [x, y, 3 - h];
  const q1 = [L(0, 0, 3), L(0, 3, 2), L(3, 3, 1), L(3, 0, 2)];
  panel(120, "①", [q1, [p.E, p.F, p.G, p.H], [q1[0], q1[1], p.F, p.E], [q1[1], q1[2], p.G, p.F], [q1[2], q1[3], p.H, p.G], [q1[3], q1[0], p.E, p.H]], q1, 18, [[mid(q1[1], p.F), "2", -16, 0], [mid(q1[2], p.G), "1", 16, 0], [mid(q1[3], p.H), "2", 16, 0], [mid(q1[0], p.E), "3", 16, 0]]);
  const [u, v, w, z] = [p.D, p.B, [2, 3, 3], [3, 2, 3]];
  panel(490, "②", [[p.A, p.B, p.D], [p.E, p.F, w, z, p.H], [p.A, p.B, p.F, p.E], [p.B, p.F, w], [p.D, p.H, z], [p.A, p.D, p.H, p.E], [u, v, w, z]], [u, v, w, z], 20.5, [[mid(w, p.G), "1", 0, 20], [mid(z, p.G), "1", 20, 4], [mid(p.C, p.B), "3", 0, 18], [mid(p.C, p.D), "3", 20, 4]]);
  const [a, c, d] = [L(0, 0, 3), L(0, 3, 1.2), L(3, 0, 1.2)];
  const s3 = [a, c, w, z, d];
  panel(860, "③", [s3, [p.E, p.F, w, z, p.H], [a, c, p.F, p.E], [c, p.F, w], [d, z, p.H], [a, d, p.H, p.E]], s3, 10.9, [[mid(c, p.F), "1.2", -24, 0], [mid(d, p.H), "1.2", 24, 0], [mid(a, p.E), "3", 16, 0], [mid(p.F, w), "2", 0, 20], [mid(p.H, z), "2", 20, 8]]);
  await save("ND2006-5_見取り図.png", 1130, 400, g);
}

// 渋渋 2022年 大問1(6)：左がわを軸で折り返す
{
  const t = flat(330, 400, 14);
  const poly = [[-15, 0], [-15, 6], [3, 24], [9, 24], [9, 0]];
  let g = T(290, 34, "もとの図") + draw(t, { fills: [[[[-15, 0], [-15, 6], [0, 21], [0, 0]], BLUE, 0.3], [[[0, 0], [0, 21], [3, 24], [9, 24], [9, 0]], ORANGE, 0.45], [poly, "none", 1, INK]], lines: [[[0, 26], [0, -2], { color: BLUE, dash: "8 6", width: 2 }]], labels: [[[-15, 3], "6", -20, 0], [[-7.5, 0], "15", 0, 22], [[4.5, 0], "9", 0, 22], [[0, 10], "21", -20, 0], [[9, 12], "24", 24, 0]] });
  const s = flat(620, 400, 14);
  g += T(720, 34, "左を右へ折り返す") + draw(s, { fills: [[[[0, 0], [0, 21], [3, 24], [9, 24], [9, 0]], ORANGE, 0.45, INK], [[[9, 0], [9, 12], [15, 6], [15, 0]], BLUE, 0.35, INK]], dash: [[[0, 21], [9, 12]]], lines: [[[0, 26], [0, -2], { color: BLUE, dash: "8 6", width: 2 }]], labels: [[[4.5, 12], "ア", -8, 40, { size: 26 }], [[12, 4], "イ", 0, 0, { size: 26 }], [[4.5, 0], "9", 0, 22], [[12, 0], "6", 0, 22], [[9, 12], "12", 20, -8], [[15, 6], "6", 18, 0]] });
  check("渋渋2022-1(6)", 9 * 9 * 24 - 9 + (15 * 15 * 6 + 1125) - (9 * 9 * 12 + 243), 3195);
  await save("SS2022-1-6_折り返し.png", 1300, 450, g + words(870, 120, "ア：円柱から、上のくぼみを引く") + words(870, 155, "　　1944−9＝1935") + words(870, 215, "イ：左だけの立体から、半径9cmの") + words(870, 250, "　　内がわを引く") + words(870, 285, "　　2475−1215＝1260") + words(870, 345, "合わせて 3195（×3.14）", RED));
}

// 早大学院 2021年 大問4：面の中の見えるところ
{
  const h = Math.sqrt(3) / 2;
  const P = (i, j) => [i + j / 2, j * h]; // 三角の方眼
  const thin = [[P(1, 0), P(0, 1)], [P(2, 0), P(0, 2)], [P(1, 0), P(1, 2)], [P(2, 0), P(2, 1)], [P(0, 1), P(2, 1)], [P(0, 2), P(1, 2)]];
  const big = [P(0, 0), P(3, 0), P(0, 3)];
  const t = flat(60, 330, 85);
  const down = [P(1, 1), P(1, 0).map((v, i) => (i ? 0 : 1)), P(2, 0)];
  let g = T(190, 34, "(1) 星形は12個分") + draw(t, { fills: [[big, YELLOW, 0.4, INK], [down.length ? [P(1, 0), P(2, 0), [1.5, -h]] : [], ORANGE, 0.5, INK], [[P(0, 1), P(0, 2), P(-1, 2)], ORANGE, 0.5, INK], [[P(2, 1), P(1, 2), P(2, 2)], ORANGE, 0.5, INK]], thin });
  const s = flat(470, 330, 85);
  g += T(600, 34, "(2)① 側面の三角形") + draw(s, { fills: [[[P(0, 0), P(1, 0), P(0, 3)], YELLOW, 0.55]], lines: [[big[0], big[1]], [big[1], big[2]], [big[2], big[0]], [P(0, 3), P(1, 0)], [P(0, 3), P(2, 0)]], names: { M: [P(0, 3), 0, -20] }, labels: [[[0.5, 0], "1", 0, 22], [[1.5, 0], "1", 0, 22], [[2.5, 0], "1", 0, 22]] }) + T(600, 400, "1つ＝9÷3＝3", { size: 22 });
  const u = flat(880, 330, 85);
  const mid1 = [1.5, h];
  const hid = [mid1, P(0, 2), P(1, 2)];
  check("早大学院2021-4", Math.hypot(...sub(hid[1], hid[2])), 1);
  check("早大学院2021-4面積", (area(big) - area(hid) * 2) / (area(big) / 9), 7);
  g += T(1010, 34, "(2)② 1つの面で見えるところ") + draw(u, { fills: [[big, YELLOW, 0.5, INK], [hid, GRAY, 0.7, INK], [[P(0, 2), P(1, 2), P(0, 3)], GRAY, 0.7, INK]], dash: [[P(0, 1), P(2, 1)]], names: { M: [P(0, 3), 0, -20] } }) + T(1010, 400, "灰色2個分がかくれる → 9−2＝7", { size: 22 });
  await save("WG2021-4_三角の方眼.png", 1230, 430, g);
}

// 渋渋 2012年 大問4：段ごとの切り口と、斜線の立方体
{
  // かどからのきょり u（左へ）・v（おくへ）・w（下へ）
  const pass = (x, y, z, W, D, H) => { const lo = x / W + y / D + z / H; const hi = (x + 1) / W + (y + 1) / D + (z + 1) / H; return lo < 1 - 1e-9 && hi > 1 + 1e-9; };
  let n = 0;
  let g = T(300, 34, "(2) 段ごとの上から見た図（下が手前）");
  for (let z = 0; z < 3; z++) {
    const t = top({ origin: [40 + z * 190, 100], scale: 70 });
    for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) { const c = pass(x, y, z, 2, 2, 3); n += c; g += t.face(rectP(1 - x, 1 - y, 1, 1), { fill: c ? YELLOW : "#fff", opacity: 0.5, color: INK, width: 2 }); }
    const a = 2 * (1 - z / 3), b = 2 * (1 - (z + 1) / 3);
    g += t.line([2 - a, 2], [2, 2 - a], { color: ORANGE, width: 4 }) + (b > 0.01 ? t.line([2 - b, 2], [2, 2 - b], { color: BLUE, width: 4, dash: "8 6" }) : "") + T(110 + z * 190, 72, `${z + 1}段目`, { size: 22 }) + T(110 + z * 190, 270, `${[0, 1].flatMap((x) => [0, 1].map((y) => pass(x, y, z, 2, 2, 3))).filter(Boolean).length}個`, { size: 22 });
  }
  check("渋渋2012-4", n, 7);
  g += T(300, 310, "オレンジ＝段の上の線、青＝段の下の線、黄色＝切られる", { size: 20 });
  const b = box(1);
  const { p } = b;
  const dir = { right: [1, 0], front: [-0.4, 0.4], down: [0, 1] };
  const s = view(760, 110, 160, dir);
  const k = [mid(p.C, p.B, 1 / 2), mid(p.C, p.D, 1 / 3), mid(p.C, p.G, 2 / 3)];
  check("渋渋2012-4(3)", volume([[p.C, k[0], k[1]], [p.C, k[1], k[2]], [p.C, k[0], k[2]], k]), 1 / 54);
  g += T(800, 34, "(3) 斜線の立方体") + draw(s, { fills: [[k, YELLOW, 0.65, ORANGE]], lines: b.front, dash: b.back, labels: [[mid(p.C, k[0]), "1/2", 0, -18], [mid(p.C, k[1]), "1/3", 28, 4], [mid(p.C, k[2]), "2/3", 26, 10]] });
  await save("SS2012-4_段ごと.png", 1010, 370, g);
}

// 灘 2021年 2日目 大問5：高さごとの切り口と、三角すいから引く形
{
  const N = 240;
  const inQ = (x, y, h) => x + y < h && !(x > 1 && y > 1 && x < 5 && y < 5) && !(h > 2 && h < 4 && ((y < 1 && x > 2 && x < 4) || (x < 1 && y > 2 && y < 4)));
  let v = 0;
  for (let k = 0; k < 60; k++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) v += inQ(((i + 0.5) * 6) / N, ((j + 0.5) * 6) / N, (k + 0.5) / 10);
  if (Math.abs((v * 36) / N / N / 10 - 23) > 0.1) throw new Error("灘2021-5：" + (v * 36) / N / N / 10);
  let g = "";
  const polys = [[4, [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]]], [3, [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]]], [2, [[0, 0], [2, 0], [0, 2]]]];
  polys.forEach(([h, pl], i) => {
    const t = flat(40 + i * 290, 300, 40);
    const m = ([x, y]) => [6 - x, y];
    g += T(160 + i * 290, 34, `高さ${h}cm`) + t.grid(6, 6) + t.face([[1, 1], [5, 1], [5, 5], [1, 5]], { fill: GRAY, opacity: 0.2, color: GRAY }) + (h > 2 ? t.face([[2, 0], [4, 0], [4, 1], [2, 1]].map((q) => q), { fill: BLUE, opacity: 0.2, color: BLUE }) + t.face([[5, 2], [6, 2], [6, 4], [5, 4]], { fill: BLUE, opacity: 0.2, color: BLUE }) : "") + t.face(pl.map(m), { fill: YELLOW, opacity: 0.8, color: INK }) + t.line([6 - h, 0], [6, h], { color: ORANGE, width: 3, dash: "8 6" }) + t.line([0, 0], [6, 0], { width: 5 }) + t.label([6, 0], "B", 10, 22);
  });
  g += words(900, 90, "黄色＝切り口（答え）", { size: 22 }) + words(900, 130, "オレンジ＝切る平面の線", { size: 22 }) + words(900, 170, "灰色＝たての穴", { size: 22 }) + words(900, 210, "青＝まど（高さ2〜4cm）", { size: 22 }) + words(900, 270, "4cmと3cmは同じ形", RED);
  await save("ND2021-5_高さごと.png", 1190, 350, g);
}

// 聖光 2014年 大問4：真上から見た図と、三角の穴の重なり
{
  let g = "";
  const t = top({ origin: [40, 80], scale: 38 });
  g += T(154, 34, "(1) 真上から") + draw(t, { fills: [[[[0, 6], [6, 6], [6, 0]], YELLOW, 0.45], [rectP(2, 0, 2, 6), "#fff", 1, GRAY], [rectP(2, 0, 2, 6), GRAY, 0.25, GRAY], [rectP(0, 0, 6, 6), "none", 1, INK]], lines: [[[0, 6], [6, 0], { color: BLUE, width: 4 }]], dots: [[3, 3]], names: { A: [0, 6], B: [6, 6], C: [6, 0], D: [0, 0] } });
  const u = top({ origin: [370, 80], scale: 38 });
  g += T(484, 34, "(2) 真上から") + draw(u, { fills: [[rectP(0, 0, 6, 6), "none", 1, INK], [rectP(2, 0, 2, 6), GRAY, 0.25, GRAY], [rectP(0, 2, 6, 2), BLUE, 0.2, BLUE], [rectP(2, 2, 2, 2), ORANGE, 0.55, ORANGE]], names: { A: [0, 6], B: [6, 6], C: [6, 0], D: [0, 0] }, labels: [[[3, 5], "四角"], [[5, 3], "円"], [[3, 3], "2cm"]] }) + T(484, 350, "オレンジ＝重なり", { size: 22 });
  let v = 0; for (let i = 0; i < 1000; i++) v += ((2 - (i + 0.5) / 500) ** 2) / 500;
  if (Math.abs(v - 8 / 3) > 1e-4) throw new Error("聖光2014-4");
  const dir = { right: [1, 0], front: [-0.4, 0.4], down: [0, 1] };
  const s = view(780, 130, 95, dir);
  const q = box(2).p; // 右の穴は手前ほどせまい：右・おくの角の真上に頂点
  const [e, f, h2, h] = [q.E, q.F, q.G, q.H];
  const slice = (z) => { const w = 2 - z; return [[2 - w, 0, 2 - z], [2 - w, w, 2 - z], [2, w, 2 - z], [2, 0, 2 - z]]; };
  void slice;
  const sl = (z) => { const w = 2 - z; const k = 2 - z; return [[2 - w, 2 - w, k], [2 - w, 2, k], [2, 2, k], [2, 2 - w, k]]; };
  g += T(840, 34, "(3) 重なりは四角すい") + s.lines([...box(2).front, ...box(2).back], { color: GRAY, width: 1.5 }) + body(s, [[e, f, h2, h], [e, f, q.C], [f, h2, q.C], [h2, h, q.C], [h, e, q.C]], dir, { fill: ORANGE, opacity: 0.35 }) + s.face(sl(1), { fill: YELLOW, opacity: 0.8, color: INK }) + s.label([1.5, 1.5, 1], "1×1", 0, 0, { size: 20 }) + T(840, 420, "高さごとの切り口は、いつも正方形", { size: 22 }) + T(840, 452, "2×2×2÷3＝8/3", { size: 22, ...RED });
  await save("SK2014-4_重なり.png", 1090, 480, g);
}

// 灘 2024年 2日目 大問3：下へのばした三角すい
{
  const b = box(20);
  const q = named(b, "JGHI", "NKLM");
  const [P, Q, R] = [mid(q.G, q.J, 10 / 20), mid(q.G, q.H, 15 / 20), mid(q.K, q.L, 3 / 20)];
  const X = cross(Q, R, q.G, q.K);
  const S = cross(P, X, q.K, q.N);
  check("灘2024-3", volume([[q.G, P, Q], [q.G, P, X], [q.G, Q, X], [P, Q, X]]), 625);
  check("灘2024-3深さ", X[2], 25); check("灘2024-3 KS", 20 - S[1], 2);
  const s = view(170, 100, 15);
  let g = T(300, 34, "平面PQRと、下へのばした三角すい") + boxCut(s, b, [[[q.K, R, X, S], ORANGE, 0.5, ORANGE], [[P, Q, R, S], YELLOW, 0.6, ORANGE]], { ...q, P: [P, -18, -10], Q: [Q, 4, -20], R: [R, 18, 18], S: [S, 24, -4], ア: [X, 0, 22] }, { dots: [P, Q, R, S, X] }) + s.line(q.K, X, { dash: "7 6", color: ORANGE });
  const t = flat(620, 460, 60);
  g += T(770, 34, "(1) 折る前の正方形") + draw(t, { fills: [[rectP(0, 0, 5, 5), "none", 1, INK], [[[0, 0], [5, 2], [3, 5]], YELLOW, 0.5, INK]], names: { A: [0, 0], B: [5, 0], C: [5, 5], D: [0, 5], E: [[5, 2], 20, 0], F: [[3, 5], 0, -20] }, labels: [[[1.5, 5], "3", 0, -18], [[4, 5], "2", 0, -18], [[5, 3.5], "3", 20, 0], [[5, 1], "2", 20, 0], [[2.6, 2.4], "9.5cm²"]] });
  g += words(990, 200, "折ると 2・3・5cm") + words(990, 240, "左の三角すいは") + words(990, 275, "10・15・25cm") + words(990, 330, "ちょうど5倍の形", RED);
  await save("ND2024-3_のばした三角すい.png", 1220, 650, g);
}

// 聖光 2018年 大問5：真上から見た図と、はみ出す三角すい
{
  const t = flat(60, 390, 30);
  let g = T(210, 34, "(1) 真上から見た図") + draw(t, { fills: [[rectP(0, 0, 10, 10), "none", 1, INK]], lines: [[[0, 0], [10, 5], { color: BLUE }], [[6, 3], [10, 10], { color: ORANGE }]], dots: [[6, 3], [9, 8.25], [10, 5]], names: { "A(E)": [[0, 0], 8, 24], "B(F)": [[10, 0], 0, 24], "C(G)": [[10, 10], 0, -20], "D(H)": [[0, 10], 8, -20], M: [[10, 5], 20, 0], Q: [[6, 3], -4, -20], R: [[9, 8.25], -20, 0] }, labels: [[[3, 0], "6cm", 0, 22], [[6, 1.5], "3cm", 26, 4]], dash: [[[6, 0], [6, 3]]] });
  const u = flat(480, 425, 21);
  g += T(590, 34, "(3) 8秒の三角すいの底") + draw(u, { fills: [[[[0, 0], [8, 0], [3, 10], [0, 10]], YELLOW, 0.5], [[[0, 10], [3, 10], [0, 16]], ORANGE, 0.5], [rectP(0, 0, 10, 10), "none", 1, INK]], lines: [[[8, 0], [0, 16]], [[0, 10], [0, 16]]], names: { A: [[0, 0], -16, 14], B: [[10, 0], 16, 14], D: [[0, 10], -20, 0] }, labels: [[[4, 0], "8cm", 0, 22], [[0, 13], "6cm", -34, 0], [[1.5, 10], "3cm", 4, 20], [[0, 5], "10cm", -36, 0]] });
  check("聖光2018-5", (8 * 16 * 8) / 6 - (3 * 6 * 3) / 6, 161 + 2 / 3);
  g += words(790, 130, "大きい三角すい") + words(790, 165, "8×16÷2×8÷3＝512/3", { size: 22 }) + words(790, 225, "はみ出す三角すい（オレンジ）") + words(790, 260, "6cm・3cm・深さ3cm", { size: 22 }) + words(790, 293, "6×3÷2×3÷3＝9", { size: 22 }) + words(790, 353, "512/3−9＝161 2/3", RED);
  await save("SK2018-5_真上から.png", 1150, 470, g);
}

// 灘 2007年 2日目 大問4：段ごとに切られるマス
{
  const cutN = (a, b, c, d) => (x, y, z) => { const k = [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, 1].map((l) => a * (x + i) + b * (y + j) + c * (z + l) - d))); return Math.min(...k) < -1e-9 && Math.max(...k) > 1e-9; };
  const p1 = cutN(1, -1, -1, -4); // A(0,0,0) B(0,4,4) D(4,0,4)
  const eq = (f, pts) => pts.forEach((p) => { if (Math.abs(f(...p)) > 1e-9) throw new Error("灘2007-4の平面"); });
  // ① x+(4−…)：B の真うしろの下のかど(0,0,4)から x＋y＋(4−z)＝4
  const c1 = cutN(1, 1, -1, 0), c2 = cutN(1, 1, -1, 2), c3 = cutN(1, 1, -2, 0);
  void p1;
  eq((x, y, z) => x + y - z, [[0, 0, 0], [0, 4, 4], [4, 0, 4]]);
  eq((x, y, z) => x + y - z - 2, [[0, 2, 0], [0, 4, 2], [2, 4, 4]]);
  eq((x, y, z) => x + y - 2 * z, [[0, 0, 0], [0, 4, 2], [4, 4, 4]]);
  let g = "";
  let row = 0;
  for (const [name, f, want] of [["①", c1, 16], ["②", c2, 24]]) {
    let n = 0;
    g += T(40, 130 + row * 215, name, { weight: 700 });
    for (let z = 0; z < 4; z++) {
      const t = top({ origin: [80 + z * 185, 60 + row * 215], scale: 36 });
      let m = 0;
      for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { const c = f(x, y, z); m += c; g += t.face(rectP(x, y, 1, 1), { fill: c ? YELLOW : "#fff", opacity: 0.55, color: INK, width: 1.5 }); }
      n += m;
      const k0 = z + (row ? 2 : 0);
      const seg = (k) => (k <= 4 ? [[0, k], [k, 0]] : [[k - 4, 4], [4, k - 4]]);
      for (const [k, c] of [[k0, ORANGE], [k0 + 1, BLUE]]) if (k > 0 && k < 8) g += t.line(...seg(k), { color: c, width: 4, dash: c === BLUE ? "8 6" : undefined });
      g += T(152 + z * 185, 40 + row * 215, `${z + 1}段目　${m}個`, { size: 21 });
    }
    check("灘2007-4" + name, n, want);
    row++;
  }
  g += T(440, 455, "オレンジ＝段の上の線、青＝段の下の線。その間のマスが切られる", { size: 21 });
  const t = top({ origin: [890, 90], scale: 66 });
  let [one, two] = [0, 0];
  for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) {
    const c = [0, 1, 2, 3].filter((z) => c3(x, y, z)).length;
    c === 1 ? one++ : two++;
    g += t.face(rectP(x, y, 1, 1), { fill: c === 1 ? YELLOW : BLUE, opacity: 0.4, color: INK, width: 1.5 }) + (c === 2 ? t.line([x + 1, y], [x, y + 1], { color: INK, width: 2.5 }) : "");
  }
  if (one !== 8 || two !== 8) throw new Error("灘2007-4(2)");
  g += T(1022, 40, "(2) 真上から見た図") + T(1022, 385, "黄色：1個の中だけ → ひし形", { size: 21 }) + T(1022, 420, "青：線で2個に分かれる → 三角形2つ", { size: 21 });
  await save("ND2007-4_段ごと.png", 1230, 485, g);
}

// 灘 2020年 2日目 大問5：四角すいC-PQRSと、切る平面
{
  const b = box(6);
  const q = named(b, "ABCD", "EFGH");
  const [P, Q, R, S] = [mid(q.A, q.B), mid(q.F, q.G), mid(q.G, q.H), mid(q.A, q.D)];
  const pyr = [[P, Q, R, S], [q.C, P, Q], [q.C, Q, R], [q.C, R, S], [q.C, S, P]];
  check("灘2020-5(1)", volume(pyr), 54);
  const c2 = cutBy(pyr, [q.A, q.B, q.G], Q); check("灘2020-5(2)", volume(c2.faces), 9);
  const c3 = cutBy(pyr, [q.B, q.D, q.F], Q); check("灘2020-5(3)", volume(c3.faces), 42);
  const dir = { right: [1, 0], front: [-0.42, 0.36], down: [0, 1] };
  const s = view(170, 100, 48, dir);
  const names = { ...q, P: [P, -20, -8], Q: [Q, 0, 24], R: [R, 22, 6], S: [S, 0, -20] };
  let g = T(260, 34, "四角すい C-PQRS") + boxCut(s, b, [], names, { dots: [P, Q, R, S] }) + body(s, pyr, dir, { fill: YELLOW, opacity: 0.4 });
  const t = flat(580, 390, 46);
  g += T(710, 34, "(2) 平面ABGHを真横から") + draw(t, { fills: [[rectP(0, 0, 6, 6), "none", 1, INK]], lines: [[[0, 6], [6, 0], { color: BLUE, width: 4 }], [[6, 6], [3, 0], { color: ORANGE, width: 4 }]], dots: [[4, 2], [3, 0]], names: { "A・B": [[0, 6], 0, -20], "C・D": [[6, 6], 0, -20], "G・H": [[6, 0], 0, 22], "E・F": [[0, 0], 0, 22], Q: [[3, 0], 0, 22] }, labels: [[[5, 4], "2", 18, 0], [[3.5, 1], "1", 18, 6]] }) + T(720, 465, "CQ は 2：1 に切られる", { size: 22, ...RED });
  const u = flat(960, 390, 46);
  const W = 6;
  const f = c3.sec.map((p) => [(p[0] / 6) * W, 6 - p[2]]);
  check("灘2020-5(3)面積", area(f) / 36, 5 / 24);
  g += T(1100, 34, "(3) 長方形BFHDの中の切り口") + draw(u, { fills: [[rectP(0, 0, 6, 6), BLUE, 0.12, INK], [f, YELLOW, 0.7, ORANGE]], names: { B: [0, 6], D: [6, 6], F: [0, 0], H: [6, 0] }, labels: [[[3, 6], "2", 0, -18], [[3, 3], "3", 0, 20], [[0, 3], "", 0, 0]] }) + T(1100, 465, "BDを6とすると、上2・下3・高さ半分", { size: 21 });
  await save("ND2020-5_切り口.png", 1300, 530, g);
}

// 聖光 2013年 大問2：断面が通るところ
{
  const t = flat(190, 420, 24);
  const [H, K] = [[[0, 0], [4, 0], [4, 10], [11, 10], [7, 15], [0, 15]], [[-4, 0], [4, 0], [4, 10], [11, 10], [7, 15], [0, 15], [-4, 10]]];
  check("聖光2013-2", area(H), 85);
  let g = T(260, 30, "(1) 三角形AOC") + draw(t, { fills: [[rectP(0, 0, 4, 10), BLUE, 0.3], [[[0, 10], [4, 10], [0, 15]], YELLOW, 0.5], [[[4, 10], [11, 10], [7, 15], [0, 15]], ORANGE, 0.45], [H, "none", 1, INK]], thin: [[[0, 5], [4, 0]]], names: { O: [[0, 0], -18, 10], C: [[4, 0], 18, 10], A: [[0, 5], -18, 0] }, labels: [[[2, 6], "40"], [[1.3, 11.4], "10"], [[5.6, 12.4], "35"], [[7.5, 10], "7cm", 0, 20], [[0, 10], "10cm", -36, 60]] });
  const s = flat(600, 300, 28);
  const a = arc([0, 0], 4, 270, 360, 30);
  g += T(700, 30, "(2) 弧BCを横へ（真上から）") + draw(s, { fills: [[[...a, ...a.map(([x, y]) => [x + 7, y]).reverse()], ORANGE, 0.45, ORANGE]], lines: a.slice(1).map((p, i) => [a[i], p, { width: 5 }]), dash: [[[0, 0], [0, -4]], [[0, 0], [4, 0]]], names: { O: [[0, 0], -18, 0], B: [[0, -4], -18, 6], C: [[4, 0], 0, -20] }, labels: [[[0, -2], "4cm", -34, 0], [[7.5, 0], "7cm", 0, -20]] }) + T(700, 470, "4×7＝28（平行四辺形と同じ）", { size: 22 });
  const u = flat(1080, 420, 24);
  g += T(1130, 30, "(3) 円すい") + draw(u, { fills: [[[[-4, 0], [4, 0], [4, 10], [-4, 10]], BLUE, 0.3], [[[-4, 10], [4, 10], [0, 15]], YELLOW, 0.5], [[[4, 10], [11, 10], [7, 15], [0, 15]], ORANGE, 0.45], [K, "none", 1, INK]], labels: [[[0, 5], "円柱"], [[0, 11.6], "円すい", 0, 0, { size: 20 }], [[5.7, 12.4], "ふえた分", 0, 0, { size: 20 }]] }) + T(1130, 470, "ふえた分＝三角形20×7cm", { size: 22 });
  await save("SK2013-2_通るところ.png", 1390, 500, g);
}

// 渋渋 2025年 大問3：正六角柱の3つの切り方
{
  const h = Math.sqrt(3) / 2;
  const hx = { E: [1, 0], D: [0.5, h], C: [-0.5, h], B: [-1, 0], A: [-0.5, -h], F: [0.5, -h] };
  const H = 1.7;
  const V = {};
  [..."ABCDEF"].forEach((k, i) => { V[k] = [...hx[k], 0]; V["GHIJKL"[i]] = [...hx[k], H]; });
  const faces = ["ABCDEF", "GHIJKL", "ABHG", "BCIH", "CDJI", "DEKJ", "EFLK", "FAGL"].map((f) => [...f].map((k) => V[k]));
  const all = volume(faces);
  const dir = { right: [1, 0], front: [-0.15, 0.42], down: [0, 1] };
  let g = "";
  [["(1) A・H・L", "AHL", "G", 1 / 18, "三角すい"], ["(2) E・F・J", "EFJ", "K", 2 / 9, "Gも通る"], ["(3) A・I・K", "AIK", "J", 35 / 54, "五角形"]].forEach(([n, p, keep, want], i) => {
    const c = cutBy(faces, [...p].map((k) => V[k]), V[keep]);
    check("渋渋2025-3" + n, volume(c.faces) / all, want);
    const s = view(190 + i * 400, 125, 115, dir);
    const e = hull(faces, dir);
    g += T(190 + i * 400, 34, n) + draw(s, { dash: e.back, fills: [[c.sec, YELLOW, 0.65, ORANGE]], lines: e.front, names: V, dots: c.sec, center: [0, 0, H / 2] });
  });
  await save("SS2025-3_3つの切り口.png", 1180, 430, g);
}

// 聖光 2017年 大問5：真上と真横、うつる台形
{
  const t = top({ origin: [50, 80], scale: 32 });
  let g = T(194, 34, "真上から見た図") + draw(t, { fills: [[rectP(0, 0, 9, 9), "none", 1, INK], [rectP(4, 3, 1, 3), YELLOW, 0.6, INK]], lines: [[[4.5, 0], [3, 9], { color: ORANGE }], [[4.5, 0], [6, 9], { color: ORANGE }], [[4.5, 0], [3.75, 9], { color: BLUE }], [[4.5, 0], [5.25, 9], { color: BLUE }]], dots: [[4.5, 0], [4, 3]], names: { "M(X)": [[4.5, 0], 0, -20], P: [[4, 3], -18, 0], B: [[0, 9], -14, 14], C: [[9, 9], 14, 14], A: [[0, 0], -14, -10], D: [[9, 0], 14, -10] } });
  const s = flat(460, 220, 26);
  g += T(580, 34, "真横から見た図") + draw(s, { fills: [[rectP(0, -9, 9, 9), "none", 1, INK]], lines: [[[0, 4], [9, -8], { color: ORANGE }], [[0, 4], [9, -2], { color: BLUE }], [[3, 0], [6, 0], { color: YELLOW, width: 7 }]], dash: [[[0, 4], [0, 0]]], dots: [[0, 4], [3, 0], [6, 0]], names: { X: [[0, 4], 0, -20], M: [[0, 0], -20, 0] }, labels: [[[0, 2], "4", -16, 0], [[1.5, 0], "3", 0, 18], [[9, -8], "8", 18, 0], [[9, -2], "2", 18, 0]] });
  const u = flat(800, 390, 34);
  const z = [[3, 1], [6, 1], [5.25, 7], [3.75, 7]];
  check("聖光2017-5", area(z), 13.5);
  check("聖光2017-5(2)", (13.5 * 9) / 3 - 4, 36.5);
  g += T(953, 34, "手前の面BFGC") + draw(u, { fills: [[rectP(0, 0, 9, 9), "none", 1, INK], [z, YELLOW, 0.6, ORANGE]], thin: [...Array(8).keys()].flatMap((i) => [[[i + 1, 0], [i + 1, 9]], [[0, i + 1], [9, i + 1]]]), names: { B: [0, 9], C: [9, 9], F: [0, 0], G: [9, 0] }, labels: [[[4.5, 7], "1.5cm", 0, -18], [[4.5, 1], "3cm", 0, 20], [[4.5, 4], "高さ6cm"]] });
  await save("SK2017-5_うつる形.png", 1170, 490, g);
}

// 灘 2005年 2日目 大問3：切り口の六角形と、展開図の分かれ方
{
  const b = box(6);
  const { p } = b;
  const [P, Q, R] = [[4, 0, 0], [6, 2, 0], [2, 6, 6]]; // A＝右おくの上、B＝左手前の下
  const n = (v) => { const u = outer(sub(Q, P), sub(R, P)); return dot(u, sub(v, P)); };
  const s = view(170, 110, 46);
  const sec = section([...b.front, ...b.back], [P, Q, R]);
  if (sec.length !== 6) throw new Error("灘2005-3");
  let g = T(260, 34, "切り口は六角形") + draw(s, { dash: b.back, fills: [[sec, YELLOW, 0.6, ORANGE]], lines: b.front, dots: sec, names: { A: p.D, B: p.F, P: [P, 0, -20], Q: [Q, 24, 6], R: [R, 0, 24] } });
  // 面ごとに、展開図の場所へうつす
  const net = [
    ["上", [p.A, p.B, p.C, p.D], ([x, y]) => [18 - y, x]], ["前", [p.B, p.C, p.G, p.F], ([x, , z]) => [12 - z, x]], ["下", [p.E, p.F, p.G, p.H], ([x, y]) => [y, x]],
    ["後", [p.A, p.D, p.H, p.E], ([x, , z]) => [18 + z, x]], ["右", [p.D, p.C, p.G, p.H], ([, y, z]) => [18 - y, 6 + z]], ["左", [p.A, p.B, p.F, p.E], ([, y, z]) => [18 + z, -y]],
  ];
  const parts = net.flatMap(([, f, m]) => [1, -1].map((sg) => {
    const r = [];
    f.forEach((a, i) => { const c = f[(i + 1) % 4]; const [u, v] = [n(a) * sg, n(c) * sg]; if (u >= -1e-9) r.push(a); if (u * v < -1e-9) r.push(mid(a, c, u / (u - v))); });
    return r.map(m);
  }));
  const seg = (a, c) => a.flatMap((x, i) => c.map((y, j) => { // 辺が重なっているか
    const [x2, y2] = [a[(i + 1) % a.length], c[(j + 1) % c.length]];
    const same = (k) => [x, x2, y, y2].every((q) => Math.abs(q[k] - x[k]) < 1e-6) && Math.min(Math.max(x[1 - k], x2[1 - k]), Math.max(y[1 - k], y2[1 - k])) - Math.max(Math.min(x[1 - k], x2[1 - k]), Math.min(y[1 - k], y2[1 - k])) > 1e-6;
    return same(0) || same(1);
  })).some(Boolean);
  const id = parts.map((_, i) => i);
  for (let k = 0; k < 12; k++) for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if (i !== j && seg(parts[i], parts[j])) id[i] = id[j] = Math.min(id[i], id[j]);
  const sum = {};
  parts.forEach((q, i) => (sum[id[i]] = (sum[id[i]] ?? 0) + area(q)));
  const order = Object.entries(sum).sort((a, c) => c[1] - a[1]);
  check("灘2005-3 1番", order[0][1], 108); check("灘2005-3 2番", order[1][1], 68);
  const t = top({ origin: [500, 250], scale: 29 });
  g += T(850, 34, "展開図（黄色が一番大きい、青が二番目）");
  parts.forEach((q, i) => { const o = order.findIndex(([k]) => +k === id[i]); const c = q.reduce((a, v) => [a[0] + v[0] / q.length, a[1] + v[1] / q.length], [0, 0]); g += t.face(q, { fill: o === 0 ? YELLOW : o === 1 ? BLUE : "#fff", opacity: 0.45, color: GRAY, width: 1.5 }) + t.label(c, String(+area(q).toFixed(2)), 0, 0, { size: 20 }); });
  for (const [, f, m] of net) g += t.face(f.map(m), { color: INK }) + f.flatMap((a, i) => { const c = f[(i + 1) % 4]; const [u, v] = [n(a), n(c)]; return u * v < -1e-9 ? [m(mid(a, c, u / (u - v)))] : []; }).reduce((l, v, i, o) => (i ? l + t.line(o[0], o[1], { color: ORANGE, width: 4 }) : l), "");
  g += t.label([18, 6], "A", 16, 16) + t.label([18, 4], "P", 14, 0) + t.label([16, 6], "Q", 0, 18);
  await save("ND2005-3_切り口と展開図.png", 1240, 640, g);
}

// 渋渋 2020年 大問4：重なりと、2つの軸
{
  const [A, B, C, R] = [[0, 0], [15, 0], [5, 10], [-5, 10]];
  const X = cross(A, C, R, B);
  check("渋渋2020-4 高さ", X[1], 6); check("渋渋2020-4 横", X[0], 3);
  check("渋渋2020-4(4)", (20 * 20 * 10 - 8 * 8 * 4) / 3 - (8 * 8 * 16 - 5 * 5 * 10) / 3, 990);
  const t = flat(170, 300, 21);
  let g = T(290, 34, "(3) 2つの三角形を重ねる") + draw(t, { fills: [[[A, B, X], YELLOW, 0.65, ORANGE]], lines: [[A, C], [C, B], [A, R], [R, B], [A, B]], dash: [[R, [-5, 0]], [[-5, 0], A], [X, [3, 0]]], dots: [X], names: { "A(P)": [A, -6, 26], "B(Q)": [B, 10, 26], C, R, S: [[-5, 0], 0, 26] }, labels: [[[3, 3], "6cm", 30, 0], [[1.5, 0], "3", 4, 22], [[9, 0], "12", 0, 22]] });
  const u = flat(640, 420, 23);
  const [a, b] = [[0, 0], [0, 0]];
  void a; void b;
  g += T(880, 34, "(4) 軸SRから右だけを見る") + draw(u, { fills: [[[[5, 0], [20, 0], [8, 6]], YELLOW, 0.65, ORANGE]], lines: [[[0, 0], [0, 16.5], { color: BLUE, dash: "8 6" }], [[0, 0], [20, 0]]], dash: [[[8, 6], [0, 10]], [[8, 6], [0, 16]].map((p) => p), [[5, 0], [0, -0]], [[8, 6], [0, 6]]].slice(0, 1).concat([[[8, 6], [0, 6]]]), dots: [[8, 6]], labels: [[[0, 0], "S", -20, 8], [[0, 10], "R", -20, 0], [[4, 6], "8cm", 0, 18], [[5, 0], "5cm", 0, 22], [[20, 0], "20cm", 0, 22], [[0, 8], "4cm", -34, 0], [[0, 3], "6cm", -34, 0]] });
  g += words(1010, 130, "外がわ：大きい円すいから、", { size: 22 }) + words(1010, 162, "上の小さい円すいを引く", { size: 22 }) + words(1010, 212, "内がわ：軸と黄色の間を引く", { size: 22 });
  await save("SS2020-4_重なり.png", 1310, 470, g);
}

// 聖光 2007年 大問5：2つの断面と、比
{
  const [P, O, M, A, C] = [[0, 2], [0, 0], [0, 1], [-1.25, 0], [1.25, 0]];
  const E = cross(C, M, P, A);
  const F = mid(P, C, 3 / 4);
  const G = cross(F, M, P, A);
  check("聖光2007-5(1)", (P[1] - E[1]) / 2, 1 / 3); check("聖光2007-5(2)", (P[1] - G[1]) / 2, 3 / 8);
  const t = flat(330, 365, 130);
  const X = cross(C, M, P, [1, 2]);
  let g = T(290, 34, "(1) 図2：断面PAC") + draw(t, { fills: [[[P, X, E], ORANGE, 0.45], [[A, C, E], YELLOW, 0.4]], lines: [[P, A], [P, C], [A, C]], dash: [[P, X], [X, C], [P, O]], dots: [E, M], names: { P: [P, 14, -20], A, C, O: [O, 0, 24], M: [M, 20, -8], E: [E, -20, 12] }, labels: [[mid(P, X), "①", 0, -20], [[-0.6, 0], "①", 0, 24], [[0.6, 0], "①", 0, 24]] });
  const u = flat(880, 365, 130);
  const [Y, Z] = [cross(F, M, P, [1, 2]), cross(F, M, A, C)];
  g += T(860, 34, "(2) 図3：断面PDB") + draw(u, { fills: [[[P, Y, F], BLUE, 0.15], [[P, Y, G], ORANGE, 0.45], [[C, Z, F], BLUE, 0.35]], lines: [[P, A], [P, C], [A, C]], dash: [[P, Y], [Y, Z], [P, O], [C, Z]], dots: [G, M, F], names: { P: [P, 14, -20], D: A, B: [C, 0, 24], O: [O, 0, 24], M: [M, 20, -10], G: [G, -14, 20], F: [F, 20, -8] }, labels: [[mid(P, Y), "③", 0, -20], [mid(C, Z), "①", 6, 24], [mid(O, C), "②", 0, 24], [mid(O, A), "②", 0, 24]] });
  check("聖光2007-5 ③：①", Math.abs(Y[0]) / (Z[0] - C[0]), 3);
  await save("SK2007-5_断面.png", 1170, 415, g);
}

// 灘 2016年 2日目 大問3：深さごとのかげ
{
  let g = "";
  [["(1) Pから", [0, 0, 3], [0, 1, 2, 3], 171], ["(2) Qから", [6, 0, 6], [0, 2, 4, 6], 36], ["(3) Pに近い方から", [2, 0, 4], [0, 2, 4, 6], 115]].forEach(([n, [lx, ly, h], ds, want], i) => {
    const at = (d) => { const k = (h + d) / h; const cl = (v) => Math.min(6, Math.max(0, v)); return [cl(lx - lx * k), cl(ly - ly * k), cl(lx + (3 - lx) * k), cl(ly + (3 - ly) * k)]; };
    let v = 0; const N = 6000;
    for (let j = 0; j < N; j++) { const [a, b, c, e] = at(((j + 0.5) * 6) / N); v += ((c - a) * (e - b) * 6) / N; }
    if (Math.abs(v - want) > 1e-3) throw new Error(`灘2016-3${n}：${v}`);
    const t = top({ origin: [60 + i * 400, 110], scale: 46 });
    g += T(198 + i * 400, 34, n);
    [...ds].reverse().forEach((d, j) => { const [a, b, c, e] = at(d); g += t.face(rectP(a, b, c - a, e - b), { fill: ORANGE, opacity: 0.12 + (d === 0 ? 0.35 : 0), color: ORANGE, width: d === 0 ? 3 : 2 }) + (i > 0 && d === 6 ? "" : i === 1 ? t.label([(a + c) / 2, e], `${d}`, 0, -12, { size: 20 }) : t.label([(a + c) / 2, e], i === 2 && d === 4 ? "深さ4〜6" : `深さ${d}`, 0, -12, { size: 19 })); void j; });
    g += t.face(rectP(0, 0, 6, 6), { color: INK, width: 3 }) + t.dots([[lx, ly]], BLUE) + t.label([0, 0], "A", -18, -14) + t.label([6, 0], "D", 18, -14) + t.label([0, 6], "B", -18, 14) + t.label([6, 6], "C", 18, 14);
  });
  await save("ND2016-3_深さごとのかげ.png", 1200, 450, g + T(590, 428, "真上から見た図。オレンジ＝かげになるところ、青い点＝電球の真下、数字＝深さ（cm）", { size: 21 }));
}

// 渋渋 2011年 大問4：真上から見た動きと、五角形
{
  const t = flat(270, 280, 48);
  const a = arc([0, 0], 4, 0, 90, 40);
  const s = Math.SQRT2 * 2;
  void s;
  // 対角線OBを右へ向けた正方形を、左まわりに90度回す
  const sq = [[0, 0], [2, -2], [4, 0], [2, 2]];
  const sq2 = [[0, 0], [2, 2], [0, 4], [-2, 2]];
  let g = T(290, 34, "(2) 真上から見た図") + draw(t, { fills: [[[[0, 0], ...a], YELLOW, 0.5], [[[0, 0], [2, -2], [4, 0]], ORANGE, 0.5], [[[0, 0], [0, 4], [-2, 2]], ORANGE, 0.5], [sq, "none", 1, INK], [sq2, "none", 1, INK]], lines: a.slice(1).map((p, i) => [a[i], p]), dash: [[[0, 0], [4, 0]], [[0, 0], [0, 4]]], names: { O: [[0, 0], -20, 14], B: [[4, 0], 18, 0] }, labels: [[[2, 0], "4cm", 0, -16], [[2, -0.7], "4"], [[-0.7, 2], "4"], [[1.6, 2.6], "四分円"]] });
  const u = flat(700, 400, 32);
  g += T(770, 34, "(3) 五角形OBJKD") + draw(u, { fills: [[[[0, 0], [4, 0], [4, 5], [0, 5]], BLUE, 0.3], [[[0, 5], [4, 5], [3, 10], [0, 10]], YELLOW, 0.6], [[[0, 0], [4, 0], [4, 5], [3, 10], [0, 10]], "none", 1, INK]], lines: [[[0, -0.5], [0, 10.8], { color: BLUE, dash: "8 6" }]], names: { O: [0, 0], B: [4, 0], J: [[4, 5], 18, 0], K: [[3, 10], 14, -14], D: [[0, 10], -18, -10] }, labels: [[[2, 0], "4cm", 0, 22], [[1.5, 10], "3cm", 0, -18], [[0, 2.5], "5cm", -34, 0], [[0, 7.5], "5cm", -34, 0]] });
  check("渋渋2011-4", Math.round((3.14 / 4) * (80 + (320 - 135) / 3) * 10) / 10, 111.2);
  g += words(910, 150, "下：半径4の四分円柱", { size: 22 }) + words(910, 185, "4×4×3.14÷4×5＝62.8", { size: 22 }) + words(910, 245, "上：半径4→3の円すい台の1/4", { size: 22 }) + words(910, 280, "先まで 5×4＝20cm", { size: 22 });
  await save("SS2011-4_真上と断面.png", 1240, 450, g);
}

// 聖光 2019年 大問4：2つの平面と、展開図
{
  const b = box(4);
  const { p } = b;
  const [P, Q, R, S] = [mid(p.E, p.F), mid(p.F, p.G), mid(p.A, p.D), mid(p.A, p.B)];
  const six = sixFaces(p);
  check("聖光2019-4(1)", volume(cutBy(six, [p.A, p.C, Q], p.F).faces), 56 / 3);
  const one = cutBy(six, [p.A, p.C, Q], p.D);
  const D = cutBy(one.faces, [p.F, p.H, R], p.D);
  check("聖光2019-4(3)", volume(D.faces), 92 / 3);
  const [X, Y] = [cross(p.A, p.C, R, S), cross(p.F, p.H, P, Q)];
  const dir = { right: [1, 0.08], front: [-0.4, 0.38], down: [0, 1] };
  const s = view(140, 100, 62, dir);
  const nm = { ...p, P: [P, -18, 8], Q: [Q, 0, 22], R: [R, 0, -20], S: [S, -18, -8] };
  let g = T(210, 34, "2つの切り口") + boxCut(s, b, [[[p.A, p.C, Q, P], ORANGE, 0.4, ORANGE], [[p.F, p.H, R, S], BLUE, 0.3, BLUE]], nm, { dots: [P, Q, R, S, X, Y] }) + s.line(X, Y, { color: "#d33a2c", width: 4, dash: "8 5" });
  const f = top({ origin: [510, 70], scale: 40 });
  const n = { R: [9, 0], D: [9, 2], H: [13, 2], C: [9, 6], G: [13, 6], Q: [13, 8], R2: [7, 2], X: [6, 3], Q2: [15, 6], Y2: [16, 5], Y: [4, 7], Q3: [5, 8], H3: [1, 4], R3: [5, 2] };
  const L = (a, c) => Math.hypot(...sub(a, c));
  for (const [a, c, u, v] of [["X", "Y", X, Y], ["X", "R3", X, R], ["Y", "H3", Y, p.H], ["R3", "H3", R, p.H], ["X", "C", X, p.C], ["Y", "Q3", Y, Q], ["C", "Q3", p.C, Q], ["G", "Q2", p.G, Q], ["Q2", "Y2", Q, Y], ["H", "Y2", p.H, Y], ["D", "R2", p.D, R], ["R2", "X", R, X]]) check(`聖光2019-4 展開図${a}${c}`, L(n[a], n[c]), L(u, v));
  const k = (...a) => a.map((v) => n[v]);
  g += T(850, 34, "(2) 展開図（色の面をかきたす）") + f.grid(17, 8) + [[k("R", "D", "H"), GRAY], [k("D", "C", "G", "H"), GRAY], [k("C", "G", "Q"), GRAY], [k("R2", "D", "C", "X"), YELLOW], [k("H", "G", "Q2", "Y2"), YELLOW], [k("X", "C", "Q3", "Y"), ORANGE], [k("R3", "X", "Y", "H3"), BLUE]].map(([q, c]) => f.face(q, { fill: c, opacity: 0.45, color: INK })).join("");
  g += [["R", "R", 14, -8], ["D", "D", 16, 14], ["H", "H", -14, 14], ["C", "C", 16, -14], ["G", "G", -14, -14], ["Q", "Q", 14, 4], ["R2", "R", 0, -14], ["Q2", "Q", 4, 16], ["Q3", "Q", 16, 0], ["H3", "H", -16, 0], ["R3", "R", 0, -14]].map(([a, t, x, y]) => f.label(n[a], t, x, y, { size: 22 })).join("");
  await save("SK2019-4_切り口と展開図.png", 1230, 500, g);
}

// 灘 2006年 2日目 大問3：中心の動きと、球の通るところ
{
  const cap = (t, x, y, w, h) => t.face([...arc([x + w, y + h], 1, 0, 90, 12), ...arc([x, y + h], 1, 90, 180, 12), ...arc([x, y], 1, 180, 270, 12), ...arc([x + w, y], 1, 270, 360, 12)], { fill: ORANGE, opacity: 0.3, color: INK });
  const s = 27;
  let g = T(110, 34, "A（正面から）") + ((t) => t.face(rectP(-1, -1, 2, 8), { color: GRAY }) + cap(t, 0, 0, 0, 6) + t.face(rectP(-1, 0, 2, 6), { fill: YELLOW, opacity: 0.6, color: INK }) + t.line([0, 0], [0, 6], { color: BLUE, width: 5 }) + t.label([0, 3], "6", 14, 0, { size: 22 }))(flat(110, 275, s));
  g += T(110, 335, "円柱1本", { size: 22 }) + T(110, 367, "＋球1個", { size: 22 });
  g += T(420, 34, "B（真上から）") + ((t) => t.face(rectP(-1, -1, 8, 8), { color: GRAY }) + cap(t, 0, 0, 6, 6) + t.face(rectP(0, 0, 6, 6), { fill: BLUE, opacity: 0.35, color: INK }) + [[-1, 0, 1, 6], [6, 0, 1, 6], [0, -1, 6, 1], [0, 6, 6, 1]].map((r) => t.face(rectP(...r), { fill: YELLOW, opacity: 0.6, color: INK })).join("") + t.label([3, 3], "板 6×6×2"))(flat(340, 275, s));
  g += T(420, 335, "板＋半円柱4つ（円柱2本）", { size: 22 }) + T(420, 367, "＋四すみで球1個", { size: 22 });
  g += T(770, 34, "C（どの向きからも）") + ((t) => t.face(rectP(-1, -1, 8, 8), { color: GRAY }) + cap(t, 0, 0, 6, 6) + t.face(rectP(0, 0, 6, 6), { fill: BLUE, opacity: 0.35, color: INK }) + [[-1, 0, 1, 6], [6, 0, 1, 6], [0, -1, 6, 1], [0, 6, 6, 1]].map((r) => t.face(rectP(...r), { fill: YELLOW, opacity: 0.6, color: INK })).join("") + t.label([3, 3], "立方体 6×6×6"))(flat(690, 275, s));
  g += T(770, 335, "立方体＋板6枚＋円柱の1/4が12本", { size: 22 }) + T(770, 367, "＋八すみで球1個", { size: 22 });
  await save("ND2006-3_球の通るところ.png", 1010, 395, g);
}

// 灘 2011年 2日目 大問4：横から見た光と、板のかげ
{
  const z = 25 / 3;
  const t = flat(60, 330, 24);
  let g = T(180, 34, "横から見た図") + draw(t, { fills: [[[[0, 10], [10, 10], [10, 10 - z]], YELLOW, 0.4]], lines: [[[0, 0], [0, 10]], [[0, 0], [10, 0]], [[10, 0], [10, 10]], [[0, 10], [10, 10 - z], { color: ORANGE, width: 3 }]], dash: [[[10, 10 - z], [12, 0]]], labels: [[[0, 10], "P・Q", 0, -20], [[10, 10], "R・S", 0, -20], [[5, 0], "おくへ 10cm", 0, 24], [[10, 10 - z], "1 2/3", 34, 4]] });
  const u = flat(440, 330, 24);
  const lit = [[0, 10], [10, 10], [10, 10 - z], [5, 10 - z]];
  const right = [[0, 10], [10, 10], [10, 10 - z]];
  check("灘2011-4", area(lit) + area(right), 104 + 1 / 6);
  g += T(560, 34, "おくの板DCRS") + draw(u, { fills: [[lit, YELLOW, 0.55, ORANGE], [rectP(5, 0, 5, 10 - z), GRAY, 0.6, INK], [rectP(0, 0, 10, 10), "none", 1, INK]], names: { S: [0, 10], R: [10, 10], D: [0, 0], C: [10, 0] }, labels: [[[7.5, (10 - z) / 2], "かげ", 0, 0, { size: 19 }], [[7.5, 0], "5cm", 0, 22], [[2.5, 0], "5cm", 0, 22], [[5.6, 6], "62.5cm²"], [[10, 0.8], "1 2/3", 34, 0]] });
  const v = flat(830, 330, 24);
  g += T(950, 34, "右の板BCRQ") + draw(v, { fills: [[right, YELLOW, 0.55, ORANGE], [rectP(0, 0, 10, 10), "none", 1, INK]], names: { Q: [0, 10], R: [10, 10], B: [0, 0], C: [10, 0] }, labels: [[[6.8, 7.4], "41 2/3"], [[10, 6], "8 1/3", 34, 0]] });
  g += T(560, 385, "黄色＝陽が当たるところ。(1)の答えは、おくの板の灰色の長方形", { size: 22 });
  await save("ND2011-4_光の当たり方.png", 1150, 410, g);
}

// 聖光 2011年 大問5：三角すいのはしを切り落とした形
{
  const b = box(2, 3, 4);
  const { p } = b; // A（問題）は左おくの下＝E
  const at = ([x, y, z]) => [x, y, 4 - z];
  const [K, L, M] = [[3, 0, 0], [0, 3, 0], [0, 0, 6]].map(at);
  const c = cutBy(sixFaces(p), [K, L, M], p.E);
  check("聖光2011-5", volume(c.faces), 25 / 3);
  const dir = { right: [1, 0], front: [-0.4, 0.4], down: [0, 1] };
  const s = view(180, 215, 60, dir);
  let g = T(200, 34, "もとの三角すい") + s.lines([...b.front, ...b.back], { color: GRAY, width: 1.5 }) + s.lines([[K, L], [L, M], [M, K]], { color: ORANGE, dash: "8 6" }) + s.lines([[p.E, K], [p.E, L], [p.E, M]], { width: 2, dash: "7 6", color: ORANGE }) + body(s, c.faces, dir, { fill: YELLOW, opacity: 0.45 }) + s.label(p.E, "A", -18, 4) + s.label(mid(p.E, L), "30", -18, -8, { size: 20 }) + s.label(K, "30", 24, 0, { size: 20 }) + s.label(M, "60", 26, 0, { size: 20 });
  const t = flat(700, 440, 52);
  const m = ([a, bb]) => [a, bb];
  const tri = [[0, 0], [3, 3], [-3, 6]].map(m);
  const cut = [mid(tri[0], tri[1], 1 / 3), tri[1], mid(tri[2], tri[1], 1 / 3), mid(tri[2], tri[0], 1 / 3), mid(tri[0], tri[2], 1 / 3)];
  check("聖光2011-5(2)", area(cut), 10.5);
  g += T(700, 34, "(2) 切り口（1マス10cm）") + [...Array(7).keys()].map((i) => t.line([i - 3, 0], [i - 3, 7], { color: GRAY, width: 1 })).join("") + [...Array(8).keys()].map((i) => t.line([-3, i], [3, i], { color: GRAY, width: 1 })).join("") + t.face(tri, { color: ORANGE, width: 2 }) + t.face(cut, { fill: YELLOW, opacity: 0.6, color: INK, width: 3 });
  await save("SK2011-5_三角すいと切り口.png", 920, 550, g);
}

// 渋渋 2023年 大問2：2つの切り口と展開図
{
  const b = box(6);
  const q = named(b, "DABC", "HEFG");
  const [P, Q, R] = [mid(q.A, q.D), mid(q.C, q.D), mid(q.A, q.E, 1 / 3)];
  const six = sixFaces(b.p);
  const B = cutBy(six, [P, Q, R], q.B), D = cutBy(six, [P, Q, q.H], q.D);
  check("渋渋2023-2 B側", volume(B.faces), 75); check("渋渋2023-2 D側", volume(D.faces), 9);
  const s = view(170, 100, 50);
  let g = T(270, 34, "2つの切り口") + boxCut(s, b, [[B.sec, YELLOW, 0.5, ORANGE], [D.sec, BLUE, 0.35, BLUE]], { ...q, P: [P, -16, -12], Q: [Q, 0, -20], R: [R, -18, 0] }, { dots: [...B.sec, ...D.sec] });
  const t = top({ origin: [540, 245], scale: 25 });
  const net = [
    [[q.A, q.B, q.C, q.D], ([x, y]) => [6 + x, y - 6]], [[q.A, q.B, q.F, q.E], ([x, , z]) => [6 + x, z]], [[q.B, q.C, q.G, q.F], ([, y, z]) => [18 - y, z]],
    [[q.C, q.D, q.H, q.G], ([x, , z]) => [24 - x, z]], [[q.D, q.A, q.E, q.H], ([, y, z]) => [y, z]], [[q.E, q.F, q.G, q.H], ([x, y]) => [6 + x, 12 - y]],
  ];
  const inFace = (f, v) => [0, 1, 2].some((k) => f.every((a) => Math.abs(a[k] - f[0][k]) < 1e-9) && Math.abs(v[k] - f[0][k]) < 1e-9);
  g += T(840, 34, "(1) 展開図の切り口の線");
  for (const [f, m] of net) {
    g += t.face(f.map(m), { color: INK });
    for (const [sec, c] of [[B.sec, ORANGE], [D.sec, BLUE]]) { const o = sec.filter((v) => inFace(f, v)); if (o.length === 2) g += t.line(m(o[0]), m(o[1]), { color: c, width: 4.5 }) + t.dots(o.map(m), c); }
  }
  g += [["A", 6, 0, -14, -12], ["B", 12, 0, 14, -12], ["E", 6, 6, -14, 14], ["F", 12, 6, 14, 14], ["P", 6, -3, -16, 0], ["Q", 9, -6, 0, -16], ["R", 6, 2, -14, 4], ["H", 0, 6, 0, 20], ["D", 0, 0, 0, -16], ["C", 18, 0, 0, -16], ["Q", 21, 0, 0, -16], ["H", 24, 6, 0, 20]].map(([n, x, y, a, c]) => t.label([x, y], n, a, c, { size: 22 })).join("");
  await save("SS2023-2_切り口と展開図.png", 1190, 580, g);
}

// 渋渋 2016年 大問3：折った三角形を、BCの上へ折り返す
{
  const t = flat(40, 240, 14);
  const p = [[0, 0], [32, 0], [28, 3], [4, 3]];
  const tri = [[4, 3], [28, 3], [16, -6]];
  let g = T(265, 34, "図形P（A からHまで9cm）") + draw(t, { fills: [[p, YELLOW, 0.5], [[[8, 0], [24, 0], [16, -6]], ORANGE, 0.5]], lines: [[[0, 0], [32, 0]], [[0, 0], [4, 3]], [[32, 0], [28, 3]], [[4, 3], [28, 3]], [[4, 3], [16, -6]], [[28, 3], [16, -6]]], dash: [[[4, 3], [16, 12]], [[28, 3], [16, 12]]], names: { B: [[0, 0], -14, 14], C: [[32, 0], 14, 14], A: [[16, -6], 0, 22] }, labels: [[[16, 3], "24cm", 0, -14], [[16, 0], "16cm", 0, 18], [[33, 1.5], "3cm", 26, 0], [[16, -3.6], "6cm"]] });
  const u = flat(600, 250, 14);
  check("渋渋2016-3", 9 * 24 + (9 * 4 * 2) / 3 + (36 * 8 * 2) / 3 - (9 * 8 + (9 * 4 * 2) / 3), 336);
  g += T(825, 34, "(3) 下の三角形を上へ折り返す") + draw(u, { fills: [[p, YELLOW, 0.5, INK], [[[12, 3], [20, 3], [16, 6]], ORANGE, 0.6, INK]], dash: [[[8, 0], [12, 3]], [[24, 0], [20, 3]]], lines: [[[-1, 0], [33, 0], { color: BLUE, dash: "8 6" }]], names: { B: [[0, 0], -8, 20], C: [[32, 0], 8, 20] }, labels: [[[16, 1.3], "回すと 240"], [[16, 6], "回すと 96", 0, -20], [[22, 3], "8cmより外は台形だけ", 60, -18, { size: 18 }]] });
  g += T(825, 320, "合わせて 336（×3.14）", RED);
  await save("SS2016-3_折り返し.png", 1110, 370, g);
}

// 灘 2011年 2日目 大問3：立体Vと、高さ1/3の切り口
{
  const V = { A: [3, 0, 0], B: [9, 3, 0], C: [6, 9, 0], D: [0, 6, 0], P: [6, 0, 9], Q: [9, 6, 9], R: [3, 9, 9], S: [0, 3, 9] };
  const faces = ["ABCD", "PQRS", "ABP", "BPQ", "BCQ", "CQR", "CDR", "DRS", "DAS", "ASP"].map((f) => [...f].map((k) => V[k]));
  check("灘2011-3(1)", volume(faces), 459);
  const oct = ["AS", "AP", "BP", "BQ", "CQ", "CR", "DR", "DS"].map((e) => mid(V[e[0]], V[e[1]], 1 / 3).slice(0, 2));
  check("灘2011-3(2)", area(oct), 53);
  // x＝EからF、y＝EからH。手前がEF
  const t = flat(60, 380, 34);
  const c = (z) => { const m = (a, b) => a + ((b - a) * z) / 9; return [[0, 0], [m(3, 6), 0], [m(3, 0), m(0, 3)], [0, m(6, 3)]]; };
  let g = T(215, 34, "(2) 切り口は八角形") + t.grid(9, 9) + draw(t, { fills: [[oct, YELLOW, 0.65, INK], [rectP(0, 0, 9, 9), "none", 1, INK]], names: { E: [0, 0], F: [9, 0], G: [9, 9], H: [0, 9] }, dots: oct });
  [[0, "上の面"], [3, "上から3cm"], [9, "下の面"]].forEach(([z, n], i) => {
    const u = flat(500 + i * 240, 330, 28);
    const q = c(z).filter((p, j, a) => !a.slice(0, j).some((k) => near(k, p)));
    g += T(580 + i * 240, 100, n) + u.grid(6, 6) + draw(u, { fills: [[q, ORANGE, 0.55, INK]], names: { E: [[0, 0], -16, 16] }, labels: [[[c(z)[1][0] / 2, 0], `${c(z)[1][0]}`, 0, 20], [[0, c(z)[3][1] / 2], `${c(z)[3][1]}`, -18, 0]] });
  });
  g += T(820, 60, "Eのすみで、切り落とされるところ", { weight: 700 }) + T(820, 400, "上から3cmでは 5×2÷2＋4×1÷2＝7cm²", { size: 22, ...RED });
  await save("ND2011-3_切り口.png", 1190, 430, g);
}

// 渋渋 2009年 大問4：4つの積み木の切り口
{
  const b = box(24, 24, 12);
  const [A, B, C] = [[0, 24, 12], [0, 0, 0], [24, 12, 0]];
  const dir = { right: [1, 0], front: [-0.45, 0.42], down: [0, 1] };
  const s = view(190, 110, 13, dir);
  const blocks = [[0, 0], [12, 0], [0, 12], [12, 12]].map(([x, y]) => sixFaces(Object.fromEntries(Object.entries(box(12).p).map(([k, v]) => [k, [v[0] + x, v[1] + y, v[2]]]))));
  const plane = [A, B, C];
  const above = [0, 24, 0];
  const secs = blocks.map((f) => cutBy(f, plane, above).sec);
  if (secs.map((q) => q.length).join() !== "4,3,4,4") throw new Error("渋渋2009-4" + secs.map((q) => q.length));
  const piece = cutBy(blocks[0], plane, above);
  check("渋渋2009-4(3)", volume(piece.faces), 252);
  const col = [YELLOW, ORANGE, BLUE, "#5bb36a"];
  let g = T(250, 34, "切り口（4つの色）") + draw(s, { dash: b.back, fills: secs.map((q, i) => [q, col[i], 0.55, INK]), lines: b.front, thin: [[[12, 0, 0], [12, 24, 0]], [[0, 12, 0], [24, 12, 0]], [[12, 24, 0], [12, 24, 12]], [[24, 12, 0], [24, 12, 12]]], names: { A, B, C: [C, 22, 0] } });
  const t = top({ origin: [690, 90], scale: 11 });
  const h = (x, y) => 12 - (y / 2 - x / 4);
  g += T(822, 34, "真上から見た、平面の高さ（cm）");
  [["左おく：台形", 0, 0], ["右おく：三角形", 12, 0], ["左手前：平行四辺形", 0, 12], ["右手前：平行四辺形", 12, 12]].forEach(([, x, y], i) => (g += t.face(rectP(x, y, 12, 12), { fill: col[i], opacity: 0.25, color: INK })));
  g += t.line([0, 0], [24, 12], { color: "#d33a2c", width: 3 });
  for (const x of [0, 12, 24]) for (const y of [0, 12, 24]) g += t.label([x, y], String(h(x, y)), x === 0 ? -18 : x === 24 ? 20 : 0, y === 0 ? -14 : y === 24 ? 16 : 0, { size: 21 });
  g += t.label([6, 8], "台形", 0, 0, { size: 20 }) + t.label([19, 10.6], "三角形", 0, 0, { size: 18 }) + t.label([6, 18], "平行四辺形", 0, 0, { size: 20 }) + t.label([18, 18], "平行四辺形", 0, 0, { size: 20 }) + T(822, 400, "12より高いところは、直方体の外", { size: 21 });
  await save("SS2009-4_切り口と高さ.png", 1060, 430, g);
}

// 灘 2015年 2日目 大問5：小さい正三角形で数える
{
  // O＝手前の上のかど。a＝Aの方、b＝Bの方、c＝下
  const dir = { right: [0.93, -0.27], front: [-0.55, -0.48], down: [0, 0.93] };
  const inBox = ([b, a, c]) => a < 3 && b < 2 && c < 1;
  const small = (n) => { // a＋b＋c＝n の平面の、小さい正三角形
    const r = [];
    for (let a = 0; a < n; a++) for (let b = 0; a + b < n; b++) { const c = n - a - b; r.push([[b, a, c], [b, a + 1, c - 1], [b + 1, a, c - 1]]); if (c >= 2) r.push([[b + 1, a, c - 1], [b, a + 1, c - 1], [b + 1, a + 1, c - 2]]); }
    return r;
  };
  let v = 0; const N = 60; for (let i = 0; i < 6 * N; i++) for (let j = 0; j < 6 * N; j++) { const [a, b] = [(i + 0.5) / N, (j + 0.5) / N]; const [lo, hi] = [Math.max(0, 3 - a - b, a < 3 && b < 2 ? 1 : 0), Math.min(6, 5 - a - b)]; v += Math.max(0, hi - lo) / N / N; }
  if (Math.abs(v - 13.5) > 0.01) throw new Error("灘2015-5(3)" + v);
  let g = "";
  [[3, "(1) 点Pを通る（和が3）", 5], [4, "(2) 点Qを通る（和が4）", 13]].forEach(([n, name, want], i) => {
    const s = sketch({ origin: [220 + i * 620, 280], scale: 46, ...dir });
    const tr = small(n);
    const ok = tr.filter((q) => !inBox([0, 1, 2].map((k) => q.reduce((m, p) => m + p[k] / 3, 0))));
    if (tr.length !== n * n || ok.length !== want) throw new Error(`灘2015-5：${n} ${ok.length}`);
    const [O, A, B, C] = [[0, 0, 0], [0, 6, 0], [6, 0, 0], [0, 0, 6]];
    g += T(250 + i * 620, 34, name) + draw(s, { lines: [[[0, 3, 0], A], [[2, 0, 0], B], [[0, 0, 1], C], [A, [0, 6, 6]], [B, [6, 0, 6]], [C, [0, 6, 6]], [C, [6, 0, 6]], [A, [6, 6, 0]], [B, [6, 6, 0]], [[0, 3, 0], [2, 3, 0]], [[2, 3, 0], [2, 0, 0]], [[0, 3, 0], [0, 3, 1]], [[2, 3, 0], [2, 3, 1]], [[2, 0, 0], [2, 0, 1]], [[0, 0, 1], [0, 3, 1]], [[0, 0, 1], [2, 0, 1]], [[2, 3, 1], [0, 3, 1]], [[2, 3, 1], [2, 0, 1]]], fills: ok.map((q) => [q, YELLOW, 0.75, ORANGE, 1.5]), names: { A, B, C: [C, 0, 24], ...(i ? { Q: [[0, 3, 1], -18, 10] } : { P: [[2, 0, 1], 18, 12] }) }, center: O }) + T(250 + i * 620, 600, `小さい正三角形 ${want}個分`, { size: 22, ...RED });
  });
  await save("ND2015-5_切り口.png", 1240, 630, g);
}

// 聖光 2010年 大問5：何回目の作業でなくなるか
{
  const run = (n, stop = 99) => {
    const key = (...p) => p.join();
    const left = new Map();
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) left.set(key(x, y, z), [x, y, z]);
    const num = new Map(); const gone = new Map();
    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const write = (k) => { for (const [id, p] of left) dirs.forEach((d, i) => { const q = p.map((v, j) => v + d[j]); if (!left.has(key(...q)) && !num.has(id + "/" + i)) num.set(id + "/" + i, k); }); };
    write(1);
    const cnt = [];
    let last = 1;
    for (let k = 1; k <= stop; k++) {
      const out = [...left.keys()].filter((id) => dirs.filter((_, i) => num.has(id + "/" + i)).length >= 3);
      if (!out.length) break;
      out.forEach((id) => { left.delete(id); gone.set(id, k); });
      cnt.push(out.length);
      const m = num.size; write(k + 1); if (num.size > m) last = k + 1;
    }
    return { left, num, gone, cnt, last, sum: [...num.values()].reduce((a, v) => a + v, 0), out: [...num].filter(([k]) => left.has(k.split("/")[0])).reduce((a, [, v]) => a + v, 0) };
  };
  const a = run(3); const b = run(5, 3);
  check("聖光2010-5(1)", a.last, 4); check("聖光2010-5(1)②", a.sum, 198); check("聖光2010-5(2)②", b.out, 414); check("聖光2010-5(2)③", b.left.size, 57);
  let g = "";
  const col = [null, ORANGE, BLUE, "#5bb36a", GRAY];
  g += T(250, 34, "(1) 27個：なくなる回");
  for (let z = 0; z < 3; z++) { const t = top({ origin: [40 + z * 150, 90], scale: 42 }); g += T(103 + z * 150, 72, `${z + 1}段目`, { size: 20 }); for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) { const k = a.gone.get([x, y, z].join()); g += t.face(rectP(x, y, 1, 1), { fill: k ? col[k] : "#fff", opacity: 0.4, color: INK, width: 2 }) + t.label([x + 0.5, y + 0.5], k ? String(k) : "残", 0, 0, { size: 20 }); } }
  g += T(250, 250, "かど→辺→面のまん中 の順", { size: 21 });
  g += T(760, 34, "(2) 125個：なくなる回");
  for (let z = 0; z < 3; z++) { const t = top({ origin: [520 + z * 170, 90], scale: 30 }); g += T(595 + z * 170, 72, ["1・5段目", "2・4段目", "3段目"][z], { size: 20 }); for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) { const k = b.gone.get([x, y, z].join()); g += t.face(rectP(x, y, 1, 1), { fill: k ? col[k] : "#fff", opacity: 0.4, color: INK, width: 1.5 }) + (k ? t.label([x + 0.5, y + 0.5], String(k), 0, 0, { size: 17 }) : ""); } }
  g += T(760, 265, "白いマスが残る", { size: 21 });
  const t = top({ origin: [1090, 90], scale: 38 });
  g += T(1185, 34, "(2)① 真上から見た数字");
  for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) { let z = 0; while (z < 5 && !b.left.has([x, y, z].join())) z++; if (z > 4) continue; const k = b.num.get([x, y, z].join() + "/5"); g += t.face(rectP(x, y, 1, 1), { fill: k === 1 ? "#fff" : YELLOW, opacity: 0.5, color: INK, width: 2 }) + t.label([x + 0.5, y + 0.5], String(k), 0, 0, { size: 21 }); }
  await save("SK2010-5_なくなる回.png", 1320, 310, g);
}

// 灘 2014年 2日目 大問5：対角線にそって切った面
{
  const t = flat(60, 390, 21);
  const [P, Q] = [[3.75, 15], [7.5, 0]];
  const sq = (d) => [Math.max(3.75 * (1 - d / 15), (7.5 * d) / 15), Math.min(3.75 + (11.25 * d) / 15, 15 - (7.5 * d) / 15)];
  [[5, 5], [7, 5.5], [9, 6]].forEach(([d, w]) => check(`灘2014-5 目もり${d}`, sq(d)[1] - sq(d)[0], w));
  let v = 0; for (let i = 0; i < 15000; i++) { const [l, r] = sq((i + 0.5) / 1000); v += Math.max(0, r - l) ** 2 / 1000; }
  if (Math.abs(v - 235) > 1e-3) throw new Error("灘2014-5：" + v);
  const at = (d, k) => [sq(d)[k], 15 - d];
  const s = [P, at(9, 1), Q, at(5, 0)];
  const [w, h] = [15, 15];
  let g = T(217, 34, "面AEGCで切った図") + draw(t, { fills: [[s, YELLOW, 0.55]], lines: [[P, [0, 0]], [P, [15, 0]], [Q, [0, h]], [Q, [w, h]], ...[[[0, 0], [w, 0]], [[w, 0], [w, h]], [[w, h], [0, h]], [[0, h], [0, 0]]]], dash: [[[0, 10], [w, 10]], [[0, 6], [w, 6]]], names: { A: [0, h], C: [w, h], E: [0, 0], G: [w, 0], P: [P, 0, -20], Q: [Q, 0, 22] }, labels: [[[w, 10], "5", 18, 0], [[w, 6], "9", 18, 0]] });
  g += table(460, 90, [100, 230, 230, 130], [["目もり", "Pの方", "Qの方", "重なり"], ["5", "2.5 〜 7.5", "2.5 〜 12.5", "@5"], ["7", "2 〜 9", "3.5 〜 11.5", "@5.5"], ["9", "1.5 〜 10.5", "4.5 〜 10.5", "@6"]], { hi: 3 });
  g += T(805, 350, "数字は、A（E）のかどから測った、正方形の辺の場所", { size: 21 }) + T(805, 385, "たても横も同じなので、重なりも正方形", { size: 21 });
  await save("ND2014-5_対角線の面.png", 1190, 430, g);
}

// 聖光 2020年 大問4：立体Xの見取り図と、真横から見た三角形
{
  const b = box(10);
  const { p } = b;
  const [P, Q, R] = [mid(p.A, p.E), mid(p.D, p.H), [5, 5, 5]];
  const X = [[p.E, p.F, p.G, p.H], [P, Q, R], [P, p.E, p.H, Q], [P, p.E, p.F], [Q, p.H, p.G], [P, p.F, R], [Q, p.G, R], [R, p.F, p.G]];
  check("聖光2020-4(1)", volume(X), 1000 / 3);
  const dir = { right: [1, 0], front: [-0.45, 0.42], down: [0, 1] };
  const s = view(160, 110, 27, dir);
  let g = T(230, 34, "(1) 立体X") + s.lines([...b.front, ...b.back], { color: GRAY, width: 1.5 }) + body(s, X, dir, { fill: YELLOW, opacity: 0.45 }) + draw(s, { dots: [P, Q, R], names: { P: [P, -14, -16], Q: [Q, 20, 0], R: [R, 0, -20], E: [p.E, -16, -10], F: p.F, G: p.G, H: p.H, A: p.A, B: p.B, C: [p.C, 18, -12], D: p.D } });
  const u = flat(590, 390, 30);
  g += T(740, 34, "(イ) 手前（え）から見た図") + draw(u, { fills: [[[[0, 0], [10, 0], [10, 5], [0, 5]], YELLOW, 0.4, INK]], thin: [[[0, 5], [0, 10]], [[0, 10], [10, 10]], [[10, 10], [10, 5]]], lines: [[[5, 5], [0, 0]], [[5, 5], [10, 0]]], names: { F: [0, 0], G: [10, 0], P: [[0, 5], -18, 0], Q: [[10, 5], 18, 0], R: [[5, 5], 0, -18] } }).replace("(イ)", "(ア)");
  const t = flat(1010, 390, 30);
  const k = 10 / 3;
  const tri = [[0, 0], [k, 2 * k], [2 * k, k]];
  check("聖光2020-4(2)", (area(tri) * 10) / 3, 500 / 9);
  g += T(1160, 34, "(2) FGの方向から見た図") + draw(t, { fills: [[tri, ORANGE, 0.55, INK], [rectP(0, 0, 10, 10), "none", 1, INK]], thin: [[[0, 2 * k], [2 * k, 2 * k]], [[2 * k, 2 * k], [2 * k, 0]]], names: { "F・G": [[0, 0], 0, 24], S: [tri[1], 0, -18], T: [tri[2], 20, 0] }, labels: [[[k, 0], "20/3", 0, 22], [[0, k], "20/3", -34, 0]] });
  await save("SK2020-4_見取り図と真横.png", 1340, 530, g.replace("(イ) 手前", "(ア) 手前"));
}

// 灘 2018年 2日目 大問2：点Mが動くところ
{
  let g = "";
  const mk = (i, n) => { const t = flat(60 + i * 300, 310, 29); g += T(176 + i * 300, 34, n) + t.grid(8, 8); return t; };
  const names = { I: [0, 8], J: [0, 0], K: [8, 0], L: [8, 8] };
  const sq = rectP(0, 0, 8, 8);
  let t = mk(0, "(1)");
  g += draw(t, { fills: [[rectP(0, 0, 4, 4), YELLOW, 0.6, INK], [sq, "none", 1, INK]], lines: [[[0, 4], [4, 4], { color: "#d33a2c", width: 6 }]], names, labels: [[[2, 4], "ア", 0, -18, { color: "#d33a2c" }], [[2, 2], "イ"]] });
  t = mk(1, "(2)");
  const a1 = arc([4, 4], 4, 0, 180, 60), a2 = arc([0, 0], 4, 90, 0, 30), a3 = arc([8, 0], 4, 180, 90, 30);
  const shp = [...a1, ...a2, ...a3];
  if (Math.abs(area(shp) - 32) > 0.05) throw new Error("灘2018-2(2)：" + area(shp));
  g += draw(t, { fills: [[shp, YELLOW, 0.6, INK], [sq, "none", 1, INK]], dash: [[[4, 0], [8, 4]], [[8, 4], [4, 8]], [[4, 8], [0, 4]], [[0, 4], [4, 0]]], names, dots: [[4, 0], [8, 4], [4, 8], [0, 4]] });
  t = mk(2, "(3)(ア)");
  const q = arc([4, 0], 4, 180, 90, 30);
  const s3 = [...q.map(([x, y]) => [x, y + 4]), ...q.slice().reverse().map(([x, y]) => [x, y + 2])];
  check("灘2018-2(3)", Math.round(area(s3)), 8);
  g += draw(t, { fills: [[s3, YELLOW, 0.6, INK], [sq, "none", 1, INK]], lines: [[[2, 2 + Math.sqrt(12)], [2, 4 + Math.sqrt(12)], { color: "#d33a2c", width: 4 }]], names, labels: [[[2, 3 + Math.sqrt(12)], "2cm", 28, 6, { color: "#d33a2c", size: 20 }], [[2, 0], "4cm", 0, 20]] });
  await save("ND2018-2_Mが動くところ.png", 920, 350, g);
}

// 聖光 2025年 大問4：2つの平面と、面ADHE
{
  const b = box(6);
  const { p } = b;
  const [P, Q, R, S, Tt] = [[0, 0, 2], [3, 6, 6], [4, 0, 0], [3, 6, 0], [4, 6, 6]];
  const six = sixFaces(p);
  const U = [5, 0, 6];
  const xE = cutBy(six, [P, Q, p.H], p.E); check("聖光2025-4(2)", volume(xE.faces), 42);
  const xA = cutBy(six, [P, Q, p.H], p.A);
  const both = cutBy(xA.faces, [R, S, Tt], p.A); check("聖光2025-4(4)", volume(both.faces), 102.375);
  const yA = cutBy(six, [R, S, Tt], p.A); check("聖光2025-4 Y", volume(yA.faces), 144);
  if (!yA.sec.some((v) => near(v, U))) throw new Error("聖光2025-4 U");
  const V = cross(R, U, P, p.H);
  const W = xE.sec.find((v) => v[0] === 0 && v[1] === 6);
  check("聖光2025-4(3)", V[0] / (6 - V[0]), 13 / 3);
  const dir = { right: [1, 0], front: [-0.42, 0.4], down: [0, 1] };
  const s = view(160, 100, 52, dir);
  let g = T(260, 34, "平面X（黄色）と平面Y（青）") + boxCut(s, b, [[yA.sec, BLUE, 0.25, BLUE], [xE.sec, YELLOW, 0.6, ORANGE]], { ...p, P: [P, 18, -10], Q: [Q, -6, 24], R: [R, 0, -20], S: [S, -12, -14], T: [Tt, 10, 24], U: [U, 0, 22], V: [V, 16, -10] }, { dots: [P, Q, R, S, Tt, U, V, W] });
  const t = flat(640, 400, 46);
  const f = ([x, , z]) => [x, 6 - z];
  g += T(780, 34, "(3) 面ADHE") + t.grid(6, 6) + draw(t, { fills: [[rectP(0, 0, 6, 6), "none", 1, INK]], lines: [[f(P), f(p.H), { color: ORANGE, width: 4 }], [f(R), f(U), { color: BLUE, width: 4 }]], dots: [f(V)], names: { A: [0, 6], D: [6, 6], E: [0, 0], H: [6, 0], P: [f(P), -18, 0], R: [f(R), 0, -18], U: [f(U), 0, 22], V: [f(V), 18, -12] } });
  await save("SK2025-4_見取り図と面.png", 990, 580, g);
}
