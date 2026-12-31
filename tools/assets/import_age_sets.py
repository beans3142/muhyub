"""나이별 그림(art/age_sets/)을 게임 그림(art/chars/)으로 옮긴다.

한 사람을 다섯 나이로 그린 벌에서, 그 사람(meta.line)에게 아직 없는 나이만 <뿌리>_s<나이 단계>로 넣는다.
같은 나이의 그림이 이미 있으면 원래 그림을 그대로 쓴다. 다만 원래 그림은 옷 색을 못 바꾸는데 새 그림은 바꿀 수 있으면
같은 사람의 다른 옷(_b)으로 함께 넣는다. 무기를 든 벌은 <뿌리>_s<단계>_<무기>가 된다.
이미 옮긴 그림을 다시 뽑아 art/age_sets/에 같은 이름으로 넣으면 그 자리의 그림만 새것으로 바꾼다.
옮긴 그림은 art/age_sets/에서 사라지고, 남은 것은 list.json의 stages에 적힌다. 원장은 art/roster_age.json이다.

  python tools/assets/import_age_sets.py        옮긴다. 이어서 아래를 차례로 돌린다
  gen_portrait_meta.js  measure_figures.py  measure_heads.py  gen_portrait_meta.js
  gen_art_index.js  gen_face_graph.py  build_pieces.cjs

칠하기 좋게 다듬는 것(색칠은 ui/core.js palSwap)
- 초록 천이 누렇게(색상 .16~.23) 또는 푸르게(.42~.53) 비껴 그려진 그림은 칠하면 군복 무늬 얼룩이 남는다. 천의 색상만 초록으로 고른다
- 배추·약초의 초록은 천으로 읽혀 까맣게 칠해진다. 채소 자리의 색상만 누런 초록으로 옮긴다
- 당주 옷 가슴의 빈 네모는 칠하면 흰 네모로 남는다. 양옆 옷감으로 메운다
"""
import json, re, shutil, zlib
from pathlib import Path

import numpy as np
from PIL import Image

from charfile import ROOT, char_path

SRC = ROOT / 'art' / 'age_sets'
THUMB = ROOT / 'art' / 'thumbs'
STAGES = [('child', 8, 1), ('teen', 13, 1), ('young', 25, 3), ('middle', 45, 3), ('old', 66, 4)]
KO = ['어린 시절', '열서너 살', '젊은 시절', '중년', '노년']

# 웃옷은 파랑, 띠와 바지는 초록으로 그려 옷 색을 바꿔 칠할 수 있는 벌(문파 옷 K_sect는 모두 그렇다)
KEYED = set('''A01_n1 A04_n1 A07_n1 A13_n1 A14_n1 A16 A17 A20 A22 A23 A23_n2 A23_n3 A23_n4 A23_n5 A23_n6 B01_s2 B02_n1 B07_s2 B11_n1 B12_n1
B13_n1 B13_s2 C07_n1 C07_n2 C07_n3 C07_n4 C07_n5 C07_n6 C07_n7 C13_n3 D01 E01_n2 E01_n3 E01_n5 E01_s3 E03_n2 G11 G12 G20 G21 Z_black_19 Z_civ_37
Z_craft_2 Z_farm_2 Z_farm_3 Z_farm_5 Z_farm_7 Z_fish_3 Z_merchant_4 Z_porter_1 Z_porter_2 Z_smith_3 Z_village_6 Z_tang_1'''.split())
# 비껴 그려진 초록 천을 고를 그림. 값은 고칠 자리의 아래 끝(그림 높이 비율)
CLOTH = {**{f'{k}_{s}': 1 for k in ('A16', 'A17', 'A22', 'Z_farm_7', 'Z_fish_3', 'A14_n1') for s, *_ in STAGES},
         'C07_n6_teen': 1, 'E01_n3_teen': 1, 'D01_young': 1, 'E01_n2_child': 1, 'E03_n2_middle': 1, 'Z_civ_37_child': 1, 'B01_s2_child': 1,
         'G12_teen': 1, 'B02_n1_child': 1, 'B02_n1_middle': 1, 'B02_n1_old': 1, 'B02_n1_teen': .17, 'B07_s2_middle': .13}
