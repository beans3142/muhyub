// 무공 고도화(2026-12-07, docs/p29-forms.md): 종류별 결, 성마다 필요한 몸·내공·병기술, 갈래 활용률, 초식, 성마다 오르는 스탯, 싸움에서 펼치는 초식.
// 무공 데이터(data/arts.js)는 그대로 두고, 종류·등급·묘리·이름에서 규칙으로 뽑는다. life.js·scene.js가 LIFE.F의 함수를 연결 지점에서 부른다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const F = LIFE.FM = {};

// ---------- 종류의 결 ----------
// fam 갈래 이름, need [스탯, 가중] 성 요구(주 스탯이 앞), wpn 병기술 갈래(engine/arms.js), words 초식 뒷말(마지막 넷은 절초 쪽), kind 초식 성질 순서
const FAM = {
  검: { fam: '검법', need: [['정교', 1], ['유연', 0.8], ['반응', 0.6]], words: ['일섬', '낙화', '비홍', '관일', '회류', '분광', '횡소', '직도', '유성', '천망', '단천', '귀원'] },
  도: { fam: '도법', need: [['근력', 1], ['근질', 0.8], ['발경', 0.7]], words: ['개산', '횡참', '열풍', '회선', '분운', '단류', '벽력', '낙뢰', '혈랑', '단악', '파천', '패천'] },
  부: { fam: '부법', need: [['근력', 1], ['근질', 0.8], ['체력', 0.6]], words: ['개산', '벽산', '횡참', '회선', '분석', '단목', '붕운', '열지', '낙뢰', '단악', '파천', '개천'] },
  권: { fam: '권법', need: [['근력', 1], ['체력', 0.8], ['강골', 0.7]], words: ['직권', '복호', '쌍룡', '연환', '충천', '철벽', '맹호', '붕산', '진산', '파산', '천붕', '귀일'] },
  장: { fam: '장법', need: [['발경', 1], ['유연', 0.8], ['정교', 0.6]], words: ['추운', '쌍장', '낙엽', '회풍', '유수', '벽공', '탁탑', '번천', '천라', '붕운', '현천', '만상'] },
  지: { fam: '지법', need: [['정교', 1], ['발경', 0.8], ['수읽기', 0.6]], words: ['점성', '탄지', '관혈', '연주', '섬영', '비성', '일점', '파심', '낙성', '천침', '무형', '귀원'] },
  조: { fam: '조법', need: [['근력', 1], ['정교', 0.8], ['근질', 0.6]], words: ['금나', '응비', '호조', '분근', '회수', '쌍구', '착골', '쇄골', '천라', '탈혼', '파갑', '귀령'] },
  각: { fam: '각법', need: [['순발', 1], ['유연', 0.8], ['근력', 0.6]], words: ['탄퇴', '선풍', '원앙', '비연', '회선', '낙엽', '횡소', '연환', '충천', '파산', '천각', '귀영'] },
  퇴: { fam: '퇴법', need: [['순발', 1], ['유연', 0.8], ['근력', 0.6]], words: ['탄퇴', '선풍', '원앙', '비연', '회선', '낙엽', '횡소', '연환', '충천', '파산', '천각', '귀영'] },
  창: { fam: '창법', need: [['근력', 1], ['유연', 0.8], ['체력', 0.6]], words: ['일점', '난나', '회마', '이화', '백조', '횡소', '파진', '유성', '천군', '낙일', '탈명', '귀종'] },
  봉: { fam: '봉법', need: [['근력', 1], ['체력', 0.8], ['강골', 0.6]], words: ['횡소', '벽산', '회선', '봉천', '타구', '제미', '파진', '붕운', '천군', '낙일', '진산', '귀종'] },
  편: { fam: '편법', need: [['유연', 1], ['정교', 0.8], ['반응', 0.6]], words: ['영사', '회권', '비룡', '쇄쇄', '연환', '낙영', '백사', '회선', '천망', '쇄심', '탈명', '귀소'] },
  암기: { fam: '암기술', need: [['정교', 1], ['반응', 0.8], ['수읽기', 0.6]], words: ['유성', '비연', '연주', '낙화', '섬광', '회선', '천라', '무영', '만천', '폭우', '탈혼', '귀일'] },
  보법: { fam: '보법', need: [['순발', 1], ['반응', 0.8]], words: ['운보', '칠성', '비연', '유영', '회선', '섬영', '표홍', '횡행', '능공', '이형', '허공', '귀원'] },
  신법: { fam: '신법', need: [['반응', 1], ['유연', 0.8]], words: ['유영', '비연', '회선', '섬영', '전신', '표홍', '환영', '이형', '능공', '분광', '허공', '귀원'] },
  경공: { fam: '경공', need: [['지속', 1], ['순발', 0.8]], words: ['답설', '비연', '초상', '등평', '표홍', '유운', '횡행', '능공', '천리', '어풍', '허공', '귀원'] },
  외공: { fam: '외공', need: [['강골', 1], ['근질', 0.8], ['체력', 0.7]], words: ['철피', '철골', '반탄', '진산', '철갑', '호신', '강체', '불동', '반진', '금강', '불괴', '귀원'] },
  진법: { fam: '진법', need: [['지략', 1], ['수읽기', 0.7]], words: ['포위', '회전', '연환', '유인', '분진', '합격', '사상', '팔괘', '천라', '지망', '구궁', '귀일'] },
  독공: { fam: '독공', need: [['학식', 1], ['정교', 0.7]], words: ['산독', '연주', '침골', '부식', '미혼', '탈백', '혈독', '천라', '만독', '무형', '절명', '귀원'] },
  음공: { fam: '음공', need: [['체력', 1], ['발경', 0.7]], words: ['진음', '탈혼', '파음', '회음', '연주', '섭심', '사자', '천뢰', '멸음', '무음', '천마', '귀원'] },
  심법: { fam: '심법', need: [['이해', 1], ['정신력', 0.6]] },
  잡술: { fam: '잡술', need: [['정교', 1]] },
};
const famOf = def => FAM[def.k] || FAM.잡술;
F.famOf = famOf;
// 스탯마다 쓰이는 크기가 다르다(시뮬레이션으로 잰 절정 무인의 바탕값 ÷ 100). 같은 「상승 12성」이라도 근력 61과 정교 129를 같은 잣대로 재지 않는다
const NORM = { 근력: 0.65, 근질: 0.45, 발경: 0.2, 순발: 0.55, 지속: 0.55, 반응: 1.0, 체력: 0.6, 강골: 0.6, 회복: 0.8, 정교: 1.2, 유연: 1.05, 수읽기: 1.0, 이해: 1.2, 지략: 0.9, 학식: 0.9, 정신력: 0.9, 의지: 0.9, 성품: 0.9 };
const GM = [0.5, 0.65, 0.8, 1.0, 1.2, 1.35]; // 등급 잣대: 상승 대성 = 절정 무인의 보통 몸
const QN = [0, 3, 12, 40, 100, 200]; // 대성에 드는 내공(년)
const WPN = [25, 35, 45, 60, 72, 80]; // 대성에 드는 병기술(engine/arms.js 0~100)

