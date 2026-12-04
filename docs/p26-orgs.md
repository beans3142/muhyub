# 26단계 — 세력의 체제, 문파 생활, 연애·혼인·집안, 누가 누구인지

Agent-facing. Records what was built, where it lives, and how to measure it.

## 0. User requests (2026-12-03 ~ 12-04)

| # | Request (summary) | Where it is handled |
|---|---|---|
| U1 | Deepen the bond systems: occupation, sect management, sect life, marriage, clans, disciples. In events, the player cannot tell who is who. | §1–§5, §7 |
| U2 | Sect life should be structured, including standing. Design the forms first (great sect, small sect, unorthodox sect, …). Apply them to founding a force. Other factions' structures must also be selectable. | §1, §2 |
| U3 | Bug: a third-generation disciple becomes an elder's last disciple too easily. | §2.4 |
| U4 | Purpose institutions and their heads (각주, 방주, 검주, …). | §1 |
| U5 | Sect income sources. Events from training through to exchanges between factions. | §1, §2.3 |
| U6 | Too many trivial things escalate to extremes. | §6 |
| U7 | Add romance, lovers, affairs and children, not only marriage. | §3 |
| U8 | Siblings sometimes seem not to live together at the start. | §5.3 |
| U9 | Initial bonds reveal too much. Relatives such as the maternal grandfather should be learned through parents or visits. | §5.1, §5.2 |
| U10 | Add 데릴사위 (live-in son-in-law) and forced marriage. | §4 |
| U11 | Depth is too shallow overall: content, more events, traits (e.g. "something to protect"), choices. | §4, §4.6 |

## 1. Forms (`data/orgforms.js`)

`G.ORG_FORMS` defines 13 forms: great, mid, evil, clanJ, clanS, demon, bandit, beggar, escort, info, shadow, guard, league.

Each form has these fields:
- `n` — name.
- `d` — one-line description.
- `promo` — how people rise: 시험, 도전, 지명 or 공적.
- `st` — standing: its name, five words, what raises it, what lowers it.
- `inst` — institutions: id, name, head title, kind, what it does, required rank.
- `income` — income keys into `G.ORG_INCOME` (22 types).
- `exch` — exchange keys into `G.ORG_EXCH` (8 types: spar, envoy, pillTrade, guest, alliance, marriage, turf, tribute).

Institution kinds the engine reads: lib, law, train, arms, pill, out, money, elder, guard, intel, faith. An `arms` institution takes its name from the faction's main weapon (`{병}각` / `{병}주`, for example 검각 / 검주). In a Buddhist sect, train maps to 나한당.

Other pieces:
- `G.orgFormOf(f)` maps a faction to a form by `lad`, `t` and `prestige`. `f.form` overrides it.
- `G.ORG_FOUND` lists the forms each founding kind may take: 문파 → mid / great / evil; 방회 → evil / beggar / info; 산채 → bandit; 상단 → escort / clanJ; 교단 → demon.

Summary (form · promotion · standing · institutions):
- 대문파 · 시험 · 문중 평판 · 장경각, 계율원, 전공원, {병}각, 약당, 외당, 재무전, 장로원
- 중소 문파 · 시험 · 문중 평판 · 서각, 연무청, 약방, 외원
- 사파 문파 · 도전 · 무리 안의 체면 · 형당, 혈전대, 외당, 비고, 독방
- 정파 세가 · 지명 · 가문 안의 신임 · 원로회, 무사대, 총관부, 가전 서각, 약원, 상단
- 사파 세가 · 지명 · 가문 안의 신임 · 원로회, 사병대, 총관부, 가전 서각, 뒷방
- 마교 · 도전 · 교 안의 위세 · 신전, 형당, 혈영대, 비전각, 호법원, 외당
- 산채·수로채 · 도전 · 무리 안의 체면 · 행동대, 망루, 장물 창고, 군사막
- 개방 · 공적 · 방 안의 신망 · 분타, 집법, 전공, 협행대
- 표국 · 공적 · 표국 안의 신용 · 표행대, 장방, 마방, 연무장
- 정보 단체 / 살수 조직 / 관부 / 무림맹 · all 공적

