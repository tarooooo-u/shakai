import type { Metadata } from "next";
import KokugoApp from "@/components/kokugo/KokugoApp";

export const metadata: Metadata = {
  title: "国語ドリル｜考え方の道すじ",
  description: "入試の記述問題を、設問の分け方・線を引く所・組み立て方の順に1手ずつたどる。",
};

export default function Page() {
  return <KokugoApp initial={{ kind: "michi" }} />;
}
