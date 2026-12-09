"use client";

// 社会の記述ドリル（要素チェック）。紙に書いた答えに、入れたい要素が入っているかを自分でチェックする。
// 問題は content/kijutsu/questions.json（scripts/build-kijutsu.mjs が data/kijutsu.generated.json にする）。すべて自作。
// 記録は kijutsu:v1（問題 id ごと）。〇＝要素と答えの形がぜんぶ入った、△＝半分以上、×＝半分より少ない
import { createProfileStore } from "./profiles";
import { isActive, needsReview, notRetired, withRetired, type QuestionRecord } from "./progress";
import { shuffle } from "./session";
import type { Category, Grade } from "./types";

/** 記述の型（入試でよく出る形） */
export const KIJUTSU_TYPES = ["資料を読む", "知識でなぜ", "身近なしくみ", "立場で説明", "言い切れない", "条件でしぼる"] as const;

export const KIJUTSU_TYPE_NOTE: Record<string, string> = {
  資料を読む: "表やグラフから「ちがい」「変化」を見つけ、それがなぜかを知識でつなぐ",
  知識でなぜ: "できごと・しくみの理由を、知っていることで説明する",
  身近なしくみ: "身のまわりの工夫が「だれの」「どんな困りごと」を減らすかを考える",
  立場で説明: "ある人の立場に立って、賛成・反対や考えを説明する",
  言い切れない: "「〜とは言い切れない」理由を、ほかの見方や例外で説明する",
  条件でしぼる: "「〜は除く」などの条件を守り、残る答えを見つける",
};

/** 資料（すべて自作。架空の町などのときは title にそう書く） */
export type KijutsuMaterial = {
  title?: string;
  text?: string;
  /** 表：1行目が見出し */
  table?: string[][];
  /** 箇条書き */
  items?: string[];
  /** 棒グラフ：rows は [見出し, 値, (2つ目の系列の値)…]。series は系列の名前（2つ以上のとき） */
  bars?: { unit?: string; series?: string[]; max?: number; rows: [string, ...number[]][] };
  note?: string;
};

export type KijutsuQuestion = {
  id: string;
  field: Category;
  unit: string;
  type: string;
  ask: string;
  material?: KijutsuMaterial;
  conditions: string[];
  elements: { role: string; text: string }[];
  /** 答えの形（文の終わり・字数・指定語句）。要素といっしょに〇×をつける */
  form: string;
  example: string;
  note: string;
  related: string[];
};

export type KijutsuRecord = QuestionRecord & { got?: number };
export type KijutsuProgress = Record<string, KijutsuRecord>;

const store = createProfileStore<KijutsuProgress>("kijutsu:v1", {}, "entries");

export const useKijutsuProgress = store.use;

export const retireKijutsu = (id: string, on: boolean) => store.set(withRetired(store.get(), id, on));

export const kijutsuGrade = (got: number, n: number): Grade => (got >= n ? "ok" : got * 2 >= n ? "unsure" : "ng");

export function recordKijutsu(id: string, got: number, n: number) {
  const grade = kijutsuGrade(got, n);
  const current = store.get();
  const prev = current[id] ?? { ok: 0, unsure: 0, ng: 0, streak: 0 };
  store.set({
    ...current,
    [id]: { ...prev, grade, [grade]: prev[grade] + 1, streak: grade === "ok" ? prev.streak + 1 : 0, last: Date.now(), got },
  });
}

/** 解く問題を選ぶ：確認の時期が来たもの → まだ解いていない／卒業していないもの（ランダム）。n 問まで */
export function pickKijutsu(list: KijutsuQuestion[], progress: KijutsuProgress, n = 5) {
  const all = list.filter((q) => notRetired(progress[q.id]));
  const review = all.filter((q) => needsReview(progress[q.id]));
  const active = shuffle(all.filter((q) => isActive(progress[q.id]) && !review.includes(q)));
  return [...review, ...active].slice(0, n).map((q) => q.id);
}
