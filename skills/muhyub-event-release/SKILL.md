---
name: muhyub-event-release
description: Write or finish Muhyub game events, validate layered clues and delayed consequences, and prepare or verify a release. Use for this project's event and release work in Codex or Claude.
---

# Muhyub 사건 작성과 배포

이 스킬은 무협 인생 게임 `beans3142/muhyub`에 한정한다. 저장소의 최신 코드·문서를 근거로 작업한다. 이 스킬을 호출했다는 이유만으로 이미지 생성, 원격 푸시, 다른 작업자의 변경 포함이 허용되지는 않는다. 현재 사용자가 요청한 범위를 따른다.

정본의 위치와 코드 지도는 `docs/kb/index.md`, 검사·보고 규칙은 `docs/kb/testing-release.md`와 `docs/qa-report-workflow.md`에서 찾는다.

## 체크아웃과 작업 복원

- 프로젝트의 공유 체크아웃은 `D:/univ/muhyub`다. 로컬 main이 원격보다 뒤처진 채 다른 세션이 쓰는 경우가 있다. 먼저 Git 상태, worktree 목록, origin/main을 확인한다.
- 인수인계가 있으면 파일·커밋·패치·검사 결과를 실제로 대조한다. 작가가 끝났다는 메시지와 파일이 존재한다는 사실을 구분한다. Claude 임시 체크아웃에 미커밋 결과가 있을 수 있다. 이미 격리된 작업 위치를 찾았으면 재사용한다.
- 원격에 재작성되어 들어간 커밋이나 대체된 stash를 재배포하지 않는다. 내용을 확인하기 전 원래 작업을 지우거나 오래된 main을 강제로 맞추지 않는다.
- 현재 환경의 worktree 생성·연결 지침이 있으면 그것을 따른다. 임시 작업 경로를 다음 작업의 영구 경로로 문서화하지 않는다.

## 사건을 작성하거나 고칠 때

가장 먼저 [제작 규칙](../../docs/rules/README.md)과 해당 문서를 읽고 카드를 채운다. 카드 없이 글을 쓰지 않는다.

그다음 저장소의 `AGENTS.md`, `docs/v2-event-types.md`, `docs/v2-gates.md`를 읽는다. 연표·소속이 필요하면 `src/data/world/world.js`, `src/engine/v2.js`, 관련 세계관 문서를 확인한다. `src/data/events/v2book_a.js`, `src/data/events/v2book_b.js`, `src/data/events/factpatch4a.js`~`4d.js`가 실제 데이터 형식의 예다.

- 사건의 나이·소속·지방·연도·전쟁 조건에 실제 원인이 있어야 한다. `war`, `wst`, `ph`, `yr`, `region`, `pm`, `pmMax`, `seat`의 의미는 위 문서와 평가기 `src/engine/activities/evtax.js`를 기준으로 한다. 시작점의 편과 현재 소속의 편을 혼동하지 않는다.
- 서로 다른 능력으로 읽는 관찰과 처지에 따른 차이를 쓴다. 단어만 더한 반복 묘사보다 구체물과 행동을 제시한다. 숨은 동기를 전지적으로 확정하지 않는다.
- 새 사실 조각의 선택지는 보통 `at: 1` 또는 `at: 2`와 연결한다. `seen:` 꼬리표가 실제로 생성되는지 검사한다. 높은 통찰에서 선택지가 열린다는 것과 확신 문장을 보여 주는 것은 별개다. 아동·인지 제한도 확인한다.
- 결과는 선택한 행동과 실제 효과가 일치해야 한다. 받지 않은 물건을 추적하거나, 반환한 물건을 계속 가진 것처럼 쓰지 않는다. 관계·이득·부상은 대사와 행동으로 드러내고 효과와 맞춘다.
- `hook:` 효과는 후속 실행까지 확인한다. 물건·영입·의뢰에는 `hookContext`로 물건, 실제 소속 또는 모임, 의뢰 내용 등을 보존한다. 묘사 패치의 메타데이터는 `FACTPATCH[id].hookContext`로 전달한다. 단순한 hook 이름만으로 필요한 인물이 생성되거나 소속이 정해진다고 가정하지 않는다.
- 지정된 대본에 무작위 장물·영입 속셈을 겹쳐 붙이지 않는다. 이름 없는 모임을 임의의 실존 문파로 바꾸지 않는다. NPC 역할의 성별·나이·소속과 생성 결과도 대조한다.
- V2 전용 책은 V2 진입점에서 로드한다. 공유 엔진·데이터를 바꾸면 공개 V2 진입점의 캐시 키를 갱신한다. V1은 닫힌 보관본이지만 일부 검사 도구가 그 스크립트 목록을 읽으므로 관련 검사를 별도로 확인한다. 새 조건 평가기가 없는 진입점에서 조건부 사건이 무조건 허용되지 않게 한다.

