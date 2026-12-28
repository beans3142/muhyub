# 도메인별 코드 지도

아래는 수정할 위치를 좁히기 위한 지도다. 각 모듈의 모든 함수나 규칙을 다시 설명하지 않는다. 정확한 파일 목록과 관련 문서는 [도메인 메타데이터](map.json), [생성된 코드 지도](generated/code-map.md)에 있다.

| 도메인 | 핵심 코드 | 함께 볼 자료 |
| --- | --- | --- |
| 생애·연간 일정 | `engine/life.js`, `engine/events/depth.js`, `engine/events/flow.js` | `docs/phases/p10-engine.md`, `p17-depth2.md`, `p18-flow.md` |
| 세계·연표·세력 계승 | `engine/world.js`, `v2/engine/v2.js`, `v2/data/world.js`, `people.js` | `docs/design/world/v2-world-150.md`, `v2-forces.md`, `v2-gates.md`, `v2-scale.md`(땅·세력 크기·자리별 경지), `v2-sect-units.md`(문파·세가 편제), `v2-clans.md`(오대세가 밖 세가), `v2-mid-sects.md`(중형·소형 문파), `v2-sapa.md`(사파 방파와 뒷골목), `v2-regions.md`(성마다 땅과 관) |
| 사건·관찰·후속 | `life.js`의 `tplOk`·`scene`·`runTpl`·`applyFx`, `foresee.js`, `chain.js`, `v2/engine/activities/arcs.js`·`evtax.js` | [세계와 사건](world-and-events.md), `docs/v2-event-types.md` |
| 성장·무공·내공 | `talent.js`, `arms.js`, `artfx.js`, `artgate.js`, `forms.js`, `foundation.js`, `qi.js`, `body.js` | `data/arts*.js`, `docs/design/systems/v2-realms.md`(경지 체계의 정본: 이해·기·몸·강함·용어), `docs/design/systems/v2-arts.md`(무공), `docs/design/systems/v2-arms.md`(병기와 기보), `docs/design/systems/v2-elixirs-beasts.md`(영약·영물·방술), `docs/design/systems/realm-baseline.md` |
| 특성·광증 | `traitfx.js`, `marks.js`, `heart.js`, `madness.js`, `cult.js` | `data/traits*.js`, `docs/phases/p27-traits.md`, `p29-madness.md` |
| 관계·가족·대화 | `relationships.js`, `continuity.js`, `abode.js`(내 거처·식구 상태 칸), `editorial.js`, `rapport.js`, `romance.js`, `marry.js`, `speech.js`, `talk.js` | `ui/relationships.js`, `docs/qa/reviews/player-life-review.md`, `p32-rapport.md` |
| 문파·조직·생업 | `orgs.js`, `sect.js`, `council.js`, `estate.js`, `bound.js`, `forcerun.js` | `data/orgforms.js`, `data/careers.js`, `data/trade_*.js`, `docs/phases/p26-orgs.md` |
| 전투·전쟁·상태 | `life.js`의 판정·싸움, `power.js`, `gauge.js`, `war.js`, `warlife.js`, `statuses.js`, `v2/combat/engine/*.js`(판정 `bout`, 조각 `pieces`, 상성 `affinity`, 숙련 `adept`, 특성과 길 `nature`, 기운 `energy`, 상태 `conditions`), 창안 `engine/cultivation/invent.js` | `docs/design/systems/status-system.md`, `p30-war.md`, `combat-v4-brief.md`, `docs/phases/p38-art-worth.md`(전투의 규칙), `docs/design/combat/strike-fx.md`(타격 연출) |
| 대회·명성·별호 | `tournaments.js`, `epithet.js`, `epithet-provenance.js` | `docs/design/systems/tournaments.md`, `life-titles-system.md` |
| 화면·초상 | `index.html`, `v2/index.html`, `ui/core.js`, `v2/cast-visuals.js` | [화면과 자산](assets-and-ui.md) |

파일명은 표에서 짧게 쓴 경우 `engine/` 기준이다. 설계 문서가 특정 규칙의 현재 구현을 보증하지는 않는다. 예를 들어 관계의 인지·기억은 기존 인연 문서만으로 설명되지 않으며 `relationships.js`, `continuity.js`, `editorial.js`를 같이 봐야 한다.

동일 주인공의 사건·관계·전투에 관여하는 모듈이 여러 개다. 새 기능을 추가하기 전에 기존 확장점과 검사를 찾고, 같은 상태를 별도 이름으로 다시 만들지 않는다. 함수 전체 추출·일괄 파일 이동은 이번 문서 구조화에 포함하지 않았다.
