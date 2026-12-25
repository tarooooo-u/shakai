// 解説の図（場合の数・速さ）をかく短い道具。使うのは kaisetsu-baai.mjs・kaisetsu-hayasa.mjs
// 計算の照らし合わせ（check）・字（words）・表（table）・書き出し（save）は mitorizu-tools.mjs のものを使う
import { GRAY, INK, words } from "./mitorizu-tools.mjs";

export const [RED, BLUE, GREEN, ORANGE] = ["#d33a2c", "#1f63c4", "#16845b", "#e0701a"];
/** うすい色：黄・青・オレンジ・灰・緑・赤 */
export const [YL, BL, OL, GL, NL, RL] = ["#fbdc9a", "#cfe3fa", "#f7b98a", "#e8eef5", "#c4e3b5", "#f5b5ad"];
export const M = { anchor: "middle" };
export const bold = (x, y, s, o) => words(x, y, s, { size: 24, weight: 700, ...M, ...o });
export const title = (x, y, s, o) => words(x, y, s, { size: 26, weight: 700, ...o });
export const line = (x1, y1, x2, y2, { color = INK, width = 3, dash } = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
export const rect = (x, y, w, h, fill = "none", stroke = INK, width = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
export const circle = (x, y, r, fill = "none", stroke = INK, width = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
export const dot = (x, y, color = INK, r = 7) => circle(x, y, r, color, "none", 0);
export const poly = (pts, fill = "none", stroke = INK, width = 3) => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
export const path = (pts, color = INK, width = 5, dash) => `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
const tip = (x, y, a, color, s = 14) => `<polygon points="${[[0, 0], [-s, s * 0.6], [-s, -s * 0.6]].map(([p, q]) => `${(x + p * Math.cos(a) - q * Math.sin(a)).toFixed(1)},${(y + p * Math.sin(a) + q * Math.cos(a)).toFixed(1)}`).join(" ")}" fill="${color}"/>`;
/** 矢印。both で両はし */
export const arrow = (x1, y1, x2, y2, { color = INK, width = 3, both } = {}) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const [dx, dy] = [10 * Math.cos(a), 10 * Math.sin(a)];
  return line(x1 + (both ? dx : 0), y1 + (both ? dy : 0), x2 - dx, y2 - dy, { color, width }) + tip(x2, y2, a, color) + (both ? tip(x1, y1, a + Math.PI, color) : "");
};
/** 横の長さを示す両矢印と字（字は dy だけずらす） */
export const span = (x1, x2, y, s, { color = INK, dy = -20, size = 23 } = {}) => arrow(x1, y, x2, y, { color, both: true }) + words((x1 + x2) / 2, y + dy, s, { size, color, weight: 700, ...M });
/** 帯（線分図）。segs＝[長さ, 字, 色]、k＝長さ1の px */
export const tape = (x, y, k, segs, { h = 46, size = 22 } = {}) => {
  let g = "";
  for (const [len, s = "", fill = GL] of segs) {
    g += rect(x, y, len * k, h, fill) + bold(x + (len * k) / 2, y + h / 2, s, { size });
    x += len * k;
  }
  return g;
};
/** グラフ（ダイヤグラム）。左下が (x, y)。t・d＝[はじめ, おわり]。lines＝{ p, c, w, dash }、vs・hs＝点からじくへ下ろす点線、xt・yt＝[数, 字] */
export const dia = ({ x = 130, y, w, h, t, d, lines = [], xt = [], yt = [], vs = [], hs = [], pts = [], axis = true }) => {
  const X = (v) => +(x + ((v - t[0]) / (t[1] - t[0])) * w).toFixed(1);
  const Y = (v) => +(y - ((v - d[0]) / (d[1] - d[0])) * h).toFixed(1);
  const o = { color: GRAY, width: 1.5, dash: "6 6" };
  const g =
    vs.map(([a, b]) => line(X(a), y, X(a), Y(b), o)).join("") + hs.map(([a, b]) => line(x, Y(b), X(a), Y(b), o)).join("") +
    (axis ? line(x, y, x + w + 15, y) + line(x, y, x, y - h - 15) : "") +
    lines.map((l) => path(l.p.map(([a, b]) => [X(a), Y(b)]), l.c, l.w ?? 5, l.dash)).join("") +
    xt.map(([v, s = v]) => words(X(v), y + 26, s, { size: 21, ...M })).join("") + yt.map(([v, s = v]) => words(x - 12, Y(v), s, { size: 21, anchor: "end" })).join("") +
    pts.map(([a, b, c = INK]) => dot(X(a), Y(b), c, 8)).join("");
  return { X, Y, g };
};
/** 円周の点。k は時計の12時からの割合（0〜1）で、cw なら時計回り */
export const on = (cx, cy, r, k, cw = true) => { const a = (cw ? 1 : -1) * k * 2 * Math.PI; return [+(cx + r * Math.sin(a)).toFixed(1), +(cy - r * Math.cos(a)).toFixed(1)]; };
/** 円周にそった線（k から m まで）。from・to は on と同じ割合 */
export const along = (cx, cy, r, from, to, color, width = 6, head = true) => {
  const n = Math.max(12, Math.ceil(Math.abs(to - from) * 80));
  const pts = Array.from({ length: n + 1 }, (_, i) => on(cx, cy, r, from + ((to - from) * i) / n));
  const [a, b] = [on(cx, cy, r, to - Math.sign(to - from) * 0.012), pts.at(-1)];
  return path(pts, color, width) + (head ? tip(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), color, 20) : "");
};
/** 樹形図の1だん分など、丸の中に字 */
export const node = (x, y, s, { r = 24, fill = "#fff", size = 24, color = INK, stroke = INK } = {}) => circle(x, y, r, fill, stroke, 2.5) + bold(x, y, s, { size, color });
export { INK, GRAY, words };
