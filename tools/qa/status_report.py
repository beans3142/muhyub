"""Build an offline HTML report from this run's raw evidence, without altering images."""
from pathlib import Path
import json,base64,html,datetime
O=Path(__file__).resolve().parent.parent.parent/'artifacts/qa-status'
def read(p):return json.loads((O/p).read_text())
def esc(s):return html.escape(str(s))
def img(p):return 'data:image/png;base64,'+base64.b64encode((O/p).read_bytes()).decode()
def shot(p,label):return f'<figure><figcaption>{esc(label)}</figcaption><a href="{img(p)}" target="_blank"><img loading="lazy" src="{img(p)}" alt="{esc(label)}"></a></figure>'
before,after,checks=read('before.json'),read('after.json'),read('checks.json')
assert checks['source_unchanged'] and checks['source_after']['sha256']==after['sha256']
assert all(x['exit_code']==0 for x in checks['checks'])
parts=['''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>독학·속성·제압 QA 전후 보고서</title><style>
*{box-sizing:border-box}body{margin:0;background:#eee9df;color:#262a28;font:16px/1.7 system-ui,sans-serif}main{max-width:1200px;margin:auto;padding:36px 22px}h1{font-size:clamp(27px,4vw,43px);line-height:1.3}h2{margin-top:42px}p{max-width:920px}a{color:#22624a}code,pre{overflow-wrap:anywhere;white-space:pre-wrap;font-size:12px}pre{max-height:450px;overflow:auto;background:#202724;color:#e9eee6;padding:16px}.note{border-left:4px solid #ba8434;background:#fff7e7;padding:16px}.ok{border-left:4px solid #397e60;background:#e2efe7;padding:16px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:16px 0}figure{margin:0;background:#fff;padding:8px;min-width:0}img{width:100%;height:auto;display:block}figcaption{font-size:13px;margin:4px}table{width:100%;border-collapse:collapse;background:#fff;font-size:14px}td,th{padding:9px;border-bottom:1px solid #ddd;text-align:left;overflow-wrap:anywhere}.scroll{overflow:auto}details{margin:12px 0;background:#f9f7f2;padding:12px}summary{cursor:pointer;font-weight:650}.badge{display:inline-block;padding:4px 12px;background:#295d4c;color:white;border-radius:4px}nav{display:flex;flex-wrap:wrap;gap:14px}small{color:#646a63}@media(max-width:650px){main{padding:22px 12px}.pair{grid-template-columns:1fr}td,th{padding:7px}body{font-size:15px}}</style><main>
<span class="badge">구현 및 로컬 QA</span><h1>독으로 싸우고, 제압하고,<br>그 결과를 다음 달까지 잇기</h1><p>산공독·자백제 등의 이름을 늘리는 데서 멈추지 않고, 독물 재고와 연구·조제, 실제 전투 효과, 경지에 따른 저항, 처치와 회복, 포로의 생존·관계 결과를 연결했다. 화·빙·뇌·수와 목·토·금, 음양·오행, 마기·심마도 같은 상태 판정 체계에서 다룬다.</p><nav><a href="#changes">구현</a><a href="#tests">검증</a><a href="#paths">계통별 결과</a><a href="#compare">화면 전후</a><a href="#limits">한계</a><a href="#raw">원시 자료</a></nav>''']
parts.append(f'<p>기준 커밋 <code>{before["commit"]}</code><br>수정 전 소스 SHA-256 <code>{before["sha256"]}</code><br>검증한 현재 소스 SHA-256 <code>{after["sha256"]}</code><br>최종 실행 {esc(checks["started"])} ~ {esc(checks["finished"])}. 실행 전후 제품 소스 지문 동일.</p>')
parts.append('''<h2 id="changes">무엇이 달라졌나</h2><table><tr><th>영역</th><th>기존의 빈틈</th><th>현재 구현</th></tr>
<tr><td>독물</td><td>분리된 목록, 단순 중독과 결과 소실</td><td>16종 공통 목록, 개별 원인 보존, 잠복·운기/동작 발현·고주 명령, 침투 경로·면역·전용 해약</td></tr>
<tr><td>독학 성장</td><td>독공과 실제 약물 운용의 단절</td><td>수집→표본 감별→처방 연구→재료 조제→사용·도포. 월 작업·재고 제한과 5개 실습 경험, 실제 무공 숙련 반영</td></tr>
<tr><td>상태</td><td>화상·빙결·마기 등 원인별 대응 부족</td><td>기본 상태 29종+독물별 16개 ID=45개. 피해·부위 기능·속도·정확도·운기·내력 소모·감각·행동 제한</td></tr>
<tr><td>제압</td><td>피해 이외의 결말 연결 부족</td><td>경지·숙련 저항, 반복 제어 저항과 시간 상한, 약화 또는 강한 봉쇄 후 누적 제압. 포로 생존·현지 조사·해방·심문 결과</td></tr>
<tr><td>속성</td><td>무공 이름과 실제 운용 연결 부족</td><td>속성 공격의 피해와 상태, 젖음×한기/감전, 상생·상극·음양 궁합. 익힌 무공·경지·내력 조건</td></tr>
<tr><td>이후 생활</td><td>전투와 부상·수련의 별도 처리</td><td>원인별 회복일·악화, 실제 환경 지점 노출, 수련/기량/내력 효율, 사부 호법·진찰·거래 장면, 모자고 기존 사건 연결</td></tr>
<tr><td>상대·관찰</td><td>숨은 정보가 바로 드러날 우려</td><td>미감별 증상 표시, 잠복 은폐, NPC 유한 재고·처치·제압 판단, 자백은 미검증 단서와 관계 대가</td></tr>
<tr><td>조작</td><td>추가 운용의 화면 진입점 부재</td><td>5개 전투 화면 공통 검색 메뉴, 조건별 초식·독·처치·제압, 모바일 폭·Escape 닫기</td></tr></table>
<p>45개 ID는 45가지 완전히 독립된 작동 방식을 뜻하지 않는다. 독물의 원인과 해약을 보존하기 위해 기본 효과를 재사용하는 개별 상태가 포함된다. 관련 설계·자료 검토·한계는 저장소 <code>docs/design/systems/status-system.md</code>에도 기록했다.</p>
<h2 id="tests">검증 방법과 표본</h2><div class="ok">아래 최종 검사 명령은 모두 종료 코드 0. 제품 소스가 검사 도중 바뀌지 않았음을 SHA-256으로 확인했다. 전투 연결 테스트는 실제 시작 버튼과 iframe 조작을 통과했으며, 성인 상황은 고정 주입했다.</div>''')
labels={'status-tests':'단위·연결 시나리오 89개 (추가 제압 경계 검사 포함 재실행 90개)','depth':'기존 깊이 검사 22개','progression':'경지 성장 14개','realms':'초기 경지 12개','branches':'이벤트 50개 템플릿·284개 분기','startup':'시작 구성 4종','gate':'64생 자동 진행 회귀','combat-regression':'조건별 시드 400개 전투 회귀 (총합 400판이라는 뜻 아님)','paths-5':'11계통×경지 차이 0/1/2×64 = 2,112판','paths-8':'11계통×동경지×64 = 704판','browser-combat':'실제 브라우저 기본 전투 3모드 종료','interaction-run':'5개 화면×PC/모바일 10조건+시작→수집 1조건','main-connection':'실제 시작→고정 성인 장면→전투 iframe→본편 결과','captures':'6조건×PC/모바일 수정 후 12장'}
parts.append('<table><tr><th>검사</th><th>방법·표본</th><th>결과</th></tr>')
for c in checks['checks']:parts.append(f'<tr><td>{esc(c["name"])}</td><td>{esc(labels[c["name"]])}</td><td>통과 · {c["seconds"]}초</td></tr>')
parts.append('''</table><p>브라우저의 실제 버튼 조작을 했어도 조건을 주입한 검사는 자연 조우·자연 성장 플레이와 구분한다. 자동 64생은 엔진 회귀 검사이며 전편 문장 품질 검수가 아니다. 과거 다른 보고서의 통과 결과는 이번 표본에 합산하지 않았다.</p><p>검사 과정에서: 개별 독과 일반 중독의 중복, 내상 이중 반영, 전투 후 NPC 재고 재생성, 전용 해약의 대상 구분을 확인·수정했다. 전투 연결 테스트의 임의 출생 사망과 불완전한 종료 처리도 고정 장면에 맞게 정리했다. 깊은 수면 상태에서도 체력 손상을 요구하던 제압 조건은 강한 봉쇄 자체로 시도할 수 있게 보완했다.</p><h2 id="paths">해당 계통만으로 끝낼 수 있는가</h2><p>무속성 기본 공격 없이 계통 운용을 고르는 고정 정책. 마공은 마기 속성을 가진 공격 초식을 쓴다. 양쪽 신체 축 예산 합 4, 동일 경지 완숙, 시드 <code>4000+i×7919</code>, 최대 80차례. 표본당 64개 시드를 계통마다 공유한다. 재고도 실제 소모하며 무한 독물은 쓰지 않는다. 실전 최적 전략을 보장하는 정책은 아니다.</p>''')
names={'poison':'살상 독','poison-control':'제압 독','demonic':'마공','point':'점혈','fire':'화공','cold':'빙공','lightning':'뇌공','water':'수공','wood':'목','earth':'토','metal':'금'}
r5,r8=read('path-results-5.json')['rows'],read('path-results-8.json')['rows']
parts.append('<div class="scroll"><table><tr><th>계통</th><th>초절정 동경지 승/64 (포획)</th><th>생사경 동경지 승/64 (포획)</th><th>초절정→한 경지 위 승/64</th><th>두 경지 위 승/64</th></tr>')
for key,name in names.items():
 a=next(x for x in r5 if x['path']==key and x['gap']==0);b=next(x for x in r8 if x['path']==key);c=next(x for x in r5 if x['path']==key and x['gap']==1);d=next(x for x in r5 if x['path']==key and x['gap']==2)
 parts.append(f'<tr><td>{name}</td><td>{a["wins"]} ({a["captures"]})</td><td>{b["wins"]} ({b["captures"]})</td><td>{c["wins"]}</td><td>{d["wins"]}</td></tr>')
