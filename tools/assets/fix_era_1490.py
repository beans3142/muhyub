"""시대(1490년부터)에 안 맞는 물건을 그림에서 지운다. 2026-12-31 사용자 요청.
담배는 만력 연간(1573년 뒤)에야 들어오므로 담뱃대의 대통과 연기를 지워 막대·붓대로 남기고, 조선 갓은 넓은 챙을 잘라 검은 건으로 바꾼다.
Usage: python tools/assets/fix_era_1490.py [--out DIR]   (한 번 고친 그림에 다시 돌려도 같은 결과)
고친 뒤 measure_figures.py, measure_heads.py, gen_portrait_meta.js를 돌린다."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageOps
from scipy import ndimage

root = Path(__file__).resolve().parents[2]
out = Path(sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else None
box = lambda a, b, c, d: [(a, b), (c, b), (c, d), (a, d)]
# 그림 id: 지울 자리(다각형)들
CUT = {
    'E01': [box(20, 190, 69, 245), [(95, 55), (209, 62), (203, 92), (199, 118), (196, 128), (186, 142), (95, 145)], [(315, 40), (430, 55), (430, 175), (352, 175), (338, 150), (325, 120), (318, 97), (313, 84)]],
    'E01_n1': [box(0, 250, 61, 310), [(110, 60), (217, 58), (214, 84), (212, 128), (206, 166), (110, 172)], [(306, 50), (420, 60), (420, 150), (345, 146), (326, 118), (318, 92), (305, 70)]],
    'E01_n3': [box(55, 192, 109, 252), [(135, 62), (243, 58), (240, 100), (232, 126), (224, 168), (135, 178)], [(342, 48), (455, 60), (455, 140), (385, 142), (368, 112), (352, 92), (340, 76)]],
    'E01_s3': [[(110, 60), (218, 66), (222, 100), (218, 140), (214, 181), (110, 186)], [(316, 50), (430, 60), (430, 150), (356, 154), (344, 120), (336, 94), (314, 74)]],
    'B22_n3': [[(120, 60), (221, 56), (224, 92), (222, 130), (216, 167), (120, 172)], [(308, 50), (425, 60), (425, 132), (352, 134), (336, 108), (322, 86), (306, 70)]],
    'B22_s3': [[(85, 60), (178, 60), (182, 100), (184, 132), (178, 168), (85, 176)], [(286, 50), (390, 60), (390, 142), (318, 140), (302, 118), (292, 92), (284, 74)]],
    'A26': [box(494, 160, 557, 224)], 'B13_n8': [box(0, 212, 76, 275)], 'A25_n2': [box(353, 118, 400, 164)],
    'E01_n2': [[(85, 148), (147, 148), (147, 182), (136, 196), (112, 202), (85, 204)]], 'C13_n9': [box(165, 0, 340, 134), box(165, 120, 213, 200)],
    'E02_n1': [[(427, 136), (464, 136), (464, 156), (446, 164), (427, 171)]], 'C13f_n3': [box(50, 140, 102, 190), box(50, 160, 99, 207)], 'G05': [box(632, 280, 679, 335)], 'G06': [box(534, 200, 581, 255)],
    'Z_shady_3': [box(0, 40, 120, 176), box(0, 170, 38, 215)],
}
# 붓으로 바꾼 막대: 끝 자리, 방향, 붓털 길이와 굵기
BRUSH = {'E01': ((196, 197), (1, -.27), 24, 5), 'E01_n1': ((194, 226), (1, -.42), 24, 5)}
for gid, polys in CUT.items():
    p = root / 'art/chars' / (gid + '.png')
    im = Image.open(p).convert('RGBA')
    S = 4
    m = Image.new('L', (im.width * S, 420 * S), 0)
    for q in polys:
        ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in q], fill=255)
    m = np.asarray(m.resize((im.width, 420), Image.Resampling.LANCZOS), float) / 255
    a = np.array(im)
    a[:420, :, 3] = (a[:420, :, 3] * (1 - m)).round()
    lab, n = ndimage.label(a[..., 3] > 24, np.ones((3, 3)))  # 잘린 뒤 허공에 남은 머리카락과 조각
    size = ndimage.sum(lab > 0, lab, range(1, n + 1))
    a[(lab == 0) & (a[..., 3] > 0) & (np.arange(len(a))[:, None] < 420) & (ndimage.distance_transform_edt(lab != 1 + int(np.argmax(size))) > 2)] = 0
    a[np.isin(lab, 1 + np.where(size < 900)[0])] = 0
    a[a[..., 3] == 0] = 0
    im = Image.fromarray(a)
    if gid in BRUSH:
        (x, y), (dx, dy), n, r = BRUSH[gid]
        k = (dx * dx + dy * dy) ** .5; dx /= k; dy /= k
        tip = Image.new('RGBA', (im.width * S, 420 * S))
        d = ImageDraw.Draw(tip)
        pts = [(0, -r * .6), (n * .35, -r), (n, 0), (n * .35, r), (0, r * .6)]
        d.polygon([((x + u * dx - v * dy) * S, (y + u * dy + v * dx) * S) for u, v in pts], fill=(28, 24, 26, 255))
        pts = [(3, -r * .15), (n * .35, -r * .45), (n * .7, 0), (n * .35, 0)]
        d.polygon([((x + u * dx - v * dy) * S, (y + u * dy + v * dx) * S) for u, v in pts], fill=(92, 84, 86, 255))
        im.alpha_composite(tip.resize((im.width, 420), Image.Resampling.LANCZOS))
    if gid == 'E02_n1':  # 대통에 가렸던 괭이 자루를 잇는다
        rod = Image.new('RGBA', (im.width * S, 420 * S))
        d = ImageDraw.Draw(rod)
        d.polygon([(x * S, y * S) for x, y in [(424, 168), (464, 153), (464, 162), (424, 177)]], fill=(121, 96, 80, 255))
        d.line([(x * S, y * S) for x, y in [(423, 167.5), (466, 151.5)]], fill=(16, 12, 12, 255), width=int(2.6 * S))
        im.alpha_composite(rod.resize((im.width, 420), Image.Resampling.LANCZOS))
    if out:
        im.save(out / (gid + '.png'))
        continue
    im.save(p, optimize=True)
    l, t, r2, b = im.getbbox()
    ImageOps.contain(im.crop((l, t, r2, t + int((b - t) * .38))), (180, 180), Image.Resampling.LANCZOS).save(root / 'art/thumbs' / (gid + '.webp'), quality=90)
