# 코드·데이터·도구 지도

자동 생성. 입력은 Git 추적 파일이며 생성 KB와 공급자별 스킬 진입점은 제외한다. 정적 로드·참조를 기록하며 완전한 호출 그래프가 아니다.

런타임 지문: `055cc1481f241b9e679cd5df4906410a7a71ab08a9c59839b5158463c2d46ab0`

## 도메인별 핵심 경로

### 공용 기반·난수

| 종류 | 경로 |
| --- | --- |
| sources | [engine/core/random.js](../../../engine/core/random.js) |
| documents | [docs/kb/architecture.md](../../../docs/kb/architecture.md) |
| documents | [docs/rules/repository.md](../../../docs/rules/repository.md) |
| tools | [tools/checks/check_random.cjs](../../../tools/checks/check_random.cjs) |

### 생애와 일정

| 종류 | 경로 |
| --- | --- |
| sources | [engine/life.js](../../../engine/life.js) |
| sources | [engine/events/depth.js](../../../engine/events/depth.js) |
| sources | [engine/events/flow.js](../../../engine/events/flow.js) |
| sources | [v2/engine/world/journey.js](../../../v2/engine/world/journey.js) |
| sources | [v2/engine/world/site.js](../../../v2/engine/world/site.js) |
| documents | [docs/phases/p10-engine.md](../../../docs/phases/p10-engine.md) |
| documents | [docs/phases/p17-depth2.md](../../../docs/phases/p17-depth2.md) |
| documents | [docs/phases/p18-flow.md](../../../docs/phases/p18-flow.md) |
| documents | [docs/design/world/journey.md](../../../docs/design/world/journey.md) |
| documents | [docs/design/world/land.md](../../../docs/design/world/land.md) |
| tools | [tools/checks/check_event_expansion.cjs](../../../tools/checks/check_event_expansion.cjs) |
| tools | [tools/simulations/v2_story.js](../../../tools/simulations/v2_story.js) |

### 세계와 V2 연표

| 종류 | 경로 |
| --- | --- |
| sources | [engine/world.js](../../../engine/world.js) |
| sources | [v2/engine/v2.js](../../../v2/engine/v2.js) |
| sources | [v2/data/world.js](../../../v2/data/world.js) |
| sources | [v2/data/people.js](../../../v2/data/people.js) |
| sources | [v2/data/leads.js](../../../v2/data/leads.js) |
| sources | [v2/data/peers.js](../../../v2/data/peers.js) |
| sources | [v2/data/relations.js](../../../v2/data/relations.js) |
| documents | [docs/rules/world.md](../../../docs/rules/world.md) |
| documents | [docs/rules/people.md](../../../docs/rules/people.md) |
| documents | [docs/rules/news.md](../../../docs/rules/news.md) |
| documents | [docs/rules/force.md](../../../docs/rules/force.md) |
| documents | [docs/rules/town.md](../../../docs/rules/town.md) |
| documents | [docs/rules/sect.md](../../../docs/rules/sect.md) |
| documents | [docs/design/world/README.md](../../../docs/design/world/README.md) |
| documents | [docs/design/world/v2-world-150.md](../../../docs/design/world/v2-world-150.md) |
| documents | [docs/design/world/era-1504-1533.md](../../../docs/design/world/era-1504-1533.md) |
| documents | [docs/design/world/war-minds.md](../../../docs/design/world/war-minds.md) |
| documents | [docs/design/world/minds-and-sects.md](../../../docs/design/world/minds-and-sects.md) |
| documents | [docs/design/world/murim-fall.md](../../../docs/design/world/murim-fall.md) |
| documents | [docs/design/world/v2-forces.md](../../../docs/design/world/v2-forces.md) |
| documents | [docs/design/world/v2-cast-150.md](../../../docs/design/world/v2-cast-150.md) |
| documents | [docs/design/world/v2-lives.md](../../../docs/design/world/v2-lives.md) |
| documents | [docs/design/world/v2-scale.md](../../../docs/design/world/v2-scale.md) |
| documents | [docs/design/world/v2-sect-units.md](../../../docs/design/world/v2-sect-units.md) |
| documents | [docs/design/world/v2-clans.md](../../../docs/design/world/v2-clans.md) |
| documents | [docs/design/world/v2-mid-sects.md](../../../docs/design/world/v2-mid-sects.md) |
| documents | [docs/design/world/v2-sapa.md](../../../docs/design/world/v2-sapa.md) |
| documents | [docs/design/world/v2-regions.md](../../../docs/design/world/v2-regions.md) |
| tools | [tools/checks/v2_gate.js](../../../tools/checks/v2_gate.js) |
| tools | [tools/metrics/v2_mainstream.js](../../../tools/metrics/v2_mainstream.js) |
| tools | [tools/metrics/show_v2_adjacent.js](../../../tools/metrics/show_v2_adjacent.js) |

### 사건·관찰·후속

| 종류 | 경로 |
| --- | --- |
| sources | [engine/events/foresee.js](../../../engine/events/foresee.js) |
| sources | [engine/events/scene.js](../../../engine/events/scene.js) |
| sources | [engine/events/chain.js](../../../engine/events/chain.js) |
| sources | [engine/events/stakes.js](../../../engine/events/stakes.js) |
| sources | [v2/engine/activities/arcs.js](../../../v2/engine/activities/arcs.js) |
| sources | [v2/engine/activities/evtax.js](../../../v2/engine/activities/evtax.js) |
| sources | [v2/data/arcs.js](../../../v2/data/arcs.js) |
| sources | [v2/data/camps.js](../../../v2/data/camps.js) |
| sources | [v2/data/evtax.js](../../../v2/data/evtax.js) |
| sources | [data/eventbook.js](../../../data/eventbook.js) |
| sources | [data/factpatch.js](../../../data/factpatch.js) |
| sources | [data/factpatch4a.js](../../../data/factpatch4a.js) |
| sources | [data/factpatch4b.js](../../../data/factpatch4b.js) |
| sources | [data/factpatch4c.js](../../../data/factpatch4c.js) |
| sources | [data/factpatch4d.js](../../../data/factpatch4d.js) |
| sources | [data/v2book_a.js](../../../data/v2book_a.js) |
| sources | [data/v2book_b.js](../../../data/v2book_b.js) |
| documents | [docs/v2-event-types.md](../../../docs/v2-event-types.md) |
| documents | [docs/phases/p7-events.md](../../../docs/phases/p7-events.md) |
| documents | [docs/phases/p23-foresight.md](../../../docs/phases/p23-foresight.md) |
| documents | [docs/rules/서사-작법.md](../../../docs/rules/%EC%84%9C%EC%82%AC-%EC%9E%91%EB%B2%95.md) |
| documents | [docs/research/무협-클리셰-사전.md](../../../docs/research/%EB%AC%B4%ED%98%91-%ED%81%B4%EB%A6%AC%EC%85%B0-%EC%82%AC%EC%A0%84.md) |
| tools | [tools/checks/check_event_expansion.cjs](../../../tools/checks/check_event_expansion.cjs) |
| tools | [tools/audits/audit_events_static.js](../../../tools/audits/audit_events_static.js) |
| tools | [tools/checks/check_event_branches.js](../../../tools/checks/check_event_branches.js) |

### 성장·무공·내공

| 종류 | 경로 |
| --- | --- |
| sources | [engine/cultivation/talent.js](../../../engine/cultivation/talent.js) |
| sources | [engine/cultivation/arms.js](../../../engine/cultivation/arms.js) |
| sources | [engine/cultivation/artfx.js](../../../engine/cultivation/artfx.js) |
| sources | [engine/cultivation/artgate.js](../../../engine/cultivation/artgate.js) |
| sources | [engine/cultivation/forms.js](../../../engine/cultivation/forms.js) |
| sources | [engine/cultivation/foundation.js](../../../engine/cultivation/foundation.js) |
| sources | [engine/cultivation/qi.js](../../../engine/cultivation/qi.js) |
| sources | [engine/cultivation/body.js](../../../engine/cultivation/body.js) |
| sources | [data/arts.js](../../../data/arts.js) |
| sources | [data/arts_basic.js](../../../data/arts_basic.js) |
| sources | [data/arts_named.js](../../../data/arts_named.js) |
| sources | [data/arts_heir.js](../../../data/arts_heir.js) |
| documents | [docs/design/systems/v2-realms.md](../../../docs/design/systems/v2-realms.md) |
| documents | [docs/design/systems/realm-baseline.md](../../../docs/design/systems/realm-baseline.md) |
| documents | [docs/phases/p2-traits-realms.md](../../../docs/phases/p2-traits-realms.md) |
| documents | [docs/phases/p3-arts.md](../../../docs/phases/p3-arts.md) |
| documents | [docs/design/systems/v2-arts.md](../../../docs/design/systems/v2-arts.md) |
| documents | [docs/design/systems/v2-arms.md](../../../docs/design/systems/v2-arms.md) |
| documents | [docs/design/systems/v2-elixirs-beasts.md](../../../docs/design/systems/v2-elixirs-beasts.md) |
| tools | [tools/checks/check_initial_realms.js](../../../tools/checks/check_initial_realms.js) |
| tools | [tools/checks/check_realm_progression.js](../../../tools/checks/check_realm_progression.js) |
| tools | [tools/audits/audit_arts.js](../../../tools/audits/audit_arts.js) |

### 특성과 광증

| 종류 | 경로 |
| --- | --- |
| sources | [engine/cultivation/traitfx.js](../../../engine/cultivation/traitfx.js) |
| sources | [engine/cultivation/marks.js](../../../engine/cultivation/marks.js) |
| sources | [engine/cultivation/heart.js](../../../engine/cultivation/heart.js) |
| sources | [engine/cultivation/madness.js](../../../engine/cultivation/madness.js) |
| sources | [engine/cultivation/cult.js](../../../engine/cultivation/cult.js) |
| sources | [data/traits.js](../../../data/traits.js) |
| sources | [engine/cultivation/grade.js](../../../engine/cultivation/grade.js) |
| sources | [engine/cultivation/traittag.js](../../../engine/cultivation/traittag.js) |
| sources | [data/traits_grade.js](../../../data/traits_grade.js) |
| documents | [docs/phases/p27-traits.md](../../../docs/phases/p27-traits.md) |
| documents | [docs/phases/p29-madness.md](../../../docs/phases/p29-madness.md) |
| tools | [tools/checks/check_trait_keys.js](../../../tools/checks/check_trait_keys.js) |
| tools | [tools/metrics/measure_trait_impact.js](../../../tools/metrics/measure_trait_impact.js) |
| tools | [tools/checks/check_madness.js](../../../tools/checks/check_madness.js) |

### 관계·가족·대화

| 종류 | 경로 |
| --- | --- |
| sources | [engine/relationships/relationships.js](../../../engine/relationships/relationships.js) |
| sources | [engine/relationships/continuity.js](../../../engine/relationships/continuity.js) |
| sources | [engine/events/editorial.js](../../../engine/events/editorial.js) |
| sources | [engine/relationships/rapport.js](../../../engine/relationships/rapport.js) |
| sources | [engine/relationships/romance.js](../../../engine/relationships/romance.js) |
| sources | [engine/relationships/marry.js](../../../engine/relationships/marry.js) |
| sources | [engine/relationships/speech.js](../../../engine/relationships/speech.js) |
| sources | [engine/relationships/talk.js](../../../engine/relationships/talk.js) |
| sources | [engine/relationships/bondev.js](../../../engine/relationships/bondev.js) |
| sources | [engine/relationships/circle.js](../../../engine/relationships/circle.js) |
| sources | [engine/relationships/ties.js](../../../engine/relationships/ties.js) |
| sources | [ui/relationships.js](../../../ui/relationships.js) |
| documents | [docs/qa/reviews/player-life-review.md](../../../docs/qa/reviews/player-life-review.md) |
| documents | [docs/phases/p26-bonds.md](../../../docs/phases/p26-bonds.md) |
| documents | [docs/phases/p32-rapport.md](../../../docs/phases/p32-rapport.md) |
| tools | [tools/checks/check_continuity.cjs](../../../tools/checks/check_continuity.cjs) |
| tools | [tools/checks/check_editorial.cjs](../../../tools/checks/check_editorial.cjs) |
| tools | [tools/checks/check_bonds_view.js](../../../tools/checks/check_bonds_view.js) |
| tools | [tools/checks/check_house.js](../../../tools/checks/check_house.js) |

### 문파·조직·생업

| 종류 | 경로 |
| --- | --- |
| sources | [engine/organizations/orgs.js](../../../engine/organizations/orgs.js) |
| sources | [engine/organizations/sect.js](../../../engine/organizations/sect.js) |
| sources | [engine/organizations/council.js](../../../engine/organizations/council.js) |
| sources | [engine/organizations/estate.js](../../../engine/organizations/estate.js) |
| sources | [engine/organizations/bound.js](../../../engine/organizations/bound.js) |
| sources | [engine/organizations/forcerun.js](../../../engine/organizations/forcerun.js) |
| sources | [data/orgforms.js](../../../data/orgforms.js) |
| sources | [data/careers.js](../../../data/careers.js) |
| documents | [docs/phases/p26-orgs.md](../../../docs/phases/p26-orgs.md) |
| documents | [docs/phases/p5-careers.md](../../../docs/phases/p5-careers.md) |
| documents | [docs/design/story/trade-events.md](../../../docs/design/story/trade-events.md) |
| documents | [docs/design/world/v2-scale.md](../../../docs/design/world/v2-scale.md) |
| documents | [docs/design/world/v2-sect-units.md](../../../docs/design/world/v2-sect-units.md) |
| tools | [tools/checks/check_force_pledge.cjs](../../../tools/checks/check_force_pledge.cjs) |
| tools | [tools/checks/check_family_economy.js](../../../tools/checks/check_family_economy.js) |
| tools | [tools/audits/audit_member.js](../../../tools/audits/audit_member.js) |

### 전투·전쟁·상태

| 종류 | 경로 |
| --- | --- |
| sources | [engine/combat/power.js](../../../engine/combat/power.js) |
| sources | [engine/combat/gauge.js](../../../engine/combat/gauge.js) |
| sources | [engine/combat/war.js](../../../engine/combat/war.js) |
| sources | [engine/combat/warlife.js](../../../engine/combat/warlife.js) |
| sources | [engine/combat/statuses.js](../../../engine/combat/statuses.js) |
| sources | [v2/combat/engine/bout.js](../../../v2/combat/engine/bout.js) |
| sources | [v2/combat/engine/conditions.js](../../../v2/combat/engine/conditions.js) |
| sources | [ui/statuses.js](../../../ui/statuses.js) |
| documents | [docs/design/systems/status-system.md](../../../docs/design/systems/status-system.md) |
| documents | [docs/phases/p30-war.md](../../../docs/phases/p30-war.md) |
| documents | [docs/design/combat/combat-v4-brief.md](../../../docs/design/combat/combat-v4-brief.md) |
| tools | [tools/qa/shot_combat_routes.cjs](../../../tools/qa/shot_combat_routes.cjs) |
| tools | [tools/checks/check_bout_status.cjs](../../../tools/checks/check_bout_status.cjs) |
| tools | [tools/checks/check_statuses.cjs](../../../tools/checks/check_statuses.cjs) |
| tools | [tools/checks/check_war.js](../../../tools/checks/check_war.js) |

### 대회·명성·별호

| 종류 | 경로 |
| --- | --- |
| sources | [engine/combat/tournaments.js](../../../engine/combat/tournaments.js) |
| sources | [engine/world/epithet.js](../../../engine/world/epithet.js) |
| sources | [engine/world/epithet-provenance.js](../../../engine/world/epithet-provenance.js) |
| documents | [docs/design/systems/tournaments.md](../../../docs/design/systems/tournaments.md) |
| documents | [docs/design/systems/life-titles-system.md](../../../docs/design/systems/life-titles-system.md) |
| tools | [tools/checks/check_tournaments.cjs](../../../tools/checks/check_tournaments.cjs) |
| tools | [tools/checks/check_life_titles.cjs](../../../tools/checks/check_life_titles.cjs) |

### 화면과 초상

| 종류 | 경로 |
| --- | --- |
| sources | [index.html](../../../index.html) |
| sources | [v2/index.html](../../../v2/index.html) |
| sources | [ui/core.js](../../../ui/core.js) |
| sources | [ui/cutscenes.js](../../../ui/cutscenes.js) |
| sources | [v2/ui-pre.js](../../../v2/ui-pre.js) |
| sources | [v2/ui.js](../../../v2/ui.js) |
| sources | [v2/cast-visuals.js](../../../v2/cast-visuals.js) |
| sources | [v2/data/cast-portraits.js](../../../v2/data/cast-portraits.js) |
| sources | [art/fac_art.js](../../../art/fac_art.js) |
| sources | [art/portrait_meta.js](../../../art/portrait_meta.js) |
| sources | [ui/wayui.js](../../../ui/wayui.js) |
| sources | [ui/bagui.js](../../../ui/bagui.js) |
| sources | [ui/resume.js](../../../ui/resume.js) |
| documents | [docs/phases/p11-cast.md](../../../docs/phases/p11-cast.md) |
| documents | [docs/assets/tang-visual-direction.md](../../../docs/assets/tang-visual-direction.md) |
| tools | [tools/checks/check_startup.js](../../../tools/checks/check_startup.js) |
| tools | [tools/checks/check_cast_visuals.cjs](../../../tools/checks/check_cast_visuals.cjs) |
| tools | [tools/assets/gen_art_index.js](../../../tools/assets/gen_art_index.js) |
| tools | [tools/assets/gen_portrait_meta.js](../../../tools/assets/gen_portrait_meta.js) |

### 지도 위에서 사는 화면(v4)

| 종류 | 경로 |
| --- | --- |
| sources | [v4/flow.js](../../../v4/flow.js) |
| sources | [v4/stage.js](../../../v4/stage.js) |
| sources | [v4/grid.js](../../../v4/grid.js) |
| sources | [v4/forms.js](../../../v4/forms.js) |
| sources | [v4/folk.js](../../../v4/folk.js) |
| sources | [v4/road.js](../../../v4/road.js) |
| sources | [v4/cast.js](../../../v4/cast.js) |
| sources | [ui/pieces.js](../../../ui/pieces.js) |
| documents | [docs/design/world/v4-map-walk.md](../../../docs/design/world/v4-map-walk.md) |
| documents | [docs/design/world/v4-forms.md](../../../docs/design/world/v4-forms.md) |
| tools | [tools/metrics/v4_forms.cjs](../../../tools/metrics/v4_forms.cjs) |

## 진입점별 실제 스크립트 순서

번호는 HTML에 적힌 순서다. 함수 실행 순서 전체를 뜻하지 않는다.

### index.html

base: `(없음)`

| 순서 | 파일 |
| --- | --- |

### v2/combat/index.html

base: `(없음)`

| 순서 | 파일 |
| --- | --- |

### v2/index.html

base: `../`

