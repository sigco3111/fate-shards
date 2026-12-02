# 이펙트 시트에 불투명 검정 배경이 남아 있는지 점검 (컬러키 누락 탐지)
import glob, numpy as np
from PIL import Image
bad = 0
for f in sorted(glob.glob('assets/pfx/*.png') + glob.glob('assets/fx/*.png')):
    a = np.array(Image.open(f).convert('RGBA')); op = a[..., 3] > 200
    blk = (a[..., 0] < 12) & (a[..., 1] < 12) & (a[..., 2] < 12) & op
    if op.sum() and blk.sum() / op.sum() > 0.15: print('BLACK BG', f, round(blk.sum() / op.sum(), 2)); bad += 1
print('fx key bad', bad)
