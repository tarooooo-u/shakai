"use client";

import { useEffect, useState, type ReactNode } from "react";
import { leaveProfile, useCurrentProfile, useHydrated, type Profile } from "@/lib/profiles";
import { isGraduated, isRetired, needsReview, statusOf, STATUS_LABEL, type Progress } from "@/lib/progress";
import { LEVEL_LABEL, LEVEL_NOTE, useZukei, type Level, type UnitId, type ZukeiCard, type ZukeiData } from "@/lib/sansu/data";
import { pickCards, retireSansu, useSansuProgress } from "@/lib/sansu/progress";
import { useAppBoot, useRememberSubject } from "@/lib/subjects";
import type { Grade } from "@/lib/types";
import { ProfileBadge } from "../ProfileGate";
import SubjectSwitch, { useSubjectGuard } from "../SubjectSwitch";
import { GradeMark } from "../ui";
import SansuDrill from "./SansuDrill";
import SansuSidebar, { type SansuPage } from "./SansuSidebar";

type Overlay = { kind: "drill"; cards: ZukeiCard[] } | { kind: "result"; cards: ZukeiCard[]; grades: Record<string, Grade> } | null;

/**
 * 算数ドリル（/sansu）。図形（平面図形・立体図形）の必勝手筋と、場合の数（渋幕の入試の問題）。
 * 問題は算数マスターの md（scripts/sansu/build-zukei.mjs）。問題集のスキャンをふくむので /api/sansu/ から読む。
 * 難易度 A〜D（と入試）ごとに、全部の問題を卒業（〇が2回続く）するのが目標。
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
  const [page, setPage] = useState<SansuPage>({ kind: "dashboard" });
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [runKey, setRunKey] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const focus = overlay?.kind === "drill";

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
  const start = (cards: ZukeiCard[]) => {
    if (!cards.length) return;
    setRunKey((k) => k + 1);
    show({ kind: "drill", cards });
  };

  const retiredCount = Object.values(progress).filter(isRetired).length;

  const content = (() => {
    if (state.status === "loading") return <p className="text-muted">読みこみ中…</p>;
    if (state.status === "error")
      return <p className="rounded-2xl border border-line bg-surface p-4 text-muted">算数の問題が読めませんでした。通信を確かめて、開き直してね。</p>;
    const data = state.data;
    if (overlay?.kind === "drill")
      return (
        <SansuDrill
          key={runKey}
          cards={overlay.cards}
          units={data.units}
          onFinish={(grades) => show(Object.keys(grades).length ? { kind: "result", cards: overlay.cards, grades } : null)}
        />
      );
    if (overlay?.kind === "result") return <Result cards={overlay.cards} grades={overlay.grades} onBack={() => show(null)} />;
    switch (page.kind) {
      case "dashboard":
        return <Dashboard data={data} progress={progress} onNavigate={navigate} onStart={start} />;
      case "unit":
        return <UnitPage data={data} unit={page.unit} progress={progress} onNavigate={navigate} onStart={start} />;
      case "level":
        return <LevelPage data={data} unit={page.unit} level={page.level} progress={progress} onStart={start} />;
      case "retired":
        return <RetiredPage data={data} progress={progress} />;
    }
  })();

  const sidebar = { page, profile, retiredCount, onNavigate: navigate };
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
        <main className={`mx-auto w-full max-w-3xl px-4 sm:px-6 ${focus ? "py-3" : "py-5 sm:py-8"}`}>{content}</main>
      </div>
    </div>
  );
}

// ───── 数える ─────

type Count = { total: number; solved: number; graduated: number; review: number; check: number };

function countOf(cards: ZukeiCard[], progress: Progress): Count {
  const c = { total: cards.length, solved: 0, graduated: 0, review: 0, check: 0 };
  for (const card of cards) {
    const r = progress[card.id];
    if (r) c.solved++;
    if (isGraduated(r)) c.graduated++;
    if (needsReview(r)) c.review++;
    if (statusOf(r) === "check") c.check++;
  }
  return c;
}

const pct = (c: Count) => (c.total ? Math.round((c.graduated / c.total) * 100) : 0);

function Bar({ c, className = "h-2" }: { c: Count; className?: string }) {
  const solved = c.total ? ((c.solved - c.graduated) / c.total) * 100 : 0;
  return (
    <span className={`flex overflow-hidden rounded-full bg-surface-2 ${className}`} aria-hidden="true">
      <span className="block h-full bg-ok" style={{ width: `${c.total ? (c.graduated / c.total) * 100 : 0}%` }} />
      <span className="block h-full bg-ok/30" style={{ width: `${Math.max(0, solved)}%` }} />
    </span>
  );
}

function Rows({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">{children}</ul>;
}

function Row({ mark, label, sub, c, onClick }: { mark: string; label: string; sub?: string; c: Count; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-surface-2">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 font-bold text-accent">{mark}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{label}</span>
          {sub && <span className="block truncate text-xs text-muted">{sub}</span>}
        </span>
        {c.review > 0 && <span className="text-xs text-ng">復習 {c.review}</span>}
        {c.check > 0 && <span className="text-xs text-ok">確認 {c.check}</span>}
        <Bar c={c} className="h-2 w-20" />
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

function StartButton({ children, sub, onClick, disabled }: { children: ReactNode; sub?: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex min-h-14 flex-1 flex-col items-start justify-center rounded-2xl bg-accent px-4 py-2 text-left text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-40"
    >
      <span className="font-bold">{children}</span>
      {sub && <span className="text-xs opacity-80">{sub}</span>}
    </button>
  );
}

const EXAM_DATE = new Date(2027, 1, 1);
const DAY = 24 * 60 * 60 * 1000;
const SESSION = 5;

// ───── ダッシュボード ─────

function Dashboard({ data, progress, onNavigate, onStart }: { data: ZukeiData; progress: Progress; onNavigate: (p: SansuPage) => void; onStart: (cards: ZukeiCard[]) => void }) {
  const [now] = useState(() => Date.now());
  const daysLeft = Math.ceil((EXAM_DATE.getTime() - now) / DAY);
  const all = countOf(data.cards, progress);
  return (
    <div className="space-y-7">
      <header className="flex items-end justify-between gap-3">
        <h1 className="text-2xl font-bold">ダッシュボード</h1>
        {daysLeft > 0 && <p className="text-sm text-muted">入試まで あと {daysLeft}日</p>}
      </header>

      <section className="space-y-3 rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-bold">算数　ぜんぶ卒業まで</h2>
          <span className="text-2xl font-bold tabular-nums text-accent">{pct(all)}%</span>
        </div>
        <Bar c={all} className="h-3" />
        <p className="text-sm text-muted">
          全部 {all.total}問・卒業 {all.graduated}・解いた {all.solved}
          {all.review > 0 && <span className="text-ng">・復習 {all.review}</span>}
          {all.check > 0 && <span className="text-ok">・卒業の確認 {all.check}</span>}
        </p>
        <p className="text-xs text-muted">〇が2回続いたら卒業。卒業した問題も、14日・30日・60日後に「確認」でもう一度出るよ。</p>
      </section>

      {data.units.map((u) => {
        const cards = data.cards.filter((c) => c.unit === u.id);
        const c = countOf(cards, progress);
        return (
          <section key={u.id} className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold">{u.name}</h2>
              <button type="button" onClick={() => onNavigate({ kind: "unit", unit: u.id })} className="text-sm font-semibold text-accent hover:underline">
                入口別も見る ›
              </button>
            </div>
            <div className="flex gap-2">
              <StartButton onClick={() => onStart(pickCards(cards, progress, SESSION))} sub={`復習 → 確認 → 続き（A から順に）`}>
                おすすめの{SESSION}問を解く
              </StartButton>
            </div>
            <LevelTable data={data} unit={u.id} progress={progress} onNavigate={onNavigate} />
            <p className="text-right text-xs text-muted">
              {u.name}：卒業 {c.graduated}/{c.total}（{pct(c)}%）
            </p>
          </section>
        );
      })}
    </div>
  );
}

/** 難易度 A〜D・入試ごとの卒業の表。押すとその難易度の問題の一覧へ */
function LevelTable({ data, unit, progress, onNavigate }: { data: ZukeiData; unit: UnitId; progress: Progress; onNavigate: (p: SansuPage) => void }) {
  return (
    <Rows>
      {data.levels.map((level) => {
        const cards = data.cards.filter((c) => c.unit === unit && c.level === level);
        if (!cards.length) return null;
        return (
          <Row
            key={level}
            mark={LEVEL_LABEL[level]}
            label={level === "入試" ? "入試の問題" : `難易度 ${level}`}
            sub={LEVEL_NOTE[level]}
            c={countOf(cards, progress)}
            onClick={() => onNavigate({ kind: "level", unit, level })}
          />
        );
      })}
    </Rows>
  );
}

