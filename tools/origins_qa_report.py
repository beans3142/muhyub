"""Build an offline evidence report; refuses incomplete or mixed-source final UI cohorts."""
from pathlib import Path
import json,gzip,base64,hashlib,html,subprocess,zipfile,io,re,struct
from functools import lru_cache
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
O=ROOT/'artifacts/qa-origins'
BASE='18354469b30a5da0ea7ba35f447e61ee5dd0541e'
SOURCE='53aa2c8ea4ce59e649ca4c94edf3b17816a5ce94'
starts=['jeong','sa','ma','il','shaolin','namgung','tang','nokrim','river','bingung','guan','il_s']
names=['화산 산하','흑수방 부두','천산 교도','낙양 장터','소림 산하','남궁세가','사천당가','녹림 산채','장강 수로채','북해빙궁','금의위 군호','소주 장터']
def read(p):return json.loads(p.read_text())
def esc(s):return html.escape(str(s))
def b64(b):return base64.b64encode(b).decode()
def sh(b):return hashlib.sha256(b).hexdigest()
@lru_cache(None)
def source_bytes(p,rev=SOURCE):return subprocess.check_output(['git','show',rev+':'+p],cwd=ROOT)
engine=read(O/'engine-after/summary.json');prior=read(O/'engine-before/summary.json');current=read(O/'checks/source-manifest-final.json');merged=read(O/'engine-merged/summary.json');cohorts={r['start']:r for r in read(O/'ui-source-cohorts.json')};assert all(r['matched']for r in cohorts.values())
for p,h in engine['hashes'].items():assert h==sh(source_bytes(p)),p
for p,h in merged['hashes'].items():assert h==sh(source_bytes(p,current['source'])),p
lives=[];issues=[]
for idx,st in enumerate(starts):
 p=O/f'after-live/play-life-{st}.json';d=read(p);assert d['done'],st
 assert d['seed']==91001+idx*101 and d['width']==(390 if idx%2==0 else 1440)
 for url,h in d['sources'].items():
  rel=url.split('/muhyub/',1)[-1].split('?',1)[0];rel='v2/index.html' if rel=='v2/' else rel
  assert h==sh(source_bytes(rel,cohorts[st]['source'])),(st,rel,'mixed deployment')
 errs=d.get('errors',[]);assert not errs,(st,errs)
 rows=d['rows'];v=[r.get('visual',{})for r in rows]
 overflow=[r['serial']for r in rows if r.get('visual',{}).get('overflow')]
 broken=[r['serial']for r in rows if any(not x.get('loaded')and not x.get('pending')for x in r.get('visual',{}).get('images',[]))]
 if overflow or broken:issues.append({'start':st,'overflow':overflow,'broken':broken})
 lives.append({'start':st,'name':names[idx],'ui':d,'engine':json.loads(gzip.decompress((O/f'engine-after/{st}.json.gz').read_bytes()))})
assert len(lives)==12
assert not issues or issues==[{'start':'nokrim','overflow':[429],'broken':[]}],issues
clash=read(O/'clash-after/fixtures.json');assert all(not r['overflow']and r['rootTransform']=='none'for r in clash['rows']);assert all(r['htmlSha256']==sh(source_bytes('v2/index.html',current['source']))for r in clash['rows'])
uiq=sum(sum(r['type']=='ask'for r in l['ui']['rows'])for l in lives)
uir=sum(sum(r['type']=='result'for r in l['ui']['rows'])for l in lives)
beforefiles=read(O/'before/baseline-scope.json')['completeFiles']
checks={p.name:p.read_text()for p in (O/'checks').glob('*final.txt')}
smoke=[]
for st in starts:
 d=read(O/f'current-smoke/play-life-{st}.json');assert d['smoke']and not d['errors']
 for u,h in d['sources'].items():
  rel=u.split('/muhyub/',1)[-1].split('?',1)[0];rel='v2/index.html'if rel=='v2/'else rel
  assert h==sh(source_bytes(rel,current.get('smokeSource',current['source']))),(st,rel,'smoke source')
 smoke.append(d)
