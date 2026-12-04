# 28단계 — 주변 인물의 흐름: 처지에 따라 멀어지고, 함께 나서고, 이름으로 묶인다

Agent-facing. This doc covers the design (sources first), then the build notes and measurements (§6–§7).

## 0. User request (2026-12-04)

The cast around the player should change with the player's position.
- Joining a sect can cut off news from the parents. 입산(본산)제자 and 속가제자 differ, and each sect differs.
- People should naturally travel together.
- Sect peers can be called by a group name such as "○○오검".
- Titles such as 대제자 should appear.
- Learn the genre's clichés first.

## 1. What the sources say (2+ works / genre-wide entries only)

Sources: `sources/namu/` (local, gitignored).

- **본산제자 vs 속가제자** (나무위키 '문파', '사형제 명칭', '구파일방'):
  - 본산제자 train and live at the mountain all their lives; they are the sect's core.
  - 속가제자 live outside the mountain, pay donations, may only lend their name, and are freer from rules such as marriage bans.
  - Strongly religious sects (소림, 아미) require 출가 for full training. That is why 속가 exists there.
  - Described as a genre cliché across many works, not one title.
- **대제자 / 장문제자** ('사형제 명칭'): the disciple chosen to lead the sect later, picked on both skill and 인망. 직전제자 is separate (a teacher's personal heir). Existing code already keeps generation separate from status (`DISC_LV`, memory `muhyub-generation-titles`).
- **Group names** for one generation's standouts:
  - 종남칠걸 (군림천하).
  - The 화산 group of five swords (화산귀환).
  - The genre-wide `O룡O봉` naming for 후기지수 ('용봉지회', with 신룡 / 검룡 / 독봉-style personal names).
  - The pattern is "sect short name + number + 검 / 걸 / 협 / 룡 / 봉". No single work's actual name is copied; names are generated from the faction's own short name.
- **후기지수:** the generic term for rising young martial artists ('무협물_용어', '용봉지회').
- **하산 / 강호행 with sect brothers** (화산귀환 episodes, 군림천하 일대제자 arcs, genre-wide): the sect sends a few disciples down together. Companions form from shared orders, not random strangers.
- **의형제** ('의형제'): formed by shared belief and deep closeness, sometimes with a ritual. Already in the game (`bondev`, `ties`).
- **Leaving home cuts ties gradually.** The child who enters a mountain sect hears from home only by letter or at festivals. Coming home years later shows how much changed. This homecoming structure appears in 화산귀환 and many 재건물 / 입문물.

Rejected as single-work only: specific sect revival plots, specific named groups.

## 2. Contact model (`n.contact`)

Each living bond gets one contact state per year:

| State | Meaning | Effect |
|---|---|---|
| `near` | lives where I live, or travels with me | normal |
| `visit` | different place, but we meet now and then | normal |
| `letter` | letters only | bond −0.5/yr above 40; their life changes arrive by letter about half the time |
| `lost` | no news | bond −2/yr (family floor 25, others 0); their changes pile up unseen |

What decides it:

- **Same place, or travelling with me:** `near`.
- **Settled at a mountain sect** (`settledIn`), by the sect's form and rules:
  - 불 (출가): family `lost`. Leaving the secular world is the point.
  - great: family `letter`. A festival leave is allowed about once in 3 years.
  - mid: family `letter`. Festival leave most years.
  - evil / demon: family `lost`. Joining a cult cuts the old life.
  - bandit: `letter`, rarely sent ("산채에 들었다는 말을 집에 못 했다").
  - beggar / escort / info / guard / shadow / league: `letter`.
  - Clan members: their family is the clan, so `near`.
- **속가제자 / 객경 / 고용:** live outside, so family keeps its old state.
- **Roaming** (`roamUntil`): family `letter` if bond ≥ 40, otherwise `lost`.
- **In closed-door training** (`P.closed`): everyone `lost` for that time.
- **Friends and others away from me:** `letter` if bond ≥ 40, otherwise `lost`.

When the family's state changes, one grouped line is printed for that year, for example "산문에 든 뒤로 집과는 서신만 오간다" or "출가한 몸이라 집 소식이 끊겼다".

## 3. Life goes on offscreen (`n.away`)

Bonds that are not `near` keep living. Each year:

| Who | Chance | Change |
|---|---|---|
| Sibling, 18–28, unmarried | 15% | marries |
| Sibling, 20+ | 5% | moves to another town (home changes) |
| Parent, 60+ | once | grows old (back bent, hair white) |
| Friend | 8% | moves away |
| Friend | 10% | marries |

- `letter`: half of these arrive at once as a short news line.
- `lost`: they pile up in `n.away` and are told all together at the next reunion.

## 4. Reunions

- **귀향** (homecoming): the player is in the family's town, has been away 3+ years, and changes are pending.
  - One ask lists what changed.
  - Options: stay a few days (family bond +8), one night (+3), or turn back at the gate (−5; only when estranged).
- **명절 말미** (festival leave), for 본산제자 whose sect allows it:
  - Go home: news is told, family bond +6, standing −1.
  - Stay and train: standing +2, family bond −2.
- **옛 동무를 다시 만나다:** a lost friend from childhood, 6+ years apart. Either they live where the player now is, or a small yearly chance. Their offscreen changes are told, the bond reconnects, bond +5.

## 5. Companions, 대제자, group names

### 5.1 Natural companions

- When a sect sends the player out ("사문의 심부름" or "사문의 명으로 강호에"), a same-generation peer, or a member of the player's group, goes along.
- They become the existing companion (`P.comp`, `depth.js` / `bondev.js` systems) without an ask. A line says who came.
- When the roam ends, the companion returns to the mountain.

### 5.2 대제자

- Conditions: settled 본산제자 of a `sect`-ladder faction, age 18–35, rank ≥ 2, not yet decided this life. 10% per year.
- Rival: the strongest same-faction peer within 8 years of age and at most one realm above the player; otherwise a new senior is introduced.
- Options:
  - Ask to settle it by a sparring match (`fightAsk` spar). A win makes the player 대제자.
  - Leave it to the elders. Score: standing + realm·10 + fame stage·5, against the rival's 25–60 + realm·10.
  - Yield to the rival: the rival's bond +20, the player's standing +5 (인망).
- The player as 대제자: `m.disc = '대제자'`, standing +10, a line. Later, yearly 대사형 events:
  - A junior's offence: cover it or report it.
  - Teaching the juniors.
- The rival as 대제자: `n.title` gets the 대제자 title. Later the rival may ask the player for help.

### 5.3 Group name ("○○N검")

- Conditions: member of a sect or clan, age 16–30, realm ≥ 2, at least one same-faction peer. Trigger: a tournament win, fame stage ≥ 1, or 6% per year at realm ≥ 3. Once per life.
- Members: the player plus the top peers. If short, peers are added and introduced as 동문, up to a group of 3. Size N is 3, 4, 5 or 7, at most the available count.
- Name: faction short name (drop 파 / 문 / 세가 / 궁 / 곡 / 방) + number word (삼 / 사 / 오 / 칠) + word:
  - 정파 sword sect: 검.
  - Other 정파: 걸 or 협.
  - An all-female group: 봉.
  - 사파: 귀.
  - 마교: 마.
- Stored in `P.flags.group = { n, ids, y }`. Each member's `title` is prefixed. Fame +8; bonds among members +10.
- Follow-ups:
  - A member dies: "N검이 N−1검이 되었다".
  - One meeting with another sect's group: a spar by group leaders, for fame.
  - Group members are first in line as companions.

## 6. Build notes

- Code: `engine/circle.js` (`LIFE.CIRCLE`), loaded after `engine/marry.js`.
  - January hook `CIRCLE.year` runs after `HOUSE.year`.
  - The sect send-off options in life.js call `CIRCLE.sendOff(P, kind)`.
- UI:
  - 인연 card shows the contact state and years since last seen.
  - 세력 tab shows the group name, members and 대제자.
- Test: `node tools/check_circle.js`.

## 7. Build changes from the design

- 명절 말미 needs a living parent outside the mountain. Gap: great 3 years, mid 2 years; 30% chance once the gap has passed. The first version (yearly 50%) fired 662 times in 240 lives.
- 옛 동무 happens once per friend (`n.reunited`). The random chance is 2% per year, plus whenever the friend lives where the player is.
- In closed-door training (`P.closed`) the January hook does not run, so nothing changes that year. The next year recomputes contact, and years-since-seen keep counting.
- A sick parent's news (`marry.js` 앓는 부모) does not arrive while the parent's contact is `lost`.
- Long faction names are cut to their first two characters for the group name (검객문하 → 검객).
- A group shrinks by one number word when a member dies (삼검 → 쌍검). Below two, the name is dropped and `P.flags.group.gone` keeps the old name.
- `engine/marry.js` `npc()` now clamps realm to ≥ 0. A band below the player produced realm −1, which showed "undefined" on the 인연 card.
- Not built: the companion "met three times on the road" rule.

## 8. Measurements (`node tools/check_circle.js`, 240 auto lives, seeds 1000–1239)

- Branch runs: 27, failures 0. Errors 0, bad text 0.
- Family contact at death: letter 495, near 203, lost 117, visit 108.
- Events: 명절 말미 243, 귀향 5, 옛 동무 49, 동문 동행 58.
- 대제자 decided in 45 lives (player 10, rival 35).
- Group names in 45 lives, for example 신의삼검, 무이삼검, 오독사귀, 숭산사검, 모산사검, 검각쌍검.
- Regressions: check_house, check_startup, check_family_economy, check_fit_events, check_coherence, check_story and check_flow pass. check_coherence "dead person shown alive" lines: 18 with circle.js, 26 without, so no regression.
- `check_house.js` now strips NPC names before the raw-josa test. Names ending in 이 (초아이가, 조서이가) were false positives.
