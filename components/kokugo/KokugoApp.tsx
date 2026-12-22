"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { QUESTION_BY_ID as BUNGAKU_BY_ID, SETS as BUNGAKU_SETS, pickSession as pickBungaku, questionsOf as bungakuOf, retireBungaku, useBungakuProgress } from "@/lib/kokugo/bungaku";
import { loadItems, useKokugoIndex } from "@/lib/kokugo/data";
import { QUESTION_BY_ID as GOI_BY_ID, SETS as GOI_SETS, pickSession as pickGoi, questionsOf as goiOf, retireGoi, useGoiProgress } from "@/lib/kokugo/goi";
import { FIELDS, QUESTION_BY_ID as KOTOBA_BY_ID, pickSession as pickKotoba, questionsOf as kotobaOf, retireKotoba, useKotobaProgress } from "@/lib/kokugo/kotoba";
import { DRILLS, DRILL_LABEL, favoritesOf, favKey, toggleKokugoFavorite, useKokugoFavorites, type Drill } from "@/lib/kokugo/marks";
import { pickKijutsu, retireKijutsu, useKijutsuProgress } from "@/lib/kokugo/kijutsu";
import { kokugoSettingStore, retireKokugo, useKokugoProgress, type KokugoProgress } from "@/lib/kokugo/progress";
import { CHECK_ORDER, RULES, RULE_BY_ID, type RuleId } from "@/lib/kokugo/rules";
import { KANSUJI, kanjiNum, type KokugoIndex, type KokugoItem } from "@/lib/kokugo/types";
import { leaveProfile, useCurrentProfile, useHydrated, type Profile } from "@/lib/profiles";
import { isActive, isGraduated, isRetired, needsReview, notRetired, type QuestionRecord } from "@/lib/progress";
import { useAppBoot, useRememberSubject } from "@/lib/subjects";
import { ProfileBadge } from "../ProfileGate";
import SubjectSwitch, { useSubjectGuard } from "../SubjectSwitch";
import { BarButton, BottomBar, FavoriteButton, GradeMark, RetireButton, Section } from "../ui";
import BungakuSection from "./BungakuApp";
import KijutsuSection from "./KijutsuApp";
import GoiSection from "./GoiApp";
import KokugoMichi from "./KokugoMichi";
import KokugoQuiz, { type KokugoAnswer } from "./KokugoQuiz";
import KokugoSidebar, { type KokugoPage } from "./KokugoSidebar";
import LineageView from "./LineageView";
import KotobaSection from "./KotobaApp";

type Overlay = { kind: "quiz"; items: KokugoItem[] } | { kind: "result"; items: KokugoItem[]; answers: Record<string, KokugoAnswer> } | null;

/**
 * 国語ドリル（/kokugo）。左のメニュー（KokugoSidebar）から、ダッシュボード・迷う2択・一問一答（ことば知識・語彙・文学史）を開く。
 * 迷う2択：入試の選択肢問題で、正解とわな（迷う2つ）だけを出し、決め手の「型」を練習する。
 * 過去問の本文・選択肢は git に入れず、/api/kokugo/*.json から読む（lib/kokugo/data.ts）。
 * /kokugo/kotoba などは、同じ画面を initial の画面から開く。
 */
export default function KokugoApp({ initial = { kind: "dashboard" } }: { initial?: KokugoPage }) {
  const hydrated = useHydrated();
  const profile = useCurrentProfile();
  useAppBoot();
  useSubjectGuard("kokugo", profile !== null, hydrated);

  if (!hydrated || !profile) return null;
  return (
    <div data-subject="kokugo" className="flex flex-1">
      <Main key={profile.id} profile={profile} initial={initial} />
    </div>
  );
}

/** ドリルごとの記録と「もう出さない」の切りかえ */
function useDrills() {
  const meu = useKokugoProgress();
  const kijutsu = useKijutsuProgress();
  const bungaku = useBungakuProgress();
  const goi = useGoiProgress();
  const kotoba = useKotobaProgress();
  const progress: Record<Drill, Record<string, QuestionRecord>> = { meu, kijutsu, bungaku, goi, kotoba };
  return progress;
}
const RETIRE: Record<Drill, (id: string, on: boolean) => void> = { meu: retireKokugo, kijutsu: retireKijutsu, bungaku: retireBungaku, goi: retireGoi, kotoba: retireKotoba };