## 2. Sect life (`engine/orgs.js`, `LIFE.ORG`)

### 2.1 Institution heads

- `ORG.head(P, f, x)` creates a named head for each institution. It stores the head in `P.orgCast[fid].heads`, so the same person stays in the seat.
- If the player already knows someone from that faction who fits the seat, that person takes it.
- Heads retire at 72. When the seat changes, the change is announced to members.
- `touch()` introduces the faction and meets the head as `윗사람`.

### 2.2 Standing

- Stored in `P.member.st` (0–100, default 30). Change it with `ORG.st(P, d, why)`. `ORG.stWord` gives the word for the current value.
- Promotion gate in `promote()` (life.js): `ORG.promoteOk(P, next, len)` requires `st >= 10 + 60·next/(len−1)`. A forced promotion skips the gate.
- Promotion check bonus: `ORG.promoteBonus` = `(st − 40) / 4`.

### 2.3 Yearly flow (`ORG.year`, January hook in life.js after `SECT.year`)

1. Retire old heads.
2. If the player has no institution, they choose one (`pickInst`). The list shows each head's name. Under age 14 the institution is assigned automatically.
3. At rank ≥ ceil(len·0.55), the player becomes head of their institution. `rankName` then shows `기관 수장`.
4. After 5 years the player may transfer.
5. One event per year, rolled in this order:
   - 15%: seat event. A 도전 form gives a duel; a 지명 form gives an appointment by the head.
   - 20%: exchange event. A guest from a nearby faction comes; spar uses `fight` with spar rules.
   - 25%: income event. The moral income types are farm, protection, usury, toll, tribute, plunder and offering; every other type uses a generic income event.
   - Otherwise: an event for the institution's kind.

### 2.4 Founding and the elder heir

- **Founding (`ORG.pickForm`):** offers the base forms for the founding kind. It also offers "○○의 체제를 본뜬다" for each known faction whose form fits that kind. This covers "other factions' structures selectable" (U2). The result is stored in `P.force.form` / `P.force.model`.
- **Own-sect hall names:** `ORG.hallText` renames sect.js halls (집법당, 전공당, 약당, 외당, 장경각) to the chosen form's institutions.
- **장로의 후인 (U3):**
  - Requires standing ≥ 55 on top of the old conditions.
  - The elder is now someone the player already knows. Candidates are a same-faction bond aged 55 or more, above the player's realm, whose role or title contains 장로, 각주, 원주, 당주, 전주 or 수좌. If there is none, the head of the faction's elder or lib institution is used. A random elder is the last fallback.
  - The text says why the elder noticed the player, using the elder's last log entry.
  - The elder's bond adds bond/5 to the check.

## 3. Romance and children (`engine/romance.js`, `LIFE.LOVE`)

- **Event sets by situation:**
  - CRUSH (마음에 둔 사람): 같은 길, 감싸 주기, 선물.
  - LOVER (정인): 연적, 집안의 반대, 밀회, 정표.
  - MARRIED: 처가의 부탁, 오래 비운 집, 부부 싸움.
- **Affairs:**
  - `temptation()`: an old ex or a new person. The yearly chance is ×2.5 with 정 없는 혼인, and ×0.6 with 지킬 것이 있는 몸 when the spouse's bond is ≥ 40.
  - `found()`: 30% yearly discovery. `doubt()`: suspecting the spouse. No killing; it ends in words, tears or separation.
- **Children:** stages 돌잡이 (1), 열병 (2–6), 반항 (13–16), 자식의 정인 (17–28), then grandchildren (`손주`).
- **Match offers:** an exchange with a clan can leave `P.matchOffer`, which becomes a 혼담 ask.
- **Guards against bigamy:** `wed()` refuses while a living spouse exists, and refuses kin. A second 배우자 relation while a spouse is alive is turned into 정인.

## 4. Household (`engine/marry.js`, `LIFE.HOUSE`)

