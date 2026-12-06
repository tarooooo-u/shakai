"use client";

import { useEffect, useState } from "react";
import {
  FIELDS,
  FIELD_LABEL,
  QUESTIONS,
  QUESTION_BY_ID,
  choicesOf,
  pickSession,
  questionsOf,
  recordKotoba,
  retireKotoba,
  reviewQuestions,
  useKotobaProgress,
  type KQuestion,
  type KotobaProgress,
} from "@/lib/kokugo/kotoba";
import { isGraduated, needsReview } from "@/lib/progress";
import type { Grade } from "@/lib/types";
import { BarButton, BottomBar, GradeMark, Section } from "../ui";
import ChoiceQuiz, { type ChoiceItem } from "./ChoiceQuiz";

type Run = { kind: "quiz"; items: ChoiceItem[] } | { kind: "result"; items: ChoiceItem[]; grades: Record<string, Grade> } | null;

const toItem = (q: KQuestion): ChoiceItem => ({
  id: q.id,
  tag: FIELD_LABEL[q.field],
  ask: q.ask,
  choices: choicesOf(q),
  isCorrect: (c) => c === q.answer,
  small: q.answer.length > 12,
  explain: (
    <>
      <p className="font-bold">答え：{q.answer}</p>
      <p className="text-sm leading-relaxed text-muted">{q.note}</p>
    </>
  ),
});

/**
 * 国語・ことば知識（同じ漢字・表現技法・俳句と短歌・慣用句の4択）。国語の画面（KokugoApp）の中で出す。
 * 問題と解説は自作（content/kokugo/kotoba/questions.csv）。
 * start … 開いてすぐ解く問題 id（ダッシュボード・☆の一覧から）
 */
export default function KotobaSection({ start, onFocus }: { start?: string[]; onFocus: (on: boolean) => void }) {
  const progress = useKotobaProgress();
  const [run, setRun] = useState<Run>(() =>
    start?.length ? { kind: "quiz", items: start.map((id) => QUESTION_BY_ID.get(id)).filter((q) => q !== undefined).map(toItem) } : null,
  );
  const [runKey, setRunKey] = useState(0);
  useEffect(() => onFocus(run?.kind === "quiz"), [run, onFocus]);

  const show = (next: Run) => {
    setRun(next);
    window.scrollTo(0, 0);
  };
  const begin = (qs: KQuestion[]) => {
    if (!qs.length) return;
    setRunKey((k) => k + 1);
    show({ kind: "quiz", items: qs.map(toItem) });
  };

  if (run?.kind === "quiz")
    return (
      <ChoiceQuiz
        key={runKey}
        drill="kotoba"
        items={run.items}
        progress={progress}
        record={recordKotoba}
        retire={retireKotoba}
        onFinish={(grades) => show(Object.keys(grades).length ? { kind: "result", items: run.items, grades } : null)}
      />
    );
  if (run?.kind === "result")
    return (
      <Result
        items={run.items}
        grades={run.grades}
        onRetry={(ids) => begin(ids.map((id) => QUESTION_BY_ID.get(id)!))}
        onBack={() => show(null)}
      />
    );
  return <Home progress={progress} onStart={(qs) => begin(pickSession(qs, progress))} onReview={(qs) => begin(qs)} />;
}

export function kotobaCount(qs: KQuestion[], progress: KotobaProgress) {
  let solved = 0;
  let graduated = 0;
  let review = 0;
  for (const q of qs) {
    const r = progress[q.id];
    if (r) solved++;
    if (isGraduated(r)) graduated++;
    if (needsReview(r)) review++;
  }
  return { total: qs.length, solved, graduated, review };
}

function Home({
  progress,
  onStart,
  onReview,
}: {
  progress: KotobaProgress;
  onStart: (qs: KQuestion[]) => void;
  onReview: (qs: KQuestion[]) => void;
}) {
  const review = reviewQuestions(progress);
  const all = kotobaCount(QUESTIONS, progress);
  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">ことば知識</h1>
        <p className="text-sm leading-relaxed text-muted">
          入試で毎年のように出る、ことばの知識を4択で答えよう。10問ずつ出るよ。〇が2回続いた問題は「卒業」して、出なくなる。
        </p>
      </header>

      {review.length > 0 && (
        <button
          type="button"
          onClick={() => onReview(pickSession(review, progress))}
          className="flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 border-ng/50 bg-ng/5 px-4 text-left font-bold text-ng"
        >
          <span className="flex-1">まちがえた問題をもう一度</span>
          <span className="text-sm">{review.length}問 ›</span>
        </button>
      )}

      <Section title="分野で選ぶ">
        <div className="grid gap-2 sm:grid-cols-2">
          {FIELDS.map((f) => {
            const qs = questionsOf(f.id);
            const c = kotobaCount(qs, progress);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onStart(qs)}
                className="min-h-20 rounded-2xl border-2 border-accent/30 bg-accent/5 px-4 py-2 text-left hover:border-accent"
              >
                <span className="block text-lg font-bold">{f.label}</span>
                <span className="block text-xs leading-relaxed text-muted">{f.note}</span>
                <span className="block text-xs text-muted">
                  {c.total}問　解いた {c.solved}・卒業 {c.graduated}
                  {c.review > 0 && <span className="text-ng">・復習 {c.review}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </Section>

      <button
        type="button"
        onClick={() => onStart(QUESTIONS)}
        className="flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 border-line bg-surface px-4 text-left font-bold"
      >
        <span className="flex-1">全部の分野からまぜて</span>
        <span className="text-xs font-normal text-muted">
          {all.total}問　卒業 {all.graduated}
        </span>
      </button>
    </div>
  );
}

function Result({
  items,
  grades,
  onRetry,
  onBack,
}: {
  items: ChoiceItem[];
  grades: Record<string, Grade>;
  onRetry: (ids: string[]) => void;
  onBack: () => void;
}) {
  const done = items.filter((it) => grades[it.id]);
  const wrong = done.filter((it) => grades[it.id] !== "ok").map((it) => it.id);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">けっか</h1>
      <p className="text-3xl font-bold tabular-nums">
        {done.length - wrong.length} <span className="text-base text-muted">/ {done.length}問 正解</span>
      </p>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {done.map((it) => {
          const q = QUESTION_BY_ID.get(it.id)!;
          return (
            <li key={q.id} className="flex gap-3 px-3 py-2 text-sm">
              <GradeMark grade={grades[q.id]} />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted">{FIELD_LABEL[q.field]}</span>
                <span className="block">{q.ask}</span>
                <span className="block font-bold">→ {q.answer}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <BottomBar className="flex gap-2">
        {wrong.length > 0 && (
          <button
            type="button"
            onClick={() => onRetry(wrong)}
            className="min-h-16 flex-1 rounded-2xl border-2 border-accent text-base font-bold text-accent"
          >
            ×だけもう一度（{wrong.length}）
          </button>
        )}
        <div className="flex-1">
          <BarButton onClick={onBack}>もどる</BarButton>
        </div>
      </BottomBar>
    </div>
  );
}