const gi = def => Math.max(0, I().gIdx(def.g));
const maxOf = def => I().artMax(def);
const isHeart = def => def.k === '심법' || def.role === '심법';
// 성 s(그 무공의 단위: 성 또는 층)에 필요한 것들
F.needAt = function (def, s) {
  const g = gi(def), mx = maxOf(def), t = Math.max(0, Math.min(1, s / mx)), out = [];
  if (s <= 1) return out; // 1성은 누구나 시작한다
  for (const [st, w] of famOf(def).need) out.push({ k: st, v: Math.round(100 * (NORM[st] || 0.9) * GM[g] * Math.pow(t, 1.1) * w) });
  const qn = +(QN[g] * Math.pow(t, 1.2) * (isHeart(def) ? 0.8 : 1)).toFixed(1); if (qn >= 1) out.push({ k: '내공', v: qn, unit: '년' });
  const wg = LIFE.W && LIFE.W.grp(def.k); if (wg && t > 0.25) out.push({ k: ({ 검: '검술', 도: '도술', 창: '창술', 권: '권술', 각: '각법', 암기: '암기술' })[wg] || wg, wg, v: Math.round(WPN[g] * t) });
  return out;
};
const haveOf = (P, n) => n.k === '내공' ? I().effQi(P) : n.wg ? (LIFE.W ? LIFE.W.val(P, n.wg) : 0) : I().baseOf(P, n.k);
// 다음 성의 문턱: 모자란 것 목록
F.missing = function (P, a) {
  const s = Math.floor(a.sung) + 1; if (s > maxOf(a.def)) return [];
  return F.needAt(a.def, s).filter(n => haveOf(P, n) < n.v).map(n => Object.assign({ have: haveOf(P, n) }, n));
};
// 성 오름 배율: 하나 모자라면 0.4, 둘이면 0.25, 셋 이상 0.15. 처음 막힌 성에서 한 번 알린다
F.slow = function (P, a) {
  if (!a || a.lock) return 1;
  const miss = F.missing(P, a); if (!miss.length) { if (a.fBlock) a.fBlock = null; return 1; }
  const s = Math.floor(a.sung) + 1;
  if (!a.fBlock || a.fBlock !== s) { a.fBlock = s; const w = miss.map(n => n.k).join('·'); I().say(P, `「${a.def.n}」 ${s}${isHeart(a.def) ? '층' : '성'}의 문턱: ${I().J(w, '이가')} 받쳐 주지 않아 진척이 더디다.`, 'muted'); }
  return miss.length >= 3 ? 0.15 : miss.length === 2 ? 0.25 : 0.4;
};

