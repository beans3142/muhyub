# 대사 갈래 묶음을 덮어쓰기 대신 합치기로 바꾼다(여러 묶음에 같은 대사가 있으면 갈래를 모은다). 쓰는 법: python3 scripts/maintenance/fix_linebook.py src/data/dialogue/linebook3.js ...
import sys
H = "LIFE.addLines = LIFE.addLines || (o => { for (const [k, e] of Object.entries(o)) { const d = LIFE.LINEBOOK[k] || (LIFE.LINEBOOK[k] = {}); for (const [t, a] of Object.entries(e)) d[t] = [...new Set([...(d[t] || []), ...a])]; } });\n"
for p in sys.argv[1:]:
    s = open(p, encoding='utf8').read()
    if 'LIFE.addLines(' in s: continue
    s = s.replace("Object.assign(LIFE.LINEBOOK, {", H + "LIFE.addLines({", 1)
    s = s.replace('비밀 기지', '우리 둘만의 은신처')
    open(p, 'w', encoding='utf8').write(s)
