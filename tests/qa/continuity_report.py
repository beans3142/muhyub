from pathlib import Path
import json,base64,gzip,hashlib,subprocess,html
O=Path('artifacts/qa-continuity');V=Path('artifacts/qa-tang-visuals');e=lambda x:html.escape(str(x),quote=True)
def read(p):return p.read_bytes() if p.exists() else gzip.decompress((O/(p.name+'.gz')).read_bytes())
def data(p):return json.loads(read(p))
def canon(x):return json.dumps(x,sort_keys=True,separators=(',',':')).encode()
def asset(p):
 b=p.read_bytes();mime='image/jpeg' if p.suffix in ['.jpg','.jpeg'] else 'image/png' if p.suffix=='.png' else 'image/webp';return 'data:'+mime+';base64,'+base64.b64encode(b).decode()
def pic(p,alt):return '<img loading="lazy" alt="'+e(alt)+'" src="'+asset(p)+'">'
def download(p,label=None):
 raw=read(p);z=gzip.compress(raw,mtime=0);(O/(p.name+'.gz')).write_bytes(z)
 return '<button class="download" data-name="'+e(p.name)+'" data-gzip="'+base64.b64encode(z).decode()+'">'+e(label or p.name)+'</button>'
base=data(O/'before-source.json');files=set(base['current_files']);files.update(['src/engine/relationships/continuity.js','src/data/characters/leads.js']);current={p:hashlib.sha256(Path(p).read_bytes()).hexdigest() if Path(p).exists() else None for p in sorted(files)}
manifest={'baseline_commit':base['baseline'],'baseline_sha256':base['baseline_sha256'],'current_sha256':hashlib.sha256(canon(current)).hexdigest(),'current_files':current,'scope':'기존 시각 QA와 동일한 runtime JS/HTML/CSS/초상/성장목록/전환 이미지 집합 + continuity.js와 주요 인물 상세 설정. QA 도구와 보고서 자체는 순환 해시에서 제외.','continuity_before':'같은 작업 트리에서 전개 모듈 연결 전 확보한 8장. 별도 커밋이 없으므로 before-source.json으로 식별. ef4aed1의 화면이라고 부르지 않음.'};(O/'source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
checks=data(O/'checks.json');assert all(x['exit_code']==0 for x in checks['rows']);unit=data(O/'scenarios.json');plays=[data(O/f'play-life-{i}.json')for i in range(1,6)];assert all(p['done']for p in plays)
audit=data(O/'event-audit.json');audit_n=len(audit['rows']);audit_flags=sum(bool(r['flags'])for r in audit['rows'])
q=sum(sum(r['type']=='ask'for r in p['rows'])for p in plays);rs=sum(sum(r['type']=='result'for r in p['rows'])for p in plays)
over=[(i+1,r) for i,p in enumerate(plays)for r in p['rows']if r.get('visual',{}).get('overflow')];broken=[(i+1,r)for i,p in enumerate(plays)for r in p['rows']if any(not im['loaded']for im in r.get('visual',{}).get('images',[]))]
assert not any(p['errors']for p in plays)
s=['''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>당가 삶 · 전개 개선 완료 QA</title><style>*{box-sizing:border-box}body{margin:0 auto;max-width:1240px;padding:24px;background:#101c19;color:#e7eee7;font:16px/1.75 system-ui}h1,h2{color:#d5e9af}section,details{background:#1c2e27;border:1px solid #49614d;border-radius:10px;padding:16px;margin:16px 0}a{color:#a9dfce}img{max-width:100%;height:auto;display:block;margin:auto}.pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}.pair>div{min-width:0}table{width:100%;table-layout:fixed;border-collapse:collapse}th,td{border:1px solid #49614d;text-align:left;padding:10px;vertical-align:top;overflow-wrap:anywhere}pre{white-space:pre-wrap;font:13px/1.7 system-ui}summary{cursor:pointer;overflow-wrap:anywhere}p,code{overflow-wrap:anywhere}.mut{font-size:13px;color:#b3c9b9}.controls{display:flex;flex-wrap:wrap;gap:8px;position:sticky;top:0;background:#101c19;padding:12px 0;z-index:2}input,select,button{max-width:100%;padding:10px;background:#e3ecd8;color:#17241c;border:0;border-radius:6px}.download{margin:4px}.ev{padding:10px;margin:4px 0}.chosen{color:#f4d18d}.badge{background:#36583d;padding:5px 12px;border-radius:18px;display:inline-block}@media(max-width:700px){body{padding:12px}.pair{grid-template-columns:1fr}th,td{padding:6px;font-size:13px}.controls{position:static}}</style><h1>당가 삶 · 전개 개선 QA</h1><p>2026-12-13 · 상담·가족·군영·반복 사건의 연결 및 당가 화면</p>''']
s+=['<section><span class="badge">요청 범위 구현 후 재검사</span><p>이전 보고에서 미완료로 남겼던 네 전개 영역을 이번 변경에 포함했다. 단순 문구 교체에 더해 접촉·학습·공유 사건·가족 지원·군공 상태를 저장하고 다음 선택과 결과에서 사용한다. 이미지 생성은 사용자 지시 이후 중단했으며, 이 보고서의 새 이미지는 게임 화면 캡처다.</p><p>실제 화면의 당가 시작 버튼과 선택지를 통해 다섯 방침을 죽음까지 진행했다. 질문 '+str(q)+'개, 결과 '+str(rs)+'개를 기록했다. 별도로 '+str(len(unit['rows']))+'개 고정 시나리오와 '+str(len(checks['rows']))+'개 검사 묶음을 통과했다.</p></section>']
s.append('<h2>반영한 동작</h2><table><tr><th>영역</th><th>수정 전</th><th>수정 후</th></tr>')
changes=[('상담·인연','멀리 있는 가족과 대면, 공용 고민, 해결한 고민 재사용','대면·서신·연락 불가 구분. 나이·설정·공유 경험별 고민. 신뢰·원망에 따른 대사와 해결 상태 유지. 원격 상담에 공동 수련·현장 얼굴 표시 없음.'),('가족·속박','도운 일과 매각이 독립, 몸값 설명 부족, 매년 초기화되는 엿보기·탈출','부양 이력과 보호 청원, 착취 장부·품삯·벌금, 엿보기 진도와 교대 정보 누적. 독립 후 요약·먼 부고·석방 원인 구분.'),('군영·부상','입대 후 군무와 승진이 흐릿하며 군졸도 대장처럼 말함','점호·보초·군공·복무·승진 이력. 군졸 토벌 장면의 본문과 결과 교체. 중상 시 진 안의 일과 요양, 여행·위험 기회 제한.'),('반복·공동 사건','일어나지 않은 공동 모험과 토벌을 전제로 맹세·공적 생성','공동 도주부터 맹세, 역할 분담, 산채 전투/교섭/재준비, 공 알리기, 다음 누명 대응까지 실제 선택으로 연결. 공을 돌리고 쌓은 신뢰가 배신 갈래를 바꿈.'),('수련·기량','배움의 출처·교정·실패 경험이 희미함','배운 출처, 교정 위치·회차·숙련과 판정 실패 경험 기록. 문해 습득을 학식 수치와 분리. 현경 이전 이기어검 발현 차단.'),('당가 화면·이벤트','v2 성장 초상 연결 누락, 아동과 성인 문장 혼용, 결과창에 과거 사건 혼입','성장 초상·이름표 연결, 나이·직책 충돌 교정, 실제 줄 객체 기준 현재 선택 결과 추출. 당가 수업·연습은 표적과 연습침, 지도 비무의 약독·해독을 명시.')]
for a,b,c in changes:s.append('<tr>'+''.join('<td>'+e(x)+'</td>'for x in(a,b,c))+'</tr>')
s.append('</table><h2>검증 조건과 출처</h2><section><p>기준 커밋 <code>'+e(manifest['baseline_commit'])+'</code>. 현재 소스 집합 SHA-256 <code>'+manifest['current_sha256']+'</code>.</p><p>시각 수정 전 자료는 위 기준 커밋에서 확보했다. 전개 수정 전 자료는 그 뒤 같은 작업 트리에서 전개 모듈을 연결하기 전 확보했으며, 별도 커밋이 없어 before-source.json으로 구분한다. 실제 수정 전 캡처와 사후 재현 자료를 섞어 부르지 않는다.</p><p>다섯 생의 시작은 당가, 시드는 731·1741·2803·3911·4957, 방침은 과감·안전·협의·실리·수련. 수정 전 엔진 5생과 동일 조건·표본 수지만 변경과 UI 렌더링의 난수 소비로 이후 경로가 달라져 사건을 일대일 비교하거나 성장 속도의 통계적 개선으로 해석하지 않는다.</p><p>실제 UI 검사: 개별 질문과 결과를 실제 화면으로 그린 후 방침에 따라 선택지를 자동 클릭했다. UI 대기·애니메이션은 줄였다. 생존·나이·경지를 강제하지 않았다. 전환은 별도 제어 검사, 1:1 화면 전투의 모든 수를 직접 선택한 검사는 아니다. 고정 시나리오는 원하는 상태를 넣어 경로를 검증한 것이며 자연 플레이와 구분한다.</p>')
s.append('<p>'+e(data(O/'play-source.json')['note'])+'</p><p>UI 5생 소스 SHA-256 <code>'+e(data(O/'play-source.json')['sha256'])+'</code></p>'+download(O/'source-manifest.json')+download(O/'play-source.json')+download(O/'before-source.json')+'</section>')
s.append('<h2>전개 수정 전후 · 같은 조건의 실제 화면</h2><p>시드 731, 1440×960 / 390×960. 동일한 고정 상태로 실제 상담·속박·연간 요약 코드와 게임 렌더러를 실행했다. 자연 플레이에서 우연히 같은 장면이 나온 사진이 아니다.</p>')
labels={'remote-family':'먼 타지에 속박된 주인공의 가족 상담','captivity':'실패 경험이 있는 속박 생활의 다음 선택','child-dialogue':'어린 당소미와의 대화','family-summary':'집에 돌아가지 않은 삶의 연간 요약'}
for scene,label in labels.items():
 for w in[1440,390]:
  s.append('<details><summary>'+e(label)+' · '+str(w)+'px</summary><div class="pair"><div><h3>수정 전</h3>'+pic(O/f'before-{scene}-{w}.png',label+' 수정 전')+'</div><div><h3>수정 후</h3>'+pic(O/f'after-{scene}-{w}.png',label+' 수정 후')+'</div></div><p>아래는 본문을 넘겨 선택지까지 펼친 현재 화면이다. 최초 수정 전 캡처와 페이지 진행 위치가 달라 별도의 상세 화면으로 구분한다.</p>'+pic(O/f'detail-{scene}-{w}.png',label+' 현재 상세 화면')+'</details>')
s.append('<h2>기존에 확보한 당가 화면 비교</h2><p>다음 수정 전 자료는 ef4aed1에서 확보했다. 수정 후 화면은 성장 초상·전환·인연 렌더러 검사로 재사용한다. 컷신 비교의 지연 캡처(replay-before-transition)는 사후 재현으로 별도 보존하며 이 표에는 당시 실제 캡처를 넣는다. 아래 자산은 이미지 생성 금지 이전에 만든 것이고 이번에 추가 생성하지 않았다.</p>')
for scene in['children','growth-somi','growth-seol','transition','relationship']:
 for w in[1440,390]:
  a=V/f'before-{scene}-{w}.png';b=V/f'after-{scene}-{w}.png'
  if a.exists()and b.exists():s.append('<details><summary>'+e(scene)+' · '+str(w)+'px · 고정 화면</summary><div class="pair"><div>수정 전'+pic(a,scene+' 전')+'</div><div>수정 후'+pic(b,scene+' 후')+'</div></div></details>')
s.append('<h2>이벤트 단위 검사</h2><p>최종 엔진 5생의 질문 '+str(audit_n)+'개를 개별 선택·결과와 함께 검사했다. 자리표시자·아동의 성인 고민·당가 첫 수업·신체를 물건처럼 맡기는 표현·조기 이기어검의 명시적 모순 후보는 '+str(audit_flags)+'건이었다. 이는 자동 규칙 검사이며 모든 문장의 자연스러움을 판정하는 검사는 아니다.</p>'+download(O/'event-audit.json')+download(O/'continuity-lives.json'))
s.append('<h2>고정 시나리오 결과</h2><ul>')
for r in unit['rows']:s.append('<li>통과 · '+e(r['name'])+'</li>')
s.append('</ul><h2>회귀 검사</h2><table><tr><th>검사</th><th>결과와 원시 출력</th></tr>')
for r in checks['rows']:s.append('<tr><td>'+e(r['name'])+'</td><td>통과 '+download(O/r['output'])+'</td></tr>')
s.append('</table><h2>다섯 생 · 실제 UI 진행</h2><table><tr><th>방침·시드·폭</th><th>죽음까지</th><th>질문 / 결과</th><th>원시 기록</th></tr>')
styles=['과감','안전','협의','실리','수련']
for i,p in enumerate(plays):s.append('<tr><td>'+styles[i]+' · '+str(p['seed'])+' · '+str(p['width'])+'</td><td>'+str(p['end']['age'])+'세</td><td>'+str(sum(r['type']=='ask'for r in p['rows']))+' / '+str(sum(r['type']=='result'for r in p['rows']))+'</td><td>'+download(O/f'play-life-{i+1}.json')+'</td></tr>')
s.append('</table><p>표시된 인물 이미지 미로딩 '+str(len(broken))+'건, JavaScript 예외 '+str(sum(len(p['errors'])for p in plays))+'건. 가로 넘침 후보 '+str(len(over))+'건. 가로 넘침 후보는 아래 원시 결과에서 요소·장면을 확인할 수 있다.</p>')
s.append('<div class="controls"><input id="search" placeholder="인물·사건·선택·결과 검색"><select id="life"><option value="">모든 삶</option>'+''.join('<option value="'+str(i+1)+'">'+styles[i]+'</option>'for i in range(5))+'</select><span id="count"></span></div><div id="events">')
for i,p in enumerate(plays):
 for r in p['rows']:
  txt='\n'.join(str(x)for x in[r.get('title',''),r.get('text',''),r.get('person',{}),r.get('options',[]),r.get('pick','')]);s.append('<details class="ev" data-life="'+str(i+1)+'"><summary>'+e(f"{styles[i]} · {r.get('age')}세 · #{r['serial']} · {r['type']} · {r.get('title','')}")+'</summary><pre>'+e(r.get('text',''))+'</pre>')
  if r.get('options'):s.append('<ol>'+''.join('<li class="'+('chosen'if j==r.get('choice')else'')+'">'+e(' · '.join(map(str,o))if isinstance(o,list)else o)+('</li>')for j,o in enumerate(r['options']))+'</ol>')
  if r.get('file')and(O/r['file']).exists():s.append(pic(O/r['file'],'실제 플레이 화면'))
  if r.get('visual',{}).get('overflow'):s.append('<pre>가로 넘침 후보 '+e(r['visual'].get('overflowNodes'))+'</pre>')
  s.append('</details>')
s.append('</div><h2>검증 범위</h2><section><p>상담·가족·군영·반복 사건의 위 변경은 구현하고 해당 경로를 검사했다. 전수 문학적 품질 평가나 전체 밸런스 합격 판정과는 구분한다. 자연 플레이 다섯 생에 나오지 않은 갈래는 단위 시나리오로 확인했으며, 모든 NPC의 모든 관계 단계 대사·모든 무공·모든 사건 조합을 사람이 끝까지 읽은 것은 아니다. 실제 플레이 원시 기록을 검색할 수 있게 남겨 이 한계를 검사 횟수로 가리지 않는다.</p><p>첨부된 사용자 삶 원문은 공개 보고서에 복사하지 않았다. 원시 자료 버튼은 이 HTML 안에 압축되어 있어 외부 서비스 없이 다운로드할 수 있다.</p>')
for p in[O/'before.json',O/'after.json',O/'scenarios.json',O/'checks.json',V/'baseline-lives.json',V/'after-lives.json']:
 if p.exists():s.append(download(p))
for i in range(1,6):
 s.append(download(O/f'continuity-life-{i}.json',f'최종 엔진 {i}생 원시 기록'))
 s.append(download(V/f'baseline-life-{i}.json',f'기준 엔진 {i}생 원시 기록'))
s.append('''</section><script>const filter=()=>{const q=document.querySelector('#search').value.toLowerCase(),l=document.querySelector('#life').value;let n=0;document.querySelectorAll('.ev').forEach(d=>{d.hidden=!!(l&&d.dataset.life!==l)||!d.textContent.toLowerCase().includes(q);if(!d.hidden)n++});document.querySelector('#count').textContent=n+'개 기록'};document.querySelector('#search').oninput=filter;document.querySelector('#life').onchange=filter;filter();document.querySelectorAll('.download').forEach(b=>b.onclick=async()=>{const raw=Uint8Array.from(atob(b.dataset.gzip),c=>c.charCodeAt(0));let blob;try{blob=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).blob()}catch(e){blob=new Blob([raw]);b.dataset.name+='.gz'}const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=b.dataset.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});</script></html>''')
(O/'report.html').write_text('\n'.join(line.rstrip() for line in ''.join(s).splitlines()));print(json.dumps({'questions':q,'results':rs,'overflow':len(over),'broken':len(broken),'bytes':(O/'report.html').stat().st_size,'sha':manifest['current_sha256']}))
