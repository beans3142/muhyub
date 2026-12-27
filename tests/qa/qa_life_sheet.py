"""Draw _workspace/qa_lives.json (tests/qa/qa_life_faces.js) as one picture sheet per life: _workspace/qa_life_<n>.png"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
L = json.load(open(os.path.join(ROOT, '_workspace', 'qa_lives.json'), encoding='utf-8'))
f = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 13); W, H, C = 130, 190, 10
for n, life in enumerate(L):
    ps = life['people'][:60]; rows = (len(ps) + C - 1) // C
    im = Image.new('RGB', (W * C, 24 + rows * (H + 34)), 'white'); d = ImageDraw.Draw(im)
    d.text((4, 4), f"{life['fac']} · {life['age']}세까지 · {len(life['people'])}명", fill='black', font=f)
    for k, p in enumerate(ps):
        x, y = (k % C) * W, 24 + (k // C) * (H + 34); t = os.path.join(ROOT, 'assets', 'thumbs', p['art'] + '.webp')
        if os.path.exists(t):
            a = Image.open(t).convert('RGBA'); a.thumbnail((W - 4, H)); im.paste(a, (x + (W - a.width) // 2, y + H - a.height), a)
        d.text((x + 2, y + H), f"{p['role'][:9]} {p['age']}", fill='black', font=f); d.text((x + 2, y + H + 16), p['art'][:18], fill='#555', font=f)
    im.save(os.path.join(ROOT, '_workspace', f'qa_life_{n}.png'))
print(len(L))
