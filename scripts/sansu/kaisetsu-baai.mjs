// 場合の数の解説の図（自作）を、算数マスターの 08_場合の数/図/ に書き出す。図の数は全部数えて答えと照らす。
// 使い方：node scripts/sansu/kaisetsu-baai.mjs [ファイル名の一部] → npm run sansu
import { check, count, save, table } from "./mitorizu-tools.mjs";
import { BL, BLUE, GL, GRAY, GREEN, INK, M, NL, OL, ORANGE, RED, RL, YL, arrow, bold, circle, dot, line, node, on, path, poly, rect, span, tape, title, words } from "./kaisetsu-tools.mjs";

const DIR = "08_場合の数";
const YELLOW = "#fff3cf";
// 点を [x, y] で受け取る線と丸
const seg = (a, b, color = INK, width = 3, dash) => line(...a, ...b, { color, width, dash });
const disc = ([x, y], r, fill, stroke, width) => circle(x, y, r, fill, stroke, width);
const maru = (n) => "①②③④⑤⑥⑦⑧⑨⑩"[n - 1];
/** 条件に合うものを全部数える：0〜n-1 を k 個ならべた一覧 */
const tuples = (n, k) => Array.from({ length: n ** k }, (_, v) => Array.from({ length: k }, (_, i) => Math.floor(v / n ** (k - 1 - i)) % n));
const perms = (v, n = v.length) => (n ? v.flatMap((a) => perms(v.filter((b) => b !== a), n - 1).map((r) => [a, ...r])) : [[]]);

// ───── 渋渋 2014 大問4：5つの部分のぬり分け ─────
{
  // となり合う組。①〜⑤を 0〜4 で表す
  const near = [[0, 1], [1, 2], [2, 3], [1, 4], [2, 4]];
  const all = (n) => Array.from({ length: n ** 5 }, (_, k) => [0, 1, 2, 3, 4].map((i) => Math.floor(k / n ** i) % n)).filter((c) => near.every(([a, b]) => c[a] !== c[b]));
  const used = (c) => new Set(c).size;
  check("SS2014-4 (1)", all(3).filter((c) => used(c) === 3).length, 24);
  check("SS2014-4 全部", all(4).length, 216);
  check("SS2014-4 3色だけ", all(4).filter((c) => used(c) === 3).length, 96);
  check("SS2014-4 2色以下", all(4).filter((c) => used(c) < 3).length, 0);
  check("SS2014-4 (2)", all(4).filter((c) => used(c) === 4).length, 120);
  check("SS2014-4 (3)", all(5).length, 960);

  // 問題の図と同じ形。c＝①〜⑤の色、s＝①〜⑤に書く字
  const map = (x, y, k, c, s = [1, 2, 3, 4, 5].map(maru), size = 24) =>
    [0, 1, 2, 3].map((i) => rect(x + i * 116 * k, y + 45 * k, 116 * k, 250 * k, c[i])).join("") +
    rect(x + 186 * k, y, 92 * k, 193 * k, c[4]) +
    [[58, 180], [151, 230], [313, 230], [406, 180], [232, 97]].map(([a, b], i) => words(x + a * k, y + b * k, s[i], { size, weight: 700, ...M })).join("");

  // となりの関係
  const P = [[600, 260], [740, 260], [940, 260], [1080, 260], [840, 100]];
  await save(DIR, "SS2014-4_となりの関係.png", 1140, 400,
    title(272, 32, "たがいにとなり合う3つに色", M) + map(40, 70, 1, ["#fff", "#fbdc9a", "#fbdc9a", "#fff", "#fbdc9a"]) +
    title(840, 32, "となりどうしを線で結ぶ", M) +
    `<polygon points="${[1, 2, 4].map((i) => P[i].join(",")).join(" ")}" fill="#fff3cf"/>` +
    near.map(([a, b]) => seg(P[a], P[b], INK, 4)).join("") +
    P.map((p, i) => disc(p, 32, [1, 2, 4].includes(i) ? "#fbdc9a" : "#fff") + words(...p, maru(i + 1), { size: 30, weight: 700, ...M })).join("") +
    words(840, 325, "3つとも別の色", { color: RED, weight: 700, ...M }) + words(600, 325, "②だけ", M) + words(600, 355, "とちがう", M) + words(1080, 325, "③だけ", M) + words(1080, 355, "とちがう", M));

  // (1) ②③⑤を決めたときの4通り
  const C = { 赤: "#f5a9a0", 青: "#a9cdf5", 緑: "#a8dcb0" };
  const list = [];
  for (const a of "赤青緑") for (const d of "赤青緑") if (a !== "赤" && d !== "青") list.push([a, "赤", "青", d, "緑"]);
  check("SS2014-4 4通り", list.length, 4);
  await save(DIR, "SS2014-4_4通り.png", 1140, 290,
    title(570, 30, "②赤・③青・⑤緑 と決めたとき。①は2色、④も2色から選べる", M) +
    list.map((c, n) => map(30 + n * 280, 80, 0.52, c.map((k) => C[k]), c, 22) + words(30 + n * 280 + 121, 258, `①${c[0]}・④${c[3]}`, M)).join(""));

  // (2) 216通りの中身
  const w = 1000 / 216;
  const names = ["赤・青・緑", "赤・青・黄", "赤・緑・黄", "青・緑・黄"];
  await save(DIR, "SS2014-4_216の中身.png", 1100, 300,
    title(550, 32, "4色から使ってよいとしたときの 216通り", M) +
    rect(50, 90, 120 * w, 110, "#fbdc9a") + words(50 + 60 * w, 130, "4色すべて使う", { weight: 700, ...M }) + words(50 + 60 * w, 168, "120通り", { size: 28, weight: 700, color: RED, ...M }) +
    names.map((s, i) => rect(50 + (120 + 24 * i) * w, 90, 24 * w, 110, "#e8eef5") + words(50 + (132 + 24 * i) * w, 130, s, { size: 19, ...M }) + words(50 + (132 + 24 * i) * w, 168, "24通り", { size: 22, weight: 700, ...M })).join("") +
    seg([50 + 120 * w, 222], [1050, 222], BLUE, 4) + words(50 + 168 * w, 252, "3色だけ：24通り×4＝96通り", { color: BLUE, weight: 700, ...M }));
}

// ───── 渋幕 2018 大問2：1倍・2倍・4倍して足す得点 ─────
{
  const score = ([a, b, c]) => a + b * 2 + c * 4;
  const A = score([2, 6, 3]);
  check("SB2018-1 A君", A, 26);
  const rows = perms([1, 4, 5], 3).sort((p, q) => q[2] - p[2] || q[1] - p[1]);
  check("SB2018-1 (1)", rows.filter((r) => score(r) > A).length, 2);

  // (1) 樹形図：影響の大きい3回目から決める
  let g = title(110, 34, "3回目 Z", M) + title(330, 34, "2回目 Y", M) + title(550, 34, "1回目 X", M) + title(800, 34, "得点", M) + title(1030, 34, "A君は26点", M) +
    words(110, 68, "（4倍）", { size: 20, ...M }) + words(330, 68, "（2倍）", { size: 20, ...M }) + words(550, 68, "（1倍）", { size: 20, ...M });
  rows.forEach((r, i) => {
    const y = 120 + i * 62;
    const s = score(r);
    const zy = 151 + Math.floor(i / 2) * 124;
    const win = s > A;
    if (win) g += `<rect x="640" y="${y - 27}" width="500" height="54" rx="8" fill="#fff3cf"/>`;
    g += seg([136, zy], [304, y], GRAY) + seg([356, y], [524, y], GRAY);
    if (i % 2 === 0) g += disc([110, zy], 26, "#fbdc9a") + words(110, zy, r[2], { size: 28, weight: 700, ...M });
    g += disc([330, y], 24, "#fff") + words(330, y, r[1], { size: 26, ...M }) + disc([550, y], 24, "#fff") + words(550, y, r[0], { size: 26, ...M });
    g += words(800, y, `${r[0]}＋${r[1] * 2}＋${r[2] * 4}＝${s}点`, { size: 24, weight: win ? 700 : 400, ...M });
    g += words(1030, y, win ? "〇 勝ち" : s === A ? "引き分け" : "負け", { weight: win ? 700 : 400, color: win ? RED : INK, ...M });
  });
  await save(DIR, "SB2018-1_6通りの得点.png", 1160, 480, g);

  // (2) 1回目（奇数）と3回目で場合分けした表。中身は2回目のカード
  let ok = 0;
  const cell = (p, z) => {
    const y = (29 - p - z * 4) / 2;
    if (z === p) return "使った";
    if (y < 1 || y > 6) return `${y} ×`;
    if (y === p || y === z) return `${y} ×同じ`;
    ok++;
    return `@${y} 〇`;
  };
  const body = [1, 3, 5].map((p) => {
    const before = ok;
    const cells = [1, 2, 3, 4, 5, 6].map((z) => cell(p, z));
    return [p, (29 - p) / 2, ...cells, `@${ok - before}通り`];
  });
  check("SB2018-1 (2)", ok, 6);
  check("SB2018-1 (2) 全部数える", perms([1, 2, 3, 4, 5, 6], 3).filter((r) => score(r) === 29).length, 6);
  await save(DIR, "SB2018-1_29点の表.png", 1160, 380,
    title(30, 34, "中の数＝2回目のカード（「2回目＋3回目×2」から 3回目×2 をひいた数）") +
    table(30, 70, [110, 190, 112, 112, 112, 112, 112, 112, 118], [["1回目", "2回目＋3回目×2", 1, 2, 3, 4, 5, 6, "合計"].map((v, i) => (i > 1 && i < 8 ? `3回目${v}` : v)), ...body], { rowH: 62, size: 21 }) +
    words(30, 348, "×：7以上や0のカードはない　×同じ：1回目か3回目と同じカード", { size: 22 }));
}

// ───── 筑駒 2013 大問3：円周の点を交わらない線で結ぶ ─────
{
  // 点 list を交わらない線で結ぶ結び方の一覧
  const ways = (list) => (list.length ? list.slice(1).flatMap((q, i) => (i % 2 ? [] : ways(list.slice(1, i + 1)).flatMap((a) => ways(list.slice(i + 2)).map((b) => [[list[0], q], ...a, ...b])))) : [[]]);
  const N = (n) => ways(Array.from({ length: n }, (_, i) => i + 1)).length;
  [[2, 1], [4, 2], [6, 5], [8, 14], [10, 42]].forEach(([n, v]) => check(`TK2013-3 ${n}個`, N(n), v));
  const at = (o, r, n, k) => { const a = ((k - 1) / n) * 2 * Math.PI; return [+(o[0] + r * Math.sin(a)).toFixed(1), +(o[1] - r * Math.cos(a)).toFixed(1)]; };
  const ring = (o, r, n, chords, { mark = [], size = 24 } = {}) =>
    disc(o, r, "#fff", GRAY, 2) + chords.map(([a, b, color = INK, w = 4]) => seg(at(o, r, n, a), at(o, r, n, b), color, w)).join("") +
    Array.from({ length: n }, (_, i) => disc(at(o, r, n, i + 1), 6, mark.includes(i + 1) ? RED : INK, "none") + words(...at(o, r + 24, n, i + 1), maru(i + 1), { size, ...M, color: mark.includes(i + 1) ? RED : INK })).join("");

  // ①の相手は偶数の番号だけ
  await save(DIR, "TK2013-3_相手は偶数.png", 1100, 360,
    ring([190, 165], 105, 6, [[1, 3, ORANGE, 6]], { mark: [2] }) + words(190, 325, "①と③：②の相手がいない", { color: RED, weight: 700, ...M }) +
    ring([550, 165], 105, 6, [[1, 4, ORANGE, 6]]) + words(550, 325, "①と④：2個と2個 〇", { weight: 700, ...M }) +
    ring([910, 165], 105, 6, [[1, 5, ORANGE, 6]], { mark: [6] }) + words(910, 325, "①と⑤：⑥の相手がいない", { color: RED, weight: 700, ...M }));

  // (1) 6個の5通り
  const six = ways([1, 2, 3, 4, 5, 6]);
  await save(DIR, "TK2013-3_6個の5通り.png", 1180, 340,
    [["①と②", 0, 2], ["①と④", 2, 1], ["①と⑥", 3, 2]].map(([s, i, n]) => {
      const [x0, x1] = [10 + i * 234, 10 + (i + n) * 234 - 10];
      return `<rect x="${x0}" y="10" width="${x1 - x0}" height="320" rx="12" fill="#f3f6fa"/>` + title((x0 + x1) / 2, 40, `${s}：${n}通り`, M);
    }).join("") + six.map((w, i) => ring([122 + i * 234, 195], 78, 6, w.map(([a, b]) => (a === 1 ? [a, b, ORANGE, 6] : [a, b])))).join(""));

  // (2)(3) ①の線で左右に分ける
  const split = (n, y) => {
    let sum = 0;
    let g = "";
    const w = 1180 / (n / 2);
    for (let q = 2; q <= n; q += 2) {
      const [r, l] = [q - 2, n - q];
      const o = [w * (q / 2 - 0.5), y + 130];
      const [cr, cl] = [r ? N(r) : 1, l ? N(l) : 1];
      sum += cr * cl;
      // 線の右がわ（②から相手の手前まで）を黄色、左がわを青でぬる
      const side = (from, to, fill) => `<polygon points="${Array.from({ length: 41 }, (_, i) => at(o, 82, n, from + ((to - from) * i) / 40).join(",")).join(" ")}" fill="${fill}"/>`;
      // 個数の字は、せまい方は円のふちの近く、広い方はまん中の近くに書く
      const far = (m) => (r === l ? 40 : m === Math.max(r, l) ? 28 : n === 10 ? 64 : 57);
      const spot = (from, to, m) => (m ? words(...at(o, far(m), n, (from + to) / 2), `${m}個`, { size: far(m) === 64 ? 17 : 21, weight: 700, ...M }) : "");
      g += disc(o, 82, "#fff", GRAY, 2) + (r ? side(1, q, "#fbe6b5") : "") + (l ? side(q, n + 1, "#d3e6fa") : "") + ring(o, 82, n, [[1, q, ORANGE, 6]], { size: 20 }).replace(/<circle[^>]*fill="#fff"[^>]*\/>/, "") + spot(1, q, r) + spot(q, n + 1, l);
      g += title(o[0], y + 268, `①と${maru(q)}`, { size: 23, ...M }) + words(o[0], y + 300, r && l ? `${cr}×${cl}＝${cr * cl}通り` : `${cr * cl}通り`, { weight: 700, color: RED, ...M });
    }
    check(`TK2013-3 ${n}個の合計`, sum, N(n));
    return g;
  };
  await save(DIR, "TK2013-3_8個を分ける.png", 1180, 330, split(8, 0));
  await save(DIR, "TK2013-3_10個を分ける.png", 1180, 330, split(10, 0));
}

// ───── 渋渋 2025 大問1(4)：2つの部屋に分ける ─────
{
  let n = 0;
  for (let m = 0; m < 2048; m++) if (m.toString(2).replace(/0/g, "").length === 5 && [0, 7].includes(m & 7)) n++;
  check("SS2025-1", n, 84);
  const room = (x, y, name, k, on) => rect(x, y, k * 62 + 16, 78, on ? YELLOW : "#fff") + words(x, y - 20, name, { size: 21, weight: 700 }) + Array.from({ length: k }, (_, i) => node(x + 39 + i * 62, y + 39, on && i < 3 ? "ABC"[i] : on ? "？" : "", { r: 25, fill: on && i < 3 ? YL : "#fff", color: i < 3 ? INK : RED })).join("");
  await save(DIR, "SS2025-1_2つの場合.png", 1040, 370,
    title(30, 28, "場合1：ABCが5人部屋") + room(30, 82, "5人部屋", 5, 1) + room(400, 82, "6人部屋", 6, 0) + words(810, 110, "8人から2人", { color: RED, weight: 700 }) + words(810, 142, "28通り", { size: 28, weight: 700 }) +
    title(30, 218, "場合2：ABCが6人部屋") + room(30, 272, "5人部屋", 5, 0) + room(400, 272, "6人部屋", 6, 1) + words(810, 300, "8人から3人", { color: RED, weight: 700 }) + words(810, 332, "56通り", { size: 28, weight: 700 }));
}

// ───── 渋渋 2012 大問1(2)(3) ─────
{
  const l = []; for (let a = 0; a <= 12; a++) if ((1000 - 80 * a) % 30 === 0) l.push([a, (1000 - 80 * a) / 30]);
  check("SS2012-1 (2)", l.length, 4);
  const best = perms([1, 2, 3, 4, 5]).map((p) => [p[0] * 100 + p[1] * 10 + p[2], p[3] * 10 + p[4]]).sort((p, q) => q[0] * q[1] - p[0] * p[1]);
  check("SS2012-1 (3)", best[0][0] * best[0][1], 22412);
  await save(DIR, "SS2012-1_切手の入れかえ.png", 1040, 230,
    l.map(([a, b], i) => rect(40 + i * 260, 70, 180, 100, i ? "#fff" : YL) + bold(130 + i * 260, 100, `80円 ${a}枚`) + bold(130 + i * 260, 140, `30円 ${b}枚`) + (i ? arrow(228 + (i - 1) * 260, 120, 292 + (i - 1) * 260, 120, { color: RED }) : "")).join("") + bold(520, 30, "→ 1回ごとに、80円を3枚ふやして、30円を8枚へらす（どちらも240円）", { color: RED, size: 23 }) + bold(130, 200, "はじめの1つ", { size: 21 }));
  await save(DIR, "SS2012-1_積の比べ方.png", 1040, 330,
    title(30, 30, "大きい位から決める") + [[60, "5か4"], [160, "3か2"], [260, "1"]].map(([x, s]) => rect(x, 70, 90, 80, YL) + bold(x + 45, 110, s, { size: 23 })).join("") + bold(400, 110, "×", { size: 34 }) + [[450, "5か4"], [550, "3か2"]].map(([x, s]) => rect(x, 70, 90, 80, YL) + bold(x + 45, 110, s, { size: 23 })).join("") +
    table(60, 190, [230, 230, 230, 230], [["431×52", "521×43", "421×53", "531×42"], ["@22412", 521 * 43, 421 * 53, 531 * 42]], { size: 24 }));
}

// ───── 渋渋 2020 大問1(4)：さいころの積 ─────
{
  let n = 0; const ok = {};
  for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) for (let c = 1; c < 7; c++) if (a * b % 4 === 0 && b * c % 9 === 0) { n++; (ok[b] ??= [new Set(), new Set()])[0].add(a); ok[b][1].add(c); }
  check("SS2020-1", n, 8);
  await save(DIR, "SS2020-1_Bから決める.png", 1040, 330,
    title(200, 30, "A（A×Bが4の倍数）", M) + title(520, 30, "B", M) + title(830, 30, "C（B×Cが9の倍数）", M) +
    [[3, 100], [6, 230]].map(([b, y]) => { const [as, cs] = ok[b].map((s) => [...s]); return node(520, y, b, { r: 34, fill: YL, size: 30 }) + as.map((a, i) => { const yy = y + (i - (as.length - 1) / 2) * 44; return line(486, y, 246, yy, { color: GRAY }) + node(224, yy, a, { r: 20, size: 22 }); }).join("") + cs.map((c, i) => { const yy = y + (i - 0.5) * 54; return line(554, y, 788, yy, { color: GRAY }) + node(810, yy, c, { r: 22, size: 22 }); }).join("") + bold(70, y, `${as.length}通り`, { color: RED }) + bold(950, y, "2通り", { color: RED }); }).join("") + bold(520, 306, "1×2＋3×2＝8通り", { size: 26 }));
}

