"use client";

// 国語・ことば知識ドリル。content/kokugo/kotoba/questions.csv → data/kokugo/kotoba.generated.json の4択。
// 記録は問題id（例 c001）ごと。
import data from "@/data/kokugo/kotoba.generated.json";
import { createProfileStore } from "../profiles";
import { isActive, needsReview, notRetired, withRetired, type QuestionRecord } from "../progress";
import { shuffle } from "../session";
import type { Grade } from "../types";

/** scripts/kokugo/build-kotoba.mjs の FIELDS と同じ */
export const FIELDS = [
  { id: "kanji", label: "同じ漢字・同じ意味", note: "カタカナの部分と同じ漢字の熟語、同じ意味で使われている字をえらぶ" },
  { id: "hyogen", label: "表現技法", note: "たとえ（直喩・隠喩）、擬人法、倒置法、体言止め、見立て など" },
  { id: "haiku", label: "俳句・短歌", note: "季語の季節、有名な句の作者、切れ字、自由律・川柳" },
  { id: "kanyo", label: "慣用句・ことわざ", note: "□に入る体・動物・数のことば" },
] as const;
export type Field = (typeof FIELDS)[number]["id"];
export const FIELD_LABEL = Object.fromEntries(FIELDS.map((f) => [f.id, f.label])) as Record<Field, string>;

export type KQuestion = { id: string; field: Field; ask: string; answer: string; wrong: string[]; note: string; checked?: string };

export const QUESTIONS = data.questions as KQuestion[];
export const QUESTION_BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));
export const questionsOf = (field: Field) => QUESTIONS.filter((q) => q.field === field);

/** 4択の選択肢（毎回まぜる） */
export const choicesOf = (q: KQuestion) => shuffle([q.answer, ...q.wrong]);

// ───── 記録 ─────

export type KotobaProgress = Record<string, QuestionRecord>;

const store = createProfileStore<KotobaProgress>("kokugo-kotoba:v1", {}, "entries");
export const useKotobaProgress = store.use;

export const retireKotoba = (id: string, on: boolean) => store.set(withRetired(store.get(), id, on));

export function recordKotoba(id: string, grade: Grade) {
  const current = store.get();
  const prev = current[id] ?? { ok: 0, unsure: 0, ng: 0, streak: 0 };
  store.set({
    ...current,
    [id]: { ...prev, grade, [grade]: prev[grade] + 1, streak: grade === "ok" ? prev.streak + 1 : 0, last: Date.now() },
  });
}

/** 1回分（10問）：まだ卒業していないものから、なければ全部から */
export function pickSession(qs: KQuestion[], progress: KotobaProgress, n = 10) {
  const active = qs.filter((q) => isActive(progress[q.id]));
  return shuffle(active.length ? active : qs.filter((q) => notRetired(progress[q.id]))).slice(0, n);
}

export const reviewQuestions = (progress: KotobaProgress) => QUESTIONS.filter((q) => needsReview(progress[q.id]));
