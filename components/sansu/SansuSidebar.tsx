"use client";

import { createLocalStore } from "@/lib/localStore";
import { leaveProfile, type Profile } from "@/lib/profiles";
import type { Level, UnitId } from "@/lib/sansu/data";
import { SCHOOLS, type SchoolId } from "@/lib/sansu/past";
import { ProfileBadge } from "../ProfileGate";
import SubjectSwitch from "../SubjectSwitch";
import SyncStatus from "../SyncStatus";

/** 算数のメニューから移動できる画面 */
export type SansuPage =
  | { kind: "dashboard" }
  | { kind: "past"; school: SchoolId }
  | { kind: "unit"; unit: UnitId }
  | { kind: "method"; unit: UnitId }
  | { kind: "level"; unit: UnitId; level: Level }
  | { kind: "entrance"; unit: UnitId; entrance: string };

// PC で「アイコンだけ」に縮めた状態（ほかの教科とは別に覚える）
const collapsedStore = createLocalStore<boolean>("sansu-drill:sidebar-collapsed:v1", false);

// 難易度・入口のページを開いているときは、その単元を選んでいることにする
const keyOf = (p: SansuPage) => (p.kind === "unit" || p.kind === "method" || p.kind === "level" || p.kind === "entrance" ? `unit:${p.unit}` : p.kind === "past" ? `past:${p.school}` : p.kind);

type NavProps = { page: SansuPage; collapsed: boolean; onNavigate: (page: SansuPage) => void };

function Item({ to, mark, label, count, tone, page, collapsed, onNavigate }: NavProps & { to: SansuPage; mark: string; label: string; count?: number; tone?: string }) {
  const active = keyOf(page) === keyOf(to);
  return (
    <button
      type="button"
      title={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      onClick={() => onNavigate(to)}
      className={`flex min-h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-sm transition-colors ${
        collapsed ? "justify-center" : ""
      } ${active ? "bg-accent/12 font-bold text-accent" : "text-ink hover:bg-surface-2"}`}
    >
      <span
        aria-hidden="true"
        className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-[13px] font-bold ${
          active ? "bg-accent text-accent-ink" : `bg-surface-2 ${tone ?? "text-muted"}`
        }`}
      >
        {mark}
      </span>
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">{label}</span>
          {count !== undefined && <span className="text-xs tabular-nums text-muted">{count}</span>}
        </>
      )}
    </button>
  );
}

function Heading({ children, collapsed }: { children: string; collapsed: boolean }) {
  return collapsed ? (
    <div className="mx-2 my-2 border-t border-line" />
  ) : (
    <div className="px-2.5 pt-4 pb-1 text-[11px] font-bold tracking-wider text-muted">{children}</div>
  );
}

/** 算数のメニュー。rail＝PC・iPad横向き（左に常に出す）、drawer＝スマホ・iPad縦向き（上に重ねる） */
export default function SansuSidebar({
  mode,
  page,
  profile,
  onNavigate,
  onClose,
}: {
  mode: "rail" | "drawer";
  page: SansuPage;
  profile: Profile;
  onNavigate: (page: SansuPage) => void;
  onClose?: () => void;
}) {
  const storedCollapsed = collapsedStore.use();
  const collapsed = mode === "rail" && storedCollapsed;
  const nav = { page, collapsed, onNavigate };

  return (
    <nav
      aria-label="メニュー"
      className={`flex h-full flex-col overflow-y-auto border-r border-line bg-surface px-2 py-3 ${
        mode === "rail" ? (collapsed ? "w-16" : "w-60") : "w-72 max-w-[85vw] shadow-xl"
      }`}
    >
      <div className={`mb-2 flex items-center gap-2 px-1 ${collapsed ? "justify-center" : ""}`}>
        <button
          type="button"
          aria-label={mode === "drawer" ? "メニューを閉じる" : collapsed ? "メニューを広げる" : "メニューを縮める"}
          onClick={() => (mode === "drawer" ? onClose?.() : collapsedStore.set(!storedCollapsed))}
          className="flex size-10 shrink-0 items-center justify-center rounded-xl text-lg text-muted hover:bg-surface-2 hover:text-ink"
        >
          {mode === "drawer" ? "✕" : collapsed ? "»" : "«"}
        </button>
        {!collapsed && <SubjectSwitch subject="sansu" onHome={() => onNavigate({ kind: "dashboard" })} />}
      </div>

      <button
        type="button"
        onClick={leaveProfile}
        title={collapsed ? `${profile.name}（人を切りかえる）` : undefined}
        className={`mb-1 flex min-h-12 w-full items-center gap-2.5 rounded-xl border border-line px-2 text-left hover:bg-surface-2 ${
          collapsed ? "justify-center border-transparent" : ""
        }`}
      >
        <ProfileBadge profile={profile} size="sm" />
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1 truncate font-bold">{profile.name}</span>
            <span className="text-xs text-muted">切りかえ</span>
          </>
        )}
      </button>

      <Item {...nav} to={{ kind: "dashboard" }} mark="◎" label="ダッシュボード" />

      <Heading collapsed={collapsed}>図形の必勝手筋</Heading>
      <Item {...nav} to={{ kind: "unit", unit: "heimen" }} mark="△" label="平面図形" />
      <Item {...nav} to={{ kind: "unit", unit: "rittai" }} mark="□" label="立体図形" />

      <Heading collapsed={collapsed}>入試の問題</Heading>
      {SCHOOLS.map((s) => (
        <Item key={s.id} {...nav} to={{ kind: "past", school: s.id }} mark={s.mark} label={`${s.name}の入試`} />
      ))}
      <Item {...nav} to={{ kind: "unit", unit: "heimen-nyushi" }} mark="△" label="平面図形（入試）" />
      <Item {...nav} to={{ kind: "unit", unit: "rittai-nyushi" }} mark="□" label="立体図形（入試）" />
      <Item {...nav} to={{ kind: "unit", unit: "baai" }} mark="◇" label="場合の数" />
      <Item {...nav} to={{ kind: "unit", unit: "jouken" }} mark="↻" label="規則性・条件整理" />
      <Item {...nav} to={{ kind: "unit", unit: "hayasa" }} mark="速" label="速さ" />
      <Item {...nav} to={{ kind: "unit", unit: "tokei" }} mark="◷" label="時計算" />
      <Item {...nav} to={{ kind: "unit", unit: "suiso" }} mark="▤" label="水槽" />

      <Heading collapsed={collapsed}>2027年の問題</Heading>
      <Item {...nav} to={{ kind: "unit", unit: "seishitsu" }} mark="＃" label="数の性質" />

      <div className="mt-auto pt-3">
        <SyncStatus compact={collapsed} />
      </div>
    </nav>
  );
}
