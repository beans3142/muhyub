# data/foresight_b*.js 를 index.html에 빠짐없이 순서대로 넣는다(23단계). 실행: python tools/maintenance/link_foresight.py
import re, glob, os
root = os.path.join(os.path.dirname(__file__), '..', '..')
p = os.path.join(root, 'v1', 'index.html'); s = open(p, encoding='utf-8').read()
s = re.sub(r'<script src="data/foresight_b\d+\.js\?v=[^"]*"></script>', '', s)
files = sorted(glob.glob(os.path.join(root, 'data', 'foresight_b*.js')), key=lambda f: int(re.search(r'b(\d+)', f).group(1)))
tags = ''.join(f'<script src="data/{os.path.basename(f)}?v=x"></script>' for f in files)
s = s.replace('<script src="data/events.js?', tags + '<script src="data/events.js?', 1)
open(p, 'w', encoding='utf-8').write(s); print(len(files), 'files')