# 채소와 약초 자리(왼쪽, 위, 오른쪽, 아래. 그림에 대한 비율)
GREENS = {'G11_child': [(.48, .24, .82, .42)], 'G11_teen': [(.28, .17, .97, .32)], 'G11_young': [(.45, .2, .96, .4)], 'G11_middle': [(.66, .16, .97, .34)],
          'G12_child': [(.38, .21, .8, .4)], 'G12_young': [(.64, .22, .99, .36)], 'G12_old': [(.34, .53, .9, .66)],
          'A04_n1_child': [(.38, .55, .88, .68)], 'A04_n1_teen': [(.05, .22, .3, .33), (.78, .22, .92, .3)], 'A04_n1_young': [(.595, .37, .9, .455), (.47, .405, .6, .455)],
          'A04_n1_middle': [(.58, .36, .9, .52)], 'A04_n1_old': [(.3, .58, .85, .7)],
          'B07_s2_teen': [(.62, .16, 1, .28)], 'B07_s2_middle': [(.05, .15, .42, .26), (.66, .17, .97, .32)], 'B07_s2_old': [(0, .1, .36, .25)],
          'A28_n1_child': [(.33, .23, .74, .4), (.44, .4, .76, .495)], 'A28_n1_teen': [(.03, .45, .425, .58)], 'A28_n1_young': [(.03, .555, .39, .69), (.62, .555, .98, .69)],
          'A26_n4_young': [(.1, .125, .38, .225), (.6, .125, .95, .225)], 'A26_n5_middle': [(.01, .14, .47, .28)], 'Z_civ_24_child': [(.43, .6, .71, .66)],
          'A28_n2_teen': [(.03, .24, .27, .42), (.2, .36, .42, .42)], 'A28_n2_young': [(.03, .16, .56, .32)], 'A28_n2_middle': [(.02, .6, .48, .75)]}
# 이미 게임에 있는 그림의 채소도 함께 고친다
GREENS_OLD = {'G11': [(.68, .15, .99, .33)], 'G12': [(.62, .23, .99, .38)], 'A04_n1': [(.42, .54, .92, .68)]}
BADGE = {'K_sect_dgf_teen': (.517, .249, .634, .278), 'K_sect_dgf_young': (.547, .249, .666, .283), 'K_sect_dgf_middle': (.527, .246, .649, .282), 'K_sect_dgf_old': (.577, .259, .713, .296),
         'K_sect_dgm_middle': (.605, .262, .693, .298), 'K_sect_dgm_3_young': (.584, .241, .713, .29), 'K_sect_dgm_3_middle': (.6, .241, .712, .291), 'K_sect_dgm_3_old': (.608, .228, .73, .279),
         'dgf_3_kick_middle': (.595, .241, .676, .269), 'dgf_spear_middle': (.458, .27, .587, .307), 'dgm_5_sword_old': (.57, .277, .661, .31),
         'K_sect_dgf_2_teen': (.597, .261, .662, .288), 'K_sect_dgf_2_young': (.576, .236, .653, .265), 'K_sect_dgf_2_old': (.574, .264, .657, .296),
         'K_sect_dgf_3_child': (0.444, 0.27, 0.553, 0.308), 'K_sect_dgf_3_teen': (0.467, 0.236, 0.586, 0.272), 'K_sect_dgf_3_young': (0.552, 0.226, 0.678, 0.261), 'K_sect_dgf_3_middle': (0.528, 0.234, 0.623, 0.27), 'K_sect_dgf_3_old': (0.591, 0.269, 0.696, 0.309), 'K_sect_dgm_2_teen': (0.494, 0.262, 0.669, 0.313), 'K_sect_dgm_2_young': (0.42, 0.245, 0.615, 0.309), 'K_sect_dgm_2_middle': (0.464, 0.242, 0.632, 0.303), 'K_sect_dgm_2_old': (0.44, 0.254, 0.628, 0.315), 'K_sect_dgm_4_child': (0.502, 0.313, 0.664, 0.364), 'K_sect_dgm_4_teen': (0.506, 0.272, 0.652, 0.316), 'K_sect_dgm_4_young': (0.509, 0.264, 0.662, 0.317), 'K_sect_dgm_4_middle': (0.495, 0.271, 0.652, 0.321), 'K_sect_dgm_4_old': (0.47, 0.265, 0.636, 0.318), 'K_sect_dgm_5_middle': (0.632, 0.282, 0.725, 0.321), 'K_sect_dgm_5_old': (0.535, 0.288, 0.649, 0.327), 'K_sect_dgm_5_child': (0.595, 0.323, 0.715, 0.373), 'K_sect_dgm_5_teen': (0.555, 0.283, 0.69, 0.32), 'K_sect_dgm_5_young': (0.585, 0.265, 0.7, 0.309)}
