"use client";

// 国語・文学史ドリル。作品と作家の表（content/kokugo/bungaku/*.csv → data/kokugo/bungaku.generated.json）から、
// 4択の問題をその場で作る。記録は「作品id@種類」「作家id@種類」ごと（例 w039@sakusha）。
import data from "@/data/kokugo/bungaku.generated.json";
import { createProfileStore } from "../profiles";
import { isActive, needsReview, notRetired, withRetired, type QuestionRecord } from "../progress";
import { shuffle } from "../session";
import type { Grade } from "../types";

export const ERAS = ["奈良", "平安", "鎌倉", "室町", "江戸", "明治", "大正", "昭和（戦前）", "昭和（戦後）", "平成以降", "外国"] as const;
export type Era = (typeof ERAS)[number];

export type Work = {
  id: string;
  title: string;
  yomi: string;
  /** 作者不明は空 */
  author: string;
  /** 作者 / 編者 / 撰者 / 筆録 */
  role: string;
  era: Era;
  country: string;
  genre: string;
  /** 1905 / 1000ごろ / 1929〜1935 */
  year: string;
  note: string;
  checked?: string;
};

export type Author = { id: string; name: string; yomi: string; era: Era; field: string; note: string; works: string[]; checked?: string };

export const WORKS = data.works as Work[];
export const AUTHORS = data.authors as Author[];
export const WORK_BY_ID = new Map(WORKS.map((w) => [w.id, w]));
export const AUTHOR_BY_ID = new Map(AUTHORS.map((a) => [a.id, a]));

/** 作品名のかぎかっこ（詩は「」、本は『』） */
export const titleOf = (w: Work) => (w.genre === "詩" ? `「${w.title}」` : `『${w.title}』`);

// 選択肢をえらぶときのまとまり（同じまとまりの中から、まぎらわしいものを出す）
const GROUP: Record<Era, number> = {
  奈良: 0, 平安: 0, 鎌倉: 0, 室町: 0, 江戸: 1, 明治: 2, 大正: 2, "昭和（戦前）": 3, "昭和（戦後）": 3, 平成以降: 4, 外国: 5,
};

const UTA_GENRES = ["和歌集", "歌集", "詩集", "詩", "紀行文", "俳文"];
const UTA_FIELDS = ["俳句", "短歌", "和歌", "詩"];
const JIDO_GENRES = ["児童文学", "童話"];

/** 解く範囲（ホームのボタン） */
export const SETS: { id: string; label: string; work: (w: Work) => boolean; author: (a: Author) => boolean }[] = [
  { id: "koten", label: "古典（奈良〜室町）", work: (w) => GROUP[w.era] === 0, author: (a) => GROUP[a.era] === 0 },
  ...(["江戸", "明治", "大正", "昭和（戦前）", "昭和（戦後）", "平成以降", "外国"] as const).map((era) => ({
    id: era,
    label: era === "外国" ? "外国の文学" : era,
    work: (w: Work) => w.era === era,
    author: (a: Author) => a.era === era,
  })),
  { id: "uta", label: "俳句・短歌・詩", work: (w) => UTA_GENRES.includes(w.genre), author: (a) => UTA_FIELDS.includes(a.field) },
  { id: "jido", label: "児童文学・童話", work: (w) => JIDO_GENRES.includes(w.genre), author: (a) => a.field === "児童文学" },
];

export type Kind = "sakusha" | "setsumei" | "jidai" | "jinbutsu" | "sakuhin";

export const KIND_LABEL: Record<Kind, string> = {
  sakusha: "作品→作者",
  setsumei: "説明→作品",
  jidai: "作品→時代",
  jinbutsu: "説明→作家",
  sakuhin: "作家→作品",
};

export type BQuestion = {
  id: string;
  kind: Kind;
  ask: string;
  answer: string;
  work?: Work;
  author?: Author;
};

const ASK_ROLE: Record<string, string> = {
  作者: "の作者はだれか。",
  編者: "をまとめたとされる人はだれか。",
  撰者: "の歌をえらんだ人（撰者）の一人はだれか。",
  筆録: "を書き記した人はだれか。",
};

