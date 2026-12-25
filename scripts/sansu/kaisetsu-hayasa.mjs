// 速さの解説の図（自作）を、算数マスターの 05_速さ/図/ に書き出す。図の数は問題の数から計算して答えと照らす。
// 使い方：node scripts/sansu/kaisetsu-hayasa.mjs [ファイル名の一部] → npm run sansu
import { check, count, save } from "./mitorizu-tools.mjs";
import { BL, BLUE, GL, GRAY, GREEN, INK, M, NL, OL, ORANGE, RED, RL, YL, along, arrow, bold, circle, dia, dot, line, on, path, poly, rect, span, tape, title, words } from "./kaisetsu-tools.mjs";

const DIR = "05_速さ";

// ───── 旅人算_02：差がひっくり返る（2004 開智） ─────
{
  const [before, after] = [24 / 2, 24 / 3];
  const change = (before + after) / 2;
  const unit = change; // ⑫÷2時間＝⑥、⑮÷3時間＝⑤。⑥−⑤＝①＝変えた速さ
  const [kai, tomo] = [6 * unit, 6 * unit - before];
  const goal = kai * 2 + (kai - change) * 3;
  check("旅人算02 変えた速さ", change, 10);
  check("旅人算02 比", (kai * 2) / ((kai - change) * 3), 4 / 5);
  check("旅人算02 智くん", tomo * 2 + (tomo + change) * 3, goal);
  check("旅人算02 答え", goal, 270);

  const X = (t) => 110 + t * 160;
  const Y = (d) => +(470 - d * 1.45).toFixed(1);
  const dash = { color: GRAY, width: 1.5, dash: "6 6" };
  await save(DIR, "旅人算02_ダイヤグラム.png", 1060, 550,
    line(X(0), Y(0), X(5) + 60, Y(0)) + line(X(0), Y(0), X(0), 50) + line(X(0), Y(goal), X(5), Y(goal), dash) + line(X(5), Y(0), X(5), Y(goal), dash) + line(X(2), Y(0), X(2), Y(kai * 2), dash) +
    path([[X(0), Y(0)], [X(2), Y(kai * 2)], [X(5), Y(goal)]], RED) + path([[X(0), Y(0)], [X(2), Y(tomo * 2)], [X(5), Y(goal)]], BLUE) +
    line(X(2), Y(kai * 2), X(2), Y(tomo * 2), { color: ORANGE, width: 9 }) + dot(X(2), Y(kai * 2), RED) + dot(X(2), Y(tomo * 2), BLUE) + dot(X(5), Y(goal)) +
    words(X(2) - 18, Y(kai * 2) - 24, "24km", { size: 28, color: ORANGE, weight: 700, anchor: "end" }) + words(X(3) - 30, Y(kai * 2 + 50) - 40, "開くん", { color: RED, weight: 700, ...M }) + words(X(3) + 20, Y(tomo * 2) + 14, "智くん", { color: BLUE, weight: 700, ...M }) +
    words(X(0) - 20, Y(0), "A", { size: 28, ...M }) + words(X(0) - 20, Y(goal), "B", { size: 28, ...M }) + span(X(0), X(2), 500, "2時間", { dy: 26 }) + span(X(2), X(5), 500, "3時間", { dy: 26 }));

  // 速さの数直線（実際の数ではなく、差だけが分かっている）
  const V = (v) => 130 + (v - tomo) * 70;
  await save(DIR, "旅人算02_速さの差.png", 1100, 420,
    arrow(60, 210, 1060, 210, { color: GRAY }) + words(1060, 240, "速い", { size: 22, ...M }) + words(60, 240, "おそい", { size: 22, ...M }) +
    [[tomo, BLUE, "智 前"], [kai, RED, "開 前"], [tomo + change, BLUE, "智 後"], [kai - change, RED, "開 後"]].map(([v, c]) => line(V(v), 90, V(v), 320, { color: GRAY, width: 1.5, dash: "5 5" }) + dot(V(v), 210, c, 9)).join("") +
    words(V(tomo), 28, "智くん 前", { color: BLUE, weight: 700, ...M }) + words(V(kai), 28, "開くん 前", { color: RED, weight: 700, ...M }) +
    span(V(tomo), V(kai), 72, "前の差 時速12km", { dy: -24 }) +
    arrow(V(tomo), 130, V(tomo + change), 130, { color: BLUE, width: 5 }) + words(V(tomo + 4), 108, "智くん □ 速く", { color: BLUE, size: 23, weight: 700, ...M }) +
    arrow(V(kai), 178, V(kai - change), 178, { color: RED, width: 5 }) + words(V(kai - 3.6), 156, "開くん □ おそく", { color: RED, size: 23, weight: 700, ...M }) +
    span(V(kai - change), V(tomo + change), 290, "後の差 時速8km", { color: GREEN, dy: 28 }) +
    words(V(kai - change), 352, "開くん 後", { color: RED, weight: 700, ...M }) + words(V(tomo + change), 352, "智くん 後", { color: BLUE, weight: 700, ...M }) +
    words(550, 396, "□＋□＝12＋8（青と赤の矢印が重なるところが 8）", { size: 25, weight: 700, ...M }));

  // 面積図：横＝時間、たて＝速さ、面積＝道のり
  const [px, h] = [150, 34];
  const base = 340;
  await save(DIR, "旅人算02_面積図.png", 1060, 430,
    title(530, 30, "開くんの面積図（横＝時間・たて＝速さ・面積＝道のり）", M) +
    rect(150, base - 6 * h, 2 * px, 6 * h, "#fbdc9a") + rect(150 + 2 * px, base - 5 * h, 3 * px, 5 * h, "#d3e6fa") +
    words(150 + px, base - 3 * h, "道のり ⑫", { size: 30, weight: 700, ...M }) + words(150 + 3.5 * px, base - 2.5 * h, "道のり ⑮", { size: 30, weight: 700, ...M }) +
    words(136, base - 3 * h, "速さ ⑥", { weight: 700, anchor: "end" }) + words(150 + 5 * px + 14, base - 2.5 * h, "速さ ⑤", { weight: 700 }) +
    line(150 + 2 * px, base - 6 * h, 150 + 3 * px, base - 6 * h, { color: GRAY, width: 1.5, dash: "5 5" }) + arrow(150 + 2.5 * px, base - 6 * h, 150 + 2.5 * px, base - 5 * h, { color: RED, both: true }) +
    words(150 + 2.5 * px + 14, base - 5.5 * h, "差の①＝時速10km", { color: RED, weight: 700 }) + span(150, 150 + 2 * px, base + 22, "2時間", { dy: 26 }) + span(150 + 2 * px, 150 + 5 * px, base + 22, "3時間", { dy: 26 }));
}

