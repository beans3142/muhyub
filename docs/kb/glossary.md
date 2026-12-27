# 코드 용어

| 용어 | 뜻·근거 |
| --- | --- |
| `P` | 한 생의 주인공 상태. `src/engine/life.js`의 생성·실행과 확장 모듈이 공유 |
| `LIFE`, `L` | 공용 엔진 객체. UI나 확장 안에서는 `L` 같은 별칭 사용 |
| `LIFE._in` | 확장 파일에서 부르는 내부 함수 묶음. 정식 외부 API로 간주하지 않음 |
| `LIFE.run(P)` | 생애를 진행하는 JavaScript 생성기. UI·시뮬레이터가 `next`로 진행·응답 |
| `ask` | 엔진이 내는 갈림길 요청. `onAsk`의 답을 생성기로 돌려줌 |
| `combat` | 전투 요청. `onCombat`과 BOUT 경로를 통해 결과를 받음 |
| `TPL`, template | `LIFE.init()`이 결합한 사건 틀. `tplOk`가 현재 상태에서 가능한지 판단 |
| `FACTPATCH` | 사건 ID에 추가 관찰·선택지·후속 맥락을 붙이는 자료 |
| `seen:` | 그 장면에서 읽은 사실 조각의 `open` 태그에 연결된 선택지 조건 |
| `hook` | 미래 연도에 돌아올 관계·물건·부탁의 후속 예약. 예약과 후속 실행은 따로 검증 |
| `chain` | 여러 단계와 변수를 가진 연계 이야기. `src/engine/events/chain.js` |
| `arc`, `camp` | V2 큰 사건에 매달린 곁가지·원정 장면 묶음. `src/engine/activities/arcs.js` |
| `V2`, `V2_WORLD` | V2 실행 확장과 고정 세계 자료. 공용 `LIFE`와 같은 의미가 아님 |
| `EVX`, taxonomy | 사건 조건·가중치·분류를 다루는 V2 확장. `src/engine/activities/evtax.js` |
| `BOUT`, `BOUT_CONDITIONS` | 생애와 전투의 연결, 전투·상태 자료. V1에서도 일부 로드 |
| `rec`, `KEY` | 공용 UI의 지난 생·업적·해금 기록과 localStorage 키 |
| `--long` | 후반 관찰용 생존 강제 모드. 정상 시뮬레이션과 구별 |
| 정본 | 같은 사실·규칙을 중복 관리하지 않기 위한 수정 기준 위치. 실제 구현 완료 표시가 아님 |

각 용어의 실제 파일과 관련 검사는 [코드 지도](generated/code-map.md), [도메인 지도](systems.md)에서 찾는다.
