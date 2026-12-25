// 規則性・条件整理の解説の図（自作）を、算数マスターの 10_条件整理/図/ に書き出す。図の数は計算して答えと照らす。
// 使い方：node scripts/sansu/kaisetsu-jouken.mjs [ファイル名の一部] → npm run sansu
import { check, save, table } from "./mitorizu-tools.mjs";
import { BL, BLUE, GL, GRAY, GREEN, INK, M, NL, OL, ORANGE, RED, YL, arrow, bold, circle, line, node, on, poly, rect, title, words } from "./kaisetsu-tools.mjs";

const DIR = "10_条件整理";
const range = (n, from = 0) => Array.from({ length: n }, (_, i) => i + from);
const same = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want) ? 1 : 0, 1);
const note = (x, y, s, o) => words(x, y, s, { size: 22, ...M, ...o });

// ───── 麻布 2021 大問5：六角形のライト ─────
{
  const next = { 1: [2, 3, 4], 2: [4, 5], 3: [4, 6], 4: [5, 6, 7], 5: [7], 6: [7], 7: [] };
  const push = (s, k) => range(7, 1).filter((i) => s.includes(i) !== (i === k || next[k].includes(i)));
  const at = { 1: [-0.5, -1], 2: [0.5, -1], 3: [-1, 0], 4: [0, 0], 5: [1, 0], 6: [-0.5, 1], 7: [0.5, 1] };
  const lights = (cx, cy, r, on7, hot) =>
    range(7, 1).map((i) => {
      const [x, y] = [cx + at[i][0] * r * Math.sqrt(3), cy + at[i][1] * r * 1.5];
      const p = range(6).map((k) => [+(x + r * Math.sin((k * Math.PI) / 3)).toFixed(1), +(y - r * Math.cos((k * Math.PI) / 3)).toFixed(1)]);
      return poly(p, on7.includes(i) ? YL : "#fff", INK, 2.5) + bold(x, y, i, { size: 22, color: i === hot ? RED : INK });
    }).join("");
  const run = async (name, start, keys, ttl) => {
    let s = start;
    const w = 215;
    let g = title(20, 30, ttl) + lights(105, 140, 32, s) + note(105, 250, "はじめ");
    keys.forEach((k, i) => {
      s = push(s, k);
      const x = 105 + (i + 1) * w;
      g += arrow(x - 124, 140, x - 91, 140, { color: RED }) + lights(x, 140, 32, s, k) + note(x, 250, `${k}を押す`, { color: RED, weight: 700 });
    });
    same(name, s, []);
    await save(DIR, name, 210 + keys.length * w, 285, g);
  };
  await run("AZ2021-5_2だけ点灯.png", [2], [2, 4, 6], "黄色＝点灯。小さい番号から順に消していく");
  await run("AZ2021-5_146が点灯.png", [1, 4, 6], [1, 2, 3, 5, 7], "黄色＝点灯。1→2→3→…の順に「ついていたら押す」");
}

// ───── 武蔵 2023 大問4：キッカーとキーパー ─────
{
  const who = (n, d, round, i) => (Math.floor((round * n + i) / d) % 2 ? "B" : "A");
  const grid = (x, y, n, d, rows) =>
    range(n).map((i) => bold(x + 70 + i * 50, y, "①②③④⑤⑥⑦⑧"[i], { size: 22 })).join("") +
    range(rows).map((r) => words(x + 30, y + 42 + r * 46, `${r + 1}回`, { size: 20, ...M }) + range(n).map((i) => { const k = who(n, d, r, i); return rect(x + 46 + i * 50, y + 20 + r * 46, 48, 44, k === "A" ? YL : BL, GRAY, 1.5) + bold(x + 70 + i * 50, y + 42 + r * 46, k, { size: 22 }); }).join("")).join("");
  await save(DIR, "MS2023-4_8人の表.png", 1000, 290,
    title(250, 30, "△＝4：A・Bは 4＋4＝8球で1周", M) + grid(10, 80, 8, 4, 3) + note(250, 265, "8人で1回もちょうど8球 → 毎回同じ", { color: RED, weight: 700 }) +
    title(745, 30, "△＝3：A・Bは 3＋3＝6球で1周", M) + grid(505, 80, 8, 3, 3) + note(745, 265, "8球と6球がずれる → 相手が変わる", { color: GREEN, weight: 700 }));
  // ①が当たる相手を、もとにもどるまで書く
  const list = [["ア", 3, 1], ["イ", 4, 1], ["ウ", 7, 2], ["エ", 8, 3]].map(([m, n, d]) => {
    let p = 0; const seq = [];
    do { seq.push(p < d ? "A" : "B"); p = (p + n) % (2 * d); } while (p);
    return { m, n, d, seq };
  });
  same("MS2023 (2)Ⅰ", list.filter((l) => l.seq.length % 2).map((l) => l.m), ["イ", "エ"]);
  await save(DIR, "MS2023-4_①の相手.png", 960, 300,
    title(480, 30, "キッカー①の相手を、もとにもどるまで書く", M) +
    list.map((l, i) => {
      const y = 85 + i * 56;
      const even = l.seq.length % 2 === 0;
      return words(30, y, `${l.m}　□＝${l.n}、△＝${l.d}`, { size: 23 }) + l.seq.map((k, j) => rect(300 + j * 58, y - 23, 54, 46, k === "A" ? YL : BL, GRAY, 1.5) + bold(327 + j * 58, y, k)).join("") +
        words(560, y, `${l.seq.length}回でもどる → ${even ? "AとBが同じ数" : "AとBの数がちがう"}`, { size: 23, weight: 700, color: even ? GREEN : RED });
    }).join(""));
  const ok = (n) => range(n - 1, 1).filter((d) => { let p = 0, c = 0; do { c++; p = (p + n) % (2 * d); } while (p); return c % 2 === 0; });
  same("MS2023 (2)Ⅱ", [ok(6), ok(12)], [[2, 4], [4, 8]]);
}

