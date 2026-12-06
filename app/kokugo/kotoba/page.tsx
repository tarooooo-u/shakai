import type { Metadata } from "next";
import KokugoApp from "@/components/kokugo/KokugoApp";

export const metadata: Metadata = {
  title: "国語ドリル｜ことば知識",
  description: "同じ漢字・表現技法・俳句と短歌・慣用句を4択で練習する。",
};

export default function Page() {
  return <KokugoApp initial={{ kind: "kotoba" }} />;
}