// ───── つるかめ_03：速度制限（2003 帝塚山学院泉ヶ丘） ─────
{
  // 制限の区間が C から len km のときの、道のり from〜to にかかる分
  const min = (from, to, c, len) => { const s = Math.max(0, Math.min(to, c + len) - Math.max(from, c)); return ((to - from - s) / 70) * 60 + s; };
  const [C, L] = [35, 45];
  check("つるかめ03 (1)", min(0, 150, C, 10), 130);
  check("つるかめ03 (2)", min(0, 150, C, L), 135);
  check("つるかめ03 (3)", min(0, 75, C, L), 5 + min(75, 150, C, L));
  const X = (k) => 60 + k * 6.6;
  const road = (y, c, l) => rect(X(0), y, X(150) - X(0), 34, "#e8eef5") + rect(X(c), y, X(c + l) - X(c), 34, "#f7b98a");

  await save(DIR, "つるかめ03_1の線分図.png", 1110, 250,
    rect(X(0), 100, X(140) - X(0), 40, "#e8eef5") + rect(X(140), 100, X(150) - X(140), 40, "#f7b98a") +
    span(X(0), X(140), 78, "ふつうの区間（合わせて140km）時速70km", { dy: -26 }) + words(X(145), 52, "10km", { weight: 700, color: ORANGE, ...M }) + words(X(145), 82, "制限", { weight: 700, size: 21, color: ORANGE, ...M }) +
    span(X(0), X(140), 166, "140÷70＝2時間", { dy: 28 }) + words(X(145), 170, "10分", { weight: 700, color: RED, ...M }) + words(X(75), 230, "全体で 2時間10分（制限の区間は、計算しやすいようにはしに集めた）", { size: 22, ...M }));

  await save(DIR, "つるかめ03_2日をくらべる.png", 1110, 360,
    words(X(0), 40, "(1)の日　2時間10分", { weight: 700 }) + road(62, C, 10) + words(X(C + 5), 79, "10km", { size: 20, weight: 700, ...M }) + words(X(C), 118, "C", { size: 26, weight: 700, ...M }) +
    words(X(0), 190, "次の日　2時間15分", { weight: 700 }) + road(212, C, L) + words(X(C + 5), 229, "10km", { size: 20, weight: 700, ...M }) + line(X(C + 10), 62, X(C + 10), 300, { color: GRAY, width: 1.5, dash: "5 5" }) + words(X(C), 268, "C", { size: 26, weight: 700, ...M }) +
    span(X(C + 10), X(C + L), 272, "ふえた区間 □km", { color: RED, dy: 26 }) + words(X(C + L) + 24, 272, "→ ここで5分おそくなった", { weight: 700, color: RED }) + words(X(75), 342, "C の場所は、(3) を解くまで分からない", { size: 21, ...M }));

  await save(DIR, "つるかめ03_3の前半と後半.png", 1110, 400,
    words(X(0), 172, "A", { size: 28, weight: 700, ...M }) + words(X(150), 172, "B", { size: 28, weight: 700, ...M }) + road(190, C, L) +
    line(X(75), 100, X(75), 300, { color: INK, width: 3, dash: "8 6" }) + words(X(75), 80, "中間地点ですれちがう", { weight: 700, ...M }) +
    arrow(X(4), 135, X(74), 135, { color: BLUE, width: 5 }) + words(X(34), 108, "9時発のバス（5分多くかかる）", { color: BLUE, weight: 700, size: 22, ...M }) +
    arrow(X(146), 135, X(76), 135, { color: GREEN, width: 5 }) + words(X(116), 108, "9時5分発のバス", { color: GREEN, weight: 700, size: 22, ...M }) +
    span(X(C), X(75), 250, "前半 40km", { color: RED, dy: 28 }) + arrow(X(80) + 80, 262, X(78), 232, { color: RED }) + words(X(80) + 88, 266, "後半 5km", { color: RED, weight: 700, size: 23 }) + words(X(C), 172, "C", { size: 28, weight: 700, ...M }) +
    span(X(0), X(75), 330, "75km", { dy: 26 }) + span(X(75), X(150), 330, "75km", { dy: 26 }));
}

// ───── ダイヤグラム_02：引き返す兄と、自転車の弟（2005 那須高原海城） ─────
{
  const v = (5400 * 2 + 9900 + 9900) / (25 + 9); // 自宅〜駅は たすと消える
  const st = 9900 - v * 9;
  const u = (9900 - st) / 27;
  check("ダイヤ02 (1)", v, 900);
  check("ダイヤ02 (2)", st, 1800);
  const turn = 4 + 5400 / v;
  const home = turn + (5400 + st) / v;
  check("ダイヤ02 おじさんの家に着く", home + 10 + 9900 / v, 39);
  const t3 = (4 * v) / (v - u);
  check("ダイヤ02 (3)", t3, 6);
  const t4 = turn + (5400 - u * turn) / (v + u);
  check("ダイヤ02 (4)", t4, 12);

  const X = (t) => +(170 + t * 21.5).toFixed(1);
  const Y = (d) => +(450 - d * 0.038).toFixed(1);
  const dash = { color: GRAY, width: 1.5, dash: "6 6" };
  const bro = [[4, st], [turn, st + 5400], [home, 0], [home + 10, 0], [39, 9900]];
  await save(DIR, "ダイヤ02_ダイヤグラム.png", 1080, 530,
    [[0, "自宅"], [st, "駅"], [9900, "おじさんの家"]].map(([d, s]) => line(X(0), Y(d), X(39), Y(d), { color: GRAY, width: 2 }) + words(X(0) - 12, Y(d), s, { size: 23, anchor: "end" })).join("") +
    [[0, st, "0分"], [4, st, "4分"], [13, 9900, "13分"], [27, 9900, "27分"], [39, 9900, "39分"]].map(([t, d, s]) => line(X(t), Y(0), X(t), Y(d), dash) + words(X(t), Y(0) + 26, s, { size: 22, ...M })).join("") +
    path([[X(0), Y(st)], [X(27), Y(9900)]], BLUE) + path(bro.map(([t, d]) => [X(t), Y(d)]), RED) + path([[X(turn), Y(st + 5400)], [X(13), Y(9900)]], RED, 4, "10 7") +
    words(X(11.3) - 14, Y(9200), "引き返さなければ", { size: 21, color: RED, anchor: "end" }) + words(X(20), Y(8900), "弟", { size: 28, color: BLUE, weight: 700, ...M }) + words(X(35), Y(5000), "兄", { size: 28, color: RED, weight: 700, ...M }) + words(X(home + 5), Y(0) - 22, "10分いた", { size: 21, color: RED, ...M }) +
    arrow(X(1.2), Y(st), X(1.2), Y(st + 5400), { color: RED, both: true }) + words(X(1.2) + 12, Y(5700), "5.4km", { size: 21, color: RED, weight: 700 }) + line(X(0), Y(st + 5400), X(turn), Y(st + 5400), dash) +
    words(X(19.5), 510, "9時から何分後か", { size: 22, ...M }));

  // たして消す
  const K = 0.03;
  const seg = (x, y, w, fill, s) => rect(x, y, w, 46, fill) + words(x + w / 2, y + 23, s, { size: 22, weight: 700, ...M });
  const [a, b, c, d] = [5400 * K, 5400 * K, st * K, 9900 * K];
  await save(DIR, "ダイヤ02_たして消す.png", 1100, 380,
    words(40, 36, "じっさいに兄が走った道のり（35分−10分＝25分）", { weight: 700 }) + seg(40, 60, a, "#e8eef5", "5.4km") + seg(40 + a, 60, b, "#e8eef5", "5.4km") + seg(40 + a + b, 60, c, "#f7b98a", "□") + seg(40 + a + b + c, 60, d, "#d3e6fa", "9.9km") +
    [[a / 2, "行き"], [a + b / 2, "駅までもどる"], [a + b + c + d / 2, "自宅→おじさんの家"]].map(([p, s]) => words(40 + p, 128, s, { size: 21, ...M })).join("") + words(40 + a + b + c / 2, 128, "駅→自宅", { size: 18, ...M }) +
    words(40, 190, "駅からまっすぐ、おじさんの家まで（13分−4分＝9分）", { weight: 700 }) + rect(40, 214, c, 46, "#fff", GRAY) + words(40 + c / 2, 237, "□", { size: 22, weight: 700, ...M }) + seg(40 + c, 214, d - c, "#d3e6fa", "9.9km−□") + span(40, 40 + d, 280, "9.9km", { dy: 24 }) +
    words(370, 237, "← □ の分だけ短い", { size: 23, color: RED, weight: 700 }) + words(550, 350, "2つをたすと □ が消える：5.4＋5.4＋9.9＋9.9＝30.6km を 25＋9＝34分", { size: 24, weight: 700, ...M }));

  // (3)(4) 9時〜9時13分を大きく
  const X2 = (t) => +(130 + t * 66).toFixed(1);
  const Y2 = (m) => +(430 - m * 0.066).toFixed(1); // 駅からの道のり
  const g = [[4, 0], [turn, 5400], [t4 + 0.7, 5400 - v * (t4 + 0.7 - turn)]];
  await save(DIR, "ダイヤ02_追いつくとすれちがう.png", 1130, 510,
    line(X2(0), Y2(0), X2(13.4), Y2(0)) + line(X2(0), Y2(0), X2(0), 40) + words(X2(0) - 14, Y2(0), "駅", { anchor: "end" }) +
    [4, t3, turn, t4].map((t) => line(X2(t), Y2(0), X2(t), Y2(t === turn ? 5400 : u * t), dash) + words(X2(t), Y2(0) + 26, `${t}分`, { size: 22, ...M })).join("") + words(X2(0), Y2(0) + 26, "0分", { size: 22, ...M }) +
    path([[X2(0), Y2(0)], [X2(13), Y2(u * 13)]], BLUE) + path(g.map(([t, m]) => [X2(t), Y2(m)]), RED) +
    arrow(X2(4), Y2(0), X2(4), Y2(u * 4), { color: ORANGE, width: 5, both: true }) + words(X2(4) - 12, Y2(0) - 20, "1200m", { color: ORANGE, weight: 700, anchor: "end" }) +
    arrow(X2(turn), Y2(u * turn), X2(turn), Y2(5400), { color: GREEN, width: 5, both: true }) + words(X2(turn) - 12, Y2(3700), "2400m", { color: GREEN, weight: 700, anchor: "end" }) +
    dot(X2(t3), Y2(u * t3), INK, 9) + words(X2(t3) - 14, Y2(u * t3) - 20, "(3) 追いつく", { weight: 700, anchor: "end" }) + dot(X2(t4), Y2(u * t4), INK, 9) + words(X2(t4) + 16, Y2(u * t4) - 44, "(4) すれちがう", { weight: 700, anchor: "start" }) +
    words(X2(turn), Y2(5400) - 24, "兄が引き返す（駅から5400m）", { color: RED, weight: 700, ...M }) + words(X2(1), Y2(u) - 34, "弟", { size: 28, color: BLUE, weight: 700, ...M }) + words(X2(7.3), Y2(3600), "兄", { size: 28, color: RED, weight: 700, ...M }) +
    words(X2(6.5), 492, "9時から何分後か", { size: 22, ...M }));
}

