"use client";

import { useEffect, useState } from "react";
import {
  AUTHORS,
  ERAS,
  KIND_LABEL,
  QUESTION_BY_ID,
  SETS,
  WORKS,
  WORK_BY_ID,
  choicesOf,
  isCorrect,
  pickSession,
  questionsOf,
  recordBungaku,
  retireBungaku,
  reviewQuestions,
  titleOf,
  useBungakuProgress,
  type Author,
  type BQuestion,
  type BungakuProgress,
  type Work,
} from "@/lib/kokugo/bungaku";
import { isGraduated, needsReview } from "@/lib/progress";
import type { Grade } from "@/lib/types";
import { BarButton, BottomBar, GradeMark, Section } from "../ui";
import ChoiceQuiz, { type ChoiceItem } from "./ChoiceQuiz";

type Run = { kind: "quiz"; qs: BQuestion[]; items: ChoiceItem[] } | { kind: "result"; qs: BQuestion[]; grades: Record<string, Grade> } | null;

const toItem = (q: BQuestion): ChoiceItem => ({
  id: q.id,
  tag: KIND_LABEL[q.kind],
  ask: q.ask,
  choices: choicesOf(q),
  isCorrect: (c) => isCorrect(q, c),
  explain: <Explain q={q} />,
});

/**
 * 国語・文学史（作品と作家の表から4択を作って解く）。国語の画面（KokugoApp）の中で出す。
 * 過去問ではなく、自作の説明文だけを使う（content/kokugo/bungaku/*.csv）。
 * view … home＝解く、list＝一覧。start … 開いてすぐ解く問題 id（ダッシュボード・☆の一覧から）
 */
export default function BungakuSection({
  view,
  start,
  onFocus,
}: {
  view: "home" | "list";
  start?: string[];
  onFocus: (on: boolean) => void;
}) {
  const progress = useBungakuProgress();
  const quizOf = (qs: BQuestion[]): Run => ({ kind: "quiz", qs, items: qs.map(toItem) });
  const [run, setRun] = useState<Run>(() =>
    start?.length ? quizOf(start.map((id) => QUESTION_BY_ID.get(id)).filter((q) => q !== undefined)) : null,
  );
  const [runKey, setRunKey] = useState(0);
  useEffect(() => onFocus(run?.kind === "quiz"), [run, onFocus]);

  const show = (next: Run) => {
    setRun(next);
    window.scrollTo(0, 0);
  };
  const begin = (qs: BQuestion[]) => {
    if (!qs.length) return;
    setRunKey((k) => k + 1);
    show(quizOf(qs));
  };

  if (run?.kind === "quiz")
    return (
      <ChoiceQuiz
        key={runKey}
        drill="bungaku"
        items={run.items}
        progress={progress}
        record={recordBungaku}
        retire={retireBungaku}
        onFinish={(grades) => show(Object.keys(grades).length ? { kind: "result", qs: run.qs, grades } : null)}
      />
    );
  if (run?.kind === "result") return <Result qs={run.qs} grades={run.grades} onRetry={begin} onBack={() => show(null)} />;
  return view === "home" ? <Home progress={progress} onStart={begin} /> : <List />;
}

// ───── ホーム ─────

