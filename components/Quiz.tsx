"use client";

import { useCallback, useEffect, useState } from "react";
import { KANJI_BY_ID, QUESTION_BY_ID } from "@/data";
import { toggleFavorite, useFavorites } from "@/lib/favorites";
import { judgeMap, type LatLng } from "@/lib/mapTask";
import { isRetired, recordGrade, setRetired, useProgress } from "@/lib/progress";
import { asOfLabel, type Grade, type Question } from "@/lib/types";
import type { Session } from "./App";
import MapTap, { mapFeedback } from "./MapTap";
import RainTempChart from "./RainTempChart";
import { KanjiWordNotes } from "./KanjiQuiz";
import WritingPad, { ModelAnswer, type Stroke } from "./WritingPad";
import { BackButton, BarButton, BottomBar, CategoryBadge, DifficultyBadge, FavoriteButton, GRADE_META, GradeButtons, LookingBackNote, RetireButton, StatusBadge } from "./ui";

const GRADES: Grade[] = ["ok", "unsure", "ng"];

/** 複数の画像に付ける記号 */
const KANA = ["ア", "イ", "ウ", "エ", "オ", "カ"];

export default function Quiz({
  session,
  onFinish,
}: {
  session: Session;
  onFinish: (results: Record<string, Grade>) => void;
}) {
  const { ids } = session;
  const [index, setIndex] = useState(0);
  const [nowRevealed, setRevealed] = useState(false);
  // 4択で選んだ選択肢
  const [nowPicked, setPicked] = useState<string | null>(null);
  // 地図問題で立てたピン
  const [nowPin, setPin] = useState<LatLng | null>(null);
  const [results, setResults] = useState<Record<string, Grade>>({});
  // 書いて答えるときの手書きの線
  const [nowStrokes, setStrokes] = useState<Stroke[]>([]);
  // ひとつ前に答えた問題（見返す用。採点はそのまま）
  const [prev, setPrev] = useState<Answered | null>(null);
  const [looking, setLooking] = useState(false);
  const favorites = useFavorites();
  const progress = useProgress();

  // 見返しているときは、ひとつ前の問題を答えのあとの形で出す
  const view: Answered =
    looking && prev ? prev : { id: ids[index], revealed: nowRevealed, picked: nowPicked, pin: nowPin, strokes: nowStrokes };
  const { revealed, picked, pin, strokes } = view;
  const q = QUESTION_BY_ID.get(view.id)!;
  const mapTask = q.mapTask;
  const options = mapTask ? null : (session.choices[q.id] ?? null);
  const mapVerdict = mapTask && pin ? judgeMap(mapTask, pin) : null;
  // 4択と地図問題は自動で採点する（カードは自己採点）
  const auto = options !== null || mapTask !== undefined;
  const correct = mapTask ? mapVerdict === "ok" : picked === q.answer;
  // 書いて答える（4択・地図の問題はそのまま）
  const writing = session.style === "write" && !auto;

  const grade = useCallback(
    (g: Grade) => {
      recordGrade(q.id, g);
      const next = { ...results, [q.id]: g };
      setResults(next);
      if (index + 1 >= ids.length) {
        onFinish(next);
      } else {
        setPrev({ id: q.id, revealed: true, picked, pin, strokes });
        setIndex(index + 1);
        setRevealed(false);
        setPicked(null);
        setPin(null);
        setStrokes([]);
      }
    },
    [q.id, results, index, ids.length, onFinish, picked, pin, strokes],
  );

  const lookBack = useCallback((on: boolean) => {
    setLooking(on);
    window.scrollTo(0, 0);
  }, []);

  const pick = useCallback(
    (option: string) => {
      setPicked(option);
      setRevealed(true);
    },
    [],
  );

  // キーボード操作
  //   カード: Space/Enter で答え → 1/2/3 で 〇/△/×
  //   4択:    1〜4 で選ぶ → Enter で次へ（正解なら 2 で「まぐれ」）
  //   地図:   ピンを立てて Enter で決定 → Enter で次へ（正解なら 2 で「まぐれ」）
  //   Esc で終了
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") return onFinish(results);
      if (e.key === "f" || e.key === "F") return toggleFavorite(q.id);
      const enter = e.key === " " || e.key === "Enter";
      let handled = true;
      if (looking) {
        if (enter || e.key === "ArrowRight") lookBack(false);
        else handled = false;
      } else if (e.key === "ArrowLeft" && prev) {
        lookBack(true);
      } else if (mapTask && !revealed) {
        if (enter && pin) setRevealed(true);
        else handled = false;
      } else if (options && !revealed) {
        const i = Number(e.key) - 1;
        if (i >= 0 && i < options.length) pick(options[i]);
        else handled = false;
      } else if (auto) {
        if (enter) grade(correct ? "ok" : "ng");
        else if (correct && e.key === "2") grade("unsure");
        else handled = false;
      } else if (!revealed) {
        if (enter) setRevealed(true);
        else handled = false;
      } else {
        const g = GRADES.find((x) => GRADE_META[x].key === e.key);
        if (g) grade(g);
        else handled = false;
      }
      if (handled) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [options, mapTask, pin, auto, revealed, correct, pick, grade, onFinish, results, q.id, looking, prev, lookBack]);

  return (
    <div className="space-y-4">
      {/* 進捗 */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onFinish(results)}
          className="min-h-11 rounded-xl px-2 text-sm font-semibold text-muted hover:text-ink"
        >
          ✕ 終了
        </button>
        {prev && !looking && <BackButton onClick={() => lookBack(true)} />}
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${(index / ids.length) * 100}%` }}
          />
        </div>
        <span className="text-sm font-semibold tabular-nums text-muted">
          {looking ? index : index + 1} / {ids.length}
        </span>
      </div>

      {looking && <LookingBackNote />}

      {/* 問題カード */}
      <article className="space-y-5 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-8">
        <div className="flex items-start gap-2">
          <div className="flex flex-1 flex-wrap gap-2">
            <CategoryBadge category={q.category} sub={[q.unit, q.prefecture, q.kind].filter(Boolean).join("・")} />
            <DifficultyBadge difficulty={q.difficulty} />
            {q.asOf && (
              <span className="rounded-full border border-line px-2.5 py-0.5 text-xs font-semibold text-muted">{asOfLabel(q.asOf)}</span>
            )}
            <StatusBadge record={progress[q.id]} />
          </div>
          {revealed && <RetireButton on={isRetired(progress[q.id])} onClick={() => setRetired(q.id, !isRetired(progress[q.id]))} />}
          <FavoriteButton on={favorites.includes(q.id)} onClick={() => toggleFavorite(q.id)} />
        </div>

        <p className="text-lg leading-relaxed font-semibold sm:text-xl">{q.question}</p>

        {q.climate && <RainTempChart climate={q.climate} />}

        {q.imageUrl && (
          <figure className="space-y-1">
            {/* eslint-disable-next-line @next/next/no-img-element -- 静的書き出しのため next/image は使わない */}
            <img src={q.imageUrl} alt="問題の画像" loading="lazy" className="mx-auto max-h-80 rounded-xl border border-line" />
            {/* 出典に答えが書いてあることがあるので、答えのあとに出す */}
            {revealed && q.imageCredit && <figcaption className="text-center text-[11px] text-muted">{q.imageCredit}</figcaption>}
          </figure>
        )}

        {q.images && (
          <div className="grid grid-cols-2 gap-2.5">
            {q.images.map((im, i) => (
              <figure key={im.src} className="relative space-y-1 rounded-2xl border border-line bg-surface p-1.5">
                <span className="absolute top-2 left-2 z-10 flex size-7 items-center justify-center rounded-full bg-ink/70 text-sm font-bold text-white">
                  {KANA[i]}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element -- 静的書き出しのため next/image は使わない */}
                <img src={im.src} alt={`${KANA[i]}の画像`} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-contain bg-surface-2" />
                {revealed && <figcaption className="text-center text-[10px] text-muted">{im.credit}</figcaption>}
              </figure>
            ))}
          </div>
        )}

        {mapTask && (
          <div className="space-y-2">
            <MapTap task={mapTask} pin={pin} onPin={setPin} decided={revealed} />
            {!revealed && (
              <p className="text-center text-sm text-muted">地図をタップしてピンを立てよう。ピンをつかむと動かせるよ。</p>
            )}
          </div>
        )}

        {options && q.imageChoices && (
          <div className="grid grid-cols-2 gap-2.5">
            {options.map((o, i) => {
              const state = !revealed
                ? "border-line hover:border-accent/60"
                : o === q.answer
                  ? "border-ok ring-2 ring-ok"
                  : o === picked
                    ? "border-ng ring-2 ring-ng"
                    : "border-line opacity-50";
              return (
                <button
                  key={o}
                  type="button"
                  disabled={revealed}
                  onClick={() => pick(o)}
                  aria-label={revealed ? o : `選択肢${i + 1}`}
                  className={`relative overflow-hidden rounded-2xl border-2 bg-surface p-1.5 text-left transition-colors ${state}`}
                >
                  <span className="absolute top-2 left-2 z-10 flex size-6 items-center justify-center rounded-full bg-ink/70 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element -- 静的書き出しのため next/image は使わない */}
                  <img src={q.imageChoices![o].src} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-xl object-contain bg-surface-2" />
                  {revealed && (
                    <span className="mt-1 block text-center text-sm font-bold">
                      {o}
                      <span className="block text-[10px] font-normal text-muted">{q.imageChoices![o].credit}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {options && !q.imageChoices && (
          <div className="grid gap-2 sm:grid-cols-2">
            {options.map((o, i) => {
              const state = !revealed
                ? "border-line hover:border-accent/60"
                : o === q.answer
                  ? "border-ok bg-ok/10 text-ok"
                  : o === picked
                    ? "border-ng bg-ng/10 text-ng"
                    : "border-line opacity-50";
              return (
                <button
                  key={o}
                  type="button"
                  disabled={revealed}
                  onClick={() => pick(o)}
                  className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 bg-surface px-4 py-3 text-left font-semibold transition-colors ${state}`}
                >
                  <span className="text-sm text-muted tabular-nums">{i + 1}</span>
                  <span>{o}</span>
                </button>
              );
            })}
          </div>
        )}

        {writing && !revealed && <WritingPad strokes={strokes} onChange={setStrokes} />}

        {revealed && (
          <Explanation
            q={q}
            strokes={writing ? strokes : undefined}
            verdict={
              mapVerdict ? MAP_VERDICT[mapVerdict] : options ? (correct ? "正解！" : "ざんねん") : undefined
            }
            note={mapTask && pin ? mapFeedback(mapTask, pin) : undefined}
          />
        )}
      </article>

      {/* マウスのある端末（PC）だけ */}
      <p className="hidden text-center text-xs text-muted pointer-fine:block">
        {looking
          ? "キーボード：Enter でいまの問題にもどる ／ Esc で終了"
          : mapTask
          ? "キーボード：Enter で決定・次へ（正解のとき 2 で「まぐれ」） ／ F でお気に入り ／ Esc で終了"
          : options
          ? "キーボード：1〜4 で選ぶ ／ Enter で次へ（正解のとき 2 で「まぐれ」） ／ F でお気に入り ／ Esc で終了"
          : writing
          ? "答えを書いてから Space で答え ／ 1・2・3 で 〇・△・× ／ F でお気に入り ／ Esc で終了"
          : "キーボード：Space で答え ／ 1・2・3 で 〇・△・× ／ F でお気に入り ／ Esc で終了"}
      </p>

      {/* 答える操作は画面の下に固定（4択は選択肢を押すので、答える前は出さない） */}
      {(revealed || !options) && (
        <BottomBar>
          {looking ? (
            <BarButton onClick={() => lookBack(false)}>いまの問題にもどる →</BarButton>
          ) : revealed ? (
            <div className="space-y-2">
              {/* 地図は大きいので、答えと判定を帯にも出す（解説までスクロールしなくてよいように） */}
              {mapVerdict && (
                <p className="text-center text-sm font-bold">
                  <span className={VERDICT_TEXT[mapVerdict]}>{MAP_VERDICT[mapVerdict]}</span>　答え：{q.answer}
                </p>
              )}
              <GradeButtons self={!auto} correct={correct} onGrade={grade} />
            </div>
          ) : mapTask ? (
            <BarButton disabled={!pin} onClick={() => setRevealed(true)}>
              けってい
            </BarButton>
          ) : (
            <BarButton onClick={() => setRevealed(true)}>答えを見る</BarButton>
          )}
        </BottomBar>
      )}
    </div>
  );
}

