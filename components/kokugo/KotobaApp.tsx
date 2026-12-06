"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  FIELDS,
  FIELD_LABEL,
  QUESTIONS,
  choicesOf,
  pickSession,
  questionsOf,
  recordKotoba,
  reviewQuestions,
  useKotobaProgress,
  type KQuestion,
  type KotobaProgress,
} from "@/lib/kokugo/kotoba";
import { leaveProfile, useCurrentProfile, useHydrated, type Profile } from "@/lib/profiles";
import { isGraduated, needsReview } from "@/lib/progress";
import { useAppBoot, useRememberSubject } from "@/lib/subjects";
import type { Grade } from "@/lib/types";
import { ProfileBadge } from "../ProfileGate";
import SubjectSwitch, { useSubjectGuard } from "../SubjectSwitch";
import { BarButton, BottomBar, GradeMark, Section } from "../ui";

type Run = { kind: "quiz"; qs: KQuestion[] } | { kind: "result"; qs: KQuestion[]; grades: Record<string, Grade> } | null;

const NAV = "flex min-h-9 shrink-0 items-center rounded-lg px-3 text-sm font-bold text-muted";

/**
 * 国語・ことば知識ドリル（/kokugo/kotoba）。同じ漢字・表現技法・俳句と短歌・慣用句の4択。
 * 問題と解説は自作（content/kokugo/kotoba/questions.csv）。
 */
export default function KotobaApp() {
  const hydrated = useHydrated();
  const profile = useCurrentProfile();
  useAppBoot();
  useSubjectGuard("kokugo", profile !== null, hydrated);

  if (!hydrated || !profile) return null;
  return (
    <div data-subject="kokugo" className="flex flex-1">
      <Main key={profile.id} profile={profile} />
    </div>
  );
}

function Main({ profile }: { profile: Profile }) {
  useRememberSubject("kokugo");
  const progress = useKotobaProgress();
  const [run, setRun] = useState<Run>(null);
  const [runKey, setRunKey] = useState(0);

  const show = (next: Run) => {
    setRun(next);
    window.scrollTo(0, 0);
  };
  const start = (qs: KQuestion[]) => {
    if (!qs.length) return;
    setRunKey((k) => k + 1);
    show({ kind: "quiz", qs });
  };

  const content = (() => {
    if (run?.kind === "quiz")
      return <Quiz key={runKey} qs={run.qs} onFinish={(grades) => show({ kind: "result", qs: run.qs, grades })} />;
    if (run?.kind === "result")
      return <Result qs={run.qs} grades={run.grades} onRetry={start} onBack={() => show(null)} />;
    return <Home progress={progress} onStart={start} />;
  })();

  return (
    <div className="min-w-0 flex-1">
      <div className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-2 py-1.5 sm:px-4">
          <SubjectSwitch subject="kokugo" onHome={() => show(null)} />
          <button
            type="button"
            onClick={leaveProfile}
            aria-label={`${profile.name}（人を切りかえる）`}
            className="flex min-h-10 items-center gap-2 rounded-xl px-2 text-sm font-bold hover:bg-surface-2"
          >
            <ProfileBadge profile={profile} size="sm" />
            {profile.name}
          </button>
        </div>
        {!run && (
          <nav className="mx-auto flex max-w-3xl gap-1 overflow-x-auto px-2 pb-1.5 sm:px-4">
            <Link href="/kokugo" className={NAV}>
              迷う2択
            </Link>
            <Link href="/kokugo/bungakushi" className={NAV}>
              文学史
            </Link>
            <Link href="/kokugo/goi" className={NAV}>
              語彙
            </Link>
            <button type="button" aria-pressed onClick={() => show(null)} className={`${NAV} aria-pressed:bg-accent/10 aria-pressed:text-accent`}>
              ことば
            </button>
          </nav>
        )}
      </div>
      <main className="mx-auto w-full max-w-3xl px-4 py-5 sm:px-6 sm:py-8">{content}</main>
    </div>
  );
}

// ───── ホーム ─────

function countOf(qs: KQuestion[], progress: KotobaProgress) {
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

function Home({ progress, onStart }: { progress: KotobaProgress; onStart: (qs: KQuestion[]) => void }) {
  const review = reviewQuestions(progress);
  const all = countOf(QUESTIONS, progress);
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
          onClick={() => onStart(pickSession(review, progress))}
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
            const c = countOf(qs, progress);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onStart(pickSession(qs, progress))}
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
        onClick={() => onStart(pickSession(QUESTIONS, progress))}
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

// ───── 解く ─────

function Quiz({ qs, onFinish }: { qs: KQuestion[]; onFinish: (grades: Record<string, Grade>) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [grades, setGrades] = useState<Record<string, Grade>>({});
  const q = qs[i];
  // 選択肢は1回分の最初に決める（もどっても変わらないように）
  const choices = useMemo(() => qs.map(choicesOf), [qs]);

  const answer = (c: string) => {
    if (picked !== null) return;
    setPicked(c);
    const grade: Grade = c === q.answer ? "ok" : "ng";
    recordKotoba(q.id, grade);
    setGrades((g) => ({ ...g, [q.id]: grade }));
  };
  const next = () => {
    if (i + 1 >= qs.length) {
      onFinish(grades);
      return;
    }
    setI(i + 1);
    setPicked(null);
    window.scrollTo(0, 0);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-sm text-muted">
        <span className="tabular-nums">
          {i + 1} / {qs.length}
        </span>
        <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs font-bold">{FIELD_LABEL[q.field]}</span>
      </div>
      <p className="text-xl leading-relaxed font-bold">{q.ask}</p>
      <div className="grid gap-2">
        {choices[i].map((c, k) => {
          const right = c === q.answer;
          const state = picked === null ? "" : right ? "border-ok bg-ok/10" : c === picked ? "border-ng bg-ng/10" : "opacity-50";
          return (
            <button
              key={c}
              type="button"
              disabled={picked !== null}
              onClick={() => answer(c)}
              className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 border-line bg-surface px-4 py-2 text-left text-lg font-bold ${state}`}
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
        <div className="space-y-1 rounded-2xl border border-line bg-surface p-4">
          <p className="font-bold">答え：{q.answer}</p>
          <p className="text-sm leading-relaxed text-muted">{q.note}</p>
        </div>
      )}
      <BottomBar>
        {picked !== null ? (
          <BarButton onClick={next}>{i + 1 >= qs.length ? "けっかを見る" : "次へ"}</BarButton>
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

function Result({
  qs,
  grades,
  onRetry,
  onBack,
}: {
  qs: KQuestion[];
  grades: Record<string, Grade>;
  onRetry: (qs: KQuestion[]) => void;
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
              <span className="block text-xs text-muted">{FIELD_LABEL[q.field]}</span>
              <span className="block">{q.ask}</span>
              <span className="block font-bold">→ {q.answer}</span>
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
