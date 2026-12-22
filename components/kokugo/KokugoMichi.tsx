"use client";

import { useEffect, useRef, useState } from "react";
import {
  michiGrade,
  recordMichi,
  STEP_LABEL,
  useMichi,
  useMichiProgress,
  type Look,
  type MichiExam,
  type MichiItem,
  type MichiProgress,
  type MichiQuestion,
  type Step,
} from "@/lib/kokugo/michi";
import SketchBoard from "../sansu/SketchBoard";
import { BarButton, BottomBar, Chip, GradeMark, Section } from "../ui";

/** **太字** だけを使える文 */
function Rich({ text }: { text: string }) {
  return text.split("**").map((s, i) => (i % 2 ? <b key={i}>{s}</b> : s));
}

/** 切り抜きの1点を画面で何 px にするか（本文の字が 14px くらいになる） */
const SCALE = 0.72;

/** 縦書きのページの一部（行のまとまり）を切り出し、引く線を赤で重ねる */
function LookView({ look }: { look: Look }) {
  const w = look.right - look.left;
  const h = look.bottom - look.top;
  return (
    <figure className="min-w-0 space-y-1" style={{ width: look.w * SCALE }}>
      {/* 枠は box-shadow でかく（border だと中が小さくなり、画像と線がずれる） */}
      <div className="relative w-full overflow-hidden rounded-xl bg-white ring-1 ring-line" style={{ aspectRatio: `${look.w} / ${look.h}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ログインした人だけが見られる画像 */}
        <img
          src={look.src}
          alt={`問題の${look.page}ページ`}
          className="absolute max-w-none"
          style={{ width: `${100 / w}%`, left: `${(-look.left / w) * 100}%`, top: `${(-look.top / h) * 100}%` }}
        />
        {look.marks.map(([x, y0, y1], i) => (
          <span
            key={i}
            aria-hidden="true"
            className="absolute w-[3px] -translate-x-1/2 rounded-full bg-[#e0301e]"
            style={{ left: `${((x - look.left) / w) * 100}%`, top: `${((y0 - look.top) / h) * 100}%`, height: `${((y1 - y0) / h) * 100}%` }}
          />
        ))}
      </div>
      <figcaption className="text-center text-xs whitespace-nowrap text-muted">{look.page}ページ</figcaption>
    </figure>
  );
}

function StepView({ step, no, open }: { step: Step; no: number; open: boolean }) {
  return (
    <li className="scroll-mt-4 space-y-2.5 py-4 first:pt-0 last:pb-0">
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
        // 広い画面では、説明を左、縦長の本文を右に並べて、一度に見えるようにする
        <div className="flex flex-col gap-3 sm:flex-row sm:pl-9.5">
          <p className="min-w-0 sm:flex-1">
            <Rich text={step.say} />
          </p>
          {/* 縦書きなので、先に読むほうを右に置く */}
          {step.look && (
            <div className="flex flex-row-reverse flex-wrap justify-center gap-3 sm:max-w-[60%] sm:shrink-0 sm:justify-start">
              {step.look.map((l, i) => (
                <LookView key={i} look={l} />
              ))}
            </div>
          )}
        </div>
      )}
    </li>
  );
}

/** 紙に書いた答えに部品が入っているかを自分でチェックして、点をつける。つけたあとで解答例を見せる */
function Scoring({ item, saved, onSave }: { item: MichiItem; saved?: number; onSave: (got: number) => void }) {
  const [on, setOn] = useState<boolean[]>(() => item.elements.map(() => false));
  const [done, setDone] = useState(false);
  const got = item.elements.reduce((a, e, i) => a + (on[i] ? e.pt : 0), 0);
  return (
    <section className="space-y-3 border-t border-line pt-4">
      <h3 className="font-bold">自分の答えを採点しよう</h3>
      {!done && <p className="text-sm text-muted">紙の答えを直してから、入っている部品をおそう。だいたい同じ意味なら〇でよい。</p>}
      <ul className="space-y-2">
        {item.elements.map((e, i) => (
          <li key={i}>
            <button
              type="button"
              aria-pressed={on[i]}
              disabled={done}
              onClick={() => setOn(on.map((v, n) => (n === i ? !v : v)))}
              className={`flex min-h-14 w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-left ${on[i] ? "border-ok bg-ok/10" : "border-line bg-surface"}`}
            >
              <span aria-hidden="true" className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-lg font-bold ${on[i] ? "border-ok bg-ok text-white" : "border-line text-transparent"}`}>
                〇
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-accent">{e.role}</span>
                <span className="block">{e.text}</span>
                {e.ok && <span className="block text-sm text-muted">「{e.ok}」でもよい</span>}
              </span>
              <span className="shrink-0 text-sm font-bold tabular-nums">{e.pt}点</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xl font-bold tabular-nums">
          {got}
          <span className="text-base text-muted">／{item.points}点</span>
        </p>
        {done ? (
          <>
            <GradeMark grade={michiGrade(got, item.points)} />
            <button type="button" onClick={() => setDone(false)} className="ml-auto min-h-11 rounded-xl px-3 text-sm font-semibold text-muted hover:text-ink">
              採点しなおす
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => {
              onSave(got);
              setDone(true);
            }}
            className="ml-auto min-h-12 rounded-xl bg-accent px-5 font-bold text-accent-ink"
          >
            この点で記録して、解答の例を見る
          </button>
        )}
      </div>
      {!done && saved !== undefined && <p className="text-sm text-muted">前の点：{saved}点</p>}
      {done && (
        <div className="space-y-2 rounded-xl bg-surface-2 p-3">
          <div className="text-xs font-bold text-muted">解答の例（このアプリで作った文。{item.example.length}字）</div>
          <p className="text-lg font-bold">{item.example}</p>
          {item.trap && (
            <p className="text-sm">
              <b className="text-ng">気をつける：</b>
              <Rich text={item.trap} />
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function ItemHead({ item }: { item: MichiItem }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <h2 className="text-lg font-bold">{item.label}</h2>
      <span className="text-sm text-muted">
        {item.points}点・解答らん {item.lines}・めやす {item.min}分
      </span>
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
      {over && <span className="text-sm font-bold text-ng">本番なら、とちゅうでも「。」までつけて次の大問へ</span>}
      <button
        type="button"
        onClick={() => setStartAt(startAt === null ? Date.now() - passed * 1000 : null)}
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

function Drill({ exam, question: q, progress, onExit }: { exam: MichiExam; question: MichiQuestion; progress: MichiProgress; onExit: () => void }) {
  const [mode, setMode] = useState<Mode>("solve");
  /** いっしょにやる：いまの小問と、めくった手の数 */
  const [i, setI] = useState(0);
  const [opened, setOpened] = useState(0);
  // 時計を動かし始めた時刻（止まっているあいだは null）
  const [startAt, setStartAt] = useState<number | null>(null);
  const item = q.items[i];
  const done = opened >= item.steps.length;
  // 切り抜きが縦に長いので、めくった手が画面の上に来るように動かす
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (opened > 0) list.current?.children[opened - 1]?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [opened]);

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
  const scoring = (it: MichiItem) => <Scoring key={it.id} item={it} saved={progress[it.id]?.got} onSave={(got) => recordMichi(it.id, got, it.points)} />;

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
        <div className="rounded-2xl border border-line bg-surface p-4 text-sm">
          <p>答えは紙に書こう。線はペンで引けるよ。設問はいちばん下のページにある。</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-muted">
            {q.items.map((it) => (
              <li key={it.id}>
                <b className="text-ink">{it.label}</b> {it.lines}（{it.points}点）
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs text-muted">解答らんの1行は、35〜40字くらい。</p>
        </div>
        <SketchBoard>
          <div className="space-y-3">
            {q.pages.map((src, n) => (
              // eslint-disable-next-line @next/next/no-img-element -- ログインした人だけが見られる画像
              <img key={src} src={src} alt={`大問${q.no} の問題 ${n + 1}枚目`} width={810} height={1050} className="h-auto w-full rounded-xl border border-line bg-white" />
            ))}
          </div>
        </SketchBoard>
        <BottomBar>
          <BarButton onClick={() => change("together")}>書けたら、考え方の道すじへ</BarButton>
        </BottomBar>
      </div>

      {mode !== "solve" && (
        <div className="rounded-2xl border border-accent/40 bg-accent/8 p-4">
          <h2 className="text-sm font-bold text-accent">この大問の読み方（めやす {q.minutes}分）</h2>
          <p className="mt-1">
            <Rich text={q.start} />
          </p>
        </div>
      )}

      {mode === "together" && (
        <>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="小問">
            {q.items.map((it, n) => (
              <button
                key={it.id}
                type="button"
                aria-pressed={n === i}
                onClick={() => go(n)}
                className={`min-h-11 rounded-lg border px-2.5 text-sm font-semibold ${n === i ? "border-accent bg-accent/12 text-accent" : "border-line bg-surface"}`}
              >
                {it.label} {progress[it.id] && <GradeMark grade={progress[it.id].grade} />}
              </button>
            ))}
          </div>
          <section className="space-y-4 rounded-2xl border border-line bg-surface p-4">
            <ItemHead item={item} />
            <ol ref={list} className="divide-y divide-line">
              {item.steps.slice(0, opened + 1).map((s, n) => (
                <StepView key={`${item.id}-${n}`} step={s} no={n + 1} open={n < opened} />
              ))}
            </ol>
            {done && scoring(item)}
          </section>
          <BottomBar>
            {!done ? (
              <BarButton onClick={() => setOpened(opened + 1)}>
                考えた！ 見る（{opened + 1}／{item.steps.length}）
              </BarButton>
            ) : i + 1 < q.items.length ? (
              <BarButton onClick={() => go(i + 1)}>次の {q.items[i + 1].label} へ</BarButton>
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
            {scoring(it)}
          </section>
        ))}
    </div>
  );
}

function ExamView({ exam, progress, onOpen }: { exam: MichiExam; progress: MichiProgress; onOpen: (q: MichiQuestion) => void }) {
  const items = exam.questions.flatMap((q) => q.items);
  const scored = items.filter((it) => progress[it.id]?.got !== undefined);
  const got = scored.reduce((a, it) => a + (progress[it.id].got ?? 0), 0);
  return (
    <div className="space-y-5">
      <h2 className="text-lg font-bold">
        {exam.school} {exam.year}年度
        <span className="ml-2 text-sm font-normal text-muted">
          {exam.minutes}分・{exam.maxScore}点
          {scored.length > 0 && `　いまの点：${got}／${scored.reduce((a, it) => a + it.points, 0)}点（${scored.length}問）`}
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
                  {q.items.map((it) => {
                    const r = progress[it.id];
                    return (
                      <span key={it.id} className="rounded-lg bg-surface-2 px-2 py-0.5 text-xs font-semibold tabular-nums">
                        {it.label}　{r?.got !== undefined ? `${r.got}／` : ""}
                        {it.points}点
                      </span>
                    );
                  })}
                </div>
              </button>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted">問題ごとの点は、塾の先生の目安。学校は発表していない。</p>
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

/** 国語「考え方の道すじ」（メニュー「入試の問題」） */
export default function KokugoMichi() {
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
        <p className="mt-1 text-sm text-muted">記述の答えを、どこから集めて、どう組み立てるか。紙に書いてから、1手ずつたどろう。</p>
      </header>
      {state.status === "loading" && <p className="text-sm text-muted">読みこんでいます…</p>}
      {state.status === "error" && <p className="rounded-2xl border border-line bg-surface p-4 text-sm">問題を読みこめませんでした。ネットにつながっているか確かめて、もう一度開いてください。</p>}
      {state.status === "ok" && state.exams.map((e) => <ExamView key={e.id} exam={e} progress={progress} onOpen={(question) => show({ exam: e, question })} />)}
    </div>
  );
}
