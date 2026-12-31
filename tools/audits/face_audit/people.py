# 실제 플레이에서 선 사람을 무작위로 뽑아 이름표와 함께 한 장에 그린다: python tools/audits/face_audit/people.py OUT SEED FILE… (옷 색은 칠하지 않은 원본)
import sys, json, random, os
from PIL import Image, ImageDraw, ImageFont
out, seed = sys.argv[1], int(sys.argv[2]); l = {}
for f in sys.argv[3:]:
    for v in json.load(open(f, encoding='utf8'))['who'].values(): l[(v[3], v[1], v[2] // 10, v[6])] = v
l = sorted(l.values(), key=str); random.Random(seed).shuffle(l); l = [v for v in l if not v[6].startswith(('V2_', 'P_'))][:98]
W, H, N = 135, 235, 14; f = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 12)
im = Image.new('RGB', (W * N, (H + 36) * ((len(l) - 1) // N + 1)), (165, 170, 165)); d = ImageDraw.Draw(im)
for i, v in enumerate(l):
    x, y = i % N * W, i // N * (H + 36); a = Image.open(next(p for p in (f'art/chars/{v[6]}.webp', f'art/chars/{v[6]}.png') if os.path.exists(p))).convert('RGBA'); a = a.crop(a.getbbox()); a.thumbnail((W - 4, H - 4)); im.paste(a, (x + (W - a.width) // 2, y + H - a.height), a)
    d.text((x + 2, y + H), v[3][:12], font=f, fill=(0, 0, 0)); d.text((x + 2, y + H + 16), f"{'여' if v[1] == 'f' else '남'}{v[2]} {v[4][:9]}{'가족' if v[5] else ''}", font=f, fill=(90, 0, 0))
im.save(out, quality=88)
