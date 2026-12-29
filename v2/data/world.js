// ver 2 세계 데이터: 세력, 자리, 큰 사건, 시작점. 규칙: docs/archive/history/v2-phase1.md, 세계: docs/design/world/v2-world-150.md, 세력: docs/design/world/v2-forces.md
// 사람은 v2/data/people.js(자동 생성)와 v2/data/peers.js(후기지수·또래)에 있다.
(function (G) {
const W = G.V2_WORLD = {};

// ---- 세력 ----
// ver 2가 직접 굴리는 ver 1 세력(수장·상태·전쟁을 ver 2가 정한다). W.NEW도 ver 2가 굴린다.
// 그 밖의 ver 1 세력은 1490년에 서 있으면 배경 문파로 ver 1 규칙대로 돌고, W.DROP은 서지 않는다.
W.DROP = 'riyue bailian persia salmun jiangshi anlong heukdo sapalyeon taiyanggong blood jiutian mingjiao baijiao mijiao nanhaisun kuangfeng leiyin xiaoleiyin wudu yinzhe xichang tianzhu dongting18 kongling'.split(' ');
W.KEEP = 'shaolin wudang huashan gaibang emei kunlun kongtong diancang qingcheng zhongnan namgung peng tang zhuge murong taishanp hengshanS wuyi league demon sado nokrim river haomun jinyiwei dongchang jinjun potala bingung beast heishui tiexue heisha tiejia'.split(' ');
// ver 1 정의를 ver 2에 맞게 고친다(이 페이지 안에서만).
W.PATCH = {
  sado: { at: 'yuezhou', lad: 'gang', ladTop: ['부련주', '련주'], d: '동정호 악양에 총단을 둔 사파의 련. 셈과 이권으로 장강의 방파들을 묶었다', union: null, from: [1455, 1455] }, // ver 1의 산채 연합(lad bandit)이 아니라 부두 방파의 련이다. 산채의 일을 받지 않는다
  heishui: { at: 'wuchang', cat: '방파', bang: null, from: [1470, 1470], prestige: 2, size: 900, d: '무창·한구 부두를 쥔 사도련의 큰 방. 장강 중류의 짐삯과 뱃삯을 걷는다' },
  tiexue: { at: 'changsha', cat: '방파', bang: null, from: [1460, 1460], prestige: 2, size: 700, d: '장사에 자리 잡은 사도련의 방. 상강의 물길을 두고 형산파와 다툰다' },
  heisha: { at: 'wuhu', cat: '방파', bang: null, from: [1470, 1470], prestige: 1, size: 400, d: '무호 나루의 방. 장강 하류의 소금과 비단 길을 두고 남궁 상단과 다툰다' },
  tiejia: { at: 'linqing', cat: '방파', bang: null, from: [1470, 1470], prestige: 1, size: 500, d: '대운하 임청·제녕 나루의 방. 조운선의 뒷돈을 먹는다' },
  nokrim: { d: '태행산 총채를 중심으로 산서·하북·하남 경계의 산채들이 묶인 녹림' },
  river: { at: 'poyang', d: '파양호 수채를 근거로 장강 하류의 뱃길을 터는 수로채' },
  haomun: { at: 'luoyang', d: '낙양에 본거를 둔 하오문. 소문과 사람을 사고판다' },
  league: { at: 'luoyang', d: '낙양 본전의 무림맹. 장로원 열다섯이 뜻을 모으고 맹주가 이끈다' },
  demon: { from: [1300, 1300], d: '신강 천산 천마봉의 천마신교. 네 궁과 여덟 각, 스물네 당과 스물네 단으로 짜였다. 교주가 강자존의 법으로 다스린다' },
  jinjun: { from: [1368, 1368] },
  beast: { d: '남만 밀림의 야수궁. 짐승을 다루고 독을 쓴다' },
};
// ver 2가 새로 세우는 세력
W.NEW = [
  { id: 'v2_xuelang', n: '혈랑문', cat: '방파', t: '사', rel: '없음', lad: 'gang', at: 'chongqing', from: [1450, 1450], prestige: 2, size: 600, d: '중경의 사도련 방. 장강 상류의 뱃길을 쥐고 사천당가와 약재값을 다툰다' },
  { id: 'v2_guidao', n: '귀도문', cat: '방파', t: '사', rel: '없음', lad: 'gang', at: 'baoding', from: [1460, 1460], prestige: 1, size: 400, d: '보정의 사파 방. 하간과 보정 사이 고을을 두고 하북팽가와 다툰다' },
  { id: 'v2_xuesha', n: '혈살방', cat: '방파', t: '사', rel: '없음', lad: 'gang', at: 'datong', from: [1460, 1460], prestige: 1, size: 400, d: '대동의 사파 방. 변경의 말과 소금을 턴다' },
  { id: 'v2_wansha', n: '만사곡', cat: '방파', t: '사', rel: '없음', lad: 'gang', at: 'dali', from: [1450, 1450], prestige: 1, size: 300, d: '대리 남쪽 밀림의 독문. 독과 약을 팔고 점창의 빈틈을 판다' },
  { id: 'v2_xueshou', n: '혈수방', cat: '방파', t: '사', rel: '없음', lad: 'gang', at: 'guangzhou', from: [1460, 1460], prestige: 1, size: 400, d: '광주 바닷가의 방. 해적과 손잡고 바다 장사를 턴다' },
  { id: 'v2_qingyun', n: '청운장', cat: '대형 문파', t: '정', rel: '없음', lad: 'clan', at: 'suzhou', from: [1400, 1400], prestige: 2, size: 300, sur: '서문', d: '소주의 장원. 강남의 돈으로 정파를 돕는다' },
  { id: 'v2_nanhai', n: '남해검문', cat: '대형 문파', t: '정', rel: '없음', lad: 'sect', at: 'guangzhou', from: [1380, 1380], prestige: 2, size: 400, d: '광주의 검문. 바다 장사와 해적을 두고 혈수방과 다툰다' },
  { id: 'v2_jincheng', n: '금성검문', cat: '대형 문파', t: '정', rel: '없음', lad: 'sect', at: 'lanzhou', from: [1380, 1380], prestige: 2, size: 400, d: '난주의 검문. 하서회랑을 지키는 정파의 서쪽 끝' },
  { id: 'v2_jishi', n: '적석문', cat: '대형 문파', t: '정', rel: '없음', lad: 'sect', at: 'xining', from: [1400, 1400], prestige: 1, size: 300, d: '서녕의 문파. 곤륜 아래 청해 길목을 지킨다' },
  { id: 'v2_shenquan', n: '신권문', cat: '대형 문파', t: '정', rel: '없음', lad: 'sect', at: 'taiyuan', from: [1400, 1400], prestige: 1, size: 300, d: '태원의 권법 문파' },
  { id: 'v2_tiejian', n: '철검문', cat: '중형 문파', t: '정', rel: '없음', lad: 'sect', at: 'luoyang', from: [1420, 1420], prestige: 1, size: 200, d: '낙양의 검문. 장터와 부두 사람들의 자식을 받아 가르친다' },
  { id: 'v2_shuanglong', n: '쌍룡문', cat: '중형 문파', t: '정', rel: '없음', lad: 'sect', at: 'wuchang', from: [1430, 1430], prestige: 1, size: 200, d: '무한의 정파 문파. 흑수방과 같은 부두를 나눠 쓴다' },
  { id: 'v2_hongjia', n: '홍가권', cat: '중형 문파', t: '정', rel: '없음', lad: 'sect', at: 'nanchang', from: [1430, 1430], prestige: 1, size: 200, d: '남창의 권법 문파' },
  { id: 'v2_yinjian', n: '은검곡', cat: '중형 문파', t: '정', rel: '없음', lad: 'sect', at: 'hangzhou', from: [1420, 1420], prestige: 1, size: 200, d: '천목산 골짜기의 검문' },
  { id: 'v2_court', n: '황실 공봉', cat: '관부', t: '관', rel: '없음', lad: 'guard', at: 'beijing', from: [1368, 1368], prestige: 1, size: 20, d: '황실을 지키는 이름 없는 공봉들' },
  { id: 'v2_yeolsa', n: '열사궁', cat: '새외', t: '중', rel: '없음', lad: 'sect', at: 'turfan', from: [1300, 1300], prestige: 2, size: 400, d: '대막의 궁. 하서회랑 서쪽 끝의 오아시스와 기병을 쥔다' },
  { id: 'v2_heukryong', n: '흑룡궁', cat: '새외', t: '중', rel: '없음', lad: 'sect', at: 'heilong', from: [1350, 1350], prestige: 2, size: 400, d: '요동 너머 흑룡강의 궁. 국경 장사로 모용세가와 얽힌다' },
];
// 사람 수(1490): 세력의 규모와 단위. 비율이 아니라 자리를 채운 수다(docs/design/world/v2-forces.md)
// 사도련에 든 방. ver 1의 ALLIANCE_MEMBERS.sado(녹림·수로채·하오문·흑점)를 이것으로 바꾼다. 녹림과 수로채는 련과 거래만 한다(docs/design/world/v2-forces.md)
W.UNION_MEMBERS = { sado: ['heishui', 'tiexue', 'v2_xuelang'] };
W.SIZE = { demon: 5000, league: 300, shaolin: 4500, wudang: 3000, huashan: 900, sado: 1200 };

// ---- 자리(수장) ----
// 문서가 정한 계승. [이름, 시작 해, 끝 해]. 사람이 그 전에 죽으면 다음 사람이 앞당겨 잇고, 끝 해에도 살아 있으면 죽을 때까지 지킨다(교주는 강자존이라 예외).
W.SEATS = {
  league: [['석진', 1482, 1516], ['고팔', 1516, 1533], ['위소청', 1533, 1568], ['남궁현', 1568, 1590], ['제갈연', 1590, 1615], ['운허자', 1615, 1630]],
  demon: [['혁무진', 1470, 1516], [null, 1516, 1536], ['혁천기', 1536, 1571], ['갈문영', 1571, 1597], ['단목휘', 1597, 1617], ['혁소운', 1617, 1660]],
  sado: [['독고무', 1455, 1516], ['위담', 1516, 1545], ['공손척', 1545, 1579], ['사마굉', 1579, 1608], ['사마연', 1608, 1634]],
  shaolin: [['혜공', 1486, 1516], ['혜광', 1517, 1560], ['원각', 1560, 1588], ['지광', 1606, 1620]],
  namgung: [['남궁위', 1485, 1533], ['남궁벽', 1533, 1543], ['남궁현', 1556, 1591], ['남궁진', 1608, 1623]],
  peng: [['팽패', 1470, 1516], ['팽천호', 1516, 1540], ['팽무열', 1540, 1575], ['팽진악', 1605, 1619]],
  huashan: [['엄도명', 1480, 1516], ['맹상', 1517, 1544], ['위소청', 1568, 1590], ['매운학', 1612, 1648]],
  zhongnan: [['진학', 1480, 1515], ['도청하', 1557, 1574]],
  wudang: [['무진자', 1480, 1516], ['청운자', 1517, 1531], ['운허자', 1595, 1638]],
  zhuge: [['제갈연', 1598, 1615]],
  gaibang: [['장취', 1480, 1515], ['고팔', 1515, 1537]],
  jinyiwei: [['정무겸', 1475, 1515], ['황보열', 1515, 1550], ['연서진', 1618, 1645]],
  bingung: [['설한영', 1470, 1496], ['설빙화', 1496, 1540]],
  v2_yeolsa: [['테무르', 1470, 1505], ['아르슬란', 1505, 1550]],
  heishui: [['풍패', 1485, 1541], ['뇌천붕', 1541, 1566]],
  tiexue: [['저웅', 1485, 1540], ['종리패', 1540, 1585]],
  v2_xuelang: [['필혁', 1485, 1542], ['구양척', 1542, 1592]],
  potala: [['소남', 1480, 1509]],
};
// 수장 자리를 말하는 말(사람의 seat에서 1490년의 수장을 찾는다)
W.HEAD_RE = /^(장문인|방장|방주|가주|문주|궁주|곡주|장주|총표파자|총채주|문주|련주|맹주|도지휘사|제독|총교두|법왕)|,\s*(장문인|가주|방주)|(장문인|방장|가주|방주|궁주|문주)$/;
// 맹주와 자기 문파의 수장은 한 사람이 겸할 수 있다.
W.SHARE_OK = [['league', 'gaibang'], ['league', 'huashan'], ['league', 'namgung'], ['league', 'zhuge'], ['league', 'wudang'], ['sado', 'tiexue']];

// ---- 큰 사건 ----
// y0 장면들이 적힌 옛 연표의 해(y와 다를 때만. v2/engine/world/front.js FR.shift가 장면을 함께 옮긴다)
// y 해, s 계절(0 봄 1 여름 2 가을 3 겨울), at 곳, t 세상에 남는 한 줄, hear 주인공이 듣는 말
// need 성립 조건: alive 살아 있어야 할 사람, fac 서 있어야 할 세력, after 먼저 일어났어야 할 사건
// to 누구에게 닿나: all 천하, 정·사·마·관·새외 그 편, region 그 지방(성 이름)
// war [가, 나, 'start'|'end'], state {세력: 상태}, owner {곳: 세력}, order 그 편 소속에게 내리는 명(war면 싸움터로 간다)
// 정해진 사건이 끝내 나지 않았을 때 대신 난 것으로 치는 사건(v2/engine/v2.js ALT). 뒤 시대의 사건이 앞을 물을 때 쓴다
W.INSTEAD = { luoyang_truce: 'truce_alt', sado_truce: 'truce_alt' };
W.BIG = [
  { id: 'yongbong_rule', y: 1490, s: 1, at: 'luoyang', need: { alive: ['석진'] }, to: ['정'], t: '맹주 석진이 용봉지회를 삼 년마다 여는 정례로 삼았다. 젊은 세대를 묶으려는 것이다.', hear: '맹주 석진이 삼 년마다 낙양에서 용봉지회를 열기로 했다는 방이 붙었다. 젊은 고수들을 한자리에 모은다는 것이다.' },
  { id: 'makyusan_rumor', y: 1494, s: 2, at: 'diancang', need: { alive: ['막유산', '석진'] }, to: ['정'], t: '점창파 대장로 막유산이 속가 제자 자리를 돈으로 판다는 소문이 돌았다. 맹의 장로원은 덮었다.', hear: '점창파 대장로 막유산이 속가 제자 자리를 돈으로 판다는 소문이 돌았다. 맹의 장로원은 그 말을 덮었다고 한다.' },
  { id: 'bingung_succession', y: 1496, s: 3, at: 'beihai', need: { alive: ['설빙화', '설무광'] }, to: ['새외'], t: '북해빙궁 궁주 설한영이 죽고, 장녀 설빙화가 숙부 설무광을 누르고 궁을 이었다. 설무광은 서쪽으로 떠났다.', hear: '북해빙궁의 궁주가 죽고 장녀 설빙화가 숙부를 쫓아내고 궁을 이었다는 말이 북쪽에서 흘러왔다.' },
  { id: 'yeolsa_toll', y: 1499, s: 1, at: 'turfan', need: { alive: ['테무르', '혁무진'] }, to: ['마', '새외'], t: '대막 열사궁이 하서회랑의 통행세를 올리고 교의 상단 낙타를 묶어 두었다. 혁무진은 말이 없었다.', hear: '열사궁이 하서회랑 통행세를 올리고 교의 낙타를 묶어 두었다. 교주는 아무 말도 하지 않았다고 한다.' },
  { id: 'namgung_coup', y: 1502, s: 0, at: 'luoyang', need: { alive: ['남궁위', '석진'] }, to: ['정'], t: '남궁위가 장로원을 움직여 맹주 교체를 꾀했지만, 무당과 제갈세가가 막아 석진이 유임되었다.', hear: '남궁세가 가주 남궁위가 장로원을 움직여 맹주를 갈려 했다가 무당과 제갈에 막혔다고 한다. 남궁과 무당 사이가 험해졌다.' },
  { id: 'wuchang_clash', y: 1503, s: 1, at: 'wuchang', need: { alive: ['석진', '독고무'], fac: ['heishui'] }, to: ['정', '사', '호북', '하남'], t: '무창 부두에서 흑수방과 남궁 상단이 부딪쳐 사람이 죽었다. 석진과 도신이 낙양에서 만나 물길의 선을 다시 그었다.', hear: '무창 부두에서 흑수방과 남궁 상단이 칼을 섞어 사람이 죽었다. 맹주 석진과 도신 독고무가 낙양에서 만나 물길의 선을 다시 그었다고 한다.' },
  { id: 'potala_buddha', y: 1504, s: 0, at: 'xizang', need: { fac: ['potala'] }, to: ['마', '새외'], t: '포달랍궁의 활불이 입적했다. 교가 제 사람을 새 활불로 밀었지만 승려들이 거절했다.', hear: '포달랍궁의 활불이 입적했다. 교가 새 활불로 제 사람을 밀었다가 거절당했다고 한다.' },
  { id: 'yeolsa_war', y: 1504, s: 1, at: 'turfan', need: { alive: ['혁무진'], fac: ['demon', 'v2_yeolsa'], after: ['yeolsa_toll'] }, to: ['마', '새외'], war: ['demon', 'v2_yeolsa', 'start'], order: { side: '마', txt: '교가 대막의 열사궁을 친다. 1499년 통행세의 빚을 받으러 간다.' }, t: '천마신교가 대막의 열사궁을 쳤다.', hear: '교가 대막으로 나간다. 열사궁을 친다고 했다.' },
  { id: 'temur_death', y: 1505, s: 2, at: 'turfan', need: { after: ['yeolsa_war'], alive: ['테무르'] }, to: ['마', '새외'], kill: ['테무르'], t: '열사궁 궁주 테무르가 교와 싸우다 죽었다. 아들 아르슬란이 궁을 잇고 버텼다.', hear: '열사궁 궁주 테무르가 교와 싸우다 죽었다고 한다. 아들이 궁을 이었다.' },
  { id: 'yeolsa_surrender', y: 1506, s: 1, at: 'turfan', need: { after: ['yeolsa_war'], alive: ['사공량'] }, to: ['마', '새외', '감숙'], war: ['demon', 'v2_yeolsa', 'end'], state: { v2_yeolsa: '굴복' }, t: '혈영대주 사공량이 오아시스 도시 하나를 도륙하자 열사궁의 아르슬란이 무릎을 꿇었다. 하서회랑 서쪽 끝이 교의 것이 되었다.', hear: '혈영대가 오아시스 도시 하나를 남김없이 도륙했고, 열사궁이 무릎을 꿇었다고 한다.' },
  { id: 'potala_war', y: 1507, s: 1, at: 'xizang', need: { after: ['yeolsa_surrender', 'potala_buddha'], fac: ['demon', 'potala'] }, to: ['마', '새외'], war: ['demon', 'potala', 'start'], order: { side: '마', txt: '교가 곤륜을 넘어 서장의 포달랍궁을 친다.' }, t: '교가 곤륜을 넘어 서장의 포달랍궁을 쳤다.', hear: '교의 군세가 곤륜을 넘어 서장으로 들어갔다고 한다.' },
  { id: 'potala_fall', y: 1509, s: 1, at: 'xizang', need: { after: ['potala_war'] }, to: ['마', '새외'], war: ['demon', 'potala', 'end'], state: { potala: '굴복' }, kill: ['소남', '다르마'], t: '포달랍궁이 두 해를 버티다 꺾였다. 교가 활불을 세우고 서장의 약재가 교로 흘렀다.', hear: '포달랍궁이 두 해를 버티다 꺾였다고 한다. 서장의 약재가 이제 교로 간다.' },
  { id: 'caravan_massacre', y: 1509, s: 2, at: 'lanzhou', need: { after: ['yeolsa_surrender'], fac: ['demon'] }, to: ['all'], t: '교가 쥔 하서회랑에서 통행세를 내지 않으려던 정파 상단 사십여 명이 학살되었다. 장로원은 작은 보복대만 보냈다.', hear: '하서회랑에서 정파 상단 사십여 명이 교에게 몰살당했다. 맹의 장로원은 누가 앞장설지로 다투다 작은 보복대만 보냈다고 한다.' },
  { id: 'wuchang_pact', y: 1510, s: 0, at: 'wuchang', need: { alive: ['혁무진', '독고무'], fac: ['demon', 'sado'] }, to: ['사', '마'], t: '천마신교와 사도련이 무창에서 밀약을 맺었다. 서로 치지 않고, 교가 장강 이남 상권을 사도련에 넘긴다.', hear: '교와 사도련이 서로 치지 않기로 밀약을 맺었다는 말이 돌았다. 하오문이 정파에 팔려 했지만 정파는 믿지 않았다고 한다.' },
  { id: 'bingung_war', y: 1510, s: 2, at: 'beihai', need: { alive: ['설무광'], fac: ['demon', 'bingung'], after: ['bingung_succession'] }, to: ['마', '새외'], war: ['demon', 'bingung', 'start'], kill: ['냉월'], order: { side: '마', txt: '교가 북쪽 초원을 건너 북해빙궁을 친다. 쫓겨났던 설무광이 길잡이다.' }, t: '쫓겨났던 설무광을 길잡이로 교가 북해빙궁을 쳤다.', hear: '교가 북쪽 초원을 건너 북해빙궁을 친다고 한다. 빙궁에서 쫓겨난 자가 길을 안내한다는 말도 있다.' },
  { id: 'turn_east', y: 1511, s: 2, at: 'tianshan', need: { alive: ['혁무진', '신도겸'], fac: ['demon'] }, to: ['마', '감숙'], t: '총군사 신도겸이 빙궁이 떨어지기를 기다리지 말자고 했고 혁무진이 받아들였다. 교가 동쪽으로 돌아섰다. 감숙 경계 문파들이 잇따라 습격당했다.', hear: '감숙 경계의 문파들이 잇따라 습격당했다. 교가 동쪽으로 돌아섰다는 말이 돈다.' },
  { id: 'war1', y: 1512, s: 0, at: 'lanzhou', need: { alive: ['혁무진'], fac: ['demon', 'league'], after: ['turn_east'] }, to: ['all'], war: ['demon', 'league', 'start'], order: { side: ['정', '마'], txt: '광명좌사 하후원평이 이끄는 교의 선봉이 감숙을 쳤다. 정마대전이다.' }, kill: ['전구'], t: '광명좌사 하후원평이 이끄는 교의 선봉이 감숙을 쳤다. 정마대전이 시작되었다.', hear: '교가 감숙을 쳤다. 정마대전이 시작되었다.' },
  { id: 'kongtong_siege', y: 1514, y0: 1512, s: 0, at: 'kongtong', need: { after: ['war1'], fac: ['kongtong'] }, to: ['정', '마', '감숙', '섬서'], state: { kongtong: '준멸문', v2_jincheng: '준멸문' }, t: '공동파와 금성검문이 본산을 지키며 교의 길을 막았다. 장문과 장로 대부분이 죽고 제자들이 흩어졌다.', hear: '공동파가 본산을 지키다 거의 멸문했다고 한다. 장문 추백이 본산과 함께 죽었다.' },
  { id: 'kunlun_fall', y: 1514, y0: 1513, s: 0, at: 'kunlun', need: { after: ['war1'], fac: ['kunlun'] }, to: ['정', '마', '청해'], state: { kunlun: '준멸문', v2_jishi: '준멸문' }, t: '곤륜파와 적석문이 교를 막다 거의 멸문했다. 그 사이 정파가 병력을 모았다.', hear: '곤륜파 장문 적송자가 본산에서 죽었다고 한다. 곤륜이 번 시간 동안 정파가 병력을 모은다.' },
  { id: 'tongguan_fall', y: 1514, y0: 1513, s: 2, at: 'tongguan', need: { after: ['war1'], fac: ['demon'] }, to: ['all'], owner: { tongguan: 'demon' }, t: '교가 섬서를 가로질러 동관에 닿았다. 동관을 쥔 쪽이 낙양을 넘본다.', hear: '교가 동관에 닿았다. 동관 너머가 낙양이다.' },
  { id: 'sword_god', y: 1514, s: 3, at: 'tongguan', need: { alive: ['진무량', '혁무진'], after: ['tongguan_fall'] }, to: ['all'], t: '검신 진무량이 화산을 내려와 동관 앞에서 마신과 마주 섰다. 둘은 싸우지 않았다. 그날부터 전선이 굳었다.', hear: '검신이 화산을 내려와 동관 앞에서 마신과 마주 섰다고 한다. 칼은 오가지 않았다. 그날부터 전선이 굳었다.' },
  { id: 'muster_scandal', y: 1514, s: 2, at: 'diancang', need: { alive: ['막유산'], after: ['war1'] }, to: ['정'], kill: ['송백'], t: '세가들이 출병을 미루고, 점창의 막유산이 맡은 병력을 본산 경비로 빼돌렸다. 그 빈자리에서 젊은이들이 죽었다.', hear: '점창의 막유산이 맡은 병력을 본산 경비로 빼돌렸다. 빈 전선에서 젊은 제자들이 죽었다고 한다.' },
  { id: 'truce_broken', y: 1514, s: 3, at: 'luoyang', need: { alive: ['사공량', '혁무진'], after: ['war1'] }, to: ['all'], kill: ['사공량'], t: '낙양의 휴전 협상에서 교 사절단의 사공량이 정파 사신을 죽였다. 혁무진은 사공량을 직접 처단했지만 협상은 깨졌다.', hear: '낙양 휴전 협상이 피로 깨졌다. 교의 혈영대주가 정파 사신을 죽였고, 교주가 그 자리에서 그를 베었다고 한다.' },
  { id: 'counter_1526', y: 1515, s: 0, at: 'tongguan', need: { alive: ['제갈용'], after: ['tongguan_fall'] }, to: ['all'], owner: { tongguan: 'league' }, kill: ['정소'], t: '총군사 제갈용의 계책으로 정파가 동관을 되찾고 교를 섬서 서쪽으로 밀어냈다.', hear: '정파가 동관을 되찾았다. 전쟁이 시작된 뒤 처음 이긴 싸움이다.' },
  { id: 'sado_war', y: 1515, s: 1, at: 'wuchang', need: { alive: ['독고무'], fac: ['sado'], after: ['counter_1526'] }, to: ['all'], war: ['sado', 'league', 'start'], order: { side: ['정', '사'], txt: '사도련이 칼을 들었다. 흑수방, 철혈방, 혈랑문을 앞세워 호북과 강남의 정파를 친다.' }, t: '정파가 교를 밀어내기 시작하자 도신이 칼을 들었다. 사도련이 호북과 강남의 정파를 쳤다.', hear: '사도련이 정파를 쳤다. 썩은 정파를 척결한다는 명분이다. 하오문이 막유산의 매관과 출병 파동을 퍼뜨렸다.' },
  { id: 'saeoe_called', y: 1515, s: 2, at: 'turfan', need: { after: ['yeolsa_surrender', 'war1'] }, to: ['마', '새외'], t: '교가 열사궁의 기병을 전선에 부르고 포달랍궁의 약재로 부상자를 살렸다.', hear: '열사궁의 기병이 교의 전선에 불려 갔다고 한다.' },
  { id: 'yangtze_front', y: 1515, s: 3, at: 'wuchang', need: { after: ['sado_war'] }, to: ['정', '사', '호북', '사천', '호남'], t: '무당, 남궁, 아미, 당가가 장강과 사천에서 사도련을 막았다. 장강 전선은 끝까지 무너지지 않았다.', hear: '무당과 남궁과 아미와 당가가 장강에서 사도련을 막고 있다. 장강 전선이다.' },
  { id: 'tongguan_lost', y: 1516, s: 0, at: 'tongguan', need: { after: ['counter_1526', 'sado_war'], fac: ['demon'] }, to: ['all'], owner: { tongguan: 'demon' }, t: '정파가 장강을 막느라 서쪽 병력을 빼자 교가 다시 동관을 쥐었다.', hear: '교가 동관을 다시 쥐었다. 장강으로 사람을 뺀 틈이었다.' },
  { id: 'all_out_debate', y: 1516, s: 1, at: 'luoyang', need: { alive: ['남궁위'], after: ['tongguan_lost'] }, to: ['정'], t: '남궁위가 장로원을 움직여 동관 총공세를 밀어붙였다. 제갈용은 교가 기다리고 있다며 반대했지만 밀렸다.', hear: '맹의 장로원이 동관 총공세를 정했다고 한다. 총군사는 끝까지 반대했다는 말도 있다.' },
  { id: 'dancheon', y: 1516, s: 2, at: 'tongguan', need: { alive: ['진무량', '독고무', '혁무진'], after: ['all_out_debate'] }, to: ['all'], gods: true, order: { side: ['정', '사', '마'], txt: '동관 총공세다. 맹주가 직접 이끈다. 싸울 수 있는 사람은 모두 간다.', by: { 사: '도신 독고무가 련의 주력을 이끌고 동관으로 간다. 정파가 동관을 치는 판에 련도 칼을 얹는다. 싸울 수 있는 사람은 모두 간다.', 마: '정파가 동관으로 총공세를 걸어온다. 교주가 직접 동관을 지킨다. 싸울 수 있는 사람은 모두 간다.' }, front: true }, t: '동관에서 삼신이 이레를 싸우다 함께 목숨을 건 수를 냈다. 삼신이 함께 죽고 그 주위의 병력 대부분이 휩쓸려 죽었다. 강호는 이곳을 단천협이라 부른다.', hear: '동관에서 삼신이 함께 죽었다. 하늘이 깨지는 소리가 낙양까지 들렸다고 한다. 정사마의 고수 대부분이 그 자리에서 죽었다. 강호는 이제 그곳을 단천협이라 부른다.' },
  { id: 'interim_leader', y: 1516, s: 3, at: 'luoyang', need: { alive: ['고팔'], after: ['dancheon'] }, to: ['정'], t: '맹은 개방 방주 고팔을 임시 맹주로 세웠다.', hear: '개방 방주 고팔이 임시 맹주가 되었다.' },
  { id: 'sado_truce', y: 1516, s: 3, at: 'yuezhou', need: { alive: ['위담'], after: ['dancheon', 'sado_war'] }, to: ['정', '사'], war: ['sado', 'league', 'end'], t: '도신과 주력을 잃은 사도련의 위담이 정파에 휴전을 청했다. 정파가 받아들였다.', hear: '사도련이 정파에 휴전을 청했고, 정파가 받아들였다. 정파의 눈은 이미 천산에 가 있다는 말이 돈다.' },
  { id: 'tianshan_raid', y: 1516, s: 3, at: 'tianshan', need: { after: ['dancheon'], fac: ['demon'] }, to: ['all'], state: { demon: '준멸문' }, owner: { tianshan: 'league' }, order: { side: '정', txt: '맹의 극단파가 천산 토벌을 밀어붙였다. 단천협에서 사문을 잃은 자들이 앞장선다.' }, raid: true, t: '맹의 극단파가 천산을 쳤다. 본산이 무너지고, 원정대는 일반 교인과 천산 아래 마을의 양민까지 죽였다. 천산은 맹의 손에 들어갔다.', hear: '정파가 천산을 쳤다. 교의 본산이 무너졌다. 마을 사람들까지 죽였다는 말이 따라왔다.' },
  { id: 'saeoe_leave', y: 1517, s: 0, at: 'turfan', need: { after: ['tianshan_raid'] }, to: ['새외', '마'], state: { v2_yeolsa: '정상', potala: '정상' }, war: ['demon', 'bingung', 'end'], kill: ['설무광'], t: '천산이 무너지자 열사궁과 포달랍궁이 교의 사람들을 내쫓고 다시 홀로 섰다. 빙궁을 에워싸던 교의 병력도 물러났다.', hear: '열사궁과 포달랍궁이 교의 사람들을 내쫓았다고 한다.' },
  { id: 'pursuit', y: 1517, s: 0, at: 'lanzhou', need: { after: ['tianshan_raid'] }, to: ['all'], t: '극단파가 교의 잔당을 쫓아 신강과 청해와 감숙을 뒤지고, 잔당을 숨겼다는 마을과 관의 고을까지 덮쳤다.', hear: '정파 추격대가 교의 잔당을 숨겼다는 마을까지 덮친다는 말이 돌았다. 관의 고을까지 털렸다고 한다.' },
  { id: 'court_intervenes', y: 1517, s: 1, at: 'xining', need: { alive: ['황보열'], after: ['pursuit'] }, to: ['all'], order: { side: '관', txt: '황보열이 금군과 서북 위소의 대군을 이끌고 서쪽으로 간다. 정파 추격대를 멈춰 세우라는 칙명이다.' }, foe: '정파 추격대', t: '황제가 금의위 도지휘사 황보열에게 금군과 서북 위소의 대군을 맡겼다. 황보열이 정파의 추격대를 멈추고 따르지 않는 자들을 베었다.', hear: '관이 대군을 냈다. 금의위 도지휘사 황보열이 정파 추격대를 멈춰 세웠다고 한다.' },
  { id: 'luoyang_truce', y: 1517, s: 1, at: 'luoyang', need: { after: ['court_intervenes'] }, to: ['all'], war: ['demon', 'league', 'end'], t: '낙양에서 휴전이 섰다. 황보열이 관을 대표해 입회했다. 첫 무림대전이 끝났다.', hear: '낙양에서 휴전이 섰다. 전쟁이 끝났다.' },
  // 삼신단천으로 갈라진 산에서 드러난 굴. 한 세계에 한 번뿐이다(v2/engine/activities/milk.js)
  { id: 'gongcheong', y: 1518, s: 0, at: 'tongguan', need: { after: ['dancheon', 'luoyang_truce'] }, to: ['all'], milk: true, t: '단천협의 갈라진 산에서 굴이 드러나고 공청석유가 나왔다. 화산과 사도련과 금의위가 사람을 보냈다.', hear: '단천협의 갈라진 산에서 굴이 드러나고 공청석유가 나왔다고 한다. 화산과 사도련과 금의위가 앞다투어 사람을 보냈다.' },
  { id: 'league_15', y: 1533, s: 2, at: 'luoyang', need: { alive: ['위소청'], after: ['luoyang_truce'] }, to: ['정', '사'], t: '화산의 위소청이 십오대 맹주가 되었다. 개방 출신이 아닌 첫 맹주다.', hear: '화산의 위소청이 맹주가 되었다. 천산에 들어간 전쟁 영웅이다.' },
  { id: 'postwar_trial', y: 1517, s: 3, at: 'luoyang', need: { alive: ['막유산'], after: ['luoyang_truce'] }, to: ['정'], t: '낙양의 전후 심판에서 단천협에 나가지 않은 막유산 같은 장로들의 비리와 비겁이 드러나 파문되었다.', hear: '전후 심판에서 점창의 막유산이 파문되었다.' },
  { id: 'sado_split', y: 1535, s: 1, at: 'yuezhou', need: { after: ['sado_truce'], fac: ['sado'] }, to: ['all'], t: '흑수방, 철혈방, 혈랑문이 사도련에서 독립했다. 련은 반으로 줄었다. 사파 춘추전국이 시작되었다.', hear: '흑수방과 철혈방과 혈랑문이 사도련을 떠났다. 사파 춘추전국이다.' },
  { id: 'shadow_cult', y: 1536, s: 2, at: 'tianshan', need: { alive: ['혁천기'], after: ['tianshan_raid'] }, to: ['마'], t: '혁무진의 손자 혁천기가 천산의 생존자들을 모아 십삼대 교주에 올랐다. 본거지는 아무도 모른다.', hear: '혁무진의 손자 혁천기가 살아남은 이들을 모아 교주가 되었다. 교는 이제 뒤에서 싸운다.' },
  { id: 'tourney_1538', y: 1538, s: 2, at: 'luoyang', need: { after: ['luoyang_truce'] }, to: ['all'], tourney: true, t: '낙양에서 첫 천하제일무림대회가 열려 오존십왕이 세워졌다. 강호는 이때부터를 부흥기라 부른다.', hear: '낙양에서 첫 천하제일무림대회가 열렸다. 다섯 존과 열 왕이 섰다.' },
  { id: 'sado_3', y: 1545, s: 1, at: 'yuezhou', need: { alive: ['공손척'], after: ['sado_truce', 'dancheon'] }, to: ['사'], t: '위담이 단천협의 상처로 죽고 공손척이 사도련 삼대 련주가 되었다.', hear: '사도련주 위담이 죽고 군사 공손척이 련을 이었다.' },
  // 1545년 뒤는 요약으로 굴린다(phase 1 설계 범위 밖)
  { id: 'cult_guerrilla', y: 1548, s: 1, at: 'changan', need: { after: ['shadow_cult'] }, to: ['정'], t: '숨은 교가 천산 원정에 나갔던 문파의 지부와 순찰대, 상단을 치고 빠지기 시작했다.', hear: '정체 모를 자들이 정파 지부와 상단을 치고 사라진다. 천산 원정에 나갔던 문파의 것만 노린다.' },
  { id: 'seal_broken', y: 1552, s: 2, at: 'tianshan', need: { alive: ['혁천기'] }, to: ['마'], t: '혁천기가 교가 금하던 마공의 봉인을 풀었다.', hear: '교주가 금지된 마공의 봉인을 풀었다.' },
  { id: 'sacrifice', y: 1558, s: 2, at: 'tianshan', need: { after: ['seal_broken'] }, to: ['마'], t: '교가 포로와 배교자를 제물로 쓰기 시작했다.', hear: '교에서 포로를 제물로 바치기 시작했다.' },
  { id: 'warring_peak', y: 1562, s: 1, at: 'wuchang', need: { alive: ['뇌천붕'], after: ['sado_split'] }, to: ['사', '정'], t: '흑수방주 뇌천붕이 장강을 쥐었다. 독립한 방파들과 줄어든 사도련이 서로 싸웠다.', hear: '흑수방주 뇌천붕이 장강을 다 쥐었다고 한다.' },
  { id: 'league_16', y: 1568, s: 1, at: 'luoyang', need: { alive: ['남궁현'] }, to: ['정'], t: '위소청이 물러나고 남궁현이 십육대 맹주가 되었다.', hear: '남궁현이 맹주가 되었다. 남궁은 반세기 만에 맹주 자리를 얻었다.' },
  { id: 'cult_14', y: 1571, s: 2, at: 'tianshan', need: { alive: ['갈문영'], after: ['shadow_cult'] }, to: ['마'], t: '혁천기가 금지된 마공의 대가로 죽고 제자 갈문영이 십사대 교주가 되었다.', hear: '교주 혁천기가 죽고 제자 갈문영이 교주가 되었다.' },
  { id: 'sapae', y: 1579, s: 1, at: 'yuezhou', need: { alive: ['사마굉'] }, to: ['사', '정'], rename: { sado: '사패련' }, t: '철혈방주 종리패의 제자 사마굉이 사도련을 넘겨받아 중소 방파들을 묶고 사패련을 세웠다.', hear: '사마굉이 사도련을 넘겨받아 사패련을 세웠다.' },
  { id: 'beast_find', y: 1589, s: 2, at: 'nanman', need: { fac: ['beast'] }, to: ['새외'], t: '남만 야수궁이 밀림에서 교의 제단과 수백 구의 뼈를 찾았다.', hear: '남만에서 교의 제단과 수백 구의 뼈가 나왔다고 한다.' },
  { id: 'league_17', y: 1590, s: 1, at: 'luoyang', need: { alive: ['제갈연'] }, to: ['정'], t: '남궁현이 물러나고 제갈연이 십칠대 맹주가 되었다.', hear: '제갈세가의 제갈연이 맹주가 되었다.' },
  { id: 'beast_warn', y: 1592, s: 1, at: 'luoyang', need: { after: ['beast_find'] }, to: ['정'], t: '야수궁이 사자를 보내 마교의 인신공양을 알렸다. 맹은 반만 믿었다.', hear: '야수궁 사자가 마교의 인신공양을 알렸지만 맹은 반만 믿는다고 한다.' },
  { id: 'cult_15', y: 1597, s: 2, at: 'tianshan', need: { alive: ['단목휘'] }, to: ['마'], t: '단목휘가 강자존의 법에 따라 갈문영을 죽이고 십오대 교주가 되었다.', hear: '단목휘가 교주를 죽이고 교주가 되었다.' },
  { id: 'jingzhou_missing', y: 1601, s: 1, at: 'jingzhou', need: { after: ['sacrifice'] }, to: ['all'], t: '형주 일대에서 백여 명이 사라졌다. 교는 그 흔적을 무당 속가 도관의 짓으로 꾸몄다.', hear: '형주에서 백여 명이 사라졌다. 무당 속가 도관의 짓이라는 말이 돈다.' },
  { id: 'wudang_stripped', y: 1602, s: 1, at: 'wudang', need: { alive: ['운허자'], after: ['jingzhou_missing'] }, to: ['all'], t: '황실이 무당 장문 운허자의 도호를 거두고 정파 도관 수색을 명했다.', hear: '황실이 무당 장문의 도호를 거두었다. 관이 정파 도관을 뒤진다.' },
  { id: 'war2', y: 1604, s: 1, at: 'luoyang', need: { fac: ['demon'], after: ['shadow_cult'] }, to: ['all'], war: ['demon', 'league', 'start'], order: { side: ['정', '마'], txt: '교가 낙양 용봉지회장을 쳤다. 두 번째 정마대전이다.' }, t: '교가 낙양의 용봉지회장을 쳤다. 두 번째 정마대전이 시작되었다.', hear: '교가 용봉지회장을 쳤다. 두 번째 정마대전이다.' },
  { id: 'sapae_2', y: 1608, s: 2, at: 'yuezhou', need: { alive: ['사마연'] }, to: ['사'], t: '사마굉이 죽고 딸 사마연이 사패련 이대 련주가 되었다.', hear: '사패련주 사마굉이 죽고 딸 사마연이 이었다.' },
  { id: 'court_turns', y: 1610, s: 1, at: 'beijing', need: { after: ['wudang_stripped'] }, to: ['all'], t: '형주 사건이 교의 조작이었음이 드러났다. 관이 교의 물자 길을 막았다.', hear: '형주 사건이 교의 조작이었다고 밝혀졌다. 관이 돌아섰다.' },
  { id: 'sapae_joins', y: 1612, s: 1, at: 'wuchang', need: { alive: ['사마연'], after: ['war2'] }, to: ['all'], t: '사패련이 장강 상권을 인정받는 조건으로 정파 편에 섰다.', hear: '사패련이 정파 편에 섰다.' },
  { id: 'league_18', y: 1615, s: 2, at: 'jingzhou', need: { alive: ['운허자'] }, to: ['정'], t: '맹주 제갈연이 형주 전투에서 전사하고 무당 장문 운허자가 십팔대 맹주가 되었다.', hear: '맹주 제갈연이 형주에서 전사했다. 무당의 운허자가 맹주가 되었다.' },
  { id: 'beimang', y: 1617, s: 2, at: 'luoyang', need: { alive: ['단목휘'], after: ['war2'] }, to: ['all'], t: '북망산 결전에서 단목휘가 천마해체대법을 펼쳤다가 목숨이 다해 죽었다.', hear: '북망산에서 교주 단목휘가 목숨을 태우는 마공을 펼치다 죽었다.' },
  { id: 'beimang_truce', y: 1619, s: 1, at: 'luoyang', need: { alive: ['혁소운'], after: ['beimang'] }, to: ['all'], war: ['demon', 'league', 'end'], owner: { tianshan: 'demon' }, state: { demon: '정상' }, t: '혁소운이 금지된 마공을 봉인하고 인신공양을 멈추는 조건으로 교를 천산으로 돌려보내는 휴전을 맺었다.', hear: '새 교주 혁소운이 교를 천산으로 돌려보내는 휴전을 맺었다. 두 번째 정마대전이 끝났다.' },
  { id: 'tourney_1623', y: 1623, s: 2, at: 'luoyang', need: { after: ['beimang_truce'] }, to: ['all'], tourney: true, t: '두 번째 정마대전 뒤 첫 천하제일무림대회에서 칭호를 가진 사람들이 다시 정리되었다.', hear: '천하제일무림대회가 다시 열려 존과 왕이 새로 정리되었다.' },
  { id: 'league_off', y: 1630, s: 1, at: 'luoyang', need: { alive: ['운허자'] }, to: ['정'], t: '운허자가 맹주에서 물러났다.', hear: '운허자가 맹주에서 물러났다.' },
];
// 큰 사건 가운데 전쟁(소집령이 나오는 것)
W.WAR_EVENTS = new Set(['yeolsa_war', 'potala_war', 'bingung_war', 'war1', 'sado_war', 'dancheon', 'tianshan_raid', 'war2']);
// 계절 → 달
W.SEASON_MONTH = [3, 6, 9, 11];

// 죽음이 매인 사건: 이 사건이 일어나지 않았으면 그 사람은 그해에 죽지 않는다.
// [해 범위, 사건 id]. 자연사·병사·입적은 늘 일어난다.
W.DEATH_TIE = [
  [1505, 1506, 'yeolsa_war'], [1509, 1509, 'potala_war'], [1510, 1510, 'bingung_war'], [1512, 1515, 'war1'],
  [1516, 1516, 'dancheon'], [1517, 1517, 'pursuit'],
];

// 1538년 오존십왕(대회가 열리고 그 사람이 살아 있으면 받는다)
W.TITLES_1538 = [['검존', '맹상'], ['도존', '팽천호'], ['불존', '혜광'], ['혈존', '필혁'], ['관존', '황보열'], ['현왕', '청운자'], ['뇌왕', '남궁벽'], ['독왕', '당소'], ['걸왕', '홍노'], ['선왕', '정각사태'], ['패왕', '풍패'], ['철왕', '저웅'], ['궁왕', '기백린'], ['창왕', '사마경'], ['낭왕', '유표']];

// ---- 시작점 ----
// side: 큰 사건이 닿는 편(정·사·마·새외·관, 일반은 null) · lim: 태생이 묶는 처음 스탯 · sect: 열 살에 반드시 드는 문파 · kid: 어릴 적 동네 말 · entry: 일반 출신이 무림에 드는 길
W.STARTS = {
  jeong: { n: '정', side: '정', title: '화산 산하 마을', origin: 'huashan_125', home: 'huashan', fid: 'huashan', sect: 'huashan', kid: '산문 아래 마을', lim: { 근골: [10, 95] }, d: '화산파 산문 아래 소작 마을. 산 위의 종소리를 듣고 자란다. 열 살 무렵 입문 시험을 청할 수 있다.' },
  shaolin: { n: '정', side: '정', title: '숭산 소림 아래 마을', origin: 'shaolin_108', home: 'songshan', fid: 'shaolin', sect: 'shaolin', kid: '숭산 아래 마을', lim: { 심성: [15, 100] }, d: '하남 숭산 소림사 아래 소작 마을. 새벽 종과 목탁 소리에 깬다. 열 살 무렵 입문 시험을 청할 수 있다. 승려가 될지 속가로 남을지는 그 뒤의 일이다.' },
  namgung: { n: '정', side: '정', title: '남궁세가 방계', origin: 'namgung_154', home: 'hefei', fid: 'namgung', kid: '세가 담장 안', lim: { 근골: [15, 100], 오성: [15, 100] }, d: '안휘 합비 남궁세가의 방계 집. 본가의 검을 바라보며 자란다. 핏줄은 같아도 본가와 방계의 자리는 다르다.' },
  tang: { n: '정', side: '정', title: '사천당가 방계', origin: 'tang_178', home: 'chengdu', fid: 'tang', kid: '당가 마을', lim: { 오성: [20, 100] }, d: '사천 성도 당가의 방계 집. 어려서부터 독초와 해독약 냄새를 맡고 자란다. 암기는 손이 먼저 배운다.' },
  sa: { n: '사', side: '사', title: '무창 부두 흑수방', origin: 'v2_heishui_dock', home: 'wuchang', fid: 'heishui', kid: '부두', lim: { 근골: [20, 100], 오성: [5, 90] }, d: '장강 무창 부두. 흑수방의 짐꾼 집에서 태어난다. 부두의 일이 곧 방의 일이다. 짐삯을 못 낸 짐꾼은 손가락으로 갚고, 방을 판 자는 강에 던져진다.' },
  nokrim: { n: '사', side: '사', title: '태행산 녹림 산채', origin: 'nokrim_192', home: 'taihang', fid: 'nokrim', kid: '산채', lim: { 근골: [25, 100], 심성: [5, 90] }, d: '산서 태행산 녹림 산채 졸개의 집. 산길과 칼을 먼저 배운다. 가난한 짐은 털지 않는다는 것이 산채의 말이지만, 곡간이 비는 겨울이면 그 말부터 사라진다.' },
  river: { n: '사', side: '사', title: '장강수로채 어촌', origin: 'river_194', home: 'poyang', fid: 'river', kid: '물가 마을', lim: { 근골: [15, 100] }, d: '강남 파양호 장강수로채 졸개의 집. 걷기 전에 헤엄을 친다. 물 위의 법은 뭍의 법과 다르다. 채를 판 자는 발에 돌을 달아 호수에 넣는다.' },
  ma: { n: '마', side: '마', title: '천산 교도 마을', origin: 'demon_189', home: 'tianshan', fid: 'demon', kid: '교도 마을', lim: { 근골: [20, 100], 심성: [5, 85] }, d: '천산 아래 교도 마을. 천마봉의 불을 보며 자란다. 교의 아이는 교의 무사가 된다. 시험에서 떨어진 아이는 광산과 제단의 노역으로 간다.' },
  bingung: { n: '새외', side: '새외', title: '북해빙궁 아래 마을', origin: 'bingung_217', home: 'beihai', fid: 'bingung', sect: 'bingung', kid: '얼음 마을', lim: { 근골: [15, 100] }, d: '북해 얼음 바다 기슭의 빙궁 아래 마을. 추위가 사람을 고른다. 스무 해 뒤 교가 북쪽 초원을 건너오기 전까지는 조용한 땅이다.' },
  guan: { n: '관', side: '관', title: '북경 금의위 군호', origin: 'jinyiwei_201', home: 'beijing', fid: 'jinyiwei', kid: '군호 골목', lim: { 근골: [15, 100] }, d: '북경 금의위 세습 군호의 집. 아버지의 자리를 잇는 것이 정해진 길이다. 관은 강호의 싸움에 오래 나서지 않는다.' },
  il: { n: '일반', side: null, title: '낙양 장터 집안', origin: 'v2_luoyang_market', home: 'luoyang', fid: null, kid: '장터 골목', lim: { 오성: [20, 100], 근골: [5, 90] }, entry: [['gaibang', '개방을 따라간다', '소문과 사람을 배운다'], ['v2_tiejian', '철검문에 들어간다', '정파의 검을 배운다'], ['haomun', '하오문 일을 배운다', '낙양의 뒷길을 쥔다']], d: '낙양 장터에서 벌어먹는 집. 칼을 뽑지 않는 중립의 도시다. 무림맹 본전과 하오문과 개방이 한 고을에 있다.' },
  il_s: { n: '일반', side: null, title: '소주 비단 거리', origin: 'v2_suzhou_silk', home: 'suzhou', fid: null, kid: '비단 거리', lim: { 오성: [15, 100], 심성: [10, 100] }, entry: [['v2_qingyun', '청운장의 문객이 된다', '강남 상인과 칼을 함께 배운다'], ['v2_yinjian', '은검곡에 든다', '항주의 숨은 검을 배운다'], ['gaibang', '개방을 따라간다', '소문과 사람을 배운다']], d: '강남 소주 비단 거리의 집. 비단 짜는 소리를 듣고 자란다. 전쟁의 칼끝에서 가장 먼 고을이다. 돈과 소문은 이곳으로 모인다.' },
};
// 이름 없는 마을(v2/engine/world/spawn.js). 태어날 때마다 땅과 마을과 집이 달라진다. 열두 곳의 목록(START_IDS)에는 넣지 않는다
W.STARTS.village = { n: '마을', side: null, title: '이름 없는 마을', origin: null, home: null, fid: null, kid: '마을', d: '천하 오백 마을 가운데 한 곳, 농부나 어부나 약초꾼의 집에서 태어난다. 어느 땅 어느 집인지는 태어나야 안다. 뒤를 봐줄 문파는 없지만 매인 데도 없다. 열네 살 무렵 앞길을 스스로 정한다.' };
// 시작 자리의 잠금: 지금은 모두 열어 둔다. true로 바꾸면 data/legacy.js의 PAST_START가 지난 생의 기록으로 연다
W.LOCK_ON = false;
W.START_IDS = ['jeong', 'sa', 'ma', 'il', 'shaolin', 'namgung', 'tang', 'nokrim', 'river', 'bingung', 'guan', 'il_s'];
// 시작점마다 새로 넣는 출신(ver 1 출신 형식)
W.ORIGINS = [
  { id: 'v2_heishui_dock', n: '흑수방 부두 짐꾼의 자식', w: 0, wealth: 0, align: -10, status: '양민', join: ['heishui'], f: 'heishui', tag: ['흑도'], martial: 0 },
  { id: 'v2_suzhou_silk', n: '소주 비단 거리 직조공 집안', w: 0, wealth: 1, align: 0, status: '양민', career: 'merchant', region: '강남', tag: ['상인'] },
  { id: 'v2_luoyang_market', n: '낙양 장터 잡화점 집안', w: 0, wealth: 2, align: 0, status: '양민', career: 'merchant', region: '하남', tag: ['상인'] },
];
// 집안 생업(2026-12-27): 같은 마을에서 태어나도 집마다 하는 일이 다르다. 태생이 시작점마다 하나뿐이라
// 대장간·약방·객잔·놀이패 같은 집의 어린 시절 사건(조건 home:○○)이 어떤 시작에서도 뜨지 않았다. [생업, 집의 이름, 무게]
W.HOME_TRADES = {
  jeong: [['farm', '전답 소작', 3], ['hunter', '사냥꾼 집'], ['herb', '약초꾼 집'], ['smith', '대장간 집'], ['craft', '목수 집'], ['doctor', '작은 약방 집'], ['mudang', '무당 집'], ['fangshi', '부적 쓰는 방사의 집'], ['geomancer', '지관 집'], ['scholar', '훈장 집'], ['cook', '산길 객잔 집']],
  bingung: [['farm', '전답 소작', 2], ['fisher', '어부 집', 3], ['hunter', '사냥꾼 집', 3], ['smith', '대장간 집'], ['herb', '약초꾼 집'], ['craft', '목수 집'], ['mudang', '무당 집']],
  il: [['merchant', '잡화점 집안', 3], ['cook', '객잔 집안', 2], ['smith', '대장간 집안'], ['craft', '목수 집안'], ['doctor', '약방 집안'], ['artist', '악사 집안'], ['troupe', '놀이패 집안'], ['thief', '도둑의 집'], ['scholar', '가난한 서생의 집'], ['geomancer', '지관 집안'], ['fangshi', '부적 가게 집안'], ['mudang', '무당 집']],
  il_s: [['merchant', '직조공 집안', 3], ['craft', '목수 집안'], ['artist', '악사 집안', 2], ['scholar', '가난한 서생의 집', 2], ['doctor', '약방 집안'], ['cook', '객잔 집안'], ['fisher', '물가 어부 집'], ['troupe', '놀이패 집안'], ['thief', '도둑의 집']],
  guan: [['military', '군호(세습 군인)의 집']], nokrim: [['hunter', '졸개의 집']], river: [['fisher', '채 졸개의 집']],
};
W.HOME_TRADES.shaolin = W.HOME_TRADES.jeong;
W.homeTrade = (start, seed) => {
  const l = W.HOME_TRADES[start]; if (!l) return null;
  let h = ((seed >>> 0) ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0; h = (h ^ (h >>> 16)) >>> 0;
  let r = h / 4294967296 * l.reduce((n, x) => n + (x[2] || 1), 0);
  return l.find(x => (r -= x[2] || 1) < 0) || l[0];
};

// ver 2 세계에 없는 세력의 이름(기록에 나오면 안 된다)
// v1 글에 박힌 옛 세력 이름을 바꿔 넣을 ver 2 이름. GONE_NAMES와 짝을 맞춘다(긴 이름부터 바꾼다).
W.GONE_SUB = { '광명성교': '서역 사교', '무영살문': '살수 무리', '흑도맹': '사도련', '사파련': '사도련', '백련교': '향도 결사', '배화 사원': '서역 사원', '강시문': '시술 무리', '암룡회': '흑수방', '대막태양궁': '열사궁', '남해태양궁': '열사궁', '태양궁': '열사궁', '구천회': '사도련', '명교': '천마신교', '광풍사': '마적 떼', '대뢰음사': '포달랍궁', '소뢰음사': '포달랍궁', '은자회': '하오문', '동정십팔채': '장강수로채', '오독문': '만사곡', '천축 무승': '서장 승려', '서창': '동창', '공령문': '은검곡' };
W.GONE_NAMES = ['광명성교', '무영살문', '흑도맹', '사파련', '백련교', '배화 사원', '강시문', '암룡회', '태양궁', '구천회', '명교', '광풍사', '대뢰음사', '소뢰음사', '은자회', '동정십팔채', '오독문', '천축 무승', '서창', '공령문'];
})(typeof window !== 'undefined' ? window : globalThis);
