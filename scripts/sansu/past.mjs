// 過去問（開成・渋幕の算数 2005〜2026年度、海城②の算数 2018〜2026年度）。build-zukei.mjs から呼ぶ。学校を足すときは SCHOOLS に足す。
// 正本は private/sansu/past/<学校>/（git 管理外。開成・渋幕は 2026-12-19 に「ケアレスミス防止委員会」の data/ から写した。海城は PDF から kaijo/tools/ で切り抜いた）
//   judge/<年>.json … 大問の topic と、小問ごとの rank（A 取るべき・B できれば・C あとまわし）・points（推定）・answer・reason
//   build/<年>/<大問>_problem|sheet|answer|explanation.jpg、answers.jpg（答えが大問ごとに分けられない年）
//   stats.json … 算数の平均点など

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** themes：大問の topic のはじめの言葉 → テーマ（上から順に見る。画面もこの順） */
export const SCHOOLS = [
  {
    id: "kaisei",
    name: "開成",
    maxScore: 85,
    themes: [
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
    ],
  },
  {
    id: "shibumaku",
    name: "渋幕",
    maxScore: 100,
    themes: [
      ["数の性質", /^数の性質/],
      ["規則性・条件整理", /^(規則性|条件整理)/],
      ["場合の数", /^場合の数/],
      ["速さ", /^(速さ|流水算)/],
      ["水そう・グラフ", /^(水そう|水の深さ|グラフ|割合とグラフ)/],
      ["点・図形の移動", /^(点の移動|図形の移動)/],
      ["平面図形", /^平面図形/],
      ["立体の切断", /^立体の切断/],
      ["立体", /^(立体|回転体)/],
      ["作図", /^作図/],
      ["割合・文章題", /^(割合|つるかめ算)/],
      ["小問集合", /^小問集合/],
    ],
  },
  {
    // 一般入試②（2月3日）だけ。①は2月1日で開成と同じ日
    id: "kaijo",
    name: "海城",
    maxScore: 120,
    themes: [
      ["小問集合・計算", /^小問集合/],
      ["数の性質", /^数の性質/],
      ["場合の数", /^場合の数/],
      ["速さ・時計", /^(速さ|時計算)/],
      ["平面図形", /^(平面図形|相似)/],
      ["立体の切断", /^立体の切断/],
      ["立体", /^(立体|回転体)/],
      ["グラフ・水そう", /^(水そう|点の移動)/],
      ["割合・文章題", /^(食塩水|ニュートン算|売買損益|比)/],
      ["規則性・条件整理", /^(規則性|条件整理)/],
    ],
  },
];

/** guides：「<学校>-<年>-<大問>」→ 算数マスターのカードにある解き方の HTML */
export async function buildPast(school, dir, prepareImage, errors, guides) {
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
      const where = `${school.name} ${year} 大問${q.no}`;
      const theme = school.themes.find(([, re]) => re.test(q.topic))?.[0];
      if (!theme) errors.push(`${where}: 「${q.topic}」のテーマが決まらない（scripts/sansu/past.mjs の school.themes）`);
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
        id: `${school.id}-${year}-${q.no}`,
        year: Number(year),
        no: q.no,
        topic: q.topic,
        theme,
        problem,
        sheet: await image(`${q.no}_sheet`),
        answer,
        yearAnswers: answer ? null : yearAnswers,
        explanation: await image(`${q.no}_explanation`),
        guide: guides.get(`${school.id}-${year}-${q.no}`) ?? null,
        items: q.items.map((it) => ({ id: `${school.id}-${year}-${q.no}@${it.label}`, label: it.label, rank: it.rank, answer: it.answer ?? "", reason: it.reason ?? "" })),
      });
    }
    if (total !== school.maxScore) errors.push(`${school.name} ${year}: 配点の合計が ${total}（満点は ${school.maxScore}）`);
  }
  return {
    maxScore: school.maxScore,
    themes: school.themes.map(([t]) => t).filter((t) => questions.some((q) => q.theme === t)),
    years: years.map((y) => ({ year: Number(y), examineeAvg: stats[y]?.examinee_avg ?? null, passerAvg: stats[y]?.passer_avg ?? null })),
    questions,
  };
}
