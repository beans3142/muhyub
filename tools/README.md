# 도구 실행 지도

루트의 실행 파일은 이전 호출 경로와 기존 검사 의존을 유지하기 위한 호환 경로다. 새 도구는 기능별 하위 폴더에 만든다. 기존 파일 이동은 상대 require, __dirname, HTML 로드, 결과 경로 및 문서 호출을 검증한 단위로 진행한다.

| 분류 | 새 경로 | 역할 |
|---|---|---|
| 검사 | checks/ | 읽기 전용 회귀 검사, 실패 시 종료 코드 |
| 조사 | audits/ | 표본·분포·진단, 통과와는 구별 |
| 화면 QA | qa/ | 실제 플레이·캡처·보고서 |
| 데이터 생성 | generators/ | 입력·출력·재현 명령 명시, 임의 덮어쓰기 금지 |
| 저장소 관리 | maintenance/ | 파일 구조·문서 연결·배포 무결성 |
| 공용 함수 | lib/ | 도구들이 공유하는 모듈 |
| 보관 | legacy/ | 현행 실행과 분리된 과거 도구 |

현재 도구 목록은 [검증과 배포](../docs/kb/testing-release.md), [코드 지도](../docs/kb/generated/code-map.md)에 있다. 루트 허용 파일은 maintenance/check_repository.py에서 고정한다. 새 도구는 목적별 폴더에 둔다.

```text
python tools/maintenance/check_repository.py
python tools/build_knowledge_base.py --check
node tools/checks/check_startup.js
```

검사와 감사, 브라우저 QA는 이제 각각 분류 디렉터리에서 실행한다. 모든 명령의 실행 위치는 저장소 루트다. 이전 도구 경로와 새 경로는 검사·감사 이동 목록(로컬 보관 `artifacts/qa-repository-cleanup/tool-moves.json`), QA 이동 목록(로컬 보관 `artifacts/qa-repository-cleanup/qa-tool-moves.json`)에서 확인할 수 있다.

## 전체 분류

- assets/: 기존 이미지의 변환·반입·메타데이터, 새 이미지 생성 금지.
- metrics/: 결과·분포·수치를 관찰하는 측정 도구.
- simulations/: 시뮬레이션 및 반복 실험.
- generators/: 게임 데이터·설계 표·프롬프트의 텍스트 생성. 폐기된 이미지 생성기는 저장소 밖 로컬 보관소에 보관한다.
- tools/build_knowledge_base.py만 공통 지침에 명시된 루트 진입점으로 유지한다.
- 배포 전 검사는 `node tools/checks/regress.js`다. 목록과 한도는 `tools/checks/suite.json`에 있고, `tools/checks`에 새 검사를 만들면 여기에 올려야 한다. 올리지 않으면 묶음 전체가 실패한다. GitHub는 그 가운데 빠른 것(`--quick`)만 돌리고 하나라도 실패하면 사이트를 내보내지 않는다. 오래 걸리는 것(`--slow`)은 로컬에서 돌린다(`docs/kb/local-tests.md`). 「알려진 실패」는 두지 않는다. 쉬게 하려면 `paused`에 까닭을 적는다. 시험 삼아 돌릴 때는 `ci/`로 시작하는 가지에 올린다.
