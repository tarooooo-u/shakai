@AGENTS.md

# 社会ドリル

中学受験（最難関志望の小6）向け、社会の学習アプリ。将来は一般公開・マネタイズ予定（ログイン・Stripe）。

- 社会（`/shakai`）と理科（`/rika`）は完全に別：画面・問題・学習記録・色を共有しない。共通なのはプロフィール・同期・卒業のしくみ（`lib/progress.ts` の statusOf など）だけ（`lib/subjects.ts`）
  - 入口（`/`、`components/Entry.tsx`）で「だれがやる？」→ その人が最後に使った教科へそのまま入る（プロフィールごとに `subject:v1` に保存・同期）。メニューの「⇄ 教科」で教科を選ぶ画面へ
  - 社会のコードは今まで通り `components/`・`lib/`・`content/`・`scripts/` の直下。理科は各フォルダの `rika/`（`components/rika/`・`lib/rika/`・`content/rika/`・`data/rika/`・`scripts/rika/`）。理科から社会の部品・データを読まない
  - 理科の記録の名前には `rika-` をつける（`rika-progress:v1`）。社会の記録の名前（`progress:v2` など）は変えない
  - 理科は生物401問・地学254問・化学104問。写真問題（タグ「写真」）289問はサイドバーの「テーマ → 写真・絵で答える」に分野をまたいで集まる。データシート（赤シート式の表）27枚は `content/rika/sheets/`（`components/rika/RikaSheets.tsx`）。単元を押すとカードか4択で解く（`components/rika/RikaQuiz.tsx`。社会の Quiz とは別）。メニュー「入試の問題 → 渋幕対策」は読みもの（`components/rika/RikaShibumaku.tsx`。自作の文だけで、記録はない）。「入試の問題 → 考え方の道すじ」は入試の大問を、線を引く所・考えること・確かめ方の順に1手ずつたどる（`components/rika/RikaMichi.tsx`・`lib/rika/michi.ts`・`scripts/rika/build-michi.mjs`。正本は `private/rika/michi/`、問題の画像をふくむので git に入れない。本番は `functions/api/rika/[[path]].ts`、入れるのは `npm run rika:upload`（保護者に確認してから）。記録は `rika-michi:v1` の「shibumaku-2024-1@(2)①」。作り方は `content/rika/README.md`）。問題・写真の書式は `content/rika/README.md`（写真は `npm run rika:images`）
