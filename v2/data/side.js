// 세 편의 땅(2026-12-28 사용자: 마교가 너무 작고 정 사 마 세 편이 안 보인다). 고을마다 누가 쥐었나를 문서에 적힌 대로 놓고, 세계의 큰 사건이 날 때마다 옮긴다.
// 근거: docs/design/world/v2-forces.md 1~3절(성마다 누가 쥐는가, 분타, 부두와 뱃길), v2-sapa.md. 전에는 사건의 글에만 땅이 넘어가고 지도는 그대로였다.
// base 천하의 처음 · step 사건(v2/data/world.js W.BIG의 id)이 나면 take 차지한다, lose 잃는다(그전 주인에게 돌아간다. '*'는 모두)
// 옮기는 셈은 v2/engine/v2.js landSync. 이미 일어난 사건만 보고 셈하므로 앞에 시작한 생에도 맞는다.
(function (G) {
'use strict';
const W = G.V2_WORLD; if (!W) return;
W.LAND = {
  base: {
    demon: ['tianshan', 'kashi', 'bosi', 'liusha', 'xueshan', 'qinghai', 'dunhuang', 'yumen'], // 신강 본산과 신강 분타, 청해 분타. 가욕관 너머는 교의 땅이다(v2-forces.md 1절)
    v2_yeolsa: ['turfan', 'hami', 'huoyan'], // 오아시스 다섯 도시
    sado: ['yuezhou', 'dongting'], tiexue: ['changsha', 'xiangtan', 'xiang', 'hongjiang'], heishui: ['wuchang', 'hankou', 'changjiang', 'shashi'], v2_xuelang: ['chongqing', 'sanxia', 'wanxian', 'jialing'], // 련 총단과 상강, 장강 가운데, 장강 위쪽
    nokrim: ['taihang', 'qixian', 'dabie', 'funiu'], river: ['poyang', 'jingdezhen', 'chaohu', 'ganjiang'], // 산채와 수채가 흩어진 데
    heisha: ['wuhu', 'huangshan', 'tunxi'], v2_guidao: ['baoding'], v2_xuesha: ['datong', 'xuanfu'], v2_wansha: ['duogu', 'puer'], tiejia: ['linqing', 'jining', 'canal'], v2_xueshou: ['guangzhou', 'macau'],
    haisha: ['quanzhou', 'zhangzhou'], mazei: ['mobei', 'menggu', 'helin'], beast: ['nanman', 'miaojiang', 'jiaozhi'],
  },
  step: [
    { on: 'yeolsa_surrender', take: { demon: ['turfan', 'hami', 'huoyan', 'dunhuang', 'yumen', 'mobei'] } }, // 대막 분타
    { on: 'potala_fall', take: { demon: ['xizang', 'lasa'] } }, // 서장 분타
    { on: 'caravan_massacre', take: { demon: ['jiayu', 'zhangye', 'wuwei', 'qilian'] } }, // 교가 쥔 하서회랑
    { on: 'bingung_war', take: { demon: ['hulun', 'helin'] } }, // 빙궁은 바깥 땅을 잃고 궁 안에서 버틴다
    { on: 'war1', take: { demon: ['lanzhou', 'ningxia', 'helan'] } },
    { on: 'war1_alt', take: { demon: ['jiayu', 'zhangye', 'wuwei', 'qilian', 'lanzhou', 'ningxia', 'helan', 'fengxiang', 'yulin'] } },
    { on: 'kongtong_siege', take: { demon: ['kongtong'] } }, { on: 'kunlun_fall', take: { demon: ['kunlun', 'xining'] } },
    { on: 'tongguan_fall', take: { demon: ['tongguan', 'fengxiang', 'yulin', 'changan', 'weishui', 'taibaishan', 'yanan', 'hanzhong'] } },
    { on: 'counter_1526', lose: { demon: ['tongguan', 'changan', 'weishui', 'taibaishan', 'yanan', 'hanzhong'] } },
    { on: 'sado_war', take: { heishui: ['jingzhou', 'yichang'], river: ['nanchang', 'guazhou'], heisha: ['anqing'], v2_xuelang: ['zigong', 'jiading'] } },
    { on: 'tongguan_lost', take: { demon: ['tongguan', 'changan', 'weishui', 'yanan'] } },
    { on: 'sado_truce', lose: { heishui: ['jingzhou', 'yichang'], river: ['nanchang', 'guazhou'], heisha: ['anqing'], v2_xuelang: ['zigong', 'jiading'] } },
    { on: 'tianshan_raid', lose: { demon: '*' }, take: { league: ['tianshan'] } },
    { on: 'truce_alt', lose: { demon: ['tongguan', 'fengxiang', 'yulin', 'changan', 'weishui', 'taibaishan', 'yanan', 'hanzhong', 'lanzhou', 'ningxia', 'helan', 'kongtong', 'kunlun', 'xining'] } },
    { on: 'warring_peak', take: { heishui: ['jingzhou', 'yichang'] } }, { on: 'sapae', take: { sado: ['changde', 'hongjiang'] } },
    { on: 'war2', take: { demon: ['tianshan', 'kashi', 'bosi', 'liusha', 'turfan', 'hami', 'huoyan', 'dunhuang', 'yumen', 'jiayu', 'zhangye', 'wuwei', 'qilian', 'lanzhou', 'ningxia', 'fengxiang', 'changan', 'weishui', 'tongguan', 'hangu'] } },
    { on: 'beimang_truce', lose: { demon: '*' }, take: { demon: ['tianshan', 'kashi', 'bosi', 'liusha'] } },
  ],
};
// 편마다 마을에 서는 것이 다르다(v2/engine/world/land.js A.seed). 그 편이 쥔 고을의 마을에서 더하고 빼는 몫
W.SIDE_HOLD = {
  정: { 무관: 0.05, 소문파: 0.02, 상회: 0, 방회: 0.04, 산채: 0.2 },
  사: { 무관: -0.2, 소문파: -0.26, 상회: 0.04, 방회: 0.32, 산채: 0.42 },
  마: { 무관: -0.6, 소문파: -0.6, 상회: -0.1, 방회: -0.1, 산채: -0.1 },
};
W.SIDE_OWN = { 정: 0, 사: 0.3, 마: 0.75 }; // 고을을 쥔 큰 세력이 직접 쥔 마을의 몫. 교는 마을마다 교당을 세운다
})(typeof window !== 'undefined' ? window : globalThis);
