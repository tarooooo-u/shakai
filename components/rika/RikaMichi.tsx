"use client";

import { useEffect, useState } from "react";
import type { Progress } from "@/lib/progress";
import {
  RANK_LABEL,
  recordMichi,
  STEP_LABEL,
  useMichi,
  useMichiProgress,
  type Look,
  type MichiExam,
  type MichiItem,
  type MichiQuestion,
  type Rank,
  type Step,
} from "@/lib/rika/michi";
import type { Grade } from "@/lib/types";
import SketchBoard from "../sansu/SketchBoard";
import { BarButton, BottomBar, Chip, GradeMark, Section } from "../ui";

const RANK_STYLE: Record<Rank, string> = {
  A: "bg-accent text-accent-ink",
  B: "border border-accent text-accent",
  C: "bg-surface-2 text-muted",
};
const GRADES: { g: Grade; mark: string; label: string; style: string; on: string }[] = [
  { g: "ok", mark: "〇", label: "自力でできた", style: "border-ok text-ok", on: "border-ok bg-ok text-white" },
  { g: "unsure", mark: "△", label: "道すじを見てわかった", style: "border-unsure text-unsure", on: "border-unsure bg-unsure text-white" },
  { g: "ng", mark: "×", label: "まだわからない", style: "border-ng text-ng", on: "border-ng bg-ng text-white" },
];

function RankBadge({ rank }: { rank: Rank }) {
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${RANK_STYLE[rank]}`}>{RANK_LABEL[rank]}</span>;
}

/** **太字** だけを使える文 */
function Rich({ text }: { text: string }) {
  return text.split("**").map((s, i) => (i % 2 ? <b key={i}>{s}</b> : s));
}

/** 問題のページの一部を切り出し、引く線を赤で重ねる */
function LookView({ look }: { look: Look }) {
  const h = look.bottom - look.top;
  // ページは 横760：縦1120
  return (
    <figure className="space-y-1">
      {/* 枠は box-shadow でかく（border だと中が小さくなり、画像と線がずれる） */}
      <div className="relative w-full overflow-hidden rounded-xl bg-white ring-1 ring-line" style={{ aspectRatio: `760 / ${1120 * h}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ログインした人だけが見られる画像 */}
        <img src={look.src} alt={`問題の${look.page}ページ`} className="absolute inset-x-0 w-full max-w-none" style={{ top: `${(-look.top / h) * 100}%` }} />
        {look.marks.map(([x0, y, x1], i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute h-[3px] rounded-full bg-[#e0301e]"
            style={{ left: `${x0 * 100}%`, width: `${(x1 - x0) * 100}%`, top: `${((y - look.top) / h) * 100}%` }}
          />
        ))}
      </div>
      <figcaption className="text-xs text-muted">問題の{look.page}ページ</figcaption>
    </figure>
  );
}

function StepView({ step, no, open }: { step: Step; no: number; open: boolean }) {
  return (
    <li className="space-y-2.5 py-4 first:pt-0 last:pb-0">
      <div className="flex items-start gap-2.5">
        <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent/12 text-sm font-bold text-accent">
          {no}
        </span>
        <div className="min-w-0">
          <div className="text-xs font-bold text-accent">{STEP_LABEL[step.t]}</div>
          <p className="font-bold">{step.ask}</p>
        </div>
      </div>
      {open && (
        <div className="space-y-2.5 sm:pl-9.5">
          {step.look && <LookView look={step.look} />}
          <p>
            <Rich text={step.say} />
          </p>
          {step.fig && <div className="rounded-xl border border-line bg-surface p-2 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:w-full [&_svg]:max-w-xl" dangerouslySetInnerHTML={{ __html: step.fig }} />}
        </div>
      )}
    </li>
  );
}