- 国語（`/kokugo`）は理科と同じく左のメニュー（`components/kokugo/KokugoSidebar.tsx`）で、ダッシュボード・迷う2択・一問一答（ことば知識・語彙・文学史）を1つの画面（`KokugoApp`）で切りかえる。`/kokugo/goi` などは同じ画面をその画面から開く。一問一答の4択は `components/kokugo/ChoiceQuiz.tsx`（✕ 終了・← 前へ・☆・もう出さない）。☆は `kokugo-favorites:v1`（「ドリル:問題id」）
- 国語の「迷う2択」は入試の選択肢問題（正解とわなだけを出し、①どっち？②わなのおかしいところをタップ③決め手の型）。型（7つ）は `lib/kokugo/rules.ts`、コードは `components/kokugo/`・`lib/kokugo/`・`scripts/kokugo/`、記録は `kokugo-progress:v1`
  - **過去問の本文・選択肢は git に入れない**。下書き `private/kokugo/draft/<学校>-<年>-<回>.json`（`python -I scripts/kokugo/pdf-draft.py <PDF> <出力>`。文字の取れる PDF のみ）と、正解・わな・ダメな部分・型・解説 `private/kokugo/<学校>/<年>-<回>.json`（手で書く）から `npm run kokugo` が `public/api/kokugo/`（手元用・git 管理外）と `private/kokugo/upload.sql` を作る
  - 本番は `functions/api/kokugo/[file].ts` が D1 の `private_files` 表から返す（ログインした人だけ）。本番へ入れるのは `npm run kokugo:upload`（D1 へ書くので、保護者に確認してから）
  - 問題を足すときは、解答を見る前に解いてから正解と照らし、わな＝いちばん迷う不正解を選ぶ。「適当でないもの」「二つ選び」は入れない。解説は自作の短い文
  - 記述（要素チェック。メニュー「入試の問題」、`/kokugo/kijutsu`、`components/kokugo/KijutsuApp.tsx`）：同じ `private/kokugo/<学校>/<年>-<回>.json` の `kijutsu`（q・要素 elements［role・text・hint。1つの要素にポイントは1つ］・答えの形 form［文の終わり・条件］・解答例 example・解説 note・条件 conditions。すべて自作の文で、公式の解答は照らすだけ）。紙に書いてから要素と答えの形に〇×をつけ、ぜんぶ〇＝〇、半分以上＝△。要素の数は書く前には見せない。記録は `kokugo-kijutsu:v1`
  - 考え方の道すじ（メニュー「入試の問題」、`/kokugo/michi`、`components/kokugo/KokugoMichi.tsx`・`lib/kokugo/michi.ts`・`scripts/kokugo/build-michi.mjs`）：記述を、設問を分ける→線を引く→組み立てる の順に1手ずつたどり、部品ごとの点（塾の先生の目安）で自己採点する。正本は `private/kokugo/michi/`（問題の画像をふくむので git に入れない）。本番は `functions/api/kokugo-michi/[[path]].ts`、入れるのは `npm run kokugo:michi:upload`（保護者に確認してから）。記録は `kokugo-michi:v1`。作り方は `content/kokugo/michi.md`
  - 語彙（`/kokugo/goi`、渋幕対策とは別）：`content/kokugo/goi/list.csv`（保護者の語彙リスト Excel から `python -I scripts/kokugo/goi-import.py <xlsx>` で取りこむ。まだない語だけ足し、直した行は書きかえない）と `extra.csv`（物語のことば・まちがえやすい意味の追加分）。用例は語の入るところを ● にするか、文の中の形を 〔気をもん〕だ のように書く。記録は `kokugo-goi:v1`（「語id@imi／bun」）
  - 文学史（`/kokugo/bungakushi`）：`content/kokugo/bungaku/works.csv`・`authors.csv`。記録は `kokugo-bungaku:v1`
    - 師弟関係の図（メニュー「見て覚える」、`components/kokugo/LineageView.tsx`）：`content/kokugo/bungaku/lineage.json`（人ごとに name・desc・rel・children。説明は自作）。赤い紙でかくしてタップでめくる。記録は `kokugo-lineage:v1`（「図id@かくし方」ごとの × の一覧）
  - ことば知識（`/kokugo/kotoba`）：同じ漢字・同じ意味（kanji）・表現技法（hyogen）・俳句と短歌（haiku）・慣用句とことわざの□（kanyo）の4択。`content/kokugo/kotoba/questions.csv`（id `c001`〜。答え＋誤答3つ＋解説、すべて自作）。記録は `kokugo-kotoba:v1`
    - 季語は昔のこよみの季節（七夕・朝顔は秋）。誤答に正解とも言えるもの（「〜のように白いはだ」に体言止め など）を入れない
