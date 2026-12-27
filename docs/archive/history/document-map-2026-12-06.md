> 과거 기록 보관본입니다. 당시 지시·진행 상태를 현재 과제로 해석하지 않습니다. 현행 안내는 [문서 지도](../../README.md)에서 시작합니다.

> 현재 구조의 시작점은 [프로젝트 KB](../../kb/index.md)다. 아래 표는 기존 V1 단계별 문서 지도이며 최신 V2 구현·미완료 작업을 전수 반영한 표가 아니다. 전체 자료의 역할은 [문서 목록](../../kb/generated/documents.md)에서 확인한다.

# 문서 지도 (2026-12-06)

어느 문서에 무엇이 있는지 적는다. 문서를 새로 만들거나 지우면 이 표도 고친다.

## 세 가지 규칙

1. **요구는 점검표 하나에서 관리한다.** 사용자 요구와 그 상태(완료·부분·미착수)는 `docs/사용자-요구-점검표.md`에만 적는다. 옛 `docs/요구사항-총정리.md`는 점검표로 합치고 지웠다(2026-12-06).
2. **설계 문서에는 규칙과 수치만 적는다.** 코드와 다르면 코드 값으로 고치고, 옛 규칙은 「바뀜: …」 한 줄로 남긴다. 아직 코드에 없는 것은 문서 끝 「## 아직 안 된 것」에 모은다.
3. **작업 기록은 `HANDOFF.md`에 적는다.** 날짜별 절을 맨 위에 더한다. 무엇을 바꿨고 무엇을 쟀는지를 적는다.

코드 줄 번호는 자주 바뀐다. 문서에 적힌 줄 번호는 적은 날의 것이다.

## 처음 읽을 것

| 문서 | 무엇 |
|---|---|
| [제작 규칙](../../rules/README.md) | 사건·대사·특성·전투를 만들 때 반드시 따르는 규칙. 무엇을 바탕으로 만들고 어떻게 검사하는지 |
| `HANDOFF.md` | 인수인계. 날짜별 작업 기록, 단계별 진행 상황, 파일 지도, 중단된 작업 |
| `docs/assets/person-picture-needs.md` | 뽑아야 할 인물 그림: 그림이 없어 실루엣인 자리, 같은 얼굴이 되풀이되는 자리 |
| `docs/사용자-요구-점검표.md` | 사용자 요구 정본. 요구마다 상태와 근거, 4장에 남은 것 |
| `docs/archive/history/PHASES.md` | 설계 단계 계획. 1~30단계가 어느 문서·코드로 갔는지 |
| `docs/archive/history/design.md` | 처음 설계(2026-11 초). 대부분 단계 문서로 대체됐다. 처음 뜻과 「바뀜」을 함께 본다 |

## 단계 설계 문서와 짝이 되는 코드

