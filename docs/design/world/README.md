# 세계 설계 지도

세계에 대한 설계 문서가 어디에 무엇을 정해 두었는지 찾는 곳이다. 만들 때 지킬 것은 [움직이는 세계 규칙](../../rules/world.md)에 있다. 실제 동작은 코드가 근거다.

## 어디를 볼까

| 알고 싶은 것 | 먼저 볼 문서 | 이어서 |
|---|---|---|
| 사람이 왜 나를 찾아오나 | [사람의 판단과 문파의 한살이](minds-and-sects.md) | [주연 128명](v2-leads.md) |
| 교, 맹, 련이 무엇을 노리나 | [전쟁을 움직이는 사람들](war-minds.md) | [세력의 짜임과 땅](v2-forces.md) |
| 고을이 어떻게 넘어가나 | [전쟁을 움직이는 사람들](war-minds.md) 11절 | [땅과 고을](land.md) |
| 1504년부터 1533년까지의 흐름 | [새외 정복부터 2차 무림대전까지](era-1504-1533.md) | [무림의 멸망과 항쟁](murim-fall.md) |
| 1490년부터 150년의 뼈대 | [고정 세계](v2-world-150.md) | [시뮬레이션 원본](v2-world-150-seed.md) |
| 마을, 길, 장터, 지도 | [생활권과 오가는 삶](neighborhood.md) | [난 마을](village.md), [길과 이동](journey.md) |
| 내가 세운 문파 | [내 세력의 터와 건물](my-hall.md) | [사람의 판단과 문파의 한살이](minds-and-sects.md) 2절 |
| 이름 없는 문파들의 갈등과 은원 | [사람이 일을 만든다](v3-world-story.md) | [세계 사건 형식](v3-world-events.md) |
| 문파 하나의 사람과 자리 | [편제표](v2-org-charts.md) | [기관과 부대의 이름](v2-sect-units.md) |

## 층과 지금의 모습

| 층 | 규칙 | 설계 | 자료와 엔진 | 게임에 있는 것 |
|---|---|---|---|---|
| 사람 | [사람의 판단](../../rules/people.md) | [minds-and-sects](minds-and-sects.md) 1·4·5절 | `v2/data/mind.js`, `mind_deeds.js`, `mind_homes.js`, `mind_roam.js`, `v2/engine/systems/mind.js` | 정파 산문에서 자란 생의 동문이 소임 일곱과 바람 여섯을 품고 거는 일 열(바람으로 여덟, 소임으로 둘), 강호 한 바퀴. 산문 밖의 집 일곱에는 일이 열일곱 있다. 동문 둘이 나 없이 다투는 일은 `v2/data/tales.js`에 있다 |
| 소식 | [소식](../../rules/news.md) | [minds-and-sects](minds-and-sects.md) 5절 | `engine/world/worldlife.js`, `v2/engine/activities/boon.js`, `hearsay.js`, `v2/data/tales.js`, `v2/engine/world/tales.js` | 문파 갈등의 겉과 속, 영약 소문, 땅의 소문. 고을과 문파의 장면에서 내가 한 일은 본 사람에게서 시작해 먼 곳까지 번진다. 다른 사건의 일은 아직 번지지 않는다 |
| 세력 | [세력의 판단](../../rules/force.md) | [war-minds](war-minds.md) 2~8절 | `v2/data/front.js`, `v2/engine/world/front.js`, `v2/data/world.js` | 첫 무림대전 동안 교, 맹, 련이 사람의 성격대로 수를 고르고 큰 사건은 조건이 차야 난다. 1518년 뒤의 큰 사건은 정한 해에 난다 |
| 고을 | [고을이 넘어가는 과정](../../rules/town.md) | [war-minds](war-minds.md) 11절 | `v2/data/front_sits.js`, `v2/engine/world/front.js`, `frontev.js` | 첫 무림대전에 걸린 고을이 여섯 단계를 밟고 단계와 땅에 맞는 장면 스물넷이 온다. 그 뒤의 전쟁은 한꺼번에 바뀐다 |
| 문파 | [문파의 한살이](../../rules/sect.md) | [minds-and-sects](minds-and-sects.md) 2·3절 | `v2/data/houses.js`, `house_sits.js`, `v2/engine/world/house.js`, `hall.js`, `engine/world/worldgen.js` | 작은 문파가 맨손, 분가, 속가, 무릎, 물려받음의 다섯 길로 서고 닫히고 다시 선다. 내 문파는 가르칠 사람만큼 커진다. 장면 스물 |

## 서로 어긋날 때

1. 사용자가 가장 최근에 정한 것이 이긴다.
2. 1504년부터 1533년까지는 [era-1504-1533](era-1504-1533.md)과 [murim-fall](murim-fall.md)이 [v2-world-150](v2-world-150.md)보다 새것이다. 첫 무림대전(1509~1517년)은 새 연표를 따르고, 그 뒤는 코드(`v2/data/world.js`)가 아직 앞의 연표를 따른다. 두 문서가 정한 새 사건은 코드에 들어간 것만 게임에 있다.
3. 세력의 자리와 사람 수는 [v2-scale](v2-scale.md)과 [v2-org-charts](v2-org-charts.md)를 본다.
4. [v3-world-story](v3-world-story.md)와 [v3-world-events](v3-world-events.md)는 지금 도는 세계 층의 설계와 형식이다. 나머지 `v3-world-*` 세 문서(요구, 지도 디자인, 기술)는 2026-12-16에 지도를 만들 때의 기록이다.
5. 검사가 정해 둔 연표와 새 설계가 부딪치는 곳은 [움직이는 세계 규칙](../../rules/world.md)의 표에 있다.

## 문서를 더할 때

- 새 문서를 만들기 전에 위 표의 문서에 절을 더할 수 있는지 본다.
- 규칙은 `docs/rules/`에, 까닭과 갈래는 여기에, 다른 게임에서 배운 것은 `docs/research/`에 적는다. 같은 규칙을 두 곳에 쓰지 않는다.
- 게임에 들어간 것이 생기면 위의 「게임에 있는 것」을 고친다.
