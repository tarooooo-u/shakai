// 理科「考え方の道すじ」の図（自作）。道すじの JSON の step.fig に名前を書くと出る。
// 色は画面の色にあわせる：光＝オレンジ、しるし＝赤、ほかは文字の色（currentColor）。

const LIGHT = "#d97706";
const MARK = "#e0301e";

const line = (x1, y1, x2, y2, o = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="2" ${o}/>`;
const text = (x, y, s, o = "") => `<text x="${x}" y="${y}" font-size="15" fill="currentColor" text-anchor="middle" ${o}>${s}</text>`;
const dot = (x, y, c = MARK) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/>`;
const svg = (w, h, title, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

/** 横から見た光の図。x・y は cm（y は軸から上が＋）。sx・sy は 1cm の大きさ */
function bench({ title, sx, sy, len, h = 300 }, draw) {
  const X = (x) => +(50 + x * sx).toFixed(1);
  const Y = (y) => +(h / 2 - y * sy).toFixed(1);
  const ray = (x1, y1, x2, y2, c = LIGHT, o = "") => line(X(x1), Y(y1), X(x2), Y(y2), o).replace("currentColor", c);
  const bar = (x, y1, y2, w = 5) => line(X(x), Y(y1), X(x), Y(y2)).replace('stroke-width="2"', `stroke-width="${w}"`);
  const at = (x, y, s, o) => text(X(x), Y(y), s, o);
  const w = X(len) + 80;
  return svg(w, h, title, line(20, h / 2, w - 20, h / 2, 'stroke-dasharray="4 5" opacity=".5"') + draw({ X, Y, ray, bar, at, h }));
}

const clockPoint = (cx, cy, r, hour) => [cx + r * Math.sin((hour * Math.PI) / 6), cy - r * Math.cos((hour * Math.PI) / 6)].map((v) => +v.toFixed(1));

export const FIGURES = {
  rays1: () =>
    bench({ title: "実験1の光の線", sx: 10, sy: 9, len: 50 }, ({ X, Y, ray, bar, at, h }) =>
      bar(0, 12, -12) + bar(30, 3, -3, 7) + bar(50, 15, -15, 3) +
      ray(0, 12, 50, -3) + ray(0, -12, 50, 3) +
      ray(0, -12, 50, 13, LIGHT, 'stroke-dasharray="7 5"') + ray(0, 12, 50, -13, LIGHT, 'stroke-dasharray="7 5"') +
      dot(X(40), Y(0)) + dot(X(50), Y(3)) + dot(X(50), Y(-3)) + dot(X(50), Y(13)) + dot(X(50), Y(-13)) +
      text(X(40), Y(0) - 26, "ここで交わる").replace("currentColor", MARK) +
      at(50, 3, "3cm", 'dx="32" dy="5"') + at(50, 13, "13cm", 'dx="34" dy="5"') +
      text(X(0), h - 8, "光源") + text(X(30), h - 8, "黒紙") + text(X(50), h - 4, "スクリーン") +
      text(X(15), 16, "30cm") + text(X(35), 16, "10cm") + text(X(45), 16, "10cm")),
  peep: () =>
    bench({ title: "スクリーンの中央から穴ごしに光源を見る", sx: 8, sy: 9, len: 65 }, ({ X, Y, ray, bar, at, h }) =>
      bar(0, 12, -12) + bar(50, 14, 2) + bar(50, -2, -14) +
      ray(60, 0, 0, 12) + ray(60, 0, 0, -12) + dot(X(60), Y(0)) +
      ray(65, 0, 0, 8.67, "currentColor", 'stroke-dasharray="6 5" opacity=".6"') + ray(65, 0, 0, -8.67, "currentColor", 'stroke-dasharray="6 5" opacity=".6"') +
      text(X(0), h - 8, "光源") + text(X(50), h - 4, "しぼり") +
      at(60, 0, "L＝10", 'dy="-14"') + at(65, 0, "もっと遠く", 'dy="26" dx="12"')),
  pin: () =>
    bench({ title: "小さな穴を通る光", sx: 9, sy: 9, len: 55, h: 270 }, ({ X, Y, ray, bar, at, h }) =>
      bar(0, 12, -12) + bar(50, 13, 0.25) + bar(50, -0.25, -13) + bar(55, 13, -13, 3) +
      ray(0, 12, 55, -1.2) + ray(0, -12, 55, 1.2) + dot(X(55), Y(1.2)) + dot(X(55), Y(-1.2)) +
      at(0, 0, "24cm", 'dx="28" dy="-8"') + at(55, 0, "2.4cm", 'dx="34" dy="-22"') +
      text(X(25), h - 10, "50cm") + text(X(52.5), h - 2, "5cm")),
  lprime: () =>
    bench({ title: "黒紙のはしと穴のはしを結ぶ線", sx: 14, sy: 28, len: 32, h: 250 }, ({ X, Y, ray, bar, at, h }) =>
      bar(0, 3, -3, 7) + bar(20, 4, 1) + bar(20, -1, -4) + bar(30, 4, -4, 3) +
      ray(0, 3, 30, 0) + ray(0, -3, 30, 0) + dot(X(30), Y(0)) + dot(X(20), Y(1)) + dot(X(0), Y(3)) +
      at(0, 3, "3cm", 'dx="-26" dy="5"') + at(20, 1, "1cm", 'dx="-24" dy="16"') +
      text(X(10), 20, "20cm") + text(X(25), 20, "10cm") + text(X(0), h - 8, "黒紙") + text(X(20), h - 4, "しぼり") + text(X(30) + 8, h - 4, "スクリーン")),
  // 左＝空の太陽（南を向いて見上げる。東が左）、右＝地面（上から見る。東が右）
  flip: () => {
    const sun = (cx, cy, bx, by) =>
      `<circle cx="${cx}" cy="${cy}" r="48" fill="#fde68a" stroke="currentColor" stroke-width="2"/><circle cx="${cx + bx}" cy="${cy + by}" r="44" fill="#64748b"/>`;
    return svg(600, 240, "空の太陽と地面に映る形",
      sun(140, 125, 34, -30) + text(140, 30, "上（高い）") + text(48, 130, "東") + text(238, 130, "西") + text(140, 200, "下（低い）") + text(140, 230, "空を見上げた図") +
      `<path d="M270 125 H345 m-12 -8 l12 8 l-12 8" fill="none" stroke="${LIGHT}" stroke-width="4"/>` + text(307, 108, "穴を通る") +
      sun(460, 125, 34, 30) + text(460, 30, "北") + text(368, 130, "西") + text(560, 130, "東") + text(460, 214, "南") + text(460, 234, "地面を上から見た図"));
  },
  clock9: () => {
    const [cx, cy, r] = [190, 160, 105];
    const p = (h, k = r) => clockPoint(cx, cy, k, h);
    const [sx, sy] = p(10.5, r + 22);
    const arm = (h, c, k = r - 26) => { const [x, y] = p(h, k); return line(cx, cy, x, y).replace("currentColor", c).replace('stroke-width="2"', 'stroke-width="5"'); };
    const label = (h, s, k = r + 20) => { const [x, y] = p(h, k); return text(x, y + 5, s); };
    return svg(420, 320, "文字盤と方角",
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="2"/>` +
      arm(9, LIGHT) + arm(10.5, MARK, r) + line(cx, cy, ...p(12), 'stroke-dasharray="5 5"') +
      label(12, "12時＝南西") + label(3, "3") + label(6, "6") + text(48, 165, "太陽") + text(48, 185, "（南東）") +
      `<text x="${sx - 4}" y="${sy}" font-size="18" font-weight="bold" fill="${MARK}" text-anchor="middle">南</text>` +
      text(178, 96, "45°") + text(140, 138, "45°"));
  },
  // 上から見た図（北が上）。太陽の方角はおよそ
  azimuth: () => {
    const [cx, cy, r] = [200, 140, 100];
    const to = (deg, k = r) => [cx + k * Math.sin((deg * Math.PI) / 180), cy - k * Math.cos((deg * Math.PI) / 180)].map((v) => +v.toFixed(1));
    const sun = (deg, c) => { const [x, y] = to(deg); return line(cx, cy, x, y).replace("currentColor", c) + `<circle cx="${x}" cy="${y}" r="9" fill="${c}"/>`; };
    return svg(480, 290, "午前9時の太陽の方角（上から見た図）",
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/>` +
      sun(97, MARK) + sun(125, LIGHT) +
      text(cx, 28, "北") + text(cx, 266, "南") + text(cx - r - 18, cy + 5, "西") + text(cx + r + 12, cy - 18, "東") +
      text(cx + r + 72, cy + 22, "夏至の9時") + text(cx + r + 56, cy + 72, "秋分の9時") + text(cx, 286, "上から見た図（太陽の方角はおよそ）"));
  },
};
