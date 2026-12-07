"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  LINEAGE,
  LINEAGE_MODES,
  setLineageNg,
  useLineageProgress,
  type LineageGroup,
  type LineageMode,
  type LineageNode,
} from "@/lib/kokugo/bungaku";
import { createLocalStore } from "@/lib/localStore";
import { Chip, Section } from "../ui";

// 前に選んだかくし方（この端末で覚える）
const modeStore = createLocalStore<LineageMode>("kokugo-lineage-mode", "name");

type Ctx = { field: LineageMode; onlyNg: boolean; revealed: Set<string>; ng: Set<string>; tap: (key: string) => void };
const LineageCtx = createContext<Ctx>({ field: "name", onlyNg: false, revealed: new Set(), ng: new Set(), tap: () => {} });

/** かくせる文字。赤い紙をタップでめくる → もう一度で ×（もう一度で × を消す） */
function Hide({ k, field, className = "", children }: { k: string; field: LineageMode; className?: string; children: ReactNode }) {
  const { field: hiding, onlyNg, revealed, ng, tap } = useContext(LineageCtx);
  const isNg = ng.has(k);
  if (field !== hiding || (onlyNg && !isNg)) return <span className={className}>{children}</span>;
  const open = revealed.has(k);
  return (
    <button
      type="button"
      onClick={() => tap(k)}
      aria-label={open ? `${typeof children === "string" ? children : ""}${isNg ? "（×）" : ""}` : "かくれている所（タップでめくる）"}
      className={`relative rounded-md text-left transition-colors ${className} ${
        open ? (isNg ? "!bg-ng/15 !text-ng ring-2 ring-ng" : "ring-1 ring-accent/30") : "min-w-[5em] !border-ng !bg-ng/85 !text-transparent hover:!bg-ng"
      }`}
    >
      {children}
      {isNg && (
        <span className={`absolute -top-2 -right-2 flex size-4 items-center justify-center rounded-full text-[10px] font-bold ${open ? "bg-ng text-white" : "bg-white text-ng"}`}>
          ×
        </span>
      )}
    </button>
  );
}

const keysOf = (g: LineageGroup, field: LineageMode) => {
  const out: string[] = [];
  const walk = (n: LineageNode) => {
    if (field === "name" || n.desc) out.push(`${n.name}${field === "desc" ? ".desc" : ""}`);
    n.children?.forEach(walk);
  };
  g.roots.forEach(walk);
  return out;
};

/** 1人の箱。下に弟子などを線でつないで並べる */
function Person({ n }: { n: LineageNode }) {
  return (
    <div className="space-y-2">
      <div className="inline-flex max-w-full flex-col items-start gap-1 rounded-xl border-2 border-accent/40 bg-surface px-3 py-2">
        <span className="flex flex-wrap items-baseline gap-x-1">
          <Hide k={n.name} field="name" className="inline-block px-1 text-lg font-bold">
            {n.name}
          </Hide>
          <span className="text-xs tabular-nums text-muted">{n.years}</span>
        </span>
        {n.desc && (
          <Hide k={`${n.name}.desc`} field="desc" className="inline-block px-1 text-sm leading-snug text-muted">
            {n.desc}
          </Hide>
        )}
      </div>
      {n.children && n.children.length > 0 && (
        <ul className="ml-5 space-y-3 pl-5">
          {n.children.map((c, i) => (
            <li key={c.name} className="relative">
              {/*
                ┣ ┗ の線。縦の線は上の人の箱から、最後の弟子のところで止める（下の別の人とつながって見えないように）。
                上は li どうしのすき間（space-y-3）・上の箱とのすき間（space-y-2）までのばす
              */}
              <span
                aria-hidden="true"
                className="absolute -left-5 border-l-2 border-accent/40"
                style={{
                  top: i === 0 ? "-0.5rem" : "-0.75rem",
                  ...(i === n.children!.length - 1 ? { height: i === 0 ? "3.25rem" : "3.5rem" } : { bottom: 0 }),
                }}
              />
              <span aria-hidden="true" className="absolute top-11 -left-5 w-5 border-t-2 border-accent/40" />
              {c.rel && <span className="mb-1 inline-block rounded-full bg-accent/12 px-2 py-0.5 text-xs font-bold text-accent">{c.rel}</span>}
              <Person n={c} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Group({ g, field, onlyNg }: { g: LineageGroup; field: LineageMode; onlyNg: boolean }) {
  const progress = useLineageProgress();
  const ng = new Set(progress[`${g.id}@${field}`]?.ng ?? []);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const keys = keysOf(g, field).filter((k) => !onlyNg || ng.has(k));
  const tap = (k: string) => {
    if (!revealed.has(k)) setRevealed(new Set(revealed).add(k));
    else setLineageNg(g.id, field, k, !ng.has(k));
  };
  const allOpen = keys.every((k) => revealed.has(k));
  return (
    <Section title={g.title}>
      <div className="space-y-3 rounded-2xl border border-line bg-surface-2/50 p-4">
        {g.note && <p className="text-sm leading-relaxed text-muted">{g.note}</p>}
        <LineageCtx.Provider value={{ field, onlyNg, revealed, ng, tap }}>
          <div className="space-y-8 overflow-x-auto">
            {g.roots.map((r) => (
              <Person key={r.name} n={r} />
            ))}
          </div>
        </LineageCtx.Provider>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRevealed(allOpen ? new Set() : new Set(keys))}
            disabled={keys.length === 0}
            className="min-h-10 rounded-xl border border-line bg-surface px-3 text-sm font-semibold hover:border-accent/60 disabled:opacity-40"
          >
            {allOpen ? "かくし直す" : "全部めくる"}
          </button>
          {ng.size > 0 && <span className="text-xs font-bold text-ng">× {ng.size}</span>}
        </div>
      </div>
    </Section>
  );
}

/**
 * 国語・文学史の師弟関係の図。社会の「データ」と同じく、名前（または作品・説明）を赤い紙でかくし、タップでめくる。
 * めくったあともう一度タップすると × がつき、「×だけかくす」で復習できる。
 */
export default function LineageView() {
  const field = modeStore.use();
  const [onlyNg, setOnlyNg] = useState(false);
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">師弟関係の図</h1>
        <p className="text-sm leading-relaxed text-muted">
          だれがだれの弟子か、図で覚えよう。赤い所を思い出してからタップしてめくる。まちがえた所はもう一度タップして × をつけておくと、「×だけかくす」で復習できる。
        </p>
      </header>
      <div className="flex flex-wrap gap-2">
        {LINEAGE_MODES.map((m) => (
          <Chip key={m.id} selected={field === m.id} onClick={() => modeStore.set(m.id)}>
            {m.label}
          </Chip>
        ))}
        <Chip selected={onlyNg} onClick={() => setOnlyNg(!onlyNg)}>
          ×だけかくす
        </Chip>
      </div>
      {LINEAGE.map((g) => (
        <Group key={`${g.id}-${field}-${onlyNg}`} g={g} field={field} onlyNg={onlyNg} />
      ))}
    </div>
  );
}
