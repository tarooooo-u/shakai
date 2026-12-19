// 開成の入試（算数、2005〜2026年度）。build-zukei.mjs から呼ぶ。
// 正本は private/sansu/kaisei/（git 管理外。2026-12-19 に「ケアレスミス防止委員会」の data/kaisei から移した）
//   judge/<年>.json … 大問の topic と、小問ごとの rank（A 取るべき・B できれば・C あとまわし）・points（推定）・answer・reason
//   build/<年>/<大問>_problem|sheet|answer|explanation.jpg、answers.jpg（答えが大問ごとに分けられない年）
//   stats.json … 算数の平均点など

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** 大問の topic のはじめの言葉 → テーマ（上から順に見る） */
const THEMES = [
  ["小問集合・計算", /^(小問集合|計算)/],
  ["立体の切断", /^立体の切断/],
  ["速さ・時計", /^(速さ|流水算|時計算)/],
  ["点の移動", /^(点の移動|図形の移動)/],
  ["立体・水の深さ", /^(立体|水の深さ|平面図形と回転体)/],
  ["平面図形", /^(平面図形|相似)/],
  ["場合の数", /^場合の数/],
  ["数の性質", /^数の性質/],
  ["規則性・条件整理", /^(規則性|条件整理|約束記号)/],
  ["文章題", /^(ニュートン算|仕事算|つるかめ算|割合)/],
];
const MAX_SCORE = 85;

export async function buildKaisei(dir, prepareImage, errors) {
  const stats = JSON.parse(readFileSync(join(dir, "stats.json"), "utf8"));
  const years = readdirSync(join(dir, "judge"))
    .map((f) => f.match(/^(\d{4})\.json$/)?.[1])
    .filter(Boolean)
    .sort()
    .reverse();
  const questions = [];
  for (const year of years) {
    const j = JSON.parse(readFileSync(join(dir, "judge", `${year}.json`), "utf8"));
    const image = async (name) => {
      const p = join(dir, "build", year, `${name}.jpg`);
      return existsSync(p) ? prepareImage(p) : null;
    };
    const yearAnswers = await image("answers");
    let total = 0;
    for (const q of j.questions) {
      const where = `開成 ${year} 大問${q.no}`;
      const theme = THEMES.find(([, re]) => re.test(q.topic))?.[0];
      if (!theme) errors.push(`${where}: 「${q.topic}」のテーマが決まらない（scripts/sansu/kaisei.mjs の THEMES）`);
      const problem = await image(`${q.no}_problem`);
      const answer = await image(`${q.no}_answer`);
      if (!problem) errors.push(`${where}: 問題の画像がない`);
      const labels = new Set();
      for (const it of q.items) {
        if (!["A", "B", "C"].includes(it.rank)) errors.push(`${where} ${it.label}: rank は A・B・C のどれか`);
        if (labels.has(it.label)) errors.push(`${where}: 「${it.label}」が重なっている`);
        labels.add(it.label);
        total += it.points ?? 0;
      }
      questions.push({
        id: `kaisei-${year}-${q.no}`,
        year: Number(year),
        no: q.no,
        topic: q.topic,
        theme,
        problem,
        sheet: await image(`${q.no}_sheet`),
        answer,
        yearAnswers: answer ? null : yearAnswers,
        explanation: await image(`${q.no}_explanation`),
        items: q.items.map((it) => ({ id: `kaisei-${year}-${q.no}@${it.label}`, label: it.label, rank: it.rank, answer: it.answer ?? "", reason: it.reason ?? "" })),
      });
    }
    if (total !== MAX_SCORE) errors.push(`開成 ${year}: 配点の合計が ${total}（満点は ${MAX_SCORE}）`);
  }
  return {
    themes: THEMES.map(([t]) => t).filter((t) => questions.some((q) => q.theme === t)),
    years: years.map((y) => ({ year: Number(y), examineeAvg: stats[y]?.examinee_avg ?? null, passerAvg: stats[y]?.passer_avg ?? null })),
    questions,
  };
}