- 算数（`/sansu`）は図形（平面図形・立体図形）の「必勝手筋」ドリルと、場合の数（入試）・数の性質（自作の2027年の問題）（`components/sansu/`・`lib/sansu/`・`scripts/sansu/`）。左のメニューでダッシュボード・平面図形・立体図形・場合の数・規則性・条件整理・速さ・時計算・水槽・数の性質。「入試の問題」の下に平面図形（入試）・立体図形（入試）
  - 問題の正本は算数マスター（`../20261009_算数マスター` の `06_平面図形`・`07_立体図形`・`08_場合の数`・`01_数の性質`。`型一覧.md` と `問題/*.md`・`図/`）。単元を足すときは `scripts/sansu/build-zukei.mjs` の UNITS・`lib/sansu/data.ts` の UnitId・`SansuSidebar.tsx` に足すケアレスミス防止委員会と同じ md を読む。カードを直したら `npm run sansu`
  - 問題集（必勝手筋）のスキャン画像をふくむので **git にも静的ファイルにも入れない**。`scripts/sansu/build-zukei.mjs` が `public/api/sansu/`（手元用・git 管理外）と `private/sansu/upload.sql` を作る。本番は `functions/api/sansu/[[path]].ts` が JSON を D1（`private_files`）、画像を R2（`shakai-private` の `sansu/img/`）から返す（ログインした人だけ）。本番へ入れるのは `npm run sansu:upload`（保護者に確認してから）
  - 難易度は算数マスターの level（2〜5 → A〜D）。自作（source が「オリジナル」で始まる。数の性質の2027年の問題など）も level を使う。それ以外（駒東・渋幕の入試・親が持ってきた問題）は「入試」
  - 数の性質（2027年の問題）は問題文・解説すべて自作（X などで見たテーマだけ参考にし、問題文は写さない）。答えはプログラムで全部数えて確かめる
  - 開成・渋幕（2005〜2026年度）・海城②（2018〜2026年度。①は開成と同じ2月1日なので入れていない）の入試（メニュー「開成の入試」など、`components/sansu/PastPage.tsx`・`PastDrill.tsx`・`lib/sansu/past.ts`・`scripts/sansu/past.mjs`）：正本は `private/sansu/past/<学校>/`（git 管理外。`judge/<年>.json`・`build/<年>/*.jpg`・`stats.json`。2026-12-19 に「ケアレスミス防止委員会」から写した。あちらはもう使わない）。`npm run sansu` で `<学校>.json` になる。海城だけは PDF から作った：`kaijo/tools/render.py`（ページ画像）→ `crop.mjs`（大問ごとに切り抜き。`sharp` を使うので `scripts/sansu/` に写して動かす）、判定は手で書いた。学校を足すときは `past.mjs` と `lib/sansu/past.ts` の SCHOOLS
    - 小問ごとに A 取るべき・B できれば・C あとまわし（平均点からの推定。A の合計≒受験者平均、A＋B≒合格者平均）。ふだんは「A だけ」を出す。大問ごとに1画面で、〇△× は小問ごと。記録は `sansu-progress:v1` の「kaisei-2026-4@(2)(a)」
    - 場合の数：入試64問（渋幕14・灘2日目20・筑駒13・渋渋16・栄光1）を `order` でやさしい順に並べる。入口は10こ。答えはプログラムで全部数えて確かめる。解説は全問「小問ごとの見出し・図・単位つきの式」の形で、図は `scripts/sansu/kaisetsu-baai.mjs`（前からある一部は `baai-figures.mjs`）。保護者が足す PDF・写真は `private/sansu/inbox/場合の数/`
    - 渋幕の場合の数14問は、メニュー「場合の数」のカードにもある（解き方はカードのものを過去問の画面にも出す。〇△×の記録は別々）
    - ダッシュボードの「消えた／のこり」の数には入れず、別の枠で A・B の進み具合を出す（C まで消すのが目標ではないため）
  - 規則性・条件整理（`jouken`）：正本は算数マスターの `10_条件整理/`（`02_規則性` の問題もここ。入口5つは仮、`METHOD.md` あり）。開成で毎年のように出るので、他校の入試18問（麻布11・武蔵4・栄光3）を `order` でやさしい順に並べる。開成・渋幕の問題は入れない（過去問の画面で解くため）。カードの「めあて」ができたら〇でよい。答えはプログラムで全部数えて確かめ、解答と照らす。解説の図は `scripts/sansu/kaisetsu-jouken.mjs`。足したら型一覧の対応表にも1行足す
  - 速さ（`hayasa`）：正本は算数マスターの `05_速さ/`（`時計算/` は別の単元）。中学入試の20問を `order` でやさしい順に並べる。カードの「めあて」（多くは (1)）ができたら〇でよい。テストで速さの (1) から空らんになるので、(1) を必ず取る練習に使う。元の図がない問題は `drill: false`（2問）か、問題文と答えに合わせて `scripts/sansu/hayasa-figures.mjs` でかく。解説は全問が図つきで、解説の図は `scripts/sansu/kaisetsu-hayasa.mjs`
  - 時計算：正本は算数マスターの `05_速さ/時計算/`（`型一覧.md`・`問題/`・`図/`。入口5つは仮）。`METHOD.md`（解き方のまとめ）は単元のページの最初に「まず読む」で出る（ほかの単元も、フォルダに置けば出る）。自作の基本14問（A・B）→ 入試の順。入試のカードは `order` でやさしい順に並べる。保護者が渡す入試の問題（麻布・灘など）を1問1カードで足し、解説は自作（渡された解答は答え合わせに使う）。答えはプログラムで確かめる。図は `scripts/sansu/tokei-figures.mjs` でかく。足したら型一覧の対応表にも1行足す
  - 水槽：正本は算数マスターの `07_立体図形/水槽/`（時計算と同じ形。入口5つは仮、`METHOD.md` あり）。入試の水槽26題（渋幕8・開成2・海城②2・灘4・早大学院5・筑駒・早実・桜蔭・女子学院・栄光 各1）を `order` でやさしい順に並べる。問題の画像は `private/sansu/past/` から写したものと、保護者の PDF から切り抜いたもの。カードの「めあて」は A・B の小問（C はあとまわし）で、めあてができたら〇でよい。図は `scripts/sansu/suiso-figures.mjs`。保護者が足す問題の PDF・写真は `private/sansu/inbox/水槽/`。
    - 解説は「水槽の面積図」（横＝底面積・たて＝高さ・中に体積と時間）と、単位つきの式で書く。やり方は `METHOD.md` の3・4。見本は早大学院2011・灘2016第2日
    - 出典を「渋谷教育学園幕張 2024年 1次 大問3」「開成 2013年 大問3」「海城 2018年 一般② 大問6」の形で書くと、過去問の画面にもカードの解き方が出る（〇△×の記録は別々）
  - 平面図形（入試）・立体図形（入試）（`heimen-nyushi`・`rittai-nyushi`）：必勝手筋とは別の単元。正本は算数マスターの `06_平面図形/入試/`・`07_立体図形/入試/`（`型一覧.md`・`問題/`・`図/`。入口は親フォルダと同じ）。145問（平面80・立体65。筑駒20・灘2日目32・早大学院18・渋渋39・聖光33・早実3）を `order` でやさしい順に並べる。解説は自作で、答えは先に自分で解いてから公式の解答と照らす。問題の図は `scripts/sansu/zukei-figures.mjs`、解説の図は `mitorizu-heimen.mjs`・`mitorizu-rittai.mjs`（道具は `mitorizu-tools.mjs`。図の数を答えと照らす）。解説は全問「小問ごとの見出し・図・単位つきの式」の形（水槽も同じ。足すときもこの形で）。保護者が足す PDF は `private/sansu/inbox/図形/`（聖光の PDF の最初の5ページは早実2021）。足したら型一覧の対応表にも1行足す
  - **「見取り図入れて」と言われたら**、`docs/見取り図の入れ方.md` を読んでその手順で、その問題の解説に見取り図と真上から見た図を入れる。図は `scripts/sansu/mitorizu.mjs`（座標から切り口・交点を計算してかく道具つき）
  - 図への書きこみ（`components/sansu/SketchBoard.tsx`）：カードと過去問の問題の上に透明な紙を重ねる。ペンはいつでも書け、指・マウスは「指で書く」を入れたときだけ（はじめは切。端末ごとの設定 `sansu-sketch-finger`、同期しない）。入のときは2本指でスクロール。ペンで書くと自動で切れる。線は画像の横はばを1とした位置で持つ。保存も同期もしない（次の問題で消える）。次の段階は、全画面に広げて計算の余白をつける（②）
  - 紙に解いて答えを見て 〇（できた）△（おしい・ヒントで）×（できなかった）。記録は `sansu-progress:v1`
  - **ほかの教科とちがい、〇を1回つけたら「消えた」**（最後が〇なら消えた、△×なら要復習。卒業の確認・おすすめ・結果の画面・「もう出さない」はない。前に「もう出さない」にした問題は消えた扱い）。判定は `lib/sansu/progress.ts` の `sansuStatus`（共通の statusOf は使わない）
  - メニューで一覧（難易度別・入口別）を開き、押した問題から解く。「次へ」で一覧の次の まだ消えていない問題へ、一覧の最後で「一覧にもどる」。全部を消すのが目標
  - ダッシュボードの「まいにちの記録」は算数だけの `sansu-days:v1`（2026-12-14 から。ほかの教科とまとめた数は `days:v1`）
  - 一般公開するときは、この教科は家族だけに出すか、自作の問題に入れかえる
