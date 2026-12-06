import type { Metadata } from "next";
import KokugoApp from "@/components/kokugo/KokugoApp";

export const metadata: Metadata = {
  title: "国語ドリル｜迷う2択の見分け方",
  description: "入試の選択肢問題で、正解とまぎらわしい選択肢を見分ける練習。",
};

export default function Page() {
  return <KokugoApp />;
}
