import type { ReactNode } from "react";
import { Section } from "../ui";

/**
 * 渋幕対策（メニュー「入試の問題」）：渋幕の理科で点を落とさないための読みもの。
 * 一次の過去問（2019〜2026年度）を読んでまとめた。文章はすべて自作で、入試の問題文・図は入れない。
 */

/** 理科（75点満点）の平均点。学校が公表した一次の結果 */
const SCORES = [
  { year: 2020, all: 48.9, pass: 57.1 },
  { year: 2021, all: 38.3, pass: 46.7 },
  { year: 2022, all: 42.8, pass: 50.3 },
  { year: 2023, all: 35.1, pass: 42.5 },
  { year: 2024, all: 31.2, pass: 38.0 },
  { year: 2025, all: 39.5, pass: 46.0 },
  { year: 2026, all: 45.4, pass: 53.9 },
];

const TIMELINE = [
  { time: "はじめの1〜2分", text: "最後のページまでめくる。大問の数と分野を見て、やりやすい大問から解く順番を決める。" },
  { time: "大問1つ 10分まで", text: "時間が来たら、とちゅうでも印をつけて次の大問へ。大問が3つの年は13分まで。" },
  { time: "1分 手が止まったら", text: "その小問は飛ばす。ただし次の小問は必ず見る。前の答えを使わずに解けることがある。" },
  { time: "終わりの3〜5分", text: "空らん・単位・選ぶ数・「小数第1位まで」などの指定だけを見直す。新しい難問には手を出さない。" },
];

const POINTS: { title: string; body: string; example: string }[] = [
  {
    title: "あとで使う数字だけは、その場で確かめる",
    body: "前の答えを使って次を解く問題が多い。はじめの数字をまちがえると、続けて3問くらい落とす。式を作ったら、グラフや表の「別の点」を入れて合うか見る。",
    example: "2026年度 大問1：空気の体積と力の式。グラフの別の点を1つ入れれば、数秒で確かめられた。",
  },
  {
    title: "「2つ選べ」「すべて選べ」は、証拠を指させるものだけ選ぶ",
    body: "実験や本文について聞かれたら、どこからそう言えるか、本文・表・グラフを指でさせるものだけを選ぶ。「ありそうな話だけれど、この実験では調べていない」がいちばん多いわな。「だけ」「いつも」「必ず」にも気をつける。",
    example: "2025年度は、この形が7問もあった。",
  },
  {
    title: "聞かれているものを、もう一度見てから答えを書く",
    body: "計算は合っているのに、ちがうものを答えてしまう失点が起こりやすい。直径か半径か、地面からか中心からか、押す力か引く力か、合計か増えた分かを、書く前に見る。",
    example: "2025年度 大問1：「地面からの高さ」なので、最後に地球の半径を引く。",
  },
  {
    title: "後ろにある、やさしい大問を必ず取る",
    body: "大問はやさしい順に並んでいない。前の大問でねばりすぎて、取れる問題を読まずに終わるのがいちばんもったいない。",
    example: "2024年度：重い大問1・2のあとに、太陽の動きと時計の取りやすい大問3があった。",
  },
];

const EXPERIMENT: { ask: string; answer: string; seen?: string }[] = [
  { ask: "変えていないものも、わざわざ用意するのはなぜ？", answer: "調べたいこと以外の条件をそろえて、ちがいの原因が1つに決まるようにするため。", seen: "2025 大問2" },
  { ask: "10往復の時間をはかって10で割るのはなぜ？", answer: "ストップウォッチを押すときのずれが、1往復あたりでは小さくなるから。", seen: "2025 大問3" },
  { ask: "重さをはかる前に、容器の中をあおぐのはなぜ？", answer: "発生した気体が中に残っていると、その重さもふくまれてしまうから。空気に入れかえる。", seen: "2025 大問4・2026 大問2" },
  { ask: "観察の記録に足りないものは？", answer: "実験する前のようす。前がわからないと、どう変わったかが言えない。", seen: "2024 大問2" },
  { ask: "2つの仮説のどちらが正しいか調べるには？", answer: "2つの仮説で結果がちがってくる条件を選んで実験する。まだ試していない条件で調べるのがこつ。", seen: "2024 大問4" },
  { ask: "変化が小さくて、はかれないときは？", answer: "変化が小さすぎて読み取れない、と理由を書く。量をふやす・長い時間はかるなど、変化を大きくする工夫を考える。", seen: "2019 大問1" },
  { ask: "同じ実験を何回もくり返すのはなぜ？", answer: "たまたま出た結果かどうかを見分けるため。平均すると、ずれの影響も小さくなる。" },
];

