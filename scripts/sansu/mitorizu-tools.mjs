// 立体図形・平面図形の図をかく道具（計算・投影・書き出し）。使うのは mitorizu.mjs・mitorizu-rittai.mjs・mitorizu-heimen.mjs
// 点は立体が [右へ, 手前へ, 下へ]、平面（flat）が [右へ, 上へ]。色：黄色＝答え、オレンジ＝今考えている部分、青＝切る平面
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
export const SRC = resolve(ROOT, process.env.SANSU_SRC ?? "../20261009_算数マスター");
export const only = process.argv[2];

// 色の意味は全部の図で同じにする：黄色＝答えの切り口・立体、オレンジ＝今考えている部分、青＝切る平面
export const [YELLOW, ORANGE, BLUE, INK, GRAY] = ["#f7c600", "#f0741a", "#378add", "#222", "#999"];

// ───── 計算 ─────

export const sub = (a, b) => a.map((v, i) => v - b[i]);
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const outer = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-6);
/** 点 a から b へ、t（0〜1）だけ進んだ点。まん中は mid(a, b) */
export const mid = (a, b, t = 0.5) => a.map((v, i) => v + (b[i] - v) * t);

/** 直方体の頂点（ABCD が上の面、EFGH が下の面。A が左おく、B が左手前、C が右手前、D が右おく）と辺 */
export const box = (w, d = w, h = w) => {
  const [A, B, C, D] = [[0, 0, 0], [0, d, 0], [w, d, 0], [w, 0, 0]];
  const [E, F, G, H] = [A, B, C, D].map(([x, y]) => [x, y, h]);
  const p = { A, B, C, D, E, F, G, H };
  return { p, front: ["AB", "BC", "CD", "DA", "BF", "CG", "DH", "FG", "GH"].map((e) => [...e].map((k) => p[k])), back: ["AE", "EF", "EH"].map((e) => [...e].map((k) => p[k])) };
};
/** 3点を通る平面が、でっぱりだけの立体（辺 edges の一覧）を切ったときの切り口の頂点（まわる順） */
export const section = (edges, [a, b, c]) => {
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
export const cross = (a, b, c, d) => {
  const [u, v, w] = [sub(b, a), sub(d, c), sub(c, a)];
  const [uu, uv, vv] = [dot(u, u), dot(u, v), dot(v, v)];
  const det = uu * vv - uv * uv;
  if (Math.abs(det) < 1e-9) throw new Error("cross: 平行な線");
  const p = mid(a, b, (dot(u, w) * vv - uv * dot(v, w)) / det);
  if (!near(p, mid(c, d, (uv * dot(u, w) - uu * dot(v, w)) / det))) throw new Error("cross: ねじれの位置で交わらない");
  return p;
};
/** でっぱりだけの立体（面 faces の一覧。頂点はまわる順）の、見える面・見える辺（front）・見えない辺（back）。dir は sketch と同じ向き */
export const hull = (faces, { right, front, down }) => {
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
export const volume = (faces) => {
  const all = faces.flat();
  const g = [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / all.length);
  let v = 0;
  for (const f of faces) for (let i = 1; i < f.length - 1; i++) v += Math.abs(dot(sub(f[0], g), outer(sub(f[i], f[0]), sub(f[i + 1], f[0])))) / 6;
  return v;
};

// ───── かく ─────

/** 見取り図の投影。origin＝[0,0,0] をかく場所。right・front・down＝1cm の向き。問題の図と向きをそろえる */
export const sketch = ({ origin, scale = 1, right = [65, 12], front = [-50, 31], down = [0, 67] }) => pen(([x, y, z]) => [0, 1].map((i) => origin[i] + scale * (right[i] * x + front[i] * y + down[i] * z)));
/** 真上から見た図（z は見ない）。from＝左上にくる点 */
export const top = ({ origin, scale, from = [0, 0] }) => pen(([x, y]) => [origin[0] + scale * (x - from[0]), origin[1] + scale * (y - from[1])]);

export function pen(project) {
  const P = (p) => project(p).map((v) => +v.toFixed(1));
  const line = (a, b, { color = INK, width = 2.5, dash } = {}) => {
    const [[x1, y1], [x2, y2]] = [P(a), P(b)];
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  };
  return {
    at: P,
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

export let count = 0;
/** dir＝算数マスターの単元のフォルダ（その下の 図/ に書き出す）、name＝「学校の記号＋年-大問_内容.png」 */
export async function save(dir, name, w, h, body) {
  if (only && !name.includes(only)) return;
  const out = join(SRC, dir, "図");
  mkdirSync(out, { recursive: true });
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Yu Gothic, Meiryo, sans-serif"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`))
    .png()
    .toFile(join(out, name));
  console.log(join(out, name));
  count++;
}

export const [RITTAI, HEIMEN, SUISO] = ["07_立体図形/入試", "06_平面図形/入試", "07_立体図形/水槽"];

// ───── 短く書くための道具 ─────

const unit2 = ([x, y]) => { const n = Math.hypot(x, y) || 1; return [x / n, y / n]; };
/** 円（または、おうぎ形の弧）の点。角度は度。0度＝右、上に開く図（flat）では左まわり */
export const arc = ([x, y], r, from = 0, to = 360, n = 72) => Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
/** 字（場所は px） */
export const words = (x, y, s, { size = 24, color = INK, anchor = "start", weight = 400 } = {}) => `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}" font-weight="${weight}" dominant-baseline="central">${s}</text>`;

/**
 * 図を1つかく（立体も平面も）。t は sketch・top・flat のペン。
 * fills [[点…], 色, こさ, 線の色]、lines [a, b, 線の指定]、thin・dash（細い線・点線の [a, b]）、dots [点…]、
 * names { 名前: 点 }（図のまん中から外向きに自動でずらす。[点, dx, dy] なら自分で決める）、
 * len [[a, b, 字, 向き]]（辺のまん中の外側。向き -1 で内側、数の組 [dx, dy] も可）、labels [[点, 字, dx, dy, 指定]]
 */
export const draw = (t, { fills = [], lines = [], thin = [], dash = [], dots = [], names = {}, len = [], labels = [], center, far = 24, dotColor }) => {
  const pts = [...fills.flatMap((f) => f[0]), ...lines.flatMap((l) => l.slice(0, 2)), ...thin.flat(), ...dash.flat()];
  const all = (pts.length ? pts : Object.values(names).map((v) => (Array.isArray(v[0]) ? v[0] : v))).map(t.at);
  const c = center ? t.at(center) : [0, 1].map((k) => (Math.min(...all.map((p) => p[k])) + Math.max(...all.map((p) => p[k]))) / 2);
  let g = fills.map(([p, fill = "none", opacity = 0.5, color = "none", width = 2.5]) => t.face(p, { fill, opacity, color, width })).join("");
  g += t.lines(thin, { color: GRAY, width: 1.5 }) + t.lines(dash, { width: 2, dash: "7 6" }) + lines.map(([a, b, o]) => t.line(a, b, o)).join("") + t.dots(dots, dotColor);
  for (const [k, v] of Object.entries(names)) {
    const own = Array.isArray(v[0]);
    const p = own ? v[0] : v;
    const [dx, dy] = own ? v.slice(1) : unit2(sub(t.at(p), c)).map((q) => q * far);
    g += t.label(p, k, dx, dy);
  }
  for (const [a, b, s, side = 1, o] of len) {
    const [p, q] = [t.at(a), t.at(b)];
    const m = mid(p, q);
    let n = unit2([p[1] - q[1], q[0] - p[0]]);
    if (dot(n, sub(m, c)) < 0) n = n.map((v) => -v);
    const w = 16 + Math.abs(n[0]) * (s.length * 6);
    const [dx, dy] = Array.isArray(side) ? side : n.map((v) => v * w * side);
    g += t.label(mid(a, b), s, dx, dy, { size: 22, ...o });
  }
  return g + labels.map(([p, s, dx = 0, dy = 0, o]) => t.label(p, s, dx, dy, { size: 22, ...o })).join("");
};
/** 上に開く平面図（数学の座標。y は上へ） */
export const flat = (x, y, scale) => pen(([a, b]) => [x + scale * a, y - scale * b]);
/** 直角のしるし */
export const square = (t, p, q, r, px = 14) => {
  const o = t.at(p);
  const [m, n] = [q, r].map((v) => unit2(sub(t.at(v), o)).map((k) => k * px));
  const s = [m, [m[0] + n[0], m[1] + n[1]], n].map((v) => [o[0] + v[0], o[1] + v[1]].map((k) => k.toFixed(1)).join(","));
  return `<polyline points="${s.join(" ")}" fill="none" stroke="${INK}" stroke-width="2"/>`;
};
/** 角 qpr の弧と、その中の字 */
export const angle = (t, p, q, r, s, { px = 30, color = "#1d7a3a", far = px + 18, size = 22 } = {}) => {
  const o = t.at(p);
  let [a, b] = [q, r].map((v) => { const w = sub(t.at(v), o); return Math.atan2(w[1], w[0]); });
  if (b - a > Math.PI) a += 2 * Math.PI;
  if (a - b > Math.PI) b += 2 * Math.PI;
  const pts = Array.from({ length: 21 }, (_, i) => a + ((b - a) * i) / 20).map((v) => `${(o[0] + px * Math.cos(v)).toFixed(1)},${(o[1] + px * Math.sin(v)).toFixed(1)}`);
  const m = (a + b) / 2;
  return `<polyline points="${pts.join(" ")}" fill="none" stroke="${color}" stroke-width="2.5"/>` + (s ? t.label(p, s, far * Math.cos(m), far * Math.sin(m), { size, color }) : "");
};
/** 直方体の点を問題の図の名前にかえる。order＝上の面の［左おく・左手前・右手前・右おく］の名前。下の面は under */
export const named = (b, order, under = "") => {
  const q = {};
  [..."ABCD"].forEach((k, i) => (q[order[i]] = b.p[k]));
  [..."EFGH"].forEach((k, i) => under[i] && (q[under[i]] = b.p[k]));
  return q;
};
/** 立体をかく（見える辺は実線、見えない辺は点線）。faces＝面の一覧 */
export const body = (t, faces, dir, { fill = YELLOW, opacity = 0.4, width = 3, back = true } = {}) => {
  const e = hull(faces, dir);
  return e.faces.map((f) => t.face(f, { fill, opacity, color: "none" })).join("") + (back ? t.lines(e.back, { width: 2, dash: "7 6" }) : "") + t.lines(e.front, { width });
};
/** 表。head＝見出し、rows＝中身。hi＝目立たせる列。字の頭の「@」は赤い太字 */
export const table = (x0, y0, widths, rows, { hi, rowH = 56, size = 22 } = {}) => {
  const xs = widths.reduce((a, v) => [...a, a.at(-1) + v], [x0]);
  const H = y0 + rows.length * rowH;
  const l = (a, b, c, d) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${GRAY}" stroke-width="2"/>`;
  return (
    (hi ? `<rect x="${xs[hi]}" y="${y0}" width="${widths[hi]}" height="${H - y0}" fill="#fff3cf"/>` : "") +
    Array.from({ length: rows.length + 1 }, (_, i) => l(x0, y0 + i * rowH, xs.at(-1), y0 + i * rowH)).join("") + xs.map((x) => l(x, y0, x, H)).join("") +
    rows.map((r, i) => r.map((v, j) => words((xs[j] + xs[j + 1]) / 2, y0 + (i + 0.5) * rowH, String(v).replace(/^@/, ""), { size, anchor: "middle", weight: i === 0 || j === 0 || String(v)[0] === "@" ? 700 : 400, color: String(v)[0] === "@" ? "#d33a2c" : INK })).join("")).join("")
  );
};
/** 図の数が答えと合うかを確かめる */
export const check = (name, got, want) => {
  if (Math.abs(got - want) > 1e-6) throw new Error(`${name}：図の数 ${got} が答え ${want} と合わない`);
};