| 순서 | 파일 |
| --- | --- |
| 1 | [v2/combat/draft/wakefx.js](../../../v2/combat/draft/wakefx.js) |
| 2 | [v2/skillfx.js](../../../v2/skillfx.js) |
| 3 | /_vercel/insights/script.js |
| 4 | [v2/combat/engine/conditions.js](../../../v2/combat/engine/conditions.js) |
| 5 | [data/factions.js](../../../data/factions.js) |
| 6 | [data/seat_realms.js](../../../data/seat_realms.js) |
| 7 | [data/places.js](../../../data/places.js) |
| 8 | [data/regions.js](../../../data/regions.js) |
| 9 | [data/names.js](../../../data/names.js) |
| 10 | [data/anchors.js](../../../data/anchors.js) |
| 11 | [data/traits.js](../../../data/traits.js) |
| 12 | [data/traitline.js](../../../data/traitline.js) |
| 13 | [data/traits_k50.js](../../../data/traits_k50.js) |
| 14 | [data/traits_life.js](../../../data/traits_life.js) |
| 15 | [data/traits_compat.js](../../../data/traits_compat.js) |
| 16 | [data/traits_more.js](../../../data/traits_more.js) |
| 17 | [data/traits_lead.js](../../../data/traits_lead.js) |
| 18 | [data/arts.js](../../../data/arts.js) |
| 19 | [data/arts_basic.js](../../../data/arts_basic.js) |
| 20 | [data/arts_named.js](../../../data/arts_named.js) |
| 21 | [data/arts_heir.js](../../../data/arts_heir.js) |
| 22 | [data/sglines.js](../../../data/sglines.js) |
| 23 | [data/signature.js](../../../data/signature.js) |
| 24 | [data/careers.js](../../../data/careers.js) |
| 25 | [data/origins.js](../../../data/origins.js) |
| 26 | [data/birthbook.js](../../../data/birthbook.js) |
| 27 | [data/origins_more.js](../../../data/origins_more.js) |
| 28 | [data/sagabook.js](../../../data/sagabook.js) |
| 29 | [data/sagabook2.js](../../../data/sagabook2.js) |
| 30 | [data/traits_story.js](../../../data/traits_story.js) |
| 31 | [data/talentbook.js](../../../data/talentbook.js) |
| 32 | [data/heirbook.js](../../../data/heirbook.js) |
| 33 | [data/items.js](../../../data/items.js) |
| 34 | [data/eventbook.js](../../../data/eventbook.js) |
| 35 | [data/lifebook.js](../../../data/lifebook.js) |
| 36 | [data/alleybook.js](../../../data/alleybook.js) |
| 37 | [data/homebook.js](../../../data/homebook.js) |
| 38 | [data/spiritbook.js](../../../data/spiritbook.js) |
| 39 | [data/dutybook.js](../../../data/dutybook.js) |
| 40 | [data/murimbook.js](../../../data/murimbook.js) |
| 41 | [data/murimbook2.js](../../../data/murimbook2.js) |
| 42 | [data/factionbook.js](../../../data/factionbook.js) |
| 43 | [data/murimbook3.js](../../../data/murimbook3.js) |
| 44 | [data/murimbook4.js](../../../data/murimbook4.js) |
| 45 | [data/murimbook5.js](../../../data/murimbook5.js) |
| 46 | [data/murimbook6.js](../../../data/murimbook6.js) |
| 47 | [data/sectbook.js](../../../data/sectbook.js) |
| 48 | [data/orgbook.js](../../../data/orgbook.js) |
| 49 | [data/act_clan.js](../../../data/act_clan.js) |
| 50 | [data/act_offer.js](../../../data/act_offer.js) |
| 51 | [data/act_bond.js](../../../data/act_bond.js) |
| 52 | [data/act_kin.js](../../../data/act_kin.js) |
| 53 | [data/act_love.js](../../../data/act_love.js) |
| 54 | [data/act_heart.js](../../../data/act_heart.js) |
| 55 | [data/act_gate.js](../../../data/act_gate.js) |
| 56 | [data/act_come.js](../../../data/act_come.js) |
| 57 | [data/act_vow.js](../../../data/act_vow.js) |
| 58 | [data/act_road.js](../../../data/act_road.js) |
| 59 | [data/act_circle.js](../../../data/act_circle.js) |
| 60 | [data/act_scout.js](../../../data/act_scout.js) |
| 61 | [data/act_world.js](../../../data/act_world.js) |
| 62 | [data/act_world2.js](../../../data/act_world2.js) |
| 63 | [data/act_wall.js](../../../data/act_wall.js) |
| 64 | [data/act_threat.js](../../../data/act_threat.js) |
| 65 | [data/act_after.js](../../../data/act_after.js) |
| 66 | [data/act_lines.js](../../../data/act_lines.js) |
| 67 | [data/act_grudge.js](../../../data/act_grudge.js) |
| 68 | [data/act_income.js](../../../data/act_income.js) |
| 69 | [data/act_repay.js](../../../data/act_repay.js) |
| 70 | [data/act_trial.js](../../../data/act_trial.js) |
| 71 | [data/act_life.js](../../../data/act_life.js) |
| 72 | [data/act_org.js](../../../data/act_org.js) |
| 73 | [data/orgbook2.js](../../../data/orgbook2.js) |
| 74 | [data/forcebook.js](../../../data/forcebook.js) |
| 75 | [data/warbook.js](../../../data/warbook.js) |
| 76 | [data/tradebook.js](../../../data/tradebook.js) |
| 77 | [data/trade_med.js](../../../data/trade_med.js) |
| 78 | [data/trade_market.js](../../../data/trade_market.js) |
| 79 | [data/trade_stage.js](../../../data/trade_stage.js) |
| 80 | [data/trade_spirit.js](../../../data/trade_spirit.js) |
| 81 | [data/trade_hand.js](../../../data/trade_hand.js) |
| 82 | [data/trade_office.js](../../../data/trade_office.js) |
| 83 | [data/hazebook.js](../../../data/hazebook.js) |
| 84 | [data/factpatch.js](../../../data/factpatch.js) |
| 85 | [data/factpatch2.js](../../../data/factpatch2.js) |
| 86 | [data/factpatch3.js](../../../data/factpatch3.js) |
| 87 | [data/factpatch4a.js](../../../data/factpatch4a.js) |
| 88 | [data/factpatch4b.js](../../../data/factpatch4b.js) |
| 89 | [data/factpatch4c.js](../../../data/factpatch4c.js) |
| 90 | [data/factpatch4d.js](../../../data/factpatch4d.js) |
| 91 | [data/sectoutcomes.js](../../../data/sectoutcomes.js) |
| 92 | [data/genrebook.js](../../../data/genrebook.js) |
| 93 | [data/scopebook.js](../../../data/scopebook.js) |
| 94 | [data/localbook.js](../../../data/localbook.js) |
| 95 | [data/outcomes.js](../../../data/outcomes.js) |
| 96 | [data/outcomes_b1.js](../../../data/outcomes_b1.js) |
| 97 | [data/outcomes_b2.js](../../../data/outcomes_b2.js) |
| 98 | [data/outcomes_b3.js](../../../data/outcomes_b3.js) |
| 99 | [data/outcomes_b4.js](../../../data/outcomes_b4.js) |
| 100 | [data/outcomes_b5.js](../../../data/outcomes_b5.js) |
| 101 | [data/outcomes_b6.js](../../../data/outcomes_b6.js) |
| 102 | [data/outcomes_b7.js](../../../data/outcomes_b7.js) |
| 103 | [data/outcomes_b8.js](../../../data/outcomes_b8.js) |
| 104 | [data/outcomes_b9.js](../../../data/outcomes_b9.js) |
| 105 | [data/outcomes_b10.js](../../../data/outcomes_b10.js) |
| 106 | [data/outcomes_b11.js](../../../data/outcomes_b11.js) |
| 107 | [data/outcomes_b12.js](../../../data/outcomes_b12.js) |
| 108 | [data/clichebook.js](../../../data/clichebook.js) |
| 109 | [data/looksbook.js](../../../data/looksbook.js) |
| 110 | [data/looksbook2.js](../../../data/looksbook2.js) |
| 111 | [data/looksbook3.js](../../../data/looksbook3.js) |
| 112 | [data/bearingbook.js](../../../data/bearingbook.js) |
| 113 | [data/sapabook.js](../../../data/sapabook.js) |
| 114 | [data/sapabook_dark.js](../../../data/sapabook_dark.js) |
| 115 | [data/bangbook.js](../../../data/bangbook.js) |
| 116 | [data/situations.js](../../../data/situations.js) |
| 117 | [data/agebook.js](../../../data/agebook.js) |
| 118 | [data/traitbook.js](../../../data/traitbook.js) |
| 119 | [data/depthbook.js](../../../data/depthbook.js) |
| 120 | [data/flowbook.js](../../../data/flowbook.js) |
| 121 | [data/scenekinds.js](../../../data/scenekinds.js) |
| 122 | [data/tplclass.js](../../../data/tplclass.js) |
| 123 | [data/standbook.js](../../../data/standbook.js) |
| 124 | [data/crossbook.js](../../../data/crossbook.js) |
| 125 | [data/v2book_a.js](../../../data/v2book_a.js) |
| 126 | [data/v2book_b.js](../../../data/v2book_b.js) |
| 127 | [data/tonebook.js](../../../data/tonebook.js) |
| 128 | [data/latent.js](../../../data/latent.js) |
| 129 | [data/chainbook.js](../../../data/chainbook.js) |
| 130 | [data/chainbook2.js](../../../data/chainbook2.js) |
| 131 | [data/jh_war.js](../../../data/jh_war.js) |
| 132 | [data/jh_duty.js](../../../data/jh_duty.js) |
| 133 | [data/jh_road.js](../../../data/jh_road.js) |
| 134 | [data/jh_bandit.js](../../../data/jh_bandit.js) |
| 135 | [data/chainbook3.js](../../../data/chainbook3.js) |
| 136 | [data/chainbook4.js](../../../data/chainbook4.js) |
| 137 | [data/arcbook.js](../../../data/arcbook.js) |
| 138 | [data/arcbook2.js](../../../data/arcbook2.js) |
| 139 | [data/foresight_b1.js](../../../data/foresight_b1.js) |
| 140 | [data/foresight_b2.js](../../../data/foresight_b2.js) |
| 141 | [data/foresight_b3.js](../../../data/foresight_b3.js) |
| 142 | [data/foresight_b4.js](../../../data/foresight_b4.js) |
| 143 | [data/foresight_b5.js](../../../data/foresight_b5.js) |
| 144 | [data/foresight_b6.js](../../../data/foresight_b6.js) |
| 145 | [data/foresight_b7.js](../../../data/foresight_b7.js) |
| 146 | [data/foresight_b8.js](../../../data/foresight_b8.js) |
| 147 | [data/foresight_b9.js](../../../data/foresight_b9.js) |
| 148 | [data/foresight_b10.js](../../../data/foresight_b10.js) |
| 149 | [data/foresight_b11.js](../../../data/foresight_b11.js) |
| 150 | [data/foresight_b12.js](../../../data/foresight_b12.js) |
| 151 | [data/events.js](../../../data/events.js) |
| 152 | [data/starts.js](../../../data/starts.js) |
| 153 | [data/canon.js](../../../data/canon.js) |
| 154 | [data/named.js](../../../data/named.js) |
| 155 | [art/fac_art.js](../../../art/fac_art.js) |
| 156 | [art/portrait_meta.js](../../../art/portrait_meta.js) |
| 157 | [art/face_graph.js](../../../art/face_graph.js) |
| 158 | [engine/core/random.js](../../../engine/core/random.js) |
| 159 | [engine/world.js](../../../engine/world.js) |
| 160 | [data/worldstory.js](../../../data/worldstory.js) |
| 161 | [engine/world/worldgen.js](../../../engine/world/worldgen.js) |
| 162 | [engine/life.js](../../../engine/life.js) |
| 163 | [engine/relationships/persona.js](../../../engine/relationships/persona.js) |
| 164 | [engine/world/worldlife.js](../../../engine/world/worldlife.js) |
| 165 | [engine/world/worldevents.js](../../../engine/world/worldevents.js) |
| 166 | [engine/events/cause.js](../../../engine/events/cause.js) |
| 167 | [data/wev_core.js](../../../data/wev_core.js) |
| 168 | [data/wev_arc.js](../../../data/wev_arc.js) |
| 169 | [data/wev_tie.js](../../../data/wev_tie.js) |
| 170 | [data/wev_shut.js](../../../data/wev_shut.js) |
| 171 | [data/wev_past.js](../../../data/wev_past.js) |
| 172 | [data/wev_bond.js](../../../data/wev_bond.js) |
| 173 | [data/wev_house.js](../../../data/wev_house.js) |
| 174 | [data/wev_site.js](../../../data/wev_site.js) |
| 175 | [engine/events/act.js](../../../engine/events/act.js) |
| 176 | [engine/events/door.js](../../../engine/events/door.js) |
| 177 | [engine/events/means.js](../../../engine/events/means.js) |
| 178 | [data/more_bond.js](../../../data/more_bond.js) |
| 179 | [data/more_home.js](../../../data/more_home.js) |
| 180 | [data/more_road.js](../../../data/more_road.js) |
| 181 | [data/more_trade.js](../../../data/more_trade.js) |
| 182 | [data/more_teach.js](../../../data/more_teach.js) |
| 183 | [data/more_mentor.js](../../../data/more_mentor.js) |
| 184 | [data/more_more.js](../../../data/more_more.js) |
| 185 | [engine/events/evledger.js](../../../engine/events/evledger.js) |
| 186 | [data/evl/child.js](../../../data/evl/child.js) |
| 187 | [data/evl/child2.js](../../../data/evl/child2.js) |
| 188 | [data/evl/child3.js](../../../data/evl/child3.js) |
| 189 | [data/evl/child4.js](../../../data/evl/child4.js) |
| 190 | [data/evl/child5.js](../../../data/evl/child5.js) |
| 191 | [data/evl/child6.js](../../../data/evl/child6.js) |
| 192 | [data/evl/road.js](../../../data/evl/road.js) |
| 193 | [data/evl/sect.js](../../../data/evl/sect.js) |
| 194 | [data/evl/sect2.js](../../../data/evl/sect2.js) |
| 195 | [data/evl/sect3.js](../../../data/evl/sect3.js) |
| 196 | [data/evl/sect4.js](../../../data/evl/sect4.js) |
| 197 | [data/evl/sect5.js](../../../data/evl/sect5.js) |
| 198 | [data/evl/sect6.js](../../../data/evl/sect6.js) |
| 199 | [data/evl/sect7.js](../../../data/evl/sect7.js) |
| 200 | [data/evl/sect8.js](../../../data/evl/sect8.js) |
| 201 | [data/evl/sapa.js](../../../data/evl/sapa.js) |
| 202 | [data/evl/self.js](../../../data/evl/self.js) |
| 203 | [data/evl/self2.js](../../../data/evl/self2.js) |
| 204 | [data/evl/self3.js](../../../data/evl/self3.js) |
| 205 | [data/evl/self4.js](../../../data/evl/self4.js) |
| 206 | [data/evl/self5.js](../../../data/evl/self5.js) |
| 207 | [data/evl/self6.js](../../../data/evl/self6.js) |
| 208 | [data/evl/self7.js](../../../data/evl/self7.js) |
| 209 | [data/evl/bonds.js](../../../data/evl/bonds.js) |
| 210 | [data/act_deep.js](../../../data/act_deep.js) |
| 211 | [data/act_tone.js](../../../data/act_tone.js) |
| 212 | [data/act_tone2.js](../../../data/act_tone2.js) |
| 213 | [data/act_tone3.js](../../../data/act_tone3.js) |
| 214 | [data/act_heads.js](../../../data/act_heads.js) |
| 215 | [data/evl/tradea.js](../../../data/evl/tradea.js) |
| 216 | [data/evl/tradea2.js](../../../data/evl/tradea2.js) |
| 217 | [data/evl/tradea3.js](../../../data/evl/tradea3.js) |
| 218 | [data/evl/tradea4.js](../../../data/evl/tradea4.js) |
| 219 | [data/evl/tradea5.js](../../../data/evl/tradea5.js) |
| 220 | [data/evl/tradea6.js](../../../data/evl/tradea6.js) |
| 221 | [data/evl/tradea7.js](../../../data/evl/tradea7.js) |
| 222 | [data/evl/tradea8.js](../../../data/evl/tradea8.js) |
| 223 | [data/evl/tradea9.js](../../../data/evl/tradea9.js) |
| 224 | [data/evl/tradea10.js](../../../data/evl/tradea10.js) |
| 225 | [data/evl/tradeb.js](../../../data/evl/tradeb.js) |
| 226 | [data/evl/tradeb_merchant.js](../../../data/evl/tradeb_merchant.js) |
| 227 | [data/evl/tradeb_cook.js](../../../data/evl/tradeb_cook.js) |
| 228 | [data/evl/tradeb_thief.js](../../../data/evl/tradeb_thief.js) |
| 229 | [data/evl/tradeb_doctor.js](../../../data/evl/tradeb_doctor.js) |
| 230 | [data/evl/tradeb_herb.js](../../../data/evl/tradeb_herb.js) |
| 231 | [data/evl/tradeb_poison.js](../../../data/evl/tradeb_poison.js) |
| 232 | [data/evl/tradeb_mudang.js](../../../data/evl/tradeb_mudang.js) |
| 233 | [data/evl/tradeb_fangshi.js](../../../data/evl/tradeb_fangshi.js) |
| 234 | [data/evl/tradeb_geomancer.js](../../../data/evl/tradeb_geomancer.js) |
| 235 | [data/evl/tradeb_sorc.js](../../../data/evl/tradeb_sorc.js) |
| 236 | [data/evl/tradeb_artist.js](../../../data/evl/tradeb_artist.js) |
| 237 | [data/evl/tradeb_troupe.js](../../../data/evl/tradeb_troupe.js) |
| 238 | [data/evl/tradeb_cult.js](../../../data/evl/tradeb_cult.js) |
| 239 | [engine/cultivation/train.js](../../../engine/cultivation/train.js) |
| 240 | [engine/relationships/talk.js](../../../engine/relationships/talk.js) |
| 241 | [engine/events/flow.js](../../../engine/events/flow.js) |
| 242 | [engine/cultivation/talent.js](../../../engine/cultivation/talent.js) |
| 243 | [engine/combat/killstar.js](../../../engine/combat/killstar.js) |
| 244 | [engine/cultivation/traitfx.js](../../../engine/cultivation/traitfx.js) |
| 245 | [engine/events/reader.js](../../../engine/events/reader.js) |
| 246 | [engine/events/foresee.js](../../../engine/events/foresee.js) |
| 247 | [engine/events/scene.js](../../../engine/events/scene.js) |
| 248 | [engine/cultivation/artworth.js](../../../engine/cultivation/artworth.js) |
| 249 | [engine/cultivation/invent.js](../../../engine/cultivation/invent.js) |
| 250 | [engine/cultivation/artfx.js](../../../engine/cultivation/artfx.js) |
| 251 | [engine/events/fortune.js](../../../engine/events/fortune.js) |
| 252 | [engine/events/edge.js](../../../engine/events/edge.js) |
| 253 | [engine/cultivation/qinature.js](../../../engine/cultivation/qinature.js) |
| 254 | [engine/events/chain.js](../../../engine/events/chain.js) |
| 255 | [engine/events/stakes.js](../../../engine/events/stakes.js) |
| 256 | [engine/events/fit.js](../../../engine/events/fit.js) |
| 257 | [engine/organizations/sectyear.js](../../../engine/organizations/sectyear.js) |
| 258 | [engine/events/depth.js](../../../engine/events/depth.js) |
| 259 | [engine/cultivation/arms.js](../../../engine/cultivation/arms.js) |
| 260 | [engine/cultivation/forms.js](../../../engine/cultivation/forms.js) |
| 261 | [engine/cultivation/qi.js](../../../engine/cultivation/qi.js) |
| 262 | [engine/cultivation/artgate.js](../../../engine/cultivation/artgate.js) |
| 263 | [engine/cultivation/body.js](../../../engine/cultivation/body.js) |
| 264 | [engine/cultivation/bodylog.js](../../../engine/cultivation/bodylog.js) |
| 265 | [engine/cultivation/bodylore.js](../../../engine/cultivation/bodylore.js) |
| 266 | [engine/combat/gauge.js](../../../engine/combat/gauge.js) |
| 267 | [engine/combat/power.js](../../../engine/combat/power.js) |
| 268 | [engine/cultivation/marks.js](../../../engine/cultivation/marks.js) |
| 269 | [engine/cultivation/heart.js](../../../engine/cultivation/heart.js) |
| 270 | [engine/relationships/ties.js](../../../engine/relationships/ties.js) |
| 271 | [engine/organizations/seatlife.js](../../../engine/organizations/seatlife.js) |
| 272 | [engine/world/newsline.js](../../../engine/world/newsline.js) |
| 273 | [data/seatbook.js](../../../data/seatbook.js) |
| 274 | [engine/organizations/society.js](../../../engine/organizations/society.js) |
| 275 | [engine/relationships/bondev.js](../../../engine/relationships/bondev.js) |
| 276 | [engine/organizations/sect.js](../../../engine/organizations/sect.js) |
| 277 | [data/orgforms.js](../../../data/orgforms.js) |
| 278 | [engine/organizations/orgs.js](../../../engine/organizations/orgs.js) |
| 279 | [engine/relationships/romance.js](../../../engine/relationships/romance.js) |
| 280 | [engine/relationships/looks.js](../../../engine/relationships/looks.js) |
| 281 | [engine/relationships/marry.js](../../../engine/relationships/marry.js) |
| 282 | [engine/relationships/circle.js](../../../engine/relationships/circle.js) |
| 283 | [engine/events/scout.js](../../../engine/events/scout.js) |
| 284 | [engine/relationships/rapport.js](../../../engine/relationships/rapport.js) |
| 285 | [engine/organizations/board.js](../../../engine/organizations/board.js) |
| 286 | [engine/events/kindacts.js](../../../engine/events/kindacts.js) |
| 287 | [engine/world/endv3.js](../../../engine/world/endv3.js) |
| 288 | [engine/world/endarcs.js](../../../engine/world/endarcs.js) |
| 289 | [engine/world/epithet.js](../../../engine/world/epithet.js) |
| 290 | [engine/organizations/bearing.js](../../../engine/organizations/bearing.js) |
| 291 | [engine/organizations/sapa.js](../../../engine/organizations/sapa.js) |
| 292 | [engine/cultivation/heirart.js](../../../engine/cultivation/heirart.js) |
| 293 | [engine/organizations/council.js](../../../engine/organizations/council.js) |
| 294 | [engine/events/offers.js](../../../engine/events/offers.js) |
| 295 | [engine/relationships/grudge.js](../../../engine/relationships/grudge.js) |
| 296 | [engine/events/peril.js](../../../engine/events/peril.js) |
| 297 | [engine/events/brink.js](../../../engine/events/brink.js) |
| 298 | [engine/events/director.js](../../../engine/events/director.js) |
| 299 | [engine/events/forks.js](../../../engine/events/forks.js) |
| 300 | [engine/organizations/estate.js](../../../engine/organizations/estate.js) |
| 301 | [engine/organizations/bound.js](../../../engine/organizations/bound.js) |
| 302 | [engine/organizations/forcerun.js](../../../engine/organizations/forcerun.js) |
| 303 | [engine/combat/war.js](../../../engine/combat/war.js) |
| 304 | [engine/combat/warlife.js](../../../engine/combat/warlife.js) |
| 305 | [engine/cultivation/madness.js](../../../engine/cultivation/madness.js) |
| 306 | [engine/cultivation/cult.js](../../../engine/cultivation/cult.js) |
| 307 | [engine/relationships/voice2.js](../../../engine/relationships/voice2.js) |
| 308 | [data/traits_tune.js](../../../data/traits_tune.js) |
| 309 | [data/traits_bout.js](../../../data/traits_bout.js) |
| 310 | [data/traits_scar.js](../../../data/traits_scar.js) |
| 311 | [data/traits_grade.js](../../../data/traits_grade.js) |
| 312 | [data/traits_audit.js](../../../data/traits_audit.js) |
| 313 | [engine/cultivation/grade.js](../../../engine/cultivation/grade.js) |
| 314 | [engine/cultivation/traittag.js](../../../engine/cultivation/traittag.js) |
| 315 | [data/linebook1.js](../../../data/linebook1.js) |
| 316 | [data/linebook2.js](../../../data/linebook2.js) |
| 317 | [data/linebook3.js](../../../data/linebook3.js) |
| 318 | [data/linebook4.js](../../../data/linebook4.js) |
| 319 | [data/linebook5.js](../../../data/linebook5.js) |
| 320 | [data/linebook6.js](../../../data/linebook6.js) |
| 321 | [data/scenebook2.js](../../../data/scenebook2.js) |
| 322 | [data/scenebook8.js](../../../data/scenebook8.js) |
| 323 | [data/scenebook6.js](../../../data/scenebook6.js) |
| 324 | [data/scenebook3.js](../../../data/scenebook3.js) |
| 325 | [data/scenebook7.js](../../../data/scenebook7.js) |
| 326 | [data/scenebook10.js](../../../data/scenebook10.js) |
| 327 | [data/scenebook11.js](../../../data/scenebook11.js) |
| 328 | [data/scenebook4.js](../../../data/scenebook4.js) |
| 329 | [data/scenebook2x.js](../../../data/scenebook2x.js) |
| 330 | [data/scenebook1.js](../../../data/scenebook1.js) |
| 331 | [data/scenebook3x.js](../../../data/scenebook3x.js) |
| 332 | [data/scenebook5.js](../../../data/scenebook5.js) |
| 333 | [data/scenebook6x.js](../../../data/scenebook6x.js) |
| 334 | [data/scenebook8x.js](../../../data/scenebook8x.js) |
| 335 | [data/scenebook7x.js](../../../data/scenebook7x.js) |
| 336 | [data/scenebook10x.js](../../../data/scenebook10x.js) |
| 337 | [data/scenebook9.js](../../../data/scenebook9.js) |
| 338 | [data/scenebook_lk1.js](../../../data/scenebook_lk1.js) |
| 339 | [data/scenebook_lk2.js](../../../data/scenebook_lk2.js) |
| 340 | [data/scenebook_lk3.js](../../../data/scenebook_lk3.js) |
| 341 | [data/scenebad1.js](../../../data/scenebad1.js) |
| 342 | [data/scenebad2.js](../../../data/scenebad2.js) |
| 343 | [data/scenebad3.js](../../../data/scenebad3.js) |
| 344 | [engine/relationships/speech.js](../../../engine/relationships/speech.js) |
| 345 | [engine/events/stance.js](../../../engine/events/stance.js) |
| 346 | [engine/events/plight.js](../../../engine/events/plight.js) |
| 347 | [data/bentbook.js](../../../data/bentbook.js) |
| 348 | [data/bentevents.js](../../../data/bentevents.js) |
| 349 | [engine/events/bent.js](../../../engine/events/bent.js) |
| 350 | [engine/cultivation/growk.js](../../../engine/cultivation/growk.js) |
| 351 | [data/handtags.js](../../../data/handtags.js) |
| 352 | [engine/events/planpath.js](../../../engine/events/planpath.js) |
| 353 | [engine/events/standoff.js](../../../engine/events/standoff.js) |
| 354 | [engine/events/motive.js](../../../engine/events/motive.js) |
| 355 | [data/rp_hostile.js](../../../data/rp_hostile.js) |
| 356 | [data/rp_social.js](../../../data/rp_social.js) |
| 357 | [data/rp_bond.js](../../../data/rp_bond.js) |
| 358 | [data/rp_sect.js](../../../data/rp_sect.js) |
| 359 | [data/rp_world.js](../../../data/rp_world.js) |
| 360 | [data/rp_road.js](../../../data/rp_road.js) |
| 361 | [data/rp_life.js](../../../data/rp_life.js) |
| 362 | [data/rp_any.js](../../../data/rp_any.js) |
| 363 | [data/rp_special.js](../../../data/rp_special.js) |
| 364 | [data/rp_leads.js](../../../data/rp_leads.js) |
| 365 | [data/rp_ev_base.js](../../../data/rp_ev_base.js) |
| 366 | [data/rp_ev_p01.js](../../../data/rp_ev_p01.js) |
| 367 | [data/rp_ev_p02.js](../../../data/rp_ev_p02.js) |
| 368 | [data/rp_ev_p03.js](../../../data/rp_ev_p03.js) |
| 369 | [data/rp_ev_p04.js](../../../data/rp_ev_p04.js) |
| 370 | [data/rp_ev_p05.js](../../../data/rp_ev_p05.js) |
| 371 | [data/rp_ev_p06.js](../../../data/rp_ev_p06.js) |
| 372 | [data/rp_ev_p07.js](../../../data/rp_ev_p07.js) |
| 373 | [data/rp_ev_p08.js](../../../data/rp_ev_p08.js) |
| 374 | [data/rp_ev_p09.js](../../../data/rp_ev_p09.js) |
| 375 | [data/rp_ev_p10.js](../../../data/rp_ev_p10.js) |
| 376 | [data/rp_ev_p11.js](../../../data/rp_ev_p11.js) |
| 377 | [data/rp_ev_p12.js](../../../data/rp_ev_p12.js) |
| 378 | [data/rp_ev_p13.js](../../../data/rp_ev_p13.js) |
| 379 | [data/rp_ev_p14.js](../../../data/rp_ev_p14.js) |
| 380 | [data/rp_ev_p15.js](../../../data/rp_ev_p15.js) |
| 381 | [data/rp_ev_p16.js](../../../data/rp_ev_p16.js) |
| 382 | [data/rp_ev_p17.js](../../../data/rp_ev_p17.js) |
| 383 | [data/rp_ev_p18.js](../../../data/rp_ev_p18.js) |
| 384 | [data/rp_ev_p19.js](../../../data/rp_ev_p19.js) |
| 385 | [data/rp_ev_p20.js](../../../data/rp_ev_p20.js) |
| 386 | [data/rp_ev_p21.js](../../../data/rp_ev_p21.js) |
| 387 | [data/rp_ev_p22.js](../../../data/rp_ev_p22.js) |
| 388 | [data/rp_ev_p23.js](../../../data/rp_ev_p23.js) |
| 389 | [data/rp_ev_p24.js](../../../data/rp_ev_p24.js) |
| 390 | [data/rp_ev_p25.js](../../../data/rp_ev_p25.js) |
| 391 | [data/rp_ev_p26.js](../../../data/rp_ev_p26.js) |
| 392 | [data/rp_ev_p27.js](../../../data/rp_ev_p27.js) |
| 393 | [data/rp_ev_p28.js](../../../data/rp_ev_p28.js) |
| 394 | [data/rp_ev_p29.js](../../../data/rp_ev_p29.js) |
| 395 | [data/rp_ev_p30.js](../../../data/rp_ev_p30.js) |
| 396 | [data/rp_ev_p31.js](../../../data/rp_ev_p31.js) |
| 397 | [data/rp_ev_p32.js](../../../data/rp_ev_p32.js) |
| 398 | [data/rp_ev_p33.js](../../../data/rp_ev_p33.js) |
| 399 | [data/rp_ev_p34.js](../../../data/rp_ev_p34.js) |
| 400 | [data/rp_ev_p35.js](../../../data/rp_ev_p35.js) |
| 401 | [data/rp_ev_p36.js](../../../data/rp_ev_p36.js) |
| 402 | [data/rp_ev_p37.js](../../../data/rp_ev_p37.js) |
| 403 | [data/rp_ev_p38.js](../../../data/rp_ev_p38.js) |
| 404 | [data/rp_ev_p39.js](../../../data/rp_ev_p39.js) |
| 405 | [data/rp_ev_p40.js](../../../data/rp_ev_p40.js) |
| 406 | [data/rp_ev_p41.js](../../../data/rp_ev_p41.js) |
| 407 | [data/rp_ev_p42.js](../../../data/rp_ev_p42.js) |
| 408 | [data/rp_ev_p43.js](../../../data/rp_ev_p43.js) |
| 409 | [data/rp_ev_p44.js](../../../data/rp_ev_p44.js) |
| 410 | [data/rp_ev_p45.js](../../../data/rp_ev_p45.js) |
| 411 | [data/rp_ev_p46.js](../../../data/rp_ev_p46.js) |
| 412 | [data/rp_ev_f1.js](../../../data/rp_ev_f1.js) |
| 413 | [data/rp_ev_f2.js](../../../data/rp_ev_f2.js) |
| 414 | [engine/cultivation/repertoire.js](../../../engine/cultivation/repertoire.js) |
| 415 | [engine/events/labelvar.js](../../../engine/events/labelvar.js) |
| 416 | [engine/events/choice.js](../../../engine/events/choice.js) |
| 417 | [v2/combat/engine/energy.js](../../../v2/combat/engine/energy.js) |
| 418 | [v2/combat/engine/pieces.js](../../../v2/combat/engine/pieces.js) |
| 419 | [v2/combat/engine/affinity.js](../../../v2/combat/engine/affinity.js) |
| 420 | [v2/combat/engine/adept.js](../../../v2/combat/engine/adept.js) |
| 421 | [v2/combat/engine/nature.js](../../../v2/combat/engine/nature.js) |
| 422 | [v2/combat/engine/beast.js](../../../v2/combat/engine/beast.js) |
| 423 | [v2/combat/engine/bout.js](../../../v2/combat/engine/bout.js) |
| 424 | [engine/relationships/continuity.js](../../../engine/relationships/continuity.js) |
| 425 | [engine/events/editorial.js](../../../engine/events/editorial.js) |
| 426 | [data/homekid.js](../../../data/homekid.js) |
| 427 | [data/kidpocket_sect.js](../../../data/kidpocket_sect.js) |
| 428 | [data/kidpocket_clan.js](../../../data/kidpocket_clan.js) |
| 429 | [data/kidpocket_town.js](../../../data/kidpocket_town.js) |
| 430 | [data/kidpocket_more.js](../../../data/kidpocket_more.js) |
| 431 | [data/kidpocket_edge.js](../../../data/kidpocket_edge.js) |
| 432 | [engine/world/v3core.js](../../../engine/world/v3core.js) |
| 433 | [engine/relationships/relationships.js](../../../engine/relationships/relationships.js) |
| 434 | [engine/cultivation/foundation.js](../../../engine/cultivation/foundation.js) |
| 435 | [engine/world/epithet-provenance.js](../../../engine/world/epithet-provenance.js) |
| 436 | [engine/combat/tournaments.js](../../../engine/combat/tournaments.js) |
| 437 | [v2/data/people.js](../../../v2/data/people.js) |
| 438 | [v2/data/leads.js](../../../v2/data/leads.js) |
| 439 | [v2/data/peers.js](../../../v2/data/peers.js) |
| 440 | [v2/data/world.js](../../../v2/data/world.js) |
| 441 | [v2/data/side.js](../../../v2/data/side.js) |
| 442 | [v2/data/front.js](../../../v2/data/front.js) |
| 443 | [v2/data/turning.js](../../../v2/data/turning.js) |
| 444 | [v2/data/fall.js](../../../v2/data/fall.js) |
| 445 | [v2/data/relations.js](../../../v2/data/relations.js) |
| 446 | [v2/data/evfix.js](../../../v2/data/evfix.js) |
| 447 | [v2/data/kidfit.js](../../../v2/data/kidfit.js) |
| 448 | [v2/data/arcs.js](../../../v2/data/arcs.js) |
| 449 | [v2/data/camps.js](../../../v2/data/camps.js) |
| 450 | [v2/data/arcs_war.js](../../../v2/data/arcs_war.js) |
| 451 | [v2/data/arcs_main.js](../../../v2/data/arcs_main.js) |
| 452 | [v2/data/arcs_main2.js](../../../v2/data/arcs_main2.js) |
| 453 | [v2/data/chapters.js](../../../v2/data/chapters.js) |
| 454 | [v2/data/evtax.js](../../../v2/data/evtax.js) |
| 455 | [v2/engine/v2.js](../../../v2/engine/v2.js) |
| 456 | [v2/engine/activities/arcs.js](../../../v2/engine/activities/arcs.js) |
| 457 | [v2/data/lead_born.js](../../../v2/data/lead_born.js) |
| 458 | [v2/data/hwa_stages.js](../../../v2/data/hwa_stages.js) |
| 459 | [v2/engine/activities/leadborn.js](../../../v2/engine/activities/leadborn.js) |
| 460 | [v2/engine/world/afterwar.js](../../../v2/engine/world/afterwar.js) |
| 461 | [v2/engine/systems/growth.js](../../../v2/engine/systems/growth.js) |
| 462 | [v2/data/act_want.js](../../../v2/data/act_want.js) |
| 463 | [v2/data/act_mentor.js](../../../v2/data/act_mentor.js) |
| 464 | [v2/engine/systems/mentor.js](../../../v2/engine/systems/mentor.js) |
| 465 | [v2/data/act_giving.js](../../../v2/data/act_giving.js) |
| 466 | [v2/engine/systems/giving.js](../../../v2/engine/systems/giving.js) |
| 467 | [v2/data/act_teach.js](../../../v2/data/act_teach.js) |
| 468 | [v2/engine/activities/teach.js](../../../v2/engine/activities/teach.js) |
| 469 | [v2/data/leadmini.js](../../../v2/data/leadmini.js) |
| 470 | [v2/data/leadmini2.js](../../../v2/data/leadmini2.js) |
| 471 | [v2/data/leadmini3.js](../../../v2/data/leadmini3.js) |
| 472 | [v2/data/leadmini4.js](../../../v2/data/leadmini4.js) |
| 473 | [v2/data/leadmini5.js](../../../v2/data/leadmini5.js) |
| 474 | [v2/data/leadmini6.js](../../../v2/data/leadmini6.js) |
| 475 | [v2/data/leadev/wisocheong.js](../../../v2/data/leadev/wisocheong.js) |
| 476 | [v2/data/leadev/wisocheong_talk.js](../../../v2/data/leadev/wisocheong_talk.js) |
| 477 | [v2/data/leadev/wisocheong_talk2.js](../../../v2/data/leadev/wisocheong_talk2.js) |
| 478 | [v2/data/leadev/wisocheong_bit.js](../../../v2/data/leadev/wisocheong_bit.js) |
| 479 | [v2/data/leadev/dangsomi.js](../../../v2/data/leadev/dangsomi.js) |
| 480 | [v2/data/leadev/dangsomi_talk.js](../../../v2/data/leadev/dangsomi_talk.js) |
| 481 | [v2/data/leadev/dangsomi_bit.js](../../../v2/data/leadev/dangsomi_bit.js) |
| 482 | [v2/data/leadev/dangseol.js](../../../v2/data/leadev/dangseol.js) |
| 483 | [v2/data/leadev/dangseol_talk.js](../../../v2/data/leadev/dangseol_talk.js) |
| 484 | [v2/data/leadev/dangseol_bit.js](../../../v2/data/leadev/dangseol_bit.js) |
| 485 | [v2/data/leadev/docheongha.js](../../../v2/data/leadev/docheongha.js) |
| 486 | [v2/data/leadev/docheongha_talk.js](../../../v2/data/leadev/docheongha_talk.js) |
| 487 | [v2/data/leadev/docheongha_talk2.js](../../../v2/data/leadev/docheongha_talk2.js) |
| 488 | [v2/data/leadev/yeonbihong.js](../../../v2/data/leadev/yeonbihong.js) |
| 489 | [v2/data/leadev/yeonbihong_talk.js](../../../v2/data/leadev/yeonbihong_talk.js) |
| 490 | [v2/data/leadev/yeonbihong_talk2.js](../../../v2/data/leadev/yeonbihong_talk2.js) |
| 491 | [v2/data/leadev/yeonbihong_bit.js](../../../v2/data/leadev/yeonbihong_bit.js) |
| 492 | [v2/data/leadev/wonji.js](../../../v2/data/leadev/wonji.js) |
| 493 | [v2/data/leadev/wonji_talk.js](../../../v2/data/leadev/wonji_talk.js) |
| 494 | [v2/data/leadev/wonji_bit.js](../../../v2/data/leadev/wonji_bit.js) |
| 495 | [v2/data/leadev/namgungrin.js](../../../v2/data/leadev/namgungrin.js) |
| 496 | [v2/data/leadev/namgungrin_talk.js](../../../v2/data/leadev/namgungrin_talk.js) |
| 497 | [v2/data/leadev/namgungrin_bit.js](../../../v2/data/leadev/namgungrin_bit.js) |
| 498 | [v2/data/leadev/macheolgu.js](../../../v2/data/leadev/macheolgu.js) |
| 499 | [v2/data/leadev/macheolgu_talk.js](../../../v2/data/leadev/macheolgu_talk.js) |
| 500 | [v2/data/leadev/yayulcho.js](../../../v2/data/leadev/yayulcho.js) |
| 501 | [v2/data/leadev/yayulcho_talk.js](../../../v2/data/leadev/yayulcho_talk.js) |
| 502 | [v2/data/leadev/yayulcho_bit.js](../../../v2/data/leadev/yayulcho_bit.js) |
| 503 | [v2/data/leadev/yeomsohwa.js](../../../v2/data/leadev/yeomsohwa.js) |
| 504 | [v2/data/leadev/yeomsohwa_talk.js](../../../v2/data/leadev/yeomsohwa_talk.js) |
| 505 | [v2/data/leadev/yeomsohwa_bit.js](../../../v2/data/leadev/yeomsohwa_bit.js) |
| 506 | [v2/data/leadev/seolharin.js](../../../v2/data/leadev/seolharin.js) |
| 507 | [v2/data/leadev/seolharin_talk.js](../../../v2/data/leadev/seolharin_talk.js) |
| 508 | [v2/data/leadev/seolharin_bit.js](../../../v2/data/leadev/seolharin_bit.js) |
| 509 | [v2/data/leadev/gwakeunseol.js](../../../v2/data/leadev/gwakeunseol.js) |
| 510 | [v2/data/leadev/gwakeunseol_talk.js](../../../v2/data/leadev/gwakeunseol_talk.js) |
| 511 | [v2/data/leadev/gwakeunseol_bit.js](../../../v2/data/leadev/gwakeunseol_bit.js) |
| 512 | [v2/data/leadev/gangsoeo.js](../../../v2/data/leadev/gangsoeo.js) |
| 513 | [v2/data/leadev/gangsoeo_talk.js](../../../v2/data/leadev/gangsoeo_talk.js) |
| 514 | [v2/data/leadev/gangsoeo_bit.js](../../../v2/data/leadev/gangsoeo_bit.js) |
| 515 | [v2/data/leadev/macheolgu_bit.js](../../../v2/data/leadev/macheolgu_bit.js) |
| 516 | [v2/data/leadev/docheongha_bit.js](../../../v2/data/leadev/docheongha_bit.js) |
| 517 | [v2/data/leadev/turn.js](../../../v2/data/leadev/turn.js) |
| 518 | [v2/data/land.js](../../../v2/data/land.js) |
| 519 | [v2/data/ways.js](../../../v2/data/ways.js) |
| 520 | [v2/data/biome.js](../../../v2/data/biome.js) |
| 521 | [v2/data/massif.js](../../../v2/data/massif.js) |
| 522 | [v2/data/ruin.js](../../../v2/data/ruin.js) |
| 523 | [v2/data/citywall.js](../../../v2/data/citywall.js) |
| 524 | [v2/data/peaks.js](../../../v2/data/peaks.js) |
| 525 | [v2/data/scenery.js](../../../v2/data/scenery.js) |
| 526 | [v2/data/compound.js](../../../v2/data/compound.js) |
| 527 | [v2/data/settle.js](../../../v2/data/settle.js) |
| 528 | [v2/data/zone.js](../../../v2/data/zone.js) |
| 529 | [v2/engine/world/reach.js](../../../v2/engine/world/reach.js) |
| 530 | [v2/engine/world/land.js](../../../v2/engine/world/land.js) |
| 531 | [v2/engine/world/front.js](../../../v2/engine/world/front.js) |
| 532 | [v2/engine/world/site.js](../../../v2/engine/world/site.js) |
| 533 | [v2/engine/world/ground.js](../../../v2/engine/world/ground.js) |
| 534 | [v2/engine/world/settle.js](../../../v2/engine/world/settle.js) |
| 535 | [v2/engine/activities/leadev.js](../../../v2/engine/activities/leadev.js) |
| 536 | [v2/engine/world/ordeal.js](../../../v2/engine/world/ordeal.js) |
| 537 | [v2/engine/activities/leadbit.js](../../../v2/engine/activities/leadbit.js) |
| 538 | [v2/engine/activities/compfx.js](../../../v2/engine/activities/compfx.js) |
| 539 | [v2/data/crossing.js](../../../v2/data/crossing.js) |
| 540 | [v2/engine/activities/crossing.js](../../../v2/engine/activities/crossing.js) |
| 541 | [v2/data/goods.js](../../../v2/data/goods.js) |
| 542 | [v2/data/econ_story.js](../../../v2/data/econ_story.js) |
| 543 | [v2/engine/systems/bag.js](../../../v2/engine/systems/bag.js) |
| 544 | [v2/engine/systems/economy.js](../../../v2/engine/systems/economy.js) |
| 545 | [v2/data/outing.js](../../../v2/data/outing.js) |
| 546 | [v2/data/local.js](../../../v2/data/local.js) |
| 547 | [v2/data/favor.js](../../../v2/data/favor.js) |
| 548 | [v2/data/estate.js](../../../v2/data/estate.js) |
| 549 | [v2/data/homestead.js](../../../v2/data/homestead.js) |
| 550 | [v2/engine/activities/outing.js](../../../v2/engine/activities/outing.js) |
| 551 | [v2/engine/systems/econtale.js](../../../v2/engine/systems/econtale.js) |
| 552 | [v2/data/partings.js](../../../v2/data/partings.js) |
| 553 | [v2/engine/activities/partings.js](../../../v2/engine/activities/partings.js) |
| 554 | [v2/data/side/heugun.js](../../../v2/data/side/heugun.js) |
| 555 | [v2/data/side/herb.js](../../../v2/data/side/herb.js) |
| 556 | [v2/data/side/tomb.js](../../../v2/data/side/tomb.js) |
| 557 | [v2/data/side/tie.js](../../../v2/data/side/tie.js) |
| 558 | [v2/data/side/fiend.js](../../../v2/data/side/fiend.js) |
| 559 | [v2/data/side/expand.js](../../../v2/data/side/expand.js) |
| 560 | [v2/data/side/beast.js](../../../v2/data/side/beast.js) |
| 561 | [v2/data/side/pot.js](../../../v2/data/side/pot.js) |
| 562 | [v2/data/side/drain.js](../../../v2/data/side/drain.js) |
| 563 | [v2/data/side/saint.js](../../../v2/data/side/saint.js) |
| 564 | [v2/data/side/blame.js](../../../v2/data/side/blame.js) |
| 565 | [data/evl/z_events.js](../../../data/evl/z_events.js) |
| 566 | [v2/data/hall/huashan.js](../../../v2/data/hall/huashan.js) |
| 567 | [v2/data/hall/shaolin.js](../../../v2/data/hall/shaolin.js) |
| 568 | [v2/data/hall/namgung.js](../../../v2/data/hall/namgung.js) |
| 569 | [v2/data/hall/tang.js](../../../v2/data/hall/tang.js) |
| 570 | [v2/data/hall/demon.js](../../../v2/data/hall/demon.js) |
| 571 | [v2/data/hall/nokrim.js](../../../v2/data/hall/nokrim.js) |
| 572 | [v2/data/hall/heishui.js](../../../v2/data/hall/heishui.js) |
| 573 | [v2/data/hall/river.js](../../../v2/data/hall/river.js) |
| 574 | [v2/data/hall/bingung.js](../../../v2/data/hall/bingung.js) |
| 575 | [v2/data/hall/jinyiwei.js](../../../v2/data/hall/jinyiwei.js) |
| 576 | [v2/data/hall/haomun.js](../../../v2/data/hall/haomun.js) |
| 577 | [v2/data/hall/gaibang.js](../../../v2/data/hall/gaibang.js) |
| 578 | [v2/data/hall/tiejian.js](../../../v2/data/hall/tiejian.js) |
| 579 | [v2/data/hall/common.js](../../../v2/data/hall/common.js) |
| 580 | [v2/data/season.js](../../../v2/data/season.js) |
| 581 | [v2/engine/activities/side.js](../../../v2/engine/activities/side.js) |
| 582 | [v2/engine/world/hall.js](../../../v2/engine/world/hall.js) |
| 583 | [v2/engine/world/season.js](../../../v2/engine/world/season.js) |
| 584 | [v2/data/contact.js](../../../v2/data/contact.js) |
| 585 | [v2/engine/world/contact.js](../../../v2/engine/world/contact.js) |
| 586 | [v2/data/hearsay.js](../../../v2/data/hearsay.js) |
| 587 | [v2/data/hear/home_a.js](../../../v2/data/hear/home_a.js) |
| 588 | [v2/data/hear/home_b.js](../../../v2/data/hear/home_b.js) |
| 589 | [v2/data/hear/home_c.js](../../../v2/data/hear/home_c.js) |
| 590 | [v2/data/hear/kid_a.js](../../../v2/data/hear/kid_a.js) |
| 591 | [v2/data/hear/kid_b.js](../../../v2/data/hear/kid_b.js) |
| 592 | [v2/data/hear/kid_c.js](../../../v2/data/hear/kid_c.js) |
| 593 | [v2/data/hear/kid_d.js](../../../v2/data/hear/kid_d.js) |
| 594 | [v2/data/hear/march.js](../../../v2/data/hear/march.js) |
| 595 | [v2/data/hear/rumor_b.js](../../../v2/data/hear/rumor_b.js) |
| 596 | [v2/data/hear/rumor_c.js](../../../v2/data/hear/rumor_c.js) |
| 597 | [v2/data/hear/rumor_d.js](../../../v2/data/hear/rumor_d.js) |
| 598 | [v2/data/where.js](../../../v2/data/where.js) |
| 599 | [v2/data/townyear.js](../../../v2/data/townyear.js) |
| 600 | [v2/data/front_sits.js](../../../v2/data/front_sits.js) |
| 601 | [v2/data/fall_sits.js](../../../v2/data/fall_sits.js) |
| 602 | [v2/data/fall_sits_sama.js](../../../v2/data/fall_sits_sama.js) |
| 603 | [v2/data/houses.js](../../../v2/data/houses.js) |
| 604 | [v2/data/house_sits.js](../../../v2/data/house_sits.js) |
| 605 | [v2/data/tales.js](../../../v2/data/tales.js) |
| 606 | [v2/data/village.js](../../../v2/data/village.js) |
| 607 | [v2/data/village/a.js](../../../v2/data/village/a.js) |
| 608 | [v2/data/village/b.js](../../../v2/data/village/b.js) |
| 609 | [v2/data/village/c.js](../../../v2/data/village/c.js) |
| 610 | [v2/data/spawn.js](../../../v2/data/spawn.js) |
| 611 | [v2/engine/activities/hearsay.js](../../../v2/engine/activities/hearsay.js) |
| 612 | [v2/engine/world/village.js](../../../v2/engine/world/village.js) |
| 613 | [v2/engine/world/spawn.js](../../../v2/engine/world/spawn.js) |
| 614 | [v2/data/calling/doctor.js](../../../v2/data/calling/doctor.js) |
| 615 | [v2/data/calling/herb.js](../../../v2/data/calling/herb.js) |
| 616 | [v2/data/calling/merchant.js](../../../v2/data/calling/merchant.js) |
| 617 | [v2/data/calling/farm.js](../../../v2/data/calling/farm.js) |
| 618 | [v2/data/calling/office.js](../../../v2/data/calling/office.js) |
| 619 | [v2/data/calling/escort.js](../../../v2/data/calling/escort.js) |
| 620 | [v2/engine/activities/calling.js](../../../v2/engine/activities/calling.js) |
| 621 | [v2/data/inner.js](../../../v2/data/inner.js) |
| 622 | [v2/engine/systems/inner.js](../../../v2/engine/systems/inner.js) |
| 623 | [v2/data/milk.js](../../../v2/data/milk.js) |
| 624 | [v2/data/boon.js](../../../v2/data/boon.js) |
| 625 | [v2/engine/activities/boon.js](../../../v2/engine/activities/boon.js) |
| 626 | [v2/engine/activities/milk.js](../../../v2/engine/activities/milk.js) |
| 627 | [v2/engine/world/siteev.js](../../../v2/engine/world/siteev.js) |
| 628 | [v2/engine/world/sphere.js](../../../v2/engine/world/sphere.js) |
| 629 | [v2/engine/world/townyear.js](../../../v2/engine/world/townyear.js) |
| 630 | [v2/engine/world/frontev.js](../../../v2/engine/world/frontev.js) |
| 631 | [v2/engine/world/house.js](../../../v2/engine/world/house.js) |
| 632 | [v2/engine/world/tales.js](../../../v2/engine/world/tales.js) |
| 633 | [v2/engine/world/fall.js](../../../v2/engine/world/fall.js) |
| 634 | [v2/data/mind.js](../../../v2/data/mind.js) |
| 635 | [v2/data/mind_deeds.js](../../../v2/data/mind_deeds.js) |
| 636 | [v2/data/mind_homes.js](../../../v2/data/mind_homes.js) |
| 637 | [v2/data/mind_roam.js](../../../v2/data/mind_roam.js) |
| 638 | [v2/engine/systems/mind.js](../../../v2/engine/systems/mind.js) |
| 639 | [v2/data/heir.js](../../../v2/data/heir.js) |
| 640 | [v2/engine/systems/heir.js](../../../v2/engine/systems/heir.js) |
| 641 | [v2/data/pill_envy.js](../../../v2/data/pill_envy.js) |
| 642 | [v2/engine/activities/pill_envy.js](../../../v2/engine/activities/pill_envy.js) |
| 643 | [v2/data/act_succ.js](../../../v2/data/act_succ.js) |
| 644 | [v2/engine/world/succ.js](../../../v2/engine/world/succ.js) |
| 645 | [v2/data/yongbong.js](../../../v2/data/yongbong.js) |
| 646 | [v2/data/yongbong_days.js](../../../v2/data/yongbong_days.js) |
| 647 | [v2/data/yongbong_leads.js](../../../v2/data/yongbong_leads.js) |
| 648 | [v2/engine/activities/yongbong.js](../../../v2/engine/activities/yongbong.js) |
| 649 | [v2/engine/activities/evtax.js](../../../v2/engine/activities/evtax.js) |
| 650 | [v2/engine/world/ways.js](../../../v2/engine/world/ways.js) |
| 651 | [v2/engine/world/journey.js](../../../v2/engine/world/journey.js) |
| 652 | [v2/engine/world/awol.js](../../../v2/engine/world/awol.js) |
| 653 | [v2/engine/world/estate.js](../../../v2/engine/world/estate.js) |
| 654 | [v2/engine/world/steed.js](../../../v2/engine/world/steed.js) |
| 655 | [v2/engine/world/homestead.js](../../../v2/engine/world/homestead.js) |
| 656 | [v2/engine/world/local.js](../../../v2/engine/world/local.js) |
| 657 | [v2/engine/world/chart.js](../../../v2/engine/world/chart.js) |
| 658 | [v2/engine/world/ruin.js](../../../v2/engine/world/ruin.js) |
| 659 | [v2/engine/activities/chapters.js](../../../v2/engine/activities/chapters.js) |
| 660 | [v2/engine/activities/aim.js](../../../v2/engine/activities/aim.js) |
| 661 | [data/when.js](../../../data/when.js) |
| 662 | [data/when_events.js](../../../data/when_events.js) |
| 663 | [data/evl/z2_01.js](../../../data/evl/z2_01.js) |
| 664 | [data/evl/z2_02.js](../../../data/evl/z2_02.js) |
| 665 | [data/evl/z2_03.js](../../../data/evl/z2_03.js) |
| 666 | [data/evl/z2_04.js](../../../data/evl/z2_04.js) |
| 667 | [data/evl/z2_05.js](../../../data/evl/z2_05.js) |
| 668 | [data/evl/z2_06.js](../../../data/evl/z2_06.js) |
| 669 | [data/evl/z2_07.js](../../../data/evl/z2_07.js) |
| 670 | [data/evl/z2_08.js](../../../data/evl/z2_08.js) |
| 671 | [data/evl/z2_09.js](../../../data/evl/z2_09.js) |
| 672 | [data/evl/z2_10.js](../../../data/evl/z2_10.js) |
| 673 | [data/evl/z2_11.js](../../../data/evl/z2_11.js) |
| 674 | [data/evl/z2_12.js](../../../data/evl/z2_12.js) |
| 675 | [data/evl/z2_13.js](../../../data/evl/z2_13.js) |
| 676 | [data/evl/z2_14.js](../../../data/evl/z2_14.js) |
| 677 | [data/evl/z2_15.js](../../../data/evl/z2_15.js) |
| 678 | [data/evl/z2_16.js](../../../data/evl/z2_16.js) |
| 679 | [engine/events/when.js](../../../engine/events/when.js) |
| 680 | [engine/relationships/consent.js](../../../engine/relationships/consent.js) |
| 681 | [engine/relationships/talkturn.js](../../../engine/relationships/talkturn.js) |
| 682 | [engine/events/record.js](../../../engine/events/record.js) |
| 683 | [engine/events/small.js](../../../engine/events/small.js) |
| 684 | [data/auto/a1.js](../../../data/auto/a1.js) |
| 685 | [data/auto/a2.js](../../../data/auto/a2.js) |
| 686 | [data/auto/a3.js](../../../data/auto/a3.js) |
| 687 | [data/auto/a4.js](../../../data/auto/a4.js) |
| 688 | [data/auto/a5.js](../../../data/auto/a5.js) |
| 689 | [data/auto/a6.js](../../../data/auto/a6.js) |
| 690 | [data/auto/a7.js](../../../data/auto/a7.js) |
| 691 | [data/auto/a8.js](../../../data/auto/a8.js) |
| 692 | [data/auto/a9.js](../../../data/auto/a9.js) |
| 693 | [data/auto/a10.js](../../../data/auto/a10.js) |
| 694 | [data/auto/a11.js](../../../data/auto/a11.js) |
| 695 | [data/auto/a12.js](../../../data/auto/a12.js) |
| 696 | [data/auto/a13.js](../../../data/auto/a13.js) |
| 697 | [data/auto/a14.js](../../../data/auto/a14.js) |
| 698 | [data/auto/e2_01.js](../../../data/auto/e2_01.js) |
| 699 | [data/draw/e2_02.js](../../../data/draw/e2_02.js) |
| 700 | [data/draw/e2_03.js](../../../data/draw/e2_03.js) |
| 701 | [data/draw/e2_04.js](../../../data/draw/e2_04.js) |
| 702 | [data/draw/e2_05.js](../../../data/draw/e2_05.js) |
| 703 | [data/draw/e2_06.js](../../../data/draw/e2_06.js) |
| 704 | [data/draw/e2_07.js](../../../data/draw/e2_07.js) |
| 705 | [data/draw/e2_08.js](../../../data/draw/e2_08.js) |
| 706 | [data/draw/e2_09.js](../../../data/draw/e2_09.js) |
| 707 | [data/draw/e2_10.js](../../../data/draw/e2_10.js) |
| 708 | [data/draw/e2_11.js](../../../data/draw/e2_11.js) |
| 709 | [data/draw/e2_12.js](../../../data/draw/e2_12.js) |
| 710 | [data/draw/e2_13.js](../../../data/draw/e2_13.js) |
| 711 | [data/draw/e2_14.js](../../../data/draw/e2_14.js) |
| 712 | [data/draw/e2_15.js](../../../data/draw/e2_15.js) |
| 713 | [data/draw/e2_16.js](../../../data/draw/e2_16.js) |
| 714 | [data/draw/e3_palace.js](../../../data/draw/e3_palace.js) |
| 715 | [data/draw/e3_rest.js](../../../data/draw/e3_rest.js) |
| 716 | [data/auto/e2_02.js](../../../data/auto/e2_02.js) |
| 717 | [data/auto/e2_03.js](../../../data/auto/e2_03.js) |
| 718 | [data/auto/e2_04.js](../../../data/auto/e2_04.js) |
| 719 | [data/auto/e2_05.js](../../../data/auto/e2_05.js) |
| 720 | [data/auto/e2_06.js](../../../data/auto/e2_06.js) |
| 721 | [data/auto/e2_07.js](../../../data/auto/e2_07.js) |
| 722 | [data/auto/e2_08.js](../../../data/auto/e2_08.js) |
| 723 | [data/auto/e2_09.js](../../../data/auto/e2_09.js) |
| 724 | [data/auto/e2_10.js](../../../data/auto/e2_10.js) |
| 725 | [data/auto/e2_11.js](../../../data/auto/e2_11.js) |
| 726 | [data/auto/e2_12.js](../../../data/auto/e2_12.js) |
| 727 | [data/auto/e2_13.js](../../../data/auto/e2_13.js) |
| 728 | [data/auto/e2_14.js](../../../data/auto/e2_14.js) |
| 729 | [data/auto/e2_15.js](../../../data/auto/e2_15.js) |
| 730 | [data/auto/e2_16.js](../../../data/auto/e2_16.js) |
| 731 | [data/auto/chat1.js](../../../data/auto/chat1.js) |
| 732 | [data/auto/chat2.js](../../../data/auto/chat2.js) |
| 733 | [data/legacy.js](../../../data/legacy.js) |
| 734 | [engine/world/legacy.js](../../../engine/world/legacy.js) |
| 735 | [engine/events/trifle.js](../../../engine/events/trifle.js) |
| 736 | [data/trifle/ledger.js](../../../data/trifle/ledger.js) |
| 737 | [data/trifle/minor.js](../../../data/trifle/minor.js) |
| 738 | [data/trifle/calling.js](../../../data/trifle/calling.js) |
| 739 | [data/trifle/common.js](../../../data/trifle/common.js) |
| 740 | [data/trifle/zone.js](../../../data/trifle/zone.js) |
| 741 | [engine/events/selfact.js](../../../engine/events/selfact.js) |
| 742 | [engine/relationships/known.js](../../../engine/relationships/known.js) |
| 743 | [engine/events/monthlog.js](../../../engine/events/monthlog.js) |
| 744 | [engine/events/selfback.js](../../../engine/events/selfback.js) |
| 745 | [v2/ui-pre.js](../../../v2/ui-pre.js) |
| 746 | [engine/combat/statuses.js](../../../engine/combat/statuses.js) |
| 747 | [v2/engine/systems/poison.js](../../../v2/engine/systems/poison.js) |
| 748 | [ui/account.js](../../../ui/account.js) |
| 749 | [ui/triset.js](../../../ui/triset.js) |
| 750 | [ui/beastart.js](../../../ui/beastart.js) |
| 751 | [ui/core.js](../../../ui/core.js) |
| 752 | [ui/legacyui.js](../../../ui/legacyui.js) |
| 753 | [data/mapgeo.js](../../../data/mapgeo.js) |
| 754 | [ui/worldmap.js](../../../ui/worldmap.js) |
| 755 | [ui/birdview.js](../../../ui/birdview.js) |
| 756 | [ui/buildart.js](../../../ui/buildart.js) |
| 757 | [ui/hallart.js](../../../ui/hallart.js) |
| 758 | [ui/ruinart.js](../../../ui/ruinart.js) |
| 759 | [ui/cityart.js](../../../ui/cityart.js) |
| 760 | [ui/cityart2.js](../../../ui/cityart2.js) |
| 761 | [ui/natureart.js](../../../ui/natureart.js) |
| 762 | [ui/estateui.js](../../../ui/estateui.js) |
| 763 | [ui/homemap.js](../../../ui/homemap.js) |
| 764 | [ui/mapscene.js](../../../ui/mapscene.js) |
| 765 | [ui/bake.js](../../../ui/bake.js) |
| 766 | [ui/landart.js](../../../ui/landart.js) |
| 767 | [ui/massif.js](../../../ui/massif.js) |
| 768 | [ui/peaks.js](../../../ui/peaks.js) |
| 769 | [ui/compound.js](../../../ui/compound.js) |
| 770 | [ui/grandart.js](../../../ui/grandart.js) |
| 771 | [ui/citywall.js](../../../ui/citywall.js) |
| 772 | [ui/manorart.js](../../../ui/manorart.js) |
| 773 | [ui/castleart.js](../../../ui/castleart.js) |
| 774 | [ui/cityplan.js](../../../ui/cityplan.js) |
| 775 | [ui/suburb.js](../../../ui/suburb.js) |
| 776 | [ui/villageart.js](../../../ui/villageart.js) |
| 777 | [v2/data/tilesect.js](../../../v2/data/tilesect.js) |
| 778 | [v2/data/units.js](../../../v2/data/units.js) |
| 779 | [v2/data/ranges.js](../../../v2/data/ranges.js) |
| 780 | [v2/data/forts.js](../../../v2/data/forts.js) |
| 781 | [v2/data/manors.js](../../../v2/data/manors.js) |
| 782 | [v2/data/halls.js](../../../v2/data/halls.js) |
| 783 | [v2/data/camps.js](../../../v2/data/camps.js) |
| 784 | [v2/data/gyo.js](../../../v2/data/gyo.js) |
| 785 | [v2/data/nooks.js](../../../v2/data/nooks.js) |
| 786 | [v2/data/tilesite.js](../../../v2/data/tilesite.js) |
| 787 | [ui/tilekit.js](../../../ui/tilekit.js) |
| 788 | [ui/tilegreen.js](../../../ui/tilegreen.js) |
| 789 | [ui/tilewreck.js](../../../ui/tilewreck.js) |
| 790 | [ui/tilewall.js](../../../ui/tilewall.js) |
| 791 | [ui/tilehall.js](../../../ui/tilehall.js) |
| 792 | [ui/tilegrand.js](../../../ui/tilegrand.js) |
| 793 | [ui/tileband.js](../../../ui/tileband.js) |
| 794 | [ui/tilesmall.js](../../../ui/tilesmall.js) |
| 795 | [ui/tilehong.js](../../../ui/tilehong.js) |
| 796 | [ui/tiledojo.js](../../../ui/tiledojo.js) |
| 797 | [ui/tilefloor.js](../../../ui/tilefloor.js) |
| 798 | [ui/tilestuff.js](../../../ui/tilestuff.js) |
| 799 | [ui/tilemark.js](../../../ui/tilemark.js) |
| 800 | [ui/tileprop.js](../../../ui/tileprop.js) |
| 801 | [ui/tileden.js](../../../ui/tileden.js) |
| 802 | [ui/tileyard.js](../../../ui/tileyard.js) |
| 803 | [ui/tilelair.js](../../../ui/tilelair.js) |
| 804 | [ui/tilesapa.js](../../../ui/tilesapa.js) |
| 805 | [ui/tilegates.js](../../../ui/tilegates.js) |
| 806 | [ui/tilespan.js](../../../ui/tilespan.js) |
| 807 | [ui/tilenook.js](../../../ui/tilenook.js) |
| 808 | [ui/tileshrine.js](../../../ui/tileshrine.js) |
| 809 | [ui/tilecity.js](../../../ui/tilecity.js) |
| 810 | [ui/tileland.js](../../../ui/tileland.js) |
| 811 | [ui/tileview.js](../../../ui/tileview.js) |
| 812 | [ui/tilealp.js](../../../ui/tilealp.js) |
| 813 | [ui/book.js](../../../ui/book.js) |
| 814 | [ui/mapui.js](../../../ui/mapui.js) |
| 815 | [ui/mapmoment.js](../../../ui/mapmoment.js) |
| 816 | [v2/data/cast-portraits.js](../../../v2/data/cast-portraits.js) |
| 817 | [v2/data/cast-wear.js](../../../v2/data/cast-wear.js) |
| 818 | [v2/cast-visuals.js](../../../v2/cast-visuals.js) |
| 819 | [v2/leadtalk.js](../../../v2/leadtalk.js) |
| 820 | [v2/scenetalk.js](../../../v2/scenetalk.js) |
| 821 | [v2/market.js](../../../v2/market.js) |
| 822 | [v2/outing.js](../../../v2/outing.js) |
| 823 | [v2/chapter.js](../../../v2/chapter.js) |
| 824 | [v2/annals.js](../../../v2/annals.js) |
| 825 | [data/say/dajeong.js](../../../data/say/dajeong.js) |
| 826 | [data/say/dangcha.js](../../../data/say/dangcha.js) |
| 827 | [data/say/gojip.js](../../../data/say/gojip.js) |
| 828 | [data/say/habit_eye.js](../../../data/say/habit_eye.js) |
| 829 | [data/say/heoyeong.js](../../../data/say/heoyeong.js) |
| 830 | [data/say/jitgut.js](../../../data/say/jitgut.js) |
| 831 | [data/say/naeng.js](../../../data/say/naeng.js) |
| 832 | [data/say/neugeut.js](../../../data/say/neugeut.js) |
| 833 | [data/say/old.js](../../../data/say/old.js) |
| 834 | [data/say/old2.js](../../../data/say/old2.js) |
| 835 | [data/say/old3.js](../../../data/say/old3.js) |
| 836 | [data/say/old4.js](../../../data/say/old4.js) |
| 837 | [data/say/old5.js](../../../data/say/old5.js) |
| 838 | [data/say/old6.js](../../../data/say/old6.js) |
| 839 | [data/say/plain.js](../../../data/say/plain.js) |
| 840 | [data/say/now.js](../../../data/say/now.js) |
| 841 | [data/say/deep.js](../../../data/say/deep.js) |
| 842 | [data/say/old7.js](../../../data/say/old7.js) |
| 843 | [data/say/sem.js](../../../data/say/sem.js) |
| 844 | [data/say/spar_foe.js](../../../data/say/spar_foe.js) |
| 845 | [data/say/suda.js](../../../data/say/suda.js) |
| 846 | [data/say/ttukttuk.js](../../../data/say/ttukttuk.js) |
| 847 | [data/say/uiri.js](../../../data/say/uiri.js) |
| 848 | [data/say/work.js](../../../data/say/work.js) |
| 849 | [data/say/yeorim.js](../../../data/say/yeorim.js) |
| 850 | [engine/relationships/npcreg.js](../../../engine/relationships/npcreg.js) |
| 851 | [engine/relationships/npcsay.js](../../../engine/relationships/npcsay.js) |
| 852 | [data/say/chat_warm.js](../../../data/say/chat_warm.js) |
| 853 | [data/say/chat_loud.js](../../../data/say/chat_loud.js) |
| 854 | [data/say/chat_quiet.js](../../../data/say/chat_quiet.js) |
| 855 | [data/say/chat_master.js](../../../data/say/chat_master.js) |
| 856 | [data/say/chat_event.js](../../../data/say/chat_event.js) |
| 857 | [engine/relationships/npcchat.js](../../../engine/relationships/npcchat.js) |
| 858 | [data/situ_traits.js](../../../data/situ_traits.js) |
| 859 | [engine/events/situ.js](../../../engine/events/situ.js) |
| 860 | [data/draw_weight.js](../../../data/draw_weight.js) |
| 861 | [engine/events/pool.js](../../../engine/events/pool.js) |
| 862 | [engine/events/draw.js](../../../engine/events/draw.js) |
| 863 | [data/draw/first.js](../../../data/draw/first.js) |
| 864 | [data/draw/w1_band.js](../../../data/draw/w1_band.js) |
| 865 | [data/draw/w1_friend.js](../../../data/draw/w1_friend.js) |
| 866 | [data/draw/w1_hurt.js](../../../data/draw/w1_hurt.js) |
| 867 | [data/draw/w1_kin.js](../../../data/draw/w1_kin.js) |
| 868 | [data/draw/w1_master.js](../../../data/draw/w1_master.js) |
| 869 | [data/draw/w1_men.js](../../../data/draw/w1_men.js) |
| 870 | [data/draw/w1_offer.js](../../../data/draw/w1_offer.js) |
| 871 | [data/draw/w1_past.js](../../../data/draw/w1_past.js) |
| 872 | [data/draw/w1_road.js](../../../data/draw/w1_road.js) |
| 873 | [data/draw/w1_spare.js](../../../data/draw/w1_spare.js) |
| 874 | [data/draw/w1_wall.js](../../../data/draw/w1_wall.js) |
| 875 | [data/draw/w1_war.js](../../../data/draw/w1_war.js) |
| 876 | [data/draw/w2_bd.js](../../../data/draw/w2_bd.js) |
| 877 | [data/draw/w2_elixir.js](../../../data/draw/w2_elixir.js) |
| 878 | [data/draw/w2_kid.js](../../../data/draw/w2_kid.js) |
| 879 | [data/draw/w2_kin.js](../../../data/draw/w2_kin.js) |
| 880 | [data/draw/w2_ln.js](../../../data/draw/w2_ln.js) |
| 881 | [data/draw/w2_lova.js](../../../data/draw/w2_lova.js) |
| 882 | [data/draw/w2_lovb.js](../../../data/draw/w2_lovb.js) |
| 883 | [data/draw/w2_md.js](../../../data/draw/w2_md.js) |
| 884 | [data/draw/w2_mentor.js](../../../data/draw/w2_mentor.js) |
| 885 | [data/draw/w2_road.js](../../../data/draw/w2_road.js) |
| 886 | [data/draw/w2_spare.js](../../../data/draw/w2_spare.js) |
| 887 | [data/draw/w2_war.js](../../../data/draw/w2_war.js) |
| 888 | [data/draw/w2_world.js](../../../data/draw/w2_world.js) |
| 889 | [data/draw/w3_band.js](../../../data/draw/w3_band.js) |
| 890 | [data/draw/w3_book.js](../../../data/draw/w3_book.js) |
| 891 | [data/draw/w3_disciple.js](../../../data/draw/w3_disciple.js) |
| 892 | [data/draw/w3_kin.js](../../../data/draw/w3_kin.js) |
| 893 | [data/draw/w3_love.js](../../../data/draw/w3_love.js) |
| 894 | [data/draw/w3_master.js](../../../data/draw/w3_master.js) |
| 895 | [data/draw/w3_md.js](../../../data/draw/w3_md.js) |
| 896 | [data/draw/w3_road.js](../../../data/draw/w3_road.js) |
| 897 | [data/draw/w3_war.js](../../../data/draw/w3_war.js) |
| 898 | [data/draw/w3_world.js](../../../data/draw/w3_world.js) |
| 899 | [data/draw/w4_band.js](../../../data/draw/w4_band.js) |
| 900 | [data/draw/w4_blade.js](../../../data/draw/w4_blade.js) |
| 901 | [data/draw/w4_clan.js](../../../data/draw/w4_clan.js) |
| 902 | [data/draw/w4_demon.js](../../../data/draw/w4_demon.js) |
| 903 | [data/draw/w4_kin.js](../../../data/draw/w4_kin.js) |
| 904 | [data/draw/w4_love.js](../../../data/draw/w4_love.js) |
| 905 | [data/draw/w4_master.js](../../../data/draw/w4_master.js) |
| 906 | [data/draw/w4_road.js](../../../data/draw/w4_road.js) |
| 907 | [data/draw/w5_start.js](../../../data/draw/w5_start.js) |
| 908 | [data/draw/w5_a.js](../../../data/draw/w5_a.js) |
| 909 | [data/draw/w5_b.js](../../../data/draw/w5_b.js) |
| 910 | [data/draw/w5_c.js](../../../data/draw/w5_c.js) |
| 911 | [data/draw/w5_d.js](../../../data/draw/w5_d.js) |
| 912 | [data/draw/w5_e.js](../../../data/draw/w5_e.js) |
| 913 | [data/draw/w5_f.js](../../../data/draw/w5_f.js) |
| 914 | [data/draw/w5_g.js](../../../data/draw/w5_g.js) |
| 915 | [data/draw/w5_h.js](../../../data/draw/w5_h.js) |
| 916 | [data/draw/w6_a.js](../../../data/draw/w6_a.js) |
| 917 | [data/draw/w6_b.js](../../../data/draw/w6_b.js) |
| 918 | [data/draw/e1_a.js](../../../data/draw/e1_a.js) |
| 919 | [data/draw/e1_b.js](../../../data/draw/e1_b.js) |
| 920 | [data/draw/e2_01.js](../../../data/draw/e2_01.js) |
| 921 | [data/draw/zz_ready.js](../../../data/draw/zz_ready.js) |
| 922 | [engine/relationships/abode.js](../../../engine/relationships/abode.js) |
| 923 | [ui/wayui.js](../../../ui/wayui.js) |
| 924 | [ui/relationships.js](../../../ui/relationships.js) |
| 925 | [ui/bagui.js](../../../ui/bagui.js) |
| 926 | [ui/statuses.js](../../../ui/statuses.js) |
| 927 | [ui/cutscenes.js](../../../ui/cutscenes.js) |
| 928 | [ui/resume.js](../../../ui/resume.js) |
| 929 | [v2/recap.js](../../../v2/recap.js) |
| 930 | [v2/ui.js](../../../v2/ui.js) |
| 931 | [v2/codex.js](../../../v2/codex.js) |

