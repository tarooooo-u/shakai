import type { Metadata } from "next";
import BungakuApp from "@/components/kokugo/BungakuApp";

export const metadata: Metadata = {
  title: "国語ドリル｜文学史",
  description: "作品と作者、書かれた時代を4択で練習する。",
};

export default function Page() {
  return <BungakuApp />;
}