# 칼날을 빼 든 그림. 싸움 상대가 아니면 새로 고르지 않는다(ui/core.js)
BLADE = set('''C07_n2_young D01_n1_young D05_young D05_middle C13_n13_old dgm_5_sword_teen dgm_5_sword_middle g2f_3_sword_teen g2f_3_sword_middle g2m_7_sword_teen g2m_7_sword_middle
g3f_6_sword_teen g3f_6_sword_middle g3m_8_sword_teen g3m_8_sword_middle g1f_n4_sword_young g2m_6_sword_young g3f_3_sword_young g3m_5_sword_young
dgm_3_saber_teen dgm_3_saber_young dgm_3_saber_middle dgm_3_saber_old g2m_2_saber_teen g2m_2_saber_young g2m_2_saber_middle g2m_2_saber_old
K_sect_hdf_n1_young g3f_n1_saber_teen g3f_n1_saber_young g3f_n1_saber_middle g3f_n1_saber_old'''.split())
# 일을 나타내는 차림이라 여느 아이에게 못 입히는 어린아이 그림
JOBKID = {'Z_gov_6', 'Z_gov_7', 'Z_gov_10', 'Z_black_21', 'K_sect_g2f_6', 'Z_gov_5', 'Z_gov_24', 'Z_dongying_1', 'Z_dongying_2', 'Z_dongying_3', 'Z_dongying_4', 'Z_dongying_5'}
RICHKID = {'C19', 'C19f', 'C19f_n1', 'C20', 'C20f', 'D05', 'D04_n1', 'C18', 'C18f', 'G03', 'Z_gov_1', 'Z_gov_2', 'Z_gov_4', 'Z_gov_22', 'Z_shady_3'}
# 머리를 기른 어른으로 그려진 승려. 절 사람은 머리를 깎으므로 쓰지 않는다. 열여섯 아래는 아직 머리를 깎지 않은 행자로 본다
HAIRY = {'Z_monk_2_young', 'Z_monk_3_young', 'Z_monk_3_middle', 'Z_monk_8_young', 'Z_monk_8_middle', 'Z_monk_8_old', 'Z_monk_10_young'}
HAIRKID = {'Z_monk_1_teen', 'Z_monk_2_child', 'Z_monk_2_teen', 'Z_monk_3_child', 'Z_monk_3_teen', 'Z_monk_8_teen', 'Z_monk_10_child', 'Z_monk_10_teen'}
POORKID = {'C13_n12', 'Z_shady_7', 'Z_shady_5', 'Z_black_18'}


def thumb_crop(im, ratio=.5):
    """import_npc2.py와 같은 섬네일 자르기: 넓은 그림은 머리를 가운데 두고 높이의 절반 폭으로 자른다"""
    a = np.asarray(im)[..., 3] > 40; h, w = a.shape
    if w <= h * ratio: return im.copy()
    xs = np.where(a[int(h * .04):int(h * .12)])[1]; cx = int(xs.mean()) if len(xs) else w // 2; cw = int(h * ratio); x0 = min(max(0, cx - cw // 2), w - cw)
    return im.crop((x0, 0, x0 + cw, h))


