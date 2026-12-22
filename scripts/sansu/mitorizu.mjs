// 立体図形・平面図形のカードの解説に入れる見取り図・真上から見た図・考え方の図（自作）を、算数マスターの図のフォルダに書き出す。
// 使い方：node scripts/sansu/mitorizu.mjs [ファイル名の一部] → npm run sansu
// 手順（「見取り図入れて」と言われたとき）は docs/見取り図の入れ方.md
//
// 点は [x, y, z]＝[右へ, 手前へ, 下へ]（cm。上の面の左おくが [0,0,0]）。点の場所は目分量で書かず、section・cross で計算して出す。
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SRC = resolve(ROOT, process.env.SANSU_SRC ?? "../20261009_算数マスター");
const only = process.argv[2];

// 色の意味は全部の図で同じにする：黄色＝答えの切り口・立体、オレンジ＝今考えている部分、青＝切る平面
const [YELLOW, ORANGE, BLUE, INK, GRAY] = ["#ef9f27", "#d85a30", "#378add", "#222", "#999"];

// ───── 計算 ─────

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const outer = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6);
/** 点 a から b へ、t（0〜1）だけ進んだ点。まん中は mid(a, b) */
const mid = (a, b, t = 0.5) => a.map((v, i) => v + (b[i] - v) * t);

/** 直方体の頂点（ABCD が上の面、EFGH が下の面。A が左おく、B が左手前、C が右手前、D が右おく）と辺 */
const box = (w, d = w, h = w) => {
  const [A, B, C, D] = [[0, 0, 0], [0, d, 0], [w, d, 0], [w, 0, 0]];
  const [E, F, G, H] = [A, B, C, D].map(([x, y]) => [x, y, h]);
  const p = { A, B, C, D, E, F, G, H };
  return { p, front: ["AB", "BC", "CD", "DA", "BF", "CG", "DH", "FG", "GH"].map((e) => [...e].map((k) => p[k])), back: ["AE", "EF", "EH"].map((e) => [...e].map((k) => p[k])) };
};
/** 3点を通る平面が、でっぱりだけの立体（辺 edges の一覧）を切ったときの切り口の頂点（まわる順） */
const section = (edges, [a, b, c]) => {
  const n = outer(sub(b, a), sub(c, a));
  const pts = [];
  const add = (p) => pts.some((q) => near(p, q)) || pts.push(p);
  for (const [p, q] of edges) {
    const [s, t] = [dot(n, sub(p, a)), dot(n, sub(q, a))];
    if (Math.abs(s) < 1e-9) add(p);
    if (Math.abs(t) < 1e-9) add(q);
    if (s * t < -1e-12) add(mid(p, q, s / (s - t)));
  }
  const g = pts[0].map((_, i) => pts.reduce((s, p) => s + p[i], 0) / pts.length);
  const u = sub(pts[0], g);
  const v = outer(n, u);
  const angle = (p) => Math.atan2(dot(sub(p, g), v) / Math.hypot(...v), dot(sub(p, g), u) / Math.hypot(...u));
  return pts.sort((p, q) => angle(p) - angle(q));
};
/** 同じ平面の上にある直線 ab と直線 cd の交点（2次元でも3次元でもよい）。交わらなければエラー */
const cross = (a, b, c, d) => {
  const [u, v, w] = [sub(b, a), sub(d, c), sub(c, a)];
  const [uu, uv, vv] = [dot(u, u), dot(u, v), dot(v, v)];
  const det = uu * vv - uv * uv;
  if (Math.abs(det) < 1e-9) throw new Error("cross: 平行な線");
  const p = mid(a, b, (dot(u, w) * vv - uv * dot(v, w)) / det);
  if (!near(p, mid(c, d, (uv * dot(u, w) - uu * dot(v, w)) / det))) throw new Error("cross: ねじれの位置で交わらない");
  return p;
};
/** でっぱりだけの立体（面 faces の一覧。頂点はまわる順）の、見える面・見える辺（front）・見えない辺（back）。dir は sketch と同じ向き */
const hull = (faces, { right, front, down }) => {
  let eye = outer([right[0], front[0], down[0]], [right[1], front[1], down[1]]); // 見ている人の方へ向かう向き（上から見る）
  if (eye[2] > 0) eye = eye.map((v) => -v);
  const all = faces.flat();
  const g = [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / all.length);
  const seen = faces.filter((f) => {
    const n = outer(sub(f[1], f[0]), sub(f[2], f[0]));
    return dot(n, eye) * dot(n, sub(f[0], g)) > 1e-9;
  });
  const edges = [];
  for (const f of faces) f.forEach((a, i) => {
    const b = f[(i + 1) % f.length];
    const old = edges.find(({ e: [p, q] }) => (near(p, a) && near(q, b)) || (near(p, b) && near(q, a)));
    if (old) old.see ||= seen.includes(f);
    else edges.push({ e: [a, b], see: seen.includes(f) });
  });
  return { faces: seen, front: edges.filter((v) => v.see).map((v) => v.e), back: edges.filter((v) => !v.see).map((v) => v.e) };
};
/** でっぱりだけの立体の体積（中の1点と各面を結んだすい体の合計） */
const volume = (faces) => {
  const all = faces.flat();
  const g = [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / all.length);
  let v = 0;
  for (const f of faces) for (let i = 1; i < f.length - 1; i++) v += Math.abs(dot(sub(f[0], g), outer(sub(f[i], f[0]), sub(f[i + 1], f[0])))) / 6;
  return v;
};

// ───── かく ─────

/** 見取り図の投影。origin＝[0,0,0] をかく場所。right・front・down＝1cm の向き。問題の図と向きをそろえる */
const sketch = ({ origin, scale = 1, right = [65, 12], front = [-50, 31], down = [0, 67] }) => pen(([x, y, z]) => [0, 1].map((i) => origin[i] + scale * (right[i] * x + front[i] * y + down[i] * z)));
/** 真上から見た図（z は見ない）。from＝左上にくる点 */
const top = ({ origin, scale, from = [0, 0] }) => pen(([x, y]) => [origin[0] + scale * (x - from[0]), origin[1] + scale * (y - from[1])]);

