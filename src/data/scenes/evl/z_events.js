// 사건마다 다시 정한 처리(2026-12-27 사용자: 합칠 것은 합치고, 별로인 것은 백업으로 옮기고, 길게 갈 것은 사이드 스토리로 바꾼다).
// 앞의 src/data/scenes/evl/*.js가 적은 대장을 마지막에 덮는다. 글과 코드는 옛 파일에 그대로 있다. 되살리려면 여기서 그 줄만 지운다.
// 사건마다의 까닭과 조건은 docs/remaining-scenes/events.csv
(function (G) {
'use strict';
const L = G.EV_LEDGER, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// 합침
L.x3_ghost_inn = ['합침', 'cl_haunted_house'];      // 둘 다 숨어 사는 사람이 귀신 흉내를 내는 이야기다
L.sd_sell_daughter = ['합침', 'sd_rigged_dice'];    // 둘 다 빚을 받으러 가서 딸을 넘기느냐 마느냐를 정하는 이야기다
const k = hap('sd_rigged_dice', 'knees'), t = hap('sd_rigged_dice', 'three'), sold = c => c.from === 'sp_gambling_debt' || c.from === 'sd_sell_daughter';
if (k) k.w = c => sold(c) ? 1 : 0; if (t) t.w = c => sold(c) ? 0 : 1;
// 제거(백업)
L.bt_zeal_doubt = ['뺌', '백업: 신앙을 두고 묻고 답하다 끝난다. 무엇을 골라도 달라지는 일이 없다'];
L.sd_daughter_after = ['뺌', '백업: 딸을 배에 태워 판 뒤의 이야기인데 그 앞 사건을 합치면서 부르는 곳이 없어졌다'];
// 사이드 스토리로 전환(src/data/characters/side/pot.js 「빈 솥」)
if (G.SIDE_STORY && G.SIDE_STORY.some(s => s.id === 'pot')) { L.b3_officer_bribe = ['뺌', '전환: 사이드 스토리 「빈 솥」의 첫머리']; L.b3_amnesty = ['뺌', '전환: 사이드 스토리 「빈 솥」의 가운데']; }
if (G.SIDE_STORY && G.SIDE_STORY.some(s => s.id === 'blame')) L.sd_p_framed = ['뺌', '전환: 사이드 스토리 「내 무공을 쓴 살인자」의 첫머리'];
// 메인 줄기로 옮김(src/data/events/arcs_main.js)
if ((G.V2_ARCS || []).some(a => a.id === 'main_flags')) {
  for (const id of ['m_martial_council', 'cl_alliance_demon']) L[id] = ['뺌', '메인: 1516년 총공세 논쟁의 「빈 깃발」'];
  L.t_war_command = ['뺌', '메인: 1514년 굳은 전선의 「솥 씻은 물」']; const fr = hap('s2_sect_war_front', 'front'); if (fr) fr.w = () => 0; // 다른 갈래 「문파 전쟁의 선봉」은 그대로 뜬다
  L.sp_union_call = ['뺌', '메인: 1515년 사도련 전쟁의 「련의 소집」']; L.sp_union_breaks = ['뺌', '메인: 1535년 사도련 분열의 「련이 흩어진 밤」'];
}
if ((G.V2_ARCS || []).some(a => a.id === 'main_tooth')) { // src/data/events/arcs_main2.js
  for (const id of ['ob_demon_captive_hero', 'bt_band_ma_doubt']) L[id] = ['뺌', '메인: 1514년 굳은 전선의 「아픈 이」'];
  L.sp_union_council = ['뺌', '메인: 1517년 도신이 죽은 뒤의 「땅을 나누는 회의」'];
  L.w_demon_chase = ['뺌', '메인: 1517년 추격의 「서른 명이 건넌 개울」'];
  L.to_mi_m5_war = ['뺌', '메인: 1513년 동관 함락의 「닫힌 성문」'];
}
// 사이드 스토리 「가짜 성모」를 겪은 생에는 닮은 단발 사건을 띄우지 않는다. ts_sorc_g4는 방사 성장의 관문이라 그대로 둔다
for (const id of ['ts_mu_saintess', 'ts_sorc_cult']) if (A[id]) { const s0 = A[id].seat; A[id].seat = (P, t) => !(P.flags && P.flags.saint) && (!s0 || s0(P, t)); }
})(typeof window !== 'undefined' ? window : globalThis);
