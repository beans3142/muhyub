"""위소청·당소미·당설의 채택 초상(2026-12-27)을 게임 그림으로 옮긴다.
Usage: python scripts/assets/import_lead_outfits.py CONFIRMED_DIR
CONFIRMED_DIR은 사용자가 채택한 원본과 picks.json이 든 폴더다. 채택이 아닌 그림이 표에 있으면 멈춘다.
이미 게임에 같은 그림이 있는 것(위소청 1·9·14, 당소미 1·2·4, 당설 1·2·3·5·6)은 옮기지 않는다.
옮긴 뒤 measure_figures.py, measure_heads.py, gen_portrait_meta.js, gen_art_index.js를 차례로 돌린다."""
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

root = Path(__file__).resolve().parents[2]
src_dir = Path(sys.argv[1])
picks = {i['id']: i for i in json.loads((src_dir / 'picks.json').read_text(encoding='utf-8'))['images']}
# 채택 번호: (게임 그림 id, 그림 속 나이, 이름, 어느 그림의 옷 바꾼 판인가)
W, S, D = 'V2_wisocheong', 'V2_dangsomi', 'V2_dangseol'
TABLE = {
    '위소청 2': (W + '_s1_daily', 17, '후기지수 평상복', W + '_s1'), '위소청 3': (W + '_daily', 28, '전성기 평상복', W),
    '위소청 6': (W + '_s3', 50, '중년', None), '위소청 8': (W + '_s4', 68, '노년', None),
    '위소청 10': (W + '_farm', 10, '화산에 오르기 전 농가', W + '_s0'), '위소청 11': (W + '_tianshan', 24, '천산에서 돌아온 차림', W),
    '위소청 12': (W + '_league2', 52, '맹주 정복 뒤', W + '_s3'), '위소청 13': (W + '_league', 42, '맹주 정복', W),
    '위소청 16': (W + '_wed1', 21, '혼례복 이른 나이', W + '_s1'), '위소청 17': (W + '_wed', 28, '혼례복', W),
    '당소미 3': (S, 32, '전성기', None), '당소미 5': (S + '_s4', 70, '노년', None),
    '당소미 6': (S + '_silk', 28, '석류자주 비단', S), '당소미 8': (S + '_red', 28, '붉은 겉옷', S),
    '당소미 9': (S + '_teal', 28, '청록 긴 옷', S), '당소미 11': (S + '_ochre', 28, '황토 저고리', S),
    '당소미 12': (S + '_navy', 28, '남색 활동복', S), '당소미 13': (S + '_outing', 28, '청록 나들이', S),
    '당소미 18': (S + '_plum', 20, '자두빛 저고리', S + '_s1'), '당소미 20': (S + '_war', 26, '전장', S),
    '당소미 21': (S + '_wed', 28, '혼례복', S),
    '당설 9': (D + '_silk', 28, '살구 비단', D), '당설 16': (D + '_clinic', 28, '진료', D),
    '당설 17': (D + '_league', 28, '무림맹 의약당', D), '당설 18': (D + '_war', 28, '전장', D),
}
roster_path = root / 'assets/roster_v2cast.json'
roster = json.loads(roster_path.read_text(encoding='utf-8'))
rows = {r['id']: r for r in roster}
for key, (gid, age, ko, base) in TABLE.items():
    pick = picks[key]
    if pick['status'] != '채택':
        raise SystemExit(f'채택이 아닌 그림: {key}')
    src = src_dir / Path(pick['file']).name
    a = np.array(Image.open(src).convert('RGBA'))
    al = a[..., 3]
    al[al < 48] = 0  # 배경을 지울 때 남은 옅은 얼룩
    if key == '당소미 20':  # 바닥 그림자는 빼고 신만 남긴다
        foot = al[int(al.shape[0] * .957):]
        foot[foot < 240] = 0
    if key == '당소미 5':  # 흰 바탕에서 딸 때 남은 밝은 테두리
        for _ in range(2):
            edge = (al > 0) & ndimage.binary_dilation(al == 0, np.ones((3, 3)))
            al[edge & (a[..., :3].min(-1) > 105)] = 0
    lab, n = ndimage.label(al > 0, np.ones((3, 3)))
    if n:
        size = ndimage.sum(al > 0, lab, range(1, n + 1))
        al[np.isin(lab, 1 + np.where(size < 60)[0])] = 0  # 떨어진 티끌
    a[al == 0] = 0
    im = Image.fromarray(a)
    im = ImageOps.expand(im.crop(im.getbbox()), 12, (0, 0, 0, 0))
    im.thumbnail((640, 960), Image.Resampling.LANCZOS)
    im.save(root / 'assets/chars' / (gid + '.png'), optimize=True)
    left, top, right, bottom = im.getbbox()
    head = im.crop((left, top, right, top + int((bottom - top) * .38)))
    ImageOps.contain(head, (180, 180), Image.Resampling.LANCZOS).save(root / 'assets/thumbs' / (gid + '.webp'), quality=90)
    row = rows.get(gid)
    if row is None:
        row = rows[gid] = {'id': gid}
        roster.append(row)
    row.update({'ko': f"{key.split()[0]} · {ko}", 'age': age, 'sex': 'female',
                'prompt': f'2026-12-27 user adopted: {key} {pick["title"]}', 'src': f'_workspace/portrait_inventory/confirmed/{src.name}',
                'srcSha256': hashlib.sha256(src.read_bytes()).hexdigest()})
    if base:
        row['variantOf'] = base
    print(key, gid, im.size)
roster_path.write_text(json.dumps(roster, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
