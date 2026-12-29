// 판세(2026-12-29). 세 세력이 어디를 노리고 고을이 어떤 단계를 밟는지의 표. 엔진: v2/engine/world/front.js. 규칙: docs/rules/force.md, docs/rules/town.md. 설계: docs/design/world/war-minds.md
//  AIM   노리는 판. by 노리는 쪽 · on 이 사건이 난 뒤로 노린다 · war 이 사건 전에는 스며들기만 한다 · off 이 사건이 나면 접는다 · towns 고을(적힌 차례가 값이다. 이름 뒤에 :세력을 적으면 그 세력이 쥔다)
//  GATE  큰 사건이 나는 조건. test(판세) · wait 몇 철까지 기다리는가. 끝내 차지 않으면 그 사건은 나지 않는다
//  MIND  정하는 사람. adv 군사, head 수장. with 군사가 있을 때 · alone 없을 때의 버릇: siege 길을 끊는 쪽 · rush 바로 치는 쪽 · open 문을 열게 하는 솜씨 · waste 한 번 칠 때 잃는 힘
//  WORD  단계마다 보이는 것. 가까운 곳(near)과 먼 곳(far)이 다르다. {p} 고을 {v} 마을. 땅의 갈래(사막 물 산 들)마다 걸리는 것이 다르다
(function (G) {
'use strict';
const F = G.FRONT = {};
F.STAGE = ['스며듦', '흔들림', '에워쌈', '넘어감', '눌러앉음', '되찾음'];
F.AIM = [
  { id: 'hexi', n: '하서회랑', by: 'demon', on: 'yeolsa_surrender', war: ['war1', 'war1_alt'], towns: ['jiayu', 'zhangye', 'qilian', 'wuwei'] },
  { id: 'longyou', n: '난주와 서녕', by: 'demon', on: 'turn_east', war: ['war1', 'war1_alt'], towns: ['lanzhou', 'xining', 'ningxia', 'helan'] },
  { id: 'shaanxi', n: '섬서', by: 'demon', on: 'war1', late: 2, towns: ['fengxiang', 'weishui', 'changan', 'taibaishan', 'yulin', 'yanan', 'hanzhong'] },
  { id: 'river', n: '장강', by: 'sado', on: 'war1', war: ['sado_war'], off: 'sado_truce', towns: ['jingzhou:heishui', 'yichang:heishui', 'nanchang:river', 'guazhou:river', 'anqing:heisha', 'zigong:v2_xuelang', 'jiading:v2_xuelang'] },
  { id: 'second', n: '서쪽 길', by: 'demon', on: 'night_out', off: 'fall_out', towns: ['tianshan', 'kashi', 'bosi', 'liusha', 'turfan', 'hami', 'huoyan', 'dunhuang', 'yumen', 'jiayu', 'zhangye', 'wuwei', 'qilian', 'lanzhou', 'ningxia', 'fengxiang', 'weishui', 'changan', 'tongguan', 'hangu'] },
];
// 큰 사건이 곧 그 고을의 함락인 것, 그리고 옛 임자가 한꺼번에 돌아오는 것
F.FALL = { kongtong_siege: ['kongtong'], kunlun_fall: ['kunlun'], tongguan_fall: ['tongguan'], tongguan_lost: ['tongguan'] };
F.BACK = { counter_1526: ['tongguan', 'changan', 'weishui', 'taibaishan', 'yanan', 'hanzhong'], tianshan_raid: '*demon', truce_alt: '*demon', rout: '*demon', end_both: '*demon', end_demon: '*demon', end_headless: '*demon', end_turned: '*demon', sado_truce: '*sado' };
F.CLEAR = { counter_1526: ['tongguan'], sado_truce: 1 };
F.GATE = {
  war1: { wait: 8, why: '하서회랑에 발판이 없다', test: f => f.count('hexi', 1) >= 3 },
  kongtong_siege: { wait: 10, why: '난주가 버틴다', test: f => f.owns('lanzhou') || f.owns('wuwei') && f.owns('ningxia') },
  kunlun_fall: { wait: 10, why: '서녕이 버틴다', test: f => f.owns('xining') || f.owns('wuwei') && f.owns('zhangye') },
  tongguan_fall: { wait: 8, why: '장안으로 가는 길이 막혔다', test: f => f.owns('fengxiang') && (f.owns('changan') || f.owns('weishui')) },
  counter_1526: { wait: 4, why: '맹이 군사를 내지 못한다', test: f => f.owns('tongguan') },
  sado_war: { wait: 4, why: '밀약이 드러나 련이 나서지 못한다', test: f => !f.X.pactOut },
};
F.MIND = {
  demon: { adv: ['신도겸'], van: ['하후원평'],
    with: { siege: 1, rush: 0.4, open: 0.62, waste: 0.6 }, alone: { siege: 0.3, rush: 1.4, open: 0.3, waste: 1.5 } },
  sado: { adv: ['공손척'], van: ['뇌천붕'], with: { siege: 0.8, rush: 0.5, open: 0.5, waste: 0.8 }, alone: { siege: 0.4, rush: 1.2, open: 0.3, waste: 1.4 } },
  league: { adv: ['제갈용'], van: ['남궁위'], with: { see: 0.8 }, alone: { see: 0.35 } },
};
// 세계마다 다르게 서는 형편. p 저절로 그렇게 될 몫(내가 한 일이 여기에 보태진다) · on 정해지는 때 · why 까닭
F.TURN = {
  union: { on: 'war1', p: 0.16, by: '적일현', why: '하서와 난주의 작은 문파들이 서로 사람을 보내기로 했다', no: '작은 문파들이 저마다 제 문만 지키기로 했다' },
  merit: { on: 'war1', p: 0.2, by: '제갈용', why: '서북 군단의 머리를 실력으로 정했다', no: '화산과 종남이 서북 군단의 머리 자리를 두고 다투었다' },
  pactOut: { on: 'counter_1526', p: 0.08, by: '석진', why: '무창의 밀약이 드러나 사도련이 발을 뺐다', no: '무창의 밀약을 아는 사람이 입을 닫았다' },
};
// 땅의 갈래: 이 고을이 없으면 못 사는 것
F.NEED = { 사막: '우물', 물: '나루', 산: '고개', 들: '곳간' };
F.WORD = {
  스며듦: { near: { 사막: ['{p}에서 우물가 객잔이 주인을 바꾸었다. 새 주인은 물값을 받지 않는다.', '{p}의 마른 우물을 낯선 상단이 제 돈으로 다시 팠다.'], 물: ['{p} 나루의 묵은 빚을 누가 한꺼번에 갚아 주었다. 사공들은 누구인지 말하지 않는다.', '{p} 나루에 못 보던 배가 늘었다. 짐은 내리는데 사 가는 사람이 없다.'], 산: ['{p} 고갯길 주막에 겨울을 나겠다는 손님이 여럿 들었다. 방값을 철마다 먼저 낸다.', '{p} 산마을 처녀에게 멀리서 혼담이 셋이나 들어왔다.'], 들: ['{p}에서 땅문서를 되사 주는 상단이 생겼다. 이자도 받지 않는다고 한다.', '{p}의 묵은 빚장부 하나가 불에 탔다. 빚진 사람은 다 웃었고 까닭을 묻는 사람은 없었다.'] }, far: ['{p}에 돈 많은 상단이 들어왔다고 한다. 어디서 온 상단인지는 말마다 다르다.'] },
  흔들림: { near: { 사막: ['{p}에서 우물 하나를 두고 마을이 둘로 갈렸다. 한쪽은 저녁마다 문을 일찍 닫는다.'], 물: ['{p} 나루의 사공들이 두 패로 앉아 밥을 먹는다.'], 산: ['{p} 산마을에서 집 두 채가 밤사이 비었다. 솥까지 메고 갔다.'], 들: ['{p}에서 이웃끼리 품앗이를 끊었다. 서로 어느 쪽이냐고 묻는다.'] }, far: ['{p}에서 떠나온 사람이 늘었다. 왜 떠났느냐고 물으면 대답을 피한다.'] },
  에워쌈: { near: { 사막: ['{p}로 가는 길의 우물에 모두 돌이 쌓였다. 상단이 돌아섰다.'], 물: ['{p}의 나루가 막혔다. 소금이 이레째 들어오지 않는다.'], 산: ['{p}로 넘는 고개에 낯선 깃발이 섰다. 약초꾼 셋이 돌아오지 않았다.'], 들: ['{p}의 성문이 낮에도 닫혀 있다. 성 밖 곳간은 이미 비었다.'] }, far: ['{p}의 길이 끊겼다. 소금과 약재 값이 뛰었다.'] },
  넘어감: { 문엶: { near: ['{p}가 싸우지 않고 문을 열었다. 아침에 보니 성문의 깃발만 바뀌어 있었다.'], far: ['{p}가 문을 열어 주었다고 한다. 다친 사람은 없다는데, 떠난 사람은 많다고 한다.'] }, 싸움: { near: ['{p}가 무너졌다. 밤새 하늘이 붉었고 아침에는 재가 여기까지 날아왔다.'], far: ['{p}가 무너졌다고 한다. 피란민이 길마다 늘어섰다.'] } },
  눌러앉음: { near: ['{p}에서 새 세금을 걷는다. 문을 먼저 연 집은 반만 낸다고 한다.', '{p}에서 옛 현판을 떼어 땔감으로 썼다. 뗀 사람은 그 집 제자였다고 한다.'], far: ['{p}로 다시 상단이 다닌다. 통행세를 받는 사람의 옷이 바뀌었다.'] },
  되찾음: { near: ['{p}에 옛 깃발이 다시 섰다. 돌아온 사람들이 제 집에 누가 살고 있는지부터 묻고 다닌다.'], far: ['{p}를 되찾았다고 한다. 누가 문을 열어 주었는지를 두고 고을이 시끄럽다고 한다.'] },
  물러남: { near: ['{p}를 에워쌌던 사람들이 밤사이 물러갔다. 버틴 사람들이 성문을 열고 물부터 길었다.'], far: ['{p}가 버텨 냈다고 한다. 에워쌌던 쪽이 먼저 물러갔다.'] },
  쫓아냄: { near: ['{p}에서 낯선 상단이 짐도 못 꾸리고 떠났다. 마을 사람들이 함께 나와 지켜보았다.'], far: ['{p} 사람들이 수상한 상단을 내쫓았다고 한다.'] },
};
F.WHY = { 스며듦: '길목이라 먼저 손을 뻗었다', 문엶: '지키는 큰 문파가 없어 싸우지 않고 받으려 했다', 끊음: '문을 열지 않아 길을 끊었다', 침: '{who}의 성미가 기다리지 못했다', 지원: '{p}에 큰 문파의 사람이 있어 장로원이 움직였다', 늦음: '이름 있는 문파가 없는 고을이라 차례가 밀렸다', 갇힘: '갇힌 사람을 구하느라 병력을 돌렸다' };
})(typeof window !== 'undefined' ? window : globalThis);