function workQuestions(w: Work): BQuestion[] {
  const qs: BQuestion[] = [];
  if (w.author) qs.push({ id: `${w.id}@sakusha`, kind: "sakusha", ask: `${titleOf(w)}${ASK_ROLE[w.role] ?? ASK_ROLE["作者"]}`, answer: w.author, work: w });
  qs.push({ id: `${w.id}@setsumei`, kind: "setsumei", ask: `${w.note}。この作品は何か。`, answer: w.title, work: w });
  // 書くのに何年もかかった作品（1929〜1935 など）は、時代を聞かない
  if (w.era !== "外国" && !w.year.includes("〜"))
    qs.push({ id: `${w.id}@jidai`, kind: "jidai", ask: `${titleOf(w)}が書かれた（まとめられた）のは何時代か。`, answer: w.era, work: w });
  return qs;
}

function authorQuestions(a: Author): BQuestion[] {
  const qs: BQuestion[] = [{ id: `${a.id}@jinbutsu`, kind: "jinbutsu", ask: `${a.note}。この人はだれか。`, answer: a.name, author: a }];
  // 作品がほかの作家の作品とまぎれないように、まとめた人（編者・撰者）は聞かない
  const own = a.works.map((id) => WORK_BY_ID.get(id)!).filter((w) => w.role === "作者");
  if (own.length) qs.push({ id: `${a.id}@sakuhin`, kind: "sakuhin", ask: `${a.name}の作品はどれか。`, answer: own[0].title, author: a });
  return qs;
}

export const QUESTIONS: BQuestion[] = [...WORKS.flatMap(workQuestions), ...AUTHORS.flatMap(authorQuestions)];
export const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));

export function questionsOf(setId: string) {
  const set = SETS.find((s) => s.id === setId);
  if (!set) return [];
  return QUESTIONS.filter((q) => (q.work ? set.work(q.work) : set.author(q.author!)));
}

// ───── 選択肢 ─────

const near = (era: Era) => (x: { era: Era }) => GROUP[x.era] === GROUP[era];
const allAuthorNames = () => [...new Set([...WORKS.map((w) => w.author).filter(Boolean), ...AUTHORS.map((a) => a.name)])];
const eraOfName = (name: string): Era =>
  AUTHOR_BY_NAME.get(name)?.era ?? WORKS.find((w) => w.author === name)?.era ?? "明治";
const AUTHOR_BY_NAME = new Map(AUTHORS.map((a) => [a.name, a]));

/** 同じまとまりから3つ。足りなければ、ほかのまとまり（外国は外国だけ）から足す */
function pick(answer: string, pool: { value: string; era: Era }[], era: Era, extra: (v: string) => boolean = () => true) {
  const ok = pool.filter((p) => p.value !== answer && extra(p.value));
  const same = shuffle(ok.filter(near(era)).map((p) => p.value));
  const other = shuffle(ok.filter((p) => !near(era)(p) && (era === "外国") === (p.era === "外国")).map((p) => p.value));
  return [...new Set([...same, ...other])].slice(0, 3);
}

