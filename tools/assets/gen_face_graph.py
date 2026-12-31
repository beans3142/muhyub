"""Build the face growth graph: art/face_graph.js (window.FACE_GRAPH) and art/FACE_GRAPH.md.

Every NPC picture is a node with its age, sex, class (job/path) and face features:
 - text features from the roster prompt (hair, facial hair, build, marks such as scars or an eye patch),
 - colour features measured on the picture (hair colour and skin tone in the head area, body width).
Edges are directed and point to older pictures: for each node, each later age stage and each class
present there, the most similar picture of the same sex. Pictures drawn as the same person (same
meta.line, e.g. A08 -> A08_s2) always win. ui/core.js uses the edges when a known person grows into
a new age stage or changes path (commoner boy -> black-path thug / unorthodox / sect disciple), so the
face stays as close as the existing pictures allow instead of jumping to a random other face.

Usage: python tools/assets/gen_face_graph.py   (run after tools/assets/gen_portrait_meta.js)
"""
import json, os, re, sys
import numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open(os.path.join(ROOT, 'art', 'portrait_meta.js'), encoding='utf-8').read()
META = json.loads(src[src.index('{'):src.rindex('}') + 1])
# 나이별 벌(of)은 원래 그림과 같은 얼굴이다. 표에는 넣지 않고 ui/core.js graphScore가 원래 그림의 줄로 읽는다
META = {k: m for k, m in META.items() if not m.get('of')}
prompt, ko = {}, {}
for f in sorted(os.listdir(os.path.join(ROOT, 'art'))):
    if f.startswith('roster') and f.endswith('.json'):
        for r in json.load(open(os.path.join(ROOT, 'art', f), encoding='utf-8')):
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
    p = os.path.join(ROOT, 'art', 'thumbs', k + '.webp')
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
    if re.match(r'^P_', k) or not m.get('cls') or m.get('cls') == 'story': continue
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
# 눈으로 보고 이은 것(2026-12-31): 앞 그림의 사람이 다음 나이 단계로 자라면 뒤 그림이 된다. 머리 모양, 살빛, 얼굴 살, 표정이 이어지는 짝만 적었다. 점수 0.95로 넣는다
# 문파 그림은 앞의 K_sect_를 줄였다. 새로 그린 성장판(_s2 …)이 있으면 그쪽이 먼저다
GROWS = {
    '평민 남': 'A01>A07_n1 A01_3>C03_n1 A01_n1>Z_civ_45 A02>Z_civ_41 A02_2>Z_civ_16 A02_n1>A08_n1 A02_n3>Z_civ_14 A02_n4>A08_3 A03_2>A09_2 Z_civ_18>Z_civ_13 Z_civ_28>Z_civ_39 Z_civ_32>A09_n1 A07>Z_civ_47 A09>A09_3 A09_2>Z_civ_53 A09_n1>A15_n1 C03_n1>A13 Z_civ_13>A14 Z_civ_15>Z_civ_8 Z_civ_16>Z_civ_8 Z_civ_31>Z_civ_51 Z_civ_39>A14_2 Z_civ_42>A13_2 Z_civ_45>A13_n1 Z_civ_49>A14_2 Z_civ_50>A07_3 A14>A23_n3 A14_2>A23_n5 A14_3>A23_n6 A14_n1>A23_n2 A08_3_s2>A23_n2 A08_n1_s2>A23_n2 Z_civ_55>A20 Z_civ_8>A23_n3',
    '평민 여': 'A02_n2>Z_civ_12 A04>C03_n2 A04_3>C03_n2 A04_n1>A10_3 A05>A11 A05_2>A11_2 A05_3>Z_civ_11 A05_n1>A11_2 A06>Z_civ_34 A06_2>A12_2 Z_civ_17>Z_civ_12 Z_civ_25>A12 Z_civ_26>A12_2 Z_civ_30>Z_civ_46 Z_civ_35>A10_2 Z_civ_38>A10_2 A04_2>A16 A10>A16 A10_2>A16_3 A11>A11_n2 A11_2>A23_n1 A11_3>A23_n1 A11_n1>A16 A12>A18 A12_2>A18_2 C03_n2>G20 Z_civ_10>Z_civ_7 Z_civ_11>Z_civ_9 Z_civ_12>Z_civ_7 Z_civ_33>G20 Z_civ_34>Z_civ_44 Z_civ_43>A16_2 Z_civ_46>A17_2 A16>A22 A16_2>A22 A16_3>A22 A22_n1>A22 G20>A22 A17>A23 A17_3>A23 A23_n1>A23 A18>G03 A18_2>A18_3 A24_n1>Z_civ_40 Z_civ_19>G03 Z_civ_20>G03 Z_civ_44>Z_civ_40',
    '문파 남': 'km_n1>g2m_n1 km_n2>g3m_7 km_n3>g3m_7 km_4>km_s2 g1m_4>g1m_2 g2m>zam4 g2m_2>g1m g2m_3>zam3 g2m_4>g1m_2 g2m_5>zam3 g2m_6>zam2 g2m_7>g1m g2m_n1>g1m_2 g3m>zam2 g3m_2>dgm_n1 g3m_3>zam2 g3m_5>g1m g3m_6>zam2 g3m_7>zam2 g3m_8>zam1 g3m_9>zam1 km_3_s2>zam1 dgm_2>dgm g1m>elz1 g1m_2>g1m_n3 zam1>elz1 zam3>g1m_n2 zam4>g1m_n3 dgm>dgm_3 dgm_n1>dgm_3 elm_3>elm hdm_n1>elm_n1 hdm_n3>hdm',
    '문파 여': 'g3f_n1>g3f_5 kf>g3f kf_2>g3f_5 kf_n1>g3f_4 kf_n2>g3f_6 kf_n3>g3f_2 g1f_4>zaf1 g2f>dgf g2f_2>g1f g2f_3>g1f_n4 g2f_4>zaf1 g2f_5>zaf1 g2f_n1>g1f_2 g3f>dgf_n1 g3f_2>g1f_2 g3f_3>zaf1 g3f_4>g1f_2 g3f_5>zaf1 g3f_6>g1f_n4 dgf_2>dgf g1f>g1f_n3 g1f_2>elf_n1 g1f_n4>dgf_3 zaf1>elf dgf>dgf_3 elf_2>elf hdf_n1>hdf hdf_n3>hdf_n2',
    '마교 남': 'C10_n18>C10_n10 C10_n19>Z_demon_3 C10_n20>C10_n3 C10_n7>C10_n1 C10_n8>C10_n4 C10>C11m_o1 C10_n1>C10_o1 C10_n10>C10_o1 C10_n3>C11m_o2 C10_n4>C11m_o1 Z_demon_2>M25 Z_demon_3>M23 C10_n6>C10_n14 C10_o2>C10_n16 C11m_o1>C11m_n1 C10_o3>C11m_n4 M18>C11m_n4 C11m_n2>C11m_n4 M20>C10_n14 M23>C11m_n3',
    '마교 여': 'C10f_n13>C10f_n2 C10f_n14>C10f_n1 C10f_n15>C10f_n3 C10f_n5>G17 C10f_n7>Z_demon_4 C10f>C10f_o2 C10f_n1>C10f_o1 C10f_n2>C11_o1 C10f_n3>C10f_o1 G17>G07 Z_demon_4>C10f_o2 C11>G18 C10f_n4>C11f_n2 C10f_o1>C11f_n1 C10f_o2>C10f_n10 C11_o1>C10f_n9 G07>C11f_n1',
    '흑도 남': 'Z_black_12>Z_black_6 Z_black_18>Z_black_13 C13_2>C14m_o1 C13_3>C13_n17 C13_n10>C14m_n2 C13_n11>C13_n3 C13_n19>C14m C13_n2>C14m_o1 C13_n20>C14m_n1 Z_black_13>Z_black_15 Z_black_20>C14m_o3 Z_black_6>Z_black_8 Z_black_7>Z_black_5 Z_dongying_1>Z_dongying_2 Z_black_22>C14m C13_n17>C13_n13 C13_n3>C14m_o2 C14m>C13_n13 C14m_n1>C15_s4 Z_black_14>C14m_o5 Z_black_8>C14m_o4 Z_black_19>C14m_o2 Z_black_5>Z_black_9 Z_dongying_2>Z_dongying_4 M02>C15_s4 Z_black_23>C15_s4',
    '흑도 여': 'Z_black_1>C13f_n4 C13f>C13f_n3 C13f_n2>C14_o1 C13f_n4>C14_o1 C13f_n6>G10 C14>C14_o1 C14_3>C13f_n3 Z_black_10>Z_black_11 C13_n4>Z_black_2 C13f_n3>C13f_s4 Z_black_11>Z_black_17 Z_black_16>Z_black_17 C14_o1>C13f_n1 Z_black_2>C13f_n1 M05>C13f_s4',
    '여느 사내': 'A23_n2>A26_n3 A23_n3>Z_village_1 A23_n4>A26_n4 A23_n4>Z_village_3 A23_n5>E01_n4 A23_n6>E01_n5 A27_n1>A27_n2 E01_n1>Z_village_2 E01_n3>E01_n5 E03_n1>A26_n1 Z_farm_3>Z_village_1 E02_n2>E02_n3 B03>Z_fish_1 B03_n1>Z_fish_1 Z_fish_5>Z_fish_1 Z_craft_2>Z_craft_4 Z_smith_2>B09_n3 B07>B07_n4 B07_n6>B07_n2 B13>B13_n5 B13_n2>B13_n7 B13_n3>B13_n4 B13_n9>B13_n5 B11>B11_n3 B11_n2>B11_n3 B12_n2>B11_n4 Z_merchant_6>B11_n4 Z_merchant_7>B11_n4 Z_merchant_5>B11_n3',
    '여느 여인': 'A11_n2>A23 A17>Z_farm_6 A17_2>B02_n2 A17_3>Z_farm_5 A23_n1>Z_farm_7 A24_n1>G04 Z_civ_21>G11 Z_civ_22>G11 Z_civ_37>Z_farm_6 Z_civ_7>Z_farm_6 Z_civ_9>Z_farm_6 Z_gov_16>Z_farm_6 E03_n2>E03_n3 B02>B02_n2 B02_n1>B02_n3 G12>G11 Z_farm_4>Z_farm_1 B13_n1>B14 E05_n3>Z_inn_4 G21>B14_n1 B12_s2>B12_n1 G22>G04 A18_3>A30_n1 A22>A28_n2 A23>A29_n2 A24>A30_n1 G03>A30 Z_civ_40>A30_n1 B02_n2>B02_n4 B02_n3>A29_n1 Z_farm_1>Z_civ_5 Z_farm_5>Z_civ_1 Z_farm_6>Z_civ_4 Z_farm_7>Z_civ_3 Z_farm_8>Z_civ_6 B14_n1>Z_inn_2 B12_n1>C18f G04>Z_merchant_3 G11>Z_civ_3 Z_merchant_4>Z_merchant_8',
    '무인과 관원 남': 'C07>M01 C07_n1>C07_n3 C07_n2>Z_mart_3 C07_n7>D03_n1 C07_n8>M16 C08_n1>Z_mart_3 D01>M29 D01_n1>C07_n3 D05>D03_n1 Z_mart_1>M29 Z_mart_2>Z_mart_3 B31_n2>C29_n5 B31_n3>B31_n1 C28_2>C29_n5 C28_3>B31_n1 C28_n2>C29_n5 C28_n3>B31_3 C28_n8>C29_o1 Z_escort_2>C29_n5 C04>M14 C04_n1>C05_s3 C04_n2>C05_o1 C04_n5>C05_s3 C04_n7>M14 B26>Z_gov_5 C19>C20_o1 C20>C20_n1 E06_n4>Z_gov_9 Z_gov_10>E06_n3 Z_gov_11>E06_n3 Z_gov_15>Z_gov_9 Z_gov_19>Z_gov_9 Z_gov_4>Z_gov_5 Z_gov_6>Z_gov_7 B27_n10>B27_n3 B27_n2>B27_s3 Z_med_3>B27_s3 B27_n6>B27_s3 B27_n8>B27_s3 B27_n7>B27_n3 B22_n3>B22_n1 Z_gov_13>Z_gov_14 D14_n2>D14_n4 D14_n3>D14_n6 D14_n7>D14_n5 Z_steward_1>Z_steward_2 C07_n3>D07_n1 C07_n5>D02_n1 D03_n1>D05_n1 M04>D07_s4 M16>D03_n3 M29>D02_n1 Z_mart_3>D02_n1 B31_2>C29_n2 B31_3>C29_n6 B31_n1>C29_n4 C29_n5>C29_n1 C29_o1>C29_n4 C04_n4>C05 C05_o1>C05_n2 C05_s3>C05_n3 C06m>C05 M14>C05_n3 C20_o1>B24_n2 E06_n1>B24_n2 E06_n3>Z_gov_12 N11>B24_s4 Z_gov_21>B24_s4 Z_gov_7>Z_gov_8 Z_gov_9>Z_gov_8 Z_gov_5>Z_gov_8 B27_s3>B27 B22_n5>B22_n2',
    '무인과 관원 여': 'B32>C08f_n1 B32_n1>Z_mart_4 C07_n4>M22 C07_n6>C08f_n1 C07f>M22 D02>M22 D06>Z_mart_4 M19>C08f_n1 Z_mart_5>Z_mart_4 C28_n5>C29f C28_n6>C29f_n1 C28_n7>C29f_n1 C04_n3>C06 C04_n6>C04f_n2 C04f>M24 C04f_n1>C04f_n2 C04f_n3>C04f_n2 C06_n1>M24 B25>Z_gov_17 C20f_o1>C20f Z_gov_1>C20f Z_gov_23>C19f Z_gov_24>C20f B27_n1>Z_med_1 C08f_n1>D04_n1 M22>D04_n1 Z_mart_4>D04_n2 C29f>C29f_tmp1 C29f_n1>C29f_tmp1 C04f_n2>C05f_n1 C06>C05f M24>C05f_n1 Z_gov_17>Z_gov_3 Z_gov_2>C19f_n1 B28_s3>B27_n4 Z_med_1>B27_n4 Z_med_2>B27_n4',
}
GRAPH_FIX = {}
for _t in GROWS.values():
    for _p in _t.split():
        _a, _b = [x if x in nodes else 'K_sect_' + x for x in _p.split('>')]
        assert _a in nodes and _b in nodes and nodes[_a]['sex'] == nodes[_b]['sex'] and nodes[_b]['stage'] == nodes[_a]['stage'] + 1, _p
        GRAPH_FIX.setdefault(_a, {})[nodes[_b]['cls']] = _b