### v3.html

base: `(없음)`

| 순서 | 파일 |
| --- | --- |

## 엔진·UI 코드

| 경로 | 줄 수 | 직접 로드한 진입점 |
| --- | --- | --- |
| [engine/combat/gauge.js](../../../engine/combat/gauge.js) | 246 | v2/index.html #266 |
| [engine/combat/killstar.js](../../../engine/combat/killstar.js) | 145 | v2/index.html #243 |
| [engine/combat/power.js](../../../engine/combat/power.js) | 108 | v2/index.html #267 |
| [engine/combat/statuses.js](../../../engine/combat/statuses.js) | 1115 | v2/index.html #746 |
| [engine/combat/tournaments.js](../../../engine/combat/tournaments.js) | 471 | v2/index.html #436 |
| [engine/combat/war.js](../../../engine/combat/war.js) | 543 | v2/index.html #303 |
| [engine/combat/warlife.js](../../../engine/combat/warlife.js) | 397 | v2/index.html #304 |
| [engine/core/random.js](../../../engine/core/random.js) | 17 | v2/index.html #158 |
| [engine/cultivation/arms.js](../../../engine/cultivation/arms.js) | 271 | v2/index.html #259 |
| [engine/cultivation/artfx.js](../../../engine/cultivation/artfx.js) | 416 | v2/index.html #250 |
| [engine/cultivation/artgate.js](../../../engine/cultivation/artgate.js) | 129 | v2/index.html #262 |
| [engine/cultivation/artworth.js](../../../engine/cultivation/artworth.js) | 120 | v2/index.html #248 |
| [engine/cultivation/body.js](../../../engine/cultivation/body.js) | 299 | v2/index.html #263 |
| [engine/cultivation/bodylog.js](../../../engine/cultivation/bodylog.js) | 189 | v2/index.html #264 |
| [engine/cultivation/bodylore.js](../../../engine/cultivation/bodylore.js) | 734 | v2/index.html #265 |
| [engine/cultivation/cult.js](../../../engine/cultivation/cult.js) | 859 | v2/index.html #306 |
| [engine/cultivation/forms.js](../../../engine/cultivation/forms.js) | 282 | v2/index.html #260 |
| [engine/cultivation/foundation.js](../../../engine/cultivation/foundation.js) | 232 | v2/index.html #434 |
| [engine/cultivation/grade.js](../../../engine/cultivation/grade.js) | 216 | v2/index.html #313 |
| [engine/cultivation/growk.js](../../../engine/cultivation/growk.js) | 34 | v2/index.html #350 |
| [engine/cultivation/heart.js](../../../engine/cultivation/heart.js) | 686 | v2/index.html #269 |
| [engine/cultivation/heirart.js](../../../engine/cultivation/heirart.js) | 243 | v2/index.html #292 |
| [engine/cultivation/invent.js](../../../engine/cultivation/invent.js) | 77 | v2/index.html #249 |
| [engine/cultivation/madness.js](../../../engine/cultivation/madness.js) | 449 | v2/index.html #305 |
| [engine/cultivation/marks.js](../../../engine/cultivation/marks.js) | 408 | v2/index.html #268 |
| [engine/cultivation/qi.js](../../../engine/cultivation/qi.js) | 419 | v2/index.html #261 |
| [engine/cultivation/qinature.js](../../../engine/cultivation/qinature.js) | 85 | v2/index.html #253 |
| [engine/cultivation/repertoire.js](../../../engine/cultivation/repertoire.js) | 434 | v2/index.html #414 |
| [engine/cultivation/talent.js](../../../engine/cultivation/talent.js) | 852 | v2/index.html #242 |
| [engine/cultivation/train.js](../../../engine/cultivation/train.js) | 118 | v2/index.html #239 |
| [engine/cultivation/traitfx.js](../../../engine/cultivation/traitfx.js) | 171 | v2/index.html #244 |
| [engine/cultivation/traittag.js](../../../engine/cultivation/traittag.js) | 47 | v2/index.html #314 |
| [engine/events/act.js](../../../engine/events/act.js) | 280 | v2/index.html #175 |
| [engine/events/bent.js](../../../engine/events/bent.js) | 162 | v2/index.html #349 |
| [engine/events/brink.js](../../../engine/events/brink.js) | 183 | v2/index.html #297 |
| [engine/events/cause.js](../../../engine/events/cause.js) | 36 | v2/index.html #166 |
| [engine/events/chain.js](../../../engine/events/chain.js) | 223 | v2/index.html #254 |
| [engine/events/choice.js](../../../engine/events/choice.js) | 900 | v2/index.html #416 |
| [engine/events/depth.js](../../../engine/events/depth.js) | 1510 | v2/index.html #258 |
| [engine/events/director.js](../../../engine/events/director.js) | 215 | v2/index.html #298 |
| [engine/events/door.js](../../../engine/events/door.js) | 31 | v2/index.html #176 |
| [engine/events/draw.js](../../../engine/events/draw.js) | 229 | v2/index.html #862 |
| [engine/events/edge.js](../../../engine/events/edge.js) | 550 | v2/index.html #252 |
| [engine/events/editorial.js](../../../engine/events/editorial.js) | 67 | v2/index.html #425 |
| [engine/events/evledger.js](../../../engine/events/evledger.js) | 19 | v2/index.html #185 |
| [engine/events/fit.js](../../../engine/events/fit.js) | 609 | v2/index.html #256 |
| [engine/events/flow.js](../../../engine/events/flow.js) | 168 | v2/index.html #241 |
| [engine/events/foresee.js](../../../engine/events/foresee.js) | 501 | v2/index.html #246 |
| [engine/events/forks.js](../../../engine/events/forks.js) | 57 | v2/index.html #299 |
| [engine/events/fortune.js](../../../engine/events/fortune.js) | 183 | v2/index.html #251 |
| [engine/events/kindacts.js](../../../engine/events/kindacts.js) | 173 | v2/index.html #286 |
| [engine/events/labelvar.js](../../../engine/events/labelvar.js) | 80 | v2/index.html #415 |
| [engine/events/means.js](../../../engine/events/means.js) | 53 | v2/index.html #177 |
| [engine/events/monthlog.js](../../../engine/events/monthlog.js) | 130 | v2/index.html #743 |
| [engine/events/motive.js](../../../engine/events/motive.js) | 561 | v2/index.html #354 |
| [engine/events/offers.js](../../../engine/events/offers.js) | 351 | v2/index.html #294 |
| [engine/events/peril.js](../../../engine/events/peril.js) | 120 | v2/index.html #296 |
| [engine/events/planpath.js](../../../engine/events/planpath.js) | 201 | v2/index.html #352 |
| [engine/events/plight.js](../../../engine/events/plight.js) | 115 | v2/index.html #346 |
| [engine/events/pool.js](../../../engine/events/pool.js) | 89 | v2/index.html #861 |
| [engine/events/reader.js](../../../engine/events/reader.js) | 380 | v2/index.html #245 |
| [engine/events/record.js](../../../engine/events/record.js) | 68 | v2/index.html #682 |
| [engine/events/scene.js](../../../engine/events/scene.js) | 733 | v2/index.html #247 |
| [engine/events/scout.js](../../../engine/events/scout.js) | 133 | v2/index.html #283 |
| [engine/events/selfact.js](../../../engine/events/selfact.js) | 173 | v2/index.html #741 |
| [engine/events/selfback.js](../../../engine/events/selfback.js) | 61 | v2/index.html #744 |
| [engine/events/situ.js](../../../engine/events/situ.js) | 107 | v2/index.html #859 |
| [engine/events/small.js](../../../engine/events/small.js) | 37 | v2/index.html #683 |
| [engine/events/stakes.js](../../../engine/events/stakes.js) | 321 | v2/index.html #255 |
| [engine/events/stance.js](../../../engine/events/stance.js) | 658 | v2/index.html #345 |
| [engine/events/standoff.js](../../../engine/events/standoff.js) | 119 | v2/index.html #353 |
| [engine/events/trifle.js](../../../engine/events/trifle.js) | 202 | v2/index.html #735 |
| [engine/events/when.js](../../../engine/events/when.js) | 176 | v2/index.html #679 |
| [engine/life.js](../../../engine/life.js) | 11513 | v2/index.html #162 |
| [engine/organizations/bearing.js](../../../engine/organizations/bearing.js) | 36 | v2/index.html #290 |
| [engine/organizations/board.js](../../../engine/organizations/board.js) | 69 | v2/index.html #285 |
| [engine/organizations/bound.js](../../../engine/organizations/bound.js) | 455 | v2/index.html #301 |
| [engine/organizations/council.js](../../../engine/organizations/council.js) | 708 | v2/index.html #293 |
| [engine/organizations/estate.js](../../../engine/organizations/estate.js) | 365 | v2/index.html #300 |
| [engine/organizations/forcerun.js](../../../engine/organizations/forcerun.js) | 467 | v2/index.html #302 |
| [engine/organizations/orgs.js](../../../engine/organizations/orgs.js) | 475 | v2/index.html #278 |
| [engine/organizations/sapa.js](../../../engine/organizations/sapa.js) | 236 | v2/index.html #291 |
| [engine/organizations/seatlife.js](../../../engine/organizations/seatlife.js) | 235 | v2/index.html #271 |
| [engine/organizations/sect.js](../../../engine/organizations/sect.js) | 348 | v2/index.html #276 |
| [engine/organizations/sectyear.js](../../../engine/organizations/sectyear.js) | 154 | v2/index.html #257 |
| [engine/organizations/society.js](../../../engine/organizations/society.js) | 441 | v2/index.html #274 |
| [engine/relationships/abode.js](../../../engine/relationships/abode.js) | 158 | v2/index.html #922 |
| [engine/relationships/bondev.js](../../../engine/relationships/bondev.js) | 687 | v2/index.html #275 |
| [engine/relationships/circle.js](../../../engine/relationships/circle.js) | 383 | v2/index.html #282 |
| [engine/relationships/consent.js](../../../engine/relationships/consent.js) | 145 | v2/index.html #680 |
| [engine/relationships/continuity.js](../../../engine/relationships/continuity.js) | 110 | v2/index.html #424 |
| [engine/relationships/grudge.js](../../../engine/relationships/grudge.js) | 179 | v2/index.html #295 |
| [engine/relationships/known.js](../../../engine/relationships/known.js) | 93 | v2/index.html #742 |
| [engine/relationships/looks.js](../../../engine/relationships/looks.js) | 161 | v2/index.html #280 |
| [engine/relationships/marry.js](../../../engine/relationships/marry.js) | 502 | v2/index.html #281 |
| [engine/relationships/npcchat.js](../../../engine/relationships/npcchat.js) | 133 | v2/index.html #857 |
| [engine/relationships/npcreg.js](../../../engine/relationships/npcreg.js) | 69 | v2/index.html #850 |
| [engine/relationships/npcsay.js](../../../engine/relationships/npcsay.js) | 304 | v2/index.html #851 |
| [engine/relationships/persona.js](../../../engine/relationships/persona.js) | 85 | v2/index.html #163 |
| [engine/relationships/rapport.js](../../../engine/relationships/rapport.js) | 1020 | v2/index.html #284 |
| [engine/relationships/relationships.js](../../../engine/relationships/relationships.js) | 338 | v2/index.html #433 |
| [engine/relationships/romance.js](../../../engine/relationships/romance.js) | 439 | v2/index.html #279 |
| [engine/relationships/speech.js](../../../engine/relationships/speech.js) | 881 | v2/index.html #344 |
| [engine/relationships/talk.js](../../../engine/relationships/talk.js) | 336 | v2/index.html #240 |
| [engine/relationships/talkturn.js](../../../engine/relationships/talkturn.js) | 86 | v2/index.html #681 |
| [engine/relationships/ties.js](../../../engine/relationships/ties.js) | 470 | v2/index.html #270 |
| [engine/relationships/voice2.js](../../../engine/relationships/voice2.js) | 325 | v2/index.html #307 |
| [engine/world.js](../../../engine/world.js) | 558 | v2/index.html #159 |
| [engine/world/endarcs.js](../../../engine/world/endarcs.js) | 538 | v2/index.html #288 |
| [engine/world/endv3.js](../../../engine/world/endv3.js) | 287 | v2/index.html #287 |
| [engine/world/epithet-provenance.js](../../../engine/world/epithet-provenance.js) | 496 | v2/index.html #435 |
| [engine/world/epithet.js](../../../engine/world/epithet.js) | 535 | v2/index.html #289 |
| [engine/world/legacy.js](../../../engine/world/legacy.js) | 52 | v2/index.html #734 |
| [engine/world/newsline.js](../../../engine/world/newsline.js) | 41 | v2/index.html #272 |
| [engine/world/v3core.js](../../../engine/world/v3core.js) | 346 | v2/index.html #432 |
| [engine/world/worldevents.js](../../../engine/world/worldevents.js) | 321 | v2/index.html #165 |
| [engine/world/worldgen.js](../../../engine/world/worldgen.js) | 936 | v2/index.html #161 |
| [engine/world/worldlife.js](../../../engine/world/worldlife.js) | 327 | v2/index.html #164 |
| [ui/account.js](../../../ui/account.js) | 126 | v2/index.html #748 |
| [ui/artbook.js](../../../ui/artbook.js) | 42 | 직접 src 목록 없음 |
| [ui/bagui.js](../../../ui/bagui.js) | 66 | v2/index.html #925 |
| [ui/bake.js](../../../ui/bake.js) | 27 | v2/index.html #765 |
| [ui/beastart.js](../../../ui/beastart.js) | 46 | v2/index.html #750 |
| [ui/birdview.js](../../../ui/birdview.js) | 21 | v2/index.html #755 |
| [ui/book.js](../../../ui/book.js) | 22 | v2/index.html #813 |
| [ui/buildart.js](../../../ui/buildart.js) | 312 | v2/index.html #756 |
| [ui/castleart.js](../../../ui/castleart.js) | 89 | v2/index.html #773 |
| [ui/cityart.js](../../../ui/cityart.js) | 65 | v2/index.html #759 |
| [ui/cityart2.js](../../../ui/cityart2.js) | 78 | v2/index.html #760 |
| [ui/cityplan.js](../../../ui/cityplan.js) | 116 | v2/index.html #774 |
| [ui/citywall.js](../../../ui/citywall.js) | 50 | v2/index.html #771 |
| [ui/compound.js](../../../ui/compound.js) | 87 | v2/index.html #769 |
| [ui/core.js](../../../ui/core.js) | 2169 | v2/index.html #751 |
| [ui/cutscenes.js](../../../ui/cutscenes.js) | 88 | v2/index.html #927 |
| [ui/estateui.js](../../../ui/estateui.js) | 25 | v2/index.html #762 |
| [ui/grandart.js](../../../ui/grandart.js) | 31 | v2/index.html #770 |
| [ui/hallart.js](../../../ui/hallart.js) | 69 | v2/index.html #757 |
| [ui/homemap.js](../../../ui/homemap.js) | 288 | v2/index.html #763 |
| [ui/landart.js](../../../ui/landart.js) | 123 | v2/index.html #766 |
| [ui/legacyui.js](../../../ui/legacyui.js) | 28 | v2/index.html #752 |
| [ui/manorart.js](../../../ui/manorart.js) | 150 | v2/index.html #772 |
| [ui/mapmoment.js](../../../ui/mapmoment.js) | 132 | v2/index.html #815 |
| [ui/mapscene.js](../../../ui/mapscene.js) | 117 | v2/index.html #764 |
| [ui/mapui.js](../../../ui/mapui.js) | 290 | v2/index.html #814 |
| [ui/massif.js](../../../ui/massif.js) | 115 | v2/index.html #767 |
| [ui/natureart.js](../../../ui/natureart.js) | 136 | v2/index.html #761 |
| [ui/peaks.js](../../../ui/peaks.js) | 110 | v2/index.html #768 |
| [ui/piece_carve.js](../../../ui/piece_carve.js) | 58 | 직접 src 목록 없음 |
| [ui/piece_fine.js](../../../ui/piece_fine.js) | 70 | 직접 src 목록 없음 |
| [ui/piece_fine_age.js](../../../ui/piece_fine_age.js) | 79 | 직접 src 목록 없음 |
| [ui/piece_fine_cast.js](../../../ui/piece_fine_cast.js) | 588 | 직접 src 목록 없음 |
| [ui/piece_fine_cast2.js](../../../ui/piece_fine_cast2.js) | 237 | 직접 src 목록 없음 |
| [ui/piece_fine_cast3.js](../../../ui/piece_fine_cast3.js) | 221 | 직접 src 목록 없음 |
| [ui/piece_fine_cast4.js](../../../ui/piece_fine_cast4.js) | 170 | 직접 src 목록 없음 |
| [ui/piece_fine_cast5.js](../../../ui/piece_fine_cast5.js) | 174 | 직접 src 목록 없음 |
| [ui/piece_fine_leads.js](../../../ui/piece_fine_leads.js) | 157 | 직접 src 목록 없음 |
| [ui/piece_fine_wear.js](../../../ui/piece_fine_wear.js) | 103 | 직접 src 목록 없음 |
| [ui/piece_house.js](../../../ui/piece_house.js) | 118 | 직접 src 목록 없음 |
| [ui/piece_leads.js](../../../ui/piece_leads.js) | 199 | 직접 src 목록 없음 |
| [ui/pieces.js](../../../ui/pieces.js) | 423 | 직접 src 목록 없음 |
| [ui/relationships.js](../../../ui/relationships.js) | 95 | v2/index.html #924 |
| [ui/resume.js](../../../ui/resume.js) | 205 | v2/index.html #928 |
| [ui/rollbook.js](../../../ui/rollbook.js) | 19 | 직접 src 목록 없음 |
| [ui/ruinart.js](../../../ui/ruinart.js) | 69 | v2/index.html #758 |
| [ui/statuses.js](../../../ui/statuses.js) | 108 | v2/index.html #926 |
| [ui/suburb.js](../../../ui/suburb.js) | 58 | v2/index.html #775 |
| [ui/tilealp.js](../../../ui/tilealp.js) | 92 | v2/index.html #812 |
| [ui/tileband.js](../../../ui/tileband.js) | 94 | v2/index.html #793 |
| [ui/tilecity.js](../../../ui/tilecity.js) | 991 | v2/index.html #809 |
| [ui/tileden.js](../../../ui/tileden.js) | 49 | v2/index.html #801 |
| [ui/tiledojo.js](../../../ui/tiledojo.js) | 105 | v2/index.html #796 |
| [ui/tilefloor.js](../../../ui/tilefloor.js) | 49 | v2/index.html #797 |
| [ui/tilegates.js](../../../ui/tilegates.js) | 38 | v2/index.html #805 |
| [ui/tilegrand.js](../../../ui/tilegrand.js) | 120 | v2/index.html #792 |
| [ui/tilegreen.js](../../../ui/tilegreen.js) | 108 | v2/index.html #788 |
| [ui/tilehall.js](../../../ui/tilehall.js) | 216 | v2/index.html #791 |
| [ui/tilehong.js](../../../ui/tilehong.js) | 40 | v2/index.html #795 |
| [ui/tilekit.js](../../../ui/tilekit.js) | 210 | v2/index.html #787 |
| [ui/tilelair.js](../../../ui/tilelair.js) | 86 | v2/index.html #803 |
| [ui/tileland.js](../../../ui/tileland.js) | 116 | v2/index.html #810 |
| [ui/tilemark.js](../../../ui/tilemark.js) | 136 | v2/index.html #799 |
| [ui/tilenook.js](../../../ui/tilenook.js) | 68 | v2/index.html #807 |
| [ui/tileprop.js](../../../ui/tileprop.js) | 82 | v2/index.html #800 |
| [ui/tilesapa.js](../../../ui/tilesapa.js) | 87 | v2/index.html #804 |
| [ui/tileshrine.js](../../../ui/tileshrine.js) | 30 | v2/index.html #808 |
| [ui/tilesmall.js](../../../ui/tilesmall.js) | 27 | v2/index.html #794 |
| [ui/tilespan.js](../../../ui/tilespan.js) | 24 | v2/index.html #806 |
| [ui/tilestuff.js](../../../ui/tilestuff.js) | 267 | v2/index.html #798 |
| [ui/tileview.js](../../../ui/tileview.js) | 230 | v2/index.html #811 |
| [ui/tilewall.js](../../../ui/tilewall.js) | 57 | v2/index.html #790 |
| [ui/tilewreck.js](../../../ui/tilewreck.js) | 36 | v2/index.html #789 |
| [ui/tileyard.js](../../../ui/tileyard.js) | 89 | v2/index.html #802 |
| [ui/triset.js](../../../ui/triset.js) | 7 | v2/index.html #749 |
| [ui/trophy.js](../../../ui/trophy.js) | 40 | 직접 src 목록 없음 |
| [ui/villageart.js](../../../ui/villageart.js) | 76 | v2/index.html #776 |
| [ui/wayui.js](../../../ui/wayui.js) | 183 | v2/index.html #923 |
| [ui/worldmap.js](../../../ui/worldmap.js) | 579 | v2/index.html #754 |
| [v2/annals.js](../../../v2/annals.js) | 26 | v2/index.html #824 |
| [v2/cast-visuals.css](../../../v2/cast-visuals.css) | 28 | 직접 src 목록 없음 |
| [v2/cast-visuals.js](../../../v2/cast-visuals.js) | 76 | v2/index.html #818 |
| [v2/chapter.js](../../../v2/chapter.js) | 46 | v2/index.html #823 |
| [v2/codex.css](../../../v2/codex.css) | 25 | 직접 src 목록 없음 |
| [v2/codex.js](../../../v2/codex.js) | 84 | v2/index.html #931 |
| [v2/combat/chronicle/chronicle.css](../../../v2/combat/chronicle/chronicle.css) | 146 | 직접 src 목록 없음 |
| [v2/combat/chronicle/chronicle.js](../../../v2/combat/chronicle/chronicle.js) | 651 | 직접 src 목록 없음 |
| [v2/combat/cooldown/breath.css](../../../v2/combat/cooldown/breath.css) | 101 | 직접 src 목록 없음 |
| [v2/combat/cooldown/breath.js](../../../v2/combat/cooldown/breath.js) | 440 | 직접 src 목록 없음 |
| [v2/combat/core/hab.js](../../../v2/combat/core/hab.js) | 422 | 직접 src 목록 없음 |
| [v2/combat/draft/1-ilhap/ilhap.css](../../../v2/combat/draft/1-ilhap/ilhap.css) | 434 | 직접 src 목록 없음 |
| [v2/combat/draft/1-ilhap/ilhap.js](../../../v2/combat/draft/1-ilhap/ilhap.js) | 526 | 직접 src 목록 없음 |
| [v2/combat/draft/2-yeonui/yeonui.css](../../../v2/combat/draft/2-yeonui/yeonui.css) | 114 | 직접 src 목록 없음 |
| [v2/combat/draft/5-gan/gan.css](../../../v2/combat/draft/5-gan/gan.css) | 160 | 직접 src 목록 없음 |
| [v2/combat/draft/5-gan/gan.js](../../../v2/combat/draft/5-gan/gan.js) | 471 | 직접 src 목록 없음 |
| [v2/combat/draft/5-gan/say.js](../../../v2/combat/draft/5-gan/say.js) | 412 | 직접 src 목록 없음 |
| [v2/combat/draft/auto.js](../../../v2/combat/draft/auto.js) | 38 | 직접 src 목록 없음 |
| [v2/combat/draft/blade.js](../../../v2/combat/draft/blade.js) | 206 | 직접 src 목록 없음 |
| [v2/combat/draft/bout-cast.js](../../../v2/combat/draft/bout-cast.js) | 15 | 직접 src 목록 없음 |
| [v2/combat/draft/cast.js](../../../v2/combat/draft/cast.js) | 73 | 직접 src 목록 없음 |
| [v2/combat/draft/figfit.js](../../../v2/combat/draft/figfit.js) | 46 | 직접 src 목록 없음 |
| [v2/combat/draft/fx.js](../../../v2/combat/draft/fx.js) | 156 | 직접 src 목록 없음 |
| [v2/combat/draft/moves.js](../../../v2/combat/draft/moves.js) | 212 | 직접 src 목록 없음 |
| [v2/combat/draft/status-ui.js](../../../v2/combat/draft/status-ui.js) | 127 | 직접 src 목록 없음 |
| [v2/combat/draft/strike.js](../../../v2/combat/draft/strike.js) | 181 | 직접 src 목록 없음 |
| [v2/combat/draft/wake.js](../../../v2/combat/draft/wake.js) | 59 | 직접 src 목록 없음 |
| [v2/combat/draft/wakefx.js](../../../v2/combat/draft/wakefx.js) | 362 | v2/index.html #1 |
| [v2/combat/draft/yeon-core.js](../../../v2/combat/draft/yeon-core.js) | 116 | 직접 src 목록 없음 |
| [v2/combat/draft/yeon-play.js](../../../v2/combat/draft/yeon-play.js) | 177 | 직접 src 목록 없음 |
| [v2/combat/draft/yeon.css](../../../v2/combat/draft/yeon.css) | 113 | 직접 src 목록 없음 |
| [v2/combat/engine/adept.js](../../../v2/combat/engine/adept.js) | 105 | v2/index.html #420 |
| [v2/combat/engine/affinity.js](../../../v2/combat/engine/affinity.js) | 75 | v2/index.html #419 |
| [v2/combat/engine/beast.js](../../../v2/combat/engine/beast.js) | 83 | v2/index.html #422 |
| [v2/combat/engine/bout.js](../../../v2/combat/engine/bout.js) | 4974 | v2/index.html #423 |
| [v2/combat/engine/conditions.js](../../../v2/combat/engine/conditions.js) | 907 | v2/index.html #4 |
| [v2/combat/engine/energy.js](../../../v2/combat/engine/energy.js) | 237 | v2/index.html #417 |
| [v2/combat/engine/nature.js](../../../v2/combat/engine/nature.js) | 164 | v2/index.html #421 |
| [v2/combat/engine/pieces.js](../../../v2/combat/engine/pieces.js) | 389 | v2/index.html #418 |
| [v2/combat/hybrid/hybrid.css](../../../v2/combat/hybrid/hybrid.css) | 655 | 직접 src 목록 없음 |
| [v2/combat/hybrid/hybrid.js](../../../v2/combat/hybrid/hybrid.js) | 1133 | 직접 src 목록 없음 |
| [v2/combat/pokemon/duel.css](../../../v2/combat/pokemon/duel.css) | 166 | 직접 src 목록 없음 |
| [v2/combat/pokemon/duel.js](../../../v2/combat/pokemon/duel.js) | 418 | 직접 src 목록 없음 |
| [v2/combat/rpg/party.css](../../../v2/combat/rpg/party.css) | 134 | 직접 src 목록 없음 |
| [v2/combat/rpg/party.js](../../../v2/combat/rpg/party.js) | 497 | 직접 src 목록 없음 |
| [v2/combat/tempo/tempo.css](../../../v2/combat/tempo/tempo.css) | 179 | 직접 src 목록 없음 |
| [v2/combat/tempo/tempo.js](../../../v2/combat/tempo/tempo.js) | 472 | 직접 src 목록 없음 |
| [v2/combat/world/world.js](../../../v2/combat/world/world.js) | 3 | 직접 src 목록 없음 |
| [v2/engine/activities/aim.js](../../../v2/engine/activities/aim.js) | 103 | v2/index.html #660 |
| [v2/engine/activities/arcs.js](../../../v2/engine/activities/arcs.js) | 330 | v2/index.html #456 |
| [v2/engine/activities/boon.js](../../../v2/engine/activities/boon.js) | 188 | v2/index.html #625 |
| [v2/engine/activities/calling.js](../../../v2/engine/activities/calling.js) | 130 | v2/index.html #620 |
| [v2/engine/activities/chapters.js](../../../v2/engine/activities/chapters.js) | 104 | v2/index.html #659 |
| [v2/engine/activities/compfx.js](../../../v2/engine/activities/compfx.js) | 40 | v2/index.html #538 |
| [v2/engine/activities/crossing.js](../../../v2/engine/activities/crossing.js) | 57 | v2/index.html #540 |
| [v2/engine/activities/evtax.js](../../../v2/engine/activities/evtax.js) | 157 | v2/index.html #649 |
| [v2/engine/activities/hearsay.js](../../../v2/engine/activities/hearsay.js) | 133 | v2/index.html #611 |
| [v2/engine/activities/leadbit.js](../../../v2/engine/activities/leadbit.js) | 73 | v2/index.html #537 |
| [v2/engine/activities/leadborn.js](../../../v2/engine/activities/leadborn.js) | 81 | v2/index.html #459 |
| [v2/engine/activities/leadev.js](../../../v2/engine/activities/leadev.js) | 584 | v2/index.html #535 |
| [v2/engine/activities/milk.js](../../../v2/engine/activities/milk.js) | 69 | v2/index.html #626 |
| [v2/engine/activities/outing.js](../../../v2/engine/activities/outing.js) | 250 | v2/index.html #550 |
| [v2/engine/activities/partings.js](../../../v2/engine/activities/partings.js) | 202 | v2/index.html #553 |
| [v2/engine/activities/pill_envy.js](../../../v2/engine/activities/pill_envy.js) | 44 | v2/index.html #642 |
| [v2/engine/activities/side.js](../../../v2/engine/activities/side.js) | 79 | v2/index.html #581 |
| [v2/engine/activities/teach.js](../../../v2/engine/activities/teach.js) | 81 | v2/index.html #468 |
| [v2/engine/activities/yongbong.js](../../../v2/engine/activities/yongbong.js) | 365 | v2/index.html #648 |
| [v2/engine/systems/bag.js](../../../v2/engine/systems/bag.js) | 120 | v2/index.html #543 |
| [v2/engine/systems/economy.js](../../../v2/engine/systems/economy.js) | 507 | v2/index.html #544 |
| [v2/engine/systems/econtale.js](../../../v2/engine/systems/econtale.js) | 50 | v2/index.html #551 |
| [v2/engine/systems/giving.js](../../../v2/engine/systems/giving.js) | 109 | v2/index.html #466 |
| [v2/engine/systems/growth.js](../../../v2/engine/systems/growth.js) | 638 | v2/index.html #461 |
| [v2/engine/systems/heir.js](../../../v2/engine/systems/heir.js) | 68 | v2/index.html #640 |
| [v2/engine/systems/inner.js](../../../v2/engine/systems/inner.js) | 125 | v2/index.html #622 |
| [v2/engine/systems/mentor.js](../../../v2/engine/systems/mentor.js) | 239 | v2/index.html #464 |
| [v2/engine/systems/mind.js](../../../v2/engine/systems/mind.js) | 168 | v2/index.html #638 |
| [v2/engine/systems/poison.js](../../../v2/engine/systems/poison.js) | 63 | v2/index.html #747 |
| [v2/engine/v2.js](../../../v2/engine/v2.js) | 1449 | v2/index.html #455 |
| [v2/engine/world/afterwar.js](../../../v2/engine/world/afterwar.js) | 18 | v2/index.html #460 |
| [v2/engine/world/awol.js](../../../v2/engine/world/awol.js) | 77 | v2/index.html #652 |
| [v2/engine/world/chart.js](../../../v2/engine/world/chart.js) | 112 | v2/index.html #657 |
| [v2/engine/world/contact.js](../../../v2/engine/world/contact.js) | 137 | v2/index.html #585 |
| [v2/engine/world/estate.js](../../../v2/engine/world/estate.js) | 75 | v2/index.html #653 |
| [v2/engine/world/fall.js](../../../v2/engine/world/fall.js) | 174 | v2/index.html #633 |
| [v2/engine/world/front.js](../../../v2/engine/world/front.js) | 152 | v2/index.html #531 |
| [v2/engine/world/frontev.js](../../../v2/engine/world/frontev.js) | 40 | v2/index.html #630 |
| [v2/engine/world/ground.js](../../../v2/engine/world/ground.js) | 61 | v2/index.html #533 |
| [v2/engine/world/hall.js](../../../v2/engine/world/hall.js) | 71 | v2/index.html #582 |
| [v2/engine/world/homestead.js](../../../v2/engine/world/homestead.js) | 40 | v2/index.html #655 |
| [v2/engine/world/house.js](../../../v2/engine/world/house.js) | 103 | v2/index.html #631 |
| [v2/engine/world/journey.js](../../../v2/engine/world/journey.js) | 220 | v2/index.html #651 |
| [v2/engine/world/land.js](../../../v2/engine/world/land.js) | 191 | v2/index.html #530 |
| [v2/engine/world/local.js](../../../v2/engine/world/local.js) | 254 | v2/index.html #656 |
| [v2/engine/world/ordeal.js](../../../v2/engine/world/ordeal.js) | 75 | v2/index.html #536 |
| [v2/engine/world/reach.js](../../../v2/engine/world/reach.js) | 232 | v2/index.html #529 |
| [v2/engine/world/ruin.js](../../../v2/engine/world/ruin.js) | 27 | v2/index.html #658 |
| [v2/engine/world/season.js](../../../v2/engine/world/season.js) | 46 | v2/index.html #583 |
| [v2/engine/world/settle.js](../../../v2/engine/world/settle.js) | 150 | v2/index.html #534 |
| [v2/engine/world/site.js](../../../v2/engine/world/site.js) | 121 | v2/index.html #532 |
| [v2/engine/world/siteev.js](../../../v2/engine/world/siteev.js) | 61 | v2/index.html #627 |
| [v2/engine/world/spawn.js](../../../v2/engine/world/spawn.js) | 47 | v2/index.html #613 |
| [v2/engine/world/sphere.js](../../../v2/engine/world/sphere.js) | 61 | v2/index.html #628 |
| [v2/engine/world/steed.js](../../../v2/engine/world/steed.js) | 27 | v2/index.html #654 |
| [v2/engine/world/succ.js](../../../v2/engine/world/succ.js) | 85 | v2/index.html #644 |
| [v2/engine/world/tales.js](../../../v2/engine/world/tales.js) | 34 | v2/index.html #632 |
| [v2/engine/world/townyear.js](../../../v2/engine/world/townyear.js) | 119 | v2/index.html #629 |
| [v2/engine/world/village.js](../../../v2/engine/world/village.js) | 209 | v2/index.html #612 |
| [v2/engine/world/ways.js](../../../v2/engine/world/ways.js) | 127 | v2/index.html #650 |
| [v2/leadtalk.js](../../../v2/leadtalk.js) | 118 | v2/index.html #819 |
| [v2/market.js](../../../v2/market.js) | 133 | v2/index.html #821 |
| [v2/outing.js](../../../v2/outing.js) | 273 | v2/index.html #822 |
| [v2/recap.js](../../../v2/recap.js) | 380 | v2/index.html #929 |
| [v2/scenetalk.js](../../../v2/scenetalk.js) | 68 | v2/index.html #820 |
| [v2/skillfx.js](../../../v2/skillfx.js) | 350 | v2/index.html #2 |
| [v2/ui-pre.js](../../../v2/ui-pre.js) | 11 | v2/index.html #745 |
| [v2/ui.js](../../../v2/ui.js) | 35 | v2/index.html #930 |
| [v4/about.js](../../../v4/about.js) | 119 | 직접 src 목록 없음 |
| [v4/air.js](../../../v4/air.js) | 42 | 직접 src 목록 없음 |
| [v4/audio.js](../../../v4/audio.js) | 166 | 직접 src 목록 없음 |
| [v4/band.js](../../../v4/band.js) | 103 | 직접 src 목록 없음 |
| [v4/bond.js](../../../v4/bond.js) | 164 | 직접 src 목록 없음 |
| [v4/cast.js](../../../v4/cast.js) | 52 | 직접 src 목록 없음 |
| [v4/cast_worker.js](../../../v4/cast_worker.js) | 6 | 직접 src 목록 없음 |
| [v4/chase.js](../../../v4/chase.js) | 165 | 직접 src 목록 없음 |
| [v4/chat.js](../../../v4/chat.js) | 26 | 직접 src 목록 없음 |
| [v4/chatmore.js](../../../v4/chatmore.js) | 20 | 직접 src 목록 없음 |
| [v4/days.js](../../../v4/days.js) | 69 | 직접 src 목록 없음 |
| [v4/deeds.js](../../../v4/deeds.js) | 37 | 직접 src 목록 없음 |
| [v4/ds.css](../../../v4/ds.css) | 48 | 직접 src 목록 없음 |
| [v4/faces.js](../../../v4/faces.js) | 29 | 직접 src 목록 없음 |
| [v4/fame.js](../../../v4/fame.js) | 77 | 직접 src 목록 없음 |
| [v4/fauna.js](../../../v4/fauna.js) | 90 | 직접 src 목록 없음 |
| [v4/fauna_draw.js](../../../v4/fauna_draw.js) | 94 | 직접 src 목록 없음 |
| [v4/fauna_more.js](../../../v4/fauna_more.js) | 80 | 직접 src 목록 없음 |
| [v4/fest.js](../../../v4/fest.js) | 14 | 직접 src 목록 없음 |
| [v4/flow.js](../../../v4/flow.js) | 382 | 직접 src 목록 없음 |
| [v4/folk.js](../../../v4/folk.js) | 87 | 직접 src 목록 없음 |
| [v4/foot.js](../../../v4/foot.js) | 96 | 직접 src 목록 없음 |
| [v4/forms.js](../../../v4/forms.js) | 56 | 직접 src 목록 없음 |
| [v4/four.js](../../../v4/four.js) | 102 | 직접 src 목록 없음 |
| [v4/four_asks.js](../../../v4/four_asks.js) | 295 | 직접 src 목록 없음 |
| [v4/four_me.js](../../../v4/four_me.js) | 143 | 직접 src 목록 없음 |
| [v4/four_mix.js](../../../v4/four_mix.js) | 242 | 직접 src 목록 없음 |
| [v4/four_name.js](../../../v4/four_name.js) | 83 | 직접 src 목록 없음 |
| [v4/garb.js](../../../v4/garb.js) | 17 | 직접 src 목록 없음 |
| [v4/gift.js](../../../v4/gift.js) | 62 | 직접 src 목록 없음 |
| [v4/grid.js](../../../v4/grid.js) | 72 | 직접 src 목록 없음 |
| [v4/guard.js](../../../v4/guard.js) | 61 | 직접 src 목록 없음 |
| [v4/haggle.js](../../../v4/haggle.js) | 53 | 직접 src 목록 없음 |
| [v4/hands.js](../../../v4/hands.js) | 130 | 직접 src 목록 없음 |
| [v4/heart.js](../../../v4/heart.js) | 94 | 직접 src 목록 없음 |
| [v4/heart_book.js](../../../v4/heart_book.js) | 113 | 직접 src 목록 없음 |
| [v4/hong.js](../../../v4/hong.js) | 73 | 직접 src 목록 없음 |
| [v4/house.js](../../../v4/house.js) | 51 | 직접 src 목록 없음 |
| [v4/hunt.js](../../../v4/hunt.js) | 101 | 직접 src 목록 없음 |
| [v4/inside.js](../../../v4/inside.js) | 150 | 직접 src 목록 없음 |
| [v4/journal.js](../../../v4/journal.js) | 43 | 직접 src 목록 없음 |
| [v4/known.js](../../../v4/known.js) | 82 | 직접 src 목록 없음 |
| [v4/known_say.js](../../../v4/known_say.js) | 35 | 직접 src 목록 없음 |
| [v4/later.js](../../../v4/later.js) | 37 | 직접 src 목록 없음 |
| [v4/marks.js](../../../v4/marks.js) | 58 | 직접 src 목록 없음 |
| [v4/mate.js](../../../v4/mate.js) | 38 | 직접 src 목록 없음 |
| [v4/meet.js](../../../v4/meet.js) | 195 | 직접 src 목록 없음 |
| [v4/mood.js](../../../v4/mood.js) | 58 | 직접 src 목록 없음 |
| [v4/more.js](../../../v4/more.js) | 21 | 직접 src 목록 없음 |
| [v4/more/chat.js](../../../v4/more/chat.js) | 842 | 직접 src 목록 없음 |
| [v4/more/often.js](../../../v4/more/often.js) | 257 | 직접 src 목록 없음 |
| [v4/more/often2.js](../../../v4/more/often2.js) | 191 | 직접 src 목록 없음 |
| [v4/more/often3.js](../../../v4/more/often3.js) | 663 | 직접 src 목록 없음 |
| [v4/more/often4.js](../../../v4/more/often4.js) | 343 | 직접 src 목록 없음 |
| [v4/more/often5.js](../../../v4/more/often5.js) | 441 | 직접 src 목록 없음 |
| [v4/more/often6.js](../../../v4/more/often6.js) | 279 | 직접 src 목록 없음 |
| [v4/more/wisocheong.js](../../../v4/more/wisocheong.js) | 683 | 직접 src 목록 없음 |
| [v4/mourn.js](../../../v4/mourn.js) | 70 | 직접 src 목록 없음 |
| [v4/music.js](../../../v4/music.js) | 143 | 직접 src 목록 없음 |
| [v4/nest.js](../../../v4/nest.js) | 38 | 직접 src 목록 없음 |
| [v4/night.js](../../../v4/night.js) | 44 | 직접 src 목록 없음 |
| [v4/options.js](../../../v4/options.js) | 33 | 직접 src 목록 없음 |
| [v4/page.js](../../../v4/page.js) | 38 | 직접 src 목록 없음 |
| [v4/pass.js](../../../v4/pass.js) | 26 | 직접 src 목록 없음 |
| [v4/react.js](../../../v4/react.js) | 106 | 직접 src 목록 없음 |
| [v4/ride.js](../../../v4/ride.js) | 32 | 직접 src 목록 없음 |
| [v4/ring.js](../../../v4/ring.js) | 26 | 직접 src 목록 없음 |
| [v4/road.js](../../../v4/road.js) | 34 | 직접 src 목록 없음 |
| [v4/room_art.js](../../../v4/room_art.js) | 194 | 직접 src 목록 없음 |
| [v4/room_hold.js](../../../v4/room_hold.js) | 41 | 직접 src 목록 없음 |
| [v4/room_plan.js](../../../v4/room_plan.js) | 233 | 직접 src 목록 없음 |
| [v4/room_say.js](../../../v4/room_say.js) | 113 | 직접 src 목록 없음 |
| [v4/rule.js](../../../v4/rule.js) | 43 | 직접 src 목록 없음 |
| [v4/scene.js](../../../v4/scene.js) | 88 | 직접 src 목록 없음 |
| [v4/scenes/air.js](../../../v4/scenes/air.js) | 304 | 직접 src 목록 없음 |
| [v4/scenes/board.js](../../../v4/scenes/board.js) | 159 | 직접 src 목록 없음 |
| [v4/scenes/flag.js](../../../v4/scenes/flag.js) | 172 | 직접 src 목록 없음 |
| [v4/scenes/gate.js](../../../v4/scenes/gate.js) | 154 | 직접 src 목록 없음 |
| [v4/scenes/hall.js](../../../v4/scenes/hall.js) | 266 | 직접 src 목록 없음 |
| [v4/scenes/hands.js](../../../v4/scenes/hands.js) | 320 | 직접 src 목록 없음 |
| [v4/scenes/hide.js](../../../v4/scenes/hide.js) | 399 | 직접 src 목록 없음 |
| [v4/scenes/hunt.js](../../../v4/scenes/hunt.js) | 118 | 직접 src 목록 없음 |
| [v4/scenes/jade.js](../../../v4/scenes/jade.js) | 303 | 직접 src 목록 없음 |
| [v4/scenes/knife.js](../../../v4/scenes/knife.js) | 377 | 직접 src 목록 없음 |
| [v4/scenes/name.js](../../../v4/scenes/name.js) | 149 | 직접 src 목록 없음 |
| [v4/scenes/nest.js](../../../v4/scenes/nest.js) | 606 | 직접 src 목록 없음 |
| [v4/scenes/outcry.js](../../../v4/scenes/outcry.js) | 344 | 직접 src 목록 없음 |
| [v4/scenes/ring.js](../../../v4/scenes/ring.js) | 231 | 직접 src 목록 없음 |
| [v4/scenes/road_men.js](../../../v4/scenes/road_men.js) | 159 | 직접 src 목록 없음 |
| [v4/scenes/rope.js](../../../v4/scenes/rope.js) | 182 | 직접 src 목록 없음 |
| [v4/scenes/shoe.js](../../../v4/scenes/shoe.js) | 294 | 직접 src 목록 없음 |
| [v4/scenes/sticks.js](../../../v4/scenes/sticks.js) | 208 | 직접 src 목록 없음 |
| [v4/scenes/street.js](../../../v4/scenes/street.js) | 271 | 직접 src 목록 없음 |
| [v4/scenes/tab.js](../../../v4/scenes/tab.js) | 181 | 직접 src 목록 없음 |
| [v4/scenes/toll.js](../../../v4/scenes/toll.js) | 614 | 직접 src 목록 없음 |
| [v4/scenes/trace.js](../../../v4/scenes/trace.js) | 136 | 직접 src 목록 없음 |
| [v4/scenes/wall.js](../../../v4/scenes/wall.js) | 411 | 직접 src 목록 없음 |
| [v4/scenes/watch.js](../../../v4/scenes/watch.js) | 350 | 직접 src 목록 없음 |
| [v4/seat.js](../../../v4/seat.js) | 26 | 직접 src 목록 없음 |
| [v4/sect.js](../../../v4/sect.js) | 108 | 직접 src 목록 없음 |
| [v4/sect_say.js](../../../v4/sect_say.js) | 196 | 직접 src 목록 없음 |
| [v4/seek.js](../../../v4/seek.js) | 27 | 직접 src 목록 없음 |
| [v4/sense.js](../../../v4/sense.js) | 14 | 직접 src 목록 없음 |
| [v4/small.js](../../../v4/small.js) | 134 | 직접 src 목록 없음 |
| [v4/stage.js](../../../v4/stage.js) | 201 | 직접 src 목록 없음 |
| [v4/steed.js](../../../v4/steed.js) | 47 | 직접 src 목록 없음 |
| [v4/strife.js](../../../v4/strife.js) | 77 | 직접 src 목록 없음 |
| [v4/talk.js](../../../v4/talk.js) | 192 | 직접 src 목록 없음 |
| [v4/things.js](../../../v4/things.js) | 21 | 직접 src 목록 없음 |
| [v4/todo.js](../../../v4/todo.js) | 73 | 직접 src 목록 없음 |
| [v4/toll.js](../../../v4/toll.js) | 37 | 직접 src 목록 없음 |
| [v4/tone.js](../../../v4/tone.js) | 34 | 직접 src 목록 없음 |
| [v4/town.js](../../../v4/town.js) | 130 | 직접 src 목록 없음 |
| [v4/trace.js](../../../v4/trace.js) | 85 | 직접 src 목록 없음 |
| [v4/v4.css](../../../v4/v4.css) | 191 | 직접 src 목록 없음 |
| [v4/vendor.js](../../../v4/vendor.js) | 46 | 직접 src 목록 없음 |
| [v4/water.js](../../../v4/water.js) | 23 | 직접 src 목록 없음 |
| [v4/weather.js](../../../v4/weather.js) | 29 | 직접 src 목록 없음 |
| [v4/wind.js](../../../v4/wind.js) | 53 | 직접 src 목록 없음 |

