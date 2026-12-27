# 코드·데이터·도구 지도

자동 생성. 입력은 Git 추적 파일이며 생성 KB와 공급자별 스킬 진입점은 제외한다. 정적 로드·참조를 기록하며 완전한 호출 그래프가 아니다.

런타임 지문: `26be62dd8bd66472eaa5761d1cf9b695bb88739e7fd8ebb131f1b7f20d2b0167`

## 도메인별 핵심 경로

### 공용 기반·난수

| 종류 | 경로 |
| --- | --- |
| sources | [src/engine/core/random.js](../../../src/engine/core/random.js) |
| documents | [docs/kb/architecture.md](../../../docs/kb/architecture.md) |
| documents | [docs/rules/repository.md](../../../docs/rules/repository.md) |
| tools | [tests/checks/check_random.cjs](../../../tests/checks/check_random.cjs) |

### 생애와 일정

| 종류 | 경로 |
| --- | --- |
| sources | [src/engine/life.js](../../../src/engine/life.js) |
| sources | [src/engine/events/depth.js](../../../src/engine/events/depth.js) |
| sources | [src/engine/events/flow.js](../../../src/engine/events/flow.js) |
| sources | [src/engine/world/journey.js](../../../src/engine/world/journey.js) |
| sources | [src/engine/world/site.js](../../../src/engine/world/site.js) |
| documents | [docs/phases/p10-engine.md](../../../docs/phases/p10-engine.md) |
| documents | [docs/phases/p17-depth2.md](../../../docs/phases/p17-depth2.md) |
| documents | [docs/phases/p18-flow.md](../../../docs/phases/p18-flow.md) |
| documents | [docs/design/world/journey.md](../../../docs/design/world/journey.md) |
| documents | [docs/design/world/land.md](../../../docs/design/world/land.md) |
| tools | [tests/checks/check_event_expansion.cjs](../../../tests/checks/check_event_expansion.cjs) |
| tools | [scripts/simulations/v2_story.js](../../../scripts/simulations/v2_story.js) |

### 세계와 V2 연표

| 종류 | 경로 |
| --- | --- |
| sources | [src/engine/world.js](../../../src/engine/world.js) |
| sources | [src/engine/v2.js](../../../src/engine/v2.js) |
| sources | [src/data/world/world.js](../../../src/data/world/world.js) |
| sources | [src/data/characters/people.js](../../../src/data/characters/people.js) |
| sources | [src/data/characters/leads.js](../../../src/data/characters/leads.js) |
| sources | [src/data/characters/peers.js](../../../src/data/characters/peers.js) |
| sources | [src/data/characters/relations.js](../../../src/data/characters/relations.js) |
| documents | [docs/design/world/v2-world-150.md](../../../docs/design/world/v2-world-150.md) |
| documents | [docs/design/world/v2-forces.md](../../../docs/design/world/v2-forces.md) |
| documents | [docs/design/world/v2-cast-150.md](../../../docs/design/world/v2-cast-150.md) |
| documents | [docs/design/world/v2-lives.md](../../../docs/design/world/v2-lives.md) |
| documents | [docs/design/world/v2-scale.md](../../../docs/design/world/v2-scale.md) |
| documents | [docs/design/world/v2-sect-units.md](../../../docs/design/world/v2-sect-units.md) |
| documents | [docs/design/world/v2-clans.md](../../../docs/design/world/v2-clans.md) |
| documents | [docs/design/world/v2-mid-sects.md](../../../docs/design/world/v2-mid-sects.md) |
| documents | [docs/design/world/v2-sapa.md](../../../docs/design/world/v2-sapa.md) |
| documents | [docs/design/world/v2-regions.md](../../../docs/design/world/v2-regions.md) |
| tools | [tests/checks/v2_gate.js](../../../tests/checks/v2_gate.js) |
| tools | [scripts/metrics/v2_mainstream.js](../../../scripts/metrics/v2_mainstream.js) |
| tools | [scripts/metrics/show_v2_adjacent.js](../../../scripts/metrics/show_v2_adjacent.js) |

### 사건·관찰·후속

| 종류 | 경로 |
| --- | --- |
| sources | [src/engine/events/foresee.js](../../../src/engine/events/foresee.js) |
| sources | [src/engine/events/scene.js](../../../src/engine/events/scene.js) |
| sources | [src/engine/events/chain.js](../../../src/engine/events/chain.js) |
| sources | [src/engine/events/stakes.js](../../../src/engine/events/stakes.js) |
| sources | [src/engine/activities/arcs.js](../../../src/engine/activities/arcs.js) |
| sources | [src/engine/activities/evtax.js](../../../src/engine/activities/evtax.js) |
| sources | [src/data/events/arcs.js](../../../src/data/events/arcs.js) |
| sources | [src/data/world/camps.js](../../../src/data/world/camps.js) |
| sources | [src/data/events/evtax.js](../../../src/data/events/evtax.js) |
| sources | [src/data/events/eventbook.js](../../../src/data/events/eventbook.js) |
| sources | [src/data/events/factpatch.js](../../../src/data/events/factpatch.js) |
| sources | [src/data/events/factpatch4a.js](../../../src/data/events/factpatch4a.js) |
| sources | [src/data/events/factpatch4b.js](../../../src/data/events/factpatch4b.js) |
| sources | [src/data/events/factpatch4c.js](../../../src/data/events/factpatch4c.js) |
| sources | [src/data/events/factpatch4d.js](../../../src/data/events/factpatch4d.js) |
| sources | [src/data/events/v2book_a.js](../../../src/data/events/v2book_a.js) |
| sources | [src/data/events/v2book_b.js](../../../src/data/events/v2book_b.js) |
| documents | [docs/v2-event-types.md](../../../docs/v2-event-types.md) |
| documents | [docs/phases/p7-events.md](../../../docs/phases/p7-events.md) |
| documents | [docs/phases/p23-foresight.md](../../../docs/phases/p23-foresight.md) |
| documents | [docs/rules/서사-작법.md](../../../docs/rules/%EC%84%9C%EC%82%AC-%EC%9E%91%EB%B2%95.md) |
| documents | [docs/research/무협-클리셰-사전.md](../../../docs/research/%EB%AC%B4%ED%98%91-%ED%81%B4%EB%A6%AC%EC%85%B0-%EC%82%AC%EC%A0%84.md) |
| tools | [tests/checks/check_event_expansion.cjs](../../../tests/checks/check_event_expansion.cjs) |
| tools | [scripts/audits/audit_events_static.js](../../../scripts/audits/audit_events_static.js) |
| tools | [tests/checks/check_event_branches.js](../../../tests/checks/check_event_branches.js) |

### 성장·무공·내공

| 종류 | 경로 |
| --- | --- |
| sources | [src/engine/cultivation/talent.js](../../../src/engine/cultivation/talent.js) |
| sources | [src/engine/cultivation/arms.js](../../../src/engine/cultivation/arms.js) |
| sources | [src/engine/cultivation/artfx.js](../../../src/engine/cultivation/artfx.js) |
| sources | [src/engine/cultivation/artgate.js](../../../src/engine/cultivation/artgate.js) |
| sources | [src/engine/cultivation/forms.js](../../../src/engine/cultivation/forms.js) |
| sources | [src/engine/cultivation/foundation.js](../../../src/engine/cultivation/foundation.js) |
| sources | [src/engine/cultivation/qi.js](../../../src/engine/cultivation/qi.js) |
| sources | [src/engine/cultivation/body.js](../../../src/engine/cultivation/body.js) |
| sources | [src/data/cultivation/arts.js](../../../src/data/cultivation/arts.js) |
| sources | [src/data/cultivation/arts_basic.js](../../../src/data/cultivation/arts_basic.js) |
| sources | [src/data/cultivation/arts_named.js](../../../src/data/cultivation/arts_named.js) |
| sources | [src/data/cultivation/arts_heir.js](../../../src/data/cultivation/arts_heir.js) |
| documents | [docs/design/systems/v2-realms.md](../../../docs/design/systems/v2-realms.md) |
| documents | [docs/design/systems/realm-baseline.md](../../../docs/design/systems/realm-baseline.md) |
| documents | [docs/phases/p2-traits-realms.md](../../../docs/phases/p2-traits-realms.md) |
| documents | [docs/phases/p3-arts.md](../../../docs/phases/p3-arts.md) |
| documents | [docs/design/systems/v2-arts.md](../../../docs/design/systems/v2-arts.md) |
| documents | [docs/design/systems/v2-arms.md](../../../docs/design/systems/v2-arms.md) |
| documents | [docs/design/systems/v2-elixirs-beasts.md](../../../docs/design/systems/v2-elixirs-beasts.md) |
| tools | [tests/checks/check_initial_realms.js](../../../tests/checks/check_initial_realms.js) |
| tools | [tests/checks/check_realm_progression.js](../../../tests/checks/check_realm_progression.js) |
| tools | [scripts/audits/audit_arts.js](../../../scripts/audits/audit_arts.js) |

### 특성과 광증

| 종류 | 경로 |
| --- | --- |
| sources | [src/engine/cultivation/traitfx.js](../../../src/engine/cultivation/traitfx.js) |
| sources | [src/engine/cultivation/marks.js](../../../src/engine/cultivation/marks.js) |
| sources | [src/engine/cultivation/heart.js](../../../src/engine/cultivation/heart.js) |
| sources | [src/engine/cultivation/madness.js](../../../src/engine/cultivation/madness.js) |
| sources | [src/engine/cultivation/cult.js](../../../src/engine/cultivation/cult.js) |
| sources | [src/data/cultivation/traits.js](../../../src/data/cultivation/traits.js) |
| sources | [src/engine/cultivation/grade.js](../../../src/engine/cultivation/grade.js) |
| sources | [src/data/cultivation/traits_grade.js](../../../src/data/cultivation/traits_grade.js) |
| documents | [docs/phases/p27-traits.md](../../../docs/phases/p27-traits.md) |
| documents | [docs/phases/p29-madness.md](../../../docs/phases/p29-madness.md) |
| tools | [tests/checks/check_trait_keys.js](../../../tests/checks/check_trait_keys.js) |
| tools | [scripts/metrics/measure_trait_impact.js](../../../scripts/metrics/measure_trait_impact.js) |
| tools | [tests/checks/check_madness.js](../../../tests/checks/check_madness.js) |

### 관계·가족·대화

| 종류 | 경로 |
| --- | --- |
| sources | [src/engine/relationships/relationships.js](../../../src/engine/relationships/relationships.js) |
| sources | [src/engine/relationships/continuity.js](../../../src/engine/relationships/continuity.js) |
| sources | [src/engine/events/editorial.js](../../../src/engine/events/editorial.js) |
| sources | [src/engine/relationships/rapport.js](../../../src/engine/relationships/rapport.js) |
| sources | [src/engine/relationships/romance.js](../../../src/engine/relationships/romance.js) |
| sources | [src/engine/relationships/marry.js](../../../src/engine/relationships/marry.js) |
| sources | [src/engine/relationships/speech.js](../../../src/engine/relationships/speech.js) |
| sources | [src/engine/relationships/talk.js](../../../src/engine/relationships/talk.js) |
| sources | [src/engine/relationships/bondev.js](../../../src/engine/relationships/bondev.js) |
| sources | [src/engine/relationships/circle.js](../../../src/engine/relationships/circle.js) |
| sources | [src/engine/relationships/ties.js](../../../src/engine/relationships/ties.js) |
| sources | [src/ui/relationships.js](../../../src/ui/relationships.js) |
| documents | [docs/qa/reviews/player-life-review.md](../../../docs/qa/reviews/player-life-review.md) |
| documents | [docs/phases/p26-bonds.md](../../../docs/phases/p26-bonds.md) |
| documents | [docs/phases/p32-rapport.md](../../../docs/phases/p32-rapport.md) |
| tools | [tests/checks/check_continuity.cjs](../../../tests/checks/check_continuity.cjs) |
| tools | [tests/checks/check_editorial.cjs](../../../tests/checks/check_editorial.cjs) |
| tools | [tests/checks/check_bonds_view.js](../../../tests/checks/check_bonds_view.js) |
| tools | [tests/checks/check_house.js](../../../tests/checks/check_house.js) |

### 문파·조직·생업

| 종류 | 경로 |
| --- | --- |
| sources | [src/engine/organizations/orgs.js](../../../src/engine/organizations/orgs.js) |
| sources | [src/engine/organizations/sect.js](../../../src/engine/organizations/sect.js) |
| sources | [src/engine/organizations/council.js](../../../src/engine/organizations/council.js) |
| sources | [src/engine/organizations/estate.js](../../../src/engine/organizations/estate.js) |
| sources | [src/engine/organizations/bound.js](../../../src/engine/organizations/bound.js) |
| sources | [src/engine/organizations/forcerun.js](../../../src/engine/organizations/forcerun.js) |
| sources | [src/data/world/orgforms.js](../../../src/data/world/orgforms.js) |
| sources | [src/data/origins/careers.js](../../../src/data/origins/careers.js) |
| documents | [docs/phases/p26-orgs.md](../../../docs/phases/p26-orgs.md) |
| documents | [docs/phases/p5-careers.md](../../../docs/phases/p5-careers.md) |
| documents | [docs/design/story/trade-events.md](../../../docs/design/story/trade-events.md) |
| documents | [docs/design/world/v2-scale.md](../../../docs/design/world/v2-scale.md) |
| documents | [docs/design/world/v2-sect-units.md](../../../docs/design/world/v2-sect-units.md) |
| tools | [tests/checks/check_force_pledge.cjs](../../../tests/checks/check_force_pledge.cjs) |
| tools | [tests/checks/check_family_economy.js](../../../tests/checks/check_family_economy.js) |
| tools | [scripts/audits/audit_member.js](../../../scripts/audits/audit_member.js) |

### 전투·전쟁·상태

| 종류 | 경로 |
| --- | --- |
| sources | [src/engine/combat/power.js](../../../src/engine/combat/power.js) |
| sources | [src/engine/combat/gauge.js](../../../src/engine/combat/gauge.js) |
| sources | [src/engine/combat/war.js](../../../src/engine/combat/war.js) |
| sources | [src/engine/combat/warlife.js](../../../src/engine/combat/warlife.js) |
| sources | [src/engine/combat/statuses.js](../../../src/engine/combat/statuses.js) |
| sources | [src/combat/engine/bout.js](../../../src/combat/engine/bout.js) |
| sources | [src/combat/engine/conditions.js](../../../src/combat/engine/conditions.js) |
| sources | [src/ui/statuses.js](../../../src/ui/statuses.js) |
| documents | [docs/design/systems/status-system.md](../../../docs/design/systems/status-system.md) |
| documents | [docs/phases/p30-war.md](../../../docs/phases/p30-war.md) |
| documents | [docs/design/combat/combat-v4-brief.md](../../../docs/design/combat/combat-v4-brief.md) |
| tools | [tests/checks/check_bout_status.cjs](../../../tests/checks/check_bout_status.cjs) |
| tools | [tests/checks/check_statuses.cjs](../../../tests/checks/check_statuses.cjs) |
| tools | [tests/checks/check_war.js](../../../tests/checks/check_war.js) |

### 대회·명성·별호

| 종류 | 경로 |
| --- | --- |
| sources | [src/engine/combat/tournaments.js](../../../src/engine/combat/tournaments.js) |
| sources | [src/engine/world/epithet.js](../../../src/engine/world/epithet.js) |
| sources | [src/engine/world/epithet-provenance.js](../../../src/engine/world/epithet-provenance.js) |
| documents | [docs/design/systems/tournaments.md](../../../docs/design/systems/tournaments.md) |
| documents | [docs/design/systems/life-titles-system.md](../../../docs/design/systems/life-titles-system.md) |
| tools | [tests/checks/check_tournaments.cjs](../../../tests/checks/check_tournaments.cjs) |
| tools | [tests/checks/check_life_titles.cjs](../../../tests/checks/check_life_titles.cjs) |

### 화면과 초상

| 종류 | 경로 |
| --- | --- |
| sources | [index.html](../../../index.html) |
| sources | [v2/index.html](../../../v2/index.html) |
| sources | [src/ui/core.js](../../../src/ui/core.js) |
| sources | [src/ui/cutscenes.js](../../../src/ui/cutscenes.js) |
| sources | [src/ui/ui-pre.js](../../../src/ui/ui-pre.js) |
| sources | [src/ui/ui.js](../../../src/ui/ui.js) |
| sources | [src/ui/cast-visuals.js](../../../src/ui/cast-visuals.js) |
| sources | [src/data/characters/cast-portraits.js](../../../src/data/characters/cast-portraits.js) |
| sources | [assets/fac_art.js](../../../assets/fac_art.js) |
| sources | [assets/portrait_meta.js](../../../assets/portrait_meta.js) |
| sources | [src/ui/wayui.js](../../../src/ui/wayui.js) |
| sources | [src/ui/bagui.js](../../../src/ui/bagui.js) |
| sources | [src/ui/resume.js](../../../src/ui/resume.js) |
| documents | [docs/phases/p11-cast.md](../../../docs/phases/p11-cast.md) |
| documents | [docs/assets/tang-visual-direction.md](../../../docs/assets/tang-visual-direction.md) |
| tools | [tests/checks/check_startup.js](../../../tests/checks/check_startup.js) |
| tools | [tests/checks/check_cast_visuals.cjs](../../../tests/checks/check_cast_visuals.cjs) |
| tools | [scripts/assets/gen_art_index.js](../../../scripts/assets/gen_art_index.js) |
| tools | [scripts/assets/gen_portrait_meta.js](../../../scripts/assets/gen_portrait_meta.js) |

## 진입점별 실제 스크립트 순서

번호는 HTML에 적힌 순서다. 함수 실행 순서 전체를 뜻하지 않는다.

### index.html

base: `(없음)`

| 순서 | 파일 |
| --- | --- |

### src/combat/duel/index.html

base: `(없음)`

| 순서 | 파일 |
| --- | --- |
| 1 | [src/combat/shared/cast.js](../../../src/combat/shared/cast.js) |
| 2 | [src/combat/shared/figfit.js](../../../src/combat/shared/figfit.js) |
| 3 | [src/combat/shared/strike.js](../../../src/combat/shared/strike.js) |
| 4 | [src/combat/shared/fx.js](../../../src/combat/shared/fx.js) |
| 5 | [src/ui/skillfx.js](../../../src/ui/skillfx.js) |
| 6 | [src/combat/shared/wake.js](../../../src/combat/shared/wake.js) |
| 7 | [src/combat/engine/conditions.js](../../../src/combat/engine/conditions.js) |
| 8 | [src/combat/engine/bout.js](../../../src/combat/engine/bout.js) |
| 9 | [src/combat/shared/wakefx.js](../../../src/combat/shared/wakefx.js) |
| 10 | [src/combat/shared/auto.js](../../../src/combat/shared/auto.js) |
| 11 | [src/combat/shared/moves.js](../../../src/combat/shared/moves.js) |
| 12 | [src/combat/duel/gan.js](../../../src/combat/duel/gan.js) |
| 13 | [src/combat/shared/status-ui.js](../../../src/combat/shared/status-ui.js) |

### src/combat/skirmish/index.html

base: `(없음)`

| 순서 | 파일 |
| --- | --- |
| 1 | [src/combat/shared/cast.js](../../../src/combat/shared/cast.js) |
| 2 | [src/combat/shared/figfit.js](../../../src/combat/shared/figfit.js) |
| 3 | [src/combat/shared/strike.js](../../../src/combat/shared/strike.js) |
| 4 | [src/combat/shared/fx.js](../../../src/combat/shared/fx.js) |
| 5 | [src/ui/skillfx.js](../../../src/ui/skillfx.js) |
| 6 | [src/combat/shared/wake.js](../../../src/combat/shared/wake.js) |
| 7 | [src/combat/engine/conditions.js](../../../src/combat/engine/conditions.js) |
| 8 | [src/combat/engine/bout.js](../../../src/combat/engine/bout.js) |
| 9 | [src/combat/shared/wakefx.js](../../../src/combat/shared/wakefx.js) |
| 10 | [src/combat/shared/auto.js](../../../src/combat/shared/auto.js) |
| 11 | [src/combat/shared/bout-cast.js](../../../src/combat/shared/bout-cast.js) |
| 12 | [src/combat/skirmish/ilhap.js](../../../src/combat/skirmish/ilhap.js) |
| 13 | [src/combat/shared/status-ui.js](../../../src/combat/shared/status-ui.js) |

### v2/index.html

base: `../`

