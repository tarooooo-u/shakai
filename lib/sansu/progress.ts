"use client";

import { recordDay } from "../activity";
import { createProfileStore } from "../profiles";
import { isActive, needsReview, notRetired, statusOf, withRetired, type Progress } from "../progress";
import type { Grade } from "../types";
import type { ZukeiCard } from "./data";

// 算数（図形）の記録。カードの id ごと。紙に解いて、答えを見て 〇△× を自分でつける。
// 卒業のしくみは社会・理科・国語と同じ（〇が2回続いたら卒業、14・30・60日後に確認）
const store = createProfileStore<Progress>("sansu-progress:v1", {}, "entries");

export const useSansuProgress = store.use;

export const retireSansu = (id: string, on: boolean) => store.set(withRetired(store.get(), id, on));

export function recordSansu(id: string, grade: Grade) {
  recordDay();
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
    },
  });
}

/**
 * 解く問題を選ぶ（cards の順＝難易度 A→D の順）：
 * △・× だったもの → 卒業の確認の時期のもの → 練習中 → まだ解いていないもの。n 問まで
 */
export function pickCards(cards: ZukeiCard[], progress: Progress, n = 5) {
  const all = cards.filter((c) => notRetired(progress[c.id]));
  const review = all.filter((c) => needsReview(progress[c.id]));
  const check = all.filter((c) => statusOf(progress[c.id]) === "check" && !review.includes(c));
  const learning = all.filter((c) => statusOf(progress[c.id]) === "learning" && !review.includes(c));
  const fresh = all.filter((c) => !progress[c.id]);
  const order = [...review, ...check, ...learning, ...fresh];
  // 全部卒業していたら、卒業したものもまた出せるように
  const rest = all.filter((c) => !isActive(progress[c.id]));
  return (order.length ? order : rest).slice(0, n);
}
