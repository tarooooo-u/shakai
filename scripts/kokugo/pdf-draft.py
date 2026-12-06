"""国語の過去問PDF（文字が入っているもの）から、問題データの下書き（JSON）を作る（作業用）。

  python -I scripts/kokugo/pdf-draft.py <PDF> <出力.json>

- 冊子のページ（1枚のPDFページに見開きで2ページ）を、右のページ→左のページの順に読む
- 縦書きの1字ずつを列にまとめ、右の列から読む。本文の字の大きさとちがう字（ルビ・傍線の番号・ページ番号・注）は落とす
- 列が下まで届かずに終わったら、段落の終わりとして改行する
- 「一、次の文章…」〜「問一」を大問一の本文、そこから「二、次の文章…」までを大問一の設問、と切り分ける
- 本文の前のあらすじ（本文より小さい字）は lead に入れる
- 設問は「問○」で、選択肢は行の頭の「ア」〜「エ」で分ける。選択肢のない設問（漢字・記述・抜き出し）は options が空になる

出力は private/kokugo/draft/ に置く。正解・わな・型は private/kokugo/<学校>/<年>-<回>.json に書き、
scripts/kokugo/build-kokugo.mjs が下書きとあわせてアプリのデータにする。
"""
import collections
import json
import re
import sys

import pymupdf

sys.stdout.reconfigure(encoding="utf-8")

KANSUJI = "一二三四五六七八九"
NUM = r"(?:十[一二三四五六七八九]?|[一二三四五六七八九]十?)"
Q_HEAD = r"(?:[\s　]|線|次|本文|「)"
NL = "\n"


def kansuji(s):
    if s == "十":
        return 10
    if s.startswith("十"):
        return 10 + KANSUJI.index(s[1]) + 1
    if s.endswith("十"):
        return (KANSUJI.index(s[0]) + 1) * 10
    return KANSUJI.index(s) + 1


def half_text(page, right, size):
    """見開きの右（right=True）か左のページの、大きさ size の字を読む順に並べる"""
    mid = page.rect.width / 2
    glyphs = []
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            x0, y0, x1, y1 = l["bbox"]
            xc = (x0 + x1) / 2
            if (xc > mid) != right:
                continue
            for s in l["spans"]:
                if abs(s["size"] - size) > 0.05:
                    continue
                glyphs.append((xc, y0, y1, s["text"]))
    if not glyphs:
        return ""
    # x の近い字を1つの列にまとめる（全角の空白は少しずれた位置に置かれている）
    cols = []
    for g in sorted(glyphs, key=lambda g: -g[0]):
        if cols and abs(cols[-1][0] - g[0]) < size * 0.6:
            cols[-1][1].append(g)
        else:
            cols.append([g[0], [g]])
    bottom = max(g[2] for g in glyphs)
    out = []
    for _, col in cols:
        col.sort(key=lambda g: g[1])
        out.append("".join(g[3] for g in col))
        if col[-1][2] < bottom - size * 0.8:
            out.append(NL)
    return "".join(out)


def parse_questions(qs):
    questions = []
    for m in re.finditer(rf"問({NUM})(?={Q_HEAD})(.*?)(?=問{NUM}{Q_HEAD}|$)", qs, re.S):
        chunk = re.sub(r"線(\d+|[ａ-ｚＡ-Ｚ])部", r"線部\1", m.group(2))
        # 選択肢が行の途中から始まっていることもある（前の選択肢の「。」の直後）
        chunk = re.sub(r"。([アイウエオ])　", lambda x: "。" + NL + x.group(1) + "　", chunk)
        opts, cur, ask = {}, None, []
        for line in (x.strip("　 ") for x in chunk.split(NL)):
            nxt = "アイウエオ"[len(opts)] if len(opts) < 5 else None
            if nxt and line.startswith(nxt):
                cur = nxt
                opts[cur] = line[1:].lstrip("　 ")
            elif cur:
                opts[cur] += line
            else:
                ask.append(line)
        if len(opts) < 2:
            opts = {}
        questions.append({"q": kansuji(m.group(1)), "ask": "".join(ask).strip(), "options": opts})
    questions.sort(key=lambda q: q["q"])
    return questions


def main():
    pdf, dest = sys.argv[1], sys.argv[2]
    doc = pymupdf.open(pdf)
    sizes = collections.Counter()
    for page in doc:
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                for s in l["spans"]:
                    sizes[round(s["size"], 1)] += len(s["text"])
    size = sizes.most_common(1)[0][0]

    halves = []  # (page, right, text)
    for page in list(doc)[1:]:
        for right in (True, False):
            halves.append((page, right, half_text(page, right, size) + NL))
    full = "".join(h[2] for h in halves)
    starts = [0]
    for h in halves:
        starts.append(starts[-1] + len(h[2]))

    heads = list(re.finditer(r"([一二三])、次の文章を読[^\n]*?(?:答えなさい。|\n)", full))
    parts = []
    for i, h in enumerate(heads):
        # 本文の前のあらすじ（本文より小さい字）。見出しのあるページから取る
        k = max(j for j in range(len(halves)) if starts[j] <= h.start())
        page, right, _ = halves[k]
        small = collections.Counter()
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                for sp in l["spans"]:
                    if 7.5 < sp["size"] < size - 0.5:
                        small[round(sp["size"], 1)] += len(sp["text"])
        lead = re.sub(r"\s+", "", half_text(page, right, small.most_common(1)[0][0])) if small else ""

        body = full[h.end() : heads[i + 1].start() if i + 1 < len(heads) else len(full)]
        body = re.sub(r"\n{2,}", NL, body)
        cut = re.search(rf"問一{Q_HEAD}", body)
        text, qs = (body[: cut.start()], body[cut.start() :]) if cut else (body, "")
        # 解答用紙のページ以降は落とす
        qs = re.split(r"二〇[一二三〇]+年度\s*一般入試", qs)[0]
        parts.append({"no": KANSUJI.index(h.group(1)) + 1, "lead": lead, "text": text.strip(), "questions": parse_questions(qs)})

    json.dump({"parts": parts}, open(dest, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for p in parts:
        print(f"大問{p['no']}: あらすじ {len(p['lead'])}字 / 本文 {len(p['text'])}字 / 設問 {[(q['q'], len(q['options'])) for q in p['questions']]}")


main()