// ───── 武蔵 2018 大問4：3で割って余りが2なら… ─────
{
  const f = (a) => (a % 3 === 2 ? (a + 1) / 3 : a + 1);
  const back = (b) => range(3 * b).filter((a) => a >= 1 && f(a) === b).sort((p, q) => q - p);
  const t1 = back(4), t2 = t1.map(back), t3 = t2.map((l) => l.map(back));
  same("MS2018 (2)", t3.flat(2).sort((a, b) => a - b), [7, 9, 23, 29, 31, 95]);
  let g = title(480, 30, "4 から右へ、逆向きにもどる", M) + note(480, 66, "青＝3倍して1ひく（いつでもできる）", { color: BLUE }) + note(480, 98, "赤＝1ひく（ひいた数が「3で割って余り2」になるときは、できない）", { color: RED });
  let y = 155; const pos1 = [];
  t1.forEach((a, i) => { const ys2 = []; t2[i].forEach((b, j) => { const ys3 = t3[i][j].map((c) => { const yy = y; y += 56; g += node(820, yy, c, { r: 27, fill: YL }); return [yy, c, b]; }); const m = ys3.reduce((s, v) => s + v[0], 0) / ys3.length; ys3.forEach(([yy, c, b2]) => { g += arrow(630, m, 790, yy, { color: c === b2 * 3 - 1 ? BLUE : RED }); }); g += node(600, m, b, { r: 27 }); ys2.push([m, b]); }); const m = ys2.reduce((s, v) => s + v[0], 0) / ys2.length; ys2.forEach(([yy, b]) => { g += arrow(410, m, 570, yy, { color: b === a * 3 - 1 ? BLUE : RED }); }); g += node(380, m, a, { r: 27 }); pos1.push([m, a]); });
  const m = pos1.reduce((s, v) => s + v[0], 0) / pos1.length;
  pos1.forEach(([yy, a]) => { g += arrow(190, m, 350, yy, { color: a === 11 ? BLUE : RED }); });
  await save(DIR, "MS2018-4_逆にたどる.png", 960, y + 10, g + node(160, m, 4, { r: 27, fill: OL }) + note(900, 155, "P", { size: 28, weight: 700, color: RED }));
  const st = (a) => { let k = 0; do { a = f(a); k++; } while (a !== 1); return k; };
  const n10 = range(10, 1), v = n10.map(st);
  check("MS2018 (3)①", v[5], 7); check("MS2018 最大", Math.max(...v), 7);
  check("MS2018 (3)②", st(42), 13); check("MS2018 50以下", Math.max(...range(50, 1).map(st)), 13);
  await save(DIR, "MS2018-4_回数の表.png", 1000, 330,
    title(500, 28, "1 になるまでの回数", M) + table(40, 55, [150, ...n10.map(() => 77)], [["整数", ...n10], ["回数", ...v.map((x) => (x === 7 ? "@7" : x))]]) +
    title(500, 205, "3の倍数は、3回で「3分の1より1大きい数」になる", M) +
    [["42", OL], ["43"], ["44"], ["15", YL], ["16"], ["17"], ["6", YL]].map(([s, c = "#fff"], i) => node(70 + i * 125, 268, s, { r: 28, fill: c }) + (i ? arrow(-23 + i * 125, 268, 38 + i * 125, 268) : "")).join("") + words(860, 268, "あと7回", { size: 23, weight: 700, color: RED }) + note(258, 315, "3回", { color: RED }) + note(633, 315, "3回", { color: RED }));
}

// ───── 麻布 2024 大問4：三角形の段に数を書く ─────
{
  const c = (r, j) => (r - 1) ** 2 + j;
  const tri = (cx, top, h, up, s, fill) => { const w = h / Math.sqrt(3); const p = up ? [[cx, top], [cx - w, top + h], [cx + w, top + h]] : [[cx - w, top], [cx + w, top], [cx, top + h]]; return poly(p.map((q) => q.map((v) => +v.toFixed(1))), fill, INK, 2) + bold(cx, top + h * (up ? 0.64 : 0.36), s, { size: 21 }); };
  const h = 76, w = h / Math.sqrt(3);
  const hot = { 2: OL, 6: OL, 7: NL, 13: NL };
  let g = title(250, 30, "真下の数との差は、段の番号の2倍", M);
  for (const r of [1, 2, 3, 4]) { for (const j of range(2 * r - 1, 1)) g += tri(250 + (j - r) * w, 60 + (r - 1) * h, h, j % 2 === 1, c(r, j), hot[c(r, j)] ?? (j % 2 ? "#fff" : GL)); g += words(470, 60 + (r - 0.5) * h, `${r}段目：右はしは ${r}×${r}＝${r * r}`, { size: 22 }); }
  check("AZ2024-4 差", c(3, 4) - c(2, 3), 4); check("差2", 13 - 7, 6);
  check("(1)", range(25, 1).reduce((s, j) => s + c(13, j), 0), 3925); check("(2)", c(15, 21) + c(16, 22), 464); check("(3)", c(20, 11) + 3 * c(21, 12), 1608); check("オ", c(21, 12), 412);
  await save(DIR, "AZ2024-4_段のきまり.png", 900, 440, g + note(330, 405, "2→6 は差4（2段目×2）、7→13 は差6（3段目×2）", { color: RED, weight: 700 }));
}

