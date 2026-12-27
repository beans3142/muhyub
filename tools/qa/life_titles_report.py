from pathlib import Path
import json,html,base64,hashlib,re
R=Path(__file__).resolve().parent.parent.parent;O=R/'artifacts/qa-life-titles';esc=html.escape
m=json.loads((O/'checks.json').read_text())
def md(s):
 out=[];table=False
 for line in s.splitlines():
  if line.startswith('|'):
   if re.match(r'^\|[-| :]+$',line):continue
   if not table:out.append('<div class="scroll"><table>');table=True
   out.append('<tr>'+''.join('<td>'+esc(x.strip()).replace('**','')+'</td>'for x in line.strip('|').split('|'))+'</tr>');continue
  if table:out.append('</table></div>');table=False
  if line.startswith('#'):out.append('<h2>'+esc(line.lstrip('# '))+'</h2>')
  elif line.strip():out.append('<p>'+esc(line).replace('**','')+'</p>')
 if table:out.append('</table></div>')
 return ''.join(out)
def img(p):return '<img loading="lazy" alt="'+esc(p.stem)+'" src="data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode()+'">'
upload=next((R/'.codex-attachments').rglob('두순_20세.txt'))
s=['''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>삶의 연결·단전·별호 QA</title><style>body{font:16px/1.75 system-ui;background:#111820;color:#e6edf2;margin:auto;max-width:1200px;padding:24px}h1,h2{color:#f4d6a0}a{color:#88d4ff}code,pre{overflow-wrap:anywhere;white-space:pre-wrap}table{table-layout:fixed;overflow-wrap:anywhere;border-collapse:collapse;width:100%;font-size:14px}td,th{border:1px solid #46525c;padding:10px;text-align:left;vertical-align:top}.scroll{overflow:auto}img{max-width:100%;height:auto}.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}section,details{margin:24px 0;padding:18px;background:#1b2630;border-radius:12px}summary{cursor:pointer}p{overflow-wrap:anywhere}@media(max-width:700px){body{padding:12px}.pair{grid-template-columns:1fr}td{min-width:0;padding:6px}}</style><h1>삶의 연결·단전·별호 QA</h1><p>2026-12-12 · 두순 0~20세 점검 및 현재 수정 결과</p><section><h2>판단</h2><p>선택·몸 상태·관계의 기억이 다음 사건에 충분히 이어지지 않습니다. 단전과 약기, 무인의 입문, 별호의 획득 근거를 수정했습니다. 가족·군영·상담·공동 모험의 전개 전체를 다시 썼다는 뜻은 아닙니다. 아래 연대별 표에 남은 문제를 표시했습니다.</p></section>''']
s.append('<p>입력: 두순_20세.txt · '+str(len(upload.read_text().splitlines()))+'행 · SHA256 <code>'+hashlib.sha256(upload.read_bytes()).hexdigest()+'</code>. 원문은 공개하지 않습니다. 이 생의 시드·당시 버전이 없어 동일한 생의 재생 검증은 하지 않았습니다.</p>')
s.append(md((R/'docs/qa/reviews/player-life-review.md').read_text()))
s.append('<section><h2>실제 수정 범위</h2><p>단전 미형성자는 영약을 먹어도 내공을 바로 얻지 않습니다. 원기·흡수된 약기·내공·손실을 구분하고 체질, 심법, 숙련, 운기, 부상, 궁합으로 흡수와 연화를 달리합니다. 무공을 배우고 뜻을 세우는 삼류 입문과 단전 형성을 분리했습니다.</p><p>별호에는 알려진 사건과 획득 당시 무공·행적을 남깁니다. 용봉지회 16강, 협·마·랑·호의 행적과 소속, 왕·제·존·선·성의 요건, 지역 대문파 기준과 실제 승리를 적용하고 대표 별호를 세 개로 제한했습니다. 고수의 별호 일부를 잇는 것은 무공 복제가 아닙니다.</p></section>')
s.append('<h2>수정 전·후 화면</h2><p>실제 변경 전 확보한 캡처입니다. seed731, 동일한 주입 상태·장면·뷰포트 1440/390×960, 각 1회씩 총 전6장·후6장입니다. 자연스러운 한 생의 플레이와 구분합니다. 자세한 조건은 before.json/after.json에 있습니다.</p>')
for scene,label in [('early','내공 없는 무공 입문'),('pill','단전 없는 영약 섭취'),('titles','대표 별호')]:
 for w in [1440,390]:s.append('<details><summary>'+label+' · '+str(w)+'px</summary><div class="pair"><div><h3>수정 전</h3>'+img(O/f'before-{scene}-{w}.png')+'</div><div><h3>수정 후</h3>'+img(O/f'after-{scene}-{w}.png')+'</div></div></details>')
