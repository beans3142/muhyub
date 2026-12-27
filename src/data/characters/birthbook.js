// 태생(docs/phases/p12-story.md 3장): 가족, 태몽, 태어나던 날, 어린 날의 기억, 이야기 고리가 있는 출신.
// fx: apt{자질: ±}, saga{숙명 id: 가중치 배율}, motherDies, fatherDies, sibDies, wealth(배율)
(function (G) {
// 태몽 — 어머니(또는 할머니)가 꾼 꿈
G.DREAMS = [
  { t: '푸른 용이 치마폭으로 날아드는 꿈', fx: { apt: { 기연: 5 } } },
  { t: '범 한 마리가 문지방을 넘어와 아랫목에 눕는 꿈', fx: { apt: { 근골: 5 } } },
  { t: '보름달이 우물에 떨어져 물이 은빛으로 차오르는 꿈', fx: { apt: { 풍모: 5 } } },
  { t: '하얀 학이 지붕 위에서 세 번 우는 꿈', fx: { apt: { 심성: 5 } } },
  { t: '이름 모를 노인이 붓 한 자루를 쥐여 주는 꿈', fx: { apt: { 오성: 5 } } },
  { t: '녹슨 검 한 자루가 우물 바닥에서 울던 꿈', fx: { saga: { bloodfeud: 1.6, masterFoe: 1.4 } } },
  { t: '눈밭에 붉은 꽃이 한 송이 피는 꿈', fx: { saga: { hiddenblood: 1.6 } } },
  { t: '검은 구렁이가 대들보를 칭칭 감는 꿈', fx: { saga: { demonSpy: 1.5 }, apt: { 근골: 3 } } },
  { t: '산만 한 황소가 밭을 갈고 지나가는 꿈', fx: { apt: { 근골: 3 } } },
  { t: '복숭아 세 알을 따서 치마에 담는 꿈', fx: {} },
  { t: '황금 잉어가 물살을 거슬러 뛰어오르는 꿈', fx: { saga: { merchant: 1.8 } } },
  { t: '약초 바구니가 저절로 차오르는 꿈', fx: { saga: { doctor: 1.8 } } },
  { t: '불 꺼진 등잔에 저절로 불이 붙는 꿈', fx: { apt: { 오성: 3 } } },
  { t: '두 마리 호랑이가 서로 물어뜯다 함께 쓰러지는 꿈', fx: { saga: { rival: 1.8 } } },
  { t: '산적 떼가 마당에 엎드려 절하는 꿈', fx: { saga: { banditChild: 1.6 } } },
  { t: '깃발 꽂힌 수레가 끝없이 줄지어 가는 꿈', fx: { saga: { escortFrame: 1.6 } } },
  { t: '쇠사슬이 저절로 끊어지는 꿈', fx: { saga: { slave: 1.8 } } },
  { t: '반쪽 난 옥패를 주워 드는 꿈', fx: { saga: { legacy: 1.6, betrothal: 1.3 } } },
  { t: '술잔 셋이 나란히 놓인 상 앞에 앉는 꿈', fx: { saga: { brotherhood: 1.8 } } },
  { t: '단전 자리에 별 하나가 박히는 꿈', fx: { apt: { 기연: 3, 오성: 2 } } },
  { t: '기억나는 꿈이 없었다', fx: {} },
  { t: '기억나는 꿈이 없었다', fx: {} },
  { t: '어머니는 꿈 이야기를 끝내 하지 않았다', fx: {} },
  { t: '꿈에서 고향 마을이 불타는 것을 보았다. 어머니는 그 꿈을 아무에게도 말하지 않았다', fx: { saga: { bloodfeud: 1.8, hometown: 1.5 } } },
];
// 태어나던 날
G.BIRTH_SIGNS = [
  { t: '눈보라가 치던 섣달그믐 밤에 태어났다.' },
  { t: '난산이었다. 어머니는 아이를 낳고 사흘 만에 숨을 거두었다.', fx: { motherDies: 1, apt: { 심성: 3 } } },
  { t: '흉년이라 첫 젖도 넉넉하지 못했다.', fx: { apt: { 근골: -5 } } },
  { t: '피란길에 오른 수레 위에서 태어났다.', fx: { saga: { hometown: 1.3 } } },
  { t: '태어나던 밤 별똥별이 뒷산에 떨어졌다. 마을 노인들은 길한 일인지 흉한 일인지 두고 다퉜다.', fx: { apt: { 기연: 5 }, saga: { legacy: 1.5 } } },
  { t: '울음소리가 어찌나 큰지 산파가 장군감이라며 웃었다.', fx: { apt: { 근골: 3 } } },
  { t: '태어나자마자 눈을 뜨고 사람을 빤히 보았다고 한다.', fx: { apt: { 오성: 3 } } },
  { t: '쌍둥이로 태어났지만 함께 난 형제는 하루를 넘기지 못했다.', fx: { apt: { 심성: 3 } } },
  { t: '아버지가 먼 길을 떠난 사이에 태어났다. 아버지는 석 달 뒤에야 아이의 얼굴을 보았다.' },
  { t: '탯줄을 목에 감고 나와 한참을 울지 않았다.', fx: { apt: { 근골: -3, 심성: 5 } } },
  { t: '돌림병이 돌던 해에 태어났다. 이웃집 아이 셋이 그해를 넘기지 못했다.', fx: { saga: { doctor: 1.4 } } },
  { t: '부처님 오신 날에 태어나 절의 노승이 이름 한 자를 지어 주었다.', fx: { apt: { 심성: 3 } } },
  { t: '마을 무당이 이 아이는 칼을 쥐고 살 팔자라고 했다.', fx: { saga: { rival: 1.3, bloodfeud: 1.2 } } },
  { t: '지나가던 도사 하나가 문 앞에서 아이를 보고 혀를 차며 갔다.', fx: { saga: { hiddenblood: 1.5, brokenDantian: 1.3 } } },
  { t: '빚쟁이들이 대문을 두드리던 날 태어났다.', fx: { wealth: 0.5, saga: { slave: 1.3, merchant: 1.2 } } },
  { t: '큰 장마로 강물이 마당까지 들어찬 날 태어났다.' },
  { t: '아버지가 노름에서 크게 딴 날 태어나, 집안에서는 복덩이라 불렀다.', fx: { wealth: 1.5 } },
  { t: '관아에서 세금을 걷으러 온 날 태어났다. 아버지는 그날 매를 맞고 돌아왔다.', fx: { saga: { hometown: 1.3 } } },
  { t: '이름난 고수가 마을을 지나가던 날 태어났다. 그 고수가 동전 한 닢을 아기 손에 쥐여 주었다는 이야기가 집안에 내려온다.', fx: { apt: { 기연: 3 }, saga: { masterFoe: 1.3 } } },
  { t: '조용한 봄날 아침에 태어났다. 별다른 일은 없었다.' },
  { t: '조용한 가을 저녁에 태어났다. 별다른 일은 없었다.' },
  { t: '한여름 소나기가 그친 뒤 태어났다.' },
  { t: '태어나고 이레 만에 아버지가 세상을 떠났다. 유복자나 다름없었다.', fx: { fatherDies: 1, saga: { legacy: 1.3 } } },
  { t: '태어나던 해에 마을에 흑도 패거리가 자리를 잡았다.', fx: { saga: { hometown: 1.8 } } },
  { t: '포대기에 싸인 채 산문 앞에 놓여 있던 것을 지금의 부모가 거두어 길렀다고 한다. 낳아 준 부모가 누구인지는 모른다.', fx: { saga: { hiddenblood: 2.5, demonSpy: 1.5 }, foundling: 1 } },
];
// 부모의 성정과 사연
G.PARENT_TEMPER = ['말수가 적고 손이 거칠다', '웃음이 많다', '고집이 세다', '술을 좋아한다', '셈이 밝다', '정이 많다', '불같이 화를 내고 금세 푼다', '겁이 많다', '부지런하기로 소문났다', '남의 일에 잘 나선다', '글을 조금 안다', '노래를 잘 부른다'];
G.FATHER_STORY = {
  poor: ['젊어서 관군에 끌려갔다 살아 돌아왔다', '남의 땅을 부치며 빚을 갚고 있다', '해마다 봄이면 품을 팔러 먼 곳까지 나간다', '노름빚 때문에 밭 한 뙈기를 잃었다', '젊어서는 장터 씨름판에서 이름이 났다'],
  mid: ['한 번 고을 비무대회에 나갔다가 첫판에서 졌다', '이웃의 송사를 대신 써 주곤 한다', '장사하러 강남까지 다녀온 적이 있다', '젊어서 표국에서 쟁자수 노릇을 했다'],
  rich: ['고을 관리와 바둑을 두는 사이다', '창고 열쇠를 아무에게도 맡기지 않는다', '해마다 흉년이면 곳간을 반쯤 연다', '첩을 둘 두었다'],
  martial: ['젊어서 강호를 떠돌다 무릎을 다치고 돌아왔다', '사문에서 이름 있는 제자였다고 한다', '새벽마다 마당에서 검을 휘두른다', '오른손에 칼자국이 셋 있다', '한때 원수를 쫓아 삼 년을 떠돌았다'],
  dark: ['밤에 나가 새벽에 피 냄새를 묻히고 돌아온다', '관아에 이름이 올라 있다', '두목의 눈에 들어 한몫을 챙긴다'],
};
G.MOTHER_STORY = ['바느질 솜씨가 좋다', '약초를 조금 안다', '친정이 먼 고을이다', '아이를 셋 잃고 이 아이를 얻었다', '글을 아는 집안 출신이다', '장터에서 떡을 판다', '목소리가 고와 마을 혼례 때마다 불려 간다', '말없이 집안을 꾸린다', '젊어서 기루에 있었다는 소문이 있다'];
// 어린 날(1~5세)의 기억. need: poor·rich·martial·sib·nofather·nomother·farm·sea·city·sect
// 출신마다의 어린 날(need: 'st:출신'). 같은 해에 출신 기억이 있으면 그쪽을 먼저 고른다(2026-12-15 감사: 부두 아이에게 눈사람·성벽만 나왔다)
G.EARLY_START = [
  { t: '부두에서 짐을 지는 {아버지}의 등을 보며 자랐다. 저녁이면 어깨에 멍이 들어 돌아왔다.', need: 'st:sa' },
  { t: '선창 밑에서 아이들과 게를 잡았다. 방의 형님들이 지나가면 다들 입을 다물었다.', need: 'st:sa', age: [3, 5] },
  { t: '짐삯을 걷는 날이면 {어머니}가 문을 걸어 잠그고 숨을 죽였다.', need: 'st:sa' },
  { t: '부두에서 손가락 하나가 없는 아저씨를 처음 보았다. 왜 그렇게 됐는지는 아무도 말해 주지 않았다.', need: 'st:sa', age: [4, 5] },
  { t: '산채 마당에서 칼 가는 소리를 들으며 잠들었다.', need: 'st:nokrim' },
  { t: '겨울에 곡간이 비자 어른들이 산을 내려갔다. 돌아온 이들의 짐이 무거웠다.', need: 'st:nokrim', age: [3, 5] },
  { t: '걷기 전에 헤엄부터 배웠다. 물에 던져진 날 {아버지}가 웃었다.', need: 'st:river' },
  { t: '망루의 깃발이 바뀌는 날이면 배들이 한꺼번에 호수로 나갔다.', need: 'st:river', age: [3, 5] },
  { t: '천마봉의 불을 향해 절하는 법부터 배웠다.', need: 'st:ma' },
  { t: '시험에서 떨어진 형들이 광산으로 끌려갔다. 다시 본 사람은 없었다.', need: 'st:ma', age: [4, 5] },
  { t: '{아버지}의 군복을 몰래 입어 보다 혼이 났다. 소매가 땅에 끌렸다.', need: 'st:guan', age: [3, 5] },
  { t: '새벽마다 위소의 북소리에 깼다.', need: 'st:guan' },
  { t: '얼음 낚시를 처음 따라갔다. 손이 얼어 사흘을 울었다.', need: 'st:bingung', age: [3, 5] },
  { t: '독초 밭에는 들어가지 말라는 말을 귀에 못이 박이게 들었다.', need: 'st:tang' },
  { t: '본가 행렬이 지나가면 방계 아이들은 길가에 비켜서야 했다.', need: 'st:namgung', age: [3, 5] },
  { t: '새벽 종소리에 깨어 목탁 소리를 흉내 냈다.', need: 'st:shaolin' },
  { t: '산 위에서 내려오는 종소리를 세며 잠들었다.', need: 'st:jeong' },
  { t: '장터 좌판 밑에서 낮잠을 잤다. 손님들 발이 오가는 것을 구경했다.', need: 'st:il' },
  { t: '{어머니}의 베틀 소리를 들으며 잠들었다.', need: 'st:il_s' },
];
G.EARLY = [
  { t: '{아버지}의 등에 업혀 처음으로 장터 구경을 갔다. 엿장수의 가위 소리를 오래 기억했다.' },
  { t: '{어머니}가 부르던 자장가를 따라 흥얼거렸다.', need: 'mother' },
  { t: '처음으로 걸음마를 뗐다. {어머니}가 손뼉을 쳤다.', need: 'mother', age: [1, 2] },
  { t: '처음으로 한 말은 "밥"이었다.', age: [1, 2] },
  { t: '돌잡이 상에서 {돌잡이}를 집었다. 어른들이 한참 웃었다.', age: [1, 1] },
  { t: '열병을 앓아 사흘을 앓았다. {어머니}가 밤새 이마의 수건을 갈았다.', need: 'mother', fx: { apt: { 근골: -2 } } },
  { t: '{형제}의 꽁무니를 졸졸 따라다녔다.', need: 'sib' },
  { t: '{형제}가 몰래 감춰 둔 곶감을 나눠 주었다.', need: 'sib' },
  { t: '{형제}와 싸우고 울다 잠들었다.', need: 'sib' },
  { t: '배고파 우는 날이 많았다. {어머니}는 제 몫의 죽을 덜어 주었다.', need: 'poor' },
  { t: '겨울에 솜옷이 없어 아궁이 앞에서 잠들었다.', need: 'poor', fx: { apt: { 근골: 2 } } },
  { t: '이웃집 개에게 물려 한참을 울었다. 그 뒤로 개를 무서워했다.' },
  { t: '처음으로 비단옷을 입고 사당에 절을 올렸다.', need: 'rich' },
  { t: '하인 등에 업혀 연못의 잉어에게 먹이를 주었다.', need: 'rich' },
  { t: '{아버지}가 목검을 깎아 주었다. 날마다 그것을 끌고 다녔다.', need: 'martial' },
  { t: '여름날 {아버지}가 웃통을 벗고 장작을 팼다. 옆구리에 길게 꿰맨 자국이 있었다. 물으니 도끼가 튀어서 그렇다고 했다.', need: 'martial', age: [3, 5], fx: { flag: 'dadScar' } }, // 「아버지의 옛 원수」에서 흉터의 내력이 드러난다(원장 L-I111)
  { t: '새벽마다 마당에서 검을 휘두르는 {아버지}를 문틈으로 훔쳐보았다.', need: 'martial', fx: { apt: { 오성: 2 } } },
  { t: '사문 어른들이 오가는 마당에서 뛰어놀다 혼이 났다.', need: 'sect' },
  { t: '논두렁에 앉아 개구리를 잡았다.', need: 'farm' },
  { t: '{아버지}를 따라 밭에 나가 새참을 얻어먹었다.', need: 'farm' },
  { t: '배 위에서 처음 잠이 들었다. 물결 소리가 자장가 같았다.', need: 'sea' },
  { t: '저잣거리 소음 속에서 길을 잃었다가 포졸 손에 이끌려 돌아왔다.', need: 'city' },
  { t: '아버지 없는 아이라고 놀림을 받았다.', need: 'nofather', fx: { apt: { 심성: 2 } } },
  { t: '어머니 얼굴은 모른다. 무덤에 핀 들꽃을 꺾어 왔다.', need: 'nomother' },
  { t: '{아버지}가 술에 취해 옛날 강호 이야기를 늘어놓았다. 반은 지어낸 이야기 같았다.', need: 'father' },
  { t: '{아버지}에게 처음으로 매를 맞았다. 무엇 때문이었는지는 기억나지 않는다.', need: 'father' },
  { t: '처음으로 눈사람을 만들었다.', need: 'snow' }, // 눈이 오는 고장에서만(원장 L-A078)
  { t: '처마 밑 제비 둥지를 날마다 올려다보았다.' },
  { t: '장마에 지붕이 새서 온 식구가 한 방에 모여 잤다.', need: 'poor' },
  { t: '떠돌이 이야기꾼의 무협 이야기를 듣고 밤새 잠을 못 잤다.', fx: { apt: { 오성: 1 } } },
  { t: '마을 잔치에서 떡을 너무 먹어 배탈이 났다.' },
  { t: '처음으로 제 이름을 땅바닥에 써 보았다.', fx: { apt: { 오성: 1 } }, need: '!trait:문맹' }, // 두 자 이름에 「석 자」, 문맹에게 글쓰기가 오지 않게(원장 L-A301)
  { t: '절에 따라가 큰 불상을 보고 울음을 터뜨렸다.', need: 'nocult' }, // 교도 마을 아이는 절에 가지 않는다(2026-12-16 송진 생 QA)
  { t: '{형제}가 크게 앓았다. 온 집안이 숨을 죽인 겨울이었다.', need: 'sib' },
  { t: '이웃 노인이 팽이 치는 법을 가르쳐 주었다.' },
  { t: '산에서 내려온 멧돼지에 놀라 사흘을 앓았다.' },
  { t: '{어머니}가 장에 내다 팔 짚신을 삼는 것을 곁에서 거들었다.', need: 'poor' },
  { t: '나루에 묶인 배들을 세며 놀았다. 백까지 셌다.', need: 'sea' },
  { t: '관리의 가마 행렬을 구경하다 길가로 밀려나 넘어졌다.', need: 'city' },
];
G.DOLJABI = ['붓', '실타래', '활', '엽전', '쌀', '책', '목검', '대추'];

// 이야기 고리가 있는 출신(12단계 3장). saga: 그 숙명이 나올 가중치 배율
G.ORIGINS_STORY = [
  { id: 'st_lastheir', n: '멸문한 무가의 유복자', w: 4, wealth: 0, align: 0, status: '양민', martial: true, tag: ['멸문'], saga: { bloodfeud: 10 } },
  { id: 'st_hiddenchild', n: '이름난 고수의 숨겨진 자식', w: 3, wealth: 1, align: 0, status: '양민', tag: ['사생아'], saga: { hiddenblood: 8, rival: 2 } },
  { id: 'st_twin', n: '버려진 쌍둥이 가운데 하나', w: 3, wealth: 0, align: 0, status: '천민', tag: ['고아'], saga: { hiddenblood: 4, demonSpy: 3 } },
  { id: 'st_exiled', n: '귀양 간 관리의 집', w: 4, wealth: 1, align: 5, status: '양민', career: 'scholar', tag: ['몰락'], saga: { betrothal: 3, legacy: 3, hometown: 2 } },
  { id: 'st_fallenescort', n: '몰락한 표국의 막내', w: 4, wealth: 1, align: 0, status: '양민', martial: true, tag: ['표국', '몰락'], saga: { escortFrame: 10 } },
  { id: 'st_shamandaughter', n: '마을 무당의 집', w: 3, wealth: 0, align: 0, status: '천민', career: 'mudang', tag: ['무당'], saga: { hiddenblood: 3, doctor: 3 } },
  { id: 'st_debtor', n: '빚에 팔려 갈 처지의 집', w: 4, wealth: 0, align: 0, status: '천민', career: 'farm', tag: ['빚'], saga: { slave: 8, merchant: 2 } },
  { id: 'st_bandithideout', n: '산채에서 태어난 아이', w: 3, wealth: 0, align: -10, status: '천민', tag: ['산적'], saga: { banditChild: 12 } },
  { id: 'st_halfbook', n: '비급 반 권을 물려받은 집', w: 3, wealth: 0, align: 0, status: '양민', career: 'farm', tag: ['유산'], saga: { legacy: 12 } },
  { id: 'st_demonorphan', n: '마교 간자가 맡긴 아이', w: 2, wealth: 0, align: -5, status: '양민', tag: ['간자'], saga: { demonSpy: 12 } },
  { id: 'st_prodigy', n: '시골 무관 관주의 늦둥이', w: 4, wealth: 1, align: 0, status: '양민', martial: true, tag: ['무관'], saga: { brokenDantian: 6, rival: 4 } },
  { id: 'st_herbhut', n: '산속 약초꾼 오두막', w: 4, wealth: 0, align: 0, status: '양민', career: 'herb', tag: ['약초'], saga: { doctor: 8 } },
  { id: 'st_pawnshop', n: '저잣거리 전당포 집', w: 4, wealth: 2, align: -3, status: '양민', career: 'merchant', tag: ['상인'], saga: { merchant: 8 } },
  { id: 'st_servant', n: '세가 하인의 자식', w: 5, wealth: 0, align: 0, status: '천민', tag: ['하인'], saga: { slave: 6, betrothal: 2 } },
  { id: 'st_twosworn', n: '의형제 둘이 함께 키운 아이', w: 3, wealth: 0, align: 5, status: '양민', martial: true, tag: ['의리'], saga: { brotherhood: 8, masterFoe: 3 } },
  { id: 'st_borderfort', n: '변방 둔전병의 집', w: 4, wealth: 0, align: 0, status: '양민', career: 'military', tag: ['변방'], saga: { hometown: 4, rival: 2 } },
  { id: 'st_ruinedclan', n: '몰락한 세가 방계의 집', w: 4, wealth: 1, align: 0, status: '양민', martial: true, tag: ['몰락', '세가'], saga: { betrothal: 5, bloodfeud: 3, hiddenblood: 2 } },
  { id: 'st_tavernfound', n: '객잔 문 앞에 버려진 업둥이', w: 4, wealth: 0, align: 0, status: '천민', tag: ['고아'], saga: { hiddenblood: 4, masterFoe: 2, brotherhood: 2 } },
];
for (const o of G.ORIGINS_STORY) if (G.ORIGINS && !G.ORIGINS.some(x => x.id === o.id)) G.ORIGINS.push(o);
})(typeof window !== 'undefined' ? window : globalThis);