// ───── 栄光 2015 大問1：オセロの駒 ─────
{
  const flip = (n, s, k) => { s = [...s]; for (let i = 0; i < k; i++) s[(3 * i) % n] ^= 1; return s; };
  const W = Array(10).fill(0), T = [1, 1, 1, 1, 1, 0, 0, 0, 0, 0];
  const ring = (cx, cy, s, lab, hot = []) => s.map((v, i) => { const [x, y] = on(cx, cy, 92, i / 10); return circle(x, y, 22, v ? "#333" : "#fff", hot.includes(i) ? RED : INK, hot.includes(i) ? 5 : 2.5) + bold(x, y, lab[i], { size: 19, color: v ? "#fff" : INK }); }).join("") + arrow(cx, cy - 158, cx, cy - 120, { color: RED });
  const num = range(10, 1), order = num.map((_, i) => range(10).find((k) => (3 * k) % 10 === i) + 1);
  same("EK2015 1周", flip(10, W, 10), Array(10).fill(1)); same("EK2015 20回", flip(10, W, 20), W);
  const last = flip(10, W, 2015), five = [0, 3, 6, 9, 2]; same("EK2015 ③", range(10).filter((i) => !last[i]), [...five].sort((a, b) => a - b));
  await save(DIR, "EK2015-1_裏返す順.png", 1000, 365,
    title(170, 26, "駒の番号", M) + ring(170, 200, W, num) + title(500, 26, "何回目に裏返すか", M) + ring(500, 200, W, order) + title(830, 26, "(1)③ 2015回のあと", M) + ring(830, 200, last, num, five) + note(500, 345, "10回で全部を1回ずつ。③は、全部黒のあと5回（赤いわく）で白にもどる"));
  const cnt = range(21).map((k) => flip(10, T, k).reduce((a, b) => a + b, 0)); check("EK2015 (2)", Math.max(...cnt), 7); check("12回目", cnt.indexOf(7), 12);
  await save(DIR, "EK2015-1_黒の枚数.png", 1040, 480,
    title(170, 26, "はじめ：黒5枚", M) + ring(170, 200, T, num) + title(520, 26, "10回のあと：全部ぎゃく", M) + ring(520, 200, flip(10, T, 10), num) + title(870, 26, "12回のあと：黒7枚", M) + ring(870, 200, flip(10, T, 12), num, [0, 3]) +
    table(20, 350, [100, ...range(15).map(() => 60)], [["回数", ...range(15)], ["黒", ...cnt.slice(0, 15).map((v) => (v === 7 ? "@7" : v))]]));
}

// ───── 麻布 2013 大問4：コインを順に取る ─────
{
  const hold = (first, step, n) => { const h = first.map(() => 0); let t = 0; for (let i = 0; i < n; i++) h[i % first.length] += t = first[i % first.length] + step * Math.floor(i / first.length); return { h, t }; };
  const gap = (h) => Math.max(...h) - Math.min(...h);
  range(40, 1).forEach((n) => check("(1)の差", gap(hold([1, 3], 4, n).h), n)); check("(1)", hold([1, 3], 4, 31).t, 61);
  check("(2)B", gap(hold([1, 2, 4], 7, 53).h), 87); check("B121", hold([1, 2, 4], 7, 53).t, 121); check("(2)C", gap(hold([1, 2, 4], 7, 87).h), 87); check("C200", hold([1, 2, 4], 7, 87).t, 200);
  await save(DIR, "AZ2013-4_差の表.png", 1040, 440,
    title(520, 28, "取るたびに、持っている枚数と差を書く", M) +
    table(20, 60, [230, ...range(9).map(() => 85)], [["回数", ...range(9, 1)], ["(1) AとBの差", ...range(9, 1).map((n) => gap(hold([1, 3], 4, n).h))], ...range(3).map((k) => [`(2) ${"ABC"[k]}の枚数`, ...range(9, 1).map((n) => hold([1, 2, 4], 7, n).h[k])]), ["(2) 最大と最小の差", ...range(9, 1).map((n) => `@${gap(hold([1, 2, 4], 7, n).h)}`)]], { size: 20, rowH: 54 }) +
    note(520, 415, "(2)の差は3とびで見る：1、7、13…（6ずつ）　2、7、12…（5ずつ）　3、6、9…（3ずつ）", { color: RED, weight: 700 }));
}

