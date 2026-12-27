# 사건 개편 인수인계 (2026-12-27)

이어받는 사람이 처음 여는 문서다. 1장은 바꾼 것과 일한 방식, 2장은 남은 것과 할 차례다. 시작 가지는 `main`이다. 쓰는 기준, 검수표, 혼자 도는 순서는 [방식과 기준](method.md)에 길게 적었다.

개편한 게임은 2026-12-27 저녁에 `main`(aedd6ad)에 올라갔다. 배포 전 핵심 검사 스물넷과 옛 저장 186개를 이어 보는 시험은 통과했다. 느린 검사와 실제 주소 확인은 하지 않았다.

**사건 단위 개편(2026-12-27, 끝냄):** 사건 1,651개를 하나씩 정했다. 남은 사건은 0이다. 사건마다 처리, 등장 조건, 선택지 전후, 까닭을 [events.csv](events.csv)에 적었고, 묶음별 원본은 `e2/*.csv`다(`merge_events.py`로 모은다). 처리는 일곱이다: 고도화, 대사만, 자동, 합침, 제거(백업), 사이드 스토리, 메인 편입.

- [scenes.csv](scenes.csv)에 「남음」으로 적힌 줄은 합치거나 닫아서 무게가 0인 옛 갈래다. 게임에서 뜨지 않는다.
- 아래 2장의 「남은 것」 가·라는 이 개편 전의 기록이다.
- 쓰는 법: 여는 글 하나, 길마다 짧은 결과, 서로 다른 선택지 여덟 넘게. 비슷한 글을 여러 벌 쓰지 않는다. 파일은 `src/data/scenes/draw/e1_*.js`, `e2_*.js`, `e3_*.js`, 자동은 `src/data/scenes/auto/e2_*.js`.
- 합침과 제거는 `src/data/scenes/evl/z_events.js`와 `z2_*.js`에 한 줄씩 적는다. 옛 글과 코드는 남아 있고, 그 줄을 지우면 되살아난다.
- 길게 갈 이야기는 `src/data/characters/side/`에 쓴다. `pot.js` 「빈 솥」, `drain.js` 「손 잡아 주는 장원」, `saint.js` 「가짜 성모」, `blame.js` 「내 무공을 쓴 살인자」가 있다.
- 메인 장면은 `src/data/events/arcs_main.js`(여섯)와 `arcs_main2.js`(일곱: 외상 장부, 사백 개의 손도장, 닫힌 성문, 아픈 이, 이가 빠진 사람, 땅을 나누는 회의, 서른 명이 건넌 개울)다. 점검은 `node tests/checks/check_main_arcs.cjs 1/3`, `2/3`, `3/3`이다.

## 1. 바꾼 것

| 무엇 | 어떻게 바뀌었나 | 주된 파일 | 문서 |
|---|---|---|---|
| 대화와 선택지 | 같은 사건이 부상, 명성, 직책, 동행, 상대 성격에 따라 갈린다. 두세 번 주고받고, 처지에 맞는 선택지를 여섯까지 뽑는다. 자주 뜨는 311장면을 새로 썼다 | `src/engine/events/draw.js`, `src/engine/events/pool.js`, `src/engine/events/situ.js`, `src/data/scenes/draw/*.js`, `src/data/events/draw_weight.js` | [쓰는 법](../dialogue-write-guide.md), [선택지](../../systems/choice-pool.md), [처지 이름](../../systems/situ.md), [쓰는 기준](../dialogue-draw-standard.md), [사용자가 고른 견본](../dialogue-draw-samples.md) |
| 사건이 오는 때 | 내 범위 안에서 찾아오는 일과 내가 벌인 일로 나눴다. 폐관, 산문, 부상, 전쟁 중에는 안 맞는 일이 안 온다 | `src/engine/events/when.js`, `src/data/events/when.js`, `src/data/events/when_events.js` | [때와 곳](../../systems/when.md) |
| 짧은 사건 | 사건 518개와 짧은 대화 74개는 묻지 않고 내 성격대로 지나간다. 결과는 몇 달 기록에 뜬다 | `src/engine/events/selfact.js`, `src/engine/events/monthlog.js`, `src/engine/events/selfback.js`, `src/data/scenes/auto/*.js` | [성격대로 지나가는 일](../../systems/self-act.md) |
| 화면과 이동 | 전체 화면은 큰 인연과 이어지는 이야기에만 쓴다. 인연, 소지품, 가게, 길 떠나기를 고쳤다 | `v2/index.html`, `src/ui/scenetalk.js`, `src/engine/world/journey.js` | [길과 이동](../../world/journey.md) |
| 오류 | 거꾸로 가는 달, 죽은 사람의 말, 끝나지 않는 정혼, 임명식 건너뜀, 문파 사람이 타지에 눌러사는 일 | `src/engine/relationships/marry.js`, `src/engine/activities/leadev.js` 밖 | `HANDOFF.md` |

