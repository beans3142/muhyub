"""Bring NPC portraits (ids of art/roster_npc3.json, art/roster_more.json and art/roster_npcb.json) into the game.

Looks for <id>.png in _workspace/gen_in and in Downloads (ChatGPT pictures saved there by the browser
under their id), crops each to the figure and writes art/chars/<id>.webp and a 360px-high thumbnail
art/thumbs/<id>.webp. Pictures already in art/chars are kept unless --force. --only ID,ID limits the ids.
Run tools/assets/gen_portrait_meta.js and tools/assets/gen_art_index.js afterwards.

Usage: python tools/assets/import_npc3.py [--force] [--only ID,ID]
"""
import json, os, sys
import numpy as np
from PIL import Image
from charfile import char_path, save_char

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def crop(path):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 8)
    m = 6
    return im.crop((max(0, xs.min() - m), max(0, ys.min() - m), min(im.width, xs.max() + 1 + m), min(im.height, ys.max() + 1 + m)))


def thumb_crop(im, ratio=0.5):
    """Thumbnails are shown with object-fit: cover; a wide figure is cut to ratio x height around the head."""
    a = np.asarray(im)[..., 3] > 40
    h, w = a.shape
    if w <= h * ratio:
        return im.copy()
    xs = np.where(a[int(h * 0.04):int(h * 0.12)])[1]
    cx = int(xs.mean()) if len(xs) else w // 2
    cw = int(h * ratio)
    x0 = min(max(0, cx - cw // 2), w - cw)
    return im.crop((x0, 0, x0 + cw, h))


FORCE = '--force' in sys.argv
ONLY = next((a.split('=', 1)[1].split(',') for a in sys.argv if a.startswith('--only=')), None)
DIRS = [os.path.join(ROOT, '_workspace', 'gen_in'), os.path.expanduser(r'~\Downloads')]
ids = [r['id'] for f in ('roster_npc3.json', 'roster_more.json', 'roster_npcb.json') for r in json.load(open(os.path.join(ROOT, 'art', f), encoding='utf-8'))]
done = []
for i in ids:
    if ONLY and i not in ONLY:
        continue
    dest = char_path(i)
    if os.path.exists(dest) and not FORCE:
        continue
    src = next((os.path.join(d, i + '.png') for d in DIRS if os.path.exists(os.path.join(d, i + '.png'))), None)
    if not src:
        continue
    im = crop(src)
    if np.asarray(im)[..., 3].min() > 8:
        print('skip (no transparent background):', i); continue
    save_char(im, i)
    t = thumb_crop(im); t.thumbnail((10000, 360)); t.save(os.path.join(ROOT, 'art', 'thumbs', i + '.webp'), quality=85)
    done.append(i)
print(len(done), 'imported:', ' '.join(done))