// ───── 麻布 2021 大問3：ひし形の紙 ─────
{
  const k = 34, P = (cx, cy) => (u, v) => [cx + (u - v) * k * 0.68, cy + (u + v - 4) * k]; // u・v は 0〜4（1辺を4等分）
  const paper = (cx, cy, fill = "none") => { const p = P(cx, cy); return poly([p(0, 0), p(4, 0), p(4, 4), p(0, 4)], fill); };
  const inner = (cx, cy) => { const p = P(cx, cy); return [1, 2, 3].map((i) => line(...p(i, 0), ...p(i, 4), { color: GRAY, width: 1.5 }) + line(...p(0, i), ...p(4, i), { color: GRAY, width: 1.5 })).join(""); };
  const dx = 6 * k * 0.68, dy = 6 * k, x = 590, y = 190;
  const c = [[x, y], [x + dx, y], [x, y + dy], [x + dx, y + dy]];
  const cell = (cx, cy, r, fill) => poly([[cx, cy - r * k], [cx + r * k * 0.68, cy], [cx, cy + r * k], [cx - r * k * 0.68, cy]], fill);
  const total = 200 * 16 - 370 + 171 * 4; check("AZ2021-3 (1)", 19 * 10 + 9 * 20, 370); check("AZ2021-3 (2)", total / 16, 219.625);
  await save(DIR, "AZ2021-3_16等分.png", 960, 560,
    title(190, 32, "1枚を16こに分ける", M) + paper(190, 230, YL) + inner(190, 230) + paper(190, 230) + note(190, 400, "紙1枚＝16", { weight: 700 }) +
    title(690, 32, "4枚をはると", M) + c.map((q) => paper(...q, "#fffaf0") + inner(...q)).join("") + cell(x + dx / 2, y + dy / 2, 2, NL) + c.map((q) => paper(...q)).join("") +
    cell(x + dx / 2, y, 1, OL) + cell(x + dx / 2, y + dy, 1, OL) + cell(x, y + dy / 2, 1, OL) + cell(x + dx, y + dy / 2, 1, OL) +
    bold(x + dx / 2, y + dy / 2, "4") + [[x + dx / 2, y], [x + dx / 2, y + dy], [x, y + dy / 2], [x + dx, y + dy / 2]].map((q) => bold(...q, 1, { size: 20 })).join("") +
    note(190, 455, "オレンジ＝重なり：1", { color: ORANGE, weight: 700 }) + note(190, 495, "緑＝紙のない所：4", { color: GREEN, weight: 700 }));
}

// ───── 栄光 2024 大問1：となりどうしの積 ─────
{
  const C = (n, i) => range(i).reduce((a, k) => (a * (n - k)) / (k + 1), 1);
  let g = title(330, 26, "文字のままかけていく", M);
  const X = (r, i) => 90 + (i + r / 2) * 170, wid = [60, 90, 150, 320];
  const S = [["ア", "イ", "ウ", "エ"], ["ア×イ", "イ×ウ", "ウ×エ"], ["ア×イ×イ×ウ", "イ×ウ×ウ×エ"], ["ア×イ×イ×イ×ウ×ウ×ウ×エ"]];
  S.forEach((row, r) => row.forEach((s, i) => { const y = 80 + r * 78; if (r < 3) for (const t of [i - 1, i]) if (t >= 0 && t < 3 - r) g += arrow(X(r, i), y + 24, X(r + 1, t), y + 54, { color: GRAY, width: 2 }); g += rect(X(r, i) - wid[r] / 2, y - 23, wid[r], 46, r === 3 ? YL : "#fff", INK, 2) + bold(X(r, i), y, s, { size: 20 }); }));
  // かける回数の三角形
  g += title(970, 26, "1段目の数を、最後に何回かけるか", M);
  for (const n of [1, 3, 5, 7]) range(n + 1).forEach((i) => { const y = 80 + ((n - 1) / 2) * 78; g += node(970 + (i - n / 2) * 62, y, C(n, i), { r: 25, size: 20, fill: n === 3 || n === 7 ? YL : n === 5 ? NL : "#fff" }); if (i === 0) g += words(738 - n * 5, y, `${n + 1}個`, { size: 21, anchor: "end" }); });
  const pow = (l, q) => l.reduce((s, v, i) => { let k = 0; while (v % q === 0) { v /= q; k++; } return s + k * C(l.length - 1, i); }, 0);
  check("(1)ア", 3 * 4 ** 3 * 1 * 2, 384); check("(1)イ", 3 * 8 * 64, 1536); check("(3)", pow([3, 5, 4, 2, 1, 6], 5), 5); check("(4)", pow([1, 2, 3, 4, 5, 6], 2), 26); check("(5)", 35 * 3 + 35 * 2 + 21 + 21, 217);
  await save(DIR, "EK2024-1_かける回数.png", 1250, 370, g);
}

// ───── 武蔵 2024 大問4：列の点数 ─────
{
  const score = (l) => l.slice(1).filter((v, i) => v > l[i]).length;
  const perms = (v) => (v.length ? v.flatMap((a) => perms(v.filter((b) => b !== a)).map((r) => [a, ...r])) : [[]]);
  const l = [1, 3, 2, 4], ins = range(5).map((i) => [...l.slice(0, i), 5, ...l.slice(i)]);
  same("MS2024 (3)", ins.map(score), [2, 2, 3, 2, 3]);
  const place = ["いちばん左", "上がる所", "下がる所", "上がる所", "いちばん右"];
  await save(DIR, "MS2024-4_5を入れる.png", 860, 380,
    title(430, 28, "1 3 2 4（2点）に、いちばん大きい5を入れる", M) +
    ins.map((q, i) => { const y = 80 + i * 58, s = score(q); return words(60, y, place[i], { size: 22 }) + q.map((v, j) => rect(230 + j * 56, y - 23, 50, 46, v === 5 ? OL : "#fff", INK, 2) + bold(255 + j * 56, y, v)).join("") + words(560, y, s === 2 ? "2点のまま" : "1点ふえて 3点", { size: 23, weight: 700, color: s === 2 ? BLUE : RED }); }).join(""));
  const cnt = (n) => { const c = Array(n).fill(0); perms(range(n)).forEach((q) => c[score(q)]++); return c; };
  const t = [3, 4, 5, 6].map(cnt); check("(1)", t[0][1], 4); check("(2)", t[1][1], 11); check("(2)'", t[1][2], 11); check("(4)", t[3][2], 302);
  await save(DIR, "MS2024-4_点数の表.png", 900, 340, title(450, 28, "点数ごとの列の数", M) + table(60, 55, [140, 105, 105, 105, 105, 105, 105], [["", "0点", "1点", "2点", "3点", "4点", "5点"], ...t.map((c, i) => [`A＝${i + 3}`, ...range(6).map((k) => (i === 3 && k !== 2 ? "" : `${(i === 0 && k === 1) || (i === 1 && (k === 1 || k === 2)) || (i === 3 && k === 2) ? "@" : ""}${c[k] ?? ""}`))])], { rowH: 52 }));
}

