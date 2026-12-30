"""2026-12-30 주연 그림: 승인받은 새 주연 셋(당천우·조문환·소옥란)을 게임 그림으로 옮긴다.
Usage: python tools/assets/import_leads_1230.py WORKSPACE_DIR
곽은설 다섯 장은 사용자가 옛 그림을 전부 쓰라고 해서 커밋 2885b290 앞의 그림을 그대로 되돌렸다(이 스크립트가 만지지 않는다).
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
src_dir = Path(sys.argv[1])
AGE, OLD, NEW = 'age_gaps_next_20261229/candidates/', 'missing_after_20261229/candidates/', 'portrait_refresh_main_efa5abbd/approved/'
# 게임 그림 id: (원본, 그림 속 나이, 이름, 성별, 상태)
TABLE = {
    'V2_dangcheonu': (NEW + '당천우_활동기_A_승인.png', 28, '당천우 · 전성기', 'male', '승인'),
    'V2_jomunhwan': (NEW + '조문환_활동기_B_승인.png', 28, '조문환 · 전성기', 'male', '승인'),
    'V2_sookran': (NEW + '소옥란_활동기_C_승인.png', 28, '소옥란 · 전성기', 'female', '승인'),
}
PEOPLE = {'당천우': ('pr_dang_cheonu', 1489, 'm', 'V2_dangcheonu'), '조문환': ('pr_jo_munhwan', 1490, 'm', 'V2_jomunhwan'),
          '소옥란': ('pr_so_okran', 1491, 'f', 'V2_sookran')}

roster_path = root / 'art/roster_v2cast.json'
roster = json.loads(roster_path.read_text(encoding='utf-8'))
rows = {r['id']: r for r in roster}
for gid, (rel, age, ko, sex, state) in TABLE.items():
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
    row = rows.get(gid)
    if row is None:
        row = rows[gid] = {'id': gid}
        stem = re.sub(r'_s\d$', '', gid)
        same = [i for i, r in enumerate(roster) if re.sub(r'_s\d$', '', r['id']) == stem]
        roster.insert(same[-1] + 1 if same else len(roster), row)
    row.update({'ko': ko, 'age': age, 'sex': sex, 'prompt': f'2026-12-30 새 초상 ({state})', 'src': f'_workspace/{rel}',
                'srcSha256': hashlib.sha256(src.read_bytes()).hexdigest()})
    print(gid, im.size, n)
roster_path.write_text(json.dumps(roster, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')

# 나이대 연결
cast_path = root / 'v2/data/cast-portraits.js'
head, body = cast_path.read_text(encoding='utf-8').split('window.V2_CAST_PORTRAITS = ')
cast = json.loads(body.strip().rstrip(';'))
for name, (pid, born, sex, gid) in PEOPLE.items():
    cast.setdefault(name, {'id': pid, 'born': born, 'sex': sex, 'stages': []})
for name, stem in (('마철구', M), ('야율초', Y), ('설빙화', S), ('곽은설', 'V2_gwakeunseol'), *((n, p[3]) for n, p in PEOPLE.items())):
    cast[name]['stages'] = [[k, g] for k in range(5) for g in [stem + ('' if k == 2 else f'_s{k}')] if (root / f'art/chars/{g}.png').is_file()]
    print(name, cast[name]['stages'])
cast_path.write_text(head + 'window.V2_CAST_PORTRAITS = ' + json.dumps(cast, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