- 画面は静的書き出し → Cloudflare Pages。サイト全体を Cloudflare Access（Zero Trust）で守り、許可したメールの人だけが開ける
- 学習記録（`lib/progress.ts` など）は端末の localStorage に書き、`lib/sync.ts` がサーバー（Pages Functions `functions/api/sync.ts` ＋ D1）にも保存する
  - サーバーでは Access でログインしたメールの下に記録を置く。問題ごとに更新時刻の新しいほうを残す。サーバーから取ってきても端末の記録は消さない
  - 同期する記録を増やすときは `createProfileStore(名前, 空の値, "entries" | "whole")` で作る（entries は値が `{ キー: { last, … } }` の形のとき）。形式を変えるときは名前のバージョンを上げ、`functions/api/sync.ts` の DOC の形に合うか確認する
  - D1 の表を変えるときは `migrations/` に SQL を足し、`npm run db:migrate`
  - 「Cloudflare と同じ形でローカルで試す」は `npm run pages`（`.dev.vars` の DEV_USER_EMAIL でログインなしになる。localhost のときだけ）
  - きょうだいで同じ端末を使うため、プロフィール（`lib/profiles.ts`）ごとに保存。開くたびに「だれがやる？」を選ぶ
  - 将来ログインを入れるときは「保護者アカウント（課金）の下に子どものプロフィール」の形にし、プロフィール id（UUID）の記録をそのまま取り込む
  - 〇が2回続いたら「卒業」してふだんの出題から外れる。14日・30日・60日後に「確認」で1回出す。△・×でも卒業は取り消さない（記録の `graduated: true` が残る。次の確認はまた14日後）
  - 「もう出さない」（もう絶対に大丈夫）：記録の `retired: true`。どの出し方でも二度と出さない（`notRetired` で問題を選ぶところすべてから外す）。答えたあとのボタンで付け、「もう出さない問題」の一覧（社会・国語のメニュー）でもどせる。切りかえたときも `last` を更新する（同期で新しいほうを残すため）