되돌릴 자리는 개편 전 `main`인 `375cceb`다.

### 일한 방식 (줄거리. 자세한 것은 [방식과 기준](method.md))

1. 자주 뜨는 장면부터 고른다. 비슷한 사건끼리 묶어 한 사람이 쓴다.
2. 옛 장면을 읽는다. **누가 무슨 일로 왔는지와 셈은 지키고 글은 처음부터 새로 쓴다.** 싸움, 입문, 돈 치르기가 있는 길은 `원래 옛길아이디`로 잇는다.
3. `src/data/scenes/draw/`에 쓴다. 누구나 고를 수 있는 길, 물러설 길, 특성이 여는 길, 엉뚱한 길을 갖춘다. 말이 안 되는 길은 조건으로 막고, 나다운 길은 무게로 올린다.
4. 점검하고, 처지를 바꿔 가며 소리 내어 읽는다. 걸린 것이 0이어야 한다.
   ```
   node tests/checks/check_draw.cjs 사건/갈래
   node tests/qa/show_draw.cjs 사건/갈래 "크게다침;동행,곁:말많음;빈털터리;원수;이름남,윗자리"
   ```
5. **쓰지 않은 다른 사람(다른 세션)이 읽는다.** 기계는 다친 몸의 결과, 돈 셈, 앞뒤가 안 맞는 말을 못 잡는다. 셋째 묶음에서 이런 곳이 많이 나왔다.
6. 백 장면쯤마다 합치고 아래를 돌린다.
   ```
   node tests/checks/check_draw.cjs
   node tests/checks/check_rules.cjs
   node tests/checks/check_self.cjs 0 2
   node tests/checks/check_when.cjs
   node tests/checks/check_startup.js
   ```
   배포 전에는 `node scripts/maintenance/stamp.js`도 돌린다. 안 돌리면 브라우저가 옛 파일을 쓴다.

드는 양은 장면 하나에 7만에서 10만 토큰쯤이었다(어림).

### 겪은 함정

- `사건/갈래`나 선택지 이름(id)을 바꾸면 `src/data/scenes/auto`, `src/data/events/when_events.js`, `src/data/world/wev_past.js`(뒷일)가 끊긴다. 바꾸지 않는다.
- 새 글은 옛 장면 위에 얹힌다. 옛 장면을 지우면 새 글도 안 뜬다.
- 옛 글귀로 거르는 검사가 새 장면의 결과를 지운 적이 있다(`src/engine/relationships/consent.js`, 고른 마음이 사라짐).
- 견본의 씨앗은 숫자여야 한다. 글자면 이름이 빈다.
- 개편 전에도 걸리던 검사: `check_speech`, `check_evledger`, `check_jianghu_scenes`, `check_tournaments`, `check_family_economy`, `check_scene`, `check_tang_pair`(브라우저 필요).

## 2. 남은 것 (이 차례로)

### 먼저 알 것: 확인하지 않고 넘기는 것
- 느린 검사는 `aedd6ad`에서 돌리지 않았다(아래 다).
- 실제 게임 주소에서 새 판이 뜨는지 보지 않았다.
- 마흔까지 혼인하는 삶은 30%로 낮다. 명성은 한 번 잰 값에서 낮았고 까닭은 모른다(아래 나).
- 넷째 묶음 101장면과 입문 시험 고침은 main에 들어갔지만 합친 뒤 검사는 하지 않았다(아래 가).
- 저절로 도는 검사(CI)는 없다. `scripts/check_*`를 손으로 돌린다. 되돌릴 자리는 `375cceb`다.

