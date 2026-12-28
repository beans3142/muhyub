// 이름난 사람이 바꾸는 세상(2026-12-29 사용자: 주연도 조연도 영향력이 있고, 만날 수 있고, 어떤 분야든 재능이 있어야 한다).
// 적는 것: W.PEER_SEAT 또래가 자라서 맡는 자리 · W.PEER_REALM 그 자리에 맞게 오르는 경지 · W.MARK 주연 장면에서 고른 일이 세계에 남기는 표시 · 그 표시와 사람의 생사로 달라지는 큰 사건
// 내가 끼지 않은 생에서는 표시가 없으므로 문서의 역사대로 흐른다. 그 역사에도 이 사람들이 한 몫이 들어 있고, 그 사람이 먼저 죽은 생에서는 그 몫이 빠진다.
// 셈은 v2/engine/v2.js의 condFail·plusOf·fire, 표시를 남기는 대본 낱말은 ~ world:이름(v2/engine/activities/leadev.js). 검사: tools/checks/check_turning.cjs
(function (G) {
'use strict';
const W = G.V2_WORLD; if (!W) return;

// ---- 표시: 무엇을 골랐나 ----
W.MARK = {
  river_held: '강소어가 뇌천붕의 배를 물목에서 막기로 했다', river_share: '강소어가 뇌천붕과 물길을 나누기로 했다',
  bang_open: '방소연이 하오문의 빚 문서를 태웠다', bang_keep: '방소연이 하오문의 빚 문서를 쥐고 지부를 묶었다',
  rin_retreat: '남궁린이 아버지의 매수를 장로원에 알려 물러날 길을 얻어 냈다',
  yeom_seal: '염소화가 봉인 앞을 막아섰다',
  child_spared: '천산에서 나온 어린 혁천기를 내가 놓아 주었다', child_sold: '천산에서 나온 어린 혁천기를 추격대에 고발했다',
  bihong_stayed: '연비홍이 천산에 가지 않았다', bihong_saw: '연비홍이 천산에서 칼을 멈추고 본 것을 말하기로 했다',
  docks_free: '마철구가 부두 짐꾼들의 품삯을 떼지 않는다는 약조를 받아 냈다',
  cure_open: '하소매와 당천우가 해독약 만드는 법을 고을마다 알렸다', east_open: '조문환이 동창의 청부 장부를 금의위에 넘겼다',
  steppe_fire: '울가르가 교의 움직임을 봉화로 알리기로 했다', fire_kids: '소연비가 제단에 설 아이들을 산에서 내려보냈다',
  hill_river: '탁대호와 강소어가 산과 물의 맹약을 맺었다', sichuan_pact: '묘청과 우문결이 예순 해 묵은 다툼을 풀었다',
  kunlun_open: '옥소연이 산 아래 사람들에게 산문을 열었다', slaves_free: '양소봉이 고을 관아의 관노 문서를 없앴다',
  empty_camps: '제갈서가 교를 빈집으로 꾀기로 했다',
};

// ---- 자리: [해, 이름, 먼저 일어났어야 할 사건] ----
W.PEER_SEAT = {
  pr_gang_soeo: [[1518, '장강수로채 강심채 채주', 'river_house'], [1541, '장강수로채 총채주', 'river_head']],
  pr_yuk_sochil: [[1536, '장강수로채 남쪽 수채 채주'], [1541, '장강수로채 부총채주', 'river_head']],
  pr_bang_soyeon: [[1514, '낙양 장터 주막 주인'], [1538, '하오문 낙양 지부장', 'haomun_luoyang'], [1541, '하오문주', 'haomun_split']],
  pr_so_okran: [[1534, '무창 객잔 주인'], [1541, '하오문 부문주', 'haomun_split']],
  pr_ma_cheolgu: [[1516, '흑수방 한구 부두 조장'], [1541, '흑수방 부방주']],
  pr_yeon_bihong: [[1533, '화산파 매화검수의 수장']],
  pr_wonji: [[1530, '소림사 나한당주', 'nahan_head']],
  pr_na_hanung: [[1517, '하남 무관 관주'], [1526, '하남 속가 무관들의 맹주', 'henan_halls']],
  pr_wang_daegu: [[1514, '떠돌이 낭인'], [1541, '낙양 낭인객잔의 우두머리', 'ronin_inn']],
  pr_sim_yeonju: [[1514, '소주 비단 가게 주인'], [1535, '강남 비단 상단주', 'silk_house']],
  pr_gwon_sanho: [[1515, '녹림 산채 소두목'], [1522, '녹림 길잡이 우두머리']],
  pr_tak_daeho: [[1517, '녹림 산채 채주'], [1533, '녹림 총표파자', 'mountain_king']],
  pr_ha_somae: [[1525, '화산파 약당 당주'], [1533, '무림맹 의약당주', 'yakdang']],
  pr_dang_cheonu: [[1517, '사천당가 소가주'], [1536, '사천당가 가주', 'tang_head']],
  pr_jo_munhwan: [[1517, '금의위 총기'], [1524, '금의위 백호'], [1532, '금의위 천호'], [1538, '동창 장형천호', 'dongchang_head']],
  pr_ulgar: [[1517, '초원 부족장'], [1530, '초원 열두 부족의 우두머리', 'steppe_head']],
  pr_so_yeonbi: [[1510, '성화각 무녀'], [1536, '천마신교 성화각주', 'fire_head']],
  // 주연이 없던 문파
  pr_song_myeonghan: [[1531, '무당파 장문 대리'], [1542, '무당파 장문인', 'wudang_head']],
  pr_myocheong: [[1523, '아미파 계율당주'], [1540, '아미파 장문인', 'emei_head']],
  pr_umun_gyeol: [[1517, '청성파 장문 대리'], [1536, '청성파 장문인', 'qingcheng_head']],
  pr_ok_soyeon: [[1517, '곤륜파 장문 대리'], [1545, '곤륜파 장문인', 'kunlun_head']],
  pr_seo_jinak: [[1520, '곤륜파 순찰대장']],
  pr_yeop_cheongun: [[1521, '점창파 장문 대리'], [1538, '점창파 장문인', 'diancang_head']],
  pr_yun_seolhui: [[1517, '공동파 장문 대리'], [1546, '공동파 장문인', 'kongtong_head']],
  pr_yang_sobong: [[1525, '개방 장로'], [1537, '개방 방주', 'gaibang_head']],
  pr_ma_duchil: [[1537, '개방 장로']],
  pr_peng_soryeong: [[1526, '하북팽가 벽력도대 대주', 'peng_blades']],
  pr_moyong_gyeol: [[1530, '모용세가 가주', 'murong_head']],
  pr_chae_sorin: [[1519, '흑사방 부방주'], [1530, '흑사방 방주', 'heisha_head']],
  pr_jegal_seo: [[1517, '제갈세가 군사'], [1533, '무림맹 총군사', 'league_brain']],
  pr_ju_baekdo: [[1516, '청운장 상단 호위대장']],
  pr_namgung_muhyeok: [[1513, '남궁세가 방계 파견대장'], [1533, '남궁세가 방계의 수장']],
};

// ---- 설계표가 없는 또래가 오르는 길: [해, 경지 칸](한 경지가 세 칸. 절정 열둘, 초절정 열다섯, 화경 열여덟부터) ----
// 구파와 세가의 수장은 화경이라야 앉는다(docs/design/world/v2-scale.md 8절). 오르기 전에는 장문 대리로 문파를 지킨다
W.PEER_REALM = {
  pr_song_myeonghan: [[1504, 3], [1508, 6], [1511, 9], [1516, 12], [1524, 14], [1530, 15], [1536, 17], [1541, 18], [1555, 19]],
  pr_myocheong: [[1504, 3], [1508, 6], [1512, 9], [1517, 12], [1526, 15], [1534, 17], [1539, 18]],
  pr_umun_gyeol: [[1505, 3], [1509, 6], [1513, 9], [1518, 12], [1526, 15], [1532, 17], [1535, 18]],
  pr_ok_soyeon: [[1507, 3], [1511, 6], [1515, 9], [1521, 12], [1530, 15], [1539, 17], [1544, 18]],
  pr_yeop_cheongun: [[1505, 3], [1509, 6], [1513, 9], [1518, 12], [1524, 15], [1530, 17], [1537, 18]],
  pr_yun_seolhui: [[1510, 3], [1514, 6], [1518, 9], [1522, 12], [1529, 15], [1537, 17], [1545, 18]],
  pr_yang_sobong: [[1509, 3], [1513, 6], [1517, 9], [1521, 12], [1526, 15], [1531, 17], [1536, 18]],
  pr_peng_soryeong: [[1508, 3], [1513, 6], [1518, 9], [1525, 12], [1538, 15]],
  pr_chae_sorin: [[1508, 3], [1512, 6], [1517, 9], [1524, 12], [1536, 15]],
  pr_jegal_seo: [[1510, 3], [1515, 6], [1521, 9], [1531, 12], [1545, 14]],
  // 자리를 옮긴 사람. v2/data/leads.js의 경지와 같다
  pr_so_okran: [[1505, 3], [1512, 6], [1524, 9], [1540, 12]],
  pr_tak_daeho: [[1500, 3], [1506, 6], [1512, 9], [1522, 12], [1532, 15]],
  pr_ulgar: [[1504, 3], [1509, 6], [1515, 9], [1516, 12], [1529, 15]],
  pr_so_yeonbi: [[1502, 3], [1506, 6], [1510, 9], [1519, 12], [1535, 15]],
  pr_dang_cheonu: [[1502, 3], [1506, 6], [1510, 9], [1515, 12], [1522, 15], [1529, 17], [1535, 18]],
  pr_moyong_gyeol: [[1503, 3], [1507, 6], [1511, 9], [1515, 12], [1522, 15], [1527, 17], [1529, 18]],
};

// ---- 한 사람의 목숨이 다른 사람의 손에 달린 자리 ----
W.PEER_TIE = { pr_yeom_sohwa: { y: 1516, on: 'tianshan_raid', by: 'pr_seol_harin' } }; // 얼음물에 빠진 염소화를 건지는 사람은 설하린 하나다

// ---- 수장 ----
W.SEATS.river = [['용번', 1482, 1516], ['강소어', 1541, 1567]];
// 전선에 나가지 않는 사람. 제 자리가 무너지는 싸움만 겪는다. 소연비는 전쟁 동안 천산을 떠나지 않는다(v2/data/leads.js)
W.PEER_HOME = { pr_so_yeonbi: 'tianshan_raid' };
W.SEATS.haomun = [['노안석', 1489, 1541], ['방소연', 1541, 1562]];
W.SEATS.nokrim = [['곡웅', 1480, 1517], ['곽태산', 1517, 1533], ['탁대호', 1533, 1561]];
W.SEATS.heisha = [['채련', 1480, 1519], ['채소린', 1530, 1560]];
W.SEATS.tang = [['당구', 1480, 1516], ['당소', 1516, 1536], ['당천우', 1536, 1563]];
W.SEATS.murong = [['모용헌', 1480, 1515], ['모용결', 1530, 1562]];
W.SEATS.emei = [['묘현사태', 1480, 1523], ['정각사태', 1523, 1540], ['묘청', 1540, 1563]];
W.SEATS.qingcheng = [['도연자', 1480, 1513], ['우문결', 1536, 1562]];
W.SEATS.kunlun = [['적송자', 1480, 1513], ['옥소연', 1545, 1566]];
W.SEATS.diancang = [['여운', 1480, 1521], ['엽청운', 1538, 1563]];
W.SEATS.kongtong = [['추백', 1480, 1512], ['윤설희', 1546, 1568]];
W.SEATS.wudang.splice(2, 0, ['송명한', 1542, 1566]);
W.SEATS.gaibang.push(['양소봉', 1537, 1567]);

const B = {}; for (const e of W.BIG) B[e.id] = e;
const plus = (id, ...l) => { const e = B[id]; if (!e) throw Error('큰 사건 이름: ' + id); e.plus = (e.plus || []).concat(l); };
const both = t => ({ t, hear: t });

// ---- 새로 서는 자리와 그 사람이 하는 일 ----
W.BIG.push(
  { id: 'river_house', y: 1518, s: 1, at: 'poyang', need: { peer: ['pr_gang_soeo'], fac: ['river'], after: ['luoyang_truce'] }, to: ['사', '강남', '호북', '안휘'],
    t: '흩어진 장강수로채가 백로채의 여청을 총채주로 다시 모였다. 파양호 어촌들은 빈 강심채를 어부의 딸 강소어에게 맡겼다. 물에 빠진 사람은 편을 묻지 않고 건지던 배꾼이다.',
    hear: '장강수로채가 새 총채주를 세우고 다시 모인다고 한다. 파양호 강심채는 어부의 딸 강소어가 맡았다. 채주 가운데 가장 젊다.' },
  { id: 'henan_halls', y: 1526, s: 2, at: 'songshan', need: { peer: ['pr_na_hanung'], fac: ['shaolin'] }, to: ['정', '하남'],
    t: '하남의 소림 속가 무관들이 산적과 탐관에 함께 맞서기로 하고 나한웅을 맹주로 세웠다.',
    hear: '하남의 소림 속가 무관들이 한데 묶였다고 한다. 맹주는 나한웅이다. 현의 아전들이 밤잠을 설친다는 말이 따라왔다.' },
  { id: 'nahan_head', y: 1530, s: 0, at: 'songshan', need: { peer: ['pr_wonji'], fac: ['shaolin'] }, to: ['정', '하남'],
    t: '소림의 원지가 나한당주가 되었다. 단천협에서 비어 버린 나한진의 자리를 열네 해 만에 다 채웠다.',
    hear: '소림의 나한진이 다시 찼다고 한다. 단천협에서 살아 온 원지가 하나하나 가르쳐 채운 자리다.' },
  { id: 'silk_house', y: 1535, s: 2, at: 'suzhou', need: { peer: ['pr_sim_yeonju'], after: ['sado_split'] }, to: ['강남', '사', '정'],
    t: '련이 갈라져 운하의 자릿세가 세 군데로 늘자, 소주의 심연주가 비단 가게들을 하나의 상단으로 묶고 한 번만 내겠다고 나섰다. 방파들이 받아들였다.',
    hear: '소주의 심연주가 강남 비단 가게들을 한 상단으로 묶었다고 한다. 방파마다 따로 뜯던 자릿세를 이제 한 번만 낸다.' },
  { id: 'haomun_luoyang', y: 1538, s: 0, at: 'luoyang', need: { peer: ['pr_bang_soyeon'], alive: ['노안석'], fac: ['haomun'] }, to: ['정', '사', '하남'],
    t: '하오문주 노안석이 장터에 방가객잔을 연 방소연에게 낙양 지부를 맡겼다. 방소연은 목숨이 걸린 말은 팔지 않고 당사자에게 알린다는 조건을 걸었다.',
    hear: '하오문 낙양 지부를 장터 방가객잔의 주인이 맡았다고 한다. 목숨이 걸린 말은 팔지 않고 당사자에게 먼저 알린다는 집이다.' },
  { id: 'river_head', y: 1541, s: 1, at: 'poyang', need: { peer: ['pr_gang_soeo'], fac: ['river'], after: ['river_house'] }, to: ['사', '강남', '호북', '안휘', '호남'],
    t: '늙은 여청이 물러나고 강소어가 뱃머리 물싸움에서 채주들을 차례로 빠뜨려 장강수로채 총채주가 되었다. 빠뜨린 사람은 모두 제 손으로 건졌다. 같은 해 흑수방은 뇌천붕을 방주로 세웠다.',
    hear: '강소어가 장강수로채 총채주가 되었다고 한다. 물싸움에서 채주들을 다 빠뜨리고 다 건졌다는 것이다. 부두는 뇌천붕, 물 위는 강소어라는 말이 돈다.' },
  { id: 'ronin_inn', y: 1541, s: 2, at: 'luoyang', need: { peer: ['pr_wang_daegu'] }, to: ['정', '사', '하남'],
    t: '낭인 왕대구가 낙양 골목에 낭인객잔을 열었다. 삯을 떼인 낭인이 찾아오면 떼어먹은 집 앞에 낭인 쉰이 가서 앉는다.',
    hear: '왕대구가 낙양에 낭인객잔을 열었다고 한다. 낭인의 삯을 떼어먹으면 그 집 문 앞에 낭인들이 떼로 와서 앉는다는 것이다.' },
  { id: 'haomun_split', y: 1541, s: 3, at: 'luoyang', need: { peer: ['pr_bang_soyeon'], after: ['haomun_luoyang'] }, to: ['정', '사', '관', '하남', '호북'],
    t: '하오문주 노안석이 후계를 정하지 않고 죽었다. 북경 지부가 동창에 붙으려 하자 낙양 지부장 방소연이 본거의 장부를 내주지 않아 그 길을 막았다. 북경이 떨어져 나간 뒤 남은 지부들이 방소연을 문주로 세웠다.',
    hear: '하오문의 새 문주는 낙양 장터에서 국수를 파는 방소연이다. 동창에 붙으려던 북경 지부에 장부를 끝내 내주지 않았다고 한다.' },
  // 봉인 앞의 염소화. 막히면 제물도 없다
  { id: 'seal_kept', y: 1552, s: 1, at: 'tianshan', need: { alive: ['혁천기'], peer: ['pr_yeom_sohwa'], mark: ['yeom_seal'] }, to: ['마'],
    t: '혁천기가 금하던 마공의 봉인을 풀려 하자 만마궁주 염소화가 봉인 앞에 앉아 이레를 비키지 않았다. 교인들이 하나둘 그 곁에 앉았다. 교주는 봉인을 두고 돌아섰다.',
    hear: '교주가 금지된 마공을 풀려다 말았다. 만마궁주 염소화가 봉인 앞에서 이레를 버텼다고 한다.' },
  { id: 'zhongnan_head', y: 1557, s: 0, at: 'zhongnan', need: { peer: ['pr_do_cheongha'], fac: ['zhongnan'] }, to: ['정', '섬서'],
    t: '도청하가 화경에 올라 종남파 장문인이 되었다. 전쟁 뒤 문을 닫을 뻔한 문파가 마흔 해 만에 제 장문인을 세웠다.',
    hear: '종남파가 마흔 해 만에 장문인을 세웠다고 한다. 폐문을 막고 남아 있던 도청하다.' },
  // 직책을 새로 준 사람들(2026-12-29 사용자: 직책을 아예 바꿔도 되고 누가 누구를 산하에 두어도 된다)
  { id: 'steppe_head', y: 1530, s: 2, at: 'menggu', need: { peer: ['pr_ulgar'] }, to: ['새외', '관', '정'],
    t: '초원의 열두 부족이 울가르를 우두머리로 세웠다. 빙궁에 볼모로 잡혀 있던 부족장의 셋째 아들이다. 그는 해마다 봄에 빙궁으로 말을 보낸다.',
    hear: '초원의 열두 부족이 하나로 묶였다고 한다. 우두머리는 빙궁의 볼모였던 울가르다.' },
  { id: 'league_brain', y: 1533, s: 2, at: 'luoyang', need: { peer: ['pr_jegal_seo'], after: ['league_15'], fac: ['league'] }, to: ['정'],
    t: '새 맹주 위소청이 제갈세가의 제갈서를 총군사로 세웠다. 제갈용이 죽은 뒤 열일곱 해 동안 비어 있던 자리다.',
    hear: '무림맹이 열일곱 해 만에 총군사를 세웠다고 한다. 제갈세가의 제갈서다. 싸움마다 죽은 사람의 이름을 다 적는다는 사람이다.' },
  { id: 'yakdang', y: 1533, s: 3, at: 'luoyang', need: { peer: ['pr_ha_somae'], after: ['league_15'], fac: ['league'] }, to: ['정', '일반'],
    t: '화산의 하소매가 무림맹 의약당주가 되어 문파마다 감추던 약방문을 한 책에 모으기 시작했다. 맨 먼저 약방문을 보낸 곳은 사천당가다. 만든 사람 자리에는 당설의 이름이 적혀 있었다.',
    hear: '무림맹 의약당을 화산의 하소매가 맡았다고 한다. 편을 묻기 전에 상처부터 싸맨다는 의원이다.' },
  { id: 'mountain_king', y: 1533, s: 1, at: 'taihang', need: { peer: ['pr_tak_daeho'], fac: ['nokrim'] }, to: ['사', '정', '관', '하남'],
    t: '반으로 갈라져 있던 녹림 칠십이채가 탁대호를 총표파자로 세우고 다시 모였다. 곽태산이 스스로 의자를 비켜 주었다. 새 총표파자는 가난한 짐은 털지 않는다는 법부터 세웠다.',
    hear: '녹림 칠십이채가 다시 하나로 모였다고 한다. 총표파자는 탁대호다. 가난한 짐은 털지 않는 것이 녹림의 법이 되었다.' },
  { id: 'fire_head', y: 1536, s: 3, at: 'tianshan', need: { peer: ['pr_so_yeonbi'], alive: ['혁천기'], after: ['shadow_cult'] }, to: ['마'],
    t: '숨은 교에 성화각이 다시 섰다. 각주는 불타는 천산에서 작은 화로를 안고 나온 무녀 소연비다. 본산의 아이들이 모두 그 밑에서 자란다.',
    hear: '성화각이 다시 섰다. 각주는 천산의 불씨를 지켜 낸 소연비다.' },
  { id: 'dongchang_head', y: 1538, s: 3, at: 'beijing', need: { peer: ['pr_jo_munhwan'] }, to: ['관', '정', '사'],
    t: '황제가 금의위 천호 조문환을 동창의 장형천호로 보냈다. 평생 동창의 거짓 기록을 따로 적어 온 사람이 동창의 옥과 문서를 맡았다.',
    hear: '금의위의 조문환이 동창의 옥과 문서를 맡았다고 한다. 뇌물을 주면 준 날짜까지 적는 사람이라 다들 조심한다.' },
  // 주연이 없던 문파에 선 사람들
  { id: 'peng_blades', y: 1526, s: 3, at: 'baoding', need: { peer: ['pr_peng_soryeong'], fac: ['peng'] }, to: ['정'],
    t: '하북팽가가 가주의 조카딸 팽소령에게 벽력도대를 맡겼다. 여인이 도대를 이끄는 것은 팽가에서 처음이다.',
    hear: '하북팽가의 벽력도대를 팽소령이 맡았다고 한다. 팽가의 도대를 여인이 이끄는 것은 처음이다.' },
  { id: 'murong_head', y: 1530, s: 2, at: 'suzhou', need: { peer: ['pr_moyong_gyeol'], cell: { pr_moyong_gyeol: 16 }, fac: ['murong'] }, to: ['정', '강남'],
    t: '모용결이 화경에 올라 모용세가의 가주가 되었다. 전쟁으로 끊어진 문파의 무공을 기억하고 있다가 그 제자들에게 돌려준다.',
    hear: '모용결이 모용세가의 가주가 되었다고 한다. 문파를 잃은 사람이 찾아가면 끊어진 무공을 돌려준다는 말이 있다.' },
  { id: 'tang_head', y: 1536, s: 2, at: 'chengdu', need: { peer: ['pr_dang_cheonu'], cell: { pr_dang_cheonu: 16 }, fac: ['tang'] }, to: ['정', '사천'],
    t: '당소가 물러나고 맏아들 당천우가 화경에 올라 사천당가의 가주가 되었다. 첫 명으로 어린아이에게 독을 먹이던 법을 없앴다. 당소미와 당설이 나란히 이름을 얹었다.',
    hear: '사천당가의 새 가주는 맏아들 당천우라고 한다. 어린아이에게 독을 먹이던 법부터 없앴고, 사촌 누이 둘이 그 자리에서 거들었다는 말이 돈다.' },
  { id: 'heisha_head', y: 1530, s: 3, at: 'yuezhou', need: { peer: ['pr_chae_sorin'], fac: ['heisha'] }, to: ['사', '호남'],
    t: '채소린이 흑사방주가 되었다. 할머니 채련이 죽고 열한 해 동안 비어 있던 자리다. 앞사람을 독으로 보내야 자리를 잇는다는 옛 법은 없앴다.',
    hear: '흑사방주 자리에 채련의 손녀 채소린이 앉았다고 한다. 흑사방의 독한 옛 법을 없앴다는데 아무도 믿지 않는다.' },
  { id: 'qingcheng_head', y: 1536, s: 2, at: 'qingcheng', need: { peer: ['pr_umun_gyeol'], cell: { pr_umun_gyeol: 16 }, fac: ['qingcheng'] }, to: ['정', '사천'],
    t: '우문결이 화경에 올라 청성파 장문인이 되었다. 전대 장문인이 전쟁에서 죽은 뒤 스물세 해 만이다.',
    hear: '청성파가 스물세 해 만에 장문인을 세웠다고 한다. 빚진 칼은 반드시 갚는다는 우문결이다.' },
  { id: 'gaibang_head', y: 1537, s: 1, at: 'luoyang', need: { peer: ['pr_yang_sobong'], cell: { pr_yang_sobong: 16 }, fac: ['gaibang'] }, to: ['정', '사', '일반'],
    t: '고팔이 숨을 거두며 양소봉에게 타구봉을 넘겼다. 개방의 새 방주는 관노의 딸이고, 천하에서 변장을 가장 잘하는 사람이다.',
    hear: '개방의 새 방주가 양소봉이라고 한다. 얼굴을 아는 사람이 없다. 어제 떡을 준 거지가 방주였을지도 모른다.' },
  { id: 'diancang_head', y: 1538, s: 2, at: 'diancang', need: { peer: ['pr_yeop_cheongun'], cell: { pr_yeop_cheongun: 16 }, fac: ['diancang'] }, to: ['정', '운남'],
    t: '엽청운이 화경에 올라 점창파 장문인이 되었다. 그는 점창이 비운 자리에서 죽은 사람들의 집을 하나도 빠짐없이 다녀왔다.',
    hear: '점창파가 엽청운을 장문인으로 세웠다고 한다. 옛날 점창이 비운 자리에서 죽은 사람들의 집을 다 찾아다녔다는 사람이다.' },
  { id: 'emei_head', y: 1540, s: 2, at: 'emei', need: { peer: ['pr_myocheong'], cell: { pr_myocheong: 16 }, fac: ['emei'] }, to: ['정', '사천'],
    t: '정각사태가 자리에서 물러나고 묘청이 아미파 장문인이 되었다. 갈 곳 없는 여인들이 아미산을 오르기 시작했다.',
    hear: '묘청이 아미파 장문인이 되었다고 한다. 말은 얼음 같은데, 산문을 두드린 여인은 아무도 돌려보내지 않는다고 한다.' },
  { id: 'wudang_head', y: 1542, s: 1, at: 'wudang', need: { peer: ['pr_song_myeonghan'], cell: { pr_song_myeonghan: 16 }, fac: ['wudang'] }, to: ['정', '호북'],
    t: '송명한이 무당파 장문인이 되었다. 해검지에 칼을 푼 사람은 편을 묻지 않고 산에 들인다. 다투던 문파들이 무당산에서 말을 나누기 시작했다.',
    hear: '무당의 새 장문인은 송명한이다. 먼저 칼을 든 적이 없는 사람이라고 한다. 다툼이 생기면 무당산에 가자는 말이 돈다.' },
  { id: 'kunlun_head', y: 1545, s: 2, at: 'kunlun', need: { peer: ['pr_ok_soyeon'], cell: { pr_ok_soyeon: 16 }, fac: ['kunlun'], after: ['kunlun_fall'] }, to: ['정', '새외'],
    t: '무너졌던 곤륜파가 옥소연을 장문인으로 세웠다. 얼음 굴에서 혼자 살아 나온 막내딸이 서른두 해에 걸쳐 산을 다시 세웠다.',
    hear: '곤륜파가 다시 장문인을 세웠다고 한다. 산이 무너질 때 혼자 살아 나온 옥소연이다. 눈보라 치는 밤이면 그 산에서 종소리가 난다.' },
  { id: 'kongtong_head', y: 1546, s: 2, at: 'kongtong', need: { peer: ['pr_yun_seolhui'], cell: { pr_yun_seolhui: 16 }, fac: ['kongtong'], after: ['kongtong_siege'] }, to: ['정', '관'],
    t: '윤설희가 화경에 올라 공동파 장문인이 되었다. 속가 제자가 장문인이 된 것은 공동에서 처음이다. 서북의 옛 봉화대에 다시 사람이 올랐다.',
    hear: '공동파 장문인이 된 사람은 역참 관리의 딸 윤설희다. 서북의 봉화대마다 다시 불이 켜진다고 한다.' },
  // 고른 일로만 나는 사건
  { id: 'slaves_free', y: 1546, s: 2, at: 'luoyang', need: { peer: ['pr_yang_sobong'], mark: ['slaves_free'], after: ['gaibang_head'] }, to: ['정', '사', '관', '일반'],
    t: '고을 관아 열두 곳에서 관노 문서가 쓸모없게 되어 만 명이 집으로 돌아갔다. 관은 끝내 한 사람도 잡지 못했다. 거지들만 저희끼리 웃었다.',
    hear: '관노로 묶여 있던 사람들이 떼로 풀려났다고 한다. 누가 한 일인지 관에서는 모른다. 거지에게 물으면 씩 웃기만 한다.' },
  { id: 'dongchang_open', y: 1551, s: 1, at: 'beijing', need: { peer: ['pr_jo_munhwan'], mark: ['east_open'], after: ['dongchang_head'] }, to: ['관', '정', '사'],
    t: '동창이 살수를 사서 죽인 사람들의 장부가 황제 앞에 올라갔다. 장부를 적은 사람은 동창의 장형천호 조문환이고, 제 이름도 지우지 않았다. 동창의 청부가 끊기고 그는 스스로 옥에 들어갔다.',
    hear: '동창이 살수를 부려 온 장부가 드러났다고 한다. 조문환이 서른 해 동안 날짜까지 적어 둔 것이다. 살수들의 일감이 뚝 끊겼다.' },
  { id: 'hill_river', y: 1558, s: 2, at: 'taihang', need: { peer: ['pr_tak_daeho', 'pr_gang_soeo'], mark: ['hill_river'], after: ['mountain_king', 'river_head'] }, to: ['사', '정', '강남', '하남'],
    t: '녹림과 장강수로채가 흉년에 곡식을 서로 나르고, 한쪽이 공격받으면 다른 쪽이 길을 닫기로 했다. 총표파자 탁대호와 총채주 강소어가 맺은 산과 물의 맹약이다.',
    hear: '녹림과 수로채가 손을 잡았다고 한다. 산을 치면 물이 막히고 물을 치면 산이 막힌다. 상인들은 한 번만 내면 끝까지 간다며 좋아한다.' },
  // 뇌천붕이 장강을 쥐려는 해. 막거나 나누거나 내준다
  { id: 'river_holds', y: 1562, s: 0, at: 'wuchang', need: { alive: ['뇌천붕'], peer: ['pr_gang_soeo'], after: ['sado_split', 'river_head'], mark: ['river_held'] }, to: ['사', '정', '호북', '강남'],
    t: '흑수방주 뇌천붕이 장강을 다 쥐려고 배를 띄웠다. 총채주 강소어가 삼협 어귀의 물목을 사슬과 배로 막았고, 흑수방은 석 달 만에 무창으로 물러났다. 물 위는 수로채의 것으로 남았다.',
    hear: '뇌천붕의 배가 삼협 어귀에서 막혀 돌아갔다고 한다. 물목을 막은 것은 수로채 총채주 강소어다.' },
  { id: 'river_shares', y: 1562, s: 0, at: 'wuchang', need: { alive: ['뇌천붕'], peer: ['pr_gang_soeo'], after: ['sado_split', 'river_head'], mark: ['river_share'] }, to: ['사', '정', '호북', '강남'],
    t: '뇌천붕과 강소어가 배 두 척을 묶어 놓고 물길을 나누었다. 부두의 짐삯은 흑수방이, 뱃길의 깃발세는 수로채가 받는다. 어촌의 그물에는 어느 쪽도 손대지 않는다.',
    hear: '흑수방과 수로채가 장강을 나누기로 했다고 한다. 뱃삯을 두 번 내지 않아도 된다며 상인들이 좋아한다.' },
);
for (const e of W.BIG) B[e.id] = e;
B.warring_peak.need.unless = ['river_holds', 'river_shares'];
B.seal_broken.need.unless = ['seal_kept'];

// ---- 있던 큰 사건에 이 사람들이 보탠 몫 ----
plus('counter_1526', { need: { peer: ['pr_namgung_muhyeok'] }, ...both('성문을 맨 먼저 넘은 것은 남궁 방계의 남궁무혁이었다.') });
plus('sado_war', { need: { peer: ['pr_sim_yeonju'] }, ...both('소주의 비단 가게 주인 심연주는 베틀 절반을 군복 무명으로 돌려 장강 전선에 댔다.') });
plus('yangtze_front',
  { need: { alive: ['당설'] }, ...both('흑사방이 푼 독은 당가의 당설이 하나하나 풀어냈다.') },
  { need: { peer: ['pr_dang_somi', 'pr_ma_cheolgu'] }, ...both('한구 모래톱에서 흑수방의 마철구가 쓰러진 당가 여의를 베지 않고 지나갔고, 그 여의 당소미가 겨우내 양쪽 부상자를 살렸다.') });
plus('all_out_debate', { need: { alive: ['남궁위', '제갈용'], peer: ['pr_namgung_rin'], mark: ['rin_retreat'] },
  ...both('그런데 남궁위의 딸 남궁린이 아버지가 장로들에게 보낸 돈의 장부를 장로원에 내놓았다. 총공세는 뒤집지 못했지만, 제갈용이 세운 물러날 길이 군령에 들어갔다.') });
plus('dancheon', { need: { peer: ['pr_namgung_rin'], mark: ['rin_retreat'], after: ['all_out_debate'] },
  spare: ['혜명', '곽소하'], safe: ['pr_namgung_muhyeok', 'pr_ju_baekdo', 'pr_namgung_rin', 'pr_wonji', 'pr_do_cheongha'],
  ...both('정파는 군령에 적힌 길로 뒷줄을 빼냈다. 소림의 혜명과 화산의 곽소하, 남궁 방계의 젊은이들이 그 길로 돌아왔다.') });
plus('saeoe_leave', { need: { peer: ['pr_seol_harin', 'pr_yeom_sohwa'], after: ['bingung_war'] },
  ...both('빙궁 앞에서는 피가 흐르지 않았다. 빙궁의 설하린이 얼음물에서 건진 적장 염소화가 제 병력의 활을 거두게 했기 때문이다.') });
plus('pursuit', { need: { peer: ['pr_yeon_bihong'], mark: ['bihong_stayed'] }, ...both('화산은 추격대에 사람을 보태지 않았다. 연비홍이 떠나려던 사제들을 산문에 붙들어 앉혔다.') });
plus('court_intervenes', { need: { peer: ['pr_gwak_eunseol'] },
  ...both('천산 아래 마을에서 죽은 사람을 집집마다 적은 금의위 밀정 곽은설의 보고가 황제 앞에 올라간 뒤였다.') });
plus('postwar_trial', { need: { peer: ['pr_yeon_bihong'], mark: ['bihong_saw'] },
  ...both('화산의 연비홍은 천산 마을에서 본 것을 제 이름을 걸고 말했다. 장로들은 막지 못했고, 원정을 이끈 사람 셋도 함께 파문되었다.') });
plus('shadow_cult', { need: { peer: ['pr_yayul_cho'] }, ...both('천산이 무너지던 밤 그를 업고 나온 야율초가 여전히 문 앞에 서 있었다.') });
plus('cult_guerrilla',
  { need: { peer: ['pr_yeon_bihong'] }, ...both('화산에서는 매화검수를 이끄는 연비홍이 맨 앞에서 막았다.') },
  { need: { peer: ['pr_bang_soyeon'], after: ['haomun_luoyang'] }, ...both('하오문 낙양 지부장 방소연이 습격의 낌새를 미리 알려 상단 여럿이 길을 바꿔 살았다.') },
  { need: { alive: ['혁천기'], peer: ['pr_yayul_cho'], mark: ['child_spared'] }, ...both('이상하게도 아이가 있는 집과 행랑은 건드리지 않았다. 교주가 그렇게 명했다고 한다.') },
  { need: { alive: ['혁천기'], mark: ['child_sold'] }, ...both('교가 맨 먼저 친 곳은 스무남은 해 전에 어린 교주를 추격대에 고발한 고을이었다.') });
plus('haomun_split',
  { need: { mark: ['bang_open'] }, swap: true, t: '하오문주 노안석이 후계를 정하지 않고 죽었다. 낙양 지부장 방소연은 본거의 빚 문서를 장터 한가운데서 태웠다. 빚으로 매여 귀 노릇을 하던 기녀와 점소이 수백이 풀려났고, 북경 지부는 동창에 팔 문서가 없어졌다. 풀려난 사람들 가운데 절반이 제 발로 돌아와 방소연을 문주로 세웠다.', hear: '하오문 낙양 지부장 방소연이 본거의 빚 문서를 장터에서 다 태웠다고 한다. 빚에 매인 사람들이 풀려났는데, 절반이 제 발로 돌아와 방소연을 문주로 세웠다는 것이다.' },
  { need: { mark: ['bang_keep'] }, swap: true, t: '하오문주 노안석이 후계를 정하지 않고 죽었다. 낙양 지부장 방소연이 본거의 빚 문서를 쥐고 지부들을 불러 앉혔다. 북경을 뺀 모든 지부가 방소연을 문주로 세웠다.', hear: '하오문주가 죽었는데 하오문은 갈라지지 않았다. 낙양의 방소연이 문서를 쥐고 지부들을 묶어 새 문주가 되었다고 한다. 북경만 떨어져 나갔다.' },
  { need: { peer: ['pr_so_okran'] }, ...both('무창 국밥집 딸 소옥란이 부문주가 되어 방소연 밑에서 장강의 지부를 모두 맡았다.') });
plus('river_head', { need: { peer: ['pr_yuk_sochil'] }, ...both('부총채주에는 함께 토벌을 피해 살아남은 육소칠이 앉았다.') });
plus('warring_peak', { need: { peer: ['pr_ma_cheolgu'], mark: ['docks_free'] }, ...both('부방주 마철구가 받아 낸 약조로, 흑수방의 부두에서는 짐꾼의 품삯을 떼지 않는다.') },
  { need: { peer: ['pr_gang_soeo'], after: ['river_head'] }, ...both('수로채 총채주 강소어는 싸우지 않고 물길을 내주는 대신 어촌의 그물에는 손대지 않는다는 말을 받아 냈다.') });
plus('cult_14', { need: { after: ['seal_kept'] }, swap: true, t: '늙은 혁천기가 비무 끝에 제자 갈문영에게 자리를 내주고 그해에 숨을 거두었다. 금지된 마공은 끝내 봉인된 채로 넘어갔다.', hear: '교주 혁천기가 제자 갈문영에게 비무로 자리를 내주고 죽었다.' });

plus('cult_guerrilla',
  { need: { peer: ['pr_ha_somae'], mark: ['cure_open'], after: ['yakdang', 'tang_head'] }, ...both('교의 독은 예전만큼 사람을 죽이지 못했다. 의약당주 하소매가 해독약 만드는 법을 고을마다 미리 알리고, 당가 가주 당천우가 집안의 비방을 풀어 준 덕이다.') },
  { need: { peer: ['pr_jegal_seo'], mark: ['empty_camps'], after: ['league_brain'] }, ...both('교가 친 곳의 절반은 빈집이었다. 총군사 제갈서가 불만 켜 두고 사람을 뺀 자리였다.') },
  { need: { peer: ['pr_ulgar'], mark: ['steppe_fire'], after: ['steppe_head'] }, ...both('북쪽 길로 돌아오던 무리는 울가르의 봉화에 들켜 되돌아갔다.') },
  { need: { peer: ['pr_ok_soyeon'], mark: ['kunlun_open'], after: ['kunlun_head'] }, ...both('곤륜산 아래 고을 사람들은 옥소연이 열어 둔 산문으로 올라가 모두 살았다.') },
  { need: { peer: ['pr_myocheong', 'pr_umun_gyeol'], mark: ['sichuan_pact'] }, ...both('사천에서는 아미와 청성이 처음으로 한 진을 짜서 막았다.') });
plus('sacrifice', { need: { peer: ['pr_so_yeonbi'], mark: ['fire_kids'], after: ['fire_head'] }, ...both('그러나 제단에 세우려던 아이들은 한 명도 없었다. 성화각주 소연비가 미리 산에서 내려보냈다. 그는 각주 자리에서 쫓겨났다.') });
for (const id of ['river_holds', 'warring_peak']) plus(id, { need: { peer: ['pr_tak_daeho', 'pr_gang_soeo'], after: ['hill_river'] }, ...both('녹림의 탁대호가 맹약대로 산길을 닫아 흑수방의 곡식이 석 달을 돌아가야 했다.') });

// 땅과 물길도 따라 움직인다(v2/data/side.js의 셈)
if (W.LAND) W.LAND.step.push({ on: 'river_house', take: { river: ['guazhou'] } }, { on: 'river_holds', take: { river: ['yichang', 'sanxia', 'guazhou'] } }, { on: 'river_shares', take: { heishui: ['jingzhou'], river: ['yichang', 'sanxia'] } });
})(typeof window !== 'undefined' ? window : globalThis);
