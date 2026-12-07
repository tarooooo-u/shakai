import type { RuleId } from "./rules";

// 国語（過去問の選択肢）のデータの形。scripts/kokugo/build-kokugo.mjs が作る。
// 過去問の本文・選択肢をふくむので、git には入れない（/api/kokugo/*.json から読む）。

export type KokugoOption = { label: string; text: string };

export type KokugoQuestion = {
  /** 例 kaijo-2026-1-1-2（学校-年-回-大問-問） */
  id: string;
  q: number;
  /** 設問文 */
  ask: string;
  /** 傍線部の文 */
  line: string;
  /** 本文の中の傍線部の位置 [start, end)。見つからなければ null */
  span: [number, number] | null;
  /** 正解とわなの2つ（記号の順） */
  options: KokugoOption[];
  answer: string;
  trap: string;
  /** わなのダメな部分（わなの文の一部） */
  bad: string[];
  types: RuleId[];
  note: string;
  check?: string;
};

/** 記述の答えに入れたい「要素」。role＝要素の種類（理由・気持ち・言いかえ など） */
export type KijutsuElement = { role: string; text: string; hint?: string };

/** 記述（要素チェック）の1問。要素・解答例・解説は自作の文 */
export type KijutsuQuestion = {
  /** 例 shibumaku-2025-1-2-4（学校-年-回-大問-問） */
  id: string;
  q: number;
  ask: string;
  line: string;
  span: [number, number] | null;
  /** 字数・範囲・文末などの条件 */
  conditions: string[];
  elements: KijutsuElement[];
  /** 答えの形（文の終わり・字数・範囲など）。要素といっしょに〇×をつける */
  form: string;
  example: string;
  note: string;
};

export type KokugoPart = { no: number; kind: string; lead: string; text: string; questions: KokugoQuestion[]; kijutsu?: KijutsuQuestion[] };

export type KokugoTest = { id: string; school: string; year: number; round: number; label: string; parts: KokugoPart[] };

export type KokugoIndex = {
  schools: {
    id: string;
    name: string;
    tests: { id: string; year: number; round: number; label: string; parts: { no: number; kind: string; title: string; ids: string[] }[] }[];
  }[];
  questions: { id: string; test: string; types: RuleId[] }[];
  /** 記述ドリルの問題（n＝チェックの数：要素＋答えの形） */
  kijutsu?: { id: string; test: string; part: number; q: number; n: number }[];
};

/** 解くときの1問（どの試験・大問の問題か） */
export type KokugoItem = { test: KokugoTest; part: KokugoPart; question: KokugoQuestion };
export type KijutsuItem = { test: KokugoTest; part: KokugoPart; question: KijutsuQuestion };

export const KANSUJI = ["", "一", "二", "三", "四"];

/** 1〜19 を漢数字に（問一・問十二） */
export function kanjiNum(n: number) {
  const d = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  return n < 10 ? d[n] : `十${d[n - 10]}`;
}
