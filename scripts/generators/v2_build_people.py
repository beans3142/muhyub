# ver 2 인물 데이터를 문서에서 뽑는다. 정본은 이 스크립트가 만드는 src/data/characters/people.js다.
# 실행: python3 scripts/generators/v2_build_people.py
# 읽는 문서: docs/design/world/v2-jeongpa-1490.md, docs/design/world/v2-masters-1490.md, docs/design/world/v2-lives.md, docs/design/world/v2-cast-150.md, docs/design/world/v2-world-150.md, docs/design/world/v2-forces.md
import re, json, os
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
rd = lambda p: open(os.path.join(ROOT, p), encoding='utf-8').read()

# 문서의 세력 이름 → v1 세력 id(없는 것은 ver 2가 새로 세운다)
FID = [
    ('소림', 'shaolin'), ('무당', 'wudang'), ('화산', 'huashan'), ('개방', 'gaibang'), ('아미', 'emei'), ('곤륜', 'kunlun'),
    ('공동', 'kongtong'), ('점창', 'diancang'), ('청성', 'qingcheng'), ('종남', 'zhongnan'), ('남궁', 'namgung'), ('팽가', 'peng'),
    ('하북팽가', 'peng'), ('당가', 'tang'), ('사천당가', 'tang'), ('제갈', 'zhuge'), ('모용', 'murong'), ('태산파', 'taishanp'),
    ('형산파', 'hengshanS'), ('청운장', 'v2_qingyun'), ('남해검문', 'v2_nanhai'), ('금성검문', 'v2_jincheng'), ('적석문', 'v2_jishi'),
    ('신권문', 'v2_shenquan'), ('무이파', 'wuyi'), ('철검문', 'v2_tiejian'), ('쌍룡문', 'v2_shuanglong'), ('홍가권', 'v2_hongjia'),
    ('은검곡', 'v2_yinjian'), ('무림맹', 'league'), ('맹주', 'league'), ('천마신교', 'demon'), ('마교', 'demon'), ('교주', 'demon'),
    ('사도련', 'sado'), ('흑수방', 'heishui'), ('철혈방', 'tiexue'), ('혈랑문', 'v2_xuelang'), ('흑사방', 'heisha'),
    ('귀도문', 'v2_guidao'), ('혈살방', 'v2_xuesha'), ('만사곡', 'v2_wansha'), ('철갑방', 'tiejia'), ('혈수방', 'v2_xueshou'),
    ('녹림', 'nokrim'), ('수로채', 'river'), ('하오문', 'haomun'), ('금의위', 'jinyiwei'), ('동창', 'dongchang'), ('금군', 'jinjun'),
    ('황실', 'v2_court'), ('북해빙궁', 'bingung'), ('빙궁', 'bingung'), ('포달랍궁', 'potala'), ('야수궁', 'beast'),
    ('열사궁', 'v2_yeolsa'), ('흑룡궁', 'v2_heukryong'), ('사패련', 'sado'),
]
def fid_of(*texts):
    for t in texts:
        if not t: continue
        best = None
        for k, v in FID:
            i = t.find(k)
            if i >= 0 and (best is None or i < best[0] or (i == best[0] and len(k) > best[2])): best = (i, v, len(k))
        if best: return best[1]
    return None

REALM = {'현경': 7, '화경': 6, '초절정': 5, '절정': 4, '일류': 3}
def realm_of(t):
    for k, v in REALM.items():
        if k in (t or ''): return v
    return None

people = {}
def lastname(words):
    # 「다와 라마」처럼 뒤에 칭호가 붙은 이름은 둘을 함께 이름으로 본다
    return ' '.join(words[-2:]) if len(words) > 1 and words[-1] == '라마' else words[-1]


def add(name, born, died, sex=None, ep=None, fid=None, seat=None, realm=None, end=None, src=None):
    name = name.strip()
    if not name or born is None: return
    key = name
    p = people.get(key)
    if p and p['born'] != born:  # 같은 이름, 다른 사람
        key = f'{name}_{born}'; p = people.get(key)
    if not p:
        p = people[key] = {'id': key, 'name': name, 'born': born, 'died': died, 'sex': sex or 'm', 'ep': ep, 'fid': fid, 'seat': seat, 'realm': realm, 'end': end, 'src': [src]}
    else:
        for k, v in (('died', died), ('sex', sex), ('ep', ep), ('fid', fid), ('seat', seat), ('realm', realm), ('end', end)):
            if p.get(k) in (None, 'm') and v not in (None,): p[k] = v
        if src not in p['src']: p['src'].append(src)