// ───── 麻布 2019 大問4：3の倍数と7の倍数 ─────
{
  const q = range(9000, 1).filter((v) => v % 3 === 0 || v % 7 === 0), sum = (a, n) => q.slice(a, a + n).reduce((s, v) => s + v, 0);
  check("(1)", sum(0, 9), 105); check("(2)", sum(76, 9), 1701); check("(3)", sum(0, 99), 11550); check("(4)", sum(505, 99), 128205); check("1つずらす", sum(1, 99) - sum(0, 99), 231);
  await save(DIR, "AZ2019-4_9個で1組.png", 1000, 400,
    title(500, 28, "21ごとに同じ並び。1組は9個で、真下の数は21大きい", M) +
    table(20, 55, [130, ...range(9).map(() => 74), 160], [["", ...range(9, 1).map((i) => `${i}番`), "和"], ...[0, 1, 2].map((r) => [`${r + 1}組目`, ...q.slice(r * 9, r * 9 + 9), `@${sum(r * 9, 9)}`]), ["9組目", ...q.slice(72, 81), `@${sum(72, 9)}`]], { rowH: 52, size: 21 }) +
    note(500, 350, "和は1組ごとに 21×9＝189 ずつふえる", { color: RED, weight: 700 }));
}

// ───── 栄光 2020 大問4：○△×のパネル ─────
{
  const mark = (v) => "○△×"[((v % 3) + 3) % 3];
  const grid = (x, y, cols, rows, cell, lab, k = 54) =>
    cols.map((s, i) => bold(x + (i + 0.5) * k, y - 48, "ABCD"[i], { size: 21 }) + (s === "" ? "" : words(x + (i + 0.5) * k, y - 20, s, { size: 20, color: RED, weight: 700, ...M }))).join("") + rows.map((s, i) => bold(x - 62, y + (i + 0.5) * k, "EFGH"[i], { size: 21 }) + (s === "" ? "" : words(x - 26, y + (i + 0.5) * k, s, { size: 20, color: RED, weight: 700, ...M }))).join("") +
    range(16).map((n) => { const [i, j] = [n % 4, Math.floor(n / 4)]; const [s, f = "#fff"] = cell(i, j); return rect(x + i * k, y + j * k, k, k, f, INK, 2) + bold(x + (i + 0.5) * k, y + (j + 0.5) * k, s); }).join("") + note(x + 2 * k, y + 4 * k + 28, lab);
  const c1 = [1, 1, 2, 0], r1 = [2, 2, 0, 1];
  await save(DIR, "EK2020-4_回数をたす.png", 1000, 400,
    title(500, 28, "(1)①　押した回数（赤）をたして、3で割った余りを見る", M) + grid(120, 130, c1, r1, (i, j) => [c1[i] + r1[j], GL], "たした回数") + arrow(370, 240, 430, 240, { color: RED }) + grid(520, 130, c1, r1, (i, j) => [mark(c1[i] + r1[j])], "余り0→○　1→△　2→×"));
  const g1 = ["○○△×", ".△×.", "...△", "...."], a1 = ["○○△×", "△△×○", "××○△", "????"], g2 = [".△○○", "....", "××..", "...○"], a2 = ["△△○○", "????", "××△△", "△△○○"];
  const f = (g, a) => (i, j) => [a[j][i] === "?" ? "？" : a[j][i], g[j][i] === "." ? (a[j][i] === "?" ? GL : YL) : "#fff"];
  await save(DIR, "EK2020-4_横のずれ.png", 1000, 400,
    title(280, 28, "(3)①　Aから　0・0・1・2 のずれ", M) + grid(170, 130, ["+0", "+0", "+1", "+2"], ["", "", "", ""], f(g1, a1), "黄色＝決まる　灰＝決まらない") + title(740, 28, "(3)②　Dから　1・1・0・0 のずれ", M) + grid(630, 130, ["+1", "+1", "+0", "+0"], ["", "", "", ""], f(g2, a2), "黄色＝決まる　灰＝決まらない"));
  await save(DIR, "EK2020-4_○の枚数.png", 1000, 310,
    title(500, 28, "(5)　A〜D の余りの分かれ方で、1だんの○の枚数が決まる", M) +
    table(30, 55, [230, 330, 380], [["A〜Dの余り", "1だんの○の枚数", "4だんの合計"], ["4つとも同じ", "0・4", "0・4・8・12・16"], ["3つと1つ", "0・1・3", "0〜10・12"], ["2つと2つ", "0・2", "0・2・4・6・8"], ["2つ・1つ・1つ", "1・2", "4・5・6・7・8"]], { rowH: 48 }));
  const sums = (v) => [...new Set(v.flatMap((a) => v.flatMap((b) => v.flatMap((c) => v.map((d) => a + b + c + d)))))].sort((a, b) => a - b);
  same("(4)", sums([1, 2]), [4, 5, 6, 7, 8]); same("3と1", sums([0, 1, 3]), [...range(11), 12]); same("(5)", [...new Set([[0, 4], [0, 1, 3], [0, 2], [1, 2]].flatMap(sums))].sort((a, b) => a - b), [...range(11), 12, 16]);
}