// ───── 単元のページ（難易度別・入口別） ─────

function UnitPage({ data, unit, progress, onNavigate, onStart }: { data: ZukeiData; unit: UnitId; progress: Progress; onNavigate: (p: SansuPage) => void; onStart: (cards: ZukeiCard[]) => void }) {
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
          全部 {c.total}問・卒業 {c.graduated}（{pct(c)}%）・解いた {c.solved}
          {c.review > 0 && <span className="text-ng">・復習 {c.review}</span>}
        </p>
      </header>
      <div className="flex">
        <StartButton onClick={() => onStart(pickCards(cards, progress, SESSION))} sub="復習 → 確認 → 続き（A から順に）">
          おすすめの{SESSION}問を解く
        </StartButton>
      </div>

      <section className="space-y-2">
        <h2 className="font-bold">難易度別</h2>
        <LevelTable data={data} unit={unit} progress={progress} onNavigate={onNavigate} />
      </section>

      <section className="space-y-2">
        <h2 className="font-bold">入口別（メインの入口）</h2>
        <p className="text-sm text-muted">押すと、その入口の問題を{SESSION}問（やさしい順）解くよ。</p>
        <Rows>
          {u.entrances.map((e) => {
            const es = cards.filter((x) => x.main === e.name);
            return <Row key={e.name} mark={e.mark} label={e.name} sub={e.question} c={countOf(es, progress)} onClick={() => onStart(pickCards(es, progress, SESSION))} />;
          })}
        </Rows>
      </section>
    </div>
  );
}

