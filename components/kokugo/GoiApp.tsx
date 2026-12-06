"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  KINDS,
  KIND_LABEL,
  KIND_TITLE,
  LEVELS,
  LEVEL_LABEL,
  SETS,
  WORDS,
  answerOf,
  choicesOf,
  fitsExample,
  pickSession,
  questionsOf,
  recordGoi,
  reviewQuestions,
  splitExample,
  useGoiProgress,
  type GQuestion,
  type GoiProgress,
  type Word,
} from "@/lib/kokugo/goi";
import { leaveProfile, useCurrentProfile, useHydrated, type Profile } from "@/lib/profiles";
import { isGraduated, needsReview } from "@/lib/progress";
import { useAppBoot, useRememberSubject } from "@/lib/subjects";
import type { Grade } from "@/lib/types";
import { ProfileBadge } from "../ProfileGate";
import SubjectSwitch, { useSubjectGuard } from "../SubjectSwitch";
import { BarButton, BottomBar, GradeMark, Section } from "../ui";

type Page = "home" | "search";
type Run = { kind: "quiz"; qs: GQuestion[] } | { kind: "result"; qs: GQuestion[]; grades: Record<string, Grade> } | null;

/**
 * 国語・語彙ドリル（/kokugo/goi）。語の表から「意味を選ぶ」「（　）に入ることばを選ぶ」の4択を作って解く。
 * 語は保護者の語彙リスト（content/kokugo/goi/list.csv）と、物語によく出ることばなどの追加分（extra.csv）。
 */
export default function GoiApp() {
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
  const progress = useGoiProgress();
  const [page, setPage] = useState<Page>("home");
  const [run, setRun] = useState<Run>(null);
  const [runKey, setRunKey] = useState(0);

  const show = (next: Run) => {
    setRun(next);
    window.scrollTo(0, 0);
  };
  const start = (qs: GQuestion[]) => {
    if (!qs.length) return;
    setRunKey((k) => k + 1);
    show({ kind: "quiz", qs });
  };

  const content = (() => {
    if (run?.kind === "quiz")
      return <Quiz key={runKey} qs={run.qs} onFinish={(grades) => show({ kind: "result", qs: run.qs, grades })} />;
    if (run?.kind === "result")
      return <Result qs={run.qs} grades={run.grades} onRetry={start} onBack={() => show(null)} />;
    return page === "home" ? <Home progress={progress} onStart={start} /> : <Search />;
  })();

  return (
    <div className="min-w-0 flex-1">
      <div className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-2 py-1.5 sm:px-4">
          <SubjectSwitch
            subject="kokugo"
            onHome={() => {
              setPage("home");
              show(null);
            }}
          />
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
            <Link href="/kokugo" className="flex min-h-9 shrink-0 items-center rounded-lg px-3 text-sm font-bold text-muted">
              迷う2択
            </Link>
            <Link href="/kokugo/bungakushi" className="flex min-h-9 shrink-0 items-center rounded-lg px-3 text-sm font-bold text-muted">
              文学史
            </Link>
            {(
              [
                ["home", "語彙"],
                ["search", "語彙をさがす"],
              ] as const
            ).map(([p, label]) => (
              <button
                key={p}
                type="button"
                aria-pressed={page === p}
                onClick={() => setPage(p)}
                className="min-h-9 shrink-0 rounded-lg px-3 text-sm font-bold text-muted aria-pressed:bg-accent/10 aria-pressed:text-accent"
              >
                {label}
              </button>
            ))}
            <Link href="/kokugo/kotoba" className="flex min-h-9 shrink-0 items-center rounded-lg px-3 text-sm font-bold text-muted">
              ことば
            </Link>
          </nav>
        )}
      </div>
      <main className="mx-auto w-full max-w-3xl px-4 py-5 sm:px-6 sm:py-8">{content}</main>
    </div>
  );
}

// ───── ホーム ─────

function countOf(qs: GQuestion[], progress: GoiProgress) {
  let graduated = 0;
  let review = 0;
  for (const q of qs) {
    const r = progress[q.id];
    if (isGraduated(r)) graduated++;
    if (needsReview(r)) review++;
  }
  return { total: qs.length, graduated, review };
}

