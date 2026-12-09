"use client";

import { useEffect, useMemo, useState } from "react";
import { KIJUTSU, KIJUTSU_BY_ID, QUESTION_BY_ID } from "@/data";
import {
  KIJUTSU_TYPES,
  KIJUTSU_TYPE_NOTE,
  kijutsuGrade,
  pickKijutsu,
  recordKijutsu,
  retireKijutsu,
  useKijutsuProgress,
  type KijutsuMaterial,
  type KijutsuProgress,
  type KijutsuQuestion,
} from "@/lib/kijutsu";
import { isGraduated, isRetired, needsReview, notRetired } from "@/lib/progress";
import { CATEGORY_LABEL } from "@/lib/types";
import { BarButton, BottomBar, GradeMark, RetireButton, Section } from "./ui";

type Answer = { got: number; n: number };
type Run = { kind: "quiz"; ids: string[] } | { kind: "result"; ids: string[]; answers: Record<string, Answer> } | null;

/**
 * 社会・記述ドリル（要素チェック）。紙に書いてから、入れたい要素と答えの形に 〇× をつける。
 * 問題は content/kijutsu/questions.json（すべて自作）。onFocus … 解いているあいだはメニューをしまう
 */
export default function KijutsuPage({ onFocus }: { onFocus: (on: boolean) => void }) {
  const progress = useKijutsuProgress();
  const [run, setRun] = useState<Run>(null);
  const [runKey, setRunKey] = useState(0);
  useEffect(() => onFocus(run?.kind === "quiz"), [run, onFocus]);

  const show = (next: Run) => {
    setRun(next);
    window.scrollTo(0, 0);
  };
  const begin = (ids: string[]) => {
    if (!ids.length) return;
    setRunKey((k) => k + 1);
    show({ kind: "quiz", ids });
  };

  if (run?.kind === "quiz")
    return <Quiz key={runKey} ids={run.ids} onFinish={(answers) => show(Object.keys(answers).length ? { kind: "result", ids: run.ids, answers } : null)} />;
  if (run?.kind === "result") return <Result ids={run.ids} answers={run.answers} onRetry={begin} onBack={() => show(null)} />;
  return <Home progress={progress} onStart={begin} />;
}

// ───── 一覧 ─────

