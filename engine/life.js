// 한 생을 돌리는 엔진. 규칙: docs/p10-engine.md(구조), 1~9단계 문서(수치).
// DOM을 쓰지 않는다. 한 생은 생성기로 흐른다: 갈림길에서 {ask}를 내보내고, 고른 번호를 받아 이어 간다.
// 필요 데이터: ORIGINS, TRAITS*, ARTS, ART_ACCESS, FACTIONS, LADDERS, CAREERS, CAREER_FRAMES, CAREER_RULE, WEALTH,
// EVENT_TEMPLATES, EVENT_TWISTS, EVENT_THREADS, EVENT_RULES, PLACES2, REGIONS, STARTS, NAME_STYLE, SURNAME_*, EPITHET, WORLDSIM(선택)
(function (G) {
const LIFE = {};

// ---------- 굴림 ----------
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function J(w, p) {
  w = String(w); const base = w.replace(/\s*\([^)]*\)$/, '').replace(/[」』"]$/, '').replace(/<[^>]+>/g, ''); const c = base.charCodeAt(base.length - 1), has = c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0;
  const rieul = has && (c - 0xAC00) % 28 === 8;
  const m = { 이가: ['이', '가'], 을를: ['을', '를'], 은는: ['은', '는'], 과와: ['과', '와'], 으로: [rieul ? '로' : '으로', '로'], 이다: ['이다', '다'], 아야: ['아', '야'], 이라: ['이라', '라'] }[p];
  return w + (has ? m[0] : m[1]);
}
const num = n => Math.round(n).toLocaleString('ko-KR');
// 받침 따라 '이었다/였다'
const ESS = w => String(w) + (J(w, '이가').slice(String(w).length) === '이' ? '이었다' : '였다');
// 돈(12단계 4장): 은 1냥 = 동전 1,000문. 내부 셈은 그대로 두고, 화면 글은 말로 읽는다
// (2026-12-15: 플레이어 글에 숫자를 쓰지 않는다는 AGENTS.md 규칙. 생 하나에 「175냥 420문」 같은 금액이 수백 번 나왔다)
// 말은 늘 받침 있는 낱말(냥·돈·푼)로 끝나 뒤에 붙는 조사(을·이)가 바뀌지 않는다. 앞에 「은자」를 붙인 글이 있으므로 은자는 넣지 않는다
function moneyExact(n) {
  const coins = Math.max(0, Math.round((n || 0) * 1000));
  if (coins < 1000) return coins + '문';
  const silver = Math.floor(coins / 1000), rest = coins % 1000;
  if (silver < 10000) return silver.toLocaleString('ko-KR') + '냥' + (rest ? ' ' + rest + '문' : '');
  const man = Math.floor(silver / 10000), remainder = silver % 10000;
  return man.toLocaleString('ko-KR') + '만' + (remainder ? ' ' + remainder.toLocaleString('ko-KR') : '') + '냥';
}
const NATIVE = ['한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], TENS = ['스무', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'], SINO = ['', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
function money(n) {
  n = Math.max(0, n || 0);
  if (n < 0.05) return '푼돈'; if (n < 0.3) return '동전 몇 푼'; if (n < 0.95) return '한 냥이 채 안 되는 돈';
  if (n < 10.5) return NATIVE[Math.max(1, Math.round(n)) - 1] + ' 냥';
  if (n < 20) return '열 냥 남짓'; if (n < 100) return TENS[Math.floor(n / 10) - 2] + (n % 10 < 0.5 ? ' 냥' : ' 냥 남짓');
  if (n < 1000) { const h = Math.floor(n / 100); return h === 1 ? '백 냥 남짓' : SINO[h - 1] + '백여 냥'; }
  if (n < 10000) { const k = Math.floor(n / 1000); return k === 1 ? '천여 냥' : SINO[k - 1] + '천여 냥'; }
  if (n < 100000) { const m = Math.floor(n / 10000); return m === 1 ? '만여 냥' : SINO[m - 1] + '만여 냥'; }
  return '수십만 냥';
}
// 쌀값 눈금: 1석 ≈ 1냥
function riceOf(n) { return n < 1 ? '쌀 몇 되 값' : n < 2 ? '쌀 한 섬 값' : `쌀 ${money(n).replace(/냥/, '섬')} 값`; }
LIFE.money = money; LIFE.moneyExact = moneyExact; LIFE.riceOf = riceOf;
// 플레이어 글에 숫자를 쓰지 않는다(AGENTS.md 2026-12-14). 사파 글의 금액과 머릿수는 말로 읽는다(money()는 여러 화면이 쓰므로 그대로 두고, 바꾼 곳만 이것을 쓴다)
function moneyWord(n) { n = n || 0; return n < 0.05 ? '푼돈' : n < 1 ? '동전 몇 푼' : n < 3 ? '은자 한두 냥' : n < 10 ? '은자 몇 냥' : n < 20 ? '은자 열 냥 남짓' : n < 100 ? '은자 수십 냥' : n < 1000 ? '은자 수백 냥' : n < 10000 ? '은자 수천 냥' : '은자 수만 냥'; }
// 머릿수: 「열한 명」→「여남은 명」, 「서른두 명」→「서른 명 남짓」. 늘 「명」으로 끝나 뒤에 조사를 붙인다
function menWord(n) { n = Math.round(n || 0); if (n <= 0) return '몇 명'; if (n <= 10) return ['한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][n - 1] + ' 명'; if (n <= 14) return '여남은 명'; if (n <= 19) return '열댓 명'; if (n < 100) return ['스무', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'][Math.floor(n / 10) - 2] + ' 명 남짓'; return n < 200 ? '백여 명' : n < 1000 ? '수백 명' : n < 10000 ? '수천 명' : '수만 명'; }
LIFE.moneyWord = moneyWord; LIFE.menWord = menWord;
// 나이·횟수·햇수를 말로(2026-12-15, AGENTS.md 숫자 금지). nativeN은 뒤에 단위가 붙는 꼴(한·두·스무·스물세)이다
function nativeN(n) { n = Math.max(1, Math.round(n || 0)); if (n >= 100) return '백' + (n % 100 ? nativeN(n % 100) : ''); const t = Math.floor(n / 10), o = n % 10; if (n === 20) return '스무'; return ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'][t] + ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'][o]; }
const ageWord = n => nativeN(n) + ' 살';
const timesWord = n => n <= 10 ? nativeN(n) + ' 번' : n < 100 ? nativeN(Math.floor(n / 10) * 10) + ' 번 남짓' : '백 번 남짓';
const yearsWord = n => { n = Math.max(1, Math.round(n || 0)); return n <= 10 ? nativeN(n) + ' 해' : n < 20 ? '십여 년' : n < 100 ? ['', '이', '삼', '사', '오', '육', '칠', '팔', '구'][Math.floor(n / 10) - 1] + '십여 년' : '백 년 넘게'; };
const monthsWord = n => { n = Math.max(1, Math.round(n || 0)); return n === 1 ? '한 달' : n <= 3 ? nativeN(n) + ' 달' : n <= 6 ? '몇 달' : n <= 12 ? '반년 넘게' : '한 해 넘게'; };

// 화면에 나가는 글의 숫자를 말로 바꾼다(2026-12-15). 글을 쓴 곳이 수백 군데라 say()와 갈림길 글이 지나는 한 곳에서 고친다.
// 사용자가 괜찮다고 한 「N성」「N년 만에」와 연대(네 자리 해), 태그 안은 건드리지 않는다. 바꾼 말 뒤의 조사는 받침에 맞춰 다시 붙인다
const sinoN = n => { const D = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'], t = Math.floor(n / 10), o = n % 10; return (t ? (t > 1 ? D[t] : '') + '십' : '') + D[o] || '영'; };
const MONTH_W = ['정월', '이월', '삼월', '사월', '오월', '유월', '칠월', '팔월', '구월', '시월', '동짓달', '섣달'];
const rePart = (w, p) => !p ? w : J(w, { 을: '을를', 를: '을를', 이: '이가', 가: '이가', 은: '은는', 는: '은는', 과: '과와', 와: '과와', 으로: '으로', 로: '으로' }[p] || '') || w + p;
function numFix(t) {
  if (typeof t !== 'string' || !/\d/.test(t)) return t;
  return t.split(/(<[^>]*>)/).map(seg => seg.startsWith('<') ? seg : seg
    .replace(/(?<![\d,])(\d{1,3}(?:,\d{3})*)냥(?: (\d{1,3})문)?/g, (_, a, b) => money(+a.replace(/,/g, '') + (b ? +b / 1000 : 0)))
    .replace(/(?<![\d,냥 ])(\d{1,3})문(?![가-힣])/g, (_, a) => money(+a / 1000))
    .replace(/(?<!\d)(\d{1,3})년 전/g, (_, a) => yearsWord(+a) + ' 전')
    .replace(/(?<!\d)(\d{1,3})년째/g, (_, a) => yearsWord(+a) + '째')
    .replace(/(?<!\d)(\d{1,3})년(쯤|가량|남짓| ?동안|간|여|도|씩|마다|이나|이면|에)/g, (_, a, t) => { const w = yearsWord(+a), v = /해$/.test(w); t = t.trim(); return w + ({ 남짓: ' 남짓', 동안: ' 동안', 간: ' 동안', 여: ' 남짓', 이나: v ? '나' : '이나', 이면: v ? '면' : '이면' }[t] ?? t); }) // 「12년쯤」「3년 동안」(2026-12-15 회귀 시험)
    .replace(/(?<!\d)(\d{1,3})년이다/g, (_, a) => yearsWord(+a) + (yearsWord(+a).endsWith('해') ? '다' : '이다'))
    .replace(/(?<!\d)(\d{1,3})년(?! 만)(을|이|은|과|으로)?(?![가-힣])/g, (_, a, p) => rePart(yearsWord(+a), p))
    .replace(/(?<!\d)(\d{1,3})(?:세|살)(?= 때| 되던|[,.\s"」)]|에|이|은|을|과|로|$)/g, (_, a) => ageWord(+a))
    .replace(/(?<!\d)(\d{1,3})달(이|을|은|과|으로)?(?![가-힣])/g, (_, a, p) => rePart(monthsWord(+a), p))
    .replace(/(?<!\d)(\d{1,3})명/g, (_, a) => nativeN(+a) + ' 명')
    .replace(/(?<!\d)(\d{1,3})번째/g, (_, a) => (+a === 1 ? '첫' : nativeN(+a)) + ' 번째')
    .replace(/(?<!\d)(\d{1,3})번(?![가-힣])/g, (_, a) => timesWord(+a))
    .replace(/(?<!\d)(\d{1,3})번(이|을|은)/g, (_, a, p) => timesWord(+a) + p)
    .replace(/(?<!\d)(\d{1,3})회전/g, (_, a) => nativeN(+a) + ' 합째')
    .replace(/(?<!\d)(\d{1,3})합째/g, (_, a) => nativeN(+a) + ' 합째')
    .replace(/(?<![\d.])(\d{1,3})여 ?(명|사람|척|채|곳|리)/g, (_, a, u) => nativeN(Math.round(+a / 10) * 10 || +a) + ' ' + u + ' 남짓') // 「32여 명」→「서른 명 남짓」
    .replace(/(?<![\d.])(\d{1,3}) ?가지(?![가-힣])|(?<![\d.])(\d{1,3})가지(를|가|의|는|도|로)/g, (_, a, b, p) => nativeN(+(a || b)) + ' 가지' + (p || ''))
    .replace(/(?<![\d.])(\d{1,3}) ?곳(?![가-힣])/g, (_, a) => nativeN(+a) + ' 곳')
    .replace(/(?<![\d.])(\d{1,3})곳(이다|이었다|에|을|의|이)/g, (_, a, p) => nativeN(+a) + ' 곳' + p)
    .replace(/(?<![\d.가-힣])(\d{1,3})(이었다|이다|이었고|이고)(?![가-힣])/g, (_, a, p) => { const w = cardN(+a), bat = /[하둘셋넷섯곱덟홉열물른흔쉰순른]$/.test(w) && !/[하]$/.test(w); return w + (bat ? p : p.replace(/^이/, '')).replace(/^었/, '였'); }) // 「돌아온 것은 11이었다」(2026-12-15 회귀 시험)
    .replace(/(?<![\d.])(\d{1,3}) ?(섬|짐|자루|필|근|되|척|마리|벌|권|그루|가마|수레|첩|알|통|궤짝|상자|합)(?=(?:[을를이가은는도의와과로에만]|으로)?(?![가-힣]))/g, (_, a, c) => nativeN(+a) + ' ' + c) // 물건(「4짐을」처럼 조사가 붙어도)
    .replace(/(?<![\d.])(\d{1,3})개(다|였다|이다|가|를|의|도|씩|째)?(?![가-힣])/g, (_, a, p) => nativeN(+a) + ' 개' + (p || '')) // 「상단이 5개다」(2026-12-15 회귀 시험)
    .replace(/(?<![\d.])([1-5])차 (정마대전|무림대전|대전|정벌|원정)/g, (_, a, w) => ['', '첫', '두 번째', '세 번째', '네 번째', '다섯 번째'][+a] + " " + w) // 물건을 세는 말(2026-12-15 회귀 시험: 「군량 8섬, 철 3짐」)
    .replace(/(?<!\d)(\d{1,2})해(를|가|는|도)?(?![가-힣])/g, (_, a, p) => rePart(yearsWord(+a), p))
    .replace(/(?<!\d)(\d{1,2})단(?=[\s:」에의을이은까로,.]|$)/g, (_, a) => (['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째'][+a - 1] || sinoN(+a)) + ' 단')
    .replace(/(?<!\d)(\d{1,2})(결|대|강)(?=[\s:」에의을이은까로,.]|$)/g, (_, a, u) => +a === 9 && u === '결' ? '구결(九結)' : sinoN(+a) + u) // 개방의 매듭, 몇 대 교주, 몇 강
    .replace(/(?<!\d)(1[0-2]|[1-9])월(?=[,\s에])/g, (_, a) => MONTH_W[+a - 1])
  ).join('');
}
LIFE.numFix = numFix;
LIFE.nativeN = nativeN; LIFE.ageWord = ageWord; LIFE.timesWord = timesWord; LIFE.yearsWord = yearsWord; LIFE.monthsWord = monthsWord;
// 머릿수를 느낌으로(2026-12-03): "우리 몇이 서너 배 되는 적과", "혼자서 떼거리와"
LIFE.headcount = function (P, mine, theirs) {
  const few = n => n <= 1 ? '혼자' : n <= 3 ? '몇 안 되는 우리' : n <= 6 ? '우리 대여섯' : n <= 9 ? '열이 채 안 되는 우리' : n <= 14 ? '우리 여남은' : n <= 19 ? '우리 열댓' : n <= 30 ? '우리 스물 남짓' : n <= 99 ? '우리 수십' : n <= 299 ? '우리 백여 명' : '우리 대군'; // 열두 명을 '우리 수십', 예닐곱을 '여남은', 서른 남짓을 '대군'이라 했다(2026-12-09 QA)
  const r = theirs / Math.max(1, mine);
  const them = theirs <= 3 ? '몇 안 되는 적' : r >= 4 ? '몇 배나 되는 적' : r >= 1.8 ? '곱절은 되는 적' : r >= 1.2 ? '조금 더 많은 적' : r >= 0.8 ? '비슷한 수의 적' : '그보다 적은 적';
  return mine <= 1 ? (theirs <= 1 ? '혼자서 한 사람과 ' : theirs <= 3 ? '혼자서 몇 사람과 ' : '혼자서 떼거리와 ') : `${J(few(mine), '이가')} ${them}과 `;
};
// 자발적인 유료 의뢰는 전액을 지불할 때만 실행한다. 손실·벌금 효과와 구분한다.
function pay(P, amount) {
  const have = Math.round(P.wealth * 1000), due = Math.round(amount * 1000);
  if (have < due) { say(P, `${money(amount)}을 치르기에는 돈이 모자랐다.`, 'muted', P.month); return false; }
  P.wealth = (have - due) / 1000;
  return true;
}

// ---------- 표 (1·2단계) ----------
// 생사경(8): 달마·장삼봉 같은 전설 속 인물의 경지. 사람의 몸으로 생사의 경계를 넘었다
const REALMS = ['범인', '삼류', '이류', '일류', '절정', '초절정', '화경', '현경', '생사경'];
const MULT = [1, 1, 1.5, 2, 3, 5, 8, 15, 30];
// 24단계(사용자 요청 2026-12-02): 범인 10 → 현경 억 단위. 경지 사이 간격을 크게 벌렸다(이웃 경지 6·5·6.7·7.5·10·13·15·17배)
const BASEV = [10, 60, 300, 2000, 15000, 150000, 2000000, 30000000, 500000000];
const KQ = [1, 1, 1, 1, 0.95, 0.9, 0.85, 0.8, 0.7], KO = [1, 1, 1, 0.9, 0.8, 0.7, 0.5, 0.35, 0.2];
// 간격이 벌어진 만큼 기울기를 낮춰, 한 경지 위와의 승산은 예전보다 조금 낮은 정도로 맞췄다(예전 기울기와 승산 보존 기울기의 가운데)
const SLOPE = [2, 1.77, 1.73, 1.97, 2.36, 2.72, 3.38, 4.36, 5.45];
const CAPA = [10, 20, 40, 70, 120, 200, 360, 99999, 99999];
const REQQI = [1, 1, 10, 20, 40, 60, 90, 120, 200];
// 다음 경지 조건: [유효 내공, 깨달음, 주무공 최소 등급(0 삼류…), 성(12 기준), 운용, 관문]
// 2026-12-14 사용자: 삼류·이류·일류 구간이 너무 오래 걸린다. 정본(docs/v2-realms.md 1절)대로 삼류~일류는 내공·운용·무공 등급을 요구하지 않는다(기술과 몸의 경지). 이류는 초식 여섯 성, 일류는 견리 깨달음과 초식 열 성(삼류 무공 기준 위력)
const NEXT = [null, [1, 0, 0, 3, 0, null], [0, 0, 0, 6, 0, null], [0, 1, 0, 10, 0, null], [40, 2, 2, 9, 50, '기 발출'], [60, 3, 3, 8, 70, '강기'], [110, 4, 3, 12, 85, '삼화취정'], [160, 5, 4, 11, 95, '천인합일'], [260, 5, 5, 12, 100, '생사현관 너머']]; // 화경 이상 내공 조건: 예전 90·120·200
// 화경부터 문이 좁아진다(2026-12-03 사용자: 특전 켜고 달리면 어지간해서 화경). 예전 [.., 100, 110, 130]
const BREAK_DC = [0, 30, 45, 62, 82, 92, 135, 145, 150]; // 2026-12-14: 화경·현경의 문턱을 더 높였다(장문인·장로 가운데 최강만 화경). 예전 120·132
const GRADES = ['삼류', '이류', '일류', '상승', '절세', '신공'];
const TECH = [1, 1.5, 2.2, 4, 8, 15];
const NGB = [0.5, 0.8, 1, 1.5, 2, 2.5];
const GRADE_DIFF = [1, 0.8, 0.6, 0.45, 0.3, 0.2];
// 경지별 무공 등급마다 오를 수 있는 성(12 기준), 1단계 5-2
const SUNG_CAP = [[3, 1, 0, 0, 0, 0], [12, 8, 5, 3, 1, 0], [12, 12, 8, 5, 3, 2], [12, 12, 12, 8, 5, 4], [12, 12, 12, 10, 8, 6], [12, 12, 12, 12, 10, 8], [12, 12, 12, 12, 12, 11], [12, 12, 12, 12, 12, 12], [12, 12, 12, 12, 12, 12]];
const COMMON_GRADE = [0, 0, 1, 2, 3, 3, 4, 4, 5];
const ENL = ['범안', '견리', '득의', '통달', '조화', '현묘'];
// 깨달음 단계마다 무엇이 보이게 되었는지(2026-12-03 QA: '깨달음이 왔다. 견리의 경지다'만으로는 무엇이 달라졌는지 알 수 없다)
const ENL_LINE = ['', '같은 초식을 수없이 펼치다 손이 멈췄다. 초식마다 왜 그렇게 움직이는지가 처음으로 보였다.', '초식의 모양이 아니라 그 뜻이 손에 잡혔다. 뜻이 같으면 모양을 바꿔 펼쳐도 될 것 같다.', '따로 배운 무공들이 한 줄기로 이어졌다. 검과 장과 보법이 서로 다른 말이 아니었다.', '안의 기운과 밖의 몸이 따로 놀지 않는다. 숨 한 번에 초식이 저절로 따라 나온다.', '상대가 칼을 들기 전에 그 마음이 먼저 보였다. 보이는 것과 보이지 않는 것의 경계가 흐려졌다.'];
const STAGES = ['초입', '완숙', '극'];
const STAGE_K = [1, 1.35, 1.7];
// 스탯 18 (1단계 2-1): [이름, 그릇]. 그릇 '근오'는 (근골+오성)/2
const BRANCH = {
  힘: [['근력', '근골'], ['근질', '근골'], ['발경', '근골']],
  속도: [['순발', '근골'], ['지속', '근골'], ['반응', '근오']],
  맷집: [['체력', '근골'], ['강골', '근골'], ['회복', '근골']],
  기술: [['정교', '오성'], ['유연', '근오'], ['수읽기', '오성']],
  지능: [['이해', '오성'], ['지략', '오성'], ['학식', '오성']],
  마음: [['정신력', '심성'], ['의지', '심성'], ['성품', '심성']],
};
const STAT_BRANCH = {}; for (const [b, l] of Object.entries(BRANCH)) for (const [s] of l) STAT_BRANCH[s] = b;
const MIND = new Set(['지능', '마음']), BODY_BR = new Set(['힘', '속도', '맷집']);
// 무공 종류별 갈래 가중치(1단계 2-5)
const KIND_W = {
  검: [0.15, 0.3, 0.05, 0.4, 0.1], 도: [0.35, 0.25, 0.1, 0.25, 0.05], 권: [0.3, 0.2, 0.25, 0.2, 0.05], 각: [0.3, 0.2, 0.25, 0.2, 0.05],
  장: [0.15, 0.2, 0.1, 0.4, 0.15], 지: [0.15, 0.2, 0.1, 0.4, 0.15], 조: [0.15, 0.2, 0.1, 0.4, 0.15], 창: [0.25, 0.2, 0.15, 0.35, 0.05], 봉: [0.25, 0.2, 0.15, 0.35, 0.05],
  편: [0.1, 0.25, 0.05, 0.45, 0.15], 암기: [0.05, 0.35, 0, 0.4, 0.2], 독공: [0.05, 0.15, 0.15, 0.3, 0.35], 진법: [0.1, 0.1, 0.1, 0.3, 0.4], 음공: [0.05, 0.15, 0.15, 0.3, 0.35], 외공: [0.3, 0.2, 0.3, 0.15, 0.05], 맨몸: [0.4, 0.3, 0.2, 0.1, 0],
};
const BR5 = ['힘', '속도', '맷집', '기술', '지능'];

// 명성(6단계 3장)
const FAME_STAGE = [0, 1000, 50000, 500000, 5000000];
const FAME_NAME = ['무명소졸', '소유명성', '명동일방', '명진강호', '명동천하'];
const INFAMY_NAME = ['무명소졸', '악명재외', '흉명원양', '악명소저', '문풍상담'];
const FAME_K = [0.5, 1, 1.5, 2, 3, 4, 6, 8, 10];
const FAME_END = [3000, 8000, 30000, 150000, 600000, 2000000, 6000000, 30000000, 50000000];
const stageOf = n => FAME_STAGE.filter(v => n >= v).length - 1;

// 한 해 방침(10단계 3-1, 9-20): 4칸 기준 할 일, 보이는 조건, 설명
const sectKind = P => P.member && ['정식', '직계', '방계'].includes(P.member.kind) && ['sect', 'clan'].includes(facDef(P.member.fid).lad);
const ladOf = P => P.member && facDef(P.member.fid) ? (P.member.fid === 'escortunion' ? 'escort' : facDef(P.member.fid).lad) : null;
const SHOP_CAREERS = ['merchant', 'cook', 'smith', 'doctor'];
// 방침(9-20, 9-41): 일곱 가지로 줄였다. 칸은 처지에 따라 정해진다
const PLAN_DEF = [
  ['수련', P => ['수련', '수련', '운기', '운기'], P => P.arts.length, '초식과 운기에 매달린다'],
  ['폐관', P => ['폐관', '폐관', '폐관', '폐관'], P => P.arts.length, '문을 닫는다. 바깥일이 문 안까지 들어오지 못하고, 초식의 성취와 내공이 여느 해보다 훨씬 빨리 쌓인다'],
  ['소속의 일', P => { const l = ladOf(P); return l === 'escort' ? ['의뢰', '의뢰', '의뢰', '수련'] : l === 'bandit' ? ['의뢰', '의뢰', '수련', '운기'] : P.career === 'military' && !P.member ? ['생업', '생업', '생업', '수련'] : ['사문', '사문', '수련', '운기']; }, P => P.member || P.career === 'military', '소속에서 맡은 일을 한다. 공적이 쌓인다'],
  ['생업', P => P.career === 'scholar' ? ['글공부', '글공부', '글공부', '생업'] : P.arts.length && !P.flags.quiet ? (LIFE.W && LIFE.W.basicOnly(P) ? ['생업', '생업', '생업', '수련'] : ['수련', '운기', '생업', '생업']) : ['생업', '생업', '생업', '생업'], P => !!P.career, /* 생업 길은 생업을 고른 사람에게만(2026-12-21 사용자) */ '먹고살 일을 한다. 무공이 있으면 틈틈이 닦는다'],
  ['강호 유람', P => P.force ? ['유람', '탐색', '세력', '수련'] : P.arts.length ? ['유람', '탐색', '수련', '운기'] : ['유람', '유람', '생업', '가족'], P => true, '떠돌며 견문을 넓히고 기연과 일거리를 찾는다'],
  ['협행·의뢰', P => P.force ? [P.align >= 0 ? '협행' : '의뢰', '의뢰', '세력', '수련'] : P.align >= 0 ? ['협행', '협행', '의뢰', '수련'] : ['의뢰', '의뢰', '수련', '운기'], P => P.arts.length, '칼로 남의 일을 해결한다'],
  ['사람과 함께', P => ['가족', '벗', relPeople(P, ['정인', '마음에 둔 사람']).length || !P.spouse ? '연애' : '가족', relPeople(P, ['스승']).length ? '스승' : relPeople(P, ['제자']).length ? '제자' : '생업'], P => true, '식구·벗·스승·제자와 시간을 보낸다'],
  ['세력 운영', P => ['세력', '세력', '수련', '운기'], P => P.force, '내 세력을 돌본다'],
  // 2026-12-21 사용자: 사문의 일 / 다른 사문 / 벗어남, 무공 단련 / 폐관 / 재정립, 더 넓은 강호 / 사문 언저리, 세력 안 / 공격적으로 뻗어나감(engine/planpath.js)
  ['재정립', P => ['수련', '운기', '수련', '운기'], P => P.arts.length >= 2 || (P.arts.length && P.realm >= 2), '익힌 무공을 처음부터 다시 펼쳐 보고 어긋난 이음매를 고친다. 끝에 무엇을 기준으로 다시 세울지 정한다'],
  ['언저리 활동', P => LIFE.PP && LIFE.PP.side(P) === '정' ? ['협행', '협행', '사문', '수련'] : ['의뢰', '의뢰', '사문', '수련'], P => P.member && !isHead(P) && P.arts.length && !P.captivity, '사문 언저리에서 칼을 쓴다'],
  ['사문 찾기', P => ['사문', '사문', '수련', '운기'], P => P.member && !isHead(P) && P.age <= 50 && !(P.flags.seekY > P.year - 6) && !['직계', '방계'].includes(P.member.kind) && !P.member.born && (facDef(P.member.fid) || {}).lad !== 'demon', /* 핏줄로 든 집안·교는 다른 데를 기웃거릴 곳이 아니다 */ '다른 문을 알아본다'],
  ['사문 이탈', P => ['유람', '탐색', '수련', '운기'], P => P.member && !isHead(P), '몸담은 곳을 나선다'],
  ['확장', P => ['세력', '세력', P.align >= 0 ? '협행' : '의뢰', '수련'], P => P.force, '세력을 밖으로 넓힌다'],
  ['요양', P => ['가족', '가족', P.arts.length ? '운기' : '가족', '가족'], P => (P.wounds || []).length > 0 || P.hurt > 0 || P.age >= 60, '상처가 두세 배 빨리 낫고 무리해서 도지는 일이 없다'], // 칸 이름(몸을 추스른다)을 설명이 되풀이했다(2026-12-15 정독)
];
// 예전 방침 이름은 새 이름으로 옮긴다
const PLAN_ALIAS = { '무공 전념': '수련', '무학 정진': '수련', '내공 증진': '수련', '기연 찾기': '강호 유람', '배울 곳 찾기': '강호 유람', '사문 수련': '소속의 일', '사문의 일': '소속의 일', '표행': '소속의 일', '약탈': '소속의 일', '근무': '소속의 일', '무공과 생업': '생업', '생업 전념': '생업', '가게 늘리기': '생업', '글공부': '생업', '협행': '협행·의뢰', '의뢰': '협행·의뢰', '가족과 함께': '사람과 함께', '인연 쌓기': '사람과 함께', '사제와 함께': '사람과 함께' };
const PLANS = Object.fromEntries(PLAN_DEF.map(d => [d[0], d[1]]));
function boundWhy(P) {
  if (P.flags.jinsan && P.flags.jinsan > P.year) return '진산제자 수련 중이라 산문을 나서지 못한다';
  const m = P.member; if (!m || m.kind !== '정식' || m.disc === '속가제자' || P.flags.ronin || P.captivity) return null;
  const f = facDef(m.fid); if (!f || f.lad !== 'sect') return null;
  if (P.flags.roamUntil > P.year) return null;
  return P.age < 20 ? `${GEN_NAME[genOf(m)]}는 사문의 명 없이 산문 밖으로 나가지 못한다` : null;
}
LIFE.boundWhy = boundWhy; LIFE.orgBound = P => orgBound(P);
// 소속에 몸이 묶인 사람: 정식으로 들어간 문파·세가·마교·방회의 사람. 객경·고용·속가제자·낭인, 명을 받아 나가 있는 동안은 아니다
// 산채·살막·마교에 몸을 둔 사람(고용 포함): 남의 표행 호위·용병단·천하 유람을 다니지 않는다
function lairBound(P) { const m = P.member, f = m && facDef(m.fid); return !!f && ['bandit', 'assassin', 'shadow', 'demon'].includes(f.lad) && !P.captivity; }
function orgBound(P) { const m = P.member; return !!m && !['객경', '고용'].includes(m.kind) && m.disc !== '속가제자' && !P.flags.ronin && !P.captivity && !(P.flags.roamUntil > P.year) && !isHead(P); }
// 산문 안에 사는 정식 제자(나이 무관). 명을 받아 나가 있는 동안은 아니다
function settledIn(P) { const m = P.member; if (!m || m.kind !== '정식' || m.disc === '속가제자' || P.flags.ronin || P.captivity || P.flags.roamUntil > P.year) return false; const f = facDef(m.fid); return !!f && f.lad === 'sect'; }
// 문파마다 서고 이름이 다르다(2026-12-02). 절은 장경각, 도관은 장서각, 그 밖은 저마다의 이름. 조사가 붙지 않게 모두 받침으로 끝난다
const ARCH = { wudang: '태청각', huashan: '자하각', kunlun: '옥허각', quanzhen: '중양각', emei: '금정각', diancang: '창산각', hainan: '해천각', jiange: '검경각', taibai: '검경각', xueshan: '설령각', bingung: '빙백각', beast: '수혼각', wudu: '만독각', yaowang: '약경각', shenyi: '의경각', tang: '독경각', namgung: '창궁각', demon: '천마각', mingjiao: '광명각', riyue: '광명각', blood: '혈경각', gaibang: '전공각', taiyanggong: '태양각', nanhaisun: '태양각' };
function archOf(f) { if (!f) return '장경각'; return ARCH[f.id] || (f.rel === '불' ? '장경각' : f.lad === 'clan' ? '가전 서각' : f.rel === '도' ? '장서각' : ['demon', 'shadow'].includes(f.lad) ? '비경각' : ARCH_LAD[LIFE.V3 ? LIFE.V3.kindOf(f) : ''] || '비전각'); }
// 흑도·관·표국에는 전각이 없다(v3 감사 2026-12-15: 녹림 생이 「비전각에서 받아 익혔다」). 그곳에 있을 법한 자리로, 받침으로 끝나게
const ARCH_LAD = { 녹림: '산채 밀실', 수채: '수채 밀실', 방회: '총단 밀실', 연합: '총단 밀실', 표국: '표국 밀실', 방: '총타 밀실', 상단: '상단 밀실', 관: '병서각' };
// 계율당은 문파·세가·마교의 말이다. 방회·산채·관에 몸담은 사람의 처소 이야기에는 그곳의 말로(2026-12-13 QA: 금의위 군호의 처소에 「계율당 순찰」). 받침(ㅇ)이 같은 말로 바꿔 조사를 그대로 쓴다
const RULE_HALL = { clan: '가법당', demon: '형당', league: '집법당', gang: '형당', bandit: '형당', escort: '형당', beggar: '집법당', info: '형당', shadow: '형당', guard: '당직청' };
// 산문이 아닌 소속(방회·산채·표국·세가·교)에서 '사문'은 그 집단의 말로 바꾼다(2026-12-13 QA: 흑수방 수련 장면에 "사문에서 가르친 걸음이 아니구나")
const HOUSE_WORD = { gang: '방', beggar: '방', bandit: '산채', info: '문', escort: '표국', shadow: '회', demon: '교', guard: '위소', clan: '가문', league: '맹' };
const JOSA2 = { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 을: '을를', 를: '을를', 과: '과와', 와: '과와' };
function houseFix(P, s) { if (typeof s !== 'string' || !P.member || !/사문/.test(s)) return s; const f0 = facDef(P.member.fid), w = f0 && HOUSE_WORD[f0.lad]; if (!w) return s;
  const vowel = (((w.charCodeAt(w.length - 1) - 0xac00) % 28) === 0);
  return s.replace(/사문(?!난적)(으로|이었|이오|이|은|을|과)?/g, (m, j) => { if (!j) return w; if (j === '으로') return w + (vowel ? '로' : '으로'); if (j === '이었') return w + (vowel ? '였' : '이었'); if (j === '이오') return w + (vowel ? '요' : '이오'); const p = JOSA2[j]; return w + (vowel ? p[1] : p[0]); }); }
// 수채 사람에게 산채 말이 뜨지 않게 한다(2026-12-14). 사다리가 산채와 같은 bandit이라 공용 글이 「산채」·「목책」으로 쓰여 있다. 녹림·태행산을 말하는 줄과 이름 붙은 산채(흑호산채 등)는 그대로 둔다
function waterFix(P, s) { if (typeof s !== 'string' || !P.member || !/산채|목책/.test(s) || /녹림|태행|[가-힣]산채/.test(s)) return s; const f = facDef(P.member.fid); if (!f || !(f.id === 'river' || /수로채|수채|수적/.test(f.n || ''))) return s; return s.replace(/(?<![가-힣])산채/g, '수채').replace(/목책/g, '물목 말뚝'); }
// 연도를 지금 해에서 본 말로(「1499년에도 이런 일이 있었다」→「열 해 전에도」). 숫자 금지 규칙(AGENTS.md)이 서술 속 연도에도 걸린다(2026-12-15 감사)
// 세는 말의 이름꼴(하나·둘·셋…열하나·스물): 「돌아온 것은 열하나였다」
function cardN(n) { const w = nativeN(n); return w.replace(/한$/, '하나').replace(/두$/, '둘').replace(/세$/, '셋').replace(/네$/, '넷').replace(/스무$/, '스물'); }
function yearFix(P, s) {
  if (typeof s !== 'string' || !P || typeof P.year !== 'number' || !/\d{4}년/.test(s)) return s;
  s = s.replace(/\s?\(\d{3,4}년?\s?~\s?\d{3,4}년?\)/g, ''); // 옛사람의 생몰년 괄호는 빼고 이름만 남긴다
  return s.replace(/(?<![\d~])(1[0-9]\d\d)년(?![\d~])(에도|에는|에|의|부터|까지|쯤|께)?/g, (_, y, p = '') => {
    const d = P.year - +y; const w = d === 0 ? '올해' : d === 1 ? '지난해' : d === -1 ? '이듬해' : d > 0 ? yearsWord(d) + ' 전' : yearsWord(-d) + ' 뒤';
    return w + (p === '께' ? '쯤' : d === 0 && p === '에' ? '' : p);
  });
}
function archFix(P, s) { s = numFix(yearFix(P, waterFix(P, houseFix(P, armFix(P, s))))); if (LIFE.V3 && typeof s === 'string') s = LIFE.V3.selfWords(P, LIFE.V3.tok(P, s)); /* v3 낱말 사전(engine/v3core.js) */ if (typeof s === 'string' && P.member && /계율당/.test(s)) { const f0 = facDef(P.member.fid), w = f0 && RULE_HALL[f0.lad]; if (w) s = s.replace(/계율당/g, w); } if (typeof s !== 'string' || !P.member || !/장경각|비급각/.test(s)) return s; return s.replace(/장경각|비급각/g, archOf(facDef(P.member.fid))); }
// 내 병기 낱말(2026-12-09 사용자: 소림 제자인데 다 칼이다). 주무공이 칼·검이 아니면 「내 칼」을 내 병기로, 첫머리의 「칼을 뽑아」를 자세로 바꾼다.
// 주먹·발·손바닥·봉·창은 모두 받침으로 끝나 뒤의 조사를 그대로 쓴다
function armFix(P, s) {
  if (typeof s !== 'string' || !/칼|검/.test(s) || !LIFE.QC || !P || !P.arts) return s;
  const w = LIFE.QC.myW(P); if (w === '칼' || w === '검') return s;
  const draw = /주먹|발|손/.test(w) ? '자세를 잡고 ' : `${w}을 들어 `;
  // 칼집·칼자루·대장간처럼 쇠붙이 칼 자체가 나오는 글은 그대로 둔다. 따옴표 안의 말은 말하는 사람의 칼일 수 있어 건드리지 않는다(2026-12-13 QA: 퇴법을 쓰는 주인공에게 '빼앗긴 내 발', 대장장이의 '내 발에서 흠을 못 본다')
  if (/칼집|칼자루|칼날|대장간|벼린|빼앗긴/.test(s)) return s;
  return s.split(/("[^"]*")/).map(seg => seg.startsWith('"') ? seg : seg.replace(/내 (칼|검)(?=[이을의은도과에만]|[\s.,!?"]|$)/g, `내 ${w}`).replace(/(^|[.!?"] )칼을 뽑아 /g, `$1${draw}`)).join('');
}
LIFE.armFix = armFix;
LIFE.archOf = archOf; LIFE.archFix = archFix;
LIFE.plansFor = P => P.age < 15 || P.captivity ? [] : PLAN_DEF.filter(d => d[2](P) && !(LIFE.W && !LIFE.W.planOk(P, d[0])) && !(boundWhy(P) && ['강호 유람', '협행·의뢰'].includes(d[0])) && !(orgBound(P) && ['사람과 함께', '생업'].includes(d[0])) && !(d[0] === '생업' && !P.career && isHead(P)) && !(houseBound(P) && ['협행·의뢰', '생업'].includes(d[0])) && !(!LIFE.PP && ['재정립', '언저리 활동', '사문 찾기', '사문 이탈', '확장'].includes(d[0]))).map(d => ({ n: d[0], desc: d[3] }));
// 사문에 몸담은 사람(객경·고용·속가제자·우두머리는 빼고)에게는 칼 한 자루로 남의 일을 맡는 길과 생업 길이 뜨지 않는다(2026-12-21 사용자). 그 자리는 사문의 일·언저리 활동이 맡는다
function houseBound(P) { const m = P.member; return !!m && !['객경', '고용', '속가'].includes(m.kind) && m.disc !== '속가제자' && !isHead(P) && !P.flags.ronin; }
function planSlots(P) { const k = PLAN_ALIAS[P.plan] || P.plan; return (PLANS[k] || PLANS.수련)(P); }
const CHILD_ROLE = { '옆집 아이': '어릴 적 동무', '동네 골목대장': '어릴 적 골목대장', '골목대장 아이': '어릴 적 골목대장' };
function fixPlan(P) {
  if (P.flags.roamUntil && P.year >= P.flags.roamUntil && P.flags.roamBack) { P.plan = P.flags.roamBack; P.flags.roamBack = null; if (P.member) { say(P, `강호행을 마치고 ${J(facDef(P.member.fid).n, '으로')} 돌아왔다.`, 'path'); const at = facDef(P.member.fid).at; if (at && G.PLACES2[at]) moveTo(P, at); P.merit += 10; } }
  // 스승을 넘어서는 것은 사건이 아니라 상태다. 넘어서면 더 높은 고수의 스카우트가 기회에 섞인다(9-23)
  for (const b of P.bonds) if (b.alive && b.rels.includes('스승') && !b.passed && P.realm > b.realm && P.realm >= 2) { b.passed = true; addAch(P, '청출어람'); }
  // 어린 날의 역할 이름은 커서도 그대로 붙지 않는다(H1, 2026-12-08: 서른 넘은 맞수가 「동네 골목대장」으로 불렸다)
  if (P.age >= 16) for (const b of P.bonds) { const g = CHILD_ROLE[b.role]; if (g) b.role = g; }
  if (P.age < 15) return; if (PLAN_ALIAS[P.plan]) P.plan = PLAN_ALIAS[P.plan]; const l = LIFE.plansFor(P); if (!l.some(d => d.n === P.plan) && !(P.flags.quiet && P.plan === '생업')) { /* 칼을 걸어 둔 몸의 생업은 생업 기술이 없어도 이어진다(2026-12-21: 금분세수 이듬해 「앞으로 몇 해」가 다시 와 강호로 돌아갔다) */ P.plan = P.arts.length ? '수련' : P.career ? '생업' : '강호 유람'; P.flags.planCtx = null; /* 끝난 일(요양)을 몰래 무공으로 바꾸고 「처지는 그대로다. 앞으로 세 해도 무공에만」이라 적었다. 끝이 있는 일이 끝나면 다시 묻는다(2026-12-15 정독) */ } }
LIFE.PLANS = PLAN_DEF.map(d => d[0]);
// 방침 대신 몇 해짜리 큰 결심(2026-12-02). 드롭다운으로 해마다 바꾸던 방침을 없앴다.
// 열다섯이 되거나, 결심한 해가 다 지나거나, 처지가 크게 바뀌면(소속·세력·생업) 갈림길이 온다.
// 고른 길은 정한 해 동안 이어진다. 크게 다치면 몸이 먼저라 요양으로 돌아선다(autoRest)
const PLAN_WORD = {
  수련: ['무공을 단련한다', 3, '무공을 단련하기로 했다', '초식을 몸에 붙이고 운기로 내공을 쌓는다. 바깥일은 줄어든다'], 폐관: ['폐관에 들어간다', 3, '폐관에 들었다'], 재정립: ['무공을 재정립한다', 2, '무공을 처음부터 다시 세우기로 했다'], 생업: ['생업에 힘써 살림을 일군다', 3, '생업에 힘써 살림을 일구기로 했다'],
  '강호 유람': ['더 넓은 강호로 나간다', 2, '더 넓은 강호로 나가기로 했다', '익숙한 땅을 떠나 먼 곳을 떠돈다. 견문이 넓어지고 기연과 일거리를 만난다'], '협행·의뢰': ['칼 한 자루로 남의 일을 맡아 해결한다', 3, '칼 한 자루로 남의 일을 맡기로 했다'], '사람과 함께': ['식구와 벗 곁에서 지낸다', 2, '식구와 벗 곁에서 지내기로 했다'],
  '세력 운영': ['내 세력을 다진다', 3, '내 세력을 다지기로 했다'], 요양: ['몸을 추스른다', 1, '몸부터 추스르기로 했다'],
};
// 세력의 우두머리가 고르는 길(2026-12-09 사용자: 장난파 문주에게 '봇짐을 메고 강호를 떠돈다', '칼 한 자루로 남의 일을 맡아 해결한다',
// '생업에 힘써 살림을 일군다'가 그대로 떴다). 같은 길이라도 자리에 맞는 말로 부르고, 무엇을 하게 되는지 한 줄 덧붙인다(넷째 칸).
// 생업이 없는 우두머리에게는 생업 길을 내지 않는다(plansFor). 세운 세력이 있으면 외유·청탁에도 세력 일이 한 칸 섞인다(PLAN_DEF)
const headOf = P => P.force ? P.force.name : P.member && facDef(P.member.fid) ? facDef(P.member.fid).n : '세력';
const HEAD_WORD = {
  수련: P => ['무공에만 매달린다', 3, '무공에만 매달리기로 했다', `${headOf(P)}의 일은 수하들에게 맡기고 초식과 운기에 매달린다`],
  폐관: P => ['문을 닫아걸고 폐관에 든다', 3, '문을 닫아걸고 폐관에 들었다', `바깥일이 문 안까지 들어오지 못하고 성취와 내공이 훨씬 빨리 쌓인다. 그동안 ${J(headOf(P), '은는')} 남은 이들이 지킨다`],
  생업: P => { const c = careerDef(P.career); return ['살림과 돈줄을 손수 챙긴다', 3, '살림과 돈줄을 손수 챙기기로 했다', `${c ? `내 ${c.n} 벌이로 ` : ''}${headOf(P)}의 돈줄을 댄다. 무공은 틈틈이 닦는다`]; },
  '강호 유람': P => ['수하 몇을 데리고 강호를 둘러본다', 2, '수하 몇을 데리고 강호를 둘러보기로 했다', `${headOf(P)}의 이름을 걸고 다니며 견문을 넓히고 기연과 인재를 찾는다. 집안일은 남은 이들이 본다`],
  '협행·의뢰': P => [`${headOf(P)}에 들어온 청탁을 손수 맡는다`, 3, `${headOf(P)}에 들어온 청탁을 손수 맡기로 했다`, '고을과 상인들이 맡긴 분쟁·호위·토벌에 직접 나선다. 이름과 돈이 들어오고 칼을 섞을 일이 잦다'],
  '사람과 함께': P => ['식구와 벗 곁에서 지낸다', 2, '식구와 벗 곁에서 지내기로 했다', `${headOf(P)}의 일은 수하들에게 맡기고 식구·벗·제자와 시간을 보낸다`],
  '세력 운영': P => [`${headOf(P)} 안의 일에 힘쓴다`, 3, `${headOf(P)} 안의 일에 힘쓰기로 했다`, '사람을 들이고 빈자리를 채우며 살림과 이웃 세력과의 사이를 돌본다'],
  확장: P => ['공격적으로 뻗어나간다', 3, `${J(headOf(P), '을를')} 밖으로 넓히기로 했다`, '이웃의 장터·나루·고갯길과 깃발 없는 무리를 거둔다. 땅과 사람은 늘고 이웃의 견제도 는다'],
  '소속의 일': P => [`${headOf(P)}의 대소사를 직접 챙긴다`, 3, `${headOf(P)}의 대소사를 직접 챙기기로 했다`, '문도들의 일과 바깥 세력과의 일을 손수 처리한다. 공적과 위신이 쌓인다'],
};
function planWord(P, n) {
  if (isHead(P) && HEAD_WORD[n]) return HEAD_WORD[n](P);
  if (n === '확장') return HEAD_WORD.확장(P);
  if (n === '언저리 활동' && LIFE.PP) { const w = LIFE.PP.localWord(P); return [w[0], 3, w[1], w[2]]; }
  if (n === '사문 찾기' || n === '사문 이탈') { const hw = LIFE.PP ? LIFE.PP.house(P) : '사문', f = P.member && facDef(P.member.fid), bound = P.member && !['속가', '고용', '객경'].includes(P.member.kind) && f && ['sect', 'clan', 'demon', 'league', 'shadow', 'assassin'].includes(f.lad);
    return n === '사문 찾기' ? [`다른 ${J(hw, '을를')} 알아본다`, 1, `다른 ${J(hw, '을를')} 알아보기로 했다`, bound ? `받아 줄 문을 찾아본다. 매인 몸이 다른 문으로 가는 것은 ${J(hw, '을를')} 등지는 일이다` : '받아 줄 문을 찾아본다']
      : [hw === '교' ? '교를 등진다' : `${J(hw, '을를')} 벗어난다`, 1, hw === '교' ? '교를 등지기로 했다' : `${J(hw, '을를')} 벗어나기로 했다`, bound ? `${hw}의 무공을 지닌 몸은 그냥 나갈 수 없다. 거두고 나가거나, 몰래 넘거나, 막는 이를 꺾어야 한다` : '하직 인사를 올리고 홀몸이 된다']; }
  if (n === '소속의 일') { const f = P.member && facDef(P.member.fid), l = ladOf(P); const t = l === 'escort' ? '표행을 따라다니며 공을 쌓' : l === 'bandit' ? '산채의 일에 몸을 담그' : f ? `${f.n}의 일을 도맡아 하` : P.career === 'military' ? '군영의 일에 매이' : '맡은 일에 매이'; return [t.replace(/하$/, '한다').replace(/쌓$/, '쌓는다').replace(/그$/, '근다').replace(/이$/, '인다'), 3, t + '기로 했다']; }
  return PLAN_WORD[n] || (n === '생업' ? ['강호와 연을 끊고 생업에 몰두한다', 5, '강호와 연을 끊고 생업에 몰두하기로 했다'] : [n, 2, `${n}에 힘쓰기로 했다`]); // 표에 없는 길도 '하고 보낸 해들' 머리말이 비지 않게(2026-12-04 QA: "undefined" 하고 보낸 해들)
}
const YN = ['', '한', '두', '세', '네', '다섯'];
// 「앞으로 몇 해」 화면의 묶음(engine/choice.js tree): 사문의 거취 · 세력 · 무공 · 강호 주유 · 생업과 식구
function planGroup(P, n) {
  const head = isHead(P);
  if (['소속의 일', '사문 찾기', '사문 이탈'].includes(n)) return head ? 'force' : 'house';
  if (['수련', '폐관', '재정립'].includes(n)) return 'arts';
  if (['세력 운영', '확장'].includes(n)) return 'force';
  if (['강호 유람', '협행·의뢰', '언저리 활동'].includes(n)) return head && P.force ? 'force' : 'roam';
  return 'home';
}
// 사건이 방침을 정해 주면(「칼을 내려놓고 생업으로」) 그 방침의 햇수만큼은 「앞으로 몇 해」를 다시 묻지 않는다(2026-12-21: 사건이 생업으로 돌린 이듬해에 다시 물었다)
LIFE.planSet = function (P, n) { if (!LIFE.plansFor(P).some(d => d.n === n) && !(P.flags.quiet && n === '생업')) { if (P.flags.planCtx) P.flags.planCtx = planCtx(P); return; } /* 지금 처지로 할 수 없는 방침(생업 기술이 없는 생업)이면 하던 일을 잇는다 */ P.plan = n; const w = planWord(P, n); P.flags.planUntil = P.year + (w[1] || 2); P.flags.planCtx = planCtx(P); };
const planLive = P => LIFE.plansFor(P).some(d => d.n === P.plan) || (P.flags.quiet && P.plan === '생업'); // 칼을 건 몸의 생업은 고를 수 있는 길에 없어도 이어진다
const planCtx = P => `${P.member ? P.member.fid : '-'}|${P.force ? 1 : 0}|${P.career || '-'}`;
LIFE.planNow = function (P) {
  if (P.age < 15) return { t: '어린 날', tip: '열다섯이 되면 앞으로 몇 해를 어떻게 보낼지 정한다' };
  if (P.captivity) return { t: '매인 몸', tip: '내 뜻대로 할 수 있는 일이 없다' };
  const w = planWord(P, P.plan), left = Math.max(0, (P.flags.planUntil || P.year) - P.year);
  return { t: w[0], tip: left > 0 ? `${YN[left] || left} 해 더 이 길을 간다. 그 뒤에 다시 정한다` : '올해가 끝나면 다시 정한다' };
};
function* commitYear(P) {
  if (!P.alive || P.age < 15 || P.captivity || P.jail) return; /* 옥에 갇힌 몸은 앞으로 몇 해를 고르지 않는다(2026-12-09 QA: 옥중에 「봇짐을 메고 강호를 떠돈다」) */
  const ctx = planCtx(P), until = P.flags.planUntil || 0;
  // 진산제자 수련을 마쳤다
  if (P.flags.jinsan && P.year >= P.flags.jinsan && P.member) {
    P.flags.jinsan = null;
    if ((DISC_LV[P.member.disc] ?? 0) >= (DISC_LV['진산제자'] ?? 3)) say(P, '다섯 해의 산문 수련을 마쳤다. 자리는 이미 받았지만, 산문 안에서만 익는 것이 몸에 남았다.', 'muted');
    else if (check(P, '자질:오성', 45, P.realm * 5).ok) { discUp(P.member, '진산제자'); addFame(P, 50); say(P, '다섯 해의 산문 수련을 마쳤다. 장문인 앞에서 진산제자의 예를 올렸다.', 'big'); }
    else say(P, '산문 수련을 마쳤지만 진산제자의 자리는 다른 사형에게 돌아갔다. 그래도 몸에 남은 것이 있다.', 'muted');
  }
  { const m = P.member, mf = m && facDef(m.fid);
    // 세계가 돌면 그 세계의 장문 교체를 따른다. 세계 없이 돌 때만 확률로 본다
    const wf = m && P.world && P.world.F && P.world.F[m.fid], wl = wf && wf.leader;
    const shift = mf && mf.lad === 'sect' && m.kind === '정식' && m.rank < 4 && genOf(m) > 1 && (wf ? !!wl && wl.from > (m.genY || m.since) && wl.from - (m.genY || m.since) >= 8 : P.year - (m.genY || m.since) >= 10 && P.age >= 20 && P.R() < 0.25);  /* 같은 대 안에서 장문이 잇달아 바뀌면 항렬은 그대로다 */
    if (shift) {
      const g = genOf(m) - 1; m.gen = g; m.genY = wl ? wl.from : P.year;
      say(P, `${wl ? `${wl.from < P.year ? `${P.age - (P.year - wl.from)}세 때의 일이다. ` : ''}${mf.n}의 장문인 자리가 ${wl.name}에게 넘어갔다.` : `${mf.n}의 장문인이 자리를 물려주었다.`} 새 장문인의 사형제들이 장로가 되고 그 제자들이 일대가 되니, 내 항렬도 한 대 올라 <b>${J(GEN_NAME[g], '이가')}</b> 되었다. ${g === 1 ? '이제 문파의 기둥 소리를 듣는 대다.' : `새로 든 아이들이 나를 ${P.sex === 'f' ? '사고' : '사숙'}라 부르기 시작했다.`}`, 'big');
    } }
  if (P.year < until && P.flags.planCtx === ctx && planLive(P) && !P.flags.boardOpen) return;
  // v3 박자(docs/v3-design.md 4.1): 처지가 그대로이고 하던 일이 오래 하는 일이면 묻지 않고 잇는다. 한 생에 「앞으로 몇 해」가 스무 번 넘게 뜨던 것을 줄인다.
  // 다시 묻는 때: 처음, 처지(소속·세력·생업)가 바뀜, 폐관·유람·요양·협행처럼 끝이 있는 일이 끝남, 나이의 마디(서른·마흔다섯·예순), 내가 화면에서 앞날을 다시 정하겠다고 했을 때
  /* 요양이 끝났고 처지가 그대로면 묻지 않고 요양 전에 하던 일로 돌아간다. 다친 것은 앞날을 고른 일이 아니다(2026-12-21: 큰 상처마다 「앞으로 몇 해」를 두 번씩 물어 긴 생 한 편에 스물두 번) */
  { const prev = P.flags.planPrev;
    const calm = (PLAN_ALIAS[P.plan] || P.plan) === '요양' && P.flags.planCtx === ctx && ![30, 45, 60].includes(P.age) && !P.flags.boardOpen && !P.flags.jinsan; // 쉬는 동안 새로 입은 상처는 쉴 까닭을 더할 뿐이다
    const sore = (P.hurt || 0) > 0 || (P.wounds || []).some(x => (x.left || 0) > 0);
    if (calm && sore && LIFE.plansFor(P).some(d => d.n === '요양')) { P.flags.planUntil = P.year + 1; for (const x of P.wounds || []) x.planSeen = true; say(P, '몸이 아직 다 낫지 않았다. 한 해 더 몸을 추스르기로 했다.', 'path'); return; }
    if (calm && !sore && prev && LIFE.plansFor(P).some(d => d.n === prev)) {
      const w = planWord(P, prev); P.plan = prev; P.flags.planPrev = null; P.flags.planUntil = P.year + w[1];
      say(P, `몸이 웬만큼 나았다. 앞으로 ${YN[w[1]] || '몇'} 해, 다시 ${w[2]}`.replace(/([^.])$/, '$1.'), 'path'); return; } }
  { const cur = PLAN_ALIAS[P.plan] || P.plan, w = planWord(P, P.plan);
    const steady = ['수련', '생업', '소속의 일', '세력 운영', '사람과 함께', '언저리 활동', '확장'].includes(cur) /* 2026-12-21: 언저리 활동·확장도 오래 하는 일(새 길을 넣고 긴 생에서 다시 묻는 횟수가 스물을 넘었다) */, mark = [30, 45, 60].includes(P.age);
    const mf0 = P.member && facDef(P.member.fid), jinsanDue = mf0 && mf0.lad === 'sect' && P.member.kind === '정식' && (DISC_LV[P.member.disc] ?? 0) < 3 && P.realm >= 1 && P.age <= 30 && !P.flags.jinsanAsked; // 사문이 진산제자 수련을 권할 수 있는 때는 묻는다
    if (P.flags.planCtx && P.flags.planCtx === ctx && steady && !mark && !P.flags.boardOpen && !jinsanDue && planLive(P) && !((P.wounds || []).some(x => x.lv >= 2 && !x.planSeen)) /* 무거운 상처는 새로 생겼을 때 한 번만 다시 묻는다(2026-12-15: 상처를 안고 사는 생에 「앞으로 몇 해」가 스물두 번) */) {
      P.flags.planUntil = P.year + w[1]; say(P, `처지는 그대로다. 앞으로 ${YN[w[1]] || '몇'} 해도 ${w[2]}`.replace(/했다$/, '했다.'), 'muted'); return; } }
  P.flags.boardOpen = false;
  for (const x of P.wounds || []) x.planSeen = true;
  // 마도관에 들 교도의 자식은 문을 걸고 들어앉을 수 없다(2026-12-16 송진 생 QA: 세 해 폐관에 든 해에 마도관에 들고, 석실에 있다면서 마도관 시험을 봤다)
  const gwanDue = !!(P.member && P.member.born && P.cult && P.cult.gwan && !P.cult.gwan.out && !P.flags.cuGwanSkip);
  const justWork = P.flags.workPathY === P.year; /* 성인식에서 생업을 고른 해에 「무공에만 매달린다」를 다시 묻지 않는다(2026-12-16 정독: 대장장이 일을 시작하고 바로 세 해 무공만) */
  const l = LIFE.plansFor(P).filter(d => (d.n !== '요양' || (P.wounds || []).length || P.hurt > 0) && !(gwanDue && ['폐관', '강호 유람', '협행'].includes(d.n)) && !(justWork && ['수련', '폐관', '강호 유람', '협행'].includes(d.n)));
  if (!l.length) return;
  const opts = [];
  // 사문이 먼저 권하는 길: 진산제자 수련
  const f = P.member && facDef(P.member.fid);
  const jinsan = f && f.lad === 'sect' && P.member.kind === '정식' && (DISC_LV[P.member.disc] ?? 0) < 3 && P.realm >= 1 && P.age <= 30 && !P.flags.jinsanAsked && P.R() < 0.5;
  if (jinsan) { P.flags.jinsanAsked = true; opts.push({ n: '수련', t: '진산제자 수련에 든다', h: '다섯 해 동안 산문을 떠나지 못한다', y: 5, jin: true, g: 'arts' }); }
  for (const d of l) { const w = planWord(P, d.n), now = LIFE.PP && LIFE.PP.ACT.has(d.n); opts.push({ n: d.n, t: w[0], h: now ? w[3] : `${YN[w[1]] || w[1]} 해. ${w[3] || d.desc}`, y: w[1], did: w[2], g: planGroup(P, d.n) }); }
  // 25단계: 강호와 연을 끊고 생업에 몰두한다 / 다섯 해가 지나면 다시 나설 수 있다
  if (LIFE.W && !P.flags.quiet && P.career && !P.member && !P.force && !P.captivity) opts.push({ n: '생업', t: '강호와 연을 끊고 생업에 몰두한다', h: '다섯 해. 칼 쓰는 일과 무림의 부름에서 멀어지고 생업이 빨리 는다', y: 5, quiet: 1, did: '강호와 연을 끊고 생업에 몰두하기로 했다', g: 'home' });
  if (LIFE.W && P.flags.quiet && LIFE.W.quietYears(P) >= 5) opts.push({ n: '강호 유람', t: '다시 강호로 나선다', h: '두 해. 걸어 둔 칼을 내린다', y: 2, unquiet: 1, did: '걸어 둔 칼을 내리고 다시 강호로 나서기로 했다', g: 'roam' });
  { const ORD = ['소속의 일', '사문 찾기', '사문 이탈', '세력 운영', '확장', '수련', '폐관', '재정립', '강호 유람', '언저리 활동', '협행·의뢰', '생업', '사람과 함께', '요양'], rk = o => o.jin ? -1 : o.quiet ? 11.5 : o.unquiet ? 8.5 : ORD.indexOf(o.n); opts.sort((a, b) => rk(a) - rk(b)); } // 갈래 안에서 처지의 본디 길이 앞에 온다(세력: 안의 일 → 뻗어나감 → 청탁·둘러봄)
  const first = !P.flags.planCtx && !P.flags.planAsked, changed = !first && P.flags.planCtx && P.flags.planCtx !== ctx; P.flags.planAsked = 1; /* 끝난 일로 처지 기록을 지운 해에 「이제 한 사람 몫을 하는 나이다」를 다시 붙이지 않는다(2026-12-21) */
  const head = first ? '이제 한 사람 몫을 하는 나이다. 앞날은 내가 정한다.' : changed ? '처지가 달라졌다. 앞으로를 다시 정해야 한다.' : `${planWord(P, P.plan)[2].replace(/기로 했다$/, '기로 하고').replace(/들었다$/, '들어')} 보낸 해들이 지났다. 앞으로를 다시 정한다.` /* 따옴표로 묶으면 대사창이 화자 없는 대사로 띄웠다(2026-12-04) */;
  const lead = jinsan ? ` ${f.n}의 장로가 나를 불렀다. "진산제자가 될 그릇인지 보자. 다섯 해 동안 산문 밖으로 나가지 말고 무공만 닦아라."` : '';
  const ch = yield { ask: '앞으로 몇 해', text: head + lead, options: opts.map(o => [o.t, o.h, 'fore']), groups: opts.map(o => o.g || null) }; // 'fore': 길의 설명은 눈치로 가리지 않는다(D.hints)
  const o = opts[Number.isInteger(ch) && opts[ch] ? ch : 0];
  // 문을 걸기 전에 이어지던 일부터 매듭짓는다(2026-12-03 사용자: 진행 중인 연계 사건이 있으면 그것부터). 예전엔 폐관 동안 때가 된 후속이 사라졌다
  if ((o.n === '폐관' || o.jin) && (P.followUps || []).length && !P.jail) {
    for (const x of P.followUps) x.y = Math.min(x.y, P.year);
    const due = dueFollowUps(P).sort((x, y) => x.y0 - y.y0), keep = [];
    if (due.length) say(P, '문을 걸기 전에, 이어지던 일부터 매듭지었다.', 'muted');
    for (const x of due) { const tp = LIFE.TPL.find(t => t.id === x.id); if (tp && tplOk(P, tp)) { yield* runTpl(P, tp, P.month || 1); if (!P.alive) return; } else keep.push(Object.assign(x, { y: P.year + o.y })); }
    P.followUps = (P.followUps || []).concat(keep);
  }
  if ((o.n === '폐관' || o.jin) && P.chain && LIFE.C) { const cn = (G.CHAINS[P.chain.id] || {}).n || '하던 일'; say(P, P.chain.paused ? `몸을 추스르느라 접어 둔 ${J('「' + cn + '」', '은는')} ${o.jin ? '산문 수련을 마친 뒤에' : '문을 열고 나온 뒤에'} 다시 잇기로 했다.` : `다만 ${J('「' + cn + '」', '을를')} 매듭짓기 전에는 ${o.jin ? '산문에 들어앉을' : '문을 걸'} 수 없다. 그 일부터 끝내기로 했다.`, 'muted'); }
  // 다른 사문을 알아본다·사문을 벗어난다: 고르는 즉시 일이 벌어지고, 그 결과에 따라 앞으로의 길이 정해진다(engine/planpath.js)
  if (LIFE.PP && LIFE.PP.ACT.has(o.n)) {
    say(P, o.did.replace(/했다$/, '했다.'), 'path');
    const nx = yield* (o.n === '사문 찾기' ? LIFE.PP.seek(P) : LIFE.PP.leave(P)); if (!P.alive) return;
    const n2 = nx && LIFE.plansFor(P).some(d => d.n === nx) ? nx : P.member ? '소속의 일' : P.arts.length ? '강호 유람' : P.career ? '생업' : '강호 유람', w2 = planWord(P, n2);
    P.plan = n2; P.flags.planUntil = P.year + w2[1]; P.flags.planCtx = planCtx(P);
    say(P, `앞으로 ${YN[w2[1]] || w2[1]} 해, ${w2[2]}.`, 'path'); return;
  }
  if (o.quiet) LIFE.W.goQuiet(P); if (o.unquiet) LIFE.W.leaveQuiet(P);
  P.flags.planPrev = o.n === '요양' ? (P.plan && P.plan !== '요양' ? P.plan : P.flags.planPrev) : null; // 요양 전에 하던 일(요양이 끝나면 그리로 돌아간다)
  P.plan = o.n; P.flags.planUntil = P.year + o.y; P.flags.planCtx = ctx;
  if (o.jin) { P.flags.jinsan = P.year + 5; say(P, '진산제자 수련에 들었다. 다섯 해 동안 산문을 나서지 않기로 했다.', 'path'); }
  else say(P, `앞으로 ${YN[o.y] || o.y} 해, ${o.did}.`, 'path');
}
// 할 일별 사건 확률(6단계 2-2, 한 칸 한 해)과 사건 틀 갈래
const ACT_EV = { 탐색: [0.5, '유람'], 사문: [0.35, '의뢰'], 제자: [0.25, '제자'], 놀이: [0.4, '놀이'], 세력: [0.3, '세력'], 수련: [0, null], 운기: [0, null], 폐관: [0, null], 생업: [0.05, '생업'], 가족: [0.05, '가족'], 벗: [0.2, '벗'], 스승: [0.1, '스승'], 유람: [0.35, '유람'], 협행: [0.5, '협행'], 의뢰: [0.6, '의뢰'], 연애: [0.3, '연애'], 글공부: [0, null], 쉼: [0.05, '쉼'], 숨기: [0.05, '숨기'] };
const slotEff = n => Math.min(1.25, n === 0 ? 0.2 : 0.2 + 0.8 * Math.min(n, 4) / 4 + 0.05 * Math.max(0, n - 4));

// ---------- 생 만들기 ----------
LIFE.create = function (opts = {}) {
  const seed = opts.seed ?? Math.floor(Math.random() * 1e9);
  const R = rng(seed);
  const P = {
    seed, R, opts, alive: true, age: 0, year: 0, log: [], card: null, ach: new Set(), flags: {},
    apt: {}, st: {}, traits: [], hidden: [], arts: [], realm: 0, stage: 0, enl: 0, qi: 0, pqi: 0, pur: 100, flow: 0, capa: CAPA[0], real: 0,
    gates: {}, trigger: 0, pillYear: 0, fiber: 0, hurt: 0, poison: 0, weapon: 0, fame: 0, infamy: 0, fameMax: 0, infamyMax: 0, align: 0, epithet: null,
    wealth: 0, career: null, skill: {}, rung: 0, member: null, merit: 0, bonds: [], spouse: null, kids: 0, disciples: 0, threads: [], used: {}, usedYear: {},
    plan: '무학 정진', rep: {}, regions: new Set(), kills: 0, fights: 0, wins: 0, upsets: 0, kiyon: 0, deeds: {}, peak: 0, events: [], firsts: {},
  };
  return P;
};

// ---------- 도우미 ----------
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
// 같은 글이 잇달아 나오지 않게 고른다(2026-12-09 감사: 한 생에 '칼을 뽑기도 전에 손목이 꺾였다' 42번). 갈래(key)마다 최근에 쓴 글을 기억해 두고,
// 목록의 절반 남짓이 돌 때까지는 다시 꺼내지 않는다. 기억은 P.flags에 남아 해를 넘겨도 이어진다
function fresh(P, key, list) {
  if (!list || !list.length) return ''; if (list.length === 1) return list[0];
  const fr = P.flags._fr || (P.flags._fr = {}), seen = fr[key] || (fr[key] = []);
  const l = list.filter(x => !seen.includes(x)), t = pk(P, l.length ? l : list);
  seen.push(t); const keep = Math.max(1, Math.ceil(list.length * 0.6)); while (seen.length > keep) seen.shift();
  return t;
}
LIFE.fresh = fresh;
function wpick(P, list, wf) { let tot = 0; const ws = list.map(x => { const w = Math.max(0, wf(x)); tot += w; return w; }); if (tot <= 0) return null; let r = P.R() * tot; for (let i = 0; i < list.length; i++) if ((r -= ws[i]) <= 0) return list[i]; return list[list.length - 1]; }
const d100 = P => 1 + Math.floor(P.R() * 100);
const d6 = P => 1 + Math.floor(P.R() * 6);
// 특성 단계(깊이): 이로운 특성은 쓰고 겪을수록 깊어져(1→2→3) 효과가 커지고, 해로운 특성은 이겨 낼수록 옅어진다(1→2→3, 3이면 사라짐)
const T_MULT_GOOD = [1, 1, 1.6, 2.4], T_MULT_BAD = [1, 1, 0.55, 0.25];
const tLv = (P, t) => ((P.tst || {})[t.n] || {}).lv || 1;
const T_MULT_PERM = [1, 1, 0.7, 0.5]; // 27단계: 몸에 새겨진 것은 사라지지 않고 몸에 익을수록 덜 거슬린다
function tMult(P, t) { const lv = tLv(P, t); return lv === 1 ? 1 : (t.good === 0 ? (LIFE.MK && LIFE.MK.perm(t.n) ? T_MULT_PERM : T_MULT_BAD) : T_MULT_GOOD)[lv]; }
const FX_SCALE_KEYS = new Set(['check', 'cap', 'grow', 'train', 'enlight', 'mastery', 'inner', 'outer', 'ng', 'capa', 'resolve', 'real', 'flow', 'career', 'bond', 'eventRate', 'break', 'qi', 'luck', 'mul']);
const fxMemo = new Map();
function scaleFx(v, k) {
  if (k === 1 || v == null) return v;
  if (typeof v === 'number') return v * k;
  if (Array.isArray(v)) return v.map(x => scaleFx(x, k));
  if (typeof v === 'object') { const o = {}; for (const [a, b] of Object.entries(v)) o[a] = a === 'mul' || a === 'rate' ? (typeof b === 'number' ? 1 + (b - 1) * k : b) : scaleFx(b, k); return o; }
  return v;
}
function fxOne(P, t, key, v, tag) { const k = tMult(P, t); if (k === 1 || !FX_SCALE_KEYS.has(key)) return v; const mk = t.n + '|' + k + '|' + key + tag; let r = fxMemo.get(mk); if (r === undefined) { r = scaleFx(v, k); fxMemo.set(mk, r); } return r; }
// 나이 구간 효과(fx.age = [{from, to, 키: 값}], 2026-12-06): 소년등과 20세까지 train ×2·40세부터 ×0.6, 늦된 아이 15세까지 ×0.5 등은 그 나이에만 켠다
const fxAll = (P, key) => { const out = []; for (const t of P.traits) { const fx = t.fx || {}; if (fx[key] != null) out.push(fxOne(P, t, key, fx[key], '')); if (fx.age) for (let i = 0; i < fx.age.length; i++) { const w = fx.age[i]; if (w[key] != null && (w.from == null || P.age >= w.from) && (w.to == null || P.age <= w.to)) out.push(fxOne(P, t, key, w[key], '@' + i)); } } return out; };
LIFE.tLv = tLv;
const mulOf = (P, key) => fxAll(P, key).reduce((m, v) => m * (typeof v === 'object' && v ? (v.mul || (v.gain && v.gain.mul) || (typeof v.gain === 'number' ? v.gain : 0) || 1) : 1), 1); // real{gain}도 배율로 읽는다(2026-12-15 특성 감사: 실전형·싸움 감각의 효과가 읽히지 않았다)
const hasTrait = (P, n) => { const a = (G.TRAIT_ALIAS || {})[n]; return P.traits.some(t => t.n === n || t.n === a); }; // 합쳐진 옛 이름도 읽는다(data/traits_tune.js)
const placeName = id => (G.PLACES2[id] || {}).n || id;
const regionOf = id => (G.PLACES2[id] || {}).r;

// 기록: 해마다 카드 하나
function card(P) {
  if (!P.card || P.card.year !== P.year) { P.card = { year: P.year, age: P.age, place: P.place, lines: [] }; P.log.push(P.card); }
  return P.card;
}
// 귀머거리에게는 소리가 들리지 않는다: 서술의 '소리가 들렸다·귀를 기울였다'를 보이는 것·몸으로 느끼는 것으로 바꾼다(2026-12-03 특성 모순 스캔)
function senseFix(P, t) {
  if (typeof t !== 'string' || !P.traits) return t;
  if (P.traits.some(x => x.n === '귀머거리')) t = t.replace(/(이)?라는 소리가 들렸다/g, '$1라고 했다는 것을 나중에 알았다').replace(/(묻는|말하는|속삭이는|부르는|외치는|떠드는|소곤거리는|수군대는) 소리가 들렸다/g, '$1 입 모양이 보였다').replace(/(발)?소리가 들렸다/g, '기척이 느껴졌다').replace(/목소리가 들렸다/g, '기척이 느껴졌다').replace(/소리가 들린다/g, '기척이 느껴진다').replace(/소리에 귀를 기울였다/g, '울림을 살갗으로 느꼈다').replace(/귀를 기울였다/g, '눈을 떼지 않았다').replace(/소리를 들었다/g, '기척을 느꼈다');
  // 맹인은 눈을 맞추지 못한다: 기척으로 마주 선다
  // 여자 주인공을 동생이 형님이라 부르지 않는다
  if (P.sex === 'f') t = t.replace(/형님(이|께서)? (오시|얼굴|들르)/g, '누님$1 $2').replace('"형님이 나서면 다들', '"누님이 나서면 다들').replace('"형님 술판에', '"두목 술판에').replace('동무들은 장가를 들거나', '동무들은 시집을 가거나').replace('"도련님 인정에', '"아가씨 인정에').replace(/형아/g, '누나'); /* 골목 꼬마가 여자아이를 형아라 부르던 것(2026-12-04 플레이 QA) */
  // 여자 주인공을 사제가 「사형!」이라 부르지 않는다(2026-12-15 정독: 소림 삼대제자 여자에게 「사형! 한 수 가르쳐 주십시오」). 상대가 내 사제·사매인 사건에서 따옴표를 여는 부르는 말만 바꾼다(P._junF)
  if (P.sex === 'f' && P._junF) t = t.replace(/"(\u2060?)(대)?사형(님)?([!,.…?]| 저| 제가| 한 수)/g, '"$1$2사저$3$4').replace(/"(\u2060?)사형님/g, '"$1사저님');
  // 늘그막의 여자 주인공을 할아버지·아버님으로 부르지 않는다(2026-12-09 143세 생 QA: 정운을 며느리가 「아버님」, 손주가 「할아버지」라 불렀다)
  if (P.sex === 'f' && P.age >= 40) t = t.replace(/할아버지(처럼|라 불렀다|! )/g, '할머니$1').replace(/"아버님(,| )/g, '"어머님$1').replace('내가 수염을 쓸었다', '내가 턱을 괴었다').replace(/내 수염/g, '내 흰머리');
  // 교도의 집에서 난 아이(2026-12-10 로그 감사: 마교 아이가 동네 골목대장·훈장·사랑방 떠돌이 무인의 대본을 탔다). 교의 마을에는 서당 훈장도 떠돌이 손님도 없다
  if (P.age < 15 && P.member && P.member.born && LIFE.CULT && LIFE.CULT.cultOf && LIFE.CULT.cultOf(P)) t = t.replace(/동네 골목대장/g, '교도 아이들의 골목대장').replace(/동네 (아이|꼬마|형|누나|골목|어른)/g, '교도 마을 $1').replace(/서당 훈장|훈장/g, '교의 글선생').replace(/서당/g, '교의 글방').replace(/떠돌이 무인/g, '교의 늙은 무인').replace(/사랑방에 묵는/g, '교도 마을에 내려온');
  // 거지 아이에게는 마당 있는 집이 없다(2026-12-16 정독: 하남 거지 아이 「꼬마가 우리 집 마당으로 뛰어 들어왔다」)
  if (P.age < 15 && LIFE.KIDFIT && LIFE.KIDFIT.where(P) === '거지') t = t.replace(/우리 집 마당/g, '우리가 자는 다리 밑').replace(/우리 집 (헛간|부엌|대문|담)/g, '움막 $1');
  // 아버지가 집을 비우는 까닭은 집의 처지를 따른다(2026-12-15 관 출신 정독: 금의위 군호 아버지가 「장삿길에서 돌아온다」)
  if (P.age < 15 && /장삿길(에 나가|에서)/.test(t) && LIFE.KIDFIT && LIFE.KIDFIT.where) { const A = { 군호: ['번을 서러 나가', '번을 마치고'], 사문: ['사문 일로 산을 내려가', '사문 일을 마치고'], 세가: ['가문 일로 먼 길을 떠나', '먼 길에서'], 산채: ['산을 내려가', '산 아래에서'], 수채: ['물길에 나가', '물길에서'], 부두: ['짐배를 따라 나가', '짐배에서 내려'], 교도: ['교의 부름을 받고 나가', '교의 일을 마치고'], 빙궁: ['사냥을 나가', '사냥에서'] }[LIFE.KIDFIT.where(P)];
    if (A) t = t.replace('장삿길에 나가', A[0]).replace('장삿길에서', A[1]); }
  /* 방금 여러 수를 주고받은 싸움 뒤에 「단 세 합 만에 쓰러뜨렸다」가 붙었다(2026-12-16 정독). 짧았다고 우기는 말은 실제 싸움을 따른다 */
  if (P.lastBout && P.lastBout.y === P.year && P.lastBout.mo === P.month && (P.lastBout.turns || 0) >= 2) t = t.replace(/(단 )?(한|두|세|서너|다섯) 합 만에 /g, '끝내 ');
  if (P.traits.some(x => x.n === '벙어리')) t = t.replace(/^▸ "/, '▸ 손짓으로 "');
  if (P.traits.some(x => x.n === '문맹' || x.n === '맹인')) t = t.replace(/책을 읽었다/g, '책을 남에게 읽어 달라 했다').replace(/편지를 읽(었|는)다/g, '편지를 남에게 읽어 달라 했다');
  if (P.traits.some(x => x.n === '맹인')) t = t.replace(/눈이 마주친 (사내|여인|사람|소년|소녀)/g, '스치듯 마주친 $1').replace(/자꾸 눈길이 간다/g, '자꾸 마음이 간다').replace(/눈이 마주친 나에게/g, '곁에 앉은 나에게').replace(/눈이 마주친다/g, '기척이 마주 닿는다').replace(/눈이 마주치자/g, '기척이 마주 닿자').replace(/눈이 마주쳤다/g, '기척이 마주 닿았다').replace(/눈이 마주친 순간/g, '기척이 마주 닿은 순간').replace(/눈이 마주칠 뻔한 순간/g, '기척이 마주 닿을 뻔한 순간');
  return t;
}
LIFE.senseFix = senseFix;
// 도가·불가 어른의 이름은 「옥학 진인」「현공 대사」처럼 띄어 쓴다. 대화창은 낱말 하나만 화자로 잡아 이름이 「진인」만 남았다(2026-12-14 사용자 스크린샷).
// 따옴표 바로 앞 문장의 주어가 그런 이름이면 화자를 숨은 표시(say-by, engine/choice.js asCue와 같은 것)로 넘긴다
const SPACED_SPK = /([가-힣]{2} (?:진인|도장|대사))(?:이|가|은|는|께서)(?:\s|$)/;
function sayBy(t) {
  if (typeof t !== 'string' || !t.includes('"') || !/ (?:진인|도장|대사)(?:이|가|은|는|께서)/.test(t)) return t;
  let out = '', from = 0, open = true;
  // 2026-12-15: 두 번 거치면 이미 넣은 표시의 속성 따옴표를 대사로 읽어 표시 안에 표시를 넣었다(소림 기록의 「say-by" data-by=」). 태그 안 따옴표는 건너뛴다
  const inTag = k => { const lt = t.lastIndexOf('<', k), gt = t.lastIndexOf('>', k); return lt > gt; };
  for (let k = t.indexOf('"'); k >= 0; k = t.indexOf('"', k + 1)) {
    if (inTag(k)) continue;
    if (open) { const chunk = t.slice(from, k), m = !/say-by/.test(chunk.slice(-60)) && spacedSpk(chunk);
      out += chunk + (m ? `<i class="say-by" data-by="${m[1]}"></i>` : ''); from = k; }
    open = !open;
  }
  return out + t.slice(from);
}
// 따옴표 앞 문장부터 거슬러 올라간다. 주어가 없거나 「그가·그녀는」인 문장은 건너뛰고, 다른 사람이 주어인 문장에서 멈춘다(세 문장까지)
function spacedSpk(chunk) {
  const ss = chunk.split(/(?<=[.!?…])\s+(?=\S)/).filter(x => x.trim());
  for (let i = ss.length - 1, n = 0; i >= 0 && n < 3; i--, n++) {
    const m = SPACED_SPK.exec(ss[i]); if (m) return m;
    const words = ss[i].replace(/<[^>]+>/g, '').split(/\s+/);
    if (words.some(w => /^[가-힣]{1,6}(이|가|께서)$/.test(w) && !/^(그가|그녀가|그이가|내가|제가)$/.test(w) && !/(다가|같이|많이|없이|깊이|높이|길이|굳이|천천히|가만히|조용히|한참이)$/.test(w))) return null;
  }
  return null;
}
LIFE.sayBy = sayBy;
// 같은 철에 들린 소문 여럿을 한 장면으로(v3 설계 4.3). 하나면 그대로, 둘 이상이면 「그 철에 들린 강호 소문」 아래 잇는다
const newsLine = l => l.length === 1 ? `강호 소문: ${l[0]}` : `그 철에 들린 강호 소문. ${l.map(x => /[.다]$/.test(x) ? x : x + '.').join(' ')}`;
function staleSay(P) { const s = P._sitNow(), st = P._sayLater.filter(x => x.sit && x.sit !== s); if (!st.length) return; P._sayLater = P._sayLater.filter(x => !st.includes(x)); const mo = P.month || 1; for (const x of st) { x.sit = null; if (x.o) P._optsRec = x.o; say(P, x.t, x.cls, mo); } }
// 세계 소식에 내가 아는 죽은 사람이 산 사람으로 나오면 그 소식은 들리지 않은 것으로 한다(2026-12-20 정독: 죽은 두령이 이태 뒤 크게 다쳐 쓰러졌다).
// 세계 층은 생의 죽음을 해마다 받아 적지만(WGL.syncDead) 이미 짜인 소식 글에는 이름이 박혀 있다. 지난 일을 말하는 소식(몇 해 전·뒤를 이어·잊지 않았다)은 둔다
const NEWS_PAST = /몇 해 전|오래전|여러 해 전|뒤를 이어|잊지 않았|손자|아들|딸|자식|제자|피값|원수를 갚|죽은|입적|세상을 떠/;
function deadInNews(P, t) {
  const x = t.replace(/<[^>]+>/g, '');
  for (const n of P.bonds || []) { if (n.alive !== false || !n.name || n.name.length < 2 || !x.includes(n.name)) continue; const k = x.indexOf(n.name), nx = x.charAt(k + n.name.length); if (/[가-힣]/.test(nx) && !/[이가은는을를과와의도]/.test(nx)) continue; const seg = x.split(/(?<=[.!?])\s/).filter(z => z.includes(n.name)).join(' '); if (!NEWS_PAST.test(seg)) return true; }
  return false;
}
// 본문에 함께 나온 사람은 그해 마주친 사람이다(2026-12-20 출신별 정독: 늘 곁에 있던 사촌에게 「마흔네 해 만」, 몇 달 전 본 의형제에게 「두 해 만」).
// 서신·소문·부고로만 이름이 나온 글은 세지 않는다
const SAW_NOT = /전갈|기별|서신|편지|글월|소문|소식|부고|전해 들|들었다|이름을 들|말이 돌|라고 한다|했다고 한다|떠올랐|생각났|꿈에|무덤|위패/;
function sawIn(P, t) {
  const x = t.replace(/<[^>]+>/g, ''); if (SAW_NOT.test(x)) return;
  for (const n of P.bonds || []) { if (!n.name || n.name.length < 2 || n.alive === false || !x.includes(n.name)) continue; const k = x.indexOf(n.name), nx = x.charAt(k + n.name.length); if (/[가-힣]/.test(nx) && !/[이가은는을를과와의도]/.test(nx)) continue; n.lastPhysical = P.year; if (n.seenY != null) n.seenY = P.year; }
}
// 해 첫머리에 미리 짜 두고 뒷달에 보이는 장면(달 시계)에서, 그사이 죽은 사람이 나오는 달 묶음은 보이지 않는다(2026-12-21 회귀: 봄에 부고가 온 의형제가 가을에 술을 들고 찾아왔다)
function parkedGone(P, xs) {
  const out = new Set(), dead = (P.bonds || []).filter(n => n.alive === false && n.died === P.year && n.name && String(n.name).length >= 2);
  if (!dead.length) return out;
  for (const x of xs) { if (typeof x.t !== 'string' || x.cls === 'world' || /세상을 떠|부고|영전|무덤|문상|숨을 거두|생전/.test(x.t)) continue; if (dead.some(n => new RegExp(n.name + "(?:이|가|은|는|을|를|의|과|와|에게|도|이랑|하고)?(?![가-힣])").test(x.t))) out.add(x.m); }
  return out;
}
function say(P, t, cls, m) { if (t === '') return; if (cls === 'world' && typeof t === 'string' && deadInNews(P, t)) return; if (!P._parkMo && P._sitNow && P._sayLater && P._sayLater.length) staleSay(P); if (P._parkMo && !m && (P.month || 0) > P._parkMo && cls !== 'opts') m = P.month; /* 달을 안 단 줄(상처·결과)도 앞질러 돌던 그달 사건과 함께 미룬다(2026-12-16 정독: 넉 달 뒤 싸움의 「왼팔에 상처」가 정월에 먼저 찍혔다) */ if (P._parkMo && m && m < P._parkMo) m = P._parkMo; if (P._parkMo && m && m > P._parkMo && cls !== 'opts') { const o = cls === 'pick' ? P._optsRec : null; if (o) P._optsRec = null; (P._sayLater = P._sayLater || []).push({ t, cls, m, o, sit: P._sitNow ? P._sitNow() : null }); return; } t = archFix(P, t); if (P._talkFix && t === P._talkFix.t) { t = P._talkFix.l; P._talkFix = null; } if (P._talkAdd && t === P._talkAdd.t) { t = t + ' ' + P._talkAdd.l; P._talkAdd = null; } t = senseFix(P, t); if (typeof t === 'string' && LIFE.CHX && LIFE.CHX.tidyText) t = LIFE.CHX.tidyText(t,P); if (LIFE.V3 && cls !== 'pick' && cls !== 'opts') { t = LIFE.V3.ledger(P, t, cls); if (t == null) return; } /* v3 글 원장: 같은 꼴 문장 되풀이 막기 */ if (cls !== 'pick' && cls !== 'opts') t = sayBy(t); const L = card(P).lines, last = L[L.length - 1]; if (last && last.t === t && typeof t === 'string' && cls !== 'pick') return; /* 「그 철에 있었던 일」(v3 설계 4.3): 나와 이어지지 않은 강호 소문은 한 줄씩 끼어들지 않고, 같은 철에 들린 것끼리 한 장면으로 묶는다 */ if (cls === 'world' && typeof t === 'string' && /^강호 소문: /.test(t) && last && last.cls === 'world' && last.news && Math.ceil((last.m || 1) / 3) === Math.ceil((m || P.month || 1) / 3)) { if (last.news.length < 4 && !last.news.includes(t)) { last.news.push(t.replace(/^강호 소문: /, '')); last.t = newsLine(last.news); } return; } if (cls === 'pick' && P._askSeq) { let k = L.length - 1; while (k >= 0 && L[k].cls === 'opts') k--; const pv = L[k]; if (pv && pv.cls === 'pick' && pv.t === t && pv.q === P._askSeq) return; } /* 한 물음에 고른 줄은 한 번만(2026-12-13 QA: 같은 ▸ 줄이 두 번 찍혔다) */ L.push(cls === 'pick' && P._askSeq ? { t, cls, m: m || null, q: P._askSeq } : { t, cls: cls || '', m: m || null }); if (cls === 'world' && typeof t === 'string' && /^강호 소문: /.test(t)) L[L.length - 1].news = [t.replace(/^강호 소문: /, '')]; if (cls === 'pick' && P._optsRec) { const o = P._optsRec; P._optsRec = null; L.push({ t: `고를 수 있던 길: ${o.join(' · ')}`, cls: 'opts', m: m || null }); } if (cls !== 'world' && cls !== 'pick' && typeof t === 'string') facIntro(P, t.replace(/<[^>]+>/g, '')); if (LIFE.TR && cls !== 'pick') LIFE.TR.note(P, t, cls); if (cls !== 'world' && cls !== 'pick' && cls !== 'opts' && typeof t === 'string') sawIn(P, t); if (P._tcard && cls !== 'pick' && cls !== 'opts' && cls !== 'world' && t !== P._tcard) { const c = P._tcard; P._tcard = null; say(P, c, 'bond', m); } }
const yr = y => (y < 0 ? `기원전 ${-y}년` : `${y}년`);

// ---------- 스탯 ----------
function aptFor(P, src) { return src === '근오' ? (aptEff(P.apt.근골) + aptEff(P.apt.오성)) / 2 : aptEff(P.apt[src]); }
function statCap(P, s) {
  const br = STAT_BRANCH[s], src = BRANCH[br].find(x => x[0] === s)[1];
  let base = aptFor(P, src) * 2;
  for (const c of fxAll(P, 'cap')) if (typeof c[s] === 'number') base += c[s];
  for (const c of fxAll(P, 'mastery')) if (typeof c.모두 === 'number' && br === '기술') base += c.모두 * 5;
  base = Math.max(10, base);
  const m = MIND.has(br) ? Math.pow(1.25, P.enl) : MULT[P.realm];
  let cap = base * m;
  if (P.age < 15) cap *= 0.6;
  if (s === '순발') cap *= 1 + P.fiber / 100; if (s === '지속') cap *= 1 - P.fiber / 100;
  if (s === '발경') cap = Math.min(cap, Math.max(5, (P.st.근질 || 0)), P.flow * 2 * MULT[P.realm] + 10);
  return cap;
}
const baseOf = (P, s) => (P.st[s] || 0) / (MIND.has(STAT_BRANCH[s]) ? Math.pow(1.25, P.enl) : MULT[P.realm]);
function branchBase(P, b) { const l = BRANCH[b].map(([s]) => baseOf(P, s)); return l.reduce((a, v) => a + v, 0) / l.length; }
function grow(P, s, rate) {
  if (!(s in P.st)) return;
  // 타고난 자질이 높으면 그 자질이 받치는 능력이 빨리 자란다(60 이하는 그대로, 천품 100이면 세 배 가까이). 천품 오성의 열두 살이 어른만큼 수를 읽는다(2026-12-03 사용자 지적)
  const src = (BRANCH[STAT_BRANCH[s]] || []).find(x => x[0] === s), av = src ? aptFor(P, src[1]) : 50, ag = clamp(Math.pow(av / 60, 2), 1, 3);
  const br = STAT_BRANCH[s], gk = v => v[s] || v[br] || (BODY_BR.has(br) ? v.몸 : null); // grow{몸:×1.1}처럼 갈래로 적은 것도 읽는다
  const g = ag * fxAll(P, 'grow').reduce((m, v) => m * (gk(v) && gk(v).mul ? gk(v).mul : 1), 1) * (s === '성품' && P.align <= -30 ? 0.5 : 1); // 사·마 성향이면 성품이 더디 자란다(stats.md)
  const cap = statCap(P, s);
  if (P.st[s] < cap) P.st[s] += (cap - P.st[s]) * Math.min(0.6, rate * g);
}
// 판정(1단계 6-1): 스탯 바탕값 보정, 특성 check 보정. 결과 단계를 돌려준다
// 23단계: 열다섯 아래 아이는 스탯이 아직 자라지 않았다. 아이의 판정은 그 스탯을 키우는 타고난 자질(근골·오성 등)이 크게 가른다
// 어른: (바탕값 − 100) ÷ 4. 아이: 자질 50이면 −10, 자질 80이면 +14, 자질 30이면 −26. 열 살부터 다섯 해에 걸쳐 어른 셈으로 넘어간다
function statMod(P, stat) {
  const adult = (baseOf(P, stat) - 100) / 4;
  if (P.age >= 15 || !STAT_BRANCH[stat]) return adult;
  const src = (BRANCH[STAT_BRANCH[stat]].find(x => x[0] === stat) || [])[1], apt = src ? aptFor(P, src) : 50;
  const kid = (apt - 50) * 0.8 - 10, w = clamp((P.age - 10) / 5, 0, 1);
  return kid * (1 - w) + Math.max(kid, adult) * w;
}
LIFE.statMod = statMod;
// T60(2026-12-08): 특성 check{열쇠}가 판정에 닿는 규칙. 예전에는 두 글자 이상 낱말만 라벨에서 찾아서 「밤」「길」「독」이 끝내 걸리지 않았고,
// 「위협」「통솔」「교습」처럼 판정 쪽 이름(위압·이끌·가르)과 다른 열쇠도 걸리지 않았다. 한 글자 열쇠는 라벨의 꼬리표 낱말과 통째로 맞춘다.
const CK_ALIAS = { 위협: /위압|겁을|으름장|기세로/, 통솔: /이끌|지휘|수하/, 용인: /이끌|맡긴다|자리에 앉/, 교습: /가르/, 관상: /간파|속내|얼굴을 살핀/, 제약: /영약|약을 짓|제작/, 잠입: /잠입|숨어든/, 야행: /야행|밤길/ };
const ART_KEYS = new Set(['검', '도', '창', '봉', '권', '장', '각', '지법', '암기', '편', '곤']);
// 2026-12-15 특성 감사: 낱말 일부만 맞아도 걸려서 선골의 「등선 사건 +25」가 「사건」 꼬리표가 붙은 모든 판정에, 낙인의 「평판 상한 −50」이 「상한 음식」 판정에 붙었다.
// 이제 열쇠 전체가 라벨에 있거나, 흔한 낱말(사건·간파·상대·관문·무공…)을 뺀 열쇠 낱말이 라벨의 낱말과 통째로 같을 때만 건다
const CK_GENERIC = new Set(['사건', '간파', '상대', '상대로', '관문', '무공', '이동', '판정', '상한', '해당', '세력', '그', '첫', '합', '때', '중', '일']);
function ckMatch(P, k, stat, label, ctx) {
  if (k === stat) return true;
  if (k.length >= 3 && label && label.includes(k)) return true;
  const words = ctx.split(/[\s·:,]+/);
  return k.split(/[·:, ]/).some(w => {
    if (!w || CK_GENERIC.has(w)) return false;
    if (w.length >= 3 && label && label.includes(w)) return true;
    if (words.includes(w) && !ART_KEYS.has(w)) return true;
    if (CK_ALIAS[w] && CK_ALIAS[w].test(ctx)) return true;
    if (ART_KEYS.has(w) && /싸움|비무|대회|생사/.test(ctx)) { const m = mainArt(P); return !!(m && m.def.k === w); }
    return false;
  });
}
LIFE.ckMatch = (P, k, stat, label) => ckMatch(P, k, stat, label || '', `${stat || ''} ${label || ''}`);
function check(P, stat, dc, extra = 0, label = '') {
  let mod = extra + (LIFE.CONT?LIFE.CONT.practiceBonus(P,stat,label):0);
  if (LIFE.ckSpy) LIFE.ckSpy(stat, label); // 점검 도구(tools/check_trait_keys.js)가 어떤 판정이 실제로 열리는지 센다
  if (P._govCk) mod += P._govCk; // 관부와 얽힌 사건: 사(士) +10, 관원 +25(engine/society.js)
  if (stat && stat.startsWith('자질:')) mod += aptMod(P.apt[stat.slice(3)], 2);
  else if (stat === '풍모') mod += aptMod(P.apt.풍모, 2);
  else if (stat && stat in P.st) mod += statMod(P, stat);
  if (LIFE.BS && label) mod += LIFE.BS.ckMod(P, stat, label);
  const cx = LIFE.CHX && LIFE.CHX.ckMod ? LIFE.CHX.ckMod(P, stat, label) : null; if (cx) mod += cx.v;
  const ctx = `${stat || ''} ${label || ''}`; P._lastCk = ctx;
  // 특성마다 판정에 보탠 값을 따로 모은다(결과를 뒤집었으면 아래에서 한 줄을 남긴다)
  const trMod = [];
  for (const c of fxAll(P, 'check')) for (const [k, v] of Object.entries(c)) if (typeof v === 'number' && ckMatch(P, k, stat, label, ctx)) { mod += v; trMod.push(v); const h = P.ckHit || (P.ckHit = {}); h[k] = (h[k] || 0) + 1; }
  if (LIFE.TF) { const TFx = LIFE.TF; if (/정보/.test(ctx) && TFx.special(P, '정보 +5')) mod += 5; if (/비밀 유지/.test(ctx) && TFx.special(P, '비밀 누설')) mod -= 10; if (/영물/.test(ctx) && TFx.special(P, '영물과 말이 통함')) mod += 20; if (/훔쳐 배우기|한 번 본 초식/.test(ctx) && TFx.special(P, '본 무공을')) mod += 30; if (/취기/.test(ctx)) mod -= 10 * (1 - TFx.mul(P, '주독 문턱')); }
  if (P.hurt) mod -= [0, 5, 10, 20][P.hurt];
  if (P.wounds && P.wounds.length) mod -= woundPartCk(P, ctx); // 다친 자리가 쓰이는 판정은 더 어렵다(팔: 병기·손재주, 다리: 경공·도주, 몸통: 운기, 얼굴: 사람을 대할 때)
  // 2026-12-06 특성: 면제(immune) 판정은 넘는다. 몰아치는 기질은 대성공·대실패가 두 배, 실수투성이는 무공 밖 판정에서 1~10이 대실패
  const TF = LIFE.TF, imm = TF && TF.immune(P, `${stat || ''} ${label || ''}`);
  const wild = TF && TF.mul(P, '대성공·대실패 확률') > 1, clumsy = TF && !/싸움|비무|생사|무공|돌파|관문/.test(`${stat || ''} ${label || ''}`) && TF.special(P, '1~10이 대실패');
  let fumAt = Math.max(5, ...fxAll(P, 'luck').map(v => Math.round(v.crit || 0)), wild ? 10 : 0, clumsy ? 10 : 0); const critAt = wild ? 91 : 96; // 불운 luck{crit:8}
  if (TF && /수련|단련|면벽|운기/.test(ctx)) fumAt = Math.max(1, Math.round(fumAt * TF.mul(P, '수련 결과의 흔들림'))); // 꾸준함: 수련에서 크게 그르치는 일이 절반
  const roll = () => { const n = d100(P); return { n, ok: imm || n >= critAt || (n > fumAt && n + mod >= dc), crit: n >= critAt, fum: !imm && n <= fumAt }; };
  let r = roll();
  if (!r.ok && P.flags.reroll > 0) { P.flags.reroll--; r = roll(); }
  r.margin = r.n + mod - dc; // 문턱을 얼마나 넘었나(결과를 여러 결로 나눌 때 쓴다)
  if (cx && cx.v && r.n > fumAt && r.n < critAt && !imm && (r.n + mod >= dc) !== (r.n + mod - cx.v >= dc)) say(P, r.ok ? cx.up : cx.down, 'muted', P.month); // 처지가 판을 뒤집었으면 한 줄로 까닭을 남긴다
  // 특성이 판을 뒤집었으면 그 특성의 이름으로 한 줄을 남긴다(2026-12-15 특성 감사: 특성이 결과를 바꾼 순간이 기록에 한 줄도 없었다). 한 해에 두 번까지
  { const tv = trMod.reduce((a, b) => a + b, 0);
    if (tv && label && r.n > fumAt && r.n < critAt && !imm && (r.n + mod >= dc) !== (r.n + mod - tv >= dc) && P.age >= 8) { /* 무엇을 겨룬 판인지 이름이 없는 판(해 끝의 몸 판정 등)에는 「고비」 줄을 남기지 않는다(2026-12-17 정독) */
      const yk = P.flags.trFlipY === P.year ? (P.flags.trFlipN || 0) : 0;
      if (yk < 2) { P.flags.trFlipY = P.year; P.flags.trFlipN = yk + 1;
        const t = (P.traits || []).find(t => t.fx && t.fx.check && Object.entries(t.fx.check).some(([k, v]) => typeof v === 'number' && Math.sign(v) === Math.sign(tv) && ckMatch(P, k, stat, label, ctx)));
        if (t && t.n && !(P.hidden || []).includes(t.id)) { const tk = (r.ok ? '+' : '-') + t.n, ts = P._tipSaid || (P._tipSaid = {}); if (!(ts[tk] > P.year - 6)) { ts[tk] = P.year; say(P, r.ok ? pk(P, [`아슬아슬하게 넘었다. 「${t.n}」 덕이다.`, `넘어질 뻔한 자리에서 버텼다. 「${t.n}」${J(t.n, '이가').slice(t.n.length)} 몸에 밴 덕이다.`, `남 같으면 무너졌을 고비였다. 「${t.n}」${J(t.n, '이가').slice(t.n.length)} 나를 붙잡았다.`, `돌아보니 「${t.n}」 덕에 넘은 고비였다.`]) : pk(P, [`넘을 수 있던 고비였다. 「${t.n}」 탓에 어긋났다.`, `손이 닿을 듯했는데 「${t.n}」${J(t.n, '이가').slice(t.n.length)} 발목을 잡았다.`, `또 「${t.n}」이다. 알면서도 같은 데서 걸렸다.`]), 'muted', P.month); } } /* 같은 특성 덕·탓을 세 해에 한 번만 짚는다(2026-12-16 정독: 한 생에 여덟 번) */ } } }
  r.stage = r.crit ? '대성공' : r.ok ? '성공' : r.fum ? '대실패' : '실패';
  if (P._chxFail) { const f = P._chxFail; P._chxFail = null; if (!r.ok) { const l = f(); if (l) say(P, l, 'muted', P.month); } } // 이름을 걸었다가 틀어지면(engine/choice.js)
  if(LIFE.CONT)LIFE.CONT.recordCheck(P,stat,label,r.ok);
  return r;
}

// ---------- 무공 ----------
const gIdx = g => GRADES.indexOf(g);
function artMax(a) { return a.layers || a.max || 12; }
const s12 = a => a.sung / artMax(a.def) * 12;
// 성취 표기(2026-12-07 사용자: 십성과 대성이 같은 말인가). 무공마다 체계가 다르다: 10성 체계는 9성 극성·10성 대성, 12성 체계는 10~11성 극성·12성 대성, 심법은 N층(마지막 층이 대성).
// 계산은 12성으로 환산(s12)해서 하지만, 화면과 문장에는 그 무공 자신의 성·층을 쓴다
const LV10 = r => r >= 10 ? '대성' : r >= 9 ? '극성' : r >= 6 ? '중성' : r >= 3 ? '소성' : '입문';
const LV12 = s => s >= 12 ? '대성' : s >= 10 ? '극성' : s >= 7 ? '중성' : s >= 4 ? '소성' : '입문';
function sungN(a, v) { const mx = artMax(a.def); return Math.min(mx, Math.floor((v == null ? a.sung : v * mx / 12) + 1e-6)); }
const sungUnit = a => a.def.layers ? '층' : '성';
const sungTxt = (a, v) => `${sungN(a, v)}${sungUnit(a)}`;
function artLv(a) { const mx = artMax(a.def); return !a.def.layers && mx === 10 ? LV10(sungN(a)) : LV12(s12(a)); }
function artLvTxt(a) { const mx = artMax(a.def), lv = artLv(a); return lv === '대성' ? `대성(${mx}${sungUnit(a)})` : `${lv} ${sungTxt(a)}/${mx}${sungUnit(a)}`; }
LIFE.sungTxt = sungTxt; LIFE.artLv = artLv; LIFE.artLvTxt = artLvTxt;
// 성 상한 = 경지가 허락하는 깊이(sungCapRealm)와 무공의 벽(engine/artgate.js) 가운데 낮은 쪽
function sungCap(P, a) { return Math.min(sungCapRealm(P, a), LIFE.AG ? LIFE.AG.cap12(P, a) : 12); }
function sungCapRealm(P, a) {
  let c = SUNG_CAP[P.realm][gIdx(a.def.g)];
  if (aptAt(P.apt.오성, '이백에하나')) c += 2; else if (aptAt(P.apt.오성, '열에하나')) c += 1;
  if (P.realm > 0 && NEXT[P.realm + 1]) c += Math.max(0, P.enl - NEXT[P.realm + 1][1]);
  if (LIFE.T) c += LIFE.T.sungPlus(P);
  if (LIFE.TF) c += LIFE.TF.mastery(P, a.def); // mastery{검:+1} 같은 종류별 성취 상한
  if (LIFE.MAD) c = Math.max(0, c + LIFE.MAD.capAdj(P, a)); // 사공(절정부터 −1·−2)·가전(피가 다르면 −2): engine/madness.js
  if (a.cmo) c = Math.min(c, (a.cu || 0) * 12 / artMax(a.def));
  return Math.min(12, c);
}
// ---------- 무공의 조건(12단계 5장) ----------
const WUXING_GEN = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' }, WUXING_KILL = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };
const WIT_NEED = [0, 0, 40, 45, 60, 70];
const isDemonArt = d => (d.tg || []).includes('마공') || d.yy === '마' || d.f === 'demon' || d.f === 'blood';
const isPureArt = d => { const f = facDef(d.f); return !!(f && (f.rel === '불' || f.rel === '도')); };
function qn(P) { return P.qn || (P.qn = { yy: 0, wx: {}, ma: 0, jeong: 0 }); }
function qnWx(P) { const w = qn(P).wx; let best = null, bv = 8; for (const [k, v] of Object.entries(w)) if (v > bv) { best = k; bv = v; } return best; }
// 익히지 못하는 까닭(없으면 null). 오성은 숨은 자질이라 숫자를 말하지 않는다
function artReq(P, def) {
  const rq = def.req || {}, gi = gIdx(def.g), why = [];
  if (rq.realm && REALMS.indexOf(rq.realm) > P.realm) why.push(`${rq.realm} 이상의 경지`);
  for (const [k, v] of Object.entries(rq)) if (k !== 'realm' && k !== 'align' && STAT_BRANCH[k] && baseOf(P, k) < v) why.push(`${J(k, '이가')} 더 받쳐 주는 몸`);
  if (rq.align != null && P.align > +rq.align) why.push('사도에 가까운 독한 마음');
  const wit = P.apt.오성 + fxAll(P, 'check').reduce((a, c) => a + (c.오성 || c.깨달음 || 0), 0);
  if (wit < WIT_NEED[gi]) why.push('신(神)이 받쳐 주지 않아 이치가 덜 들어온다');
  const q = qn(P), free = LIFE.TF && (LIFE.TF.immuneTo(P, '상극') || LIFE.TF.special(P, '심법 두 개를 따로')); // 건곤지체: 상극 판정 면제, 이중 단전: 심법 둘을 따로 쌓는다
  if (free) return why.length ? why : null;
  const twin = LIFE.TF && LIFE.TF.special(P, '음양이 다투지 않음'); // 쌍둥이 영혼: 음양 두 기운이 한 몸에서 다투지 않는다(마공과 정종의 다툼은 남는다)
  if (!twin && def.yy === '음' && q.yy > 25) why.push('음한 기운. 지금 내공은 양기 쪽이다');
  if (!twin && def.yy === '양' && q.yy < -25) why.push('양강한 기운. 지금 내공은 음기 쪽이다');
  if (isDemonArt(def) && q.jeong >= 60) why.push('마기를 받아들일 단전. 지금은 맑은 기운이 마공을 막는다');
  return why.length ? why : null;
}
LIFE.artReq = artReq;
// 19단계(제한 걷기): 몸이 밀어내는 기운만 문을 닫는다. 그릇(경지·스탯·오성)이 모자라면 익히되 더디고 위력도 덜 나온다
const HARD_REQ = /기운|단전/;
function artHard(P, def) { const w = artReq(P, def); const h = w && w.filter(x => HARD_REQ.test(x)); return h && h.length ? h : null; }
function artSoft(P, def) { const w = artReq(P, def); const s = w && w.filter(x => !HARD_REQ.test(x)); return s && s.length ? s : null; }
LIFE.artSoft = artSoft;
// 참오(參悟, 2026-12-07 사용자: 무공 얻기가 너무 쉽다. 세가·속가처럼 제대로 전수받는 자리가 아니면 겉핥기여야 하고, 한 번에 온전히가 아니라 차근차근 깨우쳐야 한다)
// 사부·사문·가문·무관의 전수는 그대로 익힌다. 비급·책·어깨너머·흉내로 얻은 무공은 구결만 품은 채 시작한다(a.cmo).
// 해마다 오성·깨달음·경지·수련으로 한 성(층)씩 뜻을 깨치고(a.cu), 깨친 데까지만 익힐 수 있다. 입문(1성)조차 깨쳐야 열린다. 깨치는 길에 초식의 이치도 하나씩 열린다.
// 나중에 제대로 전수받으면 남은 구결이 한꺼번에 풀린다
const SELF_HOW = /비급|책|흉내|엿보|엿본|어깨너머|따라 하|무덤|구결|훔쳐|주워|베껴/, GIFT_HOW = /몸이 먼저|손에 맞는|꿈결|지어|맞서 본 초식/;
const PROPER_HOW = /전수|사부|사문|가문|입문|물려받|무관|과정|에게서 배웠|산사에서/;
// 참오 조건이면 난이도 보정(비급각 +18: 사문 안이라 선배의 귀띔이 있다, 어깨너머 -8), 아니면 null
function chamo(P, def, how) {
  const lib = /비급각/.test(how || '') ? 18 : 0;
  if (!how || !lib && (!SELF_HOW.test(how) || GIFT_HOW.test(how) || PROPER_HOW.test(how) && !/산 책/.test(how))) return null;
  return lib - (/흉내|엿보|엿본|어깨너머|따라 하/.test(how) ? 8 : 0);
}
LIFE.chamo = chamo;
// 한 해의 참오 확률: 오성 50·깨달음 1·이류 경지에서 이류 무공이면 대략 한 해 22%, 수련하면 30%
function chamoP(P, a, cnt) {
  const gi = gIdx(a.def.g), mx = artMax(a.def);
  const p = 0.14 + ((P.apt.오성 ?? 50) - 50) / 110 + Math.min(4, P.enl || 0) * 0.03 + P.realm * 0.02 + (a.cmoB || 0) / 100 - gi * 0.07 + (cnt && (cnt.수련 || cnt.폐관) ? 0.08 : 0) + (cnt && cnt.폐관 ? 0.1 : 0) + (LIFE.BS ? (LIFE.BS.v(P, '구결 해독') - 50) / 400 : 0);
  return clamp(p * 12 / Math.max(6, mx) * (a.cu ? 1 : 1.2), 0.02, 0.85);
}
function chamoYear(P, cnt) {
  for (const a of P.arts) {
    if (!a.cmo || a.lock) continue;
    const mx = artMax(a.def), unit = a.def.layers ? '층' : '성';
    if (a.cu && sungN(a) < a.cu - 1) continue; // 깨친 것을 몸에 들이기 전에는 다음 구결이 들어오지 않는다
    if (P.R() >= chamoP(P, a, cnt)) continue;
    const was = a.cu || 0; a.cu = was + 1;
    const forms = LIFE.FM ? LIFE.FM.forms(a.def).filter(f => f && f.n && f.at > was + 1e-9 && f.at <= a.cu + 1e-9) : [];
    if (a.cu >= mx) { delete a.cmo; delete a.cu; say(P, `「${a.def.n}」의 마지막 구결까지 깨쳤다. 이제 막힘없이 끝까지 오를 수 있다.`, 'big'); P.events.push(`${P.age}세에 「${a.def.n}」의 구결을 홀로 끝까지 깨쳤다`); continue; }
    P.flags.gainY = P.year; say(P, `${was ? '' : '붙들고 있던 '}「${a.def.n}」의 ${a.cu}${unit} 구결을 깨쳤다.${was ? '' : ' 비로소 입문의 문이 열렸다.'}${forms.length ? ` 「${forms.map(f => f.n).join('」·「')}」의 이치가 손에 잡힌다.` : ''}`, 'art', P.month);
  }
}
LIFE.chamoP = chamoP;
function learn(P, def, how) {
  if (!def) return null;
  const had = P.arts.find(a => a.def.n === def.n || (a.lineage || []).includes(def.n) || a.refined && a.def.n === '진' + def.n);
  if (had) { if (had.cmo && how && PROPER_HOW.test(how) && !SELF_HOW.test(how)) { delete had.cmo; delete had.cu; say(P, `「${def.n}」의 막혀 있던 구결을 제대로 전수받았다. 이제 끝까지 오를 수 있다.`, 'art'); } return null; }
  const cb = chamo(P, def, how);
  const a = { def, sung: 0, from: how || '', year: P.year };
  if (cb != null) { a.cmo = 1; a.cu = 0; a.cmoB = cb; }
  const lock = LIFE.T && LIFE.T.noLock(P) ? null : artHard(P, def); if (lock) { a.lock = lock; }
  const soft = LIFE.T && LIFE.T.noLock(P) ? null : artSoft(P, def);
  // 계보 승계(3단계 9-2): 같은 계보의 앞 무공을 극성 이상 익혔으면 앞 성의 40%에서 시작
  for (const b of P.arts) if (b.def.nx && b.def.nx.includes(def.n) && s12(b) >= 10) a.sung = artMax(def) * (s12(b) * 0.4 / Math.max(1, gIdx(def.g) - gIdx(b.def.g))) / 12;
  P.arts.push(a); if (LIFE.AF) LIFE.AF.onLearn(P, a);
  say(P, `「${def.n}」(${def.g} ${def.k})${J(def.n, '을를').slice(-1)} ${how || '익히기 시작했다'}.`, 'art');
  if (a.cmo) say(P, `${/비급각/.test(how || '') ? '다만 책만 받았을 뿐 구결을 풀어 줄 사람은 없다.' : '다만 혼자 붙든 구결이라 아직 뜻이 들어오지 않는다.'} 한 ${def.layers ? '층' : '성'}씩 깨쳐 가야 하고, 깨친 데까지만 익힐 수 있다.`, 'muted'); /* 전각에서 받은 책을 「혼자 붙든」이라 하면 받았다는 말과 부딪친다(2026-12-16 1배 QA) */
  if (a.lock) say(P, `다만 몸이 이 무공을 밀어낸다(${a.lock.join(', ')}).`, 'muted');
  else if (soft) say(P, `「${def.n}」${J(def.n, '은는').slice(-1)} 그릇이 아직 모자라 익히는 데 오래 걸리고, 반성(半成)에서 더 오르지 못할 것이다(${soft.join(', ')}).`, 'muted');
  // 마공은 구결을 읽는 것부터 몸에 남는다(2026-12-03 사용자 지적: 마공을 배웠는데 안 배운 것과 다름없다)
  // 재정립(무협 공통: 마공 심법을 익히면 쌓은 내공을 마기로 물들이거나 흩고 단전을 다시 세운다). 정파에 매인 몸이면서 마음이 정파 쪽이면 구결만 품고 돌리지 않는다
  if (isDemonArt(def) && !a.lock && def.k === '심법' && !P.flags.maHeart && !(P.member && facDef(P.member.fid).t === '정' && P.align >= 0)) {
    const q = qn(P), old = heartArt(P); P.flags.maHeart = def.n; P.qi = Math.round(P.qi * 0.75); q.jeong = 0; q.ma = Math.min(100, q.ma + 20); P.align -= 10;
    for (const b of P.arts) if (b !== a && isPureArt(b.def)) b.dim = 0.8;
    say(P, `「${def.n}」의 구결대로 단전을 다시 세웠다. ${old && old !== a ? '「' + old.def.n + '」' + J(old.def.n, '으로').slice(String(old.def.n).length) + ' 쌓은 내공의 넷 중 하나는 흩어지고, 남은 것은 검붉게 물들었다.' : '몸 안의 기운이 검붉게 물들었다.'} ${P.arts.some(b => b.dim) ? '불가·도가의 맑은 무공은 이제 손에서 겉돈다.' : ''} 이제부터 내 무공의 뿌리는 마공이다.`.replace(/  +/g, ' '), 'big'); P.events.push(`${P.age}세에 「${def.n}」${J(def.n, '으로').slice(String(def.n).length)} 단전을 다시 세웠다`);
  }
  if (isDemonArt(def) && !a.lock) { const q = qn(P), first = !P.arts.some(b => b !== a && isDemonArt(b.def)); q.ma = Math.min(100, q.ma + (def.k === '심법' ? 8 : 4)); if (first) say(P, `첫 구결을 따라 기운을 돌리자 속이 뒤틀리고 입안에 쇠맛이 돌았다. 대신 몸 안에서 무언가 사납게 깨어났다.`, 'big'); }
  if (def.g === '신공') addAch(P, '신공');
  if(how){a.learnedFrom=a.learnedFrom||{year:P.year,age:P.age,source:how};if(/흉내|어깨너머|엿보/.test(how))a.observedBasics=true;}
  if(LIFE.FOUNDATION)LIFE.FOUNDATION.onLearn(P,a);
  if (P.arts.length >= 10) addAch(P, '박학');
  if (def.role === '심법' || def.k === '심법') revealTraits(P, '지체');
  if (LIFE.D) LIFE.D.onLearn(P, def);
  if (LIFE.MAD) LIFE.MAD.onLearn(P, a, how); // 비전의 출처(engine/madness.js)
  return a;
}
function byRole(P, role) {
  const l = P.arts.filter(a => !a.lock && !(a.cmo && !a.cu) && ((a.def.roles || [a.def.role]).includes(role) || (LIFE.AF && LIFE.AF.extraRole(a, role)))); // 천마군림보 등은 고유 효과로 다른 역할도 채운다(artfx.js)
  if (role === '공격') {
    const pw = a => artPow(a) * (LIFE.GA ? LIFE.GA.profK(a) : 1), best = l.sort((x, y) => pw(y) - pw(x))[0] || null;
    // 지금 주력은 쉽게 내주지 않는다: 다른 무공이 한 뼘(25%) 넘게 앞설 때만 바뀐다
    const cur = P.mainN && l.find(a => a.def.n === P.mainN);
    return cur && best && pw(best) < pw(cur) * 1.25 ? cur : best;
  } // 주력 무공: 위력 × 실전 숙련(새로 얻은 무공이 바로 주력을 빼앗지 않는다)
  // 마공으로 단전을 다시 세웠으면 그 심법이 몸의 중심이다(재정립)
  if (role === '심법' && P.flags.maHeart) { const h = l.find(a => a.def.n === P.flags.maHeart); if (h) return h; }
  return l.sort((x, y) => gIdx(y.def.g) - gIdx(x.def.g) || y.sung - x.sung)[0] || null;
}
function artPow(a) { const s = s12(a); return (a.dim || 1) * TECH[gIdx(a.def.g)] * Math.pow(Math.max(0.01, s) / 12, 1.4) * (s >= 12 ? (a.def.peak || 1.15) : 1); } // peak: 초식 수가 많은 무공은 대성 도약이 크다(p3 4-1)
const mainArt = P => P.useArt || byRole(P, '공격');
// 무공의 결(쾌·강·유·변)과 상성: 유는 강을, 강은 변을, 변은 쾌를, 쾌는 유를 이긴다(유능제강, 힘으로 변화를 부수고, 변화가 빠른 칼을 헛치게 하고, 빠른 칼은 흘리기 전에 꽂힌다)
const STYLE_N = { 쾌: '빠른', 강: '무거운', 유: '부드러운', 변: '변화가 많은' };
const STYLE_BEAT = { 유: '강', 강: '변', 변: '쾌', 쾌: '유' };
function styleOf(def) {
  if (!def) return '강'; if (def.sty) return def.sty;
  // 데이터의 묘리(my)를 먼저 본다: 중·둔은 강, 환은 변, 절은 쾌(docs/p3-arts.md 1장)
  if (def.my && def.my.length) { const s = { 쾌: '쾌', 강: '강', 중: '강', 둔: '강', 패: '강', 유: '유', 원: '유', 변: '변', 환: '변', 절: '쾌' }[def.my[0]]; if (s) return def.sty = s; }
  const n = def.n || '', k = def.k || '';
  return def.sty = /쾌|속|섬|광|전|뇌|비|풍/.test(n) ? '쾌' : /유|면|운|류|수|태극|선/.test(n) ? '유' : /환|변|영|허|미|천변|만화/.test(n) ? '변' : /강|금강|철|패|중|산|진|폭/.test(n) ? '강'
    : /도|부|봉|퇴|권|추/.test(k) ? '강' : /검|암기|지/.test(k) ? '쾌' : /창|편|장|조/.test(k) ? '변' : '유';
}
function npcStyle(P, n) { if (!n.sty) n.sty = /산적|도적|흑도|왈패|장수|군/.test(n.role || '') ? '강' : /자객|살수|암살/.test(n.role || '') ? '쾌' : /마교|혈교|사파/.test(n.role || '') ? '변' : /무당|아미|여승|도사/.test(n.role || '') ? '유' : pk(P, ['쾌', '강', '유', '변']); return n.sty; }
const styleMul = (a, b) => STYLE_BEAT[a] === b ? 1.2 : STYLE_BEAT[b] === a ? 0.85 : 1;
LIFE.styleOf = styleOf; LIFE.STYLE_N = STYLE_N; LIFE.npcStyle = npcStyle;
// 수련 대상: 그 역할에서 아직 막히지 않은 가장 높은 등급(같으면 덜 익힌 것)
function trainTarget(P, role) {
  const l = P.arts.filter(a => !a.lock && (a.def.roles || [a.def.role]).includes(role) && s12(a) < sungCap(P, a) - 0.01);
  return l.sort((x, y) => gIdx(y.def.g) - gIdx(x.def.g) || x.sung - y.sung)[0] || null;
}
// 경지 조건의 주무공(2단계 1-2): 조건 등급 이상 공격 무공 중 가장 많이 익힌 것
function gateArt(P, minG) {
  const l = P.arts.filter(a => !a.lock && (a.def.roles || [a.def.role]).includes('공격') && gIdx(a.def.g) >= minG);
  return l.sort((x, y) => s12(y) - s12(x))[0] || null;
}
const heartArt = P => byRole(P, '심법');
// 기초 무공의 바닥(2026-12-15 감사: 삼류끼리 싸움을 1% 이겼다). 막 배운 주무공이 두세 성이면 위력이 영에 가까워, 무공이 없을 때보다 약했다.
// 싸울 때는 몸에 밴 기초 무공과 병기술로 메운다(비급은 귀하다는 규칙). 바닥은 삼류 무공을 여덟 성쯤 익힌 만큼이다
const BASIC_MH = 0.6;
function muhak(P) {
  const bare = BASIC_MH * (LIFE.W ? LIFE.W.mul(P, null) : 1);
  const m = mainArt(P); if (!m) return bare;
  let v = artPow(m); const gm = gIdx(m.def.g);
  const h = heartArt(P), sh = byRole(P, '경신'), df = byRole(P, '방어');
  v *= h ? [1, 0.9, 0.8][clamp(gm - gIdx(h.def.g), 0, 2)] || 1.05 : 0.6;
  v *= sh ? 1 : 0.85; v *= df ? 1 : 0.9;
  v *= natureFit(P, m.def, h && h.def);
  const others = P.arts.filter(a => a !== m && (a.def.role === '공격') && s12(a) >= 9).length;
  v *= 1 + Math.min(0.1, others * 0.02);
  if (LIFE.W) v *= LIFE.W.mul(P, m.def); // 25단계 병기술
  if (LIFE.AF) v *= LIFE.AF.muhakMul(P, m, h); // 상성 짝(syn)·신공 속성 발현(engine/artfx.js)
  return Math.max(v, bare);
}
// 세력 무공 고르기: 등급 상한 안에서 역할 우선(심법 → 공격 → 경신 → 방어)
function factionArt(P, fid, maxG, prefer) {
  // 신공·절세 가운데 독문·비전은 진산 절학이다. 그 세력의 장문인·후계자만 받는다(2026-12-03 사용자 지적: 자하신공을 아무 제자에게)
  const seat = a => (P.member && P.member.fid === fid && LIFE.T && LIFE.T.artSeat) ? LIFE.T.artSeat(P, facDef(fid), a) : P.flags.leader === fid || gIdx(a.g) < 4; /* 2026-12-09: 무공마다 받을 자리(talent.js T.artSeat) */
  const pool = (LIFE.ARTS_BY_F[fid] || []).filter(a => gIdx(a.g) <= maxG && !P.arts.some(b => b.def.n === a.n) && (!a.req || !a.req.realm || REALMS.indexOf(a.req.realm) <= P.realm) && seat(a) /* 절세·신공은 문파의 대표 절기다. 독문 꼬리표가 없어도 자격 없는 사람에게 주지 않는다(2026-12-09) */);
  if (!pool.length) return null;
  const roles = prefer ? [prefer] : [!heartArt(P) && '심법', !mainArt(P) && '공격', !byRole(P, '경신') && '경신', !byRole(P, '방어') && '방어', '공격', '심법'].filter(Boolean);
  for (const r of roles) {
    const l = pool.filter(a => (a.roles || [a.role]).includes(r));
    if (l.length) { const top = Math.max(...l.map(a => gIdx(a.g))); const best = l.filter(a => gIdx(a.g) >= top - (P.R() < 0.6 ? 0 : 1)); return pk(P, best); }
  }
  return pk(P, pool);
}

// 기감 점수: 경지 하나에 30, 실전 1,000까지 50. 기감을 돕는 특성이 있으면 더한다
const SENSE_TRAIT = { '육감': 20, '예민한 감각': 20, '야생의 감': 20, '노강호': 15, '맹인의 귀': 25 };
function senseScore(P) { return P.realm * 30 + Math.min(P.real, 1000) / 20 + P.traits.reduce((a, t) => a + (SENSE_TRAIT[t.n] || 0), 0); }
LIFE.senseScore = senseScore;
// 같은 장면도 경지와 실전 경험에 따라 읽어 낼 수 있는 것이 다르다.
function senseScene(P, n, bare) { // bare: 이름·경지 줄은 앞 문장이 이미 말했다
  if (!n || !n.alive || P.age < 6) return '';
  const lines = [], per = perceive(P, n);
  // 22단계(docs/p22-events.md 4장): 기감은 경지와 실전으로 깊어진다. 낮으면 '혼자가 아니다'만, 높으면 머릿수와 기척의 수준, 더 높으면 자리까지 읽는다
  if (n.men > 1) {
    const sense = senseScore(P), gr = Math.max(0, n.realm - 2), gr2 = Math.max(0, n.realm - 1);
    const many = n.men <= 4 ? '서넛' : n.men <= 8 ? '대여섯' : n.men <= 15 ? '열 명 남짓' : n.men <= 30 ? '스무 명 남짓' : '수십 명';
    if (sense >= 160) { const roof = Math.max(1, Math.round(n.men * 0.3)), lane = Math.max(1, Math.round(n.men * 0.4)), back = Math.max(0, n.men - roof - lane);
      lines.push(`앞에 ${menWord(lane)}, 양옆에 ${menWord(roof)}${back ? `, 등 뒤에 ${menWord(back)}` : ''} — 모두 ${menWord(n.men)}이 나를 둘러쌌다. 기척으로 보아 대부분 ${REALMS[gr]}, 몇은 ${REALMS[gr2]}이다. ${n.realm < P.realm ? '앞에 선 자보다 무거운 기척은 없다.' : '앞에 선 자의 기운이 가장 무겁다.'}`); }
    else if (sense >= 115) lines.push(`${many}${/남짓|명$/.test(many) ? '이' : '쯤이'} 주위를 에워싸고 있다. 숨결로 보아 ${REALMS[gr2]} 언저리다.`);
    else if (sense >= 75) lines.push(`주변에 ${n.men >= 20 ? '수십 명' : '여러 명'}의 기척이 있다. 눈앞의 사람만 온 것이 아니다.`);
    else if (sense >= 45) lines.push('어딘가에서 시선이 느껴진다. 혼자 온 것 같지 않다.');
  }
  if (P.realm >= 2 && per.level !== 'unknown') { if (!bare) lines.push(`${per.txt}.`); }
  else if (P.realm >= 1 && per.level === 'odd') lines.push('숨결이 보이는 몸놀림과 맞지 않는다. 실력을 감춘 듯하다.');
  if (P.real >= 250 && per.know != null && !bare) { /* 맞선 자리(bare)에서는 선택지가 승산을 말한다. 두 말이 엇갈리지 않게 뺀다(2026-12-08 QA: '위험을 느낀다'와 '가볍게 이길 것 같다') */
    const group = n.men > 1 ? Math.max(1, Math.sqrt(n.men) / Math.sqrt(Math.max(1, myMen(P)))) : 1;
    const foe = Object.assign({}, n, { realm: per.know, stage: 1, g: COMMON_GRADE[per.know], qiK: 1 });
    const p = winP(P, wuwei(P), npcWuwei(foe) * group);
    lines.push(p >= 0.75 ? '움직임에 빈틈이 보인다. 맞붙어도 밀리지는 않겠다.' : p >= 0.45 ? '서로 쉽게 물러서지 않을 상대다. 작은 빈틈이 승부를 가를 듯하다.' : p >= 0.2 ? '정면으로 맞서기엔 버겁다. 먼저 빠져나갈 길을 봐 두는 편이 좋겠다.' : '몸이 먼저 위험을 느낀다. 지금은 맞서지 않는 편이 좋겠다.');
  } else if (P.realm >= 2 && per.know != null && !bare) lines.push('숨결은 읽히지만, 감춘 수가 있는지는 알 수 없다.');
  return lines.length ? `<div class="sense">${lines.join(' ')}</div>` : '';
}
LIFE.senseScene = senseScene;
function itemSense(P, item) {
  if (item.k === 'manual') return P.realm >= 3 || baseOf(P, '학식') >= 100 ? `책에 적힌 운기법은 ${GRADES[item.g] || '미지'} 수준이다.${item.g >= 3 && P.apt.오성 < WIT_NEED[item.g] ? ' 지금은 뜻을 온전히 풀기 어렵다.' : ''}` : '겉표지만으로는 구결의 깊이를 알 수 없다.';
  if(item.k==='pill') {const w=pillWorth(P,item.q,item.n),known=P.realm>=4||P.career==='doctor'||P.career==='herb',formed=!LIFE.FOUNDATION||LIFE.FOUNDATION.hasDan(P);return known?`${pillGN(item.q)} 영약. 품은 원기는 ${pillQiWord(w.qi)}이며, 그만큼의 내공을 얻는다는 뜻은 아니다. ${formed?'체질·심법·운기와 몸 상태에 따라 일부를 남기고 연화한다.':'아직 단전을 형성하지 못해 내공으로 붙들 수 없다.'}${pillNote(w)}`:`이름과 향만으로 약효를 장담할 수 없다.${formed?'':' 아직 기운을 모을 단전을 형성하지 못했다.'}`;}
  if (item.k === 'weapon') return P.realm >= 3 || P.real >= 300 || P.career === 'smith' ? `${['평범한 병기', '명병', '보검', '신병이기'][item.lv || 0]}의 격. ${P.realm >= 4 ? '내공을 흘려 보낼 때의 울림이 선명하다.' : '무게와 날의 떨림으로 품질을 가늠한다.'}` : '겉날은 번듯하다. 속까지 좋은 쇠인지는 더 살펴야 한다.';
  return '';
}
LIFE.itemSense = itemSense;

// ---------- 무위와 경지 ----------
function effQi(P) {
  if(LIFE.FOUNDATION&&!LIFE.FOUNDATION.hasDan(P))return 0; return P.qi * P.pur / 100 * (LIFE.STA ? LIFE.STA.qiMul(P) : 1); }
// 경지는 힘을 쓰는 원리, 단계는 그 원리를 몸에 익힌 정도다. 다음 경지의 조건을 평균 내지 않는다.
function realmPractice(P) {
  if (!P.realmPractice || P.realmPractice.realm !== P.realm) {
    // 예전 생의 도달 단계는 보존한다. 새로 돌파할 때는 enterRealm이 반드시 초기화한다.
    P.realmPractice = { realm: P.realm, progress: clamp(P.stage || 0, 0, 2) * 50, lastYear: null, enteredYear: null, fights: P.fights || 0 };
  }
  return P.realmPractice;
}
function enterRealm(P, to) {
  P.realm = to; P.stage = 0; if (to > (P.peak || 0)) P.peak = to; // 최고 경지는 경지에 드는 모든 길이 함께 적는다(2026-12-15 감사: 마도관 승급이 peak를 안 올렸다)
  P.realmPractice = { realm: to, progress: 0, lastYear: P.year, enteredYear: P.year, fights: P.fights || 0 };
  // 생사 체험은 현경에서 겪은 것만 쓴다. 경지를 잃었다가 되찾으면 새로 준비한다.
  delete P.transcend;
  delete P.flags.ssRoll; delete P.flags.ssDoor;
  P.capa = Math.max(P.capa, CAPA[to] * mulOf(P, 'capa'));
}
const REALM_EFFORT = [1, 0.25, 0.4, 0.65, 2.5, 10, 22, 30, 60]; // 2026-12-14: 초절정·화경을 몸에 익히는 데 더 오래 걸린다(장로 나이에 초절정 완숙). 예전 6·14 // 상위 이치를 몸에 익히는 노력은 단계마다 증가한다
function practiceYear(P, cnt) {
  const p = realmPractice(P), freshFights = Math.min(3, Math.max(0, (P.fights || 0) - p.fights));
  p.fights = P.fights || 0;
  if (!P.realm || P.stage >= 2 || P.flags.crippled || !P.arts.length) return;
  const work = Math.min(1.6, ((cnt.수련 || 0) + (cnt.사문 || 0) * 0.5 + (cnt.운기 || 0) * 0.5 + (cnt.폐관 || 0) * 1.6) / 4);
  if (!work && !freshFights) return;
  const m = mainArt(P), body = ['근력', '체력', '강골'].reduce((v, s) => v + clamp((P.st[s] || 0) / statCap(P, s), 0, 1), 0) / 3;
  const talent = clamp(0.65 + P.apt.오성 / 140, 0.7, 1.8);
  const foundation = (0.7 + body * 0.3) * clamp(effQi(P) / REQQI[P.realm], 0.7, 1.25) * (0.75 + (m ? Math.min(1, s12(m) / 12) : 0) * 0.25);
  const nm = LIFE.T ? LIFE.T.nurtureMul(P) : 1;
  const gain = Math.min(45 * Math.max(1, Math.sqrt(nm)), (40 * work + 6 * freshFights) * talent * foundation * Math.sqrt(mulOf(P, 'train')) * woundTrain(P) * nm / REALM_EFFORT[P.realm]); // 후천(이끌어 준 사람·투자·실전·강호행)이 익히는 빠르기를 가른다
  p.progress = Math.min(100, (P.stage + (nm >= 3 ? 2 : 1)) * 50, p.progress + gain); // 후천이 겹친 천재는 한 해에 두 단계를 건너기도 한다
  while (P.stage < 2 && p.progress >= (P.stage + 1) * 50) {
    P.stage++;
    if (P.realm < 4) return;
    say(P, P.stage === 1 ? `${REALMS[P.realm]}에서 얻은 이치가 몸에 익었다. 힘을 거두고 펼치는 데 막힘이 줄었다 — <b>완숙</b>.` : `${REALMS[P.realm]}의 이치를 자유롭게 펼치게 되었다. 익숙한 길 끝에 다음 벽이 어렴풋하다 — <b>극</b>.`, 'realm');
  }
}
function transcendState(P) {
  if (!P.transcend) P.transcend = { unity: 0, contemplation: 0, deathInsight: 0, crisisYear: null, path: P.flags.ssDoor ? '생사현관의 기연' : null };
  return P.transcend;
}
function rememberLifeTrial(P) {
  if (P.realm !== 7) return;
  const t = transcendState(P);
  if (t.crisisYear == null) {
    t.crisisYear = P.year;
    say(P, '숨이 끊어질 듯한 순간, 삶과 죽음의 경계를 스쳤다. 살아 돌아간다면 이 순간을 되짚어 볼 수 있을 것이다.', 'big');
  }
}
function transcendYear(P, cnt) {
  if (P.realm !== 7 || P.stage < (LIFE.T && LIFE.T.nurtureMul(P) >= 3 ? 1 : 2) || P.hurt > 1 || P.flags.crippled) return; // 후천이 두터운 천재는 완숙에서부터 길을 꿰기 시작한다(돌파는 여전히 극에서)
  const t = transcendState(P);
  if (t.path || !LIFE.nextAxes(P).ok.slice(0, 4).every(Boolean)) return;
  const work = Math.min(1.6, ((cnt.수련 || 0) + (cnt.운기 || 0) * 0.5 + (cnt.폐관 || 0) * 1.6) / 4);
  if (!work) return;
  const insight = clamp(0.6 + P.apt.오성 / 150, 0.7, 1.6) * (LIFE.T ? LIFE.T.nurtureMul(P) : 1);
  const whole = ['공격', '심법', '경신', '방어'].every(role => P.arts.some(a => !a.lock && (a.def.roles || [a.def.role]).includes(role) && s12(a) >= (role === '공격' || role === '심법' ? 11 : 9)));
  if (whole) t.unity = Math.min(100, t.unity + 15 * work * insight); // 2026-12-14: 예전 10. 현경은 드물고, 겪은 것이 두터울수록(insight) 빨리 하나로 꿴다
  if (cnt.폐관) t.contemplation = Math.min(100, t.contemplation + 3 * Math.min(1.6, cnt.폐관 / 4) * insight);
  // 상처를 거듭 입어도 더해지지 않는다. 현경에서 살아남은 체험을 회복 후 수련으로 이해한다.
  if (t.crisisYear != null && P.year > t.crisisYear) t.deathInsight = Math.min(100, t.deathInsight + 18 * work * insight);
  const paths = [['unity', '무학의 일원화'], ['deathInsight', '생사의 통찰'], ['contemplation', '좌망의 관조']];
  const ready = paths.find(([k]) => t[k] >= 100);
  if (ready) {
    t.path = ready[1];
    say(P, { unity: '평생 배운 초식의 이름을 놓았다. 공격과 수비, 움직임과 호흡이 한 이치로 이어졌다. 무공을 잃은 것이 아니라, 정해진 초식 없이도 그 뜻을 펼칠 수 있게 되었다.', deathInsight: '죽음의 문턱에서 붙잡았던 숨을 비로소 이해했다. 살아 움직이는 몸과 기운, 마음이 갈라진 것이 아니었다.', contemplation: '오랜 좌정 끝에 몸을 움직이는 마음과 기운을 구분할 수 없게 되었다. 초식을 떠올리지 않아도 그 이치가 몸을 지났다.' }[ready[0]] + ' <b>생사경으로 나아갈 문이 보인다.</b>', 'big');
  }
}
LIFE.realmProgress = P => { const p = realmPractice(P); return { progress: p.progress, stage: STAGES[P.stage], transcending: P.realm === 7 ? transcendState(P) : null }; };
// 경지의 벽(2026-12-09 사용자: 「전투력이라는 개념 바탕으로 생각했을 때 세부 능력치가 화경이랑 삼류랑 차이가 없다」).
// 무위 = 경지 기준(BASEV) × 경지 안의 몫(숙련·무학·내공·내실·몸·묘리·경지 밖의 힘). 경지 안의 몫이 곱으로 쌓여
// 일류 주인공의 가운데값이 같은 경지 무인의 예닐곱 배, 곧 절정 무인과 맞먹었다(한 경지 위를 절반 넘게 이겼다).
// 그 경지 보통 무인(REF, 경지의 흔한 무공 등급)의 한 배 반까지는 그대로 두고, 넘는 몫은 로그로 눌러 일곱 배에서 멈춘다(여섯 배 → 3.6배, 서른 배 → 6배).
// 특성·무공은 경지 안에서는 여전히 크게 가르고 한 경지의 일부를 메우지만, 여러 경지를 건너뛰지는 못한다
const WALL_REF = r => TECH[COMMON_GRADE[Math.max(0, Math.min(8, r))]] * 0.85;
function realmWall(r, q) { const ref = WALL_REF(r), x = q / ref; return ref * (x <= 1.5 ? x : Math.min(7, 1.5 * (1 + Math.log(x / 1.5)))); }
LIFE.realmWall = realmWall;
function wuwei(P, state = 1) {
  const bare = Math.max(3, (branchBase(P, '힘') + branchBase(P, '속도')) / 20);
  if (P.realm === 0 && !P.arts.length) { if (state === 1) delete P._ww; return bare; }
  const st = STAGE_K[P.stage];
  let ng = clamp(Math.pow(Math.max(0.5, effQi(P)) / REQQI[P.realm], 0.4), P.realm <= 3 ? 1 : 0.6, 2.5); // 삼류~일류는 내공이 경지의 조건이 아니다(경지 세 축). 모자란 내공이 힘을 깎지 않고, 넘치는 내공만 더한다
  if (LIFE.AF) ng = LIFE.AF.ngTerm(P, ng); // 타구봉법·밀종대수인의 고유 효과
  if (LIFE.TF && LIFE.TF.special(P, '내공 봉인')) ng = 0.6; // 금제: 내공이 봉인되어 쌓인 만큼 쓰지 못한다
  let nae = (P.pur >= 90 ? 1 : P.pur >= 70 ? 0.95 : 0.9) * (0.85 + P.flow / 400) * (0.8 + 0.0005 * P.real);
  if (NEXT[P.realm + 1]) nae *= Math.min(1.2, 1 + 0.1 * Math.max(0, P.enl - NEXT[Math.min(8, P.realm + 1)][1]));
  nae = clamp(nae, 0.7, 1.4);
  const m = mainArt(P), w0 = KIND_W[m ? m.def.k : '맨몸'] || KIND_W.맨몸, w = LIFE.FM ? LIFE.FM.weights(P, m, w0) : w0; // 무공이 갈래를 얼마나 끌어 쓰나(engine/forms.js 활용률)
  let body = 1; BR5.forEach((b, i) => body += w[i] * (branchBase(P, b) - 100) / 150); if (LIFE.AF) body += LIFE.AF.bodyAdd(P, m, w); /* 무공 이름의 갈래 배율(eff) */ body = clamp(body, 0.6, 1.6); // 몸의 차이가 같은 경지 안에서 더 크게 벌어진다
  const weapon = ([1, 1.1, 1.25, 1.5][P.weapon] || 1) * (P.weapon >= 1 && P.flags.sharp >= P.year - 1 ? 1.04 : 1); // 대장간에서 날을 다시 세운 병기는 이듬해까지 조금 낫다
  const hurt = 1; // 부상은 아래 woundMul로 따로 곱한다(경지가 높아도 줄지 않게)
  const ext = clamp(body * (P.realm < 3 ? Math.min(1.1, weapon) : weapon) * hurt * state, 0.3, 2);
  const mh = muhak(P), wm = Math.min(woundMul(P),LIFE.STA?LIFE.STA.legacyMul(P):1), my = LIFE.SC ? LIFE.SC.myoriMul(P) : 1, eg = LIFE.EG ? LIFE.EG.mulP(P) : 1;
  const q = st * mh * ng * Math.pow(nae, KQ[P.realm]) * Math.pow(ext, KO[P.realm]) * my * eg, sq = realmWall(P.realm, q) / q;
  const v = BASEV[P.realm] * q * sq * wm;
  if (state === 1) P._ww = { base: BASEV[P.realm], st, mh, ng, nae: Math.pow(nae, KQ[P.realm]), ext: Math.pow(ext, KO[P.realm]), body, wm, my, eg, sq }; // 전투력 내역(engine/power.js) // 경지 밖의 강함: 극한의 외공·깊은 내공·신검합일·신공(engine/edge.js)
  return P.realm === 0 ? Math.max(bare * Math.min(woundMul(P),LIFE.STA?LIFE.STA.legacyMul(P):1), v) : v; // 범인은 맨몸 힘이 바닥이다(무공을 막 배운 범인이 0이 되지 않게)
}
LIFE.wuwei = wuwei;
// 경지 다섯 축(시트용)
// 삼류~일류의 몸 문턱: [외공으로 다진 몸(근력·체력·강골 평균), 또는 몸 안에 기를 돌리는 운용]. docs/v2-realms.md 1절 「몸의 관문」
const BODY_GATE = [null, [18, 3], [40, 8], [60, 15]];
const BODY_WORD = [null, '근골을 단련한다', '몸이 장정을 넘어서거나 기가 몸통을 한 바퀴 돈다', '칼날을 몇 번 받아 내는 몸이 되거나 기가 팔다리 끝까지 닿는다'];
LIFE.nextAxes = function (P) {
  const n = NEXT[P.realm + 1]; if (!n) return null;
  // 2026-12-21 사용자(여러 번): 주무공과 경지는 별개다. 경지는 내공·깨달음·몸 세 축으로만 본다(docs/v2-realms.md 1절). 무공의 등급과 성은 경지 조건이 아니다.
  // 셋째 축은 몸이다. 삼류~일류는 외공으로 다진 몸(근력·체력·강골)이나, 몸 안에 기를 돌리는 길(운용: 소주천, 팔다리 끝까지) 가운데 하나가 닿으면 된다. 절정부터 몸의 관문은 아래 관문 축이 맡는다
  const bodyNeed = BODY_GATE[P.realm + 1], bodyAvg = (['근력', '체력', '강골'].reduce((v, k) => v + (P.st[k] || 0), 0)) / 3;
  const bodyOk = !bodyNeed || bodyAvg >= bodyNeed[0] || P.flow >= bodyNeed[1], bodyFill = bodyNeed ? Math.min(1, Math.max(bodyAvg / bodyNeed[0], P.flow / bodyNeed[1])) : 1;
  const qn0 = n[0] * (LIFE.T ? LIFE.T.qiReq(P) : 1);
  const p = realmPractice(P), mature = P.realm < 4 || P.stage >= 2;
  const t = P.realm === 7 ? transcendState(P) : null;
  const ok = [effQi(P) >= qn0, P.enl >= n[1], bodyOk, P.flow >= n[4], mature, ...(t ? [!!t.path] : []), !n[5] || !!P.gates[P.realm + 1]];
  return {
    to: REALMS[P.realm + 1], ok,
    rows: [
      ['내공', `${effQi(P).toFixed(1)} / ${+qn0.toFixed(1)}년`, Math.min(1, effQi(P) / qn0)],
      ['깨달음', `${ENL[P.enl]} / ${ENL[n[1]]}`, n[1] ? Math.min(1, P.enl / n[1]) : 1],
      ['몸', bodyNeed ? `${BODY_WORD[P.realm + 1]} / 외공 ${Math.floor(bodyAvg)}·${bodyNeed[0]} 또는 운용 ${Math.floor(P.flow)}·${bodyNeed[1]}` : '관문으로 본다', bodyFill],
      ['운용', `${Math.floor(P.flow)} / ${n[4]}`, n[4] ? Math.min(1, P.flow / n[4]) : 1],
      ['경지 숙련', P.realm < 4 ? '기초 단련' : `${REALMS[P.realm]} ${STAGES[P.stage]} / 극`, P.realm < 4 ? 1 : Math.min(1, p.progress / 100)],
      ...(t ? [['생사 통찰', t.path || '무학 통합·생사 체험 후 성찰·폐관 관조 중 한 길', Math.max(t.unity, t.deathInsight, t.contemplation) / 100]] : []),
      ...(n[5] ? [['관문', P.gates[P.realm + 1] ? `${n[5]} 넘음` : n[5], P.gates[P.realm + 1] ? 1 : 0]] : []),
    ],
  };
};

// 막힌 자리(사이드바 대신 기록으로): 다음 경지 앞에서 무엇이 모자란지 — 이해가 깊으면 스스로 알고, 얕으면 모른 채 맴돈다. 스승이 있으면 짚어 준다
const STALL_KNOW = {
  내공: ['단전이 아직 얕다. 기운을 더 쌓아야 다음 문이 보일 것이다.', '운기를 마칠 때마다 단전 밑바닥이 비어 있는 것이 느껴진다. 내공이 모자라다.'],
  깨달음: ['몸은 따라오는데 머리가 한 걸음 뒤처져 있다. 무언가 하나를 깨쳐야 한다.', '초식은 손에 익었지만 그 뒤에 있는 이치가 보이지 않는다.'],
  몸: ['초식은 아는데 몸이 버티지 못한다. 외공으로 몸을 다지든지 기운을 몸에 돌려야 한다.', '머리로는 다음 걸음이 보이는데 근골이 따라오지 않는다.', '한 번 펼치고 나면 팔다리가 먼저 지친다. 몸부터 만들어야 한다.'],
  주무공: ['지금 익힌 무공으로는 여기가 끝이다. 더 깊이 파든지 더 높은 무공을 얻어야 한다.', '초식이 손에 덜 익었다. 아직 몸이 먼저 나가지 않는다.', '초식의 순서는 외웠는데 이어지는 데서 자꾸 끊긴다.', '같은 초식을 백 번 펼쳐도 어제와 다르지 않다. 손이 아직 머리를 못 따라온다.'],
  운용: ['기운은 있는데 뜻대로 돌지 않는다. 운용을 더 다듬어야 한다.', '쌓아 둔 내공이 몸 안에서 막혀 흐르지 않는다.'],
  관문: ['넘어야 할 벽 하나가 분명히 보인다. 그 벽만 넘으면 된다.', '모든 것이 갖춰졌는데 마지막 한 겹이 남았다.', '문턱에 발을 올린 채 몇 해째다. 한 걸음이 이렇게 멀다.', '손끝에 닿을 듯한데 잡히지 않는다. 벽은 늘 같은 자리에 있다.'],
};
const STALL_VAGUE = ['같은 자리를 맴도는 기분이다. 어디가 막혔는지는 모르겠다.', '아무리 수련해도 늘지 않는 것 같다. 무엇이 모자란지 짚이지 않는다.', '전보다 나아졌는지 모르겠다. 답답한 한 해였다.', '손은 익는데 그 너머가 보이지 않는다. 벽이 어디 서 있는지도 모르겠다.', '어제 한 것을 오늘 또 했다. 그 사이에 달라진 것이 없다.', '같은 초식을 천 번 했다. 천한 번째도 똑같았다.'];
function stallNote(P, ax) {
  if (!ax || P.age < 12 || ax.ok.every(Boolean)) return;
  const lack = ax.rows.filter((r, i) => !ax.ok[i]).sort((x, y) => x[2] - y[2])[0]; if (!lack) return;
  const key = P.realm + ':' + lack[0], f = P.flags;
  if (f.stallKey === key && P.year - (f.stallY || -99) < 6) return;
  if (P.year - (f.stallY || -99) < 3) return;
  f.stallKey = key; f.stallY = P.year;
  const know = baseOf(P, '이해') + P.enl * 15 >= 40 + P.realm * 12;
  const T = P.bonds.find(b => b.alive && b.rels.includes('스승') && (b.realm || 0) > P.realm);
  const fresh = l => { const c = l.filter(t => t !== f.stallT); const t = pk(P, c.length ? c : l); f.stallT = t; return t; };
  if (know) say(P, fresh(STALL_KNOW[lack[0]] || STALL_VAGUE), 'muted');
  else if (T && (!LIFE.CONT || LIFE.CONT.contact(P, T) === 'visit') && P.R() < 0.7) say(P, `스승 ${J(T.name, '이가')} 수련을 지켜보다 한마디 했다. "${{ 내공: '단전이 얕다. 쌓는 것부터 해라.', 깨달음: '손은 됐다. 머리가 아직이다.', 주무공: '초식이 덜 익었다. 같은 걸 천 번 더 해라.', 운용: '기운이 뻑뻑하다. 억지로 밀지 말고 흘려라.', 관문: '마지막 벽이다. 서두르지 마라.' }[lack[0]] || '아직 멀었다.'}"`, 'bond');
  else if (f.gainY !== P.year) say(P, fresh(STALL_VAGUE), 'muted');
}
// 몸이 달라진 것을 느끼는 한 줄(해마다 하나까지). 수치를 말하지 않고 짐작으로만. 이해가 얕으면 무엇이 달라졌는지 모른다
const BODY_HINT = {
  근력: '팔에 힘이 붙었다. 전에는 못 들던 것이 들린다.', 근질: '근육이 단단하게 여물었다. 힘이 전보다 오래 갈 것 같다.', 발경: '내공을 실은 주먹이 전과 다르게 울린다. 힘을 한곳에 터뜨리는 법이 손에 잡힐 것 같다.',
  순발: '첫걸음이 빨라졌다. 거리를 먼저 좁힐 수 있을 것 같다.', 지속: '숨이 덜 찬다. 긴 싸움에서도 버틸 수 있을 것 같다.', 반응: '눈에 들어온 것에 몸이 먼저 움직인다. 먼저 칠 수 있을 것 같다.',
  체력: '하루 종일 움직여도 쓰러지지 않는다.', 강골: '부딪쳐도 뼈가 버틴다. 맞아도 덜 다칠 것 같다.', 회복: '다친 데가 전보다 빨리 아문다.',
  정교: '칼끝이 노린 데로 간다.', 유연: '몸이 부드러워졌다. 피하고 흘리는 것이 쉬워질 것 같다.', 수읽기: '상대의 어깨만 봐도 다음 수가 보이기 시작한다.',
  이해: '전에는 안 들리던 구결의 뜻이 들린다. 내게 무엇이 모자란지도 보일 것 같다.', 지략: '셈이 빨라졌다.', 학식: '배운 말과 글의 뜻이 조금씩 연결된다.',
  정신력: '마음이 흔들리지 않는다. 벽 앞에서도 덜 무너질 것 같다.', 의지: '물러서지 않는 마음이 생겼다.', 성품: '사람들이 전보다 나를 편하게 대한다.',
};
// 문을 건 해에 혼자 겪는 몸의 변화(2026-12-16 정독: 폐관 중에 「넘어지는 아이를 보고 손이 먼저 나갔다」)
const BODY_FELT_SOLO = { 근력: '석실의 돌문을 밀다 놀랐다. 전처럼 무겁지 않았다.', 순발: '촛불이 흔들리는 것을 보고 손이 먼저 나갔다. 불이 꺼지기 전에 심지를 잡았다.', 지속: '석실을 하루 종일 돌아도 숨이 차지 않았다.' };
// 몸을 잘 모르는 사람이 느끼는 변화: 무엇이 늘었는지 짚지는 못해도 겪은 일은 구체적으로(2026-12-03 QA: '몸이 어딘가 달라졌다'만 반복)
const BODY_FELT = { 근력: '물동이를 들다 놀랐다. 전처럼 무겁지 않았다. 왜 그런지는 모르겠다.', 근질: '팔뚝을 눌러 보니 돌처럼 단단했다. 언제 이리 되었는지 모르겠다.', 순발: '넘어지는 아이를 보고 손이 먼저 나갔다. 내가 그렇게 빨랐던가.', 지속: '고갯길을 단숨에 올랐다. 뒤따르던 사람들이 한참 뒤처져 있었다.', 반응: '날아든 돌을 고개만 틀어 피했다. 피하고 나서야 돌을 보았다.', 체력: '밤새 짐을 나르고도 아침밥이 달았다.', 강골: '계단에서 굴렀는데 멍 하나로 끝났다.', 회복: '베인 손가락이 사흘 만에 아물었다. 전에는 열흘은 갔다.', 정교: '바늘귀에 실이 한 번에 들어갔다. 손이 떨리지 않았다.', 유연: '허리를 숙이니 손바닥이 땅에 닿았다. 어릴 때도 안 되던 일이다.' };
const FAST_KIND = new Set(['권', '각', '도', '창', '봉', '암기']), SLOW_CAREER = new Set(['farm', 'fisher', 'hunter', 'smith', 'craft', 'military', 'troupe']);
function bodyNote(P) {
  gradeNote(P);
  if (P.age < 8) return;
  const f = P.flags, said = () => (f.bodyY = P.year);
  // 근섬유가 쓰는 대로 바뀐다: 짧게 몰아치는 무공을 익히면 속근, 몸으로 오래 버티는 생업이면 지근 쪽으로
  const m = mainArt(P), slots = planSlots(P), fast = m && FAST_KIND.has(m.def.k) && slots.includes('수련'), slow = (P.career && SLOW_CAREER.has(P.career) && slots.includes('생업')) || slots.includes('의뢰') || P.plan === '강호 유람';
  const before = P.fiber || 0;
  const fstep = Math.round(fxAll(P, 'fiberShift').reduce((m, v) => m * ((v && v.mul) || 1), 1)); // 실전 근육: 근섬유가 두 배로 움직인다
  if (fast && !slow && P.R() < 0.5) P.fiber = Math.min(30, before + fstep);
  else if (slow && !fast && P.R() < 0.5) P.fiber = Math.max(-30, before - fstep);
  const band = v => v >= 15 ? 2 : v >= 5 ? 1 : v <= -15 ? -2 : v <= -5 ? -1 : 0;
  const know = baseOf(P, '이해') >= 35;
  if (band(P.fiber) !== band(before)) {
    say(P, P.fiber > before ? (know ? '짧게 몰아치는 힘이 붙었다. 속근이 늘면 한순간 더 센 힘을 낼 수 있을 것 같다. 다만 쉬 지치는 것도 같다.' : '요즘 몸이 가볍고 날래다. 대신 오래 뛰면 금방 숨이 찬다.') : (know ? '몸이 무거워진 대신 지치지 않는다. 지근이 늘면 오래 버티는 싸움에 강해질 것 같다.' : '요즘은 하루 종일 일해도 덜 지친다. 대신 몸이 굼떠진 것 같다.'), 'muted');
    return said();
  }
  if (f.bodyY === P.year) return;
  const bw = f.bw || (f.bw = {});
  const lvOf = v => BASE_WORD.findIndex(x => v < x[0]);
  for (const b of Object.keys(BRANCH)) for (const [st] of BRANCH[b]) {
    const lv = lvOf(baseOf(P, st));
    if (bw[st] == null) { bw[st] = lv; continue; }
    if (lv > bw[st]) { bw[st] = lv; if (lv >= 2 && P.R() < 0.5) { const bh = f.bh || (f.bh = {}); if (know || MIND.has(b)) { if (bh[st] && (P.year - (f.bodyY ?? -99) < 3 || P.R() < 0.5)) { bh[st] = 1; return; } f.bodyY = P.year; say(P, (bh[st] ? '전보다 또 한 걸음 나아갔다. ' : '') + BODY_HINT[st], 'muted'); } else if (P.year - (f.bodyUnkY ?? -99) >= 6) { f.bodyUnkY = P.year; say(P, ((P.plan === '폐관' || P.closed) && /아이|사람|건달|장터|물동이/.test(BODY_FELT[st] || '') ? BODY_FELT_SOLO[st] : BODY_FELT[st]) || '몸이 어딘가 달라졌다. 무엇이 달라졌는지는 잘 모르겠다.', 'muted'); } bh[st] = 1; return said(); } }
  }
}
// ---------- 인물(상대) ----------
const ROLE_T = r => /흑도|산적|수적|왈패|흉적|마적|인신매매|졸개|복면|살수|자객|마두|사파/.test(r) ? '사' : /마교|혈교/.test(r) ? '마' : /포쾌|관|지현|군/.test(r) ? '관' : '중';
function plainSur(P) {
  let sur, guard = 0;
  do { sur = P.R() < 0.12 ? pk(P, G.SURNAME_RARE) : pk(P, G.SURNAME_REGION[P.region] && P.R() < 0.5 ? G.SURNAME_REGION[P.region] : G.SURNAME_COMMON); } while (LIFE.CLAN_SUR.has(sur) && guard++ < 20);
  return sur;
}
function surnameOf(name) {
  const pool = [...G.SURNAME_COMMON, ...G.SURNAME_RARE, ...Object.values(G.SURNAME_REGION).flat(), ...G.FACTIONS.map(f => f.sur).filter(Boolean)];
  return pool.sort((a, b) => b.length - a.length).find(s => String(name).startsWith(s)) || String(name).slice(0, 1);
}
// ver 2의 고정 인물(주연·조연·또래) 이름은 그 사람 것이다. 주인공·무작위 인물이 같은 이름으로 태어나지 않는다(2026-12-14 사용자: 주인공 「당설」이 주연 당설과 겹쳤다)
function reservedName(nm) {
  if (!LIFE._resv) { const s = new Set(); for (const p of G.V2_PEOPLE || []) if (p.name) s.add(p.name); for (const p of G.V2_PEERS || []) if (p.name) s.add(p.name); if ((G.V2_PEOPLE || []).length) LIFE._resv = s; else return false; }
  return LIFE._resv.has(nm);
}
LIFE.reservedName = reservedName;
// 한 생에서 이미 쓴 이름(살았든 죽었든)은 새 사람에게 주지 않는다(2026-12-20 출신별 정독: 죽은 동료와 같은 이름의 새 동료가 대회에 나가 「죽은 사람이 넷 안에 들었다」로 읽혔다)
function nameTaken(P, nm) { return (P.bonds || []).some(b => b.name === nm || (nm.length >= 2 && b.name && (b.name.startsWith(nm) || nm.startsWith(b.name)))); }
function npcName(P, sex, surname) {
  for (let k = 0; k < 12; k++) { const nm = npcName0(P, sex, surname); if (!reservedName(nm) && !(P && nameTaken(P, nm))) return nm; }
  for (let k = 0; k < 8; k++) { const nm = npcName0(P, sex, surname); if (!reservedName(nm)) return nm; }
  return npcName0(P, sex, surname);
}
function npcName0(P, sex, surname) {
  const NS = G.NAME_STYLE, sur = surname || plainSur(P);
  const st = NS.martial[sex === 'f' ? 'f' : 'm'];
  // 관계 낱말과 겹치는 이름은 피한다('왕원수'가 원수로, '고사부'가 사부로 읽히지 않게)
  for (let i = 0; i < 6; i++) { const nm = sur + (P.R() < 0.4 ? pk(P, st[0]) : pk(P, st[1]) + pk(P, st[2])); if (!/원수|사부|사형|사제|스승|제자|정인|맞수|은인|수하/.test(nm.slice(1)) && !/원수|사부|사형|사제|스승|제자|정인|맞수|은인|수하/.test(nm) && !/^(이걸|그걸|저걸|이건|그건|저건|이게|그게|저게|이제|이번|우리|정말|소리|하나|오늘|진정|명령|성명|한번|주정|여기|거기|저기|여인|사내|노인|부인|주인|하인|소인|대인|무인|도인|고인|선인|기인|연인|애인|미인|장인|상인|은인|여자|남자|소녀|소년|공자|소저|부자|도적|무사|장사|신부|신랑|고수|하수|도사|대사|사람|손님|아이|어른|형님|누이|소문|소식|마음|하늘)$/.test(nm)) return nm; } /* 흔한 낱말과 똑같은 이름('이걸 그동안…')은 피한다(2026-12-08 UI QA) */
  return sur + pk(P, st[0]);
}
// 역할의 경지 폭 [최소, 최대](0 범인 … 7 현경). 맞는 것이 없으면 null(내 경지 기준만)
const ROLE_BANDS = [
  // 14단계 2-5: 동네 무관·표국의 자리는 경지의 끝이 낮다
  [/왈패|건달|골목대장/, [0, 2]],
  [/무관 관주/, [3, 3]], // 동네 무관의 관주는 그 고을의 대장, 일류다(2026-12-14 사용자 사다리)
  [/무관|노사부|사범|교두/, [1, 2]],
  [/국주/, [3, 4]],
  [/표두/, [2, 3]],
  [/표사|쟁자수/, [0, 2]],
  // 장사치·부호가 부리는 호위나 객잔·장원의 사람은 이류 언저리다. 초절정은 남의 집 호위를 서지 않는다
  [/호위|경비|가솔|하인|점소이|머슴|문지기/, [0, 3]],
  [/고참|칼잡이|현상금 사냥꾼|옛 동료|표적|아들|딸|방계|형님|교도|타 문파 제자|의 제자$/, [1, 4]],
  [/떠돌이 검객/, [1, 3]],
  // p1 6장 위상: 일류 = 대문파 당주·장로, 절정 = 장문인·원로, 화경 = 구파 장문인·가주·호법, 현경 = 한 세대 몇 명
  // 현경은 당대 0~3명: 천마·교주·맹주·사도련주 같은 각 세력의 최강자만
  [/천하제일|절대고수/, [6, 7]],
  [/맹주|교주|천마|련주/, [6, 6]], // 현경은 천하제일을 다투는 절대고수뿐이다. 자리가 현경을 만들지 않는다(2026-12-09 사용자)
  [/장문인|장문|가주|태상|호법/, [4, 6]],
  [/장로|원로|당주|맹의/, [3, 5]],
  [/마두/, [3, 6]],
  [/이름난 고수|은거|숨은 고수|죽어가는 고수|천하의|선대|절대고수/, [3, 6]],
  [/총채주|채주|추격대장|추살대/, [2, 4]],
  [/두목|우두머리|조장|관주/, [1, 3]],
  [/영물|무덤지기/, [2, 5]],
  [/아이|동네|골목|마을|부모|형제|자식|배우자|노파|처녀|총각|중매|이웃|피란|거지|노름|소매치기|참외|서당|약재|부호|고리|의원|사냥꾼|사공|고물|이야기꾼|책방|바둑|탁발|선비|숙수|상인|거상|왈패|취한|졸개|포쾌|패잔병|관군|징집|굶주린|지현|태감|탐관/, [0, 2]],
  [/산적|수적|마적|녹림|흑도|표사|무사|무인|낭인|쟁탈자|도굴꾼|습격자|복면|살수|자객|경쟁|사형|사매|연적|젊은|도전자|흉적|마교도|혈교/, [1, 3]],
];
function roleBand(role) { for (const [re, b] of ROLE_BANDS) if (re.test(role || '')) return b; return null; }
// 강한 문파·세가(명망 2 이상)의 위계(2026-12-02). 한 도시의 최고수가 절정~초절정, 한 지역의 패자가 초절정~화경이다
// 장문인·가주와 최고수(태상장로 등)는 다른 사람일 수 있고 둘 다 화경이다. 장로·당주·각주·단주는 초절정~화경
// 일대제자(35~50)는 절정~초절정, 이대제자(20~35)는 일류~절정, 삼대제자(5~20)는 이류~일류. 명망 1인 작은 곳은 한 단계 낮다
const SECT_RANK = [
  // 2026-12-14 사용자 사다리: 이대제자 대부분 일류(가장 뛰어난 인재만 절정), 일대제자 대부분 절정, 장로급 초절정(완숙), 화경은 장문인·장로 가운데 최강과 태상장로 일부
  ['top', /최고수|태상장로|태상가주|검존|무존/, [6, 6]], ['head', /장문인|가주|방주|궁주|문주|주지|교주/, [5, 6]],
  ['elder', /장로|원로|당주|각주|단주|호법|총관|원주/, [5, 5]], ['gen1', /일대제자|대사형|대사저|고수|무사대주|대주/, [4, 4]],
  ['gen2', /이대제자|조장/, [3, 3]], ['gen3', /삼대제자/, [2, 3]], ['kid', /어린 제자|사손/, [1, 2]],
];
const GEN_OF_AGE = a => a < 12 ? 'kid' : a < 20 ? 'gen3' : a < 35 ? 'gen2' : a < 50 ? 'gen1' : 'elder';
function sectBand(f, key) {
  const row = SECT_RANK.find(r => r[0] === key); if (!row || !f) return null;
  const b = row[2];
  if ((f.prestige || 1) >= 2) return b;
  return [Math.max(0, b[0] - 1), b[1] - 1 - (key === 'top' ? 1 : 0)];
}
// 문파·세가가 아닌 세력(마교·사파·연합·표국·관부·정보 조직)의 자리별 경지(2026-12-09 사용자: 적은 내 경지가 아니라 세력과 직책으로).
// 끝(top)은 facTop: 천하 대세력·연합·마교 6(화경), 위상 2 5(초절정), 군소 4(절정). 수장은 그 끝, 장로·호법은 한 단 아래까지, 당주·대주는 두 단 아래, 조장은 세 단 아래, 졸개는 그 밑
const ORG_RANK = [
  ['head', /교주|련주|맹주|총채주|방주|문주|회주|궁주|성주|국주|제독|지휘사|천호장/, 0, 0],
  ['elder', /장로|호법|원로|총관|군사|대두령|부교주|부맹주|천호|도독/, -1, 0],
  ['officer', /당주|각주|단주|전주|분타주|채주|향주|대주|타주|표두|백호|두령|추살대장|추격대장|고수/, -2, -1],
  ['captain', /조장|부대주|부당주|십인장|오장|두목|우두머리|소두령/, -3, -2],
  ['member', /교도|제자|무사|수하|낭인|살수|자객|도적|산적|수적|마적|표사|포졸|군졸|병사|위사|번자|정예/, -4, -3],
  ['bottom', /졸개|잡졸|말단|쟁자수|심부름|하수인/, -5, -4],
];
// 세력의 자리 사다리(G.LADDERS) 위의 위치로 경지를 매긴다(2026-12-09 사용자: 마교는 대문파 몇을 합친 만큼이라 무력대·대주가 약하면 안 된다).
// 맨 아래(교도·맹원·졸개)는 bottom, 수장은 top. 그 사이는 고르게 올라간다. 사다리에 없는 이름도 그 자리에 맞춘다:
// 좌사·우사·대호법은 부교주 줄, 소교주·소가주·성녀는 호법 줄, 무력대(○○대 대원·친위대·마검대 등)는 상급 무사 줄
const LAD_ALIAS = [[/좌사|우사|대호법|총호법/, -2], [/소교주|소문주|소방주|소맹주|성녀|성자|소가주/, -4], [/(?:친위|마검|혈마|천마|흑풍|무력|암혈|혈랑|흑귀|철혈)대(?:원)?$|대원$|정예/, 'elite']];
function ladderBand(f, role) {
  const lad = (G.LADDERS || {})[f.lad]; if (!lad || ['sect', 'clan'].includes(f.lad)) return null;
  const r = String(role || ''), n = lad.length;
  let i = -1, best = 0;
  lad.forEach((t, k) => t.split('·').forEach(p => { if (p && r.includes(p.replace(/\(.*\)/, '')) && p.length > best) { best = p.length; i = k; } }));
  for (const [re, at] of LAD_ALIAS) if (re.test(r)) { i = at === 'elite' ? Math.max(0, lad.findIndex(t => /상급|선임|일급|행동대원|행동대/.test(t))) + 0.7 : n + at; break; } // 무력대 대원은 상급 무사보다 조금 위
  if (i < 0) return null;
  const top = facTop(f) + (i === n - 1 && (f.cat === '연합' || (f.prestige || 1) >= 3) ? 0.5 : 0), bottom = f.cat === '연합' || f.lad === 'league' ? facTop(f) - 3 : Math.max(1, facTop(f) - 5); // 연합의 맹원은 각 문파에서 보낸 제자들이다
  const v = bottom + (top - bottom) * Math.pow(i / (n - 1), 0.85); // 아래에서 빨리 오르고 위에서 촘촘하다
  const cap = i < n - 2 ? facTop(f) - 1 : 7; // 수장·부수장(좌사·우사) 줄이 아니면 수장보다 한 단 아래까지
  return [clamp(Math.min(cap, Math.round(v - 0.35)), 1, 7), clamp(Math.min(cap, Math.round(v + 0.35)), 1, 7)];
}
function orgBand(f, role) {
  { const lb = ladderBand(f, role); if (lb) return lb; }
  const top = facTop(f), row = ORG_RANK.find(r => r[1].test(role || ''));
  if (!row) return null;
  const floor = row[0] === 'bottom' ? 0 : 1; // 칼을 든 무리의 사람은 적어도 삼류다
  return [clamp(top + row[2], floor, 7), clamp(top + row[3] + (row[0] === 'head' && (f.prestige || 1) >= 3 ? 1 : 0), floor, 7)];
}
function facBand(P, role, opts) {
  const f = opts.fac || foeFac(role, opts);
  if (!f) return null;
  if (!['sect', 'clan'].includes(f.lad)) { const own = String(role || '').startsWith(f.n) ? String(role).slice(f.n.length) : role; return orgBand(f, own); }
  // 그냥 「○○의 제자」·「○○의 자제」는 이대제자 폭으로 본다. 이름 없는 제자가 초절정일 수는 없다
  const key = opts.gen || (SECT_RANK.find(r => r[1].test(role)) || [])[0] || (/제자|자제|무사|방계|형님|사형|사제|사매|사저|길에서 만난/.test(role) ? 'gen2' : null);
  return key ? sectBand(f, key) : null;
}
LIFE.sectBand = sectBand; LIFE.seatBand = (P, role, opts = {}) => facBand(P, role, opts) || roleBand(role); // 측정용(tools/audit_npc_realm.js)
// 생업 사건에서 처음 만나는 장사치·이웃·관리는 무공 없는 사람이다(2026-12-03). 전에는 상대 경지가 내 경지를 따라가서
// 내가 절정이면 목재상·행수·병부 상서도 절정 무인이 되었고, 초상도 표두·무인 그림이 붙었다. 싸움 선택지가 있거나 무인 이름표면 그대로 둔다
const CIVIL_ROLE = /상인|상단|행수|거상|객주|주인|숙수|목수|장인|대장장이|농부|어부|사냥꾼|약초|의원|약방|약재|무당|박수|신어미|서생|선비|수재|훈장|지현|현령|아전|상서|대감|태감|내시|집사|청지기|마름|지주|소작|이웃|아낙|할머니|할아버지|노인|노파|손님|단골|미식가|과부|홀아비|촌장|이장|목재상|포목|기녀|악사|광대|꼭두쇠|화공|점쟁이|풍수|도공|직공|사공|뗏목꾼|머슴|하인|어미|아비|아내|남편|누이|사촌|친구|유사|중매|선주|도제|점원|어른/;
const ARMED_ROLE = /무사|무인|검객|고수|낭인|표사|표두|국주|자객|살수|산적|녹림|수적|수로채|마적|도적|두목|채주|왈패|협객|제자|장로|문파|세가|무관|교두|군졸|병사|백호|천호|장군|금의위|포쾌|포두|복면|흉적|기병|적장|호위|무림/;
function civilTpl(t) { return (t.src === '생업' || t.src === '생업관문') && t.who && CIVIL_ROLE.test(t.who.r || '') && !ARMED_ROLE.test(t.who.r || '') && !(t.ch || []).some(c => c.c === '싸움'); }
// 쫓는 칼(추살대·추격자·집법·관군 장수·토벌대)과 남의 무리의 고수가 오를 수 있는 끝(2026-12-09 사용자: 추살대주도 현경으로 온다).
// 세력의 힘: 천하 대문파·연합(무림맹·사도련)·마교 6(화경), 위상 2 5(초절정), 군소 4(절정). 이름이 없으면 5.
// 쫓는 칼의 우두머리는 그 세력의 가장 센 자보다 한 단계 아래다. 내가 그 끝에 닿았으면 저들도 가장 센 자(호법·태상장로)를 보낸다.
// 그 밖의 상대도 내가 화경 이상일 때 화경·현경으로 따라오지 않는다: 자리 이름(장문인·맹주·마두·고수…)이나 세력의 힘이 말해 주는 끝까지만
const HUNT_ROLE = /추살|추격자|추격대|집법|관군 장수|토벌대|자객 대주/;
function foeFac(role, opts) {
  if (opts.fac) return opts.fac;
  const r = String(role || ''); if (/무림맹/.test(r)) return facDef('league'); if (/^마교|신교/.test(r)) return facDef('demon');
  return (G.FACTIONS || []).filter(x => x.n && r.startsWith(x.n)).sort((a, b) => b.n.length - a.n.length)[0] || null;
}
function facTop(f) { if (!f) return 5; if (f.lad === 'demon' && (f.prestige || 1) >= 3) return 7; /* 천마신교·광명성교는 대문파 몇을 합친 세력이다. 교주는 현경(2026-12-09) */ if (f.cat === '연합' || f.lad === 'league' || f.id === 'demon' || (f.prestige || 1) >= 3) return 6; return (f.prestige || 1) >= 2 ? 5 : 4; }
function foeCap(P, role, opts, realm) {
  if (opts.legendary || opts.contender || realm < 4) return null;
  const f = foeFac(role, opts), top = facTop(f);
  if (HUNT_ROLE.test(role || '')) return P.realm >= top ? top : top - 1;
  if (P.realm < 6 || realm < 6) return null;
  const own = f && String(role || '').startsWith(f.n + '의 ') ? String(role).slice(f.n.length + 2) : role; // 「천마신교의 호법」의 천마는 자리가 아니라 이름이다
  const nat = facBand(P, role, opts) || roleBand(own);
  return Math.max(5, nat ? nat[1] : 0, f ? top : 0);
}
LIFE.foeCap = foeCap;
// 경지가 높아질수록 맞수는 이름 없는 사람이 아니라 그 경지의 자리에 앉은 사람이다(2026-12-09 사용자: 처음 만날 때 현경이라면 맞수는 천마나 맹주, 사도제일인이어야 한다).
// 초절정: 대문파·세가 장로, 마교 당주·호법, 사파 연합 대주 / 화경: 장문인·가주, 마교 장로·좌사, 사파 연합 부련주 / 현경: 천하제일을 다투는 셋(천마신교 교주·무림맹주·사도련주).
// 그 세력이 지금 세상에 있고, 수장 자리면 세상의 실제 수장 이름을 쓴다. 맞지 않으면(그 시대에 그 세력이 없으면) 한 단 아래 자리로 내려간다
const RIVAL_SEATS = {
  7: [['demon', '교주'], ['league', '맹주'], ['union', '련주']],
  6: [['sect3', '장문인'], ['sect2', '장문인'], ['clan2', '가주'], ['demon', '장로'], ['demon', '좌사'], ['union', '부련주'], ['league', '부맹주']],
  5: [['sect2', '장로'], ['sect3', '장로'], ['clan2', '장로'], ['demon', '당주'], ['demon', '호법'], ['union', '대주'], ['league', '대주'], ['salmun', '살주']],
};
const RIVAL_ROLE = /맞수|라이벌|도전자|경쟁/;
function rivalSeat(P, want) {
  const live = id => !P.world || !P.world.F || !P.world.F[id] || P.world.F[id].alive; // 무너졌거나 아직 서지 않은 세력의 자리는 없다(사파 연합은 련주가 쓰러지면 흩어진다)
  for (let lv = Math.min(7, want); lv >= 5; lv--) {
    const pool = []; // 갈래(정파 문파·세가·마교·사파 연합…)를 먼저 고르고 그 안에서 세력을 고른다. 세가 수가 많다고 맞수가 세가 장로로 쏠리지 않게
    for (const [k, seat] of RIVAL_SEATS[lv]) {
      const sub = [];
      const fs = k === 'sect3' ? G.FACTIONS.filter(f => f.lad === 'sect' && (f.prestige || 1) >= 3) : k === 'sect2' ? G.FACTIONS.filter(f => f.lad === 'sect' && (f.prestige || 1) === 2) : k === 'clan2' ? G.FACTIONS.filter(f => f.lad === 'clan' && (f.prestige || 1) >= 2) : k === 'union' ? G.FACTIONS.filter(f => f.cat === '연합' && f.t === '사') /* 그 시대의 사파 연합(흑도맹·사파련·사도련) */ : [facDef(k)].filter(Boolean);
      for (const f of fs) if (live(f.id) && inEra(P, f) && !(P.member && P.member.fid === f.id)) sub.push({ f, seat, lv });
      if (sub.length) pool.push(sub);
    }
    if (pool.length) return pk(P, pk(P, pool));
  }
  return null;
}
function inEra(P, f) { const y = P.start ? P.start.y + P.age : 0; return !f.from || !y || y >= f.from[0]; }
LIFE.rivalSeat = rivalSeat;
const PEER_ROLE = /맞수|경쟁|연적|도전자|후보|동기|또래|라이벌|비무 상대|사형|사저|사제|사매|동문/; // 나를 보고 나서는 사람·같은 대의 동문은 내 언저리에서 뽑는다
// 새외 세력 사람은 그 땅의 이름을 쓴다(2026-12-13 QA: 대막 열사궁 검대가 「남승현」이었다). 열사궁은 서역 초원·오아시스의 말, 포달랍궁은 서장의 말
const FOREIGN_NAME = {
  열사궁: { m: ['바투르', '토그룰', '알프테긴', '쿠틀룩', '일테긴', '카라칸', '에센', '부카', '사트쿠', '오르두', '바이두', '쿠트바'], f: ['아이굴', '굴나르', '일디즈', '아이누르', '카랄라', '투만'] },
  포달랍궁: { m: ['텐진', '롭상', '니마', '체링', '장춥', '쿤가', '갈상', '다와', '왕추크', '노르부'], f: ['돌마', '라모', '데키', '양첸', '페마', '쿤상'] },
};
const CLAN_OUT = /외성|객경|식객|가솔|하인|하녀|시녀|총관|고용|사위|며느리|부인|아내|어머니|외삼촌|이모|외할|사절|손님|의원|상인|교두|무사|호위|노복|마부|점소이|원수|자객|살수|첩자|간자|포로|하오문/;
function clanSurOf(role, opts) {
  const r = role || '', f = opts.fac && opts.fac.lad === 'clan' ? opts.fac : opts.clanF || G.FACTIONS.find(x => x.lad === 'clan' && x.sur && r.includes(x.n));
  return f && f.sur && !CLAN_OUT.test(r) ? f.sur : null;
}
LIFE.clanSurOf = clanSurOf;
function makeNpc(P, role, d, opts = {}) {
  { const fk = Object.keys(FOREIGN_NAME).find(k => (role || '').includes(k) || (opts.fac && opts.fac.n === k)); if (fk && !opts.name) { const sx = opts.sex || (P.R() < 0.85 ? 'm' : 'f'); opts = Object.assign({}, opts, { sex: sx, name: pk(P, FOREIGN_NAME[fk][sx]) }); } }
  if(!opts.sex&&/하녀|시녀|기녀|누이|아가씨|규수|처녀/.test(role||''))opts={...opts,sex:'f'};
  // 초절정 이상인 내 맞수는 그 경지의 자리에 앉은 사람으로 만든다(rivalSeat). 경지는 그 자리 폭이 정하고, 현경은 천하제일을 다투는 셋만
  if (!opts.band && !opts.seated && RIVAL_ROLE.test(role || '') && P.realm >= 5) {
    const s = rivalSeat(P, P.realm + Math.max(0, d ? d[1] : 0) > 7 ? 7 : P.realm);
    if (s) {
      const head = /교주|맹주|련주|장문인|가주/.test(s.seat), wl = head && P.world && P.world.F && P.world.F[s.f.id] && P.world.F[s.f.id].leader;
      const n = makeNpc(P, `${s.f.n}의 ${s.seat}`, d, Object.assign({}, opts, { seated: true, fac: s.f, contender: s.lv >= 7, band: s.lv >= 7 ? [6, 7] : undefined, name: opts.name || (wl && wl.name) || undefined }));
      n.org = s.f.n; n.fid = s.f.id; n.seatLv = s.lv; if (wl && wl.age) n.age = wl.age; n.rivalOf = role;
      return n;
    }
  }
  const lo = d ? d[0] : 0, hi = d ? d[1] : 0;
  // 무공 없는 사람이 만나는 상대는 대개 범인·삼류다. 이류 이상은 드물다
  const base = P.realm;
  // 역할마다 경지의 끝이 있다: 졸개·왈패·마을 사람은 이류까지, 두목·관주·표두는 일류까지
  // 역할마다 경지 폭이 있다(9-21). 상대는 내 경지를 따라가되 그 폭을 벗어나지 않는다
  // 현경은 당대에 0~3명(각 세력의 최강자)이라 길에서 만나는 상대가 되지 않는다. 역할 폭이 없는 상대는 초절정까지다
  // 역할 폭이 없는 상대는 절정까지다. 초절정 이상은 이름(장로·장문인·고수·마두 등)이 말해 주는 사람만 나온다(2026-12-03)
  const nat = opts.band ? null : facBand(P, role, opts) || roleBand(role);
  const band = opts.band || nat || [0, 4];
  // 2026-12-09 사용자: 상대의 경지는 내 경지가 아니라 그 사람의 세력과 자리가 정한다. 명문의 제자는 평범한 무가의 자제보다 세고, 대문파 장로끼리는 비슷하되
  // 소림·무당 같은 천하 대종(위상 3)이 조금 위다. 동네 무관에서 일류면 관주다. 자리 폭이 있는 사람은 그 폭 안에서 뽑고(아래가 많고 위가 적다),
  // 맞수·도전자처럼 나를 보고 나서는 사람과 자리 폭이 없는 사람만 예전처럼 내 경지 언저리에서 뽑는다
  const fixed = !!nat && !opts.rel && !PEER_ROLE.test(role || '');
  let realm;
  if (fixed) { const pf = foeFac(role, opts), pr = (pf && pf.prestige) || 1, k = pr >= 3 ? 0.6 : pr >= 2 ? 0.9 : 1.3; realm = clamp(band[0] + Math.floor(Math.pow(P.R(), k) * (band[1] - band[0] + 1)), band[0], Math.min(band[1], opts.legendary ? 8 : 7)); }
  else realm = clamp(base + lo + Math.floor(P.R() * (hi - lo + 1)), band[0], Math.min(band[1], opts.legendary ? 8 : 7));
  // 2026-12-09 사용자(현경·생사경으로 세력을 쥐었다): 추살대주도 나를 따라 현경으로 온다. 쫓는 칼과 남의 무리의 고수는 내 경지가 아니라 그 세력의 실제 힘(위상)과 자리에서 끝이 난다
  { const cap = foeCap(P, role, opts, realm); if (cap != null && realm > cap) realm = Math.max(0, cap); }
  // 현경은 천하제일인과 그 자리를 다투는 절대고수뿐이다(2026-12-09 사용자: 몇 번 말하냐). 자리·세력으로 만든 사람은 화경에서 멈추고,
  // 이름이 그렇게 말하거나(천하제일·절대고수) 줄거리가 그렇게 정한 사람(legendary), 현경인 나를 맞수로 찾아온 사람만 현경일 수 있다
  if (realm >= 7 && !opts.legendary && !/천하제일|절대고수/.test(role || '') && !opts.contender) realm = 6;
  if (realm >= 7 && !opts.legendary && P.v2 && P.year < 1518) realm = 6; // ver 2: 1차 무림대전(1512~1517)이 끝날 때까지 현경은 문서의 삼신 셋뿐이다. 이름 없는 현경은 만들지 않는다
  // 당대 현경 자리는 셋까지다. 내가 아는 산 현경(나 포함)이 이미 셋이면 화경에 머문다
  if (realm === 7 && !opts.legendary && (P.realm >= 7 ? 1 : 0) + (P.bonds || []).filter(b => b.alive && b.realm >= 7).length >= 3) realm = 6;
  if (P.realm === 0 && realm >= 2 && !opts.keep && !opts.band && P.R() < 0.8) realm = Math.max(band[0], 1);
  // 우두머리·고수 역할이 아니면 위로 한 단계 치우친 상대는 절반만 남긴다
  if (!fixed && realm > P.realm && !opts.band && !/두목|채주|고수|관주|우두머리|후보|마두/.test(role) && P.R() < 0.5) realm = Math.max(band[0], realm - 1);
  // 역할 이름이 성별을 말하면 그대로 따른다(아가씨·사매는 여, 총각·사형은 남). 말하지 않을 때만 굴린다
  const sex = opts.sex || (/기루 (?:주인|행수)|상궁|처녀|여|노파|기녀|부인|어미|딸|아가씨|사매|사저|낭자|소저|규수|비구니|사태|과부|할미|누이|아낙|할머니|아내|며느리|무녀|어멈|마님/.test(role) ? 'f' : /총각|공자|사형|청년|사내|노인|노승|스님|도사|할아범|젊은이|할아버지|영감|홀아비|남편|박수/.test(role) ? 'm' : P.R() < 0.15 ? 'f' : 'm');
  // 세가의 자제·장로·동료는 그 집 성을 쓴다. 성이 다른 사람은 외성 무사·객경·식객·가솔처럼 이름이 그 처지를 말할 때만(2026-12-14 사용자: 사천당가의 동료 「하우」, 장로 「하휘」)
  if (!opts.name && !opts.surname) { const cs = clanSurOf(role, opts); if (cs) opts = Object.assign({}, opts, { surname: cs }); }
  if (d && d[0] <= -9 && d[1] <= -9 && !opts.band) realm = 0; // [-9,-9]는 무공 없는 사람이라는 뜻이다. 역할 폭(노인·아이)이 그 뜻을 덮어 「삼류 이웃집 노인」이 나왔다(2026-12-15 관 출신 정독)
  const n = { name: opts.name || npcName(P, sex, opts.surname), role, sex, realm, martial: opts.martial ?? realm > 0, stage: Math.floor(P.R() * 3), g: COMMON_GRADE[realm] - (P.R() < 0.3 ? 1 : 0) + (P.R() < 0.1 ? 1 : 0), sung: 6 + Math.floor(P.R() * 6), qiK: 0.8 + P.R() * 0.7, real: 100 + Math.floor(P.R() * 600), t: ROLE_T(role), bond: 0, rels: [], met: P.year, alive: true };
  // 주인공과 같은 이름은 다시 짓는다(아버지와 아들이 같은 이름으로 나오지 않게)
  for (let k = 0; k < 6 && !opts.name && P.name && n.name === P.name; k++) n.name = npcName(P, sex, opts.surname);
  // 17단계: 이미 아는 사람(죽은 사람 포함)과 같은 이름이면 다시 짓는다. 같은 이름이 다른 사람으로 나오면 죽은 사람이 살아난 것처럼 읽힌다
  for (let k = 0; k < 6 && !opts.name && P.bonds && P.bonds.some(b => b.name === n.name); k++) n.name = npcName(P, sex, opts.surname);
  // 낱말로 읽히는 이름(고아·소아)은 다시 짓는다(2026-12-04 QA: 중매쟁이가 고아와의 선 자리를)
  for (let k = 0; k < 6 && !opts.name && /^(고아|소아|과부|노비|하녀|사기|도사|무사|기사|소사|시주)$/.test(n.name); k++) n.name = npcName(P, sex, opts.surname);
  n.surname = opts.surname || surnameOf(n.name);
  n.g = clamp(n.g, 0, 5);
  // 이름값: 경지가 높을수록 이름이 알려지고 별호가 붙는다(10단계 9-9)
  n.fame = realm >= 2 ? Math.round(Math.pow(10, 2 + realm * 0.8) * (0.3 + P.R())) : 0;
  // 별호의 격은 경지·이름값·배분을 따른다(2026-12-09 사용자: 소림 삼대제자에게 「추혼신권」). 일류는 소박한 별호만, 신(神)·추혼·철혈 같은 큰 글자는 절정 위.
  // 사문의 젊은 제자(사형제·삼대·이대제자)는 절정에 오르기 전에는 별호를 받지 않는다. 사문 안에서는 이름으로 부른다
  const juniorSect = /사형|사저|사제|사매|동문|제자|삼대|이대|후기지수/.test(role) && !/장로|장문|당주|원로|태상/.test(role);
  if (realm >= 3 && !(juniorSect && realm < 4) && P.R() < (realm >= 4 ? 0.4 + realm * 0.08 : 0.3) && G.EPITHET) { const E = G.EPITHET, ks = Object.keys(E.kind), big = realm >= 4;
    const fronts = big ? ['철혈', '청풍', '무영', '추혼', '광', '귀', '일섬', '쌍', '흑', '백', '혈', '비'] : ['쾌', '철', '일섬', '흑', '백', '비', '청'];
    for (let k = 0; k < 6 && (!n.epithet || n.epithet === P.epithet || (P.bonds || []).some(b => b.epithet === n.epithet && b.alive !== false)); k++) { const kw = E.kind[pk(P, ks)].filter(w => big || !/^(신|천|만천|무영)/.test(w)); n.epithet = pk(P, fronts) + pk(P, kw.length ? kw : ['객']); } } /* 별호는 한 사람 것이다 */
  // 보이는 경지(10단계 5장): 15% 낮춰 보임(숨은 고수), 10% 높여 보임(허세)
  const r = P.R(); n.shown = r < 0.15 ? Math.max(0, realm - 1 - (P.R() < 0.3 ? 1 : 0)) : r < 0.25 ? Math.min(7, realm + 1) : realm;
  if (realm >= 7) n.shown = 0;
  if (opts.shownLow) n.shown = Math.max(0, realm - 2);
  if (!opts.name && P.member && (!opts.fac || opts.fac.id === P.member.fid)) sectKinName(P, n, role); // 같은 사문 사람은 그 문파 사람으로, 도호·법명으로(이름이 글에 찍히기 전에)
  if (LIFE.onNpc && !opts.name) LIFE.onNpc(P, n); // 이름이 글에 찍히기 전에 세계의 고정 인물로 앉힌다(v2 castPeer)
  if (LIFE.npcTap) LIFE.npcTap(P, n); // 측정용(tools/audit_force.js)
  return n;
}
function kidPow(g, age, real) { return Math.pow(Math.max(10, g) / 50, 2.2) * Math.min(1, (age + 2) / 12) * (1 + Math.min(0.3, (real || 0) / 300)); }
function npcWuwei(n, state = 1) {
  if (n.realm === 0) return 6 + n.qiK * 4;
  const mu = TECH[n.g] * Math.pow(n.sung / 12, 1.4) * (n.sung >= 12 ? 1.15 : 1);
  return BASEV[n.realm] * STAGE_K[n.stage] * mu * clamp(n.qiK, 0.6, 2.5) * Math.pow(0.8 + 0.0005 * n.real, KQ[n.realm]) * state * (LIFE.EG ? LIFE.EG.mulN(n) : 1) * npcSeason(n) * (LIFE.W && LIFE.W.npcMul ? LIFE.W.npcMul(n) : 1); // NPC 병기술(engine/arms.js)
}
// 절정 위의 NPC가 쌓은 묘리(2026-12-15 감사: 같은 경지 싸움에서 절정 100%·초절정 97%를 이겼다. 나는 묘리·경지 밖의 힘으로 두 배 반을 더 받는데
// NPC에게는 그 몫이 없었다). 경지가 높고 나이가 들수록 그 경지에서 오래 버틴 사람이다. 고유한 강함(edge)은 그 위에 따로 곱한다
const NPC_SEASON = [1, 1, 1, 1, 2.5, 8, 9, 10, 10];
function npcSeason(n) {
  if (!n || (n.realm || 0) < 4) return 1;
  const age = n.age || 40, af = 0.75 + 0.5 * clamp((age - 25) / 35, 0, 1);
  return 1 + (NPC_SEASON[Math.min(8, n.realm)] - 1) * af;
}
// 가늠: 내가 상대를 어떻게 보나
function perceive(P, n) {
  LIFE.CONT?.role(P,n);
  const diff = P.realm - n.realm, read = baseOf(P, '수읽기');
  const orgName = n.org && !String(n.role || '').includes(n.org) ? n.org + '의 ' : '';
  // 이름난 상대는 별호로 알아본다(명성 50만 이상이거나 알아본 경우, 또는 내가 경지까지 읽을 때)
  // 23단계: 아는 사이(스승·벗·맞수 등 관계가 있음)면 별호를 부른다
  const famous = n.epithet && (n.intel || n.fame >= 500000 || diff >= 1 || n.legend || (n.rels || []).length > 0);
  const who = famous ? `「${n.epithet}」 ${n.name}, ${orgName}${n.role}` : `${orgName}${n.role}`;
  // 무인이 아닌 사람(장정·아이·장사치)에게 경지 꼬리표를 달지 않는다. 아이인 나는 기척을 읽지 못하고 덩치와 나이로 본다(v3 감사 2026-12-15: 골목대장 아이가 「삼류로 보이지만 기척이 묘한」)
  const martialRole = n.martial || n.org || /무사|무인|고수|검객|도객|제자|사[형제저매숙백]|장로|교두|표사|표두|자객|살수|산적|수적|마적|두목|채주|녹림|흑도|왈패|교도|마인|무관|포쾌|금의위|위사|관병|낭인|협객|당주|호법|문도/.test(n.role || '');
  if (!martialRole && (n.realm || 0) <= 2 && (n.realm || 0) <= P.realm + 1) return { txt: who, level: 'exact', know: n.realm || 0 };
  if (P.age < 14 && (n.age == null || n.age < 18)) return { txt: diff < 0 ? `나보다 덩치가 큰 ${who}` : who, level: 'unknown', know: null };
  if (n.realm >= 7 && P.realm < n.realm) return { txt: `평범해 보이는 ${who}`, level: 'unknown', know: null };
  /* 「하문원을 해친 자」처럼 사람 이름을 품은 이름 앞에 경지 말을 바로 붙이면 그 사람에게 붙은 말로 읽힌다(2026-12-16 정독: 「무공을 모르는 하문원을 해친 자」). 쉼표로 끊는다 */
  const pre = a => /[을를] 해친 자|[을를] [^ ]+ 자$/.test(who) ? `${a}, ${who}` : `${a} ${who}`;
  if (n.realm === 0 && diff >= 1) return { txt: pre(martialRole ? '아직 내공이 얕은' : '무공을 모르는'), level: 'exact', know: 0 }; /* 칼을 들고 초식을 쓰는 무인을 「무공을 모르는」이라 하지 않는다 */
  if (diff >= 2) return { txt: pre(`${REALMS[n.realm]}${n.realm >= 4 ? ' ' + STAGES[n.stage] : ''}의`), level: 'exact', know: n.realm };
  if (diff === 1 || (diff === 0 && read >= 120)) return { txt: pre(`${REALMS[n.realm]}`), level: 'realm', know: n.realm };
  if (diff === 0) return { txt: pre(`${REALMS[n.shown] === '범인' ? (martialRole ? '아직 내공이 얕아 보이는' : '무공을 모르는 듯한') : J(REALMS[n.shown], '으로') + ' 보이는'}`), level: 'shown', know: n.shown };
  if (diff === -1) return { txt: `${REALMS[n.shown] === '범인' ? '평범해 보이지만' : J(REALMS[n.shown], '으로') + ' 보이지만'} ${pre('기척이 묘한')}`, level: 'odd', know: n.shown };
  return { txt: pre('가늠할 수 없는'), level: 'unknown', know: null };
}
// 내가 가늠한 승산(0~1). 읽히지 않는 상대면 null. 엔진 사건의 귀띔(T15)도 이 값을 쓴다
function guessP(P, n, per) {
  if (per.know == null) return null;
  const guess = Object.assign({}, n, { realm: per.know, stage: 1, g: COMMON_GRADE[per.know], sung: 9, qiK: 1, edge: n.edgeSeen ? n.edge : null });
  const p0 = winP(P, wuwei(P), npcWuwei(guess), 1); return Number.isFinite(p0) ? p0 : 0.5; // 무공 정보가 덜 찬 인연(귀띔용)도 멈추지 않게(2026-12-04 시뮬 TypeError)
}
function guessOdds(P, n, per) {
  if (per.know == null) return LIFE.READ ? LIFE.READ.fight(P, 0.5, per) : '가늠할 수 없다';
  const p = guessP(P, n, per);
  if (LIFE.READ) return LIFE.READ.fight(P, p, per); // 누가 보느냐에 따라 느낌으로(engine/reader.js)
  const odds = p > 0.75 ? '이길 만하다' : p > 0.45 ? '팽팽하다' : p > 0.2 ? '어렵다' : '승산이 거의 없다';
  return per.level === 'odd' && (odds === '이길 만하다' || odds === '팽팽하다') ? '방심할 수 없다' : odds;
}
// 뒤집기의 몫: 실전 감각·결단·투지. 경지가 위인 상대에게는 한 경지마다 3분의 1로 준다(2026-12-09: 경지 차이와 무관하게 열에 하나 넘게 뒤집혀 삼류가 초절정을 이겼다)
function reverseP(P, n, res, rsv = 0) {
  const up = Math.max(0, (n.realm || 0) - P.realm);
  return Math.min(0.4, (LIFE.T ? LIFE.T.reversal(P) : 0) + 0.03 + P.real / 1000 * 0.08 + (res === '사생결단' ? 0.06 : res === '동귀어진' ? 0.14 : 0) + rsv / 400 + (up ? 0.02 : 0)) * Math.pow(0.33, up);
}
// 측정용: 자동 싸움의 바탕 승산과 뒤집기를 합친 이길 몫(부작용 없음). tools/check_fight_realm.js
LIFE.duelOdds = function (P, n) {
  const a = wuwei(P) * (1 + clamp((P.real - (n.real ?? 300)) / 1000, -0.25, 0.25));
  let p = winP(P, a, npcWuwei(n), 1, 1, Math.max(P.realm, n.realm));
  p = clamp(p * (1 + clamp(statMod(P, '반응') / 200, -0.1, 0.1)), 0, 1);
  return p + (1 - p) * reverseP(P, n, '평상', 0);
};
// 한 수의 판정에 싣는 경지 차이: 내가 위면 더하고 아래면 뺀다(한 경지에 k, 세 경지까지)
LIFE.gapMod = (P, n, k = 12) => clamp((P.realm - ((n && n.realm) || 0)) * k, -3 * k, 3 * k);
function winP(P, a, b, mul = 1, tilt = 1, hiRealm) {
  const S = SLOPE[hiRealm != null ? hiRealm : P.realm];
  return 1 / (1 + Math.pow(b / Math.max(0.01, a * mul), S * tilt));
}
// 싸움 속의 깨달음: 힘겨운 싸움(간신히 이김·뒤집기·윗 경지 상대·졌지만 살아남음)일수록 잘 온다. 무공이 없어도 온다
function combatInsight(P, n, stage, reversal, opts) {
  if (P.enl >= 5) return;
  // 2026-12-02: 싸울 때마다 깨달음이 오면 깨달음 같지 않다. 확률을 4분의 1 남짓으로 줄이고, 대신 깨달음이 오면 주무공이 눈에 띄게 는다
  const base = reversal ? 0.08 : stage === '신승' ? 0.025 : n.realm > P.realm ? 0.02 : stage === '패' ? 0.012 : stage === '대패' ? 0.01 : 0.003;
  const p = base * (opts.spar ? 0.5 : 1) * (0.5 + P.apt.오성 / 90) * Math.pow(0.62, P.enl) * mulOf(P, 'enlight') * (LIFE.T ? LIFE.T.insight(P) : 1);
  if (P.R() >= p) return;
  P.enl++; P.trigger = 2; enlApt(P); enlArt(P);
  say(P, `${pk(P, ['칼날이 스치는 찰나, 상대의 움직임이 느리게 보였다.', '피를 흘리며 버티던 중에 머릿속이 문득 맑아졌다.', '맞부딪친 기운 사이로 길 하나가 보였다.'])} 싸움 속에서 깨달음이 왔다 — <b>${ENL[P.enl]}</b>.`, 'big');
  P.events.push(`${P.age}세에 싸움 속에서 ${ENL[P.enl]}에 이르렀다`);
  (P.fxNotes || (P.fxNotes = [])).push({ k: '깨달음', v: ENL[P.enl], why: `${n.name}과의 ${reversal ? '뒤집힌 ' : ''}싸움에서`, good: true });
}
// 한꺼번에 크게 나아감(돈오·큰 기연): 경지 숙련(prog, 100이면 초입에서 극까지), 깨달음(enl), 내공(qiAdd는 그대로 더하고, qiTo는 다음 경지 내공 조건의 몇 배까지 채운다)
function surge(P, o = {}) {
  const out = {};
  if (o.prog && P.realm > 0 && P.stage < 2) {
    const rp = realmPractice(P), st0 = P.stage; rp.progress = Math.min(100, rp.progress + o.prog * Math.min(1, 2.5 / REALM_EFFORT[P.realm]));
    while (P.stage < 2 && rp.progress >= (P.stage + 1) * 50) P.stage++;
    if (P.stage > st0) { out.stage = P.stage; if (P.realm >= 4) say(P, P.stage === 2 ? `${REALMS[P.realm]}의 이치가 한꺼번에 몸에 들어왔다. 익숙한 길 끝에 다음 벽이 또렷하다 — <b>극</b>.` : `${REALMS[P.realm]}에서 얻은 이치가 단숨에 몸에 익었다 — <b>완숙</b>.`, 'realm'); }
  }
  if (o.enl && P.enl < 5) { const need = NEXT[Math.min(8, P.realm + 1)] ? NEXT[Math.min(8, P.realm + 1)][1] : 5; const k = o.force ? o.enl : Math.max(0, Math.min(o.enl, Math.max(1, need - P.enl))); for (let j = 0; j < k && P.enl < 5; j++) { P.enl++; enlApt(P); enlArt(P); } if (k) { out.enl = P.enl; say(P, `${ENL_LINE[P.enl] || ''} 깨달음이 왔다 — <b>${ENL[P.enl]}</b>.`.trim(), 'big'); P.events.push(`${P.age}세에 ${ENL[P.enl]}에 이르렀다`); } }
  let add = o.qiAdd || 0;
  if (o.qiTo && NEXT[P.realm + 1]) { const want = NEXT[P.realm + 1][0] * (LIFE.T ? LIFE.T.qiReq(P) : 1) * o.qiTo / Math.max(0.5, P.pur / 100); add = Math.max(add, want - P.qi); }
  if (add > 0 && !P.flags.crippled) { const room = Math.max(CAPA[P.realm] * 2, CAPA[Math.min(8, P.realm + 1)]); P.capa = Math.min(room, Math.max(P.capa, P.qi + add)); const b = P.qi; P.qi = Math.min(P.capa, P.qi + add); out.qi = P.qi - b; }
  P.trigger = 2;
  return out;
}
const RESOLVE = { 신중: [0.95, 1.15], 평상: [1, 1], 사생결단: [1.1, 0.8], 동귀어진: [1.25, 0.6], 회광반조: [1.5, 0.8] }; // 회광반조: 위중한 몸, 생에 한 번(engine/artfx.js)
// 싸움(1단계 6장): 결과 단계와 부상·죽음
function* fight(P, n, opts = {}) {
  let res = '평상'; P.fightY = P.year; // 마지막으로 칼을 쓴 해(녹슨 칼 같은 일이 맞게)
  capRealm(P, n);
  const per = perceive(P, n);
  if (!opts.noGap && kidVsAdult(P, n, opts)) return kidTurnedAway(P, n, per);
  if (!opts.noGap) { const g = yield* realmGap(P, n, '싸움', opts, per); if (g) return g; }
  if (LIFE.TI) LIFE.TI.sideSpar(P, n, opts); // 정파는 마두·공적과 비무하지 않는다
  if (LIFE.onFight) LIFE.onFight(P, n, opts);
  // 비무에서 사생결단(2026-12-01): 상대를 죽이려 들면 이겨도 강호가 용서하지 않는다(engine/depth.js D.sparResolve·afterFight)
  if (opts.spar && LIFE.D && (yield* LIFE.D.sparResolve(P, n))) { res = '사생결단'; opts.sparKill = true; }
  // 25단계: 손으로 하는 싸움은 장면으로 나눈다(engine/scene.js). 장면이 마지막에 이 함수를 noScene으로 다시 부른다
  if (sceneFight(P, n, opts)) return yield* LIFE.SC.duel(P, n, opts, per);
  // 앞선 싸움에 쓴 내력(engine/qi.js QC.qiStart). 장면을 거친 싸움은 장면이 이미 알렸고 그 판의 남은 내력(opts.boutQi)을 넘겨준다
  const kidF = P.age < 15 && P.realm === 0, qiS = kidF || !LIFE.QC ? 1 : opts.boutQi != null ? opts.boutQi : LIFE.QC.qiStart(P);
  if (!opts.noScene && !opts.quiet && LIFE.QC && LIFE.QC.qiNote(qiS)) say(P, LIFE.QC.qiNote(qiS), 'muted');
  if (opts.res) res = opts.res;
  if (opts.lethal && !P.auto && !opts.res && opts.expect !== 'easy') { // 장면이 이미 '쉬운 상대'로 본 싸움에 각오를 다시 묻지 않는다(2026-12-09 QA)
    const odds = guessOdds(P, n, per);
    const pw = winP(P, wuwei(P), npcWuwei(Object.assign({}, n, { realm: per.know ?? n.realm, edge: n.edgeSeen ? n.edge : null })), 1), grave = (n.rels || []).some(r => ['원수', '맞수'].includes(r));
    // odds는 읽는 사람의 느낌글(engine/reader.js)이라 '이길 만하다'와 같을 일이 없다. 가늠한 승산(pw)으로 가른다(2026-12-09 QA: '내 상대가 아니다' 앞에서 동귀어진을 물었다)
    if (pw <= 0.45 || (grave && pw < 0.75)) { /* 각오를 묻는 것은 밀리거나 원수·맞수와 붙을 때만(2026-12-04 QA: 목숨 건 싸움마다 물었다) */
      const desperate = pw <= 0.3 || (grave && pw <= 0.45); // 함께 죽을 각오는 이길 길이 안 보일 때만 떠오른다
      const OPT = [['신중하게 싸운다', '지면 달아날 틈을 본다', '신중'], ['평소대로 싸운다', '', '평상'], ['사생결단', '의지가 받쳐야 한다', '사생결단'], ...(desperate ? [['동귀어진', '함께 죽을 각오. 의지가 크게 받쳐야 한다', '동귀어진']] : []), ...(P.hurt >= 3 && LIFE.AF && LIFE.AF.canHoegwang(P, opts) ? [['회광반조', '남은 생을 태운다. 이겨도 수명과 내공을 잃고, 지면 죽는다', '회광반조']] : [])];
      P.curPick = null; P._rpGd = null;
      const ch = yield { ask: '결단', gdFoe: n, text: `${per.txt}. ${odds}${/[.?!]$/.test(odds) ? '' : '.'}`, options: OPT.map(o => o.slice(0, 2)) };
      // 덧붙은 수(대응 층)를 고르면 바탕 길의 끝(동귀어진·회광반조)으로 각오가 바뀌던 것을 막는다(2026-12-22 4차 재검수): 사건 전용 수(data/rp_ev_p01.js)가 정한 각오·덤을 쓰고, 그 밖의 덧붙은 수는 평소대로
      { const rp = P._rpGd, pk0 = P.curPick; P._rpGd = null;
        res = rp ? rp.res : pk0 && !OPT.some(o => o[0] === pk0) ? '평상' : (OPT[ch] || OPT[1])[2];
        if (rp && rp.mul) opts.pMul = (opts.pMul || 1) * rp.mul; }
      if (res === '사생결단' && !check(P, '의지', 50).ok) { say(P, '마음이 따라 주지 않았다.'); res = '평상'; }
      if (res === '동귀어진' && !check(P, '의지', 70).ok) { say(P, '끝내 목숨을 내던지지 못했다.'); res = '평상'; }
    }
  }
  const [m, tilt] = RESOLVE[res];
  // 특성(9-26): inner는 무위 배율, outer는 상황 배율(평균으로 절반만), resolve는 생사결에서 기세, check의 싸움·비무
  // outer{when}: 조건이 맞는 싸움에서만 곱한다(2026-12-15 특성 감사: 조건을 버리고 모든 싸움에 곱해 「궁지의 쥐」가 늘 강했다)
  const OUTER_WHEN = { '첫 합 결판': o => !!o.lethal, '도주할 수 없을 때': o => !!o.forced, '긴 싸움': o => (o.men || 0) >= 3 || !!o.war, '동료가 다치면': o => !!(o.ally || o.squad), '남을 지키는 싸움에서': o => !!o.guard || /지키|호위|막아/.test((o.sit || []).join(' ')) };
  const outer = fxAll(P, 'outer').flat().reduce((x, o) => x * (o && o.when && !(OUTER_WHEN[o.when] && OUTER_WHEN[o.when](opts)) ? 1 : (o && o.mul) || 1), 1);
  const rsv = (opts.lethal ? fxAll(P, 'resolve').reduce((x, v) => x + (typeof v === 'number' ? v : 0), 0) : 0) * (P.hurt >= 2 && LIFE.TF ? LIFE.TF.mul(P, '중상·위중이거나 승률 30% 미만일 때 결단배율') : 1); // 위기에 강함
  const mk0 = (mainArt(P) || { def: {} }).def.k, kindCk = c => Object.entries(c).reduce((x, [k, v]) => x + (typeof v === 'number' && k !== '싸움' && k !== '비무' && mk0 && k.split('·').includes(mk0) ? v : 0), 0); // 손이 큼(권·장)처럼 무공 종류로 적은 것
  const ck = fxAll(P, 'check').reduce((x, c) => x + (c.싸움 || 0) + (opts.spar ? c.비무 || 0 : 0) + kindCk(c), 0) + (LIFE.D ? LIFE.D.fightSit(P, opts) : 0);
  // 실전 경험의 차이는 무위 차이를 일부 메운다(최대 ±25%)
  const exp = 1 + clamp((P.real - (n.real ?? 300)) / 1000, -0.25, 0.25);
  // 이름이 앞서 간다: 퍼진 이름은 싸움 앞에서 상대를 흔들거나(협명·악명) 독기를 품게 한다(상대 편이 나를 미워하면)
  { const sa = LIFE.seenAs(P, n); /* 이름 체계 하나(T53): 퍼진 범위·협명/악명·그쪽이 보는 값·그쪽이 부르는 별호 */ if (sa.st >= 2 && !opts.quiet && !n.recog && P.R() < 0.35) { n.recog = 1; const hate = !!n.fid && sa.hate, epN = sa.name; say(P, hate ? `${J(n.name, '이가')} 나를 알아보았다. "${epN ? '「' + epN + '」' : '네놈'}… 우리 쪽 사람을 여럿 상하게 했다지." 눈빛에 독기가 서렸다.` : sa.face === '악명' ? `${J(n.name, '이가')} 내 얼굴을 알아보고 한 걸음 물러섰다. 내 악명이 먼저 와 있었다.` : `${J(n.name, '이가')} 나를 알아보았다. "${epN ? J('「' + epN + '」', '이라').slice(0, -1) : '소문의 그 사람이'}로군." 칼끝이 조금 흔들렸다.`, 'muted'); n.recogMul = hate ? 0.95 : 1.06; } }
  const sk = n.id || n.name, studied = P.studied && P.studied[sk] ? P.studied[sk] : 1;
  if (studied > 1) { delete P.studied[sk]; if (!opts.quiet) say(P, `전에 눈에 담아 둔 ${n.name}의 버릇이 떠올랐다. 어깨가 먼저 움직이는 쪽으로 칼이 온다.`, 'muted'); }
  // 23단계: 아이끼리의 주먹다짐은 무위가 아니라 타고난 뼈(근골)와 나이, 싸워 본 경험으로 갈린다. 전에는 아이 쪽 무위가 바닥값이라 이길 수 없었다
  const kid = P.age < 15 && P.realm === 0 && /아이|골목대장|꼬마|동무/.test(n.role || '');
  if (kid && n.kidW == null) n.kidW = kidPow(30 + P.R() * 45, P.age, n.real || 0);
  // 상대에게 맞는 무공을 고른다: 대성한 주무공보다 상성이 맞는 무공이 낫다면 그것으로 맞선다
  let sMul = 1;
  if (!kid && P.arts.length && !n.beast) { // 짐승(영물)에게는 무공의 결도, 객잔의 소문도 없다
    const ns = npcStyle(P, n), main = byRole(P, '공격'), atk = P.arts.filter(x => !x.lock && x.def.k !== '진법' && (x.def.roles || [x.def.role]).includes('공격')); /* 진법은 여럿이 서는 것이다. 일대일 대련에 「나한권 대신 금강한대진으로 맞섰다」(2026-12-15 정독) */
    // 상대의 무공을 알아야 바꿔 잡는다: 소문·눈썰미(engine/heart.js), 아는 사이, 아니면 몇 합 나눈 뒤에야(이해)
    const known = !LIFE.H || LIFE.H.prefight(P, n, opts), late = !known && check(P, '이해', 65, 0, '간파').ok;
    const best = atk.map(x => [x, artPow(x) * styleMul(styleOf(x.def), ns)]).sort((x, y) => y[1] - x[1])[0];
    if ((known || late) && best && main && best[0] !== main && best[1] > artPow(main) * 1.02) {
      P.useArt = best[0]; if (late) P.lateSwitch = true;
      if (!opts.quiet && late) say(P, `몇 합을 나누고서야 상대 무공의 결이 보였다. 「${main.def.n}」${J(main.def.n, '을를').slice(String(main.def.n).length)} 거두고 「${best[0].def.n}」${J(best[0].def.n, '으로').slice(best[0].def.n.length)} 바꿔 잡았다.`, 'muted');
      else if (!opts.quiet) { /* 2026-12-09(143세 생): 같은 바꿔 잡기 줄이 한 생에 80번, 「부드러운 칼이 부드러운 칼에는」. 같은 짝은 여섯 해에 한 번만 적는다 */
        const sw = P.flags.swSay || (P.flags.swSay = {}), sk2 = best[0].def.n + '/' + ns, mine = STYLE_N[styleOf(best[0].def)];
        if (!(sw[sk2] > P.year - 6)) { sw[sk2] = P.year; say(P, `상대는 ${STYLE_N[ns]} 무공을 쓴다. 「${main.def.n}」 대신 「${best[0].def.n}」${J(best[0].def.n, '으로').slice(best[0].def.n.length)} 맞섰다.${mine && mine !== STYLE_N[ns] ? ` ${mine} 칼이 이런 칼에는 더 맞을 것 같았다.` : ''}`, 'muted'); } }
    }
    const used = P.useArt || main; if (used) { sMul = styleMul(styleOf(used.def), ns); if (P.lateSwitch) { sMul = 1 + (sMul - 1) * 0.5; P.lateSwitch = false; } const mk = ns + (sMul > 1 ? '+' : '-'), ms = P.flags.matchSay || (P.flags.matchSay = {}); if (!opts.quiet && !P.useArt && sMul !== 1 && P.R() < 0.5 && !(ms[mk] > P.year - 3)) { const again = ms[mk] != null; ms[mk] = P.year; say(P, sMul > 1 ? (again ? pk(P, [`또 ${STYLE_N[ns]} 칼을 쓰는 상대였다. 이런 칼은 내 무공이 잘 받아 낸다.`, `${STYLE_N[ns]} 칼이 다시 내 결 앞에서 힘을 잃었다.`]) : `상대의 ${STYLE_N[ns]} 칼이 내 무공의 결 앞에서 자꾸 길을 잃었다.`) : (again ? pk(P, [`이번에도 ${STYLE_N[ns]} 칼이었다. 내 무공은 이런 칼에 약하다.`, `${STYLE_N[ns]} 칼 앞에서 또 손이 엇나갔다.`]) : `상대의 ${STYLE_N[ns]} 칼이 내 무공과 상극이었다. 힘을 실을 때마다 엇나갔다.`), 'muted'); } }
  }
  // 마기는 싸움에서 힘이 된다: 마기 30이면 1할, 60이면 2할, 목숨을 건 싸움이면 더 사납다. 마공으로 맞서면 조금 더(2026-12-03 사용자 지적)
  const maQ = kid ? 0 : qn(P).ma, maMulF = 1 + Math.min(0.25, maQ / 300) * (opts.lethal ? 1.3 : 1) + ((P.useArt || byRole(P, '공격')) && isDemonArt((P.useArt || byRole(P, '공격')).def) ? 0.05 : 0);
  if (maQ >= 30 && !opts.quiet && P.R() < 0.2) say(P, pk(P, ['눈자위가 붉게 물들며 마기가 칼끝에 실렸다.', '피 냄새를 맡자 기운이 사납게 치솟았다.', '마기가 손을 먼저 움직였다. 상대가 움찔 물러섰다.']), 'muted');
  const afx = LIFE.AF && !kid ? LIFE.AF.pre(P, n, opts, res) : null; // 무공의 특수효과·고유 효과·내공 소모·기 발현(engine/artfx.js)
  const a = (kid ? kidPow(P.apt.근골, P.age, P.real) : wuwei(P) * maMulF * sMul * (n.recogMul || 1) * (LIFE.KS ? LIFE.KS.fightMul(P) : 1)) * mulOf(P, 'inner') * (LIFE.D ? LIFE.D.fightMul(P, opts) : 1) * (!kid && LIFE.MAD ? LIFE.MAD.fightMul(P, opts) : 1) * outer * (1 + rsv / 200) * (1 + ck / 100) * (kid ? 1 : exp) * studied, b = kid ? n.kidW : npcWuwei(n) * (afx ? afx.b : 1), hi = Math.max(P.realm, n.realm);
  P.useArt = null;
  let p = winP(P, a * (afx ? afx.a : 1), b, m, tilt * (afx ? afx.tilt : 1), hi);
  if (opts.pMul) p = clamp(p * opts.pMul, 0, 1);
  // 전투 중 돈오(2026-12-03 사용자: 전투 중에 깨달음을 얻어 내공이 극적으로 오르는 맛): 목숨을 건 팽팽한 싸움, 특히 밀리는 중에 사생결단으로 나설 때 드물게 벽이 깨진다(engine/scene.js SC.dono)
  if (!kid && LIFE.SC && LIFE.SC.dono && P.alive) { const d = yield* LIFE.SC.dono(P, n, opts, res, p); if (d) { p = clamp(p + (1 - p) * 0.6, 0, 0.97); opts._dono = 1; } }
  // 세부 몸: 반응은 첫 수를, 지속은 목숨을 건 긴 싸움을 가른다
  if (!kid) { const re = clamp(statMod(P, '반응') / 200, -0.1, 0.1), ji = opts.lethal ? clamp(statMod(P, '지속') / 300, -0.07, 0.07) : 0; p = clamp(p * (1 + re + ji + (LIFE.BS && LIFE.BS.fightEdge ? LIFE.BS.fightEdge(P) : 0)), 0, 1); P.bodyEdge = Math.abs(re) >= 0.06 ? (re > 0 ? '반응' : '굼뜸') : Math.abs(ji) >= 0.05 ? (ji > 0 ? '지속' : '지침') : null; }
  // 몰래 받은 절학: 목숨이 걸린 자리에서는 숨길 까닭이 없다(2026-12-09 사용자)
  const secA = !kid && P.arts.find(a => a.secret && !a.exposed);
  if (secA && opts.lethal) { p = clamp(p + 0.06, 0, 0.97); if (!opts.quiet) say(P, `숨겨 온 「${secA.def.n}」의 구결을 끌어올렸다. 여기서 아끼다가는 죽는다.`, 'big'); }
  // 손으로 겨루는 판(v2/combat, 2026-12-11): 화면이 판을 받아 주면 한 수씩 주고받아 결과 단계를 정한다. 판정기는 위에서 구한 승산 p를 바탕으로 맞춰져 있다.
  // 자동 진행·조용한 싸움·아이 주먹다짐·짐승은 예전처럼 굴림으로 정한다. 화면이 없으면(시뮬레이션) 아무것도 돌려주지 않아 굴림으로 간다
  let played = null, boutSpec = null;
  if (LIFE.BOUT && LIFE.BOUT_ON && !P.auto && !opts.quiet && !kid && !n.beast && P.alive && !opts.noBout && (opts.spar || (p > 0.06 && p < 0.94))) { // 한쪽으로 크게 기운 싸움은 굴림으로 넘긴다
    const boutContext = { power: clamp((a / Math.max(.01, wuwei(P) * sMul)) * m * (opts.pMul || 1) * (afx ? afx.a : 1), .4, 2.5), foePower: afx ? afx.b : 1, guard: res === '신중' ? .05 : res === '동귀어진' ? -.08 : res === '사생결단' ? -.03 : 0, cost: res === '동귀어진' ? 1.5 : res === '사생결단' ? 1.25 : 1, variance: clamp(.2 / (tilt * (afx ? afx.tilt : 1)),.1,.4) };
    boutSpec = LIFE.BOUT.specFromGame(LIFE,P,n,Object.assign({},opts,{boutContext,qiStart:qiS}),p);
    { // 지면 죽는가를 판에 들어가기 전에 굴려 둔다. 판의 끝 글(「죽었다」)과 이 생의 결말이 같게(2026-12-15 사용자)
      const mercPre = opts.lethal && !opts.spar && (n.t === '사' || n.t === '마' || RE_BANDIT.test(n.role || '') || /살수|자객|마두|흉적|복면|추살|습격|사냥개|인신매매/.test(n.role || ''));
      const lkPre = opts.subdued || (P.age < 15 && !opts.lethal) ? 0 : opts.lethal ? 0.4 : 0.06, dm = afx ? afx.deathMul : 1;
      const rmPre = (res === '신중' ? 0.5 : res === '사생결단' ? 1.4 : res === '동귀어진' ? 2.5 : 1) * dm;
      if (lkPre > 0 || mercPre) boutSpec.fate = { u: P.R(), 패: (mercPre ? 0.45 : lkPre * 0.2) * rmPre, 대패: Math.min(0.9, (mercPre ? 0.62 : lkPre * 0.6) * (res === '신중' ? 0.6 : res === '평상' ? 1 : 1.3) * dm) };
    }
    played = yield { combat: boutSpec };
    if (!played || !played.stage) played = null;
    else { if(played.subdued){opts.wasLethal=!!opts.lethal;opts.lethal=false;opts.subdued=true;} P.lastBout = { hp: played.hp, hurt: played.hurt, turns: played.turns, fled: played.fled, wound: played.wound && played.wound.lv ? played.wound : null, used: true, y: P.year, mo: P.month }; } // 싸우며 얻은 깨달음·상대의 몸에 남은 것은 승패 줄 다음에 적는다(아래)
  }
  // 굴림으로 정하는 싸움: 단전이 덜 찬 채 들어서면 승산이 줄어든다(장면 싸움은 장면 안의 수가 이미 내력을 따졌다)
  if (!played && opts.boutQi == null && qiS < 1 && P.realm >= 1) p = clamp(p * (1 - (P.realm >= 4 ? 0.35 : 0.2) * (1 - qiS)), 0, 1); // 기를 내보내는 절정부터 내력이 더 크게 갈린다
  const u = P.R();
  let stage = played ? played.stage : u < 0.3 * p ? '대승' : u < 0.85 * p ? '승' : u < p ? '신승' : u < p + 0.7 * (1 - p) ? '패' : '대패';
  if (!played && stage === '대패' && P.real > 500 && P.R() < Math.min(0.25, (P.real - 500) / 2000)) stage = '패';
  // 뒤집기: 지던 싸움을 실전 감각·결단(사생결단·동귀어진)·투지로 뒤집는다
  let reversal = false;
  if ((stage === '패' || stage === '대패') && !opts.noReverse && !played) {
    const rv = reverseP(P, n, res, rsv);
    if (P.R() < rv) { reversal = true; stage = '신승'; say(P, pk(P, ['패색이 짙던 순간, 상대가 내민 한 수의 빈틈이 보였다. 몸이 먼저 움직였다.', '쓰러지기 직전 버티고 버틴 끝에 상대의 숨이 먼저 흐트러졌다.', opts.spar ? '물러서던 발을 멈추고 한 수를 끝까지 펼쳤다. 판이 뒤집혔다.' : '목숨을 내건 한 수가 통했다. 판이 뒤집혔다.']), 'big'); }
  }
  // 장면이 앞서 내놓은 기대(쉬운 상대·앞서던 판·밀리던 판)와 결과가 어긋나면 한 줄로 잇는다(2026-12-09 QA: '칼을 다 뽑을 것도 없어 보였다' 뒤 '간신히 이겼다', '그 반 치가 빈틈이 되었다' 뒤 '크게 졌다')
  if (opts.expect && !reversal && !played) {
    const ex = opts.expect, w0 = stage === '대승' || stage === '승' || stage === '신승';
    if ((ex === 'easy' || ex === 'win') && stage === '대패') stage = '패';
    if (ex === 'lose' && stage === '대승') stage = '승';
    const nm = n.name || '상대';
    const br = ex === 'easy' ? (stage === '신승' ? [`쉬워 보였던 ${J(nm, '이가')} 뜻밖에 끈질겼다.`, '몇 합이면 끝날 줄 알았는데 땀이 등을 적셨다.', `${J(nm, '은는')} 보기보다 단단했다. 끝내 칼을 다 뽑아야 했다.`] : !w0 ? ['쉬운 상대라 여긴 것이 화근이었다.', `${J(nm, '은는')} 보기보다 훨씬 단단했다. 얕본 대가를 치렀다.`, '칼을 반만 뽑은 채 맞섰다가 판이 뒤집혔다.'] : null)
      : ex === 'win' ? (!w0 ? [`기세를 쥐었다고 여긴 순간 ${nm}의 칼이 거꾸로 올라왔다.`, `이겼다 싶어 한 걸음 더 들어간 것이 탈이었다. ${J(nm, '이가')} 그 걸음을 기다리고 있었다.`, '앞서던 판이었다. 그런데 숨이 먼저 달린 쪽은 나였다.'] : null)
      : ex === 'lose' ? (w0 ? ['밀리던 판이었지만 끝까지 칼을 놓지 않았다.', `빗나간 한 수 뒤에도 무너지지 않고 버텼다. ${J(nm, '이가')} 먼저 지쳤다.`, `등 뒤에 벽이 닿았을 때 ${nm}의 숨이 먼저 흐트러졌다.`] : null) : null;
    if (br && !opts.quiet) say(P, pk(P, br), w0 ? 'ok' : 'ng');
  }
  // 비등한 겨룸은 승부가 나지 않고 끝나기도 한다. 처음 붙어서 승패가 나지 않은 사람이 맞수다(2026-12-09 사용자). 승부가 안 나는 끝을 받아 주는 자리(opts.draw)에서만
  if (opts.draw && opts.spar && !reversal && !played && p >= 0.2 && p <= 0.8 && (stage === '신승' || stage === '패' || (stage === '승' && n.realm === P.realm)) && P.R() < 0.75) { // 이길 확률이 한쪽으로 크게 기울지 않은 판에서 박빙으로 끝났을 때
    stage = '무승부'; n.drawnY = P.year;
    if (!opts.quiet) say(P, pk(P, [`백 합을 넘게 주고받았다. 해가 기울도록 어느 쪽도 한 발을 물리지 못했다. 누가 먼저랄 것 없이 칼을 거뒀다.`, `${J(n.name, '과와')} 동시에 뒤로 물러섰다. 숨이 턱까지 찼다. 서로 한참 노려보다 고개를 끄덕였다.`, `마지막 일격이 서로의 옷자락만 베고 지나갔다. ${J(n.name, '이가')} 먼저 웃었다. "오늘은 여기까지 합시다."`]), 'big');
  }
  if (played && stage === '무승부') n.drawnY = P.year;
  // 돈오하고도 진 까닭은 「졌다」 줄보다 먼저(2026-12-16 정독: 「크게 졌다」 → 「달아났다」 → 「깨달음이 한 박자 늦었다」 순으로 거꾸로 읽혔다)
  if ((stage === '패' || stage === '대패') && opts._dono && !played) say(P, pk(P, [`벽은 넘었지만 몸이 따라오지 못했다. 터진 기운을 다 다스리기 전에 ${J(n.name, '이가')} 다시 밀고 들어왔다.`, `깨달음이 한 박자 늦었다. ${J(n.name, '은는')} 그 틈을 놓치지 않았다.`]), 'ng');
  // 승패를 한 줄로 남긴다(9-57): 결과 카드가 이 줄을 보여 준다
  if (!opts.quiet) say(P, `${opts.spar || !/승/.test(stage) || stage === '무승부' ? J(n.name, '과와') + (opts.spar ? '의 겨룸에서' : '의 싸움에서') : J(n.name, '과와') + ' 싸워'} ${{ /* 「싸워 졌다」는 말이 안 된다. 진 싸움·비긴 싸움은 「과의 싸움에서」(2026-12-16 1배 QA) */ /* 「겨뤄 졌다」는 입음으로 읽혔다 */ 대승: '크게 이겼다', 승: '이겼다', 신승: '간신히 이겼다', 패: '졌다', 대패: '크게 졌다', 무승부: '끝내 승부를 가르지 못했다' }[stage]}.`, stage === '패' || stage === '대패' ? 'ng' : 'ok');
  // 손으로 겨룬 판의 상처·깨달음은 승패 줄 다음에 적는다(2026-12-15 정독: 「왼다리에 상처가 남았다」가 승패보다 먼저 나왔다)
  if (played && LIFE.BOUT.applyResult) LIFE.BOUT.applyResult(LIFE, P, n, played, boutSpec);
  if (afx) LIFE.AF.post(P, n, stage, afx, opts);
  if (LIFE.EG) LIFE.EG.after(P, n, /승/.test(stage), opts, stage); // 무엇이 승부를 갈랐나(신공의 기세·칼이 박히지 않는 외공 등)
  if (!opts.quiet && P.bodyEdge && P.R() < 0.4) { const w0 = stage === '대승' || stage === '승' || stage === '신승'; const tl = { 반응: w0 ? ['상대의 손이 움직이기 전에 내 몸이 먼저 나갔다.', '상대의 어깨가 들썩이는 것을 보고 피했는데, 칼은 그 뒤에야 왔다.', '눈으로 쫓기 전에 발이 먼저 옆으로 비켜 있었다.'] : [], 굼뜸: w0 ? [] : ['한 박자 늦었다. 보고 나서 움직이면 이미 늦다.', '피했다고 생각한 순간 옷자락이 찢겼다. 몸이 눈을 따라가지 못한다.', '막을 자리는 보였는데 손이 반 뼘 모자랐다.'], 지속: w0 ? ['오래 끈 싸움이었다. 먼저 숨이 무너진 쪽은 상대였다.', '상대의 칼이 점점 느려졌다. 내 숨은 아직 고르다.', '백 합이 넘어가자 상대가 먼저 칼끝을 내렸다.'] : [], 지침: w0 ? [] : ['싸움이 길어지자 팔이 무거워졌다.', '숨이 턱까지 차올라 칼끝이 자꾸 아래로 처졌다.', '오십 합을 넘기자 다리가 내 것 같지 않았다.'] }[P.bodyEdge] || []; const t = tl.length ? tl[(P.flags.edgeN = (P.flags.edgeN || 0) + 1) % tl.length] : ''; const es = P.flags.edgeSay || (P.flags.edgeSay = {}), ek = P.bodyEdge + (w0 ? 1 : 0); if (t && !(es[ek] > P.year - 3)) { es[ek] = P.year; say(P, t, 'muted'); } }
  if (!opts.spar && (n.fid || n.org)) repAdd(P, n.fid || facIdByName(P, n.org), -8);
  const win = stage === '대승' || stage === '승' || stage === '신승';
  // 이 판에 쓰고 남은 내력을 적는다. 같은 달 안에 또 싸우면 덜 찬 채 들어선다(engine/qi.js QC.qiStart)
  if (LIFE.QC && !kidF) LIFE.QC.qiSpend(P, played && played.qi != null ? played.qi : opts.boutQi != null ? opts.boutQi : qiS - LIFE.QC.qiRollSpend(stage, opts));
  /* 그 생에서 가장 큰 싸움(v3 설계 9.3 공유 카드의 한 컷): 상대의 경지가 높을수록, 목숨을 걸었을수록 크다 */
  if (!kid && n && n.name) { const w = (n.realm || 0) * 10 + (opts.spar ? 0 : 6) + (opts.lethal ? 4 : 0) + ((n.rels || []).includes('원수') ? 5 : 0); if (!P.bigFight || w >= P.bigFight.w) { const a0 = byRole(P, '공격'); P.bigFight = { w, name: n.name, role: n.role || '', org: n.org || '', realm: n.realm || 0, stage, spar: !!opts.spar, age: P.age, art: a0 ? a0.def.n : '', g: a0 ? a0.def.g || '' : '', id: n.id ?? null, place: P.place, face: { name: n.name, role: n.role || '', fid: n.fid || null, realm: n.realm || 0, sex: n.sex, age: n.age, born: n.born, martial: n.martial, career: n.career || null, secular: n.secular || null } } /* face: 공유 카드 한 컷의 상대 그림(npcFace가 읽는 것만) */; } }
  // 23단계: 경지가 위인 상대와의 싸움은 남는 것이 크다. 이기면 경지 차이마다 실전이 크게 늘고, 져도 조금 더 남는다
  const up = Math.max(0, (n.realm || 0) - P.realm), gapK = win ? 1 + 0.9 * up : 1 + 0.3 * up;
  if (!opts.spar) { const ua = byRole(P, '공격'), uh = opts.lethal ? heartArt(P) : null; if (ua && !kid) ua.fought = (ua.fought || 0) + 1; else P.flags.brawlN = (P.flags.brawlN || 0) + 1; if (kid) P.flags.brawlKid = (P.flags.brawlKid || 0) + 1; if (uh && !kid) uh.fought = (uh.fought || 0) + 1; } // 실전이 무공을 고친다(T26, engine/edge.js EG.forge)
  P.fights++; P.real = Math.min(1000, P.real + (opts.spar ? 10 + 15 * up : 60 + Math.floor(P.R() * 60)) * gapK * mulOf(P, 'real'));
  if (win && up >= 1 && !kid) { for (const st of ['반응', '수읽기', '의지']) grow(P, st, 0.03 * up); if (!opts.quiet && (up >= 2 || !(P.flags.overY > P.year - 3))) { P.flags.overY = P.year; say(P, up >= 2 ? pk(P, ['나보다 한참 위의 상대를 넘었다. 몸 안의 무언가가 한 겹 벗겨진 것 같다.', '이길 수 없다고 여긴 상대였다. 칼을 거두고도 손이 한참 떨렸다. 그 떨림 끝에 무언가가 남았다.']) : pk(P, ['버거운 상대를 넘었다. 싸움 감각이 한 뼘 자란 것 같다.', `${n.name}의 마지막 수가 눈에 남았다. 다음에 같은 수가 오면 먼저 움직일 수 있을 것 같다.`, '숨이 턱에 찼지만 끝까지 칼을 놓지 않았다. 버티는 법을 몸이 하나 더 배웠다.']), 'ok'); } }
  // 극품·천품 오성은 맞서 본 초식을 눈으로 익힌다. 사문이 있는 상대의 무공 가운데 내 경지로 감당할 만한 것 하나(두 해에 한 번)
  { const q = aptTop(P.apt.오성 ?? 50), fid = n.fid || (n.org && facIdByName(P, n.org));
    if (q < 0.01 && fid && !kid && P.age >= 8 && !(P.flags.sightY > P.year - 2) && P.R() < (q < 0.001 ? 0.35 : 0.12)) {
      const d = factionArt(P, fid, Math.min(COMMON_GRADE[n.realm] ?? 1, (COMMON_GRADE[P.realm] ?? 0) + 1));
      if (d) { P.flags.sightY = P.year; learn(P, d, '맞서 본 초식을 눈으로 익혔다'); say(P, `${J(n.name, '이가')} 펼친 초식이 싸움이 끝난 뒤에도 눈앞에서 이어졌다. 그날 밤 혼자 그 길을 되짚어 보니 손이 먼저 따라갔다 — 「${d.n}」.`, 'big'); }
    } }
  if (win) { P.wins++; if (n.realm > P.realm) { P.upsets++; addAch(P, '하극상'); } if (!opts.spar) addAch(P, '첫 승'); if (res === '동귀어진') addAch(P, '동귀어진'); if (n.realm > n.shown) addAch(P, '숨은 고수를 만나다'); }
  if (!opts.spar) {
    const hit = !played && ((stage === '신승' && P.R() < 0.5) || (stage === '승' && P.R() < 0.15)); /* 무난히 이긴 싸움에서 자꾸 스치지 않게(2026-12-04) */
    if (hit && check(P, '강골', 70).ok) { if (!opts.quiet && P.R() < 0.5) say(P, '칼이 몸에 닿았지만 뼈가 받아냈다. 멍만 들었다.', 'muted'); }
    else if (hit) hurtMe(P, 1, { kind: '외상', why: stage === '신승' ? `${J(n.name, '을를')} 간신히 이기며 칼을 맞았다` : `${J(n.name, '과와')} 싸우다 스쳤다` });
    if (res === '동귀어진' && win && !opts.subdued) { hurtMe(P, 2, { why: '동귀어진의 수로 이긴 대가', maim: true }); if (P.R() < 0.3) die(P, '상대와 함께 쓰러졌다', 'combat'); }
    // 지면 달아날 틈을 본다(1단계 6-4 도주). 경지가 낮을수록 어렵다
    const fled = !!(played && played.fled) || (!played && !win && P.realm >= n.realm - 1 && check(P, '순발', 55, P.real / 50 + (P.realm - n.realm) * 15 + (afx ? afx.flee : 0)).ok);
    if (fled) say(P, LIFE.D ? LIFE.D.vary(P, '빠짐', '틈을 보아 몸을 뺐다.') : '틈을 보아 몸을 뺐다.', 'muted');
    const ally = !win && !fled && opts.lethal && !(played && played.dead) && relPeople(P, ['의형제', '벗']).find(b => (b.rels.includes('의형제') || b.bond >= 50) && P.R() < 0.25);
    if (ally) { say(P, `쓰러지려는 찰나 ${J(ally.name, '이가')} 달려와 막아섰다.`, 'big'); ally.bond += 10; addAch(P, '생사지교'); }
    P._lostHow = win ? null : fled ? 'fled' : ally ? 'ally' : null; // 진 뒤 상대가 한마디 하는지 정한다(fightAsk)
    const lk = fled || ally || opts.subdued || (P.age < 15 && !opts.lethal) ? 0 : opts.lethal ? 0.4 : 0.06;
    // 자비 없는 상대(산적·수적·마두·살수·흉적·복면의 습격)와의 생사결은 지면 대개 목숨을 잃는다
    const merciless = opts.lethal && !opts.spar && (n.t === '사' || n.t === '마' || RE_BANDIT.test(n.role || '') || /살수|자객|마두|흉적|복면|추살|습격|사냥개|인신매매/.test(n.role || ''));
    if (!win && !fled && !ally && merciless) P._lostHow = 'merciless';
    const rm = (res === '신중' ? 0.5 : res === '사생결단' ? 1.4 : res === '동귀어진' ? 2.5 : 1) * (afx ? afx.deathMul : 1);
    // 죽을 고비: 생에 한 번 회광반조로 마지막 힘을 낸다(engine/artfx.js)
    const lastLight = () => !!(LIFE.AF && !kid && LIFE.AF.hoegwang(P, n, opts, () => P.R() < winP(P, a * (afx ? afx.a : 1) * 1.5, b * 0.85, 1, 0.8, hi)));
    if (stage === '패') { const dead = played ? !!played.dead : P.R() < (merciless && !fled && !ally ? 0.45 : lk * 0.2) * rm && !lastLight(); if (dead) { die(P, `${n.name}의 손에 쓰러졌다`, 'combat'); } else if (!played) hurtMe(P, opts.lethal ? (merciless && P.R() < 0.5 ? 3 : 2) : 1, { why: `${n.name}에게 져서`, maim: !!opts.lethal, merciless, lifeTrial: !!opts.lethal }); }
    if (stage === '대패') { const dead = played ? !!played.dead : P.R() < Math.min(0.9, (merciless && !fled && !ally ? 0.62 : lk * 0.6) * (res === '신중' ? 0.6 : res === '평상' ? 1 : 1.3) * (afx ? afx.deathMul : 1)) && !lastLight(); if (dead) { die(P, merciless ? `${n.name}의 칼이 숨통을 끊었다` : `${n.name}의 손에 쓰러졌다`, 'combat'); } else if (!played) hurtMe(P, opts.lethal ? 3 : P.age < 15 ? 1 : 2, { why: `${n.name}에게 크게 져서`, maim: opts.lethal || P.age >= 15, merciless, lifeTrial: !!opts.lethal });
      // 쓰러진 사이 칼을 빼앗긴다. 「잃은 칼이 돌아오다」는 이 일을 겪은 사람에게만 온다(2026-12-04 플레이 QA: 잃은 적 없는 칼이 돌아옴)
      if (!dead && P.alive && !fled && P.weapon === 1 && !P.flags.lostBlade && P.R() < 0.3) { P.flags.lostBlade = { y: P.year, lv: P.weapon, by: n.name }; P.weapon = 0; say(P, `쓰러져 있는 사이 ${J(n.name, '이가')} 내 칼을 집어 들고 가 버렸다.`, 'muted'); } }
    if (win && opts.lethal) P.trigger = Math.max(P.trigger, 1);
    if (reversal) { P.trigger = 2; addAch(P, '하극상'); }
    // 2026-12-09 사용자: 전쟁에서 나를 꺾은 적이 까닭 없이 그냥 보내 주었다. 전장의 생사결에서 지고도 살았으면 산 까닭을 쓴다(몸을 뺐거나 벗이 막아선 때는 이미 썼다)
    if (!win && P.alive && !fled && !ally && !opts.quiet && opts.lethal && (opts.battle || (P.chain && P.chain.id === 'war'))) {
      const mates = (P.chain && P.chain.id === 'war' && (P.chain.v.unit || 0) > 1) || (P._squadN || 0) > 1;
      const why = [`${J(n.name, '이가')} 마지막 칼을 내리치려는 찰나, 저쪽 진에서 징이 울렸다. 물러나라는 신호였다. ${J(n.name, '은는')} 쓰러진 나를 한 번 내려다보고 무리를 따라 물러갔다.`,
        `피를 쏟고 쓰러진 나를 ${J(n.name, '은는')} 죽은 줄 알고 넘어갔다. 해가 진 뒤 시신을 거두러 나온 우리 쪽 사람들 손에 숨이 붙은 채 들려 돌아왔다.`];
      if (mates) why.push(`쓰러진 나를 단원 둘이 발목을 잡아 뒤로 끌어냈다. 앞을 막은 단원 하나가 ${n.name}의 칼을 대신 받았다.`, `${J(n.name, '이가')} 칼을 치켜드는 사이 우리 단원들이 고함을 지르며 한꺼번에 덮쳤다. 그 틈에 누군가 내 옷깃을 잡아 대열 뒤로 끌어냈다.`);
      say(P, pk(P, why), 'ng'); P._warSaved = n; // 이 싸움 뒤에는 상대가 말을 남기고 떠나는 줄(talkAfter)을 붙이지 않는다
    }
    // 후천 특성의 계수기(9-22)
    const c = P.cnt || (P.cnt = {});
    if ((opts.lethal || opts.wasLethal) && P.alive) c.생사결 = (c.생사결 || 0) + 1;
    // 15단계 2-2: 생사결에서 이기면 쓰러진 상대를 어떻게 할지 정한다. 그 결정이 사람을 남긴다
    // 전리품(9-38): 생사결이나 사파·마도 상대로 이기면 지닌 것을 거둔다 — 살려 보내기 전에 거둔다(보낸 뒤에 품을 뒤지던 것, 2026-12-04 QA)
    if (win && P.alive && !n.legend && !kid && (n.realm || 0) >= 1) loot(P, n, opts.lethal ? 1 : n.t === '사' || n.t === '마' ? 0.7 : 0.4);
    let killed = null;
    if (opts.lethal && win && P.alive && n.alive !== false && !n.saga && !n.legend && !opts.quiet && !n.beast && !opts.slay) killed = yield* spareAsk(P, n, opts); /* slay: 처음부터 죽이러 든 싸움(engine/choice.js 막장 길)은 다시 묻지 않는다 */
    /* 짐승은 무릎 꿇고 피를 토하며 「다시 내 앞에 서지 마라」고 하지 않는다. 쓰러지거나 달아난다(2026-12-16 정독: 영초를 지키는 흰 원숭이가 소매로 입가를 훔치고, 다섯 해 뒤 설욕하러 왔다) */
    else if (opts.lethal && win && P.alive && n.alive !== false && n.beast && !opts.quiet) { killed = P.R() < 0.5; if (killed) { n.alive = false; say(P, pk(P, [`${J(n.name, '이가')} 마지막으로 한 번 몸을 떨더니 움직이지 않았다.`, `${J(n.name, '이가')} 길게 울고는 쓰러졌다. 다시 일어나지 않았다.`]), 'muted'); } else { n.fled = P.year; say(P, pk(P, [`${J(n.name, '이가')} 피를 흘리며 바위틈으로 달아났다. 쫓지 않았다.`, `${J(n.name, '이가')} 비틀거리며 숲으로 사라졌다. 다시는 이 벼랑에 오지 않을 것이다.`]), 'muted'); } }
    if (opts.lethal && win && (killed === true || (killed === null && (stage === '대승' || P.R() < 0.4)))) { P.kills = (P.kills || 0) + 1; c.lastKill = P.year; if (LIFE.EP) LIFE.EP.onKill(P, n); if (LIFE.KS) LIFE.KS.onKill(P, n); if (LIFE.MAD) LIFE.MAD.onKill(P, n, opts); /* 마공 심법은 죽인 자의 기운을 빨아들인다 */ if ((n.t !== '마' && n.t !== '사') || (P.member && (facDef(P.member.fid).rules || []).includes('살생 금지'))) ruleBreak(P, '살생', `${J(n.name, '을를')} 베었다`, Object.assign({ n, battle: !!opts.battle, excuse: !opts.spar && (merciless || n.t === '마' || n.t === '사' || (n.rels || []).includes('원수') || /추격|쫓아온|쫓는|자객|살수|복면|습격/.test(n.role || '')) /* 상대가 먼저 목숨을 노린 싸움(원수·추격자·자객)도 참작한다(2026-12-03 Q13 검증: 200생 참작 0회) */ }, P._killCtx || {})); P._killCtx = null; }
    if (stage === '대패') { c.대패 = P.year; c.대패들 = (c.대패들 || []).filter(y => y > P.year - 5).concat(P.year); if (opts.lethal && !check(P, '정신력', 55).ok) c.겁 = P.year; }
    if ((opts.lethal || opts.wasLethal) && win) c.생사승 = (c.생사승 || 0) + 1;
    if (win && P.alive && !opts.spar) afterBeatBacked(P, n);
    if (win && P.alive && LIFE.EP && n.alive !== false) LIFE.EP.onBeat(P, n, opts); // 칭호를 가진 사람을 꺾으면 칭호가 넘어온다
    if (P.alive) combatInsight(P, n, stage, reversal, opts);
  }
  if (P.alive) afterFightHooks(P, n, win, opts);
  if (P.alive && !kid && LIFE.MAD) LIFE.MAD.afterFight(P, n, win, opts); // 독문·몰래 익힌 비전을 밖에서 펼치면 알아보는 눈이 있다
  if (P.alive && LIFE.D) LIFE.D.afterFight(P, n, stage, win, opts);
  // 23단계: 용모. 이성과 비무로 겨루다 보면 눈이 맞기도 한다(내 풍모와 상대의 용모, 서로 혼인하지 않았을 때)
  if (opts.spar && P.alive && LIFE.LK && (yield* LIFE.LK.afterSpar(P, n, win, stage))) { /* 내가 고른 길(고백·이름·재대결)로 갔다 */ }
  else if (opts.spar && P.alive && n.sex && (n.sex !== P.sex || P.R() < 0.25) && P.age >= 16 && P.age <= 40 && (n.age || 25) >= 16 && (n.age || 25) <= 45 && !(P.spouse && P.spouse.alive) && !(n.rels || []).some(r => ['원수', '배우자', '스승', '제자', '가족', '어머니', '아버지', '형제자매'].includes(r))) {
    if (n.looks == null) n.looks = 30 + Math.floor(P.R() * 60);
    const look = (P.apt.풍모 + n.looks) / 2, pr = 0.03 + Math.max(0, look - 50) / 250 + (win && stage !== '대승' ? 0.03 : 0);
    if (P.R() < pr) { meet(P, n, '마음에 둔 사람'); n.bond = (n.bond || 0) + 15; n.heart = Math.max(n.heart || 0, 0.45); n.sparLove = P.year; /* 그 집안이 뒤에 혼담을 넣는다(engine/bound.js) */
      say(P, pk(P, [`칼끝이 엇갈리는 사이 ${J(n.name, '과와')} 눈이 마주쳤다. 비무가 끝나고도 그 얼굴이 떠올랐다.`, `${J(n.name, '이가')} 칼을 거두며 웃었다. 그 웃음이 이상하게 오래 남았다.`, `비무가 끝나자 ${J(n.name, '이가')} 먼저 이름을 물었다. 귀끝이 붉었다.`]), 'bond'); }
  }
  if (P.alive && LIFE.V) LIFE.V.latent(P, P.hurt >= 2 ? ['fight', 'crisis'] : opts.spar && /대회|비무대/.test(opts.title || '') ? ['fight', 'crowd'] : ['fight']);
  if (afx) LIFE.AF.end(P, n, win, afx, opts, res); else P._af = null;
  if (LIFE.RP && P.alive) LIFE.RP.afterFight(P, n, win, stage, opts); // 32단계: 비무 승패·칼을 맞댄 일을 그 사람의 기억에
  if (stage === '무승부' && P.alive && n.alive !== false) meet(P, n, '맞수');
  // 남 앞에서 쓴 몰래 받은 절학은 드러난다: 가르친 사람이 벌을 받고 나는 장로회 앞에 선다
  if (secA && !opts.lethal && !opts.quiet && P.alive && P.R() < 0.15) {
    secA.exposed = P.year; const f0 = P.member && facDef(P.member.fid);
    say(P, `겨루는 사이 손에서 「${secA.def.n}」의 기운이 새어 나왔다. 구경하던 사람 가운데 그것을 알아본 눈이 있었다.`, 'ng');
    if (f0) { P.merit = Math.max(0, (P.merit || 0) - 15); say(P, `${f0.n}의 장로회가 열렸다. 경지도 안 되는 아이에게 구결을 내준 사람이 누구냐는 물음이 나왔다. 구결을 내준 어른은 벌로 석 달 동안 문밖에 나오지 못했다. 나를 후계로 미는 이들의 목소리가 한동안 작아졌다.`, 'ng'); }
  }
  if (LIFE.fightSpy) LIFE.fightSpy(P, n, opts, stage, p, reversal); // 점검 도구가 경지 차이별 승패를 센다
  if(LIFE.CONT&&!opts.quiet){const ally=P.bonds.find(b=>b.id===P.comp);if(ally&&LIFE.CONT.contact(P,ally)==='visit')LIFE.CONT.shared(P,ally,'combat',`${n.name}과의 싸움에서 ${win?'이겼다':'물러났다'}`,{event:'fight:'+n.id,success:win});}
  return { stage, win, draw: stage === '무승부', outcome: stage === '대승' ? '대성공' : win ? '성공' : stage === '대패' ? '대실패' : stage === '무승부' ? '실패' : '실패', per, res };
}
// ---------- 부상(12단계 보강): 외상·내상·병, 낫는 기간(달), 싸우는 힘 감소, 큰 패배의 후유증 ----------
const WOUND_LV = ['', '경상', '중상', '위중'];
const WOUND_PART = ['왼팔', '오른팔', '왼다리', '오른다리', '옆구리', '어깨', '등', '얼굴', '갈비뼈'];
const WOUND_MUL = { 외상: [1, 0.92, 0.75, 0.45], 내상: [1, 0.88, 0.65, 0.35], 병: [1, 0.95, 0.8, 0.55] };
const WOUND_MONTHS = { 외상: [0, [1, 3], [5, 12], [18, 42]], 내상: [0, [2, 4], [8, 18], [24, 60]], 병: [0, [1, 2], [3, 8], [10, 24]] };
function woundMul(P) { const mk = ((mainArt(P) || {}).def || {}).k; return (P.wounds || []).reduce((m, w) => m * WOUND_MUL[w.k][w.lv] * (w.k === '외상' && w.left > 0 && ((/팔|어깨/.test(w.part || '') && !['각'].includes(mk)) || (/다리/.test(w.part || '') && ['각'].includes(mk))) ? [1, 0.97, 0.9, 0.82][w.lv] : 1), 1) * mulOf(P, 'ww'); } // 주무공이 쓰는 팔·다리를 다치면 더 약해진다
function woundTrain(P) { return (P.wounds || []).reduce((m, w) => m * (w.k === '내상' ? [1, 0.9, 0.7, 0.4][w.lv] : w.lv >= 3 ? 0.7 : 1), 1) * (LIFE.STA ? LIFE.STA.trainingMul(P) : 1); }
function syncHurt(P) { P.hurt = Math.max(0, ...(P.wounds || []).map(w => w.lv)); }
const MON_W = ['', '한', '두', '석', '넉', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한'];
function spanText(m) { m = Math.max(1, Math.round(m)); return m < 3 ? '한두 달이면 아문다' : m < 12 ? `${MON_W[m]} 달쯤 요양해야 한다` : m < 18 ? '한 해 가까이 요양해야 한다' : `${['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][Math.min(10, Math.round(m / 12))]} 해 가까이 요양해야 한다`; }
function hurtMe(P, lv, o = {}) {
  if (o.fromBout) {
    // 2026-12-15 사용자: 전투에 더한 상처가 생에 제대로 이어지지 않는다. 판에서 다친 자리도 요양 기간·후유증·얼굴 흉을 그대로 거친다
    //  (갑옷·호신 같은 덜 다치는 계산은 판 안에서 이미 했으므로 다시 하지 않는다)
    lv = clamp(lv|0,1,3); const k=o.kind==='내상'?'내상':'외상';
    let part = k==='외상' ? o.part : null;
    if (part === '몸통') { const ex = (P.wounds || []).find(w => w.left > 0 && w.k === '외상' && /옆구리|갈비뼈|등/.test(w.part || '')); part = ex ? ex.part : pk(P, ['옆구리', '갈비뼈']); } // 이미 다친 몸통 자리가 있으면 그 자리가 덧난다
    P.wounds=P.wounds||[]; const old=P.wounds.find(w=>w.k===k&&w.part===part&&w.left>0);
    const [ma, mb] = WOUND_MONTHS[k][lv], months = Math.max(ma, Math.round((ma + Math.floor(P.R() * (mb - ma + 1))) * (LIFE.BS ? LIFE.BS.healMul(P, k) : 1)));
    if (old && old.lv>=lv) return;
    if (LIFE.MK) LIFE.MK.hurt(P, k, lv, part, months);
    if (old) Object.assign(old,{lv,left:Math.max(old.left,months),total:Math.max(old.total||0,months),y:P.year});
    else P.wounds.push({k,lv,part,left:months,total:months,why:o.why||'싸움에서 입은 상처',y:P.year});
    syncHurt(P); if(LIFE.BS) LIFE.BS.onHurt(P,lv,k);
    say(P,(k==='내상'?'싸움에서 입은 내상이 남았다. 기를 돌리면 속이 아프다.':`${part}에 ${lv>=2?'깊은 ':''}상처가 남았다. ${WOUND_FEEL[part ? partKey(part) : '내상'][lv]}`) + ` ${spanText(months)}.`, 'ng');
    (P.fxNotes || (P.fxNotes = [])).push({ k: '부상', v: `${k}·${WOUND_LV[lv]}${part ? '·' + part : ''}, ${monthsWord(months)}`, why: o.why || null, good: false });
    const c=P.cnt||(P.cnt={});if(lv>=2)c.중상=(c.중상||0)+1;if(lv>=3){c.위중=P.year;c.위중n=(c.위중n||0)+1;c.사경=1;}
    maimRoll(P, o, part, k, lv, o.why); faceScar(P, part, lv, o.why);
    return;
  }
  if (P.flags.armor && lv > 1 && P.R() < 0.4) lv--;
  if (LIFE.AF && lv > 0) lv = LIFE.AF.hurtLv(P, lv, o); // 호신·금강불괴신공·기 발현 차이(engine/artfx.js)
  if (lv <= 0) return;
  if (o.lifeTrial && lv >= 3) rememberLifeTrial(P);
  if (lv >= 2) { const c = P.cnt || (P.cnt = {}); c.중상 = (c.중상 || 0) + 1; if (lv >= 3) { c.위중 = P.year; c.위중n = (c.위중n || 0) + 1; c.사경 = 1; } }
  const k = o.kind || (lv >= 2 && P.R() < 0.45 ? '내상' : '외상');
  if (LIFE.TF) lv = LIFE.TF.hurtLv(P, lv, k); // 특성의 부상·내상 판정(금강불괴 +30, 유리몸 −15 등)
  if (LIFE.GA) lv = LIFE.GA.soften(P, lv, k); // 둘러 둔 내력·호신강기
  if (LIFE.BS) { lv = LIFE.BS.soften(P, lv, k); LIFE.BS.onHurt(P, lv, k); } // 세부 능력치: 골강도·근막·장기 강도가 한 단계 덜고, 견딘 몸이 단단해진다
  // 다친 자리는 방금 적힌 글을 따른다(무릎이 까졌는데 옆구리 상처가 되던 것, 2026-12-04 플레이 QA)
  const near = (c => c ? c.lines.slice(-2).map(l => String(l.t)).join(' ') : '')(P.log && P.log[P.log.length - 1]);
  // 글에 몸의 자리가 여럿 나오면 마지막에 나온 자리가 다친 곳이다(2026-12-04 플레이 QA: 원수의 다리에 달려들었다가 얼굴을 베였는데 왼다리 상처로 적혔다)
  const HINT_PART = [[/무릎|정강이|발목|종아리|다리가|다리를|다리에|발을 헛/g, () => pk(P, ['왼다리', '오른다리'])], [/팔꿈치|손목|팔뚝|팔이 |팔을 |손바닥/g, () => pk(P, ['왼팔', '오른팔'])], [/어깨/g, () => '어깨'], [/이마|뺨|얼굴|코피/g, () => '얼굴'], [/갈비/g, () => '갈비뼈'], [/옆구리/g, () => '옆구리'], [/(?<![손발])등에 |(?<![손발])등을 |등짝/g, () => '등'], [/손등|손가락/g, () => pk(P, ['왼팔', '오른팔'])], [/발등/g, () => pk(P, ['왼다리', '오른다리'])] /* '손등을 찧었다'가 등 상처로 적히던 것(2026-12-08 UI QA) */];
  const lastHit = HINT_PART.map(([re, f]) => [Math.max(-1, ...[...near.matchAll(re)].map(x => x.index)), f]).sort((x, y) => y[0] - x[0])[0];
  const hint = lastHit && lastHit[0] >= 0 ? lastHit[1]() : null;
  // 손으로 겨룬 판이 막 끝났으면 그 판에서 가장 깊이 다친 곳과 깊이를 따른다(판에서 크게 상했는데 가벼운 상처로 적히지 않게)
  const bw = P.lastBout && P.lastBout.wound && P.lastBout.y === P.year && !P.lastBout.used ? P.lastBout.wound : null;
  if (bw) { P.lastBout.used = true; if (bw.lv >= 3 && lv < 2) lv = 2; }
  const bpart = bw && bw.part ? (bw.part === '몸통' ? pk(P, ['옆구리', '갈비뼈']) : bw.part) : null;
  const part = k === '외상' ? (o.part || bpart || LIFE.ED?.wound(P,P._injuryText) || hint || pk(P, WOUND_PART)) : null;
  const [a, b] = WOUND_MONTHS[k][lv]; const months = Math.max(a, Math.round((a + Math.floor(P.R() * (b - a + 1))) * (LIFE.BS ? LIFE.BS.healMul(P, k) : 1)));
  if (LIFE.MK) LIFE.MK.hurt(P, k, lv, part, months);
  const why = (o.why || P.fxWhy || null) && String(o.why || P.fxWhy).replace(/의 싸움에서 이겨서$/, '의 싸움에서'); /* 이기고 다친 상처에 「이겨서」라 붙었다(2026-12-16 정독) */
  // 23단계: 상처는 따로따로 쌓이지 않는다. 이미 더 무겁거나 같은 상처가 있으면 그 상처가 덧난다
  //  더 가벼운 새 상처 → 가장 무거운 상처의 요양이 늘어난다. 같은 무게(중상 이상)가 겹치면 한 단계 무거워진다
  const worst = (P.wounds || []).filter(x => x.left > 0).sort((x, y) => y.lv - x.lv)[0];
  if (worst && worst.lv >= lv && worst.lv >= 2) {
    const add = Math.max(1, Math.round(months * (worst.lv > lv ? 0.5 : 0.8)));
    // 2026-12-04 사용자: 너무 안 죽는다. 사경을 헤매는 몸에 또 큰 상처가 나면 그 자리에서 목숨이 걸린다. 경지가 낮을수록 버티지 못한다
    if (worst.lv >= 3 && lv >= 2 && P.age >= 15) {
      worst.y = P.year; // 새로 덧난 위중한 상처: 올해와 이듬해 다시 목숨을 노린다(mortality)
      if (P.R() < (LIFE.V3 ? LIFE.V3.lethal(P, 'stack', (lv >= 3 ? 0.35 : 0.15) * WOUND[P.realm]) : (lv >= 3 ? 0.35 : 0.15) * WOUND[P.realm])) {
        say(P, `사경을 헤매던 몸에 또 ${lv >= 3 ? '깊은 ' : ''}상처를 입었다. 숨이 점점 얕아졌다.${why ? ` (${why})` : ''}`, 'ng');
        die(P, '겹친 상처를 끝내 이기지 못하고 세상을 떠났다', 'combat');
        if (!P.alive) return;
      }
    }
    if (worst.lv === lv && lv < 3) { worst.lv++; if (worst.lv >= 3) worst.y = P.year; const [a2, b2] = WOUND_MONTHS[worst.k][worst.lv]; worst.left = Math.max(worst.left + add, a2); worst.total = Math.max(worst.total, worst.left); syncHurt(P);
      say(P, `${worst.part && worst.k === k ? worst.part + '의 ' : ''}상처 위로 또 상처를 입었다. 상처가 겹쳐 ${WOUND_LV[worst.lv] === '위중' ? '목숨이 위태로워졌다' : '더 깊어졌다'}. ${spanText(worst.left)}.${why ? ` (${why})` : ''}`, 'ng');
      if (worst.lv >= 3) { const c = P.cnt || (P.cnt = {}); c.위중 = P.year; c.위중n = (c.위중n || 0) + 1; c.사경 = 1; if (o.lifeTrial) rememberLifeTrial(P); } }
    else { worst.left += add; worst.total += add; const k = P._addHurtN = (P._addHurtY === P.year ? (P._addHurtN || 0) + 1 : 0); P._addHurtY = P.year; /* 같은 해에 덧난 상처를 같은 말로 거듭 적지 않는다(2026-12-13 QA) */ say(P, `${['가뜩이나 성치 않은 몸에 상처가 더해졌다. 낫는 날이 더 멀어졌다.', '아물던 자리가 또 터졌다. 붕대를 새로 감았다.', '이번 해에만 몇 번째 상처인지 모르겠다. 몸이 무겁다.'][Math.min(k, 2)]} ${spanText(worst.left)}.${why ? ` (${why})` : ''}`, 'ng'); }
    (P.fxNotes || (P.fxNotes = [])).push({ k: '부상', v: `${worst.k}·${WOUND_LV[worst.lv]} 덧남`, why, good: false });
    maimRoll(P, o, k === '외상' ? (worst.part || part) : null, k, worst.lv, why);
    return;
  }
  // 한 일에 상처 하나(v3 결과 한 경로, 2026-12-15 감사): 같은 물음(갈림길) 안에서 이미 상처를 입었으면 새 상처 줄을 세우지 않고 그 상처를 깊게 한다
  const evKey = `${P.year}:${P.month || 0}:${P._askSeq || 0}`, prevW = P._hurtEv === evKey ? (P.wounds || []).find(x => x === P._hurtW && x.left > 0) : null;
  if (prevW) {
    prevW.lv = Math.max(prevW.lv, lv); const add = Math.max(1, Math.round(months * 0.5)); prevW.left += add; prevW.total += add; syncHurt(P);
    say(P, `그 일로 입은 상처가 생각보다 깊었다. 요양이 ${monthsWord(add)} 더 길어졌다.`, 'ng');
    (P.fxNotes || (P.fxNotes = [])).push({ k: '부상', v: `${prevW.k}·${WOUND_LV[prevW.lv]} 깊어짐`, why, good: false });
    return;
  }
  const w = { k, lv, part, left: months, total: months, why, y: P.year };
  P.wounds = P.wounds || []; P.wounds.push(w); syncHurt(P); P._hurtEv = evKey; P._hurtW = w; P._hurtYM = P.year * 12 + (P.month || 0);
  const desc = k === '외상' ? `${part}에 ${['', '상처를 입었다', '깊은 상처를 입었다. 뼈까지 상했다', '살이 찢기고 뼈가 부러졌다'][lv]}`
    : k === '내상' ? ['', '기혈이 흔들렸다', '내상을 입었다. 기를 돌리면 피가 넘어온다', '오장육부가 뒤틀렸다. 숨 쉬는 것도 버겁다'][lv]
    : ['', '몸져누웠다', '크게 앓았다', '사경을 헤맸다'][lv];
  // 23단계: 숫자 대신 몸이 느끼는 대로 말한다
  const feel = k === '외상' ? WOUND_FEEL[partKey(part)][lv].replace(/\.$/, '')
    : k === '내상' ? ['', '숨이 조금 얕아졌다', '기를 끌어올리면 가슴이 결린다. 한동안 싸움도 수련도 더딜 것 같다', '내공을 쓰는 것조차 겁이 난다'][lv]
    : ['', '기운이 없다', '몸이 천근만근이다', '일어나 앉는 것도 힘들다'][lv];
  say(P, `${desc}. ${k==='병'?spanText(months).replace('아문다','몸을 추스를 듯하다'):spanText(months)}. ${feel}.${why ? ` (${why})` : ''}`, 'ng');
  (P.fxNotes || (P.fxNotes = [])).push({ k: '부상', v: `${k}·${WOUND_LV[lv]}${part ? '·' + part : ''}, ${monthsWord(months)}`, why, good: false });
  maimRoll(P, o, part, k, lv, why); faceScar(P, part, lv, why);
}
// 다친 자리마다 몸이 느끼는 것과, 그 자리가 거드는 판정(2026-12-15 사용자: 어디 다침이 유의미하게 이어지지 않는다)
const partKey = p => /팔|어깨/.test(p || '') ? '팔' : /다리/.test(p || '') ? '다리' : p === '얼굴' ? '얼굴' : '몸통';
const WOUND_FEEL = {
  팔: ['', '칼을 쥘 때 욱신거린다.', '병기를 휘두르면 손끝이 떨린다. 한동안 병기술이 예전 같지 않겠다.', '팔을 들어 올리는 것조차 버겁다.'],
  다리: ['', '걸을 때 절뚝인다.', '경공을 펼치면 발이 엇나간다. 달아나기도 쉽지 않겠다.', '혼자서는 서지도 못한다.'],
  몸통: ['', '숨을 깊이 쉬면 결린다.', '기를 끌어올리면 다친 자리가 당긴다. 운기가 더디겠다.', '돌아눕는 것조차 고역이다.'],
  얼굴: ['', '얼굴이 부어 사람 앞에 서기 민망하다.', '얼굴에 붕대를 감았다. 사람들이 눈길을 피한다.', '얼굴을 알아보기 어렵다.'],
  내상: ['', '기혈이 조금 흔들린다.', '기를 끌어올리면 가슴이 결린다.', '내공을 쓰는 것조차 겁이 난다.'],
};
const PART_CK = { 팔: /검|도법|창|봉|곤|권|장법|병기|손재주|암기|궁술|활|대장|의술|침술|글씨|싸움|비무|생사/, 다리: /경공|도주|달아|추격|쫓|산길|순발|피하|잠입|싸움|비무|생사/, 몸통: /운기|내공|돌파|관문|폐관|토납|수련/, 얼굴: /풍모|설득|구애|혼담|첫인상|사람을 대|흥정|위장/ };
function woundPartCk(P, ctx) {
  let m = 0;
  for (const w of P.wounds || []) if (w.left > 0 && w.k === '외상' && w.part && PART_CK[partKey(w.part)].test(ctx)) m += [0, 3, 6, 10][w.lv];
  return Math.min(20, m);
}
// 얼굴을 크게 다치면 흉이 남을 수 있다. 흉이 지면 풍모가 내려간다(경국지색은 풍모 맨 위 칸을 지킨다)
function faceScar(P, part, lv, why) {
  if (part !== '얼굴' || lv < 2 || P.traits.some(t => t.n === '얼굴의 칼자국')) return;
  if (P.R() >= (lv >= 3 ? 0.6 : 0.25) * (LIFE.TF ? LIFE.TF.mul(P, '흉터 사건') : 1)) return;
  gainTrait(P, '얼굴의 칼자국', `${why ? why + ' — ' : ''}얼굴의 상처가 아물며 흉이 졌다.`);
}
LIFE.woundView = P => {
  const w = (P.wounds || []).filter(x => x.left > 0).sort((a, b) => b.lv - a.lv || b.left - a.left);
  if (!w.length) return null;
  const left = m => m < 3 ? '곧 아묾' : m < 12 ? `${MON_W[m]} 달 남음` : m < 24 ? '한 해 넘게 남음' : '여러 해 남음';
  return { main: `${w[0].part || w[0].k} ${WOUND_LV[w[0].lv]}`, more: w.length - 1, tip: w.map(x => `${x.part || x.k} ${WOUND_LV[x.lv]} · ${left(x.left)}${x.why ? ` (${x.why})` : ''}`).join(' / ') };
};
function maimRoll(P, o, part, k, lv, why) {
  if (!o.maim || lv < 2) return;
  if (P.R() < (lv >= 3 ? (o.merciless ? 0.5 : 0.3) : (o.merciless ? 0.15 : 0.06)) * (LIFE.BS ? LIFE.BS.maimMul(P, part) : 1)) maim(P, k, part, why, lv, o.merciless);
}
// 후유증: 크게 진 싸움에서 몸이 영영 상한다
// 후유증(12단계 보강): 상처의 종류·부위·무게에 따라 고른다. 무거울수록 심한 것이 나온다. 효과는 data/traits_more.js의 후천 특성
const MAIM_BY = {
  팔: [['외팔', 3, '칼이 내려왔다. 팔꿈치 아래가 땅에 떨어졌다. 팔을 잃었다.'], ['손목 힘줄이 끊어짐', 1, '손목 힘줄이 끊어졌다.'], ['손가락을 잃음', 1, '손가락 두 개를 잃었다.'], ['굳은 어깨', 0, '어깨뼈가 비뚤게 붙었다.']],
  다리: [['외다리', 3, '무릎 아래로 감각이 없었다. 깨어 보니 의원이 다리를 잘라 낸 뒤였다.'], ['절름발이', 2, '다리 힘줄이 끊어졌다.'], ['망가진 무릎', 1, '무릎이 으스러졌다.'], ['굳은 몸', 0, '부러진 뼈가 비뚤게 붙었다.']],
  얼굴: [['애꾸눈', 2, '한쪽 눈을 잃었다.'], ['얼굴의 칼자국', 0, '얼굴에 깊은 칼자국이 남았다.'], ['찢어진 귀', 0, '한쪽 귀가 찢겨 잘 들리지 않는다.']],
  몸통: [['상한 허리', 1, '허리뼈가 상했다.'], ['부러진 갈비의 후유증', 0, '부러진 갈비뼈가 숨을 막는다.'], ['굳은 몸', 0, '부러진 뼈가 비뚤게 붙었다.']],
  내상: [['끊어진 경맥', 2, '경맥 몇 가닥이 끊어졌다.'], ['금 간 단전', 2, '단전에 금이 갔다.'], ['상한 폐', 1, '폐가 상해 숨이 짧다.'], ['역류하는 기혈', 1, '기혈이 쉽게 거꾸로 흐른다.'], ['피 섞인 기침', 0, '기침 끝에 피가 묻어 나온다.'], ['묵은 내상', 0, '내상이 끝내 다 낫지 않았다.']],
  병: [['병치레하는 몸', 0, '큰 병을 앓고 나서 잔병이 잦다.'], ['상한 폐', 1, '병이 폐를 상하게 했다.']],
  마음: [['칼날의 악몽', 0, '그날의 칼날이 꿈에 나온다.'], ['칼이 두려움', 1, '칼을 쥐면 손이 떨린다.']],
};
function maim(P, k, part, why, lv = 3, merciless) {
  const key = k === '내상' ? '내상' : k === '병' ? '병' : /팔|어깨/.test(part || '') ? '팔' : /다리/.test(part || '') ? '다리' : part === '얼굴' ? '얼굴' : '몸통';
  const pool = MAIM_BY[key].filter(([n, sev]) => sev <= (lv >= 3 ? 3 : lv - 1) && !P.traits.some(x => x.n === n) && acqTrait(n) && !(n === '외팔' && P.traits.some(x => x.n === '외팔')));
  if (key === '얼굴' && LIFE.TF && P.R() >= LIFE.TF.mul(P, '흉터 사건')) { for (let i = pool.length - 1; i >= 0; i--) if (/흉터|칼자국|부러진 코/.test(pool[i][0])) pool.splice(i, 1); } // 흉이 잘 안 짐
  if (!pool.length) return;
  const pick = wpick(P, pool, x => 1 + x[1] * (lv >= 3 ? (merciless ? 1.5 : 0.8) : 0.3));
  if (gainTrait(P, pick[0], `${why ? why + ' — ' : ''}${pick[2]}`)) {
    P.events.push(`${P.age}세에 「${pick[0]}」의 몸이 되었다`);
    (P.fxNotes || (P.fxNotes = [])).push({ k: '후유증', v: pick[0], why, good: false });
  }
  // 크게 진 싸움은 마음에도 흔적을 남긴다
  if (key !== '병' && P.R() < 0.25) { const m = pk(P, MAIM_BY.마음.filter(x => !P.traits.some(y => y.n === x[0]) && acqTrait(x[0]))); if (m && check(P, '정신력', 55).ok === false) gainTrait(P, m[0], m[2]); }
}
// 치료는 낫는 날을 당길 뿐 큰 상처를 하루아침에 없애지 못한다(2026-12-04 사용자: 부상이 너무 쉽게 낫는다): 중상은 두 달, 위중은 여섯 달이 남는다. 영약 같은 깊은 치료(o.deep)만 예외
const MIN_LEFT = [0, 0, 2, 6];
function treatWound(P, f, txt, o = {}) {
  const w = (P.wounds || []).slice().sort((x, y) => y.lv - x.lv || y.left - x.left)[0]; if (!w) return false;
  w.left = Math.max(0, Math.floor(w.left * f), o.deep ? 0 : Math.min(w.left, MIN_LEFT[w.lv] || 0)); if (w.left <= 0) { P.wounds.splice(P.wounds.indexOf(w), 1); } syncHurt(P);
  if (txt) say(P, txt, 'ok'); return true;
}

// 주화입마의 폐인(2026-12-04 사용자: 내공이 잘못되어 폐인이 될 수도 있다): 뒤집힌 기혈이 단전을 깨뜨린다. 경지가 높을수록 그릇이 단단해 덜 깨진다
function crippleByQi(P, why) {
  if (P.realm < 1 || P.R() >= [0, 0.4, 0.38, 0.35, 0.3, 0.25, 0.18, 0.1, 0][P.realm]) return false;
  const was = REALMS[P.realm];
  P.qi = 0; P.pqi = 0; P.realm = 0; P.stage = 0; P.flow = 0; P.gates = {}; P.flags.crippled = true;
  hurtMe(P, 3, { kind: '내상', why });
  say(P, pk(P, ['기혈이 단전 한가운데서 부딪쳐 터졌다. 깨어나니 아랫배가 얼음장처럼 비어 있었다. 손가락 하나 들어 올릴 기운도 남지 않았다.', '거꾸로 흐른 기운이 경맥을 찢고 단전을 깨뜨렸다. 의원이 맥을 짚고 고개를 저었다. "목숨은 붙었소. 무공은… 잊으시오."']), 'ng');
  if (!P.traits.some(t => t.n === '단전 파괴')) gainTrait(P, '단전 파괴', `${why} 끝에 단전이 깨졌다.`);
  P.events.push(`${P.age}세에 주화입마로 단전이 깨져 ${was}의 무공을 잃었다`);
  return true;
}
LIFE.crippleByQi = crippleByQi;
function die(P, cause, kind) { if (!P.alive) return; if (LIFE.AF && LIFE.AF.save(P, kind, cause)) return; /* 대환단·간직한 공청석유 */ if (LIFE.T && LIFE.T.save(P, kind, cause)) { if (['combat', 'sick', 'disaster'].includes(kind)) rememberLifeTrial(P); return; } P.alive = false; P.cause = cause; P.causeKind = kind || ''; }

// ---------- 명성 ----------
function addFame(P, base, kind = 'fame') {
  if (!base) return;
  const key = kind === 'infamy' ? 'infamy' : 'fame', cur = P[key];
  const lvR = Math.max(P.realm, P.career ? [0, 1, 2, 3, 3, 4][P.rung] || 0 : 0);
  let add;
  if (Math.abs(base) >= 1000) add = base;
  else if (base < 0) add = base * 10;
  else add = (base * FAME_K[lvR] + cur * 0.06) * Math.max(0, 1 - cur / FAME_END[lvR]);
  if (P.flags.hidden) add *= 0.1;
  if (key === 'fame' && add > 0 && LIFE.TF) add *= LIFE.TF.mul(P, '명성 증가'); // 겸손 ×0.8, 은둔 기질 ×0.5
  const before = stageOf(cur), peak = stageOf(P[key + 'Max'] || 0);
  P[key] = Math.max(0, cur + add); P[key + 'Max'] = Math.max(P[key + 'Max'], P[key]);
  const after = stageOf(P[key]);
  /* 이름이 식었다 다시 오르면 같은 「이른바 소유명성」 글이 세 번 나왔다(2026-12-16 정독). 처음 닿는 단계만 크게 알린다 */
  if (after > before && after <= peak) { if (!(P.flags.fameBackY > P.year - 5)) { P.flags.fameBackY = P.year; say(P, key === 'fame' ? pk(P, ['한동안 잊혔던 내 이름이 다시 사람들 입에 오르내린다.', '식었던 소문이 다시 돈다. 예전 일을 기억하는 사람이 아직 있었다.']) : '잠잠하던 악명이 다시 고개를 들었다.', 'muted'); } }
  else if (after > before) {
    say(P, `${J(key === 'fame' ? '이름' : '악명', '이가')} ${REACH[after]}에 퍼졌다. ${after >= 3 ? '처음 보는 사람도 내 이름을 안다. ' : after === 2 ? '이웃 고을 객잔에서도 내 이야기가 들린다. ' : '장터에서 사람들이 나를 알아본다. '}이른바 ${J('「' + (key === 'fame' ? FAME_NAME : INFAMY_NAME)[after] + '」', '이다')}.`, 'big');
    P.flags.tierUp = true;
    if (key === 'infamy') ruleBreak(P, '명예', '악명이 가문의 이름을 더럽혔다');
    if (after === 4) addAch(P, key === 'fame' ? '명동천하' : '문풍상담');
  }
}
LIFE.fameName = P => { const f = stageOf(P.fame), i = stageOf(P.infamy); return { fame: FAME_NAME[f], infamy: INFAMY_NAME[i], fs: f, is: i }; };
// 이름 하나로 묶기: 어디까지 퍼졌나(범위) · 무엇으로 알려졌나(협명·악명) · 누가 어떻게 보나(정·사·마·관) · 겉과 속(몰래 한 일)
const REACH = ['아는 사람이 없다', '고을', '한 지방', '여러 성', '천하'];
const SIDE_N = { 정: '정파', 사: '사파', 마: '마교', 관: '관부' };
LIFE.renown = function (P) {
  const fs = stageOf(P.fame), is = stageOf(P.infamy), st = Math.max(fs, is);
  const face = st === 0 ? '이름 없음' : fs >= is + 1 ? '협명' : is >= fs + 1 ? '악명' : '협명과 악명이 반반';
  const sides = {};
  for (const [fid, v] of Object.entries(P.rep || {})) { const f = facDef(fid); if (!f || !SIDE_N[f.t] || !v) continue; (sides[f.t] = sides[f.t] || []).push(v); }
  const views = Object.entries(sides).map(([t, l]) => { const v = l.reduce((a, x) => a + x, 0) / l.length; return { t, n: SIDE_N[t], v, word: v >= 40 ? '반긴다' : v >= 12 ? '좋게 본다' : v > -12 ? '눈여겨본다' : v > -40 ? '경계한다' : '이를 간다' }; }).filter(x => Math.abs(x.v) >= 5 || st >= 2).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
  const where = st === 0 ? '' : st === 1 ? (placeName(P.home) || '고향') + ' 언저리' : st === 2 ? `${P.region || '한 지방'} 일대` : st === 3 ? '여러 성' : '천하';
  const masked = (P.shade || 0) > 0, unmasked = !!P.flags.unmasked;
  let line = st === 0 ? '아직 내 이름을 아는 사람은 없다.' : `${where}에서 ${P.epithet ? J('「' + P.epithet + '」', '으로') : '이름이'} ${face === '악명' ? '두려움을 산다' : face === '협명' ? '알려졌다' : '오르내린다'}.`;
  if (views.length) line += ' ' + views.slice(0, 3).map(x => `${J(x.n, '은는')} ${x.word}`).join(', ') + '.';
  if (masked) line += ' 뒤로 한 일은 아직 아무도 모른다.'; else if (unmasked) line += ' 숨겨 온 일이 드러난 뒤로 보는 눈이 달라졌다.';
  return { st, reach: REACH[st], face, views, where, masked, line, fameN: FAME_NAME[fs], infamyN: INFAMY_NAME[is] };
};
// 이 사람이 나를 어떻게 아는가(T53, 2026-12-08). 싸움 상대가 알아보는 말, 사람들이 부르는 별호, 별호가 협명·악명 어느 쪽으로 가는지가 모두 여기(renown 하나)에서 나온다.
//  st·reach·face: 이름이 퍼진 범위와 협명·악명, rep: 그 사람 세력(없으면 그 진영)이 나를 보는 값, name: 그 사람 진영이 부르는 별호(engine/epithet.js nameFor)
LIFE.seenAs = function (P, n) {
  const R = LIFE.renown(P), nf = n && n.fid ? facDef(n.fid) : null, side = nf ? nf.t : n && n.t ? n.t : null;
  const v = R.views.find(x => x.t === side), rep = nf ? (P.rep[nf.id] || 0) : v ? v.v : 0;
  return { st: R.st, reach: R.reach, face: R.face, rep, hate: rep <= -20, fond: rep >= 20, name: LIFE.EP ? LIFE.EP.nameForN(P, n) : P.epithet };
};
const EP_WORD = /^(의지|정교|반응|지략|풍모|성품|근골|오성|심성|기연|학식|순발|유연|위압|정신력|수읽기|의사|의자|의술|지도|도사|사자|사지|기사|광대|설사|도장|철도|청소|홍수)$/;
function makeEpithet(P, src) {
  if (LIFE.EP) return LIFE.EP.make(P, src); // 여러 별호·진영별 이름·계승(engine/epithet.js)
  const E = G.EPITHET; if (!E) return;
  const m = mainArt(P), kind = m ? (E.kind[m.def.k] ? m.def.k : '검') : null;
  // '신검·신권·신창'은 절정 위의 사람에게만(삼류에게 신검은 비웃음이다)
  const kw = kind ? E.kind[kind].filter(w => P.realm >= 4 || !/^신/.test(w)) : [], core = kind ? pk(P, kw.length ? kw : E.kind[kind]) : pk(P, ['객', '자', '랑']);
  let front;
  if (P.infamy > P.fame) front = pk(P, E.deed.살생많음);
  else if ((P.deeds.협행 || 0) >= 3) front = pk(P, E.deed.협행);
  else front = pk(P, ['청풍', '백룡', '무영', '추혼', '일섬', '철', '운중', '낙화', '비천', '광', '설', '청', '홍']);
  // 대협·마왕은 초절정, 존·마존은 화경 위의 사람에게만 붙는다. 이름만 퍼졌다고 존이 되지 않는다
  const tier = Math.min(Math.max(stageOf(P.fame), stageOf(P.infamy)), P.realm >= 6 ? 4 : P.realm >= 5 ? 3 : 2);
  const tail = P.infamy > P.fame ? ['', '', '마', '마왕', '마존'][tier] : ['', '', '협', '대협', '존'][tier];
  let ep = front + core + (tail || '');
  // 낱말과 겹치는 별호(의지·정교 같은 능력 이름, 흔한 말)나 남이 쓰는 별호는 다시 짓는다(2026-12-03 QA: 「의지」라는 별호)
  for (let k = 0; k < 8 && (EP_WORD.test(ep) || (tail && front.includes(tail[0]) && ep === front + core + tail) || (tail && ep.indexOf(tail[0]) < ep.length - tail.length) || (P.bonds || []).some(b => b.epithet === ep && b.alive !== false)); k++) ep = (P.infamy > P.fame ? pk(P, E.deed.살생많음) : pk(P, ['청풍', '백룡', '무영', '추혼', '일섬', '철', '운중', '낙화', '비천', '광', '설', '청', '홍'])) + (kind ? pk(P, E.kind[kind]) : pk(P, ['객', '자', '랑'])) + (tail || '');
  const old = P.epithet; P.epithet = ep;
  say(P, old ? `별호가 「${old}」에서 ${J('「' + P.epithet + '」', '으로')} 바뀌었다.` : `사람들이 나를 ${J('「' + P.epithet + '」', '이라')} 부르기 시작했다.`, 'big');
  addAch(P, '별호');
}

// ---------- 인연 ----------
// 특성의 bond: rate는 호감이 쌓이는 속도, start는 처음 만날 때 호감(9-26)
// 2026-12-15 특성 감사: bond{when}의 조건을 버려 오만(적대 인연 ×2)이 모든 사람과 두 배 빨리 친해졌다. 조건이 붙은 것은 그 자리에서만 쓴다
function bondRate(P, when) { return fxAll(P, 'bond').reduce((x, b) => x * ((b.when || null) === (when || null) ? (b.rate || 1) : 1), 1); }
function meet(P, n, rel) {
  // 맞수는 처음 붙어서 승부가 나지 않은 사람이다(2026-12-09 사용자: 지금은 대충 맞수인가). 크게 이기거나 진 상대, 겨뤄 보지도 않은 사람은 아는 사람으로 남는다
  if(rel==='맞수'&&n.rels?.some(r=>['수하','제자'].includes(r)))rel='아는 사람';
  if (rel === '맞수' && !n.drawnY && !(n.rels || []).includes('맞수')) rel = '아는 사람';
  if (n.since == null) n.since = P.year;
  if ((rel === '은인' || rel === '은혜 입은 이') && LIFE.V3 && LIFE.V3.debt && !(n.ledger || []).some(x => x.y === P.year && x.cr === (rel === '은인' ? 'them' : 'me'))) LIFE.V3.debt(P, n, rel === '은인' ? 'them' : 'me'); // 은혜는 원장에(설계 3.2)
  const newT = rel === '스승' && n.alive !== false && !(n.rels || []).includes('스승'); // 스승 카드(v3 설계 5.4)
  if (rel === '스승') P.flags.everTaught = P.year; // 스승을 한 번이라도 모신 적이 있다(engine/growk.js 「스승 없는 칼」)
  if (n.id == null) { n.id = (P.nidSeq = (P.nidSeq || 0) + 1); n.bond = (n.bond || 0) + fxAll(P, 'bond').reduce((x, b) => x + (b.start || 0), 0); }
  if (n.age == null) fleshOut(P, n);
  n.log = n.log || [];
  const fresh = !P.bonds.includes(n);
  if (fresh && n.name && !n.saga && !n.legend && !n.family && !n.v2id && n.wp == null && P.bonds.some(b => b.name === n.name && (b.alive === false || (b.org || '') === (n.org || '')))) uniqSectName(P, n); /* 같은 곳에 같은 이름 둘(2026-12-09 QA). 죽은 사람의 이름은 어디서 온 새 사람에게도 주지 않는다(2026-12-21: 죽은 동료 옥허와 같은 이름의 새 사매 옥허) */
  if (fresh) P.bonds.push(n);
  if (fresh && LIFE.SOC) LIFE.SOC.howMet(P, n, rel); // 어떻게 만났나(engine/society.js)
  if (rel === '스승' && !n.rels.includes('스승')) liftMaster(P, n, fresh);
  // 서로 어긋나는 사이는 함께 두지 않는다(2026-12-09 QA: 원수이면서 수하인 자가 죽이러 오고, 원수가 된 사부가 비전을 짚어 주고, 은인이면서 원수). 원수가 되면 가까운 사이는 옛 사이가 되고, 무릎 꿇거나 은혜로 묶이면 원한은 풀린 것으로 친다
  if (rel === '원수') n.rels = n.rels.map(r => r === '스승' ? '옛 스승' : r === '정인' ? '헤어진 사람' : r).filter(r => !['수하', '은인', '벗', '의형제', '은혜 입은 이'].includes(r));
  else if (['수하', '스승', '은인', '벗', '의형제', '정인', '제자'].includes(rel) && n.rels.includes('원수')) { n.rels = n.rels.filter(r => r !== '원수'); n.feudEnded = P.year; }
  // 자리 없는 사람이 초절정 이상인 나의 맞수가 되면, 그 경지에 맞는 자리의 사람으로 이어진다(2026-12-09 사용자: 경지에 따른 맞수가 직책까지 자연스럽게)
  if (rel === '맞수' && P.realm >= 5 && (n.realm || 0) >= 5 && !n.seatLv && !n.org && !n.saga && !n.legend) { const s = rivalSeat(P, n.realm); if (s && s.lv <= n.realm) { n.role = `${s.f.n}의 ${s.seat}`; n.org = s.f.n; n.fid = s.f.id; n.seatLv = s.lv; } }
  if(['수하','제자'].includes(rel)&&n.rels.includes('맞수')){n.formerRival=P.year;n.rels=n.rels.filter(r=>r!=='맞수');}
  if (rel && !n.rels.includes(rel)) n.rels.push(rel);
  if (n.fid == null && n.org) n.fid = facIdByName(P, n.org);
  // 사문 안에서 사형제·사문 어른으로 만난 사람은 그 문파 사람이다(2026-12-14: 소속 없이 다녀 그림이 일반 도사로 나왔다)
  if (n.fid == null && !n.org && P.member && !n.family) { const f = facDef(P.member.fid), kin = ['사형', '사저', '사제', '사매', '사문 어른'].includes(rel) && f && ['sect', 'clan'].includes(f.lad) ? f : sectKinFac(P, n, n.role); if (kin) { n.org = kin.n; n.fid = kin.id; } }
  LIFE.CONT?.role(P,n);
  if (newT && P.alive && LIFE.BOARD && LIFE.BOARD.teacherCard) P._tcard = LIFE.BOARD.teacherCard(P, n); // 만난 장면의 첫 줄 뒤에 붙는다(say)
  return n;
}
// 스승은 제자보다 위에 있다. 재능이 빼어날수록 더 높은 사람이 거둔다(처음 만나 스승이 되는 사람만 올린다. 이미 겨뤄 본 사람의 경지는 바꾸지 않는다)
function liftMaster(P, n, fresh) {
  if (!fresh || n.family) return;
  const g = (P.apt.근골 + P.apt.오성) / 2, tal = g >= 85 ? 2 : g >= 72 ? 1 : 0;
  const band = roleBand(n.role), cap = Math.min(7, (band ? band[1] : 7) + tal);
  const want = Math.min(cap, P.realm + 1 + tal);
  if ((n.realm || 0) < want) n.realm = want;
}
function findKnown(P, pred) { const l = P.bonds.filter(n => n.alive && (!LIFE.V3 || LIFE.V3.canCast(P, n, { speak: false })) && pred(n)); /* 배역 관문: 행방불명·이야기 속 사람은 다시 부르지 않는다 */ return l.length ? pk(P, l) : null; }

// ---------- 생업 ----------
const careerDef = id => G.CAREERS.find(c => c.id === id);
function careerFrame(c) { return G.CAREER_FRAMES[c.frame]; }
function careerCap(P, c) {
  const [a, b] = c.st; let cap = baseOf(P, a) * 4 + baseOf(P, b) * 2;
  for (const x of fxAll(P, 'career')) for (const [k, v] of Object.entries(x)) if (careerIs(k, c)) cap += (careerV(v) - 1) * 300;
  return Math.min(1000, cap);
}
function careerApt(P, c) { let m = LIFE.TF ? LIFE.TF.mul(P, '생업') : 1; for (const x of fxAll(P, 'career')) for (const [k, v] of Object.entries(x)) if (careerIs(k, c)) m *= careerV(v); return m; }
// 특성의 생업 이름은 줄인 말이 섞여 있다(2026-12-15 특성 감사: 「기예」「학자」「표행」이 어느 생업에도 닿지 않았다)
// 특성의 event[이름]은 사건 이름이 아니라 「그런 일」을 가리킨다. 이름이 정확히 같은 사건이 드물어(21개 중 16개가 0건) 이름·본문의 낱말로 찾는다
const EVENT_RE = {
  '채양 노림': /채음|채양|정기를 빨|음양을 탐/, '채음 노림': /채음|채양|정기를 빨|음양을 탐/,
  '구애': /구애|청혼|혼담|연모|마음을 고백|중매/, '납치': /납치|보쌈|끌고 가려/,
  '요괴 의심': /요괴|요물|늙지 않는|귀신 들린/, '절벽 동굴': /동굴|절벽 아래|비동|석실/,
  '곁사람 죽음': /부고|장례|문상|숨을 거두|세상을 떠났/, '재난': /홍수|가뭄|지진|큰불|역병|산사태|메뚜기|흉년/,
  '홍안지기': /홍안|연정|정인|마음이 기울/, '치정 원한': /치정|정부|샘을 내|질투/,
  '가족 죽음': /부고|상을 당|장례|상복/, '관부 경계': /관부의 눈|관아에 불려|포두가 찾아|금의위|관에서 사람을/,
  '원수': /원수|복수|설욕/, '귀인': /귀인|은인|뜻밖의 도움/,
  '작은 불행': /소매치기|도둑|잃어버|넘어져|발목을 삐/, '출생의 비밀': /출생|친부|친모|혈통|핏줄의 비밀/,
  '귀신': /귀신|원혼|흉가|도깨비/, '배신 유혹': /배신|매수|뇌물|밀고|돌아서라는/,
  '무리한 결투': /결투|도전장|생사결|비무를 청/, '위험한 탐색': /폐허|금지된|흉가|동굴|옛 무덤|고분/,
};
const CAREER_ALIAS = { 기예: ['artist', 'troupe'], 학자: ['scholar'], 표행: ['merchant', 'hunter', 'herb'] };
LIFE.EVENT_RE = EVENT_RE; LIFE.careerIs = (k, c) => careerIs(k, c);
function careerIs(k, c) { return k === c.n || k === c.full || k === c.id || (CAREER_ALIAS[k] || []).includes(c.id); }
// 생업 배율: { 상인: { mul: 1.1 } }와 { merchant: 1.3 }(data/traits_more.js) 둘 다 읽는다. 앞의 것만 읽혀 뒤의 것이 효과가 없었다
function careerV(v) { return typeof v === 'number' ? v : (v && v.mul) || 1; }
function setCareer(P, id, how) {
  const c = careerDef(id); if (!c) return;
  if (id === 'scholar' && LIFE.TF && LIFE.TF.banned(P, '학자')) return; // 문맹: 학자 생업 불가
  if (P.career && P.career !== id) {
    const near = (careerDef(P.career).near || []).includes(id) || (c.near || []).includes(P.career);
    if (near) P.skill[id] = Math.max(P.skill[id] || 0, (P.skill[P.career] || 0) / 2);
  }
  P.career = id; P.rung = P.flags['rung_' + id] || 0;
  if(id==='military'&&LIFE.CONT)LIFE.CONT.militaryYear(P);
  say(P, `${how || ''}${J(c.lad[P.rung], '으로')} ${c.n} 일을 시작했다.`, 'path');
}

// ---------- 세력 ----------
const facDef = id => G.FACTIONS.find(f => f.id === id);
// 세력이 ladTop(이름 하나나 목록)을 가지면 사다리 끝자리 이름만 그것으로 바꿔 보인다(ver 2: 사도련은 방 사다리를 쓰되 위 두 자리는 「부련주·련주」). 자리 수와 분기는 그대로다
G.LADDER_OF = f => { const l = f && G.LADDERS[f.lad]; if (!l || !f.ladTop) return l; if (f._ladBase !== l) { f._ladBase = l; const t = [].concat(f.ladTop); f._ladTopL = l.slice(0, -t.length).concat(t); } return f._ladTopL; };
function ladderOf(f) { return G.LADDER_OF(f) || G.LADDERS.sect; }
function accessGrade(P) {
  const m = P.member; if (!m) return 0;
  const f = facDef(m.fid), lad = ladderOf(f), name = lad[m.rank];
  if (m.kind === '속가') return 1; if (m.kind === '객경') return 2;
  if (G.ART_ACCESS[name]) return gIdx(G.ART_ACCESS[name]);
  if (m.disc && G.ART_ACCESS[m.disc]) return gIdx(G.ART_ACCESS[m.disc]);
  return clamp(Math.floor(m.rank / (lad.length - 1) * 5.4), 0, 5);
}
// 제자 신분의 높낮이(나무위키 '사형제 명칭' 기준): 외문·입문 < 평·삼대 < 내문 < 진산 < 친전·직전 < 대제자. 속가제자는 따로 간다
const DISC_LV = { 외문제자: 0, 입문제자: 0, 삼대제자: 0, 평제자: 1, 내문제자: 2, 진산제자: 3, 친전제자: 4, 직전제자: 4, 대제자: 5, 속가제자: 99 };
const discUp = (m, d) => { if (d && (DISC_LV[d] ?? 0) > (DISC_LV[m.disc] ?? -1)) { m.disc = d; return true; } return false; };
// 칭호는 배분(일대·이대·삼대제자)이고, 진산·내문·친전 같은 신분은 따로 본다(2026-12-03 사용자: 삼대·이대·일대제자를 쓰고 싶다, 진산과는 별개다)
const GEN_NAME = ['', '일대제자', '이대제자', '삼대제자'];
// 배분은 m.gen만 본다. 신분(친전·진산)으로 배분을 짐작하지 않는다(2026-12-16: 친전제자 신분만으로 일대제자 칭호가 붙었다)
const genOf = m => m.gen || 3;
LIFE.genOf = genOf;
// 사문 안에서 부르는 말(2026-12-09 사용자: 스무 살에 마흔여섯 사형, 사고·사저·태사조·도호). up = 그가 나보다 몇 대 위인가.
// 같은 대는 들어온 순서(older): 사형·사저·사제·사매. 한 대 위는 사부보다 먼저 든 이가 사백, 뒤에 든 이가 사숙, 여자는 사고. 두 대 위는 사조, 세 대 위는 태사조.
// 한 대 아래는 사질. 도가·불가의 이름(○○자·○○ 진인·○○ 대사)은 이름 자체가 부르는 말이라 그대로 둔다
function sectCall(P, n, up, older) {
  if (up >= 3) return '태사조'; if (up === 2) return n.sex === 'f' ? '사조모' : '사조';
  if (up === 1) { if (n.sex === 'f') return '사고'; const teachers=relPeople(P,['스승']),T=teachers.find(n=>!LIFE.CONT||LIFE.CONT.contact(P,n)==='visit')||teachers.find(n=>LIFE.CONT?.contact(P,n)==='letter'); return T && T.age != null && n.age != null && n.age > T.age ? '사백' : '사숙'; }
  if (up <= -1) return n.sex === 'f' ? '사질녀' : '사질';
  return older ? (n.sex === 'f' ? '사저' : '사형') : (n.sex === 'f' ? '사매' : '사제');
}
// 그 사람이 나를 부르는 말(한 대 위 어른이 나를 부를 때는 이름이나 「자네」)
const sectCallMe = (P, up, older) => up >= 1 ? '' : up <= -1 ? (P.sex === 'f' ? '사고' : '사숙') : older ? (P.sex === 'f' ? '사매' : '사제') : (P.sex === 'f' ? '사저' : '사형');
// 도가·불가 문파의 이름: 입문하면 도호·법명을 받는다(data/names.js RENAME_ON_JOIN). 어른은 도호에 진인·도장, 법명에 대사를 붙여 부른다
// 같은 대는 법명·도호 첫 글자(배분자)를 함께 쓴다: 청자배·명자배, 현자배·공자배(2026-12-09 사용자). gen = 몇 대 제자인가(0 장문·장로 대, 1 일대, 2 이대, 3 삼대).
// 배분자 줄은 문파마다 정해져 있다(문파 id로 고른 출발점에서 차례로)
const GEN_CHARS = { 불: ['현', '공', '원', '혜', '법', '각', '정', '지', '무', '담'], 도: ['청', '명', '현', '운', '허', '진', '송', '학', '옥', '태'] };
function sectGenChar(f, gen) { const a = GEN_CHARS[f.rel]; if (!a || gen == null) return null; let h = 0; for (const c of String(f.id)) h = (h * 31 + c.charCodeAt(0)) % 997; return a[(h + Math.max(0, gen)) % a.length]; }
function religiousName(P, f, elder, gen) {
  const NS = G.NAME_STYLE, g = sectGenChar(f, gen);
  const second = f.rel === '불' ? NS.monk.second : NS.taoist.second;
  // 배분자가 없을 때 고른 첫 글자와 둘째 글자가 같은 이름(「일일 진인」)은 짓지 않는다(2026-12-15 QA)
  const first = g || pk(P, f.rel === '불' ? NS.monk.dharma : NS.taoist.dao);
  // 같은 배분에서는 이미 쓴 둘째 글자(살았든 죽었든, 내 도호 포함)를 피한다(2026-12-20 출신별 정독: 화산 한 생에 옥운·옥화·옥학이 둘씩 셋씩)
  const wgN = P.world && P.world.wg && P.world.wg.people ? Object.values(P.world.wg.people).filter(p => p && !p.dead && (!f || !f.id || p.fid === f.id)).map(p => p.n).filter(Boolean) : []; // 세계 층 명부의 같은 문파 사람과도 겹치지 않게(2026-12-21 회귀: 죽은 아내 옥일과 같은 이름의 세계 사람 옥일이 칼을 들고 왔다)
  const used = new Set((P.bonds || []).map(b => String(b.name || '')).concat(P.dharma ? [P.dharma] : [], wgN.map(String)).filter(x => x.charAt(0) === first).map(x => x.charAt(1)));
  const free = second.filter(c => c !== first && !used.has(c) && !reservedName(first + c) && !reservedName(first + c + ' 대사'));
  let s2 = pk(P, free.length ? free : second.filter(c => c !== first));
  if (f.rel === '불') return first + s2 + (elder ? ' 대사' : '');
  if (f.rel === '도') { const b = first + s2; return elder ? b + pk(P, [' 진인', ' 도장', '자']) : b; }
  return null;
}
// 같은 사문 사람(2026-12-14 사용자: 화산에서 도호를 받는 것이 구현이 안 된 듯). 주인공이 사문에 매인 동안 만나는 사형제·같은 반·사숙·장로는 그 문파 사람이다.
// 역할 이름이 말해 준다: 사형제·사숙 같은 사문 호칭, 같은 반·같은 항렬, 몇 대 제자, 계율당·강론하는 장로, 또는 문파 이름이 붙은 자리(「화산파 장로」).
// 남의 사형(「벗의 사형」)·다른 문파·옛 동문은 아니다
const SECT_IN = /사형|사저|사제|사매|사숙|사백|사고|사조|사질|동문|같은 반|같은 항렬|같은 문|일대제자|이대제자|삼대제자|이대 사형|계율당|강론하는 장로|폐관 중인 장로|수련을 맡은|편 장로|집법장로|외당장로|대장로|직전제자/;
function sectKinFac(P, n, role) {
  const m = P.member; if (!m || ['객경', '고용'].includes(m.kind)) return null;
  const f = facDef(m.fid); if (!f || f.lad !== 'sect') return null;
  if (n.fid != null || n.org) return n.fid === f.id || n.org === f.n ? f : null;
  const r = String(role || ''); if (!r || /타 문파|다른 문파|옛 |남의|사파|마교|추격|첩자|자객|습격/.test(r)) return null;
  if (r.startsWith(f.n + ' ') || r.startsWith(f.n + '의 ')) return /손님|사자|객|낭인|상인|장궤|점소이|머슴|하인|시주|신도|구경꾼/.test(r) ? null : f;
  const own = r.match(/([가-힣]+)의 /); if (own && !/^(사문|산문|반|도장|진인|대사|장로|사부|사숙|사백|장문인)$/.test(own[1])) return null; /* 「반의 아이」「송학 도장의 직전제자」는 우리 사람, 「벗의 사형」은 아니다 */
  return SECT_IN.test(r) ? f : null;
}
// 나보다 몇 대 위인가(역할 이름으로). head는 장문인 대, gN은 그 대의 제자
const SECT_UP = [[/태사조/, 3], [/사조/, 2], [/장문|태상/, 'head'], [/장로|원로|호법/, 2], [/교두|사범|사숙|사백|사고|사부|스승|수련을 맡은/, 1], [/사질/, -1], [/일대제자/, 'g1'], [/이대제자|이대 /, 'g2'], [/삼대제자/, 'g3'], [/사대제자/, 'g4']];
// 도호·법명을 받은 주인공의 사문 사람은 저마다 도호·법명으로 부른다. 같은 대는 내 배분자, 한 대 위(사숙·사백·교두)는 그 위 배분자에 진인·도장, 장로는 또 그 위.
// 속가제자, 비구니 아닌 아미 사람, 여자 소림 사람은 속명 그대로다(data/names.js RENAME_ON_JOIN)
function sectKinName(P, n, role) {
  const f = sectKinFac(P, n, role); if (!f) return;
  n.org = f.n; n.fid = f.id;
  const m = P.member, rn = G.RENAME_ON_JOIN && G.RENAME_ON_JOIN[f.id];
  if (!rn || !P.dharma || m.kind !== '정식' || m.disc === '속가제자' || /속가/.test(role || '')) return;
  if (!dharmaSex(f, n)) return;
  if (n.v2id || n.saga || n.legend || n.family) return;
  const my = m.gen || 3, hit = SECT_UP.find(([re]) => re.test(role || '')), u = hit ? hit[1] : 0;
  const gen = u === 'head' ? 0 : typeof u === 'string' ? +u.slice(1) : Math.max(0, my - u);
  const elder = u === 'head' || (typeof u === 'number' && u >= 1);
  n.name = religiousName(P, f, elder, kinGen(P, f, gen)); n.dharmaGen = gen; uniqSectName(P, n);
}
// 장문이 바뀌어 항렬 이름(삼대→이대)이 한 대 올라도 배분자는 사람을 따라간다. 내 도호의 배분자를 기준으로, 지금 대 번호가 가리키는 글자와의 차이만큼 밀어 준다
function kinGen(P, f, gen) {
  const a = GEN_CHARS[f.rel], c = P.dharma && P.dharma[0], my = (P.member && P.member.gen) || 3; if (!a || !c) return gen;
  const i = a.indexOf(c), j = a.indexOf(sectGenChar(f, my)); return i < 0 || j < 0 ? gen : gen + (i - j + a.length) % a.length;
}
// 소림은 비구, 아미는 비구니만 법명을 받는다. 그 밖의 사람은 속명 그대로다(data/names.js RENAME_ON_JOIN)
const dharmaSex = (f, n) => !(f.id === 'shaolin' && n.sex === 'f') && !(f.id === 'emei' && n.sex !== 'f');
LIFE.sectKinName = sectKinName; LIFE.kinGen = kinGen;
LIFE.sectGenChar = sectGenChar;
LIFE.sectCall = sectCall; LIFE.sectCallMe = sectCallMe; LIFE.religiousName = religiousName;
function discName(P) { const m = P.member; if (!m || !m.disc || m.disc === '속가제자') return null; const f = facDef(m.fid); return f && f.lad === 'sect' && m.rank < 4 ? m.disc : null; }
LIFE.discName = discName;
function rankName(P) { const m = P.member; if (!m) return null; const f = facDef(m.fid); if (m.instHead && LIFE.ORG) { const x = LIFE.ORG.insts(f).find(y => y.id === m.instHead); if (x) return `${x.n} ${x.head}`; } // 26단계: 기관을 맡으면 그 기관의 수장으로 불린다
 const lad = ladderOf(f); if (P.age < 15 && !m.rank && (f.lad === 'gang' || f.lad === 'bandit')) return '꼬마'; /* 뒷골목·산채에서 크는 아이를 방도·졸개로 부르지 않는다(v3-left: 「현 흑수방 방도」 칩) */ if (m.kind === '속가' || m.disc === '속가제자') return '속가제자'; if (m.kind === '객경') return '객경'; const r = f.lad === 'sect' && m.rank < 4 ? GEN_NAME[genOf(m)] : lad[m.rank]; /* 사다리 1칸 이름이 '직계 자제'라 방계·외성 사람이 그 칸에 오르면 직계로 불리던 것(2026-12-09 사용자: 직계 어쩌구가 반대로 뜬다) */ return f.lad === 'clan' && m.rank <= 1 ? (m.kind === '직계' ? (m.rank ? '직계 자제' : '직계') : m.kind === '고용' ? '외성 무사' : m.rank ? '방계 자제' : '방계') : r; }
LIFE.rankName = rankName;
// 기관 수장 이름 말고 사다리 자리 이름(승급 글·연표용)
function seatName(P) { const m = P.member; if (!m || !m.instHead) return rankName(P); const ih = m.instHead; m.instHead = null; const r = rankName(P); m.instHead = ih; return r; }
// 사파(산채·뒷골목)가 사람을 들이는 까닭(2026-12-08). 그 세력에 아는 사람이 있으면 그가 다리를 놓고, 없으면 악명이나 근래 칼을 쓴 일로 그쪽이 먼저 눈여겨본다.
// 같은 세력의 말은 거절하거나 그르치면 세 해 동안 다시 오지 않는다
function recruitLink(P, f) {
  if ((P.flags.recruitNo || {})[f.id] > P.year - 3) return null;
  const n = (P.bonds || []).find(b => b.alive !== false && (b.fid === f.id || b.org === f.n) && !(b.rels || []).some(r => ['원수', '맞수', '스승'].includes(r)));
  if (n) return { f, n, kind: 'bond', why: `${J(n.name, '이가')} ${f.n}에 있다` };
  if (stageOf(P.infamy || 0) >= 1) return { f, kind: 'infamy', why: '이름이 뒷골목에 돌았다' };
  if (P.fightY >= P.year - 1 && P.realm >= 1 && (P.deeds.승 || 0) + (P.deeds.싸움 || 0) >= 1) return { f, kind: 'seen', why: '근래 칼 쓰는 것을 누가 보았다' };
  return null;
}
function* recruitGo(P, x) {
  const f = x.f, bandit = f.lad === 'bandit';
  let n = x.n;
  if (!n) { n = makeNpc(P, bandit ? `${f.n}의 소두목` : `${f.n}의 거간`, [0, 1]); n.org = f.n; n.fid = f.id; }
  const lead = x.kind === 'bond' ? `${J(n.name, '이가')} 술잔을 내려놓고 목소리를 낮췄다.`
    : x.kind === 'infamy' ? `낯선 사내가 맞은편에 앉았다. ${f.n} 사람이라 했다. 내 이름을 먼저 꺼낸 것은 그쪽이었다.`
    : `낯선 사내가 맞은편에 앉았다. ${f.n} 사람이라 했다. 요전에 내가 칼 쓰는 것을 보았다고 했다.`;
  const offer = bandit ? (x.kind === 'bond' ? '"우리 채에 머릿수가 모자라. 네 몫은 내가 챙겨 주마. 대신 첫 일은 네 손으로 해야 한다."' : '"채주께서 쓸 만한 칼을 찾으시오. 첫 일을 해내면 몫을 나눠 드리리다."')
    : (x.kind === 'bond' ? '"우리 쪽 일 해 볼 생각 없어? 빚 받아 오는 일 하나만 깔끔하게 하면 위에 말해 줄게."' : '"우리 쪽에 사람 하나가 비었소. 맡긴 일 하나만 해내면 자리를 드리리다."');
  const water = bandit && /수적|수로|수채|십팔채|해사|해적/.test(f.n + ' ' + (f.desc || '') + ' ' + (f.kind || ''));
  // 첫 일 자체를 내 행동으로 적는다(2026-12-22 4차 재검수: 괄호 붙은 「첫 일을 받는다 (…)」는 처지 꼴이 입혀지지 않았고, 없는 능력치 「담력」을 귀띔했다)
  const job = water ? '나루에서 짐배를 세운다' : bandit ? '길목에서 짐수레를 세운다' : '노름빚을 받으러 간다';
  const c = yield { ask: `${f.n}에서 온 말`, text: `${lead} ${offer}`, who: n, npc: n, options: [[job, bandit ? '첫 일이다. 근력이 든다. 사파에 발을 들인다' : '첫 일이다. 지략이 든다. 사파에 발을 들인다'], ['거절한다', x.kind === 'bond' ? `${n.name}의 낯이 굳을 것 같다` : '']] };
  if (x.kind !== 'bond') meet(P, n, '아는 사람');
  (P.flags.recruitNo = P.flags.recruitNo || {});
  if (c !== 0) { P.flags.recruitNo[f.id] = P.year; if (x.kind === 'bond') n.bond = (n.bond || 0) - 5; say(P, x.kind === 'bond' ? `${J(n.name, '은는')} 어깨를 으쓱하고 잔을 비웠다. "싫으면 말고."` : '사내는 더 조르지 않고 일어섰다. "마음이 바뀌면 나루터 주막으로 오시오."', 'muted'); return; }
  const ok = check(P, bandit ? '근력' : '지략', 45, P.real / 60).ok;
  if (!ok) { P.flags.recruitNo[f.id] = P.year; say(P, water ? '뱃사공이 삿대를 휘두르며 버텼다. 짐배는 물살을 타고 빠져나갔다. 돌아오니 아무도 말을 걸지 않았다.' : bandit ? '짐수레꾼이 낫을 휘두르며 버텼다. 수레는 길을 빠져나갔다. 돌아오니 아무도 말을 걸지 않았다.' : '빚쟁이는 문을 걸어 잠그고 나오지 않았다. 빈손으로 돌아오자 거간이 혀를 찼다. "다음에 봅시다."', 'ng'); return; }
  say(P, water ? '사공은 짐을 두고 물로 뛰어들었다. 소금 섬을 싣고 수채로 돌아갔다.' : bandit ? '수레꾼은 짐을 두고 달아났다. 비단 두 필을 지고 산채로 돌아갔다.' : '사흘을 문 앞에 지켜 앉았다. 빚쟁이가 결국 은자를 내놓았다.', 'ok');
  join(P, f.id, `${n.name}의 말대로 첫 일을 해내고 `, 0, null, '고용'); P.align = clamp(P.align - 10, -100, 100);
}
// 방회·녹림·수채에는 문파식 스승이 없다. 방의 교두나 형님이 새로 든 사람을 맡아 기초 권각과 병기술을 가르친다(v3 설계 5.4).
// 2026-12-15 감사: 흑수방 출신 여덟 생 가운데 셋이 스물이 되도록 스승도 무공도 없이 삼류에도 못 들었다(흑수방에는 세력 무공이 없다).
// 입방할 때(join)와, 방에서 태어난 아이가 열한 살이 될 때(engine/sapa.js 해마다) 부른다. 한 생에 한 번
function roughTeacher(P, f) {
  f = f || (P.member && facDef(P.member.fid));
  const rough = !!f && ['gang', 'bandit'].includes(f.lad) && !!P.member && P.member.kind !== '객경';
  if (!rough || P.age < 11 || P.flags.roughT) return rough;
  // 다른 데서 맺은 스승이 살아 있으면 그 스승이 가르친다. 그 스승이 죽거나 떠나면 그때 방의 교두·형님이 맡는다(2026-12-15 정독: 표국 국주가 죽은 뒤 흑수방 아이를 가르칠 사람이 없었다)
  if (relPeople(P, ['스승']).some(n => n.alive !== false && !n.gone)) { if (!P.arts.some(a => (a.def.roles || [a.def.role]).includes('공격'))) roughBasic(P, f); return rough; }
  P.flags.roughT = P.year;
  {
    const t = makeNpc(P, f.lad === 'gang' ? pk(P, ['방의 교두', '형님']) : '산채의 두령', [0, 1], { band: [1, 3] }); t.fid = f.id; t.org = f.n;
    meet(P, t, '스승'); t.bond = 10;
    say(P, f.lad === 'gang' ? `${f.n}의 ${t.role} ${J(t.name, '이가')} 방의 아이들을 맡았다. 새벽마다 부두 창고 뒤에서 주먹 쥐는 법과 칼자루 잡는 법부터 가르쳤다. 가르치는 말보다 손이 먼저 나가는 사람이었다.`
      : `${f.n}의 ${t.role} ${J(t.name, '이가')} 새로 든 이들을 맡았다. 산채 마당에서 도끼와 몽둥이 쥐는 법부터 가르쳤다. 배우다 다치는 것도 배움이라고 했다.`, 'bond');
    relHook(P, t, '스승');
  }
  if (!P.arts.some(a => (a.def.roles || [a.def.role]).includes('공격'))) roughBasic(P, f);
  return rough;
}
// 세력 무공이 없으면 누구나 배우는 기초 권각·병기술 하나
function roughBasic(P, f) {
  const pool = (f.lad === 'gang' ? ['태조장권', '장권', '개산도법', '태조곤법'] : ['개산도법', '태조곤법', '육합창']).map(n => G.ARTS.find(x => x.n === n)).filter(d => d && !P.arts.some(x => x.def.n === d.n));
  if (pool.length) learn(P, pk(P, pool), `${f.n}의 형님들 틈에서 몸으로 배웠다`);
}
LIFE.roughTeacher = roughTeacher;
function join(P, fid, how, rank = 0, disc, kind) {
  const f = facDef(fid); if (!f) return;
  // 24단계: 사문과 은원. 매인 몸(정식 제자·직계·방계·교도)은 파문당하지 않고서는 다른 데로 가지 않는다. 등지기로 한 경우(P._betray)만 떠나고, 배신자 낙인과 추격이 따른다
  const bound = P.member && !['속가', '고용', '객경'].includes(P.member.kind) && ['sect', 'clan', 'demon', 'league', 'shadow', 'assassin'].includes((facDef(P.member.fid) || {}).lad);
  if (P.member && P.member.fid !== fid && bound && !P._betray) { say(P, `${facDef(P.member.fid).n}의 사람으로서 ${f.n}의 문을 두드릴 수는 없었다. 사문을 등지지 않고는 갈 수 없는 길이다.`, 'muted'); return; }
  if (shutOut(P, fid)) { say(P, `${J(f.n, '은는')} 한번 내친 사람을 다시 들이지 않는다.`, 'muted'); return; }
  if (P.force && !P._betray && kind !== '객경') { say(P, `${J(P.force.name, '을를')} 이끄는 몸으로 남의 문하에 들 수는 없었다.`, 'muted'); return; }
  // 정파는 사문을 등진 자·정사를 오간 자·무림공적을 받지 않는다
  if (f.t === '정' && (P.flags.gongjeok || (P.flags.turncoat && P.year - P.flags.turncoat < 20) || (P.flags.apostate && P.year - P.flags.apostate.y < 15))) { say(P, `${J(f.n, '은는')} 사문을 등지거나 정사를 오간 자를 받지 않는다.`, 'muted'); return; }
  if (P.member && P.member.fid !== fid) { const old = facDef(P.member.fid), nf = f;
    if (bound) { P.flags.apostate = { fid: old.id, y: P.year }; repAdd(P, old.id, -60); if (LIFE.TI) LIFE.TI.fallout(P, 'apostate', old.id); say(P, `${J(old.n, '을를')} 등졌다. ${old.n}에서는 이제 나를 배신자라 부른다. 사문의 무공을 들고 나간 자를 그냥 두지 않을 것이다.`, 'big'); P.events.push(`${P.age}세에 ${J(old.n, '을를')} 등졌다`);
      if (LIFE.V) { const hunter = makeNpc(P, `${old.n}의 추격자`, [0, 1], { band: [Math.max(1, P.realm - 1), Math.min(6, P.realm + 1)] }); hunter.org = old.n; hunter.fid = old.id; addHook(P, { k: '사문의 추격', n: hunter, due: P.year + 1 + Math.floor(P.R() * 3), why: `${J(old.n, '을를')} 등진 일`, u: { fid: old.id } }); } }
    else say(P, `${J(old.n, '을를')} 떠났다.`);
    if (old && old.t !== nf.t && [old.t, nf.t].includes('정')) { P.flags.turncoat = P.year; P.flags.turncoatFrom = old.id; if (LIFE.TI && !bound) LIFE.TI.fallout(P, 'turncoat', old.id); for (const x of G.FACTIONS) if (x.t === '정') repAdd(P, x.id, -25); say(P, `정사의 경계를 넘었다. ${nf.t === '정' ? '사·마의 옛 동료들은 나를 버린 자라 부르고, 새 동료들은 아직 나를 믿지 않는다.' : '정파는 나를 변절자라 부른다. 새로 몸담은 곳도 한동안 나를 지켜볼 것이다.'}`, 'ng'); rank = 0; } }
  P._betray = false;
  /* 소림사는 여자를, 아미파는 남자를 산문 안 제자로 들이지 않는다. 그 몸으로 받아들여지면 속가제자다(2026-12-16 정독: 여자아이가 소림사 삼대제자로 들어가 십팔나한 심사까지) */
  if (!kind && ((fid === 'shaolin' && P.sex === 'f') || (fid === 'emei' && P.sex !== 'f'))) { kind = '속가'; disc = '속가제자'; }
  P.member = { fid, rank, disc: disc || (f.lad === 'sect' ? (rank >= 3 ? '진산제자' : rank >= 2 ? '내문제자' : '입문제자') : null), since: P.year, gen: f.lad === 'sect' ? 3 : undefined, kind: kind || (f.lad === 'sect' ? '정식' : f.lad === 'clan' && P.origin && P.origin.f === fid ? '방계' : '고용') }; /* 남의 세가에는 피가 다르니 방계가 아니라 외성 무사로 든다(2026-12-03) */
  if (f.at && G.PLACES2[f.at]) moveTo(P, f.at);
  say(P, `${how || ''}<b>${f.n}</b>의 ${J(rankName(P), '이가')} 되었다.`, 'big');
  P.events.push(`${P.age}세에 ${f.n}에 들었다`);
  if (LIFE.W && P.flags.quiet) LIFE.W.leaveQuiet(P);
  P.flags.ronin = false;
  // 군적에 이름이 있는 채로 산채·흑도에 들 수는 없다(2026-12-02 QA): 군영을 버리고 온 것이다
  if (P.career === 'military' && ['bandit', 'info', 'assassin'].includes(f.lad)) { say(P, '군적에서 이름을 지우고 왔다. 관에서는 이제 나를 탈영병으로 친다.', 'ng'); P.career = null; P.flags.deserter = P.year; }
  const rn = G.RENAME_ON_JOIN && G.RENAME_ON_JOIN[fid];
  // 불문은 법명, 도가 문파는 도호를 받는다. 속가제자·객경은 본명 그대로(2026-12-09 사용자: 도호를 쓰는 문화도 있다)
  if (rn && P.age < 30 && !P.dharma && !['속가', '객경', '고용'].includes(P.member.kind) && (rn === 'taoist' || (rn === 'monk' && (fid === 'shaolin' ? P.sex === 'm' : P.sex === 'f')))) { const g = P.member.gen || 3, gc = sectGenChar(f, g), nm = religiousName(P, f, false, g); say(P, `${GEN_NAME[g]}의 배분자는 「${gc}」. ${J(gc + '자배', '이라')} 부른다. ${rn === 'monk' ? '법명' : '도호'} 「${nm}」${J(nm, '을를').slice(String(nm).length)} 받았다.${rn === 'taoist' ? ' 산 안에서는 이제 이 이름으로 불린다.' : ''}`); P.dharma = nm; }
  if (LIFE.SOC) LIFE.SOC.joinRep(P, fid); else repAdd(P, fid, 30); // 입문 +20(동맹에 번짐), 숙적 −30에서 시작
  // 19단계 2-4: 열여섯 아래에 문파·세가에 들면 체질 검사
  if (LIFE.T) LIFE.T.bodyExam(P, f);
  // 19단계 2-5: 집안이 사문 안에 있거나 큰 재목이면 장로·장문인급의 직전제자
  let cls = LIFE.T && ['sect', 'clan'].includes(f.lad) && !['객경', '속가', '고용'].includes(P.member.kind) ? LIFE.T.assessClass(P, f) : null;
  // 입문하면 삼대제자 단체 수련부터. 심사에서 빼어났던 아이는 장로의 눈에 들었다는 흔적만 남고, 친전제자는 나중에 따로 거두어진다
  const eyed = cls === '갑' && f.lad === 'sect'; if (eyed) { cls = '을'; P.member.noticed = true; }
  if (cls) { P.member.cls = cls; say(P, [cls === '갑' ? `입문 심사에서 ${LIFE.T.CLASS_NAME[cls]}에 들었다.` : `입문 심사 끝에 ${cls === '을' ? '당주 문하' : '외문'}에 배정되었다.`, eyed && '시험장 위 정자에서 장로 하나가 내 이름을 물었다고 했다.'].filter(Boolean).join(' '), eyed ? 'big' : 'muted'); }
  const direct = cls === '갑' && P.age < 25, mid = cls === '을';
  if ((!relPeople(P, ['스승']).length || direct) && ['sect', 'clan', 'demon', 'beggar'].includes(f.lad) && kind !== '객경') {
    const pr = f.prestige || 1;
    const t = direct ? makeNpc(P, f.lad === 'clan' ? '원로' : (P.R() < 0.25 ? '장문인' : '장로'), [0, 0], { band: [Math.min(4, 2 + pr), Math.min(6, 3 + pr)] })
      : mid ? makeNpc(P, f.lad === 'clan' ? '가문의 무사대주' : '당주', [0, 0], { band: [Math.min(3, 1 + pr), Math.min(4, 2 + pr)] })
      : cls === '병' ? makeNpc(P, f.lad === 'clan' ? '가문의 교두' : '교두', [0, 0], { band: [Math.min(2, pr), Math.min(3, 1 + pr)] })
      : makeNpc(P, f.lad === 'clan' ? '가문의 어른' : f.lad === 'beggar' ? '장로 거지' : '사부', [1, 2]);
    t.org = f.n; t.fid = fid; t.age = (direct ? 55 : 40) + Math.floor(P.R() * 25);
    if ((f.rel === '불' || (f.rel === '도' && f.lad === 'sect')) && dharmaSex(f, t)) t.name = religiousName(P, f, true, f.lad === 'sect' ? (direct ? 0 : 2) : null); /* 도가 문파의 사부는 도호로 부른다(2026-12-09 사용자: 도호를 쓰는 문화) */
    if (cls && f.lad === 'sect') { P.member.disc = LIFE.T.CLASS_DISC[cls]; if (direct) { P.member.gen = 1; const gc = sectGenChar(f, 1); if (gc && P.dharma) P.dharma = gc + P.dharma.slice(1); } } /* 친전이면 일대의 배분자로 */
    meet(P, t, '스승'); t.bond = direct ? 25 : 12;
    say(P, direct ? `${f.n}의 ${t.role} ${J(t.name, '이가')} 나를 친전제자로 거두었다. 사부의 처소에서 함께 지내며 배운다.` : mid ? (f.lad === 'sect' ? `${f.n}의 ${t.role} ${J(t.name, '이가')} 맡은 삼대제자 반에 들었다. 또래 서른 명과 새벽마다 같은 마당에서 같은 초식을 익힌다. 나보다 먼저 든 이는 나이가 어려도 사형·사저라 부른다.` : `${f.n}의 ${t.role} ${J(t.name, '이가')} 사부가 되었다.`) : cls === '병' ? `외문의 ${t.role} ${J(t.name, '이가')} 여러 아이들과 함께 나를 가르친다.` : `사부 ${J(t.name, '이가')} 정해졌다.`, direct ? 'big' : 'bond');
    relHook(P, t, '스승');
  }
  const rough = roughTeacher(P, f);
  // 입문하면 그 자리의 무공 하나(심법 먼저)
  const a = factionArt(P, fid, accessGrade(P)); if (a) learn(P, a, '입문하며 전수받았다');
  else if (rough && !P.arts.some(x => (x.def.roles || [x.def.role]).includes('공격'))) roughBasic(P, f);
  if (P.plan !== '무학 정진' && P.age < 40) P.plan = '무학 정진';
}
function factionAlive(P, fid) { if (!P.world) { const f = facDef(fid); return !f.from || f.from[0] <= P.year; } const f = P.world.F[fid]; return f && f.alive; }
// ---------- 편과 위상 문턱(14단계 2-1) ----------
// 정식·고용 소속이면 그 세력의 성향, 객경·무소속이면 살아온 성향으로 편을 본다
const SIDE_OK = { 정: ['정', '중', '관'], 사: ['사', '중', '암'], 마: ['마', '사', '암'], 암: ['암', '사', '마', '중'], 관: ['관', '정', '중'], 중: ['정', '중', '사', '관'] };
function sideOf(P) {
  const m = P.member, f = m && facDef(m.fid);
  if (f && m.kind !== '객경' && m.kind !== '속가') return f.t;
  if (P.flags.gongjeok) return '사';
  if (P.align <= -30 || P.career === 'thief' || stageOf(P.infamy) > stageOf(P.fame)) return '사';
  if (P.align >= 30) return '정';
  return f ? (f.t === '정' ? '정' : '중') : '중';
}
// 나를 내쳤거나 내가 등진 사문은 다시 나를 들이지 않는다(2026-12-03 QA: 동정십팔채에서 파문당한 지 한 해 만에 그곳에 다시 들어 부채주까지 올랐다)
function shutOut(P, fid) { return fid != null && ((P.flags.shut || []).includes(fid) || P.flags.expelled === fid || !!(P.flags.apostate && P.flags.apostate.fid === fid)); }
function sideOk(P, f) { return !!f && (SIDE_OK[sideOf(P)] || []).includes(f.t) && !shutOut(P, f.id); }
// 객경으로 모실 만한 경지: 위상 1 이류, 2 일류, 3 절정
function guestRealm(f) { return [2, 2, 3, 4][(f && f.prestige) || 1]; }
LIFE.sideOf = sideOf; LIFE.sideOk = sideOk; LIFE.guestRealm = guestRealm;
// 22단계(docs/p22-events.md 1장): 한 세력을 이끄는 사람(문주·내 세력의 주인·맹주·채주).
// 남의 문하 입문·객경 초빙·말단의 잔일은 이런 사람에게 오지 않는다
function isHead(P) { return !!(P.force || P.flags.leagueHead || (P.member && P.flags.leader === P.member.fid) || (P.lot && P.lot.k === '채주')); }
// 무림공적 선포의 뒤끝: 정파 소속이면 파문, 정파 겸직은 거두어 간다
function outlawFallout(P) {
  const m = P.member, f = m && facDef(m.fid);
  if (LIFE.TI) LIFE.TI.fallout(P, 'outlaw', f ? f.id : null);
  if (f && f.t === '정' && councilOust(P, '사문의 이름에 먹칠했다는 말이 돌았다.')) { /* 수장·장로는 자리에서 끌어내린다 */ }
  else if (f && f.t === '정') { say(P, `${f.n}에서 나를 파문했다. 사문의 이름에 먹칠한 자를 둘 수 없다고 했다.`, 'ng'); P.events.push(`${P.age}세에 ${f.n}에서 파문당했다`); P.member = null; P.flags.ronin = true; P.flags.expelled = f.id; (P.flags.shut || (P.flags.shut = [])).push(f.id); if (P.flags.leader === f.id) P.flags.leader = null; }
  if (P.posts) for (const p of P.posts.slice()) { const pf = facDef(p.fid); if (pf && pf.t === '정') { P.posts = P.posts.filter(x => x !== p); if (P.flags.leagueHead === p.fid) P.flags.leagueHead = null; say(P, `${pf.n}에서 ${p.k} 자리를 거두어 갔다.`, 'ng'); } }
}
LIFE.isHead = isHead; LIFE._expel = (P, why) => expel(P, why); LIFE.outlawFallout = outlawFallout;
// 세력을 처음 만나면 무엇인지 한 줄로 알려 준다(14단계 2-4)
const FAC_KIND = { gang: '방회', sect: '문파', clan: '세가', league: '무림 연합', demon: '교단', bandit: '무리', info: '뒷골목 조직', assassin: '살수 조직', shadow: '숨은 조직', guard: '관부의 무력 기관', escort: '표국 연합', beggar: '거지들의 방파' };
const FAC_SIDE = { 정: '정파', 사: '사파', 마: '마도', 암: '암중 세력', 관: '관부', 중: '중립' };
function facIntroText(f) {
  const p = G.PLACES2[f.at], where = p ? `${p.n.startsWith(p.r) ? '' : p.r + ' '}${p.n}` : '강호';
  const kind = f.cat === '연합' ? '연합' : f.lad === 'bandit' && /수로|수채|해사|동정/.test(f.n) ? '수적' : f.lad === 'bandit' ? '도적 무리' : FAC_KIND[f.lad] || '세력';
  // 23단계: 백과사전 말투가 아니라 주인공이 들어 아는 말로. 아이는 어른들에게 들은 말로
  const bat = w => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
  const d = (f.d || '').replace(/\.?$/, '.').replace(/^([^.]*?)(이다|다)?\./, (m0, a, e) => /[다요]$/.test(a) ? a + '.' : e === '다' && (a.charCodeAt(a.length - 1) - 0xAC00) % 28 === 4 ? a + '다고 한다.' : a + (bat(a) ? '이라고' : '라고') + ' 한다.'); // '기른다'는 동사: '기른다고 한다'
  return `${f.n}${bat(f.n) ? '이라면' : '라면'} 들어 본 이름이다. ${where}에 자리 잡은 ${f.t === '암' && kind === '숨은 조직' ? '' : (FAC_SIDE[f.t] || f.t) + ' '}${kind}${bat(kind) && !/[ㄹ]$/.test(kind) && (String(kind).charCodeAt(kind.length - 1) - 0xAC00) % 28 !== 8 ? '으로' : '로'}, ${d}`;
}
function facIntro(P, t) {
  if (!LIFE.FAC_BY_LEN) return;
  const c = P.card; if (!c || (c.intro || 0) >= 2) return;
  P.facSeen = P.facSeen || {};
  for (const f of LIFE.FAC_BY_LEN) {
    if (P.facSeen[f.id] || !t.includes(f.n)) continue;
    P.facSeen[f.id] = P.year;
    /* 제가 태어난 곳·몸담은 곳은 '들어 본 이름'이 아니다(2026-12-09 감사: 천마신교 신단에서 자란 아이에게 「천마신교라면 들어 본 이름이다」) */
    const og = P.origin || {}, home = og.f === f.id || (og.join || []).includes(f.id) || (P.member && P.member.fid === f.id) || (P.flags && P.flags.expelled === f.id) || (P.flags.sectAt && P.flags.sectAt.fid === f.id);
    if (!f.d || home) continue;
    c.intro = (c.intro || 0) + 1; c.lines.push({ t: facIntroText(f), cls: 'intro', m: null });
    if (c.intro >= 2) return;
  }
}
LIFE.facIntroText = facIntroText;

// ---------- 장소 ----------
function moveTo(P, id) {
  if (!G.PLACES2[id]) return;
  if (P.place !== id) { P.movedY = P.year; P.place = id; P.region = regionOf(id); P.regions.add(P.region); if (P.regions.size >= 5) addAch(P, '유랑'); }
}
// 사는 곳을 옮길 때는 한집 식구(배우자, 아직 어린 자식, 함께 사는 부모)가 같이 간다. 길을 떠나는 것(moveTo)과 다르다
// (2026-12-15 관 출신 정독: 태원으로 몸을 피한 뒤 「곁에 함께 사는 식구는 없었다」인데 아내와 딸은 곁에서 사건을 탔다)
function relocate(P, id) {
  const from = P.place; moveTo(P, id); if (P.place === from) return;
  for (const n of P.bonds || []) {
    if (!n || n.alive === false || n.apart || n.captive || n.missing) continue;
    const r = n.rels || [], hh = r.includes('배우자') || (r.includes('자식') && (n.age == null || n.age < 18)) || ((r.includes('아버지') || r.includes('어머니')) && n.home === from);
    if (hh && (n.home == null || n.home === from)) n.home = id;
  }
}
function nearPlace(P, maxD) {
  const me = G.PLACES2[P.place]; if (!me) return P.place;
  const z = G.REGIONS[me.r].zone;
  const l = Object.entries(G.PLACES2).filter(([id, p]) => id !== P.place && p.v > 0 && G.REGIONS[p.r].zone === z && Math.hypot(p.x - me.x, p.y - me.y) <= maxD && ['성', '진', '관문', '산', '물'].includes(p.t));
  return l.length ? pk(P, l)[0] : P.place;
}
const KID_AT = { 들판: '동네 들판', 냇가: '마을 앞 개울', 숲길: '뒷산 숲길', '산 아래': '뒷산 아래', 산길: '뒷산 길', 골목: '동네 골목', 사당: '마을 사당', '강가 마을': '마을 앞 강가', 서원: '동네 서당', 산: '뒷산', 개울: '마을 앞 개울', 마을: '마을 어귀' };
// 「오래전 집을 나간 뒤로 소식이 끊겼다」는 귀향은 근래 얼굴을 본 형제에게 오지 않는다(2026-12-15 정독: 두 해 전 마주 앉아 고민을 들은 형이 소식 끊긴 사람으로 돌아왔다)
const LONG_GONE = new Set(['fm_sib_return']);
LIFE.famFits = (P, t, b) => famFits(P, t, b);
function famFits(P, t, b) {
  if (!LONG_GONE.has(t.id)) return true;
  const last = Math.max(b.lastPhysical ?? -Infinity, b.seenY ?? -Infinity, b.visited ?? -Infinity);
  return last === -Infinity || P.year - last >= 4;
}
function atText(P, seat) {
  const p = G.PLACES2[P.place]; if (!p) return seat || '';
  const reg = p.r, nm = p.n;
  const prefix = p.t === '특수' ? '' : (nm.startsWith(reg) ? '' : reg + ' ');
  if (/^(도시|대도시|성|성안|고을|마을)$/.test(seat || '')) seat = ''; /* 「호북 무창의 도시 관아 앞」처럼 자리 갈래 이름이 글에 새지 않게(2026-12-15 정독) */
  return seat ? `${prefix}${nm}의 ${seat}` : `${prefix}${nm}`;
}

// ---------- 업적 ----------
function addAch(P, n) { if (!P.ach.has(n)) { P.ach.add(n); } }

// ---------- 특성 ----------
// 특성 궁합(12단계 보강): 반대 짝(TRAIT_OPPOSITES), 한 묶음에 하나(TRAIT_EXCLUSIVE), 서로 다른 편(TRAIT_SIDES),
// 같은 이름, 같은 group(지체·맥·하단전·체구·지능 등)은 한 몸에 함께 타고나지 않는다
let TRAIT_OPP = null;
function traitOpp() {
  if (TRAIT_OPP) return TRAIT_OPP;
  const OPP = TRAIT_OPP = new Map(), pair = (a, b) => { if (a === b) return; (OPP.get(a) || OPP.set(a, new Set()).get(a)).add(b); (OPP.get(b) || OPP.set(b, new Set()).get(b)).add(a); };
  for (const [a, b] of G.TRAIT_OPPOSITES || []) pair(a, b);
  for (const g of G.TRAIT_EXCLUSIVE || []) for (const a of g) for (const b of g) pair(a, b);
  for (const [A, B] of G.TRAIT_SIDES || []) for (const a of A) for (const b of B) pair(a, b);
  return OPP;
}
function traitClash(list, t) { const OPP = traitOpp(); return list.some(x => x !== t && (x.n === t.n || (OPP.get(x.n) && OPP.get(x.n).has(t.n)) || (t.group && x.group && t.group === x.group))); }
LIFE.traitClash = traitClash;
// 이미 붙은 특성끼리 부딪히면 앞선 것(고른 것·물려받은 것을 앞에 둔다)을 남기고 뒤의 것을 뺀다
function fixTraitClash(P, prefer = []) {
  const first = P.traits.filter(t => prefer.includes(t.n) || prefer.includes(t.id)), rest = P.traits.filter(t => !first.includes(t));
  const out = [];
  for (const t of first.concat(rest)) if (!traitClash(out, t)) out.push(t);
  const dropped = P.traits.filter(t => !out.includes(t));
  P.traits = out; P.hidden = P.hidden.filter(id => out.some(t => t.id === id));
  return dropped;
}
function rollTraits(P) {
  const o = P.opts;
  const clash = traitClash;
  const out = [];
  // 귀머거리·벙어리는 타고나지 않게 한다(2026-12-16 송진 생 QA: 귀머거리가 늑대 울음·사람 부르는 소리·대화를 다 들었다). 사건 글 대부분이 듣고 말하는 장면이라 글을 바꿔서는 모순이 끝나지 않는다
  const NOT_BORN = new Set(['귀머거리', '벙어리']);
  for (const t of G.TRAITS || []) if (P.R() * 1e7 < t.p * (o.traitMul || (o.traitX2 ? 2 : 1)) && !NOT_BORN.has(t.n) && !clash(out, t)) { if (t.sex === 'f' && P.sex !== 'f') continue; out.push(t); }
  const pool = (G.TRAITS_MINOR || []).slice(); let n = d6(P) % 3 + 1 + d6(P) % 3 + 1, guard = 0;
  while (n > 0 && pool.length && guard++ < 200) { const t = wpick(P, pool, x => x.w || 10); pool.splice(pool.indexOf(t), 1); if (!clash(out, t)) { out.push(t); n--; } }
  P.traits = out;
  P.hidden = o.revealTraits ? [] : out.filter(t => !LIFE.MINOR_IDS.has(t.id)).map(t => t.id);
}
function revealTraits(P, cat) {
  const l = P.traits.filter(t => P.hidden.includes(t.id) && !(t.fx || {}).prodigy && (!cat || t.c === cat)); // 천무지체 같은 재목은 본 사람이 알아본다(engine/talent.js prodRevealYear)
  for (const t of l) { P.hidden = P.hidden.filter(x => x !== t.id); say(P, `타고난 것이 드러났다: <b>${t.n}</b>.`, 'big'); if (t.n === '천무지체') addAch(P, '천무지체'); }
}
LIFE.isHidden = (P, t) => P.hidden.includes(t.id);

// ---------- 출생 ----------
function* birth(P) {
  const o = P.opts;
  // 시작점(8단계): 해금이면 장 제한
  // 해금은 고르는 것이 아니라 그쪽으로 기울이는 것이다(사용자 요청 2026-11-25): 고른 시대에 태어날 확률 60%
  const wantCh = o.chapter && P.R() < 0.6;
  const starts = (G.STARTS || [{ y: 1450, title: '1450년' }]).filter(s => s.y >= (o.minYear ?? 900) && (!wantCh || (s.y >= o.chapter[0] && s.y <= o.chapter[1])));
  const sp = pk(P, starts.length ? starts : G.STARTS);
  P.year = sp.y; P.start = sp;
  if (o.custom && Number.isInteger(o.custom.year)) { P.year = clamp(o.custom.year, -500, 1840); P.start = { y: P.year, title: String(P.year) }; }
  // 세계: 정본 seed로 시작 연도까지, 그 뒤는 이 생의 seed
  if (G.WORLDSIM && !o.noWorld) {
    const WS = G.WORLDSIM;
    // 지난 생들이 세운 세력은 그 연도에 서는 세력으로 들어간다(10단계 9-8)
    const extra = (o.legends || []).filter(l => l.force && G.PLACES2[l.force.at]).map((l, i) => ({ id: 'legend' + i, n: l.force.n, t: l.force.kind === '산채' ? '사' : l.force.kind === '상단' ? '중' : '정', cat: '신생', rel: '없음', lad: l.force.kind === '산채' ? 'bandit' : 'sect', at: l.force.at, from: [l.force.y, l.force.y], fall: 20, prestige: l.force.men >= 300 ? 2 : 1, size: Math.max(60, l.force.men), founder: l.name }));
    const w = WS.create({ seed: (G.CANON || {}).seed || 20261124, canon: true, founders: LIFE.FOUNDERS, named: G.NAMED, extra, wseed: LIFE.WGL ? LIFE.WGL.seedOf(P) : undefined }); // wseed: 시드 배치 층(engine/worldgen.js)의 세계 시드
    WS.runTo(w, P.year - 1);
    w.opts = { seed: P.seed, canon: false, founders: LIFE.FOUNDERS, named: G.NAMED }; w.R = rng(P.seed ^ 0x5bd1e995);
    P.world = w; P.wev = w.ev.length;
  }
  P.sex = o.custom && o.custom.sex ? o.custom.sex : o.sex ? (P.R() < 0.75 ? o.sex : o.sex === 'm' ? 'f' : 'm') : (P.R() < 0.5 ? 'm' : 'f');
  // 출신: 가중치 × 지역 인구, 그해 없는 세력의 출신은 뺀다
  let cand = G.ORIGINS.filter(x => (!x.join || x.join.every(f => factionAlive(P, f))) && (!x.f || factionAlive(P, x.f)));
  if (o.region && P.R() < 0.6) { const c2 = cand.filter(x => x.region === o.region); if (c2.length) cand = c2; }
  // 출신의 결(9-44): 해금으로 고른 쪽 출신이 나올 확률을 높인다
  const LEAN = { 흑도: x => (x.join || []).some(f => facDef(f) && ['bandit', 'info', 'assassin', 'demon', 'shadow'].includes(facDef(f).lad)) || (x.tag || []).some(t => ['산적', '수적', '마적', '흑도', '하오', '도둑', '살수'].includes(t)), 세가: x => (x.join || []).some(f => facDef(f) && facDef(f).lad === 'clan'), 상인: x => x.career === 'merchant' || (x.wealth || 0) >= 3, 고아: x => /고아|거지|떠돌이/.test(x.n) || (x.tag || []).some(t => ['고아', '거지', '떠돌이'].includes(t)), 관부: x => (x.tag || []).includes('관') || x.career === 'military' || x.career === 'scholar' };
  if (o.lean && LEAN[o.lean] && P.R() < 0.6) { const c2 = cand.filter(LEAN[o.lean]); if (c2.length) cand = c2; }
  if (o.nobleMain && P.R() < 0.5) { const c2 = cand.filter(x => /직계/.test(x.n)); if (c2.length) cand = c2; } // 해금 「가문(상)」
  else if (o.noble && P.R() < 0.6) { const c2 = cand.filter(x => x.join && x.join.some(f => facDef(f) && facDef(f).prestige >= 2)); if (c2.length) cand = c2; }
  else if (o.martial && P.R() < 0.6) { const c2 = cand.filter(x => x.martial); if (c2.length) cand = c2; }
  const chosen = (o.custom && G.ORIGINS.find(x => x.id === o.custom.origin)) || (o.originId && P.R() < 0.4 && cand.find(x => x.id === o.originId));
  const og = chosen || wpick(P, cand, x => x.w * ((G.REGIONS[x.region] || {}).pop || 1) * ((x.career && ((G.REGIONS[x.region] || {}).career || {})[x.career]) || 1)); // 지역 생업 배율(p8-geography 2-1)
  P.origin = og;
  P.region = og.region || wpick(P, Object.keys(G.REGIONS).filter(r => G.REGIONS[r].zone === '중원'), r => G.REGIONS[r].pop);
  let home = null;
  const fx = og.f || (og.join && og.join[0]);
  if (fx && facDef(fx) && G.PLACES2[facDef(fx).at]) home = facDef(fx).at;
  if (!home) { const ps = Object.entries(G.PLACES2).filter(([, p]) => p.r === P.region && (p.t === '성' || p.t === '진')); home = ps.length ? pk(P, ps)[0] : Object.keys(G.PLACES2)[0]; }
  moveTo(P, home); P.home = home; P.birthHome = home; // 난 곳은 따로 둔다. P.home은 살면서 옮긴다(부모 집으로 들어가기·피신)
  // 이름
  const NS = G.NAME_STYLE, f0 = fx && facDef(fx);
  const sur = f0 && f0.sur ? f0.sur : plainSur(P);
  const okStyle = t => G.STYLE_BY_TAG[t] && NS[G.STYLE_BY_TAG[t]] && NS[G.STYLE_BY_TAG[t]].m && NS[G.STYLE_BY_TAG[t]].f;
  const tagT = (og.tag || []).find(okStyle);
  const style = tagT ? NS[G.STYLE_BY_TAG[tagT]] : og.martial ? NS.martial : (G.STYLE_BY_CAREER[og.career] && NS[G.STYLE_BY_CAREER[og.career]]) || NS.commoner;
  const parts = style[P.sex === 'm' ? 'm' : 'f'];
  for (let k = 0; k < 10 && (k === 0 || reservedName(P.name)); k++) P.name = sur + (parts.length === 3 ? (P.R() < 0.4 ? pk(P, parts[0]) : pk(P, parts[1]) + pk(P, parts[2])) : pk(P, pk(P, parts)));
  if (o.custom && o.custom.name) P.name = String(o.custom.name).replace(/[<>&"']/g, '').slice(0, 12);
  P.surname = surnameOf(P.name);
  // 자질(숨김)
  for (const k of ['근골', '오성', '심성', '기연', '풍모']) {
    // 시대의 기세(vigorOf): 기준은 같고 평균이 움직인다. 쇠퇴기에는 부모부터 재능이 얕아 넷 가운데 낮은 셋을, 전성기에는 높은 셋을 고르는 일이 잦다
    const v = vigorOf(P), tilt = k === '풍모' ? 0 : v < 1 ? -(1 - v) * 0.8 : (v - 1) * 0.8, extra = !o.bestOf4 && Math.abs(tilt) > 0 && P.R() < Math.abs(tilt);
    const pool = [d6(P), d6(P), d6(P), ...(o.bestOf4 || extra ? [d6(P)] : [])].sort((a, b) => b - a);
    const dice = extra && tilt < 0 ? pool.slice(-3) : pool.slice(0, 3);
    P.apt[k] = dice.reduce((a, v) => a + v, 0) * 5;
  }
  P.fiber = clamp(Math.round((d6(P) + d6(P) + d6(P) - 10.5) * 3), -30, 30);
  rollTraits(P);
  if (LIFE.TF && !o.custom) LIFE.TF.birth(P); // 출신별 특성 확률(p2 4장)
  if (o.custom) {
    const pool = [...G.TRAITS, ...G.TRAITS_MINOR];
    if (Array.isArray(o.custom.traits)) { P.traits = pool.filter(t => o.custom.traits.includes(t.id)); P.hidden = []; }
    for (const [k, v] of Object.entries(o.custom.apt || {})) if (k in P.apt && Number.isFinite(v)) P.apt[k] = clamp(v, 5, APT_TOP);
  }
  if (o.extraBig) { const OPPn = new Set(); for (const t of G.TRAITS || []) if (P.R() * 1e7 < t.p && !P.traits.some(x => x.n === t.n)) { P.traits.push(t); if (!o.revealTraits) P.hidden.push(t.id); } }
  // 해금 특전은 타고난 자질을 끌어올릴 뿐, 혼자서 천품(만에 열 명꼴)을 만들지 않는다. 천품은 타고난 굴림에서만 나온다(2026-12-03 사용자 지적: 특성도 없는 열두 살이 천상의 혜안)
  // 특전은 더하기(+)와 비율(%) 둘 다로 묶는다: 자질은 +5/+10/+20까지만 오르고, 위에서 몇 %에 드는지는 그 몫이 3/4·절반 남짓·1/3로 좁혀지는 만큼만 오른다. 그래서 낮은 아이는 +만큼 다 오르고, 이미 높은 아이는 조금만 오른다
  P._perkAdd = {}; for (const [k, v0] of Object.entries(o.aptBonus || {})) if (k in P.apt) { const v = Math.round(v0 / 2), b = P.apt[k], want = aptTop(b) * (v0 >= 20 ? 0.55 : v0 >= 10 ? 0.7 : 0.85); /* 2026-12-07: 특전은 절반만, 몫도 덜 좁힌다 */ let t = b; while (t < b + v && aptTop(t) > want) t++; P.apt[k] = t; P._perkAdd[k] = t - b; }
  if ((o.childCare | 0) >= 3) P.apt.근골 = Math.min(100, P.apt.근골 + 3); // 어미의 정성 (상): 잘 먹이고 잘 재워 키운다
  // 고른 자질은 한 번 더 굴려 높은 쪽을 쓴다
  if (o.aptFavor === 'lowest') o.aptFavor = ['근골', '오성', '심성', '기연', '풍모'].sort((a, b) => P.apt[a] - P.apt[b])[0];
  if (o.aptFavor && o.aptFavor in P.apt) { const again = (d6(P) + d6(P) + d6(P)) * 5; if (again > P.apt[o.aptFavor]) P.apt[o.aptFavor] = Math.round(again); }
  for (const id of (o.buyTraits || []).filter(() => P.R() < 0.35)) { const t = (G.TRAITS || []).find(x => x.id === id); if (t && !P.traits.some(x => x.n === t.n)) { P.traits.push(t); P.boughtTraits = (P.boughtTraits || []).concat(t.n); } }
  fixTraitClash(P, (o.custom && o.custom.traits) || []);
  for (const st of fxAll(P, 'stat')) for (const [k, v] of Object.entries(st)) if (k in P.apt) P.apt[k] = Math.max(15, P.apt[k] + v);
  perkCap(P);
  looksFit(P, true);
  P.aptBorn = Object.assign({}, P.apt); // 타고난 자질(aptRoom의 바닥)
  for (const b of Object.values(BRANCH)) for (const [s] of b) P.st[s] = 0;
  P.flags.reroll = fxAll(P, 'luck').reduce((a, v) => a + (v.reroll || 0), 0);
  // 특성의 성향(align ±n)은 해마다 n씩 끈다(engine/traitfx.js). 타고난 기질로 출생 때 세 해치만 먼저 준다(2026-12-06; 전에는 출생 때 한 번 ×10)
  P.align = (og.align || 0) + fxAll(P, 'align').reduce((a, v) => a + v * 3, 0);
  P.fiber = clamp(P.fiber + fxAll(P, 'fiber').reduce((a, v) => a + (typeof v === 'number' ? v : 0), 0), -30, 30); // 체구·속근·지근(fiber ±n)
  // 가산(집안 재산)과 내 주머니를 나눈다(2026-12-02, docs/사용자-요구-점검표.md H4).
  // 태생은 가산과 집이 주는 용돈·뒷배·상속으로 남고, 내 손에 쥔 돈은 내가 번다. 1냥 ≈ 쌀 한 섬, 농가 한 해 살림 10냥
  P.house = { w: [3, 30, 300, 3000, 30000, 300000][og.wealth || 0], lv: og.wealth || 0 };
  P.wealth = [0.3, 1, 4, 15, 60, 250][og.wealth || 0];
  P.lifeAdj = fxAll(P, 'life').reduce((a, v) => a + v, 0);
  P.deathWin = fxAll(P, 'death')[0] || null;
  if (P.traits.some(t => t.n === '천무지체')) addAch(P, '천무지체');
  card(P);
  const sx = P.sex === 'm' ? '사내아이' : '계집아이';
  say(P, /(아이|자식|딸|아들|핏줄|손주|유복자|혈육|조카|양자|외동|늦둥이|직계)$/.test(og.n.replace(/\([^)]*\)$/, '')) ? `${yr(P.year)}, ${atText(P)}. ${sx} <b>${P.name}</b>${J(P.name, '이가').slice(-1)} 태어났다. <b>${og.n.replace(/\s*\([^)]*\)$/, '')}</b>${J(og.n.replace(/\s*\([^)]*\)$/, ''), '이다').slice(og.n.replace(/\s*\([^)]*\)$/, '').length)}${og.n.match(/\s*\([^)]*\)$/) ? ' ' + og.n.match(/\(([^)]*)\)$/)[0] : ''}.` : `${yr(P.year)}, ${atText(P)}. <b>${og.n}</b>에서 ${sx} <b>${P.name}</b>${J(P.name, '이가').slice(-1)} 태어났다.`, 'big');
  P.era = eraOf(P); P.startEra = P.era;
  say(P, `때는 <b>${P.era.chapter}</b>, ${J(P.era.label, '이다')}.${P.era.why ? ' ' + P.era.why : ''}`, 'world');
  for (const l of P.era.local) say(P, `${l}.`, 'world');
  // 태생 소속
  if (og.join && og.join.length) {
    const fid = og.join[0], f = facDef(fid);
    // 문파는 갓난아이를 제자로 받지 않는다. 문파 곁에서 태어난 아이는 자라서 입문 시험을 치른다(장로 손주 여덟, 속가 아홉, 하인·마을 열 살)
    if (f && f.lad === 'sect' && !/개방|거지/.test(og.n)) P.flags.sectAt = { fid, age: /장로|관주|장문인|유복자/.test(og.n) ? 8 : /속가|총관/.test(og.n) ? 9 : 10, sure: /장로|관주|속가|장문인|유복자|총관/.test(og.n), rank: og.rank || 0 };
    else if (f) { P.member = { fid, rank: og.rank || 0, disc: f.lad === 'sect' ? ['입문제자', '평제자', '내문제자', '진산제자', '직전제자'][og.rank || 0] : null, gen: f.lad === 'sect' ? ((og.rank || 0) >= 4 ? 1 : 3) : undefined, since: P.year, born: true, kind: f.lad === 'clan' ? ((og.rank || 0) >= 1 || /직계|가주|본가/.test(og.n) ? '직계' : /가솔|하인|식객|총관|무사대주/.test(og.n) ? '고용' : '방계') : /속가/.test(og.n) ? '속가' : f.lad === 'sect' ? '정식' : f.id === 'demon' && !/하인|고용|노비/.test(og.n) ? '교도' /* 천마신교 교도의 집에서 난 아이는 고용이 아니라 교도다(2026-12-16 송진 생: 「천마신교 · 고용」) */ : '고용' }; if (P.member.kind === '직계' && P.member.rank < 1) P.member.rank = 1; }
  }
  if (og.career) P.flags.homeCareer = og.career;
  if (o.wealthMul) P.wealth *= o.wealthMul;
  if (o.longLife) { const t = G.TRAITS.find(x => x.n === "장수 집안"); if (t && !P.traits.some(x => x.n === t.n)) P.traits.push(t); fixTraitClash(P, ['장수 집안'].concat((o.custom && o.custom.traits) || [])); }
  if (o.masterLuck) P.flags.masterLuck = 1;
  if (o.startArt && P.R() < 0.5) { const def = G.ARTS.find(a => a.n === o.startArt) || o.startArtDef; if (def) P.flags.memoryArt = def; }
  P.plan = P.member ? '무학 정진' : '가족과 함께';
  birthFamily(P);
  fixTraitClash(P, ['장수 집안', ...((o.custom && o.custom.traits) || []), ...((P.origin.birthFx || {}).traits || [])]);
  sagaStart(P);
  if (o.custom) {
    const c = o.custom;
    if (c.name) P.name = String(c.name).replace(/[<>&"']/g, '').slice(0, 12);
    if (G.PLACES2[c.home]) { moveTo(P, c.home); P.home = c.home; P.birthHome = c.home; for (const n of familyOf(P)) n.home = c.home; }
    if (Number.isFinite(c.wealth)) P.wealth = clamp(c.wealth, 0, 1e8);
    for (const [k, v] of Object.entries(c.apt || {})) if (k in P.apt && Number.isFinite(v)) P.apt[k] = clamp(v, 5, APT_TOP);
    if (c.realm > 0) { P.realm = clamp(Math.floor(c.realm), 0, 8); P.peak = P.realm; P.capa = CAPA[P.realm]; P.qi = REQQI[P.realm]; P.flow = Math.min(100, P.realm * 15); P.enl = Math.min(5, Math.max(0, P.realm - 1)); }
    if (c.age > 0) { P.age = clamp(Math.floor(c.age), 0, 100); P.year += P.age; for (const n of familyOf(P)) n.age += P.age; }
    if (c.name || c.home || c.age) say(P, `${ageWord(P.age)}, ${atText(P)}에서 ${P.name}의 이야기가 시작된다.`, 'big');
    // 24단계: 나이·경지를 정해 시작하면 그 나이·경지에 맞게 몸과 무공을 채운다(전에는 스탯 0·무공 없음으로 시작해 절정의 무위가 0이었다)
    if (c.age > 0 || c.realm > 0) customGrow(P);
  }
  if (o.legacy) applyLegacy(P, o.legacy);
}

// ---------- 사승 계승: 죽은 뒤 친전제자나 자식으로 잇는다(하면 좋을 것 4) ----------
// 물려받는 것: 앞사람의 이름과 죽음, 가장 아끼던 무공, 세력(열여섯 넘은 후계만), 끝내 풀지 못한 원수, 그리고 앞사람을 기억하는 사람들의 말
function heirsOf(P) {
  return (P.bonds || []).filter(b => b.alive && !b.captive && (b.age || 0) >= 6 && (b.rels || []).some(r => r === '제자' || r === '자식'))
    .sort((a, b) => ((b.rels.includes('자식') ? 1 : 0) - (a.rels.includes('자식') ? 1 : 0)) || ((b.realm || 0) - (a.realm || 0)) || ((b.bond || 0) - (a.bond || 0))).slice(0, 3)
    .map(b => ({ id: b.id, name: b.name, rel: b.rels.includes('자식') ? '자식' : '제자', age: b.age, realm: b.realm || 0, sex: b.sex || 'm' }));
}
LIFE.heirs = heirsOf;
LIFE.legacy = function (P, id) {
  const n = P.bonds.find(b => b.id === id); if (!n) return null;
  const child = n.rels.includes('자식'), tal = n.tal || (child ? 1 : 1);
  const m = mainArt(P), base = 45 + tal * 8 + (n.realm || 0) * 3;
  const foes = P.bonds.filter(b => b.alive && !b.captive && (b.rels || []).includes('원수')).slice(0, 3).map(b => ({ name: b.name, role: b.role, realm: b.realm || 0, org: b.org || null, sex: b.sex }));
  const f = P.force && (n.age || 0) >= 16 ? { name: P.force.name, kind: P.force.kind, men: Math.max(2, Math.round((P.force.men || 2) * 0.75)), avg: P.force.avg || 1 } : null;
  return {
    revealTraits: true,
    custom: { seed: (P.seed || 1) * 31 + id, name: n.name, sex: n.sex === 'f' ? 'f' : 'm', year: P.year - (n.age || 16), age: n.age || 16, realm: Math.min(8, n.realm || 0), home: P.home, wealth: Math.round((P.wealth || 0) * (child ? 0.6 : 0.3) * 100) / 100, apt: { 근골: Math.min(95, base), 오성: Math.min(95, base + 2) } },
    legacy: { from: P.name, fromSex: P.sex, epithet: P.epithet || null, rel: child ? '자식' : '제자', died: P.year, age: P.age, art: m ? m.def : null, force: f, foes, gen: (P.legacyGen || 1) + 1, line: (P.legacyLine || []).concat([P.name]).slice(-6) },
  };
};
function applyLegacy(P, L) {
  P.legacyGen = L.gen; P.legacyLine = L.line; P.flags.legacy = { from: L.from, rel: L.rel, died: L.died };
  const who = L.epithet ? `「${L.epithet}」 ${L.from}` : L.from;
  // 앞사람: 자식이면 부모 자리에, 제자면 옛 스승으로 남긴다
  let pre = null;
  if (L.rel === '자식') { pre = familyOf(P).find(x => (x.rels || []).includes(L.fromSex === 'f' ? '어머니' : '아버지')); if (pre) { const old = pre.name; pre.name = L.from; pre.alive = false; pre.died = L.died; pre.epithet = L.epithet; for (const c of P.log || []) for (const l of c.lines) if (typeof l.t === 'string') l.t = l.t.split(old).join(L.from); } }
  if (!pre) { pre = makeNpc(P, L.rel === '자식' ? (L.fromSex === 'f' ? '어머니' : '아버지') : '스승', [0, 0]); pre.name = L.from; pre.sex = L.fromSex; pre.epithet = L.epithet; meet(P, pre, L.rel === '자식' ? (L.fromSex === 'f' ? '어머니' : '아버지') : '옛 스승'); pre.alive = false; pre.died = L.died; pre.bond = 80; }
  say(P, `${L.gen}대째. ${who}${L.rel === '자식' ? `의 ${P.sex === 'f' ? '딸' : '아들'}` : '의 제자'} ${P.name}. ${L.age}세로 세상을 떠난 ${L.rel === '자식' ? (L.fromSex === 'f' ? '어머니' : '아버지') : '스승'}의 뒤를 잇는다.`, 'big');
  if (L.line && L.line.length > 1) say(P, `계보: ${L.line.join(' → ')} → ${P.name}`, 'world');
  if (L.art && L.art.n) { learn(P, L.art, '물려받았다'); say(P, L.rel === '자식' ? `${L.fromSex === 'f' ? '어머니' : '아버지'}의 손버릇까지 몸이 기억하는 무공이다.` : '스승이 마지막까지 붙들고 있던 무공이다.', 'ok'); }
  if (L.force) {
    P.force = { name: L.force.name, kind: L.force.kind, home: P.place, men: L.force.men, avg: Math.min(L.force.avg, Math.max(1, P.realm)), since: P.year, heirOf: L.from };
    say(P, `<b>${L.force.name}</b>의 주인이 되었다. 앞사람을 따르던 문도 가운데 ${menWord(L.force.men)}이 남았다. 나머지는 새 주인을 믿지 못하고 떠났다.`, 'big');
    P.events.push(`${P.age}세에 ${J(L.force.name, '을를')} 이어받았다`);
  }
  for (const f of L.foes || []) {
    const n = makeNpc(P, f.role || '원수', [0, 0]); n.name = f.name; n.realm = f.realm; n.capR = Math.max(n.capR ?? 0, f.realm); n.org = f.org; if (f.sex) n.sex = f.sex;
    meet(P, n, '원수'); n.bond = -40; n.heirFoe = L.from;
    say(P, `${J(n.name, '은는')} ${who}의 원수였다. 그 원한은 이제 내 몫이다.`, 'ng');
  }
  addAch(P, '계승');
}

function customGrow(P) {
  const f = clamp((P.age - 6) / 24, 0, 1) * Math.min(0.95, 0.55 + 0.08 * P.realm);
  for (const k of Object.keys(P.st)) P.st[k] = Math.max(P.st[k] || 0, statCap(P, k) * f);
  if (P.realm <= 0) return;
  P.real = Math.max(P.real, Math.min(1000, P.realm * 110 + P.age * 2));
  if (!heartArt(P)) { const h = pickArtDef(P, Math.min(5, COMMON_GRADE[P.realm]), null); const hd = (LIFE.ARTS_BY_G[Math.min(5, COMMON_GRADE[P.realm])] || []).find(a => a.role === '심법') || pk(P, LIFE.FREE_HEART); learn(P, hd, '익혀 왔다'); void h; }
  const need = NEXT[P.realm] || [0, 0, 0, 6];
  let m = P.arts.find(a => (a.def.roles || [a.def.role]).includes('공격') && gIdx(a.def.g) >= need[2]);
  if (!m) { const gi = Math.min(5, Math.max(need[2], COMMON_GRADE[P.realm])); const pool = (LIFE.ARTS_BY_G[gi] || []).filter(a => (a.roles || [a.role]).includes('공격') && (a.f === 'free' || (P.member && a.f === P.member.fid))); const pool2 = pool.length ? pool : (LIFE.ARTS_BY_G[gi] || []).filter(a => (a.roles || [a.role]).includes('공격')); const def = pk(P, pool2); if (def) { learn(P, def, '익혀 왔다'); m = P.arts.find(a => a.def.n === def.n); } }
  for (const a of P.arts) { a.lock = null; a.sung = Math.max(a.sung, artMax(a.def) * Math.min(1, (need[3] || 6) / 12 + 0.15)); }
  P.stage = 1;
}
// ---------- 태생과 한 생의 숙명 ----------
function familyOf(P) { return P.bonds.filter(n => n.rels.includes('가족')); }
// ---------- 처지(15단계 2-1): 숙명이 정한 '어디서 누구 손에 사는가' ----------
// 장이 끝날 때 처지가 바뀐다. 값이 함수면 고른 선택지로 정한다. start는 숙명이 붙는 순간
// 이미 방·문파에서 자라는 아이(흑수방 짐꾼 집 등)에게는 처지를 바꾸는 숙명(산채로 잡혀 감·밀사·노비)이 붙지 않는다.
// 붙으면 산채에 살면서 방의 일을 하는 두 삶이 겹친다(2026-12-15 사용자 로그: 흑수방 아이가 산채로 끌려간 뒤에도 방주에게 불려 감).
const SAGA_LOT = {
  banditChild: { c1: '산채', c4: c => /잇는다/.test(c.t) ? '채주' : null },
  demonSpy: { c1: c => /끄덕/.test(c.t) ? '밀사' : null, c2: null },
  slave: { start: '노비', c3: null },
};
const LOT_NAME = { 산채: '산채에 잡혀 사는 아이', 채주: '산채의 주인', 밀사: '마교 밀사의 손에 길러지는 아이', 노비: '주인댁의 노비' };
LIFE.LOT_NAME = LOT_NAME;
function setLot(P, k) {
  const old = P.lot && P.lot.k;
  if (!k) { if (old) { P.lot = null; } return; }
  P.lot = { k, since: P.year };
  if (k === '산채' || k === '채주') { const me = G.PLACES2[P.place]; const hill = me && Object.entries(G.PLACES2).filter(([id, q]) => q.t === '산' && G.REGIONS[q.r] && G.REGIONS[q.r].zone === G.REGIONS[me.r].zone).sort((a, b) => Math.hypot(a[1].x - me.x, a[1].y - me.y) - Math.hypot(b[1].x - me.x, b[1].y - me.y))[0]; if (hill) moveTo(P, hill[0]); P.align = Math.min(P.align, -10); }
}
function lotAfter(P, sagaId, chId, c) {
  const m = SAGA_LOT[sagaId]; if (!m || !(chId in m)) return;
  const v = m[chId]; setLot(P, typeof v === 'function' ? v(c) : v);
}
// 부모가 살아 곁에 있는가(잡혀 있지 않음). which: 'f' 아버지, 'm' 어머니, 'any'
// 문장 속 '아버지·어머니'가 내 부모인가: '맞수의 아버지', '딸이 아버지 품으로'처럼 남의 부모는 빼고 본다
const HOME_TXT = /집안 제사|제사가 끝나|제삿날|족보|집안 어른|큰어른|문중|할머니가|할머니는|할머니께|할아버지가|할아버지는|외할머니|외할아버지|집안 빚|부모님[은는이께]|우리 집 형편/;
// 고아로 자라 집안이 없는 사람: 고아 출신이고 곁에 있는 부모가 없다
const noHome = P => (P.origin && (P.origin.tag || []).includes('고아')) && !parentHere(P);
function myKinIn(txt) {
  const hit = w => { const re = new RegExp(`(^|.{0,3})(${w})`, 'g'); let m; while ((m = re.exec(txt))) { const pre = m[1]; if (!/의 ?$|[이가] $|[이가]$/.test(pre)) return true; } return false; };
  const f = hit('아버지|아빠'), m = hit('어머니|엄마');
  return f && m ? 'any' : f ? 'f' : m ? 'm' : /(^|[^의] )부모(님)?[이가을를의와]/.test(txt) ? 'any' : null;
}
LIFE.myKinIn = myKinIn;
function parentHere(P, which) {
  const ok = n => n && n.alive && !n.captive && !n.apart;
  const f = storyPerson(P, '아버지'), m = storyPerson(P, '어머니');
  return which === 'f' ? ok(f) : which === 'm' ? ok(m) : ok(f) || ok(m);
}
function storyPerson(P, key) {
  if (key === '아버지' || key === '어머니') return familyOf(P).find(n => n.rels.includes(key));
  if (key === '형제') return familyOf(P).find(n => n.rels.includes('형제자매'));
  return P.saga && P.saga.cast[key];
}
function storyText(P, text) { const t = storyText0(P, text); return P.age < 15 && clanHome(P) ? clanKidWords(t) : t; }
function storyText0(P, text) {
  /* 이야기의 사람이 이미 죽었으면, 그 사람이 산 사람으로 나오는 문장은 뺀다. 죽음을 다루는 문장은 둔다(2026-12-21: 부고가 온 동무가 네 해 뒤 수레에서 손을 흔들었다) */
  if (P.saga && P.saga.cast && /\{/.test(String(text || ''))) {
    const dead = Object.keys(P.saga.cast).filter(k => P.saga.cast[k] && P.saga.cast[k].alive === false);
    if (dead.length) { const parts = String(text).split(/(?<=[.!?"」])\s+/); const keep = parts.filter(x => !dead.some(k => x.includes('{' + k + '}') || x.includes('{' + k + ':')) || /무덤|생전|영전|유품|위패|죽은|떠난|제사|넋|부고|숨을 거|원수|복수/.test(x)); if (keep.length && keep.length < parts.length) text = keep.join(' '); }
  }
  // 조사는 실제 이름의 받침에 맞추고(이/가·을/를…), 가족은 "아버지 아무개"처럼 호칭을 붙인다
  return String(text || '').replace(/\{([^}:]+)(?::([^}]+))?\}(이었다|였다|이|가|은|는|을|를|과|와)?(?![가-힣])/g, (_, key, field, p) => { // '{사형}이었다'도 받침에 맞춘다
    let w;
    if (key === '나') w = P.name;
    else if (key === '고향') w = placeName(P.home);
    else if (key === '돌잡이') w = pk(P, G.DOLJABI || ['붓']);
    else {
      const n = storyPerson(P, key);
      if (field === '문') w = n && n.org || '이름 없는 방파';
      else if (!n) w = key === '형제' ? '이웃집 아이' : key;
      else if (key === '아버지' || key === '어머니') w = `${key} ${n.name}`;
      else if (key === '형제') w = `${(n.role && n.role !== '형제자매') ? n.role : '형제'} ${n.name}`;
      else w = n.name;
    }
    return p === '이었다' || p === '였다' ? ESS(w) : p ? J(w, PAIRS[p]) : w;
  }).replace(/\{([^}:]+)(?::([^}]+))?\}/g, (_, key, field) => { if (key === '나') return P.name; if (key === '고향') return placeName(P.home); if (key === '돌잡이') return pk(P, G.DOLJABI || ['붓']); const n = storyPerson(P, key); return field === '문' ? (n && n.org || '이름 없는 방파') : !n ? key : key === '아버지' || key === '어머니' ? `${key} ${n.name}` : n.name; });
}
// 세가(사천당가·남궁세가…)의 직계·방계로 나 집안 마을에서 자라는 아이(2026-12-14 사용자: 주요 세가의 방계인데 어울리는 애들이 시정잡배 같다).
// 그 마을의 아이들은 거의 한집안 아이들이다. 동네 아이·동네 형은 방계 아이·방계 형으로, 서당은 집안 가숙으로 읽는다
function clanHome(P) { const m = P.member; if (!m || !['직계', '방계'].includes(m.kind) || P.captivity || (P.flags && (P.flags.leftHome || P.flags.ronin || P.flags.expelled))) return false; const f = facDef(m.fid); return !!f && f.lad === 'clan'; }
LIFE.clanHome = clanHome;
const CLAN_KID_W = [[/동네 아이들/g, '집안 아이들'], [/동네 아이/g, '방계 아이'], [/동네 형들/g, '방계 형들'], [/동네 형/g, '방계 형'], [/동네 누나/g, '방계 누나'], [/동네 꼬마/g, '집안 꼬마'], [/동네 동무/g, '집안 동무'], [/서당 앞마당/g, '가숙 앞마당'], [/서당/g, '가숙'], [/동네 /g, '마을 '], [/이웃집 아이/g, '방계 아이']];
function clanKidWords(x) { let t = String(x); for (const [a, b] of CLAN_KID_W) t = t.replace(a, b); return t; }
function clanKidDeep(v) { if (typeof v === 'string') return clanKidWords(v); if (Array.isArray(v)) return v.map(clanKidDeep); if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) { const o = {}; for (const k of Object.keys(v)) o[k] = k === 'id' || k === 'c' ? v[k] : clanKidDeep(v[k]); return o; } return v; }
const CLAN_KID_ROLE = /동네 아이|동네 형|동네 꼬마|옆집 아이|이웃집 아이|동무|또래|골목대장|동갑내기|개울가/;
const CLAN_KID_SKIP = new Set(['lf_village_master']); /* 떠돌이 무인이 사랑방에서 주먹질을 가르치는 일: 집안 교두에게 배우는 아이에게는 오지 않는다 */
function birthFx(P, fx = {}) {
  for (const [k, v] of Object.entries(fx.apt || {})) P.apt[k] = clamp((P.apt[k] || 50) + v, 5, 150);
  perkCap(P);
  looksFit(P, true);
  P.aptBorn = Object.assign({}, P.apt); // 타고난 자질(aptRoom의 바닥)
  if (fx.wealth) P.wealth *= fx.wealth;
  P.sagaWeights = P.sagaWeights || {};
  for (const [k, v] of Object.entries(fx.saga || {})) P.sagaWeights[k] = (P.sagaWeights[k] || 1) * v;
  if (fx.fatherDies) { const n = storyPerson(P, '아버지'); if (n) n.alive = false; }
  if (fx.motherDies) { const n = storyPerson(P, '어머니'); if (n) n.alive = false; }
  for (const name0 of fx.traits || []) {
    const name = TA(name0), tr = [...G.TRAITS, ...G.TRAITS_MINOR, ...(G.TRAITS_EVENT || [])].find(t => t.n === name);
    if (tr && !hasTrait(P, name)) { P.traits = P.traits.filter(x => !traitClash([tr], x)); P.traits.push(tr); say(P, `자란 집에서 「${name}」의 버릇을 익혔다.`, 'birth'); }
  }
}
// 유전(12단계 보강): 부모는 집안의 결(생업·무가)에 맞는 재주와 몸의 체질을 지니고, 자식은 그것을 확률로 물려받는다
const traitByName = n => [...(G.TRAITS || []), ...(G.TRAITS_MINOR || [])].find(t => t.n === TA(n));
function parentTraits(P, og) {
  const H = G.HEREDITY; if (!H) return [];
  const out = [], pool = (og.martial || og.join ? H.martial : []).concat(H[og.career] || []);
  if (pool.length && P.R() < 0.55) out.push(pk(P, pool));
  if (P.R() < 0.3) { const b = pk(P, H.body); if (!out.includes(b)) out.push(b); }
  return out.filter(n => traitByName(n));
}
function inherit(P) {
  const HP = G.HEREDITY_P || {};
  for (const par of familyOf(P).filter(n => n.rels.includes('아버지') || n.rels.includes('어머니'))) {
    for (const name of par.traits || []) {
      const tr = traitByName(name); if (!tr || P.traits.some(x => x.n === name)) continue;
      const p = HP[tr.c === '재능' ? '재능' : (G.HEREDITY.body || []).includes(name) ? '몸' : '기본'] || 0.25;
      if (P.R() >= p || traitClash(P.traits, tr)) continue;
      P.traits.push(tr); (par.trKnown = par.trKnown || []).push(name); // 부모를 닮은 것은 처음부터 드러나 있다
      (P.inherited = P.inherited || []).push({ n: name, from: par.rels.includes('아버지') ? '아버지' : '어머니' });
      say(P, `${J(par.rels.includes('아버지') ? '아버지' : '어머니', '을를')} 닮아 「${name}」${J(name, '을를').slice(-1)} 타고났다.`, 'birth');
    }
  }
}
// 자질 구품(12단계 보강): 숫자는 숨기고 등급과 한 줄 풀이만 보인다. 기연은 운 특성으로만 드러난다
LIFE.aptGrade = function (P) {
  const T = G.APT_GRADE, W = G.APT_WORD; if (!T || !W) return [];
  return ['근골', '오성', '심성', '풍모'].map(k => { const v = P.apt[k] ?? 50, i = T.findIndex(x => v >= x[0]); return { k, i, grade: T[i][1], cls: T[i][2], word: W[k][i] }; });
};
// 자질은 등급 대신 "몇 사람 중 하나"로 보인다(3d6×5 분포에서 그 값 이상이 나올 몫). 90을 넘으면 10마다 열 배씩 드물다
const D3 = (() => { const c = Array(19).fill(0); for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let d = 1; d <= 6; d++) c[a + b + d]++; return c.map(x => x / 216); })();
// 특전 몫이 천품을 만들었으면 그 몫 안에서만 깎는다. 특전 없이도 천품인 타고남은 그대로 둔다
function perkCap(P) { for (const [k, add] of Object.entries(P._perkAdd || {})) { const floor = P.apt[k] - add; while (P.apt[k] > floor && aptTop(P.apt[k]) < 0.02) P.apt[k]--; } } // 특전 몫으로는 상중(약 2%)을 넘지 않는다
function aptTop(v) { // v 이상이 나올 몫(0~1)
  if (v > 90) return D3[18] * Math.pow(0.1, (v - 90) / 10);
  const sNeed = Math.ceil(v / 5); let q = 0; for (let s = Math.max(3, sNeed); s <= 18; s++) q += D3[s]; return Math.min(1, q);
}
// T55(2026-12-08): 자질의 눈금을 무위 눈금(BASEV, 범인 10 → 생사경 5억)과 같은 사다리로 잰다.
// 사다리의 한 칸 = 경지 한 칸 = 그만큼 드문 사람. 범인은 누구나, 삼류는 둘에 하나, 이류 열에 하나, 일류 백에 하나 … 생사경은 천만에 하나.
// 자질 값이 아무리 커도 생사경 칸(천만에 하나, 약 137)을 넘는 몫은 없다. 시작 설정의 9999도 137로 읽는다.
const LADDER_Q = [1, 0.5, 0.1, 0.01, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7];
const APT_TOP = (() => { let v = 90; while (aptTop(v) > LADDER_Q[8]) v++; return v; })();
const aptEff = v => Math.min(Number.isFinite(v) ? v : 50, APT_TOP);
// 사다리 위 자리(0 범인 … 8 생사경, 소수). 같은 칸이면 같은 경지만큼 드물다
function aptRung(v) { const q = Math.max(LADDER_Q[8], aptTop(aptEff(v))); let i = 0; while (i < 8 && q <= LADDER_Q[i + 1]) i++; if (i >= 8) return 8; return i + Math.log(LADDER_Q[i] / q) / Math.log(LADDER_Q[i] / LADDER_Q[i + 1]); }
// 무위 눈금으로 옮긴 값: 같은 칸의 BASEV를 기하 보간한다(보통 사람 자질 ≈ 10~30, 백에 하나 ≈ 300, 천에 하나 ≈ 2000)
function aptWu(v) { const r = aptRung(v), i = Math.min(7, Math.floor(r)), f = r - i; return Math.round(BASEV[i] * Math.pow(BASEV[i + 1] / BASEV[i], f)); }
// 판정 보정: 예전 (자질−50)÷k를 그대로 두되 생사경 칸 위로는 늘지 않는다
const aptMod = (v, k) => (aptEff(v) - 50) / k;
// 「열에 하나」처럼 드묾으로 자르는 문턱. 숫자 72·62 대신 이것을 쓴다
const RARE = { 넷에하나: 0.26, 열에하나: 0.1, 쉰에하나: 0.02, 이백에하나: 0.005, 스물에하나아래: 0.95, 보통아래: 0.7 };
const aptAt = (v, q) => aptTop(aptEff(v)) <= (typeof q === 'string' ? RARE[q] : q);
const aptBelow = (v, q) => aptTop(aptEff(v)) >= (typeof q === 'string' ? RARE[q] : q);
Object.assign(LIFE, { aptRung, aptWu, aptMod, aptAt, aptBelow, APT_TOP, LADDER_Q });
function rareText(q) {
  if (q >= 0.5) { const b = 1 - q; return b <= 0.02 ? '백 사람 가운데 가장 처지는 축' : b <= 0.1 ? '열 사람 가운데 처지는 축' : b <= 0.3 ? '보통보다 처짐' : '흔한 정도'; }
  if (q >= 0.3) return '보통보다 조금 나음';
  const n = 1 / q; return n < 5 ? '네댓 사람 가운데 하나' : n < 20 ? '열 사람 가운데 하나' : n < 70 ? '쉰 사람 가운데 하나' : n < 500 ? '백 사람 가운데 하나' : n < 5000 ? '천 사람 가운데 하나' : n < 50000 ? '만 사람 가운데 하나' : n < 1e6 ? '십만 사람 가운데 하나' : '전설 속에나 있는';
}
// 숫자 대신 말로(내공은 갑자로 센다. 한 갑자 = 육십 년)
LIFE.qiWords = function (P) {
  if(LIFE.FOUNDATION&&!LIFE.FOUNDATION.hasDan(P))return LIFE.FOUNDATION.describe(P);
  const q = effQi(P), cap = P.capa || 1;
  const amt = LIFE.GA ? LIFE.GA.gapja(q) : q < 1 ? '기운이 겨우 잡혔다' : q < 5 ? '몇 해 치 내공' : q < 12 ? '십 년 남짓한 내공' : q < 30 ? '반 갑자에 못 미치는 내공' : q < 45 ? '반 갑자의 내공' : q < 60 ? '한 갑자에 다가선 내공' : q < 100 ? '한 갑자의 내공' : q < 150 ? '두 갑자에 가까운 내공' : q < 240 ? `${['', '', '두', '세', '네'][Math.min(4, Math.floor(q / 60))]} 갑자의 내공` : '헤아리기 어려운 내공';
  const room = P.realm >= 7 ? '단전의 한계에 얽매이지 않는다' : P.qi / cap >= 0.95 ? '단전이 가득 찼다' : P.qi / cap >= 0.7 ? '단전이 거의 찼다' : P.qi / cap >= 0.35 ? '단전에 아직 자리가 있다' : '단전이 아직 비어 있다';
  return `${amt} · ${room}`;
};
LIFE.realWords = P => { const r = P.real || 0; return r < 30 ? '칼을 섞어 본 적이 거의 없다' : r < 150 ? '몇 번 싸워 보았다' : r < 350 ? '싸움이 낯설지 않다' : r < 600 ? '실전에 닳았다' : r < 850 ? '산전수전을 다 겪었다' : '싸움터에서 늙은 몸이다'; };
LIFE.flowWords = P => { if(LIFE.FOUNDATION&&!LIFE.FOUNDATION.hasDan(P))return '아직 기운을 모아 돌리는 법을 익히지 않았다'; const f = P.flow || 0, p = P.pur || 100; return `${f < 10 ? '기운이 뻑뻑하게 돈다' : f < 40 ? '기운이 제법 돈다' : f < 80 ? '기운이 뜻대로 돈다' : '기운이 물 흐르듯 돈다'} · ${p >= 90 ? '맑다' : p >= 70 ? '조금 탁하다' : p >= 50 ? '탁하다' : '몹시 탁하다'}`; };
// 특성 설명을 산문으로: 효과 숫자를 말로 바꾸고, 원문에서 숫자·기호 대목은 걷어 낸다
const FX_WORD = (v) => { const a = Math.abs(v); return a >= 13 ? '크게' : a >= 6 ? '꽤' : '조금'; };
// 배율은 곱절로 말한다(2026-12-15 사용자: 특성이 배율로 깊이 있게). 천무지체의 수련 세 배 반이 「크게」 한마디로 뭉개지지 않게
const MUL_N = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const MUL_WORD = (m) => {
  if (m >= 1.95) { const w = Math.floor(m + 0.05), half = m - w >= 0.45; return w <= 10 ? `${MUL_N[w]} 배${half ? ' 반' : ''}` : '열 배 넘게'; }
  if (m > 0 && m <= 0.55) return m <= 0.3 ? '서너 배' : '두 배';
  const a = Math.abs(m - 1); return a >= 0.45 ? '크게' : a >= 0.2 ? '꽤' : '조금';
};
const CK_N = { 싸움: '싸움', 비무: '비무', 위협: '남을 겁줄 때', 풍모: '사람을 대할 때', 흥정: '흥정할 때', 장사: '장사할 때', 술: '술자리에서', 협행: '남을 도울 때', 가르침: '가르칠 때', 독: '독을 다룰 때', 아이: '아이들 싸움' };
LIFE.traitProse = function (t, P) {
  const fx = t.fx || {}, out = [];
  const lv = P ? tMult(P, t) : 1;
  { const ax = LIFE.EG && LIFE.EG.traitAxis ? LIFE.EG.traitAxis(t) : null; if (ax) { const g = {}; for (const [k, m] of Object.entries(ax)) (g[MUL_WORD(m)] || (g[MUL_WORD(m)] = [])).push(k); for (const [w, ks] of Object.entries(g)) { const deg = /배/.test(w) ? w + '로' : { 크게: '훨씬', 꽤: '꽤', 조금: '조금 더' }[w] || w; out.push(`${ks.length === 3 ? '정·기·신을 모두' : '정·기·신 가운데 ' + ks.join('·') + J(ks[ks.length - 1], '을를').slice(-1)} 남보다 ${deg} 깊이 닦는다. ${/배|훨씬/.test(deg) ? '남이 멈추는 끝을 넘어선다' : '끝이 남보다 조금 멀다'}`); } } } // 특성의 배율(engine/edge.js EG.traitAxis)
  for (const [k0, v] of Object.entries(fx.stat || {})) { const k = statName(k0); if (typeof v === 'number') out.push(`${J(k, '이가')} ${FX_WORD(v * lv)} ${v > 0 ? '낫다' : '못하다'}`); }
  for (const [k, v] of Object.entries(fx.check || {})) if (typeof v === 'number' && v) out.push(`${CK_N[k] || statName(k) + ' 쪽 일'}${CK_N[k] && /때|서$/.test(CK_N[k]) ? '' : '에서'} ${FX_WORD(v * lv)} ${v > 0 ? '유리하다' : '불리하다'}`);
  for (const [k, v] of Object.entries(fx.cap || {})) if (typeof v === 'number') out.push(`${k}${J(k, '이가').slice(-1)} 자랄 수 있는 끝이 ${FX_WORD(v / 2)} ${v > 0 ? '높다' : '낮다'}`);
  const mk = (key, txtUp, txtDn) => { const v = fx[key]; const m = v && typeof v === 'object' && typeof v.mul === 'number' ? v.mul : typeof v === 'number' && key !== 'resolve' ? null : null; if (m != null) { const mm = 1 + (m - 1) * lv; out.push(`${mm >= 1 ? txtUp : txtDn} ${MUL_WORD(mm)} ${mm >= 1 ? '빠르다' : '더디다'}`.replace('빠르다 빠르다', '빠르다')); } };
  mk('train', '수련이', '수련이'); mk('enlight', '깨달음이', '깨달음이'); mk('ng', '내공이 쌓이는 것이', '내공이 쌓이는 것이');
  if (fx.real && fx.real.mul) out.push(`싸울 때마다 남는 것이 ${MUL_WORD(fx.real.mul)} 많다`);
  if (fx.bond && fx.bond.rate) out.push(fx.bond.rate >= 1 ? `사람과 ${MUL_WORD(fx.bond.rate)} 쉽게 가까워진다` : `사람과 쉽게 가까워지지 않는다`);
  if (typeof fx.resolve === 'number') out.push(`목숨을 걸면 ${FX_WORD(fx.resolve / 2)} 기세가 오른다`);
  if (fx.real && fx.real.gain) out.push('싸울 때마다 남는 것이 많다');
  if (fx.inner) out.push('싸울 때 힘이 더 실린다');
  if (fx.mastery) for (const k of Object.keys(fx.mastery)) out.push(k === '모두' ? '무공을 남보다 깊이 익힐 수 있다' : `${k} 무공을 남보다 깊이 익힐 수 있다`);
  if (typeof fx.life === 'number') out.push(fx.life > 0 ? '명이 길 것 같다' : '명이 짧을 것 같다');
  if (fx.death) out.push('목숨이 위태로운 고비가 올 것 같다');
  if (fx.ng && typeof fx.ng === 'object' && !fx.ng.mul) for (const v of Object.values(fx.ng)) if (typeof v === 'number') { out.push(`내공이 쌓이는 것이 ${MUL_WORD(v)} ${v >= 1 ? '빠르다' : '더디다'}`); break; }
  const mulIn = o => { if (!o || typeof o !== 'object') return null; if (typeof o.mul === 'number') return o.mul; for (const v of Object.values(o)) { const m = mulIn(v); if (m != null) return m; } return null; };
  if (fx.ng && typeof fx.ng === 'object' && !out.some(x => /내공이 쌓이/.test(x))) { const m = mulIn(fx.ng); if (m != null) out.push(`내공이 쌓이는 것이 ${MUL_WORD(m)} ${m >= 1 ? '빠르다' : '더디다'}`); }
  if (fx.capa) { const m = mulIn(fx.capa); if (m != null) out.push(`단전이 ${MUL_WORD(m)} ${m >= 1 ? '넓다' : '좁다'}`); }
  if (fx.flow) out.push(fx.flow.cap < 0 ? '기운이 뜻대로 돌지 않는다' : '기운이 잘 돈다');
  if (fx.grow) { const m = mulIn(fx.grow); const ks = Object.keys(fx.grow).filter(k => k !== 'mul'); if (m != null) out.push(`${ks.length ? ks.slice(0, 3).join('·') + '이(가)' : '몸이'} ${MUL_WORD(m)} ${m >= 1 ? '잘 자란다' : '더디게 자란다'}`.replace('이(가)', ks.length ? J(ks[Math.min(2, ks.length - 1)], '이가').slice(-1) : '')); }
  if (fx.career) for (const [k, v] of Object.entries(fx.career)) { const m = mulIn({ v }); if (m != null) { out.push(`${k} 일에 ${m >= 1 ? '재주가 있다' : '서툴다'}`); break; } }
  if (fx.bond && typeof fx.bond.start === 'number') out.push(fx.bond.start > 0 ? '처음 보는 사람도 쉽게 마음을 연다' : '처음 보는 사람이 쉽게 다가오지 않는다');
  if (Array.isArray(fx.outer)) for (const o of fx.outer) if (o && o.when) out.push(`${o.when}에서 ${o.mul >= 1 ? '힘이 난다' : '힘이 빠진다'}`);
  if (fx.fiber || fx.fiberShift) out.push((fx.fiber || fx.fiberShift) > 0 ? '속근이 많은 몸이다' : '지근이 많은 몸이다');
  if (fx.break) out.push('경지의 벽을 넘기가 ' + ((typeof fx.break === 'number' ? fx.break : 1) > 0 ? '수월하다' : '어렵다'));
  if (fx.aging) out.push('늙는 것이 남과 다르다');
  if (fx.luck) out.push('운이 따른다');
  if (fx.eventRate) out.push((mulIn({ v: fx.eventRate }) || 1) >= 1 ? '이런저런 일이 자주 생긴다' : '일이 잘 생기지 않는다');
  if (fx.deviate) out.push((mulIn({ v: fx.deviate }) || 1) >= 1 ? '수련하다 기혈이 뒤틀리기 쉽다' : '기혈이 잘 뒤틀리지 않는다');
  if (fx.immune) out.push(`${[].concat(fx.immune).join('·').replace(/ 판정/g, '')}에 흔들리지 않는다`);
  // 세부 능력치(data/traits_tune.js): 크게 움직이는 것부터 셋, 단련 배율, 단련 한계
  if (fx.bd) { const l = Object.entries(fx.bd).filter(([, v]) => typeof v === 'number' && v).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])); if (l.length) { const up = l.filter(x => x[1] > 0).slice(0, 4), dn = l.filter(x => x[1] < 0).slice(0, 3); if (up.length) out.push(`${up.map(x => x[0]).join('·')}${J(up[up.length - 1][0], '이가').slice(-1)} ${FX_WORD(up[0][1] / 2)} 낫다`); if (dn.length) out.push(`${dn.map(x => x[0]).join('·')}${J(dn[dn.length - 1][0], '이가').slice(-1)} ${FX_WORD(dn[0][1] / 2)} 못하다`); } } // 숫자 대신 말로(플레이어 글 숫자 금지)
  if (fx.bdg) { const l = Object.entries(fx.bdg).filter(([, v]) => typeof v === 'number' && v !== 1); if (l.length) { const up = l.filter(x => x[1] > 1), dn = l.filter(x => x[1] < 1); if (up.length) out.push(`${up.map(x => x[0] === '모두' ? '몸 전체' : x[0]).join('·')} 단련이 ${MUL_WORD(Math.max(...up.map(x => x[1])))} 빨리 붙는다`); if (dn.length) out.push('단련이 더디게 붙는다'); } }
  if (fx.bdcap) out.push('단련으로 오를 수 있는 끝이 남보다 높다');
  if (fx.prodigy) out.push(fx.prodigy >= 1 ? '드러나면 고수와 문파가 제자로 삼으려 다투고, 맞선 편이 견제한다' : '드러나면 고수와 문파가 눈독을 들인다');
  // 원문에서 숫자·기호가 든 대목은 위에서 말로 옮겼으니 버리고, 말로만 된 대목을 남긴다
  const rest = (/[0-9`×±+−%]/.test(String(t.e || '')) ? String(t.e || '').split(/[,]\s*|\.\s+/) : String(t.e || '').split(/\.\s+/)).map(x => x.trim().replace(/\.+$/, '')).filter(x => x.length >= 3 && !/[0-9`×±+−%]|판정|배율|상한|DC/.test(x));
  const all = out.concat(rest);
  return all.length ? all.join('. ') + '.' : '어떤 결인지 아직 잘 모르겠다.';
};
// 특성 설명은 한 줄만(2026-12-08 사용자: "도재 → 도(刀)류 무공의 성취가 빨라진다." 같은 식. 짐작하는 말은 넣지 않는다)
// 특성의 보이는 등급(data/traits_more.js TRAIT_GRADE): { g: 이름, i: 사다리 칸, bad: 흠인가, mix: 양날인가 }. 후천 특성은 「후천」
const TIER_TO8 = { 범품: '범품', 하품: '하품', 중품: '중품', 상품: '상품', 극품: '극품', 천품: '신품' }, TIER_TOFLAW = { 범품: '가벼운 흠', 하품: '가벼운 흠', 중품: '무거운 흠', 상품: '무거운 흠', 극품: '천형', 천품: '천형' };
LIFE.traitGrade = function (t) {
  if (!t) return { g: '범품', i: 0, bad: false, mix: false };
  const bad = t.good === 0, mix = t.good === 2, G8 = G.GRADE8 || [], F3 = G.FLAW3 || [];
  if (t.c === '후천' && !(G.TRAIT_GRADE || {})[t.n]) return { g: '후천', i: bad ? 1 : 2, bad, mix, acq: true };
  const g = (G.TRAIT_GRADE || {})[t.n] || (bad ? TIER_TOFLAW : TIER_TO8)[t.tier || '범품'] || (bad ? '가벼운 흠' : '범품');
  return { g, i: bad ? F3.indexOf(g) : G8.indexOf(g), bad, mix };
};
LIFE.traitLine = function (t, P) {
  const d = G.TRAIT_LINE && G.TRAIT_LINE[t.n];
  if (d) return d;
  const s = LIFE.traitProse(t, P).split('. ')[0].replace(/\.?$/, '.');
  return s;
};
LIFE.aptView = function (P) {
  const W = G.APT_WORD; if (!W) return [];
  return ['근골', '오성', '심성', '풍모'].map(k => {
    // 13단계(data/traits_more.js APT_GRADE): 값으로 등급을 고른다
    const v = P.apt[k] ?? 50, q = aptTop(v), pct = 1 - q, T = G.APT_GRADE, i = Math.max(0, T.findIndex(x => v >= x[0]));
    return { k, word: W[k][i] || W[k][W[k].length - 1], grade: T[i][1], rare: rareText(q), fill: pct, cls: i <= 2 ? 'top' : i <= 5 ? 'hi' : i >= 11 ? 'bot' : i >= 9 ? 'lo' : 'mid' };
  });
};
// 근섬유: 속근(빠르고 쉬 지친다)과 지근(느리지만 오래 버틴다)의 비율. 순발·지속의 한계를 가른다
LIFE.fiberText = P => { const f = P.fiber || 0; return f >= 15 ? '속근이 많다 — 순간은 빠르나 쉬 지친다' : f >= 5 ? '속근이 조금 많다' : f <= -15 ? '지근이 많다 — 느리지만 오래 버틴다' : f <= -5 ? '지근이 조금 많다' : '속근과 지근이 고르다'; };
// 몸과 마음: 숫자 대신 말로. 바탕값(경지 배율을 뺀 값)으로 말을 고르고, 막대는 지금 경지에서 이 몸이 닿을 수 있는 끝까지 얼마나 채웠는지다
const STAT_USE = { 근력: '힘이 붙으면 무거운 일도, 내리치는 칼도 달라질 것 같다', 근질: '근육이 여물면 힘이 오래 갈 것 같다', 발경: '내공을 한곳에 터뜨리는 데 쓰이는 것 같다', 순발: '빠르면 먼저 거리를 좁힐 수 있을 것 같다', 지속: '오래 끄는 싸움에서 버티는 데 쓰이는 것 같다', 반응: '먼저 보고 먼저 움직이는 데 쓰이는 것 같다', 체력: '쓰러지지 않고 버티는 데 쓰이는 것 같다', 강골: '뼈가 단단하면 맞아도 덜 다칠 것 같다', 회복: '상처와 병이 낫는 빠르기와 이어진 것 같다', 정교: '칼끝이 노린 데로 가는 데 쓰이는 것 같다', 유연: '피하고 흘리는 몸놀림과 이어진 것 같다', 수읽기: '상대의 다음 수를 읽는 데 쓰이는 것 같다', 이해: '이치를 알아듣고, 내게 무엇이 모자란지 아는 데 쓰이는 것 같다', 지략: '꾀와 셈에 쓰인다', 학식: '글과 옛일에 쓰인다', 정신력: '관문 앞이나 마가 낄 때 버티는 데 쓰이는 것 같다', 의지: '목숨을 걸 때 끝까지 버티는 데 쓰이는 것 같다', 성품: '사람을 대할 때 드러난다' };
const BASE_WORD = [[6, '아직 여림'], [16, '서투름'], [30, '어설픔'], [46, '보통 사람만큼'], [60, '제법임'], [75, '단련됨'], [95, '잘 다듬어짐'], [115, '빼어남'], [135, '남다름'], [160, '드묾'], [200, '사람의 끝에 가까움'], [1e9, '사람의 끝에 닿음']];
const baseWord = v => BASE_WORD.find(x => v < x[0])[1];
// 경지가 키운 실제의 몸(2026-12-15 사용자: 「수치에 뽕맛이 없다」). 바탕 말만 보이면 절정 고수의 힘도 「보통 사람만큼」으로 읽혔다.
// 바탕값 × 경지 배율(MULT)을 보통 사람(바탕 마흔여섯)에 견주어, 몇 곱절인지를 갈래마다 다른 말로 보인다. 바탕 말은 born으로 남긴다
const EFF_EDGE = [1.6, 2.5, 4, 7, 12, 20];
const EFF_BR = {
  힘: ['장정 둘을 당해 낸다', '황소를 넘어뜨린다', '바위를 쪼갠다', '쇠를 맨손으로 꺾는다', '주먹 한 번에 성벽이 울린다', '산을 밀어낼 듯하다'],
  속도: ['눈이 겨우 따라간다', '잔상이 남는다', '그림자만 스친다', '바람을 앞지른다', '움직임이 보이지 않는다', '땅을 접어 걷는 듯하다'],
  맷집: ['몽둥이쯤은 버틴다', '칼날이 겉돈다', '도검이 잘 박히지 않는다', '쇠몽둥이도 튕겨 낸다', '도검이 들지 않는다', '금강불괴에 가깝다'],
  기술: ['손끝이 정확하다', '노린 곳을 놓치지 않는다', '바늘귀를 꿰뚫는다', '초식이 저절로 이어진다', '손이 마음보다 먼저 간다', '초식의 틀을 벗어났다'],
  지능: ['한 번 보면 안다', '수를 셋 앞서 본다', '남의 무공을 보고 꿰뚫는다', '천기를 엿본다', '천기를 엿본다', '천기를 엿본다'],
  마음: ['흔들림이 없다', '태산 같은 심지다', '물처럼 고요하다', '명경지수의 마음이다', '명경지수의 마음이다', '명경지수의 마음이다'],
};
const EFF_SUB = ['장정의 곱절', '범인의 몇 곱절', '범인의 열 곱절에 가깝다', '사람의 틀을 넘었다', '초인의 영역이다', '사람의 몸이라 보기 어렵다'];
const EFF_SUB_MIND = ['남보다 한결 낫다', '남의 몇 곱절', '남의 열 곱절에 가깝다', '사람의 틀을 넘었다', '초인의 영역이다', '사람이라 보기 어렵다'];
const effIdx = r => { let i = -1; for (let k = 0; k < EFF_EDGE.length; k++) if (r >= EFF_EDGE[k]) i = k; return i; };
const effWord = (b, v, m, sub) => { const i = effIdx(v * m / 46); return i < 0 ? baseWord(v) : (sub ? (BODY_BR.has(b) ? EFF_SUB : EFF_SUB_MIND) : EFF_BR[b])[i]; };
LIFE.effWord = effWord;
LIFE.bodyView = function (P) {
  return Object.keys(BRANCH).map(b => {
    const know = baseOf(P, '이해') >= 35, subs = BRANCH[b].map(([s]) => { const v = baseOf(P, s), cap = statCap(P, s), m = MIND.has(b) ? Math.pow(1.25, P.enl) : MULT[P.realm]; return { s, word: effWord(b, v, m, true), born: baseWord(v), fill: cap > 0 ? Math.min(1, (P.st[s] || 0) / cap) : 0, use: know || MIND.has(b) ? STAT_USE[s] || '' : '어디에 쓰이는지 아직 잘 모르겠다', capWord: know ? effWord(b, cap / m, m, true) : null }; });
    const v = branchBase(P, b), m = MIND.has(b) ? Math.pow(1.25, P.enl) : MULT[P.realm]; return { b, word: effWord(b, v, m), born: baseWord(v), fill: subs.reduce((a, x) => a + x.fill, 0) / subs.length, subs };
  });
};
// 그릇 하나의 체계(2026-12-02): 근골·오성·심성을 품(범품~천품) 하나로 보인다. 힘·속도·맷집은 근골 안에, 기술·지능은 오성 안에, 마음은 심성 안에 든다.
// 품 = 타고난 바탕(같은 나이 사람 가운데 몇째인지) + 경지와 깨달음이 바꾼 몸과 머리. 화경에 이르면 타고난 근골이 중품이어도 극품까지 오른다(환골탈태)
const GRADE6 = ['범품', '하품', '중품', '상품', '극품', '천품'];
const AXIS = { 근골: ['힘', '속도', '맷집'], 오성: ['기술', '지능'], 심성: ['마음'] };
// 정·기·신(2026-12-03 사용자 요청): 보이는 자질은 셋뿐이다. 속 이름(근골·심성·오성·풍모)은 데이터와 판정에 그대로 두고, 보이는 곳에서만 바꿔 부른다.
// 정(精) = 근골: 몸(힘·속도·맷집). 내공이 쌓이는 빠르기도 몸이 받친다(talent.js qiMul).
// 기(氣) = 심성: 기운을 다스리는 바탕. 심성이 받치는 정신력이 영약 흡수·주화입마·마기 판정을, 심성이 경지 관문을 가른다.
// 신(神) = 오성: 깨우침(기술·지능). 풍모는 신 아래 풍채로 보인다. 기연은 여전히 숨은 자질이다
const APT_NAME = { 근골: '정', 심성: '기', 오성: '신', 풍모: '풍채', 기연: '기연' };
const APT_ORDER = ['근골', '심성', '오성'];
LIFE.APT_NAME = APT_NAME;
LIFE.aptName = k => APT_NAME[k] || k;
// 판정 이름·특성 효과의 열쇠(자질:근골, 풍모 등)를 보이는 이름으로
const statName = s => { s = String(s || '').replace(/^자질:/, ''); return APT_NAME[s] || s; };
LIFE.statName = statName;
// 짧은 표시 문구(해금 이름, 선택지 꼬리말) 안의 옛 자질 이름을 바꾼다. 조사는 새 이름의 받침에 맞춘다. 줄글에는 쓰지 않는다
const JOSA_PAIR = { 이: '이가', 가: '이가', 을: '을를', 를: '을를', 은: '은는', 는: '은는', 과: '과와', 와: '과와' };
LIFE.aptLabel = s => typeof s === 'string' ? s.replace(/(근골|오성|심성|풍모)(이|가|을|를|은|는|과|와)?(?![가-힣])/g, (m, k, j) => j ? J(APT_NAME[k], JOSA_PAIR[j]) : APT_NAME[k]) : s;
function bornGrade(v) { const q = aptTop(v); return q < 0.001 ? 5 : q < 0.01 ? 4 : q < 0.1 ? 3 : q < 0.35 ? 2 : q < 0.75 ? 1 : 0; }
function liftOf(P, k) {
  if (k === '근골') return (P.realm >= 7 ? 3 : P.realm >= 6 ? 2 : P.realm >= 4 ? 1 : 0) + (P.flags && P.flags.rejuv ? 1 : 0);
  if (k === '오성') return P.enl >= 4 ? 2 : P.enl >= 2 ? 1 : 0;
  return P.enl >= 5 ? 2 : P.enl >= 3 || P.realm >= 6 ? 1 : 0;
}
// 그릇의 말은 스무 단계다(2026-12-02 사용자 요청). 품과 같은 잣대(타고난 몫의 드묾 + 경지·깨달음이 올린 만큼)를 스무 칸으로 나눈다
const AXIS_WORD20 = {
  근골: ['병골', '허약한 골격', '골격이 약함', '여린 몸', '조금 여림', '보통의 몸', '쓸 만한 몸', '단단한 편', '다부진 몸', '골격이 좋음', '무골', '타고난 골격', '빼어난 골격', '드문 골격', '기골이 장대함', '천고의 골격', '금강의 바탕', '하늘이 내린 몸', '신선의 골격', '천상의 신체'],
  오성: ['몇 번을 들어도 모름', '깨우침이 더딤', '이해가 더딘 편', '조금 더딤', '배운 만큼은 함', '보통의 머리', '눈치가 있음', '머리가 잘 돎', '이해가 빠른 편', '총명함', '깨우침이 빠름', '하나를 들으면 셋을 앎', '영민함', '남다른 총기', '하나를 들으면 열을 앎', '드문 총기', '천재', '귀재', '하늘이 낸 총기', '천상의 혜안'],
  심성: ['바람 앞의 등불', '기운이 쉬 흩어짐', '기혈이 여림', '조금 여림', '여린 듯 버팀', '보통의 기운', '차분한 편', '기운이 고름', '기혈이 든든함', '기운이 맑음', '흔들림이 적음', '기운이 깊음', '고요한 단전', '강철 같은 심지', '큰 그릇', '태산 같은 기상', '바다 같은 기운', '부동심', '명경지수', '천상의 기운'],
};
const GRADE_EDGE = [0, 0.125, 0.456, 1, 2, 3, 4]; // 품 경계(드묾의 -log10)
function axisStep(P, k) {
  const L = -Math.log10(Math.max(1e-6, aptTop(P.apt[k] ?? 50))), born = bornGrade(P.apt[k] ?? 50);
  const within = clamp((L - GRADE_EDGE[born]) / (GRADE_EDGE[born + 1] - GRADE_EDGE[born]), 0, 0.999);
  // 경지·깨달음이 올려 주는 몫은 타고난 품에서 한 품 반을 넘지 못한다. 맨 윗말(천상의 ○○)은 천품(천에 하나)으로 나서
  // 그 안에서도 위쪽이거나 깨달음이 크게 더해진 사람에게만 붙는다(2026-12-03 사용자 지적: 천상의 혜안이 너무 쉽다)
  const lift = liftOf(P, k);
  let x = Math.min(5.999, born + within + lift);
  if (born < 5) x = Math.min(x, born + 1.35);
  let idx = clamp(Math.floor(x / 6 * 20), 0, 19);
  if (idx === 19 && !(born === 5 && within + lift * 0.25 >= 0.7)) idx = 18;
  return idx;
}
LIFE.axisStep = axisStep;
const AXIS_WHY = { 근골: '경지를 지나며 몸이 바뀌었다', 오성: '깨달음이 머리를 틔웠다', 심성: '겪은 일과 깨달음이 기운을 다졌다' };
// 정·기·신 셋을 보인다. key는 속 이름, k는 보이는 이름. extra는 그 아래 한 줄씩 붙는 것(기: 지금 내공과 운용, 신: 풍채)
LIFE.gradeView = function (P) {
  const body = LIFE.bodyView(P), byB = Object.fromEntries(body.map(x => [x.b, x]));
  const out = APT_ORDER.map(k => {
    const born = bornGrade(P.apt[k] ?? 50), g = Math.min(5, born + liftOf(P, k)), facets = AXIS[k].map(b => byB[b]).filter(Boolean);
    return { key: k, k: APT_NAME[k], g: GRADE6[g], gi: g, born: GRADE6[born], lifted: g > born, why: g > born ? AXIS_WHY[k] : '', word: AXIS_WORD20[k][axisStep(P, k)], step: axisStep(P, k), facets, extra: [] };
  });
  out[1].extra.push(['내공', P.realm > 0 || effQi(P) >= 1 ? LIFE.qiWords(P) : '아직 쌓인 내공이 없다'], ['운용', P.arts.length ? LIFE.flowWords(P) : '기운을 돌려 본 적이 없다']);
  const lt = P.apt.풍모 >= 72 ? '빼어남' : P.apt.풍모 <= 37 ? '못남' : '보통';
  out[2].extra.push(['풍채', `${(LIFE.aptView(P).find(a => a.k === '풍모') || {}).word || ''} (${lt})`]);
  return out;
};
// 품이 오르면 기록에 남긴다
function gradeNote(P) {
  const seen = P.flags.gseen || (P.flags.gseen = {});
  for (const [k] of Object.entries(AXIS)) {
    const g = Math.min(5, bornGrade(P.apt[k] ?? 50) + liftOf(P, k));
    const pkG = P.flags.gpeak || (P.flags.gpeak = {}); /* 품이 내려갔다 다시 오를 때마다 「하품에 이르렀다」가 세 번(2026-12-16 정독). 처음 닿는 품만 알린다 */
    if (seen[k] != null && g > seen[k] && g > (pkG[k] ?? seen[k])) say(P, `${k === '근골' ? '뼈마디가 새로 맞춰지는 듯했다' : k === '오성' ? '막혀 있던 머리가 트였다' : '단전의 기운이 한결 고요하고 깊어졌다'}. ${J(APT_NAME[k], '이가')} <b>${GRADE6[g]}</b>에 이르렀다.`, 'big');
    seen[k] = g; pkG[k] = Math.max(pkG[k] ?? g, g);
  }
}
LIFE.GRADE6 = GRADE6;
function birthFamily(P) {
  if (!G.DREAMS) return;
  const og = P.origin, orphan = (og.tag || []).includes('고아');
  // 명문의 핏줄(그 문파 어른의 손주·세가 직계·교주의 혈통): 집안 사람은 그 자리에 맞게 닦은 무인이다(2026-12-09 사용자: 남궁 직계인데 아버지가 삼류, 형제가 범인).
  // 아버지는 위상에 따라 일류~화경, 어머니는 무가에서 시집온 사람, 손위 형제는 나이만큼 닦아 두고 해마다 그 집 자리만큼 오른다(npcLife sectBand)
  const hf0 = og.join && og.join[0] && facDef(og.join[0]);
  const house = hf0 && (og.rank || 0) >= 1 && ['sect', 'clan', 'demon', 'shadow', 'beggar'].includes(hf0.lad) ? hf0 : null;
  const hp = house ? Math.min(3, Math.max(1, house.prestige || 1)) + ((og.rank || 0) >= 4 ? 1 : 0) : 0;
  const famBand = key => !house ? (og.martial ? [1, 3] : [0, 0]) : key === '아버지' ? ((og.rank || 0) >= 4 ? [6, 6] : [Math.min(5, 2 + hp), Math.min(5, 3 + hp)]) : [Math.min(4, hp), Math.min(4, 1 + hp)];
  for (const [key, sex] of [['아버지', 'm'], ['어머니', 'f']]) {
    const n = makeNpc(P, key, [0, 0], { sex, surname: key === '아버지' ? P.surname : undefined, martial: !!og.martial || !!house, band: famBand(key) });
    if (house) { n.fid = house.id; n.org = house.n; n.martial = true; }
    n.age = 22 + Math.floor(P.R() * 15); n.home = P.home; n.career = og.career; n.family = true;
    n.married = P.year;
    n.temper = pk(P, G.PARENT_TEMPER); n.backstory = sex === 'm' ? pk(P, G.FATHER_STORY[og.martial ? 'martial' : og.wealth >= 3 ? 'rich' : og.wealth >= 1 ? 'mid' : 'poor']) : pk(P, G.MOTHER_STORY);
    n.alive = !orphan && !(key === '아버지' && /유복자/.test(og.n)); n.missing = orphan; meet(P, n, key); n.rels.push('가족'); n.bond = 65;
    n.traits = parentTraits(P, og);
    n.trKnown = []; // 부모의 타고난 것은 처음엔 모른다. 자라며 부모에게 듣는다(parentTales)
    // 갓난아이는 부모 이름만 안다. 성정·젊은 날 이야기는 자라며 듣는다(parentTales, 2026-12-04 사용자 지적)
    say(P, `${key} ${n.name}.${orphan ? ' 아이가 기억할 무렵에는 곁에 없었다.' : ''}`, 'bond');
  }
  // 손위 형제 나이는 두세 살 터울로 쌓는다(쌍둥이는 드물게). 전에는 따로 굴려 두 살이 둘, 한 살과 갓난아이가 붙곤 했다
  const sibAges = []; for (let i = 0, cnt = Math.floor(P.R() * 5), a = 1 + Math.floor(P.R() * 3); i < cnt && a <= 14; i++) { sibAges.push(a); a += P.R() < 0.05 ? 0 : 2 + Math.floor(P.R() * 2); }
  sibAges.reverse();
  for (let i = 0; i < sibAges.length; i++) {
    const n = makeNpc(P, '형제자매', [0, 0], { band: [0, 0], surname: P.surname, martial: !!og.martial || !!house }); n.age = sibAges[i]; n.home = P.home; n.family = true;
    if (house) { n.fid = house.id; n.org = house.n; n.martial = true; n.realm = sibAges[i] >= 12 ? 2 : sibAges[i] >= 8 ? 1 : 0; n.g = COMMON_GRADE[n.realm]; n.shown = n.realm; }
    meet(P, n, '형제자매'); n.rels.push('가족'); n.bond = 40; n.alive = !orphan; n.missing = orphan;
    say(P, `먼저 태어난 ${n.sex === 'f' ? '딸' : '아들'} ${n.name}, ${n.age}살.${orphan ? ' 지금은 생사를 모른다.' : ''}`, 'bond');
  }
  // 명문의 할아버지: 그 집의 장로·원로(교주의 혈통은 아버지가 곧 수장이라 따로 두지 않는다)
  if (house && (og.rank || 0) < 4) {
    const gt = house.lad === 'clan' ? '원로' : '장로', gp = makeNpc(P, '할아버지', [0, 0], { sex: 'm', surname: P.surname, martial: true, band: [5, Math.min(6, 3 + hp)] });
    gp.age = 58 + Math.floor(P.R() * 18); gp.fid = house.id; gp.org = house.n; gp.martial = true; gp.home = P.home; gp.family = true; gp.kinOf = '아버지'; gp.know = 2;
    meet(P, gp, '친척'); gp.rels = gp.rels.filter(x => x !== '아는 사람'); gp.role = '할아버지'; gp.title = `${house.n}의 ${gt}`; gp.bond = 45; gp.alive = !orphan;
    say(P, `할아버지 ${gp.name}, ${house.n}의 ${gt}.`, 'bond');
  }
  P.flags.houseKin = house ? { fid: house.id, hp } : null;
  inherit(P);
  const cultHome = ((og.join || [])[0] && ['demon', 'shadow'].includes((facDef(og.join[0]) || {}).lad)) || /마교|교도/.test(og.n || ''); /* 마교 집안 아이 이름을 절의 노승이 지어 주지 않는다(2026-12-16 1배 QA) */
  const dream = pk(P, G.DREAMS), sign = pk(P, cultHome ? G.BIRTH_SIGNS.filter(x => !/절|부처|노승|스님/.test(x.t)) : G.BIRTH_SIGNS);
  birthFx(P, dream.fx); birthFx(P, sign.fx);
  birthFx(P, og.birthFx);
  P.birthDream = dream.t; P.birthSign = sign.t; P.earlyUsed = new Set();
  say(P, `태몽 — ${dream.t}.`, 'birth'); say(P, sign.t, 'birth');
}
// 부모에게 듣는 것(2026-12-02): 함께 사는 동안 부모가 제 젊은 날 이야기를 하며 부모의 타고난 것이 하나씩 알려지고,
// 가끔은 부모가 먼저 알아본 내 타고난 것(천품·극품 제외)을 말해 준다
function parentTales(P) {
  if (P.age < 4 || P.age > 15 || P.captivity) return;
  // 산문에 들어간 아이는 부모와 함께 살지 않는다. 명절에 집에 다니러 간 해에만 듣는다(2026-12-03 사용자 지적: 내문제자인데 부모 이야기가 자꾸 나온다)
  const away = settledIn(P);
  if (away && P.R() >= 0.3) return;
  let visit = away;
  const go = () => { if (visit) { visit = false; say(P, pk(P, ['명절을 맞아 산문의 허락을 받고 집에 다니러 갔다.', '설 무렵 사흘 말미를 얻어 집에 내려갔다.', '추석에 집에 다니러 갔다. 문 앞에서 부모가 한참 나를 위아래로 훑었다.']), 'bond'); } };
  for (const par of familyOf(P).filter(b => (b.rels.includes('아버지') || b.rels.includes('어머니')) && b.alive && !b.apart && !b.missing)) {
    const key = par.rels.includes('아버지') ? '아버지' : '어머니', kn = par.trKnown || (par.trKnown = []);
    const left = (par.traits || []).filter(x => !kn.includes(x));
    if (left.length && P.R() < 0.25) {
      const x = left[0]; kn.push(x); const xo = J(x, '을를').slice(x.length);
      go();
      say(P, pk(P, [`${J(key, '이가')} 젊은 날 이야기를 들려주었다. ${key} 자신이 「${x}」${xo} 타고나서 겪은 일들이었다.`, `${J(key, '이가')} "나도 너만 할 때는…" 하며 웃었다. ${key}에게 「${x}」${J(x, '이가').slice(x.length)} 있다는 것을 그때 알았다.`, `밤에 ${J(key, '이가')} 제 어린 시절 이야기를 했다. 「${x}」 때문에 겪은 일들이었다.`]), 'bond');
      continue;
    }
    // 부모의 사연(2026-12-04): 태어날 때 늘어놓지 않고 자라며 보고 듣는다. 들은 뒤에야 인연 정보의 사연 칸에 남는다
    if (par.backstory && !par.past && P.age >= 6 && P.R() < 0.3) {
      go(); par.past = `${par.backstory}.`;
      say(P, pk(P, [`철이 들면서 ${key}의 모습이 눈에 들어오기 시작했다. ${par.backstory}.`, `이웃 어른이 ${key} 이야기를 해 주었다. ${par.backstory}.`, `${J(key, '을를')} 오래 지켜보다 알게 되었다. ${par.backstory}.`]), 'bond');
      continue;
    }
    if (P.age >= 5 && P.R() < 0.1) {
      const mine = P.traits.filter(t => P.hidden.includes(t.id) && !['천품', '극품'].includes(t.tier));
      if (!mine.length) continue;
      const t = pk(P, mine); P.hidden = P.hidden.filter(id => id !== t.id);
      go();
      say(P, t.good === 1 && !/노름|손버릇|도벽|색|술|살기|독/.test(t.n) ? `${J(key, '이가')} 이웃에게 내 자랑을 하는 것을 들었다. 내게 「${t.n}」${J(t.n, '이가').slice(t.n.length)} 있다고 했다.` : `${J(key, '이가')} 걱정스레 말했다. "너는 어려서부터 그랬다." 내게 「${t.n}」${J(t.n, '이가').slice(t.n.length)} 있다는 것을 그때 알았다.`, 'bond');
      return;
    }
  }
}
// 외가·친가 어른(2026-12-04 사용자 지적: 처음부터 다 드러낼 필요 없다). 부모에게 이야기로 먼저 듣고, 나중에 부모를 따라 찾아가 처음 뵌다.
// 들은 사람은 heard로 표시하고 아는 정도 1에 머문다. 이미 돌아가신 분은 이야기로만 남는다
const KIN_TALE = [['외할아버지', 'm', '어머니'], ['외할머니', 'f', '어머니'], ['할아버지', 'm', '아버지'], ['할머니', 'f', '아버지'], ['큰아버지', 'm', '아버지'], ['고모', 'f', '아버지'], ['외삼촌', 'm', '어머니'], ['이모', 'f', '어머니']];
function kinTales(P) {
  if (P.age < 5 || P.age > 16 || P.captivity || !G.PLACES2) return;
  if (P.closed || P.plan === '폐관' || settledIn(P)) return; // 산문에 들어 살거나 폐관 중이면 부모 곁에서 친척 이야기를 듣지 못한다(2026-12-15 정독: 폐관한 해에 「어머니가 제사상을 차리며 일러 주었다」)
  const fam = familyOf(P), par = side => fam.find(b => b.rels.includes(side) && b.alive && !b.missing && !b.apart);
  const kin = P.bonds.filter(b => b.kinOf);
  // 찾아가 뵙기: 들은 어른 가운데 살아 있는 분, 부모가 함께 갈 수 있을 때
  const heard = kin.filter(b => b.heard && b.alive !== false && par(b.kinOf));
  if (heard.length && P.age >= 7 && !settledIn(P) && P.R() < 0.25) {
    const n = pk(P, heard), side = n.kinOf;
    n.heard = false; n.know = Math.max(n.know || 1, 2); n.bond = (n.bond || 0) + 15; n.met = P.year; n.log.push(`${P.age}세 · 처음 뵙다`);
    say(P, `${J(side, '을를')} 따라 ${placeName(n.home)}에 다니러 갔다. 이야기로만 듣던 ${n.role} ${J(n.name, '을를')} 처음 뵈었다. ${pk(P, n.sex === 'm' ? ['한참 내 얼굴을 들여다보더니 "네 어미 어릴 적이랑 똑같구나" 하고 웃었다.', '말수가 적었다. 떠나는 날 아침 말없이 엽전 꾸러미를 쥐여 주었다.', '마당에서 장작을 패다가 도끼를 내려놓고 나를 번쩍 안아 올렸다.'] : ['부엌에서 나오다 나를 보고 앞치마에 손을 닦으며 달려왔다.', '사흘 내내 먹을 것을 끊이지 않게 내왔다.', '내 손을 잡고 한참 놓지 않았다.'])}`.replace('네 어미', side === '어머니' ? '네 어미' : '네 아비'), 'bond');
    return;
  }
  // 이야기로 듣기: 한 해에 한 분, 아직 듣지 못한 분
  if (kin.length >= 4 || P.R() >= 0.2) return;
  const left = KIN_TALE.filter(([r, , side]) => par(side) && !kin.some(b => b.role === r));
  if (!left.length) return;
  const [r, sex, side] = pk(P, left), p = par(side);
  const hk = P.flags.houseKin && side === '아버지' && facDef(P.flags.houseKin.fid), old = /할/.test(r), n = makeNpc(P, r, [0, 0], { sex, surname: side === '아버지' ? P.surname : undefined, band: hk ? [Math.min(5, P.flags.houseKin.hp), Math.min(6, 1 + P.flags.houseKin.hp)] : [0, 0], martial: !!hk });
  if (hk) { n.fid = hk.id; n.org = hk.n; n.martial = true; } /* 명문의 친가 어른은 그 집 무인이다 */
  n.role = r; n.kinOf = side; n.heard = true; n.know = 1; n.bond = 5;
  n.age = old ? p.age + 22 + Math.floor(P.R() * 10) : p.age + (r === '큰아버지' ? 2 + Math.floor(P.R() * 6) : -3 + Math.floor(P.R() * 7));
  n.alive = !(old && P.R() < 0.35); n.home = nearPlace(P, 120);
  meet(P, n, '친척'); n.rels = n.rels.filter(x => x !== '아는 사람');
  say(P, n.alive
    ? pk(P, [`${J(side, '이가')} ${placeName(n.home)}에 사는 ${r} 이야기를 했다. 이름은 ${n.name}. 언제 한번 찾아뵙자고 했다.`, `${J(side, '이가')} 편지를 받고 한참 말이 없었다. ${placeName(n.home)}의 ${r} ${n.name}에게서 온 것이라 했다.`])
    : `${J(side, '이가')} 제사상을 차리며 일러 주었다. 돌아가신 ${r}의 이름이 ${ESS(n.name)}고.`, 'bond');
}
function* earlyYear(P) {
  parentTales(P); kinTales(P);
  const sa = P.flags.sectAt;
  if (sa && P.age >= sa.age && !P.member && !P.captivity && P.alive) {
    P.flags.sectAt = null; P.flags.sectTried = P.year; /* 시험을 치른 뒤에는 「곧 시험 보지?」 같은 시험 전 사건이 오지 않는다(2026-12-16 1배 QA) */ const f = facDef(sa.fid);
    if (f && !P.flags.quiet && !P.flags.retired && !P.flags.leftHome && P.place === P.home) {
      if (!sa.sure && LIFE.ACT && LIFE.ACT.def('px_trial')) { yield* LIFE.ACT.run(P, { id: 'px_trial', n: '산문의 제자 시험', arg: { sa, f, mod: aptMod(P.apt.오성, 4) } }, P.month); return; } // 시험장의 속·나다운 길·떨어진 뒤 무릎 꿇기(data/act_trial.js, 2026-12-21)
      const ch = yield { ask: '산문의 제자 시험', text: sa.sure ? `${f.n}에서 입문할 아이들을 받는다는 소식이 왔다. 집안 어른이 벌써 말을 넣어 두어, 산문에 들 아이들 틈에 내 이름도 올라 있었다. 가느냐 마느냐만 남았다.` : `${f.n}에서 입문할 아이들을 받는다는 소식이 왔다. 산문을 넘을지는 내 몫이다.`, options: [['입문을 청한다', '문하에서 무공을 배운다'], ['집에 남는다', '입문하지 않는다']] };
      if (ch !== 0) { say(P, `${f.n}의 입문 길을 사양하고 집에 남았다.`, 'path'); return; }
      const pass = sa.sure || check(P, '자질:근골', 45, aptMod(P.apt.오성, 4)).ok;
      if (pass) { say(P, sa.sure ? `${P.age}살 되던 ${SEASON(P.month || 3)}, 집안 어른 손에 이끌려 ${f.n}의 산문을 넘었다.` : `${P.age}살 되던 ${SEASON(P.month || 3)}, ${f.n}에서 산 아래 아이들을 불러 입문 시험을 보였다. 사흘을 물지게를 지고 버틴 끝에 이름이 불렸다.`, 'big'); join(P, sa.fid, '', sa.rank, null, '정식'); }
      else say(P, `${P.age}살 되던 해, ${f.n}의 입문 시험에 나갔다. 사흘째 물지게를 놓쳤다. 그날은 산문을 넘지 못했다.`, 'ng');
    }
  }
  if (P.age < 1 || P.age > 5 || !G.EARLY) return;
  const father = storyPerson(P, '아버지'), mother = storyPerson(P, '어머니');
  const cond = { father: father && father.alive, mother: mother && mother.alive, nofather: !father || !father.alive, nomother: !mother || !mother.alive,
    sib: familyOf(P).some(n => n.alive && n.rels.includes('형제자매')), poor: P.origin.wealth === 0, rich: P.origin.wealth >= 3,
    martial: P.origin.martial, sect: !!P.member, nocult: !((P.origin.join || []).concat(P.member ? [P.member.fid] : []).some(id => { const f = facDef(id); return f && (f.t === '마' || (f.t === '암' && f.rel === '마')); })), farm: P.origin.career === 'farm', sea: ['fisher'].includes(P.origin.career), city: G.PLACES2[P.home].t === '성' };
  const st0 = P.v2 && P.v2.start, okE = e => !P.earlyUsed.has(e.t) && (!e.age || (P.age >= e.age[0] && P.age <= e.age[1])) && (!e.need || (e.need.startsWith('st:') ? e.need === 'st:' + st0 : cond[e.need]))
    && (!/\{아버지\}|아버지|아빠/.test(e.t) || cond.father) && (!/\{어머니\}|어머니|엄마/.test(e.t) || cond.mother);
  const own = (G.EARLY_START || []).filter(okE);
  const list = own.length && P.R() < 0.6 ? own : G.EARLY.filter(e => okE(e) && (!e.need || cond[e.need]) && (!/\{아버지\}|아버지|아빠/.test(e.t) || cond.father) && (!/\{어머니\}|어머니|엄마/.test(e.t) || cond.mother) && (!e.t.includes('{형제}') || cond.sib));
  if (!list.length) return;
  const e = pk(P, list); P.earlyUsed.add(e.t); birthFx(P, e.fx); say(P, storyText(P, e.t), 'birth');
}
function sagaStart(P) {
  if (!G.SAGAS || !G.SAGAS.length) return;
  // 15단계: 숙명은 모든 생에 있지 않다. 출신이 숙명과 맞물린 생일수록 잦다(기본 28%, 최대 60%). 시작 설정이 정하면 그대로
  const forced = P.opts.custom && P.opts.custom.saga;
  const ow = Math.max(1, ...Object.values(P.origin.saga || {}), ...Object.values(P.sagaWeights || {}));
  if (!forced && P.R() >= Math.min(0.6, 0.28 * ow)) return;
  const def = (P.opts.custom && G.SAGAS.find(s => s.id === P.opts.custom.saga)) || wpick(P, G.SAGAS, s => (SAGA_LOT[s.id] && (P.member || (P.origin.join && P.origin.join.length)) ? 0 : 1) * (s.w || 1) * (s.fit ? s.fit(P) : 1) * ((P.origin.saga || {})[s.id] || 1) * ((P.sagaWeights || {})[s.id] || 1));
  const S = P.saga = { def, cast: {}, flags: {}, chapter: def.ch[0].id, lastAge: 0, history: [], end: null };
  S.alive = k => !!(storyPerson(P, k) && storyPerson(P, k).alive);
  S.rel = (k, rel) => !!(storyPerson(P, k) && storyPerson(P, k).rels.includes(rel));
  for (const [key, c] of Object.entries(def.cast)) {
    const sex = c.opposite ? (P.sex === 'm' ? 'f' : 'm') : c.sex;
    const n = makeNpc(P, c.role, [0, 0], Object.assign({ band: c.band, sex }, (c.mirror || c.peer) && clanHome(P) ? { surname: P.surname } : {}));
    const sibK = /사형|사저/.test(key + c.role) ? 1 : /사제|사매/.test(key + c.role) ? -1 : 0; /* 숙명의 사형제는 나와 몇 해 차이다(2026-12-09 사용자: 스무 살인데 사형이 마흔여섯) */
    n.age = c.near ? P.age + c.near[0] + Math.floor(P.R() * (c.near[1] - c.near[0] + 1)) : c.mirror || c.follow ? 0 : sibK ? Math.max(0, P.age + sibK * (1 + Math.floor(P.R() * 4))) : c.peer ? Math.max(0, P.age + Math.floor(P.R() * 3) - 1) : 25 + Math.floor(P.R() * 20); /* 또래(등불 장수의 딸, 개울가 동무)는 내 나이 언저리(2026-12-04 QA: 열여덟 살 주인공의 소꿉 벗이 예순넷) */ n.saga = true; n.sagaKey = key; n.home = P.home;
    const fs = G.FACTIONS.filter(f => factionAlive(P, f.id) && (f.id === c.fac || (c.fac === 'righteous' ? f.t === '정' : c.fac === 'dark' ? f.t === '사' : c.fac === 'demon' ? f.lad === 'demon' : c.fac === 'clan' ? f.lad === 'clan' : false)));
    if (fs.length) { const f = pk(P, fs); n.fid = f.id; n.org = f.n; }
    S.cast[key] = n;
  }
  if (SAGA_LOT[def.id] && 'start' in SAGA_LOT[def.id]) setLot(P, SAGA_LOT[def.id].start);
}
function* storyFx(P, list, npc) {
  const S = P.saga;
  for (const e of list || []) {
    if (!P.alive) return;
    if (!/^(flag|kill|teach|castrel|wed|die|joinfac|career|meet|castup|flee|cripple|expel|book):/.test(e) && !/^(cripple|expel|flee)$/.test(e)) {} else noteFx(P, e);
    const [cmd, key, arg] = e.split(':'); const n = storyPerson(P, key);
    if (cmd === 'flag') S.flags[key] = true;
    else if (cmd === 'kill') {
      const people = key === '가족' ? familyOf(P) : [n];
      for (const b of people.filter(Boolean)) if (b.alive) { b.alive = false; b.died = P.year; say(P, `${J(b.name, '이가')} 목숨을 잃었다.`, 'ng'); }
    } else if (cmd === 'castrel' && n && n.alive) { n.gone = 0; meet(P, n, arg); relHook(P, n, arg); }
    else if (cmd === 'gone' && n) n.gone = P.year;
    else if (cmd === 'meet' && n && n.alive) meet(P, n, key);
    else if (cmd === 'teach' && n && n.alive && P.age < 10 && !P.member && LIFE.D && LIFE.D.kidBody) { meet(P, n); if (!P.flags.artLater) P.flags.artLater = { g: arg, id: n.id }; say(P, `${J(n.name, '은는')} 내 손목을 쥐어 보고 웃었다. "아직 뼈가 무르다. 초식은 열 살 넘어서다. 그때까지 뛰고 버텨라."`, 'muted'); LIFE.D.kidBody(P, 0.06); }
    else if (cmd === 'teach' && n && n.alive) { meet(P, n); giveArt(P, arg, n, `${n.name}에게 전수받았다`); }
    else if (cmd === 'book') stashBook(P, pickArtDef(P, Math.max(0, gIdx(key))), 50 + Math.max(0, gIdx(key)) * 8, '유산');
    else if (cmd === 'castup' && n && n.alive) { n.realm = Math.min(6, n.realm + 1); n.g = COMMON_GRADE[n.realm]; capRealm(P, n); }
    else if (cmd === 'joinfac' && n && n.fid) join(P, n.fid, '운명이 이끌어 ');
    else if (cmd === 'career') setCareer(P, key);
    else if (cmd === 'wed' && n && n.alive) yield* wed(P, n);
    else if (cmd === 'die') die(P, key, 'story');
    else if (e === 'cripple') { P.qi = 0; P.pqi = 0; P.realm = 0; P.stage = 0; P.flow = 0; P.gates = {}; P.flags.crippled = true; say(P, '단전이 깨져 쌓아 온 내공이 흩어졌다.', 'ng'); hurtMe(P, 2, { kind: '내상', why: '단전이 깨져' }); }
    else if (e === 'expel') { if (P.member) expel(P, '사문의 누명'); }
    else if (e === 'flee') { P.flags.leftHome = P.year; P.flags.sectAt = null; moveTo(P, nearPlace(P, 160)); }
    else { yield* applyFx(P, [e], npc); if (e === 'trait:역천의 단전') P.flags.crippled = false; }
  }
}
function* sagaYear(P, now) {
  const S = P.saga; if (!S || S.end) return;
  if (!now) for (const [key, n] of Object.entries(S.cast)) {
    const c = S.def.cast[key];
    if (!P.bonds.includes(n)) n.age++;
    if (n.alive && c.grow && n.realm < (c.cap || 5) && P.R() < c.grow) { n.realm++; n.g = COMMON_GRADE[n.realm]; }
    if (n.alive && c.mirror) { n.realm = P.realm; n.g = COMMON_GRADE[P.realm]; n.sung = 7 + P.R() * 4; }
  }
  let ch = S.def.ch.find(c => c.id === S.chapter); if (!ch) return;
  { const st = ch.stop && ch.stop(P, S); if (st) { S.end = st; say(P, st.s, 'muted'); return; } } // 이야기가 전제한 처지가 이미 깨졌으면 그 장을 열지 않고 접는다(2026-12-17 정독: 다른 사람과 혼례를 올린 뒤에 「혼례가 사흘 남았다」)
  if(LIFE.CONT&&!LIFE.CONT.sagaAllowed(P,ch))return;
  // 흑도의 이야기(산채의 아이)는 정파·관부에 몸을 담으면 끊긴다(2026-12-03 QA: 남궁세가 사람이 산채 약탈에 끌려 나갔다)
  if (S.def.side === '사' && P.member && ['정', '관'].includes((facDef(P.member.fid) || {}).t)) { S.end = { n: '끊어진 산채의 연', s: `${facDef(P.member.fid).n}에 몸을 담은 뒤로 산채 사람들과는 길이 갈렸다.` }; return; }
  const win = ch.when.age || ch.when.gap || [0, 1], age = ch.when.gap ? P.age - S.lastAge : P.age;
  if (!now && (age < win[0] || (age < win[1] && P.R() >= 0.45))) return;
  if (S.def.civil && orgBound(P) && age < win[1] + 8) return; /* 산문에 묶인 몸에게 장사·고을 이야기는 산문을 나설 때까지 미룬다(2026-12-03 QA: 진산제자 수련 중 고향 가게를 열었다) */
  if (ch.need && !ch.need(P, S)) { if (age < win[1]) return; if (ch.miss) { S.chapter = ch.miss; S.lastAge = P.age; return; } }
  // {아버지}·{어머니}가 산 사람으로 나오는 장과 선택지는 그 사람이 살아 있어야 열린다(2026-12-04 플레이 QA: 태어나기 전에 죽은 아버지가 피의 밤에 칼을 뽑았다)
  const kinGone = x => [...String(x || '').matchAll(/\{(아버지|어머니)\}/g)].some(m => { const k = storyPerson(P, m[1]); return !k || !k.alive; });
  /* 이야기의 사람(국주·사형·큰손…)도 산 사람으로 나오는 장은 그 사람이 살아 있어야 열린다. 죽음을 다루는 글(무덤·생전·원수…)은 그대로 둔다(2026-12-15 정독: 열한 살에 죽은 표국 국주가 열여섯 살 표행 장에 「6년 만에 보는 스승」으로 나왔다) */
  const castGone = x => !/무덤|생전|영전|유품|위패|죽은|원수|복수|제사|넋|세상을 떠난/.test(String(x || '')) && [...String(x || '').matchAll(/\{([^{}]+)\}/g)].map(m => m[1]).concat(x === ch.s && ch.who ? [ch.who] : []).find(k => S.def.cast[k] && S.cast[k] && S.cast[k].alive === false);
  if (kinGone(ch.s)) { if (!S.history.length) P.saga = null; else S.end = { n: '갈림길에서 멈춘 이야기', s: '그 자리에 있어야 할 사람은 이미 세상을 떠났다.' }; return; }
  { const gk = castGone(ch.s); if (gk) { const g = S.cast[gk]; if (!S.history.length) P.saga = null; else S.end = { n: '갈림길에서 멈춘 이야기', s: `${J(g.name, '이가')} 세상을 떠난 뒤로 「${S.def.n}」의 일은 더 이어지지 않았다.` }; if (S.end) say(P, S.end.s, 'muted'); return; } }
  let options = ch.ch.filter(c => (!c.need || c.need(P, S)) && (!c.fight || S.alive(c.fight)) && !kinGone(c.t) && !castGone(c.t));
  if (!options.length) { S.end = { n: '갈림길에서 멈춘 이야기', s: '그 자리에 있어야 할 사람은 이미 세상을 떠났다.' }; return; }
  /* 고른 갈래가 그 사람과의 사이를 정하는 장(castrel)이면, 고르기 전에는 「아는 사람」으로만 만난다(2026-12-16 정독: 짐만 져 주고 돌아섰는데 노인이 스승이 되어 가르쳤다) */
  const decides = (ch.ch || []).some(o => [].concat(o.ok || [], o.bad || []).some(e => typeof e === 'string' && e.startsWith(`castrel:${ch.who}:`)));
  const npc = storyPerson(P, ch.who); if (npc && npc.alive) meet(P, npc, decides && !(npc.rels || []).includes(ch.who) ? '아는 사람' : ch.who);
  if(LIFE.CONT){ch=LIFE.CONT.beforeSaga(P,ch,npc);options=ch.ch.filter(c=>(!c.need||c.need(P,S))&&(!c.fight||S.alive(c.fight))&&!kinGone(c.t)&&!castGone(c.t));}
  if (npc && npc.fid == null && P.member && (S.def.cast[ch.who] || {}).sameSect) { npc.fid = P.member.fid; npc.org = facDef(P.member.fid).n; } /* 같은 사문 사람으로 처음 나올 때 소속을 붙인다 */
  if (npc && !P.member && P.flags.expelled && (S.def.cast[ch.who] || {}).sameSect && !/전 사/.test(npc.role || '')) npc.role = String(npc.role || '').replace(/(사형|사제|사저|사매)/, '전 $1'); /* 파문된 뒤의 사형은 「전 사형」 */
  // 싸움이 걸린 갈림길에서만 상대의 기척을 읽는다. 연모·상거래 장면에 '맞붙어도 밀리지 않겠다'가 붙지 않게
  /* 산문에 든 아이에게 집 안에서 벌어지는 장은 집에 내려와 있던 까닭부터(2026-12-04 QA: 입문한 그해 아버지가 밤중에 집에서 나를 불렀다) */
  const homePre = orgBound(P) ? ({ 'legacy.c1': '집에서 오래 보관하던 책 이야기를 전해 들었다. 교두의 허락을 받고 집에 내려왔다.', 'bloodfeud.c1': '명절이라 산문에서 집에 내려와 있던 밤이었다.' })[S.def.id + '.' + ch.id] : null;
  const text = (homePre ? homePre + ' ' : '') + storyText(P, ch.s) + (options.some(c => c.fight) ? senseScene(P, npc) : '');
  const idx = yield { ask: ch.n.replace(/^제\s*\S+장\s*/, ''), text, major: true, story: true, who: npc, month: P.month, options: options.map(c => [storyText(P, c.t), c.fight ? '대결' : c.c === '없음' ? '' : c.c]) };
  const c = options[Number.isInteger(idx) && options[idx] ? idx : 0];
  say(P, text, 'thread'); say(P, `▸ ${storyText(P, c.t)}`, 'pick');
  let ok = true;
  let stg = null, foeN = null;
  if (c.fight) { const foe = storyPerson(P, c.fight); foeN = foe && foe.name; meet(P, foe, c.fight); const r = yield* fight(P, foe, { lethal: !!c.lethal, spar: !!c.spar, pMul: c.ally && S.alive(c.ally) ? 1.2 : 1 }); ok = r.win; stg = r.stage; }
  else if (c.c !== '없음') { const r = check(P, c.c, typeof c.dcf === 'function' ? c.dcf(P, S) : c.dc); ok = r.ok; stg = r.stage; if (!c.r) say(P, pk(P, OUTCOME[r.stage]), ok ? 'ok' : 'ng'); }
  // 고른 뒤의 장면(2026-12-02): 선택지마다 성공·실패 장면 r: [성공, 실패]. 판정 없는 선택은 r[0]만 쓴다
  if (c.r) { const rs = c.r[ok ? 0 : 1] || c.r[0]; if (rs) say(P, storyText(P, rs), ok ? 'ok' : 'ng'); }
  S.history.push({ id: ch.id, age: P.age, ok, choice: c.t });
  LIFE.ED?.afterSaga(P,S,ch);
  if(LIFE.CONT&&npc)LIFE.CONT.shared(P,npc,'saga',S.def.n+' · '+ch.n+' · '+c.t,{event:S.def.id+':'+ch.id,success:ok});
  P.fxWhy = c.fight ? `${J(foeN || '상대', '과와')}의 싸움에서 ${ok ? '이겨서' : '져서'}` : c.c !== '없음' ? `${J(c.c, '이가')} ${ok ? '받쳐 줘서' : '모자라서'}` : `${J('「' + storyText(P, c.t) + '」', '을를')} 택해서`;
  (P.fxNotes || (P.fxNotes = [])).push({ judge: true, k: '판정', v: c.fight ? `싸움 · ${stg || (ok ? '승' : '패')}` : c.c !== '없음' ? `${c.c} 판정 · ${stg}` : '판정 없이 정해짐', good: ok });
  yield* storyFx(P, ok ? c.ok : c.bad, npc);
  P.fxWhy = null;
  lotAfter(P, S.def.id, ch.id, c);
  S.lastAge = P.age;
  if (!P.alive) return;
  if (c.end) { S.end = c.end[ok ? 0 : 1]; if (S.end.s) say(P, S.end.s, 'big'); }
  else { S.chapter = Array.isArray(c.go) ? c.go[ok ? 0 : 1] : c.go; if (!S.chapter) S.end = { n: '이야기의 끝', s: '' }; }
  /* 「사흘 만에」처럼 앞 장에 바로 붙는 장은 해를 넘기지 않고 잇는다(2026-12-04 QA: 피의 밤 한 해 뒤에야 은인이 업어 갔다) */
  const nx = !S.end && S.def.ch.find(x => x.id === S.chapter); if (nx && nx.when.now) yield* sagaYear(P, true);
}

// 겉말과 속사정은 따로 정한다. 감지는 실제 배치된 사람과 물건만 읽는다.
function proposalBuild(P) {
  const fs = G.FACTIONS.filter(f => factionAlive(P, f.id) && G.PLACES2[f.at] && Math.hypot(G.PLACES2[f.at].x - G.PLACES2[P.place].x, G.PLACES2[f.at].y - G.PLACES2[P.place].y) < 180);
  if (!fs.length) return null;
  const f = pk(P, fs), hostile = ['사', '마', '암'].includes(f.t);
  const choices = hostile ? ['work', 'recruit', 'probe', 'ambush', 'capture', 'fakebook', 'smuggle', 'recruit'] : ['work', 'work', 'recruit', 'probe', 'manual', 'protect'];
  let motive = pk(P, choices);
  const n = makeNpc(P, '길에서 만난 무인', [0, 0], { band: motive === 'probe' && P.realm >= 4 ? [4, 6] : [1, 4] });
  const apparent = P.flags.hidden ? Math.max(0, P.realm - 2) : P.realm;
  const feltQi = effQi(P) * (P.flags.hidden ? 0.15 : 1), otherQi = REQQI[n.realm] * n.qiK;
  const standing0 = apparent > n.realm || (apparent === n.realm && feltQi > otherQi * 1.6) ? 'senior' : apparent < n.realm || (apparent === n.realm && feltQi * 1.6 < otherQi) ? 'junior' : 'peer';
  if (motive === 'recruit' && P.member && P.member.fid === f.id) motive = 'work';
  // 2026-12-08 매인 몸(정식 제자·직계 등)을 처음 보는 사람의 말 한마디에 사문을 등지게 하지 않는다. 그런 일은 오래 얽힌 인연(foresee 영입의 첫 수, 사연)에서만
  if (motive === 'recruit' && P.member && !['속가', '고용', '객경'].includes(P.member.kind)) motive = hostile ? 'probe' : 'work';
  // 22단계: 세력을 이끄는 사람에게는 영입·일손 제안이 아니라 손을 잡자는 말이 온다(아래 standing으로 예우)
  if (isHead(P) && ['recruit', 'capture'].includes(motive)) motive = hostile ? 'probe' : 'protect';
  // 14단계 2-1: 내 편이 아닌 세력은 영입하지 않는다. 객경 예우는 세력 위상의 문턱을 넘어야, 말단 입문은 서른까지
  if (motive === 'recruit' && !sideOk(P, f)) motive = hostile ? 'probe' : 'work';
  let standing = standing0;
  if (standing === 'senior' && apparent < guestRealm(f)) standing = 'peer';
  if (motive === 'recruit' && standing !== 'senior' && P.age > 30) motive = 'work';
  if (standing === 'senior' && ['capture', 'fakebook'].includes(motive)) motive = hostile ? 'probe' : 'protect';
  n.disguise = true; n.cunning = 30 + Math.floor(P.R() * 61);
  if (['ambush', 'capture', 'smuggle'].includes(motive)) n.men = 8 + Math.floor(P.R() * 40);
  const def = ['manual', 'fakebook'].includes(motive) ? pickArtDef(P, P.realm >= 4 ? 3 : 1, { fid: f.id }) : null;
  return { f, n, motive, def, standing, apparent, pay: standing === 'senior' ? 150 + P.realm * P.realm * 40 : standing === 'peer' ? 40 + P.realm * P.realm * 25 : 5 + P.realm * 4 }; /* 무인끼리 손잡는 일은 심부름 값이 아니다(2026-12-03) */
}
function proposalClue(P, offer, clear) {
  const { motive, n, f } = offer;
  if (!clear) return pk(P, ['물어보니 작은 일이라며 웃는다. 아직 속내를 읽기 어렵다.', '자세한 건 가서 말하겠다고 한다. 눈이 자꾸 문 쪽으로 간다.', '보수 이야기만 길고 무슨 일인지는 흐린다.']);
  if (motive === 'work') return '행선지와 화물, 보수까지 적힌 계약서가 있다. 표행의 일손을 구하는 듯하다.';
  if (motive === 'protect') return '동료들이 다쳐 호위를 부탁하러 왔다. 청하는 사람에게도 감춘 상처가 있다.';
  if (motive === 'recruit') return `${f.n}의 신표를 보였다. 의뢰보다 네가 자기편이 되는 데 관심이 있다.`;
  if (motive === 'probe') return '질문이 길과 보수에서 자꾸 초식과 사승으로 돌아온다. 내 실력을 알아보려는 듯하다.';
  if (motive === 'manual') return '구결의 앞뒤가 맞는다. 책을 전할 만한 사람인지 살피고 있다.';
  if (motive === 'fakebook') return '종이를 일부러 낡게 만들었다. 구결은 몸 안에서 이어지지 않는다.';
  if (motive === 'smuggle') return '말한 화물과 짐표가 다르다. 관염과 금지된 병기가 실려 있다.';
  return motive === 'capture' ? '마차 아래에 포승줄과 족쇄가 있다. 일꾼을 구하는 방식이 수상하다.' : `먼저 움직인 ${menWord(n.men)}의 발자국이 약속 장소를 둥글게 감쌌다.`;
}
function intentSense(P, offer) {
  const intellect = branchBase(P, '지능');
  if (intellect < 85) return '';
  const clear = check(P, '지략', 45 + offer.n.cunning / 3, (intellect - 100) / 5).ok;
  if (!clear) return '<div class="sense">웃는 얼굴만으로는 무슨 생각인지 알 수 없다. 무슨 일인지부터 물어봐야겠다.</div>';
  return '<div class="sense">' + proposalClue(P, offer, true) + '</div>';
}
LIFE.intentSense = intentSense;
// ---------- 큰 판의 제안(2026-12-02) ----------
// 재산이 3천 냥을 넘거나 이름이 천하에 났거나 세력을 이끌면, 제안하러 오는 사람과 일의 판이 달라진다.
//  출자: 상단 대행수·선단 주인·염상이 큰 장사에 돈을 대라 한다. 셋 가운데 하나는 큰 부자를 노린 사기다. 장부를 읽으면 가려낸다
//  중재: 이름난 고수에게 두 세력이 칼을 뽑기 직전의 다툼을 맡긴다
// 출자의 결과는 두세 해 뒤에 온다. 사기였으면 대행수는 사라지고, 쫓으면 돈의 일부를 되찾을 수 있다
function bigStanding(P) { return P.age >= 20 && (P.wealth >= 3000 || stageOf(P.fame) >= 3 || isHead(P)); }
const VENTURES = [
  { n: '서역으로 가는 대상단', who: '대상단의 대행수', what: '낙타 이백 필에 비단과 차를 싣고 서역으로 갑니다. 돌아올 때는 향료와 옥을 싣지요', real: '통관 문서에 변방 도독부의 인장이 또렷하다. 낙타 거간들의 이름도 대 보니 실제로 있다', fake: '통관 문서의 인장이 지난해 바뀐 것이다. 이 장부는 묵은 인장으로 찍혔다' },
  { n: '강남 조운 선단', who: '선단 주인', what: '운하를 오르내리는 곡물선 열두 척을 새로 띄웁니다. 관의 조운 허가가 이번 봄에 납니다', real: '조선소의 선금 영수증과 선원 명부가 맞아떨어진다', fake: '배 열두 척이라는데 조선소 이름이 셋 다 장부마다 다르다' },
  { n: '염전 독점 입찰', who: '염상 행수', what: '관에서 내놓는 해안 염전 세 곳을 통째로 낙찰받습니다. 앞으로 열 해 소금값은 저희가 정하지요', real: '입찰 공문의 사본에 염운사의 수결이 있다. 관아 서리가 같은 말을 한다', fake: '공문에 적힌 염운사의 이름이 이미 작년에 바뀐 사람이다' },
  { n: '금광 지분', who: '광산주', what: '서남의 산에서 금맥이 나왔습니다. 갱도를 넓힐 돈만 대시면 지분 넷 가운데 하나를 드립니다', real: '가져온 광석을 깨 보니 속까지 금빛이 고르다', fake: '광석 겉에만 금가루가 발려 있다. 깨 보니 속은 누런 돌이다' },
];
function* bigProposal(P) {
  const rich = P.wealth >= 3000, famed = stageOf(P.fame) >= 3 || isHead(P);
  if (famed && (!rich || P.R() < 0.4)) { yield* mediateOffer(P); return; }
  if (!rich || (P.flags.bigPropY && P.year - P.flags.bigPropY < 8)) return; P.flags.bigPropY = P.year; // 큰 장사 제안은 여덟 해에 한 번(정독: 객잔 별채 손님 다섯 번)
  const v = pk(P, VENTURES), scam = P.R() < 0.35;
  const amt = Math.round(P.wealth * (0.06 + P.R() * 0.09) / 100) * 100;
  const n = makeNpc(P, v.who, [-3, -2]); n.cunning = 40 + Math.floor(P.R() * 51); n.age = 38 + Math.floor(P.R() * 20);
  const text = [`${P.member || P.place === P.home ? (P.member ? '내 처소로' : '집으로') : `${atText(P)}의 객잔 별채로`} ${J(n.name, '이가')} 찾아왔다. ${J(v.who, '이라')} 했다. 비단옷에 시종 둘을 데리고 왔다.`,
    `"${v.n}입니다. ${v.what}." 탁자 위에 두꺼운 장부를 펼쳐 놓았다.`, `"${P.age >= 50 ? '어르신' : P.sex === 'f' ? '아씨' : '나리'} 몫으로 ${money(amt)}을 받고, 세 해 안에 두 배 넘게 돌려 드리겠습니다."`].join(' '); /* 스무 살 부자에게도 「어르신」이라 불렀다(2026-12-22 4차 재검수) */
  const opts = [['출자한다', money(amt)], ['장부를 꼼꼼히 읽어 본다', '지략. 진짜인지 가려낸다'], ['돌려보낸다', '']];
  const ch = yield { ask: '큰 장사의 제안', text, who: n, month: P.month, options: opts };
  say(P, text, 'act'); say(P, `▸ ${(opts[ch] || opts[2])[0]}`, 'pick');
  if (ch === 2 || ch == null) { say(P, `${J(n.name, '이가')} 장부를 덮고 깍듯이 인사하고 물러났다.`, 'muted'); return; }
  let go = ch === 0;
  if (ch === 1) {
    const r = check(P, '지략', 45 + n.cunning / 3, P.career === 'merchant' ? 15 : 0);
    if (r.ok && scam) {
      const c2 = yield { ask: '장부의 구멍', text: `밤새 장부를 넘겼다. ${v.fake}. 장부의 셈은 맞는데 증빙이 하나같이 낡았다. 큰돈만 받고 자취를 감추는 자들이 쓰는 꼴이다. 별채에서는 ${J(n.name, '이가')} 아침 차를 시켜 놓고 답을 기다린다.`, who: n, month: P.month, options: [['관아에 넘긴다', '명성'], ['조용히 돌려보낸다', '']] };
      say(P, `장부를 끝까지 읽었다. ${v.fake}.`, 'act');
      if (c2 === 0) { addFame(P, 300); P.align = clamp(P.align + 3, -100, 100); say(P, `포졸들이 ${J(n.name, '을를')} 끌고 갔다. 같은 수법에 당한 부잣집이 고을마다 있었다고 했다.`, 'ok'); }
      else say(P, `"장부를 다시 맞춰 오게." 한마디에 ${n.name}의 얼굴이 하얘졌다. 다음 날 별채는 비어 있었다.`, 'ok');
      return;
    }
    if (r.ok) { say(P, `장부를 끝까지 읽었다. ${v.real}. 속임수는 없어 보였다.`, 'act'); }
    else say(P, '장부는 두껍고 숫자는 맞아 보였다. 어디가 이상한지 짚어 내지 못했다.', 'muted');
    const c3 = yield { ask: '큰 장사의 제안', text: `${r.ok ? v.real + '.' : '장부만으로는 알 수 없었다.'} ${J(n.name, '이가')} 답을 기다린다.`, who: n, month: P.month, options: [['출자한다', money(amt)], ['돌려보낸다', '']] };
    go = c3 === 0;
    if (!go) { say(P, '출자하지 않기로 했다.', 'muted'); return; }
  }
  P.wealth -= amt;
  (P.ventures = P.ventures || []).push({ n: v.n, who: n.name, amt, scam, due: P.year + 2 + Math.floor(P.R() * 2), npc: n });
  say(P, `${v.n}에 ${money(amt)}을 댔다. ${J(n.name, '이가')} 계약서 두 장에 수결을 받아 한 장을 내게 남겼다.`, 'act');
}
function* ventureYear(P) {
  const due = (P.ventures || []).filter(x => x.due <= P.year); if (!due.length) return;
  P.ventures = P.ventures.filter(x => x.due > P.year);
  for (const x of due) {
    if (!x.scam) {
      const ok = P.R() < 0.7, mul = 1.5 + P.R() * 1.5;
      if (ok) { const back = Math.round(x.amt * mul); P.wealth += back; say(P, `${x.n}에서 사람이 왔다. 장사가 돌아왔다며 ${money(back)}을 내려놓았다. ${x.who}의 서찰에 다음 판에도 함께하자고 적혀 있었다.`, 'ok'); }
      else { const back = Math.round(x.amt * 0.4); P.wealth += back; say(P, `${J(x.n, '이가')} ${pk(P, ['풍랑을 만났다', '사막에서 도적 떼를 만났다', '관의 허가가 뒤집혔다'])}. ${J(x.who, '이가')} 수척한 얼굴로 와서 남은 ${money(back)}을 돌려주었다.`, 'ng'); }
      continue;
    }
    const text = `약속한 해가 지났다. ${x.n}의 소식이 없었다. 사람을 보내 보니 ${x.who}의 별채는 진작 비어 있었다. 객잔 주인이 말하기를, 그 사람은 지난해 다른 고을에서도 같은 얼굴로 같은 장부를 펼쳤다고 했다.`;
    const opts = [['뒤를 쫓는다', '흔적이 남아 있을 때'], ['잃은 셈 친다', '']];
    const ch = yield { ask: '사라진 대행수', text, month: P.month, options: opts };
    say(P, text, 'ng'); say(P, `▸ ${(opts[ch] || opts[1])[0]}`, 'pick');
    if (ch !== 0) { say(P, `${money(x.amt)}을 배운 값으로 쳤다.`, 'muted'); continue; }
    const r = check(P, '수읽기', 55);
    if (!r.ok) { say(P, '석 달을 쫓았지만 나루에서 흔적이 끊겼다.', 'ng'); continue; }
    const n = x.npc || makeNpc(P, '사기꾼의 호위', [-1, 0]);
    say(P, `${x.who}의 시종 하나를 노름방에서 붙잡았다. 그가 가리킨 강변 장원에 ${J(x.who, '이가')} 다른 이름으로 살고 있었다. 문 앞에 호위 무사들이 섰다.`, 'act');
    const g = makeNpc(P, `${x.who}의 호위 무사`, [-1, 0]);
    const f = yield* fight(P, g, {});
    if (!P.alive) return;
    if (f.win) { const back = Math.round(x.amt * (0.4 + P.R() * 0.4)); P.wealth += back; addFame(P, 150); say(P, `궤짝을 열자 남의 계약서가 한 묶음 나왔다. 내 몫으로 ${money(back)}을 되찾았다. 나머지는 이미 노름과 계집에 흩어진 뒤였다.`, 'ok'); }
    else say(P, '호위들에게 밀려났다. 다음 날 장원은 비어 있었다.', 'ng');
  }
}
function* mediateOffer(P) {
  const fs = nearFactions(P, f => ['sect', 'clan', 'bandit', 'escort', 'beggar'].includes(f.lad) && (!P.member || f.id !== P.member.fid), 220);
  if (fs.length < 2) return;
  const a = pk(P, fs), b = pk(P, fs.filter(x => x !== a));
  const n = makeNpc(P, `${a.n}의 총관`, [0, 1]); n.org = a.n; n.fid = a.id;
  /* 까닭과 그 일을 짧게 부르는 말을 따로 둔다. 「국경처럼 일의 앞뒤를 맞췄다」처럼 첫 낱말만 잘라 쓰던 것을 고침(2026-12-22 4차 재검수) */
  const [why, whyS] = pk(P, [[`${b.n} 쪽이 ${a.n}의 표물을 털었다는 의심`, '표물'], [`국경처럼 갈라 쓰던 나루 하나를 두고 생긴 다툼`, '나루'], [`${a.n}의 제자가 ${b.n}의 객잔에서 죽은 일`, '객잔에서 죽은 제자']]);
  const text = [`${J(n.name, '이가')} ${a.n}의 총관 자격으로 찾아왔다.`, `${J(a.n, '과와')} ${b.n} 사이에 ${why} 때문에 양쪽 모두 사람을 모으고 있다 했다.`,
    `"어느 쪽에도 빚이 없는 분이 가운데 서 주셔야 피를 안 봅니다. 양쪽 다 대협의 이름이라면 자리에 앉겠다 합니다."`].join(' ');
  const opts = [['중재를 맡는다', '풍채·지략'], ['사양한다', '']];
  const ch = yield { ask: '두 세력 사이', text, who: n, month: P.month, options: opts };
  say(P, text, 'act'); say(P, `▸ ${(opts[ch] || opts[1])[0]}`, 'pick');
  if (ch !== 0) { say(P, `얼마 뒤 ${J(a.n, '과와')} ${J(b.n, '이가')} 칼을 섞었다는 소식이 들렸다.`, 'muted'); return; }
  const r = check(P, '지략', 55, aptMod(P.apt.풍모, 4) + stageOf(P.fame) * 3);
  if (r.ok) { addFame(P, 2000); repAdd(P, a.id, 15); repAdd(P, b.id, 15); say(P, `양쪽 장로를 한 상에 앉혔다. 사흘 동안 말을 듣고, 증인을 불러 ${whyS} 일의 앞뒤를 하나씩 맞췄다. 마지막 날 두 사람이 같은 잔을 비웠다.`, 'big'); addAch(P, '중재'); }
  else { addFame(P, -200); repAdd(P, b.id, -10); say(P, `회담 둘째 날 ${b.n} 쪽 젊은이 하나가 칼을 뽑았다. 자리는 엎어졌고, ${J(b.n, '은는')} 내가 ${a.n} 편을 들었다고 말하고 다녔다.`, 'ng'); }
}
function* proposalYear(P, forced = false) {
  yield* ventureYear(P); if (!P.alive) return;
  if (boundWhy(P)) return; // 산문 안의 아이에게 바깥 사람이 일을 제안하러 올 수 없다
  if (P.age < 15 || P.captivity || (P.lot && P.lot.k !== '채주') || P.plan === '폐관' || (!forced && (P.year - (P.flags.proposalYear ?? -999) < 3 || P.R() >= 0.10))) return;
  // 큰 재산·큰 이름을 가진 사람에게 길 가던 무인이 푼돈 일을 권하지 않는다. 그 사람의 판에 맞는 사람이 맞는 일을 들고 온다(2026-12-02)
  if (bigStanding(P)) { P.flags.proposalYear = P.year; yield* bigProposal(P); return; }
  const offer = proposalBuild(P); if (!offer) return;
  P.flags.proposalYear = P.year;
  if (LIFE.ACT && LIFE.ACT.def('px_offer')) { yield* LIFE.ACT.run(P, { id: 'px_offer', n: '함께 일하자는 제안', arg: { offer, capture, stashBook, proposalClue } }, P.month); return; } // 제안하는 사람의 속·나에게서 나오는 선택지·이어지는 대목(data/act_offer.js, 2026-12-20)
  const { f, n, motive, pay, def, standing } = offer;
  const text = standing === 'senior'
    ? `${J(n.name, '이가')} 예를 갖추고 다가왔다. "선배님께 힘을 빌리고 싶습니다. 사례는 ${money(pay)}을 준비했습니다. 잠시 말씀을 올려도 되겠습니까?"`
    : standing === 'peer' ? `${J(n.name, '이가')} 나란히 앉아 제안한다. "서로 힘을 합칠 만한 일이 있소. 몫은 ${money(pay)}. 이야기나 들어 보겠소?"`
    : `${J(n.name, '이가')} 눈길로 내 몸가짐을 훑고 제안한다. "일손을 찾고 있다. 해내면 ${money(pay)}을 주마. 이야기해 보겠느냐?"`;
  const intent = intentSense(P, offer);
  const options = [['제안을 받아들인다', '상대의 사정에 따라 일이 달라진다'], ['구체적인 일과 행선지를 묻는다', '지략·경험으로 살핀다'], ['정중히 거절한다', '']];
  let i = yield { ask: '함께 일하자는 제안', text: text + [senseScene(P, n), intent].filter(x => x && String(x).trim()).map(x => ' ' + String(x).trim()).join('') /* 닫는 따옴표 뒤에 띄어 쓴다(2026-12-15 정독: …보겠느냐?"이류로 보이는) */, month: P.month, who: n, options };
  say(P, `${J(n.name, '이가')} 함께 일하자는 말을 꺼냈다.`, 'act'); meet(P, n, '제안자'); /* 고른 뒤 결과 창에 물음 글을 그대로 다시 띄우지 않는다(2026-12-08 UI QA) */
  let discovered = false;
  if (i === 1) {
    discovered = check(P, '지략', 45 + n.cunning / 3, Math.min(20, P.real / 40) + Math.max(0, P.realm - n.realm) * 5).ok;
    const clue = proposalClue(P, offer, discovered); say(P, clue, discovered ? 'ok' : 'muted');
    if (discovered) { n.disguise = false; n.fid = f.id; n.org = f.n; }
    // 2026-12-09 선택지 세분화: 속사정을 알았으면 되받아칠 길이, 돈이 있으면 미리 사람을 붙일 길이 열린다
    const xo = [['계속 함께 간다', ''], ['거절하고 물러난다', '']];
    if (discovered) xo.push(['알아낸 것을 들이밀고 판을 뒤집는다', '상대가 물러설 것 같다. 원한을 살 수 있다']);
    else if ((P.wealth || 0) >= 10 && P.age >= 18 /* 열다섯 아이가 사람을 사서 뒤에 붙이지는 않는다 */) xo.push(['함께 가되 뒤에 사람을 붙여 둔다', '돈이 든다. 일이 틀어져도 빠져나올 수 있을 것 같다']);
    i = yield { ask: '제안의 속사정', text: clue + senseScene(P, n), who: n, options: xo };
    if (i === 2 && xo[2] && /판을 뒤집는다/.test(xo[2][0])) { say(P, `▸ ${xo[2][0]}`, 'pick'); const r = check(P, '지략', 40 + n.cunning / 4); if (r.ok) { n.bond = (n.bond || 0) - 10; addFame(P, 8); say(P, `알아낸 것을 하나씩 짚었다. ${J(n.name, '은는')} 얼굴이 하얘지더니 말없이 물러났다. 그 일은 소문이 났다.`, 'ok'); } else { n.bond = (n.bond || 0) - 15; say(P, `${J(n.name, '은는')} 끝까지 시치미를 뗐다. 증거가 모자랐다. 원한만 남았다.`, 'ng'); } return; }
    if (i === 2 && xo[2]) { say(P, `▸ ${xo[2][0]}`, 'pick'); P.wealth = Math.max(0, P.wealth - 3); P._guarded = P.year; i = 0; } // 뒤에 사람을 붙였다: 아래 습격·사로잡기에서 한 번 빠져나온다
    else if (i === 1) i = 2;
  }
  if (i === 2) {
    if (['ambush', 'capture'].includes(motive) && !discovered && P.R() < 0.2) {
      say(P, '돌아서는 순간 골목에서 추격자가 튀어나왔다.', 'ng');
      if (!check(P, '순발', 55, 0, '도주').ok) { n.fid = f.id; n.org = f.n; n.disguise = false; yield* capture(P, f, n); }
      else say(P, '골목을 빠져나와 추격을 떨쳤다.', 'ok');
    } else say(P, '거절하자 상대는 다른 사람을 찾아 떠났다.', 'muted');
    return;
  }
  n.disguise = false; n.fid = f.id; n.org = f.n;
  if (['work', 'protect'].includes(motive)) {
    const ok = check(P, motive === 'protect' ? '반응' : '의지', motive === 'protect' ? 60 : 45, P.realm * 4).ok;
    if (ok) { P.wealth += pay; n.bond += 12; meet(P, n, '벗'); say(P, `약속한 일을 마쳤다. ${f.n}에서 ${money(pay)}을 받았다.`, 'ok'); }
    else { say(P, '길에서 사고가 나 일을 끝내지 못했다. 보수도 받지 못했다.', 'ng'); hurtMe(P, 1); }
  } else if (motive === 'recruit') {
    const ch = yield { ask: `${f.n}의 영입 제안`, text: `상대는 ${f.n}의 신표를 꺼냈다. ${standing === 'senior' ? '"선배님을 객경으로 모시고 싶습니다. 잡일을 맡기려는 뜻은 아닙니다."' : standing === 'peer' ? '"우리와 뜻을 함께하지 않겠소? 자리와 역할은 실력으로 정할 수 있소."' : '"우리 문하에서 시작해 보아라. 처음에는 말단의 일을 해야 한다."'}${P.member ? ' 지금 소속을 떠나야 한다.' : ''}`, major: true, who: n, options: [[standing === 'senior' ? '객경 자리를 논의한다' : '입문을 청한다', standing === 'senior' ? '지금 소속과 맡을 일을 고려한다' : '시험에 합격하면 말단부터 시작'], ['이번에는 사양한다', '']] };
    if (ch === 0) {
      if (f.entry && f.entry.sex && f.entry.sex !== P.sex) say(P, '사문의 입문 규율에 맞지 않아 정식 입문은 허락되지 않았다.', 'muted');
      else if (standing === 'senior') { P._betray = true; join(P, f.id, '예우를 받아 ', Math.min(ladderOf(f).length - 2, Math.max(1, P.realm)), undefined, '객경'); }
      else if (check(P, '자질:근골', 55, aptMod(P.apt.오성, 4)).ok) { P._betray = true; join(P, f.id, '제안을 받아 '); }
      else say(P, '입문 시험을 넘지 못했다. 더 준비하고 다시 찾아오라 한다.', 'muted');
    } else say(P, `${J(n.name, '이가')} 내민 ${f.n}의 신표를 돌려주었다. ${J(n.name, '은는')} 아쉬운 얼굴로 일어섰다. "마음이 바뀌면 찾아오시오."`, 'muted'); /* 영입을 사양하면 아무 말 없이 끝났다(2026-12-16 정독) */
  } else if (motive === 'probe') {
    say(P, '일 이야기는 사라지고 상대의 손이 갑자기 내 손목을 노렸다. 사승과 실력을 떠보려는 수작이었다.', 'big');
    const r = yield* fight(P, n, { spar: true, draw: true });
    meet(P, n, r.draw ? '맞수' : '아는 사람'); n.intel = true;
    if (r.win) { n.bond += 10; addFame(P, 80); say(P, '상대는 손을 거두고 자신의 이름을 제대로 밝혔다.', 'ok'); }
  } else if (motive === 'manual') {
    say(P, '상대가 부탁한 것은 오래된 구결을 함께 푸는 일이었다.', 'art');
    stashBook(P, def, 55, `${n.name}의 의뢰`); n.bond += 10;
  } else if (motive === 'fakebook') {
    if (check(P, '학식', 55, P.realm * 3).ok) say(P, '구결의 모순을 짚자 책장수가 도망쳤다. 가짜 비급을 팔려던 것이다.', 'ok');
    else { const cost = Math.min(P.wealth, pay); P.wealth -= cost; say(P, `뒤늦게 비급이 가짜임을 알았다. 선금 ${money(cost)}을 잃었다.`, 'ng'); }
  } else if (motive === 'smuggle') {
    const ch = yield { ask: '약속과 다른 화물', text: '짐 속에서 관염과 병기가 나왔다. 합법적인 표행이 아니었다.', major: true, who: n, options: [['지금이라도 손을 뗀다', '도주 판정'], ['끝까지 운반한다', '보수는 크지만 악명이 남는다']] };
    if (ch === 0) { if (!check(P, '지략', 55, 0, '도주').ok) hurtMe(P, 1); else say(P, '추적을 끊고 빠져나왔다.', 'ok'); }
    else { P.wealth += pay * 3; addFame(P, 80, 'infamy'); P.align = Math.max(-100, P.align - 8); say(P, `금지된 짐을 넘기고 ${money(pay * 3)}을 받았다.`, 'ng'); }
  } else if (P._guarded === P.year) { // 「제안의 속사정」에서 뒤에 붙여 둔 사람이 매복을 먼저 알렸다
    P._guarded = null; say(P, `약속 장소에 닿기 전에 뒤따르던 사람이 달려와 귀띔했다. ${f.n}의 무리가 문 뒤에 숨어 있다. 길을 돌려 빠져나왔다.`, 'ok'); meet(P, n, '원수');
  } else {
    const ch = yield { ask: motive === 'capture' ? '마차 안의 족쇄' : '약속 장소의 매복', text: `도착하자 ${f.n}의 무리가 문을 막았다.${senseScene(P, n)}`, major: true, who: n, options: [['포위를 뚫고 달아난다', '도주·실패 시 나포 또는 죽음'], ['맞서 싸운다', '생사결']] };
    let escaped = false;
    if (ch === 0) escaped = check(P, '순발', 65, P.realm * 3, '도주').ok;
    else { const r = yield* fight(P, n, { lethal: true }); escaped = r.win; }
    if (!P.alive) return;
    if (escaped) { say(P, '포위망을 벗어났다. 다음에는 이 얼굴을 잊지 않을 것이다.', 'ok'); meet(P, n, '원수'); }
    else if (P.R() < 0.12) die(P, `${f.n}의 매복에서 목숨을 잃었다`, 'combat');
    else yield* capture(P, f, n);
  }
  (P.encounters = P.encounters || []).push({ year: P.year, person: n.id, kind: motive });
}
LIFE.proposalBuild = proposalBuild;

// ---------- 고향의 재난, 습격과 나포 ----------
function localRaiders(P) {
  const p = G.PLACES2[P.place];
  return G.FACTIONS.filter(f => factionAlive(P, f.id) && !(P.member && P.member.fid === f.id) && ['bandit', 'demon', 'shadow', 'assassin'].includes(f.lad) && G.PLACES2[f.at] && Math.hypot(p.x - G.PLACES2[f.at].x, p.y - G.PLACES2[f.at].y) < 150);
}
function presentFamily(P) { return familyOf(P).filter(n => n.alive && !n.captive && n.home === P.place); }
function loseFamily(P, why, foe) {
  const list = presentFamily(P); if (!list.length) return;
  const n = pk(P, list); n.alive = false; n.died = P.year;
  say(P, `${why} ${J(n.name, '을를')} 잃었다.`, 'ng'); P.events.push(`${P.age}세에 ${J(n.name, '을를')} 잃었다`);
  if (foe) { meet(P, foe, '원수'); P.flags.familyFoe = foe.id; gainTrait(P, '원한의 칼', '식구를 잃은 밤을 잊지 못한다.'); }
}
function* capture(P, f, foe) {
  if (P.member && P.member.fid === f.id) { say(P, `${f.n}의 사람들이었다. 내 얼굴을 알아본 자가 손을 거두게 했다. 대신 윗사람에게 불려 가 한참을 혼났다.`, 'muted'); return; } // 제 소속에 나포되지 않는다
  P.pendingTravel = null; P.pending = null;
  P.captivity = { fid: f.id, foe: foe.id, since: P.year, backPlan: P.plan, backPlace: P.place, backCareer: P.career, backRung: P.rung };
  if (P.member) { say(P, `${J(facDef(P.member.fid).n, '과와')} 연락이 끊겼다.`, 'ng'); P.member = null; }
  moveTo(P, f.at); P.wealth = 0; P.plan = '생업'; setCareer(P, 'farm', '붙잡혀 끌려간 곳에서 ');
  say(P, `${f.n}에 나포되어 ${J(f.lad === 'bandit' && /수|강|해/.test(f.n) ? '노를 젓는 노역꾼' : '짐을 나르는 노역꾼', '이가')} 되었다.`, 'ng');
}
function* captivityYear(P) {
  const cap = P.captivity; if (!cap) return;
  if (cap.kind === 'sold') { if (LIFE.H) yield* LIFE.H.soldYear(P); else P.captivity = null; return; } // 팔려 간 아이(engine/heart.js)
  const f = facDef(cap.fid), foe = P.bonds.find(n => n.id === cap.foe);
  // 여섯 해를 넘기면 풀려난다: 해마다 같은 물음이 열 번 넘게 이어지지 않게(2026-12-04 UI QA: 붙잡힌 지 11년째)
  if (P.year - cap.since >= 6) { P.captivity = null; moveTo(P, cap.backPlace); P.plan = cap.backPlan; if (cap.backCareer) { P.career = cap.backCareer; P.rung = cap.backRung ?? (P.flags['rung_' + cap.backCareer] || 0); } /* 풀려나면 하던 일로 돌아간다. 「견습으로 … 일을 시작했다」가 「자유를 되찾았다」보다 먼저 찍혔다(2026-12-16 정독) */ else P.career = null; say(P, `${J(f.n, '은는')} 여섯 해를 부린 끝에 쓸모가 다했다며 나를 내쫓았다. 손목에 사슬 자국만 남았다.`, 'big'); return; }
  const talent = aptAt(P.apt.근골, '넷에하나') || aptAt(P.apt.오성, '넷에하나');
  const yrs = P.year - cap.since, runDc = 65 - Math.min(20, yrs * 5); // 해가 갈수록 감시가 느슨해진다
  const opts = [engOpt(P, '감시가 느슨한 밤에 달아난다', { st: '지략', dc: runDc, lose: '붙잡혀 모진 매를 맞을', worst: '목숨을 잃을' }, '실패하면 처벌·죽음'), engOpt(P, '노역을 견디며 기회를 기다린다', { worst: '혹독한 노역에 몸이 상할' }, '부상 위험')];
  if (talent && !cap.noJoin && P.age >= 6 && P.realm < 4 && !isHead(P)) opts.push(engOpt(P, '재능을 보이고 말단 입문을 청한다', { st: '자질:근골', dc: 50, extra: aptMod(P.apt.오성, 4), lose: '시험에서 쓰러져 노역장으로 돌아갈', note: '붙으면 사슬은 풀리지만 그 세력에 매인다' }, '시험·기존 소속 상실'));
  const cs = yrs >= 2 ? ['감시가 처음보다 느슨해진 것 같다.', '감시가 처음보다 느슨해졌다. 이 무리는 몇 해 부리고 나면 쓸모가 다한 포로를 내친다.'] : ['감시가 아직 삼엄하다. 해가 가면 빈틈이 생길 것 같다.', '감시가 아직 삼엄하다. 해가 갈수록 빈틈이 는다. 이 무리는 몇 해 부리고 나면 쓸모가 다한 포로를 내친다.'];
  const i = yield { ask: `${f.n}의 포로`, text: `${yrs ? `붙잡힌 지 ${nativeN(yrs + 1)} 해째다.` : '붙잡혀 온 첫해다.'} ${talent ? '감시자가 내 골격과 눈빛을 유심히 살핀다.' : '밤낮으로 품을 팔아도 풀어 주겠다는 말은 없다.'}${engSense(P, cs[0], cs[1])}`, major: true, who: foe, options: opts };
  if (i === 0) {
    const r = check(P, '지략', runDc, 0, '도주');
    if (r.ok) { P.captivity = null; moveTo(P, cap.backPlace); P.plan = cap.backPlan; if (cap.backCareer) { P.career = cap.backCareer; P.rung = cap.backRung ?? (P.flags['rung_' + cap.backCareer] || 0); } /* 풀려나면 하던 일로 돌아간다. 「견습으로 … 일을 시작했다」가 「자유를 되찾았다」보다 먼저 찍혔다(2026-12-16 정독) */ else P.career = null; say(P, '추격을 따돌리고 자유를 되찾았다.', 'big'); gainTrait(P, '도망친 포로', '사슬을 끊고 살아 나왔다.'); }
    else { say(P, pk(P, ['산길에서 붙잡혀 모진 매를 맞았다.', '나룻배를 기다리다 덜미를 잡혔다. 매질은 밤까지 이어졌다.', '숨어 있던 헛간 문이 열렸다. 끌려 나와 몽둥이찜질을 당했다.']), 'ng'); hurtMe(P, 2); if (P.R() < 0.12) die(P, `${f.n}의 추격대에게 살해당했다`, 'combat'); }
  } else if (i === 2 && opts.length > 2) {
    if (check(P, '자질:근골', 50, aptMod(P.apt.오성, 4)).ok) { join(P, f.id, '재능을 인정받아 강제로 '); if (!(P.member && P.member.fid === f.id)) { cap.noJoin = true; return; } P.captivity = null; P.career = null; P.member.coerced = true; P.plan = '소속의 일'; say(P, '사슬은 풀렸지만 도망치면 배신자로 쫓긴다. 말단의 무공과 일을 배운다.', 'big'); }
    else { say(P, '시험에서 쓰러져 다시 노역장으로 끌려갔다.', 'ng'); hurtMe(P, 1); }
  } else if (P.R() < 0.25) { say(P, '혹독한 노역으로 몸이 상했다.', 'ng'); hurtMe(P, 1); }
}
// 엔진에 박힌 사건의 선택지 귀띔(T15, engine/foresee.js V.eng): 그 자리의 실제 판정·싸움 가늠에 실제로 오는 손해를 말로 얹는다.
// foresee가 없으면 예전 귀띔을 그대로 둔다
function engOpt(P, label, o, old) { return LIFE.V && LIFE.V.eng ? [label, LIFE.V.eng(P, o), 'fore'] : [label, old]; }
function engSense(P, l2, l3) { return LIFE.V && LIFE.V.sense ? LIFE.V.sense(P, l2, l3) : ''; }
function* localCrisis(P, forced) {
  if (P.age < 6 || P.captivity) return;
  const dz = P.era && P.era.dz || {}, risk = 0.018 + Math.min(0.055, 0.012 * ((dz.bandit || 0) + (dz.war || 0) + (dz.demon || 0)));
  if (!forced && (P.year - (P.flags.lastCrisis ?? -999) < 7 || P.R() >= risk)) return;
  const raiders = localRaiders(P), kind = forced || pk(P, raiders.length ? ['raid', 'war', 'flood', 'fire', 'plague'] : ['flood', 'fire', 'plague']);
  if (['raid', 'war'].includes(kind) && !raiders.length) return;
  P.flags.lastCrisis = P.year; P.flags.lastCrisisK = kind;
  if (!['raid', 'war'].includes(kind)) {
    const data = { flood: ['물난리', '며칠째 내린 비로 둑이 터졌다. 물이 집과 장터로 밀려든다.', '순발'], fire: ['마을의 큰불', '새벽에 불길이 번졌다. 연기 너머로 식구의 외침이 들린다.', '정신력'], plague: ['돌림병', '객잔에서 시작된 열병이 마을에 번졌다. 집집마다 문을 걸어 잠근다.', '학식'] }[kind];
    const fs = { flood: ['물이 불어나는 기세가 빠르다. 머뭇거리면 길이 끊길 것 같다.', '물이 불어나는 기세가 빠르다. 머뭇거리면 길이 끊긴다. 남을 업고 건너면 떠내려오는 것에 부딪치기 쉽다.'], fire: ['바람이 불길을 이쪽으로 민다. 연기부터 피해야 할 것 같다.', '바람이 불길을 이쪽으로 민다. 불 속에 다시 들어가면 무너지는 서까래를 피하기 어렵다.'], plague: ['열병은 사람 손을 타고 번지는 것 같다.', '열병은 사람 손을 타고 번진다. 앓는 이 곁에 오래 있으면 옮는다.'] }[kind];
    const nearKin=LIFE.CONT?LIFE.CONT.nearFamily(P).length:familyOf(P).some(n=>n.alive);
    const i = yield { ask: data[0], text: (nearKin?data[1]:data[1].replace('식구의 외침','사람들의 외침')) + engSense(P, fs[0], fs[1]), major: true, options: [engOpt(P, kind==='plague'?(nearKin?'식구와 접촉을 줄이며 병을 피한다':'사람이 모이는 곳을 피해 지낸다'):(nearKin?'식구와 함께 피한다':'안전한 길로 피한다'), { st: data[2], dc: 45, lose: '다칠', worst: '식구를 잃을' }, '실패하면 부상·가족 피해'), engOpt(P, kind==='plague'?'앓는 이웃을 돌본다':'이웃까지 구한다', { st: data[2], dc: 70, gain: '이웃의 칭송을 들을', lose: '크게 다칠', worst: '식구를 잃을' }, '더 어려운 판정'), engOpt(P, kind==='plague'?'재물을 챙겨 다른 거처를 찾는다':'재물을 챙겨 달아난다', { st: data[2], dc: 55, gain: '재물을 건질', lose: '다칠', worst: '식구를 잃을' }, '가족을 돌볼 여유가 없다')] };
    const r = check(P, data[2], i === 1 ? 70 : i === 2 ? 55 : 45);
    if (r.ok) { say(P, kind==='plague'?(i===1?'거처를 나눠 앓는 이웃을 돌봤다. 열이 가라앉을 때까지 기물도 따로 썼다.':i===2?'장터가 붐비기 전에 필요한 짐만 챙겨 다른 거처를 구했다. 머물 곳을 옮겨 앓는 사람과의 접촉을 줄였다.':'드나드는 사람을 줄이고 물과 끼니를 미리 마련했다. 열병이 잦아들 때까지 버텼다.'):i === 1 ? (kind === 'flood' ? (nearKin ? '이웃집 노인을 업고 식구들 손을 끌어 물살을 건넜다. 언덕 위에서 젖은 사람들이 서로 이름을 불러 보았다. 빠진 사람이 없었다.' : '이웃집 노인을 업고 아이 손을 끌어 물살을 건넜다. 언덕 위에서 젖은 사람들이 서로 이름을 불러 보았다. 빠진 사람이 없었다.') : (nearKin ? '불붙은 이웃집 문을 걷어차 아이를 안고 나왔다. 식구들과 함께 우물가까지 물러섰다. 그을린 얼굴들이 나를 보고 고개를 숙였다.' : '불붙은 이웃집 문을 걷어차 아이를 안고 나왔다. 우물가에 모인 그을린 얼굴들이 나를 보고 고개를 숙였다.')) : i === 2 ? (kind === 'flood' ? '돈궤와 보따리만 지고 높은 데로 올랐다. 물이 빠진 뒤 돌아와 보니 집은 진흙에 잠겼고, 건진 것은 등에 진 것뿐이었다.' : '돈궤부터 끌어안고 뒷문으로 빠져나왔다. 새벽녘 잿더미 앞에서 이웃들이 내 품의 궤짝을 힐끗 보았다.') : (kind === 'flood' ? (nearKin ? '식구들 손을 잡고 물이 무릎에 차기 전에 뒷산으로 올랐다. 집은 잠겼지만 사람은 다 살았다.' : '물이 무릎에 차기 전에 뒷산으로 올랐다. 집은 잠겼지만 몸은 무사했다.') : (nearKin ? '젖은 천으로 입을 막고 식구들을 앞세워 연기를 빠져나왔다. 지붕이 내려앉는 소리를 등 뒤로 들었다.' : '젖은 천으로 입을 막고 연기를 빠져나왔다. 지붕이 내려앉는 소리를 등 뒤로 들었다.')), 'ok'); /* 「위험한 고비를 넘겼다」 한 줄로 끝나던 성공을 고른 길마다의 장면으로(2026-12-22 4차 재검수) */ if (i === 1) addFame(P, 80); }
    else { // 2026-12-04: 피하기만 하다 실패하면 가볍게, 이웃까지 구하려다 실패하면 크게 다친다. 무엇에 다쳤는지 먼저 적는다
      say(P, { flood: i === 1 ? '이웃 아이를 안고 물살을 건너다 떠내려오는 들보에 부딪쳤다.' : '불어난 물에 발이 휩쓸려 담벼락에 몸을 찧었다.', fire: i === 1 ? '이웃집 불길 속으로 다시 들어갔다가 무너지는 서까래에 깔렸다.' : '연기를 헤치고 나오다 불붙은 문짝에 팔을 데었다.', plague: i === 1 ? '앓는 이웃을 돌보다 열병이 옮았다.' : i===2?'돈과 짐을 챙겨 나서는 사이 장터의 인파에 섞였다. 다른 거처에 닿은 뒤 열이 오르기 시작했다.':'드나드는 사람을 줄였지만 며칠 뒤 열이 올랐다. 문을 닫는 것만으로 병을 막지는 못했다.' }[kind], 'ng');
      hurtMe(P, i === 1 ? 2 : 1, kind === 'plague' ? { kind: '병', why: data[0] } : { kind: '외상', why: data[0] }); if (P.R() < 0.35) loseFamily(P, `${data[0]}에`); if (P.R() < (i === 1 ? 0.06 : 0.03)) die(P, `${J(data[0], '을를')} 피하지 못했다`, 'disaster'); }
    if(kind==='plague'){P.wealth*=r.ok?.85:.8;say(P,'약값과 끼니를 마련하고 일을 쉬는 동안 살림이 줄었다.','muted');}
    else P.wealth *= i === 2 && r.ok ? 0.85 : 0.6;
    if (P.alive && kind !== 'plague') moveTo(P, nearPlace(P, 90));
    return;
  }
  const f = pk(P, raiders), f2 = raiders.find(x => x.id !== f.id);
  if (kind === 'war' && !f2) return;
  const foe = makeNpc(P, kind === 'war' ? '흑도 전쟁의 선봉' : `${f.n} 습격대장`, [0, 0], { band: [2, 4] }); foe.fid = f.id; foe.org = f.n; foe.home = f.at; foe.men = 12 + Math.floor(P.R() * 35);
  const text = kind === 'war' ? `${J(f.n, '과와')} ${J(f2.n, '이가')} 이권을 두고 전쟁을 벌인다. 패잔병과 추격대가 민가를 덮쳤다.` : `${f.n}의 습격대가 ${placeName(P.place)}에 들이닥쳤다. 재물과 사람을 쓸어 간다.`;
  // 실패하면: 열에 하나 죽고, 절반 가까이 붙잡혀 가고, 나머지는 식구가 끌려가고 크게 다친다(아래 셈)
  const per = perceive(P, foe), gp = P.age >= 15 ? guessP(P, foe, per) : null, LOSE = '나나 식구가 끌려갈';
  const opts = [engOpt(P, '식구를 데리고 뒷길로 피한다', { st: '지략', dc: 50, lose: LOSE, worst: '목숨을 잃을' }, '지략·도주 실패 시 추격'), engOpt(P, '재물을 내고 목숨을 구한다', { st: '풍모', dc: P.wealth < 5 ? 85 : 60, lose: LOSE, note: '가진 재물 태반을 내줘야 한다' }, '협상 실패 가능'), engOpt(P, '맞서 싸운다', { foe, per, lose: LOSE, worst: '목숨을 잃을' }, '패배하면 죽음·나포')];
  if (P.age < 15) { opts[2] = engOpt(P, '어른들 뒤에 숨어 기회를 본다', { st: '반응', dc: 50, lose: LOSE }, '반응 판정'); opts[0][0] = '식구 손을 꼭 잡고 뒷길로 달아난다'; opts[1][0] = '재물을 내주자고 어른들께 매달린다'; } // 아이가 식구를 이끌고 몸값을 흥정하지는 않는다(2026-12-22 4차 재검수)
  const rs = P.age < 15 ? ['습격대는 사람을 끌고 간다. 눈에 띄지 않는 게 먼저인 것 같다.', '습격대는 사람을 끌고 간다. 눈에 띄면 끌려간다.']
    : gp == null ? ['우두머리의 깊이가 읽히지 않는다. 함부로 칼을 뽑을 자리가 아닌 것 같다.', '우두머리의 깊이가 읽히지 않는다. 함부로 칼을 뽑을 자리가 아니다.']
    : gp >= 0.63 ? ['머릿수는 많아도 우두머리 손속이 무뎌 보인다. 우두머리만 꺾으면 흩어질 것 같다.', '머릿수뿐인 무리다. 우두머리만 꺾으면 흩어진다.']
    : gp >= 0.42 ? ['우두머리가 만만치 않다. 칼을 뽑으면 쉽게 끝나지 않을 것 같다.', '우두머리가 만만치 않다. 칼을 뽑으면 목숨을 건 싸움이 된다.']
    : ['우두머리의 손속이 매섭다. 맞서기보다 빠져나갈 길을 찾아야 할 것 같다.', '우두머리의 손속이 매섭다. 맞설 상대가 아니다. 뒷길이 살 길이다.'];
  const i = yield { ask: kind === 'war' ? '흑도 방파의 전쟁' : `${f.n}의 습격`, text: text + senseScene(P, foe) + engSense(P, rs[0], rs[1]), major: true, who: foe, options: opts };
  say(P, text, 'big'); meet(P, foe, '습격자');
  let safe = false;
  if (i === 2 && P.age >= 15) { const r = yield* fight(P, foe, { lethal: true }); if (!P.alive) return; safe = r.win; }
  else { const r = check(P, i === 1 ? '풍모' : i === 2 ? '반응' : '지략', i === 1 && P.wealth < 5 ? 85 : i === 1 ? 60 : 50, 0, i === 0 ? '도주' : '협상'); safe = r.ok; if (i === 1) P.wealth *= 0.3; }
  if (safe) { say(P, i === 2 && P.age >= 15 ? '우두머리가 쓰러지자 습격대는 끌고 가던 사람들을 버리고 흩어졌다. 숨어 있던 이웃들이 하나둘 나와 내 옷자락의 피를 보았다.' : i === 1 ? (P.age < 15 ? '어른들이 집 안의 돈궤를 통째로 내놓았다. 우두머리가 궤짝을 발로 차 열어 보더니 턱짓을 했다. 무리는 우리 집을 지나쳐 갔다.' : '돈궤를 통째로 내밀었다. 우두머리가 궤짝을 발로 차 열어 보더니 턱짓을 했다. 무리는 우리 식구를 지나쳐 갔다. 살림은 셋에 하나도 채 남지 않았다.') : i === 2 ? '어른들 등 뒤 짚더미에 몸을 묻었다. 횃불이 몇 번 스쳐 갔다. 새벽에야 식구들이 나를 찾아냈다.' : '골목과 담장 틈으로만 걸었다. 추격자의 횃불이 멀어졌다. 식구들 얼굴을 하나하나 세어 보았다. 다 있었다.', 'ok'); /* 값을 치르고 산 목숨과 숨어서 산 목숨이 같은 글이던 것을 고침(2026-12-22 4차 재검수) */ if (i !== 2) moveTo(P, nearPlace(P, 110)); return; }
  say(P, '길목이 막혔다. 흩어진 식구를 찾아 돌아서는 사이 추격대가 따라붙었다.', 'ng');
  if (P.R() < 0.3) loseFamily(P, `${f.n}의 칼에`, foe);
  const roll = P.R();
  if (roll < 0.10) { die(P, `${f.n}의 습격을 피하다 목숨을 잃었다`, 'combat'); return; }
  if (roll < 0.55) { yield* capture(P, f, foe); return; }
  const kin = pk(P, presentFamily(P));
  if (kin) { kin.captive = { fid: f.id, foe: foe.id, since: P.year }; say(P, `${J(kin.name, '이가')} ${f.n}에 끌려갔다.`, 'ng'); }
  hurtMe(P, 2); moveTo(P, nearPlace(P, 110)); say(P, '상처를 안고 겨우 추격을 따돌렸다.', 'ng');
}
function* rescueYear(P) {
  const kin = familyOf(P).find(n => n.alive && n.captive); if (!kin || P.age < 12 || P.R() >= 0.3) return;
  const cap = kin.captive, f = facDef(cap.fid);
  // '기다린다'를 고르면 두 해는 같은 소식을 다시 묻지 않는다. 돈이 모자라면 몸값 길은 내놓지 않는다(2026-12-04 QA: 해마다 같은 물음, 고를 수 없는 몸값)
  if (cap.waitY > P.year - 2) return;
  const pay = P.wealth >= 30, opts = [pay && [`몸값 ${money(30)}을 내고 데려온다`, '거래가 깨질 수도 있다'], ['잠입해 구한다', '실패하면 나포·죽음 위험'], ['준비하며 다음 기회를 기다린다', '']].filter(Boolean);
  /* 해가 갈수록 같은 소식이 같은 글로 오지 않는다: 끌려간 지 몇 해째인지, 지난번 구하려다 틀어진 일을 짚는다(2026-12-16 정독: 같은 물음이 한 생에 네 번 같은 글로) */
  const yrsC = P.year - (cap.since ?? P.year), tries = cap.tries || 0;
  const qt = !cap.heard ? `${f.n}의 노역장에서 ${J(kin.name, '을를')} 보았다는 소식이 왔다.` : tries ? `지난번에 틀어진 뒤로 ${f.n}의 노역장은 감시가 늘었다고 한다. 그래도 ${J(kin.name, '이가')} 아직 살아 있다는 말이 또 들려왔다. 끌려간 지 ${nativeN(Math.max(1, yrsC))} 해째다.` : `${J(kin.name, '이가')} 끌려간 지 ${nativeN(Math.max(1, yrsC))} 해째다. ${f.n}의 노역장에 아직 있다는 말을 다시 들었다. 기다린다고 길이 열리지는 않았다.`;
  cap.heard = (cap.heard || 0) + 1;
  const i0 = yield { ask: '끌려간 식구의 소식', text: qt, major: true, who: kin, options: opts };
  const i = pay ? i0 : i0 + 1;
  if (i === 2) { cap.waitY = P.year; return; }
  if (i === 0) P.wealth -= 30;
  if (check(P, i === 0 ? '풍모' : '지략', i === 0 ? 40 : 65).ok) { kin.captive = null; kin.home = P.place; kin.bond += 20; say(P, `${J(kin.name, '을를')} 되찾았다. 서로를 안고 한참 울었다.`, 'big'); }
  else { cap.tries = tries + 1; say(P, i === 0 ? '거래가 틀어져 감시병들이 몰려왔다.' : '담을 넘었지만 노역장 안쪽 우리까지 닿지 못했다. 감시병들이 몰려왔다.', 'ng'); hurtMe(P, 1); if (i === 1 && P.R() < 0.25) { const foe = P.bonds.find(n => n.id === cap.foe); if (foe) yield* capture(P, f, foe); } }
}
LIFE.localCrisis = localCrisis;


// ---------- 상태에 따라 갈리는 결과(12단계 보강): 같은 사건·같은 선택도 자질·특성·몸·처지에 따라 다른 이야기가 된다 ----------
// 조건 문법(data/outcomes.js의 w, 사건 need.cond): '근골:하&오성:상', 'trait:승부욕', '!trait:겁', '내상', 'hurt>=2', 'realm>=2', 'age<10',
// 'arts'·'noArts', 'rich'·'poor', 'member', 'force', 'female'·'male', 'yy:음'·'yy:양', 'ma>=40', 'align>=20', 'real>=300', 'men>=10', 'npc:realm>me'
const APT_OF = {}; for (const l of Object.values(BRANCH)) for (const [s, a] of l) APT_OF[s] = a;
function aptLv(P, k) { const v = k === '근오' ? ((P.apt.근골 ?? 50) + (P.apt.오성 ?? 50)) / 2 : P.apt[k] ?? 50; return v >= 72 ? 2 : v < 38 ? 0 : 1; }
const LV_WORD = { 상: 2, 중: 1, 하: 0 };
function cond(P, s, npc) {
  if (!s) return true;
  return String(s).split('&').every(tok => {
    tok = tok.trim(); let m;
    if (!tok) return true;
    if (tok[0] === '!') return !cond(P, tok.slice(1), npc);
    if ((m = tok.match(/^career:(\w+)$/))) return P.career === m[1]; // 지금 하는 생업
    if ((m = tok.match(/^pt:(.+)$/))) return m[1].split('|').includes((G.PLACES2[P.place] || {}).t || '진'); // 지금 있는 곳의 종류(성·진·산·물·관문·섬·새외·특수)
    if ((m = tok.match(/^since:(\w+)>=(\d+)$/))) { const f = P.flags[m[1]]; return !f || P.year - (f.y ?? P.year) >= +m[2]; } // 표시(mark)가 붙은 지 몇 해
    if ((m = tok.match(/^latey>=(\d+)$/))) return !P.flags.lateCareer || P.year - P.flags.lateCareer.y >= +m[1]; // 다 커서 생업을 바꾼 지 몇 해
    if ((m = tok.match(/^(근골|오성|심성|풍모|기연):(상|중|하)$/))) return aptLv(P, m[1]) === LV_WORD[m[2]];
    if ((m = tok.match(/^trait:(.+)$/))) return P.traits.some(x => x.n === m[1]) || hasTrait(P, m[1]); // 합쳐진 이름(오만함→오만)도 읽는다
    if ((m = tok.match(/^kin:(직계|방계)$/))) return !!P.member && P.member.kind === m[1];
    if ((m = tok.match(/^ft:(.)$/))) return !!P.member && facDef(P.member.fid).t === m[1];
    if ((m = tok.match(/^rank>=(\d)$/))) return !!P.member && (P.member.rank || 0) >= +m[1];
    if (tok === '내상') return (P.wounds || []).some(w => w.k === '내상' && w.lv >= 2);
    if (tok === '외상') return (P.wounds || []).some(w => w.k === '외상' && w.lv >= 2);
    if ((m = tok.match(/^(hurt|realm|age|ma|align|real|men|enl|wealth|rung|biz|fame|infamy|skill)(>=|<=|<|>)(-?\d+)$/))) {
      const v = { hurt: P.hurt, realm: P.realm, age: P.age, ma: qn(P).ma, align: P.align, real: P.real, men: myMen(P), enl: P.enl, wealth: P.wealth, rung: P.rung || 0, biz: P.biz || 0, fame: stageOf(P.fame), infamy: stageOf(P.infamy), skill: P.career ? P.skill[P.career] || 0 : 0 }[m[1]], n = +m[3];
      return m[2] === '>=' ? v >= n : m[2] === '<=' ? v <= n : m[2] === '<' ? v < n : v > n;
    }
    if ((m = tok.match(/^me:(\w+)$/))) return !!(LIFE.ACT && LIFE.ACT.me && LIFE.ACT.me(P)[m[1]]); // 나 읽기(engine/act.js S.me): 성정·몸·눈·말재주·정사마로 선택지를 연다(2026-12-21)
    if (tok === 'arts') return P.arts.length > 0; if (tok === 'noArts') return !P.arts.length;
    if (tok === 'rich') return P.wealth >= 300; if (tok === 'poor') return P.wealth < 10;
    if (tok === 'member') return !!P.member; if (tok === 'school') { const f = P.member && facDef(P.member.fid); return !!f && (f.lad === 'sect' || f.lad === 'clan'); } if (tok === 'force') return !!P.force;
    if ((m = tok.match(/^fk:(.+)$/))) return !!P.force && m[1].split('/').includes(P.force.kind);
    if ((m = tok.match(/^lands>=(\d)$/))) return !!P.force && !!LIFE.BD && LIFE.BD.count(P) >= +m[1];
    if ((m = tok.match(/^ftier>=(\d)$/))) return !!P.force && (P.force.tier || 0) >= +m[1];
    if (tok === 'newbie') return !!P.member && !P.member.born && P.year - (P.member.since ?? P.year) <= 1; // 갓 들어온 사람(신고식)
    if (tok === 'married') return !!(P.spouse && P.spouse.alive); if (tok === 'head') return isHead(P); if (tok === 'outlaw') return !!P.flags.gongjeok; if (tok === 'bandit') { const f = P.member && facDef(P.member.fid); return !!(f && f.lad === 'bandit'); }
    if (tok === 'female') return P.sex === 'f'; if (tok === 'male') return P.sex === 'm';
    if ((m = tok.match(/^yy:(음|양)$/))) return m[1] === '음' ? qn(P).yy <= -20 : qn(P).yy >= 20;
    if ((m = tok.match(/^eye>=(\d+)$/))) return !!(LIFE.V && LIFE.V.insight(P, null) >= +m[1]);
    if ((m = tok.match(/^st:([가-힣]+)>=(\d+)$/))) return baseOf(P, m[1]) >= +m[2];
    if (tok === 'info') return hasInfo(P);
    if (tok === 'dadWarm') { const f = P.bonds.find(b => b.rels.includes('아버지')); return !!f && f.alive && (f.bond || 0) > -5 && !(f.sok && /노름|주벽/.test(f.sok.k) && f.sok.st > 0 && !f.sok.end); } // 아버지가 살갑게 굴 수 있는 사이(노름·술에 빠졌거나 등을 돌렸으면 아니다, 2026-12-04 플레이 QA)
    // 출생의 처지(2026-12-03 집안일 사건): home:farm 가업, og:정규식 출신 이름, house>=n 집안 살림 단계(0 빈농 … 5 거부), flag:x 표시
    if (/\|(?=[a-z]+:)/.test(tok)) return tok.split(/\|(?=[a-z]+:)/).some(x => cond(P, x, npc)); // home:merchant|home:cook 처럼 토큰끼리 '또는'
    if ((m = tok.match(/^home:(\w+)$/))) return P.flags.homeCareer === m[1] || (m[1] === 'farm' && /소작|빈농|자작농|전답/.test(P.origin.n));
    if ((m = tok.match(/^og:(.+)$/))) return new RegExp(m[1]).test(P.origin.n);
    if ((m = tok.match(/^house(>=|<)(\d)$/))) { const v = (P.house && P.house.lv) || 0; return m[1] === '>=' ? v >= +m[2] : v < +m[2]; }
    if ((m = tok.match(/^flag:(\w+)$/))) return !!P.flags[m[1]];
    if ((m = tok.match(/^did:(.+)$/))) return (P.used[m[1]] || 0) > 0; // 앞 사건을 겪었을 때만(이어지는 이야기의 순서)
    if ((m = tok.match(/^seen:(.+)$/))) return !!((P._seen && P._seen.has(m[1])) || (P.chain && P.chain.v && P.chain.v['seen_' + m[1]]));
    if ((m = tok.match(/^tier>=(\d)$/))) return standing(P).cap >= +m[1];
    if (tok === 'npc:realm>me') return !!(npc && npc.realm > P.realm);
    if (tok === 'npc:realm<=me') return !!(npc && npc.realm <= P.realm);
    if (LIFE.D) { const v = LIFE.D.cond(P, tok, npc); if (v != null) return v; }
    return false;
  });
}
LIFE.cond = cond;
// 결과 문장 고르기: 판정 단계에 맞는 줄에서 조건이 맞는 첫 변주. 변주는 문자열이거나 {w, t, fx(효과를 바꿈), plus(효과를 더함)}
// 생업 사건이 부르는 사부·맞수는 생업에서 맺은 사람만이다. 무공 스승이나 배우자에게 붙은 맞수를 집어 오지 않는다(2026-12-04 생업 세션 보고)
const TRADE_SRC = new Set(['생업', '생업관문']), TRADE_REL = new Set(['사부', '맞수', '도제']);
const tradeTie = (t, b) => !(t && TRADE_SRC.has(t.src) && t.who && TRADE_REL.has(t.who.rel)) || !!b.trade;
function pickOutcome(P, r, stage, npc) {
  if (!r) return null;
  const key = stage === '대성공' ? ['crit', 'ok'] : stage === '성공' ? ['ok'] : stage === '실패' ? ['bad'] : ['fum', 'bad'];
  for (const k of key) {
    const l = r[k]; if (!l) continue;
    // 15단계 2-1: 변주 문장에 부모가 나오면 그 부모가 살아 곁에 있을 때만 쓴다
    // 조건 없는 변주가 여럿이면 첫 줄만 되풀이하지 않고 그 가운데서 고른다(조건 붙은 줄이 앞서 맞으면 그 줄이 먼저)
    const ok1 = o => { const t = o.t || '', kin = myKinIn(t); if (kin === 'any' && /아버지|아빠/.test(t) && /어머니|엄마/.test(t)) return parentHere(P, 'f') && parentHere(P, 'm'); /* 결과 글에 두 분이 다 나오면 두 분 다 곁에 있어야(2026-12-16 1배 QA: 갓난아기 때 죽은 어머니가 열 살 다리에 된장을 발랐다) */ return !(kin && !parentHere(P, kin)); };
    const L0 = [].concat(l).map(v => typeof v === 'string' ? { t: v } : v), L = L0.filter(v => !v.fb);
    for (const o of L) { if (!ok1(o)) continue; if (o.w) { if (cond(P, o.w, npc)) return o; continue; } const free = L.filter(x => !x.w && ok1(x)); return free.length > 1 ? free[Math.floor(P.R() * free.length)] : o; }
    for (const o of L0) { if (!o.fb || !ok1(o)) continue; if (o.w && !cond(P, o.w, npc)) continue; return o; }
  }
  return null;
}
// 판정의 은유 힌트: 숫자 대신 그릇을 비춘다. 기술 갈래(근골+오성)는 몸과 머리가 엇갈리는 경우를 따로 말한다
const HINT = {
  근골: { 0: ['몸이 마음을 따라가지 못했다.', '팔다리가 금세 무거워졌다.', '뼈마디가 먼저 비명을 질렀다.'], 2: ['타고난 몸이 먼저 움직였다.', '힘들이지 않아도 몸이 버텨 주었다.', '몸 쓰는 일만큼은 남보다 쉬웠다.'] },
  오성: { 0: ['무엇이 문제인지조차 알 수 없었다.', '눈으로 보고도 머리에 들어오지 않았다.', '몇 번을 되새겨도 갈피가 잡히지 않았다.'], 2: ['한 번 보니 이치가 보였다.', '남들이 헤매는 곳을 단숨에 꿰뚫었다.', '머릿속에서 실마리가 저절로 풀렸다.'] },
  심성: { 0: ['마음이 먼저 흔들렸다.', '조급함을 이기지 못했다.', '겁이 발목을 잡았다.'], 2: ['마음이 바위처럼 가라앉아 있었다.', '흔들림 없이 끝까지 버텼다.', '서두르지 않는 마음이 길을 열었다.'] },
  풍모: { 0: ['상대의 눈길이 차가웠다.', '첫인상부터 어긋났다.'], 2: ['상대가 먼저 마음을 열었다.', '사람들이 자연히 귀를 기울였다.'] },
};
function aptHint(P, stat, ok) {
  const a = APT_OF[stat] || (stat === '풍모' ? '풍모' : null); if (!a) return null;
  if (a === '근오') {
    const b = aptLv(P, '근골'), w = aptLv(P, '오성');
    if (!ok && w === 2 && b === 0) return '머리로는 이해했지만 몸이 따라 주지 않았다.';
    if (!ok && b === 2 && w === 0) return '몸은 따라가는데 무엇을 하는지 알 수가 없었다.';
    if (ok && w === 2 && b === 0) return '몸은 버거웠지만 이치를 알아 길을 찾았다.';
    const k = b !== 1 ? '근골' : w !== 1 ? '오성' : null; if (!k) return null;
    const lv = aptLv(P, k); return lv === (ok ? 2 : 0) ? pk(P, HINT[k][lv]) : null;
  }
  const lv = aptLv(P, a); return HINT[a] && lv === (ok ? 2 : 0) ? pk(P, HINT[a][lv]) : null;
}
// 스승이 거절하는 까닭: 가장 모자란 그릇을 에둘러 말한다
const MASTER_NO = {
  근골: ['"뼈가 내 무공을 감당하지 못할 게다. 몸부터 만들어 오너라."', '노인은 손목을 한 번 잡아 보고는 고개를 저었다. "그릇이 작다."'],
  오성: ['"가르쳐도 알아듣지 못할 눈이다. 돌아가거라."', '노인이 낸 수수께끼 하나를 끝내 풀지 못했다.'],
  심성: ['"마음이 흔들리는 아이는 무공에 먹힌다."', '사흘을 꿇어앉았지만 나흘째 아침에 일어나 버렸다. 노인은 그것을 보고 있었다.'],
  풍모: ['"눈빛이 마음에 들지 않는다."'],
};
// 22단계(docs/p22-events.md 3장): 지난 일을 다시 꺼낼 때 붙이는 머리말. 몇 달·몇 해 전인지와 무엇을 했는지
function agoText(P, y, m) { const mon = (P.year - y) * 12 + ((P.month || 1) - (m || P.month || 1)); const KN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한']; return mon <= 1 ? '얼마 전' : mon < 12 ? `${KN[mon]} 달 전` : mon < 24 ? '한 해 전' : mon < 36 ? '두 해 전' : mon < 60 ? '몇 해 전' : '여러 해 전'; }
function recallLine(P, r) { if (!r) return ''; const ago = agoText(P, r.y, r.m);
  // 사건 이름에 남은 자리표시({years} 등)와 이름 없는 회상을 다듬는다
  const from = r.from ? String(r.from).replace(/\{years\}년/g, '여러 해').replace(/\{[a-z]+\}\s?/g, '') : null;
  if (!from) return `${ago}의 일이 다시 찾아왔다.`; r = Object.assign({}, r, { from });
  if (r.light) return `${ago} 「${r.from}」, 그 뒤의 일이다.`;
  return r.pick ? `${ago} 「${r.from}」 때 「${r.pick}」 쪽을 골랐었다.` : `${ago} 「${r.from}」 때의 일이다.`; }
LIFE.agoText = agoText;
// 후속 사건 예약(next:사건id:몇 해 뒤)
function dueFollowUps(P) { const l = (P.followUps || []).filter(f => f.y <= P.year); P.followUps = (P.followUps || []).filter(f => f.y > P.year); for (const f of l) if (f.from) (P.recallFor = P.recallFor || {})[f.id] = /^(al|hs|hd|hf|hm|hfi|hh|hsm|hc|hcr|hdr|hsc|hb)_/.test(f.id) ? Object.assign({}, f, { light: true }) : f; return l /* 골목·집안일 이어짐은 '그때 무엇을 골랐다'까지는 말하지 않고 무엇의 뒷일인지만 짧게(T5) */; }

// ---------- 사건 해석기 (7단계 문법) ----------
const monIn = (m, [a, b]) => a <= b ? m >= a && m <= b : m >= a || m <= b;
const monLen = ([a, b]) => a <= b ? b - a + 1 : 12 - a + b + 1;
// 본문이 철을 말하는 사건(눈·장마·가뭄·명절). 데이터의 need.mon이 없을 때 init이 붙인다. 집안일의 mo 목록도 철로 바꾼다
/* 본문에 철이 박힌 사건은 그 철에만 나온다(2026-12-04 QA: 2월에 「여름밤 모깃불 곁에」) */
const SEASON_TXT = [[/여름밤|모깃불|삼복|땡볕|장맛비|장마철|한여름/, [6, 8]], [/한겨울|함박눈|눈발|섣달|고드름|눈 덮인|설날/, [12, 2]], [/단풍|한가위|추석|추수/, [9, 10]], [/단오/, [5, 5]], [/정월|대보름/, [1, 2]], [/진달래|모내기|꽃이 핀|꽃이 흐드러/, [3, 5]]];
function seasonOfText(s) { const x = SEASON_TXT.find(([re]) => re.test(String(s || ''))); return x ? x[1] : null; }
const SEASON_MON = { lf_child_fall: [6, 8], qy_spring: [12, 2], k_stream: [4, 6], k_kite: [1, 2], k_rain: [5, 8], k_beast: [10, 2], k_monk: [5, 8], c_farm_famine: [5, 9], b_village: [10, 1], m_escort_storm: [11, 2], p_sick_season: [11, 2], r_festival: [1, 1], ob_clan_ancestor_manual: [6, 8], ob_escort_rain_bridge: [6, 8], ob_beggar_rich_kindness: [11, 1], w3_flood_ship: [6, 8], s3_new_year: [1, 1], s3_dragon_boat: [5, 5], s3_mid_autumn: [8, 9], p12_pawn: [10, 12], p12_rice: [5, 9], p13_yang_frost: [12, 2], sc_v_water: [5, 8], sc_t_child: [12, 2], ag_ev_vigor: [5, 5], al_dano: [5, 5], al_flood: [6, 8], lf_parent_death: [3, 5] };
const KIN_REL = new Set(['아버지', '어머니', '형제자매', '배우자', '자식']); // 한 사람에게 핏줄 관계는 하나뿐
const ELDER_NO70 = new Set(['놀이', '연애', '표행', '낭인', '생업관문', '약탈']), ELDER_NO85 = new Set(['의뢰', '협행', '무대', '가면', '흑도', '의뢰반전', '강호']);
// 글의 전제(2026-12-20 출신별 정독): 서술(따옴표 밖)이 내 식구를 전제로 하면 그 식구가 지금 있어야 한다.
// 혼인한 적 없는 생에 「자식이 초식을 따라 한다」「손주가 태어났다」「옆에서 자던 아내」, 자식이 어린데 「며느리」가 나왔다
const PREM_CHILD = /애가 뭘 안다고|애가 끼어들|꼬마가 (?:제법|셈|뭘)|꼬마입니다|천자문 다|(?<!내)서당에서 셈|넌 아직 어려|아직 어려서 모르|키가 (?:문고리|탁자)/;
const PREM_KID = /내 (?:아이|자식|아들|딸)(?![가-힣])|우리 집 (?:자식|아이)|맏아들|맏딸|(?:둘|셋)째 (?:아들|딸)|(?:^|[.!?] )(?:자식|아들|딸)(?:이|가|은|는) /, PREM_GRAND = /(?<![가-힣])(?:손주|손자|손녀)(?:가|를|의|와|는|이|에게|들| )/, PREM_INLAW = /(?<![가-힣])(?:며느리|사위)(?:가|를|의|와|는|에게| )/, PREM_WIFE = /(?:^|[^가-힣의] ?)(?:아내|안사람)(?:가|는|를|와|의|에게)/;
const PREM_NOT = new Set(['xy_debt', 'rq_find_person', 'ts_mu_rice', 'ob_info_gamble_house', 'sx_sold_daughter', 'ag_last_duel', 'v2o_rich_mans_son', 'f_parent_wish', 'm_old_debt', 'sc_v_escort', 'hb_soup', 'bg_weapon', 'g3_corrupt_magistrate', 'lk_a_a_doctor', 'lk_a_a_mudang', 'lk_b_y_doctor']); // 남의 손녀·며느리·아내가 나오는 장면(직접 확인)
const PREM_OTHER = /사냥꾼|소작농|늙은 |노인|할머니|할멈|노파|영감|그 집|이 집|저 집|가주|\{who\}|아낙|여인|사내|어미|아비|노마님|촌장|주인|흑도|장정|과부|대감|나리|마님|부인|댁|[가-힣]+의 $/;
function premHit(n, re) { const g = new RegExp(re.source, 'g'); let m; while ((m = g.exec(n))) { const back = n.slice(Math.max(0, m.index - 16), m.index + 1); if (!PREM_OTHER.test(back)) return true; if (g.lastIndex === m.index) g.lastIndex++; } return false; }
function premOf(t) {
  if (t._prem !== undefined) return t._prem;
  if (PREM_NOT.has(t.id)) return (t._prem = null);
  const sc = LIFE.SCENES && LIFE.SCENES[t.id], raw = [t.s].concat(sc && sc.s ? [].concat(sc.s) : []).filter(x => typeof x === 'string').join(' ');
  const n = raw.replace(/"[^"]*"|“[^”]*”|'[^']*'/g, ' ');
  const pr = { kid: premHit(n, PREM_KID), grand: premHit(n, PREM_GRAND), inlaw: premHit(n, PREM_INLAW), wife: premHit(n, PREM_WIFE) }; // 「남편」은 거의 다 의뢰인의 남편이라 보지 않는다
  pr.child = PREM_CHILD.test(raw) || !!(sc && sc.ch && PREM_CHILD.test(JSON.stringify(sc.ch))); // 나를 아이로 대하는 대본(정독: 서른여섯·일흔하나에게 「애가 뭘 안다고」「꼬마입니다」)
  return (t._prem = Object.values(pr).some(Boolean) ? pr : null);
}
function premiseOk(P, t) {
  const pr = premOf(t); if (!pr) return true;
  const kids = (P.bonds || []).filter(b => b.alive !== false && !b.missing && (b.rels || []).includes('자식'));
  if (pr.child && (P.age || 0) >= 16) return false;
  if (pr.kid && !kids.length) return false;
  if (pr.grand && !kids.some(k => (k.age || 0) >= 18)) return false;
  if (pr.inlaw && !kids.some(k => (k.age || 0) >= 18 && (k.married || (k.rels || []).length))) return false;
  const sp = P.spouse && P.spouse.alive !== false ? P.spouse : null;
  if (pr.wife && !(sp && sp.sex === 'f')) return false;
  if (pr.husb && !(sp && sp.sex !== 'f')) return false;
  return true;
}
LIFE.premiseOk = premiseOk; LIFE.premOf = premOf;
function tplOk(P, t) {
  if (!premiseOk(P, t)) return false;
  if(LIFE.CONT&&!LIFE.CONT.allowed(P,t))return false;
  if (t.need && t.need.start && !t.need.start.includes(P.v2 && P.v2.start)) return false; // 그 출신의 집에서만 일어나는 일(data/homekid.js)
  if (!pastTieOk(P, t)) return false;
  if (P.age < 15 && LIFE.KIDFIT && !LIFE.KIDFIT.ok(P, t)) return false; // 어린 날의 처지: 산채·수채·부두 방·교도 마을·거지 아이에게 서당·저잣거리 일은 없다(v2/data/kidfit.js)
  if (t.who && t.who.r === '형제' && t.id !== 's4_lost_sibling' && !(P.bonds || []).some(b => (b.rels || []).includes('형제자매') && b.alive !== false && !b.captive && !b.missing)) return false; /* 형제가 없으면 형제 일도 없다 */
  if (LIFE.SOC && !LIFE.SOC.tplOk(P, t)) return false; // 역병 마을은 역병 해에만, 상중에는 연애 사건 없음
  if (t.need && t.need.mon && P.month && !monIn(P.month, t.need.mon)) return false;
  if (!(t.need && t.need.mon) && P.month) { const sc = LIFE.SCENES && LIFE.SCENES[t.id]; if (t._snCh == null) t._snCh = JSON.stringify([t.ch, sc && sc.ch]); if (!seasonOk(P, t._snCh) || (!seasonOk(P, t.s) && !(sc && [].concat(sc.s || []).some(x => seasonOk(P, x))))) return false; } // 글(본문·결과)이 철을 못 박았으면 그 철에만 // 철이 있는 일(참외 서리는 여름, 추수는 가을). [11, 2]처럼 해를 넘기는 철도 된다
  if (P.age < 15 && P.member && !['객경', '고용'].includes(P.member.kind) && OUTSIDE_KID.test(t.n || '')) return false;
  // 마도관 관생에게는 교단 안의 일(띠 다툼·발길질·집법)이 오지 않는다. 다섯 해 동안 관생이 다치고 죽는 자리는 시험이다(2026-12-10)
  if (LIFE.V3 && !LIFE.V3.tplSitOk(P, t)) return false; // 처지 층(engine/v3core.js V.sit): 관생·진산·폐관·옥·포로는 담 밖 일이 없고, 산적에게 산적 토벌 부탁이 없다 // 관생은 담 밖 찻집·객잔에 앉지 않는다
  // 15단계 2-1: 부모가 나오는 사건은 그 부모가 살아 곁에 있을 때만, 처지(산채·노비·밀사) 중에는 집·가족·문파 입문 사건이 없다
  if (t._kin && !parentHere(P, t._kin)) return false;
  if (t._home && noHome(P)) return false;
  // 돌아가신 할머니·할아버지가 다시 나오지 않게(2026-12-16 송진 생 QA: 다섯 살에 돌아가신 할머니 이야기를 듣고, 열한 살에 그 할머니와 약초를 캤다)
  if (t._gran && P.bonds.some(b => b.kinOf && b.alive === false && t._gran.includes(b.role))) return false;
  if (P.lot && P.lot.k !== '채주' && (t.src === '가족' || ['집', '고향', '서원', '서당'].includes(t.at) || (t.need && (t.need.nomember || t.need.member)))) return false;
  if (t.need && t.need.cond && !cond(P, t.need.cond)) return false;
  if (t.id === 'lf_coming_of_age' && P.flags.path) return false;
  if (t.id === 'fm_child_born' && LIFE.LOVE) return false; // 2026-12-09 QA: 아이는 회임·해산(engine/romance.js)이 낳는다. 이 틀은 배우자에게 '자식'을 붙여 67세 배우자가 「자식의 길」에 짐을 쌌다
  if (LIFE.TI && !LIFE.TI.tplSideOk(P, t)) return false;
  if (LIFE.W && !LIFE.W.tplOk(P, t)) return false; // 25단계: 강호와 연을 끊은 사람·평범한 사람에게 무인의 일은 오지 않는다 // 마두·공적이 정파와 비무를 즐기는 사건은 거른다 // 열다섯 성인식(진로)을 이미 치렀으면 관례를 또 치르지 않는다
  if (t.need && t.need.traitsAny && !P.traits.some(x => t.need.traitsAny.includes(x.n))) return false;
  if (t.need && (t.need.bent || t.need.alignBand) && !(LIFE.BENT && LIFE.BENT.ok(P, t.need))) return false; // 성향 사건(engine/bent.js)
  if (t.who && t.who.k === 'family' && !P.bonds.some(b => b.alive && !b.captive && !b.apart && b.rels.includes(t.who.rel) && famFits(P, t, b))) return false;
  /* 사문의 사형제가 상대인 사건은 고용·객경 무인에게 오지 않는다(H1, 2026-12-08: 고용 무인에게 '후배의 도전장'·'눈엣가시') */
  if (t.who && P.member && ['객경', '고용'].includes(P.member.kind) && (/사형|사제|사저|사매|동문/.test(`${t.who.r || ''} ${t.who.rel || ''}`) || /사문의 얼굴/.test(t.s || ''))) return false;
  // 이미 아는 사람을 다시 부르는 사건은 그 사람이 살아 있을 때만 뽑는다(없으면 뽑혀 놓고 조용히 사라졌다)
  if (t.who && t.who.k === 'known' && !P.bonds.some(b => b.alive && !b.captive && (!LIFE.V3 || LIFE.V3.canCast(P, b)) && (t.who.rel ? b.rels.includes(t.who.rel) && tradeTie(t, b) : b.role === t.who.r))) return false;
  const n = t.need || {};
  if (n.age && (P.age < n.age[0] || P.age > n.age[1])) return false;
  if ((n.ph || n.war || n.wst || n.yr || n.region || n.pm != null || n.pmMax != null || n.seat) && !(LIFE.EVX && LIFE.EVX.tplOk(P, t))) return false; // ver 2 조건: 전쟁과의 단계·지방·풍모·자리(v2/engine/evtax.js)
  // 늘그막의 대가에게 젊은 날의 일은 오지 않는다(2026-12-09 143세 생 QA: 백 살 넘어 노름빚·표물 되찾기·도장 깨기·첫 비무). 일흔부터 놀이·연애·표행·관문, 여든다섯부터 바깥 의뢰·협행·무대·가면까지
  if (!(n.age && n.age[1] >= 70) && ((P.age >= 70 && ELDER_NO70.has(t.src)) || (P.age >= 85 && ELDER_NO85.has(t.src)))) return false;
  if (n.realm && (P.realm < n.realm[0] || P.realm > n.realm[1])) return false;
  if (n.fame != null && stageOf(P.fame) < n.fame) return false;
  if (n.infamy != null && stageOf(P.infamy) < n.infamy) return false;
  if (n.career && (Array.isArray(n.career) ? !n.career.includes(P.career) : P.career !== n.career)) return false;
  if (t.src === '약탈' && !(P.member && facDef(P.member.fid).lad === 'bandit')) return false;
  if (t.src === '세력' && !P.force) return false;
  if (n.tag && !(P.origin.tag || []).some(x => (Array.isArray(n.tag) ? n.tag : [n.tag]).includes(x))) return false;
  if (n.align != null && (n.align > 0 ? P.align < n.align : P.align > n.align)) return false;
  if (n.rel && !P.bonds.some(b => b.alive && b.rels.includes(n.rel))) return false;
  if (n.tierUp && !P.flags.tierUp) return false;
  if (n.rung != null && (P.rung || 0) < n.rung) return false;
  if (n.range != null && rangeLevel(P) < n.range) return false;
  if (n.rankMin != null && (!P.member || P.member.rank < n.rankMin)) return false;
  if (n.bigWin && !P.flags.bigWin) return false;
  if (n.member && !P.member) return false;
  if (n.fid && !(P.member && [].concat(n.fid).includes(P.member.fid))) return false;
  if (n.nofid && P.member && [].concat(n.nofid).includes(P.member.fid)) return false;
  if (n.fcat && !(P.member && [].concat(n.fcat).includes(facDef(P.member.fid).cat))) return false;
  if (n.lad && ladOf(P) !== n.lad) return false;
  if (n.nomember && P.member) return false;
  if (n.side && !n.side.includes(sideOf(P)) && !(n.side.includes('새외') && G.V2 && G.V2.mySide && G.V2.mySide(P) === '새외')) return false;
  if (n.heir && !(LIFE.T && LIFE.T.isHeir(P))) return false;
  if (n.force && !P.force) return false;
  if (n.noarts && P.arts.length) return false;
  // 산문 안에 사는 제자에게 바깥 생업의 일은 오지 않는다. 열아홉까지(산문을 못 나서는 동안)는 저잣거리·객잔 같은 바깥 자리의 일도 오지 않는다(2026-12-02)
  if (orgBound(P) && t.src === '생업') return false;
  // 묶인 몸에게 먼 길을 떠나는 선택지가 든 사건(편지를 들고 천 리를 간다 등)은 오지 않는다(O2)
  if (orgBound(P) && t.ch && t.ch.some(c => (c.ok || []).includes('move'))) return false;
  if (boundWhy(P) && !(n.member || n.fid || n.lad || n.fcat) && (OUT_SRC.has(t.src) || OUT_AT.test(t.at || ''))) return false;
  // 산문에 사는 아이에게 집·고향에서 벌어지는 일(부모가 일 나간 사이 동생, 어머니의 병, 아버지가 깎아 준 칼)은 오지 않는다. 집안 소식은 편지와 명절 귀성으로 온다(2026-12-03 QA)
  if (settledIn(P) && !(n.member || n.fid || n.lad || n.fcat) && (HOME_AT.has(t.at) || HOME_TPL.has(t.id))) return false;
  if (!t.who && /동생/.test(t.s || '') && !familyOf(P).some(x => x.alive && x.rels.includes('형제자매') && (x.age || 0) < P.age)) return false; /* 막내에게 동생 돌보는 일은 없다 */
  // 중상 이상이면 스스로 나서는 일(의뢰·협행·유람·비무 무대)은 오지 않는다. 습격·보복·후속은 처지와 상관없이 온다(2026-12-02 QA: 위중한 몸으로 두 해 동안 구출·호위를 네 번 맡아 상처가 네 번 덧났다)
  // 산문에 사는 아이에게 동네 아이들과 노는 일(헤엄 내기·참외 서리·골목 싸움)은 오지 않는다(2026-12-03 QA: 모산파 입문제자가 이듬해 동네 아이들과 헤엄 내기를 했다)
  if (settledIn(P) && P.age < 15 && (t.src === '놀이' || /^lf_child_fall$|^lf_first_fight$/.test(t.id)) && !(n.member || n.fid || n.lad || n.fcat)) return false;
  if (P.age < 15 && CLAN_KID_SKIP.has(t.id) && clanHome(P)) return false;
  if (((P.hurt || 0) >= 2 || (LIFE.LOVE && LIFE.LOVE.heavy(P))) && HURT_SKIP.has(t.src)) return false;
  if (t.id === 'lk_f_suitors' && LIFE.LOVE && LIFE.LOVE.high(P)) return false; // 명문 직계·이름 높은 몸에게 동네 중매 할미가 비단 가게 맏아들을 들고 오지 않는다(2026-12-09) // 배가 부른 몸도 스스로 나서는 바깥일은 오지 않는다(2026-12-09)
  // 산문·세가에 매인 제자의 '사문의 일' 칸에 바깥 사람의 청부(표행 호위·현상금 사냥·청부 살인)가 오지 않는다. 사문이 내보내는 일은 사문 사건 쪽이 맡는다(2026-12-08 영역 점검)
  if (orgBound(P) && /^rq_(escort|bounty|hit)$/.test(t.id) && ['sect', 'clan'].includes((facDef(P.member.fid) || {}).lad)) return false;
  // 사문이 정해 세우는 대련·비무는 다친 제자를 내보내지 않는다. 마교의 힘겨루기와 괴롭힘은 처지를 가리지 않는다(2026-12-03 사용자 지적)
  if ((P.hurt || 0) >= 1 && SECT_SPAR.has(t.id)) return false;
  if (!fitsStanding(P, t)) return false;
  const used = P.used[t.id] || 0;
  // 새 장면 형식(engine/act.js)으로 옮긴 사건은 제 횟수·간격만 따른다. 같은 제목 5년·한 생 두 번 제한은 받지 않는다(지난번을 기억하고 다르게 뜨므로)
  const actD = G.ACTS && G.ACTS[t.id];
  if (actD) return (actD.max == null || used < actD.max) && !(P.usedYear[t.id] && P.year - P.usedYear[t.id] < (actD.gap || 2));
  if (t.max != null && used >= t.max) return false;
  if (n.max != null && used >= n.max) return false;
  if (P.usedYear[t.id] && P.year - P.usedYear[t.id] < GRADE_GAP[gradeOf(t)]) return false;
  if (t.src === '세력' && P.usedYear[t.id] && P.year - P.usedYear[t.id] < 15) return false; // 세력의 일(입문 줄·빈 장원·고아·흉년·지현·이웃 영역)은 열다섯 해 안에 같은 틀을 다시 꺼내지 않는다(2026-12-09 143세 생: 서너 해 만에 같은 글로 되풀이)
  if (t.n && P.titleY && P.titleY[t.n] != null && P.year - P.titleY[t.n] < 5 && !['후속', '세계', '큰'].includes(t.src)) return false;
  // 한 생에 같은 제목은 두 번까지, 어린 날의 놀이는 한 번만(2026-12-02: 버려진 강아지를 세 번 본 생이 있었다)
  if (t.n && P.titleN && !['후속', '세계', '큰'].includes(t.src) && (P.titleN[t.n] || 0) >= (t.src === '놀이' ? 1 : 2)) return false;
  // 다시 나오려면 아직 안 쓴 글(변형)이 있어야 한다. 같은 글을 두 번 읽히지 않는다(v3 감사 2026-12-15: 「영약의 차례」가 한 생에 같은 글로 세 번)
  if (used >= 1 && !['후속', '세계', '큰'].includes(t.src)) { const vu = (P.flags.varUsed || {})[t.id] || []; if (!(t.variants && t.variants.length > vu.length)) return false; }
  return true;
}
// 22단계(docs/p22-events.md 1장): 사건 문장이 전제하는 처지와 지금 처지가 어긋나면 뽑지 않는다.
//  잔일(심부름·품삯·호원 구함): 세력을 이끄는 사람, 열다섯 넘은 절정 이상에게는 오지 않는다
//  말단 제자의 일(사부의 심부름·사형과의 대련): 수장이나 사문의 윗자리(rank 3 이상)에게는 오지 않는다
//  남이 나를 데려가려는 말(객경으로 모시겠다·말단부터): 수장에게는 오지 않는다
//  무림공적에게 정파가 손을 내미는 일(싸움이 없는 정파 사건)은 오지 않는다
const FIT_LOW = /심부름|품삯|호원 무사를 구|일손이 모자|품을 판|일거리 방|현상금이 붙|현상수배/, FIT_PUPIL = /사부가|사부 앞|사부는|사형|사저|사매|내문에 오를/, FIT_TAKEN = /객경으로 모시|문하에 들라|말단부터|영입하려/;
function fitTags(t) {
  if (t._fit) return t._fit;
  const s = t.s || '', who = (t.who && t.who.r) || '';
  if (!LIFE.RE_JUNG) LIFE.RE_JUNG = new RegExp(['무림맹', '정파', ...G.FACTIONS.filter(f => f.t === '정').map(f => f.n)].map(x => x.replace(/[^가-힣\w ]/g, '')).filter(Boolean).join('|'));
  return (t._fit = { low: FIT_LOW.test(s), pupil: !!(t.need && (t.need.member || t.need.fid)) && FIT_PUPIL.test(s), taken: FIT_TAKEN.test(s), jung: LIFE.RE_JUNG.test(s + ' ' + who + ' ' + t.n) && !(t.ch || []).some(c => c.c === '싸움') });
}
// 처지 등급(2026-12-02). 사건은 액수만 키우는 것이 아니라 판 자체가 달라야 한다: 동네 부잣집 담 → 전장 금고 → 세가 비고 → 황궁 내탕고.
//  cap: 손이 닿는 판(경지). 범인·삼류 0, 이류 1, 일류 2, 절정 3, 초절정 이상 4
//  stake: 걸린 것의 크기(경지·재산·이름·자리 가운데 가장 큰 것). 이것이 2 이상이면 푼돈·동네 일은 오지 않는다
function standing(P) {
  const cap = P.realm <= 1 ? 0 : Math.min(4, P.realm - 1);
  const w = P.wealth < 300 ? 0 : P.wealth < 3000 ? 1 : P.wealth < 30000 ? 2 : P.wealth < 300000 ? 3 : 4;
  const fm = Math.min(4, Math.max(0, Math.max(stageOf(P.fame), stageOf(P.infamy)) - 1));
  const pos = isHead(P) ? 3 : P.member && (P.member.rank || 0) >= 3 ? 2 : 0;
  return { cap, stake: Math.max(cap, w, fm, pos) };
}
LIFE.standing = standing;
// 이야기의 규모(2026-12-02, docs/사용자-요구-점검표.md H3): 마을 0(집 여러 채) · 고을 1(장터가 서는 생활권) · 도시 2 · 지역 3(성省, 문파·세가의 판) · 천하 4
// 내 무대는 처지 등급과 소속의 격으로 정한다. 명문 문파·세가의 제자는 지역의 판에 선 사람이다(동네 무관을 깨고 고을 대회에 나가면 사문의 얼굴이 깎인다)
const SCALE_N = ['마을', '고을', '도시', '지역', '천하'];
function heroScale(P) {
  if (P.age < 12) return 0;
  let sc = Math.max(1, standing(P).stake); if (P.age < 16) sc = Math.min(sc, 2);
  const m = P.member, f = m && facDef(m.fid);
  if (f && !['객경', '고용'].includes(m.kind) && ['sect', 'clan', 'demon', 'league'].includes(f.lad)) sc = Math.max(sc, (f.prestige || 1) >= 2 ? 3 : 2);
  if (isHead(P)) sc = Math.max(sc, 3);
  return Math.min(4, sc);
}
LIFE.heroScale = heroScale; LIFE.SCALE_N = SCALE_N;
const AT_SCALE = { 마을: 0, 들판: 0, 골목: 0, '강가 마을': 0, 고향: 0, 서당: 0, 논밭: 0, 우물가: 0, 장터: 1, 저잣거리: 1, 주막: 1, 객잔: 1, 무관: 1, 관아: 1, '관아 앞': 1, 나루: 1, 찻집: 1, 성: 2, 도성: 2, 도시: 2, 성도: 2, 전장: 2, 표국: 2, 기루: 2, 흑점: 2 };
function tplScale(t) {
  if (t._sc !== undefined) return t._sc;
  let v = AT_SCALE[t.at]; if (v == null) v = null;
  const x = (t.s || '') + ' ' + t.n;
  if (/골목대장|동네 아이|이웃집|마을 사람|마을 이장|동네 왈패|이웃 마을|두 마을|옆 마을/.test(x)) v = 0;
  else if (v == null && /고을|장날|저잣거리/.test(x)) v = 1;
  return (t._sc = v);
}
const FIT_PETTY = /품삯|쌀 한 섬|전당포|겨울옷|끼니|푼돈|골목대장|소매치기|장터 지갑|보호비|상납|밀린 품|동전|엽전/;
function tplMoney(t) { if (t._money != null) return t._money; let mx = 0; const x = (t.s || '') + ' ' + JSON.stringify(t.ch || []); for (const m of x.matchAll(/(\d+)\s*냥/g)) mx = Math.max(mx, +m[1]); for (const m of x.matchAll(/wealth[+-](\d+)/g)) mx = Math.max(mx, +m[1]); return (t._money = mx); }
function fitsStanding(P, t) {
  if (t.src === '세력') return true; /* 내 세력의 일은 세력의 크기(단계 조건)로 거른다. 마을 보호세 같은 작은 일도 작은 세력에는 온다(2026-12-03 사용자 지적) */
  const f = fitTags(t), head = isHead(P);
  if (!LOW_OK_SRC.has(t.src)) {
    const sd = standing(P), nd = t.need || {}, sc = tplScale(t);
    if (sc != null && !(nd.member || nd.fid || nd.lad || nd.fcat) && sc < heroScale(P) - 1) return false;
    if (sd.stake >= 2 && FIT_PETTY.test((t.s || '') + t.n)) return false;
    const mx = tplMoney(t);
    if (mx && P.wealth >= 1000 && mx * 30 < P.wealth) return false;
  }
  if (f.low && (head || (P.realm >= 4 && P.age >= 15))) return false;
  if (f.pupil && (head || (P.member && P.member.rank >= 3))) return false;
  // 품을 받고 일하는 사람(고용)·손님으로 모신 객경에게 사부·사형·내문 자리를 두고 벌어지는 말단 제자의 일은 오지 않는다(T7, 2026-12-08: 표국 연합에 고용된 표사가 「내문에 오를 자리」를 두고 사형과 대련했다)
  if (f.pupil && P.member && ['객경', '고용'].includes(P.member.kind)) return false;
  if (f.taken && head) return false;
  if (f.jung && P.flags.gongjeok) return false;
  // 24단계: 초절정 이상에게 품삯 받는 의뢰·표행·낭인 일·약탈은 오지 않는다. 상대가 세 경지 넘게 아래인 일도(식구·벗·제자 등은 뺀다)
  if (P.realm >= 5 && (LOW_SRC.has(t.src) || t.src === '의뢰' || t.src === '의뢰반전')) return false;
  if (P.realm >= 5 && t.who && !LOW_OK_SRC.has(t.src)) { const b = roleBand(t.who.r); if (b && b[1] <= P.realm - 3) return false; }
  return true;
}
LIFE.fitsStanding = fitsStanding;
// 사건 등급(9-19): 다시 나오기까지의 간격(년)과 가중치
const GRADE_GAP = { 일상: 3, 흔함: 5, 드묾: 10, 희귀: 30, 전설: 999 };
const GRADE_W = { 일상: 1, 흔함: 1, 드묾: 0.6, 희귀: 0.35, 전설: 0.15 };
const TPL_GRADE = {
  st_betrayal: '드묾', st_revenge: '드묾', st_pursuit: '드묾', st_deviation: '드묾', fr_oath: '드묾', ms_jealous: '드묾', st_challenger: '드묾',
  hd_exposed: '드묾', w_demon_chase: '드묾', w_league: '드묾', bg_annihilate: '드묾', bg_bloodfeast: '드묾', qy_misread: '드묾', qy_hermit: '드묾',
  lf_village_master: '드묾', bg_manual: '희귀', bg_weapon: '희귀', qy_cliff: '희귀', qy_cave_art: '희귀', qy_beast_core: '희귀', qy_spring: '희귀', qy_herb: '희귀', qy_dying_master: '희귀',
  bg_tomb: '전설',
};
function gradeOf(t) { return t.grade || TPL_GRADE[t.id] || (t.src === '놀이' ? '일상' : '흔함'); }
LIFE.gradeOf = gradeOf;
const LOW_OK_SRC = new Set(['가족', '가족2', '벗', '연애', '스승', '제자', '나이', '생애', '특성', '요양', '세계', '큰', '기연', '후속']);
// 초절정 이상에게 표물 호위·남의 심부름은 격이 맞지 않는다
const LOW_SRC = new Set(['표행', '의뢰', '낭인', '약탈']);
const SECT_SPAR = new Set(['s_sparring_brother', 'j4_sect_disciple_duel', 'p12_junior_test', 'sb_inner_bout']);
const HURT_SKIP = new Set(['무대', '표행', '낭인', '의뢰', '의뢰반전', '유람', '협행', '가면', '관문', '강호']);
const HOME_AT = new Set(['집', '사당', '고향', '서당', '집 앞', '부엌', '안방', '마당']);
const HOME_TPL = new Set(['k_herb', 'cl_monk_woodcut', 'k_melon', 'k_kite']);
const OUT_SRC = new Set(['무대', '표행', '낭인', '의뢰반전', '유람', '강호', '협행', '관부', '가면', '빚', '관문', '옥중']);
const OUT_AT = /^(객잔|주루|저잣거리|찻집|장터|골목|관아|관아 앞|도박장|기루|가게|약방|대장간|나루|관도|거리|성|도성|성도|도시|표국|전장|헌책방|흑점|주막|강가 마을|마을|역병 마을|무관|서원)$/;
// 문파·세가 안에서 자라는 아이(열다섯 아래)에게 바깥 동네 아이의 사건은 오지 않는다. 담 너머로 엿볼 무관도, 입문 시험도 필요 없다(2026-12-02)
const OUTSIDE_KID = /무관 엿보기|서당 담 너머|장날 심부름|거지 노인의 떡|산문의 제자 시험|거지 아이 동무|소매치기|골목대장|담 너머 연무장|표국 구경|장터의 무인/;
const TONE_KEYS = ['처절', '아름', '잔혹', '통쾌'], TONE_W = { 처절: 1, 아름: 1.8, 잔혹: 2.2, 통쾌: 1.5 };
function tplWeight(P, t) {
  let w = t.w || 10;
  if (t.need && t.need.mon) w *= 12 / monLen(t.need.mon); // 철에만 뜨는 일은 그 철에 몰아서 뜨게 해 한 해 빈도를 맞춘다
  const tg = t.tag || [];
  if ((P.origin.tag || []).some(x => tg.includes(x) || (t.need && t.need.tag && [].concat(t.need.tag).includes(x)))) w *= 2;
  for (const ev of fxAll(P, 'event')) if ([].concat(ev).some(x => t.n.includes(x) || (EVENT_RE[x] && EVENT_RE[x].test(t.n + ' ' + (t.s || ''))))) w *= 3;
  if (t.src === '상태') w *= Math.pow(1.25, Math.max(stageOf(P.fame), stageOf(P.infamy)));
  // 산문 안에 사는 제자: 사문 안의 일이 잦고, 바깥 자리의 일은 드물다
  if (orgBound(P)) { const nd = t.need || {}; if (nd.fid || nd.lad || nd.fcat) w *= 4; else if (nd.member) w *= 3; else if (OUT_AT.test(t.at || '')) w *= 0.3; }
  if (P.realm < 2 && t.who && /두목|채주|이름난 고수|우두머리|마두/.test(t.who.r)) w *= 0.35;
  // 경지에 맞는 사건(9-21): 상대 역할의 경지 폭보다 한참 위면 거의 안 나오고, 한참 아래면 줄어든다
  const band = t.who && roleBand(t.who.r);
  if (band && /싸움/.test(JSON.stringify(t.ch || ''))) { if (P.realm > band[1] + 1) w *= 0.08; else if (P.realm > band[1]) w *= 0.4; else if (P.realm < band[0] - 1) w *= 0.3; }
  // 싸움이 아니어도 상대가 두 경지 넘게 아래인 잔일(심부름·호위·의뢰)은 고수에게 잘 오지 않는다. 아이·제자를 들이는 일과 집안일은 뺀다
  else if (band && P.realm >= band[1] + 2 && !(t.who.d && t.who.d[0] <= -9) && !LOW_OK_SRC.has(t.src)) w *= 0.2;
  if (P.realm >= 5 && LOW_SRC.has(t.src)) w *= 0.15;
  w *= GRADE_W[gradeOf(t)];
  // 2026-12-09 선택지 점검 6: 이 생에 이미 겪은 일은 겪은 만큼 덜 뜬다(같은 제목의 갈래 대본도 한 일로 센다). 처음 겪는 일이 먼저 온다
  { const seenN = Math.max(P.used[t.id] || 0, (P.titleN || {})[t.n] || 0); if (seenN) w *= 1 / (1 + 0.7 * seenN); }
  // 2026-12-09 QA: 사연이 있는 일(납치된 처녀·사고 친 자식처럼 같은 줄거리)은 열두 해 안에 또 오지 않게 한다. 일상은 그대로
  { const ly = (P.titleY || {})[t.n]; if (ly != null && gradeOf(t) !== '일상' && P.year - ly < 12) w = 0; } // v3 설계 2장「본 사건은 빼고」: 가중치를 낮추지 않고 후보에서 뺀다(전에는 0.15배라 다시 나왔다)
  // 쇠퇴기에는 기연·영물·영약·이름난 고수가 드물고 전성기에는 잦다(기준은 그대로, 만날 기회가 준다)
  if (t._rare == null) t._rare = t.src === '기연' || /pill:|영약|영초|내단/.test(JSON.stringify(t.ch || '')) || !!(t.who && /영물|은거|이름난 고수|숨은 고수|기인|노승|도사|절대고수/.test(t.who.r || ''));
  if (t._rare) w *= vigorOf(P);
  // 이야기의 결(T61, data/tonebook.js): 한 생애에 처절·아름·잔혹·통쾌가 고루 오게 한다. 이 생애에 덜 겪은 결을 더 자주 뽑고, 많이 겪은 결은 줄인다.
  //  잔혹·아름·통쾌는 사건 수가 처절보다 훨씬 적어(2,612개 가운데 40·80·25 남짓) 바탕 가중치를 더 준다. 일상은 그대로
  if (t.tone && TONE_W[t.tone]) { const tn = P.toneN || {}, avg = TONE_KEYS.reduce((a, k) => a + (tn[k] || 0), 0) / TONE_KEYS.length; w *= TONE_W[t.tone] * Math.min(2.5, Math.max(0.5, (avg + 1) / ((tn[t.tone] || 0) + 1))); }
  if (P.era) { const key = t.n + ' ' + ((t.who && t.who.r) || ''); if (RE_BANDIT.test(key)) w *= 1 + 1.5 * P.era.dz.bandit; if (RE_DEMON.test(key)) w *= 1 + 1.5 * P.era.dz.demon; }
  const p = G.PLACES2[P.place];
  // 집안일·서당·무관 사건(data/homebook.js)은 사는 고을 어디서나 일어난다. 성 안에 사는 농가 아이도 들판에 나간다
  if (p && t.at && !t.homeLife) { const nat = (G.SEATS[p.t] || []).concat(LIFE.BIG.has(P.place) ? G.SEATS.대도시 : []); if (nat.includes(t.at)) w *= 1.5; else if (!G.SEATS.어디서나.includes(t.at)) w *= t.src === '기연' && P.age < 15 ? 0 : 0.3; } // 기연은 그 자리에 가야 만난다. 멀리 다니지 않는 아이에게 사는 고을에 없는 깊은 계곡·절벽의 기연은 오지 않는다(v3 설계 1장: 관 출신 여섯 살이 북경에서 천년 거북)
  if (LIFE.EVX) w *= LIFE.EVX.tplW(P, t); // ver 2 사건 체계: 연관이 짙은 사건이 먼저, 누구에게나 오는 일은 덜, 큰 사건 언저리엔 전란의 일이 더(v2/engine/evtax.js)
  return w;
}
// 드묾 이상은 뽑혀도 한 번 더 굴려 통과해야 일어난다(9-19)
const GRADE_PASS = { 일상: 1, 흔함: 1, 드묾: 0.4, 희귀: 0.35, 전설: 0.25 };
/* 설계 7.3 「과거 관계를 지어냄」: 옛 정인·옛 동문·손주를 새로 만들어 내던 사건은 실제로 그런 사람이 있을 때만, 그 사람으로 연다.
   rels: 이 관계 가운데 하나인 산 사람을 배역으로 쓴다 · old: 안 지 이만큼은 지난 사이 · has: 이 관계의 사람이 있어야만 열린다(배역은 그대로) · dies: 부고라 그 사람은 이 일로 세상을 떠난 것으로 적는다 */
const PAST_TIE = {
  ag_obituary: { rels: ['옛 동문', '사형', '사제', '사저', '사매', '동문', '의형제'], old: 25, dies: true },
  cl_old_love_news: { rels: ['헤어진 사람', '옛 배우자', '옛 정인'], old: 20 },
  ag_ev_grand: { has: '손주' },
};
const pastFit = (P, t, n) => { const d = PAST_TIE[t.id]; return n.alive && !n.captive && (n.rels || []).some(r => d.rels.includes(r)) && !(n.rels || []).includes('배우자') && (P.year - (n.since == null ? P.year : n.since)) >= (d.old || 0); };
function pastTieOk(P, t) { const d = PAST_TIE[t.id]; if (!d) return true;
  if (d.has) return (P.bonds || []).some(b => b.alive && (b.rels || []).includes(d.has));
  return (P.bonds || []).some(n => pastFit(P, t, n) && (!LIFE.V3 || LIFE.V3.canCast(P, n, { speak: false }))); }
function pickTpl(P, src) { let l = LIFE.TPL.filter(t => t.src === src && tplOk(P, t)); if (!l.length) return null;
  // 설계 7.2: 어린 날에는 그 출신만의 주머니가 먼저다. 공용 사건(열병·나무칼·이야기꾼…)은 출신 사건이 하나도 맞지 않는 해에만 꺼낸다
  if (src === '놀이' && P.age < 15) { const own = l.filter(t => t.need && t.need.start); if (own.length) l = own; } const t = wpick(P, l, t => tplWeight(P, t)); if (!t) return null; return t.need && (t.need.tierUp || t.need.bigWin) || P.R() < GRADE_PASS[gradeOf(t)] ? t : null; }

const PAIRS = { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 을: '을를', 를: '을를', 과: '과와', 와: '과와' };
// 정보줄: 정보 단체·개방에 몸담았거나, 소식을 물어다 주는 사람(정보꾼·거지 동무·기녀·점소이 벗)이 있거나, 수하가 다섯 넘으면
function hasInfo(P) {
  const m = P.member && facDef(P.member.fid);
  if (m && (m.lad === 'info' || /개방|하오문|정보/.test(m.n))) return true;
  if (myMen(P) >= 5) return true;
  return (P.bonds || []).some(b => b.alive && !b.captive && (b.rels || []).some(r => ['벗', '수하', '은혜 입은 이', '의형제'].includes(r)) && /정보|거지|개방|기녀|점소이|하오문|소식/.test(b.role || ''));
}
// 같은 장면도 보는 사람에 따라 다르게 보인다(2026-12-02): {?조건:보이는 글} 또는 {?조건:보이는 글|못 보면 이 글}
// 조건은 cond 문법(eye>=70, st:지략>=60, realm>=3, trait:의심 많음, info, !info …)
// 2026-12-15: 조건 안의 콜론(st:정교>=55)과 보이는 글 안의 {who}가 겹치면 정규식이 맞지 않아 「{?st:…}」가 그대로 화면에 나왔다.
// 중괄호 짝을 세어 블록을 찾고, 조건은 「갈래:값 비교수」 꼴이면 그 끝까지, 아니면 첫 콜론까지로 읽는다. 보이는 글 안의 블록도 다시 푼다
function reveal(P, s, npc) {
  if (!s || String(s).indexOf('{?') < 0) return s;
  s = String(s); let out = '', i = 0;
  while (i < s.length) {
    const st = s.indexOf('{?', i); if (st < 0) { out += s.slice(i); break; }
    out += s.slice(i, st); let d = 0, j = st;
    for (; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}' && --d === 0) break; }
    if (j >= s.length) { out += s.slice(st); break; }
    const body = s.slice(st + 2, j), m = body.match(/^([!\w가-힣]+:[^:{}|]*?(?:>=|<=|>|<|=)\s*-?\d+)\s*:/), ci = m ? m[0].length - 1 : body.indexOf(':');
    if (ci < 0) { out += s.slice(st, j + 1); i = j + 1; continue; }
    const c = body.slice(0, ci).trim(), rest = body.slice(ci + 1); let k = 0, dd = 0;
    for (; k < rest.length; k++) { if (rest[k] === '{') dd++; else if (rest[k] === '}') dd--; else if (rest[k] === '|' && dd === 0) break; }
    const a = rest.slice(0, k), b = k < rest.length ? rest.slice(k + 1) : '';
    out += reveal(P, cond(P, c, npc) ? a : b, npc); i = j + 1;
  }
  return out;
}
LIFE.reveal = reveal;
// 장면은 사실 여러 개로 이뤄진다(2026-12-02). 보는 사람마다 보이는 사실이 다르고, 같은 사실도 보는 깊이가 다르다.
//  facts: [ '누구나 보는 사실',
//           { lv: [범인, 짐작, 눈치, 확신], by: '학식' },   // 읽는 힘(by 갈래 바탕값·눈치 + 경지) 단계에 맞는 한 줄. 그 단계 글이 없으면 아래 단계로
//           { k: 'realm>=4', t: '숨긴 고수의 기척', open: 'hidden' },  // 열쇠(cond 문법)가 맞는 사람에게만
//           { k: '!eye>=60', t: '속는 사람에게만 보이는 겉모습' } ]
//  open: 그 사실을 본 사람에게 열리는 선택지 꼬리표. 선택지 need에 'seen:꼬리표'
const LVN = v => v >= 95 ? 3 : v >= 70 ? 2 : v >= 50 ? 1 : 0;
// 아이·우둔한 사람은 어른의 속사정까지 꿰뚫어 보지 못한다(2026-12-03): 열 살 아래와 경계선 지능·천치는 짐작까지, 열네 살 아래는 눈치까지
function factCap(P) { if (P.age < 10 || (P.traits || []).some(t => /^(경계선 지능|천치|멍청함|노망기)$/.test(t.n))) return 1; return P.age < 14 ? 2 : 3; }
function scene(P, facts, npc) {
  const seen = P._seen = new Set(), out = [];
  for (const f of facts || []) {
    if (typeof f === 'string') { out.push(f); continue; }
    if (f.k && !cond(P, f.k, npc)) continue;
    let t = f.t;
    if (f.lv) { let lv = LIFE.V ? LVN(LIFE.V.insight(P, f.by || null)) : 0; lv = Math.min(lv, factCap(P)); const raw = lv; if(!f.witnessed&&!P.knownFacts?.[f.open])lv=Math.min(lv,2); const could3 = lv >= 3 && !!f.lv[3]; if (could3 && P.R() >= 0.35) lv = 2; /* 확신 단계(속사정·정답)는 눈이 밝아도 늘 보이지 않는다. 대개는 눈치 단계에서 멈추고 나머지는 대사와 고르기로 알게 한다(2026-12-09 143세 생: 현경이 되자 장면마다 끝에 「셋째 잔을 먼저 채워 주면 안다」「서신을 둔 사람은 따로 있다」가 답처럼 붙었다) */ const S3 = LIFE._f3 = LIFE._f3 || { n: 0, top: 0 }; if (could3) { S3.n++; if (lv >= 3) S3.top++; } t = null; for (let k = lv; k >= 0; k--) if (f.lv[k]) { t = f.lv[k]; { let j = k; while (j > 1 && f.lv[j - 1] && /^그(?:[ 의는가이를도]|것|게|건|놈|때)/.test(f.lv[j])) j--; if (j < k) t = f.lv.slice(j, k + 1).filter(Boolean).join(" "); } /* 깊은 단계 글이 「그 ~」로 앞 단계를 받으면 앞 단계부터 이어 보인다(2026-12-13: 103줄이 가리킬 말 없이 떴다) */ if (f.open && (k >= (f.at || 1) || (k >= 2 && raw >= (f.at || 1)))) seen.add(f.open); break; } } /* 확신 글은 가려도(숨은 동기를 단정하지 않는다) 눈이 그만큼 밝으면 그 단서로 해 볼 선택지는 열린다. 2026-12-13: 확신 단계 가림 뒤로 셋째 단계에 걸린 선택지 120개가 한 번도 열리지 않았다 */
    else if (f.open) seen.add(f.open);
    if (t) out.push(t);
  }
  return out.join(' ');
}
LIFE.scene = scene;
let fillP = null; // 지금 사건을 겪는 사람(내 세력·옛 사문 이름을 채울 때)
const slotName = (P, k) => k === 'room' ? (P && P.member ? '처소' : P && (P.flags.roam || P.place !== P.home) ? '객방' : '방') /* 내가 묵는 곳: 사문 사람은 처소, 떠도는 사람은 객방, 집에 사는 사람은 방(v3-left: 객잔에 안 묵는데 객방) */ : k === 'force' ? (P && P.force ? P.force.name : '내 무리') : ((P && P.flags.expelled && facDef(P.flags.expelled)) || (P && P.flags.apostate && facDef(P.flags.apostate.fid)) || { n: '옛 사문' }).n;
// 줄거리: 대사·대사 앞 말머리를 빼고 서술만 세 문장(140자)까지
function gistOf(s) {
  const xs = String(s || '').replace(/<[^>]+>/g, '').split(/(?<=[.!?…])\s+/).map(x => x.trim()).filter(Boolean), out = [];
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i];
    if (/["“”「」']/.test(x)) continue;
    if (/(말했다|불렀다|물었다|외쳤다|속삭였다|중얼거렸다|소리쳤다|대답했다|일렀다)\.$/.test(x) && xs[i + 1] && /^["“]/.test(xs[i + 1])) continue;
    if ((out.join(' ') + ' ' + x).length > 140 && out.length) break;
    out.push(x); if (out.length >= 3) break;
  }
  return out.join(' ');
}
// 여자 주인공을 부르는 말(2026-12-20 출신별 정독: 「영감, 칼은 내려놓을 때가 됐소」 「할아버지, 빨리요」 「아저씨는 왜…」가 여자에게).
// 따옴표 안에서 부르는 자리(뒤에 쉼표·느낌표·물음표·「는/도」)만 바꾼다. 남을 가리키는 말(「저 영감이」)은 건드리지 않는다
const FEM_VOC = [[/영감(?=[,!?…]|님|은 |도 |이 왜)/g, '할멈'], [/할아버지(?=[,!?…]|는 왜|도 참)/g, '할머니'], [/아저씨(?=[,!?…]|는 왜|도 참)/g, '아주머니'], [/형님(?=[,!?…])/g, '누님']];
function femVoc(s) { return s.replace(/(["“])([^"”]*)(["”])/g, (m, a, x, z) => a + FEM_VOC.reduce((y, [re, to]) => y.replace(re, to), x) + z); }
function fill(s, who, at) { s = String(s); if (fillP && fillP.sex === 'f') s = femVoc(s); s = s.replace(/\{age\}\s?살/g, fillP?.age ? ageWord(fillP.age) : '몇 살').replace(/\{age\}/g, fillP?.age ? nativeN(fillP.age) : '몇'); /* 숫자 금지: 「10살이에요」가 아니라 「열 살이에요」 */ if (who) { const ww = String(who).split(' '); s = s.replace(/((?:[가-힣]+ ){1,3})\{who\}/g, (m0, pre) => { const pw = pre.trim().split(' '); for (let k = Math.min(pw.length, ww.length - 1); k >= 1; k--) for (let j = 0; j + k < ww.length; j++) if (pw.slice(-k).join(' ') === ww.slice(j, j + k).join(' ')) return pw.slice(0, -k).concat('').join(' ') + '{who}'; return m0; }); } /* 처음 만나는 사람은 '이름표 이름'으로 찍힌다. 글이 '이웃 마을 {who}'이고 이름표가 '이웃 마을 노인'이면 앞의 겹친 낱말을 덜어 '이웃 마을 이웃 마을 노인'이 되지 않게 한다 */ s = s.replace(/\{(force|sect|room)\}(?:(이|가|은|는|을|를|과|와)(?![가-힣]))?/g, (_, k, p) => { const n = slotName(fillP, k); return p ? J(n, PAIRS[p]) : n; }).replace(/\{([^{}|]+(?:\|[^{}|]+)+)\}/g, (_, x) => { const l = x.split('|'); return l[Math.floor((LIFE._fillR || Math.random)() * l.length)]; }); return s.replace(/\{who\}(?:였|이었)다/g, () => { const w = String(who), c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c <= 11171 && c % 28 ? '이었다' : '였다'); }) /* '호연담이었였다' 겹침 막음(2026-12-04 QA) */.replace(/\{who\}다(?![가-힣])/g, () => J(who, '이다')).replace(/\{who\}(이|가|은|는|을|를|과|와)(?![가-힣])/g, (_, p) => J(who, PAIRS[p])).replace(/\{who\}/g, who).replace(/\{at\}의(?![가-힣])/g, () => String(at).replace(/의 (?=[^의]*$)/, ' ') + '의') /* 「호북 무창의 도박장의 혈랑회」처럼 의가 겹치지 않게 앞의 의를 뺀다(2026-12-15 정독) */.replace(/\{at\}(을|를|이|가|은|는|과|와)(?![가-힣])/g, (_, p) => J(at, PAIRS[p])).replace(/\{at\}(으로|로)(?![가-힣])/g, () => J(at, '으로')).replace(/\{at\}/g, at); }
// 장면(9-30): 계절·날씨·지형·시대를 한 구절 덧붙여 같은 사건도 매번 다르게 읽히게 한다
const SEASON = m => m <= 2 || m === 12 ? '겨울' : m <= 5 ? '봄' : m <= 8 ? '여름' : '가을';
const SCENE = {
  봄: ['살구꽃이 지는 무렵', '봄비가 그친 아침', '보리가 패기 시작할 때', '황사가 하늘을 덮은 날', '얼음이 풀린 개울 소리가 들리는 날', '복숭아꽃이 흐드러진 날', '아지랑이 피는 한낮'],
  여름: ['장맛비가 사흘째 내리는 날', '매미 소리가 귀를 때리는 한낮', '천둥이 먼 산을 울리는 저녁', '모기가 들끓는 밤', '물이 불어 강이 누렇게 흐를 때', '땡볕에 길바닥이 갈라진 날', '반딧불이 날리는 밤'],
  가을: ['단풍이 산허리를 물들인 날', '추수가 끝난 들판에 바람이 부는 날', '기러기가 남쪽으로 가는 저녁', '서리가 처음 내린 새벽', '보름달이 유난히 밝은 밤', '낙엽이 길을 덮은 오후', '안개가 짙은 새벽'],
  겨울: ['눈이 발목까지 쌓인 날', '삭풍이 문풍지를 울리는 밤', '강이 꽁꽁 언 아침', '세밑 장이 선 날', '함박눈이 소리 없이 내리는 밤', '처마에 고드름이 달린 날', '입김이 하얗게 서리는 새벽'],
};
const PLACE_SCENE = { 산: ['솔바람이 분다.', '산새도 울지 않는다.', '골짜기에 물소리가 울린다.'], 물: ['물비린내가 난다.', '사공들의 노랫소리가 들린다.'], 성: ['저잣거리가 시끌벅적하다.', '관아의 북소리가 들린다.', '주루마다 등불이 걸렸다.'], 진: ['장꾼들이 오간다.', '개 짖는 소리만 들린다.'], 새외: ['모래바람이 분다.', '말 울음소리가 멀리서 들린다.'] };
// 이른 봄·늦봄처럼 달이 정해진 머리말, 본문이 때를 말하면 때가 박힌 머리말은 고르지 않는다(아지랑이 피는 한낮 + 새벽 안개, 5월에 얼음 풀린 개울, 2026-12-04 플레이 QA)
// 2026-12-09 대화창이 머리말 문장을 걸러 낼 수 있게 내보낸다(한 번에 한 마디씩 보일 때 날씨 머리말이 한 번 누름을 차지했다)
LIFE.SCENE_PH = [...Object.values(SCENE).flat().map(x => x + '.'), ...Object.values(PLACE_SCENE).flat(), '전란 소식이 끊이지 않는다.', '길마다 도적 이야기뿐이다.', '마교가 움직인다는 말이 돈다.'];
// 사건의 무게(2026-12-09 사용자: 보상과 내용에 비해 너무 긴 사건이 있다). 0 = 판정도 큰 이득·손해도 없는 일, 1 = 판정이나 싸움이 있는 일, 2 = 무공·비급·영약·병기·경지·특성·큰 인연·큰 상처·죽음이 걸린 일
const STAKE_FX = /^(art:|manual:|pill:|qi\+|weapon:|realm\+|enlight|trait:|rel:(스승|정인|배우자|원수|의형제|혼약|제자|맞수)|death:|hurt:(중상|위중)|epithet|rank\+|rung\+|wealth%)/;
function stakeOf(chs) {
  const fx = c => [].concat(c.ok || [], c.bad || [], c.fum || [], c.crit || []).map(e => String(e).replace(/^chance:\d+:/, ''));
  if ((chs || []).some(c => fx(c).some(e => STAKE_FX.test(e)))) return 2;
  return (chs || []).some(c => c.c && c.c !== '없음') ? 1 : 0;
}
const SCENE_MON = { '얼음이 풀린': [2, 3], '살구꽃': [3, 4], '보리가 패기': [4, 5], '장맛비': [6, 7], '반딧불': [6, 7, 8], '서리가 처음': [9, 10], '단풍': [9, 10], '세밑': [12], '고드름': [12, 1, 2] };
const TIME_RE = /새벽|아침|한낮|낮에|오후|저녁|밤|해 질|해가 지|해가 뜨|동이 트/;
// 본문이 제 날씨·철을 이미 그리면 머리말을 붙이지 않는다(2026-12-16 QA: 「장맛비가 사흘째 내리는 날. 해가 쨍쨍한 날 개울가에…」)
const WEATHER_RE = /쨍쨍|땡볕|볕이|햇볕|햇살|비가|빗|장마|소나기|눈이|눈발|눈밭|함박눈|더위|무더|한여름|한겨울|추위|꽁꽁|서리|꽃이|꽃잎|단풍|낙엽|바람이 (불|차|매)|날이 (맑|흐|궂|춥|덥)|안개|천둥|번개/;
// 따뜻한 남쪽(복건·광동·남만·천축)에는 눈·얼음·서리가 없다. 죽음·장례 같은 슬픈 일에는 날씨 머리말을 붙이지 않는다(2026-12-04 플레이 QA: 복건의 고드름, 아버지 죽음에 사공 노래)
const WARM_REG = new Set(['복건', '광동', '남만', '천축']);
const COLD_RE = /눈이|눈발|함박눈|꽁꽁|고드름|얼음|서리/;
const SCENE_WARM_WINTER = ['찬 비가 추적추적 내리는 날', '아침저녁으로 바람이 서늘해진 날', '세밑 장이 선 날', '들에 겨울 채소가 푸른 날'];
const GRIEF_RE = /세상을 떠|숨을 거두|숨이 끊|죽었|장례|상을 치|상여|무덤|곡소리|피를 토/;
function sceneOf(P, month, atKey, body, after) {
  if (P.R() > 0.55 || WEATHER_RE.test(String(body || '').slice(0, 120)) || GRIEF_RE.test(String(body || ''))) return '';
  if (after && /비가|빗[방소줄물]|장맛비|소나기|눈이 (내|쌓|그)|눈발|함박눈|눈밭|땡볕|무더위|추위/.test(after)) return ''; /* 「눈이 발목까지 쌓인 날」 머리말 뒤 결과가 「비가 그친 줄도 모르고 두었다」(2026-12-16 정독). 결과 글이 날씨를 말하면 머리말을 붙이지 않는다 */
  const p = G.PLACES2[P.place], mo = month || P.month || 1, timed = TIME_RE.test(body || '');
  const warm = !!(p && WARM_REG.has(p.r));
  const cand = (warm && SEASON(mo) === '겨울' ? SCENE_WARM_WINTER : SCENE[SEASON(mo)]).filter(x => !(warm && COLD_RE.test(x)) && !(timed && TIME_RE.test(x)) && Object.entries(SCENE_MON).every(([k, ms]) => !x.includes(k) || ms.includes(mo)));
  if (!cand.length) return '';
  let s = pk(P, cand) + '. ';
  const ps = p && (PLACE_SCENE[p.t] || (p.t === '섬' ? PLACE_SCENE.물 : p.t === '관문' || p.t === '특수' ? PLACE_SCENE.산 : null));
  if (ps && P.R() < 0.4) s += pk(P, ps) + ' ';
  const dz = P.era && P.era.dz;
  if (dz && P.R() < 0.2) s += dz.war >= 0.5 ? '전란 소식이 끊이지 않는다. ' : dz.bandit >= 0.5 ? '길마다 도적 이야기뿐이다. ' : dz.demon >= 0.5 ? '마교가 움직인다는 말이 돈다. ' : '';
  return s;
}
const OUTCOME = {
  대성공: ['뜻밖에 크게 풀렸다.', '생각보다 훨씬 잘되었다.', '하늘이 도왔다.', '일이 술술 풀렸다. 이런 날도 있다.'],
  성공: ['잘 풀렸다.', '해냈다.', '그럭저럭 잘 넘어갔다.', '마음먹은 대로 되었다.', '한숨 돌렸다.'],
  실패: ['뜻대로 되지 않았다.', '일이 꼬였다.', '헛물만 켰다.', '생각처럼 되지 않았다.', '손에 쥔 것 없이 돌아섰다.'],
  대실패: ['일이 크게 틀어졌다.', '최악으로 흘러갔다.', '하는 일마다 어긋났다.', '돌이킬 수 없이 틀어졌다.'],
};
// 문파 소속을 달 만한 역할(부호의 아들·하졸·탐관오리 같은 이에게 문파 딱지를 붙이지 않는다)
const MARTIAL_ROLE = /무사|무인|검객|도객|제자|고수|낭인|살수|자객|사형|사매|사제|사저|도전자|복면|추격|추살|호법|당주|장로|마두|마교도|흑도|두목/;
const KILL_CH = /^(목을 친다|베어 버린다|저잣거리에서 본보기로 벤다|죽인다)$/;
const DYING_TPL = new Set(['q_dying_monk', 'rs_old_patient', 'cw_dying_client', 'tr_promise']);
// 장면 대본 덧붙이기(2026-12-04): 이미 있는 사건의 본문 갈래·결과 갈래에 더 붙인다(같은 사건이 매번 같은 말로 나오지 않게)
LIFE.moreScenes = function (o) {
  const S = LIFE.SCENES = LIFE.SCENES || {}, arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
  for (const [id, x] of Object.entries(o || {})) {
    // 시작 갈래와 결과 갈래의 짝을 기억한다(2026-12-16 송진 생 QA: 아버지와 소 팔러 가는 꿈 시작에, 이웃 사내와 소금 사러 가는 결과가 붙었다)
    const cur = S[id]; if (!cur) { S[id] = Object.assign({}, x, { _g: [{ s: arr(x.s), ch: x.ch || {} }] }); continue; }
    if (!cur._g) cur._g = [{ s: arr(cur.s), ch: cur.ch || {} }];
    if (x.s) cur._g.push({ s: arr(x.s), ch: x.ch || {} });
    else if (x.ch) cur._g.forEach(g => { for (const [i, r] of Object.entries(x.ch)) { const c = g.ch[i] = Object.assign({}, g.ch[i] || {}); for (const k of ['ok', 'bad', 'crit', 'fum']) if (r[k]) c[k] = arr(c[k]).concat(arr(r[k])); } });
    if (x.s) cur.s = arr(cur.s).concat(arr(x.s));
    if (x.ch) { cur.ch = cur.ch || {}; for (const [i, r] of Object.entries(x.ch)) { const c = cur.ch[i] = cur.ch[i] || {}; for (const k of ['ok', 'bad', 'crit', 'fum']) if (r[k]) c[k] = arr(c[k]).concat(arr(r[k])); } }
  }
};
const SECT_WORD = /사형|사저|사매|사숙|(?<!서당 )동문|사부님|장문인|산문/;
// 2026-12-09 사용자: 작은 일의 대본은 줄이거나 앞의 상황 설명으로 대신한다.
// 작은 일(일상·흔함)의 장면 대본이 320자를 넘으면, 틀의 짧은 상황 설명(t.s) 뒤에 장면 끝의 대사 한두 마디(선택 직전의 말)와 그 뒤 단서 문장만 남긴다.
// 다시 겪는 작은 일은 마지막 한 마디만. 큰일(드묾 이상)은 대본 그대로
// 상황 설명(base)에 이미 있는 문장·대사를 대본 꼬리(tail)에서 지운다. 대사를 지우면 그 대사를 꺼내던 말머리(「그가 중얼거렸다.」)도 함께 지운다.
// 꼬리 안에서 되풀이되는 문장도 하나만 남긴다(2026-12-09 플레이 점검: 「그날부터 둘은 따로 놀았다」가 두 번)
const SAY_INTRO = /(말했다|중얼거렸다|외쳤다|물었다|속삭였다|덧붙였다|소리쳤다|대답했다|되물었다|투덜거렸다|입을 열었다)\.\s*$/;
function dedupeAgainst(base, tail) {
  const norm = x => String(x).replace(/[\s"“”.,!?…\u2060]/g, ''), nb = norm(base), seen = new Set();
  const dupS = x => { const a = norm(x), b = norm(x.replace(/^\s*\S+(이|가|은|는)\s+/, '')); if (a.length < 6) return false; if (nb.includes(a) || (b.length >= 6 && nb.includes(b)) || seen.has(a)) return true; seen.add(a); return false; };
  const parts = String(tail).split(/("[^"]*")/), out = [];
  for (const p of parts) {
    if (p.startsWith('"')) { const a = norm(p); if (a.length >= 6 && (nb.includes(a) || seen.has(a))) { const prev = out.length ? out[out.length - 1] : ''; if (SAY_INTRO.test(prev)) out[out.length - 1] = prev.replace(/[^.!?"]*$/, m => SAY_INTRO.test(m) ? '' : m).replace(/(^|[.!?]\s*)[^.!?"]*(말했다|중얼거렸다|외쳤다|물었다|속삭였다|덧붙였다|소리쳤다|대답했다|되물었다|투덜거렸다|입을 열었다)\.\s*$/, '$1'); continue; } seen.add(a); out.push(p); continue; }
    out.push(p.split(/(?<=[.!?])(?=\s)/).filter(x => !(x.trim() && dupS(x))).join(''));
  }
  return out.join('').replace(/\s{2,}/g, ' ').trim();
}
function compactScene(base, scene, again) {
  // The base and script are alternative tellings. Joining an earlier script beat
  // after the base's ending reverses time and can swap the rescuer with the bully.
  return String(scene || base || '');
}
// 글 속 철이 이 달과 맞는가(2026-12-09 143세 생: 7월·9월에 눈 위 발자국, 7월에 복숭아꽃이 한창, 6~7월에 겨울 보급)
const SN_WIN = /눈 위에|눈이 (발목|무릎|쌓|내리|펑펑|녹지)|눈밭|고드름|함박눈|첫눈|눈보라|겨울 보급|겨우내|섣달/, SN_SPR = /복숭아꽃|살구꽃|벚꽃|꽃이 한창|매화가 (피|핀)/, SN_RAIN = /장맛비|장마/;
function seasonOk(P, txt) {
  const m = P.month; if (!m || typeof txt !== 'string') return true;
  if (SN_WIN.test(txt) && m >= 4 && m <= 10) return false;
  if (SN_SPR.test(txt) && !(m >= 2 && m <= 5)) return false;
  if (SN_RAIN.test(txt) && !(m >= 5 && m <= 8)) return false;
  return true;
}
LIFE.seasonOk = seasonOk;
// 결과 글에 시작 글에 없던 사람이 나오지 않게 고른다(2026-12-16 송진 생 QA: 아버지와 나선 장길의 결과에 「이웃 사내」가 하오체로 말했다)
const CAST = ['사내', '아저씨', '할머니', '노파', '할아버지', '노인', '아버지', '어머니', '짐꾼', '아낙', '점소이', '스님', '도사', '포졸', '관리', '상인', '나그네', '소년', '소녀', '처녀', '과부', '장로', '교두'];
const castOf = s => new Set(CAST.filter(w => String(s || '').includes(w)));
const castMiss = (s, v) => { const a = castOf(s); return [...castOf(typeof v === 'string' ? v : (v && v.t) || '')].filter(w => !a.has(w)).length; };
const castSort = (s, l) => (s ? l.slice().sort((a, b) => castMiss(s, a) - castMiss(s, b)) : l);
const castFit = (s, l) => { if (!s || l.length < 2) return l; const m = Math.min(...l.map(v => castMiss(s, v))); return l.filter(v => castMiss(s, v) === m); };
function withScene(P, t, sc) {
  // 장면 변형 가운데 사문 사람(사형·동문)이 나오는 것은 사문에 몸담았거나 스승이 있는 사람에게만 고른다(H1, 2026-12-08: 사문 없는 낭인의 운기 장면에 사형이 나왔다)
  const inSect = (P.member && !['객경', '고용'].includes(P.member.kind) && ['sect', 'clan', 'demon', 'beggar'].includes((facDef(P.member.fid) || {}).lad)) || P.flags.expelled /* 산채·흑도·표국에는 사형이 없다(2026-12-09 QA: 녹림 산적의 운기 장면에 사형) */ || P.bonds.some(b => b.alive && (b.rels.includes('옛 동문') || (b.rels.includes('스승') && (b.org || b.fid))));
  /* 손주가 없는 생에 「손자가 뛰어 들어왔다」 대본을 고르지 않는다(2026-12-16 1배 QA) */
  const hasGrand = P.bonds.some(b => b.alive !== false && (b.rels || []).includes('손주')), kinOk = x => hasGrand || !/손자|손녀/.test(String(x));
  const one = v => { if (!Array.isArray(v)) return v; let l = v; { const sf = v.filter(x => seasonOk(P, x) && kinOk(x)); if (sf.length) v = l = sf; } if (!inSect) { const f = v.filter(x => !SECT_WORD.test(x)); if (f.length) l = f; else l = v.map(x => x.replace(/사형/g, '형님').replace(/사저/g, '누님').replace(/사제/g, '아우').replace(/사매/g, '누이')); } /* 모든 변형에 사문 말이 있으면 형님·아우로 바꿔 쓴다 */ if (P.plan === '폐관' || P.closed) { const f = l.filter(x => !/사형|사저|사제|사매|동문|동무|벗이|친구/.test(x)); if (f.length) l = f; } /* 문을 건 해에는 곁에 아무도 없는 갈래를(2026-12-16 정독: 폐관 중 주화입마에 사제가 달려왔다) */ if (P.age < 15) { const f = l.filter(x => !/길 가던 나그네|나그네요|길손이오/.test(x)); if (f.length) l = f; } /* 열 살 아이가 '길 가던 나그네요'라 하지 않는다(2026-12-08 UI QA) */ return l[Math.floor(P.R() * l.length)]; };
  const o = Object.assign({}, t);
  // 2026-12-09 선택지 점검 5: 작은 일(일상·흔함)은 갈래 대본 가운데 짧은 쪽을 더 자주 고르고, 이 생에 이미 겪은 작은 일은 가장 짧은 갈래로. 큰일은 그대로
  const minor = ['일상', '흔함'].includes(gradeOf(t)) && t.src !== '큰' && t.src !== '기연';
  const oneS = v => { if (!Array.isArray(v) || v.length < 2 || !minor) return one(v); const pool = v.filter(x => (inSect || !SECT_WORD.test(x)) && seasonOk(P, x) && kinOk(x)), l = pool.length ? pool : v; const len = x => String(x).length, mn = Math.min(...l.map(len));
    if ((P.titleN || {})[t.n] >= 1) return l.find(x => len(x) === mn);
    const w = l.map(x => Math.pow(mn / len(x), 2)); let r = P.R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < l.length; i++) if ((r -= w[i]) <= 0) return l[i]; return l[0]; };
  /* 곁에 없는 부모를 입에 올리는 시작 글은 피한다(2026-12-16 정독: 여섯 살에 온 식구를 잃은 아이가 「우리 엄마도 입 하나 늘면 싫어하실 텐데」). 다 걸리면 그대로 둔다 */
  const kinFit = x => { const k = myKinIn(String(x)); return !k || (k === 'any' ? parentHere(P, 'f') && parentHere(P, 'm') : parentHere(P, k)); };
  if (Array.isArray(sc.s) && P.age < 20) { const kf = sc.s.filter(kinFit); if (kf.length && kf.length < sc.s.length) sc = Object.assign({}, sc, { s: kf }); }
  const sPick = sc.s ? oneS(sc.s) : null, grp = sPick && sc._g ? sc._g.find(g => g.s.includes(sPick)) : null;
  if (sc.s) o.s = minor && typeof t.s === 'string' && t.s.length >= 25 ? compactScene(t.s, sPick, (P.titleN || {})[t.n] >= 1) : sPick;
  if (sc.ch) o.ch = t.ch.map((c, i) => {
    // 시작 글에 없던 사람이 덜 나오는 결과를 고르고, 그중에서는 고른 시작 갈래와 같은 묶음의 결과를 먼저 쓴다
    const gx = (grp && grp.ch[i]) || {}, x = sc.ch[i]; if (!x) return c;
    const r = Object.assign({}, c.r || {});
    for (const k of ['ok', 'bad', 'crit', 'fum']) if (x[k]) { const fit0 = castFit(sPick, [].concat(x[k])), fg = fit0.filter(v => [].concat(gx[k] || []).includes(v)), fit = fg.length ? fg : fit0, pick = one(fit.length > 1 ? fit : fit[0]); r[k] = [{ t: pick }].concat(castSort(sPick, [].concat(fg.length ? [].concat(gx[k] || []) : x[k]).filter(v => v !== pick)).map(v => ({ t: v, fb: 1 })), /* 대신 쓸 결과도 같은 시작 묶음 안에서만: 다른 묶음 결과는 다른 시작(「아버지가 앓아눕는 바람에」)을 전제한다(2026-12-16 1배 QA) */ [].concat((c.r && c.r[k]) || []).map(v => Object.assign(typeof v === 'string' ? { t: v } : Object.assign({}, v), { fb: 1 }))); } /* 고른 변형이 곁에 없는 부모를 부르면 다른 변형·원래 글로 넘어간다. 전에는 결과가 통째로 빠졌다(2026-12-08 UI QA: 집 나온 아이의 떡 바꾸기가 '일은 그렇게 마무리되었다'뿐) */
    return Object.assign({}, c, { r });
  });
  /* 여자 주인공을 아랫사람이 「사형」이라 부르는 대본(2026-12-16 정독: 사제가 「사형, 요즘 잠도 안 주무시잖아요」). 따옴표를 여는 부름말만 고친다 */
  if (P.sex === 'f') { const fx = x => typeof x === 'string' ? x.replace(/"사형(?=[,!?…]|님)/g, '"사저').replace(/"형님(?=[,!?…])/g, '"누님') : x; o.s = fx(o.s); if (o.ch) o.ch = o.ch.map(c => c && c.r ? Object.assign({}, c, { r: Object.fromEntries(Object.entries(c.r).map(([k, v]) => [k, Array.isArray(v) ? v.map(y => y && typeof y === 'object' ? Object.assign({}, y, { t: fx(y.t) }) : fx(y)) : fx(v)])) }) : c); }
  return o;
}
const TRAIT_BLOCK = [
  ['벙어리', /^"|" ?하고|아뢴다|알린다|고한다|일러 준다|묻는다|물어본다|캐묻|되묻|설득|달랜다|타이른다|농담|말한다|말을 건|말로 |따진다|변명|소리친다|외친다|노래|흥정|협상|부탁한다|사과한다|꾸짖|이야기를 (들려|한다)|구슬린다|호통|위로한다|담판|중재|연설|거짓말/],
  ['귀머거리', /엿듣|귀를 기울|소리를 (듣|따라)|노래를 듣|악기|거문고를 듣|소리로/],
  ['문맹', /읽는다|읽어 |글을 |글로 |서찰을 쓴|편지를 쓴|베낀다|베껴|시를 짓|붓을|문서를|장부를 (살|뒤|고)|해독|구결을 풀|시험을 본/],
  ['외팔', /양손|두 손으로|쌍검|활을 쏜|노를 젓/],
  ['맹인', /훔쳐본다|들여다본다|그림을 그|읽는다|읽어 |눈여겨|얼굴을 살핀|지도를 (그|본)/],
  ['경계선 지능', /속임수|계략|꾀를|머리를 써|셈을 |이간|암호|함정을 판|거짓 (소문|정보)|판을 짠/],
  ['신심', /마공|혈공|마교의 무공|마도의 심법|흡성|마기를 (받|익)/], // 2026-12-06: 신심은 마공을 익히지 않는다
  ['비실', /짐을 (나르|진다|지고|져)|등짐|짐꾼 일|가마를 멘|품팔이/],
];
LIFE.traitBlocked = (P, txt) => TRAIT_BLOCK.some(([n, re]) => re.test(String(txt || '')) && hasTrait(P, n));
// 고를 것이 없는 사건이라도 특성이 붙거나 떨어지면 대화창으로 띄운다(2026-12-04 플레이 QA: 물에 빠져 「물이 무서움」이 붙은 일이 기록에만 지나갔다).
// 설정 「선택지 없는 일 건너뛰기」(P.quietSkip)를 켜면 예전처럼 기록에만 남긴다
function* runTpl(P, t, month, extra = {}) {
  const c = card(P), c0 = c.lines.length, before = new Set(P.traits.map(x => x.n)), epFame=P.fame,epInfamy=P.infamy;
  const g = runTplBody(P, t, month, extra);
  /* 장면 배역 고정(v3 감사 「남은 층」): 한 사건 안에서 같은 자리(두목·호위대장…)의 적은 한 사람이다. 두 번째 싸움에서 새 이름이 나오지 않게 장면이 끝날 때까지 묶어 둔다 */
  const sc0 = P._scene; P._scene = { id: t.id, cast: {} }; P._tplName = String(t.n || '').split(/[:：]/)[0].trim();
  let asked = false, r;
  try { r = g.next(); while (!r.done) { if (r.value && r.value.ask) asked = true; r = g.next(yield r.value); } } finally { P._scene = sc0; const pd = P._pastDie; if (pd) { P._pastDie = null; if (pd.alive) { pd.alive = false; pd.died = P.year; } } }
  P._govCk = 0;
  if(LIFE.EP?.onEvent){const observed=(card(P)===c?c.lines.slice(c0):card(P).lines).filter(l=>['ok','big'].includes(l.cls)).map(l=>l.t).join(' ');LIFE.EP.onEvent(P,{id:t.id,name:t.n,locationKey:t.locationKey||t.siteId||extra.locationKey||null,summary:observed,fame:P.fame-epFame,infamy:P.infamy-epInfamy,success:!!observed&&P.alive});}
  if (asked || P.auto || P.quietSkip || !P.alive) return r.value;
  const now = P.traits.map(x => x.n), got = P.traits.filter(x => !before.has(x.n)), lost = [...before].filter(n => !now.includes(n));
  if (!got.length && !lost.length) return r.value;
  const lines = (card(P) === c ? c.lines.slice(c0) : card(P).lines).filter(l => typeof l.t === 'string' && l.cls !== 'pick').map(l => l.t);
  const fx = got.filter(x => x.e && !/[`{}]/.test(x.e)).map(x => `「${x.n}」 — ${x.e.replace('물속 판정', '물에 드는 일(헤엄·배·물에 빠짐) 판정')}`);
  yield { ask: t.n || '지난 일', notice: true, month, text: lines.join(' ') + (fx.length ? `<div class="sense">${fx.join('<br>')}</div>` : ''), options: [['계속', '']] };
  return r.value;
}
function* runTplBody(P, t, month, extra = {}) { P._oathN = null; P._tplFoughtLost = false; P._tplAt = t.at || null;
  if (LIFE.ACT && LIFE.ACT.def(t.id)) { fillP = P; return yield* LIFE.ACT.run(P, t, month, extra); } // 새 장면 형식(engine/act.js)
  fillP = P;
  if (LIFE.onTpl) LIFE.onTpl(P, t);
  if (t.tone && t.tone !== '일상') (P.toneN = P.toneN || {})[t.tone] = ((P.toneN || {})[t.tone] || 0) + 1;
  if (t.mo && t.mo.length && !t.mo.includes(month)) month = t.mo[Math.floor(P.R() * t.mo.length)]; // 철이 정해진 일(모내기는 오뉴월, 추수는 가을)
  // 속사정은 한 번만 정하고, 조사와 실제 행동에서 같은 값을 쓴다.
  const gistS = t.s; // 대본으로 바꾸기 전 짧은 원문: 이 일의 줄거리(선택지 칸 머리에 쓴다)
  if (t.variants && t.variants.length) { // 아직 안 쓴 변형부터 고른다. 같은 사건이 같은 글로 다시 나오지 않게(v3 감사 2026-12-15)
    const vu = ((P.flags.varUsed = P.flags.varUsed || {})[t.id] = P.flags.varUsed[t.id] || []), free = t.variants.map((_, i) => i).filter(i => !vu.includes(i));
    const vi = free.length ? free[Math.floor(P.R() * free.length)] : Math.floor(P.R() * t.variants.length); vu.push(vi); t = Object.assign({}, t, t.variants[vi]); }
  // 장면 대본(data/scenebook*.js): 본문과 결과를 대사가 오가는 장면으로 바꾼다. 갈래가 여럿이면 하나를 고른다
  if (LIFE.SCENES && LIFE.SCENES[t.id] && !(t.variants && t.variants.length)) t = withScene(P, t, LIFE.SCENES[t.id]);
  if(t.id==='ob_clan_tutor'&&P.member?.fid==='tang')t={...t,s:'기초 수련을 마치고 처음 암기를 받는 날이다. 직계 아이들은 원로를, 방계 아이들은 {who}를 따라 연무장에 섰다. 교두가 녹의 소매를 걷고 끝이 무딘 연습침을 건넸다. "세게 던지기 전에, 어디로 나가는지부터 봐라." 내 침이 표적 아래에 꽂히자 그가 내 팔꿈치를 조금 내렸다. "손목만 꺾지 말고 발끝부터. 다시 해 보거라."',ch:[
    {...t.ch[0],t:'고쳐 준 자세로 표적에 거듭 던진다',r:{ok:'발을 디디고 팔꿈치를 내렸다. 흩어지던 침 세 개가 같은 테두리에 모였다. 교두가 내 손등을 툭 쳤다. "오늘은 여기까지다. 내일도 그 자리부터 해라."',bad:'몇 번이고 던졌지만 팔에 힘이 들어갈수록 침이 아래로 쏠렸다. 교두가 표적의 낮은 자국을 짚었다. "힘을 더 주지 마라. 내일은 가까운 표적부터 다시 하자."'}},
    {...t.ch[1],t:'교두에게 직계와 방계가 배우는 수의 차이를 묻는다',r:{ok:'교두가 침 하나를 두 번 던졌다. 처음에는 팔이, 다음에는 발과 허리가 함께 움직였다. "구결은 같아도 짚어 주는 사람이 다를 수 있지. 네가 놓친 대목은 묻고 또 물어라."',bad:'교두가 안쪽 마당을 잠깐 보고 목소리를 낮췄다. "오늘은 네 손을 먼저 보자. 남의 진도가 네 손을 대신 익혀 주지는 않는다." 그가 내 발끝을 다시 맞춰 주었다.'}}
  ]};
  if(LIFE.CONT)t=LIFE.CONT.before(P,t);
  if (LIFE.V3 && LIFE.V3.factWhy && LIFE.V3.factWhy(P, [t.s, t.s2, t.pre].filter(Boolean).join(' '))) return; // 죽은 아버지·없는 스승이 움직이는 글은 띄우지 않는다(v3 사실 층)
  const clanKid = P.age < 15 && clanHome(P) && !(t.need && (t.need.fid || t.need.member || t.need.lad));
  if (clanKid) { const id = t.id, src = t.src; t = Object.assign({}, clanKidDeep(t), { id, src }); }
  P.used[t.id] = (P.used[t.id] || 0) + 1; P.usedYear[t.id] = P.year; if (t.n) { (P.titleY = P.titleY || {})[t.n] = P.year; (P.titleN = P.titleN || {})[t.n] = (P.titleN[t.n] || 0) + 1; }
  if (t.id === 'lf_parent_death' && P.flags.parentDeathAge == null) P.flags.parentDeathAge = P.age;
  let npc = null, per = null;
  if (t.who && t.who.r !== '없음') { // '없음'은 사람 없이 혼자 겪는 일이다
    const pastK = PAST_TIE[t.id] && PAST_TIE[t.id].rels ? findKnown(P, b => pastFit(P, t, b)) : null;
    const known = pastK ? pastK : t.id === 'lf_parent_death' ? findKnown(P, b => b.rels.some(r => ['아버지', '어머니'].includes(r)) && !b.captive) : t.who.k === 'family' ? findKnown(P, b => b.rels.includes(t.who.rel) && !b.captive && !b.apart && famFits(P, t, b)) : t.who.k !== 'new' && (t.who.k === 'known' || P.R() < 0.6) ? findKnown(P, b => (!LIFE.ED||LIFE.ED.actorFits(P,t,b))&&(!t.who.rel || b.rels.includes(t.who.rel) && tradeTie(t, b)) && (t.who.rel || b.role === t.who.r || (t.who.r === '어릴 적 동무' && b.role === '옆집 아이')) && (t.who.rel || !t.ch.some(c => c.c === '싸움') || !b.rels.some(r => MY_SIDE.includes(r)))) : null;
    /* '형제'는 내 형제다. 성이 다른 낯선 사람을 형제라 부르지 않는다. 잃어버린 동생만 새로 나오되 내 성을 쓴다(2026-12-08 QA: 방씨 집안 형제 「소학」) */
    const sibOf = t.who.r === '형제' && t.id !== 's4_lost_sibling' && !known ? findKnown(P, b => b.rels.includes('형제자매') && b.alive !== false && !b.captive && !b.missing) : null;
    const cousin=t.who.r==='직계 사촌',sameCousin=cousin?findKnown(P,b=>b.role==='직계 사촌'&&b.fid===P.member?.fid&&b.alive!==false):null;
    npc = known || sibOf || sameCousin || (['known', 'family'].includes(t.who.k) ? null : makeNpc(P, t.who.r, t.who.d, Object.assign(civilTpl(t) ? { band: [0, 0] } : {}, t.who.r === '형제'||cousin||(clanKid && CLAN_KID_ROLE.test(t.who.r || '') && P.R() < 0.85) ? { surname: P.surname } : {})));
    if (pastK && PAST_TIE[t.id].dies) P._pastDie = pastK; // 부고: 장면이 끝나면 그 사람은 세상을 떠난 것으로 적는다
    /* 아이들 틈의 일(숙소 그릇 다툼)에 새로 나오는 「힘센 교도」는 몇 살 위 아이다. 어른으로 만들면 「어른 일에 끼어들었다가 밀려났다」로 끝났다(2026-12-16 1배 QA) */
    if (npc && !known && !cousin && P.age < 15 && t.who.k === 'new' && /아이들|또래|녀석/.test([].concat(t.s || [], ((LIFE.SCENES || {})[t.id] || {}).s || []).join(' ')) && !/어른|장로|교관|교두|감독|사부|아저씨|아주머니|노인|할|주인|관원|포졸|무사|대주|당주/.test(t.who.r || '')) { npc.age = P.age + 1 + Math.floor(P.R() * 3); npc.born = P.year - npc.age; }
    if(cousin&&npc&&!sameCousin){npc.age=P.age+2;npc.born=P.year-npc.age;npc.fid=P.member?.fid;npc.org=facDef(npc.fid)?.n;npc.home=P.home;npc.t='정';}
    // 어린 날 옆집 아이는 커서 만나면 어릴 적 동무다
    if (npc && npc.role === '옆집 아이' && P.age >= 15) npc.role = '어릴 적 동무';
    // 혼담 사건의 상대: 내 처지가 높으면 그 처지의 집안 자제로 세운다(2026-12-09 사용자 불만: 명문 직계 천하제일인에게 경지 없는 '혼담 상대 집안의 자제')
    if (npc && !known && LIFE.LOVE && /^(혼담 상대 집안의 자제|정혼 상대)$|^세가의 규수$/.test(t.who.r) && (t.who.r !== '세가의 규수' || P.sex === 'm') && LIFE.LOVE.high(P)) LIFE.LOVE.lift(P, npc);
    /* 영물은 짐승이다. 사람 이름과 말씨를 붙이지 않는다(2026-12-04 QA: 수호 영물 「태숙결」이 커서 뭐가 되고 싶으냐고 물었다) */
    if (npc && !known && /영물|백사|구렁이|이무기/.test(t.who.r)) Object.assign(npc, { name: /영물/.test(t.who.r) ? pk(P, ['흰 여우', '외뿔 산양', '검은 구렁이', '늙은 원숭이']) : t.who.r.split(' ').pop(), beast: true, org: null, fid: null, role: '영물' });
    // 소문으로 먼저 이름이 난 사람이면 그 이름을 그대로 쓴다(소문 속 이름과 칼을 맞댄 사람이 달라지지 않게)
    if (npc && !known && extra.npcName) npc.name = extra.npcName;
    // 숙적의 그림자(9-28): 소속이 있으면 싸움 상대가 숙적·적대 세력 사람일 때가 있다
    if (npc && !known && P.member && !npc.org && t.ch.some(c => c.c === '싸움') && MARTIAL_ROLE.test(npc.role || '') && P.R() < 0.25) { const rv = rivalOf(P); if (rv && (!LIFE.F || LIFE.F.orgFits(rv, npc.role))) { npc.org = rv.n; npc.fid = rv.id; npc.rivalSect = true; } }
    if (!npc && ['known', 'family'].includes(t.who.k)) return;
    // 숙명·전설 인물의 죽음은 그 이야기가 정한다. 스승의 임종 사건으로 따로 죽이지 않는다
    if (t.id === 'ms_master_dies' && npc && (npc.saga || npc.legend)) return;
    if (t.who.rel && !npc.rels.includes(t.who.rel)) { const k = findKnown(P, b => b.rels.includes(t.who.rel)); if (k) npc = k; }
    // 16단계 2-1: 이름 없는 역할은 이 지역 군소 세력 사람으로, 우두머리 역할이면 우두머리 본인으로
    if (!known && !npc.org && !npc.local && t.who.k !== 'family') npc = localize(P, npc);
    if (!known && !npc.org) bindVisitor(P, npc);
    if(npc&&t.who.k==='family'&&LIFE.CONT&&LIFE.CONT.contact(P,npc)!=='visit'&&!/서신|소식|기별|부고|편지/.test(t.s||''))return;
    per = perceive(P, npc);
  }
  // 23단계: 별호가 있는 상대·스승은 별호를 붙여 부른다(아는 사이이거나 이름이 난 사람)
  const epi = npc && npc.epithet && ((npc.rels || []).length || npc.intel || npc.fame >= 500000 || npc.legend) ? `「${npc.epithet}」 ` : '';
  const whoTxt = npc ? (t.who && (t.who.k === 'family' || (npc.rels || []).some(r => ['아버지', '어머니', '형제자매', '배우자', '자식'].includes(r))) ? `${kinWord(P, npc)} ${npc.name}` : t.ch.some(c => c.c === '싸움') ? per.txt : (npc.known ? /* 아는 사람은 이름으로 부른다. 처음 얽힌 일의 배역을 괄호로 붙이지 않는다(2026-12-09 감사: 「오장천(교단 고아)」「심철(제자 지망생)」이 글에 샜다) */ (LIFE.ORG && LIFE.ORG.relWord(P, npc) ? `${epi}${npc.name}` : `${npc.local ? npc.org + ' ' : ''}${npc.role ? npc.role + ' ' : ''}${epi}${npc.name}`) : `${npc.local ? npc.org + ' ' : ''}${npc.role} ${epi}${npc.name}`)) : '';
  const wasNew = !!(npc && !npc.known && !npc.family && t.who && t.who.k !== 'family');
  if (npc) npc.known = true;
  // 아이 사건의 자연 지형은 고을 이름을 붙이지 않고 동네 말로(「호북 무당산의 들판」이 아니라 「동네 들판」)
  const at = P.age < 15 && t.src === '놀이' && KID_AT[t.at] ? KID_AT[t.at] : atText(P, t.at);
  if (npc && t.ch.some(c => c.c === '싸움') && /떼|무리|졸개들|관군|두목|채주|우두머리/.test(t.s + ' ' + npc.role) && !npc.men) npc.men = 5 + Math.floor(P.R() * (10 + npc.realm * 15));
  // 기감(氣感)은 싸움이 걸렸거나 낯선 무인을 만날 때만 붙인다. 식구의 임종에 '위험을 느낀다'가 붙지 않게
  const sensed = npc && (t.ch.some(c => c.c === '싸움') || (!npc.family && !npc.known && MARTIAL_ROLE.test(npc.role || '')));
  // 반전이 올지는 미리 정한다. 눈치가 빠르면 갈림길에서 그 낌새를 읽는다(22단계 4장)
  P._twPre = !!(t.tw && t.tw.length && P.R() < G.EVENT_RULES.twistBase * (hasTrait(P, '행운아') || hasTrait(P, '불운') ? 1.5 : 1));
  const rc = P.recallFor && P.recallFor[t.id]; if (rc) delete P.recallFor[t.id];
  const recall = rc ? recallLine(P, { y: rc.y0, m: rc.m0, from: rc.from, pick: rc.pick, light: rc.light }) + ' ' : '';
  P._seen = null;
  // 사람을 여러 번 부르면 처음에만 역할·경지를 붙이고 다음부터는 이름만 부른다(2026-12-03 QA: "같은 소속의 동료 요혜령"이 한 장면에 세 번)
  const nameSlots = x => String(x).replace(/\{(force|sect)\}(?:(이|가|은|는|을|를|과|와)(?![가-힣]))?/g, (_, k, p) => { const n = slotName(P, k); return p ? J(n, PAIRS[p]) : n; }); // 내 세력·옛 사문 이름
  P._junF = P.sex === 'f' && !!npc && (npc.rels || []).concat(npc.role || '').some(r => r === '사제' || r === '사매');
  const raw0 = reveal(P, nameSlots([t.s, t.facts ? scene(P, t.facts, npc) : ''].filter(Boolean).join(' ')), npc), i2 = npc && whoTxt !== npc.name ? raw0.indexOf('{who}', raw0.indexOf('{who}') + 5) : -1;
  let body0 = i2 > 0 ? fill(raw0.slice(0, i2), whoTxt, at) + fill(raw0.slice(i2), npc.name, at) : fill(raw0, whoTxt, at);
  // 찾아온 세력 사람은 처음 나올 때 어떤 사람인지(이름값·맡은 일) 한 줄을 그 사람이 처음 나온 문장 뒤에 붙인다(bindVisitor, ORG.visitRep)
  if (npc && wasNew && npc.visit && LIFE.ORG && LIFE.ORG.visitRep) { const k = body0.indexOf(npc.name), rep = LIFE.ORG.visitRep(P, npc, k >= 0 && /이름난|이름 높은|유명한/.test(body0.slice(Math.max(0, k - 25), k))), e = k < 0 ? -1 : body0.slice(k).search(/[.!?](?=\s|$)/); if (rep && e >= 0 && !/"[^"]*$/.test(body0.slice(0, k + e))) body0 = body0.slice(0, k + e + 1) + ' ' + rep + body0.slice(k + e + 1); }
  // 아는 사람이면 그 사이에 맞는 한마디를 먼저 건넨다(본문에 대사가 없을 때만)
  // 한집 식구는 찾아온 사람 맞듯 말하지 않는다(2026-12-03 QA: 열한 살 아이에게 어머니가 "왔느냐. 마침 차를 끓였다")
  const homeKin = npc && ((P.age < 18 && (npc.rels || []).some(r => ['아버지', '어머니', '형제자매', '사촌', '조부모'].includes(r))) || (npc === P.spouse || (npc.rels || []).some(r => /^(배우자|아내|남편)$/.test(r)))); /* 한집 사는 짝도 '이게 얼마 만이에요? 살아 있었군요'로 맞지 않는다(2026-12-08 UI QA) */
  const tradeEv = t.src === '생업' || t.src === '생업관문'; // 생업 사건은 제 장면과 대사를 갖고 온다. 길손 인사("어디서 왔느냐", "길을 묻고 싶습니다")나 아는 사람 안부를 덧붙이지 않는다(2026-12-04 생업 세션 보고: 빌린 소 주인이 "나를 몰라보시오?")
  const rpL = LIFE.RP && npc && !homeKin && !tradeEv && !wasNew ? LIFE.RP.lead(P, npc, body0, t) : null; // 32단계: 다시 나온 사람이 지난 일을 짚는다(engine/rapport.js)
  const btalk = !(rpL && rpL.q) && npc && !homeKin && !tradeEv && P.bonds.includes(npc) && (npc.rels || []).length && LIFE.bondTalk && !/"|“/.test(body0) && !/숨을 거두|숨이 끊|임종|위독|세상을 떠|상여|장례|빈소|조문|시신|주검|무릎을 꿇|돈을 빌리|빌리러 왔|빚쟁이|소식이 왔|소식이 들|소식을 들|편지가 왔|기별이 왔|부고|맞설 상대가 아니|숨이 막힌다|시달리고 있|시달린다|추살령|찾아왔다|찾아와|금이 갔|틀어졌|등을 돌|선 자리|혼담을 넣었다|붙잡힌 지|자꾸 내 곁에|끝내 남남|공이 [^.]*돌아갔|실수만 짚|무리 \d+명|눈빛이 곱지 않|새어 나간|말이 줄었|소문을 냈|찾아냈|횃불|언성이 높|다퉜|못 본 지|칼을 맞았|노린 자/.test(body0) && P.R() < 0.8 ? LIFE.bondTalk(P, npc) : '';
  // 처음 보는 사람은 내 풍모·나이·재산·명성·특성을 보고 말한다(본문에 대사가 없을 때만)
  const mute = (npc && /상갓집|상주|유족/.test(npc.role || '')) || /상여|장례|상갓|조문|빈소|노인의 관|관이 무겁|복면|칼을 뽑|쓰러|피를 흘리|피투성이|물에 빠|습격|불이 났|목숨|엎어져|주먹부터|주먹다짐|숨을 거두|숨이 끊|죽었|세상을 떠|임종|시신|주검|앓아누|위독|혼절|끌려가|잡혀가|끌려간|잡혀간|행방|실종|방에 붙|방이 붙|수배|현상금|부고|소문이 돌|전해 들|담을 넘|그림자|훔쳐|도둑|휩쓸려|떠내려|살려 줘|숨어 있|몸을 숨|숨죽|엿듣|엿본|부러진|누워 있|선 자리|중매|피를 토|짓밟|칼자루에 손|칼자루를 쥐|노려보|시비를 걸|으름장|가로막|앞을 막|길을 막|멱살|행패|위협/.test(body0) || (npc && npc.age != null && npc.age < 6) || t.src === '세력'; // 내 세력 일(토벌·징발·원수의 침공)에 낯선 이의 길손 인사를 붙이지 않는다
  LIFE.DUEL_RE = LIFE.DUEL_RE || /결투|비무|겨루|대련|설욕|재대결|도전장|칼을 겨|칼끝을 겨|복수하러|원수라|원수를 갚/;
  // 겨루러 온 사람은 길손 인사("반갑소, 이 근처는 처음이오?")가 아니라 겨루는 말을 한다(2026-12-03 QA: 결투장을 보낸 도전자가 반갑다고 인사)
  const duelAt = npc && LIFE.talk && (LIFE.DUEL_RE.test(t.n + body0) || /도전자|맞수|원수/.test(npc.role || ''));
  const ftalk0 = !btalk && !(rpL && rpL.q) && npc && !mute && !tradeEv && !/"|“/.test(body0) && (!LIFE.V3 || LIFE.V3.addOnOk(P, npc, body0)) && !(t.who && t.who.k === 'family') ? (P.age < 15 ? (wasNew && LIFE.V2 && LIFE.V2.kid && (npc.age == null || npc.age >= 18) && !/아이|꼬마|아기|동무|소년|소녀/.test(npc.role || '') && P.R() < 0.85 ? LIFE.V2.kid(P, npc) : '') : wasNew && LIFE.V2 ? (P.R() < 0.85 ? (duelAt ? (l => l && `${J(npc.name, '이가')} 말했다. ${l}`)(LIFE.talk(P, npc, /비무|대련/.test(t.n + body0) ? 'spar' : 'foe')) : LIFE.V2.first(P, npc)) : '') : !P.bonds.includes(npc) || !(npc.rels || []).length ? (P.R() < 0.6 && LIFE.talk ? (l => l && `${J(npc.name, '이가')} 말했다. ${l}`)(LIFE.talk(P, npc, 'greet')) : '') : '') : '';
  /* 본문에 이름이 안 나온 사람이 한마디 하면 누구인지(역할)부터 붙인다(2026-12-03 QA: 헌책방 장면의 '량진은 나를 내려다보았다') */
  const ftalk = ftalk0 && npc && !body0.includes(npc.name) && whoTxt && whoTxt !== npc.name ? ftalk0.replace(new RegExp(npc.name.replace(/[^가-힣 ]/g, '.') + '([이가은는과와을를](?![가-힣]))?'), (m0, p) => p ? J(whoTxt, { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 과: '과와', 와: '과와', 을: '을를', 를: '을를' }[p]) : whoTxt) : ftalk0; // 이름을 역할로 바꾸면 조사도 다시 고른다(2026-12-03 QA: '도전자이 말했다')
  const cue = x => (t.ch.some(c=>c.c==='싸움')&&!npc?.known)?'':LIFE.asCue ? LIFE.asCue(P, npc, x, body0) : x, body = btalk ? body0 + (/\s$/.test(body0) ? '' : ' ') + cue(btalk) : ftalk ? body0 + (/\s$/.test(body0) ? '' : ' ') + cue(ftalk) : body0, text = recall + (t.homeLife || /봄|여름|가을|겨울|눈이|눈발|함박눈|장마|단오|대보름|정월|섣달|한가위|추석|모깃불|단풍|삼복/.test(body0) ? '' : sceneOf(P, month, t.at, body0, (sc => sc && sc.ch ? JSON.stringify(sc.ch) : '')(LIFE.SCENES && LIFE.SCENES[t.id]))) + (rpL ? rpL.pre : '') /* 본문이 제 계절을 말하면 계절 머리말을 붙이지 않는다(살구꽃 지는 무렵 + 여름밤, 2026-12-04 플레이 QA) */ + body + (sensed ? (/\s$/.test(body) ? '' : ' ') + senseScene(P, npc, !!(whoTxt && body.includes(whoTxt))) : '') + (LIFE.D && LIFE.D.readScene ? (rs => rs && !/^\s/.test(rs) ? ' ' + rs : rs || '')(LIFE.D.readScene(P, t, npc, per, body)) : '');
  // 선택지마다 조건(need: 조건 문법)이 있으면 맞을 때만 보인다(예: 수하가 있어야 '사람을 보낸다')
  const live0 = t.ch.map((c, i) => [c, i]).filter(([c]) => !c.need || cond(P, c.need, npc));
  // 몸과 머리가 막는 길(2026-12-03): 벙어리는 말로 하는 길, 귀머거리는 듣는 길, 문맹은 글, 외팔은 두 손, 맹인은 눈, 경계선 지능은 꾀가 막힌다. 다 막히면 그대로 둔다
  const blocked = c => TRAIT_BLOCK.some(([n, re]) => re.test(c.t || '') && hasTrait(P, n));
  const live = live0.some(([c]) => !blocked(c)) ? live0.filter(([c]) => !blocked(c)) : live0;
  // 선택지 글에도 {who}가 들어 있으면 사람 이름으로 채운다
  const chs = live.map(x => x[0]).map(c => /\{who\}/.test(c.t) ? Object.assign({}, c, { t: fill(c.t, npc ? npc.name : '그', at) }) : c);
  // 23단계: 겉으로 같은 제안도 속사정이 다르다(순수·영입·장물·찾는 물건). 읽는 힘만큼 도입부에 드러난다
  const U = LIFE.V ? LIFE.V.under(P, t, npc, chs) : null, uTxt = U ? (U.k === 'pure' && /속셈|노리|꾸민|꾸며|바란다|손을 잡|빚이 있다|앙갚음|지어낸|미끼|시험한다|흘끔|냄새가 난다|밑에 [^.]{0,12}깔려|숨긴|감춘|수상/.test(body0) /* 대본 끝의 단서(「비단 밑에 무거운 것이 깔려 있다. 소금 냄새가 난다」) 뒤에 「말 그대로의 호의」를 붙이지 않는다(2026-12-15 정독) */ ? '' : LIFE.V.readUnder(P, U)) : ''; /* 장면이 이미 속셈을 드러냈으면 '말 그대로의 호의'라 하지 않는다(2026-12-08 UI QA) */
  // 15단계 2-3: 싸움이 걸린 사건에는 내 능력이 여는 길이 더해진다(기세·이름·경공·점혈·독, 두 개까지)
  // 규칙을 정한 겨루기(항렬 시합·대련·비무)에서는 달아나기·이름 대기·독은 길이 아니다(2026-12-03 QA)
  // 가르침을 청하는 대련, 집안 밥상의 아이 다툼에서도 경공으로 달아나기는 길이 아니다(2026-12-08 UI QA)
  const ruled = /청부|장터의 왈패/.test(t.n || '') || /항렬|겨루는 날|대련|비무|시합|장로들이 적어/.test(body0) || chs.some(c => /대련|비무/.test(c.t || '')) || /^(sb_)?(hr_elder_lesson|hr_rival_kin|branch_meal|s_clan_branch)$/.test(t.id || '');
  // 2026-12-09 선택지 점검: 처지가 여는 길은 출처를 달아 두고(_src), 다 모은 뒤 관련도·최근에 본 횟수로 셋까지만 남긴다(engine/choice.js CHX.pick).
  // 남은 길은 「다른 수」 묶음으로 들어가 한 화면 4개를 넘지 않는다
  const baseN = chs.length, tagX = (s, a) => (a._src = a._src || s, a);
  if (npc && chs.some(c => c.c === '싸움')) for (const a of abilityChoices(P, npc, per)) if (!ruled || ['기세', '점혈'].includes(a.ab)) chs.push(tagX('ab', a));
  // 17단계 2-2: 특성이 여는 선택지
  if (LIFE.D) for (const a of LIFE.D.traitChoices(P, t, chs, npc)) chs.push(tagX('trait', a));
  if (LIFE.TI && npc) for (const a of LIFE.TI.bondChoices(P, t, chs, npc)) chs.push(tagX('tie', a)); // 아는 사람이면 그 사이가 여는 길
  if (LIFE.RP && npc) for (const a of LIFE.RP.choices(P, t, chs, npc)) chs.push(tagX('debt', a)); // 내게 빚진 사람이면 그 빚을 꺼내는 길(engine/rapport.js 7장)
  if (LIFE.BE) for (const a of LIFE.BE.ctx(P, t, chs, npc, body0)) chs.push(tagX('ctx', a)); // 내 처지(재산·의술·수하·소속·정사)가 여는 길
  if (LIFE.ST) for (const a of LIFE.ST.choices(P, t, chs, npc, body0)) chs.push(tagX(a._fac ? 'fac' : 'tmp', a));
  if (LIFE.PL) for (const a of LIFE.PL.choices(P, t, chs, npc)) chs.push(tagX(a._src, a)); // 원한·곁·정보·경지 차·명성 묶음(engine/plight.js, v3 설계 6장) // 내 소속의 결과 성정이 여는 길(engine/stance.js)
  if (LIFE.BENT) for (const a of LIFE.BENT.choices(P, t, chs, npc)) chs.push(tagX('bent', a)); // 내 성정·정사가 바탕 길을 내 식으로 다시 그린 길(engine/bent.js)
  if (LIFE.LK) for (const a of LIFE.LK.choices(P, t, chs, npc)) chs.push(tagX('looks', a)); // 고운 이성에게 따로 말을 붙여 보는 길(engine/looks.js)
  if (LIFE.CHX) LIFE.CHX.pick(P, t, chs, baseN, npc);
  // 23단계: 선택지마다 읽는 힘(판정 갈래·눈치·경지)만큼 결과를 미리 본다. 'fore' 표시는 힌트 거르개를 지나간다
  const opts = chs.map(c => LIFE.V ? [c.t, LIFE.V.hint(P, c, npc, per, U, t), 'fore'] : [c.t, c.c === '싸움' ? (per ? guessOdds(P, npc, per) : '') : '']);
  const introR = [LIFE.V ? LIFE.V.intro(P, t) : '', LIFE.BENT && LIFE.BENT.intro ? LIFE.BENT.intro(P, t, chs) : ''].filter(Boolean).join(' '), faceR = npc && !wasNew && LIFE.V2 && LIFE.V2.face ? LIFE.V2.face(P, npc) : '', readAll = senseDedupe(String(text || ''), [introR, uTxt, faceR].filter(Boolean).join(' '));
  const textQ = readAll ? text + `<div class="sense">${readAll}</div>` : text;
  let i = 0;
  if (chs.length > 1 || t.inspect) {
    /* 선택지 칸만 보고도 무엇을 고르는지 알게, 이 일의 줄거리를 짧게 붙인다(2026-12-09 사용자: 선택지 뜨는 칸은 건너뛰어도 핵심을 바로 이해할 수 있게) */
    // 대본이 원문을 갈아 끼웠으면 줄거리도 대본에서 뽑는다. 원문과 대본은 서로 다른 이야기일 수 있다(2026-12-15 정독: 장면은 「구경꾼은 몇 없었다」, 선택지 칸은 「사람들이 둥글게 모인 한가운데서」)
    const gRaw = nameSlots(reveal(P, (t.s && t.s !== gistS ? t.s : gistS) || '', npc)), gi = npc && whoTxt !== npc.name ? gRaw.indexOf('{who}', gRaw.indexOf('{who}') + 5) : -1;
    const gist = gistOf(gi > 0 ? fill(gRaw.slice(0, gi), whoTxt, at) + fill(gRaw.slice(gi), npc.name, at) : fill(gRaw, npc ? whoTxt || npc.name : '그', at));
    const question = { gist, ask: String(t.n || '').replace('아내·남편', ((P.spouse && P.spouse.sex) || (P.sex === 'm' ? 'f' : 'm')) === 'f' ? '아내' : '남편'), text: textQ, stake: stakeOf(chs), at: t.at, month, major: ['희귀', '전설'].includes(gradeOf(t)) || t.src === '큰', options: t.inspect ? opts.concat([['상황을 더 살핀다', '단서를 조사한 뒤 결정한다']]) : opts, npc: npc && { name: npc.name, role: npc.role, per: per && per.txt }, who: npc };
    if(t.id==='sx_mihon'){question.who=null;question.npc=null;question.gist='문밖에서 들리는 낯선 목소리. 손님을 수레에 실으려 한다.';}
    i = yield question;
    if (t.inspect && i === chs.length) {
      const r = check(P, t.inspect.c, t.inspect.dc || 55, Math.min(10, P.real / 100), `조사 ${t.n}`);
      const clue = r.ok ? t.clue : '더 살펴보았지만 진상을 확정할 단서를 찾지 못했다.';
      say(P, '▸ 상황을 더 살핀다', 'pick', month); say(P, clue, r.ok ? 'ok' : 'muted', month);
      i = yield Object.assign({}, question, { text: text + '\n' + clue, options: opts });
    }
  }
  if (!Number.isInteger(i) || !chs[i]) i = 0;
  let c = chs[i]; P.curPick = c.t;
  if (LIFE.CHX) { P._ckNpc = { n: npc, y: P.year, m: P.month }; c = LIFE.CHX.vary(P, t, c, npc) || c; } // 2026-12-09: 처지(명성·외모·경지 차·악명)가 판정과 결과의 크기를 바꾼다(engine/choice.js)
  say(P, `${text}`, t.src === '큰' || t.src === '기연' ? 'big' : '', month);
  if (npc && npc.local) localIntro(P, localById(P, npc.local));
  if (chs.length > 1) say(P, `▸ ${c.t}`, 'pick', month);
  if (c._rpLine) { say(P, c._rpLine, 'bond', month); if (LIFE.RP) LIFE.RP.oweUsed(P, npc, c); }
  let stage = '성공', abPen = 1, margin = null;
  if (c.ab) {
    const fc = chs.find(x => x.c === '싸움') || (t.ch || []).find(x => x.c === '싸움') || Object.assign({}, c, { c: '싸움', ab: null }), res = abilityTry(P, c, npc); /* 같은 손 거르기(engine/choice.js)가 바탕 싸움 길을 빼도 능력 길이 기댈 싸움을 원본에서 찾는다(2026-12-21 측정: 'c' of undefined) */
    if (res === 'away') { if (npc && P.bonds.includes(npc)) npc.met = P.year; return; }
    // 싸움 선택지가 없는 장면(강자존의 시험 등)은 무공을 쓴 선택지 그대로 잇는다(2026-12-21: fc가 없어 멈췄다)
    if (res === 'win') { c = Object.assign({}, fc || c, { t: c.t, c: '없음', r: null }); stage = '성공'; }
    else { abPen = res === 'bad' ? 0.85 : 1; if (fc) c = fc; }
  }
  const freeC = c.c && !['없음', '싸움'].includes(c.c) && !c.dc && !c.dcf && !(c.bad || []).length && !(c.fum || []).length && !(c.r && typeof c.r === 'object' && (c.r.bad || c.r.fum));
  let allyNpc = null;
  if (c.c === '싸움') {
    if (!npc) { npc = makeNpc(P, '상대', [0, 1]); per = perceive(P, npc); }
    // 내 편(벗·형제)이 나오는 사건에서 싸우는 상대는 따로 있다(2026-12-02 QA: 노름빚 진 남동생을 두들겨 수하로 삼았다)
    const mine = c.foe && npc; // 사건의 {who}와 싸울 상대가 다르면 c.foe로 따로 세운다(벗·형제·다친 신참)
    if (mine) { allyNpc = npc; npc = makeNpc(P, c.foe, [0, 0]); per = perceive(P, npc); }
    meet(P, npc);
    if (/떼|무리|졸개들|관군|두목|채주|우두머리/.test(t.s + ' ' + npc.role) && !npc.men && P.R() < 0.7) { npc.men = 5 + Math.floor(P.R() * (10 + npc.realm * 15)); if (!npc.org && RE_BANDIT.test(npc.role) && P.era && P.era.banditF) npc.org = P.era.banditF; }
    // 2026-12-04 사용자: 흑도·산적·마두와 칼을 섞고 져도 살아 돌아왔다. 악당과의 싸움은 결과 표에 상처만 적혀 있어도 목숨이 걸린다(왈패·비무는 아니다)
    const spar = (LIFE.ED?.isSpar(t) || /비무|대회|도장|대련|교류전/.test(t.n)) || !!c.spar || /한 수 (받|청|겨|배|가르|부탁)/.test(c.t || '') || (P.age < 15 && t.src === '놀이' && !VILLAIN_ROLE.test(npc.role || '')), villain = !spar && (VILLAIN_ROLE.test(npc.role || '') || npc.t === '사' || npc.t === '마');
    P._woundMark = (P.wounds || []).length + ':' + (P.wounds || []).reduce((a, w) => a + (w.left || 0), 0); // 싸움이 남긴 상처를 알아보려고 싸움 전 상처 장부를 적어 둔다
    const r = t.id==='ob_clan_branch_meal' ? yield* fight(P,npc,{spar:true,quiet:true,noBout:true}) : yield* fightAsk(P, npc, t.n, { deferOath: true, sit: c._sit || t._sit, pMul: abPen, lethal: !spar && (villain || (c.bad || []).concat(c.fum || []).some(e => /death|중상/.test(e)) || /생사|습격|암살|복수|흉적/.test(t.n)), spar });
    if (r.retreat) return;
    stage = r.outcome; margin = { 대승: 25, 승: 10, 신승: 2, 패: -10, 대패: -25 }[r.stage] ?? null; P._tplFoughtLost = !r.win && !r.draw && P._woundMark !== (P.wounds || []).length + ':' + (P.wounds || []).reduce((a, w) => a + (w.left || 0), 0);
    if (npc && npc.rivalSect) { if (r.win) { P.merit += 8; say(P, `${npc.org} 사람을 꺾어 사문의 체면을 세웠다.`, 'ok'); } else P.merit = Math.max(0, P.merit - 5); }
    // 승패 줄은 fight()가 이미 남긴다(9-56). 여기서는 상대가 숨긴 경지만 덧붙인다
    if (r.stage && npc.realm !== npc.shown && per.level !== 'exact' && per.level !== 'realm') say(P, `겨뤄 보고서야 알았다. 상대는 ${npc.realm >= 4 ? REALMS[npc.realm] + '의 고수' : REALMS[npc.realm] + ' 솜씨'}였다.`, r.win ? 'ok' : 'ng', month);
  } else if (c.c && c.c !== '없음' && !freeC) { /* dc 0에 실패 글도 실패 효과도 없는 선택지(생업 책의 성품 선택)는 굴리지 않고 그대로 된다. 굴리면 "일이 꼬였다" 한 줄로 끝났다(2026-12-04 생업 세션 보고) */
    const mm = LIFE.RP ? LIFE.RP.memMod(P, npc, c) : null; // 그 사람이 나와 겪은 일이 판정을 기울인다(engine/rapport.js 7장)
    const r = check(P, c.c, c.dc || 50, mm ? mm.v : 0, `${t.src} ${t.n} ${c.t} ${LIFE.D ? LIFE.D.sitLabel(P, t, c, month) : ''}`);
    stage = r.stage; margin = r.margin;
    if (/싸움|근력|순발|반응|강골|체력/.test(c.c) && /달려|덤빈|덤벼|주먹|맞붙|붙잡|매달|들이받|밀친|밀어붙|싸운|싸우|때린|때려|걷어차|팔을 비틀|몸으로 막|막아선|막아서|뛰어든|뛰어들|멱살/.test(c.t || '') && !P.arts.some(x => !x.lock && gIdx(x.def.g) >= 1 && (x.def.roles || [x.def.role]).includes('공격'))) { P.flags.brawlN = (P.flags.brawlN || 0) + 1; if (P.age < 15) P.flags.brawlKid = (P.flags.brawlKid || 0) + 1; } // 배운 무공 없이 몸으로 부딪친 일(T26 손버릇, engine/edge.js EG.forge)
    if (mm) LIFE.RP.memSay(P, npc, mm, r, month);
    if (!c.r) { const h = aptHint(P, c.c.replace(/^자질:/, ''), r.ok), ol = (LIFE.CHX && LIFE.CHX.outLine(P, stage, c.t)) || pk(P, OUTCOME[stage]); say(P, h ? `${h} ${ol}` : ol, r.ok ? 'ok' : 'ng', month); if (!r.ok && LIFE.D) yield* LIFE.D.failCost(P, t, month); }
  }
  if (!P.alive) return;
  // 선택마다 써 둔 결과 이야기(data/outcomes.js): 상태에 맞는 변주를 고르고, 효과를 바꾸거나 더한다
  let ov = pickOutcome(P, c.r, stage, npc);
  /* 손으로 겨뤄 지고 상처까지 입었으면 싸움은 이미 적혔다. 대본의 패배 글(「칼이 팔을 스쳤다」)을 또 붙이면 상처의 크기가 엇갈린다(2026-12-16 정독: 뼈가 부러지고 등에 칼을 맞은 뒤 「소매가 붉게 젖었다」) */
  if (ov && ov.t && P._tplFoughtLost && /칼|주먹|맞섰|맞붙|합에|스쳤|베였|찔/.test(ov.t)) ov = Object.assign({}, ov, { t: '' });
  P._tplFoughtLost = false;
  // 23단계: 이류 이상 무인이 머슴·하인·왈패 패거리에게 얻어맞는 이야기는 어색하다. 들킨 것까지만 남기고, 손을 거두어 물러난 것으로 바꾼다(상처는 없앤다)
  if (ov && ov.t && P.realm >= 2 && !['대성공', '성공'].includes(stage) && COMMON_BEAT.test(ov.t)) ov = commonBeatFix(P, ov, c);
  if (ov && ov.t) { let ot = fill(reveal(P, ov.t, npc), allyNpc ? allyNpc.name : npc ? npc.name : '그', at); if (LIFE.SP && /"/.test(ot) && (allyNpc || npc)) ot = LIFE.SP.event(P, allyNpc || npc, ot);
    { /* 같은 사건에서 같은 길이 같은 끝으로 두 번 세 번(2026-12-17 정독: 「파러 갔다가 옆 패 놈들과 마주쳤다」 세 번). 두 번째부터는 지난번을 되짚는 짧은 줄로 */
      const lo = P.flags.lastOt || (P.flags.lastOt = {}); if (lo[t.id] === ot) { const good = ['대성공', '성공'].includes(stage), k = (P.flags.sameOtN = (P.flags.sameOtN || 0) + 1); ot = good ? ['이번에도 지난번처럼 풀렸다.', '해 본 길이라 손이 덜 갔다. 지난번과 같이 매듭지었다.', '같은 수가 또 통했다.'][k % 3] : ['같은 수를 또 썼다가 지난번과 똑같이 당했다.', '이번에도 그 길은 막혀 있었다. 지난번 그대로였다.', '알면서 같은 길로 갔다. 끝도 지난번과 같았다.'][k % 3]; } else lo[t.id] = ot; }
    say(P, ot, ['대성공', '성공'].includes(stage) ? 'ok' : 'ng', month); }
  else if (c.r && c.c && c.c !== '없음' && c.c !== '싸움' && !freeC) { const h = aptHint(P, c.c.replace(/^자질:/, ''), ['대성공', '성공'].includes(stage)), ol = (LIFE.CHX && LIFE.CHX.outLine(P, stage, c.t)) || pk(P, OUTCOME[stage]); say(P, h ? `${h} ${ol}` : ol, ['대성공', '성공'].includes(stage) ? 'ok' : 'ng', month); } /* 결과 표에 이 갈래 문장이 없으면 고른 뒤 아무 말 없이 넘어가던 일(2026-12-03 QA: 천년 거북 글씨 읽기 실패) */
  // 숨을 거두는 사람이 나오는 사건: 끝나면 그 사람은 세상에 없다(입적한 노승이 뒤에 떡을 들고 찾아오지 않게)
  if (npc && DYING_TPL.has(t.id)) { npc.alive = false; npc.died = P.year; P.hooks = (P.hooks || []).filter(h => h.n !== npc && h.npc !== npc); }
  // 그 사람을 베는 갈래가 이루어졌으면 그 사람도 세상에 없다(2026-12-09 143세 생: 대전에서 목을 친 내통자 류경강·황향화가 뒤에 당주로 앉고 세력 장부에 남았다)
  else if (npc && !allyNpc && KILL_CH.test(c.t || '') && ['대성공', '성공'].includes(stage) && npc.alive !== false) { npc.alive = false; npc.died = P.year; P.hooks = (P.hooks || []).filter(h => h.n !== npc && h.npc !== npc); if (P.force && Array.isArray(P.force.seats)) for (const st of P.force.seats) if (st && st.n === npc) st.n = null; }
  // 결과 카드의 "왜"(12단계 보강): 무엇으로 판정해 어떻게 됐는지를 효과마다 붙인다
  { const statN = c.c && c.c !== '없음' && c.c !== '싸움' && !freeC ? c.c.replace(/^자질:/, '') : null, good = stage === '대성공' || stage === '성공';
    P.fxWhy = c.c === '싸움' ? `${J(npc ? npc.name : '상대', '과와')}의 싸움에서 ${good ? '이겨서' : '져서'}` : statN ? `${J(statN, '이가')} ${{ 대성공: '빛을 발해서', 성공: '받쳐 줘서', 실패: '모자라서', 대실패: '크게 모자라서' }[stage]}` : `${J('「' + c.t + '」', '을를')} 택해서`;
    (P.fxNotes || (P.fxNotes = [])).push({ judge: true, k: '판정', v: c.c === '싸움' ? `싸움 · ${stage}` : statN ? `${statN} 판정 · ${stage}` : '판정 없이 정해짐', good }); }
  let eff = stage === '대성공' ? (c.ok || []).concat(c.crit || []) : stage === '성공' ? c.ok || [] : stage === '실패' ? c.bad || [] : (c.bad || []).concat(c.fum || []);
  if (ov && ov.fx) eff = ov.fx.slice(); if (ov && ov.plus) eff = eff.concat(ov.plus);
  const passed = c.c === '없음' && !(c.ok || []).length; /* 지나친 선택: 판정이 없어도 「성공」으로 잡히지만 얻은 것도 겪은 것도 없다 */
  if ((stage === '대성공' || stage === '성공') && !passed) eff = eff.concat(gradeBonus(P, t, c, stage, eff, npc));
  if (margin != null && !(ov && ov.fx)) eff = gradeEff(P, eff, c, stage, margin);
  if (stage === '실패' || stage === '대실패') eff = tameHurt(P, t, c, stage, eff, ov && ov.t);
  // 결과는 한 경로로(v3 감사 2026-12-15: 한 번 진 싸움에 상처 줄이 둘): 싸움 판이 이미 상처를 남겼으면 사건 결과표의 상처는 겹쳐 적지 않는다
  if (c.c === '싸움' && P._woundMark != null) { const now = (P.wounds || []).length + ':' + (P.wounds || []).reduce((a, w) => a + (w.left || 0), 0); if (now !== P._woundMark) eff = eff.filter(e => !/^hurt:/.test(String(e))); P._woundMark = null; }
  if (allyNpc) { yield* applyFx(P, eff.filter(e => /^bond/.test(e)), allyNpc, t); eff = eff.filter(e => !/^bond/.test(e)); }
  {const prior=P._injuryText;P._injuryText=ov?.t||null;try{yield* applyFx(P,eff,npc,t);}finally{P._injuryText=prior;}}
  P.fxWhy = null;
  if (P.alive && npc && !allyNpc && !DYING_TPL.has(t.id)) yield* regardAfter(P, t, c, stage, npc, eff, ov && ov.t, month);
  if (LIFE.V && P.alive) LIFE.V.afterUnder(P, t, c, stage, U);
  if (LIFE.D && P.alive) yield* LIFE.D.afterTpl(P, t, c, stage, npc, month);
  if ((t.id === 'lf_parent_death' || t.id === 'ms_master_dies') && npc) { npc.alive = false; npc.died = P.year; if (t.id === 'lf_parent_death' && P.house && !P.house.split && P.house.w >= 10) inheritHouse(P, npc); }
  // 반전(7단계 3-5)
  if (P.alive && P._twPre && !passed && !(npc && npc.alive === false)) { /* 죽은 사람에게 반전(숨은 신분·보은)이 붙지 않는다(2026-12-04 QA: 벤 왕서화 앞에 무사들이 무릎을 꿇고 왕서화가 말했다) */ /* 지나친 일에는 반전이 붙지 않는다(2026-12-04 QA: 열매를 지나쳤는데 먹고 중독됐다) */
    const tws = t.tw.map(n => [n, G.EVENT_TWISTS[n]]).filter(([k, x]) => x && x.when.includes(stage) && !(npc && (npc.age || 30) < 25 && ['개방 장로', '숨은 고수'].includes(k)) && !(npc && RE_BANDIT.test(npc.role || '') && ['세력의 자제', '숨은 고수', '개방 장로', '개방의 아이'].includes(k))); /* 방금 쳐부순 인신매매단 두목이 소주로 밝혀지지 않는다(2026-12-04 QA) */ // 아이·젊은이가 장로나 숨은 고수일 수는 없다
    if (tws.length) { const [n, x] = pk(P, tws); say(P, fill(x.s, npc ? npc.name : '그', at), 'big', month); P.fxWhy = n; yield* applyFx(P, x.eff, npc, t); P.fxWhy = null; }
  }
  if (P._oathN) { const o = P._oathN; P._oathN = null; if (P.alive) yield* oath(P, o); }
  if (t.src === '기연' && !passed) { if (LIFE.T) LIFE.T.kiyonReveal(P); P.kiyon++; addAch(P, '기연'); if (P.kiyon >= 3) addAch(P, '세 번의 기연'); }
  if(LIFE.CONT)LIFE.CONT.record(P,t,c,npc,stage);
  if (LIFE.RP && P.alive) LIFE.RP.afterTpl(P, t, c, stage, npc, passed, allyNpc); // 32단계: 함께 겪은 일을 그 사람의 기억에
  if (npc && P.bonds.includes(npc)) { npc.log.push(LIFE.SOC ? LIFE.SOC.logLine(P, t, c, stage, passed) : `${P.age}세 · ${t.n}`); npc.met = P.year; know(P, npc); } // 결과 한 마디까지(engine/society.js)
}
// 상대의 마음(2026-12-04 사용자 요청): 일의 성패와 그 사람이 나를 어떻게 보았는가는 따로 간다.
// 그르쳤어도 애쓴 것을 본 사람은 벗이 되고, 해냈어도 체면이 깎인 사람은 앙금을 품는다. 비무에서 진 상대가 손을 내밀기도 한다.
// 결과 이야기나 효과가 이미 관계를 정했으면(rel·bond·hook, 적의·호의 문장) 끼어들지 않는다. 한 해에 한 번까지.
const REGARD_SKIP_PICK = /속인|속여|훔|빼앗|협박|모른 척|거절|사양|지나친|외면|달아|도망|못 본 척|피한다|물러난다|돌아선다|베어|죽인/;
const REGARD_HOSTILE = /노려|침을|욕을|원망|쫓겨|화를|이를 갈|멱살|비웃|뺨|내쫓/;
const REGARD_AGAINST = /까발|폭로|따진다|따져|고발|추궁|들이친|맞선|맞서|대든|덤빈|칼을 뽑|결판|뒤를 캔|캐서|캔다|불러낸|쫓아낸|잡아 넘|관아에|윗선에|되찾/;
const REGARD_WARM = /웃었|고마|손을 잡|술을|이름을 물|벗이|형님|아우/;
const REGARD = {
  // 그르쳤지만 마음이 닿았다. 관계는 말로 선언하지 않고 대사와 몸짓으로만, 글씨색(bond)으로 비춘다
  failWarm: {
    의: ['{who}가 엉망이 된 자리를 한참 보다가 내 어깨를 툭 쳤다. "끝까지 안 물러서더군. 다음엔 같이 하세."', '{who}가 남은 술병을 내밀었다. "네 탓만은 아니다. 한 잔 받아라." 등잔 기름이 다 닳도록 이야기가 이어졌다.'],
    담담: ['{who}가 내 몰골을 보더니 웃음을 터뜨렸다. "나도 처음엔 딱 그 꼴이었소." 나도 따라 웃고 말았다.', '뒷수습을 하는 내내 {who}가 옆에서 거들었다. "손은 서툴러도 마음 쓰는 건 보이는구려." 돌아가는 길이 같은 방향이었다.'],
    오만: ['{who}가 혀를 찼다. 변명 대신 고개를 숙였다. 한동안 말이 없던 {who}가 입을 열었다. "핑계를 대지 않는군. 그건 마음에 드오."'],
    탐: ['내 몫을 내려놓고 {who}의 손해부터 메웠다. {who}가 엽전을 세다 말고 나를 올려다보았다. "...별난 사람이로군. 다음에 일 있으면 먼저 부르겠소."'],
  },
  fumWarm: ['둘 다 흙바닥에 주저앉았다. {who}가 내 얼굴을 보고, 내가 {who}의 얼굴을 보았다. 누가 먼저랄 것도 없이 웃음이 터졌다. "살다 살다 이런 날이 다 있소."', '{who}는 끝까지 자리를 뜨지 않고 같이 뒤치다꺼리를 했다. 해가 질 무렵 {who}가 허리를 펴며 말했다. "오늘 일은 둘만 아는 걸로 합시다."'],
  kidPeer: ['{who}가 내 옆에 털썩 주저앉았다. "에이, 다음엔 같이 하자."', '{who}가 소매로 내 얼굴의 흙을 털어 주었다. "괜찮아. 나도 맨날 그래."', '{who}가 주머니에서 꼬깃꼬깃한 엿 한 조각을 꺼내 반으로 갈랐다. "반 줄게. 울지 마."'],
  kidWarm: ['{who}가 혀를 차더니 커다란 손으로 머리를 쓰다듬었다. "애쓴 건 안다. 밥은 먹고 다니냐?"'],
  // 해냈지만 상대 마음엔 가시가 남았다(글씨색 cold)
  winSour: {
    오만: ['사람들이 나를 치켜세우는 동안 {who}는 입을 다물고 있었다. 눈이 마주치자 {who}가 먼저 고개를 돌렸다.', '{who}가 굳은 얼굴로 포권했다. "...운이 좋았구려." 돌아서는 소맷자락이 거칠게 펄럭였다.'],
    탐: ['셈을 끝내고도 {who}는 장부를 덮지 않았다. "내 몫이 이것뿐이라…" 혼잣말 같았지만 들으라는 소리였다.', '{who}가 웃으며 술잔을 들었다. 그런데 잔을 내려놓는 소리가 유난히 컸다.'],
  },
  sparLoseWarm: ['칼끝이 목 앞에서 멈췄다. {who}가 칼을 거두고 손을 내밀었다. "좋은 칼이었소. 다음에 또 겨룹시다."', '한 끗 차이였다. {who}가 숨을 고르며 웃었다. "이렇게 손이 맞는 상대는 오랜만이오. 이름이 뭐요?"'],
  sparWinWarm: ['{who}가 떨어진 칼을 주워 들고 깊이 포권했다. "졌소. 다음에는 내가 이기겠소." 웃는 얼굴이었다.'],
  sparWinSour: ['{who}는 칼을 거두면서도 끝내 포권하지 않았다. 이를 악문 얼굴이 오래 눈에 남았다.'],
};
function* regardAfter(P, t, c, stage, npc, eff, said, month) {
  if (npc.saga || npc.legend || npc.family || npc.alive === false || npc.captive || P.age < 8) return;
  if ((P.flags.regardY || 0) === P.year) return;
  if ((eff || []).some(e => /^(rel:|bond[+-]|hook:)/.test(e))) return;
  if (/꿈/.test(t.n || '') || /꿈속|꿈에서|꿈에 /.test(String(t.s || '') + String(said || ''))) return; // 꿈속 사람은 깨어난 뒤 머리를 쓰다듬지 않는다(2026-12-16 송진 생 QA: 꿈속 노인 종석)
  if (t.noRegard || REGARD_SKIP_PICK.test(c.t || '')||/시샘|가로챈 공|후계 다툼|정략혼|가문의 수치/.test(t.n||'')) return; // 사건이 상대의 마음을 이미 대본으로 정한 경우(풍모 사건 등)
  const rels = npc.rels || [], close = rels.some(r => MY_SIDE.includes(r)), foe = rels.some(r => ['원수', '맞수'].includes(r));
  const g = temperOf(P, npc), good = stage === '대성공' || stage === '성공', s = String(said || '');
  const gap = Math.abs((npc.age || 30) - P.age);
  let line = null, fx = null, why = null;
  if (c.c === '싸움') {
    if (!/비무|대회|도장/.test(t.n) || foe || close) return;
    if (!good && (g === '의' || g === '담담') && P.R() < 0.35) { line = pk(P, REGARD.sparLoseWarm); fx = ['bond+15', Math.abs(npc.realm - P.realm) <= 1 ? 'rel:맞수' : 'rel:벗']; why = '졌지만 칼을 알아봐서'; }
    else if (good && g === '의' && P.R() < 0.3) { line = pk(P, REGARD.sparWinWarm); fx = ['bond+10', 'rel:아는 사람']; why = '이긴 뒤 예를 갖춰서'; }
    else if (good && g === '오만' && P.R() < 0.3) { line = pk(P, REGARD.sparWinSour); fx = ['bond-10', 'hook:앙금:2:5']; why = '꺾인 체면 때문에'; }
  } else if (!good) {
    if (close || foe || FOE_ROLE.test(npc.role || '') || REGARD_HOSTILE.test(s)) return;
    if (REGARD_AGAINST.test(String(c.t || '')) || /^(sd|md)_/.test(t.id || '')) return; /* 그 사람에게 맞선 일(사기를 까발린다·따진다·들이친다)을 그르쳤는데 「나도 처음엔 딱 그 꼴이었소」 하며 벗이 되었다(2026-12-15 정독: 주사위를 바꿔 쥔 노름판 물주) */
    const kind = /성품|풍모/.test(c.c || '') ? 0.15 : 0;
    const p = ({ 의: 0.4, 담담: 0.28, 오만: 0.1, 탐: 0.12 }[g] || 0.2) + kind + (stage === '대실패' ? 0.05 : 0);
    if (P.R() >= p || !check(P, '성품', 45, 0).ok) return;
    const kidRole = /아이|꼬마|동무|또래|소년|소녀/.test(npc.role || '') || (npc.age != null && npc.age < 16);
    const adult = P.age < 16 && !kidRole && gap >= 15;
    if (P.age < 16 && kidRole) { line = pk(P, REGARD.kidPeer); fx = ['bond+12', 'rel:벗']; why = '같이 겪어서'; }
    else line = adult ? pk(P, REGARD.kidWarm) : stage === '대실패' ? pk(P, REGARD.fumWarm) : pk(P, REGARD.failWarm[g] || REGARD.failWarm.담담);
    if (!fx) fx = adult ? ['bond+12', 'rel:아는 사람'] : gap > 25 ? ['bond+15', 'rel:아는 사람', 'hook:연:2:6'] : ['bond+18', 'rel:벗'];
    why = why || (stage === '대실패' ? '크게 망쳤지만 함께 겪어서' : '그르쳤지만 애쓴 것을 보아서');
  } else {
    if (close || REGARD_WARM.test(s) || !(g === '오만' || g === '탐')) return;
    if (!c.c || c.c === '없음' || P.age < 16) return; // 2026-12-09 QA: 판정 없는 선택(엽전을 준다·집에 간다)이나 아이의 일에 「운이 좋았구려」가 붙었다
    if (P.R() >= (stage === '대성공' ? 0.3 : 0.18)) return;
    line = pk(P, REGARD.winSour[g]); fx = ['bond-12', 'hook:앙금:2:6']; why = g === '오만' ? '해냈지만 체면을 건드려서' : '해냈지만 제 몫이 줄었다 여겨서';
  }
  if (!line) return;
  P.flags.regardY = P.year;
  { let ln = fill(line, npc.name, atText(P, t.at)); if (LIFE.SP && /"/.test(ln)) ln = LIFE.SP.event(P, npc, ln); /* 대사는 그 사람의 말 단계로(2026-12-17 정독: 허혁이 「꼴이었소」) */ say(P, ln, /^bond\+/.test(fx[0]) ? 'bond' : 'cold', month); }
  P.fxWhy = why; yield* applyFx(P, fx, npc, t); P.fxWhy = null;
  (P.regardLog = P.regardLog || []).push({ y: P.year, k: why, t: t.id });
}
// 결과는 둘로 갈리지 않는다: 문턱을 얼마나 넘었는지(margin)에 따라 얻는 양과 확률이 오르내리고, 실패해도 건지는 것이 있고, 간신히 이기면 대가가 따른다
// 이야기를 움직이는 효과(인연·실마리·특성·자리)는 결과 문장과 어긋나지 않게 그대로 두고 양과 확률만 바꾼다
const QUANT = /^(wealth|fame|real|merit|qi|bond|rep|infamy)([+-])(\d+(?:\.\d+)?)(.*)$/;
function gradeEff(P, eff, c, stage, margin) {
  const good = stage === '대성공' || stage === '성공';
  const k = good ? clamp(0.75 + margin / 40, 0.45, 1.6) : clamp(1.15 + margin / 50, 0.55, 1.3); // 성공은 넉넉할수록 더 얻고, 실패는 아깝게 질수록 덜 잃는다
  const out = [];
  for (const e of eff) {
    let m;
    if ((m = e.match(QUANT))) { const gain = m[2] === '+'; const v = +m[3] * (gain === good ? k : 1 / k); out.push(`${m[1]}${m[2]}${Math.max(1, Math.round(v))}${m[4]}`); continue; }
    if ((m = e.match(/^chance:(\d+):(.+)$/))) { out.push(`chance:${clamp(Math.round(+m[1] * (good ? k : 1)), 1, 95)}:${m[2]}`); continue; }
    out.push(e);
  }
  if (!good) {
    // 실패해도 건지는 것: 성공 쪽의 경험·연마·인연 가운데 일부를 작게
    const salv = (c.ok || []).filter(e => /^(real|grow|bond|rep)/.test(e));
    for (const e of salv) if (P.R() < clamp(0.35 + margin / 60, 0.08, 0.5)) { const m = e.match(QUANT); out.push(m ? `${m[1]}+${Math.max(1, Math.round(+m[3] * 0.4))}` : e); }
    if (!out.some(e => /^real\+/.test(e)) && margin > -15 && P.R() < 0.5) out.push('real+5');
  } else if (margin < 6) {
    // 간신히 해냈다: 실패 쪽의 가벼운 대가 하나가 따라올 수 있다
    const cost = (c.bad || []).filter(e => /^(wealth-|hurt:경상|fame-|rep-|bond-)/.test(e));
    if (cost.length && P.R() < 0.35) out.push(pk(P, cost));
  }
  return out;
}
// 22단계(docs/p22-events.md 5장): 보상의 크기는 사건의 무게를 따른다.
// 효과마다 값어치를 매겨, 드묾·희귀·전설(기연·큰 사건은 한 등급 위로) 사건을 해냈는데 값어치가 모자라면 판정 갈래에 맞는 보상을 채운다.
// 흔한 일은 작게 둔다. 대성공이면 문턱이 1.5 오른다
const GRADE_TARGET = { 일상: 0, 흔함: 0, 드묾: 2.5, 희귀: 4, 전설: 6 };
function fxWorth(e) {
  let m;
  if ((m = e.match(/^fame\+(\d+)/))) return Math.min(4, +m[1] / 150);
  if ((m = e.match(/^wealth\+(\d+)/))) return Math.min(4, +m[1] / 40);
  if ((m = e.match(/^chance:(\d+):(.+)$/))) return fxWorth(m[2]) * +m[1] / 100;
  if (/^wealth%\+/.test(e)) return 2; if (/^(art|manual):/.test(e)) return /절세|상승|완본|신공/.test(e) ? 6 : 3;
  if (/^(pill|weapon):/.test(e)) return 4; if (/^qi\+/.test(e)) return 3; if (/^trait:[^-]/.test(e)) return 2.5;
  if (/^rel:(스승|제자|의형제|벗|은혜 입은 이|수하|정인|배우자)/.test(e)) return 1.5; if (/^men\+/.test(e)) return 1.5;
  if (/^(enlight|realm\+1)$/.test(e)) return 3; if (/^(rank|rung)\+1$/.test(e)) return 2.5; if (/^epithet/.test(e)) return 2;
  if (/^grow:/.test(e)) return 0.3; if (/^real\+/.test(e)) return 0.5; if (/^rep\+/.test(e)) return 0.7; if (/^bond\+/.test(e)) return 0.3; if (/^(heal|treat)/.test(e)) return 1;
  return 0;
}
/* 2026-12-16 1배 QA: 돈을 쥐여 주고 물린 인신매매 거간이 「도와준 일」을 갚으러 왔다. 사람을 파는 자·빚을 뜯는 자도 적 쪽이다 */
const FOE_ROLE = /적|흉|살수|자객|추격|추살|배신|원수|도적|산적|마두|복면|두목|채주|왈패|협박|첩자|사기|독객|인신매매|납치|유괴|고리대|빚쟁이|포주|깡패|건달|탐관|세작|간자/;
function gradeBonus(P, t, c, stage, eff, npc) {
  let g = gradeOf(t);
  if ((t.src === '큰' || t.src === '기연') && (g === '흔함' || g === '일상')) g = '드묾';
  const target = (GRADE_TARGET[g] || 0) + (stage === '대성공' && GRADE_TARGET[g] ? 1.5 : 0);
  if (!target || eff.reduce((a, e) => a + fxWorth(e), 0) >= target) return [];
  const lv = P.realm, k = g === '드묾' ? 1 : g === '희귀' ? 3 : 8, st = (c.c || '').replace(/^자질:/, '');
  const out = [];
  const friend = npc && !npc.family && !FOE_ROLE.test(npc.role || '') && !(npc.rels || []).some(r => ['원수', '맞수'].includes(r)) && !(c.ok || []).concat(c.bad || []).some(e => /mark:payoff/.test(e)) && t.src !== '흑도'; /* 돈으로 물린 일·사파 바깥 사람의 칸(흑도)은 은혜가 아니다 */
  if (c.c === '싸움') out.push(`fame+${Math.round(150 * k * (1 + lv * 0.6))}`, `real+${15 * k}`);
  else if (['정신력', '의지', '이해', '심성', '오성'].includes(st)) out.push(`qi+${2 * k + lv}`, `chance:${20 * k}:enlight`);
  else if (['성품', '풍모'].includes(st) && friend) out.push('bond+15', 'rel:은혜 입은 이');
  else if (['근력', '순발', '지속', '반응', '체력', '강골', '정교', '유연', '근골'].includes(st)) out.push(`real+${12 * k}`, `grow:${st === '근골' ? '근질' : st}:0.04`);
  else if (friend) out.push('bond+15', 'rel:은혜 입은 이');
  else out.push(`wealth+${Math.round(8 * k * (1 + lv * lv * 0.5))}`);
  if (g === '희귀') out.push(P.R() < 0.5 ? 'pill:중품' : 'manual:다음 등급');
  if (g === '전설') out.push('pill:상품', 'enlight');
  return out;
}
LIFE.gradeBonus = gradeBonus; LIFE.fxWorth = fxWorth;
// 억지 부상 정리(2026-12-04 사용자: 도박수를 둔 것도 아닌데 억지스럽게 다치는 일이 많다)
//  사건 판정에 실패해 다치는 것은 몸을 걸고 위험을 무릅쓴 선택일 때만이다: 싸움, 뛰어들기·벼랑·몰래 들기·맞서기 같은 행동, 산적·불·물난리 같은 위험한 자리.
//  위험한 자리에서 조심스러운 선택을 했거나, 평범한 선택인데 결과 글에 다친 일이 적혀 있으면 가볍게만 다친다. 글에 없으면 상처도 없다. 위중한 상처는 몸을 건 선택의 대실패에서만 나온다
const RISK_ACT = /싸우|싸움|칼을|칼로|검을 뽑|쳐들어|쳐낸|친다|덮친|덮쳐|뚫는|뚫고|막아선|막아 선|맞선|맞서|물린다|걷어차|붙잡|잡는다|잡아 온|쫓는다|쫓아|뛰어든|뛰어들|벼랑|절벽|낭떠러지|지붕|성벽|담을 넘|담장을|물에 들|물속|건진다|헤엄|불길|불 속|숨어든|숨어 든|들어간다|쳐들|매복|기습|토벌|앞장|대신 맞|받아 낸|받아낸|사냥|업고|업혀|침을 맞|작두|독을|맛본다|먹어 본다|줄에 오|나무 위로|기어 |끝까지 버틴/;
const RISK_SCENE = /산적|수적|해적|녹림|흑도|마적|마교|마두|살수|자객|복면|흉적|습격|도적|강도|불길|불이 번|불난|불타|화재|홍수|물난리|큰물|짐승|호랑이|늑대|곰이|멧돼지|독사|함정|진법|나한진|벼랑|절벽|전쟁|난리|포위|토벌|칼부림|결투|생사|주화입마|역류/;
const HURT_TXT = /피를|피가|피투성|베였|베이|베인|찍었|찍혔|부러|다쳤|다친|쓰러졌|쓰러져|얻어맞|두들겨|맞았|맞아|상처|멍이|멍든|토했|화살|데었|삐었|굴러|떨어졌|떨어져|물렸|할퀴|찢|박혔|꺾였|기혈|내상|피멍|절뚝|앓아|몸져/;
function tameHurt(P, t, c, stage, eff, ovT) {
  if (!eff.some(e => /^hurt:/.test(e))) return eff;
  const bold = c.c === '싸움' || RISK_ACT.test(c.t || ''), scene = RISK_SCENE.test(`${t.n || ''} ${t.s || ''}`);
  const told = HURT_TXT.test(String(ovT || ''));
  return eff.map(e => {
    const m = String(e).match(/^hurt:([^:]+)(:.*)?$/); if (!m) return e;
    if (bold) return stage === '실패' && m[1] === '위중' ? `hurt:중상${m[2] || ''}` : e; // 몸을 건 선택: 적힌 대로(위중은 대실패에서만)
    if (scene || told) return `hurt:경상${m[2] || ''}`; // 위험한 자리의 조심스러운 선택, 또는 글에 다친 일이 적힌 평범한 선택: 가볍게
    return null; // 평범한 선택에 글에도 없는 상처는 없다
  }).filter(Boolean);
}
const COMMON_BEAT = /(머슴|하인|하졸|포졸|일꾼|장정|마을 사람|패거리|왈패|졸개)[^.]*(맞았|몽둥이|두들|매를|얻어)/;
function commonBeatFix(P, ov, c) {
  const sents = String(ov.t).match(/[^.]+\./g) || [String(ov.t)], beat = x => /(맞았|몽둥이|두들|매를|얻어|맞고)/.test(x);
  const retreat = pk(P, ['저런 이들에게 손을 썼다가는 사람이 다친다. 손을 거두고 물러났다.', '칼을 뽑을 일은 아니었다. 소매를 털고 물러났다.', '맞서면 다칠 쪽은 저들이었다. 일을 접고 돌아섰다.']);
  let used = false; const out = [];
  for (const x of sents) {
    if (!beat(x)) { out.push(x.trim()); continue; }
    const rest = x.match(/(?:맞았고|맞고|두들겨 맞고)\s*(.+)$/);
    if (!used) { out.push(retreat); used = true; }
    if (rest && !beat(rest[1])) out.push(rest[1].trim());
  }
  const base = ov.fx || ['bad', 'fum'].flatMap(k => c[k] || []);
  return Object.assign({}, ov, { t: out.join(' '), fx: base.filter(e => !/^hurt:|^death:/.test(e)) });
}
LIFE.commonBeatFix = commonBeatFix;
function noteFx(P, e) {
  const why = P.fxWhy; if (!why) return;
  let m, k = null, v = null;
  if ((m = e.match(/^grow:([^:]+)(?::(-?[\d.]+))?$/))) { k = m[1]; v = m[2] == null ? '단련됨' : +m[2] < 0 ? '조금 무뎌짐' : +m[2] <= 0.02 ? '아주 조금 늘었다' : '조금 늘었다'; }
  else if ((m = e.match(/^chance:\d+:/))) return;
  else if (/^fame/.test(e)) k = '명성'; else if (/^infamy/.test(e)) k = '악명'; else if (/^wealth/.test(e)) k = '재산';
  else if (/^real/.test(e)) k = '실전'; else if (/^(art|manual|book):/.test(e)) k = '무공';
  else if ((m = e.match(/^trait:(-?)(.+)$/))) { k = m[1] ? '특성 사라짐' : '특성'; }
  else if (/^(rel|bond|castrel|meet)/.test(e)) k = '인연'; else if (/^(qi|pill)/.test(e)) k = '내공'; else if (/^men/.test(e)) k = '수하';
  else if (/^align/.test(e)) { k = '성향'; v = e.includes('+') ? '정(正) 쪽으로 기울었다' : '사(邪) 쪽으로 기울었다'; }
  else if (/^(rank|merit|rep)/.test(e)) k = '직위'; else if (e === 'enlight' || e === 'realm+1') { k = '깨달음'; v = '돌파의 계기를 얻었다'; }
  else if (e === 'move') k = '이동';
  else if (e === 'study') { k = '눈여겨봄'; v = '다음에 그와 싸우면 움직임이 읽힌다'; }
  else if (/^next:/.test(e)) { k = '이어질 일'; v = '이 일은 여기서 끝나지 않았다'; }
  if (k) (P.fxNotes || (P.fxNotes = [])).push({ k, v, why });
}
function* applyFx(P, list, npc, t) {
  for (const e of list || []) {
    if (!P.alive) return;
    noteFx(P, e);
    let m;
    if ((m = e.match(/^fame([+-])(\d+)$/))) addFame(P, (m[1] === '-' ? -1 : 1) * +m[2], 'fame');
    else if ((m = e.match(/^infamy\+(\d+)$/))) addFame(P, +m[1], 'infamy');
    // 12단계 4장: 적힌 냥수 그대로(재산에 비례해 불리지 않는다). 재산에 비례하는 일은 wealth%±N
    else if ((m = e.match(/^wealth([+-])(\d+(?:\.\d+)?)$/))) { const v = (m[1] === '-' ? -1 : 1) * +m[2] * (LIFE.TF ? LIFE.TF.mul(P, m[1] === '-' ? '재산 감소' : '재산 증가') * (/도박|노름|투전|주사위/.test(P._lastCk || '') ? LIFE.TF.mul(P, '재산 변동') : 1) : 1); P.wealth = Math.max(0, P.wealth + v); if (Math.abs(v) >= 1) say(P, `${v > 0 ? '들어온 돈' : '나간 돈'} ${money(Math.abs(v))}.`, 'muted'); }
    else if ((m = e.match(/^wealth%([+-])(\d+)$/))) { const v = Math.round(P.wealth * +m[2] / 100) * (m[1] === '-' ? -1 : 1); P.wealth = Math.max(0, P.wealth + v); if (v) say(P, `${(q => q >= 50 ? '재산의 절반 넘게' : q >= 25 ? '재산의 사분의 일 넘게' : '재산의 일부')(Math.abs(+m[2]))}, ${money(Math.abs(v))}${v > 0 ? '이 늘었다' : '을 잃었다'}.`, v > 0 ? 'ok' : 'ng'); }
    else if ((m = e.match(/^align([+-])(\d+)$/))) P.align = clamp(P.align + (m[1] === '-' ? -1 : 1) * +m[2], -100, 100);
    else if ((m = e.match(/^real\+(\d+)$/))) P.real = Math.min(1000, P.real + +m[1] * mulOf(P, 'real'));
    else if (e === 'rungup') rungUp(P); // 생업 관문을 넘었다
    else if ((m = e.match(/^mark:(\w+)$/))) { P.flags[m[1]] = { y: P.year, who: npc ? npc.name : null, role: npc ? npc.role : null }; } // 뒤에 이어질 일을 위한 표시(예: 돈으로 덮은 일)
    else if ((m = e.match(/^comp\+(\d+)$/))) { const c = LIFE.D && LIFE.D.compOf ? LIFE.D.compOf(P) : null; if (c) { c.bond += +m[1]; c.trust = (c.trust || 0) + +m[1]; } } // 동행에게 맡긴 일: 동행의 정과 믿음이 오른다
    else if ((m = e.match(/^bond([+-])(\d+)$/))) { if (npc) { meet(P, npc); npc.bond += m[1] === '-' ? -Math.round(+m[2] * bondRate(P, '적대')) : Math.round(+m[2] * bondRate(P)); if (m[1] === '+') localHelp(P, npc, 1); } }
    else if ((m = e.match(/^shade\+(\d+)$/))) addShade(P, +m[1], t, npc);
    else if ((m = e.match(/^rel:(-?)(.+)$/))) { if (npc && !m[1] && m[2] === '스승' && (npc.realm <= P.realm || P.age > 45)) m = ['rel:벗', '', '벗']; // 24단계: 나보다 높지 않은 이나 마흔 중반 넘어 만난 이는 스승이 아니라 벗이 된다
      if (npc && !m[1] && /중매/.test(npc.role || '') && ['배우자', '혼약', '정인', '마음에 둔 사람'].includes(m[2])) { const mate = (LIFE.LOVE && LIFE.LOVE.high(P) && LIFE.LOVE.fitMate(P)) || makeNpc(P, t && t.id === 'lk_f_suitors' ? '비단 가게 맏아들' : P.sex === 'm' ? '혼담이 오간 집 규수' : '혼담이 오간 집 공자', [-2, 0], { sex: P.sex === 'm' ? 'f' : 'm' }); /* 2026-12-09: '마음에 둔 사람'도 중매쟁이 할미가 아니라 그 집 사람에게. 처지가 높으면 그 처지의 집안 자제 */ say(P, `${J(npc.name, '이가')} 말한 집에서 사주단자가 왔다. 상대는 ${mate.name}이라 했다.`, 'bond'); npc = mate; } // 22단계: 중매쟁이 본인과 맺어지지 않게
      if (npc && !m[1] && ['배우자', '혼약', '정인', '마음에 둔 사람'].includes(m[2]) && ((npc.rels || []).some(r => ['제자', '스승', '자식', '손주', '형제자매', '아버지', '어머니', '가족'].includes(r)) || Math.abs((npc.age ?? P.age) - P.age) > 20 || P.age >= 70)) { meet(P, npc); continue; } // 2026-12-09: 백 살 넘은 천하제일인이 열 몇 살 제자 지망생과 「혼사」로 혼례를 올렸다. 제자·식구, 스무 살 넘게 차이 나는 사람, 일흔 넘은 몸에게 짝의 연을 붙이지 않는다
      if(npc&&!m[1]&&m[2]==='맞수'&&npc.rels.some(r=>['수하','제자'].includes(r))){meet(P,npc);continue;}
      if (npc && !m[1] && m[2] === '맞수' && !npc.drawnY && !(npc.rels || []).includes('맞수')) { meet(P, npc); npc.rivalry = (npc.rivalry || 0) + 1; continue; } // 맞수는 겨뤄서 승부가 나지 않은 사람만(2026-12-09 사용자). 그 전까지는 경쟁심만 남는다
      if (npc && !m[1] && m[2] === '원수' && LIFE.ORG && !LIFE.ORG.grudgeGate(P, npc, list, t)) { meet(P, npc); continue; } // 26단계: 사소한 일 한 번으로 원수가 되지 않는다. 앙금이 쌓여야 한다
      if (npc) { meet(P, npc); if (m[1]) npc.rels = npc.rels.filter(r => r !== m[2]); else if (!npc.rels.includes(m[2]) && !(KIN_REL.has(m[2]) && npc.rels.some(r => KIN_REL.has(r)))) { meet(P,npc,m[2]); if (t && (TRADE_SRC.has(t.src) || /^en_/.test(t.id || '')) && TRADE_REL.has(m[2])) npc.trade = P.career || 1; /* 생업 사건에서 맺은 사부·맞수·도제는 무공 쪽과 가른다 */ if (['원수', '맞수'].includes(m[2])) npc.feud = { y: P.year, t: t ? t.n : (P.fxWhy || ''), pick: P.curPick || '' }; relHook(P, npc, m[2]); if (m[2] === '은혜 입은 이') addHook(P, { k: '보은', n: npc, due: P.year + 2 + Math.floor(P.R() * 6), why: t ? `「${t.n}」 때 도와준 일` : '도와준 일' }); } } }
    else if ((m = e.match(/^hurt:([^:]+)(?::(.+))?$/))) { /* hurt:중상:얼굴 — 글이 정한 자리를 다친다 */ const lv = { 경상: 1, 중상: 2, 위중: 3 }[m[1]] || 1, st = ((P.fxWhy || '').match(/^(\S+) 판정|^(\S+?)[이가] (?:빛을|받쳐|모자라서|크게)/) || []).slice(1).find(Boolean); /* fxWhy는 「의지가 모자라서」 꼴이다. 옛 정규식이 못 읽어 마음의 실패가 얼굴 상처가 되던 일(2026-12-04) */
      // 판정 실패의 상처는 실패한 갈래를 따른다: 몸을 쓰다 실패하면 외상, 기를 다루다 실패하면 내상, 마음·머리를 쓰다 실패하면 몸져눕는다
      const kind = LIFE.ED?.injuryKind(P._injuryText) || (LIFE.ED?.wound(P,P._injuryText) ? '외상' : !st || /싸움/.test(P.fxWhy || '') ? null : ['정신력', '이해'].includes(st) ? '내상' : ['근력', '체력', '순발', '지속', '반응', '유연', '정교', '강골', '근골'].includes(st) ? '외상' : '병');
      if (kind === '병' && lv === 1 && P.R() < 0.5) say(P, '며칠 앓아누웠다가 털고 일어났다.', 'muted'); else hurtMe(P, lv, m[2] ? { kind: '외상', part: m[2] } : kind ? { kind } : {}); }
    else if ((m = e.match(/^death:(\d+)$/))) { if (P.R() * 100 < +m[1] * 0.5) die(P, t ? `${t.n}에서 목숨을 잃었다` : '목숨을 잃었다', 'combat'); }
    else if ((m = e.match(/^poison:(.+)$/))) { if(LIFE.STA){LIFE.STA.expose(P,m[1],.7,{realm:P.realm});continue;} if (!fxAll(P, 'special').flat().includes('독 면역')) { P.poison = 1; P.cnt = P.cnt || {}; P.cnt.중독 = (P.cnt.중독 || 0) + 1; say(P, '독이 몸에 스몄다.', 'ng'); } }
    else if ((m = e.match(/^grow:([^:]+):(-?[\d.]+)$/))) { if (+m[2] >= 0) grow(P, m[1], +m[2]); else if (P.st[m[1]] != null) P.st[m[1]] *= 1 + +m[2]; }
    else if ((m = e.match(/^grow:(.+)$/))) grow(P, m[1], 0.06);
    else if ((m = e.match(/^chance:(\d+):(.+)$/))) { if (P.R() * 100 < +m[1]) yield* applyFx(P, [m[2]], npc, t); }
    else if ((m = e.match(/^treat:([\d.]+)$/))) { if (!treatWound(P, +m[1])) {} else say(P, '상처가 한결 나아졌다.', 'ok'); }
    else if (e === 'study') { if (npc) { (P.studied = P.studied || {})[npc.id || npc.name] = 1.15; } }
    else if ((m = e.match(/^next:([^:]+):(\d+)$/))) { (P.followUps = P.followUps || []).push({ id: m[1], y: P.year + +m[2], npc: npc ? npc.name : null, from: t ? t.n : null, pick: P.curPick || null, y0: P.year, m0: P.month }); }
    else if ((m = e.match(/^time-(\d+)$/))) P.flags.timeUsed = (P.flags.timeUsed || 0) + +m[1];
    else if (e === 'enlight') { P.trigger = Math.max(P.trigger, 1); }
    else if ((m = e.match(/^art:(.+)$/)) && m[1] !== '견식' && P.age < 10 && !P.member && LIFE.D && LIFE.D.kidBody) { // 열 살 전 아이는 초식보다 몸이 먼저다(2026-12-04)
      if (!P.flags.artLater) P.flags.artLater = { g: m[1], id: npc ? npc.id : null };
      say(P, npc && npc.name ? `${J(npc.name, '은는')} 내 팔다리를 주물러 보고 고개를 저었다. "뼈가 아직 무르다. 초식보다 다리가 먼저다. 열 살이 넘거든 다시 오너라." 그날부터 배운 대로 아침마다 뛰고 버텼다.` : '아직 뼈가 덜 여물었다. 초식 대신 아침마다 뛰고 버티는 것부터 했다.', 'muted');
      LIFE.D.kidBody(P, 0.06);
    }
    else if ((m = e.match(/^art:(.+)$/))) { if (!(LIFE.W && LIFE.W.eventArt(P, m[1], npc, t, list))) giveArt(P, m[1], npc, '전수받았다'); } // 25단계: 처음 본 사람이 무공을 통째로 넘기지 않는다
    else if ((m = e.match(/^manual:(.+)$/))) { const g = m[1] === '완본' ? '절세' : m[1], dc = 50 + gIdx(g) * 8; if (check(P, '학식', dc).ok) giveArt(P, g, null, '비급으로 익히기 시작했다'); else { const gi = g === '다음 등급' ? Math.min(5, (mainArt(P) ? gIdx(mainArt(P).def.g) : 0) + 1) : Math.max(0, gIdx(g)); say(P, '비급을 얻었지만 당장은 해독하지 못했다.', 'ng'); stashBook(P, pickArtDef(P, gi, null), dc, '사건'); } }
    else if ((m = e.match(/^pill:(.+)$/))) {if(LIFE.FOUNDATION&&!LIFE.FOUNDATION.hasDan(P))keepPill(P,m[1],'이번 일',`약은 함부로 삼키지 않고 싸 두었다. 먼저 운기와 약성을 배워야 한다.`);else yield* eatPill(P,m[1]);}
    else if ((m = e.match(/^qi\+(\d+)$/))) { P.pqi += +m[1]; say(P, +m[1] >= 20 ? '몸 안에 기운이 차올랐다. 다스려 녹이면 내공이 될 것이다.' : '몸 안에 기운이 조금 고였다.'); }
    else if ((m = e.match(/^weapon:(.+)$/))) { const lv = { 명병: 1, 보검: 2, 신병이기: 3 }[m[1]] || 1; if (lv > P.weapon) { P.weapon = lv; say(P, `${J(m[1], '을를')} 손에 넣었다.`, 'big'); } }
    else if ((m = e.match(/^trait:(-?)(.+)$/))) { m[2] = TA(m[2]); const tr = [...G.TRAITS, ...G.TRAITS_MINOR, ...(G.TRAITS_ACQ || []), ...(G.TRAITS_EVENT || []), ...(G.TRAITS_LIFE || []), ...(G.TRAITS_AGE || [])].find(x => x.n === m[2]); if (m[1]) { if (LIFE.D) LIFE.D.traitOff(P, m[2]); P.traits = P.traits.filter(x => x.n !== m[2]); } else if (tr && !hasTrait(P, tr.n)) { for (const x of P.traits.filter(x => traitClash([tr], x))) loseTrait(P, x.n, `「${tr.n}」${J(tr.n, '이가').slice(-1)} 생기며`); /* 반대 특성은 함께 지니지 않는다(2026-12-04 QA: 물과 친함·물이 무서움) */ P.traits.push(tr); if (LIFE.D) LIFE.D.traitOn(P, tr); say(P, `특성 「${tr.n}」${J(tr.n, '이가').slice(-1)} 붙었다.`, 'big'); } }
    else if ((m = e.match(/^skill\+(\d+)$/))) { const c = P.career || (P.age < 16 && P.flags.homeCareer); if (c) P.skill[c] = Math.min(1000, (P.skill[c] || 0) + +m[1]); } // 아이는 거드는 가업의 손이 는다
    else if (e === 'rung+1') { if (P.career) yield* careerPromote(P, true); }
    else if (e === 'rank+1') { if (P.member) promote(P, 'merit'); }
    else if (e === 'realm+1') { P.trigger = 2; }
    else if ((m = e.match(/^thread:(.+)$/))) { if (G.EVENT_THREADS[m[1]] && !P.threads.some(x => x.k === m[1])) { P.threads.push({ k: m[1], step: 0, npc, from: t ? t.n : null, y: P.year, m: P.month }); say(P, `— 「${m[1]}」의 실마리가 생겼다.`, 'thread'); } }
    else if ((m = e.match(/^land:(.+)$/))) { if (LIFE.BD) LIFE.BD.fxLand(P, m[1]); } // 영역(engine/bound.js): land:이름|종류|방식|수입
    else if ((m = e.match(/^landfx:(.+)$/))) { if (LIFE.BD) LIFE.BD.fxLandFx(P, m[1]); }
    else if ((m = e.match(/^vassal:(.+)$/))) { if (LIFE.BD) LIFE.BD.fxVassal(P, m[1], npc); } // 하위 세력: vassal:종류:사정
    else if ((m = e.match(/^count:(.+)$/))) { P.deeds[m[1]] = (P.deeds[m[1]] || 0) + 1; if (m[1] === '술' && LIFE.V) LIFE.V.latent(P, ['drink'], true); if (m[1] === '파문 위기') ruleBreak(P, '문규'); if (m[1] === '술') ruleBreak(P, '음주'); }
    else if ((m = e.match(/^rep([+-])(\d+)$/))) { const v = (m[1] === '-' ? -1 : 1) * +m[2]; const fid = (npc && (npc.fid || facIdByName(P, npc.org))) || (P.member && P.member.fid); repAdd(P, fid, v); if (P.member && fid === P.member.fid) P.merit += v / 2; }
    else if ((m = e.match(/^epithet:(.+)$/))) makeEpithet(P, m[1]);
    else if ((m = e.match(/^found:(.+)$/)) && !P.force) { const kind = m[1] === 'auto' ? (P.align <= -20 ? (P.flags.expelled || P.realm >= 3 ? '방회' : '산채') : '문파') : m[1]; const nm = forceName(P, kind); if (!P.member || (yield* leaveGate(P, `${J(kind, '을를')} 세우러 산문을 나가겠다고`))) foundForce(P, kind, P.epithet ? nm[2] : nm[1]); }
    else if ((m = e.match(/^men([+-])(\d+)$/))) { if (m[1] === '+') gainMen(P, +m[2], '사람들 가운데'); else loseMen(P, +m[2]); }
    else if (e === 'biz+1') { P.biz = (P.biz || 0) + 1; say(P, '가진 것이 하나 늘었다.', 'ok'); }
    else if (e === 'biz-1') { if (P.biz) { P.biz--; say(P, P.biz ? `가게 하나를 잃었다. 남은 것이 ${P.biz}곳이다.` : '가게를 잃었다.', 'ng'); } } // 생업의 저점: 불이 나거나 빚에 넘어가거나
    else if (e === 'rungdown') { const c = careerDef(P.career); if (c && P.rung > 0) { P.rung--; P.flags['rung_' + c.id] = P.rung; P.skill[c.id] = Math.min(P.skill[c.id] || 0, careerFrame(c).th[P.rung + 1] - 1); say(P, `${c.n} 일에서 자리를 잃었다: <b>${c.lad[P.rung]}</b>${J(c.lad[P.rung], '으로').slice(c.lad[P.rung].length)} 내려앉았다.`, 'ng'); } } // 송사·추문·큰 실수로 이름과 자리를 잃는다
    else if ((m = e.match(/^career:(\w+)$/))) { if (P.career !== m[1]) { setCareer(P, m[1], P.career ? '하던 일을 접고 ' : ''); P.flags.lateCareer = { c: m[1], y: P.year }; if (!P.arts.length) P.plan = '생업'; } } // 다 커서 새 생업에 들어선다(놀이패를 따라가거나 내림굿을 받거나)
    else if ((m = e.match(/^unmark:(\w+)$/))) delete P.flags[m[1]]; // 이어지던 일이 끝났다(재기에 성공하는 등)
    else if ((m = e.match(/^merit([+-])(\d+)$/))) P.merit += (m[1] === '-' ? -1 : 1) * +m[2];
    else if ((m = e.match(/^rumor:(.+)$/))) { const ks = Object.keys(G.RUMORS); const kind = m[1] === 'any' ? wpick(P, ks, k => GRADE_W[G.RUMORS[k].grade || '흔함']) : m[1]; if (G.RUMORS[kind] && !(P.rumorSeen[kind] > P.year - RUMOR_GAP[G.RUMORS[kind].grade || '흔함'])) { const R0 = G.RUMORS[kind]; P.rumorSeen[kind] = P.year; const cand = placesInRange(P, R0.where); const pl = cand.length ? pk(P, cand)[0] : P.place; const mo = Math.min(12, (P.month || 1) + 1 + Math.floor(P.R() * 3)); P.rumorQueue.push({ kind, place: pl, month: mo, until: P.year * 12 + mo + RUMOR_LIFE[R0.grade || '흔함'] }); } }
    else if (e.startsWith('qiNature:')) { const q = qn(P), k = e.split(':')[1]; if (k === 'yin') q.yy = clamp(q.yy - 5, -100, 100); if (k === 'yang') q.yy = clamp(q.yy + 5, -100, 100); if (k === 'pure') q.jeong = Math.min(100, q.jeong + 5); if (k === 'demon') q.ma = Math.min(100, q.ma + 5); }
    else if ((m = e.match(/^title(-?):(.+)$/))) { if (LIFE.V) { if (m[1]) LIFE.V.endTitle(P, m[2]); else { LIFE.V.addTitle(P, m[2], (G.PLACES2[P.place] || {}).n, { event: true, kid: P.age < 15 }); say(P, `이제 사람들이 나를 ${J('「' + m[2] + '」', '이라')} 부른다.`, 'big'); } } }
    else if (e === 'heal') { P.wounds = []; P.hurt = 0; P.poison = 0; }
    else if (e === 'move') moveTo(P, nearPlace(P, RANGE_DIST[rangeLevel(P)] > 200 ? 160 : RANGE_DIST[rangeLevel(P)]));
    else if (LIFE.F && LIFE.F.fx(P, e, npc, t)) {}
    else if (LIFE.D) LIFE.D.fx(P, e, npc, t);
  }
}
function relHook(P, npc, rel) {
  if (rel === '은혜 입은 이' && ((P.aptGain || {}).기연 || 0) < 10 && P.R() < 0.5) aptUp(P, '기연', 1); // 음덕
  if (rel === '스승') { addAch(P, '사부님'); P.teacher = npc; if (LIFE.T) LIFE.T.teacherEye(P, npc, true); }
  if (rel === '의형제') addAch(P, '결의형제');
  if (rel === '배우자' && P.spouse && P.spouse !== npc && P.spouse.alive !== false && (P.spouse.rels || []).includes('배우자')) { npc.rels = npc.rels.filter(r => r !== '배우자').concat('정인'); rel = '정인'; } // 26단계: 산 배우자가 있으면 둘째 배우자가 되지 않는다
  if (rel === '배우자') { P.spouse = npc; P.married = P.year; ruleBreak(P, '혼인'); }
  if (rel === '제자') { npc.martial = true; P.disciples++; addAch(P, '사제의 연'); if (P.member && npc.org !== facDef(P.member.fid).n && P.R() < 0.35) ruleBreak(P, '전수', '사문 밖 사람에게 사문의 무공을 가르쳤다'); }
}
function giveArt(P, g, npc, how) {
  let gi = g === '다음 등급' ? Math.min(5, (mainArt(P) ? gIdx(mainArt(P).def.g) : 0) + 1) : g === '견식' ? -1 : gIdx(g);
  if (gi === -1) { const m = mainArt(P); if (m) { m.sung = Math.min(artMax(m.def), m.sung + artMax(m.def) / 12); say(P, `견식이 넓어져 「${m.def.n}」의 이치가 깊어졌다.`); } return; }
  if (gi < 0) gi = 0;
  // 이미 그 등급 이상을 여럿 익혔으면 새 무공 대신 견식이 된다
  const known = P.arts.filter(a => gIdx(a.def.g) >= gi).length;
  if (known >= 3 && P.arts.length >= 5) { const m = trainTarget(P, '공격') || mainArt(P); if (m) { m.sung = Math.min(sungCap(P, m) / 12 * artMax(m.def), m.sung + artMax(m.def) / 12); say(P, `배운 것이 「${m.def.n}」의 견식이 되었다.`, 'art'); } return; }
  const def = pickArtDef(P, gi, npc);
  if (!def && LIFE.W) { LIFE.W.drill(P, P._wpnHint, 8, npc); return; } // 기초 무공을 다 익혔으면 손이 는다
  learn(P, def, how);
}
function pickArtDef(P, gi, npc) {
  const fid = (npc && npc.fid) || (P.member && P.member.fid);
  if (!fid && gi === 0 && LIFE.W) return LIFE.W.basicFor(P); // 25단계: 소속 없는 삼류 무공은 누구나 구하는 기초 무공뿐이다
  let a = fid ? factionArt(P, fid, gi) : null;
  // 그 세력에서 줄 무공이 없을 때 아무 문파의 무공이나 집어 오지 않는다(2026-12-09 QA: 스승의 비전으로 하북팽가 오호단문도). 상승 이상은 떠도는 무공(free)과 내 문파 것 가운데 자리가 되는 것만
  if (!a || gIdx(a.g) < gi - 1) { const pool = LIFE.ARTS_BY_G[gi].filter(x => !P.arts.some(b => b.def.n === x.n) && !(P.books || []).some(b => b.def.n === x.n) && (gi < 3 || x.f === 'free' || (P.member && x.f === P.member.fid && LIFE.T && LIFE.T.artSeat && LIFE.T.artSeat(P, facDef(x.f), x))));
    if (!pool.length && gi >= 3) return a || pickArtDef(P, gi - 1, npc); a = pk(P, pool.filter(x => x.f === 'free').length && P.R() < 0.5 ? pool.filter(x => x.f === 'free') : pool); }
  return a;
}
// 비급(12단계 5장): 해독에 실패해도 짐에 남는다. 해마다 다시 펼치고, 펼칠수록 쉬워진다
// 가짜를 알아보는 눈: 경지가 그 물건보다 세 단계 위면 펼쳐 보기만 해도 안다. 아니면 수읽기·학식으로 앞뒤를 맞춰 본다
function seeFake(P, g) {
  // 사는 자리에서 가짜를 알아보는 것은 책보다 한참 높은 눈이나 아주 밝은 눈뿐이다(2026-12-02). 대개는 익히다가 드러난다
  if (P.realm >= g + 3) return true;
  return check(P, baseOf(P, '수읽기') >= baseOf(P, '학식') ? '수읽기' : '학식', 80 + g * 10, (P.realm - g) * 6).ok;
}
function stashBook(P, def, dc, from) {
  if (!def) return;
  P.books = P.books || [];
  if (P.books.some(b => b.def.n === def.n) || P.arts.some(a => a.def.n === def.n)) return;
  P.books.push({ def, dc, tries: 0, from, year: P.year });
  say(P, `『${def.n}』(${def.g} ${def.k}) 비급을 품에 넣었다. 지금은 해독하지 못했지만 버리지 않았다.`, 'art');
}
function bookYear(P, cnt) {
  const study = (cnt.글공부 || 0) + (cnt.수련 || 0) + (cnt.폐관 || 0) + (cnt.운기 || 0);
  if (!P.books || !P.books.length || !study) return;
  const b = P.books.slice().sort((x, y) => (x.dc - x.tries * 5) - (y.dc - y.tries * 5))[0];
  const lock = artReq(P, b.def);
  if (lock && lock.some(w => HARD_REQ.test(w))) { if (!b.noted || P.year - b.noted >= 8) { b.noted = P.year; say(P, `『${b.def.n}』을 다시 펼쳤다. 아직 그릇이 모자라 뜻이 들어오지 않는다(${lock[0]}).`, 'muted'); } return; }
  b.tries++;
  const r = check(P, '학식', Math.max(25, b.dc - b.tries * 5), cnt.글공부 ? 10 : 0);
  if (r.ok) { P.books.splice(P.books.indexOf(b), 1); learn(P, b.def, b.tries > 1 ? `${b.tries}해를 붙들고 있던 비급을 마침내 풀어 익히기 시작했다` : '품고 있던 비급을 풀어 익히기 시작했다'); }
  else if (b.tries % 3 === 0) say(P, `『${b.def.n}』은 이번 해에도 반쯤만 읽혔다. 조금씩 길이 보인다.`, 'muted');
}
LIFE.books = P => P.books || [];
const PILL_NATURE = [
  { k: '순한', w: 4, t: '은은하고 순한 기운이 온몸으로 퍼졌다.', fx: q => { q.jeong = Math.min(100, q.jeong + 3); } },
  { k: '양기', w: 3, t: '뜨거운 양기가 아랫배에서 치솟았다.', fx: q => { q.yy = clamp(q.yy + 10, -100, 100); } },
  { k: '음기', w: 3, t: '서늘한 음기가 뼛속으로 스며들었다.', fx: q => { q.yy = clamp(q.yy - 10, -100, 100); } },
  { k: '극양', w: 1, t: '불덩이를 삼킨 듯한 극양의 기운이 경맥을 태웠다.', fx: q => { q.yy = clamp(q.yy + 25, -100, 100); } },
  { k: '한기', w: 1, t: '얼음 같은 한기가 단전을 얼렸다가 천천히 풀렸다.', fx: q => { q.yy = clamp(q.yy - 25, -100, 100); q.wx = q.wx || {}; q.wx.수 = (q.wx.수 || 0) + 5; } },
  { k: '청기', w: 2, t: '맑은 청기가 머릿속까지 씻어 내렸다.', fx: q => { q.jeong = Math.min(100, q.jeong + 8); } },
  { k: '독기', w: 1, t: '쓰고 탁한 독기가 섞여 있었다. 속이 뒤집혔다가 가라앉았다.', fx: q => { q.ma = Math.min(100, q.ma + 6); } },
];
function pillNature(P, g, fid) { let l = g === '내단' ? PILL_NATURE.filter(x => ['양기', '극양', '독기', '음기'].includes(x.k)) : g === '극품' || g === '상품' ? PILL_NATURE.filter(x => x.k !== '독기') : PILL_NATURE; if (fid && LIFE.ARTS_BY_F && LIFE.ARTS_BY_F[fid]) { const yy = LIFE.ARTS_BY_F[fid].reduce((a, x) => a + (x.yy === '양' ? 1 : x.yy === '음' ? -1 : 0), 0), bad = yy > 0 ? ['음기', '한기'] : yy < 0 ? ['양기', '극양'] : ['음기', '한기', '양기', '극양']; const l2 = l.filter(x => !bad.includes(x.k) && x.k !== '독기'); if (l2.length) l = l2; } /* 문파가 내리는 약은 그 문파 무공의 결을 따른다(2026-12-03 QA: 양강한 무공을 가르치는 문파가 음기 약을 내려 제 무공을 막았다) */ return wpick(P, l, x => x.w); }
// 영약(2026-12-03 사용자): 최하급~최상급 다섯 등급으로 나누고 효과를 키운다. 먹는 것 자체는 탈이 없고, 실패는 「욕심을 부려 본다」에만 있다.
// 경지가 약이 노리는 자리보다 높으면 약효가 줄고, 같은 이름의 약을 두 번 먹으면 몸이 알아 거의 받지 않는다. 문파가 내리는 약은 그 문파의 이름을 단다
const PILL_BASE = { 최하품: 8, 하품: 15, 중품: 30, 상품: 60, 극품: 120, 내단: 80 };
const PILL_FOR = { 최하품: 0, 하품: 1, 중품: 3, 상품: 4, 극품: 5, 내단: 4 };
const PILL_GN = { 최하품: '최하급', 하품: '하급', 중품: '중급', 상품: '상급', 극품: '최상급', 내단: '내단' };
const pillGN = g => PILL_GN[g] || g; LIFE.pillGN = pillGN;
const PILL_POOL = { 최하품: ['보기환', '익원환', '활혈환', '청기환', '강근환', '양원환', '고본환'], 하품: ['소청단', '보원단', '정심단', '양기단', '회기단', '청원단', '익기단'], 중품: ['정원단', '자하단', '청령단', '백보단', '소원단', '운기단', '호원단'], 상품: ['대력환', '현원단', '구전단', '자운단', '태허단', '청허단', '용호단'], 극품: ['태을금단', '구전환혼단', '천원신단', '공청단', '자부신단'] };
const SECT_SUF = { 최하품: ['기환', '보원환', '양기환'], 하품: ['청심단', '활락단', '정기환'], 중품: ['정기단', '소원단', '운령단'], 상품: ['대원단', '현기단', '진원단'], 극품: ['태원신단', '구전금단'] };
function pillName(P, g, fid) {
  if (g === '내단') return '내단';
  const ate = P.pillAte || {}, f = fid && facDef(fid); let l = [];
  if (f && ['sect', 'clan', 'demon', 'beggar'].includes(f.lad)) { const key = f.n.slice(0, 2); l = G.PILLS.filter(x => x.qi && x.q === g && x.src.includes(key)).map(x => x.n).concat((SECT_SUF[g] || []).map(t => key + t)); }
  if (!l.length) l = PILL_POOL[g] || ['환약'];
  const fresh = l.filter(n => !ate[n]); return pk(P, fresh.length ? fresh : l);
}
// 영약 계열(2026-12-14 사용자 확정): 같은 계열(백년설삼·천년설삼처럼 같은 풀, 같은 문파 단약)은 이름이 달라도 몸이 알아 두 번째부터 크게 덜 받는다.
// 최상급 영약은 평생 한 번만 듣는다. 같은 것을 다시 먹으면 약효가 없다
let PILL_FAM = null;
function pillFam(name) {
  if (!PILL_FAM) { PILL_FAM = {}; for (const x of G.PILLS || []) PILL_FAM[x.n] = { id: x.id, pur: x.pur }; for (const x of (G.HERBS || []).concat(G.BEASTS || [])) for (const a of x.ages || []) PILL_FAM[a[1]] = { id: x.id, pur: x.pur }; }
  return PILL_FAM[name] || null;
}
const PILL_PUR = { 최하품: 60, 하품: 65, 중품: 75, 상품: 85, 극품: 92, 내단: 70 };
const pillPur = (g, name) => (pillFam(name) || {}).pur || PILL_PUR[g] || 75;
function pillWorth(P, g, name) {
  const gap = Math.max(0, P.realm - (PILL_FOR[g] ?? 2)), A = P.pillAte || {}, f = pillFam(name), fk = 'fam:' + (f ? f.id : name);
  const ate = g === '내단' ? 0 : Math.max(A[name] || 0, A[fk] || 0), once = g === '극품' && !!A[name];
  return { qi: once ? 0 : (PILL_BASE[g] || 15) * Math.max(0.2, 1 - 0.2 * gap) * (1 / (1 + ate * .7)), gap, ate, once };
}
const pillMark = (P, name) => { if (!name || name === '내단') return; const A = P.pillAte = P.pillAte || {}, f = pillFam(name); A[name] = (A[name] || 0) + 1; const fk = 'fam:' + (f ? f.id : name); if (fk !== 'fam:' + name || f) A[fk] = (A[fk] || 0) + 1; };
// 누가 곁에 있는가(2026-12-14 사용자 확정): 스승은 진기로 길을 열어 그 한 번 그릇을 넓히고, 호법이 있으면 방해가 없다.
// 호법 없이 센 약을 녹이면 바깥 기척에 기가 흐트러질 수 있다. 아직 녹이지 못한 약 기운과 결이 반대인 약은 엉킨다
const pillYY = nat => /극양|양기/.test(nat && nat.k || '') ? '양' : /한기|음기/.test(nat && nat.k || '') ? '음' : null;
function pillHelp(P, g, nat, o = {}) {
  const tier = PILL_TIER[g] ?? 2, near = n => !n.far && n.contact !== 'far';
  const m = o.alone ? null : relPeople(P, ['스승']).filter(n => near(n) && (n.realm || 0) > P.realm).sort((a, b) => (b.realm || 0) - (a.realm || 0))[0] || null;
  const mate = m || o.alone ? null : relPeople(P, ['호법', '의형제', '벗', '사형', '사저', '사제', '사매', '동문', '수하', '제자']).find(n => near(n) && (n.realm || 0) >= Math.max(1, P.realm - 1));
  const inSect = !!sectKind(P), guard = !!(m || mate || inSect || o.calm), place = !!P.flags.jadeSeat, lines = [];
  if (m) lines.push(`${J(m.name, '이가')} 등 뒤에 앉아 진기로 막힌 길을 열어 주었다.`);
  else if (mate) lines.push(pk(P, [`${J(mate.name, '이가')} 문 앞을 지켰다.`, `${J(mate.name, '이가')} 밤새 등잔을 꺼뜨리지 않았다.`, `${J(mate.name, '이가')} 물을 데우며 문밖을 서성였다.`, `${J(mate.name, '이가')} 내 손을 놓지 않았다.`]));
  else if (inSect) lines.push('산문 안의 조용한 정실을 얻어 운기했다.');
  if (place && tier >= 2) lines.push('옥 침상 위에서 운기하니 기운이 고르게 가라앉았다.');
  let disturbed = false;
  if (!guard && tier >= 3 && P.R() < 0.25) {
    disturbed = true; lines.push('기운을 녹이던 중 바깥의 인기척에 기가 흐트러졌다.');
    if (!check(P, '정신력', 50 + tier * 5, 0, '영약 운기').ok) { hurtMe(P, 1, { kind: '내상', why: '호법 없이 영약을 녹이다 기가 흐트러져' }); lines.push('흐트러진 기운이 경맥을 긁고 지나갔다.'); }
  }
  const yy = pillYY(nat);
  if (yy && P.pqiYY && yy !== P.pqiYY && (P.pqi || 0) >= 5) {
    lines.push('먼저 먹은 약 기운이 아직 다 녹지 않아 새 기운과 엉켰다.');
    if (P.R() < 0.5) hurtMe(P, 1, { kind: '내상', why: '결이 반대인 약 기운이 단전에서 엉켜' });
  }
  if (yy) P.pqiYY = yy;
  return { master: !!m, guard, place, disturbed, lines, pur: pillPur(g, o.name) };
}
// 약 기운의 절반은 곧장 내공이 되고 나머지는 남은 기운으로 천천히 녹는다. 약은 단전도 조금 넓힌다
function absorbPill(P, qi, capaK, nat, o) {
  if(LIFE.FOUNDATION)return LIFE.FOUNDATION.absorb(P,qi,capaK,nat,o);
  if(P.flags.crippled)return;const direct=Math.min(qi*.5,Math.max(0,P.capa-P.qi));P.qi+=direct;P.pqi+=qi-direct;
}
const pillNote = w => w.once ? ' 이미 한 번 먹은 약이다. 몸이 그 기운을 알아보고 받지 않았다.' : w.ate ? ' 같은 약을 먹은 적이 있어 약효가 전보다 줄었다.' : w.gap >= 2 ? ' 지금 내 경지에는 약효가 크게 못 미친다.' : w.gap === 1 ? ' 지금 경지에는 약효가 조금 덜 든다.' : '';
// 약기의 양을 숫자 없이 말로(2026-12-14 전역 규칙: 플레이어 글에 숫자 금지)
const pillQiWord = y => y <= 0 ? '이미 다한 기운' : y < 3 ? '아주 적은 기운' : y < 10 ? '몇 해 치' : y < 20 ? '십 년 남짓' : y < 40 ? '수십 년 치' : y < 75 ? '일 갑자 안팎' : y < 110 ? '일 갑자 반 남짓' : '두 갑자에 이르는 기운';
const pillGot = P => P.lastAbsorption ? P.lastAbsorption.retained : 0;
const pillAmount = qi => qi <= 0.5 ? '단전에 남은 것이 거의 없다' : qi >= 60 ? '단전이 넘칠 듯 차올랐다' : qi >= 25 ? '단전이 묵직해졌다' : qi >= 10 ? '단전에 기운이 고였다' : '단전이 조금 따뜻해졌다';
function* eatPill(P, g, o = {}) {
  const name = o.name || pillName(P, g, o.fid), nat = pillNature(P, g, o.fid), hurt = P.hurt > 0, w = pillWorth(P, g, name), over = pillOver(P.realm, g);
  if (P.auto || P.age < 12) { givePill(P, g, nat, null, { name }); return; }
  if ((w.gap >= 2 || w.ate) && !hurt) { givePill(P, g, nat, null, { name }); return; } // 약효가 크게 못 미치는 약은 어떻게 받아들일지 묻지 않는다(2026-12-09 QA)
  const dc = 40 + (PILL_TIER[g] ?? 2) * 8 + Math.max(0, over) * 15, V = LIFE.V;
  const opts = [
    ['받아들인다', LIFE.FOUNDATION&&!LIFE.FOUNDATION.hasDan(P)?'일부 약기만 몸에 머문다. 아직 내공으로 바뀌지 않는다':over>=1?'넘치는 약기는 놓친다. 체질과 운기에 따라 남는 몫이 다르다':'체질·심법·운기 수준에 따라 일부를 흡수한다','fore'],
    ...(o.fromStash ? [] : [['보관한다','먼저 운기와 약성을 익히고 쓴다','fore']]), /* 간직한 약을 먹겠다고 꺼낸 뒤 「보관한다」를 또 묻지 않는다(2026-12-16 정독) */
    ...(hurt ? [['상처를 다스리는 데 쓴다', '상처가 크게 낫고, 남는 기운은 조금이다', 'fore']] : []),
    ...(!LIFE.FOUNDATION||LIFE.FOUNDATION.hasDan(P)?[['욕심을 부려 본다', `${V ? V.oddsWord(V.odds(P, '정신력', dc), true) + '. ' : ''}버티면 안전하게 놓치던 약기까지 붙든다. 원기 자체가 늘어나지는 않는다. 못 버티면 내상을 입고 태반이 흩어진다`, 'fore']]:[]),
  ];
  const label = g === '내단' ? '내단' : `「${name}」(${pillGN(g)} 영약)`;
  const ch = yield { ask: g === '내단' ? '내단' : `${pillGN(g)} 영약`, text: `${label}. ${LIFE.FOUNDATION&&!LIFE.FOUNDATION.hasDan(P)?'약성이 몸으로 스며들겠지만 기운을 모을 단전은 아직 형성하지 못했다.':nat.t}${over >= 1 ? ' 내 그릇에 비해 센 기운이다.' : ''}${pillNote(w)} 기운을 어떻게 받아들일까.`, month: P.month, options: opts };
  const pick = opts[ch] ? opts[ch][0] : opts[0][0];
  say(P, `▸ ${pick}`, 'pick', P.month);
  if(pick==='보관한다'){keepPill(P,g,'간직한 약','약을 다시 싸서 품에 넣었다.');P.pills[P.pills.length-1].n=name;return;}
  P.cnt = P.cnt || {}; P.cnt.영약 = (P.cnt.영약 || 0) + 1; P.pillYear = P.year; if (LIFE.V) LIFE.V.latent(P, ['pill'], true); pillMark(P, name);
  const pur = pillPur(g, name), H = /상처/.test(pick) ? { pur } : pillHelp(P, g, nat, { name, alone: o.alone });
  for (const t of H.lines || []) say(P, t, 'act', P.month);
  if (pick === '받아들인다') { absorbPill(P, w.qi, 0.25, nat, H); const got = pillGot(P), lost = w.qi > 0 && got / w.qi < 0.35; const qq = qn(P); qq.jeong = Math.min(100, qq.jeong + 3); say(P, `${lost ? '그릇에 다 담지 못한 기운은 억지로 붙들지 않고 흘려보냈다. ' : ''}${pillAmount(got)}.`, 'ok', P.month); }
  else if (/상처/.test(pick)) { treatWound(P, 0.15, '기운을 상처로 돌렸다. 찢긴 경맥과 살이 빠르게 아물었다.', { deep: true }); if (P.wounds) for (const x of P.wounds) x.left = Math.max(0, x.left * 0.5); absorbPill(P, w.qi * 0.25, 0, nat, H); }
  else {
    if (over >= 1) { const od = overdose(P, g, nat); if (od === 2) { absorbPill(P, w.qi * 0.2, 0, nat, { pur }); return; } }
    const r = check(P, '정신력', dc, 0, '영약 흡수'); nat.fx(qn(P)); nat.fx(qn(P));
    if (r.ok) { absorbPill(P, w.qi, 0.5, nat, { ...H, greedy: true }); say(P, `${nat.k === '독기' ? '독기까지 억지로 삼켜 녹였다' : '밀려드는 기운을 끝까지 붙들었다'}. 단전이 한 뼘 넓어진 것 같다.`, 'ok', P.month); if (g === '극품') P.apt.근골 = Math.min(100, P.apt.근골 + 5); }
    else { absorbPill(P, w.qi * 0.3, 0, nat, H); hurtMe(P, (PILL_TIER[g] ?? 2) >= 3 ? 2 : 1, { kind: '내상', why: '욕심껏 삼킨 영약의 기운을 감당하지 못해' }); say(P, '기운이 경맥을 거슬러 올랐다. 태반은 흩어지고 몸만 상했다.', 'ng', P.month); }
  }
  if (LIFE.AF && P.alive) LIFE.AF.pillSide(P, name); // 극품 영약의 부효과(engine/artfx.js)
}
// 사물·특성 등급의 보이는 이름. 데이터 안의 이름(범품~천품)과 따로 둔다
const GRADE_N = {}, GRADE_C = { 범품: '범', 하품: '하', 중품: '중', 상품: '상', 극품: '극', 천품: '천' }; // 품(범품~천품)을 그대로 쓴다. 바꾸려면 여기만 고친다
const gradeN = g => GRADE_N[g] || g; LIFE.gradeN = gradeN; LIFE.GRADE_C = GRADE_C;
const PILL_TIER = { 최하품: 0, 하품: 1, 중품: 2, 상품: 3, 극품: 4, 내단: 3 };
// 그릇에 비해 센 영약: 범인·삼류는 상품부터, 이류·일류는 극품부터 몸이 감당하지 못한다. 극양·극음의 기운이면 목숨이 걸린다
function pillOver(realm, g) { const safe = realm >= 4 ? 4 : realm >= 2 ? 3 : realm >= 1 ? 2 : 1; return (PILL_TIER[g] ?? 2) - safe; }
LIFE.pillOver = pillOver;
function overdose(P, g, nat) {
  const over = pillOver(P.realm, g); if (over <= 0) return 0;
  const harsh = /극양|극음/.test(nat.k || '');
  if (check(P, '자질:근골', 45 + over * 15 + (harsh ? 10 : 0)).ok) { say(P, `내 그릇에 비해 너무 센 기운이었다. 사흘 밤을 이를 악물고 버텼다.`, 'act'); return 1; }
  if (over >= 2 && harsh && P.R() < 0.4) { P._od = 1; say(P, '기운이 멈추지 않았다. 경맥이 하나씩 타들어 갔다.', 'big'); die(P, `감당하지 못할 ${pillGN(g)} 영단의 ${nat.k} 기운에 경맥이 타 버렸다`, 'pill'); return 2; }
  say(P, '기운이 단전에 앉지 못하고 경맥을 휘젓고 다녔다. 절반은 피와 함께 토해 냈다.', 'ng');
  hurtMe(P, over >= 2 ? 3 : 2, { kind: '내상', why: `그릇에 넘치는 ${pillGN(g)} 영약을 삼켜` }); P._od = 1; return 2;
}
function keepPill(P, g, from, txt, fid) { (P.pills = P.pills || []).push({ g, from, y: P.year, n: pillName(P, g, fid) }); if (txt) say(P, txt, 'ok'); }
LIFE.keepPill = keepPill; LIFE.pillName = pillName;
// 간직한 영약: 두 해에 한 번쯤 꺼내 본다. 먹거나, 제자에게 주거나, 더 간직한다
function* pillStashYear(P) {
  if (!(P.pills || []).length || P.auto || P.age < 12 || P.flags.pillAskY > P.year - 2) return;
  // 더 간직하기로 한 뒤에는 경지가 바뀌거나 다섯 해가 지나기 전엔 다시 묻지 않는다(같은 물음 되풀이 금지)
  if (P.flags.pillKeep && P.flags.pillKeep.r === P.realm && (P.flags.pillKeep.y > P.year - 5 || (P.flags.pillKeep.n || 1) >= 2)) return; /* 같은 경지에서 같은 약을 다섯 번 꺼내 보았다(2026-12-16 정독). 두 번 미뤘으면 경지가 바뀔 때까지 묻지 않는다 */
  P.flags.pillAskY = P.year;
  // 내 경지에 한참 못 미치는 약(먹어 본 약 포함)은 먹을지 묻지 않는다. 쓸모 있는 약이 있으면 그것부터 꺼낸다(2026-12-09 QA: 쓸모없는 환약을 두 해마다 다시 묻고, '약효가 크게 못 미친다'와 '탈 없이 받아들일 수 있겠다'가 한 줄에)
  for (const p of P.pills) p.n = p.n || pillName(P, p.g);
  const useless = p => { const w = pillWorth(P, p.g, p.n); return w.gap >= 2 || !!w.ate; };
  const kid = relPeople(P, ['제자']).filter(n => n.alive && (n.realm || 0) < 6).sort((a, b) => b.bond - a.bond)[0];
  const x = P.pills.find(p => !useless(p)) || P.pills.find(p => !p.offered && !p.idle) || P.pills[0], over = pillOver(P.realm, x.g), weak = useless(x);
  if (weak && kid && x.offered) return; // 제자에게 줄지 한 번 물었으면 같은 약으로 다시 묻지 않는다
  if (weak && kid) x.offered = true;
  if (weak && !kid) { if (!x.idle) { x.idle = true; say(P, `「${x.n}」${J(x.n, '은는').slice(x.n.length)} 이제 내 경지에는 약효가 크게 못 미친다. 언젠가 쓸 사람에게 주려고 그대로 싸 두었다.`, 'muted'); } return; }
  const sw = pillWorth(P, x.g, x.n);
  const text = [`${(x.looked = (x.looked || 0) + 1) > 1 ? '싸 두었던 ' : `${x.from}에서 나온 `}「${x.n}」(${pillGN(x.g)})을 ${x.looked > 1 ? '다시 ' : ''}꺼내 보았다.${pillNote(sw)}`, weak ? (kid ? `내가 먹느니 제자 ${kid.name}에게 쓰는 편이 낫겠다.` : '') : over >= 2 ? '향만 맡아도 머리가 핑 돌았다. 지금의 내 그릇으로는 버거워 보였다.' : over === 1 ? '기운이 꽤 셌다. 먹으면 한동안 고생할 것 같았다.' : sw.gap === 1 ? '탈은 없겠지만 약효는 조금 덜 들 것 같았다.' : '지금이면 탈 없이 받아들일 수 있을 것 같았다.', P.hurt >= 2 ? '몸은 아직 성치 않았다.' : ''].filter(Boolean).join(' ');
  const opts = [...(weak ? [] : [['먹는다', over >= 1 ? '그릇에 비해 세다. 탈이 날 수 있다' : '', 'fore']]), ...(kid ? [[`제자 ${kid.name}에게 준다`, pillOver(kid.realm || 0, x.g) >= 1 ? '제자의 그릇에는 버거울 수 있다' : '제자의 경지가 오를 수 있다', 'fore']] : []), ['더 간직한다', '', 'fore']];
  const ch = yield { ask: '간직한 영약', text, month: P.month, options: opts };
  const pick = (opts[ch] || opts[opts.length - 1])[0]; say(P, text, 'act'); say(P, `▸ ${pick}`, 'pick');
  if (pick === '더 간직한다') P.flags.pillKeep = { r: P.realm, y: P.year, n: P.flags.pillKeep && P.flags.pillKeep.r === P.realm ? (P.flags.pillKeep.n || 1) + 1 : 1 };
  if (pick === '먹는다') { P.pills.splice(P.pills.indexOf(x), 1); yield* eatPill(P, x.g, { name: x.n, fromStash: true }); }
  else if (kid && pick.startsWith('제자')) {
    P.pills.splice(P.pills.indexOf(x), 1); kid.bond += 12;
    const o2 = pillOver(kid.realm || 0, x.g), ok = o2 <= 0 || P.R() < 0.5;
    kid.pillGot = (kid.pillGot || 0) + 1;
    if (kid.pillGot > 1) say(P, ok ? pk(P, [`${J(kid.name, '이가')} 이번에는 말없이 받아 품에 넣었다. 그달 운기하는 숨소리가 길어졌다.`, `"또 주십니까." ${J(kid.name, '이가')} 머뭇거리다 받았다. 이듬해 봄 ${kid.name}의 손이 한결 묵직해졌다.`]) : `${J(kid.name, '이가')} 약 기운을 다 담지 못하고 이레를 앓았다.`, ok ? 'ok' : 'ng'); else
    say(P, [`${J(kid.name, '이가')} 무릎을 꿇고 두 손으로 받았다.`, ok ? `석 달 뒤 ${kid.name}의 기도가 달라져 있었다.` : `${J(kid.name, '이가')} 사흘을 앓았다. 깨어나서 먼저 사죄했다. "사부님 것을 헛되이 했습니다."`].join(' '), ok ? 'ok' : 'ng');
    if (ok && (kid.realm || 0) < 5 && P.R() < 0.6) { kid.realm = (kid.realm || 0) + 1; kid.g = Math.max(kid.g || 0, COMMON_GRADE[kid.realm]); kid.shown = Math.max(kid.shown || 0, kid.realm); say(P, `${J(kid.name, '이가')} ${REALMS[kid.realm]}에 올랐다.`, 'ok'); }
  }
}
function givePill(P, g, nat0, how, o = {}) { P.cnt = P.cnt || {}; P.cnt.영약 = (P.cnt.영약 || 0) + 1; if (LIFE.V) LIFE.V.latent(P, ['pill'], true);
  const name = o.name || pillName(P, g, o.fid), w = pillWorth(P, g, name), over = pillOver(P.realm, g); pillMark(P, name);
  const nat = nat0 || pillNature(P, g, o.fid), q = w.qi; // 그릇과 다루는 힘은 FOUNDATION.vessel에서 한 번만 반영
  const eatT = how || (g === '내단' ? '내단을 삼켰다.' : `「${name}」(${pillGN(g)} 영약)을 먹었다.`);
  const H = pillHelp(P, g, nat, { name, calm: P.age < 12 }); const oldCap=P.capa; absorbPill(P, q, 0.25, nat, H); if(P.lastAbsorption){P.lastAbsorption.name=name;P.lastAbsorption.available=w.qi;P.lastAbsorption.preReleased=Math.max(0,w.qi-q);}
  say(P, `${eatT} ${LIFE.FOUNDATION&&!LIFE.FOUNDATION.hasDan(P)?'약성이 온몸으로 퍼졌다.':nat.t}${pillNote(w)} ${q > 0 && pillGot(P) / q < 0.35 ? '그릇에 비해 센 기운이라 받는 만큼만 받았다. ' : ''}${LIFE.FOUNDATION&&!LIFE.FOUNDATION.hasDan(P)?'아직 단전에 붙들 수 없어 내공으로 바뀌지 않았다':pillAmount(pillGot(P))}.${P.capa > oldCap + 0.5 ? ' 단전이 조금 넓어진 것 같다.' : ''}${P.pqi >= 1 ? ' 다 녹이지 못한 기운은 앞으로 운기하며 녹여야 한다.' : ''}`, 'big');
  for (const t of H.lines) say(P, t, 'act');
  nat.fx(qn(P));
  if (g === '극품' && !w.ate) { P.apt.근골 = Math.min(100, P.apt.근골 + 5); }
  if (LIFE.AF) LIFE.AF.pillSide(P, name);
}

// ---------- 진로 사건(10단계 6장) ----------
function regionFactions(P, pred) {
  const me = G.PLACES2[P.place];
  return G.FACTIONS.filter(f => factionAlive(P, f.id) && pred(f) && G.PLACES2[f.at] && (!me || Math.hypot(G.PLACES2[f.at].x - me.x, G.PLACES2[f.at].y - me.y) < 140));
}
function* pathEvents(P) {
  const og = P.origin;
  // 가업 거들기
  if (P.age === 10 && P.lot && (P.lot.k === '산채' || P.lot.k === '노비')) { say(P, P.lot.k === '산채' ? '산채의 잡일을 맡았다. 물을 긷고 말을 먹이고 칼을 닦았다.' : '주인댁의 잡일을 맡았다. 새벽부터 물을 긷고 마당을 쓸었다.'); return; }
  if (P.age === 10 && P.flags.homeCareer && !P.career && !P.member && !P.captivity && parentHere(P, 'any')) { P.skill[P.flags.homeCareer] = Math.max(30, P.skill[P.flags.homeCareer] || 0); say(P, `부모의 ${careerDef(P.flags.homeCareer).n} 일을 거들기 시작했다.`); return; }
  if (P.age === 10 && P.flags.memoryArt && !P.flags.memoryUsed) { P.flags.memoryUsed = 1; say(P, '꿈에서 본 초식이 손에 익는다. 전생의 기억인가.', 'big'); learn(P, P.flags.memoryArt, '꿈결에 떠올려 익히기 시작했다'); if (!heartArt(P)) learn(P, pk(P, LIFE.FREE_HEART), '함께 떠올렸다'); }
  // 성인식과 진로
  if (P.age === 15 && !P.flags.path && P.lot && P.lot.k !== '채주') {
    P.flags.path = 1;
    const k = P.lot.k;
    const options = k === '산채' ? [['산채에 남는다', '칼과 말을 배운다'], ['밤에 산을 몰래 빠져나간다', '쫓길 수 있다']] : k === '노비' ? [['주인댁에서 버틴다', '몸값을 모은다'], ['담을 넘어 빠져나간다', '도망 노비가 된다']] : [['시키는 대로 한다', '']];
    const ch = yield { ask: '열다섯', text: k === '산채' ? '산채 사람들이 이제 너도 한 사람 몫을 하라 한다.' : k === '노비' ? '열다섯이 되자 주인댁에서 바깥일을 맡기기 시작했다.' : '밀사가 다음 일을 일러 주었다.', options };
    say(P, `▸ ${options[ch][0]}`, 'pick');
    if (k === '산채' && ch === 0) { P.plan = '무학 정진'; if (!P.arts.length) giveArt(P, '삼류', null, '산채의 칼잡이에게 배웠다'); P.align -= 5; }
    else if (k === '산채') { setLot(P, null); moveTo(P, nearPlace(P, 200)); P.flags.ronin = true; P.plan = '강호 유람'; say(P, '산채의 불빛이 멀어졌다. 이제 아무도 나를 모른다.', 'big'); if (!check(P, '순발', 50).ok) hurtMe(P, 1, { kind: '외상', why: '쫓아온 졸개에게 베였다' }); }
    else if (k === '노비' && ch === 0) { setCareer(P, 'farm', '주인댁 논밭에서 '); }
    else if (k === '노비') { setLot(P, null); moveTo(P, nearPlace(P, 200)); P.flags.ronin = true; gainTrait(P, '도망친 포로'); P.plan = '강호 유람'; say(P, '담을 넘었다. 도망 노비의 몸으로 강호에 들었다.', 'big'); }
    return;
  }
  if (P.age === 15 && !P.flags.path) {
    P.flags.path = 1;
    const home = P.flags.homeCareer && careerDef(P.flags.homeCareer);
    const options = [], acts = [];
    if (P.member) { options.push([`${facDef(P.member.fid).n}에 남아 수련한다`, rankName(P)]); acts.push('stay'); }
    // 사문에 매인 제자(속가 아님)가 다른 길을 고르면 사문을 나온다. 남은 채로 서당에 다니거나 가게를 잇지 않는다(2026-12-02 QA)
    /* 2026-12-03: 산채에서 자란 아이가 가업을 골라도 산채에 남아 통행세를 걷던 일 */ const out = P.member ? `${J(facDef(P.member.fid).n, '을를')} 나와 ` : '';
    if (home) { options.push([`${out}가업을 잇는다 (${home.n})`, '그동안 거든 숙련을 쓴다']); acts.push('home'); }
    options.push([`${out}다른 생업을 배운다`, '']); acts.push('other');
    if (!P.member) { options.push(['무림인으로 떠난다', '낭인으로 강호를 떠돈다']); acts.push('wander'); }
    const cultBorn = P.member && (f0 => f0 && (f0.t === '마' || (f0.t === '암' && f0.rel === '마')))(facDef(P.member.fid));
    if (P.origin.status !== '천민' && !cultBorn && baseOf(P, '학식') > 10 && !hasTrait(P, '문맹')) { options.push([`${out}과거를 본다`, '글공부로 벼슬길에']); acts.push('exam'); }
    if (!P.member) { options.push(['출가한다', '절이나 도관에 든다']); acts.push('monk'); }
    if (!P.member && P.align < 20) { options.push(['흑도에 든다', '뒷골목 방회']); acts.push('black'); }
    const cat = (G.ACTS_TEXT && G.ACTS_TEXT.comingOfAge && G.ACTS_TEXT.comingOfAge(P)) || '열다섯, 성인식을 치렀다. 이제 어떤 길을 갈지 정해야 한다.'; // 누가 머리를 올려 주는지(data/act_trial.js, 2026-12-21)
    const ch = yield { ask: '성인식', text: cat, options };
    say(P, cat, 'path'); /* 물음 글과 같은 줄로 적어 기록에 두 번 남지 않게(2026-12-15 정독) */ say(P, `▸ ${options[ch][0]}`, 'pick');
    let act = acts[ch];
    // 교·사문의 무공을 지녔거나 마도 대세력에 매인 몸은 성인식 날이라고 그냥 나가지 못한다(2026-12-16 QA: 천마신교 교도의 딸이 「사부는 붙잡지 않았다」 하고 나와 과거를 보러 갔다)
    if (out && act !== 'stay') { const mf = facDef(P.member.fid); if (!(yield* leaveGate(P, `${mf.n}을 나가 다른 길을 가겠다고`.replace(`${mf.n}을`, J(mf.n, '을를'))))) { act = 'stay'; } else if (!P.member) { P.flags.leftSect = P.flags.leftSect || (P.flags.apostate && P.flags.apostate.fid); } }
    if (out && act !== 'stay' && P.member) { P.flags.leftSect = P.member.fid; say(P, ['bandit', 'info', 'assassin', 'shadow'].includes(facDef(P.member.fid).lad) ? `${J(facDef(P.member.fid).n, '을를')} 나왔다. 붙잡는 사람도 있었지만 끝내 보내 주었다.` : `${J(facDef(P.member.fid).n, '을를')} 나왔다. ${relPeople(P, ['스승']).some(b => b.alive) ? '사부는' : '어른들은'} 붙잡지 않았다. "칼만이 길은 아니다."`, 'big'); P.member = null; }
    if (act === 'stay') { P.plan = '무학 정진'; }
    else if (act === 'home') { setCareer(P, home.id, '가업을 이어 '); P.plan = P.arts.length ? '무공과 생업' : '생업 전념'; if (P.plan === '생업 전념') P.flags.workPathY = P.year; if (P.skill[home.id]) say(P, `그동안 거든 덕에 손에 익은 일이었다.`); }
    else if (act === 'other') {
      const l = G.CAREERS.filter(c => c.id !== 'scholar' && c.id !== 'eunuch' && c.id !== (home && home.id));
      const picks = [pk(P, l), pk(P, l), pk(P, l)].filter((x, i, a) => a.indexOf(x) === i);
      const c2 = yield { ask: '생업', text: '어떤 일을 배우는가?', options: picks.map(c => [c.n, c.lad[0] + '부터']) };
      setCareer(P, picks[c2].id); P.plan = '생업 전념'; P.flags.workPathY = P.year;
    } else if (act === 'wander') {
      P.flags.ronin = true; P.plan = '강호 유람'; say(P, '봇짐 하나를 메고 집을 나섰다. 강호로.', 'big');
      if (!P.arts.length) giveArt(P, '삼류', null, '떠돌이 무사에게 몇 수 배웠다');
      setCareer(P, 'hunter', '끼니를 위해 ');
    } else if (act === 'exam') { setCareer(P, 'scholar', '서당에 들어 '); P.plan = '글공부'; }
    else if (act === 'monk') {
      const l = regionFactions(P, f => (f.rel === '불' || f.rel === '도') && f.lad === 'sect' && (!f.entry.sex || f.entry.sex === P.sex));
      if (l.length) { const jf = pk(P, l); join(P, jf.id, jf.rel === '불' ? '머리를 깎고 ' : '도관에 들어 ', 0, '입문제자'); } else { say(P, '가까운 절에 들었다. 이름 없는 산사였다.'); P.flags.temple = true; learn(P, pk(P, LIFE.FREE_HEART), '산사에서 배웠다'); P.plan = '무학 정진'; }
    } else if (act === 'black') {
      const l = regionFactions(P, f => f.t === '사' && ['bandit', 'info'].includes(f.lad));
      if (l.length) join(P, pk(P, l).id, '연줄을 타고 '); else { P.flags.ronin = true; say(P, '뒷골목 패거리에 끼었다.'); giveArt(P, '삼류', null, '패거리에게 배웠다'); }
      P.align -= 15;
    }
    if (!P.career && P.flags.homeCareer && act !== 'monk' && !P.member) setCareer(P, P.flags.homeCareer, '틈틈이 '); /* 사문·흑점에 든 몸은 소작을 겸하지 않는다(2026-12-04 QA) */
    return;
  }
  // 문파 밖 무공 길: 무공이 없는 청년에게 떠돌이 스승
  if (!P.member && P.age >= 16 && P.age <= 35 && P.arts.length === 0 && P.R() < 0.04) {
    const n = makeNpc(P, '떠돌이 무사', [1, 2]);
    const ch = yield { ask: '떠돌이 무사', text: `${atText(P, '객잔')}에서 ${J(perceive(P, n).txt, '이가')} 밥값 대신 무공을 가르쳐 주겠다고 한다.`, options: [['배운다', '몇 해 뒤를 따른다'], ['사양한다', '']], who: n };
    if (ch === 0) { meet(P, n, '스승'); relHook(P, n, '스승'); giveArt(P, '삼류', n, `${n.name}에게서 배웠다`); if (!heartArt(P)) learn(P, pk(P, LIFE.FREE_HEART), `${n.name}에게서 배웠다`); }
    else say(P, pk(P, [`${J(n.name, '은는')} 어깨를 한 번 으쓱하고 남은 술을 비웠다. 이튿날 새벽, 그 자리는 비어 있었다.`, `"그럼 밥값은 내가 따로 벌지." ${J(n.name, '이가')} 웃으며 객잔 주인에게 장작 패는 일을 청했다.`]), 'muted'); /* 사양하면 아무 줄 없이 끝났다(2026-12-22 사건 전수 점검) */
    return;
  }
  // 하산: 문파 수련을 마친 청년
  if (P.member && P.member.rank <= 3 && P.age >= 20 && P.age <= 40 && facDef(P.member.fid).lad === 'sect' && P.realm >= 2 && !P.flags.downAsked && P.R() < 0.08) {
    P.flags.downAsked = 1;
    const ch = yield { ask: '하산', text: `사문이 하산을 허락했다. 산에 남겠는가?`, options: [['그대로 산에 남는다', '사문의 일을 맡는다'], ['하산해 강호로 간다', '속가 제자로 떠돈다']] }; /* 「그대로」·「간다」: 대응 층의 물러서는 길(남음)·받아들이는 길(하산)이 바로 잡히게(2026-12-22) */
    if (ch === 1) { P.member.disc = '속가제자'; P.flags.ronin = true; P.plan = '강호 유람'; say(P, '사문에 절을 올리고 하산했다. 산문 아래 돌계단이 생각보다 짧았다.', 'big'); moveTo(P, nearPlace(P, 80)); }
    else say(P, '산에 남기로 했다. 그해 겨울 사문은 산문 안의 일 하나를 내게 맡겼다.', 'muted'); /* 남으면 아무 줄 없이 끝났다(2026-12-22) */
    return;
  }
  // 금분세수
  if (P.age >= 55 && P.member && !P.flags.retire && !P.flags.retired && P.R() < 0.06) {
    P.flags.retire = 1;
    const ch = yield { ask: '금분세수', text: '강호에서 손을 씻을 때가 되었는가.', options: [['금분세수한다', '강호를 떠나 조용히 산다'], ['아직이다', '']] };
    if (ch === 0) { P.flags.retired = true; P.plan = '가족과 함께'; say(P, '금물을 받은 대야에 두 손을 담갔다 뺐다. 금분세수했다. 평생 찬 칼을 벽에 걸어 두었다.', 'big'); if (LIFE.W) LIFE.W.goQuiet(P, '이제 강호의 일은 내 일이 아니다.'); }
    else say(P, '대야를 도로 치웠다. 칼은 아직 내 손에 있었다.', 'muted'); /* 「아직이다」를 고르면 아무 줄 없이 끝났다(2026-12-22) */
  }
}
// 명성 초청(10단계 6장)
function* invitations(P) {
  const fs = stageOf(P.fame);
  if (fs >= 2 && !P.member && !isHead(P) && P.realm >= 3 && P.R() < 0.06) {
    const l = G.FACTIONS.filter(f => factionAlive(P, f.id) && (f.cat === '연합' || f.cat === '세가') && sideOk(P, f) && f.t !== '중' && P.realm >= guestRealm(f));
    if (l.length) { const f = pk(P, l); const ch = yield { ask: '객경 초빙', text: `${f.n}에서 객경으로 모시겠다는 서신이 왔다.`, options: [['받아들인다', ''], ['사양한다', '']] }; if (ch === 0) join(P, f.id, '객경으로 ', Math.min(3, ladderOf(f).length - 2), null, '객경'); else say(P, `정중한 답서를 써 보냈다. ${J(f.n, '은는')} 더 청하지 않고 예물 한 상자만 보내왔다.`, 'muted'); }
    return;
  }
  if (stageOf(P.infamy) >= 2 && P.R() < stageOf(P.infamy) * 0.025) {
    const n = makeNpc(P, '현상금 사냥꾼 우두머리', [0, 1]);
    const why = (P.events || []).slice().reverse().find(e => /베었|털|죽|공적|악명/.test(e));
    say(P, `목에 현상금이 걸렸다.${why ? ` 방에 적힌 죄목은 「${why.replace(/^\d+세에 /, '')}」.` : ''} ${J(perceive(P, n).txt, '이가')} 이끄는 사냥꾼들이 따라붙었다.`, 'big');
    const ch = yield { ask: '추살대', text: `${J(perceive(P, n).txt, '이가')} 이끄는 추살대가 따라붙었다. ${guessOdds(P, n, perceive(P, n))}.`, options: [engOpt(P, '맞선다', { foe: n, noOdds: true, lose: '크게 다칠', worst: '목숨을 잃을' }, ''), engOpt(P, '틈을 봐 빠져나간다', { st: '순발', dc: 55, extra: P.real / 50, lose: '따라잡혀 크게 다칠' }, '순발과 실전')], who: n };
    if (ch === 0) { const r = yield* fight(P, n, { lethal: true, pMul: 0.8 }); if (r.win) { addFame(P, 200, 'infamy'); say(P, '추살대를 물리쳤다. 흩어진 사냥꾼들이 돌아가면 방에 적힌 내 목값이 또 오를 것이다.', 'ok'); } }
    else { const r = check(P, '순발', 55, P.real / 50); say(P, r.ok ? '산길과 물길을 번갈아 탔다. 사흘 만에 사냥꾼들의 횃불이 더는 보이지 않았다.' : '고갯마루에서 따라잡혔다. 칼날 몇이 몸을 긋고 나서야 덤불 속으로 굴러 빠져나왔다.', r.ok ? 'ok' : 'ng'); if (!r.ok) hurtMe(P, 2); }
  }
}

// ---------- 한 해의 결산 ----------
function slotsOf(P) {
  let n = [4, 4, 4, 5, 6, 7, 8, 10][P.realm];
  if (baseOf(P, '체력') >= 140) n++;
  if (hasTrait(P, '근면')) n++; if (hasTrait(P, '게으름')) n--;
  if (hasTrait(P, '잠이 적음')) n++; if (hasTrait(P, '잠이 많음')) n--;
  if (P.hurt >= 2) n -= 2; if (P.age >= 70) n--;
  if (P.age < 15) n = P.age < 6 ? 2 : 3;
  return Math.max(2, n);
}
LIFE.slotsOf = slotsOf;
function scheduleOf(P) {
  let plan = planSlots(P);
  if (P.age < 15) plan = P.age < 6 ? ['가족', '가족'] : P.member ? ['수련', '운기', '놀이'] : P.flags.dojoMember ? ['수련', '놀이', '가족'] : ['놀이', '놀이', '가족'];
  const n = slotsOf(P), out = plan.slice(0, Math.min(n, plan.length));
  while (out.length < n) out.push(plan[0]);
  const cnt = {}; for (const a of out) cnt[a] = (cnt[a] || 0) + 1;
  if (!P.arts.length) { cnt.생업 = (cnt.생업 || 0) + (cnt.수련 || 0) + (cnt.운기 || 0) + (cnt.폐관 || 0); delete cnt.수련; delete cnt.운기; delete cnt.폐관; if (P.age < 15) { cnt.놀이 = (cnt.놀이 || 0) + (cnt.생업 || 0); delete cnt.생업; } }
  if (!P.force) delete cnt.세력;
  return { cnt, list: out };
}
// ---------- 내공의 성질(12단계 5장) ----------
// 체질 특성의 ng{음·양·오행}을 심법 성질에 맞춰 곱한다
// 19단계: '모두'(어떤 심법이든)도 읽는다. 전에는 공령지체·신맥·절맥류의 내공 배율이 빠져 있었다
function qiNatureMul(P, d) { let m = 1; for (const g of fxAll(P, 'ng')) for (const k of [d.yy, d.wx, '모두']) if (k && g[k] && g[k].mul) m *= g[k].mul; return m; }
function qiNatureYear(P, d, k) {
  const q = qn(P), lean = fxAll(P, 'qi');
  const tgt = d.yy === '음' ? -70 : d.yy === '양' ? 70 : d.yy === '중화' ? 0 : null;
  if (tgt != null) q.yy += (tgt - q.yy) * 0.08 * k;
  for (const l of lean) if (l.yy) q.yy += l.yy * 0.3;
  q.yy = clamp(q.yy, -100, 100);
  if (d.wx) q.wx[d.wx] = (q.wx[d.wx] || 0) + 3 * k;
  for (const l of lean) if (l.wx) q.wx[l.wx] = (q.wx[l.wx] || 0) + 1;
  const maMul = lean.reduce((a, l) => a * (l.ma || 1), 1), jMul = lean.reduce((a, l) => a * (l.jeong || 1), 1);
  if (isDemonArt(d)) q.ma = Math.min(100, q.ma + 4 * k * maMul); else q.ma = Math.max(0, q.ma - 0.6);
  if (isPureArt(d)) q.jeong = Math.min(100, q.jeong + 2.5 * k * jMul); else q.jeong = Math.max(0, q.jeong - 0.3);
  for (const a of P.arts) if (a !== heartArt(P) && !a.lock && isDemonArt(a.def) && s12(a) >= 1) q.ma = Math.min(100, q.ma + 0.3 + 0.15 * s12(a)); // 펼칠 때마다 마기가 남는다. 4성이면 한 해 0.9, 10성이면 1.8
  // 마기와 정기가 한 단전에서 부딪친다
  maStage(P, q);
  if (q.ma >= 40 && q.jeong >= 40 && !(P.flags.clashY > P.year - 3) && !check(P, '정신력', 60).ok) { const cn = P.flags.clashN = (P.flags.clashN || 0) + 1; P.flags.clashY = P.year; hurtMe(P, 2, { kind: '내상', why: '마기와 정기가 부딪쳐' }); P.pur = Math.max(30, P.pur - 5); say(P, cn === 1 ? '단전에서 마기와 맑은 기운이 부딪쳤다. 기혈이 들끓어 한동안 앓았다.' : pk(P, ['또 단전 안에서 두 기운이 엉켰다. 한쪽을 버리지 않는 한 이 싸움은 끝나지 않는다.', '운기 도중 마기가 맑은 기운을 물어뜯었다. 피를 한 모금 토하고 자리에 누웠다.', '두 기운이 서로 밀어내며 경맥을 긁었다. 둘 중 하나를 내려놓아야 할 때가 오고 있다.']), 'ng'); }
}
// 마공의 맛(2026-12-03 사용자 지적: 마공을 익히는데 마공 같지 않다). 마기가 짙어지는 고비마다 몸과 마음이 달라지는 것이 보이고, 깊어지면 스스로를 놓칠 때가 온다
function maStage(P, q) {
  const f = P.flags, st = f.maSt || 0, h = heartArt(P), hn = h && isDemonArt(h.def) ? `「${h.def.n}」` : '마공';
  if (st < 1 && q.ma >= 10) { f.maSt = 1; const ma1 = P.arts.find(a => !a.lock && isDemonArt(a.def)); say(P, hn !== '마공' ? `${hn}을 돌리고 나면 손끝이 차고 눈 밑이 검어졌다. 기운은 남들보다 갑절은 빨리 쌓인다. 대신 꿈에 자꾸 피 냄새가 났다.` : `${ma1 ? '「' + ma1.def.n + '」' : '마공'}을 펼치고 나면 손끝이 차고 눈 밑이 검어졌다. 칼끝이 전보다 한결 매섭다. 대신 꿈에 자꾸 피 냄새가 났다.`, 'big'); return; }
  if (st < 2 && q.ma >= 30) { f.maSt = 2; P.align -= 5; say(P, `성이 나면 눈자위가 붉게 물든다. 저잣거리 사람들이 내 눈을 마주치지 못하고 길을 비켰다. 정파의 무인이라면 멀리서도 이 기운을 알아볼 것이다.`, 'big'); return; }
  // 2026-12-09 사용자: 이지를 잃는 것은 하승 마공이다. 상승 마공은 마기를 단전에 붙들어 두는 대신 마음을 차갑게 바꾼다(engine/madness.js tier)
  const tier = LIFE.MAD ? LIFE.MAD.tier(P) : 1;
  if (st < 3 && q.ma >= 60) { f.maSt = 3; say(P, tier >= 3 ? `마기가 뼛속까지 배었다. 그런데 머리는 오히려 차다. ${hn}의 구결이 마기를 단전 아래에 붙들어 둔다. 대신 성이 날 때마다 마음이 먼저 식는다. 사람을 베는 데 망설임이 없어졌다.` : tier === 2 ? `마기가 뼛속까지 배었다. 칼을 쥐면 피를 보고 싶어진다. ${hn}의 구결이 고삐 한쪽은 쥐여 주었지만, 다른 한쪽은 마기가 쥐고 있다.` : `마기가 뼛속까지 배었다. 칼을 쥐면 피를 보고 싶어진다. 그 마음이 내 것인지 마공의 것인지 가끔 모르겠다. 하승의 구결은 마기를 거두는 법을 가르치지 않는다.`, 'big'); return; }
  // 마기가 몸을 잠식하면 해마다 스스로를 다잡아야 한다. 놓치면 곁의 사람을 다치게 한다(탈마하면 이 부작용이 사라진다, engine/madness.js)
  if (f.talma) return;
  // 일류 이상 마공: 정신을 놓지는 않는다. 화가 먼저 터진다
  if (tier >= 2 && st >= 3 && q.ma >= 60 && !(f.maHitY > P.year - 6) && P.R() < 0.25 && (f.maHitY = P.year) && !check(P, '정신력', 50).ok) {
    const n = P.bonds.find(b => b.alive && !b.captive && b.rels.some(r => ['수하', '사제', '사매', '동료', '제자'].includes(r)));
    if (n) { n.bond -= 8; say(P, `${J(n.name, '이가')} 작은 실수를 했다. 정신은 또렷했는데 손이 먼저 나가 뺨을 쳤다. 마기가 성미를 먹는다. ${J(n.name, '은는')} 그 뒤로 내 앞에서 말을 아꼈다.`, 'ng'); }
    else say(P, '운기를 마치고 나면 사소한 소리에도 화가 치민다. 오늘은 밖에서 개 짖는 소리에 문짝을 걷어찼다. 정신은 또렷했다. 그래서 더 싫었다.', 'muted');
    return;
  }
  if (tier <= 1 && st >= 3 && q.ma >= 60 && !(LIFE.AF && LIFE.AF.noDemon(P)) && !(f.maHitY > P.year - 6) && P.R() < 0.25 && (f.maHitY = P.year) && !check(P, '정신력', 55 + Math.round((q.ma - 60) / 2)).ok) {
    const n = P.bonds.find(b => b.alive && !b.captive && b.rels.some(r => ['수하', '사제', '사매', '벗', '동료', '제자'].includes(r)));
    P.align -= 5;
    if (n) { n.bond -= 25; n.maHitN = (n.maHitN || 0) + 1; say(P, n.maHitN === 1 ? `수련 끝에 기운이 거꾸로 치솟았다. 정신이 들었을 때 ${J(n.name, '이가')} 피투성이로 쓰러져 있었다. 말리러 왔다가 내 손에 맞았다고 한다. ${J(n.name, '은는')} 그 뒤로 나를 똑바로 보지 않았다.` : `또 마기가 치솟았다. ${J(n.name, '이가')} 이번에도 나를 붙들었다가 ${pk(P, ['갈비뼈가 나갔다', '한쪽 눈이 부어 감기지 않는다', '팔이 꺾였다'])}. 깨어난 내게 ${J(n.name, '이가')} 처음으로 말했다. "다음엔 말리지 않겠소."`, 'ng'); } /* 같은 사람이 같은 글로 네 번 맞았다(2026-12-16 정독) */
    else { say(P, '수련 끝에 기운이 거꾸로 치솟았다. 정신이 들었을 때 석실 벽이 온통 손자국이었다.', 'ng'); hurtMe(P, 2, { kind: '내상', why: '마기가 폭주해' }); }
  }
}
// 주무공과 심법·내공 성질의 궁합
function natureFit(P, m, h) {
  const q = qn(P); let v = 1;
  if (m.yy === '음' || m.yy === '양') { const s = m.yy === '음' ? -1 : 1; if (q.yy * s >= 20) v *= 1.1; else if (q.yy * s <= -20) v *= 0.85; }
  const free = (m.fx || []).includes('상극면제') || (h && (h.fx || []).includes('상극면제')) || (LIFE.AF && LIFE.AF.noClash(P));
  const hw = h && h.wx, mw = m.wx;
  if (hw && mw && !free) { if (WUXING_GEN[hw] === mw || hw === mw) v *= 1.05; else if (WUXING_KILL[hw] === mw || WUXING_KILL[mw] === hw) v *= 0.9; }
  return v;
}
const YY_NAME = v => v <= -60 ? '극음(極陰)' : v <= -20 ? '음한(陰寒)' : v >= 60 ? '극양(極陽)' : v >= 20 ? '양강(陽剛)' : '중화(中和)';
LIFE.maWord = v => v <= 0 ? '없음' : v < 10 ? '희미함' : v < 30 ? '스며 있음' : v < 60 ? '짙음' : '몸을 잠식함';
LIFE.jeongWord = v => v < 10 ? '옅음' : v < 30 ? '맑음' : v < 60 ? '정순함' : '맑고 깊음';
LIFE.qiText = P => { const q = qn(P), w = qnWx(P); return { yy: YY_NAME(q.yy), yyv: Math.round(q.yy), wx: w, ma: Math.round(q.ma), jeong: Math.round(q.jeong), pur: Math.round(P.pur) }; };
// 낮은 경지(삼류·이류·일류로 오를 때)는 모자란 축을 다른 축이 메울 수 있다. 깨달음·실전이 넘치면 내공·무공이 모자라도 넘어간다
function lowRealmPass(P, n, ax) {
  const to = P.realm + 1; if (to > 3 || !ax.ok.slice(4).every(Boolean)) return null;
  const rows = ax.rows.slice(0, 4).map(r => r[2]);
  const over = [effQi(P) / Math.max(1, n[0]), n[1] ? P.enl / n[1] : 1 + P.enl * 0.5, rows[2], n[4] ? P.flow / n[4] : 1];
  const score = over.reduce((a, v) => a + Math.min(1.6, v), 0) + Math.min(0.8, P.real / 750);
  if (to === 1 && (P.enl >= 1 || P.real >= 400)) return P.enl >= 1 ? '무공을 제대로 배운 적은 없지만, 깨달음이 몸을 먼저 열었다.' : '배운 것은 없어도 싸움으로 다진 몸이 먼저 문턱을 넘으려 한다.';
  const missing = ax.ok.slice(0, 4).filter(x => !x).length;
  if (score >= 4.2 && missing <= (to === 2 ? 2 : 1) && Math.min(...rows) >= (to === 2 ? 0 : 0.35)) return `${ax.rows.slice(0, 4).filter((r, i) => !ax.ok[i]).map(r => r[0]).join('·')} 쪽은 아직 모자라지만, 깨달음과 실전으로 쌓은 것이 그 빈자리를 메운다.`;
  return null;
}
// 다친 몸으로 수련(2026-12-04 사용자: 다친 몸으로 수련하면 한 가지로 끝나지 않는다. 더디거나, 헛수고거나, 살짝 오르거나,
//  안 다친 것처럼 되거나, 다친 곳을 못 쓰니 다른 감각을 쓰다 막힌 곳이 뚫리거나, 상처가 벌어진다)
//  비중: 상처가 무거울수록 벌어지고 헛돈다. 성급한 사람은 벌어지기 쉽고, 끈기·인내가 있으면 덜하다. 의지가 받쳐 주면 안 다친 것처럼 간다. 오성이 높으면 뚫리기도 한다
//  돌려주는 mul은 그해(또는 그 달) 수련 성취에 곱한다
const WT_PART = w => w.k === '내상' ? '내상' : w.k === '병' ? '병' : /다리/.test(w.part || '') ? '다리' : /팔|어깨|손/.test(w.part || '') ? '팔' : '몸통';
const WT_TXT = {
  open: { 다리: ['다리를 끌며 보법을 밟다 상처가 벌어졌다. 바짓가랑이가 다시 붉게 젖었다.', '디딤발에 힘을 싣는 순간 아물던 자리가 터졌다.'], 팔: ['칼을 쥔 손에 힘이 들어가자 감아 둔 천 아래로 피가 배어 나왔다. 상처가 벌어졌다.', '초식을 끝까지 뻗다 아물던 살이 다시 갈라졌다.'], 몸통: ['허리를 비트는 순간 옆구리가 찢어지듯 아팠다. 상처가 벌어졌다.', '숨을 크게 들이쉬며 칼을 내리자 아물던 자리가 다시 터졌다.'], 내상: ['기를 반 바퀴 돌렸을 뿐인데 가슴이 막혔다. 피를 한 모금 토했다. 내상이 도졌다.', '초식에 내공을 싣자 기혈이 거꾸로 치솟았다. 남아 있던 내상이 다시 깊어졌다.', '운기를 서두른 것이 탈이었다. 단전 아래가 바늘로 찌르듯 아팠다. 내상이 다시 번졌다.', '새벽 좌공 중에 숨이 턱 막혔다. 입안에 쇠 맛이 돌았다. 아물던 내상이 도로 벌어졌다.'], 병: ['열이 내리기도 전에 몸을 굴렸다. 그날 밤 다시 자리에 누웠다.', '땀을 쏟고 찬바람을 맞았다. 병이 도졌다.'] },
  waste: ['통증이 신경을 다 잡아먹었다. 칼을 쥐고 서 있었을 뿐 몸에 남은 것이 없다.', '초식 하나를 끝까지 이어 가지 못했다. 아픈 자리만 자꾸 의식되었다.', '연무장에 나가기는 나갔다. 해가 질 때까지 한 일은 아픈 곳을 감싸 쥔 것뿐이었다.'],
  slow: ['다친 곳을 피해 반쪽짜리 수련을 했다. 나아가기는 하는데 달팽이 걸음이다.', '하루에 할 것을 사흘에 나눠 했다. 손이 굳지 않을 만큼은 됐다.', '초식의 절반은 머릿속으로만 그렸다. 몸이 따라오는 것은 조금뿐이다.'],
  little: ['조심조심 성한 몸만 썼다. 생각보다는 나아갔다.', '아픈 자리를 달래 가며 초식을 이었다. 조금씩이나마 손에 붙는다.', '성한 쪽 손으로만 초식을 짚었다. 반쪽이라도 손은 기억한다.', '움직임을 반으로 줄이고 호흡만 길게 가져갔다. 그래도 하루가 헛되지는 않았다.'],
  fine: ['이를 악물었다. 아픈 것은 아픈 것이고 칼은 칼이었다. 다치기 전과 다름없이 수련을 해냈다.', '처음 며칠은 욱신거렸지만 곧 잊었다. 몸이 아픔을 밀어냈다. 하던 대로 다 했다.', '아픈 자리를 의식하지 않기로 했다. 그렇게 마음먹자 정말로 칼이 흔들리지 않았다.'],
  insight: { 다리: ['다리를 쓸 수 없으니 허리와 어깨만으로 칼을 내야 했다. 그렇게 며칠을 하자 하체에 기대던 힘이 허리에서 나오기 시작했다. 막혀 있던 대목이 뚫렸다.', '한 발로 서서 버티다 보니 몸의 중심이 어디 있는지 비로소 알았다. 흔들리던 초식이 그 자리에 박혔다.'], 팔: ['칼 쥔 손을 쓸 수 없어 보법만 밟았다. 발이 먼저 가니 손은 저절로 따라간다는 것을 그제야 알았다. 막혀 있던 대목이 뚫렸다.', '반대 손으로 칼을 쥐었다. 서툰 손으로 초식을 그리다 보니 늘 쓰던 손이 어디서 힘을 낭비했는지 보였다.'], 몸통: ['몸을 크게 쓸 수 없어 초식을 반으로 줄였다. 줄이고 줄이다 보니 군더더기가 빠졌다. 막혀 있던 대목이 뚫렸다.', '숨을 깊이 쉴 수 없어 얕은 숨으로 칼을 냈다. 그 짧은 호흡이 오히려 초식과 초식 사이를 이어 주었다.'], 내상: ['기를 쓸 수 없으니 힘을 빼고 초식의 형(形)만 따랐다. 힘을 뺀 칼이 오히려 길을 찾아갔다. 막혀 있던 대목이 뚫렸다.', '내공 없이 맨몸으로 초식을 그리자, 내공에 가려 보이지 않던 초식의 뼈대가 드러났다.'] },
};
const WT_GROW = { 다리: ['근력', '유연'], 팔: ['순발', '반응'], 몸통: ['정교', '반응'], 내상: ['이해', '정교'] };
function woundedTrainRoll(P, w, art) {
  const pt = WT_PART(w), lv = w.lv, an = art ? `「${art.def.n}」` : '초식';
  const rash = ['성급함', '성급한 버릇', '겁 없는 객기'].filter(t => hasTrait(P, t)).length, calm = ['끈기', '인내심', '느긋함', '느린 머리의 끈기', '뒤의 신중'].some(t => hasTrait(P, t));
  const tough = check(P, '의지', 45 + lv * 10).ok || (w.k === '외상' && check(P, '강골', 55 + lv * 10).ok);
  const wit = Math.max(0, (P.apt.오성 || 50) - 50) / 600;
  const W = [
    ['open', (0.04 + 0.09 * lv) * (1 + 0.6 * rash) * (calm ? 0.6 : 1) * (hasTrait(P, '몸을 돌보지 않는 사람') ? 1.3 : 1)],
    ['waste', 0.06 + 0.07 * lv],
    ['slow', 0.28],
    ['little', 0.2],
    ['fine', tough ? 0.18 : 0.03],
    ['insight', pt === '병' || !art ? 0 : (0.04 + wit) * (lv >= 3 ? 0.6 : 1)],
  ];
  let r = P.R() * W.reduce((a, x) => a + x[1], 0), k = 'slow';
  for (const [n, v] of W) if ((r -= v) <= 0) { k = n; break; }
  const ln = l => l===WT_TXT.open&&pt==='내상'&&LIFE.FOUNDATION&&!LIFE.FOUNDATION.hasDan(P)?'무리하게 몸을 비틀자 가슴 안쪽이 막혔다. 피를 한 모금 토했다. 내상이 다시 도졌다.':(L0 => { const u = P.flags.wtSeen || (P.flags.wtSeen = []); let c = L0.filter(x => !u.includes(x)); if (!c.length) { for (const x of L0) u.splice(u.indexOf(x), 1); c = L0; } const t = pk(P, c); u.push(t); return t; })(Array.isArray(l) ? l : l[pt] || l.몸통); /* 다친 몸 수련 글이 다섯 번 똑같았다(2026-12-16 정독). 한 묶음을 다 쓰기 전엔 되풀이하지 않는다 */
  if (k === 'open') {
    say(P, ln(WT_TXT.open), 'ng', P.month);
    const add = 2 + Math.floor(P.R() * 3); w.left += add; w.total += add;
    if (lv >= 2 && P.R() < 0.2) hurtMe(P, lv, { kind: w.k, part: w.part || undefined, why: '다친 몸으로 무리한 수련' });
    else say(P, `낫는 날이 ${add}달 밀렸다.`, 'ng', P.month);
    return { k, mul: 0.3 };
  }
  if (k === 'insight') {
    say(P, ln(WT_TXT.insight).replace('막혀 있던 대목', `${an}의 막혀 있던 대목`), 'big', P.month);
    for (const st of WT_GROW[pt]) grow(P, st, 0.03);
    if (art && art.lock) { art.lock = null; say(P, `${an}의 이치가 비로소 몸에 들어왔다.`, 'art', P.month); }
    P.events.push(`${P.age}세에 다친 몸으로 수련하다 ${an}의 막힌 곳을 뚫었다`);
    return { k, mul: 1.6 };
  }
  say(P, ln(WT_TXT[k]), k === 'waste' ? 'ng' : k === 'fine' ? 'ok' : 'muted', P.month);
  return { k, mul: { waste: 0.05, slow: 0.35, little: 0.65, fine: 1 }[k] };
}
function trainYear(P, cnt) {
  if (LIFE.T) LIFE.T.nurtureYear(P, cnt); // 올해의 실전·강호행(선천과 후천, engine/talent.js)
  const practice = realmPractice(P);
  if (!P.alive || practice.lastYear === P.year) return;
  practice.lastYear = P.year;
  // 폐관: 수련과 운기를 함께 하고 ×1.6(9-20)
  const closed = cnt.폐관 ? 1.6 : 1;
  const tr = cnt.폐관 ? slotEff(cnt.폐관) * 0.85 : slotEff((cnt.수련 || 0) + (cnt.사문 || 0) * 0.5);
  const breath = cnt.폐관 ? slotEff(cnt.폐관) * 0.85 : slotEff((cnt.운기 || 0) + (cnt.수련 || 0) * 0.5);
  const sectFid = P.plan === '소속의 일' && P.member && ['sect', 'clan'].includes(ladOf(P)) ? P.member.fid : null;
  // 다친 채 수련한 해: 말없이 깎지 않고 그해 어떻게 됐는지 한 번 굴린다(가장 무거운 상처 기준)
  const hurtW = (cnt.수련 || cnt.폐관) && (PLAN_ALIAS[P.plan] || P.plan) !== '요양' && P.age >= 12 ? (P.wounds || []).filter(x => x.left >= 2).sort((x, y) => y.lv - x.lv)[0] : null;
  const wRoll = hurtW ? woundedTrainRoll(P, hurtW, trainTarget(P, '공격') || mainArt(P)) : null;
  if (!P.alive) return;
  const tmul = mulOf(P, 'train') * (LIFE.T ? LIFE.T.growthMul(P) : 1) * (wRoll ? wRoll.mul : woundTrain(P)) * (P.flags.trainPen && P.flags.trainPen.y >= P.year ? P.flags.trainPen.mul : 1), emul = mulOf(P, 'enlight') * (LIFE.TF ? LIFE.TF.lethalEnl(P) : 1);
  // 대기만성: 첫해 ×0.1에서 해마다 ×1.1, 최대 ×2.5
  const curve = fxAll(P, 'curve')[0]; const cm = curve ? Math.min(curve.max, curve.start * Math.pow(curve.mul, Math.max(0, P.age - 6))) : 1;
  const und = clamp(0.5 + baseOf(P, '이해') / 200, 0.5, 2);
  // 무공 성취
  const m = trainTarget(P, '공격') || mainArt(P), h = trainTarget(P, '심법') || heartArt(P);
  const focus = [m, h, trainTarget(P, '경신'), trainTarget(P, '방어')].filter(Boolean);
  for (const a of P.arts) {
    if (a.lock) { const l2 = LIFE.T && LIFE.T.noLock(P) ? null : artHard(P, a.def); if (!l2) { a.lock = null; say(P, `「${a.def.n}」의 이치가 비로소 몸에 들어왔다.`, 'art'); } else { a.lock = l2; continue; } }
    const share = (a === m ? 1 : a === h ? 0.8 : focus.includes(a) ? 0.45 : 0.12) * (sectFid && a.def.f === sectFid ? 1.3 : 1);
    const cap = sungCap(P, a) / 12 * artMax(a.def);
    const before = s12(a);
    const soft = LIFE.T && LIFE.T.noLock(P) ? null : artSoft(P, a.def), slow = soft ? Math.max(0.25, 1 - 0.3 * soft.length) : 1;
    if (soft && !a.softNoted) { a.softNoted = P.year; } else if (!soft && a.softNoted) { a.softNoted = null; say(P, `그릇이 차올라 「${a.def.n}」의 이치가 막힘없이 들어오기 시작했다.`, 'art'); }
    // 그릇이 모자라면 반성(半成)까지만 오른다
    const capS = soft ? cap * 0.5 : cap;
    if (a.sung < capS) a.sung = Math.min(capS, a.sung + slow * artMax(a.def) / 12 * 3.0 * share * (a.def.role === '심법' ? breath : tr) * und * tmul * cm * closed * GRADE_DIFF[gIdx(a.def.g)] * (LIFE.T ? LIFE.T.artMul(P, a) : 1) * (LIFE.W ? LIFE.W.trainMul(P, a) : 1) * (LIFE.AF ? LIFE.AF.trainMul(P, a) : 1) * (LIFE.MAD ? LIFE.MAD.trainMul(P, a) : 1) * (LIFE.FM ? LIFE.FM.slow(P, a) : 1)); // 성마다 필요한 몸·내공·병기술(engine/forms.js)
    else if (focus.includes(a) && a.capNoted == null && a.sung < artMax(a.def) && !(LIFE.AG && LIFE.AG.cap12(P, a) < sungCapRealm(P, a))) { a.capNoted = P.realm; P.flags.blockedArt = a; say(P, `「${a.def.n}」${J(a.def.n, '이가').slice(-1)} ${sungTxt(a)}에서 막혔다. 경지가 받쳐 주지 않는다.`, 'muted'); }
    if (a.capNoted != null && a.capNoted !== P.realm) a.capNoted = null;
    const after = s12(a);
    if (LIFE.FM && after > before) LIFE.FM.onSung(P, a, before, after);
    for (const mk of [4, 8, 12]) if (before < mk && after >= mk) { say(P, mk === 12 ? `「${a.def.n}」 대성에 이르렀다.` : `「${a.def.n}」의 ${sungTxt(a, mk)}까지 몸에 익혔다. 깨친 구결이 손발에 붙었다.` /* 심법을 「8성까지」라 하고 곧이어 「2층에서 멈췄다」 했다(2026-12-16 정독). 그 무공의 성·층으로 */, mk === 12 ? 'big' : 'art'); if (mk === 12) addAch(P, '대성'); }
  }
  if (LIFE.AG) LIFE.AG.year(P, cnt, focus); if (LIFE.BS) LIFE.BS.year(P, cnt, focus); if (LIFE.GA) LIFE.GA.year(P);
  if (LIFE.AF) LIFE.AF.year(P); // 신공 고유 단계·고유 효과·기 발현 단계(engine/artfx.js)
  if (LIFE.D) { LIFE.D.insight(P, m || h, focus, cnt); LIFE.D.fakeYear(P, cnt); }
  if (LIFE.E && LIFE.E.libRecall) LIFE.E.libRecall(P);
  if (LIFE.REL) LIFE.REL.trainingYear(P,cnt);
  // 스탯 성장
  const gr = new Map();
  const add = (s, r) => gr.set(s, Math.max(gr.get(s) || 0, r));
  if (m) for (const s of m.def.gr || []) add(s, 0.12 * tr * closed);
  if (m) add('정교', 0.08 * tr);
  if (h) for (const s of h.def.gr || []) add(s, 0.06 * breath);
  add('회복', 0.04 * breath); add('정신력', 0.05 * breath);
  if (cnt.유람) { add('수읽기', 0.06 * slotEff(cnt.유람)); add('반응', 0.04 * slotEff(cnt.유람)); add('지속', 0.04); }
  if (cnt.협행) { add('성품', 0.08 * slotEff(cnt.협행)); add('수읽기', 0.04); }
  if (cnt.의뢰) { add('근질', 0.06 * slotEff(cnt.의뢰)); add('반응', 0.06); add('의지', 0.04); }
  if (cnt.글공부) { LIFE.CONT?.study(P,Math.min(25,cnt.글공부*4),'계획에 따른 글자 읽기와 따라 쓰기'); add('학식', 0.12 * slotEff(cnt.글공부)); add('이해', 0.08 * slotEff(cnt.글공부)); add('지략', 0.06); }
  if (cnt.가족) add('성품', 0.04 * slotEff(cnt.가족));
  if (cnt.폐관) add('정신력', 0.1);
  if (P.career && cnt.생업) { const c = careerDef(P.career); const e = slotEff(cnt.생업); add(c.st[0], 0.12 * e); add(c.st[1], 0.06 * e); }
  // 어린 날 몸은 저절로 자란다
  for (const s of ['근력', '체력', '순발', '지속', '반응', '유연', '이해', '학식', '성품', '의지', '정신력', '지략', '수읽기', '정교', '회복', '강골']) add(s, P.age < 18 ? 0.05 : 0.01);
  for (const [s, r] of gr) grow(P, s, r);
  // 노화(1단계 2-2)
  // 노화(1단계 2-2): 55세부터 해마다 2%. 내공이 깊으면 늦게 시작하고 느리게 빠진다
  // 9-57: 마흔다섯부터 빠지고, 해가 갈수록 빨리 빠진다. 절정부터만 내공이 늦춘다(oldAge)
  const oaS = oldAge(P);
  if (oaS >= 45) { const k = Math.min(0.12, 0.015 * Math.exp(0.04 * (oaS - 45))); for (const s of ['근력', '순발', '지속', '체력']) P.st[s] *= 1 - k; }
  // 내공(1단계 4장): 운기 칸이 있을 때만
  // 19단계 2-2: 숨만 쉬어도 내공이 쌓이는 몸(breath). 운기 칸이 없으면 breath × 0.4칸, 있으면 그 칸에 breath를 곱한다
  // 단전이 깨진 몸에는 내공이 쌓이지 않는다. 어디서 기운이 들어와도(약·전수·숨) 그달에 흩어진다
  if (P.flags.crippled) { P.qi = 0; P.pqi = 0; }
  if(LIFE.FOUNDATION)LIFE.FOUNDATION.train(P,cnt);
  const bth = LIFE.T ? LIFE.T.breath(P) : 0, slotted = !!(cnt.운기 || cnt.폐관 || cnt.수련);
  if (h && (!LIFE.FOUNDATION||LIFE.FOUNDATION.hasDan(P)) && (slotted || bth > 0)) {
    const breath0 = breath;
    { const breath = slotted ? breath0 * Math.max(1, bth) : 0.4 * bth;
    const rate = (P.flags.crippled ? 0 : 1) * (LIFE.T ? LIFE.T.qiMul(P) : 1) * NGB[gIdx(h.def.g)] * (h.def.ng ? h.def.ng / NGB[gIdx(h.def.g)] : 1) * mulOf(P, 'ng') * qiNatureMul(P, h.def) * (P.realm < 4 ? 2.5 : 1.6) * (1 + 0.08 * P.realm) * breath * closed * (isDemonArt(h.def) && !h.def.ng ? 1.5 : 1) * (LIFE.AF ? LIFE.AF.ngMul(P, h.def) : 1); // 마공 축기 ×1.5는 데이터 ng에 이미 들어 있다(tools/gen_arts.js). ng가 없는 마공 심법(지은 무공 등)만 여기서 곱한다
    qiNatureYear(P, h.def, breath * closed);
    P.capa = Math.max(P.capa, CAPA[P.realm] * mulOf(P, 'capa'));
    P.qi = Math.min(P.capa, P.qi + rate * (P.flags.jadeSeat ? 2 : 1));
    const target = h.def.pur || (/마|혈/.test(h.def.yy || '') ? 70 : 95);
    P.pur += (target - P.pur) * 0.1;
    const fl = fxAll(P, 'flow'), flCap = 100 + fl.reduce((x, f) => x + (f.cap || 0), 0), flMul = fl.reduce((x, f) => x * ((f.grow && f.grow.mul) || 1), 1);
    if (!P.flags.flowStart) { P.flags.flowStart = 1; P.flow += fl.reduce((x, f) => x + (f.start || 0), 0); }
    P.flow = Math.min(flCap, P.flow + (flCap - P.flow) * Math.min(0.5, 0.035 * breath * flMul * (1 + gIdx(h.def.g) * 0.15) * (LIFE.T ? LIFE.T.flowMul(P) : 1)) + 0.3);
    }
  } else if (P.arts.length) P.flow = Math.min(100, P.flow + 0.2);
  // 단전과 심법 없이 약기만으로 내공이 생기지 않는다.
  if(LIFE.FOUNDATION)LIFE.FOUNDATION.refine(P,Math.min(2,((cnt.운기||0)+(cnt.폐관||0)*1.5+(cnt.수련||0)*.5)/4));
  if (effQi(P) >= 60) addAch(P, '갑자');
  // 깨달음(2단계 1-3)
  if (P.arts.length && P.enl < 5) {
    if (LIFE.T && P.age >= 12 && LIFE.T.giftTrig(P) > 0 && P.R() < LIFE.T.giftTrig(P)) P.trigger = Math.max(P.trigger, 1); // 타고난 무재는 수련 중에 깨달음의 계기를 스스로 만난다
    const trig = P.trigger > 0 || cnt.폐관 || (LIFE.T && LIFE.T.enlTrig(P));
    /* 2026-12-21 측정: 이류에서 첫 깨달음만 기다린 해가 명문 제자에게도 가장 길었다(해마다 같은 확률이라 꼬리가 길다). 이류에 올라 무공을 닦은 해가 쌓일수록 첫 깨달음이 가까워진다 */
    if (P.enl === 0 && P.realm >= 2 && ((cnt.수련 || 0) + (cnt.사문 || 0) + (cnt.폐관 || 0) + (cnt.운기 || 0)) > 0) P.flags.enl0Y = (P.flags.enl0Y || 0) + 1;
    const p = (trig ? 0.055 : P.enl === 0 ? (P.member ? 0.04 : 0.025) + Math.min(0.1, (P.flags.enl0Y || 0) * 0.012) : 0.004) /* 2026-12-14: 첫 깨달음(견리)은 몇 해 착실히 배우면 오는 것. 일류의 조건이라 너무 드물면 일류가 서른을 넘긴다 */ * (0.5 + P.apt.오성 / 90) * (LIFE.T ? LIFE.T.enlMul(P) * LIFE.T.enlDepth(P) * Math.pow(LIFE.T.nurtureMul(P), 0.7) : 1) * emul * Math.pow(0.62, P.enl) * (1 + 0.02 * P.realm) * (cnt.폐관 ? 1.5 : 1); // 깊은 깨달음일수록 오성이 가르고, 겪은 것이 많을수록 잘 온다
    if (P.R() < p) { P.enl++; P.flags.gainY = P.year; enlApt(P); enlArt(P); say(P, `${ENL_LINE[P.enl] || ''} 깨달음이 왔다 — <b>${ENL[P.enl]}</b>.`.trim(), 'big'); P.events.push(`${P.age}세에 ${ENL[P.enl]}에 이르렀다`); }
  }
  // 관문 사건과 돌파(2단계 1-4)
  chamoYear(P, cnt);
  practiceYear(P, cnt);
  transcendYear(P, cnt);
  const n = NEXT[P.realm + 1];
  if (n && (P.arts.length || P.enl > 0 || P.real >= 300) && !P.flags.crippled) {
    const ax = LIFE.nextAxes(P);
    stallNote(P, ax);
    const four = ax.ok.slice(0, -1).every(Boolean);
    if (four && n[5] && !P.gates[P.realm + 1]) {
      const st = { '기 발출': ['이해', 60], 강기: ['정신력', 70], 삼화취정: ['정신력', 75], 천인합일: ['정신력', 85], '생사현관 너머': ['정신력', 110] }[n[5]];
      const r = check(P, st[0], st[1], (P.trigger ? 10 : 0) + (LIFE.T ? LIFE.T.gate(P) + clamp((LIFE.T.nurtureMul(P) - 1) * 6, -5, 30) : 0) + (LIFE.AF ? LIFE.AF.gateBonus(P, n[5]) : 0), n[5]); /* 겪은 것(실전·투자·강호행)이 두터우면 관문의 이치도 먼저 보인다 */ /* 관문 이름을 넘겨 「천인합일 관문 +25」 같은 특성 판정이 붙게 한다 */
      if (r.ok) { P.gates[P.realm + 1] = true; say(P, `관문을 넘었다: <b>${n[5]}</b>. ${{ '기 발출': '검끝에서 기운이 뻗어 나갔다.', 강기: '기운이 눈에 보이게 굳었다.', 삼화취정: '세 단전에 기운의 꽃이 피었다.', 천인합일: '천지의 기운이 몸을 지나갔다.', '생사현관 너머': '숨이 멎은 듯 고요한 가운데 삶과 죽음의 경계가 한 걸음 앞에 보였다.' }[n[5]]}`, 'big'); }
      else if (!(P.flags.gateSayY > P.year - 3)) { const gn = P.flags.gateSayN = (P.flags.gateSayN || 0) + 1; P.flags.gateSayY = P.year; say(P, gn === 1 ? `${n[5]}의 관문 앞에서 번번이 막혔다.` : pk(P, [`${n[5]}의 관문은 여전히 닫혀 있다. 기운은 차 있는데 ${st[0] === '이해' ? '그 기운을 밖으로 내는 이치가' : '마음이'} 따라 주지 않는다.`, `몇 해째 ${n[5]}의 문턱에서 맴돈다. 무엇이 모자란지는 알겠는데 손에 잡히지 않는다.`, `오늘도 ${n[5]}의 관문을 두드렸다. 문은 꿈쩍하지 않았다.`]), 'muted'); }
    }
    const comp = !ax.ok.every(Boolean) && lowRealmPass(P, n, ax);
    if (ax.ok.every(Boolean) || comp) P._brk = { comp, cnt: Object.assign({}, cnt), trig: P.trigger || 0 }; // 돌파는 한 해의 끝에 장면으로 치른다(breakYear, T24)
  }
  if (P.realm >= 6) realmTraits(P);
  P.trigger = Math.max(0, P.trigger - 1);
}
// 돌파를 장면으로(T24, 2026-12-08). 다섯 갈래가 다 차면 한 해의 끝에 벽 앞에 앉는다. 어떻게 밀지 고른다:
// 고르게(덜 넘지만 기혈이 뒤집히지 않고, 막힌 자리를 익혀 다음 해가 낫다) · 단번에(잘 넘지만 주화입마가 잦다) · 호법(스승·부모가 위일 때, 엇나가도 붙잡아 준다)
// 같은 벽 앞에서 묻는 것은 세 해에 한 번이다. 묻지 않는 해에는 지난번에 고른 대로 민다. 자동 진행은 예전 판정 그대로다
const BRK_WALL = {
  1: '아랫배에 모인 기운이 처음으로 한 줄기가 되어 맴돌았다. 이 줄기를 혈맥으로 밀어 넣으면 무인의 첫걸음이다.',
  2: '기운이 소주천을 돌다가 늘 같은 자리에서 멈췄다. 등줄기 한가운데의 혈 하나가 기운을 붙잡고 놓지 않는다.',
  3: '초식과 기운이 따로 놀았다. 초식을 펼칠 때마다 기운이 반 박자 늦게 따라온다. 그 반 박자가 벽이다.',
  4: '병기 끝까지 기운이 가기는 하는데 닿는 순간 흩어졌다. 흩어지는 기운을 한 점에 붙들어 둘 수만 있다면.',
  5: '기운을 내는 것이 아니라 기운이 저절로 나가는 자리가 있다. 그 자리 앞에서 오래 서 있었다.',
  6: '세 단전의 기운이 서로를 밀어냈다. 셋을 하나로 모으려면 지금까지 쌓은 것을 한 번 녹여야 한다.',
  7: '안과 밖의 경계가 흐려지는 순간이 가끔 온다. 그 순간을 붙들면 넘는다. 놓치면 처음부터다.',
  8: '숨을 멈추고 앉아 있으면 삶과 죽음의 경계가 한 걸음 앞에 보인다. 그 한 걸음을 디딜지는 내 몫이다.',
};
// 삼류·이류·일류는 기술과 몸의 경지다(docs/v2-realms.md: 내공이 없어도 된다). 내공을 거의 쌓지 않은 사람의 벽은 기운이 아니라 몸과 초식에 있다(2026-12-15 정독: 내공 없는 열세 살 부두 아이의 이류 벽이 「소주천」이었다)
const BODY_WALL = {
  1: '몸이 초식을 따라가지 못했다. 손이 나가면 발이 늦고, 발이 나가면 손이 늦었다. 둘이 한 박자로 맞는 날이 무인의 첫걸음이다.',
  2: '같은 초식을 셀 수 없이 되풀이했다. 몸이 먼저 움직이기는 하는데, 힘이 늘 허리에서 어깨로 넘어가는 자리에서 끊겼다.',
  3: '초식 하나하나는 되는데 이어지지 않았다. 초식과 초식 사이에서 한 번씩 숨이 끊긴다. 그 이음매가 벽이다.',
};
const BODY_OK = {
  고르게: () => '서두르지 않았다. 끊기는 자리 앞에서 천천히, 또 천천히 같은 동작을 했다. 해가 뜰 무렵 힘이 끊기지 않고 끝까지 흘러갔다.',
  단번: () => '이를 악물고 온몸으로 초식을 끝까지 밀어붙였다. 어깨가 빠질 듯 아팠다. 그 한 번에 끊기던 자리가 이어졌다.',
  호법: g => `${J(gLb(g), '이가')} 곁에서 지켜보다가 내 팔꿈치를 한 치 끌어올렸다. 그 한 치에 힘이 끊기지 않고 흘러갔다. ${J(gLb(g), '이가')} 말없이 고개를 끄덕였다.`,
};
const BRK_OK = {
  고르게: () => '서두르지 않았다. 기운을 한 바퀴, 또 한 바퀴 돌리며 벽을 조금씩 밀었다. 새벽녘에 벽이 소리 없이 물러났다.',
  단번: () => '모은 기운을 한꺼번에 벽에 부딪쳤다. 귓속에서 무언가 터지는 소리가 났다. 벽 너머로 기운이 쏟아져 들어갔다.',
  호법: g => `${gLb(g)}의 손바닥이 등에 닿아 있었다. 기운이 엇나가려 할 때마다 그 손이 길을 바로잡았다. 눈을 떴을 때 ${J(gLb(g), '이가')} 말없이 고개를 끄덕였다.`,
};
const gLb = g => g.rels.includes('스승') ? '사부' : g.rels.includes('아버지') ? '아버지' : '어머니';
function brkGuard(P) { return P.bonds.filter(b => b.alive && !b.gone && !b.captive && (b.rels.includes('스승') || b.rels.includes('아버지') || b.rels.includes('어머니')) && (b.realm || 0) > P.realm && (b.bond || 0) >= 20).sort((x, y) => (y.realm || 0) - (x.realm || 0))[0] || null; }
function* breakYear(P) {
  const b = P._brk; P._brk = null;
  const n = NEXT[P.realm + 1];
  if (!b || !n || !P.alive || P.flags.crippled) return;
  const to = P.realm + 1;
  // 낮은 벽(일류·절정)은 혼자서는 그 이치가 보이지 않는다(2026-12-14 사용자: 재능도 투자도 없이 평범하게 강호에서 살면 이류로 산다). 이끌어 준 사람·사문·영약, 또는 목숨을 건 실전과 깨달음이 있어야 연다
  if ((to === 3 || to === 4) && LIFE.T && LIFE.T.guide(P) < (to === 3 ? 0.65 : 1.05)) {
    if (!P.flags['guideSay' + to]) { P.flags['guideSay' + to] = 1; say(P, to === 3 ? '기운은 찼는데 그다음 길이 보이지 않았다. 혼자 익힌 것만으로는 일류의 문턱이 어디인지조차 모르겠다. 이끌어 줄 사람이나 목숨을 건 싸움이 더 있어야 할 것 같다.' : '절정의 벽은 혼자 두드려서 열리는 문이 아니었다. 그 너머를 본 사람의 손길이나, 죽을 고비를 넘긴 싸움 속의 깨달음이 있어야 한다.', 'muted'); }
    return;
  }
  const comp = b.comp, cnt = b.cnt, trig = b.trig, h = trainTarget(P, '심법') || heartArt(P);
  const cue0 = trig > 0 || (cnt.폐관 || 0) >= 2 || P.pillYear === P.year;
  let way = P.auto ? null : P.flags.brkWay || null, g = null, asked = false, dev = false, wallA = null;
  const near = P.flags.brkNear && P.flags.brkNear.r === P.realm ? P.flags.brkNear.v : 0;
  const bodyW = P.realm + 1 <= 3 && (P.qi || 0) < 5; // 기운이 아니라 몸과 초식의 벽
  if (!P.auto && P.age >= 10 && !(P.realm + 1 >= 5 && !cue0) && !(P.flags.brkAskR === P.realm && P.year - P.flags.brkAskY < 3)) {
    P.flags.brkAskR = P.realm; P.flags.brkAskY = P.year; asked = true;
    const gd = brkGuard(P);
    const lead0 = [cnt.폐관 ? '문을 걸어 잠근 지 여러 달이 지났다.' : '', trig ? '지난 싸움에서 본 것이 아직 손끝에 남아 있었다.' : '', near ? '지난번에 막혔던 자리가 어디인지 이제는 안다.' : ''].filter(Boolean).join(' ');
    // 벽 앞에 앉은 사람에 따라 선택지가 갈린다(data/act_wall.js, 2026-12-20). 판정은 아래에서 그대로 한다
    if (LIFE.ACT && LIFE.ACT.def('px_wall')) {
      wallA = { bodyW, gd, trig, h, lead: lead0, wall: (bodyW ? BODY_WALL : BRK_WALL)[P.realm + 1] };
      yield* LIFE.ACT.run(P, { id: 'px_wall', n: `${REALMS[P.realm + 1]}의 벽`, arg: wallA }, P.month);
      if (!P.alive) return;
      if (wallA.skip) { P.flags.brkNear = { r: P.realm, v: Math.min(12, near + 6) }; return; }
      way = wallA.way || '고르게';
      if (way === '호법') g = gd; else if (!wallA.mod && !wallA.dev) P.flags.brkWay = way;
    } else {
    const opts = bodyW ? [['몸을 고르게 다잡으며 천천히 민다', '오늘 넘지 못해도 다치지는 않을 것 같다', 'fore'], ['단번에 벽을 친다', '넘을 수 있을 것 같다. 몸이 상할 수도 있다', 'fore']] : [['기운을 고르게 다스리며 천천히 민다', '오늘 넘지 못해도 몸은 상하지 않을 것 같다', 'fore'], ['단번에 벽을 친다', '넘을 수 있을 것 같다. 기혈이 뒤집힐 수도 있다', 'fore']];
    if (gd) opts.push(bodyW ? [`${gLb(gd)}께 봐 달라고 청한다`, '곁에서 보아 주면 자세가 엇나가도 바로잡아 줄 것 같다', 'fore'] : [`${gLb(gd)}께 호법을 청한다`, '곁에서 지켜 주면 기운이 엇나가도 붙잡아 줄 것 같다', 'fore']);
    const lead = [cnt.폐관 ? '문을 걸어 잠근 지 여러 달이 지났다.' : '', trig ? '지난 싸움에서 본 것이 아직 손끝에 남아 있었다.' : '', near ? '지난번에 막혔던 자리가 어디인지 이제는 안다.' : ''].filter(Boolean).join(' ');
    const text = `${lead ? lead + ' ' : ''}${bodyW ? BODY_WALL[P.realm + 1] + ' 오늘 밤 그 벽 앞에 섰다.' : BRK_WALL[P.realm + 1] + ' 오늘 밤 그 벽 앞에 앉았다.'}`;
    const a = yield { ask: `${REALMS[P.realm + 1]}의 벽`, text, options: opts };
    const pick = (opts[a] || opts[0])[0];
    say(P, text, 'big'); say(P, `▸ ${pick}`, 'pick');
    way = /호법|봐 달라/.test(pick) ? '호법' : /단번/.test(pick) ? '단번' : '고르게';
    if (way === '호법') g = gd; else P.flags.brkWay = way;
    }
  }
  const wayB = (way === '단번' ? 12 : way === '고르게' ? -6 : way === '호법' ? 6 : 0) + near + (wallA ? wallA.mod || 0 : 0);
  if (comp && !P.flags['comp' + P.realm]) { P.flags['comp' + P.realm] = 1; say(P, comp, 'muted'); }
  // 초절정부터는 타고난 그릇이 벽의 높이를 가른다. 상중(75) 아래는 모자란 만큼 벽이 높다. 후천(투자·실전·강호행)이 두터우면 그만큼 민다
  const tal = (P.apt.근골 + P.apt.오성) / 2 + 30 * Math.max(0, ...fxAll(P, 'prodigy').filter(v => typeof v === 'number')), talPen = to >= 5 ? Math.max(0, 75 - tal) * [0, 0, 0, 0, 0, 1.5, 1.8, 2, 2][to] : 0; // 천무지체 같은 재목(fx.prodigy)은 그 자체가 그릇이다
  const nurB = to >= 5 && LIFE.T ? clamp((LIFE.T.nurtureMul(P) - 1) * 20, -15, 45) : 0;
  const dc = BREAK_DC[P.realm + 1] + talPen + (comp ? 5 : 0) + (h && /마/.test(h.def.yy || '') ? (P.realm + 1 <= 4 ? -10 : 15) : 0) + (LIFE.MAD ? LIFE.MAD.breakDC(P, h, P.realm + 1) : 0);
  const brk = fxAll(P, 'break').reduce((a, v) => a + v, 0);
  const r = check(P, null, dc, wayB + aptMod(P.apt.오성, 2) + (trig ? 15 : 0) + (P.pillYear === P.year ? 10 : 0) + brk + (LIFE.T ? LIFE.T.breakBonus(P, h) : 0) + nurB, '경지 돌파');
  // 화경부터는 해가 바뀐다고 넘는 벽이 아니다(2026-12-03 사용자: 특전 켜고 달리면 어지간해서 화경). 계기(싸움·깨달음·폐관·영약)가 있는 해에만, 주사위 운이 아니라 실력으로 넘는다
  const fought = P.flags.gritNow && P.flags.gritNow.y === P.year && P.flags.gritNow.n >= 2; // 올해 여러 번 목숨을 걸고 칼을 섞었으면 그 싸움이 계기가 된다
  const backed = LIFE.T && LIFE.T.nurtureMul(P) >= 3; // 사문이 온 힘을 다해 밀어주고 실전이 겹친 천재에게는 해마다가 계기다(사문이 벽 앞의 해를 골라 준다)
  const big = P.realm + 1 >= 5, cue = trig > 0 || (cnt.폐관 || 0) >= 2 || P.pillYear === P.year || fought || backed;
  // 예순이 넘으면 큰 벽을 넘기 해마다 더 어렵다. 벽 앞에서 늙어 가는 사람이 더 많다
  // 2026-12-15 감사: 화경은 예순~여든의 장로가 오르는 자리인데 예순부터 벌점이 붙어 사실상 닫혀 있었다. 화경의 나이 벽은 일흔다섯부터다
  if (big) r.margin -= Math.max(0, P.age - (P.realm + 1 === 6 ? 75 : 60)) * (P.realm + 1 === 6 ? 1.2 : P.realm + 1 === 5 ? 0.6 : 0.25);
  if (big && r.ok && (!cue || r.margin < 0)) { r.ok = false; r.fum = false; if (!cue && !P.flags['cueSay' + P.realm]) { P.flags['cueSay' + P.realm] = 1; say(P, `${REALMS[P.realm + 1]}의 문 앞까지는 왔다. 하지만 이 문은 그냥 두드려서는 열리지 않는다. 무언가 계기가 필요하다.`, 'muted'); } }
  if (r.ok) {
    if (asked) say(P, wallA && wallA.okText && !bodyW ? wallA.okText : (bodyW ? BODY_OK : BRK_OK)[way](g), 'big'); P.flags.brkNear = null; if (g && asked) g.bond = (g.bond || 0) + 5;
    const path = P.realm === 7 ? transcendState(P).path : null;
    enterRealm(P, P.realm + 1); if (P.age >= 40 && P.realm >= 3) P.flags.lateBloom = 1;
    if (path) { P.flags.transcendedBy = path; say(P, '배웠던 무공의 이치가 한 호흡에 녹아들었다. 초식을 떠올리지 않아도 몸과 기운과 뜻이 함께 움직인다.', 'big'); }
    say(P, `<b>${REALMS[P.realm]}</b>${P.realm < 4 ? ' 무인으로 인정받을 실력을 갖췄다.' : '의 경지에 올랐다!'}`, 'realm');
    if (P.realm >= 2 && !P.flags['react' + P.realm]) P.flags['react' + P.realm] = P.year + 1;
    P.events.push(`${P.age}세에 ${REALMS[P.realm]}에 올랐다`);
    if (P.realm > P.peak) P.peak = P.realm;
    if (P.realm === 1) addAch(P, '첫걸음'); if (P.realm === 4) addAch(P, '벽을 넘다');
    if (P.realm === 3 && P.age < 20) addAch(P, '소년고수');
    if (P.age >= 40 && !P.firsts.realmUp) addAch(P, '늦깎이');
    if (P.realm === 4 && aptBelow(P.apt.오성, '스물에하나아래')) addAch(P, '둔재의 노력');
    if (P.realm === 3 && aptBelow(P.apt.근골, '스물에하나아래')) addAch(P, '약골의 집념');
    P.firsts.realmUp = true;
    addFame(P, [0, 0, 0, 0, 20000, 100000, 500000, 2000000, 5000000][P.realm] || 0);
    if (P.realm === 4 && !P.epithet) makeEpithet(P, 'realm');
    if (P.realm === 7) { const others = P.bonds.filter(x => x.alive && x.realm >= 7).length; say(P, others ? `이제 천하제일을 다투는 사람이 ${['', '둘', '셋'][others] || '여럿'}이다. 그 가운데 하나가 나다.` : '지금 천하에 나를 넘는 사람이 없다. 사람들이 나를 천하제일인이라 부르기 시작했다.', 'big'); }
    // 생사경: 전인미답·등봉조극의 자리. 세상이 아는지에 따라 반응이 갈린다(2026-12-03 사용자: 전인미답 같은 표현)
    if (P.realm === 8) {
      P.flags.r8Y = P.year;
      const seen = !(P.flags.hidden || P.plan === '폐관');
      say(P, pk(P, [
        '<b>전인미답(前人未踏)</b> — 앞선 누구도 밟아 보지 못한 땅에 발을 디뎠다. 살고 죽는 것의 경계가 눈앞에서 걷혔다.',
        '<b>등봉조극(登峰造極)</b> — 무(武)라는 산의 꼭대기에 섰다. 고개를 들어도 더 오를 곳이 보이지 않는다.',
        '삶과 죽음이 한 호흡 안에 들었다. 옛이야기 속에만 있는 줄 알았던 자리, <b>전인미답</b>의 경지다.',
      ]) + ' ' + (seen ? pk(P, [
        '강호에 <b>고금제일인(古今第一人)</b>이라는 말이 돌기 시작했다. 산 아래까지 와서 절만 하고 돌아가는 이들이 생겼다.',
        '천 년에 하나 날까 말까 한 사람이라고들 했다. 이름난 문파의 장문인들이 먼저 사람을 보내 인사를 청했다.',
        '사람들은 이제 나를 사람이 아니라 <b>살아 있는 전설</b>이라 부른다. 칼을 쥔 이들이 내 이름 앞에서 목소리를 낮춘다.',
      ]) : '아는 사람은 아무도 없다. 문밖의 산은 어제와 같았다.'), 'big');
    }
    realmTraits(P);
    if (P.realm === 3) revealTraits(P, '재능');
  } else if (bodyW && r.fum && way === '단번') {
    say(P, '끝까지 밀어붙이다 몸이 먼저 꺾였다. 어깨에서 뚝 하는 소리가 났다.', 'ng'); hurtMe(P, 1, { kind: '외상', why: '벽을 억지로 밀다' });
  } else if (!bodyW && ((r.fum && way !== '고르게') || P.R() < (way === '단번' ? 0.06 : 0) + (wallA ? wallA.dev || 0 : 0) + (way === '고르게' || g ? 0.3 : 1) * 0.03 * (mulOf(P, 'deviate') * (LIFE.TF ? LIFE.TF.devMul(P) : 1) * (LIFE.AF ? LIFE.AF.deviateMul(P) : 1) - 1))) {
    dev = true;
    // 뒤집히기 직전: 멈출지, 끝까지 밀지, 사람을 부를지(data/act_wall.js px_wall_dev, 2026-12-20)
    let dc2 = 0;
    if (!g && wallA && LIFE.ACT.def('px_wall_dev')) {
      const hp = P.bonds.filter(b => b.alive && !b.gone && !b.captive && (b.rels.includes('스승') || b.rels.includes('아버지') || b.rels.includes('어머니') || b.rels.includes('의형제')) && (b.realm || 0) > P.realm).sort((x, y) => (y.realm || 0) - (x.realm || 0))[0] || null;
      const hn = hp ? (hp.rels.includes('스승') ? '사부' : hp.rels.includes('아버지') ? '아버지' : hp.rels.includes('어머니') ? '어머니' : hp.name) : null;
      const da = { help: hp, helpN: hn, helpO: hn ? J(hn, '을를') : '', helpSay: hp && hp.rels.includes('의형제') ? '숨 쉬어. 천천히. 내가 잡고 있어.' : '숨 쉬어라. 천천히. 내가 잡고 있다.' };
      yield* LIFE.ACT.run(P, { id: 'px_wall_dev', n: '거꾸로 도는 기운', arg: da }, P.month);
      if (!P.alive) return;
      if (da.out === 'stop') { P.qi *= 0.9; P.flags.brkNear = { r: P.realm, v: Math.min(12, near + 2) }; return; }
      if (da.out === 'crack') { P.qi *= 0.85; P.flags.brkNear = { r: P.realm, v: 12 }; hurtMe(P, 1, { kind: '내상', why: '벽을 끝까지 밀다' }); return; }
      if (da.out === 'saved') { P.qi *= 0.85; if (hp) { hp.bond = (hp.bond || 0) + 6; } return; }
      if (da.out === 'dev2') dc2 = 10;
    }
    if (g && asked) { say(P, `기혈이 뒤집히려는 순간 ${gLb(g)}의 내력이 등을 타고 들어왔다. 엇나간 기운이 한 줄기씩 제자리로 돌아갔다. 눈을 떴을 때 ${gLb(g)}의 얼굴이 하얗게 질려 있었다. "다시는 혼자 이러지 마라."`, 'ng'); P.qi *= 0.9; g.bond = (g.bond || 0) + 8; return; }
    say(P, '돌파하다 기혈이 뒤집혔다. <b>주화입마</b>다!', 'ng'); if (LIFE.MAD) LIFE.MAD.shock(P, 15, '주화입마');
    const r2 = check(P, '정신력', dc2 + (60 + P.realm * 5) * Math.sqrt(mulOf(P, 'deviate') * (LIFE.TF ? LIFE.TF.devMul(P) : 1) * (LIFE.AF ? LIFE.AF.deviateMul(P) : 1)), 0, '주화입마');
    if (!r2.ok) { if (P.R() < 0.3) { die(P, '주화입마로 숨이 끊어졌다', 'qi'); return; } if (crippleByQi(P, '돌파하다 뒤집힌 기혈')) return; P.qi *= 0.5; say(P, '내공의 절반을 잃었다.', 'ng'); hurtMe(P, 3, { kind: '내상', why: '주화입마' }); }
    else { say(P, '간신히 기혈을 바로잡았다.'); addAch(P, '주화입마를 넘다'); }
  }
  if (!r.ok && !dev && asked) {
    if (way === '단번') { P.qi *= 0.92; say(P, '벽에 금이 갔다가 다시 닫혔다. 가슴이 한참 울렸고 며칠 동안 기운이 잘 돌지 않았다.', 'ng'); }
    else { P.flags.brkNear = { r: P.realm, v: Math.min(12, near + 4) }; say(P, way === '호법' ? `벽은 열리지 않았다. ${J(gLb(g), '이가')} 손을 거두며 말했다. "${pk(P, ['서두르지 마라. 기운이 아직 덜 찼다.', '오늘은 여기까지다. 막힌 자리는 내가 보았다. 다음에는 그 자리부터 민다.', '나쁘지 않았다. 문고리는 잡았다.'])}"` : '벽은 꿈쩍하지 않았다. 그래도 기운은 흐트러지지 않았다. 어느 자리를 밀어야 하는지는 조금 알 것 같다.', 'muted'); }
  } else if (!r.ok && !dev && way === '고르게') P.flags.brkNear = { r: P.realm, v: Math.min(12, near + 2) };
}
function* careerYear(P, cnt) {
  if(P.career==='military'&&LIFE.CONT)LIFE.CONT.militaryYear(P);
  if (!P.career) { if (P.age >= 10 && P.flags.homeCareer && P.age < 15) P.skill[P.flags.homeCareer] = Math.min(300, (P.skill[P.flags.homeCareer] || 0) + 12); return; }
  const c = careerDef(P.career), fr = careerFrame(c), e = slotEff(cnt.생업 || 0);
  const cap = careerCap(P, c), cur = P.skill[c.id] || 0;
  if (cnt.생업) P.skill[c.id] = Math.min(1000, cur + Math.max(0, cap - cur) * 0.08 * careerApt(P, c) * e * 1.6 * (P.flags.quiet ? 1.5 : 1)); // 25단계: 강호와 연을 끊으면 생업에 몰두한다
  if (!P.closed && !P.captivity && !P.jail && !(P.chain && !P.chain.paused)) yield* careerPromote(P); // 폐관·옥중·연계 이야기 도중에는 생업의 관문(시험·승급)이 오지 않는다
  // 돈은 economyYear(9-37)가 센다. 상인은 재산이 장사 밑천이라 오르내린다
  if (c.id === 'merchant' && cnt.생업) P.wealth *= 1 + (-0.2 + P.R() * 0.6 * (0.8 + P.rung * 0.1));
  if (P.wealth >= 100000) addAch(P, '거부');
}
function* careerPromote(P, force) {
  const c = careerDef(P.career), fr = careerFrame(c), next = P.rung + 1;
  if (next >= fr.rungs) return;
  if (!force && P.flags.lateCareer && P.flags.lateCareer.c === c.id && P.year - P.flags.lateCareer.y < 2) return; // 다 커서 들어선 생업은 두 해는 지나야 첫 관문이 온다(관문 글이 '여러 해 따라다닌' 사람을 말한다)
  const sk = P.skill[c.id] || 0;
  if (!force) {
    if (sk < fr.th[next]) return;
    if (P.R() >= (fr.gate[next] || 0)) return;
    const gt = LIFE.TPL.filter(t => t.src === '생업관문' && t.need.to === next && tplOk(P, t));
    if (gt.length) { yield* runTpl(P, wpick(P, gt, t => t.w || 10), P.month || 1 + Math.floor(P.R() * 12)); return; }
    if (next === fr.rungs - 1 && next !== 6) { if (sk < fr.apexSkill || P.R() >= fr.apexWin) return; }
    else if (!check(P, null, fr.dc[next] || 60, (sk - fr.th[next]) / 10, c.n).ok) return;
  }
  rungUp(P);
}
// 생업에서 한 단 오른다(조용한 승급과 관문 사건의 rungup 효과가 같이 쓴다)
function rungUp(P) {
  const c = careerDef(P.career); if (!c) return; const next = P.rung + 1; if (next >= careerFrame(c).rungs) return;
  P.rung = next; P.flags['rung_' + c.id] = next;
  say(P, `${c.n} 일에서 한 단 올랐다: <b>${c.lad[next]}</b>.`, next >= 3 ? 'big' : 'ok');
  if(c.id==='military'&&LIFE.CONT){const m=LIFE.CONT.military(P);m.year=null;LIFE.CONT.militaryYear(P);}
  if (LIFE.ES) LIFE.ES.onRung(P, c, next); // 조정의 높은 단에 오르면 하사가 내려온다(engine/estate.js)
  if (next >= 4) { addFame(P, next === 4 ? 20000 : 200000); P.events.push(`${P.age}세에 ${J(c.lad[next], '이가')} 되었다`); }
  if (c.id === P.flags.homeCareer && next >= 4) addAch(P, '가업을 잇다');
  if (c.id === 'scholar' && next === 3) addAch(P, '장원급제');
}
// 사다리별 [최소 나이, 필요 경지](0 범인 … 7 현경). p1 6장 위상: 일류 = 대문파 당주·장로, 절정 = 장문인·원로
const LADDER_RULE = LIFE.LADDER_RULE = {
  sect: [[0, 0], [12, 1], [15, 1], [18, 2], [24, 2], [28, 3], [32, 3], [36, 3], [45, 3], [55, 4], [65, 4], [45, 4]],
  clan: [[0, 0], [0, 0], [16, 1], [22, 2], [28, 3], [35, 3], [50, 4], [25, 3], [45, 4]],
  league: [[0, 0], [18, 1], [24, 2], [28, 3], [33, 3], [38, 3], [40, 4], [45, 4], [50, 5]],
  demon: [[0, 0], [16, 1], [20, 2], [24, 2], [28, 3], [32, 3], [36, 3], [40, 4], [48, 4], [50, 5], [50, 5]],
  bandit: [[0, 0], [16, 0], [20, 1], [24, 1], [28, 2], [32, 2], [36, 3], [45, 4]],
  beggar: [[0, 0], [12, 0], [16, 1], [20, 1], [26, 2], [35, 3], [45, 3], [50, 4]],
  info: [[0, 0], [15, 0], [20, 1], [25, 1], [30, 2], [38, 2], [45, 3], [50, 3]],
  assassin: [[0, 0], [17, 1], [21, 2], [26, 2], [32, 3], [38, 3], [45, 4]],
  shadow: [[0, 0], [17, 1], [22, 1], [28, 2], [36, 3], [42, 3], [48, 4]],
  guard: [[0, 0], [18, 0], [23, 1], [28, 1], [33, 2], [40, 2], [48, 3]],
  escort: [[0, 0], [17, 1], [22, 1], [27, 2], [33, 2], [40, 3], [46, 3]],
};
function promote(P, force) {
  const m = P.member; if (!m || (!force && P.age < 16) || m.kind === '속가' || m.kind === '객경') return;
  const f = facDef(m.fid), lad = ladderOf(f), next = m.rank + 1;
  if (next >= lad.length) return;
  const cultM = !!(LIFE.CULT && LIFE.CULT.cultOf(P));
  if (!force && cultM) return; // 마교의 자리는 햇수로 오르지 않는다. 마도관 성적·강자존 도전·천거·싸움의 공으로만(engine/cult.js)
  // 마교에서 공으로 오를 때도 그 자리에 앉은 사람의 경지 폭(ladderBand)에 한 단 넘게 못 미치면 앉지 못한다
  if (force === 'merit' && cultM) { const b = facBand(P, `${f.n}의 ${String(lad[next]).split('·')[0]}`, { fac: f }); if (b && P.realm < b[0] - 1) { say(P, '공은 인정받았지만, 그 자리에 앉은 자들의 무공에 아직 못 미친다. 교는 약한 자를 윗자리에 앉히지 않는다.', 'muted'); return; } }
  if (!force && LIFE.ORG && !LIFE.ORG.promoteOk(P, next, lad.length)) return; // 26단계: 안에서의 평판이 그 자리만큼 쌓여야 오른다

  /* 세가의 소가주·가주는 그 집 성을 이은 직계만 오른다. 방계는 원로까지, 외성 무사는 총관까지(2026-12-03) */
  const blood = m.kind === '직계' && P.origin && P.origin.f === m.fid;
  if (f.lad === 'clan' && !blood && next >= lad.length - 2) return;
  if (m.kind === '고용' && f.lad === 'clan' && next >= lad.length - 3) return;
  const top = next === lad.length - 1;
  // 자리마다 최소 나이·경지·그 자리에 머문 햇수가 있다(9-32). 스무 살 장로·채주는 없다
  const rule = (LADDER_RULE[f.lad] || [])[next] || [Math.round(16 + next * 3), Math.min(6, Math.floor(1 + 4 * next / (lad.length - 1)))];
  const [minAge, needRealm] = rule, stay = 2 + Math.floor(next / 2);
  // 'merit'(사건의 공): 판정과 재임 햇수는 건너뛰되 나이(3년 여유)·경지 조건은 지킨다
  if (force === 'merit') { if (P.age < minAge - 3 || P.realm < Math.max(0, needRealm - ((f.prestige || 0) <= 1 ? 1 : 0)) || top) { P.merit += 15; say(P, '공을 세웠지만 아직 그 자리에 오를 나이·경지가 아니다. 공적으로 쌓였다.', 'muted'); return; } }
  else if (!force) {
    if (P.age < minAge) return;
    if (P.realm < Math.max(0, needRealm - ((f.prestige || 0) <= 1 ? 1 : 0))) return;
    // 자리보다 경지가 두 단계 넘게 높으면 재임 햇수와 판정을 건너뛴다. 그런 고수를 말단에 두지 않는다
    const over = P.realm - needRealm >= 2;
    if (!over && P.year - (m.rankY || m.since || P.year) < stay) return;
    if (top && LIFE.ARC && LIFE.ARC.ownsTop(P, f)) return; // 33단계: 꼭대기 자리는 결말 시나리오의 계승 장면만 준다(engine/endarcs.js)
    if (top && P.R() > 0.04) return;
    const dc = next * 15 / (lad.length / 8) + f.prestige * 10;
    if (!over && force !== 'merit' && !check(P, null, dc, P.merit / 2 + Math.min(20, stageOf(P.fame) * 5) + (LIFE.ORG ? LIFE.ORG.promoteBonus(P) : 0)).ok) return;
  }
  m.rank = next; m.rankY = P.year; let same = false;
  if (f.lad === 'sect' && next >= 4) m.disc = m.disc === '속가제자' ? m.disc : null;
  // 직위가 올라도 제자 신분을 낮은 이름으로 덮지 않는다(2026-12-03 사용자: 입문제자·진산제자·배분이 애매하다. 친전제자가 승급하자 '내문제자'가 됐다)
  else if (f.lad === 'sect') { const nd = ['입문제자', '평제자', '내문제자', '진산제자'][next]; same = !!nd && !discUp(m, nd); }
  const sub = f.lad === 'sect' && next < 4;
  if (rankName(P) === '속가제자') same = true; // 속가는 직위 이름이 따로 없다: '속가제자에 올랐다'가 되지 않게
  say(P, same ? pk(P, [`${f.n}에서 ${m.disc || '속가제자'}의 이름은 그대로지만, 맡는 일이 한 단 무거워졌다.`, `${m.disc || '속가제자'}로 불리는 것은 같다. 다만 이제 아랫사람 몇의 수련을 내가 챙긴다.`, `이름은 여전히 ${m.disc || '속가제자'}다. 사문 일에서 내 말이 조금 더 무거워졌다.`, `${f.n} 어른들이 맡기는 일이 늘었다. ${m.disc || '속가제자'}라는 이름은 그대로다.`]) : sub ? `${f.n}의 ${rankName(P)} 가운데 <b>${J(m.disc, '으로')}</b> 올랐다.` : (m.instHead ? `${f.n}에서 <b>${seatName(P)}</b>의 자리에 올랐다. ${rankName(P)}의 일은 그대로 맡는다.` : `${f.n}에서 <b>${rankName(P)}</b>에 올랐다.`) /* 기관을 맡은 뒤로는 승급마다 「연무청 교두에 올랐다」가 되풀이됐다(2026-12-16 정독) */, 'big');
  if (!same) P.events.push(`${P.age}세에 ${f.n}의 ${J(sub ? m.disc : seatName(P), '이가')} 되었다`);
  if (LIFE.ES && !top && !same) LIFE.ES.onRank(P, f, next, sub ? m.disc : rankName(P)); // 높은 자리에 오르면 소속이 재산을 내린다(engine/estate.js)
  if (top) { addFame(P, (f.size || 100) * 200); P.flags.leader = f.id; addAch(P, '수장의 자리'); }
  const a = factionArt(P, m.fid, accessGrade(P)); if (a && gIdx(a.g) >= (mainArt(P) ? gIdx(mainArt(P).def.g) : 0)) learn(P, a, '사문에서 전수받았다');
}

// 이름과 무공이 자리보다 한참 높으면 안에서 먼저 자리를 내민다(2026-12-10 사용자: "현 사천제일고수 / 하급 무사 — 너무 이상하지 않음?
// 명성이나 이런 거 고려하면 내부에서도 당연히 승진이나 직위를 제안해야지"). 모든 세력에 같다.
// 다음 자리에 흔한 경지(마교·사파 등은 그 자리 사람의 경지 폭, 문파·세가는 자리 규칙)보다 두 단 넘게 높거나, 이름이 천하에 나고 경지가 그 자리에 닿으면
// 그 세력의 윗선이 사람을 보낸다. 받으면 경지에 맞는 자리까지 한 번에 오르되 수장·부수장 자리와 핏줄이 정하는 자리는 건너뛰지 않는다
function seatNeed(P, f, k) {
  const lad = ladderOf(f); if (!lad[k]) return 9;
  const b = !['sect', 'clan'].includes(f.lad) ? facBand(P, `${f.n}의 ${String(lad[k]).split('·')[0]}`, { fac: f }) : null;
  if (b) return b[0];
  const rule = (LADDER_RULE[f.lad] || [])[k]; return rule ? rule[1] : Math.min(6, Math.floor(1 + 4 * k / (lad.length - 1)));
}
function overSeat(P) {
  const m = P.member; if (!m || ['속가', '객경'].includes(m.kind) || isHead(P) || P.age < 18) return 0;
  const f = facDef(m.fid); if (!f) return 0;
  const lad = ladderOf(f), next = (m.rank || 0) + 1; if (next >= lad.length - 2) return 0;
  const need = seatNeed(P, f, next), fame = stageOf(P.fame || 0);
  return P.realm >= need + 2 || (fame >= 3 && P.realm >= need) ? 1 : 0;
}
LIFE.overSeat = overSeat;
function* seatOffer(P) {
  if (LIFE.noSeatOffer || !P.member || P.jail || P.captivity || !overSeat(P) || (P.flags.seatOffY > P.year - 4) || (P.flags.seatNo || 0) >= 2) return; /* 사양한 자리를 네 해마다 같은 글로 다시 권했다(2026-12-16 정독). 두 번 사양하면 더 권하지 않는다 */
  const m = P.member, f = facDef(m.fid), lad = ladderOf(f);
  P.flags.seatOffY = P.year;
  // 경지에 맞는 자리까지(수장·부수장 줄 앞까지)
  let to = m.rank || 0; while (to + 1 < lad.length - 2 && seatNeed(P, f, to + 1) <= P.realm && to - (m.rank || 0) < 3) to++;
  if (to <= (m.rank || 0)) return;
  const seat = String(lad[to]).split('·')[0], cult = f.lad === 'demon', fame = stageOf(P.fame || 0) >= 3;
  const who = cult ? '교주의 사자' : f.lad === 'sect' ? '장문인의 전갈을 든 사형' : f.lad === 'clan' ? '가주의 집사' : `${f.n}의 윗선이 보낸 사람`;
  const why = fame ? '바깥에서 내 이름이 이만큼 났는데 안에서는 말석에 두니 남들이 웃는다고 했다' : '내 무공이 지금 자리의 사람들과 너무 동떨어졌다고 했다';
  const text = `${J(who, '이가')} ${P.flags.seatNo ? '다시 ' : ''}찾아왔다. ${P.flags.seatNo ? '지난번에 사양한 일을 잊지 않았다며, ' : ''}${why}. ${cult ? `"교는 강한 자를 아래에 두지 않는다. ${seat}의 자리를 받아라. 그 자리에 앉은 자는 내일 비킨다."` : `"${seat}의 자리를 맡아 주시오."`}`;
  const c = yield { ask: `${f.n}에서 온 자리`, text, options: [[`${seat} 자리를 받는다`, '책임과 견제가 따른다'], ['사양한다', '몇 해 뒤 다시 올지 모른다']] };
  say(P, text, 'act', P.month);
  if (c !== 0) { P.flags.seatNo = (P.flags.seatNo || 0) + 1; say(P, P.flags.seatNo === 1 ? '자리를 사양했다. 윗선은 더 말하지 않았다. 사양한 까닭을 두고 말이 돌았다.' : '또 사양했다. 사자는 한참 나를 보다가 돌아갔다. 윗선은 다시는 자리를 들고 오지 않을 것이다.', 'muted', P.month); return; }
  while ((m.rank || 0) < to) { const r0 = m.rank; promote(P, true); if (m.rank === r0) break; }
  if (cult && LIFE.CULT && P.cult) { P.cult.sasuk = 0; }
}
// 공적으로 비급각을 열람한다(4단계 3-4): 열린 등급 안에서 지금 주무공보다 높거나, 빠진 역할의 무공
// 2026-12-15 감사(비급은 귀하게): 긴 생 한 편에 새 무공이 스물 가지를 넘었고, 그 절반이 이 열람이었다. 열람은 몇 해에 한 번이다(흑도는 더 드물다). 공 값은 그대로 두어 승급 속도는 건드리지 않는다
function artFromMerit(P) {
  if (P.merit < 15 || P.age < 10) return;
  { const f = facDef(P.member.fid), gap = f && ['sect', 'clan', 'demon'].includes(f.lad) ? 4 : 6; if (P.flags.meritArtY != null && P.year - P.flags.meritArtY < gap) return; }
  const acc = accessGrade(P), atk = P.arts.filter(a => (a.def.roles || [a.def.role]).includes('공격')), mg = atk.length ? Math.max(...atk.map(a => gIdx(a.def.g))) : -1, m = mainArt(P);
  const missing = !heartArt(P) ? '심법' : !byRole(P, '경신') ? '경신' : !byRole(P, '방어') ? '방어' : null;
  let want = null;
  if (acc > mg) want = factionArt(P, P.member.fid, acc, '공격');
  else if (missing && P.R() < 0.5) want = factionArt(P, P.member.fid, acc, missing);
  else { const h = heartArt(P); if (h && acc > gIdx(h.def.g)) want = factionArt(P, P.member.fid, acc, '심법'); }
  if (want && !(want.role === '공격' && m && gIdx(want.g) < mg)) { P.merit -= 20; P.flags.meritArtY = P.year; learn(P, want, '비급각에서 받아 익히기 시작했다'); }
}

// ---------- 세계 사건 ----------
function* worldYear(P) {
  const w = P.world; if (!w) return;
  if (LIFE.WGL && LIFE.WGL.syncDead) LIFE.WGL.syncDead(P);
  G.WORLDSIM.step(w);
  const evs = w.ev.slice(P.wev); P.wev = w.ev.length;
  const me = P.member && P.member.fid;
  for (const e of evs) {
    if (e.k === '닻' && (e.t || '').length) { const a = (G.ANCHORS || []).find(x => x.id === e.a); if (a && (a.k === '메인' || a.k === '정사')) say(P, `세상: ${e.t.split(/(?<=다\.)/)[0]}`, 'world'); if (a && /정마대전/.test(a.t || '') && P.realm >= 1 && P.age >= 16) yield* warCall(P, a); if (a && /망|건국|왕조|함락/.test(a.t || '') && a.k === '정사') addAch(P, '세상이 바뀌다'); if (a && /혈겁/.test(a.t || '')) P.flags.bloodYear = P.year; }
    // 사문이 무너지는 밤에 그 안에 있었다면(2026-12-04 사용자: 잘 살다가 쳐들어온 적에게 죽을 수 있어야 한다). 밖에 나가 있었으면 소식만 듣는다
    if (me && e.f === me && e.k === '멸문' && P.age >= 15 && !P.captivity && !P.jail && P.R() < 0.7) {
      const mf = facDef(me), n = makeNpc(P, `${mf.n}을 친 무리의 선봉`, [0, 1]);
      say(P, pk(P, [`한밤중에 종이 미친 듯이 울렸다. 산문 쪽 하늘이 붉었다. 담장을 넘어온 자들이 보이는 대로 베고 있었다.`, `새벽 안개 속에서 화살이 비처럼 쏟아졌다. 장로들의 거처가 먼저 불탔다. 사형 하나가 내 앞에서 쓰러졌다.`]), 'big');
      yield* fightAsk(P, n, '무너지는 산문', { forced: true, lethal: true });
      if (!P.alive) return;
      say(P, '불길 속을 빠져나왔다. 뒤를 돌아보지 않았다.', 'ng');
    }
    if (me && e.f === me && e.k === '재건' && isHead(P)) P.flags.sectRose = P.year; // 내가 이끄는 사문이 몰락에서 다시 섰다(engine/growk.js 「무너진 산문을 세운 자」)
    if (me && e.f === me && e.k === '멸문') { P.flags.sectFell = P.year; say(P, `<b>${facDef(me).n}</b>${J(facDef(me).n, '이가').slice(-1)} 무너졌다. 사문이 사라졌다.`, 'big'); yield* notice(P, '사문이 무너졌다', [`${facDef(me).n}${J(facDef(me).n, '이가').slice(-1)} 무너졌다는 소식이 왔다.`, relPeople(P, ['사형', '사저', '사제', '사매']).some(b => b.alive) ? '사형제들의 생사는 아무도 몰랐다.' : '', '돌아갈 곳이 없어졌다.'].filter(Boolean).join(' '), '사문의 원수를 잊지 않는다'); P.member = null; P.flags.ronin = true; P.trigger = 2; P.threads.push({ k: '복수', step: 0 }); }
    if (me && e.k === '전쟁' && e.t.includes(facDef(me).n) && P.realm >= 1 && P.age >= 16) yield* warCall(P, null, e.t);
  }
  if (LIFE.WGL) { yield* LIFE.WGL.year(P, evs); if (!P.alive) return; } // 시드 배치 층: 가까운 세상 소식·영물 소문·소속의 쟁탈 소집·빈손이 된 세력
  for (const h of w.hz) if (h[0] === P.year && h[1] === P.region) {
    if (h[2] === '역병') { say(P, `${P.region}에 역병이 돌았다.`, 'world'); if (!check(P, '회복', 45).ok) { hurtMe(P, 2, { kind: '병', why: '역병에 걸려' }); if ((P.age < 8 || P.age > 60) && P.R() < 0.3 && !(P.age < 10 && P.R() < [0, 0, 0.9, 1][(P.opts && P.opts.childCare) | 0])) die(P, '역병으로 세상을 떠났다', 'sick'); } }
    if (h[2] === '홍수' || h[2] === '가뭄') { say(P, `${P.region}에 ${h[2] === '홍수' ? '큰물이 졌다' : '가뭄이 들었다'}.`, 'world'); P.wealth *= 0.85; if (P.wealth < 5 && (P.age < 6 || P.age > 65) && P.R() < 0.08) die(P, '굶주림으로 세상을 떠났다', 'hunger'); }
    if (h[2] === '왜구') { say(P, '왜구가 바닷가 고을을 덮쳤다.', 'world'); if (P.realm >= 1 && P.R() < 0.5) { const n = makeNpc(P, '왜구 낭인', [-1, 0]); const r = yield* fight(P, n, { lethal: true }); if (r.win) addFame(P, 50); } }
    if (h[2] === '마적') say(P, '마적 떼가 길을 끊었다.', 'world');
  }
}
function* notice(P, title, text, btn, who) {
  if (P.auto) return;
  yield { ask: title, text, who, month: P.month, options: [[btn || '받아들인다', '']] };
}
LIFE._notice = notice;
function* warCall(P, a, txt) {
  if (P.flags.warYear === P.year) return; P.flags.warYear = P.year;
  // 25단계: 소집령은 연계 이야기(data/chainbook3.js)로 — 지령, 전장으로 가는 길의 조우, 전선, 적장, 논공
  if (P.chain && P.chain.id === 'war') return; // 이미 전장에 있다
  // 무림공적은 맹의 방을 보고 모이는 자리에 설 수 없다. 맹이 쫓는 몸이다(2026-12-10 로그 감사: 공적이 무림맹 편에서 정마대전을 치렀다)
  if (P.flags.gongjeok && sideOf(P) !== '마') { if (P.flags.warSkipY !== P.year) { P.flags.warSkipY = P.year; say(P, `${(txt || a.t).split(/(?<=다\.)/)[0]} 고을마다 맹의 방이 붙었다. 방 옆에는 내 얼굴이 그려진 공적의 방도 붙어 있었다. 맹의 진에 들어가는 날이 내 목이 떨어지는 날이다.`, 'muted'); } return; }
  if (LIFE.C && G.CHAINS && G.CHAINS.war && P.realm >= 1) {
    if (P.chain) { const od = (G.CHAINS[P.chain.id] || {}).n; say(P, `소집령이 왔다. 「${od || '하던 일'}」${J(od || '하던 일', '은는').slice(String(od || '하던 일').length)} 여기서 접는다.`, 'muted'); P.chain = null; }
    const head = (txt || a.t).split(/(?<=다\.)/)[0];
    const foe = txt ? ((G.FACTIONS || []).find(f => P.member && f.n !== facDef(P.member.fid).n && txt.includes(f.n)) || {}).n : null;
    if (isHead(P)) { say(P, `${head} 내 세력도 휩쓸렸다.`, 'big'); }
    const mf = P.member && facDef(P.member.fid);
    yield* notice(P, '소집령', [head, mf ? `${mf.n}에서 전령이 왔다. 싸울 수 있는 제자는 모두 내려오라는 명이었다.` : isHead(P) ? '내 사람들의 눈이 모두 나를 향했다.' : '고을마다 칼 쓸 줄 아는 사람을 모은다는 방이 붙었다.',
      P.spouse && P.spouse.alive ? `${J(P.spouse.name, '이가')} 짐을 꾸려 주며 아무 말도 하지 않았다.` : '', P.hurt >= 2 ? '상처가 다 아물지 않았지만 빠질 수는 없었다.' : ''].filter(Boolean).join(' '), mf ? '명을 받들어 전장으로 간다' : '전장으로 간다');
    LIFE.C.start(P, 'war', Object.assign({ txt: head }, foe ? { foe } : {}));
    addAch(P, '정마대전');
    yield* LIFE.C.month(P, P.month);
    return;
  }
  const ch = yield { ask: '소집령', text: `${txt || a.t} 소집령이 왔다.`, options: [['참전한다', '세 번 싸운다'], ['몸을 숨긴다', '명성이 깎인다']] };
  say(P, `${txt || a.t.split(/(?<=다\.)/)[0]} 소집령이 왔다.`, 'big'); say(P, `▸ ${ch ? '몸을 숨긴다' : '참전한다'}`, 'pick');
  if (ch === 1) { addFame(P, -50); return; }
  addAch(P, '정마대전'); let w = 0;
  for (let i = 0; i < 3 && P.alive; i++) { const n = makeNpc(P, pk(P, LIFE.F ? LIFE.F.foeRole(P) : ['마교 무사', '적의 고수', '적의 무사']), [-1, 0]); const r = yield* fight(P, n, { lethal: i === 2 }); if (r.win) w++; else if (P.hurt >= 2) { say(P, '크게 다쳐 싸움터에서 물러났다.', 'ng', P.month); break; } }
  if (P.alive) { say(P, w >= 3 ? '세 번 싸워 세 번 다 이겼다.' : w === 2 ? '세 번 싸워 두 번을 이겼다.' : w === 1 ? '세 번 싸워 한 번밖에 이기지 못했다.' : '세 번 싸워 한 번도 이기지 못했다.', w >= 2 ? 'ok' : ''); /* 플레이어 글에 숫자 금지(2026-12-22) */ addFame(P, w * 100); P.real = Math.min(1000, P.real + 100); P.trigger = 2; P.merit += w * 10; }
}

// ---------- 사슬 ----------
const MY_SIDE = ['스승', '은인', '벗', '의형제', '제자', '수하', '정인', '배우자', '가족', '아버지', '어머니', '자식', '형제자매'];
function threadFoe(P, th) {
  const n = th.npc;
  if (n && n.alive !== false && !(n.rels || []).some(r => MY_SIDE.includes(r))) return n;
  if (!th.foe) { th.foe = makeNpc(P, '원수', [0, 1]); fleshOut(P, th.foe); if (n && n.alive === false && th.k === '복수') say(P, `${J(n.name, '을를')} 해친 자는 ${ESS(th.foe.name)}.`, 'thread'); }
  return th.foe;
}
// 실의 한 걸음을 지난 일로 적는다(「음모」: 단서를 쫓는다 — 뜻을 이뤘다 같은 표 말투 대신)
const THREAD_PAST = { 묻는다: '물었다', 알아낸다: '알아냈다', 맞선다: '맞섰다', 따라붙는다: '따라붙었지만 떨쳐 냈다', 찾는다: '찾았다', 모은다: '모았다', 푼다: '풀었다', 싸운다: '싸워 이겼다', 마주한다: '마주했다', 쫓는다: '쫓았다', 이룬다: '이뤘다', 찾아간다: '찾아갔다', 밝힌다: '밝혔다', 넣는다: '넣었다', 듣는다: '들었다', 담판한다: '담판을 지었다', 넘는다: '넘었다', 올린다: '올렸다', 적응한다: '적응했다', 딛는다: '디뎠다', 만난다: '만났다' };
function threadPast(t) { const m = String(t).match(/^(.*?)(\S+)$/); if (!m) return t; const v = THREAD_PAST[m[2]]; return v ? m[1] + v : t; }
function* threadYear(P) {
  for (const th of P.threads.slice()) {
    const T = G.EVENT_THREADS[th.k]; if (!T) continue; if (P.plan === '폐관' && th.k !== '추격') continue; // 문을 건 해에는 실마리를 쫓으러 나가지 않는다(쫓아오는 자는 온다)
    if (P.R() >= T.p) continue;
    const step = T.steps[th.step], m = step.match(/^(.*)\((.+)\)$/);
    const txt = m ? m[1] : step, st = m ? m[2] : null;
    if (st === '싸움' && th.k !== '추격' && P._hurtYM != null && P.year * 12 + (P.month || 0) - P._hurtYM < 4) continue; // 갓 다친 몸(석 달 안)으로는 실마리를 쫓아 칼을 들러 나서지 않는다(2026-12-21 회귀: 화살에 어깨를 다친 바로 뒤 「음모」 싸움)
    let ok = true;
    if (st === '싸움') { const n = threadFoe(P, th); const r = yield* fight(P, n, { lethal: true }); ok = r.win; }
    else if (st) ok = check(P, st, 55).ok;
    const lead = th.from && !th.told ? `${agoText(P, th.y, th.m)} 「${th.from}」에서 생긴 실마리를 쫓았다. ` : ''; th.told = true;
    if (!ok) th.fails = (th.fails || 0) + 1;
    say(P, ok ? `${lead}「${th.k}」의 일로 ${threadPast(txt)}.` : `${lead}「${th.k}」의 일로 나섰지만 ${th.fails >= 2 ? pk(P, ['이번에도 헛걸음이었다', '찾던 사람은 이미 자리를 떴다', '말해 줄 사람들이 입을 닫았다', '흔적은 비에 씻겨 있었다']) : pk(P, ['뜻대로 되지 않았다', '한 발 늦었다', '쥔 것 없이 돌아왔다'])}.`, 'thread');
    if (!P.alive) return;
    if (!ok && st === '싸움') { yield* applyFx(P, T.fail, th.foe || th.npc); P.threads.splice(P.threads.indexOf(th), 1); continue; }
    if (ok) { th.step++; th.fails = 0; }
    // 세 번 헛걸음하면 실이 끊긴다(해마다 같은 실패를 되풀이하지 않게)
    if (!ok && th.fails >= 3) { say(P, `「${th.k}」의 실마리가 끊겼다. 더 쫓을 길이 없다.`, 'muted'); P.threads.splice(P.threads.indexOf(th), 1); continue; }
    if (th.step >= T.steps.length) { say(P, `「${th.k}」의 일이 끝났다.`, 'big'); yield* applyFx(P, T.end, th.foe || th.npc); P.threads.splice(P.threads.indexOf(th), 1); if (th.k === '복수') addAch(P, '원수를 갚다'); }
  }
}

// ---------- 수명 ----------
// 경지 특성(2단계 3-14): 화경·현경에 오르면 몸이 바뀐다
// 삼화취정·임독양맥은 화경 초입, 오기조원·환골탈태·회춘은 화경 극, 생사현관은 생사경.
const REALM_TRAITS = { 6: ['임독양맥 타통', '삼화취정', '한서불침'], 7: ['천인합일'], 8: ['생사현관 타통'] };
// 몸을 새로 짤 때 되살아나는 후유증. 잃은 팔과 눈은 돌아오지 않는다
const REBORN_HEAL = new Set(['다친 손', '손목 힘줄이 끊어짐', '손가락을 잃음', '굳은 어깨', '절름발이', '망가진 무릎', '굳은 몸', '얼굴의 칼자국', '찢어진 귀', '상한 허리', '부러진 갈비의 후유증', '끊어진 경맥', '금 간 단전', '상한 폐', '역류하는 기혈', '피 섞인 기침', '병치레하는 몸', '유리몸', '병약']);
function rebornBody(P, n, look) {
  const healed = P.traits.filter(t => REBORN_HEAL.has(t.n) || (t.fx && t.fx.stat && t.fx.stat.풍모 < 0 && !t.realm));
  if (healed.length) { P.traits = P.traits.filter(t => !healed.includes(t)); say(P, `뼈와 살이 새로 짜이며 몸에 남았던 흉터와 후유증도 사라졌다(${healed.map(t => '「' + t.n + '」').join(' ')}).`, 'ok'); }
  if (P.cnt) P.cnt.위중n = 0;
  P.wounds = []; P.hurt = 0;
  // 최선의 모습: 풍모가 오른다. 반로환동은 젊은 날 가장 좋던 얼굴로 돌아간다
  P.apt.풍모 = Math.max(P.apt.풍모 + 10, look);
  // 반로환동하면 젊은 날 가장 좋던 얼굴을 넘어 「경국지색」이 된다(2026-12-09 사용자 요청). 함께 지닐 수 없는 얼굴 특성(옥면·추한 얼굴·흉터)은 걷힌다
  if (n === '반로환동' && !P.traits.some(t => t.n === '경국지색')) {
    const d = (G.TRAITS || []).find(t => t.n === '경국지색');
    if (d) {
      const t = Object.assign({}, d), gone = P.traits.filter(x => traitClash([t], x));
      for (const x of gone) loseTrait(P, x.n, false);
      P.traits.push(t); if (LIFE.D && LIFE.D.traitOn) LIFE.D.traitOn(P, t); looksFit(P);
      say(P, `얼굴이 눈부시게 피어났다. 지나는 사람마다 걸음을 멈추고 돌아본다 — <b>「경국지색」</b>.`, 'big');
    }
  }
}
// 자질은 타고난 것만이 아니다(2026-12-02). 풍모를 뺀 넷이 산 만큼 자란다. 타고난 몫(3d6×5, 90까지)을 넘는 일은 드물다
//  근골: 어린 날 사문·스승 밑에서 몸을 다지면, 그리고 경지가 오를 때마다 몸이 바뀐다
//  오성: 깨달음이 올 때마다 머리가 트인다
//  심성: 깨달음이 오고 경지가 오를 때 마음이 다져진다
//  기연: 남을 살린 음덕이 쌓이면 하늘이 한 번 더 돌아본다
const APT_CAP = 100;
// 자질이 자라는 몫(2026-12-07 사용자: 어리고 경지 낮고 경험·깨달음이 없는데 쉽게 오른다). 타고난 값에서 나이·경지·실전·깨달음이 허락한 만큼만 오른다.
// 근골은 몸이 자라는 열여덟까지와 경지·실전, 오성은 깨달음, 심성은 깨달음·경지·실전, 기연·풍모는 조금. 높은 자질일수록 더 더디다(상중 이상 절반, 절품 이상 다시 절반)
function aptRoom(P, k) {
  const born = (P.aptBorn || {})[k] ?? P.apt[k], r = P.realm || 0, e = P.enl || 0, x = Math.min(1000, P.real || 0), ag = Math.min(18, P.age || 0);
  const allow = k === '근골' ? ag / 6 + r * 1.5 + x / 400 : k === '오성' ? e * 2 + r * 0.5 + x / 600 : k === '심성' ? e + r + x / 500 : k === '기연' ? 6 : k === '풍모' ? 4 : 5;
  return born + allow - P.apt[k];
}
LIFE.aptRoom = aptRoom;
function aptUp(P, k, v) { if (!(k in P.apt) || v <= 0) return 0; const b = P.apt[k]; if (b >= APT_CAP) return 0; v = Math.min(v * (b >= 90 ? 0.25 : b >= 74 ? 0.5 : 1), aptRoom(P, k)); if (v <= 0.05) return 0; P.apt[k] = Math.round(Math.min(APT_CAP, b + v) * 10) / 10; (P.aptGain = P.aptGain || {})[k] = ((P.aptGain || {})[k] || 0) + P.apt[k] - b; return P.apt[k] - b; }
LIFE.aptUp = aptUp;
function realmApt(P) {
  const key = 'aptR' + P.realm; if (P.flags[key]) return; P.flags[key] = true;
  const g = aptUp(P, '근골', P.realm >= 6 ? 6 : P.realm >= 4 ? 4 : P.realm >= 2 ? 2 : 1); aptUp(P, '심성', P.realm >= 4 ? 3 : 1);
  if (g >= 4) say(P, '경지가 오르며 몸이 다시 짜였다. 뼈마디가 굵어지고 숨이 깊어졌다.', 'ok');
}
function enlArt(P) { if (LIFE.AG) LIFE.AG.onEnl(P); const m = mainArt(P); if (!m) return; const mx = artMax(m.def), b = m.sung; m.sung = Math.min(mx, m.sung + mx / 8); if (m.sung > b) { const k = m.enlN = (m.enlN || 0) + 1; /* 같은 무공에 같은 깨달음 글이 네 번(2026-12-16 정독) */ say(P, [`「${m.def.n}」에서 늘 막히던 대목이 이어졌다. 초식과 초식 사이가 한 호흡으로 붙는다.`, `「${m.def.n}」의 구결 한 줄이 이제야 제 뜻으로 읽혔다. 손이 먼저 알아들었다.`, `「${m.def.n}」을 펼치다 문득 멈췄다. 같은 초식인데 무게가 실리는 자리가 달라졌다.`, `「${m.def.n}」의 끝 초식이 처음 초식으로 되돌아 이어졌다. 한 바퀴를 돈 것이다.`][(k - 1) % 4].replace(/」을 /, J(m.def.n, '을를').slice(m.def.n.length) === '를' ? '」를 ' : '」을 '), 'ok'); } }
function enlApt(P) { aptUp(P, '오성', 4); aptUp(P, '심성', 2); }
LIFE.realmTraits = P => realmTraits(P);
function realmTraits(P) {
  realmApt(P);
  const list = [];
  for (let r=6;r<=P.realm;r++) list.push(...(REALM_TRAITS[r] || []));
  if (P.realm > 6 || P.realm === 6 && P.stage >= 1) list.push('반박귀진');
  if (P.realm > 6 || P.realm === 6 && P.stage >= 2) list.push('오기조원', '환골탈태', '반로환동');
  for (const n of list) {
    const t = (G.TRAITS_REALM || []).find(x => x.n === n); if (!t || P.traits.some(x => x.n === n)) continue;
    P.traits.push(t);
    for (const [k, v] of Object.entries((t.fx || {}).stat || {})) if (k in P.apt) P.apt[k] += v;
    // 몸이 스무 살로 돌아가면 몸의 늙음(흰머리·노안·빠진 이·굳은 관절 등)도 걷힌다(2026-12-03 QA: 반로환동한 생사경에게 흰머리·빠진 이가 남아 있었다)
    if (n === '반로환동') { const OLD = ['희어진 머리', '노안', '굳은 관절', '짧아진 숨', '빠진 이', '어두워진 귀', '중풍의 기미']; P.traits = P.traits.filter(x => !OLD.includes(x.n)); P.flags.rejuv = true; for (const k of ['근력', '순발', '지속', '체력']) P.st[k] = Math.max(P.st[k], statCap(P, k) * 0.9); }
    say(P, { 환골탈태: '뼈와 살이 새로 맞춰졌다. 묵은 탁기가 검은 땀으로 빠져나가고, 살결이 맑아지고 눈빛이 깊어졌다 — <b>환골탈태</b>.', '두 번째 환골탈태': '다시 한번 뼈와 살이 새로 짜였다. 거울 속 얼굴이 낯설 만큼 맑다 — <b>두 번째 환골탈태</b>.', 반로환동: `흰머리가 검어지고 주름이 펴졌다. 거울 속에 ${J(P.sex === 'f' ? '가장 고왔던 스무 살 무렵의 여인' : '가장 빛나던 스무 살 무렵의 청년', '이가')} 서 있다 — <b>반로환동</b>.`, '임독양맥 타통': '임맥과 독맥이 뚫려 기운이 막힘없이 돈다.', '생사현관 타통': '생사현관이 열렸다.', 천인합일: '하늘과 땅의 기운이 내 숨과 하나가 되었다.', 삼화취정: '정·기·신 세 기운이 정수리에 모였다 — <b>삼화취정</b>.', 한서불침: '한겨울 눈밭에서도 한여름 볕 아래서도 몸이 흔들리지 않는다 — <b>한서불침</b>.', 반박귀진: '기세가 안으로 갈무리되어 겉으로는 평범한 사람처럼 보인다 — <b>반박귀진</b>.' }[n] || `「<b>${n}</b>」에 이르렀다.`, 'big');
    P.events.push(`${P.age}세에 ${n}`);
    if (/환골탈태/.test(n)) rebornBody(P, n, n === '환골탈태' ? 75 : 85);
    if (n === '반로환동') rebornBody(P, n, 90);
  }

}
LIFE.realmTraits = realmTraits;
// 죽음(9-36): 옛 시대라 범인은 병과 사고로 일찍 죽는다. 경지가 오를수록 잔병이 사라지고 상처도 덜 치명적이다.
// 늙음은 경지·근골·내공·특성으로 늦춰지고 상한이 없다(현경 고수는 이백 년도 산다). 반로환동이면 늙음이 멎는다
const SICK = [1, 0.85, 0.65, 0.45, 0.25, 0.15, 0.08, 0.03, 0.01];
const WOUND = [1.3, 1.1, 1, 0.8, 0.6, 0.4, 0.25, 0.1, 0.03];
const ILLS = ['학질', '이질', '폐병', '열병', '돌림병', '종기', '독한 고뿔', '배앓이'];
function mortality(P) {
  if (P.age < 6) { const q = P.wealth < 10 ? 0.03 : P.wealth < 100 ? 0.022 : 0.012; if (P.R() < q * (hasTrait(P, '병약') ? 2 : 1)) { if (LIFE.D && LIFE.D.nearDeath(P, 'child')) return; const ill = pk(P, ['홍역', '열병', '설사병', '겨울 추위', '마마']); /* 갈림길 하나 없이 끝나는 생이 되지 않게: 병약하지 않으면 앓고 살아난다(2026-12-04 QA: 열다섯 전에 일곱에 하나꼴로 죽었다) */ if (!hasTrait(P, '병약')) { say(P, `${J(ill === '겨울 추위' ? '겨울 추위에 고뿔' : ill, '을를')} 앓아 죽을 고비를 넘겼다.`, 'birth'); return; } die(P, J(ill, '으로') + ' 세상을 떠났다', 'child'); } return; }
  if (P.deathWin && P.age >= P.deathWin[0] && P.age <= P.deathWin[1] && P.realm < 4 && P.R() < 0.04) { die(P, '타고난 절맥이 터져 세상을 떠났다', 'vein'); return; }
  // 9-57: 절정 아래는 그 시대 사람의 수명을 따른다. 쉰을 넘으면 늙음·병·상처의 위험이 해마다 곱으로 늘어난다.
  // 절정부터는 깊은 내공이 늙음을 조금 늦춘다(oldAge). 반로환동이면 늙음이 멎는다
  // 반로환동은 늙음을 서른 해 되돌릴 뿐 멈추지는 않는다(2026-12-03 QA: 반로환동한 생사경이 400살 상한까지 죽지 않았다)
  // 생사경: 기운이 사람의 몸에 담기지 않을 만큼 커지면 등선한다. 몇 해 앞서 조짐이 보인다(2026-12-03 사용자: 기운이 너무 강해서 등선한다)
  if (P.realm === 8 && P.flags.r8Y != null) {
    const yrs = P.year - P.flags.r8Y;
    if (yrs >= 4 && P.R() < 0.02 + 0.015 * (yrs - 4) * (P.flags.r8Sign ? 1 : 0)) {
      say(P, pk(P, ['새벽에 운기를 마치고 눈을 뜨자 몸이 바람처럼 가벼웠다. 더는 땅이 나를 붙들지 않는다.', '마지막으로 제자들과 식구들을 한 사람씩 불러 앉혔다. 할 말은 길지 않았다.']), 'big');
      die(P, '우화등선(羽化登仙)했다 — 몸에 담기지 않을 만큼 커진 기운이 하늘로 돌아갔다. 앉았던 자리에 옷 한 벌만 남았다', 'ascend'); return;
    }
    if (yrs >= 3 && P.R() < 0.3) { const SG = ['기운이 몸 밖으로 넘친다. 지나간 자리의 마른 풀이 고개를 든다.', '숨을 고를 때마다 몸이 가벼워진다. 이 몸이 기운을 오래 담지 못하리라는 것을 안다.', '등선(登仙)이 멀지 않았다는 말이 제자들 사이에서 조용히 돈다.', '잠든 사이 방 안에 맑은 향이 가득 찼다. 문밖을 지나던 이들이 걸음을 멈췄다.']; const si = SG.map((_, k) => k).filter(k => k !== P.flags.r8Sign - 1), k = si[Math.floor(P.R() * si.length)]; P.flags.r8Sign = k + 1; say(P, SG[k], 'muted'); }
  }
  const oa = oldAge(P), ageF = oa > 50 ? Math.exp(0.07 * (oa - 50)) : 1;
  const sick = (oa >= 50 && P.realm < 4 ? Math.max(SICK[P.realm], 0.7) : SICK[P.realm]) * (hasTrait(P, '병약') ? 2 : 1) * (LIFE.TF ? LIFE.TF.sickMul(P) : 1), poor = P.wealth < 10 ? 1.4 : P.wealth >= 1000 ? 0.7 : 1;
  // 한 해 앓는 병: 보이게 적고, 그해 죽을 확률을 올린다
  let q = 0.006 * sick * poor;
  if (P.age >= 10 && P.R() < Math.min(0.7, 0.07 * sick * poor * ageF)) { const ill = pk(P, ILLS); P.illYear = ill; say(P, fresh(P, 'illLine', [`${J(ill, '을를')} 앓아 한 철을 누워 지냈다.`, `${J(ill, '이가')} 찾아왔다. 열에 들떠 며칠을 헛소리를 하다 겨우 일어났다.`, `${ill}에 걸려 한동안 자리보전을 했다. 일어나 보니 계절이 바뀌어 있었다.`, `${J(ill, '을를')} 앓았다. 약값이 들고 일손이 놀았다.`]).replace(/\$\{ill\}/g, ill), 'ng'); /* 한 생에 같은 줄 세 번(2026-12-20) */ q += Math.min(0.5, 0.05 * poor * ageF); P.flags.illSurvive = 1; }
  if (P.age >= 12 && P.age < 25) q *= 0.5; /* 한창때 몸은 병을 잘 이긴다. 조심히 살아도 다섯에 하나가 스물 전에 앓다 죽었다(2026-12-08 QA: 열다섯 고뿔, 해수병) */
  q += 0.012 * Math.exp(0.09 * (oa - 50));
  const wf = Math.sqrt(ageF);
  // 위중한 상처는 다친 해와 이듬해에 목숨을 노린다. 그 뒤로는 요양 중이라도 위험이 크게 줄어든다
  { const fresh = (P.wounds || []).some(w => w.lv >= 3 && P.year - w.y <= 1); { let wq = P.hurt === 3 ? (fresh ? 0.12 : 0.02) * WOUND[P.realm] * wf : P.hurt === 2 ? 0.01 * WOUND[P.realm] * wf : 0; if (wq && LIFE.V3) wq = LIFE.V3.lethal(P, 'wound', wq); q += wq; } }
  if (P.poison) q += 0.03 * WOUND[P.realm];
  if (LIFE.D) q += LIFE.D.extraQ(P);
  if (LIFE.TF) q *= LIFE.TF.liveMul(P); // 생존 판정 +n(지살성·생사현관 타통)
  if (P.R() < q) {
    /* 고를 틈 없이 아이가 죽지 않게: 병약하지 않은 아이는 크게 앓고 일어난다(2026-12-04 QA: 정 극품 아이가 여덟 살에 오한 한 줄 뒤 죽었다) */
    if (P.age < 12 && !hasTrait(P, '병약') && !P.hurt && !P.poison) { say(P, pk(P, ['한여름에 오한이 들었다. 이불을 세 겹 덮어도 이가 딱딱 부딪쳤다. 사흘 밤을 넘기고서야 열이 내렸다.', '어느 아침 머리가 깨질 듯 아프다며 자리에 누웠다. 의원이 다녀가고 열흘을 앓았다. 일어난 날 죽 한 그릇을 다 비웠다.']), 'ng'); hurtMe(P, 1, { kind: '병' }); return; }
    if (LIFE.D && LIFE.D.nearDeath(P, 'ill')) return;
    if (P.illYear && P.R() < 0.6) { die(P, `${J(P.illYear, "으로")} 세상을 떠났다`, 'sick'); return; }
    const fresh2 = (P.wounds || []).some(w => w.lv >= 2 && P.year - w.y <= 1);
    // 예고 없는 죽음이 되지 않게: 젊은 나이의 병·사고에는 앞 장면을 붙인다
    const young = !(fresh2 && P.age < 60) && P.realm < 6 && P.age <= 60, yk = young ? pk(P, ['병', '해수', '사고']) : null;
    if (yk) say(P, pk(P, yk === '병' ? ['어느 아침 머리가 깨질 듯 아프다며 자리에 누웠다. 의원이 다녀간 뒤로 식구들이 말을 잃었다.', '한여름에 오한이 들었다. 이불을 세 겹 덮어도 이가 딱딱 부딪쳤다.'] : yk === '해수' ? ['늦가을부터 기침이 그치지 않았다. 약을 달여 먹어도 차도가 없었고, 기침 끝에 피가 묻어 나왔다.', '겨울 내내 기침을 했다. 봄이 와도 가슴의 쇳소리가 가시지 않았다.'] : ['장마에 불어난 개울을 건너다 발을 헛디뎠다.', '산길에서 무너진 돌더미에 깔렸다.', '얼어붙은 비탈에서 미끄러져 머리를 크게 다쳤다.']), 'ng');
    // 상처로 죽는 해에도 앞 장면이 있다(2026-12-15 감사: 덧난 상처 죽음의 셋에 하나가 그해 기록에 아무 단서 없이 끝났다)
    if (fresh2 && P.age < 60) { const w0 = (P.wounds || []).filter(w => w.lv >= 2).sort((x, y) => y.lv - x.lv)[0], at = w0 && w0.part ? `${w0.part}의 ` : '';
      say(P, pk(P, [`아물어 가던 ${at}상처에서 다시 열이 올랐다. 상처 둘레가 검붉게 부어올랐고, 의원은 고개를 저었다.`, `장마가 들자 ${at}상처가 곪기 시작했다. 사흘째부터는 물도 넘기지 못했다.`, `밤마다 ${at}상처 자리가 불에 덴 듯 뜨거웠다. 기를 돌려 눌러 보아도 열은 내리지 않았다.`]), 'ng'); }
    die(P, fresh2 && P.age < 60 ? '상처가 덧나 세상을 떠났다' : P.realm >= 8 ? '우화등선(羽化登仙)했다 — 몸에 담기지 않을 만큼 커진 기운이 하늘로 돌아갔다' : P.realm >= 6 ? '좌화했다 — 앉은 채로 숨을 거두었다' : P.age > 60 ? pk(P, ['노환으로 세상을 떠났다', '중풍으로 세상을 떠났다', '잠든 채 깨어나지 않았다']) : yk === '해수' ? '해수병으로 세상을 떠났다' : yk === '사고' ? '사고로 세상을 떠났다' : '병으로 세상을 떠났다', fresh2 && P.age < 60 ? 'combat' : P.age > 60 ? 'age' : 'sick');
  }
  if (P.flags.illSurvive && P.alive) { P.flags.illSurvive = 0; if (P.age >= 15) addAch(P, '역병을 이겨 내다'); }
  P.illYear = null;
}
// 늙음의 나이: 절정 아래는 제 나이 그대로. 절정부터 경지와 내공이 몇 해에서 수십 해를 늦춘다. 특성(life·aging)은 경지와 상관없이 더한다
function oldAge(P) {
  const tr = fxAll(P, 'life').concat(fxAll(P, 'aging')).reduce((a, v) => a + (typeof v === 'number' ? v : 0), 0);
  // 초절정부터 늙음이 느려진다. 절정은 아직 제 나이를 따른다
  const deep = P.realm >= 5 ? [0, 0, 0, 0, 0, 10, 25, 50, 100][P.realm] + Math.min(15, effQi(P) / 20) : 0;
  // 늦추는 몫에 상한: 특성·영약은 서른 해까지, 경지·반로환동까지 합쳐 백열 해까지(2026-12-03 QA: 생사경이 324세까지 살아 같은 해가 수백 번 이어졌다)
  return P.age - Math.min(110, deep + Math.max(-30, Math.min(30, tr + (LIFE.AF ? LIFE.AF.lifeAdj(P) : 0))) + (P.flags.rejuv ? 30 : 0)); // 영약의 수명, 회광반조의 대가(engine/artfx.js)
}
LIFE.oldAge = oldAge;
// 회복(12단계 보강): 가만히 두면 더디다. 요양 방침이면 두세 배 빠르고, 몸을 쓰는 방침(수련·유람·협행·의뢰)이면 더디고 가끔 도진다
const STRAIN = new Set(['수련', '강호 유람', '협행·의뢰', '소속의 일', '세력 운영']);
function restMul(P) { const k = PLAN_ALIAS[P.plan] || P.plan; return k === '요양' ? 1.8 : P.closed ? 1.3 : k === '사람과 함께' || k === '생업' ? 1 : STRAIN.has(k) ? 0.55 : 1; }
function recover(P, months = 0) {
  const oa = oldAge(P), slow = oa > 50 ? Math.exp(-0.04 * (oa - 50)) : 1; // 늙으면 상처가 더디 낫는다
  if (months && (P.wounds || []).length) {
    const rest = restMul(P);
    // 어린 몸은 빨리 아문다: 회복 수련이 없어도 어른 보통만큼은 친다. 열 살 아래 두 배, 열다섯 아래 1.7배, 스물 아래 1.3배(2026-12-03 사용자 지적)
    const young = P.age < 10 ? 2 : P.age < 15 ? 1.7 : P.age < 20 ? 1.3 : 1, rec = P.age < 20 ? Math.max(100, baseOf(P, '회복')) : baseOf(P, '회복');
    const rate = months * slow * (0.5 + rec / 400) * (P.career === 'doctor' ? 1.2 : 1) * rest * young;
    // 덜 나은 몸으로 무리하면 상처가 도진다
    if (rest < 1 && P.age >= 15 && (PLAN_ALIAS[P.plan] || P.plan) !== '수련' && P.wActM !== P.year * 12 + P.month) for (const w of P.wounds) if (w.lv >= 2 && P.R() < 0.04 * months) { const add = 2 + Math.floor(P.R() * 3); w.left += add; w.total += add; { const wh = `${w.part ? w.part + '의 ' : ''}${w.k === '내상' ? '내상이' : w.k === '병' ? '병이' : '상처가'}`, ad = monthsWord(add); say(P, fresh(P, 'woundAct', [`덜 나은 몸으로 무리하다 ${wh} 도졌다. 낫는 날이 ${ad} 더 멀어졌다.`, `괜찮다 싶어 일을 서둘렀더니 ${wh} 다시 말썽이다. ${ad} 더 누워 지내야 한다.`, `${P.plan === '생업' ? '일터에서' : '길에서'} 몸을 너무 썼다. 밤새 ${wh} 쑤셨다. 낫는 날이 ${ad} 늦어졌다.`]), 'ng', P.month); } }
    for (const w of P.wounds.slice()) {
      w.left -= rate;
      if (w.left <= 0) {
        P.wounds.splice(P.wounds.indexOf(w), 1);
        if (w.lv >= 2) say(P, `${w.part ? w.part + '의 ' : ''}${J(w.k === '내상' ? '내상' : w.k === '병' ? '병' : '상처', '이가')} ${P.year - (w.y ?? P.year) >= 2 ? `${nativeN(P.year - w.y)} 해 만에` : '마침내'} 나았다.` /* 앓은 햇수는 실제 지난 해로, 숫자 대신 말로(2026-12-16 정독: 넉 달 만에 나은 상처가 「2년 만에」) */, 'ok');
        if ((w.lv >= 3 && P.R() < 0.18) || (w.lv === 2 && w.k === '내상' && P.R() < 0.05)) maim(P, w.k, w.part, w.lv >= 3 ? '위중한 상처의 후유증' : '내상의 뒤끝', w.lv);
      }
    }
    syncHurt(P);
    if (!P.wounds.length && P.planBeforeRest) { P.plan = P.planBeforeRest; P.planBeforeRest = null; say(P, LIFE.D ? LIFE.D.restOut(P) : '몸을 추스르고 하던 일로 돌아갔다.', 'muted'); }
  } else if (!(P.wounds || []).length) P.hurt = 0;
  if (P.poison && check(P, '체력', 50).ok) P.poison = 0;
}
// 자동 진행에서는 크게 다치면 요양으로 바꾼다(사람이 고르는 방침은 건드리지 않는다)
function autoRest(P) { if (P.auto && P.age >= 15 && P.hurt >= 2 && (PLAN_ALIAS[P.plan] || P.plan) !== '요양' && !P.planBeforeRest) { P.planBeforeRest = P.plan; P.plan = '요양'; say(P, LIFE.D ? LIFE.D.restIn(P) : '상처를 다스리려 한동안 요양하기로 했다.', 'muted'); } }

// ---------- 시대와 지역의 위험(10단계 6-1) ----------
const CHAPTERS = [[-500, -222, '검의 시대'], [-221, 219, '제국과 유협'], [220, 588, '산문의 시작'], [589, 906, '승병과 이교'], [907, 1126, '문파의 태동'], [1127, 1278, '구파 정립'], [1279, 1367, '명교와 홍건'], [1368, 1449, '마교의 굴기'], [1450, 1549, '강호의 전성기'], [1550, 1643, '왜구와 동영'], [1644, 1779, '반청'], [1780, 1840, '황혼']];
// 전란을 부르는 정사 닻과 어지러움이 이어지는 해
const WAR_ANCHORS = { qin_fall: 5, yellow_turban: 15, anshi: 8, huangchao: 10, fangla: 3, jingkang: 10, yuefei: 6, mongol: 44, xiangyang: 6, song_fall: 3, red_turban: 17, tumu: 3, wokou: 15, ming_fall: 20, bailian_revolt: 9, opium: 3 };
const RE_BANDIT = /산적|수적|녹림|흑도|왈패|사파|흉적|마적|인신매매|복면|강도|도적/;
const RE_DEMON = /마교|혈교|마두|사교|마공|마인/;
// 목숨을 노리는 악당(왈패는 뺀다: 저잣거리 패거리는 두들기고 빼앗을 뿐이다)
const VILLAIN_ROLE = /산적|수적|녹림|흑도|마적|흉적|복면|강도|도적|마두|마인|살수|자객|인신매매|추살/;
// 자비 없는 상대에게서 달아나기(2026-12-04 사용자: 너무 안 죽는다): 나보다 경지가 높을수록 놓아주지 않는다. 한 경지마다 판정 -15
function fleeGap(P, n, opts = {}) { if (!n || opts.spar || !opts.lethal) return 0; if (!(n.t === '사' || n.t === '마' || RE_BANDIT.test(n.role || '') || VILLAIN_ROLE.test(n.role || ''))) return 0; return Math.max(0, (n.realm || 0) - P.realm); }
// 달아나는 데 성공해도 등 뒤로 칼이 온다: 경지 차이가 클수록 깊다
function fleeCut(P, n, gap) { if (P.R() >= 0.25 + 0.2 * gap) return; hurtMe(P, gap >= 1 ? 2 : 1, { kind: '외상', part: '등', why: `${n.name}에게서 달아나다 등에 칼을 맞아` }); }
// 무림의 기세(2026-12-02): 시대마다 고수가 나는 정도가 다르다. 전성기에는 현경 셋에 화경 여럿, 쇠퇴기에는 화경도 드물고 기연·영물도 줄어든다
const VIGOR = { '검의 시대': 0.6, '제국과 유협': 0.7, '산문의 시작': 0.8, '승병과 이교': 0.9, '문파의 태동': 1, '구파 정립': 1.2, '명교와 홍건': 1.1, '마교의 굴기': 1.2, '강호의 전성기': 1.5, '왜구와 동영': 0.9, '반청': 0.7, '황혼': 0.4 };
function vigorOf(P) { const e = P.era || eraOf(P); return VIGOR[e.chapter] ?? 1; }
// 그 시대에 함께 살아 있을 수 있는 현경·화경(내가 아는 사람 가운데)의 수
const topSeats = P => { const v = vigorOf(P); return { 7: v >= 1.4 ? 3 : v >= 1.1 ? 2 : v >= 0.7 ? 1 : 0, 6: Math.max(1, Math.round(v * 4)) }; };
LIFE.vigorOf = vigorOf;
function eraOf(P) {
  const y = P.year, ch = CHAPTERS.find(c => y >= c[0] && y <= c[1]) || CHAPTERS[CHAPTERS.length - 1];
  const e = { chapter: ch[2], label: '비교적 태평한 시기', dz: { bandit: 0, demon: 0, war: 0 }, local: [], banditF: null, demonF: null, why: '' };
  const w = P.world;
  if (w) {
    const since = (re, n) => Object.entries(w.fired).find(([id, f]) => re.test(id) && y - f.y >= 0 && y - f.y < n);
    let wa;
    if (since(/^zhengmo/, 10)) { e.label = '정마대전의 한가운데'; e.dz.demon = 0.8; e.dz.war = 0.6; }
    else if (since(/^blood_calamity/, 10)) { e.label = '혈겁이 휩쓰는 시기'; e.dz.demon = 0.8; }
    else if ((wa = Object.entries(WAR_ANCHORS).find(([id, n]) => w.fired[id] && y - w.fired[id].y >= 0 && y - w.fired[id].y < n))) {
      e.label = '천하가 어지러운 전란기'; e.dz.war = 0.7; e.dz.bandit = 0.4;
      const a = (G.ANCHORS || []).find(x => x.id === wa[0]); e.why = a ? a.t.split(/(?<=다\.)/)[0] : '';
    } else {
      const vis = w.list.filter(f => f.alive && f.state !== '잠적' && f.cat !== '새외');
      const top = t => Math.max(0, ...vis.filter(f => f.t === t).map(f => f.pow));
      // 들어갈 때와 나올 때 문턱을 달리 해서 해마다 오락가락하지 않게 한다
      const j = top('정') || 1, prev = P.era && P.era.label, wars = vis.filter(f => f.war).length / 2;
      if (top('마') >= (prev === '마도가 기세를 올리는 시기' ? 0.55 : 0.7) * j) { e.label = '마도가 기세를 올리는 시기'; e.dz.demon = 0.4; }
      else if (top('사') >= (prev === '사파가 날뛰는 시기' ? 0.55 : 0.7) * j) { e.label = '사파가 날뛰는 시기'; e.dz.bandit = 0.5; }
      else if (wars >= (prev === '문파들이 다투는 어지러운 시기' ? 2 : 5)) { e.label = '문파들이 다투는 어지러운 시기'; e.dz.bandit = 0.3; }
    }
    const me = G.PLACES2[P.place];
    if (me) {
      let nb = null, nd = null;
      for (const [id, o] of Object.entries(w.owner)) {
        const f = w.F[o], p = G.PLACES2[id]; if (!f || !f.alive || !p) continue;
        const d = Math.hypot(p.x - me.x, p.y - me.y);
        if (f.t === '사' && (f.def.lad === 'bandit' || f.cat === '흑도' || f.cat === '신생' || f.cat === '군소') && f.def.cat !== '세가' && d <= 60 && (!nb || d < nb[2])) nb = [f, p, d];
        if (f.t === '마' && d <= 100 && (!nd || d < nd[2])) nd = [f, p, d];
      }
      if (nb) { e.dz.bandit += 0.4; e.banditF = nb[0].n; e.local.push(nb[1] === me ? `이 고을은 ${nb[0].n}의 손안에 있다` : `근처 ${nb[1].n}에 ${J(nb[0].n, '이가')} 자리 잡고 있다`); }
      if (nd) { e.dz.demon += 0.3; e.demonF = nd[0].n; e.local.push(`${nd[1].n} 쪽에 ${nd[0].n}의 세력이 뻗어 있다`); }
    }
  }
  if (y >= 1550 && y <= 1600 && ['강남', '복건', '광동', '산동'].includes(P.region)) { e.dz.bandit += 0.3; e.local.push('바닷가에 왜구가 출몰한다'); }
  return e;
}
LIFE.eraOf = eraOf;
// 사문의 토벌 명(산문 안 제자): 이끄는 사형·사숙이 있고, 내가 뽑힌 까닭이 있고, 싸움은 여럿이 섞이는 난전이다
function* sectSortie(P, org, boss) {
  const f = facDef(P.member.fid), m = P.member, sib = relPeople(P, ['사형', '사저', '사숙', '사고']).filter(b => b.alive && !b.captive && (b.realm || 0) >= P.realm);
  let lead = sib.length ? pk(P, sib) : null;
  if (!lead) { lead = makeNpc(P, P.R() < 0.5 ? '사형' : '사숙', [0, 0], { band: [Math.min(6, P.realm + 1), Math.min(6, P.realm + 2)] }); lead.org = f.n; lead.fid = f.id; meet(P, lead, '아는 사람'); }
  const k = 4 + Math.floor(P.R() * 5), call = (lead.rels || []).find(r => /사형|사저|사숙|사고/.test(r)) || '사형';
  const why = m.sparWin >= 1 ? '지난 문내 비무에서 위에 든 이름부터 불렀다' : P.home && G.PLACES2[P.home] && G.PLACES2[P.home].r === P.region ? '그 고을 길을 아는 제자가 하나는 있어야 한다며 내 이름이 불렸다' : (m.rank || 0) >= 2 ? '내문 제자 가운데 손이 빈 사람을 골랐다' : '이번 달 산문 밖 일의 순번이 나에게 돌아왔다';
  const men = boss.men || 8;
  const text = `${atText(P)} 장터에 ${org}의 ${men >= 10 ? `무리 ${menWord(men)}이` : '무리가'} 들이닥쳤다는 전갈이 산문에 닿았다. ${f.n}에서 ${call} ${lead.name}에게 제자 ${menWord(k)}을 붙여 내려보낸다. ${why}. ${J(lead.name, '이가')} 짧게 일렀다. "흩어지지 마라. 두목은 내가 맡는다. 너희는 졸개들을 마을 밖으로 몰아내라."`;
  const opts = [['사형제들과 함께 내려간다', '난전이다. 두목은 이끄는 사람이 맡는다'], ['뒤에서 마을 사람들을 피신시킨다', '칼을 섞는 일은 적다. 공도 적다']];
  const ch = P.auto ? (P.R() < 0.75 ? 0 : 1) : yield { ask: '사문의 토벌 명', text, who: lead, month: P.month, options: opts };
  say(P, text, 'path', P.month); if (!P.auto) say(P, `▸ ${opts[ch][0]}`, 'pick', P.month);
  if (ch === 1) {
    const c = check(P, '풍모', 45);
    say(P, c.ok ? '아낙과 아이들을 사당 뒤로 이끌었다. 지붕 너머로 고함과 쇳소리가 오가다 해 질 녘에 그쳤다. 마을 사람 하나 다치지 않았다.' : '사람들을 모으는 사이 졸개 둘이 사당 쪽으로 넘어왔다. 몽둥이를 맞아 가며 겨우 막았다.', c.ok ? 'ok' : 'ng', P.month);
    if (!c.ok) hurtMe(P, 1); P.merit += c.ok ? 6 : 3; addFame(P, 20); return;
  }
  const g = foeGroup(P, `${org}의 산적 두목`, [Math.max(1, (boss.realm || 1)), Math.max(1, (boss.realm || 1) + 1)], men);
  P._squadLead = lead.name; let res; try { res = yield* squadFight(P, k, g); } finally { P._squadLead = null; }
  if (!P.alive) return;
  if (res.win) { P.merit += 10; addFame(P, 60); P.align = clamp(P.align + 3, -100, 100); lead.bond = (lead.bond || 0) + 6; say(P, `${J(lead.name, '이가')} 두목을 꺾는 사이 졸개들이 흩어졌다. 돌아오는 길에 ${lead.name}이 내 어깨를 한 번 쳤다. 산문에서 그날 나간 이름들이 장부에 올랐다.`, 'ok', P.month); }
  else say(P, `${org}의 무리가 생각보다 많았다. ${J(lead.name, '이가')} 물러나라 외쳤고, 다친 사제를 업고 산으로 돌아왔다. 이튿날 장로들이 더 큰 무리를 꾸려 내려갔다.`, 'ng', P.month);
}
// 습격 사건: 산적·마교·난리(10단계 6-1). 무공을 모르는 사람도 겪는다
function* incident(P) {
  const dz = P.era.dz, wb = 0.06 * dz.bandit, wd = 0.04 * dz.demon, ww = 0.04 * dz.war, tot = wb + wd + ww;
  if (P.age < 6 || tot <= 0 || P.R() >= tot) return;
  const r = P.R() * tot, kind = r < wb ? 'bandit' : r < wb + wd ? 'demon' : 'war';
  // 18단계: 내 편이 일으킨 난리는 나를 덮치지 않는다(마교 사람에게 마교 습격, 산채 사람에게 산적 습격)
  if (LIFE.F && !LIFE.F.raidOk(P, kind)) return;
  if (LIFE.V2INC && !LIFE.V2INC(P, kind)) return; // v2: 마교의 무리는 전쟁의 때와 길목에만 나타난다
  const young = P.age < 14;
  if (kind === 'bandit') {
    const org = P.era.banditF || (G.PLACES2[P.place] ? G.PLACES2[P.place].n.slice(0, 2) + '채' : '산적');
    // 구역(engine/v3core.js turf): 고을의 주인은 제 구역을 털지 않고, 내 세력이 쥔 구역에 남의 무리가 오면 그것은 구역 다툼이다
    const T = LIFE.V3 && LIFE.V3.turf ? LIFE.V3.turf(P) : null, thug = LIFE.V3 && LIFE.V3.thugWord ? LIFE.V3.thugWord(org) : '산적';
    if (T && ((T.own && T.own.n === org) || (T.memberOf && facDef(T.memberOf) && facDef(T.memberOf).n === org) || (T.house && T.house.n === org))) return;
    const boss = P.R() < 0.3, n = makeNpc(P, boss ? `${thug} 두목` : thug, boss ? [0, 1] : [-1, 0]); n.org = org;
    if (T && T.mine && T.own && T.own.t === '사') { yield* turfClash(P, org, n, T, thug); return; } n.men = boss ? 10 + Math.floor(P.R() * 25) : 3 + Math.floor(P.R() * 8);
    // 산문 안에 사는 제자에게 산적은 혼자 맞는 일이 아니다. 사문이 사형제 몇을 묶어 내려보내고, 왜 내가 뽑혔는지가 있다(2026-12-09 사용자: 사문에 나밖에 없는 게 아닌데 왜 내가 나가나)
    // 초절정 이상을 산적 토벌에 내려보내지는 않는다. 아래 배분이 나가고, 나는 소식만 듣는다(2026-12-09 143년 로그 QA: 사문 일은 경지에 맞게)
    if (!young && P.age >= 15 && inGate(P) && P.realm >= 5) { say(P, `${atText(P)} 장터에 ${org}의 무리가 들이닥쳤다는 전갈이 산문에 닿았다. 사문은 아래 배분 제자들을 내려보냈다. 내가 나설 일은 아니었다.`, 'muted', P.month); return; }
    if (!young && P.age >= 15 && inGate(P)) { yield* sectSortie(P, org, n); return; }
    const per = perceive(P, n);
    const text = `${atText(P)}에 ${org}의 무리가 들이닥쳤다. 앞장선 것은 ${J(per.txt, '이다')}.`;
    const opts = [['숨는다', '들키면 다친다'], ['재물을 내준다', '목숨은 건진다']];
    if (!young) opts.push(['맞선다', guessOdds(P, n, per)]);
    const ch = yield { ask: '산적의 습격', text, options: opts, who: n };
    say(P, text, 'big'); say(P, `▸ ${opts[ch][0]}`, 'pick');
    if (ch === 0) {
      const c = check(P, '순발', 50, P.real / 50);
      if (c.ok) { P.wealth *= 0.8; say(P, young ? '헛간 짚더미 속에 웅크렸다. 산적들이 집을 뒤지는 소리가 멎을 때까지 숨을 참았다. 목숨은 건졌지만 집은 털렸다.' : '헛간 짚더미 속에 숨었다. 산적들이 집을 뒤지는 소리를 들으며 숨을 죽였다. 목숨은 건졌지만 집은 털렸다.', 'ok'); }
      else { P.wealth *= 0.5; say(P, '숨은 곳이 들켰다. 몽둥이에 맞고 쓰러진 사이 집 안의 것을 쓸어 갔다.', 'ng'); hurtMe(P, 1); if (P.R() < ((P.age < 10 || P.age > 60) ? 0.08 : 0.03)) die(P, `${org}의 칼에 쓰러졌다`, 'combat'); }
    } else if (ch === 1) { P.wealth *= 0.4; say(P, `가진 것을 다 내놓았다. ${org}의 무리는 자루를 메고 다음 집으로 갔다. 목숨은 건졌다.`); }
    else {
      meet(P, n, '원수');
      const f = yield* fightAsk(P, n, '산적의 습격', { lethal: true });
      if (f.win) { addFame(P, 80); P.align = clamp(P.align + 5, -100, 100); P.merit += 10; say(P, '산적을 물리쳤다. 마을 사람들이 고개를 숙였다.', 'ok'); }
    }
  } else if (kind === 'demon') {
    const org = P.era.demonF || '마교';
    const n = makeNpc(P, '마교도', [0, 1]); n.org = P.era.demonF;
    const per = perceive(P, n);
    const text = `${atText(P)}에 ${org}의 무리가 나타나 사람들을 끌고 간다. ${J(per.txt, '이가')} 앞장섰다.`;
    const opts = [['숨는다', '']];
    if (!young) opts.push(['맞선다', guessOdds(P, n, per)]);
    const myF = P.member && facDef(P.member.fid);
    if (myF && myF.t === '정') opts.push(['사문에 알린다', myF.n]);
    const ch = yield { ask: '마교도', text, options: opts, who: n };
    say(P, text, 'big'); say(P, `▸ ${opts[ch][0]}`, 'pick');
    const act = opts[ch][0];
    if (act === '숨는다') {
      if (!check(P, '수읽기', 50).ok) {
        if (P.R() < 0.3) die(P, `${org}에게 끌려가 돌아오지 못했다`, 'combat');
        else { say(P, '숨은 곳이 들켜 줄에 묶였다. 이틀을 끌려가다 밤중에 줄을 끊고 산으로 달아났다. 손목과 발목이 성한 데가 없었다.', 'ng'); hurtMe(P, 2); P.trigger = 1; }
      } else say(P, '장독 뒤에 숨어 지켜보았다. 이웃들이 줄줄이 묶여 끌려갔다. 아무것도 할 수 없었다.', 'muted');
    } else if (act === '맞선다') {
      const f = yield* fight(P, n, { lethal: true });
      if (f.win) { addFame(P, 150); P.align = clamp(P.align + 8, -100, 100); say(P, '앞장선 마교도가 쓰러지자 나머지가 끌던 줄을 놓고 흩어졌다. 묶여 있던 이웃들이 서로의 줄을 풀었다.', 'ok'); }
    } else { P.merit += 20; addFame(P, 40); say(P, '산문까지 쉬지 않고 달렸다. 사형들이 내려와 고갯길에서 행렬을 따라잡았다. 끌려가던 사람 절반을 되찾았다.', 'ok'); }
  } else yield* havocAtHome(P);
}

// 구역 다툼(v3, 2026-12-15 1배 QA: 흑수방이 쥔 부두에 수로채가 들이닥쳐도 방이 아무것도 하지 않았다).
// 내 세력(또는 내가 난 집의 세력)이 쥔 고을에 다른 사파 무리가 밀고 들어온다. 막는 것은 그 세력의 사람들이고, 나는 처지(아이·졸개·바깥사람)에 맞는 몫을 고른다
function* turfClash(P, org, boss, T, thug) {
  const own = T.own, V = LIFE.V3, kind = V.kindOf(own), L3 = V.LEX[kind] || V.LEX.방회, young = P.age < 14, member = T.memberOf === own.id;
  const sib = L3.sib, gate = L3.gate, men = boss.men || 8;
  const text = `${J(atText(P), '으로')} ${org}의 ${thug} ${men >= 10 ? `무리 ${menWord(men)}이` : '무리가'} 밀고 들어왔다. ${J(own.n, '이가')} 쥔 구역을 빼앗으려는 것이다. ${own.n}의 ${sib}들이 갈고리와 몽둥이를 들고 길목을 막아섰다.`;
  const opts = young
    ? [['숨어서 칼부림이 끝나기를 기다린다', '다칠 일은 적다'], [`${gate}에 기별을 나른다`, '골목을 아는 아이가 빠르다. 들키면 다친다'], ['식구를 챙겨 물러난다', '집은 비게 된다']]
    : member
      ? [[`${sib}들과 함께 막아선다`, '난전이다. 공을 세울 수 있다'], ['뒤에서 짐과 사람을 뺀다', '칼을 섞는 일은 적다. 공도 적다']]
      : [[`${own.n} 사람들 편에 선다`, '난전이다. 방에 빚을 지운다'], ['숨는다', '들키면 다친다']];
  const ch = yield { ask: '구역 다툼', text, options: opts, who: boss };
  say(P, text, 'big'); say(P, `▸ ${opts[ch][0]}`, 'pick');
  const held = P.R() < 0.7; // 막아 냈는가: 나 없이도 정해지는 큰 흐름
  if (young) {
    if (ch === 1) { const c = check(P, '순발', 50); if (c.ok) { say(P, `연기 사이로 골목을 달려 ${gate}에 알렸다. 뒤늦게 내려온 ${sib}들이 ${org} 무리의 뒤를 쳤다. 한 ${sib}이 내 머리를 헝클어뜨렸다. "${J(own.n, '이가')} 너를 기억하마."`, 'ok'); P.merit += 3; P.flags.turfRunner = (P.flags.turfRunner || 0) + 1; addFame(P, 10); } else { say(P, `골목 어귀에서 ${thug} 하나와 마주쳤다. 몽둥이를 맞고 담 밑으로 굴렀다. 기별은 다른 아이가 날랐다.`, 'ng'); hurtMe(P, 1); } }
    else if (ch === 2) { P.wealth *= 0.7; say(P, '식구들과 강가 움막으로 물러났다. 돌아와 보니 문짝이 부서지고 쌀독이 비어 있었다.', 'muted'); }
    else say(P, '짐더미 틈에 숨어 고함과 쇳소리가 잦아들기를 기다렸다.', 'muted');
  } else if (ch === 0) {
    const k = 4 + Math.floor(P.R() * 5), g = foeGroup(P, `${org}의 ${thug} 두목`, [Math.max(1, boss.realm || 1), Math.max(1, (boss.realm || 1) + 1)], men);
    const res = yield* squadFight(P, k, g); if (!P.alive) return;
    if (res.win) { P.merit += member ? 10 : 4; addFame(P, 40); if (!member) P.flags.turfDebt = own.id; say(P, `${org}의 무리가 물러갔다. ${member ? `${L3.elder}가 그날 앞에 선 이름들을 불렀다. 내 이름도 있었다.` : `${own.n} 사람들이 나를 기억했다. 언젠가 갚겠다는 말이 돌았다.`}`, 'ok'); }
    else say(P, `${org}의 무리가 많았다. 다친 ${sib}을 끌고 ${gate} 쪽으로 물러섰다.`, 'ng');
    return;
  } else if (member) { P.merit += 3; say(P, `칼이 오가는 사이 짐과 사람을 뒤 골목으로 뺐다. ${L3.elder}가 그 일을 장부에 적었다.`, 'muted'); }
  else { const c = check(P, '순발', 50, P.real / 50); say(P, c.ok ? '처마 밑에 숨어 칼부림이 지나가기를 기다렸다.' : '숨은 곳이 들켜 몇 대 맞았다.', c.ok ? 'muted' : 'ng'); if (!c.ok) hurtMe(P, 1); } /* 숨어서 무사해도 다쳤다(2026-12-22) */
  say(P, held ? `해가 지기 전에 ${org}의 무리가 물러갔다. 이튿날 ${own.n}은 다친 ${sib}들의 약값을 거두었다.` : `${org}의 무리가 길목 몇 곳을 차지했다. ${own.n}의 ${sib}들이 이를 갈았다.`, held ? 'muted' : 'ng');
}
// 난리가 고향에 닿았다(전란). 누가 무슨 까닭으로 오는지, 내가 그 자리에서 어떤 사람인지(아이·장정·무인·고수)에 따라 장면이 다르다
function* havocAtHome(P) {
  const why = `${P.era.label || ''} ${P.era.why || ''}`;
  const foe = /몽골|원나라|기병|오랑캐|금나라|요나라|흉노|돌궐/.test(why) ? ['오랑캐 기병', '말발굽 소리가 먼저 왔다'] : /반란|민란|봉기|황건/.test(why) ? ['반란군', '굶주린 얼굴들이 창을 들고 몰려왔다'] : /마교|혈교|정마/.test(why) ? ['마교의 무리', '붉은 옷을 입은 자들이 고을 어귀에 깃발을 꽂았다'] : ['패잔병 무리', '흩어진 군졸들이 약탈을 하며 내려왔다'];
  const home = atText(P), fam = familyOf(P).filter(b => b.alive && !b.missing && b.home === P.home), mom = fam.find(b => b.rels.includes('어머니')), dad = fam.find(b => b.rels.includes('아버지'));
  const kin = fam.filter(b => b.rels.includes('형제자매'))[0];
  const elder = dad || mom;
  const text = `${P.era.why ? P.era.why + ' ' : ''}그 난리가 끝내 ${home}까지 닿았다. ${foe[1]}. ${J(foe[0], '이가')} 고을로 들이닥친다는 말에 집집마다 짐을 쌌다.`;
  // 아이: 고르는 것은 어른이다. 아이는 그 곁에서 무엇을 붙잡을지만 고른다
  if (P.age < 13) {
    const lead = elder ? `${J(elder.rels.includes('아버지') ? '아버지' : '어머니', '이가')} 나를 들쳐 업었다.` : '이웃 아주머니가 내 손목을 잡아끌었다.';
    const opts = [[kin ? `${kin.name}의 손을 놓지 않는다` : '눈을 꼭 감고 매달린다', '어른 걸음을 따라가야 한다'], ['집에 두고 온 것을 돌아본다', '아끼던 것이 거기 있다']];
    const ch = yield { ask: '난리', text: `${text} ${lead}`, options: opts };
    say(P, `${text} ${lead}`, 'big'); say(P, `▸ ${opts[ch][0]}`, 'pick');
    P.wealth *= 0.6;
    if (ch === 1) { say(P, '돌아본 사이 손이 미끄러졌다. 사람들 틈에 끼여 한참을 울며 헤맸다. 해가 질 무렵에야 어른들이 나를 찾아냈다.', 'ng'); if (P.R() < 0.4) hurtMe(P, 1, { kind: '외상', why: '난리 통에 밟혀' }); }
    else say(P, kin ? `${kin.name}의 손을 끝까지 쥐고 있었다. 둘 다 울지 않았다.` : '어른 등에 매달려 눈을 감았다. 뒤에서 불타는 소리가 났다.', 'ok');
    const lost = fam.filter(b => !b.rels.includes('어머니') || P.R() < 0.3).find(() => P.R() < 0.12);
    if (lost) { lost.alive = false; lost.diedY = P.year; say(P, `피란길에 ${J(lost.rels.includes('아버지') ? '아버지' : lost.rels.includes('어머니') ? '어머니' : lost.name, '을를')} 잃었다. 길가에 돌을 쌓아 묻고 떠났다.`, 'ng'); P.trigger = Math.max(P.trigger, 1); }
    moveTo(P, nearPlace(P, 120)); say(P, `한 달을 걸어 ${atText(P)}에 닿았다. 돌아갈 집이 남았는지는 아무도 몰랐다.`, 'muted');
    return;
  }
  const martial = P.realm >= 2 || (P.realm >= 1 && P.arts.length >= 2);
  const opts = [['피란한다', fam.length ? '식구들을 데리고 떠난다' : '몸 하나 빼서 떠난다']];
  opts.push(martial ? ['고을 어귀를 막는다', `${J(foe[0], '을를')} 상대로 앞장선다. 다른 이들이 내 뒤에 선다`] : ['장정들 틈에 낀다', '창 한 자루 받아 성벽에 오른다. 앞장서는 것은 내가 아니다']);
  if (fam.length) opts.push(['식구부터 숨긴다', '집 뒤 움에 식구를 숨기고 내가 지킨다']);
  const ch = yield { ask: '난리', text, options: opts };
  say(P, text, 'big'); say(P, `▸ ${opts[ch][0]}`, 'pick');
  const act = opts[ch][0];
  if (act === '피란한다') {
    P.wealth *= 0.7;
    const road = check(P, '지속', 45);
    say(P, road.ok ? `${fam.length ? '식구들을 앞세우고' : '혼자'} 밤길을 걸었다. 뒤에서 고을이 타는 불빛이 보였다.` : '피란민 행렬 속에서 짐 절반을 잃었다. 다리가 퉁퉁 부었다.', road.ok ? 'muted' : 'ng');
    if (!road.ok) P.wealth *= 0.8;
    moveTo(P, nearPlace(P, 160)); say(P, `${atText(P)}에 짐을 풀었다. 고향 소식은 끊겼다.`, 'muted');
    return;
  }
  if (act === '장정들 틈에 낀다') {
    const c = check(P, '체력', 50);
    say(P, `관아 창고에서 녹슨 창을 받았다. 성벽 위에서 사흘 밤을 새웠다. ${c.ok ? '나흘째 아침, 저들이 물러갔다. 옆에 서 있던 사람 셋이 돌아오지 못했다.' : '둘째 날 밤 성문 한쪽이 뚫렸다. 정신없이 창을 내지르다 무언가에 맞고 쓰러졌다.'}`, c.ok ? 'ok' : 'ng');
    if (!c.ok) { hurtMe(P, 2, { kind: '외상', why: '난리 통에 성벽에서' }); if (P.R() < 0.08) { die(P, '난리 통에 성벽 위에서 쓰러졌다', 'combat'); return; } }
    else { addFame(P, 15); const nb = makeNpc(P, '같은 성벽을 지킨 장정', [0, 0]); nb.home = P.home; meet(P, nb, '벗'); say(P, `함께 성벽에 섰던 ${J(nb.name, '과와')} 말을 트게 되었다.`, 'bond'); }
    P.wealth *= 0.85; return;
  }
  if (act === '식구부터 숨긴다') {
    const c = check(P, '수읽기', 50);
    say(P, c.ok ? '움 입구를 짚단으로 덮고 그 위에 앉아 있었다. 문을 부수고 들어온 자들은 빈 부엌을 뒤지다 나갔다. 식구는 모두 무사했다.' : '움 입구를 짚단으로 덮었지만 한 놈이 짚단을 걷어찼다. 그놈과 엉겨 붙어 뒹굴었다.', c.ok ? 'ok' : 'ng');
    P.wealth *= 0.6;
    if (!c.ok) { const n = makeNpc(P, foe[0], [-1, 0]); const f = yield* fight(P, n, { lethal: true }); if (!P.alive) return; if (!f.win) { const v = fam[Math.floor(P.R() * fam.length)]; if (v && P.R() < 0.4) { v.alive = false; v.diedY = P.year; say(P, `${J(v.rels.includes('아버지') ? '아버지' : v.rels.includes('어머니') ? '어머니' : v.name, '이가')} 그날 돌아오지 못했다.`, 'ng'); P.trigger = Math.max(P.trigger, 1); } } }
    return;
  }
  // 고을 어귀를 막는다: 내가 앞장선다
  const n = makeNpc(P, foe[0] + '의 우두머리', [0, 1]); n.men = 20 + Math.floor(P.R() * 40);
  say(P, `고을 어귀 다리 앞에 섰다. 장정들이 내 뒤에 섰다. ${menWord(n.men)}이 몰려온다. 앞장선 자가 말을 멈추고 나를 보았다.`, 'muted');
  const f = yield* fight(P, n, { lethal: true });
  if (!P.alive) return;
  if (f.win) { addFame(P, 200); P.align = clamp(P.align + 6, -100, 100); say(P, `우두머리가 쓰러지자 나머지가 흩어졌다. 고을 사람들이 다리 앞까지 나와 내 이름을 불렀다. ${home}에서 내 이름을 모르는 사람이 없게 되었다.`, 'ok'); }
  else { P.wealth *= 0.5; say(P, `밀렸다. 다리를 내주고 물러섰다. 그날 밤 ${home}의 절반이 불탔다.`, 'ng'); }
}
// ---------- 활동 범위(10단계 9-4) ----------
const RANGE_NAME = ['고을', '지방', '몇 성', '천하'];
const RANGE_DIST = [30, 70, 140, 9999];
function rangeLevel(P) {
  const fs = Math.max(stageOf(P.fame), stageOf(P.infamy));
  const f = P.member && facDef(P.member.fid);
  // 경지·명성·나이·직위·생업 단계가 오를수록 넓어진다(9-23)
  let r = P.realm >= 5 || fs >= 3 ? 3 : P.realm >= 3 || fs >= 2 ? 2 : P.realm >= 1 || fs >= 1 || P.age >= 18 ? 1 : 0;
  if (P.age >= 30 && P.realm >= 2) r = Math.max(r, 2);
  if (P.realm >= 4 && P.age >= 35) r = 3;
  if (f && P.member.rank >= 2) r = Math.max(r, 1);
  if (f && (P.member.rank >= 4 || (f.prestige >= 3 && P.member.rank >= 3))) r = Math.max(r, 2);
  if ((P.rung || 0) >= 3) r = Math.max(r, 2);
  if (P.force && P.force.men >= 100) r = Math.max(r, 2);
  return r;
}
LIFE.rangeLevel = rangeLevel; LIFE.RANGE_NAME = RANGE_NAME;
function placesInRange(P, types, wider = 0) {
  const lv = Math.min(3, rangeLevel(P) + wider), me = G.PLACES2[P.place], d = RANGE_DIST[lv];
  return Object.entries(G.PLACES2).filter(([id, p]) => id !== P.place && (!types || types.includes(p.t)) && (!me || Math.hypot(p.x - me.x, p.y - me.y) <= d) && (lv >= 3 || G.REGIONS[p.r].zone === '중원'));
}

// ---------- 수하와 무리(10단계 9-5) ----------
const UNIT = { 집사: 0, 부당주: 30, 당주: 50, 각주: 80, '직계 자제': 0, 무사대원: 0, '무사대 조장': 10, 무사대주: 50, 소가주: 50, 조원: 0, 행동대원: 0, 소두목: 15, 부분타주: 15, '일급 살수': 0, 부막주: 50, 부수뇌: 150, 부천호: 500, 지휘첨사: 1500, '선임 표사': 0, 총표두: 40, 조장: 10, 대주: 50, 단주: 100, '단주·향주': 100, 백호: 100, 천호: 1000, 총기: 50, 소기: 10, 두목: 30, 부채주: 60, 채주: 150, 총채주: 500, '각주·당주': 50, 호법: 200, 군사: 300, 부맹주: 500, 맹주: 1000, 부교주: 1000, 교주: 3000, 표두: 20, 부국주: 50, 국주: 100, 분타주: 30, 총관: 100, 문주: 300, 장로: 100, 태상장로: 50, 장문인: 500, 가주: 200, 원로: 30, '6결(장로)': 100, '7결(후계)': 200, '8결(방주)': 1000, 살주: 30, 막주: 100, 간부: 30, 수뇌: 300 };
function unitSize(P) { const r = rankName(P); return (r && UNIT[r]) || 0; }
function myMen(P) { return (P.men || 0) + unitSize(P) + (P.force ? P.force.men : 0) + (P.flags.leadMen || 0); }
LIFE.myMen = myMen; LIFE.unitSize = unitSize;
// 무리의 힘 = 평균 무위 × 머릿수^0.6 + 우두머리 무위
function groupPow(avgRealm, men, leaderWw) { const avg = BASEV[clamp(Math.round(avgRealm), 0, 8)] * STAGE_K[1] * 0.6; return avg * Math.pow(Math.max(1, men), 0.6) + leaderWw; }
LIFE.groupOdds = (P, mine, theirs, foeRealm, lead) => winP(P, groupPow(P.realm, mine, wuwei(P)), groupPow(foeRealm, theirs, npcWuwei(lead)), 1, 1, Math.max(P.realm, foeRealm)); // 측정용
const GROUP_CORE = {
  power: (P, mine, theirs, myAvg, enemy) => winP(P, groupPow(myAvg, mine, wuwei(P)), groupPow(enemy.avg, theirs, npcWuwei(enemy.leader)) * (LIFE.AF ? LIFE.AF.groupFoeMul(P, theirs) : 1), P._warMul || 1, 1, Math.max(P.realm, enemy.leader.realm)), // _warMul: 전쟁 연계의 사기·기세(engine/war.js chainMul)
  finish(P, enemy, win, theirs) {
    P.real = Math.min(1000, P.real + 40);
    if (win) { const ln = enemy.leader && enemy.leader.name; say(P, theirs > 3 ? fresh(P, 'grpWinM', [`남은 ${menWord(theirs)}이 등을 돌려 흩어졌다. 저쪽이 무너졌다.`, `저쪽 대열이 갈라지더니 남은 ${menWord(theirs)}이 저마다 다른 쪽으로 달아났다.`, `${ln ? J(ln, '이가') + ' 물러나라 외치자' : '누군가 물러나라 외치자'} 남은 ${menWord(theirs)}이 한꺼번에 등을 보였다.`, `남은 ${menWord(theirs)}이 병기를 버리고 흩어졌다. 쫓지 않았다.`]) : fresh(P, 'grpWin', ['저쪽이 무너졌다.', '마지막 남은 자가 병기를 던지고 달아났다.', '저쪽에 서 있는 자가 없었다.', `${ln ? J(ln, '이가') + ' 쓰러지자' : '우두머리가 쓰러지자'} 남은 자들도 칼을 거두었다.`]), 'ok'); afterBeatBacked(P, enemy.leader); loot(P, enemy.leader, 1 + Math.sqrt(enemy.men) / 3, `${enemy.leader.org || enemy.leader.name + '의 무리'}에게서`); }
    else { say(P, fresh(P, 'grpLose', ['끝내 밀렸다.', '버티던 대열이 무너졌다. 다친 이들을 끌고 물러났다.', '저쪽 기세를 꺾지 못했다. 자리를 내주고 물러섰다.', '해가 지도록 밀고 밀렸지만 끝내 우리가 먼저 물러났다.']), 'ng'); if (P.R() < 0.3) hurtMe(P, 2); if (P.R() < 0.05) die(P, `${enemy.leader.name}의 무리와 싸우다 쓰러졌다`, 'combat'); }
    return { win, outcome: win ? '성공' : '실패' };
  },
};
function* groupFight(P, enemy) {
  if (LIFE.SC && !P.auto && P.age >= 14) return yield* LIFE.SC.melee(P, enemy, GROUP_CORE);
  const mine = P._squadN != null ? P._squadN : myMen(P) + allyHelp(P), myAvg = Math.max(0.6, P.realm * 0.4 + (P.force ? P.force.avg || 1 : 1) * 0.6 - 0.3);
  const a = groupPow(myAvg, mine, wuwei(P)), b = groupPow(enemy.avg, enemy.men, npcWuwei(enemy.leader)) * (LIFE.AF ? LIFE.AF.groupFoeMul(P, enemy.men) : 1); // 만천화우·연환
  const p = winP(P, a, b, P._warMul || 1, 1, Math.max(P.realm, enemy.leader.realm));
  const win = P.R() < p;
  const lossMine = Math.round(mine * (win ? 0.05 + P.R() * 0.1 : 0.2 + P.R() * 0.25)), lossEnemy = Math.round(enemy.men * (win ? 0.3 + P.R() * 0.3 : 0.05 + P.R() * 0.1));
  loseMen(P, lossMine);
  say(P, `${LIFE.headcount ? LIFE.headcount(P, mine, enemy.men) : `${menWord(mine)}이 ${menWord(enemy.men)}과`}맞붙었다. ${win ? `이겼다. ${lossEnemy >= enemy.men * 0.6 ? '적이 거의 다 쓰러졌다' : lossEnemy >= 3 ? '적 여럿이 쓰러졌다' : lossEnemy > 0 ? '적 몇이 쓰러졌다' : '적이 흩어졌다'}` : lossMine > 0 ? `밀렸다. ${lossMine === 1 ? '한 사람을 잃었다' : lossMine >= mine * 0.5 ? '절반 넘게 잃었다' : '여럿을 잃었다'}` : '밀렸다'}.`, win ? 'ok' : 'ng');
  P.real = Math.min(1000, P.real + 40);
  if (win) afterBeatBacked(P, enemy.leader);
  if (win) loot(P, enemy.leader, 1 + Math.sqrt(enemy.men) / 3, `${enemy.lootBy || enemy.leader.org || enemy.leader.name + '의 무리'}에게서`);
  if (!win && P.R() < 0.3) hurtMe(P, 2);
  if (!win && P.R() < 0.05) { // 무리 싸움에서 죽을 때도 내 죽음의 장면이 있다(2026-12-15 감사: 「여럿을 잃었다」 한 줄 뒤에 생이 끝났다)
    say(P, pk(P, [`물러서는 대열 끝에서 ${J(enemy.leader.name, '과와')} 마주쳤다. 막아 낸 칼이 셋, 넷째 칼은 보지 못했다.`, `다친 동료를 끌고 나오다 등 뒤에서 창이 들어왔다. 땅이 생각보다 빨리 다가왔다.`, `${J(enemy.leader.name, '이가')} 나를 알아보고 곧장 달려들었다. 칼이 부러지는 소리를 들은 것이 마지막이었다.`]), 'ng');
    die(P, `${enemy.leader.name}의 무리와 싸우다 쓰러졌다`, 'combat'); }
  return { win, outcome: win ? (lossEnemy > enemy.men * 0.5 ? '대성공' : '성공') : '실패' };
}
// 지휘하는 세력전은 원정 장면으로(engine/war.js). 모듈이 없으면 예전 무리 싸움 한 번
// 원정의 적장은 내 경지를 따라온다(2026-12-07). 큰 세력·연합은 나보다 한 단계 위까지, 작은 곳은 나와 같은 데까지
function warBand(P, b, big) { return [Math.min(6, b[0]), Math.min(6, b[1])]; } // 저쪽 우두머리는 그 세력의 자리로 정한다. 내 경지를 따라오지 않고, 현경은 자리로 나오지 않는다(2026-12-09)
function* warRun(P, enemy, o) { return LIFE.WAR ? yield* LIFE.WAR.campaign(P, Object.assign({ men: enemy.men, avg: enemy.avg, leader: enemy.leader }, o)) : yield* groupFight(P, enemy); }
function loseMen(P, n) {
  let left = n;
  const take = (o, k) => { const t = Math.min(o[k] || 0, left); o[k] -= t; left -= t; };
  take(P, 'men'); if (P.force) { const m0 = P.force.men; take(P.force, 'men'); if (LIFE.FR && m0 > P.force.men) LIFE.FR.note(P, null, null, { '싸움·사건으로 잃음': m0 - P.force.men }); }
}
function gainMen(P, n, how) { if (n <= 0) return; if (P.force) { P.force.men += n; if (LIFE.FR) LIFE.FR.note(P, null, { '싸움·사건으로 거둠': n }); } else P.men = (P.men || 0) + n; if (how) say(P, `${how} ${menWord(n)}이 따르게 되었다.`, 'ok'); const m = myMen(P); for (const [k, v] of [[10, '수하 열 명'], [50, '수하 쉰 명'], [100, '백인을 거느리다'], [500, '오백 무리'], [1000, '천인을 거느리다']]) if (m >= k) addAch(P, v); }

// ---------- 소문(10단계 9-3) ----------
// 소문은 단발 사건이다(9-19). 등급이 해마다 생길 확률, 같은 종류가 다시 생기기까지의 간격, 기한(달)을 정한다
const RUMOR_P = { 흔함: 0.06, 드묾: 0.035, 희귀: 0.006, 전설: 0.0025 };
const RUMOR_GAP = { 흔함: 3, 드묾: 10, 희귀: 30, 전설: 999 };
const RUMOR_LIFE = { 흔함: 6, 드묾: 9, 희귀: 15, 전설: 18 };
function* rumorYear(P) {
  if (P.flags.quiet) return; // 25단계: 강호와 연을 끊은 사람에게 강호의 소문은 들리지 않는다
  const lv = rangeLevel(P), seek = P.plan === '강호 유람' && P.arts.length;
  for (const kind of Object.keys(G.RUMORS)) {
    if (LIFE.WGL && LIFE.WGL.on(P) && LIFE.WGL.SITE_RUMORS.has(kind)) continue; // 영물·영초·옛 칼·옛 무덤은 세계에 배치된 것이 소문 날 때만 들린다(engine/worldlife.js)
    const R0 = G.RUMORS[kind], gr = R0.grade || '흔함';
    if (P.rumorSeen[kind] > P.year - RUMOR_GAP[gr]) continue;
    // 급에 맞는 소문만 귀에 든다. 현상금 흉적은 절정까지의 일거리이고, 화경·수장에게 흔한 소문을 쫓는 일은 없다(2026-12-03)
    // 세력을 거느렸으면 흉적은 내 땅의 치안 문제다. 직접 쫓지 않고 수하를 보낸다(2026-12-03 사용자: 문파 운영 느낌)
    if (kind === '흉적 현상금') { const C = commandOf(P), land = C && myMen(P) >= 5 ? myLands(P, C) : []; if (land.length) { if (P.R() < RUMOR_P.흔함 * 2 * (1 + 1.5 * P.era.dz.bandit)) { P.rumorSeen[kind] = P.year; yield* turfBounty(P, C, pk(P, land)); } continue; } }
    if (kind === '흉적 현상금' && (P.realm >= 5 || stageOf(P.fame) >= 3)) continue;
    if (gr === '흔함' && (P.realm >= 6 || isHead(P))) continue;
    let p = RUMOR_P[gr] * (1 + 0.4 * lv) * (seek && gr !== '흔함' ? 2.5 : 1);
    if (kind === '흉적 현상금') p *= 1 + 1.5 * P.era.dz.bandit;
    if (P.R() >= p) continue;
    // 드묾은 활동 범위보다 한 단계, 희귀 이상은 두 단계 넓게 들린다
    const wider = gr === '흔함' ? 0 : gr === '드묾' ? 1 : 2;
    const cand = placesInRange(P, R0.where, wider).concat([[P.place, G.PLACES2[P.place]]]).filter(([, p]) => p && R0.where.includes(p.t));
    if (!cand.length) continue;
    const [pid] = pk(P, cand);
    let legend = null;
    if (kind === '전설 고수의 무덤') legend = legendsOf(P).filter(l => l.died < P.year && l.died > P.year - 600 && l.realm >= 4 && l.died - l.born >= 30 && !P.legendsMet.has('무덤:' + l.name)).sort(() => P.R() - 0.5)[0] || null;
    if (legend) P.legendsMet.add('무덤:' + legend.name);
    P.rumorSeen[kind] = P.year;
    const month = 1 + Math.floor(P.R() * 12);
    P.rumorQueue.push({ kind, place: pid, legend, month, until: P.year * 12 + month + RUMOR_LIFE[gr] - wider * 2 });
  }
}
// 내 땅: 세계 모의에서 내 세력이 잡은 고을, 내 세력·이끄는 세력의 근거지, 거둔 세력의 근거지
function myLands(P, C) {
  const out = new Set(), W = P.world && C.wid && P.world.F && P.world.F[C.wid];
  if (W && W.places) for (const id of W.places) out.add(id);
  if (P.force && P.force.home) out.add(P.force.home);
  if (C.kind === 'lead') { const f = facDef(C.wid); if (f && f.home) out.add(f.home); }
  for (const id of ((P.unify || {}).won || [])) { const f = facDef(id); if (f && f.home) out.add(f.home); }
  return [...out].filter(id => G.PLACES2[id]);
}
function* turfBounty(P, C, pid) {
  const at = atText({ place: pid }), mo = P.month || 1; // 한 해 계획 단계에서 바로 도는 장면이다. 제 달을 따로 뽑으면 뒤 달 글이 앞 달 글보다 먼저 적혔다(2026-12-16 회귀 #36)
  const text = `${at}에 피 묻은 흉적이 숨어들었다. ${C.name}의 땅이다. 고을 사람들이 ${J(C.name, '이가')} 어찌하는지 지켜본다.`;
  const opts = [['수하를 풀어 잡게 한다', '지략이 받쳐야 한다. 그르치면 수하를 잃는다']];
  if (P.realm >= 4) opts.push(['가장 믿는 수하 하나를 보내 끝낸다', '틀림없지만 이름은 덜 오른다']);
  const dark = ['사', '마'].includes(sideOf(P)) || (P.force && ['산채', '교단'].includes(P.force.kind));
  opts.push(dark ? ['내버려 둔다', '내 땅 사람들이 등을 돌린다'] : ['관아에 맡긴다', '내 땅 사람들의 믿음이 준다']);
  const ch = yield { ask: '내 땅의 흉적', text, month: mo, options: opts };
  const pick = (opts[ch] || opts[opts.length - 1])[0]; say(P, text, 'act', mo); say(P, `▸ ${pick}`, 'pick', mo);
  if (pick.startsWith('수하를 풀어')) {
    if (check(P, '지략', 45).ok) { say(P, `수하들이 길목마다 사람을 세웠다. 사흘 만에 흉적이 묶여 왔다. 장터 사람들이 ${C.name}의 깃발 아래에서 장사를 하겠다며 자릿세를 들고 찾아왔다.`, 'ok', mo); addFame(P, 150); if (P.force) P.force.treasury = (P.force.treasury || 0) + 30; }
    else { say(P, '흉적이 길목을 뚫으며 수하 둘을 베고 달아났다. 한 달 뒤 이웃 고을에서 잡혔다는 말이 들렸다. 체면이 깎였다.', 'ng', mo); addFame(P, -30); if (P.force) P.force.men = Math.max(0, (P.force.men || 0) - 2); }
  } else if (pick.startsWith('가장 믿는')) { say(P, '말없이 고개만 끄덕인 수하가 그날 밤 길을 떠났다. 이틀 뒤 흉적의 목이 관아 앞에 걸렸다.', 'ok', mo); addFame(P, 60); }
  else if (dark) { say(P, `내버려 두었다. 흉적이 장터 두 곳을 털고 사라졌다. 장사꾼들이 "${C.name}에 자릿세를 낼 까닭이 없다"며 수군댔다.`, 'ng', mo); addFame(P, -20); }
  else { say(P, `관아에 넘겼다. 포쾌들이 한 달을 헤맸다. 장터에서 "${C.name}도 제 땅은 못 지킨다"는 말이 돌았다.`, 'ng', mo); addFame(P, -20); }
}
function* rumorHear(P, r) {
  const R0 = G.RUMORS[r.kind]; P.seenRumors.add(r.kind);
  if (P.closed) return; // 폐관 중에는 소문이 닿지 않는다
  if (P.chain && !P.chain.paused) return; // 같은 달에 앞 소문을 쫓아 길을 나섰으면 뒤 소문은 흘려듣는다
  let text = R0.s.replace('{place}', atText({ place: r.place }));
  if (r.siteK && r.kind !== '전설 고수의 무덤') text += ` 말로는 ${r.siteK}${J(r.siteK, '이가').endsWith('이') ? '이라' : '라'}고 한다.`;
  if (r.legend) text = `${atText({ place: r.place })} 어딘가에 옛 고수 <b>${r.legend.ep ? '「' + r.legend.ep + '」 ' : r.legend.art ? '「' + r.legend.art + '」의 주인 ' : ''}${r.legend.name}</b>의 무덤이 있다는 소문이 돈다. ${P.year - r.legend.died > 60 ? '세상을 뜬 지 오래된 사람이다.' : '세상을 뜬 지 아직 한 세대가 지나지 않았다.'}`; /* 생몰 연도 숫자를 쓰지 않는다(숫자 금지) */
  if (P.age < 15) { say(P, text + ' 어른들이 하는 그 말에 귀가 쫑긋했다.', 'rumor', r.month); return; }
  // 사문에 묶인 몸(진산제자 등)은 소문을 좇아 산문을 나서지 못한다(O2)
  if (orgBound(P)) { say(P, text + ' 산문 안에서 듣기만 했다.', 'rumor', r.month); return; }
  const ch = yield { ask: '소문', text, month: r.month, options: [['쫓는다', `${R0.steps.length <= 2 ? '길지 않은' : R0.steps.length <= 4 ? '몇 고비를 넘는' : '긴'} 길, 위험이 따른다`], ['흘려듣는다', '']] };
  say(P, text, 'rumor', r.month); say(P, `▸ ${ch ? '흘려듣는다' : '쫓는다'}`, 'pick', r.month);
  const RUMOR_CHAIN = { 영물: 'beast', '신투의 무덤': 'thief_tomb', '흉적 현상금': 'bounty', '천년 영초': 'herb', 신병이기: 'weapon', '비급 출세': 'manual', '전설 고수의 무덤': 'legend_tomb' };
  if (ch === 0 && LIFE.C && RUMOR_CHAIN[r.kind] && !P.chain && LIFE.C.start(P, RUMOR_CHAIN[r.kind], { placeId: r.place, place: (G.PLACES2[r.place] || {}).n || '그곳', legend: r.legend })) { P.chain.until = r.until; addAch(P, '소문을 쫓다'); }
  else if (ch === 0) { P.threads.push({ k: '소문:' + r.kind, kind: r.kind, place: r.place, legend: r.legend, step: 0, until: r.until }); addAch(P, '소문을 쫓다'); }
  if (ch === 0 && r.site && LIFE.WGL) LIFE.WGL.started(P, r);
}
function* rumorStep(P, th) {
  const R0 = G.RUMORS[th.kind], step = R0.steps[th.step], m = step.match(/^(.*)\((.+)\)$/);
  // 기한이 지나면 남이 먼저 차지한다(9-19)
  if (th.until && P.year * 12 + P.month > th.until) { const by = th.site && LIFE.WGL ? LIFE.WGL.takenBy(P, th.site) : null; say(P, by ? `「${th.kind}」 — ${J(by, '이가')} 먼저 차지했다는 소식이 들렸다.` : `「${th.kind}」 — 누군가 먼저 차지했다는 소식이 들렸다.`, 'muted'); if (th.site && LIFE.WGL) LIFE.WGL.ended(P, th.site, th.site0, true); return 'gone'; }
  const txt = m[1], spec = m[2].split(':');
  if (P.place !== th.place && P.R() < 0.7) { moveTo(P, th.place); say(P, `${J(atText(P), '으로')} 발길을 옮겼다.`, 'muted'); }
  let ok;
  if (spec[0] === '싸움') {
    const [lo, hi] = (spec[2] || '0,1').split(',').map(Number);
    const n = makeNpc(P, spec[1], [lo, hi]);
    say(P, `「${th.kind}」: ${txt}.`, 'thread');
    const r = yield* fightAsk(P, n, `「${th.kind}」 — ${txt}`, { lethal: th.kind === '흉적 현상금' });
    ok = r.win;
  } else { ok = check(P, spec[0], 60 + th.step * 8).ok; say(P, `「${th.kind}」: ${txt} — ${ok ? '해냈다' : '실패했다'}.`, 'thread'); }
  if (!P.alive) return 'dead';
  if (!ok) { yield* applyFx(P, R0.fail); say(P, `「${th.kind}」의 일은 거기서 끝났다.`, 'muted'); if (th.site && LIFE.WGL) LIFE.WGL.ended(P, th.site, th.site0, true); return 'fail'; }
  th.step++;
  if (th.step >= R0.steps.length) {
    say(P, `「${th.kind}」의 끝에 닿았다.`, 'big');
    if (th.legend) { const def = th.legend.art && G.ARTS.find(a => a.n === th.legend.art) || (th.legend.artDef); if (def) learn(P, def, `${th.legend.name}의 무덤에서 얻은 비급으로 익히기 시작했다`); addAch(P, '전설의 무덤'); }
    yield* applyFx(P, R0.end);
    if (th.site && LIFE.WGL) LIFE.WGL.ended(P, th.site, th.site0, false);
    addAch(P, '소문의 끝: ' + th.kind);
    P.events.push(`${P.age}세에 「${th.kind}」의 소문을 끝까지 쫓았다`);
    return 'done';
  }
  return 'go';
}

// 싸움 앞에서 정보를 알아보는 갈림길(10단계 9-9)
// 강아지는 호랑이에게 덤비지 않는다. 두 경지 이상 차이 나면 싸움이 되기 전에 판이 갈린다
const GAP_LOW = ['기세에 눌린 {who}가 칼을 거두고 물러났다.', '{who}가 눈을 마주치자마자 고개를 숙였다. "몰라뵈었습니다."', '손을 쓰기도 전에 {who}의 무릎이 먼저 꺾였다.', '{who}가 슬금슬금 뒷걸음질 치더니 줄행랑을 놓았다.', '{who}가 포권하고 길을 비켰다. 더 볼 것도 없는 일이었다.'];
const GAP_RASH = ['{who}가 무모하게 달려들었다. 한 수에 칼이 떨어졌다.', '{who}가 겁 없이 덤볐지만 옷깃 하나 스치지 못하고 나동그라졌다.'];
const GAP_TEACH = ['{who}가 비무를 청했지만 겨룰 거리가 못 되었다. 몇 수 받아 주며 허점을 짚어 주었다.', '{who}의 초식을 손가락 하나로 흘리고 한마디 일러 주었다. {who}가 깊이 고개를 숙였다.'];
// 경지 차가 큰 싸움의 한 줄(2026-12-09 감사: 사슴에게도 '칼을 뽑기도 전에 손목이 꺾였다'). 상대가 짐승인지, 맨손인지, 무엇을 드는지,
// 얼마나 벌어졌는지에 따라 고른다. 고르는 쪽은 fresh로 돌린다
const GAP_KILL = {
  beast: ['덮쳐 오는 {who}의 앞발을 비켜 서며 목덜미를 눌렀다. 버둥거림이 곧 멎었다.', '{who}가 땅을 차고 뛰어오르는 순간 손바닥이 먼저 닿았다. 큰 몸이 풀썩 주저앉았다.', '{who}가 이빨을 드러냈지만 한 발도 다가오지 못했다. 손끝 한 번에 끝났다.', '{who}가 몇 번 몸을 틀며 빠져나가려 했지만 이미 등 뒤를 잡은 뒤였다.'],
  fist: ['{who}의 주먹이 닿기도 전에 팔꿈치가 꺾였다. 한 수에 끝났다.', '{who}가 발을 차올렸지만 정강이를 눌러 바닥에 주저앉혔다. 겨룰 거리가 못 되었다.', '{who}가 몸을 날려 파고들었지만 어깨를 한 번 짚자 그대로 무너졌다.'],
  pole: ['{who}가 찌른 창대를 맨손으로 잡아 꺾었다. 한 수에 끝났다.', '{who}의 창끝이 겨우 내 소매 언저리를 맴돌았다. 자루를 따라 들어가 한 번 손을 썼다.'],
  dart: ['{who}가 던진 암기를 소매로 쓸어 담았다. 던질 것을 다 쓰기도 전에 끝났다.', '{who}의 손이 품으로 가는 순간 이미 거리가 사라졌다.'],
  blade: ['{who}가 칼을 뽑기도 전에 손목이 꺾였다. 한 수에 끝났다.', '{who}의 칼이 내 옷깃에도 닿지 못했다. 단 한 번 손을 썼다.', '{who}가 칼을 휘두른 자리에 나는 이미 없었다. 등 뒤에서 한 번 짚었다.', '{who}의 칼날을 손가락 둘로 집어 비틀었다. 칼이 땅에 떨어졌다.'],
  any: ['{who}가 몇 걸음 달아나다 등을 잡혔다. 겨룰 거리가 못 되었다.', '{who}는 무엇에 맞았는지도 모르고 쓰러졌다.', '{who}가 기합을 넣고 달려들었다. 기합이 끝나기도 전에 쓰러졌다.'],
  far: ['{who}는 내가 움직인 것도 보지 못했다. 바람 소리만 남았다.', '눈짓 한 번에 {who}의 몸이 굳었다. 손을 쓸 것도 없었다.', '{who}가 기세에 눌려 무릎부터 꺾였다. 일어서지 못했다.'],
};
const GAP_LOW_BEAST = ['눈을 마주치자 {who}가 귀를 접고 물러났다. 이내 숲으로 사라졌다.', '{who}가 낮게 울며 맴돌다가 몸을 돌렸다.', '기척을 조금 풀자 {who}가 놀라 달아났다.'];
const GAP_RASH_BEAST = ['{who}가 겁 없이 덮쳤다. 한 번 손을 쓰자 나동그라졌다.', '{who}가 이빨을 드러내며 달려들었지만 몸을 비키며 한 번 눌러 두었다.'];
const GAP_RASH_FIST = ['{who}가 주먹을 휘두르며 덤볐다. 손목을 잡아 비틀자 그대로 주저앉았다.', '{who}가 무모하게 파고들었다. 어깨를 한 번 밀어 내자 저만치 굴렀다.'];
function gapKind(n) {
  if (n.beast) return 'beast';
  const W = LIFE.W && LIFE.W.npc ? LIFE.W.npc(n) : null, g = W && W.g;
  return g === '권' || g === '각' ? 'fist' : g === '창' ? 'pole' : g === '암기' ? 'dart' : 'blade';
}
function gapLine(P, n, gap, kind) {
  const k = kind || gapKind(n), l = GAP_KILL[k].concat(k === 'beast' ? [] : GAP_KILL.any, gap >= 4 && k !== 'beast' ? GAP_KILL.far : []);
  return fresh(P, 'gap_' + k, l);
}
const GAP_TAUGHT = ['{who}가 소매만 털어 내 칼을 받아 냈다. 겨룬 것이 아니라 배운 것이었다.', '세 수 만에 {who}가 손을 거두었다. "아직 멀었다. 그래도 바탕은 있구나."'];
// 당대 현경은 각 세력의 최강자(맹주·교주·천마·련주)뿐이다. 맞수·사형처럼 내 경지를 따라 세운 상대도 화경에서 멈춘다
// 경지의 천장(2026-12-02): 현경은 한 세대 0~3명, 맹주·교주·천마·사도련주·천하제일 같은 자리만.
// 화경은 장문·태상장로·가주·호법·은거한 고수급만. 나머지 사람은 아무리 커도 초절정까지다. 이름난 전설(legend)은 기록대로 둔다
function realmCap(P, n) {
  if (!n || n.legend) return 8;
  // 2026-12-09 QA: 동네 아이(골목대장·또래·동무)가 이류 솜씨로 「아직 멀었다, 바탕은 있구나」 하던 것. 아이는 아이의 경지다
  if (/아이$|꼬마|동무|또래|소년|소녀|골목대장/.test(n.role || '') && (n.age == null || n.age < 16)) return (n.age || 10) >= 13 ? 1 : 0;
  // 자리가 경지를 따라간다: 화경·현경에 이른 사람은 그 자리(seatLv)에 앉는다. 자리 없이 그 경지인 사람은 없다
  const b = roleBand(n.role); let c = Math.max(b && b[1] >= 6 ? b[1] : 5, n.seatLv || 0); // (2026-12-09 사용자: 맞수 상한을 억지로 풀지 않는다. 높은 경지의 맞수는 그 경지의 자리에 앉은 사람이다, rivalSeat) 맞수는 자리 없이도 천하제일을 다툴 수 있다(2026-12-09 사용자)
  const lim = topSeats(P), alive = r => (P.realm >= r ? 1 : 0) + (P.bonds || []).filter(x => x !== n && x.alive && x.realm >= r).length;
  if (c >= 7 && alive(7) >= lim[7] && !(n.seatLv >= 7)) c = 6;
  return Math.min(c, 7);
}
// 한 번 정해진 경지는 뒤에 자리를 잃었다고 내려가지 않는다. 새로 오른 몫만 자리 수에 맞춰 깎는다(2026-12-03 사용자 지적: 화경이던 사람이 수하가 되자 초절정)
function capRealm(P, n) { if (!n) return; const c = Math.max(realmCap(P, n), Math.min(n.realm, n.capR ?? -1)); if (n.realm > c) { n.realm = c; n.g = COMMON_GRADE[c]; if (n.shown > c) n.shown = c; } n.capR = n.realm; }
LIFE.capRealm = capRealm;
function* realmGap(P, n, title, opts, per) {
  if (!n || n.realm == null || n.legend) return null;
  // 크게 다친 몸이면 기세가 꺾여 한 단계(위중하면 두 단계) 덜 벌어진 것으로 본다
  const gap = P.realm - n.realm - (P.hurt >= 3 ? 2 : P.hurt >= 2 ? 1 : 0), who = n.name;
  const line = l => fill(pk(P, l), who, '');
  if (gap >= 2) {
    if (opts.spar) { say(P, line(GAP_TEACH), 'ok'); addFame(P, 5); if (n.bond != null) n.bond += 5; return { win: true, stage: '대승', outcome: '대성공', per, res: '평상', cowed: true }; }
    // 원수·맞수는 앙심으로 덤빌 수 있다. 그 밖에는 기세를 읽고 물러선다. 은거해 기척을 감추면 알아보지 못한다
    const grudge = (n.rels || []).some(r => r === '원수' || r === '맞수');
    const backs = P.flags.hidden ? 0.3 : grudge ? 0.4 : gap >= 3 ? 0.97 : 0.8;
    const won = { win: true, stage: '대승', outcome: '대성공', per, res: '평상', cowed: true };
    // 목숨을 건 자리(흉적 소굴·추격)에서는 물러날 데가 없다: '칼을 거두고 물러났다' 뒤에 '바닥에 쓰러졌다'가 이어지지 않게 한 수에 제압한다(2026-12-09 QA)
    if (opts.lethal) { say(P, fill(gapLine(P, n, gap), who, ''), 'ok'); addFame(P, 8); P.wins++; if (n.t === '사' || n.t === '마') loot(P, n, 0.5); return won; }
    const kd = gapKind(n);
    if (P.R() < backs) { say(P, fill(fresh(P, 'gapLow' + (kd === 'beast' ? 'B' : ''), kd === 'beast' ? GAP_LOW_BEAST : GAP_LOW), who, ''), 'ok'); addFame(P, 3); return won; }
    say(P, fill(fresh(P, 'gapRash' + kd, kd === 'beast' ? GAP_RASH_BEAST : kd === 'fist' ? GAP_RASH_FIST : GAP_RASH), who, ''), 'ok'); addFame(P, 8); P.wins++;
    if (opts.lethal && (n.t === '사' || n.t === '마')) loot(P, n, 0.5);
    return won;
  }
  if (P.realm - n.realm <= -2 && !n.saga) {
    if (opts.spar) { say(P, line(GAP_TAUGHT), 'muted'); P.real = Math.min(1000, P.real + 15); return { win: false, stage: '패', outcome: '실패', per, res: '평상', taught: true }; }
    // 상대가 한참 위다. 기척만으로도 숨이 막힌다. 숙이고 들어가거나 피한다
    const merciless = opts.lethal && (n.t === '사' || n.t === '마' || RE_BANDIT.test(n.role || '') || /살수|자객|마두|흉적|추살/.test(n.role || ''));
    // 지킬 것이 있는 몸(26단계 집안 일): 집에서 기다리는 사람이 떠오른다. 숙여도 흉이 되지 않고, 달아날 때 한 번 더 힘이 난다
    const home = P.traits.some(t => t.n === '지킬 것이 있는 몸') && (P.spouse && P.spouse.alive !== false ? P.spouse : P.bonds.find(b => b.alive !== false && (b.rels || []).includes('자식') && (b.age || 0) < 15));
    const txt = `${per.txt}. 기척만으로 숨이 막힌다. 맞설 상대가 아니다.${home ? ` 집에서 기다리는 ${home.name}의 얼굴이 먼저 떠올랐다.` : ''}`;
    const ch = P.auto ? (P.R() < 0.6 ? 0 : P.R() < 0.75 ? 1 : 2) : yield { ask: title, text: txt + (opts.fore || ''), options: [n.beast ? ['숨을 죽이고 뒷걸음친다', '짐승이 비켜 줄지도 모른다'] : ['고개를 숙인다', merciless ? '가진 것을 내주어야 할 수도 있다' : '명성이 조금 깎인다'], engOpt(P, '틈을 봐 달아난다', { st: '순발', dc: 50, extra: (gap + 2) * 10 + P.real / 50 + (home ? 10 : 0), lose: '길이 막혀 맞서게 될' }, '순발'), ['그래도 맞선다', '승산이 거의 없다']], who: n };
    if (ch === 0) {
      if (!merciless || P.R() < 0.55) {
        if (merciless) { const t = Math.round(P.wealth * 0.4); P.wealth -= t; say(P, `무릎을 꿇고 가진 것을 내밀었다${t ? `(${money(t)})` : ''}. ${J(who, '이가')} 코웃음 치며 지나갔다.`, 'ng'); }
        else if (n.beast) { say(P, `눈을 내리깔고 한 걸음씩 물러났다. ${J(who, '이가')} 낮게 울더니 몸을 돌렸다.`, 'muted'); return { win: false, retreat: true, outcome: '실패', per }; } /* 짐승 앞에서 물러난 일로 이름이 깎이지 않는다 */
        else say(P, pk(P, [`고개를 숙이고 길을 비켰다. ${J(who, '은는')} 눈길 한 번 주지 않고 지나갔다.`, `포권하고 물러섰다. ${J(who, '이가')} 가볍게 고개를 끄덕였다.`]), 'muted');
        if (home) say(P, '식구 딸린 몸이 물러선 것을 두고 흉보는 사람은 없었다.', 'muted'); else addFame(P, -3); return { win: false, retreat: true, outcome: '실패', per };
      }
      say(P, '숙여도 소용없었다. 상대는 처음부터 목숨을 노리고 있었다.', 'ng');
    } else if (ch === 1) {
      if (check(P, '순발', 50, (gap + 2) * 10 + P.real / 50 + (home ? 10 : 0)).ok) { say(P, '틈을 보아 정신없이 달아났다. 뒤돌아볼 겨를도 없었다.', 'muted'); addFame(P, -5); return { win: false, retreat: true, outcome: '실패', per }; }
      say(P, '달아나려 했지만 한 걸음 만에 길이 막혔다.', 'ng');
    }
  }
  return null;
}
// 열다섯이 안 된 아이는 어른과 칼을 섞지 않는다(2026-12-02). 습격처럼 피할 수 없는 싸움(forced)만 예외다.
// 비무 상대가 성인이어도 그 사람의 나이·실력은 유지한다
const KID_ROLE = /아이|꼬마|또래|소년|소녀|동무|골목대장|어린/;
function kidVsAdult(P, n, opts) {
  if (!n || P.age >= 15 || opts.forced || KID_ROLE.test(n.role || '')) return false;
  // Sparring changes the stakes, never the opponent's established age or realm.
  if (opts.spar) return false;
  return !(n.age != null && n.age < 16);
}
function kidTurnedAway(P, n, per) {
  say(P, pk(P, [`${J(n.name || n.role, '은는')} 아이와 칼을 섞지 않았다. 귓바퀴를 잡혀 끌려 나왔다.`, '"애송이는 집에 가라." 상대는 상대해 주지도 않았다.', '어른들 일에 끼어들었다가 뒷덜미를 잡혀 밀려났다.']), 'muted');
  return { win: false, retreat: true, outcome: '실패', per };
}
// 손으로 하는 싸움이 장면(scene.js)으로 갈지: fight()와 fightAsk()가 같은 조건을 쓴다
function sceneFight(P, n, opts) { return !!(LIFE.SC && !P.auto && !opts.noScene && !opts.quiet && P.age >= 12 && !(P.age < 15 && /아이|골목대장|꼬마|동무/.test(n.role || ''))); }
function* fightAsk(P, n, title, opts = {}) {
  capRealm(P, n);
  if (kidVsAdult(P, n, opts)) return kidTurnedAway(P, n, perceive(P, n));
  let per = perceive(P, n);
  // 경지 차이의 흐름: 두 경지 이상 벌어지면 약한 쪽은 덤비지 않는다. 피하거나 숙이고 들어간다
  { const g = yield* realmGap(P, n, title, opts, per); if (g) return g; }
  // 크게 다친 몸이면 싸움을 피할 수 있다(자동 진행은 대개 피한다)
  // 2026-12-08 장면 싸움(scene.js SC.duel)으로 넘어가면 대치 장면에 이미 「물러난다」가 있으므로 따로 묻지 않고, 대치 장면 글에 몸 사정을 적는다(창이 하나 줄어든다)
  if (P.hurt >= 2 && !opts.forced && !opts.spar && sceneFight(P, n, opts)) opts = Object.assign({}, opts, { hurtNote: true });
  else if (P.hurt >= 2 && !opts.forced && !opts.spar) {
    // 20단계: 습격·생사결은 몸 사정을 봐주지 않는다. 달아나려면 순발로 틈을 봐야 한다
    const ch = P.auto ? (P.R() < 0.75 ? 1 : 0) : yield { ask: title, text: `상대: ${per.txt}. 몸이 성치 않지만 상대는 그런 사정을 봐주지 않는다.${opts.fore || ''}`, options: [engOpt(P, '맞선다', { foe: n, per, lose: '크게 다칠' }, guessOdds(P, n, per)), engOpt(P, '틈을 봐 달아난다', { st: '순발', dc: 45, extra: -fleeGap(P, n, opts) * 15, lose: '길이 막혀 다친 몸으로 맞서게 될' }, '순발. 놓치면 그대로 싸운다')], who: n };
    if (!P.auto) { say(P, `상대: ${per.txt}. 몸이 성치 않지만 상대는 그런 사정을 봐주지 않는다.`, 'act'); say(P, `▸ ${ch === 1 ? '틈을 봐 달아난다' : '맞선다'}`, 'pick'); } /* 싸움 앞의 소개 글도 기록에 남긴다 */
    if (ch === 1) { const fg = fleeGap(P, n, opts); if (check(P, '순발', 45, -fg * 15).ok) { addFame(P, -5); say(P, '다친 몸을 끌고 간신히 몸을 뺐다.', 'muted'); fleeCut(P, n, fg); return { win: false, retreat: true, outcome: '실패' }; } say(P, pk(P, ['달아나려다 길이 막혔다. 다친 몸으로 맞설 수밖에 없다.', '몸을 돌렸지만 다리가 따라 주지 않았다. 다시 칼을 들었다.', '물러설 길을 상대가 먼저 막아섰다.']), 'ng'); }
  }
  if (P.hurt >= 2 && !opts.forced && opts.spar) {
    const w = (P.wounds || []).slice().sort((x, y) => y.lv - x.lv)[0];
    const wt = w ? `${w.part ? w.part + ' ' : ''}${w.k}·${WOUND_LV[w.lv]}, 낫기까지 ${spanText(w.left).replace(/ 요양해야 한다| 아문다/, '').replace(/이면$/, '')}` : '부상';
    const ch = P.auto ? (P.R() < 0.75 ? 1 : 0) : yield { ask: title, text: `상대: ${per.txt}. 몸이 성치 않다(${wt}). 지금 싸우면 힘을 다 쓰지 못한다.`, options: [['그래도 맞선다', guessOdds(P, n, per)], ['몸을 사리고 물러선다', '명성이 조금 깎인다']], who: n };
    if (!P.auto) { say(P, `상대: ${per.txt}. 몸이 성치 않다(${wt}).`, 'act'); say(P, `▸ ${ch === 1 ? '몸을 사리고 물러선다' : '그래도 맞선다'}`, 'pick'); }
    if (ch === 1) { addFame(P, -5); say(P, `상처(${wt})가 낫지 않아 싸움을 피했다.`, 'muted'); return { win: false, retreat: true, outcome: '실패' }; }
  }
  if (!P.auto && P.age >= 12 && !n.intel && (n.realm >= P.realm || n.epithet || n.men) && P.wealth >= 1 && !LIFE.SC) { // 25단계: 장면 싸움이 읽기를 대신한다
    // 23단계: 알아보기는 쓸모가 있어야 한다. 눈썰미로 보거나(돈 안 듦) 근처 사람에게 몇 푼 쥐여 주고 묻는다. 진짜 경지·쓰는 무공·성미·버릇을 알면 이번 싸움이 한결 낫다
    const cost = Math.max(1, Math.round(1 + (n.realm || 0) * 2 + (n.epithet ? 3 : 0)));
    const ch = yield { ask: title, text: `${per.txt}${n.men ? `, 무리 ${menWord(n.men)}` : ''}. ${guessOdds(P, n, per)}.${backerText(P, n)}${senseScene(P, n)}${opts.fore || ''}`, options: [['맞선다', ''], ['먼저 지켜보며 버릇을 읽는다', '눈썰미가 받쳐 줘야 한다'], ...(P.wealth >= cost ? [['근처 사람에게 몇 푼 쥐여 주고 묻는다', `${money(cost)}`]] : [])], who: n };
    say(P, `상대: ${per.txt}${n.men ? `, 무리 ${menWord(n.men)}` : ''}.`, 'act'); say(P, `▸ ${['맞선다', '먼저 지켜보며 버릇을 읽는다', '근처 사람에게 몇 푼 쥐여 주고 묻는다'][ch] || '맞선다'}`, 'pick');
    if (ch === 1 || ch === 2) {
      const paid = ch === 2; if (paid) P.wealth -= cost;
      const ok = paid ? P.R() < 0.85 : check(P, P.R() < 0.5 ? '수읽기' : '지략', 50, P.real / 60).ok;
      if (ok) {
        n.intel = true; if (backerFor(P, n)) n.backerKnown = true; per = perceive(P, n);
        const art = n.arts && n.arts[0] ? `「${n.arts[0]}」` : n.g != null ? `${GRADES[Math.min(5, n.g)] || ''} 수준의 무공` : '거친 손속';
        const temper = n.temper ? (TEMPER_ADN[n.temper] || '') : pk(P, ['성미가 급한', '신중한', '고집 센']);
        const habit = pk(P, ['오른 어깨가 먼저 움직인다', '세 번째 수 뒤에 숨을 고른다', '왼발을 디딜 때 틈이 생긴다', '첫 수를 크게 휘두른다', '물러설 때 늘 오른쪽으로 돈다']);
        const src = paid ? pk(P, ['주막 노인에게 몇 푼을 쥐여 주고 물었다.', '거지 아이에게 엽전을 쥐여 주었다.', '객잔 점소이에게 은자를 밀어 주었다.']) : '한동안 멀찍이서 지켜보았다.';
        say(P, `${src} ${REALMS[n.realm]}${n.org ? `의 ${n.org} 사람` : ''}이고, ${J(art, '을를')} 쓰며 ${temper} 사람이라 한다. ${habit}. 거기를 노리면 될 것 같다.${n.backer ? ` 뒤를 봐주는 것은 ${facDef(n.backer).n}라 한다.` : ''}`, 'ok');
        (P.studied = P.studied || {})[n.id || n.name] = Math.max((P.studied || {})[n.id || n.name] || 1, 1.12); addAch(P, '정보는 힘');
      } else say(P, paid ? '몇 푼을 쥐여 주었지만 다들 그 사람 이야기만 나오면 입을 다물었다.' : '지켜보았지만 틈을 보이지 않는 사람이었다.', 'muted');
      const c2 = yield { ask: title, text: `상대: ${per.txt}. ${guessOdds(P, n, per)}.`, options: [['맞선다', ''], ['물러선다', '명성이 조금 깎인다']], who: n };
      if (c2 === 1) { addFame(P, -10); say(P, '물러섰다.'); return { win: false, retreat: true, outcome: '실패' }; }
    }
  }
  if (n.men && myMen(P) > 0) {
    const ch = P.auto ? (myMen(P) >= n.men / 3 ? 0 : 1) : yield { ask: title, text: `무리 ${menWord(n.men)}. 나를 따르는 사람이 ${menWord(myMen(P))}이다.${opts.fore || ''}`, options: [['무리를 이끌고 맞선다', ''], engOpt(P, '우두머리와 겨룬다', { foe: n, per }, '')], who: n };
    if (ch === 0) return yield* groupFight(P, { men: n.men, avg: Math.max(0, n.realm - 1), leader: n });
  }
  // 대사: 장면 싸움이 없는 길(자동 진행)에서는 칼을 섞기 전에 한마디 한다. 장면 싸움은 장면 안에서 말한다
  if (LIFE.TI && !opts.spar && P.age >= 10) { const w = LIFE.TI.why(P, n, opts); if (w) say(P, w, 'muted', P.month); }
  if (opts.spar && LIFE.TI) LIFE.TI.sideSpar(P, n, opts); // 정파 대 마두·공적: 비무가 생사결로 바뀐다(말도 그쪽으로)
  if (LIFE.talk && n.name && !opts.quiet && !opts.sideChecked && P.age >= 12 && (P.auto || !LIFE.SC) && P.R() < 0.85) { const l = LIFE.talk(P, n, opts.spar ? 'spar' : 'foe'); if (l) say(P, `${J(n.name, '이가')} ${pk(P, ['말했다.', '입을 열었다.', '칼끝을 들며 말했다.'])} ${l}`, 'act', P.month); }
  const r = yield* fight(P, n, Object.assign({ title }, opts, { noGap: true })); /* 경지 차는 위에서 이미 물었다. 「그래도 맞선다」 뒤에 같은 물음이 한 번 더 오던 것(2026-12-16 1배 QA) */
  if (r && r.win && n.cut && n.cut.m === 'hostile') gainTrait(P, '옛정을 끊은 자', `옛정이 있던 ${J(n.name, '과와')} 칼을 맞댔다.`);
  const saved = P._warSaved === n; P._warSaved = null;
  // 2026-12-15 사용자: 사파·흉적에게 지고도 「분수를 알았겠지. 꺼져라」 하고 살려 보냈다. 자비 없는 상대는 놓아주지 않는다.
  // 몸을 뺐으면 상대의 훈계가 없고, 끌려 나왔거나 숨이 붙어 버려졌으면 그 까닭을 쓴다
  const how = P._lostHow, rescued = P._rescueNow; P._lostHow = null; P._rescueNow = false;
  if (!r.win && P.alive && how === 'merciless' && !rescued && !saved && !opts.quiet) say(P, pk(P, [`${J(n.name, '은는')} 쓰러진 내 등에 칼을 한 번 더 박고 돌아섰다. 죽은 줄 안 것이다. 피 웅덩이에서 기어 나오는 데 반나절이 걸렸다.`, `${n.name}의 칼끝이 목을 찾았다. 숨을 멈추고 엎드려 있었다. 발소리가 멀어진 뒤에야 피 맛을 삼켰다.`, `${J(n.name, '이가')} 내 품을 뒤져 돈주머니를 챙기고 벼랑 아래로 걷어찼다. 덤불에 걸려 숨이 붙었다.`]), 'ng');
  const quietLoss = !r.win && (how === 'fled' || how === 'merciless' || rescued);
  if (LIFE.talkAfter && P.alive && n.name && !opts.quiet && !opts.noAfter /* 부른 쪽이 싸움 뒤 반응을 따로 적는다 */ && !r.retreat && !saved && !quietLoss && n.alive !== false && P.age >= 12 && P.R() < 0.65) { const l = LIFE.talkAfter(P, n, !!r.win, opts); if (l) say(P, `${J(n.name, '이가')} ${r.win ? pk(P, ['숨을 몰아쉬며', '무릎을 짚고 일어나며', '피를 닦으며']) : pk(P, ['칼을 거두며', '돌아서며', '내려다보며'])} 말했다. ${l}`, r.win ? 'ok' : 'ng', P.month); }
  if (r.win && n.men && P.age >= 15 && !P.auto && n.alive !== false && n.spared !== P.year /* 여덟 살 거지 아이가 다리 밑 패거리를 수하로 삼았다(2026-12-16 정독) */ && n.kneelY !== P.year) { /* 쓰러진 상대에서 이미 숨을 끊었거나 살려 보냈거나 무릎 꿇렸으면 다시 묻지 않는다(2026-12-09 QA: 숨통을 끊은 자가 무릎을 꿇었다) */
    const c3 = yield { ask: '수하로 삼는다', text: `${J(n.name, '이가')} 무릎을 꿇었다. 따르던 ${menWord(n.men)}이 눈치를 본다.`, options: [['수하로 삼는다', '악명이 조금 붙을 수 있다'], ['풀어 준다', '협명']], who: n };
    if (c3 === 0) { meet(P, n, '수하'); gainMen(P, Math.ceil(n.men * 0.4), `${J(n.name, '과와')} 그 무리 가운데`); }
    else { addFame(P, 40); P.align = clamp(P.align + 3, -100, 100); }
  } else if (r.win && n.men && P.auto && P.R() < 0.4) { meet(P, n, '수하'); gainMen(P, Math.ceil(n.men * 0.4)); }
  if (r.win && !n.men && !opts.spar) { if (opts.deferOath) P._oathN = n; else yield* oath(P, n); } /* 사건 속 싸움은 결과 이야기를 다 들려준 뒤에 맹세를 받는다 */
  return r;
}

// ---------- 단발 모집(9-19): 생에 한 번씩만 ----------
function* singleYear(P) {
  const seek = P.plan === '강호 유람' && P.arts.length ? 3 : 1;
  // 대문파 제자 대모집: 위상 3 문파가 10~15년에 한 번 산문을 크게 연다
  if (!P.member && P.age >= 7 && P.age <= 15 && !P.flags.bigExam && P.R() < 0.08) {
    const l = nearFactions(P, f => f.lad === 'sect' && (f.prestige || 0) >= 3 && (!f.entry || !f.entry.sex || f.entry.sex === P.sex), 400);
    if (l.length) {
      const f = pk(P, l); P.flags.bigExam = 1;
      const rival = makeNpc(P, '또래 아이', [0, 0]); rival.realm = 0;
      // 어떤 곳인지 들려준다(2026-12-02): 누가 소식을 전했는지, 무엇으로 이름났는지, 들어가면 무엇을 지켜야 하는지, 얼마나 먼지
      const me = G.PLACES2[P.place], to = G.PLACES2[f.at], far = me && to ? Math.hypot(me.x - to.x, me.y - to.y) : 300;
      const road = far >= 250 ? '천 리 길' : far >= 120 ? '보름 길' : '닷새 길', art = ((f.style || {}).fixed || []).slice().sort((x, y) => (y[2] === '절세') - (x[2] === '절세'))[0];
      const side = f.t === '정' ? '정파' : f.t === '사' ? '사파' : f.t === '마' ? '마도' : '중립';
      const dad = relPeople(P, ['아버지'])[0];
      const intro = [`<b>${f.n}</b>${J(f.n, '이가').slice(-1)} 십수 년 만에 산문을 크게 연다는 소식이 ${dad && dad.alive ? `왔다. 아버지 ${J(dad.name, '이가')} 장터에서 듣고 와 저녁상에서 꺼낸 이야기였다` : '장터 방에 붙었다'}.`,
        `${f.cat}에 드는 ${side} 문파다. ${String(f.d || '').replace(/\.$/, '')}.`,
        art && `「${art[0]}」${J(art[0], '을를').slice(-1)} 익힌 ${J(f.rel === '불' ? '고승' : f.rel === '도' ? '도인' : '고수', '은는')} ${art[1] === '검' ? '검기로 바위를 가른다' : /장|권|지|수/.test(art[1]) ? '맨손으로 바위를 부순다' : art[1] === '심법' ? '한겨울에도 홑옷으로 눈밭에 앉아 있다' : '한 수로 이름을 떨친다'}고들 했다.`,
        (f.rules || []).some(r => /혼인 금지/.test(r)) && '들어가면 머리를 깎고 평생 혼인하지 않는다.', (f.rules || []).some(r => /살생 금지/.test(r)) && '칼을 들어도 사람을 죽여서는 안 된다.',
        `${atText({ place: f.at })}까지 ${road}. 천하의 아이들이 몰려든다고 한다.`].filter(Boolean).join(' ');
      // 아이가 길을 나서려면 부모의 허락과 길 위의 날수가 있다(2026-12-04 플레이 QA: 일곱 살이 부모 말 없이 천 리 길을 떠나 그 달에 시험을 봤다).
      // 부모의 성격(temper)이 여기서 드러난다: 허락하는지, 누가 따라나서는지
      const days = far >= 250 ? 40 : far >= 120 ? 15 : 5, gone = days >= 40 ? '한 달 남짓' : days >= 15 ? '보름' : '닷새', poor = (P.origin.wealth || 0) === 0;
      const mom = relPeople(P, ['어머니'])[0], kin = [dad, mom].filter(x => x && x.alive && !x.apart && !x.captive), head = P.age < 15 ? kin[0] : null;
      const hw = head && kinWord(P, head), tp = (head && head.temper) || '';
      // 허락(yes)·반대(no)와 그 말. 반대면 조를 때 얼마나 버티는지(dc)
      const V = !head ? null : /겁이 많다/.test(tp) ? { no: 1, dc: 75, s: `${hw}${J(hw, '은는').slice(-1)} 숟가락을 내려놓았다. "${days >= 15 ? '그 먼 길을' : '그 길을'} 어린 것 혼자 어찌 보내느냐. 도적이라도 만나면 어쩌려고." 그 뒤로 그 이야기는 꺼내지도 못하게 했다.` }
        : /고집이 세다/.test(tp) ? (P.R() < 0.5 ? { no: 1, dc: 80, s: `"안 된다." ${hw}${J(hw, '은는').slice(-1)} 한마디로 잘랐다. "농사꾼 자식이 무슨 무공이냐." 한번 안 된다고 하면 끝까지 안 되는 사람이다.` } : { s: `${hw}${J(hw, '은는').slice(-1)} 한마디로 정했다. "가거라. 가서 떨어지면 두말 말고 돌아와 일해라."` })
        : /셈이 밝다/.test(tp) ? (poor && days >= 15 ? { no: 1, dc: 65, s: `${hw}${J(hw, '이가').slice(-1)} 손가락을 꼽았다. "${gone} 길이면 노자만 해도 한 해 양식이다. 붙는다는 보장도 없고." 고개를 저었다.` } : { s: `${hw}${J(hw, '이가').slice(-1)} 한참 셈을 하더니 고개를 끄덕였다. "붙기만 하면 평생 밥걱정은 없겠지. 노자는 내가 대마."` })
        : /부지런하기로/.test(tp) ? { no: 1, dc: 60, s: `"${P.month >= 8 && P.month <= 10 ? '가을걷이가 코앞인데' : '일손이 모자란데'} 놀러 갈 생각부터 하느냐." ${hw}${J(hw, '은는').slice(-1)} 날이 밝기도 전에 밭으로 나갔다.` }
        : /불같이 화를/.test(tp) ? { s: `"어디서 바람이 들었어!" ${hw}${J(hw, '이가').slice(-1)} 상을 치며 소리쳤다. 그날 밤 늦게 방문이 열렸다. "…가 보고 싶으냐." 이튿날 아침 ${hw}${J(hw, '이가').slice(-1)} 짚신 두 켤레를 삼아 놓았다.` }
        : /말수가 적고/.test(tp) ? { s: `${hw}${J(hw, '은는').slice(-1)} 아무 말이 없었다. 이튿날 새벽 문간에 봇짐 하나가 꾸려져 있었다.` }
        : /정이 많다/.test(tp) ? { s: `${hw}${J(hw, '이가').slice(-1)} 눈시울을 붉혔다. "그 어린 걸 어찌 혼자 보내." 그러고는 제가 따라가겠다며 주먹밥을 쌌다.`, go: 1 }
        : /남의 일에 잘 나선다/.test(tp) ? { s: `${hw}${J(hw, '이가').slice(-1)} 이튿날 장터를 돌며 그쪽으로 가는 짐수레를 수소문해 왔다. "내가 데려다주마."`, go: 1 }
        : /술을 좋아한다/.test(tp) ? { s: `${hw}${J(hw, '이가').slice(-1)} 막걸리 사발을 비우며 웃었다. "우리 집에서 무림 고수가 나오겠구먼." 다음 날 술이 깨서도 말을 물리지 않았다.` }
        : { s: `${hw}${J(hw, '이가').slice(-1)} 한참 생각하더니 고개를 끄덕였다. "한번 가 보거라."` };
      // 데려다줄 사람: 허락한 부모가 길이 멀거나 아이가 어리면 따라나선다. 부모가 없으면 그쪽으로 가는 장사꾼 행렬에 낀다
      const along = V && !V.no && (V.go || P.age < 12 || days >= 15) ? head : null;
      const alone = !head && P.age < 12;
      const intro2 = intro + (V ? ' ' + V.s : '') + (days >= 15 ? ` 가는 데만 ${gone}이 걸린다.` : '');
      const goHint = `${gone} 길${along ? `, ${hw}${J(hw, '이가').slice(-1)} 데려다준다` : alone ? ', 장사꾼 행렬에 끼어 간다' : ''}. 근골·오성·심성 세 관문, 경쟁이 거세다`;
      const canSneak = P.age >= 10 && days < 40; // 열 살 아래이거나 천 리 길이면 몰래 나설 수 없다
      const opts = V && V.no ? [[`${hw}${J(hw, '을를').slice(-1)} 조른다`, `의지를 본다. ${/겁이 많다|고집이 세다/.test(tp) ? '좀처럼 꺾이지 않을 사람이다' : '사정을 알아주면 꺾인다'}`], ...(canSneak ? [['몰래 집을 나선다', `혼자 ${gone} 길. 돌아오면 혼이 난다`]] : []), ['말을 듣고 집에 남는다', '']]
        : [['길을 떠나 시험을 본다', goHint], ['집에 남는다', '']];
      let ch = yield { ask: '산문이 열린다', text: intro2, month: P.month, options: opts, who: head || undefined };
      let go = false, sneak = false;
      if (V && V.no) {
        if (ch === 0) {
          const r = check(P, '의지', V.dc, (head.bond || 0) / 10, '조르기');
          if (r.ok) { go = true; say(P, `사흘을 밥상머리에서 졸랐다. 나흘째 아침 ${hw}${J(hw, '이가').slice(-1)} 한숨을 쉬었다. "…그렇게 가고 싶으면 가 봐라. 대신 내가 데려다준다."`, 'path', P.month); }
          else say(P, `열흘을 졸랐지만 ${hw}${J(hw, '은는').slice(-1)} 끝내 고개를 젓지 않았다. 산문이 열리는 날, 마당에 앉아 ${atText({ place: f.at })} 쪽 하늘만 보았다.`, 'ng', P.month);
        } else if (canSneak && ch === 1) { go = true; sneak = true; }
        else say(P, `${J(f.n, '이가')} 산문을 크게 연다는 소식이 왔지만 ${hw}의 말을 따라 집에 남았다.`, 'path', P.month);
      } else if (ch !== 0) say(P, `${J(f.n, '이가')} 산문을 크게 연다는 소식이 왔지만 집에 남았다.`, 'path', P.month);
      else go = true;
      if (go) {
        const with_ = sneak ? null : along || (V && V.no ? head : null);
        const m1 = Math.min(12, P.month + (days >= 15 ? 1 : 0)); // 길 위에서 보낸 날만큼 시험 날이 늦다
        say(P, sneak ? `▸ 새벽에 봇짐 하나만 들고 몰래 집을 나섰다. ${J(gone, '을를')} 걸어 ${atText({ place: f.at })}에 닿았다. 발바닥이 다 부르텄다. 산문 앞에는 아이들이 구름처럼 모였다.`
          : `▸ ${with_ ? `${J(hw, '과와')} 함께` : alone ? '그쪽으로 가는 장사꾼 행렬에 끼어' : '혼자'} ${J(gone, '을를')} 걸어 ${atText({ place: f.at })}에 닿았다. 산문 앞에는 아이들이 구름처럼 모였다.`, 'pick', m1);
        const a = check(P, '자질:근골', 65, 0, '입문'), b = a.ok && check(P, '자질:오성', 65, 0, '입문'), c = b && b.ok && check(P, '자질:심성', 55, 0, '입문');
        if (c && c.ok) {
          join(P, f.id, '세 관문을 모두 넘어 ', 0, c.crit ? '내문제자' : '입문제자', '정식'); addAch(P, '대문파의 산문'); meet(P, rival, '맞수'); say(P, `함께 붙은 ${J(rival.name, '이가')} 나를 흘겨본다.`, 'bond', m1);
          if (sneak && head) { head.bond = (head.bond || 0) - 10; say(P, `산문에 든 뒤에야 집에 편지를 보냈다. 한 달 뒤 온 답장에는 ${hw}의 글씨로 한 줄만 적혀 있었다. "몸 성히 있거라."`, 'bond', Math.min(12, m1 + 1)); }
          else if (with_) say(P, `${hw}${J(hw, '은는').slice(-1)} 산문 앞에서 내 머리를 한 번 쓰다듬고 혼자 돌아갔다.`, 'bond', m1);
        } else { /* 어느 관문에서 어떻게 떨어졌는지 장면으로(2026-12-04 QA: 한 줄로만 떨어졌다) */
          const gate = !a.ok ? 0 : !b.ok ? 1 : 2, who = f.rel === '불' ? '승려' : f.rel === '도' ? '도사' : '사범';
          say(P, [`첫 관문은 돌짐을 지고 돌계단 천 칸을 오르는 일이었다. 중턱에서 다리가 풀려 주저앉았다. 감독하던 ${J(who, '이가')} 명부에서 내 이름 위에 붓으로 줄을 그었다.`,
            `몸의 관문은 넘었다. 둘째 관문에서 늙은 ${J(who, '이가')} 초식 하나를 세 번 보여 주고 따라 하라 했다. 세 번을 보고도 손발이 따로 놀았다. ${J(who, '은는')} 말없이 다음 아이를 불렀다.`,
            `두 관문을 넘었다. 마지막은 향 한 대가 다 탈 때까지 꿇어앉아 있는 일이었다. 향이 반쯤 탔을 때 저린 다리를 못 이겨 몸을 틀었다. 그것으로 끝이었다.`][gate] + ' 다음 산문은 십수 년 뒤에나 열린다.', 'ng', m1);
          const back = Math.min(12, m1 + (days >= 15 ? 1 : 0));
          if (sneak && head) { head.bond = (head.bond || 0) - 15; say(P, `${J(gone, '을를')} 걸어 집에 돌아왔다. ${/불같이|고집|부지런/.test(tp) ? `${hw}${J(hw, '이가').slice(-1)} 회초리를 꺾어 왔다. 종아리에 붉은 줄이 열 개 그어졌다.` : `${hw}${J(hw, '은는').slice(-1)} 나를 보자마자 끌어안았다. 그러고는 한참을 말이 없었다.`}`, 'bond', back); }
          else if (days >= 15) say(P, `${with_ ? `${J(hw, '과와')} 함께 ` : ''}${gone} 길을 되짚어 집에 돌아왔다. ${with_ ? `돌아오는 길 내내 ${hw}${J(hw, '은는').slice(-1)} 아무것도 묻지 않았다.` : ''}`, 'muted', back);
        }
      }
      return;
    }
  }
  // 장로의 후인 찾기: 문파 정식 제자만
  if (P.member && P.member.kind === '정식' && facDef(P.member.fid).lad === 'sect' && P.member.rank <= 2 && P.age >= 12 && P.age <= 30 && !P.flags.elderHeir && (!LIFE.ORG || (P.member.st ?? 30) >= 55) && P.R() < 0.025) { // 26단계: 사문 안에서 믿음을 얻은 제자만 장로의 눈에 든다
    P.flags.elderHeir = 1;
    // 26단계: 처음 보는 장로가 아니라 이미 아는 어른이 마지막 제자를 찾는다(장로원·기관의 수장, 또는 사문에서 알게 된 늙은 장로)
    const f = facDef(P.member.fid);
    const elInst = LIFE.ORG && LIFE.ORG.insts(f).find(x => x.kind === 'elder' || x.kind === 'lib');
    const known = P.bonds.filter(o => o.alive !== false && (o.fid === f.id || o.org === f.n) && (o.realm || 0) > P.realm && (o.age || 0) >= 55 && /장로|각주|원주|당주|전주|수좌/.test(`${o.role || ''} ${o.title || ''}`) && !(o.rels || []).includes('스승')).sort((x, y) => (y.bond || 0) - (x.bond || 0));
    let el = known[0] || (elInst && LIFE.ORG.head(P, f, elInst));
    if (!el) { el = bandNpc(P, '장로', [Math.max(3, P.realm + 1), Math.min(5, P.realm + 3)]); el.org = f.n; el.fid = f.id; }
    if ((el.age || 0) < 66) el.age = 66 + Math.floor(P.R() * 14);
    const seen = (el.log || []).slice(-1)[0], why = seen ? `「${String(seen).replace(/^\d+세 · /, '')}」 일로 나를 눈여겨본 분이다.` /* 플레이어 글에 나이 숫자를 넣지 않는다 */ : (el.bond || 0) >= 10 ? '사문을 오가며 몇 번 내게 말을 건넨 분이다.' : '';
    const ch = yield { ask: '장로의 후인', text: `${el.title || `${f.n}의 ${el.role || '장로'}`} ${J(el.name, '이가')} 늙어 마지막 제자를 들인다고 한다. ${why} 제자들 가운데 셋을 골라 시험하는데, 그 셋에 내 이름이 있다.`, month: P.month, options: [['나선다', '오성과 심성을 본다. 붙으면 장로의 친전제자(일대제자 항렬)'], ['나서지 않는다', '']], who: el };
    say(P, `${f.n}의 장로 ${J(el.name, '이가')} 마지막 제자를 찾는다.`, 'path', P.month);
    if (ch === 0) {
      const r = check(P, '자질:오성', 60, aptMod(P.apt.심성, 4) + P.realm * 3 + Math.max(0, (el.bond || 0)) / 5, '입문');
      if (r.ok) { P.member.rank = Math.max(P.member.rank, 3); discUp(P.member, '친전제자'); P.member.gen = 1; { const gc = sectGenChar(f, 1); if (gc && P.dharma) P.dharma = gc + P.dharma.slice(1); } meet(P, el, '스승'); relHook(P, el, '스승'); giveArt(P, r.crit ? '상승' : '일류', el, `${el.name}에게서 배웠다`); say(P, `${el.name}의 마지막 제자가 되었다. 장로의 친전제자이니 배분으로는 이제 일대제자의 항렬이다. 나이 많은 이대제자들도 나를 ${P.sex === 'f' ? '사고' : '사숙'}라 불러야 한다.`, 'big', P.month); addAch(P, '장로의 후인'); P.events.push(`${P.age}세에 장로 ${el.name}의 마지막 제자가 되었다`); }
      else say(P, pk(P, [`${J(el.name, '은는')} 세 사람에게 같은 구결 한 줄을 주고 사흘 뒤에 풀이를 물었다. 내 풀이를 듣고는 고개만 끄덕였다. 마지막 제자의 자리는 다른 사형제에게 갔다. 그날 저녁 장로가 지나가며 한마디 남겼다. "글자는 읽었는데 그 밑을 못 보았구나."`, `향 한 대가 탈 동안 장로 앞에 꿇어앉아 물음을 받았다. 세 번째 물음에서 말이 막혔다. 뽑힌 것은 다른 사형제였다. 장로는 돌아서며 "인연이 거기까지인 게지." 하고 웃었다.`]), 'ng', P.month); /* 한 줄로 끝나던 것(2026-12-22) */
    }
    return;
  }
  // 절대고수의 후인 찾기: 세상에 수십 년에 한 번
  if (P.age >= 10 && P.age <= 35 && !P.flags.heir && P.R() < 0.005 * seek) {
    P.flags.heir = 1;
    const ms = bandNpc(P, '절대고수', [5, 6]); ms.age = 90 + Math.floor(P.R() * 30); ms.epithet = ms.epithet || pk(P, ['검마', '창천신검', '무영신수', '천수노인', '일장진천', '혈수서생', '백발검선']);
    const ch = yield { ask: '절대고수의 후인', text: `강호에 소문이 돈다. 은거한 절대고수 「${ms.epithet}」${J(ms.epithet, '이가').slice(String(ms.epithet).length)} 죽기 전에 후인을 찾는다고. 시험은 세 가지라 한다.`, month: P.month, options: [['찾아간다', '자질·심성·싸움 세 관문. 붙으면 상승 이상 무공'], ['흘려듣는다', '']], who: ms };
    say(P, `「${ms.epithet}」${J(ms.epithet, '이가').slice(String(ms.epithet).length)} 후인을 찾는다는 소문이 돈다.`, 'rumor', P.month);
    if (ch === 0) {
      const a = check(P, '자질:근골', 70, aptMod(P.apt.오성, 4), '입문');
      if (!a.ok) { say(P, '노인은 내 손목을 한 번 짚어 보고는 고개를 저었다.', 'ng', P.month); return; }
      const b = check(P, '의지', 60, aptMod(P.apt.심성, 3));
      if (!b.ok) { say(P, '사흘 밤낮을 문 앞에 꿇어앉았지만 끝내 버티지 못했다.', 'ng', P.month); return; }
      const rv = bandNpc(P, '후인 후보', [Math.max(1, P.realm - 1), Math.min(6, P.realm + 1)]);
      say(P, `마지막 관문 — 남은 후보 ${J(rv.name, '과와')} 겨룬다.`, 'path', P.month);
      const r = yield* fight(P, rv, { spar: true });
      if (!P.alive) return;
      if (!r.win) { meet(P, rv, '맞수'); say(P, `${J(rv.name, '이가')} 후인이 되었다.`, 'ng', P.month); return; }
      meet(P, ms, '스승'); relHook(P, ms, '스승'); ms.bond = 40;
      giveArt(P, P.R() < 0.2 ? '절세' : '상승', ms, `「${ms.epithet}」의 후인으로 이어받았다`);
      say(P, `「${ms.epithet}」 ${ms.name}의 후인이 되었다.`, 'big', P.month); addAch(P, '절대고수의 후인'); P.events.push(`${P.age}세에 「${ms.epithet}」의 후인이 되었다`);
      if (P.R() < 0.5) { P.qi = Math.min(P.capa * 1.5, P.qi + 20); P.capa = Math.max(P.capa, P.qi); say(P, '노인이 마지막 공력을 내게 넘겨주었다.', 'big', P.month); }
    }
  }
}

// ---------- 대회(정기 사건, 9-19) ----------
// 대회마다 참가자의 경지 폭이 정해져 있다. 참가자는 내 경지를 따라오지 않는다(9-21)
const TOURNEY = {
  // top: 결승에 한 급 위 상대가 나올 확률과 그 급
  고을: { n: '고을 비무대회', bands: [[0, 1], [0, 1], [1, 1]], top: [0.2, 2], fameIn: 50, fameWin: 300 },
  지역: { n: '무림대회', bands: [[1, 2], [1, 2], [2, 2]], top: [0.2, 3], fameIn: 300, fameWin: 2000 },
  용봉: { n: '용봉지회', bands: [[2, 3], [2, 3], [3, 4], [3, 4]], fameIn: 30000, fameWin: 100000 },
  천하: { n: '천하제일 비무대회', bands: [[4, 5], [4, 5], [5, 5], [5, 6], [5, 6]], fameIn: 300000, fameWin: 2000000 },
};
function bandNpc(P, role, b) { return makeNpc(P, role, [b[0] - P.realm, b[1] - P.realm], { band: b, keep: true }); }
// 판마다 누구와 어떻게 겨뤘는지 한 박자(2026-12-09 QA: '1회전 — 이류로 보이는 참가자와 겨뤄 졌다.'만 남았다)
function tourneyBeat(P, npc, r, i, rounds) {
  const per = perceive(P, npc), pt = String(per.txt || '').replace(/<[^>]+>/g, ''), nm = npc.name || '상대';
  const who = pt.includes(nm) ? pt : `${pt} ${nm}${npc.org && !pt.includes(npc.org) ? '(' + npc.org + ')' : ''}`;
  const ma = mainArt(P), art = ma ? `「${ma.def.n}」` : '맨주먹';
  const L = {
    대승: [`${nm}의 첫 수를 흘리고 ${art} 세 수 만에 대 아래로 밀어냈다.`, `${J(nm, '이가')} 자세를 잡기도 전에 ${art} 한 수가 어깨를 짚었다. 구경꾼들이 웅성거렸다.`, `${nm}의 칼이 내 옷깃에도 닿지 못했다. 다섯 합 만에 심판이 손을 들었다.`],
    승: [`열 합 남짓 주고받다가 ${nm}의 발이 엉킨 틈을 ${art}${J(art, '으로').slice(art.length)} 찔렀다.`, `${J(nm, '이가')} 거세게 몰아쳤지만 숨이 먼저 달렸다. 그 틈에 칼끝을 목 앞에 세웠다.`, `서로 두어 번 옷깃을 스쳤다. 마지막에 ${art}의 변초가 먼저 들어갔다.`],
    신승: [`${nm}에게 소매를 두 번 베였다. 숨이 턱에 찼을 때 겨우 한 수를 먼저 넣었다.`, `대 끝까지 밀렸다가 발뒤꿈치가 걸리기 직전에 몸을 틀었다. ${J(nm, '이가')} 헛디뎠다.`, `서른 합을 넘겼다. 팔이 떨려 칼이 무거웠다. 심판이 내 쪽을 가리켰을 때 나도 놀랐다.`],
    패: [`${nm}의 칼이 한 박자 빨랐다. 막다가 대 밖으로 밀려났다.`, `${art}${J(art, '으로').slice(art.length)} 맞섰지만 ${J(nm, '이가')} 수를 다 읽고 있었다. 세 번째 막힘에서 칼을 놓쳤다.`, `팽팽하던 판이 한순간에 기울었다. ${nm}의 허초에 몸이 먼저 나갔다.`],
    대패: [`${nm}의 칼끝이 목젖 앞에 멈췄다. 손을 써 볼 틈도 없었다.`, `첫 합에 손목이 저렸다. ${J(nm, '은는')} 끝까지 한 걸음도 물러서지 않았다.`, `${J(nm, '이가')} 칼을 다 뽑지도 않았다. 대에서 내려오는 길이 멀었다.`],
  }[r.stage || (r.win ? '승' : '패')] || [''];
  const head = i === rounds - 1 && rounds > 1 ? '결승' : `${i + 1}회전`;
  return `${head} — ${who}. ${pk(P, L)} ${r.win ? (r.stage === '신승' ? '간신히 이겼다.' : '이겼다.') : '졌다.'}`;
}
function* tourney(P, kind) {
  if (LIFE.TOURNAMENT && (kind === '용봉' || kind === '천하')) return yield* LIFE.TOURNAMENT.run(P, kind);
  const T = TOURNEY[kind], rounds = T.bands.length; const kill0 = (P.deeds && P.deeds.비무살인) || 0;
  let w = 0;
  for (let i = 0; i < rounds && P.alive; i++) {
    const ln = kind === '천하' && i >= rounds - 2 && P.R() < 0.35 ? legendNpc(P) : null;
    const last = i === rounds - 1, b = last && T.top && P.R() < T.top[0] ? [T.top[1], T.top[1]] : T.bands[i];
    const npc = ln || bandNpc(P, last ? '우승 후보' : '참가자', b);
    if (kind === '용봉') npc.org = pk(P, G.FACTIONS.filter(f => f.prestige >= 2 && (f.t === '정' || f.t === '중'))).n;
    const r = yield* fight(P, npc, { spar: true, quiet: true });
    say(P, tourneyBeat(P, npc, r, i, rounds), r.win ? 'ok' : 'ng');
    if (!r.win) break; w++;
  }
  // 상금 눈금은 생업 한 해 벌이(data/careers.js income: 견습 5~12, 숙련 35, 이름난 장인 150, 큰 상단 1000)에 맞춘다
  const PRIZE = { 고을: 30, 지역: 300, 용봉: 2000, 천하: 20000 };
  const PURSE = { 고을: ['고을 유지들이 추렴한', '솜씨 좋은 장인의 한 해 벌이쯤 된다'], 지역: ['성의 큰 상단들이 내건', '이름난 장인이 두 해를 벌어야 모을 돈이다'], 용봉: ['무림맹이 내건', '큰 상단 행수의 두 해 벌이다'], 천하: ['천하 문파들이 모은', '작은 고을 하나가 한 해 동안 내는 세금만 하다'] }[kind] || ['', ''];
  const killed = ((P.deeds && P.deeds.비무살인) || 0) > kill0; /* 대회 중 사람을 죽였으면 축하 예물은 없다(2026-12-08 플레이 QA) */
  if (w >= rounds) { say(P, `<b>${T.n}</b>에서 우승했다! ${PURSE[0]} 상금 ${money(PRIZE[kind] || 50)}. ${PURSE[1]}. ${killed ? '상금을 건네는 유지의 손이 떨렸다. 예물을 들고 오는 사람은 없었다.' : '사방에서 예물이 따로 들어왔다.'}`, 'big'); P.wealth += (PRIZE[kind] || 50) * (killed ? 1 : 2); addFame(P, T.fameWin); P.flags.bigWin = true; P.events.push(`${P.age}세에 ${T.n}에서 우승했다`); addAch(P, T.n + ' 우승'); if (kind === '천하') P.flags.tianxiaBout = P.year; }
  else if (w >= rounds - 1) { say(P, `${T.n}에서 입상했다. ${PURSE[0]} 상금에서 ${money(Math.round((PRIZE[kind] || 50) / 4))}을 받았다.`, 'big'); P.wealth += Math.round((PRIZE[kind] || 50) / 4); addFame(P, T.fameIn); addAch(P, T.n + ' 입상'); }
  P.trigger = Math.max(P.trigger, 1);
}
// 지역 무림대회는 성(省)마다 3년에 한 번, 성마다 해가 어긋난다
const regionCycle = r => [...(r || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % 3;
// 비무대회는 젊은 세대의 자리다(2026-12-09 사용자). 장문인·가주·장로·원로 같은 윗자리는 나서지 않는다. 지면 사문의 얼굴이 깎인다.
// 대신 사문의 젊은 제자를 내보내며 영약과 병기를 쥐여 준다
const SEAT_RE = /장로|원로|태상|장문|가주|교주|맹주|련주|부맹주|호법|방주|채주|국주|막주|문주|부교주|소가주|총관|군사|각주|당주/;
function seated(P) { if (isHead(P)) return true; const m = P.member; if (!m) return false; const f = facDef(m.fid), lad = f && G.LADDER_OF(f); return !!(lad && SEAT_RE.test(lad[Math.min(m.rank || 0, lad.length - 1)] || '')); }
LIFE.seated = seated;
function* sponsorTourney(P, kind) {
  const f = P.force ? null : P.member && facDef(P.member.fid), home = f ? f.n : P.force ? P.force.name : null; if (!home) return;
  const ev = kind === '천하' ? '천하제일 비무대회' : '용봉지회';
  const pupil = relPeople(P, ['제자']).find(b => b.alive && !b.captive && (b.age || 20) < (kind === '천하' ? Infinity : 30) && (!LIFE.TOURNAMENT || LIFE.TOURNAMENT.npcEligible(b,kind))) || null;
  const who = pupil ? `제자 ${pupil.name}` : `${home}의 젊은 제자 하나`;
  const text = `${ev}가 열린다. ${home}에서도 사람을 내보낸다. 윗자리에 앉은 내가 비무대에 서는 일은 없다. 지면 ${home}의 얼굴이 깎이고, 이겨도 아랫사람의 자리를 빼앗았다는 말을 듣는다. 내보낼 사람은 ${who}다. 무엇을 쥐여 보낼지 정한다.`;
  const opts = [['영약을 내린다', '곳간이 준다. 버티는 힘이 붙는다'], ['아끼던 병기를 내준다', '곳간이 조금 준다'], ['이름만 걸어 보낸다', '']];
  const ch = P.auto ? (P.wealth >= 60 ? 0 : 2) : yield { ask: ev, text, who: pupil, month: P.month, options: opts };
  say(P, text, 'path', P.month); if (!P.auto) say(P, `▸ ${opts[ch][0]}`, 'pick', P.month);
  if (ch === 0) P.wealth = Math.max(0, P.wealth - 40); else if (ch === 1) P.wealth = Math.max(0, P.wealth - 15);
  const p = (kind === '천하' ? 0.15 : 0.3) + (ch === 0 ? 0.15 : ch === 1 ? 0.08 : 0) + (pupil ? Math.min(0.15, (pupil.bond || 0) / 400) : 0), r = P.R();
  if (r < p * 0.35) { say(P, `${J(who, '이가')} ${ev}에서 끝까지 올라 이름을 떨쳤다. ${home}의 이름이 다시 오르내렸다.`, 'big', P.month); addFame(P, kind === '천하' ? 400 : 150); if (f) repAdd(P, f.id, 5); if (pupil) pupil.fame = (pupil.fame || 0) + 5000; }
  else if (r < p) { say(P, `${J(who, '이가')} ${ev}에서 위쪽 자리에 들었다. 돌아와 내 앞에 절을 했다.`, 'ok', P.month); addFame(P, 60); }
  else say(P, `${J(who, '은는')} ${ev}에서 일찍 떨어졌다. 돌아와 고개를 들지 못했다. "다음에는…" 그 말을 끝내 다 하지 못했다.`, 'muted', P.month);
}
function* tourneyYear(P) {
  const y = P.year;
  // 고을 비무대회: 큰 고을에서 2년에 한 번, 범인~이류가 나온다
  const hereP = G.PLACES2[P.place];
  if (P.realm <= 2 && P.age >= 12 && P.age <= 35 && !P.flags.quiet && !boundWhy(P) && heroScale(P) <= 2 && !(P.member && P.member.kind === '고용' && ['sect', 'clan', 'demon', 'league'].includes(facDef(P.member.fid).lad) && (facDef(P.member.fid).prestige || 1) >= 2) && hereP && (hereP.t === '성' || hereP.t === '진') && y % 3 === 0 && !(P.realm === 0 && P.R() < 0.6) && (!LIFE.F || LIFE.F.ok(P, '지역대회'))) {
    /* 깊은 상처가 아물지 않은 몸으로는 스스로 비무대에 오르지 않는다(2026-12-15 정독: 어깨에 화살이 박혀 요양 중인 열여섯 살에게 「나간다」). 구경은 한다 */
    const sore = (P.hurt || 0) >= 2, opts = (sore ? [] : [['나간다', '비무 셋, 상대는 범인~이류']]).concat([['나서지 않고 그대로 구경한다', '']], watchOpts(P)); /* 대응 층(repertoire exitOf)이 「나간다」를 물러서는 길로 읽지 않게 구경 쪽에 「그대로」를 둔다(2026-12-22) */
    const ch0 = yield { ask: '고을 비무대회', text: `${atText(P)} 장터에 비무대가 섰다. 고을의 힘깨나 쓰는 젊은이들이 모인다.${sore ? ' 상처가 아물지 않아 오를 몸이 아니다.' : ''}`, options: opts };
    const ch = sore ? (Number.isInteger(ch0) ? ch0 + 1 : ch0) : ch0;
    if (sore) opts.unshift(null);
    if (ch === 0) yield* tourney(P, '고을'); else if (ch >= 2 && opts[ch]) watchDo(P, opts[ch][0]);
  }
  // 지역 대회: 내가 있는 성(省)의 대회만, 15~40세, 한 번 우승하면 다시 나가지 않는다
  const here = G.PLACES2[P.place];
  if (P.realm >= 1 && P.realm <= 3 && P.age >= 15 && P.age <= 40 && !P.flags.quiet && !seated(P) && !boundWhy(P) && !P.flags.gongjeok && sideOf(P) !== '마' && !P.ach.has('무림대회 우승') && here && regionCycle(here.r) === ((y % 3) + 3) % 3 && (!LIFE.F || LIFE.F.ok(P, '지역대회'))) {
    const cities = placesInRange(P, ['성']).concat([[P.place, here]]).filter(([, p]) => p && p.t === '성' && p.r === here.r);
    if (cities.length) {
      const [city] = pk(P, cities);
      const went = P.flags.regionN || 0, mf = P.member && facDef(P.member.fid), picked = mf && ['sect', 'clan'].includes(mf.lad) && orgBound(P) && (P.flags.regionN || 0) < 4 && (P.hurt || 0) < 2 && P.R() < (went >= 2 ? 0.2 : 0.35), sore = (P.hurt || 0) >= 2; /* 다친 제자는 사문이 뽑지 않고, 스스로도 나가지 않는다 */
      if (went >= 2 && !picked) { if (P.R() < 0.3) say(P, `${atText({ place: city })}에서 또 무림대회가 열린다는 방이 붙었다. 이제는 나갈 마음이 들지 않았다.`, 'muted'); }
      else {
        const head = picked ? `${mf.n}에서 이번 ${atText({ place: city })} 무림대회에 나갈 제자를 뽑았다. 이름이 불렸다.` : went ? `${atText({ place: city })}에서 또 무림대회가 열린다. 지난번에 맞붙었던 얼굴들이 명단에 있을 것이다.` : `${atText({ place: city })}에서 세 해 만의 무림대회가 열린다. ${G.REGIONS[G.PLACES2[city].r] ? G.PLACES2[city].r + ' 일대의' : '고을의'} 젊은 무인들이 모인다.`;
        const opts = picked ? [['사문을 대표해 나간다', '비무 셋, 상대는 삼류~일류'], ['몸이 좋지 않다며 사양한다', '사문 어른들의 눈이 차가워진다']] : [['나간다', '비무 셋, 상대는 삼류~일류'], ['나서지 않고 그대로 구경한다', '']].concat(watchOpts(P));
        const cut = sore && !picked, ch0 = yield { ask: '무림대회', text: head + (cut ? ' 상처가 아물지 않아 나설 몸이 아니다.' : ''), options: cut ? opts.slice(1) : opts }, ch = cut && Number.isInteger(ch0) ? ch0 + 1 : ch0;
        say(P, `${atText({ place: city })}에서 무림대회가 열렸다.`, 'big');
        if (ch === 0) { P.flags.regionN = went + 1; moveTo(P, city); yield* tourney(P, '지역'); } else if (picked) P.merit = Math.max(0, P.merit - 5); else if (ch >= 2 && opts[ch]) watchDo(P, opts[ch][0]);
      }
    }
  }
  // 큰 대회는 초청·명성과 관계없이 공통 자격 심사와 단계별 예선을 치른다.
  if (y % 4 === 0 && seated(P) && P.age >= 35 && !P.flags.quiet && (P.force || (P.member && (facDef(P.member.fid).prestige || 0) >= 2)) && P.R() < 0.5 && (!LIFE.F || LIFE.F.ok(P,'용봉'))) yield* sponsorTourney(P, '용봉');
  if (y % 4 === 0 && !seated(P) && LIFE.TOURNAMENT?.eligibility(P,'용봉').ok && (!LIFE.F || LIFE.F.ok(P,'용봉'))) yield* LIFE.TOURNAMENT.run(P,'용봉');
  if (y % 10 === 5 && LIFE.TOURNAMENT?.eligibility(P,'천하').ok && (!LIFE.F || LIFE.F.ok(P,'천하'))) yield* LIFE.TOURNAMENT.run(P,'천하');

}

// ---------- 전설(10단계 9-8) ----------
// 네임드 인물(data/named.js)과 지난 생 기록을 함께 쓴다(docs/p11-cast.md 2-3)
const legendsOf = P => (G.NAMED || []).concat(P.opts.legends || []);
function legendNpc(P) {
  // 이미 아는 사람(같은 v2 인물)·원수·이미 죽은 사람은 「찾아온 이름난 고수」로 다시 뽑지 않는다(2026-12-15 감사: 흑수방 방주 풍패가 처음 보는 고수로 찾아와 스승이 되었다)
  const knownV2 = new Set((P.bonds || []).map(b => b.v2id).filter(Boolean));
  const l = legendsOf(P).filter(x => x.born <= P.year - 16 && x.died >= P.year && x.realm >= 3 && !(x.v2id && knownV2.has(x.v2id)));
  if (!l.length) return null;
  const x = pk(P, l), V = G.V2, vp = x.v2id && V && V.person ? V.person(x.v2id) : null;
  const ep = vp && V.epAt ? V.epAt(vp, P.year) : x.ep;
  const n = makeNpc(P, vp && V.seatAt ? V.seatAt(vp, P.year, '이름난 고수') : '이름난 고수', [0, 0], x.sex ? { name: x.name, sex: x.sex } : undefined);
  n.name = x.name; n.epithet = ep || null; n.realm = x.realm; n.shown = x.realm; n.stage = Number.isInteger(x.stage) ? x.stage : 2; n.v2id = x.v2id || null; n.fame = 500000; n.legend = true; n.g = COMMON_GRADE[x.realm] + 1;
  // 성별·나이·소속을 원래 인물에서 가져온다. 소속이 없으면 해마다 정파 자리(무림맹 호법)를 받았다
  if (x.sex) n.sex = x.sex; if (x.born) n.age = P.year - x.born; if (x.fid) { n.fid = x.fid; const f = facDef(x.fid); if (f) n.org = f.n; }
  if (!P.legendsMet.has(x.name)) { P.legendsMet.add(x.name); if (x.kind) say(P, `${ep ? '「' + ep + '」 ' : ''}${x.name} — 강호에 모르는 사람이 없는 이름이다.`, 'muted'); else { addAch(P, '전생과 마주치다'); say(P, `${ep ? '「' + ep + '」 ' : ''}${x.name} — 지난 생에서 들은 듯한 이름이다.`, 'muted'); } }
  return n;
}

function dojoHosts(P) { const done = P.flags.dojoHosts || []; return nearFactions(P, f => ['sect', 'clan'].includes(f.lad) && (f.prestige || 0) >= 1 && !done.includes(f.id), 200); }
// ---------- 행동(10단계 9-6) ----------
const FORCE_KINDS = { 문파: ['검문', '도문', '문', '파', '장'], 방회: ['방', '회', '련'], 산채: ['채', '산채'], 상단: ['상단', '상회'], 교단: ['교', '신교', '성교'] };
LIFE.actions = function (P) {
  if (P.captivity) return [];
  const out = [], add = (id, n, ok, why, desc, ready = true) => out.push({ id, n, ok: !!ok, why: ok ? '' : why, desc, ready: !!ready });
  const lv = rangeLevel(P), fs = stageOf(P.fame);
  add('travel', '다른 고을로 떠난다', P.age >= 15&&(!LIFE.CONT||LIFE.CONT.canDepart(P)), P.age<15?'열다섯 살부터':P.hurt>=2?'상처가 깊어 요양이 필요하다':'군무·구금으로 떠날 수 없다', `활동 범위: ${RANGE_NAME[lv]}`);
  add('found', '문파를 세운다', !P.force && P.wealth >= 1000 * (P.opts.founder ? 0.5 : 1) && P.age >= 20, P.force ? '이미 세력이 있다' : P.age < 20 ? '스무 살부터' : '재산 1,000냥', (P.realm >= 4 || fs >= 2) ? '내 세력' : '이름이 없으면 사람이 잘 모이지 않는다', P.realm >= 4 || fs >= 2);
  add('found2', '방회·산채·상단을 세운다', !P.force && P.wealth >= 300 && P.age >= 18, P.force ? '이미 세력이 있다' : P.age < 18 ? '열여덟 살부터' : '재산 300냥', (P.realm >= 3 || P.rung >= 3) ? '사파·상인 쪽 세력' : '이름이 없으면 사람이 잘 모이지 않는다', P.realm >= 3 || P.rung >= 3);
  // 별호로 지은 무공이 이미 지을 수 있는 끝 등급이면 또 지어 봐야 같은 것이다(2026-12-03 QA: 화경에서 '한 걸음도 나아가지 못했다'가 아홉 번)
  const createDone = (() => { const m = mainArt(P); if (!m || !P.epithet) return false; const nm = P.epithet.slice(0, 2) + (m.def.k === '검' ? '검법' : m.def.k === '도' ? '도법' : m.def.k === '심법' ? '신공' : (/법$/.test(m.def.k) ? m.def.k : m.def.k + '법')); const pv = P.arts.find(x => x.def.n === nm); return !!pv && gIdx(pv.def.g) >= Math.min(5, gIdx(m.def.g) + 1, Math.max(0, P.realm - 2)); })();
  add('create', '무공을 창안한다', !!mainArt(P) && !createDone && P.age >= (aptTop(P.apt.오성 ?? 50) < 0.001 ? 12 : 16), createDone ? '지은 무공이 지금 경지로 지을 수 있는 끝이다' : mainArt(P) ? (aptTop(P.apt.오성 ?? 50) < 0.001 ? '열두 살부터' : '열여섯 살부터') : '익힌 무공이 있어야 한다', P.realm >= 3 && P.enl >= 2 ? '한 해 폐관' : '한 해 폐관. 그릇이 얕으면 대개 헛된다', P.realm >= 3 && P.enl >= 2);
  add('manual', '비급을 구한다', P.wealth >= 5 && P.age >= 15 && !schooled(P), P.age < 15 ? '열다섯 살부터' : schooled(P) ? '사문·가문에서 아직 배우는 중' : '재산 5냥 이상', '헌책방·책장수·흑점·사문 장경각');
  // 같은 무관·같은 문파를 되풀이해 깨지 않는다: 두 해에 한 번, 꺾은 곳은 다시 고르지 않는다
  const dHosts = P.realm >= 3 ? dojoHosts(P) : null, dBeat = P.realm < 3 && (P.flags.dojoAt || {})[P.place] > P.year - 10;
  const dCool = P.flags.dojoY > P.year - 2, dNone = P.realm >= 3 && !dHosts.length;
  add('dojo', P.realm >= 3 ? '이름난 문파에 비무를 청한다' : '도장 깨기', P.age >= 16 && (P.hurt || 0) < 2 && !(P.realm < 3 && heroScale(P) >= 3) && !dCool && !dBeat && !dNone, P.age < 16 ? '열여섯 살부터' : P.realm < 3 && heroScale(P) >= 3 ? '명문의 제자가 동네 무관을 깨면 사문의 얼굴이 깎인다' : (P.hurt || 0) >= 2 ? '몸이 성치 않다' : dCool ? '두 해에 한 번' : dBeat ? '이 고을 무관은 이미 꺾었다. 다른 고을로 가야 한다' : '근처 문파와는 이미 다 겨뤄 보았다', P.realm >= 3 ? '근처 문파·세가의 당주급과 겨룬다' : '이 고을 무관에 비무를 건다');
  // 교도는 홀로 정파 문을 두드리지 않는다(2026-12-09 사용자). 정마의 형세에 따라 까닭을 적는다(engine/cult.js)
  { const cw = LIFE.CULT && LIFE.CULT.dojoWhy(P), d = out[out.length - 1]; if (cw && d && d.id === 'dojo') { d.ok = false; d.why = cw; } }
  if (!LIFE.ARC) add('champion', '천하제일인에게 도전한다', P.realm >= 6 && stageOf(Math.max(P.fame, P.infamy)) >= 3 && !P.flags.tianxiaWin && !(P.flags.champY > P.year - 5) && (P.hurt || 0) < 2, P.realm < 6 ? '화경 이상' : P.flags.tianxiaWin ? '이미 천하제일인이다' : '명성 3단계 이상, 다섯 해에 한 번', '당대 최강자와의 결투');
  // 14단계 2-2: 사제의 연은 서른까지 맺는다. 그 뒤로는 고수에게 한 수를 청할 뿐이다
  if (P.age <= 30 && P.realm <= 3) add('master', relPeople(P, ['스승']).length ? '더 높은 스승을 찾는다' : '스승을 찾는다', P.age >= 10 && !settledIn(P) && !relPeople(P, ['스승']).some(b => b.alive && b.realm > P.realm), P.age < 10 ? '열 살부터' : settledIn(P) ? '사문에서 배우는 몸이다' : '지금 스승에게 배울 것이 남았다', '시험이 있다');
  else add('askmaster', '고수에게 한 수 청한다', P.realm <= 5 && !(P.flags.askY > P.year - 3), P.realm > 5 ? '청할 만한 윗사람이 없다' : '세 해에 한 번', '스승을 모시지는 않는다. 깨달음의 계기');
  { const lock = P.member && (facDef(P.member.fid).rules || []).some(r => /무단 전수|유출 금지/.test(r)); /* 사문이 비전 전수를 막으면 미리 알린다(사문 밖 제자는 규율에 걸릴 수 있다) */ add('disciple', '제자를 들인다', P.age >= 25 && P.arts.length > 0, P.age < 25 ? '스물다섯 살부터' : '가르칠 무공이 있어야 한다', [P.realm >= 3 || P.force ? '' : '이름 없는 스승에게는 재목이 잘 오지 않는다', lock ? `사문 밖 사람을 들이면 ${facDef(P.member.fid).n}의 비전 전수 금지에 걸릴 수 있다` : ''].filter(Boolean).join(' · '), P.realm >= 4 || P.force); }
  add('seclude', P.flags.hidden ? '세상으로 돌아온다' : '은거한다', P.age >= 25 || P.flags.hidden, '스물다섯 살부터', '명성이 멈추고 수련이 깊어진다');
  add('intel', '소문을 수소문한다', P.age >= 15 && P.wealth >= 5, P.age < 15 ? '열다섯 살부터' : '은자 5냥이 필요하다', (c => `${c.t ? `${J(c.name, '을를')} 만난다. ${c.fee}냥 남짓` : `${c.name}에게 엽전을 쥐여 준다`}. 내 돈과 이름만큼의 사람이 나온다`)(contactOf(P, 'info')));
  const shops = shopsHere(P); add('shop', '가게에 들른다', P.age >= 10 && shops.length, '성·진에 있을 때', shops.join(' · ') || '');
  const c = P.career;
  if (c === 'cook') { add('dish', '새 요리를 궁리한다', true, '', `이름난 요리 ${(P.dishes || []).length}가지`); add('branch', '분점을 낸다', P.wealth >= 300 * (1 + (P.biz || 0)), `재산 ${money(300 * (1 + (P.biz || 0)))}`, `가게 ${1 + (P.biz || 0)}곳`); }
  if (c === 'merchant') { add('caravan', '상단을 꾸린다', P.wealth >= 200 * (1 + (P.biz || 0)), `재산 ${money(200 * (1 + (P.biz || 0)))}`, `상단 ${P.biz || 0}개`); add('trade', '먼 교역을 떠난다', P.age >= 16, '', '활동 범위 안 두 고을'); }
  if (c === 'smith') add('forge', '명검을 벼린다', true, '', `벼린 이름난 병기 ${(P.forged || []).length}자루`);
  if (c === 'doctor') add('visit', '왕진을 나선다', true, '', '이름과 숙련');
  if (c === 'scholar') add('exam', '과거를 본다', P.year % 3 === 0 && P.rung < 3 && P.age <= 45, '과거는 3년마다(연도가 3의 배수인 해)', `지금 ${careerDef('scholar').lad[P.rung]}`);
  if (c === 'herb' || c === 'hunter') add('deep', '깊은 산에 든다', true, '', '영초·영물');
  if (c === 'thief') add('heist', '큰 털이를 한다', true, '', '');
  if (c === 'farm' || c === 'fisher') add('land', c === 'farm' ? '땅을 늘린다' : '배를 늘린다', P.wealth >= 150 * (1 + (P.biz || 0)), `재산 ${money(150 * (1 + (P.biz || 0)))}`, `가진 것 ${P.biz || 0}`);
  if (c === 'geomancer') add('site', '명당을 찾는다', true, '', '무덤 소문');
  if (c === 'fangshi') add('rite', '퇴마 청을 받는다', true, '', '부호의 사례, 숨은 까닭');
  if (c === 'mudang') add('rite', '굿을 맡는다', true, '', '마을의 속사정');
  // 산문을 못 나서는 동안에는 바깥에서 하는 일을 할 수 없다(2026-12-02)
  const bw = boundWhy(P);
  if (bw) for (const a of out) if (['dojo', 'heist', 'deep', 'trade', 'caravan', 'visit', 'found', 'found2', 'intel', 'shop', 'seclude', 'land', 'site', 'rite', 'branch', 'exam'].includes(a.id) && a.ok) { a.ok = false; a.why = bw; }
  // 2026-12-08 영역 점검: 산문·세가·교에 매인 몸은 예전 생업의 일(분점·상단·교역·큰 털이·땅·신메뉴·병기 벼리기·왕진·과거·깊은 산·명당·굿)을 벌이지 않는다. 생업 사건(tplOk)과 같은 기준
  if (orgBound(P)) for (const a of out) if (['branch', 'caravan', 'trade', 'heist', 'land', 'dish', 'forge', 'visit', 'exam', 'deep', 'site', 'rite'].includes(a.id) && a.ok) { a.ok = false; a.why = '소속에 매인 몸이라 예전 생업의 일을 벌일 수 없다'; }
  // 20단계 2: 크게 다친 몸으로는 제 발로 나서는 일을 할 수 없다
  if (P.hurt >= 2) for (const a of out) if (['travel', 'dojo', 'heist', 'deep', 'trade', 'caravan', 'found', 'found2', 'create'].includes(a.id) && a.ok) { a.ok = false; a.why = '크게 다친 몸이다. 상처부터 다스린다'; }
  return out;
};
function forceName(P, kind) {
  const p = G.PLACES2[P.place], base = p ? p.n.slice(0, 2) : '강호';
  const sylA = ['청', '백', '천', '무', '현', '비', '철', '운', '금', '태'], sylB = ['운', '룡', '검', '풍', '하', '산', '영', '광', '양', '진'];
  const suf = pk(P, FORCE_KINDS[kind]);
  return [base + suf, pk(P, sylA) + pk(P, sylB) + suf, (P.epithet ? P.epithet.slice(0, 2) : pk(P, sylA) + pk(P, sylB)) + suf];
}
// 사문의 무공을 지닌 채 나가는 일(2026-12-09 사용자: 독문·가전·주요 무공을 지니고 하산한다면 곱게 보내 주지 않는다. 안 된다가 기본이고, 쥐어패고 나가거나 탈주뿐)
// 상승 이상이거나 독문·비전 꼬리표가 붙은 그 문파 무공을 지녔으면 막힌다. 속가제자·객경·고용은 처음부터 그런 무공을 받지 않았으니 그냥 나간다
function sectArtsHeld(P) {
  const m = P.member; if (!m || ['속가', '객경', '고용'].includes(m.kind) || m.disc === '속가제자') return [];
  const f = facDef(m.fid); if (!f || !['sect', 'clan', 'demon'].includes(f.lad)) return [];
  return P.arts.filter(a => a.def.f === m.fid && (gIdx(a.def.g) >= 3 || (a.def.tg || []).some(t => t === '독문' || t === '비전')));
}
function turnApostate(P, old, why) {
  P.flags.apostate = { fid: old.id, y: P.year }; repAdd(P, old.id, -60); if (LIFE.TI) LIFE.TI.fallout(P, 'apostate', old.id);
  say(P, `${J(old.n, '을를')} 등졌다. ${old.n}에서는 이제 나를 배신자라 부른다. ${why}`, 'big'); P.events.push(`${P.age}세에 ${J(old.n, '을를')} 등졌다`);
  const hunter = makeNpc(P, `${old.n}의 추격자`, [0, 1], { band: [Math.max(1, P.realm - 1), Math.min(7, P.realm + 1)] }); hunter.org = old.n; hunter.fid = old.id;
  addHook(P, { k: '사문의 추격', n: hunter, due: P.year + 1 + Math.floor(P.R() * 2), why: `${J(old.n, '을를')} 등진 일`, u: { fid: old.id } });
  P.member = null; P.flags.ronin = true;
}
// true면 사문을 나왔다(세력을 세울 수 있다). false면 남았다
function* leaveGate(P, what) {
  const held = sectArtsHeld(P); if (!P.member) return true;
  const f = facDef(P.member.fid);
  // 2026-12-09 사용자: 마도의 대세력(천마신교 같은 신교)에 몸담은 자는 무공을 지녔든 아니든 제 발로 나가 세력을 세울 수 없다. 교를 등지는 길은 탈주와 칼뿐이고, 그 뒤로는 쫓긴다
  const cult = f && f.lad === 'demon' && (f.id === 'demon' || (f.prestige || 1) >= 2) && (!['고용', '객경'].includes(P.member.kind) || P.member.born); /* 교도의 집에서 난 아이도 교를 그냥 나가지 못한다(2026-12-16 QA: 「사부는 붙잡지 않았다」 하고 나왔다) */
  if (!held.length && !cult) return true;
  const head = (P.world && P.world.F && P.world.F[f.id] && P.world.F[f.id].leader) || null, headName = head && head.name ? head.name : cult ? `${f.n}의 교주` : `${f.n}의 장문인`;
  const names = held.length ? held.slice(0, 2).map(a => `「${a.def.n}」`).join('·') : '교의 무공';
  const text = cult ? `${what} 아뢰었다. ${J(headName, '은는')} 웃지도 않았다. "교에 들 때 피로 맹세했다. 교를 나가는 문은 없다. 등지는 자는 교의 적이고, 교의 적은 끝까지 쫓는다." 형당의 장로들이 문 양쪽에 섰다.`
    : `${what} 아뢰었다. ${J(headName, '은는')} 한참 말이 없다가 고개를 저었다. "${names}${J(held[0].def.n, '을를').slice(-1)} 몸에 담고 나가겠다는 말이냐. 문파의 무공은 문파 밖으로 나가지 않는다." 집법당 문이 열려 있었다.`;
  const strong = P.realm >= 6 || (head && head.realm != null && P.realm > head.realm);
  const opts = [['뜻을 접고 물러선다', cult ? '교에 남는다' : '사문에 남는다'], ['무공을 스스로 거두고 떠난다', /* 대응 층(repertoire exitOf)이 「…나간다」를 물러서는 길로 읽어 장로와 싸우게 하던 것(2026-12-22). 물러서는 길은 맨 앞 하나뿐이다 */ cult ? '마공을 거꾸로 돌려 흩는다. 단전이 상하고 경지가 내려앉는다. 그래도 교는 배교자로 본다' : `${names}를 버린다. 단전이 상하고 경지가 내려앉는다`],
    [cult ? '밤에 몰래 총단 담을 넘는다' : '밤에 몰래 산문을 넘는다', '탈주다. 배신자가 되고 추격자가 온다'], ['막아서는 장로들을 꺾고 길을 뚫는다', strong ? '내 손이 장로들보다 무겁다. 그래도 배신자가 된다' : '집법 장로들과 싸운다. 지면 무공을 빼앗긴다']];
  const ch = P.auto ? 0 : yield { ask: cult ? '교를 등지려면' : '사문을 나가려면', text, options: opts };
  say(P, text, 'act', P.month); say(P, `▸ ${opts[ch][0]}`, 'pick');
  if (ch === 0) { say(P, `뜻을 접었다. ${J(headName, '이가')} 돌아서며 ${cult ? '"그 말은 오늘 처음이자 마지막이다." 그 한마디뿐이었다. 형당 장로들이 문 앞에서 비켜섰다' : '"잘 생각했다"고만 했다'}.`, 'muted', P.month); return false; }
  if (ch === 1) {
    for (const a of held) P.arts.splice(P.arts.indexOf(a), 1);
    const was = P.realm; P.realm = Math.max(0, P.realm - 1); P.stage = 0; P.qi = Math.floor((P.qi || 0) * 0.5); hurtMe(P, 2, { kind: '내상', why: '사문의 무공을 스스로 거두다' });
    say(P, `집법당 앞에서 ${names}의 구결을 거꾸로 돌려 기운을 흩었다. 피를 한 사발 토했다. 장로들이 말없이 길을 비켰다. 사문의 무공 없이 산문을 나섰다.`, 'big', P.month); realmFell(P, was, '무공을 스스로 흩어');
    if (cult) { const arts = P.arts.filter(a => isDemonArt(a.def)); for (const a of arts) P.arts.splice(P.arts.indexOf(a), 1); turnApostate(P, f, '마공을 흩고 나갔어도 교는 배교자를 잊지 않는다.'); addAch(P, '자폐무공'); P.events.push(`${P.age}세에 마공을 흩고 ${J(f.n, '을를')} 등졌다`); return true; }
    repAdd(P, f.id, -10); P.member = null; P.flags.ronin = true; addAch(P, '자폐무공'); P.events.push(`${P.age}세에 사문의 무공을 거두고 ${J(f.n, '을를')} 나왔다`);
    return true;
  }
  if (ch === 2) {
    say(P, `달 없는 밤에 ${names}의 구결만 품고 담을 넘었다. 산문 아래 돌계단을 다 내려와서야 숨을 쉬었다.`, 'big', P.month);
    turnApostate(P, f, '사문의 무공을 들고 달아난 자를 그냥 두지 않을 것이다.'); moveTo(P, nearPlace(P, 80));
    return true;
  }
  const el = makeNpc(P, `${f.n}의 집법장로`, [0, 1], { band: [Math.max(3, Math.min(7, (head && head.realm) || P.realm) - 1), Math.min(7, Math.max(4, (head && head.realm) || P.realm))], martial: true }); el.org = f.n; el.fid = f.id;
  const r = yield* fight(P, el, { title: '산문을 뚫고', lethal: false, noGap: true });
  if (!P.alive) return false;
  if (r.win) { say(P, `${J(el.name, '이가')} 무릎을 꿇었다. 뒤에 선 장로들이 칼을 내렸다. 아무도 나를 붙잡지 못했다.`, 'big', P.month); turnApostate(P, f, '장로들을 꺾고 나간 일은 강호에 금세 퍼질 것이다.'); addFame(P, 300); return true; }
  // 교를 뚫고 나가려다 진 교도는 내쫓기지 않는다. 형당에 끌려가 벌을 받고 교에 남는다(교를 나가는 문은 없다)
  if (cult && !held.length) { hurtMe(P, 3, { kind: '내상', why: '형당 장로에게 꺾이다' }); P.merit = Math.max(0, (P.merit || 0) - 30); say(P, `${J(el.name, '이가')} 내 어깨를 짚어 무릎을 꿇렸다. 형당 지하에 석 달을 갇혔다. 풀려나던 날 장로가 말했다. "한 번은 피로 갚았다. 두 번은 없다."`, 'ng', P.month); return false; }
  for (const a of held) P.arts.splice(P.arts.indexOf(a), 1);
  const was = P.realm; P.realm = Math.max(0, P.realm - 1); P.stage = 0; P.qi = Math.floor((P.qi || 0) * 0.5); hurtMe(P, 3, { kind: '내상', why: '집법장로에게 무공을 빼앗기다' });
  say(P, `${J(el.name, '이가')} 내 단전 위를 짚었다. 기운이 흩어졌다. ${names}${held.length ? J(held[0].def.n, '은는').slice(-1) : '은'} 이제 내 몸에 없다. 산문 밖으로 내던져졌다.`, 'ng', P.month); realmFell(P, was, '무공을 빼앗겨');
  expel(P, '사문의 무공을 들고 나가려다 집법당에 붙잡혀'); return false;
}
/* 경지가 내려가는 길은 무공을 흩거나 빼앗기는 일뿐이다. 그때는 호칭이 바뀐 것을 글로 분명히 남긴다(2026-12-16 사용자: 경지 하락이 말없이 보였다) */
function realmFell(P, was, how) { if (P.realm >= was) return; const t = `${how} 경지가 ${REALMS[was]}에서 ${J(REALMS[P.realm], '으로')} 내려앉았다. 다시 쌓아 올려야 한다.`; say(P, t, 'ng', P.month); P.events.push(`${P.age}세에 ${t.split(' 다시')[0]}`); }
LIFE.leaveGate = leaveGate; LIFE.sectArtsHeld = sectArtsHeld;
// 세력을 세운다(행동 '문파를 세운다'와 사건의 found: 효과가 같이 쓴다)
function foundForce(P, kind, name) {
  const nameless = P.realm < 3 && stageOf(Math.max(P.fame, P.infamy)) < 1;
  const men = Math.max(nameless ? 2 : 5, Math.round((P.men || 0) + (stageOf(P.fame) * 10)));
  if (nameless && (P.men || 0) < 5) say(P, '이름 없는 자의 현판이라 사람이 잘 모이지 않았다. 돈을 보고 온 몇이 전부였다.', 'act', P.month);
  P.force = { name, kind, home: P.place, men, avg: Math.max(1, P.realm - 2), since: P.year };
  P.men = 0;
  if (P.member) { say(P, `${J(facDef(P.member.fid).n, '을를')} 나왔다.`, 'act', P.month); P.member = null; }
  say(P, `<b>${name}</b>${J(name, '을를').slice(-1)} 세웠다. ${atText(P)}에 ${['산채', '방회', '살막'].includes(kind) ? '깃발이 올랐다' : kind === '상단' ? '간판이 걸렸다' : '현판이 걸렸다'}. 따르는 사람 ${menWord(men)}.`, 'act', P.month);
  P.events.push(`${P.age}세에 ${J(name, '을를')} 세웠다`);
  addAch(P, kind === '문파' ? '개파' : '세력을 세우다');
  if (LIFE.ARC) LIFE.ARC.onFound(P); // 33단계: 제 깃발을 세우면 남의 문파를 잇는 길은 닫힌다
  if (P.world && G.WORLDSIM.addFaction) { const t = kind === '교단' ? '마' : kind === '산채' ? '사' : kind === '상단' ? '중' : P.align < -20 ? '사' : '정'; P.force.wid = G.WORLDSIM.addFaction(P.world, { n: name, t, at: P.place, prestige: 1, size: men }, P.year); }
  P.force.biz = [((G.FORCE_BIZ || {})[kind] || [{}])[0].id].filter(Boolean);
  P.force.mood = 60;
  // 신교를 등진 자가 세운 깃발은 신교가 꺾으러 온다(engine/forcerun.js cultHunt)
  { const ap = P.flags.apostate && facDef(P.flags.apostate.fid); if (ap && ap.lad === 'demon') { P.force.huntedBy = ap.id; say(P, `${J(ap.n, '은는')} 교를 등진 자가 깃발을 올렸다는 말을 곧 들을 것이다.`, 'ng', P.month); } }
  P.plan = '세력 운영';
}
function* doAction(P, id) {
  if (LIFE.STA && String(id).startsWith('toxicology')) { yield* LIFE.STA.manage(P,id); return; }
  const sayA = t => say(P, t, 'act', P.month);
  if(LIFE.CONT&&!LIFE.CONT.canDepart(P)&&['travel','escort','mercenary','raid','explore'].includes(id)){sayA(P.hurt>=2?'장거리 길을 나서기에는 상처가 깊다. 먼저 치료와 가벼운 수련에 힘쓰기로 했다.':'지금 맡은 자리에서 마음대로 길을 떠날 수 없다.');return;}
  const action = LIFE.actions(P).find(a => a.id === id);
  if (!action || !action.ok) { sayA(action && action.why || '지금은 할 수 없는 일이다.'); return; }
  if (id === 'shop') { yield* doShop(P); return; }
  if (id === 'master') { yield* seekMaster(P); return; }
  if (id === 'askmaster') { yield* askMaster(P); return; }
  if (id === 'travel') {
    // 20단계 1: 갈 까닭이 있는 곳부터 보인다(고향·사문·아는 사람·소문). 옵션 설명은 지리 설명이 아니라 그곳에 가는 까닭
    const l = LIFE.E ? LIFE.E.travelChoices(P) : placesInRange(P, ['성', '진', '산', '관문', '새외', '섬']).sort(() => P.R() - 0.5).slice(0, 5).map(([pid, p]) => [pid, p.note || '']);
    if (!l.length) return;
    const ch = yield { ask: '떠날 곳', text: `어디로 갈까? (활동 범위: ${RANGE_NAME[rangeLevel(P)]})`, options: l.map(([pid, why]) => [atText({ place: pid }), why]).concat([['그만둔다', '']]) };
    if (ch < l.length) { moveTo(P, l[ch][0]); sayA(`${l[ch][1] ? l[ch][1] + ' — ' : ''}${J(atText(P), '으로')} 떠났다.`); P.era = eraOf(P); for (const x of P.era.local) say(P, x + '.', 'world', P.month); if (LIFE.E) LIFE.E.arrive(P); }
  } else if (id === 'found' || id === 'found2') {
    const kinds = id === 'found' ? (P.align <= -40 ? ['문파', '교단'] : ['문파']) : P.align < -10 ? ['산채', '방회'] : P.career === 'merchant' || P.rung >= 3 ? ['상단', '방회'] : ['방회', '산채'];
    const kind = kinds.length > 1 ? kinds[yield { ask: '세력의 종류', text: '어떤 세력을 세우는가?', options: kinds.map(k => [k, '']) }] : kinds[0];
    const form = LIFE.ORG ? yield* LIFE.ORG.pickForm(P, kind) : null; // 26단계: 체제를 고른다(아는 세력의 체제를 본뜰 수도 있다)
    const names = forceName(P, kind);
    const ni = yield { ask: '세력의 이름', input: true, text: `${atText(P)}에 ${J(kind, '을를')} 세운다. 이름을 짓는다.`, options: names.map(n => [n, '']) };
    const name = typeof ni === 'string' && ni.trim() ? ni.trim().slice(0, 12) : names[ni | 0];
    if (typeof ni === 'string' && ni.trim()) addAch(P, '이름을 짓다');
    if (P.member && !(yield* leaveGate(P, `${J(name, '을를')} 세우러 산문을 나가겠다고`))) return;
    P.wealth -= (id === 'found' ? 1000 : 300) * (P.opts.founder ? 0.5 : 1);
    foundForce(P, kind, name);
    if (form && P.force) { P.force.form = form.form; P.force.model = form.model || null; say(P, `${name}${J(name, '은는').slice(-1)} ${form.model ? facDef(form.model).n + '의 체제를 본떠 ' : G.ORG_FORMS[form.form].n + '의 틀로 '}꾸린다.`, 'act', P.month); }
  } else if (id === 'create') {
    // 무엇에서 출발할지 고른다(T27, 2026-12-08): 손에 익은 주무공(꼴이 잘 잡힌다) · 다른 갈래의 무공을 엮는다(어렵지만 엮은 무공은 처음부터 손에 익다) · 배운 것을 내려놓고 처음부터(가장 어렵지만 한 단 높이 지을 수 있고, 붙든 이치가 무공의 결이 된다)
    const m = mainArt(P), cap = Math.max(0, P.realm - 2), gi0 = Math.min(5, gIdx(m.def.g) + 1, cap);
    const mate = P.arts.filter(x => x !== m && !x.lock && s12(x) >= 6 && x.def.k !== m.def.k && x.def.k !== '심법' && (x.def.roles || [x.def.role]).some(r0 => r0 === '공격' || r0 === '경신')).sort((x, y) => gIdx(y.def.g) - gIdx(x.def.g) || s12(y) - s12(x))[0];
    const cOpts = [[`「${m.def.n}」에서 출발한다`, '익숙한 바탕이라 꼴이 잘 잡힐 것 같다', 'fore']];
    if (mate) cOpts.push([`「${m.def.n}」에 「${mate.def.n}」${J(mate.def.n, '을를').slice(-1)} 엮는다`, '꼴이 잡히기는 더 어렵다. 엮이면 처음부터 손에 익은 무공이 될 것 같다', 'fore']);
    cOpts.push(['배운 것을 내려놓고 처음부터 짓는다', '가장 어렵다. 어느 문파의 흔적도 없는, 한 단 높은 무공이 될 수도 있다', 'fore']);
    const cText = `한 해 동안 문을 걸어 잠그기로 했다. 무엇을 바탕으로 지을 것인가. 손에 가장 익은 것은 「${m.def.n}」${J(m.def.n, '이다').slice(String(m.def.n).length)}.${mate ? ` 「${mate.def.n}」의 몸놀림도 몸에 배어 있다.` : ''}`;
    const cc = P.auto ? 0 : yield { ask: '무공의 바탕', text: cText, options: cOpts };
    const cPick = (cOpts[cc] || cOpts[0])[0], way = /엮는다/.test(cPick) ? 'mix' : /처음부터/.test(cPick) ? 'zero' : 'base';
    if (!P.auto) { sayA(cText); say(P, `▸ ${cPick}`, 'pick', P.month); }
    const gi = way === 'zero' ? Math.min(5, gi0 + 1, cap + 1) : gi0;
    if (P.auto) sayA('한 해 동안 문을 걸어 잠그고 자신의 무공을 짓기 시작했다.'); else if (way === 'zero') sayA('책을 모두 덮고 빈 종이부터 펼쳤다.');
    P.flags.createYear = P.year;
    // 오성이 높을수록 무공의 꼴이 잘 잡힌다. 천품이면 경지가 낮아도 지을 수 있다
    const r = check(P, '이해', 60 + gi * 8 + Math.max(0, 3 - P.realm) * 10 + (way === 'base' ? -5 : way === 'mix' ? 6 : 18), P.enl * 5 + Math.max(0, (P.apt.오성 ?? 50) - 75));
    if (r.ok) {
      const E = G.EPITHET, syl = ['청', '운', '천', '무', '현', '비', '혈', '설', '광', '태', '일', '귀'];
      const nm = (P.epithet ? P.epithet.slice(0, 2) : pk(P, syl) + pk(P, syl)) + (m.def.k === '검' ? '검법' : m.def.k === '도' ? '도법' : m.def.k === '심법' ? '신공' : (/법$/.test(m.def.k) ? m.def.k : m.def.k + '법'));
      const gg = r.crit ? Math.min(5, gi + 1) : gi, def = Object.assign({}, m.def, { n: nm, g: GRADES[gg], f: 'own', o: 'own', nx: null, uq: null, tech: TECH[gg], from: way === 'mix' ? [m.def.n, mate.def.n] : way === 'base' ? [m.def.n] : [] });
      const HOLD_MY = { 쾌: '쾌', 중: '중', 변: '변', 수: '유', 독: '변' };
      if (way === 'mix') def.my = [...new Set([...(m.def.my || []), ...(mate.def.my || [])])].slice(0, 3);
      if (way === 'zero') { def.my = [HOLD_MY[P.flags.holdK] || (m.def.my || ['강'])[0]]; def.yy = heartArt(P) ? heartArt(P).def.yy : null; def.eff = null; def.sty = null; }
      // 별호에서 이름을 따므로 두 번째 창안은 같은 이름이 된다: 전에 지은 무공을 고쳐 짓는다(예전엔 learn이 조용히 빠져 업적·명성만 붙었다)
      const prev = P.arts.find(x => x.def.n === nm);
      if (prev && gIdx(prev.def.g) >= gg) sayA(`다 짓고 보니 전에 지은 「${nm}」에서 한 걸음도 나아가지 못했다. 한 해가 헛되이 갔다.`);
      else {
        if (prev) { prev.def = Object.assign({}, prev.def, { g: GRADES[gg], tech: TECH[gg] }); prev.sung *= 0.6; prev.lock = null; say(P, `전에 지은 「${nm}」${J(nm, '을를').slice(-1)} 처음부터 다시 다듬었다. 이제 ${GRADES[gg]}의 무공이다. 고친 초식이 손에 붙으려면 다시 익혀야 한다.`, 'art'); }
        else {
          say(P, way === 'zero' ? `빈 종이에 처음 그린 것은 초식이 아니라 ${P.flags.holdK ? `오래 붙들어 온 ${({ 쾌: '빠름', 중: '무거움', 변: '변화', 수: '지킴', 독: '읽기' })[P.flags.holdK]}의 이치였다` : '내가 싸워 온 방식이었다'}. 초식은 그 위에 하나씩 얹었다. 어느 사문의 흔적도 남지 않았다.` : way === 'mix' ? `「${m.def.n}」의 초식 사이사이에 「${mate.def.n}」의 움직임을 끼워 넣었다. 처음에는 서로 밀어냈다. 겨울이 지나자 두 무공의 이음매가 보이지 않게 되었다.` : `「${m.def.n}」의 초식을 하나씩 뜯어 내 몸에 맞게 다시 맞췄다. 버릴 것은 버리고 남긴 것은 더 깊이 팠다.`, 'art', P.month);
          const na = learn(P, def, way === 'mix' ? `「${m.def.n}」${J(m.def.n, '과와').slice(-1)} 「${mate.def.n}」${J(mate.def.n, '을를').slice(-1)} 엮어 스스로 지었다` : way === 'base' ? `「${m.def.n}」에서 출발해 스스로 지었다` : '처음부터 스스로 지어 익히기 시작했다');
          if (na && way === 'mix') na.sung = Math.max(na.sung, artMax(def) * 0.35);
        }
        P.created = (P.created || []).concat(nm); addAch(P, '무공 창안'); P.events.push(`${P.age}세에 「${nm}」${J(nm, '을를').slice(-1)} ${prev ? '고쳐 지었다' : '창안했다'}`);
        addFame(P, 1000 * (gi + 1));
      }
    } else sayA('무공의 꼴이 잡히지 않았다. 한 해가 헛되이 갔다.');
    P.trigger = 1;
  } else if (id === 'manual') {
    yield* buyManual(P); return;
    const tiers = [['삼류 비급', 0, 50], ['이류 비급', 1, 200], ['일류 비급', 2, 1000], ['상승 비급', 3, 5000]].filter(t => t[2] <= P.wealth);
    const ch = yield { ask: '흑점', text: '흑점 주인이 비급 몇 권을 늘어놓는다.', options: tiers.map(t => [t[0], `${money(t[2])}`]).concat([['그만둔다', '']]) };
    if (ch < tiers.length) { P.wealth -= tiers[ch][2]; if (check(P, '학식', 45 + tiers[ch][1] * 8).ok) giveArt(P, GRADES[tiers[ch][1]], null, '흑점에서 산 비급으로 익히기 시작했다'); else sayA('산 비급이 가짜였다. 아니면 해독하지 못했다.'); }
  } else if (id === 'champion') {
    P.flags.champY = P.year;
    const n = makeNpc(P, '천하제일인', [0, 1], { band: [6, 7], keep: true }); n.realm = Math.max(7, n.realm); n.stage = Math.max(1, n.stage); n.g = Math.max(n.g, 4); n.sung = 12; n.real = Math.max(n.real, 800); if (!n.epithet) n.epithet = pk(P, ['무적', '검성', '권왕', '도존', '천외']) + pk(P, ['신군', '대협', '노조', '존자']);
    meet(P, n); n.intel = true;
    sayA(`당대 천하제일인이라 불리는 「${n.epithet}」 ${n.name}에게 결투장을 보냈다. 소문이 먼저 강호를 돌았다.`);
    const r = yield* fightAsk(P, n, '천하제일인과의 결투', { forced: true });
    if (!P.alive) return;
    if (r.win) { P.flags.tianxiaWin = true; addFame(P, 5000000); addAch(P, '천하제일인'); sayA(`「${n.epithet}」 ${J(n.name, '이가')} 칼을 거두고 고개를 숙였다. 오늘부터 천하제일인은 ${J(P.name, '이다')}.`); P.events.push(`${P.age}세에 ${J(n.name, '을를')} 꺾고 천하제일인이 되었다`); }
    else if (!r.retreat) { addFame(P, -100000); sayA(`${J(n.name, '은는')} 아직 넘을 수 없는 벽이었다. 다섯 해 뒤를 기약했다.`); }
  } else if (id === 'dojo') {
    // 14단계 2-5: 동네 무관의 관주는 이류, 성의 큰 무관이라야 일류다. 일류부터는 문파·세가의 당주급과 겨룬다
    const pt = (G.PLACES2[P.place] || {}).t;
    P.flags.dojoY = P.year;
    const hs = P.realm >= 3 ? dojoHosts(P) : [], host = hs.length ? pk(P, hs) : null;
    if (host) (P.flags.dojoHosts = P.flags.dojoHosts || []).push(host.id); else (P.flags.dojoAt = P.flags.dojoAt || {})[P.place] = P.year;
    if (host) {
      const n = makeNpc(P, `${host.n}의 ${host.lad === 'clan' ? '무사대주' : '당주'}`, [0, 1], { band: [3, Math.min(5, 3 + (host.prestige || 1) - 1)] }); n.fid = host.id; n.org = host.n;
      const r = yield* fightAsk(P, n, '비무 청하기', { spar: true });
      if (r.win) { addFame(P, 400 * (host.prestige || 1)); repAdd(P, host.id, -5); addAch(P, '도장 깨기'); if ((host.prestige || 0) >= 3 && !P.flags.bigDojo) P.flags.bigDojo = { y: P.year, n: host.n, fid: host.id }; /* 이름난 문파의 문 앞에서 이긴 일: 천하제일 시나리오의 계기(engine/endarcs.js) */ sayA(`${host.n}의 문 앞에서 이름을 얻었다. ${host.n}의 체면은 상했다.`); } else if (!r.retreat) { addFame(P, -50); repAdd(P, host.id, 3); }
    } else {
      const lm = localsOf(P).find(x => x.alive && x.kind === '무관');
      const n = lm ? leadOf(P, lm) : makeNpc(P, '무관 관주', [0, 1], { band: pt === '성' ? [1, 3] : [1, 2] });
      if (lm) { localIntro(P, lm); meet(P, n); sayA(`${placeLabel(lm.at)}의 ${lm.n}에 비무를 청했다.`); }
      const r = yield* fightAsk(P, n, '도장 깨기', { spar: true });
      if (r.win) { addFame(P, 150); addAch(P, '도장 깨기'); sayA(`${atText(P)}의 무관 현판을 떼어 냈다.`); } else if (!r.retreat) addFame(P, -30);
    }
  } else if (id === 'disciple') {
    const k = P.realm >= 4 || P.force ? 3 : 2, cands = [];
    for (let i = 0; i < k; i++) { const c = makeNpc(P, '제자 지망생', [-9, -9]); c.realm = 0; fleshOut(P, c); c.age = 10 + Math.floor(P.R() * 8); cands.push(c); }
    const visit=P.flags.apprenticeVisit,disciples=P.bonds.filter(n=>n.alive&&n.rels.includes('제자')).length;P.flags.apprenticeVisit={year:P.year,accepted:false};
    const n = yield* pickCand(P, '제자 지망생', `${visit?(P.year-visit.year<=0?'올해 ':P.year-visit.year===1?'지난해에 ':yearsWord(P.year-visit.year)+' 전에 ')+(visit.accepted?'새 제자를 들인':'제자를 들이지 않은')+' 뒤로 다시 배움을 청하는 이들이 왔다. ':''}${disciples?'지금 가르치는 제자가 '+nativeN(disciples)+' 명이다. 기존 제자에게 쓸 시간을 남길 수 있는지도 살폈다. ':''}제자가 되겠다는 아이 ${J(k === 3 ? '셋' : '둘', '이가')} 찾아왔다. 누구를 들일까.`, cands);
    if (!n) { sayA('이번에는 아무도 들이지 않았다.'); return; }
    if (P.realm < 2 && !P.force && !check(P, '풍모', 50).ok) { sayA(`${J(n.name, '을를')} 제자로 들이려 했지만, ${n.name}의 부모가 이름 없는 스승에게 아이를 맡길 수 없다며 데려갔다.`); return; }
    P.flags.apprenticeVisit.accepted=true;meet(P, n, '제자'); relHook(P, n, '제자'); sayA(`${J(n.name, '을를')} 제자로 들였다.`);
  } else if (id === 'seclude') {
    P.flags.hidden = !P.flags.hidden; sayA(P.flags.hidden ? '산으로 들어가 은거했다.' : '세상으로 돌아왔다.'); if (P.flags.hidden) { P.plan = '폐관'; addAch(P, '은거'); }
  } else if (id === 'intel') {
    const c = contactOf(P, 'info'), fee = Math.min(c.fee, Math.max(5, Math.floor(P.wealth * 0.3)));
    if (!pay(P, fee)) return;
    { const seen = P.flags.intelSeen || (P.flags.intelSeen = {}); sayA(seen[c.t] ? pk(P, [`${c.name}에게 다시 값을 치르고 소문을 들었다.`, `${J(c.name, '이가')} 요즘 도는 말을 추려 주었다.`, `늘 만나던 자리에서 ${c.name}의 말을 들었다.`]) : [`하오문 꼬마에게 엽전 꾸러미를 쥐여 주었다. 아이는 저잣거리에서 주워들은 말을 늘어놓았다.`, `객잔 뒷방에서 ${J(c.name, '을를')} 만났다. 은자를 세어 본 뒤에야 입을 열었다.`, `${J(c.name, '이가')} 찻집 이층 방을 비워 두고 기다렸다. "무엇이 궁금하십니까. 값은 나중에 치르셔도 됩니다."`, `${c.name}의 사람이 묵는 곳까지 찾아와 모셔 갔다. 분타 안채에 차가 차려져 있었다. "직접 오시게 할 수는 없지요."`, `하오문 총타에서 사람이 왔다. ${J(c.name, '이가')} 손수 쓴 서찰에 원하는 것을 적어 보내 달라고만 적혀 있었다.`][c.t]); seen[c.t] = 1; }
    yield* applyFx(P, ['rumor:any']);
    { const b = facDef(placeBacker(P)); if (b && P.R() < [0.2, 0.5, 0.8, 1, 1][c.t] && !(P.knownBackers || []).includes(b.id)) { P.knownBackers = (P.knownBackers || []).concat(b.id); sayA(c.t >= 2 ? `${J(c.name, '이가')} 목소리를 낮췄다. "이 고을 흑도의 돈줄은 ${b.n}에서 나옵니다. 누가 오가는지도 적어 드리지요."` : `이 고을 흑도 뒤에 ${J(b.n, '이가')} 있다는 말을 들었다.`); } }
    if (c.t >= 3 && P.R() < 0.5) { const rv = rivalOf(P); if (rv) sayA(`${J(c.name, '이가')} 덧붙였다. "${rv.n} 쪽이 요즘 사람을 모읍니다. 누구를 겨냥하는지는 값을 더 치르셔야 압니다."`); }
    addAch(P, '정보는 힘');
  } else if (id === 'dish') {
    const r = check(P, '정교', 55, ((P.skill.cook || 0) - 300) / 20);
    const food = ['동파육', '팔보오리', '용정새우', '마파두부', '불도장', '사자머리', '취계', '홍소육', '만두', '양고기탕'], adj = ['옥', '금', '비취', '천향', '홍', '설', '무림'];
    if (r.ok) { const nm = pk(P, adj) + pk(P, food); P.dishes = (P.dishes || []).concat(nm); addFame(P, r.crit ? 3000 : 200); P.skill.cook = Math.min(1000, (P.skill.cook || 0) + 30); sayA(`새 요리 「${nm}」${J(nm, '을를').slice(String(nm).length)} 내놓았다. ${r.crit ? '고을이 들썩였다.' : '손님들이 찾기 시작했다.'}`); addAch(P, '새 요리'); }
    else sayA('새 요리를 내놓았지만 손님들 반응이 시큰둥했다.');
  } else if (['branch', 'caravan', 'land'].includes(id)) {
    const cost = { branch: 300, caravan: 200, land: 150 }[id] * (1 + (P.biz || 0));
    P.wealth -= cost; P.biz = (P.biz || 0) + 1;
    sayA({ branch: `${atText({ place: nearPlace(P, 70) })}에 분점을 냈다. 가게가 ${P.biz + 1}곳이 되었다.`, caravan: `상단을 하나 더 꾸렸다. 상단이 ${P.biz}개다.`, land: `${J(P.career === 'farm' ? '땅' : '배', '을를')} 늘렸다.` }[id]);
    addAch(P, { branch: '분점', caravan: '상단주', land: '땅부자' }[id]);
  } else if (id === 'trade') {
    const l = placesInRange(P, ['성']); const to = l.length ? pk(P, l)[0] : P.place;
    const r = check(P, '지략', 55, P.rung * 5);
    if (P.R() < 0.25 + P.era.dz.bandit * 0.3) { const n = makeNpc(P, '녹림 산적 두목', [0, 1]); n.men = 10 + Math.floor(P.R() * 30); n.org = P.era.banditF; say(P, `${J(atText({ place: to }), '으로')} 가는 길에 산적이 길을 막았다.`, 'big', P.month); const f = yield* fightAsk(P, n, '교역길의 산적', { lethal: true }); if (!f.win) { P.wealth *= 0.6; return; } }
    const tg = LIFE.SOC ? LIFE.SOC.tradeGood(P, to) : { good: null, k: 1 }; // 특산: 본고장에서 0.7배에 사서 다른 곳에 1.3배로 판다
    P.wealth *= r.ok ? 1 + (0.25 + (r.crit ? 0.5 : 0)) * (tg.good ? (tg.native ? 0.3 : 1.4) : 1) : 0.9; sayA(`${tg.good ? `${J(tg.good, '을를')} 싣고 ` : ''}${atText({ place: to })}까지 교역을 다녀왔다. ${r.ok ? (tg.good && tg.native ? '그곳에도 나는 물건이라 이문이 박했다.' : tg.good ? '그곳에서는 귀한 물건이라 값을 곱절 가까이 받았다.' : '이문이 컸다.') : '손해를 봤다.'}`);
  } else if (id === 'forge') {
    const r = check(P, '정교', 65, ((P.skill.smith || 0) - 400) / 15);
    const nm = pk(P, ['청', '자', '백', '현', '용', '봉', '추', '운']) + pk(P, ['광', '천', '령', '혈', '하', '성']) + pk(P, ['검', '도', '창']);
    if (r.ok) { const lv = r.crit ? 2 : 1; P.forged = (P.forged || []).concat(nm); addFame(P, r.crit ? 20000 : 500); sayA(`「${nm}」${J(nm, '을를').slice(String(nm).length)} 벼려 냈다. ${['', '명병이다.', '보검이다! 무인들이 찾아오기 시작했다.'][lv]}`); if (lv > P.weapon) P.weapon = lv; addAch(P, '명검을 벼리다'); }
    else sayA('쇠가 뜻대로 따라 주지 않았다.');
  } else if (id === 'visit') {
    const r = check(P, '학식', 55); addFame(P, r.ok ? 150 : 20); P.skill.doctor = Math.min(1000, (P.skill.doctor || 0) + 20); sayA(r.ok ? '먼 마을까지 왕진을 다녀왔다. 살려 낸 사람이 많았다.' : '왕진을 다녀왔다.');
  } else if (id === 'exam') {
    const c = careerDef('scholar'), fr = careerFrame(c), next = P.rung + 1;
    const r = check(P, '학식', fr.dc[next] - 40, ((P.skill.scholar || 0) - fr.th[next]) / 8);
    sayA(`${['', '원시', '향시', '회시와 전시'][next]}에 응시했다.`);
    if (r.ok) { P.rung = next; P.flags.rung_scholar = next; say(P, `급제했다: <b>${c.lad[next]}</b>.`, 'big', P.month); if (next === 3) { addFame(P, 200000); addAch(P, '장원급제'); } }
    else { say(P, pk(P, ['낙방했다.', '방이 붙은 담벼락 앞에서 끝까지 이름을 찾았다. 없었다.', '답안을 낸 뒤에야 틀린 대목이 떠올랐다. 낙방이었다.']), 'ng', P.month); P.flags.examFail = (P.flags.examFail || 0) + 1; if (P.flags.examFail >= 3) gainTrait(P, '낙방 거사', '과거에 세 번 떨어졌다.'); }
  } else if (id === 'deep') { const want = P.R() < 0.5 ? 'c_herb_old' : 'c_hunter_beast', t = G.LIFEBOOK.find(x => x.id === want); yield* runTpl(P, t, P.month); }
  else if (id === 'heist') { const t = G.LIFEBOOK.find(x => x.id === 'c_thief_big'); yield* runTpl(P, t, P.month); }
  else if (id === 'site') { const t = G.LIFEBOOK.find(x => x.id === 'c_geo_tomb'); yield* runTpl(P, t, P.month); }
  else if (id === 'rite') { const ids = P.career === 'fangshi' ? ['sp_f_exorcise', 'sp_f_haunt'] : ['sp_m_neok', 'sp_m_jinogi'], last = P.flags.riteLast, pickId = ids.find(x => x !== last) || ids[0]; P.flags.riteLast = pickId; const t = (G.SPIRITBOOK || []).find(x => x.id === pickId); if (t) yield* runTpl(P, t, P.month); }
}

// ---------- 내 세력의 한 해 ----------
function forceYear(P) {
  const f = P.force; if (!f) return;
  // 주인의 그릇만큼만 자란다(9-39): 경지·명성·규모로 정한 상한에 가까워질수록 더디다
  const cap = 10 + P.realm * P.realm * 8 + Math.max(stageOf(P.fame), stageOf(P.infamy)) * 60 + (P.force.posts || []).length * 6;
  f.cap = cap;
  // 2026-12-09 사용자: 크든 작든 10~20명씩 걸어 들어온다. 들고 나는 사람을 갈래별로(입문·찾아옴 / 떠남·죽음), 크기·이름·영역·곳간·사기에 맞춰 센다(engine/forcerun.js)
  if (LIFE.FR) LIFE.FR.growth(P);
  else { const grow = Math.round(f.men * (0.04 + stageOf(P.fame) * 0.02) * Math.max(-0.3, 1 - f.men / cap) + (P.R() < 0.5 && f.men < cap ? 1 : 0)); f.men = Math.max(3, f.men + grow); }
  if (!LIFE.FR && f.men > cap * 1.3) { const d = Math.round((f.men - cap * 1.3) * 0.5); f.men -= d; say(P, `${f.name}에서 ${menWord(d)}이 떨어져 나갔다. 주인의 그릇보다 무리가 컸다.`, "muted"); }
  f.avg = Math.min(P.realm, f.avg + (P.R() < 0.2 ? 0.2 : 0));
  if (P.world && f.wid && P.world.F[f.wid]) { const wf = P.world.F[f.wid]; wf.pow = Math.max(wf.pow, groupPow(f.avg, f.men, wuwei(P)) / 10); wf.target = Math.max(wf.target, Math.sqrt(f.men) * 10); }
  if (f.men >= 100) addAch(P, '백인을 거느리다');
  forceGrowth(P);
  if (LIFE.FR) LIFE.FR.report(P); // 한 해 보고: 직속·하위 세력·맹약·영역·곳간·사기·자리·올해의 일(2026-12-09 사용자: 세력이 어떻게 돌아가는지 안 보인다)
}

// ---------- 살림(9-37): 한 해 장부. 들어오는 돈과 나가는 돈을 한곳에서 센다 ----------
// 녹봉표: 사다리 단계별 한 해 녹봉(냥). 문파 제자는 집사 전까지 먹고 자는 것만 받는다
const STIPEND = [0, 0, 2, 4, 8, 15, 25, 40, 60, 90, 130, 200];
function economyYear(P, cnt) {
  const wIn = LIFE.TF ? LIFE.TF.mul(P, '재산 증가') : 1, wOut = LIFE.TF ? LIFE.TF.mul(P, '재산 감소') : 1; // 박복 ×0.5·재복 ×1.5, 씀씀이가 큼 ×1.2·구두쇠 ×0.8
  const led = { in: [], out: [] }, gain = (n, why) => { n = Math.round(n * wIn); if (n > 0) { P.wealth += n; led.in.push([why, n]); } }, spend = (n, why) => { n = Math.min(P.wealth, Math.round(n * wOut * 1000) / 1000); if (n > 0) { P.wealth -= n; led.out.push([why, n]); } };
  const tier = (G.WEALTH.slice().reverse().find(w => P.wealth >= w.min) || G.WEALTH[0]);
  const m = P.member, f = m && facDef(m.fid);
  // 수입
  if (P.career) { const c = careerDef(P.career), fr = careerFrame(c), e = slotEff(cnt.생업 || 0); gain(((fr.income || [])[P.rung] || 2) * (0.3 + 0.7 * e) * (LIFE.SOC ? LIFE.SOC.careerMul(P) : 1), `${c.n} 일`); } // 지역 생업 배율
  if (m && f) {
    const pres = 0.5 + (f.prestige || 1) * 0.5;
    if (m.kind === '객경') gain((30 + P.realm * 25) * pres, '객경 녹봉');
    else if (m.kind !== '속가') {
      const lad = f.lad, base = STIPEND[Math.min(STIPEND.length - 1, m.rank)] * pres;
      if (lad === 'sect' && m.rank < 4) {} // 먹고 자는 것만
      else if (lad === 'bandit') gain(base + 5 + m.rank * 4, '산채의 몫');
      else if (lad === 'gang') gain(base + 4 + m.rank * 4, '방의 몫');
      else if (lad === 'escort') gain(base + 8 + m.rank * 6, '표국 품삯');
      else if (lad === 'assassin') gain(base + 6, '살막의 몫');
      else gain(base, lad === 'clan' ? '가문의 용돈' : lad === 'guard' ? '관부 녹봉' : '직위 녹봉');
    }
  }
  for (const p of P.posts || []) { const pf = facDef(p.fid); if (pf) gain(p.k === '객경' ? (30 + P.realm * 25) * (0.5 + (pf.prestige || 1) * 0.5) / 2 : POST_PAY[p.k] || 0, `${pf.n} ${p.k} 녹봉`); }
  if (!m && !P.career && P.realm >= 1 && P.realm <= 3 && P.age >= 16) gain((3 + P.realm * 5) * (0.5 + P.R()), '품팔이·호위 잡일');
  // 24단계: 이름값. 높은 경지·큰 이름에는 가르침을 청하는 사례, 세가·상단의 예물, 일을 맡기는 값이 따른다(절정 수십 냥 → 현경 수천~만 냥)
  { const fs = Math.max(stageOf(P.fame), Math.floor(stageOf(P.infamy) * 0.7)), byRealm = [0, 0, 0, 5, 40, 250, 1500, 8000, 40000][P.realm] || 0, byFame = [0, 5, 40, 300, 2000][fs] || 0;
    const v = Math.max(byRealm, byFame) * (0.6 + 0.25 * fs) * (P.flags.tianxiaWin ? 2 : P.flags.tianxiaBout ? 1.4 : 1) * (P.flags.hidden ? 0.2 : 1);
    if (v >= 1 && P.age >= 18) gain(v * (0.7 + P.R() * 0.6), P.flags.hidden ? '숨어 사는 와중에도 찾아온 이들의 사례' : stageOf(P.infamy) > stageOf(P.fame) ? '이름을 두려워하는 이들이 바친 것' : '이름을 듣고 찾아온 이들의 예물과 사례'); }
  const pupils = P.bonds.filter(b => b.alive && b.rels.includes('제자') && !(m && f && b.org === f.n));
  if (pupils.length) gain(pupils.length * (2 + stageOf(P.fame) * 4), `제자 ${menWord(pupils.length)}의 사례`);
  if (P.biz) gain(P.biz * (P.rung + 1) * 20, '가게 수입');
  if (P.force) { const F = P.force; let all = F.men * (F.kind === '상단' ? 3 : F.kind === '산채' ? 2.2 : F.kind === '문파' ? 1.4 : 1.2) * FORCE_INCOME_MUL[forceTierOf(F)]; F.treasury = Math.round((F.treasury || 0) + all * 0.75 - F.men * 0.8); if (F.treasury < 0) { const d = Math.min(F.men - 3, Math.ceil(-F.treasury / 5)); F.men -= Math.max(0, d); F.treasury = 0; if (d > 0) say(P, `${F.name}의 곳간이 비어 ${menWord(d)}이 떠났다.`, 'ng'); } { const BZ = (G.FORCE_BIZ || {})[F.kind] || []; const bi = (F.biz || []).reduce((a, id) => a + ((BZ.find(b => b.id === id) || {}).inc || 0), 0) * FORCE_INCOME_MUL[forceTierOf(F)]; if (bi) { F.treasury += Math.round(bi * 0.75); all += bi; } } F.inc = Math.round(all); gain(all * 0.25, `${F.name}에서 받는 몫`); }
  if (LIFE.ES) LIFE.ES.ledger(P, gain, spend); // 하사받은 재산의 수입과 유지비(engine/estate.js)
  if (LIFE.BD) LIFE.BD.ledger(P, gain); // 내 세력이 쥔 영역의 세(engine/bound.js)
  // 지출
  // 집에서 사는 동안은 집이 먹이고, 넉넉한 집은 용돈을 준다. 가산은 해마다 조금씩 불거나 준다
  const parents = (familyOf(P) || []).filter(n => n.alive && !n.captive && (n.rels || []).some(r => r === '아버지' || r === '어머니'));
  const atHome = P.house && !P.lot && parents.length && (P.age < 16 || (!m && P.place === P.home));
  if (P.house) P.house.w = Math.max(0, P.house.w * (1 + (P.R() - 0.45) * 0.08));
  if (atHome && P.age >= 10 && P.house.lv >= 2 && !(m && f && f.lad === 'clan') && !P.flags.disowned) gain(Math.min(P.house.w * 0.004, 1500), '집에서 주는 용돈');
  const fed = atHome ? 0 : m && m.kind !== '속가' && m.disc !== '속가제자' && !(f && f.lad === 'bandit' && m.rank >= 3) ? 0.2 : 1;
  spend(tier.living * 0.6 * fed, '먹고 자는 데');
  if (P.spouse && P.spouse.alive) spend(tier.living * 0.4, '식솔');
  if (P.kids) spend(tier.living * 0.15 * Math.min(P.kids, 6), '자식들');
  if (P.hurt >= 2 || P.illYear || P.poison) spend(P.hurt >= 3 ? 40 : 15, '약값');
  if (P.flags.hidden) {} // 은거하면 쓸 데가 없다
  P.ledger = led; P.ledgerY = P.year;
  if (P.wealth >= 100000) addAch(P, '거부');
  // 큰 변화가 있는 해만 장부를 적는다
  const tin = led.in.reduce((a, x) => a + x[1], 0), tout = led.out.reduce((a, x) => a + x[1], 0);
  // 해마다 같은 벌이 목록을 되풀이하지 않는다: 벌이의 갈래가 바뀌었거나, 남는 돈이 크게 달라졌거나, 다섯 해가 지났을 때만 적고, 갈래가 같으면 목록은 뺀다(2026-12-03 QA: 부유한 생에서 같은 장부 줄이 마흔 번)
  const lkey = led.in.map(x => x[0]).join(', '), net = tin - tout, lf = P.flags;
  const ledNew = lkey !== lf.ledKey, ledShift = lf.ledNet == null || Math.abs(net - lf.ledNet) >= Math.max(200, Math.abs(lf.ledNet) * 0.5);
  if (P.age >= 16 && (Math.abs(net) >= 200 || P.R() < 0.08) && (ledNew || ledShift || P.year - (lf.ledY ?? -99) >= 5)) {
    say(P, `한 해 살림: ${tin <= 0 && tout <= 0 ? '들고 난 돈이 거의 없었다' : tin >= tout * 1.5 ? '들어온 돈이 나간 돈보다 훨씬 많았다' : tin >= tout ? '들어온 만큼 쓰고 조금 남았다' : tin * 1.5 >= tout ? '나간 돈이 들어온 돈보다 조금 많았다' : '모아 둔 돈을 헐어 썼다'}${led.in.length && ledNew ? `. 벌이는 ${lkey}` : ''}.`, 'muted'); // 숫자는 적지 않는다(2026-12-09 사용자: 내공 말고는 숫자 금지). 액수는 재물 창에
    lf.ledKey = lkey; lf.ledNet = net; lf.ledY = P.year;
  }
}
LIFE.ledgerOf = P => P.ledger;

// ---------- 전리품(9-38): 꺾은 상대가 지니던 것, 무너뜨린 세력의 곳간 ----------
function loot(P, n, scale = 1, why) {
  if (n && n.beast) return; // 짐승에게는 품이 없다
  const lv = Math.max(0, n.realm || 0), dirty = n.t === '사' || n.t === '마' || /흑도|산적|수적|마적|녹림|채주|두목|마두|교도|살수|자객/.test(n.role || '');
  // 정파 사람은 흑도·도적이 아닌 상대의 품을 뒤지지 않는다(2026-12-03 QA: 산문 앞 낭인의 은자를 챙긴 전진교 제자)
  if (!dirty && !why && sideOf(P) === '정') return;
  if (!dirty && !why && sideOf(P) === '관' && !/역도|역적|반적|수배|현상범/.test(n.role || '')) return; // 관원은 원수의 아들·낭인의 품을 뒤지지 않는다. 역도는 압수다
  // 관아 사람(하졸·세리·탐관의 수하)의 품은 사파·마도가 아니면 털지 않는다. 금의위가 쌀독 빼앗던 하졸들을 물리치고 「은자 세 냥을 챙겼다」(2026-12-15 관 출신 정독)
  if (!dirty && sideOf(P) !== '사' && sideOf(P) !== '마' && (n.t === '관' || /탐관|하졸|관병|포쾌|포졸|세리|관리|현령|지현|나리/.test(n.role || ''))) return;
  const got = [];
  // 몸에 지닌 은자: 졸개는 몇 냥, 일류 두목도 수십 냥이다(1냥 ≈ 쌀 한 섬, 농가 한 해 살림 10냥)
  const coin = Math.round((1 + lv * lv * 3) * scale * (dirty ? 1.5 : 0.6) * (0.5 + P.R()));
  if (coin > 0) { P.wealth += coin; got.push(`은자 ${money(coin)}`); }
  // 23단계: 상대의 경지만큼 지닌 것도 무겁다. 영약·병기·비급·호신구가 더 자주 나온다
  let pill = null;
  if (P.R() < 0.08 * scale * (1 + lv * 0.5)) { pill = lv >= 5 ? '극품' : lv >= 4 ? '상품' : lv >= 2 ? '중품' : lv >= 1 ? '하품' : '최하품'; got.push('기름종이에 싼 환약 한 알'); }
  if (P.R() < 0.06 * scale * (1 + lv * 0.4)) { const w = lv >= 6 ? '신병이기' : lv >= 4 ? '보검' : '명병'; giveWeapon(P, w); got.push(w); }
  if (P.R() < 0.05 * scale * (1 + lv * 0.4)) { giveArt(P, GRADES[Math.min(5, COMMON_GRADE[lv] || 0)], null, `${n.name}의 품에서 나온 비급으로 익혔다`); got.push('비급'); }
  if (!P.flags.armor && P.R() < 0.05 * scale * (1 + lv * 0.3)) { P.flags.armor = true; got.push(lv >= 4 ? '금사로 엮은 호신의' : '가죽 호신갑'); }
  if (got.length) { say(P, `${why || `쓰러진 ${n.name}의 품을 뒤졌다.`} ${J(got.join(', '), '을를')} 챙겼다.`, 'ok'); addAch(P, '전리품'); }
  // 이미 품에 영약이 있으면 향을 맡아 보는 장면은 되풀이하지 않는다(2026-12-03 QA: 한 생에 같은 줄이 서른아홉 번)
  if (pill) keepPill(P, pill, `${n.name}의 품`, (P.pills || []).length ? '' : `그날 밤 환약의 향을 맡아 보았다. ${pillGN(pill)} 영약이었다. ${n.name}${J(n.name, '이가').slice(-1)} 목숨처럼 지니던 것이었다. 기름종이로 다시 싸서 품에 넣었다.`);
}
function sackForce(P, name, men, avgRealm) {
  const coin = Math.round(men * (20 + avgRealm * avgRealm * 40) * (0.6 + P.R() * 0.8)); // 24단계: 세력을 꺾으면 곳간이 통째로 넘어온다
  P.wealth += coin;
  const got = [`곳간의 은자 ${money(coin)}`];
  const pills = [];
  for (let i = 0; i < 1 + Math.floor(men / 30); i++) if (P.R() < 0.5) { const g = avgRealm >= 3 ? '상품' : avgRealm >= 1 ? '중품' : '하품'; pills.push(g); got.push(`약함 속의 ${pillGN(g)} 영약`); }
  if (P.R() < 0.5) { giveWeapon(P, avgRealm >= 3 ? '보검' : '명병'); got.push('무구'); }
  if (P.R() < 0.4) { giveArt(P, GRADES[Math.min(4, (COMMON_GRADE[Math.round(avgRealm) + 1] || 1))], null, `${name}의 서고에서 나온 비급으로 익혔다`); got.push('서고의 비급'); }
  say(P, `${name}의 거처를 뒤져 거둔 것: ${got.join(', ')}.`, 'big'); addAch(P, '곳간을 털다');
  for (const g of pills) keepPill(P, g, `${name}의 약함`);
  if (pills.length) say(P, `약함을 열자 쓴 약재 냄새가 퍼졌다. 영약 ${pills.length}알을 따로 챙겼다.`, 'ok');
}
function giveWeapon(P, g) { const lv = { 명병: 1, 보검: 2, 신병이기: 3 }[g] || 1; if (lv > (P.weapon || 0)) { P.weapon = lv; say(P, `${J(g, '을를')} 손에 넣었다.`, 'ok'); } else P.wealth += [0, 24, 800, 20000][lv]; }
// ---------- 상점(10단계 9-13) ----------
// 값의 눈금(p5 3장 표): 1냥 ≈ 쌀 한 섬, 농가 한 해 10냥, 표사 한 번 표행 몫 몇 냥
const PRICE = { 하품: 5, 중품: 80, 상품: 1500, 극품: 30000 };
const WPRICE = [0, 30, 1500, 30000], MPRICE = [8, 60, 600, 6000];
const GENERAL = /약방|의원|표국|도가 문파|기루/;
function shopsHere(P) { return shopsHere2(P); }
LIFE.shopsHere = shopsHere;
function shopStock(P, shop) {
  const rr = rng((P.year * 131 + (G.PLACES2[P.place] ? G.PLACES2[P.place].x * 7 : 0) + shop.length * 977) >>> 0);
  const price = (base) => Math.round(base * ((G.REGIONS[P.region] || {}).price || 1) * (0.7 + rr() * 0.6));
  const mine = P.member && P.member.fid, fName = mine && facDef(mine).n;
  const pills = q => G.PILLS.filter(x => x.q === q && (GENERAL.test(x.src) || shop === '흑점' || shop === '경매' || (fName && x.src.includes(fName.slice(0, 2)))));
  const herbs = q => (G.HERBS || []).flatMap(h => (h.ages || []).filter(a => a[2] === q).map(a => ({ id: h.id, n: a[1], q, qi: a[3], spMul: LIFE.SOC ? LIFE.SOC.spMul(P, h.id) : 1 }))); // 특산 약재: 본고장 0.7배, 다른 곳 1.3배
  const it = [];
  const addPill = (x, q) => it.push({ k: 'pill', n: x.n, q, qi: x.qi || 0, side: x.side, price: Math.round(price(PRICE[q]) * (x.spMul || 1)), big: !!x.big });
  const pick = (a, n) => a.slice().sort(() => rr() - 0.5).slice(0, n);
  if (shop === '장터') { pick(pills('하품'), 3).forEach(x => addPill(x, '하품')); pick(herbs('하품'), 1).forEach(x => addPill(x, '하품')); if (rr() < 0.3) it.push({ k: 'weapon', n: '쓸 만한 칼(명병)', lv: 1, price: price(WPRICE[1]) }); it.push({ k: 'manual', n: '삼류 비급', g: 0, price: price(MPRICE[0]) }); }
  if (shop === '큰 가게') { pick(pills('중품').concat(herbs('중품')), 3).forEach(x => addPill(x, '중품')); it.push({ k: 'weapon', n: '명병', lv: 1, price: price(WPRICE[1]) }); it.push({ k: 'manual', n: '이류 비급', g: 1, price: price(MPRICE[1]) }); if (rr() < 0.4) it.push({ k: 'manual', n: '일류 비급', g: 2, price: price(MPRICE[2]) }); }
  if (shop === '흑점') { pick(pills('상품').concat(herbs('상품')), 3).forEach(x => addPill(x, '상품')); if (rr() < 0.6) it.push({ k: 'weapon', n: '보검', lv: 2, price: price(WPRICE[2]) }); it.push({ k: 'manual', n: '일류 비급', g: 2, price: price(MPRICE[2]) }); if (rr() < 0.4) it.push({ k: 'manual', n: '상승 비급', g: 3, price: price(MPRICE[3]) }); const t = pick((G.TREASURES || []).filter(x => ['renpi', 'bidu', 'yemingzhu'].includes(x.id)), 1)[0]; if (t) it.push({ k: 'treasure', n: t.n, id: t.id, price: price(t.q === '상품' ? 4000 : 800) }); }
  if (shop === '경매') { pick(herbs('극품'), 2).forEach(x => addPill(x, '극품')); if (rr() < 0.5) it.push({ k: 'weapon', n: '신병이기', lv: 3, price: price(WPRICE[3]) }); it.push({ k: 'manual', n: '상승 비급', g: 3, price: price(MPRICE[3]) }); const t = pick((G.TREASURES || []).filter(x => ['tiancansi', 'lengyu'].includes(x.id)), 1)[0]; if (t) it.push({ k: 'treasure', n: t.n, id: t.id, price: price(20000) }); }
  shopStock2(P, shop, it, rr, price, pills, herbs, addPill, pick);
  if (shop === '흑점') { const ct = contactTier(P); if (ct === 0) { for (let i = it.length - 1; i >= 0; i--) if (it[i].price > price(PRICE['중품']) * 1.5) it.splice(i, 1); } else if (ct >= 3) { pick(herbs('극품'), 1).forEach(x => addPill(x, '극품')); } }
  // 내 경지에 한참 못 미치는 물건은 늘어놓지 않는다(2026-12-09 QA: 화경 고수가 헌책방에서 '헌 이류 비급'을 사고, 4만 냥 가진 현경이 이류 비급을 훔쳤다)
  const gNow = COMMON_GRADE[P.realm] ?? 0;
  const fits = x => x.k === 'manual' ? !(x.g < gNow - 1) : x.k === 'weapon' ? !(x.lv < (P.weapon || 0)) : x.k === 'pill' && x.qi && !(x.side && Object.keys(x.side).length) ? pillWorth(P, x.q, x.n).gap < 2 : true;
  return it.filter(x => !(P.bought || {})[shop + x.n + P.year] && fits(x));
}
// 가게 물건이 무엇에 쓰는지 한마디(9-60)
const SIDE_HINT = { aging: '늙음을 늦춘다', life: '수명이 는다', stat: '몸이 좋아진다', cure: '병을 다스린다' };
function itemHint(x) {
  if (x.k === 'pill') { const sd = Object.keys(x.side || {}).map(k => SIDE_HINT[k]).filter(Boolean); return [x.qi ? `원기 ${pillQiWord(x.qi)}` : '몸을 보한다'].concat(sd).join(', '); }
  return ({ cure: '상처를 치료한다', cure2: '독을 푼다', weapon: '싸울 때 무위가 오른다', sharpen: '지닌 병기의 날을 다시 세운다. 한동안 손에 잘 붙고 쉽게 부러지지 않는다', manual: '무공을 익힌다', treasure: '귀한 물건' }[x.k] || '') + (x.fake ? ' · 가짜일 수 있다' : '');
}
// 만나는 상대의 격(2026-12-02, H5): 흑점·하오문 같은 곳도 내 돈·이름·자리만큼의 사람이 나온다.
// 푼돈 든 낭인은 좌판 장물아비와 심부름꾼 꼬마를, 이름난 고수나 세력의 우두머리는 대행수와 분타주를 만난다
const CONTACT = {
  info: [['하오문 심부름꾼 꼬마', 5], ['하오문 정보원', 20], ['하오문 조장', 80], ['하오문 분타주', 300], ['하오문 총타의 장로', 1200]],
  black: [['좌판 장물아비', 0], ['흑점 주인', 0], ['흑점 대행수', 0], ['흑시 경매의 주관자', 0], ['흑도 연합의 금고지기', 0]],
};
function contactTier(P) { const sd = standing(P); return Math.min(4, Math.max(sd.stake, Math.max(stageOf(P.fame), stageOf(P.infamy)) - 1, isHead(P) ? 3 : 0)); }
function contactOf(P, k) { const l = CONTACT[k], t = contactTier(P); return { name: l[t][0], fee: l[t][1], t }; }
LIFE.contactOf = contactOf;
function* doShop(P) {
  const shops = shopsHere(P); if (!shops.length) { say(P, '이 근처에는 가게가 없다.', 'muted', P.month); return; }
  const si = shops.length > 1 ? yield { ask: '가게', text: `${atText(P)}. 어느 가게에 갈까?`, options: shops.map(s => [s, SHOP_DESC[s] || '']) } : 0;
  const shop = shops[si];
  for (let n = 0; n < 30; n++) { // 23단계: 나간다를 고를 때까지 살 수 있는 만큼 산다
    const st = shopStock(P, shop);
    if (!st.length) { say(P, '살 만한 것이 더 없다.', 'muted', P.month); return; }
    const greet = shop === '흑점' && n === 0 ? (c => ` ${c.t >= 2 ? `${J(c.name, '이가')} 직접 나와 안쪽 방으로 모셨다. "이런 분이 손수 오실 줄은."` : c.t === 1 ? `${J(c.name, '이가')} 위아래로 훑더니 휘장을 걷었다.` : `${J(c.name, '이가')} 좌판 아래 물건만 보여 준다. 안쪽 휘장은 걷지 않는다.`}`)(contactOf(P, 'black')) : '';
    const ch = yield { ask: shop, text: `${atText(P)}의 ${shop}.${greet} 가진 돈 ${money(P.wealth)}.`, options: st.map(x => [x.n + (x.q ? ` (${x.q})` : ''), `${money(x.price)} · ${itemSense(P, x) || itemHint(x)}${x.price > P.wealth ? ' — 돈이 모자라다' : ''}`]).concat([['슬쩍 훔친다', '정교·순발. 걸리면 큰일'], ['나간다', '']]) };
    if (ch > st.length) return;
    let x = st[ch];
    // 훔치기(9-52): 걸리면 가게 호위와 싸우거나 관아에 끌려간다. 흑점·경매에서 걸리면 목숨이 걸린다
    if (ch === st.length) {
      x = st.slice().sort((a, b) => b.price - a.price)[Math.floor(P.R() * Math.min(2, st.length))];
      const hard = { 흑점: 80, 경매: 90, 골동품점: 65, '큰 가게': 60, '서역 상인': 60 }[shop] || 50;
      const r = check(P, '정교', hard, (baseOf(P, '순발') - 100) / 6 + (P.career === 'thief' ? 20 : 0));
      if (r.ok) { say(P, `${shop}에서 ${J(x.n, '을를')} 슬쩍했다.`, 'act', P.month); x = Object.assign({}, x, { price: 0, stolen: true }); addFame(P, 15, 'infamy'); P.align = clamp(P.align - 3, -100, 100); addAch(P, '손버릇'); P.deeds.도둑질 = (P.deeds.도둑질 || 0) + 1; }
      else { say(P, `${x.n}에 손을 대다 들켰다.`, 'ng', P.month); if (shop === '흑점' || shop === '경매') { const g = makeNpc(P, shop === '흑점' ? '흑점의 칼잡이' : '경매장 호위대장', [0, 1]); yield* fight(P, g, { lethal: shop === '흑점' }); } else if (P.R() < 0.5) { const g = makeNpc(P, '가게 호위', [-1, 0]); yield* fight(P, g); } else { const fine = Math.min(P.wealth, x.price); P.wealth -= fine; addFame(P, 30, 'infamy'); say(P, `관아에 끌려가 ${money(fine)}을 물었다.`, 'ng', P.month); } return; }
    }
    if (x.price > P.wealth) { say(P, `${J(x.n, '을를')} 사기엔 돈이 모자랐다.`, 'muted', P.month); continue; }
    // 가짜는 사기 전에 알아보거나, 사 두었다가 나중에 드러난다(그 자리에서 "가짜였다"로 끝나지 않는다)
    const isFake = !!x.fake && x.price > 0 && P.R() < x.fake;
    if (isFake && seeFake(P, x.k === 'manual' ? x.g : x.k === 'weapon' ? x.lv : 3)) { say(P, pk(P, [`${J(x.n, '을를')} 살펴보니 앞뒤가 맞지 않았다. 가짜다. 값을 치르지 않고 내려놓았다.`, `${J(x.n, '을를')} 손에 들자마자 이상했다. 그럴듯하게 꾸민 가짜다. 주인이 눈길을 피했다.`]), 'ok', P.month); continue; }
    P.wealth -= x.price; P.bought = P.bought || {}; P.bought[shop + x.n + P.year] = 1;
    if (!x.stolen) addAch(P, '돈으로 산 강함');
    const got = x.stolen ? `슬쩍한 ${J(x.n, '을를')} 품에 넣었다.` : `${shop}에서 ${J(x.n, '을를')} 샀다.`; // 훔친 물건을 '샀다'고 다시 적지 않는다(2026-12-09 QA)
    if (x.k === 'cure') { treatWound(P, 0.6); say(P, `${shop}에서 상처를 치료받았다. 낫는 기간이 조금 줄었다.`, 'act', P.month); continue; }
    if (x.k === 'cure2') { P.poison = 0; say(P, `${shop}에서 해독 탕약을 마셨다.`, 'act', P.month); continue; }
    if (x.k === 'sharpen') { P.wealth += 0; P.flags.sharp = P.year; say(P, '칼날이 다시 섰다. 한동안 손에 착 붙는다.', 'act', P.month); continue; }
    if (isFake && x.k === 'manual') { say(P, `${shop}에서 ${J(x.n, '을를')} 샀다.`, 'act', P.month); if (LIFE.D) LIFE.D.fakeBook(P, [x.n, x.g, x.price], shop); continue; }
    if (isFake && x.k === 'weapon') { say(P, `${shop}에서 ${J(x.n, '을를')} 샀다. 몇 번 휘두르지 않아 날이 이가 빠졌다. 겉만 번지르르하게 벼린 칼이었다.`, 'ng', P.month); continue; }
    if (isFake) { say(P, `${shop}에서 ${J(x.n, '을를')} 샀다. 얼마 뒤 골동에 밝은 사람에게 보이니 고개를 저었다. 옛것을 흉내 낸 가짜라 했다.`, 'ng', P.month); continue; }
    if (x.k === 'pill') {
      let sq = 0; if (x.qi) { const w = pillWorth(P, x.q, x.n); pillMark(P, x.n); absorbPill(P, w.qi, 0.25, null, pillHelp(P, x.q, null, { name: x.n, calm: true })); sq = pillGot(P); x._note = pillNote(w); }
      if (x.side && x.side.heal) treatWound(P, 0.5);
      if (x.side && x.side.cure) P.poison = 0;
      // 깨진 단전은 공청석유 같은 것으로만 다시 붙는다. 그 전에는 먹은 약 기운이 고이지 않는다
      if (P.flags.crippled && x.side && /단전/.test(x.side.cure || '')) { P.flags.crippled = false; for (const k of ['단전 파괴', '폐공']) loseTrait(P, k); say(P, `「${x.n}」의 기운이 깨진 단전 자리로 스며들었다. 사흘 밤낮을 앓고 나서야 아랫배에 아주 작은 온기가 다시 고였다. 처음부터 다시 쌓아야 한다.`, 'big', P.month); }
      else if (P.flags.crippled && x.qi) { say(P, `${J('「' + x.n + '」', '을를')} 먹었지만 기운이 고일 자리가 없었다. 약 기운이 깨진 단전을 그대로 빠져나갔다.`, 'ng', P.month); }
      if (x.big || x.q === '극품') P.apt.근골 = Math.min(100, P.apt.근골 + 5);
      say(P, `${x.stolen ? `슬쩍한 「${x.n}」${J(x.n, '을를').slice(-1)} 먹었다.` : `${shop}에서 「${x.n}」${J(x.n, '을를').slice(-1)} ${money(x.price)}에 사서 먹었다.`}${x.qi ? ` ${pillNature(P, x.q || '중품').t}${x._note || ''} ${pillAmount(sq)}.` : ''}`, 'act', P.month);
      if (LIFE.AF) LIFE.AF.pillSide(P, x.n); // 대환단·만년삼왕·공청석유 등의 부효과
    } else if (x.k === 'weapon') { if (x.lv > P.weapon) P.weapon = x.lv; if (!x.stolen) say(P, got, 'act', P.month); }
    else if (x.k === 'manual') { if (!x.stolen) say(P, got, 'act', P.month); const def = pickArtDef(P, x.g), dc = 45 + x.g * 8; if (def && !artReq(P, def) && check(P, '학식', dc).ok) learn(P, def, '산 비급으로 익히기 시작했다'); else stashBook(P, def, dc, shop); }
    else if (x.k === 'treasure') { P.treasures = (P.treasures || []).concat(x.n); if (x.id === 'tiancansi') P.flags.armor = true; if (x.id === 'lengyu') P.flags.jadeSeat = true; if (!x.stolen) say(P, `${shop}에서 「${x.n}」${J(x.n, '을를').slice(-1)} 손에 넣었다.`, 'act', P.month); }
  }
}

// ---------- 가게 종류(9-47) ----------
// 고을마다 서는 가게가 다르다. 흑점은 장물과 금지된 물건을 다루는 곳이라 흑도에 줄이 있거나 이름난 사람만 들어간다
const SHOP_DESC = { 장터: '흔한 물건', 약방: '탕약과 영약, 상처 치료', 대장간: '병기를 사고 벼린다', 헌책방: '낡은 책 사이에 비급이 섞였다', 행상: '떠도는 장사꾼, 무엇이 나올지 모른다', '큰 가게': '중품 영약·명병', 골동품점: '옛 보물, 진짜인지는 모른다', '서역 상인': '먼 곳의 진귀한 물건', 흑점: '장물과 금지된 물건, 출처는 묻지 않는다', 경매: '천하의 보물' };
function shopsHere2(P) {
  const p = G.PLACES2[P.place]; if (!p || !['성', '진', '관문'].includes(p.t)) return [];
  const fs = Math.max(stageOf(P.fame), stageOf(P.infamy)), lad = ladOf(P);
  const rr = rng((P.year * 977 + (p.x || 0) * 31 + (p.y || 0)) >>> 0);
  const out = ['장터'];
  if (p.t !== '관문') out.push('약방');
  if (p.t === '성' || rr() < 0.5) out.push('대장간');
  if (p.t === '성' && rr() < 0.7) out.push('헌책방');
  if (rr() < 0.35) out.push('행상');
  if (p.t === '성' && rangeLevel(P) >= 1) out.push('큰 가게');
  if (p.t === '성' && rr() < 0.4) out.push('골동품점');
  if ((p.t === '성' || p.t === '관문') && ['서역', '감숙', '섬서', '새외', '대막'].some(k => (p.r || '').includes(k) || (G.REGIONS[p.r] || {}).zone !== '중원') && rr() < 0.6) out.push('서역 상인');
  if (p.t === '성' && (lad === 'bandit' || lad === 'info' || lad === 'assassin' || P.align <= -20 || fs >= 2 || (P.knownBackers || []).length)) out.push('흑점');
  if (LIFE.BIG.has(P.place) && (stageOf(P.fame) >= 3 || P.wealth >= 20000)) out.push('경매');
  return out;
}
function shopStock2(P, shop, it, rr, price, pills, herbs, addPill, pick) {
  if (shop === '약방') { pick(pills('하품').concat(herbs('하품')), 2).forEach(x => addPill(x, '하품')); if (rr() < 0.5) pick(pills('중품'), 1).forEach(x => addPill(x, '중품')); it.push({ k: 'cure', n: '상처 치료', price: price(2) }); it.push({ k: 'cure2', n: '해독 탕약', price: price(4) }); }
  if (shop === '대장간') { it.push({ k: 'weapon', n: '쓸 만한 칼(명병)', lv: 1, price: price(WPRICE[1]) }); if (rr() < 0.25) it.push({ k: 'weapon', n: '잘 벼린 보검', lv: 2, price: price(WPRICE[2] * 1.2) }); if (P.weapon >= 1) it.push({ k: 'sharpen', n: '칼을 다시 벼린다', price: price(3) }); }
  if (shop === '헌책방') { it.push({ k: 'manual', n: '기초 무공 필사본', g: 0, price: price(MPRICE[0] * 0.6), fake: 0.05 }); if (rr() < 0.12) it.push({ k: 'manual', n: '헌 이류 비급', g: 1, price: price(MPRICE[1] * 0.7), fake: 0.5 }); /* 25단계: 저잣거리 헌책방의 진짜 비급은 드물다 */ if (rr() < 0.08) it.push({ k: 'manual', n: '먼지 쌓인 이상한 책', g: 3, price: price(20), fake: 0.6 }); }
  if (shop === '행상') { const r = rr(); if (r < 0.4) pick(herbs('하품').concat(herbs('중품')), 1).forEach(x => addPill(x, x.q)); else if (r < 0.7) it.push({ k: 'manual', n: '행상이 파는 비급', g: rr() < 0.8 ? 0 : 1, price: price(6), fake: 0.45 }); else it.push({ k: 'weapon', n: '행상의 칼', lv: 1, price: price(WPRICE[1] * 0.5), fake: 0.5 }); if (rr() < 0.15) { const t = pk(P, G.TREASURES || []); if (t) it.push({ k: 'treasure', id: t.id, n: t.n, price: price(500), fake: 0.5 }); } }
  if (shop === '골동품점') { for (const t of pick(G.TREASURES || [], 2)) it.push({ k: 'treasure', id: t.id, n: t.n, price: price(1500 + rr() * 3000), fake: 0.35 }); if (rr() < 0.3) it.push({ k: 'weapon', n: '옛 명장의 칼', lv: 2, price: price(WPRICE[2] * 0.8), fake: 0.35 }); }
  if (shop === '서역 상인') { pick(pills('중품').concat(pills('상품')), 2).forEach(x => addPill(x, x.q)); if (rr() < 0.4) it.push({ k: 'manual', n: '서역 무공의 경전', g: 2, price: price(MPRICE[2] * 1.3), fake: 0.15 }); const t = pk(P, G.TREASURES || []); if (t) it.push({ k: 'treasure', id: t.id, n: t.n, price: price(2500) }); }
}
// 비급을 구한다(9-47): 파는 사람이 고을과 처지에 따라 다르다
function* buyManual(P) {
  const p = G.PLACES2[P.place], lad = ladOf(P);
  const sellers = [['헌책방 주인', [['기초 무공 필사본', 0, 6, 0.05], ['헌 이류 비급', 1, 50, 0.5]], p && p.t === '성' ? 3 : 1], ['떠돌이 책장수', [['기초 무공 필사본', 0, 4, 0.3], ['이류 비급이라는 책', 1, 20, 0.8], ['일류 비급이라는 책', 2, 120, 0.95]], 2]]; // 25단계: 저잣거리 비급은 대개 가짜다
  if (p && p.t === '성' && (lad === 'bandit' || lad === 'info' || lad === 'assassin' || P.align <= -20 || P.realm >= 3 || (P.knownBackers || []).length)) sellers.push([contactTier(P) >= 2 ? contactOf(P, 'black').name : '흑점 주인', [['일류 비급', 2, 800, 0.2], ['상승 비급', 3, 6000, contactTier(P) >= 2 ? 0.1 : 0.25]], 2]);
  if (P.member && ['sect', 'clan'].includes(lad)) sellers.push(['사문 장경각의 필사승', [['사문의 필사본', Math.min(3, accessGrade(P)), 5 + P.member.rank * 10, 0]], 2]);
  const [who, tiers0] = wpick(P, sellers, s => s[2]);
  const tiers = tiers0.filter(t => !(t[1] < (COMMON_GRADE[P.realm] ?? 0) - 1)); // 내 경지에 한참 못 미치는 책은 펼쳐 보지도 않는다(2026-12-09 QA)
  if (!tiers.length) { say(P, `${J(who, '이가')} 늘어놓은 책을 훑어보았다. 지금의 내게 쓸 만한 것은 없었다.`, 'muted', P.month); return; }
  const can = tiers.filter(t => t[2] <= P.wealth);
  if (!can.length) { say(P, `${J(who, '을를')} 찾아갔지만 살 만한 돈이 없었다.`, 'muted', P.month); return; }
  const ch = yield { ask: who, text: `${J(who, '이가')} 책 몇 권을 늘어놓는다.${who.startsWith('떠돌이') ? ' 진짜인지는 펼쳐 봐야 안다.' : who.startsWith('흑점') ? ' 어디서 나온 물건인지는 묻지 않는 것이 규칙이다.' : ''}`, month: P.month, options: can.map(t => [t[0], `${money(t[2])}`]).concat([['그만둔다', '']]) };
  if (ch >= can.length) { say(P, `${who}의 책을 몇 권 뒤적이다 그냥 내려놓았다.`, 'muted', P.month); return; }
  const t = can[ch];
  const def = pickArtDef(P, t[1], who.includes('사문') ? { fid: P.member.fid } : null);
  if (P.R() < t[3]) {
    if (seeFake(P, t[1])) { say(P, `${J(who, '이가')} 내민 ${J(t[0], '을를')} 몇 장 넘겨 보니 구결이 앞뒤가 맞지 않았다. 가짜다. 사지 않았다.`, 'ok', P.month); return; }
    P.wealth -= t[2]; say(P, `${who}에게서 ${J(t[0], '을를')} ${money(t[2])}에 샀다.`, 'act', P.month); if (LIFE.D) LIFE.D.fakeBook(P, t, who); return;
  }
  P.wealth -= t[2];
  if (check(P, '학식', 40 + t[1] * 8).ok) learn(P, def, `${who}에게서 산 책으로 익히기 시작했다`); else { say(P, '책을 펼쳤지만 당장은 해독하지 못했다.', 'ng', P.month); stashBook(P, def, 40 + t[1] * 8, who); }
}

// ---------- 수소문(9-48): 지금 알아보면 몇 달 뒤 일이 찾아온다 ----------
const LEAD_KINDS = [
  { k: 'master', n: '이름난 스승의 행방', cost: 20, ok: P => !schooled(P) && !relPeople(P, ['스승']).some(b => b.alive && b.realm > P.realm) && P.age <= 30 && P.realm <= 3 },
  { k: 'foe', n: '원수의 행방', cost: 30, ok: P => relPeople(P, ['원수']).length > 0 },
  { k: 'kin', n: '소식 끊긴 사람의 행방', cost: 15, ok: P => P.bonds.some(b => b.alive && b.bond >= 30 && b.home && b.home !== P.place) },
  { k: 'manual', n: '진짜 비급을 파는 곳', cost: 40, ok: P => P.arts.length > 0 && !schooled(P) }, // 사문·가문에서 아직 배우는 중이면 밖에서 비급을 찾을 까닭이 없다(2026-12-09 사용자)
  { k: 'elixir', n: '영약·영물의 소문', cost: 30, ok: P => P.age >= 15 },
  { k: 'job', n: '큰 돈벌이 자리', cost: 10, ok: P => P.age >= 16 && P.realm <= 3 },
  { k: 'backer', n: '이 고을 흑도의 뒷배', cost: 15, ok: P => P.age >= 16 },
  { k: 'love', n: '마음에 둔 사람의 마음', cost: 10, ok: P => relPeople(P, ['마음에 둔 사람']).length > 0 },
  { k: 'local', n: '이 고을 군소 세력의 속사정', cost: 15, ok: P => P.age >= 16 && (P.locals && P.locals[P.region] || []).some(L => L.alive && L.secret && !L.secretKnown && !L.probed && L.seen) },
  { k: 'past', n: '가까운 사람의 지난날', cost: 15, ok: P => P.bonds.some(b => b.alive && !b.captive && b.secret && !b.secret.shown && b.bond >= 15) },
];
// 소속에서 무공을 받고 있는 몸: 사문·가문·교단의 과정이 아직 남았다
function schooled(P) { const m = P.member; if (!m) return false; const c = m.curr || []; return !c.length || (m.cy || 0) < c.length || P.age < 25; }
function leadOffers(P) {
  P.leads = P.leads || [];
  if (P.leads.length >= 1 || P.age < 14 || P.R() < 0.55) return [];
  const l = LEAD_KINDS.filter(x => !(P.realm >= 6 && !['foe', 'kin', 'past', 'love'].includes(x.k)) && !(P.realm >= 5 && x.k === 'manual') && x.cost <= P.wealth && x.ok(P) && !P.leads.some(y => y.k === x.k) && !(P.leadUsed && P.leadUsed[x.k] >= P.year - 4));
  if (!l.length) return [];
  const x = pk(P, l);
  return [{ n: `수소문한다: ${x.n}`, hint: `${money(x.cost)}. 몇 달 뒤 소식이 온다`, cost: x.cost, go: function* () {
    if (!pay(P, x.cost)) return;
    P.leadUsed = P.leadUsed || {}; P.leadUsed[x.k] = P.year;
    const sk = check(P, '수읽기', 50, (P.knownBackers || []).length * 2 + (ladOf(P) === 'info' || ladOf(P) === 'beggar' ? 15 : 0));
    const at = P.year * 12 + P.month + 2 + Math.floor(P.R() * 6);
    // 거느린 사람이 있으면 수하를 풀고, 이름 높은 고수는 하오문·개방 분타에 맡긴다. 쟁자수에게 몇 냥 쥐여 주는 건 이름 없는 시절의 일이다
    const men = myMen(P) >= 5, big = P.realm >= 5 || stageOf(P.fame) >= 3;
    const via = men ? '수하들' : big ? pk(P, ['하오문 지부', '개방 분타']) : pk(P, ['객잔 주인', '하오문 꼬마', '거지 아이들', '표국 쟁자수들', '찻집 노인들']);
    P.leads.push({ k: x.k, at, good: sk.ok, crit: sk.crit, via, y: P.year, m: P.month, n: x.n, cost: x.cost });
    say(P, men ? `수하들을 풀어 「${x.n}」${J(x.n, '을를').slice(x.n.length)} 알아보게 했다.` : `${via}에 사람을 보내 「${x.n}」${J(x.n, '을를').slice(x.n.length)} 알아봐 달라 했다.`.replace(/^(객잔 주인|하오문 꼬마|거지 아이들|표국 쟁자수들|찻집 노인들)에 사람을 보내/, `$1에게 ${money(x.cost)}을 쥐여 주고`), 'act', P.month);
  } }];
}
// 답만 듣고 끝나는 수소문(소식·뒷배·속사정·마음)
function* leadAnswer(P, L) {
  if (L.k === 'kin') { const b = P.bonds.filter(b => b.alive && b.bond >= 30 && b.home && b.home !== P.place).sort((a, c) => c.bond - a.bond)[0]; if (!b) { say(P, '찾던 사람의 자취는 끊겨 있었다.', 'muted', P.month); return; } b.bond += 10; know(P, b); say(P, `${J(b.name, '이가')} ${atText({ place: b.home })}에 있다는 소식을 들었다.${b.title ? ` 이제 ${J(b.title, '이라')}고 한다.` : ''}${b.trouble ? ` 곤경에 빠졌다고 한다 — ${b.trouble.k}.` : ' 별 탈 없이 지낸다고 한다.'}`, 'bond', P.month); }
  else if (L.k === 'elixir') { const k = pk(P, ['영물', '천년 영초', '신병이기', '비급 출세']); yield* applyFx(P, ['rumor:' + k]); say(P, `「${k}」에 관한 믿을 만한 소식을 얻었다. 몇 달 안에 그곳에 가 보면 무언가 있을 것이다.`, 'rumor', P.month); }
  else if (L.k === 'backer') { const bk = G.FACTIONS.filter(f => factionAlive(P, f.id) && (f.t === '사' || f.lad === 'info' || f.lad === 'bandit') && (f.prestige || 0) >= 1); if (!bk.length) return; const b = pk(P, bk); P.knownBackers = (P.knownBackers || []).concat(b.id); say(P, `이 고을 흑도 뒤에 ${J(b.n, '이가')} 있다는 것을 알아냈다. 흑점에도 줄이 닿았다.`, 'path', P.month); }
  else if (L.k === 'local') { const lc = ((P.locals || {})[P.region] || []).find(x => x.alive && x.secret && !x.secretKnown && x.seen); if (!lc) { say(P, '알아보던 세력은 그사이 조용해졌다.', 'muted', P.month); return; } lc.probed = true; say(P, `${lc.n}의 ${leadOf(P, lc).role}에게 남에게 말 못 할 사정이 있다는 것을 알아냈다.`, 'path', P.month); }
  else if (L.k === 'love') { const b = relPeople(P, ['마음에 둔 사람'])[0]; if (!b) return; const yes = b.heart > 0.4 || L.crit; say(P, yes ? `${J(b.name, '이가')} 나를 마음에 두고 있다는 말을 들었다.` : `${J(b.name, '은는')} 다른 사람을 마음에 두었다고 한다.`, 'bond', P.month); if (yes) b.bond += 15; else { b.bond -= 5; b.elseY = P.year; } }
}
function* leadStep(P) {
  if (!(P.leads || []).length) return;
  const now = P.year * 12 + P.month, due = P.leads.filter(l => l.at <= now);
  if (!due.length) return;
  P.leads = P.leads.filter(l => l.at > now);
  for (const L of due) {
    // 22단계: 맡긴 지 얼마나 됐고 누구에게 무엇을 맡겼는지 먼저 떠올린다
    const nm = L.n || (LEAD_KINDS.find(x => x.k === L.k) || {}).n;
    const head = `${agoText(P, L.y || P.year, L.m)} ${L.via || '사람'}${/지부|분타/.test(L.via || '') ? '에' : '에게'} 맡긴 「${nm}」 수소문의 답이 왔다.`;
    if (!L.good && P.R() < 0.6) { say(P, `${head} ${pk(P, ['헛소문뿐이었다. 돈만 날렸다.', '알아 온 것은 저잣거리에 이미 도는 말뿐이었다.', '확인해 보니 엉뚱한 사람 이야기였다.'])}`, 'muted', P.month); continue; }
    say(P, head + (L.crit ? ' 생각보다 깊은 데까지 알아 왔다.' : ''), 'recall', P.month);
    // 돈을 주고 맡긴 일의 답은 대화창으로 알린다(갈림길이 이어지는 종류는 그 갈림길이 알린다)
    if (!P.auto && ['kin', 'elixir', 'backer', 'local', 'love'].includes(L.k)) { const c0 = card(P).lines.length; yield* leadAnswer(P, L); const got = card(P).lines.slice(c0).map(l => l.t).join(' '); if (got) yield { ask: '수소문의 답', text: head + ' ' + got, notice: true, month: P.month, options: [['고개를 끄덕인다', '']] }; continue; }
    if (L.k === 'master' && orgBound(P)) say(P, '수소문 끝에 은거한 고수가 머무는 곳을 알아냈다. 그러나 사문을 두고 다른 스승을 찾아갈 수는 없었다.', 'muted', P.month);
    else if (L.k === 'master') { say(P, '수소문 끝에 은거한 고수가 머무는 곳을 알아냈다.', 'path', P.month); P.flags.masterLuck = Math.max(P.flags.masterLuck || 0, 1); yield* seekMaster(P); }
    else if (L.k === 'foe') { const f = relPeople(P, ['원수'])[0]; if (!f) continue; say(P, `${J(f.name, '이가')} 어디 머무는지 알아냈다. 먼저 칠 수 있다.`, 'path', P.month); f.intel = true; know(P, f, 3); const r = yield* fightAsk(P, f, '원수를 먼저 친다', { lethal: true, pMul: 1.15 }); if (r.win) { f.rels = f.rels.filter(x => x !== '원수'); addAch(P, '원한을 끊다'); } }
    else if (['kin', 'elixir', 'backer', 'local', 'love'].includes(L.k)) yield* leadAnswer(P, L);
    else if (L.k === 'manual') { say(P, '진짜 비급을 파는 사람을 찾았다.', 'path', P.month); const g = Math.min(3, (mainArt(P) ? gIdx(mainArt(P).def.g) : 0) + (L.crit ? 1 : 0)); const c = MPRICE[g]; const ch = yield { ask: '수소문의 끝', text: head + ' ' + `${GRADES[g]} 비급이다. 진본이라는 보증이 붙었다. ${money(c)}.`, month: P.month, options: [['산다', `${money(c)}`], ['그만둔다', '']] }; if (ch === 0 && P.wealth >= c) { P.wealth -= c; giveArt(P, GRADES[g], null, '수소문 끝에 구한 진본으로 익히기 시작했다'); } else if (ch === 0) say(P, '값을 치를 돈이 모자랐다.', 'muted', P.month); }
    else if (L.k === 'job') { const w = 40 + Math.floor(P.R() * 80) + P.realm * 30; const ch = yield { ask: '수소문의 끝', text: head + ' ' + pk(P, [`부잣집 호위 자리가 났다. 석 달에 ${money(w)}.`, `표국에서 한 철 표사를 구한다. ${money(w)}.`, `관아에서 도적 잡는 일에 현상금을 걸었다. ${money(w)}.`]), month: P.month, options: [['맡는다', ''], ['그만둔다', '']] }; if (ch === 0) { const n = makeNpc(P, pk(P, ['산적 두목', '흉적', '도둑 떼 우두머리']), [-1, 1]); const r = yield* fight(P, n); if (r.win) { P.wealth += w; say(P, `일을 끝내고 ${money(w)}을 받았다.`, 'ok', P.month); } } }
    else if (L.k === 'past') { const b = P.bonds.find(b => b.alive && !b.captive && b.secret && !b.secret.shown && b.bond >= 15); if (!b) continue; know(P, b, 2); yield* secretEvent(P, b); }
  }
}

// ---------- 인연(10단계 9-14) ----------
const TEMPER = ['다정하다', '무뚝뚝하다', '당차다', '수줍음이 많다', '고집이 세다', '쾌활하다', '차갑다', '욕심이 많다', '의리가 있다', '허영심이 있다', '속이 깊다', '짓궂다'];
const KNOW = ['이름', '나이와 출신', '성정', '소속과 하는 일', '경지'];
const BOND_STAGE = b => b >= 60 ? '깊은 사이' : b >= 30 ? '가까운 사이' : b >= 10 ? '아는 사이' : '낯선 사이';
LIFE.BOND_STAGE = BOND_STAGE; LIFE.KNOW = KNOW;
// 인물에 알 수 있는 정보를 붙인다(처음 만났을 때 이름만 안다)
function fleshOut(P, n) {
  if (n.age != null) return n;
  const og = pk(P, G.ORIGINS.filter(o => !o.region || o.region === P.region) || G.ORIGINS);
  // 아이 역할(거지 아이·또래·소년)은 아이 나이로, 노인 역할은 노인 나이로 둔다
  const role = n.role || '';
  n.age = /^(?:동네 |골목의 )?골목대장$/.test(role) ? clamp(P.age<15?P.age+Math.round((P.R()-.5)*4):12,6,14) : /또래|동갑|동무|같은 반|같은 항렬/.test(role) ? Math.max(5,P.age + Math.round((P.R()-.5)*4))
    : /소년|소녀/.test(role) ? 12+Math.floor(P.R()*4)
    : /아이|어린|꼬마/.test(role) ? 6+Math.floor(P.R()*7)
    : /노인|노파|노승|늙은|할미|할아범|할머니|할아버지|영감|은퇴한/.test(role) ? 60 + Math.floor(P.R() * 20)
    : /정혼|혼담|마음에 둔|배우자|정인/.test(role) ? clamp(P.age+Math.round((P.R()-.5)*8),16,65)
    : /젊은|청년|총각|처녀|신병|신참|새내기|애송이|막내|도제|견습|규수|도련님|공자|아가씨/.test(role) ? 17 + Math.floor(P.R() * 10)
    : 20+Math.floor(P.R()*36);
  // 자리나 처지가 나이를 말하는 이름표는 그 나이 아래로 내려가지 않는다(2026-12-03). 열여섯 살 주인공 앞에 열다섯 살 촌장·지현·신어미가 나오던 문제
  if (/촌장|이장|지현|현령|지부|태수|상서|대감|원로|장로|신어미|큰무당|터줏대감|훈장|주지|도독|장군|태감|교두|총숙수|향교|장인태감|병필|도목수/.test(role)) n.age = Math.max(n.age, 42 + Math.floor(P.R() * 16));
  else if (/주인|행수|거상|지주|두목|채주|고참|백호|천호|국주|표두|스승|사부|마름|집사|청지기|아전|포두|상관|단골|홀아비|과부|어미|아비|아낙|객주|선주|꼭두쇠/.test(role)) n.age = Math.max(n.age, 28 + Math.floor(P.R() * 14));
  n.from = og ? og.n : '평범한 집';
  n.temper = pk(P, TEMPER);
  n.job = og && og.career ? careerDef(og.career).n : og && (og.join || og.f) ? (facDef((og.join || [og.f])[0]) || {}).n || '무가' : '집안일';
  n.heart = P.R(); n.know = n.know || 1; n.home = n.home || P.place;
  return n;
}
// 사람 보는 눈(2026-12-02): 제자·수하 후보는 특성 목록이 아니라 재능으로 본다. 특성은 보는 눈만큼만 드러난다
// 눈 = 지략·수읽기 평균 + 경지×12 + '가르치는 눈' 25. 눈 110 미만이면 재능 말이 한 칸 어긋나 보일 수 있고(75 미만 50%, 그 위 25%), 특성은 65·95·125에서 하나·둘·전부 보인다
const TAL_WORD = ['재주가 둔한 편', '평범한 바탕', '쓸 만한 재목', '빼어난 재목', '하늘이 낸 재목'];
const talIdx = t => t < 0.55 ? 0 : t < 0.8 ? 1 : t < 0.98 ? 2 : t < 1.12 ? 3 : 4;
function sizeEye(P) { return (baseOf(P, '지략') + baseOf(P, '수읽기')) / 2 + P.realm * 12 + (hasTrait(P, '가르치는 눈') ? 25 : 0); }
function candTraits(P, n) {
  if (n.traits) return n.traits;
  const pool = (G.TRAITS || []).filter(t => ['하품', '중품', '상품'].includes(t.tier) && t.good != null), out = [];
  const k = P.R() < 0.35 ? 1 : P.R() < 0.75 ? 2 : 3;
  for (let i = 0; i < k * 4 && out.length < k && pool.length; i++) { const t = pk(P, pool); if (!out.includes(t.n) && P.R() < Math.min(1, (t.p || 1000) / 8000)) out.push(t.n); }
  return (n.traits = out);
}
function sizeUp(P, n) {
  if (n.tal == null) n.tal = (0.3 + P.R() * 0.9) * (0.85 + 0.15 * vigorOf(P));
  const e = sizeEye(P), ti = talIdx(n.tal), tr = candTraits(P, n);
  if (n.seenTi == null) n.seenTi = e >= 110 ? ti : clamp(ti + (P.R() < (e >= 75 ? 0.25 : 0.5) ? (P.R() < 0.5 ? -1 : 1) : 0), 0, 4);
  const sure = e >= 110 ? '' : e >= 75 ? ' 것 같다' : ' 것 같기도 하다';
  const nShow = e >= 125 ? tr.length : e >= 95 ? 2 : e >= 65 ? 1 : 0, shown = tr.slice(0, nShow);
  const tw = TAL_WORD[n.seenTi], talTxt = sure ? `${tw}인${sure}` : `${tw}이다`;
  const trTxt = shown.length ? ` 타고난 것 가운데 ${shown.map(x => `「${x}」`).join('·')}${J(shown[shown.length - 1], '이가').slice(shown[shown.length - 1].length)} 보인다.` : '';
  const more = tr.length > shown.length ? (shown.length ? ' 다른 것은 아직 모르겠다.' : ' 타고난 것은 아직 모르겠다.') : '';
  return { txt: `${talTxt}.${trTxt}${more}`, short: tw + (sure ? '?' : ''), shown };
}
LIFE.sizeUp = sizeUp;
// 후보 몇 중 하나를 고른다(제자·수하). 아무도 받지 않을 수도 있다
function* pickCand(P, title, lead, cands, as) {
  const views = cands.map(n => sizeUp(P, n));
  if (P.auto) { let b = 0; views.forEach((v, i) => { if (cands[i].seenTi > cands[b].seenTi) b = i; }); return P.R() < 0.85 ? cands[b] : null; }
  const opts = cands.map((n, i) => [`${n.name}(${n.age}세)${as ? ' — ' + as : ''}`, views[i].txt, 'fore']);
  opts.push(['아무도 받지 않는다', '']);
  const ch = yield { ask: title, text: lead, people: cands, month: P.month, options: opts };
  return ch < cands.length ? cands[ch] : null;
}
function know(P, n, k = 1) { n.know = Math.min(5, (n.know || 1) + k); }
LIFE.npcInfo = function (P, n) {
  const rows = [['이름', n.name]];
  rows.push(['나이와 출신', n.know >= 2 && n.age != null ? `${n.age}세, ${n.from}` : '?']);
  rows.push(['성정', n.know >= 3 && n.temper ? n.temper : '?']);
  rows.push(['하는 일', n.know >= 4 ? (n.org || n.job || n.role) : '?']);
  rows.push(['경지', n.know >= 5 ? (n.realm ? REALMS[n.realm] : '무공을 모른다') : '?']);
  if (n.past) rows.push(['사연', n.know >= 3 ? n.past : '?']);
  if (n.secret && n.secret.shown) rows.push(['숨은 사정', n.secret.t]);
  { const sk = LIFE.H && LIFE.H.info(P, n); if (sk) rows.push(['속내', sk]); }
  return rows;
};
const MEET = [
  ['장터에서 부딪쳐 짐을 쏟은', '장터'], ['등불 축제에서 눈이 마주친', '거리'], ['약방에서 약을 짓던', '약방'], ['객잔 주인의 자식인', '객잔'], ['비를 피하다 처마 밑에서 만난', '거리'], ['나룻배에 함께 탄', '나루'], ['절에 불공을 드리러 온', '사당'],
];
const DATE = [ // 셋째 칸: 함께 지난 일로 남는 말(고백·청혼 장면이 꺼낸다, 2026-12-09)
  ['함께 장을 보며 흥정을 했다', '지략', '장터에서 둘이 흥정하던 날'], ['등불 축제에 함께 갔다', '풍모', '등불 축제에 함께 가던 밤'], ['비 오는 날 우산을 함께 썼다', '성품', '우산 하나를 같이 쓰던 날'], ['밤늦도록 속 이야기를 나눴다', '정신력', '밤새 속 이야기를 하던 밤'], ['{n}이 앓던 날 곁을 지켰다', '성품', '아픈 날 곁을 지키던 밤'], ['{n}에게 서툰 솜씨로 만든 선물을 건넸다', '정교', '서툰 선물을 건네던 날'],
];
// 연애의 장면(2026-12-02): 한 줄 뽑기가 아니라 겹치는 조건으로 짓는다. 해당하는 조건마다 문장이 붙고, 더 강하면 더 붙는다
const lay = (...xs) => xs.filter(Boolean).join(' ');
const LOVE_AT = { 봄: '복숭아꽃이 지는 언덕에서', 여름: '등불이 강물에 떠내려가는 축제 날 강가에서', 가을: '달 밝은 밤 돌다리 위에서', 겨울: '첫눈이 내리는 처마 밑에서' };
function loveSide(P, n) { // 둘 사이를 가르는 것들
  const nAlign = n.t === '사' ? -30 : n.t === '마' ? -60 : 10;
  return { status: (P.origin.status === '천민') !== /천민|노비/.test(n.from || ''), side: Math.abs(P.align - nAlign) > 60, blood: (P.kills || 0) >= 5 && nAlign > 0, sect: !!(P.member && n.org && facDef(P.member.fid) && facDef(P.member.fid).n === n.org) };
}
function loveMeetScene(P, n, r) {
  const nm = n.name, ok = r.ok, fs = stageOf(P.fame), inf = stageOf(P.infamy), look = P.apt.풍모, sd = loveSide(P, n);
  return lay(
    ok ? `말을 걸자 ${J(nm, '이가')} 돌아보았다.` : '말을 걸려다 혀가 꼬였다.',
    sd.sect && '같은 사문이라 말을 놓기도 높이기도 어색했다.',
    look >= 72 && `${nm}의 눈이 내 얼굴에 잠깐 머물렀다.`, look >= 85 && '지나가던 사람들까지 걸음을 늦추고 이쪽을 보았다.',
    look <= 37 && (ok ? '내 얼굴에 잠깐 움찔했지만 이내 웃어 주었다.' : '내 얼굴을 보더니 눈을 피했다.'),
    fs >= 2 && `이름을 듣자 ${J(nm, '이가')} 눈을 크게 떴다. "그 ${P.name}${fs >= 3 ? '이요? 강호에서 모르는 사람이 없는' : '?'}"`,
    inf >= 2 && `이름을 듣자 ${nm}의 얼굴이 잠깐 굳었다. 소문을 들은 모양이다.`,
    r.crit && '말이 술술 나왔다. 둘이 같은 대목에서 웃었다.',
    ok ? (n.heart > 0.7 ? `"또 봐요." ${J(nm, '이가')} 먼저 그렇게 말했다.` : n.heart < 0.3 ? `${J(nm, '은는')} 짧게 이름만 알려 주고 돌아섰다. 그래도 한 번 뒤를 돌아보았다.` : `${J(nm, '이가')} 이름을 알려 주었다. 돌아오는 길 내내 그 목소리가 귀에 남았다.`)
       : `${J(nm, '이가')} 웃음을 참으며 고개를 숙였다. 싫은 얼굴은 아니었다.`);
}
function confessScene(P, n, ok) {
  const nm = n.name, sd = loveSide(P, n), war = P.era && P.era.dz && P.era.dz.war >= 0.5, deep = n.bond >= 50;
  const mem = LIFE.LOVE && LIFE.LOVE.memory(P, n); // 함께 지난 일 하나를 꺼낸다(2026-12-09 사용자 불만: 감정선 없이 고백)
  const say1 = lay(`${LOVE_AT[SEASON(P.month)] || '해 질 녘에'}, ${nm}에게 오래 품은 말을 꺼냈다.`, mem && `${mem}부터였는지도 모른다.`,
    `"${war ? '내일 칼을 들고 나설지 모른다. 그 전에 꼭 말해 두고 싶었다. ' : ''}${deep ? '네가 웃으면 하루가 다 괜찮아진다. ' : ''}좋아한다."`,
    sd.sect && '사문의 규율이 머리를 스쳤지만 말은 이미 나와 버렸다.');
  const say2 = ok ? lay(
      deep ? `${J(nm, '은는')} 한참 말이 없다가 내 소매 끝을 잡았다. "…늦었어요. 기다렸는데."` : `${J(nm, '이가')} 고개를 숙였다. 귀끝까지 붉었다. "나도요."`,
      (n.realm || 0) >= 2 && `칼을 쥐던 손이 내 손 위에 얹혔다. 굳은살이 따뜻했다.`,
      sd.status && `그러고는 작게 덧붙였다. "우리 집에서는 반기지 않을 거예요. 그래도요."`,
      sd.side && `"당신이 걷는 길이 무섭지 않다고는 못 하겠어요. 그래도 곁에 있을게요."`,
      '돌아오는 길, 손을 놓기가 아쉬웠다.')
    : lay(
      sd.blood ? `${J(nm, '은는')} 내 손을 오래 보았다. "그 손에 묻은 피가… 무서워요."` : sd.side ? `"당신이 가는 길과 내가 가는 길은 달라요." 조용한 목소리였다.` : sd.status ? `"우리 집이 허락할 리 없어요. 서로 아프기만 할 거예요."` : n.bond < 40 ? (P.year - (n.since ?? P.year) >= 5 ? (n.confY ? [`"그 말은 전에도 들었어요. 마음은 그대로예요." ${J(nm, '이가')} 미안한 얼굴로 고개를 저었다.`, `${J(nm, '이가')} 이번엔 대답 대신 한숨부터 쉬었다. "우리, 이제 이 이야기는 그만해요."`][Math.min(1, (n.noN || 0) - 1)] ?? `"그 말은 전에도 들었어요. 마음은 그대로예요." ${J(nm, '이가')} 미안한 얼굴로 고개를 저었다.` : `"오래 알았지만… 그런 마음은 아니에요." ${J(nm, '이가')} 눈을 피했다.`) : `"아직 당신을 잘 몰라요." ${J(nm, '이가')} 곤란한 듯 웃었다.`) : `"고마워요. 그런데 저는…" ${J(nm, '은는')} 끝내 말을 맺지 못했다.`,
      n.heart > 0.6 && '돌아서는 뒷모습이 떨리고 있었다.');
  /* 같은 사람에게 네 번 고백하고 네 번 같은 말로 거절당했다(2026-12-16 정독). 세 번 거절당하면 마음을 접는다 */
  let say3 = say2; if (!ok) { n.noN = (n.noN || 0) + 1; if (n.noN >= 3) { n.rels = n.rels.filter(r => r !== '마음에 둔 사람'); say3 = say2 + ' 돌아오는 길에 마음을 접었다. 더는 그 문 앞에 서지 않기로 했다.'; } }
  n.confY = P.year; return [say1, say3];
}
function proposeGift(P) {
  const mom = familyOf(P).find(b => b.rels.includes('어머니'));
  if (mom && !mom.alive && P.R() < 0.6) return '돌아가신 어머니가 남기신 옥가락지';
  return P.wealth >= 500 ? '장인에게 맡겨 만든 금봉잠' : P.wealth >= 80 ? '석 달 벌이를 털어 산 은비녀' : '밤새 직접 깎은 나무 비녀';
}
function loveOf(P) { return P.bonds.find(b => b.alive && b.rels.some(r => ['마음에 둔 사람', '정인', '혼약'].includes(r))); }
LIFE.loveOf = loveOf;
function* meetSomeone(P) {
  if (P.spouse || loveOf(P) || P.age < 16 || P.age > 45) return;
  // 2026-12-09 사용자 불만: 연인이 낯선 사람으로 감정선 없이 나타난다. 이미 가까운 사람(벗·사형제·동료·맞수·은인)에게 마음이 기우는 일을 먼저 본다
  const L = LIFE.LOVE, near = L ? L.nearOnes(P) : [], hiS = !!(L && L.high(P));
  if (near.length && P.R() < 0.25 + near.length * 0.05) { yield* L.nearScene(P, near.sort((a, b) => (b.bond || 0) - (a.bond || 0))[0]); return; }
  // 첫 만남에서 내게 끌렸던 사람(n.drawn)이 있으면 그 사람과 다시 마주칠 수 있다
  const drawn = P.bonds.concat(P.drawnL || []).find(b => b.drawn && b.alive && !b.captive && b.sex && Math.abs((b.age || P.age) - P.age) <= 10 && !(b.rels || []).some(r => ['원수', '배우자', '스승', '제자', '수하'].includes(r)) && !(b.spouseOf));
  const p = 0.1 * (0.5 + P.apt.풍모 / 100) * (1 + stageOf(P.fame) * 0.2) * (drawn ? 2.5 : 1) * (hiS && !drawn ? 0.5 : 1) * (near.length && !drawn ? 0.5 : 1); // 이름 높은 몸, 곁에 가까운 사람이 있는 몸은 길에서 낯선 사람에게 반하는 일이 드물다(2026-12-09)
  if (P.R() >= p) return;
  if (drawn && P.R() < 0.7) {
    drawn.drawn = false;
    const text = `${atText(P, pk(P, ['장터', '객잔', '나루터', '절 마당']))}에서 ${J(drawn.name, '을를')} 다시 만났다. 처음 보던 날 ${(drawn.temper || '').includes('수줍') || /shy/.test(LIFE.talkTone ? LIFE.talkTone(drawn) : '') ? '귀끝까지 붉어지던' : '나를 오래 바라보던'} 그 사람이다. ${J(drawn.name, '이가')} 먼저 웃었다. "또 뵙네요. …사실 그 뒤로 몇 번 이 길에 나와 봤어요."`;
    const ch = yield { ask: '다시 만난 사람', text, options: [['마음을 받아 준다', '마음에 둔 사람이 된다'], ['반갑게 인사만 한다', '']], who: drawn };
    say(P, text, 'love'); say(P, `▸ ${ch ? '반갑게 인사만 한다' : '마음을 받아 준다'}`, 'pick');
    if (ch === 1) { drawn.bond = (drawn.bond || 0) + 3; say(P, `${J(drawn.name, '은는')} 조금 서운한 얼굴로 웃었다. "그래도 다시 봐서 좋네요."`, 'muted'); return; }
    meet(P, drawn, '마음에 둔 사람'); drawn.bond = (drawn.bond || 0) + 15; drawn.heart = Math.max(drawn.heart || 0, 0.5); know(P, drawn, 1); if (L) { L.mark(P, drawn, '처음 마주치던 날'); L.mark(P, drawn, '해 질 때까지 함께 걷던 날'); }
    say(P, `그날 둘은 해가 질 때까지 걸었다. 처음 만난 날 이야기를 몇 번이고 했다.`, 'ok'); addAch(P, '첫 만남');
    return;
  }
  const sexW = P.sex === 'm' ? 'f' : 'm';
  let n, scene;
  if (hiS && P.R() < 0.6) { // 처지가 높으면 낯선 만남도 그 처지의 자리(연회)에서 그 처지의 사람과(2026-12-09)
    const f = L.fitMate(P);
    if (f) {
      const text = `${J(f.org, '이가')} 연 연회에 초대받았다. 술잔이 몇 순배 돈 뒤 ${J(f.name, '이가')} 내 자리로 와 잔을 채웠다. ${L.mateLine(f)}. "${P.flags.tianxiaWin ? '천하제일인 앞에서 잔을 드는 날이 올 줄은 몰랐습니다' : '이름은 오래 들었습니다'}." 눈을 피하지 않는 사람이었다.`;
      const ch = yield { ask: '눈에 들어온 사람', text, options: [['이야기를 나눈다', '풍모'], ['예만 갖추고 물러난다', '']], who: f };
      say(P, text, 'love'); say(P, `▸ ${ch ? '예만 갖추고 물러난다' : '이야기를 나눈다'}`, 'pick');
      if (ch === 1) return;
      const r = check(P, '풍모', 40); meet(P, f, '마음에 둔 사람'); f.bond = r.ok ? 15 : 6; know(P, f, 1); L.mark(P, f, '연회에서 잔을 나누던 밤');
      say(P, r.ok ? `밤이 깊도록 검 이야기를 했다. 헤어질 때 ${J(f.name, '이가')} 다음 비무 대회 날짜를 물었다.` : '말이 자꾸 끊겼다. 그래도 헤어질 때 그 사람이 한 번 돌아보았다.', r.ok ? 'ok' : ''); addAch(P, '첫 만남');
      return;
    }
  }
  if (P.member && P.R() < 0.35) { const mf = facDef(P.member.fid), gate = ['sect', 'clan'].includes(mf.lad); n = makeNpc(P, gate ? (sexW === 'f' ? '사매' : '사형') : (sexW === 'f' ? '같은 패의 여인' : '같은 패의 사내'), [-1, 0]); n.org = mf.n; scene = mf.lad === 'sect' ? ['같은 사문의', '연무장'] : mf.lad === 'clan' ? ['같은 세가의', '연무장'] : mf.lad === 'bandit' ? ['같은 산채의', '산채 마당'] : [`같은 ${mf.n}의`, '거리']; }
  else { scene = pk(P, MEET); n = makeNpc(P, sexW === 'f' ? '아가씨' : '젊은이', [-4, -1]); }
  n.sex = sexW; fleshOut(P, n);
  const text = `${atText(P, scene[1])}에서 ${scene[0].replace(new RegExp('^' + scene[1] + '에서 '), '')} ${n.sex === 'f' ? '여인' : '사내'} ${n.name}. 자꾸 눈길이 간다.`;
  // 2026-12-09 선택지 세분화: 얼굴이 아니어도 말솜씨·글·작은 선물로 다가갈 수 있다(가진 것에 따라)
  const way = [['말을 건다', '풍모', '풍모', 0], ['그냥 지나친다', '', null, 0]];
  if (baseOf(P, '지략') >= 65) way.push(['우스갯소리로 말을 붙인다', '말재주', '지략', 0]);
  if (baseOf(P, '학식') >= 65) way.push(['시 한 구절을 적어 건넨다', '학식', '학식', 0]);
  else if ((P.wealth || 0) >= 3) way.push(['작은 노리개를 사서 건넨다', '돈이 조금 든다', '풍모', 12]);
  const ch = yield { ask: '눈에 들어온 사람', text, options: way.slice(0, 4).map(w => [w[0], w[1]]), who: n };
  const W = way[ch] || way[0];
  say(P, text, 'love'); say(P, `▸ ${W[0]}`, 'pick');
  if (ch === 1) return;
  if (/노리개/.test(W[0])) P.wealth = Math.max(0, P.wealth - 0.5);
  const r = check(P, W[2], 40, W[3]);
  meet(P, n, '마음에 둔 사람'); n.bond = r.ok ? 12 : 4; know(P, n, r.ok ? 1 : 0); if (L) L.mark(P, n, '처음 말을 건네던 날');
  say(P, loveMeetScene(P, n, r), r.ok ? 'ok' : '');
  addAch(P, '첫 만남');
}
// 2026-12-09 선택지 세분화: 대회를 구경만 하던 자리에 처지가 여는 길(눈이 밝으면 수를 눈에 담고, 돈이 있으면 판돈을 건다)
function watchOpts(P) {
  const o = [];
  if (baseOf(P, '수읽기') >= 65 || (P.apt.오성 || 0) >= 60) o.push(['구경하며 쓸 만한 수를 눈에 담는다', '보는 눈이 조금 밝아질 것 같다']);
  const stake = Math.min(10, Math.round((P.wealth || 0) * 0.1 * 10) / 10);
  if (P.age >= 16 && stake >= 0.5) o.push([`${money(stake)}을 걸고 구경한다`, '보는 눈이 맞으면 돈이 불고, 틀리면 잃는다']);
  return o;
}
function watchDo(P, label) {
  if (/눈에 담는다/.test(label)) { grow(P, '수읽기', 0.016); if (P.R() < 0.25) grow(P, '이해', 0.01); say(P, P.flags.watchLine = pk(P, ['구석 자리에 앉아 끝까지 보았다. 이긴 사람보다 진 사람의 발이 더 많은 걸 가르쳐 주었다.', '사흘 내내 비무대 아래를 떠나지 않았다. 돌아와 마당에서 본 걸음을 몇 번이고 밟아 보았다.', '이번엔 이긴 사람의 첫 수만 보았다. 다들 첫 수에서 이미 반은 이겨 두고 있었다.', '옆자리 늙은 무인이 한 판마다 누가 이길지 맞혔다. 그 눈을 흉내 내며 끝까지 보았다.'].filter(x => x !== P.flags.watchLine)), 'ok'); return; }
  const m = /^(.+)을 걸고/.exec(label); if (!m) return;
  const stake = Math.min(10, Math.round((P.wealth || 0) * 0.1 * 10) / 10), win = P.R() < 0.4 + (baseOf(P, '수읽기') - 100) / 300;
  if (win) { P.wealth += stake; say(P, `내가 건 쪽이 이겼다. ${money(stake)}을 더 받았다.`, 'ok'); } else { P.wealth = Math.max(0, P.wealth - stake); say(P, pk(P, [`내가 건 쪽이 셋째 판에서 무너졌다. ${money(stake)}을 잃었다.`, `내가 건 쪽이 첫 합부터 밀렸다. ${money(stake)}이 남의 주머니로 갔다.`, `끝까지 버티던 내 쪽이 마지막에 무릎을 꿇었다. ${money(stake)}을 잃었다.`]), 'muted'); }
}
function* loveStep(P, sch) { if (P.plan === '폐관') return; // 문을 건 해에는 나들이·술자리가 없다
  const n = P._forceDate && P._forceDate.rels ? P._forceDate : loveOf(P); if (!n) return;
  const want = P._forceDate ? 1 : (sch.cnt.연애 || 0) > 0 ? 0.35 : 0.08; // 행동판에서 직접 만나러 가면 반드시 만난다
  if (P.R() >= want || n.dateY === P.year) return; // 한 해에 한 번만
  n.met = P.year; n.dateY = P.year;
  /* 같은 나들이를 같은 사람과 네 번 했다(2026-12-16 정독: 「함께 장을 보며 흥정을 했다」). 이미 한 것은 다 돌고 나서 다시 */
  const du = n.dateUsed || (n.dateUsed = []), dl = DATE.filter(d => !du.includes(d[0])); if (!dl.length) du.length = 0;
  const [txt, st, mem] = pk(P, dl.length ? dl : DATE); du.push(txt);
  const r = check(P, st, 45);
  n.bond += r.crit ? 15 : r.ok ? 9 : r.fum ? -5 : 2;
  if (r.ok) { know(P, n); if (LIFE.LOVE) LIFE.LOVE.mark(P, n, mem); }
  const deep = n.rels.some(x => ['정인', '혼약'].includes(x));
  say(P, `${txt.includes('{n}') ? txt.replace('{n}이', J(n.name, '이가')).replace('{n}', n.name) : `${J(n.name, '과와')} ${txt}`}. ${r.ok ? pk(P, deep ? ['말없이 걸어도 어색하지 않았다.', '헤어질 때 다음에 만날 날부터 정했다.', `${J(n.name, '이가')} 요즘 걱정거리를 먼저 털어놓았다.`, '둘이 아는 사람들 이야기로 해가 졌다.'] : ['한 걸음 가까워졌다.', '헤어질 때 손끝이 스쳤다.', '처음으로 둘이 크게 웃었다.', '돌아오는 길이 짧게 느껴졌다.']) : pk(P, ['말이 자꾸 엇갈렸다.', '사소한 일로 언성이 높아졌다.', '돌아오는 길 내내 말이 없었다.', `${J(n.name, '이가')} 딴생각을 하는 것 같았다.`])}`, 'love', P.month);
  if (n.rels.includes('마음에 둔 사람') && n.bond >= 30 && ((n.court && n.court.n >= 2) || n.wasClose) /* 함께 지난 일이 둘은 쌓여야 고백한다(2026-12-09) */ && !(n.confY > P.year - 2) && !(n.waitY > P.year - 2 * 2 ** Math.min(4, (n.waitN || 1) - 1)) && !(n.elseY > P.year - 3)) { // '아직이다'면 두 해, 딴 사람을 마음에 두었다는 말을 들었으면 세 해는 다시 묻지 않는다(2026-12-04 QA: 고백 다섯 번) // 거절당한 고백을 같은 해에 되풀이하지 않는다
    // 2026-12-09 선택지 세분화: 얼굴만이 아니라 글·선물·함께 지난 일로도 털어놓을 수 있다. 고른 길에 따라 받아 줄 가능성이 달라진다
    const way = [['마음을 털어놓는다', '받아 줄지는 모른다', 0, 1], ['아직은 미룬다', '', 0, 1]]; /* 「아직이다」였을 때 대응 층이 맨 끝 「마음을 접는다」를 물러서는 길로 읽었다(2026-12-22) */
    if (baseOf(P, '학식') >= 60) way.push(['밤새 쓴 서신으로 마음을 전한다', '말보다 글이 나을지도 모른다', (baseOf(P, '학식') - 50) / 250, 0]);
    if ((P.wealth || 0) >= 5) way.push(['노리개를 마련해 건네며 털어놓는다', '돈이 조금 든다', 0.05, 1]);
    if ((n.court && n.court.n >= 3) || n.wasClose) way.push(['둘이 자주 가던 곳에서 털어놓는다', '함께 지난 일이 힘이 될 것 같다', 0.06, 1]);
    // 2026-12-21 플레이: 「만나면 무조건 혼인해야 한다」. 미루기만 있고 그만두는 길이 없었다. 마음을 접는 길을 늘 둔다
    const wl = way.slice(0, 4).map(w => [w[0], w[1]]); wl.push(['마음을 접는다', '이 사람과는 여기까지다']);
    const ch = yield { ask: '고백', text: `${n.name}에게 마음을 털어놓을까? 지금은 ${BOND_STAGE(n.bond)}다.`, month: P.month, options: wl, who: n };
    if (ch === wl.length - 1) { n.rels = n.rels.filter(x => x !== '마음에 둔 사람'); if (!n.rels.length) n.rels.push('아는 사람'); n.bond = Math.min(n.bond, 25); say(P, `${J(n.name, '을를')} 마음에서 내려놓았다. 마주치면 인사는 하겠지만, 그 이상은 아니다.`, 'muted', P.month); return; }
    if (ch === 1) { n.waitY = P.year; n.waitN = (n.waitN || 0) + 1; } // 미룰수록 다시 묻는 틈이 두 해·네 해·여덟 해로 벌어진다
    if (ch !== 1) {
      const W = way[ch] || way[0]; if (/노리개/.test(W[0])) P.wealth = Math.max(0, P.wealth - 1);
      if (ch >= 2) say(P, `▸ ${W[0]}`, 'pick', P.month);
      const ok = n.heart + aptMod(P.apt.풍모, 200) * W[3] + W[2] + (n.bond - 30) / 100 > 0.45;
      n.confY = P.year; const [c1, c2] = confessScene(P, n, ok); say(P, c1, 'love', P.month);
      if (ok) { n.rels = n.rels.filter(x => x !== '마음에 둔 사람').concat('정인'); n.bond += 10; n.loverY = P.year; know(P, n); say(P, c2, 'big', P.month); addAch(P, '정인'); }
      else { n.bond -= 15; say(P, c2, 'ng', P.month); addAch(P, '짝사랑'); if (n.bond < 5) { n.rels = n.rels.filter(x => x !== '마음에 둔 사람'); say(P, '돌아오는 길에 오래 강을 보았다. 마음을 접기로 했다. 접힌 자리는 오래 아팠다.', 'muted', P.month); } }
    }
  } else if (n.rels.includes('정인') && !n.noWed && n.bond >= 60 && P.year - (n.loverY ?? n.since ?? 0) >= 1 && (!n.court || n.court.n >= 3 || n.wasClose) /* 정인으로 한 해는 지나고 함께 지난 일이 셋은 쌓여야 청혼한다(2026-12-09) */ && !(n.propWaitY > P.year - 2 * 2 ** Math.min(4, (n.propWaitN || 1) - 1)) /* '아직이다'면 두 해·네 해·여덟 해 뒤에 다시 묻는다 */ && !P.bonds.some(b => b !== n && b.alive && (b.rels || []).includes('배우자'))) { // 산 배우자가 있으면 청혼하지 않는다(2026-12-06 check_bonds_view 두 배우자)
    // 2026-12-09 선택지 세분화: 집안 어른께 먼저 인사드리는 길(처지가 벌어졌으면 벽이 낮아진다), 돈이 넉넉하면 예물부터 갖추는 길
    const po = [['청혼한다', ''], ['아직은 미룬다', '']]; /* 대응 층이 맨 끝 「헤어지자고 한다」를 물러서는 길로 읽지 않게(2026-12-22) */
    if (P.age >= 18 && (P.wealth || 0) >= 30) po.push(['예물을 갖추고 정식으로 청혼한다', '돈이 든다. 어른들의 반대가 누그러질 것 같다']);
    // 2026-12-21 플레이: 정인이 되면 혼인 말고 갈 데가 없었다. 혼인 없이 곁에 두는 길, 헤어지는 길을 늘 둔다
    const iNo = po.push(['혼인은 하지 않겠다고 털어놓는다', '곁에는 남는다. 서운해할 것이다']) - 1, iBreak = po.push(['헤어지자고 한다', '정인의 연을 끊는다']) - 1;
    const ch0 = yield { ask: '청혼', text: `${J(n.name, '과와')} 백년가약을 맺을까?`, month: P.month, options: po, who: n };
    if (ch0 === iNo) { n.noWed = P.year; n.bond -= 10; say(P, `${n.name}에게 혼례는 올리지 않겠다고 말했다. ${J(n.name, '은는')} 한참 말이 없다가 고개를 끄덕였다. "…곁에 있게만 해 줘." 그 뒤로 혼인 이야기는 둘 다 꺼내지 않았다.`, 'muted', P.month); return; }
    if (ch0 === iBreak) { n.rels = n.rels.filter(x => x !== '정인').concat('헤어진 사람'); n.bond = Math.min(n.bond, 10) - 10; say(P, `${n.name}에게 그만 만나자고 했다. ${J(n.name, '은는')} 울지 않았다. "언젠가 그 말을 할 줄 알았어." 돌아서는 등이 오래 눈에 밟혔다.`, 'ng', P.month); return; }
    const formal = ch0 === 2 && po[2]; if (formal) { P.wealth = Math.max(0, P.wealth - Math.min(30, P.wealth * 0.2)); n.blessed = true; say(P, '예물을 갖춰 중매를 넣었다. 양가 어른들이 마주 앉아 날을 받았다.', 'love', P.month); }
    const ch = formal ? 0 : ch0;
    if (ch !== 0) { n.propWaitY = P.year; n.propWaitN = (n.propWaitN || 0) + 1; }
    if (ch === 0) {
      const mine = LIFE.LOVE && LIFE.LOVE.mine(P, n) && !n.blessed; // 내 처지가 한참 위면 반대하는 쪽은 내 집안이다(2026-12-09)
      const gap = !n.blessed && (Math.abs(P.align - (n.t === '사' ? -30 : n.t === '마' ? -60 : 10)) > 60 || (P.origin.status === '천민') !== /천민|노비/.test(n.from || '') || n.rels.includes('원수')) || mine;
      const mem = LIFE.LOVE && LIFE.LOVE.memory(P, n);
      const gift = proposeGift(P); say(P, `${J(gift, '을를')} 품에 넣고 ${J(n.name, '을를')} 찾아갔다.${mem ? ` ${J(mem, '을를')} 이야기하다 말이 끊겼다.` : ''} 내가 물었다. "평생을 함께해 주겠느냐." 내민 손이 떨렸다.`, 'love', P.month);
      if (mine) { n.rels = n.rels.filter(x => x !== '정인').concat('혼약'); P.flags.loveGap = true; say(P, `${J(n.name, '은는')} 두 손으로 그것을 받아 가슴에 댔다. "네." 그러고는 작게 덧붙였다. "${LIFE.LOVE.house(P).n}의 어른들이 나를 받아 주실까요." 혼약은 맺었지만 가문 어른들의 눈이 곱지 않다.`, 'big', P.month); }
      else if (gap) { n.rels = n.rels.filter(x => x !== '정인').concat('혼약'); P.flags.loveGap = true; say(P, `${J(n.name, '은는')} 두 손으로 그것을 받아 가슴에 댔다. "네." 그러고는 웃다가 이내 얼굴이 흐려졌다. "그런데 우리 집에서는…" 혼약은 맺었지만 집안의 반대가 거세다.`, 'big', P.month); }
      else { say(P, `${J(n.name, '은는')} 대답 대신 ${J(gift, '을를')} 받아 들고 오래 들여다보았다. "이거, 평생 하고 다닐 거예요."`, 'big', P.month); yield* wed(P, n); }
    }
  } else if (n.rels.includes('혼약')) { // 혼약 뒤의 벽은 의지 판정 한 번이 아니라 내가 고르는 길로 넘는다. 누가 반대하는지도 처지를 따른다(engine/romance.js LOVE.barAsk, 2026-12-09)
    if (LIFE.LOVE) yield* LIFE.LOVE.barAsk(P, n, wed);
  }
}
function* wed(P, n) {
  if (P.spouse && P.spouse !== n && P.spouse.alive !== false && (P.spouse.rels || []).includes('배우자')) { say(P, `이미 ${kinWord(P, P.spouse)} ${J(P.spouse.name, '이가')} 있다. 혼례는 올리지 않았다.`, 'muted', P.month); return; } // 26단계: 산 배우자가 있으면 다시 혼인하지 않는다
  if (['자식', '아버지', '어머니', '형제자매', '손주'].some(r => (n.rels || []).includes(r))) return;
  { const mo = LIFE.SOC && LIFE.SOC.mourning(P); if (mo) { say(P, `${J(mo.name, '을를')} 보낸 지 세 해가 지나지 않았다. 혼례는 미루었다.`, 'muted', P.month); return; } } // 사별 뒤 재혼은 3년 뒤부터(p26-bonds 7장)
  if (!P.bonds.includes(n)) meet(P, n); // 혼담으로 온 사람이 인연 목록에 없이 배우자가 되던 것(2026-12-09)
  n.rels = n.rels.filter(x => !['정인', '혼약', '마음에 둔 사람'].includes(x)).concat('배우자', '가족');
  n.family = true; n.home = P.place;
  P.spouse = n; P.married = P.year; know(P, n, 5); ruleBreak(P, '혼인');
  // 혼례의 자리: 살아 있는 부모·스승·벗이 앉고, 없으면 빈자리가 보인다
  const kin = familyOf(P).filter(b => b.alive && !b.apart && (b.rels.includes('아버지') || b.rels.includes('어머니')));
  const mas = relPeople(P, ['스승']).find(b => b.alive), fr = P.bonds.find(b => b.alive && b.rels.some(r => ['벗', '의형제'].includes(r)));
  const seats = [];
  if (kin.length) seats.push(kin.length === 2 ? '부모님이 나란히 앉아 연신 눈가를 훔쳤다' : `${kinWord(P, kin[0])}께서 혼자 자리를 지키셨다`);
  else seats.push('부모님 자리는 비워 두고 위패를 올렸다');
  // 파문당했거나 공적으로 쫓기는 몸이면 사부는 오지 못한다(2026-12-02 QA)
  if (mas && (P.flags.expelled || P.flags.gongjeok)) seats.push(`사부의 자리는 비워 두었다. ${P.flags.gongjeok ? '공적으로 쫓기는 제자의 혼례에 올 수 없는 분이다' : '파문당한 제자의 혼례에 올 수 없는 분이다'}`);
  else if (mas) seats.push(`사부 ${J(mas.name, '이가')} 축사 대신 술잔을 들어 이놈을 잘 부탁한다는 한마디만 했다`);
  if (fr) seats.push(`${J(fr.name, '은는')} 취해서 밤새 노래를 불렀다`);
  say(P, `${J(n.name, '과와')} 혼례를 올렸다. ${seats.join('. ')}. 붉은 초가 새벽까지 탔다.`, 'big', P.month);
  P.events.push(`${P.age}세에 ${J(n.name, '과와')} 혼인했다`);
  /* 혼례를 올린 다음 달에 다른 정인과 장을 보고, 이듬해 그 정인과 야반도주(2026-12-17 정독). 혼례로 다른 정인과의 사이는 끝난다 */
  for (const o of P.bonds.filter(b => b !== n && b.alive !== false && (b.rels || []).some(r => ['정인', '혼약'].includes(r)))) { o.rels = o.rels.filter(r => !['정인', '혼약', '마음에 둔 사람'].includes(r)).concat('헤어진 사람'); o.bond = (o.bond || 0) - 30; say(P, `${J(o.name, '은는')} 혼례 소식을 남에게서 들었다. 그 뒤로 다시 나를 찾지 않았다.`, 'muted', P.month); }
  addAch(P, '혼례');
}
// 중매·세가 혼담은 선을 보는 만남으로 시작한다
function* matchmaking(P) {
  if (P.spouse || loveOf(P) || P.age < 18 || P.age > 38) return;
  if (P.flags.matchSelf > P.year - 5) return; // "제 짝은 제가 고릅니다" 뒤 다섯 해는 주선이 오지 않는다
  if (P.R() >= 0.06 * (1 + stageOf(P.fame) * 0.3) * (P.flags.matchPush >= P.year - 1 ? 5 : 1)) return;
  const sexW = P.sex === 'm' ? 'f' : 'm', L = LIFE.LOVE;
  // 2026-12-09 사용자 불만: 천하제일인·명문 직계에게 주선이 한참 아래 사람을 잇는다. 처지가 높으면 집안이 동맹·숙적을 따져 이름 있는 집안의 자제를 고른다
  const fit = L && L.high(P) ? L.fitMate(P) : null;
  if (fit) {
    const hf = L.house(P), pw = L.pow(P), n = fit;
    const broker = makeNpc(P, hf ? `${hf.n}의 총관` : '혼담을 전하러 온 총관', [0, 0], { sex: 'm', band: [0, 1], martial: false }); broker.age = 50 + Math.floor(P.R() * 10);
    const text = `${hf ? `${hf.n}의 어른들이` : '어른들이'} 혼처를 골랐다. ${n.matchWhy}. 상대는 ${L.mateLine(n)}. 총관이 그쪽 집안의 서찰을 내밀었다. "선 자리만이라도 보시지요."`;
    const ch = yield { ask: '혼담', text, options: [['선을 본다', '만나서 정한다'], ['내 짝은 내가 고르겠다고 한다', pw.top ? '누구도 내 혼사를 대신 정하지 못한다. 몇 해는 혼담이 오지 않는다' : '어른들이 서운해한다. 몇 해는 혼담이 오지 않는다'], ['거절한다', '그쪽 집안이 서운해한다']], who: n, people: [broker, n] };
    say(P, text, 'love'); say(P, `▸ ${['선을 본다', '내 짝은 내가 고르겠다고 한다', '거절한다'][ch] || '선을 본다'}`, 'pick');
    if (ch === 1) { P.flags.matchSelf = P.year; if (!pw.top) for (const b of familyOf(P).filter(b => b.alive && (b.rels.includes('아버지') || b.rels.includes('어머니')))) b.bond -= 3; say(P, `"제 짝은 제가 고릅니다." 총관이 서찰을 도로 품에 넣었다. ${pw.top ? '그 뒤로 가문에서 혼담 이야기를 꺼내는 사람이 없었다.' : '어른들은 혀를 찼지만 몇 해는 두고 보기로 했다.'}`, 'muted'); return; }
    if (ch === 2) { if (n.fid) repAdd(P, n.fid, -5); say(P, `${n.org} 쪽에 정중한 거절의 글을 보냈다. 답장은 짧았다.`, 'muted'); return; }
    meet(P, n, '마음에 둔 사람'); n.bond = 25; know(P, n, 2); L.mark(P, n, '선을 보던 날');
    say(P, `${n.org}의 후원 정자에서 ${J(n.name, '과와')} 마주 앉았다. ${n.temper ? `${J(n.temper, '은는')} 사람이었다. ` : ''}처음에는 둘 다 찻잔만 보다가, 무공 이야기가 나오자 말이 풀렸다. 혼인은 서두르지 않기로 했다.`, 'love');
    return;
  }
  const rich = stageOf(P.fame) >= 2 && P.R() < 0.5;
  const n = makeNpc(P, rich ? (sexW === 'f' ? '세가의 아가씨' : '세가의 공자') : (sexW === 'f' ? '이웃 처녀' : '이웃 총각'), [-3, -1], { sex: sexW });
  n.sex = sexW; fleshOut(P, n); if (rich) { const f = pk(P, G.FACTIONS.filter(x => x.cat === '세가')); n.org = f.n; n.name = (f.sur || '') + n.name.slice(1); }
  const text = rich ? `${n.org}에서 혼담을 넣었다. 선을 보자 한다. 상대는 ${n.name}.` : `중매쟁이가 ${J(n.name, '과와')}의 선 자리를 가져왔다.`;
  const broker = makeNpc(P, rich ? '혼담을 전하러 온 중매인' : '동네 중매인', [0, 0], { sex: 'f', band: [0, 0], martial: false });
  broker.age = 45 + Math.floor(P.R() * 10);
  const ch = yield { ask: '혼담', text, options: [['선을 본다', '만나서 정한다'], ['거절한다', '']], who: n, people: [broker, n] };
  say(P, text, 'love'); say(P, `▸ ${ch ? '거절한다' : '선을 본다'}`, 'pick');
  if (ch === 1) return;
  meet(P, n, '마음에 둔 사람'); n.bond = 15 + (rich ? 10 : 0); know(P, n, 2); if (L) L.mark(P, n, '선을 보던 날');
  say(P, `${J(n.name, '과와')} 마주 앉았다. ${n.temper ? `${J(n.temper, '은는')} 인상이었다. ` : ''}${broker.name} 중매인이 "젊은 사람들끼리 이야기하라"며 자리를 비우자 한동안 찻잔 소리만 났다. ${rich ? '먼저 입을 연 쪽은 그쪽이었다' : n.sex === 'f' ? '먼저 입을 연 쪽은 그 처녀였다' : '먼저 입을 연 쪽은 그 총각이었다'}. "선 자리는 처음이라… 무슨 말을 해야 할지 모르겠네요." 그 말에 둘이 같이 웃었다.`, 'love'); /* 한 줄로 끝나던 선 자리(2026-12-22) */
}

// ---------- 관계와 관계도(10단계 9-15) ----------
const REL_COLOR = { 스승: '#a07a1c', 제자: '#33577a', 정인: '#c0507a', 배우자: '#c0507a', 혼약: '#c0507a', '마음에 둔 사람': '#d98aa6', 벗: '#2f6b57', 의형제: '#1f8a5a', 맞수: '#c8473a', 원수: '#8f1d14', 수하: '#7a4f1a', 은인: '#6a8a2f' };
LIFE.REL_COLOR = REL_COLOR;
function facIdByName(P, name) {
  if (!name) return null;
  const f = G.FACTIONS.find(x => x.n === name); if (f) return f.id;
  if (P.world) { const w = P.world.list.find(x => x.n === name); if (w) return w.id; }
  return null;
}
function repAdd(P, fid, v, noSpread) { if (!fid) return; P.rep[fid] = clamp((P.rep[fid] || 0) + v, -100, Math.min(LIFE.SOC ? LIFE.SOC.repCap(P, fid) : 100, LIFE.MAD ? LIFE.MAD.repCap(P, fid) : 100)); /* 마공·사공 정파 상한 0, 마두 낙인 −50(engine/madness.js) */ if (!noSpread && LIFE.SOC && Math.abs(v) >= 5) LIFE.SOC.repSpread(P, fid, v); } // 파문·배신한 곳 상한 −50, 동맹·숙적에 30% 번짐(engine/society.js)
LIFE.repOf = (P, fid) => P.rep[fid] || 0;
// 자취를 감춘 사람(사가에서 '그날 그는 보이지 않았다')은 다시 나타나기 전까지 일상 사건에 끼지 않는다
function relPeople(P, rels) { return P.bonds.filter(b => b.alive && !b.gone && b.rels.some(r => rels.includes(r)) && (!LIFE.V3 || LIFE.V3.canCast(P, b, { speak: false }))); }
const TEACH_AWAY = ['{who}에게서 서신이 왔다. 몸 성히 지내라는 말뿐이었다.', '{who}의 소식을 인편으로 들었다. 요즘은 제자를 더 받지 않는다고 한다.', '{who}에게 철 지난 햇차를 한 봉 부쳤다. 받았다는 기별만 왔다.', '지나는 길에 {who}의 안부를 물었다. 아직 정정하다고 한다.', '{who}가 일러 준 구결 한 줄이 문득 떠올랐다.', '{who}에게 서신을 띄웠다. 답은 짧았지만 글씨가 반가웠다.'];
const TEACH_LINES = ['스승 {who}가 새벽 수련을 지켜보다 손목 각도를 고쳐 주었다.', '{who}가 차를 따르며 옛 싸움 이야기를 들려주었다.', '{who}에게 초식 하나를 열 번 넘게 퇴짜 맞았다.', '{who}가 말없이 나뭇가지로 땅에 검로를 그려 보였다.', '{who}와 밤새 운기의 이치를 두고 이야기를 나눴다.', '{who}가 처음으로 술 한 잔을 따라 주었다.', '{who}에게 꾸지람을 들었다. 마음이 들떠 있다고.', '{who}의 심부름으로 산 아래 마을에 다녀왔다.', '{who}가 내 칼을 받아 들고 한참을 들여다보았다.', '{who}가 아프다. 탕약을 달여 올렸다.'];
// 관계별 발전(칸을 쓴 달에 한 번)
function* bondStep(P, sch) { if (P.plan === '폐관'||P.captivity||P.jail) return; // 문을 건 해에는 나들이·술자리가 없다
  const c = sch.cnt;
  // 스승
  const teachers=relPeople(P,['스승']),T=teachers.find(n=>!LIFE.CONT||LIFE.CONT.contact(P,n)==='visit')||teachers.find(n=>LIFE.CONT?.contact(P,n)==='letter');
  if (T && P.R() < ((c.스승 || 0) ? 0.3 : P.member ? 0.06 : 0.03)) {
    T.bond += Math.round((3 + Math.floor(P.R() * 4)) * bondRate(P)); know(P, T);
    // 해마다 같은 줄이 반복되지 않게: 열 가지 장면 가운데 하나, 그것도 절반만 적는다
    const away = LIFE.CONT?.contact(P,T)==='letter' || (T.fid != null ? (!P.member || P.member.fid !== T.fid) : (!!(P.member && !['고용', '객경'].includes(P.member.kind)) || (!!T.home && T.home !== P.place))); // 사문을 떠났으면 곁에서 가르칠 수 없다. 문파 없는 스승도 내가 다른 사문에 들었거나 사는 곳이 다르면 서신으로만(2026-12-09 QA: 열다섯에 떠난 사부가 서른 해 뒤에도 손목 각도를 고쳐 준다)
    if (!away && LIFE.TI && LIFE.TI.weaker(P, T) && !(T.tk && T.tk.yielded) && P.R() < 0.4) { yield* LIFE.TI.seniorAsk(P, T, '스승'); if (!P.alive) return; } // 스승보다 강해졌는데 스승이 짚는다
    else if (P.R() < 0.5 && !(away && P.flags.tAwayY > P.year - 3) && (!away || (P.flags.tAwayY = P.year))) { const ls = !away && LIFE.lesson && P.R() < 0.6 ? LIFE.lesson(P, T) : null; say(P, ls || fill((l0 => { const u = P.flags.teachSeen || (P.flags.teachSeen = []); let c = l0.filter(x => !u.includes(x)); if (!c.length) { u.length = 0; c = l0; } const t = pk(P, c); u.push(t); return t; })((away ? TEACH_AWAY : TEACH_LINES).filter(x => (P.age >= 16 || !/술/.test(x)) && (!/칼|검로/.test(x) || ['검', '도'].includes(((mainArt(P) || {}).def || {}).k)))) /* 스승 안부 줄이 다 돌기 전에 되풀이됐다(2026-12-16 정독) */, T.name, ''), 'bond', P.month); }
    if (!away && T.bond >= 30 && !T.taught1) { T.taught1 = 1; giveArt(P, GRADES[Math.min(5, COMMON_GRADE[T.realm] || 0)], T, `스승 ${T.name}에게서 전수받았다`); }
    if (!away && T.bond >= 85 && T.realm > P.realm && !T.taught2) { T.taught2 = 1; giveArt(P, GRADES[Math.min(5, (COMMON_GRADE[T.realm] || 0) + 1)], T, `스승 ${T.name}의 비전으로 받았다`); addAch(P, '비전을 잇다'); }
  }
  // 벗
  const F = relPeople(P, ['벗', '의형제']).filter(n=>!LIFE.CONT||LIFE.CONT.contact(P,n)==='visit');
  if (F.length && P.R() < ((c.벗 || 0) ? 0.3 : 0.02)) {
    const f = pk(P, F); f.met = P.year; f.bond += 3 + Math.floor(P.R() * 5); know(P, f);
    if (f.lineY !== P.year) { f.lineY = P.year; const ft = LIFE.friendTalk && P.R() < 0.55 ? LIFE.friendTalk(P, f) : ''; /* 같은 벗과 한 해에 한 장면만 */ say(P, `${(l => { let c = l.filter(x => !(f.lnSeen || []).includes(x)); if (!c.length) { f.lnSeen = []; c = l; } const t = pk(P, c); (f.lnSeen = f.lnSeen || []).push(t); return t; })(P.age < 15 && f.age != null && f.age >= 18 ? [`${J(f.name, '이가')} 찾아와 강호 이야기를 들려주었다`, `${f.name}에게 초식 하나만 보여 달라고 졸랐다`, `${J(f.name, '이가')} 장에서 엿을 사 들고 왔다`] : P.age < 15 || (f.age??28)<15 ? [`${J(f.name, '과와')} 해 질 때까지 냇가에서 놀았다`, `${J(f.name, '과와')} 뒷산에 올라 산딸기를 땄다`, `${J(f.name, '이가')} 몰래 찾아와 곶감을 나눠 먹었다`, `${J(f.name, '과와')} 공터에서 막대기로 칼싸움을 했다`] : [`${J(f.name, '과와')} 술잔을 기울였다`, `${J(f.name, '과와')} 함께 산을 올랐다`, `${J(f.name, '이가')} 찾아와 밤새 이야기를 나눴다`, `${J(f.name, '과와')} 비무로 손을 섞었다`])}.${ft ? ' ' + ft : ''}`, 'bond', P.month); }
    if (f.rels.includes('벗') && !f.rels.includes('의형제') && f.bond >= 60 && !(f.swornAskY > P.year - 2 * 2 ** Math.min(3, (f.swornAskN || 1) - 1))) { // '벗으로 남는다'면 두 해·네 해·여덟 해 뒤에야 다시 묻는다(2026-12-04 QA: 석 달 내리 물음)
      f.swornAskY = P.year;
      // 2026-12-09 QA: 「의형제를 맺을까?」 한 줄과 두 갈래뿐이었다. 그 사람이 먼저 말을 꺼내는 장면으로, 살림·다른 의형제·나이 차에 따라 길이 갈린다
      const sworn = relPeople(P, ['의형제']).filter(x => x !== f && x.alive), older = (f.age || P.age) - P.age;
      const lead = pk(P, [`${J(f.name, '이가')} 술잔을 내려놓고 한참 나를 보았다. "우리 사이에 벗이라는 말은 좀 가볍지 않나."`, `밤길을 함께 걷다 ${J(f.name, '이가')} 걸음을 멈췄다. "오래 알고 지내며 마음이 쌓였군. 앞으로도 등을 맡길 사이가 되고 싶다. 형제로 지내자."`, `${J(f.name, '이가')} 낡은 칼집을 풀어 내밀었다. "이걸 너한테 맡기고 싶다. 형제끼리라면."`]);
      const O = [['결의형제를 맺는다', '생사를 함께한다'], ['그대로 벗으로 남는다', '']]; /* 대응 층이 맨 끝 수(셋이 맺기 등)를 물러서는 길로 읽지 않게(2026-12-22) */
      if (P.wealth >= 3) O.push(['사당에 술상을 차리고 정식으로 결의한다', '돈이 든다. 소문이 난다']);
      if (sworn.length) O.push([`${sworn[0].name}까지 불러 셋이 함께 맺는다`, '의형제끼리도 가까워진다']);
      else if (Math.abs(older) >= 12) O.push([older > 0 ? '형제는 과하다며 형님으로만 모시겠다고 한다' : '아우로 거두겠다며 웃는다', '나이에 맞는 사이']);
      const ch = yield { ask: '결의', text: `${lead} 지금은 ${BOND_STAGE(f.bond)}다.`, month: P.month, options: O.slice(0, 4), who: f };
      const pick = (O[ch] || O[0])[0];
      if (ch === 0) { f.rels.push('의형제'); say(P, `${J(f.name, '과와')} 의형제를 맺었다.`, 'big', P.month); addAch(P, '결의형제'); }
      else if (/사당에 술상/.test(pick)) { const cost = Math.min(30, Math.max(1, Math.round(P.wealth * 0.05))); P.wealth -= cost; f.rels.push('의형제'); f.bond += 8; addFame(P, 15); say(P, `사당 앞에 술상을 차리고 향을 피웠다. "한날한시에 나지 못했으나 한날한시에 죽기를 바란다." 구경하던 장꾼들이 그 이야기를 장터에 옮겼다.`, 'big', P.month); addAch(P, '결의형제'); }
      else if (/셋이 함께/.test(pick)) { f.rels.push('의형제'); f.bond += 4; sworn[0].bond += 6; say(P, `${J(sworn[0].name, '이가')} 달려와 셋이 한자리에서 잔을 나눴다. "형제가 하나 늘었구나."`, 'big', P.month); addAch(P, '결의형제'); }
      else if (/형님으로만|아우로/.test(pick)) { f.bond += 5; if (!f.rels.includes('의형제')) f.rels.push('의형제'); say(P, older > 0 ? `${J(f.name, '이가')} 껄껄 웃었다. "형님이든 형제든 같은 말이다." 그날부터 형님이라 불렀다.` : `${J(f.name, '이가')} 머리를 긁적였다. "아우라도 좋소." 그날부터 아우가 하나 생겼다.`, 'big', P.month); }
      else f.swornAskN = (f.swornAskN || 0) + 1;
    }
  }
  // 제자
  const D = relPeople(P, ['제자']);
  if (D.length && P.R() < ((c.제자 || 0) ? 0.35 : 0.05)) {
    const d = pk(P, D); d.met = P.year; d.bond += 6; know(P, d);
    if (P.realm > d.realm && d.realm < realmCap(P, d) && P.R() < 0.25) { d.realm++; say(P, `제자 ${J(d.name, '이가')} ${REALMS[d.realm]}에 올랐다.`, 'ok', P.month); if (d.realm >= 3) addFame(P, 300 * d.realm); }
    else { /* 해마다 같은 「무공을 가르쳤다」 한 줄이 열한 번 나왔다(2026-12-16 정독). 무엇을 했는지로 나누고 바로 앞 줄은 피한다 */
      const DL = [`제자 ${d.name}에게 무공을 가르쳤다.`, `제자 ${J(d.name, '이가')} 펼치는 초식을 하나하나 바로잡아 주었다.`, `제자 ${d.name}에게 다음 구결을 풀어 주었다.`, `새벽마다 제자 ${J(d.name, '과와')} 대련했다. 손이 닿을 때마다 버릇 하나씩을 짚었다.`, `막힌 대목을 들고 온 제자 ${J(d.name, '과와')} 한나절을 마주 앉았다.`, `제자 ${J(d.name, '이가')} 혼자 하는 수련을 멀찍이서 지켜보았다. 오늘은 한마디만 했다.`];
      if (d.teachY == null || P.year - d.teachY >= 4) { d.teachY = P.year; d.teachN = (d.teachN || 0) + 1; /* 제자를 가르친 줄이 한 생에 서른 번(2026-12-17 정독). 네 해에 한 번만 적고, 제자가 자랄수록 짚어 줄 것이 준다 */
        const grown = d.teachN >= 4 || (d.realm || 0) >= P.realm - 1, GL = [`제자 ${J(d.name, '은는')} 이제 내가 짚어 줄 것이 많지 않다. 펼치는 초식을 보고 고개만 끄덕였다.`, `제자 ${J(d.name, '이가')} 아래 아이들을 가르치는 것을 보았다. 내 버릇까지 그대로 옮겨 가고 있었다.`, `제자 ${J(d.name, '이가')} 제 나름으로 바꾼 초식을 펼쳐 보였다. 내가 가르친 것보다 나은 데가 있었다.`];
        say(P, fresh(P, 'disc_' + d.name, grown ? GL : DL), 'bond', P.month); } }
    if (d.realm > P.realm && P.realm >= 2) { addAch(P, '청출어람(제자)'); gainTrait(P, '제자를 넘겨준 스승', `제자 ${J(d.name, '이가')} 나를 넘어섰다.`); }
  }
}
// 인물의 한 해: 나이·죽음·경지, 원수와 맞수의 재방문
// ---------- 문파 규율(9-28): 세력의 rules를 어기면 경고가 쌓이고, 넘치면 파문이다 ----------
function rivalOf(P) {
  const me = P.member && facDef(P.member.fid); if (!me) return null;
  const ids = (G.RIVALS || []).filter(p => p.includes(me.id)).map(p => p[0] === me.id ? p[1] : p[0]);
  const foes = { 정: ['사', '마'], 사: ['정'], 마: ['정'], 중: ['사'] }[me.t] || [];
  // 14단계 2-4: 숙적 말고는 가까운 적대 세력만. 먼 땅의 세력 사람이 동네 장터에 나타나지 않게 한다
  const here = G.PLACES2[P.place], dist = f => { const q = G.PLACES2[f.at]; return q && here ? Math.hypot(q.x - here.x, q.y - here.y) : 999; };
  const pool = ids.map(facDef).filter(f => f && factionAlive(P, f.id) && dist(f) <= 300).concat(G.FACTIONS.filter(f => foes.includes(f.t) && (f.prestige || 0) >= 1 && factionAlive(P, f.id) && dist(f) <= 200));
  return pool.length ? pk(P, pool) : null;
}
function ruleBreak(P, kind, why, ctx = {}) {
  const m = P.member; if (!m || m.kind === '객경') return;
  const f = facDef(m.fid), rules = (f && f.rules) || [];
  // 무리 싸움·전장에서 적을 벤 것은 사사로운 살생이 아니다. 계율당도 묻지 않는다(2026-12-09 사용자: 전쟁 중인데 숨통 끊었다고 경고). 몰래 끝낸 일·숨긴 일은 그대로 따진다
  if (kind === '살생' && ctx.battle && !ctx.secret && !ctx.tried) return;
  if (kind === '살생' && ctx.n && f && f.t === '정' && (ctx.n.t === '마' || /마교|마두|혈교|마인/.test(`${ctx.n.role || ''}${ctx.n.org || ''}`)) && !ctx.secret && !ctx.tried) return; // 정파 사문의 살생 금지는 마도에게 미치지 않는다(정해진 예외)
  if (kind === '살생' && rules.includes('살생 금지')) {
    // 아무도 모르게 끝냈으면 지금은 아무 일도 없다. 다만 묻어 둔 일은 남는다(해마다 드러날 수 있다)
    if (ctx.secret) { (P.hiddenSins = P.hiddenSins || []).push({ y: P.year, n: ctx.n ? ctx.n.name : '그', at: atText(P) }); return; }
    // 참작(2026-12-02): 상대가 먼저 목숨을 노렸고 마도·사파·살수였다면 계율당이 사정을 듣는다. 숨기려 했으면 들어 주지 않는다
    if (ctx.excuse && !ctx.tried) {
      const elder = (relPeople(P, ['스승']).find(b => b.alive && !b.captive) || {}).name;
      const r = check(P, '풍모', 50, P.merit / 8 + (elder ? 10 : 0));
      say(P, `계율당에 불려 갔다. 계율 장로가 물었다. "${ctx.n ? J(ctx.n.name, '이가') : '그자가'} 먼저 칼을 뽑았느냐." ${elder ? `${J(elder, '이가')} 옆에서 거들었다. "제 제자가 살아 돌아온 것만도 다행입니다."` : '증인을 세워 그날 일을 아뢰었다.'}`, 'act');
      if (r.ok) { P.merit = Math.max(0, P.merit - 3); say(P, '장로가 한참 말이 없다가 붓을 놓았다. "목숨을 지킨 칼이다. 다만 살생은 살생이니, 면벽 사흘로 마음을 씻어라." 경고는 남지 않았다.', 'muted'); return; }
      say(P, '"사정은 알겠다. 그래도 계율은 계율이다." 장로가 고개를 저었다.', 'ng');
    }
  }
  const hit = { 살생: rules.includes('살생 금지') || (rules.some(r => /사사로운 살생/.test(r)) && !(ctx.excuse && !ctx.tried) && P.R() < 0.6) /* 먼저 목숨을 노린 자를 벤 것은 사사로운 살생이 아니다(2026-12-09) */, 전수: rules.some(r => /무단 전수|유출 금지/.test(r)), 명예: rules.includes('가문 명예'), 혼인: rules.some(r => /혼인 금지/.test(r)) && (m.kind === '정식'), 음주: rules.includes('음주 금지'), 내통: rules.some(r => /내통 금지|배신 금지/.test(r)), 문규: true }[kind];
  if (!hit) return;
  m.warn = (m.warn || 0) + 1 + (ctx.tried || ctx.hid ? 1 : 0);
  if (ctx.tried || ctx.hid) say(P, '숨기려 한 죄가 더해졌다.', 'ng');
  say(P, `${f.n}의 규율(${{ 문규: '문규', 명예: '가문 명예', 전수: '비전 무공 무단 전수 금지' }[kind] || kind + ' 금지'})을 어겼다${why ? ' — ' + why : ''}. ${['', '첫', '두', '세', '네', '다섯'][m.warn] || '거듭된'} 번째 경고다.`, 'ng');
  repAdd(P, m.fid, -10); P.merit = Math.max(0, P.merit - 10);
  if (m.warn >= 2) {
    // 두 번째부터는 공적과 말솜씨로 근신에 그칠 수 있다. 근신을 받고도 또 어기면 파문
    if (!m.confined && P.merit >= 30 && check(P, '풍모', 55, P.merit / 10).ok) { m.confined = true; m.warn = 1; P.merit -= 30; addAch(P, '근신'); say(P, `공적을 참작해 근신 처분에 그쳤다. 한 해 동안 산문 밖을 나가지 못한다.`, 'ng'); P.flags.confinedY = P.year; }
    else expel(P, `${{ 문규: '문규', 명예: '가문의 명예', 전수: '비전 전수 금지' }[kind] || kind + ' 금지'}를 거듭 어겨`);
  }
}
// 장문인·장로를 산문 밖으로 내쫓지는 않는다. 장로회가 열려 자리에서 끌어내린다(2026-12-03 사용자: 문파 최고수나 장문인이 파문당하는 것은 우습다). 한 번 끌어내려진 뒤 또 일을 내면 그때 파문이다
function councilOust(P, why) {
  const m = P.member; if (!m) return false; const f = facDef(m.fid); if (!f || !['sect', 'clan', 'demon', 'beggar'].includes(f.lad)) return false;
  const lad = ladderOf(f), head = isHead(P) || m.rank >= lad.length - 1, elder = m.rank >= lad.length - 4;
  if (!head && !elder) return false; if (P.flags.oustedY != null && P.year - P.flags.oustedY < 10) return false;
  P.flags.oustedY = P.year; repAdd(P, m.fid, -20);
  const hall = f.lad === 'clan' ? '가문 회의' : f.lad === 'demon' ? '장로전 회의' : '장로회';
  if (head) {
    m.rank = Math.max(0, lad.length - 3); if (P.flags.leader === f.id) P.flags.leader = null;
    say(P, `${why} ${f.n}에 ${J(hall, '이가')} 열렸다. 장로들이 하나씩 일어나 물러나 달라고 했다. 칼로 누를 수는 있었지만, 칼로 누른 자리는 자리가 아니다. <b>${f.lad === 'clan' ? '가주' : '장문'}의 인장을 내려놓았다.</b> 이제 ${J(lad[m.rank], '으로')} 뒷전에 앉는다.`, 'big');
    P.events.push(`${P.age}세에 ${hall}의 결의로 ${f.n}의 수장 자리에서 물러났다`);
  } else {
    m.rank = Math.max(0, m.rank - 2);
    say(P, `${why} ${f.n}에 ${J(hall, '이가')} 열렸다. 내 자리를 두고 말이 오갔다. 결의는 짧았다. <b>${lad[m.rank + 2]} 자리를 내놓고 근신한다.</b> ${f.lad === 'clan' ? '가문에서 내치지는' : f.lad === 'sect' ? '산문 밖으로 내치지는' : '무리에서 내치지는'} 않았다.`, 'big');
    P.events.push(`${P.age}세에 ${hall}의 결의로 ${f.n}에서 자리를 내놓았다`);
  }
  return true;
}
function expel(P, why) {
  const m = P.member; if (!m) return; const f = facDef(m.fid);
  if (councilOust(P, why)) return;
  say(P, f.lad === 'clan' && m.born ? `${why} <b>${f.n}에서 내쳐졌다.</b> 족보에서 내 이름이 지워졌다. 가문의 무공을 남 앞에서 쓰지 말라는 말이 뒤따랐다.` : `${why} <b>${f.n}에서 파문당했다.</b> 무공을 거두겠다는 말까지 나왔다.`, 'big');
  P.events.push(`${P.age}세에 ${f.n}에서 파문당했다`); repAdd(P, m.fid, -40);
  P.member = null; P.flags.ronin = true; P.flags.expelled = f.id; (P.flags.shut || (P.flags.shut = [])).push(f.id);
  // 족보에서 지워진 세가의 자식은 가산에 손댈 수 없다. 용돈도 상속도 끊긴다(2026-12-03)
  if (f.lad === 'clan' && m.born) { P.flags.disowned = f.id; if (P.house) P.house.split = P.year; }
  if (LIFE.TI) LIFE.TI.fallout(P, 'expel', f.id); // 같은 사문 사람들이 저마다 다르게 돌아선다
  // 파문된 뒤로는 사형·사제가 아니다. 부를 때도 「전 사형」이다(2026-12-03)
  for (const b of P.bonds || []) if ((b.fid === f.id || b.fid == null) && b.rels) b.rels = b.rels.map(r => ['사형', '사저', '사제', '사매'].includes(r) ? '전 ' + r : r === '사문 어른' ? '옛 사문 어른' : r);
  const t = acqTrait('낙인'); if (t && !P.traits.some(x => x.n === '낙인')) P.traits.push(t);
  addAch(P, '파문');
}
LIFE.ruleBreak = ruleBreak; LIFE.expel = expel; LIFE.shutOut = shutOut;
// ---------- 강호 소문(9-31): 내가 없는 곳에서도 세상은 돈다 ----------
const NEWS = [
  '{s1}의 장문인이 폐관에 들었다는 말이 돈다.', '{f1}과 {f2}의 제자들이 {p}에서 칼부림을 벌였다.', '{s1}에서 십 년 만에 산문을 열어 제자를 받는다고 한다.',
  '{p}에 나타난 복면 고수가 한 달 새 표국 셋을 털었다.', '「{ep}」 {n}이 {f1}의 장로를 비무에서 꺾었다.', '{c1} 가주의 칠순 잔치에 강호 명숙들이 모인다.',
  '{f1}의 비전 비급 한 권이 사라졌다는 소문이 돈다.', '{p} 산중에서 밤마다 검광이 솟는다고 한다.', '{f1}과 {f2}가 혼사를 맺는다. 정략이라는 말이 많다.',
  '{c1}의 소가주가 마교 여인과 눈이 맞아 달아났다고 한다.', '녹림 칠십이채의 총채주가 바뀌었다. 새 총채주는 「{ep}」 {n}이다.', '{p} 관아가 무림인의 칼 차는 것을 금했다.',
  '{f1}이 {p}에 분타를 냈다.', '{f1}의 제자 하나가 스승의 문을 등지고 {f2}로 갔다.' /* 「사문」은 내 소속 말로 바뀌어 「소림사의 제자가 방을 배신하고」가 되었다(2026-12-15 정독) */, '서역에서 온 고수가 {p}에서 중원 무인 열둘을 꺾었다.',
  '{f1}의 장로 {n}이 독에 당해 쓰러졌다. 범인은 아직 모른다.', '{p}에 역병이 돌아 사람이 많이 죽었다.', '{f2}의 고수 「{ep}」 {n}이 은퇴를 선언했다.',
  '하오문에서 {f1}의 약점을 판다는 말이 돈다.', '{f1}과 {f2} 사이에 오랜 원한이 다시 불붙었다.', '{p}의 큰 상단이 녹림에 통행세를 거부했다가 몰살당했다.',
  '무림맹이 {f1}의 일을 두고 회의를 연다고 한다.', '{n}이라는 젊은 검객이 {p}의 무관 일곱 곳을 하루 만에 깼다.', '{s1}에 천재가 들어왔다는 소문이다. 열두 살에 이류라나.',
  '{p} 근처 폐사에서 강시가 나왔다는 말이 돈다.', '황실이 {p}에 금의위를 풀었다. 누군가를 찾는다.', '{c1}의 가주가 후계를 정하지 못한 채 쓰러졌다.',
  '{p}에서 열린 비무대회에서 무명의 소녀가 우승했다.', '「{ep}」 {n}이 {f1}을 홀로 찾아가 원수를 갚았다고 한다.', '{f1}의 재물이 {p}의 전장에서 몽땅 사라졌다.',
  '마교의 사자가 {p}에 나타났다는 말에 정파가 술렁인다.', '{f1}과 {f2}가 손을 잡고 {p}의 흑도를 쳤다.', '사천당가의 독에 당한 자가 {p}에서 발견되었다.',
  '{p}의 늙은 대장장이가 명검을 벼렸다. 사겠다는 사람이 줄을 섰다.', '개방 방주가 {p}에 거지들을 모았다. 큰일이 있다는 뜻이다.', '{s1}의 장문인이 {s2}의 장문인에게 도전장을 보냈다.',
  '{p} 강에 배 수십 척이 가라앉았다. 수로채 짓이라 한다.', '{f1}에서 파문당한 자가 {p}에서 문파를 세웠다.', '「{ep}」 {n}이 화경에 올랐다는 소문이 강호를 흔든다.', '{p}의 기루에서 이름난 고수 둘이 한 여인을 두고 싸웠다.',
];
function worldNews(P) {
  // 14단계 2-4: 소문은 내 무대에서 들린다. 활동 범위 안 세력일수록, 최근에 오르지 않은 세력일수록 자주 오른다
  const lvR = rangeLevel(P), n = (P.R() < 0.7 ? 1 : 0) + (P.R() < 0.35 ? 1 : 0) + (lvR >= 3 && P.R() < 0.5 ? 1 : 0);
  if (!n) return;
  const fs = G.FACTIONS.filter(f => factionAlive(P, f.id) && (f.prestige || 0) >= 2 && ['sect', 'clan'].includes(f.lad));
  if (!fs.length) return;
  const me = G.PLACES2[P.place], dR = RANGE_DIST[Math.min(3, lvR + 1)];
  P.newsF = P.newsF || {};
  const wOf = f => { const q = G.PLACES2[f.at], d = q && me ? Math.hypot(q.x - me.x, q.y - me.y) : 999; return (d <= dR ? 4 : 1) * (f.prestige >= 3 ? 2 : 1) * (P.newsF[f.id] > P.year - 3 ? 0.3 : 1); };
  const near = placesInRange(P, ['성', '진', '산'], 1);
  for (let i = 0; i < n; i++) {
    const f1 = wpick(P, fs, wOf), f2 = wpick(P, fs.filter(f => f !== f1), wOf) || f1, pl = near.length ? pk(P, near)[0] : P.place;
    P.newsF[f1.id] = P.year; P.newsF[f2.id] = P.year;
    let nm = npcName(P, P.R() < 0.2 ? 'f' : 'm');
    const ep = pk(P, ['일검', '철장', '비연', '광풍', '청운', '흑수', '백의', '쾌도', '무영', '독행', '혈수', '천수']) + pk(P, ['객', '검', '수', '도', '신룡', '호', '랑', '서생']);
    const PJ = { 이: '이가', 가: '이가', 과: '과와', 와: '과와', 을: '을를', 를: '을를', 은: '은는', 는: '은는', 로: '으로' };
    const sub = (w, p) => !p ? w : PJ[p] ? J(w, PJ[p]) : w + p;
    const sects = fs.filter(f => f.lad === 'sect'), clans = fs.filter(f => f.lad === 'clan');
    const s1 = pk(P, sects) || f1, s2 = pk(P, sects.filter(f => f !== s1)) || s1, c1 = pk(P, clans) || f1;
    const rawN = pk(P, NEWS);
    if (/독에 당해/.test(rawN) && /독/.test((f1.style && f1.style.attr) || '')) continue; /* 독을 다루는 세가의 장로가 범인 모를 독에 쓰러진다는 소문은 그 집의 이름과 맞지 않는다(2026-12-14 사용자) */
    if (/\{f1\}의 장로 \{n\}/.test(rawN) && f1.lad === 'clan' && f1.sur && !nm.startsWith(f1.sur)) nm = f1.sur + nm.slice(surnameOf(nm).length);
    if (LIFE.D) LIFE.D.newsSeed(P, rawN, f1, nm, pl);
    let t = rawN.replace(/\{s1\}(이|가|과|와|을|를|은|는|의|에|로)?/g, (_, p) => sub(s1.n, p)).replace(/\{s2\}(이|가|과|와|을|를|은|는|의|에|로)?/g, (_, p) => sub(s2.n, p)).replace(/\{c1\}(이|가|과|와|을|를|은|는|의|에|로)?/g, (_, p) => sub(c1.n, p)).replace(/\{f1\}(이|가|과|와|을|를|은|는|의|에|로)?/g, (_, p) => sub(f1.n, p)).replace(/\{f2\}(이|가|과|와|을|를|은|는|의|에|로)?/g, (_, p) => sub(f2.n, p))
      .replace(/\{n\}(이|가|을|를|은|는)?/g, (_, p) => sub(nm, p)).replace(/\{ep\}/g, ep).replace(/\{p\}/g, atText({ place: pl }));
    P.R(); say(P, `강호 소문: ${t}`, 'world', P.month || 1); // 소문은 들은 그달에 적는다. 해 머리에 아무 달이나 붙여 기록의 달이 거꾸로 갔다
  }
}
// ---------- 인연 인물의 삶(9-27): 아는 사람들도 해마다 자라고, 자리에 오르고, 혼인하고, 곤경에 빠진다 ----------
const CLOSE = ['가족', '아버지', '어머니', '형제자매', '스승', '벗', '의형제', '제자', '정인', '배우자', '맞수', '원수', '수하', '은인'];
const DARK_TITLES = { 3: ['흑도 방회의 두목', '산채의 두목'], 4: ['산채의 채주', '흑도 방회의 방주'], 5: ['사도련의 당주', '녹림의 대채주'] };
const TITLES = { 3: ['표국의 표두', '무관의 관주', '세가의 무사장'], 4: ['표국의 국주', '산채의 채주', '세가의 총관', '작은 문파의 장문인'], 5: ['문파의 장로', '문파의 당주', '세가의 장로', '무림맹의 호법'] };
// 형제자매를 부르는 말(언니·누나·오빠·형·동생)
function kinWord(P, n) {
  const KIN = ['아버지', '어머니', '형제자매', '배우자', '자식'], r = n.rels.find(x => KIN.includes(x)) || n.rels[0] || ''; if (r !== '형제자매') return r;
  if (n.older == null) n.older = (n.age || 0) >= P.age; /* 손위·손아래는 태어난 순서라 바뀌지 않는다 */
  if (!n.older) return n.sex === 'f' ? '여동생' : '남동생';
  return n.sex === 'f' ? (P.sex === 'f' ? '언니' : '누나') : (P.sex === 'f' ? '오빠' : '형');
}
LIFE.kinWord = kinWord;
// 인연 목록에 보일 관계 이름: 형제자매는 나와의 사이 한 단어(형·누나·오빠·언니·남동생·여동생)로, 핏줄 이름이 있으면 '가족'은 뺀다(2026-12-09 사용자: 형제자매 하나만 해도 될 것 같다)
LIFE.relLabel = (P, n) => { const rs = (n.rels || []).map(r => r === '형제자매' ? kinWord(P, n) : r); const kin = rs.some(r => ['아버지', '어머니', '배우자', '자식', '형', '누나', '오빠', '언니', '남동생', '여동생'].includes(r)); const out = [...new Set(rs.filter(r => !(kin && r === '가족')))]; return (out.length > 1 ? out.filter(r => r !== '아는 사람') : out).join('·'); };
function newsOf(P, n, txt) { n.newsY = P.year; n.newsK = /혼례/.test(txt) ? 'wed' : /되었다|올랐다/.test(txt) ? 'rise' : 'news'; if ((P.news || 0) >= 3) return; P.news = (P.news || 0) + 1; const inHouse = (n.rels || []).includes('가족') && !n.apart && !n.missing && n.home === P.place && !settledIn(P); /* 한집에 사는 형제는 「소식」으로 듣지 않고 곁에서 본다(2026-12-16 송진 생 QA) */ say(P, `${inHouse ? '' : '소식: '}${n.rels[0] ? kinWord(P, n) + ' ' : ''}${J(n.name, '이가')} ${inHouse ? String(txt).replace(/([가-힣])다고 한다/g, '$1다').replace(/([가-힣])라고 한다/g, '$1다') : txt}`, 'bond'); (n.log = n.log || []).push(`${P.year}년 ${txt}`); }
function seatUp(P, n, r) {
  n.realm = r; n.g = COMMON_GRADE[r]; n.shown = r; n.seatLv = r;
  if (r === 6) {
    let line = `${n.role}의 자리에 있다`;
    if (!/장문|가주|태상|호법|맹주|교주|련주|천마/.test(n.role || '')) {
      // 이름 있는 문파의 장문 자리는 세계가 정한다. 아는 사람이 화경에 올라도 장문인을 갈아 치우지 않는다(2026-12-03 QA: 사형이 열일곱에 형산파 장문인이 되어 세계의 장문과 어긋났다)
      if (n.org && typeof n.org === 'string') { const big = n.fid && facDef(n.fid), t = n.age >= 55 ? '태상장로' : big ? (n.age >= 35 ? '장로' : null) : n.age >= 30 ? '장문인' : null; if (t) { n.role = `${n.org} ${t}`; line = `${n.org}의 ${J(t, '이가')} 되었다`; } else line = `${n.org}에서 장로들도 함부로 대하지 못하는 이름이 되었다`; }
      else { const clan = P.R() < 0.4, org = n.name[0] + (clan ? '가' : pk(P, ['검문', '도문', '권문', '장문'])), t = clan ? '가주' : '장문인'; n.org = org; n.role = `${org} ${t}`; n.seat = { org, y: P.year }; line = `「${org}」${J(org, '을를').slice(org.length)} ${clan ? '일으켜' : '세워'} ${J(t, '이가')} 되었다`; }
    }
    n.fame = Math.max(n.fame || 0, 1e5);
    newsOf(P, n, `화경에 이르렀다. ${line}. 당대에 손꼽히는 고수다.`);
  } else {
    const ones = P.bonds.filter(x => x !== n && x.alive && x.realm >= 7).length + (P.realm >= 7 ? 1 : 0);
    n.role = ones === 0 ? '천하제일인' : '천하제일을 다투는 절대고수'; n.fame = Math.max(n.fame || 0, 5e6); n.epithet = n.epithet || pk(P, ['검성', '권왕', '도존', '무신', '천존']);
    newsOf(P, n, ones === 0 ? `현경에 이르렀다는 말이 돈다. 지금 천하에 그를 넘는 사람은 없다. 사람들은 그를 천하제일인이라 부른다.` : `현경에 이르렀다는 말이 돈다. 이제 천하제일을 다투는 사람이 ${J(['', '둘', '셋'][ones] || '여럿', '이가')} 되었다.`);
  }
}
// 사형제·사촌도 해마다 자란다(2026-12-02). 무공을 하는 사람은 경지가, 생업으로 사는 사람은 자리가 오르내린다
const SIB = ['사형', '사저', '사제', '사매', '사촌'];
const JOB_LAD = {
  farm: ['소작농', '자작농', '땅 가진 농부', '고을의 지주'], merchant: ['행상', '점포 주인', '이름난 상점 주인', '상단 행수'], cook: ['주방 일꾼', '숙수', '이름난 숙수', '큰 주루의 주인'],
  smith: ['대장간 견습', '대장장이', '이름난 대장장이', '명장'], fisher: ['어부', '배 주인', '선주', '포구의 큰손'], scholar: ['서생', '훈장', '급제한 관리', '현령'],
  doctor: ['약방 견습', '의원', '이름난 의원', '명의'], craft: ['공방 견습', '장인', '이름난 장인', '공방 주인'], hunter: ['사냥꾼', '이름난 사냥꾼', '사냥꾼 우두머리', '산주'], herb: ['약초꾼', '약재상', '큰 약재상', '약재 거상'],
};
const JOB_UP = { farm: '가을걷이 뒤에 이웃에 떡을 돌렸다고 한다.', merchant: '간판을 새로 달았다고 한다.', cook: '그 집 음식을 먹으려 줄이 선다고 한다.', smith: '그가 벼린 칼을 찾는 무인이 늘었다고 한다.', fisher: '새 배를 띄웠다고 한다.', scholar: '고향 마을에서 잔치가 열렸다고 한다.', doctor: '멀리서도 환자가 찾아온다고 한다.', craft: '주문이 밀려 밤에도 불이 켜져 있다고 한다.', hunter: '범 가죽을 고을 관아에 바쳤다고 한다.', herb: '산삼 한 뿌리로 한밑천 잡았다고 한다.' };
const JOB_DOWN = { farm: '흉년에 논을 팔았다고 한다.', merchant: '물건을 실은 배가 가라앉았다고 한다.', cook: '가게 자리를 빼앗겼다고 한다.', smith: '화덕이 무너졌다고 한다.', fisher: '폭풍에 배를 잃었다고 한다.', scholar: '윗사람의 죄에 엮여 자리를 잃었다고 한다.', doctor: '귀한 집 환자를 살리지 못해 쫓겨났다고 한다.', craft: '빚을 지고 공방을 넘겼다고 한다.', hunter: '다리를 다쳐 산에 오르지 못한다고 한다.', herb: '가짜 약재를 샀다가 밑천을 날렸다고 한다.' };
const HOME_REL = ['가족', '아버지', '어머니', '형제자매', '배우자', '자식'];
function npcJob(P, n) {
  // 부모의 살림은 집안 형편(origin)이 맡는다. 생업 사다리는 형제·배우자·자식·벗만 탄다
  if (n.rels.some(r => ['아버지', '어머니', '가족'].includes(r))) return;
  if (n.martial === true || n.realm > 0 || (n.age || 0) < 16) return;
  const lad0 = JOB_LAD[n.career];
  if (!lad0) {
    const home = n.rels.some(r => HOME_REL.includes(r)) && JOB_LAD[(P.origin || {}).career];
    n.career = home ? P.origin.career : pk(P, ['farm', 'farm', 'merchant', 'cook', 'smith', 'fisher', 'craft', 'herb']);
    n.cLv = (n.age || 0) >= 35 && P.R() < 0.4 ? 1 : 0; n.title = JOB_LAD[n.career][n.cLv]; return;
  }
  if (n.cLv == null) { n.cLv = 0; n.title = lad0[0]; }
  if ((n.age || 0) > 65) return;
  const loud = n.bond >= 20 || n.rels.some(r => HOME_REL.includes(r));
  if (n.cLv < 3 && P.R() < 0.05 * (n.tal || 0.7) * (n.cLv >= 2 ? 0.5 : 1)) {
    n.cLv++; n.title = lad0[n.cLv];
    if (loud) { newsOf(P, n, `${J(lad0[n.cLv], '이가')} 되었다. ${JOB_UP[n.career]}`); n.newsK = 'job'; }
  } else if (n.cLv > 0 && P.R() < 0.015) {
    n.cLv--; n.title = lad0[n.cLv];
    if (loud) newsOf(P, n, `${JOB_DOWN[n.career]} 다시 ${J(lad0[n.cLv], '으로')} 산다.`);
  }
}
// 문파의 별호(2026-12-02, 12-03 고침). 기준: 용봉지회에서 사문을 대표해 순위(사강 이상)에 든 후기지수는 「문파 상징 + 병기 + 룡/봉」(매화검룡),
// 화경에 오른 사람은 「상징 + 병기 + 왕」(매화검왕). 현경의 성·존·신은 seatUp이 붙인다
const SECT_MARK = { huashan: ['매화', '검'], wudang: ['태극', '검'], shaolin: ['나한', '권'], emei: ['아미', '검'], kunlun: ['곤륜', '검'], kongtong: ['칠상', '권'], diancang: ['사일', '검'], qingcheng: ['송풍', '검'], zhongnan: ['종남', '검'], hainan: ['해남', '검'],
  namgung: ['창궁', '검'], murong: ['모용', '검'], zhuge: ['신산', '선'], peng: ['오호', '도'], tang: ['사천', '독'], huangfu: ['황보', '창'], yang: ['신창', '창'], yue: ['악가', '창'], dugu: ['독고', '검'], bingung: ['빙백', '장'], taiyanggong: ['태양', '장'] };
function sectMark(f) { if (SECT_MARK[f.id]) return SECT_MARK[f.id]; const m = f.n.replace(/\s*문하$/, '').replace(/파$|세가$|궁$|문$|사$/, '').slice(0, 2); return [/^(검객|도객|무사|낭인|협객|자객|제자|문하)$/.test(m) ? '' : m, '검']; } // 역할어(검객 문하 → 검객)는 상징이 될 수 없다
LIFE.sectMark = sectMark;
function sectEpithet(P, n, f, why) {
  const [m, w] = sectMark(f), king = n.realm >= 6, ep = m + w + (king ? '왕' : n.sex === 'f' ? '봉' : '룡');
  if (!m) return;
  if (n.epithet === ep) return;
  // 별호는 한 사람 것이다. 같은 이름을 가진 사람이 살아 있으면 붙이지 않는다
  if ((P.bonds || []).some(o => o !== n && o.epithet === ep && !o.dead) || P.epithet === ep || (LIFE.EP && LIFE.EP.has(P, ep))) return;
  const old = n.epithet; n.epithet = ep; n.sectEp = king ? 'king' : 'dragon';
  return [why, `강호가 ${J(n.name, '을를')} ${J('「' + ep + '」', '이라')} 부르기 시작했다.`, old && `${J('「' + old + '」', '이라')}는 이름은 이제 아무도 쓰지 않았다.`].filter(Boolean).join(' ');
}
// 열두어 살이 된 아이는 갈 길을 정한다. 무가의 아이, 제자, 재주가 빼어난 아이는 무공을 익히고, 나머지는 생업을 배운다
function kidPath(P, n) {
  if (n.pathSet || n.martial === true || n.realm > 0 || (n.age || 0) < 12 || n.age > 18) return;
  /* 사문 사람은 이미 사문에서 배운다: 사저가 무관에 들어갔다는 소식 금지(2026-12-04 플레이 QA) */
  if (!n.rels.includes('제자') && (n.fid || n.org || n.rels.some(r => /사형|사저|사매|사제|동문|스승|사부/.test(r)))) { n.pathSet = true; n.martial = true; return; }
  n.pathSet = true;
  const kin = n.rels.some(r => ['형제자매', '자식'].includes(r)), home = kin && ((P.origin && P.origin.martial) || P.member);
  if (n.rels.includes('제자') || (home && P.R() < 0.7) || ((n.tal || 0.7) >= 1 && P.R() < 0.35)) {
    n.martial = true; n.realm = 1; n.g = COMMON_GRADE[1];
    const rough = home && !(P.origin && P.origin.martial) && P.member && ['gang', 'bandit'].includes((facDef(P.member.fid) || {}).lad);
    if (n.bond >= 15 || kin) newsOf(P, n, rough ? '방의 형님들 틈에서 주먹 쥐는 법을 배우기 시작했다. 창고 뒤에서 기합 소리가 난다고 한다.' : home ? '집안 무공을 배우기 시작했다. 새벽마다 마당에서 기합 소리가 난다고 한다.' : '무관에 들어갔다. 첫날부터 사범에게 혼이 났다고 한다.');
  } else n.martial = false;
}
// 무공을 닦는 사람은 해마다 재능·나이·경지만큼 오른다. 가까운 사람은 소식으로 듣고, 멀어진 사람(아는 사람·옛 동문 등)은 조용히 오른다
// (2026-12-09: 가깝지 않은 사람은 수련 성장 자체를 건너뛰어 평생 처음 만난 경지 그대로였다)
function trainRise(P, n, sameHouse, quiet) {
  const trains = n.martial === true || (n.martial == null && n.realm > 0) || n.rels.includes('제자');
  const rival = n.rels.includes('맞수');
  if (trains && n.age >= 12 && n.age < 60 && n.realm < Math.min(Math.max(5, n.seatLv || 0), realmCap(P, n)) && P.R() < (0.015 + 0.05 * (n.tal ?? 0.6)) * (n.realm < 3 ? 1 : n.realm < 5 ? 0.45 : n.realm < 6 ? 0.12 : 0.03) * (rival ? 1.5 : 1) * (n.rels.includes('제자') && LIFE.T ? LIFE.T.teach(P) : 1) * (sameHouse ? 1.5 : 1) * (n.age >= 45 ? 0.3 : n.age >= 35 ? 0.55 : 1)) { if (rival) n.roseY = P.year; n.realm++; n.g = Math.max(n.g || 0, COMMON_GRADE[n.realm]); if (quiet) return; n.shown = Math.max(n.shown || 0, n.realm); if (sameHouse) peerRise(P, n); else newsOf(P, n, `${REALMS[n.realm]}에 올랐다고 한다.`); }
}
function npcLife(P, n) {
  if (n.saga || n.captive) return;
  capRealm(P, n);
  if (!n.rels.some(r => CLOSE.includes(r) || SIB.includes(r))) { if (n.realm > 0 || n.martial) { if (n.tal == null) n.tal = 0.3 + P.R() * 0.9; trainRise(P, n, false, true); } return; }
  if (n.tal == null) n.tal = (0.3 + P.R() * 0.9) * (0.85 + 0.15 * vigorOf(P)); // 쇠퇴기에는 사람들의 재주도 평균이 낮다
  kidPath(P, n); npcJob(P, n);
  const nf = n.fid && facDef(n.fid);
  const sameHouse = n.rels.some(r => SIB.includes(r)) && P.member && n.fid === P.member.fid;
  /* 명문 핏줄의 형제·친가 어른도 그 집 자리만큼 닦는다(2026-12-09 사용자: 남궁 직계인데 형제가 범인) */
  const houseKin = (n.rels.includes('형제자매') || !!n.kinOf) && !!P.flags.houseKin && n.fid === P.flags.houseKin.fid;
  if (nf && (['sect', 'clan'].includes(nf.lad) || houseKin) && n.martial && (houseKin || n.rels.some(r => SIB.includes(r)))) {
    const gen = GEN_OF_AGE(n.age || 0), elder = gen === 'elder' && n.realm >= 5;
    const t = !['sect', 'clan'].includes(nf.lad) ? null : nf.lad === 'clan' ? (elder ? `${nf.n}의 장로` : null) : elder ? `${nf.n} 장로` : gen === 'elder' ? `${nf.n} 일대제자` : `${nf.n} ${{ kid: '어린 제자', gen3: '삼대제자', gen2: '이대제자', gen1: '일대제자' }[gen]}`;
    const gb = sectBand(nf, gen === 'elder' ? 'gen1' : gen);
    if (gb && n.realm < gb[0] && (n.age || 0) < 60 && n.realm < realmCap(P, n) && P.R() < 0.4) { n.realm++; n.g = Math.max(n.g || 0, COMMON_GRADE[n.realm]); n.shown = Math.max(n.shown || 0, n.realm); if (sameHouse) peerRise(P, n); }
    if (t && n.title !== t) { const was = n.title; n.title = t; if (elder && was) newsOf(P, n, `${nf.n}의 장로가 되었다.`); }
    // 룡·봉은 용봉지회에서 사문을 대표해 순위에 든 후기지수의 이름이다. 절정에 올랐다고 저절로 붙지 않는다
    if ((nf.prestige || 1) >= 2 && n.realm >= 4 && !n.sectEp && !n.yb && (n.age || 0) <= 30) {
      n.yb = true;
      if (P.R() < 0.35) { const rk = pk(P, ['우승', '준우승', '사강']); n.won = rk === '우승' ? '용봉지회' : n.won; const line = sectEpithet(P, n, nf, `${J(n.name, '이가')} ${J(nf.n, '을를')} 대표해 용봉지회에 나가 ${rk === '사강' ? '사강에 들었다' : J(rk, '을를') + ' 차지했다'}.`); if (line) say(P, line, 'bond'); }
    }
    else if ((nf.prestige || 1) >= 2 && n.realm >= 6 && n.sectEp !== 'king') { const line = sectEpithet(P, n, nf, `${J(n.name, '이가')} 화경에 올랐다.`); if (line) say(P, line, 'bond'); }
  }
  // 경지: 젊고 재능 있을수록 오른다. 화경은 드물고 현경은 없다
  const trains = n.martial === true || (n.martial == null && n.realm > 0) || n.rels.includes('제자');
  // 맞수는 스스로 닦아 오른다. 위 끝은 자리의 천장(realmCap)뿐이고, 내 경지를 따라 끌어올리지 않는다(2026-12-09 사용자: 맞수의 제한은 없어도 되는데 억지 끌어올리기는 안 된다)
  trainRise(P, n, sameHouse, false);
  // 자리
  const tl = trains && !(nf && ['sect', 'clan'].includes(nf.lad) && n.rels.some(r => SIB.includes(r))) && !/대사|스님|선사|도사|진인|교두|장로|장문|가주|방주|문주/.test(n.role || '') && (/두목|흑도|왈패|건달|산적|도적|녹림|수적|자객|살수|마두|장물|사파/.test(n.role || '') ? DARK_TITLES : TITLES)[Math.min(5, n.realm)]; /* 흑도 사람은 세가 무사장이 아니라 흑도의 자리로 오른다(2026-12-08 QA: 흑도 두목 장세명이 '세가의 무사장'). 문파의 교두·스님은 표국 표두로 옮겨 가지 않는다(2026-12-08 UI QA: 숭산파 교두 각각 대사가 표두가 됨) */
  // 이름은 해마다 조금씩 쌓인다(경지가 높을수록 빨리). 홀로 일어서는 자리(관주·국주·채주·장문인)는 이름이 쌓여야 오른다(W4)
  if (trains && n.realm >= 3) n.fame = (n.fame || 0) + n.realm * n.realm * (0.5 + P.R());
  if (tl && n.age >= 28 && (!n.title || (n.titleLv || 0) < Math.min(5, n.realm)) && P.R() < 0.08) {
    const SELF = /관주|국주|채주|장문인/, ok = tl.filter(x => !SELF.test(x) || (n.fame || 0) >= 60 + 20 * Math.min(5, n.realm));
    if (ok.length) { const tt = pk(P, ok); n.title = tt; n.titleLv = Math.min(5, n.realm); newsOf(P, n, SELF.test(tt) ? `쌓인 이름을 보고 사람이 모여 ${J(tt, '이가')} 되었다.` : `${J(tt, '이가')} 되었다.`); }
  }
  // 화경·현경 돌파(2026-12-02): 아무나 오르지 못한다. 초절정에서 타고난 재주가 빼어난 사람만, 시대의 기세만큼, 남은 자리만큼 오른다.
  // 오르면 자리가 바뀐다: 화경은 한 문파·가문의 주인(장문인·가주·태상장로), 현경은 천하제일인급. 명성도 그만큼 붙는다
  if (trains && n.alive && n.age >= 30 && n.age < 75) {
    const lim = topSeats(P), v = vigorOf(P), alive = r => (P.realm >= r ? 1 : 0) + P.bonds.filter(x => x !== n && x.alive && x.realm >= r).length;
    if (n.realm === 5 && n.tal >= 1.05 && alive(6) < lim[6] && P.R() < 0.02 * v) seatUp(P, n, 6);
    else if (n.realm === 6 && n.tal >= 1.15 && n.age >= 45 && alive(7) < lim[7] && !(P.v2 && P.year < 1518) && P.R() < 0.01 * v) seatUp(P, n, 7); // ver 2: 1차 무림대전이 끝날 때까지 현경은 삼신 셋뿐이다(2026-12-14 사용자)
  }
  // 큰 싸움의 시대에는 고수끼리 맞부딪쳐 함께 쓰러지기도 한다(동귀어진). 그렇게 고수의 수가 다시 줄어든다
  if (n.alive && n.realm >= 6 && P.era && Math.max(P.era.dz.war || 0, P.era.dz.demon || 0) >= 0.5 && P.R() < 0.06) {
    n.alive = false; n.died = P.year;
    say(P, `소식: ${n.rels[0] ? kinWord(P, n) + ' ' : ''}${J(n.name, '이가')} ${P.era.label}에 적의 절정 고수와 맞부딪쳐 함께 쓰러졌다. 동귀어진이었다.`, 'bond');
    return;
  }
  if (n.seat && n.alive) { const before = n.fame || 0; n.fame = Math.min(2e7, Math.round(before * 1.05 + 1000)); }
  // 별호
  if (trains && n.realm >= 4 && !n.epithet && P.R() < 0.1) { n.epithet = pk(P, ['일검', '철장', '비연', '광풍', '청운', '흑수', '백의', '쾌도', '무영', '독행']) + pk(P, ['객', '검', '수', '도', '신룡', '호', '랑']); newsOf(P, n, `${J('「' + n.epithet + '」', '이라')} 불리기 시작했다.`); }
  // 혼인과 자식
  if (!n.married && n.age >= 20 && n.age <= 40 && !n.rels.some(r => r === '정인' || r === '배우자' || r === '마음에 둔 사람') && P.R() < 0.07) { n.married = P.year; if (n.bond >= 30) newsOf(P, n, '혼례를 올렸다. 청첩장이 왔다.'); }
  // 곤경: 가까운 사람이면 도움을 청한다(bondOffers)
  if (!n.trouble && P.age >= 15 && (n.age || 20) >= 15 && n.bond >= 25 && n.rels.some(r => ['벗', '의형제', '제자', '스승', '은인'].includes(r)) && P.R() < 0.04) n.trouble = { y: P.year, k: pk(P, ['원수에게 쫓긴다', '빚에 몰렸다', '누명을 썼다', '문파에서 쫓겨날 처지다', '식솔이 납치되었다']) };
  if (n.trouble && P.year - n.trouble.y > 2) { if (P.R() < 0.4) { n.alive = false; say(P, `${J(n.name, '이가')} 끝내 화를 면치 못하고 세상을 떠났다는 소식이 들렸다.`, 'ng'); } n.trouble = null; n.bond -= 10; }
  // 원수의 원한은 대를 잇는다
  if (n.rels.includes('원수') && !n.alive) n.heir = true;
}
// 같은 문하의 사형제가 오르면 가만히 있을 수 없다. 앞서면 시샘과 다짐이, 뒤따라오면 축하가 남는다
function peerRise(P, n) {
  const ahead = n.realm > P.realm, rel = n.rels.find(r => SIB.includes(r));
  /* 한 해에 두 칸을 오르면 한 줄만 남긴다(2026-12-15 정독: 「사저 진운연이 이류에 올랐다」 바로 뒤에 「일류에 올랐다」) */
  if (n.riseY === P.year) { const c = P.log[P.log.length - 1]; if (c) { const k = c.lines.findIndex(l => l && l.riseOf === n.name); if (k >= 0) c.lines.splice(k, 1); } n.riseN = Math.max(0, (n.riseN || 1) - 1); }
  n.riseY = P.year;
  n.newsY = P.year; n.newsK = 'rise';
  const junior = ['사제', '사매'].includes(rel), k = n.riseN = (n.riseN || 0) + 1, elder = rel === '사촌' ? '집안 어른들이' : '사부가', kid = P.age < 16;
  say(P, [ahead ? `${rel} ${J(n.name, '이가')} ${REALMS[n.realm]}에 올랐다.` : `${rel} ${J(n.name, '이가')} 늦게나마 ${REALMS[n.realm]}에 올라섰다.`,
    ahead && (k === 1 ? `${elder} 처음으로 ${J(n.sex === 'f' ? '그녀' : '그', '을를')} 칭찬했다.` : k === 2 ? `${elder} 그만 따로 불러 새 초식을 일러 주었다.` : `이제 ${rel === '사촌' ? '집안에서' : '문하에서'} 그의 이름을 모르는 사람이 없었다.`),
    ahead && (junior ? '나보다 늦게 들어온 사람이었다. 그날은 밥이 넘어가지 않았다.' : '나는 아직이었다.'),
    ahead && n.bond >= 40 && `"너도 곧 올 거다." ${J(n.name, '이가')} 내 어깨를 쳤다. 그 말이 더 아팠다.`,
    ahead && n.bond < 20 && `${J(n.name, '이가')} 연무장을 지나며 나를 힐끗 보았다.`,
    !ahead && (kid ? `그날 밤 둘이 부엌에서 몰래 누룽지를 나눠 먹었다. ${J(n.name, '이가')} ${rel === '사촌' ? '어른들' : '사부'} 몰래 울었던 이야기를 처음 꺼냈다.` : [
      `그날 밤 둘이 술을 마셨다. ${J(n.name, '이가')} ${rel === '사촌' ? '어른들' : '사부'} 몰래 울었던 이야기를 처음 꺼냈다.`,
      `축하한다고 하자 ${J(n.name, '이가')} 쑥스럽게 웃었다. "오래도 걸렸지."`,
      `저녁에 ${J(n.name, '이가')} 연무장 구석에 혼자 오래 앉아 있었다. 다가가 말없이 옆에 앉았다.`,
      `${J(n.name, '이가')} 고향에 보낼 서신을 대신 써 달라 했다. 첫 줄은 그 소식이었다.`][((P.flags.peerLateN = (P.flags.peerLateN || 0) + 1) - 1) % 4])].filter(Boolean).join(' '), 'bond');
  { const c = P.log[P.log.length - 1], l = c && c.lines[c.lines.length - 1]; if (l) l.riseOf = n.name; }
  if (ahead) P.trigger = Math.max(P.trigger || 0, 1); else n.bond += 5;
}
// 문파에 들면 함께 수련하는 사형·사저와 사제·사매가 생긴다. 세가에서는 사촌이 그 자리다
// 같은 사문 안에 같은 이름을 둘 두지 않는다(2026-12-09 QA: 사제 송일과 사형 송일, 사문 어른 학화자 둘). 도호·법명이면 배분자와 꼬리(진인·대사)는 두고 가운데 글자만 바꾼다
function uniqSectName(P, n) {
  const clash = () => n.name === P.dharma || P.bonds.some(b => b !== n && b.name === n.name); // 죽은 사형과 같은 도호를 새 사제에게 주지 않는다(2026-12-15: 죽은 옥학 뒤에 새 옥학) // 내 도호와 같은 이름도 겹친 것이다
  for (let k = 0; k < 12 && clash(); k++) {
    const m = String(n.name).match(/^(.)(.)( 진인| 도장| 대사|자)?$/);
    if (m && (n.fid && ['불', '도'].includes((facDef(n.fid) || {}).rel))) { const pool = (facDef(n.fid).rel === '불' ? G.NAME_STYLE.monk.second : G.NAME_STYLE.taoist.second).filter(c => c !== m[1]); n.name = m[1] + pk(P, pool) + (m[3] || ''); }
    else {const old=n.name;n.name=npcName(P,n.sex);if((n.rels||[]).includes('사촌')&&P.surname)n.name=P.surname+n.name.slice(n.name.length>=3?-2:-1);}
  }
  return n;
}
function sectPeers(P) {
  const m = P.member; if (!m || m.peers || P.age < 6 || !['정식', '직계', '방계', '속가'].includes(m.kind)) return;
  const f = facDef(m.fid); if (!f || !['sect', 'clan'].includes(f.lad)) return;
  m.peers = P.year;
  if (P.age > 25 || P.realm >= 5) return; /* 늦게 든 사람에게 '몇 달 뒤 사매가 들어왔다'·'나보다 네 해 먼저 입문한 사형'을 붙이지 않는다(2026-12-09 QA: 일흔일곱 초절정이 삼대제자로 들어가 사매가 덤볐다) */
  const clan = f.lad === 'clan', strong = (f.prestige || 1) >= 2, HEAD = LIFE.ED?.headTitle(f) || (clan ? '가주' : '장문인'), HOME = clan ? '집안' : /궁$/.test(f.n) ? '궁' : '문파';
  // 사람 하나를 그 대(代)의 경지 폭 안에서 만든다
  const mk = (role, age, gen, rel, o = {}) => {
    const band = sectBand(f, gen);
    const n = makeNpc(P, role, [band[0] - P.realm, band[1] - P.realm], { band, keep: true, martial: true, sex: o.sex });
    if(clan&&rel==='사촌'&&P.surname)n.name=P.surname+n.name.slice(n.name.length>=3?-2:-1);
    n.martial = true; n.age = age; n.org = f.n; n.fid = f.id; n.home = f.at || P.place; n.g = COMMON_GRADE[n.realm];
    n.tal = o.tal || 0.4 + P.R() * 0.8; n.bond = o.bond ?? 15 + Math.floor(P.R() * 20);
    meet(P, n, rel); return n;
  };
  const sib = (sex, older) => clan ? '사촌' : older ? (sex === 'f' ? '사저' : '사형') : (sex === 'f' ? '사매' : '사제');
  const sexR = () => P.R() < 0.35 ? 'f' : 'm';
  // 문파의 어른: 장문인(가주)과 최고수. 대개 장문인이 곧 최고수지만, 가장 강한 사람이 따로 있는 곳도 있다
  const head = LIFE.ED?.leader(P,f)||mk(`${f.n} ${HEAD}`, 55 + Math.floor(P.R() * 20), 'head', '사문 어른', { bond: 5 });
  const relig = !clan && f.lad === 'sect' && ['불', '도'].includes(f.rel); if (relig && !head.v2id && dharmaSex(f, head)) head.name = religiousName(P, f, true, kinGen(P, f, 0)); if (!head.v2id) uniqSectName(P, head); /* 세계의 방장(혜공)을 법명으로 다시 지어 「방장 지혜 대사」와 「방장 혜공」이 따로 놀았다(2026-12-15 정독) */
  { const wl = P.world && P.world.F && P.world.F[f.id] && P.world.F[f.id].leader; if (!head.v2id && wl && wl.name) { head.name = wl.name; if (wl.age) head.age = Math.max(40, wl.age + (P.year - wl.from)); } }  /* 세계가 기록한 장문과 같은 사람이다 */
  const top = LIFE.ED?.leader(P,f,true)||(!(P.v2&&(G.V2_PEOPLE||[]).some(p=>p.fid===f.id))&&P.R()<0.4 ? mk(`${f.n} ${clan ? '태상가주' : '태상장로'}`, 70 + Math.floor(P.R() * 25), 'top', '사문 어른', { bond: 0, tal: 1.2 }) : null);
  if (top && relig && !top.v2id && dharmaSex(f, top)) top.name = religiousName(P, f, true); if (top && !top.v2id) uniqSectName(P, top);
  if (top) { top.realm = Math.max(top.realm, head.realm); top.g = COMMON_GRADE[top.realm]; top.stage = 2; head.stage = Math.min(head.stage || 0, 1); }
  say(P, [
    `${HEAD} ${head.name}.`, !clan && (m.gen || 3) >= 2 && `${GEN_NAME[m.gen || 3]}인 내게는 ${(m.gen || 3) === 3 ? '태사조' : '사조'} 항렬의 어른이다.`, P.age < 12 ? '멀리서 한 번 보았을 뿐인데도 숨이 막혔다.' : `${J(REALMS[head.realm], '이라')}고들 했다.`,
    top ? `그러나 ${HOME}에서 가장 강한 사람은 ${J(HEAD, '이가')} 아니라고들 했다. 뒤채에 머무는 ${clan ? '태상가주' : '태상장로'} ${top.name}. ${HEAD}도 그 앞에서는 허리를 굽혔다.` : `${J(HEAD, '이가')} 곧 ${HOME}의 최고수였다.`,
    !strong && '천하에 이름난 곳은 아니었다. 그래도 고을에서는 손꼽혔다.',
  ].filter(Boolean).join(' '), 'bond');
  // 함께 수련하는 손윗사람과 손아랫사람
  const role = clan ? `${f.n}의 자제` : `${f.n}의 제자`;
  const ageA = P.age + 2 + Math.floor(P.R() * 5), sexA = sexR();
  const a = mk(role, ageA, GEN_OF_AGE(ageA), sib(sexA, true), { sex: sexA });
  if (relig && m.kind !== '속가' && dharmaSex(f, a)) a.name = religiousName(P, f, false, kinGen(P, f, m.gen || 3)); /* 같은 대는 같은 배분자(2026-12-09) */ uniqSectName(P, a);
  say(P, [`${sib(sexA, true)} ${a.name}. 나보다 ${['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][ageA - P.age] || '여러'} 해 먼저 ${clan ? '태어나 집안 무공을 익혔다' : '입문했다'}.`,
    a.tal >= 1 ? `어른들이 가장 아끼는 아이였다. 연무장에서 ${a.sex === 'f' ? '그녀' : '그'}의 검만 소리가 달랐다.` : '검은 느렸지만 끼니때면 내 몫까지 챙겨 두었다.'].join(' '), 'bond');
  if (P.age >= 12) {
    const ageB = Math.max(8, P.age - 1 - Math.floor(P.R() * 3)), sexB = sexR();
    const b = mk(role, ageB, GEN_OF_AGE(ageB), sib(sexB, false), { sex: sexB });
    if (relig && m.kind !== '속가' && dharmaSex(f, b)) b.name = religiousName(P, f, false, kinGen(P, f, m.gen || 3)); uniqSectName(P, b);
    say(P, [clan ? `집안 어른들이 어린 사촌 ${J(b.name, '을를')} 데려와 함께 수련하게 했다.` : `몇 달 뒤 ${sib(sexB, false)} ${J(b.name, '이가')} 들어왔다.`, ageB <= 12 ? '첫날 밤 울다가 내 방문을 두드렸다.' : '들어온 날부터 나를 이기겠다고 덤볐다.'].join(' '), 'bond');
  }
  // 강한 곳에는 한 대에 한둘, 남다른 인재가 있다. 서른다섯 전에 절정에 올라 이미 별호로 불린다
  if (strong && P.R() < 0.75) {
    const age = 24 + Math.floor(P.R() * 9), sex = sexR();
    // 이대제자다. 삼대제자인 내게는 사부 항렬(사숙·사백·사고), 같은 이대면 사형·사저, 일대(친전)면 사질이다(2026-12-09 사용자: 열 살 아이에게 서른 살 이대제자를 사형이라 불렀다)
    const up = clan ? 0 : (m.gen || 3) - 2, gRel = clan ? sib(sex, true) : up >= 1 ? '사문 어른' : up === 0 ? sib(sex, true) : '동문';
    const g = mk(clan ? `${f.n}의 자제` : `${f.n} 이대제자`, age, 'gen2', gRel, { tal: 1.15 + P.R() * 0.2, bond: 5, sex });
    if (relig && dharmaSex(f, g)) g.name = religiousName(P, f, false, kinGen(P, f, 2)); uniqSectName(P, g);
    const gCall = clan ? sib(sex, true) : up === 0 ? sib(sex, true) : up >= 1 ? sectCall(P, g, up) : '이대제자';
    g.realm = 4; g.g = COMMON_GRADE[4]; g.shown = 4;
    const won = P.R() < 0.5; if (won) g.won = '용봉지회'; g.yb = true;
    sectEpithet(P, g, f, '');
    say(P, [`${f.n}에서 가장 자주 들리는 이름은 ${gCall} ${g.name}.`, `${age < 30 ? '스물' + ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'][age - 20] : '서른 남짓한'} ${age < 30 ? '살에' : '나이에'} 이미 절정이었다.`,
      !g.epithet ? `지난 용봉지회에서 ${won ? '우승했다' : '사강에 들었다'}.` : `지난 용봉지회에서 ${won ? '우승한' : '사강에 든'} 뒤로 사람들은 ${J(sex === 'f' ? '그녀' : '그', '을를')} ${J('「' + g.epithet + '」', '이라')} 불렀다.`,
      P.age < 16 ? `아이들은 ${J(sex === 'f' ? '그녀' : '그', '이가')} 지나가면 목검을 내려놓고 쳐다보았다.` : '연무장에서 검을 거두는 것을 보았다. 땀 한 방울 흘리지 않았다.'].join(' '), 'bond');
  }
}
// 찾아갈 까닭(14단계 2-3)
const KIN = ['가족', '아버지', '어머니', '형제자매'];
function visitReason(P, n) {
  if (!n.home || n.home === P.place || n.captive || n.bond < 20 || n.trouble || (n.cut && n.cut.m !== 'trust')) return null;
  const rel = n.rels;
  if (!['가족', '아버지', '어머니', '형제자매', '스승', '벗', '의형제', '제자', '정인', '배우자', '자식'].some(r => rel.includes(r))) return null;
  // 명절 말미·귀향에서 본 것(seenY)도 본 것이다(2026-12-04 QA: 3년 전에 본 아버지를 '18년째 못 봤다')
  const since = P.year - Math.max(n.visited ?? n.met ?? P.year, n.seenY ?? -Infinity);
  // 집은 배우자가 사는 곳 하나다. 배우자가 없으면 어린 자식이 있는 곳
  if (rel.includes('배우자') || (rel.includes('자식') && (n.age || 0) < 16 && !(P.spouse && P.spouse.alive))) return since >= 2 ? { home: true, t: '식구가 기다린다' } : null;
  if (since < 3) return null;
  if (boundWhy(P)) return null; // 산문을 못 나가는 몸이면 찾아가지 못한다
  // 문파·세가·마교의 단에 몸담은 사람은 제 마음대로 사람을 찾아 나서지 않는다. 부모가 늙어 앓는다는 기별만은 말미를 얻는다(2026-12-02)
  if (orgBound(P)) return null;
  if (n.newsY >= P.year - 1 && n.newsK === 'wed') return { k: 'wed', t: '혼례 소식' };
  if (n.newsY >= P.year - 1 && n.newsK === 'rise' && n.martial) return { k: 'rise', t: '자리에 올랐다는 소식' };
  if ((n.age || 0) >= 60 && since >= 5 && (['아버지', '어머니'].some(r => rel.includes(r)) || rel.includes('스승'))) return { k: 'old', t: `${n.age}세, 몸이 예전 같지 않다고 한다` };
  // 2026-12-02: 별일 없이 "오래 못 봤다"만으로는 부모·스승·의형제를 여덟 해에 한 번 찾는다. 형제는 일이 있을 때만
  if (since >= 8 && P.age >= 18 && (['아버지', '어머니'].some(r => rel.includes(r)) || rel.includes('스승') || rel.includes('의형제'))) return { k: 'long', t: `${since}년째 얼굴을 못 봤다` };
  return null;
}
function* visitGo(P, n, why) {
  n.visited = P.year; know(P, n);
  // 한집에 사는 식구는 한 번에 본다
  for (const b of P.bonds) if (b.alive && b.home === n.home && (KIN.some(r => b.rels.includes(r)) || b.rels.includes('배우자') || b.rels.includes('자식'))) b.visited = P.year;
  if (why.home) {
    moveTo(P, n.home); n.bond += 8;
    say(P, `${J(atText(P), '으로')} 집에 돌아왔다. ${n.name}${J(n.name, '이가').slice(-1)} 문 앞에 나와 있었다.`, 'bond', P.month);
    // 떠나 있던 사이의 집안일: 아이가 자랐고, 살림에 구멍이 났고, 식구가 마음에 둔 일이 있다
    const kids = P.bonds.filter(b => b.alive && b.rels.includes('자식') && b.home === n.home);
    const kid = kids.length ? pk(P, kids) : null, r = P.R();
    if (kid && kid.age >= 6 && kid.age <= 14 && P.realm >= 1 && kid.martial !== true && r < 0.45) {
      const ch = yield { ask: '아이의 청', text: `${kid.age}살 ${J(kid.name, '이가')} 나무 막대를 들고 와 무공을 가르쳐 달라 조른다.`, who: kid, options: [['직접 가르친다', '자식이 제자가 된다'], ['글공부를 시킨다', '무림과는 먼 길'], ['아직 이르다며 달랜다', '']] };
      if (ch === 0) { kid.martial = true; if (!kid.rels.includes('제자')) kid.rels.push('제자'); kid.bond += 10; say(P, `${kid.name}에게 기마자세부터 가르쳤다.`, 'bond', P.month); }
      else if (ch === 1) { kid.martial = false; kid.scholar = true; say(P, `${J(kid.name, '을를')} 서당에 보냈다.`, 'muted', P.month); }
      else say(P, `막대를 받아 들고 머리를 쓰다듬었다. "손목이 더 굵어지면 그때 다시 오너라." ${J(kid.name, '은는')} 입을 삐죽였지만 막대를 처마 밑에 고이 세워 두었다.`, 'muted', P.month);
    } else if (kid && r < 0.7) say(P, `${J(kid.name, '이가')} 그새 키가 한 뼘은 자랐다. 낯을 가려 한참을 숨어 있었다.`, 'bond', P.month);
    else if (P.wealth >= 30 && r < 0.85) { const g = Math.round(Math.min(P.wealth * 0.2, 50 + P.age * 2)); P.wealth -= g; say(P, `떠나 있는 동안 쌓인 외상값과 빚을 ${money(g)} 갚았다.`, 'muted', P.month); }
    else { n.bond += 6; say(P, `${J(n.name, '이가')} 밤늦게 말했다. "이번에는 좀 오래 있다 가요."`, 'bond', P.month); P.flags.stayHome = P.year; }
    return;
  }
  const where = atText({ place: n.home });
  say(P, `${J(where, '으로')} ${J(n.name, '을를')} 찾아갔다(다녀오는 길).${n.title ? ` 이제 ${n.title}다.` : ''}`, 'bond', P.month);
  n.bond += 10;
  const rel = n.rels, kin = KIN.some(r => rel.includes(r));
  if (why.k === 'wed') { const g = Math.min(P.wealth, 10 + P.realm * 10); P.wealth -= g; n.bond += 10; say(P, g >= 1 ? `혼례 자리에 앉아 축하주를 받았다. 부조로 ${money(g)}을 냈다.` : '혼례 자리에 앉아 축하주를 받았다. 내놓을 부조가 없어 절만 두 번 했다.', 'bond', P.month); if (P.R() < 0.4) { const m = makeNpc(P, pk(P, ['신부 쪽 오라비', '신랑의 사형', '하객으로 온 무사']), [-1, 1]); meet(P, m, '아는 사람'); m.bond = 10; say(P, `잔칫상에서 ${J(m.name, '과와')} 말을 텄다.`, 'bond', P.month); } return; }
  if (why.k === 'rise') { n.bond += 5; addFame(P, 30); say(P, `${n.title || '새 자리'}에 오른 ${J(n.name, '이가')} 손님들 앞에서 내 이름을 불러 주었다.`, 'ok', P.month); if (P.R() < 0.4) (n.trouble = null, P.rumorQueue.length < 3 && (yield* applyFx(P, ['rumor:any']))); return; }
  if (kin) {
    const r = P.R();
    if (r < 0.4 && P.wealth >= 20) { const g = Math.round(Math.min(P.wealth * 0.15, 30 + P.age * 2)); P.wealth -= g; n.bond += 10; say(P, `살림이 쪼들린다는 말에 ${money(g)}을 놓고 왔다.`, 'bond', P.month); }
    else if (r < 0.7 && (n.age || 0) >= 55) { P.flags.timeUsed = (P.flags.timeUsed || 0) + 1; n.bond += 15; say(P, `앓아누운 ${J(n.name, '을를')} 한 달 동안 곁에서 돌봤다.`, 'bond', P.month); if (P.R() < 0.5) { n.age += 0; say(P, '자리에서 일어나 마당을 걸었다.', 'ok', P.month); } }
    else if (!P.spouse && P.age >= 18 && P.age <= 40) { P.flags.matchPush = P.year; const hf = LIFE.LOVE && LIFE.LOVE.high(P) && LIFE.LOVE.house(P); say(P, hf ? `${hf.n}의 어른들이 내 혼처를 두고 의논을 시작했다는 말을 들었다. 어느 집안과 손을 잡을지가 곧 내 짝이 누구일지다.` : '밥상머리에서 혼담 이야기가 나왔다. 혼처를 알아보겠다 한다.', 'bond', P.month); } // 명문 직계의 혼처는 집안의 정치다(2026-12-09)
    else say(P, LIFE.D ? LIFE.D.vary(P, '집안', '집안 이야기로 밤을 새웠다. 동네 누가 죽고 누가 혼인했는지 다 들었다.') : '집안 이야기로 밤을 새웠다. 동네 누가 죽고 누가 혼인했는지 다 들었다.', 'muted', P.month);
    return;
  }
  if (rel.includes('스승')) {
    const r = P.R();
    if (r < 0.45 && n.realm > P.realm) { P.trigger = Math.max(P.trigger || 0, 1); say(P, `${J(n.name, '이가')} 수련을 지켜보다 한 곳을 짚었다. 막혔던 길이 보였다.`, 'big', P.month); if (P.R() < 0.4) giveArt(P, '견식', n); }
    else if (r < 0.75) { n.trouble = { y: P.year, k: pk(P, ['사문의 일로 사람을 찾는다', '옛 원수가 움직인다는 말을 들었다', '빚에 몰렸다']) }; say(P, `${J(n.name, '이가')} 조용히 부탁할 일이 있다 했다.`, 'bond', P.month); }
    else { yield* applyFx(P, ['rumor:any']); say(P, '사문과 강호의 소식을 들었다. 듣지 못한 이야기가 많았다.', 'muted', P.month); }
    return;
  }
  if (rel.includes('제자')) {
    if (n.realm < P.realm - 1 && n.realm < realmCap(P, n) && P.R() < 0.5) { n.realm++; say(P, `${J(n.name, '이가')} 그동안 익힌 것을 펼쳐 보였다. 손을 봐 주니 한 고비를 넘었다(${REALMS[n.realm]}).`, 'ok', P.month); }
    else { n.trouble = { y: P.year, k: '원수에게 쫓긴다' }; say(P, `${J(n.name, '이가')} 밖에서 시비가 붙어 쫓기고 있다는 것을 알았다.`, 'ng', P.month); }
    return;
  }
  // 벗·의형제·정인
  const r = P.R();
  if (r < 0.35) { const w = 20 + Math.floor(P.R() * 40); P.wealth += w; say(P, `${J(n.name, '과와')} 함께 일감을 하나 치르고 ${money(w)}을 나눴다.`, 'ok', P.month); }
  else if (r < 0.65) { yield* applyFx(P, ['rumor:any']); say(P, `${J(n.name, '이가')} ${P.age<16||(n.age??28)<16?'따뜻한 국물을 나누며':'술잔을 기울이며'} 들은 소문을 풀어 놓았다.`, 'muted', P.month); }
  else { n.trouble = { y: P.year, k: pk(P, ['빚에 몰렸다', '누명을 썼다', '원수에게 쫓긴다']) }; say(P, `웃고 있었지만 ${n.name}의 얼굴에 그늘이 있었다. 사정을 들었다.`, 'bond', P.month); }
}
// 인연이 여는 기회(9-27)
function bondOffers(P) {
  const out = [];
  if (P.captivity) return out; // 매인 몸은 사람을 찾아 나설 수 없다
  for (const n of P.bonds) {
    if (!n.alive) continue;
    if (n.trouble && (n.trouble.shown || 0) >= 3) continue; /* 같은 부탁이 달마다 몇 해씩 뜨지 않는다: 세 번 보이고 안 받으면 접는다(2026-12-04 플레이 QA: 벗의 부탁 아홉 번) */
    if (n.trouble) { const t = n.trouble; t.shown = (t.shown || 0) + 1; out.push({ n: `${n.rels[0] || ''} ${n.name}의 부탁`, hint: `${t.k}. 도움을 청한다`, go: function* () {
      n.trouble = null; say(P, `${J(n.name, '을를')} 도우러 나섰다.`, 'act', P.month);
      let ok;
      if (/쫓긴다|납치/.test(t.k)) { const e = makeNpc(P, pk(P, ['흑도 두목', '복면 살수', '산적 두목']), [0, 1]); const r = yield* fightAsk(P, e, `${n.name}의 부탁`, { lethal: true }); ok = r.win; }
      else if (/빚/.test(t.k)) { ok = P.wealth >= 50; if (ok) P.wealth -= 50; }
      else ok = check(P, /누명/.test(t.k) ? '수읽기' : '풍모', 60).ok;
      if (!P.alive) return;
      if (ok) { n.bond += 30; addFame(P, 50); say(P, `${n.name}의 일을 풀었다. 은혜를 잊지 않겠다 한다.`, 'ok', P.month); if (!n.rels.includes('은인') && n.bond >= 70 && n.rels.includes('벗')) { n.rels.push('의형제'); say(P, `${J(n.name, '과와')} 의형제를 맺었다.`, 'bond', P.month); addAch(P, '결의형제'); } }
      else { n.bond -= 5; say(P, '힘이 닿지 않았다.', 'ng', P.month); if (LIFE.D) LIFE.D.favorFail(P, n); }
    } }); continue; }
    if (n.rels.includes('벗') && !n.rels.includes('의형제') && n.bond >= 70) out.push({ n: `${J(n.name, '과와')} 의형제를 맺는다`, hint: '같은 날 죽기를 맹세한다', go: function* () { n.rels.push('의형제'); n.bond += 10; say(P, `${J(n.name, '과와')} 술잔을 깨고 의형제를 맺었다.`, 'bond', P.month); addAch(P, '결의형제'); } });
    if (n.rels.includes('맞수') && !n.rels.includes('벗') && n.bond >= 35) out.push({ n: `맞수 ${J(n.name, '과와')} 술잔을 나눈다`, hint: '칼을 섞던 사이가 벗이 될지도', go: function* () { if (check(P, '성품', 50).ok) { n.rels.push('벗'); n.bond += 15; say(P, `밤새 술을 마셨다. 새벽에 ${J(n.name, '이가')} 빈 잔을 엎으며 말했다. "칼 섞던 사이치고 술이 잘 받는구려."`, 'bond', P.month); } else { n.bond += 5; say(P, pk(P, ['서로 말이 없었다. 그래도 술은 달았다.', '지난 싸움 이야기만 하다 잔을 내려놓았다.', '술이 몇 순배 돌았지만 끝내 속말은 나오지 않았다.']), 'muted', P.month); } } });
    if (n.rels.includes('원수') && P.age >= 50 && (n.age || 0) >= 50 && n.bond > -60 && !(n.reconY > P.year - 5)) out.push({ n: `원수 ${J(n.name, '과와')} 묵은 원한을 푼다`, hint: '둘 다 늙었다', go: function* () { if (check(P, '성품', 60).ok) { n.rels = n.rels.filter(r => r !== '원수'); n.bond = 10; say(P, `${J(n.name, '과와')} 마주 앉아 지난 일을 털었다.`, 'bond', P.month); addAch(P, '원한을 끊다'); } else { n.reconY = P.year; say(P, `${J(n.name, '과와')} 마주 앉았지만 끝내 서로 등을 돌렸다.`, 'ng', P.month); } } });
    if (n.rels.includes('제자') && n.realm >= 3 && !n.sentDown && n.realm >= P.realm - 1) out.push({ n: `제자 ${J(n.name, '을를')} 하산시킨다`, hint: '이제 제 길을 가게 한다', go: function* () { n.sentDown = true; n.bond += 15; addFame(P, 300); say(P, `${J(n.name, '이가')} 큰절을 올리고 산을 내려갔다.`, 'bond', P.month); addAch(P, '청출어람(제자)'); } });
    // 14단계 2-3: 찾아가기는 까닭이 있을 때만, 살 곳은 옮기지 않고 다녀온다. 배우자·자식이 사는 집만 돌아간다
    const why = visitReason(P, n);
    // 찾아가기 제안은 두 해에 한 사람만. 같은 해에 목록을 다시 그려도 같은 사람은 남는다
    if (why && !why.home && ((P.flags.visitOfferY > P.year - 2 && !(P.flags.visitOfferY === P.year && P.flags.visitOfferN === n.name)) || out.some(o => o.visit))) continue;
    if (why && !why.home) { P.flags.visitOfferY = P.year; P.flags.visitOfferN = n.name; }
    if (why) out.push({ visit: true, n: why.home ? `${J(atText({ place: n.home }), '으로')} 집에 돌아간다` : `${kinWord(P, n)} ${J(n.name, '을를')} 찾아간다`, hint: `${why.t} · ${atText({ place: n.home })}`, go: function* () { yield* visitGo(P, n, why); } });
  }
  return out;
}
function* npcYear(P) {
  P.news = 0;
  sectPeers(P);
  for (const n of P.bonds) {
    if (!n.alive) continue;
    n.age = (n.age ?? P.age) + (n.ageY != null && P.year > n.ageY ? P.year - n.ageY : 1); n.ageY = P.year; /* 폐관·떠돌이로 건너뛴 해도 나이에 넣는다(2026-12-08 QA: 스물에 오빠였던 형제가 서른둘에 남동생) */
    const q = 0.002 + 0.0003 * Math.exp(0.09 * (n.age - 20 - (n.realm || 0) * 6));
    if (P.R() < q) {
      n.alive = false;
      const close = n.bond >= 30 || n.rels.some(r => ['스승', '배우자', '의형제', '제자', '정인'].includes(r));
      // 까닭 없는 죽음 금지(2026-12-15 정독: 「아버지 설일이 세상을 떠났다」만 한 줄). 나이·처지·무공에서 까닭을 고른다
      const why = n.cause = (n.age || 0) >= 66 ? pk(P, ['노환으로 자리에 누운 지 한 달 만에', '어느 아침 잠든 채로'])
        : (n.realm || 0) >= 1 && (n.age || 0) < 55 ? pk(P, ['오래 묵은 내상이 도져', '시비 끝의 칼부림에 휘말려', '길에서 만난 도적과 싸우다'])
        : /짐꾼|부두|어부|사공|광부|나무꾼|농/.test((n.role || '') + ' ' + ((P.origin && P.origin.n) || '')) && n.rels.some(r => ['아버지', '어머니', '형제자매'].includes(r)) ? pk(P, ['몸을 쓰는 일로 골병이 든 끝에', '일터에서 다친 데가 덧나'])
        : pk(P, ['돌림병을 앓다가', '겨울 고뿔이 가슴으로 번져', '오래 앓던 병으로']);
      if (close) say(P, `${n.rels[0] && !['벗', '아는 사람'].includes(n.rels[0]) ? kinWord(P, n) + ' ' : ''}${J(n.name, '이가')} ${why} 세상을 떠났다.`, 'big');
      if (n.rels.includes('스승')) { P.trigger = 2; say(P, '스승의 임종을 지켰다. 마지막 가르침이 가슴에 남았다.', 'bond'); if (n.bond >= 40 && !n.taught2) giveArt(P, GRADES[Math.min(5, COMMON_GRADE[n.realm] || 0)], n, '스승의 유품 비급으로 익히기 시작했다'); }
      if (n === P.spouse) { say(P, '홀로 남았다.', 'muted'); }
      if (P.house && !P.house.split && (n.rels || []).some(r => r === '아버지' || r === '어머니') && P.house.w >= 10) inheritHouse(P, n);
      continue;
    }
    npcLife(P, n);
    if (n.rels.includes('정인') || n.rels.includes('마음에 둔 사람')) continue;
    if (n.met != null && n.met < P.year - 3 && n.bond > 10 && !n.rels.includes('배우자')) n.bond -= 2;
  }
  const foe = relPeople(P, ['원수']).find(b => b.realm > 0 || b.martial); // 무공 모르는 원수(훈장·숙수)는 칼 들고 찾아오지 않는다(2026-12-04 UI QA)
  // 원수는 느닷없이 칼을 들고 오지 않는다(2026-12-02): 왜 원수인지, 그가 나를 찾고 있다는 기척이 먼저 온다. 한 해 넘게 지나서 나타난다
  if (foe && P.age >= 15 && !foe.hunting && P.R() < 0.06) {
    foe.hunting = P.year; const fd = foe.feud;
    say(P, `${fd && fd.t ? `${P.year - fd.y > 0 ? P.year - fd.y + '년 전' : '올해'} 「${fd.t}」 일로 등을 돌린 ` : ''}${J(foe.name, '이가')} 나를 찾아다닌다는 말이 들렸다. ${pk(P, ['객잔 주인이 내 생김새를 묻는 사람이 다녀갔다고 귀띔했다.', '묵는 곳 문설주에 칼끝으로 그은 자국이 하나 생겼다.', '그가 칼을 새로 벼렸다는 소문이 대장간에서 흘러나왔다.'])}`, 'ng');
    return;
  }
  if (foe && P.age >= 15 && foe.hunting && P.year - foe.hunting >= 1 && P.R() < 0.25) {
    foe.hunting = null; const fd = foe.feud;
    say(P, `${J(foe.name, '이가')} ${(foe.chaseN = (foe.chaseN || 0) + 1) > 1 ? pk(P, ['또 나타났다.', '이번에도 길목에 서 있었다.', '지치지도 않고 다시 찾아왔다.']) : '끝내 앞을 막아섰다.'}${fd && fd.pick ? ` "그날 「${fd.pick}」, 잊었느냐."` : foe.chaseN > 1 ? pk(P, [' "이번엔 못 빠져나간다."', ' "지난번 빚까지 받으러 왔다."', ' 아무 말 없이 칼부터 뽑았다.']) : ' "오래 찾았다."'}`, 'big');
    const r = yield* fightAsk(P, foe, '원수', { lethal: true, fore: engSense(P, '오래 벼린 칼이다. 이번에 꺾으면 원한을 끊을 수 있을 것 같다. 지면 목숨이 걸린다.', '오래 벼린 칼이다. 이번에 꺾어야 원한이 끝난다. 놓치면 다시 찾아온다.') });
    if (r.win) { foe.rels = foe.rels.filter(x => x !== '원수'); if (P.R() < 0.5) foe.alive = false; say(P, foe.alive ? '원수가 꺾여 물러났다.' : '원수를 베었다.', 'ok'); addAch(P, '원한을 끊다'); }
    return;
  }
  const rv = relPeople(P, ['맞수'])[0];
  if (rv && P.age >= 12 && P.hurt < 2 && P.R() < 0.15) {
    say(P, pk(P, [`맞수 ${J(rv.name, '이가')} 다시 겨루자며 찾아왔다.`, `맞수 ${J(rv.name, '이가')} 그새 무엇을 익혔는지 보자며 찾아왔다.`, `맞수 ${J(rv.name, '이가')} 보낸 결투장이 왔다. 장소는 고을 밖 둑길.`]), 'bond');
    const r = yield* fight(P, rv, { spar: true, quiet: true });
    if (rv.alive === false) return; // 비무에서 숨통을 끊었으면 전적 줄을 붙이지 않는다
    rv.bond += 5; know(P, rv);
    const rec = rv.rec || (rv.rec = { w: 0, l: 0 }); if (r.win) rec.w++; else rec.l++;
    say(P, `${r.win ? pk(P, ['이번에는 이겼다.', '끝내 상대의 칼을 떨어뜨렸다.', '마지막 한 수가 먼저 닿았다.']) : pk(P, ['이번에도 졌다.', '한 끗 차이로 밀렸다.', '상대가 그새 한 수를 더 익혀 왔다.'])} ${J(rv.name, '과와')}의 겨룸은 ${rec.w > rec.l ? '내가 앞선다' : rec.w < rec.l ? '내가 뒤진다' : '아직 팽팽하다'}.`, r.win ? 'ok' : 'ng');
    /* 맞수는 끝이 있다. 한쪽으로 크게 기울거나 둘 다 늙으면 맞수 사이를 접는다(2026-12-16 정독: 같은 맞수가 마흔 해 동안 해마다 결투장을 보냈다) */
    const gap = rec.w - rec.l, old = P.age >= 58 || (rv.age || 0) >= 62;
    if (Math.abs(gap) >= 4 || old) {
      rv.rels = rv.rels.filter(x => x !== '맞수'); if (!rv.rels.length || rv.bond >= 20) meet(P, rv, '벗');
      say(P, old ? `${J(rv.name, '이가')} 칼을 거두며 웃었다. "이제 둘 다 무릎이 먼저 아프군." 그 뒤로는 결투장 대신 술병이 왔다.` : gap > 0 ? `${J(rv.name, '이가')} 칼을 내려놓고 한참 숨을 골랐다. "이제 맞수라 부르기도 민망하다." 그날로 결투장은 끊겼다.` : `${J(rv.name, '이가')} 더는 나를 찾지 않았다. 맞수라 부르기엔 이미 저만치 앞서 있었다.`, 'bond');
    }
  }
}
// ---------- 인연의 떡밥(15단계 2-2): 싸움과 도움이 사람을 남기고, 그 사람이 성정대로 돌아온다 ----------
const T_HONOR = ['의리가 있다', '속이 깊다', '다정하다', '당차다'], T_PROUD = ['고집이 세다', '허영심이 있다', '차갑다'], T_GREED = ['욕심이 많다', '짓궂다'];
function temperOf(P, n) { if (!n.temper) n.temper = pk(P, TEMPER); return T_HONOR.includes(n.temper) ? '의' : T_PROUD.includes(n.temper) ? '오만' : T_GREED.includes(n.temper) ? '탐' : '담담'; }
const NPC_HOOKS = ['보은', '설욕적', '복수', '배신', '따름', '협박', '앙금', '연', '장물', '찾는 물건', '영입의 첫 수', '사문의 추격', '뒤탈', '빌린 칼'];
LIFE.temperOf = temperOf;
// 성정을 꾸밈말로: '허영심이 있다' → '허영심이 있는'
const TEMPER_ADN = { '다정하다': '다정한', '무뚝뚝하다': '무뚝뚝한', '당차다': '당찬', '수줍음이 많다': '수줍음이 많은', '고집이 세다': '고집이 센', '쾌활하다': '쾌활한', '차갑다': '차가운', '욕심이 많다': '욕심이 많은', '의리가 있다': '의리 있는', '허영심이 있다': '허영심이 있는', '속이 깊다': '속이 깊은', '짓궂다': '짓궂은' };
LIFE.TEMPER_ADN = TEMPER_ADN;
const temperWord = n => n.temper ? TEMPER_ADN[n.temper] || n.temper : '';
function addHook(P, h) {
  if (!h.n) return;
  P.hooks = (P.hooks || []).filter(x => !(x.k === h.k && x.n === h.n));
  h.y = P.year; P.hooks.push(h);
  if (P.hooks.length > 10) P.hooks.shift();
  (P.hookLog = P.hookLog || []).push({ k: h.k, y: P.year });
}
LIFE.addHook = addHook;
// 싸움이 끝난 뒤 남는 떡밥. 비무에서 진 윗사람에게는 배움을, 생사결에서 진 상대에게는 설욕을
function afterFightHooks(P, n, win, opts) {
  if (!n || n.saga || n.legend || n.family) return;
  localHit(P, n, win);
  if (n.alive === false) return;
  // 남들 앞에서 이긴 싸움은 눈에 띈다: 비무, 성·진(사람 많은 곳)에서 이긴 싸움
  if (win && (opts.spar || ['성', '진'].includes((G.PLACES2[P.place] || {}).t))) { P.flags.shownY = P.year; P.flags.shownWhat = opts.spar ? '지난번 비무' : `${atText(P)}에서 ${J(n.role, '과와')} 싸운 일`; }
  // 2026-12-09 사용자: 전쟁에서 맞선 적장에게 전쟁이 끝나자 '가르침을 청한다', 나를 꺾은 저쪽 유격대에게 '다시 도전한다'가 떴다.
  // 전장에서 진 상대는 스승감이 아니라 적이다. 설욕은 전쟁의 일로 표시해 두고, 휴전이 지켜지는 동안은 꺼내지 않는다(hookOffers)
  const atWar = !opts.spar && (opts.battle || (P.chain && P.chain.id === 'war'));
  // 짐승(영물)에게 진 싸움은 가르침을 청할 일이 아니다(검은 구렁이에게 '제자로 받아 달라'가 떴다), 같은 사문의 사형제도 스승으로 청하지 않는다(2026-12-09 사용자)
  if (!win && !atWar && !n.beast && !n.rels.some(r => /사형|사저|사제|사매|동문/.test(r)) && n.realm > P.realm && P.age <= 40 && !n.rels.includes('원수') && !n.rels.includes('스승') && (!n.t || n.t === '중' || (SIDE_OK[sideOf(P)] || []).includes(n.t))) {
    fleshOut(P, n);
    addHook(P, { k: '배움', n, until: P.year + 2, why: `${n.name}에게 진 싸움` });
  }
  if (!win && opts.lethal && !opts.spar && P.alive) { fleshOut(P, n); addHook(P, atWar ? { k: '설욕', n, war: (P.chain && P.chain.v && P.chain.v.foe) || n.org || '저쪽', why: `전장에서 ${n.name}에게 크게 진 일` } : { k: '설욕', n, why: `${n.name}에게 크게 진 생사결` }); }
}
// 상속(2026-12-02): 부모가 떠나면 가산이 나뉜다. 형제가 많으면 몫이 준다. 맏이·직계는 더 받는다. 파문당했거나 집을 등졌으면 몫이 깎인다
function inheritHouse(P, n) {
  // 한 부모가 살아 있으면 집은 그 부모가 지킨다. 가산은 두 분이 다 떠난 뒤에 나눈다(2026-12-15: 어머니가 떠난 해 아홉 살 아이가 형제와 가산을 나눴다)
  if ((familyOf(P) || []).some(b => b !== n && b.alive !== false && (b.rels || []).some(r => r === '아버지' || r === '어머니'))) return;
  const sibs = (familyOf(P) || []).filter(b => b.alive && (b.rels || []).includes('형제자매')).length;
  let share = 1 / (1 + sibs) * (P.member && P.member.kind === '방계' ? 0.6 : 1) * (P.flags.expelled || P.flags.leftHome ? 0.5 : 1);
  const v = Math.round(P.house.w * Math.min(0.7, share));
  P.house.split = P.year; P.house.w -= v; P.wealth += v;
  say(P, `${J(n.name, '이가')} 남긴 가산을 나누었다.${sibs ? ` 형제 ${menWord(sibs)}과 나누니` : ''} 내 몫은 ${money(v)}${v >= 1000 ? '이다. 이제 내 손으로 굴려야 할 돈이다' : '이다'}.`, 'big');
}
// 쓰러진 상대를 어떻게 하는가. true(죽임) / false(살림)
function* spareAsk(P, n, fo = {}) {
  fleshOut(P, n); P._killCtx = null;
  // 보는 눈(2026-12-02): 비무대·대회, 상대가 거느린 무리 앞에서는 숨길 수 없다. 그 밖에는 아무도 모르게 끝낼 수도 있다
  const seen = !!(fo.spar || /대회|비무|도장/.test(fo.title || '')) || (n.men || 0) > 1;
  // 이름 있는 세력(무림맹·문파·세가·마교·관부, 위상 2 이상)에 몸담은 자는 진다고 남의 수하가 되지 않는다. 진영이 다르면 더더욱. 무릎 꿇는 것은 떠돌이·군소 흑도뿐이다(2026-12-03 사용자 지적: 마교에 굴복하는 무림맹 추살대주)
  const nf = n.fid ? facDef(n.fid) : n.org ? facDef(facIdByName(P, n.org)) : null;
  const sworn = !!nf && !(P.member && P.member.fid === nf.id) && ((nf.prestige || 0) >= 2 || ['sect', 'clan', 'demon', 'league', 'guard'].includes(nf.lad));
  const kneel = !sworn && ((n.men || 0) > 1 || temperOf(P, n) === '의');
  // 살생 금지 사문의 예외는 정해진 것뿐이다: 정파 사문이 마도를 칠 때(2026-12-09 사용자: 불살이 기본이고 예외는 규칙으로만)
  const myRuleF = P.member && facDef(P.member.fid), banKill = !!myRuleF && (myRuleF.rules || []).includes('살생 금지'), demonX = banKill && myRuleF.t === '정' && (n.t === '마' || /마교|마두|혈교|마인/.test(`${n.role || ''}${n.org || ''}`));
  const opts = [['숨통을 끊는다', fo.battle ? '' : banKill && !demonX ? '사문의 살생 금지를 어긴다' : demonX ? '마도는 살생 금지의 예외다' : n.t === '사' || n.t === '마' ? '' : '악명'], ['살려 보낸다', '은혜로 갚을지 원한으로 갚을지는 그 사람에게 달렸다']];
  if (kneel) opts.push(['무릎 꿇린다', ((n.men || 0) > 1 ? `무리 ${menWord(n.men)}과 함께 수하로` : '수하로 삼는다') + (LIFE.BD ? '. ' + LIFE.BD.hint(P, n) : '')]); // 들이기 전에 뒤탈이 말로 보인다(T41)
  let ch;
  const noKill = !fo.battle && banKill && !demonX;
  const hideI = noKill && !seen ? opts.push(['외진 곳으로 끌고 가 아무도 모르게 끝낸다', '들키면 숨기려 한 죄까지 더해진다']) - 1 : -1;
  if (P.auto && noKill) ch = kneel && P.R() < 0.3 ? 2 : 1;
  else if (P.auto) { const r = P.R(); ch = P.align >= 20 ? (r < 0.7 ? 1 : kneel && r < 0.85 ? 2 : 0) : P.align <= -20 ? (r < 0.6 ? 0 : kneel && r < 0.8 ? 2 : 1) : kneel && r < 0.25 ? 2 : r < 0.6 ? 1 : 0; }
  /* 두 경지 넘게 아래인 이름 없는 상대는 묻지 않고 내 성향대로 넘긴다(2026-12-04 QA: 졸개를 이길 때마다 「쓰러진 상대」를 물어 한 해 스무 번 넘게 묻는 해가 생겼다) */
  else if ((n.realm || 0) <= P.realm - 2 && !n.saga && !n.legend && !(n.men > 1) && !(n.rels || []).some(r => ['원수', '맞수', '스승', '벗', '의형제', '정인', '배우자'].includes(r))) ch = !noKill && P.align <= -30 ? 0 : 1;
  else ch = yield { ask: '쓰러진 상대', text: `${J(n.name, '이가')} 무릎을 꿇고 피를 토한다.${n.temper ? ` 눈빛을 보니 ${temperWord(n)} 자다.` : ''}${seen ? ' 보는 눈이 많다.' : noKill ? ' 둘러보니 지켜보는 사람은 없다.' : ''}`, who: n, options: opts };
  if (ch === hideI && hideI >= 0) {
    const r = check(P, '지략', 50, P.realm * 4);
    n.alive = false; n.died = P.year;
    if (r.ok) { P._killCtx = { secret: true }; say(P, `${J(n.name, '을를')} 숲 안쪽 골짜기로 끌고 갔다. 일을 끝내고 흙을 덮었다. 칼을 개울에 씻고 돌아섰다. 길에는 아무도 없었다.`, 'ng', P.month); }
    else { P._killCtx = { tried: true }; say(P, `${J(n.name, '을를')} 골짜기로 끌고 가 끝냈다. 돌아서는데 나뭇짐을 진 사내가 능선에서 이쪽을 보고 있었다. 눈이 마주치자 사내는 짐을 버리고 달아났다.`, 'ng', P.month); }
    return true;
  }
  if (ch === 0) {
    n.alive = false; n.died = P.year; say(P, `${n.name}의 숨통을 끊었다.`, 'ng', P.month);
    if (n.t !== '사' && n.t !== '마') addFame(P, 30, 'infamy');
    if (P.R() < 0.25) addHook(P, { k: '복수', n, due: P.year + 3 + Math.floor(P.R() * 6), why: `${J(n.name, '을를')} 벤 일` });
    return true;
  }
  if (ch === 2) {
    meet(P, n, '수하'); n.bond = Math.max(n.bond, 10); n.kneelY = P.year;
    // 무릎 꿇은 우두머리도 머릿수에 든다
    gainMen(P, 1 + ((n.men || 0) > 1 ? Math.min(n.men, 3 + Math.floor(n.men / 3)) : 0), (n.men || 0) > 1 ? `${J(n.name, '과와')} 그 무리` : null);
    say(P, `${J(n.name, '이가')} 머리를 땅에 찧었다. 오늘부터 네 사람이 되겠다 한다.`, 'bond', P.month);
    if (LIFE.BD) LIFE.BD.take(P, n, '굴복');
    if (LIFE.BD ? n.bag === 'turn' : (temperOf(P, n) !== '의' && P.R() < 0.35)) addHook(P, { k: '배신', n, due: P.year + 1 + Math.floor(P.R() * 4), why: `무릎 꿇린 ${n.name}` }); // 딴마음이 보였던 자가 등을 친다(engine/bound.js 뒤탈)
    return false;
  }
  if ((n.rels || []).includes('원수')) { const cc = P.cnt || (P.cnt = {}); cc.용서 = (cc.용서 || 0) + 1; } // 원수를 살려 보냈다(engine/growk.js 「원수를 놓아준 손」)
  n.spared = P.year; n.bond += 5; meet(P, n, '아는 사람');
  { const sp = ['{o} 살려 보냈다. 비틀거리며 사라지는 등을 오래 보았다.', '손을 거두고 길을 비켜 주었다. {a} 한동안 나를 노려보다 돌아섰다.', '"다시 내 앞에 서지 마라." {a} 피 묻은 소매로 입가를 훔치며 물러갔다.', '{o} 그냥 보냈다. 목숨 하나 거두지 않은 것이 이상하게 마음을 가볍게 했다.', '쓰러진 {o} 일으켜 세워 보냈다. 고맙다는 말은 끝내 없었다.'], u = P._spareT || (P._spareT = []), l = sp.filter(x => !u.includes(x)), t = pk(P, l.length ? l : sp); u.push(t); n.spareCold = /노려보|서지 마라|끝내 없었/.test(t) ? P.year : null; /* 노려보다 돌아선 자, 내가 '다시 서지 마라' 한 자는 그 길로 돌아와 무릎 꿇지 않는다(2026-12-09 감사) */ say(P, t.replace('{o}', J(n.name, '을를')).replace('{a}', J(n.name, '이가')), 'muted', P.month); } /* 살려 보낸 장면이 판박이로 되풀이되지 않게 */
  const g = temperOf(P, n);
  if (g === '의' || (g === '담담' && P.R() < 0.5)) addHook(P, { k: '보은', n, due: P.year + 2 + Math.floor(P.R() * 5), why: `${J(n.name, '을를')} 살려 보낸 일` });
  else if ((g === '오만' || g === '탐') && (n.spareN = (n.spareN || 0) + 1) >= 3) { /* 같은 자를 다섯 번 살려 보냈고 다섯 번 설욕하러 왔다(2026-12-16 정독). 세 번째에는 끝난다 */
    n.rels = n.rels.filter(r => r !== '원수'); P.hooks = (P.hooks || []).filter(x => !(x.k === '설욕적' && x.n === n));
    say(P, `${J(n.name, '은는')} 이번엔 아무 말도 하지 않았다. 부러진 칼을 길가에 버리고 절룩이며 멀어졌다. 다시는 나를 찾지 않을 것이다.`, 'muted');
  }
  else if (g === '오만' || g === '탐') addHook(P, { k: '설욕적', n, due: P.year + 2 + Math.floor(P.R() * 4), why: `${J(n.name, '을를')} 살려 보낸 일` });
  return false;
}
// 기회에 오르는 떡밥: 내가 움직이는 쪽(배움·설욕)
function hookOffers(P) {
  const out = [];
  for (const h of (P.hooks || []).slice()) {
    const n = h.n; if (!n || n.alive === false || (h.k === '배움' && n.beast)) { P.hooks = P.hooks.filter(x => x !== h); continue; }
    if (h.k === '배움') {
      if (P.year > h.until || relPeople(P, ['스승']).some(b => b.alive && b.realm >= n.realm) || n.realm <= P.realm) { P.hooks = P.hooks.filter(x => x !== h); continue; }
      out.push({ n: `${J(n.name, '을를')} 다시 찾아가 가르침을 청한다`, hint: `${P.year > h.y ? `${P.year - h.y}년 전` : '얼마 전'} 나를 꺾은 ${n.role}${n.temper ? ` · ${n.temper}` : ''}`, go: function* () { P.hooks = P.hooks.filter(x => x !== h); yield* askLessonFrom(P, n, h); } });
    } else if (h.k === '설욕' && h.war && ((P.chain && P.chain.id === 'war') || P.year - (P.flags.warEndY ?? -99) < 3)) {
      continue; // 전장의 빚은 전쟁 중이거나 휴전이 지켜지는 세 해 동안 꺼내지 않는다(2026-12-09 사용자: 전쟁이 끝나자마자 저쪽 유격대에게 '다시 도전한다')
    } else if (h.k === '설욕' && P.realm >= n.realm && P.year - h.y >= 1 && (P.hurt || 0) < 2) {
      out.push({ n: h.war ? `전장에서 나를 꺾은 ${J(n.name, '을를')} 찾아가 결판을 청한다` : `${n.name}에게 다시 도전한다`, hint: h.war ? `${J(h.war, '과와')}의 싸움이 멎은 지 ${P.year - (P.flags.warEndY ?? h.y)}년. ${h.why}을 아직 갚지 못했다` : `${h.why}. 이제는 해 볼 만하다`, go: function* () {
        P.hooks = P.hooks.filter(x => x !== h); (P.hookPaid = P.hookPaid || []).push(h.k);
        say(P, `${J(h.why, '을를')} 잊은 적이 없다. ${J(n.name, '을를')} 찾아갔다.`, 'act', P.month);
        const r = yield* fightAsk(P, n, '설욕', { lethal: n.t === '사' || n.t === '마' });
        if (P.alive && r.win) { addFame(P, 100 + n.realm * 80); say(P, '오래 묵은 빚을 갚았다.', 'ok', P.month); }
      } });
    }
  }
  return out;
}
LIFE.hookOffers = hookOffers;
// 나를 꺾은 사람에게 배움을 청한다. 받아들이는 방식은 그 사람의 성정이 정한다
function* askLessonFrom(P, n, h) {
  (P.hookPaid = P.hookPaid || []).push(h.k);
  const g = temperOf(P, n);
  const text = `${J(h.why, '이가')} 머리에서 떠나지 않았다. ${J(n.name, '을를')} 다시 찾아갔다.${n.temper && (n.age || 20) >= 15 && P.age >= 15 ? ` ${temperWord(n)} 사람이라 들었다.` : ''}`;
  // 같은 사문의 사형제(같은 항렬)에게 제자로 받아 달라 하지 않는다. 사부는 사문이 정한다(2026-12-09 사용자: 사형한테 졌다고 사형에게 제자로 받아들여 달라는 것은 어색하다)
  const kin = (P.member && (n.fid === P.member.fid || (n.fid == null && n.org && facDef(P.member.fid) && n.org === facDef(P.member.fid).n))) || (n.rels || []).some(r => /^(전 )?(사형|사저|사제|사매|사촌)$|동문/.test(r));
  const opts0 = [['제자로 받아 달라 청한다', g === '오만' ? '쉽게 받아 주지 않을 사람이다' : g === '탐' ? '빈손으로는 어렵다' : ''], [kin ? '그날 막힌 한 수를 묻는다' : '그때의 한 수만 묻는다', '깨달음의 계기'], ['돌아선다', '']];
  const ids = kin ? [1, 2] : [0, 1, 2];
  const c0 = yield { ask: '진 상대를 다시 찾아가다', text, who: n, month: P.month, options: ids.map(k => opts0[k]) };
  const ch = ids[c0] ?? 2;
  say(P, text, 'bond', P.month);
  if (ch === 2) return;
  meet(P, n, '아는 사람');
  if (ch === 1) {
    const r = check(P, '이해', 50, P.enl * 4);
    if (r.ok) { P.trigger = Math.max(P.trigger || 0, 1); n.bond += 8; say(P, `${J(n.name, '이가')} 그날 내 ${LIFE.QC ? LIFE.QC.myW(P) : '칼'}이 왜 막혔는지 짚어 주었다. 몸이 먼저 알아들었다.`, 'ok', P.month); }
    else say(P, `${J(n.name, '이가')} "그건 네가 찾아라" 하고 돌아섰다.`, 'muted', P.month);
    return;
  }
  let ok = false;
  if (g === '의') {
    ok = check(P, '성품', 45).ok;
    if (!ok) { say(P, `${J(n.name, '이가')} 고개를 저었다. "제자를 들일 처지가 못 된다. 대신 이것만 기억해라."`, 'muted', P.month); P.trigger = Math.max(P.trigger || 0, 1); }
  } else if (g === '오만') {
    say(P, '대답 대신 문이 닫혔다. 사흘 밤낮 문 앞에 꿇어앉았다.', 'act', P.month);
    ok = check(P, '의지', 60).ok;
    if (!ok) { say(P, '"근성은 있구나. 하지만 내 제자감은 아니다."', 'ng', P.month); hurtMe(P, 1, { kind: '병', why: '눈비 속에 꿇어앉아' }); }
  } else if (g === '탐') {
    const fee = 30 + n.realm * 40;
    if (P.wealth >= fee) { P.wealth -= fee; say(P, `${money(fee)}을 내밀자 표정이 풀렸다. 스승이라기보다 값을 받고 가르치는 사람이다.`, 'muted', P.month); giveArt(P, P.arts.length ? '다음 등급' : '삼류', n, `${n.name}에게 값을 치르고 배웠다`); n.bond += 5; }
    else say(P, '"빈손으로 왔느냐." 문전박대였다.', 'ng', P.month);
    return;
  } else {
    ok = check(P, P.R() < 0.5 ? '성품' : '이해', 55).ok;
    if (!ok) say(P, `${J(n.name, '은는')} 한참 나를 내려다보다 고개를 저었다. "그날 진 것으로 배울 건 다 배웠을 게다. 나머지는 네 몫이다."`, 'ng', P.month);
  }
  if (ok) {
    meet(P, n, '스승'); relHook(P, n, '스승'); n.bond = Math.max(n.bond, 20);
    say(P, `${J(n.name, '이가')} 끝내 고개를 끄덕였다. "내일 새벽, 해 뜨기 전에 와라. 늦으면 그걸로 끝이다."`, 'big', P.month); addAch(P, '스승의 부름');
    if (P.R() < 0.5) giveArt(P, P.arts.length ? '다음 등급' : '삼류', n, `${n.name}에게서 배웠다`);
  }
}
// 원수는 큰 사문의 산문 안까지 걸어 들어오지 못한다(2026-12-09 사용자: 산문에 있는데 어떻게 오나, 폐관했는데 찾아오면 소림이 무너졌냐).
// 산문 안에 사는 제자에게 찾아온 칼은 산문 아래에서 멈춘다: 폐관 중이면 지객당이 돌려보내고 일은 뒤로 미뤄진다.
// 그 밖에는 도전장을 맡기고 산 아래에서 기다린다. 내려가 받든지, 사문에 알리든지(사문이 사람을 내려보낸다), 못 본 척하든지. 미룬 칼은 내가 산문을 나선 길에서 다시 온다
const inGate = P => settledIn(P) && !['강호 유람', '협행·의뢰'].includes(P.plan) && (facDef(P.member.fid).prestige || 0) >= 1;
function* gateGuard(P, h, n, mo) {
  const ago = Math.max(1, P.year - (h.y || P.year));
  const back = y => { h.due = y; h.waited = (h.waited || 0) + 1; P.hooks = (P.hooks || []).filter(x => x !== h); P.hooks.push(h); }; // 처음 생긴 해(h.y)는 그대로 둔다
  // 문을 건 해에는 산문 안이든 홀로 든 석실이든 칼이 문 안으로 들어오지 않는다. 한 해 중간에 문을 걸어 planUntil이 올해여도 마찬가지다
  if (P.plan === '폐관' && !P.captivity && !P.jail) {
    if (!inGate(P)) { if (!h.toldClosed) { h.toldClosed = 1; say(P, `${h.k === '복수' ? '나를 찾는 낯선 젊은이가' : J(n.name, '이가')} 거처 앞까지 왔다가 닫힌 석실 문 앞에서 발길을 돌렸다고 한다. 폐관을 마치고서야 들었다.`, 'muted', mo); } back(Math.max(P.flags.planUntil || 0, P.year) + 1); return true; }
    if (!h.toldClosed) { h.toldClosed = 1; say(P, `산문 아래에 ${h.k === '복수' ? '나를 찾는 낯선 젊은이' : J(n.name, '이가')} 왔었다고 한다. 폐관 중이라는 말에 지객당이 돌려보냈다. 폐관을 마치고서야 들었다.`, 'muted', mo); }
    back(Math.max(P.flags.planUntil || 0, P.year) + 1); return true;
  }
  if (!inGate(P)) return false;
  const f = facDef(P.member.fid);
  if ((h.waited || 0) >= 3) return false; // 세 번 넘게 미룬 칼은 산 아래 길에서 기어이 마주친다
  const who = h.k === '복수' ? '나를 찾는 낯선 젊은이' : `${ago}년 전 살려 보낸 ${n.name}`;
  const w = h.waited || 0;
  let text = w === 0 ? `${J(who, '이가')} ${f.n}의 산문 아래까지 왔다. 산문을 넘지는 못하고 지객당에 서찰 한 장을 맡겼다. "${P.name}. 산 아래 갈림길에서 기다린다. 사흘이다."`
    : w === 1 ? `지객당 제자가 서찰을 또 들고 왔다. ${J(who, '이가')} 다시 산문 아래에 왔다고 한다. 이번 서찰은 한 줄이었다. "또 숨을 텐가."`
    : `세 번째 서찰이다. 글자는 없고 칼끝으로 그은 금 하나만 있었다. 지객당 제자가 말했다. "갈림길 정자에 그 사람이 또 앉아 있습니다. 이번엔 떠날 기색이 없습니다."`;
  if (w === 0 && h.k === '복수') text += ' 서찰 끝에 누군가의 이름이 적혀 있다. 내 손에 죽은 이름이다.';
  const opts = [['산을 내려가 받는다', '혼자 내려간다. 저쪽은 목숨을 걸고 왔다'], [`${f.n}에 알린다`, '사문이 사람을 내려보낸다. 일은 끝나지 않고 미뤄진다'], ['못 본 척한다', '산문 안에 숨었다는 말이 돈다']];
  const ch = P.auto ? (P.realm >= (n.realm || 0) ? 0 : 1) : yield { ask: '산문 아래의 서찰', text, who: n, month: mo, options: opts };
  say(P, text, 'big', mo); if (!P.auto) say(P, `▸ ${opts[ch][0]}`, 'pick', mo);
  if (ch === 0) { say(P, '해 질 녘에 산을 내려갔다. 갈림길 정자에 사람 하나가 앉아 있었다.', 'act', mo); return false; }
  if (ch === 1) { say(P, `${f.n}의 ${f.rel === '불' ? '계율원' : '집법당'}에서 제자 넷이 내려갔다. 이튿날 돌아와 전했다. "갈림길에 아무도 없었다. 풀밭에 앉았던 자리만 남았다." 저쪽은 물러갔지만 잊은 것은 아니다.`, 'muted', mo); P.merit += 2; back(P.year + 1 + Math.floor(P.R() * 3)); return true; }
  addFame(P, -20); say(P, '서찰을 접어 두었다. 사흘 뒤 갈림길 정자 기둥에 「산문 뒤에 숨은 자」라는 글씨가 새겨졌다는 말이 들렸다.', 'muted', mo); back(P.year + 1 + Math.floor(P.R() * 3)); return true;
}
// 때가 되어 그 사람이 찾아온다(보은·설욕적·복수·배신·따름)
function* hookEvent(P, h, mo) {
  const n = h.n; if (!n) return;
  (P.hookPaid = P.hookPaid || []).push(h.k);
  if (h.k === '협박') { yield* blackmail(P, h, mo); return; }
  if (h.k === '뒤탈') { if (LIFE.K) yield* LIFE.K.hook(P, h, mo); return; }
  if (LIFE.V && LIFE.V.HOOKS.includes(h.k)) { yield* LIFE.V.hook(P, h, mo); return; }
  const ago = Math.max(1, P.year - h.y);
  if (h.k === '복수') {
    const av = h.av || makeNpc(P, n.sex === 'f' ? '복수를 다짐한 딸' : '복수를 다짐한 아들', [0, 1], { surname: n.surname }); if (!h.av) { fleshOut(P, av); av.age = Math.max(16, av.age); h.av = av; }
    if (yield* gateGuard(P, h, av, mo)) return;
    say(P, `${ago}년 전 ${J(h.why, '을를')} 아는 자가 찾아왔다. "${n.name}의 핏줄이다."`, 'big', mo);
    const r = yield* fightAsk(P, av, '핏줄의 복수', { lethal: true });
    if (P.alive && !r.win) meet(P, av, '원수');
    return;
  }
  if (n.alive === false) return;
  if (LIFE.D && (h.k === '앙금' || h.k === '연')) { yield* LIFE.D.seedReturn(P, h, mo); return; }
  if (h.k === '설욕적') {
    if (n.beast) { P.hooks = (P.hooks || []).filter(x => x !== h); return; } // 짐승은 설욕하러 오지 않는다
    if ((n.rels || []).some(r => ['수하', '벗', '의형제', '배우자', '제자', '정인'].includes(r))) return; // 그사이 충성을 맹세한 수하는 설욕하러 오지 않는다(2026-12-04 UI QA)
    if (yield* gateGuard(P, h, n, mo)) return;
    const r0 = n.realm; if (P.year - (n.spared || n.met || P.year) >= 3 && (n.age || 30) < 55 && P.R() < 0.25 + 0.4 * (n.tal ?? 0.5)) { n.realm = Math.min(7, n.realm + 1); n.g = COMMON_GRADE[n.realm]; n.shown = n.realm; capRealm(P, n); } // 설욕하러 온 자는 세월과 재능만큼만 올랐다(억지로 나를 따라오지 않는다)
    const ss = n.realm > r0 ? ['살려 보낸 그때와 기척이 다르다. 그사이 한 고비를 넘은 것 같다.', '그때보다 한 경지 위다. 이번에는 목숨을 걸고 왔다.'] : ['그때보다 눈빛이 독해졌다. 이번에는 목숨을 걸고 온 것 같다.', '이번에는 목숨을 걸고 왔다. 살려 보낸 값을 받으러 온 것이다.'];
    say(P, (n.revN = (n.revN || 0) + 1) === 1 ? `${ago}년 전 살려 보낸 ${J(n.name, '이가')} 다시 나타났다. 그사이 무언가를 얻은 눈빛이다.` : pk(P, [`${J(n.name, '이가')} 또 왔다. 이번이 몇 번째인지 이제 세기도 싫다.`, `${ago}년 만에 ${J(n.name, '이가')} 다시 길을 막았다. 지난번 내가 남긴 흉터가 얼굴에 그대로다.`, `또 그자다. ${J(n.name, '이가')} 이번엔 칼을 바꿔 들고 왔다.`]), 'big', mo);
    meet(P, n, '원수');
    yield* fightAsk(P, n, '살려 보낸 자의 설욕', { lethal: true, fore: engSense(P, ss[0], ss[1]) });
    return;
  }
  if (h.k === '배신') {
    if (!n.rels.includes('수하')) return;
    const loss = Math.round(P.wealth * 0.25);
    P.wealth -= loss; n.rels = n.rels.filter(r => r !== '수하'); n.rels.push('원수'); addAch(P, '배신당하다'); loseMen(P, Math.min(myMen(P), 2 + Math.floor(P.R() * 4)));
    say(P, `${ago}년 전 내게 무릎 꿇었던 ${J(n.name, '이가')} 밤사이 사라졌다. 금고에서 ${money(loss)}이 비었고 몇 사람이 따라갔다.`, 'ng', mo);
    return;
  }
  if (h.k === '따름') {
    const young = (n.age || 30) < P.age - 10 && P.realm >= 2;
    const ch = yield { ask: '찾아온 사람', text: `${ago}년 전 칼도 뽑지 않고 물러나게 했던 ${J(n.name, '이가')} 찾아와 엎드렸다. "그날의 기세를 잊을 수 없습니다. 곁에서 배우게 해 주십시오."`, who: n, options: [['곁에 둔다', `${young ? '제자로' : '수하로'}. ${sizeUp(P, n).txt}`, 'fore'], ['돌려보낸다', '', 'fore']] };
    if (ch === 0) { const rel = young ? '제자' : '수하'; meet(P, n, rel); relHook(P, n, rel); n.bond = 25; say(P, `${J(n.name, '이가')} 이마를 땅에 댄 채 한참 일어나지 않았다. 그날부터 ${rel === '제자' ? '제자가 되어 새벽마다 내 뒤에서 기마자세를 섰다' : '수하가 되어 내 짐을 먼저 졌다'}.`, 'bond', mo); }
    else say(P, `${J(n.name, '이가')} 세 번 절하고 떠났다.`, 'muted', mo);
    return;
  }
  // 보은: 지금 내게 모자란 것으로 갚는다. 새 은혜가 아니라 내가 베푼 빚을 갚는 것이다(원장에서 한 줄을 지운다)
  meet(P, n); if (!(LIFE.V3 && LIFE.V3.repay && LIFE.V3.repay(P, n, 'me')) && !n.rels.includes('은인')) n.rels.push('은인');
  const lead = `${J(h.why, '을를')} 잊지 않았다며 ${J(n.name, '이가')} 찾아왔다(${ago}년 만).`;
  if ((P.wounds || []).some(w => w.lv >= 2)) { say(P, `${lead} 이름난 의원을 데려와 상처를 보게 했다.`, 'bond', mo); LIFE.RP?.note(P,n,'helpMe',{t:'살려 보낸 뒤 이름난 의원을 데려와 치료를 도왔다'});treatWound(P, 0.35, '상처가 눈에 띄게 아물었다.'); n.bond += 10; return; }
  if (!relPeople(P, ['스승']).some(b => b.alive && b.realm > P.realm) && P.age <= 30) {
    const m = makeNpc(P, pk(P, ['은거한 고수', '산사의 노승', '도관의 도사']), [1, 2], { keep: true }); if (m.realm <= P.realm) m.realm = Math.min(7, P.realm + 1); capRealm(P, m); m.age = 55 + Math.floor(P.R() * 25); fleshOut(P, m);
    if (LIFE.ACT && LIFE.ACT.def('px_repay')) { yield* LIFE.ACT.run(P, { id: 'px_repay', n: '은혜 갚음', arg: { n, m, lead, per: perceive(P, m).txt } }, mo); return; } // 소개받는 고수의 속(그냥·몸이 다함·쫓기는 몸)과 나다운 길(data/act_repay.js, 2026-12-21)
    const ch = yield { ask: '은혜 갚음', text: `${lead} "제가 아는 분 가운데 제자를 찾는 분이 계십니다. 제 이름을 대면 문은 열어 줄 겁니다." ${m.role} ${m.name}. ${perceive(P, m).txt}.`, who: n, /* 말하는 사람은 찾아온 사람이다. 소개받는 이는 글로만(2026-12-16 QA: 글은 탕미, 이름판은 위대담) */ options: [['소개를 받아 찾아간다', '시험이 있다'], ['마음만 받는다', '']] };
    say(P, lead, 'bond', mo);
    if (ch === 0) { if (check(P, P.R() < 0.5 ? '성품' : '이해', 45).ok) { meet(P, m, '스승'); relHook(P, m, '스승'); m.bond = 20; say(P, `${n.name}의 소개로 ${J(m.name, '을를')} 스승으로 모셨다.`, 'big', mo); } else say(P, `${J(m.name, '이가')} 한참 보더니 "아직 때가 아니다" 하고 돌려보냈다.`, 'ng', mo); }
    return;
  }
  if ((P.force || (P.member && P.member.rank >= 3)) && P.R() < 0.6) { meet(P, n, '수하'); n.bond += 15; if (LIFE.BD) { n.bag = n.bag || 'none'; LIFE.BD.take(P, n, '보은'); } say(P, `${lead} "그날 받은 목숨, 이제 대인 곁에서 쓰겠습니다." 수하가 되었다.`, 'bond', mo); return; }
  if (P.wealth < 30) { const w = 20 + Math.floor(P.R() * 40); P.wealth += w; say(P, `${lead} 살림이 어렵다는 말을 듣고 ${money(w)}을 놓고 갔다.`, 'bond', mo); return; }
  say(P, `${J(n.name, '이가')} 술 한 동이와 귀한 소식을 들고 찾아왔다(${ago}년 만). ${J(h.why, '을를')} 잊지 않았다고 했다.`, 'bond', mo); /* 지난 일 요약에서 앞 문장이 잘려 주어 없는 말이 남았다(2026-12-08 QA) */ yield* applyFx(P, ['rumor:any']); n.bond += 10;
}
// ---------- 능력이 여는 선택지(15단계 2-3) ----------
function abilityChoices(P, n, per) {
  const out = [], shown = per && per.know != null ? per.know : (n.shown ?? n.realm);
  const has = re => P.arts.filter(a => !a.lock && re.test(a.def.k)).sort((x, y) => s12(y) - s12(x))[0];
  if (P.realm >= shown + 2 && P.realm >= 2) out.push({ t: '기세만으로 누른다', ab: '기세' });
  else if (stageOf(P.fame) >= 2 && shown <= P.realm + 1) out.push({ t: '이름을 대고 물러가게 한다', ab: '이름' });
  const pt = has(/^지$/); if (pt && s12(pt) >= 4) out.push({ t: `${J('「' + pt.def.n + '」', '으로')} 혈을 짚어 제압한다`, ab: '점혈', art: pt });
  const pz = has(/^독공$/), kin = (n.rels || []).some(r => ['가족', '아버지', '어머니', '형제자매', '배우자', '자식', '친척', '사촌', '벗', '의형제', '정인'].includes(r)) || (P.member && n.fid && n.fid === P.member.fid) || (P.age < 15 && (n.age || 30) < 18);
  // 2026-12-14 사용자: 명절 잔치에서 뼈다귀를 던진 직계 사촌에게 「산화쾌독지」의 독을 썼는데 아무 뒤탈이 없었다. 한집안·한 소속 사람과 아이들 다툼에는 독을 꺼내지 않는다
  if (out.length < 2 && pz && !kin) out.push({ t: `「${pz.def.n}」의 독을 쓴다`, ab: '독', art: pz });
  else if (out.length < 2 && ((P.skill.doctor || 0) >= 200 || (P.skill.herb || 0) >= 200)) out.push({ t: '품속의 미혼약을 쓴다', ab: '독' });
  const lt = has(/^(경공|신법|보법)$/);
  if (out.length < 2 && (lt || baseOf(P, '순발') >= 130)) out.push({ t: lt ? `${J('「' + lt.def.n + '」', '으로')} 몸을 뺀다` : '재빨리 몸을 뺀다', ab: '경공', art: lt });
  return out.slice(0, 2).map(a => Object.assign({ c: '능력', dc: 0, ok: [], bad: [], crit: [], fum: [] }, a));
}
LIFE.abilityChoices = abilityChoices;
// 결과: 'win'(싸움 선택지를 이긴 것으로), 'away'(싸움 없이 물러남), 'fight'(그대로 싸움), 'bad'(불리하게 싸움)
function abilityTry(P, c, n) {
  const gap = (n.realm || 0) - P.realm;
  (P.abLog = P.abLog || []).push(c.ab);
  if (c.ab === '기세') {
    say(P, `한 걸음 내디디며 기운을 풀었다. ${J(n.name, '이가')} 칼자루에서 손을 떼고 물러섰다.`, 'ok', P.month); addFame(P, 40 + P.realm * 20);
    fleshOut(P, n); if (temperOf(P, n) === '의' && (n.age || 30) < P.age && P.R() < 0.35) addHook(P, { k: '따름', n, due: P.year + 1 + Math.floor(P.R() * 3), why: '기세로 물리친 일' });
    return 'win';
  }
  if (c.ab === '이름') {
    if (check(P, '풍모', 55, stageOf(P.fame) * 5).ok) { say(P, `이름을 듣자 ${n.name}의 얼굴빛이 변했다. 말없이 길을 비켰다.`, 'ok', P.month); addFame(P, 30); return 'win'; }
    say(P, '"이름 따위로 겁먹을 줄 알았나." 칼이 먼저 나왔다.', 'ng', P.month); return 'fight';
  }
  if (c.ab === '경공') {
    if (check(P, '순발', 50 + gap * 10, c.art ? s12(c.art) * 2 : 0).ok) { say(P, pk(P, ['발끝으로 땅을 차고 순식간에 멀어졌다. 뒤에서 욕설만 들렸다.', '지붕으로 올라 두어 번 몸을 날리자 쫓는 발소리가 끊겼다.', '골목 셋을 꺾어 돌았다. 돌아보니 아무도 없었다.', '숲으로 뛰어들었다. 나뭇가지가 얼굴을 할퀴었지만 뒤는 조용해졌다.']), 'muted', P.month); return 'away'; }
    say(P, LIFE.D ? LIFE.D.vary(P, '막힘', '몸을 빼려다 길이 막혔다. 싸울 수밖에 없다.') : '몸을 빼려다 길이 막혔다. 싸울 수밖에 없다.', 'ng', P.month); return 'fight';
  }
  if (c.ab === '점혈') {
    if (check(P, '정교', 55 + gap * 15, s12(c.art) * 2, '점혈').ok) {
      /* 같은 문하·가까운 사람과의 겨룸(문파 비무 등)은 목숨을 살려 준 일이 아니다. 은혜·설욕 떡밥을 남기지 않는다(2026-12-21 1배 QA: 비무에서 점혈로 이긴 사형 옥학이 「죽이지 않고 제압한 일을 잊지 않았다」며 찾아왔다) */
      const kin = (n.rels || []).some(r => /^(사형|사제|사저|사매|동문|벗|의형제|정인|배우자|가족|아버지|어머니|형제자매|자식|스승|제자)$/.test(r)) || (P.member && n.fid != null && n.fid === P.member.fid);
      say(P, kin ? `손끝이 먼저 닿았다. ${J(n.name, '이가')} 굳은 채 쓰러졌다. 다치게 하지 않고 끝냈다.` : `손끝이 먼저 닿았다. ${J(n.name, '이가')} 굳은 채 쓰러졌다. 죽이지 않고 끝냈다.`, 'ok', P.month);
      if (!kin) { n.spared = P.year; fleshOut(P, n); const g = temperOf(P, n);
      addHook(P, { k: g === '오만' || g === '탐' ? '설욕적' : '보은', n, due: P.year + 2 + Math.floor(P.R() * 4), why: `${J(n.name, '을를')} 죽이지 않고 제압한 일` }); }
      return 'win';
    }
    say(P, '혈을 짚는 손이 빗나갔다. 빈틈을 내준 채 싸움이 시작됐다.', 'ng', P.month); return 'bad';
  }
  if (c.ab === '독') {
    if (check(P, '정교', 55 + gap * 10, c.art ? s12(c.art) * 2 : 0).ok) { say(P, `${J(n.name, '이가')} 비틀거리다 무릎을 꿇었다. 독이 먼저 돌았다.`, 'ok', P.month); addFame(P, 30, 'infamy'); P.align = clamp(P.align - 3, -100, 100); return 'win'; }
    say(P, '바람이 바뀌어 독이 흩어졌다.', 'ng', P.month); return 'bad';
  }
  return 'fight';
}
// 스승을 찾는다(행동)
function* seekMaster(P) {
  const lv = rangeLevel(P);
  const n = makeNpc(P, pk(P, P.realm >= 3 ? ['은거한 고수', '산사의 노승', '도관의 도사', '이름 없는 노고수'] : P.realm >= 2 ? ['은거한 고수', '떠돌이 검객', '산사의 노승', '도관의 도사'] : ['은거한 고수', '떠돌이 검객', '산사의 노승', '도관의 도사', '무관의 노사부']), [1, 2 + Math.min(1, lv)], { keep: true });
  if (n.realm <= P.realm) n.realm = Math.min(7, P.realm + 1);
  capRealm(P, n);
  n.age = 50 + Math.floor(P.R() * 30); fleshOut(P, n); n.know = 1;
  const text = `수소문 끝에 ${atText(P)} 근처에 산다는 ${n.role} ${J(n.name, '을를')} 찾아갔다. ${perceive(P, n).txt}.`;
  const ch = yield { ask: '스승을 찾는다', text, month: P.month, options: [['제자로 받아 달라 청한다', '시험이 있다'], ['돌아선다', '']], who: n };
  say(P, text.replace('을(를)', J(n.name, '을를').slice(-1)), 'bond', P.month);
  if (ch === 1) return;
  const r = check(P, P.R() < 0.5 ? '성품' : '이해', 55);
  if (r.ok) { meet(P, n, '스승'); relHook(P, n, '스승'); n.bond = 15; say(P, `${J(n.name, '이가')} 고개를 끄덕였다. 스승을 모시게 되었다.`, 'big', P.month); if (P.plan === '무학 정진') P.plan = '사제와 함께'; }
  else { const low = ['근골', '오성', '심성'].sort((a, b) => (P.apt[a] ?? 50) - (P.apt[b] ?? 50))[0]; const why = (P.apt[low] ?? 50) < 45 ? pk(P, MASTER_NO[low]) : '"아직 때가 아니다."'; say(P, `받아 주지 않았다. ${why}`, 'ng', P.month); }
}
// 고수에게 한 수 청한다(14단계 2-2): 나이 든 무인이 윗 경지의 고수를 찾아가 가르침 한 마디를 얻는다
function* askMaster(P) {
  P.flags.askY = P.year;
  const n = makeNpc(P, pk(P, ['은거한 고수', '이름난 고수', '산사의 노승', '도관의 도사']), [1, 2], { keep: true });
  if (n.realm <= P.realm) n.realm = Math.min(7, P.realm + 1);
  capRealm(P, n);
  n.age = Math.max(P.age + 10, 55 + Math.floor(P.R() * 25)); fleshOut(P, n); n.know = 1;
  const gift = P.realm >= 3 ? ` 빈손으로 갈 수는 없어 ${money(30 + P.realm * 20)}어치 예물을 갖췄다.` : '';
  const text = `${atText(P)} 근처에 ${n.role} ${J(n.name, '이가')} 머문다는 말을 들었다. ${perceive(P, n).txt}.${gift}`;
  const ch = yield { ask: '고수에게 한 수 청한다', text, month: P.month, who: n, options: [['막힌 곳을 묻는다', '이해 판정. 깨달음의 계기'], ['손을 섞어 달라 청한다', '비무. 지더라도 배운다'], ['돌아선다', '']] };
  if (ch === 2) return;
  if (gift) P.wealth = Math.max(0, P.wealth - (30 + P.realm * 20));
  meet(P, n, '아는 사람'); n.bond += 10;
  if (ch === 0) {
    const r = check(P, '이해', 55 + P.realm * 3, P.enl * 4);
    if (r.ok) { P.trigger = Math.max(P.trigger || 0, r.crit ? 2 : 1); say(P, `${J(n.name, '이가')} 몇 마디를 던졌다. 오래 막혀 있던 곳에 금이 갔다.`, 'big', P.month); }
    else say(P, `${n.name}의 말은 들었지만 아직 내 것이 되지 않았다.`, 'muted', P.month);
  } else {
    const r = yield* fight(P, n, { spar: true });
    if (!P.alive) return;
    if (!r.win && P.R() < 0.6) { P.trigger = Math.max(P.trigger || 0, 1); say(P, '져서 배운 것이 더 컸다.', 'ok', P.month); }
    if (n.realm > P.realm && P.R() < 0.5) giveArt(P, '견식', n);
  }
}
// 관계도에 쓰는 자료
LIFE.graph = function (P) {
  const people = P.bonds.filter(b => b.rels.length).map(b => ({ id: b.id, name: b.name, rels: b.rels, bond: b.bond, alive: b.alive, stage: BOND_STAGE(b.bond), info: LIFE.npcInfo(P, b), log: (b.log || []).slice(-6), epithet: b.intel ? b.epithet : null, color: REL_COLOR[b.rels[b.rels.length - 1]] || '#8b7e69' }));
  const fids = new Set(Object.keys(P.rep).filter(k => Math.abs(P.rep[k]) >= 10));
  if (P.member) fids.add(P.member.fid);
  const myW = P.world && ((P.force && P.force.wid && P.world.F[P.force.wid]) || (P.member && P.world.F[P.member.fid]));
  const worldRel = {};
  if (myW && myW.rels) { const ent = Object.entries(myW.rels).filter(([id]) => P.world.F[id] && P.world.F[id].alive).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 4); for (const [id, v] of ent) { fids.add(id); worldRel[id] = v; } }
  const factions = [...fids].slice(0, 10).map(id => { const f = facDef(id) || (P.world && P.world.F[id]) || { n: id }; const rep = P.rep[id] || 0; return { id, n: f.n, rep, mine: P.member && P.member.fid === id, world: worldRel[id], stance: rep >= 30 || (P.member && P.member.fid === id) ? '우호' : rep <= -30 ? '적대' : '중립' }; });
  return { people, factions, force: P.force ? P.force.name : null };
};

// ---------- 기회·모집·이동(10단계 9-16) ----------
const KIND_NAME = { 정식: null, 속가: '속가제자', 직계: '직계', 방계: '방계', 객경: '객경', 고용: null };
function nearFactions(P, pred, dmax) {
  const me = G.PLACES2[P.place], d = dmax || Math.max(80, RANGE_DIST[rangeLevel(P)]);
  return G.FACTIONS.filter(f => factionAlive(P, f.id) && pred(f) && G.PLACES2[f.at] && (!me || Math.hypot(G.PLACES2[f.at].x - me.x, G.PLACES2[f.at].y - me.y) <= d));
}
// 모집 공고: [{n, hint, go}] — go는 고르면 도는 생성기
function recruitOffers(P) {
  // 문파·세가에서 자라는 아이(열다섯 아래)에게 바깥의 모집·품팔이·떠돌이 고수의 제안은 오지 않는다. 배움은 집안과 사문 안에서 한다(2026-12-02)
  if (P.member && P.member.kind !== '객경' && P.member.kind !== '고용' && P.age < 15) return [];
  const out = [], age = P.age, mem = P.member;
  if (P.lot && P.lot.k !== '채주') return out; // 산채·노비·밀사의 처지에서는 문파·표국·관부가 사람을 뽑으러 오지 않는다
  if (isHead(P)) return out; // 22단계: 세력을 이끄는 사람에게 남의 모집 공고·품팔이는 오지 않는다
  // 23단계: 용병 모집(연계 이야기). 전란이 잦은 시대일수록 자주 붙는다
  if (LIFE.C && !P.chain && !P.flags.quiet && P.realm >= 1 && P.realm <= 4 && age >= 16 && age <= 50 && !(mem && ['sect', 'clan', 'demon', 'league'].includes(facDef(mem.fid).lad) && mem.kind !== '속가') && !lairBound(P) && !P.flags.gongjeok && P.R() < 0.06 + 0.25 * ((P.era && P.era.dz && P.era.dz.war) || 0)) out.push({ n: '용병을 모은다는 방', hint: '몇 달은 전장에 있게 될 것 같다', go: function* () { LIFE.C.start(P, 'merc', {}); yield* LIFE.C.month(P, P.month); } });
  const fee = f => [0, 50, 200, 800][f.prestige] || 200;
  // 스카우트(9-23): 나보다 높은 스승이 없으면 재목을 알아본 고수가 먼저 찾아온다. 자질·명성이 높을수록 잦다
  // 14단계 2-2: 스승이 먼저 찾아오는 것은 스물다섯까지. 서른다섯까지는 일류 이상의 큰 재목에게만 은거 고수가 온다
  const scoutAge = age >= 8 && (age <= 25 || (age <= 35 && P.realm >= 3 && aptRung(P.apt.근골) + aptRung(P.apt.오성) >= 2.8));
  // 15단계 2-2: 고수가 먼저 찾아오는 데는 까닭이 있다. 1년 안에 남들 앞에서 이겼거나, 열두 살 아래 타고난 뼈대가 눈에 띄었다
  const seen = P.flags.shownY >= P.year - 1, bones = age <= 12 && aptAt(P.apt.근골, '넷에하나');
  // 24단계: 스승을 찾아 줄 만한 나이·경지(절정 아래, 서른다섯 아래)일 때만. 화경·현경에게 스승을 권하지 않는다
  // 산문 안에 사는 정식 제자에게는 떠돌이 고수가 스승 자리를 들고 오지 않는다. 사문이 가르친다(2026-12-03 사용자 지적)
  if (scoutAge && !settledIn(P) && P.realm <= 3 && age <= 35 && (seen || bones) && !relPeople(P, ['스승']).some(b => b.alive && b.realm > P.realm)) {
    const p = (0.06 + Math.max(0, P.apt.근골 + P.apt.오성 - 110) / 400 + stageOf(P.fame) * 0.04) * (P.flags.masterLuck ? 2 : 1);
    if (P.R() < p) {
      const role = pk(P, P.realm >= 3 || age > 25 ? ['은거한 고수', '이름 없는 노고수', '산사의 노승', '도관의 도사'] : P.realm >= 2 ? ['떠돌이 검객', '은거한 고수', '산사의 노승'] : ['떠돌이 검객', '무관의 노사부', '은거한 고수', '산사의 노승']);
      const n = makeNpc(P, role, [1, 2], { keep: true }); if (n.realm <= P.realm) n.realm = Math.min(7, P.realm + 1); capRealm(P, n);
      // 부모보다 낮은 무인이 부모 있는 아이를 데려가지 않는다
      const parTop = Math.max(0, ...P.bonds.filter(b => b.alive && !b.apart && (b.rels.includes('아버지') || b.rels.includes('어머니'))).map(b => b.realm || 0));
      const lowerThanKin = P.age < 18 && n.realm <= parTop;
      n.age = 45 + Math.floor(P.R() * 35); fleshOut(P, n);
      const why = seen ? `${J(P.flags.shownWhat || '지난번 비무', '을를')} 지켜봤다며 찾아와` : '지나가다 내 어깨와 손목을 한 번 짚어 보더니';
      if (!lowerThanKin) out.push({ n: `${role} ${n.name}의 제안`, hint: `${why} 제자로 삼고 싶다 한다. ${perceive(P, n).txt}`, go: function* () { addAch(P, '스승의 부름'); meet(P, n, '스승'); relHook(P, n, '스승'); n.bond = 20; say(P, `${role} ${J(n.name, '을를')} 스승으로 모셨다.`, 'big', P.month); if (P.R() < 0.6) giveArt(P, P.arts.length ? '다음 등급' : '삼류', n, `${n.name}에게서 배웠다`); } });
    }
  }
  // 문파의 눈: 소속 없는 재목에게 문파가 먼저 손을 내민다
  if (!mem && age >= 8 && age <= 25 && aptRung(P.apt.근골) + aptRung(P.apt.오성) >= 2.35 && P.R() < 0.12) {
    const l = nearFactions(P, f => ['sect', 'clan'].includes(f.lad) && f.id !== P.flags.leftSect && sideOk(P, f) && (!f.entry || !f.entry.sex || f.entry.sex === P.sex) && (f.prestige || 0) <= 2 + (aptRung(P.apt.근골) + aptRung(P.apt.오성) >= 3.4 ? 1 : 0), 300);
    // 2026-12-08 사용자: 인연도 까닭도 없이 소속이 딸깍 바뀐다. 문파가 먼저 찾아오려면 내 재목을 알아볼 길이 있어야 한다:
    // 그 문파에 아는 사람이 있어 말을 넣었거나, 근래 남 앞에서 솜씨를 보였거나(shownY), 이름이 조금이라도 났거나
    const scout = f => { const kin = (P.bonds || []).find(b => b.alive !== false && (b.fid === f.id || b.org === f.n) && !(b.rels || []).includes('원수')); if (kin) return `${J(kin.name, '이가')} 말을 넣어`; if (P.flags.shownY >= P.year - 1) return `${J(P.flags.shownWhat || '지난번 비무', '을를')} 본 사람이 있어`; if (stageOf(P.fame) >= 1) return '소문을 듣고'; return null; };
    const ls = l.map(f => [f, scout(f)]).filter(x => x[1]);
    if (ls.length) { const [f, why] = pk(P, ls); out.push({ n: `${f.n}에서 사람이 왔다`, hint: `${why} 찾아왔다. 재목을 알아보고 시험 없이 들이겠다 한다`, go: function* () { addAch(P, '문파가 먼저 찾아오다'); say(P, `${f.n}의 사람이 ${why} 찾아왔다. 손목과 어깨를 짚어 보더니 고개를 끄덕였다.`, 'act', P.month); join(P, f.id, '그 손을 잡고 ', 0, f.lad === 'sect' ? '입문제자' : null, f.lad === 'sect' ? '정식' : undefined); } }); } /* 세가는 피가 다르면 외성 무사로(join 기본값) */
  }
  if (!mem && age >= 7 && age <= 15) {
    if (P.month <= 4) { const l = nearFactions(P, f => f.lad === 'sect' && f.id !== P.flags.leftSect && (f.prestige || 0) <= 2 && f.entry && (f.entry.via || []).includes('산문 시험') && (!f.entry.sex || f.entry.sex === P.sex));
    if (l.length) { const f = pk(P, l); out.push({ n: `${f.n} 입문 시험`, hint: '정과 신을 본다', go: function* () { const r = check(P, null, 40 + f.prestige * 10 + (P.origin.status === '천민' ? 15 : 0), (P.apt.근골 + P.apt.오성 - 100) / 4 + aptMod(P.apt.심성, 8), '입문'); if (r.ok) { join(P, f.id, '시험을 통과해 ', 0, '입문제자', '정식'); if (r.crit && P.member) { P.member.noticed = true; say(P, '심사하던 장로 하나가 내 이름을 따로 물었다.', 'big', P.month); } } else { /* 떨어진 까닭을 장면으로(2026-12-04 플레이 QA: 한 줄로 끝나던 것) */ const lo = ['근골', '오성', '심성'].sort((a, b) => P.apt[a] - P.apt[b])[0]; say(P, lo === '근골' ? `${f.n} 산문 앞 마당에 아이들이 백 명 넘게 모였다. 마보를 반 시진 서는 시험에서 내 다리가 먼저 풀렸다. 심사하던 사형이 명부에서 내 이름을 지우며 말했다. "뼈가 아직 덜 여물었다. 내년 봄에 다시 오너라."` : lo === '오성' ? `${f.n} 사형이 초식 하나를 세 번 보여 주고 따라 하라 했다. 세 번을 봐도 발이 엇갈렸다. "손이 눈을 못 따라오는구나." 명부에 내 이름은 오르지 않았다. 내년 봄에도 시험은 있다.` : (P.flags.examFailN = (P.flags.examFailN || 0) + 1) === 1 ? `${f.n} 시험의 마지막 물음은 "무공을 배워 무엇을 하겠느냐"였다. 대답이 입안에서 맴돌았다. 장로가 고개를 저었다. "마음이 먼저 와야 칼이 온다." 산을 내려오는 길이 멀었다.` : pk(P, [`${f.n} 시험에 다시 섰다. 이번엔 대답을 미리 외워 갔다. 장로가 웃었다. "외운 말은 마음이 아니다." 또 떨어졌다.`, `${f.n} 장로가 내 얼굴을 알아보았다. "또 왔구나." 물음은 같았고, 내 대답도 같은 데서 막혔다.`, `${f.n} 시험장에서 나보다 어린 아이들이 먼저 이름을 불렸다. 내 이름은 끝내 불리지 않았다.`]), 'ng', P.month); } } }); } }
  }
  if (!mem && age >= 10 && age <= 30 && P.R() < 0.6) {
    const l = nearFactions(P, f => f.lad === 'sect' && f.t === '정' && sideOk(P, f) && (!f.entry || !f.entry.sex || f.entry.sex === P.sex));
    if (l.length) { const f = pk(P, l), c = fee(f); if (P.wealth >= c) out.push({ n: `${f.n} 속가 입문`, hint: `입문비 ${money(c)}, 밖에서 살며 배운다`, go: function* () { P.wealth -= c; join(P, f.id, `입문비 ${money(c)}을 내고 `, 0, '속가제자', '속가'); } }); }
  }
  if (!mem && !P.arts.length && age >= 8 && age <= 25 && P.wealth >= 10 && P.R() < 0.6) out.push({ n: '동네 무관에 다닌다', hint: '해마다 10냥, 삼류 무공', go: function* () { P.wealth -= 10; P.flags.dojoMember = true; giveArt(P, '삼류', null, '무관에서 배우기 시작했다'); if (!heartArt(P)) learn(P, pk(P, LIFE.FREE_HEART), '무관에서 배웠다'); } });
  // 표행 일감(9-43): 표국 소속이 아니어도 한 번씩 호위로 따라갈 수 있다
  // 20단계: 사문에 매인 제자는 품을 팔러 다니지 않는다. 가까이 표국이 있고, 표두가 나를 알 까닭이 있어야 한다
  const escNear = nearFactions(P, f => f.lad === 'escort' || f.id === 'escortunion', 200), boundDisc = mem && ['sect', 'clan', 'demon', 'league'].includes(facDef(mem.fid).lad) && mem.kind !== '속가';
  if (P.realm >= 1 && P.realm <= 3 && age >= 16 && age <= 55 && ladOf(P) !== 'escort' && !boundDisc && !lairBound(P) && !P.flags.gongjeok && !(P.wanted > P.year) && escNear.length && P.R() < (P.deeds.표행 || stageOf(P.fame) >= 1 || P.flags.shownY >= P.year - 1 ? 0.3 : 0.1)) out.push({ n: '표국이 표행 호위를 구한다', hint: (P.deeds.표행 ? `지난 표행을 기억한 ${escNear[0].n} 표두가 찾아왔다. ` : P.flags.shownY >= P.year - 1 ? `내 솜씨를 본 ${escNear[0].n} 표두가 청한다. ` : `${escNear[0].n} 앞에 방이 붙었다. `) + `한 번 따라가는 일. 품삯 ${money(2 + P.realm * 2)}에서 ${money((2 + P.realm * 2) * 2)}`, go: function* () { const t = pickTpl(P, '표행'); P.deeds.표행 = (P.deeds.표행 || 0) + 1; if (t) yield* runTpl(P, t, P.month); else { const g = foeGroup(P, '녹림 산적 두목', [Math.max(1, P.realm - 1), P.realm + 1], 8); const r = yield* squadFight(P, 4, g); if (!P.alive) return; } if (P.alive) { const w = Math.round((2 + P.realm * 2) * (1 + P.R())); P.wealth += w; say(P, `표행을 마치고 품삯 ${money(w)}을 받았다.`, 'ok', P.month); } } });
  if (!mem && age >= 16 && age <= 45 && !(P.career && P.rung >= 1) && (P.deeds.표행 || P.R() < 0.2)) {
    const l = nearFactions(P, f => f.lad === 'escort' || f.id === 'escortunion', 200);
    if (l.length) out.push({ n: '표국이 사람을 구한다', hint: (P.deeds.표행 ? '표행을 함께 한 표두가 아예 들어오라 한다. ' : `${l[0].n}에 사람을 구하는 방이 붙었다. `) + (P.realm >= 1 ? '표사 자리' : '쟁자수 자리'), go: function* () { if (l.length) join(P, l[0].id, '', P.realm >= 1 ? 1 : 0, null, '고용'); else setCareer(P, 'military', '표국 쟁자수로 '); P.plan = '의뢰'; } });
  }
  if (!mem && age >= 16 && age <= 35 && P.career !== 'military' && !(P.career && P.rung >= 1 && P.era.dz.war < 0.3) && (P.era.dz.war >= 0.3 || P.era.dz.bandit >= 0.5 || P.R() < 0.08)) out.push({ n: '관부의 모병', hint: P.era.dz.war >= 0.3 ? '전란에 관부가 장정을 모은다. 군졸이 된다' : P.era.dz.bandit >= 0.5 ? '도적 떼를 칠 군졸을 모은다' : '관아 앞에 모병 방이 붙었다. 군졸이 된다', go: function* () { setCareer(P, 'military', '모병에 응해 '); } });
  // 갈 데 없는 자(쫓기는 자·정파에 원수가 있는 자·굶주린 자)에게 마교의 모집책이 온다(engine/cult.js)
  if (!mem && LIFE.CULT && LIFE.CULT.recruitOffer) { const x = LIFE.CULT.recruitOffer(P); if (x) out.push(x); }
  if (!mem && P.align <= 10 && age >= 14 && age <= 40) {
    const l = nearFactions(P, f => f.t === '사' && ['bandit', 'info'].includes(f.lad) && sideOk(P, f));
    // 2026-12-08 사용자: 인연도 없는데 딸깍 한 번에 산채·뒷골목에 들었다(40생 측정에서 들어간 일의 3/4). 이제 다리를 놓을 사람(그 세력에 있는 아는 사람)이나
    // 그쪽이 먼저 눈여겨볼 까닭(악명, 그 근방에서 칼을 쓴 일)이 있어야 말이 오고, 들어가려면 첫 일을 해내야 한다(recruitLink·recruitGo)
    const rl = l.map(f => recruitLink(P, f)).filter(Boolean);
    if (rl.length && P.R() < 0.35) { const x = pk(P, rl); out.push({ n: `${x.f.n}에서 온 말`, hint: x.why, go: function* () { yield* recruitGo(P, x); } }); }
  }
  // 용병: 삼류 이상, 전란이 짙을 때, 3년에 한 번만 나온다. 교에 매인 교도는 남의 세력 용병으로 가지 않는다(2026-12-09 플레이: 천마신교 교도에게 광명성교·마적단 용병 모집이 떴다)
  if (P.realm >= 1 && !(boundDisc && facDef(mem.fid).lad === 'demon') && !(P.flags.mercY > P.year - 3) && age >= 16 && age <= 55 && (P.era.dz.war >= 0.3 || P.era.label === '정마대전의 한가운데' || P.era.label === '문파들이 다투는 어지러운 시기')) {
    const side = pk(P, nearFactions(P, f => ['정', '사', '마'].includes(f.t) && f.prestige >= 1 && sideOk(P, f), 200)) || null;
    if (side) out.push({ n: `${J(side.n, '이가')} 용병을 모은다`, hint: side.t === '정' ? '낭인으로 지원, 싸움 셋' : '낭인으로 지원, 싸움 셋, 악명', go: function* () { P.flags.mercY = P.year; yield* mercenary(P, side); } });
  }
  // 소속이 있어도 길은 열린다(9-23): 사문의 명으로 강호행, 더 큰 곳의 초빙
  if (mem && mem.kind === '정식' && facDef(mem.fid).lad === 'sect' && age >= 14 && age < 20 && P.realm >= 1 && !(P.flags.jinsan > P.year) && !(P.flags.errandY > P.year - 3) && P.R() < 0.4) {
    const f = facDef(mem.fid), to = pk(P, placesInRange(P, ['성', '진'], 1)), sib = relPeople(P, ['사형', '사저'])[0];
    if (to) out.push({ n: '사문의 심부름으로 산을 내려간다', hint: `${sib ? sib.name + '을 따라 ' : ''}한 해 동안 서신과 물건을 나른다`, go: function* () { P.flags.errandY = P.year; P.flags.roamUntil = P.year + 1; P.flags.roamBack = P.plan; P.plan = '강호 유람'; P.merit += 4; moveTo(P, to[0]); if (LIFE.CIRCLE) LIFE.CIRCLE.sendOff(P, 'errand'); say(P, [`${f.n}의 서신을 품에 넣고 ${J(atText(P), '으로')} 내려왔다.`, sib && `${sib.rels[0]} ${J(sib.name, '이가')} 앞장섰다. "길에서는 내 말만 들어라. 사문 이름에 흙 묻히지 말고."`, '산 아래 저잣거리는 생각보다 시끄러웠다.'].filter(Boolean).join(' '), 'act', P.month); } });
  }
  if (boundWhy(P) && !(P.flags.jinsan > P.year) && age >= 15 && !(P.flags.runAskY > P.year - 3) && P.R() < (P.align <= -20 ? 0.3 : P.trigger >= 1 ? 0.12 : 0.04)) {
    P.flags.runAskY = P.year;
    const f = facDef(mem.fid);
    out.push({ n: '밤에 몰래 산문을 넘는다', hint: '탈주다. 사문이 쫓을 수 있고, 다시는 돌아가지 못할 수 있다', go: function* () {
      say(P, [`달 없는 밤에 담을 넘었다.`, relPeople(P, ['사형', '사저', '사촌']).length ? '사형제 누구에게도 말하지 않았다.' : '', '산문 아래 돌계단을 다 내려와서야 숨을 쉬었다.'].filter(Boolean).join(' '), 'big', P.month);
      if (sectArtsHeld(P).length) { turnApostate(P, f, '사문의 무공을 지닌 채 달아난 자를 그냥 두지 않을 것이다.'); } /* 2026-12-09: 사문의 주요 무공을 지닌 탈주는 배신이다 */
      else if (P.R() < 0.5) { expel(P, `날이 밝자 ${f.n}에서 사람이 내려왔다. 탈주한 제자를 둘 수 없다는 말을 전했다.`); }
      else { P.member.disc = '속가제자'; P.flags.ronin = true; repAdd(P, mem.fid, -15); say(P, `석 달 뒤 ${f.n}에서 서신이 왔다. 속가제자로 이름만 남겨 두겠다고 했다. 돌아오라는 말은 없었다.`, 'ng', P.month); }
      P.plan = '강호 유람'; moveTo(P, nearPlace(P, 80));
    } });
  }
  if (mem && mem.kind === '정식' && facDef(mem.fid).lad === 'sect' && P.realm >= 2 && age >= 20 && age <= 45 && !(P.flags.roamUntil > P.year - 4)) {
    const f = facDef(mem.fid), to = pk(P, placesInRange(P, ['성', '진', '산'], 1));
    if (to) out.push({ n: '사문의 명으로 강호에 나간다', hint: '두 해 동안 떠돈다. 공적과 견문', go: function* () { P.flags.roamUntil = P.year + 2; P.flags.roamBack = P.plan; P.plan = '강호 유람'; P.merit += 10; moveTo(P, to[0]); if (LIFE.CIRCLE) LIFE.CIRCLE.sendOff(P, 'roam'); say(P, `${f.n}의 명을 받고 ${J(atText(P), '으로')} 떠났다.`, 'act', P.month); addAch(P, '길 떠나기'); } });
  }
  if (mem && P.realm >= 4 && age >= 20 && ['고용', '객경'].includes(mem.kind)) {
    const cur = facDef(mem.fid), l = nearFactions(P, f => f.id !== mem.fid && (f.prestige || 0) > (cur.prestige || 0) && ['sect', 'clan', 'league'].includes(f.lad) && (f.t === cur.t || f.t === '중') && sideOk(P, f) && P.realm >= guestRealm(f), 300);
    // 20단계: 초빙에는 까닭이 있다. 한 해 안에 남들 앞에서 이겼거나 이름이 크게 났을 때, 다섯 해에 한 번
    if (l.length && (P.flags.shownY >= P.year - 1 || stageOf(P.fame) >= 2) && !(P.flags.inviteY > P.year - 5) && P.R() < 0.3) { const f = pk(P, l); P.flags.inviteY = P.year; out.push({ n: `${f.n}의 초빙`, hint: `${P.flags.shownY >= P.year - 1 ? J(P.flags.shownWhat || '지난번 비무', '을를') + ' 본' : '소문을 들은'} ${f.n}에서 사람을 보냈다. ${J(cur.n, '을를')} 떠나 객경으로 간다`, go: function* () { join(P, f.id, `${J(cur.n, '을를')} 떠나 `, 0, null, '객경'); repAdd(P, cur.id, -15); } }); }
  }
  if (!mem && P.realm >= 2 && stageOf(P.fame) >= 1) {
    const l = nearFactions(P, f => f.cat === '세가' && sideOk(P, f) && P.realm >= guestRealm(f), 200);
    if (l.length && !(P.flags.inviteY > P.year - 4) && P.R() < 0.3) { const f = pk(P, l); P.flags.inviteY = P.year; out.push({ n: `${f.n}의 식객 자리`, hint: `${P.flags.shownY >= P.year - 1 ? J(P.flags.shownWhat || '지난번 비무', '을를') + ' 본' : '이름을 들은'} ${f.n}에서 사람을 보냈다. 객경으로 대우받는다`, go: function* () { join(P, f.id, '식객으로 ', 0, null, '객경'); } }); }
  }
  return out;
}
function* mercenary(P, f) {
  say(P, `${f.n} 쪽에 낭인으로 지원했다.`, 'act', P.month);
  let w = 0;
  for (let i = 0; i < 3 && P.alive; i++) { const n = makeNpc(P, pk(P, ['적의 무사', '적의 낭인', '적의 조장']), [-1, 0]); const r = yield* fight(P, n, { lethal: i === 2 }); if (r.win) w++; else if (P.hurt >= 2) { say(P, '크게 다쳐 싸움터에서 물러났다.', 'ng', P.month); break; } }
  if (!P.alive) return;
  P.wealth += 30 + w * 40; P.real = Math.min(1000, P.real + 80); if (!P.member) P.flags.ronin = true;
  if (f.t === '정') addFame(P, w * 120); else addFame(P, w * 120, 'infamy');
  say(P, `${w}번 이겼다. 삯 ${money(30 + w * 40)}을 받았다.`, w >= 2 ? 'ok' : '', P.month);
  addAch(P, '용병');
  if (w >= 2 && !P.member && P.R() < 0.5) {
    const ch = yield { ask: '영입 제안', text: `삯을 셈하던 ${f.n}의 사람이 붓을 내려놓았다. 낭인으로 쓰고 버리기엔 아깝다며, 아예 ${f.n}에 들어오라 한다.`, month: P.month, options: [['받아들인다', ''], ['사양한다', '']] };
    if (ch === 0) join(P, f.id, '용병으로 공을 세워 ', 1, null, '고용');
    else say(P, `${f.n}의 사람은 더 붙잡지 않았다. "다음에 또 싸움이 나면 먼저 기별하겠소." 받을 삯은 이미 다 받았다.`, 'muted', P.month);
  }
}
// 이동의 계기(9-16): 이유가 붙은 갈 곳
function travelOffers(P) {
  const out = [], seen = new Set([P.place]);
  if (orgBound(P)) return out; // 사문에 묶인 몸은 제 뜻으로 떠나지 못한다(O2)
  const add = (pid, why) => { if (!pid || seen.has(pid) || !G.PLACES2[pid]) return; seen.add(pid); out.push({ n: `${J(atText({ place: pid }), '으로')} 떠난다`, hint: why, go: function* () { moveTo(P, pid); say(P, `${why} — ${J(atText(P), '으로')} 떠났다.`, 'act', P.month); P.era = eraOf(P); for (const x of P.era.local) say(P, x + '.', 'world', P.month); addAch(P, '길 떠나기'); } }); };
  const rq = P.rumorQueue[0]; if (rq) add(rq.place, `「${rq.kind}」 소문을 들은 곳`);
  const th = P.threads.find(t => t.place); if (th) add(th.place, `쫓던 「${th.kind || th.k}」의 자취`);
  // 까닭 없는 이주 권유(큰 도시·일 잘되는 고을)는 한곳에 네 해 넘게 머물렀을 때만 가끔 나온다
  const settled = P.year - (P.movedY ?? P.year - P.age) >= 4;
  const cities = settled && P.R() < 0.35 ? placesInRange(P, ['성']) : [];
  if (cities.length) { const [pid] = pk(P, cities); add(pid, P.realm >= 1 ? '무림대회가 열린다는 도시' : '일거리가 많다는 큰 도시'); }
  const fr = relPeople(P, ['스승', '벗', '의형제', '정인']).find(b => b.home && b.home !== P.place && b.trouble); if (fr) add(fr.home, `곤경에 빠진 ${J(fr.name, '이가')} 있는 곳`);
  if (P.era.dz.war >= 0.5 || P.era.dz.bandit >= 0.6) { const far = placesInRange(P, ['성', '진']).sort(() => P.R() - 0.5)[0]; if (far) add(far[0], '난리를 피할 곳'); }
  if (P.career && settled && P.R() < 0.3) { const c = placesInRange(P, ['성', '진']).sort(() => P.R() - 0.5)[0]; if (c) add(c[0], `${careerDef(P.career).n} 일이 잘된다는 고을`); }
  return out;
}
// 행동판이 조용히 넘어가지 않는 까닭: 지난번 판 뒤로 무엇이 바뀌었는지 한 문장으로 말한다(설계 4.1)
function boardWhy(P, o, s) {
  if (!o[1] && s[1]) { const f = facDef(s[1]); return `${f ? f.n + '에' : '소속에'} 몸담았다. 할 수 있는 일이 달라졌다. `; }
  if (o[1] && !s[1]) { const f = facDef(o[1]); return `${f ? J(f.n, '을를') : '몸담던 곳을'} 떠났다. 이제 누구의 일도 아닌 내 일을 한다. `; }
  if (o[1] && s[1] && o[1] !== s[1]) { const f = facDef(s[1]); return `${f ? f.n : '새 소속'}의 사람이 되었다. `; }
  if (o[2] !== s[2] && s[1]) return '소속에서 자리가 바뀌었다. 맡을 일도 달라졌다. ';
  if (!o[0] && s[0]) return '어른 몫을 하는 나이가 되었다. ';
  if (o[3] && !s[3]) return '다친 몸이 다 나았다. 미뤄 둔 일들이 떠올랐다. ';
  if (!o[3] && s[3]) return '몸이 성치 않다. 할 수 있는 일이 줄었다. ';
  if (o[4] !== s[4]) { const a = new Set(String(o[4]).split(',').filter(Boolean)), b = new Set(String(s[4]).split(',').filter(Boolean));
    const gone = [...a].filter(x => !b.has(x)), came = [...b].filter(x => !a.has(x));
    const W = { 폐관: '폐관을 마치고 문을 열었다. ', 진산: '산문 밖 출입이 다시 허락되었다. ', 관생: '마도관의 담을 나섰다. ', 옥: '옥에서 풀려났다. ', 포로: '사로잡혔던 몸이 풀려났다. ', 전장: '전장에서 돌아왔다. ', 사슬: '얽혀 있던 일이 끝났다. ' };
    const g = gone.find(x => W[x]); if (g) return W[g];
    if (came.includes('전장')) return '전쟁에 불려 나간 몸이다. ';
    return ''; }
  if (o[5] !== s[5] && s[5]) return `${careerDef(s[5]) ? careerDef(s[5]).n + '로' : '새 생업으로'} 먹고살게 되었다. `;
  return '';
}
// 기회(9-16): 넉 달마다. 할 수 있는 일·모집·이동 중 둘~넷
const OPP_SKIP = new Set(['travel', 'seclude']);
const OPP_TRAVEL = ['떠날 까닭도 생겼다.', '다른 고을 소식도 들린다.', '길이 부른다.'];
function* opportunity(P, withTravel) {
  if (P.age < 10 || P.plan === '폐관') return; // 문을 걸어 잠근 해에는 바깥일을 고르지 않는다
  if (LIFE.CULT && LIFE.CULT.inGwan && LIFE.CULT.inGwan(P)) return; // 마도관 관생은 담 밖의 일을 고르지 않는다. 다섯 해 동안 죽을 자리는 시험이다(2026-12-10)
  P.actUsed = P.actUsed || {};
  const acts = LIFE.actions(P).filter(a => a.ok && a.ready !== false && !OPP_SKIP.has(a.id) && !(P.member && (a.id === 'found' || a.id === 'found2')) && a.id !== 'master' && a.id !== 'askmaster' && !(a.id === 'shop' && (P.wealth < 100 || P.R() < 0.6)) && !(a.id === 'manual' && P.R() < 0.6) && !(P.actUsed[a.id] >= P.year - 2) && !petty(P, a.id)).map(a => ({ n: a.n, hint: a.desc, go: function* () { P.actUsed[a.id] = P.year; yield* doAction(P, a.id); } }));
  // 옮긴 지 두 해가 안 됐으면 떠날 곳은 덜 나온다
  // 이동(12단계 보강): 한 해에 한 번만, 한 갈래만 권한다. 소문·쫓는 일·인연·난리 같은 까닭이 있거나 오래 머문 뒤에만 나온다
  const recs = recruitOffers(P);
  let trav = [];
  if (withTravel && P.travOfferY !== P.year && P.age >= 12 && (P.year - (P.movedY ?? -99) >= 3 || P.R() < 0.15)) { trav = travelOffers(P).slice(0, 1); if (trav.length) P.travOfferY = P.year; }
  const pool = [];
  // 행동판 네 칸(v3 설계 4.2): 갈래마다 어느 칸의 일인지 단다
  const take = (l, n, g) => { for (const x of l.sort(() => P.R() - 0.5).slice(0, n)) { if (!x._g) x._g = g; pool.push(x); } };
  if (P.hurt >= 2||LIFE.CONT&&!LIFE.CONT.canDepart(P)) trav = [];
  if (LIFE.E) { take(LIFE.E.memberOffers(P), 1, '소속'); take(LIFE.E.allyOffers(P), 1, '소속'); if (P.hurt >= 1) take(LIFE.E.woundOffers(P), P.hurt >= 2 ? 2 : 1, '나'); }
  take(masterOffers(P), P.realm >= 6 ? 2 : 1, '나'); if (LIFE.ARC && LIFE.ARC.offers) take(LIFE.ARC.offers(P), 1, '나'); /* 결말 시나리오에서 내가 먼저 시작하는 일: 비무행·도전장·수소문(engine/endarcs.js) */ if (LIFE.KA && LIFE.KA.heatOffers) take(LIFE.KA.heatOffers(P), 1, '나'); /* 수배를 내리는 길(설계 8.2). 2026-12-16에 줄 주석이 이 뒤의 제안을 모두 삼켰다(2026-12-20 고침) */ take(hookOffers(P), 2, '세상'); take(localOffers(P), 1, '세상'); take(recs, 2, '세상'); take(bondOffers(P), 1, '사람'); take(leadOffers(P), 1, '소속'); take(memberOffers(P), 1, '소속'); if (LIFE.KA) take(LIFE.KA.offers(P), 1, '소속'); take(investOffers(P), 1, '나'); take(allianceOffers(P), 1, '소속'); take(projectOffers(P), 1, '소속'); take(forceOffers(P), 2, '소속'); take(bizOffers(P), 1, '나'); take(conquestOffers(P), 1, '소속'); if (LIFE.WAR) take(LIFE.WAR.offers(P), 1, '소속'); take(lairOffers(P), 1, '소속'); if (LIFE.K) take(LIFE.K.offers(P), 1, '나'); if (G.CHAIN_OFFERS4) take(G.CHAIN_OFFERS4(P, LIFE._in), 1, '세상'); take(trav, 1, '세상'); take(acts, 3, '나');
  if (P.hurt >= 2 && LIFE.E) for (let i = pool.length - 1; i >= 0; i--) if (LIFE.E.rough(pool[i])) pool.splice(i, 1);
  if(LIFE.CONT&&!LIFE.CONT.canDepart(P))for(let j=pool.length-1;j>=0;j--)if(/출행|유람|떠난다|먼.*교역|표행|용병|산을 내려|강호에 나|토벌/.test(pool[j].n))pool.splice(j,1);
  if (LIFE.W) LIFE.W.filterOffers(P, pool);
  // 소속에 몸담은 사람은 고를 일이 없는 달에도 가끔 소속의 하루가 지나간다(2026-12-02)
  const rt = LIFE.E && LIFE.E.routineName && LIFE.E.routineName(P);
  if (!pool.length) { if (rt && P.R() < 0.35) yield* LIFE.E.routine(P); return; }
  // 여러 갈래에서 모인 일을 섞어 넷만 보인다
  // 특성으로 막히는 일(겁이 많으면 도장 깨기 못 함 등)은 미리 빼고 센다. 물음 감싸개가 나중에 빼면 머리말의 「세 가지」에 둘만 보였다(2026-12-15 감사)
  if (LIFE.traitBlocked) for (let j = pool.length - 1; j >= 0; j--) if (LIFE.traitBlocked(P, pool[j].n)) pool.splice(j, 1);
  if (!pool.length) { if (rt && P.R() < 0.35) yield* LIFE.E.routine(P); return; }
  // 행동판(v3 설계 4장): 사람·소속·나·세상 네 칸. 칸을 고르면 그 칸의 일 가운데 넷까지 보인다. 사람 칸은 사람을 고른 뒤 그 관계의 동사가 붙는다(engine/board.js)
  if (rt) for (let j = pool.length - 1; j >= 0; j--) if (pool[j].n === rt[0]) pool.splice(j, 1); // 소속의 일과는 늘 맨 끝 「하던 대로」 자리에 있다. 같은 일이 칸 안에 한 번 더 들어가 머리말 개수가 어긋나던 것(2026-12-16)
  const grp = { 사람: [], 소속: [], 나: [], 세상: [] }; for (const x of pool) (grp[x._g] || grp.세상).push(x);
  // 사람 칸: 닿는 사람마다 한 줄. 고르면 그 관계의 동사 표가 열린다(engine/board.js → engine/rapport.js ACTS)
  if (LIFE.BOARD && P.age >= 12) for (const n of LIFE.BOARD.people(P).slice(0, 3)) grp.사람.unshift({ n: LIFE.BOARD.label(P, n), hint: LIFE.REL && LIFE.REL.attitude ? LIFE.REL.attitude(P, n) : '', go: function* () { P.rpWant = n.id; yield* LIFE.RP.visitNow(P); } });
  const CAT = [['사람', '사람을 찾는다'], ['소속', '소속의 일을 본다'], ['나', '내 일을 돌본다'], ['세상', '바깥일에 나선다']], cats = CAT.filter(([k]) => grp[k].length);
  const flat = cats.length <= 1 || cats.reduce((a, [k]) => a + grp[k].length, 0) <= 3;
  let opts, k0 = null;
  // 처지가 바뀐 뒤 처음 오는 판은 조용히 넘기지 않는다(설계 4.1: 성인·입문·이탈·부상 회복·갇힘이 풀림·큰 사건의 끝)
  const sigA = [P.age >= 15, P.member ? P.member.fid : '', P.member ? String(P.member.rank ?? '') : '', (P.hurt || 0) >= 2, LIFE.V3 ? [...LIFE.V3.sit(P)].join() : '', P.career || ''], old = P._boardSig;
  const why = old ? boardWhy(P, old, sigA) : ''; const due = !!why; P._boardSig = sigA;
  if (flat) opts = cats.flatMap(([k]) => grp[k]).sort(() => P.R() - 0.5).slice(0, 4);
  else {
    const c0 = yield { ask: '이번 달 할 일', due, text: `${P.month}월, ${atText(P)}. ${sceneOf(P, P.month)}${why}어디에 손을 댈까.`, month: P.month, options: cats.map(([k, lab]) => [lab, grp[k].slice(0, 2).map(x => x.n).join(' · ')]).concat([rt || ['하던 대로 지낸다', '']]) };
    if (c0 >= cats.length) { if (rt) { say(P, `▸ ${rt[0]}`, 'pick', P.month); yield* LIFE.E.routine(P); } return; }
    k0 = cats[c0][0]; say(P, `▸ ${cats[c0][1]}`, 'pick', P.month); opts = grp[k0].slice(0, 4);
    if (opts.length === 1) { say(P, `▸ ${opts[0].n}`, 'pick', P.month); yield* opts[0].go(); return; }
  }
  // 9-60: 무슨 갈림길인지 처음 보는 사람도 알게, 해 볼 만한 일이 몇 가지인지 적는다
  const nOpt = ['', '하나', '두 가지', '세 가지', '네 가지', '다섯 가지'][opts.length] || '여럿';
  const hasTrav = opts.some(o => trav.includes(o)); // 떠날 거리가 실제로 들어 있을 때만 길을 말한다
  const ch = yield { ask: k0 ? `이번 달 할 일 · ${k0}` : hasTrav ? '이번 달 할 일 · 길' : '이번 달 할 일', due: !k0 && due, text: `${k0 ? '' : `${P.month}월, ${atText(P)}. ${sceneOf(P, P.month)}`}해 볼 만한 일이 ${nOpt} 있다${opts.length > 1 ? '. 하나만 고를 수 있다' : ''}.${hasTrav ? ' ' + pk(P, OPP_TRAVEL) : ''}`, month: P.month, options: opts.map(o => [o.n, o.hint || '']).concat([rt || ['하던 대로 지낸다', '']]) };
  if (ch >= opts.length) { if (rt) { say(P, `▸ ${rt[0]}`, 'pick', P.month); yield* LIFE.E.routine(P); } return; }
  say(P, `▸ ${opts[ch].n}`, 'pick', P.month);
  yield* opts[ch].go();
}
// ---------- 소속의 일(9-33): 녹림은 털고, 살수는 청부를 받고, 표사는 표행을 이끈다 ----------
const WATER = ['river', 'dongting18', 'haisha'];
// 내 무리: 직위가 거느리는 수(UNIT)와 사다리 단계로 정한 조. 싸움 뒤 잃은 만큼만 내 수하에서 빠진다
function* squadFight(P, squad, enemy) {
  const before = P.men || 0; P.men = before + squad;
  P._squadN = squad; // 이끌고 나간 형제만 싸운다(산채에 남은 무리까지 세지 않는다)
  let r; try { r = yield* groupFight(P, enemy); } finally { P._squadN = null; }
  const lost = Math.max(0, before + squad - (P.men || 0)); // 싸움이 실제로 잃은 사람 수(이야기 쪽이 따로 굴리지 않게)
  P.men = Math.min(before, P.men || 0);
  return Object.assign({}, r, { lost: Math.min(squad, lost) });
}
function squadOf(P) { const m = P.member; return Math.max(unitSize(P), 3 + (m ? m.rank : 0) * 4); }
function foeGroup(P, role, band, men) { const rb = roleBand(role); if (rb) band = [Math.min(band[0], rb[1]), Math.min(band[1], rb[1])]; // 24단계: 산적 두목이 내 경지를 따라 현경이 되지 않게
  const SC = P._scene && P._scene.cast, old = SC && SC[role];
  const leader = old && old.alive !== false ? old : makeNpc(P, role, [band[0] - P.realm, band[1] - P.realm], { band, keep: true }); if (SC) SC[role] = leader; // 같은 장면 안의 같은 자리는 한 사람
  leader.men = men; return { men, avg: Math.max(0, band[0] - 1), leader }; }
function memberOffers(P) {
  const m = P.member; if (!m || m.kind === '객경' || m.kind === '속가') return [];
  const f = facDef(m.fid), lad = f.lad === 'escort' || m.fid === 'escortunion' ? 'escort' : f.lad, out = [], r = m.rank, sq = squadOf(P);
  P.actUsed = P.actUsed || {};
  // 열다섯이 안 된 아이에게는 칼을 쓰는 일을 맡기지 않는다(2026-12-02). 소문 모으기·정보 팔기 같은 심부름만 남는다
  const KID_OK = new Set(['ears']); // 정보 흥정은 어른 일이다(열 살이 은자를 두둑이 받던 것, 2026-12-04 플레이 QA)
  // 화경 이상은 표행·순찰·수색·구역 다툼 같은 조 단위 일에 보내지 않는다. 그 자리는 아랫사람 몫이다(2026-12-09 143년 로그 QA: 화경에게 「표행을 이끈다」)
  const MASTER_SKIP = new Set(['lead', 'patrol', 'arrest', 'search', 'guard', 'alley', 'toll', 'collect', 'raid', 'turf', 'street', 'sell', 'tribute']);
  const add = (id, n, hint, go, cond = true) => { if (cond && !(P.realm >= 6 && MASTER_SKIP.has(id)) && (P.age >= 15 || KID_OK.has(id)) && !(P.actUsed['m_' + id] >= P.year - 1)) out.push({ n, hint, go: function* () { P.actUsed['m_' + id] = P.year; yield* go(); } }); };
  const water = WATER.includes(m.fid);
  // 절정 이상이 길목에서 통행세를 걷거나 공물을 거두러 다니지 않는다. 잔일은 아랫사람 몫이다
  const big = P.realm >= 4;
  if (lad === 'bandit') {
    add('raid', water ? '강에서 상선을 턴다' : '상단 습격을 이끈다', `수하 ${menWord(sq)}을 이끈다. 성공하면 재물과 악명`, function* () {
      const g = foeGroup(P, water ? '상선 호위대장' : '상단 호위대장', [Math.max(1, P.realm - 1), Math.min(4, P.realm + 1)], 6 + Math.floor(P.R() * 14));
      say(P, `${f.n}의 형제 ${menWord(sq)}을 이끌고 ${water ? '물길목에 배를 띄웠다' : '고갯길에 매복했다'}.`, 'act', P.month);
      const res = yield* squadFight(P, sq, g); if (!P.alive) return;
      if (res.win) { const w = 10 + sq * 3; P.wealth += w; addFame(P, 60, 'infamy'); P.merit += 10; P.deeds.약탈 = (P.deeds.약탈 || 0) + 1; say(P, `${water ? '배 짐칸의 물화' : '수레에 실린 물화'}까지 거둬 오니 ${money(w)}어치였다.`, 'ok', P.month); }
      else P.merit = Math.max(0, P.merit - 5);
    }, r >= 1 || P.age >= 18);
    add('toll', water ? '나루에서 뱃삯을 걷는다' : '길목에서 통행세를 걷는다', '말로 받아 내거나, 칼로 받아 낸다', function* () {
      const c = check(P, '풍모', 50, stageOf(P.infamy) * 10);
      if (c.ok) { P.wealth += 2 + r * 2; addFame(P, 10, 'infamy'); P.merit += 3; say(P, pk(P, ['행인들이 군말 없이 통행세를 냈다.', '장사꾼 행렬이 멈춰 서서 말없이 엽전을 세어 내놓았다.', '이름을 듣자 수레꾼들이 먼저 돈주머니를 풀었다.', '흥정하던 객상이 칼자루를 보고 입을 다물었다.']), 'ok', P.month); }
      else { const n = makeNpc(P, '표사', [-1, 1]); say(P, pk(P, ['버티는 표사가 칼을 뽑았다.', '"이 길은 우리 표국이 다니는 길이오." 표사가 앞을 막아섰다.', '표기를 단 수레 앞에서 표사가 칼집을 풀었다.']), 'act', P.month); const x = yield* fightAsk(P, n, '통행세'); if (x.win) { P.wealth += 5; P.merit += 5; } }
    }, !big);
    add('turf', water ? '다른 수채와 물길을 다툰다' : '다른 산채와 구역을 다툰다', `${menWord(sq)} 대 비슷한 무리`, function* () {
      const g = foeGroup(P, water ? '다른 수채 두목' : '다른 산채 두목', [Math.max(1, P.realm - 1), P.realm + 1], Math.round(sq * (0.8 + P.R() * 0.6)));
      const res = yield* squadFight(P, sq, g); if (!P.alive) return;
      if (res.win) { P.merit += 20; addFame(P, 120, 'infamy'); gainMen(P, Math.ceil(g.men * 0.2), '꺾은 무리 가운데'); } else P.merit = Math.max(0, P.merit - 10);
    }, r >= 3);
    add('ransom', '부잣집 자식을 잡아 몸값을 받아 낸다', '장터를 오가는 부잣집 아들을 눈여겨 두었다', function* () {
      P._ransomY = P.year; const c = check(P, '지략', 55);
      if (c.ok) { P.wealth += 30 + r * 10; P.align = clamp(P.align - 4, -100, 100); P.merit += 8; say(P, '몸값을 받고 인질을 돌려보냈다.', 'ok', P.month); }
      else { say(P, pk(P, ['관군이 냄새를 맡았다.', '몸값을 가지러 온 하인 뒤로 포졸들이 따라붙었다.', '인질 집안이 관아에 먼저 알렸다. 산채 아래에 관군 깃발이 섰다.']), 'ng', P.month); const g = foeGroup(P, '관군 장수', [P.realm, P.realm + 1], 15); yield* squadFight(P, sq, g); }
    }, r >= 2 && !big && !(P._ransomY && P.year - P._ransomY < 4));
  } else if (lad === 'gang') {
    // 강소 방(data/factions.js cat '방'): 거리·부두를 놓고 아래 군소 방회와 다투고, 보호비를 걷고, 도박장·기루의 뒤를 본다. 상대의 경지는 자리로 정한다(군소 방주 이류~일류)
    const gs = localsOf(P).filter(L => L.alive && L.kind === '방회'), g0 = gs[0], gn = g0 ? g0.n : '이웃 방회', pier = /pier|salt/.test(f.kind || '');
    add('street', pier ? `${J(gn, '과와')} 부두를 다툰다` : `${J(gn, '과와')} 거리를 다툰다`, `방도 ${menWord(sq)}. 상대는 ${gn}의 방주(이류~일류)`, function* () {
      const g = foeGroup(P, `${gn}의 방주`, [2, 3], Math.round(sq * (0.7 + P.R() * 0.6)));
      say(P, `${f.n}의 방도 ${menWord(sq)}을 이끌고 ${pier ? '부두 창고 앞' : '저잣거리 어귀'}로 나갔다. ${gn} 사람들이 몽둥이와 칼을 들고 기다리고 있었다.`, 'act', P.month);
      const res = yield* squadFight(P, sq, g); if (!P.alive) return;
      if (res.win) { P.merit += 15; P.wealth += 6 + r * 3; addFame(P, 80, 'infamy'); if (g0) { g0.power -= 2; if (g0.power <= 0) { g0.alive = false; g0.closedY = P.year; g0.absorbed = true; say(P, `${J(gn, '이가')} 간판을 내렸다. 그 ${pier ? '부두' : '거리'}는 이제 ${f.n}의 것이다.`, 'ok', P.month); } } }
      else P.merit = Math.max(0, P.merit - 8);
    }, r >= 1);
    add('collect', '구역의 보호비를 걷는다', '가게와 노점에서. 말로 받거나 겁을 준다', function* () {
      const c = check(P, '풍모', 50, stageOf(P.infamy) * 10);
      if (c.ok) { P.wealth += 3 + r * 2; P.merit += 4; addFame(P, 10, 'infamy'); say(P, pk(P, ['가게 주인들이 말없이 엽전 꾸러미를 내밀었다.', '국숫집 노파가 손을 떨며 동전을 세었다. 모자란 두 닢은 다음 달로 적었다.', '포목점 주인이 웃는 얼굴로 은자를 내밀었다. 웃음 끝이 굳어 있었다.']), 'ok', P.month); }
      else { const n = makeNpc(P, '보호비를 거부한 무관 사범', [0, 0], { band: [1, 2] }); say(P, '"이 골목은 우리 무관이 지킨다." 무관 사범 하나가 앞을 막았다.', 'act', P.month); const x = yield* fightAsk(P, n, '보호비', {}); if (P.alive && x.win) { P.merit += 6; P.wealth += 4 + r * 2; } }
    }, !big);
    add('den', f.kind === 'brothel' ? '기루의 뒤를 본다' : f.kind === 'gamble' ? '도박장의 판을 지킨다' : f.kind === 'escort' ? '표국 깃발로 흑도 짐을 나른다' : f.kind === 'poison' ? '약재 밀거래를 지킨다' : '창고의 짐을 지킨다', '한 철 동안. 돈이 되지만 정파 협객의 눈에 띌 수 있다', function* () {
      P.wealth += 8 + r * 5; P.merit += 6; addFame(P, 20, 'infamy'); P.align = clamp(P.align - 2, -100, 100);
      if (P.R() < 0.3) { const n = makeNpc(P, '정파의 젊은 협객', [0, 0], { band: [2, 4] }); say(P, `한 철이 다 갈 무렵, ${J(n.name, '이가')} 문을 박차고 들어왔다. "이 고을에서 ${f.n}의 장사는 오늘까지다."`, 'act', P.month); const x = yield* fightAsk(P, n, '협객', {}); if (P.alive && x.win) { P.merit += 8; addFame(P, 40, 'infamy'); } else if (P.alive) P.merit = Math.max(0, P.merit - 6); }
      else say(P, pk(P, ['한 철 동안 판이 무사히 돌았다. 방에 올린 몫이 두둑했다.', '빚진 손님 셋의 집문서가 방의 궤짝으로 들어갔다.', '관아 아전이 두 번 들렀다. 두 번 다 술값만 받고 갔다.']), 'ok', P.month);
    }, r >= 2);
  } else if (lad === 'assassin') {
    add('contract', '청부를 받는다', `표적은 ${['삼류', '이류', '일류', '절정'][Math.min(3, r)]} 언저리. 값은 표적에 따라`, function* () {
      const n = makeNpc(P, '표적', [0, 1]); n.realm = clamp(Math.max(P.realm - 1, Math.min(r + 1, P.realm + 1)), 0, 7);
      const x = yield* fightAsk(P, n, '청부', { lethal: true }); if (!P.alive) return;
      if (x.win) { const w = [3, 10, 30, 80, 200, 500, 1500, 5000][Math.min(7, n.realm)]; P.wealth += w; addFame(P, 40, 'infamy'); P.merit += 8; P.deeds.청부 = (P.deeds.청부 || 0) + 1; say(P, `일을 끝냈다. ${money(w)}.`, 'ok', P.month); }
    });
    add('cell', '조원들과 한 가문을 친다', `살수 ${menWord(sq)}`, function* () { const g = foeGroup(P, '가문의 호위대장', [P.realm, P.realm + 1], sq + 4); const res = yield* squadFight(P, sq, g); if (res.win) { P.wealth += 150; P.merit += 20; addFame(P, 200, 'infamy'); } }, r >= 3);
  } else if (lad === 'info') {
    add('sell', '정보를 판다', '누가 무엇을 사려는지 먼저 읽어야 한다', function* () { const c = check(P, '수읽기', 55); if (c.ok) { P.wealth += 5 + r * 5; P.merit += 6; say(P, pk(P, ['비싼 값에 팔았다.', '살 사람을 먼저 찾아 값을 올려 받았다.', '두 쪽에 흘려 값을 겨루게 했다. 은자가 두둑했다.', '급한 쪽이 부르는 값을 그대로 받았다.']), 'ok', P.month); } else { say(P, pk(P, ['판 정보가 엉뚱한 사람 손에 들어갔다.', '산 쪽이 정보가 묵었다며 값을 깎고 등을 돌렸다.', '같은 소식을 먼저 판 놈이 있었다. 헛걸음이었다.', '정보 속 사람이 먼저 눈치를 챘다. 산 쪽이 화를 냈다.']), 'ng', P.month); P.merit = Math.max(0, P.merit - 5); } }, !big);
    add('alley', '뒷골목을 휘어잡는다', `수하 ${menWord(sq)}`, function* () { const g = foeGroup(P, '왈패 두목', [0, 2], sq + 2); const res = yield* squadFight(P, sq, g); if (res.win) { P.merit += 15; addFame(P, 40, 'infamy'); gainMen(P, 2, pk(P, ['골목 아이들', '꺾인 왈패 가운데', '장터 거지 패에서', '빚에 몰린 날품팔이'])); } }, r >= 2);
  } else if (lad === 'demon' || lad === 'shadow') {
    // 2026-12-09 사용자: 대치 중에 정파 분타를 치는 것은 외교 문제다. 정마의 형세(engine/cult.js)가 허락하는 일만 온다: 전면전 출정, 국지전 접경 칼부림, 교를 거스른 마을
    if (LIFE.CULT && LIFE.CULT.isCult(f)) LIFE.CULT.memberOffers(P, add, sq, r, f);
    else add('strike', '정파 분타를 친다', `교도 ${menWord(sq)}`, function* () { const g = foeGroup(P, '정파 무사대주', [Math.max(1, P.realm - 1), P.realm + 1], sq); const res = yield* squadFight(P, sq, g); if (!P.alive) return; if (res.win) { P.merit += 20; addFame(P, 200, 'infamy'); } else P.merit = Math.max(0, P.merit - 10); }, r >= 2);
    add('tribute', '공물을 거둔다', '고을 유지들에게서', function* () { P.wealth += 5 + r * 5; P.merit += 5; addFame(P, 30, 'infamy'); P.align = clamp(P.align - 2, -100, 100); say(P, pk(P, ['유지들이 고개를 숙이고 공물을 바쳤다.', '향청 마당에 쌀섬과 은자 궤짝이 쌓였다. 아무도 눈을 들지 않았다.', '늦게 온 유지 하나가 무릎을 꿇고 모자란 몫을 빌었다.', '고을 부호가 손수 장부를 들고 와 바쳤다. 손이 떨렸다.']), 'act', P.month); }, !big);
    add('traitor', '교의 배신자를 쫓는다', '목을 가져오라는 명', function* () { const n = makeNpc(P, '배신한 교도', [-1, 1]); const x = yield* fightAsk(P, n, '배신자 추격', { lethal: P.R() < 0.5 }); if (x.win) { P.merit += 15; addFame(P, 50, 'infamy'); } }, P.realm >= 2 && P.realm <= 4);
  } else if (lad === 'escort') {
    add('lead', r >= 3 || big ? '표행을 이끈다' : '표행에 따라간다', r >= 3 || big ? `표사 ${menWord(sq)}을 이끈다` : '표두를 따라 표물을 지킨다', function* () {
      const g = foeGroup(P, '녹림 산적 두목', [Math.max(1, P.realm - 1), P.realm + 1], 6 + Math.floor(P.R() * 12));
      say(P, `${f.n}의 표기를 꽂고 길을 나섰다.`, 'act', P.month);
      let res = { win: true, quiet: true };
      if (P.R() < 0.55) res = yield* squadFight(P, r >= 3 || big ? sq : 3, g);
      if (!P.alive) return;
      P.deeds.표행 = (P.deeds.표행 || 0) + 1;
      if (res.quiet) say(P, '무사히 표물을 넘겼다.', 'ok', P.month);
      if (res.win) { P.wealth += (r >= 3 || big ? 15 + r * 5 : 3 + r * 2); P.merit += 8; addFame(P, 40); } else { P.wealth = Math.max(0, P.wealth - (r >= 3 || big ? 20 : 3)); P.merit = Math.max(0, P.merit - 8); say(P, '표물을 빼앗겼다. 표국이 물어 줘야 한다.', 'ng', P.month); }
    });
  } else if (lad === 'beggar') {
    add('ears', '거지들을 풀어 소문을 모은다', '매듭이 높을수록 많이 모인다', function* () { yield* applyFx(P, ['rumor:any']); P.merit += 5 + r; say(P, '성 안 거지들이 들은 것을 모아 왔다.', 'act', P.month); }, !big);
    add('guard', '개방 구역을 지킨다', `거지 ${menWord(sq)}`, function* () { const g = foeGroup(P, '왈패 두목', [0, 2], sq); const res = yield* squadFight(P, sq, g); if (res.win) { P.merit += 12; addFame(P, 40); } }, r >= 2);
  } else if (lad === 'guard') {
    add('arrest', '역도를 잡는다', '수배 문서가 내려왔다', function* () { const n = makeNpc(P, '수배된 역도', [0, 1]); const x = yield* fightAsk(P, n, '역도 체포'); if (x.win) { P.merit += 12; P.wealth += 5; addFame(P, 40); } }, !big);
    add('search', '부하들을 이끌고 수색한다', `관병 ${menWord(sq)}`, function* () { const g = foeGroup(P, '산적 두목', [Math.max(1, P.realm - 1), P.realm + 1], sq); const res = yield* squadFight(P, sq, g); if (res.win) { P.merit += 15; addFame(P, 80); } }, r >= 2);
  } else if (lad === 'sect' || lad === 'clan' || lad === 'league') {
    add('patrol', '분타 순찰대를 이끈다', `제자 ${menWord(sq)}`, function* () { const g = foeGroup(P, '산적 두목', [Math.max(1, P.realm - 1), P.realm + 1], sq + 3); const res = yield* squadFight(P, sq, g); if (!P.alive) return; if (res.win) { P.merit += 15; addFame(P, 100); P.deeds.협행 = (P.deeds.협행 || 0) + 1; } }, r >= 4);
    add('hunt', '사문의 이름으로 마두를 쫓는다', '사문의 명. 위험하다', function* () { const n = makeNpc(P, '마두', [-1, 1]); const x = yield* fight(P, n, { lethal: true }); if (!P.alive) return; if (x.win) { P.merit += 25; addFame(P, 400); } }, P.realm >= 3);
    add('teach', '후배들을 가르친다', '사문의 어린 제자들', function* () { const d = makeNpc(P, '사문의 어린 제자', [-9, -9]); d.realm = Math.max(0, P.realm - 3); d.org = f.n; meet(P, d, '제자'); d.bond = 15; P.merit += 8; say(P, `어린 제자들 가운데 ${J(d.name, '이가')} 유난히 따른다.`, 'bond', P.month); }, r >= 3);
  }
  return out;
}

// 이긴 상대가 충성을 맹세할 수 있다(사용자 검토 2026-11-25)
function* oath(P, n) {
  if (!n || n.men || !n.alive || n.rels.includes('수하') || n.legend) return;
  if (P.age < 15 || (n.age || 30) < 15) return; /* 아이들 싸움 끝에 목숨을 거두지 말라는 맹세는 없다(2026-12-04 QA: 여덟 살 골목대장이 무릎을 꿇었다) */
  const p = 0.12 + Math.max(stageOf(P.fame), stageOf(P.infamy)) * 0.05 + aptMod(P.apt.풍모, 300) + (P.realm - n.realm) * 0.04;
  // 이름 있는 세력에 몸담은 자나 정사가 다른 자는 진다고 맹세하지 않는다(spareAsk의 sworn과 같은 잣대. 2026-12-09 QA: '무림맹이 그쪽을 잊지 않을 거요' 뒤에 정파 세가 대주가 무림공적에게 '평생 모시겠습니다')
  { const nf = n.fid ? facDef(n.fid) : n.org ? facDef(facIdByName(P, n.org)) : null;
    if (nf && !(P.member && P.member.fid === nf.id) && ((nf.prestige || 0) >= 2 || ['sect', 'clan', 'demon', 'league', 'guard'].includes(nf.lad))) return;
    if (LIFE.talkEnemy && LIFE.talkEnemy(P, n)) return;
    if (P.flags.gongjeok && LIFE.talkSideN && LIFE.talkSideN(n) === '정') return; }
  // 2026-12-09 감사(143세 생): 충성 맹세 25번, 그 가운데 자동 진행이 반반으로 '돌려보냈다'. 노려보며 돌아선 자·앙심 품은 성미는 맹세하지 않고,
  // 맹세는 두 해에 한 번까지, 한 사람에게 한 번이다
  if (n.oathY || (P.flags.oathY && P.year - P.flags.oathY < 2)) return;
  if (n.spared === P.year && (n.spareCold === P.year || ['오만', '탐'].includes(temperOf(P, n)))) return;
  if (P.R() >= p) return;
  n.oathY = P.year; P.flags.oathY = P.year;
  const hint = LIFE.BD ? ' ' + LIFE.BD.hint(P, n) : ''; // 들이기 전에 뒤탈이 말로 보인다(T41)
  // 방금 살려 보낸 상대면 돌아서던 걸음을 멈추고 맹세한다(살려 준 뒤에 '목숨을 거두지 않으신다면'이라 빌지 않게)
  const text = n.spared === P.year ? `돌아서던 ${J(n.name, '이가')} 걸음을 멈추고 무릎을 꿇었다. "살려 주신 목숨입니다. 평생 모시겠습니다." 충성을 맹세한다.${hint}` : `${J(n.name, '이가')} 무릎을 꿇었다. "목숨을 거두지 않으신다면 평생 모시겠습니다." 충성을 맹세한다.${hint}`;
  // 거둘 자리가 있는가: 세력·수하가 있으면 사람 하나 늘 뿐이다. 홀몸이면 데리고 다닐 처지가 아니다
  const room = !!P.force || (P.men || 0) > 0, bag = n.bag || 'none', shady = bag === 'turn' || (bag === 'hunted' && !P.force);
  const ch = P.auto ? (room && !shady ? (P.R() < 0.85 ? 0 : 1) : (P.R() < (shady ? 0.1 : 0.3) ? 0 : 1)) : yield { ask: '충성의 맹세', text, who: n, keepTalk: true, month: P.month, options: [['받아들인다', `수하가 된다. ${sizeUp(P, n).txt}`, 'fore'], ['돌려보낸다', room ? '' : '거느릴 자리가 없는 몸이다', 'fore']] };
  say(P, text, 'bond', P.month);
  if (ch === 0) { meet(P, n, '수하'); n.bond = Math.max(n.bond, 25); gainMen(P, 1); say(P, `${J(n.name, '이가')} 수하가 되었다.`, 'ok', P.month); addAch(P, '충성의 맹세'); if (LIFE.BD) LIFE.BD.take(P, n, '맹세'); }
  else {
    addFame(P, 30); n.bond = (n.bond || 0) + 5;
    // 돌려보내는 까닭이 말에 드러난다: 뒤가 구린 눈치, 거느릴 자리가 없는 홀몸, 사문에 매인 몸, 젊은 상대
    const why = shady ? (bag === 'turn' ? ['문 쪽을 살피는 눈을 곁에 둘 수는 없었다. "마음만 받겠소. 가시오."', '"그 무릎은 더 큰 쪽이 부르면 또 꺾일 무릎이오." 손을 저어 일으켜 세웠다.'] : ['"쫓기는 몸을 거두면 그 칼도 같이 들어오오. 제 일부터 매듭지으시오."', '뒤를 자꾸 돌아보는 사람이었다. "갚을 생각은 마시오. 몸이나 숨기시오."'])
      : !room ? (P.member ? ['"나도 사문에 매인 몸이오. 사람을 거둘 처지가 못 되오."', '"사문의 허락 없이 사람을 둘 수는 없소. 그 마음은 고맙게 받겠소."'] : ['"나는 거느릴 사람도, 먹일 곳간도 없는 떠돌이요. 제 길을 가시오."', '"혼자 다니는 몸이오. 따라와 봐야 길바닥 잠이오." 손을 저었다.'])
      : (n.age || 30) < 25 ? ['"살려 준 값은 바르게 사는 것으로 갚으시오. 아직 젊지 않소."'] : ['"목숨 하나 빚졌다고 평생을 걸 일은 아니오." 일으켜 세웠다.', '"모실 사람은 따로 찾으시오. 나는 사람을 부릴 그릇이 못 되오."'];
    const after = [`${J(n.name, '이가')} 세 번 절하고 떠났다.`, `${J(n.name, '이가')} 한참 땅을 내려다보다 일어섰다. 언젠가 갚겠다는 말을 남겼다.`, `${J(n.name, '이가')} 고개를 숙이고 돌아섰다.`];
    say(P, `${fresh(P, 'oathNo', why)} ${fresh(P, 'oathNoA', after)}`, 'muted', P.month);
  }
}

// 세력이 있을 때의 기회: 제자 모집, 토벌·습격으로 하위 세력 거두기(사용자 검토 2026-11-25)
// ---------- 21단계(docs/p21-unify.md): 겸직, 천하제일인, 천하일통 ----------
const POST_PAY = { 호법: 100, 부맹주: 300, 맹주: 800 };
const postsOf = P => P.posts || (P.posts = []);
function postTitle(p) { const f = facDef(p.fid); return `${f ? f.n + ' ' : ''}${p.k}`; }
LIFE.postTitles = P => (P.posts || []).map(postTitle);
function leagueOf(fid) { for (const [lg, l] of Object.entries(G.ALLIANCE_MEMBERS || {})) if (l.includes(fid)) return lg; return null; }
// 주 소속과 그 세력이 칼을 맞대는 사이인가: 숙적, 정과 사·마, 세계 시뮬레이션의 전쟁
function factionsClash(P, aid, bid) {
  const a = facDef(aid), b = facDef(bid); if (!a || !b || a.id === b.id) return false;
  if ((G.RIVALS || []).some(p => p.includes(a.id) && p.includes(b.id))) return true;
  if (({ 정: ['사', '마'], 사: ['정'], 마: ['정'] }[a.t] || []).includes(b.t)) return true;
  const w = P.world && P.world.F[a.id]; return !!(w && w.war && w.war.with === b.id);
}
// 주 소속이나 다른 겸직 세력과 칼을 맞대는 사이인가
function hostileTo(P, fid, skip) { return (!!P.member && factionsClash(P, P.member.fid, fid)) || postsOf(P).some(p => p !== skip && p.fid !== fid && factionsClash(P, p.fid, fid)); }
function addPost(P, fid, k, how) {
  const ps = postsOf(P); let p = ps.find(x => x.fid === fid);
  if (p) { p.k = k; p.y = P.year; } else ps.push(p = { fid, k, y: P.year, calls: 0 });
  say(P, `${how}<b>${postTitle(p)}</b> 자리를 겸하게 되었다.`, 'big');
  P.events.push(`${P.age}세에 ${J(postTitle(p), '을를')} 겸했다`); repAdd(P, fid, 10); addAch(P, '겸직');
}
function dropPost(P, p, why, cls = 'ng') { P.posts = postsOf(P).filter(x => x !== p); if (P.flags.leagueHead === p.fid) P.flags.leagueHead = null; say(P, why, cls); }
const FOE_SIDE = { 정: ['사', '마'], 사: ['정'], 마: ['정'], 중: ['사'] };
// 살문·하오문·녹림·개방·흑막은 객경을 두지 않는다. 일을 맡길 뿐 손님으로 모시지 않는다
const NO_GUEST = /^(assassin|shadow|info|bandit|beggar)$/;
function* postsYear(P) {
  const ps = postsOf(P), fs = stageOf(P.fame);
  // 객경 겸직: 이름난 고수에게 다른 세력이 객경 자리를 청한다. 주 소속과 칼을 맞대는 세력은 청하지 않는다
  if (P.member && P.member.kind !== '객경' && !isHead(P) && ps.length < 2 && P.realm >= 4 && fs >= 2 && P.R() < 0.06) {
    const l = G.FACTIONS.filter(f => f.id !== P.member.fid && !NO_GUEST.test(f.lad) && !(P.flags.gongjeok && ['정', '중', '관'].includes(f.t)) && factionAlive(P, f.id) && (f.prestige || 0) >= 1 && !(G.ALLIANCE_MEMBERS || {})[f.id] && sideOk(P, f) && !hostileTo(P, f.id) && !ps.some(p => p.fid === f.id) && P.realm >= guestRealm(f));
    if (l.length) {
      const f = pk(P, l), me = facDef(P.member.fid);
      const ch = P.auto ? (P.R() < 0.6 ? 0 : 1) : yield { ask: '객경 초빙', text: `${f.n}에서 객경으로 모시겠다는 서신이 왔다. ${me.n} 사람인 줄 알고도 청한다. 해마다 녹봉이 나오고, 일이 생기면 부른다.`, month: P.month, options: [['겸하여 받아들인다', `${me.n}의 자리는 그대로`], ['사양한다', '']] };
      if (ch === 0) addPost(P, f.id, '객경', `${f.n}의 청을 받아 `); else say(P, `${f.n}의 초빙을 정중히 사양했다.`, 'muted');
    }
  }
  // 맹의 직책: 주 소속이 무림맹·사도련의 회원이면 호법, 부맹주, 맹주로 오른다
  const lg = P.member && leagueOf(P.member.fid);
  if (lg && factionAlive(P, lg) && !postsOf(P).some(p => p.fid !== lg && factionsClash(P, p.fid, lg)) && P.R() < 0.25) {
    const L = facDef(lg), cur = ps.find(p => p.fid === lg), head = P.flags.leader === P.member.fid;
    let next = null;
    if (!cur && P.realm >= 5 && fs >= 3 && ps.length < 2) next = '호법';
    else if (cur && cur.k === '호법' && P.year - cur.y >= 5 && P.realm >= 6 && fs >= 4) next = '부맹주';
    if (P.realm >= 6 && fs >= 4 && ((cur && cur.k === '부맹주' && P.year - cur.y >= 3) || (head && (!cur || cur.k !== '맹주')))) next = '맹주';
    if (next === '맹주') {
      const r = check(P, '풍모', 70, fs * 8 + (L.t === '정' ? P.align : -P.align) / 5);
      if (r.ok) { addPost(P, lg, '맹주', `${L.n}의 회원 세력들이 뜻을 모아 `); P.flags.leagueHead = lg; addFame(P, 2000000, L.t === '정' ? 'fame' : 'infamy'); addAch(P, '맹주'); }
      else say(P, `${L.n}의 맹주 자리를 두고 논의가 오갔지만 다른 이가 추대되었다.`, 'muted');
    } else if (next) addPost(P, lg, next, `${L.n}에서 `);
  }
  for (const p of postsOf(P).slice()) {
    const f = facDef(p.fid);
    if (!f || !factionAlive(P, p.fid)) { dropPost(P, p, `${J(f ? f.n : '그 세력', '이가')} 무너져 겸하던 자리도 사라졌다.`); continue; }
    repAdd(P, p.fid, 2);
    // 주 소속과 겸직 세력이 원수가 되면 둘 중 하나를 골라야 한다
    // 겸직끼리 원수가 되면 나중에 맡은 자리를 내려놓는다
    if (postsOf(P).some(q => q !== p && q.y <= p.y && factionsClash(P, q.fid, p.fid))) { repAdd(P, p.fid, -10); dropPost(P, p, `${postTitle(p)} 자리는 다른 자리와 함께 지킬 수 없어 내려놓았다.`, 'muted'); continue; }
    if (P.member && factionsClash(P, P.member.fid, p.fid)) {
      const me = facDef(P.member.fid);
      const ch = P.auto ? 0 : yield { ask: '두 자리 사이', text: `${J(me.n, '과와')} ${f.n}의 사이가 틀어졌다. 양쪽에 다 발을 걸치고 있을 수는 없다.`, month: P.month, options: [[`${f.n}의 자리를 내려놓는다`, `${f.n} 평판이 깎인다`], [`${J(me.n, '을를')} 떠난다`, `${f.n}에 남는다`]] };
      if (ch === 0) { repAdd(P, p.fid, -10); dropPost(P, p, `${postTitle(p)} 자리를 내려놓았다. ${f.n} 사람들이 등을 돌렸다.`, 'muted'); continue; }
      repAdd(P, me.id, -40); say(P, `${J(me.n, '을를')} 떠나 ${f.n}에 남았다. 옛 사문 사람들은 배신자라 부른다.`, 'big'); P.events.push(`${P.age}세에 ${J(me.n, '을를')} 떠나 ${f.n}에 남았다`);
      P.flags.apostate = { fid: me.id, y: P.year }; P.member = null; P.flags.ronin = true; if (LIFE.TI) LIFE.TI.fallout(P, 'apostate', me.id);
      if (p.k === '객경') { P.posts = postsOf(P).filter(x => x !== p); join(P, p.fid, '', Math.min(3, ladderOf(f).length - 2), null, '객경'); }
      continue;
    }
    // 부름: 그 세력의 일에 손을 보태 달라 한다. 두 번 거절하면 자리를 잃는다
    if (P.R() < 0.25 && P.age < 75) {
      const foes = G.FACTIONS.filter(x => factionAlive(P, x.id) && x.id !== p.fid && (FOE_SIDE[f.t] || ['사']).includes(x.t) && (!P.member || x.id !== P.member.fid));
      if (!foes.length) continue;
      const foeF = pk(P, foes);
      const ch = P.auto ? (P.R() < 0.8 ? 0 : 1) : yield { ask: `${postTitle(p)}의 부름`, text: `${f.n}에서 사람이 왔다. ${J(foeF.n, '과와')}의 일에 손을 보태 달라 한다.`, month: P.month, options: [['간다', `${f.n} 평판·명성`], ['이번에는 사양한다', p.calls ? '두 번째다. 자리를 잃는다' : '']] };
      if (ch === 1) { p.calls = (p.calls || 0) + 1; if (p.calls >= 2) { repAdd(P, p.fid, -20); dropPost(P, p, `부름에 두 번 응하지 않자 ${f.n}에서 ${p.k} 자리를 거두어 갔다.`); } else say(P, `${f.n}의 부름을 사양했다.`, 'muted'); continue; }
      const n = makeNpc(P, `${foeF.n}의 ${foeF.lad === 'clan' ? '무사대주' : '고수'}`, [-1, 1], { fac: foeF }); /* 그 세력의 자리 폭(2026-12-09) */ n.org = foeF.n; n.fid = foeF.id;
      say(P, `${f.n}의 ${p.k}로서 ${J(foeF.n, '과와')}의 일에 나섰다.`, 'act', P.month);
      const r = yield* fightAsk(P, n, `${f.n}의 부름`, {}); if (!P.alive) return;
      if (r.win) { repAdd(P, p.fid, 10); addFame(P, 100 * (f.prestige || 1)); } else if (!r.retreat) repAdd(P, p.fid, 3);
    }
  }
}
LIFE.postsYear = postsYear;
// 이끄는 세력: 내 세력, 수장인 세력, 맹주인 맹
function commandOf(P) {
  if (P.force) return { kind: 'force', name: P.force.name, wid: P.force.wid, tier: P.force.tier || 0, men: 0 };
  const lid = (P.flags.leagueHead && factionAlive(P, P.flags.leagueHead) && P.flags.leagueHead) || (P.member && P.flags.leader === P.member.fid && P.member.fid);
  if (!lid) return null;
  const f = facDef(lid); return { kind: 'lead', name: f.n, wid: lid, tier: 4, men: Math.round(Math.sqrt(f.size || 500) * 6) };
}
function unifyPts(P) { const U = P.unify || { won: [], allied: [] }; return U.won.concat(U.allied).reduce((s, id) => s + ((facDef(id) || {}).prestige >= 3 ? 3 : 1), 0); }
LIFE.unifyPts = unifyPts;
function conquestOffers(P) {
  const C = commandOf(P); if (!C || P.age < 25 || P.year - (P.conqY ?? -9) < 2) return [];
  const cap = C.kind === 'lead' ? 3 : C.tier >= 4 && P.realm >= 6 ? 3 : C.tier >= 3 && P.realm >= 6 ? 3 : C.tier >= 2 && P.realm >= 6 && ((P.unify || {}).won || []).length + ((P.unify || {}).allied || []).length >= 4 ? 3 : C.tier >= 2 ? 2 : 1; if (cap < 2) return []; // 중소 세력부터 이웃 큰 세력을 하나씩 먹어 간다
  const U = P.unify || (P.unify = { won: [], allied: [] }), good = P.align >= 0;
  const done = new Set(U.won.concat(U.allied, [C.wid, P.member && P.member.fid]));
  const inMyLeague = id => P.flags.leagueHead && ((G.ALLIANCE_MEMBERS || {})[P.flags.leagueHead] || []).includes(id);
  const homeOk = f => f.id !== P.flags.cultHome || shutOut(P, f.id); // 나고 자란 교는 원한(파문·탈교)이 없으면 칠 대상이 아니다(2026-12-10 로그 감사)
  const pool = G.FACTIONS.filter(f => (f.prestige || 0) >= 2 && f.prestige <= cap && f.t !== '관' && factionAlive(P, f.id) && !done.has(f.id) && !inMyLeague(f.id) && homeOk(f));
  if (!pool.length) return [];
  const great = pool.filter(x => (x.prestige || 0) >= 3), wc = (U.wronged || []).length ? pool.filter(x => U.wronged.includes(x.id)) : [];
  const f = wc.length && P.R() < 0.5 ? pk(P, wc) : great.length && U.won.length + U.allied.length >= 6 && P.R() < 0.5 ? pk(P, great) : pk(P, pool), ally = good && ['정', '중'].includes(f.t) && !(U.wronged || []).includes(f.id); // 이웃을 다 거둔 뒤에는 천하 대문파가 눈앞에 선다
  const coal = U.coal && U.coal.ids.includes(f.id) ? U.coal.ids.filter(id => factionAlive(P, id) && !done.has(id)) : null; // 연합에 든 곳을 치면 연합 전체가 막는다
  const men = coal ? Math.round(coal.reduce((s, id) => s + facMen(facDef(id)), 0) * 0.8) : facMen(f);
  const cause = ally ? null : causeOf(P, f);
  if (ally && coal) return [];
  return [{ n: ally ? `${f.n}에 맹약을 청한다` : good ? `${f.n} 토벌` : `${J(f.n, '을를')} 무릎 꿇린다`, hint: ally ? `${C.name} 아래 뜻을 모으자 한다${dreadOf(P) >= 40 ? '. 강호가 우리를 경계한다' : ''}` : `${coal ? `연합 ${coal.length}곳, ${menWord(men)}이 함께 막는다` : `${f.n}, 문도 ${menWord((f.size || 0))}`}. ${cause ? `명분: ${cause}` : '명분이 없다. 강호가 등을 돌린다'}`, go: function* () {
    P.conqY = P.year;
    if (!ally && !cause) { U.noCause = (U.noCause || 0) + 1; rivalsLeft(P).forEach(x => repAdd(P, x.id, -8)); if (good) P.align = clamp(P.align - 8, -100, 100); say(P, `명분 없는 싸움이다. ${J(f.n, '을를')} 친다는 소식에 강호의 큰 문파들이 서로 사람을 보내기 시작했다.`, 'muted', P.month); }
    if (ally) {
      const r = check(P, '풍모', 55 + (f.prestige || 2) * 5 + ((f.prestige || 0) >= 3 ? 15 : 0) + Math.max(0, dreadOf(P) - 30) / 2, stageOf(P.fame) * 6 + U.allied.length * 3 + U.won.length * 2);
      if (r.ok) { U.allied.push(f.id); repAdd(P, f.id, 20); addFame(P, 50000 * f.prestige); say(P, `${J(f.n, '이가')} ${J(C.name, '과와')} 맹약을 맺었다. 이제 같은 깃발 아래 선다.`, 'big', P.month); P.events.push(`${P.age}세에 ${J(f.n, '을를')} 맹약으로 거두었다`); }
      else { repAdd(P, f.id, -5); say(P, `${J(f.n, '은는')} 아직 ${C.name} 아래 설 뜻이 없다고 답했다.`, 'muted', P.month); }
    } else {
      const role = f.prestige >= 3 ? (f.t === '마' ? `${f.n}의 교주` : f.lad === 'clan' ? `${f.n}의 가주` : `${f.n}의 장문인`) : `${f.n}의 장로`;
      const leader = makeNpc(P, role, [-1, 1], { band: warBand(P, f.prestige >= 3 || coal ? (f.t === '마' ? [5, 6] : [5, 6]) : [4, 5], f.prestige >= 3 || coal) }); leader.org = coal ? `반${C.name} 연합` : f.n; leader.fid = f.id; leader.men = men;
      if (f.id === P.flags.cultHome) say(P, `${J(f.n, '은는')} 내가 나고 자란 교다. 성화 앞에서 무릎 꿇던 마당, 마도관의 모래판이 거기 있다. 나를 내친 교의 장로들이 아직 그 자리에 앉아 있다. 데려온 사람들 가운데 몇은 그 교에서 도망쳐 온 자들이었다. 그들의 눈이 나를 보았다.`, 'act', P.month);
      say(P, `${J(C.name, '을를')} 이끌고 ${J(f.n, '을를')} 쳤다.`, 'act', P.month);
      P.flags.leadMen = C.men;
      let r; try { r = yield* warRun(P, { men, avg: Math.max(1, leader.realm - 2), leader }, { foe: coal ? `반${C.name} 연합` : f.n, fid: f.id, t: f.t, home: f.home, attack: true, cause, kind: 'conquest', prestige: f.prestige, coal: !!coal }); } finally { P.flags.leadMen = 0; } // 원정 장면(engine/war.js)
      if (!P.alive) return;
      if (r.win) {
        U.won.push(f.id); if (P.world && G.WORLDSIM.subjugate) G.WORLDSIM.subjugate(P.world, f.id, C.wid, P.year);
        if (coal) { U.coal = null; say(P, `${J(f.n, '이가')} 꺾이자 연합이 흩어졌다.`, 'ok', P.month); }
        if (P.force) gainMen(P, Math.round(men * (good ? 0.1 : 0.3)), good ? `${f.n}에서 칼을 내려놓은 이들 가운데` : `무릎 꿇은 ${f.n}의 무사 가운데`);
        addFame(P, 100000 * f.prestige, good ? 'fame' : 'infamy'); P.align = clamp(P.align + (good ? 3 : -5), -100, 100);
        say(P, `${J(f.n, '이가')} ${good ? '무너졌다' : `${C.name} 앞에 무릎을 꿇었다`}.`, 'big', P.month); P.events.push(`${P.age}세에 ${J(f.n, '을를')} ${good ? '토벌했다' : '굴복시켰다'}`);
      } else { repAdd(P, f.id, -20); if (P.force) { const lost = Math.round((P.force.treasury || 0) * 0.15); P.force.treasury -= lost; P.flags.warTreasLost = (P.flags.warTreasLost || 0) + 1; if (lost) say(P, `진 싸움의 값은 비쌌다. 다친 이들 약값과 죽은 이들 장례에 곳간 은자 ${money(lost)}이 나갔다.`, 'ng', P.month); } const all = U.won.concat(U.allied); if (all.length && P.R() < Math.min(0.5, dreadOf(P) / 120)) { const id = pk(P, all); U.won = U.won.filter(x => x !== id); U.allied = U.allied.filter(x => x !== id); say(P, `패전 소식에 ${J(facDef(id).n, '이가')} ${C.name}의 깃발을 내렸다.`, 'ng', P.month); P.events.push(`${P.age}세에 ${J(facDef(id).n, '이가')} 떨어져 나갔다`); } }
    }
    // 천하일통: 큰 세력 점수 12 이상, 힘으로 꺾은 곳 둘 이상, 위상 3 세력이 하나 이상 따르면 선포한다
    const greatLeft = G.FACTIONS.filter(x => (x.prestige || 0) >= 3 && x.t !== '관' && factionAlive(P, x.id) && x.id !== C.wid && !U.won.includes(x.id) && !U.allied.includes(x.id));
    if (!P.flags.unified && !U.coal && !greatLeft.length && unifyPts(P) >= 12 && (U.won.length >= 2 || (good && U.allied.length >= 5))) { // 천하 대문파가 모두 따라야 일통이다 // 패도는 꺾어서, 협도는 맹약으로도 모은다
      P.flags.unified = good ? '무림일통' : '천하패업';
      say(P, good ? `강호의 큰 문파들이 모두 ${C.name}의 깃발 아래 섰다. <b>무림일통</b>이 선포되었다.` : `천하의 문파와 세가가 ${C.name} 앞에 머리를 숙였다. <b>천하일통</b>이다.`, 'big', P.month);
      P.events.push(`${P.age}세에 ${J(good ? '무림일통' : '천하일통', '을를')} 이루었다`); addAch(P, '천하일통');
      addFame(P, 5000000, good ? 'fame' : 'infamy'); if (P.world) P.world.flags['player.unify'] = P.flags.unified;
    } else if (!P.flags.unified) say(P, `큰 세력 가운데 ${J(C.name, '을를')} 따르는 곳: ${U.won.concat(U.allied).map(id => facDef(id).n).join(', ') || '아직 없다'}. ${(r => r <= 0 ? '천하가 내 깃발 아래 모였다.' : r <= 3 ? '천하가 거의 손에 들어왔다.' : r <= 7 ? '절반은 넘었다. 아직 버티는 곳이 많다.' : '일통은 아직 멀다.')(12 - unifyPts(P))}${greatLeft.length ? ` 아직 고개를 숙이지 않은 천하 대문파: ${greatLeft.map(x => x.n).join(', ')}.` : ''}${U.coal ? ` 반${C.name} 연합이 서 있는 한 일통은 없다.` : ''}`, 'muted', P.month);
  } }];
}
LIFE.conquestOffers = conquestOffers;
// ---------- 견제(2026-12-03): 대의명분, 반(反) 연합, 먼저 쳐들어오는 세력 ----------
// 내 깃발이 커질수록 남은 큰 세력들이 겁을 먹는다. 명분 없는 싸움과 악명은 그 겁을 키운다.
// 겁이 쌓이면 서로 손을 잡아 연합을 만들고, 연합이 서 있는 동안에는 일통을 선포할 수 없다. 겁이 크면 먼저 쳐들어온다.
function facMen(f) { return Math.round(Math.sqrt(f.size || 500) * 4); }
function dreadOf(P) {
  const U = P.unify || { won: [], allied: [] };
  return unifyPts(P) * 5 + U.won.length * 4 + Math.max(0, stageOf(P.infamy) - 1) * 6 + (U.noCause || 0) * 12 - (P.align >= 40 ? 12 : 0);
}
LIFE.dreadOf = dreadOf;
function rivalsLeft(P) {
  const U = P.unify || { won: [], allied: [] }, C = commandOf(P);
  const done = new Set(U.won.concat(U.allied, [C && C.wid, P.member && P.member.fid]));
  return G.FACTIONS.filter(f => (f.prestige || 0) >= 2 && f.t !== '관' && factionAlive(P, f.id) && !done.has(f.id));
}
function causeOf(P, f) { // 칠 명분
  const U = P.unify || {}, good = P.align >= 0;
  if ((U.wronged || []).includes(f.id)) return '먼저 우리에게 칼을 들었다';
  if ((P.rep[f.id] || 0) <= -20) return '묵은 원한이 있다';
  if (good && ['사', '마'].includes(f.t)) return `${f.t === '마' ? '마도' : '사파'}를 친다`;
  return null;
}
function* dreadYear(P) {
  const C = commandOf(P), U = P.unify; if (!C || !U || P.flags.unified) return;
  const d = dreadOf(P), good = P.align >= 0;
  if (U.coal && !U.coal.ids.some(id => factionAlive(P, id) && !U.won.includes(id) && !U.allied.includes(id))) U.coal = null;
  // 연합이 선다
  if (!U.coal && d >= 30 && P.R() < Math.min(0.6, d / 90)) {
    const pool = rivalsLeft(P).filter(f => good ? f.t !== '정' || d >= 60 : true).sort((a, b) => (b.prestige || 0) - (a.prestige || 0) + (P.R() - 0.5));
    const ids = pool.slice(0, Math.min(pool.length, 2 + Math.floor(d / 40))).map(f => f.id);
    if (ids.length >= 2) {
      U.coal = { ids, y: P.year };
      const names = ids.map(id => facDef(id).n);
      say(P, `${J(names.join(', '), '이가')} 손을 잡았다. ${J(`반${C.name} 연합`, '이가')} 섰다. ${good ? `"한 세력이 강호를 다 쥐면 그다음은 우리 차례다."` : `"저놈을 두면 다음은 우리 산문이다."`}`, 'big', P.month);
      P.events.push(`${P.age}세에 ${J(names.join('·'), '이가')} 반${C.name} 연합을 세웠다`);
    }
  }
  // 먼저 쳐들어온다
  const pAtk = U.coal ? 0.45 : d >= 45 ? 0.2 : 0;
  if (!pAtk || P.R() >= pAtk || P.year - (U.atkY ?? -9) < 2) return;
  U.atkY = P.year;
  const left = rivalsLeft(P); if (!U.coal && !left.length) return;
  const ids = U.coal ? U.coal.ids.filter(id => factionAlive(P, id)) : [pk(P, left).id];
  if (!ids.length) return;
  const head = facDef(ids[0]), men = Math.round(ids.reduce((s, id) => s + facMen(facDef(id)), 0) * (ids.length > 1 ? 0.8 : 1));
  const g = foeGroup(P, `${head.n}의 ${head.t === '마' ? '호법' : '장로'}`, [Math.max(3, P.realm - 1), Math.min(7, P.realm + (ids.length > 1 ? 1 : 0))], men);
  g.leader.org = ids.length > 1 ? `반${C.name} 연합` : head.n; g.leader.fid = head.id;
  const who = ids.length > 1 ? `반${C.name} 연합(${ids.map(id => facDef(id).n).join(', ')})` : head.n;
  // 문파가 무너질 판이면 폐관도 깬다. 무엇이 문을 두드렸는지 먼저 적는다(2026-12-09: 문을 건 해에 아무 말 없이 싸움이 시작됐다)
  const sealBreak = P.closed && !P.jail && !P.captivity ? `석실 문을 두드리는 소리가 그치지 않았다. ${J(C.name, '이가')} 무너질 판이라 했다. 폐관을 깨고 나왔다. ` : '';
  const txt = sealBreak + `${J(who, '이가')} ${menWord(men)}을 이끌고 먼저 쳐들어왔다. ${d >= 60 ? '"더 커지기 전에 꺾어야 한다."' : '"저들이 우리 문 앞에 오기 전에 먼저 친다."'}`;
  const ch = yield { ask: '먼저 온 칼', text: txt, month: P.month, options: [['맞서 싸운다', '무리 싸움. 지면 거둔 세력이 떨어져 나간다'], ['화친을 청한다', '곳간 절반을 내주고 거둔 곳 하나를 놓아준다'], ['물러나 지킨다', '사람을 잃고 거둔 곳 하나가 떨어져 나간다']] };
  say(P, txt, 'act'); say(P, `▸ ${['맞서 싸운다', '화친을 청한다', '물러나 지킨다'][ch] || '물러나 지킨다'}`, 'pick');
  const breakAway = why => { const all = U.won.concat(U.allied); if (!all.length) return; const id = pk(P, all); U.won = U.won.filter(x => x !== id); U.allied = U.allied.filter(x => x !== id); say(P, `${J(facDef(id).n, '이가')} ${why} ${C.name}의 깃발을 내렸다.`, 'ng', P.month); P.events.push(`${P.age}세에 ${J(facDef(id).n, '이가')} 떨어져 나갔다`); };
  U.wronged = Array.from(new Set((U.wronged || []).concat(ids)));
  if (ch === 0) {
    P.flags.leadMen = C.men; let r; try { r = yield* warRun(P, g, { foe: who, fid: head.id, t: head.t, home: head.home, attack: false, cause: '먼저 칼을 든 쪽은 저들이다', kind: 'dread', prestige: head.prestige, coal: ids.length > 1 }); } finally { P.flags.leadMen = 0; } if (!P.alive) return;
    if (r.win) {
      U.coal = null; U.noCause = Math.max(0, (U.noCause || 0) - 1); addFame(P, 50000 * (head.prestige || 2), good ? 'fame' : 'infamy');
      say(P, `${J(who, '을를')} 물리쳤다. ${ids.length > 1 ? '연합은 흩어졌다. ' : ''}먼저 칼을 든 쪽은 그들이다. 이제 ${J(ids.map(id => facDef(id).n).join(', '), '을를')} 칠 명분이 생겼다.`, 'big', P.month);
      P.events.push(`${P.age}세에 ${J(who, '을를')} 막아 냈다`);
    } else { breakAway('패전 소식에'); if (P.force) { const lost = Math.round((P.force.treasury || 0) * 0.3); P.force.treasury -= lost; P.flags.warTreasLost = (P.flags.warTreasLost || 0) + 1; if (lost) say(P, `저들이 ${P.force.name}의 곳간까지 들이쳤다. 은자 ${money(lost)}이 실려 나갔다.`, 'ng', P.month); } }
  } else if (ch === 1) {
    if (P.force) P.force.treasury = Math.round((P.force.treasury || 0) * 0.5); else P.wealth = Math.round(P.wealth * 0.7);
    breakAway('화친의 값으로'); U.coal = null; ids.forEach(id => repAdd(P, id, 10));
    say(P, `${J(who, '과와')} 화친했다. 몇 해는 조용할 것이다.`, 'muted', P.month);
  } else { say(P, `문을 닫아걸고 본거지만 지켰다. 바깥 길목과 마을은 ${J(who, '이가')} 휩쓸고 지나갔다. 성벽 위에서 연기 오르는 쪽을 세며 밤을 새웠다.`, 'ng', P.month); loseMen(P, Math.round(myMen(P) * 0.15)); breakAway('지켜 주지 못하는 깃발이라며'); }
}
function forceOffers(P) {
  const f = P.force, out = []; if (!f || P.year - (P.forceOfferY || -9) < 2) return out;
  P.forceOfferY = P.year;
  out.push({ n: f.kind === '문파' ? '제자를 모집한다' : f.kind === '상단' ? '사람을 모은다' : '수하를 모은다', hint: `${f.name}의 문을 연다`, go: function* () {
    // 2026-12-09 사용자: 크든 작든 10~20명씩. 모집해서 드는 수는 세력의 크기·이름·영역·곳간·사기를 따른다(LIFE.FR.intake). 큰 문파는 입문 시험을 자리의 사람이 치른다
    const r = check(P, '풍모', 45, stageOf(P.fame) * 8); const base = LIFE.FR ? LIFE.FR.intake(P, true) : 6 + Math.floor(P.R() * 6); const n = Math.max(1, Math.round(base * (r.crit ? 1.8 : r.ok ? 1 : 0.3)));
    f.men += n; if (LIFE.FR) LIFE.FR.note(P, `모집으로 ${menWord(n)}이 들었다`, { 모집: n });
    say(P, (f.tier || 0) >= 2 && f.kind === '문파' ? `${f.name}이 산문을 열고 입문 시험을 치렀다. 시험은 자리에 앉힌 이들이 맡았다. ${menWord(n)}이 붙었다.` : `${f.name}에 ${menWord(n)}이 새로 들었다.`, 'act', P.month);
    if (r.ok && P.R() < 0.5) {
      const kid = f.kind === '문파', cands = [];
      for (let i = 0; i < 3; i++) { const c = makeNpc(P, kid ? '눈빛이 맑은 아이' : '새로 든 사람', kid ? [-9, -9] : [0, 0], kid ? {} : { band: [0, 2] }); if (kid) c.realm = 0; fleshOut(P, c); c.age = kid ? 9 + Math.floor(P.R() * 7) : 18 + Math.floor(P.R() * 15); cands.push(c); }
      const d = yield* pickCand(P, kid ? '눈에 띄는 아이들' : '눈에 띄는 사람들', `새로 든 이들 가운데 눈에 띄는 ${J(kid ? '아이' : '사람', '이가')} 셋 있다. ${kid ? '직접 제자로 삼을' : '곁에 두고 쓸'} 사람을 고를까.`, cands);
      if (d) { meet(P, d, kid ? '제자' : '수하'); if (kid) relHook(P, d, '제자'); say(P, `그 가운데 ${J(d.name, '을를')} ${kid ? '제자로 삼았다' : '곁에 두었다'}.`, 'bond', P.month); }
    }
    addAch(P, '제자 모집');
  } });
  if (P.world) {
    const me = G.PLACES2[P.place], d = Math.max(90, RANGE_DIST[rangeLevel(P)]);
    const cand = P.world.list.filter(w => w.alive && w.state !== '잠적' && w.id !== f.wid && w.prestige <= 1 && w.t !== '관' && w.home && G.PLACES2[w.home] && me && Math.hypot(G.PLACES2[w.home].x - me.x, G.PLACES2[w.home].y - me.y) <= d);
    const good = P.align >= 0;
    const pool = good ? cand.filter(w => w.t === '사' || w.t === '마' || w.t === '암') : cand;
    const peers = good ? cand.filter(w => w.t === '정' || w.t === '중') : [];
    if (peers.length && f.kind !== '산채' && f.kind !== '교단') { const pe = pk(P, peers), pm = Math.max(5, Math.round(Math.sqrt(pe.def.size || 60) * 4));
      const peL = makeNpc(P, `${pe.n}의 문주`, [-1, 0]); peL.org = pe.n;
      out.push({ n: `${J(pe.n, '을를')} 거두어 합친다`, hint: `${atText({ place: pe.home })}의 작은 문파, 무리 약 ${menWord(pm)}. 칼 대신 말로${LIFE.BD ? '. 문주를 보니 ' + LIFE.BD.hint(P, peL) : ''}`, go: function* () {
        const r = check(P, '풍모', 55, stageOf(P.fame) * 8 + (f.tier || 0) * 4);
        if (r.ok) { if (G.WORLDSIM.subjugate) G.WORLDSIM.subjugate(P.world, pe.id, f.wid, P.year); gainMen(P, Math.round(pm * 0.7), `${pe.n}의 사람들 가운데`); if (LIFE.BD) LIFE.BD.addVassal(P, '문하', null, peL, pe.n); else f.subs = (f.subs || []).concat(pe.n); addFame(P, 200 + pm * 8); say(P, `${pe.n}의 문주가 현판을 내리고 ${f.name}의 한 갈래가 되기로 했다. "혼자 버티다 사파에 먹히느니, 같은 깃발 아래 서겠소."`, 'big', P.month); P.events.push(`${P.age}세에 ${J(pe.n, '을를')} 거두어 합쳤다`); addAch(P, '하위 세력'); }
        else say(P, `${pe.n}의 문주는 정중히 거절했다. "선대의 현판을 제 손으로 내릴 수는 없소."`, 'muted', P.month);
      } }); }
    const tgt = pool.length ? pk(P, pool) : null;
    if (tgt) {
      const men = Math.max(5, Math.round(Math.sqrt(tgt.def.size || 60) * 4));
      out.push({ n: good ? `${tgt.n} 토벌` : `${J(tgt.n, '을를')} 쳐서 거둔다`, hint: `${atText({ place: tgt.home })}, 무리 약 ${menWord(men)}`, go: function* () {
        const leader = makeNpc(P, `${tgt.n}의 우두머리`, [-1, 1]); leader.org = tgt.n; leader.men = men;
        say(P, `${J(f.name, '을를')} 이끌고 ${atText({ place: tgt.home })}의 ${J(tgt.n, '을를')} 쳤다.`, 'act', P.month);
        const r = yield* warRun(P, { men, avg: Math.max(0, leader.realm - 1), leader }, { foe: tgt.n, fid: tgt.id, t: tgt.t, home: tgt.home, attack: true, cause: good ? '고을을 괴롭히는 무리를 친다' : null, kind: 'raid', short: true, prestige: tgt.prestige || 1, cap: men * 2 + 5 });
        if (r.win) {
          if (G.WORLDSIM.subjugate) G.WORLDSIM.subjugate(P.world, tgt.id, f.wid, P.year);
          sackForce(P, tgt.n, men, Math.max(0, leader.realm - 1));
          if (good) { addFame(P, 300 + men * 10); P.align = clamp(P.align + 5, -100, 100); say(P, `${J(tgt.n, '이가')} 무너졌다. 고을 사람들이 반겼다.`, 'big', P.month); addAch(P, '사파 토벌'); }
          else { addFame(P, 200 + men * 10, 'infamy'); if (LIFE.BD) LIFE.BD.addVassal(P, '무리', null, leader.alive !== false ? leader : null, tgt.n); else f.subs = (f.subs || []).concat(tgt.n); gainMen(P, Math.round(men * 0.5), `${tgt.n}의 무리 가운데`); say(P, `${J(tgt.n, '이가')} ${f.name}의 하위 세력이 되었다.`, 'big', P.month); addAch(P, '하위 세력'); }
        }
      } });
    }
  }
  return out;
}

// ---------- 세력의 돈줄(2026-12-03, data/forcebook.js): 무엇으로 먹고사는지, 그 돈줄에서 생기는 일 ----------
function bizApply(P, fx) {
  const f = P.force; let m;
  for (const e of fx || []) {
    if ((m = e.match(/^wealth([+-])(\d+)$/))) { const v = (m[1] === '-' ? -1 : 1) * +m[2] * (1 + (f && f.tier || 0)); if (f) { f.treasury = (f.treasury || 0) + v; if (f.treasury < 0) { P.wealth = Math.max(0, P.wealth + f.treasury); f.treasury = 0; } } else P.wealth = Math.max(0, P.wealth + v); }
    else if ((m = e.match(/^fame([+-])(\d+)$/))) { if (m[1] === '+') addFame(P, +m[2] * 10 * (1 + (f && f.tier || 0))); else P.fame = Math.max(0, P.fame - +m[2] * 10); }
    else if ((m = e.match(/^infamy\+(\d+)$/))) addFame(P, +m[1] * 10 * (1 + (f && f.tier || 0)), 'infamy');
    else if ((m = e.match(/^align([+-])(\d+)$/))) P.align = clamp(P.align + (m[1] === '-' ? -1 : 1) * +m[2], -100, 100);
    else if ((m = e.match(/^men\+(\d+)$/))) gainMen(P, +m[1], '');
    else if (e === 'hurt:경상') hurtMe(P, 1);
  }
}
function* forceBizYear(P) {
  const f = P.force; if (!f) return;
  const BZ = (G.FORCE_BIZ || {})[f.kind] || []; if (!f.biz) f.biz = BZ.length ? [BZ[0].id] : [];
  const own = BZ.filter(b => f.biz.includes(b.id) && b.ev && !((P.flags.bizEv || {})[b.id] > P.year - 10)); /* 같은 가게의 같은 사건은 열 해에 한 번(2026-12-09: 월사금·약방 독초·표물이 서너 해마다 같은 글로) */ if (!own.length) return;
  const b = pk(P, own), e = b.ev; (P.flags.bizEv = P.flags.bizEv || {})[b.id] = P.year;
  const ch = P.auto ? 0 : yield { ask: `${f.name}의 ${b.n}`, text: e.s, month: P.month, options: e.ch.map(o => [o.t, '']) };
  const o = e.ch[ch | 0] || e.ch[0];
  const ok = o.c === '싸움' ? P.R() < 0.5 + P.realm * 0.07 : o.c ? check(P, o.c, o.dc || 50, 0, b.n).ok : true;
  say(P, e.s, 'act', P.month); // 무슨 일이었는지 기록에도 남긴다
  say(P, `▸ ${o.t}`, 'pick', P.month); say(P, ok || !o.badT ? o.okT : o.badT, ok ? 'ok' : 'ng', P.month);
  bizApply(P, ok ? o.ok : o.bad);
}
LIFE.forceBizYear = forceBizYear;
function bizOffers(P) {
  const f = P.force, out = []; if (!f) return out;
  const BZ = (G.FORCE_BIZ || {})[f.kind] || []; if (!f.biz) f.biz = BZ.length ? [BZ[0].id] : [];
  const b = BZ.find(x => !f.biz.includes(x.id)); if (!b || forceTierOf(f) < BZ.indexOf(b) - 1) return out;
  if (P.flags.bizOpenY > P.year - 2) return out; // 돈줄은 두 해에 하나씩
  const have = (f.treasury || 0) + P.wealth; if (have < b.cost) return out;
  out.push({ n: `${J(b.n, '을를')} 연다`, hint: `${money(b.cost)}. ${f.name}의 돈줄이 하나 는다`, go: function* () {
    let c = b.cost; const t = Math.min(f.treasury || 0, c); f.treasury = (f.treasury || 0) - t; c -= t; P.wealth = Math.max(0, P.wealth - c);
    f.biz.push(b.id); P.flags.bizOpenY = P.year; say(P, `${f.name}${J(f.name, '이가').slice(-1)} ${J(b.n, '을를')} 열었다. 이제 돈줄이 ${f.biz.length}곳이다.`, 'big', P.month);
    P.events.push(`${P.age}세에 ${f.name}의 ${J(b.n, '을를')} 열었다`);
  } });
  return out;
}

// ---------- 후천 특성(9-22): 살아온 길이 몸과 마음에 남고, 어떤 것은 다시 지워진다 ----------
// 합쳐진 특성(data/traits_tune.js TRAIT_ALIAS)의 옛 이름은 남는 이름으로 읽는다
const TA = n => (G.TRAIT_ALIAS || {})[n] || n;
function acqTrait(n) { n = TA(n); return (G.TRAITS_ACQ || []).concat(G.TRAITS_LIFE || [], G.TRAITS_AGE || []).find(t => t.n === n); }
// 얼굴 특성과 풍모 값을 한 몸으로 맞춘다(2026-12-09 사용자: 풍채 최하면 그 얼굴, 경국지색도 마찬가지 — 풍모 값이랑 따로 논다).
// 「경국지색」은 풍모 맨 위 두 칸(경국의 풍모, 100 이상), 「추한 얼굴」은 맨 아래 칸(등외, 24 이하)에 둔다. 태어날 때 풍모가 맨 아래 칸이면
// 「추한 얼굴」을, 경국의 풍모 칸이면 「경국지색」을 붙인다(함께 못 지니는 얼굴 특성이 있으면 붙이지 않는다). 주인공 초상(lookTier)도 이 값을 따른다
function looksFit(P, born) {
  const has = n => P.traits.some(t => t.n === n), add = n => { const d = (G.TRAITS || []).find(t => t.n === n); if (d && !P.traits.some(x => traitClash([d], x))) P.traits.push(Object.assign({}, d)); };
  if (born && !has('경국지색') && !has('추한 얼굴')) { if (P.apt.풍모 < 25) add('추한 얼굴'); else if (P.apt.풍모 >= 100) add('경국지색'); }
  if (has('경국지색')) P.apt.풍모 = Math.max(P.apt.풍모, 100);
  else if (has('옥면')) P.apt.풍모 = Math.max(P.apt.풍모, 82); // 옥면은 「빼어난 풍모」 칸(상상, 82 이상)부터다(2026-12-15 사용자: 옥면이면 풍모가 높아야)
  else if (has('추한 얼굴')) P.apt.풍모 = Math.min(P.apt.풍모, 24);
}
LIFE._looksFit = looksFit;
function gainTrait(P, n, why) {
  n = TA(n);
  if (P.traits.some(t => t.n === n)) return false;
  if (P.flags.lostT && P.year - (P.flags.lostT[n] ?? -99) < 10) return false; // 사라진 지 열 해가 안 된 특성은 다시 붙지 않는다(붙었다 떨어졌다를 되풀이하지 않게)
  const t = acqTrait(n); if (!t) return false;
  { const OPP = traitOpp(); for (const x of P.traits.filter(x => (OPP.get(x.n) && OPP.get(x.n).has(n)) || (t.group && x.group && t.group === x.group))) loseTrait(P, x.n, `「${n}」${J(n, '이가').slice(-1)} 생기며`); } // 반대되는 특성은 함께 지니지 않는다(태어날 때만이 아니라 살면서 얻을 때도)
  P.traits.push(t); if (LIFE.D) LIFE.D.traitOn(P, t); P.flags.gainY = P.year;
  { const hit = { '얼굴의 칼자국': 10, 애꾸눈: 8, '찢어진 귀': 4 }[n]; if (hit && P.apt) P.apt.풍모 = Math.max(5, P.apt.풍모 - hit); } // 얼굴에 남은 흉은 풍모를 깎는다
  looksFit(P);
  if (n === '단전 파괴' || n === '폐공') { P.flags.crippled = true; P.qi = 0; P.pqi = 0; } const tail = t.good === 0 ? ['몸에 붙었다', '떨쳐지지 않는다', '생겼다'] : ['몸에 붙었다', '내 것이 되었다', '몸에 배었다', '생겼다']; const tl = tail.filter(x => !String(why || "").includes(x.slice(-3)) && !n.includes(x.slice(0, 1) === '몸' ? '몸' : '@')); const tt = tl.length ? tl : ['생겼다']; say(P, `${why ? why + ' ' : ''}<b>「${n}」</b>${J(n, '이가').slice(-1)} ${tt[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % tt.length]}.`, 'big'); P.events.push(`${P.age}세에 「${n}」${J(n, '을를').slice(String(n).length)} 얻었다`); return true;
}
function loseTrait(P, n, why) {
  if (!P.traits.some(t => t.n === n)) return false;
  if (LIFE.D) LIFE.D.traitOff(P, n); P.traits = P.traits.filter(t => t.n !== n); (P.flags.lostT || (P.flags.lostT = {}))[n] = P.year; if (why !== false) say(P, `${why ? why + ' ' : ''}「${n}」${J(n, '이가').slice(-1)} 사라졌다.`, 'ok'); if (LIFE.MK) LIFE.MK.after(P, n, why); return true;
}
function acqYear(P, sch) {
  const c = P.cnt || (P.cnt = {}), has = n => P.traits.some(t => t.n === n);
  if (!P.deeds) P.deeds = {};
  const yr1 = k => (c[k] = (c[k] || 0) + 1);
  if (P.closed) yr1('폐관'); if (sch.cnt.유람 || sch.cnt.탐색) yr1('유람'); if (P.flags.hidden) yr1('은거');
  if (P.career) { c['업:' + P.career] = (c['업:' + P.career] || 0) + ((sch.cnt.생업 || 0) ? 1 : 0); }
  const fedByKin = P.age < 15 && familyOf(P).some(b => b.alive && !b.missing && b.rels.some(r => ['아버지', '어머니'].includes(r)));
  if (P.wealth < 1 && !P.member && !fedByKin) { yr1('굶주림'); c.배부름 = 0; /* 굶은 장면 없이 「두 해를 굶주렸다」 특성만 생겼다(2026-12-17 정독). 굶은 해는 한 줄로 남긴다. 해마다 굶는 처지면 처음 두 해와 그 뒤 몇 해에 한 번만 */
    if (c.굶주림 <= 2 || c.굶주림 % 6 === 0) say(P, P.closed ? fresh(P, 'hungerClosed', ['석실에 들인 쌀이 일찍 떨어졌다. 남은 달은 물과 솔잎으로 버텼다.', '문을 걸기 전에 쌓아 둔 양식이 반도 못 가 바닥났다. 운기로 허기를 눌렀다.', '석실 밖에 놓이던 밥그릇이 어느 날부터 비어 있었다. 줄여 먹고 또 줄여 먹었다.']) : fresh(P, 'hunger', ['주머니가 빈 한 해였다. 하루 한 끼로 버틴 날이 많았다.', '끼니를 건너뛰는 날이 늘었다. 밤이면 배가 고파 잠이 오지 않았다.', '남의 잔칫집 뒷문을 기웃거린 날도 있었다. 배고픔은 부끄러움보다 셌다.', '굶는 것에도 요령이 붙었다. 물을 많이 마시고 일찍 누웠다.', '보리죽 한 그릇을 둘로 나눠 먹는 날이 이어졌다.']), 'muted'); } else { c.굶주림 = 0; c.배부름 = (c.배부름 || 0) + 1; }
  if (P.pur < 60) yr1('탁기'); else if (P.pur >= 80) c.탁기 = 0;
  if (P.fame >= 5e5) yr1('명성'); else c.명성 = 0;
  // 얻기
  if ((P.kills || 0) - (c.killBase || 0) >= 5 && (c.lastKill == null || P.year - c.lastKill <= 2)) gainTrait(P, '피에 익숙함', '손에 피를 묻힌 것이 다섯 번을 넘었다.');
  if ((P.kills || 0) >= 25 && !check(P, '성품', 60).ok) gainTrait(P, '살기', '베어 넘긴 사람이 스물을 넘었다. 눈빛이 달라졌다.');
  if ((c.생사결 || 0) >= 3) gainTrait(P, '담력', '생사를 건 싸움에서 세 번 살아남았다.');
  if ((c.생사결 || 0) >= 15) gainTrait(P, '백전노장', '열다섯 번의 생사결을 넘겼다.');
  if (P.real >= 500 && baseOf(P, '근질') > baseOf(P, '근력')) gainTrait(P, '실전 근육', '싸움으로 다져진 몸이다.');
  if (P.realm >= 3 && baseOf(P, '강골') >= 160 && P.arts.some(a => a.def.role === '방어') && !has('금강불괴') && P.R() < 0.2 / (LIFE.TF ? LIFE.TF.mul(P, '금강불괴 문턱') : 1) && check(P, '자질:근골', 75).ok) gainTrait(P, '금강불괴', '쇠처럼 단련된 몸이 마침내 칼을 튕겨 낸다.');
  // 금강불괴를 얻은 몸에 하위 단계인 도검불침을 새 성취처럼 다시 주지 않는다.
  if ((c.폐관 || 0) >= 10) { gainTrait(P, '고요한 마음', '폐관으로 보낸 해가 열 해를 넘었다. 마음이 가라앉았다.'); if ((c.폐관 || 0) - (c.물정Base || 0) >= 10) gainTrait(P, '세상 물정 모름', '문을 열고 나오니 세상이 낯설다.'); }
  if ((c.유람 || 0) >= 4) gainTrait(P, '강호 견문', '네 해를 떠돌며 강호의 물정을 익혔다.');
  if ((c['업:cook'] || 0) >= 12) gainTrait(P, '손맛', '열두 해 부엌을 지켰다.');
  if ((c['업:smith'] || 0) >= 12) gainTrait(P, '쇳소리를 듣는 귀', '열두 해 망치를 들었다.');
  if ((c['업:doctor'] || 0) >= 10) gainTrait(P, '맥 짚는 손', '십 년 병자를 보았다.');
  if ((c.굶주림 || 0) >= 2 && !check(P, '자질:근골', 60, 0, '굶주림').ok) gainTrait(P, '허약해진 몸', '두 해를 굶주렸다.');
  if ((P.used.st_betrayal || 0) >= 2) { gainTrait(P, '의심의 눈', '두 번 배신당했다.'); c.배신 = P.year; }
  if (relPeople(P, ['원수']).length) { c.원수년 = (c.원수년 || 0) + 1; if (c.원수년 >= 3) gainTrait(P, '원한', '원수를 품은 지 세 해가 지났다. 잠들기 전마다 그 얼굴이 떠오른다.'); } else c.원수년 = 0;
  if ((c.명성 || 0) >= 10 && !check(P, '성품', 65).ok) gainTrait(P, '교만', '천하가 내 이름을 안 지 십 년이다.');
  if ((c.은거 || 0) >= 10) gainTrait(P, '은둔 기질', '산중에서 십 년을 살았다.');
  // 살며 드러나는 무재(2026-12-14 사용자: 특성이 붙는 빈도도 달라야 한다 — 재능·경지·투자·실전에 따라. 천무지체와 고경지일수록 자주, 평범한 이는 드물게).
  // 주무공의 갈래에 맞는 재능(검재·도재·권재·창재)이 해마다 조금씩 드러날 수 있다(싸움 감각은 이미 실전으로 흔히 붙는다). 오성·경지·실전이 두터울수록, 천무지체 같은 재목(fx.prodigy)일수록 잦다.
  // 드러난 재능은 깊어지면 검심·도심으로 거듭나고, 실전·집념과 모이면 신검합일·인도합일이 된다(engine/depth.js)
  if (P.age >= 12 && !P.flags.crippled && P.arts.length) {
    const nt = LIFE.T ? LIFE.T.nurture(P) : { grit: 0 }, prod = Math.max(0, ...fxAll(P, 'prodigy').filter(v => typeof v === 'number')), wit = 0.5 + aptEff(P.apt.오성) / 100; // 평범한 이는 평생에 열에 하나 남짓, 명문 상위 재능은 서넛에 하나, 천무지체는 대개
    const bloom = (n, why) => { if (has(n)) return; const d = (G.TRAITS || []).find(t => t.n === n) || acqTrait(n); if (!d) return; const t = Object.assign({}, d); if (LIFE.traitClash && P.traits.some(x => LIFE.traitClash([t], x))) return; P.traits.push(t); if (LIFE.D && LIFE.D.traitOn) LIFE.D.traitOn(P, t); (P.tst = P.tst || {})[n] = { lv: 1, xp: 0 }; P.flags.gainY = P.year; say(P, `${why} — <b>「${n}」</b>.`, 'big'); P.events.push(`${P.age}세에 「${n}」${J(n, '이가').slice(-1)} 드러났다`); };
    const m = mainArt(P), TAL = { 검: ['검재', '검심', '검을 쥔 지 여러 해, 손이 머리보다 먼저 검의 길을 찾기 시작했다'], 도: ['도재', '도심', '칼을 휘두를수록 칼이 가벼워졌다. 손이 칼의 무게를 먼저 안다'], 권: ['권재', '권심', '주먹을 뻗을 때마다 어디를 쳐야 하는지가 먼저 보였다'], 장: ['권재', '권심', '손바닥을 내밀 때마다 어디를 쳐야 하는지가 먼저 보였다'], 창: ['창재', '창심', '창끝이 가는 길이 눈보다 먼저 손에 잡혔다'] }[m && m.def.k];
    if (TAL && !has(TAL[0]) && !has(TAL[1]) && P.R() < 0.0006 * (1 + 2 * nt.grit) * (1 + 0.5 * P.realm) * wit * (1 + 6 * prod)) bloom(TAL[0], TAL[2]);
  }
  if (P.realm >= 6 && P.fameMax < 1000) gainTrait(P, '무명의 고수', '화경에 이르렀으나 세상은 이름조차 모른다.');
  if ((c.탁기 || 0) >= 10) gainTrait(P, '탁기', '탁한 기운이 십 년 동안 단전에 쌓였다.');
  if ((P.deeds.청부 || 0) >= 10) addAch(P, '청부 열 번');
  if ((P.deeds.표행 || 0) >= 20) addAch(P, '표행 스무 번');
  if (P.wealth >= 10000) addAch(P, '부자');
  if (P.age >= 200) addAch(P, '이백 세');
  // 살아온 길(9-26)
  const T = n => P.traits.some(t => t.n === n);
  const masters = relPeople(P, ['스승']);
  if (masters.some(b => b.alive && b.bond >= 60 && P.year - (b.since || b.met || P.year) >= 5)) gainTrait(P, '스승의 그늘', '스승을 모신 지 다섯 해, 스승의 그림자가 몸에 배었다.');
  if (T('스승의 그늘') && !masters.some(b => b.alive)) { loseTrait(P, '스승의 그늘', '스승이 세상을 떠났다.'); gainTrait(P, '스승의 유지', '스승의 뜻을 이어 가기로 했다.'); }
  if (P.member && P.member.kind === '정식') { c.사문 = (c.사문 || 0) + 1; if (c.사문 >= 10) gainTrait(P, '사문의 긍지', '사문에서 십 년을 보냈다.'); } else { c.사문 = 0; if (T('사문의 긍지')) loseTrait(P, '사문의 긍지', '사문을 떠났다.'); }
  if (!P.member && (sch.cnt.유람 || sch.cnt.탐색)) { c.떠돌이 = (c.떠돌이 || 0) + 1; if (c.떠돌이 >= 6) gainTrait(P, '떠돌이 근성', '어디에도 매이지 않고 여섯 해를 떠돌았다.'); }
  if (P.member) { c.매임 = (c.매임 || 0) + 1; if (c.매임 >= 5 && T('떠돌이 근성')) loseTrait(P, '떠돌이 근성', '한곳에 뿌리를 내렸다.'); } else c.매임 = 0;
  const lovers = P.bonds.filter(b => b.rels.some(r => r === '정인' || r === '배우자'));
  if (lovers.some(b => !b.alive && !b.mourned)) { for (const b of lovers) if (!b.alive) b.mourned = true; gainTrait(P, '그리움', '사랑하던 사람을 잃었다.'); c.그리움 = P.year; }
  if (T('그리움') && (P.year - (c.그리움 || P.year) >= 10 || lovers.some(b => b.alive && b.met > (c.그리움 || 0)))) loseTrait(P, '그리움', '세월이 그리움을 덮었다.');
  if (P.kids >= 3) gainTrait(P, '가장의 무게', '자식이 셋이 되었다.');
  if (P.regions.size >= 10) gainTrait(P, '천하를 본 눈', '열 개 지역을 밟았다.');
  if ([...P.ach].filter(a => a.endsWith('우승')).length >= 2) gainTrait(P, '승부사', '대회에서 두 번 우승했다.');
  if ((c.대패들 || []).length >= 3) { gainTrait(P, '패배의 쓴맛', '다섯 해 사이 세 번 크게 졌다.'); c.쓴맛 = c.생사승 || 0; }
  if (T('패배의 쓴맛') && (c.생사승 || 0) - (c.쓴맛 || 0) >= 3) loseTrait(P, '패배의 쓴맛', '세 번을 이기고 나서야 쓴맛이 가셨다.');
  if (c.겁 === P.year) { gainTrait(P, '겁먹은 마음', '크게 진 뒤로 칼을 쥔 손이 떨린다.'); c.겁승 = c.생사승 || 0; }
  if (T('겁먹은 마음') && (c.생사승 || 0) - (c.겁승 || 0) >= 2) loseTrait(P, '겁먹은 마음', '목숨을 건 싸움을 두 번 이기고서야 떨림이 멎었다.');
  if (P.fame >= 5e5) gainTrait(P, '이름의 무게', '천하가 이름을 안다. 가는 곳마다 일이 따라온다.');
  if (relPeople(P, ['은인']).length >= 3) gainTrait(P, '은혜를 아는 사람', '은혜를 입은 사람이 셋이다.');
  if (['수련', '폐관'].includes(P.plan)) { c.무공바보 = (c.무공바보 || 0) + 1; c.사람 = 0; if (c.무공바보 >= 15) gainTrait(P, '무공 바보', '열다섯 해를 무공만 보고 살았다.'); }
  if (P.plan === '사람과 함께') { c.사람 = (c.사람 || 0) + 1; if (c.사람 >= 5 && T('무공 바보')) { c.무공바보 = 0; loseTrait(P, '무공 바보', '사람들 틈에서 다섯 해를 살았다.'); } }
  if ((c['업:merchant'] || 0) >= 10) gainTrait(P, '장사꾼의 셈', '열 해 장사를 했다.');
  if (P.age >= 60 && baseOf(P, '지략') >= 120) gainTrait(P, '늙은 여우', '예순을 넘기며 세상 이치가 훤히 보인다.');
  if (stageOf(P.infamy) >= 2) gainTrait(P, '피 묻은 이름', '이름만 들어도 사람들이 피한다.'); else if (T('피 묻은 이름') && stageOf(P.infamy) < 1) loseTrait(P, '피 묻은 이름', '악명이 잊혔다.');
  if ((P.deeds.협행 || 0) >= 10) gainTrait(P, '협객의 마음', '의로운 일에 열 번 나섰다.'); if (T('협객의 마음') && P.align < -20) loseTrait(P, '협객의 마음', '마음이 어두워졌다.');
  if ((P.deeds.표행 || 0) >= 10) gainTrait(P, '표사의 감', '열 번 표물을 지켰다.');
  if (P.enl >= 4) gainTrait(P, '깨친 마음', '깨달음이 깊어 기혈이 흔들리지 않는다.');
  if ((c.중상 || 0) >= 14) gainTrait(P, '상처투성이 몸', '크게 다친 것이 열네 번이다.');
  if ((c.중독 || 0) >= 3) gainTrait(P, '독에 익은 몸', '세 번 독에 당하고 살아남았다.');
  if (P.realm >= 5 && P.bonds.some(b => b.rels.some(r => r === '벗' || r === '의형제')) && !relPeople(P, ['벗', '의형제']).some(b => b.alive)) gainTrait(P, '높은 곳의 고독', '함께 웃던 벗들이 모두 떠났다.');
  if (T('높은 곳의 고독') && relPeople(P, ['벗', '의형제']).some(b => b.alive && b.met >= P.year - 1)) loseTrait(P, '높은 곳의 고독', '늘그막에 새 벗을 얻었다.');
  if (relPeople(P, ['제자']).length >= 3) gainTrait(P, '가르치는 기쁨', '제자가 셋이 되었다.');
  if (c.위중 === P.year && P.hurt >= 2 && P.R() < 0.35 && !check(P, '회복', 60).ok) gainTrait(P, '묵은 내상', '위중한 상처가 끝내 다 낫지 않았다.');
  if (T('묵은 내상') && (P.pillYear === P.year || P.traits.some(t => /환골탈태/.test(t.n)))) loseTrait(P, '묵은 내상', '묵은 내상이 씻겨 나갔다.');
  // 소속과 직업(9-34)
  const ld = ladOf(P), yrs = k => (c[k] = (c[k] || 0) + 1);
  for (const k of ['bandit', 'assassin', 'info', 'demon', 'shadow', 'escort', 'beggar', 'guard', 'clan']) if (ld !== k) c['소속:' + k + ':밖'] = (c['소속:' + k + ':밖'] || 0) + 1;
  if (ld) { if (P.age >= 12) yrs('소속:' + ld); c['소속:' + ld + ':밖'] = 0; } /* 그 집에 난 아이의 햇수는 세지 않는다: 네 살에 「다섯 해 관복을 입었다」(2026-12-15 관 출신 정독) */
  if (ld === 'bandit' && c['소속:bandit'] >= 5) gainTrait(P, WATER.includes(P.member.fid) ? '물길의 사내' : '녹림의 의리', '산채의 밥을 먹은 지 다섯 해다.');
  if (T('녹림의 의리') && (c['소속:bandit:밖'] || 0) >= 10) loseTrait(P, '녹림의 의리', '산채를 떠난 지 십 년, 녹림의 물이 빠졌다.');
  if ((P.deeds.청부 || 0) >= 5) gainTrait(P, '살수의 눈', '청부를 다섯 번 끝냈다.');
  if (ld === 'info' && c['소속:info'] >= 5) gainTrait(P, '열린 귀', '다섯 해를 남의 말 속에서 살았다.');
  if ((ld === 'demon' || ld === 'shadow') && (c['소속:' + ld] || 0) >= 3) gainTrait(P, '교의 낙인', '교의 표식이 몸과 이름에 남았다.');
  if (T('교의 낙인') && (c['소속:demon:밖'] || 0) >= 10 && (c['소속:shadow:밖'] || 0) >= 10) loseTrait(P, '교의 낙인', '교를 떠난 지 십 년, 낙인이 흐려졌다.');
  if ((ld === 'demon' || ld === 'shadow') && P.align <= -40 && P.age >= 12) gainTrait(P, '광신', '교의 가르침이 피가 되었다.'); /* 갓난아기에게 광신은 없다(2026-12-16 1배 QA: 0세에 「교의 가르침이 피가 되었다」) */
  if (T('광신') && ld !== 'demon' && ld !== 'shadow') loseTrait(P, '광신', '교를 떠나자 열기가 식었다.');
  if ((P.deeds.표행 || 0) >= 20) gainTrait(P, '표사의 어깨', '스무 번 표물을 지고 길을 걸었다.');
  if (ld === 'beggar' && c['소속:beggar'] >= 5) gainTrait(P, '거지의 넉살', '다섯 해를 거지들과 섞여 살았다.');
  if (ld === 'guard' && c['소속:guard'] >= 5) gainTrait(P, '관복의 무게', '다섯 해 관복을 입었다.');
  if (T('관복의 무게') && (c['소속:guard:밖'] || 0) >= 5) loseTrait(P, '관복의 무게', '관복을 벗은 지 다섯 해다.');
  if (ld === 'sect' && P.member.rank >= 6) gainTrait(P, '사문의 기둥', '사문의 한 축을 맡았다.');
  if (T('사문의 기둥') && ld !== 'sect') loseTrait(P, '사문의 기둥', '사문을 떠났다.');
  if (ld === 'clan' && P.member.kind === '방계') { if (c['소속:clan'] >= 10 && P.age >= 16 && (P.member.rank || 0) < 1) gainTrait(P, '방계의 설움', '방계로 십 년, 본가의 문턱은 높았다.'); if (P.member.rank >= 5) loseTrait(P, '방계의 설움', '총관에 올라 설움을 씻었다.'); }
  if ((P.men || 0) + (P.force ? P.force.men : 0) >= 30) gainTrait(P, '무리를 이끄는 자', '따르는 사람이 서른을 넘었다.');
  if ((P.men || 0) + (P.force ? P.force.men : 0) >= 100) gainTrait(P, '백인장의 위엄', '따르는 사람이 백을 넘었다.');
  if (P.flags.expelled && !P.flags.expelHealed) { gainTrait(P, '파문의 상처', '파문당한 날을 잊지 못한다.'); if (P.member && P.member.rank >= 3) { P.flags.expelHealed = 1; loseTrait(P, '파문의 상처', '새 자리에서 이름을 다시 세웠다.'); } }
  if (P.flags.turncoat) { if (P.year - P.flags.turncoat < 15) gainTrait(P, '배신자의 이름', '옛 동문들이 등을 돌렸다.'); else loseTrait(P, '배신자의 이름', '세월이 흘러 배신의 이야기도 잊혔다.'); }
  // 삶의 굴곡(9-34)
  if (P.flags.lateBloom) gainTrait(P, '늦게 핀 꽃', '마흔을 넘겨 벽을 넘었다.');
  if (P.realm >= 3 && P.age < 20 && !c.오만판정) { c.오만판정 = 1; if (!check(P, '성품', 55).ok) gainTrait(P, '어린 고수의 오만', '스무 살도 안 되어 일류가 되자 눈에 보이는 것이 없다.'); }
  if (T('어린 고수의 오만') && P.age >= 30) loseTrait(P, '어린 고수의 오만', '서른이 되어 세상이 넓다는 것을 알았다.');
  if (P.age >= 55 && P.realm >= 3) gainTrait(P, '노강호', '강호에서 늙었다.');
  if (P.flags.parentDeathAge != null && P.flags.parentDeathAge < 15) gainTrait(P, '부모 없는 설움', '어려서 부모를 잃었다.');
  if (T('부모 없는 설움') && P.spouse) loseTrait(P, '부모 없는 설움', '제 식구를 꾸렸다.');
  if (P.wealth >= 10000) gainTrait(P, '부자의 여유', '재산이 만 냥을 넘었다.'); else if (T('부자의 여유') && P.wealth < 1000) loseTrait(P, '부자의 여유', '재산이 바닥났다.');
  if ((P.deeds.도박 || 0) >= 3) { if (!T('노름꾼')) c.노름Y = P.year; gainTrait(P, '노름꾼', '노름판을 떠나지 못한다.'); }
  if ((P.deeds.술 || 0) >= 3) gainTrait(P, '술꾼', '술 없이는 잠이 오지 않는다.');
  if (relPeople(P, ['의형제']).length >= 2) gainTrait(P, P.sex === 'f' ? '의리의 여걸' : '의리의 사나이', P.sex === 'f' ? '의자매·의남매가 둘이 되었다.' : '의형제가 둘이 되었다.');
  if (T('원한')) { yrs('원한년'); if (c.원한년 >= 10) gainTrait(P, '복수귀', '십 년을 원수만 생각하며 살았다.'); } else { c.원한년 = 0; if (T('복수귀')) loseTrait(P, '복수귀', '원수가 사라지자 살아갈 까닭이 흐려졌다.'); } // 원한이 풀리면 햇수도 처음부터(2026-12-03 QA: 새 원수 한 해 만에 '십 년을 원수만')
  if (P.region !== regionOf(P.home)) { yrs('타향'); if (c.타향 >= 15) gainTrait(P, '고향을 등진 자', '고향을 떠난 지 열다섯 해다.'); } else { c.타향 = 0; if (T('고향을 등진 자') && (!LIFE.MK || LIFE.MK.homeYears(P, true) >= 3)) loseTrait(P, '고향을 등진 자', '고향에서 세 해를 다시 살았다.'); }
  if (P.closed && P.age >= 50) { yrs('노폐관'); if (c.노폐관 >= 5) gainTrait(P, '은자의 마음', '늘그막에 다섯 해를 문 닫고 보냈다.'); }
  if (P.ach.has('용병') || P.ach.has('정마대전')) gainTrait(P, '전장의 감', '전장의 피비린내를 안다.');
  if ((P.kiyon || 0) >= 3) gainTrait(P, '기연의 아이', '하늘이 세 번 손을 내밀었다.');
  if ((c.영약 || 0) >= 3) gainTrait(P, '영약이 밴 몸', '영약 세 알이 몸에 배었다.');
  if ((c.위중n || 0) >= 2) gainTrait(P, '다친 손', '두 번 사경을 헤매며 손이 예전 같지 않다.');
  if (stageOf(P.fame) >= 2 && P.align >= 30) gainTrait(P, '이름을 아끼는 사람', '이름에 부끄럽지 않게 살았다.'); if (T('이름을 아끼는 사람') && P.align < 0) loseTrait(P, '이름을 아끼는 사람', '이름에 먹칠을 했다.');
  if (stageOf(P.infamy) >= 3) gainTrait(P, '악명의 그림자', '이름만 들어도 아이가 울음을 그친다.'); else if (T('악명의 그림자') && stageOf(P.infamy) < 2) loseTrait(P, '악명의 그림자', '악명이 잊혔다.');
  if (P.bonds.some(b => b.passed)) gainTrait(P, '스승을 넘은 자', '스승의 경지를 넘어섰다.');
  if (P.bonds.filter(b => b.rels.includes('제자')).length >= 8) gainTrait(P, '문하가 넓은 사람', '제자가 여섯을 넘었다.');
  if (P.spouse && P.spouse.alive && P.married && P.year - P.married >= 20) gainTrait(P, '오랜 해로', '혼인한 지 스무 해다.');
  if (P.spouse && !P.spouse.alive) { loseTrait(P, '오랜 해로', '짝을 잃었다.'); gainTrait(P, '홀로 남은 사람', '짝을 먼저 보냈다.'); }
  if (T('홀로 남은 사람') && P.spouse && P.spouse.alive) loseTrait(P, '홀로 남은 사람', '다시 짝을 만났다.');
  if (P.age >= 40 && P.kids >= 1) gainTrait(P, '아비·어미의 이름', '자식이 커 가는 것을 본다.');
  if (c.사경 && P.hurt < 3) { c.사경 = 0; if (P.R() < 0.4) gainTrait(P, '죽다 살아난 몸', '사경을 헤매다 돌아왔다.'); }
  if (!P.member && P.flags.ronin) { yrs('낭인'); if (c.낭인 >= 10) gainTrait(P, '떠돌이 검', '열 해를 칼 한 자루로 떠돌았다.'); } else if (P.member) { yrs('매임2'); if (c.매임2 >= 5 && T('떠돌이 검')) loseTrait(P, '떠돌이 검', '한곳에 몸을 묶었다.'); }
  if (baseOf(P, '학식') >= 130 && P.realm >= 3) gainTrait(P, '문무겸전', '글과 칼을 함께 닦았다.');
  // 잃기(해결)
  if (has('피에 익숙함') && c.lastKill != null && P.year - c.lastKill >= 10) { loseTrait(P, '피에 익숙함', '십 년 동안 칼에 피를 묻히지 않았다.'); c.killBase = P.kills || 0; } // 다시 붙으려면 그 뒤로 다섯 번
  if (has('세상 물정 모름') && (sch.cnt.유람 || 0) && (c.유람 || 0) >= ((c.폐관유람 = c.폐관유람 ?? c.유람) + 3)) { loseTrait(P, '세상 물정 모름', '세 해를 떠돌자 세상 물정이 몸에 붙었다.'); c.물정Base = c.폐관 || 0; c.폐관유람 = undefined; }
  if (has('허약해진 몸') && (c.배부름 || 0) >= 3) loseTrait(P, '허약해진 몸', '세 해를 배불리 먹었다.');
  if (has('의심의 눈') && P.year - (c.배신 || P.year) >= 10) loseTrait(P, '의심의 눈', '십 년 동안 배신이 없었다.');
  if (has('원한') && !relPeople(P, ['원수']).length) loseTrait(P, '원한', '원수가 사라졌다. 맺힌 것이 풀렸다.');
  if (has('교만') && c.대패 === P.year) loseTrait(P, '교만', '크게 지고 나서야 고개를 숙였다.');
  if (has('무명의 고수') && P.fame >= 1000) loseTrait(P, '무명의 고수', '이름이 세상에 알려졌다.');
  if (has('탁기') && P.pur >= 80) loseTrait(P, '탁기', '정순한 심법으로 탁기를 걸러 냈다.');
  if (has('심마') && relPeople(P, ['스승']).some(b => /승|도사|진인/.test(b.role)) && P.R() < 0.3) loseTrait(P, '심마', '스승의 가르침으로 마음의 마귀를 눌렀다.');
  if (LIFE.D) LIFE.D.acq(P, sch);
}

// ---------- 내 세력의 성장(9-39): 머릿수에 따라 다섯 단계, 단계마다 자리가 열린다 ----------
const FORCE_TIER_MEN = [0, 30, 100, 300, 1000];
const FORCE_TIERS = {
  문파: { n: ['무관', '소문파', '중소 문파', '중형 문파', '대문파'], posts: [['사부'], ['대제자', '교두'], ['총관', '당주'], ['장로', '장로', '당주', '집사'], ['장로', '장로', '각주', '각주']] },
  산채: { n: ['도적 떼', '산채', '큰 산채', '녹림 대채', '녹림 총채'], posts: [['부두목'], ['조장', '조장'], ['군사', '두목'], ['부채주', '두목', '두목'], ['부채주', '향주', '향주']] },
  상단: { n: ['행상단', '상단', '큰 상단', '대상단', '천하 상단'], posts: [['행수'], ['점원 우두머리', '호위대장'], ['총관', '분점장'], ['분점장', '분점장', '장부 담당'], ['대행수', '대행수', '총호위']] },
  교단: { n: ['작은 사당', '교단', '큰 교단', '대교단', '신교'], posts: [['좌사'], ['향주', '향주'], ['호법', '당주'], ['장로', '호법', '당주'], ['장로', '장로', '호법', '호법']] },
  방회: { n: ['패거리', '방회', '큰 방회', '대방회', '흑도 대방'], posts: [['오른팔'], ['조장', '조장'], ['향주', '군사'], ['당주', '당주', '향주'], ['장로', '장로', '당주']] },
};
const FORCE_INCOME_MUL = [1, 1.3, 1.7, 2.2, 3];
function forceTierOf(f) { let t = 0; for (let i = 0; i < FORCE_TIER_MEN.length; i++) if (f.men >= FORCE_TIER_MEN[i]) t = i; return t; }
// 직함(9-42): 낭인도 이름값에 따라 부르는 말이 다르고, 세력의 주인은 규모에 맞는 자리 이름을 갖는다
// 낭인의 칭호(9-42): 해 온 일·성향·경지가 바탕 이름을, 이름값이 머리말을 정한다
LIFE.roninTitle = P => {
  const d = P.deeds || {}, st = Math.max(stageOf(P.fame), stageOf(P.infamy)), dark = P.infamy > P.fame || P.align <= -30;
  const top = Object.entries({ 표행: d.표행 || 0, 청부: d.청부 || 0, 협행: d.협행 || 0, 약탈: d.약탈 || 0, 현상금: (P.ach.has('소문의 끝: 흉적 현상금') ? 3 : 0), 은거: P.flags.hidden ? 5 : 0, 용병: P.ach.has('용병') ? 3 : 0 }).sort((a, b) => b[1] - a[1])[0];
  let base;
  if (top[1] >= 3) base = { 표행: '떠돌이 표사', 청부: dark ? '살수' : '청부업자', 협행: dark ? '복수귀' : '협객', 약탈: '도적', 현상금: '현상금 사냥꾼', 은거: '은자', 용병: '용병' }[top[0]];
  else base = P.realm >= 6 ? (dark ? '마두' : '기인') : P.realm >= 4 ? (dark ? '흉객' : '고수') : P.realm >= 3 ? (dark ? '칼잡이' : '검객') : P.realm >= 1 ? (dark ? '무뢰배' : '낭인') : '떠돌이';
  if (base === '협객' && st >= 3) base = P.realm >= 5 ? '대협' : '의협';
  if (base === '살수' && st >= 3) base = '살성';
  const pre = st >= 4 ? (dark ? '천하가 두려워하는 ' : '천하가 우러르는 ') : st >= 3 ? '천하의 ' : st >= 2 ? '이름난 ' : st >= 1 ? '고을에서 소문난 ' : '';
  return pre + base;
};
LIFE.forceTitle = P => { const f = P.force; if (!f) return null; const t = forceTierOf(f); return ({ 문파: ['관주', '문주', '문주', '장문인', '장문인'], 산채: ['두목', '채주', '채주', '대채주', '총채주'], 상단: ['행수', '단주', '단주', '대단주', '대단주'], 방회: ['우두머리', '방주', '방주', '회주', '대방주'], 교단: ['당주', '교주', '교주', '교주', '교주'] }[f.kind] || ['주인'])[t] || '주인'; };
LIFE.forceTierName = f => (FORCE_TIERS[f.kind] || FORCE_TIERS.방회).n[forceTierOf(f)];
function fillPosts(P, f, tier) {
  const T = FORCE_TIERS[f.kind] || FORCE_TIERS.방회;
  f.posts = f.posts || [];
  for (const post of T.posts[tier] || []) {
    const used = new Set(f.posts.map(x => x.id));
    let cand = P.bonds.filter(b => b.alive && !used.has(b.id) && b.rels.some(r => ['제자', '수하', '의형제', '벗'].includes(r))).sort((a, b) => (b.realm - a.realm) || (b.bond - a.bond))[0];
    if (!cand) { cand = makeNpc(P, f.kind === '문파' ? '찾아온 무인' : f.kind === '상단' ? '수완 좋은 장사꾼' : '거친 사내', [-2, -1]); meet(P, cand, f.kind === '문파' ? '제자' : '수하'); cand.bond = 25; }
    cand.title = `${f.name}의 ${post}`; f.posts.push({ id: cand.id, post });
    say(P, `${J(cand.name, '을를')} ${J(post, '으로')} 앉혔다.`, 'bond');
  }
}
// 세력의 구성(9-45): 무사는 경지별로, 그 밖에 식객·인부. 전투력은 경지 기준값(1단계 6장)의 합
const REALM_BASE = BASEV;
function forceComp(P, f) {
  const share = { 문파: [0.15, 0.05], 산채: [0.1, 0.05], 상단: [0.5, 0.05], 방회: [0.2, 0.1] }[f.kind] || [0.2, 0.05];
  const labor = Math.round(f.men * share[0]), guests = Math.max(f.posts && f.posts.length ? 1 : 0, Math.round(f.men * share[1])), war = Math.max(0, f.men - labor - guests);
  const top = Math.max(1, Math.min(6, P.realm - 1)), avg = Math.min(top, f.avg || 1), w = [];
  for (let r = 0; r <= 6; r++) w.push(r > top ? 0 : Math.exp(-((r - avg + 0.6) ** 2) / 1.1));
  const tw = w.reduce((a, b) => a + b, 0), cnt = w.map(x => Math.floor(war * x / tw));
  cnt[Math.round(avg)] += war - cnt.reduce((a, b) => a + b, 0);
  for (const x of f.posts || []) { const b = P.bonds.find(y => y.id === x.id); if (b && b.alive && b.realm > top) cnt[Math.min(6, b.realm)]++; }
  f.comp = { 무사: cnt, 식객: guests, 인부: labor };
  f.power = Math.round(cnt.reduce((a, c, r) => a + c * REALM_BASE[r], 0) + guests * REALM_BASE[Math.min(6, top)] + wuwei(P));
  return f.comp;
}
LIFE.forceComp = forceComp;
function forceGrowth(P) {
  const f = P.force; if (!f) return;
  forceComp(P, f);
  f.fame = Math.round((f.fame || 0) * 0.97 + f.men * (1 + (f.tier || 0)) * 0.5);
  const t = forceTierOf(f);
  if (f.tier == null) { f.tier = 0; fillPosts(P, f, 0); }
  while (f.tier < t) {
    f.tier++;
    const T = FORCE_TIERS[f.kind] || FORCE_TIERS.방회;
    say(P, `<b>${f.name}</b>${J(f.name, '이가').slice(-1)} ${J(T.n[f.tier], '으로')} 자랐다. 머릿수 ${menWord(f.men)}.`, 'big');
    P.events.push(`${P.age}세에 ${J(f.name, '이가')} ${J(T.n[f.tier], '이가')} 되었다`);
    addFame(P, [0, 300, 3000, 30000, 200000][f.tier]);
    fillPosts(P, f, f.tier);
    if (f.tier >= 3) addAch(P, '큰 세력의 주인');
    if (f.tier >= 4 && f.kind === '문파') addAch(P, '대문파를 세우다');
  }
  // 세대: 문파는 열두 해마다 한 대가 더 내려간다(개파조사 = 1대)
  if (f.kind === '문파') { const gen = Math.min(8, 2 + Math.floor((P.year - f.since) / 12)); if (gen > (f.gen || 2)) { f.gen = gen; if (gen >= 3) addAch(P, '삼대 제자'); if (gen >= 5) addAch(P, '오대 제자'); say(P, `${f.name}에 ${gen}대 제자가 들어왔다.`, 'muted'); } else f.gen = f.gen || 2; }
  // 이름: 단계마다 해마다 이름이 퍼진다
  if (f.tier >= 1) addFame(P, f.tier * 60);
}

// ---------- 뒷배(9-40): 무리 뒤에는 봐주는 세력이 있을 수 있다 ----------
// 고을마다 흑도의 뒷배는 하나로 정해져 있다(14단계 2-4). 가까운 사파·흑도 세력에서 고른다
function placeBacker(P, place = P.place) {
  P.backers = P.backers || {};
  if (P.backers[place] !== undefined) return P.backers[place];
  const me = G.PLACES2[place];
  const pool = G.FACTIONS.filter(f => factionAlive(P, f.id) && (f.t === '사' || f.lad === 'info' || f.lad === 'bandit') && (f.prestige || 0) >= 1 && G.PLACES2[f.at]);
  const b = pool.length ? wpick(P, pool, f => { const q = G.PLACES2[f.at], d = me ? Math.hypot(q.x - me.x, q.y - me.y) : 100; return d < 120 ? 6 : d < 250 ? 2 : 0.3; }) : null;
  P.backers[place] = b ? b.id : null;
  return P.backers[place];
}
function backerFor(P, n) {
  if (n.backer !== undefined) return n.backer;
  n.backer = null;
  if (!(n.men || /두목|채주|우두머리|관주|대주|호위대장/.test(n.role || '')) || P.R() > 0.3) return null;
  const dirty = n.t === '사' || n.t === '마' || /산적|흑도|왈패|수적|마적|녹림|채주/.test(n.role || '');
  if (dirty) { const pb = placeBacker(P); if (pb) { n.backer = pb; n.backerKnown = P.R() < 0.35 || (P.knownBackers || []).includes(pb); return pb; } }
  const pool = G.FACTIONS.filter(f => factionAlive(P, f.id) && (f.prestige || 0) >= 1 && (dirty ? (f.t === '사' || f.lad === 'info' || f.lad === 'bandit' || f.t === '관') : (f.t === '정' || f.t === '중' || f.t === '관')));
  const b = pool.length ? pk(P, pool) : null;
  if (b) { n.backer = b.id; n.backerKnown = P.R() < 0.35 || (P.knownBackers || []).includes(b.id); }
  return n.backer;
}
function backerText(P, n) { const b = backerFor(P, n); if (b && n.backerKnown) n.backerShown = true; return b && n.backerKnown ? ` 뒤에 ${facDef(b).n}${J(facDef(b).n, '이가').slice(-1)} 있다는 것은 다 아는 이야기다.` : ''; }
function afterBeatBacked(P, n) {
  const b = backerFor(P, n); if (!b) return;
  const f = facDef(b); if (!f || (P.member && (P.member.fid === b))) return;
  repAdd(P, b, -15);
  if (P.R() < 0.45) (P.threats = P.threats || []).push({ fid: b, y: P.year + 1 + Math.floor(P.R() * 3), who: n.name });
  // 배후는 서술이 알려 주지 않는다(2026-12-02). 싸우기 전부터 알던 것이 아니면, 이긴 뒤 무릎 꿇린 자를 심문하거나 쓰러진 자의 품을 뒤져서 알아낸다.
  // 아무것도 못 찾으면 모른 채로 지나가고, 보복이 오는 날에야 누가 뒤에 있었는지 알게 된다
  const mark = f.lad === 'bandit' ? `${f.n}의 표식을 새긴 철패` : f.lad === 'info' ? '암호처럼 적힌 쪽지 한 장' : f.t === '관' ? '관인이 찍힌 통행증' : f.t === '사' || f.t === '마' ? '핏빛 인장이 찍힌 서찰' : `${f.n}의 문장이 수놓인 추천서`;
  if (n.backerKnown && (n.backerShown || n.intel)) { say(P, `${J(n.name, '이가')} ${f.n}의 줄을 탄 자라는 것은 싸우기 전부터 알았다. 이제 ${f.n}${J(f.n, '이가').slice(-1)} 나를 기억할 것이다.`, 'ng'); return; }
  n.backerKnown = false;
  const alive = n.alive !== false, sharp = check(P, '수읽기', 50).ok;
  // 독단(docs/무협-클리셰-사전.md 1-5): 마교·혈교·살수 조직원은 붙잡히면 어금니의 독단을 깨문다. 막아야 신문이 열린다
  const sworn = !/낭인/.test(n.role || '') && (f.t === '마' || ['demon', 'shadow'].includes(f.lad) || /살수|자객|세작|첩자/.test(n.role || ''));
  if (alive && sworn) {
    const fast = P.realm > (n.realm || 0) || check(P, '반응', 55).ok;
    if (!fast) {
      const tat = P.R() < 0.5;
      say(P, [`무릎 꿇린 ${n.men ? '자' : n.name}의 턱에 힘이 들어갔다.`, '손을 뻗었을 때는 늦었다. 입가로 검은 피가 흘렀다. 웃는 얼굴로 숨이 끊겼다.',
        tat ? `옷깃을 젖히자 가슴에 문신이 있었다. 전에 ${f.n}의 무리에게서 본 적 있는 무늬였다.` : '몸에서는 아무것도 나오지 않았다. 독단을 박았던 어금니 자리만 비어 있었다.'].join(' '), 'ng');
      if (tat) { n.backerKnown = true; (P.knownBackers = P.knownBackers || []).includes(b) || P.knownBackers.push(b); }
      return;
    }
    say(P, `${J(n.name, '이가')} 턱을 다무는 순간 손날로 턱을 쳤다. 피와 함께 검은 환약 하나가 굴러 나왔다. 어금니 속에 박아 둔 독단이었다.`, 'act');
  }
  if (alive && (sworn || P.R() < 0.55)) {
    n.backerKnown = true;
    say(P, [`무릎 꿇린 ${n.men ? '졸개 하나' : n.name}의 멱살을 잡았다.`, sharp ? '눈이 자꾸 북쪽 길을 흘끔거렸다. 누군가 오기를 기다리는 눈이었다.' : '처음에는 입을 다물었다.',
      `"${f.n}… ${f.n}에 줄을 대고 있소. 우릴 건드렸으니 당신도 무사하지 못할 거요."`, P.align <= -20 ? '손목을 한 번 더 꺾자 그 줄이 누구인지도 털어놓았다.' : '더 묻지 않고 놓아주었다. 등 뒤로 그가 달아나는 발소리가 들렸다.'].join(' '), 'ng');
  } else if (P.R() < (sharp ? 0.6 : 0.3)) {
    n.backerKnown = true;
    say(P, [`쓰러진 ${n.name}의 품을 뒤졌다.`, `${mark}${J(mark, '이가').slice(-1)} 나왔다.`, `${n.name} 같은 자가 지닐 물건이 아니었다. 뒤에 누가 있는지 알 것 같았다.`].join(' '), 'ng');
  }
  if (n.backerKnown) (P.knownBackers = P.knownBackers || []).includes(b) || P.knownBackers.push(b);
  // 본거지(2026-12-02, H6): 산채·흑도 패거리면 소굴 자리까지 캐낸다. 먼저 치면 보복이 오기 전에 끝낼 수 있다
  if (n.backerKnown && (f.lad === 'bandit' || /흑도|방$|회$|채$/.test(f.n)) && (f.prestige || 1) <= 2 && f.t !== '관' && !(P.lairDone || []).includes(b) && !(P.lair && P.lair.fid === b)) {
    P.lair = { fid: b, y: P.year, who: n.name, at: P.place };
    say(P, `소굴은 ${atText(P)}에서 반나절 거리라고 했다. 보복이 오기 전에 먼저 칠 수도 있다.`, 'muted');
  }
}
// 소굴을 친다: 쫓던 끝을 본거지까지 가져간다. 이기면 쌓아 둔 재물을 털고, 갇힌 사람을 풀고, 그쪽 보복은 없던 일이 된다
function lairOffers(P) {
  const L = P.lair; if (!L || P.year - L.y > 2 || P.chain || P.age < 16 || (P.hurt || 0) >= 2) return [];
  const f = facDef(L.fid); if (!f || !factionAlive(P, f.id)) { P.lair = null; return []; }
  return [{ n: `${f.n}의 소굴을 친다`, hint: `${L.who}에게서 캐낸 자리. 이기면 쌓아 둔 재물을 턴다`, go: function* () { yield* raidLair(P, f); } }];
}
function* raidLair(P, f) {
  const L = P.lair; P.lair = null;
  const men = 5 + (f.prestige || 1) * 5;
  const g = foeGroup(P, `${f.n}의 소굴 두목`, [Math.max(0, P.realm - 1), P.realm + ((f.prestige || 1) >= 2 ? 1 : 0)], men);
  g.leader.org = f.n; g.leader.fid = f.id;
  say(P, `${L.who}에게서 캐낸 대로 ${f.n}의 소굴을 찾아갔다. ${/수로|수채|강/.test(f.n) ? '나루 뒤 창고 세 채가 소굴이다. 밤에도 불이 꺼지지 않는다.' : /마적/.test(f.n) ? '골짜기 안쪽 목책 너머로 연기가 오른다. 말 울음소리가 들린다.' : /채$|녹림|산/.test(f.n) ? '버려진 산신각을 고쳐 쓴 곳이다. 담 위에 망보는 졸개 둘이 졸고 있다.' : '뒷골목 도박장 지하가 소굴이다. 입구를 지키는 덩치 둘이 있다.'} 안에는 ${menWord(men)}이 있다.`, 'act');
  const many = (P.men || 0) + (P.force ? P.force.men : 0) > 0;
  if (!many) say(P, `망보던 졸개를 쓰러뜨리자 안이 소란해졌다. ${J(g.leader.name, '이가')} 졸개들을 물리고 앞으로 나섰다. "혼자 왔으면 혼자 상대해 주마."`, 'act');
  const r = many ? yield* groupFight(P, g) : yield* fight(P, g.leader, { lethal: true });
  if (!P.alive) return;
  if (!r.win) { say(P, `소굴을 뚫지 못하고 물러났다. ${f.n}도 이제 내가 온다는 것을 안다.`, 'ng'); (P.threats = P.threats || []).push({ fid: f.id, y: P.year + 1, who: L.who }); return; }
  P.threats = (P.threats || []).filter(t => t.fid !== f.id);
  (P.lairDone = P.lairDone || []).push(f.id); P.lair = null;
  repAdd(P, f.id, -20);
  const coin = Math.round((40 + (f.prestige || 1) * 120) * (0.6 + P.R() * 0.8));
  P.wealth += coin;
  const freed = P.R() < 0.5;
  say(P, `소굴 안쪽 궤짝에서 ${money(coin)}이 나왔다.${freed ? ' 창고 구석에 묶여 있던 장사치 셋을 풀어 주었다. 몸값을 받아 내려고 붙잡아 둔 사람들이었다.' : ''} ${f.n}의 보복을 걱정할 일은 당분간 없다.`, 'ok');
  addFame(P, freed ? 120 : 60); if (freed) P.align = clamp(P.align + 3, -100, 100);
  addAch(P, '소굴을 치다');
}
function* threatYear(P) {
  const due = (P.threats || []).filter(t => t.y <= P.year); if (!due.length) return;
  P.threats = P.threats.filter(t => t.y > P.year);
  for (const t of due.slice(0, 1)) {
    const f = facDef(t.fid); if (!f || !factionAlive(P, f.id)) continue;
    if (P.force && (P.force.allies || []).length && P.R() < 0.3 * P.force.allies.length) { say(P, `${J(f.n, '이가')} 보복을 벼르다가 동맹들의 눈치를 보고 물러났다.`, 'muted'); continue; }
    const g = foeGroup(P, `${f.n}의 보복대장`, [Math.max(1, P.realm - 1), Math.min(6, P.realm + 1)], 6 + (f.prestige || 1) * 6);
    g.leader.org = f.n; g.leader.fid = f.id;
    const btxt = `${t.who}의 일로 ${f.n}에서 사람을 보냈다. ${menWord(g.men)}이 문 앞에 섰다.`;
    if (LIFE.ACT && LIFE.ACT.def('px_threat')) { yield* LIFE.ACT.run(P, { id: 'px_threat', n: '뒷배의 보복', arg: { f, g, t } }, P.month); continue; } // 보복하러 온 쪽의 속·나에게서 나오는 선택지(data/act_threat.js, 2026-12-20)
    const ch = yield { ask: '뒷배의 보복', text: btxt, month: P.month, options: [['맞서 싸운다', '무리 싸움'], ['배상금을 낸다', `${money(100 + (f.prestige || 1) * 100)}`], ['자리를 피한다', '다른 고을로 떠난다']] };
    say(P, btxt, 'act'); say(P, `▸ ${['맞서 싸운다', '배상금을 낸다', '자리를 피한다'][ch] || '자리를 피한다'}`, 'pick');
    if (ch === 0) { const r = (P.men || 0) + (P.force ? P.force.men : 0) > 0 ? yield* groupFight(P, g) : yield* fight(P, g.leader, { lethal: true }); if (r.win) { addFame(P, 150); say(P, `${f.n}의 보복을 물리쳤다.`, 'ok'); addAch(P, '뒷배를 꺾다'); } }
    else if (ch === 1) { const c = 100 + (f.prestige || 1) * 100; P.wealth = Math.max(0, P.wealth - c); repAdd(P, f.id, 10); say(P, `${money(c)}을 물어 주고 일을 덮었다.`, 'muted'); addAch(P, '배상금'); }
    else { relocate(P, nearPlace(P, 140)); say(P, `${J(atText(P), '으로')} 몸을 피했다.`, 'muted'); }
  }
}

// ---------- 투자(9-49): 돈을 맡기면 몇 해 뒤 불어나거나 날아간다 ----------
const INVEST = [
  { n: '서역 대상단에 돈을 댄다', yrs: [2, 4], risk: 0.35, mul: [2, 3.5], war: 1 },
  { n: '표국 지분을 산다', yrs: [2, 3], risk: 0.2, mul: [1.4, 2], bandit: 1 },
  { n: '객잔을 하나 사들인다', yrs: [3, 5], risk: 0.15, mul: [1.4, 2.2] },
  { n: '광산에 돈을 묻는다', yrs: [3, 6], risk: 0.45, mul: [2.5, 5] },
  { n: '염전 지분을 산다', yrs: [2, 4], risk: 0.25, mul: [1.6, 2.6], official: 1 },
  { n: '전장에 돈을 맡겨 이자를 받는다', yrs: [3, 3], risk: 0.06, mul: [1.25, 1.35] },
  { n: '조선소에 배 한 척 값을 댄다', yrs: [2, 4], risk: 0.3, mul: [1.8, 3] },
];
function investOffers(P) {
  if (P.age < 18 || P.wealth < 200 || (P.invests || []).length >= 2 || P.year - (P.investY || -9) < 4 || P.R() < 0.75) return [];
  const friend = relPeople(P, ['벗', '의형제']).find(b => b.bond >= 40 && P.R() < 0.4);
  const x = friend ? { n: `${friend.name}의 장사에 돈을 댄다`, yrs: [2, 4], risk: 0.3, mul: [1.6, 2.8], friend } : pk(P, INVEST);
  const amt = Math.round(P.wealth * (0.2 + P.R() * 0.3) / 10) * 10;
  return [{ n: x.n, hint: `${money(amt)}, ${nativeN(x.yrs[0])}에서 ${nativeN(x.yrs[1])} 해. 잘되면 ${x.mul[1] >= 3 ? '몇 곱절로' : x.mul[1] >= 2 ? '곱절 남짓으로' : '조금 더'} 불어나고, 망하면 날린다` /* 선택지 설명에도 숫자를 쓰지 않는다(AGENTS.md) */, go: function* () {
    P.investY = P.year; P.wealth -= amt;
    const yrs = x.yrs[0] + Math.floor(P.R() * (x.yrs[1] - x.yrs[0] + 1));
    (P.invests = P.invests || []).push({ n: x.n, amt, due: P.year + yrs, risk: x.risk, mul: x.mul, war: x.war, bandit: x.bandit, friend: x.friend && x.friend.id });
    say(P, `${money(amt)}을 맡겼다 — ${x.n}. ${yrs}년 뒤에 결판이 난다.`, 'act', P.month);
  } }];
}
function investYear(P) {
  for (const v of (P.invests || []).filter(v => v.due <= P.year)) {
    let risk = v.risk * (P.career === 'merchant' ? 0.75 : 1) * (hasTrait(P, '행운아') ? 0.7 : 1) * (hasTrait(P, '불운') ? 1.4 : 1);
    if (P.era && P.era.dz) risk += (v.war ? P.era.dz.war * 0.3 : 0) + (v.bandit ? P.era.dz.bandit * 0.3 : 0);
    const fr = v.friend && P.bonds.find(b => b.id === v.friend);
    if (P.R() < risk) {
      const back = P.R() < 0.4 ? Math.round(v.amt * 0.3) : 0; P.wealth += back;
      say(P, `${v.n} — 일이 틀어졌다. ${back ? `${money(back)}만 건졌다.` : '한 푼도 건지지 못했다.'}`, 'ng');
      if (fr) fr.bond -= 15;
      P.cnt = P.cnt || {}; P.cnt.투자실패 = (P.cnt.투자실패 || 0) + 1;
    } else {
      const got = Math.round(v.amt * (v.mul[0] + P.R() * (v.mul[1] - v.mul[0]))); P.wealth += got;
      say(P, `${v.n} — 잘되었다. ${money(v.amt)}이 ${money(got)}이 되어 돌아왔다.`, 'ok');
      if (fr) fr.bond += 15;
      P.cnt = P.cnt || {}; P.cnt.투자성공 = (P.cnt.투자성공 || 0) + 1; if (P.cnt.투자성공 >= 3) addAch(P, '투자의 귀재');
    }
  }
  P.invests = (P.invests || []).filter(v => v.due > P.year);
}

// ---------- 동맹·연맹 제의(9-50): 세력이 있으면 이웃이 손을 내민다 ----------
function allianceOffers(P) {
  const f = P.force; if (!f || P.year - (f.allyY || f.since) < 5 || (f.allies || []).length >= 4 || P.R() < 0.6) return [];
  f.allies = f.allies || [];
  const good = P.align >= 0, kinds = [];
  const nearF = G.FACTIONS.filter(x => factionAlive(P, x.id) && (x.prestige || 0) <= Math.max(1, (f.tier || 0)) + 1 && (good ? ['정', '중'] : ['사', '중', '암']).includes(x.t) && !f.allies.some(a => a.fid === x.id));
  const other = nearF.length ? pk(P, nearF) : null;
  if (other) kinds.push({ k: '동맹', n: `${other.n}이(가) 동맹을 청한다`, hint: '서로 원군을 보낸다. 부름에 응해야 한다', fid: other.id, name: other.n });
  if ((f.tier || 0) >= 1 && !f.allies.some(a => a.k === '연맹')) { const lg = good ? facDef('league') : ((LIFE.SAPA && LIFE.SAPA.unionDef(P)) || facDef('sado')); const hi = P.realm >= 6 || stageOf(Math.max(P.fame, P.infamy)) >= 3; /* 2026-12-09 사용자: 무림맹이 높은 경지를 꼽준다. 화경 이상·큰 이름이면 분담금 없이 원로의 예로 청한다 */ if (lg && factionAlive(P, lg.id)) kinds.push({ k: '연맹', n: hi ? `${lg.n}에서 원로의 예로 맞겠다며 연맹을 청한다` : `${lg.n}에서 연맹에 들라 한다`, hint: hi ? '분담금 없이 맹의 원로 대우. 큰일에 이름을 빌려준다' : '큰 연맹의 비호. 해마다 분담금, 연맹의 전쟁에 사람을 보낸다', fid: lg.id, name: lg.n, honored: hi }); }
  if (other && !(P.spouse && P.spouse.alive !== false) && P.age <= 40) kinds.push({ k: '혼인', n: `${other.n}이(가) 혼인으로 맺자고 한다`, hint: '그 집 사람과 혼인하고 동맹이 된다', fid: other.id, name: other.n });
  if (other) kinds.push({ k: '불가침', n: `${other.n}이(가) 서로 건드리지 말자 한다`, hint: '싸우지 않기로 한다. 부름은 없다', fid: other.id, name: other.n });
  if (!kinds.length) return [];
  const x = pk(P, kinds);
  return [{ n: x.n.replace(/이\(가\)/, J(x.name, '이가').slice(x.name.length)), hint: x.hint, go: function* () {
    f.allyY = P.year;
    f.allies.push({ k: x.k, fid: x.fid, n: x.name, y: P.year, honored: !!x.honored });
    repAdd(P, x.fid, 20);
    if (x.k === '혼인') { const sp = makeNpc(P, P.sex === 'm' ? '그 집 규수' : '그 집 공자', [-2, 0]); sp.org = x.name; meet(P, sp, '배우자'); sp.bond = 20; say(P, `${x.name}의 ${J(sp.name, '과와')} 혼례를 올렸다. 두 세력이 사돈이 되었다.`, 'big', P.month); }
    else say(P, `${J(x.name, '과와')} ${{ 동맹: '동맹을 맺었다', 연맹: '연맹에 들었다', 불가침: '서로 건드리지 않기로 했다' }[x.k]}.`, 'big', P.month);
    addAch(P, x.k === '연맹' ? '연맹에 들다' : '동맹');
  } }];
}
// 동맹의 원군과 부름
function allyHelp(P) { const f = P.force; if (!f || !f.allies) return 0; return f.allies.filter(a => a.k !== '불가침' && factionAlive(P, a.fid)).reduce((s, a) => s + (a.k === '연맹' ? 15 : 8), 0); }
function* allyYear(P) {
  const f = P.force; if (!f || !(f.allies || []).length) return;
  for (const a of f.allies.filter(a => a.k === '연맹' && !a.honored)) { const fee = Math.round(f.men * 0.5); f.treasury = Math.max(0, (f.treasury || 0) - fee); }
  const call = f.allies.filter(a => a.k !== '불가침' && factionAlive(P, a.fid));
  if (!call.length || P.R() > 0.2) return;
  const a = pk(P, call);
  const ch = yield { ask: '동맹의 부름', text: `${a.n}에서 사람이 왔다. 적이 쳐들어왔으니 원군을 보내 달라고.`, month: P.month, options: [['사람을 이끌고 간다', '무리 싸움'], ['사람만 보낸다', '머릿수가 줄 수 있다'], ['못 들은 척한다', '동맹이 깨진다']] };
  if (ch === 0) { const g = foeGroup(P, `${a.n}의 적 두목`, [Math.max(1, P.realm - 1), P.realm + 1], 10 + Math.floor(P.R() * 20)); const af = facDef(a.fid) || {}; const r = yield* warRun(P, g, { foe: `${a.n}의 적`, attack: false, home: af.home, cause: '맹약을 지킨다', kind: 'ally', short: true, prestige: 1, cap: Math.round(g.men * 1.1) + 3 }); if (r.win) { repAdd(P, a.fid, 15); addFame(P, 200); } }
  else if (ch === 1) { const lost = Math.round(f.men * (0.03 + P.R() * 0.07)); f.men -= lost; repAdd(P, a.fid, 8); say(P, `${menWord(lost)}이 돌아오지 못했다.`, 'muted', P.month); }
  else { f.allies = f.allies.filter(x => x !== a); repAdd(P, a.fid, -30); say(P, `${J(a.n, '과와')}의 맹약이 깨졌다.`, 'ng', P.month); }
}

// ---------- 장기 과업(9-51): 몇 해에 걸쳐 진행되는 일 ----------
const PROJECTS = {
  decode: { n: '잔결 비급 해독', yrs: 4, ok: P => P.arts.length && P.realm >= 2, step: P => check(P, '이해', 60, P.enl * 4).ok, done: P => { giveArt(P, '상승', null, '여러 해 끝에 해독한 비급으로 익히기 시작했다'); addFame(P, 200); }, lines: ['잔결 비급의 한 쪽을 더 풀었다.', '막힌 구절 앞에서 한 해를 보냈다.', '빠진 장을 다른 무공의 이치로 메웠다.'] },
  manor: { n: '장원을 짓는다', yrs: 3, ok: P => P.wealth >= 800 && P.age >= 25, cost: 250, step: P => true, done: P => { P.biz = (P.biz || 0) + 1; addFame(P, 300); P.flags.manor = 1; addAch(P, '장원의 주인'); }, lines: ['주춧돌을 놓았다.', '기와를 올렸다. 일꾼들이 늘었다.', '담장을 두르고 현판을 걸 날을 받았다.'] },
  revenge: { n: '원수를 쫓는 길', yrs: 5, ok: P => relPeople(P, ['원수']).length && P.realm >= 1, step: P => check(P, '수읽기', 55).ok, done: function* (P) { const f = relPeople(P, ['원수'])[0]; if (!f) return; say(P, `다섯 해를 쫓은 끝에 ${J(f.name, '을를')} 막다른 곳으로 몰았다.`, 'big'); const r = yield* fight(P, f, { lethal: true, pMul: 1.2 }); if (r.win) { f.rels = f.rels.filter(x => x !== '원수'); f.alive = false; addAch(P, '원수를 갚다'); } }, lines: ['원수가 머물던 객잔을 찾았다. 사흘 늦었다.', '원수의 옛 동료를 만나 행방을 들었다.', '원수의 그림자를 쫓아 강을 건넜다.', '원수가 남긴 흔적이 짙어진다.'] },
  pupil: { n: '아이 하나를 길러 낸다', yrs: 8, ok: P => P.realm >= 3 && P.age >= 30 && P.age <= 80, step: P => true, start: P => { const d = makeNpc(P, '거둔 아이', [-9, -9]); d.realm = 0; d.age = 8; d.tal = 0.8 + P.R() * 0.7; meet(P, d, '제자'); d.bond = 40; P.projectPupil = d.id; say(P, `${J(d.name, '을를')} 거두어 직접 기르기로 했다.`, 'bond'); }, each: P => { const d = P.bonds.find(b => b.id === P.projectPupil); if (d && d.alive && d.realm < P.realm - 1 && P.R() < 0.4) { d.realm++; say(P, `기르는 아이 ${J(d.name, '이가')} ${REALMS[d.realm]}에 올랐다.`, 'bond'); } }, done: P => { const d = P.bonds.find(b => b.id === P.projectPupil); if (d && d.alive) { d.realm = Math.max(d.realm, P.realm - 1); d.bond += 30; addFame(P, 500); say(P, `${J(d.name, '이가')} ${REALMS[d.realm]}의 무인으로 자라 큰절을 올렸다.`, 'big'); addAch(P, '청출어람(제자)'); } }, lines: ['아이에게 마보를 세웠다.', '아이가 처음으로 초식을 이어 펼쳤다.', '아이가 열병을 앓아 밤을 새웠다.', '아이가 사형제들과 비무를 했다.'] },
  journey: { n: '천하를 한 바퀴 돈다', yrs: 5, ok: P => P.age >= 18 && P.realm >= 1 && !orgBound(P) && !lairBound(P), step: P => { moveTo(P, nearPlace(P, 300)); return true; }, done: P => { addFame(P, 400); addAch(P, '천하를 돌다'); P.real = Math.min(1000, P.real + 100); }, lines: ['새 고을에 닿았다. 말도 음식도 다르다.', '사막을 건넜다.', '바다를 처음 보았다.', '이름 모를 고수와 하룻밤 술을 나눴다.'] },
  create: { n: '평생의 무공을 짓는다', yrs: 6, ok: P => P.realm >= 4 && P.enl >= 2 && mainArt(P), step: P => check(P, '이해', 65, P.enl * 5).ok, done: P => { const m = mainArt(P); const gi = Math.min(5, gIdx(m.def.g) + 1);
    /* 평생의 무공은 남의 문파 무공을 집어 오는 것이 아니라 내 이름으로 짓는 것이다(2026-12-09 QA: 여섯 해를 바쳐 지었더니 무당파 태극신공이 나왔다) */
    const syl = ['청', '운', '천', '무', '현', '비', '혈', '설', '광', '태', '일', '귀'], nm = (P.epithet ? P.epithet.slice(0, 2) : pk(P, syl) + pk(P, syl)) + (m.def.k === '검' ? '검법' : m.def.k === '도' ? '도법' : m.def.k === '심법' ? '신공' : (/법$/.test(m.def.k) ? m.def.k : m.def.k + '법'));
    if (P.arts.some(x => x.def.n === nm)) { const prev = P.arts.find(x => x.def.n === nm); if (gIdx(prev.def.g) < gi) { prev.def = Object.assign({}, prev.def, { g: GRADES[gi], tech: TECH[gi] }); say(P, `전에 지은 「${nm}」${J(nm, '을를').slice(-1)} 여섯 해를 바쳐 처음부터 다시 다듬었다.`, 'art'); } }
    else { learn(P, Object.assign({}, m.def, { n: nm, g: GRADES[gi], f: 'own', o: 'own', nx: null, uq: null, tech: TECH[gi], from: [m.def.n] }), `「${m.def.n}」을 뿌리로 여섯 해를 바쳐 지었다`); P.created = (P.created || []).concat(nm); P.events.push(`${P.age}세에 「${nm}」${J(nm, '을를').slice(-1)} 창안했다`); }
    addAch(P, '무공 창안'); addFame(P, 5000); }, lines: ['초식의 뼈대를 세웠다.', '심법과 초식이 서로 어긋나 처음부터 다시 했다.', '꿈에서 마지막 초식을 보았다.', '제자에게 시연하며 고쳤다.'] },
};
// ---------- 대가의 일(2026-12-09 사용자: 「왜 현경인데 이딴거밖에 안 뜨는거야」) ----------
// 화경·현경에게 30냥짜리 수소문과 비급 사기 대신, 그 경지와 나이에 걸맞은 일을 세상의 형편(살아 있는 제자·원수·내 세력·경지의 문턱)에서 꺼낸다.
// 장르 공통 구조: 진전 제자, 가르침을 청하러 온 후기지수(기연은 쉽게 주지 않는다), 동배 고수와의 묵은 원한, 자연지도를 붙드는 폐관, 뒷일 정리, 미복잠행.
function masterOffers(P) {
  if (P.realm < 5 || P.age < 40 || (P.hurt || 0) >= 2 || P.captivity || P.jail) return []; // 초절정은 제자·후기지수·원한·뒷일까지, 화경부터 자연지도와 미복잠행
  P.actUsed = P.actUsed || {};
  const out = [], used = k => P.actUsed['ms_' + k] >= P.year - (k === 'guide' ? 7 : k === 'incog' ? 8 : 6);
  const add = (k, n, hint, go) => { if (!used(k)) out.push({ n, hint, go: function* () { P.actUsed['ms_' + k] = P.year; yield* go(); } }); };
  const kids = relPeople(P, ['제자']).filter(b => !b.captive && !b.gone && !b.sentDown && !(b.rels || []).includes('원수'));
  // 진전은 한 사람: 이미 직전제자를 정해 두었으면(society.js 제자 단계) 다시 고르지 않는다(2026-12-09 143세 생: 직전제자가 둘)
  const jin = (P.flags.jinjeon && P.bonds.find(b => b.id === P.flags.jinjeon && b.alive && !b.gone)) || P.bonds.find(b => b.alive !== false && !b.gone && !(b.rels || []).includes('원수') && ((b.ds && b.ds.heir) || b.jinjeon));
  // 1. 진전을 이을 사람
  if (!jin && P.age >= 55 && kids.length) add('heir', '진전을 이을 제자를 고른다', `제자 ${menWord(kids.length)} 가운데 하나에게 평생의 구결을 남긴다`, function* () {
    const best = kids.slice().sort((a, b) => ((b.tal || 1) * 60 + (b.bond || 0) + (b.realm || 0) * 10) - ((a.tal || 1) * 60 + (a.bond || 0) + (a.realm || 0) * 10));
    const opts = best.slice(0, 3).map(b => [`${b.name}에게 남긴다`, `${REALMS[b.realm || 0]}, ${BOND_STAGE(b.bond || 0)}`]).concat([['아직 고르지 않는다', '']]);
    const text = `제자들을 하나씩 떠올렸다. 내 무공을 끝까지 받아 낼 그릇이 누구인지, 받은 뒤에 무엇을 할 사람인지. 진전은 한 사람에게만 간다. 나머지는 서운해할 것이다.`;
    const ch = yield { ask: '진전 제자', text, month: P.month, options: opts };
    say(P, text, 'act'); const b = best[ch]; if (!b || ch >= Math.min(3, best.length)) { say(P, '▸ 아직 고르지 않는다', 'pick', P.month); say(P, '아직은 누구에게도 말하지 않았다. 제자들은 내 눈치를 살폈다.', 'muted', P.month); return; }
    say(P, `▸ ${b.name}에게 남긴다`, 'pick', P.month);
    P.flags.jinjeon = b.id; b.jinjeon = true; b.bond = (b.bond || 0) + 20; if (b.ds) b.ds.heir = true; b.title = b.title || '직전제자';
    say(P, `밤에 ${J(b.name, '을를')} 따로 불렀다. 구결은 입으로만 전했다. 종이에 적지 말라 했다.`, 'act', P.month);
    say(P, `"${b.name}, 오늘부터 네가 내 무공을 잇는다. 받았다고 다 네 것이 되지는 않는다. 평생을 걸어야 네 것이 된다."`, 'bond', P.month);
    const up = (b.realm || 0) < P.realm - 2 && check(P, '이해', 60).ok;
    if (up) { b.realm = (b.realm || 0) + 1; say(P, `${J(b.name, '이가')} 그해 겨울 ${REALMS[b.realm]}의 문턱을 넘었다. 구결 몇 줄이 막힌 데를 틔워 준 것이다.`, 'bond', P.month); }
    for (const o of kids) if (o !== b) o.bond = (o.bond || 0) - 6;
    if (kids.length > 1) say(P, `다른 제자들은 말이 없었다. 몇은 그날부터 연무장에 더 일찍 나왔고, 몇은 눈을 피했다.`, 'cold', P.month);
    P.events.push(`${P.age}세에 ${J(b.name, '을를')} 진전 제자로 삼았다`);
  });
  // 2. 가르침을 청하러 온 젊은이들
  if (P.age >= 50 && stageOf(Math.max(P.fame, P.infamy)) >= 2) add('guide', '가르침을 청하러 온 후기지수들을 만난다', '한 수를 짚어 준다. 기연을 쥐여 주지는 않는다', function* () {
    const evil = sideOf(P) !== '정';
    const ys = [0, 1, 2].map(() => makeNpc(P, evil ? '이름을 얻으려는 젊은 무인' : '가르침을 청하는 후기지수', [-4, -3]));
    const text = `${evil ? '무서운 이름을 듣고도' : '이름을 듣고'} 젊은 무인 셋이 찾아와 사흘째 문 앞에 꿇어앉았다. ${ys[0].name}의 손에는 굳은살이 박였고, ${ys[1].name}의 눈은 조급했고, ${ys[2].name}${J(ys[2].name, '은는').slice(-1)} 말이 없었다.`;
    const ch = yield { ask: '가르침을 청하는 젊은이', text, month: P.month, options: [['한 사람씩 불러 한 수씩 받아 준다', '짧게 손을 섞고 허점 하나만 짚는다'], [`말 없는 ${ys[2].name}에게만 한마디를 남긴다`, '나머지는 돌려보낸다'], ['모두 돌려보낸다', '길은 제 발로 찾는 것이다']] };
    say(P, text, 'act'); say(P, `▸ ${['한 사람씩 불러 한 수씩 받아 준다', `말 없는 ${ys[2].name}에게만 한마디를 남긴다`, '모두 돌려보낸다'][ch] || '모두 돌려보낸다'}`, 'pick', P.month);
    if (ch === 0) { for (const y of ys) { meet(P, y, '아는 사람'); y.bond = 15; } addFame(P, 2000, evil ? 'infamy' : 'fame'); say(P, `셋과 한 번씩 손을 섞었다. 셋 다 한 합을 넘기지 못했다. ${ys[1].name}에게는 "칼이 마음보다 앞선다"고만 했다. ${J(ys[1].name, '이가')} 얼굴을 붉혔다.`, 'ok', P.month); /* 2026-12-15 사용자: 지도비무를 해 주는 판. 조급한 하나만 남겨 몇 합 더 받아 준다(v2/combat 지도 판) */ say(P, `${J(ys[1].name, '을를')} 남겨 몇 합 더 받아 주기로 했다.`, 'act', P.month); yield* fight(P, ys[1], { spar: true, teach: true, noGap: true, title: '지도비무' }); if (!P.alive) return; say(P, '한마디로 경지가 오르지는 않는다. 그 말을 붙들고 몇 해를 보낼지는 저들의 몫이다.', 'muted', P.month); }
    else if (ch === 1) { const y = ys[2]; meet(P, y, '아는 사람'); y.bond = 30; say(P, pk(P, [`${J(y.name, '을를')} 불러 마당의 돌 하나를 가리켰다. "저 돌이 왜 거기 있는지 알 때까지 칼을 뽑지 마라." ${J(y.name, '이가')} 고개를 숙이고 물러갔다.`, `${J(y.name, '을를')} 불러 찻잔을 건넸다. 찻물이 넘치기 직전에 멈췄다. "네 칼은 늘 한 방울 더 붓는다." ${J(y.name, '이가')} 한참 잔을 들여다보다 절을 했다.`, `${J(y.name, '을를')} 불러 칼을 뽑아 보라 했다. 뽑기도 전에 손목을 짚었다. "뽑는 손이 먼저 생각을 들킨다. 열 해쯤 걸릴 게다." ${J(y.name, '이가')} 말없이 물러갔다.`]) + ' 남은 둘은 분한 얼굴로 산을 내려갔다.', 'bond', P.month); }
    else say(P, '문을 열지 않았다. 나흘째 아침, 문 앞이 비어 있었다. 하나는 끝까지 남았다가 해 질 무렵 떠났다고 한다.', 'muted', P.month);
  });
  // 3. 동배 고수와의 묵은 원한
  const peer = relPeople(P, ['원수']).filter(b => !b.captive && (b.realm || 0) >= P.realm - 1).sort((a, b) => (b.realm || 0) - (a.realm || 0))[0];
  if (peer && P.age <= 110) add('grudge', `묵은 원수 ${peer.name}에게 생사결을 청한다`, `${REALMS[peer.realm || 0]}. 한쪽은 돌아오지 못한다`, function* () {
    say(P, `${peer.name}에게 서신 한 장을 보냈다. 날짜와 산 이름만 적었다. 답이 왔다. "가겠다."`, 'act', P.month);
    const r = yield* fightAsk(P, peer, '묵은 원한의 끝', { lethal: true });
    if (!P.alive) return;
    if (r && r.win) { peer.rels = peer.rels.filter(x => x !== '원수'); addFame(P, 20000); say(P, `여러 해 묵은 원한이 그 산마루에서 끝났다. 내려오는 길이 생각보다 길었다.`, 'big', P.month); P.events.push(`${P.age}세에 묵은 원수 ${J(peer.name, '과와')}의 일을 끝냈다`); }
  });
  // 4. 다음 경지: 자연지도를 붙드는 폐관
  if (P.realm >= 6 && P.plan !== '폐관' && P.realm <= 7 && !(P.flags.natSealY > P.year - 8)) add('nature', P.realm >= 7 ? '생사경의 문턱을 더듬으러 문을 닫는다' : '자연지도를 붙들러 문을 닫는다', '세 해 폐관. 그동안 바깥일은 문하가 맡는다', function* () {
    P.flags.natSealY = P.year;
    say(P, P.realm >= 7 ? '손에 쥔 것은 다 쥐었다. 남은 것은 쥐는 손을 놓는 일이다. 석실을 치우게 했다.' : '초식을 잊어야 보인다는 말을 이제야 알 것 같았다. 석실을 치우게 했다.', 'act', P.month);
    if (relPeople(P, ['제자', '수하']).length || P.force) say(P, '문하를 불러 세 해 동안 문을 두드리지 말라 일렀다. 산문이 무너질 일이 아니면.', 'act', P.month);
    P.plan = '폐관'; P.flags.planUntil = P.year + 3; P.flags.planCtx = 'master';
    say(P, '앞으로 세 해, 문을 닫아걸고 폐관에 들었다.', 'path', P.month);
  });
  // 5. 뒷일 정리
  if (P.age >= 80 && !(P.flags.willY > P.year - 15) && (kids.length || P.force || relPeople(P, ['자식', '아들', '딸']).length)) add('will', '뒷일을 정리한다', '내가 없을 때를 미리 정해 둔다', function* () {
    P.flags.willY = P.year;
    const heir = jin || kids.slice().sort((a, b) => (b.realm || 0) - (a.realm || 0))[0];
    say(P, `${P.force ? `${P.force.name}의 장부와 자리를 하나씩 짚었다. ` : ''}유언을 적었다. ${heir ? `${J(heir.name, '이가')} 먹을 갈았다. 붓을 놓을 때까지 한마디도 하지 않았다.` : '먹은 내가 갈았다.'}`, 'act', P.month);
    if (heir) { heir.bond = (heir.bond || 0) + 10; say(P, `"내가 없거든 싸우지 말고 나눠라. ${P.force ? '자리는 하나뿐이니, 그 자리에 앉는 사람이 가장 많이 내려놓아라.' : '무공은 나눌수록 남는다.'}"`, 'bond', P.month); }
    for (const k of kids) k.bond = (k.bond || 0) + 4;
    P.events.push(`${P.age}세에 뒷일을 정리해 두었다`);
  });
  // 6. 미복잠행
  if (P.realm >= 6 && P.age >= 50) add('incog', '이름을 감추고 강호를 둘러본다', '몇 달, 낡은 옷 한 벌로', function* () {
    const at = placeLabel(nearPlace(P, 260)) || '이웃 고을';
    const s = sideOf(P), rumor = stageOf(Math.max(P.fame, P.infamy)) >= 3;
    say(P, `낡은 옷을 걸치고 ${J(at, '으로')} 내려갔다. 아무도 나를 알아보지 못했다.`, 'act', P.month);
    if (rumor) say(P, pk(P, [`객잔 구석에서 젊은 무인들이 내 이야기를 하고 있었다. 반은 틀렸고, 반은 내가 잊은 일이었다.`, `찻집 이야기꾼이 내 이름을 넣어 이야기를 지어 팔고 있었다. 이야기 속 나는 키가 아홉 자였다.`]), 'muted', P.month);
    if (s === '정') { say(P, '장터에서 왈패 셋이 노점을 뒤엎고 있었다. 지나가며 젓가락 하나를 튕겼다. 셋이 한꺼번에 주저앉았다. 누가 그랬는지는 아무도 몰랐다.', 'ok', P.month); P.align = Math.min(100, (P.align || 0) + 2); }
    else if (s === '마') say(P, '고을 사람들은 교의 이름을 입에 올리지도 않았다. 아이가 울면 어미가 교의 이름으로 달랬다. 그 이름을 그렇게 만든 손이 내 손이다.', 'muted', P.month);
    else say(P, '뒷골목 주막에서 내 이름을 판다는 자를 보았다. 술값을 대신 내 주고 나왔다. 그자는 끝내 내가 누구인지 몰랐다.', 'muted', P.month);
    addFame(P, 500, s === '정' ? 'fame' : 'infamy');
  });
  return out;
}
// 화경 위에서 고르지 않는 잔일: 수소문 몇십 냥, 비급 사기, 가게, 도장 깨기(늘그막에도)
function petty(P, id) { return (P.realm >= 5 && ['manual', 'shop', 'intel'].includes(id)) || ((P.realm >= 6 || P.age >= 75) && id === 'dojo'); }
function projectOffers(P) {
  if (P.project || P.age < 18 || P.year - (P.projectEndY || -9) < 3 || P.R() < 0.8) return [];
  const l = Object.entries(PROJECTS).filter(([k, x]) => x.ok(P) && !(P.projDone || []).includes(k));
  if (!l.length) return [];
  const [k, x] = pk(P, l);
  return [{ n: `여러 해의 일: ${x.n}`, hint: `${x.yrs}년쯤 걸린다${x.cost ? `, 해마다 ${money(x.cost)}` : ''}. 해마다 조금씩 나아간다`, go: function* () {
    P.project = { k, prog: 0, y: P.year, fail: 0 }; if (x.start) x.start(P); if (k === 'journey' && !['강호 유람', '협행·의뢰'].includes(P.plan)) P.plan = '강호 유람';
    say(P, `${x.n}을(를) 시작했다. 몇 해가 걸릴 것이다.`.replace('을(를)', J(x.n, '을를').slice(x.n.length)), 'big', P.month);
  } }];
}
function* projectYear(P) {
  const pj = P.project; if (!pj) return;
  const x = PROJECTS[pj.k]; if (!x) { P.project = null; return; }
  if (x.cost) { if (P.wealth < x.cost) { say(P, `돈이 모자라 ${J(x.n, '이가')} 한 해 멈췄다.`, 'muted'); return; } P.wealth -= x.cost; }
  if (x.each) x.each(P);
  if (pj.k === 'journey' && !['강호 유람', '협행·의뢰'].includes(P.plan) && !(P.flags.roamUntil > P.year)) { pj.idle = (pj.idle || 0) + 1; if (pj.idle >= 3) { P.project = null; P.projectEndY = P.year; say(P, `세 해 동안 길에 오르지 못했다. 「${x.n}」${J(x.n, '은는').slice(x.n.length)} 접었다.`, 'muted'); } return; } // 집에 머문 해에 새 고을에 닿는 모순(2026-12-03 QA)
  if (pj.k === 'journey' && orgBound(P)) { say(P, `「${x.n}」 사문에 묶인 몸이라 올해는 산문을 나서지 못했다.`, 'muted'); return; }
  // 폐관 중에는 사람을 만나야 하는 일(아이 기르기·제자 시연·손님)은 한 해 쉰다. 혼자 하는 대목만 적는다(2026-12-03 QA: 폐관 중에 아이에게 마보를 세웠다)
  const shut = P.plan === '폐관' || P.closed, solo = shut ? x.lines.filter(l => !/제자|사람|손님|찾아|아이|함께|데리고|시연/.test(l)) : x.lines;
  if (shut && (!solo.length || pj.k === 'revenge' || pj.k === 'journey')) return;
  if (x.step(P)) { pj.prog++; say(P, `「${x.n}」 ${pk(P, solo)}${pj.prog === x.yrs - 1 ? ' 이제 끝이 보인다.' : ''}`, 'thread'); }
  else { pj.fail++; say(P, `「${x.n}」 ${['이번 해는 나아간 것이 없다.', '한 해를 붙들었지만 제자리였다.', '실마리가 또 끊겼다.', '이제는 손에 잡히는 것이 없다.'][Math.min(3, pj.fail - 1)]}`, 'muted'); if (pj.fail >= 4) { say(P, `${J(x.n, '을를')} 끝내 접었다.`, 'ng'); P.project = null; return; } }
  if (pj.prog >= x.yrs) { P.project = null; P.projectEndY = P.year; P.projDone = (P.projDone || []).concat(pj.k); say(P, `여러 해에 걸친 「${x.n}」${J(x.n, '을를').slice(String(x.n).length)} 마쳤다.`, 'big'); P.events.push(`${P.age}세에 「${x.n}」${J(x.n, '을를').slice(String(x.n).length)} 마쳤다`); const r = x.done(P); if (r && r.next) yield* r; }
}


// ---------- 화면용 함수(9-56): 지도·이동·소지품·변화량 ----------
// 지도: 모든 지명과 내 위치, 갈 수 있는 곳, 소문·쫓는 일·인연·소속이 있는 곳
LIFE.mapData = function (P) {
  const reach = new Set(P.age < 12 ? [] : placesInRange(P, null, 0).map(([id]) => id)); // 열두 살 전에는 혼자 떠나지 못한다
  const mark = {};
  const add = (id, k, t) => { if (!id || !G.PLACES2[id]) return; (mark[id] = mark[id] || []).push({ k, t }); };
  for (const r of P.rumorQueue || []) add(r.place, '소문', r.kind);
  for (const t of P.threads || []) if (t.place) add(t.place, '쫓는 일', t.kind || t.k);
  for (const b of P.bonds || []) if (b.alive && b.home && b.rels.length) add(b.home, '인연', `${b.name}(${b.rels[0]})`);
  if (P.member) { const f = facDef(P.member.fid); if (f && f.at) add(f.at, '사문', f.n); }
  if (P.force) add(P.force.home, '내 세력', P.force.name);
  add(P.home, '고향', '태어난 곳');
  // 세력 영역(v3 문명식 세계): 고을마다 쥔 세력, 내 소속·내 세력, 세력이 지금 하려는 일, 소문 난 배치물(engine/worldgen.js)
  const w = P.world, own = {}, facs = {}, mine = new Set([P.member && P.member.fid, P.force && P.force.wid].filter(Boolean));
  if (w && w.owner) for (const id in w.owner) { const f = w.F[w.owner[id]]; if (!f || !f.alive || f.bang || !G.PLACES2[id]) continue; own[id] = f.id; if (!facs[f.id]) facs[f.id] = { id: f.id, n: f.n, t: f.t || '중', home: f.home, big: (f.prestige || 1) >= 2, pr: f.prestige || 1, mine: mine.has(f.id), goal: G.WORLDGEN ? G.WORLDGEN.goalText(w, f.id) : null, pacts: G.WORLDGEN ? G.WORLDGEN.pacts(w, f.id).map(x => w.F[x].n) : [], war: f.war && w.F[f.war.with] ? w.F[f.war.with].n : null }; }
  for (const id of mine) if (w && w.F && w.F[id] && w.F[id].alive && !facs[id]) { const f = w.F[id]; facs[id] = { id, n: f.n, t: f.t || '중', home: f.home, big: (f.prestige || 1) >= 2, pr: f.prestige || 1, mine: true, goal: G.WORLDGEN ? G.WORLDGEN.goalText(w, id) : null, pacts: [], war: null }; }
  // 나와의 사이: 내 소속과 맹약이면 벗, 싸우거나 피의 빚·경계 시비가 있으면 적(지도 「내 처지」 보기)
  if (w && w.wg) for (const id in facs) { const F = facs[id]; if (F.mine) { F.rel = 'mine'; continue; }
    const foe = [...mine].some(m => (w.F[m] && w.F[m].war && w.F[m].war.with === id) || (w.F[id] && w.F[id].war && w.F[id].war.with === m) || G.WORLDGEN.liveArcs(w, m).some(a => !a.blind && a.st >= 1 && (a.a === id || a.b === id)));
    const ally = [...mine].some(m => G.WORLDGEN.pacts(w, m).includes(id));
    F.rel = foe ? 'foe' : ally ? 'ally' : 'none'; }
  // 최근 세 해 동안 고을에서 있었던 세상의 일(지도에 작은 표지)
  const recent = w && w.wg ? w.wg.lore.filter(e => e.t && e.place && G.PLACES2[e.place] && e.y >= P.year - 3 && e.y <= P.year).slice(-24) : [];
  const sites = w && w.wg ? w.wg.sites.filter(s => s.state === 'rumor' && G.PLACES2[s.place]).map(s => ({ id: s.id, place: s.place, k: s.k, c: s.c, want: (s.seek || []).map(x => (w.F[x.fid] || {}).n).filter(Boolean) })) : [];
  const arcs = LIFE.WGL ? LIFE.WGL.mapArcs(P) : []; // 살아 있는 갈등(시비 이상): 지도에 다툼 표지
  return { here: P.place, home: P.home, pending: P.pendingTravel || null, range: RANGE_NAME[rangeLevel(P)], year: P.year, facs, sites, arcs, recent, mine: [...mine], hist: w && w.wg && G.WORLDGEN.histYears ? G.WORLDGEN.histYears(w).filter(y => y <= P.year) : [], places: Object.entries(G.PLACES2).map(([id, p]) => ({ id, n: p.n, x: p.x, y: p.y, t: p.t, r: p.r, reach: reach.has(id), mark: mark[id] || null, own: own[id] || null })) };
};
// 지난 판도: 그해 고을 주인(지도의 연대 막대)
// 세력 하나의 지도용 정보(지금 땅이 없거나 사라진 세력도 이름·성향·근거지는 남는다)
LIFE.mapFacInfo = function (P, id) {
  const w = P.world, f = w && w.F && w.F[id]; if (!f) return null;
  const mine = (P.member && P.member.fid === id) || (P.force && P.force.wid === id);
  return { id, n: f.n, t: f.t || '중', home: f.home, big: (f.prestige || 1) >= 2, pr: f.prestige || 1, mine: !!mine, rel: mine ? 'mine' : 'none', goal: f.alive && G.WORLDGEN ? G.WORLDGEN.goalText(w, id) : null, pacts: [], war: null };
};
LIFE.mapOwnersAt = function (P, y) { const w = P.world; return w && G.WORLDGEN && G.WORLDGEN.ownersAt ? G.WORLDGEN.ownersAt(w, y) : null; };
// 이동: 다음 달에 떠난다. 거리만큼 노잣돈이 든다
LIFE.travelCost = function (P, pid) { const a = G.PLACES2[P.place], b = G.PLACES2[pid]; if (!a || !b) return 0; return Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 6); };
LIFE.travelTo = function (P, pid) { if (P.captivity || boundWhy(P)) return false; if (!G.PLACES2[pid] || pid === P.place || P.age < 12) return false; P.pendingTravel = pid; return true; };
function* travelStep(P) {
  const pid = P.pendingTravel; P.pendingTravel = null; if (!pid || !G.PLACES2[pid]) return;
  const cost = LIFE.travelCost(P, pid);
  if (P.wealth < cost) { say(P, `노잣돈 ${money(cost)}이 없어 떠나지 못했다.`, 'muted', P.month); return; }
  P.wealth -= cost; moveTo(P, pid); P.era = eraOf(P);
  say(P, `${J(atText(P), '으로')} 길을 떠났다${cost ? ` (노잣돈 ${money(cost)})` : ''}.`, 'act', P.month);
  for (const x of P.era.local) say(P, x + '.', 'world', P.month);
  addAch(P, '길 떠나기');
}
// 소지품
LIFE.inventory = function (P) {
  const out = [];
  if (P.saga && P.saga.def.id === 'legacy' && P.saga.flags.book && !P.saga.flags.complete) out.push({ k: '비급', n: P.saga.flags.identified ? '풀이가 덜 된 반쪽 비급' : '이름 모를 반쪽 책', d: '기름종이에 싸 둔 잔본. 남은 구결을 찾아야 한다' });
  if (P.weapon) out.push({ k: '병기', n: ['', '명병', '보검', '신병이기'][P.weapon], d: itemSense(P, { k: 'weapon', lv: P.weapon }) });
  for (const b of P.books || []) out.push({ k: '비급', n: b.def.n, d: `해독 ${b.tries}회 · ${(artReq(P, b.def) || ['천천히 읽어 가고 있다']).join(', ')}` });
  for (const t of P.treasures || []) out.push({ k: '보물', n: t, d: '' });
  if (P.pqi > 1) out.push({ k: '남은 기운', n: P.pqi >= 40 ? '아직 녹이지 못한 기운이 넘친다' : P.pqi >= 10 ? '녹이지 못한 기운이 남아 있다' : '녹이지 못한 기운이 조금 남았다', d: '해마다 다스려 내공으로 녹인다' });
  for (const a of P.arts.filter(a => /비급|책|필사본|서고|무덤/.test(a.from || ''))) out.push({ k: '비급', n: a.def.n, d: a.from });
  if (P.biz) out.push({ k: '가게', n: `가게 ${P.biz}곳`, d: '해마다 수입' });
  if (P.flags.manor) out.push({ k: '장원', n: '내 장원', d: '' });
  for (const v of P.invests || []) out.push({ k: '투자', n: v.n, d: `${money(v.amt)} · ${v.due}년에 결판` });
  for (const x of P.pills || []) out.push({ k: '영약', n: x.n ? `「${x.n}」(${pillGN(x.g)})` : `${pillGN(x.g)} 영약`, d: `${x.from}에서 나왔다${pillOver(P.realm, x.g) >= 1 ? ' · 지금 내 그릇에는 세다' : ''}` });
  for (const x of P.dishes || []) out.push({ k: '요리', n: x, d: '이름난 요리' });
  for (const x of P.forged || []) out.push({ k: '벼린 칼', n: x, d: '' });
  return out;
};
// 선택 전후의 변화량
LIFE.snapshot = function (P) { const m = P.member; return { fame: P.fame, infamy: P.infamy, wealth: P.wealth, realm: P.realm, ww: wuwei(P), hurt: P.hurt, poison: P.poison, arts: P.arts.map(a => a.def.n), bonds: P.bonds.map(b => b.id + ':' + b.rels.join(',')), traits: P.traits.map(t => t.n), rank: m ? m.fid + ':' + m.rank : '', men: myMen(P), place: P.place, alive: P.alive, st: Object.fromEntries(Object.keys(P.st).map(k => [k, baseOf(P, k)])), real: P.real, qi: effQi(P) }; };
LIFE.diff = function (P, a) {
  const b = LIFE.snapshot(P), d = [];
  const num = (k, v, unit = '', good = true) => { const x = Math.round(v); if (x) d.push({ k, v: (x > 0 ? '+' : '') + x.toLocaleString() + unit, good: good ? x > 0 : x < 0 }); };
  { const fw = (v, base) => { const r = Math.abs(v) / Math.max(50, base * 0.2); return r >= 1 ? '크게' : r >= 0.3 ? '' : '조금 '; };
    const df = b.fame - a.fame, di = b.infamy - a.infamy;
    if (Math.round(df)) d.push({ k: '명성', v: df > 0 ? `이름이 ${fw(df, a.fame)}알려졌다`.replace('크게알려졌다', '크게 알려졌다') : `이름이 ${fw(df, a.fame)}깎였다`.replace('크게깎였다', '크게 깎였다'), good: df > 0 });
    if (Math.round(di)) d.push({ k: '악명', v: di > 0 ? `손가락질이 ${fw(di, a.infamy)}늘었다`.replace('크게늘었다', '크게 늘었다') : '손가락질이 줄었다', good: di < 0 }); } { const dw = b.wealth - a.wealth; if (Math.abs(dw) >= 0.05) d.push({ k: '재산', v: (dw > 0 ? '+' : '−') + money(Math.abs(dw)), good: dw > 0 }); }
  if (b.realm > a.realm) d.push({ k: '경지', v: REALMS[b.realm], good: true });
  if (b.hurt > a.hurt) d.push({ k: '부상', v: ['', '경상', '중상', '위중'][b.hurt], good: false }); else if (b.hurt < a.hurt) d.push({ k: '부상', v: '나음', good: true });
  if (b.poison && !a.poison) d.push({ k: '중독', v: '독', good: false });
  for (const n of b.arts.filter(x => !a.arts.includes(x))) d.push({ k: '무공', v: n, good: true });
  for (const n of b.traits.filter(x => !a.traits.includes(x))) d.push({ k: '특성', v: n, good: true });
  for (const n of a.traits.filter(x => !b.traits.includes(x))) d.push({ k: '특성 사라짐', v: n, good: false });
  const nb = b.bonds.filter(x => !a.bonds.includes(x));
  for (const x of nb) { const [id, rels] = x.split(':'); const bd = P.bonds.find(y => String(y.id) === id); if (bd && rels) d.push({ k: '인연', v: `${bd.name} · ${rels.split(',').pop()}`, good: !/원수|맞수/.test(rels) }); }
  if (b.rank !== a.rank && P.member) d.push({ k: '직위', v: rankName(P), good: true });
  num('수하', b.men - a.men, '명');
  // 내공·실전·능력치는 숫자 대신 느낌으로
  const feel = (k, v, ref, up, down) => { if (Math.abs(v) < ref * 0.05) return; const r = Math.abs(v) / ref; d.push({ k, v: v > 0 ? (r >= 1 ? up[2] : r >= 0.3 ? up[1] : up[0]) : (r >= 0.3 ? down[1] : down[0]), good: v > 0 }); };
  feel('내공', b.qi - a.qi, Math.max(3, a.qi * 0.2), ['조금 붙었다', '부쩍 늘었다', '몰라보게 깊어졌다'], ['조금 흩어졌다', '크게 상했다']);
  feel('실전', b.real - a.real, Math.max(40, a.real * 0.15), ['손에 조금 익었다', '싸움이 몸에 붙었다', '싸움에 눈이 트였다'], ['감이 무뎌졌다', '감을 크게 잃었다']);
  for (const k of Object.keys(b.st)) if (a.st && b.realm === a.realm && Math.abs(b.st[k] - a.st[k]) >= 0.5) feel(k, b.st[k] - a.st[k], Math.max(6, (a.st[k] || 0) * 0.1), ['조금 나아진 것 같다', '눈에 띄게 나아졌다', '딴사람처럼 좋아졌다'], ['조금 무뎌진 것 같다', '눈에 띄게 떨어졌다']);
  if (b.place !== a.place) d.push({ k: '이동', v: atText(P), good: true });
  if (!b.alive) d.push({ k: '죽음', v: P.cause || '', good: false });
  return d;
};

// ---------- 한 해(달 단위, 10단계 9-1) ----------
const HUNT_HOOKS = ['복수', '설욕적', '배신']; // 처지와 상관없이 찾아오는 인연의 칼
const YEAR_ASK_CAP = 8, YEAR_SIDE = new Set(['life', 'state', 'scope', 'career', 'mask', 'meet', 'match', 'heir', 'incident', 'single', 'fitJob', 'fitBond', 'sect']);
function* year(P) {
  // 어린 날의 기초 단련: 사문이나 스승 밑에서 여섯~열여덟 살에 몸을 다지면 근골이 조금씩 붙는다
  if (P.age >= 6 && P.age <= 18 && (settledIn(P) || (P.teacher && P.teacher.alive)) && P.R() < 0.5) aptUp(P, '근골', 1);
  P.flags.tierUp = false; P.flags.bigWin = false; P.flags.timeUsed = 0;
  card(P);
  if (P.world) yield* worldYear(P);
  if (!P.alive) return;
  const prevEra = P.era; P.era = eraOf(P);
  if (prevEra && prevEra.label !== P.era.label) say(P, `세상의 기운이 바뀌었다: <b>${P.era.label}</b>.`, 'world');
  yield* earlyYear(P);
  bodyNote(P);
  if (P.captivity) { yield* captivityYear(P); if (!P.alive) return; }
  // 23단계: 연계 이야기를 따라가는 동안에는 그 자리의 재난·제안이 끼어들지 않는다(이야기가 끼어드는 일을 따로 고른다)
  const inChain = !!(P.chain && !P.chain.paused);
  // 2026-12-09 사용자(143세 생): 폐관 중인데 자꾸 뭐가 뜬다. 이어지는 폐관 해에는 고을의 난리·투자 제안이 석실 문 안으로 들어오지 않는다
  const sealOn = P.plan === '폐관' && (P.flags.planUntil || 0) > P.year && !P.jail;
  if (!P.captivity && !inChain && !sealOn) { yield* localCrisis(P); if (!P.alive) return; }
  if (!P.captivity && !inChain && !sealOn) { yield* proposalYear(P); if (!P.alive) return; }
  if (!P.captivity) { yield* rescueYear(P); if (!P.alive) return; if (!inChain && !P.jail && !(P.plan === '폐관' && (P.flags.planUntil || 0) > P.year)) { yield* sagaYear(P); if (!P.alive) return; } } /* 이어지는 폐관·옥중에도 다음 장을 기다린다 */ /* 연계 이야기 도중엔 긴 이야기(사가)의 다음 장이 한 해 기다린다(2026-12-08: 용병 전장 한가운데 '다리 밑' 장이 열렸다) */
  autoRest(P);
  fixPlan(P);
  // 열다섯의 성인식(진로)을 먼저 치르고 나서 앞으로 몇 해를 정한다. 그해 'path' 자리는 비운다
  if (P.age === 15 && !P.flags.path && !P.captivity) { yield* pathEvents(P); if (!P.alive) return; P.flags.pathEarly = P.year; }
  yield* commitYear(P); if (!P.alive) return;
  const sch = scheduleOf(P);
  // 폐관(9-20): 생로병사와 세계의 큰일 말고는 사건이 오지 않는다
  // 이어지던 연계 이야기가 있으면 그 이야기를 매듭지은 뒤에 문을 건다(2026-12-08: 폐관 중에 현상금 사냥·비급 쟁탈이 계속 돌았다)
  const closed = P.closed = !!P.captivity || !!P.jail || (P.plan === '폐관' && !!sch.cnt.폐관 && !inChain);
  if (closed && !P.jail) { P.closedYears = (P.closedYears || 0) + 1; if (P.closedYears >= 3) addAch(P, '폐관 수련'); } else P.closedYears = 0;
  // 그해의 큰 일들을 달에 나눠 놓는다
  const plan = {}; const put = (m, f) => { if (!closed && !(P.chain && !P.chain.paused)) (plan[m] = plan[m] || []).push(f); };
  const closedTpl = {}; const put0 = (m, t) => { closedTpl[m] = t; };
  if (P.flags.pathEarly !== P.year) put(1 + Math.floor(P.R() * 12), 'path'); put(1 + Math.floor(P.R() * 12), 'incident');
  const fuOf = {}; if (!closed && !inChain) for (const f of dueFollowUps(P)) { fuOf[f.id] = f; put(1 + Math.floor(P.R() * 12), 'follow:' + f.id); } // 문을 건 해·연계 이야기를 따라가는 해에는 꺼내지 않고 남겨 둔다(열린 해에 온다)
  // 15단계 2-2: 때가 된 인연의 떡밥(보은·설욕·복수·배신·따름)이 찾아온다. 해마다 하나까지
  { const h = (P.hooks || []).find(x => x.due != null && x.due <= P.year && NPC_HOOKS.includes(x.k)); if (h) put(1 + Math.floor(P.R() * 12), h); }
  if (P.age >= 15) { put(1 + Math.floor(P.R() * 12), 'invite'); put(9, 'tourney'); }
  if (P.force && !closed && P.R() < 0.45) put(1 + Math.floor(P.R() * 12), 'fbiz');
  if (LIFE.PP && LIFE.PP.YEARLY.has(P.plan) && (P.plan === '재정립' || P.R() < 0.8)) put(3 + Math.floor(P.R() * 8), 'planAct'); // 재정립·언저리 활동·뻗어나감은 고른 해마다 한 번 장면이 온다
  if (P.age >= 7) put(1 + Math.floor(P.R() * 12), 'single');
  // 20단계: 인연의 첫 후속·다친 몸의 일은 폐관 중엔 쉬고, 사문이 습격당하는 일은 폐관 중에도 온다
  if (LIFE.E) for (let k = LIFE.E.jobRuns(P); k > 0; k--) put(1 + Math.floor(P.R() * 12), 'fitJob');
  if (LIFE.E) { put(1 + Math.floor(P.R() * 12), 'fitBond'); put(1 + Math.floor(P.R() * 12), 'fitWound'); if (!P.captivity && !P.jail) { const a = 1 + Math.floor(P.R() * 12); (plan[a] = plan[a] || []).push('fitFac'); } }
  // 원수의 핏줄·설욕하러 온 자·배신은 문을 건 동안 문밖에서 기다린다(2026-12-09 사용자: 적은 산문 안으로, 폐관한 석실 안으로 들어오지 못한다). 떡밥은 그대로 남아 문을 연 해에 온다
  if (P.age >= 6 && P.R() < (P.age < 15 ? 0.6 : 0.3)) put(1 + Math.floor(P.R() * 12), 'life');
  if (P.age >= 15 && P.R() < 0.15) put(1 + Math.floor(P.R() * 12), 'state');
  if (P.age >= 16) { put(1 + Math.floor(P.R() * 12), 'meet'); put(1 + Math.floor(P.R() * 12), 'match'); }
  if (LIFE.T && P.age >= 6) put(1 + Math.floor(P.R() * 12), 'talent');
  if (LIFE.T && P.age >= 7 && LIFE.T.isHeir(P) && P.R() < 0.55) put(1 + Math.floor(P.R() * 12), 'heir');
  if (LIFE.EG) LIFE.EG.plan(P, put); // 신공의 몰아주기·스승의 전수·장로의 손자(engine/edge.js)
  // 14단계 2-6·2-7: 무대가 넓어지는 사건, 생업의 한 해
  if (P.age >= 16 && (P.realm >= 1 || stageOf(Math.max(P.fame, P.infamy)) >= 1) && P.R() < (P.flags.daehyup && !P.flags.unmasked ? 0.55 : 0.35)) put(1 + Math.floor(P.R() * 12), 'scope');
  // 16단계 2-3: 지킬 얼굴(명성)이 생기면 남몰래 할 수 있는 일이 찾아온다
  if (P.age >= 20 && stageOf(P.fame) >= 1 && P.R() < 0.25) put(1 + Math.floor(P.R() * 12), 'mask');
  if (P.career && P.age >= 14 && P.R() < (sch.cnt.생업 ? 0.8 : 0.35)) put(1 + Math.floor(P.R() * 12), 'career');
  // 산문 안의 사건 칸(data/sectbook.js). 산문 안에 사는 제자에게 해마다 한두 번
  // 소속에 몸담은 사람: 소속 안의 일(사형제·동료와의 수련, 당번, 알력)이 해마다 두세 번 오고, 바깥 무대·생업·가면의 칸은 비운다(2026-12-02)
  if (orgBound(P) && P.age >= 8 && !closed) { const tr = LIFE.TR && LIFE.TR.on(P); /* 수련 중에는 소속 안의 일이 한 해 한 번, 가끔 두 번(2026-12-14) */ put(1 + Math.floor(P.R() * 12), 'sect'); if (!tr || P.R() < 0.3) put(1 + Math.floor(P.R() * 12), 'sect'); if (!tr && P.R() < 0.5) put(1 + Math.floor(P.R() * 12), 'sect'); }
  // 산채·하오문·살문처럼 고용으로 든 사람도 그 소속의 하루가 있다(2026-12-02, Q1). 해마다 한두 번 소속의 일이 돈다(data/orgbook.js)
  else if (P.member && P.member.kind === '고용' && P.age >= 14 && !closed && !P.captivity) { put(1 + Math.floor(P.R() * 12), 'sect'); if (P.R() < 0.4) put(1 + Math.floor(P.R() * 12), 'sect'); }
  if (P.age >= 10 && !closed && !inChain) yield* rumorYear(P); // 연계 이야기를 따라가는 해에는 새 소문을 모으지 않는다
  // 17단계: 특성·나이·소문·요양·가족·관부·병기·옥중 칸
  if (LIFE.D) LIFE.D.plan(P, (m, f) => (plan[m] = plan[m] || []).push(f), closed, sch);
  // 23단계: 연계 이야기 동안에는 다른 사건 칸을 비운다(끼어드는 일은 engine/chain.js가 고른다)
  // ver 2의 큰 사건 장면 칸(d:v2)은 남긴다. 싸움터에서도 원정 장면은 오고(LIFE.V2ONCHAIN), 연계가 한 해 중간에 끝나면 남은 달에 온다(2026-12-13 시뮬: 4월에 전쟁 연계가 끝났는데 그해 화염산 장면이 칸이 없어 버려졌다)
  // 사문에서 배우는 해(engine/sectyear.js): 봄 점검·가을 각·당 심사를 넣고 곁가지 칸은 한 해 하나만 남긴다(2026-12-14 사용자: 이벤트 여러 개 받기 같다)
  if (!inChain && !closed && LIFE.SY && LIFE.SY.plan(P, put)) LIFE.SY.prune(P, plan, YEAR_SIDE);
  if (inChain) for (const k of Object.keys(plan)) { plan[k] = plan[k].filter(f => f === 'd:v2'); if (!plan[k].length) delete plan[k]; }
  if (closed && P.R() < 0.12) { const t = LIFE.TPL.find(x => x.id === 'st_deviation'); if (t && tplOk(P, t)) put0(1 + Math.floor(P.R() * 12), t); }
  const lv = rangeLevel(P);
  const dz = P.era.dz, mulF = mulOf(P, 'eventRate') * Math.pow(1.15, Math.max(stageOf(P.fame), stageOf(P.infamy))) * Math.pow(1.1, Math.max(0, P.realm - 1)) * (hasTrait(P, '행운아') || hasTrait(P, '불운') ? 1.2 : 1) * (1 + 0.4 * Math.max(dz.bandit, dz.demon, dz.war));
  const months = []; for (const a of sch.list) for (let k = 0; k < 3; k++) months.push(a);
  const n12 = months.length / 12;
  let got = 0;
  const away0 = () => !!(P.chain && !P.chain.paused) || !!P.captivity || !!P.jail;
  // 한 해 중간에 폐관을 골랐으면 남은 달도 문을 건 달이다(2026-12-09: 칠월에 폐관을 고르고도 그해 손님·제안·인연이 이어졌다)
  const shut = () => closed || (P.plan === '폐관' && !P.captivity && !P.jail && !(P.chain && !P.chain.paused));
  const prMo = 2 + Math.floor(P.R() * 9), seatMo = 4 + Math.floor(P.R() * 6); // 피할 수 없는 화(engine/peril.js)와 자리 제안이 오는 달. 그 달이 와야 굴린다
  // 달 시계(2026-12-15 긴 생 열두 편: 한 해 기록의 달이 한 생에 서른~여든 번 거꾸로 갔다). 1월 칸에서 굴리는 한 해 일(마교·광증·재산·인연…)은 저마다 뒤의 달을 정해 그 달의 일로 적는다.
  // 그 일이 뒤의 달에 묻게 되면 그 달까지 세워 두고(park), 그 달이 오면 이어 굴린다. 뒤의 달로 적힌 글도 그 달이 올 때 적는다. 그래서 기록과 물음의 달이 앞으로만 간다
  const later = []; let loopMo = 1; P._sayLater = [];
  const step = (g, v) => { const pm = P._parkMo; P._parkMo = loopMo; try { const r = g.next(v); if ((P.month || 1) < loopMo) P.month = loopMo; if (r.value && typeof r.value === 'object' && r.value.month && r.value.month < loopMo) r.value.month = loopMo; return r; } finally { P._parkMo = pm; } };
  const flushSay = upto => { const q = P._sayLater; if (!q || !q.length) return; P._sayLater = q.filter(x => x.m > upto); const pm = P._parkMo; P._parkMo = 0; const goneM = parkedGone(P, q.filter(x => x.m <= upto)); for (const x of q.filter(x => x.m <= upto && !goneM.has(x.m)).sort((a, b) => a.m - b.m)) { if (x.o) P._optsRec = x.o; say(P, x.t, x.cls, x.m); } P._parkMo = pm; };
  const sit = () => [P.member ? P.member.fid + ':' + P.member.kind : '-', !!P.captivity, !!P.jail, P.chain && !P.chain.paused ? P.chain.id || 1 : 0, P.place, !!P.closed].join('|'); P._sitNow = sit;
  function* park(g, r0) {
    let r = r0 || step(g);
    while (!r.done) {
      if (P.alive && (P.month || 1) > loopMo) { const mo1 = P.month, q = P._sayLater || [], own = q.filter(x => x.m === mo1); P._sayLater = q.filter(x => x.m !== mo1); later.push({ g, q: r.value, mo: mo1, own, sit: sit() }); P.month = loopMo; return; }
      const v = yield r.value; r = step(g, v);
    }
    if (!P.alive) flushSay(99); // 죽음의 글은 미루지 않는다
    else P.month = loopMo;
  }
  for (let mo = 1; mo <= 12; mo++) {
    /* 앞 달의 일이 길게 이어져 기록이 이미 이 달 뒤까지 적혔으면(길을 떠나 시험을 보고 돌아옴), 이 달에 잡아 둔 일은 그 달로 미룬다(2026-12-16 정독: 7월까지 적힌 뒤 5월 일이 나왔다) */
    { const Ls = card(P).lines; let hi = 0; for (let q = Ls.length - 1; q >= 0 && q >= Ls.length - 40; q--) if (Ls[q].m && Ls[q].cls !== 'world' && Ls[q].m > hi) hi = Ls[q].m; if (hi > mo && hi <= 12 && plan[mo] && plan[mo].length) { plan[hi] = (plan[hi] || []).concat(plan[mo]); plan[mo] = []; } }
    loopMo = mo; P.month = mo;
    flushSay(mo);
    for (const pk0 of later.filter(x => x.mo <= mo)) { later.splice(later.indexOf(pk0), 1); if (!P.alive) break; if (pk0.sit !== sit()) { try { pk0.g.return(); } catch (e) {} /* 받아 둔 일이 처지가 바뀌어(폐관·붙잡힘·떠남) 사라질 때 아무 말 없이 지나가지 않는다(2026-12-16 정독: 함께 일하자는 제안을 받아들이고는 그대로 폐관) */ if (pk0.q && pk0.q.ask) say(P, `${P.closed ? '문을 걸기 전에 받아 두었던' : P.captivity || P.jail ? '붙잡히기 전에 받아 두었던' : '하려던'} 「${String(pk0.q.ask).split(' · ')[0]}」${/일$/.test(String(pk0.q.ask).split(' · ')[0]) ? '은' : ' 일은'} 끝내 매듭짓지 못했다.`, 'muted', Math.max(loopMo, pk0.mo)); continue; } P.month = pk0.mo; for (const x of pk0.own) { if (x.o) P._optsRec = x.o; say(P, x.t, x.cls, Math.max(x.m, pk0.mo)); } const v = yield pk0.q; P.month = pk0.mo; yield* park(pk0.g, step(pk0.g, v)); P.month = mo; if (!P.alive) return; flushSay(mo); }
    if (LIFE.V2NEWS) LIFE.V2NEWS(P, mo); // 큰 사건 소식은 그 일이 난 달에 듣는다
    if (mo === prMo && P.alive && LIFE.PR) { yield* LIFE.PR.year(P); P.month = mo; if (!P.alive) return; }
    if (mo === seatMo && P.alive) { yield* seatOffer(P); P.month = mo; if (!P.alive) return; }
    if(LIFE.STA){if(P.pending&&String(P.pending).startsWith('toxicology')){const action=P.pending;P.pending=null;yield* doAction(P,action);if(!P.alive)return;}yield* LIFE.STA.month(P,months[Math.min(months.length-1,Math.floor((mo-1)*n12))]);if(!P.alive)return;}
    // 행동(플레이어가 고른 것)
    // 닥치는 연계 이야기(data/chainbook4.js 누명): 해마다 오월에 한 번 굴린다
    if (mo === 5 && !closed && LIFE.C && G.CHAIN_FORCE4) { const id = G.CHAIN_FORCE4(P, LIFE._in); if (id) LIFE.C.start(P, id); }
    if (mo === 9 && !closed && LIFE.ARC && P.alive) { yield* LIFE.ARC.year(P); if (!P.alive) return; } // 33단계: 결말 시나리오(engine/endarcs.js). 문턱이 찬 단계의 장면을 이 달의 연계 이야기로 띄운다
    if (P.chain && LIFE.C) { yield* LIFE.C.month(P, mo); if (!P.alive) return; }
    if (P.pending && !P.jail && !P.captivity) { const a = P.pending; P.pending = null; yield* doAction(P, a); if (!P.alive) return; } // 갇힌 몸은 골라 둔 일을 하지 못한다(풀려나면 한다)
    else if (P.chain && !P.chain.paused) {}
    // 기회는 넉 달마다(3·7·11월), 이동은 해마다 7월에 한 번 + 다른 달에 가끔 섞인다(9-16, 9-18)
    else if (!shut() && !P.jail && !P.captivity && (mo === 3 || mo === 7 || mo === 11) && !(mo !== 7 && LIFE.TR && LIFE.TR.on(P)) /* 2026-12-14 사용자: 무공을 배우는 동안은 「이번 달 할 일」을 한 해 한 번만 묻고 나머지 달은 수련으로 흐른다 */ && !(mo === 11 && P._askN && P._askN.y === P.year && P._askN.n >= YEAR_ASK_CAP * 1.5) && !(mo === 3 && P.age === 15)) { /* 성인식·앞날을 정하는 해의 봄에는 따로 할 일을 묻지 않는다 */ yield* opportunity(P, mo === 7 && P.R() < 0.5); if (!P.alive) return; }
    if (mo === 2 && !P.captivity && !P.jail && !shut() && (P.threats || []).length) { yield* threatYear(P); if (!P.alive) return; }
    if (mo === 4 && P.unify && !P.captivity && !P.jail) { yield* dreadYear(P); if (!P.alive) return; }
    if (mo === 5 && !P.captivity && !P.jail) { yield* pillStashYear(P); if (!P.alive) return; }
    if (mo === 12 && P.member && (P.hiddenSins || []).length) {
      for (const sn of P.hiddenSins.slice()) if (P.R() < 0.07) {
        P.hiddenSins = P.hiddenSins.filter(x => x !== sn);
        say(P, pk(P, [`${sn.at} 골짜기에서 봄비에 흙이 쓸려 내려가 시신 하나가 드러났다고 한다. 관아가 칼자국을 본떠 문파마다 돌렸다. 그 본이 우리 사문에도 왔다.`, `${J(sn.n, '을를')} 찾는 사람이 사문에 찾아왔다. 마지막으로 본 사람이 나라고 했다.`]), 'ng', 12);
        ruleBreak(P, '살생', `${sn.y}년의 일이 드러났다`, { hid: true }); if (!P.member) break;
      }
    }
    if (mo === 8 && !shut() && LIFE.E && LIFE.E.care) LIFE.E.care(P); /* 문을 건 해에는 동문이 연무장에 남아 주지 못한다(2026-12-16 정독) */
    if (mo === 12 && !shut() && LIFE.E && LIFE.E.elixirDay) { yield* LIFE.E.elixirDay(P); if (!P.alive) return; }
    if (mo === 5 && !shut() && !away0() && P.force) { yield* allyYear(P); if (!P.alive) return; }
    if (mo === 6 && !shut() && !away0() && P.force && LIFE.FR) { yield* LIFE.FR.year(P); if (!P.alive) return; } // 세력의 한 해: 자리의 사람이 맡는 일, 거둠·영입·천재·견제·무림맹·마공(engine/forcerun.js) // 연계 이야기 도중·갇힌 몸에는 동맹의 원군 청이 닿지 않는다
    if (mo === 1) { mortality(P); if (!P.alive) return; if (LIFE.MAD) { yield* park(LIFE.MAD.year(P)); P.month = 1; if (!P.alive) return; } /* 광증·입마·탈마·정파의 눈·독문(engine/madness.js) */ if (LIFE.CULT) { yield* park(LIFE.CULT.year(P)); P.month = 1; if (!P.alive) return; } /* 정마의 형세·마도관·교 안의 파벌·사석대(engine/cult.js) */ /* 피할 수 없는 화(engine/peril.js): 폐관·요양 중에도 온다 */ if (!closed) { yield* park(npcYear(P)); if (P.age >= 8) worldNews(P); } if (!P.alive) return;
      // 16단계: 군소 세력의 흥망, 인물의 사연, 두 얼굴, 경지의 체감
      localYear(P); if (!closed && P.plan !== '폐관' && !(P.chain && !P.chain.paused)) { yield* park(storyYear(P)); if (!P.alive) return; yield* park(shadeYear(P)); if (!P.alive) return; if (LIFE.TI) { yield* park(LIFE.TI.year(P)); if (!P.alive) return; } if (LIFE.SOC) { yield* park(LIFE.SOC.year(P)); if (!P.alive) return; } /* 속죄·신분·제자(engine/society.js) */ if (LIFE.BE) { yield* park(LIFE.BE.year(P)); if (!P.alive) return; } if (LIFE.SECT) { yield* park(LIFE.SECT.year(P)); if (!P.alive) return; } if (LIFE.ORG) { yield* park(LIFE.ORG.year(P)); if (!P.alive) return; } if (LIFE.LOVE) { yield* park(LIFE.LOVE.year(P)); if (!P.alive) return; } if (LIFE.HOUSE) { yield* park(LIFE.HOUSE.year(P)); if (!P.alive) return; } if (LIFE.CIRCLE) { yield* park(LIFE.CIRCLE.year(P)); if (!P.alive) return; } if (LIFE.RP) { yield* park(LIFE.RP.year(P)); if (!P.alive) return; } /* 되풀이되는 사이·먼저 찾아오는 사람·찾아가기(engine/rapport.js) */ if (LIFE.EP) { yield* park(LIFE.EP.year(P)); if (!P.alive) return; } /* 칭호 도전·윗줄이 지어 준 이름(engine/epithet.js) */ if (LIFE.COUNCIL) { yield* park(LIFE.COUNCIL.year(P)); if (!P.alive) return; } /* 남의 문파 장로회(engine/council.js) */ if (LIFE.OFFER) { yield* park(LIFE.OFFER.year(P)); if (!P.alive) return; } /* 뒤에서 오는 제안: 담합·영입·마교의 섭외(engine/offers.js) */ if (LIFE.GR) { yield* park(LIFE.GR.year(P)); if (!P.alive) return; } if (LIFE.ES) { yield* park(LIFE.ES.year(P)); if (!P.alive) return; } /* 하사와 재산(engine/estate.js) */ if (LIFE.BD) { yield* park(LIFE.BD.year(P)); if (!P.alive) return; } /* 거둔 사람·하위 세력·영역·용모의 인연(engine/bound.js) */
        if (LIFE.F) { yield* park(LIFE.F.year(P)); if (!P.alive) return; }
        for (let rr = 2; rr <= P.realm; rr++) if (P.flags['react' + rr] && P.flags['react' + rr] !== true && P.year >= P.flags['react' + rr]) { P.flags['react' + rr] = true; yield* realmReaction(P, rr); if (!P.alive) return; } } }
    if (closedTpl[mo]) { yield* runTpl(P, closedTpl[mo], mo); if (!P.alive) return; }
    const moList = plan[mo] || [];
    for (let fi = 0; fi < moList.length; fi++) {
      const f = moList[fi];
      if (fi > 0) { const Ls = card(P).lines; let hi = 0; for (let q = Ls.length - 1; q >= 0 && q >= Ls.length - 40; q--) if (Ls[q].m && Ls[q].cls !== 'world' && Ls[q].m > hi) hi = Ls[q].m; if (hi > mo && hi <= 12) { plan[hi] = (plan[hi] || []).concat(moList.slice(fi)); break; } } // 앞 일이 다음 달로 넘어갔으면 남은 일은 그 달로
      // 2026-12-08: 한 해 중간에 연계 이야기가 시작되거나 갇히면, 미리 잡아 둔 달의 일이 그 사이로 끼어들었다(용병 전장 한가운데 가게 손님, 옥중에 표행).
      // 찾아오는 칼(복수·설욕·배신)과 사문이 습격당하는 일만 이야기 도중에도 온다. 갇힌 몸에는 옥중의 일만 온다. 미룬 후속은 이듬해로 넘긴다
      { const held = !!(P.captivity || P.jail), onChain = !!(P.chain && !P.chain.paused);
        if (held || onChain) {
          const hostile = (f && typeof f === 'object' && HUNT_HOOKS.includes(f.k)) || f === 'fitFac';
          const pass = held ? (P.jail && f === 'd:jail') : (hostile || (f === 'd:v2' && LIFE.V2ONCHAIN && LIFE.V2ONCHAIN(P))); // 내 땅·내 문파가 겪는 큰 서브 스토리는 싸움터에 나가 있어도 온다(2026-12-13 QA: 빙궁 아래 마을 장면이 전선에 나간 해에 버려졌다)
          if (!pass) { if (typeof f === 'string' && f.startsWith('follow:') && fuOf[f.slice(7)]) P.followUps = (P.followUps || []).concat(fuOf[f.slice(7)]); continue; }
        } }
      if (typeof f === 'string' && YEAR_SIDE.has(f) && P._askN && P._askN.y === P.year && (LIFE.EVX ? LIFE.EVX.slotSkip(P, f, (LIFE.TR && LIFE.TR.cap(P)) || YEAR_ASK_CAP) : P._askN.n >= ((LIFE.TR && LIFE.TR.cap(P)) || YEAR_ASK_CAP))) continue; /* 수련 중에는 곁가지 갈림길을 한 해 세 번까지만(2026-12-14) */ // 이미 고를 일이 많았던 해에는 곁가지 사건을 건너뛴다(피로)
      if (!closed && P.plan === '폐관' && f !== 'path' && !(f === 'd:v2' && LIFE.V2ORDER && LIFE.V2ORDER(P)) && !(typeof f === 'string' && f.startsWith('follow:')) && !(f && typeof f === 'object' && f.k)) continue; // 이어지던 일(후속·인연의 떡밥)은 문을 걸기 전에 마저 치른다 // 한 해 중간에 문을 걸었으면 남은 달의 바깥일은 오지 않는다
      if (f && typeof f === 'object' && f.k) { P.hooks = P.hooks.filter(x => x !== f); yield* hookEvent(P, f, mo); if (!P.alive) return; continue; }
      if (typeof f === 'string' && f.startsWith('follow:')) { const tp = LIFE.TPL.find(x => x.id === f.slice(7)); if (tp && tplOk(P, tp)) yield* runTpl(P, tp, mo); }
      else if (f === 'path') yield* pathEvents(P);
      else if (f === 'incident') yield* incident(P);
      else if (f === 'invite') { yield* invitations(P); if (P.alive) yield* postsYear(P); }
      else if (f === 'fbiz') yield* forceBizYear(P);
      else if (f === 'planAct') yield* LIFE.PP.year(P);
      else if (f === 'tourney') yield* tourneyYear(P);
      else if (f === 'single') yield* singleYear(P);
      else if (f === 'life') { const t = pickTpl(P, '생애'); if (t) yield* runTpl(P, t, mo); }
      else if (f === 'state') { const t = pickTpl(P, '상태'); if (t) yield* runTpl(P, t, mo); }
      else if (f === 'meet') yield* meetSomeone(P);
      else if (f === 'match') yield* matchmaking(P);
      else if (f === 'talent') yield* LIFE.T.events(P, sch.cnt);
      else if (f === 'edge') yield* LIFE.EG.year(P);
      else if (f === 'heir') { const t = pickTpl(P, '명문'); if (t) yield* runTpl(P, t, mo); }
      else if (f === 'scope') { if (orgBound(P)) continue; const t = pickTpl(P, '무대'); if (t) yield* runTpl(P, t, mo); }
      else if (f === 'career') { if (orgBound(P) || !P.career) continue; const t = pickTpl(P, '생업'); if (t) yield* runTpl(P, t, mo); }
      else if (f === 'sect') { const t = pickTpl(P, '문파'); if (t) yield* runTpl(P, t, mo); }
      else if (f === 'mask') { if (orgBound(P)) continue; const t = pickTpl(P, '가면'); if (t) yield* runTpl(P, t, mo); }
      else if (f === 'fitBond') yield* LIFE.E.bondYear(P);
      else if (f === 'fitJob') yield* LIFE.E.jobOnce(P);
      else if (f === 'fitWound') yield* LIFE.E.woundYear(P);
      else if (f === 'fitFac') yield* LIFE.E.factionYear(P);
      else if (typeof f === 'string' && f.startsWith('d:') && LIFE.D) yield* LIFE.D.slot(P, f.slice(2), mo);
      else if (typeof f === 'string' && f.startsWith('sy:') && LIFE.SY) yield* LIFE.SY.slot(P, f.slice(3), mo);
      if (!P.alive) return;
    }
    const away = away0(); // 연계 이야기를 따라가거나 갇힌 동안에는 길 떠남·수소문·소문 쫓기가 기다린다
    if (P.pendingTravel && !away && !shut() && !(LIFE.LOVE && LIFE.LOVE.heavy(P))) { yield* travelStep(P); if (!P.alive) return; } // 배가 부르면 먼 길은 해산 뒤로 미룬다(2026-12-09)
    if (!shut() && !away) { yield* leadStep(P); if (!P.alive) return; }
    // 소문. 붐비는 해의 소문은 미뤄 둔다(아직 살아 있으면 이듬해 같은 달에 닿는다)
    if (P.rumorQueue.length) P.rumorQueue = P.rumorQueue.filter(x => !(x.until < P.year * 12 + mo)); // 철 지난 소문은 버린다
    for (const r of shut() || (P.chain && !P.chain.paused) || (P._askN && P._askN.y === P.year && P._askN.n >= YEAR_ASK_CAP) ? [] : P.rumorQueue.filter(x => x.month === mo)) { P.rumorQueue.splice(P.rumorQueue.indexOf(r), 1); yield* rumorHear(P, r); if (!P.alive) return; }
    // 사슬·소문 쫓기(달마다 조금씩)
    for (const th of shut() || away ? [] : P.threads.slice()) {
      if (th.k.startsWith('소문:')) { if (P.R() < 0.25) { const res = yield* rumorStep(P, th); if (res !== 'go') P.threads.splice(P.threads.indexOf(th), 1); if (!P.alive) return; } }
    }
    if (!shut() && !away && (mo === 6 || mo === 12) && (!LIFE.V3 || LIFE.V3.canGo(P))) { yield* threadYear(P); if (!P.alive) return; }
    recover(P, 1);
    if (P.preg && LIFE.LOVE) { yield* LIFE.LOVE.pregMonth(P, mo); if (!P.alive) return; } // 잉태·해산은 폐관·연계·옥중에도 달마다 흐른다(2026-12-09)
    const busy = shut() || !!(P.chain && !P.chain.paused) || !!P.captivity || !!P.jail; // 23단계: 연계 이야기 동안에는 달의 잔일도 쉰다. 한 해 중간에 갇혀도 마찬가지
    if (P.age >= 16 && !busy) { yield* loveStep(P, sch); if (!P.alive) return; }
    if (P.age >= 8 && !busy) { yield* bondStep(P, sch); if (!P.alive) return; }
    if (P.rpWant && LIFE.RP && !busy && !P.captivity && !P.jail) { yield* LIFE.RP.visitNow(P); if (!P.alive) return; } // 인연 탭에서 고른 「찾아간다」(engine/rapport.js)
    // 달의 칸 사건
    const spilt = (() => { const Ls = card(P).lines; for (let q = Ls.length - 1; q >= 0 && q >= Ls.length - 40; q--) if (Ls[q].m && Ls[q].cls !== 'world' && Ls[q].m > mo) return true; return false; })(); // 이 달의 일이 다음 달까지 이어졌으면 이 달 몫의 일은 더 고르지 않는다
    if (P.age >= 6 && got < 5 && !busy && !spilt) {
      const act = months[Math.floor((mo - 1) * n12) % months.length];
      // 아이 일정의 가족 칸(9~12월)은 거의 비어 가을·겨울 놀이(추수 장, 겨울 땔감)가 한 번도 안 떴다. 아이에게 가족 칸은 동네·집안 일 칸이다
      let [p, src] = P.age < 15 && act === '가족' ? [0.3, '놀이'] : ACT_EV[act] || [0, null];
      if (((P.hurt || 0) >= 2 || (LIFE.LOVE && LIFE.LOVE.heavy(P))) && ['유람', '협행', '의뢰'].includes(src)) src = null; // 배가 부른 몸(다섯 달째부터)도 바깥일을 나서지 않는다(2026-12-09) // 크게 다친 몸은 바깥일을 나서지 않는다(자동 진행은 autoRest가 요양으로 돌리지만 손으로 고른 길은 그대로였다)
      if (src === '생업' && !P.career) src = null; // 생업이 없는 몸에 가게 손님·보호비 사건이 오지 않는다
      if (src && P.R() < p / 3 * mulF) {
        let s = src;
        if (act === '탐색' && P.R() < 0.3) s = '기연';
        if (P.plan === '소속의 일' && ladOf(P) === 'escort' && src === '의뢰') s = '표행';
        const lad = P.member && facDef(P.member.fid).lad;
        if (src === '의뢰' && (lad === 'escort' || P.career === 'merchant' || P.career === 'military') && P.R() < 0.6) s = '표행';
        if (src === '의뢰' && lad === 'bandit' && P.R() < 0.7) s = '약탈';
        if (src === '유람' && P.flags.ronin && P.R() < 0.35) s = '낭인';
        if ((src === '유람' || src === '협행') && lv >= 1 && P.R() < 0.12 * lv) s = '강호';
        if ((src === '유람' || src === '협행' || src === '놀이') && P.R() < 0.04 * Math.min(3, LIFE.T ? LIFE.T.cur(P.apt.기연) : 1)) s = '기연'; // 기연 자질이 실제로 만나는 횟수를 가른다(예전에는 자질 30과 90의 차이가 1.6배뿐)
        if (src === '생업' && P.career && P.R() < 0.6) s = '생업';
        // 큰 기연(engine/fortune.js): 기연 자질이 높을수록, 평범한 기연 대신 여러 단계짜리 큰 기연이 온다
        const big = s === '기연' && LIFE.KY && LIFE.KY.want(P);
        if (big) { got++; yield* LIFE.KY.run(P, mo); if (!P.alive) return; }
        const t = big ? null : pickTpl(P, s) || pickTpl(P, src);
        if (t) { got++; if (src === '협행') P.deeds.협행 = (P.deeds.협행 || 0) + 1; if (s === '표행') P.deeds.표행 = (P.deeds.표행 || 0) + 1; if (s === '약탈') P.deeds.약탈 = (P.deeds.약탈 || 0) + 1; yield* runTpl(P, t, mo); if (!P.alive) return; }
      }
      // 사문을 나온 몸(낭인)에게는 칸과 상관없이 가끔 낭인의 일이 온다: 사람이 붙고, 터가 생기고, 현판을 걸 때(2026-12-03 사용자 요청: 문파를 나와 세우는 이야기)
      if (!busy && P.flags.ronin && !P.member && !P.force && P.realm >= 2 && P.age >= 22 && P.R() < 0.04) { const t = pickTpl(P, '낭인'); if (t) { yield* runTpl(P, t, mo); if (!P.alive) return; } }
      if (!busy && P.force && P.R() < 0.025) { const t = pickTpl(P, '세력'); if (t) { yield* runTpl(P, t, mo); if (!P.alive) return; } }
    }
    yield { tick: 'month' };
  }
  // 12월 결산
  // 유람을 많이 한 해에만 가끔 떠돈 끝에 머무는 곳이 바뀐다(두 해에 한 번 넘지 않게)
  if ((sch.cnt.유람 || 0) >= 2 && P.year - (P.movedY ?? -99) >= 2 && P.R() < 0.3) { const from = P.place; moveTo(P, nearPlace(P, RANGE_DIST[lv] > 200 ? 160 : RANGE_DIST[lv])); if (P.place !== from) say(P, `떠돌다 보니 ${atText(P)}에 머물게 되었다.`, 'muted'); }
  trainYear(P, sch.cnt); if (!P.alive) return;
  if (P._brk) { yield* breakYear(P); if (!P.alive) return; } // 돌파 장면(T24)
  if (LIFE.EG && LIFE.EG.forge) { yield* LIFE.EG.forge(P); if (!P.alive) return; } // 실전이 고친 무공·손버릇(T26)
  if (LIFE.W) LIFE.W.year(P, sch.cnt);
  bookYear(P, sch.cnt);
  acqYear(P, sch);
  if (LIFE.TF) LIFE.TF.year(P); // 성향 기울기·실전 감각·성품·조건부 특성·행운아(engine/traitfx.js)
  if (LIFE.MK) LIFE.MK.year(P, sch);
  yield* careerYear(P, sch.cnt);
  economyYear(P, sch.cnt);
  investYear(P);
  yield* projectYear(P); if (!P.alive) return;
  if (P.plan === '생업' && SHOP_CAREERS.includes(P.career) && P.wealth >= 400 * ((P.biz || 0) + 1) && P.R() < 0.2) { P.wealth -= 200 * ((P.biz || 0) + 1); P.biz = (P.biz || 0) + 1; say(P, `가게를 하나 더 냈다(${P.biz}곳).`, 'ok'); if (P.biz >= 2) addAch(P, '분점'); }
  if (P.member && !P.jail && !P.captivity) { P.merit += 3 + (sch.cnt.의뢰 || 0) * 2 + (sch.cnt.사문 || 0) * 3; promote(P); artFromMerit(P); } /* 옥중·포로 동안은 오르지 않는다(2026-12-09 QA) */
  if (LIFE.T) { LIFE.T.year(P, sch.cnt); paceUp(P); }
  if (LIFE.SOC) LIFE.SOC.tick(P);
  forceYear(P); if (LIFE.WAR) LIFE.WAR.year(P); // 보급(군량·철·탄)이 돈줄·영지에서 조금 들어온다
  if (LIFE.EP) LIFE.EP.tick(P); /* 별호: 퍼짐·잊힘·나이·진영별 이름(engine/epithet.js) */
  else if (P.flags.tierUp && !P.epithet && stageOf(Math.max(P.fame, P.infamy)) >= 1) makeEpithet(P, 'tier');
  else if (P.epithet && !(P.flags.epFaceY > P.year - 5) && ((/(협|대협)$|[^마]존$/.test(P.epithet) && LIFE.renown(P).face === '악명') || (/(마|마왕|마존)$/.test(P.epithet) && LIFE.renown(P).face === '협명' && stageOf(P.fame) > stageOf(P.infamy) + 1))) { P.flags.epFaceY = P.year; makeEpithet(P, 'face'); } /* 협명이 악명에 덮이면(또는 그 반대) 별호도 따라 바뀐다 */
  else if (P.flags.tierUp && P.epithet && P.R() < 0.5) makeEpithet(P, 'tier');
  if (P.age >= 5 && P.age <= 15 && P.R() < 0.12) revealTraits(P, '맥');
  if (P.age === 16) revealTraits(P, '운명'); if (P.age === 18) revealTraits(P, '몸');
  if (P.age === 12) revealTraits(P, '지능');
  recover(P, 0);
  if (!P.flags.hidden) { P.fame = Math.max(P.fameMax * 0.3, P.fame * 0.98); P.infamy = Math.max(P.infamyMax * 0.3, P.infamy * 0.99); }
  if (P.spouse && P.married && P.year - P.married >= 40) addAch(P, '백년해로');
  { // v3 도장(설계 9.1): 생 전체에서 센다. 이름에 숫자를 쓰지 않는다
    const B = P.bonds || [], has = r => B.filter(b => (b.rels || []).includes(r));
    if (has('의형제').length >= 3) addAch(P, '의형제가 많았다');
    if (B.reduce((v, b) => v + (b.ledger || []).filter(x => x.cr === 'me').length, 0) >= 5) addAch(P, '은혜를 베풀며 살았다');
    if (B.some(b => (b.ledger || []).some(x => x.cr === 'me' && x.paid))) addAch(P, '은혜가 돌아오다');
    if (has('제자').length >= 3) addAch(P, '제자가 많았다');
    if (B.some(b => b.followed)) addAch(P, '따라 나선 벗');
    if ((P.used ? Object.keys(P.used).filter(id => /^kp_/.test(id)).length : 0) >= 3) addAch(P, '그 마을의 아이');
  }
  { const lv = loveOf(P); if (lv && lv.met < P.year) lv.bond -= 5; }
  // 아이는 잉태(P.preg)에서 시작해 열 달 뒤 달의 고리에서 태어난다(engine/romance.js LOVE.pregMonth). 2026-12-09 사용자 불만: 홀몸이 아닌 때 없이 갑자기 아이를 낳았다
  if (LIFE.LOVE && LIFE.LOVE.conceive) LIFE.LOVE.conceive(P);
  if (stageOf(P.fame) >= 2 && P.R() < 0.15) gainMen(P, 1 + Math.floor(P.R() * 4), '이름을 듣고 찾아온 사람');
  if (P.real >= 900) addAch(P, '백전노장');
  if (P.flags.bloodYear && P.year > P.flags.bloodYear) { addAch(P, '혈겁의 생존자'); P.flags.bloodYear = null; }
  if (P.teacher && P.realm > (P.teacher.realm || 0) && P.realm >= 3) addAch(P, '청출어람');
  if (P.age >= 100) addAch(P, P.realm === 0 ? '무공 없이 백 세' : '백세');
  if (LIFE.D) LIFE.D.yearEnd(P, sch);
  if (LIFE.V) LIFE.V.titles(P);
  // 이해의 한 줄(이야기의 이음새)
  const yl = yearLine(P, sch); if (yl) say(P, yl, 'muted');
}
function yearLine(P, sch) {
  if (P.age < 6) return null;
  const top = Object.entries(sch.cnt).sort((a, b) => b[1] - a[1])[0]; if (!top) return null;
  // 하던 일이 그대로면 다섯 해에 한 번만 적는다(같은 줄이 해마다 반복되지 않게)
  const key = top[0] + (mainArt(P) ? mainArt(P).def.n : '');
  if (P.lastYearLine === key && P.year - (P.lastYearLineY || 0) < 5) return null;
  P.lastYearLine = key; P.lastYearLineY = P.year;
  const m = mainArt(P), c = P.career && careerDef(P.career);
  const t = { 수련: m ? `이해에는 「${m.def.n}」 수련에 매달렸다.` : pk(P, ['이해에는 몸을 단련했다.', '새벽마다 돌을 지고 산길을 오르내렸다.', '이해에는 맨손으로 기둥을 치며 몸을 다졌다.', '무공은 없어도 몸은 놀리지 않았다. 해마다 힘이 붙는다.']), 운기: '이해에는 운기조식으로 기를 다스렸다.', 폐관: '문을 걸어 잠그고 폐관했다.', 생업: c ? pk(P, [`이해에는 ${c.n} 일에 힘썼다.`, `${c.n} 일로 한 해가 갔다.`, `이해에도 ${c.n} 일을 놓지 않았다.`, `손에 익은 ${c.n} 일로 한 해를 났다.`].filter(x => x !== P.flags.workLine)) : null, /* 같은 줄 되풀이 막기(2026-12-16 정독: 「이해에는 도둑 일에 힘썼다」 여섯 번) */ 유람: '이해에는 강호를 떠돌았다.', 협행: '이해에는 어려운 사람들을 도우며 다녔다.', 의뢰: '이해에는 의뢰를 맡아 길 위에서 보냈다.', 글공부: hasTrait(P,'문맹')?'이해에는 글자를 듣고 따라 쓰며 공부했다.':'이해에는 글을 읽고 썼다.', 가족: P.age < 15 ? null : '이해에는 가족과 함께 지냈다.', 놀이: null, 세력: P.force ? `이해에는 ${J(P.force.name, '을를')} 돌보았다.` : null }[top[0]];
  if (t && top[0] === '생업') P.flags.workLine = t;
  return t ? (LIFE.D ? LIFE.D.vary(P, top[0], t) : t) : null;
}

// ---------- 16단계: 고을의 군소 세력·인물의 사연·두 얼굴·경지의 체감 (docs/p16-stories.md) ----------
const P16 = P => P.p16 || (P.p16 = { met: 0, reuse: 0, closed: 0, opened: 0, feuds: 0, secrets: 0, pasts: 0, witness: 0, exposed: 0, react: 0 });
// 지역 안 지명에서 그 종류의 근거지가 될 만한 곳
function localSeats(region, K) { return Object.entries(G.PLACES2).filter(([, p]) => p.r === region && p.v > 0 && K.seats.includes(p.t)).map(([id]) => id); }
function nearBigFac(P, at, pred) {
  const q = G.PLACES2[at]; if (!q) return null;
  const l = G.FACTIONS.filter(f => factionAlive(P, f.id) && (f.prestige || 0) >= 1 && G.PLACES2[f.at] && (!pred || pred(f))).map(f => [f, Math.hypot(G.PLACES2[f.at].x - q.x, G.PLACES2[f.at].y - q.y)]).sort((a, b) => a[1] - b[1]).slice(0, 3);
  return l.length ? pk(P, l)[0] : null;
}
function makeLocal(P, region, kind, at) {
  const K = G.LOCAL_KINDS[kind];
  const taken = new Set(Object.values(P.locals || {}).flat().map(x => x.n).concat(G.FACTIONS.map(f => f.n))); // 강소 방·이름난 세력과 같은 이름은 달지 않는다
  let n = '';
  for (let k = 0; k < 8 && (!n || taken.has(n)); k++) n = (kind === '의방' || kind === '상회') && P.R() < 0.5 ? `${pk(P, ['왕', '이', '장', '유', '진', '양', '조', '황', '주', '오', '서', '마', '한', '곽', '임'])}씨 ${pk(P, K.suf)}` : pk(P, K.t === '사' && G.LOCAL_WORDS_SA ? G.LOCAL_WORDS_SA : G.LOCAL_WORDS.filter(w => !/흑|혈/.test(w))) + pk(P, K.suf);
  const f = nearBigFac(P, at, x => x.t === K.t || (K.t === '중' && x.t !== '마'));
  const bid = placeBacker(P, at), bk = bid ? facDef(bid) : nearBigFac(P, at, x => x.t === '사');
  const fill16 = s => s.replace(/\{f\}(이|가|은|는|을|를|과|와)(?![가-힣])/g, (_, p) => J(f ? f.n : '이름난 문파', PAIRS[p])).replace(/\{f\}/g, f ? f.n : '이름난 문파').replace(/\{backer\}이 /g, bk ? J(bk.n, '이가') + ' ' : '고을 토호가 ').replace(/\{backer\}/g, bk ? bk.n : '고을 토호');
  const st = wpick(P, ['한창', '기울어감', '빚', '후계', '뒷배'], s => ({ 한창: 3, 기울어감: 3, 빚: bk ? 2 : 0, 후계: 2, 뒷배: bk && K.t !== '정' ? 3 : 0 })[s]);
  const L = { id: (P.localSeq = (P.localSeq || 0) + 1), n, kind, t: K.t, at, region, since: P.year - 5 - Math.floor(P.R() * 60), past: fill16(pk(P, G.LOCAL_PAST[kind])), state: st, stateTxt: fill16(G.LOCAL_STATE[st]), power: clamp(1 + Math.floor(P.R() * 3) + (st === '한창' ? 1 : st === '기울어감' ? -1 : 0), 1, 5), alive: true, rep: 0, fid: f ? f.id : null, bk: bk ? bk.id : null };
  if (P.R() < 0.5) { const s = pk(P, G.LOCAL_SECRET); L.secret = { k: s.k, t: fill16(s.t) }; }
  L.lead = localLeader(P, L);
  return L;
}
function localLeader(P, L) {
  const K = G.LOCAL_KINDS[L.kind];
  const n = makeNpc(P, K.lead, [0, 1], { band: K.band });
  fleshOut(P, n); n.age = 35 + Math.floor(P.R() * 30); n.born = P.year - n.age;
  n.org = L.n; n.local = L.id; n.home = L.at; n.t = K.t; n.lead16 = true;
  return n;
}
// 그 지역에 처음 들르면 군소 세력 셋(종류가 겹치지 않게, 지형에 맞게)
function localsOf(P, region = P.region) {
  P.locals = P.locals || {};
  if (!region || !G.LOCAL_KINDS) return [];
  if (P.locals[region]) return P.locals[region];
  const kinds = Object.keys(G.LOCAL_KINDS).map(k => [k, localSeats(region, G.LOCAL_KINDS[k])]).filter(x => x[1].length);
  const out = [];
  while (out.length < 3 && kinds.length) { const i = Math.floor(P.R() * kinds.length); const [k, seats] = kinds.splice(i, 1)[0]; out.push(makeLocal(P, region, k, pk(P, seats))); }
  { const bh = kinds.find(x => x[0] === '방회'); if (bh && P.R() < 0.6) out.push(makeLocal(P, region, '방회', pk(P, bh[1]))); } // 뒷골목 방회는 성·진·나루가 있는 고을이면 대개 있다(2026-12-09 사용자: 군소 방들)
  if (out.length >= 2) { const a = out[0], b = out[1 + Math.floor(P.R() * (out.length - 1))]; a.feud = b.id; b.feud = a.id; }
  P.locals[region] = out;
  return out;
}
const localById = (P, id) => Object.values(P.locals || {}).flat().find(x => x.id === id);
LIFE.localsOf = localsOf; LIFE.localById = localById;
function placeLabel(id) { const p = G.PLACES2[id]; return p ? `${p.n.startsWith(p.r) || p.t === '특수' ? '' : p.r + ' '}${p.n}` : ''; }
// 처음 만나면 소개 한 줄
function localIntro(P, L) {
  if (!L || L.seen) return; L.seen = P.year; P16(P).met++;
  const fd = L.feud && localById(P, L.feud), K = G.LOCAL_KINDS[L.kind];
  say(P, `${J(L.n, '이라')}면 ${placeLabel(L.at)} 사람들이 수군대던 ${J(K.what, '이다')}. 듣기로는 ${L.past} ${L.stateTxt}${fd && fd.alive ? ` 요즘은 ${J(fd.n, '과와')} 앙숙이라 한다.` : ''}`, 'intro');
}
// 우두머리(죽었으면 뒤를 이은 사람)
function leadOf(P, L) {
  if (!L.lead || L.lead.alive === false) { const old = L.lead; L.lead = localLeader(P, L); if (L.seen) say(P, `${old ? `${old.name}의 뒤를 이어 ` : ''}${J(L.n, '은는')} 이제 ${J(L.lead.name, '이가')} 이끈다.`, 'muted'); }
  else L.lead.age = P.year - (L.lead.born ?? P.year - L.lead.age);
  return L.lead;
}
// 사건 속 이름 없는 역할을 이 지역 군소 세력 사람으로. 우두머리 역할이면 우두머리 본인을 돌려준다
// '문파의 사범'·'세가의 총관'처럼 이름 없는 소속으로 찾아온 사람은 실제 세력 사람으로 세운다(2026-12-09 사용자: 이름이 어느 정도고 뭐 이런 것부터 나와야지,
// 다 똑같이 나올 것 같다). 내가 그 갈래(문파·세가)에 몸담았으면 우리 집 사람, 아니면 이 지방에서 살아 있는 그 갈래 세력, 없으면 이름난 곳에서 온다
const VISIT_ROLE = /^(문파|산문|명문|이름난 문파|세가)의 (.+)$/;
function bindVisitor(P, npc) {
  const m = VISIT_ROLE.exec(npc.role || ''); if (!m || npc.beast) return;
  const lad = m[1] === '세가' ? 'clan' : 'sect', mine = P.member && facDef(P.member.fid);
  const liveF = f => { if (P.world && P.world.F) { const w = P.world.F[f.id]; return !!(w && w.alive && w.state !== '멸문' && w.state !== '잠적' && (w.foundY == null || w.foundY <= P.year)); } return (!f.from || f.from[0] <= P.year) && !(f.to && f.to[0] < P.year); };
  let f = mine && mine.lad === lad ? mine : null;
  if (!f) {
    const all = (G.FACTIONS || []).filter(x => x.lad === lad && x.t === '정' && !/개방/.test(x.n) && liveF(x)), near = all.filter(x => regionOf(x.at) === P.region);
    const pool = near.length ? near : all.filter(x => (x.prestige || 1) >= 2); if (!pool.length) return;
    f = pk(P, pool);
  }
  npc.org = f.n; npc.fid = f.id; npc.role = `${f.n}의 ${m[2]}`; npc.visit = true;
  if (f === mine) sectKinName(P, npc, npc.role); /* 우리 사문 사람이면 도호·법명으로(2026-12-14) */
}
LIFE._bindVisitor = bindVisitor;
function localize(P, npc) {
  const role = npc.role || '';
  if (/아이|또래|소년|소녀|꼬마|동무/.test(role) || P.age < 14) return npc;
  if (/[일이삼]대제자|사문|사숙|사형|사저|사부|문하|반 교두/.test(role)) return npc; // 사문 안의 사람을 동네 무관 사람으로 바꾸지 않는다(2026-12-03 QA: 공동파 제자의 반 점검에 금룡무관 교두)
  const ls = localsOf(P).filter(L => L.alive);
  for (const L of ls) { const K = G.LOCAL_KINDS[L.kind]; if (K.leadRe.test(role) && (K.role.test(role) || role.includes(K.lead))) { const ld = leadOf(P, L); if (ld.met16) P16(P).reuse++; ld.met16 = true; return ld; } }
  const L = ls.find(x => G.LOCAL_KINDS[x.kind].role.test(role));
  if (L) { npc.org = L.n; npc.local = L.id; npc.t = npc.t || L.t; }
  return npc;
}
LIFE.localize = localize;
// 싸움과 도움이 흥망을 바꾼다
function localHit(P, n, win) {
  const L = n && n.local && localById(P, n.local); if (!L || !L.alive || !win) return;
  L.power -= n === L.lead ? 2 : 1; L.hit = { y: P.year, lead: n === L.lead };
}
function localHelp(P, n, v) { const L = n && n.local && localById(P, n.local); if (L && v > 0) L.rep += 5; }
function closeLocal(P, L, why) {
  L.alive = false; L.closedY = P.year; P16(P).closed++;
  if (!L.seen) return;
  const ago = L.hit && P.year - L.hit.y <= 5 ? `내가 ${L.hit.lead ? '우두머리를' : `${L.n} 사람을`} 꺾은 지 ${yearsWord(P.year - L.hit.y)}, ` : '';
  say(P, `${L.region !== P.region ? '소식: ' : ''}${ago}${placeLabel(L.at)}의 ${J(L.n, '이가')} 문을 닫았다.${why ? ' ' + why : ''}`, ago ? 'ng' : 'muted');
}
// 해마다 1월: 형편에 따른 오르내림, 문 닫음, 앙숙끼리의 칼부림, 빈자리에 새 세력
function localYear(P) {
  for (const [region, ls] of Object.entries(P.locals || {})) {
    const vis = region === P.region;
    for (const L of ls) {
      if (!L.alive) continue;
      const r = P.R();
      if (L.state === '한창' && r < 0.2) L.power++;
      else if ((L.state === '기울어감' && r < 0.25) || (L.state === '빚' && r < 0.15)) L.power--;
      else if (r < 0.05) L.power += P.R() < 0.5 ? 1 : -1;
      L.power = Math.min(5, L.power);
      if (L.power <= 0) { closeLocal(P, L, L.state === '빚' ? '빚을 끝내 갚지 못했다.' : ''); continue; }
      if (L.state === '후계' && L.lead && L.lead.alive !== false && P.R() < 0.1) { const old = L.lead; old.alive = false; old.died = P.year; L.state = '한창'; L.stateTxt = G.LOCAL_STATE.한창; L.lead = localLeader(P, L); if (L.seen) say(P, `${L.n}의 ${old.role} ${J(old.name, '이가')} 세상을 떠났다. 뒤는 ${J(L.lead.name, '이가')} 이었다.`, 'muted'); }
    }
    const pair = ls.find(L => L.alive && L.feud && (localById(P, L.feud) || {}).alive);
    if (pair && P.R() < 0.15) {
      const o = localById(P, pair.feud), a = pair.power + P.R() * 3, b = o.power + P.R() * 3, [w, l] = a >= b ? [pair, o] : [o, pair];
      l.power -= 2; P16(P).feuds++;
      if (w.seen || l.seen) say(P, `${vis ? '' : `${placeLabel(l.at)} 소식: `}${J(w.n, '과와')} ${l.n} 사이에 칼부림이 났다. ${J(l.n, '이가')} 크게 밀렸다.`, 'muted');
      if (l.power <= 0) closeLocal(P, l, `${w.n}에 자리를 내주었다.`);
    }
    const live = ls.filter(L => L.alive);
    if (live.length < 3 && P.R() < 0.2) {
      const have = new Set(live.map(L => L.kind));
      const kinds = Object.keys(G.LOCAL_KINDS).filter(k => !have.has(k)).map(k => [k, localSeats(region, G.LOCAL_KINDS[k])]).filter(x => x[1].length);
      if (kinds.length) {
        const [k, seats] = pk(P, kinds), L = makeLocal(P, region, k, pk(P, seats)); L.state = '한창'; L.stateTxt = G.LOCAL_STATE.한창; L.since = P.year;
        const rival = live.find(x => !x.feud || !(localById(P, x.feud) || {}).alive); if (rival) { L.feud = rival.id; rival.feud = L.id; }
        ls.push(L); P16(P).opened++;
        if (vis) say(P, `${placeLabel(L.at)}에 ${J(L.n, '이가')} 새로 문을 열었다.`, 'muted');
      }
    }
  }
}
// 기회: 앙숙을 쳐 달라는 청, 기울어 가는 세력 거두기, 우두머리의 숨은 사정
function localOffers(P) {
  if (P.age < 16) return [];
  const out = [], ls = localsOf(P).filter(L => L.alive && L.seen);
  for (const L of ls) {
    const ld = L.lead, fd = L.feud && localById(P, L.feud);
    if (ld && ld.alive && ld.bond >= 10 && fd && fd.alive && P.realm >= 1 && !(L.askY >= P.year - 2)) {
      out.push({ n: `${L.n}의 청: ${J(fd.n, '을를')} 쳐 달라`, hint: `${ld.name}(${ld.role})이 사례를 걸었다. ${fd.n}의 ${J(fd.lead ? fd.lead.role : '우두머리', '과와')} 싸운다`, go: function* () {
        L.askY = P.year; const foe = leadOf(P, fd);
        say(P, `${J(ld.name, '이가')} ${J(fd.n, '을를')} 쳐 달라며 은자를 내밀었다. ${foe.name}에게 찾아갔다.`, 'act', P.month);
        meet(P, foe); const r = yield* fightAsk(P, foe, `${fd.n}과의 싸움`, {});
        if (P.alive && r.win) { const pay = 20 + L.power * 15; P.wealth += pay; ld.bond += 10; L.rep += 5; say(P, `${J(ld.name, '이가')} 약속한 ${money(pay)}을 치렀다. ${fd.n}의 문 앞이 한동안 조용해졌다.`, 'ok', P.month); }
      } });
    }
    if (P.force && L.power <= 1 && !(L.absorbAsk >= P.year - 3)) {
      out.push({ n: `기울어 가는 ${J(L.n, '을를')} 거둔다`, hint: `${placeLabel(L.at)}의 ${G.LOCAL_KINDS[L.kind].what}. 남은 사람을 ${P.force.name}에 받는다${LIFE.BD && L.lead && L.lead.alive ? '. ' + L.lead.name + ': ' + LIFE.BD.hint(P, L.lead) : ''}`, go: function* () {
        L.absorbAsk = P.year; const men = 3 + Math.floor(P.R() * 6);
        L.alive = false; L.closedY = P.year; L.absorbed = true; P16(P).closed++;
        gainMen(P, men, `${L.n}의 남은 사람들 가운데`);
        if (L.lead && L.lead.alive) { meet(P, L.lead, '수하'); L.lead.bond = Math.max(L.lead.bond, 15); if (LIFE.BD) LIFE.BD.take(P, L.lead, '흡수'); }
        say(P, `${J(L.n, '이가')} 현판을 내리고 ${P.force.name}에 들었다.`, 'ok', P.month); addFame(P, 30);
      } });
    }
    if (L.secret && !L.secretKnown && ld && ld.alive && (ld.bond >= 30 || L.probed)) {
      out.push({ n: `${ld.name}의 숨은 사정`, hint: `${L.n}의 ${ld.role}. 알게 된 것을 어떻게 할지 정한다`, go: function* () { yield* localSecret(P, L); } });
    }
  }
  return out;
}
function* localSecret(P, L) {
  const ld = L.lead; L.secretKnown = P.year; P16(P).secrets++;
  const text = `${L.n}의 ${ld.role} ${ld.name}에 대해 알게 되었다. ${L.secret.t}`;
  const ch = yield { ask: '숨은 사정', text, who: ld, month: P.month, options: [['감싸 준다', '입을 다문다'], ['폭로한다', `${J(L.n, '이가')} 흔들린다`], ['약점으로 쥔다', '남몰래 한 일']] };
  say(P, text, 'bond', P.month); say(P, `▸ ${['감싸 준다', '폭로한다', '약점으로 쥔다'][ch] || '감싸 준다'}`, 'pick', P.month);
  meet(P, ld, '아는 사람');
  if (ch === 1) { L.power -= 2; addFame(P, 80 + L.power * 20); ld.bond -= 40; if (!ld.rels.includes('원수')) ld.rels.push('원수'); say(P, `소문이 고을에 퍼졌다. ${J(L.n, '이가')} 흔들렸고 ${J(ld.name, '은는')} 나를 원수로 여겼다.`, 'ng', P.month); if (L.power <= 0) closeLocal(P, L, '숨은 사정이 드러난 뒤였다.'); }
  else if (ch === 2) { P.fxWhy = `${ld.name}의 약점을 쥐어서`; yield* applyFx(P, ['shade+20', 'wealth+40'], ld, { n: `${ld.name}의 약점` }); P.fxWhy = null; say(P, `${J(ld.name, '이가')} 얼굴이 하얘져 다달이 은자를 보내기로 했다. 아는 사람은 둘뿐이다.`, 'muted', P.month); }
  else { ld.bond += 15; say(P, `아무에게도 말하지 않았다. 다음에 마주쳤을 때 ${J(ld.name, '이가')} 먼저 깊이 고개를 숙였다. 내가 안다는 것을 그도 눈치챈 얼굴이었다.`, 'ok', P.month); }
}

// 인물의 사연: 가까운 관계가 되면 지난날, 40%로 숨은 사정
const PAST_RELS = ['스승', '벗', '의형제', '정인', '배우자', '제자', '수하', '은인', '맞수'];
function giveStory(P, n) {
  if (n.past || n.family || n.saga || n.legend || n.rels.some(r => ['아버지', '어머니', '자식', '가족', '형제자매'].includes(r))) return;
  if (!n.rels.some(r => PAST_RELS.includes(r))) return;
  const f = nearBigFac(P, n.home || P.place) || { n: '이름난 문파' };
  const fl = s => s.replace(/\{f\}(이|가|은|는|을|를|과|와)(?![가-힣])/g, (_, p) => J(f.n, PAIRS[p])).replace(/\{f\}/g, f.n);
  n.past = fl(pk(P, G.NPC_PAST || ['지난날을 말하지 않는다.'])); P16(P).pasts++;
  // 스승·윗사람에게는 '집으로 돌려보낼' 세가 자제나 끄나풀 같은 사정을 붙이지 않는다(2026-12-04 QA: 문파 사범이 숨은 세가 자제라 아이가 집으로 돌려보냄)
  const up = n.rels.some(r => /스승|사부|윗사람|당주|장로/.test(r)), sp = (G.NPC_SECRET || []).filter(s => !(up && /세가 자제|끄나풀|쫓기는 몸/.test(s.k)) && !(s.k === '세가 자제' && (n.age || 30) >= 30));
  if (sp.length && P.R() < 0.4) { const s = pk(P, sp); n.secret = { k: s.k, t: fl(s.t), f: f.id }; }
}
// 숨은 사정이 드러난다(호감 30 이상, 해마다 8%, 한 해에 한 사람)
function* secretEvent(P, n) {
  const s = n.secret; s.shown = P.year; P16(P).secrets++;
  const head = `${J(n.name, '이가')} 털어놓았다. ${s.t}`;
  const opts = {
    '쫓기는 몸': [['숨겨 준다', '쫓는 자들과 부딪칠 수 있다'], ['넘긴다', '사례가 걸려 있다']],
    파문: [['감싸 준다', ''], ['가지고 나온 것을 돌려주러 함께 간다', '그 문파의 평판'], ['비급을 나눠 달라 한다', '사이가 멀어진다']],
    '숨은 고수': [['가르침을 청한다', ''], ['모른 척한다', '']],
    끄나풀: [['감싸 준다', ''], ['넘긴다', '정파에 알린다'], ['거꾸로 이용한다', '남몰래 한 일']],
    '세가 자제': [['집으로 돌려보낸다', '사례가 올 것이다'], ['곁에 붙잡는다', '그 세가와 틀어진다']],
    빚: [['대신 갚아 준다', '큰돈'], ['빚쟁이를 친다', '싸움'], ['모른 척한다', '']],
    병: [['약을 구하러 다닌다', '돈과 학식'], ['곁을 지킨다', '']],
    '잃은 아이': [['함께 찾아 나선다', '수읽기'], ['위로만 한다', '']],
  }[s.k] || [['감싸 준다', ''], ['모른 척한다', '']];
  const ch = yield { ask: '털어놓은 사정', text: head, who: n, month: P.month, options: opts };
  say(P, head, 'bond', P.month); say(P, `▸ ${(opts[ch] || opts[0])[0]}`, 'pick', P.month);
  const c = Number.isInteger(ch) && opts[ch] ? ch : 0;
  if (s.k === '쫓기는 몸') {
    if (c === 0) { const h = makeNpc(P, '쫓아온 추격자', [0, 1]); say(P, `며칠 뒤 ${J(n.name, '을를')} 쫓는 자들이 문을 두드렸다.`, 'act', P.month); const r = yield* fightAsk(P, h, '추격자', { lethal: true }); if (P.alive && r.win) { n.bond += 20; say(P, `${J(n.name, '이가')} 처음으로 본명을 말해 주었다.`, 'ok', P.month); } }
    else { n.bond -= 50; n.rels = n.rels.filter(r => !PAST_RELS.includes(r)).concat('원수'); P.wealth += 40; say(P, `${J(n.name, '을를')} 넘기고 사례 ${money(40)}을 받았다. 끌려가는 눈이 나를 보았다.`, 'ng', P.month); }
  } else if (s.k === '파문') {
    if (c === 0) { n.bond += 15; say(P, '지난 일은 묻지 않기로 했다.', 'ok', P.month); }
    else if (c === 1) { const f = facDef(s.f); n.bond -= 5; addFame(P, 80); if (f) repAdd(P, f.id, 10); say(P, `${f ? f.n : '그 문파'}의 산문에 가져간 것을 돌려주었다. ${J(n.name, '은는')} 끝내 산문 안으로 들어가지 못했다.`, 'muted', P.month); }
    else { n.bond -= 15; giveArt(P, P.arts.length ? '다음 등급' : '삼류', n, `${J(n.name, '이가')} 가지고 나온 비급으로 익혔다`); say(P, `${J(n.name, '이가')} 마지못해 비급을 펼쳐 보였다. 그 뒤로 말수가 줄었다.`, 'muted', P.month); }
  } else if (s.k === '숨은 고수') {
    n.realm = Math.min(7, n.realm + 2); n.shown = n.realm; n.g = COMMON_GRADE[n.realm]; capRealm(P, n);
    if (c === 0 && n.realm > P.realm) { P.trigger = Math.max(P.trigger || 0, 1); giveArt(P, P.arts.length ? '다음 등급' : '삼류', n, `${n.name}에게서 배웠다`); n.bond += 10; say(P, `${J(n.name, '은는')} ${n.realm >= 4 ? REALMS[n.realm] + '의 고수' : REALMS[n.realm] + ' 솜씨'}였다. 몇 수를 짚어 주었다.`, 'ok', P.month); }
    else if (c === 0) { n.bond += 10; say(P, `${J(n.name, '은는')} ${n.realm >= 4 ? REALMS[n.realm] + '의 고수' : REALMS[n.realm] + ' 솜씨'}였다. 가르침을 청하자 ${J(n.name, '이가')} 웃으며 손을 저었다. "그대가 나보다 한 걸음 위요. 배울 사람은 나요." 그 밤은 서로의 손을 짚어 보며 새웠다.`, 'ok', P.month); }
    else say(P, `${J(n.name, '은는')} ${n.realm >= 4 ? REALMS[n.realm] + '의 고수' : REALMS[n.realm] + ' 솜씨'}였다. 그 뒤로도 둘 사이는 전과 같았다.`, 'muted', P.month);
  } else if (s.k === '끄나풀') {
    if (c === 0) { n.bond += 10; say(P, '모른 척하기로 했다. 그 일을 아는 사람은 둘뿐이다.', 'muted', P.month); }
    else if (c === 1) { n.alive = false; n.died = P.year; addFame(P, 150); say(P, sideOf(P) === '마' ? `${J(n.name, '을를')} 교의 형당에 넘겼다. 정에 흔들린 끄나풀을 교는 살려 두지 않았다. 다시는 볼 수 없었다.` : `${J(n.name, '을를')} 정파에 넘겼다. 다시는 볼 수 없었다.`, 'ng', P.month); }
    else { P.fxWhy = `${J(n.name, '을를')} 거꾸로 이용해서`; yield* applyFx(P, ['shade+15', 'rumor:any'], n, { n: '끄나풀을 이중 첩자로' }); P.fxWhy = null; say(P, `${J(n.name, '을를')} 통해 마교 쪽에 거짓 소식을 흘리기 시작했다.`, 'muted', P.month); }
  } else if (s.k === '세가 자제') {
    if (c === 0) { P.wealth += 100; n.home = nearPlace(P, 140); say(P, `${J(n.name, '은는')} 집으로 돌아갔다. 얼마 뒤 그 세가에서 사례 ${money(100)}이 왔다.`, 'ok', P.month); }
    else { n.bond += 20; const cl = nearBigFac(P, P.place, f => f.lad === 'clan'); if (cl) repAdd(P, cl.id, -20); say(P, `${J(n.name, '을를')} 곁에 두었다. ${cl ? cl.n : '그 세가'}에서 사람을 풀어 찾는다는 말이 들렸다.`, 'muted', P.month); }
  } else if (s.k === '빚') {
    if (c === 0) { const need = 60 + Math.floor(P.R() * 120), amt = Math.min(P.wealth, need); P.wealth -= amt; n.bond += amt >= need ? 25 : 12; say(P, amt >= need ? `${money(amt)}을 내 빚을 막았다. ${J(n.name, '이가')} 아무 말 못 하고 울었다.` : amt >= 1 ? `가진 것을 다 털어 ${money(amt)}을 보탰다. 빚을 다 막지는 못했다. ${J(n.name, '이가')} 그 돈을 꼭 쥐고 고개를 숙였다.` : `갚아 주겠다고 했지만 내 전대도 비어 있었다. ${J(n.name, '이가')} 쓴웃음을 지었다. "마음만 받겠소."`, 'ok', P.month); }
    else if (c === 1) { const h = makeNpc(P, '빚쟁이 패거리 두목', [-1, 0]); const r = yield* fightAsk(P, h, '빚쟁이', {}); if (P.alive && r.win) { n.bond += 15; say(P, '빚쟁이들이 장부를 찢고 물러갔다.', 'ok', P.month); } }
    else { n.bond -= 20; say(P, '모른 척했다. 그 뒤로 둘 사이가 서먹해졌다.', 'muted', P.month); }
  } else if (s.k === '병') {
    if (c === 0) { const cost = Math.min(P.wealth, 50); P.wealth -= cost; if (check(P, '학식', 50).ok) { n.bond += 20; n.dieBy = null; say(P, `약을 구해 와 달였다. ${J(n.name, '이가')} 다시 일어났다.`, 'ok', P.month); } else { n.bond += 10; n.dieBy = P.year + 1 + Math.floor(P.R() * 3); say(P, '약을 구했지만 병을 이기지는 못할 것 같았다.', 'muted', P.month); } }
    else { n.bond += 20; n.dieBy = P.year + 1 + Math.floor(P.R() * 3); say(P, `남은 해를 ${J(n.name, '과와')} 함께 보내기로 했다.`, 'bond', P.month); }
  } else if (s.k === '잃은 아이') {
    if (c === 0 && check(P, '수읽기', 55).ok) { n.bond += 25; addFame(P, 30); say(P, `세 고을을 뒤진 끝에 그 아이를 찾았다. ${J(n.name, '이가')} 아이를 끌어안고 오래 울었다.`, 'big', P.month); }
    else { n.bond += 10; say(P, c === 0 ? '함께 찾아다녔지만 흔적이 끊겼다.' : '아무 말 없이 곁에 앉아 있었다.', 'muted', P.month); }
  }
}
// 해마다 1월 인물 쪽: 사연 붙이기, 숨은 사정 드러남, 병으로 정해진 해
function* storyYear(P) {
  let shown = false;
  for (const n of P.bonds) {
    if (!n.alive) continue;
    if (!n.past) giveStory(P, n);
    if (n.dieBy && P.year >= n.dieBy) { n.alive = false; n.died = P.year; say(P, `병을 숨기고 있던 ${J(n.name, '이가')} 끝내 세상을 떠났다.`, 'big'); continue; }
    if (!shown && n.secret && !n.secret.shown && !n.captive && n.bond >= 30 && P.R() < 0.08) { shown = true; know(P, n); yield* secretEvent(P, n); if (!P.alive) return; }
  }
}

// 두 얼굴: 남몰래 한 일(shade), 목격자, 드러남, 칭호
function addShade(P, v, t, npc) {
  P.shade = (P.shade || 0) + v; P.shadeTotal = (P.shadeTotal || 0) + v;
  (P.shadeDeeds = P.shadeDeeds || []).push(t ? t.n : '남몰래 한 일');
  (P.fxNotes || (P.fxNotes = [])).push({ k: '남몰래 한 일', v: `${J(t ? t.n : '이 일', '은는')} 아무도 모른다`, good: false });
  if (P.R() < 0.25) {
    const w = makeNpc(P, pk(P, ['그날 밤의 점소이', '지나가던 행상', '문밖의 거지', '심부름하던 아이', '창 너머의 하녀']), [-3, -1], { band: [0, 1] });
    fleshOut(P, w); if (/아이/.test(w.role)) w.age = 14; meet(P, w, '아는 사람'); w.witness = P.year; P16(P).witness++;
    addHook(P, { k: '협박', n: w, due: P.year + 2 + Math.floor(P.R() * 4), why: t ? `「${t.n}」` : '남몰래 한 일' });
  }
}
function exposeShade(P, how) {
  const v = P.shade || 0; if (!v) return;
  P.shade = 0; P.shadeShown = (P.shadeShown || 0) + v; P.flags.unmasked = P.year; P16(P).exposed++;
  if (v >= 60) P.flags.bigExposed = P.year;
  const lostF = Math.round(P.fame * 0.3); P.fame -= lostF; P.fameMax = Math.max(P.fameMax * 0.7, P.fame);
  addFame(P, v * 30, 'infamy');
  const deeds = (P.shadeDeeds || []).slice(-3).map(x => `「${x}」`).join(', ');
  say(P, `${how || '숨겨 온 일이 드러났다.'} ${deeds}의 일이 강호에 돌았다. 우러러보던 눈들이 등을 돌렸다.`, 'big');
  P.events.push(`${P.age}세에 남몰래 한 일이 드러났다`);
  P.shadeDeeds = [];
  // 드러난 일로는 더 협박할 거리가 없다
  P.hooks = (P.hooks || []).filter(h => h.k !== '협박'); for (const b of P.bonds) b.witness = null;
  if (P.member && facDef(P.member.fid).t === '정') expel(P, '뒤로 한 일이 드러나');
}
function* shadeYear(P) {
  if (P.shade > 0) {
    const wit = P.bonds.filter(b => b.alive && b.witness).length;
    if (P.R() < 0.03 + wit * 0.07) exposeShade(P, wit ? '입을 막지 못한 사람이 있었다.' : '세상에 비밀은 없었다.');
  }
  if (!P.flags.daehyup && stageOf(P.fame) >= 3 && P.align >= 40 && (P.deeds.협행 || 0) >= 5 && !(P.shade > 0)) {
    P.flags.daehyup = P.year; say(P, '강호가 나를 <b>대협</b>이라 부르기 시작했다. 어려운 일이 생기면 사람들이 먼저 내 문을 두드린다.', 'big'); P.events.push(`${P.age}세에 대협이라 불렸다`);
  }
  if (!P.flags.gongjeok && stageOf(P.infamy) >= 3 && (P.align <= -40 || P.flags.bigExposed)) {
    P.flags.gongjeok = P.year; if (LIFE.SOC) LIFE.SOC.onOutlaw(P, P.flags.bigExposed ? 'exposed' : 'infamy'); say(P, '무림맹이 나를 <b>무림공적</b>으로 선포했다. 정파의 문은 모두 닫혔고 추살령이 내렸다.', 'big'); P.events.push(`${P.age}세에 무림공적이 되었다`);
    for (const f of G.FACTIONS) if (f.t === '정') repAdd(P, f.id, -40);
    outlawFallout(P);
  }
  if (P.flags.gongjeok && P.age >= 16 && !(P.flags.gjSayY > P.year - 3) && P.R() < 0.3 && (P.flags.gjSayY = P.year)) say(P, pk(P, [`${atText(P)} 관문에 내 얼굴을 그린 방이 붙었다. 무림맹의 인장이 찍혀 있다.`, '무림맹 사람이 객잔마다 들러 내 행색을 묻고 다닌다고 한다.', '현상금이 또 올랐다는 말이 들렸다.']), 'ng');
  // 추살대·현상금 사냥꾼은 engine/ties.js(outlawYear)에서 온다
}
// 협박: 목격자가 몇 해 뒤 돈을 요구한다
function* blackmail(P, h, mo) {
  const w = h.n; if (!w || w.alive === false || !(P.shade > 0)) return;
  const fee = 30 + Math.round(P.wealth * 0.1);
  const text = `${w.role} ${J(w.name, '이가')} 찾아왔다. ${h.why} 때 일을 다 안다고 한다. 입을 다무는 값으로 ${money(fee)}을 달라 한다.`;
  const ch = yield { ask: '협박', text, who: w, month: mo, options: [['돈을 준다', money(fee)], ['입을 막는다', '남몰래 한 일이 늘어난다'], ['털어놓는다', '드러난다']] };
  say(P, text, 'ng', mo); say(P, `▸ ${['돈을 준다', '입을 막는다', '털어놓는다'][ch] || '돈을 준다'}`, 'pick', mo);
  if (ch === 1) { w.alive = false; w.died = P.year; say(P, `${J(w.name, '은는')} 그 뒤로 다시 보이지 않았다.`, 'muted', mo); P.fxWhy = '목격자의 입을 막아서'; addShade(P, 30, { n: '목격자의 입을 막은 일' }); P.fxWhy = null; }
  else if (ch === 2) exposeShade(P, '스스로 털어놓았다.');
  else { const paid = Math.min(fee, P.wealth); P.wealth -= paid; say(P, paid >= fee ? `${money(paid)}을 건넸다. ${J(w.name, '은는')} 웃으며 돌아갔다.` : `가진 것을 털어 ${money(paid)}을 건넸다. 부른 값에는 모자랐다. ${J(w.name, '은는')} 전대를 흔들어 보고 혀를 찼다. "나머지는 다음에 받으러 오지."`, 'muted', mo); if (paid < fee) addHook(P, { k: '협박', n: w, due: P.year + 1 + Math.floor(P.R() * 2), why: h.why }); else if (P.R() < 0.4) addHook(P, { k: '협박', n: w, due: P.year + 2 + Math.floor(P.R() * 3), why: h.why }); else w.witness = null; }
}

// 경지의 체감: 처음 오른 경지에 세상이 한 번 반응한다
function* realmReaction(P, r) {
  P16(P).react++;
  if (r === 2) { say(P, pk(P, ['고을 왈패들이 길을 비켰다. 이류 무사를 알아보는 눈은 그들이 제일 빠르다.', '장터의 건달들이 먼저 고개를 숙였다. 걸음걸이가 달라졌다는 것을 그들이 먼저 알았다.']), 'muted'); return; }
  // 아직 어린 사람에게 고을 세력이 은자 상자를 들고 와 뒤를 봐 달라 하지 않는다(2026-12-16 사용자: 열두 살에게 뒤를 봐 달라 한다). 어른들이 어른에게 말을 건다
  if (P.age < 18 && (r === 3 || r === 4)) {
    const L = r === 3 ? pk(P, localsOf(P).filter(x => x.alive)) : null, home = P.member && !['객경', '고용'].includes(P.member.kind) ? facDef(P.member.fid) : null;
    if (L && home) { const ld = leadOf(P, L); localIntro(P, L); know(P, ld); say(P, `${L.n}에서 ${home.n}에 예물을 올려 보냈다. 사문 어른들께 드리는 인사라 했지만, 예물 목록 끝에 내 이름이 따로 적혀 있었다고 사형들이 수군댔다.`, 'muted'); }
    else if (L) { const ld = leadOf(P, L); localIntro(P, L); know(P, ld); say(P, `${L.n}의 ${ld.role} ${J(ld.name, '이가')} 부모님을 찾아와 차를 마시고 갔다. 내 이야기를 오래 물었다고 한다.`, 'muted'); }
    else say(P, r === 4 ? '가까운 세력들이 나를 두고 수군댄다는 말이 들려왔다. 어른들은 그 말을 내 앞에서 꺼내지 않았다.' : '고을 어른들이 나를 보는 눈이 달라졌다.', 'muted');
    return;
  }
  if (r === 3) {
    const L = pk(P, localsOf(P).filter(x => x.alive).concat([null]));
    if (!L) { say(P, '이 고을에서 일류 무사를 모르는 척하는 사람은 없었다.', 'muted'); return; }
    const ld = leadOf(P, L); localIntro(P, L); meet(P, ld); know(P, ld);
    const g = temperOf(P, ld);
    if (g === '오만') { say(P, `${L.n}의 ${ld.role} ${J(ld.name, '이가')} 새로 난 일류 고수를 그냥 둘 수 없다며 비무를 청해 왔다.`, 'act'); const x = yield* fightAsk(P, ld, '군소 세력 우두머리의 도전', { spar: true }); if (x.win) { addFame(P, 60); ld.bond += 5; } }
    else if (g === '탐') { const ch = yield { ask: `${L.n}의 제안`, text: `${L.n}의 ${ld.role} ${J(ld.name, '이가')} 은자 상자를 들고 왔다. 일이 생기면 뒤를 봐 달라 한다.`, who: ld, options: [['받는다', '남몰래 한 일'], ['돌려보낸다', '']] }; if (ch === 0) { P.wealth += 50; ld.bond += 10; addShade(P, 10, { n: `${L.n}의 은자 상자` }); say(P, `${L.n}의 은자를 받았다. 아무도 모르는 일이다.`, 'muted'); } else { ld.bond -= 5; say(P, `${L.n}의 은자 상자를 돌려보냈다.`, 'muted'); } }
    else { ld.bond += 10; say(P, `${L.n}의 ${ld.role} ${J(ld.name, '이가')} 술 한 동이를 들고 인사하러 왔다. 이 고을에 일류 고수가 났다는 말이 벌써 돌았다.`, 'bond'); }
    return;
  }
  if (r === 4) {
    const f = nearBigFac(P, P.place, x => sideOk(P, x) && !(P.member && P.member.fid === x.id));
    if (!f) { say(P, '절정의 기척은 숨겨지지 않았다. 가까운 세력들이 사람을 풀어 뒤를 캐기 시작했다.', 'muted'); return; }
    // 2026-12-15 사용자: 선택지가 모두 거절이었다. 사파·마교라면 사자를 꿇리거나 베는 길도 있어야 한다. 정파는 자리를 밝히는 길
    const sd = sideOf(P), dark = sd === '사' || sd === '마';
    const opts = [['차를 대접하며 웃어넘긴다', `${J(f.n, '과와')} 가까워진다`], ['돌려보낸다', '']];
    if (dark) opts.push(['몫을 먼저 내놓으라 한다', '그쪽이 값을 치르면 손을 잡는다'], ['사자를 무릎 꿇려 돌려보낸다', `${f.n}의 체면을 밟는다. 악명이 붙는다`], ['사자의 목을 베어 상자에 담아 보낸다', `${f.n}과 원수가 된다. 악명이 크게 붙는다`]);
    else opts.push(['어느 편에도 서지 않겠다고 분명히 밝힌다', '양쪽 모두 나를 함부로 끌어들이지 못한다']);
    say(P, `${J(f.n, '이가')} 사람을 보내왔다. 절정에 오른 이가 어디에 설 것인지 떠보러 온 것이다.`, 'act');
    const ch = yield { ask: `${f.n}의 사자`, text: `${J(f.n, '이가')} 사람을 보내왔다. 차 한 잔을 청하며 앞으로 어디에 설 것인지 은근히 떠본다.`, options: opts };
    const pick = (opts[ch] || opts[1])[0];
    if (ch === 0) { repAdd(P, f.id, 10); say(P, `${f.n}의 사자를 정중히 대접해 보냈다. 그 뒤로 ${f.n} 사람들이 나를 함부로 대하지 않았다.`, 'ok'); }
    else if (/몫을/.test(pick)) { if (P.R() < 0.6) { repAdd(P, f.id, 5); P.wealth += 40; say(P, `사자가 이를 악물고 돌아갔다가 한 달 뒤 은자 궤짝을 들고 다시 왔다. ${f.n}은 내 값을 치렀다.`, 'ok'); } else { repAdd(P, f.id, -10); say(P, `사자가 "값을 너무 부른다"며 돌아갔다. ${f.n}은 다른 사람을 찾을 것이다.`, 'muted'); } }
    else if (/무릎/.test(pick)) { repAdd(P, f.id, -20); addFame(P, 80, 'infamy'); addFame(P, 60); say(P, `사자의 오금을 차 무릎을 꿇렸다. "돌아가 전해라. 나를 떠보려면 우두머리가 직접 와야 한다." ${f.n}에서 그날 일을 두고 이를 간다는 말이 들렸다.`, 'ng'); }
    else if (/목을/.test(pick)) { repAdd(P, f.id, -60); addFame(P, 250, 'infamy'); addFame(P, 120); P.flags.envoyKilled = f.id; say(P, `사자의 목을 베어 상자에 담아 ${f.n}에 보냈다. 강호가 술렁였다. ${f.n}은 원수를 갚겠다고 했다.`, 'ng'); }
    else if (/밝힌다/.test(pick)) { repAdd(P, f.id, -2); addFame(P, 40); say(P, `어느 편에도 서지 않겠다고 말했다. 사자는 고개를 끄덕이고 돌아갔다.`, 'muted'); }
    else { repAdd(P, f.id, -5); say(P, `${f.n}의 사자를 돌려보냈다. 견제하는 눈길이 하나 늘었다.`, 'muted'); }
    return;
  }
  say(P, `${REALMS[r]}에 이른 이가 났다는 소문이 천하에 돌았다.`, 'world');
  for (const b of P.bonds.filter(b => b.alive && (b.rels.includes('맞수') || b.rels.includes('원수'))).slice(0, 2)) {
    if (b.rels.includes('원수')) { say(P, `원수 ${J(b.name, '이가')} 그 소식을 듣고 종적을 감췄다.`, 'muted'); b.home = nearPlace(P, 300); }
    else { b.bond += 5; say(P, `맞수 ${J(b.name, '이가')} 그 소식을 듣고 폐관에 들었다고 한다.`, 'muted'); }
  }
}

// ---------- 엔딩(9단계, 개정 2) ----------
const LEADER_END = { sect: '장문인', clan: '가주', league: '무림맹주', demon: '천마', bandit: '녹림왕', beggar: '개방 방주', info: '하오문주', assassin: '살막주', guard: '지휘사', escort: '국주', shadow: '흑막의 수뇌' };
function ending(P) {
  const f = P.flags.leader && facDef(P.flags.leader);
  const rungTop = id => P.flags['rung_' + id] != null ? P.flags['rung_' + id] : -1;
  const careers = G.CAREERS.filter(c => c.id !== 'scholar');
  const rows = [
    ['천품', '생사경', P.peak >= 8],
    ['천품', '무림일통의 맹주', P.flags.unified === '무림일통'],
    ['천품', '천하를 발아래 둔 자', P.flags.unified === '천하패업'],
    ['천품', '천하제일 전설', P.peak >= 7 && P.flags.tianxiaWin],
    ['천품', '우화등선', P.causeKind === 'ascend' || (P.peak >= 7 && P.enl >= 5 && P.age >= 90 && P.causeKind === 'age')],
    ['천품', '현경의 경지', P.peak >= 7],
    ['극품', '천하제일인', P.flags.tianxiaWin && P.peak >= 7], // 천하제일은 현경만 다툰다(비무대회 우승은 아래 줄)
    ['상품', '천하제일 비무의 우승자', P.flags.tianxiaBout || P.flags.tianxiaWin],
    ['극품', '마도천하', f && (f.t === '마' || f.t === '사') && P.infamyMax >= 5e6],
    ['극품', '무림지존', f && f.t === '정' && f.prestige >= 3 && P.fameMax >= 5e6],
    ['극품', '개파조사', P.force && P.force.kind === '문파' && P.force.men >= 300 && P.fameMax >= 5e5 && (!LIFE.ARC || !!(P.arcs && P.arcs.found && P.arcs.found.st >= 2))], // 33단계: 개파조사는 대를 잇는 장면까지 넘은 생만
    ['극품', '탈마(脫魔)', !!P.flags.talma], // 마기의 고삐를 잡은 마도의 고수(engine/madness.js)
    ['극품', '무명의 절대고수', P.peak >= 6 && P.fameMax < 1000],
    ['극품', '화경의 고수', P.peak >= 6],
    ...careers.filter(c => careerFrame(c).rungs === 6).map(c => ['극품', c.lad[5], rungTop(c.id) >= 5]),
    ['극품', '재상', rungTop('scholar') >= 6],
    ...(f ? [[f.prestige >= 3 ? '극품' : f.prestige >= 2 ? '상품' : '중품', `${f.n}의 ${LEADER_END[f.lad] || '수장'}`, true]] : []),
    ['상품', '일대종사', P.peak >= 4 && P.bonds.filter(b => b.rels.includes('제자') && b.realm >= 3).length >= 2],
    ['상품', '세력의 주인', P.force && P.force.men >= 300 && P.fameMax >= 5e4],
    ['상품', '무공의 창시자', (P.created || []).length && P.peak >= 4 && P.arts.some(a => a.def.f === 'own' && gIdx(a.def.g) >= 3)],
    ['상품', '초절정 고수', P.peak >= 5],
    ['상품', '명진강호', P.fameMax >= 5e5],
    ['상품', '광마(狂魔)', !!P.flags.gwangma && P.infamyMax >= 5e4], // 이지를 잃고 두 번 넘게 날뛰었거나 돌아오지 못한 자(engine/madness.js)
    ['상품', '대마두', P.infamyMax >= 5e5],
    ['상품', '대협', P.flags.daehyup && !P.flags.unmasked],
    ['상품', '무림공적', !!P.flags.gongjeok],
    ['상품', '협객', (P.deeds.협행 || 0) >= 10 && P.fameMax >= 5e4],
    ['상품', '명검의 주인', P.weapon >= 3],
    ['중품', '천하를 누빈 자', P.regions.size >= 15],
    ...careers.filter(c => careerFrame(c).rungs === 6).map(c => ['상품', c.lad[4], rungTop(c.id) >= 4]),
    ...careers.filter(c => careerFrame(c).rungs === 5).map(c => ['상품', c.lad[4], rungTop(c.id) >= 4]),
    ['상품', '진사', rungTop('scholar') >= 5],
    ['중품', '가면을 쓴 대협', !P.flags.unmasked && (P.shadeTotal || 0) >= 60 && P.fameMax >= 5e4],
    ['중품', '가면이 벗겨진 자', !!P.flags.unmasked && (P.shadeTotal || 0) >= 60 && P.fameMax >= 5e4],
    ['중품', '절정 고수', P.peak >= 4],
    ['중품', '작은 세력의 주인', !!P.force],
    ['중품', '수하를 거느린 자', (P.men || 0) + (P.force ? P.force.men : 0) >= 50],
    ['중품', '장로', P.member && P.member.rank >= Math.ceil(ladderOf(facDef(P.member.fid)).length * 0.6)],
    ['중품', '무공을 지은 자', (P.created || []).length],
    ['중품', '명동일방', P.fameMax >= 5e4],
    ['중품', '흉명원양', P.infamyMax >= 5e4],
    ['중품', '복수귀', P.ach.has('원수를 갚다')],
    ['중품', '보물 사냥꾼', [...P.ach].filter(a => a.startsWith('소문의 끝')).length >= 4],
    ['중품', '거인', rungTop('scholar') >= 4],
    ['중품', '은거기인', P.peak >= 3 && P.fameMax < 1000],
    ...careers.filter(c => careerFrame(c).rungs === 6).map(c => ['중품', c.lad[3], rungTop(c.id) >= 3]),
    ...careers.filter(c => careerFrame(c).rungs === 5).map(c => ['중품', c.lad[3], rungTop(c.id) >= 3]),
    ['하품', '일류 무사', P.peak >= 3],
    ['하품', '백세 장수', P.age >= 100],
    ['하품', '주화입마', P.causeKind === 'qi'],
    ['하품', '요절', P.age < 20],
    ['하품', '비명횡사', P.causeKind === 'combat' || P.causeKind === 'poison'],
    ['하품', '산적', P.member && facDef(P.member.fid).lad === 'bandit'],
    ['하품', '표사의 일생', P.member && facDef(P.member.fid).lad === 'escort'],
    ['하품', '강호의 낭인', P.peak >= 1 && P.flags.ronin],
    ['하품', '문파의 제자', P.member],
    ['하품', '이류 무사', P.peak >= 2], /* 이류에 오른 사람이 「삼류 무사」로 끝나던 것(2026-12-16 1배 QA) */
    ['하품', '삼류 무사', P.peak >= 1],
    ...G.CAREERS.map(c => ['하품', `${c.n}의 일생`, P.career === c.id && P.rung >= 1]),
    ['범품', '범부의 일생', true],
  ];
  const r = rows.find(x => x[2]);
  return { grade: r[0], name: r[1], rows: rows.filter(x => x[2]) };
}
LIFE.ending = ending;
// 33단계: 한 생이 닿은 결말을 모두 모은다. 같은 갈래(경지·명성·악명·한 생업의 단·세력·자리)에서는 가장 높은 것만 남긴다.
// 표의 줄은 위에서부터 높은 순이므로 갈래마다 처음 맞은 줄이 남는다. 대표 엔딩과 시나리오 결말과 갈래나 이름이 같은 줄은 뺀다
const END_FAM = [
  [/^(생사경|현경의 경지|화경의 고수|초절정 고수|절정 고수|일류 무사|이류 무사|삼류 무사|무명의 절대고수|우화등선)$/, 'realm'],
  [/^(명진강호|명동일방|무림지존)$/, 'fame'], [/^(대마두|흉명원양|마도천하|무림공적|광마\(狂魔\))$/, 'infamy'],
  [/^(복수귀)$/, 'feud'], [/^(은거기인)$/, 'hermit'],
  [/^(개파조사|세력의 주인|작은 세력의 주인|수하를 거느린 자)$/, 'force'], [/^(재상|진사|거인)$/, 'scholar'],
  [/의 (장문인|가주|무림맹주|천마|녹림왕|개방 방주|하오문주|살막주|지휘사|국주|흑막의 수뇌|수장)$|^장로$/, 'seat'],
  [/^(무공의 창시자|무공을 지은 자)$/, 'create'], [/^(천하제일인|천하제일 전설|천하제일 비무의 우승자)$/, 'tianxia'],
  [/^(무림일통의 맹주|천하를 발아래 둔 자)$/, 'unify'],
  [/^(문파의 제자|산적|표사의 일생|강호의 낭인|범부의 일생)$|의 일생$/, 'life'],
];
const fam = LIFE.endFam = n => { for (const [re, k] of END_FAM) if (re.test(n)) return k; const c = (G.CAREERS || []).find(c => (c.lad || []).includes(n)); return c ? 'career:' + c.id : n; };
LIFE.endingsAll = function (P, e, arcs) {
  e = e || ending(P); const seen = new Set(), names = new Set([e.name, ...(arcs || []).map(a => a.n)]), out = [];
  seen.add(fam(e.name));
  // 시나리오 결말이 덮는 갈래(engine/endarcs.js의 fam·covers): 옛 표의 같은 갈래 줄은 품이 시나리오 결말보다 높지 않을 때만 접는다(대마두가 「마두라 불린 사람」에 묻히지 않게)
  const rk = LIFE.ARC ? LIFE.ARC.gradeRank : () => 0, cover = {};
  for (const a of arcs || []) if (a.covers && a.fam) cover[a.fam] = Math.max(cover[a.fam] ?? -1, rk(a.g));
  for (const [g, n] of e.rows || []) { const k = fam(n); if (seen.has(k) || names.has(n) || k === 'life') continue; if (cover[k] != null && rk(g) <= cover[k]) { seen.add(k); continue; } seen.add(k); names.add(n); out.push({ g, n }); }
  return out;
};
LIFE.ENDING_COUNT = 99;
const BASE_ACHS = ['겸직', '맹주', '천하일통', '천하제일인', '첫걸음', '벽을 넘다', '늦깎이', '소년고수', '대성', '박학', '신공', '갑자', '둔재의 노력', '약골의 집념', '무공 없이 백 세', '주화입마를 넘다', '입마', '탈마', '피아를 잊다', '광기를 이겨내다',
  '첫 승', '하극상', '백전노장', '숨은 고수를 만나다', '동귀어진', '용봉지회 입상', '용봉지회 우승', '고을 비무대회 입상', '고을 비무대회 우승', '무림대회 입상', '무림대회 우승', '천하제일 비무', '천하제일 비무대회 우승', '혈겁의 생존자',
  '사부님', '청출어람', '결의형제', '원수를 갚다', '백년해로', '다복', '사제의 연', '배신당하다', '공적의 이름을 벗다', '속량', '매관',
  '별호', '명동천하', '문풍상담', '거부', '장원급제', '가업을 잇다', '기연', '세 번의 기연', '큰 기연', '싸움 속의 돈오', '천무지체', '세상이 바뀌다', '정마대전', '유랑', '백세',
  '소문을 쫓다', '정보는 힘', '전설의 무덤', '전생과 마주치다', '도장 깨기', '개파', '세력을 세우다', '무공 창안', '은거',
  '수하 열 명', '수하 쉰 명', '백인을 거느리다', '오백 무리', '천인을 거느리다',
  '중재', '자폐무공', '소굴을 치다', '의형제가 많았다', '은혜를 베풀며 살았다', '은혜가 돌아오다', '제자가 많았다', '따라 나선 벗', '그 마을의 아이', '스스로 걸어 들어가다', '피로 산 사면', '옛 사람의 중재', '동문을 팔다', '문을 열어 둔 스승', '문파의 얼굴', '면벽', '장부의 구멍', '새 요리', '분점', '상단주', '명검을 벼리다', '땅부자', '돈으로 산 강함', '첫 만남', '정인', '짝사랑', '혼례', '비전을 잇다', '청출어람(제자)', '생사지교', '원한을 끊다', '파문', '근신', '투자의 귀재', '동맹', '연맹에 들다', '장원의 주인', '천하를 돌다', '손버릇', '큰 세력의 주인', '대문파를 세우다', '삼대 제자', '오대 제자', '이름을 짓다', '전리품', '곳간을 털다', '뒷배를 꺾다', '배상금', '청부 열 번', '표행 스무 번', '수장의 자리', '부자', '이백 세', '역병을 이겨 내다', '스승의 부름', '문파가 먼저 찾아오다', '용병', '대문파의 산문', '장로의 후인', '절대고수의 후인', '폐관 수련', '길 떠나기', '충성의 맹세', '제자 모집', '사파 토벌', '하위 세력', '표행 열 번', '약탈 열 번', '협행 열 번', '어린 날의 모험', '신동'];
LIFE.ACHS = BASE_ACHS
  .concat(Object.keys((G.RUMORS || {})).map(k => '소문의 끝: ' + k))
  .concat(['구파일방', '세가', '연합', '사교', '흑도', '암중', '관부', '오악도불', '새외', '생업'].map(c => c + '에 들다'))
  .concat((G.CAREERS || []).map(c => `${c.n} 명인`))
  .concat(Object.keys(G.REGIONS || {}).map(r => J(r, '을를') + ' 밟다'))
  .concat(['돌아온 인연', '앙금을 풀다', '계승', '삼대 계보', '남은 사람들의 말', '삼대 문파', '문파 동맹', '정보망']);
// 업적 판정(생이 끝날 때 한 번 더 훑는다)
function finalAchs(P) {
  if (P.member) addAch(P, facDef(P.member.fid).cat + '에 들다');
  for (const r of P.regions) addAch(P, J(r, '을를') + ' 밟다');
  for (const c of G.CAREERS) if ((P.flags['rung_' + c.id] || -1) >= 3) addAch(P, `${c.n} 명인`);
  if ((P.deeds.표행 || 0) >= 10) addAch(P, '표행 열 번');
  if ((P.deeds.약탈 || 0) >= 10) addAch(P, '약탈 열 번');
  if ((P.deeds.협행 || 0) >= 10) addAch(P, '협행 열 번');
  if ((P.used.k_prodigy || 0) && P.fameMax >= 1000) addAch(P, '신동');
  if (Object.keys(P.used).filter(k => k.startsWith('k_')).length >= 6) addAch(P, '어린 날의 모험');
}

// ---------- 일생 ----------
/* 읽은 낌새 줄에서 본문(단서 층 포함)이나 앞 줄과 같은 말을 뺀다(2026-12-08 QA: '궤짝 하나를 짐꾼 넷이 든다. 은자가 들었다.'가 한 장면에 두 번) */
function senseDedupe(body, extra) {
  if (!extra) return '';
  const norm = x => String(x).replace(/<[^>]+>/g, ' ').replace(/[\s.,!?…"'“”「」·]/g, '');
  const bg = x => { const a = new Set(); for (let k = 0; k < x.length - 1; k++) a.add(x.slice(k, k + 2)); return a; };
  const sim = (a, b) => { const A = bg(a), B = bg(b); if (!A.size || !B.size) return 0; let n = 0; for (const x of A) if (B.has(x)) n++; return n / Math.min(A.size, B.size); };
  const split = x => String(x).replace(/<[^>]+>/g, ' ').split(/(?<=[.!?])\s+/).map(y => y.trim()).filter(Boolean);
  const seen = split(body).map(norm).filter(y => y.length >= 4), bodyN = norm(body), out = []; /* 대사 속 문장도 견준다(2026-12-08 QA: 대사로 말한 은자 인장 이야기를 감이 다시 읊었다) */
  for (const y of split(extra)) { const n = norm(y); if (/["“”]/.test(y) || n.length < 4) { out.push(y); continue; } if (bodyN.includes(n) || seen.some(z => z.length >= 6 && n.length >= 6 && sim(n, z) >= 0.6)) continue; seen.push(n); out.push(y); }
  return out.join(' ');
}
function* archAsks(P, g) {
  let r = g.next(), v;
  while (!r.done) {
    const q = r.value;
    if (!P.alive && q && q.ask) { g.return(); return; }
    if (q && q.ask && !P.member) { q.text = numFix(yearFix(P, q.text)); /* 물음 글의 연도도 「몇 해 전」으로(소속 없는 몸에서 「1565년에 새 제자를」이 샜다) */ q.ask = numFix(q.ask); if (q.options) q.options = q.options.map(o => Array.isArray(o) ? o.map(numFix) : typeof o === 'string' ? numFix(o) : o); } // 소속이 있으면 아래 archFix가 같은 일을 한다
    if (q && q.ask && P.member) { q.text = archFix(P, q.text); q.ask = archFix(P, q.ask); if (q.options) q.options = q.options.map(o => Array.isArray(o) ? o.map(x => archFix(P, x)) : o); }
    // 사람이 나오는 갈림길인데 글에 그 사람의 말이 없으면, 그 사이와 처지에 맞는 한마디를 붙인다(기록에도 같은 줄이 남는다)
    // 글 속 그 사람의 말(과 내 말)은 둘 사이의 말씨로 고친다(나이·직책·소속·친분). 기록에도 고친 글이 남는다
    if (q && q.ask && q.who && !q.keepTalk && typeof q.who === 'object' && typeof q.text === 'string' && LIFE.SP && /"/.test(q.text)) { const o = archFix(P, q.text), f = LIFE.SP.event(P, q.who, o); if (f !== o) { P._talkFix = { t: o, l: f }; q.text = f; } }
    if (q && q.ask && q.who && !q.npc && typeof q.text === 'string' && LIFE.anyTalk) { const l0 = LIFE.anyTalk(P, q.who, q.ask, q.text), l = l0 && LIFE.asCue ? LIFE.asCue(P, q.who, l0, q.text) : l0; if (l) { P._talkAdd = { t: archFix(P, q.text), l }; q.text = q.text + ' ' + l; } }
    // 광증·이지 상실: 손이 먼저 나간다(engine/madness.js). 고를 수 있는 것은 하나뿐이다
    const fz = q && q.ask && LIFE.MAD ? LIFE.MAD.force(P, q) : null;
    if (fz) { const o = q.options[fz.idx]; q.options = [Array.isArray(o) ? [o[0], fz.hint] : o]; if (typeof q.text === 'string') q.text = q.text.replace(/해 볼 만한 일이 [가-힣 ]+? 있다(\. 하나만 고를 수 있다)?\.? ?/, '') + ' ' + fz.line; yield q; /* 손이 먼저 나가면 고를 것이 하나뿐이라 「몇 가지 있다」를 지운다(2026-12-16 회귀) */ r = g.next(fz.idx); continue; }
    v = yield q; r = g.next(v);
  }
  return r.value;
}
LIFE.run = function* (P) {
  P.rumorQueue = []; P.seenRumors = new Set(); P.rumorSeen = {}; P.legendsMet = new Set(); P.month = 1;
  yield* birth(P);
  while (P.alive && P.age < 400) {
    yield* archAsks(P, year(P));
    if (!P.alive) break;
    P.age++; P.year++; P.month = 1;
    yield { tick: 'year' };
  }
  if (P.flags.bloodYear) addAch(P, '혈겁의 생존자');
  if (LIFE.BE && LIFE.BE.farewell) LIFE.BE.farewell(P); // 남은 사람들의 말, 가장 오래 함께한 사람, 문파 계보
  finalAchs(P);
  const e = ending(P); P.end = e;
  // 33단계: 결말 시나리오와 닿은 결말. 시나리오 결말이 대표 엔딩보다 높은 품이면 대표 엔딩을 그 결말로 올린다(등급·해금은 대표 엔딩 하나로 센다)
  // 시나리오 결말이 대표 엔딩과 같은 품 이상이면 대표 엔딩을 시나리오 쪽 이름으로 바꾼다(장면을 밟아 닿은 결말이 생의 이름이 된다). 같은 갈래에서 대표보다 낮은 시나리오 결말은 접어 둔다(under)
  if (LIFE.ARC) { try {
    const rk = LIFE.ARC.gradeRank; e.arcs = LIFE.ARC.endings(P);
    const top = e.arcs.slice().sort((a, b) => rk(b.g) - rk(a.g) || (b.reached || b.end ? 1 : 0) - (a.reached || a.end ? 1 : 0))[0];
    // 같은 품이면 끝까지 갔거나 장면에서 스스로 길을 닫은 결말만 이름이 된다(「강호의 고수로 손꼽힌 사람」처럼 첫 단계에 머문 결말이 「일대종사」를 덮지 않게)
    if (top && (rk(top.g) > rk(e.grade) || (rk(top.g) === rk(e.grade) && (top.reached || top.end)))) { e.was = { grade: e.grade, name: e.name }; e.grade = top.g; e.name = top.n; }
    for (const a of e.arcs) if (a.n !== e.name && a.fam === LIFE.endFam(e.name) && rk(a.g) < rk(e.grade)) a.under = true;
  } catch (x) { e.arcs = []; } }
  try {
    e.reached = LIFE.endingsAll(P, e.was ? Object.assign({}, e, { name: e.was.name }) : e, e.arcs);
    const topArc = e.was && (e.arcs || []).find(a => a.n === e.name);
    if (e.was && !(topArc && topArc.fam === LIFE.endFam(e.was.name))) e.reached.unshift({ g: e.was.grade, n: e.was.name }); // 같은 갈래의 낮은 이름은 올라간 결말에 묻힌다
  } catch (x) { e.reached = []; }
  if (LIFE.END3) { try { e.v3 = P.end3 = LIFE.END3.make(P, e); } catch (x) { /* 새 엔딩을 못 지어도 옛 엔딩은 남는다 */ } } // v3 엔딩(설계 9장): 네 축·덮개·회상
  // 숙명은 살아서는 드러나지 않는다. 끝까지 간 생만 엔딩에서 돌아보며 이름을 붙인다
  if (P.saga && P.saga.end) e.story = { title: P.saga.def.n, end: P.saga.end.n, text: P.saga.end.s || '' };
  if (!P.cause) { P.cause = '사백 년을 살고 어느 날 홀연히 자취를 감췄다. 우화등선했다는 말이 돌았다'; P.causeKind = P.causeKind || 'old'; } // 사백 세까지 산 생
  say(P, `${ageWord(P.age)}, ${P.cause}.`, 'big');
  return e;
};
// 일대기: 어린 날·젊은 날·중년·말년으로 나눈 이야기
LIFE.summary = function (P) {
  const s = [], m = mainArt(P);
  s.push(`${yr(P.start.y)}, ${atText({ place: P.home })}의 ${P.origin.n}에서 ${J(P.sex === 'm' ? '사내아이' : '계집아이', '으로')} 태어났다. 때는 ${ESS(P.startEra ? P.startEra.chapter + ', ' + P.startEra.label : '어지러운 세상')}.`);
  const ev = P.events.map(e => ({ age: +e.match(/^(\d+)세/)?.[1] || 0, t: e }));
  const part = (a, b, head) => { const l = ev.filter(e => e.age >= a && e.age < b).map(e => e.t.replace(/^\d+세에 /, '')); if (l.length) s.push(`${head} ${l.slice(0, 4).join(', ')}.`); };
  part(0, 20, '어린 날과 젊은 날에는'); part(20, 40, '한창때에는'); part(40, 60, '중년에는'); part(60, 200, '말년에는');
  if (P.peak > 0) s.push(`이른 경지는 ${m ? `${REALMS[P.peak]}, 손에 익은 무공은 「${ESS(m.def.n + '」')}` : ESS(REALMS[P.peak])}.`); else s.push('무공의 문턱은 끝내 넘지 못했다.');
  if (P.force) s.push(`${J(P.force.name, '을를')} 세워 ${menWord(P.force.men)}을 거느렸다.`);
  else if (P.member) s.push(`${facDef(P.member.fid).n}의 ${J(rankName(P), '으로')} 살았다.`);
  if (P.career && (P.rung > 0 || P.age >= 20)) s.push(`${careerDef(P.career).n} 일로 ${careerDef(P.career).lad[P.rung]}에 이르렀다${(P.dishes || []).length ? `. 「${P.dishes[0]}」 같은 요리를 남겼다` : ''}${(P.forged || []).length ? `. 「${P.forged[0]}」 같은 병기를 벼렸다` : ''}.`);
  if (P.epithet) s.push(`강호는 ${P.sex === 'f' ? '그녀를' : '그를'} ${J('「' + P.epithet + '」', '이라')} 불렀다.`);
  { const el = LIFE.EP ? LIFE.EP.endLine(P) : ''; if (el) s.push(el); } // 진영마다 다른 이름, 이어받은 칭호
  if (P.spouse) s.push(`${J(P.spouse.name, '과와')} 혼인해 ${Math.max(P.kids || 0, (P.bonds || []).filter(b => (b.rels || []).includes('자식')).length) ? '자식 ' + menWord(Math.max(P.kids || 0, (P.bonds || []).filter(b => (b.rels || []).includes('자식')).length)) + '을 두었다' : '자식 없이 살았다'}.`);
  if (P.saga && P.saga.end) s.push(`돌아보면 『${P.saga.def.n}』의 삶이었다 — ${P.saga.end.n}.`);
  s.push(`${ageWord(P.age)}에 ${P.cause}.`);
  return numFix(s.join(' ').replace(/(?<!\d)(\d{1,3})세에 /g, (_, a) => ageWord(+a) + '에 '));
};
// 전설로 남길 기록(9-8)
LIFE.birthInfo = function (P) {
  const og = P.origin; if (!og) return null;
  const w = [3, 30, 300, 3000, 30000, 300000][og.wealth || 0], wl = (G.WEALTH.slice().reverse().find(x => w >= x.min) || G.WEALTH[0]).n;
  return { home: atText({ place: P.home }), origin: og.n, status: og.status || '양민', wealth: wl, trade: og.career ? careerDef(og.career).n : null, year: P.start ? P.start.y : P.year, era: P.startEra ? `${P.startEra.chapter}, ${P.startEra.label}` : '' };
};
// 지난 생의 요약: 해금이 고르는 대신 지난 생을 따라간다(9-25 보충)
LIFE.lastOf = function (P) {
  const lad = ladOf(P) || (P.flags.expelled && facDef(P.flags.expelled) ? facDef(P.flags.expelled).lad : null);
  const lean = ['bandit', 'info', 'assassin', 'demon', 'shadow'].includes(lad) ? '흑도' : lad === 'clan' ? '세가' : P.career === 'merchant' || P.wealth >= 3000 ? '상인' : lad === 'guard' || P.career === 'scholar' || P.career === 'military' ? '관부' : P.wealth < 30 && !P.member ? '고아' : null;
  return { region: regionOf(P.home), originId: P.origin && P.origin.id, year: P.start ? P.start.y : P.year, lean, traits: P.traits.filter(t => !LIFE.MINOR_IDS.has(t.id) && t.good !== 0 && G.TRAITS.some(x => x.id === t.id) && t.tier !== '천품').map(t => t.id) };
};
LIFE.legendOf = function (P) {
  const m = mainArt(P);
  return { name: P.dharma || P.name, ep: P.epithet, born: P.start.y, died: P.start.y + P.age, realm: P.peak, place: P.home, art: m ? m.def.n : null, artDef: m && m.def.f === 'own' ? m.def : null, force: P.force ? { n: P.force.name, kind: P.force.kind, at: P.force.home, y: P.force.since, men: P.force.men } : null, end: P.end && P.end.name, grade: P.end && P.end.grade };
};

// ---------- 내보내기 ----------
LIFE.REALMS = REALMS; LIFE.GRADES = GRADES; LIFE.enterRealm = enterRealm; LIFE.ENL = ENL; LIFE.STAGES = STAGES; LIFE.BRANCH = BRANCH;
LIFE.CAPA=CAPA; LIFE.BASEV = BASEV; LIFE.MULT = MULT; LIFE.s12 = s12; LIFE.sungCap = sungCap; LIFE.mainArt = mainArt; LIFE.heartArt = heartArt; LIFE.baseOf = baseOf; LIFE.branchBase = branchBase; LIFE.statCap = statCap;
LIFE.effQi = effQi; LIFE.careerDef = careerDef; LIFE.facDef = facDef; LIFE.atText = atText; LIFE.stageOf = stageOf; LIFE.perceive = perceive;
LIFE.init = function () {
  if (LIFE.ready) return;
  LIFE.FAC_BY_LEN = (G.FACTIONS || []).slice().sort((a, b) => b.n.length - a.n.length);
  LIFE.MINOR_IDS = new Set((G.TRAITS_MINOR || []).map(t => t.id));
  LIFE.TPL_KIN_DONE = false;
  LIFE.TPL = (G.EVENT_TEMPLATES || []).concat(G.LIFEBOOK || [], G.ALLEYBOOK || [], G.HOMEBOOK || [], G.SPIRITBOOK || [], G.DUTYBOOK || [], G.WARBOOK || [], G.TRADEBOOK || [], ...Object.keys(G).filter(k => /^TRADE_[A-Z]+$/.test(k)).sort().flatMap(k => G[k] || []), /* 생업별 사건 책(data/trade_*.js) */ G.MURIMBOOK || [], G.MURIMBOOK2 || [], G.FACTIONBOOK || [], G.SECTBOOK || [], G.ORGBOOK || [], G.ORGBOOK2 || [], G.FORCEBOOK || [], G.HAZEBOOK || [], G.MURIMBOOK3 || [], G.MURIMBOOK4 || [], G.MURIMBOOK5 || [], G.STORYBOOK || [], G.CLICHEBOOK || [], G.MURIMBOOK6 || [], G.GENREBOOK || [], G.SCOPEBOOK || [], G.CAREERBOOK || [], G.HEIRBOOK || [], G.FACEBOOK || [], G.QIBOOK || [], G.TRAITBOOK || [], G.BENTBOOK || [] /* 성향 사건(data/bentevents.js) */, G.AGEBOOK || [], G.DEPTHBOOK || [], G.FLOWBOOK || [], G.STANDBOOK || [] /* 처지별 사건(T12) */, G.CROSSBOOK || [] /* 생업이 강호·관부와 얽히는 사건(T52) */, G.V2BOOK || [] /* ver 2 사건 책(data/v2book_*.js) */);
  // 이야기의 결(T61): 데이터에 tone이 없으면 data/tonebook.js 표에서 붙인다(처절·아름·잔혹·통쾌·일상)
  for (const t of LIFE.TPL) if (t && t.id && !t.tone && G.EVENT_TONE && G.EVENT_TONE[t.id]) t.tone = G.EVENT_TONE[t.id];
  // 여러 사건이 같은 선택지 객체를 나눠 쓴다(예: 공용 '지나친다'). 결과 이야기가 서로 덮이지 않게 사건마다 복사한다
  for (const t of LIFE.TPL) if (t && t.ch) { t.ch = t.ch.map(c => Object.assign({}, c)); t._nOrig = t.ch.length; }
  // 생업 사건은 한 생애에 한 번만 온다. 옛 책(scopebook·murimbook 등)의 생업 사건에 횟수 제한이 없어 '자물쇠 주문'·'상회의 자리'가 같은 글로 두세 번 떴다(2026-12-03)
  // 같은 이름의 사건이 같은 생업에 둘 있으면(새 책과 옛 책의 '대풍', '가뭄') 하나를 겪은 뒤 다른 하나는 오지 않는다. 이름이 달라도 같은 이야기인 짝도 함께 묶는다
  // 특수 길(독·색공·술법)의 단계 사건은 판정에 실패해도 길이 끊기지 않는다(2026-12-03). 실패 글이 "처음부터 다시 해야 한다"라고 하는데
  // 사건이 한 번뿐이라 2단계에 오른 생애가 없었다. 성공하면 제 조건(!flag:단계)이 닫으므로 세 번까지 다시 온다
  for (const t of LIFE.TPL) { if (!t || !t.need || !t.ch) continue; const c = String(t.need.cond || ''); const m = c.match(/!flag:((?:poison|charm|sorc)_\d)/); if (m && t.ch.some(x => x.dc > 0 && (x.ok || []).includes('mark:' + m[1]))) { t.max = null; t.need = Object.assign({}, t.need, { max: 3, retryPath: m[1] }); } }
  { const SAME_STORY = [['cb_sch_bribe', 'j_scholar_exam_bribe']], twin = {}, careerTpl = LIFE.TPL.filter(t => t && t.src === '생업' && t.need && t.need.career);
    for (const t of careerTpl) { if (t.need.retryPath) continue; if (t.max > 1) t.max = 1; if (t.need.max > 1) t.need = Object.assign({}, t.need, { max: 1 }); if (t.need.max == null && t.max == null) t.need.max = 1; for (const c of [].concat(t.need.career)) (twin[c + '|' + t.n] = twin[c + '|' + t.n] || []).push(t.id); }
    const pairs = Object.values(twin).filter(l => l.length > 1).concat(SAME_STORY), byId = new Map(careerTpl.map(t => [t.id, t]));
    for (const l of pairs) for (const id of l) { const t = byId.get(id); if (!t) continue; const no = l.filter(x => x !== id).map(x => '!did:' + x).join('&'); t.need = Object.assign({}, t.need, { cond: t.need.cond ? t.need.cond + '&' + no : no }); } }
  // 사실 조각 덧붙이기(data/factpatch.js): 자주 뜨는 사건에 보는 힘에 따른 단서와 그 단서로 열리는 선택지
  for (const t of LIFE.TPL) { if (t.need && t.need.mon) continue; const m = SEASON_MON[t.id] || (t.mo && t.mo.length ? [t.mo[0], t.mo[t.mo.length - 1]] : null) || seasonOfText(t.s); if (m) t.need = Object.assign({}, t.need, { mon: m }); }
  for (const [id, o] of Object.entries(G.FACTPATCH || {})) { const tp = LIFE.TPL.find(x => x.id === id); if (!tp || tp._fp) continue; tp._fp = true; if (o.hookContext) tp.hookContext = o.hookContext; tp.facts = (tp.facts || []).concat(o.facts || []); tp.ch = tp.ch.concat((o.add || []).map(c => Object.assign({}, c))); }
  // 사문 일과 사건의 비어 있던 결과 이야기(data/sectoutcomes.js): 원래 선택지 번호마다
  for (const [id, o] of Object.entries(G.SECT_R || {})) { const tp = LIFE.TPL.find(x => x.id === id); if (!tp) continue; for (const [i, r] of Object.entries(o)) { const c = tp.ch[+i]; if (c && !(c.r && (c.r.ok || Array.isArray(c.r)))) c.r = Object.assign({}, r); } }
  // 결과 이야기 덧입히기(data/outcomes.js): 선택마다 r(변주), base(효과 바꿈), 사건마다 add(선택 추가)
  for (const [id, o] of Object.entries(G.OUTCOMES || {})) {
    const tp = LIFE.TPL.find(x => x.id === id); if (!tp || tp._ov) continue; tp._ov = true;
    const nO = tp._nOrig ?? tp.ch.length, at = tp.ch.length; // 원래 선택지 수, 덧붙일 자리(사실 조각이 먼저 붙였으면 그 뒤)
    for (const c of o.add || []) tp.ch.push(Object.assign({ c: '없음', dc: 0, ok: [], bad: [], crit: [], fum: [] }, c));
    // o.ch의 번호는 원래 선택지 뒤에 o.add가 붙은 순서다. 사실 조각 선택지가 사이에 끼어도 결과가 제 선택지를 찾게 한다(2026-12-03 QA: 「숨어서 지켜본다」에 "해냈다." 한 줄)
    (o.ch || []).forEach((r, i) => { const c = tp.ch[i < nO ? i : at + (i - nO)]; if (!c || !r) return; if (r.base) { for (const k of ['ok', 'bad', 'crit', 'fum']) if (r.base[k]) c[k] = r.base[k]; } c.r = r; });
  }
  // 싸움 선택지의 상대(2026-12-15 감사): 상대를 따로 적지 않은 싸움은 사건의 {who}와 싸운다. 그런데 {who}가 지켜야 할 사람·의뢰인·같은 편인 사건이 서른여덟 있었다
  // (금분세수에서 막아선다를 고르자 지키던 고수를 죽였다). 이 표가 그 선택지에 진짜 상대(foe)를 세운다. c:'없음'은 싸움 판정 자체가 맞지 않는 것, spar는 대련. 찾기: tools/foe_audit.js
  { const FOE_FIX = [{"id": "xy_corrupt", "t": "밤에 찾아가 겁을 준다", "foe": "지현의 호위"}, {"id": "ms_errand", "t": "해낸다", "foe": "산 아래 흑도 무리"}, {"id": "wd_war_draft", "t": "따라간다", "foe": "적병"}, {"id": "wd_zhengmo", "t": "최전선에 선다", "foe": "마교 무사"}, {"id": "tr_sm_mu_wounded", "t": "끊어 주고 쫓아오는 자들을 막아선다", "foe": "추격해 온 자"}, {"id": "tr_sm_mu_sect", "t": "{who} 앞에서 내 칼로 시험을 보이고 조건을 고친다", "foe": "문파 제자", "spar": 1}, {"id": "tr_cr_mu_hidden", "t": "방을 짜고 그 집에 습격이 오면 돕겠다고 한다", "foe": "습격해 온 원수 문파 무인"}, {"id": "tr_fi_mu_sect", "t": "조건으로 수채와 맞설 때 나도 칼을 들겠다고 한다", "foe": "수채 두목"}, {"id": "tr_mk_r4_hostage", "t": "내가 직접 은신처로 들어간다", "foe": "은신처의 방회 칼잡이"}, {"id": "tr_mk_b_salt2", "t": "두목 앞의 칼 찬 사내 하나를 꺾어 보인다", "foe": "염방의 칼잡이"}, {"id": "h1_lodge", "t": "무공을 아는 몸이라 산막 앞에서 길을 막는다", "foe": "추격해 온 자"}, {"id": "to_mi_m5_war", "t": "정예를 직접 이끌고 무림맹과 함께 싸운다", "foe": "마교 무사"}, {"id": "to_eu_m2_guard", "t": "지붕 위에 숨어 밤을 새운다", "foe": "침전을 노리는 자객"}, {"id": "ts_t_mw_fugitive", "t": "{who}와 함께 포졸들을 막아선다", "foe": "관문 포졸"}, {"id": "cg_d_family", "t": "무인들과 맞선다", "foe": "아들이 데려온 무인"}, {"id": "m_sect_dispute", "t": "힘으로 눌러 칼을 거두게 한다", "foe": "맞선 문파 장로"}, {"id": "m_tax_collector", "t": "하졸들을 내쫓는다", "foe": "탐관오리의 하졸"}, {"id": "m_false_accused", "t": "옥을 깬다", "foe": "옥졸"}, {"id": "m_two_sect_heirs", "t": "대신 나선다", "foe": "상대 세가의 대리 무사"}, {"id": "m_retired_master", "t": "막아선다", "foe": "원수 집안 우두머리"}, {"id": "f_brother_wrong", "t": "끌고 나온다", "foe": "흑도 왈패"}, {"id": "n_ronin_brother", "t": "{who}와 함께 고개 산적에게서 몫을 되찾으러 간다", "foe": "고개 산적 두목"}, {"id": "j_farm_landlord", "t": "밤에 지주를 찾아간다", "foe": "지주의 하인"}, {"id": "x_black_tribute", "t": "가게를 부순다", "c": "없음"}, {"id": "ob_bandit_sado_call", "t": "내가 직접 가는 것으로 대신한다", "foe": "정파 무사"}, {"id": "ob_assassin_target_good", "t": "호족을 대신 친다", "foe": "호족"}, {"id": "s4_rain_shelter", "t": "쫓기는 자 편에 선다", "foe": "쫓는 자"}, {"id": "s4_rain_shelter", "t": "쫓는 자 편에 선다", "foe": "쫓기는 자"}, {"id": "s4_exile_prince", "t": "뒤를 지켜 준다", "foe": "귀공자를 쫓는 자객"}, {"id": "cl_bimu_bride", "t": "비무대에 오른다", "foe": "비무대의 도전자", "spar": 1}, {"id": "cl_tournament_invite", "t": "참가한다", "foe": "대회의 고수", "spar": 1}, {"id": "cl_last_job", "t": "마지막 일을 맡는다", "foe": "마지막 일의 상대"}, {"id": "lk_a_y_banner", "t": "창술로 뽑아 달라고 청한다", "foe": "창 잘 쓰는 고참", "spar": 1}, {"id": "lk_a_a_magistrate", "t": "밤에 옥을 깨고 남편을 빼낸다", "foe": "옥졸"}, {"id": "lk_b_a_parade", "t": "도독 앞에서 창술을 펼쳐 눈에 띈다", "foe": "교위의 심복", "spar": 1}, {"id": "sp_patron_night", "t": "활잡이의 시위부터 끊고 {who}에게 머릿수가 모자라다고 알린다", "foe": "채주 쪽 활잡이"}, {"id": "md_outsiders", "t": "본보기로 하나를 벤다", "c": "없음"}, {"id": "ag_ev_retired", "t": "걸어 둔 칼을 내린다", "foe": "사문을 친 적"}];
    const byId = {}; for (const t of LIFE.TPL) byId[t.id] = t;
    for (const x of FOE_FIX) { const t = byId[x.id]; const c = t && (t.ch || []).find(c => c.t === x.t && c.c === '싸움'); if (!c) continue; if (x.c) c.c = x.c; if (x.foe) c.foe = x.foe; if (x.spar) c.spar = true; } }
  // 부모 문장 표시(15단계 2-1): 사건 문장·선택지에 부모가 나오면 그 부모가 있어야 뽑힌다. family 지정 사건은 따로 본다
  for (const t of LIFE.TPL) { if (t.who && t.who.k === 'family') continue; t._kin = myKinIn([t.s, ...(t.ch || []).map(c => c.t)].join(' '));
    /* 집안이 있어야 하는 일(제사·족보·집안 어른·할머니 이야기): 대본 갈래까지 본다. 고아로 자란 사람에게는 오지 않는다(2026-12-09 감사: 신단에 바쳐진 고아에게 집안 제사·할머니) */
    const sc = LIFE.SCENES && LIFE.SCENES[t.id], all = [t.s, ...(t.ch || []).map(c => c.t), ...((sc && [].concat(sc.s || [])) || [])].join(' ');
    t._home = HOME_TXT.test(all);
    { const g = []; if (/할머니|할미/.test(all.replace(/외할머니/g, ''))) g.push('할머니'); if (/외할머니/.test(all)) g.push('외할머니'); if (/할아버지/.test(all.replace(/외할아버지/g, ''))) g.push('할아버지'); if (/외할아버지/.test(all)) g.push('외할아버지'); if (g.length) t._gran = g; } }
  LIFE.CLAN_SUR = new Set(G.FACTIONS.filter(f => f.sur).map(f => f.sur));
  LIFE.BIG = new Set(G.BIG_CITIES || []);
  LIFE.ARTS_BY_F = {}; LIFE.ARTS_BY_G = [[], [], [], [], [], []];
  for (const a of G.ARTS) { (LIFE.ARTS_BY_F[a.f] = LIFE.ARTS_BY_F[a.f] || []).push(a); const gi = GRADES.indexOf(a.g); if (gi >= 0) LIFE.ARTS_BY_G[gi].push(a); }
  LIFE.FREE_HEART = (LIFE.ARTS_BY_F.free || []).filter(a => a.role === '심법' && a.g === '삼류');
  if (!LIFE.FREE_HEART.length) LIFE.FREE_HEART = LIFE.ARTS_BY_G[0].filter(a => a.role === '심법');
  LIFE.FOUNDERS = G.FOUNDERS || { shaolin: '발타', wudang: '장삼봉', huashan: '청허자', gaibang: '연무백', qingcheng: '송학도인', zhongnan: '운허진인', emei: '정연 사태', diancang: '단목휘', kunlun: '백운자', kongtong: '철벽진인', bailian: '모자원', quanzhen: '왕중양' };
  if (LIFE.F) LIFE.F.init(LIFE.TPL);
  if (LIFE.D) LIFE.D.init(LIFE.TPL);
  if (LIFE.V) LIFE.V.init();
  LIFE.ready = true;
};
// 17단계: engine/depth.js가 쓰는 내부 함수
// 조기 재능 보정은 일류까지다. 절정 이상은 나이만으로 올리거나 능력치를 채워 주지 않는다.
// 누구나 구하는 기초 무공(사용자 2026-12-03: 비급은 귀하게, 기초 무공과 병기술로 메운다)
const BASIC_ARTS = ['태조장권', '장권', '오행권', '삼재검법', '칠성검법', '육합창', '태조곤법', '개산도법'];
function paceUp(P) {
  if (!LIFE.T || !P.alive || P.flags.crippled || P.captivity) return;
  const target = Math.min(3, LIFE.T.paceFloor(P) || 0); if (target == null || P.realm >= target) return;
  const p = realmPractice(P);
  if (p.enteredYear === P.year || (P.realm >= 4 && P.stage < 2)) return;
  // 2026-12-15 감사: 여기서 스승 없이 심법(「몸이 스스로 운기하는 길」)과 일류 독공(「눈으로 한 번 본 초식」)을 지어내 주었다. 무공은 스승·사문·기연에서만 온다.
  // 배운 공격 무공이 없으면 누구나 배우는 기초 무공 하나만 어른들 틈에서 배우고(열 살부터), 그것도 안 되면 경지를 올리지 않는다
  if (!P.member && P.age < 10) return;
  if (P.realm < target && P.realm < 8) {
    const to = P.realm + 1, n = NEXT[to]; if (!n) return;
    const need = n[0] * LIFE.T.qiReq(P); P.capa = Math.max(P.capa, CAPA[P.realm] * mulOf(P, 'capa'), need * 1.1);
    if (effQi(P) < need) P.qi = Math.max(P.qi, need * 1.05 / Math.max(0.5, effQi(P) / Math.max(0.01, P.qi) || 1));
    if (P.enl < n[1]) { P.enl = n[1]; enlApt(P); say(P, `${ENL_LINE[P.enl] || ''} 깨달음이 왔다 — <b>${ENL[P.enl]}</b>.`.trim(), 'big'); }
    P.flow = Math.max(P.flow, n[4]);
    if (n[5]) P.gates[to] = true;
    const g = Math.max(n[2], COMMON_GRADE[to] || 0);
    let m = P.arts.filter(a => (a.def.roles || [a.def.role]).includes('공격') && gIdx(a.def.g) >= n[2]).sort((x, y) => gIdx(y.def.g) - gIdx(x.def.g))[0];
    if (!m) { const B = BASIC_ARTS.map(n => G.ARTS.find(a => a.n === n)).filter(Boolean); const def = B.length ? pk(P, B) : null; if (!def) return; learn(P, def, '마을 어른들 틈에 끼어 누구나 처음 배우는 기초부터 배우기 시작했다'); m = P.arts.find(a => a.def.n === def.n); }
    if (m) { m.lock = null; m.sung = Math.max(m.sung, artMax(m.def) * Math.min(1, n[3] / 12 + 0.05)); }
    enterRealm(P, to);
    say(P, `<b>${REALMS[P.realm]}</b>${P.realm < 4 ? ' 무인으로 인정받을 실력을 갖췄다.' : '의 경지에 올랐다!'} ${pk(P, ['남들이 몇 해를 들이는 문턱을 몇 달 만에 넘었다.', '막힌 곳이 처음부터 없었던 것처럼 기운이 흘렀다.', '같이 배우던 이들이 말을 잃었다.'])}`, 'realm');
    if (P.realm >= 2 && !P.flags['react' + P.realm]) P.flags['react' + P.realm] = P.year + 1;
    P.events.push(`${P.age}세에 ${REALMS[P.realm]}에 올랐다`);
    if (P.realm > P.peak) P.peak = P.realm;
    P.flags.tierUp = true;
  }
}
LIFE.paceUp = paceUp;
// ---------- 사건의 출처(2026-12-13 v2 사건 체계 개편) ----------
// 질문이 어느 사건에서 나왔는지 알 수 있게 생성기에 들어갈 때 이름을 쌓고 나올 때 뺀다. 싸움·난전·담판처럼 사건 안의 작은 갈림길은
// 바깥 사건의 갈래를 따른다(v2/engine/evtax.js가 쌓인 이름을 읽어 갈래·꼴·단계·연관·무게를 정한다). 저장되는 P에는 남기지 않는다
const SRC_STACK = new WeakMap();
LIFE.srcOf = P => (P && SRC_STACK.get(P)) || [];
LIFE.srcPush = (P, id) => { if (!P || typeof P !== 'object') return -1; let S = SRC_STACK.get(P); if (!S) SRC_STACK.set(P, S = []); if (S.length > 60) S.length = 0; S.push(id); return S.length - 1; };
LIFE.srcPop = (P, n) => { const S = P && SRC_STACK.get(P); if (S && n >= 0 && n < S.length) S.length = n; };
function srcWrap(name, fn, idf) { return function* (P) { const n = LIFE.srcPush(P, idf ? idf.apply(null, arguments) : name); try { return yield* fn.apply(this, arguments); } finally { LIFE.srcPop(P, n); } }; }
commitYear = srcWrap('commitYear', commitYear); fight = srcWrap('fight', fight); recruitGo = srcWrap('recruitGo', recruitGo); birth = srcWrap('birth', birth); earlyYear = srcWrap('earlyYear', earlyYear); storyFx = srcWrap('storyFx', storyFx); sagaYear = srcWrap('sagaYear', sagaYear); bigProposal = srcWrap('bigProposal', bigProposal); ventureYear = srcWrap('ventureYear', ventureYear); mediateOffer = srcWrap('mediateOffer', mediateOffer); proposalYear = srcWrap('proposalYear', proposalYear); capture = srcWrap('capture', capture); captivityYear = srcWrap('captivityYear', captivityYear); localCrisis = srcWrap('localCrisis', localCrisis); rescueYear = srcWrap('rescueYear', rescueYear); runTpl = srcWrap('runTpl', runTpl, (P, t) => 'tpl:' + (t && t.id)); runTplBody = srcWrap('runTplBody', runTplBody, (P, t) => 'tplb:' + (t && t.id)); regardAfter = srcWrap('regardAfter', regardAfter); applyFx = srcWrap('applyFx', applyFx); eatPill = srcWrap('eatPill', eatPill); pillStashYear = srcWrap('pillStashYear', pillStashYear); pathEvents = srcWrap('pathEvents', pathEvents); invitations = srcWrap('invitations', invitations); breakYear = srcWrap('breakYear', breakYear); careerYear = srcWrap('careerYear', careerYear); careerPromote = srcWrap('careerPromote', careerPromote); seatOffer = srcWrap('seatOffer', seatOffer); worldYear = srcWrap('worldYear', worldYear); notice = srcWrap('notice', notice); warCall = srcWrap('warCall', warCall); threadYear = srcWrap('threadYear', threadYear); sectSortie = srcWrap('sectSortie', sectSortie); incident = srcWrap('incident', incident); havocAtHome = srcWrap('havocAtHome', havocAtHome); groupFight = srcWrap('groupFight', groupFight); warRun = srcWrap('warRun', warRun); rumorYear = srcWrap('rumorYear', rumorYear); turfBounty = srcWrap('turfBounty', turfBounty); rumorHear = srcWrap('rumorHear', rumorHear); rumorStep = srcWrap('rumorStep', rumorStep); realmGap = srcWrap('realmGap', realmGap); fightAsk = srcWrap('fightAsk', fightAsk); singleYear = srcWrap('singleYear', singleYear); tourney = srcWrap('tourney', tourney); sponsorTourney = srcWrap('sponsorTourney', sponsorTourney); tourneyYear = srcWrap('tourneyYear', tourneyYear); leaveGate = srcWrap('leaveGate', leaveGate); doAction = srcWrap('doAction', doAction, (P, id) => 'act:' + id); doShop = srcWrap('doShop', doShop); buyManual = srcWrap('buyManual', buyManual); leadAnswer = srcWrap('leadAnswer', leadAnswer); leadStep = srcWrap('leadStep', leadStep); pickCand = srcWrap('pickCand', pickCand); meetSomeone = srcWrap('meetSomeone', meetSomeone); loveStep = srcWrap('loveStep', loveStep); wed = srcWrap('wed', wed); matchmaking = srcWrap('matchmaking', matchmaking); bondStep = srcWrap('bondStep', bondStep); visitGo = srcWrap('visitGo', visitGo); npcYear = srcWrap('npcYear', npcYear); spareAsk = srcWrap('spareAsk', spareAsk); askLessonFrom = srcWrap('askLessonFrom', askLessonFrom); gateGuard = srcWrap('gateGuard', gateGuard); hookEvent = srcWrap('hookEvent', hookEvent, (P, h) => 'hook:' + (h && h.k)); seekMaster = srcWrap('seekMaster', seekMaster); askMaster = srcWrap('askMaster', askMaster); mercenary = srcWrap('mercenary', mercenary); opportunity = srcWrap('opportunity', opportunity); squadFight = srcWrap('squadFight', squadFight); oath = srcWrap('oath', oath); postsYear = srcWrap('postsYear', postsYear); dreadYear = srcWrap('dreadYear', dreadYear); forceBizYear = srcWrap('forceBizYear', forceBizYear); raidLair = srcWrap('raidLair', raidLair); threatYear = srcWrap('threatYear', threatYear); allyYear = srcWrap('allyYear', allyYear); projectYear = srcWrap('projectYear', projectYear); travelStep = srcWrap('travelStep', travelStep); year = srcWrap('year', year); localSecret = srcWrap('localSecret', localSecret); secretEvent = srcWrap('secretEvent', secretEvent); storyYear = srcWrap('storyYear', storyYear); shadeYear = srcWrap('shadeYear', shadeYear); blackmail = srcWrap('blackmail', blackmail); realmReaction = srcWrap('realmReaction', realmReaction); archAsks = srcWrap('archAsks', archAsks);
LIFE._in = { abilityTry, breakYear, tourneyYear, localCrisis, sagaStart, sagaYear, npcLife, woundedTrainRoll, tameHurt, crippleByQi, fleeGap, fleeCut, settledIn, placeName, surge, realmPractice, effQi, NEXT, REQQI, statMod, notice, aptUp, heroScale, tplScale, inheritHouse, scene, standing, hasInfo, reveal, factionAlive, isHead, eatPill, orgBound, grow, sackForce, loot, afterBeatBacked, pickArtDef, memberOffers, squadFight, foeGroup, squadOf, placesInRange, nearFactions, know, eraOf, join, setCareer, sideOf, guestRealm, relHook, ladderOf, MAIM_BY, say, check, pk, wpick, J, money, moneyWord, menWord, clamp, fxAll, mulOf, hasTrait, baseOf, gainTrait, loseTrait, acqTrait, applyFx, runTpl, pickTpl, tplOk, makeNpc, meet, fleshOut, addHook, fightAsk, addFame, addAch, treatWound, relPeople, mainArt, artMax, s12, sungCap, oldAge, atText, moveTo, nearPlace, regionOf, rangeLevel, stageOf, COMMON_GRADE, REALMS, hurtMe, die, giveArt, repAdd, facDef, SEASON, familyOf, cond, makeEpithet, ladOf: typeof ladOf === 'function' ? ladOf : null, givePill, learn, accessGrade, gIdx, GRADES, revealTraits, legendNpc, perceive, fight, ENL, heartArt, factionArt, promote, sideOk, artReq, sungTxt, incident, hookEvent, seated };
Object.assign(LIFE._in, { nativeN, loveStep, relocate, foundForce, commandOf, warRun, isDemonArt, qn, byRole, wed, groupFight, wuwei, winP, sideOf, npcWuwei, myMen, allyHelp, loseMen, guessOdds, factionAlive, isHead, recallLine, agoText, pickOutcome, card, gradeOf, outlawFallout, gainMen, localCrisisAt: localCrisis, guessP, engOpt, engSense, planSlots, enlApt });
// ---------- 자동 진행의 성향(2026-12-09 사용자: 완전 무작위 말고 과감하게·안전하게 등 다섯 가지 + 몇 해) ----------
// 선택지 글(과 귀띔)의 낱말로 성향에 맞는 쪽에 무게를 싣는다. 무게만 기울일 뿐 운의 여지는 남긴다
const RISKY = /어렵|안 될|무서|위험|크게 열린|끝이다|죽|다칠|잃을/;
LIFE.AUTO_STYLES = [
  { k: '과감하게', d: '맞서고 쫓고 뛰어든다', pos: /싸운|싸우|맞서|맞선|맞받|덤빈|달려|들이친|전력|사생결단|정면|쫓|뒤를 밟|뛰어든|나선다|도전|받는다|몰아붙|단기결전|건다|깊은 산|들어간다|들어가서|올라|결판|절초|필살/, neg: /물러|지나친|돌아선|돌아간|하던 대로|피한|모른 척|숨어|숨는|거절|사양|그대로|남는다|안 간다|나서지 않/, risk: 0.5 },
  { k: '안전하게', d: '물러설 줄 알고 몸을 아낀다', pos: /물러|지나친|돌아선|돌아간|하던 대로|피한|모른 척|숨어|거절|사양|그대로|남는다|기다린|어른|사람을 불러|알린다|의원|요양|안 간다|나서지 않|장기전|버틴다/, neg: /사생결단|전력|덤빈|들이친|뛰어든|절초|필살|단기결전|건다|훔/, risk: -0.7 },
  { k: '의롭게', d: '약한 이를 돕고 약속을 지킨다', pos: /돕|도와|구한|구하러|살린|나눠|지킨|베푼|간병|일으켜|데려와|돌본|공양|용서|풀어 준|함께|갚|맺어|들어준|사정을 말|사과|바친다/, neg: /지나친|모른 척|빼앗|훔|베고 목|버린|혼자 집|내 몫만|도망친|팔아넘/, risk: 0 },
  { k: '실리를 좇아', d: '돈과 이득이 되는 쪽을 고른다', pos: /돈|값|흥정|사 온|장사|생업|보수|챙긴|거래|깎|살림|품삯|가져간|이문|일을 맡|호송|표행|가업|받아 둔|산다$/, neg: /나눠|공짜|베푼|사양|거절|공양|버린/, risk: 0 },
  { k: '무공에 매진', d: '수련과 깨달음을 먼저 둔다', pos: /수련|무공|초식|폐관|비무|연무|배운|익힌|막힌 대목|구결|산에 남아|전수|비급|깨달|다시 펼친|무림인|맞수|도전을 받/, neg: /집에 다녀|술|놀|노름|생업|장사|혼인|가업|과거를|출가/, risk: 0.2 },
];
LIFE.autoPick = function (P, opts, rnd) {
  const n = (opts || []).length, R = rnd || (P && P.R) || Math.random;
  if (!n) return 0;
  const st = P && P.autoStyle != null ? LIFE.AUTO_STYLES[P.autoStyle] : null;
  if (!st || n < 2) return Math.floor(R() * n);
  const txt = o => String(Array.isArray(o) ? o[0] : o && typeof o === 'object' ? (o.t || o.n || '') : o).replace(/<[^>]+>/g, '');
  const hint = o => String(Array.isArray(o) ? o[1] || '' : o && typeof o === 'object' ? (typeof o.h === 'string' ? o.h : '') : '').replace(/<[^>]+>/g, '');
  const w = opts.map(o => { const t = txt(o), h = hint(o); let sc = (st.pos.test(t) ? 1 : 0) - (st.neg.test(t) ? 1 : 0); if (st.risk && RISKY.test(h)) sc += st.risk; return Math.exp(1.6 * sc); });
  let r = R() * w.reduce((a, b) => a + b, 0);
  for (let k = 0; k < n; k++) if ((r -= w[k]) <= 0) return k;
  return n - 1;
};
G.LIFE = LIFE;
})(typeof window !== 'undefined' ? window : globalThis);
