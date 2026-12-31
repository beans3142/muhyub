#!/usr/bin/env python3
"""v4 옻칠 판의 무늬를 짓는다: 결(board_grain.svg), 금니 산줄기(board_ridge.svg), 윗선 양 끝의 귀장식(board_horn_l/r.svg).
실행: python3 tools/assets/build_board.py   색과 쓰는 자리는 v4/ds.css의 --bd"""
import math, random
from pathlib import Path
OUT = Path(__file__).resolve().parents[2] / 'v4'
W, H = 900, 230


def ridge(seed, pts, rough):
    """꺾이는 점 몇 개 사이를 반씩 갈라 흔들어 바위 능선을 만든다"""
    r, p = random.Random(seed), [(float(x), float(y)) for x, y in pts]
    for _ in range(4):
        q = [p[0]]
        for (a, b), (c, d) in zip(p, p[1:]):
            n = math.hypot(c - a, d - b)
            q += [((a + c) / 2 + r.uniform(-.05, .05) * n, (b + d) / 2 + r.uniform(-1, 1) * n * rough), (c, d)]
        p = q
    return p


def path(p):
    return 'M' + 'L'.join(f'{x:.0f} {y:.1f}' for x, y in p)


def folds(p, seed):
    """능선에서 아래로 흘러내리는 바위 주름. 가파른 데에 촘촘히, 짧게 긋는다"""
    r, out = random.Random(seed), []
    for (a, b), (c, d) in zip(p[::2], p[2::2]):
        g = (d - b) / max(1, c - a)
        if abs(g) < .55 or r.random() < .3:
            continue
        k, n = (1 if g > 0 else -1), r.uniform(9, 26)
        out.append(f'M{a:.0f} {b+1.5:.1f}q{k*n*.1:.1f} {n*.5:.1f} {k*n*.42:.1f} {n:.1f}')
        if r.random() < .5:
            out.append(f'm{k*2.5:.1f} {n*.15:.1f}l{k*n*.12:.1f} {n*.4:.1f}')
    return ''.join(out)


def ridges():
    far = ridge(3, [(150, 190), (250, 150), (330, 128), (400, 142), (470, 96), (520, 118), (600, 84), (650, 112), (730, 78), (800, 100), (860, 86), (920, 112)], .07)
    mid = ridge(21, [(240, 215), (330, 182), (400, 170), (450, 128), (478, 74), (500, 62), (518, 96), (560, 140), (620, 150), (670, 122), (742, 134), (760, 118), (786, 78), (808, 72), (830, 104), (920, 126)], .1)
    near = ridge(15, [(330, 232), (420, 214), (500, 196), (580, 200), (640, 158), (668, 118), (690, 108), (708, 138), (760, 178), (820, 186), (870, 150), (920, 128)], .1)
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">',
         '<defs><linearGradient id="m" x1="0" x2="1"><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#fff"/></linearGradient>'
         f'<mask id="k"><rect width="{W}" height="{H}" fill="url(#m)"/></mask>'
         '<linearGradient id="g" y2="1" x2="0"><stop stop-color="#5a4428" stop-opacity=".62"/><stop offset="1" stop-color="#1b1510" stop-opacity="0"/></linearGradient></defs>',
         '<g mask="url(#k)" fill="none" stroke="#a88752" stroke-linecap="round" stroke-linejoin="round">',
         '<circle cx="600" cy="48" r="19" stroke-opacity=".42" stroke-width=".9"/>']
    for p, base, op, w, sd in ((far, 176, .34, .8, 1), (mid, 204, .5, 1, 2), (near, 232, .66, 1.15, 3)):
        o.append(f'<path d="{path(p)}V{H}H0Z" fill="#1d1711" stroke="none"/><path d="{path(p)}V{base}H0Z" fill="url(#g)" stroke="none"/>')
        o.append(f'<path d="{path(p)}" stroke-opacity="{op}" stroke-width="{w}"/><path d="{folds(p, sd)}" stroke-opacity="{op*.55:.2f}" stroke-width="{w*.7:.2f}"/>')
    for y, a, b in ((160, 380, 600), (167, 520, 690), (196, 690, 880)):
        o.append(f'<path d="M{a} {y}q{(b-a)*.25:.0f} -5 {(b-a)*.5:.0f} 0t{(b-a)*.5:.0f} 0" stroke-opacity=".3" stroke-width=".8"/>')
    o.append('</g></svg>')
    return ''.join(o)


def horn(flip):
    """네모 회오리(뇌문) 귀장식. 윗선 두 줄에 붙는다"""
    d = 'M0 5H58M5 0V40H27V14H14V29H20M36 14H50V24H36ZM43 5V14'
    g = f'<path d="{d}" fill="none" stroke="#a88752" stroke-width="1.2" stroke-opacity=".85"/>'
    if flip:
        g = f'<g transform="matrix(-1 0 0 1 64 0)">{g}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 46" width="64" height="46">{g}</svg>'


GRAIN = ('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><filter id="n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".006 .32" numOctaves="4" seed="4" stitchTiles="stitch"/>'
         '<feColorMatrix values="0 0 0 0 .78  0 0 0 0 .6  0 0 0 0 .38  .9 0 0 0 -.38"/></filter><rect width="512" height="512" filter="url(#n)" opacity=".17"/></svg>')

for n, t in (('ridge', ridges()), ('horn_l', horn(0)), ('horn_r', horn(1)), ('grain', GRAIN)):
    (OUT / f'board_{n}.svg').write_text(t + '\n')
    print(n, len(t))
