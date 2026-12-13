from pathlib import Path
import json,gzip,re
D=Path('artifacts/qa-origins/engine-after')
plain=lambda s:re.sub(r'\s+',' ',re.sub('<[^>]+>','',str(s or ''))).strip()
menu=re.compile(r'^(이번 달 할 일|앞으로 몇 해|올해 찾아갈 사람|독학과 처치|처치할 수법|어디부터 처치할까|싸움$|겨룸$|난전$|비무 청하기|마지막 한 수$|쏟아지는 수|상대의 수|들이치는 수)')
for st in json.loads((D/'summary.json').read_text())['rows']:
 d=json.loads(gzip.decompress((D/(st['start']+'.json.gz')).read_bytes()));out=[]
 for e in d['events']:
  if menu.match(e['title']):continue
  q=plain(e['text']);result=[plain(x)for x in e['result'] if not re.match(r'^(▸|고를 수|【|그달에는|평범한 하루)',plain(x)) and not(q and plain(x).startswith(q[:40]))]
  choice=e['options'][e['pick']]if isinstance(e['pick'],int)and e['pick']<len(e['options'])else''
  if isinstance(choice,list):choice=choice[0]
  if isinstance(choice,dict):choice=choice.get('t','')
  person=e.get('person')or{};who=(person.get('name','')+':'+str(person.get('age','')))if person else''
  out.append(f"{e['i']}·{e['age']}세 {e['title']} [{who}] → {plain(choice)[:38]} ⇒ {plain(' / '.join(result))[:105] or '다음 질문으로 이어짐'}")
 (D/(st['start']+'.review.txt')).write_text('\n'.join(out))