// ───── 渋渋 2014 大問1(4)・2016 大問1(6)：何番目の数 ─────
{
  const fig = async (name, n, base, len, back, want, note) => {
    const w = Array.from({ length: len }, (_, i) => base ** (len - 1 - i));
    let r = n; const d = [], rest = [];
    for (const v of w) { d.push(Math.floor(r / v)); r %= v; rest.push(r); }
    check(name, Number(d.map((v) => back[v]).join("")), want);
    const same = back.join("") === "01234";
    const rows = [["1個の重み", ...w], ["何個とれるか", ...d.map((v) => `@${v}`)], ["あまり", ...rest]];
    if (!same) rows.push(["もとの数字", ...d.map((v) => `@${back[v]}`)]);
    await save(DIR, name, 1040, 60 + rows.length * 56 + 60, title(40, 30, `${n} を大きい重みから順にとっていく`) + table(40, 60, [190, ...Array(len).fill(Math.floor(780 / len))], rows, { size: 24 }) + words(40, 90 + rows.length * 56, note, { size: 22 }));
  };
  await fig("SS2014-1_位の重み.png", 2013, 5, 5, [0, 1, 2, 3, 4], 31023, "1つ上の位に進むたびに、重みは5倍");
  await fig("SS2016-1_位の重み.png", 2015, 4, 6, [2, 3, 5, 7], 377377, "0→2、1→3、2→5、3→7 にもどす");
}

// ───── 渋渋 2017 大問1(4)(6) ─────
{
  const P = perms([..."ABCDEFGH"]).filter((p) => { const [a, c, f] = ["A", "C", "F"].map((k) => p.indexOf(k)); return Math.abs(a - f) === 1 && Math.abs(c - f) === 1 && ![a, c].some((v) => v === 0 || v === 7); });
  check("SS2017-1 (4)", P.length, 960);
  const T = perms([0, 1, 2, 3, 4, 5], 3).filter((p) => p[0] && (p[0] * 100 + p[1] * 10 + p[2]) % 15 === 0).map((p) => p.join(""));
  check("SS2017-1 (6)", T.length, 14);
  await save(DIR, "SS2017-1_かたまりの場所.png", 1000, 420,
    Array.from({ length: 6 }, (_, i) => { const y = 40 + i * 58; let x = 60, g = ""; for (let j = 0; j < 6; j++) { const w = j === i ? 180 : 60; g += rect(x, y, w, 42, j === i ? OL : "#fff") + bold(x + w / 2, y + 21, j === i ? "A F C" : "○", { size: 22 }); x += w + 8; } const ng = i === 0 || i === 5; return g + words(620, y + 21, ng ? "× A か C がはしに来る" : "〇", { weight: 700, color: ng ? RED : GREEN }); }).join("") + words(60, 398, "○は残りの5文字（B・D・E・G・H）", { size: 21 }));
  const by = (e) => T.filter((t) => t.endsWith(e)).sort();
  await save(DIR, "SS2017-1_15の倍数.png", 1040, 210,
    table(40, 20, [160, 640, 160], [["一の位", "できる数", "個数"], ["0", by("0").join("・"), `@${by("0").length}個`], ["5", by("5").join("・"), `@${by("5").length}個`]], { size: 24 }));
}

// ───── 渋渋 2011 大問1(4)：サイレンの信号 ─────
{
  const f = (n) => (n < 1 ? [] : [...(n === 1 ? [[1]] : []), ...(n === 2 ? [[2]] : []), ...f(n - 2).map((r) => [1, ...r]), ...f(n - 3).map((r) => [2, ...r])]);
  check("SS2011-1", f(9).length, 7);
  const k = 76;
  await save(DIR, "SS2011-1_最初で分ける.png", 1040, 270,
    title(40, 28, "9秒の信号を、最初のサイレンで分ける") + tape(60, 60, k, [[1, "1秒", OL], [1, "休", "#fff"], [7, "残り7秒の信号", BL]]) + bold(880, 83, `${f(7).length}通り`, { color: RED }) + tape(60, 150, k, [[2, "2秒", OL], [1, "休", "#fff"], [6, "残り6秒の信号", BL]]) + bold(880, 173, `${f(6).length}通り`, { color: RED }) + words(60, 240, "□秒の信号の数＝（2秒短い信号の数）＋（3秒短い信号の数）", { weight: 700 }));
  await save(DIR, "SS2011-1_7通り.png", 1040, 420,
    f(9).map((r, i) => { let g = words(40, 40 + i * 54, `${i + 1}`, { weight: 700 }); let x = 80; r.forEach((v, j) => { g += rect(x, 20 + i * 54, v * k, 38, OL) + bold(x + (v * k) / 2, 39 + i * 54, `${v}秒`, { size: 21 }); x += v * k; if (j < r.length - 1) { g += rect(x, 20 + i * 54, k, 38, "#fff") + bold(x + k / 2, 39 + i * 54, "休", { size: 20, color: GRAY }); x += k; } }); return g; }).join(""));
}

// ───── 筑駒 2018 大問2：カードの選び方 ─────
{
  const f = (n) => (n + 1) * 4 - 1;
  check("TK2018-2 (1)", f(2) * 100 + f(3), 1115); check("TK2018-2 (2)", f(100), 403); check("TK2018-2 (3)", f(755), 3023);
  await save(DIR, "TK2018-2_表.png", 1040, 330,
    title(40, 30, "Aが2枚のとき（たて＝Aの枚数、横＝BとCの選び方）") + table(40, 60, [200, 190, 190, 190, 190], [["", "BもCもなし", "Bだけ", "Cだけ", "BとC"], ["Aが0枚", "×（何もない）", "B", "C", "BC"], ["Aが1枚", "A", "AB", "AC", "ABC"], ["Aが2枚", "AA", "AAB", "AAC", "AABC"]], { size: 23 }) + words(40, 310, "（Aの枚数＋1）×4 のマスから、何も選ばない1マスを引く", { weight: 700 }));
}

// ───── 灘 2008 第2日 大問3：8人を2人ずつの組に ─────
{
  const pair = (v) => (v.length ? v.slice(1).flatMap((b) => pair(v.filter((x) => x !== v[0] && x !== b)).map((r) => [[v[0], b], ...r])) : [[]]);
  const all = pair([..."AアBイCウDエ"]);
  const same = (p) => p.filter(([a, b]) => ["Aア", "Bイ", "Cウ", "Dエ"].includes(a + b)).length;
  const cnt = [0, 1, 2, 3, 4].map((k) => all.filter((p) => same(p) === k).length);
  check("ND2008-3 (1)", all.length, 105);
  check("ND2008-3 (2)", all.filter((p) => p.every(([a, b]) => "ABCD".includes(a) !== "ABCD".includes(b))).length, 24);
  check("ND2008-3 (3)", cnt[0], 60); check("ND2008-3 分け方", cnt[1] * 10000 + cnt[2] * 100 + cnt[3] * 10 + cnt[4], 321201);
  await save(DIR, "ND2008-3_相手を決める.png", 1040, 300,
    [["A", 7], ["残りの先頭の人", 5], ["残りの先頭の人", 3], ["最後の人", 1]].map(([s, n], i) => { const y = 40 + i * 66; return words(40, y, `${i + 1}組目：${s}の相手`, { weight: 700 }) + Array.from({ length: 7 }, (_, j) => circle(430 + j * 56, y, 20, j < n ? YL : "#f1f1f1", j < n ? INK : "#ccc", 2)).join("") + words(850, y, `${n}通り`, { weight: 700, color: RED }); }).join("") );
  const w = 1000 / 105; let x = 20;
  await save(DIR, "ND2008-3_105の中身.png", 1040, 220,
    title(20, 28, "105通りを「同じ中学の組」の数で分ける") + [[60, "同じ中学の組なし", YL, "60通り"], [32, "ちょうど1組", BL, "32通り"], [12, "2組", OL, "12通り"], [1, "", RL, ""]].map(([n, s, c, t]) => { const g = rect(x, 60, n * w, 90, c) + bold(x + (n * w) / 2, 88, s, { size: 21 }) + bold(x + (n * w) / 2, 122, t, { size: 22, color: RED }); x += n * w; return g; }).join("") + words(1020, 178, "4組とも同じ：1通り", { size: 21, weight: 700, anchor: "end" }));
}

// ───── 筑駒 2020 大問1：品物の買い方 ─────
{
  let [a, b, c] = [0, 0, 0]; const tri = [];
  for (let x = 1; x < 40; x++) for (let y = 1; y < 20; y++) { if (50 * x + 100 * y === 1000) a++; for (let z = 1; z < 12; z++) { if (50 * x + 100 * y + 150 * z === 700) b++; if (47 * x + 97 * y + 147 * z === 1499) { c++; tri.push([x, y, z]); } } }
  check("TK2020-1 (1)", a, 9); check("TK2020-1 (2)", b, 10); check("TK2020-1 (3)", c, 6);
  await save(DIR, "TK2020-1_2の表.png", 1040, 270,
    table(40, 20, [150, 240, 420, 150], [["C", "A＋B×2 の残り", "Bに入る数（AもBも1以上）", ""], ["1個", "14−3＝11", "1・2・3・4・5", "@5通り"], ["2個", "14−6＝8", "1・2・3", "@3通り"], ["3個", "14−9＝5", "1・2", "@2通り"]], { size: 23 }) );
  await save(DIR, "TK2020-1_3の表.png", 1040, 330,
    title(40, 30, "どれも3円ずつ高くすると、50円の倍数になる") + bold(300, 80, "47円 → 50円", { color: BLUE }) + bold(520, 80, "97円 → 100円", { color: BLUE }) + bold(750, 80, "147円 → 150円", { color: BLUE }) +
    table(40, 116, [180, ...Array(6).fill(130)], [["Z（147円）", ...tri.sort((p, q) => p[2] - q[2]).map((t) => t[2])], ["Y（97円）", ...tri.map((t) => t[1])], ["X（47円）", ...tri.map((t) => t[0])]], { size: 24 }) + words(40, 308, "Y＝14−Z×2、X＝17−Y−Z", { weight: 700 }));
}

// ───── 渋渋 2016 大問2：正方形の頂点を回る点 ─────
{
  // k 進む目の出方（1つ・2つ進むのがそれぞれ3通り）。stop＝止まってはいけない所
  const f = (k, stop = []) => (k === 0 ? 1 : k < 0 || stop.includes(k) ? 0 : 3 * f(k - 1, stop) + 3 * f(k - 2, stop));
  check("SS2016-2 (1)", f(2) ** 2, 144); check("SS2016-2 (2)", f(4), 171); check("SS2016-2 (3)", f(8, [4]), 6075);
  const V = { A: [80, 70], B: [260, 70], C: [260, 250], D: [80, 250] };
  const sq = (ox, s, moves) => poly(Object.values(V).map(([x, y]) => [x + ox, y])) + moves.map(([a, b, c, bend]) => { const [p, q] = [V[a], V[b]]; return bend ? arrow(p[0] + ox + 18, p[1] + 18, q[0] + ox - 18, q[1] - 18, { color: c, width: 5 }) : ""; }).join("") + Object.entries(V).map(([k, [x, y]]) => node(x + ox, y, k, { fill: k === "C" ? OL : "#fff" })).join("") + bold(170 + ox, 310, s, { size: 22 });
  await save(DIR, "SS2016-2_1つと2つ.png", 1040, 340,
    sq(0, "AからCへ：12通り", [["A", "C", RED, 1]]) + words(400, 70, "1つずつ進む（A→B→C）", { weight: 700 }) + words(400, 104, "3通り×3通り＝9通り", { color: BLUE, weight: 700 }) + words(400, 170, "2つ一気に進む（A→C）", { weight: 700 }) + words(400, 204, "3通り", { color: RED, weight: 700 }) + words(400, 270, "9＋3＝12通り。CからAも同じ形だから12通り", { weight: 700 }));
  const X = (i) => 70 + i * 112;
  await save(DIR, "SS2016-2_2周.png", 1040, 260,
    line(X(0), 110, X(8), 110, { color: GRAY }) + Array.from({ length: 9 }, (_, i) => node(X(i), 110, "ABCD"[i % 4], { fill: i === 4 ? RL : i === 3 || i === 5 ? YL : "#fff" })).join("") + bold(X(4), 158, "止まれない", { color: RED, size: 21 }) + path([[X(3), 82], [X(3) + 40, 50], [X(5) - 40, 50], [X(5), 82]], RED, 5) + bold(X(4), 28, "2つ進む 3通り", { color: RED }) +
    span(X(0), X(3), 196, "3つ進む 45通り", { color: BLUE, dy: 28 }) + span(X(5), X(8), 196, "3つ進む 45通り", { color: BLUE, dy: 28 }));
}

// ───── 渋渋 2022 大問2：1〜5だけの4けたの数 ─────
{
  const all = tuples(5, 4).map((t) => Number(t.map((v) => v + 1).join("")));
  const e8 = tuples(5, 3).map((t) => Number(t.map((v) => v + 1).join(""))).filter((v) => v % 8 === 0);
  check("SS2022-2 (1)", all.length, 625); check("SS2022-2 (2)", all.filter((v) => v % 8 === 0).length, e8.length * 5); check("SS2022-2 (2) 答え", e8.length * 5, 65);
  const five = [5, 25, 125, 625, 3125].map((m) => all.filter((v) => v % m === 0).length);
  check("SS2022-2 (3)", five.reduce((a, b) => a + b), 157);
  await save(DIR, "SS2022-2_下3けた.png", 1040, 360,
    title(40, 28, "下3けたが8の倍数（百の位ごと）") + table(40, 56, [200, 560, 200], [["百の位", "下3けた", "個数"], ...[1, 2, 3, 4, 5].map((h) => { const l = e8.filter((v) => Math.floor(v / 100) === h); return [h, l.join("・"), `${l.length}個`]; })], { size: 23, rowH: 48 }));
  await save(DIR, "SS2022-2_5で何回.png", 1040, 350,
    table(40, 20, [330, 420, 200], [["5で何回目にわれるか", "どんな数", "個数"], ["1回目（5の倍数）", "一の位が5", `@${five[0]}個`], ["2回目（25の倍数）", "下2けたが25", `@${five[1]}個`], ["3回目（125の倍数）", "下3けたが125", `@${five[2]}個`], ["4回目（625の倍数）", "3125", `@${five[3]}個`], ["5回目（3125の倍数）", "3125", `@${five[4]}個`]], { size: 23, rowH: 52 }));
}

// ───── 灘 2014 第2日 大問3：タイルのしきつめ ─────
const tilings = (H, W) => { // H 行 W 列を 1×2 でしきつめる一覧（タイルは [行, 列, 横むきか]）
  const out = [], g = Array.from({ length: H }, () => Array(W).fill(false));
  const go = (l) => {
    for (let c = 0; c < W; c++) for (let r = 0; r < H; r++) if (!g[r][c]) {
      if (c + 1 < W && !g[r][c + 1]) { g[r][c] = g[r][c + 1] = true; go([...l, [r, c, 1]]); g[r][c] = g[r][c + 1] = false; }
      if (r + 1 < H && !g[r + 1][c]) { g[r][c] = g[r + 1][c] = true; go([...l, [r, c, 0]]); g[r][c] = g[r + 1][c] = false; }
      return;
    }
    out.push(l);
  };
  go([]); return out;
};
const wall = (x, y, u, l) => l.map(([r, c, h]) => rect(x + c * u, y + r * u, (h ? 2 : 1) * u, (h ? 1 : 2) * u, h ? BL : YL, INK, 2.5)).join("");
const cuts = (l, W) => Array.from({ length: W - 1 }, (_, i) => i + 1).filter((k) => !l.some(([, c, h]) => h && c + 1 === k));
{
  const t4 = tilings(3, 4), t6 = tilings(3, 6);
  check("ND2014-3 (1)", t4.length, 11); check("ND2014-3 (2)", t6.length, 41);
  const no = t4.filter((l) => !cuts(l, 4).includes(2)), no6 = t6.filter((l) => ![2, 4].some((k) => cuts(l, 6).includes(k)));
  check("ND2014-3 切れない", no.length * 10 + no6.length, 22);
  const cut4 = t6.filter((l) => !cuts(l, 6).includes(2) && cuts(l, 6).includes(4)).length;
  check("ND2014-3 40で切れる", cut4, 6);
  const t2 = tilings(3, 2);
  await save(DIR, "ND2014-3_切れる切れない.png", 1080, 260,
    bold(180, 28, "はば20cmの3通り") + t2.map((l, i) => wall(50 + i * 100, 70, 38, l)).join("") + bold(680, 28, "はば40cmで、まん中でまっすぐ切れない2通り") + no.map((l, i) => wall(450 + i * 240, 70, 45, l) + line(450 + i * 240 + 90, 56, 450 + i * 240 + 90, 220, { color: RED, dash: "7 6" })).join("") + bold(565, 238, "赤い線でタイルがまたぐ", { size: 20, color: RED }));
  await save(DIR, "ND2014-3_60cmの分け方.png", 1080, 380,
    title(40, 28, "左から見て、初めてまっすぐ切れる所で分ける") + tape(40, 60, 9, [[20, "3通り", YL], [40, "はば40cm 11通り", GL]]) + words(620, 83, "20cmで切れる：3×11＝33通り", { weight: 700 }) + tape(40, 140, 9, [[40, "切れない形 2通り", OL], [20, "3通り", YL]]) + words(620, 163, "初めて40cmで：2×3＝6通り", { weight: 700 }) + no6.map((l, i) => wall(40 + i * 280, 230, 42, l)).join("") + words(620, 292, "60cmまで切れない：2通り", { weight: 700 }));
}

// ───── 筑駒 2013 大問1：たすと999 ─────
{
  const L = [];
  for (let a = 1; a < 9; a++) for (let c = 1; c < 9; c++) for (let e = 1; e < 9; e++) { const [b, d, f] = [9 - e, 9 - a, 9 - c]; if ((a + c + e) * 10 + b + d + f === 99) L.push([a, b, c, d, e, f].join("")); }
  check("TK2013-1 (イ)", L.length, 21); check("TK2013-1 (ア)", Number(L.find((s) => s[0] === "1" && s[2] === "2")), 142857);
  const col = (x, rows, sum) => rows.map((r, i) => [...r].map((c, j) => rect(x + j * 62, 60 + i * 62, 54, 54, "#fff", GRAY, 2) + bold(x + j * 62 + 27, 87 + i * 62, c, { size: 28 })).join("")).join("") + line(x - 20, 66 + rows.length * 62, x + rows[0].length * 62, 66 + rows.length * 62) + [...sum].map((c, j) => bold(x + (j + rows[0].length - sum.length) * 62 + 27, 96 + rows.length * 62, c, { size: 28, color: RED })).join("");
  await save(DIR, "TK2013-1_筆算.png", 1040, 340, title(60, 28, "3けたずつ") + col(80, ["ABC", "DEF"], "999") + title(420, 28, "2けたずつ") + col(440, ["AB", "CD", "EF"], "99") + words(660, 90, "十の位の和 A＋C＋E＝△", { weight: 700, color: BLUE }) + words(660, 130, "一の位の和 B＋D＋F＝□", { weight: 700, color: ORANGE }) + words(660, 190, "△×10＋□＝99", { weight: 700 }) + words(660, 226, "△　　＋□＝27", { weight: 700 }) + words(660, 266, "引くと △×9＝72", { weight: 700, color: RED }));
  await save(DIR, "TK2013-1_和が8.png", 1040, 210, table(40, 20, [200, ...Array(6).fill(126)], [["A", 1, 2, 3, 4, 5, 6], ["C＋E", 7, 6, 5, 4, 3, 2], ["(C, E)の数", ...[1, 2, 3, 4, 5, 6].map((a) => `@${L.filter((s) => s[0] === String(a)).length}通り`)]], { size: 24 }));
}

// ───── 筑駒 2012 大問4(2)(イ)：横12cmの8通り ─────
{
  const comp = (n) => (n === 0 ? [[]] : n < 0 ? [] : [2, 3].flatMap((w) => comp(n - w).map((r) => [w, ...r])));
  const one = (n) => comp(n).filter((c) => c.join("") <= [...c].reverse().join(""));
  check("TK2012-4 (1)", one(7).length, 2); check("TK2012-4 (ア)", one(9).length, 3); check("TK2012-4 (イ)", one(12).length, 8);
  const u = 19;
  const l = one(12).sort((a, b) => b.length - a.length || (a.join("") === [...a].reverse().join("") ? 1 : 0) - (b.join("") === [...b].reverse().join("") ? 1 : 0));
  await save(DIR, "TK2012-4_12cmの8通り.png", 1080, 390,
    l.map((ws, i) => { let x = 25 + (i % 4) * 264; const y = 20 + Math.floor(i / 4) * 185, x0 = x; let g = ""; for (const w of ws) { for (let k = 0; k < (w === 2 ? 2 : 3); k++) g += rect(x, y + k * (w === 2 ? 3 : 2) * u, w * u, (w === 2 ? 3 : 2) * u, w === 2 ? BL : YL, INK, 2.5); x += w * u; } const sym = ws.join("") === [...ws].reverse().join(""); return g + bold(x0 + 6 * u, y + 6 * u + 24, ws.join("・") + (sym ? "（対称）" : ""), { size: 20, color: sym ? RED : INK }); }).join(""));
}