// ---------- 갈래 활용률 ----------
const BR5 = ['힘', '속도', '맷집', '기술', '지능'];
const MY_UTIL = { 쾌: { 속도: 1.35, 힘: 0.8 }, 강: { 힘: 1.35, 속도: 0.85 }, 중: { 힘: 1.25, 맷집: 1.15, 속도: 0.8 }, 유: { 기술: 1.25, 맷집: 1.1, 힘: 0.8 }, 변: { 기술: 1.3, 지능: 1.2, 힘: 0.85 }, 환: { 속도: 1.15, 기술: 1.15, 맷집: 0.85 }, 둔: { 맷집: 1.4, 속도: 0.75 }, 절: { 기술: 1.2, 힘: 1.2, 맷집: 0.8 }, 패: { 힘: 1.4, 기술: 0.85 }, 폭: { 힘: 1.3, 속도: 1.1, 기술: 0.8 } };
// 무공 하나가 각 갈래를 몇 %로 쓰나: 묘리가 기울이고, 성취가 깊을수록 다 쓴다(1성 55% → 대성 100%, 대성이면 주 갈래 극대화 ×1.15)
F.util = function (def, s12) {
  const my = (def.my || [])[0], mu = MY_UTIL[my] || {}, k = Math.max(0, Math.min(12, s12 == null ? 12 : s12));
  const base = 0.55 + 0.45 * k / 12, out = {};
  let top = null; for (const b of BR5) { out[b] = (mu[b] || 1) * base; if (!top || out[b] > out[top]) top = b; }
  if (k >= 12 && top) out[top] *= 1.15;
  return out;
};
// wuwei의 몸 항 가중치: 종류 가중치(KIND_W)에 활용률을 곱한다
F.weights = function (P, m, kw) {
  if (!m) return kw;
  const u = F.util(m.def, I().s12(m));
  return kw.map((w, i) => w * u[BR5[i]]);
};