// ───── 麻布 2025 大問5：正六角形と棒 ─────
{
  const r = 34, w = r * Math.sqrt(3);
  const pts = (cx, cy) => range(6).map((k) => [+(cx + r * Math.sin((k * Math.PI) / 3)).toFixed(1), +(cy - r * Math.cos((k * Math.PI) / 3)).toFixed(1)]);
  const pic = (x0, y0, rows) => {
    const seen = new Set(); const count = [0, 0]; let g = "", top = "";
    for (const col of [0, 1]) for (const row of range(rows)) { const [cx, cy] = [x0 + (col - row / 2) * w, y0 + row * r * 1.5]; const p = pts(cx, cy); g += poly(p, col ? OL : BL, "none", 0); p.forEach((a, i) => { const b = p[(i + 1) % 6]; const key = [a, b].map((q) => q.map(Math.round).join()).sort().join("/"); if (seen.has(key)) return; seen.add(key); count[col]++; top += line(...a, ...b, { color: col ? RED : BLUE, width: 6 }); }); }
    return { g: g + top, count };
  };
  const p3 = pic(190, 100, 3), p2 = pic(650, 100, 2);
  same("AZ2025 本数", [p3.count, p2.count], [[16, 11], [11, 8]]); check("(1)", 16 + 11 * 4, 60); check("(2)", 4 * 306 + 3 - (11 * 102 + 5), 100);
  const pairs = []; for (let i = 42; i <= 120; i += 3) for (let u = 40; u <= 120; u += 2) if ((11 * i) / 3 + 5 === 4 * u + 3) pairs.push([i, u]); same("(3)", pairs, [[54, 50], [78, 72], [102, 94]]);
  await save(DIR, "AZ2025-5_1列ふやす.png", 960, 320,
    title(210, 28, "3段のとき", M) + p3.g + words(300, 150, "はじめの列 16本", { color: BLUE, weight: 700, size: 22 }) + words(300, 190, "1列ふやす ＋11本", { color: RED, weight: 700, size: 22 }) + title(680, 28, "2段のとき", M) + p2.g + words(755, 125, "はじめの列 11本", { color: BLUE, weight: 700, size: 22 }) + words(755, 165, "1列ふやす ＋8本", { color: RED, weight: 700, size: 22 }) + note(480, 295, "右の列は、左の列とくっつく辺の分だけ、棒が少なくてすむ"));
}

// ───── 麻布 2017 大問6：1と2だけの整数 ─────
{
  const f = (a) => (a.length === 1 ? (a === "1" ? "2" : "1") : a[0] === "1" ? a.slice(1) : f(a.slice(1)).repeat(2));
  const all = (n) => range(2 ** n).map((v) => range(n).map((i) => ((v >> i) & 1) + 1).join(""));
  const upto = (n) => range(n, 1).flatMap(all), sort = (v) => v.sort();
  same("(2)", sort(upto(8).filter((a) => f(a) === "22")), ["122", "21", "212"]); same("(3)", upto(8).filter((a) => f(a) === a), ["2121"]);
  same("(4)", sort(upto(6).filter((a) => f(a).length === 8 && Number(f(a)) % 292 === 0)), ["211112", "211212", "212112", "212212", "22112"]);
  same("例", [f("21112"), f("2211"), f("2112"), f("2212")], ["112112", "1111", "1212", "2222"]);
  await save(DIR, "AZ2017-6_先頭の2.png", 980, 360,
    title(490, 28, "先頭に2が何個ならび、その次の1の右に何があるか", M) +
    table(30, 60, [190, 260, 480], [["先頭の2", "A の形", "［A］"], ["0個", "1 D", "D"], ["1個", "2 1 D", "D D（2個ならぶ）"], ["2個", "2 2 1 D", "D D D D（4個ならぶ）"], ["3個", "2 2 2 1 D", "D が 8個ならぶ"]], { rowH: 50 }) + note(490, 335, "2が1つつくごとに、ならぶ数が2倍になる", { color: RED, weight: 700 }));
}

// ───── 麻布 2022 大問6：手札を捨てる ─────
{
  const s = [0, 0, 0, 0], c = [0, 0, 0, 0], has = [[], [], [], []], drop = [[], [], [], []]; let all = 0, first0 = 0;
  for (const i of range(250, 1)) { const k = (i - 1) % 4; s[k] += i; c[k]++; if (s[k] % 10 === 0) { s[k] = c[k] = 0; drop[k].push(i); } if (!first0 && c.every((v) => !v)) first0 = i; if (c.every((v) => v)) all++; c.forEach((v, j) => { has[j][i] = v > 0; }); }
  check("(1)", drop[1][0], 18); check("(2)", drop[0][0], 29); check("(3)", first0, 39); check("(4)", all, 99); same("40でくり返す", range(40, 41).map((i) => has.map((h) => h[i])), range(40, 1).map((i) => has.map((h) => h[i])));
  const four = range(40, 1).filter((i) => has.every((h) => h[i])); check("40で16回", four.length, 16);
  const X = (i) => 70 + (i - 1) * 25;
  await save(DIR, "AZ2022-6_手札の表.png", 1100, 370,
    title(550, 28, "1〜40のカード。色のついた所＝手札を持っている", M) + range(40, 1).filter((i) => i % 5 === 0 || i === 1).map((i) => note(X(i) + 12, 65, i, { size: 18 })).join("") +
    range(4).map((k) => bold(40, 104 + k * 46, "ABCD"[k]) + range(40, 1).map((i) => rect(X(i), 84 + k * 46, 25, 40, has[k][i] ? [YL, BL, NL, OL][k] : "#fff", GRAY, 1)).join("") + drop[k].filter((i) => i <= 40).map((i) => bold(X(i) + 12, 104 + k * 46, i, { size: 17, color: RED })).join("")).join("") +
    bold(40, 298, "4人", { size: 20 }) + range(40, 1).map((i) => rect(X(i), 280, 25, 34, four.includes(i) ? RED : "#fff", GRAY, 1)).join("") + note(550, 345, `赤い数字＝捨てたカード。4人とも持っているのは 3＋5＋5＋3＝16回`, { weight: 700 }));
}

