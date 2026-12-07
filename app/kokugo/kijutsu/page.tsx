import type { Metadata } from "next";
import KokugoApp from "@/components/kokugo/KokugoApp";

export const metadata: Metadata = {
  title: "国語ドリル｜記述",
  description: "入試の記述問題を紙に書き、答えに入れたい要素が入ったかをチェックする。",
};

export default function Page() {
  return <KokugoApp initial={{ kind: "kijutsu" }} />;
}
