# 세계와 사건

## 세계 자료와 실행 연표

V1의 기반 자료는 [공용 세계 엔진](../../src/engine/world.js), `src/data/world/factions.js`, `anchors.js`, `canon.js`, `starts.js`, `places.js`다. V2는 [고정 세계 자료](../../src/data/world/world.js)와 [V2 엔진](../../src/engine/v2.js)으로 그 일부를 바꾼다. 인물은 `src/data/characters/people.js`, `leads.js`, `peers.js`, 관계는 `src/data/characters/relations.js`를 확인한다.

V2의 `BIG`에는 큰 사건과 전쟁 시작·종료가 있다. 전쟁 이름이 같은 후대 사건이나 서로 겹친 전쟁이 있으므로 현재 연도와 전쟁 ID를 함께 다룬다. 문서의 옛 연도만 검색해 수정하지 않는다. 연대기·계승·생몰 검사는 [게이트](../v2-gates.md)의 검사 정의와 실행 결과를 같이 본다.

## 이야기가 생기는 길

| 경로 | 정의와 실행 |
| --- | --- |
| 사건 틀(template) | `src/data/events/*book*.js`, `EVENT_TEMPLATES` 등 → `LIFE.init`이 `LIFE.TPL` 결합 → `tplOk`·가중치 → `runTpl` |
| 묘사·선택지 패치 | `src/data/events/factpatch*.js` → `FACTPATCH[id]` → `LIFE.init`이 사실·추가 선택지·후속 맥락 결합 |
| 연계 사슬(chain) | `src/data/events/chainbook*.js`와 `src/engine/events/chain.js`. 같은 이야기의 단계·변수·후속 분기를 관리 |
| V2 곁가지·원정 | `src/data/events/arcs.js`, `camps.js`와 `src/engine/activities/arcs.js`. 큰 사건에 매달린 여러 단계의 장면 |
| 엔진 생성 사건 | 연간 생활·문파·가족·대회 등 모듈의 생성기. 사건 책 검색만으로 모든 갈림길이 나오지는 않음 |
| 지연 후속(hook) | 효과가 미래 사건을 예약 → `hookEvent`와 `foresee.js`·`depth.js`·`stakes.js` 등에서 실행 |

`src/data/scenes/scenebook*.js`의 장면 변형과 `src/data/events/outcomes*.js`의 결과 자료도 함께 작용한다. 본문을 바꿨는데 화면이 그대로라면 진입점 로드·장면 변형·캐시 키까지 추적한다.

## 조건·단서·효과

[사건 조건 정본](../v2-event-types.md)에 `war/wst/ph/yr/region/pm/pmMax/seat`, 소속·직책과 전쟁 단계의 차이가 정리돼 있다. `src/engine/life.js`와 `src/engine/activities/evtax.js`가 실행 근거다. V1에 V2 조건의 사건을 무조건 통과시키지 않는다.

사실의 `lv`와 `by`는 관찰의 깊이, `open`과 선택지의 `need: seen:...`은 그 단서로 해 볼 수 있는 행동을 연결한다. `lv[3]`의 확신 가림과 선택지 개방은 별도 규칙이다. `scene`이 꼬리표를 실제 생성하는지, 같은 사건의 현재 상태에서 조건이 맞는지 확인한다.

후속 사건은 이름만 예약해서 완성되지 않는다. 누구에게서 무엇을 받았는지, 실제 소속인지 이름 없는 모임인지, 무슨 행동 때문에 상대가 찾아오는지 `hookContext`와 결과 문장을 맞춘다. 물건을 돌려준 결과에 다시 반환을 요구하는 추적을 붙이지 않는다. 약속의 존재와 `LIFE.D.fx`·`V.explicitHook`·`hookEvent`의 실행을 함께 검사한다.

## 작성 절차

기존 틀이나 확장점으로 표현할 수 있는지 먼저 찾는다. 새 책·조건·효과가 필요하면 정의, 로드, 초기 결합, 조건, 선택지, 후속 실행, 화면, 검사까지 경로를 닫는다. 구체적인 작성·검증 절차는 저장소의 [사건·배포 스킬](../../skills/muhyub-event-release/SKILL.md)을 따른다.

서사 기준은 [서사 작법](../rules/서사-작법.md), 장르 재료는 [클리셰 사전](../research/무협-클리셰-사전.md)이다. 자료의 분량이나 검사 오류 0만으로 실제 이야기 품질·사건 다양성이 검증됐다고 쓰지 않는다.
