"use client";

import { useCallback, useEffect, useState } from "react";
import { isRetired, recordGrade, setRetired, useProgress } from "@/lib/progress";
import { BAR_LABEL_MIN, barLabel, type BarSheet } from "@/lib/sheets";
import type { Grade } from "@/lib/types";
import { SERIES_COLORS } from "./SheetView";
import { BarButton, BottomBar, RetireButton, StatusBadge } from "./ui";

export type BarRun = {
  sheetId: string;
  /** 出す行（barKey）。この順に出す */
  targets: string[];
  /** 4択の選択肢（行の名前。開始時に決めておく） */
  choices: Record<string, string[]>;
  graduatedBefore: string[];
};

/** 1本の帯（割合の数字入り）。label は左に出す名前（問題では「？」） */
function Band({ label, percents }: { label: string; percents: number[] }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-[3.5em] shrink-0 text-right text-sm font-bold">{label}</div>
      <div className="flex h-12 min-w-0 flex-1 overflow-hidden rounded-md border border-line">
        {percents.map((p, i) =>
          p > 0 ? (
            <div
              key={i}
              className="flex items-center justify-center overflow-hidden border-r border-white/70 text-xs font-bold text-[#1f2933] tabular-nums last:border-r-0"
              style={{ width: `${p}%`, background: SERIES_COLORS[i] }}
            >
              {p >= BAR_LABEL_MIN && p.toFixed(1)}
            </div>
          ) : null,
        )}
      </div>
    </div>
  );
}

/**
 * 帯グラフ問題：業種ごとの割合の帯グラフを見て、どの工業地帯か（どの行か）を4択で答える。
 * 下に「全国」など比べる帯も出す（入試のグラフと同じく、全国より多いか少ないかで見分ける）。
 */
export default function BarQuiz({ sheet, run, onFinish }: { sheet: BarSheet; run: BarRun; onFinish: (results: Record<string, Grade>) => void }) {
  const quiz = sheet.quiz!;
  const progress = useProgress();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, Grade>>({});
  const key = run.targets[index];
  const answer = barLabel(key);
  const row = sheet.rows.find((r) => r.label === answer)!;
  const ref = quiz.reference ? sheet.rows.find((r) => r.label === quiz.reference) : undefined;
  const choices = run.choices[key];
  const last = index + 1 >= run.targets.length;
  const total = (t: number) => `${(Math.round(t * quiz.totalScale * 10) / 10).toLocaleString()}${quiz.totalUnit}`;

  const pick = useCallback(
    (c: string) => {
      if (picked !== null) return;
      const g: Grade = c === answer ? "ok" : "ng";
      recordGrade(key, g);
      setPicked(c);
      setResults((r) => ({ ...r, [key]: g }));
    },
    [picked, answer, key],
  );
  const next = useCallback(() => {
    if (last) return onFinish(results);
    setIndex(index + 1);
    setPicked(null);
    window.scrollTo(0, 0);
  }, [last, onFinish, results, index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") return onFinish(results);
      if (picked === null) {
        const i = Number(e.key) - 1;
        if (i >= 0 && i < choices.length) pick(choices[i]);
      } else if (e.key === "Enter") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picked, choices, pick, next, onFinish, results]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onFinish(results)} className="min-h-11 rounded-xl px-2 text-sm font-semibold text-muted hover:text-ink">
          ✕ 終了
        </button>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(index / run.targets.length) * 100}%` }} />
        </div>
        <span className="text-sm font-semibold tabular-nums text-muted">
          {index + 1} / {run.targets.length}
        </span>
      </div>

      <article className="space-y-5 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-8">
        <div className="flex items-start gap-2">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <span className="rounded-full border border-accent/40 px-2.5 py-0.5 text-xs font-bold text-accent">{quiz.title}</span>
            <StatusBadge record={progress[key]} />
          </div>
          {picked !== null && <RetireButton on={isRetired(progress[key])} onClick={() => setRetired(key, !isRetired(progress[key]))} />}
        </div>

        <p className="text-lg leading-relaxed font-semibold sm:text-xl">{quiz.ask}</p>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {sheet.series.map((s, i) => (
              <span key={s} className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-3.5 rounded-sm" style={{ background: SERIES_COLORS[i] }} />
                <span className="font-semibold">{s}</span>
              </span>
            ))}
            <span className="ml-auto text-xs text-muted">（％）</span>
          </div>
          <Band label="？" percents={row.percents} />
          {ref && <Band label={ref.label} percents={ref.percents} />}
          {quiz.totalUnit && (
            <p className="text-sm text-muted">
              {quiz.totalLabel}：？は {total(row.total)}
              {ref && `（${ref.label} ${total(ref.total)}）`}
            </p>
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {choices.map((c, k) => {
            const right = c === answer;
            const state = picked === null ? "" : right ? "border-ok bg-ok/10" : c === picked ? "border-ng bg-ng/10" : "opacity-50";
            return (
              <button
                key={c}
                type="button"
                disabled={picked !== null}
                onClick={() => pick(c)}
                className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 border-line bg-surface px-4 py-2 text-left text-base font-bold ${state}`}
              >
                <span className="w-6 shrink-0 text-muted">{"アイウエ"[k]}</span>
                <span className="flex-1">{c}</span>
                {picked !== null && right && <span className="text-ok">〇</span>}
                {picked !== null && !right && c === picked && <span className="text-ng">×</span>}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="space-y-1 border-t border-line pt-4">
            <p className="font-bold">答え：{answer}</p>
            <p className="text-sm leading-relaxed">{quiz.notes[answer]}</p>
          </div>
        )}
      </article>

      <p className="text-[11px] leading-relaxed text-muted">出典：{sheet.source}</p>

      <BottomBar>
        {picked !== null ? (
          <BarButton onClick={next}>{last ? "けっかを見る" : "次へ"}</BarButton>
        ) : (
          <button type="button" onClick={() => pick("")} className="min-h-16 w-full rounded-2xl border-2 border-line bg-surface text-base font-bold text-muted">
            わからない
          </button>
        )}
      </BottomBar>
    </div>
  );
}
