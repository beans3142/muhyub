// 사건 단위 개편 둘째 묶음 12: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
const off = (id, l) => { for (const h of l.split(' ')) { const x = hap(id, h); if (x) { x.w = () => 0; x.off = 1; } } }, take = (id, h, w) => { const x = hap(id, h); if (x) x.w = w; };
// 옛 선택지가 깃발(c.F)과 겪은 일(c.did)을 읽는 장면. 그 둘이 없는 처지(점검 도구)에서도 멈추지 않게 한다
const safe = (id, h) => { const x = hap(id, h); if (!x) return; for (const k of ['open', 'opts']) { const f = x[k]; if (typeof f === 'function') x[k] = c => { if (!c.F) c.F = () => false; if (!c.did) c.did = () => false; return f(c); }; } };
safe('tr_doc_last', 'book'); safe('to_eu_m2_adopt', 'home'); safe('to_eu_m4_shrine', 'old'); safe('to_eu_m5_last', 'burn'); safe('to_eu_vt1', 'count');
// 합침: 같은 자리로 드는 이야기 둘 가운데 새로 쓴 하나가 모두 받는다. 옛 갈래로 오던 사건(en_ar_debt 들)도 남은 갈래가 받는다
for (const [id, old, h] of [['en_ar_voice', 'debt', 'rain'], ['en_hb_oldman', 'dose', 'back'], ['en_fs_furnace', 'pill', 'fire'], ['en_ge_grave', 'flood', 'water'], ['en_tr_rope', 'barn', 'rope'], ['en_mu_sick', 'door', 'drum']]) { off(id, old); take(id, h, () => 8); }
off('to_eu_m3_tax', 'army');                                                      // 먼 고을에 나가 보니 이미 가난했다는 이야기가 mine과 같다(품계도 같다)
off('to_eu_m4_depot', 'general'); take('to_eu_m4_depot', 'both', c => c.rung >= 4 && !c.F('ev_rest') ? 8 : 0); // 힘을 하나 더 쥘지 묻는 이야기 둘을 하나로. 두 품계를 다 받는다
off('to_eu_m5_regent', 'pearl');                                                  // 내 앞에 줄 서는 선물 이야기는 hand의 선물 길로 넣었다
// 등장 조건: 새로 쓴 글의 자리에 맞춘다. 나이·품계·깃발은 각 갈래에 이미 있다. 환관은 궁 안이 제자리라 적지 않는다(밖 꼬리표를 달면 오히려 안 뜬다)
Object.assign(W, { 'en_ge_grave': '결:고을 밖', 'en_tr_rope': '결:고을 밖', 'en_mu_sick': '결:고을 밖' });
for (const k of 'tr_art_branch tr_art_g1 tr_art_g2 tr_art_g3 tr_art_g4 tr_art_heir tr_art_last tr_art_master tr_art_song tr_sm_ar_test tr_sm_hi_general tr_sm_lo_hand tr_sm_mu_sect tr_sm_mu_wounded tr_sm_r0_senior tr_sm_r1_neighbor tr_sm_re1 tr_mu_branch tr_mu_g1 tr_mu_g2 tr_mu_g3 tr_mu_heir2 tr_mu_last tr_mu_soul tr_fs_branch tr_fs_charm tr_fs_g1 tr_fs_g2 tr_fs_g3 tr_fs_heir tr_fs_last tr_fs_master tr_mer_branch tr_mer_g1 tr_mer_g2 tr_mer_g3 tr_mer_g4 tr_mer_heir tr_mer_last tr_mer_master tr_mer_silk tr_doc_branch tr_doc_g1 tr_doc_g2 tr_doc_g3 tr_doc_g4 tr_doc_heir tr_doc_last tr_doc_master tr_doc_needle tr_cr_a60_last tr_cr_hi_temple tr_cr_lo_collapse tr_cr_me1 tr_cr_mu_hidden tr_cr_r0_saw tr_cr_r1_door tr_cr_re1'.split(' ')) W[k] = '결:장사';
})(typeof window !== 'undefined' ? window : globalThis);
