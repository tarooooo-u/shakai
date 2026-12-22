"use client";

import { useEffect, useState } from "react";
import { createProfileStore } from "../profiles";
import { graded, type Progress } from "../progress";
import type { Grade } from "../types";

// 理科「考え方の道すじ」：入試の大問を、線を引く所・考えること・確かめ方の順にたどる。
// データは scripts/rika/build-michi.mjs が private/rika/michi/ から作る（過去問の画像をふくむので git に入れない）。
// 本番：functions/api/rika/[[path]].ts が D1・R2 から返す（ログインした人だけ）。

export type Rank = "A" | "B" | "C";
export const RANK_LABEL: Record<Rank, string> = { A: "取る", B: "できれば", C: "あとまわし" };

export type StepType = "line" | "think" | "calc" | "check";
export const STEP_LABEL: Record<StepType, string> = { line: "線を引く", think: "考える", calc: "計算する", check: "確かめる" };

/** 問題のページの一部。top・bottom・marks（[左, 高さ, 右]）はページの大きさを 1 とした位置 */
export type Look = { src: string; page: number; top: number; bottom: number; marks: [number, number, number][] };
/** fig は scripts/rika/michi-figures.mjs の SVG */
export type Step = { t: StepType; ask: string; say: string; look?: Look; fig?: string };
export type MichiItem = { id: string; label: string; rank: Rank; min: number; answer: string; trap?: string; steps: Step[] };
export type MichiQuestion = { id: string; no: number; title: string; field: string; minutes: number; start: string; pages: string[]; items: MichiItem[] };
export type MichiExam = {
  id: string;
  school: string;
  year: number;
  minutes: number;
  maxScore: number;
  examineeAvg: number;
  passerAvg: number;
  /** 時間の使い方：[時間, すること] */
  plan: [string, string][];
  questions: MichiQuestion[];
};

export type MichiState = { status: "loading" } | { status: "error" } | { status: "ok"; exams: MichiExam[] };

let cache: Promise<MichiExam[]> | null = null;
function load() {
  if (cache) return cache;
  const p: Promise<MichiExam[]> = fetch("/api/rika/michi.json").then(async (r) => {
    if (!r.ok) throw new Error(`${r.status}`);
    return (await r.json()).exams;
  });
  cache = p;
  p.catch(() => (cache = null));
  return p;
}

export function useMichi(): MichiState {
  const [state, setState] = useState<MichiState>({ status: "loading" });
  useEffect(() => {
    let alive = true;
    load().then(
      (exams) => alive && setState({ status: "ok", exams }),
      () => alive && setState({ status: "error" }),
    );
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

// 記録は「<学校>-<年>-<大問>@<小問>」ごとの 〇△×
const store = createProfileStore<Progress>("rika-michi:v1", {}, "entries");
export const useMichiProgress = store.use;

export function recordMichi(id: string, grade: Grade) {
  const current = store.get();
  store.set({ ...current, [id]: graded(current[id], grade) });
}
