"use client";

import { useEffect, useState, type ReactNode } from "react";
import { leaveProfile, useCurrentProfile, useHydrated, type Profile } from "@/lib/profiles";
import { streakDays } from "@/lib/activity";
import type { Progress } from "@/lib/progress";
import { LEVEL_LABEL, LEVEL_NOTE, useZukei, type Level, type UnitId, type ZukeiCard, type ZukeiData } from "@/lib/sansu/data";
import { SANSU_STATUS_LABEL, sansuStatus, useSansuDays, useSansuProgress } from "@/lib/sansu/progress";
import { useAppBoot, useRememberSubject } from "@/lib/subjects";
import { SCHOOLS, usePast, type PastQuestion, type PastState, type SchoolId } from "@/lib/sansu/past";
import DailyChart from "../DailyChart";
import { ProfileBadge } from "../ProfileGate";
import SubjectSwitch, { useSubjectGuard } from "../SubjectSwitch";
import { GradeMark } from "../ui";
import PastDrill from "./PastDrill";
import PastPage, { PastCard } from "./PastPage";
import SansuDrill, { CardHtml, SANSU_STATUS_STYLE } from "./SansuDrill";
import SansuSidebar, { type SansuPage } from "./SansuSidebar";

/** 解いている一覧と、どの問題から始めたか */
type Overlay = { kind: "drill"; cards: ZukeiCard[]; start: number } | { kind: "past"; school: SchoolId; questions: PastQuestion[]; start: number } | null;

/**
 * 算数ドリル（/sansu）。図形（平面図形・立体図形）の必勝手筋と、場合の数（入試の問題）・時計算（麻布・灘などの入試の問題）・水槽（開成・渋幕・海城の入試の問題）・規則性・条件整理（麻布・武蔵・栄光の入試の問題）、数の性質（自作の2027年の問題）。
 * 問題は算数マスターの md（scripts/sansu/build-zukei.mjs）。問題集のスキャンをふくむので /api/sansu/ から読む。
 * 開成・渋幕の入試（PastPage・PastDrill）は大問ごとに解き、〇△× は小問ごと。
 * メニューで一覧を開き、問題を選んで解く。〇をつけたら消え、全部を消すのが目標（卒業の確認・おすすめ・結果の画面はない）。
 */
export default function SansuApp() {
  const hydrated = useHydrated();
  const profile = useCurrentProfile();
  useAppBoot();
  useSubjectGuard("sansu", profile !== null, hydrated);

  if (!hydrated || !profile) return null;
  return (
    <div data-subject="sansu" className="flex flex-1">
      <Main key={profile.id} profile={profile} />
    </div>
  );
}

