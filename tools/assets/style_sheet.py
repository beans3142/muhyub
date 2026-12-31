"""Put existing characters side by side on magenta as the style reference for Gemini ("draw a fifth character of the same cast").
Usage: python tools/assets/style_sheet.py OUT.png ID ID ID ID   (run from the repo root)
"""
import sys
from PIL import Image
from charfile import char_path
out=sys.argv[1];ks=sys.argv[2:]
H=1240;ims=[Image.open(char_path(k)).convert('RGBA') for k in ks]
ims=[m.resize((round(m.width*H/m.height),H)) for m in ims]
c=Image.new('RGBA',(sum(m.width+50 for m in ims)+50,H+60),(255,0,255,255));x=50
for m in ims:c.alpha_composite(m,(x,30));x+=m.width+50
c.convert('RGB').save(out)