## 데이터

| 경로 | 줄 수 | 직접 로드한 진입점 |
| --- | --- | --- |
| [data/act_after.js](../../../data/act_after.js) | 693 | v2/index.html #65 |
| [data/act_bond.js](../../../data/act_bond.js) | 441 | v2/index.html #51 |
| [data/act_circle.js](../../../data/act_circle.js) | 356 | v2/index.html #59 |
| [data/act_clan.js](../../../data/act_clan.js) | 351 | v2/index.html #49 |
| [data/act_come.js](../../../data/act_come.js) | 182 | v2/index.html #56 |
| [data/act_deep.js](../../../data/act_deep.js) | 531 | v2/index.html #210 |
| [data/act_gate.js](../../../data/act_gate.js) | 227 | v2/index.html #55 |
| [data/act_grudge.js](../../../data/act_grudge.js) | 156 | v2/index.html #67 |
| [data/act_heads.js](../../../data/act_heads.js) | 153 | v2/index.html #214 |
| [data/act_heart.js](../../../data/act_heart.js) | 325 | v2/index.html #54 |
| [data/act_income.js](../../../data/act_income.js) | 154 | v2/index.html #68 |
| [data/act_kin.js](../../../data/act_kin.js) | 217 | v2/index.html #52 |
| [data/act_life.js](../../../data/act_life.js) | 262 | v2/index.html #71 |
| [data/act_lines.js](../../../data/act_lines.js) | 588 | v2/index.html #66 |
| [data/act_love.js](../../../data/act_love.js) | 278 | v2/index.html #53 |
| [data/act_offer.js](../../../data/act_offer.js) | 258 | v2/index.html #50 |
| [data/act_org.js](../../../data/act_org.js) | 383 | v2/index.html #72 |
| [data/act_repay.js](../../../data/act_repay.js) | 97 | v2/index.html #69 |
| [data/act_road.js](../../../data/act_road.js) | 390 | v2/index.html #58 |
| [data/act_scout.js](../../../data/act_scout.js) | 53 | v2/index.html #60 |
| [data/act_threat.js](../../../data/act_threat.js) | 149 | v2/index.html #64 |
| [data/act_tone.js](../../../data/act_tone.js) | 221 | v2/index.html #211 |
| [data/act_tone2.js](../../../data/act_tone2.js) | 213 | v2/index.html #212 |
| [data/act_tone3.js](../../../data/act_tone3.js) | 212 | v2/index.html #213 |
| [data/act_trial.js](../../../data/act_trial.js) | 149 | v2/index.html #70 |
| [data/act_vow.js](../../../data/act_vow.js) | 254 | v2/index.html #57 |
| [data/act_wall.js](../../../data/act_wall.js) | 80 | v2/index.html #63 |
| [data/act_world.js](../../../data/act_world.js) | 253 | v2/index.html #61 |
| [data/act_world2.js](../../../data/act_world2.js) | 158 | v2/index.html #62 |
| [data/agebook.js](../../../data/agebook.js) | 216 | v2/index.html #117 |
| [data/alleybook.js](../../../data/alleybook.js) | 132 | v2/index.html #36 |
| [data/anchors.js](../../../data/anchors.js) | 260 | v2/index.html #10 |
| [data/arcbook.js](../../../data/arcbook.js) | 307 | v2/index.html #137 |
| [data/arcbook2.js](../../../data/arcbook2.js) | 567 | v2/index.html #138 |
| [data/arts.js](../../../data/arts.js) | 11267 | v2/index.html #18 |
| [data/arts_basic.js](../../../data/arts_basic.js) | 84 | v2/index.html #19 |
| [data/arts_heir.js](../../../data/arts_heir.js) | 124 | v2/index.html #21 |
| [data/arts_named.js](../../../data/arts_named.js) | 80 | v2/index.html #20 |
| [data/auto/a1.js](../../../data/auto/a1.js) | 243 | v2/index.html #684 |
| [data/auto/a10.js](../../../data/auto/a10.js) | 252 | v2/index.html #693 |
| [data/auto/a11.js](../../../data/auto/a11.js) | 247 | v2/index.html #694 |
| [data/auto/a12.js](../../../data/auto/a12.js) | 263 | v2/index.html #695 |
| [data/auto/a13.js](../../../data/auto/a13.js) | 154 | v2/index.html #696 |
| [data/auto/a14.js](../../../data/auto/a14.js) | 127 | v2/index.html #697 |
| [data/auto/a2.js](../../../data/auto/a2.js) | 244 | v2/index.html #685 |
| [data/auto/a3.js](../../../data/auto/a3.js) | 219 | v2/index.html #686 |
| [data/auto/a4.js](../../../data/auto/a4.js) | 248 | v2/index.html #687 |
| [data/auto/a5.js](../../../data/auto/a5.js) | 241 | v2/index.html #688 |
| [data/auto/a6.js](../../../data/auto/a6.js) | 236 | v2/index.html #689 |
| [data/auto/a7.js](../../../data/auto/a7.js) | 208 | v2/index.html #690 |
| [data/auto/a8.js](../../../data/auto/a8.js) | 214 | v2/index.html #691 |
| [data/auto/a9.js](../../../data/auto/a9.js) | 216 | v2/index.html #692 |
| [data/auto/chat1.js](../../../data/auto/chat1.js) | 164 | v2/index.html #731 |
| [data/auto/chat2.js](../../../data/auto/chat2.js) | 178 | v2/index.html #732 |
| [data/auto/e2_01.js](../../../data/auto/e2_01.js) | 199 | v2/index.html #698 |
| [data/auto/e2_02.js](../../../data/auto/e2_02.js) | 124 | v2/index.html #716 |
| [data/auto/e2_03.js](../../../data/auto/e2_03.js) | 209 | v2/index.html #717 |
| [data/auto/e2_04.js](../../../data/auto/e2_04.js) | 130 | v2/index.html #718 |
| [data/auto/e2_05.js](../../../data/auto/e2_05.js) | 107 | v2/index.html #719 |
| [data/auto/e2_06.js](../../../data/auto/e2_06.js) | 285 | v2/index.html #720 |
| [data/auto/e2_07.js](../../../data/auto/e2_07.js) | 109 | v2/index.html #721 |
| [data/auto/e2_08.js](../../../data/auto/e2_08.js) | 197 | v2/index.html #722 |
| [data/auto/e2_09.js](../../../data/auto/e2_09.js) | 118 | v2/index.html #723 |
| [data/auto/e2_10.js](../../../data/auto/e2_10.js) | 175 | v2/index.html #724 |
| [data/auto/e2_11.js](../../../data/auto/e2_11.js) | 281 | v2/index.html #725 |
| [data/auto/e2_12.js](../../../data/auto/e2_12.js) | 98 | v2/index.html #726 |
| [data/auto/e2_13.js](../../../data/auto/e2_13.js) | 385 | v2/index.html #727 |
| [data/auto/e2_14.js](../../../data/auto/e2_14.js) | 256 | v2/index.html #728 |
| [data/auto/e2_15.js](../../../data/auto/e2_15.js) | 267 | v2/index.html #729 |
| [data/auto/e2_16.js](../../../data/auto/e2_16.js) | 226 | v2/index.html #730 |
| [data/bangbook.js](../../../data/bangbook.js) | 93 | v2/index.html #115 |
| [data/bearingbook.js](../../../data/bearingbook.js) | 101 | v2/index.html #112 |
| [data/bentbook.js](../../../data/bentbook.js) | 127 | v2/index.html #347 |
| [data/bentevents.js](../../../data/bentevents.js) | 107 | v2/index.html #348 |
| [data/birthbook.js](../../../data/birthbook.js) | 157 | v2/index.html #26 |
| [data/canon.js](../../../data/canon.js) | 2 | v2/index.html #153 |
| [data/careers.js](../../../data/careers.js) | 30 | v2/index.html #24 |
| [data/chainbook.js](../../../data/chainbook.js) | 185 | v2/index.html #129 |
| [data/chainbook2.js](../../../data/chainbook2.js) | 150 | v2/index.html #130 |
| [data/chainbook3.js](../../../data/chainbook3.js) | 319 | v2/index.html #135 |
| [data/chainbook4.js](../../../data/chainbook4.js) | 197 | v2/index.html #136 |
| [data/clichebook.js](../../../data/clichebook.js) | 210 | v2/index.html #108 |
| [data/crossbook.js](../../../data/crossbook.js) | 108 | v2/index.html #124 |
| [data/depthbook.js](../../../data/depthbook.js) | 185 | v2/index.html #119 |
| [data/draw/e1_a.js](../../../data/draw/e1_a.js) | 1053 | v2/index.html #918 |
| [data/draw/e1_b.js](../../../data/draw/e1_b.js) | 86 | v2/index.html #919 |
| [data/draw/e2_01.js](../../../data/draw/e2_01.js) | 9475 | v2/index.html #920 |
| [data/draw/e2_02.js](../../../data/draw/e2_02.js) | 11167 | v2/index.html #699 |
| [data/draw/e2_03.js](../../../data/draw/e2_03.js) | 5515 | v2/index.html #700 |
| [data/draw/e2_04.js](../../../data/draw/e2_04.js) | 6016 | v2/index.html #701 |
| [data/draw/e2_05.js](../../../data/draw/e2_05.js) | 6815 | v2/index.html #702 |
| [data/draw/e2_06.js](../../../data/draw/e2_06.js) | 5573 | v2/index.html #703 |
| [data/draw/e2_07.js](../../../data/draw/e2_07.js) | 8364 | v2/index.html #704 |
| [data/draw/e2_08.js](../../../data/draw/e2_08.js) | 5873 | v2/index.html #705 |
| [data/draw/e2_09.js](../../../data/draw/e2_09.js) | 7588 | v2/index.html #706 |
| [data/draw/e2_10.js](../../../data/draw/e2_10.js) | 5478 | v2/index.html #707 |
| [data/draw/e2_11.js](../../../data/draw/e2_11.js) | 5257 | v2/index.html #708 |
| [data/draw/e2_12.js](../../../data/draw/e2_12.js) | 8756 | v2/index.html #709 |
| [data/draw/e2_13.js](../../../data/draw/e2_13.js) | 6109 | v2/index.html #710 |
| [data/draw/e2_14.js](../../../data/draw/e2_14.js) | 10732 | v2/index.html #711 |
| [data/draw/e2_15.js](../../../data/draw/e2_15.js) | 6815 | v2/index.html #712 |
| [data/draw/e2_16.js](../../../data/draw/e2_16.js) | 8781 | v2/index.html #713 |
| [data/draw/e3_palace.js](../../../data/draw/e3_palace.js) | 67 | v2/index.html #714 |
| [data/draw/e3_rest.js](../../../data/draw/e3_rest.js) | 171 | v2/index.html #715 |
| [data/draw/first.js](../../../data/draw/first.js) | 1059 | v2/index.html #863 |
| [data/draw/w1_band.js](../../../data/draw/w1_band.js) | 2011 | v2/index.html #864 |
| [data/draw/w1_friend.js](../../../data/draw/w1_friend.js) | 1701 | v2/index.html #865 |
| [data/draw/w1_hurt.js](../../../data/draw/w1_hurt.js) | 2073 | v2/index.html #866 |
| [data/draw/w1_kin.js](../../../data/draw/w1_kin.js) | 1439 | v2/index.html #867 |
| [data/draw/w1_master.js](../../../data/draw/w1_master.js) | 1644 | v2/index.html #868 |
| [data/draw/w1_men.js](../../../data/draw/w1_men.js) | 1998 | v2/index.html #869 |
| [data/draw/w1_offer.js](../../../data/draw/w1_offer.js) | 2615 | v2/index.html #870 |
| [data/draw/w1_past.js](../../../data/draw/w1_past.js) | 1673 | v2/index.html #871 |
| [data/draw/w1_road.js](../../../data/draw/w1_road.js) | 1904 | v2/index.html #872 |
| [data/draw/w1_spare.js](../../../data/draw/w1_spare.js) | 2302 | v2/index.html #873 |
| [data/draw/w1_wall.js](../../../data/draw/w1_wall.js) | 2373 | v2/index.html #874 |
| [data/draw/w1_war.js](../../../data/draw/w1_war.js) | 1473 | v2/index.html #875 |
| [data/draw/w2_bd.js](../../../data/draw/w2_bd.js) | 2444 | v2/index.html #876 |
| [data/draw/w2_elixir.js](../../../data/draw/w2_elixir.js) | 2986 | v2/index.html #877 |
| [data/draw/w2_kid.js](../../../data/draw/w2_kid.js) | 2547 | v2/index.html #878 |
| [data/draw/w2_kin.js](../../../data/draw/w2_kin.js) | 2321 | v2/index.html #879 |
| [data/draw/w2_ln.js](../../../data/draw/w2_ln.js) | 2966 | v2/index.html #880 |
| [data/draw/w2_lova.js](../../../data/draw/w2_lova.js) | 2732 | v2/index.html #881 |
| [data/draw/w2_lovb.js](../../../data/draw/w2_lovb.js) | 2233 | v2/index.html #882 |
| [data/draw/w2_md.js](../../../data/draw/w2_md.js) | 2528 | v2/index.html #883 |
| [data/draw/w2_mentor.js](../../../data/draw/w2_mentor.js) | 2449 | v2/index.html #884 |
| [data/draw/w2_road.js](../../../data/draw/w2_road.js) | 2655 | v2/index.html #885 |
| [data/draw/w2_spare.js](../../../data/draw/w2_spare.js) | 2757 | v2/index.html #886 |
| [data/draw/w2_war.js](../../../data/draw/w2_war.js) | 2064 | v2/index.html #887 |
| [data/draw/w2_world.js](../../../data/draw/w2_world.js) | 2866 | v2/index.html #888 |
| [data/draw/w3_band.js](../../../data/draw/w3_band.js) | 2403 | v2/index.html #889 |
| [data/draw/w3_book.js](../../../data/draw/w3_book.js) | 2015 | v2/index.html #890 |
| [data/draw/w3_disciple.js](../../../data/draw/w3_disciple.js) | 2257 | v2/index.html #891 |
| [data/draw/w3_kin.js](../../../data/draw/w3_kin.js) | 2032 | v2/index.html #892 |
| [data/draw/w3_love.js](../../../data/draw/w3_love.js) | 2009 | v2/index.html #893 |
| [data/draw/w3_master.js](../../../data/draw/w3_master.js) | 2610 | v2/index.html #894 |
| [data/draw/w3_md.js](../../../data/draw/w3_md.js) | 2505 | v2/index.html #895 |
| [data/draw/w3_road.js](../../../data/draw/w3_road.js) | 2438 | v2/index.html #896 |
| [data/draw/w3_war.js](../../../data/draw/w3_war.js) | 2199 | v2/index.html #897 |
| [data/draw/w3_world.js](../../../data/draw/w3_world.js) | 2255 | v2/index.html #898 |
| [data/draw/w4_band.js](../../../data/draw/w4_band.js) | 2435 | v2/index.html #899 |
| [data/draw/w4_blade.js](../../../data/draw/w4_blade.js) | 2092 | v2/index.html #900 |
| [data/draw/w4_clan.js](../../../data/draw/w4_clan.js) | 2563 | v2/index.html #901 |
| [data/draw/w4_demon.js](../../../data/draw/w4_demon.js) | 2237 | v2/index.html #902 |
| [data/draw/w4_kin.js](../../../data/draw/w4_kin.js) | 2108 | v2/index.html #903 |
| [data/draw/w4_love.js](../../../data/draw/w4_love.js) | 2490 | v2/index.html #904 |
| [data/draw/w4_master.js](../../../data/draw/w4_master.js) | 1993 | v2/index.html #905 |
| [data/draw/w4_road.js](../../../data/draw/w4_road.js) | 2851 | v2/index.html #906 |
| [data/draw/w5_a.js](../../../data/draw/w5_a.js) | 1629 | v2/index.html #908 |
| [data/draw/w5_b.js](../../../data/draw/w5_b.js) | 1052 | v2/index.html #909 |
| [data/draw/w5_c.js](../../../data/draw/w5_c.js) | 1440 | v2/index.html #910 |
| [data/draw/w5_d.js](../../../data/draw/w5_d.js) | 1185 | v2/index.html #911 |
| [data/draw/w5_e.js](../../../data/draw/w5_e.js) | 1407 | v2/index.html #912 |
| [data/draw/w5_f.js](../../../data/draw/w5_f.js) | 1511 | v2/index.html #913 |
| [data/draw/w5_g.js](../../../data/draw/w5_g.js) | 1406 | v2/index.html #914 |
| [data/draw/w5_h.js](../../../data/draw/w5_h.js) | 1212 | v2/index.html #915 |
| [data/draw/w5_start.js](../../../data/draw/w5_start.js) | 797 | v2/index.html #907 |
| [data/draw/w6_a.js](../../../data/draw/w6_a.js) | 1268 | v2/index.html #916 |
| [data/draw/w6_b.js](../../../data/draw/w6_b.js) | 1191 | v2/index.html #917 |
| [data/draw/zz_ready.js](../../../data/draw/zz_ready.js) | 2 | v2/index.html #921 |
| [data/draw_weight.js](../../../data/draw_weight.js) | 298 | v2/index.html #860 |
| [data/dutybook.js](../../../data/dutybook.js) | 87 | v2/index.html #39 |
| [data/eventbook.js](../../../data/eventbook.js) | 394 | v2/index.html #34 |
| [data/events.js](../../../data/events.js) | 95 | v2/index.html #151 |
| [data/evl/bonds.js](../../../data/evl/bonds.js) | 992 | v2/index.html #209 |
| [data/evl/child.js](../../../data/evl/child.js) | 932 | v2/index.html #186 |
| [data/evl/child2.js](../../../data/evl/child2.js) | 662 | v2/index.html #187 |
| [data/evl/child3.js](../../../data/evl/child3.js) | 587 | v2/index.html #188 |
| [data/evl/child4.js](../../../data/evl/child4.js) | 504 | v2/index.html #189 |
| [data/evl/child5.js](../../../data/evl/child5.js) | 487 | v2/index.html #190 |
| [data/evl/child6.js](../../../data/evl/child6.js) | 132 | v2/index.html #191 |
| [data/evl/road.js](../../../data/evl/road.js) | 2267 | v2/index.html #192 |
| [data/evl/sapa.js](../../../data/evl/sapa.js) | 2176 | v2/index.html #201 |
| [data/evl/sect.js](../../../data/evl/sect.js) | 571 | v2/index.html #193 |
| [data/evl/sect2.js](../../../data/evl/sect2.js) | 332 | v2/index.html #194 |
| [data/evl/sect3.js](../../../data/evl/sect3.js) | 281 | v2/index.html #195 |
| [data/evl/sect4.js](../../../data/evl/sect4.js) | 502 | v2/index.html #196 |
| [data/evl/sect5.js](../../../data/evl/sect5.js) | 345 | v2/index.html #197 |
| [data/evl/sect6.js](../../../data/evl/sect6.js) | 539 | v2/index.html #198 |
| [data/evl/sect7.js](../../../data/evl/sect7.js) | 430 | v2/index.html #199 |
| [data/evl/sect8.js](../../../data/evl/sect8.js) | 557 | v2/index.html #200 |
| [data/evl/self.js](../../../data/evl/self.js) | 722 | v2/index.html #202 |
| [data/evl/self2.js](../../../data/evl/self2.js) | 674 | v2/index.html #203 |
| [data/evl/self3.js](../../../data/evl/self3.js) | 722 | v2/index.html #204 |
| [data/evl/self4.js](../../../data/evl/self4.js) | 478 | v2/index.html #205 |
| [data/evl/self5.js](../../../data/evl/self5.js) | 655 | v2/index.html #206 |
| [data/evl/self6.js](../../../data/evl/self6.js) | 604 | v2/index.html #207 |
| [data/evl/self7.js](../../../data/evl/self7.js) | 1505 | v2/index.html #208 |
| [data/evl/tradea.js](../../../data/evl/tradea.js) | 757 | v2/index.html #215 |
| [data/evl/tradea10.js](../../../data/evl/tradea10.js) | 419 | v2/index.html #224 |
| [data/evl/tradea2.js](../../../data/evl/tradea2.js) | 623 | v2/index.html #216 |
| [data/evl/tradea3.js](../../../data/evl/tradea3.js) | 1102 | v2/index.html #217 |
| [data/evl/tradea4.js](../../../data/evl/tradea4.js) | 1144 | v2/index.html #218 |
| [data/evl/tradea5.js](../../../data/evl/tradea5.js) | 743 | v2/index.html #219 |
| [data/evl/tradea6.js](../../../data/evl/tradea6.js) | 786 | v2/index.html #220 |
| [data/evl/tradea7.js](../../../data/evl/tradea7.js) | 930 | v2/index.html #221 |
| [data/evl/tradea8.js](../../../data/evl/tradea8.js) | 403 | v2/index.html #222 |
| [data/evl/tradea9.js](../../../data/evl/tradea9.js) | 334 | v2/index.html #223 |
| [data/evl/tradeb.js](../../../data/evl/tradeb.js) | 65 | v2/index.html #225 |
| [data/evl/tradeb_artist.js](../../../data/evl/tradeb_artist.js) | 1433 | v2/index.html #236 |
| [data/evl/tradeb_cook.js](../../../data/evl/tradeb_cook.js) | 1468 | v2/index.html #227 |
| [data/evl/tradeb_cult.js](../../../data/evl/tradeb_cult.js) | 417 | v2/index.html #238 |
| [data/evl/tradeb_doctor.js](../../../data/evl/tradeb_doctor.js) | 1474 | v2/index.html #229 |
| [data/evl/tradeb_fangshi.js](../../../data/evl/tradeb_fangshi.js) | 1127 | v2/index.html #233 |
| [data/evl/tradeb_geomancer.js](../../../data/evl/tradeb_geomancer.js) | 1235 | v2/index.html #234 |
| [data/evl/tradeb_herb.js](../../../data/evl/tradeb_herb.js) | 1239 | v2/index.html #230 |
| [data/evl/tradeb_merchant.js](../../../data/evl/tradeb_merchant.js) | 1653 | v2/index.html #226 |
| [data/evl/tradeb_mudang.js](../../../data/evl/tradeb_mudang.js) | 1266 | v2/index.html #232 |
| [data/evl/tradeb_poison.js](../../../data/evl/tradeb_poison.js) | 440 | v2/index.html #231 |
| [data/evl/tradeb_sorc.js](../../../data/evl/tradeb_sorc.js) | 376 | v2/index.html #235 |
| [data/evl/tradeb_thief.js](../../../data/evl/tradeb_thief.js) | 1403 | v2/index.html #228 |
| [data/evl/tradeb_troupe.js](../../../data/evl/tradeb_troupe.js) | 1496 | v2/index.html #237 |
| [data/evl/z2_01.js](../../../data/evl/z2_01.js) | 52 | v2/index.html #663 |
| [data/evl/z2_02.js](../../../data/evl/z2_02.js) | 52 | v2/index.html #664 |
| [data/evl/z2_03.js](../../../data/evl/z2_03.js) | 28 | v2/index.html #665 |
| [data/evl/z2_04.js](../../../data/evl/z2_04.js) | 25 | v2/index.html #666 |
| [data/evl/z2_05.js](../../../data/evl/z2_05.js) | 28 | v2/index.html #667 |
| [data/evl/z2_06.js](../../../data/evl/z2_06.js) | 31 | v2/index.html #668 |
| [data/evl/z2_07.js](../../../data/evl/z2_07.js) | 127 | v2/index.html #669 |
| [data/evl/z2_08.js](../../../data/evl/z2_08.js) | 49 | v2/index.html #670 |
| [data/evl/z2_09.js](../../../data/evl/z2_09.js) | 17 | v2/index.html #671 |
| [data/evl/z2_10.js](../../../data/evl/z2_10.js) | 19 | v2/index.html #672 |
| [data/evl/z2_11.js](../../../data/evl/z2_11.js) | 27 | v2/index.html #673 |
| [data/evl/z2_12.js](../../../data/evl/z2_12.js) | 17 | v2/index.html #674 |
| [data/evl/z2_13.js](../../../data/evl/z2_13.js) | 21 | v2/index.html #675 |
| [data/evl/z2_14.js](../../../data/evl/z2_14.js) | 15 | v2/index.html #676 |
| [data/evl/z2_15.js](../../../data/evl/z2_15.js) | 28 | v2/index.html #677 |
| [data/evl/z2_16.js](../../../data/evl/z2_16.js) | 53 | v2/index.html #678 |
| [data/evl/z_events.js](../../../data/evl/z_events.js) | 32 | v2/index.html #565 |
| [data/factionbook.js](../../../data/factionbook.js) | 113 | v2/index.html #42 |
| [data/factions.js](../../../data/factions.js) | 166 | v2/index.html #5 |
| [data/factpatch.js](../../../data/factpatch.js) | 3939 | v2/index.html #84 |
| [data/factpatch2.js](../../../data/factpatch2.js) | 133 | v2/index.html #85 |
| [data/factpatch3.js](../../../data/factpatch3.js) | 56 | v2/index.html #86 |
| [data/factpatch4a.js](../../../data/factpatch4a.js) | 273 | v2/index.html #87 |
| [data/factpatch4b.js](../../../data/factpatch4b.js) | 320 | v2/index.html #88 |
| [data/factpatch4c.js](../../../data/factpatch4c.js) | 269 | v2/index.html #89 |
| [data/factpatch4d.js](../../../data/factpatch4d.js) | 226 | v2/index.html #90 |
| [data/flowbook.js](../../../data/flowbook.js) | 161 | v2/index.html #120 |
| [data/forcebook.js](../../../data/forcebook.js) | 89 | v2/index.html #74 |
| [data/foresight_b1.js](../../../data/foresight_b1.js) | 232 | v2/index.html #139 |
| [data/foresight_b10.js](../../../data/foresight_b10.js) | 161 | v2/index.html #148 |
| [data/foresight_b11.js](../../../data/foresight_b11.js) | 107 | v2/index.html #149 |
| [data/foresight_b12.js](../../../data/foresight_b12.js) | 110 | v2/index.html #150 |
| [data/foresight_b2.js](../../../data/foresight_b2.js) | 221 | v2/index.html #140 |
| [data/foresight_b3.js](../../../data/foresight_b3.js) | 181 | v2/index.html #141 |
| [data/foresight_b4.js](../../../data/foresight_b4.js) | 290 | v2/index.html #142 |
| [data/foresight_b5.js](../../../data/foresight_b5.js) | 302 | v2/index.html #143 |
| [data/foresight_b6.js](../../../data/foresight_b6.js) | 184 | v2/index.html #144 |
| [data/foresight_b7.js](../../../data/foresight_b7.js) | 141 | v2/index.html #145 |
| [data/foresight_b8.js](../../../data/foresight_b8.js) | 114 | v2/index.html #146 |
| [data/foresight_b9.js](../../../data/foresight_b9.js) | 120 | v2/index.html #147 |
| [data/genrebook.js](../../../data/genrebook.js) | 1280 | v2/index.html #92 |
| [data/genrelinks.json](../../../data/genrelinks.json) | 1268 | 직접 src 목록 없음 |
| [data/handtags.js](../../../data/handtags.js) | 7403 | v2/index.html #351 |
| [data/hazebook.js](../../../data/hazebook.js) | 45 | v2/index.html #83 |
| [data/heirbook.js](../../../data/heirbook.js) | 57 | v2/index.html #32 |
| [data/homebook.js](../../../data/homebook.js) | 241 | v2/index.html #37 |
| [data/homekid.js](../../../data/homekid.js) | 143 | v2/index.html #426 |
| [data/items.js](../../../data/items.js) | 79 | v2/index.html #33 |
| [data/jh_bandit.js](../../../data/jh_bandit.js) | 180 | v2/index.html #134 |
| [data/jh_duty.js](../../../data/jh_duty.js) | 480 | v2/index.html #132 |
| [data/jh_road.js](../../../data/jh_road.js) | 248 | v2/index.html #133 |
| [data/jh_war.js](../../../data/jh_war.js) | 676 | v2/index.html #131 |
| [data/kidpocket_clan.js](../../../data/kidpocket_clan.js) | 236 | v2/index.html #428 |
| [data/kidpocket_edge.js](../../../data/kidpocket_edge.js) | 312 | v2/index.html #431 |
| [data/kidpocket_more.js](../../../data/kidpocket_more.js) | 269 | v2/index.html #430 |
| [data/kidpocket_sect.js](../../../data/kidpocket_sect.js) | 232 | v2/index.html #427 |
| [data/kidpocket_town.js](../../../data/kidpocket_town.js) | 238 | v2/index.html #429 |
| [data/latent.js](../../../data/latent.js) | 92 | v2/index.html #128 |
| [data/legacy.js](../../../data/legacy.js) | 55 | v2/index.html #733 |
| [data/lifebook.js](../../../data/lifebook.js) | 107 | v2/index.html #35 |
| [data/linebook1.js](../../../data/linebook1.js) | 602 | v2/index.html #315 |
| [data/linebook2.js](../../../data/linebook2.js) | 598 | v2/index.html #316 |
| [data/linebook3.js](../../../data/linebook3.js) | 737 | v2/index.html #317 |
| [data/linebook4.js](../../../data/linebook4.js) | 573 | v2/index.html #318 |
| [data/linebook5.js](../../../data/linebook5.js) | 614 | v2/index.html #319 |
| [data/linebook6.js](../../../data/linebook6.js) | 595 | v2/index.html #320 |
| [data/localbook.js](../../../data/localbook.js) | 178 | v2/index.html #94 |
| [data/looksbook.js](../../../data/looksbook.js) | 88 | v2/index.html #109 |
| [data/looksbook2.js](../../../data/looksbook2.js) | 154 | v2/index.html #110 |
| [data/looksbook3.js](../../../data/looksbook3.js) | 148 | v2/index.html #111 |
| [data/mapgeo.js](../../../data/mapgeo.js) | 75 | v2/index.html #753 |
| [data/more_bond.js](../../../data/more_bond.js) | 132 | v2/index.html #178 |
| [data/more_home.js](../../../data/more_home.js) | 98 | v2/index.html #179 |
| [data/more_mentor.js](../../../data/more_mentor.js) | 135 | v2/index.html #183 |
| [data/more_more.js](../../../data/more_more.js) | 164 | v2/index.html #184 |
| [data/more_road.js](../../../data/more_road.js) | 84 | v2/index.html #180 |
| [data/more_teach.js](../../../data/more_teach.js) | 185 | v2/index.html #182 |
| [data/more_trade.js](../../../data/more_trade.js) | 127 | v2/index.html #181 |
| [data/murimbook.js](../../../data/murimbook.js) | 260 | v2/index.html #40 |
| [data/murimbook2.js](../../../data/murimbook2.js) | 132 | v2/index.html #41 |
| [data/murimbook3.js](../../../data/murimbook3.js) | 92 | v2/index.html #43 |
| [data/murimbook4.js](../../../data/murimbook4.js) | 144 | v2/index.html #44 |
| [data/murimbook5.js](../../../data/murimbook5.js) | 71 | v2/index.html #45 |
| [data/murimbook6.js](../../../data/murimbook6.js) | 58 | v2/index.html #46 |
| [data/named.js](../../../data/named.js) | 123 | v2/index.html #154 |
| [data/names.js](../../../data/names.js) | 164 | v2/index.html #9 |
| [data/orgbook.js](../../../data/orgbook.js) | 504 | v2/index.html #48 |
| [data/orgbook2.js](../../../data/orgbook2.js) | 193 | v2/index.html #73 |
| [data/orgforms.js](../../../data/orgforms.js) | 124 | v2/index.html #277 |
| [data/origins.js](../../../data/origins.js) | 710 | v2/index.html #25 |
| [data/origins_more.js](../../../data/origins_more.js) | 289 | v2/index.html #27 |
| [data/outcomes.js](../../../data/outcomes.js) | 363 | v2/index.html #95 |
| [data/outcomes_b1.js](../../../data/outcomes_b1.js) | 206 | v2/index.html #96 |
| [data/outcomes_b10.js](../../../data/outcomes_b10.js) | 112 | v2/index.html #105 |
| [data/outcomes_b11.js](../../../data/outcomes_b11.js) | 197 | v2/index.html #106 |
| [data/outcomes_b12.js](../../../data/outcomes_b12.js) | 195 | v2/index.html #107 |
| [data/outcomes_b2.js](../../../data/outcomes_b2.js) | 202 | v2/index.html #97 |
| [data/outcomes_b3.js](../../../data/outcomes_b3.js) | 246 | v2/index.html #98 |
| [data/outcomes_b4.js](../../../data/outcomes_b4.js) | 268 | v2/index.html #99 |
| [data/outcomes_b5.js](../../../data/outcomes_b5.js) | 284 | v2/index.html #100 |
| [data/outcomes_b6.js](../../../data/outcomes_b6.js) | 300 | v2/index.html #101 |
| [data/outcomes_b7.js](../../../data/outcomes_b7.js) | 307 | v2/index.html #102 |
| [data/outcomes_b8.js](../../../data/outcomes_b8.js) | 131 | v2/index.html #103 |
| [data/outcomes_b9.js](../../../data/outcomes_b9.js) | 105 | v2/index.html #104 |
| [data/places.js](../../../data/places.js) | 219 | v2/index.html #7 |
| [data/regions.js](../../../data/regions.js) | 625 | v2/index.html #8 |
| [data/rp_any.js](../../../data/rp_any.js) | 134 | v2/index.html #362 |
| [data/rp_bond.js](../../../data/rp_bond.js) | 979 | v2/index.html #357 |
| [data/rp_ev_base.js](../../../data/rp_ev_base.js) | 32 | v2/index.html #365 |
| [data/rp_ev_f1.js](../../../data/rp_ev_f1.js) | 520 | v2/index.html #412 |
| [data/rp_ev_f2.js](../../../data/rp_ev_f2.js) | 449 | v2/index.html #413 |
| [data/rp_ev_p01.js](../../../data/rp_ev_p01.js) | 412 | v2/index.html #366 |
| [data/rp_ev_p02.js](../../../data/rp_ev_p02.js) | 455 | v2/index.html #367 |
| [data/rp_ev_p03.js](../../../data/rp_ev_p03.js) | 1958 | v2/index.html #368 |
| [data/rp_ev_p04.js](../../../data/rp_ev_p04.js) | 786 | v2/index.html #369 |
| [data/rp_ev_p05.js](../../../data/rp_ev_p05.js) | 590 | v2/index.html #370 |
| [data/rp_ev_p06.js](../../../data/rp_ev_p06.js) | 521 | v2/index.html #371 |
| [data/rp_ev_p07.js](../../../data/rp_ev_p07.js) | 397 | v2/index.html #372 |
| [data/rp_ev_p08.js](../../../data/rp_ev_p08.js) | 2342 | v2/index.html #373 |
| [data/rp_ev_p09.js](../../../data/rp_ev_p09.js) | 1092 | v2/index.html #374 |
| [data/rp_ev_p10.js](../../../data/rp_ev_p10.js) | 435 | v2/index.html #375 |
| [data/rp_ev_p11.js](../../../data/rp_ev_p11.js) | 1861 | v2/index.html #376 |
| [data/rp_ev_p12.js](../../../data/rp_ev_p12.js) | 386 | v2/index.html #377 |
| [data/rp_ev_p13.js](../../../data/rp_ev_p13.js) | 2624 | v2/index.html #378 |
| [data/rp_ev_p14.js](../../../data/rp_ev_p14.js) | 1789 | v2/index.html #379 |
| [data/rp_ev_p15.js](../../../data/rp_ev_p15.js) | 2750 | v2/index.html #380 |
| [data/rp_ev_p16.js](../../../data/rp_ev_p16.js) | 627 | v2/index.html #381 |
| [data/rp_ev_p17.js](../../../data/rp_ev_p17.js) | 1350 | v2/index.html #382 |
| [data/rp_ev_p18.js](../../../data/rp_ev_p18.js) | 714 | v2/index.html #383 |
| [data/rp_ev_p19.js](../../../data/rp_ev_p19.js) | 820 | v2/index.html #384 |
| [data/rp_ev_p20.js](../../../data/rp_ev_p20.js) | 3420 | v2/index.html #385 |
| [data/rp_ev_p21.js](../../../data/rp_ev_p21.js) | 1706 | v2/index.html #386 |
| [data/rp_ev_p22.js](../../../data/rp_ev_p22.js) | 1489 | v2/index.html #387 |
| [data/rp_ev_p23.js](../../../data/rp_ev_p23.js) | 591 | v2/index.html #388 |
| [data/rp_ev_p24.js](../../../data/rp_ev_p24.js) | 949 | v2/index.html #389 |
| [data/rp_ev_p25.js](../../../data/rp_ev_p25.js) | 944 | v2/index.html #390 |
| [data/rp_ev_p26.js](../../../data/rp_ev_p26.js) | 362 | v2/index.html #391 |
| [data/rp_ev_p27.js](../../../data/rp_ev_p27.js) | 1445 | v2/index.html #392 |
| [data/rp_ev_p28.js](../../../data/rp_ev_p28.js) | 1433 | v2/index.html #393 |
| [data/rp_ev_p29.js](../../../data/rp_ev_p29.js) | 1350 | v2/index.html #394 |
| [data/rp_ev_p30.js](../../../data/rp_ev_p30.js) | 1687 | v2/index.html #395 |
| [data/rp_ev_p31.js](../../../data/rp_ev_p31.js) | 2128 | v2/index.html #396 |
| [data/rp_ev_p32.js](../../../data/rp_ev_p32.js) | 1542 | v2/index.html #397 |
| [data/rp_ev_p33.js](../../../data/rp_ev_p33.js) | 1354 | v2/index.html #398 |
| [data/rp_ev_p34.js](../../../data/rp_ev_p34.js) | 1542 | v2/index.html #399 |
| [data/rp_ev_p35.js](../../../data/rp_ev_p35.js) | 1362 | v2/index.html #400 |
| [data/rp_ev_p36.js](../../../data/rp_ev_p36.js) | 1879 | v2/index.html #401 |
| [data/rp_ev_p37.js](../../../data/rp_ev_p37.js) | 1842 | v2/index.html #402 |
| [data/rp_ev_p38.js](../../../data/rp_ev_p38.js) | 1626 | v2/index.html #403 |
| [data/rp_ev_p39.js](../../../data/rp_ev_p39.js) | 2132 | v2/index.html #404 |
| [data/rp_ev_p40.js](../../../data/rp_ev_p40.js) | 1630 | v2/index.html #405 |
| [data/rp_ev_p41.js](../../../data/rp_ev_p41.js) | 1976 | v2/index.html #406 |
| [data/rp_ev_p42.js](../../../data/rp_ev_p42.js) | 1856 | v2/index.html #407 |
| [data/rp_ev_p43.js](../../../data/rp_ev_p43.js) | 2533 | v2/index.html #408 |
| [data/rp_ev_p44.js](../../../data/rp_ev_p44.js) | 2056 | v2/index.html #409 |
| [data/rp_ev_p45.js](../../../data/rp_ev_p45.js) | 1904 | v2/index.html #410 |
| [data/rp_ev_p46.js](../../../data/rp_ev_p46.js) | 1680 | v2/index.html #411 |
| [data/rp_hostile.js](../../../data/rp_hostile.js) | 67 | v2/index.html #355 |
| [data/rp_leads.js](../../../data/rp_leads.js) | 745 | v2/index.html #364 |
| [data/rp_life.js](../../../data/rp_life.js) | 791 | v2/index.html #361 |
| [data/rp_road.js](../../../data/rp_road.js) | 883 | v2/index.html #360 |
| [data/rp_sect.js](../../../data/rp_sect.js) | 898 | v2/index.html #358 |
| [data/rp_social.js](../../../data/rp_social.js) | 639 | v2/index.html #356 |
| [data/rp_special.js](../../../data/rp_special.js) | 695 | v2/index.html #363 |
| [data/rp_world.js](../../../data/rp_world.js) | 734 | v2/index.html #359 |
| [data/sagabook.js](../../../data/sagabook.js) | 378 | v2/index.html #28 |
| [data/sagabook2.js](../../../data/sagabook2.js) | 96 | v2/index.html #29 |
| [data/sapabook.js](../../../data/sapabook.js) | 248 | v2/index.html #113 |
| [data/sapabook_dark.js](../../../data/sapabook_dark.js) | 204 | v2/index.html #114 |
| [data/say/chat_event.js](../../../data/say/chat_event.js) | 299 | v2/index.html #856 |
| [data/say/chat_loud.js](../../../data/say/chat_loud.js) | 356 | v2/index.html #853 |
| [data/say/chat_master.js](../../../data/say/chat_master.js) | 206 | v2/index.html #855 |
| [data/say/chat_quiet.js](../../../data/say/chat_quiet.js) | 326 | v2/index.html #854 |
| [data/say/chat_warm.js](../../../data/say/chat_warm.js) | 443 | v2/index.html #852 |
| [data/say/dajeong.js](../../../data/say/dajeong.js) | 177 | v2/index.html #825 |
| [data/say/dangcha.js](../../../data/say/dangcha.js) | 146 | v2/index.html #826 |
| [data/say/deep.js](../../../data/say/deep.js) | 361 | v2/index.html #841 |
| [data/say/gojip.js](../../../data/say/gojip.js) | 142 | v2/index.html #827 |
| [data/say/habit_eye.js](../../../data/say/habit_eye.js) | 95 | v2/index.html #828 |
| [data/say/heoyeong.js](../../../data/say/heoyeong.js) | 137 | v2/index.html #829 |
| [data/say/jitgut.js](../../../data/say/jitgut.js) | 144 | v2/index.html #830 |
| [data/say/naeng.js](../../../data/say/naeng.js) | 144 | v2/index.html #831 |
| [data/say/neugeut.js](../../../data/say/neugeut.js) | 147 | v2/index.html #832 |
| [data/say/now.js](../../../data/say/now.js) | 69 | v2/index.html #840 |
| [data/say/old.js](../../../data/say/old.js) | 458 | v2/index.html #833 |
| [data/say/old2.js](../../../data/say/old2.js) | 150 | v2/index.html #834 |
| [data/say/old3.js](../../../data/say/old3.js) | 68 | v2/index.html #835 |
| [data/say/old4.js](../../../data/say/old4.js) | 114 | v2/index.html #836 |
| [data/say/old5.js](../../../data/say/old5.js) | 199 | v2/index.html #837 |
| [data/say/old6.js](../../../data/say/old6.js) | 116 | v2/index.html #838 |
| [data/say/old7.js](../../../data/say/old7.js) | 283 | v2/index.html #842 |
| [data/say/plain.js](../../../data/say/plain.js) | 267 | v2/index.html #839 |
| [data/say/sem.js](../../../data/say/sem.js) | 141 | v2/index.html #843 |
| [data/say/spar_foe.js](../../../data/say/spar_foe.js) | 97 | v2/index.html #844 |
| [data/say/suda.js](../../../data/say/suda.js) | 150 | v2/index.html #845 |
| [data/say/ttukttuk.js](../../../data/say/ttukttuk.js) | 149 | v2/index.html #846 |
| [data/say/uiri.js](../../../data/say/uiri.js) | 137 | v2/index.html #847 |
| [data/say/work.js](../../../data/say/work.js) | 75 | v2/index.html #848 |
| [data/say/yeorim.js](../../../data/say/yeorim.js) | 139 | v2/index.html #849 |
| [data/scenebad1.js](../../../data/scenebad1.js) | 181 | v2/index.html #341 |
| [data/scenebad2.js](../../../data/scenebad2.js) | 183 | v2/index.html #342 |
| [data/scenebad3.js](../../../data/scenebad3.js) | 179 | v2/index.html #343 |
| [data/scenebook1.js](../../../data/scenebook1.js) | 3421 | v2/index.html #330 |
| [data/scenebook10.js](../../../data/scenebook10.js) | 1365 | v2/index.html #326 |
| [data/scenebook10x.js](../../../data/scenebook10x.js) | 1514 | v2/index.html #336 |
| [data/scenebook11.js](../../../data/scenebook11.js) | 1243 | v2/index.html #327 |
| [data/scenebook2.js](../../../data/scenebook2.js) | 1569 | v2/index.html #321 |
| [data/scenebook2x.js](../../../data/scenebook2x.js) | 1589 | v2/index.html #329 |
| [data/scenebook3.js](../../../data/scenebook3.js) | 1993 | v2/index.html #324 |
| [data/scenebook3x.js](../../../data/scenebook3x.js) | 1992 | v2/index.html #331 |
| [data/scenebook4.js](../../../data/scenebook4.js) | 3421 | v2/index.html #328 |
| [data/scenebook5.js](../../../data/scenebook5.js) | 3616 | v2/index.html #332 |
| [data/scenebook6.js](../../../data/scenebook6.js) | 1734 | v2/index.html #323 |
| [data/scenebook6x.js](../../../data/scenebook6x.js) | 1756 | v2/index.html #333 |
| [data/scenebook7.js](../../../data/scenebook7.js) | 1385 | v2/index.html #325 |
| [data/scenebook7x.js](../../../data/scenebook7x.js) | 1386 | v2/index.html #335 |
| [data/scenebook8.js](../../../data/scenebook8.js) | 1745 | v2/index.html #322 |
| [data/scenebook8x.js](../../../data/scenebook8x.js) | 1956 | v2/index.html #334 |
| [data/scenebook9.js](../../../data/scenebook9.js) | 3878 | v2/index.html #337 |
| [data/scenebook_lk1.js](../../../data/scenebook_lk1.js) | 492 | v2/index.html #338 |
| [data/scenebook_lk2.js](../../../data/scenebook_lk2.js) | 966 | v2/index.html #339 |
| [data/scenebook_lk3.js](../../../data/scenebook_lk3.js) | 907 | v2/index.html #340 |
| [data/scenekinds.js](../../../data/scenekinds.js) | 1334 | v2/index.html #121 |
| [data/scopebook.js](../../../data/scopebook.js) | 226 | v2/index.html #93 |
| [data/seat_realms.js](../../../data/seat_realms.js) | 281 | v2/index.html #6 |
| [data/seatbook.js](../../../data/seatbook.js) | 276 | v2/index.html #273 |
| [data/sectbook.js](../../../data/sectbook.js) | 96 | v2/index.html #47 |
| [data/sectoutcomes.js](../../../data/sectoutcomes.js) | 110 | v2/index.html #91 |
| [data/sglines.js](../../../data/sglines.js) | 24 | v2/index.html #22 |
| [data/signature.js](../../../data/signature.js) | 115 | v2/index.html #23 |
| [data/situ_traits.js](../../../data/situ_traits.js) | 96 | v2/index.html #858 |
| [data/situations.js](../../../data/situations.js) | 258 | v2/index.html #116 |
| [data/spiritbook.js](../../../data/spiritbook.js) | 188 | v2/index.html #38 |
| [data/standbook.js](../../../data/standbook.js) | 118 | v2/index.html #123 |
| [data/starts.js](../../../data/starts.js) | 2 | v2/index.html #152 |
| [data/talentbook.js](../../../data/talentbook.js) | 68 | v2/index.html #31 |
| [data/tonebook.js](../../../data/tonebook.js) | 11 | v2/index.html #127 |
| [data/tplclass.js](../../../data/tplclass.js) | 3 | v2/index.html #122 |
| [data/trade_hand.js](../../../data/trade_hand.js) | 2257 | v2/index.html #81 |
| [data/trade_market.js](../../../data/trade_market.js) | 1344 | v2/index.html #78 |
| [data/trade_med.js](../../../data/trade_med.js) | 1090 | v2/index.html #77 |
| [data/trade_office.js](../../../data/trade_office.js) | 1421 | v2/index.html #82 |
| [data/trade_spirit.js](../../../data/trade_spirit.js) | 1170 | v2/index.html #80 |
| [data/trade_stage.js](../../../data/trade_stage.js) | 1026 | v2/index.html #79 |
| [data/tradebook.js](../../../data/tradebook.js) | 456 | v2/index.html #76 |
| [data/traitbook.js](../../../data/traitbook.js) | 237 | v2/index.html #118 |
| [data/traitline.js](../../../data/traitline.js) | 912 | v2/index.html #12 |
| [data/traits.js](../../../data/traits.js) | 344 | v2/index.html #11 |
| [data/traits_audit.js](../../../data/traits_audit.js) | 384 | v2/index.html #312 |
| [data/traits_bout.js](../../../data/traits_bout.js) | 28 | v2/index.html #309 |
| [data/traits_compat.js](../../../data/traits_compat.js) | 53 | v2/index.html #15 |
| [data/traits_grade.js](../../../data/traits_grade.js) | 152 | v2/index.html #311 |
| [data/traits_k50.js](../../../data/traits_k50.js) | 541 | v2/index.html #13 |
| [data/traits_lead.js](../../../data/traits_lead.js) | 71 | v2/index.html #17 |
| [data/traits_life.js](../../../data/traits_life.js) | 86 | v2/index.html #14 |
| [data/traits_more.js](../../../data/traits_more.js) | 134 | v2/index.html #16 |
| [data/traits_scar.js](../../../data/traits_scar.js) | 19 | v2/index.html #310 |
| [data/traits_story.js](../../../data/traits_story.js) | 55 | v2/index.html #30 |
| [data/traits_tune.js](../../../data/traits_tune.js) | 220 | v2/index.html #308 |
| [data/trifle/calling.js](../../../data/trifle/calling.js) | 311 | v2/index.html #738 |
| [data/trifle/common.js](../../../data/trifle/common.js) | 106 | v2/index.html #739 |
| [data/trifle/ledger.js](../../../data/trifle/ledger.js) | 703 | v2/index.html #736 |
| [data/trifle/minor.js](../../../data/trifle/minor.js) | 123 | v2/index.html #737 |
| [data/trifle/zone.js](../../../data/trifle/zone.js) | 50 | v2/index.html #740 |
| [data/v2book_a.js](../../../data/v2book_a.js) | 84 | v2/index.html #125 |
| [data/v2book_b.js](../../../data/v2book_b.js) | 492 | v2/index.html #126 |
| [data/warbook.js](../../../data/warbook.js) | 148 | v2/index.html #75 |
| [data/wev_arc.js](../../../data/wev_arc.js) | 971 | v2/index.html #168 |
| [data/wev_bond.js](../../../data/wev_bond.js) | 795 | v2/index.html #172 |
| [data/wev_core.js](../../../data/wev_core.js) | 204 | v2/index.html #167 |
| [data/wev_house.js](../../../data/wev_house.js) | 935 | v2/index.html #173 |
| [data/wev_past.js](../../../data/wev_past.js) | 83 | v2/index.html #171 |
| [data/wev_shut.js](../../../data/wev_shut.js) | 85 | v2/index.html #170 |
| [data/wev_site.js](../../../data/wev_site.js) | 817 | v2/index.html #174 |
| [data/wev_tie.js](../../../data/wev_tie.js) | 747 | v2/index.html #169 |
| [data/when.js](../../../data/when.js) | 97 | v2/index.html #661 |
| [data/when_events.js](../../../data/when_events.js) | 1231 | v2/index.html #662 |
| [data/worldstory.js](../../../data/worldstory.js) | 360 | v2/index.html #160 |
| [v2/data/act_giving.js](../../../v2/data/act_giving.js) | 126 | v2/index.html #465 |
| [v2/data/act_mentor.js](../../../v2/data/act_mentor.js) | 258 | v2/index.html #463 |
| [v2/data/act_succ.js](../../../v2/data/act_succ.js) | 85 | v2/index.html #643 |
| [v2/data/act_teach.js](../../../v2/data/act_teach.js) | 102 | v2/index.html #467 |
| [v2/data/act_want.js](../../../v2/data/act_want.js) | 55 | v2/index.html #462 |
| [v2/data/arcs.js](../../../v2/data/arcs.js) | 523 | v2/index.html #448 |
| [v2/data/arcs_main.js](../../../v2/data/arcs_main.js) | 147 | v2/index.html #451 |
| [v2/data/arcs_main2.js](../../../v2/data/arcs_main2.js) | 196 | v2/index.html #452 |
| [v2/data/arcs_war.js](../../../v2/data/arcs_war.js) | 433 | v2/index.html #450 |
| [v2/data/biome.js](../../../v2/data/biome.js) | 259 | v2/index.html #520 |
| [v2/data/boon.js](../../../v2/data/boon.js) | 891 | v2/index.html #624 |
| [v2/data/calling/doctor.js](../../../v2/data/calling/doctor.js) | 1680 | v2/index.html #614 |
| [v2/data/calling/escort.js](../../../v2/data/calling/escort.js) | 832 | v2/index.html #619 |
| [v2/data/calling/farm.js](../../../v2/data/calling/farm.js) | 933 | v2/index.html #617 |
| [v2/data/calling/herb.js](../../../v2/data/calling/herb.js) | 991 | v2/index.html #615 |
| [v2/data/calling/merchant.js](../../../v2/data/calling/merchant.js) | 676 | v2/index.html #616 |
| [v2/data/calling/office.js](../../../v2/data/calling/office.js) | 518 | v2/index.html #618 |
| [v2/data/camps.js](../../../v2/data/camps.js) | 326 | v2/index.html #449, v2/index.html #783 |
| [v2/data/cast-portraits.js](../../../v2/data/cast-portraits.js) | 1047 | v2/index.html #816 |
| [v2/data/cast-wear.js](../../../v2/data/cast-wear.js) | 71 | v2/index.html #817 |
| [v2/data/chapters.js](../../../v2/data/chapters.js) | 83 | v2/index.html #453 |
| [v2/data/citywall.js](../../../v2/data/citywall.js) | 77 | v2/index.html #523 |
| [v2/data/compound.js](../../../v2/data/compound.js) | 43 | v2/index.html #526 |
| [v2/data/contact.js](../../../v2/data/contact.js) | 1558 | v2/index.html #584 |
| [v2/data/crossing.js](../../../v2/data/crossing.js) | 1502 | v2/index.html #539 |
| [v2/data/econ_story.js](../../../v2/data/econ_story.js) | 782 | v2/index.html #542 |
| [v2/data/estate.js](../../../v2/data/estate.js) | 90 | v2/index.html #548 |
| [v2/data/evfix.js](../../../v2/data/evfix.js) | 368 | v2/index.html #446 |
| [v2/data/evtax.js](../../../v2/data/evtax.js) | 70 | v2/index.html #454 |
| [v2/data/fall.js](../../../v2/data/fall.js) | 239 | v2/index.html #444 |
| [v2/data/fall_sits.js](../../../v2/data/fall_sits.js) | 1798 | v2/index.html #601 |
| [v2/data/fall_sits_sama.js](../../../v2/data/fall_sits_sama.js) | 522 | v2/index.html #602 |
| [v2/data/favor.js](../../../v2/data/favor.js) | 217 | v2/index.html #547 |
| [v2/data/forts.js](../../../v2/data/forts.js) | 329 | v2/index.html #780 |
| [v2/data/front.js](../../../v2/data/front.js) | 54 | v2/index.html #442 |
| [v2/data/front_sits.js](../../../v2/data/front_sits.js) | 1009 | v2/index.html #600 |
| [v2/data/goods.js](../../../v2/data/goods.js) | 188 | v2/index.html #541 |
| [v2/data/gyo.js](../../../v2/data/gyo.js) | 93 | v2/index.html #784 |
| [v2/data/hall/bingung.js](../../../v2/data/hall/bingung.js) | 133 | v2/index.html #574 |
| [v2/data/hall/common.js](../../../v2/data/hall/common.js) | 612 | v2/index.html #579 |
| [v2/data/hall/demon.js](../../../v2/data/hall/demon.js) | 140 | v2/index.html #570 |
| [v2/data/hall/gaibang.js](../../../v2/data/hall/gaibang.js) | 152 | v2/index.html #577 |
| [v2/data/hall/haomun.js](../../../v2/data/hall/haomun.js) | 133 | v2/index.html #576 |
| [v2/data/hall/heishui.js](../../../v2/data/hall/heishui.js) | 145 | v2/index.html #572 |
| [v2/data/hall/huashan.js](../../../v2/data/hall/huashan.js) | 840 | v2/index.html #566 |
| [v2/data/hall/jinyiwei.js](../../../v2/data/hall/jinyiwei.js) | 138 | v2/index.html #575 |
| [v2/data/hall/namgung.js](../../../v2/data/hall/namgung.js) | 143 | v2/index.html #568 |
| [v2/data/hall/nokrim.js](../../../v2/data/hall/nokrim.js) | 148 | v2/index.html #571 |
| [v2/data/hall/river.js](../../../v2/data/hall/river.js) | 138 | v2/index.html #573 |
| [v2/data/hall/shaolin.js](../../../v2/data/hall/shaolin.js) | 155 | v2/index.html #567 |
| [v2/data/hall/tang.js](../../../v2/data/hall/tang.js) | 127 | v2/index.html #569 |
| [v2/data/hall/tiejian.js](../../../v2/data/hall/tiejian.js) | 126 | v2/index.html #578 |
| [v2/data/halls.js](../../../v2/data/halls.js) | 746 | v2/index.html #782 |
| [v2/data/hear/home_a.js](../../../v2/data/hear/home_a.js) | 261 | v2/index.html #587 |
| [v2/data/hear/home_b.js](../../../v2/data/hear/home_b.js) | 248 | v2/index.html #588 |
| [v2/data/hear/home_c.js](../../../v2/data/hear/home_c.js) | 242 | v2/index.html #589 |
| [v2/data/hear/kid_a.js](../../../v2/data/hear/kid_a.js) | 84 | v2/index.html #590 |
| [v2/data/hear/kid_b.js](../../../v2/data/hear/kid_b.js) | 103 | v2/index.html #591 |
| [v2/data/hear/kid_c.js](../../../v2/data/hear/kid_c.js) | 22 | v2/index.html #592 |
| [v2/data/hear/kid_d.js](../../../v2/data/hear/kid_d.js) | 100 | v2/index.html #593 |
| [v2/data/hear/march.js](../../../v2/data/hear/march.js) | 70 | v2/index.html #594 |
| [v2/data/hear/rumor_b.js](../../../v2/data/hear/rumor_b.js) | 307 | v2/index.html #595 |
| [v2/data/hear/rumor_c.js](../../../v2/data/hear/rumor_c.js) | 237 | v2/index.html #596 |
| [v2/data/hear/rumor_d.js](../../../v2/data/hear/rumor_d.js) | 477 | v2/index.html #597 |
| [v2/data/hearsay.js](../../../v2/data/hearsay.js) | 472 | v2/index.html #586 |
| [v2/data/heir.js](../../../v2/data/heir.js) | 264 | v2/index.html #639 |
| [v2/data/homestead.js](../../../v2/data/homestead.js) | 34 | v2/index.html #549 |
| [v2/data/house_sits.js](../../../v2/data/house_sits.js) | 772 | v2/index.html #604 |
| [v2/data/houses.js](../../../v2/data/houses.js) | 32 | v2/index.html #603 |
| [v2/data/hwa_stages.js](../../../v2/data/hwa_stages.js) | 41 | v2/index.html #458 |
| [v2/data/inner.js](../../../v2/data/inner.js) | 171 | v2/index.html #621 |
| [v2/data/kidfit.js](../../../v2/data/kidfit.js) | 270 | v2/index.html #447 |
| [v2/data/land.js](../../../v2/data/land.js) | 175 | v2/index.html #518 |
| [v2/data/lead_born.js](../../../v2/data/lead_born.js) | 74 | v2/index.html #457 |
| [v2/data/leadev/dangseol.js](../../../v2/data/leadev/dangseol.js) | 4583 | v2/index.html #482 |
| [v2/data/leadev/dangseol_bit.js](../../../v2/data/leadev/dangseol_bit.js) | 1567 | v2/index.html #484 |
| [v2/data/leadev/dangseol_talk.js](../../../v2/data/leadev/dangseol_talk.js) | 1586 | v2/index.html #483 |
| [v2/data/leadev/dangsomi.js](../../../v2/data/leadev/dangsomi.js) | 5244 | v2/index.html #479 |
| [v2/data/leadev/dangsomi_bit.js](../../../v2/data/leadev/dangsomi_bit.js) | 1327 | v2/index.html #481 |
| [v2/data/leadev/dangsomi_talk.js](../../../v2/data/leadev/dangsomi_talk.js) | 2017 | v2/index.html #480 |
| [v2/data/leadev/docheongha.js](../../../v2/data/leadev/docheongha.js) | 2247 | v2/index.html #485 |
| [v2/data/leadev/docheongha_bit.js](../../../v2/data/leadev/docheongha_bit.js) | 1493 | v2/index.html #516 |
| [v2/data/leadev/docheongha_talk.js](../../../v2/data/leadev/docheongha_talk.js) | 1154 | v2/index.html #486 |
| [v2/data/leadev/docheongha_talk2.js](../../../v2/data/leadev/docheongha_talk2.js) | 568 | v2/index.html #487 |
| [v2/data/leadev/gangsoeo.js](../../../v2/data/leadev/gangsoeo.js) | 2320 | v2/index.html #512 |
| [v2/data/leadev/gangsoeo_bit.js](../../../v2/data/leadev/gangsoeo_bit.js) | 1351 | v2/index.html #514 |
| [v2/data/leadev/gangsoeo_talk.js](../../../v2/data/leadev/gangsoeo_talk.js) | 1766 | v2/index.html #513 |
| [v2/data/leadev/gwakeunseol.js](../../../v2/data/leadev/gwakeunseol.js) | 2324 | v2/index.html #509 |
| [v2/data/leadev/gwakeunseol_bit.js](../../../v2/data/leadev/gwakeunseol_bit.js) | 1660 | v2/index.html #511 |
| [v2/data/leadev/gwakeunseol_talk.js](../../../v2/data/leadev/gwakeunseol_talk.js) | 1704 | v2/index.html #510 |
| [v2/data/leadev/macheolgu.js](../../../v2/data/leadev/macheolgu.js) | 2096 | v2/index.html #498 |
| [v2/data/leadev/macheolgu_bit.js](../../../v2/data/leadev/macheolgu_bit.js) | 1549 | v2/index.html #515 |
| [v2/data/leadev/macheolgu_talk.js](../../../v2/data/leadev/macheolgu_talk.js) | 1029 | v2/index.html #499 |
| [v2/data/leadev/namgungrin.js](../../../v2/data/leadev/namgungrin.js) | 1750 | v2/index.html #495 |
| [v2/data/leadev/namgungrin_bit.js](../../../v2/data/leadev/namgungrin_bit.js) | 1647 | v2/index.html #497 |
| [v2/data/leadev/namgungrin_talk.js](../../../v2/data/leadev/namgungrin_talk.js) | 1941 | v2/index.html #496 |
| [v2/data/leadev/seolharin.js](../../../v2/data/leadev/seolharin.js) | 1973 | v2/index.html #506 |
| [v2/data/leadev/seolharin_bit.js](../../../v2/data/leadev/seolharin_bit.js) | 1755 | v2/index.html #508 |
| [v2/data/leadev/seolharin_talk.js](../../../v2/data/leadev/seolharin_talk.js) | 1731 | v2/index.html #507 |
| [v2/data/leadev/turn.js](../../../v2/data/leadev/turn.js) | 706 | v2/index.html #517 |
| [v2/data/leadev/wisocheong.js](../../../v2/data/leadev/wisocheong.js) | 3550 | v2/index.html #475 |
| [v2/data/leadev/wisocheong_bit.js](../../../v2/data/leadev/wisocheong_bit.js) | 1782 | v2/index.html #478 |
| [v2/data/leadev/wisocheong_talk.js](../../../v2/data/leadev/wisocheong_talk.js) | 860 | v2/index.html #476 |
| [v2/data/leadev/wisocheong_talk2.js](../../../v2/data/leadev/wisocheong_talk2.js) | 993 | v2/index.html #477 |
| [v2/data/leadev/wonji.js](../../../v2/data/leadev/wonji.js) | 2158 | v2/index.html #492 |
| [v2/data/leadev/wonji_bit.js](../../../v2/data/leadev/wonji_bit.js) | 1662 | v2/index.html #494 |
| [v2/data/leadev/wonji_talk.js](../../../v2/data/leadev/wonji_talk.js) | 776 | v2/index.html #493 |
| [v2/data/leadev/yayulcho.js](../../../v2/data/leadev/yayulcho.js) | 2229 | v2/index.html #500 |
| [v2/data/leadev/yayulcho_bit.js](../../../v2/data/leadev/yayulcho_bit.js) | 1912 | v2/index.html #502 |
| [v2/data/leadev/yayulcho_talk.js](../../../v2/data/leadev/yayulcho_talk.js) | 988 | v2/index.html #501 |
| [v2/data/leadev/yeomsohwa.js](../../../v2/data/leadev/yeomsohwa.js) | 1949 | v2/index.html #503 |
| [v2/data/leadev/yeomsohwa_bit.js](../../../v2/data/leadev/yeomsohwa_bit.js) | 2038 | v2/index.html #505 |
| [v2/data/leadev/yeomsohwa_talk.js](../../../v2/data/leadev/yeomsohwa_talk.js) | 1722 | v2/index.html #504 |
| [v2/data/leadev/yeonbihong.js](../../../v2/data/leadev/yeonbihong.js) | 2224 | v2/index.html #488 |
| [v2/data/leadev/yeonbihong_bit.js](../../../v2/data/leadev/yeonbihong_bit.js) | 2291 | v2/index.html #491 |
| [v2/data/leadev/yeonbihong_talk.js](../../../v2/data/leadev/yeonbihong_talk.js) | 1052 | v2/index.html #489 |
| [v2/data/leadev/yeonbihong_talk2.js](../../../v2/data/leadev/yeonbihong_talk2.js) | 729 | v2/index.html #490 |
| [v2/data/leadmini.js](../../../v2/data/leadmini.js) | 568 | v2/index.html #469 |
| [v2/data/leadmini2.js](../../../v2/data/leadmini2.js) | 581 | v2/index.html #470 |
| [v2/data/leadmini3.js](../../../v2/data/leadmini3.js) | 464 | v2/index.html #471 |
| [v2/data/leadmini4.js](../../../v2/data/leadmini4.js) | 640 | v2/index.html #472 |
| [v2/data/leadmini5.js](../../../v2/data/leadmini5.js) | 620 | v2/index.html #473 |
| [v2/data/leadmini6.js](../../../v2/data/leadmini6.js) | 992 | v2/index.html #474 |
| [v2/data/leads.js](../../../v2/data/leads.js) | 10335 | v2/index.html #438 |
| [v2/data/local.js](../../../v2/data/local.js) | 183 | v2/index.html #546 |
| [v2/data/manors.js](../../../v2/data/manors.js) | 146 | v2/index.html #781 |
| [v2/data/massif.js](../../../v2/data/massif.js) | 20 | v2/index.html #521 |
| [v2/data/milk.js](../../../v2/data/milk.js) | 156 | v2/index.html #623 |
| [v2/data/mind.js](../../../v2/data/mind.js) | 53 | v2/index.html #634 |
| [v2/data/mind_deeds.js](../../../v2/data/mind_deeds.js) | 945 | v2/index.html #635 |
| [v2/data/mind_homes.js](../../../v2/data/mind_homes.js) | 1113 | v2/index.html #636 |
| [v2/data/mind_roam.js](../../../v2/data/mind_roam.js) | 229 | v2/index.html #637 |
| [v2/data/nooks.js](../../../v2/data/nooks.js) | 428 | v2/index.html #785 |
| [v2/data/outing.js](../../../v2/data/outing.js) | 167 | v2/index.html #545 |
| [v2/data/partings.js](../../../v2/data/partings.js) | 1978 | v2/index.html #552 |
| [v2/data/peaks.js](../../../v2/data/peaks.js) | 285 | v2/index.html #524 |
| [v2/data/peers.js](../../../v2/data/peers.js) | 129 | v2/index.html #439 |
| [v2/data/people.js](../../../v2/data/people.js) | 232 | v2/index.html #437 |
| [v2/data/pill_envy.js](../../../v2/data/pill_envy.js) | 97 | v2/index.html #641 |
| [v2/data/ranges.js](../../../v2/data/ranges.js) | 312 | v2/index.html #779 |
| [v2/data/relations.js](../../../v2/data/relations.js) | 122 | v2/index.html #445 |
| [v2/data/ruin.js](../../../v2/data/ruin.js) | 29 | v2/index.html #522 |
| [v2/data/scenery.js](../../../v2/data/scenery.js) | 63 | v2/index.html #525 |
| [v2/data/season.js](../../../v2/data/season.js) | 269 | v2/index.html #580 |
| [v2/data/settle.js](../../../v2/data/settle.js) | 70 | v2/index.html #527 |
| [v2/data/side.js](../../../v2/data/side.js) | 34 | v2/index.html #441 |
| [v2/data/side/beast.js](../../../v2/data/side/beast.js) | 1190 | v2/index.html #560 |
| [v2/data/side/blame.js](../../../v2/data/side/blame.js) | 818 | v2/index.html #564 |
| [v2/data/side/drain.js](../../../v2/data/side/drain.js) | 783 | v2/index.html #562 |
| [v2/data/side/expand.js](../../../v2/data/side/expand.js) | 564 | v2/index.html #559 |
| [v2/data/side/fiend.js](../../../v2/data/side/fiend.js) | 566 | v2/index.html #558 |
| [v2/data/side/herb.js](../../../v2/data/side/herb.js) | 463 | v2/index.html #555 |
| [v2/data/side/heugun.js](../../../v2/data/side/heugun.js) | 491 | v2/index.html #554 |
| [v2/data/side/pot.js](../../../v2/data/side/pot.js) | 360 | v2/index.html #561 |
| [v2/data/side/saint.js](../../../v2/data/side/saint.js) | 982 | v2/index.html #563 |
| [v2/data/side/tie.js](../../../v2/data/side/tie.js) | 995 | v2/index.html #557 |
| [v2/data/side/tomb.js](../../../v2/data/side/tomb.js) | 566 | v2/index.html #556 |
| [v2/data/spawn.js](../../../v2/data/spawn.js) | 122 | v2/index.html #610 |
| [v2/data/tales.js](../../../v2/data/tales.js) | 180 | v2/index.html #605 |
| [v2/data/tilesect.js](../../../v2/data/tilesect.js) | 1431 | v2/index.html #777 |
| [v2/data/tilesite.js](../../../v2/data/tilesite.js) | 83 | v2/index.html #786 |
| [v2/data/townyear.js](../../../v2/data/townyear.js) | 500 | v2/index.html #599 |
| [v2/data/turning.js](../../../v2/data/turning.js) | 250 | v2/index.html #443 |
| [v2/data/units.js](../../../v2/data/units.js) | 324 | v2/index.html #778 |
| [v2/data/village.js](../../../v2/data/village.js) | 148 | v2/index.html #606 |
| [v2/data/village/a.js](../../../v2/data/village/a.js) | 324 | v2/index.html #607 |
| [v2/data/village/b.js](../../../v2/data/village/b.js) | 315 | v2/index.html #608 |
| [v2/data/village/c.js](../../../v2/data/village/c.js) | 237 | v2/index.html #609 |
| [v2/data/ways.js](../../../v2/data/ways.js) | 48 | v2/index.html #519 |
| [v2/data/where.js](../../../v2/data/where.js) | 35 | v2/index.html #598 |
| [v2/data/world.js](../../../v2/data/world.js) | 207 | v2/index.html #440 |
| [v2/data/yongbong.js](../../../v2/data/yongbong.js) | 1398 | v2/index.html #645 |
| [v2/data/yongbong_days.js](../../../v2/data/yongbong_days.js) | 1705 | v2/index.html #646 |
| [v2/data/yongbong_leads.js](../../../v2/data/yongbong_leads.js) | 374 | v2/index.html #647 |
| [v2/data/zone.js](../../../v2/data/zone.js) | 25 | v2/index.html #528 |

