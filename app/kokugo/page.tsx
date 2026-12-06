import type { Metadata } from "next";
import KokugoApp from "@/components/kokugo/KokugoApp";

export const metadata: Metadata = {
  title: "国語ドリル",
  description: "入試の選択肢の迷う2択、ことば知識・語彙・文学史の一問一答。",
};

export default function Page() {
  return <KokugoApp />;
}
