// 태생의 버릇과 체질, 살아온 이야기가 남기는 특성.
(function (G) {
const M = (id, n, e, fx) => ({ id: 's_' + id, n, e, fx, tier: '범품', c: '성정', w: 5 });
const minor = [
  M('watch', '눈치 빠른 아이', '지략 판정 +5', { check: { 지략: 5 } }),
  M('soft', '마음 약한 아이', '성품 판정 +5, 결단 −5', { check: { 성품: 5 }, resolve: -5 }),
  M('grit', '질긴 성미', '의지 판정 +5', { check: { 의지: 5 } }),
  M('shy', '낯을 가림', '첫 호감 −5', { bond: { start: -5 } }),
  M('smile', '잘 웃는 얼굴', '첫 호감 +5', { bond: { start: 5 } }),
  M('count', '셈이 빠름', '장사 판정 +5', { check: { 장사: 5 } }),
  M('ear', '귀가 밝음', '반응 판정 +5', { check: { 반응: 5 } }),
  M('hand', '야무진 손', '정교 성장 ×1.1', { grow: { 정교: { mul: 1.1 } } }),
  M('feet', '가벼운 발', '도주 판정 +5', { check: { 도주: 5 } }),
  M('patient', '기다릴 줄 앎', '정신력 판정 +5', { check: { 정신력: 5 } }),
  M('rush', '성급한 버릇', '결단 +5, 지략 판정 −5', { resolve: 5, check: { 지략: -5 } }),
  M('book', '책을 가까이함', '학식 성장 ×1.1', { grow: { 학식: { mul: 1.1 } } }),
  M('memorize', '한 번 들으면 기억함', '이해 판정 +5', { check: { 이해: 5 } }),
  M('frugal', '푼돈을 아낌', '생업 판정 +5', { check: { 생업: 5 } }),
  M('honest', '거짓말을 못함', '성품 +5, 지략 판정 −5', { check: { 성품: 5, 지략: -5 } }),
  M('suspicious', '의심이 많음', '함정 판정 +5, 호감 성장 ×0.9', { check: { 함정: 5 }, bond: { rate: 0.9 } }),
  M('trust', '사람을 잘 믿음', '호감 성장 ×1.1', { bond: { rate: 1.1 } }),
  M('stubborn', '꺾이지 않는 고집', '의지 +5, 설득 판정 −5', { check: { 의지: 5, 설득: -5 } }),
  M('night', '밤눈이 밝음', '잠입 판정 +5', { check: { 잠입: 5 } }),
  M('cold', '추위를 탐', '회복 성장 ×0.9', { grow: { 회복: { mul: 0.9 } } }),
  M('heat', '더위를 탐', '지속 성장 ×0.9', { grow: { 지속: { mul: 0.9 } } }),
  M('work', '일손이 부지런함', '생업 판정 +5', { check: { 생업: 5 } }),
  M('dream', '몽상이 많음', '깨달음 ×1.05', { enlight: { mul: 1.05 } }),
  M('care', '남을 먼저 살핌', '가족 판정 +5', { check: { 가족: 5 } }),
  M('fight', '승부욕', '비무 판정 +5', { check: { 비무: 5 } }),
  M('steady', '흔들리지 않는 손', '암기 판정 +5', { check: { 암기: 5 } }),
  M('river', '물과 친함', '생존 판정 +5', { check: { 생존: 5 } }),
  M('mountain', '산길에 익숙함', '길 판정 +5', { check: { 길: 5 } }),
  M('quiet', '홀로 닦는 버릇', '수련 ×1.05', { train: { mul: 1.05 } }),
  M('promise', '약속을 무겁게 여김', '의지 판정 +5, 호감 성장 ×1.1', { check: { 의지: 5 }, bond: { rate: 1.1 } }),
  M('yin', '음한체', '음 내공 성장 ×1.2, 음기 쪽으로 기운다', { ng: { 음: { mul: 1.2 } }, qi: { yy: -2 } }),
  M('yang', '화기체', '양 내공 성장 ×1.2, 양기 쪽으로 기운다', { ng: { 양: { mul: 1.2 } }, qi: { yy: 2 } }),
  M('tao', '도골', '도가의 맑은 기운이 잘 쌓인다', { qi: { jeong: 1.3 }, enlight: { mul: 1.05 } }),
  M('buddha', '불연', '정신력 판정 +5, 정기가 쌓인다', { qi: { jeong: 1.2 }, check: { 정신력: 5 } }),
  M('demon', '마기 친화', '마기가 잘 쌓인다', { qi: { ma: 1.3 } }),
  M('wood', '목기체', '목 내공 성장 ×1.2', { ng: { 목: { mul: 1.2 } } }),
  M('metal', '금기체', '금 내공 성장 ×1.2', { ng: { 금: { mul: 1.2 } } }),
  M('water', '수기체', '수 내공 성장 ×1.2', { ng: { 수: { mul: 1.2 } } }),
];
G.TRAITS_MINOR.push(...minor);
const A = (id, n, e, fx) => ({ id: 's_' + id, n, e, fx, tier: '후천', c: '후천', how: '이야기 속 선택과 사건', lose: '-' });
const acquired = [
  A('revenge', '원한의 칼', '생사결 결단 +10, 호감 성장 ×0.9', { resolve: 10, bond: { rate: 0.9 } }),
  A('blood', '핏줄의 각성', '내공 성장 ×1.1', { ng: { mul: 1.1 } }),
  A('dantian', '역천의 단전', '내공 성장 ×1.2', { ng: { mul: 1.2 } }),
  A('debt', '빚진 목숨', '성품 판정 +10', { check: { 성품: 10 } }),
  A('secret', '핏줄의 비밀', '지략 판정 +5', { check: { 지략: 5 } }),
  A('escape', '도망친 포로', '도주 판정 +10, 의지 판정 +5', { check: { 도주: 10, 의지: 5 } }),
];
for (const t of acquired) if (!G.TRAITS_LIFE.some(x => x.n === t.n)) G.TRAITS_LIFE.push(t);
})(typeof window !== 'undefined' ? window : globalThis);
