// 사건 단위 개편 둘째 묶음 14: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// 옛 선택지가 깃발(c.F)과 겪은 일(c.did)을 읽는 장면. 그 둘이 없는 처지(점검 도구)에서도 멈추지 않게 한다
const safe = (id, l) => { for (const h of l.split(' ')) { const x = hap(id, h); if (!x) continue; for (const k of ['open', 'opts']) { const f = x[k]; if (typeof f === 'function') x[k] = c => { if (!c.F) c.F = () => false; if (!c.did) c.did = () => false; return f(c); }; } } };
safe('tr_sm_ar1', 'armor'); safe('tr_cr_bu1', 'snow'); safe('tr_cr_fu1', 'red twelve'); safe('tr_cr_me1', 'lock thief doll');
// 합침: 망한 뒤 옛 손님이 찾아오는 이야기를 같은 사건의 새로 쓴 갈래가 받는다. 옛 틀(tr_sm_re2, tr_cr_re2)로 오던 때도 남은 갈래가 뜬다
const join = (id, keep, gone) => { const k = hap(id, keep), x = hap(id, gone); if (!k || !x) return; const kw = k.w || (() => 1), xw = x.w || (() => 1); k.w = c => kw(c) || xw(c); x.w = () => 0; };
join('tr_sm_re1', 'hearth', 'son');
join('tr_cr_re1', 'bench', 'old');
// 등장 조건: 생업 일은 결을 장사로 맞춘다. 나이 · 단 · 깃발 · 악명은 각 갈래와 사건 틀에 이미 있다. 묶음 12가 먼저 적은 사건은 그대로 둔다
for (const k of 'to_eu_m4_memorial to_mi_a_drill to_mi_cs1 to_mi_f_tale to_mi_g2_bridge to_mi_h_head to_mi_m3_overseer to_mi_m5_retire to_mi_m5_suspicion to_mi_re1 to_sc_a_manual to_sc_branch to_sc_cl1 to_sc_f_poem to_sc_fa1 to_sc_g4_memorial to_sc_g5_border to_sc_h_return to_sc_l_eyes to_sc_lo1 to_sc_m0_poor to_sc_m0_rival to_sc_m1_cheat to_sc_m1_tutor to_sc_m2_land to_sc_m2_road to_sc_m3_county to_sc_m3_flood to_sc_m4_envoy to_sc_m4_exile to_sc_m4_faction to_sc_m4_pupil to_sc_m5_exam to_sc_m5_treasury to_sc_m6_famine to_sc_m6_remonstrate to_sc_m6_retire to_sc_m6_rivals to_sc_o_academy to_sc_p_master to_sc_re1 tr_cr_a60_last tr_cr_ar_trap tr_cr_branch tr_cr_bu1 tr_cr_fu1 tr_cr_g1a tr_cr_g2a tr_cr_g3a tr_cr_g4a tr_cr_heir tr_cr_hi_temple tr_cr_lo_collapse tr_cr_master tr_cr_me1 tr_cr_mu_hidden tr_cr_old_master tr_cr_r0_saw tr_cr_r1_door tr_cr_re1 tr_fa_a40_son tr_fa_heir tr_fa_hi_award tr_fa_lo_drought tr_fa_mu_hermit tr_fa_r0_rent tr_fa_re1 tr_fi_de1 tr_fi_fe1 tr_fi_hi_title tr_fi_lo_envy tr_fi_mu_drowned tr_fi_r0_share tr_hu_be1 tr_hu_fu1 tr_hu_gu1 tr_hu_hi_lord tr_hu_lo_maul tr_hu_r0_beat tr_hu_re1 tr_sm_a60_last tr_sm_ar1 tr_sm_ar_test tr_sm_bl1 tr_sm_branch tr_sm_fa1 tr_sm_g1a tr_sm_g2a tr_sm_g3a tr_sm_g4a tr_sm_heir tr_sm_hi_general tr_sm_lo_crack tr_sm_lo_fire tr_sm_lo_hand tr_sm_master tr_sm_mu_sect tr_sm_mu_wounded tr_sm_old_master tr_sm_r0_senior tr_sm_r1_neighbor tr_sm_re1'.split(' ')) if (!W[k]) W[k] = '결:장사';
W['tr_sm_ar_test/grip'] = '무공'; // 만든 칼로 초식을 해 보는 이야기라 무공을 익힌 사람에게만
})(typeof window !== 'undefined' ? window : globalThis);