### 가. 검사하지 않고 main에 들인 것
- **대화 넷째 묶음 101장면**과 알아보기 어려운 선택지 사백여 곳을 쉬운 말로 바꾼 것. 열쇠는 [batch4.txt](batch4.txt)에 있다.
- **사건 발생 조건의 마지막 고침**: 입문 시험이 말없이 사라지던 것 등(`681662e`).
- 둘을 main에서 합친 뒤에는 검사도 삶 돌리기도 하지 않았다. 앞서 `check_when.cjs`가 잡던 네 이름(`lv_meet`와 `m_love_letter`의 `나이:20-`, `s4_teacher_secret_child`의 `스승남자`, `self_back`의 결)은 합친 코드에서 조건을 읽는 곳(`src/engine/events/situ.js`)과 표(`src/data/events/when_events.js`)에 모두 있다. 검사로 확인한 것은 아니다.

### 나. 명성과 혼인 값
지금 판에서 마흔까지 혼인하는 삶은 30%다. 사건 수를 줄이기 전에는 44%였다. 명성은 마흔의 가운데값이 앞서 잰 96생에서 2,163이었고, 낮아진 것이 우연인지 아직 못 가렸다. 손볼 곳은 `src/data/events/when.js`의 `KIND`(결마다의 잦기)와 `FIT`의 `혼기`다. 

**2026-12-27 밤에 고친 것:** `KIND`의 연분을 1.6에서 2로, `FIT`의 혼기를 2에서 2.6으로 올렸다. 30%에서 44%로 가려면 한 해 확률이 1.6배쯤 되어야 한다는 어림으로 정했다. `src/engine/events/when.js`가 `FIT`의 곱을 2.6에서 자르므로 혼기를 더 올려도 듣지 않는다. 명성은 손대지 않았다.

**배포판에서 다시 잰 것(`6064a92`, 96생을 마흔까지):** 마흔까지 산 79생 가운데 혼인은 42%, 명성의 가운데값은 5,611이다. 혼인은 목표 44%에 가깝다. 명성은 고치지 않았는데 앞서 잰 2,163보다 높으므로, 낮아 보인 것이 표본 탓일 수 있다. 표본이 작아 단정하지 않는다.

### 다. 느린 검사 아홉
제한 시간 안에 끝을 못 봤다. 하나씩 끝까지 돌리고 통과, 실패, 못 끝남을 적는다: `check_circle`, `check_coherence`, `check_endarcs`, `check_flow`, `check_lead_events`, `check_talent`, `check_trait_impact`, `check_worldevents`, `check_story`.

### 라. 아직 옛 글인 2,703장면
고르는 장면 3,465개에서 새로 쓴 412개(넷째 묶음 포함)와 자동으로 지나가는 350개를 뺀 수다. 떠도 오류는 없고 옛 말투로 나온다. 1,137개는 특정 생업을 해야만 뜨는 장면이다.

목록은 [scenes.csv](scenes.csv)에 있다. 열쇠, 파일과 줄, 요지, 선택지, 부르는 길, 조건, 걸린 곳을 스크립트로 뽑았다. **한 줄씩 읽어 확인한 것이 아니다.** `뜨나`, `처리`, `까닭` 칸은 2026-12-27 밤에 채웠다. 대부분 글을 읽지 않고 옛 기록으로만 정한 것이니 [작업 기록](log.md)을 보고 쓴다. 옛 뜬 횟수는 12월 24일 판에서 48생을 돌려 사건 단위로 센 값이라 참고만 한다.