def hsv(rgb):
    x = rgb / 255.; mx = x.max(-1); mn = x.min(-1); d = mx - mn + 1e-9; r, g, b = x[..., 0], x[..., 1], x[..., 2]
    return np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6, d / (mx + 1e-9), mx


def rgb(h, s, v):
    k = np.floor(h * 6); f = h * 6 - k; k = k.astype(int) % 6; p, q, t = v * (1 - s), v * (1 - f * s), v * (1 - (1 - f) * s)
    return np.stack([np.choose(k, c) for c in ((v, q, p, p, t, v), (t, v, v, q, p, p), (p, p, t, v, v, q))], -1) * 255


def tidy(a, key, greens=None):
    """a: RGBA 실수 배열. 고쳤으면 True"""
    H, W = a.shape[:2]; done = False
    if key in CLOTH:
        n = int(H * CLOTH[key]); h, s, v = hsv(a[:n, :, :3]); al = a[:n, :, 3] > 20
        m = al & (h >= .155) & (h < .23) & (s > .14) & (v > .05) | al & (h >= .42) & (h < .53) & (s > .14) & (v > .05)
        a[:n, :, :3][m] = rgb(np.full(m.sum(), .33), s[m], v[m]); done = True
    for x0, y0, x1, y1 in greens or GREENS.get(key, []):
        sl = np.s_[int(H * y0):int(H * y1), int(W * x0):int(W * x1), :3]; h, s, v = hsv(a[sl]); m = (h >= .225) & (h < .5) & (s > .08)
        a[sl][m] = rgb(np.full(m.sum(), .215), s[m], v[m]); done = True
    if key in BADGE:
        x0, y0, x1, y1 = BADGE[key]; X0, X1, Y0, Y1 = int((x0 - .02) * W), int((x1 + .02) * W) + 1, int((y0 - .008) * H), int((y1 + .008) * H) + 1
        for y in range(Y0, Y1):
            A, B = a[y, X0].copy(), a[y, X1].copy()
            if A[:3].sum() < 180: A = B
            if B[:3].sum() < 180: B = A
            t = (np.arange(X0, X1 + 1) - X0)[:, None] / (X1 - X0); a[y, X0:X1 + 1] = A * (1 - t) + B * t
        done = True
    return done


def lossless(a, path):
    Image.fromarray(np.clip(np.rint(a), 0, 255).astype('uint8')).save(path, 'WEBP', lossless=True, quality=80, method=4)


