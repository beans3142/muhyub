// 사건 단위 개편 둘째 묶음 13: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// 같은 단에 오르는 두 이야기(또는 비슷한 두 갈래)를 하나로 모은다. 지는 갈래는 안 뜨고 그 틀은 남은 갈래가 받는다. 관문은 다시 걸 수 있어야 하므로 again을 준다(새 글의 여는 말에 '다시' 판이 있다)
const join = (id, keep, gone) => { const k = hap(id, keep), x = hap(id, gone); if (!k || !x) return; const kw = k.w, xw = x.w; k.w = c => kw(c) || xw(c); x.w = () => 0; };
const gate = (id, keep, gone) => { join(id, keep, gone); const k = hap(id, keep); if (k) k.again = 1; };
gate('tr_fa_g1a', 'stone', 'reed');      // 농부 첫 관문: 묵은 땅을 내 밭으로
gate('tr_fa_g2a', 'hand', 'seed');       // 둘째 관문: 일꾼을 들인다
gate('tr_fa_g3a', 'dike', 'tenant');     // 셋째 관문: 둑을 쌓는다
join('tr_fa_mu_hermit', 'barn', 'hut');  // 쫓기는 무인을 숨겨 줄까
gate('tr_fi_g1a', 'boat', 'storm');      // 어부 첫 관문: 배를 장만한다
gate('tr_fi_g2a', 'two', 'strait');      // 둘째 관문: 둘째 배
gate('tr_fi_g3a', 'shop', 'mullet');     // 셋째 관문: 어물전
gate('tr_hu_g2a', 'bear', 'horn');       // 사냥꾼 둘째 관문: 큰 곰
gate('tr_hu_g3a', 'three', 'white');     // 셋째 관문: 산을 지킨다
gate('to_mi_g1_ten', 'nine', 'trial');   // 무관 첫 관문: 열 사람을 데리고 내려온다
gate('to_mi_g2_bridge', 'bridge', 'drill'); // 둘째 관문: 다리를 막는다
gate('to_mi_g3_fort', 'fort', 'exam');   // 셋째 관문: 산성을 지킨다
gate('to_mi_g4_van', 'river', 'tea');    // 넷째 관문: 강을 먼저 건넌다
})(typeof window !== 'undefined' ? window : globalThis);
