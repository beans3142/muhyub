"""Names and saves the full-body pictures in art/chars.

Leads (V2_* and M25) stay PNG. Every other picture is webp. The game picks the
extension by the same rule in ui/core.js (artExt); tools/assets/charfile.cjs is the Node copy.
Pictures whose clothes the game repaints by key colour are saved lossless, because
ordinary webp shifts colours a little and leaves specks where the painter misses pixels.
char_lossless.json lists more pictures with that problem. It was measured on 2026-12-31 with
the real palSwap: a picture is on the list when 0.2% of its painted pixels differ clearly.

  python tools/assets/charfile.py    converts PNG files that should be webp, then deletes them
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CHARS = ROOT / 'art' / 'chars'
LEAD = re.compile(r'V2_|M25$')
LOSSLESS = set(json.loads(Path(__file__).with_name('char_lossless.json').read_text(encoding='utf-8')))
_meta = None


def char_path(i):
    return CHARS / (i + ('.png' if LEAD.match(i) else '.webp'))


def char_files():
    """Every picture in use. A leading underscore marks one that is set aside."""
    return sorted(p for p in CHARS.iterdir() if p.suffix in ('.png', '.webp') and p.name[0] != '_')


def keyed(i):
    global _meta
    if _meta is None:
        text = (ROOT / 'art' / 'portrait_meta.js').read_text(encoding='utf-8')
        _meta = json.loads(re.search(r'PORTRAIT_META\s*=\s*(\{.*\})', text, re.S).group(1))
    return i.startswith(('K_', 'P_')) or bool(_meta.get(i, {}).get('pal')) or i in LOSSLESS


def save_char(im, i, lossless=None):
    """Pass lossless=True for a new key-colour picture that is not in portrait_meta.js yet."""
    p = char_path(i)
    if p.suffix == '.png':
        im.save(p, optimize=True)
    elif keyed(i) if lossless is None else lossless:
        im.save(p, 'WEBP', lossless=True, quality=80, method=4)
    else:
        im.save(p, 'WEBP', quality=92, method=5)
    return p


def convert(old):
    from PIL import Image
    im = Image.open(old).convert('RGBA')
    new = Image.open(save_char(im, old.stem)).convert('RGBA')
    assert new.size == im.size and new.getchannel('A').tobytes() == im.getchannel('A').tobytes(), old
    old.unlink()
    return 1


if __name__ == '__main__':
    from multiprocessing import Pool
    todo = [p for p in sorted(CHARS.glob('*.png')) if p.name[0] != '_' and not LEAD.match(p.stem)]
    with Pool(4) as pool:
        print(sum(pool.imap_unordered(convert, todo, 8)), 'converted')
