# 타격 연출 시안 세 편. python3 veil.py wolf 폴더 → python3 proto.py wolf|fist|venom 폴더. 규칙은 docs/design/combat/strike-fx.md
# 찾은 규칙대로 다시 짠 판. 치기 전은 비우고, 완성된 모양은 한두 장, 맞으면 멈춰 떨고, 흐려지지 않고 갉혀 없어진다
import os,sys,json,numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
mv,OUT=sys.argv[1],sys.argv[2];ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'));S=1.5;W,H=int(560*S),int(640*S);Y,X=np.mgrid[0:H,0:W].astype(float);X/=S;Y/=S;CX,CY=280.,245.
cl=lambda x:np.clip(x,0,1);sm=lambda a,b,x:(lambda q:q*q*(3-2*q))(cl((x-a)/(b-a)));out=lambda x,k=3:1-(1-cl(x))**k
T=np.random.default_rng(5).random((256,256))
def vn(x,y):
    i=np.floor(x).astype(int);j=np.floor(y).astype(int);f=x-i;g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);q=lambda a,b:T[a&255,b&255]
    return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g
def fb(x,y,o=4):
    s=0;a=.5
    for k in range(o): s=s+a*vn(x+k*17.3,y+k*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s/(1-.5**o)
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
_d=np.hypot((X-280)/420,(Y-250)/460);BK=(np.array([20,18,22])+cl(1-_d)[...,None]*np.array([46,40,40]))/255.
_c=Image.open(ROOT+'/v2/combat/draft/img/C04.webp').convert('RGBA');_c=_c.crop(_c.getbbox());_c=_c.resize((int(_c.width*600*S/_c.height),int(600*S)),3);CH0=Image.new('RGBA',(W,H));CH0.paste(_c,((W-_c.width)//2,int(32*S)),_c)
def char(dx=0,dy=0,ang=0):
    c=CH0.rotate(ang,Image.BICUBIC,center=(280*S,628*S),translate=(dx*S,dy*S));a=np.asarray(c)/255.;return a[...,:3],a[...,3]
class Cv:
    def __init__(s,im): s.im=im.copy()
    def lay(s,m,c): m=cl(m)[...,None];s.im=s.im*(1-m)+c*m
    def glow(s,m,c,r,k): b=nd.gaussian_filter(m[::3,::3],r*S/3);b=nd.zoom(b,3,order=1)[:H,:W]*k;s.im=1-(1-s.im)*(1-cl(b[...,None]*c))
    def add(s,m,c): s.im=1-(1-s.im)*(1-cl(m[...,None]*c))
AA=1.1/S
hard=lambda d:cl(d/AA+.5) # d: 안쪽으로 몇 px인가
def prim(shapes): # 불꽃·파편: 뾰족한 획
    m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m)
    for x,y,a,l,w in shapes:
        c,s=np.cos(a),np.sin(a);d.polygon([((x+p*c-q*s)*S,(y+p*s+q*c)*S) for p,q in((-l*.75,0),(0,-w),(l*.25,0),(0,w))],fill=255)
    return np.asarray(m)/255.
def sparks(n,seed,t,sp,dirs,spread,g=520,life=(.25,.6),w=2.4,x=CX,y=CY,st=8):
    r=np.random.default_rng(seed);o=[]
    for _ in range(n):
        a=dirs+r.uniform(-spread,spread);v=sp*r.uniform(.3,1)**1.3;L=r.uniform(*life);x0=x+r.uniform(-st,st);y0=y+r.uniform(-st,st);ww=w*r.uniform(.5,1.2)
        if t<0 or t>L: continue
        k=2.6;e=(1-np.exp(-k*t))/k;px=x0+np.cos(a)*v*e;py=y0+np.sin(a)*v*e+g*t*t*.5;vx=np.cos(a)*v*np.exp(-k*t);vy=np.sin(a)*v*np.exp(-k*t)+g*t;q=1-t/L
        o.append((px,py,np.arctan2(vy,vx),max(ww*1.6,np.hypot(vx,vy)*.055*q+ww),ww*(.35+.65*q)))
    return o
# ---- 초승달 한 줄. lead: 밝은 앞날, 뒤로 갈수록 어둡고 결이 길다 ----
def claw(cv,cx,cy,ang,R,span,wid,h0,h1,ero,pal,flip=1,seed=0,k=1.):
    c,s=np.cos(-ang),np.sin(-ang);dx,dy=X-cx,Y-cy;x=dx*c-dy*s;y=(dx*s+dy*c)*flip+R;r=np.hypot(x,y-0);th=np.arctan2(x,y)/(span/2)
    yy=y;r=np.hypot(x,yy);th=np.arctan2(x,yy)/(span/2);u=th*.5+.5
    w=wid*np.clip(np.sin(np.pi*cl(u)**.72),0,1)**1.15*(cl((h1-u)*2.6)**.6 if h1<1 else 1);v=R-r # v>0: 안쪽
    n=fb(u*5+seed*7.7,v/9.+seed*3,3);n2=fb(u*2.2+seed,v/22.+5,3)
    inn=w*(.80+.42*(n-.5)*2*(.35+ero*1.4)) # 안쪽 끝은 결을 따라 갈라진다
    lim=np.minimum(v+w*.10,inn-v);arcp=R*span
    tail=np.minimum((u-h0)*arcp+ (n2-.5)*150*(h0>0.01),(h1-u)*arcp);d=np.minimum(lim,tail)
    eat=(n*.6+n2*.4)-(-.05+ero*(.42+.5*cl(v/np.maximum(w,1)))) # 갉아 없앤다
    d=np.where(ero>0,np.minimum(d,eat*70),d);d=np.where((u<0)|(u>1),-9,d);m=hard(d);q=cl(v/np.maximum(w,1))
    cv.lay(cl(hard(d+5))*.55*k,pal[3]);cv.glow(m,pal[2],13,.55*k*(1-ero))
    cv.lay(m*k,pal[2]);cv.lay(m*hard((.52-q+(n-.5)*.35)*w)*k,pal[1]);cv.lay(m*hard((.17-q+(n2-.5)*.08)*w)*(1-sm(.45,.8,ero))*k,pal[0])
    st=hard((np.abs(n-.52)<.022)*3.-1)*m*(q>.3);cv.lay(st*.55*k,pal[3]);return m
def flash(col,ink,ch,al): # 만화의 뒤집힌 한 장
    l=ch.mean(2);v=sm(.16,.34,l);im=np.ones((H,W,3))*col;f=(ink*(1-v[...,None])+(col*.35+ink*.65)*v[...,None]);return im*(1-al[...,None])+f*al[...,None]
STEEL=[hx('#ffffff'),hx('#b9d4f2'),hx('#5f7fb4'),hx('#141b33')];GOLD=[hx('#fffbe6'),hx('#ffcb52'),hx('#f0701c'),hx('#4a0f10')];VEN=[hx('#f0ffb0'),hx('#a4dc36'),hx('#3f8a2c'),hx('#0f2414')]
frames=[]
def emit(im,ms): frames.append((Image.fromarray((cl(im)*255).astype('uint8')).resize((560,640),3),ms))
def scene(dx=0,dy=0,ang=0,dim=0,back=None):
    c,a=char(dx,dy,ang);cv=Cv(BK*(1-dim))
    if back: back(cv)
    cv.im=cv.im*(1-a[...,None])+c*(1-dim*.6)*a[...,None];return cv,c,a
rec=lambda t:(1-np.exp(-t*30))*np.exp(-t*4.2) # 밀렸다 돌아오는 몸
if mv=='wolf':
    def claws(cv,h,ero,k=1.):
        A=-.52 # 가운데 발톱이 가장 크다. 셋이 한 장씩 늦다
        for i,(ox,oy,w,R,sp,dl,sd) in enumerate(((-34,-74,40,380,1.12,.5,1),(30,84,36,370,1.08,.9,2),(-6,0,74,430,1.42,.0,3))):
            hh=cl(h-dl*.3);
            if hh<=0: continue
            claw(cv,CX+ox+8,CY+oy+12,A,R,sp,w*(1-.78*ero**.7),0 if ero==0 else ero*.62,hh if hh<1 else 1.02,cl(ero*(1+.12*i)),STEEL,flip=-1,seed=sd,k=k)
    for i in range(3): emit(scene()[0].im,70)
    for i in range(3): # 고요 속의 번뜩임
        cv,_,_=scene(dim=.12*(i+1));g=[(62,398,-.6,(16,46,24)[i],2.2),(62,398,-.6+1.57,(9,22,10)[i],1.6)];m=prim(g);cv.glow(m,STEEL[1],7,1.6);cv.lay(m,STEEL[0]);emit(cv.im,45)
    cv,c,a=scene(dim=.36);claws(cv,.42,0);emit(cv.im,33)
    c,a=char(3,0,-1);cv=Cv(flash(hx('#eef2f6'),hx('#0c0d14'),c,a));claws(cv,1.4,0);emit(cv.im,50)
    for i,j in enumerate((9,-7,5)): # 맞고 멈춘다: 좌우로만 떨고 참격은 서 있다
        cv,c,a=scene(j+6,0,-2.2,dim=.30);claws(cv,1.4,.0 if i<1 else .16*i);m=prim(sparks(46,4,.02+.012*i,1500,-.45,.75,life=(.2,.5)));cv.glow(m,STEEL[1],6,1.1);cv.lay(m,STEEL[0]);b=prim(sparks(26,9,.02+.014*i,1100,-.5,.5,w=4.2));cv.lay(b,hx('#c3121f'));emit(cv.im,45)
    for i in range(13):
        t=.055+i*.045;e=1-(1-cl((i+2)/11.))**1.5;cv,c,a=scene(6+34*rec(t),0,-2-5.5*rec(t),dim=.28*(1-i/13))
        ve=np.load(f'{OUT}/veil_wolf_{min(21,7+i):02d}.npy');ve=np.stack([nd.zoom(ve[...,q],S,order=1)[:H,:W] for q in range(3)],-1);cv.im=1-(1-cv.im)*(1-cl(ve*.62*(1-i/13.))) # 베고 난 자리에 비치는 기운이 남는다
        if e<.98: claws(cv,1.4,e)
        m=prim(sparks(46,4,t,1500,-.45,.75,life=(.2,.55)));cv.glow(m,STEEL[1],5,.9);cv.lay(m,STEEL[1]);b=prim(sparks(34,9,t,1100,-.5,.55,w=4.2,life=(.3,.62)));cv.lay(b,hx('#a80f1b'));emit(cv.im,45)
elif mv=='fist':
    dx,dy=X-CX,Y-CY;r=np.hypot(dx,dy);ph=np.arctan2(dy,dx);cs,sn=np.cos(ph),np.sin(ph)
    def spikes(n,seed,p): # 날카로운 갈기: 굵기와 길이가 제각각
        g=np.random.default_rng(seed);a=np.sort((np.arange(n)+g.uniform(-.34,.34,n))*2*np.pi/n);l=g.uniform(.25,1,n)**1.4;o=0
        for q,h in zip(a,l): dd=np.abs((ph-q+np.pi)%(2*np.pi)-np.pi);o=np.maximum(o,h*cl(1-dd/(np.pi/n*1.5))**p)
        return o
    s1,s2,s3=spikes(17,3,1.35),spikes(29,8,1.2),spikes(11,21,1.6)
    def blast(cv,E,ri,ero,pal=GOLD,sd=0,sc=1.,k=1.):
        n=fb(cs*3.2+sd+9,sn*3.2+r/150.+9,3);n2=fb(cs*9+20,sn*9+r/70.+20,2);R=sc*E*(.55+.62*s1+.16*s2);d=np.minimum(R-r,r-ri*(.86+.5*(n-.5)-.25*s3))
        if ero>0: d=np.minimum(d,(n*.65+n2*.35-ero*.95)*80)
        m=hard(d);q=(r-ri)/np.maximum(R-ri,1);cv.lay(hard(d+6)*.6*k,pal[3]);cv.glow(m,pal[2],16,.6*k*(1-ero));cv.lay(m*k,pal[2]);cv.lay(m*hard((.62-q+(n2-.5)*.5)*60)*k,pal[1]);cv.lay(m*hard((.26-q+(n2-.5)*.35)*60)*k*(1-sm(.3,.7,ero)),pal[0])
    def ring(cv,R,w,c,k): cv.add(np.exp(-((np.hypot(dx,dy*1.04)-R)/w)**2)*k,c)
    def press(im,A,s): # 눌린 살과 공기
        f=1-A*np.exp(-(r/s)**2);return np.stack([nd.map_coordinates(im[...,k],[(CY+dy*f)*S,(CX+dx*f)*S],order=1,mode='nearest') for k in range(3)],-1)
    for i in range(3): emit(scene()[0].im,70)
    for i in range(3): # 공기가 한 점으로 빨린다
        cv,_,_=scene(dim=.12*(i+1));cv.im=press(cv.im,-.10*(i+1),95);g=np.random.default_rng(30+i);L=[]
        for _ in range(16): a=g.uniform(0,6.28);q=(210,130,64)[i]*g.uniform(.7,1.2);L.append((CX+np.cos(a)*q,CY+np.sin(a)*q,a+np.pi,g.uniform(16,48),g.uniform(.8,1.7)))
        cv.lay(prim(L)*.8,GOLD[1]);emit(cv.im,45)
    c,a=char(0,0,0);cv=Cv(flash(hx('#fbefe2'),hx('#1a0808'),c,a));m=hard(46-r);cv.lay(hard(52-r),hx('#1a0808'));cv.lay(m,hx('#ffffff'));emit(cv.im,50) # 하얀 점 하나: 보내 준 웹툰의 그 순간
    cv,c,a=scene(-3,3,1.5,dim=.45,back=lambda cv:blast(cv,215,0,0,sc=1.05));cv.im=press(cv.im,.42,95);blast(cv,118,0,0);emit(cv.im,33)
    for i,j in enumerate((11,-9,7,-4)):
        cv,c,a=scene(j+5,2,-2.5,dim=.42,back=lambda cv:(ring(cv,150+26*i,9,GOLD[1],.5),blast(cv,300+10*i,0,.10*i,k=.9)));cv.im=press(cv.im,.36-.05*i,105);blast(cv,176+8*i,16+15*i,.06*i);m=prim(sparks(40,5,.03+.014*i,1900,0,3.14,g=300,w=3.));cv.lay(m,GOLD[0]);emit(cv.im,45)
    for i in range(13):
        t=.06+i*.045;e=sm(-.1,1,(i+3)/12.5);f=out((i+1)/9.);cv,c,a=scene(5+52*rec(t),0,-2-8*rec(t),dim=.36*(1-i/13),back=lambda cv:(ring(cv,250+210*f,12+10*f,GOLD[1],.4*(1-f)),blast(cv,340+60*f,60+190*f,cl(e*1.05),k=.9) if e<.97 else 0))
        if i<5: cv.im=press(cv.im,.16*(1-i/5),110)
        if e<.97: blast(cv,204+46*f,64+150*f,e)
        m=prim(sparks(40,5,t+.03,1900,0,3.14,g=300,w=3.,life=(.2,.6)));cv.glow(m,GOLD[2],5,.8);cv.lay(m,GOLD[1]);b=prim(sparks(16,14,t+.02,900,-.6,1.2,g=1100,w=4.6,life=(.4,.7)));cv.lay(b,hx('#2a1a16'));emit(cv.im,45)
else:
    g=np.random.default_rng(12);P=[]
    for i in range(52): a=g.uniform(0,6.28);b=g.uniform(0,1)**.55;P.append((np.cos(a)*b,np.sin(a)*b,g.uniform(.5,1.15)*(1.15-.4*b),b*.5+g.uniform(0,.2),g.uniform(-1,1)))
    PV=[hx('#d8f56a'),hx('#7fb82c'),hx('#3d7a2a'),hx('#1c3d24'),hx('#140f22')]
    def cloud(cv,t,ero,k=1.): # 물에 푼 먹처럼 휘감는 무늬를 두 번 비틀고, 세 단계의 톤으로 끊는다
        E=out(t/.62,3.2);zx=(X-CX)*.0088;zy=(Y-CY)*.0088+t*.75
        ax=fb(zx+t*.4,zy,4);ay=fb(zx+5.2,zy-t*.3,4);bx=fb(zx*1.3+3.2*ax+1.7,zy*1.3+3.2*ay+t*.5+9.2,4);by=fb(zx*1.3+3.2*ax+8.3,zy*1.3+3.2*ay+2.8,4);f=fb(zx+3.3*bx,zy+3.3*by,4)
        dx=X-CX;dy=(Y-(CY+36-78*t))*.86;rr=np.hypot(dx,dy)+(bx-.5)*170;R=24+176*E
        body=(R-rr)/70.;v=np.minimum(body,1)*.5+(f-.5)*1.9-ero*1.25 # 가운데가 짙고 바깥은 실처럼 풀린다
        G=np.maximum(np.hypot(*np.gradient(v))*1.4,.012);h=lambda q:cl((v-q)/G+.5)
        cool=sm(.15,.75,t);c3=PV[3]*(1-cool)+hx('#2a1f3d')*cool;c2=PV[2];c1=PV[1]*(1-.35*cool)
        cv.lay(h(-.04)*.55*k,PV[4]);cv.glow(h(.1),PV[1],14,.30*(1-ero));cv.lay(h(.06)*.80*k,c3);cv.lay(h(.30)*.92*k,c2);cv.lay(h(.55)*.95*k,c1);cv.lay(h(.80)*(1-cool)*k,PV[0])
        ln=cl(1-np.abs(v-.30)/G*.6)*h(.06);cv.lay(ln*.7*(1-cool*.6)*k,PV[0]) # 톤이 갈리는 자리에 밝은 선 하나
    def drops(cv,t,n=30,seed=3,sp=1250): # 방울마다 제 포물선, 꼬리를 달고 난다
        L=sparks(n,seed,t,sp,-1.2,1.7,g=1250,w=5,life=(.45,.9),st=30);cv.lay(prim([(x,y,a,l+3,w+1.6) for x,y,a,l,w in L]),VEN[3]);cv.lay(prim(L),VEN[1]);cv.lay(prim([(x-1.5,y-1.5,a,l*.45,w*.35) for x,y,a,l,w in L]),VEN[0])
    def drip(cv,t,al): # 옷을 타고 흘러내린다
        q=np.random.default_rng(8);d=np.full((H,W),-99.)
        for _ in range(9):
            x0=CX+q.uniform(-62,62);y0=CY+q.uniform(-30,60);L=q.uniform(50,190)*out(t*1.3-q.uniform(0,.3),2);w=q.uniform(3,6)
            if L<=1: continue
            yy=np.clip(Y,y0,y0+L);z=(yy-y0)/L;d=np.maximum(d,w*(.5+.35*z)-np.hypot(X-x0-2*np.sin(Y/16.),Y-yy));d=np.maximum(d,w*1.35-np.hypot(X-x0,(Y-y0-L)*.8))
        m=hard(d)*al;cv.lay(cl(hard(d+2.5))*al,VEN[3]);cv.lay(m,VEN[2]);cv.lay(m*hard(d-2.2),VEN[1])
    def tint(cv,a,k): cv.im=cv.im*(1-a[...,None]*k)+(cv.im.mean(2,keepdims=True)*np.array([.75,1.35,.55]))*a[...,None]*k
    for i in range(3): emit(scene()[0].im,70)
    for i in range(3): # 방울 하나가 날아든다
        q=(i+1)/3.;cv,_,_=scene(dim=.08*(i+1));x=CX+210*(1-q);y=CY+190*(1-q)-60*np.sin(q*3.14);L=[(x,y,np.arctan2(-190,-210),34,8)];cv.lay(prim([(x,y,np.arctan2(-190,-210),42,11)]),VEN[3]);cv.lay(prim(L),VEN[1]);emit(cv.im,45)
    c,a=char();cv=Cv(flash(hx('#eaf4cf'),hx('#0b160b'),c,a));cloud(cv,.09,0);drops(cv,.05);emit(cv.im,50)
    for i,j in enumerate((6,-5,3)): cv,c,a=scene(j+3,0,-1.2,dim=.25);tint(cv,a,.25);cloud(cv,.15+.035*i,0);drops(cv,.06+.018*i);emit(cv.im,45)
    for i in range(20): # 독은 오래 남는다: 천천히 부풀고 안에서부터 삭는다
        t=.24+i*.045;e=sm(.18,1.08,(i+2)/20.);cv,c,a=scene(3+13*rec(i*.05),0,-1.2-2*rec(i*.05)-1.8*np.sin(i*.33)*(i/20.),dim=.22*(1-i/20));tint(cv,a,.25+.22*np.sin(np.pi*i/19.));drip(cv,i*.05,1-sm(.8,1,i/19.));cloud(cv,t,cl(e));drops(cv,.115+i*.045);emit(cv.im,52)
for i in range(3): emit(scene()[0].im,110)
json.dump([m for _,m in frames],open(f'{OUT}/{mv}.json','w'))
for i,(f,_) in enumerate(frames): f.save(f'{OUT}/{mv}_{i:02d}.png')
n=len(frames);T_=Image.new('RGB',(7*250,((n-1)//7+1)*286))
for i,(f,_) in enumerate(frames): T_.paste(f.resize((250,286),3),((i%7)*250,(i//7)*286))
T_.save(f'{OUT}/see_{mv}.png');print(mv,n,sum(m for _,m in frames),'ms')
