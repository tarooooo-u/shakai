"""過去問の国語（見開きスキャンのPDF）を、冊子の1ページずつの画像にする（国語「考え方の道すじ」用）。

  python -I scripts/kokugo/michi-pages.py <PDF> private/kokugo/michi/pages/kaisei-2019 --sheets 1-5 --skip 0 9

縦書きの冊子は右から左へ進むので、見開きの右が偶数ページ、左が奇数ページ。1枚目の右は白紙（0ページ）。
--skip は使わないページ（白紙など）。位置は「見開きを 130dpi にしたときの点」で考える：
左（奇数）のページは x 90〜900、右（偶数）のページは x 1010〜1820、どちらも y 130〜1180。
道すじの JSON の page・look も同じ点で書く。

必要なもの: pip install pymupdf
"""
import argparse
import os

import pymupdf

ap = argparse.ArgumentParser()
ap.add_argument("pdf")
ap.add_argument("out")
ap.add_argument("--sheets", required=True, help="使う見開き（例 1-5）")
ap.add_argument("--skip", type=int, nargs="*", default=[])
a = ap.parse_args()

os.makedirs(a.out, exist_ok=True)
doc = pymupdf.open(a.pdf)
first, last = map(int, a.sheets.split("-"))
n = 0
for i in range(first - 1, last):
    for x0 in (1010, 90):
        if n not in a.skip:
            clip = pymupdf.Rect(*(v * 72 / 130 for v in (x0, 130, x0 + 810, 1180)))
            doc[i].get_pixmap(dpi=210, clip=clip).save(os.path.join(a.out, f"p{n:02d}.jpg"), jpg_quality=80)
            print(f"{n}ページ")
        n += 1