function Count({ qs, progress }: { qs: GQuestion[]; progress: GoiProgress }) {
  const c = countOf(qs, progress);
  return (
    <span className="block text-xs text-muted">
      {c.total}問・卒業 {c.graduated}
      {c.review > 0 && <span className="text-ng">・復習 {c.review}</span>}
    </span>
  );
}

function Home({ progress, onStart }: { progress: GoiProgress; onStart: (qs: GQuestion[]) => void }) {
  const review = reviewQuestions(progress);
  const go = (qs: GQuestion[]) => onStart(pickSession(qs, progress));
  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">語彙</h1>
        <p className="text-sm leading-relaxed text-muted">
          ことばの意味と使い方を4択で答えよう。10問ずつ出るよ。〇が2回続いた問題は「卒業」して、出なくなる。
        </p>
      </header>

      {review.length > 0 && (
        <button
          type="button"
          onClick={() => go(review)}
          className="flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 border-ng/50 bg-ng/5 px-4 text-left font-bold text-ng"
        >
          <span className="flex-1">まちがえた問題をもう一度</span>
          <span className="text-sm">{review.length}問 ›</span>
        </button>
      )}

      <Section title="まずはここから">
        <div className="grid gap-2 sm:grid-cols-2">
          {SETS.map((s) => {
            const qs = questionsOf({ set: s.id });
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => go(qs)}
                className="min-h-16 rounded-2xl border-2 border-accent/30 bg-accent/5 px-4 py-2 text-left hover:border-accent"
              >
                <span className="block text-lg font-bold">{s.label}</span>
                <span className="block text-xs text-muted">{s.note}</span>
                <Count qs={qs} progress={progress} />
              </button>
            );
          })}
        </div>
      </Section>

      {KINDS.map((kind) => (
        <Section key={kind} title={KIND_TITLE[kind]}>
          <div className="grid grid-cols-3 gap-2">
            {LEVELS.map((level) => {
              const qs = questionsOf({ kind, level });
              if (!qs.length) return <span key={level} />;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => go(qs)}
                  className="min-h-16 rounded-2xl border-2 border-line bg-surface px-3 py-2 text-left hover:border-accent"
                >
                  <span className="block font-bold">{LEVEL_LABEL[level]}</span>
                  <Count qs={qs} progress={progress} />
                </button>
              );
            })}
          </div>
        </Section>
      ))}

      <p className="text-xs leading-relaxed text-muted">
        問題の種類：{Object.values(KIND_LABEL).join("・")}。ことば {WORDS.length}語。
      </p>
    </div>
  );
}

// ───── 解く ─────

/** 用例の中で、語の入るところを下線つきで（または（　）で）見せる */
function Example({ w, fill }: { w: Word; fill: boolean }) {
  const [before, after] = splitExample(w);
  return (
    <>
      {before}
      {fill ? (
        <span className="font-bold underline decoration-accent decoration-2 underline-offset-4">{w.form}</span>
      ) : (
        <span className="mx-1 inline-block min-w-16 rounded border-2 border-dashed border-muted/60 text-center">　</span>
      )}
      {after}
    </>
  );
}

function Ask({ q }: { q: GQuestion }) {
  const w = q.word;
  if (q.kind === "bun")
    return (
      <div className="space-y-2">
        <p className="text-xl leading-loose font-bold">
          <Example w={w} fill={false} />
        </p>
        <p className="text-sm text-muted">（　）に入ることばとして、もっともよいものはどれか。</p>
      </div>
    );
  return (
    <div className="space-y-2">
      {w.ex && fitsExample(w) ? (
        <p className="text-xl leading-loose">
          <Example w={w} fill />
        </p>
      ) : (
        <p className="text-2xl font-bold">{w.word}</p>
      )}
      <p className="text-sm text-muted">「{w.word}」の意味として、もっともよいものはどれか。</p>
    </div>
  );
}

