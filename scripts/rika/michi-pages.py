"""過去問の理科（見開きスキャンのPDF）を、冊子の1ページずつの画像にする（理科「考え方の道すじ」用）。

  python -I scripts/rika/michi-pages.py <PDF> private/rika/michi/pages/shibumaku-2024 --first 2 --last 13

p01.jpg＝冊子の1ページ。--first は冊子の1ページ目がある見開き（PDF のページ番号）。
位置は「見開きを 130dpi にしたときの点」で考える：左のページは x 100〜860、右のページは x 1030〜1790、どちらも y 95〜1215。
道すじの JSON の look（y・線）も同じ点で書く（右のページは x が 1030 から始まる）。
必要なもの: pip install pymupdf
"""
import argparse
import os

import pymupdf

ap = argparse.ArgumentParser()
ap.add_argument("pdf")
ap.add_argument("out")
ap.add_argument("--first", type=int, required=True)
ap.add_argument("--last", type=int, required=True)
a = ap.parse_args()

os.makedirs(a.out, exist_ok=True)
doc = pymupdf.open(a.pdf)
n = 0
for i in range(a.first - 1, a.last):
    for x0 in (100, 1030):
        n += 1
        clip = pymupdf.Rect(*(v * 72 / 130 for v in (x0, 95, x0 + 760, 1215)))
        doc[i].get_pixmap(dpi=210, clip=clip).save(os.path.join(a.out, f"p{n:02d}.jpg"), jpg_quality=80)
print(f"{n}ページ")
