# 로컬에서만 돌리는 검사

2026-12-30 사용자 결정: 오래 걸리는 검사는 GitHub에서 빼고 로컬에서만 돌린다. GitHub는 배포를 빨리 내보내는 데 필요한 빠른 검사만 맡는다.

## 두 묶음

| 묶음 | 무엇 | 어디서 | 명령 |
|---|---|---|---|
| 빠른 검사 | 어림 시간이 서른 초를 넘지 않는 것 | GitHub(배포를 막는다)와 로컬 | `node tools/checks/regress.js --quick` |
| 오래 걸리는 검사 | 나머지 | 로컬만 | `node tools/checks/regress.js --slow` |
| E2E와 플레이 봇 | 브라우저를 띄워 실제로 노는 것 | 로컬만 | 아래 「브라우저로 끝까지」 |

가르는 기준은 `tools/checks/suite.json`의 `sec` 하나다. 목록은 `--list`를 붙여 본다. 낱낱이 돌릴 때는 `--slow --only 낱말`을 쓴다.

GitHub의 초록 표시는 빠른 검사만 통과했다는 뜻이다. 오래 걸리는 검사가 깨진 것은 GitHub이 잡아 주지 않는다.

## 무엇을 고치면 무엇을 돌리나

올리기 전에 고친 것에 걸리는 줄을 돌린다. 여러 갈래를 고쳤으면 걸리는 줄을 모두 돌린다.

| 고친 것 | 돌리는 검사 |
|---|---|
| v4 장면(`v4/scenes/`) | `check_v4scene.cjs 24` |
| v4에서 사람이 서는 자리, 걷기 | `check_v4seat.cjs --part=0/3`, `1/3`, `2/3` |
| v4의 배율, 말 크기와 빛(`v4/stage.js`, `ui/pieces.js`) | `check_v4view.cjs` (브라우저를 띄운다) |
| 칸 지도(`ui/tilecity.js`, `ui/tilekit.js`, `ui/tilestuff.js`) | `check_tilecity.cjs --part=0/4`부터 `3/4`까지 |
| 경제, 물건, 가게 | `check_economy.cjs` |
| 특성 | `check_trait_keys.js 30` |
| 사건과 대본(v2) | `check_story.js`, `check_flow.js`, `check_coherence.js`, `check_fit_events.js`, `check_talk.js` |
| 세계와 큰 줄기 | `check_worldevents.js 48`, `worldgen_check.js 60 --part 1/2`와 `2/2`, `check_main_arcs.cjs`, `check_fall.cjs`, `test_v3.js` |
| 싸움과 경지 | `check_fight_realm.js`, `check_growth.cjs`, `v2_gate.js 60` |
| 관계와 인물 | `check_bonds_view.js`, `check_circle.js`, `check_mentor.cjs`, `check_partings.cjs`, `check_lead_events.cjs`, `check_portraits.js` |
| 엔딩 | `check_endarcs.js`, `check_legacy.cjs`, `check_life_order.cjs` |

## 묶음 전체를 돌리는 때

`--slow` 전체는 코어 넷에서 서른 분 넘게 걸린다. 다음 때에만 돌린다.

- 엔진의 바탕(난수, 저장, 로드 순서, 한 해가 흐르는 차례)을 고쳤을 때
- 큰 판을 내보내기 전
- 며칠 동안 고친 것을 모아 한 번에 확인할 때

## 브라우저로 끝까지

- v4 한 생을 끝까지 살아 보기와 걸어서 무림 한 바퀴는 화면이나 길을 크게 바꾼 뒤에만 한다. 하는 법은 `skills/muhyub-deploy-qa/SKILL.md`와 `skills/muhyub-life-qa/SKILL.md`에 있다.
- 화면을 띄우지 않고 고치기 전과 뒤의 글을 견주는 것은 `node tools/qa/qa.cjs`다. 올릴 때마다 먼저 돌린다.

## 남기는 것

올릴 때 커밋 글이나 `docs/design/story/life-paths.md` 9절에 로컬에서 무엇을 돌렸고 무엇을 돌리지 않았는지 적는다. 실패한 채로 올리지 않는다. 한도를 늘리거나 검사를 끄고 통과시키지 않는다.