## 검사·생성·작업 도구

| 경로 | 줄 수 | 직접 로드한 진입점 |
| --- | --- | --- |
| [tools/README.md](../../../tools/README.md) | 32 | 직접 src 목록 없음 |
| [tools/assets/__pycache__/charfile.cpython-313.pyc](../../../tools/assets/__pycache__/charfile.cpython-313.pyc) | — | 직접 src 목록 없음 |
| [tools/assets/__pycache__/import_age_sets.cpython-313.pyc](../../../tools/assets/__pycache__/import_age_sets.cpython-313.pyc) | — | 직접 src 목록 없음 |
| [tools/assets/__pycache__/import_npc2.cpython-313.pyc](../../../tools/assets/__pycache__/import_npc2.cpython-313.pyc) | — | 직접 src 목록 없음 |
| [tools/assets/add_growth_rows.py](../../../tools/assets/add_growth_rows.py) | 26 | 직접 src 목록 없음 |
| [tools/assets/age_sets.py](../../../tools/assets/age_sets.py) | 577 | 직접 src 목록 없음 |
| [tools/assets/age_split.py](../../../tools/assets/age_split.py) | 73 | 직접 src 목록 없음 |
| [tools/assets/art_matte.py](../../../tools/assets/art_matte.py) | 28 | 직접 src 목록 없음 |
| [tools/assets/art_roster.py](../../../tools/assets/art_roster.py) | 151 | 직접 src 목록 없음 |
| [tools/assets/bg_clean.py](../../../tools/assets/bg_clean.py) | 31 | 직접 src 목록 없음 |
| [tools/assets/build_board.py](../../../tools/assets/build_board.py) | 73 | 직접 src 목록 없음 |
| [tools/assets/build_pieces.cjs](../../../tools/assets/build_pieces.cjs) | 55 | 직접 src 목록 없음 |
| [tools/assets/build_player_art.py](../../../tools/assets/build_player_art.py) | 87 | 직접 src 목록 없음 |
| [tools/assets/cast_map.py](../../../tools/assets/cast_map.py) | 46 | 직접 src 목록 없음 |
| [tools/assets/char_lossless.json](../../../tools/assets/char_lossless.json) | 1 | 직접 src 목록 없음 |
| [tools/assets/charfile.cjs](../../../tools/assets/charfile.cjs) | 9 | 직접 src 목록 없음 |
| [tools/assets/charfile.py](../../../tools/assets/charfile.py) | 65 | 직접 src 목록 없음 |
| [tools/assets/gen_art_index.js](../../../tools/assets/gen_art_index.js) | 46 | 직접 src 목록 없음 |
| [tools/assets/gen_face_graph.py](../../../tools/assets/gen_face_graph.py) | 158 | 직접 src 목록 없음 |
| [tools/assets/gen_portrait_meta.js](../../../tools/assets/gen_portrait_meta.js) | 201 | 직접 src 목록 없음 |
| [tools/assets/import_age_sets.py](../../../tools/assets/import_age_sets.py) | 169 | 직접 src 목록 없음 |
| [tools/assets/import_art.py](../../../tools/assets/import_art.py) | 147 | 직접 src 목록 없음 |
| [tools/assets/import_bgm.py](../../../tools/assets/import_bgm.py) | 48 | 직접 src 목록 없음 |
| [tools/assets/import_cast_visuals.py](../../../tools/assets/import_cast_visuals.py) | 48 | 직접 src 목록 없음 |
| [tools/assets/import_lead_outfits.py](../../../tools/assets/import_lead_outfits.py) | 75 | 직접 src 목록 없음 |
| [tools/assets/import_leads_1228.py](../../../tools/assets/import_leads_1228.py) | 83 | 직접 src 목록 없음 |
| [tools/assets/import_leads_1230.py](../../../tools/assets/import_leads_1230.py) | 66 | 직접 src 목록 없음 |
| [tools/assets/import_leads_1231.py](../../../tools/assets/import_leads_1231.py) | 101 | 직접 src 목록 없음 |
| [tools/assets/import_npc2.py](../../../tools/assets/import_npc2.py) | 63 | 직접 src 목록 없음 |
| [tools/assets/import_npc3.py](../../../tools/assets/import_npc3.py) | 60 | 직접 src 목록 없음 |
| [tools/assets/import_npc_1230.py](../../../tools/assets/import_npc_1230.py) | 46 | 직접 src 목록 없음 |
| [tools/assets/import_revived_1231.py](../../../tools/assets/import_revived_1231.py) | 74 | 직접 src 목록 없음 |
| [tools/assets/import_revived_1231b.py](../../../tools/assets/import_revived_1231b.py) | 169 | 직접 src 목록 없음 |
| [tools/assets/import_tang_art.cjs](../../../tools/assets/import_tang_art.cjs) | 5 | 직접 src 목록 없음 |
| [tools/assets/item_sheet.py](../../../tools/assets/item_sheet.py) | 70 | 직접 src 목록 없음 |
| [tools/assets/key_magenta.py](../../../tools/assets/key_magenta.py) | 32 | 직접 src 목록 없음 |
| [tools/assets/looks_grade.json](../../../tools/assets/looks_grade.json) | 475 | 직접 src 목록 없음 |
| [tools/assets/make_silhouettes.py](../../../tools/assets/make_silhouettes.py) | 14 | 직접 src 목록 없음 |
| [tools/assets/measure_figures.py](../../../tools/assets/measure_figures.py) | 39 | 직접 src 목록 없음 |
| [tools/assets/measure_heads.py](../../../tools/assets/measure_heads.py) | 58 | 직접 src 목록 없음 |
| [tools/assets/med_anchors.py](../../../tools/assets/med_anchors.py) | 43 | 직접 src 목록 없음 |
| [tools/assets/palette_swap.py](../../../tools/assets/palette_swap.py) | 128 | 직접 src 목록 없음 |
| [tools/assets/piece_age.json](../../../tools/assets/piece_age.json) | 664 | 직접 src 목록 없음 |
| [tools/assets/piece_color.py](../../../tools/assets/piece_color.py) | 39 | 직접 src 목록 없음 |
| [tools/assets/piece_colors.json](../../../tools/assets/piece_colors.json) | 3292 | 직접 src 목록 없음 |
| [tools/assets/piece_fix.json](../../../tools/assets/piece_fix.json) | 106 | 직접 src 목록 없음 |
| [tools/assets/piece_hair.js](../../../tools/assets/piece_hair.js) | 25 | 직접 src 목록 없음 |
| [tools/assets/piece_hair.txt](../../../tools/assets/piece_hair.txt) | 242 | 직접 src 목록 없음 |
| [tools/assets/piece_hat.json](../../../tools/assets/piece_hat.json) | 95 | 직접 src 목록 없음 |
| [tools/assets/piece_named.js](../../../tools/assets/piece_named.js) | 192 | 직접 src 목록 없음 |
| [tools/assets/piece_spec.js](../../../tools/assets/piece_spec.js) | 124 | 직접 src 목록 없음 |
| [tools/assets/style_sheet.py](../../../tools/assets/style_sheet.py) | 12 | 직접 src 목록 없음 |
| [tools/assets/train_clean.py](../../../tools/assets/train_clean.py) | 24 | 직접 src 목록 없음 |
| [tools/audits/audit_arts.js](../../../tools/audits/audit_arts.js) | 46 | 직접 src 목록 없음 |
| [tools/audits/audit_choices.js](../../../tools/audits/audit_choices.js) | 53 | 직접 src 목록 없음 |
| [tools/audits/audit_civil.js](../../../tools/audits/audit_civil.js) | 41 | 직접 src 목록 없음 |
| [tools/audits/audit_combat_six.cjs](../../../tools/audits/audit_combat_six.cjs) | 8 | 직접 src 목록 없음 |
| [tools/audits/audit_death.js](../../../tools/audits/audit_death.js) | 38 | 직접 src 목록 없음 |
| [tools/audits/audit_events_static.js](../../../tools/audits/audit_events_static.js) | 33 | 직접 src 목록 없음 |
| [tools/audits/audit_face_aging.js](../../../tools/audits/audit_face_aging.js) | 128 | 직접 src 목록 없음 |
| [tools/audits/audit_faction_faces.js](../../../tools/audits/audit_faction_faces.js) | 27 | 직접 src 목록 없음 |
| [tools/audits/audit_fixed_choices.js](../../../tools/audits/audit_fixed_choices.js) | 36 | 직접 src 목록 없음 |
| [tools/audits/audit_force.js](../../../tools/audits/audit_force.js) | 83 | 직접 src 목록 없음 |
| [tools/audits/audit_interrupt.js](../../../tools/audits/audit_interrupt.js) | 82 | 직접 src 목록 없음 |
| [tools/audits/audit_member.js](../../../tools/audits/audit_member.js) | 40 | 직접 src 목록 없음 |
| [tools/audits/audit_npc_faces.js](../../../tools/audits/audit_npc_faces.js) | 116 | 직접 src 목록 없음 |
| [tools/audits/audit_npc_realm.js](../../../tools/audits/audit_npc_realm.js) | 27 | 직접 src 목록 없음 |
| [tools/audits/audit_opts.js](../../../tools/audits/audit_opts.js) | 61 | 직접 src 목록 없음 |
| [tools/audits/audit_pills.cjs](../../../tools/audits/audit_pills.cjs) | 63 | 직접 src 목록 없음 |
| [tools/audits/audit_pungmo.js](../../../tools/audits/audit_pungmo.js) | 33 | 직접 src 목록 없음 |
| [tools/audits/audit_qa1222.cjs](../../../tools/audits/audit_qa1222.cjs) | 112 | 직접 src 목록 없음 |
| [tools/audits/audit_romance.js](../../../tools/audits/audit_romance.js) | 87 | 직접 src 목록 없음 |
| [tools/audits/audit_sect_ages.js](../../../tools/audits/audit_sect_ages.js) | 31 | 직접 src 목록 없음 |
| [tools/audits/audit_standing.cjs](../../../tools/audits/audit_standing.cjs) | 64 | 직접 src 목록 없음 |
| [tools/audits/audit_tang_events.py](../../../tools/audits/audit_tang_events.py) | 19 | 직접 src 목록 없음 |
| [tools/audits/audit_top_arts.js](../../../tools/audits/audit_top_arts.js) | 33 | 직접 src 목록 없음 |
| [tools/audits/audit_traits.js](../../../tools/audits/audit_traits.js) | 39 | 직접 src 목록 없음 |
| [tools/audits/audit_war_flow.js](../../../tools/audits/audit_war_flow.js) | 86 | 직접 src 목록 없음 |
| [tools/audits/face_audit/color.js](../../../tools/audits/face_audit/color.js) | 36 | 직접 src 목록 없음 |
| [tools/audits/face_audit/growth.js](../../../tools/audits/face_audit/growth.js) | 13 | 직접 src 목록 없음 |
| [tools/audits/face_audit/lives.js](../../../tools/audits/face_audit/lives.js) | 15 | 직접 src 목록 없음 |
| [tools/audits/face_audit/merge.js](../../../tools/audits/face_audit/merge.js) | 4 | 직접 src 목록 없음 |
| [tools/audits/face_audit/mis.js](../../../tools/audits/face_audit/mis.js) | 12 | 직접 src 목록 없음 |
| [tools/audits/face_audit/need.js](../../../tools/audits/face_audit/need.js) | 15 | 직접 src 목록 없음 |
| [tools/audits/face_audit/pairs.js](../../../tools/audits/face_audit/pairs.js) | 12 | 직접 src 목록 없음 |
| [tools/audits/face_audit/people.py](../../../tools/audits/face_audit/people.py) | 13 | 직접 src 목록 없음 |
| [tools/audits/face_audit/roles.js](../../../tools/audits/face_audit/roles.js) | 7 | 직접 src 목록 없음 |
| [tools/audits/face_audit/sheet.py](../../../tools/audits/face_audit/sheet.py) | 26 | 직접 src 목록 없음 |
| [tools/audits/trait.cjs](../../../tools/audits/trait.cjs) | 34 | 직접 src 목록 없음 |
| [tools/build_knowledge_base.py](../../../tools/build_knowledge_base.py) | 316 | 직접 src 목록 없음 |
| [tools/checks/check_account.cjs](../../../tools/checks/check_account.cjs) | 27 | 직접 src 목록 없음 |
| [tools/checks/check_actdeep.cjs](../../../tools/checks/check_actdeep.cjs) | 55 | 직접 src 목록 없음 |
| [tools/checks/check_adept.cjs](../../../tools/checks/check_adept.cjs) | 36 | 직접 src 목록 없음 |
| [tools/checks/check_alpwalk.cjs](../../../tools/checks/check_alpwalk.cjs) | 13 | 직접 src 목록 없음 |
| [tools/checks/check_anchors.js](../../../tools/checks/check_anchors.js) | 71 | 직접 src 목록 없음 |
| [tools/checks/check_art_identity.cjs](../../../tools/checks/check_art_identity.cjs) | 36 | 직접 src 목록 없음 |
| [tools/checks/check_artworth.cjs](../../../tools/checks/check_artworth.cjs) | 47 | 직접 src 목록 없음 |
| [tools/checks/check_auto_policy.cjs](../../../tools/checks/check_auto_policy.cjs) | 16 | 직접 src 목록 없음 |
| [tools/checks/check_beasts.cjs](../../../tools/checks/check_beasts.cjs) | 30 | 직접 src 목록 없음 |
| [tools/checks/check_body_realm.cjs](../../../tools/checks/check_body_realm.cjs) | 29 | 직접 src 목록 없음 |
| [tools/checks/check_bonds_view.js](../../../tools/checks/check_bonds_view.js) | 49 | 직접 src 목록 없음 |
| [tools/checks/check_bout_status.cjs](../../../tools/checks/check_bout_status.cjs) | 149 | 직접 src 목록 없음 |
| [tools/checks/check_buildart.cjs](../../../tools/checks/check_buildart.cjs) | 94 | 직접 src 목록 없음 |
| [tools/checks/check_calling.cjs](../../../tools/checks/check_calling.cjs) | 43 | 직접 src 목록 없음 |
| [tools/checks/check_cast_visuals.cjs](../../../tools/checks/check_cast_visuals.cjs) | 63 | 직접 src 목록 없음 |
| [tools/checks/check_cast_wear.cjs](../../../tools/checks/check_cast_wear.cjs) | 45 | 직접 src 목록 없음 |
| [tools/checks/check_checkpoint.cjs](../../../tools/checks/check_checkpoint.cjs) | 23 | 직접 src 목록 없음 |
| [tools/checks/check_circle.js](../../../tools/checks/check_circle.js) | 131 | 직접 src 목록 없음 |
| [tools/checks/check_coherence.js](../../../tools/checks/check_coherence.js) | 156 | 직접 src 목록 없음 |
| [tools/checks/check_combat_moves.cjs](../../../tools/checks/check_combat_moves.cjs) | 68 | 직접 src 목록 없음 |
| [tools/checks/check_come.cjs](../../../tools/checks/check_come.cjs) | 26 | 직접 src 목록 없음 |
| [tools/checks/check_contact.cjs](../../../tools/checks/check_contact.cjs) | 42 | 직접 src 목록 없음 |
| [tools/checks/check_continuity.cjs](../../../tools/checks/check_continuity.cjs) | 42 | 직접 src 목록 없음 |
| [tools/checks/check_contradictions.cjs](../../../tools/checks/check_contradictions.cjs) | 57 | 직접 src 목록 없음 |
| [tools/checks/check_crossing.cjs](../../../tools/checks/check_crossing.cjs) | 28 | 직접 src 목록 없음 |
| [tools/checks/check_depth.js](../../../tools/checks/check_depth.js) | 46 | 직접 src 목록 없음 |
| [tools/checks/check_draw.cjs](../../../tools/checks/check_draw.cjs) | 47 | 직접 src 목록 없음 |
| [tools/checks/check_duel_affinity.cjs](../../../tools/checks/check_duel_affinity.cjs) | 72 | 직접 src 목록 없음 |
| [tools/checks/check_economy.cjs](../../../tools/checks/check_economy.cjs) | 120 | 직접 src 목록 없음 |
| [tools/checks/check_editorial.cjs](../../../tools/checks/check_editorial.cjs) | 59 | 직접 src 목록 없음 |
| [tools/checks/check_endarcs.js](../../../tools/checks/check_endarcs.js) | 96 | 직접 src 목록 없음 |
| [tools/checks/check_energy.cjs](../../../tools/checks/check_energy.cjs) | 62 | 직접 src 목록 없음 |
| [tools/checks/check_estate.cjs](../../../tools/checks/check_estate.cjs) | 22 | 직접 src 목록 없음 |
| [tools/checks/check_event_branches.js](../../../tools/checks/check_event_branches.js) | 165 | 직접 src 목록 없음 |
| [tools/checks/check_event_expansion.cjs](../../../tools/checks/check_event_expansion.cjs) | 89 | 직접 src 목록 없음 |
| [tools/checks/check_evledger.cjs](../../../tools/checks/check_evledger.cjs) | 61 | 직접 src 목록 없음 |
| [tools/checks/check_fall.cjs](../../../tools/checks/check_fall.cjs) | 32 | 직접 src 목록 없음 |
| [tools/checks/check_fall_life.cjs](../../../tools/checks/check_fall_life.cjs) | 20 | 직접 src 목록 없음 |
| [tools/checks/check_fall_sits.cjs](../../../tools/checks/check_fall_sits.cjs) | 55 | 직접 src 목록 없음 |
| [tools/checks/check_family_economy.js](../../../tools/checks/check_family_economy.js) | 78 | 직접 src 목록 없음 |
| [tools/checks/check_family_presence.cjs](../../../tools/checks/check_family_presence.cjs) | 19 | 직접 src 목록 없음 |
| [tools/checks/check_fences.cjs](../../../tools/checks/check_fences.cjs) | 16 | 직접 src 목록 없음 |
| [tools/checks/check_fight_realm.js](../../../tools/checks/check_fight_realm.js) | 56 | 직접 src 목록 없음 |
| [tools/checks/check_fit_events.js](../../../tools/checks/check_fit_events.js) | 79 | 직접 src 목록 없음 |
| [tools/checks/check_flow.js](../../../tools/checks/check_flow.js) | 87 | 직접 src 목록 없음 |
| [tools/checks/check_foes.cjs](../../../tools/checks/check_foes.cjs) | 29 | 직접 src 목록 없음 |
| [tools/checks/check_force_pledge.cjs](../../../tools/checks/check_force_pledge.cjs) | 15 | 직접 src 목록 없음 |
| [tools/checks/check_front.cjs](../../../tools/checks/check_front.cjs) | 40 | 직접 src 목록 없음 |
| [tools/checks/check_frontev.cjs](../../../tools/checks/check_frontev.cjs) | 28 | 직접 src 목록 없음 |
| [tools/checks/check_gate.cjs](../../../tools/checks/check_gate.cjs) | 27 | 직접 src 목록 없음 |
| [tools/checks/check_growth.cjs](../../../tools/checks/check_growth.cjs) | 125 | 직접 src 목록 없음 |
| [tools/checks/check_homemap.cjs](../../../tools/checks/check_homemap.cjs) | 30 | 직접 src 목록 없음 |
| [tools/checks/check_house.cjs](../../../tools/checks/check_house.cjs) | 27 | 직접 src 목록 없음 |
| [tools/checks/check_house.js](../../../tools/checks/check_house.js) | 58 | 직접 src 목록 없음 |
| [tools/checks/check_hyeongyeong.cjs](../../../tools/checks/check_hyeongyeong.cjs) | 23 | 직접 src 목록 없음 |
| [tools/checks/check_initial_realms.js](../../../tools/checks/check_initial_realms.js) | 21 | 직접 src 목록 없음 |
| [tools/checks/check_item_art.js](../../../tools/checks/check_item_art.js) | 19 | 직접 src 목록 없음 |
| [tools/checks/check_jianghu_scenes.cjs](../../../tools/checks/check_jianghu_scenes.cjs) | 46 | 직접 src 목록 없음 |
| [tools/checks/check_jobs.cjs](../../../tools/checks/check_jobs.cjs) | 23 | 직접 src 목록 없음 |
| [tools/checks/check_journey.cjs](../../../tools/checks/check_journey.cjs) | 30 | 직접 src 목록 없음 |
| [tools/checks/check_land.cjs](../../../tools/checks/check_land.cjs) | 64 | 직접 src 목록 없음 |
| [tools/checks/check_lead_born.cjs](../../../tools/checks/check_lead_born.cjs) | 46 | 직접 src 목록 없음 |
| [tools/checks/check_lead_events.cjs](../../../tools/checks/check_lead_events.cjs) | 99 | 직접 src 목록 없음 |
| [tools/checks/check_legacy.cjs](../../../tools/checks/check_legacy.cjs) | 19 | 직접 src 목록 없음 |
| [tools/checks/check_life_order.cjs](../../../tools/checks/check_life_order.cjs) | 30 | 직접 src 목록 없음 |
| [tools/checks/check_life_titles.cjs](../../../tools/checks/check_life_titles.cjs) | 525 | 직접 src 목록 없음 |
| [tools/checks/check_linebook.js](../../../tools/checks/check_linebook.js) | 44 | 직접 src 목록 없음 |
| [tools/checks/check_local.cjs](../../../tools/checks/check_local.cjs) | 49 | 직접 src 목록 없음 |
| [tools/checks/check_madness.js](../../../tools/checks/check_madness.js) | 60 | 직접 src 목록 없음 |
| [tools/checks/check_main_arcs.cjs](../../../tools/checks/check_main_arcs.cjs) | 58 | 직접 src 목록 없음 |
| [tools/checks/check_marks.cjs](../../../tools/checks/check_marks.cjs) | 15 | 직접 src 목록 없음 |
| [tools/checks/check_masters.cjs](../../../tools/checks/check_masters.cjs) | 43 | 직접 src 목록 없음 |
| [tools/checks/check_means.cjs](../../../tools/checks/check_means.cjs) | 38 | 직접 src 목록 없음 |
| [tools/checks/check_mentor.cjs](../../../tools/checks/check_mentor.cjs) | 50 | 직접 src 목록 없음 |
| [tools/checks/check_mind.cjs](../../../tools/checks/check_mind.cjs) | 84 | 직접 src 목록 없음 |
| [tools/checks/check_music.cjs](../../../tools/checks/check_music.cjs) | 29 | 직접 src 목록 없음 |
| [tools/checks/check_named.js](../../../tools/checks/check_named.js) | 28 | 직접 src 목록 없음 |
| [tools/checks/check_nature.cjs](../../../tools/checks/check_nature.cjs) | 52 | 직접 src 목록 없음 |
| [tools/checks/check_new_text.cjs](../../../tools/checks/check_new_text.cjs) | 19 | 직접 src 목록 없음 |
| [tools/checks/check_npc_chat.cjs](../../../tools/checks/check_npc_chat.cjs) | 49 | 직접 src 목록 없음 |
| [tools/checks/check_npc_seat.js](../../../tools/checks/check_npc_seat.js) | 19 | 직접 src 목록 없음 |
| [tools/checks/check_npc_voice.cjs](../../../tools/checks/check_npc_voice.cjs) | 70 | 직접 src 목록 없음 |
| [tools/checks/check_old_save.cjs](../../../tools/checks/check_old_save.cjs) | 9 | 직접 src 목록 없음 |
| [tools/checks/check_ordeal.cjs](../../../tools/checks/check_ordeal.cjs) | 49 | 직접 src 목록 없음 |
| [tools/checks/check_partings.cjs](../../../tools/checks/check_partings.cjs) | 55 | 직접 src 목록 없음 |
| [tools/checks/check_people_traits.cjs](../../../tools/checks/check_people_traits.cjs) | 28 | 직접 src 목록 없음 |
| [tools/checks/check_peril.js](../../../tools/checks/check_peril.js) | 57 | 직접 src 목록 없음 |
| [tools/checks/check_piece_house.cjs](../../../tools/checks/check_piece_house.cjs) | 33 | 직접 src 목록 없음 |
| [tools/checks/check_pill_absorb.js](../../../tools/checks/check_pill_absorb.js) | 42 | 직접 src 목록 없음 |
| [tools/checks/check_portraits.js](../../../tools/checks/check_portraits.js) | 465 | 직접 src 목록 없음 |
| [tools/checks/check_qinature.cjs](../../../tools/checks/check_qinature.cjs) | 16 | 직접 src 목록 없음 |
| [tools/checks/check_random.cjs](../../../tools/checks/check_random.cjs) | 27 | 직접 src 목록 없음 |
| [tools/checks/check_realm_progression.js](../../../tools/checks/check_realm_progression.js) | 151 | 직접 src 목록 없음 |
| [tools/checks/check_rooms.cjs](../../../tools/checks/check_rooms.cjs) | 43 | 직접 src 목록 없음 |
| [tools/checks/check_rules.cjs](../../../tools/checks/check_rules.cjs) | 67 | 직접 src 목록 없음 |
| [tools/checks/check_scene.js](../../../tools/checks/check_scene.js) | 23 | 직접 src 목록 없음 |
| [tools/checks/check_scene_flow.cjs](../../../tools/checks/check_scene_flow.cjs) | 95 | 직접 src 목록 없음 |
| [tools/checks/check_scene_lines.js](../../../tools/checks/check_scene_lines.js) | 19 | 직접 src 목록 없음 |
| [tools/checks/check_scenes.js](../../../tools/checks/check_scenes.js) | 47 | 직접 src 목록 없음 |
| [tools/checks/check_self.cjs](../../../tools/checks/check_self.cjs) | 58 | 직접 src 목록 없음 |
| [tools/checks/check_side.cjs](../../../tools/checks/check_side.cjs) | 48 | 직접 src 목록 없음 |
| [tools/checks/check_sole_art.cjs](../../../tools/checks/check_sole_art.cjs) | 27 | 직접 src 목록 없음 |
| [tools/checks/check_spawn.cjs](../../../tools/checks/check_spawn.cjs) | 19 | 직접 src 목록 없음 |
| [tools/checks/check_speech.js](../../../tools/checks/check_speech.js) | 51 | 직접 src 목록 없음 |
| [tools/checks/check_startup.js](../../../tools/checks/check_startup.js) | 47 | 직접 src 목록 없음 |
| [tools/checks/check_statuses.cjs](../../../tools/checks/check_statuses.cjs) | 868 | 직접 src 목록 없음 |
| [tools/checks/check_story.js](../../../tools/checks/check_story.js) | 108 | 직접 src 목록 없음 |
| [tools/checks/check_succession.cjs](../../../tools/checks/check_succession.cjs) | 41 | 직접 src 목록 없음 |
| [tools/checks/check_tales.cjs](../../../tools/checks/check_tales.cjs) | 17 | 직접 src 목록 없음 |
| [tools/checks/check_talk.js](../../../tools/checks/check_talk.js) | 50 | 직접 src 목록 없음 |
| [tools/checks/check_tang_visuals.cjs](../../../tools/checks/check_tang_visuals.cjs) | 6 | 직접 src 목록 없음 |
| [tools/checks/check_tilecity.cjs](../../../tools/checks/check_tilecity.cjs) | 121 | 직접 src 목록 없음 |
| [tools/checks/check_tone.cjs](../../../tools/checks/check_tone.cjs) | 29 | 직접 src 목록 없음 |
| [tools/checks/check_tournaments.cjs](../../../tools/checks/check_tournaments.cjs) | 297 | 직접 src 목록 없음 |
| [tools/checks/check_trait_keys.js](../../../tools/checks/check_trait_keys.js) | 41 | 직접 src 목록 없음 |
| [tools/checks/check_trifle.cjs](../../../tools/checks/check_trifle.cjs) | 24 | 직접 src 목록 없음 |
| [tools/checks/check_trophy.cjs](../../../tools/checks/check_trophy.cjs) | 7 | 직접 src 목록 없음 |
| [tools/checks/check_turning.cjs](../../../tools/checks/check_turning.cjs) | 40 | 직접 src 목록 없음 |
| [tools/checks/check_v4ds.cjs](../../../tools/checks/check_v4ds.cjs) | 17 | 직접 src 목록 없음 |
| [tools/checks/check_v4even.cjs](../../../tools/checks/check_v4even.cjs) | 53 | 직접 src 목록 없음 |
| [tools/checks/check_v4known.cjs](../../../tools/checks/check_v4known.cjs) | 35 | 직접 src 목록 없음 |
| [tools/checks/check_v4mood.cjs](../../../tools/checks/check_v4mood.cjs) | 37 | 직접 src 목록 없음 |
| [tools/checks/check_v4rank.cjs](../../../tools/checks/check_v4rank.cjs) | 38 | 직접 src 목록 없음 |
| [tools/checks/check_v4say.cjs](../../../tools/checks/check_v4say.cjs) | 24 | 직접 src 목록 없음 |
| [tools/checks/check_v4scene.cjs](../../../tools/checks/check_v4scene.cjs) | 67 | 직접 src 목록 없음 |
| [tools/checks/check_v4seat.cjs](../../../tools/checks/check_v4seat.cjs) | 14 | 직접 src 목록 없음 |
| [tools/checks/check_v4talk.cjs](../../../tools/checks/check_v4talk.cjs) | 42 | 직접 src 목록 없음 |
| [tools/checks/check_v4trace.cjs](../../../tools/checks/check_v4trace.cjs) | 47 | 직접 src 목록 없음 |
| [tools/checks/check_v4view.cjs](../../../tools/checks/check_v4view.cjs) | 33 | 직접 src 목록 없음 |
| [tools/checks/check_v4walk.cjs](../../../tools/checks/check_v4walk.cjs) | 25 | 직접 src 목록 없음 |
| [tools/checks/check_village.cjs](../../../tools/checks/check_village.cjs) | 27 | 직접 src 목록 없음 |
| [tools/checks/check_war.js](../../../tools/checks/check_war.js) | 70 | 직접 src 목록 없음 |
| [tools/checks/check_war_seats.cjs](../../../tools/checks/check_war_seats.cjs) | 39 | 직접 src 목록 없음 |
| [tools/checks/check_when.cjs](../../../tools/checks/check_when.cjs) | 28 | 직접 src 목록 없음 |
| [tools/checks/check_when_words.cjs](../../../tools/checks/check_when_words.cjs) | 9 | 직접 src 목록 없음 |
| [tools/checks/check_worldevents.js](../../../tools/checks/check_worldevents.js) | 94 | 직접 src 목록 없음 |
| [tools/checks/check_yardgates.cjs](../../../tools/checks/check_yardgates.cjs) | 12 | 직접 src 목록 없음 |
| [tools/checks/check_yards.cjs](../../../tools/checks/check_yards.cjs) | 20 | 직접 src 목록 없음 |
| [tools/checks/check_young.cjs](../../../tools/checks/check_young.cjs) | 37 | 직접 src 목록 없음 |
| [tools/checks/check_zone.cjs](../../../tools/checks/check_zone.cjs) | 34 | 직접 src 목록 없음 |
| [tools/checks/random-baseline.json](../../../tools/checks/random-baseline.json) | 146 | 직접 src 목록 없음 |
| [tools/checks/regress.js](../../../tools/checks/regress.js) | 71 | 직접 src 목록 없음 |
| [tools/checks/rp_check.js](../../../tools/checks/rp_check.js) | 96 | 직접 src 목록 없음 |
| [tools/checks/rules-baseline.json](../../../tools/checks/rules-baseline.json) | 194 | 직접 src 목록 없음 |
| [tools/checks/suite.json](../../../tools/checks/suite.json) | 163 | 직접 src 목록 없음 |
| [tools/checks/test_v3.js](../../../tools/checks/test_v3.js) | 672 | 직접 src 목록 없음 |
| [tools/checks/v2_gate.js](../../../tools/checks/v2_gate.js) | 181 | 직접 src 목록 없음 |
| [tools/checks/worldgen_check.js](../../../tools/checks/worldgen_check.js) | 45 | 직접 src 목록 없음 |
| [tools/checks/worldmap_check.js](../../../tools/checks/worldmap_check.js) | 42 | 직접 src 목록 없음 |
| [tools/generators/gen_arts.js](../../../tools/generators/gen_arts.js) | 503 | 직접 src 목록 없음 |
| [tools/generators/gen_canon.js](../../../tools/generators/gen_canon.js) | 103 | 직접 src 목록 없음 |
| [tools/generators/gen_careers.js](../../../tools/generators/gen_careers.js) | 141 | 직접 src 목록 없음 |
| [tools/generators/gen_cast_prompts.py](../../../tools/generators/gen_cast_prompts.py) | 121 | 직접 src 목록 없음 |
| [tools/generators/gen_combat_world.cjs](../../../tools/generators/gen_combat_world.cjs) | 212 | 직접 src 목록 없음 |
| [tools/generators/gen_fac2_prompts.py](../../../tools/generators/gen_fac2_prompts.py) | 78 | 직접 src 목록 없음 |
| [tools/generators/gen_genre_prompts.js](../../../tools/generators/gen_genre_prompts.js) | 48 | 직접 src 목록 없음 |
| [tools/generators/gen_more_prompts.py](../../../tools/generators/gen_more_prompts.py) | 41 | 직접 src 목록 없음 |
| [tools/generators/gen_origins.js](../../../tools/generators/gen_origins.js) | 123 | 직접 src 목록 없음 |
| [tools/generators/gen_places.js](../../../tools/generators/gen_places.js) | 358 | 직접 src 목록 없음 |
| [tools/generators/gen_traits.js](../../../tools/generators/gen_traits.js) | 233 | 직접 src 목록 없음 |
| [tools/generators/gen_trifle.cjs](../../../tools/generators/gen_trifle.cjs) | 38 | 직접 src 목록 없음 |
| [tools/generators/gen_v2_cast_prompts.py](../../../tools/generators/gen_v2_cast_prompts.py) | 363 | 직접 src 목록 없음 |
| [tools/generators/gen_variant_prompts.py](../../../tools/generators/gen_variant_prompts.py) | 70 | 직접 src 목록 없음 |
| [tools/generators/hand_tags.js](../../../tools/generators/hand_tags.js) | 58 | 직접 src 목록 없음 |
| [tools/generators/reserve_art_names.js](../../../tools/generators/reserve_art_names.js) | 64 | 직접 src 목록 없음 |
| [tools/generators/scene_kinds.js](../../../tools/generators/scene_kinds.js) | 26 | 직접 src 목록 없음 |
| [tools/generators/strike_fx/proto.py](../../../tools/generators/strike_fx/proto.py) | 147 | 직접 src 목록 없음 |
| [tools/generators/strike_fx/sfx.js](../../../tools/generators/strike_fx/sfx.js) | 49 | 직접 src 목록 없음 |
| [tools/generators/strike_fx/veil.py](../../../tools/generators/strike_fx/veil.py) | 74 | 직접 src 목록 없음 |
| [tools/generators/tag_tone.js](../../../tools/generators/tag_tone.js) | 71 | 직접 src 목록 없음 |
| [tools/generators/tpl_classify.js](../../../tools/generators/tpl_classify.js) | 36 | 직접 src 목록 없음 |
| [tools/generators/v2_build_people.py](../../../tools/generators/v2_build_people.py) | 190 | 직접 src 목록 없음 |
| [tools/generators/v2_leads_doc.js](../../../tools/generators/v2_leads_doc.js) | 91 | 직접 src 목록 없음 |
| [tools/legacy/README.md](../../../tools/legacy/README.md) | 3 | 직접 src 목록 없음 |
| [tools/legacy/p1_check2.js](../../../tools/legacy/p1_check2.js) | 27 | 직접 src 목록 없음 |
| [tools/legacy/p1_check3.js](../../../tools/legacy/p1_check3.js) | 61 | 직접 src 목록 없음 |
| [tools/legacy/p2_sim.js](../../../tools/legacy/p2_sim.js) | 107 | 직접 src 목록 없음 |
| [tools/legacy/p3_check.js](../../../tools/legacy/p3_check.js) | 68 | 직접 src 목록 없음 |
| [tools/legacy/p5_sim.js](../../../tools/legacy/p5_sim.js) | 79 | 직접 src 목록 없음 |
| [tools/legacy/p6_sim.js](../../../tools/legacy/p6_sim.js) | 71 | 직접 src 목록 없음 |
| [tools/legacy/p7_sim.js](../../../tools/legacy/p7_sim.js) | 104 | 직접 src 목록 없음 |
| [tools/lib/base_scripts.html](../../../tools/lib/base_scripts.html) | 352 | 직접 src 목록 없음 |
| [tools/lib/draw_lib.cjs](../../../tools/lib/draw_lib.cjs) | 58 | 직접 src 목록 없음 |
| [tools/lib/life_copy.cjs](../../../tools/lib/life_copy.cjs) | 20 | 직접 src 목록 없음 |
| [tools/lib/life_lint.js](../../../tools/lib/life_lint.js) | 59 | 직접 src 목록 없음 |
| [tools/lib/slots.js](../../../tools/lib/slots.js) | 36 | 직접 src 목록 없음 |
| [tools/lib/split.cjs](../../../tools/lib/split.cjs) | 39 | 직접 src 목록 없음 |
| [tools/maintenance/build_site.py](../../../tools/maintenance/build_site.py) | 68 | 직접 src 목록 없음 |
| [tools/maintenance/check_repository.py](../../../tools/maintenance/check_repository.py) | 77 | 직접 src 목록 없음 |
| [tools/maintenance/choice_gaps.cjs](../../../tools/maintenance/choice_gaps.cjs) | 28 | 직접 src 목록 없음 |
| [tools/maintenance/fix_linebook.py](../../../tools/maintenance/fix_linebook.py) | 9 | 직접 src 목록 없음 |
| [tools/maintenance/stamp.js](../../../tools/maintenance/stamp.js) | 12 | 직접 src 목록 없음 |
| [tools/metrics/_sitscan.js](../../../tools/metrics/_sitscan.js) | 18 | 직접 src 목록 없음 |
| [tools/metrics/arc_freq.js](../../../tools/metrics/arc_freq.js) | 36 | 직접 src 목록 없음 |
| [tools/metrics/count_choice_use.cjs](../../../tools/metrics/count_choice_use.cjs) | 14 | 직접 src 목록 없음 |
| [tools/metrics/count_draw.cjs](../../../tools/metrics/count_draw.cjs) | 10 | 직접 src 목록 없음 |
| [tools/metrics/count_short.js](../../../tools/metrics/count_short.js) | 35 | 직접 src 목록 없음 |
| [tools/metrics/dead_probe.js](../../../tools/metrics/dead_probe.js) | 12 | 직접 src 목록 없음 |
| [tools/metrics/econ_measure.cjs](../../../tools/metrics/econ_measure.cjs) | 36 | 직접 src 목록 없음 |
| [tools/metrics/end3_freq.js](../../../tools/metrics/end3_freq.js) | 25 | 직접 src 목록 없음 |
| [tools/metrics/foe_audit.js](../../../tools/metrics/foe_audit.js) | 8 | 직접 src 목록 없음 |
| [tools/metrics/list_missing_outcomes.js](../../../tools/metrics/list_missing_outcomes.js) | 29 | 직접 src 목록 없음 |
| [tools/metrics/lv_stat.js](../../../tools/metrics/lv_stat.js) | 36 | 직접 src 목록 없음 |
| [tools/metrics/measure_depth.js](../../../tools/metrics/measure_depth.js) | 17 | 직접 src 목록 없음 |
| [tools/metrics/measure_duel_worth.cjs](../../../tools/metrics/measure_duel_worth.cjs) | 17 | 직접 src 목록 없음 |
| [tools/metrics/measure_evledger.cjs](../../../tools/metrics/measure_evledger.cjs) | 12 | 직접 src 목록 없음 |
| [tools/metrics/measure_foundation.cjs](../../../tools/metrics/measure_foundation.cjs) | 3 | 직접 src 목록 없음 |
| [tools/metrics/measure_mentor.cjs](../../../tools/metrics/measure_mentor.cjs) | 48 | 직접 src 목록 없음 |
| [tools/metrics/measure_npc_talk.cjs](../../../tools/metrics/measure_npc_talk.cjs) | 26 | 직접 src 목록 없음 |
| [tools/metrics/measure_pieces.cjs](../../../tools/metrics/measure_pieces.cjs) | 23 | 직접 src 목록 없음 |
| [tools/metrics/measure_scene_freq.cjs](../../../tools/metrics/measure_scene_freq.cjs) | 13 | 직접 src 목록 없음 |
| [tools/metrics/measure_state_diff.cjs](../../../tools/metrics/measure_state_diff.cjs) | 86 | 직접 src 목록 없음 |
| [tools/metrics/measure_talent.js](../../../tools/metrics/measure_talent.js) | 47 | 직접 src 목록 없음 |
| [tools/metrics/measure_trait_impact.js](../../../tools/metrics/measure_trait_impact.js) | 33 | 직접 src 목록 없음 |
| [tools/metrics/measure_traits.js](../../../tools/metrics/measure_traits.js) | 43 | 직접 src 목록 없음 |
| [tools/metrics/overhaul_measure.cjs](../../../tools/metrics/overhaul_measure.cjs) | 47 | 직접 src 목록 없음 |
| [tools/metrics/p17_measure.js](../../../tools/metrics/p17_measure.js) | 57 | 직접 src 목록 없음 |
| [tools/metrics/rp_four.js](../../../tools/metrics/rp_four.js) | 15 | 직접 src 목록 없음 |
| [tools/metrics/rp_probe.js](../../../tools/metrics/rp_probe.js) | 38 | 직접 src 목록 없음 |
| [tools/metrics/rp_stat.js](../../../tools/metrics/rp_stat.js) | 46 | 직접 src 목록 없음 |
| [tools/metrics/show_art_seats.js](../../../tools/metrics/show_art_seats.js) | 24 | 직접 src 목록 없음 |
| [tools/metrics/show_speaker.cjs](../../../tools/metrics/show_speaker.cjs) | 24 | 직접 src 목록 없음 |
| [tools/metrics/show_v2_adjacent.js](../../../tools/metrics/show_v2_adjacent.js) | 43 | 직접 src 목록 없음 |
| [tools/metrics/v2_events.js](../../../tools/metrics/v2_events.js) | 36 | 직접 src 목록 없음 |
| [tools/metrics/v2_mainstream.js](../../../tools/metrics/v2_mainstream.js) | 30 | 직접 src 목록 없음 |
| [tools/metrics/v2_realm_curve.js](../../../tools/metrics/v2_realm_curve.js) | 78 | 직접 src 목록 없음 |
| [tools/metrics/v3_metrics.js](../../../tools/metrics/v3_metrics.js) | 44 | 직접 src 목록 없음 |
| [tools/metrics/v4_forms.cjs](../../../tools/metrics/v4_forms.cjs) | 14 | 직접 src 목록 없음 |
| [tools/metrics/world_variety.js](../../../tools/metrics/world_variety.js) | 24 | 직접 src 목록 없음 |
| [tools/qa/build_current_qa_report.py](../../../tools/qa/build_current_qa_report.py) | 46 | 직접 src 목록 없음 |
| [tools/qa/build_realm_qa.py](../../../tools/qa/build_realm_qa.py) | 22 | 직접 src 목록 없음 |
| [tools/qa/build_report_followthrough.py](../../../tools/qa/build_report_followthrough.py) | 58 | 직접 src 목록 없음 |
| [tools/qa/capture_clash_qa.cjs](../../../tools/qa/capture_clash_qa.cjs) | 2 | 직접 src 목록 없음 |
| [tools/qa/capture_continuity.cjs](../../../tools/qa/capture_continuity.cjs) | 2 | 직접 src 목록 없음 |
| [tools/qa/capture_editorial.cjs](../../../tools/qa/capture_editorial.cjs) | 4 | 직접 src 목록 없음 |
| [tools/qa/capture_force_pledge.cjs](../../../tools/qa/capture_force_pledge.cjs) | 3 | 직접 src 목록 없음 |
| [tools/qa/capture_life_titles.cjs](../../../tools/qa/capture_life_titles.cjs) | 2 | 직접 src 목록 없음 |
| [tools/qa/capture_origins.cjs](../../../tools/qa/capture_origins.cjs) | 3 | 직접 src 목록 없음 |
| [tools/qa/capture_qa_before_after.cjs](../../../tools/qa/capture_qa_before_after.cjs) | 49 | 직접 src 목록 없음 |
| [tools/qa/capture_status_detail.cjs](../../../tools/qa/capture_status_detail.cjs) | 14 | 직접 src 목록 없음 |
| [tools/qa/capture_status_qa.cjs](../../../tools/qa/capture_status_qa.cjs) | 7 | 직접 src 목록 없음 |
| [tools/qa/capture_tang_visuals.cjs](../../../tools/qa/capture_tang_visuals.cjs) | 2 | 직접 src 목록 없음 |
| [tools/qa/capture_tournament_stages.cjs](../../../tools/qa/capture_tournament_stages.cjs) | 5 | 직접 src 목록 없음 |
| [tools/qa/capture_tournaments.cjs](../../../tools/qa/capture_tournaments.cjs) | 4 | 직접 src 목록 없음 |
| [tools/qa/continuity_report.py](../../../tools/qa/continuity_report.py) | 61 | 직접 src 목록 없음 |
| [tools/qa/dump_events.js](../../../tools/qa/dump_events.js) | 22 | 직접 src 목록 없음 |
| [tools/qa/e2e_bout_game.cjs](../../../tools/qa/e2e_bout_game.cjs) | 35 | 직접 src 목록 없음 |
| [tools/qa/e2e_bout_learning.cjs](../../../tools/qa/e2e_bout_learning.cjs) | 40 | 직접 src 목록 없음 |
| [tools/qa/e2e_bout_status.cjs](../../../tools/qa/e2e_bout_status.cjs) | 39 | 직접 src 목록 없음 |
| [tools/qa/e2e_combat_pc.cjs](../../../tools/qa/e2e_combat_pc.cjs) | 149 | 직접 src 목록 없음 |
| [tools/qa/e2e_combat_six.cjs](../../../tools/qa/e2e_combat_six.cjs) | 114 | 직접 src 목록 없음 |
| [tools/qa/e2e_combat_v3.cjs](../../../tools/qa/e2e_combat_v3.cjs) | 95 | 직접 src 목록 없음 |
| [tools/qa/e2e_depth.cjs](../../../tools/qa/e2e_depth.cjs) | 45 | 직접 src 목록 없음 |
| [tools/qa/e2e_life_titles.cjs](../../../tools/qa/e2e_life_titles.cjs) | 4 | 직접 src 목록 없음 |
| [tools/qa/e2e_statuses.cjs](../../../tools/qa/e2e_statuses.cjs) | 17 | 직접 src 목록 없음 |
| [tools/qa/e2e_tournaments.cjs](../../../tools/qa/e2e_tournaments.cjs) | 11 | 직접 src 목록 없음 |
| [tools/qa/e2e_v2_combat_connection.cjs](../../../tools/qa/e2e_v2_combat_connection.cjs) | 9 | 직접 src 목록 없음 |
| [tools/qa/editorial_extract.py](../../../tools/qa/editorial_extract.py) | 20 | 직접 src 목록 없음 |
| [tools/qa/life_titles_report.py](../../../tools/qa/life_titles_report.py) | 36 | 직접 src 목록 없음 |
| [tools/qa/measure_reach.cjs](../../../tools/qa/measure_reach.cjs) | 39 | 직접 src 목록 없음 |
| [tools/qa/measure_tilepad.cjs](../../../tools/qa/measure_tilepad.cjs) | 8 | 직접 src 목록 없음 |
| [tools/qa/origins_qa_report.py](../../../tools/qa/origins_qa_report.py) | 182 | 직접 src 목록 없음 |
| [tools/qa/origins_review_digest.py](../../../tools/qa/origins_review_digest.py) | 16 | 직접 src 목록 없음 |
| [tools/qa/overhaul_drive.cjs](../../../tools/qa/overhaul_drive.cjs) | 106 | 직접 src 목록 없음 |
| [tools/qa/play_origins_qa.cjs](../../../tools/qa/play_origins_qa.cjs) | 3 | 직접 src 목록 없음 |
| [tools/qa/play_tang_qa.cjs](../../../tools/qa/play_tang_qa.cjs) | 3 | 직접 src 목록 없음 |
| [tools/qa/preview_cast_visuals.cjs](../../../tools/qa/preview_cast_visuals.cjs) | 16 | 직접 src 목록 없음 |
| [tools/qa/qa.cjs](../../../tools/qa/qa.cjs) | 77 | 직접 src 목록 없음 |
| [tools/qa/qa_audio.cjs](../../../tools/qa/qa_audio.cjs) | 86 | 직접 src 목록 없음 |
| [tools/qa/qa_auto_lives.cjs](../../../tools/qa/qa_auto_lives.cjs) | 48 | 직접 src 목록 없음 |
| [tools/qa/qa_blind_audit.cjs](../../../tools/qa/qa_blind_audit.cjs) | 27 | 직접 src 목록 없음 |
| [tools/qa/qa_checkpoints.cjs](../../../tools/qa/qa_checkpoints.cjs) | 78 | 직접 src 목록 없음 |
| [tools/qa/qa_dump.cjs](../../../tools/qa/qa_dump.cjs) | 47 | 직접 src 목록 없음 |
| [tools/qa/qa_feedback.cjs](../../../tools/qa/qa_feedback.cjs) | 97 | 직접 src 목록 없음 |
| [tools/qa/qa_life_faces.js](../../../tools/qa/qa_life_faces.js) | 20 | 직접 src 목록 없음 |
| [tools/qa/qa_life_sheet.py](../../../tools/qa/qa_life_sheet.py) | 17 | 직접 src 목록 없음 |
| [tools/qa/qa_play.cjs](../../../tools/qa/qa_play.cjs) | 41 | 직접 src 목록 없음 |
| [tools/qa/qa_play_server.cjs](../../../tools/qa/qa_play_server.cjs) | 118 | 직접 src 목록 없음 |
| [tools/qa/qa_realms.cjs](../../../tools/qa/qa_realms.cjs) | 8 | 직접 src 목록 없음 |
| [tools/qa/qa_report_states.cjs](../../../tools/qa/qa_report_states.cjs) | 40 | 직접 src 목록 없음 |
| [tools/qa/qa_scene.cjs](../../../tools/qa/qa_scene.cjs) | 107 | 직접 src 목록 없음 |
| [tools/qa/qa_story_states.cjs](../../../tools/qa/qa_story_states.cjs) | 22 | 직접 src 목록 없음 |
| [tools/qa/qa_tally.cjs](../../../tools/qa/qa_tally.cjs) | 38 | 직접 src 목록 없음 |
| [tools/qa/qa_tang_lives.cjs](../../../tools/qa/qa_tang_lives.cjs) | 7 | 직접 src 목록 없음 |
| [tools/qa/qa_tiers.cjs](../../../tools/qa/qa_tiers.cjs) | 48 | 직접 src 목록 없음 |
| [tools/qa/read_calling.cjs](../../../tools/qa/read_calling.cjs) | 19 | 직접 src 목록 없음 |
| [tools/qa/read_life.cjs](../../../tools/qa/read_life.cjs) | 27 | 직접 src 목록 없음 |
| [tools/qa/replay_tang_before_cut.cjs](../../../tools/qa/replay_tang_before_cut.cjs) | 2 | 직접 src 목록 없음 |
| [tools/qa/retry_status_qa.py](../../../tools/qa/retry_status_qa.py) | 18 | 직접 src 목록 없음 |
| [tools/qa/rp_review.js](../../../tools/qa/rp_review.js) | 96 | 직접 src 목록 없음 |
| [tools/qa/run_life_titles_qa.py](../../../tools/qa/run_life_titles_qa.py) | 20 | 직접 src 목록 없음 |
| [tools/qa/run_origins_story.cjs](../../../tools/qa/run_origins_story.cjs) | 3 | 직접 src 목록 없음 |
| [tools/qa/run_qa_report_checks.py](../../../tools/qa/run_qa_report_checks.py) | 29 | 직접 src 목록 없음 |
| [tools/qa/run_status_qa.py](../../../tools/qa/run_status_qa.py) | 20 | 직접 src 목록 없음 |
| [tools/qa/run_tang_checks.py](../../../tools/qa/run_tang_checks.py) | 12 | 직접 src 목록 없음 |
| [tools/qa/run_tournament_qa.py](../../../tools/qa/run_tournament_qa.py) | 15 | 직접 src 목록 없음 |
| [tools/qa/serve_revision.py](../../../tools/qa/serve_revision.py) | 17 | 직접 src 목록 없음 |
| [tools/qa/shot_combat_routes.cjs](../../../tools/qa/shot_combat_routes.cjs) | 6 | 직접 src 목록 없음 |
| [tools/qa/shot_continuity_report.cjs](../../../tools/qa/shot_continuity_report.cjs) | 2 | 직접 src 목록 없음 |
| [tools/qa/shot_life.cjs](../../../tools/qa/shot_life.cjs) | 22 | 직접 src 목록 없음 |
| [tools/qa/shot_life_titles_report.cjs](../../../tools/qa/shot_life_titles_report.cjs) | 3 | 직접 src 목록 없음 |
| [tools/qa/shot_origins_report.cjs](../../../tools/qa/shot_origins_report.cjs) | 2 | 직접 src 목록 없음 |
| [tools/qa/shot_status_report.cjs](../../../tools/qa/shot_status_report.cjs) | 3 | 직접 src 목록 없음 |
| [tools/qa/shot_tang_cuts.cjs](../../../tools/qa/shot_tang_cuts.cjs) | 2 | 직접 src 목록 없음 |
| [tools/qa/shot_tang_pair.cjs](../../../tools/qa/shot_tang_pair.cjs) | 2 | 직접 src 목록 없음 |
| [tools/qa/shot_tournament_report.cjs](../../../tools/qa/shot_tournament_report.cjs) | 3 | 직접 src 목록 없음 |
| [tools/qa/show_base.cjs](../../../tools/qa/show_base.cjs) | 41 | 직접 src 목록 없음 |
| [tools/qa/show_draw.cjs](../../../tools/qa/show_draw.cjs) | 12 | 직접 src 목록 없음 |
| [tools/qa/status_report.py](../../../tools/qa/status_report.py) | 56 | 직접 src 목록 없음 |
| [tools/qa/tournament_report.py](../../../tools/qa/tournament_report.py) | 38 | 직접 src 목록 없음 |
| [tools/qa/v2_lifelog.js](../../../tools/qa/v2_lifelog.js) | 35 | 직접 src 목록 없음 |
| [tools/simulations/bout_sim.cjs](../../../tools/simulations/bout_sim.cjs) | 33 | 직접 src 목록 없음 |
| [tools/simulations/chronicle150.js](../../../tools/simulations/chronicle150.js) | 49 | 직접 src 목록 없음 |
| [tools/simulations/sim_cultvol.js](../../../tools/simulations/sim_cultvol.js) | 65 | 직접 src 목록 없음 |
| [tools/simulations/sim_demon.js](../../../tools/simulations/sim_demon.js) | 88 | 직접 src 목록 없음 |
| [tools/simulations/sim_lives.js](../../../tools/simulations/sim_lives.js) | 72 | 직접 src 목록 없음 |
| [tools/simulations/sim_opts.js](../../../tools/simulations/sim_opts.js) | 67 | 직접 src 목록 없음 |
| [tools/simulations/sim_pace.js](../../../tools/simulations/sim_pace.js) | 19 | 직접 src 목록 없음 |
| [tools/simulations/sim_seatfame.js](../../../tools/simulations/sim_seatfame.js) | 26 | 직접 src 목록 없음 |
| [tools/simulations/sim_standoff.js](../../../tools/simulations/sim_standoff.js) | 41 | 직접 src 목록 없음 |
| [tools/simulations/simulate_tournaments.cjs](../../../tools/simulations/simulate_tournaments.cjs) | 8 | 직접 src 목록 없음 |
| [tools/simulations/status_paths.cjs](../../../tools/simulations/status_paths.cjs) | 181 | 직접 src 목록 없음 |
| [tools/simulations/v2_story.js](../../../tools/simulations/v2_story.js) | 27 | 직접 src 목록 없음 |

