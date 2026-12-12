# 전개 개선 QA 증거

`report.html`은 이미지와 원시 기록 다운로드를 내장한 단일 HTML이다. 외부 서비스 없이 열 수 있다.

- 기준 커밋: `ef4aed1249e17928f8bd1c40046a25bf32e7d808`.
- `source-manifest.json`: 최종 런타임·자산 소스 집합과 SHA-256. 도구·보고서 자체는 순환 해시에서 제외한다.
- `before-source.json`: 전개 수정 전 작업 트리의 소스 식별값. 시각 수정은 진행한 뒤이므로 이 작업 트리를 기준 커밋과 동일하게 부르지 않는다.
- `play-source.json`: 실제 UI 5생의 소스 식별값과 이후 최종 보완의 범위. 최종 보완 뒤에 UI 5생을 전부 다시 실행했다고 주장하지 않는다.
- `before/after-*.png`: 같은 시드·고정 상태·화면 크기의 전후 실제 화면. `detail-*.png`는 본문을 넘겨 선택지와 인물을 펼친 추가 현재 화면이며 전후의 같은 페이지로 취급하지 않는다.
- `play-life-*.json.gz`: 실제 UI 시작·선택·결과를 관찰한 5생. 방침 선택 자동화, 생존·나이·경지 강제 없음. 전환과 1:1 화면 전투 수읽기는 별도 검사로 구분.
- `continuity-life-*.json.gz`: 최종 소스로 엔진에서 끝까지 돌린 5생. UI 렌더링에서 소비되는 난수가 달라 UI 5생과 동일한 생이 아니다.
- `scenarios.json`, `*.txt`: 고정 시나리오와 회귀 검사. 실제 자연 플레이로 부르지 않는다.
- `event-audit.json`: 최종 엔진 질문을 선택·결과 단위로 검사한 자동 규칙 결과. 전체 서사의 자연스러움을 모두 사람이 판정한 결과가 아니다.

압축 원시는 gzip으로 풀 수 있고, HTML의 다운로드 버튼도 브라우저에서 압축을 풀어 준다. 원시 화면 중 보고서가 사용한 파일을 함께 보존한다. 업로드된 사용자 개인 삶 원문은 공개하지 않는다. 이미지 생성 금지 이후 추가 생성은 하지 않았으며 새 이미지 자료는 QA 화면 캡처다.

재검사 명령: `python tools/v2_page.py`, `python tools/run_tang_checks.py`, `node tools/qa_tang_lives.cjs continuity`, `python tools/audit_tang_events.py continuity artifacts/qa-continuity`, `node tools/play_tang_qa.cjs`, `node tools/capture_continuity.cjs after`, `python tools/continuity_report.py`, `node tools/check_continuity_report.cjs`. 화면 검사는 저장소 루트에서 127.0.0.1:3000으로 정적 서버를 띄운 상태에서 실행한다. 기존 기준 raw 파일은 저장소의 gzip 또는 HTML 내장 다운로드를 사용한다.
