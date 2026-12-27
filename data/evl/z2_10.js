// 사건 단위 개편 둘째 묶음 10: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// ---------- 합침 ----------
L.qy_cliff = ['합침', 'qy_cave_art']; // 둘 다 산속 굴에서 먼저 죽은 사람이 남긴 무공을 만난다. 유골과 유언은 qy_cave_art/wall의 길로 옮겼다
W.qy_cliff = '밖 산 나섬 무공'; // 합친 장면이 칼자국을 읽는 이야기라 무공을 아는 사람에게만 온다
// ---------- 등장 조건 ----------
W.hd_exposed = '밖 !이름남';          // 고을에서 겁 많은 장사치로 살고 있다는 이야기다. 이미 이름난 사람은 숨길 것이 없다
W.st_betrayal = '결:칼 밖';           // 둘이 걷던 밤길
W['st_revenge/ankle'] = '밖 나섬';    // 길 가운데서 기다린 원수
W.qy_misread = '밖 무공';             // 비를 피해 들어간 헌책방
W.qy_hermit = '밖 물';                // 나룻배 위
W.lv_elope = '밖 홀몸';               // 새벽 나루로 가는 길
W.fm_parent_sick = '결:집안 집'; W.fm_sibling_trouble = '결:집안 집'; // 앓는 방의 약그릇, 뒷문을 두드리는 형제
W.ms_library = '결:소속 산문 안';     // 문파 안의 책방
for (const id of ['c_cook_contest', 'c_scholar_poem', 'c_thief_big', 'c_thief_chase', 'c_troupe_noble', 'c_troupe_tour']) W[id] = '결:장사 밖'; // 저잣거리와 남의 집에서 벌어진다
W.c_geo_tomb = '결:장사 밖 나섬';     // 묏자리를 보러 골짜기를 걷는다
})(typeof window !== 'undefined' ? window : globalThis);
