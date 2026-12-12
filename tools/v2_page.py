# v2/index.html을 ver 1 index.html에서 만든다. ver 1 화면을 그대로 쓰고, ver 2 스크립트를 ui/core.js 앞에 끼운다.
# 실행: python3 tools/v2_page.py   (ver 1 index.html이 바뀌면 다시 돌린다)
# 페이지의 기준 주소를 한 단계 위(<base href="../">)로 둔다. ver 1 스크립트와 그림(art/…)이 짓는 상대 경로가 그대로 맞는다.
import re, os
ROOT = os.path.join(os.path.dirname(__file__), '..')
s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
s = re.sub(r'(<head[^>]*>)', r'\1<base href="../">', s, count=1)
assert '<base href="../">' in s, 'head tag not found'
s = s.replace('<title>', '<title>v2 · ', 1)
s = re.sub(r'\n\s*<a [^>]*id="v2Link"[^>]*>.*?</a>', '', s)  # 원래 시작 화면의 v2 버튼은 v2 쪽에 두지 않는다
v = re.search(r'\?v=([a-z0-9]+)', s); ver = v.group(1) if v else '1'
ins = ''.join(f'<script src="v2/{x}?v={ver}"></script>' for x in ['data/people.js', 'data/leads.js', 'data/peers.js', 'data/world.js', 'data/relations.js', 'data/evfix.js', 'engine/v2.js', 'ui-pre.js'])
core = re.search(r'<script src="engine/statuses\.js[^"]*"></script>', s) or re.search(r'<script src="ui/core\.js[^"]*"></script>', s)
assert core, 'ui/core.js script tag not found'
s = s[:core.start()] + ins + s[core.start():]
s = s.replace('</head>', '<link rel="stylesheet" href="v2/cast-visuals.css?v='+ver+'"></head>', 1)
anchor=re.search(r'<script src="ui/core\.js[^"]*"></script>',s)
assert anchor
s=s[:anchor.end()]+''.join('<script src="v2/'+f+'?v='+ver+'"></script>' for f in ['data/cast-portraits.js','cast-visuals.js'])+s[anchor.end():]
s = s.replace('</body>', f'<script src="v2/ui.js?v={ver}"></script></body>', 1)
open(os.path.join(ROOT, 'v2', 'index.html'), 'w', encoding='utf-8', newline='').write(s)
print('v2/index.html', len(s))
