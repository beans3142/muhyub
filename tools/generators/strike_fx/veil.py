# 막 접기: 점 수백만 개를 얇은 막에 뿌리고 막을 휘고 접는다. 겹친 곳이 저절로 진해진다. 빛으로 더할 실수 배열(.npy)을 만든다
# 쓰는 법과 규칙: docs/design/combat/strike-fx.md
import os,sys
import numpy as np
from scipy import ndimage as nd
W,H=720,720
def nz(seed,n=5,f=(1,3.5)):
    r=np.random.default_rng(seed);K=r.uniform(*f,(n,3))*r.choice([-1,1],(n,3));P=r.uniform(0,6.28,n);A=1/np.linalg.norm(K,axis=1);A/=A.sum()
    return lambda u,v,t:sum(a*np.sin(k[0]*u+k[1]*v+k[2]*t+p) for a,k,p in zip(A,K*np.array([3,3,1.]),P))
class Lay:
    def __init__(s,w=W,h=H): s.w,s.h=w,h; s.D=np.zeros((h,w)); s.C=np.zeros((h,w))
    def pts(s,x,y,w,hue):
        w=np.broadcast_to(w,x.shape);hue=np.broadcast_to(hue,x.shape)
        fx=np.floor(x);fy=np.floor(y);ax=x-fx;ay=y-fy
        for dx,dy,k in((0,0,(1-ax)*(1-ay)),(1,0,ax*(1-ay)),(0,1,(1-ax)*ay),(1,1,ax*ay)):
            X=(fx+dx).astype(int);Y=(fy+dy).astype(int);m=(X>=0)&(X<s.w)&(Y>=0)&(Y<s.h);i=Y[m]*s.w+X[m];q=(w*k)[m]
            s.D+=np.bincount(i,q,s.w*s.h).reshape(s.h,s.w);s.C+=np.bincount(i,q*hue[m],s.w*s.h).reshape(s.h,s.w)
RAMP=np.array([[.10,.30,.95],[.12,.62,1.0],[.32,.36,1.0],[.62,.24,.98],[.85,.40,1.0]])  # 남청 → 하늘 → 청보라 → 보라 → 연보라
def hue(c,R=RAMP):
    c=np.clip(c,0,1)*(len(R)-1);i=np.minimum(c.astype(int),len(R)-2);f=(c-i)[...,None];return R[i]*(1-f)+R[i+1]*f
def tone(L,k=1.,R=RAMP,halo=1.,wh=1.):
    D=L.D*k;C=L.C/np.maximum(L.D,1e-9);t=1-np.exp(-D);col=hue(C,R)
    body=col*(t[...,None]**.9)*1.05; core=np.clip((t-.86)/.14,0,1)**2.2*wh; img=body+(1-body.clip(0,1))*core[...,None]*.95
    for sg,a in((3,.35),(11,.4),(34,.45)):
        b=nd.gaussian_filter(t,sg);cc=nd.gaussian_filter(L.C*k,sg)/np.maximum(nd.gaussian_filter(D,sg),1e-6);img=img+hue(cc,R)*(b*a*halo)[...,None]
    return img
