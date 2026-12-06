import type { Metadata } from "next";
import KokugoApp from "@/components/kokugo/KokugoApp";

export const metadata: Metadata = {
  title: "国語ドリル｜語彙",
  description: "ことばの意味と使い方を4択で練習する。",
};

export default function Page() {
  return <KokugoApp initial={{ kind: "goi" }} />;
}