- 問題データは `content/questions/{history,geography,civics,current}.csv`（current＝時事。id は `j0001`〜）。書式は `content/README.md`、単元は `content/units.json`
  - ダッシュボードの単元の小見出し（地方別・しくみ別など）は `content/unit-groups.json`。単元を足したらここにも入れる（`npm run questions` が確認する）
  - `scripts/build-questions.mjs` が検証して `data/questions.generated.json`（git 管理外）を作る
- データシート（表・グラフ・組織図の一部をかくし、タップでめくる赤シート式）は `content/sheets/*.json`。書式は `content/README.md`。統計は元の統計から取る（塾の資料の数字を写さない）。記録は「シートid@かくし方」ごとの × の一覧
  - 帯グラフ問題（bars のシートに `quiz` を書くと「データ」の「グラフの問題」に出る。`components/BarQuiz.tsx`）：行の帯を見て、どの行かを4択で答える。`quiz.notes` は行ごとの見分け方（自作）、`quiz.totalLabel` は合計の名前（出荷額・産出額など）。記録は社会の `progress:v2` に「シートid:行の名前@bar」。`scripts/update-industry.mjs` で数字を取り直しても `quiz` は残る（数字が変わったら notes の割合も見直す）
- 白地図ドリル（1枚の地図に山脈の線・火山の▲を並べて答える）は `content/maps/places.csv`・`sets.csv`。書式は `content/README.md`。記録は「地名＠答え方」（例 `p0004@pick`）ごと
- 漢字ドリル（まちがえやすい字のある語句を「どっち？」と手書きで練習）は `content/kanji/words.csv`。書式は `content/README.md`。記録は「語句id@答え方」（例 `k0001@write`）ごと。答えに語句が入った問題とは `scripts/build-kanji.mjs` が自動でつなぐ
  - 誤字は実際によくあるまちがいだけにし、正しい書き方としても使われるもの（下克上・木曾など）は入れない。問題を足したら、答えの語句で書きまちがえやすいものを words.csv にも足す
