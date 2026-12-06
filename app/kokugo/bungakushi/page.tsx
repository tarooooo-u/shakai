import type { Metadata } from "next";
import KokugoApp from "@/components/kokugo/KokugoApp";

export const metadata: Metadata = {
  title: "国語ドリル｜文学史",
  description: "作品と作者、書かれた時代を4択で練習する。",
};

export default function Page() {
  return <KokugoApp initial={{ kind: "bungaku" }} />;
}
