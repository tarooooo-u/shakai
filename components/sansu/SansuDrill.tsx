"use client";

import { useEffect, useState, type ReactNode } from "react";
import { LEVEL_LABEL, type ZukeiCard, type ZukeiUnit } from "@/lib/sansu/data";
import { isDone, nextOpen, recordSansu, SANSU_STATUS_LABEL, sansuStatus, useSansuProgress, type SansuStatus } from "@/lib/sansu/progress";
import type { Grade } from "@/lib/types";
import { BarButton, BottomBar, GradeMark } from "../ui";
import SketchBoard from "./SketchBoard";

/** 算数マスターの md から作った HTML（問題・解き方）。画像は横いっぱいで、タップすると画面いっぱいに大きく見られる */
export function CardHtml({ html, className = "" }: { html: string; className?: string }) {
  const [zoom, setZoom] = useState<string | null>(null);
  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setZoom(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);
  return (
    <>
      <div
        className={`leading-relaxed [&_b]:font-bold [&_h4]:mt-3 [&_h4]:font-bold [&_img]:my-2 [&_img]:w-full [&_img]:cursor-zoom-in [&_img]:rounded-xl [&_img]:border [&_img]:border-line [&_img]:bg-white [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-1.5 [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-surface-2 [&_pre]:p-3 [&_pre]:text-sm [&_ul]:list-disc [&_ul]:pl-6 ${className}`}
        onClick={(e) => {
          const t = e.target as HTMLElement;
          if (t instanceof HTMLImageElement) setZoom(t.currentSrc || t.src);
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {zoom && (
        <div
          role="dialog"
          aria-label="図を大きく見る"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 sm:p-4"
          onClick={() => setZoom(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoom} alt="" className="size-full object-contain" />
          <button
            type="button"
            onClick={() => setZoom(null)}
            className="absolute top-3 right-3 flex min-h-12 min-w-12 items-center justify-center rounded-full bg-white/90 px-4 text-base font-bold text-black shadow"
          >
            ✕ とじる
          </button>
        </div>
      )}
    </>
  );
}

const GRADES: { g: Grade; mark: string; label: string; style: string }[] = [
  { g: "ok", mark: "〇", label: "できた", style: "border-ok text-ok hover:bg-ok/10" },
  { g: "unsure", mark: "△", label: "おしい・ヒントで", style: "border-unsure text-unsure hover:bg-unsure/10" },
  { g: "ng", mark: "×", label: "できなかった", style: "border-ng text-ng hover:bg-ng/10" },
];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-1">
      <h3 className="text-sm font-bold text-accent">{title}</h3>
      {children}
    </section>
  );
}

export const SANSU_STATUS_STYLE: Record<SansuStatus, string> = {
  new: "border-line text-muted",
  review: "border-ng/50 text-ng",
  done: "border-ok/50 bg-ok/10 text-ok",
};

/**
 * 図形のドリル：問題を見て紙に解く → 答えを見る → 入口・解き方を読んで 〇△×。
 * cards は開いた一覧の問題（その順）。start の問題から始め、「次へ」で一覧の次の「まだ消えていない」問題へ。
 * 一覧の最後まで来たら「一覧にもどる」。結果の画面はない
 */
export default function SansuDrill({ cards, start, units, onExit }: { cards: ZukeiCard[]; start: number; units: ZukeiUnit[]; onExit: () => void }) {
  const progress = useSansuProgress();
  const [i, setI] = useState(start);
  const [shown, setShown] = useState(false);
  const [graded, setGraded] = useState<Grade | null>(null);
  const card = cards[i];
  const unit = units.find((u) => u.id === card.unit);
  const entrance = (name: string) => unit?.entrances.find((e) => e.name === name);
  const status = sansuStatus(progress[card.id]);
  const left = cards.filter((c) => !isDone(progress[c.id])).length;
  const following = nextOpen(cards, i, progress);

  // 〇△× をつけてもその問題にとどまり、解き方を読み終えたら「次へ」で進む
  const grade = (g: Grade) => {
    recordSansu(card.id, g);
    setGraded(g);
  };

  const next = () => {
    if (following < 0) return onExit();
    setI(following);
    setShown(false);
    setGraded(null);
    window.scrollTo(0, 0);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onExit} className="min-h-11 rounded-xl px-2 text-sm font-semibold text-muted hover:text-ink">
          ✕ 終了
        </button>
        <span className="ml-auto text-sm tabular-nums text-muted">
          この一覧の のこり {left}問
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="rounded-lg bg-accent px-2 py-0.5 font-bold text-accent-ink">{LEVEL_LABEL[card.level]}</span>
        <span>{unit?.name}</span>
        <span>{card.source}</span>
        {!graded && <span className={`rounded-lg border px-1.5 py-0.5 ${SANSU_STATUS_STYLE[status]}`}>{SANSU_STATUS_LABEL[status]}</span>}
      </div>

      <SketchBoard key={card.id}>
        <CardHtml html={card.problem} className="rounded-2xl border border-line bg-surface p-3 sm:p-4" />
      </SketchBoard>

      {!shown ? (
        <>
          <p className="rounded-xl bg-surface-2 px-3 py-2 text-sm text-muted">
            紙やノートに解いてから、答えを見よう。まず「どの入口から入るか」を決めてから解きはじめると速いよ。
          </p>
          <BottomBar>
            <BarButton onClick={() => setShown(true)}>答えを見る</BarButton>
          </BottomBar>
        </>
      ) : (
        <>
          <div className="space-y-4 rounded-2xl border-2 border-accent/30 bg-surface p-4">
            <Block title="答え">
              <CardHtml html={card.answer} className="text-lg font-bold" />
            </Block>
            <Block title="入口">
              <div className="flex flex-wrap gap-2">
                {card.entrances.map((name) => {
                  const e = entrance(name);
                  const main = name === card.main;
                  return (
                    <span
                      key={name}
                      className={`rounded-xl border px-2.5 py-1 text-sm ${main ? "border-accent bg-accent/10 font-bold text-accent" : "border-line text-muted"}`}
                    >
                      {e?.mark}
                      {name}
                      {main && card.entrances.length > 1 && <span className="ml-1 text-xs">メイン</span>}
                    </span>
                  );
                })}
              </div>
              {entrance(card.main) && <p className="text-sm text-muted">問いかけ：{entrance(card.main)?.question}</p>}
            </Block>
            {card.cue && (
              <Block title="きっかけ">
                <CardHtml html={card.cue} />
              </Block>
            )}
            {card.first && (
              <Block title="最初の一手">
                <CardHtml html={card.first} />
              </Block>
            )}
            {card.techniques.length > 0 && (
              <Block title="小技">
                <div className="flex flex-wrap gap-1.5">
                  {card.techniques.map((t) => (
                    <span key={t} className="rounded-lg bg-surface-2 px-2 py-0.5 text-sm">
                      {t}
                    </span>
                  ))}
                </div>
              </Block>
            )}
            {card.flow && (
              <Block title={`解き方（${card.title}）`}>
                <CardHtml html={card.flow} />
              </Block>
            )}
            {card.point && (
              <Block title="ポイント・ひっかけ">
                <CardHtml html={card.point} />
              </Block>
            )}
          </div>
          <BottomBar className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              {graded ? (
                <span className="text-sm text-muted">
                  自分の答え：
                  <GradeMark grade={graded} /> <span className="font-bold">{GRADES.find((x) => x.g === graded)?.label}</span>
                  {graded === "ok" && <span className="ml-2 font-bold text-ok">この問題は消えたよ</span>}
                </span>
              ) : (
                <span className="text-sm text-muted">自分の答えはどうだった？</span>
              )}
            </div>
            {graded ? (
              <BarButton onClick={next}>{following < 0 ? "一覧にもどる" : "次へ"}</BarButton>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                {GRADES.map(({ g, mark, label, style }) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => grade(g)}
                    className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 bg-surface transition-colors sm:flex-row sm:gap-2 ${style}`}
                  >
                    <span className="text-3xl leading-none font-bold">{mark}</span>
                    <span className="text-xs font-semibold sm:text-sm">{label}</span>
                  </button>
                ))}
              </div>
            )}
          </BottomBar>
        </>
      )}
    </div>
  );
}
