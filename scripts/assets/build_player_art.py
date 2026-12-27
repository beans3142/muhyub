"""Copy accepted player-portrait pictures into the game.

Sources: _workspace/player_trial/player_<sex><look>_<age>_<outfit>.png
  sex m/f, look 1 (풍모 하) / 2 (중) / 3 (상), age = drawn age or x (any age: leaders, 반로환동),
  outfit commoner / sect_key / <faction id> / leader_demon / leader_league / leader_sado / rejuv.
Each source is cropped to the figure (6px margin) and written to assets/chars/P_<sex><look>_<stage>_<outfit>.png
with a 360px-high thumbnail in assets/thumbs/. Outfit names: commoner -> civ, sect_key -> sect, others kept
(namgung). stage is the face stage of src/ui/core.js (0 <10, 1 <16, 2 <35, 3 <55, 4 older).
assets/roster_player.json is rewritten from what was copied, so scripts/assets/gen_portrait_meta.js and
scripts/assets/gen_art_index.js pick the pictures up. Faction colors for sect robes are painted in the browser
(src/ui/core.js PAL), so only the key-color base is stored.

Usage: python scripts/assets/build_player_art.py [SRC_DIR]
"""
import glob, json, os, re, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '_workspace', 'player_trial')
OUTFIT = {'commoner': 'civ', 'sect_key': 'sect'}
LOOK = {'1': '풍모 하', '2': '풍모 중', '3': '풍모 상'}
KO = {'civ': '평민 옷', 'sect': '문파 무복(키 색, 세력 색으로 칠함)', 'namgung': '남궁세가', 'huashan': '화산파',
      'wudang': '무당파', 'murong': '모용세가', 'zhuge': '제갈세가', 'peng': '하북팽가',
      'leader_demon': '마교 교주·부교주', 'leader_league': '무림맹 맹주·부맹주', 'leader_sado': '사도련주', 'beauty': '경국지색', 'rejuv': '반로환동',
      'poor': '가난한 집 아이', 'rich': '부잣집 아이', 'clan': '세가 자제'}


def stage(a):
    return 0 if a < 10 else 1 if a < 16 else 2 if a < 35 else 3 if a < 55 else 4


def crop(path):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 8)
    m = 6
    return im.crop((max(0, xs.min() - m), max(0, ys.min() - m), min(im.width, xs.max() + 1 + m), min(im.height, ys.max() + 1 + m)))


def thumb_crop(im, ratio=0.5):
    """Face thumbnails are shown with object-fit: cover in small boxes. A wide figure (cape spread,
    arm raised) would shrink to fit by height and the face would come out tiny, so the thumbnail is
    cut to at most ratio x height wide, centred on the head (opaque centroid of the top 4-12%)."""
    a = np.asarray(im)[..., 3] > 40
    h, w = a.shape
    if w <= h * ratio:
        return im.copy()
    band = a[int(h * 0.04):int(h * 0.12)]
    xs = np.where(band)[1]
    cx = int(xs.mean()) if len(xs) else w // 2
    cw = int(h * ratio)
    x0 = min(max(0, cx - cw // 2), w - cw)
    return im.crop((x0, 0, x0 + cw, h))


BEAUTY = {'K': '아이', 'A': '마교', 'B': '정파', 'C': '사파', 'D': '방사', 'E': '평민', 'F': '기녀', 'G': '관부'}
BEAUTY_KO = {'kid': '열두 살 키 색 옷', 'gisaeng': '기녀', 'ma': '마교 옷', 'jeong': '정파 옷', 'sa': '사파 옷', 'fangshi': '방사 옷', 'gwan': '관복', 'civ': '평민 옷', 'rich': '부잣집 비단옷'}
rows = []
for f in sorted(glob.glob(os.path.join(SRC, 'player_*.png')) + glob.glob(os.path.join(SRC, 'beauty_*.png'))):
    b = re.match(r'beauty_([A-GK])([123]?)_(\w+)\.png$', os.path.basename(f))
    if b:
        # 경국지색 여자 주인공(src/ui/core.js beautyArt·beautyKid). beauty_<사람>_<옷>은 16~34세(2단계),
        # beauty_<사람>3_<옷>은 35~54세(3단계), beauty_<사람>1_<옷>은 10~15세(1단계)
        who, kind, st = b.group(1), b.group(3), int(b.group(2) or 2)
        pid, age = f'P_fb{who}_{st}_{kind}', {1: 12, 2: 24, 3: 45}[st]
        im = crop(f)
        im.save(os.path.join(ROOT, 'assets', 'chars', pid + '.png'))
        t = thumb_crop(im); t.thumbnail((10000, 360)); t.save(os.path.join(ROOT, 'assets', 'thumbs', pid + '.webp'), quality=85)
        rows.append({'id': pid, 'ko': f'주인공 여 경국지색 {who}({BEAUTY[who]}) · {BEAUTY_KO.get(kind, kind)}{" · 35~54세" if st == 3 else " · 10~15세" if st == 1 else ""}', 'age': age, 'sex': 'female', 'src': os.path.basename(f)})
        continue
    m = re.match(r'player_([mf])([123])_(\d+|x)_(.+)\.png$', os.path.basename(f))
    if not m:
        continue
    sex, look, age, outfit = m.group(1), m.group(2), m.group(3), m.group(4)
    outfit = OUTFIT.get(outfit, outfit)
    # x: 나이 단계와 상관없이 쓰는 특별 그림(수장·반로환동). 메타데이터 나이는 그린 모습 기준 30
    pid = f'P_{sex}{look}_{"x" if age == "x" else stage(int(age))}_{outfit}'
    age = 30 if age == 'x' else int(age)
    im = crop(f)
    im.save(os.path.join(ROOT, 'assets', 'chars', pid + '.png'))
    t = thumb_crop(im); t.thumbnail((10000, 360)); t.save(os.path.join(ROOT, 'assets', 'thumbs', pid + '.webp'), quality=85)
    rows.append({'id': pid, 'ko': f'주인공 {"여" if sex == "f" else "남"} {LOOK[look]} · {KO.get(outfit, outfit)}',
                 'age': age, 'sex': 'female' if sex == 'f' else 'male', 'src': os.path.basename(f)})
json.dump(rows, open(os.path.join(ROOT, 'assets', 'roster_player.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(rows), 'player portraits:', ' '.join(r['id'] for r in rows))
