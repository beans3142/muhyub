# 맞는 그림이 없는 사람에게 쓰는 검은 실루엣(assets/chars/SIL_<성별><0 아이·1 어른·2 노인>.png)을 있는 그림의 윤곽에서 만든다.
# 이목구비와 옷이 보이지 않게 한 색으로 채우고, 어두운 배경에서 묻히지 않게 가장자리만 옅게 남긴다
import os
from PIL import Image, ImageChops, ImageFilter
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC = {'SIL_m0': 'A02_2', 'SIL_f0': 'A05_2', 'SIL_m1': 'K_sect_g2m_3', 'SIL_f1': 'A17', 'SIL_m2': 'K_sect_elm', 'SIL_f2': 'A30_n1'}
for out, src in SRC.items():
    a = Image.open(os.path.join(ROOT, 'assets', 'chars', src + '.png')).convert('RGBA').getchannel('A')
    inner = a.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(2))
    im = Image.composite(Image.new('RGB', a.size, (20, 21, 25)), Image.new('RGB', a.size, (74, 78, 88)), inner)
    im.putalpha(a)
    im.save(os.path.join(ROOT, 'assets', 'chars', out + '.png'), optimize=True)
    t = im.copy(); t.thumbnail((10000, 360)); t.save(os.path.join(ROOT, 'assets', 'thumbs', out + '.webp'), quality=85)