// ───── 渋渋 2005 大問5：正四面体を転がす ─────
{
  const up = (r, c) => (r + c) % 2 === 0; // 段 r は上から 0・1・2、列 c はスタートが1
  const go = (cells, end) => { const [r, c, v] = cells.at(-1); if (r === end[0] && c === end[1]) return [cells]; if (c > end[1]) return []; const out = go([...cells, [r, c + 1, 0]], end); if (!v) { const nr = up(r, c) ? r + 1 : r - 1; if (nr >= 0 && nr < 3) out.push(...go([...cells, [nr, c, 1]], end)); } return out; };
  const toA = go([[2, 1, 0]], [0, 4]); check("SS2005-5 (1)", toA.length, 3);
  const has = (p, [r, c]) => p.some((q) => q[0] === r && q[1] === c);
  const toC = go([[2, 1, 0]], [1, 9]).filter((p) => has(p, [0, 4]) && has(p, [1, 7])); check("SS2005-5 (2)", toC.length, 9);
  // 底の数字：格子点を4種類に分け、マスにない種類の面が底になる
  const vs = (r, c) => (up(r, c) ? [[c, r], [c - 1, r + 1], [c + 1, r + 1]] : [[c - 1, r], [c + 1, r], [c, r + 1]]).map(([h, l]) => `${(((h - l) / 2) % 2 + 2) % 2}${l % 2}`);
  const all4 = ["00", "01", "10", "11"], miss = (r, c) => all4.find((k) => !vs(r, c).includes(k));
  const face = { [miss(2, 1)]: 3, [miss(2, 2)]: 2, [miss(1, 1)]: 4 }; face[all4.find((k) => !(k in face))] = 1;
  const f = (r, c) => face[miss(r, c)]; check("SS2005-5 (3)", f(1, 9), 4);
  const W = 48, H = 84, cx = (c) => 40 + c * W;
  const tri = (r, c, oy) => (up(r, c) ? [[cx(c), oy + r * H], [cx(c - 1), oy + (r + 1) * H], [cx(c + 1), oy + (r + 1) * H]] : [[cx(c - 1), oy + r * H], [cx(c + 1), oy + r * H], [cx(c), oy + (r + 1) * H]]);
  const mid = (r, c, oy) => [cx(c), oy + r * H + (up(r, c) ? 0.62 : 0.38) * H];
  const grid = (oy, n, fill, label) => { let g = ""; for (let r = 0; r < 3; r++) for (let c = 1; c <= n; c++) g += poly(tri(r, c, oy), fill(r, c) ?? "#fff", GRAY, 2); for (let r = 0; r < 3; r++) for (let c = 1; c <= n; c++) { const s = label(r, c); if (s !== undefined) g += bold(...mid(r, c, oy), s, { size: 23 }); } return g; };
  const C3 = [RED, BLUE, GREEN];
  await save(DIR, "SS2005-5_Aまでの3通り.png", 1000, 320,
    [0, 1, 2].map((i) => `<g transform="translate(${i * 325},0)">` + grid(20, 5, () => "#fff", (r, c) => (r === 2 && c === 1 ? "ス" : r === 0 && c === 4 ? "A" : undefined)) + path(toA[i].map(([r, c]) => mid(r, c, 20)).map(([x, y]) => [x, y + 16]), C3[i], 6) + "</g>").join("") + bold(500, 300, "スタート → A（3通り）"));
  // from から to までの間のマスについて、そこまでの道が何通りあるか（C へ行く9通りの道だけで数える）
  const at = (p, [r, c]) => p.findIndex((q) => q[0] === r && q[1] === c);
  const part = (from, to) => (r, c) => new Set(toC.filter((p) => at(p.slice(at(p, from), at(p, to) + 1), [r, c]) >= 0).map((p) => p.slice(0, at(p, from) + at(p.slice(at(p, from)), [r, c]) + 1).join("/"))).size;
  const [AB, BC] = [part([0, 4], [1, 7]), part([1, 7], [1, 9])];
  check("SS2005-5 B", AB(1, 7), 5);
  const two = (f, ox, s) => `<g transform="translate(${ox},0)">` + grid(20, 9, (r, c) => (r === 0 && c === 4 ? YL : r === 1 && (c === 7 || c === 9) ? OL : f(r, c) ? "#e6f0fb" : undefined), (r, c) => (r === 2 && c === 1 ? "ス" : r === 0 && c === 4 ? "A3" : r === 1 && c === 7 ? "B5" : r === 1 && c === 9 ? (f === BC ? "C9" : "C") : f(r, c) || undefined)) + bold(280, 304, s, { size: 22 }) + "</g>";
  await save(DIR, "SS2005-5_道の数.png", 1100, 330, two(AB, 0, "AからBまで") + two(BC, 550, "BからCまで"));
  await save(DIR, "SS2005-5_底の数字.png", 600, 330, grid(20, 10, (r, c) => (r === 2 && c <= 9 ? YL : r === 1 && c === 9 ? OL : undefined), (r, c) => ((r === 2 && c <= 9) || (r === 1 && c === 9) ? f(r, c) : undefined)) + bold(280, 304, "下の段を右へ転がし、最後にCへ上がる", { size: 20 }));
}

// ───── 渋渋 2020 大問3：点字 ─────
{
  const norm = (s, W = 2) => { const p = s.map((v) => [Math.floor(v / W), v % W]); const [a, b] = [0, 1].map((k) => Math.min(...p.map((q) => q[k]))); return p.map(([r, c]) => (r - a) * W + c - b).sort((x, y) => x - y).join(","); };
  const kinds = (N) => { const o = {}; for (let m = 1; m < 2 ** N; m++) { const s = Array.from({ length: N }, (_, i) => i).filter((i) => (m >> i) & 1); (o[s.length] ??= new Set()).add(norm(s)); } return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [...v].map((s) => s.split(",").map(Number))])); };
  const [k4, k6] = [kinds(4), kinds(6)];
  const n = (o) => Object.values(o).map((v) => v.length);
  check("SS2020-3 数字", Number(n(k4).join("")), 1441);
  check("SS2020-3 け", n(k6).reduce((a, b) => a + b), 44); check("SS2020-3 お〜く", Number(n(k6).slice(1, 5).join("")), 715146);
  const cell = (x, y, rows, s, fill = INK) => rect(x, y, 50, rows * 24 + 4, "#fff", GRAY, 1.5) + Array.from({ length: rows * 2 }, (_, i) => circle(x + 14 + (i % 2) * 22, y + 14 + Math.floor(i / 2) * 24, 8.5, s.includes(i) ? fill : "#fff", INK, 1.5)).join("");
  await save(DIR, "SS2020-3_4点の形.png", 1040, 180, [[2, "い：2点"], [3, "う：3点"]].map(([k, s], j) => title(40 + j * 500, 28, `${s}は${k4[k].length}通り`) + k4[k].map((v, i) => cell(40 + j * 500 + i * 80, 70, 2, v)).join("")).join(""));
  let y = 10, g = "";
  for (const [k, s] of [[2, "お"], [3, "か"], [4, "き"], [5, "く"]]) { g += title(30, y + 42, `${s}：${k}点`, { size: 23 }) + words(30, y + 72, `${k6[k].length}通り`, { color: RED, weight: 700 }) + k6[k].map((v, i) => cell(170 + i * 60, y, 3, v)).join(""); y += 96; }
  await save(DIR, "SS2020-3_6点の形.png", 1100, y, g);
  await save(DIR, "SS2020-3_同じ形.png", 1040, 180, [[[0, 1, 2], [2, 3, 4], "上下にずらすと同じ"], [[0, 2, 4], [1, 3, 5], "左右にずらすと同じ"], [[0, 1, 2, 3], [2, 3, 4, 5], "上下にずらすと同じ"]].map(([a, b, s], i) => cell(80 + i * 340, 30, 3, a) + bold(168 + i * 340, 68, "＝", { size: 30 }) + cell(206 + i * 340, 30, 3, b) + bold(168 + i * 340, 144, s, { size: 21 })).join(""));
}

// ───── 渋渋 2006 大問5：0・1・2・3と小数点のカード ─────
{
  const vals = new Map();
  for (const p of perms([..."0123."], 4)) {
    const s = p.join(""); if (s === ".") continue;
    const [a, b = ""] = s.split("."); const f = b.replace(/0+$/, ""); const n = String(Number(a || 0));
    vals.set(f ? `${n}.${f}` : n, [n.length, f.length]);
  }
  const L = [...vals.keys()].map(Number).sort((x, y) => y - x);
  check("SS2006-5 (3)", L.length, 96); check("SS2006-5 (1)", L[4], 3021);
  const mid = L.filter((v) => v > 1 && v < 2); check("SS2006-5 (2)", mid.reduce((a, b) => a + b, 0), 7.1);
  const c = (i, d) => [...vals.values()].filter(([a, b]) => (d ? b === d && (!i || a === i) : !b && a === i)).length;
  const dec = [1, 2, 3].map((d) => c(0, d)); check("SS2006-5 小数", dec.join("") * 1, 181818);
  await save(DIR, "SS2006-5_数の種類.png", 1060, 420,
    table(30, 20, [250, 330, 250, 170], [["種類", "カードの並び", "計算", "個数"], ["4けたの整数", "□□□□", "3×3×2×1", `@${c(4, 0)}個`], ["3けたの整数", "□□□・ や 0□□□", "3×3×2", `@${c(3, 0)}個`], ["2けたの整数", "0□□・", "3×2", `@${c(2, 0)}個`], ["小数第3位まで", "・□□□", "24−6", `@${dec[2]}個`], ["小数第2位まで", "□・□□", "24−6", `@${dec[1]}個`], ["小数第1位まで", "□□・□", "24−6", `@${dec[0]}個`]], { size: 23 }));
}

// ───── 渋渋 2018 大問2：コインの置き方 ─────
{
  const C = [1, 5, 10, 50, 100, 500];
  const f = (v, same) => v.map((a) => v.flatMap((b) => v.map((c) => [a, b, c])).filter(([, b, c]) => a * 2 <= b + c && (same || new Set([a, b, c]).size === 3)).length);
  const [r1, r2, r3] = [f(C.slice(0, 4)), f(C), f(C, 1)];
  const sum = (l) => l.reduce((a, b) => a + b, 0);
  check("SS2018-2 (1)", sum(r1), 16); check("SS2018-2 (2)", sum(r2), 80); check("SS2018-2 (3)", sum(r3), 131);
  await save(DIR, "SS2018-2_Aごとの数.png", 1060, 520,
    table(30, 20, [170, 230, 200, 200, 200], [["A", "B＋C は", "(1)", "(2)", "(3)"], ...C.map((v, i) => [`${v}円`, `${v * 2}円以上`, i < 4 ? `${r1[i]}通り` : "−", `${r2[i]}通り`, `${r3[i]}通り`]), ["合計", "", `@${sum(r1)}通り`, `@${sum(r2)}通り`, `@${sum(r3)}通り`]], { size: 24 }) );
  const k = 62;
  await save(DIR, "SS2018-2_A10円の表.png", 1040, 460,
    title(40, 28, "(3) Aが10円のとき（たて＝B、横＝C）") + C.map((b, i) => bold(170 + i * k + k / 2, 68, b, { size: 21 }) + bold(130, 90 + i * 56 + 28, b, { size: 21 }) + C.map((c, j) => { const ok = b + c >= 20; return rect(170 + j * k, 90 + i * 56, k, 56, ok ? YL : "#fff", GRAY, 2) + bold(170 + j * k + k / 2, 90 + i * 56 + 28, ok ? "〇" : "×", { color: ok ? INK : RED }); }).join("")).join("") + words(600, 180, "×は8マス", { weight: 700, color: RED, size: 26 }) + words(600, 230, "36−8＝28通り", { weight: 700, size: 26 }));
}

// ───── 灘 2022 第2日 大問2：8ア8イ8ウ8エ8 ─────
{
  const num = (t) => 888888888 - (888888888 - (800000000 + t[0] * 1e7 + 8e6 + t[1] * 1e5 + 8e4 + t[2] * 1e3 + 800 + t[3] * 10 + 8));
  check("ND2022-2 (1)", tuples(5, 4).filter((t) => num(t) % 8 === 0).length, 250);
  check("ND2022-2 (2)", tuples(3, 4).filter((t) => num(t) % 3 === 0).length, 27);
  const l3 = tuples(5, 4).filter((t) => num(t) % 24 === 0); check("ND2022-2 (3)", l3.length, 84); check("ND2022-2 (3) エ=0", l3.filter((t) => t[3] === 0).length, 42);
  const k = 74;
  const cnt = [0, 1, 2].map((m) => tuples(5, 2).filter((t) => (t[0] + t[1]) % 3 === m).length);
  const col = [YL, BL, NL];
  await save(DIR, "ND2022-2_あまりの表.png", 1060, 470,
    title(30, 28, "ア＋イを3でわったあまり（たて＝ア、横＝イ）") + [0, 1, 2, 3, 4].map((a) => bold(150 + a * k, 72, a) + bold(80, 124 + a * 62, a) + [0, 1, 2, 3, 4].map((b) => rect(113 + b * k, 94 + a * 62, k, 62, col[(a + b) % 3], GRAY, 2) + bold(150 + b * k, 125 + a * 62, (a + b) % 3)).join("")).join("") + [0, 1, 2].map((m) => rect(560, 110 + m * 60, 40, 40, col[m], GRAY, 2) + words(620, 130 + m * 60, `あまり${m}：${cnt[m]}通り`, { weight: 700 })).join("") + words(560, 330, "1枚のカードのあまり", { weight: 700 }) + words(560, 368, "0は {0, 3}、1は {1, 4}、2は {2}だけ") );
  await save(DIR, "ND2022-2_3の表.png", 1100, 330,
    table(30, 20, [150, 300, 160, 160, 160, 110], [["エ", "ア＋イ＋ウのあまり", "ウのあまり0", "ウのあまり1", "ウのあまり2", "合計"], ["0", "2になればよい", "2×8＝16", "2×9＝18", "1×8＝8", "@42"], ["4", "1になればよい", "2×9＝18", "2×8＝16", "1×8＝8", "@42"]], { size: 22, rowH: 64 }) + words(30, 260, "式は（ウのカードの枚数）×（ア＋イの取り出し方）", { size: 23 }));
}

// ───── 灘 2015 第2日 大問3：袋のカードの合計 ─────
{
  const five = [1]; const all = [1];
  for (let n = 1; n <= 6; n++) { five[n] = all[n - 1] + five[n - 1]; all[n] = 6 ** n; }
  const f = (n) => tuples(6, n).filter((t) => t.reduce((a, b) => a + b, 0) % 5 === 0).length;
  [1, 2, 3, 4, 5].forEach((n) => check(`ND2015-3 ${n}袋`, five[n], f(n)));
  check("ND2015-3 (2)", five[4], 260); check("ND2015-3 (3)", five[6], 9332); check("ND2015-3 (い)", tuples(6, 2).filter((t) => (t[0] + t[1]) % 5 === 1).length, 7);
  const k = 60;
  await save(DIR, "ND2015-3_2袋の表.png", 1060, 470,
    title(30, 28, "2つの袋の合計を5でわったあまり") + [0, 1, 2, 3, 4, 5].map((a) => bold(140 + a * k, 70, a) + bold(80, 118 + a * 56, a) + [0, 1, 2, 3, 4, 5].map((b) => { const r = (a + b) % 5; return rect(110 + b * k, 90 + a * 56, k, 56, r ? (r === 1 ? BL : "#fff") : YL, GRAY, 2) + bold(140 + b * k, 118 + a * 56, r); }).join("")).join("") + words(540, 150, "あまり0（わり切れる）：8通り", { weight: 700, color: ORANGE, size: 26 }) + words(540, 200, "あまり1：7通り", { weight: 700, color: BLUE, size: 26 }) + words(540, 250, "あまり2・3・4も7通りずつ", { weight: 700, size: 26 }));
  await save(DIR, "ND2015-3_最後の袋.png", 1060, 250,
    [["わり切れる", "0・5の2通り", YL], ["わり切れない", "1通りだけ", GL]].map(([a, b, c], i) => rect(40, 60 + i * 90, 300, 62, c) + bold(190, 91 + i * 90, a) + arrow(345, 91 + i * 90, 475, 91 + i * 90) + rect(480, 60 + i * 90, 240, 62, "#fff") + bold(600, 91 + i * 90, b) + arrow(725, 91 + i * 90, 820, 91 + i * 90) + bold(930, 91 + i * 90, "わり切れる", { color: RED })).join("") + bold(190, 30, "前の袋までの合計") + bold(600, 30, "最後の袋のカード") + bold(930, 30, "全部の合計"));
  await save(DIR, "ND2015-3_袋ごとの表.png", 1060, 220,
    table(30, 20, [220, ...Array(6).fill(130)], [["袋の数", 1, 2, 3, 4, 5, 6], ["取り出し方の全部", 6, 36, 216, 1296, 7776, "−"], ["5でわり切れる", ...[1, 2, 3, 4, 5, 6].map((n) => `@${five[n]}`)]], { size: 23 }));
}

// ───── 渋幕 2026 大問1：積のカードと和の箱 ─────
{
  const box = (n) => { const o = []; for (let a = 1; a * a <= n; a++) if (n % a === 0 && a + n / a <= 100) o.push([a, n / a]); return o; };
  check("SB2026-1 ①②", box(32).length * 10 + box(56).length, 34);
  const l = Array.from({ length: 100 }, (_, i) => i + 1).filter((n) => box(n).length === 5); check("SB2026-1 (3)", Number(l.join("")), 364880);
  const card = (s) => Array.from({ length: Math.floor(s / 2) }, (_, i) => (i + 1) * (s - i - 1)).filter((v) => v <= 100);
  check("SB2026-1 (2)", card(13).filter((v) => card(14).includes(v))[0], 40);
  await save(DIR, "SB2026-1_箱13と14.png", 1080, 240,
    [13, 14].map((s, r) => bold(80, 60 + r * 110, `箱${s}`, { size: 26 }) + Array.from({ length: Math.floor(s / 2) }, (_, i) => { const v = (i + 1) * (s - i - 1); return rect(160 + i * 128, 24 + r * 110, 112, 72, v === 40 ? YL : "#fff") + words(216 + i * 128, 44 + r * 110, `${i + 1}×${s - i - 1}`, { size: 20, ...M }) + bold(216 + i * 128, 74 + r * 110, v, { color: v === 40 ? RED : INK }); }).join("")).join(""));
  const pr = (n) => { const o = []; for (let a = 1; a * a <= n; a++) if (n % a === 0) o.push(`${a}×${n / a}`); return o; };
  await save(DIR, "SB2026-1_組が5つ.png", 1080, 335,
    table(30, 20, [110, 150, 150, 150, 150, 150, 150], [["数", "1組目", "2組目", "3組目", "4組目", "5組目", "箱の数"], ...[36, 48, 80, 100].map((n) => [n, ...pr(n).map((s) => (s === "1×100" ? "@1×100" : s)), n === 100 ? "4個" : "@5個"])], { size: 23 }) + words(180, 316, "↑ 1×100 の和は101。箱は100までしかない", { size: 20, color: RED }));
}