| 순서 | 파일 |
| --- | --- |
| 1 | [src/combat/shared/wakefx.js](../../../src/combat/shared/wakefx.js) |
| 2 | [src/ui/skillfx.js](../../../src/ui/skillfx.js) |
| 3 | /_vercel/insights/script.js |
| 4 | [src/combat/engine/conditions.js](../../../src/combat/engine/conditions.js) |
| 5 | [src/data/world/factions.js](../../../src/data/world/factions.js) |
| 6 | [src/data/characters/seat_realms.js](../../../src/data/characters/seat_realms.js) |
| 7 | [src/data/world/places.js](../../../src/data/world/places.js) |
| 8 | [src/data/world/regions.js](../../../src/data/world/regions.js) |
| 9 | [src/data/characters/names.js](../../../src/data/characters/names.js) |
| 10 | [src/data/world/anchors.js](../../../src/data/world/anchors.js) |
| 11 | [src/data/cultivation/traits.js](../../../src/data/cultivation/traits.js) |
| 12 | [src/data/cultivation/traitline.js](../../../src/data/cultivation/traitline.js) |
| 13 | [src/data/cultivation/traits_k50.js](../../../src/data/cultivation/traits_k50.js) |
| 14 | [src/data/cultivation/traits_life.js](../../../src/data/cultivation/traits_life.js) |
| 15 | [src/data/cultivation/traits_compat.js](../../../src/data/cultivation/traits_compat.js) |
| 16 | [src/data/cultivation/traits_more.js](../../../src/data/cultivation/traits_more.js) |
| 17 | [src/data/cultivation/traits_lead.js](../../../src/data/cultivation/traits_lead.js) |
| 18 | [src/data/cultivation/arts.js](../../../src/data/cultivation/arts.js) |
| 19 | [src/data/cultivation/arts_basic.js](../../../src/data/cultivation/arts_basic.js) |
| 20 | [src/data/cultivation/arts_named.js](../../../src/data/cultivation/arts_named.js) |
| 21 | [src/data/cultivation/arts_heir.js](../../../src/data/cultivation/arts_heir.js) |
| 22 | [src/data/cultivation/sglines.js](../../../src/data/cultivation/sglines.js) |
| 23 | [src/data/cultivation/signature.js](../../../src/data/cultivation/signature.js) |
| 24 | [src/data/origins/careers.js](../../../src/data/origins/careers.js) |
| 25 | [src/data/origins/origins.js](../../../src/data/origins/origins.js) |
| 26 | [src/data/characters/birthbook.js](../../../src/data/characters/birthbook.js) |
| 27 | [src/data/origins/origins_more.js](../../../src/data/origins/origins_more.js) |
| 28 | [src/data/events/sagabook.js](../../../src/data/events/sagabook.js) |
| 29 | [src/data/events/sagabook2.js](../../../src/data/events/sagabook2.js) |
| 30 | [src/data/cultivation/traits_story.js](../../../src/data/cultivation/traits_story.js) |
| 31 | [src/data/cultivation/talentbook.js](../../../src/data/cultivation/talentbook.js) |
| 32 | [src/data/origins/heirbook.js](../../../src/data/origins/heirbook.js) |
| 33 | [src/data/cultivation/items.js](../../../src/data/cultivation/items.js) |
| 34 | [src/data/events/eventbook.js](../../../src/data/events/eventbook.js) |
| 35 | [src/data/events/lifebook.js](../../../src/data/events/lifebook.js) |
| 36 | [src/data/events/alleybook.js](../../../src/data/events/alleybook.js) |
| 37 | [src/data/origins/homebook.js](../../../src/data/origins/homebook.js) |
| 38 | [src/data/events/spiritbook.js](../../../src/data/events/spiritbook.js) |
| 39 | [src/data/events/dutybook.js](../../../src/data/events/dutybook.js) |
| 40 | [src/data/events/murimbook.js](../../../src/data/events/murimbook.js) |
| 41 | [src/data/events/murimbook2.js](../../../src/data/events/murimbook2.js) |
| 42 | [src/data/events/factionbook.js](../../../src/data/events/factionbook.js) |
| 43 | [src/data/events/murimbook3.js](../../../src/data/events/murimbook3.js) |
| 44 | [src/data/events/murimbook4.js](../../../src/data/events/murimbook4.js) |
| 45 | [src/data/events/murimbook5.js](../../../src/data/events/murimbook5.js) |
| 46 | [src/data/events/murimbook6.js](../../../src/data/events/murimbook6.js) |
| 47 | [src/data/events/sectbook.js](../../../src/data/events/sectbook.js) |
| 48 | [src/data/events/orgbook.js](../../../src/data/events/orgbook.js) |
| 49 | [src/data/scenes/act_clan.js](../../../src/data/scenes/act_clan.js) |
| 50 | [src/data/scenes/act_offer.js](../../../src/data/scenes/act_offer.js) |
| 51 | [src/data/scenes/act_bond.js](../../../src/data/scenes/act_bond.js) |
| 52 | [src/data/scenes/act_kin.js](../../../src/data/scenes/act_kin.js) |
| 53 | [src/data/scenes/act_love.js](../../../src/data/scenes/act_love.js) |
| 54 | [src/data/scenes/act_heart.js](../../../src/data/scenes/act_heart.js) |
| 55 | [src/data/scenes/act_gate.js](../../../src/data/scenes/act_gate.js) |
| 56 | [src/data/scenes/act_come.js](../../../src/data/scenes/act_come.js) |
| 57 | [src/data/scenes/act_vow.js](../../../src/data/scenes/act_vow.js) |
| 58 | [src/data/scenes/act_road.js](../../../src/data/scenes/act_road.js) |
| 59 | [src/data/scenes/act_circle.js](../../../src/data/scenes/act_circle.js) |
| 60 | [src/data/scenes/act_scout.js](../../../src/data/scenes/act_scout.js) |
| 61 | [src/data/scenes/act_world.js](../../../src/data/scenes/act_world.js) |
| 62 | [src/data/scenes/act_world2.js](../../../src/data/scenes/act_world2.js) |
| 63 | [src/data/scenes/act_wall.js](../../../src/data/scenes/act_wall.js) |
| 64 | [src/data/scenes/act_threat.js](../../../src/data/scenes/act_threat.js) |
| 65 | [src/data/scenes/act_after.js](../../../src/data/scenes/act_after.js) |
| 66 | [src/data/dialogue/act_lines.js](../../../src/data/dialogue/act_lines.js) |
| 67 | [src/data/scenes/act_grudge.js](../../../src/data/scenes/act_grudge.js) |
| 68 | [src/data/scenes/act_income.js](../../../src/data/scenes/act_income.js) |
| 69 | [src/data/scenes/act_repay.js](../../../src/data/scenes/act_repay.js) |
| 70 | [src/data/scenes/act_trial.js](../../../src/data/scenes/act_trial.js) |
| 71 | [src/data/scenes/act_life.js](../../../src/data/scenes/act_life.js) |
| 72 | [src/data/scenes/act_org.js](../../../src/data/scenes/act_org.js) |
| 73 | [src/data/events/orgbook2.js](../../../src/data/events/orgbook2.js) |
| 74 | [src/data/events/forcebook.js](../../../src/data/events/forcebook.js) |
| 75 | [src/data/events/warbook.js](../../../src/data/events/warbook.js) |
| 76 | [src/data/events/tradebook.js](../../../src/data/events/tradebook.js) |
| 77 | [src/data/events/trade_med.js](../../../src/data/events/trade_med.js) |
| 78 | [src/data/events/trade_market.js](../../../src/data/events/trade_market.js) |
| 79 | [src/data/events/trade_stage.js](../../../src/data/events/trade_stage.js) |
| 80 | [src/data/events/trade_spirit.js](../../../src/data/events/trade_spirit.js) |
| 81 | [src/data/events/trade_hand.js](../../../src/data/events/trade_hand.js) |
| 82 | [src/data/events/trade_office.js](../../../src/data/events/trade_office.js) |
| 83 | [src/data/events/hazebook.js](../../../src/data/events/hazebook.js) |
| 84 | [src/data/events/factpatch.js](../../../src/data/events/factpatch.js) |
| 85 | [src/data/events/factpatch2.js](../../../src/data/events/factpatch2.js) |
| 86 | [src/data/events/factpatch3.js](../../../src/data/events/factpatch3.js) |
| 87 | [src/data/events/factpatch4a.js](../../../src/data/events/factpatch4a.js) |
| 88 | [src/data/events/factpatch4b.js](../../../src/data/events/factpatch4b.js) |
| 89 | [src/data/events/factpatch4c.js](../../../src/data/events/factpatch4c.js) |
| 90 | [src/data/events/factpatch4d.js](../../../src/data/events/factpatch4d.js) |
| 91 | [src/data/events/sectoutcomes.js](../../../src/data/events/sectoutcomes.js) |
| 92 | [src/data/events/genrebook.js](../../../src/data/events/genrebook.js) |
| 93 | [src/data/world/scopebook.js](../../../src/data/world/scopebook.js) |
| 94 | [src/data/world/localbook.js](../../../src/data/world/localbook.js) |
| 95 | [src/data/events/outcomes.js](../../../src/data/events/outcomes.js) |
| 96 | [src/data/events/outcomes_b1.js](../../../src/data/events/outcomes_b1.js) |
| 97 | [src/data/events/outcomes_b2.js](../../../src/data/events/outcomes_b2.js) |
| 98 | [src/data/events/outcomes_b3.js](../../../src/data/events/outcomes_b3.js) |
| 99 | [src/data/events/outcomes_b4.js](../../../src/data/events/outcomes_b4.js) |
| 100 | [src/data/events/outcomes_b5.js](../../../src/data/events/outcomes_b5.js) |
| 101 | [src/data/events/outcomes_b6.js](../../../src/data/events/outcomes_b6.js) |
| 102 | [src/data/events/outcomes_b7.js](../../../src/data/events/outcomes_b7.js) |
| 103 | [src/data/events/outcomes_b8.js](../../../src/data/events/outcomes_b8.js) |
| 104 | [src/data/events/outcomes_b9.js](../../../src/data/events/outcomes_b9.js) |
| 105 | [src/data/events/outcomes_b10.js](../../../src/data/events/outcomes_b10.js) |
| 106 | [src/data/events/outcomes_b11.js](../../../src/data/events/outcomes_b11.js) |
| 107 | [src/data/events/outcomes_b12.js](../../../src/data/events/outcomes_b12.js) |
| 108 | [src/data/events/clichebook.js](../../../src/data/events/clichebook.js) |
| 109 | [src/data/characters/looksbook.js](../../../src/data/characters/looksbook.js) |
| 110 | [src/data/characters/looksbook2.js](../../../src/data/characters/looksbook2.js) |
| 111 | [src/data/characters/looksbook3.js](../../../src/data/characters/looksbook3.js) |
| 112 | [src/data/events/bearingbook.js](../../../src/data/events/bearingbook.js) |
| 113 | [src/data/events/sapabook.js](../../../src/data/events/sapabook.js) |
| 114 | [src/data/events/sapabook_dark.js](../../../src/data/events/sapabook_dark.js) |
| 115 | [src/data/events/bangbook.js](../../../src/data/events/bangbook.js) |
| 116 | [src/data/cultivation/situations.js](../../../src/data/cultivation/situations.js) |
| 117 | [src/data/origins/agebook.js](../../../src/data/origins/agebook.js) |
| 118 | [src/data/cultivation/traitbook.js](../../../src/data/cultivation/traitbook.js) |
| 119 | [src/data/events/depthbook.js](../../../src/data/events/depthbook.js) |
| 120 | [src/data/events/flowbook.js](../../../src/data/events/flowbook.js) |
| 121 | [src/data/scenes/scenekinds.js](../../../src/data/scenes/scenekinds.js) |
| 122 | [src/data/events/tplclass.js](../../../src/data/events/tplclass.js) |
| 123 | [src/data/events/standbook.js](../../../src/data/events/standbook.js) |
| 124 | [src/data/events/crossbook.js](../../../src/data/events/crossbook.js) |
| 125 | [src/data/events/v2book_a.js](../../../src/data/events/v2book_a.js) |
| 126 | [src/data/events/v2book_b.js](../../../src/data/events/v2book_b.js) |
| 127 | [src/data/dialogue/tonebook.js](../../../src/data/dialogue/tonebook.js) |
| 128 | [src/data/cultivation/latent.js](../../../src/data/cultivation/latent.js) |
| 129 | [src/data/events/chainbook.js](../../../src/data/events/chainbook.js) |
| 130 | [src/data/events/chainbook2.js](../../../src/data/events/chainbook2.js) |
| 131 | [src/data/scenes/jh_war.js](../../../src/data/scenes/jh_war.js) |
| 132 | [src/data/scenes/jh_duty.js](../../../src/data/scenes/jh_duty.js) |
| 133 | [src/data/scenes/jh_road.js](../../../src/data/scenes/jh_road.js) |
| 134 | [src/data/scenes/jh_bandit.js](../../../src/data/scenes/jh_bandit.js) |
| 135 | [src/data/events/chainbook3.js](../../../src/data/events/chainbook3.js) |
| 136 | [src/data/events/chainbook4.js](../../../src/data/events/chainbook4.js) |
| 137 | [src/data/events/arcbook.js](../../../src/data/events/arcbook.js) |
| 138 | [src/data/events/arcbook2.js](../../../src/data/events/arcbook2.js) |
| 139 | [src/data/events/foresight_b1.js](../../../src/data/events/foresight_b1.js) |
| 140 | [src/data/events/foresight_b2.js](../../../src/data/events/foresight_b2.js) |
| 141 | [src/data/events/foresight_b3.js](../../../src/data/events/foresight_b3.js) |
| 142 | [src/data/events/foresight_b4.js](../../../src/data/events/foresight_b4.js) |
| 143 | [src/data/events/foresight_b5.js](../../../src/data/events/foresight_b5.js) |
| 144 | [src/data/events/foresight_b6.js](../../../src/data/events/foresight_b6.js) |
| 145 | [src/data/events/foresight_b7.js](../../../src/data/events/foresight_b7.js) |
| 146 | [src/data/events/foresight_b8.js](../../../src/data/events/foresight_b8.js) |
| 147 | [src/data/events/foresight_b9.js](../../../src/data/events/foresight_b9.js) |
| 148 | [src/data/events/foresight_b10.js](../../../src/data/events/foresight_b10.js) |
| 149 | [src/data/events/foresight_b11.js](../../../src/data/events/foresight_b11.js) |
| 150 | [src/data/events/foresight_b12.js](../../../src/data/events/foresight_b12.js) |
| 151 | [src/data/events/events.js](../../../src/data/events/events.js) |
| 152 | [src/data/origins/starts.js](../../../src/data/origins/starts.js) |
| 153 | [src/data/characters/canon.js](../../../src/data/characters/canon.js) |
| 154 | [src/data/characters/named.js](../../../src/data/characters/named.js) |
| 155 | [assets/fac_art.js](../../../assets/fac_art.js) |
| 156 | [assets/portrait_meta.js](../../../assets/portrait_meta.js) |
| 157 | [assets/face_graph.js](../../../assets/face_graph.js) |
| 158 | [src/engine/core/random.js](../../../src/engine/core/random.js) |
| 159 | [src/engine/world.js](../../../src/engine/world.js) |
| 160 | [src/data/world/worldstory.js](../../../src/data/world/worldstory.js) |
| 161 | [src/engine/world/worldgen.js](../../../src/engine/world/worldgen.js) |
| 162 | [src/engine/life.js](../../../src/engine/life.js) |
| 163 | [src/engine/relationships/persona.js](../../../src/engine/relationships/persona.js) |
| 164 | [src/engine/world/worldlife.js](../../../src/engine/world/worldlife.js) |
| 165 | [src/engine/world/worldevents.js](../../../src/engine/world/worldevents.js) |
| 166 | [src/engine/events/cause.js](../../../src/engine/events/cause.js) |
| 167 | [src/data/world/wev_core.js](../../../src/data/world/wev_core.js) |
| 168 | [src/data/world/wev_arc.js](../../../src/data/world/wev_arc.js) |
| 169 | [src/data/world/wev_tie.js](../../../src/data/world/wev_tie.js) |
| 170 | [src/data/world/wev_shut.js](../../../src/data/world/wev_shut.js) |
| 171 | [src/data/world/wev_past.js](../../../src/data/world/wev_past.js) |
| 172 | [src/data/world/wev_bond.js](../../../src/data/world/wev_bond.js) |
| 173 | [src/data/world/wev_house.js](../../../src/data/world/wev_house.js) |
| 174 | [src/data/world/wev_site.js](../../../src/data/world/wev_site.js) |
| 175 | [src/engine/events/act.js](../../../src/engine/events/act.js) |
| 176 | [src/engine/events/door.js](../../../src/engine/events/door.js) |
| 177 | [src/engine/events/means.js](../../../src/engine/events/means.js) |
| 178 | [src/data/events/more_bond.js](../../../src/data/events/more_bond.js) |
| 179 | [src/data/events/more_home.js](../../../src/data/events/more_home.js) |
| 180 | [src/data/events/more_road.js](../../../src/data/events/more_road.js) |
| 181 | [src/data/events/more_trade.js](../../../src/data/events/more_trade.js) |
| 182 | [src/data/events/more_teach.js](../../../src/data/events/more_teach.js) |
| 183 | [src/data/events/more_mentor.js](../../../src/data/events/more_mentor.js) |
| 184 | [src/data/events/more_more.js](../../../src/data/events/more_more.js) |
| 185 | [src/engine/events/evledger.js](../../../src/engine/events/evledger.js) |
| 186 | [src/data/scenes/evl/child.js](../../../src/data/scenes/evl/child.js) |
| 187 | [src/data/scenes/evl/child2.js](../../../src/data/scenes/evl/child2.js) |
| 188 | [src/data/scenes/evl/child3.js](../../../src/data/scenes/evl/child3.js) |
| 189 | [src/data/scenes/evl/child4.js](../../../src/data/scenes/evl/child4.js) |
| 190 | [src/data/scenes/evl/child5.js](../../../src/data/scenes/evl/child5.js) |
| 191 | [src/data/scenes/evl/child6.js](../../../src/data/scenes/evl/child6.js) |
| 192 | [src/data/scenes/evl/road.js](../../../src/data/scenes/evl/road.js) |
| 193 | [src/data/scenes/evl/sect.js](../../../src/data/scenes/evl/sect.js) |
| 194 | [src/data/scenes/evl/sect2.js](../../../src/data/scenes/evl/sect2.js) |
| 195 | [src/data/scenes/evl/sect3.js](../../../src/data/scenes/evl/sect3.js) |
| 196 | [src/data/scenes/evl/sect4.js](../../../src/data/scenes/evl/sect4.js) |
| 197 | [src/data/scenes/evl/sect5.js](../../../src/data/scenes/evl/sect5.js) |
| 198 | [src/data/scenes/evl/sect6.js](../../../src/data/scenes/evl/sect6.js) |
| 199 | [src/data/scenes/evl/sect7.js](../../../src/data/scenes/evl/sect7.js) |
| 200 | [src/data/scenes/evl/sect8.js](../../../src/data/scenes/evl/sect8.js) |
| 201 | [src/data/scenes/evl/sapa.js](../../../src/data/scenes/evl/sapa.js) |
| 202 | [src/data/scenes/evl/self.js](../../../src/data/scenes/evl/self.js) |
| 203 | [src/data/scenes/evl/self2.js](../../../src/data/scenes/evl/self2.js) |
| 204 | [src/data/scenes/evl/self3.js](../../../src/data/scenes/evl/self3.js) |
| 205 | [src/data/scenes/evl/self4.js](../../../src/data/scenes/evl/self4.js) |
| 206 | [src/data/scenes/evl/self5.js](../../../src/data/scenes/evl/self5.js) |
| 207 | [src/data/scenes/evl/self6.js](../../../src/data/scenes/evl/self6.js) |
| 208 | [src/data/scenes/evl/self7.js](../../../src/data/scenes/evl/self7.js) |
| 209 | [src/data/scenes/evl/bonds.js](../../../src/data/scenes/evl/bonds.js) |
| 210 | [src/data/scenes/act_deep.js](../../../src/data/scenes/act_deep.js) |
| 211 | [src/data/dialogue/act_tone.js](../../../src/data/dialogue/act_tone.js) |
| 212 | [src/data/dialogue/act_tone2.js](../../../src/data/dialogue/act_tone2.js) |
| 213 | [src/data/dialogue/act_tone3.js](../../../src/data/dialogue/act_tone3.js) |
| 214 | [src/data/scenes/act_heads.js](../../../src/data/scenes/act_heads.js) |
| 215 | [src/data/scenes/evl/tradea.js](../../../src/data/scenes/evl/tradea.js) |
| 216 | [src/data/scenes/evl/tradea2.js](../../../src/data/scenes/evl/tradea2.js) |
| 217 | [src/data/scenes/evl/tradea3.js](../../../src/data/scenes/evl/tradea3.js) |
| 218 | [src/data/scenes/evl/tradea4.js](../../../src/data/scenes/evl/tradea4.js) |
| 219 | [src/data/scenes/evl/tradea5.js](../../../src/data/scenes/evl/tradea5.js) |
| 220 | [src/data/scenes/evl/tradea6.js](../../../src/data/scenes/evl/tradea6.js) |
| 221 | [src/data/scenes/evl/tradea7.js](../../../src/data/scenes/evl/tradea7.js) |
| 222 | [src/data/scenes/evl/tradea8.js](../../../src/data/scenes/evl/tradea8.js) |
| 223 | [src/data/scenes/evl/tradea9.js](../../../src/data/scenes/evl/tradea9.js) |
| 224 | [src/data/scenes/evl/tradea10.js](../../../src/data/scenes/evl/tradea10.js) |
| 225 | [src/data/scenes/evl/tradeb.js](../../../src/data/scenes/evl/tradeb.js) |
| 226 | [src/data/scenes/evl/tradeb_merchant.js](../../../src/data/scenes/evl/tradeb_merchant.js) |
| 227 | [src/data/scenes/evl/tradeb_cook.js](../../../src/data/scenes/evl/tradeb_cook.js) |
| 228 | [src/data/scenes/evl/tradeb_thief.js](../../../src/data/scenes/evl/tradeb_thief.js) |
| 229 | [src/data/scenes/evl/tradeb_doctor.js](../../../src/data/scenes/evl/tradeb_doctor.js) |
| 230 | [src/data/scenes/evl/tradeb_herb.js](../../../src/data/scenes/evl/tradeb_herb.js) |
| 231 | [src/data/scenes/evl/tradeb_poison.js](../../../src/data/scenes/evl/tradeb_poison.js) |
| 232 | [src/data/scenes/evl/tradeb_mudang.js](../../../src/data/scenes/evl/tradeb_mudang.js) |
| 233 | [src/data/scenes/evl/tradeb_fangshi.js](../../../src/data/scenes/evl/tradeb_fangshi.js) |
| 234 | [src/data/scenes/evl/tradeb_geomancer.js](../../../src/data/scenes/evl/tradeb_geomancer.js) |
| 235 | [src/data/scenes/evl/tradeb_sorc.js](../../../src/data/scenes/evl/tradeb_sorc.js) |
| 236 | [src/data/scenes/evl/tradeb_artist.js](../../../src/data/scenes/evl/tradeb_artist.js) |
| 237 | [src/data/scenes/evl/tradeb_troupe.js](../../../src/data/scenes/evl/tradeb_troupe.js) |
| 238 | [src/data/scenes/evl/tradeb_cult.js](../../../src/data/scenes/evl/tradeb_cult.js) |
| 239 | [src/engine/cultivation/train.js](../../../src/engine/cultivation/train.js) |
| 240 | [src/engine/relationships/talk.js](../../../src/engine/relationships/talk.js) |
| 241 | [src/engine/events/flow.js](../../../src/engine/events/flow.js) |
| 242 | [src/engine/cultivation/talent.js](../../../src/engine/cultivation/talent.js) |
| 243 | [src/engine/combat/killstar.js](../../../src/engine/combat/killstar.js) |
| 244 | [src/engine/cultivation/traitfx.js](../../../src/engine/cultivation/traitfx.js) |
| 245 | [src/engine/events/reader.js](../../../src/engine/events/reader.js) |
| 246 | [src/engine/events/foresee.js](../../../src/engine/events/foresee.js) |
| 247 | [src/engine/events/scene.js](../../../src/engine/events/scene.js) |
| 248 | [src/engine/cultivation/artfx.js](../../../src/engine/cultivation/artfx.js) |
| 249 | [src/engine/events/fortune.js](../../../src/engine/events/fortune.js) |
| 250 | [src/engine/events/edge.js](../../../src/engine/events/edge.js) |
| 251 | [src/engine/cultivation/qinature.js](../../../src/engine/cultivation/qinature.js) |
| 252 | [src/engine/events/chain.js](../../../src/engine/events/chain.js) |
| 253 | [src/engine/events/stakes.js](../../../src/engine/events/stakes.js) |
| 254 | [src/engine/events/fit.js](../../../src/engine/events/fit.js) |
| 255 | [src/engine/organizations/sectyear.js](../../../src/engine/organizations/sectyear.js) |
| 256 | [src/engine/events/depth.js](../../../src/engine/events/depth.js) |
| 257 | [src/engine/cultivation/arms.js](../../../src/engine/cultivation/arms.js) |
| 258 | [src/engine/cultivation/forms.js](../../../src/engine/cultivation/forms.js) |
| 259 | [src/engine/cultivation/qi.js](../../../src/engine/cultivation/qi.js) |
| 260 | [src/engine/cultivation/artgate.js](../../../src/engine/cultivation/artgate.js) |
| 261 | [src/engine/cultivation/body.js](../../../src/engine/cultivation/body.js) |
| 262 | [src/engine/cultivation/bodylog.js](../../../src/engine/cultivation/bodylog.js) |
| 263 | [src/engine/cultivation/bodylore.js](../../../src/engine/cultivation/bodylore.js) |
| 264 | [src/engine/combat/gauge.js](../../../src/engine/combat/gauge.js) |
| 265 | [src/engine/combat/power.js](../../../src/engine/combat/power.js) |
| 266 | [src/engine/cultivation/marks.js](../../../src/engine/cultivation/marks.js) |
| 267 | [src/engine/cultivation/heart.js](../../../src/engine/cultivation/heart.js) |
| 268 | [src/engine/relationships/ties.js](../../../src/engine/relationships/ties.js) |
| 269 | [src/engine/organizations/seatlife.js](../../../src/engine/organizations/seatlife.js) |
| 270 | [src/engine/world/newsline.js](../../../src/engine/world/newsline.js) |
| 271 | [src/data/events/seatbook.js](../../../src/data/events/seatbook.js) |
| 272 | [src/engine/organizations/society.js](../../../src/engine/organizations/society.js) |
| 273 | [src/engine/relationships/bondev.js](../../../src/engine/relationships/bondev.js) |
| 274 | [src/engine/organizations/sect.js](../../../src/engine/organizations/sect.js) |
| 275 | [src/data/world/orgforms.js](../../../src/data/world/orgforms.js) |
| 276 | [src/engine/organizations/orgs.js](../../../src/engine/organizations/orgs.js) |
| 277 | [src/engine/relationships/romance.js](../../../src/engine/relationships/romance.js) |
| 278 | [src/engine/relationships/looks.js](../../../src/engine/relationships/looks.js) |
| 279 | [src/engine/relationships/marry.js](../../../src/engine/relationships/marry.js) |
| 280 | [src/engine/relationships/circle.js](../../../src/engine/relationships/circle.js) |
| 281 | [src/engine/events/scout.js](../../../src/engine/events/scout.js) |
| 282 | [src/engine/relationships/rapport.js](../../../src/engine/relationships/rapport.js) |
| 283 | [src/engine/organizations/board.js](../../../src/engine/organizations/board.js) |
| 284 | [src/engine/events/kindacts.js](../../../src/engine/events/kindacts.js) |
| 285 | [src/engine/world/endv3.js](../../../src/engine/world/endv3.js) |
| 286 | [src/engine/world/endarcs.js](../../../src/engine/world/endarcs.js) |
| 287 | [src/engine/world/epithet.js](../../../src/engine/world/epithet.js) |
| 288 | [src/engine/organizations/bearing.js](../../../src/engine/organizations/bearing.js) |
| 289 | [src/engine/organizations/sapa.js](../../../src/engine/organizations/sapa.js) |
| 290 | [src/engine/cultivation/heirart.js](../../../src/engine/cultivation/heirart.js) |
| 291 | [src/engine/organizations/council.js](../../../src/engine/organizations/council.js) |
| 292 | [src/engine/events/offers.js](../../../src/engine/events/offers.js) |
| 293 | [src/engine/relationships/grudge.js](../../../src/engine/relationships/grudge.js) |
| 294 | [src/engine/events/peril.js](../../../src/engine/events/peril.js) |
| 295 | [src/engine/events/brink.js](../../../src/engine/events/brink.js) |
| 296 | [src/engine/events/director.js](../../../src/engine/events/director.js) |
| 297 | [src/engine/events/forks.js](../../../src/engine/events/forks.js) |
| 298 | [src/engine/organizations/estate.js](../../../src/engine/organizations/estate.js) |
| 299 | [src/engine/organizations/bound.js](../../../src/engine/organizations/bound.js) |
| 300 | [src/engine/organizations/forcerun.js](../../../src/engine/organizations/forcerun.js) |
| 301 | [src/engine/combat/war.js](../../../src/engine/combat/war.js) |
| 302 | [src/engine/combat/warlife.js](../../../src/engine/combat/warlife.js) |
| 303 | [src/engine/cultivation/madness.js](../../../src/engine/cultivation/madness.js) |
| 304 | [src/engine/cultivation/cult.js](../../../src/engine/cultivation/cult.js) |
| 305 | [src/engine/relationships/voice2.js](../../../src/engine/relationships/voice2.js) |
| 306 | [src/data/cultivation/traits_tune.js](../../../src/data/cultivation/traits_tune.js) |
| 307 | [src/data/cultivation/traits_bout.js](../../../src/data/cultivation/traits_bout.js) |
| 308 | [src/data/cultivation/traits_grade.js](../../../src/data/cultivation/traits_grade.js) |
| 309 | [src/data/cultivation/traits_audit.js](../../../src/data/cultivation/traits_audit.js) |
| 310 | [src/engine/cultivation/grade.js](../../../src/engine/cultivation/grade.js) |
| 311 | [src/data/dialogue/linebook1.js](../../../src/data/dialogue/linebook1.js) |
| 312 | [src/data/dialogue/linebook2.js](../../../src/data/dialogue/linebook2.js) |
| 313 | [src/data/dialogue/linebook3.js](../../../src/data/dialogue/linebook3.js) |
| 314 | [src/data/dialogue/linebook4.js](../../../src/data/dialogue/linebook4.js) |
| 315 | [src/data/dialogue/linebook5.js](../../../src/data/dialogue/linebook5.js) |
| 316 | [src/data/dialogue/linebook6.js](../../../src/data/dialogue/linebook6.js) |
| 317 | [src/data/scenes/scenebook2.js](../../../src/data/scenes/scenebook2.js) |
| 318 | [src/data/scenes/scenebook8.js](../../../src/data/scenes/scenebook8.js) |
| 319 | [src/data/scenes/scenebook6.js](../../../src/data/scenes/scenebook6.js) |
| 320 | [src/data/scenes/scenebook3.js](../../../src/data/scenes/scenebook3.js) |
| 321 | [src/data/scenes/scenebook7.js](../../../src/data/scenes/scenebook7.js) |
| 322 | [src/data/scenes/scenebook10.js](../../../src/data/scenes/scenebook10.js) |
| 323 | [src/data/scenes/scenebook11.js](../../../src/data/scenes/scenebook11.js) |
| 324 | [src/data/scenes/scenebook4.js](../../../src/data/scenes/scenebook4.js) |
| 325 | [src/data/scenes/scenebook2x.js](../../../src/data/scenes/scenebook2x.js) |
| 326 | [src/data/scenes/scenebook1.js](../../../src/data/scenes/scenebook1.js) |
| 327 | [src/data/scenes/scenebook3x.js](../../../src/data/scenes/scenebook3x.js) |
| 328 | [src/data/scenes/scenebook5.js](../../../src/data/scenes/scenebook5.js) |
| 329 | [src/data/scenes/scenebook6x.js](../../../src/data/scenes/scenebook6x.js) |
| 330 | [src/data/scenes/scenebook8x.js](../../../src/data/scenes/scenebook8x.js) |
| 331 | [src/data/scenes/scenebook7x.js](../../../src/data/scenes/scenebook7x.js) |
| 332 | [src/data/scenes/scenebook10x.js](../../../src/data/scenes/scenebook10x.js) |
| 333 | [src/data/scenes/scenebook9.js](../../../src/data/scenes/scenebook9.js) |
| 334 | [src/data/scenes/scenebook_lk1.js](../../../src/data/scenes/scenebook_lk1.js) |
| 335 | [src/data/scenes/scenebook_lk2.js](../../../src/data/scenes/scenebook_lk2.js) |
| 336 | [src/data/scenes/scenebook_lk3.js](../../../src/data/scenes/scenebook_lk3.js) |
| 337 | [src/data/scenes/scenebad1.js](../../../src/data/scenes/scenebad1.js) |
| 338 | [src/data/scenes/scenebad2.js](../../../src/data/scenes/scenebad2.js) |
| 339 | [src/data/scenes/scenebad3.js](../../../src/data/scenes/scenebad3.js) |
| 340 | [src/engine/relationships/speech.js](../../../src/engine/relationships/speech.js) |
| 341 | [src/engine/events/stance.js](../../../src/engine/events/stance.js) |
| 342 | [src/engine/events/plight.js](../../../src/engine/events/plight.js) |
| 343 | [src/data/events/bentbook.js](../../../src/data/events/bentbook.js) |
| 344 | [src/data/events/bentevents.js](../../../src/data/events/bentevents.js) |
| 345 | [src/engine/events/bent.js](../../../src/engine/events/bent.js) |
| 346 | [src/engine/cultivation/growk.js](../../../src/engine/cultivation/growk.js) |
| 347 | [src/data/dialogue/handtags.js](../../../src/data/dialogue/handtags.js) |
| 348 | [src/engine/events/planpath.js](../../../src/engine/events/planpath.js) |
| 349 | [src/engine/events/standoff.js](../../../src/engine/events/standoff.js) |
| 350 | [src/engine/events/motive.js](../../../src/engine/events/motive.js) |
| 351 | [src/data/dialogue/rp_hostile.js](../../../src/data/dialogue/rp_hostile.js) |
| 352 | [src/data/dialogue/rp_social.js](../../../src/data/dialogue/rp_social.js) |
| 353 | [src/data/dialogue/rp_bond.js](../../../src/data/dialogue/rp_bond.js) |
| 354 | [src/data/dialogue/rp_sect.js](../../../src/data/dialogue/rp_sect.js) |
| 355 | [src/data/dialogue/rp_world.js](../../../src/data/dialogue/rp_world.js) |
| 356 | [src/data/dialogue/rp_road.js](../../../src/data/dialogue/rp_road.js) |
| 357 | [src/data/dialogue/rp_life.js](../../../src/data/dialogue/rp_life.js) |
| 358 | [src/data/dialogue/rp_any.js](../../../src/data/dialogue/rp_any.js) |
| 359 | [src/data/dialogue/rp_special.js](../../../src/data/dialogue/rp_special.js) |
| 360 | [src/data/dialogue/rp_leads.js](../../../src/data/dialogue/rp_leads.js) |
| 361 | [src/data/dialogue/rp_ev_base.js](../../../src/data/dialogue/rp_ev_base.js) |
| 362 | [src/data/dialogue/rp_ev_p01.js](../../../src/data/dialogue/rp_ev_p01.js) |
| 363 | [src/data/dialogue/rp_ev_p02.js](../../../src/data/dialogue/rp_ev_p02.js) |
| 364 | [src/data/dialogue/rp_ev_p03.js](../../../src/data/dialogue/rp_ev_p03.js) |
| 365 | [src/data/dialogue/rp_ev_p04.js](../../../src/data/dialogue/rp_ev_p04.js) |
| 366 | [src/data/dialogue/rp_ev_p05.js](../../../src/data/dialogue/rp_ev_p05.js) |
| 367 | [src/data/dialogue/rp_ev_p06.js](../../../src/data/dialogue/rp_ev_p06.js) |
| 368 | [src/data/dialogue/rp_ev_p07.js](../../../src/data/dialogue/rp_ev_p07.js) |
| 369 | [src/data/dialogue/rp_ev_p08.js](../../../src/data/dialogue/rp_ev_p08.js) |
| 370 | [src/data/dialogue/rp_ev_p09.js](../../../src/data/dialogue/rp_ev_p09.js) |
| 371 | [src/data/dialogue/rp_ev_p10.js](../../../src/data/dialogue/rp_ev_p10.js) |
| 372 | [src/data/dialogue/rp_ev_p11.js](../../../src/data/dialogue/rp_ev_p11.js) |
| 373 | [src/data/dialogue/rp_ev_p12.js](../../../src/data/dialogue/rp_ev_p12.js) |
| 374 | [src/data/dialogue/rp_ev_p13.js](../../../src/data/dialogue/rp_ev_p13.js) |
| 375 | [src/data/dialogue/rp_ev_p14.js](../../../src/data/dialogue/rp_ev_p14.js) |
| 376 | [src/data/dialogue/rp_ev_p15.js](../../../src/data/dialogue/rp_ev_p15.js) |
| 377 | [src/data/dialogue/rp_ev_p16.js](../../../src/data/dialogue/rp_ev_p16.js) |
| 378 | [src/data/dialogue/rp_ev_p17.js](../../../src/data/dialogue/rp_ev_p17.js) |
| 379 | [src/data/dialogue/rp_ev_p18.js](../../../src/data/dialogue/rp_ev_p18.js) |
| 380 | [src/data/dialogue/rp_ev_p19.js](../../../src/data/dialogue/rp_ev_p19.js) |
| 381 | [src/data/dialogue/rp_ev_p20.js](../../../src/data/dialogue/rp_ev_p20.js) |
| 382 | [src/data/dialogue/rp_ev_p21.js](../../../src/data/dialogue/rp_ev_p21.js) |
| 383 | [src/data/dialogue/rp_ev_p22.js](../../../src/data/dialogue/rp_ev_p22.js) |
| 384 | [src/data/dialogue/rp_ev_p23.js](../../../src/data/dialogue/rp_ev_p23.js) |
| 385 | [src/data/dialogue/rp_ev_p24.js](../../../src/data/dialogue/rp_ev_p24.js) |
| 386 | [src/data/dialogue/rp_ev_p25.js](../../../src/data/dialogue/rp_ev_p25.js) |
| 387 | [src/data/dialogue/rp_ev_p26.js](../../../src/data/dialogue/rp_ev_p26.js) |
| 388 | [src/data/dialogue/rp_ev_p27.js](../../../src/data/dialogue/rp_ev_p27.js) |
| 389 | [src/data/dialogue/rp_ev_p28.js](../../../src/data/dialogue/rp_ev_p28.js) |
| 390 | [src/data/dialogue/rp_ev_p29.js](../../../src/data/dialogue/rp_ev_p29.js) |
| 391 | [src/data/dialogue/rp_ev_p30.js](../../../src/data/dialogue/rp_ev_p30.js) |
| 392 | [src/data/dialogue/rp_ev_p31.js](../../../src/data/dialogue/rp_ev_p31.js) |
| 393 | [src/data/dialogue/rp_ev_p32.js](../../../src/data/dialogue/rp_ev_p32.js) |
| 394 | [src/data/dialogue/rp_ev_p33.js](../../../src/data/dialogue/rp_ev_p33.js) |
| 395 | [src/data/dialogue/rp_ev_p34.js](../../../src/data/dialogue/rp_ev_p34.js) |
| 396 | [src/data/dialogue/rp_ev_p35.js](../../../src/data/dialogue/rp_ev_p35.js) |
| 397 | [src/data/dialogue/rp_ev_p36.js](../../../src/data/dialogue/rp_ev_p36.js) |
| 398 | [src/data/dialogue/rp_ev_p37.js](../../../src/data/dialogue/rp_ev_p37.js) |
| 399 | [src/data/dialogue/rp_ev_p38.js](../../../src/data/dialogue/rp_ev_p38.js) |
| 400 | [src/data/dialogue/rp_ev_p39.js](../../../src/data/dialogue/rp_ev_p39.js) |
| 401 | [src/data/dialogue/rp_ev_p40.js](../../../src/data/dialogue/rp_ev_p40.js) |
| 402 | [src/data/dialogue/rp_ev_p41.js](../../../src/data/dialogue/rp_ev_p41.js) |
| 403 | [src/data/dialogue/rp_ev_p42.js](../../../src/data/dialogue/rp_ev_p42.js) |
| 404 | [src/data/dialogue/rp_ev_p43.js](../../../src/data/dialogue/rp_ev_p43.js) |
| 405 | [src/data/dialogue/rp_ev_p44.js](../../../src/data/dialogue/rp_ev_p44.js) |
| 406 | [src/data/dialogue/rp_ev_p45.js](../../../src/data/dialogue/rp_ev_p45.js) |
| 407 | [src/data/dialogue/rp_ev_p46.js](../../../src/data/dialogue/rp_ev_p46.js) |
| 408 | [src/data/dialogue/rp_ev_f1.js](../../../src/data/dialogue/rp_ev_f1.js) |
| 409 | [src/data/dialogue/rp_ev_f2.js](../../../src/data/dialogue/rp_ev_f2.js) |
| 410 | [src/engine/cultivation/repertoire.js](../../../src/engine/cultivation/repertoire.js) |
| 411 | [src/engine/events/labelvar.js](../../../src/engine/events/labelvar.js) |
| 412 | [src/engine/events/choice.js](../../../src/engine/events/choice.js) |
| 413 | [src/combat/engine/bout.js](../../../src/combat/engine/bout.js) |
| 414 | [src/engine/relationships/continuity.js](../../../src/engine/relationships/continuity.js) |
| 415 | [src/engine/events/editorial.js](../../../src/engine/events/editorial.js) |
| 416 | [src/data/origins/homekid.js](../../../src/data/origins/homekid.js) |
| 417 | [src/data/origins/kidpocket_sect.js](../../../src/data/origins/kidpocket_sect.js) |
| 418 | [src/data/origins/kidpocket_clan.js](../../../src/data/origins/kidpocket_clan.js) |
| 419 | [src/data/origins/kidpocket_town.js](../../../src/data/origins/kidpocket_town.js) |
| 420 | [src/data/origins/kidpocket_more.js](../../../src/data/origins/kidpocket_more.js) |
| 421 | [src/data/origins/kidpocket_edge.js](../../../src/data/origins/kidpocket_edge.js) |
| 422 | [src/engine/world/v3core.js](../../../src/engine/world/v3core.js) |
| 423 | [src/engine/relationships/relationships.js](../../../src/engine/relationships/relationships.js) |
| 424 | [src/engine/cultivation/foundation.js](../../../src/engine/cultivation/foundation.js) |
| 425 | [src/engine/world/epithet-provenance.js](../../../src/engine/world/epithet-provenance.js) |
| 426 | [src/engine/combat/tournaments.js](../../../src/engine/combat/tournaments.js) |
| 427 | [src/data/characters/people.js](../../../src/data/characters/people.js) |
| 428 | [src/data/characters/leads.js](../../../src/data/characters/leads.js) |
| 429 | [src/data/characters/peers.js](../../../src/data/characters/peers.js) |
| 430 | [src/data/world/world.js](../../../src/data/world/world.js) |
| 431 | [src/data/characters/relations.js](../../../src/data/characters/relations.js) |
| 432 | [src/data/events/evfix.js](../../../src/data/events/evfix.js) |
| 433 | [src/data/origins/kidfit.js](../../../src/data/origins/kidfit.js) |
| 434 | [src/data/events/arcs.js](../../../src/data/events/arcs.js) |
| 435 | [src/data/world/camps.js](../../../src/data/world/camps.js) |
| 436 | [src/data/events/arcs_war.js](../../../src/data/events/arcs_war.js) |
| 437 | [src/data/events/arcs_main.js](../../../src/data/events/arcs_main.js) |
| 438 | [src/data/events/arcs_main2.js](../../../src/data/events/arcs_main2.js) |
| 439 | [src/data/world/chapters.js](../../../src/data/world/chapters.js) |
| 440 | [src/data/events/evtax.js](../../../src/data/events/evtax.js) |
| 441 | [src/engine/v2.js](../../../src/engine/v2.js) |
| 442 | [src/engine/activities/arcs.js](../../../src/engine/activities/arcs.js) |
| 443 | [src/data/characters/lead_born.js](../../../src/data/characters/lead_born.js) |
| 444 | [src/data/characters/hwa_stages.js](../../../src/data/characters/hwa_stages.js) |
| 445 | [src/engine/activities/leadborn.js](../../../src/engine/activities/leadborn.js) |
| 446 | [src/engine/world/afterwar.js](../../../src/engine/world/afterwar.js) |
| 447 | [src/engine/systems/growth.js](../../../src/engine/systems/growth.js) |
| 448 | [src/data/scenes/act_want.js](../../../src/data/scenes/act_want.js) |
| 449 | [src/data/scenes/act_mentor.js](../../../src/data/scenes/act_mentor.js) |
| 450 | [src/engine/systems/mentor.js](../../../src/engine/systems/mentor.js) |
| 451 | [src/data/scenes/act_giving.js](../../../src/data/scenes/act_giving.js) |
| 452 | [src/engine/systems/giving.js](../../../src/engine/systems/giving.js) |
| 453 | [src/data/scenes/act_teach.js](../../../src/data/scenes/act_teach.js) |
| 454 | [src/engine/activities/teach.js](../../../src/engine/activities/teach.js) |
| 455 | [src/data/characters/leadmini.js](../../../src/data/characters/leadmini.js) |
| 456 | [src/data/characters/leadmini2.js](../../../src/data/characters/leadmini2.js) |
| 457 | [src/data/characters/leadmini3.js](../../../src/data/characters/leadmini3.js) |
| 458 | [src/data/characters/leadev/wisocheong.js](../../../src/data/characters/leadev/wisocheong.js) |
| 459 | [src/data/characters/leadev/wisocheong_talk.js](../../../src/data/characters/leadev/wisocheong_talk.js) |
| 460 | [src/data/characters/leadev/wisocheong_talk2.js](../../../src/data/characters/leadev/wisocheong_talk2.js) |
| 461 | [src/data/characters/leadev/wisocheong_bit.js](../../../src/data/characters/leadev/wisocheong_bit.js) |
| 462 | [src/data/characters/leadev/dangsomi.js](../../../src/data/characters/leadev/dangsomi.js) |
| 463 | [src/data/characters/leadev/dangsomi_talk.js](../../../src/data/characters/leadev/dangsomi_talk.js) |
| 464 | [src/data/characters/leadev/dangsomi_bit.js](../../../src/data/characters/leadev/dangsomi_bit.js) |
| 465 | [src/data/characters/leadev/dangseol.js](../../../src/data/characters/leadev/dangseol.js) |
| 466 | [src/data/characters/leadev/dangseol_talk.js](../../../src/data/characters/leadev/dangseol_talk.js) |
| 467 | [src/data/characters/leadev/dangseol_bit.js](../../../src/data/characters/leadev/dangseol_bit.js) |
| 468 | [src/data/characters/leadev/docheongha.js](../../../src/data/characters/leadev/docheongha.js) |
| 469 | [src/data/characters/leadev/docheongha_talk.js](../../../src/data/characters/leadev/docheongha_talk.js) |
| 470 | [src/data/characters/leadev/docheongha_talk2.js](../../../src/data/characters/leadev/docheongha_talk2.js) |
| 471 | [src/data/characters/leadev/yeonbihong.js](../../../src/data/characters/leadev/yeonbihong.js) |
| 472 | [src/data/characters/leadev/yeonbihong_talk.js](../../../src/data/characters/leadev/yeonbihong_talk.js) |
| 473 | [src/data/characters/leadev/yeonbihong_talk2.js](../../../src/data/characters/leadev/yeonbihong_talk2.js) |
| 474 | [src/data/characters/leadev/yeonbihong_bit.js](../../../src/data/characters/leadev/yeonbihong_bit.js) |
| 475 | [src/data/characters/leadev/wonji.js](../../../src/data/characters/leadev/wonji.js) |
| 476 | [src/data/characters/leadev/wonji_talk.js](../../../src/data/characters/leadev/wonji_talk.js) |
| 477 | [src/data/characters/leadev/wonji_bit.js](../../../src/data/characters/leadev/wonji_bit.js) |
| 478 | [src/data/characters/leadev/namgungrin.js](../../../src/data/characters/leadev/namgungrin.js) |
| 479 | [src/data/characters/leadev/namgungrin_talk.js](../../../src/data/characters/leadev/namgungrin_talk.js) |
| 480 | [src/data/characters/leadev/namgungrin_bit.js](../../../src/data/characters/leadev/namgungrin_bit.js) |
| 481 | [src/data/characters/leadev/macheolgu.js](../../../src/data/characters/leadev/macheolgu.js) |
| 482 | [src/data/characters/leadev/macheolgu_talk.js](../../../src/data/characters/leadev/macheolgu_talk.js) |
| 483 | [src/data/characters/leadev/yayulcho.js](../../../src/data/characters/leadev/yayulcho.js) |
| 484 | [src/data/characters/leadev/yayulcho_talk.js](../../../src/data/characters/leadev/yayulcho_talk.js) |
| 485 | [src/data/characters/leadev/yayulcho_bit.js](../../../src/data/characters/leadev/yayulcho_bit.js) |
| 486 | [src/data/characters/leadev/yeomsohwa.js](../../../src/data/characters/leadev/yeomsohwa.js) |
| 487 | [src/data/characters/leadev/yeomsohwa_talk.js](../../../src/data/characters/leadev/yeomsohwa_talk.js) |
| 488 | [src/data/characters/leadev/yeomsohwa_bit.js](../../../src/data/characters/leadev/yeomsohwa_bit.js) |
| 489 | [src/data/characters/leadev/bangsoyeon.js](../../../src/data/characters/leadev/bangsoyeon.js) |
| 490 | [src/data/characters/leadev/bangsoyeon_talk.js](../../../src/data/characters/leadev/bangsoyeon_talk.js) |
| 491 | [src/data/characters/leadev/seolharin.js](../../../src/data/characters/leadev/seolharin.js) |
| 492 | [src/data/characters/leadev/seolharin_talk.js](../../../src/data/characters/leadev/seolharin_talk.js) |
| 493 | [src/data/characters/leadev/seolharin_bit.js](../../../src/data/characters/leadev/seolharin_bit.js) |
| 494 | [src/data/characters/leadev/gwakeunseol.js](../../../src/data/characters/leadev/gwakeunseol.js) |
| 495 | [src/data/characters/leadev/gwakeunseol_talk.js](../../../src/data/characters/leadev/gwakeunseol_talk.js) |
| 496 | [src/data/characters/leadev/gwakeunseol_bit.js](../../../src/data/characters/leadev/gwakeunseol_bit.js) |
| 497 | [src/data/characters/leadev/gangsoeo.js](../../../src/data/characters/leadev/gangsoeo.js) |
| 498 | [src/data/characters/leadev/gangsoeo_talk.js](../../../src/data/characters/leadev/gangsoeo_talk.js) |
| 499 | [src/data/characters/leadev/gangsoeo_bit.js](../../../src/data/characters/leadev/gangsoeo_bit.js) |
| 500 | [src/data/characters/leadev/bangsoyeon_bit.js](../../../src/data/characters/leadev/bangsoyeon_bit.js) |
| 501 | [src/data/characters/leadev/macheolgu_bit.js](../../../src/data/characters/leadev/macheolgu_bit.js) |
| 502 | [src/data/characters/leadev/docheongha_bit.js](../../../src/data/characters/leadev/docheongha_bit.js) |
| 503 | [src/data/world/land.js](../../../src/data/world/land.js) |
| 504 | [src/data/world/ways.js](../../../src/data/world/ways.js) |
| 505 | [src/data/world/biome.js](../../../src/data/world/biome.js) |
| 506 | [src/engine/world/reach.js](../../../src/engine/world/reach.js) |
| 507 | [src/engine/world/land.js](../../../src/engine/world/land.js) |
| 508 | [src/engine/world/site.js](../../../src/engine/world/site.js) |
| 509 | [src/engine/activities/leadev.js](../../../src/engine/activities/leadev.js) |
| 510 | [src/engine/world/ordeal.js](../../../src/engine/world/ordeal.js) |
| 511 | [src/engine/activities/leadbit.js](../../../src/engine/activities/leadbit.js) |
| 512 | [src/engine/activities/compfx.js](../../../src/engine/activities/compfx.js) |
| 513 | [src/data/scenes/crossing.js](../../../src/data/scenes/crossing.js) |
| 514 | [src/engine/activities/crossing.js](../../../src/engine/activities/crossing.js) |
| 515 | [src/data/world/goods.js](../../../src/data/world/goods.js) |
| 516 | [src/data/world/econ_story.js](../../../src/data/world/econ_story.js) |
| 517 | [src/engine/systems/bag.js](../../../src/engine/systems/bag.js) |
| 518 | [src/engine/systems/economy.js](../../../src/engine/systems/economy.js) |
| 519 | [src/data/scenes/outing.js](../../../src/data/scenes/outing.js) |
| 520 | [src/engine/activities/outing.js](../../../src/engine/activities/outing.js) |
| 521 | [src/engine/systems/econtale.js](../../../src/engine/systems/econtale.js) |
| 522 | [src/data/scenes/partings.js](../../../src/data/scenes/partings.js) |
| 523 | [src/engine/activities/partings.js](../../../src/engine/activities/partings.js) |
| 524 | [src/data/characters/side/heugun.js](../../../src/data/characters/side/heugun.js) |
| 525 | [src/data/characters/side/herb.js](../../../src/data/characters/side/herb.js) |
| 526 | [src/data/characters/side/tomb.js](../../../src/data/characters/side/tomb.js) |
| 527 | [src/data/characters/side/tie.js](../../../src/data/characters/side/tie.js) |
| 528 | [src/data/characters/side/fiend.js](../../../src/data/characters/side/fiend.js) |
| 529 | [src/data/characters/side/expand.js](../../../src/data/characters/side/expand.js) |
| 530 | [src/data/characters/side/beast.js](../../../src/data/characters/side/beast.js) |
| 531 | [src/data/characters/side/pot.js](../../../src/data/characters/side/pot.js) |
| 532 | [src/data/characters/side/drain.js](../../../src/data/characters/side/drain.js) |
| 533 | [src/data/characters/side/saint.js](../../../src/data/characters/side/saint.js) |
| 534 | [src/data/characters/side/blame.js](../../../src/data/characters/side/blame.js) |
| 535 | [src/data/scenes/evl/z_events.js](../../../src/data/scenes/evl/z_events.js) |
| 536 | [src/data/world/hall/huashan.js](../../../src/data/world/hall/huashan.js) |
| 537 | [src/data/world/hall/shaolin.js](../../../src/data/world/hall/shaolin.js) |
| 538 | [src/data/world/hall/namgung.js](../../../src/data/world/hall/namgung.js) |
| 539 | [src/data/world/hall/tang.js](../../../src/data/world/hall/tang.js) |
| 540 | [src/data/world/hall/demon.js](../../../src/data/world/hall/demon.js) |
| 541 | [src/data/world/hall/nokrim.js](../../../src/data/world/hall/nokrim.js) |
| 542 | [src/data/world/hall/heishui.js](../../../src/data/world/hall/heishui.js) |
| 543 | [src/data/world/hall/river.js](../../../src/data/world/hall/river.js) |
| 544 | [src/data/world/hall/bingung.js](../../../src/data/world/hall/bingung.js) |
| 545 | [src/data/world/hall/jinyiwei.js](../../../src/data/world/hall/jinyiwei.js) |
| 546 | [src/data/world/hall/haomun.js](../../../src/data/world/hall/haomun.js) |
| 547 | [src/data/world/hall/gaibang.js](../../../src/data/world/hall/gaibang.js) |
| 548 | [src/data/world/hall/tiejian.js](../../../src/data/world/hall/tiejian.js) |
| 549 | [src/data/world/hall/common.js](../../../src/data/world/hall/common.js) |
| 550 | [src/data/world/season.js](../../../src/data/world/season.js) |
| 551 | [src/engine/activities/side.js](../../../src/engine/activities/side.js) |
| 552 | [src/engine/world/hall.js](../../../src/engine/world/hall.js) |
| 553 | [src/engine/world/season.js](../../../src/engine/world/season.js) |
| 554 | [src/data/dialogue/contact.js](../../../src/data/dialogue/contact.js) |
| 555 | [src/engine/world/contact.js](../../../src/engine/world/contact.js) |
| 556 | [src/data/events/hearsay.js](../../../src/data/events/hearsay.js) |
| 557 | [src/data/world/hear/home_a.js](../../../src/data/world/hear/home_a.js) |
| 558 | [src/data/world/hear/home_b.js](../../../src/data/world/hear/home_b.js) |
| 559 | [src/data/world/hear/home_c.js](../../../src/data/world/hear/home_c.js) |
| 560 | [src/data/world/hear/kid_a.js](../../../src/data/world/hear/kid_a.js) |
| 561 | [src/data/world/hear/kid_b.js](../../../src/data/world/hear/kid_b.js) |
| 562 | [src/data/world/hear/kid_c.js](../../../src/data/world/hear/kid_c.js) |
| 563 | [src/data/world/hear/kid_d.js](../../../src/data/world/hear/kid_d.js) |
| 564 | [src/data/world/hear/march.js](../../../src/data/world/hear/march.js) |
| 565 | [src/data/world/hear/rumor_b.js](../../../src/data/world/hear/rumor_b.js) |
| 566 | [src/data/world/hear/rumor_c.js](../../../src/data/world/hear/rumor_c.js) |
| 567 | [src/data/world/hear/rumor_d.js](../../../src/data/world/hear/rumor_d.js) |
| 568 | [src/data/world/townyear.js](../../../src/data/world/townyear.js) |
| 569 | [src/data/events/village.js](../../../src/data/events/village.js) |
| 570 | [src/data/world/village/a.js](../../../src/data/world/village/a.js) |
| 571 | [src/data/world/village/b.js](../../../src/data/world/village/b.js) |
| 572 | [src/data/world/village/c.js](../../../src/data/world/village/c.js) |
| 573 | [src/data/world/spawn.js](../../../src/data/world/spawn.js) |
| 574 | [src/engine/activities/hearsay.js](../../../src/engine/activities/hearsay.js) |
| 575 | [src/engine/world/village.js](../../../src/engine/world/village.js) |
| 576 | [src/engine/world/spawn.js](../../../src/engine/world/spawn.js) |
| 577 | [src/data/origins/calling/doctor.js](../../../src/data/origins/calling/doctor.js) |
| 578 | [src/data/origins/calling/herb.js](../../../src/data/origins/calling/herb.js) |
| 579 | [src/data/origins/calling/merchant.js](../../../src/data/origins/calling/merchant.js) |
| 580 | [src/data/origins/calling/farm.js](../../../src/data/origins/calling/farm.js) |
| 581 | [src/data/origins/calling/office.js](../../../src/data/origins/calling/office.js) |
| 582 | [src/data/origins/calling/escort.js](../../../src/data/origins/calling/escort.js) |
| 583 | [src/engine/activities/calling.js](../../../src/engine/activities/calling.js) |
| 584 | [src/data/scenes/inner.js](../../../src/data/scenes/inner.js) |
| 585 | [src/engine/systems/inner.js](../../../src/engine/systems/inner.js) |
| 586 | [src/data/cultivation/milk.js](../../../src/data/cultivation/milk.js) |
| 587 | [src/data/cultivation/boon.js](../../../src/data/cultivation/boon.js) |
| 588 | [src/engine/activities/boon.js](../../../src/engine/activities/boon.js) |
| 589 | [src/engine/activities/milk.js](../../../src/engine/activities/milk.js) |
| 590 | [src/engine/world/siteev.js](../../../src/engine/world/siteev.js) |
| 591 | [src/engine/world/sphere.js](../../../src/engine/world/sphere.js) |
| 592 | [src/engine/world/townyear.js](../../../src/engine/world/townyear.js) |
| 593 | [src/data/characters/heir.js](../../../src/data/characters/heir.js) |
| 594 | [src/engine/systems/heir.js](../../../src/engine/systems/heir.js) |
| 595 | [src/data/cultivation/pill_envy.js](../../../src/data/cultivation/pill_envy.js) |
| 596 | [src/engine/activities/pill_envy.js](../../../src/engine/activities/pill_envy.js) |
| 597 | [src/data/scenes/act_succ.js](../../../src/data/scenes/act_succ.js) |
| 598 | [src/engine/world/succ.js](../../../src/engine/world/succ.js) |
| 599 | [src/data/scenes/yongbong.js](../../../src/data/scenes/yongbong.js) |
| 600 | [src/data/scenes/yongbong_days.js](../../../src/data/scenes/yongbong_days.js) |
| 601 | [src/engine/activities/yongbong.js](../../../src/engine/activities/yongbong.js) |
| 602 | [src/engine/activities/evtax.js](../../../src/engine/activities/evtax.js) |
| 603 | [src/engine/world/ways.js](../../../src/engine/world/ways.js) |
| 604 | [src/engine/world/journey.js](../../../src/engine/world/journey.js) |
| 605 | [src/engine/activities/chapters.js](../../../src/engine/activities/chapters.js) |
| 606 | [src/engine/activities/aim.js](../../../src/engine/activities/aim.js) |
| 607 | [src/data/events/when.js](../../../src/data/events/when.js) |
| 608 | [src/data/events/when_events.js](../../../src/data/events/when_events.js) |
| 609 | [src/data/scenes/evl/z2_01.js](../../../src/data/scenes/evl/z2_01.js) |
| 610 | [src/data/scenes/evl/z2_02.js](../../../src/data/scenes/evl/z2_02.js) |
| 611 | [src/data/scenes/evl/z2_03.js](../../../src/data/scenes/evl/z2_03.js) |
| 612 | [src/data/scenes/evl/z2_04.js](../../../src/data/scenes/evl/z2_04.js) |
| 613 | [src/data/scenes/evl/z2_05.js](../../../src/data/scenes/evl/z2_05.js) |
| 614 | [src/data/scenes/evl/z2_06.js](../../../src/data/scenes/evl/z2_06.js) |
| 615 | [src/data/scenes/evl/z2_07.js](../../../src/data/scenes/evl/z2_07.js) |
| 616 | [src/data/scenes/evl/z2_08.js](../../../src/data/scenes/evl/z2_08.js) |
| 617 | [src/data/scenes/evl/z2_09.js](../../../src/data/scenes/evl/z2_09.js) |
| 618 | [src/data/scenes/evl/z2_10.js](../../../src/data/scenes/evl/z2_10.js) |
| 619 | [src/data/scenes/evl/z2_11.js](../../../src/data/scenes/evl/z2_11.js) |
| 620 | [src/data/scenes/evl/z2_12.js](../../../src/data/scenes/evl/z2_12.js) |
| 621 | [src/data/scenes/evl/z2_13.js](../../../src/data/scenes/evl/z2_13.js) |
| 622 | [src/data/scenes/evl/z2_14.js](../../../src/data/scenes/evl/z2_14.js) |
| 623 | [src/data/scenes/evl/z2_15.js](../../../src/data/scenes/evl/z2_15.js) |
| 624 | [src/data/scenes/evl/z2_16.js](../../../src/data/scenes/evl/z2_16.js) |
| 625 | [src/engine/events/when.js](../../../src/engine/events/when.js) |
| 626 | [src/engine/relationships/consent.js](../../../src/engine/relationships/consent.js) |
| 627 | [src/engine/relationships/talkturn.js](../../../src/engine/relationships/talkturn.js) |
| 628 | [src/engine/events/record.js](../../../src/engine/events/record.js) |
| 629 | [src/engine/events/small.js](../../../src/engine/events/small.js) |
| 630 | [src/data/scenes/auto/a1.js](../../../src/data/scenes/auto/a1.js) |
| 631 | [src/data/scenes/auto/a2.js](../../../src/data/scenes/auto/a2.js) |
| 632 | [src/data/scenes/auto/a3.js](../../../src/data/scenes/auto/a3.js) |
| 633 | [src/data/scenes/auto/a4.js](../../../src/data/scenes/auto/a4.js) |
| 634 | [src/data/scenes/auto/a5.js](../../../src/data/scenes/auto/a5.js) |
| 635 | [src/data/scenes/auto/a6.js](../../../src/data/scenes/auto/a6.js) |
| 636 | [src/data/scenes/auto/a7.js](../../../src/data/scenes/auto/a7.js) |
| 637 | [src/data/scenes/auto/a8.js](../../../src/data/scenes/auto/a8.js) |
| 638 | [src/data/scenes/auto/a9.js](../../../src/data/scenes/auto/a9.js) |
| 639 | [src/data/scenes/auto/a10.js](../../../src/data/scenes/auto/a10.js) |
| 640 | [src/data/scenes/auto/a11.js](../../../src/data/scenes/auto/a11.js) |
| 641 | [src/data/scenes/auto/a12.js](../../../src/data/scenes/auto/a12.js) |
| 642 | [src/data/scenes/auto/a13.js](../../../src/data/scenes/auto/a13.js) |
| 643 | [src/data/scenes/auto/a14.js](../../../src/data/scenes/auto/a14.js) |
| 644 | [src/data/scenes/auto/e2_01.js](../../../src/data/scenes/auto/e2_01.js) |
| 645 | [src/data/scenes/draw/e2_02.js](../../../src/data/scenes/draw/e2_02.js) |
| 646 | [src/data/scenes/draw/e2_03.js](../../../src/data/scenes/draw/e2_03.js) |
| 647 | [src/data/scenes/draw/e2_04.js](../../../src/data/scenes/draw/e2_04.js) |
| 648 | [src/data/scenes/draw/e2_05.js](../../../src/data/scenes/draw/e2_05.js) |
| 649 | [src/data/scenes/draw/e2_06.js](../../../src/data/scenes/draw/e2_06.js) |
| 650 | [src/data/scenes/draw/e2_07.js](../../../src/data/scenes/draw/e2_07.js) |
| 651 | [src/data/scenes/draw/e2_08.js](../../../src/data/scenes/draw/e2_08.js) |
| 652 | [src/data/scenes/draw/e2_09.js](../../../src/data/scenes/draw/e2_09.js) |
| 653 | [src/data/scenes/draw/e2_10.js](../../../src/data/scenes/draw/e2_10.js) |
| 654 | [src/data/scenes/draw/e2_11.js](../../../src/data/scenes/draw/e2_11.js) |
| 655 | [src/data/scenes/draw/e2_12.js](../../../src/data/scenes/draw/e2_12.js) |
| 656 | [src/data/scenes/draw/e2_13.js](../../../src/data/scenes/draw/e2_13.js) |
| 657 | [src/data/scenes/draw/e2_14.js](../../../src/data/scenes/draw/e2_14.js) |
| 658 | [src/data/scenes/draw/e2_15.js](../../../src/data/scenes/draw/e2_15.js) |
| 659 | [src/data/scenes/draw/e2_16.js](../../../src/data/scenes/draw/e2_16.js) |
| 660 | [src/data/scenes/draw/e3_palace.js](../../../src/data/scenes/draw/e3_palace.js) |
| 661 | [src/data/scenes/draw/e3_rest.js](../../../src/data/scenes/draw/e3_rest.js) |
| 662 | [src/data/scenes/auto/e2_02.js](../../../src/data/scenes/auto/e2_02.js) |
| 663 | [src/data/scenes/auto/e2_03.js](../../../src/data/scenes/auto/e2_03.js) |
| 664 | [src/data/scenes/auto/e2_04.js](../../../src/data/scenes/auto/e2_04.js) |
| 665 | [src/data/scenes/auto/e2_05.js](../../../src/data/scenes/auto/e2_05.js) |
| 666 | [src/data/scenes/auto/e2_06.js](../../../src/data/scenes/auto/e2_06.js) |
| 667 | [src/data/scenes/auto/e2_07.js](../../../src/data/scenes/auto/e2_07.js) |
| 668 | [src/data/scenes/auto/e2_08.js](../../../src/data/scenes/auto/e2_08.js) |
| 669 | [src/data/scenes/auto/e2_09.js](../../../src/data/scenes/auto/e2_09.js) |
| 670 | [src/data/scenes/auto/e2_10.js](../../../src/data/scenes/auto/e2_10.js) |
| 671 | [src/data/scenes/auto/e2_11.js](../../../src/data/scenes/auto/e2_11.js) |
| 672 | [src/data/scenes/auto/e2_12.js](../../../src/data/scenes/auto/e2_12.js) |
| 673 | [src/data/scenes/auto/e2_13.js](../../../src/data/scenes/auto/e2_13.js) |
| 674 | [src/data/scenes/auto/e2_14.js](../../../src/data/scenes/auto/e2_14.js) |
| 675 | [src/data/scenes/auto/e2_15.js](../../../src/data/scenes/auto/e2_15.js) |
| 676 | [src/data/scenes/auto/e2_16.js](../../../src/data/scenes/auto/e2_16.js) |
| 677 | [src/data/scenes/auto/chat1.js](../../../src/data/scenes/auto/chat1.js) |
| 678 | [src/data/scenes/auto/chat2.js](../../../src/data/scenes/auto/chat2.js) |
| 679 | [src/data/world/legacy.js](../../../src/data/world/legacy.js) |
| 680 | [src/engine/world/legacy.js](../../../src/engine/world/legacy.js) |
| 681 | [src/engine/events/trifle.js](../../../src/engine/events/trifle.js) |
| 682 | [src/data/events/trifle/ledger.js](../../../src/data/events/trifle/ledger.js) |
| 683 | [src/data/events/trifle/minor.js](../../../src/data/events/trifle/minor.js) |
| 684 | [src/data/events/trifle/calling.js](../../../src/data/events/trifle/calling.js) |
| 685 | [src/data/events/trifle/common.js](../../../src/data/events/trifle/common.js) |
| 686 | [src/engine/events/selfact.js](../../../src/engine/events/selfact.js) |
| 687 | [src/engine/relationships/known.js](../../../src/engine/relationships/known.js) |
| 688 | [src/engine/events/monthlog.js](../../../src/engine/events/monthlog.js) |
| 689 | [src/engine/events/selfback.js](../../../src/engine/events/selfback.js) |
| 690 | [src/ui/ui-pre.js](../../../src/ui/ui-pre.js) |
| 691 | [src/engine/combat/statuses.js](../../../src/engine/combat/statuses.js) |
| 692 | [src/engine/systems/poison.js](../../../src/engine/systems/poison.js) |
| 693 | [src/ui/account.js](../../../src/ui/account.js) |
| 694 | [src/ui/triset.js](../../../src/ui/triset.js) |
| 695 | [src/ui/core.js](../../../src/ui/core.js) |
| 696 | [src/ui/legacyui.js](../../../src/ui/legacyui.js) |
| 697 | [src/data/world/mapgeo.js](../../../src/data/world/mapgeo.js) |
| 698 | [src/ui/worldmap.js](../../../src/ui/worldmap.js) |
| 699 | [src/ui/mapui.js](../../../src/ui/mapui.js) |
| 700 | [src/ui/mapmoment.js](../../../src/ui/mapmoment.js) |
| 701 | [src/data/characters/cast-portraits.js](../../../src/data/characters/cast-portraits.js) |
| 702 | [src/data/characters/cast-wear.js](../../../src/data/characters/cast-wear.js) |
| 703 | [src/ui/cast-visuals.js](../../../src/ui/cast-visuals.js) |
| 704 | [src/ui/leadtalk.js](../../../src/ui/leadtalk.js) |
| 705 | [src/ui/scenetalk.js](../../../src/ui/scenetalk.js) |
| 706 | [src/ui/market.js](../../../src/ui/market.js) |
| 707 | [src/ui/outing.js](../../../src/ui/outing.js) |
| 708 | [src/ui/chapter.js](../../../src/ui/chapter.js) |
| 709 | [src/ui/annals.js](../../../src/ui/annals.js) |
| 710 | [src/data/dialogue/say/dajeong.js](../../../src/data/dialogue/say/dajeong.js) |
| 711 | [src/data/dialogue/say/dangcha.js](../../../src/data/dialogue/say/dangcha.js) |
| 712 | [src/data/dialogue/say/gojip.js](../../../src/data/dialogue/say/gojip.js) |
| 713 | [src/data/dialogue/say/habit_eye.js](../../../src/data/dialogue/say/habit_eye.js) |
| 714 | [src/data/dialogue/say/heoyeong.js](../../../src/data/dialogue/say/heoyeong.js) |
| 715 | [src/data/dialogue/say/jitgut.js](../../../src/data/dialogue/say/jitgut.js) |
| 716 | [src/data/dialogue/say/naeng.js](../../../src/data/dialogue/say/naeng.js) |
| 717 | [src/data/dialogue/say/neugeut.js](../../../src/data/dialogue/say/neugeut.js) |
| 718 | [src/data/dialogue/say/old.js](../../../src/data/dialogue/say/old.js) |
| 719 | [src/data/dialogue/say/old2.js](../../../src/data/dialogue/say/old2.js) |
| 720 | [src/data/dialogue/say/old3.js](../../../src/data/dialogue/say/old3.js) |
| 721 | [src/data/dialogue/say/old4.js](../../../src/data/dialogue/say/old4.js) |
| 722 | [src/data/dialogue/say/old5.js](../../../src/data/dialogue/say/old5.js) |
| 723 | [src/data/dialogue/say/old6.js](../../../src/data/dialogue/say/old6.js) |
| 724 | [src/data/dialogue/say/plain.js](../../../src/data/dialogue/say/plain.js) |
| 725 | [src/data/dialogue/say/now.js](../../../src/data/dialogue/say/now.js) |
| 726 | [src/data/dialogue/say/deep.js](../../../src/data/dialogue/say/deep.js) |
| 727 | [src/data/dialogue/say/old7.js](../../../src/data/dialogue/say/old7.js) |
| 728 | [src/data/dialogue/say/sem.js](../../../src/data/dialogue/say/sem.js) |
| 729 | [src/data/dialogue/say/spar_foe.js](../../../src/data/dialogue/say/spar_foe.js) |
| 730 | [src/data/dialogue/say/suda.js](../../../src/data/dialogue/say/suda.js) |
| 731 | [src/data/dialogue/say/ttukttuk.js](../../../src/data/dialogue/say/ttukttuk.js) |
| 732 | [src/data/dialogue/say/uiri.js](../../../src/data/dialogue/say/uiri.js) |
| 733 | [src/data/dialogue/say/work.js](../../../src/data/dialogue/say/work.js) |
| 734 | [src/data/dialogue/say/yeorim.js](../../../src/data/dialogue/say/yeorim.js) |
| 735 | [src/engine/relationships/npcreg.js](../../../src/engine/relationships/npcreg.js) |
| 736 | [src/engine/relationships/npcsay.js](../../../src/engine/relationships/npcsay.js) |
| 737 | [src/data/dialogue/say/chat_warm.js](../../../src/data/dialogue/say/chat_warm.js) |
| 738 | [src/data/dialogue/say/chat_loud.js](../../../src/data/dialogue/say/chat_loud.js) |
| 739 | [src/data/dialogue/say/chat_quiet.js](../../../src/data/dialogue/say/chat_quiet.js) |
| 740 | [src/data/dialogue/say/chat_master.js](../../../src/data/dialogue/say/chat_master.js) |
| 741 | [src/data/dialogue/say/chat_event.js](../../../src/data/dialogue/say/chat_event.js) |
| 742 | [src/engine/relationships/npcchat.js](../../../src/engine/relationships/npcchat.js) |
| 743 | [src/data/cultivation/situ_traits.js](../../../src/data/cultivation/situ_traits.js) |
| 744 | [src/engine/events/situ.js](../../../src/engine/events/situ.js) |
| 745 | [src/data/events/draw_weight.js](../../../src/data/events/draw_weight.js) |
| 746 | [src/engine/events/pool.js](../../../src/engine/events/pool.js) |
| 747 | [src/engine/events/draw.js](../../../src/engine/events/draw.js) |
| 748 | [src/data/scenes/draw/first.js](../../../src/data/scenes/draw/first.js) |
| 749 | [src/data/scenes/draw/w1_band.js](../../../src/data/scenes/draw/w1_band.js) |
| 750 | [src/data/scenes/draw/w1_friend.js](../../../src/data/scenes/draw/w1_friend.js) |
| 751 | [src/data/scenes/draw/w1_hurt.js](../../../src/data/scenes/draw/w1_hurt.js) |
| 752 | [src/data/scenes/draw/w1_kin.js](../../../src/data/scenes/draw/w1_kin.js) |
| 753 | [src/data/scenes/draw/w1_master.js](../../../src/data/scenes/draw/w1_master.js) |
| 754 | [src/data/scenes/draw/w1_men.js](../../../src/data/scenes/draw/w1_men.js) |
| 755 | [src/data/scenes/draw/w1_offer.js](../../../src/data/scenes/draw/w1_offer.js) |
| 756 | [src/data/scenes/draw/w1_past.js](../../../src/data/scenes/draw/w1_past.js) |
| 757 | [src/data/scenes/draw/w1_road.js](../../../src/data/scenes/draw/w1_road.js) |
| 758 | [src/data/scenes/draw/w1_spare.js](../../../src/data/scenes/draw/w1_spare.js) |
| 759 | [src/data/scenes/draw/w1_wall.js](../../../src/data/scenes/draw/w1_wall.js) |
| 760 | [src/data/scenes/draw/w1_war.js](../../../src/data/scenes/draw/w1_war.js) |
| 761 | [src/data/scenes/draw/w2_bd.js](../../../src/data/scenes/draw/w2_bd.js) |
| 762 | [src/data/scenes/draw/w2_elixir.js](../../../src/data/scenes/draw/w2_elixir.js) |
| 763 | [src/data/scenes/draw/w2_kid.js](../../../src/data/scenes/draw/w2_kid.js) |
| 764 | [src/data/scenes/draw/w2_kin.js](../../../src/data/scenes/draw/w2_kin.js) |
| 765 | [src/data/scenes/draw/w2_ln.js](../../../src/data/scenes/draw/w2_ln.js) |
| 766 | [src/data/scenes/draw/w2_lova.js](../../../src/data/scenes/draw/w2_lova.js) |
| 767 | [src/data/scenes/draw/w2_lovb.js](../../../src/data/scenes/draw/w2_lovb.js) |
| 768 | [src/data/scenes/draw/w2_md.js](../../../src/data/scenes/draw/w2_md.js) |
| 769 | [src/data/scenes/draw/w2_mentor.js](../../../src/data/scenes/draw/w2_mentor.js) |
| 770 | [src/data/scenes/draw/w2_road.js](../../../src/data/scenes/draw/w2_road.js) |
| 771 | [src/data/scenes/draw/w2_spare.js](../../../src/data/scenes/draw/w2_spare.js) |
| 772 | [src/data/scenes/draw/w2_war.js](../../../src/data/scenes/draw/w2_war.js) |
| 773 | [src/data/scenes/draw/w2_world.js](../../../src/data/scenes/draw/w2_world.js) |
| 774 | [src/data/scenes/draw/w3_band.js](../../../src/data/scenes/draw/w3_band.js) |
| 775 | [src/data/scenes/draw/w3_book.js](../../../src/data/scenes/draw/w3_book.js) |
| 776 | [src/data/scenes/draw/w3_disciple.js](../../../src/data/scenes/draw/w3_disciple.js) |
| 777 | [src/data/scenes/draw/w3_kin.js](../../../src/data/scenes/draw/w3_kin.js) |
| 778 | [src/data/scenes/draw/w3_love.js](../../../src/data/scenes/draw/w3_love.js) |
| 779 | [src/data/scenes/draw/w3_master.js](../../../src/data/scenes/draw/w3_master.js) |
| 780 | [src/data/scenes/draw/w3_md.js](../../../src/data/scenes/draw/w3_md.js) |
| 781 | [src/data/scenes/draw/w3_road.js](../../../src/data/scenes/draw/w3_road.js) |
| 782 | [src/data/scenes/draw/w3_war.js](../../../src/data/scenes/draw/w3_war.js) |
| 783 | [src/data/scenes/draw/w3_world.js](../../../src/data/scenes/draw/w3_world.js) |
| 784 | [src/data/scenes/draw/w4_band.js](../../../src/data/scenes/draw/w4_band.js) |
| 785 | [src/data/scenes/draw/w4_blade.js](../../../src/data/scenes/draw/w4_blade.js) |
| 786 | [src/data/scenes/draw/w4_clan.js](../../../src/data/scenes/draw/w4_clan.js) |
| 787 | [src/data/scenes/draw/w4_demon.js](../../../src/data/scenes/draw/w4_demon.js) |
| 788 | [src/data/scenes/draw/w4_kin.js](../../../src/data/scenes/draw/w4_kin.js) |
| 789 | [src/data/scenes/draw/w4_love.js](../../../src/data/scenes/draw/w4_love.js) |
| 790 | [src/data/scenes/draw/w4_master.js](../../../src/data/scenes/draw/w4_master.js) |
| 791 | [src/data/scenes/draw/w4_road.js](../../../src/data/scenes/draw/w4_road.js) |
| 792 | [src/data/scenes/draw/w5_start.js](../../../src/data/scenes/draw/w5_start.js) |
| 793 | [src/data/scenes/draw/w5_a.js](../../../src/data/scenes/draw/w5_a.js) |
| 794 | [src/data/scenes/draw/w5_b.js](../../../src/data/scenes/draw/w5_b.js) |
| 795 | [src/data/scenes/draw/w5_c.js](../../../src/data/scenes/draw/w5_c.js) |
| 796 | [src/data/scenes/draw/w5_d.js](../../../src/data/scenes/draw/w5_d.js) |
| 797 | [src/data/scenes/draw/w5_e.js](../../../src/data/scenes/draw/w5_e.js) |
| 798 | [src/data/scenes/draw/w5_f.js](../../../src/data/scenes/draw/w5_f.js) |
| 799 | [src/data/scenes/draw/w5_g.js](../../../src/data/scenes/draw/w5_g.js) |
| 800 | [src/data/scenes/draw/w5_h.js](../../../src/data/scenes/draw/w5_h.js) |
| 801 | [src/data/scenes/draw/w6_a.js](../../../src/data/scenes/draw/w6_a.js) |
| 802 | [src/data/scenes/draw/w6_b.js](../../../src/data/scenes/draw/w6_b.js) |
| 803 | [src/data/scenes/draw/e1_a.js](../../../src/data/scenes/draw/e1_a.js) |
| 804 | [src/data/scenes/draw/e1_b.js](../../../src/data/scenes/draw/e1_b.js) |
| 805 | [src/data/scenes/draw/e2_01.js](../../../src/data/scenes/draw/e2_01.js) |
| 806 | [src/data/scenes/draw/zz_ready.js](../../../src/data/scenes/draw/zz_ready.js) |
| 807 | [src/engine/relationships/abode.js](../../../src/engine/relationships/abode.js) |
| 808 | [src/ui/wayui.js](../../../src/ui/wayui.js) |
| 809 | [src/ui/relationships.js](../../../src/ui/relationships.js) |
| 810 | [src/ui/bagui.js](../../../src/ui/bagui.js) |
| 811 | [src/ui/statuses.js](../../../src/ui/statuses.js) |
| 812 | [src/ui/cutscenes.js](../../../src/ui/cutscenes.js) |
| 813 | [src/ui/resume.js](../../../src/ui/resume.js) |
| 814 | [src/ui/recap.js](../../../src/ui/recap.js) |
| 815 | [src/ui/ui.js](../../../src/ui/ui.js) |
| 816 | [src/ui/codex.js](../../../src/ui/codex.js) |

