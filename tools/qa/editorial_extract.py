from pathlib import Path
import json,re,html
O=Path('artifacts/qa-editorial');O.mkdir(exist_ok=True)
def clean(s):return html.unescape(re.sub('<[^>]+>','',str(s))).strip()
for i in range(1,6):
 d=json.loads(Path(f'artifacts/qa-continuity/play-life-{i}.json').read_text());out=[];omitted=[];seen=set()
 for chapter in d['end']['log']:
  out.append(f"\n=== {chapter['age']}세 / {chapter['year']} ===")
  for j,l in enumerate(chapter['lines']):
   t=clean(l['t']);k=l['cls'];ref=f"L{i}/{chapter['age']}/{j}"
   reason=''
   if k=='opts':reason='선택지 목록은 별도 질문 원문으로 대조'
   elif not t:reason='빈 줄'
   elif k=='world':reason='공용 세계 뉴스 별도 보존'
   elif t in seen and k!='pick':reason='같은 문장 재출현, 최초 원문으로 대조'
   elif re.fullmatch(r'[「\w\s·」\d/().:+\-%,→]+',t) and k=='art':reason='수치 진행'
   if reason:omitted.append({'ref':ref,'reason':reason,'text':t});continue
   seen.add(t);out.append(f'[{ref}|{k}] {t}')
 (O/f'life-{i}.txt').write_text('\n'.join(out));(O/f'life-{i}-omitted.json').write_text(json.dumps(omitted,ensure_ascii=False,indent=2))
 print(i,len('\n'.join(out)),len(omitted))
