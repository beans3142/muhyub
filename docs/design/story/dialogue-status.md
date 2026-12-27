# 대사 전면 개편: 어디까지 했고 어떻게 이어 가는가 (2026-12-27)

사용자의 바람: 모든 사건을 상대와 실제로 말을 주고받는 장면으로 바꾼다. 부상, 힘, 이름, 자리, 동행, 상대 성격에 따라 전개와 선택지가 달라지고, 선택지는 많고 알아보기 쉽고 같은 뜻이 겹치지 않으며, 약간 기행스러운 것도 있어 재밌는 결과가 난다.

## 지금 상태

- 새로 쓴 장면 413개(`grep -h "^=== " src/data/scenes/draw/*.js`), 길 6,200여 개. 모두 쓴 사람이 아닌 다른 눈이 읽고 고쳤다. 다만 읽은 사람마다 처지 다섯을 끝까지 펴 읽지는 못하고 한둘에서 셋을 폈다. 싸움 뒤의 글(이긴·진)은 자료 글로 읽었다.
- 처음 보는 마흔여덟 생에서 나에게 묻는 장면의 90%가 새 글이었다(`scripts/metrics/measure_scene_freq.cjs`로 잰 값. 생마다 달라 몇 %는 오르내린다). 95%까지 쓰려던 계획에는 못 미친다. 남은 10%는 한 생에 한 번 뜰까 말까 한 장면이 넓게 흩어져 있다.
- 새 글이 없는 장면은 옛 글이 그대로 나온다. 옛 글의 선택지 가운데 알아보기 어려운 것 사백여 곳은 쉬운 말로 바꿨다.
- 특성 890여 가지가 선택지나 글을 바꾼다. 안 쓰는 특성은 `node scripts/metrics/count_choice_use.cjs 자세히`가 적어 준다(대부분 몸속 기운과 수련의 셈에만 쓰이는 것).

## 파일

| 무엇 | 어디 |
|---|---|
| 처지 읽기(몸·힘·이름·자리·동행·성격) | `src/engine/events/situ.js`, `src/data/cultivation/situ_traits.js`, 설명 `docs/design/systems/situ.md` |
| 선택지 뽑기(여섯까지, 뜻 안 겹치게, 무게) | `src/engine/events/pool.js`, `src/data/events/draw_weight.js`, 설명 `docs/design/systems/choice-pool.md` |
| 여러 번 주고받는 장면 | `src/engine/events/draw.js`, 글 `src/data/scenes/draw/*.js`(w1~w4 묶음, first는 견본) |
| 쓰는 기준 | `docs/design/story/dialogue-write-guide.md` |
| 쓰는 사람, 읽는 사람, 옛 선택지를 고치는 사람에게 준 안내 글 | `docs/design/story/dialogue-briefs/write.md`, `read.md`, `label.md` |

## 한 묶음을 쓰는 차례

1. **고르기.** `node scripts/metrics/measure_scene_freq.cjs 0 12 out.json`을 처음 수를 바꿔 넷쯤 나란히 돌려 어떤 장면이 몇 번 뜨는지 센다. `node scripts/metrics/count_draw.cjs 횟수.json`이 새 글 비율과 남은 수를 적는다(횟수.json은 `[["ACT 사건/갈래", 횟수], …]`). 자동으로 지나가는 장면(`src/data/scenes/auto`)은 쓰지 않는다.
2. **자리 만들기.** `src/data/scenes/draw/w5_이름.js`를 빈 틀로 만들고 `v2/index.html`의 `zz_ready.js` 앞에 script 줄을 넣는다.
3. **쓰기.** 비슷한 장면 열에서 열셋을 한 사람에게 맡긴다. 안내 글은 write.md. 장면마다 `node tests/qa/show_draw.cjs 사건/갈래 "처지;처지"`로 펴 읽고 `node tests/checks/check_draw.cjs 사건/갈래`가 「걸린 것 0」이어야 한다.
4. **다른 눈으로 읽기.** 쓰지 않은 사람이 read.md로 읽고 고친다. 가장 많이 나온 문제는 크게 다친 몸으로 뛰고 업는 결과, 어느 판에서만 나온 물건과 말을 다른 판이 받는 것, 돈 셈, 첫 화면에 상대가 누구인지 없는 것이었다.
5. **점검.** check_rules, check_tone, check_mentor, check_actdeep, check_come, check_self, check_choice_use, 그리고 실제 생 마흔여덟쯤.

장면 하나에 쓰고 읽는 데 모두 7만에서 10만 토큰이 들었다(다시 읽은 자료까지 넣은 수).

## 스스로 정한 것

- 선택지는 한 화면에 여섯까지. 물러설 길 하나와 누구나 할 수 있는 길 둘은 늘 남긴다.
- 애정과 혼담의 새 글은 두 사람 모두 스무 살 이상일 때만 뜬다. 부모의 정혼은 스물에서 스물여섯에 오게 늦췄고(`src/engine/relationships/marry.js`), 자식의 혼담도 스물부터 온다(`src/engine/relationships/romance.js`). 길에서 만나는 인연과 연서도 스물부터다(`src/data/events/when_events.js`).
- 장례, 부고, 원수, 숙청 장면에는 우스운 길을 넣지 않았다.
- 이미 나온 줄은 피하되, 그 판에 맞춘 줄이 있으면 되풀이하더라도 그 안에서만 고른다. 그러지 않으면 두 번째 만남에서 사정이 다른 글이 섞인다.

## 알고도 남긴 것

- 나나 상대가 스무 살이 안 되면 옛 애정 장면의 글이 뜰 수 있다(`src/engine/relationships/romance.js`, `src/engine/relationships/bondev.js`의 나이 조건).
- `d_disciple_love`의 틀 이름이 「제자의 연정」으로 남아 있다(`src/data/events/murimbook2.js`). 새 글은 약통과 걱정 이야기뿐이다.
- 결과를 「이튿날」, 「이듬해」의 뒷이야기로 닫는 버릇이 묶음마다 많다. 거절하는 길과 마교 장면은 씁쓸한 끝이 잦다.
- 「나:」의 말씨는 늘 장면의 상대에 맞춰 바뀐다. 동행에게 하는 내 말은 `=`로 적거나 서술로 푼다.
- `tests/checks/check_jianghu_scenes.cjs`는 `jx_fort/assault: 뜨는 자리가 없다`로 걸린다. 넷째 묶음 전부터 그랬다.
- 넷째 묶음(w4)과 쉬운 말로 바꾼 옛 선택지는 PC 화면에서 직접 눌러 보지 않았다. 글과 셈만 점검했다.
