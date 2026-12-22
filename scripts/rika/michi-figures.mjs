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
  // 宇宙から見た地球（上が北、右が東）。東から暗くなる
  evening: () => {
    const [cx, cy, r] = [170, 140, 100];
    return svg(520, 280, "夕方の地球",
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#93c5fd"/><path d="M${cx + 20} ${cy - 98} A${r} ${r} 0 0 1 ${cx + 20} ${cy + 98} Q${cx + 62} ${cy} ${cx + 20} ${cy - 98}" fill="#1e293b"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="2"/>` +
      text(cx, 28, "北") + text(cx - r - 16, cy + 5, "西") + text(cx + r + 16, cy + 5, "東") + dot(cx + 8, cy - 40) + text(cx - 22, cy - 35, "日本").replace("currentColor", "#1e293b") +
      `<path d="M${cx - 60} ${cy + 30} H${cx + 25} m-12 -8 l12 8 l-12 8" fill="none" stroke="${LIGHT}" stroke-width="4"/>` + text(cx - 18, cy + 58, "地球の自転").replace("currentColor", "#1e293b") +
      text(400, 105, "東はもう夜") + text(400, 135, "日本もこのあと") + text(400, 160, "暗い側に入る"));
  },
  // 横から見た図（上が北）。大きさと角度は見やすくしてある
  himawari: () =>
    svg(620, 330, "ひまわりから見える範囲",
      `<path d="M520 200 L30 112 L30 288 Z" fill="${LIGHT}" opacity=".14"/>` +
      line(520, 200, 30, 112).replace("currentColor", LIGHT) + line(520, 200, 30, 288).replace("currentColor", LIGHT) +
      line(20, 200, 590, 200, 'stroke-dasharray="4 5" opacity=".5"') +
      `<circle cx="250" cy="200" r="38" fill="#93c5fd" stroke="currentColor" stroke-width="2"/>` + dot(520, 200) +
      line(250, 162, 250, 45, 'stroke-dasharray="6 5"') + text(250, 32, "★ 北極星（ずっと遠く）") + text(125, 75, "★ 北斗七星の方向") +
      text(250, 150, "北極", 'dx="26"') + text(525, 228, "ひまわり") + text(560, 190, "赤道の上空") + text(70, 158, "★") + text(62, 235, "★") + text(105, 305, "写るのは、この中の星だけ")),
  // 境界まで80cmにした振り子。本当の長さは中心まで
  boundary: () =>
    svg(480, 300, "境界までと中心までの長さ",
      line(120, 25, 200, 25).replace('stroke-width="2"', 'stroke-width="5"') + line(160, 25, 160, 210) +
      `<rect x="136" y="210" width="48" height="50" rx="6" fill="#94a3b8" stroke="currentColor" stroke-width="2"/>` + dot(160, 235) +
      line(215, 25, 215, 210) + line(207, 210, 223, 210) + line(207, 25, 223, 25) + text(290, 120, "①班の「長さ」") +
      line(90, 25, 90, 235).replace("currentColor", MARK) + line(82, 235, 152, 235, 'stroke-dasharray="4 4"').replace("currentColor", MARK) + line(82, 25, 98, 25).replace("currentColor", MARK) +
      text(44, 125, "本当の").replace("currentColor", MARK) + text(44, 145, "長さ").replace("currentColor", MARK) + text(290, 240, "← この分だけ、いつも長い")),
  // もらう熱（点線）と出ていく熱（実線）。気温がいちばん高い15時に交わる
  heatflow: () => {
    const X = (h) => +(60 + (h - 6) * 32).toFixed(1);
    const Y = (v) => +(250 - v * 28).toFixed(1);
    const into = (h) => 2 + 5 * Math.sin(((h - 6) * Math.PI) / 12);
    const path = (f) => Array.from({ length: 49 }, (_, i) => 6 + i / 4).map((h, i) => `${i ? "L" : "M"}${X(h)} ${Y(f(h))}`).join(" ");
    const grid = [6, 9, 12, 15, 18].map((h) => line(X(h), Y(0), X(h), Y(8), 'opacity=".25"') + text(X(h), Y(0) + 20, h)).join("");
    return svg(560, 300, "もらう熱と出ていく熱のグラフ",
      grid + line(X(6), Y(0), X(18), Y(0)) + `<path d="${path(into)}" fill="none" stroke="${LIGHT}" stroke-width="3" stroke-dasharray="8 6"/>` +
      `<path d="M${X(6)} ${Y(1)} C${X(9)} ${Y(3.2)} ${X(12)} ${Y(5.54)} ${X(15)} ${Y(5.54)} C${X(16.2)} ${Y(5.54)} ${X(17.2)} ${Y(4.8)} ${X(18)} ${Y(4)}" fill="none" stroke="${MARK}" stroke-width="3"/>` +
      dot(X(6), Y(1)) + dot(X(15), Y(5.54)) + dot(X(18), Y(4)) + text(X(12), Y(7) - 12, "もらう熱").replace("currentColor", LIGHT) + text(X(10.6), Y(2.6), "出ていく熱").replace("currentColor", MARK) +
      text(X(16.2), Y(6.5), "15時で交わる", 'dx="22"') + text(X(18) + 52, Y(4) + 5, "上の■") + text(X(6) - 32, Y(1) + 5, "下の●") + text(X(12), Y(0) + 40, "気温：上がる（15時まで）→ 下がる"));
  },
  // 開成2026 大問3 問2：B0 から B1 と C1 を見る光
  kagami4: () => {
    const X = (x) => 40 + x * 28;
    const Y = (y) => 30 + y * 26;
    const at = (x, y, s, dx) => text(X(x), Y(y) + 5, s, `dx="${dx}"`);
    return svg(480, 275, "鏡の長さは4マスでよい",
      line(X(7), Y(-0.6), X(7), Y(9), 'opacity=".4"') + line(X(7), Y(0), X(7), Y(4)).replace('stroke-width="2"', 'stroke-width="7"').replace("currentColor", MARK) +
      line(X(1), Y(0), X(7), Y(0)).replace("currentColor", LIGHT) + line(X(7), Y(0), X(13), Y(0), 'stroke-dasharray="6 5"').replace("currentColor", LIGHT) +
      line(X(1), Y(0), X(7), Y(4)).replace("currentColor", LIGHT) + line(X(7), Y(4), X(13), Y(8), 'stroke-dasharray="6 5"').replace("currentColor", LIGHT) + line(X(1), Y(8), X(7), Y(4)).replace("currentColor", LIGHT) +
      line(X(1), Y(8), X(13), Y(8), 'stroke-dasharray="3 5" opacity=".4"') +
      dot(X(1), Y(0)) + dot(X(1), Y(8)) + dot(X(13), Y(0)) + dot(X(13), Y(8)) + at(1, 0, "B₀", -22) + at(1, 8, "C₀", -22) + at(13, 0, "B₁", 22) + at(13, 8, "C₁", 22) +
      text(X(7) + 40, Y(1.7), "4マス").replace("currentColor", MARK) + text(X(4), Y(8) + 22, "6マス") + text(X(10), Y(8) + 22, "6マス"));
  },
  // 開成2026 大問3 問4・問5：2枚の鏡。1マス＝17
  kagami2: () => {
    const P = (x, y) => [30 + x * 17, 20 + y * 17];
    const seg = (a, b, c = "currentColor", o = "") => line(...P(...a), ...P(...b), o).replace("currentColor", c);
    const at = (x, y, s, dx = 0, dy = 5) => text(P(x, y)[0], P(x, y)[1], s, `dx="${dx}" dy="${dy}"`);
    const [D0, D1, D2, p, q] = [[4, 1], [16, 1], [10, 19], [10, 4], [4, 7]];
    const grid = Array.from({ length: 21 }, (_, i) => seg([i, 0], [i, 20], undefined, 'opacity=".13"') + seg([0, i], [20, i], undefined, 'opacity=".13"')).join("");
    const mirror = (a, b) => seg(a, b).replace('stroke-width="2"', 'stroke-width="5"');
    const dash = 'stroke-dasharray="6 5"';
    return svg(420, 380, "2枚の鏡で反射する光と像",
      grid + mirror([10, 0], [10, 9]) + mirror([1, 6], [10, 9]) + seg([10, 9], [19, 12], undefined, 'stroke-dasharray="2 5"') +
      seg(D0, p, LIGHT) + seg(p, q, LIGHT) + seg(q, [0.5, 0], LIGHT) + seg(p, D1, LIGHT, dash) + seg(q, D2, LIGHT, dash) +
      seg(D1, D2, MARK, 'stroke-dasharray="3 4"') + dot(...P(...D0)) + dot(...P(...D1)) + dot(...P(...D2)) +
      at(4, 1, "D₀", 0, -9) + at(16, 1, "D₁", 20) + at(10, 19, "D₂", 22) + at(11.6, 2.2, "鏡①", 0) + at(2, 8.2, "鏡②", 0) + at(17.4, 13, "鏡②の延長", -8));
  },
};