parts.append('''</table></div><p class="note">이 표는 같은 조건의 실제 판정기 결과다. 모든 계통의 승률이 같거나 높은 경지를 손쉽게 이긴다는 결론은 아니다. 생사경 고정 상태 검사는 후반에도 판정과 결말이 작동한다는 근거이며, 자연 플레이로 최종 보스·전체 엔딩을 완료했다는 근거가 아니다. 축·공격 정책의 차이와 계통별 불균형은 남아 있다.</p><h2 id="compare">수정 전·후 실제 화면</h2><p>수정 시작 전 확보한 원본 12장을 보존했다. 다만 첫 연출 250ms에 찍혀 명령·상태 차이가 충분히 드러나지 않았다. 아래 확대 비교는 기준 커밋을 별도 디렉터리에서 실행해 <b>사후 재현한 수정 전</b>과 현재 화면이다. 같은 입력·시드·화면 크기를 사용하고, 현재의 추가 명령 메뉴를 열어 비교한다. 자연 플레이가 아니며, 원본 당시의 캡처로 표현하지 않는다. 화면 이미지를 누르면 원본 해상도로 열린다.</p>''')
sceneNames={'poison':'중독과 독 사용','bleed':'왼팔 출혈과 처치','elements':'화상·빙결과 속성 운용','control':'점혈·내공 봉쇄','mixed':'미감별 독·마기·출혈','inventory':'소지품과 독학 작업'}
for width in [1440,390]:
 parts.append(f'<h3>{"PC" if width==1440 else "모바일"} · {width}×960</h3>')
 for scene,n in sceneNames.items():
  parts.append(f'<details><summary>{n}</summary><div class="pair">'+shot(f'detail-baseline-{scene}-{width}.png','수정 전 · 기준 커밋 사후 재현')+shot(f'detail-current-{scene}-{width}.png','수정 후 · 현재 메뉴/소지품')+'</div></details>')