State lives in `P.hh`. `P.house` is the older inheritance-wealth object; do not reuse it. `H.year` is the January hook, run after `LOVE.year`.

### 4.1 Traits from relationships

These are pushed into `TRAITS_LIFE`. `upkeep()` adds and removes them every year.

| Trait | Effect | Gained | Lost |
|---|---|---|---|
| 지킬 것이 있는 몸 | 지킨다 / 막아선 / 식구 checks +15, 피신 +10, 결단 +5; see §4.6 | living spouse or child under 15 | neither remains |
| 데릴사위 | 처가 +10, 장사 +5 | entered the wife's house | left it or inherited |
| 정 없는 혼인 | 결단 −5; temptation ×2.5 | forced or arranged marriage (always if a lover was given up, otherwise 50%) | spouse bond reaches 50 |
| 집안의 기둥 | 생업 +10, 흥정 +5, 결단 +5 | father dies while the player is 15+ and the mother or a younger sibling remains | — |
| 효성 | 설득 +5, bond start +3 | a parent dies within 4 years of being nursed (`careY`) | — |
| 불효의 한 | 결단 +5, 수련 ×0.97 | a parent dies within 3 years of being left while sick (`leftY`) | — |
| 집안을 이은 사위 | 처가 +15, 생업 +10 | inherited the wife's house | — |

### 4.2 데릴사위

**Male player.** Conditions: unmarried, age 18–32, poor or little known. 5% per year, once per life.
- The offer comes from a household with no son: a clan branch, or a rich house with a stated trade.
- Options:
  - Accept: the first son takes the house's surname. Wealth +3. The player's father's bond −10.
  - Ask that the first son keep the player's surname: 언변 check. Pass: married without that clause. Fail: the match ends.
  - Refuse.
- State `P.hh.ux = { sur, house, fa, face, clause, sonDone }`. `face` is the house's regard for the player, 0–100.

**Yearly while living with the wife's family (`uxYear`):**
- **아이의 성:** when the first son is born and the clause holds.
  - Keep the promise: the son is renamed to the house surname. face +15.
  - Insist on the player's own surname: face −20 and the father-in-law's bond −25.
  - `H.kidSurname` hooks the child-birth line in life.js.
- **장인의 임종:** the father-in-law is 70+, or 10 years have passed (30% per year).
  - face ≥ 60: the player inherits.
  - Otherwise a clan rival disputes it. Options: withdraw with the wife's share, argue (언변 with a face bonus), or leave it to the wife (outcome depends on her bond).
- **처가의 눈칫밥** (years 1–4): laugh it off, answer with skill (무공 or 생업), or retort (the in-law keeps a grudge).
- **장인의 시험:** settle it honestly (지략), squeeze extra for the house (align −5), or settle leniently (align +4).
- **처가를 나올까** (face < 20 and 3+ years): leave with the wife if her bond ≥ 45.

**Female player whose family has no son** (`inMateAsk`; age 16–24, father alive, 8% per year):
- The father brings in a live-in husband.
- Options: obey (may give 정 없는 혼인), ask to bring in the player's lover instead (의지 check), or refuse.
- Afterwards `P.hh.inMate = true`, so children take the player's surname.

### 4.3 Forced marriage

Every arranged match has a stated cause.

- **정혼** (parents alive, age 15–20, 7% per year, once). Cause is one of: a life debt to a friend, a promise between grandfathers, or a family debt.
  - Options: obey; ask for one year (the betrothed visits meanwhile and their bond rises); confess a lover (의지, +10 difficulty for a life debt); run away (with the lover, a wedding without blessing).
  - A failed confession or the one-year delay sets `betroth.until`. The next year brings **정혼의 결판**, where a failed confession means eloping.
  - Eloping: parents' bond −25 and the player moves away. 3+ years later comes **고향에서 온 기별** (a parent is sick): go and kneel (reconcile), send a letter, or stay away (sets `leftY`).
