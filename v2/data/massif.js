// 산줄기와 산속의 나라(2026-12-28 사용자: 「십만대산 크기가 너무 작은 거 아님?」「위상에 맞게 크기 반영」「단일보다는 하나의 국가에 가깝게」).
// 산 고을은 그림 한 장이 아니라 땅의 크기로 선다. 그림은 ui/massif.js가 그린다
//  RANGE  산 고을마다 [가로 반지름, 세로 반지름, 봉우리 높이]. 단위는 지도의 자다. 적지 않은 산은 작은 산(SMALL)이다. 이웃 고을을 덮지 않게 그릴 때 줄인다
//  REALM  산속의 나라의 터(r)와 높이(h). 산과 궁과 마을의 짜임은 v2/data/peaks.js에 한 장으로 그려 둔다
//         after: 그 큰 사건이 지나면 무너진 터가 된다. later: 그 사건이 지난 뒤의 본단 이름
// 천산의 짜임은 docs/design/world/v2-forces.md 2절(네 궁과 여덟 각, 스물네 당과 스물네 단)을 따른다
(function (G) {
const X = G.MASSIF = {};
X.SMALL = [5, 3.6, 3.2];
X.RANGE = {
  kunlun: [15, 9, 6.4], qilian: [13, 7, 5.6], changbai: [13, 9, 6], taihang: [11, 8, 5], xueshan: [13, 9, 6.6], taibaishan: [10, 6, 5.6], yanshan: [10, 6, 4.4], luliang: [9, 6, 4.2], helan: [9, 6, 4.6], daba: [10, 6, 4.6], shennong: [9, 6, 4.8], dabie: [9, 6, 4], wuling: [9, 6, 4.6], funiu: [8, 5, 4],
  taishan: [9, 6, 6], huashan: [8, 5.6, 6.2], hengshanS: [8, 5.4, 4.8], hengshanN: [8, 5.4, 5], songshan: [8, 5.4, 4.8], emei: [9, 6, 6], wudang: [9, 6, 5.6], qingcheng: [7, 5, 4.4], zhongnan: [8, 5, 4.8], diancang: [9, 6, 5.2], kongtong: [7, 5, 4.4], wutai: [7, 5, 4.6], huangshan: [8, 5.4, 5.4], wuyi: [8, 5.4, 4.4], longhu: [7, 5, 4],
};
X.REALM = {
  tianshan: { r: [25, 16], h: 6.6, own: 'demon', after: 'tianshan_raid' },
  shiwan: { r: [29, 21], h: 7.4, later: '마교 본단' },
};
// 세력의 위상: 다섯 단계. 다섯은 천하를 가르는 곳이다. 적지 않은 곳은 LIFE.EST.rank(소, 중, 대)를 따른다
X.TOP = { demon: 5, shaolin: 5, wudang: 5, league: 5, sado: 5, huashan: 4, gaibang: 4, namgung: 4, tang: 4, zhuge: 4, peng: 4, murong: 4, emei: 4, kunlun: 4, blood: 4, mingjiao: 4, potala: 4, bingung: 4, beast: 4, v2_yeolsa: 4, dongchang: 4, nokrim: 4, river: 4 };
})(typeof window !== 'undefined' ? window : globalThis);