- 正誤ドリル（入試の「X・Yの正誤の組合せ」。誤りの文はどの語句がまちがいかもタップで答える）は `content/seigo/statements.csv`。書式は `content/README.md`。記録は「文id@seigo」（例 `s0001@seigo`）ごと。サイドバーの「入試の形」に置く（記述の練習などもここに足す）
  - 誤りの語句は渋幕の作り方に合わせる：似たものの入れかえ（人物・用語・条約）・時期のずれ・言い過ぎ（「すべて」「だけ」「全員」）・制度の数字（任期・年齢・議決の割合）・場所の入れかえ・しくみや目的のすりかえ（「〜のため」が合っていない、できる／できないが逆）。「あやしく見えるが正しい文」も入れる
- 記述ドリル（入試の記述。紙に書いて要素チェック）は `content/kijutsu/questions.json`（`components/KijutsuPage.tsx`・`lib/kijutsu.ts`）。書式は `content/README.md`。問題・資料・要素・解答例はすべて自作（入試の問題そのものは入れない。型と考え方だけ取り出す）。記録は `kijutsu:v1`。サイドバーの「入試の形」
- ロードマップと課題は `docs/社会学習roadmap.xlsx`
- 教科の色：社会＝黄色（山吹色。白い字が読める濃さ）、理科＝青緑、国語＝赤、算数＝青（`app/globals.css` の data-subject）
- UI文言は小学生が読める日本語で。難易度名に実在の学校名を使わない（「最難関」）

## 問題を追加・修正するとき（「inbox を処理して」）

1. `content/inbox/` のメモ・依頼を読む（形式はバラバラ。写真もある）
2. 1問ずつ CSV の行にする：単元・難易度を判断し、解説・漢字注意・誤答選択肢3つ・タグを補う
   - 問題文・解説は必ず自作の文章。塾テキスト・市販教材・過去問の文を写さない（同じ知識を問う別の文にする）
   - 事実の正確性が最優先。年号・統計・人名の漢字は特に確認する。自信がない点は出典メモに `要確認：…` と書き、報告する
   - 統計問題は何年のデータか分かるようにする（分からなければ `要確認`）
   - 誤答選択肢は「同じ種類で、まぎらわしいもの」（天皇なら天皇、条約なら条約）
   - 問題はカード（答えを見て自己採点）でも出る。答えが語句なら「〜を何というか」「〜はだれか」と聞き、「どれか」にしない
   - 選択肢を見ないと答えられない問題（「正しいものはどれか」「理由として最も適切なものはどれか」「古い順に並べたものはどれか」「ふくまれないものはどれか」など）は、`出題形式` 列を `4択のみ` にする（付け忘れは `npm run questions` が注意する）
   - 既存の問題と重複しないか確認する。id は各CSVの最大値の次から振り、既存 id は変えない
   - `確認` 列は空欄のまま（保護者が確認して `済` にする）
3. `npm run questions` でチェックを通す
4. 処理したファイルを `content/inbox/done/` に移し、追加した問題の一覧（id・問題・答え）と要確認点を報告する
5. CSV は UTF-8（BOM付き）・CRLF を維持する（Excel で開けるように）

## 時事問題を足すとき

- `content/questions/current.csv` に入れる。単元は時事のテーマ、`時点`（必須）・`対象入試`（例 2027）・`関連` を書く（`content/README.md` の「時事」）
- 事実は報道・公式の発表で1つずつ確かめる（AIのまとめ・ブログの数字をそのまま使わない）。結果が出ていないこと（選挙・会合の予定など）は入れない
- しくみ・理由の問題は公民などのCSVに入れ、`関連` でつなぐ。ほかのCSVの時事の問題には `時事テーマ` 列を書く

## スキャン教材（塾テキスト等）から取り込むとき