- **빚 문서** (house wealth level 0; the player is a woman aged 15–22 or has a sister of that age; 6% per year, once). A local landlord wants her as a concubine in place of the debt.
  - Options: pay 8 냥 now or within a year; negotiate (언변, 2 years); fight the landlord's men (realm ≥ 2); accept.
  - When the deadline passes, `debtDue` checks the money.
  - Winning the fight sets `P.flags.lordFoe`. The next year brings **토호의 앙갚음**: the landlord has the magistrate jail a family member. Options: confess and expose him (언변), bribe, or settle it at night (realm ≥ 3).
- **사문이 정한 혼인** (member with rank ≥ 1, age 18–35, 5% per year, once). The partner comes from a nearby clan or orthodox faction.
  - Obey: standing +10, reputation with the partner faction +15.
  - Confess a lover: exempt if standing ≥ 60 or a 언변 check passes; otherwise standing −8.
  - Refuse: standing −12.
- **탐내는 자** (has a lover, little fame, 5% per year, once). The magistrate's son, a landlord's son, or a powerful family's nephew wants the lover.
  - Options: marry quickly (his grudge sets `lordFoe`); confront him (위협 or 언변); leave town together; give the lover up (gives 그리움).

**Blocked cases:** no new match offers to a married player, a Buddhist monk, or a member of a sect whose rules include 혼인 금지 (except 객경).

### 4.4 A marriage begun without love (`spouse.forced`)

- **First child:** the spouse's bond +12, and the line "처음으로 나를 보고 웃었다".
- **각방:** open up (풍모), keep the line, or stay out (affair risk).
- **상대의 옛사람:** ignore it; talk it through (언변, bond +16); let them go (the marriage ends amicably, rel `옛 배우자`).
- **끝내 남남** (8+ years, bond < 20): separate, or stay together out of duty.
- **When bond ≥ 50:** 정 없는 혼인 is removed and `forced` is cleared, with a closing line.

### 4.5 Relatives and aging parents (`kinYear`)

- **부고:** a relative aged 68+ dies with yearly chance (age − 62)·2%.
  - If the player only heard of them, or is under 12, there is a news line only.
  - Otherwise: go and mourn, send condolence money, or stay away.
  - A paternal grandfather's death, while an elder uncle is alive, sets `estate`.
- **할아버지가 남긴 땅:** take the father's side, calm the uncle (언변), or stay out.
- **찾아온 친척** (age 22+, wealth ≥ 6, 12%): lend 4, give 1, or refuse. Three years after a loan, the relative repays with interest (60% if their bond ≥ 30), or never repays.
- **앓는 부모** (parent aged 58+, player 18+, 15%):
  - Nurse them: standing −3 for a member; sets `careY`; 40% the parent dies in the player's arms.
  - Send medicine money.
  - Cannot go: sets `leftY`; 35% the parent dies within three months.

### 4.6 지킬 것이 있는 몸 in choices

In `realmGap` (life.js), when the opponent is two realms or more above the player:
- The text adds that the face of the person waiting at home comes to mind.
- "고개를 숙인다" costs no fame, and the line says nobody mocks a family man for backing down.
- "틈을 봐 달아난다" gets +10 on its 순발 check.

## 5. Gradual family reveal and who-is-who

### 5.1 At birth

- The birth log prints only the parents' names (`birthFamily`).
- Temper and likes come through the know level. For family, `LIFE.knowOf` uses `famKnow`, a floor by the player's age (3 → 2, 7 → 3, 12 → 4), and `famCap`, a ceiling (under 3 → 1, under 7 → 3, under 12 → 4).
- The parent's story (`backstory`) is told in `parentTales` from age 6 (30% per year). It is copied to `par.past`, which feeds the 사연 row.
- npcProse fixes:
  - The grammar bug "푼고" is fixed.
  - "하는 일" no longer shows 아버지 or 형제자매. Parents get the origin trade (`P.origin.n` without "의 집 / 의 자식"); adult siblings get "○○ 일을 거든다".
  - A 경지 phrase ending in the role word becomes "사람".

### 5.2 Relatives (`kinTales` in life.js)