type Answered = { id: string; revealed: boolean; picked: string | null; pin: LatLng | null; strokes: Stroke[] };

const MAP_VERDICT ={ ok: "正解！", close: "おしい！", ng: "ざんねん" };
const VERDICT_TEXT = { ok: "text-ok", close: "text-unsure", ng: "text-ng" };

function Explanation({ q, verdict, note, strokes }: { q: Question; verdict?: string; note?: string; strokes?: Stroke[] }) {
  const words = (q.kanjiWords ?? []).map((id) => KANJI_BY_ID.get(id)!).filter(Boolean);
  return (
    <div className="space-y-4 border-t border-line pt-5">
      <div>
        <div className="text-xs font-bold tracking-wider text-muted">{verdict ?? "答え"}</div>
        <div className="mt-1 text-2xl font-bold text-accent sm:text-3xl">{q.answer}</div>
        {q.altAnswers.length > 0 && (
          <div className="mt-1 text-sm text-muted">別解：{q.altAnswers.join("／")}</div>
        )}
        {note && <div className="mt-1 text-sm font-semibold text-muted">{note}</div>}
      </div>
      {strokes && (
        <div className="space-y-2">
          <div className="text-xs font-bold tracking-wider text-muted">きみの字とお手本を見くらべよう</div>
          <WritingPad strokes={strokes} readOnly />
          <ModelAnswer text={q.answer} mark={words.map((w) => w.chars).join("")} />
        </div>
      )}
      {q.kanjiNote && (
        <div className="rounded-xl bg-note px-4 py-3 text-sm text-note-ink">
          <span className="font-bold">漢字・読み注意　</span>
          {q.kanjiNote}
        </div>
      )}
      <KanjiWordNotes words={words.filter((w) => !q.kanjiNote?.includes(w.note))} />
      <div>
        <div className="text-xs font-bold tracking-wider text-muted">解説</div>
        <p className="mt-1 text-[15px] leading-relaxed">{q.explanation}</p>
        {q.source && !q.source.startsWith("要確認") && <p className="mt-2 text-xs text-muted">出典：{q.source}</p>}
      </div>
      {q.related && (
        <div>
          <div className="text-xs font-bold tracking-wider text-muted">あわせて確認</div>
          <ul className="mt-1 space-y-1.5">
            {q.related.map((id) => {
              const x = QUESTION_BY_ID.get(id);
              if (!x) return null;
              return (
                <li key={id} className="rounded-xl bg-surface-2 px-3 py-2 text-sm leading-relaxed">
                  {x.question}
                  <span className="ml-1 font-bold text-accent">→ {x.answer}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
