"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { loadKijutsu } from "@/lib/kokugo/data";
import { kijutsuGrade, pickKijutsu, recordKijutsu, retireKijutsu, useKijutsuProgress, type KijutsuProgress } from "@/lib/kokugo/kijutsu";
import { favKey, toggleKokugoFavorite, useKokugoFavorites } from "@/lib/kokugo/marks";
import { KANSUJI, kanjiNum, type KijutsuItem, type KokugoIndex } from "@/lib/kokugo/types";
import { isGraduated, isRetired, needsReview, notRetired } from "@/lib/progress";
import { BarButton, BottomBar, FavoriteButton, GradeMark, RetireButton, Section } from "../ui";
import { Excerpt, FullText, StepTitle } from "./KokugoQuiz";

type Answer = { got: number; n: number };
type Run = { kind: "quiz"; items: KijutsuItem[] } | { kind: "result"; items: KijutsuItem[]; answers: Record<string, Answer> } | null;

/**
 * 国語・記述ドリル（要素チェック）。入試の記述問題を紙に書き、答えに入れたい「要素」が入っているかを自分でチェックする。
 * 要素・解答例・解説は自作（private/kokugo/<学校>/<年>-<回>.json の kijutsu）。本文は迷う2択と同じ /api/kokugo/*.json から読む。
 * start … 開いてすぐ解く問題 id（ダッシュボード・☆の一覧から）
 */
