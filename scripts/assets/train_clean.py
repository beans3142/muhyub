"""Remove the generator's corner mark from training pictures (assets/train/*.webp).

The mark sits at the same spot in every 1152x648 picture (103px from the right and bottom edges, radius 21),
so a star-shaped mask there is filled in from its surroundings. Backgrounds already get the same treatment
in scripts/assets/bg_clean.py. Run it once per new picture: python scripts/assets/train_clean.py NAME [NAME ...]
"""
import os, sys
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for name in sys.argv[1:]:
    p = os.path.join(ROOT, 'assets', 'train', name + '.webp')
    a = np.asarray(Image.open(p).convert('RGB')).copy()
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    u, v = np.abs(xx - (w - 103)) / 23.0, np.abs(yy - (h - 103)) / 23.0
    m = ((np.sqrt(u) + np.sqrt(v)) <= 1.12).astype(np.uint8) * 255  # four-pointed star
    m = cv2.dilate(m, np.ones((3, 3), np.uint8))
    y0, x0 = h - 180, w - 180
    a[y0:, x0:] = cv2.inpaint(a[y0:, x0:], m[y0:, x0:], 5, cv2.INPAINT_TELEA)
    Image.fromarray(a).save(p, quality=88, method=6)
    print('assets/train/%s.webp' % name)
