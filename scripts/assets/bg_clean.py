"""Clean a Gemini background picture and store it for the game.

Gemini stamps a sparkle mark near the bottom-right corner. It is covered with a feathered patch copied
from just left of it (the bottom of every background is plain ground, so the patch blends in).
Writes assets/bg/<name>.webp (1376 wide, quality 82).

Usage: python scripts/assets/bg_clean.py SRC.png NAME
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src, name = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB')
w, h = im.size
a = np.asarray(im).astype(np.float32)
# mark centre at about (91.2%, 84.4%) of a 1376x768 picture, radius about 34px
cx, cy, r = int(w * 0.912), int(h * 0.844), int(w * 0.026)
dx = int(r * 2.6)
y0, y1, x0, x1 = cy - r, cy + r, cx - r, cx + r
patch = a[y0:y1, x0 - dx:x1 - dx].copy()
yy, xx = np.mgrid[y0:y1, x0:x1]
d = np.hypot(xx - cx, yy - cy) / r
m = np.clip((1.0 - d) / 0.35, 0, 1)[..., None]
a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - m) + patch * m
out = Image.fromarray(a.clip(0, 255).astype(np.uint8))
if w != 1376:
    out = out.resize((1376, round(h * 1376 / w)), Image.LANCZOS)
out.save(os.path.join(ROOT, 'assets', 'bg', name + '.webp'), quality=82)
print('assets/bg/%s.webp' % name, out.size)
