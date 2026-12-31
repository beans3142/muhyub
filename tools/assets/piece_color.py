# 그림에서 머리, 살, 옷 색을 뽑는다. 자리는 몸 높이로 잰다
import json,sys
from PIL import Image
import numpy as np, re
from concurrent.futures import ProcessPoolExecutor
import pathlib
from charfile import char_path
ROOT=pathlib.Path(__file__).resolve().parents[2]
R=str(ROOT/'art/chars')+'/'
meta=json.loads(re.sub(r'^[\s\S]*?=\s*','',open(ROOT/'art/portrait_meta.js',encoding='utf8').read(),count=1).rstrip().rstrip(';'))
def hsv(a):
    m=a.max(-1);n=a.min(-1);d=m-n+1e-6;h=np.where(m==a[...,0],((a[...,1]-a[...,2])/d)%6,np.where(m==a[...,1],(a[...,2]-a[...,0])/d+2,(a[...,0]-a[...,1])/d+4))*60
    return h,d/(m+1e-6),m/255
def dom(px,k=6,skip=None):
    if len(px)<60: return []
    im=Image.fromarray(px[:len(px)//8*8].reshape(-1,8,3).astype('uint8')); q=im.quantize(k,method=Image.Quantize.MEDIANCUT); pal=np.array(q.getpalette()[:k*3]).reshape(-1,3); n=np.bincount(np.asarray(q).ravel(),minlength=k)[:len(pal)]
    o=[(int(n[i]),pal[i].tolist()) for i in np.argsort(-n) if n[i]]; return o
hx=lambda c:'#%02x%02x%02x'%tuple(int(v) for v in c)
def run(i):
    im=Image.open(char_path(i)).convert('RGBA'); im.thumbnail((700,700)); a=np.asarray(im).astype(float); al=a[...,3]>200; ys=np.where(al.any(1))[0]; H=ys[-1]-ys[0]; a=a[ys[0]:ys[-1]+1]; al=al[ys[0]:ys[-1]+1]; rgb=a[...,:3]
    m=meta.get(i,{}); kid=(m.get('age') or 30)<13; head=.26 if (m.get('age') or 30)<8 else .2 if kid else .145
    h,s,v=hsv(rgb); skin=al&(h>8)&(h<38)&(s>.16)&(s<.62)&(v>.55); dark=v<.13
    def band(y0,y1,xw,mask,cx=None):
        Y0,Y1=int(y0*H),int(y1*H); row=np.where(al[Y0:Y1].any(0))[0]
        if cx is None:
            w=al[Y0:Y1].sum(0); cx=(w*np.arange(len(w))).sum()/max(1,w.sum())
        x0,x1=int(max(0,cx-xw*H)),int(cx+xw*H); return rgb[Y0:Y1,x0:x1][mask[Y0:Y1,x0:x1]]
    fy=skin[:int(head*H)]; cx=(fy.sum(0)*np.arange(fy.shape[1])).sum()/max(1,fy.sum()) if fy.sum()>50 else None
    face=band(head*.45,head*.95,.05,skin,cx); hair=band(0,head*.5,.07,al&~skin,cx)
    cl=al&~dark; ns=cl&~skin
    up=dom(band(head+.06,.42,.085,ns)); mid=dom(band(.41,.47,.05,ns),4); lo=dom(band(.52,.74,.035,ns)); sk=dom(band(.52,.74,.12,ns))
    first=lambda l,av=None:next((c for n,c in l if av is None or np.abs(np.array(c)-av).sum()>70),None)
    main=np.array(first(up) or [120,110,100]); tr=first(up,main); 
    lift=lambda c:None if c is None else hx(np.clip(np.array(c)*1.12+6,0,255))
    hc=dom(hair,3)
    return i,{'skin':hx(np.clip(np.median(face,0)*1.02,0,255)) if len(face)>60 else None,'hair':hx(np.median(hair,0)) if len(hair)>40 else None,'main':lift(main),'trim':lift(tr),'belt':lift(first(mid,main) or first(mid)),'under':lift(first(lo)),'skirt':lift(first(sk))}
if __name__=='__main__':
    ids=json.load(open(sys.argv[1]))  # 그림 이름 목록 JSON, 둘째 인자는 결과 JSON
    with ProcessPoolExecutor(4) as e: json.dump(dict(e.map(run,ids)),open(sys.argv[2],'w'),indent=0)
