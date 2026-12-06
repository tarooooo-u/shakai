"""保護者の語彙リスト（Excel）から content/kokugo/goi/list.csv に語を足す。

  python -I scripts/kokugo/goi-import.py <中学受験必須語彙.xlsx>

- 「あ行」「か行」…「まやらわ行」のシートを読む（列：音・Lv.・語彙・意味・用例・済み・熟語・四字熟語・慣用句・カタカナ語）
- list.csv にまだない語だけを、次の id で後ろに足す。すでにある行（手で直した意味・用例）は書きかえない
- 用例に ● がなく、語がそのまま入っているときは、その部分を ● にする
"""

import csv
import os
import re
import sys

import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "content", "kokugo", "goi", "list.csv")
HEAD = ["id", "語", "レベル", "種類", "意味", "用例", "セット", "確認"]


def kind(r):
    mark = lambda v: v in ("✓", "○")
    if mark(r[10]):
        return "カタカナ語"
    if mark(r[8]):
        return "四字熟語"
    if mark(r[9]):
        return "慣用句"
    return "ことば"


def clean(s):
    return re.sub(r"\s+", " ", str(s or "")).strip()


def main(path):
    rows = []
    if os.path.exists(OUT):
        with open(OUT, encoding="utf-8-sig", newline="") as f:
            rows = list(csv.DictReader(f))
    have = {r["語"] for r in rows}
    last = max((int(r["id"][1:]) for r in rows), default=0)

    wb = openpyxl.load_workbook(path, read_only=True)
    added = 0
    for ws in wb.worksheets:
        if not ws.title.endswith("行"):
            continue
        for r in list(ws.iter_rows(values_only=True))[1:]:
            r = list(r[:12]) + [None] * (12 - len(r[:12]))
            word, level, mean, ex = clean(r[3]), clean(r[2]), clean(r[4]), clean(r[5])
            if not word or word == "e" or level not in ("A", "B", "C") or word in have:
                continue
            if "●" not in ex and word in ex:
                ex = ex.replace(word, "●" * len(word), 1)
            last += 1
            have.add(word)
            added += 1
            rows.append({"id": f"g{last:04d}", "語": word, "レベル": level, "種類": kind(r),
                         "意味": mean.rstrip("。"), "用例": ex, "セット": "", "確認": ""})

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, HEAD, lineterminator="\r\n")
        w.writeheader()
        w.writerows(rows)
    print(f"語彙リスト：{added} 語を足した（合計 {len(rows)} 語）→ {os.path.relpath(OUT, ROOT)}")


if __name__ == "__main__":
    main(sys.argv[1])
