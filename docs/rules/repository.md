# 저장소 구조 및 변경 승인 규칙

모든 변경은 읽기 전용 조사 → 격리 구현 → 영향 검사 → 변경 근거 및 남은 문제 기록 → 안전한 통합의 순서다. 공유 main을 직접 편집하거나 강제로 초기화하지 않는다.

## 배치 계약

| 폴더 | 허용 내용 |
|---|---|
| src/data/ | 게임 자료. scenes(장면 대본), dialogue(대사), events(사건), characters(인물), world(땅과 세력), cultivation(무공과 특성), origins(출신) |
| src/engine/ | 게임 규칙. 화면을 직접 만지지 않는다 |
| src/ui/ | 화면 |
| src/combat/ | 전투. engine(판정), duel(일대일), skirmish(여럿), shared(둘이 같이 쓰는 것), img(그림) |
| v2/index.html | 공개 주소를 지키는 게임 화면 하나. 이 폴더에 다른 파일을 두지 않는다 |
| assets/ | 실제 게임 자산과 채택 원본(assets/source/) |
| docs/design/ | 영역별 상세 설계(world, systems, story, combat) |
| docs/rules/ | 세부 제작 계약. 과거 설계보다 우선 |
| docs/phases/ | 단계 자료 및 생성기 입력 |
| docs/research/, docs/assets/ | 조사·자산 기준 |
| docs/qa/ | QA 요약 |
| artifacts/ | QA 보고서·캡처·원시 결과. 로컬 전용이며 Git과 배포에 넣지 않는다 |
| docs/archive/ | 과거 계획, 기각된 설계 기록 |
| skills/ | 공통 작업 절차 원본 |
| tests/ | checks(배포 전 검사), qa(실제 플레이와 화면 확인) |
| scripts/ | 만들고 재는 도구. 역할별 하위 폴더에 둔다 |

루트에는 진입점·프로젝트 안내·공통 지침·필수 설정만 둔다. 공급자별 작업물, 다운로드, 임시 캡처, 기각본은 Git에 넣지 않는다. 기존 경로 호환은 검사·실사용 근거를 기록한 경우만 허용한다.

## 공개 범위

저장소와 사이트는 누구나 볼 수 있다.

- QA 보고서, 캡처, 원시 결과는 `artifacts/`나 `_workspace/`에 두고 올리지 않는다. 남길 결론은 `docs/qa/`에 글로 적는다.
- 2026-12-28 이전에 올렸던 보고서는 `D:/workspace/muhyub-local-archive-20261228/repo/artifacts/`에 있다. 문서에 「로컬 보관」이라고 적힌 `artifacts/` 경로는 이 폴더에서 찾는다.
- 사이트에는 게임 파일만 나간다. 내보낼 목록은 `scripts/maintenance/build_site.py`가 정한다. 문서, 도구, 그림 원본, 그림 프롬프트 목록은 내보내지 않는다.

## 그림의 기준

- 게임에 든 그림의 기준은 최신 `origin/main`의 `assets/`다. 뒤처진 로컬 체크아웃이나 옛 worktree의 그림을 근거로 삼지 않는다.
- 위소청·당소미·당설의 승인본은 `_workspace/portrait_inventory/confirmed/`와 그 안의 `picks.json`에 있다. 남궁린·곽은설 전성기의 승인본은 `_workspace/portrait_refresh_main_efa5abbd/approved/`와 그 안의 `registry.json`에 있다. 그 밖의 인물은 게임에 든 그림이 기준이다. 다른 곳의 파일은 이름에 「채택」이나 「approved」가 있어도 승인본이 아니다.
- 기각본, 보류본, 옛 후보는 `D:/workspace/muhyub-local-archive-20261228/` 한 곳에 있다. 27일 보관분은 그 안의 `from-20261227/`, 내려받기와 Codex 생성 폴더에서 모은 그림은 `collected/`에 있고, 원래 자리는 `moved-in.jsonl`에 적혀 있다. 새 후보나 참고 그림을 고를 때 이 보관소에서 가져오지 않는다. 사용자가 그림을 짚어 다시 쓰라고 한 경우만 꺼낸다.
- 사용자가 기각하거나 보류한 그림은 그 작업 안에서 보관소로 옮긴다. `python D:/workspace/muhyub-local-archive-20261228/archive.py add <_workspace 아래 경로> <까닭>`이 옮기면서 `manifest.json`에 원래 경로, 까닭, SHA-256을 적는다. `_workspace/`에 기각 폴더를 새로 만들지 않는다.

## 강제 기준

- 새 폴더/파일은 위 계약에 맞지 않으면 작성하지 않는다. 기존 루트 도구 목록은 호환 예외이며 신규 도구를 추가하기 위해 늘리지 않는다.
- 실제 코드와 데이터가 현재 구현의 근거다. 사용자 요구와 계약은 별도로 남기며 검증하지 않은 기능을 완료로 표시하지 않는다.
- 규칙·문서·스킬의 중복 정본을 만들지 않는다. 다른 문서는 정본 링크와 근거만 둔다.
- 이동·삭제 전에 실제 HTML 로드, 문자열·동적 참조, 생성기 입력, QA 증거, 원본/대체본을 확인한다. 기각본은 외부 로컬 보관 목록에 SHA-256 및 복원 상대 경로를 기록한다.
- 변경 후 저장소 구조 및 KB 검사, 영향 범위 테스트를 모두 통과시킨다. 현행 게임 기능 변경은 실제 화면으로 전후를 확인한다. 기존 실패를 예외로 추가해 숨기지 않는다.
- 미검증이 있으면 상태와 다음 행동을 기록한다. 사용자 요청 또는 명시 권한 없이 배포하지 않는다.

```text
python scripts/maintenance/check_repository.py
python scripts/build_knowledge_base.py --check
```

CI는 위 구조 검사와 지정된 회귀 검사를 수행한다. 브랜치 보호나 실제 배포 성공은 별도 확인한다.

## 엔진 경계

- 엔진은 `src/engine/life.js`, `src/engine/world.js`가 바탕이고 `src/engine/v2.js`가 연표와 이름난 인물을 얹는다. 나머지는 `events/`, `relationships/`, `cultivation/`, `organizations/`, `combat/`, `world/`, `activities/`, `systems/`에 책임별로 둔다. 전투 판정은 `src/combat/engine/`에 있다.
- 로드 순서는 HTML이 정본이다. 모듈 이동은 순서와 등록 부작용을 유지하며 스크립트 목록, 참조 경로, 시작·성장·사건 검사를 확인한다.
- 검사·감사·화면 QA는 각각 `tests/checks/`, `scripts/audits/`, `tests/qa/`를 사용한다. 루트에는 KB 빌드 진입점과 안내 문서만 허용한다.

도구의 세부 분류는 [도구 안내](../../scripts/README.md)를 따른다. 루트에는 KB 빌드 진입점만 예외로 둔다. 측정·생성 결과의 임시 파일은 _workspace/에 쓰며 QA 보고서를 임의로 되돌리거나 타 세션의 결과를 지우지 않는다. 역사적 검산은 scripts/legacy/에 두고, 폐기된 이미지 생성 자동화는 활성 저장소 밖 보관소에 둔다.

공용 엔진의 시뮬레이션 상태에 의존하지 않는 순수 기반 코드는 src/engine/core/에 둔다. core는 생활·세계·UI 모듈을 참조하지 않는다. 난수 스트림의 시드와 재개 상태는 호환성 계약이며 기존 시퀀스 검사를 유지한다.