def screen(bg,e): e=np.clip(e,0,1.6);return 1-(1-bg)*np.clip(1-e*.98,0,1)
W,H=560,640;N=22;mv,OUT=sys.argv[1],sys.argv[2];os.makedirs(OUT,exist_ok=True);CX,CY=280,250
IRON=np.array([[.16,.24,.40],[.42,.62,.86],[.55,.68,.95],[.36,.36,.80],[.45,.25,.70]]);GOLD=np.array([[1,.62,.16],[1,.42,.08],[.95,.22,.10],[.62,.10,.22],[.35,.08,.30]]);VEN=np.array([[.62,.95,.18],[.25,.80,.20],[.08,.55,.32],[.30,.20,.62],[.45,.12,.55]])
R={'wolf':IRON,'fist':GOLD,'venom':VEN}[mv]
ease=lambda x:1-(1-np.clip(x,0,1))**3; ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
for i in range(N):
    t=i/(N-1);L=Lay(W,H);r=np.random.default_rng(3)
    if mv=='wolf':
        for j in range(3):
            tj=t-j*.05;head=ease(tj/.17);tail=ss(.16,1.,tj)*.9
            if tj<=0: continue
            for k,(n,wd,sd) in enumerate(((420000,66,1),(340000,118,2),(170000,30,3))):
                u=r.random(n);v=r.random(n);u=tail+(head-tail)*u if head>tail else u
                s=r.random(n)<.45;v=np.where(s,(np.floor(v*26)+.5+.1*r.standard_normal(n))/26,v)
                f1=nz(j*9+sd,6,(1.2,5));f2=nz(j*9+sd+4,5,(1,3));g=t*1.6
                fold=(.25+1.1*t)*f1(u*1.6,v*1.7,g);w=wd*np.sin(np.pi*np.clip(u,0,1)**.8)**.8*(1+.5*t)
                vv=v**1.5+fold*(.12+v)*.9;lag=.10*v*v+.05*f2(u*2,v*2,g)*t
                th=-.62+1.24*(u-lag);rad=420-w*vv+30*t*t;x=rad*np.sin(th);y=-rad*np.cos(th)+375
                a=-.5;yy=y+45;c,sn=np.cos(a),np.sin(a);J=j-1;xx=x*1.12
                X=CX+xx*c-yy*sn-J*20+6;Y=CY+xx*sn+yy*c+J*76-8
                q=np.exp(-v*2.6)*(1-ss(.35,1,t)*(.6+.4*v))*(1 if sd<3 else 1.6)*np.clip((u-tail)*9,0,1)
                L.pts(X,Y,q*.055,np.clip(.12+.42*v+.65*t*(.5+v),0,1))
        k=1.25;hl=.9
    elif mv=='fist':
        th=.30
        if t<th: # 눌린 기운이 아래에서 한 점으로 빨려 든다
            q=t/th;n=700000;p=r.random(n)*2*np.pi;v=r.random(n);f=nz(5,6,(1,4));z=np.clip(q*1.25-v*.75,0,1);zz=ease(z);rad=(150*(1-zz)**1.3+16)*(1+.38*f(np.sin(p)*1.3,np.cos(p)*1.3+v,q*2));sw=p+3.2*v+q*2.5
            X=CX+150*(1-zz)+rad*np.cos(sw);Y=CY+300*(1-zz)+rad*np.sin(sw)*.8;L.pts(X,Y,.05*(z>0)*(1-v)**.6,.05+.45*v)
        q=np.clip((t-th)/(1-th),0,1)
        if t>=th-.02:
            for sd,(n,A) in enumerate(((800000,1.),(500000,.62),(260000,1.35))):
                p=r.random(n)*2*np.pi;v=r.random(n);s=r.random(n)<.35;v=np.where(s,(np.floor(v*18)+.5+.12*r.standard_normal(n))/18,v)
                f=nz(20+sd,7,(1,3.6));f2=nz(40+sd,5,(2,6));e=ease(q*1.25)
                c,sn=np.cos(p),np.sin(p);ridge=np.abs(f2(c*2.2,sn*2.2,0))**.7
                rr=(34+225*A*e)*(1-.62*v**1.4*(1-.35*q))*(1+(.18+.45*q)*f(c*1.5+v*.7,sn*1.5,q*1.3))*(.72+.75*ridge*(1-v*.5))
                pp=p+.35*f(sn*2,c*2+v*2,q)*(.3+q);X=CX+rr*np.cos(pp);Y=CY+rr*np.sin(pp)*.93
                L.pts(X,Y,.052*np.exp(-v*1.7)*(1-ss(.25,1,q))*(1.5-.9*q),np.clip(.1+.38*v+.62*q,0,1))
            n=200000;g=r.standard_normal((2,n))*(10+34*ease(q*2));L.pts(CX+g[0],CY+g[1],.10*(1-ss(0,.3,q)),.02)
        k=1.25;hl=1.
    else:
        for sd,(n,sx) in enumerate(((800000,1.),(600000,.7),(400000,1.25))):
            p=r.random(n)*2*np.pi;v=r.random(n);s=r.random(n)<.35;v=np.where(s,(np.floor(v*20)+.5+.1*r.standard_normal(n))/20,v)
            f=nz(60+sd,7,(.8,3.2));f2=nz(80+sd,7,(.8,3.2));g=t*1.5;e=ease(t*1.1);c,sn=np.cos(p),np.sin(p)
            amp=.35+1.0*t;rad=(12+118*sx*e)*(v**.6)*(1+.5*f(c*1.1,sn*1.1+v,g))
            X=CX+rad*c+92*amp*f(c*1.0+v*1.2,sn+v*.6,g)*e+22*np.sin(v*5+t*4+sd);Y=CY+30+rad*sn*.9+100*amp*f2(c+v,sn*1.1+v*1.1,g)*e-(150*v*e-50*e)
            L.pts(X,Y,.034*(1-.45*v)*(1-ss(.5,1,t))*ss(0,.08,t+.03),np.clip(.02+.55*v+.42*t,0,1))
        k=1.15;hl=.7
    np.save(f'{OUT}/veil_{mv}_{i:02d}.npy',tone(L,k,R,hl,.85).astype('float32'))