// ---------- 초식 ----------
const N_FORMS = [3, 5, 7, 9, 12, 12];
const KIND_SEQ = { 공격: ['공', '공', '변', '수', '공', '변', '공', '수', '변', '공', '살', '살'], 경신: ['수', '변', '수', '변', '수', '변', '수', '변', '수', '변', '살', '살'], 방어: ['수', '수', '수', '수', '수', '수', '수', '수', '수', '수', '살', '살'], 잡: ['변', '변', '변', '변', '변', '변', '변', '변', '변', '변', '살', '살'] };
const KIND_N = { 공: '공세', 수: '수비', 변: '변초', 살: '절초' };
// 실제로 이름이 전해지는 몇 무공은 그 이름을 쓴다(오행권의 벽·찬·붕·포·횡, 창술의 란·나·찰, 삼재검법의 천·지·인)
const KNOWN = {
  삼재검법: ['천재식', '지재식', '인재식'],
  오행권: ['벽권(쪼개기)', '찬권(뚫기)', '붕권(찌르기)', '포권(때리기)', '횡권(가로지르기)'],
  '란나찰 창법': ['란(막기)', '나(감아 누르기)', '찰(찌르기)'],
  나한권: ['나한헌과', '나한탁탑', '나한복호'],
  태조장권: ['금계독립', '탐마세', '칠성권'],
  장권: ['궁보충권', '마보가타', '등각충권'],
  십이로담퇴: ['일로 순보', '삼로 십자', '십이로 반신'],
  팔괘장: ['단환장', '쌍환장', '순세장', '배신장', '번신장'],
  형의권: ['벽권', '찬권', '붕권', '포권', '횡권'],
  태극권: ['람작미', '단편', '백학량시', '누슬요보', '수휘비파', '반란추', '여봉사폐'],
  영춘권: ['소념두', '심교', '표지', '목인장', '팔참도'],
};
const ROOT_CUT = /(신공|대법|검법|도법|창법|봉법|권법|장법|지법|조법|각법|퇴법|편법|부법|보법|신법|비도술|암기술|경공|심법|기공|검결|도결|수법|권|장|검|도|창|봉|지|조|각|퇴|편|공|법|술|식|결|보|수|침|표)$/;
function rootOf(n) { let r = String(n).replace(/\s.*$/, '').replace(/^(십이로|칠십이식|이십사수|삼십육|십팔로|십팔|칠십이)/, ''); for (let i = 0; i < 2 && ROOT_CUT.test(r) && r.length > 2; i++) r = r.replace(ROOT_CUT, ''); return r.slice(0, 2); }
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const NUM = ['일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십', '십일', '십이'];
const FX_LINE = { 일격: '첫 수에 모든 힘을 싣는다', 연환: '쉬지 않고 이어 친다', 선수: '상대보다 반 박자 먼저 나간다', 파갑: '막는 손과 병기를 부순다', 환영: '그림자가 여럿으로 갈린다', 회피: '몸을 비켜 흘린다', 둔화: '상대의 발을 무겁게 한다', 마비: '혈을 짚어 손발을 굳힌다', 반탄: '받은 힘을 되돌린다', 호신: '기운으로 몸을 두른다', 중독: '독기를 스며들게 한다', 화상: '열기로 살을 태운다', 출혈: '깊이 베어 피를 쏟게 한다', 위압: '기세로 짓누른다', 탈혼: '정신을 흔든다', 흡기: '상대의 기운을 빨아들인다' };
const KIND_LINE = { 공: '정면으로 파고드는 공세', 수: '받아 흘리며 틈을 만드는 수비', 변: '허초로 속이고 실초로 찌르는 변초', 살: '모든 것을 싣는 절초' };
// 무공의 초식 목록(한 번 만들면 def에 붙여 둔다)
F.forms = function (def) {
  if (!def || isHeart(def) || def.k === '잡술' || def.role === '잡') return []; // 심법은 층, 잡술(역용·축골·은신 …)은 숙련만 있다
  if (def._forms) return def._forms;
  const g = gi(def), mx = maxOf(def), role = (def.roles || [def.role])[0] || '공격';
  const known = KNOWN[def.n];
  const n = known ? known.length : (def.basic ? 3 : N_FORMS[g]);
  const fam = famOf(def), words = fam.words || FAM.잡술.words || ['일식'];
  const seq = KIND_SEQ[role] || KIND_SEQ.공격;
  const root = rootOf(def.n), h = hash(def.n);
  // 뒷말은 무공마다 다른 차례로 섞고(이름에서 얻은 수), 절초는 마지막 넷 중 하나. 뿌리말과 같은 뒷말은 뺀다(타구타구)
  const ok = w => w !== root && !root.includes(w) && !w.includes(root);
  const fin0 = words.slice(-4).filter(ok), finW = fin0[h % Math.max(1, fin0.length)] || words[words.length - 1];
  const order = words.slice(0, -4).filter(ok).sort((x, y) => hash(def.n + x) - hash(def.n + y)).concat(words.slice(-4).filter(w => ok(w) && w !== finW));
  const out = [];
  for (let i = 0; i < n; i++) {
    const last = i === n - 1 && n >= 5, s0 = seq[Math.floor(i * (seq.length - 2) / Math.max(1, n - 1))], t = last ? '살' : s0 === '살' ? '공' : s0;
    const w = known ? null : last ? finW : order[i % Math.max(1, order.length)];
    const nm = known ? known[i] : `${root}${w}`;
    const at = Math.max(1, Math.round((i + 1) * mx / n));
    const fx = (def.fx || [])[i % Math.max(1, (def.fx || []).length)] || null;
    out.push({ i, n: nm, title: `제${NUM[i] || i + 1}식 ${nm}`, t, at, fx: t === '살' || (fx && i % 2 === 1) ? fx : null, pow: +(0.25 + 0.06 * g + (t === '살' ? 0.35 : t === '변' ? 0.1 : 0)).toFixed(2) });
  }
  // 이름이 겹치면 뒤에 붙은 것을 바꾼다
  const seen = new Set(); for (const f of out) { while (seen.has(f.n) && !known) { f.n = f.n + '세'; f.title = f.title.replace(/[^ ]+$/, f.n); } seen.add(f.n); }
  return (def._forms = LIFE.QC ? LIFE.QC.markForms(def, out) : out);
};
F.formLine = f => `${KIND_LINE[f.t]}${f.fx && FX_LINE[f.fx] ? ` — ${FX_LINE[f.fx]}` : ''}`;
F.unlocked = a => F.forms(a.def).filter(f => a.sung + 1e-9 >= f.at);
F.KIND_N = KIND_N;

