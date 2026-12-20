"use client";

import { useState } from "react";
import { isOpen, itemsIn, pastScope, RANK_LABEL, schoolOf, type PastItem, type PastQuestion, type SchoolId } from "@/lib/sansu/past";
import { isDone, recordSansu, SANSU_STATUS_LABEL, sansuStatus, useSansuProgress } from "@/lib/sansu/progress";
import type { Grade } from "@/lib/types";
import { BarButton, BottomBar } from "../ui";
import { RankBadge } from "./PastPage";
import { CardHtml, SANSU_STATUS_STYLE } from "./SansuDrill";
import SketchBoard from "./SketchBoard";

const GRADES: { g: Grade; mark: string; label: string; style: string; on: string }[] = [
  { g: "ok", mark: "〇", label: "できた", style: "border-ok text-ok hover:bg-ok/10", on: "border-ok bg-ok text-white" },
  { g: "unsure", mark: "△", label: "おしい・ヒントで", style: "border-unsure text-unsure hover:bg-unsure/10", on: "border-unsure bg-unsure text-white" },
  { g: "ng", mark: "×", label: "できなかった", style: "border-ng text-ng hover:bg-ng/10", on: "border-ng bg-ng text-white" },
];

/** 画像（URL は scripts/sansu/past.mjs が作る）。タップすると大きく見られる */
const Picture = ({ src, alt }: { src: string; alt: string }) => <CardHtml html={`<img src="${src}" alt="${alt}">`} />;

/**
 * 開成・渋幕の入試：大問を1つずつ見て紙に解く → 答えを見る → 小問ごとに 〇△×。
 * 「次へ」で、開いた一覧の次の「選んだ範囲（A だけ など）でまだ消えていない」大問へ
 */
export default function PastDrill({ school, questions, start, onExit }: { school: SchoolId; questions: PastQuestion[]; start: number; onExit: () => void }) {
  const progress = useSansuProgress();
  const scope = pastScope[school].use();
  const [i, setI] = useState(start);
  const [shown, setShown] = useState(false);
  const [graded, setGraded] = useState<Record<string, Grade>>({});
  const q = questions[i];
  const target = itemsIn(q, scope);
  const rest = q.items.filter((x) => !target.includes(x));
  const left = questions.flatMap((x) => itemsIn(x, scope)).filter((x) => !isDone(progress[x.id])).length;
  const following = questions.findIndex((x, j) => j > i && isOpen(x, scope, progress));
  const ungraded = target.filter((x) => !graded[x.id] && !isDone(progress[x.id])).length;

  const grade = (x: PastItem, g: Grade) => {
    if (graded[x.id] === g) return;
    recordSansu(x.id, g, x.id in graded);
    setGraded({ ...graded, [x.id]: g });
  };
  const next = () => {
    if (following < 0) return onExit();
    setI(following);
    setShown(false);
    setGraded({});
    window.scrollTo(0, 0);
  };

  const row = (x: PastItem) => (
    <li key={x.id} className="space-y-2 py-3 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold">{x.label}</span>
        <RankBadge rank={x.rank} />
        {progress[x.id] && !graded[x.id] && (
          <span className={`rounded-lg border px-1.5 py-0.5 text-xs ${SANSU_STATUS_STYLE[sansuStatus(progress[x.id])]}`}>{SANSU_STATUS_LABEL[sansuStatus(progress[x.id])]}</span>
        )}
      </div>
      <p className="text-lg font-bold">{x.answer}</p>
      <p className="text-sm text-muted">{x.reason}</p>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label={`${x.label} の自分の答え`}>
        {GRADES.map(({ g, mark, label, style, on }) => (
          <button
            key={g}
            type="button"
            aria-pressed={graded[x.id] === g}
            onClick={() => grade(x, g)}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 transition-colors ${graded[x.id] === g ? on : style}`}
          >
            <span className="text-2xl leading-none font-bold">{mark}</span>
            <span className="hidden text-xs font-semibold sm:inline">{label}</span>
            <span className="sr-only sm:hidden">{label}</span>
          </button>
        ))}
      </div>
    </li>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onExit} className="min-h-11 rounded-xl px-2 text-sm font-semibold text-muted hover:text-ink">
          ✕ 終了
        </button>
        <span className="ml-auto text-sm tabular-nums text-muted">この一覧の のこり {left}問</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <b>
          {schoolOf(school).name} {q.year}年度 大問{q.no}
        </b>
        <span className="text-muted">{q.topic}</span>
      </div>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-accent/10 px-3 py-2 text-sm">
        <span className="font-bold text-accent">解くのは</span>
        {target.map((x) => (
          <span key={x.id} className={isDone(progress[x.id]) ? "text-muted line-through" : "font-bold"}>
            {x.label}
            {scope !== "A" && <span className="ml-0.5 text-xs font-normal">{RANK_LABEL[x.rank]}</span>}
          </span>
        ))}
      </p>

      <SketchBoard key={`${q.year}-${q.no}`}>
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4">
          <Picture src={q.problem} alt={`${schoolOf(school).name} ${q.year}年度 大問${q.no} の問題`} />
        </div>
      </SketchBoard>

      {!shown ? (
        <>
          {q.sheet && (
            <details className="rounded-2xl border border-line bg-surface px-4 py-3">
              <summary className="cursor-pointer text-sm font-bold text-muted">解答用紙を見る</summary>
              <Picture src={q.sheet} alt="解答用紙" />
            </details>
          )}
          <BottomBar>
            <BarButton onClick={() => setShown(true)}>答えを見る</BarButton>
          </BottomBar>
        </>
      ) : (
        <>
          <section className="space-y-3 rounded-2xl border-2 border-accent/30 bg-surface p-4">
            <h3 className="text-sm font-bold text-accent">答え合わせ（小問ごとにつけよう）</h3>
            <ul className="divide-y divide-line">{target.map(row)}</ul>
            {rest.length > 0 && (
              <details className="border-t border-line pt-3">
                <summary className="cursor-pointer text-sm font-bold text-muted">ほかの小問も見る（{rest.map((x) => x.label).join("・")}）</summary>
                <ul className="mt-3 divide-y divide-line">{rest.map(row)}</ul>
              </details>
            )}
          </section>
          {q.answer && (
            <section className="rounded-2xl border border-line bg-surface p-4">
              <h3 className="text-sm font-bold text-accent">解答</h3>
              <Picture src={q.answer} alt="解答" />
            </section>
          )}
          {q.yearAnswers && (
            <details className="rounded-2xl border border-line bg-surface px-4 py-3">
              <summary className="cursor-pointer text-sm font-bold text-muted">解答を見る（この年の全部の答えがのっているよ）</summary>
              <Picture src={q.yearAnswers} alt={`${q.year}年度の解答`} />
            </details>
          )}
          {q.guide && (
            <section className="rounded-2xl border border-line bg-surface p-4">
              <h3 className="text-sm font-bold text-accent">解き方</h3>
              <CardHtml html={q.guide} />
            </section>
          )}
          {q.explanation && (
            <section className="rounded-2xl border border-line bg-surface p-4">
              <h3 className="text-sm font-bold text-accent">解説</h3>
              <Picture src={q.explanation} alt="解説" />
            </section>
          )}
          <BottomBar className="space-y-2">
            {ungraded > 0 && <p className="text-sm text-muted">まだつけていない小問が {ungraded}問あるよ</p>}
            <BarButton onClick={next}>{following < 0 ? "一覧にもどる" : "次へ"}</BarButton>
          </BottomBar>
        </>
      )}
    </div>
  );
}