function pen(project) {
  const P = (p) => project(p).map((v) => +v.toFixed(1));
  const line = (a, b, { color = INK, width = 2.5, dash } = {}) => {
    const [[x1, y1], [x2, y2]] = [P(a), P(b)];
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  };
  return {
    line,
    lines: (list, opt) => list.map(([a, b]) => line(a, b, opt)).join(""),
    /** 面。fill に色を入れるとぬる（opacity でうすく） */
    face: (pts, { fill = "none", opacity = 0.5, color = fill, width = 2.5 } = {}) =>
      `<polygon points="${pts.map((p) => P(p).join(",")).join(" ")}" fill="${fill}" fill-opacity="${opacity}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`,
    dots: (pts, color = ORANGE) => pts.map((p) => P(p)).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${color}"/>`).join(""),
    /** 字。dx・dy で線からずらす。白いふちどりつき */
    label: (p, s, dx = 0, dy = 0, { size = 26, color = INK } = {}) => {
      const [x, y] = P(p);
      return `<text x="${x + dx}" y="${y + dy}" font-size="${size}" fill="${color}" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke" text-anchor="middle" dominant-baseline="central">${s}</text>`;
    },
    /** たて横 1cm のマス目 */
    grid: (w, d) => [...Array(w + 1).keys()].map((n) => line([n, 0], [n, d], { color: GRAY, width: 1 })).join("") + [...Array(d + 1).keys()].map((n) => line([0, n], [w, n], { color: GRAY, width: 1 })).join(""),
  };
}

let count = 0;
/** dir＝算数マスターの単元のフォルダ（その下の 図/ に書き出す）、name＝「学校の記号＋年-大問_内容.png」 */
async function save(dir, name, w, h, body) {
  if (only && !name.includes(only)) return;
  const out = join(SRC, dir, "図");
  mkdirSync(out, { recursive: true });
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Yu Gothic, Meiryo, sans-serif"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`))
    .png()
    .toFile(join(out, name));
  console.log(join(out, name));
  count++;
}

const [RITTAI, HEIMEN] = ["07_立体図形/入試", "06_平面図形/入試"];

// ───── 問題ごとの図 ─────

// 聖光 2021年 1回 大問5(3)：深さ4cmの面で切った切り口。右下の三角形アイウの面積
{
  const { p, front, back } = box(6);
  const { A, B, C, D, E, F, G, H } = p;
  const [M, N, P] = [mid(A, D), mid(B, C), [0, 0, 4]];
  const at = ([x, y]) => [x, y, 4];
  const level = section([...front, ...back], [P, [6, 0, 4], [0, 6, 4]]);
  const [a, i, e] = [at(C), cross(B, G, at(B), at(C)), cross(D, G, at(D), at(C))];
  const u = cross(i, e, at(M), at(C));
  const cut = [P, at(M), u, i, at(N)];

  const s = sketch({ origin: [440, 70] });
  let g = s.lines(back, { width: 2, dash: "7 6" }) + s.face([B, D, G], { fill: BLUE, opacity: 0.12 }) + s.face(level, { color: GRAY, width: 2 });
  g += s.face(cut, { fill: YELLOW, opacity: 0.55 }) + s.face([a, i, u], { fill: ORANGE, opacity: 0.75 }) + s.line(u, e, { color: BLUE });
  g += s.lines([[A, N], [M, C]], { width: 2, dash: "10 5" }) + s.lines(front) + s.dots([P, a, i, u, e]);
  g += s.label(A, "A", 0, -26) + s.label(B, "B", -26) + s.label(C, "C", -20, -28) + s.label(D, "D", 26) + s.label(M, "M", 6, -26) + s.label(N, "N", -8, 28);
  g += s.label(E, "E", -22, -16) + s.label(F, "F", -26) + s.label(G, "G", 0, 30) + s.label(H, "H", 26) + s.label(P, "P", -22, -14);
  g += s.label(a, "ア", 26, 16) + s.label(i, "イ", -12, 28) + s.label(u, "ウ", -4, -28) + s.label(e, "エ", 26, 14);
  g += s.label([6, 6, 2], "4cm", 34, 0, { size: 22 }) + s.label([6, 6, 4.7], "2cm", -28, 0, { size: 22 });
  await save(RITTAI, "SK2021-5_見取り図.png", 920, 780, g);

  const t = top({ origin: [70, 80], scale: 62 });
  let h = t.face(cut, { fill: YELLOW, opacity: 0.55 }) + t.face([a, i, u], { fill: ORANGE, opacity: 0.75 }) + t.grid(6, 6) + t.face([A, B, C, D], { color: INK });
  h += t.lines([[A, N], [M, C]]) + t.line(i, e, { color: BLUE, width: 4 });
  h += t.label(A, "P", -20, -18) + t.label(M, "Mの下", 0, -24) + t.label(N, "Nの下", -26, 30) + t.label(i, "イ", 0, 30) + t.label(a, "ア", 20, 26) + t.label(e, "エ", 26) + t.label(u, "ウ", -26, -10);
  // 右下の拡大図
  const z = top({ origin: [600, 80], scale: 165, from: [4, 4] });
  const foot = [u[0], 6];
  h += z.face([i, a, e], { color: GRAY, width: 2 }) + z.face([i, a, u], { fill: ORANGE, opacity: 0.35 }) + z.line(i, e, { color: BLUE, width: 4 }) + z.line(cross(M, C, [4, 4, 0], [6, 4, 0]), a) + z.line(u, foot, { width: 3, dash: "9 7" }) + z.dots([i, a, e, u]);
  h += z.label(i, "イ", -26) + z.label(a, "ア", 28) + z.label(e, "エ", 28) + z.label(u, "ウ", 32, -10) + z.label([5, 4], "Mの方へ", 0, -24, { size: 22 });
  h += z.label(mid(u, foot), "②", -26) + z.label(mid(i, foot), "②", 0, 28) + z.label(mid(foot, a), "①", 0, 28) + z.label([5, 6], "イア＝2cm＝③", 0, 72);
  await save(RITTAI, "SK2021-5_真上から.png", 1000, 510, h);
}