// ---------- 성이 오를 때 ----------
// 성(층) 하나마다 그 무공이 단련하는 스탯(def.gr)이 조금씩 오르고, 새 초식이 열린다
F.onSung = function (P, a, before12, after12) {
  const mx = maxOf(a.def), b = Math.floor(before12 / 12 * mx + 1e-9), e = Math.floor(after12 / 12 * mx + 1e-9);
  if (e <= b) return;
  const i = I(), rate = 0.015 * (1 + gi(a.def) * 0.3);
  for (let s = b + 1; s <= e; s++) for (const st of a.def.gr || []) i.grow(P, st, rate);
  if (e >= mx && b < mx && LIFE.CP) LIFE.CP.onMaster(P, a); // 대성하면 그 갈래의 무공 특성(engine/power.js)
  for (const f of F.forms(a.def)) if (f.at > b && f.at <= e) {
    i.say(P, `「${a.def.n}」 ${f.title}${i.J(f.n, '을를').slice(-1)} 손에 넣었다. ${KIND_N[f.t]}다.${f.q && LIFE.QC ? (LIFE.QC.canForm(P, f) ? ` 기를 실어 내보내는 초식이다(${LIFE.QC.tool(a.def.k)[1]}).` : ' 다만 기를 몸 밖으로 내보내는 초식이라, 기 발출의 벽을 넘기 전에는 형만 흉내 낼 뿐이다.') : ''}`, f.t === '살' ? 'big' : 'art');
    if (f.t === '살') (P.events || []).push(`${P.age}세에 「${a.def.n}」의 절초 「${f.n}」를 깨쳤다`);
  }
};

// ---------- 싸움에서 ----------
// 장면 싸움(engine/scene.js)의 선택지로 쓰는 초식: 교전에는 공세·변초, 밀릴 때는 수비, 마지막 한 수에는 절초
F.pick = function (P, kind) {
  const m = I().mainArt(P); if (!m) return null;
  const l = F.unlocked(m).filter(f => !LIFE.QC || LIFE.QC.canForm(P, f)); if (!l.length) return null;
  const want = kind === '살' ? ['살'] : kind === '수' ? ['수'] : ['변', '공'];
  const c = l.filter(f => want.includes(f.t)); if (!c.length) return null;
  return { art: m, f: c[c.length - 1] };
};
// 초식을 펼친다: 그 무공의 주 스탯 판정. 성공하면 기세(m)를 크게 민다. 쓸수록 손에 붙는다(a.fu: 초식별 쓴 횟수)
F.use = function (P, pk, foe) {
  const i = I(), { art, f } = pk, st = famOf(art.def).need[0][0];
  const fu = art.fu || (art.fu = {}); fu[f.n] = (fu[f.n] || 0) + 1;
  if (LIFE.AG) LIFE.AG.onUse(P, art);
  const skill = Math.min(15, fu[f.n] * 1.5) + (i.s12(art) - f.at / maxOf(art.def) * 12) * 2;
  const r = i.check(P, st, f.t === '살' ? 55 : 45, skill);
  const name = `「${f.n}」`;
  const lineOk = { 공: `${name}! ${foe}의 정면으로 파고들었다. 막는 손이 한 박자 늦었다.`, 변: `${name}. 허초에 ${foe}의 칼끝이 따라오는 순간 실초가 옆구리를 노렸다.`, 수: `${name}. 들어오는 수를 받아 흘리자 ${foe}의 자세가 무너졌다.`, 살: `절초 ${name}. 모든 기운을 실은 한 수가 ${foe}의 방어를 꿰뚫었다.` };
  const lineNg = { 공: `${name}${i.J(f.n, '을를').slice(-1)} 펼쳤지만 ${i.J(foe, '이가')} 읽고 있었다.`, 변: `${name}의 허초가 먹히지 않았다. ${i.J(foe, '은는')} 눈 하나 깜빡이지 않았다.`, 수: `${name}로 받으려 했지만 힘에 밀려 손목이 저렸다.`, 살: `절초 ${name}${i.J(f.n, '이가').slice(-1)} 허공을 갈랐다. 크게 열린 몸으로 ${foe}의 반격이 들어왔다.` };
  const fxNote = (r.ok && f.fx && FX_LINE[f.fx] ? ` (${FX_LINE[f.fx]})` : '') + (r.ok && f.q && LIFE.QC ? (LIFE.QC.lv(P) >= 5 ? ` ${i.J(LIFE.QC.tool(art.def.k)[2], '이가')} 실린 한 수였다.` : ` 초식 끝에서 ${i.J(LIFE.QC.tool(art.def.k)[1], '이가')} 뻗어 나갔다.`) : '');
  i.say(P, (r.ok ? lineOk[f.t] : lineNg[f.t]) + fxNote, r.ok ? (f.t === '살' ? 'big' : 'ok') : 'ng');
  if (fu[f.n] === 10) i.say(P, `${name}${i.J(f.n, '이가').slice(-1)} 이제 생각보다 손이 먼저 나간다.`, 'art');
  const qm = f.q && LIFE.QC ? (LIFE.QC.lv(P) >= 5 ? 1.5 : 1.3) : 1;
  const d = r.ok ? f.pow * qm * (r.crit ? 1.6 : 1) + (f.fx ? 0.1 : 0) : -(f.t === '살' ? 0.9 : 0.25);
  return { ok: r.ok, d };
};
// 자동 싸움에서 이긴 줄에 초식 이름을 붙인다
F.finisher = function (P) { const p = F.pick(P, '살') || F.pick(P, '공'); return p ? p.f.n : null; };