// ───── 流水算_02：回る円盤の上を歩く（2004 奈良学園） ─────
{
  // 道のりは 3.14 をかける前の数。歩く速さ 94.2＝30×3.14、流れ □×2×3.14×3＝□×6×3.14
  const r = (30 * 10 - 30 * 4) / (6 * 5 + 6 * 10);
  check("流水02 (1)", 30 / 6, 5);
  check("流水02 (2)", r, 2);
  check("流水02 流されて進む場合", (30 * 10 + 30 * 4) / (6 * 10 - 6 * 5), 14); // 半径10mより外
  const ring = (cx, s, walk, c) =>
    circle(cx, 190, 130, GL) + circle(cx, 190, 80, "none", GRAY, 2) + dot(cx, 190) + along(cx, 190, 112, 0.05, 0.3, BLUE, 7) + along(cx, 190, 80, ...walk, RED, 7) + dot(...on(cx, 190, 80, 0), INK, 9) + bold(cx, 350, s, { color: c });
  await save(DIR, "流水02_歩きと流れ.png", 1000, 380,
    ring(200, "同じ向き：歩き＋流れ", [0, 0.2], INK) + ring(560, "逆向き：歩き−流れ", [0, -0.2], INK) +
    words(730, 90, "青＝円盤の流れ", { color: BLUE, weight: 700 }) + words(730, 124, "1分に □×6×3.14 m", { color: BLUE }) + words(730, 200, "赤＝歩き", { color: RED, weight: 700 }) + words(730, 234, "1分に 30×3.14 m", { color: RED }));
  const k = 3;
  await save(DIR, "流水02_2つの道のり.png", 1040, 370,
    words(40, 32, "12時〜12時5分（4分歩く・5分流される）", { weight: 700 }) + tape(40, 54, k, [[120, "歩き 30×4＝120", RL], [60, "流れ □×30", BL]]) +
    words(40, 160, "12時5分〜12時15分（10分歩く・10分流される）", { weight: 700 }) + tape(40, 182, k, [[180, "進んだ分（上と同じ）", GL], [120, "もどされた分 □×60", BL]]) +
    line(40 + 180 * k, 40, 40 + 180 * k, 240, { color: GRAY, width: 1.5, dash: "6 6" }) + span(40, 40 + 300 * k, 256, "歩き 30×10＝300", { color: RED, dy: 26 }) + words(520, 340, "数はどれも ×3.14 をはぶいたもの（m）", { size: 21, ...M }));
}

// ───── ダイヤグラム_08：警報機と2本の列車 ─────
{
  const [v1, v2] = [36000 / 3600, 90000 / 3600];
  const [a, b] = [30 + 310 / v1 + 5, 30 + 210 / v2 + 5];
  check("ダイヤ08 (1)", a, 66);
  check("ダイヤ08 急行", b, 43.4);
  check("ダイヤ08 (2)", v1 * 30 + 10 + v2 * (30 + a), 2710);
  const train = (x, y, w, c, s) => rect(x, y, w, 40, c) + bold(x + w / 2, y + 20, s, { size: 21 });
  const [A, B] = [520, 560];
  await save(DIR, "ダイヤ08_1の通過.png", 1080, 360,
    `<rect x="${A}" y="40" width="${B - A}" height="240" fill="${YL}"/>` + bold(A - 6, 24, "A") + bold(B + 6, 24, "B") +
    train(A - 330, 70, 330, BL, "貨物列車 300m") + bold(100, 90, "はじめ") + bold(A + 210, 90, "先頭が A を通る", { color: RED }) +
    train(B, 180, 330, BL, "貨物列車 300m") + bold(100, 200, "終わり") + bold(B - 205, 200, "最後尾が B を通る", { color: RED }) +
    line(A, 110, A, 290, { color: GRAY, dash: "6 6", width: 1.5 }) + line(B + 330, 220, B + 330, 290, { color: GRAY, dash: "6 6", width: 1.5 }) + span(A, B + 330, 296, "先頭が進んだ道のり 10m＋300m＝310m", { dy: 28 }));
  const k = 8.6;
  await save(DIR, "ダイヤ08_2の時間と場所.png", 1080, 420,
    title(40, 30, "時間：警報がちょうどつながるとき、いちばん長い") + tape(40, 56, k, [[a, "貨物の警報 66秒", BL], [b, "急行の警報 43.4秒", OL]]) + words(40, 126, "0秒", { size: 21, ...M }) + words(40 + a * k, 126, "66秒", { size: 21, ...M }) +
    title(40, 180, "場所：0秒のとき（きょりの長さは正確ではない）") +
    line(60, 260, 1040, 260) + `<rect x="250" y="236" width="30" height="48" fill="${YL}" stroke="${INK}"/>` + bold(246, 218, "A") + bold(286, 218, "B") + bold(75, 226, "貨物", { color: BLUE }) + bold(1025, 226, "急行", { color: RED }) + dot(75, 260, BLUE, 9) + dot(1025, 260, RED, 9) + line(500, 246, 500, 274) +
    span(75, 250, 310, "10×30＝300m", { dy: 26, size: 21, color: BLUE }) + span(280, 500, 310, "25×30＝750m", { dy: 26, size: 21, color: RED }) + span(500, 1025, 310, "66秒で進む 25×66＝1650m", { dy: 26, size: 21, color: RED }) + bold(265, 336, "10m", { size: 20 }) +
    bold(540, 390, "300＋10＋750＋1650＝2710m", { size: 26 }));
}