// 聖光 2023年 1回 大問4：三角すいA-GMNを、(1)高さ2cmの面 (2)側面CGHDから1cmの面 で切る。(3)Gをふくむ立体を2つに分ける
{
  const { p, front, back } = box(4);
  const { A, B, C, D, E, F, G, H } = p;
  const [M, N] = [mid(F, G), mid(G, H)];
  const sui = [[A, G], [A, M], [A, N], [G, M], [M, N], [N, G]]; // 三角すいの辺
  const dir = { right: [120, 0], front: [-46, 27], down: [0, 124] };
  /** 立方体と三角すい。cut＝切る平面と立方体の切り口、inner＝三角すいの切り口 */
  const draw = (s, cut, inner) => {
    let g = s.lines(back, { width: 2, dash: "7 6" }) + s.face(cut, { fill: BLUE, opacity: 0.12 }) + s.line(M, N, { width: 2, dash: "7 6" });
    g += s.lines(front) + s.face(inner, { fill: YELLOW, opacity: 0.75, color: ORANGE }) + s.lines([[A, M], [A, G], [A, N]]) + s.dots(inner);
    g += s.label(A, "A", -8, -24) + s.label(B, "B", -24) + s.label(C, "C", -18, -22) + s.label(D, "D", 24) + s.label(E, "E", -22, -14) + s.label(F, "F", -20, 18);
    return g + s.label(G, "G", 6, 28) + s.label(H, "H", 24) + s.label(M, "M", 0, 28) + s.label(N, "N", 22, 18);
  };

  // (1) カ・キ・ク＝AG・AM・ANの真ん中
  {
    const [ka, ki, ku] = [G, M, N].map((q) => mid(A, q));
    const s = sketch({ origin: [220, 60], scale: 0.85, ...dir });
    const plane = [[0, 0, 2], [4, 0, 2], [0, 4, 2]];
    let g = draw(s, section([...front, ...back], plane), section(sui, plane));
    g += s.label(ka, "カ", 24, 14) + s.label(ki, "キ", -24, 10) + s.label(ku, "ク", 26, -8);
    const t = top({ origin: [710, 130], scale: 75 });
    g += t.grid(4, 4) + t.face([A, B, C, D], { color: INK }) + t.face([ka, ki, ku], { fill: YELLOW, opacity: 0.75, color: ORANGE }) + t.lines([[A, M], [A, G], [A, N], [M, N]], { width: 2, color: GRAY }) + t.dots([ka, ki, ku]);
    g += t.label(A, "A", -18, -20) + t.label(G, "G", 18, 22) + t.label(M, "M", 0, 28) + t.label(N, "N", 26) + t.label(ka, "カ", 22, 18) + t.label(ki, "キ", -24, 12) + t.label(ku, "ク", 22, -18) + t.label([2, 0], "真上から見た図", 0, -56);
    await save(RITTAI, "SK2023-4_1の見取り図.png", 1080, 640, g);
  }

  // (2) ア＝GMの真ん中、イ＝MNの真ん中、ウ・エ＝AN・AGを3：1に分ける点
  const [a, i, u, e] = [mid(G, M), mid(M, N), mid(A, N, 0.75), mid(A, G, 0.75)];
  {
    const s = sketch({ origin: [240, 60], ...dir });
    const plane = [[3, 0, 0], [3, 4, 0], [3, 0, 4]];
    let g = draw(s, section([...front, ...back], plane), section(sui, plane));
    g += s.label(a, "ア", 0, 28) + s.label(i, "イ", 24, 16) + s.label(u, "ウ", 26, -12) + s.label(e, "エ", -24, -8);
    g += s.label([3.5, 0, 0], "1cm", 0, -22, { size: 22 }) + s.label([1.5, 0, 0], "3cm", 0, -22, { size: 22 });
    // 側面CGHDの方から見た図：左が手前（C・G）、右がおく（D・H）
    const v = top({ origin: [810, 190], scale: 75 });
    const side = ([, y, z]) => [4 - y, z];
    const w = (q, ...r) => v.label(side(q), ...r);
    g += v.grid(4, 4) + v.face([C, G, H, D].map(side), { color: INK }) + v.lines([[A, G], [A, N]].map((l) => l.map(side)), { width: 2, color: GRAY });
    g += v.face([a, i, u, e].map(side), { fill: YELLOW, opacity: 0.75, color: ORANGE }) + v.line(side(e), [1, 4], { width: 2.5, dash: "7 6" }) + v.dots([a, i, u, e].map(side));
    g += w(C, "C", -18, -18) + w(D, "D（A）", 8, -22) + w(G, "G", -20, 10) + w(H, "H", 20, 10) + w(N, "N", 0, 26) + w(a, "ア", 0, 28) + w(i, "イ", 0, 28) + w(u, "ウ", 24, -14) + w(e, "エ", -20, -16);
    g += v.label([1.75, 3], "1.5cm", -2, -22, { size: 22 }) + v.label([0.5, 4], "1cm", 0, 28, { size: 22 }) + v.label([2, 0], "側面CGHDの方から見た図", 0, -66);
    await save(RITTAI, "SK2023-4_2の見取り図.png", 1180, 730, g);
  }

  // (3) Gをふくむ立体（N・G・ア・イ・ウ・エ）を、面Nアエで分ける
  {
    const at = (x) => {
      const s = sketch({ origin: [0, 0], scale: 2, ...dir });
      return { ...s, move: (body) => `<g transform="translate(${x},-740)">${body}</g>` };
    };
    const names = (s, q) => s.dots([a, e, N]) + s.label(a, "ア", -26, 10) + s.label(e, "エ", -20, -22) + s.label(N, "N", 28) + q;
    const l = at(-300);
    let g = l.move(
      l.face([a, i, u, e], { fill: YELLOW, opacity: 0.75, color: "none" }) + l.face([a, e, N], { fill: BLUE, opacity: 0.1, color: "none" }) + l.lines([[a, i], [i, u], [i, N]], { width: 2, dash: "7 6" }) + l.lines([[a, e], [e, u], [u, N], [a, N], [e, N]]) +
        l.dots([i, u]) + names(l, l.label(i, "イ", 24, -14) + l.label(u, "ウ", 0, -26)),
    );
    const r = at(200);
    g += r.move(
      r.face([a, G, N], { fill: ORANGE, opacity: 0.45, color: "none" }) + r.line(a, N, { width: 2, dash: "7 6" }) + r.lines([[a, e], [e, G], [a, G], [G, N], [e, N]]) + r.line(e, [3, 3, 4], { width: 2, dash: "4 5", color: BLUE }) + r.dots([G]) + r.dots([i], BLUE) + r.label(i, "イの場所", 58, -14, { size: 22, color: BLUE }) +
        names(r, r.label(G, "G", 14, 28) + r.label(mid(a, G), "1cm", 0, 26, { size: 22 }) + r.label(mid(G, N), "2cm", 36, 16, { size: 22 }) + r.label([3, 3, 3.6], "1cm", 34, 0, { size: 22, color: BLUE })),
    );
    g += `<g font-size="26" fill="${INK}" text-anchor="middle"><text x="250" y="560">すい1：底面アイウエ・頂点N</text><text x="780" y="560">すい2：底面アGN・頂点エ</text></g>`;
    await save(RITTAI, "SK2023-4_3の分け方.png", 1080, 590, g);
  }
}