function Main({ profile, initial }: { profile: Profile; initial: KokugoPage }) {
  useRememberSubject("kokugo");
  const drills = useDrills();
  const progress = drills.meu as KokugoProgress;
  const favorites = useKokugoFavorites();
  const state = useKokugoIndex();
  const [page, setPage] = useState<KokugoPage>(initial);
  // 同じ画面をもう一度押したときも、最初から（解いている途中ならやめる）
  const [pageKey, setPageKey] = useState(0);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [loading, setLoading] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // 一問一答を解いているあいだはメニューをしまう（社会と同じ）
  const [sectionFocus, setSectionFocus] = useState(false);
  const onFocus = useCallback((on: boolean) => setSectionFocus(on), []);
  const focus = overlay?.kind === "quiz" || (overlay === null && sectionFocus);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const show = (next: Overlay) => {
    setOverlay(next);
    window.scrollTo(0, 0);
  };
  const navigate = (next: KokugoPage) => {
    setPage(next);
    setPageKey((k) => k + 1);
    setSectionFocus(false);
    setDrawerOpen(false);
    show(null);
  };
  // 迷う2択を解く（本文をふくむデータを読んでから）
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

  const retiredCount = DRILLS.reduce((n, d) => n + Object.values(drills[d]).filter(isRetired).length, 0);
  const favoriteCount = favorites.length;
  const index = state.status === "ok" ? state.index : null;

  const content = (() => {
    if (overlay?.kind === "quiz")
      return <KokugoQuiz key={runKey} items={overlay.items} onFinish={(answers) => show(Object.keys(answers).length ? { kind: "result", items: overlay.items, answers } : null)} />;
    if (overlay?.kind === "result")
      return <Result items={overlay.items} answers={overlay.answers} onRetry={start} onBack={() => show(null)} />;
    switch (page.kind) {
      case "dashboard":
        return <Dashboard index={index} drills={drills} onNavigate={navigate} onStartMeu={start} />;
      case "kotoba":
        return <KotobaSection key={pageKey} start={page.start} onFocus={onFocus} />;
      case "goi":
        return <GoiSection key={pageKey} view="home" start={page.start} onFocus={onFocus} />;
      case "goi-search":
        return <GoiSection key={pageKey} view="search" onFocus={onFocus} />;
      case "bungaku":
        return <BungakuSection key={pageKey} view="home" start={page.start} onFocus={onFocus} />;
      case "bungaku-list":
        return <BungakuSection key={pageKey} view="list" onFocus={onFocus} />;
      case "lineage":
        return <LineageView key={pageKey} />;
      case "kijutsu":
        if (state.status === "error") break;
        return <KijutsuSection key={pageKey} index={index} start={page.start} onFocus={onFocus} />;
      case "michi":
        return <KokugoMichi key={pageKey} />;
      case "favorites":
        return <Marked mode="favorites" index={index} drills={drills} favorites={favorites} onNavigate={navigate} onStartMeu={start} />;
      case "retired":
        return <Marked mode="retired" index={index} drills={drills} favorites={favorites} onNavigate={navigate} onStartMeu={start} />;
    }
    // ここから下は迷う2択（過去問のデータが要る）
    if (state.status === "loading") return <p className="text-muted">読みこみ中…</p>;
    if (state.status === "error")
      return (
        <p className="rounded-2xl border border-line bg-surface p-4 text-muted">
          国語の問題が読めませんでした。通信を確かめて、開き直してね。
        </p>
      );
    switch (page.kind) {
      case "meu":
        return <Home index={state.index} progress={progress} onNavigate={navigate} />;
      case "school": {
        const school = state.index.schools.find((s) => s.id === page.id);
        if (!school) return null;
        return <School school={school} progress={progress} onStart={start} />;
      }
      case "rules":
        return <Rules index={state.index} progress={progress} onStart={start} />;
    }
  })();

  const sidebar = { page, profile, favoriteCount, retiredCount, onNavigate: navigate };
  return (
    <div className="flex flex-1">
      {/* PC・iPad横向き：左に常に出す（解いているあいだはしまう） */}
      <div className={`sticky top-0 hidden h-dvh shrink-0 ${focus ? "" : "md:block"}`}>
        <KokugoSidebar mode="rail" {...sidebar} />
      </div>

      {/* スマホ・iPad縦向き：上に重ねて開く */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <KokugoSidebar mode="drawer" {...sidebar} onClose={() => setDrawerOpen(false)} />
          <button type="button" aria-label="メニューを閉じる" className="flex-1 bg-black/30" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className={`sticky top-0 z-30 items-center gap-2 border-b border-line bg-bg/95 px-2 py-1.5 backdrop-blur md:hidden ${focus ? "hidden" : "flex"}`}>
          <button
            type="button"
            aria-label="メニューを開く"
            onClick={() => setDrawerOpen(true)}
            className="flex size-10 items-center justify-center rounded-xl text-xl hover:bg-surface-2"
          >
            ☰
          </button>
          <SubjectSwitch subject="kokugo" onHome={() => navigate({ kind: "dashboard" })} />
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
        <main className={`mx-auto w-full max-w-3xl px-4 sm:px-6 ${focus ? "py-3" : "py-5 sm:py-8"}`}>
          {loading && <p className="mb-3 text-sm text-muted">問題を読みこみ中…</p>}
          {content}
        </main>
      </div>
    </div>
  );
}

// ───── 数える ─────

type Count = { total: number; solved: number; graduated: number; review: number };

function countOf(ids: string[], progress: Record<string, QuestionRecord>): Count {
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

// ───── ダッシュボード ─────

// 入試の日（カウントダウン用。社会・理科と同じ）
const EXAM_DATE = new Date(2027, 1, 1);
const DAY = 24 * 60 * 60 * 1000;

/** 1行：名前・卒業の棒・卒業/全部。押すと始まる（または開く） */
function Row({ label, sub, c, onClick }: { label: string; sub?: string; c: Count; onClick: () => void }) {
  const rate = c.total ? c.graduated / c.total : 0;
  return (
    <li>
      <button type="button" onClick={onClick} className="flex min-h-12 w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-surface-2">
        <span className="min-w-0 flex-1">
          <span className="block truncate">{label}</span>
          {sub && <span className="block truncate text-xs text-muted">{sub}</span>}
        </span>
        {c.review > 0 && <span className="text-xs text-ng">復習 {c.review}</span>}
        <span className="h-2 w-20 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <span className="block h-full bg-ok" style={{ width: `${rate * 100}%` }} />
        </span>
        <span className="w-16 text-right text-xs tabular-nums text-muted">
          {c.graduated}/{c.total}
        </span>
        <span aria-hidden="true" className="w-3 text-muted">
          ›
        </span>
      </button>
    </li>
  );
}

function Rows({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">{children}</ul>;
}

function Dashboard({
  index,
  drills,
  onNavigate,
  onStartMeu,
}: {
  index: KokugoIndex | null;
  drills: Record<Drill, Record<string, QuestionRecord>>;
  onNavigate: (p: KokugoPage) => void;
  onStartMeu: (ids: string[]) => void;
}) {
  const [now] = useState(() => Date.now());
  const daysLeft = Math.ceil((EXAM_DATE.getTime() - now) / DAY);
  const ids = <T extends { id: string }>(qs: T[]) => qs.map((q) => q.id);
  const startType = (id: RuleId) => {
    if (!index) return;
    const qs = index.questions.filter((q) => q.types.includes(id) && notRetired(drills.meu[q.id])).map((q) => q.id);
    const active = qs.filter((q) => isActive(drills.meu[q]));
    onStartMeu((active.length ? active : qs).slice(0, 10));
  };
  return (
    <div className="space-y-7">
      <header className="flex items-end justify-between gap-3">
        <h1 className="text-2xl font-bold">ダッシュボード</h1>
        {daysLeft > 0 && <p className="text-sm text-muted">入試まで あと {daysLeft}日</p>}
      </header>
      <p className="-mt-4 text-sm text-muted">行を押すと、卒業していない問題から10問始まるよ。棒は卒業した問題の数。</p>

      <Section title="迷う2択（入試の選択肢）">
        {!index ? (
          <p className="text-sm text-muted">読みこみ中…</p>
        ) : (
          <div className="space-y-3">
            <Rows>
              {index.schools.map((s) => (
                <Row
                  key={s.id}
                  label={s.name}
                  sub={`${s.tests.filter((t) => t.parts.length).length}回分`}
                  c={countOf(s.tests.flatMap((t) => t.parts.flatMap((p) => p.ids)), drills.meu)}
                  onClick={() => onNavigate({ kind: "school", id: s.id })}
                />
              ))}
            </Rows>
            <h3 className="text-xs font-bold text-muted">型ごと</h3>
            <Rows>
              {RULES.map((r) => {
                const qs = index.questions.filter((q) => q.types.includes(r.id)).map((q) => q.id);
                return <Row key={r.id} label={`${r.no} ${r.name}`} c={countOf(qs, drills.meu)} onClick={() => startType(r.id)} />;
              })}
            </Rows>
          </div>
        )}
      </Section>

      <Section title="記述（要素チェック）">
        {!index ? (
          <p className="text-sm text-muted">読みこみ中…</p>
        ) : (
          <Rows>
            {index.schools
              .filter((s) => (index.kijutsu ?? []).some((q) => s.tests.some((t) => t.id === q.test)))
              .map((s) => {
                const qs = (index.kijutsu ?? []).filter((q) => s.tests.some((t) => t.id === q.test)).map((q) => q.id);
                return (
                  <Row
                    key={s.id}
                    label={s.name}
                    sub="紙に書いて、要素が入ったかチェック"
                    c={countOf(qs, drills.kijutsu)}
                    onClick={() => onNavigate({ kind: "kijutsu", start: pickKijutsu(index, drills.kijutsu, qs) })}
                  />
                );
              })}
          </Rows>
        )}
      </Section>

      <Section title="ことば知識">
        <Rows>
          {FIELDS.map((f) => {
            const qs = kotobaOf(f.id);
            return (
              <Row
                key={f.id}
                label={f.label}
                c={countOf(ids(qs), drills.kotoba)}
                onClick={() => onNavigate({ kind: "kotoba", start: ids(pickKotoba(qs, drills.kotoba)) })}
              />
            );
          })}
        </Rows>
      </Section>

      <Section title="語彙">
        <Rows>
          {GOI_SETS.map((s) => {
            const qs = goiOf({ set: s.id });
            return (
              <Row key={s.id} label={s.label} c={countOf(ids(qs), drills.goi)} onClick={() => onNavigate({ kind: "goi", start: ids(pickGoi(qs, drills.goi)) })} />
            );
          })}
          <Row label="ぜんぶの語彙" sub="ことば・慣用句・四字熟語・カタカナ語" c={countOf([...GOI_BY_ID.keys()], drills.goi)} onClick={() => onNavigate({ kind: "goi" })} />
        </Rows>
      </Section>

      <Section title="文学史">
        <Rows>
          {BUNGAKU_SETS.map((s) => {
            const qs = bungakuOf(s.id);
            return (
              <Row
                key={s.id}
                label={s.label}
                c={countOf(ids(qs), drills.bungaku)}
                onClick={() => onNavigate({ kind: "bungaku", start: ids(pickBungaku(qs, drills.bungaku)) })}
              />
            );
          })}
        </Rows>
      </Section>
    </div>
  );
}

// ───── お気に入り・もう出さない問題 ─────

/** 一覧の1行に出す、問題と答え */
function describe(drill: Drill, id: string, index: KokugoIndex | null): { q: string; a?: string } | null {
  switch (drill) {
    case "kotoba": {
      const q = KOTOBA_BY_ID.get(id);
      return q ? { q: q.ask, a: q.answer } : null;
    }
    case "goi": {
      const q = GOI_BY_ID.get(id);
      return q ? { q: q.word.word, a: q.word.mean } : null;
    }
    case "bungaku": {
      const q = BUNGAKU_BY_ID.get(id);
      return q ? { q: q.ask, a: q.answer } : null;
    }
    case "kijutsu":
    case "meu": {
      // 例 kaijo-2026-1-1-2（学校-年-回-大問-問）。本文・選択肢はここでは出さない
      const iq = drill === "kijutsu" ? index?.kijutsu?.find((q) => q.id === id) : index?.questions.find((q) => q.id === id);
      if (!index || !iq) return null;
      const school = index.schools.find((s) => s.tests.some((t) => t.id === iq.test));
      const test = school?.tests.find((t) => t.id === iq.test);
      const [part, q] = id.split("-").slice(-2).map(Number);
      return {
        q: `${school?.name ?? ""} ${test?.label ?? ""}・大問${KANSUJI[part]}・問${kanjiNum(q)}`,
        a: "types" in iq ? iq.types.map((t) => RULE_BY_ID.get(t)!.no + RULE_BY_ID.get(t)!.name).join("・") : `記述・要素${iq.n}つ`,
      };
    }
  }
}

function Marked({
  mode,
  index,
  drills,
  favorites,
  onNavigate,
  onStartMeu,
}: {
  mode: "favorites" | "retired";
  index: KokugoIndex | null;
  drills: Record<Drill, Record<string, QuestionRecord>>;
  favorites: string[];
  onNavigate: (p: KokugoPage) => void;
  onStartMeu: (ids: string[]) => void;
}) {
  const idsOf = (d: Drill) =>
    mode === "favorites"
      ? favoritesOf(favorites, d)
      : Object.entries(drills[d])
          .filter(([, r]) => isRetired(r))
          .sort((a, b) => b[1].last - a[1].last)
          .map(([id]) => id);
  const total = DRILLS.reduce((n, d) => n + idsOf(d).length, 0);
  const startOf = (d: Drill, ids: string[]) => {
    if (d === "meu") onStartMeu(ids);
    else onNavigate({ kind: d, start: ids });
  };
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">
          {mode === "favorites" ? "お気に入り" : "もう出さない問題"}
          <span className="ml-2 text-base font-semibold text-muted">{total}問</span>
        </h1>
        <p className="text-sm leading-relaxed text-muted">
          {mode === "favorites"
            ? "問題の ☆ を押すと、ここに集まります。"
            : "答えたあとの「もう出さない」を押した問題です。もう二度と出題しません。「✓ もう出さない」を押すと、また出るようになります。"}
        </p>
      </header>
      {DRILLS.map((d) => {
        const ids = idsOf(d);
        if (!ids.length) return null;
        return (
          <Section key={d} title={`${DRILL_LABEL[d]}（${ids.length}）`}>
            {mode === "favorites" && (
              <button
                type="button"
                onClick={() => startOf(d, ids)}
                className="min-h-12 w-full rounded-2xl bg-accent px-5 font-bold text-accent-ink transition-opacity hover:opacity-90"
              >
                この{ids.length}問を解く
              </button>
            )}
            <ul className="space-y-2">
              {ids.map((id) => {
                const text = describe(d, id, index);
                const r = drills[d][id];
                return (
                  <li key={id} className="flex items-center gap-1 rounded-2xl border border-line bg-surface p-2 pl-4">
                    <span className="w-5 shrink-0 text-lg">{r && r.ok + r.unsure + r.ng > 0 ? <GradeMark grade={r.grade} /> : null}</span>
                    <span className="min-w-0 flex-1 space-y-0.5 py-1">
                      <span className="block text-sm leading-relaxed">{text?.q ?? id}</span>
                      {text?.a && <span className="block text-sm font-bold text-accent">{text.a}</span>}
                    </span>
                    {mode === "retired" && <RetireButton on={isRetired(r)} onClick={() => RETIRE[d](id, !isRetired(r))} />}
                    <FavoriteButton on={favorites.includes(favKey(d, id))} onClick={() => toggleKokugoFavorite(d, id)} />
                  </li>
                );
              })}
            </ul>
          </Section>
        );
      })}
      {total === 0 && (
        <p className="rounded-2xl border border-line bg-surface p-8 text-center text-muted">
          {mode === "favorites" ? "まだ ☆ をつけた問題はありません。" : "まだ「もう出さない」にした問題はありません。"}
        </p>
      )}
    </div>
  );
}

// ───── 迷う2択 ─────

function Home({ index, progress, onNavigate }: { index: KokugoIndex; progress: KokugoProgress; onNavigate: (p: KokugoPage) => void }) {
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
                    {s.tests.filter((t) => t.parts.length).length}回分・{c.total}問　解いた {c.solved}・卒業 {c.graduated}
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
  // 記述の問題しかない回（開成 2025 など）は出さない
  const tests = school.tests.filter((t) => t.parts.length);
  const years = [...new Set(tests.map((t) => t.year))];
  // 年に1回しか試験がない学校（渋幕）は「第1回」を出さない
  const rounds = tests.some((t) => t.round > 1);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{school.name}</h1>
      {years.map((y) => (
        <Section key={y} title={`${y}年`}>
          <div className="space-y-2">
            {tests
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
                        onClick={() => onStart(p.ids.filter((id) => notRetired(progress[id])))}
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
    const qs = index.questions.filter((q) => q.types.includes(id) && notRetired(progress[q.id])).map((q) => q.id);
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
