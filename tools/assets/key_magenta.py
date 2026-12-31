"""Turn a picture drawn on flat magenta (#FF00FF) into a transparent PNG (Gemini cannot draw transparency).

The background is unmixed from edge pixels, so dark hair keeps no purple rim; only the biggest blob is kept (drops the sparkle mark).
Usage: python tools/assets/key_magenta.py IN.png OUT.png
"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
r,g,b=a[...,0],a[...,1],a[...,2]
bgc=np.median(np.concatenate([a[:8].reshape(-1,3),a[:, :8].reshape(-1,3)]),0)
full=min(bgc[0],bgc[2])-bgc[1]
m=np.clip((np.minimum(r,b)-g)/full,0,1)
bgmask=m>.8
tint=(np.minimum(r,b)-g>26)&(np.abs(r-b)<75)
# Purple cloth has the same tint as a background leak. When much of the inside is that colour it is cloth:
# leave it alone and unmix only the thin rim, otherwise the cloth turns grey and see-through.
inside=~ndimage.binary_dilation(bgmask,iterations=10)
purple=(tint&inside&(m<.5)).sum()>.04*max(inside.sum(),1)
if purple: tint&=m>.5
near=ndimage.binary_dilation(bgmask,iterations=3 if purple else 5)
t=np.where(near|tint,m,0)
al=1-t; al=np.where(al<.1,0,al)
rgb=np.clip((a-(1-al)[...,None]*bgc)/np.maximum(al,.1)[...,None],0,255)
# leftover tint near the rim
mx=rgb[...,1]+25
for c in (0,2):
    lim=np.where((near|tint)&(np.minimum(rgb[...,0],rgb[...,2])>mx),mx,255); rgb[...,c]=np.minimum(rgb[...,c],lim)
lab,n=ndimage.label(al>.15)
if n>1:
    s=ndimage.sum(np.ones_like(al),lab,range(1,n+1));k=ndimage.binary_dilation(lab==1+int(np.argmax(s)),iterations=2);al=np.where(k,al,0)
Image.fromarray(np.dstack([rgb,al*255]).astype(np.uint8)).save(sys.argv[2])
