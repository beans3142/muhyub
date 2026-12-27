// 사건 단위 개편 둘째 묶음 02: 값 받을 사람 · 없던 사람 세우기 · 등장 조건. 되살리려면 그 줄만 지운다. 정한 까닭은 docs/remaining-scenes/e2/02.csv
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// 새 글의 사이와 정은 main에게 간다. 새 글에서 마주 앉은 사람으로 맞춘다
const MAIN = {
  a: 't_judge_manual/thread m_sect_dispute/field m_doctor_night/pulse',
  b: 'cl_inn_hidden/rice hk_sa_tattoo/wave m_kid_martial_peek/feet p13_red_wedding/seat cl_pass_qi/heir m_escort_beauty/sedan s_leader_succession/bedside m_merchant_fake_silk/fade m_smith_demand/fifty m_family_inherit/deed m_poison_banquet/cup cl_bimu_bride/proxy',
  c: 'm_false_accused/coroner cx_fangshi_core/stove cx_mudang_cult/bell j_fisher_storm/debt j_merchant_route/pass j_thief_noble/shelf m_smith_demand/mark',
  d: 'cl_dine_dash/dash cl_drunk_master/jar cl_dine_dash_return/back m_tomb_robbers/front p13_blood_doctor/dose p13_ill_master/night p13_disband_sect/debt cl_old_love_news/letterbox p13_family_name/names',
  e: 's_sect_errand/seal cl_inn_hidden/bottle m_tomb_robbers/half',
  f: 'cl_snakebite_friend/ankle m_retired_master/last cl_spirit_beast_guard/shed b_friend_drunk_brawl/five b_friend_rival_love/same j_scholar_exam_bribe/back m_life_parent_old/roof',
  g: 'cl_bandit_ambush_any/know hk_sa_flood/hut p13_stolen_form/old cl_lightning_fruit/tree p13_yin_cave/ice h_hide_village/hoe p13_forbidden_room/night m_cook_poison/soup cl_cave_skeleton/ice j_hunter_tiger/silk',
  h: 'p13_false_heir/sleeve cl_hermit_test/tea cl_tournament_invite/draw m_demon_hunt/five m_escort_storm/snow m_false_accused/sword j_herb_rare/nest t_assassin_night/shadow j_troupe_noble_feast/rope m_poison_banquet/smoke',
  j: 'cl_bandit_ambush_any/reed',
  k: 'cl_spirit_cub/cave cl_disciple_kidnapped/left f_child_lost/own cl_cave_skeleton/wall m_sword_tomb_call/valley cl_pass_qi/vein p13_blind_foot/lamp p13_sword_bone/wood m_flood_village/gate s_patrol/roof s_sect_exchange/elder cx_military_sect/visit j_artist_portrait/face m_doctor_night/knife m_family_child_martial/shed cl_enemy_child/hero t_assassin_night/three cl_cave_skeleton/grave cl_spirit_beast_guard/lotus',
  l: 'rv_k_flag/scabbard j_geo_dragon_vein/vein',
  m: 'cl_cliff_old/hem cl_courtesan_info/wall cl_secret_overhear/silk hk_sa_river/post m_retired_master/basin q_dying_monk/bead p13_nameless_memory/song m2_master_secret_art/forged m2_master_secret_art/last t2_demon_cult_offer/tea m_raid_temple/box cx_scholar_plea/graves p13_swapped_baby/jade m2_master_old_enemy/gate m_poisoned_well/seller m_life_parent_old/wish',
  n: 'cl_bandit_ambush_any/two j_farm_drought/well',
  o: 'p13_yin_cave/stone m_hide_recognized/look j_farm_landlord/rent s_army_corrupt/blank cl_secret_reveal/come',
  p: 'cl_desert_lost/sand cl_league_exam/stone j_eunuch_intrigue/spy',
  r: 'm_rain_temple/fire p13_duel_rain/letter p13_duel_rain/sleeve m_escort_rival/boat s_leader_succession/gift p_sick_season/call m_doctor_night/torch',
  s: 'cl_bandit_raid_child/well cl_court_crackdown/gate hk_ma_apostate/son m_qy_falling_star/ore m_life_twenty/hill m_test_sword/order s_rule_breaker/wall cx_military_sect/seal j_thief_noble/vault s_army_raid/smoke cl_enemy_child/gate j_craft_master_piece/last j_geo_dragon_vein/two m_test_sword/edge',
  t: 'm_rumor_of_me/tiger m_poison_banquet/needle m_qy_falling_star/forge',
  v: 'j_craft_order/lock m_cook_poison/taste',
  w: 'm_poisoned_well/bitter p13_hollow_sword/keep m_inn_bodyguard/door m_tax_collector/jar cl_bimu_bride/corner j_hunter_tiger/lame m_cook_poison/dose',
  x: 'cl_peerless_duel/moxa cl_peerless_duel/west cl_peerless_duel/tea',
  y: 'cl_fake_manual/silk b_friend_rival_love/gifts cl_bimu_bride/groom cl_old_love_news/band s_clan_marriage/scrape v_love_enemy_family/plaque v_lover_sect_ban/rule v_moon_walk/paper j_eunuch_intrigue/lamp cl_challengers/line s_clan_marriage/envoy',
};
for (const k in MAIN) for (const key of MAIN[k].split(' ')) { const [id, h] = key.split('/'), x = hap(id, h); if (x) x.main = k; }
// 옛 글에 말할 사람이 없던 장면에 사람을 세운다
const stand = (id, h, key, make) => { const x = hap(id, h); if (!x) return; const p = x.prep; x.prep = c => { if (p) p(c); if (c.cast[key]) return; const n = make(c); if (n) { c.cast[key] = n; c.label[key] = n.name; } }; };
const mother = P => (P.bonds || []).find(b => b.alive !== false && (b.rels || []).includes('어머니'));
stand('cl_secret_overhear', 'silk', 'm', c => mother(c.P));
stand('cl_spirit_cub', 'cave', 'k', c => G.LIFE._in.makeNpc(c.P, '사냥꾼', [-1, 0], { sex: 'm', age: 34 }));
stand('cl_cave_skeleton', 'wall', 'k', c => G.LIFE._in.makeNpc(c.P, '늙은 약초꾼', [-1, 0], { sex: 'm', age: 70 }));
{ const x = hap('cl_secret_overhear', 'silk'); if (x) { const g = x.g.if; x.g.if = (P, ...r) => !!mother(P) && (!g || g(P, ...r)); } } // 어머니가 살아 있어야 엿들을 말이 있다
// 등장 조건. 새 글이 말하는 자리와 사람에 맞춘다. 비어 있던 것만 채운다. 생업에서 나는 일은 결을 장사로 두어야 그 생업을 하는 달에 제대로 뜬다
const when = {
  'b_friend_rival_love': '결:연분', 'cl_bandit_raid_child': '결:급보', 'cl_cliff_old': '산', 'cl_dine_dash': '결:고을', 'cl_fake_manual': '결:고을', 'cl_inn_hidden': '결:고을',
  'cl_secret_overhear': '결:집안', 'cl_snakebite_friend': '결:급보', 'cl_spirit_cub': '산', 'cx_fangshi_core': '결:장사', 'cx_military_sect': '결:장사', 'cx_mudang_cult': '결:장사',
  'cx_scholar_plea': '결:장사', 'h_hide_village': '결:마디', 'j_artist_portrait': '결:장사', 'j_craft_master_piece': '결:장사', 'j_craft_order': '결:장사', 'j_eunuch_intrigue': '결:장사',
  'j_farm_drought': '결:장사', 'j_farm_landlord': '결:장사', 'j_fisher_storm': '결:장사', 'j_geo_dragon_vein': '결:장사', 'j_herb_rare': '결:장사 산', 'j_hunter_tiger': '결:장사 산',
  'j_merchant_route': '결:장사', 'j_scholar_exam_bribe': '결:장사', 'j_thief_noble': '결:장사', 'j_troupe_noble_feast': '결:장사', 'm2_master_secret_art': '결:배움', 'm_cook_poison': '결:장사',
  'm_doctor_night': '결:장사', 'm_family_inherit': '결:집안', 'm_kid_martial_peek': '결:배움', 'm_kid_story': '결:고을', 'm_merchant_fake_silk': '결:장사', 'm_smith_demand': '결:장사',
  'm_test_sword': '결:부탁 무공', 'p13_abandoned_disciple': '결:고을 밖', 'p13_blood_doctor': '결:급보', 'p13_hollow_sword': '결:칼', 'p13_ill_master': '결:배움', 'p13_swapped_baby': '결:집안',
  'p_harvest': '결:장사', 'p_sick_season': '결:급보', 'rv_k_flag': '물', 's_army_corrupt': '결:장사', 's_army_raid': '결:장사', 'v_love_enemy_family': '결:연분 밖',
  'hk_ma_apostate': '결:집안', 'hk_sa_flood': '결:급보', 'hk_sa_river': '결:급보', 'hk_sa_tattoo': '결:집안', 'hk_guan_bow': '결:배움',
  'cl_bimu_bride/proxy': '결:부탁 무공', 'cl_spirit_cub/cave': '나섬', 'm_cook_poison/dose': '결:장사', 'm_doctor_night/pulse': '결:칼', 'm_poison_banquet/smoke': '밖 길', 'm_life_parent_old/roof': '결:급보',
};
for (const k in when) if (W[k] == null) W[k] = when[k];
})(typeof window !== 'undefined' ? window : globalThis);
