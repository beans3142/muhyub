from pathlib import Path
import json,re,sys
O=Path(sys.argv[2] if len(sys.argv)>2 else 'artifacts/qa-tang-visuals');phase=sys.argv[1] if len(sys.argv)>1 else 'after';rows=[]
for i in range(1,6):
 d=json.loads((O/f'{phase}-life-{i}.json').read_text())
 for e in d['events']:
  if 'ask'not in e:continue
  text=e.get('text','')+' '+ ' '.join(x['t']for x in e.get('result',[]));flags=[]
  if re.search(r'\{(?:who|age|at|sect|force)\}',text):flags.append('자리표시자 잔존')
  if re.search(r'내 (?:주먹|손끝|손바닥)을 대장간',text):flags.append('병기 표현이 신체로 치환됨')
  if e['before']['realm']<7 and re.search('내 이기어검|이기어검이 닿자',text):flags.append('경지보다 앞선 발현 표현')
  for n in e.get('people',[]):
   age=n.get('age');name=n.get('name','')
   if age is not None and age<16 and re.search('맡은 자리와 하고 싶은 공부|집안에 부칠 돈이 모자라',e['text']):flags.append('어린 인물의 성인 고민')
  if e['ask']=='가전 무공 첫 수업'and('열 살' in e['text']or'목검'in e['text']):flags.append('당가 첫 수업 나이·무기 불일치')
  choice=e.get('choice');valid=choice is None or isinstance(choice,int)and 0<=choice<len(e['options'])
  rows.append({'life':i,'event':e['i'],'age':e['before']['age'],'year':e['before']['year'],'title':e['ask'],'selected':e['options'][choice][0]if choice is not None and valid else None,'choiceValid':valid,'flags':flags,'review':'자동 규칙 검사. 서술의 자연스러움 전체 통과 판정이 아님.'})
(O/'event-audit.json').write_text(json.dumps({'method':'실제 엔진에서 노출된 모든 선택 단위의 입력 범위·명시적 모순 후보 검사. 사람 판단이 필요한 문장은 별도 이슈표. 같은 글을 다시 고르는 하위 메뉴도 포함.','rows':rows},ensure_ascii=False,indent=2))
print(len(rows),'questions;',sum(bool(r['flags'])for r in rows),'flagged candidates')
