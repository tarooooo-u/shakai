import type { Metadata } from "next";
import GoiApp from "@/components/kokugo/GoiApp";

export const metadata: Metadata = {
  title: "国語ドリル｜語彙",
  description: "ことばの意味と使い方を4択で練習する。",
};

export default function Page() {
  return <GoiApp />;
}
