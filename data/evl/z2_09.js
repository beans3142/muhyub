// 사건 단위 개편 둘째 묶음 09: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
const off = (id, l) => { for (const h of l.split(' ')) { const x = hap(id, h); if (x) { x.w = () => 0; x.off = 1; } } }, take = (id, h, w) => { const x = hap(id, h); if (x) x.w = w || (() => 1); };
// ───────── 도둑: 합침 ─────────
off('tr_th_r1_poor', 'tr_th_r1_letter'); take('tr_th_r1_poor', 'tr_th_r1_poor');               // 턴 주머니의 주인을 보는 이야기가 둘이라 하나로
off('tr_th_f_legend', 'tr_th_e_story'); take('tr_th_f_legend', 'tr_th_f_legend');              // 이야기꾼이 내 이야기를 하는 일
off('tr_th_r3_bounty', 'tr_th_i_doors'); take('tr_th_r3_bounty', 'tr_th_r3_bounty');           // 이름이 나빠져 쫓기는 일
off('tr_th_rc1', 'tr_th_rc2'); take('tr_th_rc1', 'tr_th_rc1', c => c.src === 'tr_th_rc3' ? 0 : 1); // 밑천을 빌리는 길은 rc1 안으로
// ───────── 지관: 합침 ─────────
off('ts_geo_fraud', 'ts_geo_rainwedding'); take('ts_geo_fraud', 'ts_geo_fraud');               // 내가 고른 날에 비가 와서 찾아오는 일
off('ts_geo_conman', 'ts_geo_fakepupil'); take('ts_geo_conman', 'ts_geo_conman');              // 누가 내 이름을 파는 일
off('ts_geo_heir', 'ts_geo_scholarpupil'); take('ts_geo_heir', 'ts_geo_heir');                 // 제자가 될 아이를 만나는 일
// 합친 사건은 여러 틀이 불러도 한 생에 한 번만
for (const id of ['tr_th_r1_poor', 'tr_th_f_legend', 'tr_th_r3_bounty', 'ts_geo_fraud', 'ts_geo_conman', 'ts_geo_heir']) if (A[id]) A[id].max = 1;
})(typeof window !== 'undefined' ? window : globalThis);
