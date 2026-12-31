"""다섯 나이를 한 줄로 그린 그림(자홍 바탕)을 사람마다 한 장씩 자른다. 바탕은 key_magenta.py가 지운다.
  python tools/assets/age_split.py 원본.png 나올폴더 이름     → 나올폴더/이름_0.png ... 이름_4.png (0 어린아이 … 4 노년)
세로 빈틈이 없으면 이어진 덩어리로 나눈다. 그래도 다섯이 아니면 멈추고 알린다.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage


def by_figure(rgb, fg):
    """소매나 소품이 옆 사람 위로 넘어와 세로 빈틈이 없을 때: 이어진 덩어리로 사람을 나누고 나머지 조각은 가장 가까운 사람에게 준다.
    그래도 붙어 있으면 바닥에 그어진 가는 선을 지우고, 닿은 곳이 떨어질 때까지 조금씩 깎아 다시 센다."""
    h, w = fg.shape
    line = fg & ~ndimage.binary_opening(fg, np.ones((9, 1)))
    line[:int(h * .85)] = False
    fg = fg & ~line
    for cut in (0, 1, 2, 3, 5, 7):
        m = ndimage.binary_erosion(fg, iterations=cut) if cut else fg
        lab, n = ndimage.label(m, np.ones((3, 3)))
        big = [i + 1 for i, b in enumerate(ndimage.find_objects(lab)) if b[0].stop - b[0].start > h * .35]
        if len(big) >= 5:
            break
    if len(big) != 5:
        return big
    seed = np.where(np.isin(lab, big), lab, 0)
    near = ndimage.distance_transform_edt(seed == 0, return_distances=False, return_indices=True)
    own = np.where(fg, seed[near[0], near[1]], 0)
    out = []
    for b in sorted(big, key=lambda i: np.where(own == i)[1].mean()):
        ys, xs = np.where(own == b)
        y0, y1, x0, x1 = max(0, ys.min() - 12), ys.max() + 13, max(0, xs.min() - 12), xs.max() + 13
        keep = own[y0:y1, x0:x1]
        c = rgb[y0:y1, x0:x1].copy()
        c[(keep != b) & (keep != 0)] = (255, 0, 255)
        c[line[y0:y1, x0:x1]] = (255, 0, 255)
        out.append(Image.fromarray(c))
    return out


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
        got = by_figure(np.asarray(im), fg)
        if len(got) != 5:
            raise SystemExit(f'{src}: 다섯이 아니라 {len(got)}로 갈라짐')
        return got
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