assert '51 editorial scenarios passed' in checks['editorial-final.txt']
assert '32 scenarios passed' in checks['continuity-final.txt']
assert '22 checks passed' in checks['depth-final.txt']
assert '실패' not in checks['v2-gate-final.txt']
speech=json.loads(checks['speech-final.txt']);assert speech['mismatchPct']<=5
meta={'baseline':BASE,'uiPrimarySource':SOURCE,'method':'실제 배포 UI 선택 실행기, 대기·전환 축소, 화면 전투 수동 조작 제외. 강제 생존·경지·연령 변경 없음.','currentSmokeLives':len(smoke),'uiLives':12,'uiSources':cohorts,'mergedEngineQuestions':sum(r['questions']for r in merged['rows']),'uiQuestions':uiq,'uiResults':uir,'engineBeforeQuestions':sum(r['questions']for r in prior['rows']),'engineAfterQuestions':sum(r['questions']for r in engine['rows']),'visualFindings':issues,'visualFindingsResolution':'녹림 serial 429의 충격 연출 루트 이동을 재현하여 그림 영역으로 제한. 최종 고정 UI 2개 크기에서 문서 넘침 없음.','uiAndEngineRuntimeSha256':engine['hashes'],'currentSource':current['source'],'currentRuntimeSha256':current['hashes']}
(O/'final-manifest.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
# Embed all raw evidence required to reproduce the conclusions, excluding unrelated attachments.
zbuf=io.BytesIO()
with zipfile.ZipFile(zbuf,'w',zipfile.ZIP_DEFLATED)as z:
 files=[O/'clash-before/fixtures.json',O/'clash-after/fixtures.json',O/'ui-source-cohorts.json',O/'engine-merged/summary.json',O/'final-manifest.json',O/'scenarios.json',O/'pledge-scenarios.json',O/'pledge-before/fixtures.json',O/'pledge-after/fixtures.json',O/'before/baseline-scope.json',O/'before/fixtures.json',O/'before-bully/fixtures.json',O/'after/fixtures.json',ROOT/'artifacts/qa-editorial/before.json',ROOT/'artifacts/qa-editorial/after.json',ROOT/'artifacts/qa-editorial/before-remote-master.json',ROOT/'artifacts/qa-editorial/before-child-recreated.json',ROOT/'artifacts/qa-editorial/after-child-corrected.json']
 files += list((O/'checks').glob('*final.txt'))
 files += [O/f'after-live/play-life-{s}.json'for s in starts]
 files += list((O/'after-live/play').glob('*.jpg'))
 files += [O/'checks/source-manifest-final.json']
 files += [O/f'current-smoke/play-life-{s}.json'for s in starts]
 files += list((O/'current-smoke/play').glob('*.jpg'))
 files += [O/f'engine-merged/{s}.json.gz'for s in starts]
 files += [O/'before'/s for s in beforefiles]
 for phase in ['before','after']:
  files += [O/f'engine-{phase}/summary.json']+[O/f'engine-{phase}/{s}.json.gz'for s in starts]
 files += [ROOT/'docs/qa/reviews/qa-origins-editorial.md']
 for p in files:
  if p.exists():z.write(p,str(p.relative_to(ROOT)))
rawzip=b64(zbuf.getvalue())
parts=[];pairedImages=set()
def add(s):parts.append(s)
add('''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>V2 모든 출신 QA · 인물과 이야기 전후 비교</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#111918;color:#e8e8df;font:16px/1.75 system-ui,sans-serif}main{max-width:1200px;margin:auto;padding:30px 20px}h1{font-size:clamp(25px,4vw,43px);line-height:1.3}h2{margin-top:52px;border-top:1px solid #3d5350;padding-top:24px}h3{margin:25px 0 10px;color:#cde6ce}p{max-width:90ch}small,.muted{color:#b8c9c1}a{color:#a9e5ca;overflow-wrap:anywhere}code{overflow-wrap:anywhere;white-space:normal}strong{color:#ecddad}.pill{display:inline-block;background:#283c35;padding:5px 12px;margin:4px;border-radius:8px}.warn{border-left:4px solid #dab57a;padding:14px;background:#302b22}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:left;border-bottom:1px solid #354641;padding:10px;vertical-align:top}.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}.pair img{width:100%;height:auto;display:block;border:1px solid #425d51}.pair figure{margin:0}.mobile img{max-width:390px;margin:auto}.card{background:#1b2925;border:1px solid #3d5350;padding:18px;margin:12px 0;border-radius:8px}details{margin:12px 0}summary{cursor:pointer;color:#b8e2c6}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.7 system-ui}.event{border-top:1px solid #40594c;padding:15px 0}.event p{white-space:pre-wrap}.choice{color:#f5d8a0}select,input,button{max-width:100%;font:inherit;color:inherit;background:#253c33;padding:9px;border:1px solid #52745f;border-radius:5px;margin:4px}#record{max-height:1000px;overflow:auto;padding:12px}figcaption{margin-bottom:8px;color:#c3cfc6}.bar{position:sticky;top:0;background:#111918ed;padding:10px 0;z-index:1}@media(max-width:650px){main{padding:18px 12px}.pair{grid-template-columns:1fr;gap:12px}table{min-width:690px}.card{padding:12px}h2{font-size:22px}}
</style><main><p class="muted">2026-12-13 · 실제 배포 주소 기반 · 이미지 생성 없음</p><h1>V2 모든 출신 QA<br>인물의 나이, 관계, 이야기의 인과</h1>''')
add(f'<p>당가를 포함한 <strong>12개 출신을 각각 실제 UI에서 끝까지 진행</strong>했습니다(출신별 실제 실행 소스는 아래 표에 기록). 주인공과 상대의 나이 혼동, 성장 후 남은 아동 초상, 멀리 있는 스승·벗의 현장 등장, 선택과 결과의 불일치, 상담의 즉시 해결 및 말투 문제를 수정했습니다.</p><div><span class="pill">UI 12생 · 질문 {uiq:,}회</span><span class="pill">결과 화면 {uir:,}회</span><span class="pill">편집 51건 · 약조 8건</span><span class="pill">연속성 32건 · 심화 22건</span></div>')
add('<p class="warn">완주는 각 표본의 죽음·종료까지 진행했다는 뜻입니다. 가능한 모든 선택 조합, 모든 원문 대사의 문장별 교정, 전체 성장 밸런스가 검증됐다는 뜻은 아닙니다. 사건 순서 요약과 문제 장면 원문을 함께 검토했으며, 실제 화면 조작·고정 상태 화면·엔진 검사를 아래에서 구분했습니다.</p>')
add('<p><a href="https://beans3142.github.io/muhyub/v2/">배포 게임</a> · <a href="#evidence">원시 증거 받기</a> · <a href="#lives">12생 표</a> · <a href="#records">사건 기록 열기</a> · <a href="#limits">검증 범위</a></p>')
add('<h2>수정한 내용과 주인공에게 보이는 변화</h2><div class="scroll"><table><tr><th>영역</th><th>수정 전</th><th>수정 후 / 확인</th></tr>')
fixes=[
('인물 나이·초상','8세 플레이어에게 나이 미상 성인이 15세로 추정됨. 비무 보정이 상대의 실제 나이·경지를 변경함. 이름 조각에 아동 초상이 남음.','일반 성인·명시적 아이·또래·연애 후보를 구분. 상대 능력은 대련 때문에 바꾸지 않음. 현재 인연을 다시 찾아 성장 단계 갱신. 기존 정상 아동 초상도 대조군으로 확인.'),
('세계 수장','초기 연도가 설정되기 전에 생존 판정해 문서상 수장 대신 임의 인물이 생성됨.','초기 연도를 먼저 설정하고 실제 재임 수장과 만남. 기존 저장의 잘못된 현재 수장도 보정. 과거 로그를 새 목격처럼 다시 쓰지 않음.'),
('사제와 원거리 인연','이전 사문의 먼 스승이 현재 연무장의 교두로 등장. 먼 벗이 현지의 다친 동료로 재사용됨.','현장 수련·술자리에는 접촉 가능한 인물만 배치. 서신·명시적인 방문은 허용. 먼 스승의 편지와 실제 손수 가르침을 구분.'),
('대련과 실전','‘사형과의 대련’은 ‘비무’ 제목이 없어 생사결로 처리. 동료 난입·살벌한 역전 연출 가능.','대련·겨루기·교류전도 수련 판정. 난입과 생사결 효과 차단. 역전 문구도 수련 맥락에 맞춤.'),
('상담과 영향','고민을 한 번 듣고 해결. 먼 사람과 곁에 있었다고 기록. 돈을 낸 뒤 도움 실패로 말함.','고민 공개→듣기·실천 계획→다음 해 후속 확인. 실제 지원·수련 변화와 관계 기억을 남김. 서신은 답신으로 표시. 돈이 지불됐다면 실제 지원으로 처리.'),
('주요 인물의 대사','갈등에도 고맙다는 답이 우선하거나 인물의 숨은 동기를 인연 탭이 단정. 여러 화자의 말을 한 사람 말투로 변경.','이름별 성격 응답과 아동·거리·친밀·갈등을 구분. 주요 인물의 저자 대사는 보존. 실제 들은 고민과 목격한 사실만 공개. 같은 응답도 변형.'),
('고백의 내용','살생하지 않았어도 살인 후 불면을 고백. 불면 호소에 “알면 재미없다”는 답.','확인된 살생·부상 경험으로 고민 후보를 구성. 불면에는 잠 못 이루는 밤을 함께 버티겠다는 내용으로 응답.'),
('특성 선택의 인과','‘혼나지도’를 ‘지도’로 오독해 부엌 도둑 사건에 지도 필사 결과. 선택하지 않은 다른 방법에서 물건을 빌려 옴.','실제 지도·그림의 명사 경계를 확인. 사건 본문에서만 특성 맥락을 찾음. 은신 등 대체 방법도 원래 사건의 결과를 이어받음.'),
('역할과 권한','마교의 어린 말단이 청부 살인 분쟁을 토지 판결로 바꾸고 미래 공납까지 단정.','실제 농지·소작 분쟁과 나이·직위·실력을 확인. 중재는 폭력 제지·장부 확보·상부 보고로 이어짐. 아직 일어나지 않은 공납은 확정하지 않음.'),
('지역·가족·생사','북해에 모내기·참외 서리. 부재·사망 가족의 집안 장면. 건강한 대문파의 임의 해산.','북해에는 얼음 낚시·겨울 저장 이벤트. 생존 가족과 실제 거처를 확인. 해산은 실제 쇠락 상태에서만 등장.'),
('부상·혼례·채무','다리를 다쳤는데 얼굴·팔의 부상. 혼약 장면에서 혼례를 미리 서술. 빚을 대신 갚자 미래 상환까지 완료.','부상 피해자·부위·외상/병을 구분. 혼약은 혼약서까지만. 상환 약속은 약속으로 남기고 실제 후속 사건에서 갚음.'),
('소속과 전쟁 명령','소속원이 용병 일을 끝내면 낭인으로 바뀌어 수로채의 전쟁 명령을 받지 못함.','소속이 없는 경우에만 낭인 상태 부여. 재현 게이트 G4b 0/1에서 1/1로 정상화. 이 한 표본을 모든 전쟁 분기의 검증으로 확대하지 않음.'),
]
for a,b,c in fixes:add(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>')
add('</table></div><h2>같은 조건의 실제 화면 비교</h2><p>아래는 자연 플레이 도중 우연히 같은 장면이 나온 비교가 아니라, 같은 상태·장면·1440×960 또는 390×960을 넣어 실제 브라우저로 캡처한 검사입니다. 첫 기준은 <code>1835446</code>, 원거리 스승은 후속 수정 직전 <code>35b8d42</code>, 골목대장은 <code>734528a</code>, 약조 장면은 <code>53aa2c8</code> 배포본을 사용했습니다.</p>')
def pair(title,pre,post,desc,mobile=False):
 assert pre.exists()and post.exists(),(pre,post)
 for p in [pre,post]:
  dims=struct.unpack('>II',p.read_bytes()[16:24]);assert dims==(int(p.stem.rsplit('-',1)[-1]),960),(p,dims)
 add(f'<details {"open"if title.startswith("어린 주인공")and"390px"in title else""}><summary>{esc(title)}</summary><p>{esc(desc)}</p><div class="pair {"mobile"if mobile else ""}">')
 for label,p in [('수정 전',pre),('수정 후',post)]:
  pairedImages.add(p);buf=io.BytesIO();Image.open(p).save(buf,format='WEBP',quality=88,method=4)
  add(f'<figure><figcaption>{label} · {esc(p.name)}</figcaption><img loading="lazy" alt="{esc(title+" "+label)}" src="data:image/webp;base64,{b64(buf.getvalue())}"></figure>')
 add('</div></details>')
for scene,title,desc in [('unknown-adult','어린 주인공과 일반 성인','주인공은 8세. 상대는 나이가 정해지지 않은 길을 지키는 성인 무사. 주인공 나이에서 상대를 추정하지 않는다.'),('aged-fragment','성장한 인물의 이름 조각','이전에 8세였던 인물을 현재 30세 인연으로 등록한 뒤, 오래된 이름 조각으로 표시. 현재 나이의 초상을 다시 찾는다.'),('voice-conflict','주요 인물과 갈등 중 응답','동일한 주요 인물과 갈등 상태를 고정. 친밀 상태의 감사 응답이 갈등을 덮지 않는다.')]:
 for w in [390,1440]:pair(f'{title} · {w}px',O/f'before/fixture-{scene}-{w}.png',O/f'after/fixture-{scene}-{w}.png',desc,w==390)
for w in [390,1440]:pair(f'첫 싸움의 골목대장 · {w}px',O/f'before-bully/fixture-bully-{w}.png',O/f'after/fixture-bully-{w}.png','주인공 8세, 역할은 동네 골목대장. 후속 수정 전 실제 배포본 734528a의 성인 생성과 최종 아동 생성을 비교.',w==390)
for scene,title,desc in [('elder','형편이 넉넉한 원로의 고민','재산·역할과 어긋난 생계비 걱정을 무작위로 붙이지 않는다.'),('child-medicine','아이의 영약 도움','어른 약사가 운기를 맡고 아이는 문밖 심부름을 돕는다. 거절했다고 관계를 벌하지 않는다.'),('remote-master','멀리 있는 옛 스승과 현장 수련','주인공 12세·1502년·현재 소속 말단. 옛사부는 화산에 있어 현장에 올 수 없다. 수정 전 기준은 이 장면에 한해 35b8d42.')]:
 for w in [390,1440]:pair(f'{title} · {w}px',ROOT/f'artifacts/qa-editorial/{"before-remote-master"if scene=="remote-master"else"before-child-recreated"if scene=="child-medicine"else"before"}-{scene}-{w}.png',ROOT/f'artifacts/qa-editorial/{"after-child-corrected"if scene=="child-medicine"else"after"}-{scene}-{w}.png',desc+(' 수정 전은 역할·달 조건을 바로잡은 기준 커밋의 사후 재현이며 당시 실제 캡처가 아니다.'if scene=='child-medicine'else''),w==390)
add('<h3>장면 원문의 변화</h3><p>장면이 여러 페이지로 나뉘는 경우 캡처에는 일부 문장만 보입니다. 아래는 캡처 실행 때 함께 저장한 전체 본문입니다.</p>')
for scene in ['elder','child-medicine','remote-master']:
 prefile=ROOT/f'artifacts/qa-editorial/{"before-remote-master"if scene=="remote-master"else"before-child-recreated"if scene=="child-medicine"else"before"}.json'
 pre=next(r for r in read(prefile)['rows']if r['scene']==scene and r['width']==390)
 post=next(r for r in read(ROOT/f'artifacts/qa-editorial/{"after-child-corrected"if scene=="child-medicine"else"after"}.json')['rows']if r['scene']==scene and r['width']==390)
 add(f'<details><summary>{esc(scene)} · 캡처 원문</summary><div class="pair"><div><b>수정 전</b><p>{esc(pre["text"])}</p></div><div><b>수정 후</b><p>{esc(post["text"])}</p></div></div></details>')
add('<h3>후속 보완: 무림맹의 요구와 실제 약조</h3>')
add(f'<p>장기 엔진 기록에서 발견한 별도 문제를 <code>{esc(current["source"])}</code>에서 보완했습니다. UI 완주는 53aa2c8 10생·7476c47 2생이며, 공통 인물·이야기 캡처는 53aa2c8을 사용했습니다. 아동 영약 도움의 보정된 수정 후 캡처는 0e88f24입니다. 병행된 main 변경을 합친 최종 통합본은 화면 없는 엔진 12생과 별도 회귀 검사로 추가 확인했습니다.  이 후속 수정은 8개 단위 시나리오와 배포본 고정 상태 화면 6장으로 추가 확인했습니다. 마지막 시각 수정은 그림의 충격 연출 범위만 바꿨고, 엔진 파일 해시는 61bc528과 같습니다. 이 수정은 별도 PC·모바일 고정 장면으로 검사했으며, 최종본으로 12생 UI 전체를 다시 완주한 것으로 합산하지 않습니다.</p>')
add('<p>수락은 세 해의 확장 유예로 본문·선택지·효과를 맞추고 답서를 남깁니다. 새 땅을 거두면 플레이어가 약조를 깰 수 있지만, 유예 종료·맹의 평판 하락·견제가 실제로 적용됩니다. 기존 영토의 수입만 변한 경우와 기간이 끝난 경우는 위반으로 취급하지 않습니다. 협상 실패도 사신을 보내지 않았다고 서술하지 않습니다.</p>')
for w in [390,1440]:pair(f'무림맹 요구를 수락한 결과 · {w}px',O/f'pledge-before/choice-0-{w}.png',O/f'pledge-after/choice-0-{w}.png','주인공 35세·1525년·산채 100명·영토 두 곳. 같은 기존 압박 실행기를 고정 상태에서 노출해 수락 선택을 실행한 UI 검사.',w==390)
add('<h3>비무 충격 연출과 문서 가로 넘침</h3><p>녹림 완주 serial 429에서 가로 넘침 1건을 관측했습니다. 현재 동일 문구의 고정 장면에서 충격 연출 150ms를 정지해 원인을 재현했습니다. 수정 전에는 화면 전체가 3.75px 이동해 PC 문서 폭이 1440→1444px이 됐습니다. 그림만 장면 안에서 흔들도록 바꿔 선택지·기록 영역은 고정했습니다. 모바일은 원래 가로 넘침은 없었지만 UI 전체 이동도 함께 제거했습니다.</p>')
for w in [1440,390]:pair(f'비무 충격 연출 중 문서 폭 · {w}px',O/f'clash-before/clash-{w}.png',O/f'clash-after/clash-{w}.png','같은 결과 문구·연도·주인공 조건, 같은 150ms 프레임. 수정 전 61bc528, 수정 후 최종 배포본의 고정 상태 UI.',w==390)
add('<p>성인 65세·아동 8세·단목휘의 실제 아동 단계는 정상 대조군입니다. 정상 장면을 이번에 고친 문제로 표현하지 않습니다. 전체 고정 조건과 소스 해시는 원시 증거에 포함했습니다. 영약 도움의 초기 검사 준비 과정에서 아동에게 원로 역할이 남고 머리말의 달이 맞지 않는 오류가 있어 역할·달을 바로잡았습니다. 이 장면의 수정 전 두 화면은 기준 커밋의 사후 재현으로 구분했습니다.</p>')
add('<h2 id="lives">12개 출신의 실제 UI 완주</h2><p>시드는 시작 목록 순서대로 <code>91001 + 인덱스 × 101</code>, 방침은 <code>인덱스 % 5</code>입니다. 짝수 인덱스는 390×960, 홀수는 1440×960입니다. 매 선택은 UI와 같은 <code>choose</code> 실행기를 호출했습니다. 단순 엔진 실행과 구분되지만, 사람이 마우스로 모든 버튼을 누른 플레이는 아닙니다.</p><div class="scroll"><table><tr><th>출신</th><th>시드 / 방침</th><th>화면 / 실행 소스</th><th>UI 질문 / 결과</th><th>종료 나이</th><th>종료</th></tr>')
for idx,l in enumerate(lives):
 d=l['ui'];r=d['rows'];add(f'<tr><td>{esc(l["name"])}</td><td>{d["seed"]} / {idx%5}</td><td>{d["width"]}×960<br><code>{cohorts[l["start"]]["source"][:7]}</code></td><td>{sum(x["type"]=="ask"for x in r)} / {sum(x["type"]=="result"for x in r)}</td><td>{d["end"]["age"]}세</td><td>{esc(d["end"].get("cause"))}</td></tr>')
add('</table></div><p>입문 실패·거절·이동·탈주·조기 사망도 선택의 결과로 유지했습니다. 예를 들어 북해의 첫 입문 실패 뒤에는 실제 재응시 선택이 있었으므로, 이를 강제 입문 오류로 취급하지 않았습니다. 같은 시드라도 수정에 따른 난수 소비가 달라져 전체 삶의 사건은 일대일로 대응하지 않습니다.</p>')
add('<h3>자연 UI 플레이의 실제 화면 표본</h3><p>다음은 고정 상태 화면과 별개로, 출신을 선택해 끝까지 진행하면서 저장한 화면입니다. 각 생의 처음 화면과 확보한 뒤쪽 화면을 표시했습니다. 모든 질문의 캡처는 아니며, 파일명과 질문 번호는 원시 기록에서 연결할 수 있습니다.</p>')
for l in lives:
 rows=[r for r in l['ui']['rows']if r.get('file')];chosen=[rows[0],rows[-1]]if len(rows)>1 else rows
 add(f'<details><summary>{esc(l["name"])} · 자연 플레이 화면</summary><div class="pair">')
 for r in chosen:
  p=O/'after-live'/r['file'];assert p.exists(),p
  add(f'<figure><figcaption>{r["serial"]} · {r["age"]}세 · {esc(r["title"])}</figcaption><img loading="lazy" alt="{esc(l["name"]+" "+r["title"])}" src="data:image/jpeg;base64,{b64(p.read_bytes())}"></figure>')
 add('</div></details>')
add('<h2>검사 결과와 방법</h2><div class="scroll"><table><tr><th>검사</th><th>표본</th><th>무엇을 확인했나</th></tr>')
for a,b,c in [
('실제 배포 UI',f'12생 (53aa2c8 10생·7476c47 2생) · 질문 {uiq:,} · 결과 {uir:,}','실제 시작 화면·각 출신·선택/결과·종료, 오류·가로 넘침·이미지 로드. 전환·텍스트 대기 축소, 전술 전투 화면 조작 제외.'),
('수정 전 배포 UI',f'{len(beforefiles)}생 완주','수정 전 캡처와 자연 플레이 표본. 중단한 partial은 완주에 넣지 않음. 현재 12생과 같은 표본 수라고 주장하지 않음. 당시 UI 원시 파일에는 개별 응답 소스 해시가 없어, 캡처 기준 메타데이터와 구분.'),
('화면 없는 엔진 전후',f'전 12생 {meta["engineBeforeQuestions"]:,}문 / 후 12생 {meta["engineAfterQuestions"]:,}문','같은 시작·시드·방침. before는 기준 커밋을 사후 실행한 재현. 실제 과거 UI 캡처와 구분.'),
('고정 조건 실제 화면','인물 16장 + 이야기 10장 (수정 후)','PC/모바일의 같은 장면 비교. 기존 첫 기준 인물 화면 12장·이야기 8장, 원거리 스승은 후속 기준에서 추가 확보.'),
('문제 재현 시나리오','51건 통과','실제 발견한 나이·접촉·선택 결과·숨은 정보·권한·생사 조건. 자연 완주 표본과 별개.'),
('통합본 배포 UI 시작 흐름 (61bc528)','12개 출신 시작 흐름 · 각 6~7개 화면','완주가 아닌 시작 흐름 스모크. 실제 현재 배포 소스 해시·이미지 로드·가로 넘침·오류를 확인.'),
('통합본 엔진 (61bc528)',f'12생 · {sum(r["questions"]for r in merged["rows"]):,}문','main의 새 연계 사건·초상 갱신과 약조 수정을 합친 소스. 화면 없는 선택 경로 실행으로 실제 UI 완주와 구분.'),
('충격 연출 검사','PC·모바일 전후 4장','61bc528의 문서 가로 넘침을 150ms 정지 프레임으로 재현. 최종 시각 수정 후 문서 폭·선택지 위치가 유지됨.'),
('후속 약조 검사','8건 + 배포 고정 화면 6장','기존 완주와 별개의 후속 수정. 수락·협상 성공/실패·거절·실제 확장·기존 영토·기간 만료를 확인.'),
('연속성·심화','32건 / 22건 통과','가족·관계·이전 선택·수련 영향·전투 학습 등 단위 계약. 전체 이야기 완성도 점수로 사용하지 않음.'),
('말씨 진단',f'V2 30생 · 판정 {speech["judged"]:,}개 · 어긋남 후보 {speech["mismatchPct"]}%','V2 수동 선택 경로 30생의 말끝·관계 추정. 문맥상 정상인 후보도 포함된다. 예: “몇이 덤비는 거요?”의 답 “다.”는 정상이라 유지. 모든 대사의 문학적 말투가 완벽하다는 뜻이 아님.'),
('V2 기존 게이트','12생 통과','시대·생몰·수장·사건 순서·명령·반복·끼어들기 검사. G4b 대상은 2생으로 작아 일반화에 제한.'),
('재사용 자료','과거 당가 5생','참고용이며 이번 다른 출신의 신규 UI 완주로 합산하지 않음.'),
]:add(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>')
add('</table></div>')
if issues:add('<p>UI 완주에서 가로 넘침 1건(녹림 serial 429)을 관측했습니다. 충격 연출의 화면 전체 이동을 재현하고 수정했습니다. 같은 고정 장면의 PC·모바일 재검사에서 문서 가로 넘침과 UI 전체 이동은 0건입니다. 최초 관측값은 원시 기록에 그대로 보존했습니다.</p>')
else:add('<p>최종 UI 표본에서 수집된 페이지 오류·문서 가로 넘침·로드 완료 후 깨진 이미지 후보는 0건입니다. 로딩 중 이미지는 깨진 이미지로 세지 않았으며, 모든 이미지의 픽셀을 사람이 일일이 판독한 검사는 아닙니다.</p>')
add('<h2 id="records">사건별 원문과 선택 결과</h2><p>UI 질문·결과를 순서대로 열 수 있습니다. 별도 엔진 기록은 화면 없이 같은 조건을 실행한 것입니다. 검색은 본문·선택지·결과를 대상으로 하며, 관련 사건을 펼쳐 원문을 확인할 수 있습니다.</p><div class="bar"><select id="life">')
for i,l in enumerate(lives):add(f'<option value="{i}">{esc(l["name"])}</option>')
add('</select><select id="mode"><option value="ui">실제 배포 UI</option><option value="engine">화면 없는 엔진</option></select><input id="query" placeholder="사부, 당소미, 상처…" aria-label="사건 검색"><button id="search">찾기</button><span id="count"></span></div><div id="record">기록을 준비합니다.</div>')
for i,l in enumerate(lives):
 payload={'ui':l['ui']['rows'],'engine':l['engine']['events']}
 add(f'<script type="application/octet-stream" id="data-{i}">{b64(gzip.compress(json.dumps(payload,ensure_ascii=False).encode()))}</script>')
add('<h2 id="evidence">기준 소스와 원시 증거</h2>')
with zipfile.ZipFile(O/'original-screenshots.zip','w',zipfile.ZIP_DEFLATED)as z:
 for p in sorted(pairedImages):z.write(p,str(p.relative_to(ROOT)))
add(f'<p>전후 화면은 실제 캡처를 보기용 WebP로 압축했습니다. 내용·배치는 바꾸지 않았습니다. <a href="original-screenshots.zip" download>보고서에 실은 원본 PNG {len(pairedImages)}장 ZIP</a> · SHA-256 <code>{sh((O/"original-screenshots.zip").read_bytes())}</code>. 이 HTML 자체는 미리보기와 대화·검사 원시 자료를 내장해 외부 서비스 없이 열도록 만들었습니다.</p>')
add(f'<p>최초 기준: <code>{BASE}</code><br>1차 인물·맥락 수정: <code>35b8d426417e9b6b8ca1f27720861b3d064a7de5</code><br>대련·접촉·선택 후속 수정: <code>0c2c241a1e66e1b2bdee7bd8081fff17f3d61d80</code><br>UI 기본 코호트 소스(10생): <code>{SOURCE}</code></p>')
add('<p>후반 UI 코호트(관부·소주 2생): <code>7476c47</code>. 실행 중 main 배포가 갱신되었으며, 각 생 안에서 받은 소스는 해당 커밋과 모두 일치했습니다. 서로 다른 커밋의 실행을 동일 소스 표본으로 표시하지 않습니다.</p>')
add(f'<p>후속 약조 수정과 최종 통합 런타임 기준: <code>{esc(current["source"])}</code></p>')
add(f'<p><a download="v2-origins-evidence.zip" href="data:application/zip;base64,{rawzip}">원시 기록·소스 해시·검사 출력 ZIP 내려받기</a> (이 HTML에 포함, 외부 서비스 불필요)</p><details><summary>12생 UI·엔진 런타임 SHA-256</summary><pre>{esc(json.dumps(meta["uiAndEngineRuntimeSha256"],ensure_ascii=False,indent=2))}</pre></details>')
add(f'<details><summary>후속 수정 포함 최종 런타임 SHA-256</summary><pre>{esc(json.dumps(current,ensure_ascii=False,indent=2))}</pre></details>')
for k,v in checks.items():add(f'<details><summary>{esc(k)}</summary><pre>{esc(v)}</pre></details>')
add('''<h2 id="limits">검증 범위와 한계</h2><ul><li>보고서는 외부 리소스 연결을 차단한 로컬 HTTP에서 PC·모바일 표시와 검색·다운로드를 검사했습니다. Cloud Chrome 관리 정책이 file:// 열기를 차단해 파일 더블클릭 방식은 직접 검증하지 못했습니다. 본문·이미지·대화 원시는 HTML에 내장돼 있습니다.</li><li>12개 출신의 대표 시드·방침을 완주했습니다. 모든 가능한 인물·나이·특성·선택 조합을 소진한 검사는 아닙니다.</li><li>주인공의 사건 순서 요약, 선택과 결과, 주요 인물 접점, 문제 장면 원문을 검토했습니다. 모든 원문을 문장 단위로 교열했다거나 모든 반복을 제거했다고 주장하지 않습니다.</li><li>1:1 전술 전투 화면에서 매 수를 사람이 조작한 QA는 이번 자연 UI 완주에 포함하지 않았습니다. 대련 판정·연속성은 별도 시나리오와 엔진 경로에서 확인했습니다.</li><li>이미지는 기존 자산만 사용했습니다. 화면의 나이·성별·소속 연결과 고정 장면을 확인했으며, 기존 그림 자체의 미술 품질을 새로 개선한 작업은 아닙니다.</li><li>PC와 모바일을 출신별로 나눠 자연 플레이했고, 전후 핵심 장면은 양쪽 크기를 모두 캡처했습니다. 모든 사건을 두 크기에서 각각 플레이한 것은 아닙니다.</li><li>검사 통과와 자동 진단의 낮은 오류율을 이야기 전체·성장 밸런스·사용감의 완전 검증으로 해석하지 않습니다. 새 선택 조합에서의 발견은 이 증거와 같은 방식으로 재현하고 수정할 수 있습니다. 새 약조 규칙은 새로 수락한 약조부터 적용하며, 과거 저장의 약속을 추측해 소급 생성하지 않습니다.</li></ul>
</main><script>
const cache=new Map(), $=id=>document.getElementById(id), escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function data(i){if(cache.has(i))return cache.get(i);let b=Uint8Array.from(atob($('data-'+i).textContent),c=>c.charCodeAt(0));let text=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();let d=JSON.parse(text);cache.set(i,d);return d;}
const opt=x=>Array.isArray(x)?x[0]:typeof x==='object'?x.t:x;
let renderId=0;
async function render(){const turn=++renderId,i=+$('life').value,mode=$('mode').value,q=$('query').value.trim().toLowerCase(),d=await data(i);if(turn!==renderId)return;const all=d[mode];const rows=all.filter(r=>!q||JSON.stringify(r).toLowerCase().includes(q));$('count').textContent=rows.length+' / '+all.length+'건';$('record').innerHTML=rows.slice(0,250).map(r=>{const opts=r.options||[],pick=r.choice??r.pick;return `<details class="event"><summary>${escape(r.serial??r.i)} · ${escape(r.age)}세 · ${escape(r.title)} ${r.type==='result'?'(결과)':''}</summary>${r.person?`<p class="muted">표시 검사 · ${escape(r.person.name)} · 인물 나이 ${escape(r.person.age??'미정')} · 초상 기준 나이 ${escape(r.person.portraitAge??'—')}</p>`:''}${r.protagonist?`<p class="muted">검사 상태 · 소속 ${escape(r.member||'없음')} · 장소 ${escape(r.place)} · 내부 경지 ${escape(r.protagonist.realm)} · 부상 ${escape(r.protagonist.hurt)} · 재산 ${escape(r.protagonist.wealth)}</p>`:''}<p>${escape(r.text)}</p>${opts.length?`<p class="choice">${opts.map((o,j)=>`${j===pick?'▶':'·'} ${escape(opt(o))}`).join('<br>')}</p>`:''}${r.result?`<p>${escape(r.result.join('\\n'))}</p>`:''}</details>`}).join('')+(rows.length>250?'<p>화면에는 처음 250건을 표시했습니다. 검색으로 범위를 좁히거나 원시 ZIP에서 전체를 확인하세요.</p>':'');$('record').dataset.life=String(i);$('record').dataset.mode=mode;}
$('search').onclick=render;$('life').onchange=render;$('mode').onchange=render;$('query').onkeydown=e=>{if(e.key==='Enter')render()};render().catch(e=>$('record').textContent='기록 표시 오류: '+e.message+' — 원시 ZIP을 내려받아 확인할 수 있습니다.');
</script></html>''')
(O/'report.html').write_text(''.join(parts))
print(json.dumps(meta,ensure_ascii=False,indent=2)[:900]);print('report bytes',(O/'report.html').stat().st_size)