// ───── 難易度のページ（問題の一覧） ─────

const STATUS_STYLE: Record<string, string> = {
  new: "border-line text-muted",
  learning: "border-unsure/50 text-unsure",
  graduated: "border-ok/50 bg-ok/10 text-ok",
  check: "border-ok/50 text-ok",
  retired: "border-ok/40 text-ok/70",
};

function LevelPage({ data, unit, level, progress, onStart }: { data: ZukeiData; unit: UnitId; level: Level; progress: Progress; onStart: (cards: ZukeiCard[]) => void }) {
  const u = data.units.find((x) => x.id === unit);
  const cards = data.cards.filter((c) => c.unit === unit && c.level === level);
  const c = countOf(cards, progress);
  const review = cards.filter((x) => needsReview(progress[x.id]));
  const fresh = cards.filter((x) => !progress[x.id]);
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">
          {u?.name}　{level === "入試" ? "入試の問題" : `難易度 ${level}`}
        </h1>
        <Bar c={c} className="h-3" />
        <p className="text-sm text-muted">
          全部 {c.total}問・卒業 {c.graduated}（{pct(c)}%）・解いた {c.solved}
        </p>
      </header>
      <div className="flex flex-wrap gap-2">
        <StartButton onClick={() => onStart(pickCards(cards, progress, SESSION))} sub="復習 → 確認 → 続き">
          おすすめの{SESSION}問
        </StartButton>
        <StartButton onClick={() => onStart(review.slice(0, SESSION))} disabled={!review.length} sub={`△・× の問題 ${review.length}問`}>
          復習だけ
        </StartButton>
        <StartButton onClick={() => onStart(fresh.slice(0, SESSION))} disabled={!fresh.length} sub={`まだの問題 ${fresh.length}問`}>
          まだの問題
        </StartButton>
      </div>
      <section className="space-y-2">
        <h2 className="font-bold">問題の一覧</h2>
        <p className="text-sm text-muted">押すと、その1問を解くよ。</p>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {cards.map((card) => {
            const r = progress[card.id];
            const s = statusOf(r);
            return (
              <li key={card.id}>
                <button
                  type="button"
                  onClick={() => onStart([card])}
                  className={`flex min-h-14 w-full flex-col items-start justify-center rounded-xl border-2 px-3 py-1.5 text-left hover:border-accent ${STATUS_STYLE[s]}`}
                >
                  <span className="text-sm font-bold text-ink">{card.source.replace(/^.*?(\d+-\d+)$/, "$1")}</span>
                  <span className="text-xs">
                    {r && !r.retired && <GradeMark grade={r.grade} />} {STATUS_LABEL[s]}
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

// ───── もう出さない問題 ─────

function RetiredPage({ data, progress }: { data: ZukeiData; progress: Progress }) {
  const cards = data.cards.filter((c) => isRetired(progress[c.id]));
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">もう出さない問題</h1>
      <p className="text-sm text-muted">「もう出さない」にした問題は、どの出し方でも出ないよ。「もどす」と、また出るようになる。</p>
      {cards.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-4 text-muted">まだないよ。答えを見たあとの「もう出さない」で入るよ。</p>
      ) : (
        <Rows>
          {cards.map((c) => (
            <li key={c.id} className="flex min-h-14 items-center gap-3 px-4 py-2 text-sm">
              <span className="rounded-lg bg-accent px-2 py-0.5 text-xs font-bold text-accent-ink">{LEVEL_LABEL[c.level]}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{c.title}</span>
                <span className="block truncate text-xs text-muted">
                  {data.units.find((u) => u.id === c.unit)?.name}・{c.source}
                </span>
              </span>
              <button
                type="button"
                onClick={() => retireSansu(c.id, false)}
                className="min-h-10 shrink-0 rounded-xl border border-line px-3 text-xs font-bold text-muted hover:border-accent hover:text-accent"
              >
                もどす
              </button>
            </li>
          ))}
        </Rows>
      )}
    </div>
  );
}

// ───── 結果 ─────

function Result({ cards, grades, onBack }: { cards: ZukeiCard[]; grades: Record<string, Grade>; onBack: () => void }) {
  const done = cards.filter((c) => grades[c.id]);
  const ok = done.filter((c) => grades[c.id] === "ok").length;
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">おつかれさま！</h1>
      <p className="text-lg">
        {done.length}問中 <span className="font-bold text-ok">〇 {ok}問</span>
      </p>
      <Rows>
        {done.map((c) => (
          <li key={c.id} className="flex min-h-12 items-center gap-3 px-4 py-2 text-sm">
            <GradeMark grade={grades[c.id]} />
            <span className="min-w-0 flex-1 truncate">{c.title}</span>
            <span className="shrink-0 text-xs text-muted">
              {LEVEL_LABEL[c.level]}・{c.source}
            </span>
          </li>
        ))}
      </Rows>
      <p className="text-sm text-muted">△・× の問題は、次の「おすすめ」で先に出るよ。</p>
      <button type="button" onClick={onBack} className="min-h-14 w-full rounded-2xl bg-accent font-bold text-accent-ink hover:opacity-90">
        もどる
      </button>
    </div>
  );
}