# 한참 만에 만난 사람은 나이 단계를 둘 넘게 건너뛴다(스무 살에 보고 예순에 다시 만남). 이어 둔 짝과 같은 사람의 성장판을 따라 끝까지 잇는다
KIN = {}
for _k, _n in nodes.items(): KIN.setdefault(_n['line'], []).append(_k)
def step(a):
    st = nodes[a]['stage'] + 1; own = [x for x in KIN[nodes[a]['line']] if nodes[x]['stage'] == st and nodes[x]['sex'] == nodes[a]['sex']]
    return own or [b for b in GRAPH_FIX.get(a, {}).values() if nodes[b]['stage'] == st]
FAR = {}  # FAR[그림][나이 단계][부류] = 두 단계 넘게 건너뛴 뒤의 그림
for _k in nodes:
    cur = step(_k)
    while cur:
        cur = [c for b in cur for c in step(b)]
        for c in cur: FAR.setdefault(_k, {}).setdefault(nodes[c]['stage'], {}).setdefault(nodes[c]['cls'], c)
graph = {}
by = {}
for k, n in nodes.items(): by.setdefault((n['sex'], n['stage'], n['cls']), []).append(k)
for k, n in nodes.items():
    nxt = {}
    for s in range(n['stage'] + 1, 5):
        for (sx, st, c), ks in by.items():
            if sx != n['sex'] or st != s: continue
            best = sorted(((sim(k, j), j) for j in ks), reverse=True)[:3]
            fx = GRAPH_FIX.get(k, {}).get(c) if s == n['stage'] + 1 else FAR.get(k, {}).get(s, {}).get(c)
            if fx in ks and best[0][0] < 1: best = [(0.95, fx)] + [b for b in best if b[1] != fx][:2]
            nxt.setdefault(s, {})[c] = [[j, sc] for sc, j in best if sc > 0.25]
    graph[k] = {x: n[x] for x in ('age', 'sex', 'cls', 'line', 'tags')} | {'next': nxt}
