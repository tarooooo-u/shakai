"use client";

import type { Progress } from "@/lib/progress";
import { isOpen, itemsIn, pastScope, RANK_LABEL, RANK_STYLE, schoolOf, SCOPES, type PastData, type PastQuestion, type PastState, type Rank, type SchoolId, type Scope } from "@/lib/sansu/past";
import { sansuStatus } from "@/lib/sansu/progress";

type Group = { key: string; title: string; sub?: string; questions: PastQuestion[] };

export function RankBadge({ rank }: { rank: Rank }) {
  return <span className={`inline-flex min-h-6 shrink-0 items-center rounded-lg px-2 text-xs font-bold whitespace-nowrap ${RANK_STYLE[rank]}`}>{`${rank} ${RANK_LABEL[rank]}`}</span>;
}

/** 開成・渋幕の入試の一覧。年度別・テーマ別に大問を並べ、押した大問から解く */
export default function PastPage({
  school,
  data,
  progress,
  by,
  onBy,
  onStart,
}: {
  school: SchoolId;
  data: PastData;
  progress: Progress;
  by: "year" | "theme";
  onBy: (by: "year" | "theme") => void;
  onStart: (questions: PastQuestion[], at: number) => void;
}) {
  const scope = pastScope[school].use();
  const { name, note } = schoolOf(school);
  const items = data.questions.flatMap((q) => itemsIn(q, scope));
  const done = items.filter((x) => sansuStatus(progress[x.id]) === "done").length;
  const review = items.filter((x) => sansuStatus(progress[x.id]) === "review").length;
  const groups: Group[] =
    by === "year"
      ? data.years.map((y) => ({
          key: String(y.year),
          title: `${y.year}年度`,
          sub: y.passerAvg ? `平均点：受験者 ${y.examineeAvg}・合格者 ${y.passerAvg}（${data.maxScore}点満点）` : undefined,
          questions: data.questions.filter((q) => q.year === y.year),
        }))
      : data.themes.map((t) => ({ key: t, title: t, questions: data.questions.filter((q) => q.theme === t) }));
  const width = (n: number) => `${items.length ? (n / items.length) * 100 : 0}%`;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">{name}の入試</h1>
        <span className="flex h-3 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <span className="block h-full bg-ok" style={{ width: width(done) }} />
          <span className="block h-full bg-ng/70" style={{ width: width(review) }} />
        </span>
        <p className="text-sm text-muted">
          小問 {items.length}問・消えた {done}・のこり {items.length - done}
          {review > 0 && <span className="text-ng">・要復習 {review}</span>}
        </p>
        <p className="rounded-xl bg-surface-2 px-3 py-2 text-sm text-muted">
          満点を取るテストじゃないよ。まず「A 取るべき」を全部消そう。それができたら B へ。C はあとまわしでいい。{note}
        </p>
      </header>

      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Choice label="解く問題" value={scope} options={SCOPES} onChange={pastScope[school].set} />
        <Choice
          label="ならべ方"
          value={by}
          options={[
            { id: "year", label: "年度別" },
            { id: "theme", label: "テーマ別" },
          ]}
          onChange={onBy}
        />
      </div>

      {groups.map((g) => {
        // この範囲に解く小問がない大問は出さない
        const qs = g.questions.filter((q) => itemsIn(q, scope).length);
        if (!qs.length) return null;
        return <GroupSection key={g.key} group={{ ...g, questions: qs }} scope={scope} by={by} progress={progress} onStart={onStart} />;
      })}
      <p className="text-xs text-muted">A・B・C は、平均点と問題の形から考えた目安です（学校の発表ではありません）。</p>
    </div>
  );
}

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <span className="text-xs font-bold text-muted">{label}</span>
      <span className="flex rounded-xl border border-line bg-surface p-0.5">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === value}
            onClick={() => onChange(o.id)}
            className={`min-h-10 rounded-lg px-3 text-sm whitespace-nowrap ${o.id === value ? "bg-accent font-bold text-accent-ink" : "text-muted hover:text-ink"}`}
          >
            {o.label}
          </button>
        ))}
      </span>
    </div>
  );
}

const CHIP = { new: "border-line text-muted", review: "border-ng/60 text-ng", done: "border-ok/50 bg-ok/10 text-ok" };

function GroupSection({ group, scope, by, progress, onStart }: { group: Group; scope: Scope; by: "year" | "theme"; progress: Progress; onStart: (q: PastQuestion[], at: number) => void }) {
  return (
    <section className="space-y-2">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h2 className="text-lg font-bold">{group.title}</h2>
        {group.sub && <span className="text-xs text-muted">{group.sub}</span>}
      </div>
      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {group.questions.map((q, i) => {
          const open = isOpen(q, scope, progress);
          return (
            <li key={q.id}>
              <button type="button" onClick={() => onStart(group.questions, i)} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface-2">
                <span className={`flex h-9 shrink-0 items-center justify-center rounded-xl px-2.5 text-sm font-bold tabular-nums ${open ? "bg-accent/10 text-accent" : "bg-ok/10 text-ok"}`}>
                  {by === "year" ? `大問${q.no}` : `${q.year}-${q.no}`}
                </span>
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="block text-sm font-bold">{q.topic}</span>
                  <span className="flex flex-wrap gap-1">
                    {itemsIn(q, scope).map((x) => {
                      const s = sansuStatus(progress[x.id]);
                      const mark = s === "done" ? "〇" : s === "review" ? (progress[x.id].grade === "unsure" ? "△" : "×") : "";
                      return (
                        <span key={x.id} className={`rounded-md border px-1.5 py-0.5 text-xs ${CHIP[s]}`}>
                          {x.label}
                          {scope !== "A" && ` ${x.rank}`}
                          {mark && ` ${mark}`}
                        </span>
                      );
                    })}
                  </span>
                </span>
                <span aria-hidden="true" className="text-muted">
                  {open ? "›" : "✓"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** ダッシュボードに出す「〇〇の入試」。取るべき問題（A）がどれだけ消えたか */
export function PastCard({ school, state, progress, onOpen }: { school: SchoolId; state: PastState; progress: Progress; onOpen: () => void }) {
  if (state.status !== "ok") return null;
  const items = state.data.questions.flatMap((q) => q.items);
  return (
    <button type="button" onClick={onOpen} className="w-full space-y-2 rounded-2xl border border-line bg-surface px-4 py-3 text-left transition-colors hover:border-accent/60">
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-bold">{schoolOf(school).name}の入試</span>
        <span className="text-xs text-muted">まず A から ›</span>
      </span>
      {(["A", "B"] as const).map((r) => {
        const of = items.filter((x) => x.rank === r);
        const done = of.filter((x) => sansuStatus(progress[x.id]) === "done").length;
        return (
          <span key={r} className="flex items-center gap-3">
            <span className="w-24">
              <RankBadge rank={r} />
            </span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
              <span className="block h-full bg-ok" style={{ width: `${of.length ? (done / of.length) * 100 : 0}%` }} />
            </span>
            <span className="text-xs tabular-nums text-muted">
              {done}/{of.length}
            </span>
          </span>
        );
      })}
    </button>
  );
}
