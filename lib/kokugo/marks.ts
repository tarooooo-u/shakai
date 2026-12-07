"use client";

// 国語の ☆（お気に入り）。社会の favorites:v1 とは別。「ドリル:問題id」の形で、付けた順に持つ。
// 「もう出さない」は各ドリルの記録（QuestionRecord.retired）に持つ（lib/progress.ts の withRetired）。
import { createProfileStore } from "../profiles";

export const DRILLS = ["meu", "kijutsu", "bungaku", "goi", "kotoba"] as const;
export type Drill = (typeof DRILLS)[number];
export const DRILL_LABEL: Record<Drill, string> = { meu: "迷う2択", kijutsu: "記述", bungaku: "文学史", goi: "語彙", kotoba: "ことば知識" };

const store = createProfileStore<string[]>("kokugo-favorites:v1", [], "whole");

export const useKokugoFavorites = store.use;
export const favKey = (drill: Drill, id: string) => `${drill}:${id}`;

export function toggleKokugoFavorite(drill: Drill, id: string) {
  const key = favKey(drill, id);
  const current = store.get();
  store.set(current.includes(key) ? current.filter((x) => x !== key) : [...current, key]);
}

/** ☆を付けた、そのドリルの問題id（付けた順） */
export const favoritesOf = (favorites: string[], drill: Drill) =>
  favorites.filter((k) => k.startsWith(`${drill}:`)).map((k) => k.slice(drill.length + 1));
