# 실행 구조

근거: [V2 진입 HTML](../../v2/index.html), [생애 엔진](../../src/engine/life.js), [화면 진행기](../../src/ui/core.js), [V2 덧씌우기](../../src/engine/v2.js). 실제 순서 전체는 [생성된 코드 지도](generated/code-map.md)에 있다.

## 구성

```mermaid
flowchart TD
  HTML[진입 HTML: 명시적 스크립트 순서] --> DATA[공용 data: 세계·특성·무공·사건]
  DATA --> LIFE[src/engine/life.js: LIFE와 P, 생애 생성기]
  LIFE --> EXT[engine 확장: 등록·콜백·함수 감싸기]
  EXT --> V2[V2 데이터·고정 연표·원정·분류]
  V2 --> PRE[src/ui/ui-pre.js: 생성·저장 키 연결]
  PRE --> UI[src/ui/core.js: 생성기 진행과 화면 hooks]
  UI --> VIEW[진입 HTML의 화면 + src/ui/ui.js·초상·관계·상태 UI]
  UI --> BOUT[전투 요청: BOUT와 onCombat]
```

공용 엔진만 싣는 도구 목록은 V2 덧씌우기를 건너뛰지만 `src/combat/engine/conditions.js`와 `bout.js`는 싣는다.

## 진입점

| 파일 | 역할 |
| --- | --- |
| `index.html` | 공개 진입점. 쿼리와 해시를 보존하여 V2로 이동 |
| `scripts/lib/base_scripts.html` | 게임 화면이 아니다. 공용 자료와 엔진만 싣는 순서로, 일부 검사와 측정 도구가 읽는다 |
| `v2/index.html` | 공용 엔진 위에 V2 데이터·연표·분류·UI를 추가. `<base href="../">` 때문에 자산 경로는 저장소 루트 기준 |
| `v3.html` | 루트로 이동하는 호환 파일. 독립 V3 게임으로 취급하지 않는다. |
| `src/combat/duel/index.html`, `src/combat/skirmish/index.html` | 일대일과 여럿의 싸움 화면. 본편이 안에 띄운다. 생애 전체의 진입점이 아니다. |

HTML의 `<script src>` 순서와 여러 전역 객체가 모듈 연결 방식이다. 저장소 루트에 npm 패키지 매니페스트나 번들러 설정을 전제로 하지 않는다. 일부 확장 파일은 기존 `LIFE.run`, `LIFE.init` 또는 `_in` 함수를 감싸므로 파일 정렬 순서로 합치거나 일반 ES 모듈처럼 옮기면 동작이 바뀔 수 있다.

## 실행 흐름

1. 데이터 스크립트가 전역 자료를 등록하고 `src/engine/life.js`가 `LIFE`를 만든다. 다른 엔진 파일은 기능을 추가하거나 기존 동작을 감싼다.
2. V2에서는 `src/engine/v2.js`가 `WORLDSIM`, 생성과 실행을 감싸 고정 연표·인물·세력 상태를 연결한다. `arcs.js`와 `evtax.js`가 원정과 분류를 덧붙인다.
3. `src/ui/ui-pre.js`가 공용 UI가 실행되기 전에 `LIFE.create`와 Storage 키 매핑을 설정한다.
4. `src/ui/core.js`에서 `LIFE.init()`을 호출한다. 사건 책과 묘사 패치가 결합된다. `Game.start`는 `LIFE.create`로 주인공 `P`를 만들고 `LIFE.run(P)`의 생성기를 진행한다.
5. 엔진이 `ask`를 내면 화면의 `onAsk`에서 답을 받는다. 결과 기록과 상태 차이를 모아 `onResult`로 넘긴다. `combat`을 내면 `onCombat`을 호출하고 전투 결과를 생성기에 돌려준다. 자동 진행에서는 별도 선택 경로를 쓴다.
6. 엔진이 내는 조각은 `ask`·`combat` 말고도 `talk`(주연 대화, `src/ui/leadtalk.js`), `market`(가게, `src/ui/market.js`), `chapter`(장 표지, `src/ui/chapter.js`), `outing`(나들이, `src/ui/outing.js`)이 있다. 화면이 없거나 자동 진행이면 `null`을 답하고 엔진이 스스로 고르거나 접는다. 엔진만 돌리는 도구도 모르는 조각에는 `null`을 답한다.