const THINKING: { title: string; body: string }[] = [
  { title: "2倍・半分を試す", body: "片方が2倍のとき、もう片方が2倍なら比例、半分なら反比例。どちらでもなければ、何かを足したり引いたりすると比例・反比例にならないか考える。" },
  { title: "折れ曲がるところをさがす", body: "増えていたものが止まったら、片方を使い切ったということ。折れ曲がるところは、はかった点と点の間にあることが多い。「1gあたり」で割って求める。" },
  { title: "光と影は、三角形の相似", body: "光の線を定規で引いて、はしとはしを結ぶ。日食・月食・木もれ日・鏡も、図にすれば算数の問題になる。" },
  { title: "「1つだけちがう」ものを比べる", body: "表は、条件が1つだけちがう2つの列をさがして比べる。2つちがうものを比べても、原因は決められない。" },
  { title: "新しい言葉は、本文の説明に線を引く", body: "習っていない言葉が出たら、意味は本文に書いてあることが多い。「何を何で割った割合か」まで線を引く。知らなくてもあわてない。" },
  { title: "単位をそろえてから計算する", body: "cmとm、gとkg、分と秒と時間。計算の前に、答える単位へそろえる。" },
];

const CHECK = [
  "前の大問で時間を使いすぎていないか",
  "選ぶ数（1つ・2つ・すべて）は合っているか",
  "単位、小数・整数の指定は合っているか",
  "聞かれているもの（直径・半径・差・合計）を答えているか",
  "理由の文は「〜から。」「〜ため。」で終わっているか",
  "空らんはないか（記号と短い文は、まよっても必ず書く）",
];