### v3.html

base: `(없음)`

| 순서 | 파일 |
| --- | --- |

## 엔진·UI 코드

| 경로 | 줄 수 | 직접 로드한 진입점 |
| --- | --- | --- |
| [src/combat/duel/gan.css](../../../src/combat/duel/gan.css) | 144 | 직접 src 목록 없음 |
| [src/combat/duel/gan.js](../../../src/combat/duel/gan.js) | 405 | src/combat/duel/index.html #12 |
| [src/combat/engine/bout.js](../../../src/combat/engine/bout.js) | 3906 | src/combat/duel/index.html #8, src/combat/skirmish/index.html #8, v2/index.html #413 |
| [src/combat/engine/conditions.js](../../../src/combat/engine/conditions.js) | 905 | src/combat/duel/index.html #7, src/combat/skirmish/index.html #7, v2/index.html #4 |
| [src/combat/shared/auto.js](../../../src/combat/shared/auto.js) | 38 | src/combat/duel/index.html #10, src/combat/skirmish/index.html #10 |
| [src/combat/shared/bout-cast.js](../../../src/combat/shared/bout-cast.js) | 15 | src/combat/skirmish/index.html #11 |
| [src/combat/shared/cast.js](../../../src/combat/shared/cast.js) | 73 | src/combat/duel/index.html #1, src/combat/skirmish/index.html #1 |
| [src/combat/shared/figfit.js](../../../src/combat/shared/figfit.js) | 45 | src/combat/duel/index.html #2, src/combat/skirmish/index.html #2 |
| [src/combat/shared/fx.js](../../../src/combat/shared/fx.js) | 156 | src/combat/duel/index.html #4, src/combat/skirmish/index.html #4 |
| [src/combat/shared/moves.js](../../../src/combat/shared/moves.js) | 206 | src/combat/duel/index.html #11 |
| [src/combat/shared/status-ui.js](../../../src/combat/shared/status-ui.js) | 112 | src/combat/duel/index.html #13, src/combat/skirmish/index.html #13 |
| [src/combat/shared/strike.js](../../../src/combat/shared/strike.js) | 150 | src/combat/duel/index.html #3, src/combat/skirmish/index.html #3 |
| [src/combat/shared/wake.js](../../../src/combat/shared/wake.js) | 59 | src/combat/duel/index.html #6, src/combat/skirmish/index.html #6 |
| [src/combat/shared/wakefx.js](../../../src/combat/shared/wakefx.js) | 362 | src/combat/duel/index.html #9, src/combat/skirmish/index.html #9, v2/index.html #1 |
| [src/combat/skirmish/ilhap.css](../../../src/combat/skirmish/ilhap.css) | 417 | 직접 src 목록 없음 |
| [src/combat/skirmish/ilhap.js](../../../src/combat/skirmish/ilhap.js) | 498 | src/combat/skirmish/index.html #12 |
| [src/engine/activities/aim.js](../../../src/engine/activities/aim.js) | 89 | v2/index.html #606 |
| [src/engine/activities/arcs.js](../../../src/engine/activities/arcs.js) | 328 | v2/index.html #442 |
| [src/engine/activities/boon.js](../../../src/engine/activities/boon.js) | 188 | v2/index.html #588 |
| [src/engine/activities/calling.js](../../../src/engine/activities/calling.js) | 128 | v2/index.html #583 |
| [src/engine/activities/chapters.js](../../../src/engine/activities/chapters.js) | 101 | v2/index.html #605 |
| [src/engine/activities/compfx.js](../../../src/engine/activities/compfx.js) | 40 | v2/index.html #512 |
| [src/engine/activities/crossing.js](../../../src/engine/activities/crossing.js) | 57 | v2/index.html #514 |
| [src/engine/activities/evtax.js](../../../src/engine/activities/evtax.js) | 157 | v2/index.html #602 |
| [src/engine/activities/hearsay.js](../../../src/engine/activities/hearsay.js) | 127 | v2/index.html #574 |
| [src/engine/activities/leadbit.js](../../../src/engine/activities/leadbit.js) | 73 | v2/index.html #511 |
| [src/engine/activities/leadborn.js](../../../src/engine/activities/leadborn.js) | 81 | v2/index.html #445 |
| [src/engine/activities/leadev.js](../../../src/engine/activities/leadev.js) | 552 | v2/index.html #509 |
| [src/engine/activities/milk.js](../../../src/engine/activities/milk.js) | 69 | v2/index.html #589 |
| [src/engine/activities/outing.js](../../../src/engine/activities/outing.js) | 234 | v2/index.html #520 |
| [src/engine/activities/partings.js](../../../src/engine/activities/partings.js) | 200 | v2/index.html #523 |
| [src/engine/activities/pill_envy.js](../../../src/engine/activities/pill_envy.js) | 44 | v2/index.html #596 |
| [src/engine/activities/side.js](../../../src/engine/activities/side.js) | 79 | v2/index.html #551 |
| [src/engine/activities/teach.js](../../../src/engine/activities/teach.js) | 81 | v2/index.html #454 |
| [src/engine/activities/yongbong.js](../../../src/engine/activities/yongbong.js) | 314 | v2/index.html #601 |
| [src/engine/combat/gauge.js](../../../src/engine/combat/gauge.js) | 246 | v2/index.html #264 |
| [src/engine/combat/killstar.js](../../../src/engine/combat/killstar.js) | 145 | v2/index.html #243 |
| [src/engine/combat/power.js](../../../src/engine/combat/power.js) | 108 | v2/index.html #265 |
| [src/engine/combat/statuses.js](../../../src/engine/combat/statuses.js) | 1114 | v2/index.html #691 |
| [src/engine/combat/tournaments.js](../../../src/engine/combat/tournaments.js) | 471 | v2/index.html #426 |
| [src/engine/combat/war.js](../../../src/engine/combat/war.js) | 541 | v2/index.html #301 |
| [src/engine/combat/warlife.js](../../../src/engine/combat/warlife.js) | 382 | v2/index.html #302 |
| [src/engine/core/random.js](../../../src/engine/core/random.js) | 17 | v2/index.html #158 |
| [src/engine/cultivation/arms.js](../../../src/engine/cultivation/arms.js) | 270 | v2/index.html #257 |
| [src/engine/cultivation/artfx.js](../../../src/engine/cultivation/artfx.js) | 415 | v2/index.html #248 |
| [src/engine/cultivation/artgate.js](../../../src/engine/cultivation/artgate.js) | 129 | v2/index.html #260 |
| [src/engine/cultivation/body.js](../../../src/engine/cultivation/body.js) | 299 | v2/index.html #261 |
| [src/engine/cultivation/bodylog.js](../../../src/engine/cultivation/bodylog.js) | 189 | v2/index.html #262 |
| [src/engine/cultivation/bodylore.js](../../../src/engine/cultivation/bodylore.js) | 734 | v2/index.html #263 |
| [src/engine/cultivation/cult.js](../../../src/engine/cultivation/cult.js) | 858 | v2/index.html #304 |
| [src/engine/cultivation/forms.js](../../../src/engine/cultivation/forms.js) | 280 | v2/index.html #258 |
| [src/engine/cultivation/foundation.js](../../../src/engine/cultivation/foundation.js) | 232 | v2/index.html #424 |
| [src/engine/cultivation/grade.js](../../../src/engine/cultivation/grade.js) | 216 | v2/index.html #310 |
| [src/engine/cultivation/growk.js](../../../src/engine/cultivation/growk.js) | 34 | v2/index.html #346 |
| [src/engine/cultivation/heart.js](../../../src/engine/cultivation/heart.js) | 686 | v2/index.html #267 |
| [src/engine/cultivation/heirart.js](../../../src/engine/cultivation/heirart.js) | 243 | v2/index.html #290 |
| [src/engine/cultivation/madness.js](../../../src/engine/cultivation/madness.js) | 449 | v2/index.html #303 |
| [src/engine/cultivation/marks.js](../../../src/engine/cultivation/marks.js) | 408 | v2/index.html #266 |
| [src/engine/cultivation/qi.js](../../../src/engine/cultivation/qi.js) | 417 | v2/index.html #259 |
| [src/engine/cultivation/qinature.js](../../../src/engine/cultivation/qinature.js) | 85 | v2/index.html #251 |
| [src/engine/cultivation/repertoire.js](../../../src/engine/cultivation/repertoire.js) | 427 | v2/index.html #410 |
| [src/engine/cultivation/talent.js](../../../src/engine/cultivation/talent.js) | 844 | v2/index.html #242 |
| [src/engine/cultivation/train.js](../../../src/engine/cultivation/train.js) | 117 | v2/index.html #239 |
| [src/engine/cultivation/traitfx.js](../../../src/engine/cultivation/traitfx.js) | 171 | v2/index.html #244 |
| [src/engine/events/act.js](../../../src/engine/events/act.js) | 278 | v2/index.html #175 |
| [src/engine/events/bent.js](../../../src/engine/events/bent.js) | 162 | v2/index.html #345 |
| [src/engine/events/brink.js](../../../src/engine/events/brink.js) | 166 | v2/index.html #295 |
| [src/engine/events/cause.js](../../../src/engine/events/cause.js) | 36 | v2/index.html #166 |
| [src/engine/events/chain.js](../../../src/engine/events/chain.js) | 223 | v2/index.html #252 |
| [src/engine/events/choice.js](../../../src/engine/events/choice.js) | 897 | v2/index.html #412 |
| [src/engine/events/depth.js](../../../src/engine/events/depth.js) | 1508 | v2/index.html #256 |
| [src/engine/events/director.js](../../../src/engine/events/director.js) | 197 | v2/index.html #296 |
| [src/engine/events/door.js](../../../src/engine/events/door.js) | 31 | v2/index.html #176 |
| [src/engine/events/draw.js](../../../src/engine/events/draw.js) | 229 | v2/index.html #747 |
| [src/engine/events/edge.js](../../../src/engine/events/edge.js) | 548 | v2/index.html #250 |
| [src/engine/events/editorial.js](../../../src/engine/events/editorial.js) | 67 | v2/index.html #415 |
| [src/engine/events/evledger.js](../../../src/engine/events/evledger.js) | 19 | v2/index.html #185 |
| [src/engine/events/fit.js](../../../src/engine/events/fit.js) | 609 | v2/index.html #254 |
| [src/engine/events/flow.js](../../../src/engine/events/flow.js) | 168 | v2/index.html #241 |
| [src/engine/events/foresee.js](../../../src/engine/events/foresee.js) | 495 | v2/index.html #246 |
| [src/engine/events/forks.js](../../../src/engine/events/forks.js) | 57 | v2/index.html #297 |
| [src/engine/events/fortune.js](../../../src/engine/events/fortune.js) | 183 | v2/index.html #249 |
| [src/engine/events/kindacts.js](../../../src/engine/events/kindacts.js) | 173 | v2/index.html #284 |
| [src/engine/events/labelvar.js](../../../src/engine/events/labelvar.js) | 80 | v2/index.html #411 |
| [src/engine/events/means.js](../../../src/engine/events/means.js) | 53 | v2/index.html #177 |
| [src/engine/events/monthlog.js](../../../src/engine/events/monthlog.js) | 130 | v2/index.html #688 |
| [src/engine/events/motive.js](../../../src/engine/events/motive.js) | 561 | v2/index.html #350 |
| [src/engine/events/offers.js](../../../src/engine/events/offers.js) | 351 | v2/index.html #292 |
| [src/engine/events/peril.js](../../../src/engine/events/peril.js) | 120 | v2/index.html #294 |
| [src/engine/events/planpath.js](../../../src/engine/events/planpath.js) | 201 | v2/index.html #348 |
| [src/engine/events/plight.js](../../../src/engine/events/plight.js) | 115 | v2/index.html #342 |
| [src/engine/events/pool.js](../../../src/engine/events/pool.js) | 75 | v2/index.html #746 |
| [src/engine/events/reader.js](../../../src/engine/events/reader.js) | 379 | v2/index.html #245 |
| [src/engine/events/record.js](../../../src/engine/events/record.js) | 68 | v2/index.html #628 |
| [src/engine/events/scene.js](../../../src/engine/events/scene.js) | 573 | v2/index.html #247 |
| [src/engine/events/scout.js](../../../src/engine/events/scout.js) | 133 | v2/index.html #281 |
| [src/engine/events/selfact.js](../../../src/engine/events/selfact.js) | 172 | v2/index.html #686 |
| [src/engine/events/selfback.js](../../../src/engine/events/selfback.js) | 61 | v2/index.html #689 |
| [src/engine/events/situ.js](../../../src/engine/events/situ.js) | 101 | v2/index.html #744 |
| [src/engine/events/small.js](../../../src/engine/events/small.js) | 37 | v2/index.html #629 |
| [src/engine/events/stakes.js](../../../src/engine/events/stakes.js) | 321 | v2/index.html #253 |
| [src/engine/events/stance.js](../../../src/engine/events/stance.js) | 658 | v2/index.html #341 |
| [src/engine/events/standoff.js](../../../src/engine/events/standoff.js) | 119 | v2/index.html #349 |
| [src/engine/events/trifle.js](../../../src/engine/events/trifle.js) | 202 | v2/index.html #681 |
| [src/engine/events/when.js](../../../src/engine/events/when.js) | 174 | v2/index.html #625 |
| [src/engine/life.js](../../../src/engine/life.js) | 11253 | v2/index.html #162 |
| [src/engine/organizations/bearing.js](../../../src/engine/organizations/bearing.js) | 36 | v2/index.html #288 |
| [src/engine/organizations/board.js](../../../src/engine/organizations/board.js) | 69 | v2/index.html #283 |
| [src/engine/organizations/bound.js](../../../src/engine/organizations/bound.js) | 455 | v2/index.html #299 |
| [src/engine/organizations/council.js](../../../src/engine/organizations/council.js) | 708 | v2/index.html #291 |
| [src/engine/organizations/estate.js](../../../src/engine/organizations/estate.js) | 365 | v2/index.html #298 |
| [src/engine/organizations/forcerun.js](../../../src/engine/organizations/forcerun.js) | 465 | v2/index.html #300 |
| [src/engine/organizations/orgs.js](../../../src/engine/organizations/orgs.js) | 474 | v2/index.html #276 |
| [src/engine/organizations/sapa.js](../../../src/engine/organizations/sapa.js) | 236 | v2/index.html #289 |
| [src/engine/organizations/seatlife.js](../../../src/engine/organizations/seatlife.js) | 235 | v2/index.html #269 |
| [src/engine/organizations/sect.js](../../../src/engine/organizations/sect.js) | 348 | v2/index.html #274 |
| [src/engine/organizations/sectyear.js](../../../src/engine/organizations/sectyear.js) | 154 | v2/index.html #255 |
| [src/engine/organizations/society.js](../../../src/engine/organizations/society.js) | 440 | v2/index.html #272 |
| [src/engine/relationships/abode.js](../../../src/engine/relationships/abode.js) | 152 | v2/index.html #807 |
| [src/engine/relationships/bondev.js](../../../src/engine/relationships/bondev.js) | 687 | v2/index.html #273 |
| [src/engine/relationships/circle.js](../../../src/engine/relationships/circle.js) | 381 | v2/index.html #280 |
| [src/engine/relationships/consent.js](../../../src/engine/relationships/consent.js) | 145 | v2/index.html #626 |
| [src/engine/relationships/continuity.js](../../../src/engine/relationships/continuity.js) | 110 | v2/index.html #414 |
| [src/engine/relationships/grudge.js](../../../src/engine/relationships/grudge.js) | 179 | v2/index.html #293 |
| [src/engine/relationships/known.js](../../../src/engine/relationships/known.js) | 87 | v2/index.html #687 |
| [src/engine/relationships/looks.js](../../../src/engine/relationships/looks.js) | 118 | v2/index.html #278 |
| [src/engine/relationships/marry.js](../../../src/engine/relationships/marry.js) | 502 | v2/index.html #279 |
| [src/engine/relationships/npcchat.js](../../../src/engine/relationships/npcchat.js) | 132 | v2/index.html #742 |
| [src/engine/relationships/npcreg.js](../../../src/engine/relationships/npcreg.js) | 69 | v2/index.html #735 |
| [src/engine/relationships/npcsay.js](../../../src/engine/relationships/npcsay.js) | 302 | v2/index.html #736 |
| [src/engine/relationships/persona.js](../../../src/engine/relationships/persona.js) | 85 | v2/index.html #163 |
| [src/engine/relationships/rapport.js](../../../src/engine/relationships/rapport.js) | 1013 | v2/index.html #282 |
| [src/engine/relationships/relationships.js](../../../src/engine/relationships/relationships.js) | 333 | v2/index.html #423 |
| [src/engine/relationships/romance.js](../../../src/engine/relationships/romance.js) | 435 | v2/index.html #277 |
| [src/engine/relationships/speech.js](../../../src/engine/relationships/speech.js) | 881 | v2/index.html #340 |
| [src/engine/relationships/talk.js](../../../src/engine/relationships/talk.js) | 336 | v2/index.html #240 |
| [src/engine/relationships/talkturn.js](../../../src/engine/relationships/talkturn.js) | 86 | v2/index.html #627 |
| [src/engine/relationships/ties.js](../../../src/engine/relationships/ties.js) | 470 | v2/index.html #268 |
| [src/engine/relationships/voice2.js](../../../src/engine/relationships/voice2.js) | 325 | v2/index.html #305 |
| [src/engine/systems/bag.js](../../../src/engine/systems/bag.js) | 120 | v2/index.html #517 |
| [src/engine/systems/economy.js](../../../src/engine/systems/economy.js) | 496 | v2/index.html #518 |
| [src/engine/systems/econtale.js](../../../src/engine/systems/econtale.js) | 50 | v2/index.html #521 |
| [src/engine/systems/giving.js](../../../src/engine/systems/giving.js) | 109 | v2/index.html #452 |
| [src/engine/systems/growth.js](../../../src/engine/systems/growth.js) | 635 | v2/index.html #447 |
| [src/engine/systems/heir.js](../../../src/engine/systems/heir.js) | 68 | v2/index.html #594 |
| [src/engine/systems/inner.js](../../../src/engine/systems/inner.js) | 125 | v2/index.html #585 |
| [src/engine/systems/mentor.js](../../../src/engine/systems/mentor.js) | 239 | v2/index.html #450 |
| [src/engine/systems/poison.js](../../../src/engine/systems/poison.js) | 63 | v2/index.html #692 |
| [src/engine/v2.js](../../../src/engine/v2.js) | 1330 | v2/index.html #441 |
| [src/engine/world.js](../../../src/engine/world.js) | 561 | v2/index.html #159 |
| [src/engine/world/afterwar.js](../../../src/engine/world/afterwar.js) | 18 | v2/index.html #446 |
| [src/engine/world/contact.js](../../../src/engine/world/contact.js) | 136 | v2/index.html #555 |
| [src/engine/world/endarcs.js](../../../src/engine/world/endarcs.js) | 538 | v2/index.html #286 |
| [src/engine/world/endv3.js](../../../src/engine/world/endv3.js) | 287 | v2/index.html #285 |
| [src/engine/world/epithet-provenance.js](../../../src/engine/world/epithet-provenance.js) | 496 | v2/index.html #425 |
| [src/engine/world/epithet.js](../../../src/engine/world/epithet.js) | 535 | v2/index.html #287 |
| [src/engine/world/hall.js](../../../src/engine/world/hall.js) | 70 | v2/index.html #552 |
| [src/engine/world/journey.js](../../../src/engine/world/journey.js) | 215 | v2/index.html #604 |
| [src/engine/world/land.js](../../../src/engine/world/land.js) | 176 | v2/index.html #507 |
| [src/engine/world/legacy.js](../../../src/engine/world/legacy.js) | 52 | v2/index.html #680 |
| [src/engine/world/newsline.js](../../../src/engine/world/newsline.js) | 41 | v2/index.html #270 |
| [src/engine/world/ordeal.js](../../../src/engine/world/ordeal.js) | 75 | v2/index.html #510 |
| [src/engine/world/reach.js](../../../src/engine/world/reach.js) | 231 | v2/index.html #506 |
| [src/engine/world/season.js](../../../src/engine/world/season.js) | 46 | v2/index.html #553 |
| [src/engine/world/site.js](../../../src/engine/world/site.js) | 120 | v2/index.html #508 |
| [src/engine/world/siteev.js](../../../src/engine/world/siteev.js) | 61 | v2/index.html #590 |
| [src/engine/world/spawn.js](../../../src/engine/world/spawn.js) | 47 | v2/index.html #576 |
| [src/engine/world/sphere.js](../../../src/engine/world/sphere.js) | 61 | v2/index.html #591 |
| [src/engine/world/succ.js](../../../src/engine/world/succ.js) | 85 | v2/index.html #598 |
| [src/engine/world/townyear.js](../../../src/engine/world/townyear.js) | 103 | v2/index.html #592 |
| [src/engine/world/v3core.js](../../../src/engine/world/v3core.js) | 346 | v2/index.html #422 |
| [src/engine/world/village.js](../../../src/engine/world/village.js) | 208 | v2/index.html #575 |
| [src/engine/world/ways.js](../../../src/engine/world/ways.js) | 124 | v2/index.html #603 |
| [src/engine/world/worldevents.js](../../../src/engine/world/worldevents.js) | 321 | v2/index.html #165 |
| [src/engine/world/worldgen.js](../../../src/engine/world/worldgen.js) | 936 | v2/index.html #161 |
| [src/engine/world/worldlife.js](../../../src/engine/world/worldlife.js) | 324 | v2/index.html #164 |
| [src/ui/account.js](../../../src/ui/account.js) | 124 | v2/index.html #693 |
| [src/ui/annals.js](../../../src/ui/annals.js) | 26 | v2/index.html #709 |
| [src/ui/bagui.js](../../../src/ui/bagui.js) | 66 | v2/index.html #810 |
| [src/ui/cast-visuals.css](../../../src/ui/cast-visuals.css) | 28 | 직접 src 목록 없음 |
| [src/ui/cast-visuals.js](../../../src/ui/cast-visuals.js) | 69 | v2/index.html #703 |
| [src/ui/chapter.js](../../../src/ui/chapter.js) | 46 | v2/index.html #708 |
| [src/ui/codex.css](../../../src/ui/codex.css) | 25 | 직접 src 목록 없음 |
| [src/ui/codex.js](../../../src/ui/codex.js) | 84 | v2/index.html #816 |
| [src/ui/core.js](../../../src/ui/core.js) | 1996 | v2/index.html #695 |
| [src/ui/cutscenes.js](../../../src/ui/cutscenes.js) | 88 | v2/index.html #812 |
| [src/ui/leadtalk.js](../../../src/ui/leadtalk.js) | 118 | v2/index.html #704 |
| [src/ui/legacyui.js](../../../src/ui/legacyui.js) | 28 | v2/index.html #696 |
| [src/ui/mapmoment.js](../../../src/ui/mapmoment.js) | 132 | v2/index.html #700 |
| [src/ui/mapui.js](../../../src/ui/mapui.js) | 188 | v2/index.html #699 |
| [src/ui/market.js](../../../src/ui/market.js) | 133 | v2/index.html #706 |
| [src/ui/outing.js](../../../src/ui/outing.js) | 273 | v2/index.html #707 |
| [src/ui/recap.js](../../../src/ui/recap.js) | 380 | v2/index.html #814 |
| [src/ui/relationships.js](../../../src/ui/relationships.js) | 94 | v2/index.html #809 |
| [src/ui/resume.js](../../../src/ui/resume.js) | 176 | v2/index.html #813 |
| [src/ui/scenetalk.js](../../../src/ui/scenetalk.js) | 67 | v2/index.html #705 |
| [src/ui/skillfx.js](../../../src/ui/skillfx.js) | 350 | src/combat/duel/index.html #5, src/combat/skirmish/index.html #5, v2/index.html #2 |
| [src/ui/statuses.js](../../../src/ui/statuses.js) | 100 | v2/index.html #811 |
| [src/ui/triset.js](../../../src/ui/triset.js) | 7 | v2/index.html #694 |
| [src/ui/ui-pre.js](../../../src/ui/ui-pre.js) | 11 | v2/index.html #690 |
| [src/ui/ui.js](../../../src/ui/ui.js) | 35 | v2/index.html #815 |
| [src/ui/wayui.js](../../../src/ui/wayui.js) | 143 | v2/index.html #808 |
| [src/ui/worldmap.js](../../../src/ui/worldmap.js) | 403 | v2/index.html #698 |

