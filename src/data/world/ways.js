// 길의 자료(2026-12-26 사용자: 이동 방식도 다양하게, 마차 도보 경공, 섞고 도중에 바꾸기). 규칙은 src/engine/world/journey.js, 설계는 docs/design/world/journey.md
(function (G) {
'use strict';
const L = s => s.split(' ');
// 물길. 강은 위에서 아래로 적는다. 내려갈 때 빠르고 거슬러 오를 때 느리다. ice: 얼어서 배가 못 다니는 달
G.WATERWAYS = [
  { n: '장강', k: '강', w: L('min chengdu jiading chongqing fengdu wanxian wushan sanxia yichang shashi yuezhou wuchang hankou changjiang anqing wuhu nanjing guazhou') },
  { n: '장강 어귀', k: '강', w: L('guazhou songjiang') }, { n: '형주 나루', k: '강', w: L('yichang jingzhou yuezhou') },
  { n: '한수', k: '강', w: L('hanzhong hanshui xiangyang wuchang') },
  { n: '운하', k: '운하', w: L('tongzhou cangzhou dezhou linqing jining xuzhou'), ice: [11, 12, 1] }, { n: '운하', k: '운하', w: L('xuzhou hongze huaian yangzhou guazhou suzhou wuzhen hangzhou shaoxing ningbo') }, { n: '태호', k: '운하', w: L('nanjing taihu suzhou') },
  { n: '상강', k: '강', w: L('guilin xiang xiangtan changsha dongting yuezhou') }, { n: '원강', k: '강', w: L('hongjiang changde dongting') },
  { n: '감강', k: '강', w: L('ganzhou ganjiang nanchang poyang anqing') }, { n: '창강', k: '강', w: L('jingdezhen poyang') },
  { n: '주강', k: '강', w: L('guilin foshan guangzhou macau') }, { n: '회수', k: '강', w: L('yingzhou fengyang hongze') },
  { n: '신안강', k: '강', w: L('huizhou tunxi qiantang hangzhou') }, { n: '가릉강', k: '강', w: L('jialing chongqing') },
  { n: '황하', k: '강', w: L('lanzhou ningxia'), ice: [11, 12, 1, 2] }, { n: '위수', k: '강', w: L('fengxiang changan tongguan'), ice: [12, 1] },
  { n: '동해', k: '바다', w: L('dengzhou yancheng songjiang ningbo putuo fuzhou quanzhou zhangzhou chaozhou guangzhou hainan jiaozhi') },
  { n: '발해', k: '바다', w: L('liaodong dengzhou hanyang'), ice: [12, 1] }, { n: '금문 뱃길', k: '바다', w: L('quanzhou jinmen yuegang') }, { n: '바다', k: '바다', w: L('ningbo duima jingdu') }, { n: '바다', k: '바다', w: L('hanyang duima') }, { n: '바다', k: '바다', w: L('jingdu dongying') },
];
// 걸어서 건널 수 없는 곳. 이곳과 이어진 길은 뱃길이다
G.SEA_ONLY = L('hainan putuo jinmen duima jingdu dongying');
// 산이 아니어도 바퀴가 못 지나는 곳
G.ROUGH = L('jianmen niangzi zijing meiling xianxia dajianlu sanxia wushan duanchang guihun duogu xizang lasa xueshan miaojiang nanman wuling');
// 길을 가는 방법. v 걷기를 하나로 본 빠르기, c 거리마다 드는 돈, hire 탈것을 구하는 삯, pain 몸의 고단함, hide 쫓는 사람 눈을 피하는 정도, idle 그달에 몸을 닦고 책을 볼 틈이 줄어드는 정도
G.WAYS = {
  walk:  { n: '걷기', by: '걸어서', v: 1, c: 0.06, hire: 0, pain: 1.2, hide: 0.3, idle: 1, d: '어디로든 간다. 돈이 적게 든다' },
  horse: { n: '말', by: '말을 타고', v: 1.7, c: 0.34, hire: 1, pain: 0.9, hide: 0.12, idle: 1, d: '큰길에서 빠르다. 산에서는 끌고 걷는다' },
  camel: { n: '낙타', by: '낙타를 타고', v: 1.5, c: 0.34, hire: 1, pain: 1, hide: 0.12, idle: 1, d: '모래땅을 건넌다' },
  cart:  { n: '마차', by: '마차로', v: 1.15, c: 0.42, hire: 2, pain: 0.25, hide: 0, idle: 0.7, d: '다친 몸과 노인, 아이도 편히 간다. 산은 못 넘고 눈에 잘 띈다' },
  boat:  { n: '배', by: '배로', v: 1.3, c: 0.15, hire: 0.3, pain: 0.2, hide: 0.45, idle: 0.6, d: '내려갈 때 빠르고 거스를 때 느리다. 날씨를 탄다' },
  cara:  { n: '상단', by: '상단에 끼어', v: 0.85, c: 0.015, hire: 0, wait: 0.4, pain: 1.1, hide: 0.55, idle: 1, d: '밥값이 거의 안 든다. 떠나는 날을 기다리고 큰길로만 간다' },
  light: { n: '경공', by: '경공으로', v: 1.3, c: 0.1, hire: 0, pain: 1, hide: 0.6, idle: 0.85, d: '산도 곧장 넘는다. 내공이 줄고 멀리는 못 간다' },
};
// 길 위의 한 줄. {at}은 지금 지나는 고을
G.WAY_LINES = {
  강: ['{at}에서 배를 탔다. 이틀을 앉아서 갔다.', '{at}의 뱃사공은 물살이 세다며 저녁까지 배를 띄우지 않았다.', '{at}을 지나는 배 안에서 소금 장수가 제 고향 자랑을 했다. 물이 맑다는 것 하나뿐이었다.'],
  운하: ['{at}의 갑문 앞에 배가 열 척 넘게 밀려 있었다. 뱃사람들은 솥부터 걸었다.', '{at}까지 인부들이 둑을 따라 배를 끌었다. 배에 앉아 있기가 미안했다.'],
  바다: ['{at} 앞바다에서 사흘을 토했다. 나흘째에는 배가 고팠다.', '{at}에 배를 대고 바람이 바뀌기를 기다렸다. 선주는 하늘만 보고 있었다.'],
  cart: ['{at}까지 마차에서 책을 한 권 다 읽었다. 글자가 내내 흔들렸다.', '{at}의 길은 바큇자국이 깊었다. 마부가 두 번 내려 바퀴를 밀었다.'],
  cara: ['{at}에서 상단 사람들과 짐을 내렸다. 저녁은 소금국에 만두였다.', '상단은 {at}에서 하루를 더 묵었다. 노새 한 마리가 일어나지 않았다.'],
  light: ['{at}의 산등성이를 넘었다. 아래 길에서 지게를 진 사람이 고개를 들었다가 다시 걸었다.', '{at}에 닿자마자 물부터 찾았다. 하룻밤을 자도 다리가 풀리지 않았다.'],
  camel: ['{at}의 밤은 추웠다. 낙타 옆에 등을 붙이고 잤다.', '{at}까지 물주머니를 하루에 몇 모금씩 나누어 마셨다.'],
};
// 도중에 탈것을 버리게 되는 일. 이어서 남은 길을 무엇으로 가는지 붙는다
G.WAY_SNAGS = {
  horse: '{at}에서 말이 앞발을 절었다. 말은 마방에 맡겼다.', camel: '{at}에서 낙타가 주저앉아 일어나지 않았다. 주인에게 돌려보냈다.', cart: '{at}을 지나다 마차 바퀴 축이 부러졌다. 고치는 데 보름이 걸린다고 했다.',
  물: '{at}에서 큰물이 났다. 나루의 배는 모두 뭍에 올려져 있었다.', 얼음: '{at}의 물이 얼어 배가 더 가지 못했다.', cara: '{at}에서 상단이 다른 고을로 길을 바꾸었다. 짐을 챙겨 나왔다.', 몸: '{at}에 닿으니 상처가 다시 벌어져 있었다.',
};
})(typeof window !== 'undefined' ? window : globalThis);
