"use client";

import { createLocalStore } from "../localStore";
import { createProfileStore } from "../profiles";
import { withRetired, type QuestionRecord } from "../progress";
import type { Grade } from "../types";

// 国語の学習記録。社会・理科とは別の記録（〇が2回で卒業など、判定は lib/progress.ts の statusOf を使う）。
// 〇＝2つから正解を選び、わなのダメな部分を当て（とばす設定ならなし）、型も当てた。×＝正解を選べなかった。それ以外は△
export type KokugoRecord = QuestionRecord & {
  /** 最後に解いたとき、型を当てたか（1/0） */
  kata?: number;
};

export type KokugoProgress = Record<string, KokugoRecord>;

const store = createProfileStore<KokugoProgress>("kokugo-progress:v1", {}, "entries");

export const useKokugoProgress = store.use;

export const retireKokugo = (id: string, on: boolean) => store.set(withRetired(store.get(), id, on));

export function recordKokugo(id: string, grade: Grade, kata: boolean) {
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
      kata: kata ? 1 : 0,
    },
  });
}

/** 解き方の設定（この端末で覚える）。tap＝わなのダメな部分をタップする手順をするか */
export const kokugoSettingStore = createLocalStore<{ tap: boolean }>("kokugo-drill:setting:v1", { tap: true });
