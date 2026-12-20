// 入試の平面図形・立体図形のカードで使う図（自作）を、算数マスターの 06_平面図形/入試/図/・07_立体図形/入試/図/ に書き出す。
// 使い方：node scripts/sansu/zukei-figures.mjs → npm run sansu
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SRC = resolve(ROOT, process.env.SANSU_SRC ?? "../20261009_算数マスター");
const HEIMEN = join(SRC, "06_平面図形", "入試", "図");
mkdirSync(HEIMEN, { recursive: true });

const [RED, BLUE, INK, GRAY, LIGHT] = ["#d33a2c", "#1f63c4", "#222", "#999", "#dcebfb"];
const text = (x, y, s, { size = 24, color = INK, weight = 400 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="middle" dominant-baseline="central">${s}</text>`;
const poly = (pts, fill, stroke = INK, width = 2) => `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(2)).join(",")).join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const save = (dir, name, w, h, body) =>
  sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Yu Gothic, Meiryo, sans-serif"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`))
    .png()
    .toFile(join(dir, name));

// 筑駒 2010-4：折り目の線と P の場所。n＝辺を何等分するか（1 なら (1)）
{
  const S = 330;
  const draw = (n, ox, oy) => {
    const id = `c${n}`;
    const arc = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${BLUE}" stroke-width="3"/>`;
    let g = `<defs><clipPath id="${id}a"><circle cx="0" cy="${S}" r="${S}"/></clipPath><clipPath id="${id}b"><circle cx="${S}" cy="0" r="${S}"/></clipPath><clipPath id="${id}s"><rect width="${S}" height="${S}"/></clipPath></defs>`;
    g += `<g clip-path="url(#${id}s)"><g clip-path="url(#${id}a)"><g clip-path="url(#${id}b)"><rect width="${S}" height="${S}" fill="${LIGHT}"/>`;
    for (let k = 1; k < n; k++) g += arc(0, (S * k) / n, (S * k) / n) + arc((S * k) / n, 0, (S * k) / n);
    g += `</g></g>${arc(0, S, S)}${arc(S, 0, S)}</g>`;
    // 名前：X が AB 側の何番目の円の外か、AD 側も同じ。点の集まりの重心に書く
    if (n > 1) {
      const sum = {};
      for (let x = 1; x < S; x += 2)
        for (let y = 1; y < S; y += 2) {
          const need = (a, b) => (a * a + b * b) / (2 * b); // 折り目が、その辺を切る A からの長さ
          const [ab, ad] = [need(x, y), need(y, x)];
          if (ab >= S || ad >= S) continue;
          const key = "アイウ"[Math.floor((ab * n) / S)] + "カキク"[Math.floor((ad * n) / S)];
          const s = (sum[key] ??= [0, 0, 0]);
          s[0] += x;
          s[1] += y;
          s[2]++;
        }
      for (const [k, [x, y, c]] of Object.entries(sum)) g += text(x / c, y / c, k, { size: n === 2 ? 24 : 17, color: RED, weight: 700 });
    }
    g += `<rect width="${S}" height="${S}" fill="none" stroke="${INK}" stroke-width="3"/>`;
    g += text(-14, -14, "A") + text(S + 14, -14, "D") + text(-14, S + 14, "B") + text(S + 14, S + 14, "C");
    return `<g transform="translate(${ox},${oy})">${g}</g>`;
  };
  await save(HEIMEN, "TK2010-4_答え1.png", 420, 400, draw(1, 45, 36));
  await save(HEIMEN, "TK2010-4_答え2.png", 840, 400, draw(2, 45, 36) + draw(3, 465, 36));
}

// 筑駒 2017-4：折って切った正六角形をひろげた形（1〜3回目）
{
  const hex = (x, y, r) => Array.from({ length: 6 }, (_, k) => [x + r * Math.cos((k * Math.PI) / 3), y + r * Math.sin((k * Math.PI) / 3)]);
  const open = (x, y, r, n) =>
    n === 0
      ? [hex(x, y, r)]
      : Array.from({ length: 6 }, (_, k) => {
          const a = Math.PI / 6 + (k * Math.PI) / 3;
          const d = r / Math.sqrt(3);
          return open(x + d * Math.cos(a), y + d * Math.sin(a), r / 3, n - 1);
        }).flat();
  let body = "";
  for (const n of [1, 2, 3]) {
    const [x, y] = [170 + (n - 1) * 330, 170];
    const fill = "#9cc4f0";
    body += open(x, y, 150, n).map((p) => poly(p, fill, n === 1 ? INK : fill, n === 1 ? 2 : 0.6)).join("") + poly(hex(x, y, 150), "none", GRAY, 1.5) + text(x, 330, `${n}回目`);
  }
  await save(HEIMEN, "TK2017-4_ひろげた形.png", 1000, 360, body);
}
console.log("入試の図形の図を書き出しました");
