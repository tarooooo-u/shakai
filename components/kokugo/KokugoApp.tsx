"use client";

import Link from "next/link";
import { useState } from "react";
import { loadItems, useKokugoIndex } from "@/lib/kokugo/data";
import { kokugoSettingStore, useKokugoProgress, type KokugoProgress } from "@/lib/kokugo/progress";
import { CHECK_ORDER, RULES, RULE_BY_ID, type RuleId } from "@/lib/kokugo/rules";
import { KANSUJI, kanjiNum, type KokugoIndex, type KokugoItem } from "@/lib/kokugo/types";
import { leaveProfile, useCurrentProfile, useHydrated, type Profile } from "@/lib/profiles";
import { isActive, isGraduated, needsReview } from "@/lib/progress";
import { useAppBoot, useRememberSubject } from "@/lib/subjects";
import { ProfileBadge } from "../ProfileGate";
import SubjectSwitch, { useSubjectGuard } from "../SubjectSwitch";
import { BarButton, BottomBar, GradeMark, Section } from "../ui";
import KokugoQuiz, { type KokugoAnswer } from "./KokugoQuiz";

type Page = { kind: "home" } | { kind: "school"; id: string } | { kind: "rules" };
type Overlay = { kind: "quiz"; items: KokugoItem[] } | { kind: "result"; items: KokugoItem[]; answers: Record<string, KokugoAnswer> } | null;

/**
 * 国語ドリル（/kokugo）。入試の選択肢問題で、正解とわな（迷う2つ）だけを出し、決め手の「型」を練習する。
 * 過去問の本文・選択肢は git に入れず、/api/kokugo/*.json から読む（lib/kokugo/data.ts）。
 */
export default function KokugoApp() {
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
  const progress = useKokugoProgress();
  const state = useKokugoIndex();
  const [page, setPage] = useState<Page>({ kind: "home" });
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [loading, setLoading] = useState(false);
  const [runKey, setRunKey] = useState(0);

  const show = (next: Overlay) => {
    setOverlay(next);
    window.scrollTo(0, 0);
  };
  const navigate = (next: Page) => {
    setPage(next);
    show(null);
  };
  const start = async (ids: string[]) => {
    if (state.status !== "ok" || ids.length === 0 || loading) return;
    setLoading(true);
    try {
      const items = await loadItems(state.index, ids);
      if (items.length) {
        setRunKey((k) => k + 1);
        show({ kind: "quiz", items });
      }
    } catch {
      alert("問題が読めませんでした。通信を確かめて、もう一度押してね。");
    } finally {
      setLoading(false);
    }
  };

  const content = (() => {
    if (state.status === "loading") return <p className="text-muted">読みこみ中…</p>;
    if (state.status === "error")
      return (
        <p className="rounded-2xl border border-line bg-surface p-4 text-muted">
          国語の問題が読めませんでした。通信を確かめて、開き直してね。
        </p>
      );
    const { index } = state;
    if (overlay?.kind === "quiz")
      return <KokugoQuiz key={runKey} items={overlay.items} onFinish={(answers) => show({ kind: "result", items: overlay.items, answers })} />;
    if (overlay?.kind === "result")
      return <Result items={overlay.items} answers={overlay.answers} onRetry={start} onBack={() => show(null)} />;
    switch (page.kind) {
      case "home":
        return <Home index={index} progress={progress} onNavigate={navigate} />;
      case "school": {
        const school = index.schools.find((s) => s.id === page.id);
        if (!school) return null;
        return <School school={school} progress={progress} onStart={start} />;
      }
      case "rules":
        return <Rules index={index} progress={progress} onStart={start} />;
    }
  })();

  return (
    <div className="min-w-0 flex-1">
      <div className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-2 py-1.5 sm:px-4">
          <SubjectSwitch subject="kokugo" onHome={() => navigate({ kind: "home" })} />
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
        {!overlay && (
          <nav className="mx-auto flex max-w-3xl gap-1 overflow-x-auto px-2 pb-1.5 sm:px-4">
            {(
              [
                ["home", "学校・年度"],
                ["rules", "迷ったときの型"],
              ] as const
            ).map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                aria-pressed={page.kind === kind || (kind === "home" && page.kind === "school")}
                onClick={() => navigate({ kind })}
                className="min-h-9 shrink-0 rounded-lg px-3 text-sm font-bold text-muted aria-pressed:bg-accent/10 aria-pressed:text-accent"
              >
                {label}
              </button>
            ))}
            <Link href="/kokugo/bungakushi" className="flex min-h-9 shrink-0 items-center rounded-lg px-3 text-sm font-bold text-muted">
              文学史
            </Link>
            <Link href="/kokugo/goi" className="flex min-h-9 shrink-0 items-center rounded-lg px-3 text-sm font-bold text-muted">
              語彙
            </Link>
            <Link href="/kokugo/kotoba" className="flex min-h-9 shrink-0 items-center rounded-lg px-3 text-sm font-bold text-muted">
              ことば
            </Link>
          </nav>
        )}
      </div>
      <main className="mx-auto w-full max-w-3xl px-4 py-5 sm:px-6 sm:py-8">
        {loading && <p className="mb-3 text-sm text-muted">問題を読みこみ中…</p>}
        {content}
      </main>
    </div>
  );
}

