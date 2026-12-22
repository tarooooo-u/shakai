"use client";

import { useEffect, useState } from "react";
import { createProfileStore } from "../profiles";
import { graded } from "../progress";
import type { KijutsuRecord } from "./kijutsu";
import type { Grade } from "../types";

// 国語「考え方の道すじ」：記述問題を、設問を分ける → 使う範囲 → 線を引く → 言いかえる → 組み立てる → 見直す の順にたどる。
// データは scripts/kokugo/build-michi.mjs が private/kokugo/michi/ から作る（過去問の画像をふくむので git に入れない）。
// 本番：functions/api/kokugo-michi/[[path]].ts が D1・R2 から返す（ログインした人だけ）。

export type StepType = "split" | "range" | "line" | "think" | "reword" | "build" | "check";
export const STEP_LABEL: Record<StepType, string> = {
  split: "設問を分ける",
  range: "使う範囲を決める",
  line: "線を引く",
  think: "考える",
  reword: "言いかえる",
  build: "組み立てる",
  check: "見直す",
};

/** 問題のページの一部（縦書き）。left・right・top・bottom と marks（[横, 上, 下]）はページの大きさを 1 とした位置。w・h は切り抜きの大きさ（点） */
export type Look = { src: string; page: number; left: number; right: number; top: number; bottom: number; w: number; h: number; marks: [number, number, number][] };
export type Step = { t: StepType; ask: string; say: string; look?: Look[] };
/** 答えに入れる部品。pt は塾の先生の目安の点、ok は別の言い方でもよい例 */
export type Element = { role: string; text: string; pt: number; ok?: string };
export type MichiItem = { id: string; label: string; lines: string; min: number; points: number; steps: Step[]; elements: Element[]; example: string; trap?: string };
export type MichiQuestion = { id: string; no: number; title: string; field: string; minutes: number; start: string; pages: string[]; items: MichiItem[] };
export type MichiExam = { id: string; school: string; year: number; minutes: number; maxScore: number; plan: [string, string][]; questions: MichiQuestion[] };

export type MichiState = { status: "loading" } | { status: "error" } | { status: "ok"; exams: MichiExam[] };

let cache: Promise<MichiExam[]> | null = null;
function load() {
  if (cache) return cache;
  const p: Promise<MichiExam[]> = fetch("/api/kokugo-michi/michi.json").then(async (r) => {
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

/** 記録は「kaisei-2019-1@問一」ごと。got は最後に自分でつけた点 */
export type MichiProgress = Record<string, KijutsuRecord>;
const store = createProfileStore<MichiProgress>("kokugo-michi:v1", {}, "entries");
export const useMichiProgress = store.use;

/** 8割以上＝〇、半分以上＝△ */
export const michiGrade = (got: number, points: number): Grade => (got >= points * 0.8 ? "ok" : got * 2 >= points ? "unsure" : "ng");

export function recordMichi(id: string, got: number, points: number) {
  const current = store.get();
  store.set({ ...current, [id]: { ...graded(current[id], michiGrade(got, points)), got } });
}