// ───── 渋幕 2024 大問1：袋A・Bに入れるカード ─────
{
  const sets = Array.from({ length: 511 }, (_, m) => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((_, i) => ((m + 1) >> i) & 1));
  const f = (la, lb, ok) => { let n = 0; const A = sets.filter((s) => la.includes(s.length)), B = sets.filter((s) => lb.includes(s.length)); for (const a of A) for (const b of B) if (!a.some((x) => b.includes(x)) && a.every((x) => b.every((y) => ok(x, y)))) n++; return n; };
  check("SB2024-1 (1)", f([1], [3], (x, y) => x * y % 10 === 0), 4); check("SB2024-1 (2)", f([1, 2, 3, 4], [1, 2, 3, 4], (x, y) => x * y % 10 === 0), 30); check("SB2024-1 (3)", f([1, 2, 3], [1, 2, 3], (x, y) => x - y >= 6), 17);
  const bag = (x, y, w, s, list, c) => `<rect x="${x}" y="${y}" width="${w}" height="80" rx="16" fill="${c}" stroke="${INK}" stroke-width="3"/>` + bold(x + w / 2, y - 18, s) + list.map((v, i) => rect(x + w / 2 - list.length * 27 + i * 54 + 4, y + 16, 46, 48, "#fff", INK, 2) + bold(x + w / 2 - list.length * 27 + i * 54 + 27, y + 40, v)).join("");
  await save(DIR, "SB2024-1_2つの入れ方.png", 1080, 200, bag(30, 50, 150, "袋A", [5], YL) + bag(200, 50, 270, "袋B（1〜4枚）", [2, 4, 6, 8], BL) + bold(540, 90, "または") + bag(610, 50, 270, "袋A（1〜4枚）", [2, 4, 6, 8], BL) + bag(900, 50, 150, "袋B", [5], YL) + bold(250, 170, "15通り", { color: RED }) + bold(830, 170, "15通り", { color: RED }));
  await save(DIR, "SB2024-1_3の表.png", 1080, 280,
    table(30, 20, [180, 330, 100, 230, 100, 80], [["Bの最大", "Bの入れ方", "通り", "Aに使えるカード", "通り", "積"], [1, "{1}", 1, "7・8・9", "7", "@7"], [2, "{2} {1,2}", 2, "8・9", "3", "@6"], [3, "{3} {1,3} {2,3} {1,2,3}", 4, "9", "1", "@4"]], { size: 22 }) + words(30, 264, "Aは、Bの最大より6以上大きいカードだけ", { size: 22 }));
}

// ───── 渋幕 2025 大問2：A77B の並べかえ ─────
{
  const D = [3, 4, 5, 6, 8, 9], R = [];
  for (const a of D) for (const b of D) if (a !== b) { const x = a * 1000 + 770 + b, y = Number([a, 7, 7, b].sort().join("")); R.push([a, b, x, y, x - y]); }
  const digit = (n) => R.filter((r) => r[4] > 0 && String(r[4]).length === n);
  check("SB2025-1 (1)", Math.max(...R.map((r) => r[4])), 5994); check("SB2025-1 (2)", digit(2).length, 3); check("SB2025-1 (3)", digit(3).length, 4);
  await save(DIR, "SB2025-1_全部の表.png", 1080, 440,
    title(30, 28, "ウの値（たて＝A、横＝B）") + table(30, 54, [110, ...Array(6).fill(145)], [["A＼B", ...D], ...D.map((a) => [a, ...D.map((b) => { const r = R.find((q) => q[0] === a && q[1] === b); return !r ? "−" : r[4] > 9 && r[4] < 1000 ? `@${r[4]}` : r[4]; })])], { size: 23, rowH: 50 }) + words(30, 424, "赤＝2けたと3けた", { size: 21, color: RED, weight: 700 }));
  const row = (y, s, ds, hi) => words(40, y, s, { weight: 700 }) + [...ds].map((c, i) => rect(150 + i * 70, y - 28, 60, 56, hi.includes(i) ? YL : "#fff") + bold(180 + i * 70, y, c, { size: 26 })).join("");
  await save(DIR, "SB2025-1_位のずれ.png", 1080, 230, row(60, "ア", "A77B", [3]) + row(150, "イ", "AB77", [1]) + words(480, 60, "Bが百の位へ動く", { weight: 700, color: RED }) + words(480, 105, "百の位：7−B が 100個分", { weight: 700 }) + words(480, 150, "一の位：7−B が 1個分へる", { weight: 700 }) + words(480, 195, "差は 99×(7−B)", { weight: 700, size: 27 }));
}

// ───── 渋幕 2019 大問1：2人の列の同じ番目 ─────
{
  const mk = (v) => perms(v, 4).map((p) => Number(p.join(""))).sort((a, b) => a - b);
  const [A, B] = [mk([1, 4, 6, 7, 9]), mk([2, 3, 4, 8, 9])];
  check("SB2019-1 (1)", A[19] * 10000 + B[19], 19472938); check("SB2019-1 (2)", A.filter((a, i) => B[i] > a).length, 60);
  const d = A.map((a, i) => Math.abs(a - B[i])), m = Math.max(...d); check("SB2019-1 (3)", Number(d.map((v, i) => (v === m ? i + 1 : "")).join("")), 5960);
  const rng = [["1〜24", 1, 2], ["25〜48", 4, 3], ["49〜72", 6, 4], ["73〜96", 7, 8], ["97〜120", 9, 9]];
  await save(DIR, "SB2019-1_千の位.png", 1080, 300,
    table(30, 20, [190, ...Array(5).fill(165)], [["番目", ...rng.map((r) => r[0])], ["Aの千の位", ...rng.map((r) => r[1])], ["Bの千の位", ...rng.map((r) => r[2])], ["大きいのは", "@B", "A", "A", "@B", "百の位で"]], { size: 24 }) + words(30, 274, "千の位が同じ数は24個ずつ", { size: 22 }));
  await save(DIR, "SB2019-1_55から60番目.png", 1080, 260,
    table(30, 20, [170, ...Array(6).fill(140)], [["番目", 55, 56, 57, 58, 59, 60], ["A", ...A.slice(54, 60)], ["B", ...B.slice(54, 60)], ["差", ...d.slice(54, 60).map((v) => (v === m ? `@${v}` : v))]], { size: 24 }));
}

// ───── 渋幕 2021 大問2：ライトの数字 ─────
const SEG = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abcf", "abcdefg", "abcdfg"];
{
  const n = SEG.map((s) => s.length), two = (h) => n[Math.floor(h / 10)] + n[h % 10];
  const T = Array.from({ length: 1440 }, (_, i) => two(Math.floor(i / 60)) + two(i % 60)); const p2 = (v) => String(v).padStart(2, "0"); const nm = (i) => p2(Math.floor(i / 60)) + p2(i % 60);
  check("SB2021-1 (1)", Number(nm(T.indexOf(Math.max(...T)))), 808); check("SB2021-1 (2)", T.filter((v) => v === 12).length, 16);
  const up = T.map((v, i) => T[(i + 1) % 1440] - v), mx = Math.max(...up); check("SB2021-1 (3)", mx * 10 + up.filter((v) => v === mx).length, 46);
  const lamp = (x, y, d, k = 1) => { const [w, h] = [44 * k, 44 * k]; const S = { a: [0, 0, w, 0], b: [w, 0, w, h], c: [w, h, w, 2 * h], d: [0, 2 * h, w, 2 * h], e: [0, h, 0, 2 * h], f: [0, 0, 0, h], g: [0, h, w, h] }; return Object.entries(S).map(([key, [a, b, c, e]]) => line(x + a, y + b, x + c, y + e, { color: SEG[d].includes(key) ? INK : "#e3e3e3", width: 9 * k })).join(""); };
  await save(DIR, "SB2021-1_本数の表.png", 1080, 200, n.map((v, d) => lamp(40 + d * 104, 24, d) + bold(62 + d * 104, 158, `${v}本`, { color: RED, size: 26 })).join(""));
  const min = (k, m) => Array.from({ length: m }, (_, i) => i).filter((i) => two(i) === k).map(p2);
  await save(DIR, "SB2021-1_12本の組.png", 1080, 260, table(30, 20, [370, 440, 210], [["時", "分", "通り"], ...[[4, 8], [6, 6], [8, 4]].map(([a, b]) => [`${a}本：${min(a, 24).join("・")}`, `${b}本：${min(b, 60).join("・")}`, `@${min(a, 24).length}×${min(b, 60).length}＝${min(a, 24).length * min(b, 60).length}`])], { size: 23 }));
  await save(DIR, "SB2021-1_ふえ方.png", 1080, 200, table(30, 20, [170, ...Array(10).fill(86)], [["一の位", ...Array.from({ length: 10 }, (_, i) => `${i}→${(i + 1) % 10}`)], ["本数の変化", ...n.map((v, i) => { const q = n[(i + 1) % 10] - v; return q === 3 ? "@＋3" : q > 0 ? `＋${q}` : q < 0 ? `−${-q}` : "0"; })]], { size: 22 }) + words(30, 170, "9→0 は、十の位も1つ進む", { size: 22 }));
}

// ───── 渋幕 2020 大問1・灘 2016 第2日 大問1：1枚とばしに取りのぞく ─────
{
  const sim = (N) => { let q = Array.from({ length: N }, (_, i) => i + 1); const out = []; let h = 0; while (q.length - h > 1) { out.push(q[h]); q.push(q[h + 1]); h += 2; } return [out, q[h]]; };
  const [o, last] = sim(144); check("SB2020-1", o[41] * 1e6 + (o.indexOf(72) + 1) * 1000 + last, 83131032);
  await save(DIR, "SB2020-1_周ごとの表.png", 1080, 320, table(30, 20, [130, 180, 430, 280], [["周", "山の枚数", "箱に入るカード", "箱に入った合計"], ["1周目", "144枚", "1・3・5・…・143（72枚）", "72枚"], ["2周目", "72枚", "2・6・10・…（36枚）", "72＋36＝108枚"], ["3周目", "36枚", "4・12・20・…（18枚）", "108＋18＝126枚"], ["4周目", "18枚", "@8・24・40・56・72・…（9枚）", "126＋9＝135枚"]], { size: 23 }));
  let q = Array.from({ length: 9 }, (_, i) => (i + 1) * 16); let g = "", y = 24; const Ls = [];
  while (q.length > 1) { Ls.push([...q]); const k = Math.max(1, Math.floor(q.length / 2)); const cut = q.filter((_, i) => i % 2 === 0 && i < 2 * k); Ls.at(-1).cut = cut; const rest = q.slice(2 * k), mv = q.slice(0, 2 * k).filter((_, i) => i % 2); q = [...rest, ...mv]; }
  check("SB2020-1 最後", q[0], 32); Ls.push([q[0]]); Ls.at(-1).cut = [];
  Ls.forEach((l) => { g += l.map((v, i) => rect(40 + i * 108, y, 96, 50, l.cut.includes(v) ? "#eee" : YL) + bold(88 + i * 108, y + 25, v) + (l.cut.includes(v) ? line(48 + i * 108, y + 44, 128 + i * 108, y + 6, { color: RED, width: 4 }) : "")).join(""); y += 74; });
  await save(DIR, "SB2020-1_最後の9枚.png", 1040, y + 26, g + words(40, y + 4, "左はしが山のいちばん上。赤い線＝箱に入れる。残ったカードは下（右）へ回る", { size: 21 }));

  const [p, last2] = sim(2016); check("ND2016-1 (1)", p[1008], 2); check("ND2016-1 (2)", p.indexOf(1000) + 1, 1827); check("ND2016-1 (3)", p.indexOf(2016) + 1, 1985); check("ND2016-1 (5)", last2, 1984);
  const left = Array.from({ length: 2016 }, (_, i) => i + 1).filter((v) => !p.slice(0, 2000).includes(v)); check("ND2016-1 (4)", left.filter((v) => v % 128 === 64).length, 16);
  await save(DIR, "ND2016-1_周ごとの表.png", 1080, 430, table(30, 20, [110, 170, 440, 300], [["周", "はじめの枚数", "取りのぞくカード", "終わりまでの操作"], ["1", "2016", "奇数", "1008回"], ["2", "1008", "2×奇数", "1008＋504＝1512回"], ["3", "504", "4×奇数", "1512＋252＝1764回"], ["4", "252", "@8×奇数（1000はここ）", "1764＋126＝1890回"], ["5", "126", "16×奇数", "1890＋63＝1953回"], ["6", "63", "@32×奇数（2016はここ）", "1953＋32＝1985回"]], { size: 23 }));
  const bx = (x, yy, s, c, cut) => rect(x, yy, 100, 50, c) + bold(x + 50, yy + 25, s, { size: 22 }) + (cut ? line(x + 8, yy + 44, x + 92, yy + 6, { color: RED, width: 4 }) : "");
  await save(DIR, "ND2016-1_6周目の終わり.png", 1080, 330,
    title(30, 28, "6周目：63枚は奇数枚") + [["32", 1], ["64", 0], ["96", 1], ["128", 0], ["…", 0], ["1984", 0], ["2016", 1]].map(([s, c], i) => bx(30 + i * 112, 50, s, c ? "#eee" : YL, c)).join("") + words(830, 75, "2016を取ったあと、", { size: 21 }) + words(830, 105, "先頭の64が右へ", { size: 21, weight: 700, color: RED }) + title(30, 160, "7周目のはじめ：31枚") + [["128", 1], ["192", 0], ["256", 1], ["320", 0], ["…", 0], ["1920", 1], ["1984", 0], ["64", 1]].map(([s], i) => bx(30 + i * 112, 182, s, [0, 2, 5].includes(i) ? "#eee" : YL, [0, 2, 5].includes(i))).join("") + words(30, 282, "128の倍数15枚が消えて、192・320・…・1984・64 の16枚が残る", { weight: 700, size: 23 }));
}

// ───── 渋幕 2016 大問3：さいころの目と回数の差が得点 ─────
{
  const out = []; const pt = (k, e) => (k === 1 ? (e === 1 ? 1 : e - 1) : e < k ? null : e === k ? k : e - k);
  const go = (l, s) => { const k = l.length + 1; for (let e = 1; e < 7; e++) { const v = k === 1 && e === 1 ? 1 : pt(k, e); if (v === null) out.push([[...l, e], s, 0]); else if (k === 6) out.push([[...l, e], s + v, 1]); else go([...l, e], s + v); } };
  go([], 0);
  check("SB2016-1 (1)", out.filter((o) => o[0].length === 3).length, 60); const four = out.filter((o) => o[1] === 4); check("SB2016-1 (2)", four.length, 40);
  const [a, b] = [out.filter((o) => o[2]), out.filter((o) => o[0].length === 4)]; check("SB2016-1 (3)", a.reduce((n, x) => n + b.filter((y) => y[1] > x[1]).length, 0), 12);
  await save(DIR, "SB2016-1_得点の表.png", 1080, 430,
    title(30, 28, "得点（「終わり」＝得点なしで終了）") + table(30, 54, [150, ...Array(6).fill(140)], [["", ...[1, 2, 3, 4, 5, 6].map((e) => `${e}の目`)], ...[1, 2, 3, 4, 5, 6].map((k) => [`${k}回目`, ...[1, 2, 3, 4, 5, 6].map((e) => { const v = pt(k, e); return v === null ? "終わり" : `@${v}点`; })])], { size: 22, rowH: 50 }));
  const by = [2, 3, 4, 5].map((k) => four.filter((o) => o[0].length === k).length); check("SB2016-1 (2) 分け", Number(by.join("")), 110218);
  await save(DIR, "SB2016-1_4点の表.png", 1080, 320,
    table(30, 20, [170, 440, 270, 140], [["終わる回", "得点のとり方", "最後の目", "通り"], ["2回目", "4", "1だけ", "@1"], ["3回目", "1＋3・2＋2・3＋1（目は5組）", "1・2", "@5×2＝10"], ["4回目", "1＋1＋2・1＋2＋1・2＋1＋1（目は7組）", "1〜3", "@7×3＝21"], ["5回目", "1＋1＋1＋1（目は2組）", "1〜4", "@2×4＝8"]], { size: 21 }));
}

// ───── 渋幕 2017 大問3：おつりの硬貨がない売り場 ─────
{
  const L = [];
  for (const p of perms([..."ABCDE"], 5)) { let [h, f, big, ok] = [0, 0, false, true]; for (const c of p) { if (c === "A" || c === "B") h += 3; else if (c !== "E") { if (h < 2) { ok = false; break; } h -= 2; f++; } else if (f && h >= 2) { big = true; f--; h -= 2; } else h += 3; } if (ok) L.push([p, big]); }
  check("SB2017-3 (1)", L.filter((l) => l[1]).length, 16); check("SB2017-3 (2)", L.filter((l) => l[0][2] === "D").length, 12); check("SB2017-3 (3)", L.length, 60);
  await save(DIR, "SB2017-3_硬貨の動き.png", 1060, 264, table(30, 20, [320, 300, 380], [["人", "売り場の100円玉", "売り場の500円玉"], ["A・B（100円玉3枚）", "＋3枚", "変わらない"], ["C・D（500円玉1枚）", "@−2枚", "＋1枚"], ["E（1000円札）", "@−2枚", "@−1枚"]], { size: 24 }));
  const row = (y, s, v, note, ok) => s.map((c, i) => circle(60 + i * 100, y, 25, c === "○" ? YL : BL) + bold(60 + i * 100, y, c === "○" ? "＋3" : "−2", { size: 20 }) + words(60 + i * 100, y + 42, `${v[i]}枚`, { size: 20, ...M, color: v[i] < 0 ? RED : INK })).join("") + words(560, y, note, { weight: 700, color: ok ? GREEN : RED });
  const run = (s) => { let h = 0; return [...s].map((c) => (h += c === "○" ? 3 : -2)); };
  const pats = ["○○●●●", "○●○●●", "○●●○●"]; pats.forEach((s, i) => check(`SB2017-3 並び${i}`, run(s).every((v) => v >= 0) ? 1 : 0, i < 2 ? 1 : 0));
  await save(DIR, "SB2017-3_足りる並び.png", 1060, 330, pats.map((s, i) => row(50 + i * 104, [...s], run(s), i < 2 ? "〇 足りる" : "× 3人目で足りない", i < 2)).join("") );
  // E が100円玉で払う並び：出す人3つ・もらう人2つ
  const five = ["○○○●●", "○○●○●", "○○●●○", "○●○○●", "○●○●○"]; const first = five.map((s) => s.indexOf("●"));
  const only = L.filter((l) => !l[1]); const before = only.filter(([p]) => p.indexOf("E") < Math.min(p.indexOf("C"), p.indexOf("D")));
  check("SB2017-3 前", before.length, 36); check("SB2017-3 後", only.length - before.length, 8); check("SB2017-3 場所", first.reduce((a, b) => a + b, 0), 9);
  await save(DIR, "SB2017-3_Eの場所.png", 1060, 420,
    title(40, 28, "＋3＝出す人（A・B・E）　−2＝もらう人（C・D）") + five.map((s, r) => [...s].map((c, i) => { const e = c === "○" && i < first[r], g = c === "○" && r > 2 && i === 2; return circle(70 + i * 90, 84 + r * 66, 25, e ? YL : g ? OL : c === "○" ? "#fff" : BL) + bold(70 + i * 90, 84 + r * 66, c === "○" ? "＋3" : "−2", { size: 20 }); }).join("") + words(530, 84 + r * 66, `黄色：${first[r]}か所` + (r > 2 ? "　オレンジ：1か所" : ""), { weight: 700 })).join("") + words(800, 118, "黄色は合わせて9か所", { weight: 700, color: RED }) + words(530, 392, "オレンジ＝100円玉が1枚しかない所", { size: 21, color: ORANGE, weight: 700 }));
}