def main(old_too=False):
    meta = json.loads(re.search(r'PORTRAIT_META\s*=\s*(\{.*\})', (ROOT / 'art/portrait_meta.js').read_text(encoding='utf-8'), re.S).group(1))
    rows = {}
    for f in sorted((ROOT / 'art').glob('roster*.json')):
        for r in json.loads(f.read_text(encoding='utf-8')): rows.setdefault(r['id'], r)
    sets = json.loads((SRC / 'list.json').read_text(encoding='utf-8')); book = ROOT / 'art' / 'roster_age.json'
    out = json.loads(book.read_text(encoding='utf-8')) if book.exists() else []; have = {r['id'] for r in out}
    def put(src, key, i): # 다듬어 게임 그림과 섬네일로 넣는다
        a = np.asarray(Image.open(src).convert('RGBA')).astype(float).copy(); dst = char_path(i)
        if tidy(a, key): lossless(a, dst); src.unlink()
        else: shutil.move(src, dst)
        t = thumb_crop(Image.open(dst).convert('RGBA')); t.thumbnail((10000, 360)); t.save(THUMB / f'{i}.webp', quality=85)
    redo = 0
    for r in out:
        key = f"{r['set']}_{re.search(r'[(](child|teen|young|middle|old)[)]', r['prompt']).group(1)}"; src = SRC / f'{key}.webp'
        if src.exists(): put(src, key, r['id']); redo += 1
    stage = lambda a: 0 if a < 10 else 1 if a < 16 else 2 if a < 35 else 3 if a < 55 else 4
    old = {}
    for k, m in meta.items():
        if m.get('line') and k not in have and char_path(k).exists(): old.setdefault(m['line'], {}).setdefault(stage(m['age']), k)
    left = {}
    for key in sorted(sets, key=lambda k: ('weapon' in sets[k], not k.startswith(('K_', 'Z_')), k)):
        frm, wp = sets[key]['from'], sets[key].get('weapon'); m = meta[frm]; root = re.sub(r'_s\d(_[a-z]+)?$', '', frm); line = m['line']; sect = frm.startswith('K_'); paint = sect or key in KEYED or bool(m.get('pal')); pal = m.get('pal') or 'civ'
        for st, (nm, age, sp) in enumerate(STAGES):
            src = SRC / f'{key}_{nm}.webp'
            if not src.exists(): continue
            if f'{key}_{nm}' in HAIRY: left.setdefault(key, []).append(nm); continue
            base = old.get(line, {}).get(st); i = f'{root}_s{st}' + (f'_{wp}' if wp else ''); twin = None
            if wp: twin = base or (f'{root}_s{st}' if f'{root}_s{st}' in have else None)
            elif base or i in have:
                fresh = i in have and not base # 같은 사람의 벌이 둘이다: 둘째 벌은 다른 옷
                if not fresh and (sect or not paint or meta[base].get('pal')): left.setdefault(key, []).append(nm); continue
                twin = base or i; i = f'{root}_s{st}_b'
            assert i not in have and i not in meta and not char_path(i).exists(), i
            put(src, f'{key}_{nm}', i)
            ag = age + zlib.crc32(f'{line}{st}'.encode()) % (2 * sp + 1) - sp
            r = {'id': i, 'ko': f"{(rows[frm].get('ko') or frm).split(' — ')[0]} — {KO[st]}", 'age': ag, 'sex': rows[frm]['sex'], 'of': frm, 'set': key, 'prompt': f'Same person as {frm}, one of five ages drawn in one picture ({nm}). See tools/assets/age_sets.py.'}
            if paint: r['pal'] = pal
            if sect and frm != 'K_sect_g2f_6': r.pop('pal', None)
            if twin: r['twin'] = twin
            if f'{key}_{nm}' in BLADE: r['blade'] = 1
            if f'{key}_{nm}' in HAIRKID: r['hair'] = 1
            if st == 0: r.update({'only': 1} if frm in JOBKID else {'wb': 2} if frm in RICHKID or m.get('wb') == 2 else {'wb': 0} if frm in POORKID or m.get('cls') == 'beggar' or m.get('wb') == 0 else {})
            out.append(r); have.add(i)
    ids = {r['id'] for r in out} # 무기를 든 벌이 먼저 들어와 있었으면, 뒤에 들어온 무기 없는 벌과 옷만 다른 짝으로 잇는다
    for r in out:
        t = re.sub(r'(_s\d)_[a-z]{2,}$', r'\1', r['id'])
        if t != r['id'] and t in ids and not r.get('twin'): r['twin'] = t
    for k, b in GREENS_OLD.items() if old_too else ():
        a = np.asarray(Image.open(char_path(k)).convert('RGBA')).astype(float).copy(); tidy(a, k, b); lossless(a, char_path(k))
        t = thumb_crop(Image.open(char_path(k)).convert('RGBA')); t.thumbnail((10000, 360)); t.save(THUMB / f'{k}.webp', quality=85)
    book.write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in out) + '\n]\n', encoding='utf-8')
    keep = {k: {**sets[k], 'stages': left[k]} for k in sets if k in left}
    (SRC / 'list.json').write_text(json.dumps(keep, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('다시 뽑아 바꾼 그림', redo, '| 넣은 그림', len(out), '| 원래 그림을 쓰는 나이', sum(map(len, left.values())))


if __name__ == '__main__': main()
