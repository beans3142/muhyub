# 묶음 표(e2/*.csv)를 사건 표(events.csv)에 옮긴다. python3 docs/design/story/remaining-scenes/merge_events.py
import csv, glob, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ev = list(csv.DictReader(open('events.csv', encoding='utf-8-sig'))); cols = list(ev[0])
for c in ('후보', '묶음'):
    if c not in cols: cols.append(c)
by = {}
for f in sorted(glob.glob('e2/*.csv')):
    for r in csv.DictReader(open(f, encoding='utf-8-sig')):
        by.setdefault(r['사건'].split('/')[0], []).append((f[-6:-4], r))
ORDER = ['고도화', '대사만', '자동', '합침', '제거(백업)', '사이드 스토리', '둠']
uniq = lambda l: list(dict.fromkeys(x.strip() for x in l if x and x.strip()))
n = 0
for r in ev:
    g = by.get(r['사건'])
    if not g: continue
    n += 1; rs = [x for _, x in g]
    ks = uniq(k.replace('백업', '제거(백업)') if k == '백업' else k for x in rs for k in re.split(r'[+·]', x['처리']))
    r['처리'] = '·'.join(sorted(ks, key=lambda k: ORDER.index(k) if k in ORDER else 9))
    r['합칠_곳'] = ' / '.join(uniq(x['합칠_곳'] for x in rs)); r['등장_조건'] = ' / '.join(uniq(x['등장_조건'] for x in rs))
    r['선택지_수'] = ' / '.join(uniq((x['사건'].split('/')[1] + ' ' if '/' in x['사건'] else '') + (x['선택지_전후'] or '') for x in rs))
    r['까닭'] = ' / '.join(uniq(x['까닭'] for x in rs)); r['후보'] = ' / '.join(uniq(x.get('후보') for x in rs))
    r['묶음'] = g[0][0]; r['남은_옛_장면'] = '0'; r['확인'] = '글을 읽고 정함 2026-12-27'
with open('events.csv', 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.DictWriter(f, cols, lineterminator='\n'); w.writeheader(); w.writerows(ev)
c = {}
for r in ev: c[r['처리']] = c.get(r['처리'], 0) + 1
print(n, sorted(c.items(), key=lambda x: -x[1]))