// ───── 渋幕 2014 大問1：500円玉と1000円札の順番 ─────
{
  let n = 0; for (let c = 1; c < 12; c++) for (let b = 1; b < 14; b++) for (let a = 1; a < 15; a++) if (500 * a + 560 * b + 700 * c === 7280) { n++; check("SB2014-1 (1)", a, 7); } check("SB2014-1 組", n, 1);
  const g = Array.from({ length: 5 }, () => Array(5).fill(0)); for (let y = 0; y <= 4; y++) for (let x = y; x <= 4; x++) g[y][x] = x === 0 ? 1 : (x > y ? g[y][x - 1] : 0) + (y ? g[y - 1][x] : 0);
  check("SB2014-1 (2)", g[4][4], 14);
  const [k, ox, oy] = [90, 90, 460]; const P = (x, y) => [ox + x * k, oy - y * k]; let s = "";
  for (let y = 0; y <= 4; y++) for (let x = y; x <= 4; x++) { if (x < 4) s += seg(P(x, y), P(x + 1, y), GRAY, 3); if (y < x) s += seg(P(x, y), P(x, y + 1), GRAY, 3); }
  s += seg(P(-0.3, 0.7), P(3.3, 4.3), RED, 3, "10 8");
  for (let y = 0; y <= 4; y++) for (let x = y; x <= 4; x++) s += node(...P(x, y), g[y][x], { r: 22, fill: x === 4 && y === 4 ? OL : "#fff", size: 23 });
  await save(DIR, "SB2014-1_道順の表.png", 1060, 540, s + arrow(90, 510, 200, 510) + words(212, 510, "500円玉の人", { weight: 700 }) + arrow(520, 460, 520, 350) + words(535, 405, "1000円札の人", { weight: 700 }) + words(620, 170, "赤い線は", { weight: 700, color: RED }) + words(620, 205, "1000円札の人が1人多い所。", { color: RED }) + words(620, 240, "おつりが足りず、通れない", { color: RED }) + words(620, 300, "数＝左の数＋下の数", { weight: 700 }));
}

// ───── 渋幕 2014 大問3：数あてゲーム ─────
{
  const hint = (a, g) => { let [b, n] = [0, 0]; g.forEach((v, i) => { if (a[i] === v) b++; else if (a.includes(v)) n++; }); return `${b}${n}`; };
  const all = perms([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 3).filter((a) => hint(a, [0, 1, 2]) === "01" && hint(a, [3, 4, 5]) === "10" && hint(a, [6, 7, 8]) === "00"); check("SB2014-3 (1)", all.length, 12);
  const four = all.filter((a) => hint(a, [9, 4, 1]) === "01"); check("SB2014-3 (2)", four.length, 4);
  const hits = four.filter((g) => four.filter((a) => hint(a, g) === "11" && a[2] % 2).length === 1); check("SB2014-3 (3)", hits.length, 1);
  const ans = four.filter((a) => hint(a, hits[0]) === "11" && a[2] % 2)[0]; check("SB2014-3 (3)答", Number(ans.join("")), 329);
  const box = (x, y, a, on) => a.map((v, i) => rect(x + i * 50, y, 50, 50, on ? YL : "#fff", INK, 2) + bold(x + i * 50 + 25, y + 25, v)).join("");
  const G = [[0, 3, "3がA"], [1, 4, "4がB"], [2, 5, "5がC"]];
  await save(DIR, "SB2014-3_12通り.png", 1060, 260, G.map(([i, v, s], r) => bold(80, 50 + r * 76, s) + all.filter((a) => a[i] === v).map((a, c) => box(170 + c * 215, 25 + r * 76, a, four.includes(a))).join("")).join("") + words(170, 244, "黄色＝(2) で残る4通り（A・B・Cの順）", { size: 21 }));
  const nm = (a) => a.join("・"), h = (s) => (s === "11" ? "@1ボ・1ナ" : `${s[0]}ボ・${s[1]}ナ`);
  await save(DIR, "SB2014-3_ヒントの表.png", 1060, 350, table(30, 20, [200, 200, 200, 200, 200], [["予想＼本当", ...four.map(nm)], ...four.map((g) => [nm(g), ...four.map((a) => (a === g ? "−" : h(hint(a, g))))])], { size: 24 }) + words(30, 326, "ボ＝ボックス、ナ＝ナンバー", { size: 21 }));
}

// ───── 渋幕 2023 大問1：4枚のカードを裏返す ─────
{
  const f = (n, up) => tuples(6, n).filter((t) => { const c = [0, 0, 0, 0]; t.forEach((e) => (e < 4 ? c[e]++ : c.forEach((_, i) => c[i]++))); return c.filter((v) => v % 2 === 0).length === up; });
  check("SB2023-1 (1)", f(2, 2).length, 12); const L = f(4, 4); check("SB2023-1 (2)", L.length, 152);
  const by = [0, 2, 4].map((k) => L.filter((t) => t.filter((e) => e > 3).length === k).length); check("SB2023-1 分け", Number(by.join("")), 409616);
  await save(DIR, "SB2023-1_2回の表.png", 1060, 330, table(30, 20, [330, 420, 250], [["2回の目", "カードのようす", "表の枚数"], ["1〜4のちがう目", "2枚が1回ずつ裏返る", "@2枚"], ["1〜4の同じ目", "同じカードが2回裏返る", "4枚"], ["1〜4と、5か6", "3枚が1回、1枚が2回裏返る", "1枚"], ["5か6が2回", "4枚とも2回裏返る", "4枚"]], { size: 24 }));
  const cell = (x, y, s, c) => rect(x, y, 66, 52, c) + bold(x + 33, y + 26, s, { size: 22 });
  await save(DIR, "SB2023-1_4回の分け方.png", 1060, 300, [[["し", "し", "ぶ", "ぶ"], "全部が0回", "同じ4回：4通り／2枚を2回ずつ：6×6＝36通り", "40通り"], [["全", "全", "し", "し"], "全部が2回", "場所6通り×目2×2×カード4通り", "96通り"], [["全", "全", "全", "全"], "全部が4回", "2×2×2×2", "16通り"]].map(([l, a, b, c], r) => l.map((s, i) => cell(30 + i * 74, 24 + r * 86, s, s === "全" ? OL : BL)).join("") + words(350, 38 + r * 86, a, { weight: 700 }) + words(350, 70 + r * 86, b, { size: 21 }) + words(900, 50 + r * 86, c, { weight: 700, color: RED, size: 26 })).join("") + words(30, 284, "全＝5か6の目（4枚とも裏返す）", { size: 20 }));
}

// ───── 栄光 2005 大問3：あまりの2枚で分ける ─────
{
  const N = [1, 2, 3, 4, 5, 6]; const who = (h) => h.filter((m) => { const o = h.filter((x) => x !== m); const c = N.filter((x) => !o.includes(x)); return new Set(c.map((x) => o.filter((y) => y > x).length)).size === 1; });
  const prs = N.flatMap((a) => N.filter((b) => b > a).map((b) => [a, b])); const R = prs.map((p) => [p, who(N.filter((x) => !p.includes(x)))]);
  const one = R.filter((r) => r[1].length === 1); check("EK2005-3", one.length, 6);
  const line6 = (x, y, p, w) => N.map((n, i) => rect(x + i * 46, y, 42, 48, p.includes(n) ? "#ddd" : w.includes(n) ? YL : "#fff", INK, 2) + bold(x + i * 46 + 21, y + 24, n, { size: 22, color: p.includes(n) ? GRAY : INK })).join("");
  await save(DIR, "EK2005-3_1人だけわかる.png", 1060, 340, one.map(([p, w], i) => line6(30 + (i % 2) * 520, 24 + Math.floor(i / 2) * 90, p, w) + words(320 + (i % 2) * 520, 48 + Math.floor(i / 2) * 90, `わかるのは${w[0]}の人`, { size: 22, weight: 700 })).join("") + words(30, 312, "灰色＝あまりの2枚、黄色＝自分の順番がわかる人", { size: 22 }));
  const bad = (y, p, s) => line6(30, y, p, who(N.filter((x) => !p.includes(x)))) + words(340, y + 24, s, { weight: 700, size: 23 });
  await save(DIR, "EK2005-3_だめな例.png", 1060, 190, bad(20, [2, 3], "1の人と4の人の2人がわかる → だめ") + bad(106, [1, 4], "だれも、続いた3つの数にならない → だめ"));
}

// ───── 筑駒 2014 大問4：総当たりの得点 ─────
{
  const lg = (n) => { const gs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) gs.push([i, j]); return tuples(3, gs.length).map((t) => { const p = Array(n).fill(0); t.forEach((r, k) => { const [i, j] = gs[k]; if (r === 0) p[i] += 3; else if (r === 1) p[j] += 3; else { p[i]++; p[j]++; } }); return p.sort((a, b) => b - a); }); };
  const four = lg(4), three = [...new Set(lg(3).map(String))]; const tot = four.map((p) => p.reduce((a, b) => a + b, 0));
  check("TK2014-4 (1)", Math.max(...tot) * 100 + Math.min(...tot), 1812); check("TK2014-4 (2)", new Set(four.filter((p) => p[0] === 9).map((p) => String(p.slice(1)))).size, 7); check("TK2014-4 (2)'", three.length, 7);
  const t3 = [...new Set(four.filter((p) => p.filter((v) => v === 7).length === 1).map((p) => { const q = [...p]; q.splice(q.indexOf(7), 1); return String(q); }))]; check("TK2014-4 (3)", t3.length, 12);
  const seen = new Set(); const f = (s) => `(${s.replaceAll(",", ", ")})`;
  const rows = ["6,3,0", "3,3,3", "4,4,0", "4,3,1", "6,1,1", "4,2,1", "2,2,2"].map((k) => { const v = k.split(",").map(Number); const o = [...new Set(v.map((_, i) => String(v.map((x, j) => x + (i === j ? 1 : 0)).sort((a, b) => b - a))))].filter((s) => !s.startsWith("7")); const nw = o.filter((s) => !seen.has(s)); nw.forEach((s) => seen.add(s)); return [f(k), o.map((s) => f(s) + (nw.includes(s) ? "" : "＝2回目")).join("　"), `@${nw.length}`]; });
  check("TK2014-4 (3)表", seen.size, 12);
  await save(DIR, "TK2014-4_3の表.png", 1060, 488, table(30, 20, [240, 620, 140], [["3チームだけの点", "1チームに＋1点", "新しい組"], ...rows], { size: 23 }));
  await save(DIR, "TK2014-4_2の表.png", 1060, 264, table(30, 20, [200, 620, 180], [["引き分けの数", "3チームの点", "何種類"], ["0試合", "(6, 3, 0)　(3, 3, 3)", "2"], ["1試合", "(4, 4, 0)　(4, 3, 1)　(6, 1, 1)", "3"], ["2試合・3試合", "(4, 2, 1)・(2, 2, 2)", "1と1"]], { size: 24 }));
}

// ───── 筑駒 2017 大問2：立方体の頂点に1をおく ─────
{
  const V = tuples(2, 3); const F = [0, 1, 2].flatMap((a) => [0, 1].map((s) => (v) => v[a] === s)); const odd = (S) => F.filter((f) => S.filter(f).length % 2).length;
  const cs = [["辺でとなり", [[0, 0, 1], [1, 0, 1]]], ["1つの面のななめ", [[0, 0, 0], [1, 0, 1]]], ["立体のななめ", [[0, 0, 0], [1, 1, 1]]]]; check("TK2017-2 (イ)", Number(cs.map((c) => odd(c[1])).join("")), 246);
  const hid = (a, b) => [a, b].every((v) => v[0] === 0 && v[1] === 1) || [a, b].every((v) => v[1] === 1 && v[2] === 0) || [a, b].every((v) => v[0] === 0 && v[2] === 0);
  const P = ([x, y, z], ox) => [ox + 40 + x * 140 + y * 60, 240 - z * 140 - y * 46]; const E = V.flatMap((v) => [0, 1, 2].filter((a) => v[a] === 0).map((a) => [v, v.map((q, i) => (i === a ? 1 : q))]));
  await save(DIR, "TK2017-2_1が2個.png", 1060, 340, cs.map(([s, S], i) => { const ox = 30 + i * 340; return E.map(([a, b]) => seg(P(a, ox), P(b, ox), hid(a, b) ? GRAY : INK, 3, hid(a, b) ? "7 7" : undefined)).join("") + V.map((v) => disc(P(v, ox), S.some((q) => String(q) === String(v)) ? 14 : 6, S.some((q) => String(q) === String(v)) ? RED : INK)).join("") + bold(ox + 140, 290, s) + bold(ox + 140, 320, `奇数の面 ${odd(S)}個`, { color: RED, size: 22 }); }).join(""));
}

// ───── 筑駒 2015 大問2：団体の入場料 ─────
{
  const L = []; for (let c = 0; c <= 200; c++) for (let h = 0; h <= 80; h++) { const t = c + h; const [p, q] = t < 60 ? [300, 800] : t < 100 ? [250, 700] : [200, 500]; if (t && p * c + q * h === 35000) L.push([c, h, t]); }
  check("TK2015-2 (3)", L.length, 33); check("TK2015-2 (1)", Number(L.filter((l) => l[1] === 40).map((l) => l[0]).join("")), 102875); const t = L.map((l) => l[2]); check("TK2015-2 (2)", Math.max(...t) * 100 + Math.min(...t), 17545);
  const A = L.filter((l) => l[2] < 60), Bb = L.filter((l) => l[2] >= 60 && l[2] < 100), C = L.filter((l) => l[2] >= 100).sort((a, b) => b[0] - a[0]); check("TK2015-2 分け", A.length * 1000 + Bb.length * 100 + C.length, 3426);
  const tb = (y, s, l, pre = [], post = []) => title(30, y - 18, s) + table(30, y, [130, ...Array(l.length + pre.length + post.length).fill(110)], ["中学生", "高校生", "合計"].map((h, i) => [h, ...pre.map((q) => (i === 2 ? `@${q[i]}` : q[i])), ...l.map((q) => q[i]), ...post.map((q) => (i === 2 ? `@${q[i]}` : q[i]))]), { size: 22, rowH: 42 });
  await save(DIR, "TK2015-2_書き出し.png", 1060, 640, tb(44, "59人以下：中学生＋8、高校生−3", A, [], [[26, 34, 60]]) + tb(244, "60人〜99人：中学生＋14、高校生−5", Bb, [[14, 45, 59]], [[84, 20, 104]]) + tb(444, "100人以上：中学生−5、高校生＋2", [...C.slice(0, 3), ["…", "…", "…"], ...C.slice(-2)], [], [[45, 52, 97]]) + words(30, 606, "赤い合計は人数が範囲の外なので、数えない", { size: 22, color: RED, weight: 700 }));
}

// ───── 渋渋 2014 大問2：2つの定規 ─────
{
  const as = Array.from({ length: 41 }, (_, i) => i * 3), bs = Array.from({ length: 21 }, (_, i) => i * 7);
  const l1 = as.filter((a) => bs.includes(a + 11)); check("SS2014-2 (1)", l1.length - 1, 5);
  // M と N の交点 P：上からの割合 k で a＋(b−a)k が一定
  const px = (12 * 10) / 33, X = 51 + (77 - 51) * (px / 10); const l2 = as.flatMap((a) => bs.filter((b) => Math.abs(a + (b - a) * (px / 10) - X) < 1e-9).map((b) => [a, b])); check("SS2014-2 (2)", l2.length - 2, 5);
  let n = 0; for (let i = 1; i <= 40; i++) for (let j = 1; j <= 20; j++) if ((i * 3 + j * 7) * 5 === 205) n += (41 - i) * (21 - j); check("SS2014-2 (3)", n, 1232);
  const k = 6.6, x = (v) => 60 + v * k; const ruler = (list, col) => line(x(0), 60, x(120), 60, { width: 3 }) + line(x(0), 320, x(140), 320, { width: 3 }) + as.map((a) => line(x(a), 54, x(a), 60, { width: 1.5, color: GRAY })).join("") + bs.map((b) => line(x(b), 320, x(b), 328, { width: 1.5, color: GRAY })).join("") + list.map(([a, b]) => line(x(a), 60, x(b), 320, { color: col(a), width: 3 }) + bold(x(a), 34, a, { size: 20, color: col(a) }) + bold(x(b), 348, b, { size: 20, color: col(a) })).join("");
  await save(DIR, "SS2014-2_平行な線.png", 1060, 380, ruler(l1.map((a) => [a, a + 11]), (a) => (a === 3 ? RED : BLUE)));
  await save(DIR, "SS2014-2_Pを通る線.png", 1060, 380, ruler(l2, (a) => (a === 51 || a === 63 ? RED : BLUE)) + dot(x(X), 60 + 26 * px, 8, INK) + bold(x(X) + 34, 60 + 26 * px - 4, "P"));
  const bar = (y, cells, c, w, s) => Array.from({ length: cells }, (_, i) => rect(60 + i * w, y, w, 44, i < c ? YL : "#fff", GRAY, 2)).join("") + words(60, y - 20, s, { weight: 700 });
  await save(DIR, "SS2014-2_置き方.png", 1060, 250, bar(50, 20, 5, 46, "下の定規：20区間のうち、続いた5区間（35cm）を選ぶ") + arrow(300, 72, 960, 72, { color: RED }) + words(60, 124, "左はしは1番目から16番目まで → 20−5＋1＝16通り", { weight: 700, color: RED }) + words(60, 175, "同じように、上の定規：40区間のうち、続いた2区間（6cm）", { weight: 700 }) + words(60, 215, "→ 40−2＋1＝39通り", { weight: 700, color: RED }));
}

// ───── 渋渋 2023 大問4：ア＋イ×ウ＋エ×オ×カ ─────
{
  const v = (p) => p[0] + p[1] * p[2] + p[3] * p[4] * p[5]; const six = perms([1, 2, 3, 4, 5, 6], 6);
  const a1 = [...new Set(six.filter((p) => p[0] === 6 && p[1] === 1 && v(p) % 2).map(v))].sort((a, b) => a - b); check("SS2023-4 (1)", Number(a1.join("")), 3549);
  const a2 = perms([1, 2, 3, 4, 5, 6, 7, 8], 6).filter((p) => p[0] % 2 === 0 && v(p) % 2).map(v); check("SS2023-4 (2)", a2.reduce((m, q) => Math.max(m, q), 0) - a2.reduce((m, q) => Math.min(m, q), 999), 326);
  const l3 = six.filter((p) => (p[3] * p[4] * p[5]) % 4 === 0 && v(p) % 2 === 0); check("SS2023-4 (3)", new Set(l3.map(v)).size, 7);
  const key = (p) => [p[0], [p[1], p[2]].sort().join("×"), [p[3], p[4], p[5]].sort().join("×")]; const m = new Map(l3.map((p) => [key(p).join("|"), [...key(p), v(p)]])); const rows = [...m.values()].sort((a, b) => (a[0] % 2 === 0) - (b[0] % 2 === 0) || a[0] - b[0]);
  const seen = new Set(); check("SS2023-4 (3)行", rows.length, 9);
  await save(DIR, "SS2023-4_3の表.png", 1060, 600, table(30, 20, [220, 130, 200, 230, 220], [["分け方", "ア", "イ×ウ", "エ×オ×カ", "A"], ...rows.map((r) => { const d = seen.has(r[3]); seen.add(r[3]); return [r[0] % 2 ? "両方が奇数" : "両方が偶数", r[0], r[1], r[2], d ? `${r[3]}（2回目）` : `@${r[3]}`]; })], { size: 23 }));
}