/** 4択の選択肢（毎回まぜる） */
export function choicesOf(q: BQuestion): string[] {
  let wrong: string[] = [];
  switch (q.kind) {
    case "sakusha":
    case "jinbutsu": {
      const era = q.work?.era ?? q.author!.era;
      const pool = allAuthorNames().map((value) => ({ value, era: eraOfName(value) }));
      // 説明→作家は、なるべく同じ分野（俳人なら俳人）から
      const field = q.author?.field;
      const sameField = field ? pool.filter((p) => AUTHOR_BY_NAME.get(p.value)?.field === field) : [];
      wrong = pick(q.answer, sameField.length >= 4 ? sameField : pool, era);
      if (wrong.length < 3) wrong = [...new Set([...wrong, ...pick(q.answer, pool, era)])].slice(0, 3);
      break;
    }
    case "setsumei": {
      const w = q.work!;
      const pool = WORKS.map((x) => ({ value: x.title, era: x.era }));
      const sameGenre = WORKS.filter((x) => x.genre === w.genre).map((x) => ({ value: x.title, era: x.era }));
      wrong = pick(q.answer, sameGenre.length >= 4 ? sameGenre : pool, w.era);
      if (wrong.length < 3) wrong = [...new Set([...wrong, ...pick(q.answer, pool, w.era)])].slice(0, 3);
      break;
    }
    case "sakuhin": {
      const a = q.author!;
      const pool = WORKS.filter((x) => x.author !== a.name).map((x) => ({ value: x.title, era: x.era }));
      wrong = pick(q.answer, pool, a.era);
      break;
    }
    case "jidai": {
      // 正解の前後の時代から3つ
      const list: Era[] = ERAS.filter((e) => e !== "外国");
      const i = list.indexOf(q.answer as Era);
      const around = list.filter((e) => e !== q.answer).sort((x, y) => Math.abs(list.indexOf(x) - i) - Math.abs(list.indexOf(y) - i));
      wrong = shuffle(around.slice(0, 4)).slice(0, 3);
      return list.filter((e) => e === q.answer || wrong.includes(e));
    }
  }
  return shuffle([q.answer, ...wrong]);
}

/** 作家→作品の問題では、その作家のどの作品も正解にする（選択肢には1つしか出さない） */
export function isCorrect(q: BQuestion, choice: string) {
  if (q.kind === "sakuhin") return q.author!.works.some((id) => WORK_BY_ID.get(id)!.title === choice);
  return choice === q.answer;
}

// ───── 記録 ─────

export type BungakuProgress = Record<string, QuestionRecord>;

const store = createProfileStore<BungakuProgress>("kokugo-bungaku:v1", {}, "entries");
export const useBungakuProgress = store.use;

export const retireBungaku = (id: string, on: boolean) => store.set(withRetired(store.get(), id, on));

export function recordBungaku(id: string, grade: Grade) {
  const current = store.get();
  const prev = current[id] ?? { ok: 0, unsure: 0, ng: 0, streak: 0 };
  store.set({
    ...current,
    [id]: { ...prev, grade, [grade]: prev[grade] + 1, streak: grade === "ok" ? prev.streak + 1 : 0, last: Date.now() },
  });
}

/** 1回分（10問）：まだ卒業していないものから、なければ全部から */
export function pickSession(qs: BQuestion[], progress: BungakuProgress, n = 10) {
  const active = qs.filter((q) => isActive(progress[q.id]));
  return shuffle(active.length ? active : qs.filter((q) => notRetired(progress[q.id]))).slice(0, n);
}

export const reviewQuestions = (progress: BungakuProgress) => QUESTIONS.filter((q) => needsReview(progress[q.id]));

// ───── 師弟関係の図（content/kokugo/bungaku/lineage.json）─────
// 社会の「データ」と同じく、名前や説明を赤い紙でかくし、タップでめくる。もう一度タップで ×。
// 記録は「図id@かくし方」ごとの × の一覧（例 shiki@name）

export type LineageNode = { name: string; /** 生年〜没年（西暦） */ years: string; rel?: string; desc?: string; children?: LineageNode[] };
export type LineageGroup = { id: string; title: string; note?: string; roots: LineageNode[] };
export const LINEAGE = (data as { lineage: LineageGroup[] }).lineage;

export const LINEAGE_MODES = [
  { id: "name", label: "名前をかくす" },
  { id: "desc", label: "作品・説明をかくす" },
] as const;
export type LineageMode = (typeof LINEAGE_MODES)[number]["id"];

type LineageRecord = { ng: string[]; last: number };
const lineageStore = createProfileStore<Record<string, LineageRecord>>("kokugo-lineage:v1", {}, "entries");
export const useLineageProgress = lineageStore.use;

export function setLineageNg(groupId: string, mode: LineageMode, key: string, on: boolean) {
  const k = `${groupId}@${mode}`;
  const current = lineageStore.get();
  const ng = new Set(current[k]?.ng ?? []);
  if (on) ng.add(key);
  else ng.delete(key);
  lineageStore.set({ ...current, [k]: { ng: [...ng], last: Date.now() } });
}
