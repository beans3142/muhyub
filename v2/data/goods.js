// 강호의 물건과 물길. 설계와 근거: docs/design/systems/v2-economy.md 2절(산지·길·쥔 세력), 물건 값의 눈금은 docs/design/systems/v2-arms.md와 docs/design/systems/v2-elixirs-beasts.md를 따른다.
// 길(ECON_LANES): run은 산지에서 먼 쪽으로 늘어놓은 지방이다. 뒤로 갈수록 비싸고, 적히지 않은 지방은 가장 멀다.
//   who는 길을 쥔 세력. state(c)는 [상태, 까닭]을 낸다. 상태 0 열림, 1 빠듯함, 2 끊김. 까닭은 say의 열쇠다.
//   say[까닭]은 [산지에서 하는 말, 먼 곳에서 하는 말]이다. 산지에서는 나가지 못해 쌓이고, 먼 곳에서는 들어오지 못해 비싸다.
// 물건(GOODS): n 이름, g 품, tags(docs/design/story/lead-events.md의 선물 낱말), p 바탕 값(냥), lane 길, art art/items 그림, ch 그림이 없을 때 나무패에 적는 글자,
//   d 눈에 보이는 모습, at 파는 곳, use 쓰임, likes 사람들이 좋아하는 것과 맞물리는 말(engine/relationships/ties.js LIKES)
(function (G) {
'use strict';
G.ECON_LANES = {
  hexi: { n: '하서회랑', run: [['서역', '감숙', '신강', '청해'], ['섬서'], ['하남', '산서', '사천'], ['호북', '하북', '산동']], who: ['kongtong', 'v2_jincheng', 'demon'],
    state: c => c.war('demon') && !c.fired('luoyang_truce') ? [2, 'war'] : c.fired('luoyang_truce') && c.since('luoyang_truce') <= 4 ? [1, 'after'] : c.fired('caravan_massacre') && !c.fired('luoyang_truce') ? [2, 'massacre'] : c.fired('yeolsa_toll') && !c.fired('yeolsa_surrender') ? [1, 'toll'] : c.haz('감숙', '마적') || c.haz('서역', '마적') ? [1, 'raid'] : c.fired('cult_guerrilla') && c.since('cult_guerrilla') <= 8 ? [1, 'night'] : [0, ''],
    say: {
      war: ['동쪽으로 가는 낙타가 한 마리도 없습니다. 창고에 쌓아 두느니 헐값에라도 냅니다.', '난리가 난 뒤로 옥문관 쪽에서 오는 짐이 끊겼습니다. 여기 있는 게 마지막입니다.'],
      massacre: ['상단 사람들이 길에서 떼로 죽었습니다. 누가 짐을 지고 나서겠습니까. 물건만 쌓입니다.', '통행세를 못 낸 상단이 몰살을 당했답니다. 마흔 명 넘게요. 그 뒤로 이 물건은 부르는 게 값입니다.'],
      toll: ['사막 쪽에서 낙타 한 마리마다 세를 두 번 걷습니다. 그래도 여기서는 덜 얹었습니다.', '열사궁이 통행세를 올렸습니다. 낙타 등에서 이미 값이 불어서 옵니다.'],
      raid: ['마적 때문에 상단이 뭉쳐야만 떠납니다. 기다리는 짐이 많지요.', '마적이 늘어 칼 찬 사람을 곱절로 붙였답니다. 그 밥값이 다 물건에 얹힙니다.'],
      after: ['싸움은 그쳤는데 우물이 메워진 데가 많습니다. 낙타가 아직 다 못 다닙니다.', '휴전이 섰다고 길이 바로 나는 건 아니더군요. 우물부터 다시 파고 있답니다.'],
      night: ['밤에 길을 가던 상단이 없어진답니다. 해 있을 때만 움직입니다.', '서쪽 길에서 상단이 또 없어졌답니다. 짐꾼 품삯이 올랐습니다.'],
      '': ['올해는 길이 순했습니다. 좋은 것부터 보고 가시지요.', '하서에서 두 달 걸려 온 물건입니다. 올해는 길이 순했답니다.'] } },
  yodong: { n: '장백산 길', run: [['요동'], ['하북', '산동'], ['하남', '산서', '강북'], ['강남', '호북', '섬서']], who: ['changbaip', 'murong'],
    state: c => !c.alive('changbaip') ? [2, 'nopa'] : c.haz('요동', '마적') ? [1, 'raid'] : c.month >= 11 || c.month <= 2 ? [1, 'snow'] : [0, ''],
    say: {
      nopa: ['장백파가 무너지고 삼밭 울타리가 다 뽑혔습니다. 어린 뿌리까지 캐 가서 몇 해는 못 봅니다.', '삼밭 지키던 장백파가 없어졌습니다. 이제 삼이라고 오는 것 절반은 도라지입니다.'],
      raid: ['산에서 내려오다 삼을 빼앗긴 사람이 여럿입니다. 산삼꾼들이 산에서 겨울을 나겠답니다.', '산해관 밖에 마적이 끓어서 산삼꾼들이 못 내려온답니다.'],
      snow: ['눈이 허리까지 왔습니다. 봄까지는 창고에 있는 것이 전부입니다.', '산길이 눈에 묻혔습니다. 봄 삼이 오기 전까지는 이 값입니다.'],
      '': ['가을에 산삼꾼들이 무더기로 내려왔습니다. 잔뿌리까지 성한 것만 골랐습니다.', '모용세가 도장이 찍힌 짐입니다. 산해관을 넘을 때 한 번, 여기서 한 번 뜯어 보았습니다.'] } },
  jang: { n: '장강 물길', run: [['사천'], ['호북', '호남'], ['안휘', '강남'], ['강북', '하남', '섬서'], ['산동', '하북', '복건', '광동']], who: ['v2_xuelang', 'heishui', 'heisha', 'tang'],
    state: c => c.mod('jang') ? [c.mod('jang').s, c.mod('jang').k] : c.fired('sado_war') && !c.fired('sado_truce') ? [2, 'war'] : c.fired('warring_peak') && c.since('warring_peak') <= 6 ? [1, 'peak'] : c.haz('사천', '홍수') || c.haz('호북', '홍수') ? [2, 'flood'] : c.haz('사천', '가뭄') ? [1, 'dry'] : c.war('heishui') || c.war('v2_xuelang') ? [1, 'gang'] : [0, ''],
    say: {
      war: ['삼협 아래로 배가 못 내려갑니다. 약재가 썩기 전에 팔아야 하니 깎아 드리지요.', '강을 두고 싸우는데 약재 배가 오겠습니까. 육로로 지고 온 것뿐입니다.'],
      peak: ['뇌천붕이 강을 쥐고부터 배마다 깃발값을 냅니다. 여기서야 아직 덜하지요.', '배마다 뇌씨 깃발을 사서 꽂아야 한답니다. 깃발값이 짐값만 합니다.'],
      flood: ['물이 불어 배를 다 묶었습니다. 창고 바닥에 물이 들까 봐 겁납니다.', '강물이 불어 삼협이 막혔습니다. 물 빠질 때까지는 이것뿐입니다.'],
      dry: ['비가 안 와서 뿌리가 영 잘습니다. 산지라고 싸게 드릴 형편이 못 됩니다.', '사천에 비가 안 왔답니다. 뿌리가 굵은 것은 구경도 못 했습니다.'],
      gang: ['부두 사람들끼리 싸움이 붙어 짐 부릴 손이 없습니다.', '부두에서 방파끼리 붙었습니다. 짐 내리는 값이 갑절입니다.'],
      corner: ['성도 겨울 회합에서 값이 굳었습니다. 산지라고 다르지 않습니다. 저희도 그 값에 받습니다.', '값이 회합에서 정해졌습니다. 장강 어느 부두를 가셔도 같은 말을 들으실 겁니다.'],
      free: ['묶였던 자루가 풀려서 요 몇 해 중에 제일 쌉니다.', '덕창 창고가 열린 뒤로 약재 값이 푹 꺼졌습니다. 살 때는 지금입니다.'],
      shared: ['회합에서 값을 두 줄로 적기로 했습니다. 상처에 쓰는 것은 싸게, 보하는 것은 받을 만큼 받습니다.', '상처에 쓰는 약재는 값을 못 올리게 정해졌답니다. 보약은 그대로고요.'],
      robbed: ['약재 배가 털린 뒤로 뱃사람들이 배를 안 내겠답니다.', '약재 배가 통째로 털렸답니다. 관에서 값을 물어도 아무도 모른다고만 합니다.'],
      '': ['산지에서 바로 내린 겁니다. 흙도 덜 털었습니다.', '삼협을 내려온 배에서 바로 받았습니다. 물 먹은 자루는 골라냈습니다.'] } },
  unha: { n: '대운하', run: [['강남'], ['강북', '안휘'], ['산동', '호북'], ['하남', '하북'], ['산서', '섬서', '사천']], who: ['tiejia', 'namgung'],
    state: c => c.haz('강북', '홍수') || c.haz('산동', '홍수') ? [2, 'flood'] : c.haz('강남', '왜구') ? [1, 'wa'] : c.haz('산동', '가뭄') || c.haz('강북', '가뭄') ? [1, 'low'] : c.fired('night_out') && !c.fired('fall_out') ? [1, 'war'] : [0, ''],
    say: {
      flood: ['둑이 터져 북쪽 뱃길이 막혔습니다. 비단이 방마다 천장까지 찼습니다.', '운하 둑이 터졌답니다. 곡식 배부터 보내니 비단은 순서가 안 옵니다.'],
      wa: ['왜구가 바닷가 고을을 태워서 베틀이 여럿 섰습니다.', '강남 바닷가가 왜구에게 당했답니다. 베 짜던 사람들이 흩어졌지요.'],
      low: ['운하 물이 얕아 배에 반만 싣습니다. 삯은 온 배 값을 달라 하고요.', '운하 바닥이 드러나 배에 반만 실었답니다. 그러니 한 필에 두 필 삯이 붙지요.'],
      war: ['나라 짐이 먼저라 장사 배는 갑문 앞에서 열흘씩 잡니다.', '갑문마다 군량 배가 먼저랍니다. 올해 비단은 늦고 비쌉니다.'],
      '': ['봄에 짠 것입니다. 손등으로 쓸어 보시지요.', '운하로 온 물건입니다. 임청에서 배를 바꿔 실어 구김이 조금 있습니다.'] } },
  taihaeng: { n: '태행산 길', run: [['산서'], ['하북', '하남', '섬서'], ['산동', '강북', '감숙'], ['호북', '안휘', '강남', '요동']], who: ['nokrim'],
    state: c => c.war('nokrim') ? [2, 'war'] : c.haz('산서', '가뭄') || c.haz('하북', '가뭄') ? [1, 'hungry'] : c.haz('산서', '마적') ? [1, 'raid'] : [0, ''],
    say: {
      war: ['산에서 싸움이 붙었습니다. 수레를 못 넘기니 쇠가 마당에서 녹습니다.', '태행산에서 싸움이 붙어 수레가 안 넘어옵니다. 쇠가 귀하면 칼도 귀하지요.'],
      hungry: ['흉년이라 산에 올라간 사람이 많습니다. 수레 하나에 통행세를 세 번 냅니다.', '흉년에 산으로 들어간 사람들이 고개마다 섰답니다. 고개 하나 넘을 때마다 값이 붙습니다.'],
      raid: ['북쪽에서 말 탄 놈들이 내려와 광부들이 굴을 비웠습니다.', '산서에 마적이 들어 쇠 캐던 사람들이 달아났답니다.'],
      '': ['택주에서 불린 쇠입니다. 두드려 보면 소리가 깁니다.', '고개에서 산적에게 통행세를 내고 무사히 넘어온 물건입니다.'] } },
  jeokseok: { n: '적석산 광길', run: [['감숙', '청해'], ['섬서'], ['사천', '하남'], ['산서', '호북']], who: ['v2_jishi', 'demon'],
    state: c => c.fired('kunlun_fall') && !c.fired('luoyang_truce') ? [2, 'fall'] : !c.alive('v2_jishi') ? [2, 'gone'] : c.war('demon') ? [1, 'war'] : [0, ''],
    say: {
      fall: ['적석문 사람들이 죽고 굴 입구가 무너졌습니다. 이건 그 전에 나온 겁니다.', '적석문이 그리되고 현철 굴도 막혔답니다. 다시 캐려면 몇 해는 걸린다지요.'],
      gone: ['굴 자리를 아는 사람이 다 죽었습니다. 나오는 게 없습니다.', '적석문이 없어진 뒤로는 새로 캔 현철을 못 봤습니다.'],
      war: ['쇠란 쇠는 군영에서 먼저 가져갑니다.', '전장에서 다 거둬 갑니다. 이 한 덩이도 감춰 둔 것입니다.'],
      '': ['적석문에서 해마다 몇 덩이만 냅니다.', '적석문 낙인이 있는 덩이입니다. 한 해에 몇 덩이 안 나옵니다.'] } },
  jeonseo: { n: '차마고도', run: [['운남'], ['사천', '광동'], ['호남', '호북'], ['안휘', '강남', '섬서']], who: ['dansha', 'v2_guidao'],
    state: c => c.haz('운남', '역병') ? [2, 'ill'] : c.war('dansha') ? [2, 'war'] : c.haz('운남', '홍수') || c.haz('운남', '가뭄') ? [1, 'path'] : [0, ''],
    say: {
      ill: ['골짜기마다 열병이 돌아 말도 사람도 안 나섭니다.', '운남에 돌림병이 돌아 마방이 끊겼습니다. 물건도 겁내는 손님이 있어 다 쪄서 말렸습니다.'],
      war: ['단사 굴을 두고 싸움이 붙어 길이 막혔습니다.', '귀주에서 싸움이 났습니다. 단사 값이 하루가 다릅니다.'],
      path: ['비탈길이 무너져 말 열 마리에 세 마리를 잃었습니다.', '산길이 무너져 말째로 떨어진 짐이 많답니다.'],
      '': ['마방이 닷새 전에 들어왔습니다. 말 냄새가 덜 빠졌지요.', '말 등에서 넉 달을 온 물건입니다. 귀퉁이가 해진 것은 그 때문입니다.'] } },
  namhae: { n: '남해 뱃길', run: [['광동', '복건'], ['강남', '호남'], ['강북', '안휘', '호북'], ['하남', '하북', '산동']], who: ['v2_nanhai'],
    state: c => c.haz('복건', '왜구') || c.haz('광동', '왜구') ? [2, 'wa'] : c.haz('강남', '왜구') ? [1, 'wa1'] : c.month >= 7 && c.month <= 9 ? [1, 'wind'] : [0, ''],
    say: {
      wa: ['왜구 배가 앞바다에 있습니다. 진주 캐는 배가 한 척도 못 나갔습니다.', '남쪽 바다에 왜구가 들끓어 배가 못 뜬답니다.'],
      wa1: ['북쪽 바다가 시끄러워 물건이 여기 묶였습니다.', '왜구를 피하느라 배가 먼바다로 돌아온답니다. 물값도 삯에 얹습니다.'],
      wind: ['큰바람 철이라 배를 뭍에 끌어 올렸습니다.', '남쪽은 큰바람 철이라 배가 안 뜹니다. 바람이 자야 새 물건이 옵니다.'],
      '': ['어제 배가 들어왔습니다. 소금기만 닦았습니다.', '남해검문이 배에 사람을 태워 주어 탈 없이 왔답니다.'] } },
  seojang: { n: '서장 고갯길', run: [['서장', '청해'], ['사천', '감숙'], ['섬서', '운남'], ['호북', '하남']], who: ['potala', 'demon'],
    state: c => c.fired('potala_war') && !c.fired('potala_fall') ? [2, 'war'] : c.fired('potala_fall') && !c.fired('saeoe_leave') ? [2, 'taken'] : c.month >= 11 || c.month <= 3 ? [1, 'snow'] : [0, ''],
    say: {
      war: ['고개 위에서 싸움이 붙어 사람이 못 넘습니다.', '서장이 싸움터라 풀 캐던 사람들이 다 산을 내려왔답니다.'],
      taken: ['산에서 나는 것은 죄다 교에서 가져갑니다. 이건 몰래 내려온 겁니다.', '포달랍궁이 꺾인 뒤로 서장 약재는 전부 서쪽으로 간답니다.'],
      snow: ['고개에 눈이 덮였습니다. 오월은 되어야 사람이 넘습니다.', '눈 때문에 고개가 닫혔습니다. 여름에 온 것이 이만큼 남았습니다.'],
      '': ['유월에 기어 다니며 하나씩 뽑은 것입니다.', '타전로에서 차하고 바꿔 온 것입니다.'] } },
  local: { n: '고을 물건', run: [], who: [], state: c => c.haz(c.r, '가뭄') || c.haz(c.r, '홍수') ? [1, 'bad'] : [0, ''],
    say: { bad: ['흉년이라 뭐든 조금씩 올랐습니다.', '흉년이라 뭐든 조금씩 올랐습니다.'], '': ['이 고을에서 만든 것입니다.', '이 고을에서 만든 것입니다.'] } },
};

const L = (...x) => x;
G.GOODS = {
  // ---------- 영약과 단약 ----------
  hasuo0: { n: '묵은하수오', g: '최하품', tags: L('영약', '약재', '흔함'), p: 1.5, lane: 'jang', art: 'hasuo', at: L('약방', '장터'), use: 'pill', d: '손가락 굵기의 검붉은 뿌리다. 닭과 함께 고아 먹는 집이 많다.' },
  sam0: { n: '묵은산삼', g: '최하품', tags: L('영약', '약재', '흔함'), p: 2, lane: 'yodong', art: 'shanshen', at: L('약방'), use: 'pill', d: '잔뿌리가 성기다. 약방에서는 기운 없는 노인에게 달여 준다.' },
  naedan1: { n: '작은 내단', g: '중품', tags: L('영약', '귀함'), p: 110, lane: 'local', art: 'naedan', at: L(), use: 'pill', d: '콩알만 한 구슬이다. 쥐고 있으면 맥이 뛰는 것 같다.' },
  naedan2: { n: '온전한 내단', g: '상품', tags: L('영약', '귀함'), p: 1800, lane: 'local', art: 'naedan', at: L(), use: 'pill', d: '새알만 한 구슬 안에서 흐린 빛이 돈다.' },
  hasuo: { n: '백년하수오', g: '하품', tags: L('영약', '약재'), p: 7, lane: 'jang', art: 'hasuo', at: L('상회', '약방'), use: 'pill', d: '어른 주먹만 한 검붉은 덩이뿌리다. 자른 자리에 구름무늬가 돈다.' },
  hasuo2: { n: '천년하수오', g: '중품', tags: L('영약', '약재', '귀함'), p: 95, lane: 'jang', art: 'hasuo', at: L('안채'), use: 'pill', d: '뿌리 두 개가 서로 감고 자랐다. 껍질을 긁은 자리에서 단내가 난다.' },
  yeongji: { n: '백년영지', g: '하품', tags: L('영약', '약재'), p: 7, lane: 'unha', art: 'lingzhi', at: L('상회', '약방'), use: 'pill', d: '옻칠한 듯 윤이 나는 붉은 갓에 나이테가 촘촘하다.' },
  yeongji2: { n: '천년영지', g: '중품', tags: L('영약', '약재', '귀함'), p: 95, lane: 'unha', art: 'lingzhi', at: L('안채'), use: 'pill', d: '갓이 소반만 하다. 뒷면이 아직 눈처럼 희다.' },
  sam: { n: '백년삼', g: '하품', tags: L('영약', '약재'), p: 9, lane: 'yodong', art: 'shanshen', at: L('상회', '약방'), use: 'pill', d: '잔뿌리를 이끼에 싸 두었다. 목에 난 마디가 길다.' },
  seolsam: { n: '백년설삼', g: '중품', tags: L('영약', '약재', '귀함'), p: 100, lane: 'yodong', art: 'seolsam', at: L('안채'), use: 'pill', d: '눈 밑에서 캔 삼이다. 속이 비칠 만큼 희고 쥐면 차다.' },
  sam3: { n: '천년삼', g: '상품', tags: L('영약', '약재', '귀함'), p: 1600, lane: 'yodong', art: 'sam_human', at: L('경매'), use: 'pill', d: '사람 모양으로 팔다리가 갈라졌다. 붉은 실로 허리를 묶어 두었다.' },
  seolryeon: { n: '백년설련', g: '중품', tags: L('영약', '약재', '귀함'), p: 100, lane: 'hexi', art: 'xuelian', at: L('안채'), use: 'pill', d: '얼음 녹은 물을 갈아 주며 온 꽃이다. 꽃잎 끝이 푸르다.' },
  seolryeon2: { n: '천년설련', g: '상품', tags: L('영약', '약재', '귀함'), p: 1700, lane: 'hexi', art: 'xuelian', at: L('경매'), use: 'pill', d: '옥함을 여는데 방 안의 김이 가라앉았다.' },
  hwasam: { n: '백년화삼', g: '중품', tags: L('영약', '약재', '귀함'), p: 95, lane: 'jeonseo', art: 'hwasam', at: L('안채'), use: 'pill', d: '붉은 뿌리가 손바닥에서 후끈하다. 종이로 싸면 종이가 누레진다고 한다.' },
  samwang: { n: '만년설삼', g: '극품', tags: L('영약', '약재', '귀함'), p: 30000, lane: 'yodong', art: 'seolsam', at: L(), use: 'pill', d: '뚜껑을 반만 열었는데 앞줄 사람들의 말소리가 끊겼다.' } /* 최상급은 돈으로 살 수 없다. 이야기에서 얻은 것을 되팔 때만 쓴다 */,
  geumchang: { n: '금창약', g: '하품', tags: L('단약', '흔함'), p: 1.6, lane: 'local', art: 'pill_2', at: L('약방', '장터', '문파'), use: 'heal', d: '상처에 뿌리는 누런 가루다. 병마개에 초를 부어 막았다.' },
  hosim: { n: '호심단', g: '하품', tags: L('단약'), p: 4, lane: 'local', art: 'pill_1', at: L('약방', '문파'), use: 'heal', d: '속을 다쳤을 때 물에 풀어 마신다. 쓴 냄새가 종이 밖으로 샌다.' },
  haedok: { n: '해독단', g: '하품', tags: L('단약'), p: 4, lane: 'local', art: 'pill_green', at: L('약방', '문파'), use: 'cure', d: '녹두 냄새가 나는 푸르스름한 환이다.' },
  juan: { n: '주안단', g: '중품', tags: L('단약', '귀함'), p: 140, lane: 'unha', art: 'pill_3', at: L('안채'), use: 'side', d: '얼굴이 덜 늙는다는 환약이다. 기루의 어른들이 먼저 사 간다.' },
  dongchung: { n: '동충하초', g: '중품', tags: L('약재', '귀함'), p: 28, lane: 'seojang', art: 'dongchung', at: L('상회', '약방'), use: 'mend', d: '벌레 몸에서 풀이 돋았다. 붉은 실로 여남은 개씩 묶었다.' },
  danggui: { n: '촉산 당귀', g: '하품', tags: L('약재', '흔함'), p: 1.4, lane: 'jang', art: 'danggui', at: L('약방', '장터'), use: null, d: '말린 뿌리 한 묶음이다. 달고 매운 냄새가 소매에 밴다.' },
  // ---------- 독약재와 금하는 것 ----------
  dansa: { n: '진주 단사', g: '중품', tags: L('독약재', '귀함'), p: 14, lane: 'jeonseo', art: 'dansa', at: L('흑점', '상회'), use: null, d: '거울처럼 빛나는 붉은 돌 조각이다. 만진 손가락을 핥지 말라고 한다.' },
  choo: { n: '말린 초오', g: '하품', tags: L('독약재', '흔함'), p: 2.5, lane: 'jang', art: 'choo', at: L('약방', '흑점'), use: null, d: '까마귀 머리처럼 생긴 검은 뿌리다. 약방 장부에 산 사람 이름을 적는다.' },
  dokchung: { n: '남만 독충', g: '중품', tags: L('독약재', '귀함'), p: 26, lane: 'jeonseo', art: 'dokchung', at: L('흑점'), use: null, d: '대나무 통 안에서 무언가 벽을 긁는다. 뚜껑에 부적을 붙여 두었다.' },
  noe: { n: '진천뢰', g: '중품', tags: L('병기', '귀함'), p: 320, lane: 'local', art: 'zhentianlei', at: L('흑점'), use: null, hot: 1, d: '무쇠 공에 심지가 달렸다. 관에서 알면 목이 날아가는 물건이다.' },
  inpi: { n: '인피면구', g: '중품', tags: L('귀함'), p: 900, lane: 'local', art: 'renpi', at: L('흑점'), use: null, tr: 1, d: '사람 살갗처럼 얇다. 누구 얼굴인지는 묻지 않기로 했다.' },
  pidok: { n: '피독주', g: '상품', tags: L('장신구', '귀함'), p: 4200, lane: 'jeonseo', art: 'bidu', at: L('흑점', '경매'), use: null, tr: 1, d: '독이 있는 술잔에 넣으면 빛이 흐려진다고 한다.' },
  // ---------- 쇠와 병기, 갑옷 ----------
  mukcheol: { n: '묵철', g: '중품', tags: L('병기', '귀함'), p: 55, lane: 'taihaeng', art: 'wanniantie', at: L('철방', '상회'), use: null, tr: 1, ore: 1, d: '검은 쇳덩이다. 같은 크기의 무쇠보다 훨씬 무겁다.' },
  bincheol: { n: '빈철', g: '중품', tags: L('병기', '귀함'), p: 60, lane: 'hexi', art: 'bincheol', at: L('철방', '상회'), use: null, ore: 1, d: '서역에서 온 쇠다. 겉면에 물결무늬가 비친다.' },
  hyeoncheol: { n: '현철', g: '상품', tags: L('병기', '귀함'), p: 1100, lane: 'jeokseok', art: 'wanniantie', at: L('안채', '경매'), use: null, tr: 1, ore: 2, d: '한 뼘짜리 덩이를 두 사람이 맞들고 왔다.' },
  makkal: { n: '막쇠 {w}', g: '하품', tags: L('병기', '흔함'), p: 1.5, lane: 'taihaeng', art: 'w_mingbing', at: L('철방', '장터'), use: 'arm', lv: 0, d: '날보다 등이 더 번듯하다. 나무 자르는 데는 쓸 만하다.' },
  jesik: { n: '제식 {w}', g: '하품', tags: L('병기'), p: 4.5, lane: 'taihaeng', art: 'w_mingbing', at: L('철방', '문파'), use: 'arm', lv: 0, d: '관아와 표국에 넣는 것이다. 크기와 무게가 다 같다.' },
  yongcheon: { n: '용천 {w}', g: '중품', tags: L('병기', '귀함'), p: 70, lane: 'unha', art: 'w_mingbing', at: L('철방'), smith: 'hangzhou', use: 'arm', lv: 1, d: '날 뿌리에 용천 구가의 별 일곱 개가 찍혀 있다.' },
  taekju: { n: '택주 묵철{w}', g: '중품', tags: L('병기', '귀함'), p: 85, lane: 'taihaeng', art: 'w_mingbing', at: L('철방'), smith: 'luan', use: 'arm', lv: 1, d: '빛을 먹는 듯 검은 날이다. 한가네 망치 자국을 일부러 남겼다.' },
  myeong: { n: '명병', g: '중품', tags: L('병기', '귀함'), p: 60, lane: 'taihaeng', art: 'w_mingbing', at: L('철방', '문파'), use: 'arm', lv: 1, d: '손가락으로 튕기자 맑은 소리가 길게 남았다.' },
  bogeom: { n: '보검', g: '상품', tags: L('병기', '귀함'), p: 1600, lane: 'local', art: 'w_baojian', at: L('흑점', '경매'), use: 'arm', lv: 2, d: '칼집에서 한 치만 뽑았는데 등잔불이 날에 고였다.' },
  sinbyeong: { n: '신병이기', g: '극품', tags: L('병기', '귀함'), p: 30000, lane: 'local', art: 'w_shenbing', at: L('경매'), use: 'arm', lv: 3, d: '이름이 적힌 쪽지는 봉해 두었다. 칼을 든 시동의 손이 떨린다.' },
  dando: { n: '은장 단도', g: '하품', tags: L('병기', '장신구'), p: 5, lane: 'local', art: 'dando', at: L('철방'), use: null, likes: L('사냥'), d: '손바닥만 한 칼이다. 칼집에 은실로 물결을 둘렀다.' },
  sutdol: { n: '고운 숫돌', g: '하품', tags: L('흔함'), p: 1.2, lane: 'taihaeng', art: 'sutdol', at: L('철방', '장터'), use: 'hone', likes: L('칼 손질'), d: '물을 묻히면 비단처럼 미끄럽다.' },
  gajuk: { n: '가죽 속갑', g: '하품', tags: L('갑옷'), p: 14, lane: 'local', art: 'gajuk', at: L('철방', '문파'), use: 'mail', k: 0.22, d: '소가죽을 기름에 삶아 굳혔다. 옷 안에 받쳐 입는다.' },
  swaeja: { n: '쇄자 속갑', g: '중품', tags: L('갑옷', '귀함'), p: 130, lane: 'hexi', art: 'swaeja', at: L('철방'), smith: 1, use: 'mail', k: 0.4, d: '쇠고리 수천 개를 엮었다. 들면 물처럼 쏟아진다.' },
  cheonjam: { n: '천잠보의', g: '극품', tags: L('갑옷', '옷감', '귀함'), p: 20000, lane: 'seojang', art: 'tiancansi', at: L('경매'), use: 'mail', k: 0.55, tr: 1, d: '송곳으로 찔러 보였는데 실 한 올 튀지 않았다.' },
  // ---------- 장신구와 옷감 ----------
  okjam: { n: '하서 옥비녀', g: '중품', tags: L('장신구', '귀함'), p: 16, lane: 'hexi', art: 'okjam', at: L('상회'), use: null, d: '끝에 구름 한 송이를 새겼다. 볕에 대면 속이 비친다.' },
  jinju: { n: '남해 진주 귀걸이', g: '중품', tags: L('장신구', '귀함'), p: 42, lane: 'namhae', art: 'jinju', at: L('상회'), use: null, d: '콩알만 한 진주 한 쌍이다. 하나가 아주 조금 분홍빛이다.' },
  bichwi: { n: '비취 가락지', g: '중품', tags: L('장신구', '귀함'), p: 34, lane: 'jeonseo', art: 'bichwi', at: L('상회', '골동품점'), use: null, d: '못물처럼 푸르다. 안쪽에 실금이 하나 있다고 먼저 일러 준다.' },
  yamyeong: { n: '야명주', g: '중품', tags: L('장신구', '귀함'), p: 850, lane: 'namhae', art: 'yemingzhu', at: L('안채', '골동품점', '경매'), use: null, tr: 1, d: '보자기를 씌워도 천 위로 빛이 번진다.' },
  hyangnang: { n: '수놓은 향낭', g: '하품', tags: L('장신구', '흔함'), p: 1.5, lane: 'local', art: 'hyangnang', at: L('장터'), use: null, likes: L('매화'), d: '매화를 수놓았다. 실밥이 삐뚤한 것이 손으로 한 티가 난다.' },
  dambi: { n: '담비 목도리', g: '중품', tags: L('옷감', '귀함'), p: 30, lane: 'yodong', art: 'dambi', at: L('상회'), use: null, d: '눈이 내려앉자마자 녹는다는 털이다.' },
  bidan: { n: '소주 비단', g: '중품', tags: L('옷감', '귀함'), p: 11, lane: 'unha', art: 'bidan', at: L('상회'), use: null, likes: L('비단옷'), d: '연한 물빛 한 필이다. 펴면 방 안이 환해진다.' },
  chokgeum: { n: '촉금', g: '중품', tags: L('옷감', '귀함'), p: 26, lane: 'jang', art: 'chokgeum', at: L('상회'), use: null, likes: L('비단옷'), d: '붉은 바탕에 금실로 잉어를 짜 넣었다. 묵직하다.' },
  mumyeong: { n: '무명 한 필', g: '하품', tags: L('옷감', '흔함'), p: 0.9, lane: 'unha', art: 'mumyeong', at: L('장터'), use: null, d: '풀을 먹여 빳빳하다. 식구 옷 한 벌은 나온다.' },
  // ---------- 먹고 마시는 것 ----------
  dangwa: { n: '깨엿과 단 과자', g: '하품', tags: L('먹을것', '흔함'), p: 0.3, lane: 'local', art: 'dangwa', at: L('장터'), use: null, likes: L('단 과자', '아이들'), d: '종이 봉지에 깨가 떨어져 바스락거린다.' },
  gotgam: { n: '곶감 한 접', g: '하품', tags: L('먹을것', '흔함'), p: 0.8, lane: 'local', art: 'gotgam', at: L('장터'), use: null, likes: L('고향 음식', '단 과자'), d: '하얀 분이 올랐다. 꼬치에 꿴 자국이 남았다.' },
  geoneo: { n: '말린 민물고기', g: '하품', tags: L('먹을것', '흔함'), p: 0.5, lane: 'local', art: 'geoneo', at: L('장터'), use: null, likes: L('고양이', '고향 음식'), d: '새끼줄에 꿰어 처마에 걸어 두었다. 고양이가 밑을 지킨다.' },
  baekju: { n: '행화촌 백주', g: '하품', tags: L('술'), p: 1.2, lane: 'taihaeng', art: 'baekju', at: L('장터', '상회'), use: null, likes: L('독한 백주'), d: '마개를 뽑자 콧속이 화하다. 산서 사람들은 물 대신 마신다고 한다.' },
  yeoa: { n: '여아홍', g: '중품', tags: L('술', '귀함'), p: 18, lane: 'unha', art: 'yeoa', at: L('상회'), use: null, likes: L('독한 백주'), d: '딸이 태어난 해에 묻었다가 시집가는 날 파낸 술이다. 진흙 봉인이 갈라졌다.' },
  yongjeong: { n: '용정차', g: '중품', tags: L('차'), p: 5, lane: 'unha', art: 'yongjeong', at: L('상회'), use: null, likes: L('차'), d: '납작하게 눌러 덖은 잎이다. 볶은 콩 냄새가 난다.' },
  boi: { n: '묵은 보이차', g: '중품', tags: L('차'), p: 4, lane: 'jeonseo', art: 'boi', at: L('상회'), use: null, likes: L('차'), d: '둥글게 눌러 댓잎으로 싼 떡차다. 묵은 마루 냄새가 난다.' },
  mui: { n: '무이암차', g: '중품', tags: L('차', '귀함'), p: 12, lane: 'namhae', art: 'mui', at: L('상회'), use: null, likes: L('차'), d: '바위틈에서 자란 잎이다. 한 줌을 저울에 달아 판다.' },
  // ---------- 책과 놀이 ----------
  byeongseo: { n: '옛 병서', g: '하품', tags: L('책'), p: 6, lane: 'local', art: 'book_slips', at: L('헌책방'), use: 'read', stat: '수읽기', likes: L('옛 병서'), d: '죽간을 베낀 것이다. 앞사람이 여백에 토를 잔뜩 달았다.' },
  sijip: { n: '당시 선집', g: '하품', tags: L('책'), p: 3, lane: 'local', art: 'book_basic', at: L('헌책방'), use: 'read', stat: '학식', likes: L('시 짓기', '노래'), d: '달과 술이 나오는 장만 손때가 까맣다.' },
  gibo: { n: '바둑 기보', g: '하품', tags: L('책'), p: 3.5, lane: 'local', art: 'book_mid', at: L('헌책방'), use: 'read', stat: '수읽기', likes: L('바둑'), d: '마지막 판이 두다 만 채로 끝난다.' },
  uiseo: { n: '상처 다스리는 책', g: '하품', tags: L('책'), p: 5, lane: 'local', art: 'book_torn', at: L('헌책방'), use: 'read', stat: '학식', d: '군영 의원이 쓴 것이다. 그림이 자세해서 밥상머리에서는 못 본다.' },
  hwimuk: { n: '휘묵 한 자루', g: '중품', tags: L('책', '귀함'), p: 6, lane: 'unha', art: 'hwimuk', at: L('상회', '헌책방'), use: null, likes: L('시 짓기'), d: '소나무 그을음 냄새가 난다. 금박으로 솔가지를 그렸다.' },
  baduk: { n: '비자나무 바둑판', g: '중품', tags: L('장난감', '귀함'), p: 9, lane: 'namhae', art: 'baduk', at: L('상회'), use: null, likes: L('바둑'), d: '돌을 놓으면 소리가 낮게 울린다.' },
  tujeon: { n: '투전패', g: '하품', tags: L('장난감', '흔함'), p: 0.4, lane: 'local', art: 'tujeon', at: L('장터'), use: null, likes: L('투전'), d: '모서리가 닳았다. 닳은 자리가 어쩐지 고르다.' },
  mokma: { n: '나무 말', g: '하품', tags: L('장난감', '흔함'), p: 0.5, lane: 'local', art: 'mokma', at: L('장터'), use: null, likes: L('아이들', '좋은 말'), d: '한쪽 귀가 조금 짧다. 바퀴는 잘 구른다.' },
  yeon: { n: '제비연', g: '하품', tags: L('장난감', '흔함'), p: 0.3, lane: 'local', art: 'yeon', at: L('장터'), use: null, likes: L('아이들'), d: '꼬리가 사람 키만 하다. 얼레는 덤이라고 한다.' },
  naksi: { n: '대나무 낚싯대', g: '하품', tags: L('흔함'), p: 0.9, lane: 'local', art: 'naksi', at: L('장터'), use: null, likes: L('낚시', '새벽 산책'), d: '세 토막으로 나누어 자루에 넣는다.' },
  anjang: { n: '가죽 안장', g: '중품', tags: L('귀함'), p: 13, lane: 'hexi', art: 'anjang', at: L('상회'), use: null, likes: L('좋은 말', '사냥'), d: '무릎 닿는 자리에 새 가죽을 덧댔다.' },
};
for (const [id, x] of Object.entries(G.GOODS)) x.id = id;

// 문파가 제 사람에게만 내리는 단약. 밖에서는 팔지 않는다(docs/design/systems/v2-elixirs-beasts.md)
G.SECT_PILL = { huashan: ['매화단', '중품'], shaolin: ['소환단', '중품'], wudang: ['소청단', '중품'], qingcheng: ['소청단', '중품'], emei: ['금정단', '중품'], tang: ['당가 독단', '중품'] };

// 상회: 지방마다 다른 상회가 자리를 잡고, 제 길의 물건을 앞에 놓는다
G.ECON_HOUSES = [
  { id: 'deokchang', n: '덕창상회', r: ['사천', '호북', '호남'], lanes: ['jang', 'jeonseo'], tone: 'soft', sign: '문 위에 배 그림을 걸었다. 자루마다 붉은 실이 묶여 있다.' },
  { id: 'daewon', n: '대원상회', r: ['산서', '하북', '하남', '섬서'], lanes: ['taihaeng', 'unha'], tone: 'dry', sign: '간판은 작고 저울은 크다. 점원 셋이 주판만 놓고 있다.' },
  { id: 'heuphyeon', n: '흡현상회', r: ['안휘', '강남', '강북'], lanes: ['unha', 'jang'], tone: 'polite', sign: '문을 열자 먹 냄새와 차 냄새가 섞여 났다.' },
  { id: 'geumcheon', n: '금천상회', r: ['감숙', '서역', '신강', '청해'], lanes: ['hexi', 'jeokseok', 'seojang'], tone: 'blunt', sign: '마당에 낙타가 무릎을 꿇고 있고, 짐은 아직 반만 풀었다.' },
  { id: 'jangbaek', n: '장백상회', r: ['요동', '산동'], lanes: ['yodong', 'unha'], tone: 'blunt', sign: '문간에 담비 가죽을 걸어 바람을 막았다.' },
  { id: 'bokhang', n: '복항상회', r: ['복건', '광동'], lanes: ['namhae', 'jeonseo'], tone: 'soft', sign: '바닥에 모래가 밟힌다. 안에서 처음 듣는 말이 오간다.' },
  { id: 'jeonmabang', n: '전서마방', r: ['운남', '서장'], lanes: ['jeonseo', 'seojang'], tone: 'dry', sign: '말방울이 벽에 줄줄이 걸려 있다. 하나씩 임자가 있다고 한다.' },
];
// 이름난 장인이 앉은 철방(docs/design/systems/v2-arms.md). lv 3은 보검까지 벼린다
G.ECON_SMITHS = {
  hangzhou: { n: '용천 구가', lv: 3, good: 'yongcheon', who: ['구자명', 'm', 58], sign: '화로 앞에 별 일곱 개를 새긴 모루가 있다.' },
  luan: { n: '택주 한가 철방', lv: 3, good: 'taekju', who: ['한경철', 'm', 51], sign: '마당 가득 검은 쇳덩이가 눈을 맞고 있다.' },
  wuhu: { n: '무호 복가', lv: 2, good: 'myeong', who: ['복순랑', 'f', 44], sign: '강바람이 화로로 바로 들게 문을 냈다.' },
  hejian: { n: '하간 도방', lv: 2, good: 'myeong', who: ['팽두산', 'm', 47], sign: '벽에 두꺼운 도가 줄지어 걸렸다. 팽가에 넣을 것이라 한다.' },
};
})(typeof window !== 'undefined' ? window : globalThis);
