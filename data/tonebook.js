// 이야기의 결(T61) 손으로 고친 것. 자동 분류(engine/tone.js: 낱말·효과 점수)가 틀린 사건, 또는 자주 뜨는 사건을 사람이 읽고 정했다.
// 결: 처절(목숨·원한·이별의 무게) · 아름다움(풍경·정·예술의 결) · 잔혹(피·학대·몰살을 똑바로 보는 일) · 훈훈(정·도움·웃음)
//     해학(망신·소동·익살) · 긴장(음모·추격·속셈) · 담담(일상·수련·일)
// 2026-12-07: 150생 자연 진행에서 자주 뜬 사건 위 120개 가운데 자동 분류가 어긋난 것 위주.
(function (G) {
G.TONE_FIX = Object.assign(G.TONE_FIX || {}, {
  // 아이 시절
  lf_first_fight: '해학', cl_sect_trial: '긴장', lf_village_master: '훈훈', lf_child_fall: '처절', k_bully: '긴장', k_errand: '훈훈', k_watch: '아름다움',
  al_inn_meet: '해학', m_kid_story: '아름다움', k_beggar: '훈훈', k_dojo: '담담', al_smith_meet: '훈훈', al_friend_meet: '훈훈', k_escort: '담담', k_school: '담담',
  k_puppy: '훈훈', k_kite: '해학', k_thief: '긴장', k_go: '아름다움', m_kid_wooden_sword: '훈훈', al_herb_meet: '해학', k_tale: '아름다움', k_melon: '해학',
  m_kid_martial_peek: '담담', hs_enter: '담담', cl_beggar_rice: '훈훈', k_fire: '처절', k_monk: '훈훈', hs_rod: '해학', lk_kid_lure: '긴장', dk_patrol: '담담',
  // 사문 생활
  sb_og_hurt_peer: '훈훈', sb_og_formation: '담담', sb_og_elder_eye: '담담', sb_og_drink: '해학', sb_ancestor_rite: '아름다움', sb_wounded_brother: '처절', sb_dawn_pair: '아름다움',
  sb_wall_face: '해학', sb_lecture: '담담', sb_sib_secret: '긴장', sb_closed_elder: '아름다움', sb_water: '훈훈', sb_bully: '긴장', sb_class_check: '담담', sb_inner_bout: '긴장',
  sb_flaw: '훈훈', sb_herb_field: '긴장', sb_pantry: '훈훈', sb_junior_help: '훈훈', sb_sect_love: '아름다움', sb_gate_shout: '긴장', p12_junior_test: '긴장', p12_library: '담담',
  s_sect_exchange: '긴장', fb_sect_lay_fee: '담담', fb_sect_rent: '처절', fb_sect_herb_shop: '긴장', fc_peek: '긴장', fc_poison: '긴장',
  // 식구·삶
  fm_sib_need: '처절', lf_parent_death: '처절', fm_sib_return: '훈훈', fm_sib_dark: '처절', p13_broken_engagement: '해학', p12_inherit: '담담', m_life_old_friend: '훈훈',
  p13_village_return: '아름다움', p12_interest: '처절', p12_fake_silver: '해학', bl_name: '아름다움', cr_big_customer: '담담', st_deviation: '긴장', p12_yang_hot: '긴장', p12_five_elements: '담담',
  // 산채·하오문·흑도
  ob_bandit_share: '긴장', ob_info_fake_rumor: '긴장', ob_info_silence: '잔혹', ob_info_missing_girl: '처절', ob_bandit_deserter_brother: '잔혹', ob_bandit_merchant_deal: '긴장',
  ob_bandit_vengeance_raid: '잔혹', ob_info_ledger_debt: '긴장', ob_info_brothel_ear: '처절', ob_info_two_buyers: '긴장', fb_bandit_fence: '해학', ob_bandit_officials: '긴장',
  ob_info_gamble_house: '긴장', ob_bandit_wine_brawl: '잔혹', ob_bandit_new_recruit: '처절', ob_bandit_captive_girl: '잔혹', ob_info_news_war: '긴장',
  // 강호
  sc_v_escort: '긴장', p12_masked_child: '처절', sc_c_gather: '긴장', sc_v_tribute: '담담', e_inside: '긴장', rq_hit: '잔혹', rq_escort: '긴장', cl_massacre_manor: '잔혹',
  xy_abduction: '처절', xy_tyrant_son: '잔혹', xy_debt: '잔혹', rm_old_beggar: '훈훈', rm_inn_brawl: '해학', rm_duel_watch: '아름다움', rm_poisoned_well: '잔혹',
  tr_cr_bu2: '처절', tr_th_k_raid: '긴장', to_eu_pr3: '긴장', ts_mu_hide: '긴장', x3_jiangshi: '긴장', p13_buried_manual: '아름다움', sp_m_neok: '처절', d2_corpse: '긴장',
});
})(typeof window !== 'undefined' ? window : globalThis);
