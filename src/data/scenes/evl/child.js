// 어린 날·집·나이 묶음의 사건 정리 대장과 새 장면. 규칙은 docs/ev-ledger/README.md, 원래 사건 목록은 docs/ev-ledger/child.tsv
// 이 파일: 대장 전체와 어린 날(놀이·골목·서당·무관·가업·아이의 얼굴). 어른이 된 뒤의 일은 child2.js, 생업·집안·연분·사문·기연은 child3.js, 늙은 날은 child4.js, 얼굴로 겪는 일은 child5.js
(function (G) {
'use strict';
const L = G.EV_LEDGER = G.EV_LEDGER || {}, A = G.ACTS = G.ACTS || {};
const I = () => G.LIFE._in, AC = () => G.LIFE.ACT;
Object.assign(L, {
  // 어린 날
  k_herb: ['둠', '산삼 자리와 심마니의 붉은 천까지 이미 단서와 뒤탈이 있는 장면이다'],
  lf_child_fall: ['둠', '강호 사건 묶음(src/data/scenes/jh_road.js)이 새로 썼다'],
  lf_first_fight: ['둠', 'src/data/scenes/act_life.js의 다섯 장면이 상대와 처지로 이미 갈린다'],
  lf_village_master: ['둠', 'src/data/scenes/act_life.js의 새 장면이 이미 있다'],
  k_puppy: ['새로'], k_lost: ['새로'], k_bully: ['새로'], hd_senior: ['합침', 'k_bully'], lk_b_kid_glare: ['합침', 'k_bully'], al_rival_cry: ['합침', 'k_bully'],
  k_school: ['새로'], k_dojo: ['합침', 'k_school'], k_prodigy: ['합침', 'k_school'],
  k_escort: ['새로'], k_watch: ['새로'], k_corpse: ['새로'], k_sick: ['새로'], k_sibling: ['합침', 'k_sick'], k_beast: ['새로'], k_kite: ['새로'], k_beggar: ['새로'], k_thief: ['새로'],
  k_rain: ['새로'], hf_water: ['합침', 'k_rain'], k_tale: ['새로'], k_monk: ['새로'], k_go: ['새로'], k_melon: ['새로'], k_stream: ['새로'], hfi_net: ['합침', 'k_stream'], k_fire: ['새로'], k_wine: ['새로'],
  // 골목 사람들
  al_friend_meet: ['새로'], al_friend_base: ['새로'], al_friend_quarrel: ['새로'], al_friend_home: ['새로'], al_friend_dream: ['새로'], al_haunted: ['새로'],
  al_inn_meet: ['새로'], al_inn_trouble: ['새로'], al_smith_meet: ['새로'], al_smith_knife: ['새로'], al_herb_meet: ['새로'], al_herb_lesson: ['새로'],
  al_dano: ['새로'], al_flood: ['새로'], hfi_storm: ['합침', 'al_flood'], hb_bridge: ['새로'], hb_soup: ['합침', 'hb_bridge'],
  // 서당과 무관
  hs_enter: ['새로'], hs_rod: ['새로'], hs_rival: ['새로'], hs_fee: ['새로'], hd_fee: ['합침', 'hs_fee'], hs_exam: ['새로'], hsc_father: ['새로'], hd_enter: ['새로'], hd_mabu: ['새로'], hd_tourney: ['새로'],
  // 집안일
  hf_ox: ['새로'], hf_rent: ['새로'], hm_peddle: ['새로'], hh_trap: ['새로'],
  hsm_temper: ['새로'], hcr_plane: ['합침', 'hsm_temper'], hdr_herbs: ['합침', 'hsm_temper'], hf_rice: ['합침', 'hsm_temper'],
  k_errand: ['새로'], hf_market: ['합침', 'k_errand'], hfi_sell: ['합침', 'k_errand'], hh_hide: ['합침', 'k_errand'],
  hm_shop: ['새로'], hm_fake: ['합침', 'hm_shop'], hc_inn: ['합침', 'hm_shop'],
  // 아이의 얼굴
  lk_mocked: ['새로'], lk_b_kid_bride: ['합침', 'lk_mocked'], lk_b_kid_ogre_role: ['합침', 'lk_mocked'], lk_b_kid_feast: ['합침', 'lk_mocked'],
  lk_b_kid_hen: ['새로'], lk_a_k_slander: ['합침', 'lk_b_kid_hen'], lk_b_kid_blind: ['새로'],
  lk_kid_lure: ['새로'], lk_a_k_troupe: ['합침', 'lk_kid_lure'], lk_a_k_palace: ['합침', 'lk_kid_lure'], lk_a_k_minmyeo: ['합침', 'lk_kid_lure'],
  lk_a_k_shrine: ['새로'], lk_a_k_ricecake: ['합침', 'lk_a_k_shrine'],
  // 소문·벗·의뢰
  r_rumor: ['새로'], fr_rumor: ['합침', 'r_rumor'], rm_rumor_tomb: ['합침', 'r_rumor'],
  fr_oath: ['새로'], fr_drinking: ['새로'], fr_spar: ['새로'],
  rq_bounty: ['새로'], w_bounty: ['합침', 'rq_bounty'], rq_hit: ['새로'], rq_guard_lord: ['새로'], rq_find_person: ['새로'], rq_escort: ['새로'], rq_medicine: ['합침', 'rq_escort'],
  // 길과 협행
  rm_bandit_road: ['새로'], e_ambush: ['합침', 'rm_bandit_road'], c_merchant_raid: ['합침', 'rm_bandit_road'],
  rm_ferry: ['새로'], e_river: ['합침', 'rm_ferry'], c_fisher_pirate: ['합침', 'rm_ferry'],
  rm_inn_brawl: ['새로'], rm_masked: ['새로'], rm_courier: ['새로'], rm_old_beggar: ['새로'], rm_gamble: ['새로'], rm_lost_child: ['새로'], rm_poisoned_well: ['새로'], rm_strange_sword: ['새로'], rm_temple_night: ['새로'], rm_wanted: ['새로'], rm_scholar_debate: ['새로'], rm_refugees: ['새로'], rm_beast_track: ['새로'],
  xy_tyrant_son: ['새로'], xy_abduction: ['새로'], xy_debt: ['새로'], xy_bully: ['새로'], xy_corrupt: ['새로'], c_scholar_corrupt: ['합침', 'xy_corrupt'], xy_plague_help: ['새로'], c_doctor_plague: ['합침', 'xy_plague_help'], xy_flood: ['새로'],
  w_duel_watch: ['새로'], rm_duel_watch: ['합침', 'w_duel_watch'], rm_martial_hall: ['새로'], w_sect_exam: ['합침', 'rm_martial_hall'],
  c_hunter_beast: ['새로'], c_herb_old: ['새로'],
  // 표국·산채·내 세력·강호의 큰 자리
  e_inside: ['새로'], e_hidden: ['새로'], r_ronin: ['새로'], w_mediate: ['새로'], w_league: ['새로'], w_demon_chase: ['새로'],
  b_caravan: ['새로'], b_village: ['새로'], b_army: ['새로'], b_duel: ['새로'],
  f_guest: ['새로'], f_land: ['새로'], f_recruit: ['새로'], f_split: ['새로'], f_rival: ['새로'], f_court: ['새로'],
  // 생업과 큰 거래
  cr_bandit_tax: ['새로'], cr_big_customer: ['새로'], cr_rival_shop: ['새로'], cr_secret_recipe: ['새로'], cr_sword_order: ['새로'], c_smith_order: ['합침', 'cr_sword_order'], c_smith_divine: ['합침', 'cr_sword_order'], cr_wuxia_patient: ['새로'], c_doctor_wound: ['합침', 'cr_wuxia_patient'],
  c_cook_guest: ['새로'], c_cook_contest: ['새로'], c_cook_poison: ['새로'], c_merchant_deal: ['새로'], c_scholar_poem: ['새로'], c_thief_big: ['새로'], c_thief_chase: ['새로'], c_troupe_tour: ['새로'], c_troupe_noble: ['새로'], c_farm_famine: ['새로'], c_geo_tomb: ['새로'], c_military_border: ['새로'], c_eunuch_court: ['새로'],
  // 집안과 연분
  fm_spouse_quarrel: ['새로'], fm_ancestral: ['새로'], fm_parent_sick: ['새로'], lf_parent_death: ['새로'], fm_sibling_trouble: ['새로'], fm_child_talent: ['새로'], lv_meet: ['새로'], lv_proposal: ['새로'], lv_rival: ['새로'], lv_elope: ['새로'],
  // 사문과 고비
  ms_teach: ['새로'], ms_library: ['새로'], ms_jealous: ['새로'], ms_master_dies: ['새로'], lf_midlife: ['새로'], lf_retire: ['새로'],
  st_revenge: ['새로'], st_pursuit: ['새로'], st_betrayal: ['새로'], st_meridian: ['새로'], st_deviation: ['새로'], st_disciple_ask: ['새로'], hd_exposed: ['새로'],
  // 기연
  qy_spring: ['새로'], qy_dying_master: ['새로'], qy_cliff: ['새로'], qy_cave_art: ['새로'], qy_hermit: ['새로'], qy_beast_core: ['새로'], qy_herb: ['새로'], qy_misread: ['새로'],
  // 빼는 것
  gt_breakthrough: ['뺌', '경지의 벽은 px_wall 장면이 맡는다. 관문 갈래는 아무도 뽑지 않아 한 번도 뜨지 않는다'],
  gt_entrance: ['뺌', '입문 시험은 px_trial 장면이 맡는다. 관문 갈래는 뽑히지 않는다'],
  gt_exam: ['뺌', '과거는 생업의 과거 길이 치른다. 관문 갈래는 뽑히지 않는다'],
  gt_promotion: ['뺌', '직급이 오르는 일은 사문의 승급이 맡는다. 관문 갈래는 뽑히지 않는다'],
  cr_contest: ['뺌', '장인의 겨루기는 숙수의 경연과 가게 다툼이 맡는다. 관문 갈래는 뽑히지 않는다'],
  bg_yongbong: ['뺌', '용봉지회는 대회 엔진(tournaments.js)이 치른다. 까닭 없이 끼어드는 옛 틀이다'],
  bg_tomb: ['뺌', '무덤 소문은 r_rumor와 c_geo_tomb에서 이어진다. 큰 갈래는 뽑히지 않는다'],
  bg_tournament: ['뺌', '비무 대회는 대회 엔진(tournaments.js)이 치른다. 큰 갈래는 뽑히지 않는다'],
  bg_manual: ['뺌', '비급 쟁탈은 까닭도 임자도 없이 벌어졌다. 비급은 기연과 스승에게서만 온다'],
  bg_weapon: ['뺌', '신병 쟁탈은 까닭 없이 벌어졌다. 이름난 칼은 rm_strange_sword가 맡는다'],
  bg_annihilate: ['뺌', '문파 멸문은 세계 층의 전쟁이 실제 세력으로 치른다. 큰 갈래는 뽑히지 않는다'],
  bg_bloodfeast: ['뺌', '피의 잔치는 누가 왜 불렀는지가 없다. 큰 갈래는 뽑히지 않는다'],
  wd_war_draft: ['뺌', '징집은 세계 층의 전쟁과 c_military_border가 맡는다. 세계 갈래는 뽑히지 않는다'],
  wd_zhengmo: ['뺌', '정마 전쟁은 무림대전 엔진이 치른다. 세계 갈래는 뽑히지 않는다'],
  wd_famine: ['뺌', '흉년은 c_farm_famine과 rm_refugees에서 겪는다. 세계 갈래는 뽑히지 않는다'],
  wd_plague: ['뺌', '역병은 xy_plague_help에서 겪는다. 세계 갈래는 뽑히지 않는다'],
  wd_dynasty: ['뺌', '왕조가 흔들리는 일은 나라의 연표가 맡는다. 고른 것이 아무것도 바꾸지 않았다'],
  lf_coming_of_age: ['뺌', '성인식은 src/data/scenes/act_trial.js가 치른다. 이 틀은 무게가 없어 뜨지 않는다'],
  fm_child_born: ['뺌', '아이가 태어나는 일은 집안 엔진(romance.js)이 직접 보여 준다'],
  ms_errand: ['뺌', '고를 것이 하나뿐이었다. 스승의 심부름은 사문 임무가 까닭과 함께 준다'],
  rs_dream: ['뺌', '꿈의 까닭이 없고 무엇을 골라도 달라지는 것이 없었다'],
  ep_named: ['뺌', '별호는 makeEpithet이 지난 일에서 뽑아 붙인다. 이 틀은 무게가 없어 뜨지 않는다'],
  ep_big: ['뺌', '별호는 makeEpithet이 지난 일에서 뽑아 붙인다. 이 틀은 무게가 없어 뜨지 않는다'],
  // 늙은 날
  st_challenger: ['새로'], ag_young_challenger: ['합침', 'st_challenger'], ag_ev_white: ['합침', 'st_challenger'], ag_ev_ripe: ['합침', 'st_challenger'], ag_ev_round: ['합침', 'st_challenger'],
  lf_old_age: ['새로'], ag_ev_joint: ['합침', 'lf_old_age'], ag_ev_breath: ['합침', 'lf_old_age'], ag_ev_stroke: ['합침', 'lf_old_age'], ag_ev_scatter: ['합침', 'lf_old_age'],
  ag_ev_eyes: ['새로'], ag_ev_ears: ['합침', 'ag_ev_eyes'], ag_ev_teeth: ['합침', 'ag_ev_eyes'], ag_ev_scar: ['새로'], ag_ev_dotage: ['새로'],
  ag_disciple_leaves: ['새로'], ag_last_lesson: ['새로'], ag_will_book: ['합침', 'ag_last_lesson'], ag_ev_hands: ['합침', 'ag_last_lesson'], ag_ev_stubborn: ['새로'], ag_split: ['새로'], ag_ev_greed: ['합침', 'ag_split'],
  ag_teach_grand: ['새로'], lk_b_o_grandkid: ['합침', 'ag_teach_grand'], ag_ev_grand: ['새로'],
  ag_ev_lonely: ['새로'], ag_advice: ['새로'], ag_ev_retired: ['새로'], ag_old_flame: ['새로'], lk_a_o_oldlove: ['합침', 'ag_old_flame'], lk_b_o_old_flame: ['합침', 'ag_old_flame'], ag_homecoming: ['새로'],
  ag_enemy_son: ['새로'], lk_a_o_grudge: ['합침', 'ag_enemy_son'], ag_ev_regret: ['새로'], ag_last_duel: ['새로'], ag_obituary: ['새로'], ag_old_blade: ['새로'], ag_ev_edge: ['새로'], ag_ev_accept: ['새로'], ag_ev_glory: ['새로'],
  ag_village_elder: ['새로'], ag_ev_vigor: ['새로'], ag_ev_flame: ['새로'],
  // 얼굴로 겪는 일
  lk_f_abduct: ['새로'], lk_f_bandit: ['합침', 'lk_f_abduct'], lk_a_y_cult: ['합침', 'lk_f_abduct'], lk_m_bossam: ['합침', 'lk_f_abduct'],
  lk_f_suitors: ['새로'], lk_f_concubine: ['합침', 'lk_f_suitors'], lk_a_y_broken: ['합침', 'lk_f_suitors'], lk_a_o_flatter: ['합침', 'lk_f_suitors'],
  lk_match_refused: ['새로'], lk_b_y_inlaw: ['합침', 'lk_match_refused'], lk_b_o_daughter: ['합침', 'lk_match_refused'], lk_a_o_inlaw: ['합침', 'lk_match_refused'],
  lk_f_leer: ['새로'], lk_a_y_shop: ['합침', 'lk_f_leer'], lk_stalker: ['합침', 'lk_f_leer'],
  lk_jealous: ['새로'], lk_a_y_well: ['합침', 'lk_jealous'], lk_a_a_troupe: ['합침', 'lk_jealous'], lk_a_a_rumor: ['합침', 'lk_jealous'],
  lk_m_widow: ['새로'], lk_m_courtesan: ['합침', 'lk_m_widow'], lk_honeytrap: ['합침', 'lk_m_widow'], lk_a_y_thief: ['합침', 'lk_m_widow'],
  lk_a_y_banquet: ['새로'], lk_a_y_tanhwa: ['합침', 'lk_a_y_banquet'], lk_a_y_banner: ['합침', 'lk_a_y_banquet'], lk_a_a_feast: ['합침', 'lk_a_y_banquet'],
  lk_a_a_deal: ['새로'], lk_a_o_geomancer: ['합침', 'lk_a_a_deal'], lk_a_o_herb: ['합침', 'lk_a_a_deal'], lk_a_a_cook: ['합침', 'lk_a_a_deal'], lk_a_a_mudang: ['합침', 'lk_a_a_deal'],
  lk_a_a_doctor: ['새로'], lk_a_a_eunuch: ['합침', 'lk_a_a_doctor'], lk_painter: ['새로'], lk_a_y_sect: ['새로'], lk_a_a_magistrate: ['새로'],
  lk_looked_down: ['새로'], lk_b_a_parade: ['합침', 'lk_looked_down'],
  lk_b_y_tavern_job: ['새로'], lk_b_a_merchant: ['합침', 'lk_b_y_tavern_job'], lk_b_a_cook: ['합침', 'lk_b_y_tavern_job'], lk_b_a_smith: ['합침', 'lk_b_y_tavern_job'], lk_b_o_geomancer: ['합침', 'lk_b_y_tavern_job'], lk_b_y_clown: ['합침', 'lk_b_y_tavern_job'],
  lk_b_a_framed: ['새로'], lk_b_y_wanted: ['합침', 'lk_b_a_framed'], lk_b_a_ghost: ['합침', 'lk_b_a_framed'],
  lk_b_a_collect: ['새로'], lk_b_y_escort: ['합침', 'lk_b_a_collect'], lk_b_y_overheard: ['새로'], lk_b_o_eunuch: ['합침', 'lk_b_y_overheard'], lk_b_o_herb_sapa: ['합침', 'lk_b_y_overheard'],
  lk_b_y_doctor: ['새로'], lk_b_a_mudang: ['합침', 'lk_b_y_doctor'], lk_b_a_blind_suitor: ['새로'], lk_b_y_mask: ['합침', 'lk_b_a_blind_suitor'],
});

// ───────── 이 묶음의 장면들이 함께 쓰는 손 ─────────
const X = G.EVC = {};
// c.f: 원래 사건 틀의 id. 합친 장면은 이것으로 어느 까닭으로 온 일인지 안다
// 처음 만난 사람은 처음 불릴 때 한 번만 하는 일을 앞에 붙인다(「중매쟁이 유하」). 앞글이 이미 누구인지 밝혔거나 남의 말 속에서 먼저 불리면 붙이지 않는다
const intro = c => text => {
  for (const k in c.fresh) {
    const n = c.cast[k], role = c.fresh[k], i = n && n.name && c.label[k] === n.name ? text.indexOf(n.name) : -1;
    if (i < 0) continue;
    delete c.fresh[k];
    const pre = text.slice(0, i), w = role.split(' '), said = (pre.match(/"/g) || []).length % 2;
    const last = w[w.length - 1], met = pre.includes(last), near = w.some(x => x.length > 1 && pre.slice(-9).includes(x));
    const tail = met || w.some(x => x.length > 1 && pre.slice(-18).includes(x));
    if (said || near || (tail && /^(사람|자)$/.test(last))) continue;
    text = pre + (tail ? last : role) + ' ' + text.slice(i);
  }
  // 이름 뒤의 「였다·네」는 받침에 맞춘다
  for (const k in c.cast) { const n = c.cast[k] && c.cast[k].name; if (n && (n.charCodeAt(n.length - 1) - 0xAC00) % 28) text = text.split(n + '였다').join(n + '이었다').split(n + '네 ').join(n + '이네 '); }
  return text;
};
// 일찍 부모를 여읜 아이의 집: 어린 날 장면의 아버지·어머니 자리를 작은아버지·작은어머니가 대신한다(2026-12-24 한 생 읽기: 태어난 해에 여읜 아버지가 콩값을 물어 주러 나갔다). 남의 부모(제·네·그 집·아이…)는 그대로 둔다
const HOME = new Set('k_puppy k_corpse k_sick k_beast k_rain k_errand al_friend_base al_friend_home hs_enter hs_fee hs_exam hd_enter hd_mabu hf_ox hf_rent hm_peddle hh_trap hsm_temper hm_shop al_flood lk_mocked lk_kid_lure lk_f_suitors lk_match_refused'.split(' '));
const kin = (c, text) => {
  const not = '(?<!(?:제|네|우리|애|아이|그 집|집|엄마|시|할|큰|작은) ?)';
  if (!c.dad) text = text.replace(new RegExp(not + '아버지', 'g'), '작은아버지').replace(/네 아비/g, '네 작은아비').replace(/(^|[^가-힣}])네 아버지/g, '$1네 작은아버지');
  if (!c.mom) text = text.replace(new RegExp(not + '어머니', 'g'), '작은어머니');
  return text;
};
// 고른 말은 기록에도 그대로 남으므로 선택지 글도 같은 손을 거친다
const kinOpts = id => { const D = A[id]; if (!D || D.kin) return; D.kin = 1; for (const h of D.happen) { const f = h.opts; h.opts = c => (typeof f === 'function' ? f(c) : f).map(o => typeof o.t === 'string' ? Object.assign({}, o, { t: kin(c, o.t) }) : o); } };
// 남이 나를 부르는 말: 여자로 태어난 생에서는 그 장면에서 나를 가리키는 말만 바꾼다. 남을 가리키는 할아버지·형은 건드리지 않는다
const SHE = {
  k_bully: [['저 형이 아니라고', '저 누나가 아니라고']], al_haunted: [['형들', '오빠들']],
  fr_oath: [['형이라고 해야 할지 아우라고 해야 할지', '누님이라고 해야 할지 아우라고 해야 할지'], ['형님, 하고 대답해', '아우님, 하고 대답해']],
  rm_wanted: [['저 아저씨 얼굴이', '저 아주머니 얼굴이']],
  lf_midlife: [['아니, 아저씨. 아니', '아니, 아주머니. 아니'], ['"형이라고 불러라."', '"누님이라고 불러라."'], ['끝까지 아저씨라고', '끝까지 아주머니라고'], ['형은 좀. 우리 아버지보다', '누님은 좀. 우리 어머니보다'], ['아저씨까지는 해 드릴게요. 할아버지라고', '아주머니까지는 해 드릴게요. 할머니라고']],
  st_challenger: [['영감, 그 나이에', '할멈, 그 나이에'], ['영감… 아니', '할멈… 아니'], ['면발이 수염에', '면발이 비녀에']], lf_old_age: [['할아버지', '할머니']], ag_ev_grand: [['노인장', '노파'], ['할아버지', '할머니'], ['영감님', '할머니']], ag_homecoming: [['저 할아버지', '저 할머니'], ['할아버지도 재요', '할머니도 재요']], ag_ev_glory: [['영감님이 뭘', '할머니가 뭘'], ['할아버지, 안 다치', '할머니, 안 다치']],
  ag_ev_eyes: [['할아버지', '할머니']], ag_ev_scar: [['할아버지', '할머니']], ag_ev_dotage: [['할아버지', '할머니']], ag_teach_grand: [['할아버지', '할머니']], ag_ev_edge: [['할아버지', '할머니']],
  ag_old_flame: [['수염이 짝짝이더라니', '머리가 짝짝이더라니']], ag_ev_regret: [['아저씨 우리 집', '아주머니 우리 집']], ag_ev_flame: [['노인장, 왜', '할멈, 왜']],
  rq_escort: [['아저씨 아버지나', '아주머니 아버지나']], rm_ferry: [['아저씨, 노', '아주머니, 노']], rm_inn_brawl: [['아저씨, 가사', '아주머니, 가사']], xy_tyrant_son: [['아저씨가', '아주머니가']], w_duel_watch: [['아저씨도 하나', '아주머니도 하나']],
  lk_b_y_tavern_job: [['할아범', '할멈']],
  lk_b_a_collect: [['저 아저씨', '저 아주머니']], lk_b_y_overheard: [['형님', '누님'], ['아저씨는 왜', '아주머니는 왜']],
};
const she = (id, text) => (SHE[id] || []).reduce((x, [a, b]) => x.split(a).join(b), text);
X.base = (P, t) => { if (HOME.has(t.id)) kinOpts(t.id); const o = t.from || t, S = AC(), c = { f: o.id, a: t.arg || {}, b: P.member ? S.bucket(P) : null, kid: P.age <= 12, mom: S.kin(P, '어머니'), dad: S.kin(P, '아버지'), cast: {}, label: { at: o.at || '길가' }, fresh: {} }; const nm = intro(c), f = P.sex === 'f' && SHE[t.id]; c.fix = x => { if (f) x = she(t.id, x); return nm(HOME.has(t.id) ? kin(c, x) : x); }; return c; };
// 새 사람. named:false면 이름 대신 하는 일로 부른다(점소이, 의원). band는 자리표에 없는 무인의 경지 폭이다(docs/rules N1)
X.who = (c, key, role, o = {}) => { const n = I().makeNpc(c.P, role, o.d || [-3, -2], Object.assign(o.sex ? { sex: o.sex } : {}, o.band ? { band: o.band } : {})); if (o.age) { n.age = Math.max(4, Math.round(o.age)); n.born = c.P.year - n.age; } if (o.realm != null) n.realm = o.realm; if (o.org !== undefined) n.org = o.org; G.LIFE.ACT.join(c.P, n); c.cast[key] = n; c.label[key] = o.named === false ? (o.call || role) : n.name; if (o.named !== false && c.fresh && o.intro !== false) c.fresh[key] = o.intro || role; return n; };
// 제 삶이 따로 적힌 이름난 인물(V2_LEADS). 칼을 전당포에 맡긴 벗, 달아나자는 정인 같은 남의 사연을 씌우지 않는다
X.lead = b => !!(b.v2id && (G.V2_LEADS || {})[b.v2id]);
// 아는 사람. test가 맞는 산 사람을 찾고, 없으면 만들어 채운다
X.old = (c, key, test, role, o = {}) => { const S = AC(), l = c.P.bonds.filter(b => S.alive(b) && !b.far && !(role && X.lead(b)) && test(b)); if (l.length) { l.sort((a, b) => (b.bond || 0) - (a.bond || 0)); c.cast[key] = l[0]; c.label[key] = o.named === false ? (o.call || role) : l[0].name; return l[0]; } return role ? X.who(c, key, role, o) : null; };
X.rel = r => b => (b.rels || []).includes(r);
X.role = re => b => re.test(b.role || '');
X.W = (...ids) => c => ids.includes(c.f) ? 1 : 0;
const cut = l => { const x = l && l.length && typeof l[l.length - 1] === 'object' && !Array.isArray(l[l.length - 1]) ? l[l.length - 1] : null; const o = Object.assign({ beats: x ? l.slice(0, -1) : l || [] }, x || {}); return o; };
// 결과의 { on }: 그 결과만 다른 사람에게 닿는다. 엔진은 선택지의 on만 보므로 보상을 이어지는 빈 대목으로 옮긴다
const aim = o => { if (o.on && o.fx && !o.go && !o.next) { o.next = { open: [], fx: o.fx, on: o.on }; delete o.fx; } return o; };
// ck: 판정이 있는 길, go: 판정이 없는 길. 글 묶음의 마지막 칸에 { fx, next, go, cls }를 단다
X.ck = (id, t, c, ok, ng, x) => { const m = c.match(/^(\D+)(\d+)$/); return Object.assign({ id, t, c: m[1], dc: +m[2], res: (_c, good) => { const l = good ? ok : ng; return aim(cut(typeof l === 'function' ? l(_c) : l)); } }, x); };
X.go = (id, t, l, x) => Object.assign({ id, t, res: _c => aim(Object.assign({ cls: 'ok' }, cut(typeof l === 'function' ? l(_c) : l))) }, x);
// F: 칼을 맞대는 길. 이기고 지는 데 따라 이어질 글이 갈린다. 상대가 죽었으면 dead 글을 쓴다
X.F = (key, title, o, win, lose, dead) => function* (c, P) { const n = c.cast[key], r = yield* I().fightAsk(P, n, title, o || {}); if (!P.alive) return null; const w = r && r.win, l = w ? (n.alive === false && dead ? dead : win) : lose, y = cut(typeof l === 'function' ? l(c, r) : l); return { open: y.beats, fx: y.fx, next: y.next, go: y.go, bad: !w, cls: w ? 'ok' : 'ng', on: y.on || key }; };
// 식구를 장면에 세운다. 결과의 bond가 그 사람에게 닿는다(main이 없으면 아무에게도 닿지 않는다)
const kinAt = X.kinAt = (c, key, r) => { const b = AC().kin(c.P, r); if (b) { c.cast[key] = b; c.label[key] = r; } return b; };
const { base, who, old, rel, role, W, ck, go, F } = X;

// ═════════ 놀이 ═════════
// 집에 술 취하면 손이 올라가는 부모가 아직 있는가(src/engine/cultivation/heart.js ARC.주벽, 원장 L-I110)
const drunkKin = P => { const n = (P.bonds || []).find(b => b && b.alive !== false && b.sok && b.sok.k === '주벽' && !b.sok.end && (b.rels || []).some(r => r === '아버지' || r === '어머니')); return n ? { n, k: n.rels.includes('어머니') ? '어머니' : '아버지' } : null; };
A.k_puppy = { max: 1, ctx: base, happen: [
{ id: 'cloth', title: '쪽빛 헝겊', main: 'o', w: () => 2, prep: c => { who(c, 'o', '약방 노인', { named: false, sex: 'm', age: 71, realm: 0, org: null }); },
  open: ['비를 피해 처마 밑에 들어갔더니 먼저 온 것이 있었다. 누렁이였다. 나를 보고도 달아나지 않고 자리를 조금 비켜 주었다.', '뒷다리에 쪽빛 헝겊이 감겨 있었다. 매듭이 단정했다. 비가 그쳤는데도 누렁이는 처마 밑에서 나오지 않고 골목 끝만 보았다.'],
  opts: () => [
    ck('cloth', '헝겊과 같은 빛깔을 찾아 장터를 돌아본다', '수읽기45', ['약방에서 약첩을 싸는 천이 그 빛깔이었다. 가게 문은 닫혀 있었다. 누렁이가 먼저 뒷문을 긁었다.', '한참 만에 노인이 기둥을 짚으며 나왔다. 여러 날 앓은 얼굴이었다. 누렁이를 보더니 문지방에 그대로 앉아 버렸다.', ['o', '', '찾으러 못 나갔다. 내가 못 나갔어.'], '누렁이는 노인의 무릎에 턱을 올렸다. 나는 부엌에 물 한 솥을 끓여 놓고 나왔다.', { fx: ['align+3', 'fame+5', 'rel:아는 사람'] }], ['포목점에서도 염색집에서도 모른다고 했다. 해가 기울 때까지 돌다가 처마 밑으로 돌아왔더니 누렁이가 없었다. 흙에 발자국 세 개짜리 줄이 골목 안쪽으로 나 있었다.', '며칠 뒤 약방 앞을 지나는데 문 안에서 꼬리로 마루를 치는 소리가 났다.', { fx: ['align+1'] }], { on: 'o' }),
    go('home', '품에 안고 집으로 데려간다', c => drunkKin(c.P) ? [(d => `${d.k === '어머니' ? '어머니' : '아버지'}는 그날도 술 냄새를 풍기며 들어왔다. 누렁이가 짖자 ${d.k === '어머니' ? '어머니' : '아버지'}의 발이 먼저 나갔다. 누렁이는 깨갱 소리를 내며 마루 밑으로 기어들어 갔다.`)(drunkKin(c.P)), '그 밤 마루 밑에 같이 들어가 누렁이를 안고 잤다. 이튿날 아침 술이 깬 얼굴이 마루 밑을 들여다보고는 아무 말 없이 밥 한 덩이를 밀어 넣었다. 가을에 목줄을 풀어 주자 누렁이는 약방 뒷문으로 뛰어갔다. 우리 집보다 나은 집이었다.', { fx: ['grow:의지', 'align+2'] }] : [c.mom ? '어머니는 누렁이를 보고, 쌀독을 보고, 나를 보았다. 그날 저녁부터 내 밥그릇에서 한 숟갈씩 덜어 주기로 했다.' : '집에서는 먹일 것이 없다고 했다. 내 밥에서 한 숟갈씩 덜어 주기로 했다.', '누렁이는 잘 먹고 잘 잤다. 그런데 해 질 녘이면 꼭 담 밑에 앉아 골목 끝을 보았다. 가을에 목줄을 풀어 주자 뒤도 안 돌아보고 뛰어갔다. 따라가 보니 약방 뒷문이었다.', { fx: ['grow:성품', 'align+2'] }], { on: 'o' }),
    go('leave', '마른 짚을 깔아 주고 내 갈 길을 간다', ['이튿날 가 보니 짚은 눌려 있고 아무도 없었다. 쪽빛 실 한 올이 처마 기둥에 걸려 있었다.']),
  ] },
{ id: 'nest', title: '까치 새끼', main: 'k', w: c => c.P.age >= 8 ? 1.4 : 0.6, prep: c => { who(c, 'k', '동네 아이', { age: c.P.age, realm: 0, org: null }); },
  open: ['아이들이 막대기로 무언가를 뒤집고 있었다. 까치 새끼였다. 날개가 덜 자라 땅에 끌렸다. 위에서는 어미가 나무를 옮겨 다니며 짖어 댔다.', ['k', '제일 앞에 있던 {k|이가} 막대기를 내게 내밀었다.', '너도 한번 해 봐. 뒤집으면 못 일어나.'], '새끼는 부리를 벌리고 있었는데 소리는 나지 않았다.'],
  opts: () => [
    ck('climb', '새끼를 옷 속에 넣고 나무를 탄다', '유연45', ['둥지는 생각보다 높았다. 어미가 내 정수리를 쪼았다. 한 번, 두 번, 피가 나도록 쪼았다. 새끼를 밀어 넣고 내려오는데도 따라오며 쪼았다.', '내려와 보니 아이들은 다 가고 {k|이가} 내 신발을 들고 서 있었다.', ['k', '신발을 내밀다 말고 {k|이가} 제 정수리를 만졌다.', '너 여기 피 나. 막 나. 안 아파? 나 같으면 벌써 울었다. 울어도 돼, 나만 있어.'], { fx: ['grow:유연', 'align+2', 'rel:아는 사람'] }], ['중턱에서 가지가 부러졌다. 새끼를 안 깔아뭉개려고 등으로 떨어졌다. 한동안 숨이 안 쉬어졌다.', ['k', '{k|이가} 막대기를 버리고 달려왔다.', '야, 죽었어? 야!'], '결국 {k|이가} 올라갔다. 나보다 나무를 잘 탔다.', { fx: ['hurt:경상', 'rel:아는 사람', 'align+1'] }]),
    go('stick', '막대기를 받아 들고 무릎에 대어 분지른다', ['딱 소리가 나자 다들 조용해졌다. {k}의 눈이 가늘어졌다. 때릴 줄 알고 이를 물었는데 {k|이가} 침을 뱉고 돌아섰다.', '새끼는 담 밑 바구니에서 키웠다. 어미가 날마다 와서 먹였다. 나는 바구니만 지켰다. 스무 날쯤 지난 아침에 바구니가 비어 있었다.', { fx: ['grow:의지', 'align+2'] }]),
    go('watch', '막대기를 받아 들고 아이들이 하는 대로 한다', ['한 번 뒤집었다. 손에 전해지는 것이 너무 가벼웠다. 두 번은 못 했다.', '해가 지고 혼자 다시 와 보니 새끼는 나무뿌리 사이에 끼어 움직이지 않았다. 어미는 그때까지 짖고 있었다. 흙을 파서 묻고 돌을 얹었다.', { cls: 'ng', fx: ['align-1', 'grow:성품:0.02'] }]),
  ] },
] };

A.k_lost = { max: 1, ctx: base, happen: [
{ id: 'hut', title: '길을 잃다', main: 'h', w: () => 2, prep: c => { who(c, 'h', '사냥꾼', { named: false, sex: 'm', age: 48, realm: 0, org: null }); },
  open: ['지름길이라고 들어선 길이 세 번째로 같은 바위 앞에 닿았다. 심부름 보따리를 바위에 내려놓고서야 길을 잃었다는 것을 알았다.', '해는 이미 산등성이에 걸렸다. 멀리서 늑대가 울었다. 울음이 그치자 다른 쪽에서 또 울었다. 대답하는 소리였다.', '귀를 기울이니 물소리가 희미하게 났다. 발밑에는 누가 밟아 눌러 놓은 풀이 한 줄로 이어져 있었다. 물소리와는 반대쪽이었다.'],
  opts: () => [
    ck('trail', '눌린 풀을 따라간다', '수읽기40', ['풀길은 똑바로 가지 않았다. 덫을 피해 굽은 길이었다. 그것을 알고부터 굽은 자리마다 똑같이 굽어 디뎠다.', '끝에 움막이 있었다. 불을 지피던 사내가 도끼를 들었다가 내려놓았다.', ['h', '', '이 길로 왔냐. 여기까지?'], '사내는 내가 디딘 자리를 하나하나 되물었다. 대답할 때마다 고개를 끄덕였다. 이튿날 마을 어귀까지 데려다주고는 돌아섰다.', ['h', '', '다시는 오지 마라. 덫이 네 발을 못 알아본다.'], { fx: ['grow:수읽기', 'grow:정신력', 'fame+3', 'rel:아는 사람'] }], ['풀길이 갑자기 끊겼다. 한 발 더 디디자 발목에 줄이 감기며 몸이 거꾸로 섰다. 밤새 나무에 매달려 있었다.', ['h', '새벽에 덫을 보러 온 사내가 나를 올려다보았다.', '...토끼가 아니네.'], '집에 돌아가니 보따리 속 떡이 죄다 뭉개져 있었다.', { fx: ['hurt:경상', 'grow:의지'] }], { on: 'h' }),
    ck('water', '물소리를 따라 내려간다', '지속45', ['물은 틀리지 않는다고 외할머니가 말한 적이 있었다. 넘어지고 젖으면서도 물을 놓치지 않았다. 깜깜해진 뒤로는 귀로만 걸었다.', '빨래터가 나왔다. 우리 동네 빨래터였다. 누가 두고 간 방망이가 달빛에 하얗게 보였다. 그것을 집어 들고서야 다리가 풀렸다.', { fx: ['grow:지속', 'grow:정신력:0.02'] }], ['물은 벼랑에서 떨어졌다. 나는 겨우 멈췄다. 신발 한 짝만 멈추지 못했다.', '벼랑 위에 쪼그려 앉아 밤을 샜다. 날이 밝자 횃불을 든 어른들이 반대쪽 산등성이에서 내 이름을 부르고 있었다. 목이 쉬어 대답이 나오지 않아 돌을 두드렸다.', { fx: ['hurt:경상', 'grow:의지'] }]),
    ck('tree', '바위 옆 소나무에 올라 허리끈으로 몸을 묶는다', '근력40', ['밤중에 눈 넷이 나무 밑에 와서 앉았다. 넷이 여섯이 되었다. 떡 냄새를 맡은 모양이었다. 보따리째 멀리 던졌다.', '날이 밝을 때까지 떡보자기가 찢기는 소리를 들었다. 외가에서 싸 준 떡은 못 가져왔다고 했더니 식구들이 아무도 떡 이야기를 하지 않았다.', { fx: ['grow:근력', 'grow:의지'] }], ['두 번 미끄러지고 세 번째에 겨우 올랐다. 손바닥이 다 벗겨졌다. 허리끈이 짧아 밤새 두 팔로 나무를 안고 있었다. 무엇이 밑에 왔다 갔는지는 모른다. 눈을 뜨지 않았다.', { fx: ['hurt:경상', 'grow:의지'] }]),
  ] },
] };

// 골목에서 힘으로 뺏는 아이들: 뺏는 까닭이 저마다 다르다
A.k_bully = { max: 3, gap: 1, ctx: base, happen: [
{ id: 'taffy', title: '골목대장', main: 'b', w: W('k_bully'), prep: c => { who(c, 'b', '골목대장 아이', { sex: 'm', age: Math.min(15, c.P.age + 2), realm: 0, org: null }); who(c, 's', '꼬마', { named: false, age: 6, realm: 0, org: null }); },
  open: ['꼬마가 울지도 못하고 입만 벌리고 있었다. {b|이가} 그 손에서 엿가락을 빼 갔기 때문이다. 골목에 있던 아이들이 하나씩 고개를 돌렸다.', ['b', '', '꼬우면 우리 형한테 일러 봐. 무관 다니는 우리 형.'], '이상한 것은 엿을 뺏고도 먹지 않는다는 점이었다. {b|은는} 엿을 품에 넣고 옷깃을 여몄다. 여민 옷깃 사이로 멍이 보였다. 어제오늘 생긴 것이 아니었다.'],
  opts: c => [
    ck('talk', '"그거 누구 갖다주는데?"', '성품45', ['{b|이가} 나를 노려보았다. 한참 그러더니 턱으로 골목 끝을 가리켰다.', ['b', '', '형이 기다린다고! 하루에 하나씩이야. 못 가져가면… 아 씨, 네가 뭔데 그런 걸 물어? 안 꺼져?'], '내 떡을 둘로 갈랐다. 큰 쪽을 {b}에게 주고 엿은 꼬마에게 돌려주게 했다. {b|은는} 떡을 형에게 가져가지 않았다. 담 뒤에서 제가 다 먹었다. 먹고 나서 맞으러 갔다.', { fx: ['next:kid_again:14', 'rel:벗', 'bond+10', 'align+3'], next: { title: '골목 끝의 형', main: 'b', open: ['골목 끝에 정말로 형이 서 있었다. 우리보다 머리 둘은 컸다. "\u2060오늘 건 어딨어. 뒤에 그건 뭐야. 친구냐? 네가 친구도 있어?"'], opts: () => [
      go('side', '{b}의 옆에 가서 선다', ['"\u2060둘이면 뭐, 두 개 내든가." 형이 손을 들었다. 둘이 한꺼번에 눈을 감았다. 손은 안 내려왔다. 우물가에서 아주머니 하나가 두레박을 든 채 이쪽을 보고 있었다.', ['b', '형이 가고 나서야 {b|이가} 숨을 쉬었다.', '너 다리 떨던데? 나는 안 떨었는데. …너 내일도 올 거야?'], { fx: ['bond+10', 'grow:의지'] }]),
      ck('dojo', '"무관 사범님이 형 찾던데요."', '지략40', ['형의 얼굴이 하얘졌다. "\u2060사범님이? 왜? 뭐래? 화나셨어?" 형은 옷깃을 여미고 뛰어갔다. 무관까지는 한참이었다.', ['b', '', '진짜야? 뻥이지? 뻥이지! 하하하! 우리 죽었다!'], '죽지는 않았다. 형은 무관에 갔다가 정말로 안 나온 날 값을 치르고 왔다. 며칠은 일어나 앉지도 못했다.', { fx: ['bond+10', 'grow:지략'] }], ['"\u2060사범님 어제부터 고향 가셨는데?" 형이 웃었다. 둘이 나란히 맞았다. 나란히 맞으니 덜 아팠다고 {b|이가} 우겼다.', { fx: ['hurt:경상', 'bond+8'] }]),
      go('go', '모퉁이에서 돌아선다', ['뒤에서 소리가 났다. 뛰어서 집에 왔다. 이튿날 {b|은는} 눈가가 퍼레져서 나왔다.', ['b', '', '뭘 봐. 떡 또 있냐?'], { fx: ['bond+2'] }]),
    ] } }], [['b', '{b}의 얼굴이 벌게졌다.', '누가 누구한테 갖다줘! 내가 먹는 거야!'], '그는 엿을 통째로 입에 넣고 와작와작 씹었다. 눈에 눈물이 고였다. 엿이 커서 그런 것 같지는 않았다.', { fx: ['bond-5'] }]),
    go('hit', '{b}의 멱살을 잡고 품에서 엿을 도로 꺼낸다', ['품에 손을 넣자 {b|이가} 주먹부터 날렸다.', { go: F('b', '골목대장', { spar: true }, ['{b|이가} 흙바닥에 앉아 코를 훔쳤다. 엿은 두 동강이 났다. 꼬마는 두 동강 난 것을 양손에 하나씩 쥐고 뛰어갔다.', '그날부터 아이들이 내 뒤를 따라다녔다. 해 질 녘에 {b}의 형이 골목에 나타났다. 나를 찾는 줄 알았는데 {b|을를} 끌고 갔다. 졌다는 까닭이었다.', { fx: ['fame+5', 'grow:근력', 'trait:골목대장', 'title:골목대장'] }], ['눈두덩이 부어 앞이 안 보였다. {b|은는} 나를 깔고 앉아 있다가 엿을 꺼내 보더니, 부러진 쪽 하나를 꼬마 발밑에 던졌다. 까닭은 말하지 않았다.', { fx: ['grow:의지:0.02'] }]) }]),
    go('adult', '우물가의 어른들을 부르러 간다', ['아주머니 둘이 와서 {b}의 귀를 잡았다. 엿은 꼬마에게 돌아갔다. {b|은는} 끌려가면서도 나를 보지 않고 골목 끝만 보았다.', '이튿날 {b}의 한쪽 눈이 감겨 있었다. 우물가에서 그 말을 꺼내자 아주머니 하나가 두레박을 더 세게 내렸다. "\u2060얘, 남의 집 일이다. 너희 엄마한테도 말하지 마라. 말 많은 집 애라는 소리 듣는다."', { fx: ['align+2', 'bond-5'] }]),
  ] },
{ id: 'glare', title: '방앗간 뒤', main: 'b', w: W('lk_b_kid_glare'), prep: c => { who(c, 'b', '골목대장 아이', { sex: 'm', age: Math.min(15, c.P.age + 1), realm: 0, org: null }); who(c, 's', '꼬마', { named: false, age: 6, realm: 0, org: null }); },
  open: ['방앗간 뒤를 지나다가 {b} 패거리와 마주쳤다. 셋이 꼬마 하나를 벽에 세워 두고 있었다. 내가 멈추자 {b|이가} 돌아보았다.', ['b', '', '뭘 봐, 두꺼비.'], '그런데 말끝이 조금 늦었다. 옆의 둘은 벌써 반걸음 물러나 있었다. 이 골목에는 내가 눈을 부릅뜨면 꿈에 나온다는 말이 돌았다. 나는 그 말이 싫었다.'],
  opts: () => [
    ck('stare', '아무 말 없이 {b|을를} 빤히 본다', '정신력40', ['열을 셀 동안 눈을 깜박이지 않았다. 여덟쯤에 하나가 달아났고, 아홉에 또 하나가 달아났다. {b|은는} 열까지 버티다가 엿을 땅에 놓고 갔다.', '꼬마에게 엿을 주워 주었다. 꼬마는 엿을 받고도 가지 않고 나를 올려다보았다. 무섭냐고 묻자 고개를 저었다. 그러고는 뛰어갔다. 뛰어가다가 돌아보고, 또 뛰었다.', { fx: ['fame+5', 'grow:정신력'] }], ['셋을 셌을 때 {b|이가} 웃음을 터뜨렸다.', ['b', '', '봐, 그냥 못생긴 거잖아.'], '웃음이 옮아 둘도 다시 다가왔다. 꼬마만 웃지 않았다. 나는 얻어맞았고 꼬마는 그 틈에 달아났다. 그것으로 됐다고 집에 가면서 생각했다.', { fx: ['hurt:경상', 'align+2'] }]),
    go('hand', '셋 사이로 걸어 들어가 꼬마의 손을 잡고 나온다', ['아무도 막지 않았다. 등 뒤에서 욕이 날아왔다. 꼬마의 손이 축축했다.', '집 앞까지 데려다주자 문을 연 아주머니가 나를 보고 흠칫하더니 꼬마를 제 등 뒤로 숨겼다. 문이 닫힌 뒤에 안에서 꼬마가 큰 소리로 말하는 것이 들렸다. 아니라고, 저 형이 아니라고.', { fx: ['align+3', 'grow:성품'] }], { if: c => c.P.sex === 'm' }),
    go('hand2', '셋 사이로 걸어 들어가 꼬마를 업고 나온다', ['아무도 막지 않았다. 등 뒤에서 욕이 날아왔다. 꼬마가 내 목을 꽉 안았다.', '집 앞까지 데려다주자 문을 연 아주머니가 나를 보고 흠칫하더니 꼬마를 받아 등 뒤로 숨겼다. 문이 닫힌 뒤에 안에서 꼬마가 큰 소리로 말하는 것이 들렸다. 아니라고, 저 누나가 아니라고.', { fx: ['align+3', 'grow:성품'] }], { if: c => c.P.sex !== 'm' }),
    go('pass', '못 본 척 방앗간을 돌아 나간다', ['뒤에서 꼬마가 우는 소리가 났다. 두꺼비가 갔다고 {b|이가} 말했다. 웃음소리가 났다. 내 걸음이 빨라졌다.', { cls: 'ng', fx: ['align-1'] }]),
  ] },
{ id: 'lunch', title: '사형의 손버릇', main: 'b', w: W('hd_senior'), prep: c => { who(c, 'b', '무관 사형', { sex: 'm', age: Math.min(17, c.P.age + 2), realm: 0 }); },
  open: ['사범이 관주에게 불려 가면 {b|이가} 빈 보자기를 들고 마당을 돈다. 아이들은 말없이 도시락을 꺼낸다. 오늘은 내 차례였다. 깨소금을 넣은 주먹밥 두 개였다.', ['b', '', '사형한테 바치는 거다. 무관 법도도 모르냐?'], '보자기는 여섯 사람 것을 걷었는데 {b|이가} 먹는 것을 본 적은 없다. 수련이 끝나면 늘 제일 먼저 나갔다. 보자기를 안고 뛰었다.'],
  opts: () => [
    go('one', '하나는 보자기에 넣고 하나는 {b}의 손에 쥐여 준다', ['{b|이가} 손에 놓인 주먹밥을 한참 보았다.', ['b', '', '이건 왜 따로 주냐.'], '따로 먹으라고 했다. 그는 담 쪽으로 돌아서서 먹었다. 네 입이었다. 먹고 나서 등을 돌린 채로 말이 터졌다.', ['b', '', '동생이 셋이야. 셋인데 다섯처럼 먹어. 가게 망하고부터는 저녁마다 내 얼굴이 아니라 내 손을 본다니까. 너 이거 떠들면 마보 두 배다.'], '다음 날부터 {b|은는} 내 앞을 그냥 지나갔다. 나는 그래도 두 개를 싸 달라고 했다.', { fx: ['rel:벗', 'bond+12', 'align+2'] }]),
    ck('chase', '순순히 내주고 수련이 끝난 뒤 따라가 본다', '순발40', ['{b|은는} 시장 뒤 빈 창고로 들어갔다. 판자 틈으로 들여다보니 꼬맹이 셋이 보자기를 풀고 있었다. {b|이가} 하나씩 나눠 주며 순서를 정했다. 제일 작은 아이부터였다.', '나는 돌아왔다. 누구에게도 말하지 않았다. 이튿날 마당에서 도시락을 펴 놓고, 많이 싸 왔으니 덜어 가라고 큰 소리로 말했다. 다른 아이들이 나를 보다가 하나둘 제 것을 폈다. {b|은는} 귀까지 빨개져서 서 있었다.', { fx: ['bond+12', 'grow:수읽기', 'align+2'] }], ['모퉁이를 돌자마자 {b|이가} 기다리고 있었다.', ['b', '', '따라오면 죽는다.'], '죽인다는 아이의 눈이 젖어 있었다. 보자기를 끌어안은 품이 주먹 쥔 것보다 단단했다. 나는 더 따라가지 못했다.', { fx: ['bond+3'] }]),
    go('spar', '"빼앗을 거면 대련으로 해요."', ['아이들이 둥글게 물러났다. {b|이가} 보자기를 조심스럽게 내려놓고 마당 가운데로 나왔다.', { go: F('b', '무관 사형', { spar: true }, ['{b|이가} 먼저 무릎을 꿇었다. 다리에 힘이 없었다. 그러고 보니 오늘 한 번도 마보를 끝까지 서지 못했다.', '이긴 사람은 난데 아무도 도시락을 도로 가져가지 않았다. 보자기는 그가 놓은 자리에 그대로 있었다. 내가 들어서 그에게 주었다.', { fx: ['grow:근력:0.01', 'fame+3', 'bond+5'] }], ['등이 바닥에 닿을 때까지 셋도 못 셌다. {b|은는} 손을 내밀어 일으켜 주고, 그 손으로 내 주먹밥을 가져갔다. 하나만 가져갔다.', { fx: ['hurt:경상'] }]) }]),
  ] },
{ id: 'cry', title: '뒷간 뒤의 울음', main: 'b', w: W('al_rival_cry'), prep: c => { old(c, 'b', role(/골목대장/), '골목대장 아이', { sex: 'm', age: Math.min(15, c.P.age + 1), realm: 0, org: null }); },
  open: ['해 질 녘, 뒷간에 가다가 벽 너머에서 누가 우는 소리를 들었다. 숨을 참아 가며 우는 소리였다. 그런 소리는 내가 잘 안다.', '{b}였다. 뺨이 부어 있었다. 주먹에도 피가 있었는데 제 것이 아닌 피였다.', ['b', '나를 보자 소매로 얼굴을 문질렀다.', c => LIFE.EVL.say(c.cast.b, { 여림: '보지 마… 보지 말라고. 말하면 나 진짜 큰일 나.', 차가움: '봤냐. 봤으면 잊어라. 못 잊으면 내가 잊게 해 준다.', 무뚝뚝: '가. 말하면 죽는다.', 기본: '보지 마! 말하면 죽여 버린다.' })], '저만치 담 밑에 작은 신발이 두 켤레 놓여 있었다. 하나는 그 집 막내 것이었다.'],
  opts: () => [
    go('sit', '등을 돌리고 옆에 앉는다', ['아무 말도 하지 않았다.', ['b', '', '가. 안 가? 가라고 했다.'], '세 번째는 말하지 않았다.', '어두워지고 나서야 띄엄띄엄 말했다.', ['b', '', '막내까지 때리잖아. 그래서 물었어. 형 손을. 이가 아직도 얼얼해. …근데 그 바보가 맨발로 도망갔어. 신을 신고 가야지, 신을.'], '둘이 신발을 한 짝씩 들고 막내를 찾으러 갔다. 막내는 우리 집 부엌에서 누룽지를 먹고 있었다.', { fx: ['next:kid_again:14', 'rel:벗', 'bond+20'] }]),
    ck('wash', '물을 떠 와서 말없이 내민다', '성품40', ['{b|은는} 물을 마시지 않고 손부터 씻었다. 피가 풀려 바가지가 불그스름해졌다.', ['b', '', c => LIFE.EVL.say(c.cast.b, { 여림: '막내한테는 말하지 마. 넘어졌다고 할 거야. 걔 알면 또 울어.', 밝음: '막내한테는 소랑 싸웠다고 할 거다. 소가 이겼다고. 너도 그렇게 말해라.', 무뚝뚝: '넘어진 거다. 너도 그렇게 말해라.', 기본: '막내한테는 넘어졌다고 할 거다. 너도 그렇게 말해라.' })], '그러겠다고 했다. 이튿날 골목에서 막내가 물었을 때 나는 형이 돌부리에 걸리는 걸 봤다고 했다. {b|이가} 뒤에서 듣고 있었다.', { fx: ['next:kid_again:14', 'rel:벗', 'bond+15', 'grow:성품'] }], ['{b|이가} 바가지를 쳐냈다. 물이 내 옷에 다 쏟아졌다. 그는 제가 더 놀란 얼굴을 했다. 그러고는 가 버렸다.', '다음 날 우리 집 문 앞에 마른 장작 한 단이 놓여 있었다. 누가 두고 갔는지 식구들은 끝내 몰랐다.', { fx: ['next:kid_again:14', 'bond+8'] }]),
    go('laugh', '골목으로 뛰어가 {b|이가} 운다고 소리친다', ['아이들이 몰려왔을 때 벽 뒤에는 아무도 없었다. 신발 두 켤레도 없어졌다. 아이들은 내가 거짓말을 했다고 했다.', '{b|은는} 그 뒤로 내게 시비를 걸지 않았다. 말도 걸지 않았다. 막내가 나를 볼 때마다 숨는 까닭은 한참 뒤에야 알았다.', { cls: 'ng', fx: ['bond-15'] }]),
  ] },
] };

// 담 너머로 배우는 아이: 서당과 무관, 그리고 그 소문의 끝
A.k_school = { max: 3, gap: 1, ctx: base, happen: [
{ id: 'wall', title: '서당 담 너머', main: 't', w: W('k_school'), prep: c => { who(c, 't', '서당 훈장', { named: false, call: '훈장', sex: 'm', age: 58, realm: 0, org: null }); },
  open: ['심부름 가는 길을 일부러 돌아 서당 담 밑으로 다닌 지 한 달이 되었다. 담 너머에서 읽는 소리를 따라 입술만 움직였다. 소리는 내지 않았다. 월사금을 낸 아이들 것이니까.', '훈장의 목소리는 요즘 부쩍 커졌다. 꼭 담 밖까지 닿게 하려는 것처럼 컸다. 오늘은 한 아이가 같은 데서 자꾸 막혔다. 안쪽이 조용해졌다.', ['t', '', '아는 사람 아무나 이어 보아라. 아무나.']],
  opts: () => [
    ck('shout', '담 너머로 다음 구절을 외친다', '이해45', ['내 목소리가 담을 넘어가는 것을 나도 들었다. 안쪽이 한 번 술렁였다. 달아나려는데 대문이 열렸다.', ['t', '훈장이 손짓했다.', '비 오는 날도 서 있더구나. 처마 밑으로 들어오너라. 자리는 없다.'], '그날부터 내 자리는 마루가 아니라 댓돌 옆이었다. 비를 안 맞는 자리였다.', { fx: ['grow:학식:0.03', 'rel:은인'] }], ['한 글자를 틀렸다. 안에서 웃음이 터졌다. 귀가 뜨거워 달음박질을 치는데 뒤에서 훈장이 웃은 아이들을 하나씩 일으켜 세우는 소리가 났다. 그럼 네가 이어 보라고.', '이튿날 담 밑에 가 보니 발 디딜 만한 돌 하나가 새로 놓여 있었다.', { fx: ['grow:학식'] }]),
    go('wood', '해가 진 뒤 훈장 댁 마당의 장작을 패 놓는다', ['이틀째에 훈장이 나왔다. 팬 장작을 발로 굴려 보았다.', ['t', '', '결이 다 어긋났다. 글도 이렇게 읽겠구나. 쯧, 도끼를 그리 쥐면 내년에 손가락으로 셈을 못 해.'], '사흘째에는 장작 위에 종이 한 장이 놓여 있었다. 글자 열 개가 적혀 있었다.', '장작을 팬 날마다 종이가 놓였다. 마주친 적은 별로 없다. 겨울이 끝날 때쯤 종이는 책 한 권만큼 두꺼워졌다.', { fx: ['grow:학식', 'grow:체력', 'rel:은인'] }]),
    go('quiet', '오늘도 입술만 움직이다 간다', ['훈장은 한참 기다리다가 제 입으로 구절을 이었다. 평소보다 천천히, 두 번 읽었다. 나는 그것을 다 외울 때까지 서 있다가 심부름을 늦었다.', { fx: ['grow:이해', 'grow:학식:0.01'] }]),
  ] },
{ id: 'dojo', title: '무관 엿보기', main: 't', w: W('k_dojo'), prep: c => { who(c, 't', '무관 관주', { named: false, call: '관주', sex: 'm', age: 52 }); },
  open: ['무관 담 아래에는 반들반들한 돌이 하나 있다. 그 위에 서면 코까지 담을 넘는다. 누가 먼저 놓았는지는 모른다. 돌이 닳은 것을 보면 한두 해 된 일이 아니다.', '오늘 배우는 자세는 어려웠다. 마당의 아이들도 자꾸 허리가 무너졌다. 나도 담을 붙든 채로 따라 해 보다가 고개를 드니 관주가 이쪽을 보고 있었다.'],
  opts: () => [
    ck('keep', '달아나지 않고 자세를 끝까지 선다', '의지45', ['다리가 떨려 돌이 흔들렸다. 관주는 마당을 한 바퀴 돌고 담 밑까지 와서 내 무릎을 올려다보았다.', ['t', '', '발끝이 벌어졌다. 안으로.'], '그 말만 하고 돌아갔다. 문으로 들어오라고는 하지 않았다. 대신 다음부터 어려운 자세는 꼭 담 쪽을 보고 가르쳤다.', { fx: ['grow:정교:0.03', 'rel:은인'] }], ['돌이 굴렀다. 나는 담 바깥으로, 기왓장은 담 안으로 떨어졌다. 엉덩이를 문지르며 누워 있는데 담 너머에서 관주가 말했다.', ['t', '', '기왓장 값은 마당 비질 열흘이다. 내일 새벽에 와라.'], '열흘 동안 마당을 쓸었다. 아이들이 나오기 전 마당에는 발자국이 남아 있었다. 그 발자국에 내 발을 대어 보았다.', { fx: ['hurt:경상', 'grow:정교', 'bond+5'] }]),
    go('run', '돌에서 뛰어내려 달아난다', ['골목 끝까지 달리고서야 뒤를 보았다. 아무도 따라오지 않았다.', '다음 날 돌은 그대로 있었다. 옆에 작은 돌 하나가 더 놓여 있었다. 키가 더 작은 아이도 올라설 수 있게 놓은 계단 같았다. 나는 며칠을 망설이다가 다시 올라갔다.', { fx: ['grow:순발', 'grow:정교:0.01'] }]),
  ] },
{ id: 'prodigy', title: '신동 소문', main: 't', w: W('k_prodigy'), prep: c => { old(c, 't', role(/훈장/), '서당 훈장', { named: false, call: '훈장', sex: 'm', age: 58, realm: 0, org: null }); },
  open: ['담 밑에서 주워들은 글을 저녁상에서 외웠더니 소문이 났다. 한 번 본 글은 다 외운다는 것이다. 한 번 본 적은 없었다. 서른 번 넘게 들었다.', '훈장이 사람을 보내 나를 불렀다. 마루에는 동네 어른이 여럿 앉아 있었다. 훈장이 펼친 책은 내가 들어 본 적 없는 것이었다.', ['t', '', '읽어 줄 테니 외워 보아라. 다들 그걸 보러 오셨다.']],
  opts: () => [
    ck('try', '눈을 감고 듣고, 들은 만큼 외운다', '이해60', ['여섯 줄이었다. 다섯 줄까지는 소리가 남아 있었고 여섯 줄째는 뜻을 짚어 메웠다. 글자 하나가 달랐다.', ['t', '훈장이 책을 덮었다.', '이 글자가 더 낫구나.'], '어른들이 무릎을 쳤다. 나는 신이 나서가 아니라 무서워서 울 뻔했다. 다음에는 일곱 줄을 읽어 줄 것 같았다.', { fx: ['fame+40', 'grow:학식', 'rel:은인'] }], ['세 줄에서 끊겼다. 누군가 혀를 찼다. 마루가 천천히 비었다.', '훈장은 가지 않은 나에게 식혜를 주고 다시 세 줄을 읽었다.', ['t', '', '세 줄도 많은 거다. 저 어른들은 한 줄도 못 외워. 아까 그 수염 긴 영감은 제 이름도 두 번 틀렸느니라.'], '그 말을 믿지는 않았는데 식혜는 다 마셨다.', { fx: ['fame-5', 'grow:학식:0.02'] }]),
    go('truth', '"한 번 듣고 외운 적 없어요. 서른 번 들었어요."', ['마루에서 웃음이 났다. 몇은 일어나서 갔다. 훈장만 웃지 않았다.', ['t', '', '담 밑에 서른 번을 왔다는 말이로구나.'], ['t', '', '가져가거라. 다 외우거든 가져오고. 침 발라 넘기면 돌려받지 않겠다.'], '가을에 가져갔다. 마루에 구경꾼은 없었고 감이 한 접시 놓여 있었다.', { fx: ['fame+10', 'grow:학식:0.03', 'rel:은인', 'bond+8'] }]),
  ] },
] };

A.k_escort = { max: 1, ctx: base, happen: [
{ id: 'ankle', title: '표국 구경', main: 'e', w: () => 1, prep: c => { who(c, 'e', '표사', { sex: 'm', age: 27, band: [1, 1] }); },
  open: ['내일 먼 길을 떠난다는 표국 마당은 하루 종일 시끄러웠다. 나는 물동이를 내려놓고 그 앞에 서 있었다. 짐을 묶는 사람, 말발굽을 보는 사람, 그리고 창을 돌리는 사람이 있었다.', ['e', '', '꼬마야, 창끝 앞에 서지 마라. 눈 먼다.'], '{e|은는} 창을 멋지게 돌렸다. 그런데 왼발은 한 번도 땅에 온전히 붙이지 않았다. 바짓단 아래로 붕대가 보였다. 내 눈이 거기 멈춘 것을 {e|이가} 알아챘다. 표두가 마당 저쪽에서 걸어오고 있었다.'],
  opts: () => [
    go('hide', '물동이를 {e}의 발 앞에 내려놓아 가린다', ['표두는 창 솜씨를 칭찬하고 지나갔다. {e|은는} 표두가 멀어진 뒤에 숨을 내쉬었다.', ['e', '', '이번 삯이 꼭 있어야 한다. 어머니 약값이라. ...너 물 더 길어 올래? 창 잡는 법을 가르쳐 주마.'], '그날 물을 세 번 더 길었다. 표행은 새벽에 떠났다. {e|은는} 짐수레 뒤에 앉아 가면서 내게 손을 흔들었다. 다리는 짐 사이에 숨겨 두고 있었다.', { fx: ['next:kid_visit:12', 'rel:은인', 'grow:근력'] }]),
    ck('salve', '약방으로 뛰어가 고약을 얻어 온다', '순발45', ['고약값이 없어 약방 마당을 쓸어 주기로 하고 얻어 왔다. {e|은는} 마구간 뒤에서 붕대를 풀었다. 발목이 가지처럼 까맸다.', '떠나는 날 새벽에 {e|이가} 우리 집 담 너머로 무언가 던졌다. 창 술에 다는 붉은 술 한 가닥이었다.', { fx: ['next:kid_visit:12', 'rel:은혜 입은 이', 'grow:근력:0.02', 'align+2'] }], ['고약을 들고 돌아왔을 때 마당 한쪽에서 표두가 {e}의 바짓단을 걷고 있었다. {e|은는} 다른 표사 이름이 불리는 것을 듣고 서 있었다.', '고약은 그래도 주었다.', ['e', '그가 뚜껑을 열어 냄새를 맡았다.', '이 귀한 걸 들고 왔느냐. 한나절만 먼저 오지 그랬냐. 아니다, 아니야. 네 다리가 짧은 걸 내 탓하랴.'], '웃으며 한 말인데 웃음이 끝까지 가지 않았다. 이튿날 행렬이 떠날 때 그는 대문 빗장을 붙들고 서 있었다.', { fx: ['next:kid_visit:12', 'rel:아는 사람', 'align+1'] }]),
    go('tell', '표두에게 "저 아저씨 발 다쳤어요." 하고 알린다', ['표두가 {e}의 바짓단을 걷어 보고 명단에서 이름을 지웠다. {e|은는} 나를 보았다. 화난 얼굴은 아니었다. 그래서 더 이상했다.', '달포쯤 지나 표행이 돌아왔다. 고개에서 산적을 만나 뛰지 못한 사람부터 다쳤다고 했다. {e|은는} 그날 표국 앞에서 나를 불러 세웠다.', ['e', '', '야, 고자질쟁이. 엿 먹어라. 큰 거로 골라. 더 큰 거.'], { fx: ['next:kid_visit:12', 'rel:아는 사람', 'align+1', 'fame+3'] }]),
  ] },
] };

A.k_watch = { max: 1, ctx: base, happen: [
{ id: 'pick', title: '장터의 무인', main: 'm', w: () => 1, prep: c => { who(c, 'm', '떠돌이 무사', { sex: 'm', age: 41, d: [1, 2] }); who(c, 'k', '소매치기 아이', { named: false, call: '맨발의 아이', age: 10, realm: 0, org: null }); },
  open: [['m', '', '자, 한 푼이면 한 수! 두 푼이면 두 수!'], '장꾼들이 겹겹이 둘러섰다. {m}의 칼이 해를 받아 번쩍일 때마다 사람들이 입을 벌렸다. 나는 키가 작아 앞이 안 보였다. 그래서 뒤를 보았다.', '맨발의 아이 하나가 사람들 허리 사이를 다니고 있었다. 칼이 번쩍일 때마다 주머니가 하나씩 없어졌다. 아이는 칼을 한 번도 보지 않았다. 칼은 아이 쪽을 두 번 보았다. 두 번째에 {m}의 칼끝이 조금 흔들렸다.'],
  opts: () => [
    ck('tell', '앞으로 기어 나가 {m}에게 귓속말을 한다', '수읽기45', ['{m|은는} 칼을 멈추지 않고 들었다. 그리고 다음 수를 구경꾼 뒤쪽을 향해 펼쳤다. 칼끝이 맨발의 아이 코앞에 멎었다. 아무도 다치지 않았는데 온 장터가 조용했다.', ['m', '', '오늘 구경값은 주머니 잃은 분들께 먼저 돌려 드리지요.'], '한패라고 의심받던 그는 짐을 싸서 떠났다. 가는 길에 나를 세워 놓고 칼집으로 내 발뒤꿈치를 밀었다.', ['m', '', '여기! 사람은 여기부터 서는 거야. 돈 안 받는다. 원래는 두 푼인데 너는 안 받아. 나중에 유명해지면 내 이름 대라.'], '이름은 말해 주지 않고 갔다.', { fx: ['bond+15', 'grow:정교:0.02', 'fame+1'] }], ['내 말을 다 듣기도 전에 구경꾼 하나가 제 허리를 만지고 소리를 질렀다. 사람들은 아이가 아니라 {m|을를} 붙잡았다. "\u2060이놈이 한패네! 번쩍할 때마다 주머니가 없어지는데 그게 우연이야?"', ['m', '', '아니, 나리들, 칼이 원래 번쩍이지 그럼 안 번쩍여?'], '{m|은는} 변명하지 않았다. 칼춤으로 번 동전을 통째로 땅에 쏟아 놓고 갔다. 맨발의 아이는 지붕 위에서 그것을 보고 있었다.', { fx: ['bond+2', 'align+1'] }]),
    go('follow', '칼춤이 끝날 때까지 두었다가 {m|을를} 따라간다', ['{m|은는} 장터 뒤에서 맨발의 아이와 만났다. 아이가 주머니를 내밀자 그는 손등으로 밀어냈다.', ['m', '', '이러지 말랬지. 네 밥은 내 칼로 번다고 몇 번을 말하냐. 어제도 말했고 그제도 말했다.'], '아이가 울면서 대들었다.', ['k', '', '모자라잖아! 형 칼은 비 오면 한 푼도 못 벌잖아! 어제도 비 왔잖아!'], '{m|은는} 칼을 내려놓고 아이의 맨발을 옷자락으로 닦았다. 칼자루 끝에는 표국 표식을 깎아 낸 자리가 있었다. 나는 거기까지만 보고 돌아왔다.', { fx: ['grow:이해', 'grow:수읽기:0.02'] }]),
    go('copy', '사람들 뒤에서 막대기를 주워 칼춤을 흉내 낸다', ['칼끝은 못 따라가도 발은 따라갈 수 있었다. 한 바퀴 돌고 나니 허리춤이 허전했다. 심부름 돈이 없어졌다.', c => c.mom ? '집에 가서는 계란을 깬 까닭을 둘러대다가 말이 세 번 바뀌었다. 세 번째에는 어머니가 웃었다. 그러고도 때렸다.' : '집에 가서 혼이 났다. 그날 익힌 한 바퀴는 잊지 않았다.', { fx: ['grow:정교', 'grow:유연', 'wealth-0.05'] }]),
  ] },
] };

A.k_corpse = { max: 1, ctx: base, happen: [
{ id: 'knot', title: '강가의 시체', main: 'e', w: () => 1, prep: c => { who(c, 'e', '강 건너 표사', { named: false, sex: 'm', age: 38, d: [1, 2] }); },
  open: ['큰물이 지난 아침이었다. 빨래터 돌이 하나 더 생긴 줄 알았다. 돌에는 머리카락이 있었다.', ['nar', c => c.mom ? '어머니가 내 눈을 가렸다. 손에서 잿물 냄새가 났다. 어른들을 부르고 올 테니 절대 보지 말고 여기 서 있으라고 했다. 발소리가 멀어졌다.' : '아주머니들이 비명을 지르며 어른들을 부르러 갔다. 나만 남았다.'], '눈을 떴다. 사람은 엎드려 있었고 손목에 붉은 매듭이 감겨 있었다. 품에서 기름종이에 싼 서신이 반쯤 빠져나와 물살에 흔들렸다. 조금만 더 있으면 떠내려갈 것 같았다.'],
  opts: () => [
    ck('take', '서신을 빼내 옷 속에 감춘다', '정신력50', ['기름종이는 차고 미끄러웠다. 어른들이 와서 품을 뒤졌을 때는 아무것도 나오지 않았다. 나는 끝까지 입을 다물었다.', '밤에 이불 속에서 펴 보았다. 읽을 수 있는 글자는 몇 개 없었다. 이름 같은 것이 줄지어 있었고, 그중 하나에 붉은 줄이 그어져 있었다. 문밖에서 누가 강가에 처음 간 아이가 누구냐고 묻는 소리가 났다.', { fx: ['thread:음모'] }], ['잡아당기자 손목이 같이 딸려 왔다. 손을 놓쳤다. 서신은 물에 떠서 굽이를 돌아갔다.', '그 손이 내 손등에 닿았던 자리를 며칠이나 씻었다. 자다가 물소리가 들리면 벌떡 일어났다.', { fx: ['trait:악몽'] }]),
    go('knot', '서신에 돌을 눌러 두고 어른들에게 붉은 매듭을 가리켜 보인다', ['나룻배 부리는 아저씨가 매듭을 알아보았다. "\u2060어, 어, 이거 강 건너 표국 놈들이 매는 거야. 저 사람 내 배도 탔어. 뱃삯을 안 깎던 사람이라 내가 기억해." 그날로 사람이 건너갔다.', '저녁에 표사 하나가 왔다. 시신 앞에서 붉은 매듭을 풀어 제 손목에 겹쳐 맸다.', ['e', '', '이레를 안 오니까 다들 그러더라, 돈 들고 튀었다고. 나도 그랬다. 나도 같이 욕했어.'], '그는 서신을 안고 절을 했다. 나에게가 아니라 강에다 했다.', { fx: ['align+3', 'fame+5', 'grow:수읽기:0.01', 'rel:아는 사람'] }], { on: 'e' }),
    go('eyes', '눈을 다시 감고 두 손을 모은다', ['무슨 말을 해야 하는지 몰라서 할머니 제사 때 들은 말을 했다. 많이 드시라는 말이었다. 하고 나서 이상하다고 생각했다.', '어른들이 가마니를 덮을 때 서신은 없었다. 물살이 가져간 모양이었다. 나는 있었다는 말을 하지 않았다.', { fx: ['align+1', 'grow:정신력:0.02'] }]),
  ] },
] };

// 집에 앓는 사람이 있는 밤: 어머니일 때와 동생일 때
A.k_sick = { max: 2, gap: 2, ctx: base, happen: [
{ id: 'mom', title: '어머니의 병', main: 'm', w: c => c.f === 'k_sick' && c.mom && c.b !== 'clan' ? 1 : 0, /* 세가에서 자라는 아이의 어머니는 마을 의원이 아니라 집안이 돌본다(원장 L-A360) */ prep: c => { kinAt(c, 'm', '어머니'); who(c, 'd', '마을 의원', { named: false, call: '의원', sex: 'm', age: 55, realm: 0, org: null }); },
  open: ['사흘째 밥은 내가 지었다. 첫날은 탔고 둘째 날은 설었고 오늘은 제법 되었다. 어머니는 맛있다고 하고 두 숟갈을 남겼다.', '그릇을 치우다가 베개 밑에서 수건을 보았다. 붉은 것이 묻어 있었다. 하루 이틀 것이 아니었다. 마른 것 위에 또 묻어 있었다.', c => c.dad ? '어머니가 눈을 감은 채로 말했다. "대추 달인 물이야. 이웃에 말하지 마라. 아버지한테도." 아버지는 보름은 더 있어야 온다.' : '어머니가 눈을 감은 채로 말했다. "대추 달인 물이야. 이웃에 말하지 마라."'], // 아버지가 없는 집에 「보름 뒤에 온다」는 아버지를 지어내지 않는다(원장 L-A360)
  opts: c => [
    go('doc', '수건을 들고 의원에게 달려간다', [['d', '의원은 수건을 펴 보고 짚신을 찾았다.', '언제부터 이랬느냐.'], '모른다고 했다. 정말 몰랐다. 약값이 얼마냐고 물었다.', ['d', '', '값은 내가 부르는 거지 네가 묻는 게 아니다. 신발 바로 신어라, 짝이 바뀌었다. 그 꼴로 뛰어왔어?'], c.dad ? '약값은 비쌌다. 아버지가 돌아와 장사 밑천을 덜어 갚았다.' : '약값은 비쌌다. 어머니가 일어나 겨우내 삯바느질로 갚았다.', '어머니는 약을 받아먹으며 내 이마를 손가락으로 튀겼다. 말하지 말랬더니, 하고. 하나도 아프지 않았다.', { fx: ['wealth-3', 'rel:은인', 'align+1'] }], { on: 'd', if: c => c.P.wealth >= 2 }),
    ck('credit', '의원 댁 문 앞에서 돈이 없다는 말부터 한다', '의지45', ['문이 닫혔다가 다시 열렸다. 의원이 가방을 들고 있었다.', ['d', '', '돈 없는 놈들은 대개 다 죽게 되어서 그 말을 한다. 앞장서라.'], '약값은 겨울까지 약초 뿌리를 다듬어 갚았다. 손톱 밑이 겨우내 누랬다. 어머니가 봄에 그 손을 보고 처음으로 울었다.', { fx: ['rel:은인', 'grow:의지'] }], ['돈이 없다는 말이 목에서 걸렸다.', ['d', '의원은 내 머리 너머를 보며 말했다.', '지금은 급한 환자가 있다. 급한 환자가 있다니까. 저녁에, 아니 내일 오너라.'], '정말 있었던 것 같기도 하다.', '이웃 아주머니가 생강과 꿀을 들고 왔다. 부탁한 적이 없는데 왔다. 수건을 빨아 넌 것을 본 모양이었다.', { fx: ['grow:성품'] }], { on: 'd', if: c => c.P.wealth < 2 }),
    ck('dig', '뒷산 바위틈의 패모를 캐러 간다', '순발45', ['할머니가 기침에 듣는다고 했던 하얀 뿌리였다. 바위틈에 손을 넣자 무언가 스르르 비켰다. 손을 빼지 않았다. 뿌리 세 개를 쥐고 나왔다.', '"\u2060에퉤, 이건 약이 아니라 벌이다, 벌." 어머니는 그러면서도 끝까지 마셨다. 기침이 멎은 새벽에 어머니가 내 손의 긁힌 자국을 하나씩 세고 있었다. 나는 자는 척했다.', { fx: ['grow:정신력', 'align+3', 'bond+10'] }], ['바위에서 미끄러져 무릎을 깨고 빈손으로 왔다. 어머니가 일어나 내 무릎을 씻겼다. 아픈 사람이 안 아픈 사람을 씻기는 것이 이상해서 나는 울었다.', '이튿날 어머니가 제 발로 의원에게 갔다. 내 무릎을 보인다는 핑계였다.', { fx: ['hurt:경상', 'grow:의지'] }]),
    go('keep', '대추 달인 물이라고 알고 있겠다고 한다', ['어머니가 웃었다. 그날부터 밤마다 기침 소리를 세었다. 열을 넘으면 물을 떠 갔다.', '아버지가 돌아온 날 나는 문간에서 아버지 소매를 잡고 놓지 않았다. 말하지 않기로 했으니까 말하지 않았다. 아버지가 내 눈을 보고 방으로 뛰어 들어갔다.', { fx: ['grow:수읽기', 'grow:성품'] }], { if: c => !!c.dad }), // 아버지가 돌아오는 결과는 아버지가 있는 집에서만(원장 L-A360)
  ].filter(o => !o.if || o.if(c)).slice(0, 4) },
{ id: 'sib', title: '동생의 열', w: W('k_sibling'), prep: c => { const S = AC(); c.cast.s = c.P.bonds.find(b => S.alive(b) && rel('형제자매')(b) && (b.age || 0) < c.P.age); c.label.s = c.cast.s ? c.cast.s.name : '동생'; },
  open: ['부모님이 장에 품을 팔러 가면 {s|은는} 내 등에 업혀 논다. 오늘은 등이 뜨거웠다. 처음에는 볕 때문인 줄 알았다.', '내려놓으니 {s}의 얼굴이 새빨갰다. 눈이 자꾸 뒤로 넘어갔다.', ['s', '', c => LIFE.EVL.say(c.cast.s, { 거침: '엄마 데려와! 지금! 안 데려오면 나 뒷산 갈 거야!', 밝음: '엄마 오면 나 백 밤 안 아프다고 해. 엿 사 오게.', 무뚝뚝: '엄마.', 기본: '엄마 언제 와?' })], '해가 질 때 온다고 했다. 해는 아직 마당 한가운데 있었다.'],
  opts: () => [
    ck('cool', '우물물을 길어 밤이 될 때까지 몸을 닦는다', '지속40', ['수건이 미지근해지면 우물로 갔다. 몇 번을 갔는지 모른다.', ['s', '', '노래. 그거 말고 딴 거. 그거 아까 했어.'], '아는 노래를 다 하고, 모르는 노래는 지어서 했다. 지은 노래에 제 이름이 안 나온다고 {s|은는} 앓으면서도 화를 냈다.', '부모님이 왔을 때 {s|은는} 땀을 흘리며 자고 있었다. 내 손은 물에 불어 쭈글쭈글했다. 아버지가 그 손을 잡고 한참 놓지 않았다.', { fx: ['grow:지속', 'grow:성품', 'bond+10'] }], ['세 번째 물동이를 지고 오다가 문지방에서 엎었다. {s|이가} 그 소리에 깨어 웃었다. 물을 뒤집어쓴 내 꼴이 우스웠던 모양이다.', '웃고 나서 조금 살아났다. 저녁에는 둘이 같이 앓았다. 어머니가 가운데 누웠다.', { fx: ['hurt:경상', 'bond+8'] }]),
    ck('carry', '{s|을를} 업고 장터까지 간다', '체력50', ['고개를 하나 넘었다. {s}의 숨이 내 목덜미에서 뜨거웠다. 중간부터는 다리를 세지 않고 숨을 셌다.', '쌀가마를 지고 있던 아버지가 먼저 우리를 보았다. 가마를 그대로 떨어뜨렸다. 그날 품삯은 못 받았다. 장터 의원이 침을 놓았고 {s|은는} 돌아오는 길에 아버지 등에서 잤다. 내 자리였는데 그날은 하나도 안 부러웠다.', { fx: ['grow:체력', 'grow:성품', 'bond+10', 'wealth-0.3'] }], ['고개 밑에서 주저앉았다. 더는 걸을 수가 없었다. 지나가던 소금 장수가 지게에 {s|을를} 얹어 주었다.', '소금 장수는 값을 받지 않았다. "\u2060값은 무슨. 너 근데, 옆집은 뒀다 뭐 하냐? 장터까지 오는 동안 대문이 몇 개야. 아무거나 막 차. 발로 차!" 그 생각을 못 했다. 정말로 못 했다.', { fx: ['grow:체력:0.02', 'bond+6'] }]),
  ], main: 's' },
] };

A.k_beast = { max: 1, ctx: base, happen: [
{ id: 'snare', title: '산짐승', main: 'h', w: () => 1, prep: c => { who(c, 'h', '마을 사냥꾼', { named: false, call: '사냥꾼', sex: 'm', age: 44, realm: 0, org: null }); },
  open: ['나뭇짐이 반쯤 찼을 때 산이 조용해졌다. 새가 울지 않았다. 고개를 드니 멧돼지가 서 있었다. 송아지만 했다.', '앞다리 하나가 줄에 감겨 있었다. 줄은 나무 밑동에 묶여 팽팽했다. 놈이 땅을 긁을 때마다 나무가 흔들리고 밑동에서 하얀 가루가 떨어졌다. 줄보다 나무가 먼저 끊어질 것 같았다.'],
  opts: () => [
    ck('back', '눈을 떼지 않고 한 걸음씩 물러난다', '반응45', ['발꿈치로 먼저 땅을 더듬고 디뎠다. 놈의 눈이 내 발을 따라왔다. 스무 걸음째에 등이 참나무에 닿았고, 그때 밑동이 우지끈 갈라졌다.', '놈은 나에게 오지 않았다. 나무토막을 매단 채 반대쪽으로 갔다. 그날 저녁 사냥꾼이 핏자국을 보러 갔다가 내 발자국을 보았다.', ['h', '', '이거 너냐? 뒤로 간 거야? 허, 곧다. 난 앞으로 걸어도 이렇게 못 걷는다. 어제는 술도 안 먹었는데.'], { fx: ['grow:반응', 'grow:정신력:0.02'] }], ['돌부리에 걸려 엉덩방아를 찧었다. 놈이 달려왔다. 줄이 놈을 잡아챈 곳은 내 신발 끝에서 한 뼘 앞이었다. 콧김이 얼굴에 닿았다.', '기어서 나왔다. 나뭇짐은 두고 왔다. 다음 날 아버지와 가 보니 줄만 남아 있었다.', { fx: ['hurt:경상', 'grow:의지'] }]),
    ck('cut', '나무 위로 올라가 낫으로 올무를 끊는다', '정교50', ['가지에 배를 깔고 팔을 뻗었다. 낫이 줄에 닿을 때마다 놈이 위를 보았다. 세 번째에 줄이 끊어졌다. 놈은 잠깐 제 발을 내려다보고, 그러고는 갔다. 뛰지도 않았다.', '올무 주인인 사냥꾼에게 가서 내가 끊었다고 했다.', ['h', '', '그게 내 겨울이었다, 이놈아. 고기가 이만한데. 우리 마누라한테는 네가 말해라. 나는 못 한다. 나는 무서워서 못 해.'], '나는 정말로 가서 말했다. 아주머니는 사냥꾼을 때렸다.', { fx: ['align+2', 'grow:반응', 'grow:정교'] }], ['놈이 나무를 들이받았다. 낫이 떨어지고 나도 떨어질 뻔했다. 해가 질 때까지 가지를 안고 있었다.', ['h', '횃불이 올라왔다.', '거기서 뭐 하냐.'], '끊어 주려고 했다는 말은 하지 못했다.', { fx: ['hurt:경상', 'rel:아는 사람'] }], { on: 'h' }),
    go('call', '사냥꾼 집으로 달려가 알린다', ['사냥꾼은 창을 들고 나섰다. 나는 뒤에서 지켜보았다. 오래 걸리지 않았다.', '그날 밤 집집마다 고기 삶는 냄새가 났다. 사냥꾼이 제일 좋은 데를 우리 집에 가져왔다. 맛있었다. 먹으면서 그 눈을 몇 번 생각했다.', { fx: ['rel:아는 사람', 'wealth+0.5', 'fame+5'] }], { on: 'h' }),
  ] },
] };

A.k_kite = { max: 1, ctx: base, happen: [
{ id: 'glass', title: '연날리기', main: 'k', w: () => 1, prep: c => { who(c, 'k', '동네 아이', { age: c.P.age, realm: 0, org: null }); },
  open: ['연싸움에서 지면 엿을 산다. 네 집이 벌써 떨어져 나가고 하늘에는 연이 둘 남았다. 내 방패연과 {k}의 가오리연이었다.', '{k}의 연에는 글씨가 적혀 있었다. 멀어서 잘 안 보였는데 실이 가까워지자 읽을 수 있었다. 「액막이」가 아니라 사람 이름이었다. 지난겨울에 죽은 그 집 할아버지 이름이었다.', ['k', '', '봐주지 마. 봐주면 안 돼.'], '{k|은는} 입술을 깨물고 실을 풀었다. 보름날 연을 끊어 날려 보내면 나쁜 것이 함께 간다고들 한다.'],
  opts: () => [
    ck('cut', '봐주지 않고 실을 감아 끊는다', '반응45', ['실과 실이 비벼지는 소리가 손끝까지 왔다. 가오리연이 한 번 기우뚱하더니 놓여났다. 산 쪽으로 똑바로 갔다. 아무도 소리를 지르지 않았다.', '{k|은는} 점이 될 때까지 보고 있다가 얼레를 내려놓았다.', ['k', '', '...엿은 내가 살게.'], '엿을 나눠 먹으면서 할아버지가 무서웠다느니 방귀가 심했다느니 하는 이야기를 들었다.', { fx: ['grow:반응:0.02', 'rel:벗', 'bond+8'] }], ['끊긴 것은 내 실이었다. 방패연이 논바닥으로 처박혔다. {k}의 연은 아직 떠 있었다.', '{k|은는} 이기고도 한참 연을 감지 못했다. 해가 다 져서야 주머니칼을 꺼냈다. 내게 칼을 내밀었다.', ['k', '', '네가 해. 난 못 해. 내가 끊으면 내가 할아버지 보내는 거잖아. 빨리, 엄마가 밥 먹으래.'], { fx: ['rel:벗', 'grow:성품'] }]),
    go('loose', '슬쩍 실을 늦춰 준다', ['{k|이가} 금방 알아챘다. 얼레를 내던지고 나를 밀었다.', ['k', '', '봐주지 말라고 했잖아!'], '연 둘이 엉켜 함께 떨어졌다. {k|은는} 찢어진 가오리연을 안고 집으로 갔다. 다음 날 풀 쑤는 냄새가 그 집에서 났다. 내가 창호지를 들고 갔더니 문은 열어 주었다.', { cls: 'ng', fx: ['bond+3'] }]),
    go('both', '"둘 다 끊자." 하고 내 실도 함께 칼로 자른다', ['내 방패연에는 아무 이름도 없었다. 급히 생각나는 것을 속으로 빌었다. 두 연이 나란히 가다가 갈라졌다.', '아이들은 그럼 엿은 누가 사느냐고 떠들었다. {k|과와} 내가 반씩 샀다. {k|은는} 무엇을 빌었느냐고 묻지 않았다. 나도 말하지 않았다.', { fx: ['grow:성품', 'rel:벗'] }]),
  ] },
] };

A.k_beggar = { max: 1, ctx: base, happen: [
{ id: 'tally', title: '거지 아이', main: 'k', w: () => 1, prep: c => { who(c, 'k', '거지 아이', { age: c.P.age, realm: 0, org: null }); who(c, 'm', '떡집 주인', { named: false, sex: 'm', age: 50, realm: 0, org: null }); },
  open: ['장날마다 떡집 맞은편에 같은 아이가 앉아 있다. 동냥을 하지 않는 거지였다. 손등에 먹으로 금을 긋고 있었다. 오늘은 새로 하나를 더 그었다.', ['m', '', '저리 가라! 손님 떨어진다!'], '떡집 주인이 물을 끼얹었다. 아이는 떡이 아니라 손등을 먼저 가렸다. 먹이 번지지 않게 품에 넣었다. 젖은 머리에서 물이 뚝뚝 떨어지는데 눈은 장터 어귀만 보고 있었다.'],
  opts: () => [
    ck('ask', '옆에 앉아 손등의 금이 무어냐고 묻는다', '성품40', [['k', '', '아버지 온다는 날. 스무 개 그으면 온댔어.'], '금은 마흔 개도 넘었다. 팔꿈치까지 올라가 있었다. 내가 세는 것을 보고 {k|이가} 소매를 내렸다.', '떡을 반 갈라 주었다. 장이 파할 때까지 같이 어귀를 보았다. 그날 뒤로 장날이면 둘이 앉아 있었다. 어느 장날에는 자리가 비어 있었고, 앉았던 돌에 금이 하나 그어져 있었다. 왔다는 뜻인지 갔다는 뜻인지 나는 모른다.', { fx: ['next:kid_again:12', 'rel:벗', 'align+3', 'grow:성품'] }], ['{k|은는} 손등을 등 뒤로 돌렸다. 내가 내민 떡도 받지 않았다.', ['k', '', '불쌍해서 주는 거면 치워. 안 불쌍하면… 안 불쌍해도 치워. 너 때문에 숫자 잊어버렸잖아!'], '떡을 돌 위에 두고 왔다. 돌아보니 개가 먹고 있었다. {k|이가} 개를 쫓지 않고 보고 있었다.', { fx: ['next:kid_again:12', 'align+1'] }]),
    go('work', '떡집에 들어가 "우리 둘이 떡메 칠게요." 한다', ['주인은 우리 팔뚝을 보고 웃었다. 웃다가 {k|을를} 보고 그쳤다.', ['m', '', '...뒷문으로 와라. 앞문은 손님들 눈이 있어서.'], '떡메는 무거웠다. 둘이 한 자루를 같이 들었다. 장이 파하고 주인은 식은 떡 한 판을 뒷문에 놓았다. 떡을 씹던 {k|이가} 턱으로 뒷문을 가리켰다.', ['k', '', '저거 원래 놔둬. 물 끼얹은 날도 놔둬. 앞에선 물, 뒤에선 떡. 웃긴 아저씨야. 말하면 화내니까 말하지 마.'], { fx: ['next:kid_again:12', 'rel:벗', 'wealth+0.1', 'grow:근력:0.02', 'align+2'] }]),
    go('go', '내 떡을 품에 넣고 지나간다', ['지나가다 눈이 마주쳤다. {k|은는} 떡 냄새를 맡고도 손을 내밀지 않았다. 다음 장날에도 거기 있었고 그다음 장날에는 없었다. 나는 그 자리를 볼 때마다 품속의 떡을 생각했다.', { cls: 'ng', fx: ['next:kid_again:12', 'grow:성품:0.01'] }]),
  ] },
] };

A.k_thief = { max: 1, ctx: base, happen: [
{ id: 'boss', title: '소매치기', main: 'k', w: () => 1, prep: c => { who(c, 'k', '소매치기 아이', { age: Math.max(7, c.P.age), realm: 0, org: null }); who(c, 'g', '골목 어귀의 사내', { named: false, call: '사내', sex: 'm', age: 34, realm: 0, org: null }); },
  open: ['비단 주머니가 스르르 끌려 나왔다. 손이 얼마나 가벼운지 주머니 임자는 엿을 고르느라 웃고 있었다. 나만 보았다. 그리고 그 손의 임자가 나를 보았다.', ['k', '{k|은는} 입술에 손가락을 댔다.', '쉿.'], '맨발이었다. 달아날 줄 알았는데 달아나지 않고 골목 어귀를 흘끔거렸다. 거기 사내 하나가 호두를 굴리며 서 있었다. 사내가 손가락을 하나 더 펴 보였다. {k}의 어깨가 움츠러들었다.'],
  opts: () => [
    ck('shout', '사내를 가리키며 "저 아저씨가 시켰어요!" 하고 소리친다', '풍모45', ['장꾼들이 사내를 돌아보았다. 호두 굴리는 소리가 멎었다. 잡으려는 사람과 비키는 사람이 엉켰고, 사내의 품에서 주머니가 대여섯 개 쏟아졌다.', '{k|은는} 그 사이에 없어졌다. 며칠 뒤 우리 집 문 앞에 호두 두 알이 놓여 있었다. 기름이 반질반질한 것이었다. 가져온 사람은 보지 못했다.', { fx: ['next:kid_again:13', 'align+3', 'fame+8'] }], ['사내는 놀라지도 않았다.', ['g', '', '우리 조카가 장난이 심해서.'], '그는 {k}의 목덜미를 잡고 주머니를 돌려주게 했다. "\u2060저 양반 아니었으면 어쩔 뻔했어." 사람들이 사내에게 고맙다고 했다. 끌려가면서 {k|이가} 나를 보았다. 그 눈을 보고서야 내가 무슨 짓을 했는지 알았다.', { fx: ['next:kid_again:13', 'grow:수읽기', 'bond-5'], next: { title: '끌려간 골목', main: 'k', open: ['골목 안에서 철썩 소리가 났다. 울음은 나지 않았다. 장꾼들은 벌써 엿판으로 돌아갔다.', ['g', '', '한 개도 아니고 반 개도 아니고 빈손? 빈손? 너 때문에 내가 저 꼬맹이한테 삿대질을 당했어!']], opts: () => [
      ck('yell', '골목 어귀에서 "포졸 나리, 여기요!" 하고 외친다', '풍모40', ['호두가 땅에 구르는 소리가 났다. 사내는 담을 넘어 달아났다. 포졸은 물론 없었다.', ['k', '', '포졸 어딨어? 없어? 하, 너 뻥 잘 친다. 우리 일 할래? 농담이야. 하지 마.'], '{k|은는} 흩어진 호두를 주워 하나를 내게 주고 반대쪽으로 갔다.', { fx: ['bond+15', 'align+2'] }], ['목소리가 뒤집혔다. 사내가 골목 밖으로 고개를 내밀고 나를 한참 보았다. "\u2060얼굴 외웠다." 그날부터 한동안 장에는 어른 뒤에 붙어 다녔다.', { fx: ['align+1', 'grow:의지:0.02'] }]),
      go('leave', '귀를 막고 장터로 돌아간다', ['엿은 샀는데 먹지 않았다. 다음 장날부터 그 아이는 보이지 않았다. 호두 굴리는 소리가 나면 지금도 돌아본다.', { cls: 'ng', fx: ['align-1'] }]),
    ] } }]),
    go('hush', '고개를 끄덕이고 떡 하나를 {k}의 소매에 넣어 준다', ['{k|은는} 무엇이 들어왔는지 몰라 소매를 만졌다. 훔치기만 했지 넣어 주는 것은 처음인 모양이었다.', '장이 파할 무렵 누가 내 옆구리를 툭 쳤다. 돌아보니 아무도 없고 내 허리끈에 비단 주머니가 매여 있었다. 빈 것이었다. 고맙다는 말을 그렇게 하는 아이였다.', { fx: ['next:kid_again:13', 'align+1', 'rel:아는 사람', 'bond+8'] }]),
    ck('grab', '{k}의 손목을 붙잡는다', '순발45', ['가는 손목이었다. 안쪽에 먹으로 찍은 작은 매 그림이 있었다. 주머니 임자가 돌아보았고, {k|은는} 주머니를 내 손에 쥐여 주고 빠져나갔다.', '임자는 나를 도둑으로 알았다가 나중에 사과하고 동전을 주었다. 그 매 그림을 어디선가 또 보면 알아볼 것이다.', { fx: ['align+2', 'fame+5', 'grow:순발', 'wealth+0.1'] }], ['손에 남은 것은 소매 조각뿐이었다. 돌아서자 호두를 굴리던 사내가 바로 앞에 있었다. 무릎으로 배를 한 번 차고 갔다. 숨이 돌아왔을 때는 장꾼들이 나를 피해 지나가고 있었다.', { fx: ['hurt:경상'] }]),
  ] },
] };

// 가뭄: 하늘에 비는 날과 물꼬를 두고 다투는 밤
A.k_rain = { max: 2, gap: 1, ctx: base, happen: [
{ id: 'rite', title: '기우제', main: 'm', w: W('k_rain'), prep: c => { who(c, 'm', '무당', { named: false, sex: 'f', age: 60, realm: 0, org: null }); },
  open: ['논바닥 갈라진 틈에 내 팔이 팔꿈치까지 들어갔다. 어른들은 돼지머리를 놓고 절을 했다. 돼지는 우리 옆집 것이었다. 하나 남은 것이었다.', '무당이 방울을 흔들었다. 하늘을 보며 춤을 추는데 나는 그 눈이 자꾸 서쪽 산으로 가는 것을 보았다. 서쪽 산에는 구름이 한 줄 걸려 있었고 제비가 논둑에 닿을 듯이 날았다.', ['m', '춤이 끝나고 무당이 물을 마시다가 내 눈과 마주쳤다.', '너, 아까부터 뭘 보니.']],
  opts: () => [
    go('hush', '"제비요." 하고 작은 소리로 말한다', ['무당은 물그릇을 내려놓고 나를 사당 뒤로 데려갔다.', ['m', '', '제비가 낮게 나는 날을 석 달 기다렸다. 그냥 온다고 하면 누가 믿니. 돼지 한 마리는 잡아야 믿지.'], '이튿날 밤에 비가 왔다. 어른들이 무당 집 앞에 쌀을 갖다 놓았다. 무당은 그 쌀에서 한 말을 옆집 외양간 앞에 갖다 두었다. 나만 보았다.', { fx: ['grow:학식', 'grow:이해:0.02', 'rel:아는 사람'] }]),
    ck('say', '어른들에게 "사흘 안에 비가 와요. 제비가 낮게 날아요." 한다', '수읽기40', ['아이 말이라고 웃는 사람과 재수 없다고 눈을 흘기는 사람이 반반이었다. 이장 영감만 서쪽 산을 오래 보았다. "\u2060웃을 시간 있으면 도랑이나 쳐! 비가 안 오면 도랑이 깨끗해지고 비가 오면 살고. 손해 볼 게 뭐 있어!"', '이틀째 밤에 비가 왔다. 도랑을 친 논에만 물이 고였다.', ['m', '무당이 재빨리 내 머리에 손을 얹었다.', '신령님이 이 아이 입을 빌리셨소! 내 춤을 보시고!'], '손에 힘이 들어가 있었다. 가만히 있으라는 뜻 같아서 가만히 있었다.', { fx: ['fame+8', 'grow:학식:0.02'] }], ['구름은 산 너머로 갔다. 사흘이 지나고 닷새가 지났다. "\u2060애가 방정을 떨어서 달아난 거야, 구름이." 여드레째에 비가 왔지만 아무도 내 말을 다시 꺼내지 않았다. 이장 영감네 도랑만 반질반질했다.', { fx: ['fame-3', 'grow:학식:0.02'] }]),
    go('pray', '어른들 틈에 엎드려 같이 이마를 댄다', ['땅에서 먼지 냄새가 났다. 옆집 아저씨가 제 돼지머리 앞에서 제일 오래 엎드려 있었다. 등이 들썩였다.', '비는 이틀 뒤에 왔다. 아이들이 다 뛰어나와 입을 벌리고 하늘을 보았다. 옆집 아저씨는 빈 외양간 앞에 서서 비를 맞았다.', { fx: ['grow:정신력'] }]),
  ] },
{ id: 'sluice', title: '물꼬 다툼', main: 'n', w: W('hf_water'), prep: c => { who(c, 'n', '윗논 아저씨', { named: false, sex: 'm', age: 43, realm: 0, org: null }); },
  open: ['아버지가 삽을 들고 나선 것은 밤이었다. 어머니가 소매를 잡았지만 놓쳤다. 나는 등불을 들고 뒤를 따라갔다. 등불을 들 사람이 필요했으니까.', '윗논 아저씨도 삽을 들고 나와 있었다. 작년에 둘이 멱살을 잡은 그 자리였다. 아버지가 물꼬를 막았느냐고 했고 아저씨가 네놈이 텄느냐고 했다.', '등불을 낮추다가 보았다. 윗논도 바닥이 갈라져 있었다. 물길은 그 위에서 끊겨 있었다. 새로 깎은 말뚝이 지주 댁 논 앞에 박혀 있었다.'],
  opts: () => [
    ck('light', '등불을 들고 위쪽으로 뛰어가 말뚝을 비춘다', '순발40', ['뒤에서 둘이 나를 불렀다. 부르다가 말뚝을 보았다. 한참 물소리만 났다. 말뚝 위쪽에는 물이 찰랑찰랑했다.', '둘은 나란히 쪼그려 앉아 발을 물에 담갔다. 새벽이 되기 전에 말뚝 하나가 뽑혔다. 둘 다 뽑히지는 않았다. 하나만 뽑아야 지주 댁이 모른다고 아저씨가 말했다. 그 뒤로 물꼬는 둘이 번갈아 보러 갔다.', { fx: ['align+3', 'grow:수읽기', 'fame+3', 'rel:아는 사람'] }], ['뛰다가 논둑에서 굴렀다. 등불이 꺼졌다. 깜깜한 데서 삽 부딪치는 소리가 났다. 말뚝이 있다고 소리를 질렀지만 들리지 않는 것 같았다.', '아버지는 이마가 찢어져 돌아왔다. 날이 밝고 내가 데려가 보여 주었을 때 아버지는 말뚝 앞에 오래 서 있었다. "\u2060된장 한 그릇 퍼서 윗논 집에 갖다줘라. 내가 주더라고 하지 말고. 아니, 내가 주더라고 해라. 아니, 그냥 놓고 와."', { fx: ['hurt:경상', 'grow:의지'] }]),
    go('cling', '아버지의 허리를 끌어안고 놓지 않는다', ['아버지가 떼어 내려다 말았다. 윗논 아저씨도 삽을 내렸다.', ['n', '', '애 앞에서 이게 무슨 꼴이오. ...우리도 없소. 가 보시오, 바닥이 어떤가.'], '아버지는 가 보았다. 돌아올 때는 등불을 아버지가 들고 나를 업었다. 그해 벼는 두 집 다 절반이었다.', { fx: ['align+2', 'grow:성품', 'rel:아는 사람'] }], { on: 'n' }),
  ] },
] };

A.k_tale = { max: 1, ctx: base, happen: [
{ id: 'grave', title: '노인의 옛이야기', main: 'o', w: () => 1, prep: c => { who(c, 'o', '마을 노인', { named: false, call: '노인', sex: 'm', age: 74, realm: 0, org: null }); },
  open: [['o', '', '그 무덤엔 지금도 칼이 꽂혀 있단다. 칼이 사람을 고른다지.'], '모깃불 연기가 노인의 얼굴을 가렸다가 비켰다. 아이들은 무덤이 어디냐고 졸랐다. 노인은 늘 하던 대로 동쪽 골짜기를 가리켰다. 여름마다 동쪽 골짜기를 뒤진 아이들이 빈손으로 왔다.', '나는 노인이 뒷산을 한 번도 보지 않는다는 것을 알았다. 이야기하는 내내 한 번도 보지 않았다. 거기 산이 없는 것처럼 굴었다. 아이들이 하나둘 돌아갔다.'],
  opts: () => [
    go('ask', '끝까지 남아 "할아버지, 뒷산은 왜 안 보세요?" 한다', ['노인은 부지깽이로 재를 덮었다. 다 덮고 나서도 한참 덮었다.', ['o', '', '둘이 올라갔는데 하나가 내려왔다. 칼을 보고 내려온 놈은 살았고, 칼에 손을 댄 놈은 못 내려왔다. ...이름이 만득이였다.'], '다음 날부터 노인은 그 이야기를 하지 않았다. 아이들이 졸라도 하지 않았다. 나에게만 지나가는 말처럼 흘렸다.', ['o', '', '바위가 셋 포개진 데가 있어. 가지는 말고. 가라고 한 말이 아니다. 듣지도 마라.'], { fx: ['rumor:전설 고수의 무덤', 'bond+10', 'rel:아는 사람'] }]),
    ck('write', '숯으로 이야기를 마루에 받아 적는다', '학식45', ['아는 글자는 글자로, 모르는 글자는 그림으로 적었다.', ['o', '', '거 뭐라고 쓴 거냐. 이 동그란 건 나냐? 내가 이렇게 뚱뚱해?'], '까막눈인 노인에게 처음부터 읽어 주었다.', ['o', '노인이 마루를 탁 쳤다.', '거기, 거기 틀렸다. 칼이 고르긴 뭘 골라. 사람이 욕심을 낸 거지. 그렇게 적어. 내가 여태 거짓말했다고도 적고. …그건 작게 적어라.'], '고쳐 적었다. 마루에 적은 것은 가을비에 다 지워졌다.', { fx: ['grow:학식:0.02', 'bond+8'] }], ['몇 줄 못 적고 숯이 부러졌다.', ['o', '', '됐다, 관둬라. 늙은이 헛소리를 마루에 처바르면 며느리한테 나만 혼난다.'], '농담 같은데 웃지 않는 얼굴이었다.', { fx: ['grow:학식:0.01'] }]),
    go('sleep', '노인의 무릎 옆에서 그대로 잠든다', ['이야기가 어떻게 끝났는지는 모른다. 자다가 어깨에 무언가 덮이는 것을 느꼈다. 이마에 거친 손이 얹혔고, 만득아, 하고 누가 불렀다. 우리 동네에 그런 이름은 없었다.', { fx: ['grow:정신력:0.02'] }]),
  ] },
] };

A.k_monk = { max: 1, ctx: base, happen: [
{ id: 'feet', title: '탁발승', main: 'm', w: () => 1, prep: c => { who(c, 'm', '탁발승', { sex: 'm', age: 46, d: [2, 3], named: false, call: '스님' }); },
  open: ['가뭄이 들자 문을 두드리는 소리에 아무도 대답하지 않게 되었다. 스님은 우리 집 앞에서도 합장을 했다.', ['m', '', '나무아미타불. 한 술이면 족합니다.'], '문틈으로 내다보니 해진 장삼에 해진 짚신이었다. 그런데 짚신 속의 발이 이상하게 말끔했다. 먼 길을 온 발은 저렇지 않다. 스님의 눈이 우리 집 지붕과 굴뚝과 마른 물독을 차례로 지나갔다. 그 끝에 문틈의 나와 마주쳤다.'],
  opts: () => [
    go('rice', '내 주먹밥을 들고나가 바리에 넣는다', ['스님은 주먹밥을 반으로 나눠 반을 돌려주고 문지방에 털썩 앉았다.', ['m', '', '같이 먹자꾸나. 혼자 먹으면 체해요. 그런데 저 끝 집은 며칠째 굶느냐? 우물은 몇이나 말랐고? 저 큰 기와집은 곳간이 찼지? 허허, 중이 밥 먹다 별걸 다 묻는다.'], '나는 아는 대로 말했다.', '열흘 뒤 고을 창고가 열렸다. 쌀을 나눠 주는 관리들 뒤에 그 스님이 서 있었다. 장삼을 입지 않은 스님이 나를 보고 합장을 했다.', { fx: ['rel:은인', 'align+2'] }]),
    ck('say', '"스님, 신발 바꿔 신으셨어요?"', '수읽기50', ['스님이 제 발을 내려다보고, 소리 내어 웃었다.', ['m', '', '이레를 다녔는데 네가 처음이다. 어른들은 문도 안 열어 보더구나.'], ['m', '', '가뭄 든 데를 보러 다니는 사람이다. 어디서 왔는지는 비밀. 관아 사람인 것도 비밀. …방금 건 못 들은 걸로 하자.'], '그날 저녁 문을 안 열었던 집집마다 쌀 한 되씩이 놓였다.', { fx: ['rel:은인', 'grow:지략:0.02', 'grow:수읽기:0.02'] }], ['스님은 웃지 않았다. 바리를 거두고 허리를 숙이고 갔다. "\u2060그거 도둑이여. 중 옷 입고 어느 집이 비었나 보는 놈들 있어. 문 안 열길 잘했지. 뭐? 너는 말을 걸었어?" 옆집 아주머니가 그날로 온 동네에 말하고 다녔다.', '그런데 없어진 것은 없었다. 오히려 우물가에 쌀 한 자루가 놓여 있었다. 나는 그 뒤로 짚신을 보면 발부터 본다.', { fx: ['grow:수읽기'] }]),
    go('shut', '문고리를 가만히 잡고 가실 때까지 기다린다', ['스님은 한참 서 있다가 빈 바리에 절을 하고 갔다. 우리 집에도 쌀은 한 되밖에 없었다. 그건 정말이었다.', '문을 열어 보니 문지방에 작은 종이가 끼워져 있었다. 관아 창고가 열리는 날이 적혀 있었다. 읽을 줄 아는 사람을 찾느라 이틀이 걸렸다. 겨우 늦지 않았다.', { fx: ['grow:성품:0.01'] }]),
  ] },
] };

A.k_go = { max: 1, ctx: base, happen: [
{ id: 'last', title: '바둑 두는 노인', main: 'o', w: () => 1, prep: c => { who(c, 'o', '바둑 두는 노인', { band: [3,4], named: false, call: '노인', sex: 'm', age: 72, d: [3, 4] }); },
  open: ['정자의 노인은 날마다 혼자 바둑을 둔다. 백도 두고 흑도 둔다. 날마다 보다 보니 알게 되었다. 매일 똑같은 판을 놓고 있었다. 그리고 늘 같은 자리에서 손을 멈추고 돌을 쓸어 담았다.', '오늘도 거기까지 왔다. 흑이 둘 차례였다. 노인은 흑돌을 쥐고 맞은편 빈자리를 보았다. 방석이 하나 깔려 있었다. 볕에 바랜 방석이었다.', ['o', '', '돌이 심심해하는구나. 얘야, 거기 말고. 그 방석에 앉거라.']],
  opts: () => [
    ck('place', '흑돌을 집어 멈춘 자리 다음에 놓는다', '지략50', ['노인의 손이 허공에서 멎었다. 내가 놓은 자리를 오래 보았다.', ['o', '', '...그 친구도 거기 두려고 했을까.'], ['o', '', '그놈이 말이다, 다음 수를 생각해 온다고 갔어. 열여섯 해 전 겨울에. 빙판에서 자빠져 죽었지, 멍청한 놈. 다음 수가 뭐 별거라고.'], '노인은 백을 두었고 나는 다시 흑을 두었다. 내가 크게 졌다. 노인은 처음으로 돌을 쓸어 담지 않고 끝난 판을 그대로 두고 일어났다.', { fx: ['bond+15', 'grow:지략:0.03', 'rel:아는 사람'] }], ['돌을 놓고 나서야 잘못 둔 것을 알았다. 노인이 허허 웃었다.', ['o', '', '그 친구도 가끔 그런 수를 뒀지. 우기면서 말이다.'], '그날은 돌을 쓸어 담는 손이 조금 느렸다. 나는 날마다 들러 한 수씩 바꿔 두어 보았다. 매번 졌다. 매번 다르게 졌다.', { fx: ['bond+8', 'grow:지략'] }]),
    go('empty', '방석은 비워 두고 옆에 앉아 구경한다', ['노인이 나를 물끄러미 보다가 고개를 끄덕였다. 누구 자리인지는 말하지 않았다. 나도 묻지 않았다.', '장마가 오기 전날 방석을 걷어 정자 안쪽에 넣어 두었다. 비가 그치고 가 보니 노인이 방석 두 개를 깔아 놓았다. 하나는 새것이었고 내 자리였다.', { fx: ['grow:수읽기:0.02', 'bond+12', 'rel:아는 사람'] }]),
  ] },
] };

A.k_melon = { max: 1, ctx: base, happen: [
{ id: 'ears', title: '참외 서리', main: 'k', w: () => 1, prep: c => { who(c, 'k', '동네 동무', { age: c.P.age, realm: 0, org: null }); who(c, 'o', '김 영감', { named: false, sex: 'm', age: 69, realm: 0, org: null }); },
  open: [['k', '', '딱 하나씩만 따는 거야. 영감님 귀 어두워.'], '달이 밝은 밤이었다. 밭고랑에 아이 다섯이 엎드렸다. 원두막에서 김 영감이 부채질을 하고 있었다. 옆에는 자른 참외가 접시에 담겨 있었다. 혼자 먹기에는 많았다. 세어 보니 다섯 쪽이었다.', '부채가 멎었다. 우리 중 하나가 마른 잎을 밟은 것이다. 영감이 헛기침을 하더니 일부러 저쪽을 보고 돌아앉았다.'],
  opts: () => [
    ck('steal', '돌아앉은 틈에 하나를 따서 달아난다', '순발45', ['도랑까지 뛰어 숨이 넘어가게 웃었다. 손으로 쪼개 먹은 참외는 미지근하고 달았다. 뒤에서 영감이 이놈들, 하고 외쳤는데 쫓아오는 발소리는 없었다.', '이듬해부터 원두막이 비어 있었다.', ['k', '', '영감님 지난겨울에 돌아가셨대. …야, 그럼 우리 이제 저거 그냥 따 가도 되는 거잖아. 근데 왜 하기 싫지.'], '그 여름에는 아무도 서리를 가지 않았다. 참외가 밭에서 그냥 터졌다.', { fx: ['bond+5', 'grow:순발', 'rel:벗'] }], ['덩굴에 발이 걸려 참외밭에 엎어졌다. 아이들은 다 달아났다. 영감이 등불을 들고 와서 나를 들여다보았다.', ['o', '', '다쳤느냐. ...참외는?'], '참외가 배 밑에서 깨져 있었다. 영감은 나를 원두막에 앉히고 접시를 밀어 주었다.', ['o', '', '먹어. 다 먹어. 네놈이 깔고 앉은 게 제일 큰 거였다. 저놈들은 도망갔으니 네가 다섯 몫을 먹어야지. 씨도 삼켜라, 아까우니까!'], '다섯 쪽을 혼자 다 먹었다. 밤새 뒷간을 들락거렸다.', { fx: ['align-1', 'grow:성품:0.01'] }]),
    go('up', '일어나 원두막으로 걸어간다', ['뒤에서 아이들이 숨넘어가는 소리를 냈다. 영감은 내가 올 때까지 돌아보지 않았다.', ['o', '', '이제야 왔냐. 파리 쫓느라 팔 떨어지는 줄 알았다. 나머지 넷도 부르거라.'], '원두막에 여섯이 앉으니 삐걱거렸다.', ['o', '', '우리 아들놈들은 죄다 도성 갔다. 편지엔 참외 먹고 싶단 말만 써. 와서 먹어야지, 글로 먹나? 올여름도 발소리 안 나면 밭을 갈아엎으려고 했는데, 에잉, 너희 때문에 또 심어야 되잖아!'], '아이들은 참외를 먹느라 듣지 않았다.', { fx: ['align+2', 'bond+5', 'rel:벗'], next: { title: '주모자', main: 'k', open: [['o', '영감이 부채로 원두막 기둥을 탁 쳤다.', '그런데 말이다. 나보고 귀 어둡다고 한 놈이 누구냐?'], '씹는 소리가 뚝 그쳤다. {k|이가} 참외 껍질 뒤로 얼굴을 숨겼다.'], opts: () => [
      go('me', '"저요."', [['o', '', '네 목소리가 아니던데? 귀 어두운 내가 들어도 아니던데?'], '영감이 껄껄 웃었다. {k|이가} 껍질 뒤에서 손을 들었다. 벌로 둘이 원두막 지붕에 이엉을 얹었다. 비가 새는 데는 우리가 얹은 데뿐이었다.', { fx: ['bond+7', 'align+1'] }]),
      go('k', '{k|을를} 본다', [['k', '', '야! 그걸 보면 어떡해! 말을 하지 말랬지 누가 보래!'], ['o', '', '됐다, 다 들었다. 귀 밝은 값으로 너는 두 쪽 먹어라.'], '집에 가는 내내 {k|은는} 나를 배신자라고 불렀다. 배신자, 내일 언제 나올 거야, 하고 불렀다.', { fx: ['bond+3'] }]),
    ] } }]),
    go('warn', '{k}의 옷을 잡아당겨 "귀 안 어두우셔." 하고 속삭인다', ['{k|은는} 접시를 보고, 나를 보았다. 다들 소리 없이 고랑을 기어 나왔다.', '다음 날 낮에 물동이를 지고 영감네 밭에 물을 주러 갔다. 다섯이 다 갔다.', ['o', '', '뭐라고? 안 들려! 물을 준다고? 비가 온다고?'], '그러면서 참외를 다섯 개 땄다. {k|이가} 작은 소리로 하나 더, 하자 영감이 바로 돌아보았다.', ['o', '', '다섯이면 다섯이지 뭘 더!'], { fx: ['align+2', 'bond+5', 'grow:수읽기:0.02'] }]),
  ] },
] };

// 물에서 건지는 끼니: 개울의 맨손과 강의 그물
A.k_stream = { max: 2, gap: 1, ctx: base, happen: [
{ id: 'hand', title: '개울의 물고기', main: 'k', w: W('k_stream'), prep: c => { who(c, 'k', '동네 동무', { age: c.P.age, realm: 0, org: null }); },
  open: ['보릿고개에는 다들 말이 없어진다. {k|과와} 나도 말없이 개울로 갔다. 바위 밑에 큰 놈이 산다. 작년부터 살았다. 아무도 못 잡았다.', '물이 뼈까지 시렸다. 바위 양쪽에 하나씩 엎드려 팔을 넣었다. 손가락 끝에 미끈한 것이 스쳤다. 내 쪽이었다. 두 손을 다 넣으면 구멍은 막히지만 얼굴이 물에 잠긴다.'],
  opts: () => [
    ck('dive', '숨을 들이마시고 얼굴까지 물에 넣는다', '지속45', ['귀가 먹먹했다. 물고기가 손바닥 안에서 몸을 틀었다. 숨이 다했을 때 {k|이가} 반대편에서 밀어 주었다. 둘이서 끌어안고 물 밖으로 나뒹굴었다.', '팔뚝만 했다. 반으로 갈라 가져가려니 칼이 없었다. {k|이가} 머리 쪽을, 내가 꼬리 쪽을 잡고 {k}네 집으로 갔다. 그 집이 더 오래 굶었다. 그날 저녁은 두 집이 한 솥에서 먹었다.', { fx: ['grow:지속', 'grow:반응', 'rel:벗', 'bond+8'] }], ['숨이 먼저 다했다. 물을 잔뜩 먹고 나왔더니 {k|이가} 등을 두드리면서 우는지 웃는지 모를 소리를 냈다.', '빈손으로 내려오는 길에 물가에서 다슬기를 주웠다. 한 바가지가 되었다. 다슬기국은 파랬고, 짰다.', { fx: ['hurt:경상', 'grow:지속'] }]),
    go('spare', '손을 빼고 "저놈 없으면 내년에 뭐로 와." 한다', ['{k|이가} 어이없는 얼굴을 하더니 배에서 꼬르륵 소리를 냈다. 둘이 웃었다.', '작은 놈으로만 여덟 마리를 잡았다. 큰 놈은 해가 기울 때 바위 밑에서 나와 한 바퀴 돌고 들어갔다. 구경값이라고 {k|이가} 말했다.', { fx: ['grow:반응', 'grow:성품:0.02', 'rel:벗'] }]),
  ] },
{ id: 'net', title: '새벽 그물', w: W('hfi_net'), prep: c => {},
  open: ['물안개 속에서는 아버지 등만 보인다. 노 젓는 소리에 맞춰 그물을 당기면 된다. 셋에 당기고 셋에 쉬고. 오늘은 셋에 당겨도 올라오지 않았다.', '그물이 살아 있었다. 뱃전이 한쪽으로 기울었다. 아버지가 노를 놓고 소리쳤다. "끊어지기 전에 천천히! 큰 놈이다!" 그 그물은 겨우내 어머니가 기운 것이었다. 손바닥이 뜨거웠다. 안에서 놈이 몸을 틀 때마다 그물코가 하나씩 터지는 느낌이 왔다.'],
  opts: () => [
    ck('rhythm', '놈이 칠 때 풀어 주고 쉴 때 당긴다', '반응40', ['칠 때 풀어 주려면 겁이 나도 손을 열어야 했다. 몇 번을 열고 몇 번을 당겼는지, 놈이 먼저 지쳤다. 잉어였다. 입을 벌리고 나를 보았다.', '아버지는 잉어보다 그물을 먼저 살폈다. 터진 코가 넷이었다. 고개를 끄덕이고 노를 내게 주었다. 처음으로 내가 저어서 돌아왔다. 배가 자꾸 빙글 돌았다.', { fx: ['skill+20', 'wealth+0.4', 'grow:지속:0.02', 'grow:반응:0.02'] }], ['겁이 나서 손을 열지 못했다. 그물이 찢어지면서 물이 확 튀었다. 잉어 꼬리가 물안개 속으로 사라졌다.', '아버지가 찢어진 데를 들어 하늘에 비춰 보았다. "\u2060한 뼘이네. 한 뼘이면 싸다. 네 어미한테는 두 뼘이라고 하지 마라, 꼭 두 배로 들으니까." 그날 저녁부터 그물 깁는 법을 배웠다. 어머니 손이 얼마나 빠른지 그때 알았다.', { fx: ['skill+8', 'grow:지속:0.01'] }]),
    go('dad', '"아버지, 저 못 하겠어요!" 하고 줄을 넘긴다', ['아버지가 한 손으로 줄을 감아쥐었다. 나는 노를 붙들었다. 아버지 손바닥에는 굳은살이 줄 모양으로 파여 있었다. 줄은 그 홈에 딱 맞았다.', '잉어를 올리고 나서 아버지가 내 손바닥을 폈다. 물집이 셋 잡혀 있었다. "\u2060터뜨리지 마. 그게 굳어. 굳으면 된다." 그러고는 제 손바닥을 옆에 나란히 펴 보였다. 물집 자리가 하나도 없었다. 손바닥 전부가 그것이었다.', { fx: ['skill+10', 'wealth+0.3'] }]),
  ] },
] };

A.k_fire = { max: 1, ctx: base, happen: [
{ id: 'window', title: '불난 집', main: 'k', w: () => 1, prep: c => { who(c, 'k', '이웃 아이', { age: Math.max(5, c.P.age - 3), realm: 0, org: null }); },
  open: ['연기 냄새가 났을 때 마을에는 어른이 없었다. 모두 들에 있었다. 종을 치는 사람도 없었다. 내가 쳤다.', '이웃집 부엌에서 불이 나와 앞문을 핥고 있었다. 안에서 {k|이가} 울었다. 울음은 뒤쪽 방에서 났다. 뒤꼍으로 난 창은 작았다. 내 어깨가 겨우 들어갈 만했다. 들에서 어른들이 뛰어오는 것이 보였다. 아직 콩알만 했다.'],
  opts: () => [
    ck('window', '뒤꼍으로 돌아가 창을 뜯는다', '근력45', ['창살이 두 개 부러지고 하나는 안 부러졌다. 머리부터 넣었다. {k|은는} 이불을 뒤집어쓰고 있었다. 이불째 끌어당겨 창밖으로 밀어냈다.', '어른들이 물동이를 들고 왔을 때 우리는 장독대 옆에 앉아 있었다. {k|이가} 내 소매를 하도 세게 쥐고 있어서 나중에 소매를 잘라야 했다. 그 집 어머니가 신발을 한 짝만 신고 달려왔다.', { fx: ['rel:아는 사람', 'next:kid_visit:13', 'fame+50', 'align+5', 'grow:근력'] }], ['창살이 꿈쩍도 안 했다. 손바닥이 찢어졌다. 창틈으로 {k}의 손가락이 나왔다. 그걸 잡고 있었다. 할 수 있는 것이 그것뿐이었다.', '도끼가 온 것은 얼마 뒤였다. {k|은는} 살았다. 머리카락이 다 그슬렸다. 나는 그날 밤 내 손가락을 쥐던 힘을 생각하느라 잠을 못 잤다.', { fx: ['rel:아는 사람', 'next:kid_visit:13', 'hurt:경상', 'align+3', 'grow:의지'] }]),
    ck('front', '물독에 몸을 담갔다가 앞문으로 뛰어든다', '순발55', ['뜨거운 것보다 안 보이는 것이 무서웠다. 울음소리만 따라갔다. {k|을를} 안고 돌아섰을 때 들어온 길은 없어져 있었다. 벽을 발로 찼다. 흙벽이라 세 번 만에 뚫렸다.', '밖에 나와서 숨을 쉬는데 누가 내 등에 물을 끼얹었다. "\u2060등! 등에 불! 이 미친 것아, 네 등에 불났다고!"', { fx: ['rel:아는 사람', 'next:kid_visit:13', 'fame+60', 'align+5', 'grow:순발'] }], ['문지방을 넘자마자 들보가 떨어졌다. 뒤로 나자빠졌다. 다시 일어나려는데 어른 손이 내 허리를 낚아챘다. 그 어른이 대신 들어갔다.', '{k|은는} 살아 나왔고 그 어른은 한 달을 앓았다. 문병을 갔더니 그가 엎드린 채 앓는 소리를 냈다. "\u2060쪼그만 게 먼저 뛰어드는데 어른이 서 있어? 서 있으면 평생 욕먹지. 아이고 등이야. 너 다음부턴 불나면 집에 있어. 내가 살 수가 없다."', { fx: ['rel:아는 사람', 'next:kid_visit:13', 'hurt:중상', 'align+3'] }]),
    go('line', '모여든 아이들을 우물까지 한 줄로 세운다', ['바가지, 요강, 가마솥 뚜껑까지 나왔다. 물은 반이 길에 쏟아졌다. 그래도 불이 뒤쪽으로는 가지 못했다. 어른들이 와서 뒷벽을 헐었다.', '{k|은는} 그을음투성이로 안겨 나왔다. 줄 끝에 있던 제일 작은 아이가 그때까지 빈 바가지를 들고 다음 물을 기다리고 있었다.', { fx: ['rel:아는 사람', 'next:kid_visit:13', 'fame+20', 'align+3', 'grow:지략:0.02'] }]),
  ] },
] };

A.k_wine = { max: 1, ctx: base, happen: [
{ id: 'dregs', title: '첫 술', main: 'k', w: () => 1, prep: c => { who(c, 'k', '동네 동무', { sex: c.P.sex, age: c.P.age, realm: 0, org: null }); },
  open: ['단옷날 어른들은 제단에 가고 우리는 헛간에 모였다. {k|이가} 제 아버지 술독에서 퍼 온 막걸리였다. 신 냄새가 났다. 다들 어른 흉내를 내며 캬, 소리를 냈다.', '{k|은는} 흉내를 내지 않았다. 제 몫을 말없이 비우고 또 따랐다.', ['k', '', '이게 뭐가 좋다고 매일 마시는지 모르겠어. 마시고 나면 왜 사람이 달라지는지도 모르겠고. 그래서 마셔 보는 거야.']],
  opts: () => [
    ck('drink', '사발을 부딪치고 같이 마신다', '체력50', ['두 사발째에 헛간이 기울었다. {k|이가} 웃다가 울었다.', ['k', '', '나 달라졌어? 지금 달라졌어? 솔직히 말해 봐. 눈이 무서워?'], '아니라고, 너는 그냥 너라고 했다. 혀가 꼬여서 제대로 말했는지는 모르겠다.', '밤에 {k}네 아버지가 헛간 문을 열었다. 빈 술독을 보고, 자는 아들을 보고, 한참 서 있다가 문을 도로 닫았다. 나는 실눈을 뜨고 다 보았다.', { fx: ['count:술', 'bond+10', 'rel:벗'] }], ['세상이 빙빙 돌다가 멎었을 때 나는 거름 더미에 있었다. {k|이가} 내 등을 두드리고 있었다. 저는 멀쩡했다.', ['k', '', '나 하나도 안 취해. 너보다 두 배 먹었는데. …이거 아버지 닮은 거지? 야, 토하지만 말고 아니라고 해 봐.'], { fx: ['count:술', 'hurt:경상', 'bond+5', 'rel:벗'] }]),
    go('spill', '남은 술독을 발로 걷어차 엎는다', ['짚더미에 술이 다 스몄다. 아이들이 소리를 질렀다. {k|은는} 젖은 짚을 보고 있다가 피식 웃었다.', ['k', '', '너 우리 아버지한테 죽었다.'], '둘이 저녁 내내 짚을 갈았다. 이튿날 {k}네 아버지는 술독이 왜 비었는지 묻지 않았다. 며칠은 새 술을 담그지도 않았다. 며칠뿐이었다.', { fx: ['bond+8', 'grow:의지:0.02', 'rel:벗'] }]),
  ] },
] };

// ═════════ 골목: 옆집 아이(만남 → 물레방앗간 → 팽이 → 부엌 → 꿈) ═════════
const pal = c => old(c, 'k', role(/옆집 아이/), '옆집 아이', { age: c.P.age, realm: 0, org: null });
A.al_friend_meet = { max: 1, ctx: base, happen: [
{ id: 'count', title: '이사 온 아이', main: 'k', w: () => 1, prep: pal,
  open: ['옆집에 수레 한 대가 들어왔다. 짐은 얼마 없는데 궤짝 하나를 넷이서 들었다. 장부가 든 궤짝이라고 했다. 망한 집은 장부만 무겁다고 우물가 아주머니가 말했다.', '담 위로 눈이 두 개 올라왔다. {k}였다. 담장 돌을 손가락으로 짚으며 입속으로 무언가 중얼거렸다. 쉰둘, 쉰셋. 내가 보는 것을 알고 멈췄다.', '안에서 누가 "남의 집 기웃거리지 마라!" 하고 불렀다. 눈이 쏙 들어갔다. 조금 있다 다시 올라왔다. 어디까지 셌는지 잊어버린 얼굴이었다.'],
  opts: () => [
    go('five', '"담장 돌, 쉰셋까지 셌어." 하고 알려 준다', ['{k}의 눈이 동그래졌다. 그러고는 쉰넷부터 다시 셌다. 끝까지 세니 백여덟 개였다. 내가 태어난 뒤로 날마다 보던 담인데 몇 개인지 처음 알았다.', '저녁에 담을 두드리는 소리가 났다. 똑똑똑. 세 번이었다. 나도 세 번 두드렸다. 그날부터 자기 전에 그렇게 했다.', { fx: ['rel:벗', 'bond+15', 'next:al_friend_base:1'] }]),
    go('bead', '구슬 하나를 담 밑 구멍으로 굴려 보낸다', ['한참 아무 일도 없었다. 떼였나 보다 하는데 구슬이 도로 굴러 왔다. 구슬만 온 것이 아니었다. 말린 살구가 하나 같이 왔다.', ['k', '담 너머에서 목소리가 났다.', c => LIFE.EVL.say(c.cast.k, { 거침: '이자다! 받아! 안 받으면 다시 던진다!', 여림: '이자… 던져도 돼? 맞으면 아플까 봐 살살 던질게.', 밝음: '이자 날아간다! 입 벌려!', 무뚝뚝: '이자.', 기본: '이건 이자야.' })], '이자가 무엇인지 그날 처음 배웠다.', { fx: ['rel:벗', 'bond+8', 'next:al_friend_base:1'] }]),
    go('no', '못 본 척하고 하던 팽이를 마저 돌린다', ['등이 간지러웠지만 돌아보지 않았다. 팽이는 오래 돌았다. 서고 나서 보니 담 위에는 아무도 없었다.', '이튿날 우물가에서 그 아이를 만났다. 물동이가 제 키만 했다. 어제 팽이가 일흔둘까지 돌았다고 {k|이가} 말했다. 내내 세고 있었던 것이다.', { fx: ['rel:벗', 'next:al_friend_base:1'] }]),
  ] },
] };
A.al_friend_base = { max: 1, ctx: base, happen: [
{ id: 'mill', title: '우리만 아는 자리', main: 'k', w: () => 1, prep: pal,
  open: [['k', '', c => LIFE.EVL.say(c.cast.k, { 거침: '여기 말하면 너랑 끝이야. 진짜 끝. 내가 끝이라고 하면 끝인 거 알지?', 여림: '여기… 우리 둘만 아는 거지? 나 자랑하고 싶은데 꾹 참고 있어. 너도 참아.', 밝음: '우리 나라야, 여기! 백성이 둘밖에 없어! 말하면 쫓아낸다!', 무뚝뚝: '둘만 아는 거다. 셋 되면 비밀 아니야.', 기본: '여기는 우리 둘만 아는 데다. 누구한테도 말하지 마.' })], '멈춘 물레방앗간은 지붕 반이 내려앉아 있었다. 어른들이 가지 말라고 한 곳이다. 남은 반쪽 지붕 밑에 {k|이가} 짚을 깔아 놓았다. 짚이 눌린 자국을 보니 혼자 여러 번 온 것 같았다.', '{k|이가} 품에서 접은 종이를 꺼냈다가 도로 넣었다. 또 꺼냈다. 축 받침돌 밑에 손이 들어갈 만한 빈 데가 있었다.'],
  opts: () => [
    go('bury', '받침돌 밑에 내 제일 좋은 구슬부터 넣는다', ['{k|이가} 구슬을 보고 그 옆에 접은 종이를 놓았다.', ['k', '', '우리 아버지가 갚을 돈. 장부에서 베꼈어, 몰래. 내가 매년 고쳐 적을 거야. 영이 되면 꺼내서 태운다. 너 그때 부싯돌 가져와.'], '돌을 도로 밀어 넣었다. 둘이 밀어야 움직이는 돌이었다. 그러니 혼자서는 못 꺼낸다.', ['k', '', c => LIFE.EVL.say(c.cast.k, { 거침: '그러니까 다치지 마! 다치면 내가 때려 줄 거야!', 여림: '그러니까 다치지 마. 나 혼자 못 열어. …무거워서 그런 게 아니라 그냥 못 열어.', 밝음: '그러니까 너 다치면 이거 평생 땅속에 있는 거야. 지렁이가 갚겠다, 지렁이가!', 무뚝뚝: '다치지 마. 나 혼자 못 열어.', 기본: '그러니까 너 다치면 안 돼. 나 혼자 못 연다고. 이건 셈이야, 걱정하는 거 아니고.' })], { fx: ['bond+15', 'next:al_friend_quarrel:1'] }]),
    ck('roof', '썩은 판자부터 뜯고 지붕을 고친다', '정교40', ['{k|이가} 판자를 세고 내가 못질을 했다. 비가 새던 자리에 손바닥만 한 하늘이 남았다.', ['k', '', c => LIFE.EVL.say(c.cast.k, { 거침: '거긴 막지 마! 내 별이야! 비 오면 네가 그 밑에 앉아!', 여림: '거긴… 그냥 두면 안 돼? 누우면 별이 딱 세 개 보여. 자기 전에 세면 잠이 와.', 밝음: '거긴 놔둬, 별 나오는 구멍이야! 비 오면 비 나오는 구멍이고!', 기본: '거긴 놔둬. 별 몇 개 보이나 세야 돼. 비 오면 네가 그 밑에 앉아.' })], '여름내 거기서 살았다. 집에서 부르는 소리가 안 들리는 척하기 좋은 곳이었다.', { fx: ['bond+10', 'grow:정교', 'next:al_friend_quarrel:1'] }], ['판자가 통째로 내려앉았다. {k|이가} 나를 밀쳤다. 판자는 {k}의 등에 맞았다.', ['k', '', c => LIFE.EVL.say(c.cast.k, { 거침: '안 아프다니까! 네가 못을 비뚤게 박아서 그래! 내 엉덩이는 잘못 없어!', 여림: '괜찮아, 괜찮은데… 나 지금 만지지 마. 울 것 같으니까.', 밝음: '하하, 아야! 별 구멍보다 큰 구멍 났다! 아야야, 웃기지 마!', 기본: '안 아파. 하나도 안 아파. …네가 셈이 느려서 그래. 못을 여덟 개는 박았어야지.' })], '밤새 끙끙대는 소리가 담을 넘어왔다.', '벽을 똑똑똑 두드리자 끙끙대던 소리가 멎고, 똑똑똑 하고 돌아왔다.', { fx: ['bond+10', 'next:al_friend_quarrel:1'] }]),
    go('ask', '"그 종이 뭐야?"', ['{k|은는} 종이를 꽉 쥐었다.', ['k', '', c => LIFE.EVL.say(c.cast.k, { 거침: '몰라! 묻지 마! 물으면 간다! …안 가. 안 가는데 묻지 마!', 밝음: '이거? 새 똥! 새가 쌌어! …하나도 안 웃기네. 나도 안 웃겨.', 무뚝뚝: '아니야. 아무것도.', 기본: '아무것도 아니야. 뭐가? 뭐. 이거? 아무것도 아니라니까.' })], '아무것도 아닌 것을 쥐는 손이 아니었다.', '그날은 일찍 헤어졌다. 가는 길에 {k|이가} 뒤를 한 번 돌아보았다.', ['k', '', '다음에! 다음에 말해 줄게. 너도 다음에 나한테 하나 말해. 공평하게.'], { fx: ['bond+3', 'next:al_friend_quarrel:1'] }]),
  ] },
] };
A.al_friend_quarrel = { max: 1, ctx: base, happen: [
{ id: 'top', title: '쪼개진 팽이', main: 'k', w: () => 1, prep: pal,
  open: ['빌려준 팽이가 두 쪽이 되어 돌아왔다. 결을 따라 곧게 쪼개져 있었다. 내가 제일 아끼는 것이었다.', ['k', '', c => LIFE.EVL.say(c.cast.k, { 거침: '네 팽이가 약한 거지! 내가 한 거 아니야!', 여림: '그, 그거 원래 금 가 있었어. 진짜야. …아마 진짜야.', 밝음: '어, 팽이가 새끼 낳았다! 두 개 됐네! …안 웃겨?', 무뚝뚝: '원래 금 갔어.', 기본: '원래 금 가 있던 거야.' })], '금은 없었다. 내가 날마다 만지던 것이다. {k|은는} 내 눈을 안 보고 말하고, 말하고 나서도 안 보았다. 그날부터 우리는 골목 양 끝에서 따로 놀았다.', '밤에 벽을 두드리는 소리도 나지 않았다. 대신 다른 소리가 났다. 사각, 사각. 나무 깎는 소리였다. 사흘째 났다.'],
  opts: () => [
    go('knock', '벽을 똑똑똑 두드린다', ['깎는 소리가 뚝 그쳤다. 숨소리까지 들릴 것 같았다. 한참 만에 똑, 하고 한 번 돌아왔다. 그러고 두 번이 마저 왔다.', '아침에 문 앞에 팽이가 있었다. 삐뚤었다. 한쪽이 덜 깎여 돌리면 비틀거리다 쓰러졌다. 손을 몇 번 베었는지 나무에 거뭇한 것이 배어 있었다. 나는 그것을 하루 종일 돌렸다.', { fx: ['bond+20', 'next:al_friend_home:1'] }]),
    ck('glue', '쪼개진 팽이를 아교로 붙여 {k}의 집 앞에 둔다', '정교40', ['실로 감아 하룻밤을 말렸다. 금 자국은 남았지만 돌리면 보이지 않았다. 문 앞에 두고 돌아서는데 그 집 문 앞에도 무언가 놓여 있었다. 새로 깎은 팽이였다.', '둘이 문간에서 마주쳤다. 서로 상대 것을 들고 있었다.', ['k', '', c => LIFE.EVL.say(c.cast.k, { 거침: '금 없었어! 내가 떨어뜨렸어! 됐냐? 됐냐고!', 여림: '금… 없었어. 내가 떨어뜨렸는데, 네가 다시는 안 놀아 줄까 봐…', 욕심: '금은 없었어. 떨어뜨린 거 맞아. 근데 새 거 깎아 왔으니까 셈은 끝난 거다?', 기본: '금 같은 거 없었어. 떨어뜨렸어. 사흘이나 말 안 하니까 말하는 법을 까먹겠더라.' })], { fx: ['bond+12', 'grow:정교', 'next:al_friend_home:1'], next: { title: '금은 없었다', main: 'k', open: ['{k|은는} 붙인 팽이를 돌려 보고 싶어서 손가락이 근질거리는 얼굴이었다. 그러면서 내 대답을 기다렸다.'], opts: () => [
      go('swap', '"바꾸자. 네 게 더 좋다."', [['k', '', '이거 삐뚤어. 돌면 막 춤춰. 진짜 이걸로 할 거야?'], ['me', '', '춤추는 게 좋아.'], '둘이 마당에서 한꺼번에 돌렸다. 삐뚠 것이 멀쩡한 것을 들이받아 쓰러뜨렸다. {k|이가} 제 팽이가 진 줄도 모르고 소리를 질렀다.', { fx: ['bond+8'] }]),
      go('why', '"왜 금 갔다고 했어?"', [['k', '', '네가 그거 제일 아끼잖아. 나는 그런 거 없거든. 그래서 네가 얼마나 화낼지 셈이 안 됐어.'], '셈이 안 되는 것이 그 아이에게는 제일 무서운 일이었다. 나는 화를 다 냈다. 다 내고 나니 배가 고팠다. 둘이 우리 집에 가서 밥을 먹었다.', { fx: ['bond+6', 'grow:성품:0.02'] }]),
      go('hit', '꿀밤을 한 대 때린다', [['k', '', '아! …한 대 맞지? 두 대 아니지? 그럼 끝난 거다?'], '끝났다고 했다. 돌아서는데 등에 콩이 날아왔다.', { fx: ['bond+6'] }]),
    ] } }], ['아교가 덜 말라 손에 붙었다. 팽이는 세 번 돌고 다시 두 쪽이 났다. 화가 나서 담 너머로 던져 버렸다.', '이튿날 던진 두 쪽이 실로 꽁꽁 묶여 돌아왔다. 돌지는 않았다. 그래도 한 덩이이기는 했다.', { fx: ['bond+8', 'next:al_friend_home:1'] }]),
    go('never', '귀를 막고 돌아눕는다', ['깎는 소리는 이레를 가다가 그쳤다. 그 아이가 골목에 나온 날 손가락마다 헝겊이 감겨 있었다. 무엇을 들고 있다가 나를 보고 뒤로 감췄다.', '뭐냐고 물었으면 되는 일이었다. 묻지 않고 지나갔다. 그 뒤로 물레방앗간에는 가지 않았다. 구슬이 아직 거기 있을 것이다.', { cls: 'ng', fx: ['bond-15'] }]),
  ] },
] };
A.al_friend_home = { max: 1, ctx: base, happen: [
{ id: 'kitchen', title: '동무네 부엌', main: 'k', w: () => 1, prep: pal,
  open: ['{k|이가} 사흘째 나오지 않았다. 밤에 벽을 두드려도 대답이 없었다. 담을 넘어 들여다보았다.', '문간에 그 집 아버지가 쓰러져 자고 있었다. 술 냄새가 났다. 부엌에서 {k|이가} 솥을 젓고 있었다. 솥 안은 거의 물이었다. 아기가 등에서 자고 있었다.', ['k', '나를 보고 국자를 떨어뜨렸다.', c => LIFE.EVL.say(c.cast.k, { 거침: '뭘 봐! 가! 안 가면 국물 끼얹는다!', 여림: '보지 마… 오늘은 가. 응? 내일 놀자. 내일.', 밝음: '어, 어! 나 지금 요리해! 숙수 놀이! …놀이 아니야. 가, 얼른.', 무뚝뚝: '가라. 볼 거 없어.', 기본: '보지 마. 가.' })]],
  opts: () => [
    ck('rice', '집으로 달려가 쌀 한 바가지를 몰래 퍼 온다', '순발35', ['쌀을 솥에 쏟자 {k|이가} 울상을 지었다.', ['k', '', '이걸 다 넣으면 어떡해! 이거 이틀 치야. 아니, 사흘도 가. 건져, 빨리 건져!'], '둘이 뜨거운 솥에 손을 넣었다 뺐다 하며 반을 도로 건져 말렸다.', c => c.mom ? '집에 돌아가니 어머니가 쌀독 뚜껑을 들고 서 있었다. "\u2060도둑질을 하려면 잘 좀 해라. 우리 집에서 옆집까지 쌀로 줄을 그어 놨더라. 닭이 다 주워 먹었다. 다음엔 보자기에 담아." 때리지는 않고 뚜껑으로 내 엉덩이를 밀었다.' : '돌아오는 길에 보니 흘린 쌀이 두 집 사이에 줄을 그어 놓았다. 참새가 그 줄을 따라가며 쪼았다.', { fx: ['bond+20', 'align+2', 'next:al_friend_dream:2'] }], ['바가지를 들고 담을 넘다가 엎었다. 둘이 마당에 쪼그려 앉아 흙에서 쌀알을 주웠다. 한 알에 하나씩 세었다. {k|은는} 삼백까지 세고 웃었다.', '흙이 씹히는 죽이었다. {k|이가} 한 그릇을 제 아버지 머리맡에 갖다 놓았다.', { fx: ['bond+15', 'next:al_friend_dream:2'] }]),
    go('sit', '국자를 주워 닦고 아궁이 앞에 앉는다', ['{k|은는} 가라는 말을 다시 하지 않았다. 내가 불을 보고 {k|이가} 저었다. 연기가 매워서 둘 다 눈물이 났다. 매워서 그런 거라고 {k|이가} 말했다.', '그 집 아버지가 깨어나 문지방을 짚고 우리를 보았다. 아무 말 없이 나가더니 장작을 한 아름 안고 들어왔다. 손등이 온통 덴 자국이었다. {k|이가} 국자를 휘두르며 소리쳤다.', ['k', '', '그거 젖은 거잖아요! 불 보던 사람이 젖은 장작을 갖고 와요?'], '그 집 아버지는 도로 나가서 마른 것을 안고 왔다.', { fx: ['bond+15', 'next:al_friend_dream:2'] }]),
    ck('kiln', '기와 굽는 집에 가서 불 볼 사람이 필요하냐고 묻는다', '지략40', ['우물가에서 들은 말이 있었다. 기와집 주인은 요즘 굽는 족족 터뜨리고 있었다. "\u2060또 터졌네! 또! 내가 불을 보면 꼭 터져! 이건 저주야, 저주!" 나는 옆집에 가마 보던 사람이 있다고 했다. 술 이야기는 하지 않았다.', '며칠 뒤 새벽에 옆집 문이 열렸다. 그 집 아버지가 세수를 하고 나갔다. {k|이가} 문간에서 보고 있었다. 저녁에 벽이 울렸다. 세 번이 아니라 열 번도 넘게 두드렸다.', { fx: ['bond+20', 'align+2', 'grow:지략', 'next:al_friend_dream:2'] }], ['기와집 주인이 손을 내저었다. "\u2060알지, 알아. 솜씨야 좋지. 그런데 술만 들어가면 불을 놓쳐. 지난번에 내 가마가 어떻게 된 줄 아냐? 애가 올 일이 아니다. 가, 가."', '그 말을 {k}에게 전하지 않았다. {k|은는} 내 얼굴을 보고 알았다.', ['k', '', '안 된대지? 알아. 나도 가 봤어. 두 번.'], { fx: ['bond+8', 'next:al_friend_dream:2'], next: { title: '문지방의 아버지', main: 'k', open: ['문지방에서 그 집 아버지가 눈을 떴다. 우리 이야기를 다 들은 얼굴이었다. "\u2060…뭐라더냐. 그 영감이."'], opts: () => [
      go('say', '"술만 안 드시면 된대요."', ['"\u2060술만 안 먹으면. 허. 그게 술만이냐." 그는 일어나려다 문설주를 잡았다. {k|이가} 국자를 든 채 등을 돌렸다.', '이튿날도 그다음 날도 술 냄새가 났다. 나흘째에는 안 났다. 닷새째에 또 났다. {k|은는} 벽에 금을 그어 안 난 날만 세었다. 겨울이 끝날 때 금은 꽤 길었다.', { fx: ['bond+6', 'align+1'] }]),
      go('lie', '"사람이 다 찼대요."', ['"\u2060그래? 그 영감이 사람을 다 채웠어? 하, 거짓말도 참. 애가 거짓말을 다 하게 만드네, 내가." 그는 돌아누웠다.', ['k', '', '잘했어. 근데 다음부터는 내가 시킨 것만 거짓말해.'], { fx: ['bond+6'] }]),
    ] } }]),
  ] },
] };
A.al_friend_dream = { max: 1, ctx: base, happen: [
{ id: 'rock', title: '커서 뭐 할래', main: 'k', w: () => 1, prep: pal,
  open: ['개울가 바위는 둘이 눕기에 좁아졌다. 작년까지는 넉넉했다. {k}의 손바닥에 먹물이 배어 있었다. 저녁마다 포목점에서 셈을 봐주고 있다고 했다.', ['k', '', c => LIFE.EVL.say(c.cast.k, { 거침: '제일 큰 가게 낼 거야! 우리 아버지한테 삿대질한 아저씨들한테는 안 팔아! 하나도!', 여림: '가게를 낼 거야. 작아도 돼. 아무도 와서 문 두드리면서 소리 안 지르는 가게.', 밝음: '가게! 대문만 한 간판! 거기 내 얼굴 그릴 거야! 빚은 뭐, 간판 보고 놀라서 도망가겠지!', 무뚝뚝: '가게 할 거야. 빚 갚고.', 기본: '이 골목에서 제일 큰 가게를 낼 거야. 우리 아버지가 진 빚, 내가 다 갚고.' })], '구름이 해를 가렸다가 비켰다. {k|이가} 고개를 돌려 나를 보았다.', ['k', '', '너는?']],
  opts: c => [
    go('sword', '"난 칼 잡을 거야."', ['{k|은는} 웃지 않았다. 손가락을 꼽기 시작했다.', ['k', '', '칼이 얼마지? 그리고 짚신. 칼 쓰는 사람은 짚신이 한 해에 서른 켤레는 들어. 약값도 있네. 야, 이거 밑지는 장사야. 그냥 장사해. 싸게 가르쳐 줄게.'], ['k', '', '...그래도 할 거면 우리 가게에서 사. 외상은 안 돼.'], '집에 가는 길에 {k|이가} 나뭇가지를 하나 주워 내 허리에 꽂아 주었다.', { fx: ['next:kid_again:12', 'bond+7', 'grow:의지'], next: { title: '한 가지 더', main: 'k', open: [['k', '{k|이가} 앞서 걷다가 휙 돌아섰다.', c => LIFE.EVL.say(c.cast.k, { 거침: '야, 죽기만 해 봐! 외상 남기고 죽으면 무덤 파서 받을 거야!', 여림: '근데… 칼 잡으면 죽기도 하잖아. 외상값은 안 갚아도 돼. 안 갚아도 되니까.', 밝음: '근데 너 죽으면 외상은 누가 갚아? 귀신도 돈 있나? 귀신이면 밤에만 와. 낮에 오면 손님 도망가.', 기본: '근데 칼 잡는 사람은 죽기도 하잖아. 그럼 내 외상값은 누가 갚아?' })], '외상은 안 된다더니 벌써 외상이 있는 셈이 되어 있었다.'], opts: () => [
      go('will', '"안 죽어."', [['k', '', '그걸 네가 어떻게 알아? 셈을 해 봤어? 안 해 봤지?'], '{k|은는} 집에 다 올 때까지 화를 냈다. 문 앞에서도 화를 냈다. 문을 닫았다가 도로 열고 내일 언제 나올 거냐고 물었다.', { fx: ['bond+6'] }]),
      go('pay', '허리의 나뭇가지를 뽑아 맡긴다', ['이걸 가지고 있으라고 했다. 갚으러 올 때까지.', ['k', '', '이거 내가 방금 준 거잖아! 너 장사하면 큰일 나겠다, 진짜.'], '그러면서도 나뭇가지는 받아서 장부에 끼웠다.', { fx: ['bond+8', 'grow:성품:0.02'] }]),
    ] } }]),
    go('guard', '"네 가게 문 앞에 서 있을게."', ['{k|이가} 벌떡 일어나 앉았다.', ['k', '', '품삯 얼마 줘야 되는데?'], ['me', '', '점심만 줘.'], ['k', '', '점심만? 너 그러다 평생 손해 봐. 저녁도 줄게. 대신 외상은 안 돼.'], '손가락을 걸었다. {k}의 새끼손가락에는 팽이 깎다 벤 흉터가 남아 있었다. 언제 문을 여는지는 정하지 않았다. 간판에 무어라고 쓸지는 정했다.', { fx: ['next:kid_again:12', 'bond+15', 'grow:성품'] }]),
    go('dunno', '"모르겠어."', ['모르겠다고 하고 나니 진짜로 아무것도 떠오르지 않았다.', ['k', '', '모르면 나중에 정해. 정하기 전에 나한테 먼저 말하고. 돈 드는 거면 말려야 되니까.'], '해가 넘어가 바위가 식었다. 우리는 추워질 때까지 누워 있었다. 그러고 누운 것은 그날이 마지막이었던 것 같다.', { fx: ['next:kid_again:12', 'bond+8'] }]),
  ] },
] };

A.al_haunted = { max: 1, ctx: base, happen: [
{ id: 'bowl', title: '마을 끝 흉가', main: 'b', w: () => 1, prep: c => { who(c, 'b', c.P.sex === 'f' ? '동네 오빠' : '동네 형', { sex: 'm', age: c.P.age + 3, realm: 0, org: null }); who(c, 'o', '흉가의 노인', { band: [1,2], named: false, call: '노인', sex: 'm', age: 70, d: [1, 2] }); },
  open: ['흉가 부뚜막에 사발이 하나 있다. 그것을 들고 나오면 형들 패에 끼워 준다고 했다. {b|이가} 정한 것이다.', ['b', '', '목맨 귀신이 부엌에서 나온대. 뭐, 싫으면 말고.'], '형들은 담 밖에서 킥킥거렸다. 나는 대문 틈으로 안을 보았다. 귀신이 밥을 해 먹는다는 말은 못 들었다. 그런데 부엌 굴뚝에서 가느다란 연기가 올랐다. 기침 소리도 났다. 오래된 기침이었다.'],
  opts: () => [
    ck('in', '부엌문을 열고 들어간다', '의지40', ['이불을 뒤집어쓴 노인이 부뚜막에 기대 있었다. 서로 놀라서 아무 소리도 못 냈다. 노인이 먼저 물었다.', ['o', '', '...너도 돌 던지러 왔느냐.'], '사발 때문에 왔다고 솔직히 말했다. 노인은 하나뿐인 사발을 비워 내밀었다. 물이 들어 있었다. 약 냄새가 났다.', { next: 'BOWL' }], ['문고리를 잡는데 안에서 기침이 터졌다. 나는 비명을 질렀고, 안에서도 비명이 났고, 형들이 제일 먼저 달아났다.', '집에 와서 이불을 쓰고 생각해 보니 귀신이 비명을 지를 까닭이 없었다. 다음 날 낮에 다시 가 보았다. 부뚜막에 사발만 있고 사람은 없었다. 내가 쫓아낸 것이다. 사발은 가져오지 않았다.', { cls: 'ng', fx: ['grow:수읽기:0.02'] }]),
    go('porridge', '집에 가서 죽 한 그릇을 들고 다시 온다', ['형들은 내가 도망간 줄 알고 가 버렸다. 문을 두드리고 죽을 놓고 물러섰다. 한참 만에 문이 열리고 손이 나왔다. 손등에 칼자국이 있었다.', '이튿날 빈 그릇이 문 앞에 씻겨 있었다. 겨울 들 때까지 그렇게 했다. 어느 날 그릇 안에 접은 종이가 있었다. 사람 모양이 다리를 벌리고 선 그림이었다. 숨을 어디로 쉬는지 점이 찍혀 있었다. 노인은 떠나고 없었다.', { fx: ['align+3', 'grow:성품', 'grow:지속:0.03'] }], { on: 'o' }),
    go('adult', '이장에게 "흉가에 아픈 사람이 있어요." 하고 알린다', ['횃불이 몰려갔다. 떠돌이는 마을에 둘 수 없다는 사람과 병자를 내쫓느냐는 사람이 마당에서 다투었다. 결국 의원이 들어갔다.', '노인은 이레를 앓고 떠났다. {b}네 패는 내가 재미를 망쳤다고 끼워 주지 않았다. 떠나는 날 노인이 우리 집 쪽을 보고 고개를 숙였다. 누가 알렸는지 안 모양이었다.', { fx: ['align+2', 'fame+3'] }]),
  ] },
] };
const BOWL = { title: '사발 하나', main: 'o', open: ['사발은 가볍고 이가 빠져 있었다. 담 밖에서 {b|이가} 죽었느냐고 소리쳤다. 노인은 내 얼굴만 보고 있었다. 이것마저 없으면 물을 무엇으로 마시는지 나는 그 생각이 났다.'],
  opts: () => [
    go('take', '사발을 들고 나간다', ['형들이 환호했다. {b|이가} 내 어깨에 팔을 둘렀다. 사발은 돌 위에 세워져 한나절 돌팔매를 맞다가 깨졌다.', '밤에 우리 집 사발 하나를 들고 흉가에 갔다. 문이 열려 있고 아무도 없었다. 부뚜막은 아직 따뜻했다. 사발을 거기 놓고 왔다.', { cls: 'ng', fx: ['fame+3', 'rel:아는 사람', 'grow:성품:0.02'] }], { on: 'b' }),
    go('leave', '사발에 물을 채워 돌려놓고 빈손으로 나간다', [['b', '', '사발은? 못 가져왔지? 거 봐, 못 가져온다니까!'], ['me', '', '귀신이 쓰고 있어. 밥 먹느라.'], '형들이 웃다가, 내 얼굴을 보고 웃음을 그쳤다. 그날부터 아무도 흉가에 돌을 던지지 않았다.', '노인은 겨울까지 거기 있었다. 가끔 들르면 내 걸음을 보고 뒤꿈치가 먼저 닿는다고 잔소리를 했다. 왜 그걸 고쳐야 하는지는 나중에야 알았다.', { fx: ['align+3', 'count:대담', 'grow:순발:0.03', 'rel:아는 사람'] }]),
  ] };
A.al_haunted.happen[0].opts = (f => c => f(c).map(o => o.id === 'in' ? Object.assign({}, o, { res: (a, b) => { const r = o.res(a, b); if (r.next === 'BOWL') r.next = BOWL; return r; } }) : o))(A.al_haunted.happen[0].opts);

// ═════════ 골목: 주막·대장간·약방 ═════════
const inn = c => old(c, 'w', role(/주막/), '주막 아주머니', { named: false, sex: 'f', age: 42, realm: 0, org: null });
A.al_inn_meet = { max: 1, ctx: base, happen: [
{ id: 'soy', title: '간장 심부름', main: 'w', w: () => 1, prep: c => { inn(c); who(c, 'd', '구석의 술꾼', { named: false, call: '술꾼', sex: 'm', age: 39, realm: 0, org: null }); },
  open: [['w', '', '아이고, 그 집 애가 벌써 이만큼 컸네. 간장? 거기 앉아 있어. 상 하나만 내고.'], '주막은 처음 들어와 보았다. 어른들 다리만 보이는 숲 같았다. {w|은는} 그릇을 여섯 개나 들고 그 숲을 뛰어다녔다. 손목에 멍이 있었다.', '앉은 자리가 낮아서 상 밑이 다 보였다. 구석 술꾼의 다리가 슬며시 나왔다. {w|이가} 지나갈 길목이었다. 다리는 나왔다 들어갔다 때를 재고 있었다.'],
  opts: () => [
    go('sit', '그 다리 위에 털썩 걸터앉는다', ['술꾼이 악 소리를 질렀다.', ['me', '', '어, 걸상인 줄 알았어요.'], '사람들이 웃었다. {w|이가} 상 밑을 들여다보고, 술꾼을 보고, 벽에 붙은 외상 장부를 툭툭 쳤다.', ['w', '', '그릇 깨 먹었다고 외상 털 셈이었지? 석 달 치다.'], '간장은 병 끝까지 찰랑찰랑 담겨 있었다. 아주머니가 엿을 하나 물려 주었다.', ['w', '', '너희 엄마한테 말해. 간장도 식초도 소금도 다 너만 보내라고. 아니다, 소금은 너 무거우니까 내가 갖다줄게. 어머, 어머, 국 넘친다!'], { fx: ['rel:은인', 'bond+8', 'next:al_inn_trouble:2'] }]),
    ck('carry', '빈 그릇을 모아 들고 아주머니 앞장을 선다', '순발35', ['다리가 나오는 것을 보고 폴짝 넘었다. 뒤따르던 아주머니도 넘었다. 술꾼이 입맛을 다셨다. 세 번을 그렇게 하고 나니 다리가 더는 안 나왔다.', '간장병을 받아 들고 나오는데 아주머니가 뒤에서 소리쳤다.', ['w', '', '다음에 오면 국수 말아 줄게! 진짜야! 나 빈말 안 해!'], '정말로 말아 주었다. 고기도 한 점 있었다.', { fx: ['rel:은인', 'grow:순발', 'next:al_inn_trouble:2'] }], ['다리는 피했는데 문지방은 못 피했다. 그릇 두 개가 깨졌다. 숨이 멎었다. 아주머니는 깨진 그릇보다 내 손을 먼저 뒤집어 보았다.', ['w', '', '그릇값은 됐어. 됐다니까. 얘가 왜 이래, 울지 마, 나까지 울겠네.'], '그래도 장날마다 와서 파를 다듬었다. 두 그릇 값이 넘게 다듬은 것 같은데 아무도 그만하라고 하지 않았다. 나도 그만두고 싶지 않았다.', { fx: ['rel:은인', 'next:al_inn_trouble:2'] }]),
    go('listen', '가만히 앉아 옆 상의 이야기를 엿듣는다', ['와장창 소리가 났다. 아주머니가 엎어지고 국이 쏟아졌다. 술꾼은 데었다고 소리를 지르며 외상값을 깎았다. 나는 다리를 보았는데 아무 말도 하지 못했다.', '옆 상에서는 산속 무덤 이야기를 하고 있었다. 그 이야기는 하나도 빼놓지 않고 기억난다. 간장을 얼마나 받아 왔는지는 기억나지 않는다.', { cls: 'ng', fx: ['rumor:전설 고수의 무덤'] }]),
  ] },
] };
A.al_inn_trouble = { max: 1, ctx: base, happen: [
{ id: 'men', title: '주막의 행패', main: 'w', w: () => 1, prep: c => { inn(c); who(c, 'm', '장정 하나', { named: false, call: '염소수염 장정', sex: 'm', age: 33, realm: 0, org: null }); },
  open: ['장정 셋이 상을 엎었다. 외상값을 달라고 했다는 것이 까닭이었다. 하나가 {w}의 멱살을 잡았다. 술꾼들은 제 술잔을 들여다보았다. 다들 아는 사람들이었는데 그날은 모르는 사람들 같았다.', '나는 부엌 문 뒤에 있었다. 둘은 취해서 눈이 풀렸는데 염소수염 하나는 말짱했다. 어디서 본 얼굴이었다. 장날마다 맞은편 객줏집 앞에서 손님을 부르던 사람이다. 그 집은 요즘 파리만 날린다.'],
  opts: () => [
    ck('shout', '"저 아저씨 앞집에서 일하는 사람이에요!"', '풍모40', ['술잔들이 한꺼번에 내려앉았다. 염소수염이 나를 노려보고, 문 쪽을 보고, 다시 나를 보았다. 그사이에 단골 하나가 일어섰다. 둘이 되고 다섯이 되었다.', ['m', '', '애, 애가 뭘 안다고! 나는 지나가던 길이야! 야, 가자, 가!'], '아주머니는 상을 도로 세우고 엎어진 국을 닦았다. 다 닦고 나서야 부엌에 와서 주저앉았다. 나를 안았는데 파 냄새가 났다. 떨고 있었다.', { fx: ['bond+16', 'fame+5', 'align+2'], next: { title: '맞은편 집', main: 'w', open: ['이튿날 맞은편 객줏집 주인이 떡을 들고 왔다. "\u2060아이고, 우리 집 놈이 술김에 그랬답니다. 이걸로 없던 일로 합시다. 예?"', ['w', '아주머니는 떡을 보지 않고 나를 보았다.', '네가 본 거니까 네가 말해 봐. 이거 먹어, 말아?']], opts: () => [
      go('eat', '"먹고, 그릇값도 받아요."', ['객줏집 주인의 웃음이 그대로 굳었다.', ['w', '', '들으셨죠? 얘가 우리 집 어른이에요. 대접이 열둘, 술병이 넷, 상다리 하나. 아, 국자도요. 국자는 휘어서 못 써.'], '떡은 맛있었다. 객줏집은 그해를 못 넘기고 문을 닫았다.', { fx: ['bond+6', 'wealth+0.1'] }]),
      go('back', '"저 사람 이름부터 대라고 해요."', ['주인은 떡을 놓고 가 버렸다. 이름은 안 댔다. 며칠 뒤 염소수염이 다른 고을에서 똑같은 짓을 하다 잡혔다고 했다.', ['w', '', '거 봐, 떡 안 먹길 잘했지. …근데 좀 아깝긴 하다. 콩떡이었지?'], { fx: ['bond+5', 'grow:수읽기:0.02'] }]),
    ] } }], ['목소리가 갈라져서 아무도 못 알아들었다. 염소수염만 알아들었다. 그가 부엌으로 와서 내 뺨을 때렸다. 그 소리에 아주머니가 소리를 질렀다. 멱살 잡힐 때도 안 지르던 소리였다.', '국자가 염소수염의 머리에 떨어졌다. 국자가 휘었다. 휜 국자는 지금도 주막 기둥에 걸려 있다.', { fx: ['hurt:경상', 'bond+18'] }]),
    ck('run', '뒷문으로 나가 포졸을 부르러 달린다', '순발45', ['포졸 둘은 장기를 두고 있었다.', ['me', '', '사람이 죽어요!'], '거짓말이었지만 그렇게 말해야 일어날 것 같았다. "\u2060뭐? 장이냐 멍이냐 하는데. 아이 씨, 이거 판 건드리지 마!"', '돌아왔을 때 장정들은 도망가고 없었다. 아주머니는 깨진 그릇을 쓸며 포졸에게 술을 내왔다. 포졸이 돌아간 뒤 나에게 죽은 사람이 어디 있느냐고 묻고는 웃었다.', { fx: ['bond+15', 'align+2', 'grow:순발'] }], ['포졸은 자리에 없었다. 장터를 두 바퀴 돌고 돌아오니 주막은 난장판이었다. 아주머니가 계단에 앉아 있었다. 머리카락이 뜯겨 있었다.', ['w', '', '다친 건 난데 네가 왜 울어. 야, 그만 울어. 국수 분다. 아직 말지도 않았는데 분다고.'], '둘이 불은 국수를 먹었다.', { fx: ['bond+12'] }]),
    go('door', '부엌에서 나가 장정의 다리에 매달린다', ['걷어차였다. 또 매달렸다. 어린애를 찬다는 소리가 처음으로 술꾼들 사이에서 나왔다. 장정이 다시 발을 들었을 때 그 발을 잡은 것은 내가 아니라 등짐장수 아저씨였다.', '일이 끝나고 어른들이 저마다 나를 칭찬했다. 아주머니만 칭찬하지 않았다.', ['w', '', '한 번만 더 그래 봐. 내가 너를 때려. 그놈들 말고 내가. 가만있어, 따가워? 따가워야지!'], { fx: ['hurt:경상', 'bond+20', 'count:대담'] }]),
  ] },
] };
const smith = c => old(c, 's', role(/대장간/), '대장간 영감', { named: false, sex: 'm', age: 63, realm: 0, org: null });
A.al_smith_meet = { max: 1, ctx: base, happen: [
{ id: 'step', title: '대장간 풀무', main: 's', w: () => 1, prep: smith,
  open: [['s', '', '구경만 할 거면 저리 가고, 있을 거면 풀무나 밟아라.'], '{s|은는} 망치를 든 채로 말했다. 왼손에 손가락이 둘 없었다. 제자를 안 받기로 유명한 사람이었다. 아이들이 오면 물을 뿌린다고도 했다.', '풀무 앞에 작은 발판이 있었다. 어른이 디디기에는 너무 낮고, 내가 디디면 딱 맞을 높이였다. 나무가 오래되어 까맸다. 가운데가 작은 발 모양으로 닳아 있었다.'],
  opts: () => [
    ck('pump', '발판에 올라 풀무를 밟는다', '체력40', ['처음에는 불이 콜록거렸다. 망치 소리에 맞추니 불도 고르게 숨을 쉬었다. 영감은 칭찬을 안 했다. 해가 질 때 식은 못 하나를 던져 주었다.', ['s', '', '가져가. 반은 네가 만든 거다. 불 땐 놈이 반이야.'], '발판이 누구 것이었느냐고 물었다. 영감은 없는 손가락 자리를 문질렀다.', ['s', '', '내일도 오냐? 올 거면 밥은 먹고 와라. 배고픈 놈이 밟으면 불도 배고프다.'], { fx: ['rel:은인', 'grow:체력', 'next:al_smith_knife:2'] }], ['반 시진도 못 되어 다리가 풀렸다. 발판에 주저앉았더니 영감이 물바가지를 들었다. 뿌리려는 줄 알고 눈을 감았는데 마시라는 것이었다.', ['s', '', '그놈도 첫날은 그랬다.'], '그놈이 누구인지는 말하지 않았다. 나는 다음 날 또 갔다.', { fx: ['rel:은인', 'grow:체력:0.02', 'next:al_smith_knife:2'] }]),
    go('ask', '"이 발판은 누구 거예요?"', ['망치가 쇠를 비껴 때렸다. 불똥이 튀었다. 영감은 한참 쇠만 뒤집었다.', ['s', '', '아들 거다. 군영에 칼 대러 갔다가 제가 군졸이 됐다. ...닳은 데 밟지 마라. 아니다, 밟아라. 거기가 제일 편하다.'], '거기가 정말 제일 편했다. 밟을 때마다 영감이 내 발을 한 번씩 보았다.', { fx: ['rel:은인', 'bond+8', 'grow:성품', 'next:al_smith_knife:2'] }]),
    go('sit', '문지방에 앉아 망치 소리를 센다', ['둘 치고 쉬고 하나. 솥을 두드리는 옆 대장간과 박자가 달랐다. 손가락으로 무릎을 따라 쳤다. 영감이 박자를 바꿨다. 나도 바꿨다. 또 바꿨다. 또 따라갔다.', '영감이 콧방귀를 뀌었다.', ['s', '', '칼 두드리는 박자를 애가 어떻게 알아. 찍은 거지. 찍은 거라고 해라.'], '저녁에 문을 닫으면서는 빗자루로 내 엉덩이를 쳤다.', ['s', '', '문지방에 앉으면 재수 없다. 안에 들어와 앉아. 거기 그 나무토막.'], { fx: ['rel:은인', 'grow:정교', 'grow:이해:0.02', 'next:al_smith_knife:2'] }]),
  ] },
] };
A.al_smith_knife = { max: 1, ctx: base, happen: [
{ id: 'burn', title: '영감의 덴 손', main: 's', w: () => 1, prep: smith,
  open: ['대장간에서 망치 소리가 안 난 지 이틀이 되었다. {s|은는} 손에 기름 헝겊을 감고 앉아 있었다. 쇳물이 튀었다고 했다. 바닥에는 덜 된 쟁기 날이 줄을 서 있었다. 관아에 낼 것이었다.', ['s', '', '이레 남았다. 못 대면 문 닫는다. 잘됐지 뭐, 늙었는데.'], '잘됐다는 사람이 다치지 않은 손으로 망치를 쥐었다 놓았다 했다. 헝겊 밑에서 좋지 않은 냄새가 났다.'],
  opts: () => [
    ck('hammer', '망치를 들고 "어디를 때려요?" 한다', '근력45', ['영감이 집게로 잡고 내가 때렸다. 여기, 아니 거기, 더 세게. 하루에 셋을 했다. 팔이 귀 위로 올라가지 않아 밥을 엎드려 먹었다.', '이레째 저녁에 마지막 날을 물에 넣었다. 관아 사람이 날을 튕겨 보다가 멈췄다. "\u2060이거 하나는 소리가 왜 이렇소?"', ['s', '', '우리 집 새 일꾼 거요. 값은 똑같소. 왜, 덜 주시게?'], { fx: ['next:kid_again:11', 'bond+20', 'grow:근력', 'grow:지속:0.02'] }], ['세 번 때리고 네 번째에 내 신발 앞코를 때렸다. 영감이 얼굴이 하얘져서 내 신을 벗겼다. 발가락은 멀쩡했다. 아들놈도 저 자리에서 그랬다고, 영감이 중얼거렸다.', '결국 이웃 고을 대장장이가 왔다. 영감은 품삯을 다 주고 남은 것으로 내 신을 사 주었다. 망치는 이듬해에 다시 잡게 했다.', { fx: ['next:kid_again:11', 'bond+12', 'grow:근력:0.02'] }]),
    ck('water', '헝겊을 풀고 찬물 대야에 손을 담그게 한다', '학식40', ['기름이 덴 데를 덧나게 한다고 약방에서 들었다. 영감은 욕을 했다. 물이 뿌예졌다. 새 헝겊을 감고 또 담그고, 사흘을 그렇게 했다.', '나흘째에 영감이 손가락을 구부려 보였다.', ['s', '', '봐라, 다 움직인다. 없는 놈 둘은 원래 안 움직였고.'], '밤을 새워 두드리는 소리가 온 장터에 들렸다. 아무도 시끄럽다고 하지 않았다.', { fx: ['next:kid_again:11', 'bond+20', 'align+2', 'grow:학식:0.02'] }], ['내가 아는 것이 맞는지 자신이 없어 손을 떨었다. 영감이 그 손을 보더니 의원에게 가겠다고 일어났다. 진작 갈 것이지, 하고 내가 화를 냈다. 화를 내면서 울었다.', '납품은 사흘 늦었다. 관아에 가서 영감이 허리를 굽히는 것을 처음 보았다.', { fx: ['next:kid_again:11', 'bond+10'] }]),
    go('letter', '군영에 간 아들에게 편지를 쓰자고 한다', [['s', '', '그놈한테? 미쳤냐! 망치도 못 드는 놈한테 무슨!'], '그러더니 밤에 우리 집 문을 두드렸다.', ['s', '', '너 글씨 쓸 줄 아냐? 적어라. 손을 조금 데었다. 조금이다, 조금. 안 와도 된다. …안 와도 된다는 두 번 써라.'], '안 와도 된다는 말을 빼고 보냈다. 엿새째 밤에 키 큰 사내가 대장간에 들어섰다. 발판을 보고, 거기 앉은 나를 보고, 웃통을 벗었다. 망치 두 자루 소리가 새벽까지 났다.', { fx: ['next:kid_again:11', 'bond+14', 'align+2', 'grow:지략:0.02'], next: { title: '안 온다던 아들', main: 's', open: ['새벽에 사내가 물을 마시다가 품에서 편지를 꺼냈다. "\u2060이거 네 글씨냐? 우리 아버지가 이렇게 다정할 리가 없는데."', ['s', '영감이 망치를 멈췄다.', '뭐? 뭐라고 적혔는데? 이리 내!']], opts: () => [
      go('truth', '"안 와도 된다는 말은 제가 뺐어요."', [['s', '', '이놈이! 두 번 쓰라니까 두 번을 다 빼!'], '영감이 덴 손으로 나를 때리려다 제 손이 아파서 펄쩍 뛰었다. 아들이 물을 뿜었다. 웃는 얼굴이 둘이 똑같았다.', { fx: ['bond+8'] }]),
      go('burn', '편지를 낚아채 아궁이에 넣는다', [['s', '', '잘했다! 아니, 잘한 게 아니지. 뭐가 적혔길래 태워? 말해 봐, 화 안 낸다!'], '벌써 화를 내고 있었다. 아들은 내게 눈을 찡긋하고 풀무 쪽으로 갔다. 끝까지 말해 주지 않았다.', { fx: ['bond+6', 'grow:지략:0.01'] }]),
    ] } }]),
  ] },
] };
const herb = c => old(c, 'h', role(/약방 할아버지/), '약방 할아버지', { named: false, sex: 'm', age: 68, realm: 0, org: null });
A.al_herb_meet = { max: 1, ctx: base, happen: [
{ id: 'hen', title: '흐트러진 약재', main: 'h', w: () => 1, prep: herb,
  open: ['닭이 멍석 위에서 미친 듯이 날개를 쳤다. 감초와 당귀와 황기가 한데 섞였다. 할아버지가 허리를 짚고 나와 그것을 내려다보았다.', ['h', '', '아이고, 이걸 언제 다 고르누.'], '닭은 달아나지 않았다. 달아나려다 자꾸 잡아채였다. 발목에 실이 매여 있었다. 실은 골목 모퉁이로 이어지고, 모퉁이 뒤에서 누가 숨죽여 웃었다. 건너편 새 약방의 심부름꾼 옷자락이 보였다.'],
  opts: () => [
    go('pull', '실을 홱 잡아당긴다', ['심부름꾼 아이가 손목에 실을 감고 있다가 엎어지며 끌려 나왔다. 코피가 났다. 주인이 시켰다고 울면서 불었다.', '할아버지는 그 애를 마루에 앉히고 코에 쑥을 틀어막아 주었다. 셋이 해가 질 때까지 약재를 골랐다. 그 애가 제일 빨랐다.', ['h', '', '허, 손이 여물구나. 저 집 주인은 이런 애한테 닭 발목에 실이나 매라고 시키누. 얘야, 콧구멍의 쑥은 언제까지 달고 있을 거냐. 피 멎었다.'], { fx: ['rel:은인', 'bond+10', 'grow:학식', 'next:al_herb_lesson:1'] }]),
    ck('sort', '쪼그려 앉아 뿌리를 하나씩 가른다', '정교40', ['결로 가르다가 냄새로 갈랐다. 감초 가운데 몇 개가 이상했다. 씹어 보니 달지 않았다. 할아버지에게 보이자 눈을 가늘게 뜨고 한참 보았다.', ['h', '', '이놈들이 섞어 팔았구나. 내 눈이 이렇게 됐구나.'], '그날 뒤로 새 약재가 들어오면 나를 불렀다. 값은 말린 대추로 받았다.', { fx: ['rel:은인', 'bond+12', 'grow:학식:0.03', 'next:al_herb_lesson:1'] }], ['내가 고른 무더기를 할아버지가 다시 골랐다. 셋 중 하나가 틀렸다. 미안해서 가지도 못하고 옆에 있었다.', '할아버지는 틀린 것을 버리지 않고 따로 모았다.', ['h', '', '맡아 봐라. 아니, 코로 말고 여기 목 뒤로. 또 맡아 봐. 옳지. 뭐, 재채기? 괜찮다, 나는 재채기로 십 년을 배웠어.'], '저녁에는 눈을 감고도 셋을 갈랐다.', { fx: ['rel:은인', 'grow:학식', 'next:al_herb_lesson:1'] }]),
  ] },
] };
A.al_herb_lesson = { max: 1, ctx: base, happen: [
{ id: 'two', title: '약방의 저녁', main: 'h', w: () => 1, prep: herb,
  open: ['비가 와서 손님이 없었다. 할아버지는 약연을 굴리다 말고 풀 두 포기를 내 앞에 놓았다. 똑같이 생긴 풀이었다.', ['h', '', '하나는 열을 내리고 하나는 사람을 죽인다. 젊어서 내가 이걸 틀렸다.'], '빗소리가 갑자기 크게 들렸다. 할아버지는 더 말하지 않고 기다렸다. 왼손 끝을 옷자락에 자꾸 문지르고 있었다.'],
  opts: () => [
    ck('look', '뒤집어 보고, 냄새를 맡고, 그래도 모르면 할아버지의 손을 본다', '수읽기45', ['잎 뒤에 솜털이 있는 것과 없는 것. 냄새는 같았다. 할아버지는 한쪽을 놓을 때만 왼손을 썼다. 밥 먹는 손으로는 안 잡는 것이다. 그쪽을 가리켰다.', ['h', '할아버지가 껄껄 웃다가 문득 그쳤다.', '손을 봤구나. 됐다. 나도 그때 남의 손을 봤어야 했다.'], '누가 죽었는지는 묻지 않았다. 약장 맨 아래 서랍에 작은 신발이 들어 있는 것을 전에 본 적이 있다.', { fx: ['bond+15', 'grow:학식:0.03', 'grow:수읽기:0.02'] }], ['솜털이 있는 쪽을 가리켰다. 거꾸로였다.', ['h', '', '거꾸로다, 거꾸로! 입에 댔느냐? 눈은? 코는 후볐느냐?'], '할아버지는 내 손을 잡아 대야에 넣고 손톱 밑까지 씻겼다. 한참을 씻겼다.', '그날 밤 두 풀을 꿈에서 보았다. 다음 날도, 그다음 날도 가서 뒤집어 보았다. 이제는 틀리지 않는다.', { fx: ['grow:학식:0.02', 'bond+6'] }]),
    go('dunno', '"모르겠어요. 틀리면 죽는 거잖아요."', ['할아버지가 고개를 끄덕였다. 한 번, 두 번, 여러 번 끄덕였다.', ['h', '', '그 말을 못 해서 사람이 죽는다. 의원이 제일 하기 어려운 말이 그거다.'], '그러고는 두 풀을 어떻게 가르는지 처음부터 일러 주었다. 약연은 내가 굴렸다. 비는 밤까지 왔다.', { fx: ['bond+12', 'grow:학식:0.02', 'grow:성품'] }]),
  ] },
] };

// ═════════ 서당 ═════════
const hun = c => old(c, 't', role(/훈장/), '서당 훈장', { named: false, call: '훈장', sex: 'm', age: 57, realm: 0, org: null });
A.hs_enter = { max: 1, ctx: base, happen: [
{ id: 'mat', title: '서당에 들다', main: 't', w: () => 1, prep: hun,
  open: ['아버지는 글눈을 떠야 남에게 안 속는다고 했다. 육포 한 묶음과 쌀 한 되를 싸 들고 앞서 걸었다. 아버지의 걸음이 서당 문 앞에서 갑자기 작아졌다.', '마루의 아이들이 몸을 흔들며 읽다가 우리를 보고 소리를 낮췄다. 훈장은 책 너머로 나를 보았다. 아버지가 이름을 적어 내라는 종이를 받아 들고 붓을 쥔 채 가만히 있었다. 아버지는 글을 모른다. 뒷줄에서 누가 소곤거렸다.', ['t', '', '이름은 배울 사람이 적는 것이오. 네가 적어 보겠느냐?']],
  opts: () => [
    ck('write', '붓을 받아 아는 만큼 이름을 그린다', '정교40', ['마당 흙에 써 본 적은 있었다. 획 하나가 삐쳐 나갔다. 글자라기보다 울타리 같았다.', ['t', '', '제 이름을 적었으니 됐다. 들어오너라.'], '아버지가 두 손을 내밀었다. "\u2060그 종이, 저 주시면 안 되겠습니까. 값은 드리겠습니다."', ['t', '', '서당 삼십 년에 그걸 달라는 분은 처음이오. 가져가시오, 값은 무슨.'], '종이는 우리 집 벽에 오래 붙어 있었다. 해가 들어 누렇게 될 때까지.', { fx: ['rel:아는 사람', 'grow:학식:0.02', 'grow:정교:0.02', 'next:hs_rod:1'] }], ['붓이 먹을 너무 먹었다. 종이에 까만 웅덩이가 생겼다. 아이들이 와르르 웃었다.', '훈장이 웃은 아이 중 하나를 불러 같은 붓을 쥐여 주었다. 그 애 것도 웅덩이가 되었다.', ['t', '', '웃던 놈 것이 더 넓구나. 둘 다 이리 와서 먹부터 갈아라. 이건 글씨가 아니라 못이다, 못. 붕어 키우겠다.'], '아버지가 뒤에서 길게 숨을 내쉬었다.', { fx: ['rel:아는 사람', 'grow:학식', 'next:hs_rod:1'] }]),
    go('bow', '"못 적습니다. 배우러 왔습니다." 하고 절한다', ['훈장이 책을 덮었다. 뒷줄의 소곤거림이 멎었다. 훈장은 제 붓으로 내 이름을 적고, 한 획씩 짚어 가며 읽어 주었다. 이름이 그렇게 긴 줄 몰랐다.', '돌아가는 아버지는 올 때보다 천천히 걸었다. 문을 나서며 허리를 폈다.', { fx: ['rel:아는 사람', 'grow:성품', 'grow:학식:0.01', 'next:hs_rod:1'] }]),
    go('dad', '아버지 손을 끌어 붓을 같이 쥐고 줄 하나를 긋는다', ['굵고 비뚠 줄이 하나 그어졌다. 아버지의 손이 떨리는 것이 내 손에 전해졌다. 하나는 한 일 자라고 훈장이 말했다.', ['t', '', '두 사람이 다 배우고 가는구려.'], '그날 밤 아버지는 재 위에 부지깽이로 그 줄을 몇 번이고 그었다. 다음 날부터 나는 서당에서 배운 글자를 하나씩 재 위에 적어 주었다.', { fx: ['rel:아는 사람', 'grow:학식:0.02', 'align+1', 'next:hs_rod:1'] }]),
  ] },
] };
A.hs_rod = { max: 1, ctx: base, happen: [
{ id: 'night', title: '종아리에 핀 꽃', main: 't', w: () => 1, prep: hun,
  open: ['그믐은 외우는 날이다. 등을 돌리고 서서 한 달 배운 것을 외운다. 막히면 종아리를 걷는다. 나는 어젯밤 집안일을 거드느라 책을 못 폈다.', '훈장이 회초리를 상 위에 올려놓았다. 늘 하던 대로였는데 놓는 소리가 달랐다. 훈장의 눈이 벌겠다. 안채에서 아기 우는 소리가 나다가 그쳤다. 우는 소리보다 그친 것이 더 걱정스러운 모양으로 훈장이 고개를 돌렸다.', ['t', '', '...어디까지 외웠느냐. 시작해라.']],
  opts: () => [
    ck('recite', '등을 돌리고 기억나는 데까지 외운다', '이해45', ['열두 줄을 외우고 열세 번째에서 막혔다. 회초리가 내려오기를 기다리는데 오지 않았다. 돌아보니 훈장은 안채 쪽을 보고 있었다. 내가 막힌 줄도 몰랐다.', '열세 번째 줄부터 다시 하겠다고 했더니 훈장이 회초리를 거두었다.', ['t', '', '되었다. 오늘은 일찍 파한다. 이유는 묻지 마라. 묻는 놈은 남긴다.'], '아이들이 환호하다가 훈장의 얼굴을 보고 살금살금 나갔다.', { fx: ['grow:학식:0.02', 'grow:이해', 'next:hs_rival:1'] }], ['세 줄 만에 막혔다. 종아리를 걷었다. 첫 대는 따끔했고 둘째 대는 약했고 셋째 대는 오지 않았다.', ['t', '', '됐다. 가거라.'], '종아리에 난 금 두 개는 이틀 만에 없어졌다. 사흘 뒤 서당 문에 흰 종이가 붙었다. 며칠 쉰다고 적혀 있었다. 그 글자는 읽을 수 있었다.', { fx: ['grow:의지', 'next:hs_rival:1'] }]),
    go('truth', '"못 외웠습니다. 책을 못 폈습니다."', [['t', '', '까닭은.'], ['me', '', '동생들 밥하고 소여물 쑤고 나니까 기름이…'], '핑계처럼 들려서 뒷말을 삼켰다.', '훈장은 회초리로 상을 가볍게 두드리다가 말했다. 나도 어젯밤 책을 못 폈다고. 아기가 사흘째 열이 난다고. 우리는 잠깐 마주 보았다. 그날은 아무도 맞지 않았다.', { fx: ['bond+8', 'grow:성품', 'next:hs_rival:1'] }]),
    go('ginger', '외우다 말고 "아기한테 생강물 먹여 보셨어요?" 하고 묻는다', ['서당이 조용해졌다. 버릇없다고 맞을 줄 알았다. 훈장이 천천히 물었다. 어떻게 먹이느냐고.', '내 동생이 앓을 때 하던 대로 말했다. 훈장은 받아 적었다. 선생님이 내 말을 받아 적는 것을 아이들이 다 보았다. 열은 밤에 내렸다고 했다. 다음 달 그믐에 나는 두 배로 맞았다. 이번에는 정말 안 외워 간 날이었다.', { fx: ['bond+12', 'grow:학식:0.01', 'next:hs_rival:1'] }]),
  ] },
] };
A.hs_rival = { max: 1, ctx: base, happen: [
{ id: 'brush', title: '같은 상 앞의 아이', main: 'r', w: () => 1, prep: c => { who(c, 'r', '지주 댁 아들', { sex: 'm', age: c.P.age, realm: 0, org: null }); hun(c); },
  open: ['비단 책보를 든 아이가 내 옆자리에 앉았다. 지주 댁 아들 {r}. 먹에서 솔 냄새가 났다. 내 먹에서는 아무 냄새도 안 난다.', ['r', '내 붓을 흘끔 보더니 소리 내어 웃었다.', '그 붓으로 글씨가 써지기는 하냐?'], '웃으면서 소매가 올라갔다. 손등에 붉은 줄이 세 가닥 나 있었다. 서당 회초리는 종아리를 때린다. 손등은 때리지 않는다. 그가 얼른 소매를 내렸다.'],
  opts: () => [
    ck('write', '대답 대신 닳은 붓으로 그의 이름을 써 보인다', '정교50', ['끝이 갈라진 붓은 눌러 쓰면 굵고 들어 쓰면 실처럼 가늘다. 석 해를 쓴 붓이라 어디까지 눌러야 하는지 손이 안다. {r}의 웃음이 천천히 없어졌다.', '그는 그 종이를 달라고도 버리라고도 하지 않았다. 책보에 집어넣었다. 이튿날부터 그는 나보다 먼저 와서 글씨를 썼다. 나는 더 일찍 갔다. 훈장이 등잔을 흔들어 보며 투덜거렸다. "\u2060너희 둘 때문에 기름이 남아나질 않는다. 싸우려면 낮에 싸워라." 둘 다 못 들은 척했다. 그 뒤로도 한 해 내내 못 들은 척했다.', { fx: ['next:kid_again:20', 'rel:맞수', 'grow:학식:0.02', 'grow:정교'] }], ['갈라진 붓끝이 종이를 긁었다. 이름 가운데 글자가 뭉개졌다. 그가 웃을 줄 알았는데 뭉개진 제 이름만 내려다보았다.', '아버지가 보면 찢겠다고 혼잣말처럼 말했다. 그러고는 제 것도 써 보였다. 반듯한데 눌러 쓴 자국이 깊었다. 종이 뒤까지 파여 있었다.', { fx: ['next:kid_again:20', 'rel:맞수', 'grow:정교:0.02'] }]),
    go('hand', '"손은 왜 그래?"', ['{r}의 얼굴이 굳었다. 소매를 끌어내리다가 먹을 엎었다. 비단 책보에 먹물이 번졌다. 그가 새파랗게 질렸다. 나는 내 옷으로 닦았다. 내 옷은 원래 거뭇했다.', ['r', '', '...우리 아버지는 과거를 세 번 떨어졌어. 나는 한 번에 붙어야 된대. 야, 이거 누구한테 말하면 너 서당 못 다니게 한다. 나 그럴 수 있어. 진짜 있어.'], { next: { title: '비단 책보의 얼룩', main: 'r', open: ['먹물은 비단에서 안 빠졌다. 그는 책보를 뒤집어 보고 접어 보고 다시 폈다. 집에 가져갈 수 없는 얼굴이었다.'], opts: () => [
      go('mine', '"내가 엎었다고 해."', [['r', '', '그럼 네가 물어내야 되는데? 너 돈 없잖아.'], ['me', '', '없지. 그러니까 못 물어내지.'], '그는 한참 생각하더니 웃었다. 처음 듣는 웃음이었다. 이튿날 그가 붓을 두 자루 가져와 하나를 내 쪽에 굴렸다.', ['r', '', '집에서 욕은 네가 다 먹었다. 이건 그 값이야. 아버지가 너랑 놀지 말래.'], { fx: ['next:kid_again:20', 'rel:벗', 'bond+14', 'grow:학식'] }]),
      go('dye', '우물가로 데려가 책보를 통째로 먹물에 담근다', ['비단 책보는 새까매졌다. 얼룩은 하나도 안 보였다.', ['r', '', '미쳤어? 미쳤어! …어? 안 보이네. 야, 이거 원래 까만 거라고 하면 되겠다. 아니, 안 되겠다. 어떡해!'], '이튿날 그의 손등에 줄이 하나 늘어 있었다. 까만 책보는 그래도 겨울까지 들고 다녔다.', { fx: ['next:kid_again:20', 'rel:벗', 'bond+10', 'grow:학식:0.02'] }]),
    ] } }]),
    go('ink', '못 들은 척 먹을 간다', ['그는 몇 번 더 말을 걸다가 그만두었다. 우리는 한 상에서 반년을 앉았다. 말은 거의 하지 않았다. 그가 막히면 내가 소리를 조금 크게 읽었고, 내가 막히면 그가 책장을 천천히 넘겼다.', '겨울에 그는 도성의 큰 서당으로 갔다. 자리에 먹 한 개가 남아 있었다. 반쯤 닳은 것이었다. 솔 냄새가 났다.', { fx: ['next:kid_again:20', 'bond+5', 'grow:학식:0.02'] }]),
  ] },
] };
// 밀린 월사금: 서당과 무관
A.hs_fee = { max: 2, gap: 1, ctx: base, happen: [
{ id: 'rice', title: '밀린 강미', main: 't', w: W('hs_fee'), prep: hun,
  open: ['다들 돌아가고 나만 남았다. 왜 남았는지는 나도 알고 다른 아이들도 알았다. 석 달 치 쌀이 밀렸다. 뒤에서 신을 신던 아이가 일부러 천천히 신었다.', ['t', '', '네 아비께 전해라. 봄까지는 기다리마.'], '훈장이 말을 끊고 화로를 뒤적였다. 불씨가 거의 없었다. 소맷부리가 해져서 실이 늘어져 있었다. 부엌 쪽에서는 저녁 짓는 냄새가 나지 않았다. 밀린 집이 우리만은 아닌 모양이었다.'],
  opts: () => [
    ck('wood', '"나무는 제가 해 올게요. 봄까지 매일요."', '체력40', ['겨울 산은 미끄러웠다. 매일은 못 하고 이틀에 한 번은 했다. 훈장은 화로 옆자리를 내 자리로 정해 주었다. 제일 따뜻하고 제일 앞자리였다.', '봄에 아버지가 쌀을 지고 왔다. 훈장이 반을 덜어 도로 지웠다.', ['t', '', '나무값이오.'], '"\u2060나무가 무슨 쌀 한 섬이나 합니까. 셈이 안 맞습니다."', ['t', '', '셈은 내가 가르치는 거요. 댁이 나보다 셈을 잘하면 여기 앉으시고.'], { fx: ['bond+12', 'grow:체력'] }], ['열흘 만에 지게를 진 채 언덕에서 굴렀다. 발목이 부어 서당에도 못 갔다. 훈장이 집으로 왔다. 책을 들고 왔다. 마루 끝에 앉아 읽어 주고 갔다. 쌀 이야기는 식구들 앞에서 꺼내지 않았다.', { fx: ['hurt:경상', 'bond+10', 'grow:학식'] }]),
    go('quit', '"내일부터 안 오겠습니다." 하고 책을 돌려드린다', ['훈장은 책을 받지 않았다. 두 손으로 다시 밀었다.', ['t', '', '이건 네가 베껴 쓴 책이다. 서당 것이 아니다.'], '집으로 가는 길에 눈이 왔다. 책을 품에 넣고 옷깃을 여몄다. 그해 겨울은 가마니를 짜면서 외웠다. 묻고 싶은 것이 있으면 담 밑에 가서 기다렸다. 훈장이 물 길러 나오는 때를 알았다.', { fx: ['grow:의지', 'skill+10', 'bond+5'] }]),
    go('father', '집에 가서 아버지에게 그대로 전한다', ['아버지는 듣고 나가더니 밤늦게 들어왔다. 겨울옷을 입고 나갔는데 홑옷으로 들어왔다. 이튿날 쌀 한 말이 마루에 있었다. "\u2060갖다 드려라. 뭘 봐. 하나도 안 춥다."', '훈장은 쌀을 받고 내 뒤에 대고 물었다.', ['t', '', '아버지 감기 드셨느냐?'], '고개를 끄덕였다.', ['t', '', '미련한 양반. 봄까지 기다린다고 했거늘. 봄이 뭔지 모르는가.'], '다음 날 아버지의 겨울옷이 전당포에서 돌아와 있었다. 누가 찾아왔는지 전당포 주인은 말하지 않았다. 소맷부리 해진 사람이라고만 했다.', { fx: ['grow:성품', 'bond+8', 'wealth-0.3'] }]),
  ] },
{ id: 'dojo', title: '수업료 대신', main: 't', w: W('hd_fee'), prep: c => { old(c, 't', role(/무관 사범/), '무관 사범', { named: false, call: '사범', sex: 'm', age: 36, d: [1, 2] }); },
  open: ['수련이 끝나고 사범이 나를 불렀다. 야단칠 때는 큰 소리로 부르는데 오늘은 작게 불렀다.', ['t', '', '관주께서 장부를 보셨다. 다음 달부터는 마당에 들이지 말라신다.'], '두 달 치였다. 가뭄에 쌀이 금값이 되었다. 사범은 내 어깨를 보고, 발을 보고, 처음 왔을 때보다 낮아진 무릎을 보았다. 무언가 말하려다가 헛기침을 했다.'],
  opts: () => [
    ck('sweep', '"마당 밖에서 하면 안 돼요?"', '성품40', ['사범이 눈을 끔벅였다.', ['t', '', '가만있자. 마당에 들이지 말랬지 가르치지 말란 말씀은… 없었지? 없었다. 너도 들었지? 못 들었어? 아무튼 없었다.'], '새벽마다 무관 뒤 우물가에서 배웠다. 물을 길어 놓으면 사범이 나와서 한 수를 보고 갔다. 관주는 우물물이 늘 가득한 까닭을 묻지 않았다. 한 번은 창문이 벌컥 열렸다. "\u2060허리가 높다! …나무한테 한 말이다!"', { fx: ['bond+12', 'grow:체력', 'grow:정교:0.02'] }], [['t', '', '안 된다. 규칙이다. 규칙은 나도 싫다.'], '돌아서는데 사범이 등에 대고 말했다.', ['t', '', '마보는 뒷간에서도 선다! 나는 뒷간에서 배웠다!'], '밭둑에서 섰다. 향이 없어서 해 그림자로 재었다. 가을에 쌀 한 말을 들고 다시 갔을 때 사범이 내 허벅지를 눌러 보고 아무 말 없이 줄 맨 앞에 세웠다.', { fx: ['grow:지속', 'grow:의지'] }]),
    go('bow', '도복을 개어 놓고 절을 한다', ['도복은 어머니가 이불 홑청으로 지은 것이었다. 돌려줄 것이 아니었는데 그렇게 해야 하는 줄 알았다. 사범이 도로 안겨 주었다.', ['t', '', '이건 네 것이다. 입고 싶은 날 입어라. 어디서든.'], '여름이 끝날 때까지 논에서 일했다. 도복은 작아졌다. 버리지는 않았다.', { fx: ['title-:무관 아이', 'grow:의지', 'bond+5'] }]),
  ] },
] };
A.hs_exam = { max: 1, ctx: base, happen: [
{ id: 'hall', title: '고을 동시', main: 't', w: () => 1, prep: c => { hun(c); },
  open: [['t', '', '올해는 너를 내보낼 생각이다. 종이값은 내가 대마.'], '붙으면 이름이 관아 장부에 오른다. 훈장은 지난해 붙은 아이들의 답안을 벽에서 떼어 내 앞에 놓았다. 하나같이 효를 이야기하고 있었다. 시험관이 좋아하는 것이라고 했다. 글마다 부모가 병들고 자식이 손가락을 베었다.', '훈장이 물끄러미 나를 보았다. 떨어지면 서당 아이들이 줄어든다는 말은 하지 않았다. 지난해에 한 명도 못 붙었다는 말만 했다.'],
  opts: () => [
    ck('own', '손가락을 벤 적은 없으니 우리 집 이야기를 쓴다', '학식50', ['어머니가 내 그릇에 밥을 덜고 배부르다고 하는 이야기를 썼다. 나도 배부르다고 하고 도로 덜었다고 썼다. 밥은 식고 둘 다 배가 고팠다고 썼다.', '방이 붙는 날 훈장이 먼저 가 있었다. 멀리서 등만 보고도 알았다. 어깨가 들썩이고 있었다. 셋째 줄에 내 이름이 있었다.', { fx: ['fame+15', 'grow:학식:0.03', 'title:어린 수재', 'bond+10'] }], ['다 쓰지 못했다. 마지막 줄을 쓰는데 종이를 걷어 갔다. 밖으로 나오니 훈장이 떡을 들고 서 있었다.', '무엇을 썼느냐고 해서 말했다. 훈장은 떡을 든 채로 한참 들었다.', ['t', '', '떨어지겠구나. 떨어지겠어. 아이고, 종이값. …그런데 한 번만 더 말해 봐라, 밥이 식었다는 데부터.'], '떨어졌다. 훈장은 내 답안을 외워서 벽에 새로 써 붙였다.', { fx: ['grow:학식:0.02', 'bond+12'] }]),
    ck('copy', '지난해 답안의 틀에 맞춰 밤마다 써 본다', '학식45', ['눈을 감고도 부모가 병들고 자식이 손가락을 벨 수 있게 되었다. 시험장에서 붓이 저절로 움직였다. 붙었다. 이름이 장부에 올랐다.', '잔치를 했다.', ['t', '', '잘 썼다. 흠잡을 데가 없다. 흠잡을 데가 없어서…'], '훈장은 술잔을 비우고 다른 이야기를 했다. 벽에는 붙이지 않았다.', { fx: ['fame+15', 'grow:학식:0.03', 'title:어린 수재'] }], ['글제가 효가 아니었다. 물을 다스리는 일에 대해 쓰라고 했다. 시험관이 바뀐 것이다. 외운 답안들이 머릿속에서 한꺼번에 흩어졌다.', '백지를 내고 나왔다.', ['t', '', '내가 잘못 가르쳤다. 시험관을 가르치고 너를 안 가르쳤어. 미안하다. 밥 먹으러 가자. 울지 마라, 나도 참고 있다.'], '어른이 아이에게 하는 사과는 처음 들었다.', { fx: ['grow:학식:0.02', 'bond+6'] }]),
    go('no', '"저는 올해 논을 봐야 합니다."', ['훈장은 답안들을 천천히 추려 모았다.', ['t', '', '...내년에는?'], '내년에도 논은 있을 것이다. 대답하지 못했다. 종이값으로 받아 두었다던 돈으로 훈장이 책을 한 권 사 주었다. 농사짓는 법이 적힌 책이었다.', ['t', '', '이것도 글이다. 이걸 쓴 양반도 과거에 네 번 떨어졌어.'], { fx: ['skill+10', 'grow:학식', 'bond+5'] }]),
  ] },
] };
A.hsc_father = { max: 1, ctx: base, happen: [
{ id: 'paper', title: '아버지의 글방', main: 'f', w: c => c.dad ? 1 : 0, prep: c => { kinAt(c, 'f', '아버지'); },
  open: ['아버지는 과거에 세 번 떨어졌다. 떨어진 글은 버리지 않고 궤짝에 넣어 두었다. 오늘 밤 그 궤짝을 열었다.', '아버지가 낡은 종이를 등잔 옆에 폈다. "이 글이 왜 떨어졌는지 알겠느냐?" 종이 귀퉁이에 붉은 점이 하나 찍혀 있었다. 나는 읽었다. 모르는 글자를 건너뛰고도 읽혔다. 관리들이 백성의 곡식을 어떻게 세는지 적은 글이었다. 아버지는 내 얼굴을 보지 않고 등잔 심지만 돋웠다.'],
  opts: () => [
    ck('say', '"잘 써서 떨어진 것 같아요."', '이해45', ['심지를 돋우던 손이 멎었다. "\u2060하! 하하. 야, 네가 시험관을 해라. 이 점 보이지? 여기까지 읽고 덮었다는 표시다. 세 번 다 여기야. 셋 다 똑같은 데서 덮어. 이쯤이면 나도 여기가 제일 좋다."', '그 점은 둘째 줄 끝에 있었다. 아버지는 궤짝에서 두 장을 더 꺼냈다. 점이 있는 자리가 해마다 달랐다. 세 번째 것은 점이 거의 끝에 있었다. 우리는 그 글을 끝까지 같이 읽었다. 시험관이 못 읽은 데까지.', { fx: ['grow:학식:0.03', 'grow:이해', 'bond+10'] }], ['틀린 글자를 하나 짚었다. 그것 때문인 줄 알았다. 아버지가 고개를 끄덕였다. 그래, 그것도 있구나.', '그날 밤 자다 깨어 보니 아버지가 아직 등잔 앞에 있었다. 그 글자를 고쳐 쓰고 있었다. 이제 와서 고쳐도 소용없는 글자를.', { fx: ['grow:학식:0.02', 'bond+4'] }]),
    go('ask', '"아버지는 또 보고 싶어요?"', ['아버지는 이웃집 축문을 쓰던 종이를 끌어당겼다. "\u2060이게 한 장에 쌀 한 줌이다. 열 장이면 이틀을 먹고. 과거는 한 번 보면 두 달 치 쌀이야. 그러니까… 그래도 보고 싶지. 네 어머니한테는 말하지 마라."', '나는 먹을 갈았다. 아버지가 쓰고 나는 불어서 말렸다. 스무 장째에 아버지가 말했다. 보고 싶지, 하고. 그러고는 스물한 장째를 썼다.', { fx: ['bond+15', 'grow:성품', 'grow:학식:0.01'] }]),
    go('copy', '그 글을 새 종이에 베껴 쓴다', ['모르는 글자는 그림처럼 옮겼다. 붉은 점은 옮기지 않았다. "\u2060점은 왜 뺐냐?"', ['me', '', '이건 글이 아니잖아요.'], '아버지는 원래 종이를 등잔불에 가져갔다가, 도로 거두었다. 두 장을 포개어 궤짝에 넣었다. 내 것을 위에 놓았다.', { fx: ['bond+12', 'grow:학식:0.02', 'grow:정교:0.02'] }]),
  ] },
] };

// ═════════ 무관 ═════════
const sabum = c => old(c, 't', role(/무관 사범/), '무관 사범', { named: false, call: '사범', sex: 'm', age: 36, d: [1, 2] });
const DOJO = ['rel:스승', 'mark:dojoMember', 'art:삼류', 'next:hd_mabu:1'];
A.hd_enter = { max: 1, ctx: base, happen: [
{ id: 'shoes', title: '무관 문턱', main: 't', w: () => 1, prep: sabum,
  open: ['한 달에 쌀 닷 되면 비싸다. 아버지는 몸이 튼튼해지면 약값이 덜 드니 그게 그거라고 했다. 그래서 왔다.', '마당에 아이들이 두 줄로 앉은 듯이 서 있었다. 땀이 턱에서 뚝뚝 떨어졌다. 사범이 내 손목을 이리저리 꺾어 보고 등을 눌러 보았다.', ['t', '', '뼈는 무르고 겁은 많고. 석 달이면 반은 나간다. 왜 왔느냐?']],
  opts: () => [
    go('dad', '"아버지가 데려와서요."', ['뒤에서 아버지가 헛기침을 했다. 사범이 배를 잡고 웃었다.', ['t', '', '됐다, 너는 오래 간다! 천하제일이 되겠다는 놈들이 제일 먼저 나가. 어제도 하나 나갔다. 엄마가 데리러 와서.'], '그날은 서지도 않고 신발 정리를 했다. 흐트러진 짚신 열여덟 켤레를 짝을 맞춰 놓았다. 사범이 지나가다 발끝으로 하나를 흩뜨렸다. 다시 놓았다. 또 흩뜨렸다. 세 번째에 사범이 이름을 물었다.', { fx: DOJO.concat('grow:성품') }], { on: 't' }),
    ck('stand', '대답 대신 줄 끝에 가서 똑같이 선다', '체력40', ['열을 셀 때 허벅지가 타는 것 같았다. 서른에는 아무 생각이 없었다. 옆의 아이가 곁눈질로 나를 보고 조금 더 낮게 앉았다. 나도 더 낮췄다.', '사범이 와서 어깨를 툭 밀었다. 안 넘어졌다. 두 번째는 넘어졌다. 닷 되를 받아 가면서 사범이 아버지에게 자루를 반쯤 도로 내밀었다.', ['t', '', '석 달 치는 됐소. 달마다 내시오. 떼먹을 놈은 두 번째에 울거든.'], { fx: DOJO.concat('grow:체력') }], ['스물도 못 세고 주저앉았다. 아이들은 웃지 않았다. 다들 처음에 그랬던 모양이다. 옆의 아이가 숨을 참지 말라고 입 모양으로 말해 주었다.', '일어나 다시 섰다. 사범이 향을 하나 꽂아 놓고 갔다. 향이 반쯤 탔을 때까지 넘어지고 서기를 했다.', ['t', '', '내일도 와. 다리 후들거려서 집에 못 가겠지? 기어가면 된다. 다들 기어갔다.'], { fx: DOJO.concat('grow:의지') }], { on: 't' }),
    go('beat', '"맞기 싫어서요."', [['t', '', '누가 때리느냐.'], '대답하지 않았다. 사범은 더 묻지 않고 내 주먹을 펴서 엄지를 바깥으로 빼 주었다.', ['t', '', '안에 넣고 치면 네 손가락이 부러진다. 맞은 놈은 멀쩡하고. 억울하지?'], '돌아가는 길에 아버지가 누가 때리느냐고 다시 물었다. 이제 됐다고 했다. 걸으면서 엄지를 바깥으로 빼 보았다.', { fx: DOJO.concat('grow:의지') }], { on: 't' }),
  ] },
] };
A.hd_mabu = { max: 1, ctx: base, happen: [
{ id: 'incense', title: '마보 석 달', main: 't', w: () => 1, prep: c => { sabum(c); who(c, 'k', '함께 든 아이', { age: c.P.age, realm: 0, org: null }); },
  open: ['같이 들어온 넷 가운데 둘이 나갔다. 석 달 동안 배운 것이 앉은 듯이 서는 것뿐이니 나갈 만도 했다. 남은 것은 {k|과와} 나였다.', ['t', '', '향이 다 탈 때까지. 무릎이 내려가면 처음부터다.'], '{k}의 얼굴이 시뻘갰다. 숨을 참고 있었다. 숨을 참으면 다리가 먼저 떨린다는 것을 나는 지난달에 알았다. 사범은 그것을 가르쳐 주지 않는다. 향은 아직 반이나 남았는데 {k}의 무릎이 떨리기 시작했다.'],
  opts: () => [
    ck('breath', '들리도록 크게 숨을 내쉰다', '지속40', ['후우, 하고 길게 내쉬었다. {k|이가} 곁눈으로 보았다. 한 번 더 했다. {k|이가} 따라 했다. 둘이 황소처럼 푸푸거렸다. 향 연기가 우리 숨에 흔들렸다.', '향이 다 타고 사범이 재를 털었다.', ['t', '', '가르쳐 준 적 없다. 둘 중 누구냐.'], '아무도 대답하지 않았다. 사범이 처음으로 주먹 쥐는 법을 보여 주었다. 둘에게 똑같이 보여 주었다.', { fx: ['grow:의지', 'grow:체력', 'rel:벗', 'next:hd_senior:1'] }], ['숨을 내쉬다가 내 무릎이 먼저 꺾였다. 향이 새로 꽂혔다. 나 때문에 {k}도 처음부터였다.', '{k|은는} 원망하는 눈으로 보지 않았다. 웃었다. 웃느라 숨을 쉬었다. 그러고는 끝까지 섰다. 나는 세 번째 향에서야 끝까지 섰다.', { fx: ['grow:체력', 'grow:의지:0.02', 'rel:벗', 'next:hd_senior:1'] }], { on: 'k' }),
    go('why', '"주먹은 언제 가르쳐 주세요?"', ['사범이 내 앞에 와서 배를 내밀었다.', ['t', '', '쳐 봐. 세게. 밥 먹은 지 얼마 안 됐으니까 너무 세게는 말고.'], '있는 힘껏 쳤다. 내가 뒤로 밀려나 엉덩방아를 찧었다. 사범은 그대로였다.', ['t', '', '네 주먹에 네가 날아가지 않느냐. 그래서 아직이다.'], '엉덩이를 털고 일어나 다시 섰다. 향은 새것으로 꽂혔다. {k|이가} 소리 없이 웃느라 떨고 있었다.', { fx: ['grow:이해', 'grow:체력:0.02', 'next:hd_senior:1'] }]),
    go('quit', '무릎을 펴고 마당을 나간다', ['아무도 부르지 않았다. 문을 나와서 돌아보니 {k} 혼자 서 있었다. 줄이 하나뿐인 마당은 넓어 보였다.', '그 가을 들일을 돕다가 짐을 지고 논둑을 건너는데 발이 미끄러지지 않았다. "\u2060어라, 안 자빠지네? 석 달 돈 버린 줄 알았더니 다리는 받아 왔구나." 아버지가 지게를 하나 더 얹었다.', { cls: 'ng', fx: ['skill+10', 'grow:체력'] }]),
  ] },
] };
A.hd_tourney = { max: 1, ctx: base, happen: [
{ id: 'dano', title: '읍내 단오 겨루기', main: 'r', w: () => 1, prep: c => { sabum(c); who(c, 'r', '옆 무관 아이', { sex: c.P.sex, age: c.P.age, d: [0, 0] }); },
  open: ['이긴 무관에 고을 아이들이 몰린다. 진 무관은 이듬해 문을 닫기도 한다. 우리 무관은 벌써 두 해를 졌다. 사범은 아침부터 물만 마셨다.', ['t', '', '옆 무관 녀석들은 발이 빠르다. 쫓아가지 말고 기다려라.'], '맞은편의 {r|이가} 제자리에서 통통 뛰었다. 들어올 때는 왼발, 빠질 때는 오른발. 빠지는 순간 몸이 잠깐 떴다. 북이 울렸다.'],
  opts: () => [
    ck('wait', '그 자리에 서서 기다린다', '반응45', ['맞았다. 또 맞았다. 구경꾼이 야유를 했다. 세 번째에 왼발이 들어오고, 오른발이 빠지고, 몸이 떴다. 석 달 동안 땅에 박아 둔 다리로 한 걸음만 나갔다. {r|이가} 날아가 모래에 앉았다.', '사범은 소리를 지르지 않았다. 물그릇을 떨어뜨렸을 뿐이다. 그 여름 우리 무관에 아이가 열셋 들어왔다. 마보를 시켰더니 다섯이 남았다.', { fx: ['fame+16', 'grow:반응', 'bond+10'], next: { title: '한 판 더', main: 'r', on: 'r', open: ['모래를 뱉으며 {r|이가} 쫓아왔다. 신도 한 짝뿐이었다.', ['r', '', '한 판 더 해! 아까는 모래가 미끄러웠단 말이야! 너 두 번은 못 이겨!'], ['t', '사범이 내 뒷덜미를 잡았다.', '하지 마라. 이겼을 때 집에 가는 것도 무공이다.']], opts: () => [
      go('again', '"좋아, 저기 모래 없는 데서."', ['이번에는 졌다. 그다음에는 이겼고, 그다음은 둘 다 넘어졌다. 사범은 떡을 먹으며 구경했다. 해가 지고 나서야 {r|이가} 제 신발 한 짝을 찾으러 갔다.', ['r', '', '비긴 거다! 내가 봐준 거고!'], { fx: ['fame+2', 'rel:맞수', 'bond+8', 'grow:반응:0.02'] }]),
      go('home', '신발 한 짝을 주워 던져 주고 간다', [['r', '', '야! 내년에 도망가기만 해 봐! 내년에도 나와! 꼭 나와!'], '욕인데 부탁처럼 들렸다. 이듬해 봄에 그 무관이 문을 닫았다. {r|은는} 우리 마당 끝줄에 와서 섰다. 나를 보고 고개를 홱 돌렸다.', { fx: ['fame+4', 'rel:맞수', 'bond+5'] }]),
    ] } }], ['기다리다가 졌다. 때를 두 번 보고 두 번 다 늦었다. 사범이 부은 눈에 삶은 달걀을 굴려 주며 말했다.', ['t', '', '세 번째는 맞았을 거다. 봤다.'], '세 번째가 없는 것이 겨루기였다. 그래도 그 말 때문에 나는 그만두지 않았다.', { fx: ['grow:반응', 'grow:의지'] }], { on: 't' }),
    ck('rush', '북소리와 함께 먼저 들이친다', '근력50', ['{r}의 발이 뜨기도 전에 어깨로 밀었다. 둘이 엉켜 줄 밖까지 굴러갔다. 내가 위에 있었다. 북이 울리고 사범이 내 이름을 잘못 불렀다. 너무 크게 부르느라 틀린 것이다.', ['t', '', '기다리랬지! 기다리라는 말을 엉덩이로 들었냐! …이겼으니까 봐준다. 졌으면 걸어서 갔어.'], '어차피 걸어갈 길이었다. {r|이가} 다가와 내 발을 밟고 갔다.', ['r', '', '내년엔 안 져. 내년엔 네 발부터 묶을 거야.'], { fx: ['fame+20', 'grow:근력'] }], ['쫓아가면 없고 쫓아가면 없었다. 숨이 턱에 찼을 때 옆구리에 발이 꽂혔다. 모래 맛이 났다.', '사범은 아무 말도 하지 않았다. 기다리라고 했으니까. 돌아오는 길에 셋이 말없이 걸었다. 앞서 걷던 사범이 떡을 사 와서 나눠 주었다.', { fx: ['hurt:경상', 'grow:순발:0.02'] }], { on: 'r' }),
  ] },
] };

// ═════════ 가업을 거드는 아이 ═════════
A.hf_ox = { max: 1, ctx: base, happen: [
{ id: 'knot', title: '소 꼴 먹이기', main: 'k', w: () => 1, prep: c => { who(c, 'o', '콩밭 주인', { named: false, sex: 'm', age: 51, realm: 0, org: null }); who(c, 'k', '건넛집 아이', { age: c.P.age, realm: 0, org: null }); },
  open: ['눈을 떴을 때 소가 없었다. 우리 집에서 제일 비싼 것이 없어졌다. 벌떡 일어나 보니 냇가 건너 콩밭에 누런 등이 보였다. 우적우적 먹고 있었다.', ['o', '', '어느 집 소냐! 어느 집 소야!'], '고삐를 매 둔 버드나무로 뛰어갔다. 고삐는 끊어지지 않았다. 풀려 있었다. 내가 맨 매듭은 저절로 안 풀린다. 아버지가 가르쳐 준 것이다. 진흙에 내 것보다 조금 작은 발자국이 있었다. 논둑 너머로 {k}의 머리가 쑥 내려갔다.'],
  opts: () => [
    go('sorry', '밭으로 뛰어들어 소부터 끌어내고 허리를 굽힌다', ['소는 안 나오려고 버텼다. 고삐를 어깨에 감고 끌었다. 주인은 짓밟힌 두 고랑을 가리켰다.', ['o', '', '여기! 여기도! 이게 다 내 겨울 두부다! 가을에 콩 두 말 갖고 와. 한 말이라고? 저놈 배를 봐라, 저게 한 말이냐!'], '졸았다고만 말했다. 고삐를 누가 풀었다는 말은 하지 않았다. 증거가 발자국뿐이었다.', '이튿날부터 그 밭 김을 맸다. 사흘째에 옆 고랑에 {k|이가} 호미를 들고 서 있었다. 서로 보지 않고 맸다. 지난달 자기 소가 우리 논에 들었을 때 우리 아버지가 욕을 했다고, {k|이가} 콩잎에 대고 말했다.', { fx: ['grow:성품', 'skill+5', 'rel:아는 사람', 'align+2'] }], { on: 'k' }),
    ck('show', '주인을 버드나무로 데려가 매듭과 발자국을 보인다', '수읽기45', ['주인은 농부라 매듭을 볼 줄 알았다. 발자국을 따라 건넛집까지 갔다. {k|이가} 짚더미에서 끌려 나왔다. 콩값은 두 집이 나눠 물기로 했다.', '{k|은는} 그날 밤 제 아버지에게 맞았다. 담을 넘어 들렸다. 콩값을 덜 문 것이 하나도 안 좋았다. 이튿날 {k|이가} 절뚝거리며 소를 몰고 나왔다. 멀찍이 떨어진 나무에 맸다. 나는 내 나무 옆을 가리켰다. 한참 만에 왔다.', { fx: ['grow:수읽기', 'grow:성품:0.02', 'rel:아는 사람', 'wealth-0.1'] }], ['돌아와 보니 소가 진흙을 다 짓이겨 놓았다.', ['o', '', '매듭은 무슨 매듭! 소가 풀었나 보지! 요즘 소는 손도 있나 보지!'], '콩값에 핑곗값까지 붙었다.', '집에서 매듭을 다시 매어 보이고 나서야 아버지가 믿어 주었다. 아버지는 건넛집 쪽을 보고 작년 가을부터 일이 많았다고만 했다.', { fx: ['wealth-0.3', 'grow:수읽기:0.02'] }], { on: 'k' }),
    ck('flee', '소를 몰고 버드나무 숲으로 내뺀다', '순발45', ['숲속에서 숨을 죽였다. 소가 트림을 했다. 콩 냄새가 났다. 주인은 못 찾고 돌아갔다.', '저녁에 주인이 집집마다 외양간을 돌았다. 소 입가에 콩잎이 붙어 있을까 봐 나는 소 얼굴을 다섯 번 씻겼다. 아버지가 그것을 보고 있었다. 콩 두 말을 지고 먼저 나간 것은 아버지였다.', { cls: 'ng', fx: ['align-2', 'wealth-0.2', 'grow:성품:0.02'] }], ['소는 뛰지 않는 짐승이었다. 열 걸음도 못 가서 붙잡혔다. 달아나려 한 것까지 아버지 귀에 들어갔다.', { cls: 'ng', fx: ['align-2', 'wealth-0.3'] }]),
  ] },
] };
A.hf_rent = { max: 1, ctx: base, happen: [
{ id: 'box', title: '마름의 되', main: 'm', w: () => 1, prep: c => { who(c, 'm', '지주 댁 마름', { named: false, call: '마름', sex: 'm', age: 46, realm: 0, org: null }); },
  open: ['마름이 볏섬을 발로 툭툭 찼다. 올해는 반씩 나누기로 했는데, 마름이 담는 쪽 무더기만 자꾸 낮아졌다.', ['m', '', '말리는 중에 줄었겠지. 모자란 건 내년에 얹어.'], '아버지는 고개를 숙이고 볏섬 끈만 만졌다. 마름의 되가 이상했다. 새 나무였다. 작년에는 손때가 묻어 까만 것이었다. 그 작년 되는 우리 광에 있다. 금이 갔다고 마름이 버리고 간 것을 내가 주워다 구슬을 담아 두었다.'],
  opts: () => [
    ck('fetch', '광에서 구슬을 쏟고 작년 되를 들고 나온다', '지략45', ['마당에 두 되를 나란히 놓았다. 아무 말도 안 했다. 볍씨를 작년 되에 가득 담아 새 되에 부었다. 새 되는 차지 않았다. 손가락 두 마디가 비었다.', '마당에 모인 사람들이 다 보았다. 이웃 소작인들이었다.', ['m', '', '어… 목수가 잘못 짰나 보네. 허허, 그 목수, 그럴 줄 알았어. 내가 그 목수 얼굴이 처음부터 마음에 안 들더라니.'], '그 목수는 뒷줄에 서 있었다. 저도 소작인이었다. 아버지가 고개를 들었다. 올해 처음 드는 것 같았다. 그날 마을의 볏섬은 모두 작년 되로 쟀다.', { fx: ['align+2', 'wealth+0.5', 'grow:지략', 'fame+3'] }], ['두 되를 나란히 놓기 전에 마름이 작년 것을 밟았다. 금 간 데가 쩍 벌어졌다.', ['m', '', '애가 장난이 심하군. 내년에도 이 논 부칠 생각 있나?'], '아버지가 내 어깨를 잡아 뒤로 물렸다. 손아귀가 아팠다. 밤에 아버지는 부서진 되를 아교로 붙이고 있었다.', { fx: ['align+1', 'grow:의지'] }]),
    go('father', '아버지 옆에 서서 볏섬 끈을 같이 잡는다', ['아버지가 나를 내려다보았다. 말하지 말라는 눈이었다. 알고 있다는 눈이기도 했다.', '마름이 가고 나서 아버지가 끈을 당기며 말했다. "\u2060작년에 저 되 이상하다고 말한 집이 있었다. 올해는 논이 없어. 이사 갔다. 갔다기보다는… 거기 꽉 잡아라." 끈을 묶는 법을 가르쳐 주었다. 다시는 풀리지 않게 묶는 법이었다.', { fx: ['grow:수읽기', 'grow:체력:0.02', 'grow:의지'] }]),
  ] },
] };
A.hm_peddle = { max: 1, ctx: base, happen: [
{ id: 'pass', title: '봇짐 따라 장돌기', main: 'g', w: () => 1, prep: c => { who(c, 'g', '고개 너머 할머니', { named: false, call: '할머니', sex: 'f', age: 73, realm: 0, org: null }); },
  open: ['고개 셋을 넘어야 다음 장이다. 둘째 고개에서 아버지가 짐을 내려놓고 숨을 골랐다. 작년보다 오래 골랐다. 내 짐은 아버지 짐의 반의반이었다.', '외딴집에서 할머니가 나와 바늘을 하나 달라고 했다. 하나만. 그런데 바늘을 받고도 돌아서지 않았다. 빗을 만져 보고, 실을 만져 보고, 오늘 날이 좋다고 했다. 해가 기울고 있었다. 장에 늦으면 자리를 빼앗긴다. 아버지가 나를 보았다.'],
  opts: () => [
    go('stay', '봇짐을 다 풀어 마루에 늘어놓는다', ['할머니는 하나하나 들어 보며 옛날에 쓰던 것과 견주었다. 아들 이야기, 며느리 이야기, 죽은 소 이야기를 했다. 아버지는 마루에 누워 자고 있었다. 자는 것이 아니라 허리를 펴고 있었다.', '바늘 하나 값만 받았다. 장에는 늦었다. 구석 자리에서 반도 못 팔았다. 그런데 돌아오는 길에 그 집 앞에 사람이 여섯 서 있었다. 할머니가 온 골짜기에 알린 것이다. 봇짐이 비었다.', { fx: ['skill+15', 'wealth+0.3', 'grow:성품', 'align+1'] }]),
    ck('sell', '빗 하나를 할머니의 흰머리에 꽂아 보인다', '풍모40', ['할머니가 물동이에 얼굴을 비춰 보았다.', ['g', '', '몇 살로 보이니?'], ['me', '', '스무 살이요.'], ['g', '', '요 거짓말쟁이! 하나 더 줘 봐. 스무 살이래, 영감이 들었으면 자빠졌지. 실도 줘. 빨간 걸로!'], '고개를 내려오며 아버지가 혀를 찼다. "\u2060장사는 다리로 하는 거고 입은 그다음이랬더니, 너는 입이 먼저구나."', ['me', '', '그거 칭찬이에요?'], '"\u2060아직 모르겠다."', { fx: ['skill+15', 'wealth+0.3', 'fame+2', 'grow:풍모'] }], ['할머니가 빗을 뽑아 도로 놓았다.', ['g', '', '에이, 이걸 꽂고 누구한테 보여. 닭한테 보여? 우리 집 닭은 눈도 나빠.'], '웃으라고 한 말인데 나는 웃지 못했다.', '아버지가 빗을 할머니 손에 다시 쥐여 주고 짐을 졌다. 값은 받지 않았다. "\u2060하나쯤은 괜찮다. 괜찮아. 저녁은 어제 많이 먹었잖냐." 어제도 많이는 안 먹었다.', { fx: ['skill+8', 'grow:성품'] }]),
    go('go', '"장 늦겠어요." 하고 짐을 챙긴다', ['할머니는 얼른 가 보라고 손을 저었다. 우리는 서둘러 내려갔다. 좋은 자리를 잡았고 다 팔았다.', '돌아오는 길에 그 집은 닫혀 있었다. 다음 장날에도 닫혀 있었다. 아버지는 지나갈 때마다 걸음을 늦췄다.', { fx: ['skill+12', 'wealth+0.4'] }]),
  ] },
] };
A.hh_trap = { max: 1, ctx: base, happen: [
{ id: 'fawn', title: '눈 위의 덫', w: () => 1, prep: c => {},
  open: ['아버지는 눈 위의 발자국을 책처럼 읽었다. 이건 여우, 이건 노루. 마지막 것 앞에서 내 뒷덜미를 잡아당겼다. "멀리 돌아가라. 범이다."', '세 번째 덫에서 울음소리가 났다. 새끼 노루였다. 목이 아니라 다리에 줄이 걸려 있었다. 아버지는 우리 덫이 아니라고 했다. 우리는 새끼 키보다 높게 놓는다. 이 줄은 낮고 매듭도 달랐다. 건너 숲에서 어미가 한 발을 든 채 서 있었다.', '아버지가 칼을 꺼내 자루 쪽을 내게 내밀었다. "어떻게 할래." 남의 덫에 걸린 것은 덫 주인의 것이다. 그게 산의 법이다. 집에는 쌀이 닷새 치 있었다.'],
  opts: () => [
    go('cut', '칼을 받아 줄을 끊는다', ['새끼는 넘어졌다가 일어났다가 다시 넘어졌다. 어미가 울었다. 둘이 숲으로 들어갈 때까지 아버지는 말이 없었다.', '아버지는 허리춤에서 토끼 한 마리를 풀어 그 덫에 걸어 두었다. 오늘 잡은 것 중 제일 큰 것이었다. "\u2060저 집도 애가 셋이다. 이제 됐지? 그런데 하필 제일 큰 놈을 걸었네. 아이고, 손이 왜 그걸 집었지." 아버지는 집에 올 때까지 그 토끼 이야기를 했다.', { fx: ['align+2', 'grow:성품', 'skill+8'] }]),
    ck('raise', '줄은 두고, 우리 덫을 새끼 키보다 한 뼘 더 높이는 법을 묻는다', '정교45', ['아버지가 칼을 거두고 남은 덫을 함께 고쳐 놓았다. 매듭 하나에 손이 다섯 번 갔다. 손이 얼어서 여섯 번 갔다. 다 놓고 돌아오는데 노루 울음은 그쳐 있었다. "\u2060돌아보지 마라. 돌아보면 내일 못 온다."', '이튿날 내가 놓은 덫에 장끼가 걸렸다. 첫 사냥감이었다. 아버지는 꽁지깃 하나를 뽑아 내 모자에 꽂아 주었다.', { fx: ['skill+18', 'grow:정교', 'wealth+0.2'] }], ['손이 곱아 줄을 세 번 놓쳤다. 아버지가 대신 묶었다. "\u2060불쌍해서 못 묶는 거냐, 손이 얼어서 못 묶는 거냐? 산에서는 그 둘을 헷갈리면 죽는다."', ['me', '', '둘 다요.'], '아버지가 제 겨드랑이에 내 손을 끼워 주었다.', { fx: ['skill+8', 'grow:의지:0.02'] }]),
    go('dad', '칼을 도로 아버지에게 준다', ['아버지는 칼을 받아 들고 새끼를 내려다보았다. 한참 있다가 외투를 벗어 새끼의 머리를 덮었다. 그러고 줄을 풀었다.', '어미와 새끼가 가고 나서 아버지는 눈을 한 움큼 집어 얼굴을 씻었다. 아버지도 하기 싫은 일이 있다는 것을 그날 알았다.', { fx: ['grow:수읽기', 'grow:성품:0.02', 'skill+5'] }]),
  ] },
] };
// 부모의 연장을 처음 쥐는 날: 불, 나무, 독, 못줄
A.hsm_temper = { max: 2, gap: 1, ctx: base, happen: [
{ id: 'iron', title: '담금질', main: 'f', w: W('hsm_temper'), prep: c => { kinAt(c, 'f', '아버지'); },
  open: ['쇠는 앵두 빛일 때 물에 넣는다. 늦으면 무르고 이르면 깨진다. 아버지가 벌건 낫을 집게로 들어 내 앞에 내밀었다. 오늘은 네가 보라고 했다.', '앵두는 여름에 먹어 보았다. 그런데 대낮의 볕 아래서는 쇠가 다 같은 빛으로 보였다. 아버지는 가만히 그늘 쪽으로 한 걸음 비켜서 있었다. 말은 해 주지 않았다.'],
  opts: () => [
    ck('shade', '낫을 그늘로 끌고 들어가 빛을 본다', '정교45', ['그늘에서는 쇠가 숨을 쉬는 것처럼 보였다. 해 질 녘 빛에서 감 빛으로, 그리고 앵두. 넣었다. 물이 비명을 질렀다. 김 속에서 낫이 맑은 소리로 울었다.', '아버지가 손톱으로 날을 튕겨 보고 다시 튕겨 보았다. 그 낫은 팔지 않았다. 지금도 우리 집 벼는 그것으로 벤다.', { fx: ['skill+20', 'grow:정교'] }], ['겁이 나서 일찍 넣었다. 쩡, 하고 갈라졌다. 조각이 튀어 팔뚝을 스쳤다. 아버지는 갈라진 데를 보여 주었다. "\u2060봐라, 속이 하얗지. 성질 급한 놈 속이 이렇다. 네 할아버지 속도 이랬을 거다."', { fx: ['skill+8', 'hurt:경상:왼팔'] }]),
    go('ask', '"지금이에요?" 하고 아버지 얼굴을 본다', ['아버지는 대답하지 않았다. 다만 눈썹이 한 번 움직였다. 그때 넣었다. 잘되었다.', '"\u2060내 얼굴에 앵두가 열렸냐? 쇠를 봐, 쇠를! 안 되겠다, 다음부턴 돌아서 있으마." 정말로 뒤돌아섰다. 다음 낫은 깨졌고 그다음 것도 깨졌고, 네 번째 것은 울었다.', { fx: ['skill+14', 'grow:이해:0.02', 'bond+3'] }]),
  ] },
{ id: 'wood', title: '대패 한 자루', w: W('hcr_plane'), prep: c => {},
  open: ['이웃집 누이가 시집갈 때 가져갈 장롱이었다. 아버지가 문짝 하나를 내 앞에 눕혔다. "결을 거스르면 나무가 운다."', '대팻밥이 얇게 말려 나왔다. 재미가 나서 죽 밀었다. 가운데쯤에서 소리가 달라졌다. 드르륵. 나무가 일어났다. 거기서 결이 방향을 바꾸고 있었다. 뜯긴 자리가 손톱만 했다. 아버지는 다른 문짝을 보느라 아직 모른다.'],
  opts: () => [
    ck('turn', '판을 돌려놓고 반대쪽에서 살살 밀어 온다', '정교45', ['뜯긴 자리까지 와서 멈추고, 한 겹을 더 걷었다. 그리고 또 한 겹. 자국이 없어졌다. 문짝은 처음보다 종이 한 장쯤 얇아졌다.', '아버지가 와서 손바닥으로 쓸었다. 가운데서 손이 멎었다. 아무 말 없이 다른 쪽 문짝도 종이 한 장만큼 더 밀었다. 양쪽이 같아졌다. 장롱은 고왔다.', { fx: ['skill+18', 'grow:정교'] }], ['밀수록 깊어졌다. 손톱만 하던 것이 손바닥만 해졌다. 아버지가 와서 보고 대패를 내려놓게 했다.', '그 자리에 아버지는 모란을 새겼다. 본래 없던 꽃이었다. 신부가 그 문짝을 제일 좋아했다고 들었다. 아버지는 모란 값을 받지 않았다.', { fx: ['skill+10', 'grow:정교:0.02'] }]),
    go('tell', '"아버지, 뜯겼어요."', ['아버지가 쪼그려 앉아 뜯긴 자리에 내 손가락을 대게 했다. 위로 쓸고 아래로 쓸었다. 매끄러운 쪽과 까끌한 쪽이 있었다. "\u2060나무마다 이런 데가 하나는 있어. 나도 어제 하나 뜯었다. 어디 뜯었냐고? 안 가르쳐 준다. 찾아봐." 저녁 내내 찾았는데 못 찾았다.', '그 자리에는 대팻밥을 아교에 개어 메웠다. 아버지와 나만 아는 자리다. 이웃 누이 혼례날 나는 그 문짝만 보고 있었다.', { fx: ['skill+14', 'grow:이해', 'grow:성품:0.02'] }]),
  ] },
{ id: 'root', title: '약재 썰기', w: W('hdr_herbs'), prep: c => {},
  open: ['부자를 써는 날은 온 집안이 조용하다. 아버지가 장갑을 끼워 주었다. "손을 입에 대지 마라. 눈도 비비지 마라. 한 푼 차이로 약이 되고 독이 된다."', '뿌리를 썰다가 칼이 덜 들어가는 것을 만났다. 다른 것보다 검고 눅눅했다. 덜 마른 것이다. 하나가 아니었다. 이 약은 오늘 저녁에 건넛마을 할아버지가 드실 것이라고 했다. 아버지는 환자를 보고 있었다. 물어보려면 환자 앞에서 불러야 한다.'],
  opts: () => [
    go('call', '칼을 놓고 방문을 두드린다', ['아버지가 나왔다. 환자 앞에서 부르지 말라고 한 적이 있어서 목이 움츠러들었다. 검은 뿌리를 내밀자 아버지 얼굴이 환자보다 하얘졌다. "\u2060몇 개냐. 몇 개 썰었어. 섞었냐? 저울에는? 말해, 빨리, 아니 천천히. 천천히 말해."', '아버지는 썰어 둔 것까지 모두 마당에 쏟고 처음부터 다시 했다. 약재상에게 가서 소리를 지르는 것도 처음 들었다. 밤늦게 돌아온 아버지가 내 장갑을 벗기고 손가락을 하나씩 씻겨 주었다.', { fx: ['skill+18', 'grow:학식', 'align+2'] }]),
    ck('pick', '눅눅한 것을 골라내고 마저 썬다', '학식45', ['열한 개를 골라냈다. 나중에 아버지가 와서 골라낸 무더기를 보고, 썰어 놓은 무더기를 뒤적였다. 하나를 더 집어냈다. 열두 개째였다.', '"\u2060열하나를 찾았어? 잘했다! 하나를 놓쳤어? 이놈아, 큰일 날 뻔했잖아! 잘했는데 큰일 날 뻔했어!"', ['me', '', '혼내시는 거예요, 칭찬하시는 거예요?'], '"\u2060둘 다다! 이리 와, 손부터 씻어!"', { fx: ['skill+16', 'grow:학식:0.03', 'grow:수읽기:0.02'] }], ['코끝이 간지러워 무심코 팔뚝으로 문질렀다. 혀가 얼얼해지더니 천장이 돌았다. 깨어났을 때 아버지가 감초물을 떠먹이고 있었다. 손이 떨려서 반은 흘렸다.', '건넛마을 약은 하루 늦게 갔다. 할아버지가 그깟 하루, 하고 사람 편에 곶감을 보내왔다.', { fx: ['skill+6', 'poison:하품', 'grow:학식:0.02'] }]),
  ] },
{ id: 'rice', title: '모내기 날', main: 'o', w: W('hf_rice'), prep: c => { who(c, 'o', '옆 논 노인', { named: false, sex: 'm', age: 70, realm: 0, org: null }); },
  open: ['"줄 넘어간다! 허리 펴지 말고 따라와라!" 아버지가 못줄을 잡고 외쳤다. 품앗이로 온 이웃들이 한 줄로 서서 모를 꽂았다. 나도 그 줄에 처음 섰다. 거머리가 종아리에 붙었지만 뗄 틈이 없었다.', '내 옆은 옆 논 노인이었다. 줄이 넘어갈 때마다 노인 자리에 빈 데가 남았다. 노인은 허리를 굽힌 채 숨을 몰아쉬었다. 품앗이는 한 사람 몫을 해야 품이 된다. 못 하면 자기 논 차례에 사람이 안 온다. 아직 아무도 노인의 자리를 못 보았다.'],
  opts: () => [
    ck('fill', '노인 자리까지 팔을 뻗어 꽂는다', '지속40', ['내 것 다섯, 노인 것 셋. 손이 안 보일 만큼 빨리 꽂았다. 줄이 넘어갈 때 빈 데는 없었다. 노인은 고개를 돌리지 않았다. 다만 다음 줄에서 제 모춤을 내 쪽에 가깝게 던져 놓았다.', '새참 때 노인이 제 몫의 떡을 내 손에 올려놓았다. 사흘 뒤 노인네 논에는 다들 갔다. 나도 갔다. 허리가 안 펴져서 며칠을 노인처럼 걸었다.', { fx: ['skill+15', 'grow:지속', 'align+2'] }], ['내 줄까지 비기 시작했다. 아버지가 못줄을 멈췄다. 빈 데를 보고, 노인을 보고, 나를 보았다.', '아버지가 못줄을 옆 사람에게 넘기고 우리 사이에 들어와 섰다. 아무 설명도 하지 않았다. 셋이서 두 사람 몫을 했다.', { fx: ['skill+10', 'grow:지속:0.02', 'grow:성품:0.02'] }]),
    go('snack', '"새참 나를 사람이 없어요. 할아버지가 저랑 가 주세요."', ['노인이 허리를 폈다. 뼈 소리가 났다. 둘이 광주리를 이고 논둑을 걸었다. 노인은 균형을 귀신같이 잡았다.', ['o', '', '내가 젊어서 줄을 탔다. 외줄. 고을 원님이 내 줄 보다가 갓을 떨어뜨렸어. 못 믿지? 우리 할망구도 안 믿어. 삼십 년을 살아도 안 믿더라고.'], '새참을 나르는 것도 품으로 친다고 아버지가 이웃들 앞에서 크게 말했다. 누가 뭐라고 하기 전에 말했다.', { fx: ['skill+8', 'align+2', 'grow:지략:0.02'] }]),
  ] },
] };

// ═════════ 어른 대신 셈을 하는 아이 ═════════
A.k_errand = { max: 2, gap: 1, ctx: base, happen: [
{ id: 'measure', title: '장날 심부름', main: 'm', w: W('k_errand'), prep: c => { who(c, 'm', '쌀가게 주인', { named: false, sex: 'm', age: 48, realm: 0, org: null }); },
  open: ['엽전을 하도 꽉 쥐어서 손바닥에 네모난 구멍 자국이 났다. 쌀독이 비었다. 이 돈으로 열흘을 먹어야 한다. 되를 속이는 집이 있으니 눈을 똑바로 뜨라고 했다. 어느 집인지는 말해 주지 않았다.', '쌀가게 앞에 줄이 길었다. 다들 다른 고을 말을 썼다. 우리 동네 사람은 하나도 없었다. 주인이 되에 쌀을 수북이 담아 보였다. 보기 좋았다. 그런데 되를 내려놓을 때 소리가 둔했다. 속이 빈 그릇 소리가 아니었다.', ['m', '', '다음! 꼬마, 한 말이냐?']],
  opts: () => [
    ck('flip', '"되를 뒤집어 보여 주세요."', '의지45', ['줄이 조용해졌다. 주인은 웃었다. 웃으면서 되를 뒤로 감췄다. 뒤에 섰던 아낙이 손을 뻗어 되를 낚아챘다. 바닥에 판자가 한 겹 더 대여 있었다.', '나는 사람들 고함 틈에서 빠져나왔다. 쌀은 장 끝 할멈에게 샀다. 할멈은 되를 깎고 나서 한 줌을 더 얹었다. "\u2060네가 그 되 뒤집은 애냐? 벌써 여기까지 소문났다. 속이 다 시원해. 십 년 묵은 게 내려가네. 자, 한 줌 더. 아니 두 줌."', { fx: ['grow:지략:0.03', 'grow:의지', 'wealth+0.1', 'fame+3'] }], ['주인이 뒤집어 보였다. 멀쩡했다. 다른 되였다. 내가 말하는 사이에 바꾼 것이다.', ['m', '', '됐냐? 됐지? 요새는 애들까지 장사하는 사람을 도둑 취급이야. 자, 뒤에 분들 보셨죠? 비켜라, 꼬마.'], '한 말을 받아 왔다. 집에서 재어 보니 아홉 되 하고 조금이었다. 그 조금이 얼마나 되는지 어머니와 둘이 숟가락으로 세었다.', { fx: ['grow:수읽기', 'wealth-0.05'] }]),
    go('end', '줄에서 빠져나와 우리 동네 사람들이 어디서 사는지 찾는다', ['장 끝에 할멈 하나가 멍석을 깔고 있었다. 쌀은 누르고 돌도 조금 섞였다. 우리 옆집 아주머니가 거기 있었다. "\u2060얘, 거기 줄 서지 마! 거긴 뜨내기들이나 가는 데야. 이 할멈 되는 할멈 시어머니 때부터 쓰던 거라 속일래도 속일 수가 없어. 손잡이가 떨어져서 그렇지."', '열흘 동안 돌을 골라 가며 먹었다. 열흘이 되었는데 쌀이 남았다.', { fx: ['wealth+0.2', 'grow:지략'] }]),
    ck('haggle', '"옆 가게는 더 싸던데요." 하고 값을 깎는다', '지략45', ['주인이 혀를 차며 두 푼을 깎아 주었다. 신이 나서 집까지 뛰었다. 두 푼은 엿을 살 수 있는 돈이다.', '집에서 되어 보니 한 되가 모자랐다. 두 푼은 한 되 값의 반도 안 되었다. 왜 순순히 깎아 주었는지 그제야 알았다. 두 푼으로 엿은 사지 않았다.', { fx: ['grow:지략:0.03', 'grow:수읽기:0.02'] }], ['옆 가게 주인이 바로 뒤에 서 있었다. "\u2060우리가? 우리가 언제? 얘, 나도 좀 알자. 우리가 얼마래?" 귀까지 빨개져서 달라는 대로 주었다.', { fx: ['wealth-0.05', 'grow:지략:0.02'] }]),
  ] },
{ id: 'grain', title: '곡식 팔러 장에', main: 'm', w: W('hf_market'), prep: c => { who(c, 'm', '싸전 주인', { named: false, sex: 'm', age: 52, realm: 0, org: null }); },
  open: ['쌀 두 말이 등에서 자꾸 흘러내렸다. 아버지가 허리를 다쳐 올해는 내가 졌다. 세금 낼 날이 사흘 남았다. 그 날짜가 싸전 담벼락에도 붙어 있었다.', ['m', '', '애 혼자 왔구나. 요즘 쌀값이 바닥이야. 한 말에 이 정도면 후하게 쳐주는 거다.'], '바닥이라는 쌀을 주인은 창고 천장까지 쌓아 놓았다. 뒤에 선 사람들도 지게를 지고 있었다. 다들 담벼락의 날짜를 보고 있었다.'],
  opts: () => [
    ck('tax', '쌀을 도로 지고 관아로 가서 쌀로 바치겠다고 한다', '지략45', ['창구의 아전은 귀찮다는 얼굴이었다. "\u2060쌀? 아, 돈으로 바꿔 와. 다들 그래. 관례야, 관례."', ['me', '', '관례 말고 법에는 어떻게 돼 있어요?'], '아버지가 물어보라고 한 말이었다. 아전이 책을 뒤적이다가 쌀을 받았다.', '돌아오는 길에 지게가 가벼웠다. 뒤에 섰던 사람들에게도 말해 주었다. 다음 날 싸전 값이 올랐다. 싸전 주인이 나를 보고 이를 갈았다.', { fx: ['grow:지략:0.03', 'wealth+0.3', 'fame+3', 'skill+5'] }], ['아전이 쌀을 한 움큼 집어 책상에 쏟았다. "\u2060돌이 섞였네. 골라 와. 다. 저기 앉아서." 관아 마당에 쪼그려 앉아 해가 지도록 골랐다. 돌은 세 개 나왔다. 고개를 드니 창구가 닫혀 있었다.', '이튿날 싸전에 도로 갔더니 값이 더 내려가 있었다.', ['m', '', '어제 팔지 그랬냐. 내가 뭐랬어, 후하게 쳐준댔지. 오늘은 후하지가 않아. 나도 마음이 아프다.'], { fx: ['wealth-0.1', 'grow:의지'] }]),
    ck('watch', '팔기로 하고, 되질하는 손에서 눈을 떼지 않는다', '수읽기45', ['엄지손가락이 되 안쪽으로 들어갔다. 한 번 뜰 때마다 엄지만큼 덜 셌다.', ['me', '', '손가락은 빼고 재 주세요.'], ['m', '', '허! 이 엄지로 이십 년을 먹고살았는데 너한테 걸렸네. 야, 큰 소리로 말하지 마. 빼면 되잖아, 빼면.'], ['m', '', '네 아버지는 삼 년을 모르던데.'], '값은 그대로였지만 두 말이 두 말 두 되가 되었다. 아버지에게는 엄지 이야기를 하지 않았다.', { fx: ['grow:수읽기', 'wealth+0.2', 'skill+5'] }], ['눈을 부릅뜨고 보았는데도 두 말이 한 말 아홉 되가 되었다. 집에서 잰 것은 틀림없이 두 말이었다. 어디서 없어졌는지는 며칠을 생각해도 몰랐다. 겨울에 아버지가 엄지를 되에 넣어 보여 주었다.', { fx: ['wealth-0.1', 'grow:수읽기:0.02'] }]),
  ] },
{ id: 'fish', title: '생선 광주리', main: 'm', w: W('hfi_sell'), prep: c => { who(c, 'm', '객잔 숙수', { named: false, call: '숙수', sex: 'm', age: 40, realm: 0, org: null }); },
  open: ['어머니가 광주리를 머리에 얹어 주었다. "붕어는 두 마리 한 닢, 잉어는 따로 흥정해라. 눈 흐린 건 덤으로 주고." 물이 이마로 흘렀다. 걸을수록 해가 올라왔다.', '장에 닿았을 때 생선 장수가 벌써 넷이었다. 다 어른이고 다 목소리가 컸다. 붕어 하나의 눈이 뿌예지기 시작했다. 장 어귀 객잔 굴뚝에서는 벌써 연기가 났다. 이 시각에 불을 때는 것은 손님이 많다는 뜻이다.'],
  opts: () => [
    ck('inn', '광주리를 이고 객잔 부엌문을 두드린다', '지략40', [['m', '', '바빠! 안 사! 누군지 몰라도 안 사!'], '잉어 꼬리를 문틈으로 넣었다. 꼬리가 퍼덕 하고 문을 쳤다. 도마 소리가 멎었다.', '다 샀다. 눈 흐린 것까지 국물용으로 샀다.', ['m', '', '눈 흐린 것도 줘. 국물엔 눈이 필요 없어. 너 보름에 또 와. 그날 잔치 손님이 떼로 오는데 어제 그 생선 장수 놈이 나를 물먹였거든. 안 오면 내가 너희 집 찾아간다!'], '그날부터 보름이면 우리 집은 장터가 아니라 객잔 부엌으로 갔다.', { fx: ['skill+15', 'wealth+0.3', 'grow:지략'] }], ['문을 연 것은 고양이였다. 숙수가 뒤따라 나왔을 때는 붕어 두 마리가 없었다.', ['m', '', '야, 이놈아! 너 말고 고양이! 아이고, 저놈이 먼저 계산을 했네. 고양이 몫까지 줄게. 잉어는 안 사. 어제 산 게 저기 아직 나를 노려보고 있어.'], { fx: ['skill+8', 'wealth+0.1'] }]),
    ck('shout', '제일 큰 소리로 "새벽에 잡은 잉어요!" 하고 외친다', '풍모40', ['목소리가 뒤집어졌다. 뒤집어진 소리가 제일 멀리 갔다. 사람들이 웃으며 모였다. 옆의 생선 장수 아저씨가 저도 뒤집어지는 소리를 내 보았다가 헛기침을 했다.', '점심 전에 광주리가 비었다. 물기 남은 광주리를 이고 오는데 고양이 세 마리가 우리 동네까지 따라왔다.', { fx: ['skill+12', 'wealth+0.25', 'grow:풍모'] }], ['소리가 목에서 안 나왔다. 옆의 아저씨들 사이에서 나는 보이지도 않았다. 해가 머리 위에 왔을 때 생선 눈은 모두 뿌옜다.', '남은 것은 어머니가 소금에 절였다. 며칠 동안 짠 생선만 먹었다. 어머니는 짜서 밥이 많이 든다고 하면서 웃었다.', { fx: ['skill+5', 'grow:의지:0.02'] }]),
  ] },
{ id: 'pelt', title: '가죽값', main: 'm', w: W('hh_hide'), prep: c => { who(c, 'm', '가죽전 주인', { named: false, sex: 'm', age: 50, realm: 0, org: null }); },
  open: ['여우 가죽 다섯 장에 겨울이 다 들어 있었다. 한 장은 내가 활을 당겼다. 아버지는 발목을 삐어 집에 있고 나 혼자 왔다.', ['m', '가죽전 주인이 다섯 장을 넘기다가 하나에서 손을 멈췄다. 구멍에 손가락을 넣어 보였다.', '화살 자국이 크구나. 이런 건 반값이다. 옆에 있으니 나머지도 헐어 보이네.'], '내가 쏜 것이었다. 뛰는 놈을 쏘느라 옆구리를 맞혔다. 아버지는 그때 잘했다고 했다.'],
  opts: () => [
    ck('fold', '구멍 난 데를 접어 목도리 모양을 만들어 보인다', '지략45', ['구멍은 접힌 안으로 들어가고 꼬리가 앞으로 왔다. 가게 구석에서 옷감을 보던 부인이 돌아보았다. "\u2060어머, 얘. 그거 얼마니? 저 아저씨 말고 너. 너한테 묻는 거야."', '주인이 끼어들어 제값을 치르고 얼른 가죽을 거두었다. 부인에게는 두 배를 부르는 소리가 등 뒤에서 들렸다. 그것도 배웠다.', { fx: ['skill+12', 'wealth+0.5', 'grow:지략:0.03'] }], ['접을수록 구멍이 더 잘 보였다. 주인이 구경하다가 하품을 했다. 반값에 조금 얹어 받았다.', '아버지는 돈을 세어 보고 무릎을 쳤다. "\u2060구멍 난 걸 제일 비싸게 팔았어? 야, 그럼 앞으로 다 구멍을 내라. 아니다, 농담이다. 진짜 내지 마라. 듣고 있냐?" 나는 자랑 대신 활을 들고 뒷산에 올라갔다.', { fx: ['skill+6', 'wealth+0.2'] }]),
    go('leave', '다섯 장을 도로 걷어 어깨에 멘다', ['문지방을 넘는데 주인이 불렀다. 돌아보지 않았다. 열 걸음을 가는데 또 불렀다. 건너편 가죽전 처마 밑까지 가서야 돌아보았다.', ['m', '', '어, 어, 어디 가. 애가 성질은. 알았다, 구멍 난 것만 반값. 나머지는 제값 준다. 됐지?'], ['me', '', '구멍 난 건 안 팔아요.'], '네 장만 팔았다. 한 장은 지금 내 이불 위에 있다.', { fx: ['skill+10', 'wealth+0.35', 'grow:의지'] }]),
  ] },
] };
A.hm_shop = { max: 2, gap: 1, ctx: base, happen: [
{ id: 'credit', title: '가게 보기', main: 'n', w: W('hm_shop'), prep: c => { who(c, 'n', '이웃 아저씨', { named: false, sex: 'm', age: 45, realm: 0, org: null }); },
  open: ['아버지가 물건을 떼러 간 사흘 동안 셈판은 내 것이다. 첫날은 심심했고 둘째 날은 바빴다. 셋째 날에 이웃 아저씨가 와서 묻지도 않고 소금 한 말을 짊어졌다.', ['n', '', '네 아비 오면 장부에 달아 놔라. 내가 언제 떼먹은 적 있더냐?'], '장부의 아저씨 줄은 한 장이 넘게 이어졌다. 떼먹은 적은 없다. 갚은 적도 없었다. 아저씨 발에는 오늘 산 짚신이 신겨 있었다. 신발 가게에서는 외상을 안 준다.'],
  opts: () => [
    ck('line', '장부를 펴서 마지막 줄에 손도장을 찍어 달라고 한다', '지략45', [['n', '', '손도장? 우리 사이에 무슨 손도장이야. 내가 네 기저귀 갈아 준 사람이다!'], ['me', '', '아버지 오시면 제가 혼나요.'], '거짓말은 아니었다. 인주를 묻힌 엄지가 줄 위에서 멈췄다. 그제야 줄이 몇 개인지 본 모양이었다.', '아저씨는 소금을 반 말만 지고 갔다. 반 말 값은 놓고 갔다. 아버지가 돌아와 장부를 넘기다가 붉은 엄지를 보고 큰 소리로 웃었다.', { fx: ['skill+18', 'grow:지략:0.03', 'wealth+0.1'] }], [['n', '', '어른을 못 믿어서 손도장을 찍으라고? 네 아비가 그렇게 가르치더냐?'], '얼굴이 화끈거렸다. 장부를 덮고 말았다. 아저씨는 소금에 북어까지 얹어 갔다. 아버지에게 말할 때는 북어를 뺐다. 아버지가 북어를 세고 있었다.', { fx: ['skill+6', 'grow:의지:0.02'] }]),
    go('give', '아무 말 없이 달아 놓고 소금 자루 끈을 단단히 묶어 드린다', ['아저씨가 문간에서 머뭇거렸다.', ['n', '', '이 짚신 말이다. 막내 업고 의원 가느라 산 거다. 막내가 아파서. 많이는 아니고. 아니, 많이. 네가 안 물어봐서 하는 말이야.'], '정말인지 아닌지는 알 수 없었다.', '가을에 아저씨가 콩을 한 자루 지고 왔다. 외상값에는 한참 못 미쳤다. 아버지는 받아서 장부의 한 줄을 지웠다. "\u2060어느 줄 지울래? 네가 골라라. 제일 큰 거 고르지 말고." 소금 줄을 지웠다.', { fx: ['skill+10', 'grow:성품', 'align+1'] }]),
  ] },
{ id: 'silver', title: '납 섞인 은자', w: W('hm_fake'), prep: c => { who(c, 'g', '갓 쓴 손님', { named: false, call: '갓 쓴 사내', sex: 'm', age: 37, realm: 0, org: null }); },
  open: ['돈궤에서 은자 하나가 다른 것과 다른 소리로 굴렀다. 깨물었더니 이가 푹 들어갔다. 어머니가 내 손에서 그것을 가져가 불빛에 비춰 보고 주저앉았다. 갓 쓴 손님이 낸 것이라고 했다. 거스름을 한 냥 가까이 내주었다.', '바닥에 바늘로 찍은 듯한 점이 하나 있었다. 어머니는 이것을 다른 손님에게 거슬러 주면 우리는 손해가 없다고 말하려다가 말았다. 말하려다 만 것을 나는 들었다.', '밖은 아직 장이 다 파하지 않았다.'],
  opts: () => [
    ck('find', '은자를 쥐고 장터로 뛰어나간다', '수읽기50', ['갓은 많았다. 그래서 갓 말고 손을 보았다. 거스름을 받을 때 약손가락에 납 때가 있었던 것이 떠올랐다. 마구간 앞에서 말을 빌리는 사내의 약손가락이 까맸다.', ['g', '', '나? 허, 어린애가 사람을 잘못 봤네. 이 은자는 나도 받은 거야. 어디서 받았더라, 어…'], '포졸을 붙들고 소리쳤다. 사내의 허리춤에서 점 찍힌 은자가 스무 개 나왔다. 장터에서 가짜를 받은 집이 우리만은 아니었다. 사람들이 저마다 제 은자를 뒤집어 보느라 밤까지 불이 꺼지지 않았다.', { fx: ['wealth+0.8', 'fame+8', 'grow:수읽기'] }], ['갓을 하나 붙잡았는데 아니었다. 또 하나도 아니었다. 세 번째 갓이 나를 빤히 내려다보더니 골목으로 데려가 배를 걷어찼다. 맞는 사람을 찾기는 한 것이다.', { fx: ['hurt:경상', 'grow:의지'] }]),
    go('nail', '은자에 못을 박아 문설주에 걸어 둔다', ['"\u2060한 냥인데. 한 냥이면 쌀이 얼마야. 못이라도 살살 박아." 어머니는 말리지는 않고 옆에서 앓는 소리만 냈다.', '오가는 사람마다 저게 뭐냐고 물었다. 그때마다 점이 어디 있는지 보여 주었다. 며칠 뒤 갓 쓴 사내 하나가 문 앞까지 왔다가 문설주를 보고 돌아갔다. 가게는 전보다 손님이 늘었다. 속지 않는 집이라고 소문이 났다.', { fx: ['wealth-0.3', 'skill+15', 'fame+5', 'align+2'] }]),
    go('pass', '내일 첫 손님에게 거슬러 주자고 한다', ['어머니는 대답하지 않았다. 다음 날 첫 손님은 옆집 할머니였다. 나는 돈궤에서 그 은자를 집었다가 놓았다가 했다. "\u2060얘, 거스름 아직이니? 나 이러다 여기서 제사 받겠다."', '멀쩡한 돈을 내드렸다. 두 번째 손님은 모르는 사람이었다. 그에게 주었다. 얼굴을 보지 않고 주었다. 며칠 동안 갓이 문 앞을 지날 때마다 심장이 뛰었다. 이번에는 내가 도망가는 쪽이었다.', { cls: 'ng', fx: ['align-3', 'grow:지략:0.01'] }]),
  ] },
{ id: 'cart', title: '객잔 심부름', main: 'm', w: W('hc_inn'), prep: c => { who(c, 'm', '마부', { named: false, sex: 'm', age: 41, realm: 0, org: null }); },
  open: ['손목이 잡혔다. 술병을 내려놓던 손이었다.', ['m', '', '꼬마, 이 술 물 탔지? 맛이 왜 이렇게 싱거워?'], '마부 상에 술병이 셋이었다. 둘은 비었고 셋째만 남았다. 셋이 다 같은 독에서 나온 것은 아니었다. 셋째는 낮에 술 장수가 새로 부려 놓은 독에서 떠 왔다. 어머니는 불 앞에서 냄비를 셋 돌리고 있었다. 다른 상 손님들이 제 술잔을 들여다보기 시작했다.'],
  opts: () => [
    ck('taste', '그 술을 내 입에 털어 넣는다', '의지40', ['아이가 술을 마시자 상이 조용해졌다. 맹물에 가까웠다. 맞네요, 물이네요, 했다. 마부가 어이없어 손목을 놓았다.', '묵은 독에서 새로 떠다 주고 셋째 병은 값을 뺐다. 술 장수는 이튿날 어머니 앞에서 독 뚜껑을 열고 아무 말도 못 했다. 나는 그날 저녁 내내 헤실헤실 웃었다고 한다. 기억은 안 난다.', { fx: ['skill+12', 'grow:의지', 'fame+3'] }], ['켁켁거리다 마부의 옷에 뿜었다. 마부가 일어섰다. 키가 문틀만 했다. 어머니가 국자를 들고 나왔다. 국자에서 김이 났다.', '어머니가 이겼다. 마부는 새 술 한 병과 고기 한 접시를 얻어먹고 옷을 말려 입고 갔다. 우리가 이긴 것이 맞는지는 모르겠다.', { fx: ['skill+6', 'wealth-0.1'] }]),
    go('seal', '독을 통째로 굴려 와서 상 옆에 세운다', ['봉인을 마부 보는 앞에서 뜯었다. 묵은 독이었다. 냄새가 확 퍼졌다. 옆 상에서도 잔을 내밀었다. 그날 그 독이 다 나갔다.', '물 탄 독은 마당에 쏟았다. 닭들이 와서 먹고 비틀거렸다.', ['m', '', '다음 장날에도 온다! 술 말고 저 닭 보러!'], '내 머리를 쥐어박았는데 살살 쥐어박았다.', { fx: ['skill+14', 'wealth+0.1', 'grow:수읽기:0.02'] }]),
  ] },
] };

// ═════════ 명절과 물난리, 다리 밑 ═════════
A.al_dano = { max: 2, gap: 2, ctx: base, happen: [
{ id: 'sand', title: '단오 씨름판', main: 'r', w: c => c.P.sex === 'm' ? 2 : 0.6, prep: c => { who(c, 'r', '방앗간 집 아이', { sex: 'm', age: c.P.age + 1, realm: 0, org: null }); },
  open: ['아이들 판의 상은 엿 한 판이다. 송아지가 아니어도 어른들은 똑같이 소리를 질렀다. 방앗간 집 {r|이가} 넷을 연달아 메다꽂았다.', '보고 있으니 이상했다. {r|은는} 판마다 상대를 한쪽으로 몰았다. 거기 모래만 빛이 짙었다. 누가 물을 부어 둔 것이다. {r}네 할머니가 판 옆에서 빈 바가지를 치마 뒤로 감추고 있었다. 할머니와 눈이 마주쳤다. 할머니가 하나뿐인 앞니로 웃었다.'],
  opts: () => [
    ck('dry', '나가서 마른 모래 쪽으로 돌아 선다', '근력40', ['{r|이가} 나를 몰려고 했지만 발을 옮기지 않았다. 둘이 한참 끙끙댔다. 결국 {r|이가} 먼저 젖은 데를 밟았다. 제 할머니가 부어 놓은 물에 제가 미끄러졌다.', '엿을 받아 할머니에게 반을 드렸다. "\u2060이가 하나라 엿 못 먹는다. 못 먹어. …큰 쪽으로 다오." {r|이가} 배를 잡고 굴렀다.', ['r', '', '할머니! 물 부은 거 들켰는데 엿까지 받아?'], { fx: ['fame+5', 'grow:근력', 'grow:수읽기:0.02', 'rel:아는 사람'] }], ['마른 데서도 졌다. {r|은는} 물이 없어도 셌다. 등이 모래에 박혔을 때 하늘에 그네가 지나가는 것이 보였다.', ['r', '{r|이가} 손을 내밀었다.', '할머니가 자꾸 그러셔. 없어도 이기는데.'], { fx: ['grow:근력', 'rel:아는 사람'] }]),
    go('water', '할머니 옆에 앉아 "저쪽에도 부으시면 안 돼요?" 한다', ['할머니가 나를 한참 보더니 바가지를 넘겨주었다. 양쪽이 다 젖었다. 그 판부터 아이들이 다 미끄러졌다. 붙잡고 넘어지고 뒤집어지고, 어른들은 눈물이 나게 웃었다.', '누가 이겼는지 아무도 몰랐다. 엿은 모두가 나눠 먹었다. 진흙이 묻어서 버석거렸다.', { fx: ['fame+3', 'grow:지략', 'align+1'] }]),
  ] },
{ id: 'swing', title: '단오 그네', main: 'r', w: c => c.P.sex === 'f' ? 2 : 0.3, prep: c => { who(c, 'r', '갓 시집온 새댁', { named: false, call: '새댁', sex: 'f', age: 18, realm: 0, org: null }); },
  open: ['단옷날 하루는 여자들이 그네를 탄다. 마을 뒷산 소나무에 맨 그네는 제일 높이 뛰면 고개 너머가 보인다고 했다. 줄 맨 뒤에 얼마 전 시집온 새댁이 서 있었다. 차례가 와도 자꾸 뒤로 물러났다.', '무서우냐고 누가 놀렸다. 새댁은 고개를 저었다. 고개 너머가 친정이라고 했다. 보면 울 것 같아서 못 타겠다고 했다. 내 차례가 되었다.'],
  opts: () => [
    ck('high', '발을 굴러 끝까지 올라가 고개 너머를 본다', '유연45', ['바람이 치마를 채웠다. 가지가 눈 아래로 왔다. 고개 너머에 지붕이 여럿 있고, 연기가 나고, 누가 마당에 흰 것을 널고 있었다. 본 것을 그대로 소리쳤다. 흰 이불이요! 감나무 옆집이요!', '새댁이 두 손으로 입을 막았다.', ['r', '', '그거 우리 엄마예요! 단옷날마다 이불을 빨아요! 허리 아프대도 꼭! 또요? 또 뭐 보여요? 개는요? 누렁이 나와 있어요?'], '나는 없는 것도 조금 보태었다.', { fx: ['grow:유연', 'align+2', 'fame+3', 'rel:아는 사람'] }], ['끝까지 못 갔다. 꼭대기 바로 밑에서 줄이 꼬였다. 소나무 가지만 실컷 보았다.', ['me', '', '아무것도 안 보여요.'], ['r', '', '에이, 거짓말. 얼굴에 다 쓰였네. 비켜 봐요, 내가 탈게요.'], '나보다 훨씬 높이 갔다. 거기서 한참을 내려오지 않았다.', { fx: ['grow:유연', 'grow:순발:0.02'] }]),
    go('two', '새댁의 손을 끌어 마주 보고 같이 올라탄다', ['새댁은 눈을 꼭 감고 있었다.', ['r', '', '놓지 마요, 놓지 마요, 놓으면 진짜 화낼 거예요!'], ['me', '', '눈을 떠야 보여요!'], '눈을 뜬 것은 제일 높은 데서였다. 울 줄 알았는데 소리를 지르며 웃었다. 그네를 내려오고 나서야 울었다.', '그 뒤로 새댁은 우물가에서 만나면 내 물동이에 먼저 물을 부어 주었다.', { fx: ['grow:유연:0.03', 'grow:성품', 'rel:아는 사람', 'bond+8'] }]),
  ] },
] };
A.al_flood = { max: 2, gap: 1, ctx: base, happen: [
{ id: 'mole', title: '장마의 둑', main: 'g', w: W('al_flood'), prep: c => { who(c, 'e', '이장', { named: false, sex: 'm', age: 60, realm: 0, org: null }); who(c, 'g', '아랫집 할머니', { named: false, sex: 'f', age: 77, realm: 0, org: null }); },
  open: [['e', '', '애들은 물가에 오지 마라! 휩쓸리면 못 건진다!'], '사흘 내린 비에 개울이 강이 되었다. 어른들은 둑 위에 가마니를 쌓았다. 나는 둑 아래쪽에 있었다. 오지 말라고 한 데였다.', '흙탕물이 고인 데서 거품이 올라왔다. 한 자리에서만 올라왔다. 지난가을에 두더지 굴이 있던 자리다. 어른들이 쌓는 데는 거기서 서른 걸음이나 떨어져 있었다. 둑 밑 첫 집에는 아랫집 할머니가 혼자 산다. 아직 불이 켜져 있었다.'],
  opts: () => [
    ck('shout', '둑 위로 기어 올라가 이장의 옷을 잡아당긴다', '의지40', ['이장은 화를 내다가 내 손가락 끝을 보았다. 거품은 아까보다 굵었다. 사람들이 가마니를 메고 달렸다. 구멍 안쪽으로 팔을 넣은 사내가 물이 차다고 소리쳤다. 새고 있다는 뜻이었다.', '밤새 거기를 메웠다. 새벽에 비가 그쳤다. 이장이 진흙투성이 손으로 내 머리를 헝클었다.', ['e', '', '물가에 오지 말랬지. 말랬어, 안 말랬어! 내가 오지 말라고 했는데 네가 왔고, 네가 왔으니까 둑이 안 터졌고… 아무튼 오지 마라!'], { fx: ['align+3', 'fame+8', 'grow:의지'] }], ['빗소리에 내 목소리가 묻혔다. 비키라고 떠밀렸다. 진흙에 엎어져 일어났을 때 발밑에서 울렁 하는 것이 느껴졌다. 둑이 무너진 것은 그 뒤였다.', '논이 다 잠겼다. 사람은 다치지 않았다. 며칠 뒤에 이장이 찾아왔다.', ['e', '', '그날 네가 내 옷 잡고 뭐라고 했지? 하도 시끄러워서.'], ['me', '', '두더지 굴이요.'], '이장은 입을 벌렸다가 다물었다. 삿갓을 벗었다가 도로 썼다. 그러고는 갔다.', { fx: ['grow:의지', 'hurt:경상'] }]),
    ck('granny', '아랫집으로 뛰어가 할머니를 업는다', '체력45', [['g', '', '안 가! 못 가! 영감을 두고 어딜 가! 저 위패, 저거 챙겨. 저 옆에 요강도!'], '위패를 치마에 싸서 할머니에게 안기고 할머니를 내가 업었다. 물이 무릎까지 왔다.', '둑 위에 내려놓고 돌아보니 그 집 처마가 떠내려가고 있었다. 할머니는 집을 보지 않고 위패의 물기를 닦고 있었다.', ['g', '', '영감이 헤엄을 못 쳐. 개헤엄도 못 쳐. 그래서 내가 물가에 살지 말쟀더니.'], { fx: ['align+3', 'fame+5', 'grow:체력'] }], ['마당에서 물살에 다리가 채였다. 할머니를 놓치지 않으려다 기둥에 어깨를 찧었다. 할머니가 오히려 나를 붙들었다.', ['g', '', '정신 차려라! 이 할미가 물난리만 여섯 번째다. 발을 끌어, 들지 말고 끌어!'], '둘이 지붕에 올라가 있었다. 새벽에 사람들이 문짝을 타고 왔다.', { fx: ['align+2', 'hurt:경상', 'grow:의지:0.02'] }], { on: 'g' }),
  ] },
{ id: 'boat', title: '돌아오지 않는 배', main: 'm', w: W('hfi_storm'), prep: c => { who(c, 'w', '옆집 아주머니', { named: false, sex: 'f', age: 38, realm: 0, org: null }); who(c, 'm', '옆집 아저씨', { named: false, sex: 'm', age: 41, realm: 0, org: null }); },
  open: ['하나, 둘, 셋. 나루에 돌아온 배를 세었다. 아침에 나간 것은 여덟인데 일곱이었다. 하늘이 까맣고 비가 옆으로 왔다.', ['w', '', '애 아버지가 아직 안 왔어요! 누가 좀!'], '어른들은 서로 얼굴만 보았다. 이 바람에 배를 띄우면 배가 둘 없어진다. 아버지가 밧줄을 쥐었다 놓았다 했다. 바람은 물에서 뭍으로 불었다. 이 바람이면 배는 나루로 못 오고 북쪽 바위께로 밀린다. 거기 물이 빠지면 들어가는 굴이 하나 있다. 우리 애들만 아는 데다.'],
  opts: () => [
    go('cave', '"배 띄우지 말고 바위 쪽으로 걸어가요!" 하고 앞장선다', ['어른들이 횃불을 들고 내 뒤를 따랐다. 평소에 거기서 논다고 하면 혼날 일이었다. 굴 입구에 부서진 노가 걸려 있었다.', ['m', '굴 안에서 목소리가 났다.', '...누구요. 우리 애요?'], ['me', '', '저 옆집 아닌데요. 옆집의 옆집이요.'], ['m', '', '하하, 아야, 웃기지 마라. 다리 부러졌다. 아야야.'], '돌아오는 길에 아버지가 불쑥 물었다. "\u2060너 그 굴에서 언제부터 놀았냐. 물 들어오면 죽는 데다. 대답 안 하냐?" 못 들은 척했다.', { fx: ['align+3', 'fame+10', 'rel:아는 사람'] }], { on: 'm' }),
    ck('torch', '둑 끝에 서서 횃불을 흔든다', '의지45', ['팔을 바꿔 가며 흔들었다. 기름이 떨어지면 아주머니가 치마를 찢어 감아 주었다. 비에 꺼지고 다시 붙이고. 한밤중에 물 위에서 희미하게 소리가 났다. 어이, 하고.', '배는 뒤집힌 채로 왔다. 아저씨는 그 위에 엎드려 있었다.', ['m', '', '불이… 저 불이 자꾸 왔다 갔다 하잖아. 저 바보가 팔도 안 아픈가 싶어서, 그거 보려고 저었어.'], '나는 그 뒤로 이틀 동안 팔을 못 들었다.', { fx: ['align+3', 'fame+8', 'grow:의지', 'rel:아는 사람'] }], ['새벽까지 흔들었다. 물 위에서는 아무 소리도 나지 않았다. 날이 밝고 배가 떠밀려 왔다. 빈 배였다. 신발 한 짝이 묶여 있었다.', '아주머니는 울지 않았다.', ['w', '', '이제 내려. 그만 들어. 팔 다친다. …내리라니까. 내가 들게.'], '아주머니가 횃불을 받아 들었다. 해가 떴는데도 들고 있었다.', { fx: ['hurt:경상', 'align+3', 'grow:정신력'] }], { on: 'm' }),
  ] },
] };
// 집 없는 아이의 겨울과 봄
A.hb_bridge = { max: 2, gap: 1, ctx: base, happen: [
{ id: 'line', title: '다리 밑 자리', main: 'b', w: W('hb_bridge'), prep: c => { who(c, 'b', '거지 패거리 아이', { sex: 'm', age: Math.min(15, c.P.age + 2), realm: 0, org: null }); },
  open: [['b', '', '여기 들어오려면 하루 동냥의 반을 내라.'], '{b|이가} 막대기로 땅에 금을 그었다. 다리 밑은 이 고을에서 돈 없이 잘 수 있는 데 중에 제일 따뜻하다. 아궁이 연기가 돌아 나오기 때문이다. 어제까지는 금이 없었다.', '금 안쪽에 아이 다섯이 붙어 앉아 있었다. 다섯이 다 기침을 했다. {b|이가} 금을 긋고 나서 저도 기침을 했다. 입을 가린 소매가 까맸다. 눈이 오기 시작했다.'],
  opts: () => [
    ck('mill', '"방앗간 처마 밑은 연기 안 나. 겨가 쌓여서 따뜻하고."', '풍모40', ['{b|은는} 믿지 않았다.', ['b', '', '뻥이지? 우리 쫓아내고 네가 자려고.'], '다섯 중에 제일 작은 아이가 옷자락을 당겼다. "\u2060가자. 콜록. 나 거기 가 볼래. 콜록콜록." {b|이가} 금을 발로 지웠다.', '일곱이 겨 속에 들어가 누웠다. 처음에는 까끌까끌하고 나중에는 아무 느낌이 없었다. 방앗간 주인은 겨가 자꾸 꺼지는 것을 보았을 텐데 겨울 내내 모르는 척했다.', { fx: ['rel:벗', 'align+2', 'grow:체력', 'bond+10'] }], [['b', '', '거기 개 있어. 내가 모를 줄 알아?'], ['b', '', '거긴 개 있어, 멍청아! 작년에 물렸어. 봐, 여기. 이빨 자국 네 개. 너도 물려 보든가.'], '할 말이 없었다. 동냥 반을 내고 금 안에 들어갔다. 밤에 {b|이가} 내 낸 것을 제일 작은 아이에게 먹이는 것을 보았다.', { fx: ['rel:아는 사람', 'wealth-0.03'] }]),
    go('half', '동냥 바가지를 엎어 반을 갈라 놓는다', ['{b|이가} 그것을 여섯으로 나누었다. 제 몫은 제일 작았다. 나도 그 안에서 한 조각을 받았다. 내가 낸 것을 도로 받은 셈이었다.', ['b', '', '가운데는 돌아가면서 자. 오늘은 새로 온 놈. 코 골면 가장자리다.'], '등이 따뜻했다. 아이들의 기침 소리가 밤새 자리를 옮겨 다녔다.', { fx: ['rel:벗', 'bond+8', 'wealth-0.03', 'grow:지속'] }]),
    go('fight', '금을 밟고 넘어간다', ['{b|이가} 막대기를 들었다. 손이 떨렸다. 추워서 그런 건지 모르겠다.', { go: F('b', '다리 밑 자리', { spar: true }, ['{b|이가} 눈 위에 엎어졌다. 다섯이 나를 보았다. 이제 네가 우두머리냐고 묻는 얼굴이었다. 그럴 생각은 없었다. 따뜻한 데서 자고 싶었을 뿐이다.', '그날 밤 나는 금 안쪽에 누웠고 {b|은는} 바깥쪽 끝에 누웠다. 자다 깨어 보니 {b|이가} 바람 들어오는 쪽을 등으로 막고 있었다.', { fx: ['fame+2', 'grow:근력:0.02'] }], ['눈밭에 코를 박았다. {b|은는} 더 때리지 않고 기침을 한참 했다.', ['b', '', '반은… 콜록, 됐고. 한 줌만 내. 나도 때리는 거 힘들어.'], { fx: ['hurt:경상', 'grow:의지'] }]) }]),
    ck('kiln', '돌아서서 버려진 가마를 찾아간다', '체력45', ['가마 안에는 아직 온기가 있었다. 깨진 항아리 조각을 치우고 누웠다. 혼자 자니 조용했다. 너무 조용해서 자꾸 깼다.', '사흘째에 기침하는 작은 아이가 가마 입구에 서 있었다. 들어오라고 했다. "\u2060여기도 금 있어? 없어? 진짜 없어? 그럼 애들 데려온다?" 이튿날은 셋이 되었다. 봄이 올 때쯤 가마 안에도 금 비슷한 것이 생겼다. 이번에는 내가 긋지 않으려고 애를 썼다.', { fx: ['grow:체력', 'grow:의지', 'align+1'] }], ['가마는 무너져 있었다. 성 밖을 돌아다니며 밤을 샜다. 걷는 것을 멈추면 안 된다는 것만 알았다. 새벽에 두부 장수가 비지 한 덩이를 주었다. 발가락 하나에 감각이 며칠 없었다.', { fx: ['hurt:경상', 'grow:의지', 'grow:지속:0.02'] }]),
  ] },
{ id: 'soup', title: '죽 쑤는 날', main: 'g', w: W('hb_soup'), prep: c => { who(c, 'h', '하인', { named: false, sex: 'm', age: 35, realm: 0, org: null }); who(c, 'g', '앞에 선 할머니', { named: false, sex: 'f', age: 71, realm: 0, org: null }); },
  open: ['새벽부터 선 줄이 겨우 솥이 보이는 데까지 왔다. 부잣집에서 죽을 나누는 날이다. 앞에 선 할머니의 다리가 떨리더니 그대로 주저앉았다.', ['h', '', '줄 흐트러지면 오늘 죽은 끝이다!'], '뒤에서 밀었다. 할머니를 넘어가려는 사람도 있었다. 솥은 둘이었다. 하나는 거의 바닥이고 하나는 뚜껑이 덮여 있었다. 뚜껑 틈에서 김이 났다. 하인이 그 뚜껑을 자꾸 발로 눌렀다.'],
  opts: () => [
    go('hold', '할머니를 등 뒤에서 껴안아 세우고 한 몸처럼 줄을 따라간다', ['가벼웠다. 뼈가 만져졌다.', ['g', '', '아이고 미안해라. 나 무겁지? 안 무거워? 하긴 먹은 게 있어야 무겁지.'], '솥 앞에서 하인이 국자를 멈췄다.', ['h', '', '하나야, 둘이야?'], ['me', '', '둘이요.'], '그릇은 하나였다.', '한 그릇을 번갈아 마셨다. 할머니가 먹는 척만 하는 것을 알았다. 나도 먹는 척을 했다. 서로 들켰다. 할머니가 웃었다. 이가 하나도 없었다.', { fx: ['align+3', 'grow:성품'] }]),
    ck('lid', '줄에서 뛰어나가 덮인 솥의 뚜껑을 연다', '순발45', ['김이 확 올랐다. 솥은 가득했다. 줄 전체가 그것을 보았다. 아무도 소리치지 않았다. 하인의 국자가 멎었다.', '대문 안에서 마님이 나왔다. "\u2060내가 두 솥을 다 나누라고 했을 텐데. 저건 누가 먹으려고 덮어 뒀나?"', ['h', '', '마님, 그게, 식을까 봐요. 식을까 봐서요!'], '그날은 줄 끝까지 죽이 갔다. 나는 줄 밖으로 나왔으니 맨 끝으로 가서 다시 섰다. 그래도 내 차례가 왔다.', { fx: ['align+4', 'fame+5', 'grow:순발'] }], ['뚜껑에 손이 닿기 전에 국자가 손등을 때렸다. 뜨거웠다. 하인이 줄에서 나를 끌어냈다.', '빈손으로 돌아서는데 아까 그 할머니가 그릇을 들고 절뚝거리며 따라왔다. 반이 남아 있었다.', ['g', '', '나 배불러. 진짜야. 트림도 했어. 끄윽. 봐라.'], '빈 트림이었다.', { fx: ['hurt:경상:오른손', 'align+2', 'grow:의지'] }]),
    go('step', '할머니를 비켜 앞으로 간다', ['다들 비켜 갔다. 나는 그중 하나였다. 죽은 뜨겁고 쌀알이 다섯 개쯤 있었다. 다 먹고 돌아보니 할머니는 누가 담 밑에 옮겨 놓았다. 자는 것 같았다.', '그릇 바닥을 핥다가 그만두었다. 물을 떠다가 담 밑에 놓았다. 그것밖에 가진 것이 없었다.', { cls: 'ng', fx: ['grow:지속:0.02'] }]),
  ] },
] };

// ═════════ 아이의 얼굴: 놀림과 누명과 사러 온 사람 ═════════
A.lk_mocked = { max: 2, gap: 2, ctx: base, happen: [
{ id: 'song', title: '두꺼비 노래', main: 'k', w: W('lk_mocked'), prep: c => { who(c, 'b', '서당 아이', { sex: 'm', age: Math.max(8, c.P.age), realm: 0, org: null }); who(c, 'k', '웃지 않는 아이', { age: Math.max(8, c.P.age), realm: 0, org: null }); },
  open: ['두꺼비가 서당 간다, 두꺼비가 붓을 든다. {b|이가} 지은 노래다. 가락이 좋아서 금방 퍼졌다. 나도 모르게 흥얼거린 적이 있다. 그게 제일 분했다.', '오늘은 새 구절이 붙었다. 아이들이 발로 박자를 맞추었다. 그중 {k} 혼자 입을 다물고 내 눈치를 보았다. {b|이가} 숨을 들이마셨다. 셋째 구절을 시작할 참이었다.'],
  opts: () => [
    ck('verse', '먼저 셋째 구절을 지어 부른다', '지략45', ['두꺼비가 비를 부른다, {b}네 논에만 안 온다. 가락에 딱 맞았다. 아이들이 와르르 넘어갔다. 가뭄이라 다들 비 생각을 하던 때였다.', '노래는 이제 내 것이 되었다. 넷째 구절도 다섯째 구절도 내가 지었다. {b|은는} 며칠 심심해하다가 다른 아이에게 옮겨 가려고 했다. 그 애 노래도 내가 먼저 지어 주었다. 좋은 말만 넣어서.', { fx: ['grow:지략:0.03', 'fame+3', 'grow:풍모:0.02'] }], ['가락을 놓쳤다. 말이 꼬였다. 조용해졌다가 더 크게 웃었다.', ['b', '', '두꺼비가 노래한다, 꺽꺽꺽꺽!'], '그것도 가락에 맞았다.', '집으로 가는데 {k|이가} 뒤따라왔다. 아무 말도 안 하고 우리 집 앞까지 왔다.', ['k', '', '저기… 두 번째 줄까지는 좋았어. 두 번째 줄까지는. 내일 봐!'], '뛰어가다가 제 발에 걸려 넘어졌다.', { fx: ['grow:의지', 'rel:벗', 'bond+5'] }], { on: 'k' }),
    go('sit', '{k}의 옆자리에 가서 앉는다', ['{k|이가} 책을 내 쪽으로 밀어 주었다. 그러자 {b}의 노래에 {k|이가} 들어갔다. 두꺼비 각시 어쩌고 하는 구절이었다. {k}의 귀가 빨개졌지만 책은 도로 가져가지 않았다.', '반달쯤 지나 노래는 시들해졌다. 우리는 그때까지 책 한 권을 다 읽었다.', { fx: ['rel:벗', 'bond+12', 'grow:학식:0.02'] }], { on: 'k' }),
    go('punch', '{b}의 입에 주먹을 날린다', ['노래가 멎었다. {b}의 이가 하나 흔들렸다. 훈장이 둘 다 마루에 꿇어앉혔다. {b|이가} 왜 때렸느냐는 말에 대답을 못 했다. 제가 지은 노래를 훈장 앞에서 부를 수는 없었던 것이다.', '훈장이 둘을 세워 놓고 번갈아 보았다. "\u2060너는 책상을 저쪽으로 옮기고. 노래 잘하는 너는 이 시를 가락 붙여 외워 오너라. 백 줄이다. 못생긴 재상 이야기니까 재미있을 게다."', { fx: ['grow:근력:0.02', 'grow:의지', 'bond-5'] }], { on: 'b' }),
  ] },
{ id: 'role', title: '늘 하던 역', main: 'b', w: W('lk_b_kid_bride', 'lk_b_kid_ogre_role'), prep: c => { who(c, 'b', '놀이를 짜는 아이', { intro: '동무', sex: c.P.sex, age: c.P.age + 1, realm: 0, org: null }); c.label.r = c.f === 'lk_b_kid_bride' ? '몸종' : '도깨비'; },
  open: c => [c.f === 'lk_b_kid_bride' ? '평상 위에 소꿉 혼례상이 차려졌다. 신부는 {b}, 신랑은 옆집 막내, 떡은 진흙이었다. 남은 역은 하나였다.' : '단옷날 할 탈놀이를 꾸몄다. {b|이가} 바가지 탈을 하나씩 나눠 주다가 내 앞에서 손을 멈췄다. 탈은 아직 하나 남아 있었다.', ['b', '', c.f === 'lk_b_kid_bride' ? '너는 또 몸종. 너 같은 얼굴은 원래 몸종이야.' : '너는 탈 안 써도 되잖아. 그냥 도깨비 해.'], '지난번에도 {r}였고 지지난번에도 {r}였다. 아이들이 고개를 끄덕였다. 나쁜 뜻도 없이 끄덕였다. 해가 동쪽에서 뜨는 것처럼.'],
  opts: () => [
    ck('best', '제일 그럴듯한 {r|을를} 해 보인다', '풍모45', c => [c.f === 'lk_b_kid_bride' ? '상을 엎고, 신랑에게 절을 시키고, 신부 치마를 밟았다. 야단을 맞으면 하나하나 토를 달았다. 구경하던 아낙들이 배를 잡았다. 혼례는 아무도 안 보고 몸종만 보았다.' : '울부짖다가 재채기를 하고, 아이를 잡아먹으려다 이가 아파 울었다. 구경하던 어른들이 배를 잡았다. 용감한 장군은 칼을 뽑고도 할 일이 없었다.', '다음 번에는 다섯이 {r|을를} 하겠다고 다투었다.', ['b', '', '그럼 이번엔 네가 골라. 뭐 하고 싶은데?'], ['me', '', '네가 하는 거. 놀이 짜는 거.'], ['b', '', '그건… 그건 내 건데. 아 몰라, 오늘만이야!'], { fx: ['grow:풍모', 'fame+5', 'bond+5'] }], c => ['하다가 목이 메었다. {r}의 말이 아니라 내 말이 나올 것 같았다.', ['b', '', '야, 진짜 우는 것 같아! 더 해, 더!'], '그만둘 때를 놓쳐서 끝까지 했다.', '저녁에 어머니가 오늘은 무슨 놀이를 했느냐고 물었다. 신나게 놀았다고 했다.'].filter((x, i) => i === 0 || c.mom).concat({ fx: ['grow:정신력'] })),
    go('no', '"이번엔 안 해." 하고 자리에서 일어선다', [['b', '', '{r} 없으면 안 되는데. 누가 대신 할 사람? 너? 너는? …왜 다 땅을 봐.'], '하기 싫은 역이라는 것을 다들 알고 있었던 것이다.', '놀이는 흐지부지되었다. 집에 가는데 제일 어린 아이가 뒤따라와서 내 옷을 당겼다. "\u2060다음엔 내가 그거 할게. 나 그거 하고 싶었어. 진짜로."', { fx: ['grow:의지', 'grow:성품:0.02'] }]),
    go('again', '늘 하던 대로 {r|을를} 한다', ['다 외운 역이라 어렵지 않았다. 웃을 데서 웃고 넘어질 데서 넘어졌다. 해가 지고 다들 집에서 부르는 소리에 뛰어갔다.', '개울에서 얼굴을 씻었다. 물에 비친 것을 오래 보았다. 물결이 치면 없어졌다가 가라앉으면 도로 나타났다.', { cls: 'ng', fx: ['grow:정신력:0.02'] }]),
  ] },
{ id: 'gate', title: '잔칫집 대문', main: 'n', w: W('lk_b_kid_feast'), prep: c => { who(c, 'h', '잔칫집 하인', { named: false, sex: 'm', age: 39, realm: 0, org: null }); who(c, 'n', '새 신부', { named: false, sex: 'f', age: 18, realm: 0, org: null }); },
  open: ['부잣집 혼례날은 떡이 하늘에서 내려오는 날이다. 아이들이 대문에 몰려갔다. 하인이 하나씩 안으로 들였다. 내 차례에 팔이 내려왔다.', ['h', '', '너는 저리 가 있어라. 경사스러운 날 그 얼굴 보면 신부가 놀란다.'], '다른 아이들은 벌써 떡을 물고 있었다. 고물이 턱에 묻은 것까지 보였다. 하인은 내 뒤의 아이를 들였다. 담장 안쪽에서 누가 훌쩍이는 소리가 났다. 잔칫집에서 날 소리가 아니었다.'],
  opts: () => [
    ck('wall', '담을 돌아가 우는 소리 쪽을 들여다본다', '유연40', ['뒤꼍에서 붉은 옷을 입은 새 신부가 쪼그려 울고 있었다. 나를 보고 놀랐다. 하인의 말이 맞았다. 그런데 놀란 다음에 웃었다.', ['n', '', '너 떡 못 먹었구나? 나도 하루 종일 굶었어.'], '신부는 소매에서 떡을 꺼냈다. 둘이 쪼그려 앉아 먹었다.', ['n', '', '나 신랑 얼굴도 못 봤다? 무섭게 생겼으면 어떡해. 코 크다던데. 얼마나 큰지는 아무도 안 말해 줘. 다들 웃기만 해!'], ['me', '', '무섭게 생긴 사람도 떡 좋아해요.'], ['n', '', '…그건 좀 낫네. 고물 묻었다, 여기.'], { fx: ['grow:유연:0.03', 'grow:풍모', 'rel:아는 사람', 'bond+8'] }], ['기왓장이 미끄러졌다.', ['h', '', '떡 도둑이다! 아까 그놈이다!'], '귀를 잡혀 끌려 나오는데 담 안에서 훌쩍이던 소리가 웃음소리로 바뀌었다. 뜻밖에 기분이 나쁘지 않았다.', { fx: ['hurt:경상', 'grow:의지:0.02'] }], { on: 'n' }),
    go('song', '대문 앞에 서서 큰 소리로 축하 노래를 부른다', ['각설이 할아버지한테 배운 노래였다. 목청은 좋다는 말을 들었다. 마당의 손님들이 하나둘 대문 쪽을 보았다. 하인이 입을 막으려다 주인 영감의 눈짓에 물러섰다.', '떡을 한 광주리 받았다. 혼자 먹기에 많아서 못 들어간 사람이 또 있나 둘러보았다. 셋이 있었다. 절름발이 아이와 거지 남매였다. 넷이 다리 밑에서 배가 터지게 먹었다.', { fx: ['fame+5', 'grow:풍모', 'align+2'] }], { on: 'h' }),
    go('home', '집으로 돌아간다', c => ['뒤에서 풍악이 울렸다. 걸음마다 멀어졌다. 배에서 소리가 났다.', c.mom ? '어머니는 떡은 어쨌느냐고 묻다가 내 얼굴을 보고 말을 멈췄다. 저녁에 쌀을 빻았다. 명절에도 안 하던 떡을 했다. 콩이 드문드문 박힌 떡이었다. 나는 그보다 맛있는 떡을 먹어 본 적이 없다.' : '집에는 식은 밥이 있었다. 물에 말아 먹었다. 밤늦게까지 풍악 소리가 들렸다.', { cls: c.mom ? 'ok' : 'ng', fx: ['grow:의지'] }]),
  ] },
] };
// 얼굴 때문에 쓰는 누명: 못생겨서 도둑, 예뻐서 미움
A.lk_b_kid_hen = { max: 1, ctx: base, happen: [
{ id: 'hen', title: '씨암탉', main: 'n', w: W('lk_b_kid_hen'), prep: c => { who(c, 'n', '이웃집 아주머니', { named: false, sex: 'f', age: 44, realm: 0, org: null }); },
  open: [['n', '', '아까 저 애가 이 앞을 어슬렁거렸어. 생긴 것부터 도둑놈 상이더니.'], '씨암탉이 없어졌다. 아주머니가 울타리 너머로 나를 가리켰고 동네 아낙들이 고개를 끄덕였다. 나는 물동이를 지고 지나갔을 뿐이다. 하루에 네 번 지나간다.', '울타리 밑에 깃털이 흩어져 있었다. 깃털은 한 줄로 이어지다가 수풀 쪽에서 끊겼다. 흙에 뾰족한 자국이 찍혀 있었다. 사람은 저렇게 안 걷는다.'],
  opts: () => [
    ck('track', '물동이를 내려놓고 깃털을 따라간다', '수읽기40', ['아낙들이 웅성거리며 따라왔다. 도망가는지 보려고 온 것이다. 수풀 뒤 언덕에 굴이 있었다. 굴 앞에 닭 다리 하나와 족제비 새끼 셋이 있었다.', '아주머니는 닭 다리를 보고 울었다. 나에게는 아무 말도 하지 않았다. 다음 날 우리 집에 달걀을 세 개 들고 왔다. 하나는 깨져 있었다. 얼굴은 끝까지 안 보고 갔다.', { fx: ['grow:수읽기', 'fame+3', 'align+1'] }], ['자국은 개울에서 끊겼다. 돌아섰더니 아낙들이 팔짱을 끼고 서 있었다.', ['n', '', '거 봐, 숨겨 둔 데 보러 왔지? 내가 뭐랬어. 내가 눈썰미 하나는 있다니까.'], '이틀 뒤에 옆집 닭도 없어졌다. 그날 나는 외가에 있었다. 아무도 나에게 와서 틀렸다고 하지 않았다. 소문만 슬그머니 없어졌다.', { fx: ['grow:의지', 'fame-2'] }]),
    go('ask', '"제가 도둑놈처럼 생겼으면, 도둑은 어떻게 생겼는데요?"', ['아주머니가 입을 벌렸다가 닫았다. 아낙 하나가 킥 하고 웃다가 눈치를 보았다. 누가 저 애가 우리 집 물도 길어다 줬는데, 하고 작게 말했다.', '울던 사람도 말하던 사람도 하나씩 돌아갔다. 나는 물동이를 다시 졌다. 네 번째 물이었다. 울타리 앞을 똑같은 걸음으로 지나갔다. 아주머니가 문 안에서 보고 있었다.', { fx: ['grow:의지', 'grow:풍모:0.02'] }]),
  ] },
{ id: 'ink', title: '깨진 벼루', main: 'b', w: W('lk_a_k_slander'), prep: c => { hun(c); who(c, 'b', '샘내는 동무', { intro: '동무', sex: c.P.sex, age: c.P.age, realm: 0, org: null }); },
  open: [['b', '', '쟤가 그랬어요! 훈장님이 쟤만 예뻐하니까 혼날 일 없는 줄 알아요.'], '훈장이 스승에게서 물려받았다는 벼루가 두 동강 나 있었다. {b}의 손가락이 나를 가리켰다. 손가락 끝에 먹이 묻어 있었다. 아직 마르지 않은 먹이었다.', '훈장은 손가락을 보지 않았다. 나를 보았다. 다른 아이들도 나를 보았다. 이럴 때 사람들이 하는 생각을 나는 안다. 얼굴이 반반하면 속이 어떻다는 그 생각이다. {b}의 눈에 눈물이 고여 있었다.'],
  opts: () => [
    go('take', '"제가 치우겠습니다." 하고 조각을 줍는다', ['했다고도 안 했다고도 하지 않았다. 훈장은 회초리를 들었다가 내렸다. 조각을 주우며 {b}의 옆을 지날 때 손가락 닦으라고 작게 말했다.', '{b|은는} 그날 밤 훈장 댁 마당에 꿇어앉아 있었다고 한다. 이튿날 내 책상에 말린 살구가 한 줌 놓여 있었다. 그 뒤로 {b|은는} 나를 싫어한다고 대놓고 말했다. 뒤에서는 말하지 않았다.', { fx: ['grow:성품', 'bond+8', 'rel:벗'] }], { on: 'b' }),
    ck('hand', '아무 말 없이 내 두 손을 펴 보인다', '정신력40', ['내 손은 깨끗했다. 훈장이 내 손을 보고, 천천히 고개를 돌렸다. 아이들이 하나씩 제 손을 폈다. 마지막에 {b} 혼자 주먹을 쥐고 있었다.', '훈장은 {b}에게 까닭을 물었다.', ['b', '', '저도요! 저도 한 번은 잘했다 소리 듣고 싶었단 말이에요! 그 벼루로 쓰면 잘 써질 줄 알고… 흐어엉, 근데 쟤는 왜 화도 안 내요, 더 얄밉게!'], '훈장이 그 글씨를 가져오게 했다. 콧물이 묻었는데 잘 쓴 글씨였다.', { fx: ['grow:정신력', 'grow:수읽기:0.02'] }], ['손을 펴는데 떨렸다. 떨리는 것을 보고 훈장이 한숨을 쉬었다. 사흘 동안 마당을 쓸었다. {b|이가} 사흘 내내 먼발치에 서 있었다. 빗자루를 들고 서 있었는데 다가오지는 않았다.', { fx: ['grow:정신력:0.02', 'grow:의지'] }], { on: 'b' }),
    go('tell', '"먹 묻은 손은 쟤예요."', ['{b|이가} 손을 등 뒤로 감췄다. 그게 대답이었다. 종아리를 맞는 소리가 안채까지 났다. 나는 잘못한 것이 없었다.', '그런데 그날부터 아무도 내 옆에 앉지 않았다. 맞는 말을 했는데 왜 그런지 몰랐다. 훈장이 벼루 조각을 버리지 않고 이어 붙였다. 물을 부으면 새는 벼루였다. 그것을 그냥 두고 썼다.', { fx: ['bond-10', 'grow:지략:0.02'] }], { on: 'b' }),
  ] },
] };
A.lk_b_kid_blind = { max: 1, ctx: base, happen: [
{ id: 'hand', title: '눈먼 동무', main: 'k', w: () => 1, prep: c => { who(c, 'k', '눈먼 아이', { age: c.P.age, realm: 0, org: null }); },
  open: ['돌다리 세 번째 돌은 흔들린다. 지팡이로 더듬던 아이가 그 돌에 발을 올리려 했다. 네 번째로 바로 뛰라고 소리쳤다. 아이는 뛰었다. 나를 어떻게 믿고 뛰었는지 모르겠다.', ['k', '', '네 목소리 좋다. 너 이 동네 살아? 다른 애들은 나랑 안 놀아.'], '나랑도 안 논다. {k|이가} 웃으면서 내 얼굴 쪽으로 손을 뻗었다. 사람을 만나면 그렇게 안다고 했다. 어떻게 생겼는지를.'],
  opts: () => [
    go('let', '눈을 감고 가만히 있는다', ['손가락이 이마에서 코로, 뺨으로 내려왔다. 남들이 웃는 데마다 잠깐씩 멈췄다. 나는 숨을 참고 있었다.', ['k', '', '산 같다. 우리 동네 뒷산. 오르락내리락해서 재밌어.'], '그게 다였다. {k|은는} 다음 날도 그다음 날도 나를 산이라고 불렀다. 돌다리를 건널 때는 내 소매를 잡았다. 해가 질 때 하늘이 무슨 색인지 물으면 나는 되도록 오래 대답했다.', { fx: ['next:kid_again:13', 'rel:벗', 'bond+20', 'grow:풍모', 'grow:정신력:0.02'] }]),
    go('catch', '손목을 잡고 "나 못생겼어." 하고 먼저 말한다', [['k', '', '못생긴 게 뭔데?'], '말문이 막혔다. 눈이 작고 코가 넓고, 하고 말하다 보니 우스워졌다.', ['k', '', '나도 코 넓어! 만져 봐. 내 거 만져 봐. 넓지? 이겼지?'], '정말 넓었다. 내가 졌다.', '둘이 개울가에서 서로 코 넓이를 재었다. 손가락 두 개하고 반이었다. 내가 이겼다. 이긴 것이 자랑이 된 날은 처음이었다.', { fx: ['next:kid_again:13', 'rel:벗', 'bond+18', 'grow:정신력'] }]),
    go('lie', '한 걸음 물러나며 "바빠, 다음에." 한다', ['{k}의 손이 허공에 잠깐 떠 있다가 내려갔다.', ['k', '', '다음에 언제? 내일? 모레? 나 맨날 여기 있어!'], '대답을 안 했다. 지팡이 소리가 멀어졌다.', '만지고 나면 다른 아이들과 똑같아질 것 같아서 그랬다. 개울에 갈 때마다 세 번째 돌을 밟아 보았다. 언젠가부터 그 돌에 밧줄이 매여 있었다. 흔들리지 않게 내가 맸다. 말은 못 했다.', { cls: 'ng', fx: ['align+1', 'grow:성품:0.01'] }]),
  ] },
] };
// 고운 아이를 데려가려는 사람들: 훔치러 온 자, 사러 온 자
A.lk_kid_lure = { max: 2, gap: 1, ctx: base, happen: [
{ id: 'cart', title: '엿과 수레', main: 'm', w: W('lk_kid_lure'), prep: c => { who(c, 'm', '엿 든 남자', { named: false, sex: 'm', age: 36, realm: 0, org: null }); },
  open: [['m', '', '어쩜, 인형같이 생겼네. 아저씨 수레에 가면 이것보다 더 단 게 잔뜩 있다. 같이 가 볼래?'], '마을 어귀에는 나밖에 없었다. 엿은 진짜 엿이었다. 콩가루까지 묻어 있었다. 사내의 손톱 밑이 까맸다.', '수레 덮개가 한 번 들썩였다. 바람은 없었다. 덮개 밑으로 작은 손이 나왔다가 안으로 끌려 들어갔다. 손목에 붉은 실이 묶여 있었다. 우리 마을 아이는 아니었다. 사내는 내가 그것을 보았는지 살피고 있었다.'],
  opts: () => [
    ck('play', '엿을 받아 들고 "우리 동생도 데려올게요!" 하고 뛴다', '지략40', ['사내의 눈이 반짝했다. 둘이면 값이 두 배라고 생각했을 것이다. 동생은 없었다. 뛰면서 엿을 버렸다. 대장간으로 뛰었다. 우리 마을에서 팔이 제일 굵은 사람이 거기 있다.', '수레 안에는 아이가 넷 있었다. 붉은 실을 묶은 아이는 말을 못 했다. 집에서 묶어 준 것이라고 나중에 손짓으로 말했다. 이레 뒤에 그 아이의 할머니가 걸어서 왔다. 신이 다 해져 있었다.', { fx: ['align+3', 'fame+15', 'grow:지략'] }], ['말이 끝나기 전에 뒷덜미가 잡혔다. 엿이 입에 처박혔다. 수레에 던져지면서 덮개를 할퀴었다. 천이 찢어지고 해가 들어왔다.', '소리를 질렀다. 넷이 같이 질렀다. 밭에서 사람들이 일어섰다. 사내는 수레를 버리고 말만 타고 달아났다. 어머니가 와서 나를 안고 때렸다. 안고 때리고 또 안았다.', { fx: ['hurt:경상', 'grow:의지', 'fame+5'] }]),
    ck('scream', '그 자리에서 목이 터져라 비명을 지른다', '의지35', ['내 목소리가 그렇게 큰 줄 몰랐다. 밭에서 허리를 펴는 사람들이 보였다. 사내가 혀를 차며 수레에 올랐다. 수레가 흙먼지를 일으키며 갔다.', ['me', '', '수레 안에 애들이 있어요! 애들이!'], '장정들이 쫓아갔지만 갈림길에서 놓쳤다. 나는 무사했다. 붉은 실이 자꾸 눈앞에 있었다. 며칠 뒤 관아에 가서 수레바퀴 하나가 새것이었다고 말했다. 그것이라도 말해야 했다.', { fx: ['align+1', 'grow:의지', 'grow:정신력'] }], ['비명이 나오다 말았다. 손바닥이 입을 막았다. 깨물었다. 까만 손톱 밑까지 깨물었다. 놓쳤고, 뛰었다. 입에서 엿 맛과 피 맛이 났다.', { fx: ['hurt:경상', 'grow:순발', 'grow:의지'] }]),
  ] },
{ id: 'price', title: '비단 한 필', main: 'm', w: W('lk_a_k_minmyeo', 'lk_a_k_palace'), prep: c => { const pal2 = c.f === 'lk_a_k_palace'; who(c, 'm', pal2 ? '궁에서 온 내관' : '대갓집 할멈', { named: false, call: pal2 ? '내관' : '할멈', sex: pal2 ? 'm' : 'f', age: pal2 ? 49 : 62, realm: 0, org: null }); },
  open: c => c.f === 'lk_a_k_palace' ? ['목소리가 가는 사람이 마당에 들어와 내 턱을 들어 보았다. 손이 차고 매끄러웠다.', ['m', '', '이리 고운 아이를 흙에 묻어 두다니. 궁에 들이면 집안이 핍니다. 은자는 넉넉히 드리지요.'], '아버지가 갈던 호미를 내려놓았다. 은자를 놓는 소리가 마루에서 묵직하게 났다. 지난겨울 우리 집은 씨앗까지 먹었다. 궁에 들어가는 것이 무슨 뜻인지 나는 잘 몰랐다. 아버지 얼굴을 보고, 돌아오지 못한다는 뜻인 줄만 알았다.'] : ['할멈이 보따리를 풀자 방 안이 환해졌다. 비단이었다.', ['m', '', '우리 댁 도련님 짝으로 미리 데려다 키우겠다는 거요. 쌀도 드리고 빚도 갚아 드리지.'], '어머니의 손이 비단 위에서 멈췄다. 손가락이 터서 비단 올이 걸렸다. 할멈은 도련님 나이가 몇이라고는 하지 않았다. 내가 묻기 전에 어머니가 물었다. 올해 세 살이라고 했다. 가면 나는 세 살배기를 업어 키우는 며느리가 된다.'],
  opts: c => [
    ck('ask', '"저를 사면, 그 사람들은 저한테 무얼 시켜요?"', '풍모40', c => [['m', c.f === 'lk_a_k_palace' ? '내관이 처음으로 내 눈을 똑바로 보았다.' : '할멈이 웃음을 거두었다.', c.f === 'lk_a_k_palace' ? '...나도 여덟 살에 왔다. 그런 건 아무도 말해 주지 않더구나.' : '...밥은 안 굶는다. 그것 하나는 내가 안다. 나도 그렇게 왔으니까.'], '어른들이 다 조용해졌다. 은자와 비단이 갑자기 보기 싫은 물건이 되었다. 손님은 그것을 도로 쌌다. 다 싸지는 않았다. 조금 남겨 놓고 갔다. 까닭은 말하지 않았다.', { fx: ['wealth+1', 'grow:풍모', 'grow:이해:0.02'] }], c => ['어른들 이야기에 끼지 말라는 말이 돌아왔다. 밤새 방 안에서 부모님 목소리가 낮게 났다. 나는 신발을 신고 이불 속에 누워 있었다. 여차하면 달아나려고.', '새벽에 아버지가 이불을 걷어 신발을 벗겨 주었다. "\u2060신발 신고 자는 애가 어디 있냐. 벗어. 아무 데도 안 간다. 돌려보냈어, 다." 그해는 힘들었다. 정말로 힘들었다. 아무도 그 돈 이야기를 하지 않았다.', { fx: ['grow:의지', 'wealth-0.2'] }], { on: 'm' }),
    go('grab', c.f === 'lk_a_k_palace' ? '아버지의 호미를 집어 도로 손에 쥐여 준다' : '비단을 접어 할멈의 보따리에 도로 넣는다', c => [c.f === 'lk_a_k_palace' ? '아버지가 호미를 받아 들고 숫돌에 대려 했다. 손이 떨려 몇 번이나 헛그었다. 날이 서고 나서 아버지가 말했다. "우리 집은 흙에 묻어 두는 집이오."' : '올이 걸린 데는 잘 펴서 넣었다. 어머니가 보고 있다가 나머지를 같이 접었다. "우리 애는 아직 저도 못 업어요." 어머니 목소리가 평소보다 컸다.', '손님이 간 뒤 저녁은 멀건 죽이었다. 식구들이 모두 내 그릇에 한 숟갈씩 덜었다. 나는 그것을 다 먹었다. 먹지 않으면 큰일 날 것 같아서.', { fx: ['grow:성품', 'grow:의지'] }]),
    go('go', '"저 갈게요. 밥값은 할 수 있어요."', c => ['말하고 나서 아무도 움직이지 않았다. 부엌에서 물 끓는 소리만 났다. 아버지가 일어나 나를 때리려고 손을 들었다가 그 손으로 제 얼굴을 덮었다.', ...(c.f === 'lk_a_k_palace' ? ['내관은 은자를 하나씩 도로 집어넣었다.', ['m', '', '얘야, 궁에서는 갈 데 없는 아이만 받는단다. 너는 밥값을 생각하는구나. 그런 애는 석 달이면 우물에서 건져요. 호호, 농담이다.'], '웃는 데는 입뿐이었다.'] : ['할멈이 보따리를 도로 묶었다.', ['m', '', '제 발로 가겠다는 애는 제 발로 돌아와. 내가 이 장사 하루 이틀 하나. 안 사, 안 사. 에이, 다리만 아프네.'], '문을 나서며 쌀자루 하나는 두고 갔다.']), { fx: ['wealth+0.5', 'grow:성품', 'grow:정신력'] }]),
  ] },
{ id: 'troupe', title: '놀이패의 눈', main: 'k', w: W('lk_a_k_troupe'), prep: c => { who(c, 'm', '놀이패 우두머리', { named: false, sex: 'm', age: 47, realm: 0, org: null }); who(c, 'k', '줄 타는 아이', { age: c.P.age, realm: 0, org: null }); },
  open: ['놀이가 끝나고도 나는 가지 못했다. 줄 위를 걷던 아이가 너무 가벼워 보여서였다. 분을 바른 우두머리가 내 앞에 쪼그려 앉았다.', ['m', '', '얼굴이 그림 속 선동 같구나. 우리 패에 들면 날마다 고운 옷 입고 박수 받는다. 부모님께는 쌀을 넉넉히 드리마.'], '뒤에서 줄 타던 {k|이가} 고개를 저었다. 아주 조금 저었다. 가까이서 보니 발목에 묶었다 푼 자국이 겹겹이 있었다.'],
  opts: () => [
    ck('swap', '"쟤처럼 줄도 타요? 한번 올라가 봐도 돼요?"', '유연45', ['세 걸음을 갔다. 네 걸음째에 흔들렸고 {k|이가} 밑에서 손을 들어 주었다. 구경꾼이 다시 모였다. 우두머리가 신이 나서 동전을 걷으러 간 사이에 {k|이가} 입술을 움직이지 않고 말했다.', ['k', '', '밤에 도망갈 거야. 강 건너는 길 어느 쪽이야?'], '눈으로 가리켰다. 이튿날 우두머리가 우리 집 마당까지 와서 독 뚜껑을 다 열었다.', ['m', '', '어디 있어! 그 줄이 얼마짜린 줄 알아? 줄 말고 애! 애도 비싸!'], '나는 모른다고 했다. 강을 건넌 뒤는 정말로 몰랐다.', { fx: ['next:kid_again:12', 'align+3', 'grow:유연', 'rel:은혜 입은 이'] }], ['첫 걸음에 떨어졌다. 우두머리가 얼굴부터 살폈다. 다친 데가 아니라 얼굴을. {k|이가} 와서 내 무릎을 털어 주며 작게 말했다. 가라고.', '갔다. 뛰어서 갔다. 놀이패가 떠나는 날 {k|이가} 짐수레 위에서 나를 보고 고개를 한 번 끄덕였다.', { fx: ['next:kid_again:12', 'hurt:경상', 'grow:수읽기'] }], { on: 'k' }),
    go('no', '{k}의 발목을 보고 "안 가요." 한다', ['우두머리가 내 눈길을 따라갔다가 웃음을 거두었다.', ['m', '', '고운 게 눈치까지 빨라. 아깝네, 아까워. 너 같은 애가 제일 오래 버티는데.'], '칭찬 같지 않았다.', '집에 돌아와 어머니에게 박수 받는 게 좋으냐고 물었다. "\u2060박수? 누가 나한테 쳐 줘야 알지. 야, 한번 쳐 봐라. 어디 보자, 좋은가." 내가 쳤다. 어머니가 웃었다. 놀이패는 가을에도 왔다. 줄 위의 아이는 다른 아이였다.', { fx: ['grow:수읽기', 'grow:의지:0.02'] }]),
  ] },
] };
A.lk_a_k_shrine = { max: 1, ctx: base, happen: [
{ id: 'incense', title: '향을 올리는 아이', main: 'k', w: W('lk_a_k_shrine'), prep: c => { who(c, 'o', '제사를 맡은 노인', { named: false, sex: 'm', age: 72, realm: 0, org: null }); who(c, 'k', '작년에 향 올린 아이', { sex: c.P.sex, age: c.P.age + 1, realm: 0, org: null }); },
  open: [['o', '', '올해 제사에 향을 올릴 아이로 이 아이를 쓰고 싶소. 얼굴이 맑아야 신령님이 반기신다오.'], '집안의 자랑이라고들 했다. 새 옷이 생겼다. 그런데 제사 전날 {k|이가} 우리 집 담 밑에 서 있었다. 작년까지 두 해를 향을 올린 아이다. 지난겨울에 마마를 앓아 얼굴이 얽었다.', ['k', '', '...왼쪽 셋째 돌이 흔들려. 거기서 다들 넘어져. 그거 말해 주려고.']],
  opts: () => [
    go('both', '"같이 하자. 네가 향을 들고 내가 불을 들게."', [['k', '', '나 얼굴이 이런데? 신령님이 도망가면 네가 책임져.'], '노인에게는 내가 말하겠다고 해 놓고 말하지 않았다. 그냥 둘이 섰다. 노인이 우리를 보고 입을 열었다가, 사람들 앞이라 닫았다.', '왼쪽 셋째 돌은 {k|이가} 먼저 밟아 눌러 주었다. 그해는 풍년이 들었다. 신령님이 무엇을 반기셨는지 노인은 해마다 다르게 이야기했다.', { fx: ['rel:벗', 'bond+15', 'align+2', 'fame+5'] }], { on: 'k' }),
    ck('alone', '고맙다고 하고, 셋째 돌을 외워 둔다', '정신력40', ['향로는 뜨겁고 사람은 많았다. 셋째 돌에서 숨을 멈추고 건넜다. 향이 곧게 올라갔다. 다들 신령님이 반기신다고 했다. 내려오면서 사람들 맨 뒤에 선 {k|을를} 보았다. 입 모양으로 잘했다고 했다.', '제사 떡을 두 몫 받아 하나를 {k}네 집에 가져갔다. 받지 않으려고 해서 문 앞에 앉아 같이 먹었다.', { fx: ['fame+10', 'grow:정신력', 'rel:아는 사람'] }], ['셋째 돌은 조심했는데 넷째 돌에서 옷자락을 밟았다. 재가 날렸다. 사람들이 숨을 들이켰다. {k|이가} 뛰어나와 향을 주워 내 손에 도로 쥐여 주었다.', '불길하다고 수군대는 소리가 한 달쯤 갔다. {k|과와} 나는 그 한 달 동안 붙어 다녔다.', { fx: ['fame-3', 'rel:벗', 'bond+8'] }], { on: 'k' }),
  ] },
{ id: 'cake', title: '떡판 옆 반나절', main: 'o', w: W('lk_a_k_ricecake'), prep: c => { who(c, 'o', '떡장수 할멈', { named: false, call: '할멈', sex: 'f', age: 66, realm: 0, org: null }); },
  open: [['o', '', '얘, 반나절만 떡판 옆에 서 있어 주련? 네가 서 있으면 지나가던 사람들이 다 쳐다보겠다. 떡 두 개 주마.'], '서 있기만 하면 된다니 세상에 그런 일도 있었다. 정말로 사람들이 멈췄다. 나를 보고, 떡을 보고, 샀다. 떡판이 반쯤 비었을 때 맞은편의 다른 떡장수가 빈손으로 앉아 있는 것이 보였다. 젖먹이를 업고 있었다. 아침부터 하나도 못 판 것 같았다.'],
  opts: () => [
    ck('sing', '할멈 떡이 다 나갈 때까지 떡 이름을 노래로 부른다', '풍모40', ['콩떡 쑥떡 수수떡. 노래는 할멈이 고쳐 주었다. 점심 전에 떡판이 비었다. 할멈이 약속한 두 개에 하나를 더 얹었다.', '그 하나를 들고 맞은편으로 갔다. 젖먹이 엄마 옆에 서 있었다. 할멈이 눈을 흘겼지만 부르지는 않았다. 해가 기울 때까지 서 있으니 다리가 떡이 되었다.', { fx: ['wealth+0.1', 'grow:풍모', 'align+2', 'skill+5'] }], ['노래가 이상했는지 사람들이 웃기만 하고 갔다. 할멈도 웃느라 떡을 떨어뜨렸다. 떨어진 떡이 내 품삯이 되었다. 털어 먹으니 맛있었다.', { fx: ['wealth+0.03', 'grow:풍모:0.02'] }]),
    go('cross', '떡 두 개를 받고 맞은편 떡판 옆으로 옮겨 선다', ['할멈이 기가 막힌다는 얼굴을 했다. 약속한 반나절은 지났으니 할 말은 없었다. 이번에는 저쪽 떡이 팔렸다. 젖먹이가 내 머리카락을 잡아당겼다.', '다음 장날에 할멈이 저쪽 떡판을 제 옆에 붙여 놓고 나를 불렀다.', ['o', '', '이 배신자야, 이리 와! 여기 가운데! 둘 다 팔아, 이제. 떡 네 개 줄게. 저쪽에서 준 것까지 치면 여덟 개다, 도둑놈아.'], { fx: ['wealth+0.1', 'grow:성품', 'align+2'] }]),
  ] },
] };
})(typeof window !== "undefined" ? window : globalThis);
