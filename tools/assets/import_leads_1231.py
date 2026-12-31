"""2026-12-31 사용자가 승인한 그림 열일곱 장을 게임 그림으로 옮긴다.
Usage: python tools/assets/import_leads_1231.py WORKSPACE_DIR EMEI_PNG
야율초 소년기, 설빙화 노년, 강소어 노년은 승인 전이거나 쓰지 않기로 해서 넣지 않는다. 방소연은 인물째 지웠다.
저웅 후보 두 장은 쌍둥이 형제 저웅(B)과 저호(A)로 나눴다. 예순 안팎의 그림뿐인 사파 수장은 서른여덟부터 이 그림을 쓴다.
옮긴 뒤 measure_figures.py, measure_heads.py, gen_portrait_meta.js, gen_art_index.js, build_pieces.cjs를 차례로 돌린다."""
import hashlib
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

root = Path(__file__).resolve().parents[2]
src_dir, emei = Path(sys.argv[1]), Path(sys.argv[2])
AGE, OLD = 'age_gaps_next_20261229/', 'missing_after_20261229/candidates/'
NEW, SAPA = 'portrait_refresh_main_efa5abbd/approved/', AGE + 'sapa_heads/candidates/'
M, Y = 'V2_macheolgu', 'V2_yayulcho'
# 게임 그림 id: (원본, 그림 속 나이, 이름, 성별)
TABLE = {
    Y + '_s0': (OLD + '야율초_어린 시절_후보.png', 8, '야율초 · 어린 시절', 'male'),
    Y + '_s3': ('npc_1230/야율초_중년기_봉인지움.png', 48, '야율초 · 중년', 'male'),
    Y + '_s4': (AGE + 'candidates/야율초_노년기_후보.png', 70, '야율초 · 노년', 'male'),
    M + '_s0': (OLD + '마철구_어린 시절_후보.png', 8, '마철구 · 어린 시절', 'male'),
    M + '_s1': (AGE + 'candidates/마철구_소년기_후보.png', 17, '마철구 · 소년기', 'male'),
    M + '_s3': (AGE + 'candidates/마철구_중년기_후보.png', 48, '마철구 · 중년', 'male'),
    M + '_s4': (AGE + 'candidates/마철구_노년기_후보.png', 70, '마철구 · 노년', 'male'),
    'V2_seolbinghwa_s3': (AGE + 'candidates/설빙화_중년기_후보.png', 60, '설빙화 · 빙궁을 되찾은 궁주', 'female'),
    'V2_namgunghyeon_daily': (AGE + 'prime_priority/candidates/남궁현_A_전성기후보.png', 28, '남궁현 · 평소', 'male'),
    'V2_jeoung': (SAPA + '저웅_B_화경수장후보.png', 62, '저웅 · 철혈방주', 'male'),
    'V2_jeoho': (SAPA + '저웅_A_화경수장후보.png', 62, '저호 · 철혈방 부방주', 'male'),
    'V2_pilhyeok': (SAPA + '필혁_A_화경수장후보.png', 60, '필혁 · 혈랑문주', 'male'),
    'V2_chaeryeon': (SAPA + '채련_A_화경수장후보.png', 66, '채련 · 흑사방주', 'female'),
    'V2_myocheong': (NEW + '묘청_전성기_A_승인.png', 28, '묘청 · 전성기', 'female'),
    'V2_songmyeonghan': (NEW + '송명한_전성기_B_승인.png', 28, '송명한 · 전성기', 'male'),
    'V2_oksoyeon': (NEW + '옥소연_전성기_A_승인.png', 28, '옥소연 · 전성기', 'female'),
    'Z_monk_9': (emei, 26, '아미파 무사', 'female'),
}
# 지도 위 작은 말은 이 글에서 옷과 쓰개를 읽는다(tools/assets/piece_spec.js)
EMEI = ('Single full-body standing character illustration for a wuxia life-simulation game, Korean murim webtoon style, transparent background. '
        'Character (a woman): a sword-bearing warrior nun of a Buddhist women\'s sect of Mount Emei, 26: lean and upright, plain oval face, narrow steady eyes, '
        'hair hidden under a pale grey cloth cap. Outfit: dark purple robe with pale lilac trim and lotus embroidery, wide pale sash, baggy trousers and wrapped boots, '
        'brown prayer beads on the right wrist, a straight sword in a purple sheath. EXPRESSION AND POSE: serious, one open palm held out.')
