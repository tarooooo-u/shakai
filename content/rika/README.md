# 理科の問題データ

社会（`content/` の直下）とは別。`npm run questions` で `scripts/rika/build-questions.mjs` が検証し、`data/rika/questions.generated.json`（git 管理外）を作る。

## ファイル

- `questions/biology.csv`（生物・id `b0001`〜）／`earth.csv`（地学・`e0001`〜）／`chemistry.csv`（化学の一部・`c0001`〜）
- `units.json` … 分野ごとの単元。単元を足したら `unit-groups.json`（ダッシュボードの小見出し）にも入れる

## 列

社会の CSV（`content/README.md`）と同じ書き方。都道府県・地図・時事テーマの列はない。

| 列 | 書き方 |
|---|---|
| id | 分野の頭文字＋4けた。各CSVの最大値の次から。既存の id は変えない |
| 単元 | `units.json` のどれか |
| 分類 | 任意（こん虫・岩石 など） |
| 難易度 | 基本／標準／発展／最難関 |
| 学年 | 4／5／6 か空欄 |
| 問題・答え・別解 | 別解は `|` 区切り |
| 誤答選択肢 | `|` 区切りで3つ以上。同じ種類で、まぎらわしいもの |
| 解説・漢字注意 | |
| 画像 | `img:名前`（写真1枚を見せる。「写真の鳥を何というか」など）、`imgs:名前\|名前\|…`（2〜6枚にア・イ・ウ…を付けて並べる）、`choices`（答えと誤答選択肢を写真で並べて選ぶ。いつも4択で出す。「冬鳥はどれか」「秋の七草ではないものはどれか」など）。名前は `images.csv` の「名前」 |
| タグ | `|` 区切り。写真を使う問題（画像列がある問題）には必ず `写真` を入れる（サイドバーの「写真・絵で答える」に集まる。付け忘れは `npm run questions` がエラーにする） |
| 出典メモ・確認・参考過去問 | 社会と同じ。確認は保護者が `済` にする |
| 出題形式 | 選択肢を見ないと答えられない問題は `4択のみ` |

CSV は UTF-8（BOM付き）・CRLF。

## 写真（`images.csv`）

- `npm run rika:images` で Wikimedia Commons から取って `public/images/rika/` に保存し、出典を `images.csv` に書く（社会の `npm run images` とは別）。取るものは `scripts/rika/fetch-images.mjs` の SUBJECTS に書く
- パブリックドメイン／CC0／CC BY／CC BY-SA のみ。取ったら1枚ずつ目で確かめる（絵・葉や実だけ・別の種類のことがある）。合わないときは `npm run rika:images -- --find 学名 flower` で候補をさがし、SUBJECTS に `file:` で書く
- 写真で見分けにくい組み合わせ（カッコウとホトトギス、ハルジオンとヒメジョオンなど）は、同じ問題の選択肢に入れない
- 問題で使っている写真は、理科の「画像・データの出典」ページに自動で出る

## データシート（`sheets/*.json`）

表の一部を赤い紙でかくし、タップでめくる（社会のデータシートと同じ使い方。部品・記録は別）。サイドバーの「データ」から開く。ふだんの出題には出ない。`npm run questions` で `scripts/rika/build-sheets.mjs` がチェックして `data/rika/sheets.generated.json` を作る。

- 1枚＝1ファイル。項目：`id`（英小文字・数字・`-`。**変えない**。学習記録のキー）・`title`・`category`（biology / earth / chemistry）・`unit`（`units.json` の単元）・`note`（画面に出る説明。任意）・`columns`（表の見出し。左から）・`rows`（1行＝columns と同じ数のマス。左はしは行の名前で、シートの中で重ねない）・`modes`・`source`（出典。画面に出る）
- `modes` はかくし方：`{ "id": "rock", "label": "岩石の名前をかくす", "cols": [3, 4, 5] }`。`cols` はかくす列の番号（0 が左はし）。空のマス（`""`）はかくさない
- 記録は「シートid@かくし方」ごとの × の一覧（`rika-sheets:v1`）。行の名前・列の見出しを変えると、そのマスの × は消える
- 文・表は自作。統計の数字を入れるときは元の統計から取り、`source` に出典と年を書く

## 考え方の道すじ（入試の大問）

入試の大問を、線を引く所 → 考えること → 答え → 確かめ方の順にたどる。過去問のページ画像をふくむので、正本は `private/rika/michi/`（git 管理外）。

1. ページの画像：`python -I scripts/rika/michi-pages.py <問題PDF> private/rika/michi/pages/<学校>-<年> --first <冊子1ページ目のある見開き> --last <最後の見開き>`（横向きの見開きスキャン用。1ページずつのスキャンは `--single --start <印刷された番号>` をつけ、JSON の一番上に `page` を書く。スクリプトの説明を見る）
2. **解答を見る前に全部解き**、解答と照らしてから道すじを書く：`private/rika/michi/<学校>-<年>.json`（見本は `shibumaku-2024.json`）
   - 大問：`minutes`（めやす）・`start`（この大問の入り方）・`pages`（冊子のページ）
   - 小問 items：`rank`（A 取る・B できれば・C あとまわし。推定）・`min`・`answer`・`trap`（気をつけること）・`steps`
   - 手 steps：`t`（line 線を引く・think 考える・calc 計算する・check 確かめる）・`ask`（めくる前に出す問い）・`say`（めくると出る文。`**太字**` が使える）
   - `look`：問題のページの一部。`p` ページ、`y` 切り抜く高さ、`marks` 赤い線 [左, 高さ, 右]。位置は見開きを 130dpi の画像にしたときの点（右のページは x が 1030 から）
   - `fig`：自作の図の名前（`scripts/rika/michi-figures.mjs`）
   - 文章はすべて自作。試験中に本当にできる手だけを書く（解答から逆にたどった手や、習っていない式を入れない）
3. `npm run rika:michi` でチェックを通し、赤い線の位置を画面で確かめる
4. 本番へは `npm run rika:upload`（保護者に確認してから）