## 정적 참조에서 찾은 누락 경로

아래는 인용 문자열의 경로 검사 결과다. 과거 시안·실행 환경·확장자 추론을 개별 확인하기 전에는 런타임 결함으로 단정하지 않는다.

- `tools/checks/check_jobs.cjs` → `tools/checks/tools/lib/slots.js` (literal-require)
- `tools/lib/base_scripts.html` → `tools/lib/v2/combat/engine/conditions.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/v2/combat/engine/energy.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/v2/combat/engine/pieces.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/v2/combat/engine/affinity.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/v2/combat/engine/adept.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/v2/combat/engine/nature.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/factions.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/seat_realms.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/places.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/regions.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/names.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/anchors.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traitline.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits_k50.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits_life.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits_compat.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits_more.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits_lead.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/arts.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/arts_basic.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/arts_named.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/arts_heir.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/sglines.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/signature.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/careers.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/origins.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/birthbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/origins_more.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/sagabook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/sagabook2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits_story.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/talentbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/heirbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/items.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/eventbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/lifebook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/alleybook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/homebook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/spiritbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/dutybook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/murimbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/murimbook2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/factionbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/murimbook3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/murimbook4.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/murimbook5.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/murimbook6.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/sectbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/orgbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_clan.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_offer.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_bond.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_kin.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_love.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_heart.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_gate.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_vow.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_road.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_circle.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_scout.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_world.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_world2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_wall.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_threat.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_grudge.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_income.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_repay.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_trial.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_life.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_org.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/orgbook2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/forcebook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/warbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/tradebook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/trade_med.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/trade_market.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/trade_stage.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/trade_spirit.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/trade_hand.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/trade_office.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/hazebook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/factpatch.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/factpatch2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/factpatch3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/factpatch4a.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/factpatch4b.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/factpatch4c.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/factpatch4d.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/sectoutcomes.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/genrebook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scopebook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/localbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b1.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b4.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b5.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b6.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b7.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b8.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b9.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b10.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b11.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/outcomes_b12.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/clichebook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/looksbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/looksbook2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/looksbook3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/bearingbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/sapabook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/sapabook_dark.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/bangbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/situations.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/agebook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traitbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/depthbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/flowbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenekinds.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/tplclass.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/standbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/crossbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/tonebook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/latent.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/chainbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/chainbook2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/jh_war.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/jh_duty.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/jh_road.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/jh_bandit.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/chainbook3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/chainbook4.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b1.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b4.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b5.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b6.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b7.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b8.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b9.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b10.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b11.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/foresight_b12.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/events.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/starts.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/canon.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/named.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/art/fac_art.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/art/portrait_meta.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/art/face_graph.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/core/random.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/world.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/worldstory.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/world/worldgen.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/life.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/persona.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/world/worldlife.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/world/worldevents.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/wev_core.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/wev_arc.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/wev_tie.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/wev_bond.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/wev_house.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/wev_site.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/act.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/evledger.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/child.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/child2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/child3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/child4.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/child5.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/road.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/sect.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/sect2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/sect3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/sect4.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/sect5.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/sect6.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/sect7.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/sect8.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/sapa.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/self.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/self2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/self3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/self4.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/self5.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/self6.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/self7.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/bonds.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_deep.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_tone.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_tone2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/act_tone3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradea.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradea2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradea3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradea4.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradea5.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradea6.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradea7.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradea8.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradea9.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradea10.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_merchant.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_cook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_thief.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_doctor.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_herb.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_poison.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_mudang.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_fangshi.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_geomancer.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_sorc.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_artist.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_troupe.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/evl/tradeb_cult.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/train.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/talk.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/flow.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/talent.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/combat/killstar.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/traitfx.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/reader.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/foresee.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/scene.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/artworth.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/invent.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/artfx.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/fortune.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/edge.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/chain.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/stakes.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/fit.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/organizations/sectyear.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/depth.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/arms.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/forms.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/qi.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/artgate.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/body.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/combat/gauge.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/combat/power.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/marks.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/heart.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/ties.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/organizations/society.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/bondev.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/organizations/sect.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/orgforms.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/organizations/orgs.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/romance.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/looks.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/marry.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/circle.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/scout.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/rapport.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/organizations/board.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/kindacts.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/world/endv3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/world/epithet.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/organizations/bearing.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/organizations/sapa.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/heirart.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/organizations/council.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/offers.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/grudge.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/peril.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/brink.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/director.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/organizations/estate.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/organizations/bound.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/organizations/forcerun.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/combat/war.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/combat/warlife.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/madness.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/cult.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/voice2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits_tune.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits_bout.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits_scar.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits_grade.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/traits_audit.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/grade.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/traittag.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/linebook1.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/linebook2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/linebook3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/linebook4.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/linebook5.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/linebook6.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook8.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook6.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook7.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook10.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook11.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook4.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook2x.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook1.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook3x.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook5.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook6x.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook8x.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook7x.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook10x.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook9.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook_lk1.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook_lk2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebook_lk3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebad1.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebad2.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/scenebad3.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/speech.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/stance.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/plight.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/bentbook.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/bentevents.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/bent.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/growk.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/handtags.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/planpath.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/standoff.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/motive.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/choice.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/v2/combat/engine/beast.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/v2/combat/engine/bout.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/continuity.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/events/editorial.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/homekid.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/kidpocket_sect.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/kidpocket_clan.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/kidpocket_town.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/kidpocket_more.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/world/v3core.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/relationships/relationships.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/cultivation/foundation.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/world/epithet-provenance.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/combat/tournaments.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/engine/combat/statuses.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/v2/data/kidfit.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/ui/account.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/ui/core.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/data/mapgeo.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/ui/worldmap.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/ui/statuses.js` (script-src)
- `tools/lib/base_scripts.html` → `tools/lib/ui/cutscenes.js` (script-src)
