"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { favKey, toggleKokugoFavorite, useKokugoFavorites } from "@/lib/kokugo/marks";
import { kokugoSettingStore, recordKokugo, retireKokugo, useKokugoProgress } from "@/lib/kokugo/progress";
import { isRetired } from "@/lib/progress";
import { RULES, RULE_BY_ID, type RuleId } from "@/lib/kokugo/rules";
import { KANSUJI, kanjiNum, type KokugoItem, type KokugoPart, type KokugoQuestion } from "@/lib/kokugo/types";
import type { Grade } from "@/lib/types";
import { BarButton, BottomBar, FavoriteButton, GradeMark, RetireButton } from "../ui";

/** 1問の答え（結果の画面で使う） */
export type KokugoAnswer = { grade: Grade; pick: string; tapHit: boolean | null; kata: RuleId };

/**
 * 国語：過去問の選択肢を「正解」と「わな」の2つだけ出して解く。
 * 1. どちらが正解かを選ぶ → 2. わなのダメな部分をタップ（設定でとばせる）→ 3. 決め手になった型を選ぶ → 解説
 */
export default function KokugoQuiz({ items, onFinish }: { items: KokugoItem[]; onFinish: (answers: Record<string, KokugoAnswer>) => void }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, KokugoAnswer>>({});
  const item = items[index];

  const next = (a: KokugoAnswer) => {
    const all = { ...answers, [item.question.id]: a };
    setAnswers(all);
    if (index + 1 >= items.length) onFinish(all);
    else {
      setIndex(index + 1);
      window.scrollTo(0, 0);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 text-sm">
        <button type="button" onClick={() => onFinish(answers)} className="min-h-11 rounded-xl px-2 font-semibold text-muted hover:text-ink">
          ✕ 終了
        </button>
        <span className="font-bold tabular-nums text-muted">
          {index + 1} / {items.length}
        </span>
      </div>
      <Question key={item.question.id} item={item} onNext={next} />
    </div>
  );
}

type Step = "pick" | "tap" | "kata" | "done";

function Question({ item, onNext }: { item: KokugoItem; onNext: (a: KokugoAnswer) => void }) {
  const { test, part, question: q } = item;
  const setting = kokugoSettingStore.use();
  const favorites = useKokugoFavorites();
  const record = useKokugoProgress()[item.question.id];
  const chunks = useMemo(() => chunksOf(q), [q]);
  const useTap = setting.tap && chunks.length >= 2;

  const [step, setStep] = useState<Step>("pick");
  const [pick, setPick] = useState<string | null>(null);
  const [tapped, setTapped] = useState<number | null>(null);
  const [tapGaveUp, setTapGaveUp] = useState(false);
  const [kata, setKata] = useState<RuleId | null>(null);
  const [showText, setShowText] = useState(false);

  const pickOk = pick === q.answer;
  const tapHit = !useTap ? null : tapped !== null && chunks[tapped].bad;
  const kataOk = kata !== null && q.types.includes(kata);
  const grade: Grade = !pickOk ? "ng" : kataOk && tapHit !== false ? "ok" : "unsure";

  const choose = (label: string) => {
    if (step !== "pick") return;
    setPick(label);
    setStep(useTap ? "tap" : "kata");
  };
  const tap = (i: number | null) => {
    if (step !== "tap") return;
    if (i === null) setTapGaveUp(true);
    else setTapped(i);
    setStep("kata");
  };
  const chooseKata = (id: RuleId) => {
    if (step !== "kata") return;
    setKata(id);
    setStep("done");
    const ok = q.types.includes(id);
    const hit = !useTap ? null : tapped !== null && chunks[tapped].bad;
    recordKokugo(q.id, pick !== q.answer ? "ng" : ok && hit !== false ? "ok" : "unsure", ok);
  };

  // Enter で次へ
  useEffect(() => {
    if (step !== "done") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") onNext({ grade, pick: pick!, tapHit, kata: kata! });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, grade, pick, tapHit, kata, onNext]);

  const trap = q.options.find((o) => o.label === q.trap)!;

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-muted">
          <span>{test.label}</span>
          <span>
            大問{KANSUJI[part.no]}
            {part.kind && `（${part.kind}）`}
          </span>
          <span>問{kanjiNum(q.q)}</span>
          <span className="ml-auto flex items-center gap-1">
            {step === "done" && <RetireButton on={isRetired(record)} onClick={() => retireKokugo(q.id, !isRetired(record))} />}
            <FavoriteButton on={favorites.includes(favKey("meu", q.id))} onClick={() => toggleKokugoFavorite("meu", q.id)} />
          </span>
        </div>
        <p className="text-base leading-relaxed">{q.ask}</p>
      </div>

      <Excerpt part={part} q={q} onOpen={() => setShowText(true)} />

      {/* 1. 正解を選ぶ */}
      <section className="space-y-2">
        <StepTitle n={1} active={step === "pick"}>
          正しいのはどっち？
        </StepTitle>
        {q.options.map((o) => {
          const isPick = pick === o.label;
          const isAns = o.label === q.answer;
          const after = step !== "pick";
          const style = !after
            ? "border-line bg-surface hover:border-accent/60"
            : isAns
              ? "border-ok bg-ok/8"
              : isPick
                ? "border-ng bg-ng/8"
                : "border-line bg-surface";
          return (
            <button
              key={o.label}
              type="button"
              disabled={after}
              onClick={() => choose(o.label)}
              className={`flex w-full gap-3 rounded-2xl border-2 p-3 text-left text-base leading-relaxed transition-colors ${style}`}
            >
              <span className="shrink-0 font-bold">{o.label}</span>
              <span className="min-w-0 flex-1">
                {after && !isAns && step !== "tap" ? <Marked text={o.text} bad={q.bad} /> : o.text}
              </span>
              {after && (
                <span className="shrink-0 text-sm font-bold">
                  {isAns ? <span className="text-ok">正解</span> : <span className="text-ng">わな</span>}
                </span>
              )}
            </button>
          );
        })}
        {step !== "pick" && (
          <p className={`text-sm font-bold ${pickOk ? "text-ok" : "text-ng"}`}>
            {pickOk ? "〇 正解！" : `× 正解は ${q.answer}。${q.trap} がわなだった`}
          </p>
        )}
      </section>

      {/* 2. わなのダメな部分 */}
      {useTap && step !== "pick" && (
        <section className="space-y-2">
          <StepTitle n={2} active={step === "tap"}>
            わな（{q.trap}）のおかしいところはどこ？
          </StepTitle>
          <div className="rounded-2xl border border-line bg-surface p-3 text-base leading-loose">
            {chunks.map((c, i) => {
              const after = step !== "tap";
              const style = !after
                ? "border-dashed border-accent/50 hover:bg-accent/10"
                : c.bad
                  ? "border-ng bg-ng/10 text-ng"
                  : i === tapped
                    ? "border-line bg-surface-2"
                    : "border-transparent";
              return (
                <button
                  key={i}
                  type="button"
                  disabled={after}
                  onClick={() => tap(i)}
                  className={`mx-0.5 my-0.5 inline rounded-lg border-2 px-1 text-left ${style}`}
                >
                  {c.text}
                </button>
              );
            })}
          </div>
          {step === "tap" ? (
            <button type="button" onClick={() => tap(null)} className="min-h-11 rounded-xl px-3 text-sm font-semibold text-muted hover:text-ink">
              わからない
            </button>
          ) : (
            <p className={`text-sm font-bold ${tapHit ? "text-ok" : "text-ng"}`}>
              {tapHit ? "〇 そこ！" : tapGaveUp ? "赤いところがおかしいところ" : "× 赤いところがおかしいところ"}
            </p>
          )}
        </section>
      )}

      {/* 3. 型 */}
      {(step === "kata" || step === "done") && (
        <section className="space-y-2">
          <StepTitle n={useTap ? 3 : 2} active={step === "kata"}>
            決め手はどの型？
          </StepTitle>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {RULES.map((r) => {
              const after = step === "done";
              const isAns = q.types.includes(r.id);
              const style = !after
                ? "border-line bg-surface hover:border-accent/60"
                : isAns
                  ? "border-ok bg-ok/8"
                  : r.id === kata
                    ? "border-ng bg-ng/8"
                    : "border-line bg-surface opacity-50";
              return (
                <button
                  key={r.id}
                  type="button"
                  disabled={after}
                  onClick={() => chooseKata(r.id)}
                  className={`flex min-h-12 items-start gap-2 rounded-xl border-2 px-3 py-2 text-left transition-colors ${style}`}
                >
                  <span className="shrink-0 font-bold text-accent">{r.no}</span>
                  <span className="min-w-0">
                    <span className="block font-bold">{r.name}</span>
                    <span className="block text-xs text-muted">{r.check}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {step === "done" && (
        <section className="space-y-2 rounded-2xl border border-line bg-surface-2 p-4">
          <div className="flex items-center gap-2 text-lg">
            <GradeMark grade={grade} />
            <span className="text-sm font-bold">
              型：{q.types.map((t) => `${RULE_BY_ID.get(t)!.no}${RULE_BY_ID.get(t)!.name}`).join("・")}
              {kataOk ? "（当たり）" : ""}
            </span>
          </div>
          <p className="text-base leading-relaxed">{q.note}</p>
          {q.check && <p className="text-sm text-muted">{q.check}</p>}
          <p className="text-sm text-muted">
            わな（{trap.label}）のおかしいところ：{q.bad.map((b) => `「${b}」`).join("")}
          </p>
        </section>
      )}

      {step === "done" && (
        <BottomBar>
          <BarButton onClick={() => onNext({ grade, pick: pick!, tapHit, kata: kata! })}>次へ</BarButton>
        </BottomBar>
      )}

      {showText && <FullText part={part} q={q} onClose={() => setShowText(false)} />}
    </div>
  );
}

export function StepTitle({ n, active, children }: { n: number; active: boolean; children: ReactNode }) {
  return (
    <h3 className={`flex items-center gap-2 text-sm font-bold ${active ? "text-accent" : "text-muted"}`}>
      <span
        className={`flex size-6 items-center justify-center rounded-full text-xs ${active ? "bg-accent text-accent-ink" : "bg-surface-2"}`}
      >
        {n}
      </span>
      {children}
    </h3>
  );
}

/** わなの文を「、」「。」で区切る。ダメな部分と重なるかたまりに bad をつける */
function chunksOf(q: KokugoQuestion) {
  const text = q.options.find((o) => o.label === q.trap)!.text;
  const ranges = q.bad.map((b) => {
    const s = text.indexOf(b);
    return [s, s + b.length] as const;
  });
  const out: { text: string; bad: boolean }[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if ("、。".includes(text[i]) || i === text.length - 1) {
      const end = i + 1;
      out.push({ text: text.slice(start, end), bad: ranges.some(([s, e]) => s >= 0 && s < end && e > start) });
      start = end;
    }
  }
  return out;
}

/** わなの文で、ダメな部分に赤い線を引く */
function Marked({ text, bad }: { text: string; bad: string[] }) {
  const marks: [number, number][] = bad
    .map((b) => [text.indexOf(b), text.indexOf(b) + b.length] as [number, number])
    .filter(([s]) => s >= 0)
    .sort((a, b) => a[0] - b[0]);
  const out: ReactNode[] = [];
  let at = 0;
  marks.forEach(([s, e], i) => {
    if (s < at) return;
    out.push(text.slice(at, s));
    out.push(
      <span key={i} className="text-ng underline decoration-2 underline-offset-4">
        {text.slice(s, e)}
      </span>,
    );
    at = e;
  });
  out.push(text.slice(at));
  return <>{out}</>;
}

/** 傍線部に線を引いた本文（from〜to の範囲） */
function WithLine({ text, span, from = 0, to = text.length, lineRef }: { text: string; span: [number, number] | null; from?: number; to?: number; lineRef?: React.Ref<HTMLSpanElement> }) {
  if (!span || span[1] <= from || span[0] >= to) return <>{text.slice(from, to)}</>;
  const s = Math.max(span[0], from);
  const e = Math.min(span[1], to);
  return (
    <>
      {text.slice(from, s)}
      <span ref={lineRef} className="bg-accent/10 underline decoration-accent decoration-2 underline-offset-4">
        {text.slice(s, e)}
      </span>
      {text.slice(e, to)}
    </>
  );
}

/** 傍線部のまわりだけを出す。前は段落の頭から（長ければ文の頭から）、後ろは文の終わりまで */
export function Excerpt({ part, q, onOpen }: { part: KokugoPart; q: Pick<KokugoQuestion, "span" | "line">; onOpen: () => void }) {
  const { text } = part;
  const span = q.span;
  let body: ReactNode = null;
  if (span) {
    const BEFORE = 140;
    const AFTER = 80;
    // 会話の多い物語では1行が短いので、段落をまたいで前後を出す。切れ目は段落の頭（なければ文の頭）にそろえる
    let from = Math.max(0, span[0] - BEFORE);
    if (from > 0) {
      const para = text.indexOf("\n", from);
      const sent = text.indexOf("。", from);
      if (para >= 0 && para < span[0]) from = para + 1;
      else if (sent >= 0 && sent < span[0]) from = sent + 1;
    }
    let to = Math.min(text.length, span[1] + AFTER);
    if (to < text.length) {
      const para = text.lastIndexOf("\n", to);
      const sent = text.lastIndexOf("。", to);
      if (para > span[1]) to = para;
      else if (sent >= span[1]) to = sent + 1;
    }
    body = (
      <p className="whitespace-pre-wrap text-base leading-loose">
        {from > 0 && <span className="text-muted">…</span>}
        <WithLine text={text} span={span} from={from} to={to} />
        {to < text.length && <span className="text-muted">…</span>}
      </p>
    );
  }
  return (
    <div className="space-y-2 rounded-2xl border border-line bg-surface p-3">
      {body ?? <p className="text-sm text-muted">傍線部：{q.line || "（本文で確かめよう）"}</p>}
      <button type="button" onClick={onOpen} className="min-h-10 rounded-xl bg-accent/10 px-3 text-sm font-bold text-accent hover:bg-accent/20">
        本文を見る
      </button>
    </div>
  );
}

/** 本文ぜんぶ。開いたら傍線部までスクロールする */
export function FullText({ part, q, onClose }: { part: KokugoPart; q: Pick<KokugoQuestion, "span">; onClose: () => void }) {
  const lineRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    lineRef.current?.scrollIntoView({ block: "center" });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2">
        <span className="flex-1 text-sm font-bold">
          大問{KANSUJI[part.no]}
          {part.kind && `（${part.kind}）`}の本文
        </span>
        <button type="button" onClick={onClose} className="min-h-11 rounded-xl bg-accent px-4 text-sm font-bold text-accent-ink">
          とじる
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-5 sm:px-6">
          {part.lead && <p className="rounded-xl bg-surface-2 p-3 text-sm leading-relaxed text-muted">{part.lead}</p>}
          <p className="whitespace-pre-wrap text-base leading-loose">
            <WithLine text={part.text} span={q.span} lineRef={lineRef} />
          </p>
        </div>
      </div>
    </div>
  );
}