## 데이터

| 경로 | 줄 수 | 직접 로드한 진입점 |
| --- | --- | --- |
| [src/data/characters/birthbook.js](../../../src/data/characters/birthbook.js) | 157 | v2/index.html #26 |
| [src/data/characters/canon.js](../../../src/data/characters/canon.js) | 2 | v2/index.html #153 |
| [src/data/characters/cast-portraits.js](../../../src/data/characters/cast-portraits.js) | 906 | v2/index.html #701 |
| [src/data/characters/cast-wear.js](../../../src/data/characters/cast-wear.js) | 66 | v2/index.html #702 |
| [src/data/characters/heir.js](../../../src/data/characters/heir.js) | 264 | v2/index.html #593 |
| [src/data/characters/hwa_stages.js](../../../src/data/characters/hwa_stages.js) | 41 | v2/index.html #444 |
| [src/data/characters/lead_born.js](../../../src/data/characters/lead_born.js) | 74 | v2/index.html #443 |
| [src/data/characters/leadev/bangsoyeon.js](../../../src/data/characters/leadev/bangsoyeon.js) | 1614 | v2/index.html #489 |
| [src/data/characters/leadev/bangsoyeon_bit.js](../../../src/data/characters/leadev/bangsoyeon_bit.js) | 1260 | v2/index.html #500 |
| [src/data/characters/leadev/bangsoyeon_talk.js](../../../src/data/characters/leadev/bangsoyeon_talk.js) | 1778 | v2/index.html #490 |
| [src/data/characters/leadev/dangseol.js](../../../src/data/characters/leadev/dangseol.js) | 4368 | v2/index.html #465 |
| [src/data/characters/leadev/dangseol_bit.js](../../../src/data/characters/leadev/dangseol_bit.js) | 1567 | v2/index.html #467 |
| [src/data/characters/leadev/dangseol_talk.js](../../../src/data/characters/leadev/dangseol_talk.js) | 1588 | v2/index.html #466 |
| [src/data/characters/leadev/dangsomi.js](../../../src/data/characters/leadev/dangsomi.js) | 4736 | v2/index.html #462 |
| [src/data/characters/leadev/dangsomi_bit.js](../../../src/data/characters/leadev/dangsomi_bit.js) | 1325 | v2/index.html #464 |
| [src/data/characters/leadev/dangsomi_talk.js](../../../src/data/characters/leadev/dangsomi_talk.js) | 2017 | v2/index.html #463 |
| [src/data/characters/leadev/docheongha.js](../../../src/data/characters/leadev/docheongha.js) | 1423 | v2/index.html #468 |
| [src/data/characters/leadev/docheongha_bit.js](../../../src/data/characters/leadev/docheongha_bit.js) | 1487 | v2/index.html #502 |
| [src/data/characters/leadev/docheongha_talk.js](../../../src/data/characters/leadev/docheongha_talk.js) | 1154 | v2/index.html #469 |
| [src/data/characters/leadev/docheongha_talk2.js](../../../src/data/characters/leadev/docheongha_talk2.js) | 568 | v2/index.html #470 |
| [src/data/characters/leadev/gangsoeo.js](../../../src/data/characters/leadev/gangsoeo.js) | 1530 | v2/index.html #497 |
| [src/data/characters/leadev/gangsoeo_bit.js](../../../src/data/characters/leadev/gangsoeo_bit.js) | 1350 | v2/index.html #499 |
| [src/data/characters/leadev/gangsoeo_talk.js](../../../src/data/characters/leadev/gangsoeo_talk.js) | 1766 | v2/index.html #498 |
| [src/data/characters/leadev/gwakeunseol.js](../../../src/data/characters/leadev/gwakeunseol.js) | 1649 | v2/index.html #494 |
| [src/data/characters/leadev/gwakeunseol_bit.js](../../../src/data/characters/leadev/gwakeunseol_bit.js) | 1653 | v2/index.html #496 |
| [src/data/characters/leadev/gwakeunseol_talk.js](../../../src/data/characters/leadev/gwakeunseol_talk.js) | 1704 | v2/index.html #495 |
| [src/data/characters/leadev/macheolgu.js](../../../src/data/characters/leadev/macheolgu.js) | 1500 | v2/index.html #481 |
| [src/data/characters/leadev/macheolgu_bit.js](../../../src/data/characters/leadev/macheolgu_bit.js) | 1533 | v2/index.html #501 |
| [src/data/characters/leadev/macheolgu_talk.js](../../../src/data/characters/leadev/macheolgu_talk.js) | 1029 | v2/index.html #482 |
| [src/data/characters/leadev/namgungrin.js](../../../src/data/characters/leadev/namgungrin.js) | 1242 | v2/index.html #478 |
| [src/data/characters/leadev/namgungrin_bit.js](../../../src/data/characters/leadev/namgungrin_bit.js) | 1645 | v2/index.html #480 |
| [src/data/characters/leadev/namgungrin_talk.js](../../../src/data/characters/leadev/namgungrin_talk.js) | 1941 | v2/index.html #479 |
| [src/data/characters/leadev/seolharin.js](../../../src/data/characters/leadev/seolharin.js) | 1438 | v2/index.html #491 |
| [src/data/characters/leadev/seolharin_bit.js](../../../src/data/characters/leadev/seolharin_bit.js) | 1749 | v2/index.html #493 |
| [src/data/characters/leadev/seolharin_talk.js](../../../src/data/characters/leadev/seolharin_talk.js) | 1731 | v2/index.html #492 |
| [src/data/characters/leadev/wisocheong.js](../../../src/data/characters/leadev/wisocheong.js) | 3336 | v2/index.html #458 |
| [src/data/characters/leadev/wisocheong_bit.js](../../../src/data/characters/leadev/wisocheong_bit.js) | 1780 | v2/index.html #461 |
| [src/data/characters/leadev/wisocheong_talk.js](../../../src/data/characters/leadev/wisocheong_talk.js) | 860 | v2/index.html #459 |
| [src/data/characters/leadev/wisocheong_talk2.js](../../../src/data/characters/leadev/wisocheong_talk2.js) | 993 | v2/index.html #460 |
| [src/data/characters/leadev/wonji.js](../../../src/data/characters/leadev/wonji.js) | 1564 | v2/index.html #475 |
| [src/data/characters/leadev/wonji_bit.js](../../../src/data/characters/leadev/wonji_bit.js) | 805 | v2/index.html #477 |
| [src/data/characters/leadev/wonji_talk.js](../../../src/data/characters/leadev/wonji_talk.js) | 776 | v2/index.html #476 |
| [src/data/characters/leadev/yayulcho.js](../../../src/data/characters/leadev/yayulcho.js) | 1770 | v2/index.html #483 |
| [src/data/characters/leadev/yayulcho_bit.js](../../../src/data/characters/leadev/yayulcho_bit.js) | 978 | v2/index.html #485 |
| [src/data/characters/leadev/yayulcho_talk.js](../../../src/data/characters/leadev/yayulcho_talk.js) | 988 | v2/index.html #484 |
| [src/data/characters/leadev/yeomsohwa.js](../../../src/data/characters/leadev/yeomsohwa.js) | 1415 | v2/index.html #486 |
| [src/data/characters/leadev/yeomsohwa_bit.js](../../../src/data/characters/leadev/yeomsohwa_bit.js) | 1026 | v2/index.html #488 |
| [src/data/characters/leadev/yeomsohwa_talk.js](../../../src/data/characters/leadev/yeomsohwa_talk.js) | 1722 | v2/index.html #487 |
| [src/data/characters/leadev/yeonbihong.js](../../../src/data/characters/leadev/yeonbihong.js) | 1668 | v2/index.html #471 |
| [src/data/characters/leadev/yeonbihong_bit.js](../../../src/data/characters/leadev/yeonbihong_bit.js) | 1139 | v2/index.html #474 |
| [src/data/characters/leadev/yeonbihong_talk.js](../../../src/data/characters/leadev/yeonbihong_talk.js) | 1052 | v2/index.html #472 |
| [src/data/characters/leadev/yeonbihong_talk2.js](../../../src/data/characters/leadev/yeonbihong_talk2.js) | 729 | v2/index.html #473 |
| [src/data/characters/leadmini.js](../../../src/data/characters/leadmini.js) | 568 | v2/index.html #455 |
| [src/data/characters/leadmini2.js](../../../src/data/characters/leadmini2.js) | 581 | v2/index.html #456 |
| [src/data/characters/leadmini3.js](../../../src/data/characters/leadmini3.js) | 464 | v2/index.html #457 |
| [src/data/characters/leads.js](../../../src/data/characters/leads.js) | 9630 | v2/index.html #428 |
| [src/data/characters/looksbook.js](../../../src/data/characters/looksbook.js) | 88 | v2/index.html #109 |
| [src/data/characters/looksbook2.js](../../../src/data/characters/looksbook2.js) | 154 | v2/index.html #110 |
| [src/data/characters/looksbook3.js](../../../src/data/characters/looksbook3.js) | 148 | v2/index.html #111 |
| [src/data/characters/named.js](../../../src/data/characters/named.js) | 123 | v2/index.html #154 |
| [src/data/characters/names.js](../../../src/data/characters/names.js) | 164 | v2/index.html #9 |
| [src/data/characters/peers.js](../../../src/data/characters/peers.js) | 130 | v2/index.html #429 |
| [src/data/characters/people.js](../../../src/data/characters/people.js) | 231 | v2/index.html #427 |
| [src/data/characters/relations.js](../../../src/data/characters/relations.js) | 125 | v2/index.html #431 |
| [src/data/characters/seat_realms.js](../../../src/data/characters/seat_realms.js) | 281 | v2/index.html #6 |
| [src/data/characters/side/beast.js](../../../src/data/characters/side/beast.js) | 1190 | v2/index.html #530 |
| [src/data/characters/side/blame.js](../../../src/data/characters/side/blame.js) | 818 | v2/index.html #534 |
| [src/data/characters/side/drain.js](../../../src/data/characters/side/drain.js) | 783 | v2/index.html #532 |
| [src/data/characters/side/expand.js](../../../src/data/characters/side/expand.js) | 564 | v2/index.html #529 |
| [src/data/characters/side/fiend.js](../../../src/data/characters/side/fiend.js) | 566 | v2/index.html #528 |
| [src/data/characters/side/herb.js](../../../src/data/characters/side/herb.js) | 463 | v2/index.html #525 |
| [src/data/characters/side/heugun.js](../../../src/data/characters/side/heugun.js) | 491 | v2/index.html #524 |
| [src/data/characters/side/pot.js](../../../src/data/characters/side/pot.js) | 360 | v2/index.html #531 |
| [src/data/characters/side/saint.js](../../../src/data/characters/side/saint.js) | 982 | v2/index.html #533 |
| [src/data/characters/side/tie.js](../../../src/data/characters/side/tie.js) | 995 | v2/index.html #527 |
| [src/data/characters/side/tomb.js](../../../src/data/characters/side/tomb.js) | 566 | v2/index.html #526 |
| [src/data/cultivation/arts.js](../../../src/data/cultivation/arts.js) | 11267 | v2/index.html #18 |
| [src/data/cultivation/arts_basic.js](../../../src/data/cultivation/arts_basic.js) | 84 | v2/index.html #19 |
| [src/data/cultivation/arts_heir.js](../../../src/data/cultivation/arts_heir.js) | 124 | v2/index.html #21 |
| [src/data/cultivation/arts_named.js](../../../src/data/cultivation/arts_named.js) | 80 | v2/index.html #20 |
| [src/data/cultivation/boon.js](../../../src/data/cultivation/boon.js) | 891 | v2/index.html #587 |
| [src/data/cultivation/items.js](../../../src/data/cultivation/items.js) | 79 | v2/index.html #33 |
| [src/data/cultivation/latent.js](../../../src/data/cultivation/latent.js) | 92 | v2/index.html #128 |
| [src/data/cultivation/milk.js](../../../src/data/cultivation/milk.js) | 156 | v2/index.html #586 |
| [src/data/cultivation/pill_envy.js](../../../src/data/cultivation/pill_envy.js) | 97 | v2/index.html #595 |
| [src/data/cultivation/sglines.js](../../../src/data/cultivation/sglines.js) | 24 | v2/index.html #22 |
| [src/data/cultivation/signature.js](../../../src/data/cultivation/signature.js) | 115 | v2/index.html #23 |
| [src/data/cultivation/situ_traits.js](../../../src/data/cultivation/situ_traits.js) | 96 | v2/index.html #743 |
| [src/data/cultivation/situations.js](../../../src/data/cultivation/situations.js) | 258 | v2/index.html #116 |
| [src/data/cultivation/talentbook.js](../../../src/data/cultivation/talentbook.js) | 68 | v2/index.html #31 |
| [src/data/cultivation/traitbook.js](../../../src/data/cultivation/traitbook.js) | 237 | v2/index.html #118 |
| [src/data/cultivation/traitline.js](../../../src/data/cultivation/traitline.js) | 909 | v2/index.html #12 |
| [src/data/cultivation/traits.js](../../../src/data/cultivation/traits.js) | 344 | v2/index.html #11 |
| [src/data/cultivation/traits_audit.js](../../../src/data/cultivation/traits_audit.js) | 384 | v2/index.html #309 |
| [src/data/cultivation/traits_bout.js](../../../src/data/cultivation/traits_bout.js) | 28 | v2/index.html #307 |
| [src/data/cultivation/traits_compat.js](../../../src/data/cultivation/traits_compat.js) | 53 | v2/index.html #15 |
| [src/data/cultivation/traits_grade.js](../../../src/data/cultivation/traits_grade.js) | 152 | v2/index.html #308 |
| [src/data/cultivation/traits_k50.js](../../../src/data/cultivation/traits_k50.js) | 541 | v2/index.html #13 |
| [src/data/cultivation/traits_lead.js](../../../src/data/cultivation/traits_lead.js) | 71 | v2/index.html #17 |
| [src/data/cultivation/traits_life.js](../../../src/data/cultivation/traits_life.js) | 83 | v2/index.html #14 |
| [src/data/cultivation/traits_more.js](../../../src/data/cultivation/traits_more.js) | 134 | v2/index.html #16 |
| [src/data/cultivation/traits_story.js](../../../src/data/cultivation/traits_story.js) | 55 | v2/index.html #30 |
| [src/data/cultivation/traits_tune.js](../../../src/data/cultivation/traits_tune.js) | 218 | v2/index.html #306 |
| [src/data/dialogue/act_lines.js](../../../src/data/dialogue/act_lines.js) | 588 | v2/index.html #66 |
| [src/data/dialogue/act_tone.js](../../../src/data/dialogue/act_tone.js) | 221 | v2/index.html #211 |
| [src/data/dialogue/act_tone2.js](../../../src/data/dialogue/act_tone2.js) | 213 | v2/index.html #212 |
| [src/data/dialogue/act_tone3.js](../../../src/data/dialogue/act_tone3.js) | 212 | v2/index.html #213 |
| [src/data/dialogue/contact.js](../../../src/data/dialogue/contact.js) | 1558 | v2/index.html #554 |
| [src/data/dialogue/handtags.js](../../../src/data/dialogue/handtags.js) | 7403 | v2/index.html #347 |
| [src/data/dialogue/linebook1.js](../../../src/data/dialogue/linebook1.js) | 602 | v2/index.html #311 |
| [src/data/dialogue/linebook2.js](../../../src/data/dialogue/linebook2.js) | 598 | v2/index.html #312 |
| [src/data/dialogue/linebook3.js](../../../src/data/dialogue/linebook3.js) | 737 | v2/index.html #313 |
| [src/data/dialogue/linebook4.js](../../../src/data/dialogue/linebook4.js) | 573 | v2/index.html #314 |
| [src/data/dialogue/linebook5.js](../../../src/data/dialogue/linebook5.js) | 614 | v2/index.html #315 |
| [src/data/dialogue/linebook6.js](../../../src/data/dialogue/linebook6.js) | 595 | v2/index.html #316 |
| [src/data/dialogue/rp_any.js](../../../src/data/dialogue/rp_any.js) | 134 | v2/index.html #358 |
| [src/data/dialogue/rp_bond.js](../../../src/data/dialogue/rp_bond.js) | 979 | v2/index.html #353 |
| [src/data/dialogue/rp_ev_base.js](../../../src/data/dialogue/rp_ev_base.js) | 32 | v2/index.html #361 |
| [src/data/dialogue/rp_ev_f1.js](../../../src/data/dialogue/rp_ev_f1.js) | 520 | v2/index.html #408 |
| [src/data/dialogue/rp_ev_f2.js](../../../src/data/dialogue/rp_ev_f2.js) | 449 | v2/index.html #409 |
| [src/data/dialogue/rp_ev_p01.js](../../../src/data/dialogue/rp_ev_p01.js) | 412 | v2/index.html #362 |
| [src/data/dialogue/rp_ev_p02.js](../../../src/data/dialogue/rp_ev_p02.js) | 455 | v2/index.html #363 |
| [src/data/dialogue/rp_ev_p03.js](../../../src/data/dialogue/rp_ev_p03.js) | 1958 | v2/index.html #364 |
| [src/data/dialogue/rp_ev_p04.js](../../../src/data/dialogue/rp_ev_p04.js) | 786 | v2/index.html #365 |
| [src/data/dialogue/rp_ev_p05.js](../../../src/data/dialogue/rp_ev_p05.js) | 590 | v2/index.html #366 |
| [src/data/dialogue/rp_ev_p06.js](../../../src/data/dialogue/rp_ev_p06.js) | 521 | v2/index.html #367 |
| [src/data/dialogue/rp_ev_p07.js](../../../src/data/dialogue/rp_ev_p07.js) | 397 | v2/index.html #368 |
| [src/data/dialogue/rp_ev_p08.js](../../../src/data/dialogue/rp_ev_p08.js) | 2342 | v2/index.html #369 |
| [src/data/dialogue/rp_ev_p09.js](../../../src/data/dialogue/rp_ev_p09.js) | 1092 | v2/index.html #370 |
| [src/data/dialogue/rp_ev_p10.js](../../../src/data/dialogue/rp_ev_p10.js) | 435 | v2/index.html #371 |
| [src/data/dialogue/rp_ev_p11.js](../../../src/data/dialogue/rp_ev_p11.js) | 1861 | v2/index.html #372 |
| [src/data/dialogue/rp_ev_p12.js](../../../src/data/dialogue/rp_ev_p12.js) | 386 | v2/index.html #373 |
| [src/data/dialogue/rp_ev_p13.js](../../../src/data/dialogue/rp_ev_p13.js) | 2624 | v2/index.html #374 |
| [src/data/dialogue/rp_ev_p14.js](../../../src/data/dialogue/rp_ev_p14.js) | 1789 | v2/index.html #375 |
| [src/data/dialogue/rp_ev_p15.js](../../../src/data/dialogue/rp_ev_p15.js) | 2750 | v2/index.html #376 |
| [src/data/dialogue/rp_ev_p16.js](../../../src/data/dialogue/rp_ev_p16.js) | 627 | v2/index.html #377 |
| [src/data/dialogue/rp_ev_p17.js](../../../src/data/dialogue/rp_ev_p17.js) | 1350 | v2/index.html #378 |
| [src/data/dialogue/rp_ev_p18.js](../../../src/data/dialogue/rp_ev_p18.js) | 714 | v2/index.html #379 |
| [src/data/dialogue/rp_ev_p19.js](../../../src/data/dialogue/rp_ev_p19.js) | 820 | v2/index.html #380 |
| [src/data/dialogue/rp_ev_p20.js](../../../src/data/dialogue/rp_ev_p20.js) | 3420 | v2/index.html #381 |
| [src/data/dialogue/rp_ev_p21.js](../../../src/data/dialogue/rp_ev_p21.js) | 1706 | v2/index.html #382 |
| [src/data/dialogue/rp_ev_p22.js](../../../src/data/dialogue/rp_ev_p22.js) | 1489 | v2/index.html #383 |
| [src/data/dialogue/rp_ev_p23.js](../../../src/data/dialogue/rp_ev_p23.js) | 591 | v2/index.html #384 |
| [src/data/dialogue/rp_ev_p24.js](../../../src/data/dialogue/rp_ev_p24.js) | 949 | v2/index.html #385 |
| [src/data/dialogue/rp_ev_p25.js](../../../src/data/dialogue/rp_ev_p25.js) | 944 | v2/index.html #386 |
| [src/data/dialogue/rp_ev_p26.js](../../../src/data/dialogue/rp_ev_p26.js) | 362 | v2/index.html #387 |
| [src/data/dialogue/rp_ev_p27.js](../../../src/data/dialogue/rp_ev_p27.js) | 1445 | v2/index.html #388 |
| [src/data/dialogue/rp_ev_p28.js](../../../src/data/dialogue/rp_ev_p28.js) | 1433 | v2/index.html #389 |
| [src/data/dialogue/rp_ev_p29.js](../../../src/data/dialogue/rp_ev_p29.js) | 1350 | v2/index.html #390 |
| [src/data/dialogue/rp_ev_p30.js](../../../src/data/dialogue/rp_ev_p30.js) | 1687 | v2/index.html #391 |
| [src/data/dialogue/rp_ev_p31.js](../../../src/data/dialogue/rp_ev_p31.js) | 2128 | v2/index.html #392 |
| [src/data/dialogue/rp_ev_p32.js](../../../src/data/dialogue/rp_ev_p32.js) | 1542 | v2/index.html #393 |
| [src/data/dialogue/rp_ev_p33.js](../../../src/data/dialogue/rp_ev_p33.js) | 1354 | v2/index.html #394 |
| [src/data/dialogue/rp_ev_p34.js](../../../src/data/dialogue/rp_ev_p34.js) | 1542 | v2/index.html #395 |
| [src/data/dialogue/rp_ev_p35.js](../../../src/data/dialogue/rp_ev_p35.js) | 1362 | v2/index.html #396 |
| [src/data/dialogue/rp_ev_p36.js](../../../src/data/dialogue/rp_ev_p36.js) | 1879 | v2/index.html #397 |
| [src/data/dialogue/rp_ev_p37.js](../../../src/data/dialogue/rp_ev_p37.js) | 1842 | v2/index.html #398 |
| [src/data/dialogue/rp_ev_p38.js](../../../src/data/dialogue/rp_ev_p38.js) | 1626 | v2/index.html #399 |
| [src/data/dialogue/rp_ev_p39.js](../../../src/data/dialogue/rp_ev_p39.js) | 2132 | v2/index.html #400 |
| [src/data/dialogue/rp_ev_p40.js](../../../src/data/dialogue/rp_ev_p40.js) | 1630 | v2/index.html #401 |
| [src/data/dialogue/rp_ev_p41.js](../../../src/data/dialogue/rp_ev_p41.js) | 1976 | v2/index.html #402 |
| [src/data/dialogue/rp_ev_p42.js](../../../src/data/dialogue/rp_ev_p42.js) | 1856 | v2/index.html #403 |
| [src/data/dialogue/rp_ev_p43.js](../../../src/data/dialogue/rp_ev_p43.js) | 2533 | v2/index.html #404 |
| [src/data/dialogue/rp_ev_p44.js](../../../src/data/dialogue/rp_ev_p44.js) | 2056 | v2/index.html #405 |
| [src/data/dialogue/rp_ev_p45.js](../../../src/data/dialogue/rp_ev_p45.js) | 1904 | v2/index.html #406 |
| [src/data/dialogue/rp_ev_p46.js](../../../src/data/dialogue/rp_ev_p46.js) | 1680 | v2/index.html #407 |
| [src/data/dialogue/rp_hostile.js](../../../src/data/dialogue/rp_hostile.js) | 67 | v2/index.html #351 |
| [src/data/dialogue/rp_leads.js](../../../src/data/dialogue/rp_leads.js) | 767 | v2/index.html #360 |
| [src/data/dialogue/rp_life.js](../../../src/data/dialogue/rp_life.js) | 791 | v2/index.html #357 |
| [src/data/dialogue/rp_road.js](../../../src/data/dialogue/rp_road.js) | 883 | v2/index.html #356 |
| [src/data/dialogue/rp_sect.js](../../../src/data/dialogue/rp_sect.js) | 898 | v2/index.html #354 |
| [src/data/dialogue/rp_social.js](../../../src/data/dialogue/rp_social.js) | 639 | v2/index.html #352 |
| [src/data/dialogue/rp_special.js](../../../src/data/dialogue/rp_special.js) | 679 | v2/index.html #359 |
| [src/data/dialogue/rp_world.js](../../../src/data/dialogue/rp_world.js) | 734 | v2/index.html #355 |
| [src/data/dialogue/say/chat_event.js](../../../src/data/dialogue/say/chat_event.js) | 299 | v2/index.html #741 |
| [src/data/dialogue/say/chat_loud.js](../../../src/data/dialogue/say/chat_loud.js) | 356 | v2/index.html #738 |
| [src/data/dialogue/say/chat_master.js](../../../src/data/dialogue/say/chat_master.js) | 206 | v2/index.html #740 |
| [src/data/dialogue/say/chat_quiet.js](../../../src/data/dialogue/say/chat_quiet.js) | 326 | v2/index.html #739 |
| [src/data/dialogue/say/chat_warm.js](../../../src/data/dialogue/say/chat_warm.js) | 443 | v2/index.html #737 |
| [src/data/dialogue/say/dajeong.js](../../../src/data/dialogue/say/dajeong.js) | 177 | v2/index.html #710 |
| [src/data/dialogue/say/dangcha.js](../../../src/data/dialogue/say/dangcha.js) | 146 | v2/index.html #711 |
| [src/data/dialogue/say/deep.js](../../../src/data/dialogue/say/deep.js) | 361 | v2/index.html #726 |
| [src/data/dialogue/say/gojip.js](../../../src/data/dialogue/say/gojip.js) | 142 | v2/index.html #712 |
| [src/data/dialogue/say/habit_eye.js](../../../src/data/dialogue/say/habit_eye.js) | 95 | v2/index.html #713 |
| [src/data/dialogue/say/heoyeong.js](../../../src/data/dialogue/say/heoyeong.js) | 137 | v2/index.html #714 |
| [src/data/dialogue/say/jitgut.js](../../../src/data/dialogue/say/jitgut.js) | 144 | v2/index.html #715 |
| [src/data/dialogue/say/naeng.js](../../../src/data/dialogue/say/naeng.js) | 144 | v2/index.html #716 |
| [src/data/dialogue/say/neugeut.js](../../../src/data/dialogue/say/neugeut.js) | 147 | v2/index.html #717 |
| [src/data/dialogue/say/now.js](../../../src/data/dialogue/say/now.js) | 69 | v2/index.html #725 |
| [src/data/dialogue/say/old.js](../../../src/data/dialogue/say/old.js) | 458 | v2/index.html #718 |
| [src/data/dialogue/say/old2.js](../../../src/data/dialogue/say/old2.js) | 150 | v2/index.html #719 |
| [src/data/dialogue/say/old3.js](../../../src/data/dialogue/say/old3.js) | 68 | v2/index.html #720 |
| [src/data/dialogue/say/old4.js](../../../src/data/dialogue/say/old4.js) | 114 | v2/index.html #721 |
| [src/data/dialogue/say/old5.js](../../../src/data/dialogue/say/old5.js) | 199 | v2/index.html #722 |
| [src/data/dialogue/say/old6.js](../../../src/data/dialogue/say/old6.js) | 116 | v2/index.html #723 |
| [src/data/dialogue/say/old7.js](../../../src/data/dialogue/say/old7.js) | 283 | v2/index.html #727 |
| [src/data/dialogue/say/plain.js](../../../src/data/dialogue/say/plain.js) | 267 | v2/index.html #724 |
| [src/data/dialogue/say/sem.js](../../../src/data/dialogue/say/sem.js) | 141 | v2/index.html #728 |
| [src/data/dialogue/say/spar_foe.js](../../../src/data/dialogue/say/spar_foe.js) | 97 | v2/index.html #729 |
| [src/data/dialogue/say/suda.js](../../../src/data/dialogue/say/suda.js) | 150 | v2/index.html #730 |
| [src/data/dialogue/say/ttukttuk.js](../../../src/data/dialogue/say/ttukttuk.js) | 149 | v2/index.html #731 |
| [src/data/dialogue/say/uiri.js](../../../src/data/dialogue/say/uiri.js) | 137 | v2/index.html #732 |
| [src/data/dialogue/say/work.js](../../../src/data/dialogue/say/work.js) | 75 | v2/index.html #733 |
| [src/data/dialogue/say/yeorim.js](../../../src/data/dialogue/say/yeorim.js) | 139 | v2/index.html #734 |
| [src/data/dialogue/tonebook.js](../../../src/data/dialogue/tonebook.js) | 11 | v2/index.html #127 |
| [src/data/events/alleybook.js](../../../src/data/events/alleybook.js) | 132 | v2/index.html #36 |
| [src/data/events/arcbook.js](../../../src/data/events/arcbook.js) | 307 | v2/index.html #137 |
| [src/data/events/arcbook2.js](../../../src/data/events/arcbook2.js) | 567 | v2/index.html #138 |
| [src/data/events/arcs.js](../../../src/data/events/arcs.js) | 523 | v2/index.html #434 |
| [src/data/events/arcs_main.js](../../../src/data/events/arcs_main.js) | 147 | v2/index.html #437 |
| [src/data/events/arcs_main2.js](../../../src/data/events/arcs_main2.js) | 196 | v2/index.html #438 |
| [src/data/events/arcs_war.js](../../../src/data/events/arcs_war.js) | 433 | v2/index.html #436 |
| [src/data/events/bangbook.js](../../../src/data/events/bangbook.js) | 93 | v2/index.html #115 |
| [src/data/events/bearingbook.js](../../../src/data/events/bearingbook.js) | 101 | v2/index.html #112 |
| [src/data/events/bentbook.js](../../../src/data/events/bentbook.js) | 127 | v2/index.html #343 |
| [src/data/events/bentevents.js](../../../src/data/events/bentevents.js) | 107 | v2/index.html #344 |
| [src/data/events/chainbook.js](../../../src/data/events/chainbook.js) | 185 | v2/index.html #129 |
| [src/data/events/chainbook2.js](../../../src/data/events/chainbook2.js) | 150 | v2/index.html #130 |
| [src/data/events/chainbook3.js](../../../src/data/events/chainbook3.js) | 319 | v2/index.html #135 |
| [src/data/events/chainbook4.js](../../../src/data/events/chainbook4.js) | 197 | v2/index.html #136 |
| [src/data/events/clichebook.js](../../../src/data/events/clichebook.js) | 210 | v2/index.html #108 |
| [src/data/events/crossbook.js](../../../src/data/events/crossbook.js) | 108 | v2/index.html #124 |
| [src/data/events/depthbook.js](../../../src/data/events/depthbook.js) | 185 | v2/index.html #119 |
| [src/data/events/draw_weight.js](../../../src/data/events/draw_weight.js) | 298 | v2/index.html #745 |
| [src/data/events/dutybook.js](../../../src/data/events/dutybook.js) | 87 | v2/index.html #39 |
| [src/data/events/eventbook.js](../../../src/data/events/eventbook.js) | 394 | v2/index.html #34 |
| [src/data/events/events.js](../../../src/data/events/events.js) | 95 | v2/index.html #151 |
| [src/data/events/evfix.js](../../../src/data/events/evfix.js) | 368 | v2/index.html #432 |
| [src/data/events/evtax.js](../../../src/data/events/evtax.js) | 70 | v2/index.html #440 |
| [src/data/events/factionbook.js](../../../src/data/events/factionbook.js) | 113 | v2/index.html #42 |
| [src/data/events/factpatch.js](../../../src/data/events/factpatch.js) | 3939 | v2/index.html #84 |
| [src/data/events/factpatch2.js](../../../src/data/events/factpatch2.js) | 133 | v2/index.html #85 |
| [src/data/events/factpatch3.js](../../../src/data/events/factpatch3.js) | 56 | v2/index.html #86 |
| [src/data/events/factpatch4a.js](../../../src/data/events/factpatch4a.js) | 273 | v2/index.html #87 |
| [src/data/events/factpatch4b.js](../../../src/data/events/factpatch4b.js) | 320 | v2/index.html #88 |
| [src/data/events/factpatch4c.js](../../../src/data/events/factpatch4c.js) | 269 | v2/index.html #89 |
| [src/data/events/factpatch4d.js](../../../src/data/events/factpatch4d.js) | 226 | v2/index.html #90 |
| [src/data/events/flowbook.js](../../../src/data/events/flowbook.js) | 161 | v2/index.html #120 |
| [src/data/events/forcebook.js](../../../src/data/events/forcebook.js) | 89 | v2/index.html #74 |
| [src/data/events/foresight_b1.js](../../../src/data/events/foresight_b1.js) | 232 | v2/index.html #139 |
| [src/data/events/foresight_b10.js](../../../src/data/events/foresight_b10.js) | 161 | v2/index.html #148 |
| [src/data/events/foresight_b11.js](../../../src/data/events/foresight_b11.js) | 107 | v2/index.html #149 |
| [src/data/events/foresight_b12.js](../../../src/data/events/foresight_b12.js) | 110 | v2/index.html #150 |
| [src/data/events/foresight_b2.js](../../../src/data/events/foresight_b2.js) | 221 | v2/index.html #140 |
| [src/data/events/foresight_b3.js](../../../src/data/events/foresight_b3.js) | 181 | v2/index.html #141 |
| [src/data/events/foresight_b4.js](../../../src/data/events/foresight_b4.js) | 290 | v2/index.html #142 |
| [src/data/events/foresight_b5.js](../../../src/data/events/foresight_b5.js) | 302 | v2/index.html #143 |
| [src/data/events/foresight_b6.js](../../../src/data/events/foresight_b6.js) | 184 | v2/index.html #144 |
| [src/data/events/foresight_b7.js](../../../src/data/events/foresight_b7.js) | 141 | v2/index.html #145 |
| [src/data/events/foresight_b8.js](../../../src/data/events/foresight_b8.js) | 114 | v2/index.html #146 |
| [src/data/events/foresight_b9.js](../../../src/data/events/foresight_b9.js) | 120 | v2/index.html #147 |
| [src/data/events/genrebook.js](../../../src/data/events/genrebook.js) | 1280 | v2/index.html #92 |
| [src/data/events/genrelinks.json](../../../src/data/events/genrelinks.json) | 1268 | 직접 src 목록 없음 |
| [src/data/events/hazebook.js](../../../src/data/events/hazebook.js) | 45 | v2/index.html #83 |
| [src/data/events/hearsay.js](../../../src/data/events/hearsay.js) | 472 | v2/index.html #556 |
| [src/data/events/lifebook.js](../../../src/data/events/lifebook.js) | 107 | v2/index.html #35 |
| [src/data/events/more_bond.js](../../../src/data/events/more_bond.js) | 132 | v2/index.html #178 |
| [src/data/events/more_home.js](../../../src/data/events/more_home.js) | 98 | v2/index.html #179 |
| [src/data/events/more_mentor.js](../../../src/data/events/more_mentor.js) | 135 | v2/index.html #183 |
| [src/data/events/more_more.js](../../../src/data/events/more_more.js) | 164 | v2/index.html #184 |
| [src/data/events/more_road.js](../../../src/data/events/more_road.js) | 84 | v2/index.html #180 |
| [src/data/events/more_teach.js](../../../src/data/events/more_teach.js) | 185 | v2/index.html #182 |
| [src/data/events/more_trade.js](../../../src/data/events/more_trade.js) | 127 | v2/index.html #181 |
| [src/data/events/murimbook.js](../../../src/data/events/murimbook.js) | 260 | v2/index.html #40 |
| [src/data/events/murimbook2.js](../../../src/data/events/murimbook2.js) | 132 | v2/index.html #41 |
| [src/data/events/murimbook3.js](../../../src/data/events/murimbook3.js) | 92 | v2/index.html #43 |
| [src/data/events/murimbook4.js](../../../src/data/events/murimbook4.js) | 144 | v2/index.html #44 |
| [src/data/events/murimbook5.js](../../../src/data/events/murimbook5.js) | 71 | v2/index.html #45 |
| [src/data/events/murimbook6.js](../../../src/data/events/murimbook6.js) | 58 | v2/index.html #46 |
| [src/data/events/orgbook.js](../../../src/data/events/orgbook.js) | 504 | v2/index.html #48 |
| [src/data/events/orgbook2.js](../../../src/data/events/orgbook2.js) | 193 | v2/index.html #73 |
| [src/data/events/outcomes.js](../../../src/data/events/outcomes.js) | 363 | v2/index.html #95 |
| [src/data/events/outcomes_b1.js](../../../src/data/events/outcomes_b1.js) | 206 | v2/index.html #96 |
| [src/data/events/outcomes_b10.js](../../../src/data/events/outcomes_b10.js) | 112 | v2/index.html #105 |
| [src/data/events/outcomes_b11.js](../../../src/data/events/outcomes_b11.js) | 197 | v2/index.html #106 |
| [src/data/events/outcomes_b12.js](../../../src/data/events/outcomes_b12.js) | 195 | v2/index.html #107 |
| [src/data/events/outcomes_b2.js](../../../src/data/events/outcomes_b2.js) | 202 | v2/index.html #97 |
| [src/data/events/outcomes_b3.js](../../../src/data/events/outcomes_b3.js) | 246 | v2/index.html #98 |
| [src/data/events/outcomes_b4.js](../../../src/data/events/outcomes_b4.js) | 268 | v2/index.html #99 |
| [src/data/events/outcomes_b5.js](../../../src/data/events/outcomes_b5.js) | 284 | v2/index.html #100 |
| [src/data/events/outcomes_b6.js](../../../src/data/events/outcomes_b6.js) | 300 | v2/index.html #101 |
| [src/data/events/outcomes_b7.js](../../../src/data/events/outcomes_b7.js) | 307 | v2/index.html #102 |
| [src/data/events/outcomes_b8.js](../../../src/data/events/outcomes_b8.js) | 131 | v2/index.html #103 |
| [src/data/events/outcomes_b9.js](../../../src/data/events/outcomes_b9.js) | 105 | v2/index.html #104 |
| [src/data/events/sagabook.js](../../../src/data/events/sagabook.js) | 378 | v2/index.html #28 |
| [src/data/events/sagabook2.js](../../../src/data/events/sagabook2.js) | 96 | v2/index.html #29 |
| [src/data/events/sapabook.js](../../../src/data/events/sapabook.js) | 248 | v2/index.html #113 |
| [src/data/events/sapabook_dark.js](../../../src/data/events/sapabook_dark.js) | 204 | v2/index.html #114 |
| [src/data/events/seatbook.js](../../../src/data/events/seatbook.js) | 276 | v2/index.html #271 |
| [src/data/events/sectbook.js](../../../src/data/events/sectbook.js) | 96 | v2/index.html #47 |
| [src/data/events/sectoutcomes.js](../../../src/data/events/sectoutcomes.js) | 110 | v2/index.html #91 |
| [src/data/events/spiritbook.js](../../../src/data/events/spiritbook.js) | 188 | v2/index.html #38 |
| [src/data/events/standbook.js](../../../src/data/events/standbook.js) | 118 | v2/index.html #123 |
| [src/data/events/tplclass.js](../../../src/data/events/tplclass.js) | 3 | v2/index.html #122 |
| [src/data/events/trade_hand.js](../../../src/data/events/trade_hand.js) | 2257 | v2/index.html #81 |
| [src/data/events/trade_market.js](../../../src/data/events/trade_market.js) | 1344 | v2/index.html #78 |
| [src/data/events/trade_med.js](../../../src/data/events/trade_med.js) | 1090 | v2/index.html #77 |
| [src/data/events/trade_office.js](../../../src/data/events/trade_office.js) | 1421 | v2/index.html #82 |
| [src/data/events/trade_spirit.js](../../../src/data/events/trade_spirit.js) | 1170 | v2/index.html #80 |
| [src/data/events/trade_stage.js](../../../src/data/events/trade_stage.js) | 1026 | v2/index.html #79 |
| [src/data/events/tradebook.js](../../../src/data/events/tradebook.js) | 456 | v2/index.html #76 |
| [src/data/events/trifle/calling.js](../../../src/data/events/trifle/calling.js) | 311 | v2/index.html #684 |
| [src/data/events/trifle/common.js](../../../src/data/events/trifle/common.js) | 106 | v2/index.html #685 |
| [src/data/events/trifle/ledger.js](../../../src/data/events/trifle/ledger.js) | 703 | v2/index.html #682 |
| [src/data/events/trifle/minor.js](../../../src/data/events/trifle/minor.js) | 123 | v2/index.html #683 |
| [src/data/events/v2book_a.js](../../../src/data/events/v2book_a.js) | 84 | v2/index.html #125 |
| [src/data/events/v2book_b.js](../../../src/data/events/v2book_b.js) | 492 | v2/index.html #126 |
| [src/data/events/village.js](../../../src/data/events/village.js) | 148 | v2/index.html #569 |
| [src/data/events/warbook.js](../../../src/data/events/warbook.js) | 148 | v2/index.html #75 |
| [src/data/events/when.js](../../../src/data/events/when.js) | 97 | v2/index.html #607 |
| [src/data/events/when_events.js](../../../src/data/events/when_events.js) | 1231 | v2/index.html #608 |
| [src/data/origins/agebook.js](../../../src/data/origins/agebook.js) | 216 | v2/index.html #117 |
| [src/data/origins/calling/doctor.js](../../../src/data/origins/calling/doctor.js) | 1679 | v2/index.html #577 |
| [src/data/origins/calling/escort.js](../../../src/data/origins/calling/escort.js) | 832 | v2/index.html #582 |
| [src/data/origins/calling/farm.js](../../../src/data/origins/calling/farm.js) | 933 | v2/index.html #580 |
| [src/data/origins/calling/herb.js](../../../src/data/origins/calling/herb.js) | 991 | v2/index.html #578 |
| [src/data/origins/calling/merchant.js](../../../src/data/origins/calling/merchant.js) | 674 | v2/index.html #579 |
| [src/data/origins/calling/office.js](../../../src/data/origins/calling/office.js) | 518 | v2/index.html #581 |
| [src/data/origins/careers.js](../../../src/data/origins/careers.js) | 30 | v2/index.html #24 |
| [src/data/origins/heirbook.js](../../../src/data/origins/heirbook.js) | 57 | v2/index.html #32 |
| [src/data/origins/homebook.js](../../../src/data/origins/homebook.js) | 241 | v2/index.html #37 |
| [src/data/origins/homekid.js](../../../src/data/origins/homekid.js) | 143 | v2/index.html #416 |
| [src/data/origins/kidfit.js](../../../src/data/origins/kidfit.js) | 270 | v2/index.html #433 |
| [src/data/origins/kidpocket_clan.js](../../../src/data/origins/kidpocket_clan.js) | 236 | v2/index.html #418 |
| [src/data/origins/kidpocket_edge.js](../../../src/data/origins/kidpocket_edge.js) | 312 | v2/index.html #421 |
| [src/data/origins/kidpocket_more.js](../../../src/data/origins/kidpocket_more.js) | 269 | v2/index.html #420 |
| [src/data/origins/kidpocket_sect.js](../../../src/data/origins/kidpocket_sect.js) | 232 | v2/index.html #417 |
| [src/data/origins/kidpocket_town.js](../../../src/data/origins/kidpocket_town.js) | 238 | v2/index.html #419 |
| [src/data/origins/origins.js](../../../src/data/origins/origins.js) | 710 | v2/index.html #25 |
| [src/data/origins/origins_more.js](../../../src/data/origins/origins_more.js) | 289 | v2/index.html #27 |
| [src/data/origins/starts.js](../../../src/data/origins/starts.js) | 2 | v2/index.html #152 |
| [src/data/scenes/act_after.js](../../../src/data/scenes/act_after.js) | 693 | v2/index.html #65 |
| [src/data/scenes/act_bond.js](../../../src/data/scenes/act_bond.js) | 441 | v2/index.html #51 |
| [src/data/scenes/act_circle.js](../../../src/data/scenes/act_circle.js) | 356 | v2/index.html #59 |
| [src/data/scenes/act_clan.js](../../../src/data/scenes/act_clan.js) | 351 | v2/index.html #49 |
| [src/data/scenes/act_come.js](../../../src/data/scenes/act_come.js) | 182 | v2/index.html #56 |
| [src/data/scenes/act_deep.js](../../../src/data/scenes/act_deep.js) | 531 | v2/index.html #210 |
| [src/data/scenes/act_gate.js](../../../src/data/scenes/act_gate.js) | 227 | v2/index.html #55 |
| [src/data/scenes/act_giving.js](../../../src/data/scenes/act_giving.js) | 126 | v2/index.html #451 |
| [src/data/scenes/act_grudge.js](../../../src/data/scenes/act_grudge.js) | 156 | v2/index.html #67 |
| [src/data/scenes/act_heads.js](../../../src/data/scenes/act_heads.js) | 153 | v2/index.html #214 |
| [src/data/scenes/act_heart.js](../../../src/data/scenes/act_heart.js) | 325 | v2/index.html #54 |
| [src/data/scenes/act_income.js](../../../src/data/scenes/act_income.js) | 154 | v2/index.html #68 |
| [src/data/scenes/act_kin.js](../../../src/data/scenes/act_kin.js) | 217 | v2/index.html #52 |
| [src/data/scenes/act_life.js](../../../src/data/scenes/act_life.js) | 262 | v2/index.html #71 |
| [src/data/scenes/act_love.js](../../../src/data/scenes/act_love.js) | 278 | v2/index.html #53 |
| [src/data/scenes/act_mentor.js](../../../src/data/scenes/act_mentor.js) | 258 | v2/index.html #449 |
| [src/data/scenes/act_offer.js](../../../src/data/scenes/act_offer.js) | 258 | v2/index.html #50 |
| [src/data/scenes/act_org.js](../../../src/data/scenes/act_org.js) | 383 | v2/index.html #72 |
| [src/data/scenes/act_repay.js](../../../src/data/scenes/act_repay.js) | 97 | v2/index.html #69 |
| [src/data/scenes/act_road.js](../../../src/data/scenes/act_road.js) | 390 | v2/index.html #58 |
| [src/data/scenes/act_scout.js](../../../src/data/scenes/act_scout.js) | 53 | v2/index.html #60 |
| [src/data/scenes/act_succ.js](../../../src/data/scenes/act_succ.js) | 85 | v2/index.html #597 |
| [src/data/scenes/act_teach.js](../../../src/data/scenes/act_teach.js) | 102 | v2/index.html #453 |
| [src/data/scenes/act_threat.js](../../../src/data/scenes/act_threat.js) | 149 | v2/index.html #64 |
| [src/data/scenes/act_trial.js](../../../src/data/scenes/act_trial.js) | 149 | v2/index.html #70 |
| [src/data/scenes/act_vow.js](../../../src/data/scenes/act_vow.js) | 254 | v2/index.html #57 |
| [src/data/scenes/act_wall.js](../../../src/data/scenes/act_wall.js) | 78 | v2/index.html #63 |
| [src/data/scenes/act_want.js](../../../src/data/scenes/act_want.js) | 55 | v2/index.html #448 |
| [src/data/scenes/act_world.js](../../../src/data/scenes/act_world.js) | 253 | v2/index.html #61 |
| [src/data/scenes/act_world2.js](../../../src/data/scenes/act_world2.js) | 158 | v2/index.html #62 |
| [src/data/scenes/auto/a1.js](../../../src/data/scenes/auto/a1.js) | 243 | v2/index.html #630 |
| [src/data/scenes/auto/a10.js](../../../src/data/scenes/auto/a10.js) | 252 | v2/index.html #639 |
| [src/data/scenes/auto/a11.js](../../../src/data/scenes/auto/a11.js) | 247 | v2/index.html #640 |
| [src/data/scenes/auto/a12.js](../../../src/data/scenes/auto/a12.js) | 263 | v2/index.html #641 |
| [src/data/scenes/auto/a13.js](../../../src/data/scenes/auto/a13.js) | 154 | v2/index.html #642 |
| [src/data/scenes/auto/a14.js](../../../src/data/scenes/auto/a14.js) | 127 | v2/index.html #643 |
| [src/data/scenes/auto/a2.js](../../../src/data/scenes/auto/a2.js) | 244 | v2/index.html #631 |
| [src/data/scenes/auto/a3.js](../../../src/data/scenes/auto/a3.js) | 219 | v2/index.html #632 |
| [src/data/scenes/auto/a4.js](../../../src/data/scenes/auto/a4.js) | 248 | v2/index.html #633 |
| [src/data/scenes/auto/a5.js](../../../src/data/scenes/auto/a5.js) | 241 | v2/index.html #634 |
| [src/data/scenes/auto/a6.js](../../../src/data/scenes/auto/a6.js) | 236 | v2/index.html #635 |
| [src/data/scenes/auto/a7.js](../../../src/data/scenes/auto/a7.js) | 208 | v2/index.html #636 |
| [src/data/scenes/auto/a8.js](../../../src/data/scenes/auto/a8.js) | 214 | v2/index.html #637 |
| [src/data/scenes/auto/a9.js](../../../src/data/scenes/auto/a9.js) | 216 | v2/index.html #638 |
| [src/data/scenes/auto/chat1.js](../../../src/data/scenes/auto/chat1.js) | 164 | v2/index.html #677 |
| [src/data/scenes/auto/chat2.js](../../../src/data/scenes/auto/chat2.js) | 178 | v2/index.html #678 |
| [src/data/scenes/auto/e2_01.js](../../../src/data/scenes/auto/e2_01.js) | 199 | v2/index.html #644 |
| [src/data/scenes/auto/e2_02.js](../../../src/data/scenes/auto/e2_02.js) | 124 | v2/index.html #662 |
| [src/data/scenes/auto/e2_03.js](../../../src/data/scenes/auto/e2_03.js) | 209 | v2/index.html #663 |
| [src/data/scenes/auto/e2_04.js](../../../src/data/scenes/auto/e2_04.js) | 130 | v2/index.html #664 |
| [src/data/scenes/auto/e2_05.js](../../../src/data/scenes/auto/e2_05.js) | 107 | v2/index.html #665 |
| [src/data/scenes/auto/e2_06.js](../../../src/data/scenes/auto/e2_06.js) | 285 | v2/index.html #666 |
| [src/data/scenes/auto/e2_07.js](../../../src/data/scenes/auto/e2_07.js) | 109 | v2/index.html #667 |
| [src/data/scenes/auto/e2_08.js](../../../src/data/scenes/auto/e2_08.js) | 197 | v2/index.html #668 |
| [src/data/scenes/auto/e2_09.js](../../../src/data/scenes/auto/e2_09.js) | 118 | v2/index.html #669 |
| [src/data/scenes/auto/e2_10.js](../../../src/data/scenes/auto/e2_10.js) | 175 | v2/index.html #670 |
| [src/data/scenes/auto/e2_11.js](../../../src/data/scenes/auto/e2_11.js) | 281 | v2/index.html #671 |
| [src/data/scenes/auto/e2_12.js](../../../src/data/scenes/auto/e2_12.js) | 98 | v2/index.html #672 |
| [src/data/scenes/auto/e2_13.js](../../../src/data/scenes/auto/e2_13.js) | 385 | v2/index.html #673 |
| [src/data/scenes/auto/e2_14.js](../../../src/data/scenes/auto/e2_14.js) | 256 | v2/index.html #674 |
| [src/data/scenes/auto/e2_15.js](../../../src/data/scenes/auto/e2_15.js) | 267 | v2/index.html #675 |
| [src/data/scenes/auto/e2_16.js](../../../src/data/scenes/auto/e2_16.js) | 226 | v2/index.html #676 |
| [src/data/scenes/crossing.js](../../../src/data/scenes/crossing.js) | 1006 | v2/index.html #513 |
| [src/data/scenes/draw/e1_a.js](../../../src/data/scenes/draw/e1_a.js) | 1053 | v2/index.html #803 |
| [src/data/scenes/draw/e1_b.js](../../../src/data/scenes/draw/e1_b.js) | 86 | v2/index.html #804 |
| [src/data/scenes/draw/e2_01.js](../../../src/data/scenes/draw/e2_01.js) | 9475 | v2/index.html #805 |
| [src/data/scenes/draw/e2_02.js](../../../src/data/scenes/draw/e2_02.js) | 11166 | v2/index.html #645 |
| [src/data/scenes/draw/e2_03.js](../../../src/data/scenes/draw/e2_03.js) | 5515 | v2/index.html #646 |
| [src/data/scenes/draw/e2_04.js](../../../src/data/scenes/draw/e2_04.js) | 6016 | v2/index.html #647 |
| [src/data/scenes/draw/e2_05.js](../../../src/data/scenes/draw/e2_05.js) | 6802 | v2/index.html #648 |
| [src/data/scenes/draw/e2_06.js](../../../src/data/scenes/draw/e2_06.js) | 5573 | v2/index.html #649 |
| [src/data/scenes/draw/e2_07.js](../../../src/data/scenes/draw/e2_07.js) | 8364 | v2/index.html #650 |
| [src/data/scenes/draw/e2_08.js](../../../src/data/scenes/draw/e2_08.js) | 5873 | v2/index.html #651 |
| [src/data/scenes/draw/e2_09.js](../../../src/data/scenes/draw/e2_09.js) | 7588 | v2/index.html #652 |
| [src/data/scenes/draw/e2_10.js](../../../src/data/scenes/draw/e2_10.js) | 5477 | v2/index.html #653 |
| [src/data/scenes/draw/e2_11.js](../../../src/data/scenes/draw/e2_11.js) | 5257 | v2/index.html #654 |
| [src/data/scenes/draw/e2_12.js](../../../src/data/scenes/draw/e2_12.js) | 8756 | v2/index.html #655 |
| [src/data/scenes/draw/e2_13.js](../../../src/data/scenes/draw/e2_13.js) | 6109 | v2/index.html #656 |
| [src/data/scenes/draw/e2_14.js](../../../src/data/scenes/draw/e2_14.js) | 10732 | v2/index.html #657 |
| [src/data/scenes/draw/e2_15.js](../../../src/data/scenes/draw/e2_15.js) | 6815 | v2/index.html #658 |
| [src/data/scenes/draw/e2_16.js](../../../src/data/scenes/draw/e2_16.js) | 8781 | v2/index.html #659 |
| [src/data/scenes/draw/e3_palace.js](../../../src/data/scenes/draw/e3_palace.js) | 67 | v2/index.html #660 |
| [src/data/scenes/draw/e3_rest.js](../../../src/data/scenes/draw/e3_rest.js) | 171 | v2/index.html #661 |
| [src/data/scenes/draw/first.js](../../../src/data/scenes/draw/first.js) | 1059 | v2/index.html #748 |
| [src/data/scenes/draw/w1_band.js](../../../src/data/scenes/draw/w1_band.js) | 2011 | v2/index.html #749 |
| [src/data/scenes/draw/w1_friend.js](../../../src/data/scenes/draw/w1_friend.js) | 1701 | v2/index.html #750 |
| [src/data/scenes/draw/w1_hurt.js](../../../src/data/scenes/draw/w1_hurt.js) | 2073 | v2/index.html #751 |
| [src/data/scenes/draw/w1_kin.js](../../../src/data/scenes/draw/w1_kin.js) | 1439 | v2/index.html #752 |
| [src/data/scenes/draw/w1_master.js](../../../src/data/scenes/draw/w1_master.js) | 1644 | v2/index.html #753 |
| [src/data/scenes/draw/w1_men.js](../../../src/data/scenes/draw/w1_men.js) | 1998 | v2/index.html #754 |
| [src/data/scenes/draw/w1_offer.js](../../../src/data/scenes/draw/w1_offer.js) | 2615 | v2/index.html #755 |
| [src/data/scenes/draw/w1_past.js](../../../src/data/scenes/draw/w1_past.js) | 1673 | v2/index.html #756 |
| [src/data/scenes/draw/w1_road.js](../../../src/data/scenes/draw/w1_road.js) | 1904 | v2/index.html #757 |
| [src/data/scenes/draw/w1_spare.js](../../../src/data/scenes/draw/w1_spare.js) | 2302 | v2/index.html #758 |
| [src/data/scenes/draw/w1_wall.js](../../../src/data/scenes/draw/w1_wall.js) | 2367 | v2/index.html #759 |
| [src/data/scenes/draw/w1_war.js](../../../src/data/scenes/draw/w1_war.js) | 1473 | v2/index.html #760 |
| [src/data/scenes/draw/w2_bd.js](../../../src/data/scenes/draw/w2_bd.js) | 2444 | v2/index.html #761 |
| [src/data/scenes/draw/w2_elixir.js](../../../src/data/scenes/draw/w2_elixir.js) | 2986 | v2/index.html #762 |
| [src/data/scenes/draw/w2_kid.js](../../../src/data/scenes/draw/w2_kid.js) | 2547 | v2/index.html #763 |
| [src/data/scenes/draw/w2_kin.js](../../../src/data/scenes/draw/w2_kin.js) | 2321 | v2/index.html #764 |
| [src/data/scenes/draw/w2_ln.js](../../../src/data/scenes/draw/w2_ln.js) | 2966 | v2/index.html #765 |
| [src/data/scenes/draw/w2_lova.js](../../../src/data/scenes/draw/w2_lova.js) | 2732 | v2/index.html #766 |
| [src/data/scenes/draw/w2_lovb.js](../../../src/data/scenes/draw/w2_lovb.js) | 2233 | v2/index.html #767 |
| [src/data/scenes/draw/w2_md.js](../../../src/data/scenes/draw/w2_md.js) | 2528 | v2/index.html #768 |
| [src/data/scenes/draw/w2_mentor.js](../../../src/data/scenes/draw/w2_mentor.js) | 2449 | v2/index.html #769 |
| [src/data/scenes/draw/w2_road.js](../../../src/data/scenes/draw/w2_road.js) | 2655 | v2/index.html #770 |
| [src/data/scenes/draw/w2_spare.js](../../../src/data/scenes/draw/w2_spare.js) | 2757 | v2/index.html #771 |
| [src/data/scenes/draw/w2_war.js](../../../src/data/scenes/draw/w2_war.js) | 2064 | v2/index.html #772 |
| [src/data/scenes/draw/w2_world.js](../../../src/data/scenes/draw/w2_world.js) | 2866 | v2/index.html #773 |
| [src/data/scenes/draw/w3_band.js](../../../src/data/scenes/draw/w3_band.js) | 2403 | v2/index.html #774 |
| [src/data/scenes/draw/w3_book.js](../../../src/data/scenes/draw/w3_book.js) | 2015 | v2/index.html #775 |
| [src/data/scenes/draw/w3_disciple.js](../../../src/data/scenes/draw/w3_disciple.js) | 2257 | v2/index.html #776 |
| [src/data/scenes/draw/w3_kin.js](../../../src/data/scenes/draw/w3_kin.js) | 2032 | v2/index.html #777 |
| [src/data/scenes/draw/w3_love.js](../../../src/data/scenes/draw/w3_love.js) | 2009 | v2/index.html #778 |
| [src/data/scenes/draw/w3_master.js](../../../src/data/scenes/draw/w3_master.js) | 2610 | v2/index.html #779 |
| [src/data/scenes/draw/w3_md.js](../../../src/data/scenes/draw/w3_md.js) | 2505 | v2/index.html #780 |
| [src/data/scenes/draw/w3_road.js](../../../src/data/scenes/draw/w3_road.js) | 2438 | v2/index.html #781 |
| [src/data/scenes/draw/w3_war.js](../../../src/data/scenes/draw/w3_war.js) | 2199 | v2/index.html #782 |
| [src/data/scenes/draw/w3_world.js](../../../src/data/scenes/draw/w3_world.js) | 2255 | v2/index.html #783 |
| [src/data/scenes/draw/w4_band.js](../../../src/data/scenes/draw/w4_band.js) | 2435 | v2/index.html #784 |
| [src/data/scenes/draw/w4_blade.js](../../../src/data/scenes/draw/w4_blade.js) | 2092 | v2/index.html #785 |
| [src/data/scenes/draw/w4_clan.js](../../../src/data/scenes/draw/w4_clan.js) | 2563 | v2/index.html #786 |
| [src/data/scenes/draw/w4_demon.js](../../../src/data/scenes/draw/w4_demon.js) | 2237 | v2/index.html #787 |
| [src/data/scenes/draw/w4_kin.js](../../../src/data/scenes/draw/w4_kin.js) | 2108 | v2/index.html #788 |
| [src/data/scenes/draw/w4_love.js](../../../src/data/scenes/draw/w4_love.js) | 2490 | v2/index.html #789 |
| [src/data/scenes/draw/w4_master.js](../../../src/data/scenes/draw/w4_master.js) | 1993 | v2/index.html #790 |
| [src/data/scenes/draw/w4_road.js](../../../src/data/scenes/draw/w4_road.js) | 2851 | v2/index.html #791 |
| [src/data/scenes/draw/w5_a.js](../../../src/data/scenes/draw/w5_a.js) | 1629 | v2/index.html #793 |
| [src/data/scenes/draw/w5_b.js](../../../src/data/scenes/draw/w5_b.js) | 1052 | v2/index.html #794 |
| [src/data/scenes/draw/w5_c.js](../../../src/data/scenes/draw/w5_c.js) | 1440 | v2/index.html #795 |
| [src/data/scenes/draw/w5_d.js](../../../src/data/scenes/draw/w5_d.js) | 1185 | v2/index.html #796 |
| [src/data/scenes/draw/w5_e.js](../../../src/data/scenes/draw/w5_e.js) | 1407 | v2/index.html #797 |
| [src/data/scenes/draw/w5_f.js](../../../src/data/scenes/draw/w5_f.js) | 1511 | v2/index.html #798 |
| [src/data/scenes/draw/w5_g.js](../../../src/data/scenes/draw/w5_g.js) | 1406 | v2/index.html #799 |
| [src/data/scenes/draw/w5_h.js](../../../src/data/scenes/draw/w5_h.js) | 1212 | v2/index.html #800 |
| [src/data/scenes/draw/w5_start.js](../../../src/data/scenes/draw/w5_start.js) | 797 | v2/index.html #792 |
| [src/data/scenes/draw/w6_a.js](../../../src/data/scenes/draw/w6_a.js) | 1267 | v2/index.html #801 |
| [src/data/scenes/draw/w6_b.js](../../../src/data/scenes/draw/w6_b.js) | 1191 | v2/index.html #802 |
| [src/data/scenes/draw/zz_ready.js](../../../src/data/scenes/draw/zz_ready.js) | 2 | v2/index.html #806 |
| [src/data/scenes/evl/bonds.js](../../../src/data/scenes/evl/bonds.js) | 990 | v2/index.html #209 |
| [src/data/scenes/evl/child.js](../../../src/data/scenes/evl/child.js) | 932 | v2/index.html #186 |
| [src/data/scenes/evl/child2.js](../../../src/data/scenes/evl/child2.js) | 662 | v2/index.html #187 |
| [src/data/scenes/evl/child3.js](../../../src/data/scenes/evl/child3.js) | 587 | v2/index.html #188 |
| [src/data/scenes/evl/child4.js](../../../src/data/scenes/evl/child4.js) | 504 | v2/index.html #189 |
| [src/data/scenes/evl/child5.js](../../../src/data/scenes/evl/child5.js) | 487 | v2/index.html #190 |
| [src/data/scenes/evl/child6.js](../../../src/data/scenes/evl/child6.js) | 132 | v2/index.html #191 |
| [src/data/scenes/evl/road.js](../../../src/data/scenes/evl/road.js) | 2265 | v2/index.html #192 |
| [src/data/scenes/evl/sapa.js](../../../src/data/scenes/evl/sapa.js) | 2176 | v2/index.html #201 |
| [src/data/scenes/evl/sect.js](../../../src/data/scenes/evl/sect.js) | 571 | v2/index.html #193 |
| [src/data/scenes/evl/sect2.js](../../../src/data/scenes/evl/sect2.js) | 332 | v2/index.html #194 |
| [src/data/scenes/evl/sect3.js](../../../src/data/scenes/evl/sect3.js) | 281 | v2/index.html #195 |
| [src/data/scenes/evl/sect4.js](../../../src/data/scenes/evl/sect4.js) | 502 | v2/index.html #196 |
| [src/data/scenes/evl/sect5.js](../../../src/data/scenes/evl/sect5.js) | 345 | v2/index.html #197 |
| [src/data/scenes/evl/sect6.js](../../../src/data/scenes/evl/sect6.js) | 539 | v2/index.html #198 |
| [src/data/scenes/evl/sect7.js](../../../src/data/scenes/evl/sect7.js) | 430 | v2/index.html #199 |
| [src/data/scenes/evl/sect8.js](../../../src/data/scenes/evl/sect8.js) | 557 | v2/index.html #200 |
| [src/data/scenes/evl/self.js](../../../src/data/scenes/evl/self.js) | 722 | v2/index.html #202 |
| [src/data/scenes/evl/self2.js](../../../src/data/scenes/evl/self2.js) | 674 | v2/index.html #203 |
| [src/data/scenes/evl/self3.js](../../../src/data/scenes/evl/self3.js) | 722 | v2/index.html #204 |
| [src/data/scenes/evl/self4.js](../../../src/data/scenes/evl/self4.js) | 478 | v2/index.html #205 |
| [src/data/scenes/evl/self5.js](../../../src/data/scenes/evl/self5.js) | 655 | v2/index.html #206 |
| [src/data/scenes/evl/self6.js](../../../src/data/scenes/evl/self6.js) | 604 | v2/index.html #207 |
| [src/data/scenes/evl/self7.js](../../../src/data/scenes/evl/self7.js) | 1505 | v2/index.html #208 |
| [src/data/scenes/evl/tradea.js](../../../src/data/scenes/evl/tradea.js) | 757 | v2/index.html #215 |
| [src/data/scenes/evl/tradea10.js](../../../src/data/scenes/evl/tradea10.js) | 419 | v2/index.html #224 |
| [src/data/scenes/evl/tradea2.js](../../../src/data/scenes/evl/tradea2.js) | 623 | v2/index.html #216 |
| [src/data/scenes/evl/tradea3.js](../../../src/data/scenes/evl/tradea3.js) | 1102 | v2/index.html #217 |
| [src/data/scenes/evl/tradea4.js](../../../src/data/scenes/evl/tradea4.js) | 1144 | v2/index.html #218 |
| [src/data/scenes/evl/tradea5.js](../../../src/data/scenes/evl/tradea5.js) | 743 | v2/index.html #219 |
| [src/data/scenes/evl/tradea6.js](../../../src/data/scenes/evl/tradea6.js) | 786 | v2/index.html #220 |
| [src/data/scenes/evl/tradea7.js](../../../src/data/scenes/evl/tradea7.js) | 930 | v2/index.html #221 |
| [src/data/scenes/evl/tradea8.js](../../../src/data/scenes/evl/tradea8.js) | 403 | v2/index.html #222 |
| [src/data/scenes/evl/tradea9.js](../../../src/data/scenes/evl/tradea9.js) | 334 | v2/index.html #223 |
| [src/data/scenes/evl/tradeb.js](../../../src/data/scenes/evl/tradeb.js) | 65 | v2/index.html #225 |
| [src/data/scenes/evl/tradeb_artist.js](../../../src/data/scenes/evl/tradeb_artist.js) | 1433 | v2/index.html #236 |
| [src/data/scenes/evl/tradeb_cook.js](../../../src/data/scenes/evl/tradeb_cook.js) | 1468 | v2/index.html #227 |
| [src/data/scenes/evl/tradeb_cult.js](../../../src/data/scenes/evl/tradeb_cult.js) | 417 | v2/index.html #238 |
| [src/data/scenes/evl/tradeb_doctor.js](../../../src/data/scenes/evl/tradeb_doctor.js) | 1474 | v2/index.html #229 |
| [src/data/scenes/evl/tradeb_fangshi.js](../../../src/data/scenes/evl/tradeb_fangshi.js) | 1127 | v2/index.html #233 |
| [src/data/scenes/evl/tradeb_geomancer.js](../../../src/data/scenes/evl/tradeb_geomancer.js) | 1235 | v2/index.html #234 |
| [src/data/scenes/evl/tradeb_herb.js](../../../src/data/scenes/evl/tradeb_herb.js) | 1239 | v2/index.html #230 |
| [src/data/scenes/evl/tradeb_merchant.js](../../../src/data/scenes/evl/tradeb_merchant.js) | 1653 | v2/index.html #226 |
| [src/data/scenes/evl/tradeb_mudang.js](../../../src/data/scenes/evl/tradeb_mudang.js) | 1266 | v2/index.html #232 |
| [src/data/scenes/evl/tradeb_poison.js](../../../src/data/scenes/evl/tradeb_poison.js) | 440 | v2/index.html #231 |
| [src/data/scenes/evl/tradeb_sorc.js](../../../src/data/scenes/evl/tradeb_sorc.js) | 376 | v2/index.html #235 |
| [src/data/scenes/evl/tradeb_thief.js](../../../src/data/scenes/evl/tradeb_thief.js) | 1403 | v2/index.html #228 |
| [src/data/scenes/evl/tradeb_troupe.js](../../../src/data/scenes/evl/tradeb_troupe.js) | 1496 | v2/index.html #237 |
| [src/data/scenes/evl/z2_01.js](../../../src/data/scenes/evl/z2_01.js) | 52 | v2/index.html #609 |
| [src/data/scenes/evl/z2_02.js](../../../src/data/scenes/evl/z2_02.js) | 52 | v2/index.html #610 |
| [src/data/scenes/evl/z2_03.js](../../../src/data/scenes/evl/z2_03.js) | 28 | v2/index.html #611 |
| [src/data/scenes/evl/z2_04.js](../../../src/data/scenes/evl/z2_04.js) | 25 | v2/index.html #612 |
| [src/data/scenes/evl/z2_05.js](../../../src/data/scenes/evl/z2_05.js) | 28 | v2/index.html #613 |
| [src/data/scenes/evl/z2_06.js](../../../src/data/scenes/evl/z2_06.js) | 31 | v2/index.html #614 |
| [src/data/scenes/evl/z2_07.js](../../../src/data/scenes/evl/z2_07.js) | 127 | v2/index.html #615 |
| [src/data/scenes/evl/z2_08.js](../../../src/data/scenes/evl/z2_08.js) | 49 | v2/index.html #616 |
| [src/data/scenes/evl/z2_09.js](../../../src/data/scenes/evl/z2_09.js) | 17 | v2/index.html #617 |
| [src/data/scenes/evl/z2_10.js](../../../src/data/scenes/evl/z2_10.js) | 19 | v2/index.html #618 |
| [src/data/scenes/evl/z2_11.js](../../../src/data/scenes/evl/z2_11.js) | 27 | v2/index.html #619 |
| [src/data/scenes/evl/z2_12.js](../../../src/data/scenes/evl/z2_12.js) | 17 | v2/index.html #620 |
| [src/data/scenes/evl/z2_13.js](../../../src/data/scenes/evl/z2_13.js) | 21 | v2/index.html #621 |
| [src/data/scenes/evl/z2_14.js](../../../src/data/scenes/evl/z2_14.js) | 15 | v2/index.html #622 |
| [src/data/scenes/evl/z2_15.js](../../../src/data/scenes/evl/z2_15.js) | 28 | v2/index.html #623 |
| [src/data/scenes/evl/z2_16.js](../../../src/data/scenes/evl/z2_16.js) | 53 | v2/index.html #624 |
| [src/data/scenes/evl/z_events.js](../../../src/data/scenes/evl/z_events.js) | 32 | v2/index.html #535 |
| [src/data/scenes/inner.js](../../../src/data/scenes/inner.js) | 171 | v2/index.html #584 |
| [src/data/scenes/jh_bandit.js](../../../src/data/scenes/jh_bandit.js) | 180 | v2/index.html #134 |
| [src/data/scenes/jh_duty.js](../../../src/data/scenes/jh_duty.js) | 480 | v2/index.html #132 |
| [src/data/scenes/jh_road.js](../../../src/data/scenes/jh_road.js) | 248 | v2/index.html #133 |
| [src/data/scenes/jh_war.js](../../../src/data/scenes/jh_war.js) | 676 | v2/index.html #131 |
| [src/data/scenes/outing.js](../../../src/data/scenes/outing.js) | 136 | v2/index.html #519 |
| [src/data/scenes/partings.js](../../../src/data/scenes/partings.js) | 1978 | v2/index.html #522 |
| [src/data/scenes/scenebad1.js](../../../src/data/scenes/scenebad1.js) | 181 | v2/index.html #337 |
| [src/data/scenes/scenebad2.js](../../../src/data/scenes/scenebad2.js) | 183 | v2/index.html #338 |
| [src/data/scenes/scenebad3.js](../../../src/data/scenes/scenebad3.js) | 179 | v2/index.html #339 |
| [src/data/scenes/scenebook1.js](../../../src/data/scenes/scenebook1.js) | 3421 | v2/index.html #326 |
| [src/data/scenes/scenebook10.js](../../../src/data/scenes/scenebook10.js) | 1365 | v2/index.html #322 |
| [src/data/scenes/scenebook10x.js](../../../src/data/scenes/scenebook10x.js) | 1514 | v2/index.html #332 |
| [src/data/scenes/scenebook11.js](../../../src/data/scenes/scenebook11.js) | 1243 | v2/index.html #323 |
| [src/data/scenes/scenebook2.js](../../../src/data/scenes/scenebook2.js) | 1569 | v2/index.html #317 |
| [src/data/scenes/scenebook2x.js](../../../src/data/scenes/scenebook2x.js) | 1589 | v2/index.html #325 |
| [src/data/scenes/scenebook3.js](../../../src/data/scenes/scenebook3.js) | 1993 | v2/index.html #320 |
| [src/data/scenes/scenebook3x.js](../../../src/data/scenes/scenebook3x.js) | 1992 | v2/index.html #327 |
| [src/data/scenes/scenebook4.js](../../../src/data/scenes/scenebook4.js) | 3421 | v2/index.html #324 |
| [src/data/scenes/scenebook5.js](../../../src/data/scenes/scenebook5.js) | 3616 | v2/index.html #328 |
| [src/data/scenes/scenebook6.js](../../../src/data/scenes/scenebook6.js) | 1734 | v2/index.html #319 |
| [src/data/scenes/scenebook6x.js](../../../src/data/scenes/scenebook6x.js) | 1756 | v2/index.html #329 |
| [src/data/scenes/scenebook7.js](../../../src/data/scenes/scenebook7.js) | 1385 | v2/index.html #321 |
| [src/data/scenes/scenebook7x.js](../../../src/data/scenes/scenebook7x.js) | 1386 | v2/index.html #331 |
| [src/data/scenes/scenebook8.js](../../../src/data/scenes/scenebook8.js) | 1745 | v2/index.html #318 |
| [src/data/scenes/scenebook8x.js](../../../src/data/scenes/scenebook8x.js) | 1956 | v2/index.html #330 |
| [src/data/scenes/scenebook9.js](../../../src/data/scenes/scenebook9.js) | 3878 | v2/index.html #333 |
| [src/data/scenes/scenebook_lk1.js](../../../src/data/scenes/scenebook_lk1.js) | 492 | v2/index.html #334 |
| [src/data/scenes/scenebook_lk2.js](../../../src/data/scenes/scenebook_lk2.js) | 966 | v2/index.html #335 |
| [src/data/scenes/scenebook_lk3.js](../../../src/data/scenes/scenebook_lk3.js) | 907 | v2/index.html #336 |
| [src/data/scenes/scenekinds.js](../../../src/data/scenes/scenekinds.js) | 1334 | v2/index.html #121 |
| [src/data/scenes/yongbong.js](../../../src/data/scenes/yongbong.js) | 1384 | v2/index.html #599 |
| [src/data/scenes/yongbong_days.js](../../../src/data/scenes/yongbong_days.js) | 1705 | v2/index.html #600 |
| [src/data/world/anchors.js](../../../src/data/world/anchors.js) | 260 | v2/index.html #10 |
| [src/data/world/biome.js](../../../src/data/world/biome.js) | 145 | v2/index.html #505 |
| [src/data/world/camps.js](../../../src/data/world/camps.js) | 645 | v2/index.html #435 |
| [src/data/world/chapters.js](../../../src/data/world/chapters.js) | 48 | v2/index.html #439 |
| [src/data/world/econ_story.js](../../../src/data/world/econ_story.js) | 782 | v2/index.html #516 |
| [src/data/world/factions.js](../../../src/data/world/factions.js) | 166 | v2/index.html #5 |
| [src/data/world/goods.js](../../../src/data/world/goods.js) | 188 | v2/index.html #515 |
| [src/data/world/hall/bingung.js](../../../src/data/world/hall/bingung.js) | 133 | v2/index.html #544 |
| [src/data/world/hall/common.js](../../../src/data/world/hall/common.js) | 612 | v2/index.html #549 |
| [src/data/world/hall/demon.js](../../../src/data/world/hall/demon.js) | 140 | v2/index.html #540 |
| [src/data/world/hall/gaibang.js](../../../src/data/world/hall/gaibang.js) | 152 | v2/index.html #547 |
| [src/data/world/hall/haomun.js](../../../src/data/world/hall/haomun.js) | 133 | v2/index.html #546 |
| [src/data/world/hall/heishui.js](../../../src/data/world/hall/heishui.js) | 145 | v2/index.html #542 |
| [src/data/world/hall/huashan.js](../../../src/data/world/hall/huashan.js) | 840 | v2/index.html #536 |
| [src/data/world/hall/jinyiwei.js](../../../src/data/world/hall/jinyiwei.js) | 138 | v2/index.html #545 |
| [src/data/world/hall/namgung.js](../../../src/data/world/hall/namgung.js) | 143 | v2/index.html #538 |
| [src/data/world/hall/nokrim.js](../../../src/data/world/hall/nokrim.js) | 148 | v2/index.html #541 |
| [src/data/world/hall/river.js](../../../src/data/world/hall/river.js) | 138 | v2/index.html #543 |
| [src/data/world/hall/shaolin.js](../../../src/data/world/hall/shaolin.js) | 155 | v2/index.html #537 |
| [src/data/world/hall/tang.js](../../../src/data/world/hall/tang.js) | 127 | v2/index.html #539 |
| [src/data/world/hall/tiejian.js](../../../src/data/world/hall/tiejian.js) | 126 | v2/index.html #548 |
| [src/data/world/hear/home_a.js](../../../src/data/world/hear/home_a.js) | 261 | v2/index.html #557 |
| [src/data/world/hear/home_b.js](../../../src/data/world/hear/home_b.js) | 248 | v2/index.html #558 |
| [src/data/world/hear/home_c.js](../../../src/data/world/hear/home_c.js) | 242 | v2/index.html #559 |
| [src/data/world/hear/kid_a.js](../../../src/data/world/hear/kid_a.js) | 84 | v2/index.html #560 |
| [src/data/world/hear/kid_b.js](../../../src/data/world/hear/kid_b.js) | 103 | v2/index.html #561 |
| [src/data/world/hear/kid_c.js](../../../src/data/world/hear/kid_c.js) | 22 | v2/index.html #562 |
| [src/data/world/hear/kid_d.js](../../../src/data/world/hear/kid_d.js) | 100 | v2/index.html #563 |
| [src/data/world/hear/march.js](../../../src/data/world/hear/march.js) | 70 | v2/index.html #564 |
| [src/data/world/hear/rumor_b.js](../../../src/data/world/hear/rumor_b.js) | 307 | v2/index.html #565 |
| [src/data/world/hear/rumor_c.js](../../../src/data/world/hear/rumor_c.js) | 237 | v2/index.html #566 |
| [src/data/world/hear/rumor_d.js](../../../src/data/world/hear/rumor_d.js) | 477 | v2/index.html #567 |
| [src/data/world/land.js](../../../src/data/world/land.js) | 173 | v2/index.html #503 |
| [src/data/world/legacy.js](../../../src/data/world/legacy.js) | 55 | v2/index.html #679 |
| [src/data/world/localbook.js](../../../src/data/world/localbook.js) | 178 | v2/index.html #94 |
| [src/data/world/mapgeo.js](../../../src/data/world/mapgeo.js) | 75 | v2/index.html #697 |
| [src/data/world/orgforms.js](../../../src/data/world/orgforms.js) | 124 | v2/index.html #275 |
| [src/data/world/places.js](../../../src/data/world/places.js) | 219 | v2/index.html #7 |
| [src/data/world/regions.js](../../../src/data/world/regions.js) | 625 | v2/index.html #8 |
| [src/data/world/scopebook.js](../../../src/data/world/scopebook.js) | 226 | v2/index.html #93 |
| [src/data/world/season.js](../../../src/data/world/season.js) | 269 | v2/index.html #550 |
| [src/data/world/spawn.js](../../../src/data/world/spawn.js) | 122 | v2/index.html #573 |
| [src/data/world/townyear.js](../../../src/data/world/townyear.js) | 403 | v2/index.html #568 |
| [src/data/world/village/a.js](../../../src/data/world/village/a.js) | 322 | v2/index.html #570 |
| [src/data/world/village/b.js](../../../src/data/world/village/b.js) | 315 | v2/index.html #571 |
| [src/data/world/village/c.js](../../../src/data/world/village/c.js) | 237 | v2/index.html #572 |
| [src/data/world/ways.js](../../../src/data/world/ways.js) | 48 | v2/index.html #504 |
| [src/data/world/wev_arc.js](../../../src/data/world/wev_arc.js) | 971 | v2/index.html #168 |
| [src/data/world/wev_bond.js](../../../src/data/world/wev_bond.js) | 795 | v2/index.html #172 |
| [src/data/world/wev_core.js](../../../src/data/world/wev_core.js) | 204 | v2/index.html #167 |
| [src/data/world/wev_house.js](../../../src/data/world/wev_house.js) | 935 | v2/index.html #173 |
| [src/data/world/wev_past.js](../../../src/data/world/wev_past.js) | 83 | v2/index.html #171 |
| [src/data/world/wev_shut.js](../../../src/data/world/wev_shut.js) | 85 | v2/index.html #170 |
| [src/data/world/wev_site.js](../../../src/data/world/wev_site.js) | 817 | v2/index.html #174 |
| [src/data/world/wev_tie.js](../../../src/data/world/wev_tie.js) | 747 | v2/index.html #169 |
| [src/data/world/world.js](../../../src/data/world/world.js) | 216 | v2/index.html #430 |
| [src/data/world/worldstory.js](../../../src/data/world/worldstory.js) | 360 | v2/index.html #160 |