export function bungakuCount(qs: BQuestion[], progress: BungakuProgress) {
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

function Home({ progress, onStart }: { progress: BungakuProgress; onStart: (qs: BQuestion[]) => void }) {
  const review = reviewQuestions(progress);
  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">文学史</h1>
        <p className="text-sm leading-relaxed text-muted">
          作品と作者、書かれた時代を4択で答えよう。10問ずつ出るよ。〇が2回続いた問題は「卒業」して、出なくなる。
        </p>
      </header>

      {review.length > 0 && (
        <button
          type="button"
          onClick={() => onStart(pickSession(review, progress))}
          className="flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 border-ng/50 bg-ng/5 px-4 text-left font-bold text-ng"
        >
          <span className="flex-1">まちがえた問題をもう一度</span>
          <span className="text-sm">{review.length}問 ›</span>
        </button>
      )}

      {[
        { title: "時代で選ぶ", ids: SETS.filter((s) => s.id !== "uta" && s.id !== "jido").map((s) => s.id) },
        { title: "ジャンルで選ぶ", ids: ["uta", "jido"] },
      ].map((g) => (
        <Section key={g.title} title={g.title}>
          <div className="grid gap-2 sm:grid-cols-2">
            {g.ids.map((id) => {
              const set = SETS.find((s) => s.id === id)!;
              const qs = questionsOf(id);
              const c = bungakuCount(qs, progress);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onStart(pickSession(qs, progress))}
                  className="min-h-16 rounded-2xl border-2 border-accent/30 bg-accent/5 px-4 py-2 text-left hover:border-accent"
                >
                  <span className="block text-lg font-bold">{set.label}</span>
                  <span className="block text-xs text-muted">
                    {c.total}問　解いた {c.solved}・卒業 {c.graduated}
                    {c.review > 0 && <span className="text-ng">・復習 {c.review}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </Section>
      ))}

      <p className="text-xs leading-relaxed text-muted">
        問題の種類：{Object.values(KIND_LABEL).join("・")}。作品 {WORKS.length}・作家 {AUTHORS.length}人。
      </p>
    </div>
  );
}

/** 平安時代・昭和（戦前）・平成以降・外国 */
const eraLabel = (era: string) => (era === "外国" || era.startsWith("昭和") || era === "平成以降" ? era : `${era}時代`);

// ───── 解く ─────

function WorkLine({ w }: { w: Work }) {
  return (
    <div className="space-y-1">
      <p>
        <span className="text-lg font-bold">{titleOf(w)}</span>
        <span className="ml-1 text-sm text-muted">{w.yomi}</span>
      </p>
      <p className="text-sm">
        {w.author ? `${w.author}（${w.role}）` : "作者はわかっていない"}・{w.era === "外国" ? w.country : eraLabel(w.era)}・{w.year}年・{w.genre}
      </p>
      <p className="text-sm leading-relaxed text-muted">{w.note}</p>
    </div>
  );
}

function AuthorLine({ a }: { a: Author }) {
  const works = a.works.map((id) => WORK_BY_ID.get(id)!);
  return (
    <div className="space-y-1">
      <p>
        <span className="text-lg font-bold">{a.name}</span>
        <span className="ml-1 text-sm text-muted">{a.yomi}</span>
      </p>
      <p className="text-sm">
        {eraLabel(a.era)}・{a.field}
      </p>
      <p className="text-sm leading-relaxed text-muted">{a.note}</p>
      {works.length > 0 && <p className="text-sm">作品：{works.map(titleOf).join("・")}</p>}
    </div>
  );
}

function Explain({ q }: { q: BQuestion }) {
  const author = q.work ? AUTHORS.find((a) => a.name === q.work!.author) : undefined;
  return (
    <div className="space-y-3 rounded-2xl border border-line bg-surface p-4">
      {q.work && <WorkLine w={q.work} />}
      {q.author && <AuthorLine a={q.author} />}
      {author && (
        <div className="border-t border-line pt-3">
          <AuthorLine a={author} />
        </div>
      )}
    </div>
  );
}

function Result({
  qs,
  grades,
  onRetry,
  onBack,
}: {
  qs: BQuestion[];
  grades: Record<string, Grade>;
  onRetry: (qs: BQuestion[]) => void;
  onBack: () => void;
}) {
  const done = qs.filter((q) => grades[q.id]);
  const wrong = done.filter((q) => grades[q.id] !== "ok");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">けっか</h1>
      <p className="text-3xl font-bold tabular-nums">
        {done.length - wrong.length} <span className="text-base text-muted">/ {done.length}問 正解</span>
      </p>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {done.map((q) => (
          <li key={q.id} className="flex gap-3 px-3 py-2 text-sm">
            <GradeMark grade={grades[q.id]} />
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-muted">{KIND_LABEL[q.kind]}</span>
              <span className="flex min-w-0 gap-1">
                <span className="min-w-0 truncate">
                  {q.kind === "setsumei" ? q.work!.note : q.kind === "jinbutsu" ? q.author!.note : q.work ? titleOf(q.work) : q.author!.name}
                </span>
                <span className="shrink-0">
                  　→　<span className="font-bold">{q.kind === "setsumei" ? titleOf(q.work!) : q.answer}</span>
                </span>
              </span>
            </span>
          </li>
        ))}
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

// ───── 一覧 ─────

function List() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">文学史の一覧</h1>
        <p className="text-sm text-muted">時代ごとに、作品と作家を並べたよ。行を押すと説明が出る。</p>
      </header>
      {ERAS.map((era) => {
        const works = WORKS.filter((w) => w.era === era).sort((a, b) => parseInt(a.year) - parseInt(b.year));
        const authors = AUTHORS.filter((a) => a.era === era && a.works.length === 0);
        if (!works.length && !authors.length) return null;
        return (
          <Section key={era} title={era === "外国" ? "外国の文学" : eraLabel(era)}>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
              {works.map((w) => (
                <li key={w.id}>
                  <button
                    type="button"
                    onClick={() => setOpen(open === w.id ? null : w.id)}
                    className="flex w-full flex-wrap items-baseline gap-x-3 gap-y-0.5 px-3 py-2 text-left"
                  >
                    <span className="font-bold">{titleOf(w)}</span>
                    <span className="text-sm">{w.author || "作者不明"}</span>
                    <span className="ml-auto text-xs text-muted">
                      {w.era === "外国" ? `${w.country}・` : ""}
                      {w.year}・{w.genre}
                    </span>
                    {open === w.id && <span className="w-full pt-1 text-sm leading-relaxed text-muted">{w.note}</span>}
                  </button>
                </li>
              ))}
              {authors.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setOpen(open === a.id ? null : a.id)}
                    className="flex w-full flex-wrap items-baseline gap-x-3 gap-y-0.5 px-3 py-2 text-left"
                  >
                    <span className="font-bold">{a.name}</span>
                    <span className="ml-auto text-xs text-muted">{a.field}</span>
                    {open === a.id && <span className="w-full pt-1 text-sm leading-relaxed text-muted">{a.note}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </Section>
        );
      })}
    </div>
  );
}
