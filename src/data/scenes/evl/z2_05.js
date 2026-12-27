// 사건 단위 개편 둘째 묶음 05: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// 한 사건 안에서 같은 이야기를 두 번 하던 갈래를 하나로 모은다. 지는 갈래는 뜨지 않고, 그 갈래를 부르던 일은 남은 갈래가 받는다. 글과 코드는 그대로 있다
const join = (id, keep, gone, take = true) => { const k = hap(id, keep), x = hap(id, gone); if (!k || !x) return; const kw = k.w, xw = x.w; if (take) k.w = c => kw(c) || xw(c); x.w = () => 0; x.off = 1; };
join('tk_wine', 'jar', 'last');              // 술 취한 노인이 취권을 보여 준다
join('tk_music', 'pond', 'bell');            // 소리로 무공을 하는 여인
join('tk_water_cave', 'light', 'lake');      // 물속 굴
join('tk_herb', 'cliff', 'scent');           // 산에서 찾은 귀한 풀
join('tk_mural', 'dance', 'stele');          // 옛사람이 남긴 무공 그림과 글씨
join('tk_spirit_beast', 'fox', 'nest');      // 잡힌 영물과 장사꾼
join('tr_filial', 'herb', 'elder', false);   // 어머니의 병. 어머니가 곁에 있을 때만 뜬다
join('v2o_monk_rosary', 'silk', 'promise');  // 죽어 가는 사람의 부탁
join('v2p_overheard_salt', 'waiter', 'basket'); // 기억에 안 남는 얼굴
join('pm_namelend', 'bank', 'walk');         // 내 얼굴을 빌려 장사하려는 사람
join('pm_impostor', 'jobs', 'groom');        // 내 이름을 쓰는 사람
join('pm_mediate', 'town', 'ferry');         // 두 패의 싸움을 말린다
join('sd_p_deathbed', 'first', 'letter');    // 늙은 고수의 마지막 비밀
join('sd_t_magistrate', 'cup', 'letter');    // 관아의 부탁
join('sd_t_name_hunter', 'line', 'surrender'); // 나와 겨루려는 사람들
join('tr_beauty', 'gift', 'chief');          // 고운 얼굴 탓에 끌려간다
// 등장 조건: 새 글이 말하는 자리와 사람에 맞춘다
W['pm_impostor/jobs'] = '이름남 주루';       // 별호가 아니라 내 이름을 쓴다. 이야기는 주루에서 벌어진다
W['tk_mural/dance'] = '산 무공';             // 비를 피해 들어간 산속 동굴. 그림 속 동작을 따라 한다
W['v2p_overheard_salt/waiter'] = '주루';
W['sd_t_magistrate/cup'] = '무공';           // 포졸을 가르쳐 달라는 부탁이다
})(typeof window !== 'undefined' ? window : globalThis);
