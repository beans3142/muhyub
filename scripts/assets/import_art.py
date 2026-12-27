"""Import downloaded ChatGPT portraits into assets/chars by matching file names to roster prompts.

Downloaded files are named after the prompt text ("young-Buddhist-monk-18-shaven-head-...png",
with -b, -c ... for extra copies). Each file is matched to the roster row whose prompt
text shares the longest prefix. Rows of assets/roster.json that already have a picture are
treated as re-downloads and skipped, except ids listed in REDO. When the same text fits a
base row and an opposite-sex row (C29 and C29f), the file is compared with the existing
base picture: a near copy is a re-download, anything else belongs to the other row.

For every id the first file is cropped to the figure (6px margin) and written to
assets/chars/<id>.png, with a 360px-high thumbnail in assets/thumbs/<id>.webp. Other copies of the
same id go to _workspace/gen_in/_dups/ for review. Nothing in Downloads is deleted.

Usage: python scripts/assets/import_art.py [DOWNLOADS_DIR] [--since-hours 30] [--dry]
"""
import glob, json, os, re, shutil, sys, time
import numpy as np
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
DL = args[0] if args else os.path.expanduser(r'~\Downloads')
DRY = '--dry' in sys.argv
HOURS = float(sys.argv[sys.argv.index('--since-hours') + 1]) if '--since-hours' in sys.argv else 30
REDO = {'A06', 'A10'}
DUPS = os.path.join(ROOT, '_workspace', 'gen_in', '_dups')


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


rows = []
for f in sorted(glob.glob(os.path.join(ROOT, 'assets', 'roster*.json'))):
    for r in json.load(open(f, encoding='utf-8')):
        p = r.get('prompt', '')
        i = p.find('Character (')
        tail = re.sub(r'^[^:]*:\s*', '', p[p.find(')', i) + 1:]) if i >= 0 else p
        rows.append({'id': r['id'], 'base': os.path.basename(f) == 'roster.json', 's': slug(tail)})


def common(a, b):
    n = 0
    for x, y in zip(a, b):
        if x != y:
            break
        n += 1
    return n


def has(i):
    return os.path.exists(os.path.join(ROOT, 'assets', 'chars', i + '.png'))


def small(path):
    im = Image.open(path).convert('RGBA')
    bg = Image.new('RGBA', im.size, (128, 128, 128, 255))
    bg.alpha_composite(im)
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 20)
    if len(xs):
        bg = bg.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    return np.asarray(bg.convert('L').resize((32, 64))).astype(float)


def same_picture(a, b):
    return np.abs(small(a) - small(b)).mean() < 12


def crop(path):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 8)
    if not len(xs):
        return im, False
    m = 6
    return im.crop((max(0, xs.min() - m), max(0, ys.min() - m), min(im.width, xs.max() + 1 + m), min(im.height, ys.max() + 1 + m))), (a < 8).mean() > 0.2


if '--gen-in' in sys.argv:
    # Codex 결과(_workspace/gen_in/<id>.png, 이미 id 이름)를 잘라서 assets/chars·assets/thumbs에 넣는다
    GI = os.path.join(ROOT, '_workspace', 'gen_in')
    known = {r['id'] for r in rows}
    done = []
    for f in sorted(glob.glob(os.path.join(GI, '*.png'))):
        i = os.path.basename(f)[:-4]
        # 게임에 같은 id 그림이 있으면, Codex 결과가 그보다 새것일 때만 바꾼다(다시 그린 그림)
        dst = os.path.join(ROOT, 'assets', 'chars', i + '.png')
        if i not in known or (os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(f)):
            continue
        im, transparent = crop(f)
        if not DRY:
            im.save(os.path.join(ROOT, 'assets', 'chars', i + '.png'))
            t = im.copy(); t.thumbnail((10000, 360)); t.save(os.path.join(ROOT, 'assets', 'thumbs', i + '.webp'), quality=85)
        done.append(i if transparent else i + '(불투명)')
    print('imported from gen_in:', len(done), done)
    sys.exit()

since = time.time() - HOURS * 3600
files = sorted(f for f in glob.glob(os.path.join(DL, '*.png')) if os.path.getmtime(f) > since)
by_id, skipped, unmatched = {}, [], []
for f in files:
    name = os.path.basename(f)[:-4]
    key = slug(re.sub(r'-([b-z]|\d)$', '', name))
    n = max(common(key, r['s']) for r in rows)
    if n < min(len(key), 30):
        unmatched.append(name); continue
    cands = [r for r in rows if common(key, r['s']) == n]
    pick = None
    for r in cands:
        if r['base'] and has(r['id']) and r['id'] not in REDO:
            if same_picture(f, os.path.join(ROOT, 'assets', 'chars', r['id'] + '.png')):
                pick = ('skip', r['id']); break
    if not pick:
        other = [r for r in cands if not (r['base'] and has(r['id']) and r['id'] not in REDO)]
        if other:
            pick = ('take', other[0]['id'])
        else:
            pick = ('skip', cands[0]['id'])  # base row already drawn: an older take of the same prompt
    if pick[0] == 'skip':
        skipped.append((name, pick[1]))
    else:
        by_id.setdefault(pick[1], []).append(f)

print(f'files {len(files)}, new ids {len(by_id)}, re-downloads of existing pictures {len(skipped)}, unmatched {len(unmatched)}')
print('extra copies:', sum(len(v) - 1 for v in by_id.values()))
if DRY:
    for i, v in sorted(by_id.items()):
        print(i, len(v), os.path.basename(v[0])[:70])
    print('unmatched:', unmatched)
    sys.exit()
os.makedirs(DUPS, exist_ok=True)
opaque = []
for i, v in sorted(by_id.items()):
    v.sort(key=lambda p: (len(os.path.basename(p)), os.path.basename(p)))
    im, transparent = crop(v[0])
    if not transparent:
        opaque.append(i)
    im.save(os.path.join(ROOT, 'assets', 'chars', i + '.png'))
    t = im.copy(); t.thumbnail((10000, 360)); t.save(os.path.join(ROOT, 'assets', 'thumbs', i + '.webp'), quality=85)
    for k, p in enumerate(v[1:], 2):
        shutil.copy(p, os.path.join(DUPS, f'{i}-{k}.png'))
print('imported', len(by_id), '| no transparent background:', opaque)
json.dump({'ids': sorted(by_id), 'unmatched': unmatched, 'skipped': skipped, 'opaque': opaque},
          open(os.path.join(ROOT, '_workspace', 'gen_in', '_import.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