## 검사와 보고

프로젝트에 해당 검사가 존재하는지 확인하고 변경 범위에 맞게 실행한다.

```text
node tests/checks/check_rules.cjs
node tests/checks/check_event_expansion.cjs
node tests/checks/v2_gate.js 120 --show
node tests/checks/v2_gate.js 120 --long --show
node scripts/simulations/v2_story.js 48
node tests/checks/check_startup.js
node tests/checks/check_cast_visuals.cjs
```

`check_event_expansion.cjs`는 페이지의 실제 스크립트 순서로 로드한다. 정규식으로 데이터 파일을 읽는 임시 검사기가 "사건 0, 오류 0"을 출력하면 통과 근거로 쓰지 않는다. 추가 사건 수·패치 수·단서 수가 실제로 검사됐는지 확인한다. 콘텐츠를 늘리거나 줄였으면 검사기의 기대 수치도 근거를 확인해 함께 유지한다.

`--long`은 예순 전 사망을 막아 후반 사건을 보는 시험 모드다. 정상 생존율이나 전체 밸런스의 증거로 쓰지 않는다. 게이트의 비율 통과, 개별 실패 사례, 전체 서사 품질은 구별한다. 반복 진단에 남은 사례를 숨기거나 모든 이야기가 검증됐다고 하지 않는다.

브라우저에서는 실제 시작·진행과 변경한 갈림길을 확인한다. 고정 상태를 주입한 시나리오는 자연 플레이와 구별한다. 데스크톱·모바일 화면이 관련되면 각각 확인하고 임시 viewport를 복원한다. 사용자 환경의 브라우저 도구 지침을 따른다.

QA는 HTML 보고서에 원시 결과, 기준 커밋, 검사한 소스 해시, 시드·시작점·표본 수, 전후 화면의 재현 조건과 한계를 연결한다. 과거 화면을 나중에 재현했으면 당시 실제 캡처라고 쓰지 않는다. `artifacts/qa-event-expansion/report.html`이 보고 방식의 예다. 보고서를 생성한 임시 테스트 진입점과 기준 엔진 복사본은 배포 파일에서 제외한다.

## 통합과 배포

사용자가 배포를 요청한 경우 검사된 변경을 모으고 최신 origin/main과 충돌을 해결한다. 다른 세션이 배포한 초상·매핑·캐시 변경을 보존한다. 최종 코드가 바뀌면 영향받은 검사를 다시 실행한다. 통과 후에는 근거 없는 확대 검사를 반복하지 않는다.

푸시는 일반 업데이트로 수행하고 충돌하면 원격 변경을 다시 통합한다. 강제 푸시로 다른 세션의 작업을 덮지 않는다. Git 푸시 성공, Pages 빌드 성공, 실제 사이트의 새 파일 제공은 각각 확인한다. 빌드 커밋과 live 자산을 확인한 후 배포 완료라고 보고한다. 최종 답변에는 커밋·서비스 링크·QA 보고서·남은 제한을 짧게 적는다.

현재 이 프로젝트에서는 새 이미지를 임의로 생성하지 않는다. 실제 QA 화면 캡처는 가능하다. `gen_portrait_meta.js`의 `\bshy`를 `shy`로 바꾸면 `bushy`가 오인되므로 이런 도구 변경은 생성 결과를 대조해야 한다.
