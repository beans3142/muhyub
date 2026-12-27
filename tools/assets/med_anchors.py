# 운기조식 바탕 그림(art/med)의 위치표를 잰다. 실행: cd _workspace/med && python ../../tools/assets/med_anchors.py → anchors.json, marks.png(확인용). index.html MED_ANCHOR에 넣는다(아이 어깨는 손으로 고침)
import json, glob, os, sys
from PIL import Image, ImageDraw
import numpy as np
out = {}
for f in sorted(glob.glob('out/*.png')):
    k = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA'); a = np.array(im); H, W = a.shape[:2]
    al = a[:, :, 3] > 80; rows = np.where(al.any(1))[0]; top, bot = rows[0], rows[-1]
    def span(y):
        xs = np.where(al[y])[0]; return (xs[0], xs[-1]) if len(xs) else (W // 2, W // 2)
    wid = np.array([span(y)[1] - span(y)[0] for y in range(H)])
    # 목: 머리 아래 가장 좁은 줄(정수리에서 8~22% 사이)
    y0, y1 = top + int(H * .08), top + int(H * .24)
    neck = y0 + int(np.argmin(wid[y0:y1]))
    rgb0 = a[:, :, :3].astype(int); sk0 = (rgb0[:, :, 0] > 150) & (rgb0[:, :, 0] > rgb0[:, :, 1] + 10) & (rgb0[:, :, 1] > rgb0[:, :, 2] - 5) & al
    fm = np.zeros_like(sk0); fm[top:int(H * .42), int(W * .35):int(W * .65)] = True
    fy, fx = np.where(sk0 & fm)
    # 얼굴: 위쪽 가운데 살색 덩어리(목·가슴 노출을 빼려고 위 70%만)
    fy0, fy1 = fy.min(), fy.max(); keep = fy < fy0 + (fy1 - fy0) * .75; fy, fx = fy[keep], fx[keep]
    hc = (fy.min() + fy.max()) / 2; hr = max((fx.max() - fx.min()) / 2, (fy.max() - fy.min()) / 2) * 1.05
    neck = int(fy.max())
    # 어깨: 목 아래에서 폭이 목의 2.4배를 처음 넘는 줄
    sh = int(neck + H * (.08 if 'kid' in k else .065))
    l, r = span(sh); shL = (l + (r - l) * .12, sh); shR = (r - (r - l) * .12, sh)
    # 손: 가운데 아래쪽 살색 덩어리
    rgb = a[:, :, :3].astype(int); skin = (rgb[:, :, 0] > 150) & (rgb[:, :, 0] > rgb[:, :, 1] + 15) & (rgb[:, :, 1] > rgb[:, :, 2]) & al
    m = np.zeros_like(skin); m[int(H * .6):int(H * .84), int(W * .4):int(W * .6)] = True
    ys, xs = np.where(skin & m); hand = (xs.mean(), ys.mean()) if len(xs) else (W / 2, H * .7)
    dan = (W / 2, hand[1] - H * .065)
    chest = (W / 2, sh * .5 + dan[1] * .5)
    ey = (sh + hand[1]) / 2 + H * .03; l2, r2 = span(int(ey)); elL = (l2 + W * .05, ey); elR = (r2 - W * .05, ey)
    ky = bot - H * .07; l3, r3 = span(int(ky)); kL = (l3 + W * .06, ky); kR = (r3 - W * .06, ky)
    n = lambda p: [round(p[0] / W, 3), round(p[1] / H, 3)]
    out[k] = {'crown': n((W / 2, max(top + H * .01, hc - hr * 1.45))), 'head': n((W / 2, hc)), 'hr': round(hr / W, 3), 'brow': n((W / 2, hc - hr * .5)), 'chest': n(chest), 'dan': n(dan), 'shL': n(shL), 'shR': n(shR), 'elL': n(elL), 'elR': n(elR), 'hand': n(hand), 'kneeL': n(kL), 'kneeR': n(kR), 'seat': round(bot / H, 3)}
    d = ImageDraw.Draw(im)
    for kk, v in out[k].items():
        if isinstance(v, list): x, y = v[0] * W, v[1] * H; d.ellipse([x - 12, y - 12, x + 12, y + 12], fill=(255, 0, 0, 255)); d.text((x + 14, y - 8), kk, fill=(255, 255, 0, 255))
    im.resize((400, 400)).save(f'mark_{k}.png')
json.dump(out, open('anchors.json', 'w'), indent=0)
ims = [Image.open(f) for f in sorted(glob.glob('mark_*.png'))]
sheet = Image.new('RGBA', (400 * len(ims), 400), (40, 40, 40, 255))
for i, im in enumerate(ims): sheet.alpha_composite(im, (i * 400, 0))
sheet.save('marks.png'); print(json.dumps(out)[:400])