// ───── 灘 2014 第2日 大問4：2乗を14でわったあまり ─────
{
  const r = Array.from({ length: 10 }, (_, d) => (d * d) % 14); const v = (n) => Number([...String(n)].map((c) => r[c]).join("")); const all = Array.from({ length: 9000 }, (_, i) => i + 1000);
  check("ND2014-4 (2)", all.filter((n) => v(n) === n).length, 192); check("ND2014-4 (3)", all.filter((n) => v(n) < n).length, 848); check("ND2014-4 (4)", all.filter((n) => v(n) > n).length, 7960);
  await save(DIR, "ND2014-4_数字の変化.png", 1080, 270, r.map((q, d) => { const c = q === d ? BL : q < d ? OL : "#fff"; const x = 30 + d * 103; return rect(x, 20, 92, 60, c) + bold(x + 46, 50, d, { size: 28 }) + arrow(x + 46, 86, x + 46, 120) + bold(x + 46, 146, q, { size: 28, color: q > 9 ? RED : INK }); }).join("") + rect(30, 190, 34, 34, BL) + words(76, 207, "変わらない") + rect(260, 190, 34, 34, OL) + words(306, 207, "小さくなる（4だけ）") + words(590, 207, "5と9は11になり、けたがふえる", { color: RED, weight: 700 }) + words(30, 248, "白は大きくなる", { size: 21 }));
  const k4 = [0, 1, 2, 3].map((i) => all.filter((n) => { const s = String(n); return v(n) < n && [...s].findIndex((c) => r[c] !== Number(c)) === i; }).length); check("ND2014-4 分け", Number(k4.join("")), 5121929648);
  const F = [["4", "8", "8", "8"], ["3", "4", "8", "8"], ["3", "4", "4", "8"], ["3", "4", "4", "4"]];
  await save(DIR, "ND2014-4_初めて4.png", 1080, 350, ["千", "百", "十", "一"].map((s, i) => bold(90 + i * 120, 24, s)).join("") + F.map((f, a) => f.map((c, i) => rect(36 + i * 120, 46 + a * 74, 108, 60, i === a ? OL : i < a ? BL : "#fff") + bold(90 + i * 120, 76 + a * 74, i === a ? "4" : `${c}通り`, { size: i === a ? 28 : 22 })).join("") + words(550, 76 + a * 74, f.filter((_, i) => i !== a).join("×") + `＝${k4[a]}個`, { weight: 700, size: 26 })).join("") + words(810, 100, "青＝変わらない数字", { size: 21 }) + words(810, 135, "白＝5と9以外の8通り", { size: 21 }));
}

// ───── 灘 2005 第2日 大問4：時計の針 ─────
{
  const L = tuples(6, 4).map((t) => t.map((e) => e + 1)).filter((t) => t.reduce((a, e) => a + (e % 2 ? -e : e) + 12, 0) % 12 === 0);
  const ev = L.filter((t) => t.every((e) => e % 2 === 0)), od = L.filter((t) => t.every((e) => e % 2)); const l3 = L.filter((t) => t[0] === 2 && t[3] % 2);
  check("ND2005-4 (1)", ev.length, 11); check("ND2005-4 (2)", od.length, 19); check("ND2005-4 (3)", l3.length, 14);
  const gr = (l) => { const m = new Map(); l.forEach((t) => { const k = [...t].sort().join("・"); m.set(k, (m.get(k) ?? 0) + 1); }); return [...m]; };
  const rows = [...gr(ev).map(([k, n]) => ["(1) 偶数だけ", k, [...k].reduce((a, c) => a + (Number(c) || 0), 0), n]), ...gr(od).map(([k, n]) => ["(2) 奇数だけ", k, [...k].reduce((a, c) => a + (Number(c) || 0), 0), n])];
  await save(DIR, "ND2005-4_和が12と24.png", 1060, 440, table(30, 20, [260, 330, 180, 230], [["", "4つの目", "和", "並べ方"], ...rows.map((x) => [x[0], x[1], x[2], `@${x[3]}通り`])], { size: 24 }));
  const pr = [[2, 4], [4, 6], [6, 8]].map(([e, s]) => { const o = [1, 3, 5].flatMap((a) => [1, 3, 5].filter((b) => a + b === s).map((b) => [a, b])); return [`${e}の目`, `2＋${e}＝${s}`, o.map((q) => q.join("と")).join("、"), `@${o.length}通り`]; });
  await save(DIR, "ND2005-4_3の表.png", 1060, 264, table(30, 20, [230, 260, 340, 170], [["もう1つの偶数", "右回りの合計", "奇数2つ（出た順）", "通り"], ...pr], { size: 24 }));
}

// ───── 灘 2009 第2日 大問2：↗と↘の並べ方 ─────
{
  const pat = (n, u0 = true) => perms(Array.from({ length: n }, (_, i) => i + 1), n).filter((p) => p.every((v, i) => !i || (v > p[i - 1]) === ((i % 2 === 1) === u0)));
  check("ND2009-2 (1)", pat(4).length, 5); check("ND2009-2 (2)", pat(5).length, 16); check("ND2009-2 (2)(i)", pat(5).filter((p) => p[1] === 5).length, 8); check("ND2009-2 (3)", pat(6).length, 61);
  const zig = (x, y, n, big, k = 74, h = 70) => { const P = (i) => [x + i * k, y + (i % 2 ? 0 : h)]; return Array.from({ length: n - 1 }, (_, i) => seg(P(i), P(i + 1), GRAY, 4)).join("") + Array.from({ length: n }, (_, i) => node(...P(i), i === big ? n : "", { fill: i === big ? OL : "#fff" })).join(""); };
  await save(DIR, "ND2009-2_5の場所.png", 1060, 300, [[1, "5が左から2番目"], [3, "5が左から4番目"]].map(([b, s], i) => title(60 + i * 530, 30, s) + zig(90 + i * 530, 90, 5, b) + (i ? words(590, 215, "左右を逆にすると、2番目の形と同じ", { weight: 700 }) : words(60, 215, "左：残り4つのどれでも → 4通り", { weight: 700 }) + words(60, 250, "右の3つ：↗↘ だから 2通り", { weight: 700 })) + words(60 + i * 530, 285, i ? "8通り" : "4×2＝8通り", { weight: 700, color: RED })).join(""));
  const by = [1, 3, 5].map((i) => pat(6).filter((p) => p[i] === 6).length); check("ND2009-2 (3)分け", Number(by.join("")), 252016);
  await save(DIR, "ND2009-2_6の場所.png", 1060, 440, [[1, "左の1つ：5通り　右の4つ：(1)の5通り", "5×5＝25通り"], [3, "左の3つの選び方10通り×↗↘が2通り　右の2つは1通り", "10×2＝20通り"], [5, "左の5つ：(2)(ii)と同じ", "16通り"]].map(([b, s, t], i) => zig(50, 40 + i * 140, 6, b, 66, 60) + words(440, 50 + i * 140, s, { size: 21, weight: 700 }) + words(440, 92 + i * 140, t, { weight: 700, color: RED, size: 26 })).join(""));
}

// ───── 灘 2006 第2日 大問4：箱とボールの輪 ─────
{
  const cyc = (p) => { const s = new Set(); let n = 0; p.forEach((_, i) => { if (s.has(i)) return; n++; let j = i; while (!s.has(j)) { s.add(j); j = p[j]; } }); return n; }; const all = perms([0, 1, 2, 3], 4);
  check("ND2006-4 (1)", all.length, 24); check("ND2006-4 (2)", all.filter((p) => cyc(p) === 1).length, 6); check("ND2006-4 (3)", all.filter((p) => cyc(p) % 2 === 0).length, 12);
  const Q = [[50, 50], [170, 50], [170, 170], [50, 170]];
  const draw = (ox, p) => p.map((q, i) => { const [a, b] = [Q[i], Q[q]]; if (i === q) return `<path d="M ${ox + a[0] - 12} ${a[1] + 23} c -26 44 50 44 24 0" fill="none" stroke="${RED}" stroke-width="3"/>`; const [dx, dy] = [b[0] - a[0], b[1] - a[1]], d = Math.hypot(dx, dy), [ux, uy] = [dx / d, dy / d]; const m = p[q] === i ? 9 : 0; return arrow(ox + a[0] + ux * 28 - uy * m, a[1] + uy * 28 + ux * m, ox + b[0] - ux * 28 - uy * m, b[1] - uy * 28 + ux * m, { color: BLUE }); }).join("") + Q.map((a, i) => node(ox + a[0], a[1] , i + 1, { fill: YL })).join("");
  const T = [[[1, 2, 3, 0], "輪が1つ", "Aが全部取る", "6通り"], [[1, 2, 0, 3], "輪が2つ（3つと1つ）", "Bが勝つ", "4×2＝8通り"], [[1, 0, 3, 2], "輪が2つ（2つずつ）", "Bが勝つ", "3通り"], [[0, 1, 2, 3], "輪が4つ", "Bが勝つ", "1通り"]];
  check("ND2006-4 31", all.filter((p) => cyc(p) === 2 && p.some((v, i) => v === i)).length, 8); check("ND2006-4 22", all.filter((p) => cyc(p) === 2 && !p.some((v, i) => v === i)).length, 3);
  await save(DIR, "ND2006-4_輪の形.png", 1080, 380, T.map(([p, a, b, c], i) => draw(20 + i * 268, p) + bold(130 + i * 268, 276, a, { size: 21 }) + bold(130 + i * 268, 310, b, { size: 21, color: i ? RED : BLUE }) + bold(130 + i * 268, 346, c)).join(""));
}

// ───── 筑駒 2011 大問2：玉を3個取り出す操作 ─────
{
  const res = new Map(); let st = new Map([["2,2,2,2,2", new Set([""])]]);
  for (let t = 1; t <= 10; t++) { const nx = new Map(); for (const [k, hs] of st) { const c = k.split(",").map(Number); const push = (d, w) => { const q = d.join(","); if (!nx.has(q)) nx.set(q, new Set()); hs.forEach((h) => nx.get(q).add(h + w)); }; for (let a = 0; a < 5; a++) if (c[a] === 2) for (let b = 0; b < 5; b++) if (b !== a && c[b]) { const d = [...c]; d[b]--; push(d, "1"); } for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let e = b + 1; e < 5; e++) if (c[a] && c[b] && c[e]) { const d = [...c]; d[a]--; d[b]--; d[e]--; push(d, "3"); } } st = nx; for (const [k, hs] of st) { const n = k.split(",").reduce((a, v) => a + Number(v), 0); res.set(`${t}:${n}`, (res.get(`${t}:${n}`) ?? new Set())); hs.forEach((h) => res.get(`${t}:${n}`).add(`${h}|${k}`)); } }
  const T = (n) => Array.from({ length: 10 }, (_, i) => i + 1).filter((t) => res.has(`${t}:${n}`)).join(""); check("TK2011-2 (1)", Number(T(4)), 246); check("TK2011-2 (2)", Number(T(0)), 46);
  const h3 = [...new Set([...res.get("4:2")].filter((s) => s.endsWith("|0,0,0,1,1")).map((s) => s.split("|")[0]))]; check("TK2011-2 (3)", h3.length, 3); check("TK2011-2 (3)最後", h3.every((h) => h[3] === "3") ? 1 : 0, 1);
  const ch = (y, vs, hi = []) => vs.map((v, i) => node(60 + i * 130, y, v, { r: 28, fill: hi.includes(i) ? OL : "#fff" }) + (i ? arrow(94 + (i - 1) * 130, y, 28 + i * 130, y) + words(60 + (i - 0.5) * 130, y - 26, `−${vs[i - 1] - v}`, { size: 21, color: vs[i - 1] - v === 3 ? RED : BLUE, weight: 700, ...M }) : "")).join("");
  await save(DIR, "TK2011-2_最後の2回.png", 1060, 260, ch(60, ["…", 6, 3, 0].map((v, i) => (i ? v : 9)), [1, 2, 3]).replace(">9<", ">…<").replace(">−3<", "><") + words(520, 44, "3個の色が全部ちがわないと、0個にならない", { weight: 700, size: 22 }) + words(520, 78, "その前も3個へる回でなければならない", { weight: 700, size: 22, color: RED }) + ch(180, [4, 3], []) + words(290, 165, "1個へる回のあとは、同じ色の2個が残る", { weight: 700, size: 22, color: BLUE }) + words(290, 199, "→ 残りの3個は「ちがう3色」にならない", { size: 22 }));
  await save(DIR, "TK2011-2_3つの順.png", 1060, 300, [...h3].sort().reverse().map((h, r) => { let v = 10; return ch(60 + r * 90, [10, ...[...h].map((c) => (v -= Number(c)))], [3, 4]); }).join("") + words(650, 60, "最後は 5→2 と決まる", { weight: 700, color: RED }) + words(650, 100, "はじめの3回は 1・1・3 の並べかえ", { size: 22 }));
}

// ───── 灘 2011 第2日 大問5：かけて6でわったあまり ─────
{
  const x = (t) => new Set([1, 2, 3, 4, 5].map((v) => t.reduce((a, e) => (a * (e + 1)) % 6, v))).size; const c = [1, 2, 3, 4, 5].map((k) => tuples(6, 3).filter((t) => x(t) === k).length); check("ND2011-5 (1)", c[4], 8); check("ND2011-5 (2)", c[2], 56); check("ND2011-5 (3)", c[0], 133); check("ND2011-5 x=2", c[1], 19);
  const rem = (m) => [1, 2, 3, 4, 5].map((v) => (v * m) % 6).join("・");
  await save(DIR, "ND2011-5_4つの種類.png", 1060, 320, table(30, 20, [380, 180, 280, 160], [["3つの目の積", "例", "できる5個の数", "x"], ["2でも3でもわり切れない", "積が5", rem(5), "@5"], ["2だけでわり切れる", "積が2", rem(2), "@3"], ["3だけでわり切れる", "積が3", rem(3), "@2"], ["6でわり切れる", "積が6", rem(6), "@1"]], { size: 24 }));
  const w = 1000 / 216; let X = 30; await save(DIR, "ND2011-5_216の中身.png", 1060, 170, [[c[4], "x＝5", GL], [c[2], "x＝3", YL], [c[1], "x＝2", BL], [c[0], "x＝1", OL]].map(([n, s, f]) => { const g = rect(X, 50, n * w, 70, f) + (n < 10 ? bold(X + n * w / 2, 146, "8", { color: RED }) + bold(X + n * w / 2 + 6, 28, s, { size: 20 }) : n < 30 ? bold(X + n * w / 2, 28, s, { size: 22 }) + bold(X + n * w / 2, 85, n, { color: RED }) : bold(X + n * w / 2, 85, `${s}：${n}通り`, { color: RED })); X += n * w; return g; }).join(""));
}

// ───── 筑駒 2023 大問2：となりとの差をとる ─────
{
  const dn = (a) => a.slice(1).map((v, i) => Math.abs(v - a[i])); const last = (a) => (a.length > 1 ? last(dn(a)) : a[0]); const nums = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i); const dg = (n) => [...String(n)].map(Number);
  const l9 = nums(100, 999).filter((n) => last(dg(n)) === 9), l8 = nums(100, 999).filter((n) => last(dg(n)) === 8), q8 = nums(1000, 9999).filter((n) => last(dg(n)) === 8);
  check("TK2023-2 (2)", l9.reduce((a, b) => a * 1000 + b, 0), 900990); check("TK2023-2 (3)", l8.length, 9); check("TK2023-2 (4)", q8.length, 26); check("TK2023-2 (1)", Number(nums(100, 999).filter((n) => dn(dg(n)).join("") === "89").join("")), 190809);
  const tri = (ox, oy, a) => { let g = "", r = a, k = 0; for (;;) { g += r.map((v, i) => rect(ox + i * 76 + k * 38, oy + k * 58, 62, 46, k === 0 ? YL : "#fff", INK, 2) + bold(ox + i * 76 + k * 38 + 31, oy + k * 58 + 23, v)).join(""); if (r.length === 1) return g; r = dn(r); k++; } };
  await save(DIR, "TK2023-2_1と2の図.png", 1060, 200, [[1, 9, 0], [8, 0, 9], [9, 0, 0], [9, 9, 0]].map((a, i) => tri(24 + i * 264, 18, a)).join(""));
  const rows = [[8, 0], [0, 8], [9, 1], [1, 9]].map((d) => { const o = l8.filter((n) => dn(dg(n)).join() === d.join()); return [d.join("と"), o.join("・"), `@${o.length}個`]; });
  await save(DIR, "TK2023-2_3の表.png", 1060, 320, table(30, 20, [240, 520, 240], [["2段目", "1段目（3けたの整数）", "個数"], ...rows], { size: 24 }));
  const pad = (a) => a.join(""); const mids = tuples(10, 3).filter((t) => last(t) === 8); check("TK2023-2 (4)中", mids.length, 12);
  const cnt = mids.map((t) => [pad(t), q8.filter((n) => dn(dg(n)).join("") === pad(t))]); check("TK2023-2 (4)和", cnt.reduce((a, c) => a + c[1].length, 0), 26);
  await save(DIR, "TK2023-2_4の表.png", 1060, 430, [cnt.slice(0, 6), cnt.slice(6)].map((l, c) => table(30 + c * 510, 20, [110, 290, 90], [["2段目", "1段目（4けたの整数）", "個数"], ...l.map(([k, o]) => [k, o.join("・"), `@${o.length}個`])], { size: 21 })).join(""));
}

// ───── 筑駒 2019 大問2：2回なぞる線 ─────
{
  const grid = (w, h) => { const e = []; for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) { if (x < w) e.push([[x, y], [x + 1, y]]); if (y < h) e.push([[x, y], [x, y + 1]]); } return e; };
  const deg = (es) => { const m = {}; es.forEach((e) => e.forEach((p) => (m[p] = (m[p] ?? 0) + 1))); return m; };
  const choose = (n, k, s = 0) => (k ? Array.from({ length: n - s }, (_, i) => s + i).flatMap((i) => choose(n, k - 1, i + 1).map((r) => [i, ...r])) : [[]]);
  const sol = (w, h, k) => { const e = grid(w, h); return choose(e.length, k).filter((c) => Object.values(deg([...e, ...c.map((i) => e[i])])).every((d) => d % 2 === 0)); };
  const draw = (ox, oy, w, h, u, c, dots = true) => { const e = grid(w, h), d = deg(e); return e.map(([a, b], i) => seg([ox + a[0] * u, oy + a[1] * u], [ox + b[0] * u, oy + b[1] * u], c.includes(i) ? RED : GRAY, c.includes(i) ? 8 : 3)).join("") + (dots ? Object.entries(d).filter(([, v]) => v % 2).map(([p]) => { const [x, y] = p.split(",").map(Number); return disc([ox + x * u, oy + y * u], 8, BLUE); }).join("") : ""); };
  const [a, b, c] = [sol(3, 1, 2), sol(2, 2, 4), sol(3, 2, 5)]; check("TK2019-2 (1)", a.length, 2); check("TK2019-2 (2)", b.length, 7); check("TK2019-2 (3)", c.length, 9);
  await save(DIR, "TK2019-2_奇数の点.png", 1060, 260, draw(40, 60, 3, 1, 80, []) + draw(420, 40, 2, 2, 72, []) + draw(720, 40, 3, 2, 72, []) + bold(160, 215, "図形3：4つ") + bold(492, 215, "図形4：4つ") + bold(828, 215, "図形5：6つ") + words(40, 245, "青い点＝線が3本集まる点（奇数の点）", { size: 21, color: BLUE, weight: 700 }));
  await save(DIR, "TK2019-2_図形3の2通り.png", 1060, 150, a.map((s, i) => draw(60 + i * 480, 30, 3, 1, 90, s) + bold(60 + i * 480 + 350, 75, ["イとケ", "オとカ"][i], { color: RED })).join(""));
  check("TK2019-2 (1)順", grid(3, 1)[a[0][0]][0][1], 0);
  await save(DIR, "TK2019-2_図形4の7通り.png", 1060, 340, b.map((s, i) => draw(50 + (i % 4) * 260, 30 + Math.floor(i / 4) * 160, 2, 2, 60, s)).join("") + words(830, 250, "赤い線を2回なぞる", { size: 21, color: RED, weight: 700 }));
  await save(DIR, "TK2019-2_図形5の9通り.png", 1060, 490, c.map((s, i) => draw(60 + (i % 3) * 340, 30 + Math.floor(i / 3) * 155, 3, 2, 58, s)).join(""));
}

