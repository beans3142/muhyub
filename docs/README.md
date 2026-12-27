# 문서 지도

현재 안내는 [프로젝트 KB](kb/index.md)에서 시작한다. 구현과 설계 및 과거 기록을 분리한다.

| 위치 | 역할 |
|---|---|
| [제작 규칙](rules/README.md) | 현재 작업 계약 |
| [사건 개편 인수인계](design/story/remaining-scenes/README.md) | 2026-12-27 개편에서 바꾼 것, 일한 방식과 검수 기준, 사건 1,651개의 처리 표(events.csv) |
| [대사 개편 이어 가기](design/story/dialogue-status.md) | 새로 쓴 장면의 수와 비율, 한 묶음을 쓰고 읽고 점검하는 차례, 남긴 것 |
| `docs/design/systems/when.md` | 사건이 오는 때와 곳 | `src/engine/events/when.js`, `src/data/events/when.js`, `src/data/events/when_events.js` |
| `docs/design/systems/self-act.md` | 성격대로 지나가는 사건과 몇 달 기록 | `src/engine/events/selfact.js`, `src/engine/events/monthlog.js`, `src/engine/events/selfback.js`, `src/data/scenes/auto/*.js` |
| [사용자 요구 점검표](사용자-요구-점검표.md) | 요구와 상태 정본 |
| [QA 규칙](qa-report-workflow.md) | 전후 증거와 검증 절차 |
| [KB](kb/index.md) | 현행 구현 탐색과 검사 연결 |
| [단계별 설계](phases/README.md) | 단계별 설계 자료, 일부 생성기의 입력 |
| [과거 문서 지도](archive/history/document-map-2026-12-06.md) | 당시 단계·코드 연결 기록 |
| [전체 문서 목록](kb/generated/documents.md) | 역할별 검색 목록 |
| [작업 이력](../HANDOFF.md) | 날짜별 기록 |

인물 설계는 `leads/`, 사건 검토는 `ev-ledger/`, 과거 기록은 `archive/`, QA 기록은 `qa/`에 둔다. 기존 단계 설계는 자동으로 최신 규칙이 되지 않는다. 새 파일이 생기거나 이동하면 KB 생성기를 갱신한다.

## 상세 설계와 자료

- `design/world/`: 세계·지형·인물·세력
- `design/systems/`: 성장·경지·생업·상태·무공
- `design/story/`: 사건·대사·주연·서사
- `design/combat/`: 전투 설계
- `assets/`: 초상·자산 기준, `research/`: 조사 자료
- `qa/reviews/`: 검토 결과, `archive/history/`: 과거 작업 기록

[저장소 구조 규칙](rules/repository.md)은 새 파일 배치와 검증의 정본이다.