// ───── ダイヤグラム_06：正三角形の辺を回る3点（2005 海城） ─────
{
  const pos = (s, v, t) => (s + v * t) % 36;
  const T = [["P", 0, 2, RED], ["Q", 12, 3, BLUE], ["R", 24, 4, GREEN]];
  // 3点が1つの直線に乗るか（重なる・同じ辺）を座標で調べる
  const V = [[0, 0], [12, 0], [6, 6 * Math.sqrt(3)]];
  const xy = (p) => { const i = Math.floor(p / 12) % 3, f = (p % 12) / 12, [a, b] = [V[i], V[(i + 1) % 3]]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  const flatAt = (t) => { const [a, b, c] = T.map(([, s, v]) => xy(pos(s, v, t))); return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < 1e-6; };
  const bad = Array.from({ length: 2701 }, (_, i) => i / 100).filter((t) => flatAt(t));
  check("ダイヤ06 (1)", bad[0], 6);
  check("ダイヤ06 (2)", bad[1], 18);
  check("ダイヤ06 (3) はじめ", bad[2], 21);
  check("ダイヤ06 (3) ずっと", bad.length, 2 + 601);
  const D = dia({ x: 90, y: 400, w: 900, h: 330, t: [0, 27], d: [0, 36], xt: [0, 3, 6, 9, 12, 15, 18, 21, 24, 27].map((t) => [t, `${t}秒`]), yt: [[0, "A"], [12, "B"], [24, "C"], [36, "A"]] });
  let g = `<rect x="${D.X(21)}" y="${D.Y(36)}" width="${D.X(27) - D.X(21)}" height="330" fill="#fff3cf"/>` + [12, 24, 36].map((d) => line(90, D.Y(d), 990, D.Y(d), { color: GRAY, width: 1.5 })).join("") + [6, 18, 21, 24, 27].map((t) => line(D.X(t), 400, D.X(t), D.Y(36), { color: ORANGE, width: 2, dash: "6 6" })).join("");
  for (const [n, s, v, c] of T) {
    let [t, p] = [0, s];
    while (t < 27) { const e = Math.min(27, t + (36 - p) / v); g += path([[D.X(t), D.Y(p)], [D.X(e), D.Y(p + (e - t) * v)]], c, 4); [t, p] = [e, 0]; }
    g += bold(990 + 26, D.Y(pos(s, v, 27 - 0.001)) + { P: 0, Q: 0, R: 0 }[n], n, { color: c });
  }
  await save(DIR, "ダイヤ06_ダイヤグラム.png", 1080, 450, g + D.g + bold(D.X(6), 40, "(1)", { color: ORANGE }) + bold(D.X(18), 40, "(2)", { color: ORANGE }) + bold(D.X(24), 40, "(3)", { color: ORANGE }));
  const tri = (cx, t, s) => {
    const P = (p) => { const [a, b] = xy(p); return [cx - 90 + a * 15, 220 - b * 15]; };
    const ps = T.map(([n, st, v, c]) => [n, P(pos(st, v, t)), c]);
    let h = poly(V.map(([a, b]) => [cx - 90 + a * 15, 220 - b * 15]), "none", GRAY, 3) + bold(cx - 108, 226, "A", { size: 22 }) + bold(cx + 108, 226, "B", { size: 22 }) + bold(cx, 46, "C", { size: 22 });
    ps.forEach(([, [x, y], c], i) => { const same = ps.slice(0, i).filter((q) => Math.hypot(q[1][0] - x, q[1][1] - y) < 1).length; h += dot(x, y, c, 11 - same * 4); });
    const groups = []; for (const q of ps) { const o = groups.find((z) => Math.hypot(z[1][0] - q[1][0], z[1][1] - q[1][1]) < 1); if (o) o[0] += "・" + q[0]; else groups.push([...q]); }
    const G = [cx, 168];
    for (const [n, [x, y], c] of groups) { const l = Math.hypot(x - G[0], y - G[1]); h += bold(x - ((x - G[0]) / l) * 32, y - ((y - G[1]) / l) * 30, n, { size: 22, color: c }); }
    return h + bold(cx, 270, s, { size: 22 });
  };
  await save(DIR, "ダイヤ06_その時の三角形.png", 1120, 300, tri(140, 6, "6秒：PとRが重なる") + tri(420, 18, "18秒：3点とも辺CA") + tri(700, 21, "21〜24秒：辺AB") + tri(980, 27, "24〜27秒：辺BC"));
}

// ───── 比_01：時間が同じ・道のりが同じ（2006 武蔵） ─────
{
  const L = 12.6;
  const t1 = (L / 35) * 3, t2 = (L / 56) * 5;
  check("比01 差", (t2 - t1) * 60, 2.7);
  check("比01 (2)", (L / 3) * (1 / 9 + 1 / 12 + 1 / 14) * 60, 67);
  const k = 3.3;
  await save(DIR, "比01_同じ道のりにそろえる.png", 1060, 420,
    title(60, 30, "場合1　1時間ずつの組（35km・3時間）を8組") + tape(60, 54, k, Array(8).fill([35, "35km", BL])) + words(60, 124, "時間：3時間×8組＝24", { weight: 700, color: BLUE }) +
    title(60, 190, "場合2　2・2・1時間の組（56km・5時間）を5組") + tape(60, 214, k, Array(5).fill([56, "56km", OL])) + words(60, 284, "時間：5時間×5組＝25", { weight: 700, color: RED }) +
    span(60, 60 + 280 * k, 330, "同じ道のり 280km にそろう", { dy: 26 }) + bold(530, 396, "一周の時間の比は 24：25", { size: 26 }));
  const K = 74;
  await save(DIR, "比01_同じ道のりで走る.png", 1060, 220,
    [["時速9km", "28分", BL], ["時速12km", "21分", YL], ["時速14km", "18分", OL]].map(([a, b, c], i) => rect(60 + i * 4.2 * K, 70, 4.2 * K, 60, c) + bold(60 + (i + 0.5) * 4.2 * K, 100, a) + bold(60 + (i + 0.5) * 4.2 * K, 38, "4.2km") + bold(60 + (i + 0.5) * 4.2 * K, 162, b, { color: RED, size: 28 })).join("") + bold(530, 200, "28＋21＋18＝67分", { size: 24 }));
}

// ───── 旅人算_01：4人が歩く ─────
{
  const c = 60 + 204 / 24;
  check("旅人算01 CがA", (204 + 588) / (c - 52), 48);
  check("旅人算01 (1)", 80 * 8 - 588, 52);
  check("旅人算01 (3)", 588 / 8 - 48, 25.5);
  const tb = (588 + 52 * 24) / 8;
  check("旅人算01 (4)", (60 * tb - 1602) / (tb + 24), 48);
  const k = 1.15;
  await save(DIR, "旅人算01_ちぢめる差.png", 1000, 330,
    title(40, 30, "Cが②の時間に、AとBとの差をちぢめる量") + words(40, 90, "Aとの差", { weight: 700 }) + tape(150, 66, 1, [[204 * k * 0.9, "204m", GL], [588 * k * 0.9, "588m", GL]]) +
    words(40, 190, "Bとの差", { weight: 700 }) + tape(150, 166, 1, [[204 * k * 0.9, "204m", BL], [204 * k * 0.9, "204m", BL], [384 * k * 0.9, "384m", OL]]) + bold(150 + 408 * k * 0.45, 236, "②の時間でちぢめる 408m", { color: BLUE, size: 22 }) + bold(150 + (408 + 192) * k * 0.9, 236, "BがAに近づいた分", { color: RED, size: 22 }) + bold(150 + (408 + 192) * k * 0.9, 268, "毎分8m×②", { color: RED, size: 22 }));
  const D = dia({ x: 130, y: 420, w: 800, h: 340, t: [0, 85], d: [-800, 300], axis: false, xt: [[0, "0分"], [24, "24分"], [48, "48分"], [73.5, "73.5分"]], vs: [[24, -396], [48, 0], [73.5, 0]], pts: [[24, -396], [48, 0], [73.5, 0]], yt: [[0, "A"], [-588, "B"], [-792, "C"]],
    lines: [{ p: [[0, 0], [85, 0]], c: INK }, { p: [[0, -588], [85, -588 + 85 * 8]], c: BLUE }, { p: [[0, -792], [62, -792 + 62 * (c - 52)]], c: RED }] });
  await save(DIR, "旅人算01_Aから見た図.png", 1060, 480,
    `<rect x="${D.X(48)}" y="60" width="${D.X(73.5) - D.X(48)}" height="360" fill="#fff3cf"/>` + D.g + title(130, 28, "Aから見た場所（Aより上＝Aの前）") + bold(D.X(67), D.Y(185), "C", { color: RED, size: 28 }) + bold(D.X(80), D.Y(110), "B", { color: BLUE, size: 28 }) + bold(D.X(60.7), 375, "AはCとBの間", { color: ORANGE, size: 22 }) + bold(D.X(60.7), 402, "25分30秒間", { color: ORANGE, size: 22 }));
  const q = 0.42;
  await save(DIR, "旅人算01_4の差.png", 1040, 260,
    line(60, 80, 980, 80, { color: GRAY }) + dot(200, 80, BLUE, 10) + dot(200 + 588 * q, 80, INK, 10) + words(60, 40, "図のとき", { weight: 700 }) + bold(200, 46, "B", { color: BLUE }) + bold(200 + 588 * q, 46, "A") + span(200, 200 + 588 * q, 104, "Aが588m前", { dy: 24 }) +
    line(60, 190, 980, 190, { color: GRAY }) + dot(200, 190, INK, 10) + dot(200 + 1248 * q, 190, BLUE, 10) + words(60, 158, "Bが着いたとき", { weight: 700, size: 22 }) + bold(200 + 30, 164, "A") + bold(200 + 1248 * q, 156, "B＝甲町", { color: BLUE }) + span(200, 200 + 1248 * q, 214, "Bが 52×24＝1248m 前", { dy: 24 }) + words(780, 104, "合わせて1836m", { color: RED, weight: 700 }));
}

// ───── 旅人算_06：おくれる時計（2004 栄光学園） ─────
{
  const day = 86400000, at = (y, m, d) => Date.UTC(y, m - 1, d, 10) / day;
  const s = at(2004, 2, 2);
  const show = (d) => { const x = new Date(d * day); return `${x.getUTCFullYear()}年${x.getUTCMonth() + 1}月${x.getUTCDate()}日`; };
  let n = 25; // 1日ずつ差がつくたびに調べる
  while (show(s + n).slice(5) !== show(s + (n / 25) * 24).slice(5)) n += 25;
  check("旅人算06 (2)", s + n, at(2029, 2, 20));
  check("旅人算06 差", n / 25, 366);
  check("旅人算06 途中", s + 365 * 25, at(2029, 1, 26));
  check("旅人算06 途中のB", s + 365 * 24, at(2028, 1, 27));
  const k = 34;
  await save(DIR, "旅人算06_1日の差.png", 1040, 250,
    words(40, 70, "A", { size: 28, weight: 700 }) + tape(90, 46, k, [[25, "25日進む", BL]]) + words(40, 160, "B", { size: 28, weight: 700 }) + tape(90, 136, k, [[24, "24日進む", OL], [1, "1日", YL]]) + words(90, 222, "差がちょうど1日になると、日付はちがうけれど時刻は同じ", { weight: 700 }));
  const box = (x, y, w, t, u, c) => rect(x, y, w, 70, c) + bold(x + w / 2, y + 22, t, { size: 21 }) + bold(x + w / 2, y + 50, u, { size: 21 });
  await save(DIR, "旅人算06_差と日付.png", 1080, 330,
    title(60, 30, "時計A", { color: BLUE }) + box(60, 50, 250, "はじめ", "2004年2月2日", GL) + box(420, 50, 260, "25日×365", "2029年1月26日", BL) + box(790, 50, 250, "あと25日", "2029年2月20日", YL) +
    title(60, 176, "時計B", { color: RED }) + box(60, 196, 250, "はじめ", "2004年2月2日", GL) + box(420, 196, 260, "24日×365", "2028年1月27日", OL) + box(790, 196, 250, "あと24日", "2028年2月20日", YL) +
    [85, 231].map((y) => arrow(318, y, 412, y) + arrow(688, y, 782, y)).join("") + bold(185, 300, "差 0日") + bold(550, 300, "差 365日（月日が1日ずれ）", { color: RED }) + bold(915, 300, "差 366日（ぴったり）", { color: GREEN }));
}

// ───── つるかめ_04：道の悪い区間（2004 帝京大） ─────
{
  const ce = (18 / 0.6 / 60) * 4;
  check("つるかめ04 (1)", ce, 2);
  const [cd, de] = [((18 - 12) / 2 / 18) * ce, ((18 + 12) / 2 / 18) * ce]; // 余分な時間は 3分 と 15分
  check("つるかめ04 (2)", de / cd, 5);
  check("つるかめ04 1周", (8 / 4) * 60 + (cd / 4) * 36, (7.2 / 4) * 60 + (de / 4) * 36);
  check("つるかめ04 (3)", (7.6 + cd * 0.6) / (((7.6 / 4) * 60 + 15 - 9) / 60), 3.9);
  const k = 5;
  await save(DIR, "つるかめ04_1周の時間.png", 1000, 330,
    words(40, 30, "CEを通る時間", { weight: 700 }) + tape(200, 8, 9, [[30, "ふつうなら 30分", GL], [18, "余分 18分", OL]]) +
    words(40, 125, "(あ)の1周", { weight: 700 }) + tape(200, 103, k, [[120, "ふつうに歩くと 8km÷4＝120分", BL], [3, "", OL]]) + words(200 + 123 * k + 10, 126, "3分", { color: ORANGE, weight: 700 }) +
    words(40, 205, "(い)の1周", { weight: 700 }) + tape(200, 183, k, [[108, "ふつうに歩くと 7.2km÷4＝108分", BL], [15, "15分", OL]]) + line(200 + 123 * k, 95, 200 + 123 * k, 240, { color: RED, dash: "6 6", width: 2 }) +
    bold(500, 280, "余分の合計は18分。(い)に12分多く分けると、1周が同じになる", { size: 23 }));
  const [ox, oy, u] = [420, 330, 140];
  const P = (x, y) => [ox + x * u, oy - y * u];
  const route = (pts, c, w = 7) => path(pts.map((p) => P(...p)), c, w);
  const D = [0, 0], A = [-2, -2], B = [1.8, 1.8], C = [-cd, 0], E = [de, 0];
  await save(DIR, "つるかめ04_2人の道.png", 1000, 660,
    poly([P(-2, -2), P(0, -2), P(0, 0), P(-2, 0)], "none", GRAY, 2) + poly([P(0, 0), P(1.8, 0), P(1.8, 1.8), P(0, 1.8)], "none", GRAY, 2) +
    route([C, E], ORANGE, 20) + route([A, [-2, 0], D, [0, 1.8], B], BLUE) + route([A, [0, -2], D, [1.8, 0], B], RED) +
    [[A, "A", -24, 18], [B, "B", 24, -14], [C, "C", 0, -34], [E, "E", 0, 34], [D, "D", -20, 34]].map(([p, s, dx, dy]) => dot(...P(...p)) + bold(P(...p)[0] + dx, P(...p)[1] + dy, s, { size: 28 })).join("") +
    words(150, 190, "弟：CDを通る", { color: BLUE, weight: 700, size: 26 }) + words(150, 224, "（余分は少ない）", { color: BLUE }) + words(450, 470, "こしのさん：DEを通る", { color: RED, weight: 700, size: 26 }) + words(450, 504, "（余分が多い）", { color: RED }));
}

// ───── つるかめ_02：自転車と徒歩（2004 甲陽学院） ─────
{
  const rq = (30 + 4.5 * 15) / 20;
  const pr = rq + 3, pq = rq + pr;
  check("つるかめ02 (1)", pr * 15 + rq * 5 - pr * 4 - rq * 16, 33);
  check("つるかめ02 (2)", pq, 12.75);
  check("つるかめ02 出会い", 15 * 0.5 + rq + (30 - rq * 5) / 15, pq);
  const k = 72;
  await save(DIR, "つるかめ02_1kmの時間.png", 1040, 330,
    bold(60, 60, "P", { size: 28 }) + bold(60 + pr * k, 60, "R", { size: 28 }) + bold(60 + pq * k, 60, "Q", { size: 28 }) +
    words(60, 100, "A君 →", { weight: 700, color: BLUE }) + tape(60, 120, k, [[pr, "自転車 1kmに4分", BL], [rq, "歩き 1kmに16分", RL]]) +
    words(60, 194, "B君 ←", { weight: 700, color: RED }) + tape(60, 212, k, [[pr, "歩き 1kmに15分", RL], [rq, "自転車 1kmに5分", BL]]) +
    bold(60 + (pr / 2) * k, 292, "Bが1kmに11分多い", { color: RED }) + bold(60 + (pr + rq / 2) * k, 292, "Aが1kmに11分多い", { color: BLUE }));
  const D = dia({ x: 130, y: 420, w: 800, h: 350, t: [0, 40], d: [0, pq], xt: [[0, "0分"], [30, "30分"]], yt: [[0, "P"], [pr, "R"], [pq, "Q"]], vs: [[30, 7.5]], pts: [[30, 7.5], [rq * 5, pr]],
    lines: [{ p: [[0, 0], [pr * 4, pr], [40, pr + (40 - pr * 4) / 16]], c: BLUE }, { p: [[0, pq], [rq * 5, pr], [40, pr - (40 - rq * 5) / 15]], c: RED }, { p: [[rq * 5, pr], [35, pq - 7]], c: RED, w: 3, dash: "8 7" }] });
  await save(DIR, "つるかめ02_ダイヤグラム.png", 1040, 480,
    line(130, D.Y(pr), 930, D.Y(pr), { color: GRAY, width: 1.5 }) + D.g + words(D.X(14), D.Y(2.2), "A君（自転車）", { color: BLUE, weight: 700 }) + words(D.X(8), D.Y(11.7), "B君（自転車）", { color: RED, weight: 700 }) + words(D.X(rq * 5) + 6, D.Y(pr) - 28, "ここから歩く", { color: RED, weight: 700 }) + words(D.X(30) + 14, D.Y(4.4), "出会う", { weight: 700 }) + arrow(D.X(30) - 26, D.Y(0), D.X(30) - 26, D.Y(7.5), { color: BLUE, both: true }) + words(D.X(30) - 38, D.Y(2.4), "7.5km", { color: BLUE, weight: 700, anchor: "end" }));
}

// ───── ダイヤグラム_03：2つの信号（2003 桐光学園） ─────
{
  const red = 460 / 4 / 2;
  check("ダイヤ03 (2)", red, 57.5);
  const reach = (t0) => { let t = t0 + 75; if (t % 60 >= 30) t = Math.ceil(t / 60) * 60; t += 225; if (t % 230 >= 172.5) t = Math.ceil(t / 230) * 230; return t + 150; };
  check("ダイヤ03 (3) まにあう", Math.max(...Array.from({ length: 6000 }, (_, i) => i / 10).filter((t) => reach(t) <= 660)), 194.9);
  const D = dia({ x: 120, y: 480, w: 900, h: 400, t: [0, 680], d: [0, 600], xt: [[0, "0"], [120, "120"], [195, "195"], [270, "270"], [460, "460"], [660, "660秒"]], yt: [[0, "家"], [100, "A"], [400, "B"], [600, "学校"]], vs: [[120, 100], [270, 100], [460, 400], [660, 600]],
    lines: [{ p: [[0, 0], [100, 100], [120, 100], [420, 400], [460, 400], [660, 600]], c: BLUE }, { p: [[195, 0], [270, 100], [495, 400], [645, 600]], c: ORANGE, dash: "10 7", w: 4 }] });
  let sig = "";
  for (let t = 30; t < 680; t += 60) sig += line(D.X(t), D.Y(100), D.X(Math.min(680, t + 30)), D.Y(100), { color: RED, width: 11 });
  for (let t = 172.5; t < 680; t += 230) sig += line(D.X(t), D.Y(400), D.X(Math.min(680, t + 57.5)), D.Y(400), { color: RED, width: 11 });
  await save(DIR, "ダイヤ03_ダイヤグラム.png", 1080, 530,
    [100, 400, 600].map((d) => line(120, D.Y(d), 1020, D.Y(d), { color: d === 600 ? GRAY : GREEN, width: d === 600 ? 2 : 4 })).join("") + sig + D.g + words(D.X(175), D.Y(230), "太郎", { color: BLUE, weight: 700, anchor: "end" }) + words(D.X(400), D.Y(230), "次郎（ぎりぎり）", { color: ORANGE, weight: 700 }) + words(140, 30, "太い赤＝信号が赤の時間", { color: RED, weight: 700 }));
  const k = 2;
  await save(DIR, "ダイヤ03_2のBの信号.png", 1060, 230,
    tape(50, 60, k, [[172.5, "青③", NL], [57.5, "赤①", RL], [172.5, "青③", NL], [57.5, "赤①", RL]]) + span(50, 50 + 230 * k, 36, "④", { dy: -18 }) + span(50 + 230 * k, 50 + 460 * k, 36, "④", { dy: -18 }) +
    words(50, 130, "8時", { ...M, size: 21 }) + words(50 + 460 * k, 130, "460秒", { ...M, size: 21 }) + arrow(50 + 420 * k, 160, 50 + 420 * k, 110, { color: BLUE, width: 4 }) + bold(50 + 420 * k - 10, 184, "420秒に着いて、40秒待つ", { color: BLUE, size: 22 }) + bold(300, 184, "④×2＝460秒 → ①＝57.5秒", { size: 24 }));
}

// ───── ダイヤグラム_04：追いこせない道（2007 岡山白陵） ─────
{
  // 時間は9時からの分。C は44km。1・2号車は C に66分
  const cC = (44 / 40) * 60;
  check("ダイヤ04 (1)", cC + (12 / 48) * 60, 81);
  check("ダイヤ04 追いつく所", (54 / 60) * 40, 36);
  check("ダイヤ04 (2) はじめ", 9 + 20 * (60 / 48 - 1), 14);
  check("ダイヤ04 (2) 終わり", 9 + 36 * (60 / 48 - 1), 18);
  const c3 = 30 + 44, one = (c3 - cC) / 2, e = cC + one * 5;
  check("ダイヤ04 (3)", e, 86);
  const E = 44 + (one * 6 * 40) / 60;
  check("ダイヤ04 4号車", (E - 44) / ((e - c3) / 60), 80);
  const band = (D, x1) => `<rect x="${D.X(D.t0 ?? 0)}" y="${D.Y(44)}" width="${x1}" height="${D.Y(20) - D.Y(44)}" fill="#fff3cf"/>`;
  const base = { x: 120, y: 450, w: 860, h: 390, yt: [[0, "A"], [20, "B"], [44, "C"], [56, "D"]] };
  {
    const D = dia({ ...base, t: [0, 90], d: [0, 58], xt: [[0, "9時"], [9, "9分"], [54, "54分"], [66, "66分"], [81, "81分"]], vs: [[54, 36], [66, 44], [81, 56]], pts: [[54, 36], [66, 44], [81, 56]],
      lines: [{ p: [[0, 0], [84, 56]], c: BLUE }, { p: [[9, 0], [54, 36], [66, 44], [81, 56]], c: RED }] });
    await save(DIR, "ダイヤ04_1号車と2号車.png", 1040, 500, band(D, 860) + D.g + words(D.X(24), D.Y(23), "1号車", { color: BLUE, weight: 700, anchor: "end" }) + words(D.X(30), D.Y(11), "2号車", { color: RED, weight: 700 }) + words(D.X(54) - 12, D.Y(39.5), "追いつく", { weight: 700, anchor: "end" }) + words(D.X(2), D.Y(41.5), "黄色＝追いこせない所", { size: 21 }));
  }
  {
    const D = dia({ ...base, t: [0, 66], d: [0, 45], xt: [[0, "9時"], [9, "9分"], [14, "14分"], [18, "18分"], [54, "54分"]], yt: [[0, "A"], [20, "B"], [36, "36km"], [44, "C"]], vs: [[54, 36], [34, 20]], hs: [[54, 36]], pts: [[34, 20], [54, 36]],
      lines: [{ p: [[0, 0], [66, 44]], c: BLUE, w: 3 }, { p: [[9, 0], [54, 36], [66, 44]], c: RED }, { p: [[14, 0], [34, 20]], c: GREEN, dash: "9 7" }, { p: [[18, 0], [54, 36]], c: GREEN, dash: "9 7" }] });
    await save(DIR, "ダイヤ04_3号車の出る時刻.png", 1040, 500, band(D, 860) + poly([[14, 0], [18, 0], [54, 36], [34, 20]].map(([a, b]) => [D.X(a), D.Y(b)]), "#c4e3b5", "none", 0) + D.g + words(D.X(34) - 14, D.Y(20) - 26, "早すぎるとここより前で追いつく", { size: 21, weight: 700, anchor: "end" }) + words(D.X(40), D.Y(14), "3号車はこの間", { color: GREEN, weight: 700 }) + words(D.X(56), D.Y(33.5), "2号車が1号車に", { size: 21, weight: 700 }) + words(D.X(56), D.Y(30.5), "追いつく", { size: 21, weight: 700 }));
  }
  {
    const D = dia({ ...base, h: 360, t: [60, 94], d: [40, 61], yt: [[44, "C"], [56, "D"], [E, "E"]], xt: [[66, "66分"], [74, "74分"], [86, "86分"], [90, "90分"]], vs: [[66, 44], [74, 44], [86, E], [90, E]], pts: [[66, 44], [74, 44], [86, E], [90, E]],
      lines: [{ p: [[60, 40], [66, 44]], c: BLUE }, { p: [[70, 40], [74, 44]], c: GREEN }, { p: [[66, 44], [90, E]], c: BLUE }, { p: [[66, 44], [86, E]], c: RED }, { p: [[74, 44], [90, E]], c: GREEN }, { p: [[74, 44], [86, E]], c: ORANGE }] });
    await save(DIR, "ダイヤ04_CからE.png", 1040, 500, [44, E].map((d) => line(120, D.Y(d), 980, D.Y(d), { color: GRAY, width: 1.5 })).join("") + D.g + [["1号車 ⑥", BLUE], ["2号車 ⑤", RED], ["3号車 ④", GREEN], ["4号車 ③", ORANGE]].map(([n, c], i) => line(150, 130 + i * 34, 190, 130 + i * 34, { color: c, width: 5 }) + words(202, 130 + i * 34, n, { color: c, weight: 700 })).join("") + span(D.X(66), D.X(74), D.Y(41.8), "②＝8分", { color: RED, dy: -20 }));
  }
}

// ───── 旅人算_03：環状の道路（2007 灘） ─────
{
  const cases = [7.2, 4.8, 2.4].map((L) => ({ L, S: 6 % (2 * L), b: (L - 2) / 5 }));
  cases.forEach(({ L, S, b }) => { const d = Math.abs(S - L); check(`旅人算03 L=${L}`, Math.min(d, 2 * L - d), 1.2); check(`旅人算03 B L=${L}`, (0.4 + b) * 15, 3 * L); });
  // ほかにないこと：6km が Q の前後1.2kmになる L のうち、L が2kmより長いもの
  const all = new Set();
  for (let n = 0; n < 9; n++) for (const s of [1.2, -1.2]) { const L = (6 + s) / (2 * n + 1); if (L > 2) all.add(L.toFixed(3)); }
  check("旅人算03 通り", all.size, 3);
  await save(DIR, "旅人算03_1回目と2回目.png", 1040, 370,
    [[260, "1回目：2人で半周（5分）"], [760, "2回目まで：2人で1周（10分）"]].map(([x, s], i) => {
      const r = 120, k1 = 2 / 9.6;
      return circle(x, 180, r, "none", GRAY, 4) + (i ? along(x, 180, r, k1, k1 + 4 / 9.6, BLUE, 8) + along(x, 180, r - 14, k1, k1 - 5.6 / 9.6, RED, 8) + dot(...on(x, 180, r, k1), INK, 9) + bold(...on(x, 180, r + 30, k1), "R") + bold(...on(x, 180, r + 30, k1 + 4 / 9.6), "S") : along(x, 180, r, 0, k1, BLUE, 8) + along(x, 180, r, 0.5, k1, RED, 8) + bold(...on(x, 180, r + 30, k1), "R") + dot(...on(x, 180, r, 0), INK, 9) + bold(...on(x, 180, r + 28, 0), "P") + dot(...on(x, 180, r, 0.5), INK, 9) + bold(...on(x, 180, r - 30, 0.5), "Q")) + bold(x, 346, s);
    }).join("") + bold(510, 60, "A君", { color: BLUE }) + bold(510, 95, "B君", { color: RED }));
  await save(DIR, "旅人算03_3つの場合.png", 1120, 430,
    cases.map(({ L, S }, i) => {
      const [x, r] = [190 + i * 370, 115];
      const t = 6 / (2 * L);
      const pts = Array.from({ length: 121 }, (_, j) => on(x, 190, r - 14 + (t > 1 ? (28 * j) / 120 : 14), (t * j) / 120));
      return circle(x, 190, r, "none", GRAY, 4) + path(pts, BLUE, 6) + dot(...on(x, 190, r, 0), INK, 9) + bold(...on(x, 190, r + 28, 0), "P") + dot(...on(x, 190, r, 0.5), INK, 9) + bold(...on(x, 190, r + 28, 0.5), "Q") + dot(...on(x, 190, r, S / (2 * L)), RED, 10) + bold(...on(x, 190, r + 32, S / (2 * L)), "S", { color: RED }) + bold(x, 190, "A君 6km", { color: BLUE, size: 22 }) + bold(x, 366, `半周 ${L}km`, { size: 24 });
    }).join("") + bold(190, 402, "Qの1.2km手前", { size: 22 }) + bold(560, 402, "Qの1.2km先", { size: 22 }) + bold(930, 402, "1周してQの1.2km手前", { size: 22 }));
}

// ───── 旅人算_05：円周上の3点とグラフ（2006 神戸女学院） ─────
{
  const f = (p, q) => (t) => { const d = ((360 / p - 360 / q) * t) % 360; return Math.min(d, 360 - d); };
  const [ab, ac, bc] = [f(10, 15), f(10, 60), f(15, 60)];
  const eq = Array.from({ length: 600 }, (_, i) => (i + 1) / 20).find((t) => [[ab, ac], [ab, bc], [ac, bc]].some(([p, q]) => Math.abs(p(t) - q(t)) < 1e-6));
  check("旅人算05 (3)", eq, 7.5);
  const zero = Array.from({ length: 50 }, (_, i) => i + 1).filter((t) => [ab, ac, bc].some((g) => g(t) < 1e-6));
  check("旅人算05 (4)", zero.length, 7);
  const [cx, cy, r] = [200, 180, 125];
  const at = (p) => on(cx, cy, r, 7.5 / p);
  await save(DIR, "旅人算05_7.5秒後.png", 1060, 370,
    poly([at(10), at(15), at(60)], "#fff3cf", INK, 3) + circle(cx, cy, r, "none", GRAY, 3) + [[10, "A", RED], [15, "B", BLUE], [60, "C", GREEN]].map(([p, s, c]) => line(cx, cy, ...at(p), { color: c, width: 3, dash: "7 6" }) + dot(...at(p), c, 10) + bold(...on(cx, cy, r + 28, 7.5 / p), s, { color: c, size: 28 })).join("") + dot(cx, cy) + bold(cx, 20, "P", { size: 22 }) + bold(cx - 38, cy + 38, "90°", { size: 21 }) + bold(cx + 82, cy + 30, "135°", { size: 21 }) + bold(cx - 34, cy - 78, "135°", { size: 21 }) +
    words(430, 60, "7.5秒で回った分", { weight: 700, size: 26 }) + words(430, 110, "A：7.5÷10＝0.75周", { color: RED, weight: 700 }) + words(430, 150, "B：7.5÷15＝0.5周", { color: BLUE, weight: 700 }) + words(430, 190, "C：7.5÷60＝0.125周", { color: GREEN, weight: 700 }) + words(430, 250, "角AOC＝角BOC＝135°", { weight: 700 }) + words(430, 290, "だから、AC＝BC の二等辺三角形", { weight: 700 }));
  const X = (t) => 250 + t * 15;
  await save(DIR, "旅人算05_重なる時刻.png", 1060, 250,
    [["AとB", [30], RED, "30秒ごと"], ["AとC", [12, 24, 36, 48], BLUE, "12秒ごと"], ["BとC", [20, 40], GREEN, "20秒ごと"]].map(([s, ts, c, u], i) => words(40, 50 + i * 60, s, { weight: 700, color: c }) + line(X(0), 50 + i * 60, X(50), 50 + i * 60, { color: GRAY }) + ts.map((t) => dot(X(t), 50 + i * 60, c, 9) + bold(X(t), 26 + i * 60, `${t}秒`, { size: 20, color: c })).join("") + words(110, 50 + i * 60, u, { size: 21 })).join("") + bold(530, 226, "1＋4＋2＝7回（同じ時刻のものはない）"));
}

// ───── ダイヤグラム_01：リレー競走（2005 智辯学園和歌山） ─────
{
  // 1周を1200m とおくと A は毎秒20m。リード＝B−A（m）
  const race = (order, late) => {
    let [t, lead, pts] = [late, -20 * late, [[0, 0], [late, -20 * late]]];
    for (const who of order) {
      let left = 1200;
      while (left > 1e-6) {
        const sp = who === "一" ? 24 : who === "二" ? (lead > -1e-6 ? 20 : 1200 / 72) : lead > 1e-6 ? 15 : 1200 / 66;
        let dt = left / sp;
        const cross = (sp - 20) * lead < 0 ? Math.abs(lead / (sp - 20)) : Infinity;
        if (cross > 1e-6 && cross < dt) dt = cross;
        t += dt; left -= sp * dt; lead += (sp - 20) * dt; if (Math.abs(lead) < 1e-6) lead = 0;
        pts.push([t, lead]);
      }
    }
    return { t, pts };
  };
  const [r1, r2] = [race("二一三", 0), race("三一二", 3)];
  check("ダイヤ01 (1)", r1.t, 183);
  check("ダイヤ01 (2)", r2.t, 179);
  check("ダイヤ01 (2) ほか", ["一二三", "一三二", "二一三", "二三一", "三二一"].filter((o) => race(o, 3).t <= 180).length, 0);
  const G = async (name, pts, d, xt, yt, notes) => {
    const D = dia({ x: 150, y: 400, w: 820, h: 330, t: [0, 190], d, axis: false, xt, yt, vs: pts.slice(1).map(([t, l]) => [t, l]), pts, lines: [{ p: [[0, 0], [190, 0]], c: INK, w: 3 }, { p: pts, c: RED }] });
    await save(DIR, name, 1080, 450, title(150, 28, "Bのリード（1周を1200mとおく。0より上＝Bが前）", { size: 23 }) + D.g + notes.map(([t, l, s, o]) => bold(D.X(t), D.Y(l), s, { size: 22, color: BLUE, ...o })).join(""));
  };
  const cut = r1.pts.filter(([t]) => t <= 150.001);
  await G("ダイヤ01_1のリード.png", [...cut, [180, -30 * (20 - 1200 / 66)]], [-90, 220], [[0, "0秒"], [60, "60秒"], [110, "110秒"], [150, "150秒"], [180, "180秒"]], [[0, "0"], [200, "200m"]], [[30, 22, "二郎"], [74, 120, "一郎"], [146, 120, "三郎"], [172, 28, "Aがゴール"]]);
  await G("ダイヤ01_2のリード.png", r2.pts, [-200, 60], [[0, "0秒"], [69, "69秒"], [114, "114秒"], [119, " "], [179, "179秒"]], [[0, "0"], [20, "20m"], [-60, "−60m"], [-180, "−180m"]], [[30, -145, "三郎（追う）"], [104, -110, "一郎"], [150, 38, "二郎（リードのまま）"]]);
}

// ───── 旅人算_04：渋滞の列（2004 開智） ─────
{
  const [fast, slow] = [25, 5];
  const t = (100 - 30) / (fast - slow);
  check("旅人算04 のび", 100 - fast * t, 12.5);
  check("旅人算04 解消", 30 - slow * t, 12.5);
  check("旅人算04 (1)", (2400 / 12.5) * t, 672);
  check("旅人算04 (2)", (6000 / 12.5) * t, 1680);
  const car = (x, y, c, s) => `<rect x="${x - 26}" y="${y - 15}" width="52" height="30" rx="9" fill="${c}"/>` + bold(x, y, s, { size: 20, color: "#fff" });
  const k = 6.4, X0 = 860;
  const fig = async (name, p, dq, texts) => {
    const row = (y, a, b) => line(80, y + 22, 1030, y + 22, { color: GRAY, width: 2 }) + car(X0 + a * k, y, BLUE, "前") + car(X0 + b * k, y, RED, "後");
    await save(DIR, name, 1080, 360,
      line(X0, 40, X0, 284, { color: GREEN, width: 2, dash: "7 6" }) + bold(X0, 22, p, { color: GREEN, size: 26 }) + words(20, 60, "0秒", { weight: 700 }) + words(20, 220, "3.5秒後", { weight: 700 }) +
      row(80, 0, -dq[0]) + row(240, dq[1], -12.5) + span(X0 - dq[0] * k, X0, 126, `${dq[0]}m`, { dy: 24 }) + span(X0 - 12.5 * k, X0 + dq[1] * k, 286, `${dq[2]}m`, { dy: 24 }) + arrow(X0, 330, X0 - 12.5 * k, 330, { color: ORANGE, width: 5 }) + words(X0 - 12.5 * k - 14, 330, texts, { color: ORANGE, weight: 700, anchor: "end" }));
  };
  await fig("旅人算04_のびる.png", "B地点", [100, slow * t, 30], "渋滞の終わりが12.5m後ろへ");
  await fig("旅人算04_とける.png", "A地点", [30, 23, 100], "渋滞の先頭が12.5m後ろへ");
}

// ───── 流水算_01：水路を回る2そうのボート（2003 桐朋） ─────
{
  const f = 2 - 1 / 4;
  check("流水01 (1)", 2 / f, 8 / 7);
  const step = 11 + (1 + f) * 12;
  check("流水01 (2)", step % 12, 8);
  check("流水01 (3)", (step * 3) / 12, 11);
  const W = 74;
  await save(DIR, "流水01_1回目の出会い.png", 1060, 290,
    title(60, 28, "水路をPで切ってのばす（1周＝⑫）") + rect(80, 110, 12 * W, 34, "#d6e9fb") + Array.from({ length: 11 }, (_, i) => line(80 + (i + 1) * W, 110, 80 + (i + 1) * W, 144, { color: GRAY, width: 1.5 })).join("") + bold(80, 90, "P") + bold(80 + 12 * W, 90, "P") + bold(80 + 11 * W, 90, "Q", { color: ORANGE }) + bold(500, 127, "流れ →", { size: 20, color: BLUE }) +
    span(80, 80 + 11 * W, 176, "Aが進んだ ⑪", { color: BLUE, dy: 26 }) + arrow(80 + 12 * W, 176, 80 + 11 * W + 4, 176, { color: RED, width: 5 }) + bold(80 + 11.5 * W, 202, "B ①", { color: RED }) + bold(530, 260, "同じ時間に A⑪・B① → 合わせて⑫を、1と2の速さで近づく", { size: 23 }));
  const ring = (x, list, s) => circle(x, 170, 100, "none", "#a9cdf0", 24) + Array.from({ length: 12 }, (_, i) => line(...on(x, 170, 88, i / 12), ...on(x, 170, 112, i / 12), { color: INK, width: 1.5 })).join("") + bold(...on(x, 170, 134, 0), "P") + list.map(([p, c, n]) => dot(...on(x, 170, 100, p / 12), c, 13) + bold(...on(x, 170, 52, p / 12), n, { size: 22, color: c })).join("") + bold(x, 336, s, { size: 22 });
  await save(DIR, "流水01_出会う場所.png", 1080, 370,
    ring(190, [[11, RED, "1回目"], [8, BLUE, "2回目"]], "1セットで44＝3周と⑧") + ring(540, [[7, RED, "3回目"], [4, BLUE, "4回目"]], "2セットで④") + ring(890, [[3, RED, "5回目"], [0, BLUE, "6回目"]], "3セットでPにもどる"));
}

// ───── つるかめ_01：おそくなっていくジョギング（2005 甲陽学院） ─────
{
  const avg = 120 / 11;
  const left = (11 - avg) / (avg - 9);
  check("つるかめ01 残り時間", left, 1 / 21);
  check("つるかめ01 答え", 11 + 9 * left, 11 + 3 / 7);
  const [L, k] = [11 + 3 / 7, 780];
  check("つるかめ01 太郎", L / 2 / 12 + L / 2 / 10, 1 + left);
  await save(DIR, "つるかめ01_太郎の平均.png", 1040, 260,
    title(60, 30, "太郎君：半分ずつを60kmとおくと") + rect(60, 90, 450, 50, BL) + rect(510, 90, 450, 50, OL) + bold(285, 115, "60km を時速12km") + bold(735, 115, "60km を時速10km") + bold(285, 68, "5時間", { color: RED }) + bold(735, 68, "6時間", { color: RED }) + span(60, 960, 172, "120kmを11時間 → 平均は時速 120/11km", { dy: 28 }));
  const Y = (v) => 330 - v * 20;
  await save(DIR, "つるかめ01_次郎の面積図.png", 1040, 410,
    title(60, 26, "次郎君の速さのグラフ（面積＝道のり）") + [[12, 0, 1 / 3, BL, "4km"], [11, 1 / 3, 2 / 3, YL, "3と2/3km"], [10, 2 / 3, 1, NL, "3と1/3km"], [9, 1, 1 + left, OL, ""]].map(([v, a, b, c, s]) => rect(100 + a * k, Y(v), (b - a) * k, v * 20, c) + (v > 9 ? bold(100 + ((a + b) / 2) * k, 270, `時速${v}km`, { size: 21 }) : words(100 + b * k + 10, 230, "時速9km", { size: 21, weight: 700 })) + bold(100 + ((a + b) / 2) * k, 230, s, { size: 22 })).join("") +
    line(100, Y(avg), 100 + (1 + left) * k, Y(avg), { color: RED, dash: "8 6" }) + words(112, Y(avg) + 20, "太郎君の平均", { color: RED, weight: 700, size: 21 }) + span(100, 100 + k, 352, "1時間で 4＋3と2/3＋3と1/3＝11km", { dy: 26 }));
}

// ───── 比_02：うさぎとかめ（2003 渋谷教育学園渋谷・3次） ─────
{
  const D1 = (210 / 0.14) * 2;
  check("比02 (1)", D1, 3000);
  const run2 = (24 / 2) * 107;
  const v2 = (D1 + 210) / (run2 / 60), run1 = run2 / 60 - 0.4;
  check("比02 (2)", v2, 150);
  check("比02 (3)", run1, 21);
  check("比02 うさぎ1回目", D1 / run1, v2 / 1.05);
  check("比02 かめ2回目", (D1 / (run1 * 2)) * run1 + (D1 / (run1 * 2)) * 1.2 * run1 * 0.95, D1 + 210);
  const k = 380;
  await save(DIR, "比02_かめの時間.png", 1040, 430,
    title(60, 28, "かめが走った時間（うさぎが1度目に走った時間＝①）") +
    words(60, 74, "1度目", { weight: 700 }) + tape(160, 52, k, [[1, "①", GL], [1, "①", GL]]) +
    words(60, 164, "2度目", { weight: 700 }) + tape(160, 142, k, [[1, "ふつうの速さで 1", GL], [0.95, "20%速く 0.95", OL]]) +
    words(60, 284, "ずっとふつう", { weight: 700, size: 20 }).replace('x="60"', 'x="30"') + tape(160, 262, k, [[1, "1", GL], [1.14, "0.95×1.2＝1.14", YL]]) + line(160 + 2 * k, 40, 160 + 2 * k, 330, { color: RED, dash: "6 6", width: 2 }) + arrow(160 + 1.5 * k, 194, 160 + 1.5 * k, 254, { color: ORANGE }) + words(160 + 1.5 * k + 16, 224, "同じ道のり", { size: 21, color: ORANGE, weight: 700 }) +
    words(160 + 2 * k + 8, 352, "0.14", { color: RED, weight: 700 }) + bold(520, 400, "のびた210mが 0.14 にあたる → 1度目の道のりは 2 にあたる"));
  await save(DIR, "比02_うさぎの時間.png", 1040, 340,
    title(60, 28, "2度目の時間をくらべる") + words(60, 84, "かめ", { weight: 700 }) + tape(160, 62, 380, [[1.95, "1.95", GL]]) + words(60, 174, "うさぎ", { weight: 700 }) + tape(160, 152, 380, [[1, "走る ①", BL], [0.06, "", RL], [0.95, "休む 0.95", YL]]) + bold(160 + 1.03 * 380, 226, "24秒", { color: RED }) + line(160 + 1.95 * 380, 50, 160 + 1.95 * 380, 210, { color: RED, width: 2, dash: "6 6" }) + bold(520, 290, "24秒おそいのは、走る時間が24秒のびたから"));
}


console.log(`${count}枚`);