function Home({ progress, onStart }: { progress: KijutsuProgress; onStart: (ids: string[]) => void }) {
  const [type, setType] = useState<string>("all");
  const list = type === "all" ? KIJUTSU : KIJUTSU.filter((q) => q.type === type);
  const graduated = list.filter((q) => isGraduated(progress[q.id])).length;
  const review = list.filter((q) => needsReview(progress[q.id])).length;
  const pick = pickKijutsu(list, progress);
  return (
    <div className="space-y-7">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold sm:text-3xl">記述ドリル</h1>
        <p className="text-sm leading-relaxed text-muted">
          入試の記述問題の練習です。紙やノートに答えを書いてから、答えに入れたい「要素」と「答えの形」（文の終わり・字数・使う言葉）に、1つずつ 〇× をつけます。ぜんぶ〇なら〇、半分以上なら△です。
        </p>
      </header>

      <section className="space-y-2 rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed">
        <p className="font-bold">書くときのコツ</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>「なぜ」と聞かれたら「〜から。」「〜ため。」で終える</li>
          <li>資料があるときは「資料からわかること」と「知っていること」の両方を書く</li>
          <li>「2点」「〜という言葉を使って」「〜は除く」などの条件に線を引いてから書く</li>
          <li>「だれにとって」「何が」よくなる（困る）のかを、はっきり書く</li>
        </ul>
      </section>

      <Section title="型でしぼる">
        <div className="flex flex-wrap gap-2">
          {["all", ...KIJUTSU_TYPES].map((t) => {
            const n = t === "all" ? KIJUTSU.length : KIJUTSU.filter((q) => q.type === t).length;
            if (!n) return null;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={type === t}
                onClick={() => setType(t)}
                className={`min-h-10 rounded-xl border-2 px-3 text-sm font-bold ${type === t ? "border-accent bg-accent/10" : "border-line bg-surface hover:border-accent/60"}`}
              >
                {t === "all" ? "ぜんぶ" : t}
                <span className="ml-1 text-xs font-normal text-muted">{n}</span>
              </button>
            );
          })}
        </div>
        {type !== "all" && <p className="text-xs leading-relaxed text-muted">{KIJUTSU_TYPE_NOTE[type]}</p>}
      </Section>

      <div className="space-y-1">
        <BarButton disabled={!pick.length} onClick={() => onStart(pick)}>
          {pick.length ? `おすすめの${pick.length}問を解く` : "ぜんぶ卒業しました"}
        </BarButton>
        <p className="text-center text-xs text-muted">
          {list.length}問　卒業 {graduated}
          {review > 0 && <span className="text-ng">・復習 {review}</span>}
        </p>
      </div>

      {(["history", "geography", "civics", "current"] as const).map((f) => {
        const qs = list.filter((q) => q.field === f);
        if (!qs.length) return null;
        return (
          <Section key={f} title={`${CATEGORY_LABEL[f]}（${qs.length}問）`}>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
              {qs.map((q) => {
                const r = progress[q.id];
                return (
                  <li key={q.id}>
                    <button
                      type="button"
                      onClick={() => onStart([q.id])}
                      className={`flex w-full items-start gap-2 px-3 py-2.5 text-left text-sm hover:bg-surface-2 ${isRetired(r) ? "text-muted" : ""}`}
                    >
                      <span className="w-4 shrink-0">{r && r.ok + r.unsure + r.ng > 0 && <GradeMark grade={r.grade} />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2">{q.ask}</span>
                        <span className="mt-0.5 block text-xs text-muted">
                          {q.unit}・{q.type}
                          {isRetired(r) && "・もう出さない"}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Section>
        );
      })}
      {list.some((q) => isRetired(progress[q.id])) && (
        <p className="text-xs text-muted">「もう出さない」にした問題も、押せば解けます。答え合わせのあとのボタンでもどせます。</p>
      )}
      {!list.some((q) => notRetired(progress[q.id])) && list.length > 0 && <p className="text-xs text-muted">この型の問題はぜんぶ「もう出さない」にしてあります。</p>}
    </div>
  );
}

// ───── 解く ─────

function Quiz({ ids, onFinish }: { ids: string[]; onFinish: (answers: Record<string, Answer>) => void }) {
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const q = KIJUTSU_BY_ID.get(ids[at])!;
  const next = (a: Answer) => {
    const all = { ...answers, [q.id]: a };
    setAnswers(all);
    if (at + 1 >= ids.length) onFinish(all);
    else {
      setAt(at + 1);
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
          {at + 1} / {ids.length}
        </span>
      </div>
      <Question key={q.id} q={q} onNext={next} />
    </div>
  );
}

function Material({ m }: { m: KijutsuMaterial }) {
  return (
    <figure className="space-y-2 rounded-2xl border border-line bg-surface p-3 text-sm leading-relaxed">
      {m.title && <figcaption className="font-bold">{m.title}</figcaption>}
      {m.text && <p className="whitespace-pre-line">{m.text}</p>}
      {m.items && (
        <ul className="list-disc space-y-1 pl-5">
          {m.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
      )}
      {m.table && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                {m.table[0].map((h, i) => (
                  <th key={i} className="border border-line bg-surface-2 px-2 py-1 text-left font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {m.table.slice(1).map((row, i) => (
                <tr key={i}>
                  {row.map((c, j) => (
                    <td key={j} className={`border border-line px-2 py-1 ${j > 0 ? "tabular-nums" : ""}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {m.bars && <Bars b={m.bars} />}
      {m.note && <p className="text-xs text-muted">{m.note}</p>}
    </figure>
  );
}

const BAR_COLORS = ["bg-accent", "bg-sky-500", "bg-emerald-500"];

/** 棒グラフ（横向き）。行ごとに系列の数だけ棒を並べる */
function Bars({ b }: { b: NonNullable<KijutsuMaterial["bars"]> }) {
  const max = b.max ?? Math.max(...b.rows.flatMap((r) => r.slice(1) as number[]));
  const series = b.series ?? [""];
  return (
    <div className="space-y-2">
      {b.series && (
        <div className="flex flex-wrap gap-3 text-xs">
          {b.series.map((s, i) => (
            <span key={s} className="flex items-center gap-1">
              <span className={`inline-block h-3 w-3 rounded-sm ${BAR_COLORS[i % BAR_COLORS.length]}`} />
              {s}
            </span>
          ))}
        </div>
      )}
      <div className="space-y-1.5">
        {b.rows.map(([label, ...vals]) => (
          <div key={label} className="flex items-center gap-2">
            <span className="w-24 shrink-0 text-xs leading-tight">{label}</span>
            <div className="min-w-0 flex-1 space-y-0.5">
              {series.map((_, i) => {
                const v = vals[i] as number;
                return (
                  <div key={i} className="flex items-center gap-1.5">
                    <div className={`h-3 rounded-sm ${BAR_COLORS[i % BAR_COLORS.length]}`} style={{ width: `${Math.max(0.5, (v / max) * 85)}%` }} />
                    <span className="shrink-0 text-xs tabular-nums">
                      {v.toLocaleString()}
                      {b.unit}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type Step = "write" | "check" | "done";

function Question({ q, onNext }: { q: KijutsuQuestion; onNext: (a: Answer) => void }) {
  const record = useKijutsuProgress()[q.id];
  const [step, setStep] = useState<Step>("write");
  // 要素のあとに「答えの形」のチェックを1つ足す
  const checks = useMemo(() => [...q.elements, { role: "答えの形", text: q.form }], [q]);
  const [marks, setMarks] = useState<(boolean | null)[]>(() => checks.map(() => null));
  const n = checks.length;
  const got = marks.filter((m) => m === true).length;
  const grade = kijutsuGrade(got, n);
  const related = q.related.map((id) => QUESTION_BY_ID.get(id)).filter((x) => x !== undefined);

  const mark = (i: number, on: boolean) => {
    if (step !== "check") return;
    setMarks(marks.map((m, j) => (j === i ? on : m)));
  };
  const score = () => {
    recordKijutsu(q.id, got, n);
    setStep("done");
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-muted">
          <span>{CATEGORY_LABEL[q.field]}</span>
          <span>{q.unit}</span>
          <span className="rounded-md bg-accent/10 px-1.5 py-0.5 text-accent">{q.type}</span>
          <span className="ml-auto">{step === "done" && <RetireButton on={isRetired(record)} onClick={() => retireKijutsu(q.id, !isRetired(record))} />}</span>
        </div>
        {q.material && <Material m={q.material} />}
        <p className="text-base leading-relaxed">{q.ask}</p>
        {q.conditions.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {q.conditions.map((c) => (
              <span key={c} className="rounded-lg border border-accent/40 bg-accent/5 px-2 py-0.5 text-xs font-bold text-accent">
                条件：{c}
              </span>
            ))}
          </div>
        )}
      </div>

      {step === "write" && (
        <>
          <section className="space-y-1 rounded-2xl border-2 border-dashed border-accent/40 p-4 text-sm leading-relaxed">
            <p className="font-bold">① 紙やノートに答えを書こう</p>
            <p>何を聞かれているか（理由？ちがい？しくみ？）と、文の終わりを決めてから書こう。</p>
            <p className="text-muted">答え合わせでは、入れたい要素と答えの形を1つずつチェックするよ（いくつあるかは書いたあとに見よう）。</p>
          </section>
          <BottomBar>
            <BarButton onClick={() => setStep("check")}>書けた → 答え合わせ</BarButton>
          </BottomBar>
        </>
      )}

      {step !== "write" && (
        <section className="space-y-2">
          <p className={`text-sm font-bold ${step === "check" ? "" : "text-muted"}`}>② 自分の答えをチェックしよう（要素は入っている？ 形は合っている？）</p>
          <ul className="space-y-2">
            {checks.map((e, i) => {
              const m = marks[i];
              const tone = m === true ? "border-ok bg-ok/8" : m === false ? "border-ng bg-ng/8" : "border-line bg-surface";
              return (
                <li key={i} className={`space-y-2 rounded-2xl border-2 p-3 ${tone}`}>
                  <div className="flex items-start gap-2">
                    <span className={`shrink-0 rounded-lg px-2 py-0.5 text-xs font-bold ${i === checks.length - 1 ? "bg-accent/15 text-accent" : "bg-surface-2 text-muted"}`}>
                      {e.role}
                    </span>
                    <span className="min-w-0 flex-1 text-base leading-relaxed">{e.text}</span>
                  </div>
                  {step === "check" ? (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-pressed={m === true}
                        onClick={() => mark(i, true)}
                        className={`min-h-11 rounded-xl border-2 font-bold ${m === true ? "border-ok bg-ok text-white" : "border-ok/50 text-ok hover:bg-ok/10"}`}
                      >
                        〇 入っている
                      </button>
                      <button
                        type="button"
                        aria-pressed={m === false}
                        onClick={() => mark(i, false)}
                        className={`min-h-11 rounded-xl border-2 font-bold ${m === false ? "border-ng bg-ng text-white" : "border-ng/50 text-ng hover:bg-ng/10"}`}
                      >
                        × ない
                      </button>
                    </div>
                  ) : (
                    <p className={`text-sm font-bold ${m ? "text-ok" : "text-ng"}`}>{m ? "〇 入っていた" : "× 入っていなかった"}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {step === "check" && (
        <BottomBar>
          <BarButton disabled={marks.some((m) => m === null)} onClick={score}>
            {marks.some((m) => m === null) ? "ぜんぶに 〇 か × をつけよう" : "採点する"}
          </BarButton>
        </BottomBar>
      )}

      {step === "done" && (
        <>
          <section className="space-y-3 rounded-2xl border border-line bg-surface-2 p-4">
            <div className="flex items-center gap-2 text-lg">
              <GradeMark grade={grade} />
              <span className="text-sm font-bold">
                チェック {got}/{n}
              </span>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-muted">解答の例</p>
              <p className="rounded-xl bg-surface p-3 text-base leading-relaxed">{q.example}</p>
            </div>
            <p className="text-base leading-relaxed">{q.note}</p>
            {related.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-bold text-muted">つながる問題</p>
                <ul className="space-y-1 text-sm">
                  {related.map((r) => (
                    <li key={r.id} className="rounded-xl bg-surface px-3 py-2">
                      {r.question}
                      <span className="ml-2 font-bold">→ {r.answer}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
          <BottomBar>
            <BarButton onClick={() => onNext({ got, n })}>次へ</BarButton>
          </BottomBar>
        </>
      )}
    </div>
  );
}

// ───── けっか ─────

function Result({ ids, answers, onRetry, onBack }: { ids: string[]; answers: Record<string, Answer>; onRetry: (ids: string[]) => void; onBack: () => void }) {
  const done = ids.filter((id) => answers[id]);
  const wrong = done.filter((id) => answers[id].got < answers[id].n);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">けっか</h1>
      <p className="text-xs text-muted">〇＝要素と答えの形がぜんぶ〇　△＝半分以上　×＝半分より少ない</p>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {done.map((id) => {
          const q = KIJUTSU_BY_ID.get(id)!;
          const a = answers[id];
          return (
            <li key={id} className="flex items-center gap-3 px-3 py-2 text-sm">
              <GradeMark grade={kijutsuGrade(a.got, a.n)} />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted">
                  {q.unit}・{q.type}
                </span>
                <span className="block truncate">{q.ask}</span>
              </span>
              <span className="shrink-0 text-xs tabular-nums text-muted">
                {a.got}/{a.n}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="grid gap-2 sm:grid-cols-2">
        {wrong.length > 0 && (
          <button type="button" onClick={() => onRetry(wrong)} className="min-h-12 rounded-2xl bg-accent px-4 font-bold text-accent-ink hover:opacity-90">
            足りなかった{wrong.length}問をもう一度
          </button>
        )}
        <button type="button" onClick={onBack} className="min-h-12 rounded-2xl border border-line bg-surface px-4 font-bold hover:bg-surface-2">
          一覧へもどる
        </button>
      </div>
    </div>
  );
}
