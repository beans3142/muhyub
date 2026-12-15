# v3 진행 기록

설계는 [v3-design.md](v3-design.md)에 있다. 이 문서는 단계마다 무엇을 했고, 무엇으로 확인했고, 무엇이 남았는지를 적는다. 대화가 끊겨도 이 문서만 보고 이어서 할 수 있게 쓴다.

## 단계마다 거치는 자기 검토

손을 뗄 때마다 아래를 하나씩 확인하고, 걸린 것을 고친 뒤에 다음 단계로 간다.

1. **사실.** 문서와 커밋에 적은 함수·줄·숫자를 실제 코드와 실행 결과로 다시 확인했는가.
2. **규칙.** 아래 규칙을 어기지 않았는가.
   - 플레이어 글에 숫자를 쓰지 않는다. 단, 「N성」「N년 만」은 괜찮다(AGENTS.md, 사용자 결정 2026-12-15).
   - 무공은 스승·사문·기연에서만 나오고, 비급은 귀하다.
   - 강함은 나이와 자리에 맞는다.
   - 해금은 켜기·끄기만 한다.
   - 새 그림은 만들지 않는다.
   - 사건에는 까닭과 처지가 있다. 무작위로 툭 던지지 않는다.
   - 한 화면에 선택지는 넷까지다.
3. **크기.** 작은 일을 크게 만들지 않았는가. 이미 있는 장치로 되는 일을 새로 만들지 않았는가.
4. **글.** 새로 쓴 플레이어 글이 장르 낱말·말씨·받침에 맞는가. 사용자가 든 예시 문구를 그대로 쓰지 않았는가.
5. **되돌림.** 기존 검사가 새로 깨지지 않았는가. origin/main 기준 코드에서도 실패하던 검사와 구분해 적는다.

## QA 절차

1. `node tools/v2_lifelog.js <폴더> 1215`와 `node tools/v2_lifelog.js <폴더> 2026 --long`으로 열두 출신 × 두 생의 기록을 남긴다.
2. `node tools/life_lint.js <폴더...>`로 숫자·원시 토큰·조사·같은 글·죽은 사람을 센다.
3. 기존 검사: `check_event_expansion.cjs`, `v2_gate.js 60`, `check_startup.js`, `check_continuity.cjs`, `check_editorial.cjs`, `check_event_branches.js`, `check_story.js`, `foe_audit.js`.
4. 전체 `tools/check_*` 실행 결과를 origin/main 기준 코드의 실패 목록과 비교한다. 기준 코드에서 이미 실패하던 것은 따로 적는다.
5. 바뀐 출신의 생을 기록으로 정독한다.
6. 브라우저에서 1배로 몇 장면을 직접 넘기고, 콘솔 오류와 화면 글을 확인한다.

### origin/main(`caa7790` 이전)에서도 실패하던 검사

check_fight_realm, check_initial_realms, check_madness, check_peril, check_portraits, check_realm_progression, check_scenes, check_war, check_combat_moves, check_combat_routes, check_continuity_report, check_life_titles_report, check_origins_report, check_status_report, check_statuses, check_tang_cuts, check_tang_pair, check_tournament_report.

check_talent과 check_trait_impact는 두 분 안에 끝나지 않는다.

## 단계 기록

### 0단계: 즉시 수리 — 끝(`caa7790`)

- 원시 토큰 노출 수리:
  - 조건 블록 파서
  - 사파 낱말 치환 범위
  - 화자 표시
- 진영 오류 수리:
  - 흑수방과 사도련의 전쟁
  - 문파 해산 사건의 조건
  - 「연합의 부름」의 주재자
- 숫자를 말로 바꿈:
  - `money()`, `numFix`
  - 나이·햇수·횟수 도우미
- 엔딩 수리:
  - 「가장 오래 함께한 사람」을 고르는 기준
  - 기록 내보내기에 엔딩을 붙임
- 손주가 숫자로만 생기던 카운터를 없앰.
- `tools/life_lint.js`를 새로 만듦.
- 결과: 24생에서 숫자 노출이 1,689건에서 0건이 됨. 원시 토큰도 0건.

### A′ 어댑터 — 끝

- 새 파일 `engine/v3core.js`(`LIFE.V3`). 두 HTML 모두 `engine/editorial.js` 바로 뒤에서 불러온다.
  - `kindOf(f)`: 세력 147개를 열한 종류와 연합·암으로 나눈다. 판정 근거는 사다리(`lad`)와 이름이다.
  - `sideOf(x)`: 세력·사람·주인공의 진영을 함수 하나로 돌려준다.
  - `LEX`, `lex(P, key)`, `tok(P, s)`: 세력 종류마다 같은 자리를 부르는 말을 둔다. 사건 글의 `{head}{elder}{sib}{gate}{rule}{expel}{punish}{org}` 토큰을 그 말로 풀고, 뒤의 조사를 받침에 맞게 다시 붙인다.
  - `selfWords(P, s)`: 문파가 아닌 소속에게 「장문인·산문·문규·사문」이 제 집 이야기로 나오면 제 집 말로 바꾼다.
    - 같은 문장에 다른 세력 이름(줄인 이름 포함)이 있거나 강호 소문이면 남의 집 이야기로 보고 두고, 따옴표 안의 말도 두지 않는다.
  - `alive`, `deathY`, `castWhy`, `canCast`: 사람을 사건에 세우는 공통 검사다. 지금은 검사기와 새 코드가 쓴다. 기존 배역 경로는 F 단계에서 이리로 옮긴다.
- `archFix`(화면 글과 갈림길 글이 지나는 곳)에 토큰 풀이와 낱말 바꾸기를 붙였다.
- `tools/life_lint.js`에 「죽은 사람이 다시 말함」 검사를 더했다.
  - 이전 기록 24편에서는 의심 줄 셋을 찾았다.
  - 지금 코드로 다시 남긴 기록에서는 0건이다.
- 확인:
  - 금의위 긴 생에서 「산문 앞에서 막혀」가 「위소 앞에서 막혀」로 바뀌었다.
  - 소문 속 「모산파의 장문인」은 그대로 남았다.
  - 핵심 검사 열두 개가 모두 통과했다.
  - 24생 lint는 숫자 0, 토큰 0, 조사 0, 죽은 사람 0이다.
- 남은 것:
  - 「관부 따위가 감히 위소 제자를」처럼, 문파용으로 쓴 사건 글이 관 소속에게 나오는 것은 낱말 바꾸기로 풀리지 않는다.
  - 이 문제는 F 단계의 템플릿 분류(「가둠」)에서 세력 조건을 붙여 막는다.