function Main({ profile }: { profile: Profile }) {
  useRememberSubject("sansu");
  const progress = useSansuProgress();
  const state = useZukei();
  const past: Record<SchoolId, PastState> = { kaisei: usePast("kaisei"), shibumaku: usePast("shibumaku"), kaijo: usePast("kaijo") };
  const [pastBy, setPastBy] = useState<"year" | "theme">("year");
  const [page, setPage] = useState<SansuPage>({ kind: "dashboard" });
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [runKey, setRunKey] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const focus = overlay !== null;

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
  const navigate = (next: SansuPage) => {
    setPage(next);
    setDrawerOpen(false);
    show(null);
  };
  const start = (cards: ZukeiCard[], at: number) => {
    if (!cards[at]) return;
    setRunKey((k) => k + 1);
    show({ kind: "drill", cards, start: at });
  };

  const startPast = (school: SchoolId, questions: PastQuestion[], at: number) => {
    setRunKey((k) => k + 1);
    show({ kind: "past", school, questions, start: at });
  };

  const content = (() => {
    if (overlay?.kind === "past") return <PastDrill key={runKey} school={overlay.school} questions={overlay.questions} start={overlay.start} onExit={() => show(null)} />;
    if (page.kind === "past") {
      const { school } = page;
      const s = past[school];
      if (s.status === "loading") return <p className="text-muted">読みこみ中…</p>;
      if (s.status === "error")
        return <p className="rounded-2xl border border-line bg-surface p-4 text-muted">入試の問題が読めませんでした。通信を確かめて、開き直してね。</p>;
      return <PastPage school={school} data={s.data} progress={progress} by={pastBy} onBy={setPastBy} onStart={(questions, at) => startPast(school, questions, at)} />;
    }
    if (state.status === "loading") return <p className="text-muted">読みこみ中…</p>;
    if (state.status === "error")
      return <p className="rounded-2xl border border-line bg-surface p-4 text-muted">算数の問題が読めませんでした。通信を確かめて、開き直してね。</p>;
    const data = state.data;
    if (overlay?.kind === "drill")
      return (
        <SansuDrill key={runKey} cards={overlay.cards} start={overlay.start} units={data.units} onExit={() => show(null)} />
      );
    switch (page.kind) {
      case "dashboard":
        return <Dashboard data={data} past={past} progress={progress} onNavigate={navigate} />;
      case "unit":
        return <UnitPage data={data} unit={page.unit} progress={progress} onNavigate={navigate} />;
      case "method":
        return <MethodPage data={data} unit={page.unit} onNavigate={navigate} />;
      case "level": {
        const u = data.units.find((x) => x.id === page.unit);
        const cards = data.cards.filter((c) => c.unit === page.unit && c.level === page.level);
        const title = `${u?.name ?? ""}　${page.level === "入試" ? "入試の問題" : `難易度 ${page.level}`}`;
        return <ListPage title={title} cards={cards} progress={progress} onStart={start} />;
      }
      case "entrance": {
        const u = data.units.find((x) => x.id === page.unit);
        const e = u?.entrances.find((x) => x.name === page.entrance);
        // やさしい順（A→D→入試）。同じ難易度の中はデータの順
        const cards = data.levels.flatMap((l) => data.cards.filter((c) => c.unit === page.unit && c.main === page.entrance && c.level === l));
        return <ListPage title={`${u?.name ?? ""}　${e?.mark ?? ""}${page.entrance}`} sub={e?.question} cards={cards} progress={progress} onStart={start} />;
      }
    }
  })();

  const sidebar = { page, profile, onNavigate: navigate };
  return (
    <div className="flex min-w-0 flex-1">
      <div className={`sticky top-0 hidden h-dvh shrink-0 ${focus ? "" : "md:block"}`}>
        <SansuSidebar mode="rail" {...sidebar} />
      </div>
      {drawerOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <SansuSidebar mode="drawer" {...sidebar} onClose={() => setDrawerOpen(false)} />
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
          <SubjectSwitch subject="sansu" onHome={() => navigate({ kind: "dashboard" })} />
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
        <main className={`mx-auto w-full px-4 sm:px-6 ${focus ? "max-w-5xl py-3" : "max-w-3xl py-5 sm:py-8"}`}>{content}</main>
      </div>
    </div>
  );
}

// ───── 数える ─────

type Count = { total: number; done: number; review: number; fresh: number };

function countOf(cards: ZukeiCard[], progress: Progress): Count {
  const c = { total: cards.length, done: 0, review: 0, fresh: 0 };
  for (const card of cards) {
    const s = sansuStatus(progress[card.id]);
    if (s === "done") c.done++;
    else if (s === "review") c.review++;
    else c.fresh++;
  }
  return c;
}

const pct = (c: Count) => (c.total ? Math.round((c.done / c.total) * 100) : 0);

/** 消えた（緑）・要復習（赤）の帯 */
function Bar({ c, className = "h-2" }: { c: Count; className?: string }) {
  const w = (n: number) => `${c.total ? (n / c.total) * 100 : 0}%`;
  return (
    <span className={`flex overflow-hidden rounded-full bg-surface-2 ${className}`} aria-hidden="true">
      <span className="block h-full bg-ok" style={{ width: w(c.done) }} />
      <span className="block h-full bg-ng/70" style={{ width: w(c.review) }} />
    </span>
  );
}

function Legend() {
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
      <span className="flex items-center gap-1">
        <span className="size-2.5 rounded-sm bg-ok" />
        消えた
      </span>
      <span className="flex items-center gap-1">
        <span className="size-2.5 rounded-sm bg-ng/70" />
        要復習（△×）
      </span>
      <span className="flex items-center gap-1">
        <span className="size-2.5 rounded-sm bg-surface-2" />
        まだ
      </span>
    </span>
  );
}

