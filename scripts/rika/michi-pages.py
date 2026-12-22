"""過去問の理科（見開きスキャンのPDF）を、冊子の1ページずつの画像にする（理科「考え方の道すじ」用）。

  python -I scripts/rika/michi-pages.py <PDF> private/rika/michi/pages/shibumaku-2024 --first 2 --last 13

p01.jpg＝冊子の1ページ。--first は冊子の1ページ目がある見開き（PDF のページ番号）。
位置は「見開きを 130dpi にしたときの点」で考える：左のページは x 100〜860、右のページは x 1030〜1790、どちらも y 95〜1215。
道すじの JSON の look（y・線）も同じ点で書く（右のページは x が 1030 から始まる）。

1ページずつのスキャン（開成など）は --single をつける：
  python -I scripts/rika/michi-pages.py <PDF> private/rika/michi/pages/kaisei-2026 --single --first 4 --last 17 --start 4
--start は、--first のページに印刷されている番号。切り取りは x 55〜855、y 45〜1224（130dpi の点）。
道すじの JSON の一番上に "page": { "left": 55, "right": 55, "top": 45, "w": 800, "h": 1179 } を書く。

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
ap.add_argument("--single", action="store_true")
ap.add_argument("--start", type=int, default=1)
a = ap.parse_args()

os.makedirs(a.out, exist_ok=True)
doc = pymupdf.open(a.pdf)
n = a.start - 1
xs, top, w, h = ((55,), 45, 800, 1179) if a.single else ((100, 1030), 95, 760, 1120)
for i in range(a.first - 1, a.last):
    for x0 in xs:
        n += 1
        clip = pymupdf.Rect(*(v * 72 / 130 for v in (x0, top, x0 + w, top + h)))
        doc[i].get_pixmap(dpi=210, clip=clip).save(os.path.join(a.out, f"p{n:02d}.jpg"), jpg_quality=80)
print(f"{a.start}〜{n}ページ")
