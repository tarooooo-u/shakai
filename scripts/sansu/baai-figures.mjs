// 場合の数のカードで使う図（自作）を、算数マスターの 08_場合の数/図/ に書き出す。
// 使い方：node scripts/sansu/baai-figures.mjs → npm run sansu
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const OUT = join(resolve(ROOT, process.env.SANSU_SRC ?? "../20261009_算数マスター"), "08_場合の数", "図");
mkdirSync(OUT, { recursive: true });

const [RED, BLUE, INK, GRAY, LIGHT] = ["#d33a2c", "#1f63c4", "#222", "#999", "#ccc"];
const text = (x, y, s, { size = 24, color = INK, weight = 400 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="middle" dominant-baseline="central">${s}</text>`;
const line = (x1, y1, x2, y2, { color = INK, width = 3, dash } = {}) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
const rect = (x, y, w, h, fill = "none", width = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;
const poly = (pts, fill, stroke = INK, width = 2) => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const dot = (x, y, r = 7, fill = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="2"/>`;
const save = (name, w, h, body) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Yu Gothic, Meiryo, sans-serif"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`))
    .png()
    .toFile(join(OUT, name));

// 正三角形の方眼。マス目は [i, j, 0=上向き / 1=下向き]
const triPts = ([i, j, o]) => (o ? [[i + 1, j], [i, j + 1], [i + 1, j + 1]] : [[i, j], [i + 1, j], [i, j + 1]]);
const triNext = ([i, j, o]) => (o ? [[i, j, 0], [i + 1, j, 0], [i, j + 1, 0]] : [[i, j, 1], [i - 1, j, 1], [i, j - 1, 1]]);
const key = (c) => c.join(",");
const lattice = (ox, oy, u) => ([i, j]) => [+(ox + (i + j / 2) * u).toFixed(1), +(oy - j * u * 0.866).toFixed(1)];

// 灘 2008-5 (2)：10回で①にもどる道（はじめの2つが決まっているもの）
{
  const loops = [];
  const start = [0, 0, 0];
  const go = (path) => {
    const last = path.at(-1);
    if (path.length === 10) {
      if (triNext(last).some((c) => key(c) === key(start))) loops.push(path);
      return;
    }
    for (const c of triNext(last)) if (!path.some((p) => key(p) === key(c))) go([...path, c]);
  };
  go([start, [-1, 0, 1], [-1, 0, 0]]);
  if (loops.length !== 5) throw new Error(`灘2008-5：${loops.length}通り`);
  let body = "";
  loops.forEach((lp, n) => {
    const P = lattice(230 + (n % 3) * 400, 250 + Math.floor(n / 3) * 420, 74);
    const mid = (c) => {
      const p = triPts(c).map(P);
      return [p.reduce((a, q) => a + q[0], 0) / 3, p.reduce((a, q) => a + q[1], 0) / 3];
    };
    // かこまれた点＝道のマスに6回（または5回）出てくる点
    const cnt = new Map();
    for (const c of lp) for (const v of triPts(c)) cnt.set(key(v), (cnt.get(key(v)) ?? 0) + 1);
    const inner = [...cnt].filter(([, v]) => v >= 5).map(([k]) => k.split(",").map(Number));
    for (const c of lp) body += poly(triPts(c).map(P), key(c) === key(start) ? "#fbdc9a" : "#dcebfb", GRAY);
    lp.forEach((c, k) => {
      const [a, b] = [mid(c), mid(lp[(k + 1) % 10])];
      body += line(...a, ...b, { color: BLUE, width: 4 });
    });
    const [a, b] = [mid(lp[0]), mid(lp[1])];
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    body += poly([[b[0], b[1]], [b[0] - 18 * Math.cos(t - 0.5), b[1] - 18 * Math.sin(t - 0.5)], [b[0] - 18 * Math.cos(t + 0.5), b[1] - 18 * Math.sin(t + 0.5)]], BLUE, BLUE);
    for (const v of inner) body += dot(...P(v), 9, RED);
    body += text(...a, "①", { size: 26, weight: 700 });
  });
  body += text(1030, 560, "赤い2点を", { size: 28 }) + text(1030, 600, "ぐるっとかこむ道", { size: 28 });
  await save("ND2008-5_5つの道.png", 1240, 840, body);
}

// 灘 2012-5 (2)：弟がCを通るとき、見えない場所だけで道順の数を足していく
{
  const u = 90;
  const X = (x) => 80 + x * u;
  const Y = (y) => 460 - y * u;
  const bro = (t) => (t <= 4 ? [4 - t, 4] : [0, 8 - t]);
  const n = Array.from({ length: 5 }, () => Array(5).fill(0));
  n[0][0] = 1;
  let body = "";
  for (let k = 0; k < 5; k++) body += line(X(k), Y(0), X(k), Y(4), { color: LIGHT }) + line(X(0), Y(k), X(4), Y(k), { color: LIGHT });
  const seen = (x, y) => { const [a, b] = bro(x + y); return a === x || b === y; };
  for (let t = 1; t <= 8; t++)
    for (let x = 0; x <= 4; x++) {
      const y = t - x;
      if (y < 0 || y > 4 || seen(x, y)) continue;
      const [a, b] = [x ? n[x - 1][y] : 0, y ? n[x][y - 1] : 0];
      n[x][y] = a + b;
      if (a) body += line(X(x - 1), Y(y), X(x), Y(y), { color: BLUE, width: 5 });
      if (b) body += line(X(x), Y(y - 1), X(x), Y(y), { color: BLUE, width: 5 });
    }
  if (n[4][4] !== 9) throw new Error(`灘2012-5：${n[4][4]}`);
  for (let x = 0; x < 5; x++)
    for (let y = 0; y < 5; y++) {
      if (n[x][y]) body += `<circle cx="${X(x)}" cy="${Y(y)}" r="20" fill="#fff" stroke="${BLUE}" stroke-width="3"/>` + text(X(x), Y(y), n[x][y], { weight: 700 });
      else if (seen(x, y) && x + y > 0) body += text(X(x), Y(y), "×", { color: RED, size: 34, weight: 700 });
    }
  body += text(40, 480, "A", { size: 28 }) + text(485, 75, "B", { size: 28 }) + text(40, 75, "C", { size: 28 });
  await save("ND2012-5_道順の数.png", 540, 530, body);
}

// 灘 2023-2 (1)：2回転がしたときの線（横の線にはインクがつかず、ななめの線には必ずつく）
{
  const figs = new Map();
  const edges = (c) => triPts(c).flatMap((p, a, all) => all.slice(a + 1).map((q) => [p, q])).filter(([p, q]) => p[1] !== q[1]).map((e) => e.map(key).sort().join("|"));
  const s = [0, 0, 0];
  for (const a of triNext(s)) for (const b of triNext(a)) {
    const set = new Set([s, a, b].flatMap(edges));
    figs.set([...set].sort().join(" "), set);
  }
  const list = [...figs.values()].sort((a, b) => a.size - b.size);
  if (list.map((x) => x.size).join("") !== "334445555") throw new Error("灘2023-2");
  let body = "";
  list.forEach((set, n) => {
    const row = n < 5 ? 0 : 1;
    const P = lattice((row ? 150 + (n - 5) * 260 : 100 + n * 235), 200 + row * 260, 58);
    for (const c of [s, ...triNext(s), ...triNext(s).flatMap(triNext)]) body += poly(triPts(c).map(P), "none", LIGHT, 2);
    for (const e of set) { const [p, q] = e.split("|").map((k) => P(k.split(",").map(Number))); body += line(...p, ...q, { width: 7 }); }
    body += text(P([0.5, 0])[0], P([0, 0])[1] + 85, `${set.size}cm`, { size: 24, color: BLUE, weight: 700 });
  });
  await save("ND2023-2_2回転がした線.png", 1200, 580, body);
}

// 筑駒 2012-4：たてに切れる帯（はば2・はば3）の並べ方
{
  const u = 26;
  const strip = (x, y, ws) => {
    let out = "", p = x;
    for (const w of ws) {
      for (let k = 0; k < (w === 2 ? 2 : 3); k++) out += rect(p, y + k * (w === 2 ? 3 : 2) * u, w * u, (w === 2 ? 3 : 2) * u, w === 2 ? "#dcebfb" : "#fbeccb");
      p += w * u;
    }
    return out;
  };
  let body = text(120, 30, "(1) 横7cm", { size: 24, weight: 700 }) + strip(40, 60, [2, 2, 3]) + strip(280, 60, [2, 3, 2]);
  body += text(150, 260, "(2)(ア) 横9cm", { size: 24, weight: 700 }) + strip(40, 290, [3, 3, 3]) + strip(320, 290, [3, 2, 2, 2]) + strip(600, 290, [2, 3, 2, 2]);
  await save("TK2012-4_切り分け方.png", 880, 480, body);
}

// 筑駒 2017-2 (2)：1を4個おく6通り
{
  const sets = [["4つとも同じ面", [0, 1, 2, 3]], ["3つ＋角の上", [0, 1, 3, 4]], ["3つ＋はしの上", [0, 1, 3, 5]], ["3つ＋はなれた1つ", [0, 1, 3, 6]], ["向かい合う辺", [0, 1, 6, 7]], ["1つおき", [0, 2, 5, 7]]];
  let body = "";
  sets.forEach(([name, on], n) => {
    const [x, y, a] = [50 + (n % 3) * 270, 70 + Math.floor(n / 3) * 270, 120];
    const base = [[0, a], [a, a], [a + 50, a - 40], [50, a - 40]];
    const P = [...base, ...base.map(([p, q]) => [p, q - a])].map(([p, q]) => [x + p, y + q]);
    for (const [p, q, hid] of [[0, 1], [1, 2], [2, 3, 1], [3, 0, 1], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7, 1]]) body += line(...P[p], ...P[q], { color: hid ? GRAY : INK, width: 2, dash: hid ? "5 5" : undefined });
    P.forEach((p, k) => { body += dot(...p, on.includes(k) ? 12 : 5, on.includes(k) ? RED : "#fff"); });
    body += text(x + 85, y + a + 45, name, { size: 22 });
  });
  await save("TK2017-2_6通り.png", 820, 540, body);
}

// 筑駒 2021-3：1×2・1×3 の長方形で、外側の交点
{
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const outside = (h) => {
    const P = [];
    for (let y = 0; y <= h; y++) P.push([0, y], [1, y]);
    const lines = new Map();
    for (const p of P) for (const q of P) {
      let [a, b] = [q[1] - p[1], p[0] - q[0]];
      const g = gcd(a, b);
      if (!g) continue;
      a /= g; b /= g;
      if (a < 0 || (a === 0 && b < 0)) { a = -a; b = -b; }
      lines.set([a, b, a * p[0] + b * p[1]].join(), [a, b, a * p[0] + b * p[1]]);
    }
    const out = new Map();
    const L = [...lines.values()];
    for (const [a, b, c] of L) for (const [d, e, f] of L) {
      const D = a * e - b * d;
      if (!D) continue;
      const [x, y] = [(c * e - b * f) / D, (a * f - c * d) / D];
      if (x < -1e-9 || x > 1 + 1e-9 || y < -1e-9 || y > h + 1e-9) out.set(`${x.toFixed(4)},${y.toFixed(4)}`, [x, y]);
    }
    return { L, out: [...out.values()], P };
  };
  let body = "";
  for (const [h, ox, oy, count] of [[2, 190, 470, 4], [3, 640, 510, 22]]) {
    const { L, out, P } = outside(h);
    if (out.length !== count) throw new Error(`筑駒2021-3：${h} → ${out.length}`);
    const u = 80;
    const T = ([x, y]) => [+(ox + x * u).toFixed(1), +(oy - y * u).toFixed(1)];
    const far = 1.35;
    for (const [a, b, c] of L) {
      // x = -2.2〜3.2、y = -1.2〜h+1.2 の中だけかく
      const pts = [];
      const lim = { x: [-1 - far + 0.1, 2 + far - 0.1], y: [-1.3, h + 1.3] };
      if (b) for (const x of lim.x) { const y = (c - a * x) / b; if (y >= lim.y[0] - 1e-9 && y <= lim.y[1] + 1e-9) pts.push([x, y]); }
      if (a) for (const y of lim.y) { const x = (c - b * y) / a; if (x >= lim.x[0] - 1e-9 && x <= lim.x[1] + 1e-9) pts.push([x, y]); }
      if (pts.length >= 2) body += line(...T(pts[0]), ...T(pts.at(-1)), { color: LIGHT, width: 1.5 });
    }
    body += rect(T([0, h])[0], T([0, h])[1], u, h * u);
    for (const p of P) body += dot(...T(p), 5);
    for (const p of out) body += dot(...T(p), 8, RED);
    body += text(ox + u / 2, 40, `正方形${h}つ：${count}か所`, { size: 26, weight: 700 });
  }
  await save("TK2021-3_外側の交点.png", 920, 660, body);
}
console.log(`場合の数の図を書き出しました → ${OUT}`);
