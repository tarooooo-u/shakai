// 立体図形のカードの解説に入れる見取り図と、真上から見た図（自作）を、算数マスターの図のフォルダに書き出す。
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

const RITTAI = "07_立体図形/入試";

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

console.log(`見取り図を ${count}枚書き出しました`);
