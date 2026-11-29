// 世界編の地図問題（ヨーロッパ・アジア・アメリカなどの白地図）用の海岸線・国境・湖のデータを作る。
//   npm run map:world
// Natural Earth（パブリックドメイン）の 1:10m データを使う（日本の地図と同じ「日本の立場」版）。
// 南極をのぞく世界全体を、点を間引いて content/maps/world.json に保存する。
// 国ごとの多角形をそのまま描くので、国のふちの線が国境になる。
// あわせて、首都の座標を content/maps/capitals.generated.txt に書き出す（問題を作るときの確認用。アプリでは使わない）。
// 出典：Natural Earth https://www.naturalearthdata.com/
import { writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/";
const OUT = join(ROOT, "content", "maps", "world.json");
const CAPITALS = join(ROOT, "content", "maps", "capitals.generated.txt");

// 切り出す範囲（経度・緯度）。南極大陸は入れない
const BOX = { west: -180, east: 180, south: -60, north: 84 };
// 点の間引き（度）。0.05度 ≒ 5km（ヨーロッパ・アジアの地図で1画素 ≒ 0.09〜0.16度、西ヨーロッパ・東アジアで ≒ 0.04〜0.07度）
const TOLERANCE = 0.07;
// これより小さい島・湖は描かない（度×度。0.02 ≒ 200km²。シンガポール・沖縄島・マルタ島は残す）。
// 北極に近いところ（カナダの北の島々など）は小さい島がとても多いので、もっと大きいものだけ
const MIN_AREA = 0.02;
const MIN_AREA_ARCTIC = 0.5;
const ARCTIC = 58;

async function load(name) {
  const cache = join(tmpdir(), `${name}.geojson`);
  if (!existsSync(cache)) {
    console.log("ダウンロード中 …", BASE + name + ".geojson");
    const res = await fetch(BASE + name + ".geojson");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    writeFileSync(cache, Buffer.from(await res.arrayBuffer()));
  }
  return JSON.parse(readFileSync(cache, "utf8"));
}
const geo = await load("ne_10m_admin_0_countries_jpn");
const lakesGeo = await load("ne_10m_lakes");
const placesGeo = await load("ne_10m_populated_places_simple");

// 長方形で多角形を切る（Sutherland–Hodgman）。scripts/update-map.mjs と同じ
function clip(ring) {
  const edges = [
    [(p) => p[0] >= BOX.west, (a, b) => cross(a, b, 0, BOX.west)],
    [(p) => p[0] <= BOX.east, (a, b) => cross(a, b, 0, BOX.east)],
    [(p) => p[1] >= BOX.south, (a, b) => cross(a, b, 1, BOX.south)],
    [(p) => p[1] <= BOX.north, (a, b) => cross(a, b, 1, BOX.north)],
  ];
  let out = ring;
  for (const [inside, at] of edges) {
    const input = out;
    out = [];
    for (let i = 0; i < input.length; i++) {
      const cur = input[i];
      const prev = input[(i + input.length - 1) % input.length];
      if (inside(cur)) {
        if (!inside(prev)) out.push(at(prev, cur));
        out.push(cur);
      } else if (inside(prev)) out.push(at(prev, cur));
    }
    if (!out.length) break;
  }
  return out;
}
function cross(a, b, axis, v) {
  const t = (v - a[axis]) / (b[axis] - a[axis]);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

// 点の間引き（Douglas–Peucker）
function simplify(points) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    let max = 0;
    let idx = -1;
    for (let i = s + 1; i < e; i++) {
      const d = segDist(points[i], points[s], points[e]);
      if (d > max) [max, idx] = [d, i];
    }
    if (max > TOLERANCE) {
      keep[idx] = 1;
      stack.push([s, idx], [idx, e]);
    }
  }
  return points.filter((_, i) => keep[i]);
}
function segDist(p, a, b) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
const area = (r) => Math.abs(r.reduce((s, p, i) => s + p[0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * p[1], 0)) / 2;
const round = (v) => Math.round(v * 100) / 100;

const polygons = (g) => (g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []);
function ring(outer) {
  const r = clip(outer);
  if (r.length < 3 || area(r) < (Math.min(...r.map((p) => Math.abs(p[1]))) > ARCTIC ? MIN_AREA_ARCTIC : MIN_AREA)) return null;
  const s = simplify([...r, r[0]]).slice(0, -1).map((p) => [round(p[0]), round(p[1])]);
  return s.length < 3 ? null : s;
}

const land = [];
for (const f of geo.features) {
  for (const [outer] of polygons(f.geometry)) {
    const s = ring(outer);
    if (s) land.push(s);
  }
}
const lakes = [];
for (const f of lakesGeo.features) {
  for (const [outer] of polygons(f.geometry)) {
    const s = ring(outer);
    if (s) lakes.push(s);
  }
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(
  OUT,
  JSON.stringify({
    source: "Natural Earth 1:10m（Admin 0 Countries 日本の立場・Lakes）・パブリックドメイン",
    land,
    lakes,
  }) + "\n",
);

// 首都の座標（確認用）
const inBox = ([lng, lat]) => lng >= BOX.west && lng <= BOX.east && lat >= BOX.south && lat <= BOX.north;
const capitals = placesGeo.features
  .filter((f) => /^Admin-0 capital/.test(f.properties.featurecla) && inBox(f.geometry.coordinates))
  .map((f) => {
    const p = f.properties;
    const [lng, lat] = f.geometry.coordinates;
    return `${p.adm0name}\t${p.name}\t${lat.toFixed(2)}\t${lng.toFixed(2)}`;
  })
  .sort();
writeFileSync(CAPITALS, "国\t首都\t緯度（北が+）\t経度（東が+）\n" + capitals.join("\n") + "\n");

const points = (rs) => rs.reduce((s, r) => s + r.length, 0);
console.log(`地図データ OK: 陸 ${land.length}・${points(land)}点 / 湖 ${lakes.length} → ${OUT}`);
console.log(`首都 ${capitals.length} → ${CAPITALS}`);
