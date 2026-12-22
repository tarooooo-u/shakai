# 国語「考え方の道すじ」の作り方

入試の記述を、設問を分ける → 使う範囲 → 線を引く → 言いかえる → 組み立てる → 見直す の順に1手ずつたどり、最後に部品ごとの点で自分で採点する（メニュー「入試の問題」、`/kokugo/michi`）。

- 正本は `private/kokugo/michi/<学校>-<年>.json` と `pages/<学校>-<年>/p01.jpg …`。**過去問の画像と本文の引用をふくむので git に入れない**
- 文章（問いかけ・説明・部品・解答例）はすべて自作。塾の先生の解説は、考え方と点の目安だけを参考にし、文は写さない。先生の名前も入れない
- 先生の解説と市販の解答がちがうときは、先生の考え方を優先する
- 解説のない年を作るときは、解答を見る前に自分で解く

## 手順

1. `python -I scripts/kokugo/michi-pages.py <PDF> private/kokugo/michi/pages/<学校>-<年> --sheets 1-5 --skip 0 9`
2. `private/kokugo/michi/tools/`：`cols.py` で縦書きの行の位置を測り、`kaisei-2019.py`（JSON を作った見本。行の番号と文字列から線の位置を計算する）をまねて JSON を作る
3. `overlay.py` で赤線を重ねた画像を出し、全ページを目で見る（傍線の番号やふりがなで1文字ぶんずれやすい）
4. `npm run kokugo:michi`（点の合計が満点と合うか、線が切り抜きの中かも確かめる）
5. 本番へは `npm run kokugo:michi:upload`（D1・R2 へ書くので、保護者に確認してから）

## JSON

- 位置は見開きを 130dpi にしたときの点。`page`＝1ページの切り取り（奇数ページは `left`、偶数ページは `right` から始まる）
- 小問：`label`・`lines`（解答らんの大きさ）・`min`（めやすの分）・`steps`・`elements`・`example`・`trap`
- 手（`steps`）：`t`（split／range／line／think／reword／build／check）・`ask`（問いかけ。`**` は使えない）・`say`（説明。`**太字**`）・`look`（切り抜き。何か所でもよい）
- `look`：`p`（ページ）・`x`（左, 右）・`y`（上, 下）・`marks`（線。[横, 上, 下]。文字の中心より 13 右）。前後の行も入れて3行以上にする
- 部品（`elements`）：`role`・`text`・`pt`（点の目安）・`ok`（別の言い方でもよい例）
- 解答例は、解答らんの1行＝35〜40字に収める
- 記録は `kokugo-michi:v1` の「kaisei-2019-1@問一」（8割以上〇、半分以上△。`got` が点）