**1) 뜨는지 본다.** 새로 만든 도구라 한두 생으로만 시험했다.
```
node docs/design/story/remaining-scenes/remaining_scenes.cjs count                       남은 수
node docs/design/story/remaining-scenes/remaining_scenes.cjs show 사건/갈래               옛 글, 값, 조건, 부르는 곳
node docs/design/story/remaining-scenes/remaining_scenes.cjs live 0 60 a.json 30         60생(30분까지)에서 뜬 횟수와 조건이 맞은 해
node docs/design/story/remaining-scenes/remaining_scenes.cjs list a.json                 그 수를 표에 더함(적어 둔 칸은 그대로)
node docs/design/story/remaining-scenes/remaining_scenes.cjs force 사건/갈래,… 60         조건이 맞는 사람에게 억지로 열어 봄
```
- 뜬 횟수가 있으면 `뜸`, 조건만 맞았으면 `조건은 됨`. 둘 다 없으면 `show`로 조건을 읽고, 서로 어긋나거나 부르는 곳이 없을 때만 `못 뜸`이라 적는다. 가리지 못하면 `모름`이라 적는다.
- 같은 json을 `list`에 두 번 주면 두 번 더해진다.
- 생업 장면은 먼저 그 생업을 지금 판에서 할 수 있는지 본다. 못 하면 그 생업의 쉰에서 아흔 장면이 한꺼번에 정해진다.
- 엔진이 직접 부르는 장면 267개는 `force`로 못 본다. 부르는 곳을 읽어 정한다.

**2) 처리를 정한다.** 고르는 차례와 자동 금지 목록은 [방식과 기준](method.md) 4장에 있다.

| 처리 | 이럴 때 | 하는 법 |
|---|---|---|
| 지움 | 뜰 수 없고 살릴 까닭도 없다. 또는 고른 것이 아무것도 안 바꾼다 | `src/data/scenes/evl/*.js` 대장에서 그 사건을 `['뺌', '까닭']`으로 바꾼다. 합쳐져 들어오는 틀이 있으면 그것도 함께 바꾼다. 먼저 표의 `걸린_곳`을 연다. 옛 저장이 찾을 수 있으니 사건 틀과 코드는 지우지 않는다 |
| 자동 | 짧고, 바뀌는 것이 정, 적은 돈, 작은 소문, 가벼운 몸 상태뿐이다 | `src/data/scenes/auto/*.js`에 한 항목을 쓴다([적는 법](../../systems/self-act.md)) |
| 새로 씀 | 자주 뜨거나, 뜨면 기억에 남을 큰일이다 | 1장의 방식 |
| 합침 | 다른 사건과 뼈대가 같다 | 대장에 `['합침', '대상 id']` |
| 둠 | 뜨기는 하나 드물고 글이 읽을 만하다 | 까닭만 적는다 |

목숨, 혼인, 문파, 큰돈, 가까운 인연이 걸린 일은 자동으로 만들지 않는다. 떠야 하는데 못 뜨는 장면은 지우지 말고 오류로 따로 적는다.

**3) 처음 묶음(끝냄).** 옛 판에서 많이 뜬 사건부터 보았다: `r_rumor/bend`, `cl_sect_trial/two`, `cl_sect_trial/rice`, `fr_oath/mother`, `fr_oath/cup`, `lf_first_fight/sib`, `x_dm_strong`의 여섯 갈래, `ag_disciple_leaves`의 세 갈래, `m_scout_camp`의 세 갈래.

전부 새로 쓰면 1억 9천만 토큰쯤 든다(장면마다 7만으로 친 어림). 지울 것과 자동으로 돌릴 것을 먼저 빼고, 뜨는 것만 쓰는 편을 권한다.

### 사용자가 정할 것
- 드문 장면을 어디까지 새로 쓸지. 지금은 자주 뜨는 것만 쓰기로 해 둔 상태다.
- 사건을 크게 지울 때(생업 하나를 통째로 빼는 일 따위).

### 사용자가 이미 정한 것
- 쉬운 말로 주고받는 둘째 견본의 말투가 기준이다. 처지와 특성에 따라 달라지고, 선택지는 많고 뜻이 겹치지 않는다. 돈이 없는데 돈으로 푸는 길은 없다.
- 플레이 중에 AI를 부르지 않는다. 확인은 PC만 한다.
- `main`에 합치면 바로 게임에 나간다.
