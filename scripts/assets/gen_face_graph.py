"""Build the face growth graph: assets/face_graph.js (window.FACE_GRAPH) and assets/FACE_GRAPH.md.

Every NPC picture is a node with its age, sex, class (job/path) and face features:
 - text features from the roster prompt (hair, facial hair, build, marks such as scars or an eye patch),
 - colour features measured on the picture (hair colour and skin tone in the head area, body width).
Edges are directed and point to older pictures: for each node, each later age stage and each class
present there, the most similar picture of the same sex. Pictures drawn as the same person (same
meta.line, e.g. A08 -> A08_s2) always win. src/ui/core.js uses the edges when a known person grows into
a new age stage or changes path (commoner boy -> black-path thug / unorthodox / sect disciple), so the
face stays as close as the existing pictures allow instead of jumping to a random other face.

Usage: python scripts/assets/gen_face_graph.py   (run after scripts/assets/gen_portrait_meta.js)
"""
import json, os, re, sys
import numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open(os.path.join(ROOT, 'assets', 'portrait_meta.js'), encoding='utf-8').read()
META = json.loads(src[src.index('{'):src.rindex('}') + 1])
prompt, ko = {}, {}
for f in sorted(os.listdir(os.path.join(ROOT, 'assets'))):
    if f.startswith('roster') and f.endswith('.json'):
        for r in json.load(open(os.path.join(ROOT, 'assets', f), encoding='utf-8')):
            p = r.get('prompt') or ''
            m = re.search(r'Character \([^)]*\):(.*)$', p, re.S)
            prompt.setdefault(r['id'], (m.group(1) if m else p[-600:]).lower())
            ko.setdefault(r['id'], r.get('ko') or '')
# grown versions inherit the text of the picture they were drawn from
for k in META:
    if k not in prompt or prompt[k].startswith('same person as'):
        base = re.sub(r'_s\d(_[a-z]+)?$', '', k)
        if base in prompt: prompt[k] = prompt[base]