parts.append('<details><summary>작업 시작 전 원본 12장과 같은 시점의 수정 후 12장 (초기 연출)</summary>')
for width in [1440,390]:
 for scene,n in sceneNames.items():parts.append('<div class="pair">'+shot(f'before-{scene}-{width}.png',f'실제 수정 전 원본 · {n} · {width}')+shot(f'after-{scene}-{width}.png',f'수정 후 초기 연출 · {n} · {width}')+'</div>')
parts.append('</details><h3>추가 명령을 실제로 선택한 뒤</h3><p>별도 상호작용 검사: 산공독 1회분 소비→속성 운용 내력 소비→압박 지혈로 출혈 감소→검색·Escape·가로 넘침 검사. 아래는 조작 후 메뉴 화면이다.</p>')
for mode in ['gan','ilhap','yeonui','webtoon','hancut']:
 parts.append(f'<details><summary>{mode} · PC/모바일</summary><div class="pair">'+shot(f'interaction/{mode}-1440.png',mode+' 1440')+shot(f'interaction/{mode}-390.png',mode+' 390')+'</div></details>')
parts.append('''<h2 id="limits">미검증 범위와 남은 한계</h2><ul><li>새 생에서 독학만으로 성장해 실제 최종 보스·모든 엔딩을 완료하는 장기 플레이는 미검증이다.</li><li>2,000여 개 전체 사건과 모든 등장인물·특성·관계·경지의 문장 조합을 전수 검수하거나 재작성하지 않았다. 신규 맥락 장면은 사부 호법·환자·거래 3개이며 기존 모자고 사건도 연결했다.</li><li>자백제의 진술은 진실 보장이 아니다. 정보 공개는 관찰·감별을 따르지만 모든 기존 서사의 전지적 표현을 전수 제거한 작업은 아니다.</li><li>세계 전체 날씨·물리, 모든 보스 면역 조합, 계통별 완전한 승률 균형과 장기 경제 체감은 미검증이다.</li><li>브라우저 검사는 로컬 HTTP에서 수행했다. 공개 배포 화면을 직접 플레이한 결과와 구분한다.</li><li>이번 설계는 저장소의 무협 클리셰 사전·서사 작법·전투·재능 문서를 추가 검토했다. 외부 작품 원전 전체를 새로 조사·검증했다는 뜻은 아니다.</li></ul><h2 id="raw">원시 결과·재현 자료</h2><p>아래 파일들은 HTML 안에 내장되어 외부 서비스 없이 다운로드할 수 있다. 전체 파일별 해시는 before.json / after.json / checks.json에 있다. 재현 명령은 checks.json과 저장소 tools 스크립트에 기록했다.</p>''')
for p in sorted(O.rglob('*')):
 if p.is_file() and p.suffix in ['.json','.txt']:
  rel=p.relative_to(O).as_posix();raw=p.read_bytes();mime='application/json' if p.suffix=='.json' else 'text/plain';uri=f'data:{mime};base64,'+base64.b64encode(raw).decode()
  parts.append(f'<details><summary>{esc(rel)} · <a download="{esc(p.name)}" href="{uri}">다운로드</a></summary><pre>{esc(raw.decode(errors="replace"))}</pre></details>')
parts.append('<small>이 보고서는 실제 캡처 원본과 이번 실행의 원시 자료로 생성했다. 이미지 보정·합성·생성 없음.</small></main></html>')
(O/'report.html').write_text(''.join(parts))
print('report.html',round((O/'report.html').stat().st_size/1024/1024,2),'MiB')