export default function KijutsuSection({ index, start, onFocus }: { index: KokugoIndex | null; start?: string[]; onFocus: (on: boolean) => void }) {
  const progress = useKijutsuProgress();
  const [run, setRun] = useState<Run>(null);
  const [runKey, setRunKey] = useState(0);
  const [loading, setLoading] = useState(false);
  useEffect(() => onFocus(run?.kind === "quiz"), [run, onFocus]);

  const show = (next: Run) => {
    setRun(next);
    window.scrollTo(0, 0);
  };
  const begin = async (ids: string[]) => {
    if (!index || !ids.length || loading) return;
    setLoading(true);
    try {
      const items = await loadKijutsu(index, ids);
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

  // ダッシュボード・☆の一覧から来たときは、すぐ始める
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !index || !start?.length) return;
    started.current = true;
    void begin(start);
    // begin は index が読めたときに1回だけ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, start]);

  if (run?.kind === "quiz")
    return <KijutsuQuiz key={runKey} items={run.items} onFinish={(answers) => show(Object.keys(answers).length ? { kind: "result", items: run.items, answers } : null)} />;
  if (run?.kind === "result") return <Result items={run.items} answers={run.answers} onRetry={begin} onBack={() => show(null)} />;
  if (!index) return <p className="text-muted">読みこみ中…</p>;
  return <Home index={index} progress={progress} loading={loading} onStart={begin} />;
}

// ───── 一覧 ─────

function Home({ index, progress, loading, onStart }: { index: KokugoIndex; progress: KijutsuProgress; loading: boolean; onStart: (ids: string[]) => void }) {
  const all = index.kijutsu ?? [];
  const graduated = all.filter((q) => isGraduated(progress[q.id])).length;
  const review = all.filter((q) => needsReview(progress[q.id])).length;
  const pick = pickKijutsu(index, progress);
  return (
    <div className="space-y-7">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">国語：記述（要素チェック）</h1>
        <p className="text-sm leading-relaxed text-muted">
          入試の記述問題を、紙やノートに書いてから答え合わせするよ。答えに入れたい「要素」と「答えの形」（文の終わり・条件）を、1つずつチェックしよう。
        </p>
      </header>

      <section className="space-y-2 rounded-2xl border border-line bg-surface p-4 text-sm leading-relaxed">
        <p className="font-bold">書くときのコツ</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>設問の「何を聞いているか」（理由？気持ち？どういうこと？）に合わせて、文の終わりを決める</li>
          <li>たとえ（比ゆ）は、本文の言葉に言いかえる</li>
          <li>「本文全体をふまえて」とあったら、前半と後半の両方から要素をさがす</li>
          <li>「〜の範囲から」「〜に続くように」などの条件を守る</li>
        </ul>
      </section>

      <div className="space-y-1">
        <BarButton disabled={!pick.length || loading} onClick={() => onStart(pick)}>
          {pick.length ? `おすすめの${pick.length}問を解く` : "ぜんぶ卒業しました"}
        </BarButton>
        <p className="text-center text-xs text-muted">
          {all.length}問　卒業 {graduated}
          {review > 0 && <span className="text-ng">・復習 {review}</span>}
        </p>
      </div>

      {index.schools.map((s) => {
        const tests = s.tests.filter((t) => all.some((q) => q.test === t.id));
        if (!tests.length) return null;
        return (
          <Section key={s.id} title={s.name}>
            <div className="space-y-3">
              {tests.map((t) => {
                const qs = all.filter((q) => q.test === t.id);
                return (
                  <div key={t.id} className="space-y-1 rounded-2xl border border-line bg-surface p-3">
                    <div className="flex items-center gap-2">
                      <span className="flex-1 font-bold">{t.label}</span>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => onStart(qs.filter((q) => notRetired(progress[q.id])).map((q) => q.id))}
                        className="min-h-10 rounded-xl bg-accent/10 px-3 text-sm font-bold text-accent hover:bg-accent/20"
                      >
                        {qs.length}問を解く
                      </button>
                    </div>
                    <ul className="flex flex-wrap gap-1.5">
                      {qs.map((q) => {
                        const r = progress[q.id];
                        return (
                          <li key={q.id}>
                            <button
                              type="button"
                              disabled={loading}
                              onClick={() => onStart([q.id])}
                              className={`flex min-h-10 items-center gap-1 rounded-xl border px-2.5 text-sm hover:border-accent/60 ${isRetired(r) ? "border-line text-muted" : "border-line"}`}
                            >
                              {r && r.ok + r.unsure + r.ng > 0 && <GradeMark grade={r.grade} />}
                              大問{KANSUJI[q.part]}・問{kanjiNum(q.q)}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </Section>
        );
      })}
    </div>
  );
}

// ───── 解く ─────

function KijutsuQuiz({ items, onFinish }: { items: KijutsuItem[]; onFinish: (answers: Record<string, Answer>) => void }) {
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const item = items[at];
  const next = (a: Answer) => {
    const all = { ...answers, [item.question.id]: a };
    setAnswers(all);
    if (at + 1 >= items.length) onFinish(all);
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
          {at + 1} / {items.length}
        </span>
      </div>
      <Question key={item.question.id} item={item} onNext={next} />
    </div>
  );
}

type Step = "write" | "check" | "done";

function Question({ item, onNext }: { item: KijutsuItem; onNext: (a: Answer) => void }) {
  const { test, part, question: q } = item;
  const favorites = useKokugoFavorites();
  const record = useKijutsuProgress()[q.id];
  const [step, setStep] = useState<Step>("write");
  // 要素のあとに「答えの形」のチェックを1つ足す
  const checks = useMemo(() => [...q.elements, { role: "答えの形", text: q.form }], [q]);
  const [marks, setMarks] = useState<(boolean | null)[]>(() => checks.map(() => null));
  const [showText, setShowText] = useState(false);
  const n = checks.length;
  const got = marks.filter((m) => m === true).length;
  const grade = kijutsuGrade(got, n);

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
          <span>{test.label}</span>
          <span>
            大問{KANSUJI[part.no]}
            {part.kind && `（${part.kind}）`}
          </span>
          <span>問{kanjiNum(q.q)}</span>
          <span className="ml-auto flex items-center gap-1">
            {step === "done" && <RetireButton on={isRetired(record)} onClick={() => retireKijutsu(q.id, !isRetired(record))} />}
            <FavoriteButton on={favorites.includes(favKey("kijutsu", q.id))} onClick={() => toggleKokugoFavorite("kijutsu", q.id)} />
          </span>
        </div>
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

      <Excerpt part={part} q={q} onOpen={() => setShowText(true)} />

      {step === "write" && (
        <>
          <section className="space-y-1 rounded-2xl border-2 border-dashed border-accent/40 p-4 text-sm leading-relaxed">
            <StepTitle n={1} active>
              紙やノートに答えを書こう
            </StepTitle>
            <p>解答らんの2〜3行（60〜100字くらい）が目安だよ。何を聞かれているか、文の終わりをどうするかを決めてから書こう。</p>
            <p className="text-muted">答え合わせでは、入れたい要素と答えの形を1つずつチェックするよ（いくつあるかは書いたあとに見よう）。</p>
          </section>
          <BottomBar>
            <BarButton onClick={() => setStep("check")}>書けた → 答え合わせ</BarButton>
          </BottomBar>
        </>
      )}

      {step !== "write" && (
        <section className="space-y-2">
          <StepTitle n={2} active={step === "check"}>
            自分の答えをチェックしよう（要素は入っている？ 形は合っている？）
          </StepTitle>
          <ul className="space-y-2">
            {checks.map((e, i) => {
              const m = marks[i];
              const tone = m === true ? "border-ok bg-ok/8" : m === false ? "border-ng bg-ng/8" : "border-line bg-surface";
              return (
                <li key={i} className={`space-y-2 rounded-2xl border-2 p-3 ${tone}`}>
                  <div className="flex items-start gap-2">
                    <span className={`shrink-0 rounded-lg px-2 py-0.5 text-xs font-bold ${i === checks.length - 1 ? "bg-accent/15 text-accent" : "bg-surface-2 text-muted"}`}>{e.role}</span>
                    <span className="min-w-0 flex-1 text-base leading-relaxed">{e.text}</span>
                  </div>
                  {"hint" in e && e.hint && <p className="text-xs leading-relaxed text-muted">本文：{e.hint}</p>}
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
            {marks.some((m) => m === null) ? "ぜんぶの要素に 〇 か × をつけよう" : "採点する"}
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
              <p className="text-xs font-bold text-muted">解答の例（この問題集で作った文）</p>
              <p className="rounded-xl bg-surface p-3 text-base leading-relaxed">{q.example}</p>
            </div>
            <p className="text-base leading-relaxed">{q.note}</p>
          </section>
          <BottomBar>
            <BarButton onClick={() => onNext({ got, n })}>次へ</BarButton>
          </BottomBar>
        </>
      )}

      {showText && <FullText part={part} q={q} onClose={() => setShowText(false)} />}
    </div>
  );
}

// ───── けっか ─────

function Result({
  items,
  answers,
  onRetry,
  onBack,
}: {
  items: KijutsuItem[];
  answers: Record<string, Answer>;
  onRetry: (ids: string[]) => void;
  onBack: () => void;
}) {
  const done = items.filter((it) => answers[it.question.id]);
  const wrong = done.filter((it) => answers[it.question.id].got < answers[it.question.id].n).map((it) => it.question.id);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">けっか</h1>
      <p className="text-xs text-muted">〇＝要素と答えの形がぜんぶ〇　△＝半分以上　×＝半分より少ない</p>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {done.map((it) => {
          const a = answers[it.question.id];
          return (
            <li key={it.question.id} className="flex items-center gap-3 px-3 py-2 text-sm">
              <GradeMark grade={kijutsuGrade(a.got, a.n)} />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted">
                  {it.test.label}・大問{KANSUJI[it.part.no]}・問{kanjiNum(it.question.q)}
                </span>
                <span className="block truncate">{it.question.line || it.question.ask}</span>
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