// ───── 灘 2009 第2日 大問3：番号以下のカードを裏返す ─────
{
  const f = (t) => [1, 2, 3, 4, 5, 6].map((c) => t.filter((e) => e + 1 >= c).length % 2); const T = tuples(6, 3);
  check("ND2009-3 (2)", T.filter((t) => f(t).join("") === "111000").length, 16); const l = T.filter((t) => f(t).reduce((a, b) => a + b, 0) === 3); check("ND2009-3 (3)", l.length, 52);
  const row = (x, y, r, s) => r.map((v, i) => rect(x + i * 50, y, 42, 54, v ? RL : "#fff", INK, 2) + bold(x + i * 50 + 21, y + 27, v ? "赤" : "白", { size: 20, color: v ? RED : INK })).join("") + words(x + 316, y + 27, s, { weight: 700, size: 22 });
  await save(DIR, "ND2009-3_1の色.png", 1060, 260, [1, 2, 3, 4, 5, 6].map((i) => bold(243 + (i - 1) * 50, 22, i, { size: 21 })).join("") + [[[0], "1の目"], [[0, 2], "3の目"], [[0, 2, 5], "6の目"]].map(([t, s], i) => words(60, 71 + i * 70, `${s}のあと`, { weight: 700, size: 22 }) + row(222, 44 + i * 70, f(t), "")).join("") + words(560, 71, "1だけ裏返す", { size: 22 }) + words(560, 141, "1・2・3を裏返す", { size: 22 }) + words(560, 211, "全部を裏返す", { size: 22 }));
  const tr = [...new Set(l.filter((t) => new Set(t).size === 3).map((t) => [...t].sort().join("")))]; check("ND2009-3 組", tr.length, 6);
  await save(DIR, "ND2009-3_3種類の6組.png", 1060, 260, tr.map((k, i) => row(30 + (i % 2) * 530, 24 + Math.floor(i / 2) * 78, f([...k].map(Number)), [...k].map((q) => Number(q) + 1).join("・"))).join(""));
}

// ───── 筑駒 2025 大問1：3の倍数になる置き方 ─────
{
  const cn = (r) => Object.values(r.reduce((m, v) => ((m[v] = (m[v] ?? 0) + 1), m), {})); let [n1, n2, n3] = [0, 0, 0]; const by = [0, 0, 0];
  const five = tuples(3, 5).filter((t) => t.reduce((a, b) => a + b, 0) % 3 === 0 && cn(t).every((c) => c <= 3));
  for (let a = 0; a < 3; a++) for (const [i, u, e] of tuples(3, 3)) { if (!i && !e) n1 += 1; const k = (6 - a - u) % 3; if (cn([i, u, e]).some((c) => c > 2) || (i + u + e) % 3) continue; n2++; n3 += five.filter((t) => t[2] === k).length; }
  check("TK2025-1 (1)", n1, 9); check("TK2025-1 (2)", n2, 18); check("TK2025-1 (3)", n3, 420); five.forEach((t) => by[t[2]]++); check("TK2025-1 キ", Number(by.join("")), 262222);
  const B2 = (x, y, s, c) => rect(x, y, 80, 54, c) + bold(x + 40, y + 27, s, { size: 26 });
  await save(DIR, "TK2025-1_3本の列.png", 1060, 270, B2(230, 24, "ア", YL) + ["イ", "ウ", "エ"].map((s, i) => B2(130 + i * 100, 104, s, i === 1 ? OL : BL)).join("") + ["オ", "カ", "キ", "ク", "ケ"].map((s, i) => B2(30 + i * 100, 184, s, i === 2 ? OL : GL)).join("") + words(590, 60, "たての列：ア＋ウ＋キ", { weight: 700 }) + words(590, 130, "横の列：イ＋ウ＋エ", { weight: 700 }) + words(590, 210, "下の列：オ＋カ＋キ＋ク＋ケ", { weight: 700 }) + words(590, 245, "オレンジは2つの列に入る", { size: 21, color: ORANGE, weight: 700 }));
  const keys = [[0, 0, 0, 1, 2], [0, 1, 1, 2, 2], [0, 0, 2, 2, 2], [0, 0, 1, 1, 1]]; const m = (k, c) => five.filter((t) => t[2] === c && [...t].sort().join("") === k.join("")).length;
  const rows = keys.map((k) => [k.map((v) => [9, 7, 8][v]).join("・"), ...[1, 2, 0].map((c) => m(k, c))]);
  await save(DIR, "TK2025-1_3の表.png", 1060, 380, table(30, 20, [370, 210, 210, 210], [["下の5枚の組", "キ＝7", "キ＝8", "キ＝9"], ...rows, ["合計", ...[1, 2, 0].map((c) => `@${by[c]}通り`)]], { size: 24 }));
}

// ───── 灘 2018 第2日 大問1：タイルA・B・C ─────
{
  // C は 10cm の正方形の枠（左はし c マス目）に、直角の角 o（0=左上 1=右上 2=右下 3=左下）で入る。マスを4つの三角（N E S W）に分けて重なりを調べる
  const full = "NESW", H = ["NW", "NE", "SE", "SW"]; const CELL = [[0, 0], [0, 1], [1, 1], [1, 0]];
  const cov = (c, o) => { const s = []; [0, 1, 2, 3].forEach((k) => { const [r, q] = CELL[k]; const part = k === o ? full : (k + 2) % 4 === o ? "" : H[o]; [...part].forEach((d) => s.push(`${r},${q + c},${d}`)); }); return s; };
  const tile = (W, need) => { const cs = Array.from({ length: W - 1 }, (_, c) => [0, 1, 2, 3].map((o) => [c, o])).flat(); const out = []; cs.forEach((a, i) => cs.slice(i + 1).forEach((b) => { const s = new Set([...cov(...a), ...cov(...b)]); if (s.size < 16) return; let [f, h, ok] = [0, 0, true]; for (let r = 0; r < 2; r++) for (let c = 0; c < W; c++) { const left = [...full].filter((d) => !s.has(`${r},${c},${d}`)).join(""); if (left.length === 4) f++; else if (left.length === 2 && left !== "NS" && left !== "EW") h++; else if (left.length) ok = false; } const [nA, nB] = need; if (ok && f >= nB && h + 2 * (f - nB) === nA) out.push([a, b, count2(f, nB) * 2 ** (f - nB)]); })); return out; };
  const count2 = (n, k) => (k === 0 || k === n ? 1 : count2(n - 1, k - 1) + count2(n - 1, k));
  const sum = (l) => l.reduce((a, t) => a + t[2], 0);
  check("ND2018-1 (3)前", sum(tile(3, [0, 2])), 4); check("ND2018-1 (3)後", sum(tile(3, [4, 0])), 18); const T4 = tile(4, [4, 2]); check("ND2018-1 (4)", T4.length, 26);
  const kind = ([[c], [d]]) => (c === d ? 0 : Math.abs(c - d) === 2 ? 1 : 2); check("ND2018-1 (4)分け", Number([0, 1, 2].map((k) => T4.filter((t) => kind(t) === k).length).join("")), 6164);
  const draw = (x, y, W, ts, u = 46) => rect(x, y, W * u, 2 * u, "#fff") + ts.slice(0, 2).map(([c, o], i) => { const q = [[0, 0], [2, 0], [2, 2], [0, 2]].map(([a, b]) => [x + (a + c) * u, y + b * u]); return poly([q[o], q[(o + 1) % 4], q[(o + 3) % 4]], i ? YL : OL); }).join("") + Array.from({ length: W - 1 }, (_, i) => line(x + (i + 1) * u, y, x + (i + 1) * u, y + 2 * u, { color: GRAY, width: 1.5, dash: "4 6" })).join("") + line(x, y + u, x + W * u, y + u, { color: GRAY, width: 1.5, dash: "4 6" });
  const T3 = tile(3, [4, 0]); const sl = T3.filter((t) => kind(t) === 2), sq = T3.filter((t) => kind(t) === 0); check("ND2018-1 ずれ", sl.length * 10 + sq.length, 24);
  await save(DIR, "ND2018-1_3のC.png", 1060, 270, [...sq, ...sl].map((t, i) => draw(24 + i * 174, 50, 3, t, 50)).join("") + title(24, 24, "正方形を作る：4通り") + title(720, 24, "ずれて並ぶ：2通り") + words(24, 190, "残り2ますは A2枚ずつ → 2×2＝4通り", { size: 22, weight: 700 }) + words(24, 225, "4×4＝16通り", { size: 24, weight: 700, color: RED }) + words(720, 190, "残りはAの半分のます4つ", { size: 22, weight: 700 }) + words(720, 225, "1通りずつ → 2通り", { size: 24, weight: 700, color: RED }));
  const pick = (k, n) => T4.filter((t) => kind(t) === k).slice(0, n);
  await save(DIR, "ND2018-1_4のC.png", 1060, 440, [["正方形を作る", "場所3通り×向き2通り", "6通り"], ["左の10cmと右の10cmに1枚ずつ", "向きが4通り×4通り", "16通り"], ["ずれて並ぶ", "2通り×場所2通り", "4通り"]].map(([a, b, c], k) => pick(k, 2).map((t, i) => draw(24 + i * 220, 24 + k * 140, 4, t)).join("") + words(480, 44 + k * 140, a, { weight: 700 }) + words(480, 78 + k * 140, b, { size: 22 }) + words(900, 62 + k * 140, c, { weight: 700, color: RED, size: 27 })).join(""));
}

// ───── 灘 2024 第2日 大問5：3×3の的 ─────
{
  const all = perms([1, 2, 3, 4, 5, 6, 7, 8, 9], 5); // A, C, E, G, I
  const ok = all.filter(([a, c, e, g, i]) => a + e + i === 10 && c + e + g === 10); check("ND2024-5 (1)ア", ok.filter((t) => t[2] === 5).length * 24, 192); check("ND2024-5 (1)イ", ok.length * 24, 1152);
  const LS = perms([0, 1, 2], 3).map((p) => p.map((c, r) => r * 3 + c)); let n = 0; const rec = (a, used) => { if (a.length === 9) { if (LS.filter((l) => a[l[0]] + a[l[1]] + a[l[2]] === 10).length > 1) n++; return; } for (let v = 1; v < 10; v++) if (!(used & (1 << v))) rec([...a, v], used | (1 << v)); }; rec([], 0); check("ND2024-5 (2)", n, 10368);
  const rows = [1, 2, 3, 4, 5, 6].map((e) => { const s = 10 - e; const p = []; for (let a = 1; a * 2 < s; a++) if (a !== e && s - a !== e && s - a < 10) p.push(`{${a}, ${s - a}}`); const c = ok.filter((t) => t[2] === e).length; return [e, s, p.join(" ") || "−", c ? `@${c}通り` : "0通り"]; });
  await save(DIR, "ND2024-5_Eごとの表.png", 1060, 420, table(30, 20, [130, 200, 420, 250], [["E", "残り2つの和", "使える組", "A・I・C・Gの入れ方"], ...rows], { size: 23 }));
  const g = (x, y, a, b) => Array.from({ length: 9 }, (_, i) => { const [p, q] = [a.includes(i), b.includes(i)]; return rect(x + (i % 3) * 44, y + Math.floor(i / 3) * 44, 44, 44, p && q ? OL : p ? YL : q ? BL : "#fff", INK, 2); }).join("");
  const at = (c) => { const l = LS.filter((s) => s.includes(c)); check(`ND2024-5 重なり${c}`, l.length, 2); return l; };
  await save(DIR, "ND2024-5_重なるます.png", 1060, 370, title(30, 28, "オレンジ＝2人が両方当てたます（9通り）") + Array.from({ length: 9 }, (_, c) => g(30 + (c % 5) * 205, 56 + Math.floor(c / 5) * 155, ...at(c))).join("") + words(850, 270, "黄＝太郎だけ", { size: 21 }) + words(850, 305, "青＝次郎だけ", { size: 21 }));
}

// ───── 渋幕 2015 大問2：席がえと輪 ─────
{
  const cyc = (p) => { const s = new Set(), o = []; p.forEach((_, i) => { if (s.has(i)) return; let [j, k] = [i, 0]; while (!s.has(j)) { s.add(j); j = p[j]; k++; } if (k > 1) o.push(k); }); return o; }; const mv = (p) => cyc(p).reduce((a, k) => a + k + 1, 0); const P6 = perms([0, 1, 2, 3, 4, 5], 6);
  // 図2：座席①〜⑥に D E B F C A。人 i が行く座席
  const to = [..."ABCDEF"].map((c) => "DEBFCA".indexOf(c)); check("SB2015-2 (1)", mv(to), 8); check("SB2015-2 (2)", P6.filter((p) => mv(p) === 4).length, 40); const six = P6.filter((p) => mv(p) === 6); check("SB2015-2 (3)", six.length, 189); check("SB2015-2 5人", six.filter((p) => cyc(p).length === 1).length, 144);
  const ring = (cx, cy, r, L, c) => L.map((_, i) => { const n = L.length, a = on(cx, cy, r, i / n), b = on(cx, cy, r, (i + 1) / n); const [dx, dy] = [b[0] - a[0], b[1] - a[1]], d = Math.hypot(dx, dy), [ux, uy] = [dx / d, dy / d], m = n === 2 ? 10 : 0; return arrow(a[0] + ux * 30 - uy * m, a[1] + uy * 30 + ux * m, b[0] - ux * 30 - uy * m, b[1] - uy * 30 + ux * m, { color: BLUE }); }).join("") + L.map((s, i) => node(...on(cx, cy, r, i / L.length), s, { fill: c })).join("");
  const walk = (i) => { const o = []; let j = i; do { o.push("ABCDEF"[j]); j = to[j]; } while (j !== i); return o; };
  await save(DIR, "SB2015-2_2つの輪.png", 1060, 270, ring(160, 145, 82, walk(0), YL) + ring(440, 145, 82, walk(1), BL) + words(600, 90, "矢印＝だれの席へ行くか", { weight: 700 }) + words(600, 135, "3人の輪が2つ", { weight: 700, color: RED }) + words(600, 180, "1つの輪に 3＋1＝4回", { weight: 700 }));
  const w = walk(0); const steps = [["はじめ", [...w], ""], [`1回目：${w[2]}が待機場所へ`, [w[0], w[1], ""], w[2]], [`2回目：${w[1]}が${w[2]}の席へ`, [w[0], "", w[1]], w[2]], [`3回目：${w[0]}が${w[1]}の席へ`, ["", w[0], w[1]], w[2]], [`4回目：${w[2]}が${w[0]}の席へ`, [w[2], w[0], w[1]], ""]];
  await save(DIR, "SB2015-2_4回の動き.png", 1060, 420, bold(424, 24, `${w[0]}の席`, { size: 21 }) + bold(524, 24, `${w[1]}の席`, { size: 21 }) + bold(624, 24, `${w[2]}の席`, { size: 21 }) + bold(780, 24, "待機場所", { size: 21 }) + steps.map(([s, a, q], r) => words(30, 76 + r * 74, s, { weight: 700, size: 22 }) + a.map((c, i) => rect(384 + i * 100, 50 + r * 74, 80, 52, c ? YL : "#fff") + bold(424 + i * 100, 76 + r * 74, c)).join("") + circle(780, 76 + r * 74, 28, q ? OL : "#fff") + bold(780, 76 + r * 74, q)).join(""));
  await save(DIR, "SB2015-2_6回の2つ.png", 1060, 290, ring(150, 130, 84, ["", "", "", "", ""], YL) + ring(520, 130, 60, ["", ""], YL) + ring(660, 130, 60, ["", ""], BL) + bold(150, 262, "5人の輪：5＋1＝6回") + bold(590, 244, "2人の輪が2つ：3＋3＝6回"));
}

// ───── 渋幕 2022 大問2：色の切り替えの規則 ─────
{
  const F = tuples(4, 4), ap = (f, n) => [0, 1, 2, 3].map((c) => { let v = c; for (let i = 0; i < n; i++) v = f[v]; return v; });
  check("SB2022-2 (1)", F.filter((f) => new Set(ap(f, 1)).size === 4).length, 24); check("SB2022-2 (2)", F.filter((f) => ap(f, 2).join() === "0,1,2,3").length, 10); check("SB2022-2 (3)", F.filter((f) => ap(f, 3).every((v) => v === 0) && !ap(f, 2).every((v) => v === 0) && !ap(f, 1).every((v) => v === 0)).length, 6);
  const N = ["赤", "青", "黄", "緑"], C = [RL, BL, "#fff3a8", NL]; const Q = [[60, 60], [190, 60], [60, 170], [190, 170]];
  const nd = (x, y, i) => node(x, y, N[i], { fill: C[i], r: 26, size: 22 }); const self = (x, y) => `<path d="M ${x - 14} ${y - 24} c -22 -40 50 -40 28 0" fill="none" stroke="${INK}" stroke-width="3"/>`;
  const both = (a, b) => arrow(a[0] + 32, a[1], b[0] - 32, b[1], { both: true });
  await save(DIR, "SB2022-2_2回で元.png", 1060, 330, [[0, "全部が自分へ", "1通り"], [1, "1組が入れかえ", "6通り"], [2, "2組が入れかえ", "3通り"]].map(([k, s, t], i) => { const ox = 30 + i * 340; const q = Q.map(([x, y]) => [ox + x, y + 10]); return (k > 0 ? both(q[0], q[1]) : self(...q[0]) + self(...q[1])) + (k > 1 ? both(q[2], q[3]) : self(...q[2]) + self(...q[3])) + q.map((p, j) => nd(...p, j)).join("") + bold(ox + 125, 250, s) + bold(ox + 125, 290, t, { color: RED }); }).join(""));
  await save(DIR, "SB2022-2_3回で赤.png", 1060, 220, [1, 2, 3].map((c, i) => nd(70 + i * 150, 100, c) + arrow(102 + i * 150, 100, 188 + i * 150, 100)).join("") + self(520, 100) + nd(520, 100, 0) + words(600, 80, "青は3回で赤になる", { weight: 700 }) + words(600, 120, "青・黄・緑の並べ方は6通り", { weight: 700, color: RED }) + words(40, 180, "赤まで矢印3本の色があるのは、1列に並ぶときだけ", { size: 22 }));
}

// ───── 灘 2025 第2日 大問5：上の2つから下の数を作る ─────
{
  const op = (a, b) => (a + b > 9 ? a + b - 9 : a + b), dn = (a) => a.slice(1).map((v, i) => op(a[i], v));
  const s1 = tuples(10, 4).filter((t) => dn([3, ...t]).join("") === "1927"); check("ND2025-5 (1)", s1.length, 2); check("ND2025-5 (1)答", Number(s1[0].join("")), 7207);
  const got = new Set(tuples(10, 5).map((t) => dn(t).join(""))); check("ND2025-5 (3)", 10000 - got.size, 252);
  const no = tuples(10, 4).map((t) => t.join("")).filter((k) => !got.has(k));
  const tri = (ox, oy, rows, hi = "0", u = 66) => rows.map((r, y) => r.map((v, i) => { const x = ox + i * u + y * u / 2, Y = oy + y * 72; return (y ? line(x, Y, x - u / 2, Y - 72, { color: GRAY, width: 2 }) + line(x, Y, x + u / 2, Y - 72, { color: GRAY, width: 2 }) : "") ; }).join("")).join("") + rows.map((r, y) => r.map((v, i) => node(ox + i * u + y * u / 2, oy + y * 72, v, { fill: String(v) === hi ? OL : "#fff", r: 23, size: 22 })).join("")).join("");
  const top = [2, 0, 0, 0, 2, 1]; check("ND2025-5 (2)", Number(dn(dn(top)).join("")), 2025);
  await save(DIR, "ND2025-5_1と2の図.png", 1060, 260, title(40, 26, "(1)") + tri(60, 84, [[3, 7, 2, "0", 7], [1, 9, 2, 7]], "x") + title(500, 26, "(2)") + tri(540, 70, [top, dn(top), dn(dn(top))]) + words(40, 220, "0は9でもよい", { size: 22, color: RED, weight: 700 }));
  const rows = [["0・B・0・D", "Bは0でない", "9×10＝90", no.filter((k) => k[0] === "0" && k[1] !== "0" && k[2] === "0").length], ["A・0・C・0", "Cは0でない", "10×9＝90", no.filter((k) => k[1] === "0" && k[2] !== "0" && k[3] === "0").length], ["0・B・C・0", "BもCも0でなく、BとCがちがう", "9×8＝72", no.filter((k) => k[0] === "0" && k[1] !== "0" && k[2] !== "0" && k[3] === "0").length]]; check("ND2025-5 (3)行", rows.reduce((a, r) => a + r[3], 0), 252);
  await save(DIR, "ND2025-5_作れない形.png", 1060, 264, table(30, 20, [240, 430, 200, 130], [["A・B・C・D", "条件", "計算", "個数"], ...rows.map((r) => [r[0], r[1], r[2], `@${r[3]}個`])], { size: 23 }));
}

