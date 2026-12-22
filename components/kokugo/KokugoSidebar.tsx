"use client";

import { createLocalStore } from "@/lib/localStore";
import { leaveProfile, type Profile } from "@/lib/profiles";
import { ProfileBadge } from "../ProfileGate";
import SubjectSwitch from "../SubjectSwitch";
import SyncStatus from "../SyncStatus";

/** 国語のメニューから移動できる画面。start＝開いてすぐ解く問題 id */
export type KokugoPage =
  | { kind: "dashboard" }
  | { kind: "meu" }
  | { kind: "school"; id: string }
  | { kind: "rules" }
  | { kind: "kijutsu"; start?: string[] }
  | { kind: "michi" }
  | { kind: "bungaku"; start?: string[] }
  | { kind: "bungaku-list" }
  | { kind: "lineage" }
  | { kind: "goi"; start?: string[] }
  | { kind: "goi-search" }
  | { kind: "kotoba"; start?: string[] }
  | { kind: "favorites" }
  | { kind: "retired" };

// PC で「アイコンだけ」に縮めた状態（社会・理科とは別に覚える）
const collapsedStore = createLocalStore<boolean>("kokugo-drill:sidebar-collapsed:v1", false);

// 学校のページを開いているときは「学校・年度」を選んでいることにする
const samePage = (a: KokugoPage, b: KokugoPage) => {
  const kind = (p: KokugoPage) => (p.kind === "school" ? "meu" : p.kind);
  return kind(a) === kind(b);
};

type NavProps = { page: KokugoPage; collapsed: boolean; onNavigate: (page: KokugoPage) => void };

function Item({ to, mark, label, count, tone, page, collapsed, onNavigate }: NavProps & { to: KokugoPage; mark: string; label: string; count?: number; tone?: string }) {
  const active = samePage(page, to);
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

/** 国語のメニュー。rail＝PC・iPad横向き（左に常に出す）、drawer＝スマホ・iPad縦向き（上に重ねる） */
export default function KokugoSidebar({
  mode,
  page,
  profile,
  favoriteCount,
  retiredCount,
  onNavigate,
  onClose,
}: {
  mode: "rail" | "drawer";
  page: KokugoPage;
  profile: Profile;
  favoriteCount: number;
  retiredCount: number;
  onNavigate: (page: KokugoPage) => void;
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
        {!collapsed && <SubjectSwitch subject="kokugo" onHome={() => onNavigate({ kind: "dashboard" })} />}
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

      <Heading collapsed={collapsed}>じぶんの問題</Heading>
      <Item {...nav} to={{ kind: "favorites" }} mark="★" label="お気に入り" count={favoriteCount} tone="text-unsure" />
      <Item {...nav} to={{ kind: "retired" }} mark="✓" label="もう出さない問題" count={retiredCount} tone="text-ok" />

      <Heading collapsed={collapsed}>入試の問題</Heading>
      <Item {...nav} to={{ kind: "meu" }} mark="2" label="迷う2択（学校・年度）" />
      <Item {...nav} to={{ kind: "rules" }} mark="型" label="迷ったときの型" />
      <Item {...nav} to={{ kind: "kijutsu" }} mark="記" label="記述（要素チェック）" />
      <Item {...nav} to={{ kind: "michi" }} mark="道" label="考え方の道すじ" />

      <Heading collapsed={collapsed}>一問一答</Heading>
      <Item {...nav} to={{ kind: "kotoba" }} mark="言" label="ことば知識" />
      <Item {...nav} to={{ kind: "goi" }} mark="語" label="語彙" />
      <Item {...nav} to={{ kind: "bungaku" }} mark="文" label="文学史" />

      <Heading collapsed={collapsed}>見て覚える</Heading>
      <Item {...nav} to={{ kind: "lineage" }} mark="師" label="文学史 師弟関係の図" />

      <Heading collapsed={collapsed}>しらべる</Heading>
      <Item {...nav} to={{ kind: "goi-search" }} mark="探" label="語彙をさがす" />
      <Item {...nav} to={{ kind: "bungaku-list" }} mark="≡" label="文学史の一覧" />

      <div className="mt-auto pt-3">
        <SyncStatus compact={collapsed} />
      </div>
    </nav>
  );
}
