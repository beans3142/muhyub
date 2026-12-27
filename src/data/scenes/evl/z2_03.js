// 사건 단위 개편 둘째 묶음 03: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// 옛 싸움 길은 초식을 배웠을 때만 열렸다. 새 장면의 [무공] 조건이 대신한다
const free = (id, k) => { const h = hap(id, id); if (!h || !h.opts) return; const f = h.opts; h.opts = c => f(c).map(o => (o.id === k ? Object.assign({}, o, { if: null }) : o)); };
free('h1_lodge', '2'); free('tm_herb_rival', '3');
// 갈래 합침: 한 사건의 두 갈래가 비슷해서 한 갈래만 남긴다
const join = (id, from, to) => { const a = hap(id, from), b = hap(id, to); if (a && b) { a.w = () => 0; b.w = () => 1; } };
join('d4_assembly', 'd5_lecture', 'd4_assembly');
join('d4_book', 'd5_rewrite', 'd4_book');
join('d5_name', 'd5_poor', 'd5_name');
join('h3_noble', 'h4_tribute', 'h3_noble');
// 등장 조건: 단과 나이는 src/data/events/trade_med.js의 틀에 이미 있다. 여기에는 결과 크게 다친 몸으로 못 하는 일만 더한다.
// 철은 적지 않는다: 사건을 고르는 때가 그 해의 첫머리라 여름 일이 영영 안 뜰 수 있다
// 앞일이 불러오는 뒷일(drc_ · hrc_ · hh_ · d3_over 들)은 제때 와야 하므로 결만 적는다
const put = (ids, t) => { for (const k of ids.split(' ')) W[k] = t; };
put('d0_blood d0_burn d0_dose d0_market d1_birth d1_blade d1_month d1_rival d1_regular d1_hand tr_doc_g1b tr_doc_g2b tr_doc_g3b d2_credit d2_dead d2_fire d2_shaman d3_elder d3_fake d3_seekers d3_suit d3_branch d3_patron d4_assembly d4_book d4_cult d4_palace d4_test d5_emperor d5_name d5_rival d5_sold d5_tremble d5_heir d60_child d60_grand df_far dh_cure dh_plaque di_quack dn_blind dp_partner dpz_tang dpz_wife tr_doc_g4b', '결:장사');
put('d3_patron_cost d3_over d4_court_cost dh_proud drc_stall drc_sign drc_old hrc_cave hrc_new hrc_help hh_after hh_owner hh_target hf_seed hp_book hs_glow', '결:장사');
put('d0_beggar d5_last', '결:장사');
put('d0_follow d2_corpse d2_sect dhb_field', '결:장사 나섬');
put('dk_fake dk_ledger dk_night dk_pulse hk_mush hk_rain hk_snake', '결:고을'); 
put('h0_greens h0_wrong hb_g1b hb_g2a hb_g3a hb_g3b hb_branch h2_fake h2_order h2_sect h3_betray h3_noble h4_heir h4_logging h4_master h4_sect h_master_old h_old_knee hf_blight hf_village hfm_student hh_title hp_buyer hp_well h1_kids h1_regular', '결:장사');
put('h0_fog h1_fall h1_lodge h1_poach h2_toll h3_six ha_cliff hb_master hs_beast tm_herb_rival', '결:장사 나섬');
put('h0_rain h2_drought h2_slide', '결:장사');
put('h1_bear', '결:장사 나섬'); put('h4_last', '결:장사');
W['hb_g3b/h3_snow'] = '나섬';
})(typeof window !== 'undefined' ? window : globalThis);