// ───── 灘 2012 第2日 大問5：兄と弟の道順 ─────
{
  const map = (ox, bro, want, s) => { const n = Array.from({ length: 5 }, () => Array(5).fill(0)); n[0][0] = 1; const [X, Y] = [(x) => ox + x * 82, (y) => 420 - y * 82]; let g = "", f = ""; const seen = (x, y) => bro && bro[x + y] && x + y > 0 && x + y < 8 && (bro[x + y][0] === x || bro[x + y][1] === y);
    for (let k = 0; k < 5; k++) g += line(X(k), Y(0), X(k), Y(4), { color: "#ccc", width: 2 }) + line(X(0), Y(k), X(4), Y(k), { color: "#ccc", width: 2 });
    for (let t = 1; t <= 8; t++) for (let x = 0; x < 5; x++) { const y = t - x; if (y < 0 || y > 4) continue; n[x][y] = seen(x, y) ? 0 : (x ? n[x - 1][y] : 0) + (y ? n[x][y - 1] : 0); }
    for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) f += seen(x, y) ? bold(X(x), Y(y), "×", { color: RED, size: 34 }) : n[x][y] ? node(X(x), Y(y), n[x][y], { r: 21, size: 21, fill: x + y === 8 ? OL : "#fff", stroke: BLUE }) : "";
    check(`ND2012-5 ${s}`, n[4][4], want); return g + (bro && s === "(3)" ? path(bro.map(([x, y]) => [X(x) - 6, Y(y) + 6]), ORANGE, 5, "2 10") : "") + f + bold(X(0) - 34, Y(0) + 24, "A") + bold(X(4) + 34, Y(4) - 24, "B"); };
  const b4 = [[4, 4], [3, 4], [2, 4], [1, 4], [1, 3], [1, 2], [1, 1], [0, 1], [0, 0]];
  await save(DIR, "ND2012-5_1と3の道順.png", 1060, 480, title(60, 30, "(1) 全部の道") + map(80, null, 70, "(1)") + title(580, 30, "(3) 弟が見えない道") + map(620, b4, 8, "(3)"));
}

// ───── 筑駒 2021 大問3：真上から見た、たて長の長方形 ─────
await save(DIR, "TK2021-3_6枚の面.png", 1060, 290, [["外がわの面 4枚", [[0, 1], [1, 2], [2, 3], [3, 0]]], ["ななめの面 2枚", [[0, 2], [1, 3]]]].map(([s, L], i) => { const P = [[80, 60], [220, 60], [220, 200], [80, 200]].map(([x, y]) => [x + i * 300, y]); return rect(...P[0], 140, 140, "#fff", GRAY, 2) + L.map(([a, b]) => seg(P[a], P[b], i ? RED : BLUE, 6)).join("") + P.map((p) => disc(p, 9, INK)).join("") + bold(150 + i * 300, 245, s); }).join("") + words(640, 90, "真上から見た図", { weight: 700 }) + words(640, 130, "線の1本が、たて長の長方形1枚", { size: 22 }) + words(640, 170, "4＋2＝6枚", { weight: 700, color: RED, size: 27 }));

// ───── 灘 2018 第2日 大問3：各位の和で並べた数 ─────
{
  const comp = (n) => (n === 0 ? [""] : Array.from({ length: Math.min(9, n) }, (_, i) => i + 1).flatMap((d) => comp(n - d).map((r) => d + r))); const L = (n) => comp(n).map(Number).sort((a, b) => a - b); const seq = Array.from({ length: 11 }, (_, i) => L(i + 1)).flat();
  check("ND2018-3 (4)", seq.indexOf(1111111111) + 1, 1022); check("ND2018-3 (5)", seq[2017], 121111211); check("ND2018-3 第10", L(10).length, 511); check("ND2018-3 第11", L(11).length, 1021);
  const cn = (n, k) => L(n).filter((v) => String(v).length === k).length;
  await save(DIR, "ND2018-3_1の表.png", 1060, 420, table(30, 20, [230, ...Array(6).fill(110), 110], [["和＼けた", 1, 2, 3, 4, 5, 6, "合計"], ...[1, 2, 3, 4, 5, 6].map((n) => [n, ...[1, 2, 3, 4, 5, 6].map((k) => { const v = cn(n, k); return !v ? "" : n > 4 || (n === 4 && k > 2) ? `@${v}` : v; }), L(n).length])], { size: 24 }));
  const small = L(3), big = L(4); const Y3 = (i) => 60 + i * 80 + 20, Y4 = (i) => 40 + i * 44;
  const ord = [...big.filter((v) => v % 10 === 1), ...big.filter((v) => v % 10 !== 1)];
  await save(DIR, "ND2018-3_対応.png", 1060, 420, ord.map((v, i) => { const one = v % 10 === 1; const t = one ? Math.floor(v / 10) : v - 1; return line(250, Y4(i), 520, Y3(small.indexOf(t)), { color: one ? RED : BLUE, width: 2.5 }) + rect(110, Y4(i) - 18, 136, 36, one ? RL : BL, INK, 2) + bold(178, Y4(i), v, { size: 22 }); }).join("") + small.map((v, i) => rect(524, Y3(i) - 20, 120, 40, YL, INK, 2) + bold(584, Y3(i), v, { size: 22 })).join("") + words(110, 398, "第4部分列（8個）", { size: 21, weight: 700 }) + words(510, 398, "第3部分列（4個）", { size: 21, weight: 700 }) + words(690, 110, "赤：一の位の1を取りのぞく", { size: 22, color: RED, weight: 700 }) + words(690, 260, "青：一の位を1小さくする", { size: 22, color: BLUE, weight: 700 }));
  const back = seq.slice().reverse(); const at = (v) => back.indexOf(v) + 1; check("ND2018-3 後ろ", at(121111211), 26);
  await save(DIR, "ND2018-3_後ろから.png", 1060, 380, table(30, 20, [330, 460, 210], [["数", "説明", "後ろから"], ["11111111111", "11けた（1個）", at(11111111111)], ["2111111111〜1111111112", "10けた（2が1つ。10個）", `${at(2111111111)}〜${at(1111111112)}`], ["311111111", "9けたでいちばん大きい", at(311111111)], ["221111111〜211111112", "9けた、先頭が2（8個）", `${at(221111111)}〜${at(211111112)}`], ["131111111", "9けた、先頭が13", at(131111111)]], { size: 22 }));
}

// ───── 灘 2021 第2日 大問4：3枚のカードの並べかえ ─────
{
  const op = { A: ([a, b, c]) => b + c + a, B: ([a, b, c]) => c + a + b, C: ([a, b, c]) => b + a + c, D: ([a, b, c]) => a + c + b }; const go = (n) => { const o = []; const f = (s, w) => { if (w.length === n) { if (s === "123") o.push(w); return; } if (w && s === "123") return; for (const k of "ABCD") f(op[k](s), w + k); }; f("123", ""); return o; };
  const five = go(5), ab = (w) => [...w].filter((c) => c < "C").length; check("ND2021-4 (2)", go(3).length, 8); check("ND2021-4 (3)", five.length, 96); check("ND2021-4 (4)", five.filter((w) => ab(w) === 5).length, 2); check("ND2021-4 (5)", five.filter((w) => [1, 3].includes(ab(w))).length, 94);
  const N = { 123: [300, 50], 132: [130, 130], 312: [470, 130], 213: [130, 270], 231: [470, 270], 321: [300, 350] }; const E = []; for (const a in N) for (const b in N) if (a < b && Object.values(op).some((f) => f(a) === b)) E.push([a, b]); check("ND2021-4 線", E.length, 12);
  await save(DIR, "ND2021-4_つながり.png", 1060, 410, E.map(([a, b]) => seg(N[a], N[b], a === "123" || b === "123" ? ORANGE : GRAY, a === "123" || b === "123" ? 5 : 3)).join("") + Object.entries(N).map(([k, [x, y]]) => rect(x - 46, y - 24, 92, 48, k === "123" ? OL : k === "321" ? BL : YL) + bold(x, y, k)).join("") + words(610, 80, "オレンジ：もとの並び", { weight: 700, size: 23 }) + words(610, 130, "黄：もとの並びとつながる「となり」4つ", { weight: 700, size: 23 }) + words(610, 180, "青：つながらない「むかい」1つ", { weight: 700, size: 23 }) + words(610, 250, "となり → となり2つ・むかい・もと", { size: 22 }) + words(610, 290, "むかい → となり4つ", { size: 22 }));
  let [t, m] = [4, 0]; const c = [[t, m]]; for (let i = 0; i < 3; i++) { [t, m] = [t * 2 + m * 4, t]; c.push([t, m]); } check("ND2021-4 表", c[3][0], 96);
  await save(DIR, "ND2021-4_回数の表.png", 1060, 220, table(30, 20, [200, 130, 200, 230, 240], [["", "1回後", "2回後", "3回後", "4回後"], ["となり", 4, "4×2＝8", "8×2＋4×4＝32", "@32×2＋8×4＝96"], ["むかい", 0, "4", "8", "32"]], { size: 23 }));
}

// ───── 灘 2008 第2日 大問5・灘 2023 第2日 大問2：正三角形の方眼 ─────
{
  const pts = ([i, j, o]) => (o ? [[i + 1, j], [i, j + 1], [i + 1, j + 1]] : [[i, j], [i + 1, j], [i, j + 1]]); const nx = ([i, j, o]) => (o ? [[i, j, 0], [i + 1, j, 0], [i, j + 1, 0]] : [[i, j, 1], [i - 1, j, 1], [i, j - 1, 1]]);
  const lat = (ox, oy, u) => ([i, j]) => [+(ox + (i + j / 2) * u).toFixed(1), +(oy - j * u * 0.866).toFixed(1)]; const st = [0, 0, 0]; const cen = (c, P) => { const p = pts(c).map(P); return [0, 1].map((k) => +((p[0][k] + p[1][k] + p[2][k]) / 3).toFixed(1)); };
  const loops = (n) => { const o = []; const go = (p) => { const l = p.at(-1); if (p.length === n) { if (nx(l).some((c) => c.join() === "0,0,0")) o.push(p); return; } for (const c of nx(l)) if (!p.some((q) => q.join() === c.join())) go([...p, c]); }; go([st]); return o; };
  const [l2, l4, l6, l8, l10, l12] = [2, 4, 6, 8, 10, 12].map(loops); check("ND2008-5 (1)", l2.length + l4.length + l6.length, 9); check("ND2008-5 (3)", l10.length, 30); check("ND2008-5 (4)", l12.length, 24); check("ND2008-5 8回", l8.length, 0);
  const uniq = (ls) => [...new Map(ls.map((l) => [l.map(String).sort().join("|"), l])).values()];
  const loop = (l, ox, oy, u) => { const P = lat(ox, oy, u); const cn = {}; l.forEach((c) => pts(c).forEach((v) => (cn[v] = (cn[v] ?? 0) + 1))); return l.map((c) => poly(pts(c).map(P), c.join() === "0,0,0" ? YL : "#dcebfb", GRAY, 2)).join("") + path([...l, l[0]].map((c) => cen(c, P)), BLUE, 4) + Object.entries(cn).filter(([, v]) => v >= (l.length === 6 ? 6 : 5)).map(([k]) => disc(P(k.split(",").map(Number)), 8, RED)).join("") + bold(...cen(st, P), "①", { size: 22 }); };
  const u6 = uniq(l6); check("ND2008-5 6回の輪", u6.length, 3);
  await save(DIR, "ND2008-5_6回の道.png", 1060, 320, u6.map((l, i) => loop(l, 160 + i * 320, 180, 80)).join("") + words(60, 300, "①の3つの頂点のどれかを、ぐるっと回る。右回りと左回りがある", { weight: 700 }));
  const u12 = uniq(l12); check("ND2008-5 12回の輪", u12.length, 12); const cnt = (l) => { const m = {}; l.forEach((c) => pts(c).forEach((v) => (m[v] = (m[v] ?? 0) + 1))); return Object.entries(m).filter(([, v]) => v >= 5).map(([k]) => k.split(",").map(Number)); };
  const up = (l) => { const q = cnt(l); const [a, b, c] = q; return [a, b, c].filter((p) => p[1] === Math.min(a[1], b[1], c[1])).length === 2; }; const g = [u12.filter(up), u12.filter((l) => !up(l))]; check("ND2008-5 向き", g[0].length * 10 + g[1].length, 66);
  const inR = (l) => { return Math.max(...l.map((c) => Math.max(...pts(c).map((p) => Math.abs(p[0] + p[1] / 2) + Math.abs(p[1]))))); }; const best = (a) => [...a].sort((p, q) => inR(p) - inR(q))[0];
  await save(DIR, "ND2008-5_12回の輪.png", 1060, 420, g.map((a, i) => { const l = best(a); const xs = l.flatMap((c) => pts(c).map((p) => p[0] + p[1] / 2)), ys = l.flatMap((c) => pts(c).map((p) => p[1])); const u = 72; return loop(l, 180 + i * 330 - ((Math.min(...xs) + Math.max(...xs)) / 2) * u, 180 + ((Math.min(...ys) + Math.max(...ys)) / 2) * u * 0.866, u); }).join("") + bold(180, 390, "上向きの三角形をかこむ", { size: 22 }) + bold(510, 390, "下向きの三角形をかこむ", { size: 22 }) + words(710, 130, "赤い3点をかこむ12マス", { weight: 700 }) + words(710, 170, "①になれるのは、上向きの6マス", { size: 22 }) + words(710, 230, "2種類×6マス×回る向き2", { weight: 700 }) + words(710, 270, "＝24通り", { weight: 700, color: RED, size: 27 }));

  const eg = (c) => pts(c).flatMap((p, a, all) => all.slice(a + 1).map((q) => [p, q])).filter(([p, q]) => p[1] !== q[1]).map((e) => e.map(String).sort().join("|"));
  const roll = (n) => { let r = [[st]]; for (let i = 0; i < n; i++) r = r.flatMap((p) => nx(p.at(-1)).map((c) => [...p, c])); return r.map((p) => [p, new Set(p.flatMap(eg))]); };
  const mx = (r) => { const m = Math.max(...r.map((q) => q[1].size)); return r.filter((q) => q[1].size === m); }; const [m3, m4] = [mx(roll(3)), mx(roll(4))]; check("ND2023-2 (2)", m3[0][1].size * 10 + m3.length, 72); check("ND2023-2 (3)", m4[0][1].size * 100 + m4.length, 810);
  const name = (p) => p.slice(1).map((c, i) => (Math.abs(c[1] - p[i][1]) ? "横" : "な")).map((v, i) => { const [a, b] = [pts(p[i]).map(String), pts(p[i + 1]).map(String)]; const s = a.filter((k) => b.includes(k)).map((k) => Number(k.split(",")[1])); return s[0] === s[1] ? "横" : "な"; }).join("・");
  const pic = ([p, set], ox, oy, u) => { const cs = p.flatMap((c) => pts(c).map((q) => [q[0] + q[1] / 2, q[1]])); const mid = (k) => (Math.min(...cs.map((c) => c[k])) + Math.max(...cs.map((c) => c[k]))) / 2; const P = lat(ox - mid(0) * u, oy + mid(1) * u * 0.866, u); return p.map((c) => poly(pts(c).map(P), c.join() === "0,0,0" ? YL : "#f3f6fa", "#bbb", 2)).join("") + [...set].map((e) => { const [a, b] = e.split("|").map((k) => P(k.split(",").map(Number))); return seg(a, b, INK, 5); }).join("") + p.slice(1).map((c, i) => { const [a, b] = [cen(p[i], P), cen(c, P)]; return arrow(...a, ...b, { color: BLUE, width: 2 }); }).join(""); };
  const ord = [...m4].sort((a, b) => name(b[0]).localeCompare(name(a[0]))); const nc = Object.entries(ord.reduce((o, q) => ((o[name(q[0])] = (o[name(q[0])] ?? 0) + 1), o), {})); check("ND2023-2 (3)分け", nc.reduce((a, [, v]) => a + v, 0), 10); check("ND2023-2 種類", nc.length, 3);
  await save(DIR, "ND2023-2_3回の7cm.png", 1060, 300, m3.map((q, i) => pic(q, 170 + i * 320, 125, 84) + bold(170 + i * 320, 270, name(q[0]))).join("") + words(640, 80, "黄色＝はじめの面、青い矢印＝転がす向き", { size: 20 }) + words(640, 130, "2＋2＋1＋2＝7cm", { weight: 700, color: RED, size: 27 }));
  await save(DIR, "ND2023-2_4回の8cm.png", 1080, 470, ord.map((q, i) => pic(q, 110 + (i % 5) * 214, 100 + Math.floor(i / 5) * 232, 56) + bold(110 + (i % 5) * 214, 212 + Math.floor(i / 5) * 232, name(q[0]), { size: 19 })).join(""));
}

// ───── 灘 2017 第2日 大問5：4枚のカードの操作 ─────
{
  const op = { A: ([a, b, c, d]) => b + a + c + d, B: ([a, b, c, d]) => b + c + a + d, C: ([a, b, c, d]) => b + c + d + a }; const seqs = (n) => (n ? seqs(n - 1).flatMap((w) => ["A", "B", "C"].map((k) => w + k)) : [""]); const run = (w, s = "1234") => [...w].reduce((q, k) => op[k](q), s);
  const W = seqs(3), end = W.map((w) => run(w)); check("ND2017-5 ア", Number(run("ACB")), 3412); const hd = [4, 3, 2, 1].map((c) => end.filter((s) => s[0] === String(c)).length); check("ND2017-5 イ", Number(hd.join("")), 6696);
  const cnt = {}; end.forEach((s) => (cnt[s] = (cnt[s] ?? 0) + 1)); check("ND2017-5 ウ", Number(Object.keys(cnt).filter((k) => cnt[k] > 1).sort().join("")), 213423142341); check("ND2017-5 24通り", Object.keys(cnt).length, 24);
  const back = (s) => W.filter((w) => run(w, s) === "1234").length; const ways = Object.keys(cnt).map((s) => [s, cnt[s], back(s)]); check("ND2017-5 (3)", ways.reduce((a, x) => a + x[1] * x[2], 0), 31); check("ND2017-5 (2)", ways.filter((x) => x[0][0] === "2").reduce((a, x) => a + x[1] * x[2], 0), 11);
  const two = ["A", "B", "C"].map((a) => [`1回目 ${a}`, ...["A", "B", "C"].map((b) => { const s = run(a + b); return s; })]);
  const [cw, ch] = [190, 62]; await save(DIR, "ND2017-5_2回後の表.png", 1060, 300, ["A", "B", "C"].map((b, j) => bold(300 + j * cw, 34, `2回目 ${b}`, { size: 22 })).join("") + two.map((r, i) => bold(110, 90 + i * ch, r[0], { size: 22 }) + r.slice(1).map((s, j) => rect(205 + j * cw, 60 + i * ch, cw, ch, "#fff", GRAY, 2) + [...s].map((c, k) => bold(300 + j * cw + (k - 1.5) * 30, 91 + i * ch, c, { size: 24, color: k === 1 ? RED : INK })).join("")).join("")).join("") + words(800, 90, "赤＝2番目のカード", { weight: 700, color: RED, size: 22 }) + words(800, 130, "次の操作で必ず", { size: 22 }) + words(800, 162, "左はしに来る", { size: 22 }) + words(205, 278, "赤の数：1が2つ、2が3つ、3が2つ、4が2つ", { size: 22, weight: 700 }));
  const f = (s) => { const x = ways.find((q) => q[0] === s); return [s, `${x[1]}通り`, `${x[2]}通り`, `@${x[1] * x[2]}`]; }; const sp = ["2134", "2314", "2341", "3124", "4123"]; check("ND2017-5 ほか", ways.filter((x) => !sp.includes(x[0])).every((x) => x[1] * x[2] === 1) ? 19 : 0, 19);
  await save(DIR, "ND2017-5_3の表.png", 1060, 440, table(30, 20, [330, 240, 240, 190], [["3回後の並び", "そこへの行き方", "1234へのもどり方", "積"], ...sp.map(f), ["ほかの19の並び", "1通りずつ", "1通りずつ", "@1ずつ"]], { size: 23 }));
}


console.log(`${count}枚`);
