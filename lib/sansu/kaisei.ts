"use client";

import { useEffect, useState } from "react";
import { createLocalStore } from "../localStore";
import type { Progress } from "../progress";
import { isDone } from "./progress";

// 開成の入試（算数）。scripts/sansu/kaisei.mjs が private/sansu/kaisei/ から作る。
// 本番：functions/api/sansu/[[path]].ts が D1・R2 から返す（ログインした人だけ）。
// 大問ごとに1画面で、〇△× は小問ごとにつける。記録は sansu-progress:v1 に「kaisei-<年>-<大問>@<小問>」。

/** 取るべき度：A 取るべき・B できれば・C あとまわし（平均点をもとにした推定） */
export type Rank = "A" | "B" | "C";
export const RANK_LABEL: Record<Rank, string> = { A: "取るべき", B: "できれば", C: "あとまわし" };
export const RANK_STYLE: Record<Rank, string> = {
  A: "bg-accent text-accent-ink",
  B: "border border-accent text-accent",
  C: "bg-surface-2 text-muted",
};

export type KaiseiItem = { id: string; label: string; rank: Rank; answer: string; reason: string };
export type KaiseiQuestion = {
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
  items: KaiseiItem[];
};
export type KaiseiYear = { year: number; examineeAvg: number | null; passerAvg: number | null };
export type KaiseiData = { themes: string[]; years: KaiseiYear[]; questions: KaiseiQuestion[] };

/** どこまで解くか：A だけ → A・B → ぜんぶ */
export type Scope = "A" | "AB" | "ABC";
export const SCOPES: { id: Scope; label: string }[] = [
  { id: "A", label: "A だけ" },
  { id: "AB", label: "A・B" },
  { id: "ABC", label: "ぜんぶ" },
];
export const kaiseiScope = createLocalStore<Scope>("sansu-drill:kaisei-scope:v1", "A");

export const itemsIn = (q: KaiseiQuestion, scope: Scope) => q.items.filter((x) => scope.includes(x.rank));
/** その範囲に、まだ消えていない小問があるか */
export const isOpen = (q: KaiseiQuestion, scope: Scope, progress: Progress) => itemsIn(q, scope).some((x) => !isDone(progress[x.id]));

export type KaiseiState = { status: "loading" } | { status: "error" } | { status: "ok"; data: KaiseiData };

let cache: Promise<KaiseiData> | null = null;

function load(): Promise<KaiseiData> {
  if (!cache) {
    cache = fetch("/api/sansu/kaisei.json").then((r) => {
      if (!r.ok) throw new Error(`${r.status}`);
      return r.json();
    });
    cache.catch(() => (cache = null));
  }
  return cache;
}

export function useKaisei(): KaiseiState {
  const [state, setState] = useState<KaiseiState>({ status: "loading" });
  useEffect(() => {
    let alive = true;
    load().then(
      (data) => alive && setState({ status: "ok", data }),
      () => alive && setState({ status: "error" }),
    );
    return () => {
      alive = false;
    };
  }, []);
  return state;
}
