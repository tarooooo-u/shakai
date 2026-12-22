import type { Metadata } from "next";
import SansuApp from "@/components/sansu/SansuApp";

export const metadata: Metadata = {
  title: "算数ドリル",
  description: "図形（平面図形・立体図形）の必勝手筋と、入試の場合の数・速さ・時計算、2027年の数の性質。全部の問題を卒業するまで。",
};

export default function Page() {
  return <SansuApp />;
}