PEOPLE = {'묘청': ('pr_myocheong', 1490, 'f', [[2, 'V2_myocheong']]), '송명한': ('pr_song_myeonghan', 1490, 'm', [[2, 'V2_songmyeonghan']]),
          '옥소연': ('pr_ok_soyeon', 1493, 'f', [[2, 'V2_oksoyeon']]),
          **{n: (n, b, s, [[3, g], [4, g]]) for n, b, s, g in (('저웅', 1449, 'm', 'V2_jeoung'), ('저호', 1449, 'm', 'V2_jeoho'),
                                                              ('필혁', 1445, 'm', 'V2_pilhyeok'), ('채련', 1424, 'f', 'V2_chaeryeon'))}}


def stem_of(gid):
    return re.sub(r'_(s\d|daily)$', '', gid)


def load(name):
    p = root / 'art' / name
    return p, json.loads(p.read_text(encoding='utf-8'))


cast_roster, post_roster = load('roster_v2cast.json'), load('roster_post.json')
for gid, (rel, age, ko, sex) in TABLE.items():
    src = src_dir / rel
    a = np.array(Image.open(src).convert('RGBA'))
    al = a[..., 3]
    al[al < 48] = 0  # 배경을 지울 때 남은 옅은 얼룩
    lab, n = ndimage.label(al > 0, np.ones((3, 3)))
    size = ndimage.sum(al > 0, lab, range(1, n + 1))
    al[np.isin(lab, 1 + np.where(size < 60)[0])] = 0  # 떨어진 티끌
    a[al == 0] = 0
    im = Image.fromarray(a)
    im = ImageOps.expand(im.crop(im.getbbox()), 12, (0, 0, 0, 0))
    im.thumbnail((760, 960), Image.Resampling.LANCZOS)
    im.save(root / 'art/chars' / (gid + '.png'), optimize=True)
    left, top, right, bottom = im.getbbox()
    head = im.crop((left, top, right, top + int((bottom - top) * .38)))
    ImageOps.contain(head, (180, 180), Image.Resampling.LANCZOS).save(root / 'art/thumbs' / (gid + '.webp'), quality=90)
    roster = (cast_roster if gid.startswith('V2_') else post_roster)[1]
    row = next((r for r in roster if r['id'] == gid), None)
    if row is None:
        row = {'id': gid}
        same = [i for i, r in enumerate(roster) if stem_of(r['id']) == stem_of(gid)]
        roster.insert(same[-1] + 1 if same else len(roster), row)
    row.update({'ko': ko, 'age': age, 'sex': sex, 'prompt': EMEI if src == emei else '2026-12-31 새 초상 (승인)', 'src': f'_workspace/{rel}' if src != emei else 'Codex 2026-12-29',
                'srcSha256': hashlib.sha256(src.read_bytes()).hexdigest()})
    if gid.endswith('_daily'):
        row['variantOf'] = stem_of(gid)
    print(gid, im.size, n)
for path, roster in (cast_roster, post_roster):
    path.write_text(json.dumps(roster, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

# 나이대 연결
cast_path = root / 'v2/data/cast-portraits.js'
head, body = cast_path.read_text(encoding='utf-8').split('window.V2_CAST_PORTRAITS = ')
cast = json.loads(body.strip().rstrip(';'))
for name, (pid, born, sex, stages) in PEOPLE.items():
    cast[name] = {'id': pid, 'born': born, 'sex': sex, 'stages': stages}
for name, stem in (('마철구', M), ('야율초', Y), ('설빙화', 'V2_seolbinghwa')):
    cast[name]['stages'] = [[k, g] for k in range(5) for g in [stem + ('' if k == 2 else f'_s{k}')] if (root / f'art/chars/{g}.png').is_file()]
    print(name, cast[name]['stages'])
cast_path.write_text(head + 'window.V2_CAST_PORTRAITS = ' + json.dumps(cast, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
