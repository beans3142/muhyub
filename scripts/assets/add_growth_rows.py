"""Add roster rows for grown-up versions (<parent>_s<stage>) of existing NPC pictures.

Usage: python scripts/assets/add_growth_rows.py PARENT:STAGE:AGE [...]
Each row copies the parent's sex, tier and kind from any roster file, takes the given age, and is appended
to assets/roster_npc3.json (skipped if the id is already there). The pictures themselves are drawn from the
parent picture ("same person, N years old") and brought in with scripts/assets/import_npc3.py --only.
"""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
rows = {}
for f in sorted(os.listdir(os.path.join(ROOT, 'assets'))):
    if f.startswith('roster') and f.endswith('.json'):
        for r in json.load(open(os.path.join(ROOT, 'assets', f), encoding='utf-8')):
            rows.setdefault(r['id'], r)
path = os.path.join(ROOT, 'assets', 'roster_npc3.json')
out = json.load(open(path, encoding='utf-8'))
have = {r['id'] for r in out}
for arg in sys.argv[1:]:
    parent, stage, age = arg.split(':')
    p = rows[parent]; rid = f'{parent}_s{stage}'
    if rid in have: continue
    row = {k: v for k, v in p.items() if k not in ('prompt', 'id', 'age', 'ko')}
    row.update(id=rid, ko=f"{p.get('ko', parent)} — {age}세로 자란 같은 사람", age=int(age),
               prompt=f'Same person as {parent}, drawn at {age} years old from the {parent} picture (identity kept, age changed).')
    out.append(row); have.add(rid); print('added', rid)
json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
