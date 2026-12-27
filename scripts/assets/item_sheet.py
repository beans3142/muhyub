"""Cut a grid sheet of item pictures (drawn on flat magenta) into transparent item images.

Gemini can't draw a real transparent background, so item sheets are drawn on solid magenta
(#FF00FF). Each cell is keyed: pixels near magenta become transparent, edge pixels get partial
alpha and lose the magenta tint (unmixed). The result is cropped to the object (4px margin),
scaled to at most 256px and saved as assets/items/<id>.webp.

Usage: python scripts/assets/item_sheet.py SHEET.png ROWS COLS id1,id2,... [--out DIR] [--preview PREVIEW.png]
Ids go row by row; '-' skips a cell.
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def key(cell):
    a = np.asarray(cell.convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # Share of magenta mixed into the pixel: red and blue high, green low.
    m = np.clip((np.minimum(r, b) - g) / 255, 0, 1)
    cover = np.clip(1 - m, 0.02, 1)
    # Undo the mix (pixel = cover * item + (1 - cover) * magenta), so thin strings, hooks and
    # edges get back their own colour instead of a pink tint.
    out = np.dstack([(r - m * 255) / cover, g / cover, (b - m * 255) / cover]).clip(0, 255)
    # Nearly pure item stays opaque; nearly pure background (slightly uneven magenta) vanishes.
    alpha = np.clip((cover - 0.14) / 0.76, 0, 1)
    return Image.fromarray(np.dstack([out, alpha * 255]).astype(np.uint8))


def main():
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    sheet, rows, cols, ids = args[0], int(args[1]), int(args[2]), args[3].split(',')
    out = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(ROOT, 'assets', 'items')
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    os.makedirs(out, exist_ok=True)
    im = Image.open(sheet).convert('RGB')
    W, H = im.size
    tiles = []
    for i, iid in enumerate(ids):
        if iid == '-':
            continue
        r, c = divmod(i, cols)
        cell = im.crop((c * W // cols, r * H // rows, (c + 1) * W // cols, (r + 1) * H // rows))
        k = key(cell)
        al = np.asarray(k)[..., 3]
        ys, xs = np.where(al > 40)
        if not len(xs):
            print('empty cell', iid); continue
        # warn if the object touches the cell border (likely cut from a neighbour)
        touch = xs.min() <= 1 or ys.min() <= 1 or xs.max() >= al.shape[1] - 2 or ys.max() >= al.shape[0] - 2
        m = 4
        k = k.crop((max(0, xs.min() - m), max(0, ys.min() - m), min(k.width, xs.max() + 1 + m), min(k.height, ys.max() + 1 + m)))
        k.thumbnail((256, 256))
        k.save(os.path.join(out, iid + '.webp'), quality=90)
        tiles.append((iid, k))
        print(iid, k.size, 'TOUCHES BORDER' if touch else '')
    if prev:
        S = Image.new('RGB', (200 * len(tiles), 230), (60, 60, 60))
        d = ImageDraw.Draw(S)
        for i, (n, t) in enumerate(tiles):
            t = t.copy(); t.thumbnail((190, 190))
            S.paste(t, (i * 200 + (200 - t.width) // 2, 30), t)
            d.text((i * 200 + 4, 4), n, fill=(255, 255, 255))
        S.save(prev)


if __name__ == '__main__':
    main()
