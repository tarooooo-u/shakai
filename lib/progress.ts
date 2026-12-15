"use client";

import { recordDay } from "./activity";
import { createProfileStore } from "./profiles";
import type { Grade } from "./types";

export type QuestionRecord = {
  /** 最後につけた評価 */
  grade: Grade;
  ok: number;
  unsure: number;
  ng: number;
  /** 〇 が何回続いているか（△・× で 0 にもどる） */
  streak: number;
  /** 最後に解いた時刻 (ms)。「もう出さない」を切りかえたときも更新する（同期で新しいほうを残すため） */
  last: number;
  /** 「もう絶対に大丈夫」：二度と出さない（「もう出さない問題」の一覧からもどせる） */
  retired?: boolean;
  /** 一度でも卒業したら true のまま（確認で △・× でも卒業は取り消さない） */
  graduated?: boolean;
};

export type Progress = Record<string, QuestionRecord>;

// 学習記録はプロフィールごとに、この端末（localStorage）とサーバー（lib/sync.ts）に保存する。
// 形式を変えるときは名前のバージョンを上げる。
const store = createProfileStore<Progress>("progress:v2", {}, "entries");

export const useProgress = store.use;

/** その人が解いた問題の数（白地図ドリルの「地名＠答え方」はのぞく） */
export function solvedCount(profileId: string) {
  return Object.keys(store.getFor(profileId)).filter((k) => !k.includes("@")).length;
}

export function recordGrade(id: string, grade: Grade) {
  recordDay();
  const current = store.get();
  store.set({ ...current, [id]: graded(current[id], grade) });
}

/** 前の記録に 〇△× を1つ足した記録（どの教科・ドリルでも使う。算数はのぞく） */
export function graded<T extends QuestionRecord>(prev: T | undefined, grade: Grade, now = Date.now()): T {
  const base = (prev ?? { ok: 0, unsure: 0, ng: 0, streak: 0 }) as T;
  const streak = grade === "ok" ? base.streak + 1 : 0;
  return {
    ...base,
    grade,
    [grade]: base[grade] + 1,
    streak,
    last: now,
    graduated: base.graduated === true || streak >= GRADUATE_STREAK || undefined,
  };
}

/** 「もう出さない」の切りかえ（社会の一問一答の問題 id） */
export function setRetired(id: string, on: boolean) {
  store.set(withRetired(store.get(), id, on));
}

/** 記録の表の、ある問題の「もう出さない」を切りかえた新しい表（国語の各ドリルでも使う） */
export function withRetired<T extends Record<string, QuestionRecord>>(progress: T, id: string, on: boolean): T {
  const prev = progress[id] ?? { grade: "ok" as Grade, ok: 0, unsure: 0, ng: 0, streak: 0, last: 0 };
  return { ...progress, [id]: { ...prev, retired: on, last: Date.now() } };
}

export function resetProgress() {
  store.set({});
}

/** 最後の評価が △ か × のもの（「もう出さない」にしたものはのぞく） */
export function needsReview(record: QuestionRecord | undefined) {
  return record !== undefined && record.grade !== "ok" && !record.retired;
}

/** 「もう出さない」にしたもの。どの出し方（全部・まだ・× だけ…）でも出さない */
export const isRetired = (record: QuestionRecord | undefined) => record?.retired === true;
export const notRetired = (record: QuestionRecord | undefined) => !isRetired(record);

// ───── 卒業 ─────
// 〇 が2回続いたら「卒業」。ふだんの出題からは外す。
// 卒業した問題も、しばらくたったら「確認」として1回出す。△・× でも卒業は取り消さない（graduated は true のまま）。
// 確認で〇が続くほど、次の確認までの間をあける（△・× だったら次の確認はまた14日後）。

export const GRADUATE_STREAK = 2;
const DAY = 24 * 60 * 60 * 1000;
/** 卒業してから（前の確認から）何日後に確認で出すか。streak 2, 3, 4以上 */
const CHECK_AFTER_DAYS = [14, 30, 60];

export type Status = "new" | "learning" | "graduated" | "check" | "retired";

export const STATUS_LABEL: Record<Status, string> = {
  new: "まだ",
  learning: "練習中",
  graduated: "卒業",
  check: "確認の時期",
  retired: "もう出さない",
};

export function statusOf(record: QuestionRecord | undefined, now = Date.now()): Status {
  if (!record) return "new";
  if (record.retired) return "retired";
  if (!record.graduated && record.streak < GRADUATE_STREAK) return "learning";
  const step = Math.max(0, record.streak - GRADUATE_STREAK);
  const days = CHECK_AFTER_DAYS[Math.min(step, CHECK_AFTER_DAYS.length - 1)];
  return now - record.last >= days * DAY ? "check" : "graduated";
}

/** 卒業（「もう出さない」もふくめる。卒業の数・ふだんの出題から外すのに使う） */
export const isGraduated = (record: QuestionRecord | undefined) => {
  const s = statusOf(record);
  return s === "graduated" || s === "retired";
};

/** ふだんの出題に入るもの：まだ・練習中・確認の時期 */
export const isActive = (record: QuestionRecord | undefined) => !isGraduated(record);

// 前の形式（プロフィールに分ける前）の記録。保護者の判断でリセットする
export function removeLegacyData() {
  try {
    window.localStorage.removeItem("shakai-drill:progress:v1");
    window.localStorage.removeItem("shakai-drill:favorites:v1");
  } catch {
    // 消せなくても使わないだけ
  }
}
