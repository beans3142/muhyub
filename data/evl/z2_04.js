// 사건 단위 개편 둘째 묶음 04: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
const off = (id, l) => { for (const h of l.split(' ')) { const x = hap(id, h); if (x) { x.w = () => 0; x.off = 1; } } };

// ---------- 합침 ----------
Object.assign(L, {
  ts_t_hi_festival: ['합침', 'ts_t_hi_manor'], // 부잣집에서 큰 판을 통째로 맡는 일
  ts_t_hi_title: ['합침', 'ts_t_fm_copy'],     // 이름난 뒤 다른 광대와 얽히는 일
  ts_t_r_oldvisit: ['합침', 'ts_t_heir'],      // 아이가 배우러 오는 일. heir가 나이 여든까지 뜬다
  ts_a_ar_guest: ['합침', 'ts_a_mw_draft'],    // 연회에서 취한 무인. 무공으로 막는 길은 mw_draft에 있다
});
// 한 사건 안에서 접은 갈래
off('ts_t_heir', 'ts_t_fm_seeker'); off('ts_t_br_rope1', 'ts_t_br_rope2'); off('ts_t_br_satire1', 'ts_t_br_satire2');

// ---------- 등장 조건: 나이·단·깃발은 옛 틀에 그대로 있고 여기서는 자리만 정한다 ----------
// 장터와 길과 남의 집에서 벌어지는 일. 폐관·옥살이·산문 안에서는 뜨지 않는다
for (const id of ('ts_t_master ts_t_g1_first ts_t_g1_rain ts_t_g2_fall ts_t_g2_own ts_t_g3_capital ts_t_g3_play ts_t_r0_fall ts_t_r0_laugh ts_t_r0_stones ts_t_r0_winter ts_t_pp_rival ts_t_mw_fugitive ts_t_r1_poach ts_t_r1_shaman ts_t_r1_witness ts_t_mw_toll ts_t_pp_village ts_t_lo_rope ts_t_lo_plague ts_t_hi_manor ts_t_branch ts_t_heir ts_t_pp_partner ts_t_lo_hunger ts_t_lo_thief ts_t_lo_burn ts_t_lo_frame ts_t_r_settle ts_t_fm_copy ts_t_lo_satire ts_t_mw_sect ts_t_hi_birthday ts_t_lo_pride ts_t_pp_maskheir ts_t_fm_invite ts_t_r4_lasttour ts_t_hi_palace ts_t_r4_script ts_t_r4_young ts_t_r_grave ts_t_r_kids ts_t_r_knees ts_t_pp_parents ts_t_last ts_t_in_den ts_t_in_job ts_t_br_mask1 ts_t_br_rope1 ts_t_br_satire1 ts_t_up_ground '
  + 'ts_a_g1_standin ts_a_g2_teahouse ts_a_g3_plum ts_a_g4_envoy ts_a_r0_broken ts_a_r0_cup ts_a_r0_firstpay ts_a_r0_senior ts_a_r0_voice ts_a_r1_keep ts_a_r1_ledger ts_a_pp_regular ts_a_lo_spill ts_a_mw_draft ts_a_pp_partner ts_a_lo_debt ts_a_lo_famine ts_a_lo_fire ts_a_lo_rumor ts_a_lo_favor ts_a_fm_fake ts_a_fm_seeker ts_a_hi_song ts_a_hi_wedding ts_a_hi_patron ts_a_pp_master ts_a_mw_poison ts_a_br_dance1 ts_a_br_dance2 ts_a_br_qin1 ts_a_br_qin2 ts_a_br_song1 ts_a_r_fading ts_a_r_oldstage ts_a_fm_portrait ts_a_hi_favor ts_a_hi_poet ts_a_lo_voice ts_a_lo_pride ts_a_pp_heirname ts_a_fm_tour ts_a_hi_price ts_a_mw_summon ts_a_r4_archive ts_a_r5_deaf ts_a_r5_book ts_a_r5_challenger ts_a_r5_folk ts_a_r5_last ts_a_pp_family ts_a_pp_oldguest ts_a_in_black ts_a_in_shunned ts_a_up_line').split(' ')) W[id] = '결:장사 밖';
// 무공이 있어야 말이 되는 일
W.ts_t_ar_knife = W.ts_a_ar_voice = '결:장사 밖 무공'; W['ts_t_br_rope1/ts_t_ar_light'] = '무공';
// 강 위에 줄을 매는 일은 물가 고을에서만
W['ts_t_br_rope1/ts_t_br_rope1'] = '물';
})(typeof window !== 'undefined' ? window : globalThis);
