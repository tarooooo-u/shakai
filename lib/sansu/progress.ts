"use client";

import { dayKey, recordDay, type Days } from "../activity";
import { createProfileStore } from "../profiles";
import type { Progress, QuestionRecord } from "../progress";
import type { Grade } from "../types";
import type { ZukeiCard } from "./data";

// 算数（図形・場合の数）の記録。カードの id ごと。紙に解いて、答えを見て 〇△× を自分でつける。
// 社会・理科・国語とちがい、卒業の確認（14・30・60日後）はない。
// 最後につけたのが〇なら「消えた」。全部を消すのが目標。△・× なら「要復習」で残る。
// 前にあった「もう出さない」（retired）の問題も、消えた扱いにする。
const store = createProfileStore<Progress>("sansu-progress:v1", {}, "entries");

export const useSansuProgress = store.use;

// 算数だけの日ごとの解いた数（ダッシュボードのグラフ用）。ほかの教科と合わせた数は lib/activity.ts
const daysStore = createProfileStore<Days>("sansu-days:v1", {}, "entries");
export const useSansuDays = daysStore.use;

export type SansuStatus = "new" | "review" | "done";

export const SANSU_STATUS_LABEL: Record<SansuStatus, string> = {
  new: "まだ",
  review: "要復習",
  done: "消えた",
};

export function sansuStatus(record: QuestionRecord | undefined): SansuStatus {
  if (!record) return "new";
  if (record.retired || record.grade === "ok") return "done";
  return "review";
}

export const isDone = (record: QuestionRecord | undefined) => sansuStatus(record) === "done";

/** again：同じ問題をつけ直したとき（まいにちの記録の数はふやさない） */
export function recordSansu(id: string, grade: Grade, again = false) {
  const now = Date.now();
  if (!again) {
    recordDay(now);
    const days = daysStore.get();
    const key = dayKey(now);
    daysStore.set({ ...days, [key]: { n: (days[key]?.n ?? 0) + 1, last: now } });
  }

  const current = store.get();
  // 解き直して △・× をつけたら、前の「もう出さない」も外して残りにもどす
  const prev: QuestionRecord = { ...(current[id] ?? { ok: 0, unsure: 0, ng: 0, streak: 0, grade, last: now }) };
  delete prev.retired;
  store.set({
    ...current,
    [id]: {
      ...prev,
      grade,
      [grade]: prev[grade] + 1,
      streak: grade === "ok" ? prev.streak + 1 : 0,
      last: now,
    },
  });
}

/** 一覧の i 番目より後ろで、まだ消えていない最初の問題の番号（なければ -1） */
export function nextOpen(cards: ZukeiCard[], i: number, progress: Progress) {
  for (let j = i + 1; j < cards.length; j++) if (!isDone(progress[cards[j].id])) return j;
  return -1;
}