compact = {k: {s: {c: [x for j, sc in v for x in (j, round(sc, 2))] for c, v in cs.items() if v} for s, cs in g['next'].items()} for k, g in graph.items()}
out = 'window.FACE_GRAPH = ' + json.dumps(compact, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(os.path.join(ROOT, 'art', 'face_graph.js'), 'w', encoding='utf-8').write(
    '// Generated by tools/assets/gen_face_graph.py. Face growth graph: per picture its age, sex, class (path), line (same person) and\n'
    '// face tags are in art/FACE_GRAPH.md. FACE_GRAPH[id][stage][class] = [id, score, id, score, ...], the most similar older pictures; score 1 = drawn as the same person.\n' + out)
# readable summary
STG = ['아이', '소년·소녀', '청년', '중년', '노년']
lines = ['# 얼굴 성장 그래프', '', '`python tools/assets/gen_face_graph.py`가 만든다. 그림마다 나이·성별·부류(직업·길)·얼굴 특징, 그리고 다음 나이 단계로 자랄 때 길마다 가장 닮은 그림.',
         '점수 1.00 = 같은 사람으로 그린 성장판. 0.6 미만은 닮은 그림이 없다는 뜻(성장판을 그려야 할 자리).', '',
         '| 그림 | 나이 | 성별 | 부류 | 특징 | 설명 | 다음 단계로 (부류: 그림 점수) |', '|---|---|---|---|---|---|---|']
for k in sorted(graph):
    g = graph[k]; nx = []
    s = nodes[k]['stage'] + 1
    if s in g['next']:
        for c in ('civ', 'black', 'shady', 'shadow', 'sect', 'clan', 'mart', 'escort', 'gov'):
            if g['next'][s].get(c): j, sc = g['next'][s][c][0]; nx.append(f'{c}: {j} {sc:.2f}')
    lines.append(f"| {k} | {g['age']} | {g['sex']} | {g['cls']} | {' '.join(g['tags'])} | {nodes[k]['ko'][:30]} | {STG[s] if s < 5 else ''} {'; '.join(nx)} |")
open(os.path.join(ROOT, 'art', 'FACE_GRAPH.md'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print(len(graph), 'nodes,', sum(len(c) for g in graph.values() for c in g['next'].values()), 'edge groups')