// 灘 2009年 2日目 大問5：3・4・5の直角三角形を6つ。O＝集まる点、ア＝右上の頂点、イ・ウ＝A・Cの三角形の直角の頂点
// たての線を1本かき、直角をはさむ2つの直角三角形（オレンジと青）が、もとの三角形と同じ形になることを見せる
{
  const [O, a, e] = [[0, 0], [3, 4], [3, 0]];
  /** O から p の向きに3cm進んだ直角の頂点と、そこから左へ直角に4cm進んだ頂点 */
  const next = (p) => {
    const [x, y] = p.map((v) => v / Math.hypot(...p));
    return [[3 * x, 3 * y], [3 * x - 4 * y, 3 * y + 4 * x]];
  };
  const [i, A] = next(a);
  const [u, C] = next(A);
  const [B, D] = [A, C].map(([x, y]) => [x, -y]);
  const [ka, ki] = [[i[0], 0], [i[0], A[1]]]; // イを通るたての線
  const [ku, ke] = [[u[0], 0], [u[0], C[1]]]; // ウを通るたての線
  if (!near([A[1] - B[1], C[1] - D[1]], [9.6, 3.52])) throw new Error("灘2009-5：図の AB・CD が答えと合わない");
  const flat = ({ origin, scale }) => {
    const t = pen(([x, y]) => [origin[0] + scale * x, origin[1] - scale * y]);
    const unit = (p, q) => sub(q, p).map((v) => v / Math.hypot(...sub(q, p)));
    return {
      ...t,
      /** 直角のしるし */
      right: (p, q, r, size = 20 / scale) => {
        const [m, n] = [unit(p, q), unit(p, r)].map((v) => v.map((k) => k * size));
        const [s1, s2, s3] = [p.map((v, k) => v + m[k]), p.map((v, k) => v + m[k] + n[k]), p.map((v, k) => v + n[k])];
        return t.lines([[s1, s2], [s2, s3]], { width: 2 });
      },
      /** 角 qpr の中に ● か × をかく。far＝頂点からのきょり（px） */
      angle: (p, q, r, s, far = 44) => {
        const [m, n] = [unit(p, q), unit(p, r)];
        const w = unit([0, 0], m.map((v, k) => v + n[k]));
        return t.label(p.map((v, k) => v + (w[k] * far) / scale), s, 0, 0, { size: 24, color: "#1d7a3a" });
      },
    };
  };
  const half = (t, list, opt) => list.map((tri) => t.face(tri, opt)).join("");
  const up = [[O, e, a], [O, i, A], [O, u, C]];
  const small = { size: 23 };

  // 全体の作戦
  {
    const t = flat({ origin: [330, 330], scale: 56 });
    let g = half(t, [...up, ...up.map((tri) => tri.map(([x, y]) => [x, -y]))], { color: INK, width: 2 });
    g += t.line([-5.3, 0], [3.7, 0], { color: BLUE, width: 3, dash: "9 7" }) + t.line(A, B, { color: YELLOW, width: 4 }) + t.line(C, D, { color: ORANGE, width: 4 });
    g += t.label(A, "A", 0, -22) + t.label(B, "B", 0, 24) + t.label(C, "C", -4, -22) + t.label(D, "D", -4, 24) + t.label(O, "O", 2, 46) + t.label([-4, 0], "おり目", 0, -20, { size: 22, color: BLUE });
    g += `<g font-size="25" fill="${INK}"><text x="580" y="250">青い線でおると、上と下がぴったり重なる</text><text x="580" y="310">AB＝（青い線からAまでの高さ）×2</text><text x="580" y="360">CD＝（青い線からCまでの高さ）×2</text><text x="580" y="420">→ 上の半分だけ考える</text></g>`;
    await save(HEIMEN, "ND2009-5_作戦.png", 1090, 660, g);
  }

  // (1) Aの高さ
  {
    const t = flat({ origin: [310, 640], scale: 115 });
    let g = t.face([O, i, ka], { fill: ORANGE, opacity: 0.45 }) + t.face([i, ki, A], { fill: BLUE, opacity: 0.3 }) + half(t, up.slice(0, 2), { color: INK });
    g += t.line([-2, 0], [3.5, 0], { width: 2 }) + t.line(A, [A[0], 0], { color: YELLOW, width: 5 });
    g += t.right(e, O, a) + t.right(i, O, A) + t.right(ka, O, i) + t.right(ki, i, A);
    g += t.angle(O, ka, i, "●") + t.angle(i, O, ka, "×", 62) + t.angle(i, ki, A, "●", 40) + t.angle(A, ki, i, "×", 78) + t.angle(a, O, e, "×", 78);
    g += t.dots([O, i, A, a]) + t.label(O, "O", 0, 30) + t.label(a, "ア", 24, -14) + t.label(i, "イ", 28, 4) + t.label(A, "A", -14, -24) + t.label(ka, "カ", 0, 30) + t.label(ki, "キ", 14, -22);
    g += t.label(mid(O, i), "3cm", -34, -14, small) + t.label(mid(i, A), "4cm", -22, 26, small) + t.label(mid(ka, i), "2.4cm", 42, 34, small) + t.label(mid(i, ki), "2.4cm", 44, 0, small) + t.label(mid(e, a), "4cm", 34, 0, small) + t.label(a, "Oア＝5cm", 30, -52, small);
    g += t.label(mid(A, ki), "3.2cm", 0, -22, small) + t.label(mid(O, ka), "1.8cm", 0, 28, small) + t.label([A[0] / 2, 0], "1.4cm", 0, 28, small);
    g += t.lines([[[0, -0.55], [3, -0.55]], [[0, -0.47], [0, -0.63]], [[3, -0.47], [3, -0.63]]], { color: GRAY, width: 2 }) + t.label([1.5, -0.55], "3cm", 0, 0, small);
    g += t.label([A[0], A[1] / 2], "4.8cm", -46, 0, { size: 26 });
    await save(HEIMEN, "ND2009-5_1のAの高さ.png", 860, 740, g);
  }

  // (2) Cの高さ と、同じ形の三角形3つ
  {
    const t = flat({ origin: [640, 640], scale: 115 });
    let g = t.face([O, u, ku], { fill: ORANGE, opacity: 0.45 }) + t.face([u, ke, C], { fill: BLUE, opacity: 0.3 }) + t.face([O, u, C], { color: INK }) + t.line(u, A) + t.line([-5.1, 0], [0.5, 0], { width: 2 });
    g += t.line(A, [A[0], 0], { color: GRAY, width: 2, dash: "7 6" }) + t.line(C, [C[0], 0], { color: YELLOW, width: 5 }) + t.right(u, O, C) + t.right(ku, O, u) + t.right(ke, C, u);
    g += t.angle(u, O, ku, "×", 92) + t.angle(u, C, ke, "●", 62) + t.angle(C, u, ke, "×", 100) + t.angle(O, u, ku, "●", 36);
    g += t.dots([O, u, A, C]) + t.label(O, "O", 10, 30) + t.label(A, "A", 0, -26) + t.label(C, "C", -24, -8) + t.label(u, "ウ", 26, -6) + t.label(ku, "ク", 0, 30) + t.label(ke, "ケ", 24, 6);
    g += t.label(mid(u, C), "4cm", -8, -24, small) + t.label(mid(O, u), "3cm", 34, -6, small) + t.label([C[0], C[1] / 2], "1.76cm", -52, 0, { size: 26 });
    // 同じ形の三角形を、同じ向きにそろえてならべる（よこ・たて・ななめ）
    const row = (x, k, fill, opacity, names, [yoko, tate, naname], title) => {
      const r = flat({ origin: [x, 560], scale: 88 });
      const [p, q, s] = [[0, 0], [0, A[1] * k], [-A[0] * k, 0]];
      let b = r.face([p, q, s], { fill, opacity, color: INK }) + r.right(p, q, s, 0.18) + r.label(q, names[0], 0, -22) + r.label(p, names[1], -20, 8) + r.label(s, names[2], 22, 8);
      b += r.label(mid(p, q), tate, -38, 0, small) + r.label(mid(p, s), yoko, 0, 28, small) + r.label(mid(q, s), naname, 40, -8, small);
      return b + r.label([0.6 * k, 0], title, 0, 74, small);
    };
    g += row(850, 1, GRAY, 0.2, ["A", "", "O"], ["1.4", "4.8", "5"], "もとの形") + row(1090, 0.6, ORANGE, 0.45, ["ウ", "ク", "O"], ["0.84", "2.88", "3"], "×3/5") + row(1310, 0.8, BLUE, 0.3, ["C", "ケ", "ウ"], ["1.12", "3.84", "4"], "×4/5");
    await save(HEIMEN, "ND2009-5_2のCの高さ.png", 1480, 710, g);
  }
}