// ---------- 화면 ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
F.html = function (P, a) {
  const i = I(), def = a.def, mx = maxOf(def), unit = isHeart(def) ? '층' : '성', s = Math.floor(a.sung + 1e-9), next = s + 1;
  const rows = [];
  if (LIFE.AG) { const g = LIFE.AG.html(P, a); if (g) rows.push(g); }
  rows.push(`<div class="fm-k">${esc(famOf(def).fam)} · ${esc(def.g)} · ${mx}${unit}${def.my && def.my[0] ? ` · 묘리 ${esc(def.my[0])}` : ''}</div>`);
  if (next <= mx) {
    const need = F.needAt(def, next);
    rows.push(`<div class="fm-r"><b>${next}${unit}에 필요</b> ${need.length ? need.map(n => { const h = haveOf(P, n), ok = h >= n.v; return `<span class="${ok ? 'ok' : 'ng'}">${esc(n.k)} ${n.unit ? n.v + n.unit : n.v}<i>${n.unit ? h.toFixed(1) : Math.floor(h)}</i></span>`; }).join(' ') : '<span class="ok">없음</span>'}</div>`);
  } else rows.push('<div class="fm-r"><b>대성</b> 더 오를 성이 없다</div>');
  if (def.gr && def.gr.length) rows.push(`<div class="fm-r"><b>${unit}마다 단련</b> ${def.gr.map(esc).join('·')}</div>`);
  if (!isHeart(def) && (def.role === '공격' || (def.roles || []).includes('공격'))) {
    const u = F.util(def, i.s12(a)), u12 = F.util(def, 12);
    rows.push(`<div class="fm-r"><b>갈래 활용</b> ${BR5.map(b => `<span>${b} ${Math.round(u[b] * 100)}%<i>대성 ${Math.round(u12[b] * 100)}%</i></span>`).join(' ')}</div>`);
  }
  const fs = F.forms(def);
  if (fs.length) rows.push(`<div class="fm-f"><b>초식 ${F.unlocked(a).length}/${fs.length}</b>${fs.map(f => { const on = a.sung + 1e-9 >= f.at, u = (a.fu || {})[f.n]; return `<div class="${on ? 'on' : 'off'}" data-tip="${esc(F.formLine(f))}"><span>${esc(f.title)}</span><span class="mut">${KIND_N[f.t]}${f.fx ? ' · ' + esc(f.fx) : ''}${LIFE.QC ? esc(LIFE.QC.formTail(P, a, f)) : ''}</span><span class="mut">${on ? (u ? `${u}번 씀` : '익힘') : `${f.at}${unit}`}</span></div>`; }).join('')}</div>`);
  return `<details class="fm"><summary>짜임·초식</summary>${rows.join('')}</details>`;
};
})(typeof window !== 'undefined' ? window : globalThis);
