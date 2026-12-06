"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AUTHORS,
  ERAS,
  KIND_LABEL,
  SETS,
  WORKS,
  WORK_BY_ID,
  choicesOf,
  isCorrect,
  pickSession,
  questionsOf,
  recordBungaku,
  reviewQuestions,
  titleOf,
  useBungakuProgress,
  type Author,
  type BQuestion,
  type BungakuProgress,
  type Work,
} from "@/lib/kokugo/bungaku";
import { leaveProfile, useCurrentProfile, useHydrated, type Profile } from "@/lib/profiles";
import { isGraduated, needsReview } from "@/lib/progress";
import { useAppBoot, useRememberSubject } from "@/lib/subjects";
import type { Grade } from "@/lib/types";
import { ProfileBadge } from "../ProfileGate";
import SubjectSwitch, { useSubjectGuard } from "../SubjectSwitch";
import { BarButton, BottomBar, GradeMark, Section } from "../ui";

type Page = "home" | "list";
type Run = { kind: "quiz"; qs: BQuestion[] } | { kind: "result"; qs: BQuestion[]; grades: Record<string, Grade> } | null;

/**
 * 国語・文学史ドリル（/kokugo/bungakushi）。作品と作家の表から4択を作って解く。
 * 過去問ではなく、自作の説明文だけを使う（content/kokugo/bungaku/*.csv）。
 */
export default function BungakuApp() {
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
  const progress = useBungakuProgress();
  const [page, setPage] = useState<Page>("home");
  const [run, setRun] = useState<Run>(null);
  const [runKey, setRunKey] = useState(0);

  const show = (next: Run) => {
    setRun(next);
    window.scrollTo(0, 0);
  };
  const start = (qs: BQuestion[]) => {
    if (!qs.length) return;
    setRunKey((k) => k + 1);
    show({ kind: "quiz", qs });
  };

  const content = (() => {
    if (run?.kind === "quiz")
      return <Quiz key={runKey} qs={run.qs} onFinish={(grades) => show({ kind: "result", qs: run.qs, grades })} />;
    if (run?.kind === "result")
      return <Result qs={run.qs} grades={run.grades} onRetry={start} onBack={() => show(null)} />;
    return page === "home" ? <Home progress={progress} onStart={start} /> : <List />;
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
            {(
              [
                ["home", "文学史"],
                ["list", "文学史の一覧"],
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
            <Link href="/kokugo/goi" className="flex min-h-9 shrink-0 items-center rounded-lg px-3 text-sm font-bold text-muted">
              語彙
            </Link>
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

function countOf(qs: BQuestion[], progress: BungakuProgress) {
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
              const c = countOf(qs, progress);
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

function Quiz({ qs, onFinish }: { qs: BQuestion[]; onFinish: (grades: Record<string, Grade>) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [grades, setGrades] = useState<Record<string, Grade>>({});
  const q = qs[i];
  // 選択肢は1回分の最初に決める（もどっても変わらないように）
  const choices = useMemo(() => qs.map(choicesOf), [qs]);

  const answer = (c: string) => {
    if (picked !== null) return;
    setPicked(c);
    const grade: Grade = isCorrect(q, c) ? "ok" : "ng";
    recordBungaku(q.id, grade);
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
      <p className="text-xl leading-relaxed font-bold">{q.ask}</p>
      <div className="grid gap-2">
        {choices[i].map((c, k) => {
          const right = isCorrect(q, c);
          const state = picked === null ? "" : right ? "border-ok bg-ok/10" : c === picked ? "border-ng bg-ng/10" : "opacity-50";
          return (
            <button
              key={c}
              type="button"
              disabled={picked !== null}
              onClick={() => answer(c)}
              className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 border-line bg-surface px-4 text-left text-lg font-bold ${state}`}
            >
              <span className="w-6 text-base text-muted">{"アイウエ"[k]}</span>
              <span className="flex-1">{c}</span>
              {picked !== null && right && <span className="text-ok">〇</span>}
              {picked !== null && !right && c === picked && <span className="text-ng">×</span>}
            </button>
          );
        })}
      </div>
      {picked !== null && <Explain q={q} />}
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