/** 答え・気をつけること・〇△× */
function ItemAnswer({ item, grade, onGrade }: { item: MichiItem; grade?: Grade; onGrade: (g: Grade) => void }) {
  return (
    <div className="space-y-3 border-t border-line pt-3">
      <div>
        <div className="text-xs font-bold text-muted">答え</div>
        <p className="text-lg font-bold whitespace-pre-line">{item.answer}</p>
      </div>
      {item.trap && (
        <p className="rounded-xl bg-ng/8 px-3 py-2 text-sm">
          <b className="text-ng">気をつける：</b>
          <Rich text={item.trap} />
        </p>
      )}
      <div className="grid grid-cols-3 gap-2" role="group" aria-label={`${item.label} の自分の答え`}>
        {GRADES.map(({ g, mark, label, style, on }) => (
          <button
            key={g}
            type="button"
            aria-pressed={grade === g}
            onClick={() => onGrade(g)}
            className={`flex min-h-14 flex-col items-center justify-center rounded-xl border-2 px-1 py-1.5 ${grade === g ? on : style}`}
          >
            <span className="text-xl leading-none font-bold">{mark}</span>
            <span className="mt-1 text-center text-[11px] leading-tight font-semibold">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ItemHead({ item }: { item: MichiItem }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="text-lg font-bold">{item.label}</h2>
      <RankBadge rank={item.rank} />
      <span className="text-sm text-muted">めやす {item.min}分</span>
    </div>
  );
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** 時間をはかる。めやすをすぎたら「次の大問へ」と知らせる */
function Timer({ minutes, startAt, setStartAt }: { minutes: number; startAt: number | null; setStartAt: (t: number | null) => void }) {
  const [passed, setPassed] = useState(0);
  useEffect(() => {
    if (startAt === null) return;
    const t = setInterval(() => setPassed(Math.floor((Date.now() - startAt) / 1000)), 500);
    return () => clearInterval(t);
  }, [startAt]);
  const over = passed >= minutes * 60;
  return (
    <div className={`flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border px-4 py-2 ${over ? "border-ng/50 bg-ng/8" : "border-line bg-surface"}`}>
      <span className={`text-2xl font-bold tabular-nums ${over ? "text-ng" : ""}`}>{clock(passed)}</span>
      <span className="text-sm text-muted">めやす {minutes}分</span>
      {over && <span className="text-sm font-bold text-ng">本番なら、印をつけて次の大問へ</span>}
      <button
        type="button"
        onClick={() => {
          if (startAt === null) setStartAt(Date.now() - passed * 1000);
          else setStartAt(null);
        }}
        className="ml-auto min-h-11 rounded-xl border border-accent px-4 text-sm font-bold text-accent"
      >
        {startAt === null ? (passed ? "つづける" : "時間をはかる") : "止める"}
      </button>
    </div>
  );
}

type Mode = "solve" | "together" | "all";
const MODES: { id: Mode; label: string }[] = [
  { id: "solve", label: "問題を解く" },
  { id: "together", label: "いっしょにやる" },
  { id: "all", label: "ぜんぶ見る" },
];

function Drill({ exam, question: q, progress, onExit }: { exam: MichiExam; question: MichiQuestion; progress: Progress; onExit: () => void }) {
  const [mode, setMode] = useState<Mode>("solve");
  /** いっしょにやる：いまの小問と、めくった手の数 */
  const [i, setI] = useState(0);
  const [opened, setOpened] = useState(0);
  const [graded, setGraded] = useState<Record<string, Grade>>({});
  // 時計を動かし始めた時刻（止まっているあいだは null）
  const [startAt, setStartAt] = useState<number | null>(null);
  const item = q.items[i];
  const done = opened >= item.steps.length;

  const grade = (it: MichiItem, g: Grade) => {
    if (graded[it.id] === g) return;
    recordMichi(it.id, g);
    setGraded({ ...graded, [it.id]: g });
  };
  const go = (n: number) => {
    setI(n);
    setOpened(0);
    window.scrollTo(0, 0);
  };
  const change = (m: Mode) => {
    setMode(m);
    // 道すじを見ている時間は数えない
    if (m !== "solve") setStartAt(null);
    window.scrollTo(0, 0);
  };

  return (
    <div className="space-y-4 leading-relaxed">
      <button type="button" onClick={onExit} className="min-h-11 rounded-xl px-2 text-sm font-semibold text-muted hover:text-ink">
        ← 大問をえらぶ
      </button>
      <header>
        <p className="text-sm text-muted">
          {exam.school} {exam.year}年度　{q.field}
        </p>
        <h1 className="text-2xl font-bold">
          大問{q.no}　{q.title}
        </h1>
      </header>
      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <Chip key={m.id} selected={mode === m.id} onClick={() => change(m.id)}>
            {m.label}
          </Chip>
        ))}
      </div>

      {/* 書きこみと時間が消えないように、ほかの見方のあいだも残しておく */}
      <div className={mode === "solve" ? "space-y-4" : "hidden"}>
        <Timer minutes={q.minutes} startAt={startAt} setStartAt={setStartAt} />
        <p className="text-sm text-muted">紙に答えを書きながら解こう。線はペンで引けるよ。</p>
        <SketchBoard>
          <div className="space-y-3">
            {q.pages.map((src, n) => (
              // eslint-disable-next-line @next/next/no-img-element -- ログインした人だけが見られる画像
              <img key={src} src={src} alt={`大問${q.no} の問題 ${n + 1}枚目`} width={760} height={1120} className="h-auto w-full rounded-xl border border-line bg-white" />
            ))}
          </div>
        </SketchBoard>
        <BottomBar>
          <BarButton onClick={() => change("together")}>解けたら、考え方の道すじへ</BarButton>
        </BottomBar>
      </div>

      {mode !== "solve" && (
        <div className="rounded-2xl border border-accent/40 bg-accent/8 p-4">
          <h2 className="text-sm font-bold text-accent">この大問の入り方（めやす {q.minutes}分）</h2>
          <p className="mt-1">
            <Rich text={q.start} />
          </p>
        </div>
      )}

      {mode === "together" && (
        <>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="小問">
            {q.items.map((it, n) => {
              const g = graded[it.id] ?? progress[it.id]?.grade;
              return (
                <button
                  key={it.id}
                  type="button"
                  aria-pressed={n === i}
                  onClick={() => go(n)}
                  className={`min-h-11 rounded-lg border px-2.5 text-sm font-semibold ${n === i ? "border-accent bg-accent/12 text-accent" : "border-line bg-surface"}`}
                >
                  {it.label} {g && <GradeMark grade={g} />}
                </button>
              );
            })}
          </div>
          <section className="space-y-4 rounded-2xl border border-line bg-surface p-4">
            <ItemHead item={item} />
            <ol className="divide-y divide-line">
              {item.steps.slice(0, opened + 1).map((s, n) => (
                <StepView key={`${item.id}-${n}`} step={s} no={n + 1} open={n < opened} />
              ))}
            </ol>
            {done && <ItemAnswer item={item} grade={graded[item.id]} onGrade={(g) => grade(item, g)} />}
          </section>
          <BottomBar>
            {!done ? (
              <BarButton onClick={() => setOpened(opened + 1)}>考えた！ 見る（{opened + 1}／{item.steps.length}）</BarButton>
            ) : i + 1 < q.items.length ? (
              <BarButton onClick={() => go(i + 1)}>次の小問 {q.items[i + 1].label} へ</BarButton>
            ) : (
              <BarButton onClick={onExit}>大問をえらぶ画面へ</BarButton>
            )}
          </BottomBar>
        </>
      )}

      {mode === "all" &&
        q.items.map((it) => (
          <section key={it.id} className="space-y-4 rounded-2xl border border-line bg-surface p-4">
            <ItemHead item={it} />
            <ol className="divide-y divide-line">
              {it.steps.map((s, n) => (
                <StepView key={n} step={s} no={n + 1} open />
              ))}
            </ol>
            <ItemAnswer item={it} grade={graded[it.id]} onGrade={(g) => grade(it, g)} />
          </section>
        ))}
    </div>
  );
}

function ExamView({ exam, progress, onOpen }: { exam: MichiExam; progress: Progress; onOpen: (q: MichiQuestion) => void }) {
  return (
    <div className="space-y-5">
      <h2 className="text-lg font-bold">
        {exam.school} {exam.year}年度
        <span className="ml-2 text-sm font-normal text-muted">
          {exam.minutes}分・{exam.maxScore}点。受けた人の平均 {exam.examineeAvg.toFixed(1)}、合格した人の平均 {exam.passerAvg.toFixed(1)}
        </span>
      </h2>
      <Section title="大問をえらぶ">
        <ul className="space-y-2.5">
          {exam.questions.map((q) => (
            <li key={q.id}>
              <button type="button" onClick={() => onOpen(q)} className="w-full space-y-2 rounded-2xl border border-line bg-surface p-4 text-left hover:border-accent">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-bold">
                    大問{q.no}　{q.title}
                  </span>
                  <span className="text-xs text-muted">
                    {q.field}・めやす {q.minutes}分
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {q.items.map((it) => (
                    <span key={it.id} className={`rounded-lg px-2 py-0.5 text-xs font-semibold ${RANK_STYLE[it.rank]}`}>
                      {it.label}
                      {progress[it.id] && <span className="ml-1">{{ ok: "〇", unsure: "△", ng: "×" }[progress[it.id].grade]}</span>}
                    </span>
                  ))}
                </div>
              </button>
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          {(["A", "B", "C"] as const).map((r) => (
            <RankBadge key={r} rank={r} />
          ))}
          の3つは、問題を見て決めためやす。
        </p>
      </Section>
      <Section title={`${exam.minutes}分の使い方（この年なら）`}>
        <ol className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {exam.plan.map(([time, text]) => (
            <li key={text} className="flex gap-4 px-4 py-3">
              <span className="w-10 shrink-0 font-bold text-accent">{time}</span>
              <span className="text-sm">{text}</span>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}

/** 理科「考え方の道すじ」（メニュー「入試の問題」） */
export default function RikaMichi() {
  const state = useMichi();
  const progress = useMichiProgress();
  const [open, setOpen] = useState<{ exam: MichiExam; question: MichiQuestion } | null>(null);
  const show = (next: typeof open) => {
    setOpen(next);
    window.scrollTo(0, 0);
  };

  if (open) return <Drill key={open.question.id} {...open} progress={progress} onExit={() => show(null)} />;
  return (
    <div className="space-y-6 leading-relaxed">
      <header>
        <p className="text-sm text-muted">入試の問題</p>
        <h1 className="text-2xl font-bold">考え方の道すじ</h1>
        <p className="mt-1 text-sm text-muted">どこに線を引き、何を考えるか。時間をはかって解いてから、1手ずつたどろう。</p>
      </header>
      {state.status === "loading" && <p className="text-sm text-muted">読みこんでいます…</p>}
      {state.status === "error" && <p className="rounded-2xl border border-line bg-surface p-4 text-sm">問題を読みこめませんでした。ネットにつながっているか確かめて、もう一度開いてください。</p>}
      {state.status === "ok" && state.exams.map((e) => <ExamView key={e.id} exam={e} progress={progress} onOpen={(question) => show({ exam: e, question })} />)}
    </div>
  );
}