TAGS = {  # tag: (regex, weight). Age-dependent things (grey hair, wrinkles) are left out on purpose
    'bald': (r'\bbald|shaved head|shaven head', 3), 'topknot': (r'topknot|top-knot', 1), 'bun': (r'\bbun\b', 1),
    'ponytail': (r'ponytail|pony tail', 1.5), 'braid': (r'braid', 1.5), 'longhair': (r'long (loose |flowing |wild )?hair|loose hair', 1.5),
    'messy': (r'messy|unkempt|wild hair|shaggy', 1), 'beard': (r'beard', 1.5), 'mustache': (r'mustache|moustache', 1),
    'stubble': (r'stubble', .5), 'fat': (r'\bfat\b|plump|chubby|pot-?belly|portly|heavy|stout|round belly', 2.5),
    'thin': (r'\bthin\b|skinny|gaunt|wiry|lean|slender|bony', 1.5), 'muscle': (r'muscular|brawny|burly|massive|huge|hulking|broad', 2),
    'tall': (r'\btall\b', 1), 'short': (r'\bshort (and|man|woman|stature)|small build|small frame', 1),
    'scar': (r'scar', 2), 'eyepatch': (r'eye ?patch|one eye', 3), 'roundface': (r'round face|moon face', 1),
    'longface': (r'long face|horse face|narrow face', 1), 'square': (r'square jaw|square face|heavy jaw', 1),
    'narroweyes': (r'narrow eyes|slit eyes|squint', 1), 'thickbrow': (r'thick (eye)?brows|heavy brows|bushy brows', 1),
    'buckteeth': (r'buck ?teeth|gap tooth|missing tooth|missing teeth', 2), 'mole': (r'\bmole\b', 1),
    'smile': (r'smil|grin|cheerful|friendly|kind', .5), 'scowl': (r'scowl|frown|sneer|cold|menac|cruel|sullen|stern', .5),
    'dark': (r'dark skin|tanned|sun-?burnt|weathered|swarthy', 1), 'pale': (r'pale|fair skin', 1),
}
def tags(t): return {k for k, (re_, w) in TAGS.items() if re.search(re_, t)}
def stage(a): return 0 if a < 10 else 1 if a < 16 else 2 if a < 35 else 3 if a < 55 else 4
def pixel(k):
    p = os.path.join(ROOT, 'assets', 'thumbs', k + '.webp')
    if not os.path.exists(p): return None
    im = np.asarray(Image.open(p).convert('RGBA')).astype(float)
    a = im[..., 3] > 40; ys, xs = np.where(a)
    if not len(ys): return None
    y0, y1 = ys.min(), ys.max(); h = y1 - y0
    head = im[y0:y0 + int(h * .13)]; hm = head[..., 3] > 40; px = head[hm][:, :3]
    lum = px.mean(1)
    hair = px[lum < np.percentile(lum, 35)].mean(0) if len(px) else np.zeros(3)
    r, g, b = px[:, 0], px[:, 1], px[:, 2]
    sk = px[(r > g) & (g > b) & (r - b > 25) & (lum > 90)]
    skin = sk.mean(0) if len(sk) > 20 else np.array([200, 160, 130.])
    mid = a[y0 + int(h * .3):y0 + int(h * .5)]; width = mid.sum(1).mean() / max(h, 1)
    # head shape: the head is the topmost blob; take a square around its centre, 0.2 x figure height, and sample hair (dark) and outline masks
    top = a[y0:y0 + max(2, int(h * .04))]; cx = int(np.where(top)[1].mean()); hs = int(h * .2)
    box = im[y0:y0 + hs, max(0, cx - hs // 2):cx + hs // 2]
    if box.shape[0] < 4 or box.shape[1] < 4: box = im[y0:y0 + hs]
    lum2 = box[..., :3].mean(2); al = box[..., 3] > 40
    small = lambda m: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((8, 8), Image.BILINEAR), float).ravel() / 255
    shape = np.concatenate([small(al & (lum2 < 75)), small(al)])
    return np.concatenate([hair / 255, skin / 255, [width * 3], shape])
nodes = {}
for k, m in META.items():
    if re.match(r'^[NM]\d|^P_|^F_', k) or not m.get('cls') or m.get('cls') == 'story': continue
    v = pixel(k)
    if v is None: continue
    nodes[k] = dict(age=m['age'], sex=m['sex'], cls=m['cls'], stage=stage(m['age']), line=m.get('line', k),
                    lead=bool(m.get('lead')), elder=bool(m.get('elder')), officer=bool(m.get('officer')),
                    tags=sorted(tags(prompt.get(k, ''))), ko=ko.get(k, ''), _v=v)
def sim(a, b):
    A, B = nodes[a], nodes[b]
    if A['line'] == B['line']: return 1.0
    ta, tb = set(A['tags']), set(B['tags'])
    w = lambda s: sum(TAGS[t][1] for t in s)
    t = (w(ta & tb) - .6 * w(ta ^ tb)) / max(4, w(ta | tb))
    d = np.abs(A['_v'][:7] - B['_v'][:7]); px = 1 - (2 * d[:3].mean() + 1.5 * d[3:6].mean() + 2 * d[6]) / .9
    hd = 1 - np.abs(A['_v'][7:] - B['_v'][7:]).mean() * 3  # hairstyle / head outline
    # text tags exist only for some pictures; without them judge by the picture alone
    if not (ta or tb): return round(float(.45 * px + .55 * hd) * .9, 3)
    return round(float(.35 * t + .3 * px + .35 * hd) * .9, 3)  # under 1.0 so a drawn growth version always wins
# 눈으로 보고 고친 연결: GRAPH_FIX[그림][부류] = 다음 단계에서 이 사람으로 쓸 그림(점수 0.95). scripts/assets/gen_face_graph.py 위쪽 표에서 고친다
GRAPH_FIX = {}
graph = {}
by = {}
for k, n in nodes.items(): by.setdefault((n['sex'], n['stage'], n['cls']), []).append(k)
for k, n in nodes.items():
    nxt = {}
    for s in range(n['stage'] + 1, min(5, n['stage'] + 3)):
        for (sx, st, c), ks in by.items():
            if sx != n['sex'] or st != s: continue
            best = sorted(((sim(k, j), j) for j in ks), reverse=True)[:3]
            fx = GRAPH_FIX.get(k, {}).get(c)
            if fx in ks: best = [(0.95, fx)] + [b for b in best if b[1] != fx][:2]
            nxt.setdefault(s, {})[c] = [[j, sc] for sc, j in best if sc > 0.15]
    graph[k] = {x: n[x] for x in ('age', 'sex', 'cls', 'line', 'tags')} | {'next': nxt}
compact = {k: {s: {c: [x for j, sc in v for x in (j, round(sc, 2))] for c, v in cs.items() if v} for s, cs in g['next'].items()} for k, g in graph.items()}
out = 'window.FACE_GRAPH = ' + json.dumps(compact, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(ROOT, 'assets', 'face_graph.js'), 'w', encoding='utf-8').write(
    '// Generated by scripts/assets/gen_face_graph.py. Face growth graph: per picture its age, sex, class (path), line (same person) and\n'
    '// face tags are in assets/FACE_GRAPH.md. FACE_GRAPH[id][stage][class] = [id, score, id, score, ...], the most similar older pictures; score 1 = drawn as the same person.\n' + out)
# readable summary
STG = ['아이', '소년·소녀', '청년', '중년', '노년']
lines = ['# 얼굴 성장 그래프', '', '`python scripts/assets/gen_face_graph.py`가 만든다. 그림마다 나이·성별·부류(직업·길)·얼굴 특징, 그리고 다음 나이 단계로 자랄 때 길마다 가장 닮은 그림.',
         '점수 1.00 = 같은 사람으로 그린 성장판. 0.6 미만은 닮은 그림이 없다는 뜻(성장판을 그려야 할 자리).', '',
         '| 그림 | 나이 | 성별 | 부류 | 특징 | 설명 | 다음 단계로 (부류: 그림 점수) |', '|---|---|---|---|---|---|---|']
for k in sorted(graph):
    g = graph[k]; nx = []
    s = nodes[k]['stage'] + 1
    if s in g['next']:
        for c in ('civ', 'black', 'shady', 'shadow', 'sect', 'clan', 'mart', 'escort', 'gov'):
            if g['next'][s].get(c): j, sc = g['next'][s][c][0]; nx.append(f'{c}: {j} {sc:.2f}')
    lines.append(f"| {k} | {g['age']} | {g['sex']} | {g['cls']} | {' '.join(g['tags'])} | {nodes[k]['ko'][:30]} | {STG[s] if s < 5 else ''} {'; '.join(nx)} |")
open(os.path.join(ROOT, 'assets', 'FACE_GRAPH.md'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print(len(graph), 'nodes,', sum(len(c) for g in graph.values() for c in g['next'].values()), 'edge groups')