// 灘 2010年 2日目 大問2：(1) 四角すい (2) 立方体から、さかさまの四角すいを取りのぞいた立体
{
  const { p, front, back } = box(6);
  const { A, B, C, D, E, F, G, H } = p;
  const dir = { right: [54, 0], front: [-16, 26], down: [0, 54] };
  const thin = { color: GRAY, width: 1.5 };
  const small = { size: 22 };
  {
    const sui = [[E, F, G, H], [A, E, F], [A, E, H], [A, F, G], [A, G, H]];
    if (Math.abs(volume(sui) - 72) > 1e-6) throw new Error("灘2010-2：四角すいの体積が72でない");
    const e = hull(sui, dir);
    const s = sketch({ origin: [190, 110], ...dir });
    let g = s.lines([...front, ...back], thin) + s.face([A, F, G, H], { fill: YELLOW, opacity: 0.4, color: "none" }) + s.lines(e.back, { dash: "8 6" }) + s.lines(e.front, { width: 3.5 }) + s.dots([A]);
    g += s.label(A, "ア", -22, -18) + s.label(E, "イ", 22, -18) + s.label(F, "ウ", -24, 10) + s.label(G, "エ", 12, 28) + s.label(H, "オ", 26, 4);
    g += s.label(mid(A, E), "6cm", 32, 24, small) + s.label(mid(F, G), "6cm", 0, 28, small) + s.label(mid(G, H), "6cm", 36, 8, small) + s.label([3, 0, 0], "見取り図", 0, -62);
    const t = top({ origin: [690, 150], scale: 52 });
    g += t.face([A, F, G], { fill: YELLOW, opacity: 0.55, color: "none" }) + t.face([A, G, H], { fill: ORANGE, opacity: 0.4, color: "none" }) + t.face([A, B, C, D], { color: INK, width: 3 }) + t.line(A, G, { width: 3 }) + t.dots([A]);
    g += t.label(A, "ア（真下がイ）", 0, -26) + t.label(F, "ウ", -24, 14) + t.label(G, "エ", 24, 14) + t.label(H, "オ", 24, -12) + t.label([2, 4], "Aの1枚目", 0, 0, small) + t.label([4, 2], "Aの2枚目", 0, 0, small) + t.label([3, 0], "真上から見た図", 0, -102);
    await save(RITTAI, "ND2010-2_1の見取り図.png", 1080, 640, g);
  }
  {
    const s = sketch({ origin: [170, 130], ...dir });
    let g = s.lines(back, { width: 2, dash: "8 6" }) + s.face([A, B, G, D], { fill: ORANGE, opacity: 0.45, color: "none" }) + s.lines([[A, G]], { color: ORANGE, dash: "8 6" }) + s.lines(front) + s.lines([[B, G], [D, G]], { color: ORANGE, width: 3 }) + s.dots([C, G]);
    g += s.label(C, "カ", 26, 12) + s.label(G, "キ", 12, 28) + s.label(A, "ク", -14, -24) + s.label(E, "ケ", 22, -18) + s.label([3, 0, 0], "取りのぞく四角すい（オレンジ）", 20, -78, small);
    const r = sketch({ origin: [630, 130], ...dir });
    g += r.lines([[B, C], [C, D], [C, G]], { ...thin, dash: "4 5" });
    g += r.face([A, B, G], { fill: YELLOW, opacity: 0.75, color: "none" }) + r.face([A, G, D], { fill: YELLOW, opacity: 0.5, color: "none" }) + r.face([B, F, G], { fill: YELLOW, opacity: 0.25, color: "none" }) + r.face([D, G, H], { fill: YELLOW, opacity: 0.25, color: "none" });
    g += r.lines(back, { dash: "8 6" }) + r.lines([[A, B], [A, D], [A, G], [B, G], [D, G], [B, F], [F, G], [G, H], [D, H]], { width: 3.5 }) + r.dots([G]);
    g += r.label(G, "キ", 12, 28) + r.label(A, "ク", -14, -24) + r.label(E, "ケ", 22, -18) + r.label([3, 0, 0], "のこった立体（答え）", 0, -78, small);
    const t = top({ origin: [1090, 180], scale: 46 });
    g += t.face([A, B, C], { fill: YELLOW, opacity: 0.75, color: "none" }) + t.face([A, C, D], { fill: YELLOW, opacity: 0.5, color: "none" }) + t.face([A, B, C, D], { color: INK, width: 3 }) + t.line(A, C, { width: 3 }) + t.dots([C]);
    g += t.label(A, "ク", -18, -20) + t.label(C, "キ（深さ6cm）", -50, 30) + t.label([2, 4], "ななめの面", 0, 0, { size: 20 }) + t.label([4, 2], "ななめの面", 0, 0, { size: 20 }) + t.label([3, 0], "真上から見た図", 0, -128, small);
    await save(RITTAI, "ND2010-2_2の見取り図.png", 1420, 660, g);
  }
}

