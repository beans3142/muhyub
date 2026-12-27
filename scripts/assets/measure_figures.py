# Measures every full-body picture in assets/chars by its alpha channel and writes assets/figure_bbox.json.
# Each entry is [canvas height, bbox top, head top, bbox bottom] in pixels.
# Head top is the first row, from the top, with an opaque run at least 6% of the figure height
# near the torso's centre column. That skips thin things held above the head (staffs, spears, rods)
# but keeps hair and buns. Eye corrections (a sword raised overhead, plates juggled above the head,
# hats, poses) live in scripts/assets/gen_portrait_meta.js, which turns these numbers into `fh`.
# Run: python scripts/assets/measure_figures.py   (then node scripts/assets/gen_portrait_meta.js)
import json, os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
D = os.path.join(ROOT, 'assets', 'chars')
out = {}
for f in sorted(os.listdir(D)):
    if not f.endswith('.png') or f.startswith('_'):
        continue
    a = np.array(Image.open(os.path.join(D, f)).convert('RGBA'))[:, :, 3] > 40
    rows = np.where(a.any(1))[0]
    if not len(rows):
        continue
    t, b = int(rows[0]), int(rows[-1]) + 1
    h = b - t
    need = max(4, int(0.06 * h))
    tor = a[t + int(.3 * h): t + int(.5 * h)]
    cols = tor.sum(0)
    cx = (cols * np.arange(len(cols))).sum() / max(1, cols.sum())
    win = 0.09 * h
    top = t
    for y in range(t, b):
        d = np.diff(np.concatenate(([0], a[y].astype(np.int8), [0])))
        st, en = np.where(d == 1)[0], np.where(d == -1)[0]
        if any(e - s >= need and abs((s + e) / 2 - cx) < win + (e - s) / 2 for s, e in zip(st, en)):
            top = y
            break
    out[f[:-4]] = [a.shape[0], t, top, b]
with open(os.path.join(ROOT, 'assets', 'figure_bbox.json'), 'w') as fp:
    fp.write('{\n' + ',\n'.join(f'"{k}":{json.dumps(v)}' for k, v in out.items()) + '\n}\n')
print(len(out), 'pictures measured')
