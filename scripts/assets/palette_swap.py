"""Recolor the key-color clothing of a portrait into faction colors.

Base pictures for swapping are drawn with swappable clothing in flat key colors: the upper
garment in steel blue (about #4A78A8) and, on two-key bases, the sash/wrist guards/trousers
in green (about #4AA85A). Pixels in each hue band are recolored on their own: hue is
replaced, saturation and value are scaled, so ink lines, shading steps, skin, hair and props
stay as drawn. A palette is (upper, lower); a single (h, s, v) colors both. On a one-key base
(all blue) only the upper color is used.

Usage:
  python scripts/assets/palette_swap.py SRC.png OUT_DIR [--sheet SHEET.png] [--only name,name]
Writes OUT_DIR/<src stem>__<palette>.png for every palette in PALETTES.
"""
import colorsys, os, sys
import numpy as np
from PIL import Image, ImageDraw

KEY = (0.53, 0.70)  # hue band of the key blue (0..1)
KEY2 = (0.26, 0.42)  # hue band of the key green
# name: (hue 0..1, saturation scale, value scale). Saturation 0 gives grey/white cloth.
# Same palettes as src/ui/core.js PAL (the game paints in the browser; this tool makes review sheets).
# name: (upper, lower), each (hue 0..1, saturation scale, value scale). Saturation near 0 gives white/grey/black cloth.
PALETTES = {
    'key': None,
    'huashan': ((0.98, 0.95, 1.00), (0.60, 0.08, 1.45)),
    'wudang': ((0.60, 0.25, 0.90), (0.60, 0.15, 0.45)),
    'kunlun': ((0.60, 0.10, 1.55), (0.62, 0.65, 0.70)),
    'diancang': ((0.33, 0.70, 0.95), (0.33, 0.70, 0.70)),
    'teal': ((0.50, 0.85, 1.00), (0.50, 0.40, 0.60)),
    'tan': ((0.08, 0.55, 0.85), (0.08, 0.35, 0.55)),
    'snow': ((0.60, 0.10, 1.55), (0.60, 0.08, 1.30)),
    'purple': ((0.75, 0.60, 0.85), (0.75, 0.25, 0.50)),
    'grey': ((0.60, 0.06, 0.85), (0.60, 0.06, 0.55)),
    'black': ((0.60, 0.15, 0.45), (0.60, 0.15, 0.40)),
    'e_poor': ((0.09, 0.28, 1.05), (0.08, 0.22, 0.85)),
    'e_civ': ((0.63, 0.45, 0.70), (0.60, 0.12, 0.55)),
    'c_hemp': ((0.10, 0.35, 1.25), (0.08, 0.35, 0.80)),
    'c_brown': ((0.07, 0.55, 0.80), (0.08, 0.30, 0.55)),
    'c_indigo': ((0.63, 0.55, 0.70), (0.60, 0.12, 0.55)),
    'c_slate': ((0.58, 0.12, 0.85), (0.08, 0.30, 0.60)),
    'c_olive': ((0.17, 0.45, 0.75), (0.08, 0.30, 0.55)),
    'c_rust': ((0.03, 0.55, 0.80), (0.60, 0.12, 0.50)),
    'c_teal': ((0.48, 0.45, 0.70), (0.08, 0.30, 0.55)),
    'm_grey': ((0.60, 0.05, 0.95), (0.60, 0.05, 0.60)),
    'm_ochre': ((0.10, 0.75, 1.05), (0.07, 0.55, 0.70)),
    'm_brown': ((0.07, 0.45, 0.70), (0.60, 0.05, 0.65)),
}


def hsv_arrays(rgb):
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn + 1e-6
    h = np.where(mx == rgb[..., 0], ((rgb[..., 1] - rgb[..., 2]) / d) % 6,
                 np.where(mx == rgb[..., 1], (rgb[..., 2] - rgb[..., 0]) / d + 2, (rgb[..., 0] - rgb[..., 1]) / d + 4)) / 6
    s = (mx - mn) / (mx + 1e-6)
    return h, s, mx


def hsv_to_rgb(h, s, v):
    i = np.floor(h * 6).astype(int) % 6
    f = h * 6 - np.floor(h * 6)
    p, q, t = v * (1 - s), v * (1 - f * s), v * (1 - (1 - f) * s)
    choices = [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)]
    out = np.zeros(h.shape + (3,))
    for k, (r, g, b) in enumerate(choices):
        m = i == k
        out[m] = np.stack([r[m], g[m], b[m]], -1)
    return out


def key_mask(a, band=KEY):
    h, s, v = hsv_arrays(a[..., :3])
    return (h >= band[0]) & (h <= band[1]) & (s > 0.18) & (v > 0.10) & (a[..., 3] > 0.5)


def recolor(a, mask, col):
    h, s, v = hsv_arrays(a[..., :3])
    nh = np.full_like(h, col[0])
    ns = np.clip(s * col[1], 0, 1)
    nv = np.clip(v * col[2], 0, 1)
    out = a.copy()
    out[..., :3] = np.where(mask[..., None], hsv_to_rgb(nh, ns, nv), a[..., :3])
    return out


def swap(a, mask, pal, mask2=None):
    """mask: upper key (blue). mask2: lower key (green), may be None or empty."""
    if pal is None:
        return a
    up, lo = (pal if isinstance(pal[0], tuple) else (pal, pal))
    out = recolor(a, mask, up)
    if mask2 is not None and mask2.any():
        out = recolor(out, mask2, lo)
    return out


def main():
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    src, out_dir = args[0], args[1]
    only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else list(PALETTES)
    sheet_path = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
    os.makedirs(out_dir, exist_ok=True)
    a = np.asarray(Image.open(src).convert('RGBA')).astype(float) / 255
    mask, mask2 = key_mask(a), key_mask(a, KEY2)
    fig = max(1, (a[..., 3] > 0.5).sum())
    print(f'key-color pixels: blue {mask.sum() / fig * 100:.1f}%, green {mask2.sum() / fig * 100:.1f}% of the figure')
    stem = os.path.splitext(os.path.basename(src))[0]
    tiles = []
    for name in only:
        im = Image.fromarray((swap(a, mask, PALETTES[name], mask2) * 255).astype('uint8'))
        if name != 'key':
            im.save(os.path.join(out_dir, f'{stem}__{name}.png'))
        tiles.append((name, im))
    if sheet_path:
        bbox = tiles[0][1].getchannel('A').getbbox()
        W = 300
        sheet = Image.new('RGB', (W * len(tiles), 620), (205, 205, 205))
        d = ImageDraw.Draw(sheet)
        for i, (n, im) in enumerate(tiles):
            t = im.crop(bbox)
            t.thumbnail((W - 10, 590))
            sheet.paste(t, (i * W + (W - t.width) // 2, 24), t)
            d.text((i * W + 6, 6), n, fill=(0, 0, 0))
        sheet.save(sheet_path)


if __name__ == '__main__':
    main()
