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

console.log(`見取り図を ${count}枚書き出しました`);
