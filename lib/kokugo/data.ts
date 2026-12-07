"use client";

import { useEffect, useState } from "react";
import type { KijutsuItem, KokugoIndex, KokugoItem, KokugoTest } from "./types";

// 国語のデータは /api/kokugo/*.json から読む。
// 本番：functions/api/kokugo/[file].ts が D1 から返す（ログインした人だけ）。手元（npm run dev）：public/api/kokugo/ のコピー。
const cache = new Map<string, Promise<unknown>>();

function load<T>(file: string): Promise<T> {
  let p = cache.get(file);
  if (!p) {
    p = fetch(`/api/kokugo/${file}.json`).then((r) => {
      if (!r.ok) throw new Error(`${r.status}`);
      return r.json();
    });
    // 失敗したら次はもう一度読む
    p.catch(() => cache.delete(file));
    cache.set(file, p);
  }
  return p as Promise<T>;
}

export const loadTest = (id: string) => load<KokugoTest>(id);

export type IndexState = { status: "loading" } | { status: "error" } | { status: "ok"; index: KokugoIndex };

export function useKokugoIndex(): IndexState {
  const [state, setState] = useState<IndexState>({ status: "loading" });
  useEffect(() => {
    let alive = true;
    load<KokugoIndex>("index").then(
      (index) => alive && setState({ status: "ok", index }),
      () => alive && setState({ status: "error" }),
    );
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

/** 問題 id の順に、解くための1問ずつを用意する（必要な試験のファイルを読む） */
export async function loadItems(index: KokugoIndex, ids: string[]): Promise<KokugoItem[]> {
  const testOf = new Map(index.questions.map((q) => [q.id, q.test]));
  const testIds = [...new Set(ids.map((id) => testOf.get(id)).filter((t): t is string => !!t))];
  const tests = await Promise.all(testIds.map(loadTest));
  const byId = new Map<string, KokugoItem>();
  for (const test of tests)
    for (const part of test.parts) for (const question of part.questions) byId.set(question.id, { test, part, question });
  return ids.map((id) => byId.get(id)).filter((x): x is KokugoItem => !!x);
}

/** 記述ドリル：問題 id の順に、解くための1問ずつを用意する */
export async function loadKijutsu(index: KokugoIndex, ids: string[]): Promise<KijutsuItem[]> {
  const testOf = new Map((index.kijutsu ?? []).map((q) => [q.id, q.test]));
  const testIds = [...new Set(ids.map((id) => testOf.get(id)).filter((t): t is string => !!t))];
  const tests = await Promise.all(testIds.map(loadTest));
  const byId = new Map<string, KijutsuItem>();
  for (const test of tests)
    for (const part of test.parts) for (const question of part.kijutsu ?? []) byId.set(question.id, { test, part, question });
  return ids.map((id) => byId.get(id)).filter((x): x is KijutsuItem => !!x);
}
