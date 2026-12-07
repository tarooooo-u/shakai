"use client";

import { createProfileStore } from "../profiles";
import { isActive, needsReview, notRetired, withRetired, type QuestionRecord } from "../progress";
import type { Grade } from "../types";
import type { KokugoIndex } from "./types";

// 国語の記述ドリル（要素チェック）の記録。迷う2択（kokugo-progress:v1）とは別。
// 紙に書いた答えに、要素がいくつ入っていたかを自分でチェックする。
// 〇＝要素がぜんぶ入った、△＝半分以上、×＝半分より少ない
export type KijutsuRecord = QuestionRecord & {
  /** 最後に解いたとき、入っていた要素の数 */
  got?: number;
};

export type KijutsuProgress = Record<string, KijutsuRecord>;

const store = createProfileStore<KijutsuProgress>("kokugo-kijutsu:v1", {}, "entries");

export const useKijutsuProgress = store.use;

export const retireKijutsu = (id: string, on: boolean) => store.set(withRetired(store.get(), id, on));

export const kijutsuGrade = (got: number, n: number): Grade => (got >= n ? "ok" : got * 2 >= n ? "unsure" : "ng");

export function recordKijutsu(id: string, got: number, n: number) {
  const grade = kijutsuGrade(got, n);
  const current = store.get();
  const prev = current[id] ?? { ok: 0, unsure: 0, ng: 0, streak: 0 };
  store.set({
    ...current,
    [id]: {
      ...prev,
      grade,
      [grade]: prev[grade] + 1,
      streak: grade === "ok" ? prev.streak + 1 : 0,
      last: Date.now(),
      got,
    },
  });
}

/** 解く問題を選ぶ：確認の時期が来たもの → まだ卒業していないもの（新しい年度から）。n 問まで */
export function pickKijutsu(index: KokugoIndex, progress: KijutsuProgress, ids?: string[], n = 5) {
  const all = (ids ?? (index.kijutsu ?? []).map((q) => q.id)).filter((id) => notRetired(progress[id]));
  const review = all.filter((id) => needsReview(progress[id]));
  const active = all.filter((id) => isActive(progress[id]) && !review.includes(id));
  return [...review, ...active].slice(0, n);
}
