"""다섯 나이를 한 줄로 그린 그림(자홍 바탕)을 사람마다 한 장씩 자른다. 바탕은 key_magenta.py가 지운다.
  python tools/assets/age_split.py 원본.png 나올폴더 이름     → 나올폴더/이름_0.png ... 이름_4.png (0 어린아이 … 4 노년)
다섯으로 갈라지지 않으면(몸이 서로 닿았으면) 멈추고 알린다.
"""
import os, sys
import numpy as np
from PIL import Image


def split(src):
    im = Image.open(src).convert('RGB')
    a = np.asarray(im).astype(int)
    fg = ~((a[..., 0] > 200) & (a[..., 1] < 90) & (a[..., 2] > 200))
    col = fg.sum(0) > 2
    runs, s = [], None
    for x, v in enumerate(list(col) + [False]):
        if v and s is None:
            s = x
        elif not v and s is not None:
            if x - s > im.width * .03:
                runs.append((s, x))
            s = None
    if len(runs) != 5:
        raise SystemExit(f'{src}: 다섯이 아니라 {len(runs)}로 갈라짐 {runs}')
    out = []
    for x0, x1 in runs:
        ys = np.where(fg[:, x0:x1].sum(1) > 0)[0]
        out.append(im.crop((max(0, x0 - 12), max(0, ys[0] - 12), min(im.width, x1 + 12), min(im.height, ys[-1] + 13))))
    return out


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8')
    src, dst, name = sys.argv[1:4]
    os.makedirs(dst, exist_ok=True)
    for k, m in enumerate(split(src)):
        p = os.path.join(dst, f'{name}_{k}.png')
        m.save(p)
        print(p, m.size)
