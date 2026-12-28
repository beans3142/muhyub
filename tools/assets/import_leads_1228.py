"""염소화·설하린·도청하·강소어·뇌천붕의 새 초상(2026-12-28)을 게임 그림으로 옮긴다.
Usage: python tools/assets/import_leads_1228.py CAST_REFRESH_DIR
'승인'은 사용자가 고른 그림, '검수 전'은 사용자가 다 넣으라고 해서 두 안 가운데 하나를 먼저 넣은 그림이다.
강소어의 노년 그림은 아직 없다. 그 나이에는 중년 그림이 뜬다(v2/cast-visuals.js).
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
Y, H, D, G, N = 'V2_yeomsohwa', 'V2_seolharin', 'V2_docheongha', 'V2_gangsoeo', 'V2_noecheonbung'
OK, WAIT = '승인', '검수 전'
# 게임 그림 id: (원본, 그림 속 나이, 이름, 상태)
TABLE = {
    Y + '_s0': ('candidates/yeomsohwa/염소화_어린 시절_비교A.png', 8, '염소화 · 어린 시절', OK),
    Y + '_s1': ('candidates/yeomsohwa/염소화_소년기_비교A.png', 17, '염소화 · 소년기', OK),
    Y: ('candidates/yeomsohwa/염소화_전성기_비교A.png', 28, '염소화 · 전성기', OK),
    Y + '_s3': ('round4/염소화_중년_A.png', 48, '염소화 · 중년', WAIT),
    Y + '_s4': ('round4/염소화_노년_A.png', 70, '염소화 · 노년', WAIT),
    H + '_s0': ('candidates/seolharin/설하린_어린 시절_비교A.png', 8, '설하린 · 어린 시절', OK),
    H + '_s1': ('candidates/seolharin/설하린_소년기_비교A.png', 17, '설하린 · 소년기', OK),
    H + '_s1_white': ('candidates/seolharin/설하린_소년기 빙공 후_비교A.png', 20, '설하린 · 빙백신공을 배운 뒤', OK),
    H: ('candidates/seolharin/설하린_전성기_비교A.png', 28, '설하린 · 전성기', OK),
    H + '_s3': ('round4/approved/설하린_중년_A_문주복_승인.png', 48, '설하린 · 중년', OK),
    H + '_s4': ('round4/설하린_노년_B.png', 70, '설하린 · 노년', WAIT),
    D + '_s0': ('candidates/docheongha/도청하_어린 시절_비교B.png', 8, '도청하 · 어린 시절', OK),
    D + '_s1': ('candidates/docheongha/도청하_소년기_비교B.png', 17, '도청하 · 소년기', OK),
    D: ('candidates/docheongha/도청하_전성기_비교B.png', 28, '도청하 · 전성기', OK),
    D + '_s3': ('round2/candidates/docheongha/도청하_중년기_비교B_팔자주름.png', 48, '도청하 · 중년', WAIT),
    D + '_s4': ('round2/approved/도청하_노년기_B_승인.png', 70, '도청하 · 노년', OK),
    G + '_s0': ('approved_selections/강소어_어린 시절_A_승인.png', 8, '강소어 · 어린 시절', OK),
    G + '_s1': ('approved_selections/강소어_소년기_A_승인.png', 17, '강소어 · 소년기', OK),
    G: ('round2/approved/강소어_전성기_A_승인.png', 28, '강소어 · 전성기', OK),
    G + '_s3': ('round2/approved/강소어_중년기_A_승인.png', 48, '강소어 · 중년', OK),
    N + '_s0': ('approved_selections/뇌천붕_어린 시절_C_승인.png', 12, '뇌천붕 · 어린 시절', OK),
    N + '_s1': ('approved_selections/뇌천붕_소년기_C_승인.png', 20, '뇌천붕 · 소년기', OK),
    N: ('round2/approved/뇌천붕_전성기_C_승인.png', 30, '뇌천붕 · 전성기', OK),
    N + '_s3': ('approved_selections/뇌천붕_중년기_B_무기수정.png', 48, '뇌천붕 · 중년', OK),
    N + '_s4': ('approved_selections/뇌천붕_노년기_B_승인.png', 64, '뇌천붕 · 노년', OK),
}
RETIRED = [G + '_s4']  # 땋은 머리의 옛 그림. 새 얼굴과 다른 사람으로 보인다

roster_path = root / 'art/roster_v2cast.json'
roster = [r for r in json.loads(roster_path.read_text(encoding='utf-8')) if r['id'] not in RETIRED]
rows = {r['id']: r for r in roster}
for gid in RETIRED:
    (root / f'art/chars/{gid}.png').unlink(missing_ok=True)
    (root / f'art/thumbs/{gid}.webp').unlink(missing_ok=True)
for gid, (rel, age, ko, state) in TABLE.items():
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
        at = next(i for i, r in enumerate(roster) if r['id'] == H + '_s1') + 1
        roster.insert(at, row)
    row.pop('prompt', None)
    row.update({'ko': ko, 'age': age, 'sex': 'male' if gid.startswith((D, N)) else 'female',
                'prompt': f'2026-12-28 새 초상 ({state})', 'src': f'_workspace/cast_refresh_unfinished/{rel}',
                'srcSha256': hashlib.sha256(src.read_bytes()).hexdigest()})
    if gid == H + '_s1_white':
        row['variantOf'] = H + '_s1'
    print(gid, im.size, n)
roster_path.write_text(json.dumps(roster, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