- **Hearing about them:** from age 5 to 16, 20% per year, at most 4 relatives. A parent mentions one of 외할아버지, 외할머니, 할아버지, 할머니, 큰아버지, 고모, 외삼촌 or 이모, with name and town.
  - The relative is stored with `kinOf`, `heard`, know 1 and rel `친척`.
  - Grandparents are already dead 35% of the time and are known only from a memorial-day line.
- **Visiting:** from age 7, not living at a sect, 25% per year, with the linked parent. This is the first meeting: bond +15, know 2, log "처음 뵙다".

### 5.3 Siblings apart (U8)

- Measured: 0 / 22 siblings lived apart through age 40, in 10 lives.
- The likely cause was greetings. A sibling living with the player got peer lines such as "오랜만이네" and "얼굴 보기 힘들다".
- Fix: `HOME_VOICE` in bondev.js gives parent and sibling lines for home life when the relative shares the player's place and the player is not settled at a sect.

### 5.4 UI (`index.html`)

- **Ask who-line:** `이름 · 관계 · 직함`, built by `whoTail` with `ORG.relWord`. Kin words come from `kinWord`; a relative shows its role.
- **Note above the question:** `whoNote` shows `ORG.whoNote` once per ask (cached in `q._note`). It introduces someone on first appearance, or recalls them after 3+ years apart.
- **인연 tab:** grouped by `ORG.groupOf` into 집안, 마음, 사문·소속, 내 사람, 강호. Know dots use `LIFE.knowOf`.
- **세력 tab:**
  - My faction's form, description and promotion method.
  - Standing value, word, and what raises or lowers it.
  - Each institution with its head (or "아직 모른다"), what it does, and the player's own seat.
  - Income and exchange.
  - 집안 처지 (`HOUSE.status`): 데릴사위 face and clause, live-in husband, loveless marriage bond, betrothal deadline, debt deadline.
  - A collapsible "아는 세력의 체제" list.

## 6. Escalation gate (U6)

- `ORG.grudgeGate`, called from the rel branch of `applyFx` in life.js.
- `rel:원수` needs grave context: hurt 중상 or 위중, a death, big infamy, or a saga / 숙명 / 연계 event. Alternatively, `npc.grudge ≥ 2` from earlier slights.
- Otherwise the effect becomes `grudge++` with the line "앙금이 남았다".
- New household events set `grudge` directly and never create 원수 out of nothing.

## 7. Measurements and checks

- `node tools/check_house.js`: runs every branch of each household arc (90 runs). It fails on runtime errors and on text containing undefined, NaN, [object or a raw josa pair. Current result: 0 failures.
- Natural frequency (60 lives to age 50, random picks):
  - Events: 앓는 부모 15, 각방 11, 정혼 9, 찾아온 친척 6, 부고 5, 정혼의 결판 4, 상대의 옛사람 4, 탐내는 자 3, 고향에서 온 기별 3, 아이의 성 2.
  - Traits: 지킬 것이 있는 몸 22, 집안의 기둥 4, 데릴사위 2, 정 없는 혼인 2, 효성 2, 불효의 한 1.
  - Bigamy: 0.
- Who-line sample (6 lives to age 45): 547 asks, 305 with a person. 163 of those had no relation, mostly strangers outside `P.bonds`, which show `이름 · 직함`. 68 got an intro or recall note.
- Regression: check_startup, check_family_economy, check_fit_events, check_coherence, check_story, check_flow — see HANDOFF for the latest run.

## 8. Not done / known gaps

- 사문 정략혼, 빚 문서 and 데릴사위 are rare in natural runs (once-per-life gates and 5–8% rolls). They are verified by check_house, not by frequency.
- Relatives age and die only through `kinYear`. Other NPCs' aging deaths are unchanged.
- Parents' and siblings' know level is still raised by every shared event (`know()`). `famCap` only caps it during childhood.
- No browser screenshot. The preview pane was hidden, so the 세력 tab and 인연 tab were checked by calling `tForce()` / `tBonds()` inside the page with an engine-built 30-year-old member. Both rendered with no console errors.