// ───── 麻布 2019 大問5：円盤とコイン ─────
{
  const spin = (n, k) => { const c = range(n, 1); let a = 0; while (k--) { const b = (a + 1) % n; [c[a], c[b]] = [c[b], c[a]]; a = (a + 2) % n; } return { c, a }; };
  const seven = spin(7, 7); same("(1)", [seven.c, seven.a], [[7, 4, 1, 6, 3, 2, 5], 0]);
  const cyc = (n, s) => { const c = spin(n, n).c; const l = [s]; let p = s; while ((p = c.indexOf(p) + 1) !== s) l.push(p); return l; };
  same("輪", [cyc(7, 1), cyc(7, 2)], [[1, 3, 5, 7], [2, 6, 4]]); check("(2)", 7 * 4, 28); check("(3)", 7 * 12, 84); same("99の輪", [cyc(99, 1).length, cyc(99, 2).length], [50, 49]); check("(4)", 99 * 50 * 49, 242550); same("84回", spin(7, 84), { c: range(7, 1), a: 0 }); same("99の全部", spin(99, 242550), { c: range(99, 1), a: 0 });
  const R = 105, face = (cx, cy, c, hand = true) => circle(cx, cy, R, "#fff") + c.map((v, i) => { const [x, y] = on(cx, cy, R + 2, i / 7); return node(x, y, v, { r: 23, size: 22, fill: v % 2 ? YL : BL }); }).join("") + (hand ? [0, 1].map((i) => arrow(cx, cy, ...on(cx, cy, 72, i / 7))).join("") : "");
  const loop = (cx, cy, l, col) => l.map((v, i) => { const a = on(cx, cy, R, (v - 1) / 7), b = on(cx, cy, R, (l[(i + 1) % l.length] - 1) / 7), d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return arrow(a[0] + u[0] * 26, a[1] + u[1] * 26, b[0] - u[0] * 26, b[1] - u[1] * 26, { color: col, width: 4 }); }).join("");
  await save(DIR, "AZ2019-5_7回で1組.png", 1060, 350,
    title(170, 28, "はじめ", M) + face(170, 190, range(7, 1)) + title(520, 28, "(1)　7回のあと", M) + face(520, 190, seven.c) + title(880, 28, "7回ごとの動き", M) + face(880, 190, range(7, 1), false) + loop(880, 190, [1, 3, 5, 7], ORANGE) + loop(880, 190, [2, 6, 4], BLUE) + note(530, 335, "黄色は 1→3→5→7→1 の4か所、青は 2→6→4→2 の3か所を回る", { weight: 700 }));
}

// ───── 武蔵 2019 大問4：ぬった図のまわりの長さ ─────
{
  const per = (h) => 12 + h[0] + h[5] + h.slice(1).reduce((s, v, i) => s + Math.abs(v - h[i]), 0), area = (h) => h.reduce((a, b) => a + b, 0);
  const all = range(729).map((v) => range(6).map((i) => (Math.floor(v / 3 ** i) % 3) + 1)), set = (l) => [...new Set(l)].sort((a, b) => a - b);
  same("(1)", set(all.filter((h) => area(h) === 17).map(per)), [18, 20]); const f = all.filter((h) => area(h) === 15); same("(2)ア", set(f.map(per)), [18, 20, 22, 24]); check("(2)イ", f.filter((h) => per(h) === 24).length, 6);
  const best = all.filter((h) => per(h) === 26); check("最長", Math.max(...all.map(per)), 26); check("(3)イ", best.length, 13); same("面積ごと", [12, 13, 14].map((a) => best.filter((h) => area(h) === a).length), [4, 6, 3]);
  const k = 38, pic = (x, y, h, hot = []) => range(18).map((n) => { const [i, j] = [n % 6, Math.floor(n / 6)]; const fill = 3 - j <= h[i]; return rect(x + i * k, y + j * k, k, k, fill ? (hot.includes(i) ? OL : BL) : "#fff", GRAY, 1.5); }).join("");
  const A = [2, 3, 3, 3, 3, 3], B = [3, 3, 2, 3, 3, 3], C = [3, 2, 3, 1, 3, 3]; same("図の長さ", [A, B, C].map(per), [18, 20, 24]);
  await save(DIR, "MS2019-4_くぼみ.png", 960, 250,
    [[A, "はし：長さは変わらない", [0], 18], [B, "まん中：1へこむと＋2cm", [2], 20], [C, "(2) へこみ1と2：＋6cm", [1, 3], 24]].map(([h, s, hot, p], i) => title(160 + i * 320, 28, s, { size: 21, ...M }) + pic(46 + i * 320, 60, h, hot) + note(160 + i * 320, 215, `まわり ${p}cm`, { weight: 700, color: RED })).join(""));
  const L = [[3, 1, 3, 1, 3, 3], [1, 3, 1, 3, 1, 3]]; same("(3)ア", L.map((h) => [per(h), area(h)]), [[26, 14], [26, 12]]);
  await save(DIR, "MS2019-4_最長の形.png", 960, 250,
    title(160, 28, "基本：3・1・3・1・3", { size: 21, ...M }) + pic(46, 60, [3, 1, 3, 1, 3, 0]) + note(160, 215, "のこり1列を入れる", { weight: 700 }) + L.map((h, i) => title(480 + i * 320, 28, `面積が最も${i ? "小さい" : "大きい"}例`, { size: 21, ...M }) + pic(366 + i * 320, 60, h, i ? [0] : [5]) + note(480 + i * 320, 215, `${area(h)}cm²・まわり 26cm`, { weight: 700, color: RED })).join(""));
}

