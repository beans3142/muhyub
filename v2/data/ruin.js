// 난리가 지나간 자리(2026-12-28 사용자: 「불타는 거나 부서진 것도 만드는 건 어떰? 십만대산 토벌이나 마을 침략도 있을 거니」). 셈은 v2/engine/world/ruin.js, 그림은 ui/ruinart.js다
// 큰 사건(v2/data/world.js)이 일어난 세계에만 붙는다. 일어나지 않은 난리는 그리지 않는다
//  ev 사건 · fac 불탄 문파 · realm 불탄 산속 나라 · town 싸움이 휩쓴 고을 · vil 그 둘레 마을까지 탔는가 · end 이 일이 있어야 다시 짓는다
(function (G) {
G.RUIN = {
  // 햇수: 불탐은 그해와 이듬해, 폐허는 그 뒤, 다시 짓는 동안에는 새 기둥이 선다
  YEAR: { 불탐: 1, 폐허: 6, 다시: 13 }, TOWN_YEAR: { 불탐: 1, 폐허: 3, 다시: 7 },
  EV: [
    { ev: 'yeolsa_surrender', town: ['turfan'], vil: true },
    { ev: 'war1', town: ['lanzhou'], vil: true },
    { ev: 'kongtong_siege', fac: ['kongtong', 'v2_jincheng'] },
    { ev: 'kunlun_fall', fac: ['kunlun', 'v2_jishi'] },
    { ev: 'tongguan_fall', town: ['tongguan'], vil: true },
    { ev: 'sado_war', town: ['wuchang'], vil: true },
    { ev: 'tianshan_raid', realm: ['tianshan'], fac: ['demon'], end: 'empty_throne' },
    { ev: 'pursuit', town: [], vil: ['lanzhou', 'xining'] },
    { ev: 'night_slain', town: ['luoyang'] },
    { ev: 'night_saved', town: ['luoyang'] },
    { ev: 'yueyang_fall', town: ['yuezhou'], vil: true },
    // 십만대산 토벌은 아직 이야기에 없다. 이 이름으로 사건을 만들면 산이 불탄다
    { ev: 'shiwan_raid', realm: ['shiwan'] },
  ],
  SAY: {
    산문: { 불탐: '산문이 불탔다. 아직 연기가 오른다', 폐허: '전각이 무너진 채로 남아 있다', 다시: '무너진 자리에 새 기둥을 세우고 있다' },
    나라: { 불탐: '토벌대가 지나갔다. 봉우리마다 불길이 오른다', 폐허: '전각은 무너지고 돌계단만 남았다', 다시: '남은 사람들이 돌아와 다시 짓고 있다' },
    고을: { 불탐: '싸움이 휩쓸고 지나가 집이 타고 있다', 폐허: '탄 집이 그대로 남은 골목이 있다', 다시: '탄 자리에 새 집이 들어서고 있다' },
  },
};
})(typeof window !== 'undefined' ? window : globalThis);
