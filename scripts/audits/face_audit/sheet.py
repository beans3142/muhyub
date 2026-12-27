import json,sys,os
from PIL import Image,ImageDraw,ImageFont
rows=json.load(open('artifacts/face-audit/rows.json',encoding='utf8'));f=ImageFont.truetype('C:/Windows/Fonts/malgun.ttf',13);fb=ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',14)
W,H,T=232,270,112;N=24
os.makedirs('artifacts/face-audit/sheets',exist_ok=True);miss=[]
rows=[r for r in rows if not r['b'].startswith(('V_','P_','V2_'))]
for i in range(0,len(rows),N):
    im=Image.new('RGB',(W*8,(H+T)*3),(120,128,120));d=ImageDraw.Draw(im)
    for j,r in enumerate(rows[i:i+N]):
        x=j%8*W;y=j//8*(H+T);p=None
        for e in('webp','png'):
            q=f"assets/chars/{r['b']}.{e}"
            if os.path.exists(q):p=q
        if not p: miss.append(r['b']);continue
        a=Image.open(p).convert('RGBA');bb=a.getbbox();a=a.crop(bb);a.thumbnail((W-10,H-6),Image.LANCZOS);im.paste(a,(x+(W-a.width)//2,y+H-a.height),a)
        m=r['m'];d.rectangle([x,y+H,x+W-2,y+H+T-2],fill=(20,20,20))
        d.text((x+4,y+H+1),f"{r['b']} 표{m.get('sex')}{m.get('age')} {m.get('cls')} 실제{r['sx']}{r['lo']}~{r['hi']}",font=f,fill=(255,220,90))
        s=' '.join(f"{k}{c}" for k,c in r['roles'][:14]);ln='';yy=y+H+22
        for ch in s:
            if d.textlength(ln+ch,font=f)>W-10:
                d.text((x+4,yy),ln,font=f,fill='white');yy+=16;ln=''
                if yy>y+H+T-14:break
            ln+=ch
        else:d.text((x+4,yy),ln,font=f,fill='white')
    im.save(f'artifacts/face-audit/sheets/s{i//N:02d}.jpg',quality=88)
print(len(rows),(len(rows)+N-1)//N,'miss',miss[:20])