// ───── 麻布 2016 大問6：正方形を9等分してぬる ─────
{
  const op = (g, o) => range(g.length * 3).map((i) => range(g.length * 3).map((j) => (g[Math.floor(i / 3)][Math.floor(j / 3)] ? ((i % 3) + (j % 3)) % 2 === (o === "A" ? 1 : 0) ? 1 : 0 : 0)));
  const white = (g) => { const n = g.length, seen = new Set(); let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!g[i][j] && !seen.has(i * n + j)) { c++; const st = [[i, j]]; seen.add(i * n + j); while (st.length) { const [a, b] = st.pop(); for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (x >= 0 && y >= 0 && x < n && y < n && !g[x][y] && !seen.has(x * n + y)) { seen.add(x * n + y); st.push([x, y]); } } } return c; };
  const black = (g) => g.flat().reduce((a, b) => a + b, 0), edge = (g) => 4 * g[0].reduce((a, b) => a + b, 0);
  let g = [[1]]; const rec = [];
  for (const o of "ABABAB") { g = op(g, o); rec.push([black(g), white(g), edge(g)]); }
  same("AZ2016-6", rec, [[4, 5, 4], [20, 9, 8], [80, 21, 8], [400, 29, 16], [1600, 401, 16], [8000, 417, 32]]);
  const pic = (x, y, k, o) => range(9).map((n) => { const [i, j] = [n % 3, Math.floor(n / 3)]; const b = (i + j) % 2 === (o === "A" ? 1 : 0); return rect(x + i * k, y + j * k, k, k, b ? "#777" : (o === "A" ? i === 1 && j === 1 : j === 0) ? YL : "#fff", INK, 2); }).join("");
  await save(DIR, "AZ2016-6_白のふえ方.png", 1040, 560,
    title(250, 28, "A：まん中の白だけが新しい部分", M) + pic(175, 60, 50, "A") + note(250, 240, "四すみの白は、まわりの白とつながる") + note(250, 274, "→ 白は（黒の数）＋1個", { color: RED, weight: 700 }) +
    title(780, 28, "B：外のわくにふれる白が新しい部分", M) + line(640, 60, 920, 60, { width: 6 }) + pic(705, 60, 50, "B") + note(780, 240, "ほかの3つの白は、となりの白とつながる") + note(780, 274, "→ 白は（外のわくにふれる黒の数）だけふえる", { color: RED, weight: 700 }) +
    table(20, 320, [250, ...range(6).map(() => 125)], [["した操作", "A", "AB", "ABA", "ABAB", "ABABA", "ABABAB"], ["黒の数", ...rec.map((r) => r[0])], ["外のわくにふれる黒", ...rec.map((r, i) => (i === 5 ? "" : r[2]))], ["白の部分", ...rec.map((r, i) => (i > 1 && i !== 4 ? `@${r[1]}` : r[1]))]], { rowH: 54, size: 21 }));
}

// ───── 麻布 2024 大問6：3つずつ区切る ─────
{
  const A = range(9999, 1).join(""), B = A.match(/.{3}/g);
  check("(1)", Number(B[1000]), 710); check("(2)", [...A].filter((v) => v === "0").length, 2889); check("(4)", B.filter((b) => Number(b) < 100).length, 903);
  const small = A.slice(0, 2889).match(/.{3}/g).filter((b) => Number(b) < 100).length; check("3けたまで", small, 3);
  const row = (y, n) => { const st = n > 1000 ? 2889 + 4 * (n - 1000) : 2889; let g = "", x = 150; const s = `${n}${n + 1}${n + 2}${n + 3}`; for (let i = 0; i < 16; i++) { if (i % 4 === 0 && i) x += 14; const cut = (st + i) % 3 === 0; if (cut) g += line(x - 5, y - 25, x - 5, y + 25, { color: BLUE, width: 4 }); if (cut && s[i] === "0") g += circle(x + 20, y, 20, YL, RED, 3); g += bold(x + 20, y, s[i], { size: 26 }); x += 46; } return g + words(125, y, `${n}〜`, { size: 22, anchor: "end" }); };
  await save(DIR, "AZ2024-6_区切り.png", 960, 250, title(480, 28, "(3)　青い線＝区切り、赤い丸＝線のすぐ右の0", M) + row(80, 1000) + row(145, 2000) + row(210, 3000));
  await save(DIR, "AZ2024-6_先頭になるけた.png", 960, 300,
    title(480, 28, "4けたの数は、3で割った余りで「区切りの先頭になるけた」が決まる", M) +
    table(40, 60, [220, 330, 330], [["3で割った余り", "区切りの先頭になるけた", "そこが0になる数"], ["余り1（1000など）", "千の位と一の位", "一の位が0：300個"], ["余り2（1001など）", "十の位", "十の位が0：300個"], ["余り0（1002など）", "百の位", "百の位が0：300個"]], { rowH: 52, size: 21 }));
  const cnt = [1, 2, 0].map((m) => range(9000, 1000).filter((n) => n % 3 === m && String(n)[{ 1: 3, 2: 2, 0: 1 }[m]] === "0").length); same("300ずつ", cnt, [300, 300, 300]);
}
