"use client";

// 国語・語彙ドリル。語の表（content/kokugo/goi/*.csv → data/kokugo/goi.generated.json）から、
// 「意味を選ぶ」「用例の（　）に入る語を選ぶ」の4択をその場で作る。記録は「語id@種類」ごと（例 g0001@imi）。
import data from "@/data/kokugo/goi.generated.json";
import { createProfileStore } from "../profiles";
import { isActive, needsReview, notRetired, withRetired, type QuestionRecord } from "../progress";
import { shuffle } from "../session";
import type { Grade } from "../types";

export const LEVELS = ["A", "B", "C"] as const;
export type Level = (typeof LEVELS)[number];
export const LEVEL_LABEL: Record<Level, string> = { A: "基本", B: "標準", C: "発展" };

export const KINDS = ["ことば", "慣用句", "四字熟語", "カタカナ語"] as const;
export type WordKind = (typeof KINDS)[number];
export const KIND_TITLE: Record<WordKind, string> = {
  ことば: "ことば・熟語",
  慣用句: "慣用句・ことわざ",
  四字熟語: "四字熟語",
  カタカナ語: "カタカナ語",
};

export const SETS = [
  { id: "物語", label: "物語のことば", note: "気持ち・表情・しぐさ・様子を表すことば" },
  { id: "まちがえやすい", label: "まちがえやすい意味", note: "ふだんとちがう意味で使われがちなことば" },
] as const;

export type Word = {
  id: string;
  word: string;
  level: Level;
  kind: WordKind;
  /** 選択肢をそろえるための形（動・形・名・副・的、またはことば以外は種類） */
  shape: string;
  mean: string;
  /** 使い方の注意（「一抹の不安」の形で使う など）。選択肢には出さない */
  use?: string;
  /** 語の入るところを ● にした用例（● のかたまりが1つでないときは空） */
  ex: string;
  /** 用例の中での形（「気をもん」だ など）。わからないときはない */
  form?: string;
  set?: string;
  checked?: string;
};

export const WORDS = data.words as Word[];
export const WORD_BY_ID = new Map(WORDS.map((w) => [w.id, w]));

export type Kind = "imi" | "bun";
export const KIND_LABEL: Record<Kind, string> = { imi: "意味を選ぶ", bun: "（　）に入ることば" };

export type GQuestion = { id: string; kind: Kind; word: Word };

/** 用例の中での語の形がわかっているか（わかっているときだけ、語を入れた文を見せる） */
export const fitsExample = (w: Word) => !!w.form;

/** 用例を「前・語の入るところ・後」に分ける */
export function splitExample(w: Word): [string, string] {
  const [before, after] = w.ex.split(/●+/);
  return [before ?? "", after ?? ""];
}

export const QUESTIONS: GQuestion[] = WORDS.flatMap((w) => {
  const qs: GQuestion[] = [{ id: `${w.id}@imi`, kind: "imi", word: w }];
  if (w.ex) qs.push({ id: `${w.id}@bun`, kind: "bun", word: w });
  return qs;
});
export const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));

export type Filter = { set?: string; kind?: WordKind; level?: Level };

export const questionsOf = (f: Filter) =>
  QUESTIONS.filter(
    ({ word: w }) => (!f.set || w.set === f.set) && (!f.kind || w.kind === f.kind) && (!f.level || w.level === f.level),
  );

// ───── 選択肢 ─────

/** 2文字ずつの重なり（意味が似すぎた選択肢をのぞくため） */
function bigrams(s: string) {
  const t = s.replace(/[、。（）「」・\s]/g, "");
  const set = new Set<string>();
  for (let i = 0; i + 1 < t.length; i++) set.add(t.slice(i, i + 2));
  return set;
}
function similar(a: string, b: string, limit = 0.5) {
  const x = bigrams(a);
  const y = bigrams(b);
  if (!x.size || !y.size) return false;
  let n = 0;
  for (const g of x) if (y.has(g)) n++;
  return n / Math.min(x.size, y.size) >= limit;
}

/**
 * 同じ形・同じレベルのものから3つ。足りなければ同じ形のほかのレベルから。
 * （　）に入ることばを選ぶときは、ほかの選択肢も文に入ってしまわないように、意味が少しでも近いものと、
 * 同じセット（物語のことばどうしは気持ちやしぐさで似やすい）のものを外す
 */
function pickWrong(w: Word, key: (x: Word) => string, strict: boolean) {
  const ok = (x: Word) =>
    x.id !== w.id &&
    x.shape === w.shape &&
    key(x) !== key(w) &&
    !similar(x.mean, w.mean, strict ? 0.25 : 0.5) &&
    !(strict && w.set && x.set === w.set);
  const same = shuffle(WORDS.filter((x) => x.level === w.level && ok(x)));
  const other = shuffle(WORDS.filter((x) => x.level !== w.level && ok(x)));
  const out: string[] = [];
  for (const x of [...same, ...other]) {
    const v = key(x);
    if (!out.includes(v)) out.push(v);
    if (out.length === 3) break;
  }
  return out;
}

/** 4択の選択肢（毎回まぜる） */
export function choicesOf(q: GQuestion): string[] {
  const w = q.word;
  const wrong = q.kind === "imi" ? pickWrong(w, (x) => x.mean, false) : pickWrong(w, (x) => x.word, true);
  return shuffle([answerOf(q), ...wrong]);
}

export const answerOf = (q: GQuestion) => (q.kind === "imi" ? q.word.mean : q.word.word);

// ───── 記録 ─────

export type GoiProgress = Record<string, QuestionRecord>;

const store = createProfileStore<GoiProgress>("kokugo-goi:v1", {}, "entries");
export const useGoiProgress = store.use;

export const retireGoi = (id: string, on: boolean) => store.set(withRetired(store.get(), id, on));

export function recordGoi(id: string, grade: Grade) {
  const current = store.get();
  const prev = current[id] ?? { ok: 0, unsure: 0, ng: 0, streak: 0 };
  store.set({
    ...current,
    [id]: { ...prev, grade, [grade]: prev[grade] + 1, streak: grade === "ok" ? prev.streak + 1 : 0, last: Date.now() },
  });
}

/** 1回分（10問）：まだ卒業していないものから、なければ全部から。同じ語の2つの問題は同じ回に出さない */
export function pickSession(qs: GQuestion[], progress: GoiProgress, n = 10) {
  const active = qs.filter((q) => isActive(progress[q.id]));
  const out: GQuestion[] = [];
  const used = new Set<string>();
  for (const q of shuffle(active.length ? active : qs.filter((q) => notRetired(progress[q.id])))) {
    if (used.has(q.word.id)) continue;
    used.add(q.word.id);
    out.push(q);
    if (out.length === n) break;
  }
  return out;
}

export const reviewQuestions = (progress: GoiProgress) => QUESTIONS.filter((q) => needsReview(progress[q.id]));