function Rows({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">{children}</ul>;
}

function Row({ mark, label, sub, c, onClick }: { mark: string; label: string; sub?: string; c: Count; onClick: () => void }) {
  const left = c.total - c.done;
  return (
    <li>
      <button type="button" onClick={onClick} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-surface-2">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 font-bold text-accent">{mark}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{label}</span>
          {sub && <span className="block truncate text-xs text-muted">{sub}</span>}
        </span>
        {c.review > 0 && <span className="text-xs text-ng">要復習 {c.review}</span>}
        <Bar c={c} className="h-2 w-20" />
        <span className="w-16 text-right text-xs tabular-nums text-muted">{left ? `のこり ${left}` : "ぜんぶ！"}</span>
        <span aria-hidden="true" className="w-3 text-muted">
          ›
        </span>
      </button>
    </li>
  );
}

const EXAM_DATE = new Date(2027, 1, 1);
const DAY = 24 * 60 * 60 * 1000;

// ───── ダッシュボード ─────

function Stat({ label, value, sub, tone }: { label: string; value: number; sub?: string; tone?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-4 py-3">
      <div className="text-xs text-muted">{label}</div>
      <div className={`text-2xl font-bold tabular-nums ${tone ?? ""}`}>
        {value.toLocaleString()}
        {sub && <span className="ml-1 text-sm font-semibold text-muted">{sub}</span>}
      </div>
    </div>
  );
}

/** 分野ごとの「消えた」割合のリング。内側の細い輪は、要復習もふくめた「解いた」割合 */
function Ring({ label, c, onClick }: { label: string; c: Count; onClick: () => void }) {
  const r = 26;
  const C = 2 * Math.PI * r;
  const done = c.total ? c.done / c.total : 0;
  const seen = c.total ? (c.total - c.fresh) / c.total : 0;
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-2xl border border-line bg-surface px-3 py-3 text-left transition-colors hover:border-accent/60"
    >
      <svg viewBox="0 0 64 64" className="size-12 shrink-0 lg:size-16" role="img" aria-label={`${label} 消えた ${Math.round(done * 100)}%`}>
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="7" />
        <circle cx="32" cy="32" r={r - 7} fill="none" stroke="var(--accent)" strokeOpacity="0.35" strokeWidth="2.5" strokeDasharray={`${(2 * Math.PI * (r - 7) * seen).toFixed(1)} 999`} transform="rotate(-90 32 32)" />
        {done > 0 && (
          <circle cx="32" cy="32" r={r} fill="none" stroke="var(--ok)" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(C * done).toFixed(1)} ${C.toFixed(1)}`} transform="rotate(-90 32 32)" />
        )}
        <text x="32" y="37" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink)">
          {Math.round(done * 100)}%
        </text>
      </svg>
      <div className="min-w-0">
        <div className="font-bold">{label}</div>
        <div className="text-[11px] whitespace-nowrap text-muted tabular-nums">
          消えた {c.done}/{c.total}
        </div>
        <div className="text-[11px] whitespace-nowrap text-muted tabular-nums">要復習 {c.review}</div>
      </div>
    </button>
  );
}

function Dashboard({ data, past, progress, onNavigate }: { data: ZukeiData; past: Record<SchoolId, PastState>; progress: Progress; onNavigate: (p: SansuPage) => void }) {
  const [now] = useState(() => Date.now());
  const days = useSansuDays();
  const daysLeft = Math.ceil((EXAM_DATE.getTime() - now) / DAY);
  const all = countOf(data.cards, progress);
  // 算数だけの日ごとの記録（sansu-days:v1）は 2026-12-14 から。その前は問題ごとの最後に解いた日で数える
  const streak = streakDays(
    days,
    data.cards.flatMap((c) => (progress[c.id] ? [progress[c.id].last] : [])),
    now,
  );
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 className="text-2xl font-bold sm:text-3xl">ダッシュボード</h1>
        {daysLeft > 0 && (
          <p className="text-sm text-muted">
            入試まで あと <b className="text-xl text-ink tabular-nums">{daysLeft}</b> 日
          </p>
        )}
      </header>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Stat label="消えた" value={all.done} sub={`/ ${all.total}`} tone="text-ok" />
        <Stat label="のこり" value={all.total - all.done} />
        <Stat label="要復習（△×）" value={all.review} tone="text-ng" />
        <Stat label="れんぞく" value={streak} sub="日" tone="text-unsure" />
      </div>
      <p className="-mt-2 text-xs text-muted">〇をつけた問題は消えるよ。全部の問題を消すのが目標。</p>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {SCHOOLS.map(({ id }) => (
          <PastCard key={id} school={id} state={past[id]} progress={progress} onOpen={() => onNavigate({ kind: "past", school: id })} />
        ))}
      </div>

      <DailyChart days={days} now={now} />

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {data.units.map((u) => (
          <Ring key={u.id} label={u.name} c={countOf(data.cards.filter((c) => c.unit === u.id), progress)} onClick={() => onNavigate({ kind: "unit", unit: u.id })} />
        ))}
      </div>

      <LevelTable data={data} progress={progress} onNavigate={onNavigate} />
    </div>
  );
}

/** 難易度×分野の表。押すとその難易度の問題の一覧へ */
function LevelTable({ data, progress, onNavigate }: { data: ZukeiData; progress: Progress; onNavigate: (p: SansuPage) => void }) {
  const cols = `3.5rem repeat(${data.units.length}, minmax(4.25rem, 1fr))`;
  return (
    <section className="rounded-2xl border border-line bg-surface p-3 sm:p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2 px-1">
        <h2 className="text-sm font-bold">難易度別・分野別</h2>
        <Legend />
      </div>
      <div className="grid gap-1 overflow-x-auto text-xs" style={{ gridTemplateColumns: cols }}>
        <span />
        {data.units.map((u) => (
          <span key={u.id} className="flex items-end justify-center px-1 text-center leading-tight font-bold text-muted">
            {u.name}
          </span>
        ))}
        {data.levels.map((level) => (
          <LevelRow key={level} data={data} level={level} progress={progress} onNavigate={onNavigate} />
        ))}
      </div>
    </section>
  );
}

function LevelRow({ data, level, progress, onNavigate }: { data: ZukeiData; level: Level; progress: Progress; onNavigate: (p: SansuPage) => void }) {
  return (
    <>
      <span className="flex flex-col justify-center px-1">
        <span className="font-bold">{LEVEL_LABEL[level]}</span>
        <span className="text-[10px] text-muted">{LEVEL_NOTE[level]}</span>
      </span>
      {data.units.map((u) => {
        const cards = data.cards.filter((c) => c.unit === u.id && c.level === level);
        if (!cards.length) return <span key={u.id} className="flex min-h-12 items-center justify-center text-muted/50">－</span>;
        const c = countOf(cards, progress);
        return (
          <button
            key={u.id}
            type="button"
            onClick={() => onNavigate({ kind: "level", unit: u.id, level })}
            className="flex min-h-12 flex-col justify-center gap-1 rounded-xl border border-line px-2 py-1.5 text-left transition-colors hover:border-accent/60"
          >
            <span className="flex items-baseline justify-between gap-1 tabular-nums">
              <b className={c.done === c.total ? "text-ok" : ""}>{c.done === c.total ? "ぜんぶ！" : `${pct(c)}%`}</b>
              <span className="text-[10px] text-muted">
                {c.done}/{c.total}
              </span>
            </span>
            <Bar c={c} className="h-1.5" />
          </button>
        );
      })}
    </>
  );
}

// ───── 単元のページ（難易度別・入口別） ─────

function UnitPage({ data, unit, progress, onNavigate }: { data: ZukeiData; unit: UnitId; progress: Progress; onNavigate: (p: SansuPage) => void }) {
  const u = data.units.find((x) => x.id === unit);
  if (!u) return null;
  const cards = data.cards.filter((c) => c.unit === unit);
  const c = countOf(cards, progress);
  return (
    <div className="space-y-7">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">{u.name}</h1>
        <Bar c={c} className="h-3" />
        <p className="text-sm text-muted">
          全部 {c.total}問・消えた {c.done}（{pct(c)}%）・のこり {c.total - c.done}
          {c.review > 0 && <span className="text-ng">・要復習 {c.review}</span>}
        </p>
      </header>

      {u.method && (
        <button
          type="button"
          onClick={() => onNavigate({ kind: "method", unit })}
          className="flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 border-accent/40 bg-accent/10 px-4 py-3 text-left transition-colors hover:border-accent"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-accent">まず読む：{u.name}の METHOD</span>
            <span className="block text-xs text-muted">いつも同じ解き方の手順。読んでから問題へ進もう。</span>
          </span>
          <span aria-hidden="true" className="text-accent">
            ›
          </span>
        </button>
      )}

      <section className="space-y-2">
        <h2 className="font-bold">難易度別</h2>
        <Rows>
          {data.levels.map((level) => {
            const lc = cards.filter((x) => x.level === level);
            if (!lc.length) return null;
            return (
              <Row
                key={level}
                mark={LEVEL_LABEL[level]}
                label={level === "入試" ? "入試の問題" : `難易度 ${level}`}
                sub={LEVEL_NOTE[level]}
                c={countOf(lc, progress)}
                onClick={() => onNavigate({ kind: "level", unit, level })}
              />
            );
          })}
        </Rows>
      </section>

      <section className="space-y-2">
        <h2 className="font-bold">入口別（メインの入口）</h2>
        <Rows>
          {u.entrances.map((e) => {
            const es = cards.filter((x) => x.main === e.name);
            if (!es.length) return null;
            return <Row key={e.name} mark={e.mark} label={e.name} sub={e.question} c={countOf(es, progress)} onClick={() => onNavigate({ kind: "entrance", unit, entrance: e.name })} />;
          })}
        </Rows>
      </section>
    </div>
  );
}

/** 単元の解き方のまとめ（算数マスターの METHOD.md） */
function MethodPage({ data, unit, onNavigate }: { data: ZukeiData; unit: UnitId; onNavigate: (p: SansuPage) => void }) {
  const u = data.units.find((x) => x.id === unit);
  if (!u?.method) return null;
  const first = data.levels.find((l) => data.cards.some((c) => c.unit === unit && c.level === l));
  return (
    <div className="space-y-5">
      <button type="button" onClick={() => onNavigate({ kind: "unit", unit })} className="min-h-11 text-sm font-semibold text-muted hover:text-ink">
        ‹ {u.name}
      </button>
      <h1 className="text-2xl font-bold">{u.name}の METHOD</h1>
      <CardHtml html={u.method} className="rounded-2xl border border-line bg-surface p-4 sm:p-6 [&_h4]:mt-7 [&_h4]:mb-1 [&_h4]:text-lg [&_h4]:text-accent" />
      {first && (
        <button
          type="button"
          onClick={() => onNavigate({ kind: "level", unit, level: first })}
          className="min-h-14 w-full rounded-2xl bg-accent px-4 font-bold text-accent-ink"
        >
          難易度 {LEVEL_LABEL[first]}（{LEVEL_NOTE[first]}）の問題へ
        </button>
      )}
    </div>
  );
}

// ───── 問題の一覧（難易度別・入口別） ─────

function ListPage({ title, sub, cards, progress, onStart }: { title: string; sub?: string; cards: ZukeiCard[]; progress: Progress; onStart: (cards: ZukeiCard[], at: number) => void }) {
  const c = countOf(cards, progress);
  const firstOpen = cards.findIndex((x) => sansuStatus(progress[x.id]) !== "done");
  // 入口別の一覧は難易度がまざるので、問題ごとに難易度も出す
  const mixed = cards.some((x) => x.level !== cards[0]?.level);
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">{title}</h1>
        {sub && <p className="text-sm text-muted">問いかけ：{sub}</p>}
        <Bar c={c} className="h-3" />
        <p className="text-sm text-muted">
          全部 {c.total}問・消えた {c.done}（{pct(c)}%）・のこり {c.total - c.done}
          {c.review > 0 && <span className="text-ng">・要復習 {c.review}</span>}
        </p>
      </header>
      {firstOpen >= 0 ? (
        <button
          type="button"
          onClick={() => onStart(cards, firstOpen)}
          className="flex min-h-14 w-full flex-col items-start justify-center rounded-2xl bg-accent px-4 py-2 text-left text-accent-ink transition-opacity hover:opacity-90"
        >
          <span className="font-bold">のこりの問題を解く</span>
          <span className="text-xs opacity-80">一覧の上から、まだ消えていない問題を順に</span>
        </button>
      ) : (
        <p className="rounded-2xl border-2 border-ok/50 bg-ok/10 px-4 py-3 text-center font-bold text-ok">ぜんぶ消えた！</p>
      )}
      <section className="space-y-2">
        <h2 className="font-bold">問題の一覧</h2>
        <p className="text-sm text-muted">押した問題から解くよ。「次へ」で、この一覧の次の まだ消えていない問題へ進む。</p>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {cards.map((card, i) => {
            const r = progress[card.id];
            const s = sansuStatus(r);
            return (
              <li key={card.id}>
                <button
                  type="button"
                  onClick={() => onStart(cards, i)}
                  className={`flex min-h-14 w-full flex-col items-start justify-center rounded-xl border-2 px-3 py-1.5 text-left hover:border-accent ${SANSU_STATUS_STYLE[s]}`}
                >
                  <span className="text-sm font-bold text-ink">
                    {card.source.replace(/^.*?(\d+-\d+)$/, "$1")}
                    {mixed && <span className="ml-1 text-xs font-normal text-muted">{LEVEL_LABEL[card.level]}</span>}
                  </span>
                  <span className="text-xs">
                    {r && !r.retired && <GradeMark grade={r.grade} />} {SANSU_STATUS_LABEL[s]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