function Card({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-line bg-surface p-4">{children}</div>;
}

export default function RikaShibumaku() {
  return (
    <div className="space-y-8 leading-relaxed">
      <header>
        <p className="text-sm text-muted">入試の問題</p>
        <h1 className="text-2xl font-bold">渋幕対策</h1>
        <p className="mt-1 text-sm text-muted">一次の過去問から見つけた、点を落とさないためのポイント。45分・75点満点。</p>
      </header>

      <div className="rounded-2xl border border-accent/40 bg-accent/8 p-4">
        <h2 className="font-bold text-accent">いちばん大事な3つ</h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 font-bold">
          <li>全部は解かない。取れる問題を全部取る。</li>
          <li>知らない話が出ても、答えの手がかりは本文と図にある。</li>
          <li>大問1つに10分まで。止まったら次へ。</li>
        </ol>
      </div>

      <Section title="何点取ればいい？">
        <Card>
          <p className="text-sm">
            合格した人の平均は、年によって38点から57点まで変わる。<b>むずかしい年は、半分取れれば合格者の平均くらい。</b>
            「むずかしい」と感じたら、みんなもむずかしい。あわてずに取れるところを集めよう。
          </p>
          <table className="mt-3 w-full text-sm tabular-nums">
            <thead>
              <tr className="border-b border-line text-xs text-muted">
                <th className="py-1.5 text-left font-bold">年度（一次）</th>
                <th className="py-1.5 text-right font-bold">受けた人の平均</th>
                <th className="py-1.5 text-right font-bold">合格した人の平均</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {SCORES.map((s) => (
                <tr key={s.year}>
                  <td className="py-1.5">{s.year}</td>
                  <td className="py-1.5 text-right">{s.all.toFixed(1)}</td>
                  <td className="py-1.5 text-right font-bold">{s.pass.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted">学校が公表した入試結果から。2つの平均の差は、どの年も6.5〜8.5点。</p>
        </Card>
      </Section>

      <Section title="45分の使い方">
        <ol className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {TIMELINE.map((t) => (
            <li key={t.time} className="px-4 py-3 sm:flex sm:gap-4">
              <div className="shrink-0 font-bold text-accent sm:w-40">{t.time}</div>
              <div className="text-sm">{t.text}</div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="読み方は、問題の形で変える">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Card>
            <h3 className="font-bold">短い説明 → 問い → 説明 → 問い</h3>
            <p className="mt-1 text-sm">
              この形が多い。<b>前から順に読んで、すぐ解く。</b>先に全部の問いを読まなくてよい。条件と数字に線を引きながら進む。
            </p>
          </Card>
          <Card>
            <h3 className="font-bold">長い文章 → 最後に問いがまとまる</h3>
            <p className="mt-1 text-sm">
              <b>先に問いをざっと見る。</b>何をさがすかを決めてから本文を読み、関係するところに（1）（2）と番号を書いておく。
            </p>
          </Card>
        </div>
      </Section>

      <Section title="点を落とさない4つのポイント">
        <ol className="space-y-2.5">
          {POINTS.map((p, i) => (
            <li key={p.title} className="flex gap-3 rounded-2xl border border-line bg-surface p-4">
              <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-ink">
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="font-bold">{p.title}</h3>
                <p className="mt-1 text-sm">{p.body}</p>
                <p className="mt-1.5 text-xs text-muted">{p.example}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="実験の「なぜ？」は型で答える">
        <p className="mb-2.5 text-sm">渋幕は「なぜその操作をするのか」をよく聞く。問いを見て、答えを自分で言ってから下を読もう。</p>
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {EXPERIMENT.map((e) => (
            <li key={e.ask} className="px-4 py-3">
              <h3 className="font-bold">{e.ask}</h3>
              <p className="mt-1 text-sm">{e.answer}</p>
              {e.seen && <p className="mt-1 text-xs text-muted">にた問い：{e.seen}</p>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="はじめて見る問題の考え方">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {THINKING.map((t) => (
            <Card key={t.title}>
              <h3 className="font-bold">{t.title}</h3>
              <p className="mt-1 text-sm">{t.body}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="計算・グラフ・記述の書き方">
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface text-sm">
          <li className="px-4 py-3">
            <b>計算：</b>最近の解答用紙には、式を書くらんが見当たらない。答えの数字だけで決まるので、けた数と単位を確かめてから書く。
          </li>
          <li className="px-4 py-3">
            <b>グラフ・図：</b>2019〜2026年度の8回のうち6回、グラフや図をかく問題が出た。点を先に打ち、まっすぐか曲線か、どこで折れ曲がるかを決めてから線を引く。
          </li>
          <li className="px-4 py-3">
            <b>記述：</b>「何が → どうなって → だからどうなる」を1つの文にする。比べる問題は、両方のことを書く。指定された言葉は必ず使う。
          </li>
        </ul>
      </Section>

      <Section title="練習のしかた">
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface text-sm">
          <li className="px-4 py-3">
            <b>ふだん：</b>大問1つを10分で解く。時間が来たら色を変えて続きを解き、「時間内の点」と「時間があれば取れた点」を分ける。
          </li>
          <li className="px-4 py-3">
            <b>直すとき：</b>まちがいに印をつける。<b>知</b>（知らなかった）・<b>読</b>（読み落とした）・<b>計</b>（計算や写しまちがい）・<b>時</b>（時間切れ）。いちばん多い印から直す。
          </li>
          <li className="px-4 py-3">
            <b>解説を読む前に：</b>本文のどの1文・どの図が手がかりだったかをさがす。
          </li>
        </ul>
      </Section>

      <Section title="出す前の見直し">
        <ul className="space-y-1.5 rounded-2xl border border-line bg-surface p-4 text-sm">
          {CHECK.map((c) => (
            <li key={c} className="flex gap-2">
              <span aria-hidden="true" className="text-accent">
                □
              </span>
              {c}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
