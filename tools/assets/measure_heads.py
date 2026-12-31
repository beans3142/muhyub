"""인물 그림마다 얼굴의 가로 자리(그림 폭에 대한 비율)를 재어 art/head_x.json에 쓴다.

폰 화면은 사람을 크게 당겨 그리므로 창·깃발·펼친 팔 때문에 얼굴이 그림 한가운데에서 먼 사람은 얼굴이 화면 밖으로 나간다.
화면은 이 값으로 얼굴을 제 칸 가운데에 맞춘다. 한가운데(0.5)에서 0.09 넘게 벗어난 그림만 적는다.
얼굴 = 몸통 위쪽에서 살색이 가장 많이 모인 곳. 손이 얼굴 높이에 있는 그림 등 잘못 재는 것은 EYE에 눈으로 본 값을 적는다.
사용: python tools/assets/measure_heads.py
"""
import glob
import json
import os
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image
from scipy import ndimage as nd

EYE = {'Z_black_20': 0.43, 'Z_black_23': 0.47, 'Z_black_4': 0.5, 'Z_civ_25': 0.6, 'V2_jeoung': 0.43, 'V2_macheolgu_s3': 0.42, 'Z_black_6': 0.54, 'Z_black_12': 0.54, 'Z_black_13': 0.585, 'Z_gov_13': 0.485, 'Z_gov_19': 0.43, 'A14_n1': 0.57, 'A12_3': 0.43, 'B01': 0.46, 'B03': 0.49, 'B09': 0.44, 'B09_n1': 0.53,
       'B09_n5': 0.48, 'B18': 0.55, 'B22_s4': 0.5, 'B30_n1': 0.65, 'B31': 0.49, 'C05f': 0.52,
       'C15_n1': 0.5, 'C15_s4': 0.52, 'C15f': 0.5, 'C26m_n1': 0.48, 'C28_n8': 0.55, 'D03': 0.36,
       'D03_n2': 0.53, 'D13_s3': 0.5, 'E02_n1': 0.47, 'E02_n2': 0.42, 'G24': 0.45, 'P_fbE_3_rich': 0.4,
       'P_fbF_3_gisaeng': 0.55, 'V2_danmokhwi_s1': 0.65, 'V2_guyangcheok_s3': 0.42, 'V2_jegalyong_s4': 0.56,
       'V2_docheongha_s3': 0.49, 'V2_noecheonbung': 0.5, 'V2_noecheonbung_s3': 0.53, 'V2_macheolgu': 0.45, 'V2_sookran': 0.46, 'B27_n11': 0.45, 'V2_maeunhak_s3': 0.5,
       'V2_seokjin_s3': 0.42, 'V2_sindogyeom_s1': 0.5}


def head(path):
    im = Image.open(path).convert('RGBA')
    im = im.resize((max(1, round(im.width * 300 / im.height)), 300))
    a = np.asarray(im).astype(int)
    r, g, b, al = (a[..., i] for i in range(4))
    rows = np.where((al > 200).sum(1) > 2)[0]
    if not len(rows):
        return None
    top, h = rows[0], rows[-1] - rows[0]
    skin = (al > 200) & (r > 140) & (r > g + 10) & (g > b) & (r - b > 18) & (r - b < 135)
    skin[top + int(h * .36):] = False
    s = nd.uniform_filter(skin.astype(float), 21) * (1.15 - np.clip((np.arange(300) - top) / h, 0, 1))[:, None]
    if s.max() < .08:
        return None
    y, x = np.unravel_index(s.argmax(), s.shape)
    return round(float(x) / im.width, 3), round(float(y) / 300, 3)


def job(path):
    return os.path.splitext(os.path.basename(path))[0], head(path)


if __name__ == '__main__':
    with ProcessPoolExecutor(2) as ex:
        got = dict(ex.map(job, sorted(glob.glob('art/chars/*.png') + glob.glob('art/chars/*.webp'), key=lambda p: os.path.splitext(p)[0]), chunksize=24))
    out = {}
    for k, v in got.items():
        x = EYE.get(k, v[0] if v else .5)
        if abs(x - .5) > .09:
            out[k] = x
    with open('art/head_x.json', 'w', encoding='utf8', newline='\n') as f:
        f.write('{\n' + ',\n'.join(f'"{k}":{x}' for k, x in out.items()) + '\n}\n')
    print(len(got), '장 중', len(out), '장 얼굴이 옆으로 치우침 · 얼굴 못 찾음', [k for k, v in got.items() if not v])
