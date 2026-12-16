# 세계 사건·은원 — 남은 일

세계 사건 백육십 종과 은원 장부를 배포한 뒤에 남은 일이다. 사건 규칙은 [v3-world-events.md](v3-world-events.md)에 있다.

## 확인한 것

`node tools/check_worldevents.js 96`은 통과했다. 이 점검은 아직 안 나온 사건을 먼저 부르는 방식으로 돈다. 백육십 종 가운데 백쉰셋 종이 나왔고, 숫자·원시 토큰·조사 오류는 없었다. `--natural`로 실제 게임처럼 돌리면 생 하나에 세계 사건이 열한 번쯤 온다. 마흔여덟 생 동안 백아홉 종이 나왔다. 그 밖에 `test_v3 --unit`, `worldgen_check 40`, `v2_gate 120`(실패 0)을 통과했다.

## 남은 일

**드물게 오는 사건.** 자연 빈도로는 마흔여덟 생 동안 쉰한 종이 한 번도 오지 않는다. 배치물 사건이 가장 적게 나온다(스물두 종 중 열 종). 내 사문의 후계 다툼(`house.arc.heir.pick`·`blood`, `arc.heir.pickSide`)은 세계 층이 정해진 인물이 없는 작은 세력에만 후계 다툼을 만들기 때문에 드물다. 이 사건들을 고치려면 조건을 넓히기 전에 세계 층의 후계 갈등이 큰 문파에도 생겨야 하는지부터 정해야 한다. 그 밖에 드문 뒷일은 `site.later.guideSilence`·`ownerAmbush`, `core.later.suspected`·`informer`, `tie.love.front`이다. 확인 방법: `node tools/check_worldevents.js 96 --natural`.

**한 갈래만 지나 본 사건.** 자연 빈도에서 마흔한 종은 자동 선택이 한 갈래만 골랐다. 다른 갈래의 글과 결과는 사람 눈으로 읽어 보지 않았다. `--dump`로 표본을 뽑아 갈래마다 읽어야 한다. 예를 들어 `house.person.elder.post`의 비무 갈래는 표본 세 번이 모두 같은 패배 글이었다. 이긴 갈래가 실제로 열리는지 확인해야 한다.

**인연 끊기 API.** `data/wev_bond.js`는 세계 사람 사이의 인연을 끊으려고 파일 안에서 `x.W.ties`를 직접 지운다(`pairCut`). 이 일은 `WG.cutTie`로 엔진에 옮겨야 한다.

**화면 확인.** 브라우저에서 한 배 속도로 세계 사건 대화창과 지도 패널의 「은원」 줄을 보지 않았다. 사람 카드(다른 세션의 `engine/relationships.js`)에는 은원 장부(`P.wgTies`)가 아직 이어져 있지 않다. 이 연결은 그쪽 작업과 맞춰서 해야 한다.

**설계 문서.** [v3-world-story.md](v3-world-story.md)에 은원 장부(세계 사람 사이 `ties`, 플레이어 `P.wgTies`)와 세계 사건 층을 다루는 절이 아직 없다.
