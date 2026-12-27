"""Bring the second-batch portraits into the game.

Looks for <id>.png (ids of assets/roster_npc2.json) in _workspace/gen_in and in Downloads (ChatGPT
pictures saved there by the browser under their id), crops each to the figure and writes
assets/chars/<id>.png and a 360px-high thumbnail assets/thumbs/<id>.webp. Files named beauty_*.png
(경국지색 at another age) are copied to _workspace/player_trial for scripts/assets/build_player_art.py.
Pictures already in assets/chars are kept unless --force.

Usage: python scripts/assets/import_npc2.py [--force]
"""
import glob, json, os, shutil, sys
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import numpy as np
from PIL import Image


def crop(path):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 8)
    m = 6
    return im.crop((max(0, xs.min() - m), max(0, ys.min() - m), min(im.width, xs.max() + 1 + m), min(im.height, ys.max() + 1 + m)))


def thumb_crop(im, ratio=0.5):
    """Face thumbnails are shown with object-fit: cover in small boxes. A wide figure (cape spread,
    arm raised) would shrink to fit by height and the face would come out tiny, so the thumbnail is
    cut to at most ratio x height wide, centred on the head (opaque centroid of the top 4-12%)."""
    a = np.asarray(im)[..., 3] > 40
    h, w = a.shape
    if w <= h * ratio:
        return im.copy()
    band = a[int(h * 0.04):int(h * 0.12)]
    xs = np.where(band)[1]
    cx = int(xs.mean()) if len(xs) else w // 2
    cw = int(h * ratio)
    x0 = min(max(0, cx - cw // 2), w - cw)
    return im.crop((x0, 0, x0 + cw, h))



FORCE = '--force' in sys.argv
DIRS = [os.path.join(ROOT, '_workspace', 'gen_in'), os.path.expanduser(r'~\Downloads')]
ids = [r['id'] for r in json.load(open(os.path.join(ROOT, 'assets', 'roster_npc2.json'), encoding='utf-8'))]
done = []
for i in ids:
    dest = os.path.join(ROOT, 'assets', 'chars', i + '.png')
    if os.path.exists(dest) and not FORCE:
        continue
    src = next((os.path.join(d, i + '.png') for d in DIRS if os.path.exists(os.path.join(d, i + '.png'))), None)
    if not src:
        continue
    im = crop(src)
    im.save(dest)
    t = thumb_crop(im); t.thumbnail((10000, 360)); t.save(os.path.join(ROOT, 'assets', 'thumbs', i + '.webp'), quality=85)
    done.append(i)
for f in glob.glob(os.path.join(DIRS[1], 'beauty_*.png')):
    d = os.path.join(ROOT, '_workspace', 'player_trial', os.path.basename(f))
    if not os.path.exists(d) or FORCE:
        shutil.copy(f, d); done.append(os.path.basename(f))
print(len(done), 'imported:', ' '.join(done))