// 渋渋 2014年 1回 大問3：立方体のかどを8つ切り落とした立体。(3) は展開図を実際に組み立てて、頂点の名前を計算で出す
{
  const { p: q, front, back } = box(6);
  const V = { A: [0, 3, 0], B: [3, 6, 0], C: [6, 3, 0], D: [3, 0, 0], P: [0, 6, 3], ア: [6, 6, 3], イ: [6, 0, 3], ウ: [0, 0, 3], エ: [3, 6, 6], オ: [6, 3, 6], カ: [3, 0, 6], キ: [0, 3, 6] };
  const F = ["ABCD", "PBアエ", "Cイオア", "Dウカイ", "AウキP", "エオカキ", "ABP", "BCア", "CDイ", "DAウ", "Pエキ", "アオエ", "イカオ", "ウキカ"]; // 面（頂点はまわる順）
  const faces = F.map((f) => [...f].map((k) => V[k]));
  if (Math.abs(volume(faces) - 180) > 1e-6) throw new Error("渋渋2014-3：体積が180でない");
  const dir = { right: [66, 0], front: [-18, 26], down: [0, 66] };
  const e = hull(faces, dir);
  if (e.front.length + e.back.length !== 24) throw new Error("渋渋2014-3：辺が24本でない");
  const small = { size: 22 };
  const at = { A: [-22, -8], B: [6, 28], C: [24, -8], D: [0, -24], P: [-24, 4], ア: [-40, 0], イ: [26, 0], ウ: [22, -12], エ: [0, 28], オ: [24, 14], カ: [4, -24], キ: [-24, 10] };
  const names = (s, keys) => keys.map((k) => s.label(V[k], k, ...at[k])).join("");

  // 立方体の中に入れた見取り図と、真上から見た図
  {
    const s = sketch({ origin: [200, 110], ...dir });
    let g = s.lines([...front, ...back], { color: GRAY, width: 1.5 }) + s.face([V.B, V.C, q.C], { fill: ORANGE, opacity: 0.5 }) + s.face([V.B, V.ア, q.C], { fill: ORANGE, opacity: 0.5 }) + s.face([V.C, V.ア, q.C], { fill: ORANGE, opacity: 0.5 });
    g += e.faces.map((f) => s.face(f, { fill: YELLOW, opacity: f.length === 4 ? 0.45 : 0.2, color: "none" })).join("") + s.lines(e.back, { width: 2, dash: "7 6" }) + s.lines(e.front, { width: 3.5 });
    g += names(s, [..."ABCDP"]) + s.label(mid(V.B, q.C), "3cm", 0, 20, small) + s.label(mid(q.C, V.ア), "3cm", 32, 8, small) + s.label(mid(q.C, V.C), "3cm", 34, 0, small) + s.label(mid(q.F, q.G), "6cm", 0, 56, small) + s.label([3, 0, 0], "立方体の中にかいた見取り図", 0, -72);
    const t = top({ origin: [780, 130], scale: 62 });
    g += t.face([q.A, q.B, q.C, q.D], { fill: YELLOW, opacity: 0.2, color: INK, width: 3 }) + t.face([V.A, V.B, V.C, V.D], { fill: YELLOW, opacity: 0.55, color: INK, width: 3 }) + t.line(V.A, V.C, { color: BLUE, width: 3, dash: "9 7" }) + t.line(V.B, V.D, { color: BLUE, width: 3, dash: "9 7" });
    g += t.label(V.A, "A", -24) + t.label(V.B, "B", 0, 28) + t.label(V.C, "C", 24) + t.label(V.D, "D", 0, -24) + t.label(q.B, "P", -20, 18) + t.label([1.7, 3], "6cm", 0, -20, { ...small, color: BLUE }) + t.label([3, 0], "真上から見た図", 0, -92);
    await save(RITTAI, "SS2014-3_見取り図と真上から.png", 1210, 680, g);
  }

  // 展開図：となりの面を1つずつ外側にひらく。steps＝[もとの面の番号, もとの面の何本目の辺, 何角形]（0番＝まん中の正方形）
  {
    /** 辺 ab の外側（進む向きの左）に、正 n 角形をつける */
    const grow = (a, b, n) => {
      const pts = [b, a];
      const turn = (2 * Math.PI) / n;
      while (pts.length < n) {
        const [[x1, y1], [x2, y2]] = pts.slice(-2);
        const [dx, dy] = [x2 - x1, y2 - y1];
        pts.push([x2 + dx * Math.cos(turn) - dy * Math.sin(turn), y2 + dx * Math.sin(turn) + dy * Math.cos(turn)]);
      }
      return pts;
    };
    /** 辺 ab をはさんで、面 from のとなりにある面の頂点を、b, a からまわる順に */
    const across = (from, a, b) => {
      const f = F.find((k) => k !== from.id && k.includes(a) && k.includes(b));
      const i = f.indexOf(a);
      const ordered = f[(i + 1) % f.length] === b ? [...f.slice(0, i + 1)].reverse().join("") + [...f.slice(i + 1)].reverse().join("") : f.slice(i) + f.slice(0, i);
      return { id: f, keys: [b, ...ordered.slice(0, -1)] };
    };
    // 0＝正方形ABCD（図の向きに合わせて置く）から始める
    const c30 = [Math.cos(Math.PI / 6), 0.5];
    const [pc, pd] = [[0, 0], [-c30[0], -c30[1]]];
    const net = [{ id: "ABCD", keys: [..."CDAB"], pts: [pc, pd, [pd[0] - 0.5, pd[1] + c30[0]], [-0.5, c30[0]]] }];
    const open = (i, a, b, n) => {
      const f = net[i];
      const [ia, ib] = [a, b];
      const [ka, kb] = [f.keys[ia], f.keys[ib]];
      const nb = across(f, ka, kb);
      if (nb.keys.length !== n) throw new Error(`渋渋2014-3：${f.id} の ${ka}${kb} のとなりが${n}角形でない`);
      const center = (pts) => [0, 1].map((k) => pts.reduce((s, v) => s + v[k], 0) / pts.length);
      let pts = grow(f.pts[ia], f.pts[ib], n);
      const [m, o] = [mid(f.pts[ia], f.pts[ib]), center(f.pts)];
      if (dot(sub(center(pts), m), sub(o, m)) > 0) {
        // 内側にできたら、辺でひっくり返す
        const w = sub(f.pts[ib], f.pts[ia]);
        pts = pts.map((v) => mid(v, mid(f.pts[ia], f.pts[ib], dot(sub(v, f.pts[ia]), w) / dot(w, w)), 2));
      }
      net.push({ ...nb, pts });
      return net.length - 1;
    };
    // 面の頂点の番号は [辺のb, 辺のa, その先…]
    open(0, 2, 3, 3); // 1：ABP
    open(0, 3, 0, 3); // 2：Bの右の三角形
    const l = open(0, 0, 1, 3); // 3：CDの三角形。頂点は [D, C, 先]
    const mid0 = open(l, 1, 2, 4); // 4：まん中の正方形 [先, C, 右下, 右上]
    const ul = open(l, 2, 0, 4); // 5：左上の正方形 [D, 先, 上, 左]
    const ul3 = open(ul, 3, 0, 3); // 6：その左の三角形 [D, 左, 先]
    open(ul3, 1, 2, 4); // 7：左はしの正方形
    const t3 = open(mid0, 0, 3, 3); // 8：上の三角形 [右上, 左上, 先]
    const t4 = open(t3, 0, 2, 4); // 9：右上の正方形 [先, 右上, …]
    open(t4, 0, 3, 3); // 10
    open(t4, 3, 2, 3); // 11
    const r3 = open(mid0, 2, 3, 3); // 12：右の三角形 [右上, 右下, 先]
    open(r3, 1, 2, 4); // 13：右下の正方形
    if (new Set(net.map((f) => f.id)).size !== 14) throw new Error("渋渋2014-3：展開図の面が14こそろわない");

    const s = sketch({ origin: [150, 130], ...dir, scale: 0.95 });
    const near4 = (id) => id.includes("P");
    const paint = (id) => ({ fill: near4(id) ? (id.length === 4 ? YELLOW : ORANGE) : "none", opacity: 0.45, color: INK });
    let g = F.filter((id, i) => near4(id) && e.faces.includes(faces[i])).map((id) => s.face([...id].map((k) => V[k]), { ...paint(id), color: "none" })).join("");
    g += s.lines(e.back, { width: 2, dash: "7 6" }) + s.lines(e.front, { width: 3 }) + s.dots([V.P]) + names(s, Object.keys(V)) + s.label([3, 0, 0], "見取り図（頂点に名前をつける）", 10, -86, small);
    const t = top({ origin: [960, 440], scale: 118 });
    g += net.map((f) => t.face(f.pts, paint(f.id))).join("");
    // 同じ場所の点は1つにまとめ、名前は面の外側に出す
    const pts = [];
    for (const f of net) f.keys.forEach((k, i) => {
      const o = pts.find((v) => near(v.p, f.pts[i]));
      if (o && o.k !== k) throw new Error("渋渋2014-3：同じ点に2つの名前");
      const c = [0, 1].map((j) => f.pts.reduce((a, v) => a + v[j], 0) / f.pts.length);
      const w = sub(f.pts[i], c).map((v) => v / Math.hypot(...sub(f.pts[i], c)));
      if (o) o.w = o.w.map((v, j) => v + w[j]);
      else pts.push({ p: f.pts[i], k, w });
    });
    const same = pts.filter((v) => v.k === "P");
    g += t.dots(same.map((v) => v.p));
    for (const { p, k, w } of pts) {
      const n = Math.hypot(...w) || 1;
      g += t.label(p, k, (w[0] / n) * 24, (w[1] / n) * 24, { size: 24, color: k === "P" ? ORANGE : INK });
    }
    g += `<text x="900" y="44" font-size="22" text-anchor="middle" fill="${INK}">展開図（同じ名前＝組み立てると重なる）</text>`;
    await save(RITTAI, "SS2014-3_3の重なる点.png", 1290, 710, g);
  }
}