YR = re.compile(r'(?:([남여]) )?(1[3-6]\d\d)~(1[3-7]\d\d)?')
def life_span(s):
    m = YR.search(s or '')
    if not m: return None, None, None
    sex = {'남': 'm', '여': 'f'}.get(m.group(1))
    return sex, int(m.group(2)), int(m.group(3)) if m.group(3) else None

def rows(text):
    for line in text.split('\n'):
        if line.startswith('| ') and not line.startswith('|---'):
            yield [c.strip() for c in line.strip().strip('|').split('|')]

# ---- 정파 문서 ----
jp = rd('docs/design/world/v2-jeongpa-1490.md')
sec = None
for line in jp.split('\n'):
    if line.startswith('### '): sec = line[4:]; continue
    if line.startswith('## '): sec = line[3:]; continue
    if not line.startswith('| ') or line.startswith('|---'): continue
    c = [x.strip() for x in line.strip().strip('|').split('|')]
    if c[0] in ('별호', '층', '자리', '문파'): continue
    if len(c) == 6 and YR.search(c[2]):  # 별호 이름 생몰 자리 경지 끝
        sex, b, d = life_span(c[2])
        if '사태' in c[1] or '(여)' in c[3]: sex = 'f'
        add(c[1], b, d, sex, c[0], fid_of(c[3] if '객경' in (sec or '') else None, sec), c[3], realm_of(c[4]), c[5], 'jeongpa')
    elif len(c) >= 4 and sec and ('대형' in sec or '중형' in sec):
        f = fid_of(c[0])
        for m in re.finditer(r'([가-힣]+) ([가-힣]{2,3})\(([남여]) (1\d\d\d)~(1\d\d\d), (초입|완숙|극), ([^)]*)\)', ' '.join(c[1:])):
            add(m.group(2), int(m.group(4)), int(m.group(5)), {'남': 'm', '여': 'f'}[m.group(3)], m.group(1), f, m.group(7), 6, c[-1], 'jeongpa')
    elif len(c) == 6 and sec and '객경' in sec:
        pass

# ---- 정파 밖 명단 ----
ms = rd('docs/design/world/v2-masters-1490.md')
part = None
for line in ms.split('\n'):
    if line.startswith('## '): part = line[3:]
    if line.startswith('### '): sub = line[4:]
    if not line.startswith('| ') or line.startswith('|---'): continue
    c = [x.strip() for x in line.strip().strip('|').split('|')]
    if c[0] in ('별호', '무리', '구분', '세력'): continue
    if len(c) == 6:   # 별호 이름 생몰 자리 경지 끝
        sex, b, d = life_span(c[2])
        f = fid_of(c[3]) if part and '마교' not in part else 'demon'
        if part and '새외' in part: f = fid_of(sub)
        add(c[1], b, d, sex, c[0], f, c[3], realm_of(c[4]), c[5], 'masters')
    elif len(c) == 7:  # 무리/구분 별호 이름 생몰 자리 경지 끝
        sex, b, d = life_span(c[3])
        f = fid_of(c[0], c[4]) if '관' not in (part or '') else fid_of(c[4])
        if c[0] == '독행': f = None
        add(c[2], b, d, sex, c[1], f, c[4], realm_of(c[5]), c[6], 'masters')

# ---- 인물 표(욕망·비밀·말투) ----
cs = rd('docs/design/world/v2-cast-150.md')
for c in rows(cs):
    if len(c) != 8 or c[0].startswith('별호'): continue
    nm = lastname(c[0].split()); ep = ' '.join(c[0].split()[:-len(nm.split())]) or None
    sex, b, d = life_span(c[1])
    add(nm, b, d, sex, ep, fid_of(c[2]), c[2], realm_of(c[3]), c[7], 'cast')

# ---- 일생 ----
lv = rd('docs/design/world/v2-lives.md')
for m in re.finditer(r'\*\*([^*]+)\*\* \(([남여]) (1\d\d\d)~(1\d\d\d)?, ([^)]*)\)', lv):
    parts = m.group(1).split(); nm = lastname(parts); ep = ' '.join(parts[:-len(nm.split())]) or None
    if nm in ('라마',): nm = ' '.join(parts[-2:]); ep = ' '.join(parts[:-2]) or None
    rest = m.group(5)
    add(nm, int(m.group(3)), int(m.group(4)) if m.group(4) else None, {'남': 'm', '여': 'f'}[m.group(2)], ep, fid_of(rest), rest.split(',')[0], realm_of(rest), None, 'lives')