## 검사·생성·작업 도구

| 경로 | 줄 수 | 직접 로드한 진입점 |
| --- | --- | --- |
| [scripts/README.md](../../../scripts/README.md) | 32 | 직접 src 목록 없음 |
| [scripts/assets/add_growth_rows.py](../../../scripts/assets/add_growth_rows.py) | 26 | 직접 src 목록 없음 |
| [scripts/assets/art_matte.py](../../../scripts/assets/art_matte.py) | 28 | 직접 src 목록 없음 |
| [scripts/assets/art_roster.py](../../../scripts/assets/art_roster.py) | 151 | 직접 src 목록 없음 |
| [scripts/assets/bg_clean.py](../../../scripts/assets/bg_clean.py) | 31 | 직접 src 목록 없음 |
| [scripts/assets/build_player_art.py](../../../scripts/assets/build_player_art.py) | 86 | 직접 src 목록 없음 |
| [scripts/assets/cast_map.py](../../../scripts/assets/cast_map.py) | 46 | 직접 src 목록 없음 |
| [scripts/assets/gen_art_index.js](../../../scripts/assets/gen_art_index.js) | 46 | 직접 src 목록 없음 |
| [scripts/assets/gen_face_graph.py](../../../scripts/assets/gen_face_graph.py) | 124 | 직접 src 목록 없음 |
| [scripts/assets/gen_portrait_meta.js](../../../scripts/assets/gen_portrait_meta.js) | 164 | 직접 src 목록 없음 |
| [scripts/assets/import_art.py](../../../scripts/assets/import_art.py) | 146 | 직접 src 목록 없음 |
| [scripts/assets/import_cast_visuals.py](../../../scripts/assets/import_cast_visuals.py) | 48 | 직접 src 목록 없음 |
| [scripts/assets/import_lead_outfits.py](../../../scripts/assets/import_lead_outfits.py) | 75 | 직접 src 목록 없음 |
| [scripts/assets/import_npc2.py](../../../scripts/assets/import_npc2.py) | 62 | 직접 src 목록 없음 |
| [scripts/assets/import_npc3.py](../../../scripts/assets/import_npc3.py) | 59 | 직접 src 목록 없음 |
| [scripts/assets/import_tang_art.cjs](../../../scripts/assets/import_tang_art.cjs) | 5 | 직접 src 목록 없음 |
| [scripts/assets/item_sheet.py](../../../scripts/assets/item_sheet.py) | 70 | 직접 src 목록 없음 |
| [scripts/assets/key_magenta.py](../../../scripts/assets/key_magenta.py) | 27 | 직접 src 목록 없음 |
| [scripts/assets/make_silhouettes.py](../../../scripts/assets/make_silhouettes.py) | 13 | 직접 src 목록 없음 |
| [scripts/assets/measure_figures.py](../../../scripts/assets/measure_figures.py) | 39 | 직접 src 목록 없음 |
| [scripts/assets/measure_heads.py](../../../scripts/assets/measure_heads.py) | 58 | 직접 src 목록 없음 |
| [scripts/assets/med_anchors.py](../../../scripts/assets/med_anchors.py) | 43 | 직접 src 목록 없음 |
| [scripts/assets/palette_swap.py](../../../scripts/assets/palette_swap.py) | 128 | 직접 src 목록 없음 |
| [scripts/assets/style_sheet.py](../../../scripts/assets/style_sheet.py) | 11 | 직접 src 목록 없음 |
| [scripts/assets/train_clean.py](../../../scripts/assets/train_clean.py) | 24 | 직접 src 목록 없음 |
| [scripts/audits/audit_arts.js](../../../scripts/audits/audit_arts.js) | 46 | 직접 src 목록 없음 |
| [scripts/audits/audit_choices.js](../../../scripts/audits/audit_choices.js) | 53 | 직접 src 목록 없음 |
| [scripts/audits/audit_civil.js](../../../scripts/audits/audit_civil.js) | 41 | 직접 src 목록 없음 |
| [scripts/audits/audit_death.js](../../../scripts/audits/audit_death.js) | 38 | 직접 src 목록 없음 |
| [scripts/audits/audit_events_static.js](../../../scripts/audits/audit_events_static.js) | 33 | 직접 src 목록 없음 |
| [scripts/audits/audit_face_aging.js](../../../scripts/audits/audit_face_aging.js) | 128 | 직접 src 목록 없음 |
| [scripts/audits/audit_faction_faces.js](../../../scripts/audits/audit_faction_faces.js) | 27 | 직접 src 목록 없음 |
| [scripts/audits/audit_fixed_choices.js](../../../scripts/audits/audit_fixed_choices.js) | 36 | 직접 src 목록 없음 |
| [scripts/audits/audit_force.js](../../../scripts/audits/audit_force.js) | 83 | 직접 src 목록 없음 |
| [scripts/audits/audit_interrupt.js](../../../scripts/audits/audit_interrupt.js) | 82 | 직접 src 목록 없음 |
| [scripts/audits/audit_member.js](../../../scripts/audits/audit_member.js) | 40 | 직접 src 목록 없음 |
| [scripts/audits/audit_npc_faces.js](../../../scripts/audits/audit_npc_faces.js) | 116 | 직접 src 목록 없음 |
| [scripts/audits/audit_npc_realm.js](../../../scripts/audits/audit_npc_realm.js) | 27 | 직접 src 목록 없음 |
| [scripts/audits/audit_opts.js](../../../scripts/audits/audit_opts.js) | 61 | 직접 src 목록 없음 |
| [scripts/audits/audit_pills.cjs](../../../scripts/audits/audit_pills.cjs) | 63 | 직접 src 목록 없음 |
| [scripts/audits/audit_pungmo.js](../../../scripts/audits/audit_pungmo.js) | 33 | 직접 src 목록 없음 |
| [scripts/audits/audit_qa1222.cjs](../../../scripts/audits/audit_qa1222.cjs) | 112 | 직접 src 목록 없음 |
| [scripts/audits/audit_romance.js](../../../scripts/audits/audit_romance.js) | 87 | 직접 src 목록 없음 |
| [scripts/audits/audit_sect_ages.js](../../../scripts/audits/audit_sect_ages.js) | 31 | 직접 src 목록 없음 |
| [scripts/audits/audit_standing.cjs](../../../scripts/audits/audit_standing.cjs) | 64 | 직접 src 목록 없음 |
| [scripts/audits/audit_tang_events.py](../../../scripts/audits/audit_tang_events.py) | 19 | 직접 src 목록 없음 |
| [scripts/audits/audit_top_arts.js](../../../scripts/audits/audit_top_arts.js) | 33 | 직접 src 목록 없음 |
| [scripts/audits/audit_traits.js](../../../scripts/audits/audit_traits.js) | 39 | 직접 src 목록 없음 |
| [scripts/audits/audit_war_flow.js](../../../scripts/audits/audit_war_flow.js) | 86 | 직접 src 목록 없음 |
| [scripts/audits/face_audit/color.js](../../../scripts/audits/face_audit/color.js) | 36 | 직접 src 목록 없음 |
| [scripts/audits/face_audit/lives.js](../../../scripts/audits/face_audit/lives.js) | 15 | 직접 src 목록 없음 |
| [scripts/audits/face_audit/merge.js](../../../scripts/audits/face_audit/merge.js) | 4 | 직접 src 목록 없음 |
| [scripts/audits/face_audit/mis.js](../../../scripts/audits/face_audit/mis.js) | 12 | 직접 src 목록 없음 |
| [scripts/audits/face_audit/need.js](../../../scripts/audits/face_audit/need.js) | 15 | 직접 src 목록 없음 |
| [scripts/audits/face_audit/pairs.js](../../../scripts/audits/face_audit/pairs.js) | 12 | 직접 src 목록 없음 |
| [scripts/audits/face_audit/people.py](../../../scripts/audits/face_audit/people.py) | 13 | 직접 src 목록 없음 |
| [scripts/audits/face_audit/roles.js](../../../scripts/audits/face_audit/roles.js) | 7 | 직접 src 목록 없음 |
| [scripts/audits/face_audit/sheet.py](../../../scripts/audits/face_audit/sheet.py) | 26 | 직접 src 목록 없음 |
| [scripts/build_knowledge_base.py](../../../scripts/build_knowledge_base.py) | 316 | 직접 src 목록 없음 |
| [scripts/generators/gen_arts.js](../../../scripts/generators/gen_arts.js) | 503 | 직접 src 목록 없음 |
| [scripts/generators/gen_canon.js](../../../scripts/generators/gen_canon.js) | 103 | 직접 src 목록 없음 |
| [scripts/generators/gen_careers.js](../../../scripts/generators/gen_careers.js) | 141 | 직접 src 목록 없음 |
| [scripts/generators/gen_cast_prompts.py](../../../scripts/generators/gen_cast_prompts.py) | 121 | 직접 src 목록 없음 |
| [scripts/generators/gen_fac2_prompts.py](../../../scripts/generators/gen_fac2_prompts.py) | 78 | 직접 src 목록 없음 |
| [scripts/generators/gen_genre_prompts.js](../../../scripts/generators/gen_genre_prompts.js) | 48 | 직접 src 목록 없음 |
| [scripts/generators/gen_more_prompts.py](../../../scripts/generators/gen_more_prompts.py) | 41 | 직접 src 목록 없음 |
| [scripts/generators/gen_origins.js](../../../scripts/generators/gen_origins.js) | 123 | 직접 src 목록 없음 |
| [scripts/generators/gen_places.js](../../../scripts/generators/gen_places.js) | 358 | 직접 src 목록 없음 |
| [scripts/generators/gen_traits.js](../../../scripts/generators/gen_traits.js) | 233 | 직접 src 목록 없음 |
| [scripts/generators/gen_trifle.cjs](../../../scripts/generators/gen_trifle.cjs) | 38 | 직접 src 목록 없음 |
| [scripts/generators/gen_v2_cast_prompts.py](../../../scripts/generators/gen_v2_cast_prompts.py) | 363 | 직접 src 목록 없음 |
| [scripts/generators/gen_variant_prompts.py](../../../scripts/generators/gen_variant_prompts.py) | 70 | 직접 src 목록 없음 |
| [scripts/generators/hand_tags.js](../../../scripts/generators/hand_tags.js) | 58 | 직접 src 목록 없음 |
| [scripts/generators/reserve_art_names.js](../../../scripts/generators/reserve_art_names.js) | 64 | 직접 src 목록 없음 |
| [scripts/generators/scene_kinds.js](../../../scripts/generators/scene_kinds.js) | 26 | 직접 src 목록 없음 |
| [scripts/generators/tag_tone.js](../../../scripts/generators/tag_tone.js) | 71 | 직접 src 목록 없음 |
| [scripts/generators/tpl_classify.js](../../../scripts/generators/tpl_classify.js) | 36 | 직접 src 목록 없음 |
| [scripts/generators/v2_build_people.py](../../../scripts/generators/v2_build_people.py) | 190 | 직접 src 목록 없음 |
| [scripts/generators/v2_leads_doc.js](../../../scripts/generators/v2_leads_doc.js) | 90 | 직접 src 목록 없음 |
| [scripts/legacy/README.md](../../../scripts/legacy/README.md) | 3 | 직접 src 목록 없음 |
| [scripts/legacy/p1_check2.js](../../../scripts/legacy/p1_check2.js) | 27 | 직접 src 목록 없음 |
| [scripts/legacy/p1_check3.js](../../../scripts/legacy/p1_check3.js) | 61 | 직접 src 목록 없음 |
| [scripts/legacy/p2_sim.js](../../../scripts/legacy/p2_sim.js) | 107 | 직접 src 목록 없음 |
| [scripts/legacy/p3_check.js](../../../scripts/legacy/p3_check.js) | 68 | 직접 src 목록 없음 |
| [scripts/legacy/p5_sim.js](../../../scripts/legacy/p5_sim.js) | 79 | 직접 src 목록 없음 |
| [scripts/legacy/p6_sim.js](../../../scripts/legacy/p6_sim.js) | 71 | 직접 src 목록 없음 |
| [scripts/legacy/p7_sim.js](../../../scripts/legacy/p7_sim.js) | 104 | 직접 src 목록 없음 |
| [scripts/lib/base_scripts.html](../../../scripts/lib/base_scripts.html) | 342 | 직접 src 목록 없음 |
| [scripts/lib/draw_lib.cjs](../../../scripts/lib/draw_lib.cjs) | 58 | 직접 src 목록 없음 |
| [scripts/lib/life_lint.js](../../../scripts/lib/life_lint.js) | 59 | 직접 src 목록 없음 |
| [scripts/lib/slots.js](../../../scripts/lib/slots.js) | 35 | 직접 src 목록 없음 |
| [scripts/lib/src_files.js](../../../scripts/lib/src_files.js) | 8 | 직접 src 목록 없음 |
| [scripts/maintenance/build_site.py](../../../scripts/maintenance/build_site.py) | 65 | 직접 src 목록 없음 |
| [scripts/maintenance/check_repository.py](../../../scripts/maintenance/check_repository.py) | 84 | 직접 src 목록 없음 |
| [scripts/maintenance/fix_linebook.py](../../../scripts/maintenance/fix_linebook.py) | 9 | 직접 src 목록 없음 |
| [scripts/maintenance/stamp.js](../../../scripts/maintenance/stamp.js) | 12 | 직접 src 목록 없음 |
| [scripts/metrics/_sitscan.js](../../../scripts/metrics/_sitscan.js) | 18 | 직접 src 목록 없음 |
| [scripts/metrics/arc_freq.js](../../../scripts/metrics/arc_freq.js) | 36 | 직접 src 목록 없음 |
| [scripts/metrics/count_choice_use.cjs](../../../scripts/metrics/count_choice_use.cjs) | 14 | 직접 src 목록 없음 |
| [scripts/metrics/count_draw.cjs](../../../scripts/metrics/count_draw.cjs) | 10 | 직접 src 목록 없음 |
| [scripts/metrics/count_short.js](../../../scripts/metrics/count_short.js) | 35 | 직접 src 목록 없음 |
| [scripts/metrics/dead_probe.js](../../../scripts/metrics/dead_probe.js) | 12 | 직접 src 목록 없음 |
| [scripts/metrics/econ_measure.cjs](../../../scripts/metrics/econ_measure.cjs) | 36 | 직접 src 목록 없음 |
| [scripts/metrics/end3_freq.js](../../../scripts/metrics/end3_freq.js) | 25 | 직접 src 목록 없음 |
| [scripts/metrics/foe_audit.js](../../../scripts/metrics/foe_audit.js) | 8 | 직접 src 목록 없음 |
| [scripts/metrics/list_missing_outcomes.js](../../../scripts/metrics/list_missing_outcomes.js) | 29 | 직접 src 목록 없음 |
| [scripts/metrics/lv_stat.js](../../../scripts/metrics/lv_stat.js) | 36 | 직접 src 목록 없음 |
| [scripts/metrics/measure_depth.js](../../../scripts/metrics/measure_depth.js) | 17 | 직접 src 목록 없음 |
| [scripts/metrics/measure_evledger.cjs](../../../scripts/metrics/measure_evledger.cjs) | 12 | 직접 src 목록 없음 |
| [scripts/metrics/measure_foundation.cjs](../../../scripts/metrics/measure_foundation.cjs) | 3 | 직접 src 목록 없음 |
| [scripts/metrics/measure_mentor.cjs](../../../scripts/metrics/measure_mentor.cjs) | 48 | 직접 src 목록 없음 |
| [scripts/metrics/measure_npc_talk.cjs](../../../scripts/metrics/measure_npc_talk.cjs) | 26 | 직접 src 목록 없음 |
| [scripts/metrics/measure_scene_freq.cjs](../../../scripts/metrics/measure_scene_freq.cjs) | 13 | 직접 src 목록 없음 |
| [scripts/metrics/measure_state_diff.cjs](../../../scripts/metrics/measure_state_diff.cjs) | 86 | 직접 src 목록 없음 |
| [scripts/metrics/measure_talent.js](../../../scripts/metrics/measure_talent.js) | 47 | 직접 src 목록 없음 |
| [scripts/metrics/measure_trait_impact.js](../../../scripts/metrics/measure_trait_impact.js) | 33 | 직접 src 목록 없음 |
| [scripts/metrics/measure_traits.js](../../../scripts/metrics/measure_traits.js) | 43 | 직접 src 목록 없음 |
| [scripts/metrics/overhaul_measure.cjs](../../../scripts/metrics/overhaul_measure.cjs) | 47 | 직접 src 목록 없음 |
| [scripts/metrics/p17_measure.js](../../../scripts/metrics/p17_measure.js) | 57 | 직접 src 목록 없음 |
| [scripts/metrics/rp_four.js](../../../scripts/metrics/rp_four.js) | 15 | 직접 src 목록 없음 |
| [scripts/metrics/rp_probe.js](../../../scripts/metrics/rp_probe.js) | 38 | 직접 src 목록 없음 |
| [scripts/metrics/rp_stat.js](../../../scripts/metrics/rp_stat.js) | 46 | 직접 src 목록 없음 |
| [scripts/metrics/show_art_seats.js](../../../scripts/metrics/show_art_seats.js) | 24 | 직접 src 목록 없음 |
| [scripts/metrics/show_speaker.cjs](../../../scripts/metrics/show_speaker.cjs) | 24 | 직접 src 목록 없음 |
| [scripts/metrics/show_v2_adjacent.js](../../../scripts/metrics/show_v2_adjacent.js) | 43 | 직접 src 목록 없음 |
| [scripts/metrics/v2_events.js](../../../scripts/metrics/v2_events.js) | 36 | 직접 src 목록 없음 |
| [scripts/metrics/v2_mainstream.js](../../../scripts/metrics/v2_mainstream.js) | 30 | 직접 src 목록 없음 |
| [scripts/metrics/v2_realm_curve.js](../../../scripts/metrics/v2_realm_curve.js) | 78 | 직접 src 목록 없음 |
| [scripts/metrics/v3_metrics.js](../../../scripts/metrics/v3_metrics.js) | 44 | 직접 src 목록 없음 |
| [scripts/metrics/world_variety.js](../../../scripts/metrics/world_variety.js) | 24 | 직접 src 목록 없음 |
| [scripts/simulations/bout_sim.cjs](../../../scripts/simulations/bout_sim.cjs) | 33 | 직접 src 목록 없음 |
| [scripts/simulations/chronicle150.js](../../../scripts/simulations/chronicle150.js) | 49 | 직접 src 목록 없음 |
| [scripts/simulations/sim_cultvol.js](../../../scripts/simulations/sim_cultvol.js) | 65 | 직접 src 목록 없음 |
| [scripts/simulations/sim_demon.js](../../../scripts/simulations/sim_demon.js) | 88 | 직접 src 목록 없음 |
| [scripts/simulations/sim_lives.js](../../../scripts/simulations/sim_lives.js) | 72 | 직접 src 목록 없음 |
| [scripts/simulations/sim_opts.js](../../../scripts/simulations/sim_opts.js) | 67 | 직접 src 목록 없음 |
| [scripts/simulations/sim_pace.js](../../../scripts/simulations/sim_pace.js) | 19 | 직접 src 목록 없음 |
| [scripts/simulations/sim_seatfame.js](../../../scripts/simulations/sim_seatfame.js) | 26 | 직접 src 목록 없음 |
| [scripts/simulations/sim_standoff.js](../../../scripts/simulations/sim_standoff.js) | 41 | 직접 src 목록 없음 |
| [scripts/simulations/simulate_tournaments.cjs](../../../scripts/simulations/simulate_tournaments.cjs) | 8 | 직접 src 목록 없음 |
| [scripts/simulations/status_paths.cjs](../../../scripts/simulations/status_paths.cjs) | 181 | 직접 src 목록 없음 |
| [scripts/simulations/v2_story.js](../../../scripts/simulations/v2_story.js) | 27 | 직접 src 목록 없음 |
| [tests/checks/check_account.cjs](../../../tests/checks/check_account.cjs) | 22 | 직접 src 목록 없음 |
| [tests/checks/check_actdeep.cjs](../../../tests/checks/check_actdeep.cjs) | 55 | 직접 src 목록 없음 |
| [tests/checks/check_anchors.js](../../../tests/checks/check_anchors.js) | 71 | 직접 src 목록 없음 |
| [tests/checks/check_body_realm.cjs](../../../tests/checks/check_body_realm.cjs) | 29 | 직접 src 목록 없음 |
| [tests/checks/check_bonds_view.js](../../../tests/checks/check_bonds_view.js) | 46 | 직접 src 목록 없음 |
| [tests/checks/check_bout_status.cjs](../../../tests/checks/check_bout_status.cjs) | 137 | 직접 src 목록 없음 |
| [tests/checks/check_calling.cjs](../../../tests/checks/check_calling.cjs) | 43 | 직접 src 목록 없음 |
| [tests/checks/check_cast_visuals.cjs](../../../tests/checks/check_cast_visuals.cjs) | 49 | 직접 src 목록 없음 |
| [tests/checks/check_cast_wear.cjs](../../../tests/checks/check_cast_wear.cjs) | 45 | 직접 src 목록 없음 |
| [tests/checks/check_circle.js](../../../tests/checks/check_circle.js) | 125 | 직접 src 목록 없음 |
| [tests/checks/check_coherence.js](../../../tests/checks/check_coherence.js) | 151 | 직접 src 목록 없음 |
| [tests/checks/check_combat_moves.cjs](../../../tests/checks/check_combat_moves.cjs) | 68 | 직접 src 목록 없음 |
| [tests/checks/check_come.cjs](../../../tests/checks/check_come.cjs) | 26 | 직접 src 목록 없음 |
| [tests/checks/check_contact.cjs](../../../tests/checks/check_contact.cjs) | 42 | 직접 src 목록 없음 |
| [tests/checks/check_continuity.cjs](../../../tests/checks/check_continuity.cjs) | 42 | 직접 src 목록 없음 |
| [tests/checks/check_contradictions.cjs](../../../tests/checks/check_contradictions.cjs) | 56 | 직접 src 목록 없음 |
| [tests/checks/check_crossing.cjs](../../../tests/checks/check_crossing.cjs) | 28 | 직접 src 목록 없음 |
| [tests/checks/check_depth.js](../../../tests/checks/check_depth.js) | 46 | 직접 src 목록 없음 |
| [tests/checks/check_draw.cjs](../../../tests/checks/check_draw.cjs) | 47 | 직접 src 목록 없음 |
| [tests/checks/check_economy.cjs](../../../tests/checks/check_economy.cjs) | 116 | 직접 src 목록 없음 |
| [tests/checks/check_editorial.cjs](../../../tests/checks/check_editorial.cjs) | 59 | 직접 src 목록 없음 |
| [tests/checks/check_endarcs.js](../../../tests/checks/check_endarcs.js) | 92 | 직접 src 목록 없음 |
| [tests/checks/check_event_branches.js](../../../tests/checks/check_event_branches.js) | 165 | 직접 src 목록 없음 |
| [tests/checks/check_event_expansion.cjs](../../../tests/checks/check_event_expansion.cjs) | 89 | 직접 src 목록 없음 |
| [tests/checks/check_evledger.cjs](../../../tests/checks/check_evledger.cjs) | 61 | 직접 src 목록 없음 |
| [tests/checks/check_family_economy.js](../../../tests/checks/check_family_economy.js) | 78 | 직접 src 목록 없음 |
| [tests/checks/check_fight_realm.js](../../../tests/checks/check_fight_realm.js) | 54 | 직접 src 목록 없음 |
| [tests/checks/check_fit_events.js](../../../tests/checks/check_fit_events.js) | 76 | 직접 src 목록 없음 |
| [tests/checks/check_flow.js](../../../tests/checks/check_flow.js) | 83 | 직접 src 목록 없음 |
| [tests/checks/check_foes.cjs](../../../tests/checks/check_foes.cjs) | 29 | 직접 src 목록 없음 |
| [tests/checks/check_force_pledge.cjs](../../../tests/checks/check_force_pledge.cjs) | 15 | 직접 src 목록 없음 |
| [tests/checks/check_gate.cjs](../../../tests/checks/check_gate.cjs) | 27 | 직접 src 목록 없음 |
| [tests/checks/check_growth.cjs](../../../tests/checks/check_growth.cjs) | 121 | 직접 src 목록 없음 |
| [tests/checks/check_house.js](../../../tests/checks/check_house.js) | 58 | 직접 src 목록 없음 |
| [tests/checks/check_initial_realms.js](../../../tests/checks/check_initial_realms.js) | 21 | 직접 src 목록 없음 |
| [tests/checks/check_item_art.js](../../../tests/checks/check_item_art.js) | 19 | 직접 src 목록 없음 |
| [tests/checks/check_jianghu_scenes.cjs](../../../tests/checks/check_jianghu_scenes.cjs) | 46 | 직접 src 목록 없음 |
| [tests/checks/check_jobs.cjs](../../../tests/checks/check_jobs.cjs) | 23 | 직접 src 목록 없음 |
| [tests/checks/check_journey.cjs](../../../tests/checks/check_journey.cjs) | 30 | 직접 src 목록 없음 |
| [tests/checks/check_land.cjs](../../../tests/checks/check_land.cjs) | 63 | 직접 src 목록 없음 |
| [tests/checks/check_lead_born.cjs](../../../tests/checks/check_lead_born.cjs) | 46 | 직접 src 목록 없음 |
| [tests/checks/check_lead_events.cjs](../../../tests/checks/check_lead_events.cjs) | 97 | 직접 src 목록 없음 |
| [tests/checks/check_legacy.cjs](../../../tests/checks/check_legacy.cjs) | 19 | 직접 src 목록 없음 |
| [tests/checks/check_life_titles.cjs](../../../tests/checks/check_life_titles.cjs) | 525 | 직접 src 목록 없음 |
| [tests/checks/check_linebook.js](../../../tests/checks/check_linebook.js) | 44 | 직접 src 목록 없음 |
| [tests/checks/check_madness.js](../../../tests/checks/check_madness.js) | 60 | 직접 src 목록 없음 |
| [tests/checks/check_main_arcs.cjs](../../../tests/checks/check_main_arcs.cjs) | 61 | 직접 src 목록 없음 |
| [tests/checks/check_masters.cjs](../../../tests/checks/check_masters.cjs) | 43 | 직접 src 목록 없음 |
| [tests/checks/check_means.cjs](../../../tests/checks/check_means.cjs) | 38 | 직접 src 목록 없음 |
| [tests/checks/check_mentor.cjs](../../../tests/checks/check_mentor.cjs) | 48 | 직접 src 목록 없음 |
| [tests/checks/check_named.js](../../../tests/checks/check_named.js) | 28 | 직접 src 목록 없음 |
| [tests/checks/check_new_text.cjs](../../../tests/checks/check_new_text.cjs) | 19 | 직접 src 목록 없음 |
| [tests/checks/check_npc_chat.cjs](../../../tests/checks/check_npc_chat.cjs) | 45 | 직접 src 목록 없음 |
| [tests/checks/check_npc_seat.js](../../../tests/checks/check_npc_seat.js) | 19 | 직접 src 목록 없음 |
| [tests/checks/check_npc_voice.cjs](../../../tests/checks/check_npc_voice.cjs) | 70 | 직접 src 목록 없음 |
| [tests/checks/check_ordeal.cjs](../../../tests/checks/check_ordeal.cjs) | 49 | 직접 src 목록 없음 |
| [tests/checks/check_partings.cjs](../../../tests/checks/check_partings.cjs) | 55 | 직접 src 목록 없음 |
| [tests/checks/check_people_traits.cjs](../../../tests/checks/check_people_traits.cjs) | 28 | 직접 src 목록 없음 |
| [tests/checks/check_peril.js](../../../tests/checks/check_peril.js) | 57 | 직접 src 목록 없음 |
| [tests/checks/check_pill_absorb.js](../../../tests/checks/check_pill_absorb.js) | 42 | 직접 src 목록 없음 |
| [tests/checks/check_portraits.js](../../../tests/checks/check_portraits.js) | 428 | 직접 src 목록 없음 |
| [tests/checks/check_qinature.cjs](../../../tests/checks/check_qinature.cjs) | 16 | 직접 src 목록 없음 |
| [tests/checks/check_random.cjs](../../../tests/checks/check_random.cjs) | 27 | 직접 src 목록 없음 |
| [tests/checks/check_realm_progression.js](../../../tests/checks/check_realm_progression.js) | 151 | 직접 src 목록 없음 |
| [tests/checks/check_rules.cjs](../../../tests/checks/check_rules.cjs) | 67 | 직접 src 목록 없음 |
| [tests/checks/check_scene.js](../../../tests/checks/check_scene.js) | 19 | 직접 src 목록 없음 |
| [tests/checks/check_scene_flow.cjs](../../../tests/checks/check_scene_flow.cjs) | 95 | 직접 src 목록 없음 |
| [tests/checks/check_scene_lines.js](../../../tests/checks/check_scene_lines.js) | 19 | 직접 src 목록 없음 |
| [tests/checks/check_scenes.js](../../../tests/checks/check_scenes.js) | 47 | 직접 src 목록 없음 |
| [tests/checks/check_self.cjs](../../../tests/checks/check_self.cjs) | 58 | 직접 src 목록 없음 |
| [tests/checks/check_side.cjs](../../../tests/checks/check_side.cjs) | 48 | 직접 src 목록 없음 |
| [tests/checks/check_spawn.cjs](../../../tests/checks/check_spawn.cjs) | 19 | 직접 src 목록 없음 |
| [tests/checks/check_speech.js](../../../tests/checks/check_speech.js) | 51 | 직접 src 목록 없음 |
| [tests/checks/check_startup.js](../../../tests/checks/check_startup.js) | 43 | 직접 src 목록 없음 |
| [tests/checks/check_statuses.cjs](../../../tests/checks/check_statuses.cjs) | 868 | 직접 src 목록 없음 |
| [tests/checks/check_story.js](../../../tests/checks/check_story.js) | 105 | 직접 src 목록 없음 |
| [tests/checks/check_talk.js](../../../tests/checks/check_talk.js) | 47 | 직접 src 목록 없음 |
| [tests/checks/check_tang_visuals.cjs](../../../tests/checks/check_tang_visuals.cjs) | 6 | 직접 src 목록 없음 |
| [tests/checks/check_tone.cjs](../../../tests/checks/check_tone.cjs) | 29 | 직접 src 목록 없음 |
| [tests/checks/check_tournaments.cjs](../../../tests/checks/check_tournaments.cjs) | 297 | 직접 src 목록 없음 |
| [tests/checks/check_trait_keys.js](../../../tests/checks/check_trait_keys.js) | 38 | 직접 src 목록 없음 |
| [tests/checks/check_trifle.cjs](../../../tests/checks/check_trifle.cjs) | 24 | 직접 src 목록 없음 |
| [tests/checks/check_village.cjs](../../../tests/checks/check_village.cjs) | 27 | 직접 src 목록 없음 |
| [tests/checks/check_war.js](../../../tests/checks/check_war.js) | 70 | 직접 src 목록 없음 |
| [tests/checks/check_war_seats.cjs](../../../tests/checks/check_war_seats.cjs) | 39 | 직접 src 목록 없음 |
| [tests/checks/check_when.cjs](../../../tests/checks/check_when.cjs) | 28 | 직접 src 목록 없음 |
| [tests/checks/check_when_words.cjs](../../../tests/checks/check_when_words.cjs) | 9 | 직접 src 목록 없음 |
| [tests/checks/check_worldevents.js](../../../tests/checks/check_worldevents.js) | 91 | 직접 src 목록 없음 |
| [tests/checks/check_young.cjs](../../../tests/checks/check_young.cjs) | 36 | 직접 src 목록 없음 |
| [tests/checks/random-baseline.json](../../../tests/checks/random-baseline.json) | 146 | 직접 src 목록 없음 |
| [tests/checks/regress.js](../../../tests/checks/regress.js) | 59 | 직접 src 목록 없음 |
| [tests/checks/rp_check.js](../../../tests/checks/rp_check.js) | 93 | 직접 src 목록 없음 |
| [tests/checks/rules-baseline.json](../../../tests/checks/rules-baseline.json) | 194 | 직접 src 목록 없음 |
| [tests/checks/suite.json](../../../tests/checks/suite.json) | 105 | 직접 src 목록 없음 |
| [tests/checks/test_v3.js](../../../tests/checks/test_v3.js) | 666 | 직접 src 목록 없음 |
| [tests/checks/v2_gate.js](../../../tests/checks/v2_gate.js) | 145 | 직접 src 목록 없음 |
| [tests/checks/worldgen_check.js](../../../tests/checks/worldgen_check.js) | 43 | 직접 src 목록 없음 |
| [tests/checks/worldmap_check.js](../../../tests/checks/worldmap_check.js) | 42 | 직접 src 목록 없음 |
| [tests/qa/build_current_qa_report.py](../../../tests/qa/build_current_qa_report.py) | 46 | 직접 src 목록 없음 |
| [tests/qa/build_realm_qa.py](../../../tests/qa/build_realm_qa.py) | 22 | 직접 src 목록 없음 |
| [tests/qa/capture_clash_qa.cjs](../../../tests/qa/capture_clash_qa.cjs) | 2 | 직접 src 목록 없음 |
| [tests/qa/capture_continuity.cjs](../../../tests/qa/capture_continuity.cjs) | 2 | 직접 src 목록 없음 |
| [tests/qa/capture_editorial.cjs](../../../tests/qa/capture_editorial.cjs) | 4 | 직접 src 목록 없음 |
| [tests/qa/capture_force_pledge.cjs](../../../tests/qa/capture_force_pledge.cjs) | 3 | 직접 src 목록 없음 |
| [tests/qa/capture_life_titles.cjs](../../../tests/qa/capture_life_titles.cjs) | 2 | 직접 src 목록 없음 |
| [tests/qa/capture_origins.cjs](../../../tests/qa/capture_origins.cjs) | 3 | 직접 src 목록 없음 |
| [tests/qa/capture_qa_before_after.cjs](../../../tests/qa/capture_qa_before_after.cjs) | 49 | 직접 src 목록 없음 |
| [tests/qa/capture_status_detail.cjs](../../../tests/qa/capture_status_detail.cjs) | 14 | 직접 src 목록 없음 |
| [tests/qa/capture_status_qa.cjs](../../../tests/qa/capture_status_qa.cjs) | 7 | 직접 src 목록 없음 |
| [tests/qa/capture_tang_visuals.cjs](../../../tests/qa/capture_tang_visuals.cjs) | 2 | 직접 src 목록 없음 |
| [tests/qa/capture_tournament_stages.cjs](../../../tests/qa/capture_tournament_stages.cjs) | 5 | 직접 src 목록 없음 |
| [tests/qa/capture_tournaments.cjs](../../../tests/qa/capture_tournaments.cjs) | 4 | 직접 src 목록 없음 |
| [tests/qa/continuity_report.py](../../../tests/qa/continuity_report.py) | 61 | 직접 src 목록 없음 |
| [tests/qa/dump_events.js](../../../tests/qa/dump_events.js) | 22 | 직접 src 목록 없음 |
| [tests/qa/e2e_bout_game.cjs](../../../tests/qa/e2e_bout_game.cjs) | 35 | 직접 src 목록 없음 |
| [tests/qa/e2e_bout_learning.cjs](../../../tests/qa/e2e_bout_learning.cjs) | 40 | 직접 src 목록 없음 |
| [tests/qa/e2e_bout_status.cjs](../../../tests/qa/e2e_bout_status.cjs) | 39 | 직접 src 목록 없음 |
| [tests/qa/e2e_combat_v3.cjs](../../../tests/qa/e2e_combat_v3.cjs) | 95 | 직접 src 목록 없음 |
| [tests/qa/e2e_depth.cjs](../../../tests/qa/e2e_depth.cjs) | 45 | 직접 src 목록 없음 |
| [tests/qa/e2e_life_titles.cjs](../../../tests/qa/e2e_life_titles.cjs) | 4 | 직접 src 목록 없음 |
| [tests/qa/e2e_statuses.cjs](../../../tests/qa/e2e_statuses.cjs) | 17 | 직접 src 목록 없음 |
| [tests/qa/e2e_tournaments.cjs](../../../tests/qa/e2e_tournaments.cjs) | 11 | 직접 src 목록 없음 |
| [tests/qa/e2e_v2_combat_connection.cjs](../../../tests/qa/e2e_v2_combat_connection.cjs) | 9 | 직접 src 목록 없음 |
| [tests/qa/editorial_extract.py](../../../tests/qa/editorial_extract.py) | 20 | 직접 src 목록 없음 |
| [tests/qa/life_titles_report.py](../../../tests/qa/life_titles_report.py) | 36 | 직접 src 목록 없음 |
| [tests/qa/measure_reach.cjs](../../../tests/qa/measure_reach.cjs) | 39 | 직접 src 목록 없음 |
| [tests/qa/origins_qa_report.py](../../../tests/qa/origins_qa_report.py) | 182 | 직접 src 목록 없음 |
| [tests/qa/origins_review_digest.py](../../../tests/qa/origins_review_digest.py) | 16 | 직접 src 목록 없음 |
| [tests/qa/overhaul_drive.cjs](../../../tests/qa/overhaul_drive.cjs) | 106 | 직접 src 목록 없음 |
| [tests/qa/play_origins_qa.cjs](../../../tests/qa/play_origins_qa.cjs) | 3 | 직접 src 목록 없음 |
| [tests/qa/play_tang_qa.cjs](../../../tests/qa/play_tang_qa.cjs) | 3 | 직접 src 목록 없음 |
| [tests/qa/preview_cast_visuals.cjs](../../../tests/qa/preview_cast_visuals.cjs) | 16 | 직접 src 목록 없음 |
| [tests/qa/qa_auto_lives.cjs](../../../tests/qa/qa_auto_lives.cjs) | 48 | 직접 src 목록 없음 |
| [tests/qa/qa_blind_audit.cjs](../../../tests/qa/qa_blind_audit.cjs) | 27 | 직접 src 목록 없음 |
| [tests/qa/qa_life_faces.js](../../../tests/qa/qa_life_faces.js) | 20 | 직접 src 목록 없음 |
| [tests/qa/qa_life_sheet.py](../../../tests/qa/qa_life_sheet.py) | 17 | 직접 src 목록 없음 |
| [tests/qa/qa_play.cjs](../../../tests/qa/qa_play.cjs) | 41 | 직접 src 목록 없음 |
| [tests/qa/qa_play_server.cjs](../../../tests/qa/qa_play_server.cjs) | 118 | 직접 src 목록 없음 |
| [tests/qa/qa_realms.cjs](../../../tests/qa/qa_realms.cjs) | 8 | 직접 src 목록 없음 |
| [tests/qa/qa_scene.cjs](../../../tests/qa/qa_scene.cjs) | 107 | 직접 src 목록 없음 |
| [tests/qa/qa_tally.cjs](../../../tests/qa/qa_tally.cjs) | 38 | 직접 src 목록 없음 |
| [tests/qa/qa_tang_lives.cjs](../../../tests/qa/qa_tang_lives.cjs) | 7 | 직접 src 목록 없음 |
| [tests/qa/qa_tiers.cjs](../../../tests/qa/qa_tiers.cjs) | 48 | 직접 src 목록 없음 |
| [tests/qa/read_calling.cjs](../../../tests/qa/read_calling.cjs) | 19 | 직접 src 목록 없음 |
| [tests/qa/read_life.cjs](../../../tests/qa/read_life.cjs) | 27 | 직접 src 목록 없음 |
| [tests/qa/replay_tang_before_cut.cjs](../../../tests/qa/replay_tang_before_cut.cjs) | 2 | 직접 src 목록 없음 |
| [tests/qa/retry_status_qa.py](../../../tests/qa/retry_status_qa.py) | 18 | 직접 src 목록 없음 |
| [tests/qa/rp_review.js](../../../tests/qa/rp_review.js) | 96 | 직접 src 목록 없음 |
| [tests/qa/run_life_titles_qa.py](../../../tests/qa/run_life_titles_qa.py) | 20 | 직접 src 목록 없음 |
| [tests/qa/run_origins_story.cjs](../../../tests/qa/run_origins_story.cjs) | 3 | 직접 src 목록 없음 |
| [tests/qa/run_qa_report_checks.py](../../../tests/qa/run_qa_report_checks.py) | 29 | 직접 src 목록 없음 |
| [tests/qa/run_status_qa.py](../../../tests/qa/run_status_qa.py) | 20 | 직접 src 목록 없음 |
| [tests/qa/run_tang_checks.py](../../../tests/qa/run_tang_checks.py) | 12 | 직접 src 목록 없음 |
| [tests/qa/run_tournament_qa.py](../../../tests/qa/run_tournament_qa.py) | 15 | 직접 src 목록 없음 |
| [tests/qa/serve_revision.py](../../../tests/qa/serve_revision.py) | 17 | 직접 src 목록 없음 |
| [tests/qa/shot_continuity_report.cjs](../../../tests/qa/shot_continuity_report.cjs) | 2 | 직접 src 목록 없음 |
| [tests/qa/shot_life.cjs](../../../tests/qa/shot_life.cjs) | 22 | 직접 src 목록 없음 |
| [tests/qa/shot_life_titles_report.cjs](../../../tests/qa/shot_life_titles_report.cjs) | 3 | 직접 src 목록 없음 |
| [tests/qa/shot_origins_report.cjs](../../../tests/qa/shot_origins_report.cjs) | 2 | 직접 src 목록 없음 |
| [tests/qa/shot_status_report.cjs](../../../tests/qa/shot_status_report.cjs) | 3 | 직접 src 목록 없음 |
| [tests/qa/shot_tang_cuts.cjs](../../../tests/qa/shot_tang_cuts.cjs) | 2 | 직접 src 목록 없음 |
| [tests/qa/shot_tang_pair.cjs](../../../tests/qa/shot_tang_pair.cjs) | 2 | 직접 src 목록 없음 |
| [tests/qa/shot_tournament_report.cjs](../../../tests/qa/shot_tournament_report.cjs) | 3 | 직접 src 목록 없음 |
| [tests/qa/show_base.cjs](../../../tests/qa/show_base.cjs) | 41 | 직접 src 목록 없음 |
| [tests/qa/show_draw.cjs](../../../tests/qa/show_draw.cjs) | 12 | 직접 src 목록 없음 |
| [tests/qa/status_report.py](../../../tests/qa/status_report.py) | 56 | 직접 src 목록 없음 |
| [tests/qa/tournament_report.py](../../../tests/qa/tournament_report.py) | 38 | 직접 src 목록 없음 |
| [tests/qa/v2_lifelog.js](../../../tests/qa/v2_lifelog.js) | 34 | 직접 src 목록 없음 |

