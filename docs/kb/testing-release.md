# 검증과 배포

검사 파일의 존재, 실행 성공, 측정한 현상, 전체 제품 품질을 구별한다. 아래는 변경 범위에 맞는 검사를 고르는 안내이며 매번 모든 도구를 실행하라는 목록이 아니다.

| 변경 | 우선 찾을 검사 | 범위·주의점 |
| --- | --- | --- |
| KB·스킬·문서 연결 | `python tools/build_knowledge_base.py --check` | 생성물 일치, 관리 대상 Markdown 링크, 진입점 로드 경로, 도메인 경로와 스킬 진입점. 런타임 동작 검사가 아님 |
| 사건 조건·단서·후속 | `node tools/checks/check_event_expansion.cjs` | 실제 V2 로드 순서, 등록 수, 조건 경계, 단서와 후속 효과. 모든 문장의 서사 품질 검사가 아님 |
| 세계·생몰·계승·사건 몰림 | `node tools/checks/v2_gate.js 120 --show` | [게이트 계약](../v2-gates.md)의 오류·비율 기준 |
| 후반 연표·장기 후속 | `node tools/checks/v2_gate.js 120 --long --show` | 예순 이전 생존을 강제. 정상 밸런스·생존율로 해석하지 않음 |
| 반복·매인 몸의 행동 | `node tools/simulations/v2_story.js 48` | 진단 출력. 종료 코드만으로 반복이 없다고 판단하지 않음 |
| 진입 경로·설정 접근 | `node tools/checks/check_startup.js` | 루트 이동·쿼리/해시 보존과 V2 시작 설정 및 캐시 키의 정적 검사. 실제 브라우저 조작과 구분 |
| 초상·성장 세트 | `node tools/checks/check_cast_visuals.cjs` | 이미지·매핑과 fallback. 화면 렌더링은 별도 |
| 삶의 맥락·인물 역할 | `tools/checks/check_continuity.cjs`, `check_editorial.cjs` | 각 파일의 실행법과 시나리오를 확인 |
| 관계·대회·상태 | `tools/checks/check_bonds_view.js`, `check_tournaments.cjs`, `check_statuses.cjs` | 도메인 검사. 보고서 생성기·브라우저 검사는 의존성과 경로를 별도 확인 |
| 전투 연결·조작 | `tools/qa/shot_combat_routes.cjs`, `check_bout_status.cjs`, `e2e_*.cjs` | 과거 시안의 E2E도 함께 있으므로 대상 화면을 먼저 확인 |

전체 도구는 [코드 지도](generated/code-map.md)의 도구 항목에서 찾는다. 이름에 check/audit/e2e가 있다는 이유만으로 현재 진입점에 적용되는 회귀 검사라고 보지 않는다. 절대 임시 경로나 브라우저 라이브러리 의존성이 남은 스크립트가 있을 수 있다.

QA 보고 방식의 정본은 [QA 보고서 작성 규칙](../qa-report-workflow.md)이다. 실제 플레이·고정 상태 화면·엔진 단위 시나리오·자동 진행·과거 증거 재사용을 나눠 적는다. 전후 비교는 기준 커밋·소스 해시·같은 조건이 필요하다. 나중에 재현한 과거 화면은 당시 실제 캡처가 아니다.

## 배포 경로

`beans3142/muhyub`의 main 푸시로 GitHub Pages 배포가 진행되는 것은 2026-12-14 배포 작업에서 확인했다. 2026-12-28부터 `.github/workflows/repository-quality.yml`이 배포한다. `tools/checks/suite.json` 가운데 빠른 검사가 모두 통과해야 배포 작업이 돈다. 2026-12-30부터 서른 초를 넘는 검사와 E2E는 [로컬에서만](local-tests.md) 돌린다. 하나라도 실패하면 사이트는 앞 판 그대로 남는다. 문서 목록 검사(documents)는 따로 돌며 배포를 막지 않는다. main에 올리기 전에 시험하려면 `ci/`로 시작하는 가지에 올린다.

푸시 성공 → 해당 커밋의 Pages 작업 성공 → 실서비스가 새 진입 HTML과 변경 파일을 제공함을 각각 확인한다. `https://daehoon.games/muhyub/v2/index.html`은 확인된 명시적 경로다. 2026-12-22부터 루트 `/muhyub/`는 이 v2 화면으로 넘기고, v1 화면은 2026-12-28에 지웠다. 2026-12-14 검증 당시 도메인의 `/muhyub/v2/` 디렉터리 주소는 404였으므로 같은 경로라고 가정하지 않는다.

과거 인수인계의 “바로 main 푸시” 문구가 새로운 작업의 배포 권한을 자동으로 만들지는 않는다. 현재 사용자 요청과 이 세션에서 확인한 권한을 따른다. 원격이 바뀌면 다른 세션의 변경을 보존해 통합하며 강제로 덮지 않는다.

- 난수 변경: `node tools/checks/check_random.cjs`로 기존 시드·재개 상태·브라우저/Node 구현 일치를 검증한다.
- 회귀 목록 확인: `node tools/checks/regress.js --list`. 목록과 한도는 `tools/checks/suite.json`에 있다.