- 取り出すのは用語・人物名だけ。問題文・解説は自作し、教材の文章・図版は使わない
- PDF やページ画像はリポジトリに置かない（作業用フォルダで処理し、終わったら削除）
- ページ画像は `scripts/pdf-pages.py <PDF> <作業用フォルダ> --pages 1-16 --rotate 90` で書き出す（デイリーサピックスは横向きの見開きスキャン。文字がさかさまなら 270）
- 1テキスト＝1セッションで処理する（ページ画像で会話が重くなるため）
- 取り込んだ用語は `private/スキャン取り込み記録.csv`（git 管理外）に追記する：テキスト番号・テキスト名・取り込み日・用語・扱い（新規追加／既存）・問題ID

### 「どこまでスキャンした？」と聞かれたら

`private/スキャン取り込み記録.csv` の「テキスト番号」列を集計して答える（テキストごとの番号・名前・取り込み日・新規追加数・既存数）。
例：`python -c "import csv,collections;r=list(csv.DictReader(open('private/スキャン取り込み記録.csv',encoding='utf-8-sig')));c=collections.Counter((x['テキスト番号'],x['テキスト名'],x['取り込み日'],x['扱い'][:2]) for x in r);[print(k,v) for k,v in sorted(c.items())]"`
テキストはデイリーサピックス社会（6年）の「640-xx」。番号の抜け（まだ受け取っていない号）もあわせて伝える。

## 入試過去問から問題を増やすとき

過去問の PDF を渡されたら（学校名を問わず、説明がなくても）、**`docs/過去問からの問題づくり.md` を読んでから**その手順で進める。

- 知識と考え方（理由・ひっかけ方・統計の見方・時期の比べ方）は取り出す。題材の組み合わせ・問いの形式・図表・言い回しは持ち込まない
- 学校名・年度は CSV の `参考過去問` 列に書く（例：`筑波大附属駒場 2025`。アプリには出ない）。画面に出る `出典メモ` には書かない。`private/過去問取り込み記録.csv` にも追記する
- ページ画像は `scripts/pdf-pages.py` で作業用フォルダ（リポジトリの外）に書き出し、終わったら削除する
- Gemini で作った問題候補（CSV）を渡されたら、`docs/Gemini用プロンプト_過去問.md` の「Claude 側での取り込み」にしたがう
- **聞かれなくても毎回「Claude が解いたら何点とれるか」を報告する**（年度ごと）
  - 解答 PDF を見る前に問題だけで解き、そのあと解答と照らして採点する（先に解答を見てしまったら、そのことも書く）
  - 配点が分からないときは、小問を同じ点数として満点に換算する（例：50点満点で約 48 点）。記述は「満点／部分点の見こみ」を分けて書く
  - まちがえた問題は、何をどうまちがえたかを1行で書く

## データシートを増やすとき（「〇〇のデータシートを作って」）

1. `content/README.md` の「データシート」を読み、`kind`（tree / cards / bars）を決める。既存の `content/sheets/*.json` を見本にする
2. 数字は元の統計から取る。e-Stat にあれば `scripts/estat.mjs` で探し、`scripts/update-trade.mjs` のように取得スクリプトにする（`package.json` に `npm run` を足す）。APIがないものは公式のExcelから写し、`source` に出典と年、`sourceNote` に取り方を書く
   - 塾の資料・『日本のすがた』『日本国勢図会』の数字や図は写さない。年・数字が塾の資料とずれたら理由を `note` に書く
3. 組織図・説明文は自作の文。事実の正確性が最優先で、自信がない点は報告する
4. `npm run questions` でチェックを通し、プレビューで iPad の縦（820×1180）・横（1180×820）を確認する（はみ出し・赤い紙・タップ・×）
5. 追加したシートと要確認点を報告する

## 画像

- 問題用の画像は Wikimedia Commons から `npm run images` で取得（パブリックドメイン／CC0／CC BY／CC BY-SA のみ）。塾教材や検索で見つけただけの画像は使わない
- 取得後は必ず中身を目で確認する（記事のメイン画像が花押やカタログなど、別物のことがある）。合わないときは SUBJECTS に `file:` でファイル名を直接指定
