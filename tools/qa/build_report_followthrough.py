"""최초 통합보고서 개선의 로컬 증거를 단일 HTML로 묶는다. 게임 자산은 바꾸지 않는다."""
from pathlib import Path
import base64
import hashlib
import html
import json
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'artifacts' / 'qa-report-followthrough'
OUT.mkdir(parents=True, exist_ok=True)

def screenshot(folder, name, caption):
    file = ROOT / 'artifacts' / folder / name
    if not file.exists():
        return f'<p>미확보: {html.escape(name)}</p>'
    encoded = base64.b64encode(file.read_bytes()).decode('ascii')
    return f'<figure><img src="data:image/png;base64,{encoded}" alt="{html.escape(caption)}"><figcaption>{html.escape(caption)}</figcaption></figure>'

def raw(folder, name):
    file = ROOT / 'artifacts' / folder / name
    if not file.exists():
        return f'<p>원시 결과 미확보: {html.escape(name)}</p>'
    return f'<details><summary>{html.escape(folder + "/" + name)}</summary><pre>{html.escape(file.read_text(encoding="utf-8"))}</pre></details>'

tracked = subprocess.check_output(['git', 'diff', '--name-only', '-z', 'HEAD'], cwd=ROOT).decode('utf-8').split('\0')
tracked += ['v4/journal.js', 'tools/checks/check_checkpoint.cjs', 'tools/checks/check_succession.cjs', 'tools/checks/check_auto_policy.cjs']
hashes = {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest() for name in tracked if (ROOT / name).is_file()}
revision = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT).decode().strip()
manifest = {'base': revision, 'files': hashes, 'baseline_images': '63fae9ee 기준 커밋으로 수정 후 사후 재현. 자연 플레이 아님.'}
(OUT / 'sources.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
content = ['<h1>최초 통합보고서 개선 검증 · 작업 중</h1>',
           '<p>전체 요구의 상태 정본은 docs/사용자-요구-점검표.md다. 이 HTML은 확인한 수정의 증거이며 통합보고서 전체 완료 또는 배포 완료 선언이 아니다.</p>',
           '<p>비교 기준은 63fae9ee다. 수정 전 이미지는 수정 뒤 기준 커밋으로 사후 재현했다. 동일 시드·고정 상태를 사용했고 자연 생애 플레이와 구분한다. 계정 API는 손님 응답으로 대체했다.</p>',
           '<p>계승·월중 저장은 실제 엔진의 고정 NPC 또는 성장시킨 상태로 검사했다. 주기 저장은 가상 시계, 저장 실패는 IndexedDB 오류 주입, 충돌은 같은 브라우저의 별도 탭을 사용했다.</p>',
           '<h2>숨바꼭질과 길 위의 위치</h2>']
for name, caption in [('hide', '찾기 전에는 바구니만 보이고 사람의 몸·이름·느낌표는 보이지 않는다.'), ('travel', '도착 예정 고을을 현재 위치로 단정하지 않고 출발지와 행선지를 구분한다.')]:
    content.append('<div class="pair">' + screenshot('qa-report-states', 'before-' + name + '.png', '수정 전 · 사후 재현') + screenshot('qa-report-states', 'after-' + name + '.png', caption) + '</div>')
content.append('<h2>계승·저장·자동 중단·일지</h2>')
for name, caption in [('after-successor.png', '선택한 성인 NPC의 현재 삶과 초상을 잇는다.'), ('after-manual-save.png', '월중 수동 저장과 재개 범위를 표시한다.'), ('after-reload.png', '새로고침 뒤 같은 달·재산·난수 상태로 돌아온다.'), ('after-auto-stop.png', '기존 사건 무게에 닿으면 직접 선택하도록 멈춘다.')]:
    content.append(screenshot('qa-checkpoints', name, caption))
content.append(screenshot('qa-report-states', 'after-journal.png', '그해의 선택·살림·실제 변화와 이전 기록을 다시 읽는다.'))
content.append('<h2>범위와 한계</h2><ul><li>중간 저장은 미뤄 둔 생성기가 없는 월 경계에서만 가능하다. 사건·전투 도중의 요청은 안전한 경계까지 대기한다.</li><li>상세 무공이 없는 NPC는 원자료의 소속·품·숙련으로 확장한다. 없는 과거 수련 이력은 만들지 않는다.</li><li>직전 진행본은 이 기기의 보조 보관이다. 계정 간 또는 기기 간 생애 저장 지원을 검증한 것이 아니다.</li><li>장시간 회귀의 기존 check_gate·check_young 실패는 기준 커밋에서도 재현했다. 새 자동 선택 노출로 드러난 동일 장면의 후속 질문 집계 오류는 고쳤고 v2_gate 60생을 다시 통과했다.</li><li>최초 보고서의 나머지 상태·전투·자산·음향·성능 요구는 점검표에 미완료 또는 부분 처리로 남긴다.</li></ul>')
content.append('<h2>원시 결과</h2>')
for folder, name in [('qa-checkpoints', 'browser.json'), ('qa-report-states', 'before.json'), ('qa-report-states', 'after.json'), ('qa-feedback', 'after.json')]:
    content.append(raw(folder, name))
for name in ['quick.log', 'targeted.log']:
    content.append(raw('qa-report-followthrough', name))
content.append('<details><summary>기준과 소스 해시</summary><pre>' + html.escape(json.dumps(manifest, ensure_ascii=False, indent=2)) + '</pre></details>')
page = '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>통합보고서 개선 검증</title><style>body{max-width:1200px;margin:32px auto;padding:0 20px;font:16px/1.7 sans-serif;color:#252525;background:#f6f4ef}h1,h2{line-height:1.3}figure{margin:12px 0}img{display:block;width:100%;height:auto;border:1px solid #bbb}figcaption{padding:8px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#fff;padding:16px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}summary{cursor:pointer}@media(max-width:700px){.pair{grid-template-columns:1fr}}</style><body>' + ''.join(content) + '</body></html>'
(OUT / 'report.html').write_text(page, encoding='utf-8')
print(OUT / 'report.html')