# ---- 세계 문서의 존·왕 표 ----
wd = rd('docs/design/world/v2-world-150.md')
for c in rows(wd):
    if len(c) == 7 and c[0] in ('존', '왕'):
        b = re.match(r'(1\d\d\d)~(1\d\d\d)?', c[3])
        if b: add(c[2], int(b.group(1)), int(b.group(2)) if b.group(2) else None, None, c[1].split('(')[0], fid_of(c[4]), c[4], realm_of(c[5]), None, 'world')
    if len(c) == 5 and re.match(r'1\d\d\d~', c[2] or ''):
        b = re.match(r'(1\d\d\d)~(1\d\d\d)?', c[2])
        add(c[1], int(b.group(1)), int(b.group(2)) if b.group(2) else None, None, c[0].split('(')[0], fid_of(c[3]), c[3], realm_of(c[4]), None, 'world')
for m in re.finditer(r'([가-힣]{2,4})\(([남여]) (1\d\d\d)~(1\d\d\d), ([^)]*)\)', wd + rd('docs/design/world/v2-forces.md')):
    add(m.group(1), int(m.group(3)), int(m.group(4)), {'남': 'm', '여': 'f'}[m.group(2)], None, None, None, realm_of(m.group(5)), None, 'world')

# ---- 인물 표의 욕망·비밀·말투 ----
for c in rows(cs):
    if len(c) != 8 or c[0].startswith('별호'): continue
    nm = lastname(c[0].split())
    for p in people.values():
        if p['name'] == nm and life_span(c[1])[1] == p['born']:
            p['want'], p['secret'], p['voice'] = c[4], c[5], c[6]
# ---- 일생 문서의 줄 ----
cur = None
for line in lv.split('\n'):
    m = re.match(r'\*\*([^*]+)\*\* \(([남여]) (1\d\d\d)~', line)
    if m:
        nm = lastname(m.group(1).split()); b0 = int(m.group(3))
        cur = next((p for p in people.values() if p['name'] == nm and p['born'] == b0), None)
        if cur is not None: cur['life'] = []
        continue
    if line.startswith('#'): cur = None; continue
    if cur is not None and line.startswith('- '): cur['life'].append(line[2:].strip())
# ---- 그림 문구의 생김새 ----
ap = rd('assets/prompts-v2-cast.md'); cur = None
for line in ap.split('\n'):
    m = re.match(r'### ([가-힣 ]+) \(([남여]) (1\d\d\d)~', line)
    if m:
        nm = lastname(m.group(1).strip().split()); b0 = int(m.group(3))
        cur = next((p for p in people.values() if p['name'] == nm and p['born'] == b0), None)
        if cur is None:  # 생년을 고친 뒤에도 이름이 하나뿐이면 그 사람으로 본다
            same = [p for p in people.values() if p['name'] == nm]
            cur = same[0] if len(same) == 1 else None
        continue
    if cur is not None and line.startswith('- 정체성:'): cur['look'] = line.split(':', 1)[1].strip()
    m2 = re.search(r'`(V2_[a-z_]+?)(_[a-z])?`', line)
    if cur is not None and m2 and 'art' not in cur: cur['art'] = m2.group(1)

# 여성 표지
for p in people.values():
    if re.search(r'사태|부인|마녀|마모|녀$', (p['name'] or '') + (p['ep'] or '')) and p['sex'] == 'm' and '사태' in (p['name'] + (p['ep'] or '')): p['sex'] = 'f'

FIX = {'사공량': 'demon', '하후원평': 'demon', '탁발정': 'demon', '묘선': 'demon', '전구': 'demon', '엄형': 'demon', '반추': 'demon', '계소': 'demon', '노벽': 'demon', '하연': 'demon'}
for p in people.values():
    if not p['fid'] and p['name'] in FIX: p['fid'] = FIX[p['name']]
out = sorted(people.values(), key=lambda p: (p['born'], p['name']))
for p in out: p['src'] = ','.join(p['src'])
os.makedirs(os.path.join(ROOT, 'src', 'data'), exist_ok=True)
with open(os.path.join(ROOT, 'src', 'data', 'characters', 'people.js'), 'w', encoding='utf-8', newline='') as f:
    f.write('// 자동 생성: python3 scripts/generators/v2_build_people.py. 손으로 고치지 않는다. 문서(docs/design/world/v2-*.md)를 고치고 다시 만든다.\n')
    f.write('// id 이름(같은 이름이 둘이면 이름_생년) · born · died · sex · ep 별호 · fid 세력 · seat 자리 · realm 생애에 이르는 가장 높은 경지 번호 · end 기본 흐름의 끝\n')
    f.write('(function (G) {\nG.V2_PEOPLE = [\n')
    for p in out: f.write('  ' + json.dumps(p, ensure_ascii=False) + ',\n')
    f.write('];\n})(typeof window !== "undefined" ? window : globalThis);\n')
print(len(out), '명')
dups = [p['id'] for p in out if '_' in p['id']]
print('같은 이름:', dups)
print('세력 없음:', [p['name'] for p in out if not p['fid']][:60])
