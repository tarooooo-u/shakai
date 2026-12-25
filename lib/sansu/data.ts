"use client";

import { useEffect, useState } from "react";

// 算数（図形・場合の数・速さ・時計算・水槽・規則性・条件整理・数の性質）のデータ。scripts/sansu/build-zukei.mjs が算数マスターの md から作る。
// 本番：functions/api/sansu/[[path]].ts が D1・R2 から返す（ログインした人だけ）。手元（npm run dev）：public/api/sansu/ のコピー。

export type UnitId = "heimen" | "rittai" | "baai" | "hayasa" | "tokei" | "suiso" | "heimen-nyushi" | "rittai-nyushi" | "jouken" | "seishitsu";
/** 問題集（必勝手筋）の難易度 A〜D と、入試の問題など */
export type Level = "A" | "B" | "C" | "D" | "入試";

export type Entrance = {
  no: number;
  /** ①〜⑦ */
  mark: string;
  name: string;
  /** 自分への問いかけ（太字の部分） */
  question: string;
  /** 最初の一手 */
  first: string;
  /** きっかけの言葉 */
  cues: string;
};

export type ZukeiUnit = { id: UnitId; name: string; entrances: Entrance[]; /** 解き方のまとめ（HTML。算数マスターの METHOD.md。ある単元だけ） */ method?: string };

export type ZukeiCard = {
  id: string;
  unit: UnitId;
  level: Level;
  /** 出典（例「平面図形B 25-8」「駒場東邦 2019年 大問4」） */
  source: string;
  /** 問題の名前。入口のヒントになるので、答えを見るまでは出さない */
  title: string;
  /** メインの入口 */
  main: string;
  /** 入口（先頭がメイン） */
  entrances: string[];
  techniques: string[];
  // 以下は HTML（算数マスターの md を、ビルドで変換したもの）
  problem: string;
  cue: string;
  first: string;
  flow: string;
  answer: string;
  point: string;
};

export type ZukeiData = { levels: Level[]; units: ZukeiUnit[]; cards: ZukeiCard[] };

export const LEVEL_LABEL: Record<Level, string> = { A: "A", B: "B", C: "C", D: "D", 入試: "入試" };
export const LEVEL_NOTE: Record<Level, string> = {
  A: "基本",
  B: "標準",
  C: "応用",
  D: "最難関",
  入試: "入試の問題など",
};

export type DataState = { status: "loading" } | { status: "error" } | { status: "ok"; data: ZukeiData };

let cache: Promise<ZukeiData> | null = null;

function load(): Promise<ZukeiData> {
  if (!cache) {
    cache = fetch("/api/sansu/zukei.json").then((r) => {
      if (!r.ok) throw new Error(`${r.status}`);
      return r.json();
    });
    cache.catch(() => (cache = null));
  }
  return cache;
}

export function useZukei(): DataState {
  const [state, setState] = useState<DataState>({ status: "loading" });
  useEffect(() => {
    let alive = true;
    load().then(
      (data) => alive && setState({ status: "ok", data }),
      () => alive && setState({ status: "error" }),
    );
    return () => {
      alive = false;
    };
  }, []);
  return state;
}
