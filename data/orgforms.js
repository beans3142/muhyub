// 26단계 세력의 체제(docs/phases/p26-orgs.md). 세력마다 형태가 있고, 형태가 기관·수장·돈벌이·평판·승진 방식·교류를 정한다.
// 남의 세력(내가 들어간 곳)에도, 내가 세우는 세력에도 같은 틀을 쓴다. 기관의 kind는 엔진이 읽는 일의 갈래다:
//   lib 서고·비급, law 계율·상벌, train 교습·연무, arms 병기술 전각(검각·도각·권각), pill 약·치료, out 바깥일·임무,
//   money 살림·장부, elder 원로회, guard 지킴·호위, intel 소식·정찰, faith 신앙·포교
(function (G) {
const I = (id, n, head, kind, does, rank) => ({ id, n, head, kind, does, rank: rank || 0 });
const FORMS = {
  great: { n: '대문파', d: '수백 년 이어 온 산문. 배분과 명분이 위계를 정하고, 시험과 공적으로 오른다.', promo: '시험',
    st: { n: '문중 평판', words: ['눈 밖에 난', '이름 없는', '성실한', '믿음직한', '사문의 기둥'], up: '수련·당번·사문의 명', down: '계율 위반·사문 망신' },
    inst: [I('lib', '장경각', '각주', 'lib', '비급을 지키고 열람과 필사를 맡는다'), I('law', '계율원', '원주', 'law', '계율을 세우고 상벌을 내린다'),
      I('train', '전공원', '원주', 'train', '삼대제자의 교습과 대련을 맡는다'), I('arms', '{병}각', '{병}주', 'arms', '사문의 병기술을 갈고 닦는다', 2),
      I('pill', '약당', '당주', 'pill', '영약을 빚고 다친 이를 돌본다'), I('out', '외당', '외당주', 'out', '산문 밖의 일과 속가제자를 맡는다'),
      I('money', '재무전', '전주', 'money', '전답과 시주, 살림을 맡는다', 1), I('elder', '장로원', '대장로', 'elder', '장로들이 모여 큰일을 정한다', 8)],
    income: ['donor', 'farm', 'pharmacy', 'escortShare'], exch: ['spar', 'envoy', 'pillTrade', 'guest'] },
  mid: { n: '중소 문파', d: '한 고을, 한 산자락을 지키는 문파. 장문인과 장로 몇이 살림까지 함께 꾸린다.', promo: '시험',
    st: { n: '문중 평판', words: ['눈 밖에 난', '이름 없는', '쓸 만한', '믿음직한', '사문의 기둥'], up: '수련·잡무·바깥일', down: '말썽·사문 망신' },
    inst: [I('lib', '서각', '각주', 'lib', '몇 권 안 되는 비급과 장부를 지킨다'), I('train', '연무청', '교두', 'train', '제자들의 기초와 대련을 맡는다'),
      I('pill', '약방', '방주', 'pill', '약재를 다루고 고을에 약을 판다'), I('out', '외원', '총관', 'out', '고을의 부탁과 호위 일을 맡는다')],
    income: ['tuition', 'escortShare', 'pharmacy', 'farm'], exch: ['spar', 'guest', 'alliance'] },
  evil: { n: '사파 문파', d: '힘이 곧 자리다. 위에 바칠 몫을 아래에서 걷고, 자리는 꺾어서 빼앗는다.', promo: '도전',
    st: { n: '무리 안의 체면', words: ['짓밟히는', '얕보이는', '한몫하는', '두려운', '누구도 못 건드리는'], up: '수금·싸움·윗사람의 일', down: '겁먹음·몫을 떼먹음' },
    inst: [I('law', '형당', '당주', 'law', '배신자와 몫을 떼먹은 자를 다스린다'), I('force', '혈전대', '대주', 'guard', '싸움판에 앞장서는 무리'),
      I('out', '외당', '외당주', 'out', '보호비를 걷고 구역을 지킨다'), I('lib', '비고', '비고주', 'lib', '빼앗아 모은 비급을 쌓아 둔다', 2),
      I('pill', '독방', '방주', 'pill', '독과 약을 함께 다룬다', 1)],
    income: ['protection', 'gambling', 'brothel', 'contract'], exch: ['turf', 'tribute', 'guest'] },
  clanJ: { n: '정파 세가', d: '한 성씨가 대대로 일군 집안. 피가 서열을 정하고, 가주가 자리를 내린다.', promo: '지명',
    st: { n: '가문 안의 신임', words: ['가주의 눈 밖에 난', '그냥 핏줄인', '쓸 만한', '가주가 믿는', '가문의 얼굴'], up: '가업·무사대 일·가주의 명', down: '가문 망신·가법 위반' },
    inst: [I('elder', '원로회', '원로', 'elder', '가문의 어른들이 가법을 지킨다', 6), I('guard', '무사대', '대주', 'guard', '장원과 가문의 땅을 지킨다'),
      I('money', '총관부', '총관', 'money', '장부와 가업, 하인들을 맡는다'), I('lib', '가전 서각', '각주', 'lib', '가전 무공을 지킨다', 1),
      I('pill', '약원', '원주', 'pill', '가문의 영약 밭과 약방을 맡는다'), I('trade', '상단', '행수', 'out', '가문의 상단과 전장을 굴린다')],
    income: ['bank', 'caravan', 'farm', 'escortShare'], exch: ['marriage', 'envoy', 'spar', 'guest'] },
  clanS: { n: '사파 세가', d: '돈과 칼로 한 고을을 쥔 집안. 겉은 세가, 속은 수탈이다.', promo: '지명',
    st: { n: '가문 안의 신임', words: ['버려진', '그냥 핏줄인', '쓸 만한', '가주가 믿는', '가문의 칼'], up: '수금·뒷일·가주의 명', down: '배신의 낌새·손해' },
    inst: [I('elder', '원로회', '원로', 'elder', '가문의 어른들이 몫을 나눈다', 6), I('guard', '사병대', '대주', 'guard', '집안의 칼'),
      I('money', '총관부', '총관', 'money', '고리대와 장부를 맡는다'), I('lib', '가전 서각', '각주', 'lib', '가전 무공을 지킨다', 1), I('out', '뒷방', '방주', 'out', '드러낼 수 없는 일을 맡는다')],
    income: ['usury', 'protection', 'gambling', 'tribute'], exch: ['marriage', 'tribute', 'turf'] },
  demon: { n: '마교', d: '교주를 신으로 받드는 교단. 강자가 자리를 잇고, 약자는 제물이 된다.', promo: '도전',
    st: { n: '교 안의 위세', words: ['제물이 될', '하찮은', '쓸 만한', '두려운', '교주가 아는'], up: '포교·싸움·교의 명', down: '나약함·의심' },
    inst: [I('faith', '신전', '향주', 'faith', '교리를 가르치고 신도를 모은다'), I('law', '형당', '당주', 'law', '배교자를 처단한다'),
      I('guard', '혈영대', '대주', 'guard', '교의 칼'), I('lib', '비전각', '각주', 'lib', '마공의 비전을 지킨다', 2),
      I('elder', '호법원', '호법', 'elder', '교주를 지키는 고수들', 7), I('out', '외당', '당주', 'out', '지부와 밖의 일을 맡는다')],
    income: ['offering', 'tribute', 'plunder'], exch: ['tribute', 'turf'] },
  bandit: { n: '산채·수로채', d: '산과 물길에 깃발을 올린 무리. 채주의 말이 곧 법이다.', promo: '도전',
    st: { n: '무리 안의 체면', words: ['짐꾼만도 못한', '졸개인', '한몫하는', '두려운', '채주가 아끼는'], up: '약탈·싸움·채주의 명', down: '겁먹음·몫 빼돌리기' },
    inst: [I('force', '행동대', '대장', 'guard', '길을 막고 짐을 턴다'), I('intel', '망루', '척후장', 'intel', '길손과 관군의 움직임을 본다'),
      I('money', '장물 창고', '창고지기', 'money', '턴 짐을 쌓고 장물을 넘긴다'), I('elder', '군사막', '군사', 'elder', '채주 곁에서 꾀를 낸다', 4)],
    income: ['toll', 'plunder', 'fence'], exch: ['turf', 'tribute'] },
  beggar: { n: '개방', d: '천하의 거지가 한 몸이다. 매듭 수가 위계이고, 소식이 힘이다.', promo: '공적',
    st: { n: '방 안의 신망', words: ['쫓겨날', '이름 없는', '쓸 만한', '믿음직한', '방주가 아는'], up: '소식·협행·방의 명', down: '방규 위반' },
    inst: [I('intel', '분타', '분타주', 'intel', '고을의 소식을 모은다'), I('law', '집법', '집법장로', 'law', '방규를 다스린다', 4),
      I('train', '전공', '전공장로', 'train', '타구봉과 장법을 가르친다', 2), I('out', '협행대', '대주', 'out', '억울한 이를 돕는다')],
    income: ['alms', 'news'], exch: ['envoy', 'guest'] },
  escort: { n: '표국', d: '표물을 지고 길을 간다. 신용이 곧 밥줄이다.', promo: '공적',
    st: { n: '표국 안의 신용', words: ['못 믿을', '새내기', '쓸 만한', '믿음직한', '표국의 간판'], up: '표행·호위', down: '표물을 잃음' },
    inst: [I('guard', '표행대', '총표두', 'guard', '표물을 지키며 길을 간다'), I('money', '장방', '장방주', 'money', '계약과 장부를 맡는다'),
      I('intel', '마방', '마방주', 'intel', '말과 길, 길목의 소식을 맡는다'), I('train', '연무장', '교두', 'train', '표사들을 단련한다')],
    income: ['escortFee', 'storage'], exch: ['alliance', 'guest'] },
  info: { n: '정보 단체', d: '소식을 사고판다. 아는 것이 힘이고, 입이 무거워야 오래 산다.', promo: '공적',
    st: { n: '안에서의 믿음', words: ['입이 가벼운', '새내기', '쓸 만한', '믿음직한', '문주가 아는'], up: '소식·거래', down: '새 나간 소식' },
    inst: [I('intel', '수집당', '당주', 'intel', '천하의 소식을 모은다'), I('lib', '분석각', '각주', 'lib', '모은 소식을 엮어 읽는다'), I('out', '분타', '분타주', 'out', '고을마다 눈과 귀를 둔다'), I('money', '거래소', '장주', 'money', '소식을 판다')],
    income: ['news'], exch: ['guest'] },
  shadow: { n: '살수·암중 조직', d: '얼굴 없는 자들. 청부와 비밀로 산다.', promo: '공적',
    st: { n: '조직 안의 믿음', words: ['처리될', '쓸모 시험 중인', '쓸 만한', '믿음직한', '막주가 아는'], up: '청부 완수', down: '실패·흔적' },
    inst: [I('train', '훈련원', '교관', 'train', '살수를 기른다'), I('out', '청부당', '당주', 'out', '청부를 받고 나눈다'), I('intel', '그림자', '수장', 'intel', '표적을 살핀다'), I('law', '정리반', '반수', 'law', '배신자를 지운다', 3)],
    income: ['contract', 'news'], exch: [] },
  guard: { n: '관부', d: '나라의 녹을 먹는다. 품계와 상관의 눈이 전부다.', promo: '공적',
    st: { n: '상관의 평', words: ['문책받을', '말단인', '쓸 만한', '믿음직한', '천거받을'], up: '근무·공', down: '실수·뒷돈 걸림' },
    inst: [I('guard', '순찰대', '대장', 'guard', '성과 길을 순찰한다'), I('law', '형방', '형방', 'law', '죄인을 다룬다'), I('money', '호방', '호방', 'money', '세금과 장부를 맡는다'), I('intel', '첩보', '첩보장', 'intel', '강호의 움직임을 살핀다', 2)],
    income: ['salary'], exch: ['envoy'] },
  league: { n: '무림맹', d: '정파의 연합. 큰 문파의 목소리가 크다.', promo: '공적',
    st: { n: '맹 안의 신망', words: ['의심받는', '이름 없는', '쓸 만한', '믿음직한', '맹주가 아는'], up: '맹의 임무', down: '사파와 내통 의심' },
    inst: [I('elder', '군사부', '군사', 'elder', '맹의 계책을 짠다', 6), I('guard', '순찰단', '단주', 'guard', '사파와 마교를 막는다'), I('intel', '천리각', '각주', 'intel', '천하의 소식을 모은다'), I('law', '집법당', '당주', 'law', '맹규를 다스린다', 3)],
    income: ['donor'], exch: ['envoy', 'guest'] },
};
// 돈벌이: 세력이 한 해 버는 길과 그 길이 아래 사람에게 맡기는 일
const INCOME = {
  donor: { n: '속가 기부', d: '부잣집이 자제를 맡기며 바치는 돈', job: '속가 집안의 자제를 맞고 돌본다' },
  farm: { n: '전답 소작', d: '산 아래 논밭을 소작으로 내준다', job: '소작료를 걷고 소작인의 사정을 듣는다' },
  pharmacy: { n: '약방', d: '문파 이름을 걸고 약을 판다', job: '약재를 말리고 장터에서 약을 판다' },
  escortShare: { n: '표국 지분', d: '아는 표국의 지분을 쥐고 호위를 보낸다', job: '표행에 사문의 이름으로 따라간다' },
  tuition: { n: '무관 수강료', d: '고을 아이들에게 기초를 가르치고 받는다', job: '고을 아이들에게 기초를 가르친다' },
  protection: { n: '보호비', d: '구역의 가게에서 다달이 걷는다', job: '가게를 돌며 보호비를 걷는다' },
  gambling: { n: '도박장', d: '도박장을 열거나 뒤를 봐준다', job: '도박장의 시비를 정리한다' },
  brothel: { n: '기루 뒷배', d: '기루의 뒤를 봐주고 몫을 받는다', job: '기루에서 난동 부리는 손님을 내보낸다' },
  contract: { n: '청부', d: '돈을 받고 남의 일을 처리한다', job: '청부를 받아 처리한다' },
  bank: { n: '전장', d: '돈을 맡고 빌려주는 전장을 굴린다', job: '전장의 빚을 받으러 간다' },
  caravan: { n: '상단', d: '가문의 상단이 물건을 실어 나른다', job: '상단을 따라 길을 간다' },
  usury: { n: '고리대', d: '급한 이에게 높은 이자로 빌려준다', job: '빚을 받으러 간다' },
  tribute: { n: '상납', d: '아래 세력이 위로 바치는 몫', job: '상납을 걷거나 바치러 간다' },
  offering: { n: '신도 헌금', d: '신도들이 바치는 재물', job: '신도들에게 헌금을 거둔다' },
  plunder: { n: '약탈', d: '길손과 마을을 턴다', job: '약탈에 나선다' },
  toll: { n: '통행세', d: '길목과 물길을 막고 걷는다', job: '길목에서 통행세를 받는다' },
  fence: { n: '장물 처분', d: '턴 물건을 장물아비에게 넘긴다', job: '장물을 넘기러 간다' },
  alms: { n: '동냥과 시주', d: '거지들의 동냥과 협객들의 시주', job: '장터에서 동냥하며 소식을 모은다' },
  news: { n: '소식 판매', d: '모은 소식을 판다', job: '소식을 사고판다' },
  escortFee: { n: '표행 삯', d: '표물을 맡아 나르고 받는 삯', job: '표행에 나선다' },
  storage: { n: '창고 보관', d: '값진 물건을 맡아 둔다', job: '창고를 지킨다' },
  salary: { n: '녹봉', d: '나라에서 내리는 녹', job: '맡은 근무를 선다' },
};
// 교류: 같은 편 세력끼리 오가는 일
const EXCH = {
  spar: '교류 비무', envoy: '사절', pillTrade: '영약 교환', guest: '손님 맞기', alliance: '맹약', marriage: '혼담', turf: '구역 다툼', tribute: '상납',
};
// 형태 고르기: 세력 데이터의 lad·t·위상으로 정한다
function formOf(f) {
  if (!f) return 'mid';
  if (f.form) return f.form;
  const lad = f.lad, t = f.t;
  if (lad === 'clan') return t === '정' || t === '중' ? 'clanJ' : 'clanS';
  if (lad === 'demon') return 'demon';
  if (lad === 'bandit') return 'bandit';
  if (lad === 'beggar') return 'beggar';
  if (lad === 'escort') return 'escort';
  if (lad === 'info') return 'info';
  if (lad === 'assassin' || lad === 'shadow') return t === '마' ? 'demon' : 'shadow';
  if (lad === 'guard') return 'guard';
  if (lad === 'league') return 'league';
  if (t === '사' || t === '마') return 'evil';
  return (f.prestige || 1) >= 3 || /구파일방/.test(f.cat || '') ? 'great' : 'mid';
}
// 내가 세우는 세력의 종류별로 고를 수 있는 형태
const FOUND_FORMS = { 문파: ['mid', 'great', 'evil'], 방회: ['evil', 'beggar', 'info'], 산채: ['bandit'], 상단: ['escort', 'clanJ'], 교단: ['demon'] };
G.ORG_FORMS = FORMS; G.ORG_INCOME = INCOME; G.ORG_EXCH = EXCH; G.ORG_FOUND = FOUND_FORMS; G.orgFormOf = formOf;
})(typeof window !== 'undefined' ? window : globalThis);