// 渋渋 2018年 1回 大問3：立方体からかどの三角すいを取った立体A（1つ）・B（向かい合う2つ）
{
  const { p, front, back } = box(6);
  const { A, B, C, D, E, F, G, H } = p;
  const dir = { right: [58, 0], front: [-18, 24], down: [0, 58] };
  const small = { size: 22 };
  const solidA = [[E, F, G, H], [A, B, F, E], [A, D, H, E], [A, B, D], [B, F, G], [D, G, H], [B, D, G]];
  const solidB = [[B, D, G], [A, F, H], [A, B, D], [B, F, G], [D, G, H], [A, B, F], [F, G, H], [A, D, H]];
  if (Math.abs(volume(solidA) - 180) > 1e-6 || Math.abs((volume(solidB) * 1000) / 216 - 2000 / 3) > 1e-6) throw new Error("渋渋2018-3：体積が答えと合わない");
  const kado = (s) => s.lines([[B, C], [C, D], [C, G]], { color: GRAY, width: 1.5, dash: "4 5" });
  const at = { A: ["ア", -8, -22], B: ["イ", -24, 0], D: ["ウ", 24, -6], E: ["エ", 20, -18], F: ["オ", -22, 14], G: ["カ", 8, 28], H: ["キ", 26, 4], C: ["ク", 24, 14] };
  const names = (s, keys, to = (v) => v) => [...keys].map((k) => s.label(to(p[k]), ...at[k])).join("");

  // (1) 展開図の例
  {
    const e = hull(solidA, dir);
    const s = sketch({ origin: [170, 260], ...dir });
    let g = kado(s) + s.face([B, D, G], { fill: YELLOW, opacity: 0.6, color: "none" }) + s.lines(e.back, { width: 2, dash: "7 6" }) + s.lines(e.front, { width: 3 }) + names(s, "ABDEFGH") + s.label(mid(mid(B, D), G, 1 / 3), "①") + s.label([3, 0, 0], "立体A", 0, -72);
    const t = top({ origin: [800, 440], scale: 30 });
    const r = 3 * Math.sqrt(3);
    const [e2, f2, g2, h2, b3, d3] = [[0, 0], [0, 6], [6, 6], [6, 0], [0, 12], [12, 0]];
    const z = [3 + r, 9 + r];
    if (Math.abs(Math.hypot(...sub(z, g2)) - Math.hypot(...sub(b3, g2))) > 1e-9) throw new Error("渋渋2018-3：①が正三角形でない");
    const list = [[e2, f2, g2, h2], [e2, [-6, 0], [-6, 6], f2], [e2, h2, [6, -6], [0, -6]], [[0, -6], [6, -6], [0, -12]], [f2, g2, b3], [h2, g2, d3]];
    g += list.map((f) => t.face(f, { color: INK })).join("") + t.face([b3, g2, z], { fill: YELLOW, opacity: 0.6, color: INK });
    for (const [v, k, dx, dy] of [[e2, "エ", 18, 18], [f2, "オ", -16, 20], [g2, "カ", 24, 4], [h2, "キ", 18, -18], [[-6, 0], "ア", -22, 0], [[-6, 6], "イ", -22, 0], [[0, -6], "ア", -22, 0], [[6, -6], "ウ", 22, 0], [[0, -12], "イ", -22, 0], [b3, "イ", -22, 4], [d3, "ウ", 22, 0], [z, "ウ", 22, 8]]) g += t.label(v, k, dx, dy, small);
    g += t.label([3 + r / 3, 9 + r / 3], "①") + `<text x="1080" y="60" font-size="26" text-anchor="middle" fill="${INK}">展開図の例</text>`;
    await save(RITTAI, "SS2018-3_1の展開図.png", 1220, 910, g);
  }

  // (2) ①を下にして置く。下向き＝エからクへ向かう向き
  {
    const [e1, e2, e3] = [[1, -1, 0], [-1, -1, -2], [1, 1, -1]].map((v) => v.map((n) => n / Math.hypot(...v)));
    const put = (v) => [e1, e2, e3].map((u) => dot(sub(v, E), u));
    const faces = solidA.map((f) => f.map(put));
    const d2 = { right: [56, 0], front: [-14, 22], down: [0, 56] };
    const e = hull(faces, d2);
    const s = sketch({ origin: [340, 130], ...d2 });
    const tri = [B, D, G].map(put);
    let g = s.face(tri, { fill: YELLOW, opacity: 0.6, color: "none" }) + s.lines(e.back, { width: 2, dash: "7 6" }) + s.lines(e.front, { width: 3 }) + s.dots([put(E)]);
    const c = [0, 0, 0];
    const outward = (pen0, keys, far) => [...keys].map((k) => {
      const [x, y] = put(p[k]);
      const n = Math.hypot(x, y) || 1;
      return pen0.label(put(p[k]), at[k][0], (x / n) * far, (y / n) * far);
    }).join("");
    g += outward(s, "ABDFGH", 28) + s.label(c, "エ", 0, -28) + s.label(mid(mid(tri[0], tri[1]), tri[2], 1 / 3), "①") + `<text x="340" y="50" font-size="26" text-anchor="middle" fill="${INK}">①を下にして置いた立体A</text>`;
    const t = top({ origin: [900, 350], scale: 50 });
    const six = [A, B, F, G, H, D].map(put);
    if (six.some((v) => Math.abs(Math.hypot(v[0], v[1]) - Math.hypot(...sub(six[0], six[1]).slice(0, 2))) > 1e-9)) throw new Error("渋渋2018-3：正六角形でない");
    g += t.face(tri, { fill: YELLOW, opacity: 0.45, color: INK, width: 0 }) + t.lines([[tri[0], tri[1]], [tri[1], tri[2]], [tri[2], tri[0]]], { width: 2, dash: "7 6" }) + t.lines([A, F, H].map((v) => [put(E), put(v)]), { width: 3 }) + t.face(six, { color: BLUE, width: 5 }) + t.dots([put(E)]);
    g += outward(t, "ABDFGH", 28) + t.label(c, "エ", 24, -20) + `<text x="900" y="50" font-size="26" text-anchor="middle" fill="${INK}">真上から見た図</text>`;
    await save(RITTAI, "SS2018-3_2の真上から.png", 1220, 660, g);
  }

  // (3)(4) 立体Bと、ア・エ・カ・クを通る面で切った図
  {
    const e = hull(solidB, dir);
    const [m, n] = [mid(A, C), mid(E, G)]; // ケ・コ
    const [sa, shi] = [cross(m, G, C, E), cross(A, n, C, E)];
    if (!near(sa, mid(C, E, 1 / 3)) || !near(shi, mid(C, E, 2 / 3))) throw new Error("渋渋2018-3：対角線が3等分にならない");
    const s = sketch({ origin: [170, 130], ...dir });
    let g = s.lines([...front, ...back], { color: GRAY, width: 1.5, dash: "4 5" }) + s.face([A, F, H], { fill: ORANGE, opacity: 0.3, color: "none" }) + s.face([B, D, G], { fill: YELLOW, opacity: 0.6, color: "none" });
    g += s.lines(e.back, { width: 2, dash: "7 6" }) + s.lines(e.front, { width: 3 }) + names(s, "ABCDEFGH") + s.label([3, 0, 0], "立体B（クとエのかどを取る）", 10, -84);
    const k = sketch({ origin: [710, 130], ...dir });
    g += k.lines([...front, ...back], { color: GRAY, width: 1.5 }) + k.face([A, C, G, E], { fill: BLUE, opacity: 0.15 }) + k.face([B, D, G], { fill: YELLOW, opacity: 0.4 }) + k.face([A, F, H], { fill: ORANGE, opacity: 0.25 }) + k.line(C, E, { width: 3 }) + k.lines([[m, G], [A, n]], { color: BLUE, width: 3 }) + k.dots([m, n, sa, shi]);
    g += names(k, "ACEG") + k.label(m, "ケ", 0, -20) + k.label(n, "コ", -4, 30) + k.label([3, 0, 0], "青い面で切る", 10, -84);
    // 青い面を正面から見る：よこ＝正方形の対角線、たて＝1辺
    const flat = ([x, , z]) => [x * Math.SQRT2, z];
    const t = top({ origin: [1220, 170], scale: 58 });
    const f = (...r) => t.face(r.map(flat), { color: INK, width: 3 });
    const w = (v, ...r) => t.label(flat(v), ...r);
    g += t.face([m, C, sa].map(flat), { fill: BLUE, opacity: 0.25, color: "none" }) + t.face([G, E, sa].map(flat), { fill: BLUE, opacity: 0.12, color: "none" }) + f(A, C, G, E) + t.line(flat(m), flat(G), { color: YELLOW, width: 5 }) + t.line(flat(A), flat(n), { color: ORANGE, width: 5 }) + t.line(flat(C), flat(E), { width: 3 }) + t.dots([m, n, sa, shi].map(flat));
    g += w(A, "ア", -20, -16) + w(C, "ク", 22, -16) + w(G, "カ", 22, 16) + w(E, "エ", -20, 16) + w(m, "ケ", 0, -24) + w(n, "コ", 0, 28) + w(sa, "サ", 30, 12) + w(shi, "シ", -38, 0);
    for (const [a, b] of [[C, sa], [sa, shi], [shi, E]]) g += w(mid(a, b), "1", -8, -20, { size: 24, color: "#1d7a3a" });
    g += t.label([3 * Math.SQRT2, 0], "青い面を正面から見た図", 0, -84);
    g += `<g font-size="24" text-anchor="middle" fill="${INK}"><text x="1466" y="600">立体Aの高さ＝サからエ＝2つ分</text><text x="1466" y="640">立体Bの高さ＝サからシ＝1つ分</text></g>`;
    await save(RITTAI, "SS2018-3_4の高さ.png", 1790, 670, g);
  }
}

console.log(`見取り図を ${count}枚書き出しました`);