// ───── 画面 ─────

function countOf(ids: string[], progress: KokugoProgress) {
  let solved = 0;
  let graduated = 0;
  let review = 0;
  for (const id of ids) {
    const r = progress[id];
    if (r) solved++;
    if (isGraduated(r)) graduated++;
    if (needsReview(r)) review++;
  }
  return { total: ids.length, solved, graduated, review };
}

function Home({ index, progress, onNavigate }: { index: KokugoIndex; progress: KokugoProgress; onNavigate: (p: Page) => void }) {
  const setting = kokugoSettingStore.use();
  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">国語：迷う2択</h1>
        <p className="text-sm leading-relaxed text-muted">
          入試の選択肢から、正解と「わな」の2つだけを出すよ。どっちが正しいか、わなのどこがおかしいか、決め手はどの型かを答えよう。
        </p>
      </header>

      <Section title="学校">
        {index.schools.length === 0 && <p className="text-muted">まだ問題がありません。</p>}
        <div className="space-y-2">
          {index.schools.map((s) => {
            const ids = s.tests.flatMap((t) => t.parts.flatMap((p) => p.ids));
            const c = countOf(ids, progress);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate({ kind: "school", id: s.id })}
                className="flex w-full items-center gap-3 rounded-2xl border-2 border-line bg-surface p-4 text-left hover:border-accent/60"
              >
                <span className="flex-1">
                  <span className="block text-lg font-bold">{s.name}</span>
                  <span className="block text-sm text-muted">
                    {s.tests.length}回分・{c.total}問　解いた {c.solved}・卒業 {c.graduated}
                  </span>
                </span>
                <span className="text-accent">›</span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="型ごとの成績">
        <KataStats index={index} progress={progress} />
        <button type="button" onClick={() => onNavigate({ kind: "rules" })} className="min-h-10 text-sm font-bold text-accent">
          型の説明を見る・型ごとに解く ›
        </button>
      </Section>

      <Section title="設定">
        <label className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
          <input
            type="checkbox"
            checked={setting.tap}
            onChange={(e) => kokugoSettingStore.set({ ...setting, tap: e.target.checked })}
            className="size-5 accent-[var(--accent)]"
          />
          <span className="text-sm">
            <span className="block font-bold">わなのおかしいところをタップする</span>
            <span className="block text-muted">外すと「どっち？」→「型」だけで、早く進む</span>
          </span>
        </label>
      </Section>
    </div>
  );
}

/** 型ごと：その型の問題を何問解いて、最後に解いたとき型を当てたのは何問か */
function KataStats({ index, progress }: { index: KokugoIndex; progress: KokugoProgress }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {RULES.map((r) => {
        const qs = index.questions.filter((q) => q.types.includes(r.id));
        const done = qs.filter((q) => progress[q.id]);
        const hit = done.filter((q) => progress[q.id].kata === 1).length;
        const rate = done.length ? hit / done.length : null;
        return (
          <div key={r.id} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="w-6 font-bold text-accent">{r.no}</span>
            <span className="min-w-0 flex-1 font-bold">{r.name}</span>
            <span className="tabular-nums text-muted">
              {done.length}/{qs.length}問
            </span>
            <span className="w-24 text-right tabular-nums">
              {rate === null ? <span className="text-muted">―</span> : <span className={rate >= 0.7 ? "text-ok" : rate >= 0.4 ? "text-unsure" : "text-ng"}>型 {Math.round(rate * 100)}%</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function School({ school, progress, onStart }: { school: KokugoIndex["schools"][number]; progress: KokugoProgress; onStart: (ids: string[]) => void }) {
  const years = [...new Set(school.tests.map((t) => t.year))];
  // 年に1回しか試験がない学校（渋幕）は「第1回」を出さない
  const rounds = school.tests.some((t) => t.round > 1);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{school.name}</h1>
      {years.map((y) => (
        <Section key={y} title={`${y}年`}>
          <div className="space-y-2">
            {school.tests
              .filter((t) => t.year === y)
              .map((t) => (
                <div key={t.id} className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-3">
                  {rounds && <span className="w-16 shrink-0 font-bold">第{t.round}回</span>}
                  {t.parts.map((p) => {
                    const c = countOf(p.ids, progress);
                    return (
                      <button
                        key={p.no}
                        type="button"
                        onClick={() => onStart(p.ids)}
                        className="min-h-14 min-w-36 flex-1 rounded-xl border-2 border-accent/30 bg-accent/5 px-3 py-1.5 text-left hover:border-accent"
                      >
                        <span className="block font-bold">
                          {p.title}
                          {p.kind && <span className="ml-1 text-sm text-muted">{p.kind}</span>}
                        </span>
                        <span className="block text-xs text-muted">
                          {c.total}問　解いた {c.solved}・卒業 {c.graduated}
                          {c.review > 0 && <span className="text-ng">・復習 {c.review}</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
          </div>
        </Section>
      ))}
    </div>
  );
}

function Rules({ index, progress, onStart }: { index: KokugoIndex; progress: KokugoProgress; onStart: (ids: string[]) => void }) {
  const startType = (id: RuleId) => {
    const qs = index.questions.filter((q) => q.types.includes(id)).map((q) => q.id);
    // 卒業していないものを先に、新しい年度から。10問まで
    const active = qs.filter((q) => isActive(progress[q]));
    onStart((active.length ? active : qs).slice(0, 10));
  };
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">迷ったときの型</h1>
        <p className="text-sm leading-relaxed text-muted">
          2つに迷ったら、この順で確かめよう：{CHECK_ORDER.map((id) => RULE_BY_ID.get(id)!.no).join(" → ")}
          （本文と照らせばすぐ決まるものが先）
        </p>
      </header>
      <div className="space-y-3">
        {RULES.map((r) => {
          const n = index.questions.filter((q) => q.types.includes(r.id)).length;
          return (
            <section key={r.id} className="space-y-2 rounded-2xl border border-line bg-surface p-4">
              <h2 className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-accent">{r.no}</span>
                <span className="text-lg font-bold">{r.name}</span>
              </h2>
              <p className="font-bold">{r.check}</p>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed">
                {r.detail.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              {r.signs && <p className="rounded-lg bg-surface-2 px-3 py-2 text-xs leading-relaxed text-muted">目印：{r.signs}</p>}
              <button
                type="button"
                disabled={n === 0}
                onClick={() => startType(r.id)}
                className="min-h-11 rounded-xl bg-accent px-4 text-sm font-bold text-accent-ink disabled:opacity-40"
              >
                この型の問題を解く（{n}問から）
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Result({
  items,
  answers,
  onRetry,
  onBack,
}: {
  items: KokugoItem[];
  answers: Record<string, KokugoAnswer>;
  onRetry: (ids: string[]) => void;
  onBack: () => void;
}) {
  const done = items.filter((it) => answers[it.question.id]);
  const wrong = done.filter((it) => answers[it.question.id].grade !== "ok").map((it) => it.question.id);
  const n = (g: string) => done.filter((it) => answers[it.question.id].grade === g).length;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">けっか</h1>
      <div className="grid grid-cols-3 gap-2 text-center">
        {(["ok", "unsure", "ng"] as const).map((g) => (
          <div key={g} className="rounded-2xl border border-line bg-surface p-3">
            <div className="text-2xl">
              <GradeMark grade={g} />
            </div>
            <div className="text-2xl font-bold tabular-nums">{n(g)}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted">〇＝正解・おかしいところ・型がぜんぶ当たり　△＝正解は選べた　×＝わなを選んだ</p>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {done.map((it) => {
          const a = answers[it.question.id];
          const q = it.question;
          return (
            <li key={q.id} className="flex gap-3 px-3 py-2 text-sm">
              <GradeMark grade={a.grade} />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted">
                  {it.test.label}・大問{KANSUJI[it.part.no]}・問{kanjiNum(q.q)}
                </span>
                <span className="block truncate">{q.line || q.ask}</span>
              </span>
              <span className="shrink-0 text-xs text-muted">
                {q.types.map((t) => RULE_BY_ID.get(t)!.no + RULE_BY_ID.get(t)!.name).join("・")}
                {!q.types.includes(a.kata) && <span className="text-ng">（{RULE_BY_ID.get(a.kata)!.name}と答えた）</span>}
              </span>
            </li>
          );
        })}
      </ul>
      <BottomBar className="flex gap-2">
        {wrong.length > 0 && (
          <button type="button" onClick={() => onRetry(wrong)} className="min-h-16 flex-1 rounded-2xl border-2 border-accent text-base font-bold text-accent">
            △×だけもう一度（{wrong.length}）
          </button>
        )}
        <div className="flex-1">
          <BarButton onClick={onBack}>もどる</BarButton>
        </div>
      </BottomBar>
    </div>
  );
}
