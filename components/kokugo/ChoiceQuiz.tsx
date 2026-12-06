"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { toggleKokugoFavorite, useKokugoFavorites, favKey, type Drill } from "@/lib/kokugo/marks";
import { isRetired, type QuestionRecord } from "@/lib/progress";
import type { Grade } from "@/lib/types";
import { BackButton, BarButton, BottomBar, FavoriteButton, LookingBackNote, RetireButton, StatusBadge } from "../ui";

/** 4択の1問。id は、そのドリルの記録のキー */
export type ChoiceItem = {
  id: string;
  /** 問題の種類（作品→作者・表現技法 など） */
  tag: string;
  ask: ReactNode;
  choices: string[];
  isCorrect: (choice: string) => boolean;
  /** 答えたあとに出す説明 */
  explain: ReactNode;
  /** 選択肢の字を小さめに（意味を選ぶ問題など、選択肢が長いとき） */
  small?: boolean;
};

/**
 * 国語の一問一答（文学史・語彙・ことば知識）の4択。社会の Quiz と同じく
 * 「✕ 終了」「← 前へ（ひとつ前の問題を見返す）」「☆」、答えたあとの「もう出さない」がある。
 * キーボード：1〜4 で選ぶ、Enter で次へ、← で見返す、Esc で終了
 */
export default function ChoiceQuiz({
  drill,
  items,
  progress,
  record,
  retire,
  onFinish,
}: {
  drill: Drill;
  items: ChoiceItem[];
  progress: Record<string, QuestionRecord>;
  record: (id: string, grade: Grade) => void;
  retire: (id: string, on: boolean) => void;
  onFinish: (grades: Record<string, Grade>) => void;
}) {
  const [index, setIndex] = useState(0);
  // 何問目で何を選んだか（"" はわからない）。見返すときにも使う
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [grades, setGrades] = useState<Record<string, Grade>>({});
  const [looking, setLooking] = useState(false);
  const favorites = useKokugoFavorites();

  const at = looking ? index - 1 : index;
  const item = items[at];
  const picked = picks[at] ?? null;
  const last = index + 1 >= items.length;

  const answer = useCallback(
    (c: string) => {
      if (looking || picks[index] !== undefined) return;
      const it = items[index];
      const grade: Grade = it.isCorrect(c) ? "ok" : "ng";
      record(it.id, grade);
      setPicks((p) => ({ ...p, [index]: c }));
      setGrades((g) => ({ ...g, [it.id]: grade }));
    },
    [looking, picks, index, items, record],
  );
  const next = useCallback(() => {
    if (last) return onFinish(grades);
    setIndex(index + 1);
    window.scrollTo(0, 0);
  }, [last, onFinish, grades, index]);
  const lookBack = useCallback((on: boolean) => {
    setLooking(on);
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest("input, textarea")) return;
      let handled = true;
      if (e.key === "Escape") onFinish(grades);
      else if (looking) {
        if (e.key === "Enter" || e.key === "ArrowRight") lookBack(false);
        else handled = false;
      } else if (e.key === "ArrowLeft" && index > 0) lookBack(true);
      else if (picked === null) {
        const i = Number(e.key) - 1;
        if (i >= 0 && i < item.choices.length) answer(item.choices[i]);
        else handled = false;
      } else if (e.key === "Enter") next();
      else handled = false;
      if (handled) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [looking, index, picked, item, answer, next, lookBack, onFinish, grades]);

  const r = progress[item.id];
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onFinish(grades)} className="min-h-11 rounded-xl px-2 text-sm font-semibold text-muted hover:text-ink">
          ✕ 終了
        </button>
        {index > 0 && !looking && <BackButton onClick={() => lookBack(true)} />}
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(index / items.length) * 100}%` }} />
        </div>
        <span className="text-sm font-semibold tabular-nums text-muted">
          {at + 1} / {items.length}
        </span>
      </div>

      {looking && <LookingBackNote />}

      <article className="space-y-5 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-8">
        <div className="flex items-start gap-2">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <span className="rounded-full border border-accent/40 px-2.5 py-0.5 text-xs font-bold text-accent">{item.tag}</span>
            <StatusBadge record={r} />
          </div>
          {picked !== null && <RetireButton on={isRetired(r)} onClick={() => retire(item.id, !isRetired(r))} />}
          <FavoriteButton on={favorites.includes(favKey(drill, item.id))} onClick={() => toggleKokugoFavorite(drill, item.id)} />
        </div>

        <div className="text-xl leading-relaxed font-bold">{item.ask}</div>

        <div className="grid gap-2">
          {item.choices.map((c, k) => {
            const right = item.isCorrect(c);
            const state = picked === null ? "" : right ? "border-ok bg-ok/10" : c === picked ? "border-ng bg-ng/10" : "opacity-50";
            return (
              <button
                key={c}
                type="button"
                disabled={picked !== null}
                onClick={() => answer(c)}
                className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 border-line bg-surface px-4 py-2 text-left font-bold ${item.small ? "text-base" : "text-lg"} ${state}`}
              >
                <span className="w-6 shrink-0 text-base text-muted">{"アイウエ"[k]}</span>
                <span className="flex-1">{c}</span>
                {picked !== null && right && <span className="text-ok">〇</span>}
                {picked !== null && !right && c === picked && <span className="text-ng">×</span>}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="space-y-1 border-t border-line pt-4">
            {picked === "" && <p className="text-sm font-bold text-ng">わからない</p>}
            {item.explain}
          </div>
        )}
      </article>

      <BottomBar>
        {looking ? (
          <BarButton onClick={() => lookBack(false)}>いまの問題にもどる →</BarButton>
        ) : picked !== null ? (
          <BarButton onClick={next}>{last ? "けっかを見る" : "次へ"}</BarButton>
        ) : (
          <button
            type="button"
            onClick={() => answer("")}
            className="min-h-16 w-full rounded-2xl border-2 border-line bg-surface text-base font-bold text-muted"
          >
            わからない
          </button>
        )}
      </BottomBar>
    </div>
  );
}
