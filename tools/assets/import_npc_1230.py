"""2026-12-30 모자랐던 자리의 NPC 그림(마을 여인·동영 노인·젊은 의원·어린 군졸·어린 비구니, 마적·수적·관부 사람)을 게임 그림으로 옮긴다.
Usage: python tools/assets/import_npc_1230.py FOLDER_OF_PNG
그림마다 새 대화에서 기존 그림과 같은 주문문으로 뽑았다. 한 대화에서 이어 뽑거나 자홍 배경을 시키면 그림체가 납작한 만화체로 흐른다."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

root = Path(__file__).resolve().parents[2]
src = Path(sys.argv[1])
rows = json.loads((src / 'rows.json').read_text(encoding='utf-8'))
path = root / 'art/roster_post.json'
raw = path.read_bytes().decode('utf-8')
roster = json.loads(raw)
have = {r['id']: r for r in roster}
for row in rows:
    a = np.array(Image.open(src / (row['id'] + '.png')).convert('RGBA'))
    al = a[..., 3]
    # 받은 그림의 속은 250쯤이고 둘레에 옅은 빛무리가 깔려 있다
    al[:] = np.clip((al.astype(int) - 110) * 255 // 110, 0, 255)
    lab, n = ndimage.label(al > 0, np.ones((3, 3)))
    size = ndimage.sum(al > 0, lab, range(1, n + 1))
    al[np.isin(lab, 1 + np.where(size < 80)[0])] = 0
    # 바깥 테두리에 남은 원색 얼룩은 먹선 색으로
    rim = (al > 0) & ndimage.binary_dilation(al == 0, iterations=5)
    mx, mn = a[..., :3].max(-1).astype(int), a[..., :3].min(-1).astype(int)
    a[rim & (mx - mn > 140), :3] = (24, 22, 24)
    a[al == 0] = 0
    im = Image.fromarray(a)
    im = ImageOps.expand(im.crop(im.getbbox()), 12, (0, 0, 0, 0))
    im.thumbnail((1254, 1254), Image.Resampling.LANCZOS)
    im.save(root / 'art/chars' / (row['id'] + '.png'), optimize=True)
    left, top, right, bottom = im.getbbox()
    head = im.crop((left, top, right, top + int((bottom - top) * .38)))
    ImageOps.contain(head, (180, 180), Image.Resampling.LANCZOS).save(root / 'art/thumbs' / (row['id'] + '.webp'), quality=90)
    if row['id'] in have:
        have[row['id']].update(row)
    else:
        roster.append(row)
    print(row['id'], im.size)
out = json.dumps(roster, ensure_ascii=False, indent=1) + ('\n' if raw.endswith('\n') else '')
path.write_bytes((out.replace('\n', '\r\n') if '\r\n' in raw else out).encode('utf-8'))
