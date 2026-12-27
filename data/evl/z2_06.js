// 사건 단위 개편 둘째 묶음 06: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// ---------- 합침 ----------
// 같은 생업에 같은 이야기가 둘씩 있던 것을 한쪽으로 모은다. 갈래의 from에 옛 이름을 넣어야 합친 쪽에서 뜬다
const join = (old, to, h) => { L[old] = ['합침', to]; const x = hap(to, h); if (x && x.from && !x.from.includes(old)) x.from.push(old); };
join('cb_artist_forge', 'j4_artist_forgery', 'seal');     // 둘 다 남의 그림을 똑같이 그려 달라는 부탁
join('cb_doctor_poison', 'j4_doctor_noble', 'dregs');     // 둘 다 큰 집안에서 오래 먹인 독
join('cb_geo_grave', 'j4_geo_cursed_grave', 'water');     // 둘 다 집안이 기운 것을 묏자리 탓으로 돌리는 가주
// ---------- 갈래 닫기 ----------
{ const h = hap('p12_cliff', 'cut'); if (h) h.w = () => 0; } // 약초꾼 때문에 벼랑을 내려가는 같은 이야기. 약값 갈래(sister)만 남긴다
// ---------- 등장 조건 ----------
Object.assign(W, {
  // 바깥에서 겪는 일
  'p12_blood_altar': '밖 나섬', 'p12_demon_whisper': '밖 무공', 'p12_fake_book': '밖', 'p12_interest/lead': '밖',
  'p12_copy/sand': '밖 물', 'p12_return_sword/guard': '밖', 'p12_rival_tea/finger': '밖',
  // 물가라는 조건이 불난 성과 산길 갈래까지 막고 있었다
  'p12_flood_orphan': '밖', 'p12_flood_orphan/jade': '물', 'p12_flood_orphan/fire': '나섬', 'p12_flood_orphan/five': '',
  // 내 집에서 겪는 일
  'p12_rival_tea/sword': '집 무공', 'p12_oath_wine': '결:벗 집', 'p12_elder_letter': '결:세력 집', 'p12_father_blade': '결:집안 집', 'p12_rice/jar': '결:집안 집', 'p12_inherit': '결:집안 집',
  // 산문 앞에서 벌어지는 일인데 밖에 있어야 뜨던 것
  's4_teacher_secret_child': '스승남자', 's4_teacher_secret_child/well': '밖', 's4_teacher_secret_child/face': '산문',
  // 내 집단 안에서 겪는 일
  'v2s_branch_spar': '안', 'v2s_cave_duel': '안 무공', 'v2s_junior_brawl': '안', 'v2s_sacred_flame_witness': '안', 'v2s_salt_marriage': '안', 'v2s_stolen_merit': '안', 'v2s_troops_below': '안', 'v2s_woodpile': '안',
  // 생업에서 겪는 일. 땅까지 묶으면 너무 드물어서, 글에 꼭 있어야 하는 것만 단다
  'j4_fisher_pearl': '바다', 'j4_herb_ginseng': '밖 나섬', 'j4_hunter_poacher': '밖', 'j4_farm_boundary': '집', 'j4_geo_cursed_grave': '밖', 'j4_troupe_tightrope': '밖 나섬',
  'j4_military_deserter': '밖 나섬', 'j4_doctor_noble/dregs': '밖', 'j4_thief_wrong_house': '밖',
  'cb_herb_cliff': '밖 나섬', 'cb_geo_city': '밖', 'cb_doctor_plague': '밖', 'cb_herb_buyer': '밖', 'cb_troupe_lord': '밖', 'cb_artist_patron': '밖', 'cb_thief_caught': '밖',
});
})(typeof window !== 'undefined' ? window : globalThis);