## 정적 참조에서 찾은 누락 경로

아래는 인용 문자열의 경로 검사 결과다. 과거 시안·실행 환경·확장자 추론을 개별 확인하기 전에는 런타임 결함으로 단정하지 않는다.

- `scripts/lib/base_scripts.html` → `scripts/lib/src/combat/engine/conditions.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/factions.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/characters/seat_realms.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/places.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/regions.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/characters/names.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/anchors.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traits.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traitline.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traits_k50.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traits_life.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traits_compat.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traits_more.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traits_lead.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/arts.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/arts_basic.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/arts_named.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/arts_heir.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/sglines.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/signature.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/careers.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/origins.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/characters/birthbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/origins_more.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/sagabook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/sagabook2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traits_story.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/talentbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/heirbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/items.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/eventbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/lifebook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/alleybook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/homebook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/spiritbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/dutybook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/murimbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/murimbook2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/factionbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/murimbook3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/murimbook4.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/murimbook5.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/murimbook6.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/sectbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/orgbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_clan.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_offer.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_bond.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_kin.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_love.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_heart.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_gate.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_vow.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_road.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_circle.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_scout.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_world.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_world2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_wall.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_threat.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_grudge.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_income.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_repay.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_trial.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_life.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_org.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/orgbook2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/forcebook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/warbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/tradebook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/trade_med.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/trade_market.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/trade_stage.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/trade_spirit.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/trade_hand.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/trade_office.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/hazebook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/factpatch.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/factpatch2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/factpatch3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/factpatch4a.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/factpatch4b.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/factpatch4c.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/factpatch4d.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/sectoutcomes.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/genrebook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/scopebook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/localbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b1.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b4.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b5.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b6.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b7.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b8.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b9.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b10.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b11.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/outcomes_b12.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/clichebook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/characters/looksbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/characters/looksbook2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/characters/looksbook3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/bearingbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/sapabook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/sapabook_dark.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/bangbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/situations.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/agebook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traitbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/depthbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/flowbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenekinds.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/tplclass.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/standbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/crossbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/dialogue/tonebook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/latent.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/chainbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/chainbook2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/jh_war.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/jh_duty.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/jh_road.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/jh_bandit.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/chainbook3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/chainbook4.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b1.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b4.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b5.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b6.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b7.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b8.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b9.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b10.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b11.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/foresight_b12.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/events.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/starts.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/characters/canon.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/characters/named.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/assets/fac_art.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/assets/portrait_meta.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/assets/face_graph.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/core/random.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/world.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/worldstory.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/world/worldgen.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/life.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/persona.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/world/worldlife.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/world/worldevents.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/wev_core.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/wev_arc.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/wev_tie.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/wev_bond.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/wev_house.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/wev_site.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/act.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/evledger.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/child.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/child2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/child3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/child4.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/child5.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/road.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/sect.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/sect2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/sect3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/sect4.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/sect5.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/sect6.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/sect7.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/sect8.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/sapa.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/self.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/self2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/self3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/self4.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/self5.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/self6.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/self7.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/bonds.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/act_deep.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/dialogue/act_tone.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/dialogue/act_tone2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/dialogue/act_tone3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradea.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradea2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradea3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradea4.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradea5.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradea6.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradea7.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradea8.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradea9.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradea10.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_merchant.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_cook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_thief.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_doctor.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_herb.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_poison.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_mudang.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_fangshi.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_geomancer.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_sorc.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_artist.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_troupe.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/evl/tradeb_cult.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/train.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/talk.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/flow.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/talent.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/combat/killstar.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/traitfx.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/reader.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/foresee.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/scene.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/artfx.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/fortune.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/edge.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/chain.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/stakes.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/fit.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/organizations/sectyear.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/depth.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/arms.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/forms.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/qi.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/artgate.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/body.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/combat/gauge.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/combat/power.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/marks.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/heart.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/ties.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/organizations/society.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/bondev.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/organizations/sect.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/orgforms.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/organizations/orgs.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/romance.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/looks.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/marry.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/circle.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/scout.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/rapport.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/organizations/board.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/kindacts.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/world/endv3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/world/epithet.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/organizations/bearing.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/organizations/sapa.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/heirart.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/organizations/council.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/offers.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/grudge.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/peril.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/brink.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/director.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/organizations/estate.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/organizations/bound.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/organizations/forcerun.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/combat/war.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/combat/warlife.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/madness.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/cult.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/voice2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traits_tune.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traits_bout.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traits_grade.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/cultivation/traits_audit.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/grade.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/dialogue/linebook1.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/dialogue/linebook2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/dialogue/linebook3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/dialogue/linebook4.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/dialogue/linebook5.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/dialogue/linebook6.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook8.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook6.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook7.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook10.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook11.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook4.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook2x.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook1.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook3x.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook5.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook6x.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook8x.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook7x.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook10x.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook9.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook_lk1.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook_lk2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebook_lk3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebad1.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebad2.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/scenes/scenebad3.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/speech.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/stance.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/plight.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/bentbook.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/events/bentevents.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/bent.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/growk.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/dialogue/handtags.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/planpath.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/standoff.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/motive.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/choice.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/combat/engine/bout.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/continuity.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/events/editorial.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/homekid.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/kidpocket_sect.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/kidpocket_clan.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/kidpocket_town.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/kidpocket_more.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/world/v3core.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/relationships/relationships.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/cultivation/foundation.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/world/epithet-provenance.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/combat/tournaments.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/engine/combat/statuses.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/origins/kidfit.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/ui/account.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/ui/core.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/data/world/mapgeo.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/ui/worldmap.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/ui/statuses.js` (script-src)
- `scripts/lib/base_scripts.html` → `scripts/lib/src/ui/cutscenes.js` (script-src)
- `tests/checks/check_jobs.cjs` → `tests/checks/scripts/lib/slots.js` (literal-require)