function Quiz({ qs, onFinish }: { qs: GQuestion[]; onFinish: (grades: Record<string, Grade>) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [grades, setGrades] = useState<Record<string, Grade>>({});
  const q = qs[i];
  // 選択肢は1回分の最初に決める（もどっても変わらないように）
  const choices = useMemo(() => qs.map(choicesOf), [qs]);
  const answer = answerOf(q);

  const pick = (c: string) => {
    if (picked !== null) return;
    setPicked(c);
    const grade: Grade = c === answer ? "ok" : "ng";
    recordGoi(q.id, grade);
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
        <span className="rounded-md bg-surface-2 px-2 py-0.5 text-xs font-bold">{KIND_LABEL[q.kind]}</span>
      </div>
      <Ask q={q} />
      <div className="grid gap-2">
        {choices[i].map((c, k) => {
          const right = c === answer;
          const state = picked === null ? "" : right ? "border-ok bg-ok/10" : c === picked ? "border-ng bg-ng/10" : "opacity-50";
          return (
            <button
              key={c}
              type="button"
              disabled={picked !== null}
              onClick={() => pick(c)}
              className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 border-line bg-surface px-4 py-2 text-left font-bold ${q.kind === "imi" ? "text-base" : "text-lg"} ${state}`}
            >
              <span className="w-6 shrink-0 text-base text-muted">{"アイウエ"[k]}</span>
              <span className="flex-1">{c}</span>
              {picked !== null && right && <span className="text-ok">〇</span>}
              {picked !== null && !right && c === picked && <span className="text-ng">×</span>}
            </button>
          );
        })}
      </div>
      {picked !== null && <Explain w={q.word} />}
      <BottomBar>
        {picked !== null ? (
          <BarButton onClick={next}>{i + 1 >= qs.length ? "けっかを見る" : "次へ"}</BarButton>
        ) : (
          <button
            type="button"
            onClick={() => pick("")}
            className="min-h-16 w-full rounded-2xl border-2 border-line bg-surface text-base font-bold text-muted"
          >
            わからない
          </button>
        )}
      </BottomBar>
    </div>
  );
}

function WordCard({ w }: { w: Word }) {
  return (
    <div className="space-y-1">
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-lg font-bold">{w.word}</span>
        <span className="text-xs text-muted">
          {KIND_TITLE[w.kind]}・{LEVEL_LABEL[w.level]}
        </span>
      </p>
      <p className="text-sm leading-relaxed">
        {w.mean}
        {w.use && <span className="text-muted">（{w.use}）</span>}
      </p>
      {w.ex && (
        <p className="text-sm leading-relaxed text-muted">
          例）
          {fitsExample(w) ? (
            <Example w={w} fill />
          ) : (
            <>
              <Example w={w} fill={false} />（{w.word}）
            </>
          )}
        </p>
      )}
    </div>
  );
}

function Explain({ w }: { w: Word }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <WordCard w={w} />
    </div>
  );
}

function Result({
  qs,
  grades,
  onRetry,
  onBack,
}: {
  qs: GQuestion[];
  grades: Record<string, Grade>;
  onRetry: (qs: GQuestion[]) => void;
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
              <span className="font-bold">{q.word.word}</span>
              <span className="block text-muted">{q.word.mean}</span>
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

// ───── さがす ─────

function Search() {
  const [text, setText] = useState("");
  const t = text.trim();
  // ことばに入っているものを先に、意味に入っているものをあとに
  const hits = t
    ? [...WORDS.filter((w) => w.word.includes(t)), ...WORDS.filter((w) => !w.word.includes(t) && w.mean.includes(t))].slice(0, 50)
    : [];
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">語彙をさがす</h1>
        <p className="text-sm text-muted">ことばか、意味の一部を入れてね（{WORDS.length}語）。</p>
      </header>
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="例：気持ち、手、おもむろに"
        className="min-h-12 w-full rounded-2xl border-2 border-line bg-surface px-4 text-lg"
      />
      {t && (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {hits.length === 0 && <li className="px-4 py-3 text-sm text-muted">見つからなかった</li>}
          {hits.map((w) => (
            <li key={w.id} className="px-4 py-3">
              <WordCard w={w} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