## 2026-12-25 대개편에서 생긴 한곳들

같은 일을 여러 군데서 덧대던 것을 한곳으로 모았다. 새 기능은 이 자리들을 지나게 한다. 배경과 수치는 [대개편 계획서](../overhaul/plan.md)에 있다.

- 장면을 열지 말지: `src/engine/events/director.js`(`LIFE.DIR`). 한 해 물음 예산, 같은 갈래의 간격과 횟수, 삶의 마디. 갈래는 `q.fam || q.ask`로 센다.
- 죽음: `src/engine/events/brink.js`(`LIFE.BR`). `die()`가 가장 먼저 묻는다. 처음 넘어가는 고비는 사경 장면이다.
- 보이는 제목: 안쪽 엔진은 갈래 이름으로 물음을 알아보고, 맨 바깥 `src/engine/events/record.js`의 `DIR.show`가 그 판의 제목(`src/data/scenes/act_heads.js`)으로 바꾼다.
- 갈림의 기억: `src/engine/events/forks.js`(`LIFE.FORK`). `src/engine/events/depth.js`가 답을 받은 직후 한 번 적는다.
- 장: `src/engine/activities/chapters.js`(`LIFE.CHAP`)가 `LIFE.run`을 바깥에서 감싸 장이 바뀌는 달에 `chapter` 조각을 낸다.
- 나들이: `src/engine/activities/outing.js`(`LIFE.OUT`). 화면이 `OUT.want(P)`를 부르면 그달의 고리가 `OUT.go(P)`를 돌린다.
- 이름: `src/data/characters/names.js`의 `G.NAMER`.

## 상태와 경계

`P`는 한 생의 상태다. `P.v2`, 세계 상태, NPC 관계·기억·무공·몸 상태 등이 여기에 연결된다. `LIFE._in`은 확장 모듈이 사용하는 내부 함수 묶음이다. 이름이 공개 API처럼 보여도 서로 의존하는 내부 계약이므로 호출자와 등록 시점을 같이 확인한다.

`src/ui/core.js`의 `rec`와 localStorage는 업적·해금·지난 생 기록을 보관한다. 현재 진행 중인 생성기 전체를 직렬화하는 저장 기능과 같지 않다. V2 저장 키 분리는 [화면과 자산](assets-and-ui.md)에 설명했다.

UI 안의 숫자 표현과 엔진의 수치 계산은 다른 층이다. 엔진 조사를 위해 필요한 수치·상태를 KB에 적는 것과 게임 화면에서 사용자에게 그 수치를 노출하는 것을 구별한다.

## 공용 기반과 로드 계약

[src/engine/core/random.js](../../src/engine/core/random.js)는 생활·세계 엔진이 공유하는 상태 없는 난수 스트림 생성기다. HTML은 세계·생활 엔진보다 먼저 로드하며 Node에서 엔진 파일을 직접 읽는 경우에는 같은 모듈을 require한다. LIFE.rng와 기존 세계 엔진의 난수 진입점 및 rngAt 저장 상태 형식을 유지한다. UI나 도메인 상태에 대한 역참조는 허용하지 않는다. 현재 세계·생활 엔진은 여전히 대형 전역 상태와 순서 의존성이 있어 전체 모듈 그래프를 독립 패키지로 바꿨다고 보지 않는다. 추가 추출은 독립 테스트와 저장 호환성 근거가 확보된 경계에서 한다.

조사 붙이기는 LIFE.josa를 공용 인터페이스로 사용한다. 이전 LIFE._in.J와 같은 구현이며 내부 엔진 객체를 통하지 않고 호출한다. 기존 내부 진입점은 호환성을 위해 유지한다.