s.append('<h2>검증 방법과 결과</h2><p>신규 단위 시나리오35개, 기존 깊이22·경지14·초기경지12·상태이상90·대회20개, 사건50개 템플릿/284분기 검사 통과. 자동 진행32생은 오류 회귀 검사이며 이야기 품질과 밸런스를 보증하지 않습니다. 실제 브라우저에서는 두 화면 크기에서 시작 버튼과 고정 상태의 학습·영약 선택을 실행했습니다. 자연 플레이의 전체 생이 아닙니다. 고수 승리·별호 조건 일부는 고정·모의 상태입니다.</p><table><tr><th>검사</th><th>명령</th><th>종료 코드</th></tr>')
for c in m['checks']:s.append('<tr><td>'+esc(c['name'])+'</td><td>'+esc(c['command'])+'</td><td>'+str(c['exit_code'])+'</td></tr>')
s.append('</table><p>최초 깊이 검사 실패는 숙련자 고정 상태에 단전 형성 기록이 빠진 문제였습니다. fixture를 명시해 재검사했습니다. 제품 소스 변경 없이 통과했으며 최초 실패 출력도 보존했습니다.</p>')
a=json.loads((O/'absorption.json').read_text());s.append('<section><h2>원기30 비교</h2><p>'+esc(a['method'])+'</p><pre>'+esc(json.dumps(a,ensure_ascii=False,indent=2))+'</pre></section>')
s.append('<details><summary>브라우저에서 선택을 누른 결과 · 두 화면</summary>'+''.join(img(O/f'interactive-{w}.png')for w in [1440,390])+'</details>')
s.append('<section><h2>비교 기준과 한계</h2><p>기준 커밋 <code>'+m['baseline']+'</code><br>동일 파일 집합의 기준 SHA256 <code>'+m['baseline_source']['sha256']+'</code><br>현재 제품 소스 SHA256 <code>'+m['source_after']['sha256']+'</code>. 검사 중 제품 소스 변경 없음. 각 파일 해시는 checks.json에 있습니다.</p><p>이번 표본으로 전체 이야기·난이도·성장곡선·모든 결말을 검증하지 않았습니다. 상담의 거리 조건, 가족 갈등의 결과, 군 계급과 승진, 보지 못한 공동 모험, 반복 사건의 학습 연결은 남아 있습니다. NPC의 기존·정사 별호 생성 경로 전체를 재작성하지 않았습니다. 지역 기준은 대문파와 알려진 고수의 기준을 사용하며 모든 인물 간 전투를 돌린 세계 순위표가 아닙니다. 기존 협행 기록은 호환용으로 인정합니다.</p></section>')
s.append('<details><summary>구현 규칙 문서</summary>'+md((R/'docs/design/systems/life-titles-system.md').read_text())+'</details><h2>원시 결과 내려받기</h2><p>아래 결과는 이 보고서에 내장되어 외부 서비스 없이 열립니다. 이미지도 모두 내장했습니다. 이전 보고서의 통과 결과를 현재 검사로 재사용하지 않았습니다.</p>')
for p in sorted(O.iterdir()):
 if p.suffix not in ['.json','.txt']:continue
 b=p.read_bytes();s.append('<details><summary>'+esc(p.name)+'</summary><a download="'+p.name+'" href="data:application/octet-stream;base64,'+base64.b64encode(b).decode()+'">내려받기</a><pre>'+esc(b.decode())+'</pre></details>')
s.append('</html>');(O/'report.html').write_text(''.join(s));print(O/'report.html')
