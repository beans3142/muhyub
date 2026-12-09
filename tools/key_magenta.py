"""Turn a picture drawn on a flat magenta (#FF00FF) background into a transparent PNG.

Pixels close to magenta become transparent; edge pixels with a magenta tint get partial alpha and the tint
removed. Used for character pictures made with Gemini, which cannot draw a transparent background.
Usage: python tools/key_magenta.py IN.png OUT.png
"""
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
# magenta-ness: red and blue high and alike, green low
m = np.clip((np.minimum(r, b) - g) / 255.0, 0, 1) * np.clip(1 - np.abs(r - b) / 120.0, 0, 1)
alpha = np.clip(1 - (m - 0.35) / 0.4, 0, 1)
# despill: pull red/blue toward green by the magenta amount on the kept edge pixels
k = np.clip(m * 1.2, 0, 1)[..., None]
lo = np.minimum(np.minimum(r, b), g * 1.0 + 40)[..., None]
rgb = a.copy(); rgb[..., [0, 2]] = (a[..., [0, 2]] * (1 - k) + np.minimum(a[..., [0, 2]], lo) * k)
# Gemini puts a small sparkle mark near the bottom-right corner: keep only the biggest opaque blob (the character)
from scipy import ndimage
lab, n = ndimage.label(alpha > 0.1)
if n > 1:
    sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1)); keep = 1 + int(np.argmax(sizes))
    big = ndimage.binary_dilation(lab == keep, iterations=3)
    alpha = np.where(big, alpha, 0)
out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
Image.fromarray(out).save(sys.argv[2])
