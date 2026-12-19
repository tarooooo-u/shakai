"use client";

import { useEffect, useState } from "react";
import { createLocalStore } from "../localStore";
import type { Progress } from "../progress";
import { isDone } from "./progress";

// 開成・渋幕・海城の入試（算数）。scripts/sansu/past.mjs が private/sansu/past/<学校>/ から作る。
// 本番：functions/api/sansu/[[path]].ts が D1・R2 から返す（ログインした人だけ）。
// 大問ごとに1画面で、〇△× は小問ごとにつける。記録は sansu-progress:v1 に「<学校>-<年>-<大問>@<小問>」。

export type SchoolId = "kaisei" | "shibumaku" | "kaijo";
export const SCHOOLS: { id: SchoolId; name: string; mark: string; note?: string }[] = [
  { id: "kaisei", name: "開成", mark: "開" },
  { id: "shibumaku", name: "渋幕", mark: "渋", note: "2015年度から今の形（大問5つ）になったよ。新しい年からやろう。" },
  { id: "kaijo", name: "海城", mark: "海", note: "2月3日の「一般入試②」の問題だよ。大問1の小問集合を全部取るのが大事。" },
];
export const schoolOf = (id: SchoolId) => SCHOOLS.find((s) => s.id === id)!;

/** 取るべき度：A 取るべき・B できれば・C あとまわし（平均点をもとにした推定） */
export type Rank = "A" | "B" | "C";
export const RANK_LABEL: Record<Rank, string> = { A: "取るべき", B: "できれば", C: "あとまわし" };
export const RANK_STYLE: Record<Rank, string> = {
  A: "bg-accent text-accent-ink",
  B: "border border-accent text-accent",
  C: "bg-surface-2 text-muted",
};

export type PastItem = { id: string; label: string; rank: Rank; answer: string; reason: string };
export type PastQuestion = {
  id: string;
  year: number;
  no: number;
  topic: string;
  theme: string;
  // 以下は画像の URL
  problem: string;
  /** 解答用紙 */
  sheet: string | null;
  answer: string | null;
  /** 答えが大問ごとに分けられない年の、その年の答えぜんぶ */
  yearAnswers: string | null;
  explanation: string | null;
  /** 場合の数のカードにある解き方（HTML） */
  guide: string | null;
  items: PastItem[];
};
export type PastYear = { year: number; examineeAvg: number | null; passerAvg: number | null };
export type PastData = { maxScore: number; themes: string[]; years: PastYear[]; questions: PastQuestion[] };

/** どこまで解くか：A だけ → A・B → ぜんぶ */
export type Scope = "A" | "AB" | "ABC";
export const SCOPES: { id: Scope; label: string }[] = [
  { id: "A", label: "A だけ" },
  { id: "AB", label: "A・B" },
  { id: "ABC", label: "ぜんぶ" },
];
// 学校ごとに覚える
export const pastScope: Record<SchoolId, ReturnType<typeof createLocalStore<Scope>>> = {
  kaisei: createLocalStore<Scope>("sansu-drill:kaisei-scope:v1", "A"),
  shibumaku: createLocalStore<Scope>("sansu-drill:shibumaku-scope:v1", "A"),
  kaijo: createLocalStore<Scope>("sansu-drill:kaijo-scope:v1", "A"),
};

export const itemsIn = (q: PastQuestion, scope: Scope) => q.items.filter((x) => scope.includes(x.rank));
/** その範囲に、まだ消えていない小問があるか */
export const isOpen = (q: PastQuestion, scope: Scope, progress: Progress) => itemsIn(q, scope).some((x) => !isDone(progress[x.id]));

export type PastState = { status: "loading" } | { status: "error" } | { status: "ok"; data: PastData };

const cache: Partial<Record<SchoolId, Promise<PastData>>> = {};

function load(school: SchoolId): Promise<PastData> {
  const cached = cache[school];
  if (cached) return cached;
  const p: Promise<PastData> = fetch(`/api/sansu/${school}.json`).then((r) => {
    if (!r.ok) throw new Error(`${r.status}`);
    return r.json();
  });
  cache[school] = p;
  p.catch(() => delete cache[school]);
  return p;
}

export function usePast(school: SchoolId): PastState {
  const [state, setState] = useState<PastState>({ status: "loading" });
  useEffect(() => {
    let alive = true;
    load(school).then(
      (data) => alive && setState({ status: "ok", data }),
      () => alive && setState({ status: "error" }),
    );
    return () => {
      alive = false;
    };
  }, [school]);
  return state;
}