| 문서 | 다루는 것 | 짝 코드 |
|---|---|---|
| `docs/qa/reviews/combat-pc-review.md` | 사용자 반려 뒤 PC 임시 수정본·남은 조작 개편·검증 범위 | `v2/combat/`, `tools/e2e_combat_pc.cjs` |
| `docs/qa/reviews/combat-six-code-audit.md` | 사용자 반려 뒤 기존 코드와 여섯 비교판의 대조·재작업 기준 | `engine/life.js`, `engine/events/scene.js`, `engine/cultivation/artfx.js`, `engine/combat/war.js` |
| `docs/design/combat/combat-six-design.md` | 독립 전투 여섯 방식의 규칙·참고 원본·생애 연결 범위 | `v2/combat/` |
| `docs/qa/reviews/combat-six-qa.md` | 브라우저 조작 검증·검토에서 고친 문제·남은 한계 | `tools/e2e_combat_six.cjs`, `tools/audit_combat_six.cjs` |
| `docs/phases/p1-combat.md` | 전투력(무위 곱셈식, 판정, 싸움) | `engine/life.js` |
| `docs/phases/p2-traits-realms.md` | 특성과 경지, 돌파 | `data/traits.js`, `engine/life.js`, `tools/gen_traits.js` |
| `docs/phases/p3-arts.md` | 무공과 영약 | `data/arts.js`, `data/items.js`, `data/signature.js`, `engine/cultivation/artfx.js` |
| `docs/phases/p4-factions.md` | 소속과 세력 | `data/factions.js`, `engine/organizations/orgs.js` |
| `docs/design/world/journey.md` | 길과 이동, 찾아가기 | `v2/engine/world/journey.js`, `ui/wayui.js`, `ui/relationships.js` |
| `docs/phases/p5-careers.md` | 생업과 신분 | `data/careers.js`, `data/origins.js`, `engine/life.js` |
| `docs/phases/p6-bonds-fame.md` | 인연, 명성, 한 해의 일정 | `engine/life.js`, `data/events.js` |
| `docs/phases/p7-events.md` | 사건과 운명(사건이 생기는 길, 틀, 판정) | `engine/life.js`, `engine/events/fortune.js`, `engine/events/chain.js`, `data/eventbook.js` |
| `docs/phases/p8-world.md` | 세계 시뮬, 시작점, 메인 서사 | `engine/world.js`, `data/anchors.js`, `data/canon.js`, `data/starts.js` |
| `docs/phases/p8-lineage.md` | 세력의 계통(춘추전국~1840) | `data/factions.js` |
| `docs/phases/p8-geography.md` | 지역, 지명, 영역 | `data/regions.js`, `data/places.js` |
| `docs/phases/p9-endings.md` | 엔딩, 업적, 해금 | `engine/life.js` `ending()`, `ui/core.js` `UNLOCKS` |
| `docs/phases/p10-engine.md` | 엔진 구조와 화면, 시작 연도 기본값 | `engine/life.js`, `ui/core.js`, `index.html` |
| `docs/phases/p11-cast.md` | 이름난 인물과 초상 | `data/named.js`, `engine/world.js` |
| `docs/phases/p12-story.md` | 한 생의 이야기, 태생, 돈, 비급과 내공 | `engine/life.js`, `data/sagabook.js`, `data/sagabook2.js` |
| `docs/phases/p13-world-links.md` | 생활 세계관과 태생의 연결 | `data/genrebook.js`, `data/genrelinks.json` |
| `docs/phases/p14-coherence.md` | 삶의 정합성(처지에 맞는 사건) | `engine/life.js`, `data/scopebook.js`, `tools/check_coherence.js` |
| `docs/phases/p15-depth.md` | 일은 앞선 일에서 생긴다 | `engine/life.js` |
| `docs/phases/p16-stories.md` | 세력과 사람의 사연, 두 얼굴 | `engine/relationships/ties.js`, `data/localbook.js` |
| `docs/phases/p17-depth2.md` | 특성이 일하게, 사건이 이어지게 | `engine/events/depth.js`, `data/situations.js`, `data/agebook.js` |
| `docs/phases/p18-flow.md` | 처지에 맞는 분기, 처지가 바뀌는 갈림목 | `engine/events/flow.js`, `data/flowbook.js` |
| `docs/phases/p19-talent.md` | 하늘이 내린 재능, 사문 수련 과정 | `engine/cultivation/talent.js`, `data/talentbook.js`, `data/heirbook.js` |
| `docs/phases/p20-fit.md` | 맞춤 사건 | `engine/events/fit.js` |
| `docs/phases/p21-unify.md` | 겸직, 천하제일인, 천하일통 | `engine/life.js`, `ui/core.js` |
| `docs/phases/p22-events.md` | 사건 체계 손질, 대화창 결과, 지난 일 회상 | `engine/life.js`, `engine/events/depth.js` |
| `docs/phases/p23-foresight.md` | 읽는 눈, 예견 문장, 이어지는 이야기 | `engine/events/foresee.js`, `engine/events/reader.js`, `engine/events/chain.js`, `data/foresight_b*.js` |
| `docs/phases/p25-arms-trades.md` | 병기술, 기초 무공, 강호와 연을 끊는 삶 | `engine/cultivation/arms.js` |
| `docs/phases/p26-bonds.md` | 인연의 얼굴과 깊이(설계 초안) | `engine/organizations/orgs.js`, `engine/relationships/ties.js` |
| `docs/phases/p26-orgs.md` | 세력의 체제, 문파 생활, 연애·혼인·집안 | `engine/organizations/orgs.js`, `engine/relationships/romance.js`, `engine/relationships/marry.js`, `data/orgforms.js` |
| `docs/phases/p27-traits.md` | 특성 약 200종, 사라지는 규칙 | `engine/cultivation/marks.js`, `data/traits_more.js` |
| `docs/phases/p28-circle.md` | 주변 인물의 흐름(연락, 동행, 대제자, 무리 이름) | `engine/relationships/circle.js` |
| `docs/phases/p29-madness.md` | 마공·사공의 값, 광증과 이지 상실 | `engine/cultivation/madness.js` |
| `docs/phases/p30-war.md` | 세력전 고도화: 사기·기세·고수 대결·전략·장비·보급 | `engine/combat/war.js`, `data/warbook.js` |
| `docs/phases/p31-epithet.md` | 별호 여러 개, 나이·경지에 따른 이름, 윗줄이 지어 준 이름, 칭호 계승, 진영마다 다른 이름 | `engine/world/epithet.js` |
| `docs/phases/p32-rapport.md` | 이어지는 사이: 사람마다 기억, 되풀이되는 만남, 먼저 찾아오는 사람과 은혜·빚, 찾아가기, 오랜만의 인사 | `engine/relationships/rapport.js` |

24단계(대사·문파 운영·생업 사건)는 단계 문서가 따로 없다. 아래 두 작업 문서가 대신한다.

## 작업 문서

| 문서 | 무엇 | 짝 코드 |
|---|---|---|
| `docs/design/story/trade-events.md` | 생업 18종의 사건 설계 지침 | `data/trade_*.js`, `data/tradebook.js` |
| `docs/archive/history/인연-대사-문파-작업정리.md` | 인연·대사·동료·문파 작업 정리(2026-12-03 세션) | `engine/relationships/talk.js`, `engine/relationships/bondev.js`, `engine/organizations/sect.js`, `engine/relationships/voice2.js`, `engine/relationships/speech.js` |
| `docs/superpowers/plans/2026-12-03-realm-mastery.md` | 경지 숙련과 생사경 구현 계획(모두 끝남) | `engine/life.js`, `tools/check_realm_progression.js` |

## 참고 문서

| 문서 | 무엇 |
|---|---|
| `docs/archive/system-초안.md` | 옛 시스템 설계 초안(보관, 지금 기준은 p1·p2·p3·p29) |
| `docs/design/systems/stats.md` | 스탯 정리 |
| `lore.md` | 세계관 설정집 |
| `docs/rules/서사-작법.md` | 사건과 결과를 이야기로 쓰는 법 |
| `docs/research/무협-클리셰-사전.md` | 새 사건을 쓸 때 꺼내 보는 장면 재료 |
| `docs/research/research-community.md` | 한국 무협 설정 관례 조사 |

## 기록 문서

| 문서 | 무엇 |
|---|---|
| `docs/archive/history/설계-구현-대조-2026-12-06.md` | 설계 문서와 코드를 하나하나 맞춰 본 기록. 고치지 않고 그날의 기록으로 둔다 |
