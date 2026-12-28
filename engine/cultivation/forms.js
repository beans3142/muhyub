// 무공 고도화(2026-12-07, docs/p29-forms.md): 종류별 결, 성마다 필요한 몸·내공·병기술, 갈래 활용률, 초식, 성마다 오르는 스탯, 싸움에서 펼치는 초식.
// 무공 데이터(data/arts.js)는 그대로 두고, 종류·등급·묘리·이름에서 규칙으로 뽑는다. life.js·scene.js가 LIFE.F의 함수를 연결 지점에서 부른다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const F = LIFE.FM = {};

// ---------- 종류의 결 ----------
// fam 갈래 이름, need [스탯, 가중] 성 요구(주 스탯이 앞), wpn 병기술 갈래(engine/cultivation/arms.js), words 초식 뒷말(마지막 넷은 절초 쪽), kind 초식 성질 순서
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
const WPN = [25, 35, 45, 60, 72, 80]; // 대성에 드는 병기술(engine/cultivation/arms.js 0~100)

const gi = def => Math.max(0, I().gIdx(def.g));
const maxOf = def => I().artMax(def);
const isHeart = def => def.k === '심법' || def.role === '심법';
// 성 s(그 무공의 단위: 성 또는 층)에 필요한 것들
F.needAt = function (def, s) {
  const g = gi(def), mx = maxOf(def), t = Math.max(0, Math.min(1, s / mx)), out = [];
  if (s <= 1) return out; // 1성은 누구나 시작한다
  for (const [st, w] of famOf(def).need) out.push({ k: st, v: Math.round(100 * (NORM[st] || 0.9) * GM[g] * Math.pow(t, 1.1) * w) });
  const qn = +(QN[g] * Math.pow(t, 1.2) * (isHeart(def) ? 0.8 : 1)).toFixed(1); if (qn >= 1) out.push({ k: '내공', v: qn, unit: '년' });
  const wg = LIFE.W && LIFE.W.grp(def.k); if (wg && t > 0.25) out.push({ k: ({ 검: '검술', 도: '도술', 창: '창술', 권: '권술', 각: '각법', 암기: '암기술', 편: '편술' })[wg] || wg, wg, v: Math.round(WPN[g] * t) });
  return out;
};
const haveOf = (P, n) => n.k === '내공' ? I().effQi(P) : n.wg ? (LIFE.W ? LIFE.W.val(P, n.wg) : 0) : I().baseOf(P, n.k);
// 갈래 재능(검재 등 artTrain)은 그 갈래 무공의 몸 문턱을, 오성 천재(enlight)는 이해 문턱을 낮춘다. 재능이 수련 속도에만 실리고
// 성 문턱에서는 「이해가 받쳐 주지 않아」로 막히던 것을 바로잡는다(원장 L-A370). 내공 햇수는 재능으로 메우지 못한다
const talentOf = (P, a, n) => {
  if (n.k === '내공') return 1;
  let m = 1;
  for (const list of I().fxAll(P, 'artTrain')) for (const it of [].concat(list)) if (it && (it.all || (it.k && it.k.split('·').includes(a.def.k)) || (it.nm && new RegExp(it.nm).test(a.def.n)))) m *= it.mul || 1;
  if (n.k === '이해') for (const e of I().fxAll(P, 'enlight')) m *= Math.sqrt((e && e.mul) || 1);
  return m;
};
// 다음 성의 문턱: 모자란 것 목록
F.missing = function (P, a) {
  const s = Math.floor(a.sung) + 1; if (s > maxOf(a.def)) return [];
  return F.needAt(a.def, s).filter(n => haveOf(P, n) * talentOf(P, a, n) < n.v).map(n => Object.assign({ have: haveOf(P, n) }, n));
};
// 성 오름 배율: 하나 모자라면 0.4, 둘이면 0.25, 셋 이상 0.15. 처음 막힌 성에서 한 번 알린다
F.slow = function (P, a) {
  if (!a || a.lock) return 1;
  const miss = F.missing(P, a); if (!miss.length) { if (a.fBlock) a.fBlock = null; return 1; }
  const s = Math.floor(a.sung) + 1;
  if (!a.fBlock || a.fBlock !== s) { a.fBlock = s; const w = miss.map(n => n.k).join('·'); I().say(P, `「${a.def.n}」 ${LIFE.stepWord(s, isHeart(a.def) ? '층' : '성')}의 문턱: ${I().J(w, '이가')} 받쳐 주지 않아 진척이 더디다.`, 'muted'); }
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
const GUARD_W = /호신|철벽|철피|철골|철갑|강체|불동|금강|불괴|반탄|반진/; // 막고 버티는 뜻의 뒷말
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
    const last = i === n - 1 && n >= 5, s0 = seq[Math.floor(i * (seq.length - 2) / Math.max(1, n - 1))]; let t = last ? '살' : s0 === '살' ? '공' : s0;
    const w = known ? null : last ? finW : (order[i % Math.max(1, order.length)] || words[i % words.length] || '식');
    if (!last && w && GUARD_W.test(w)) t = '수'; // 이름이 막고 버티는 말(호신·철벽·금강 …)이면 공세가 아니라 수비 초식이다(원장 L-A399)
    const nm = (known && known[i]) || `${root || def.n}${w}`;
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
  if (e >= mx && b < mx && LIFE.CP) LIFE.CP.onMaster(P, a); // 대성하면 그 갈래의 무공 특성(engine/combat/power.js)
  for (const f of F.forms(a.def)) if (f.at > b && f.at <= e) {
    i.say(P, `「${a.def.n}」 ${f.title}${i.J(f.n, '을를').slice(-1)} 손에 넣었다. ${KIND_N[f.t]}다.${f.q && LIFE.QC ? (LIFE.QC.canForm(P, f) ? ` 기를 실어 내보내는 초식이다(${LIFE.QC.tool(a.def.k)[1]}).` : ' 다만 기를 몸 밖으로 내보내는 초식이라, 기 발출의 벽을 넘기 전에는 형만 흉내 낼 뿐이다.') : ''}`, f.t === '살' ? 'big' : 'art');
    if (f.t === '살') (P.events || []).push(`${P.age}세에 「${a.def.n}」의 절초 ${I().J('「' + f.n + '」', '을를')} 깨쳤다`);
  }
};

// ---------- 싸움에서 ----------
// 장면 싸움(engine/events/scene.js)의 선택지로 쓰는 초식: 교전에는 공세·변초, 밀릴 때는 수비, 마지막 한 수에는 절초
F.pick = function (P, kind) {
  const m = I().mainArt(P); if (!m) return null;
  const l = F.unlocked(m).filter(f => !LIFE.QC || LIFE.QC.canForm(P, f)); if (!l.length) return null;
  const want = kind === '살' ? ['살'] : kind === '수' ? ['수'] : ['변', '공'];
  const c = l.filter(f => want.includes(f.t)); if (!c.length) return null;
  return { art: m, f: c[c.length - 1] };
};
// ---------- 초식의 생김새 ----------
// 2026-12-09 사용자: 「초식 그리고 활용할 때 초식에 대한 설명이나 싸움 내에서 상황을 좀 크게 다채롭게」. 초식을 펼칠 때 그 초식이 어떻게 움직이는지 한 줄로 그린다.
// 뒷말(일섬·횡소·탄퇴…)마다 몸이 하는 일, 없으면 갈래의 몸놀림으로
const WORD_DO = {
  일섬: '한 줄기로 곧게 그어 낸다', 낙화: '꽃잎 지듯 위에서 흩어져 내린다', 비홍: '기러기가 내려앉듯 비스듬히 떨어져 든다', 관일: '해를 꿰듯 정면 한가운데를 찌른다', 회류: '물이 돌듯 받아 감아 되돌린다', 분광: '빛이 갈라지듯 끝이 여럿으로 흩어진다', 횡소: '가로로 크게 쓸어 낸다', 직도: '곧은 길로 한 번에 들어간다', 유성: '별똥처럼 멀리서 빠르게 꽂힌다', 천망: '하늘에 그물을 치듯 사방을 덮는다', 단천: '하늘을 끊듯 위에서 아래로 가른다', 귀원: '모든 변화를 거두어 한 점으로 돌아온다',
  개산: '산을 쪼개듯 머리 위에서 내리친다', 횡참: '허리 높이로 가로 벤다', 열풍: '뜨거운 바람처럼 몰아친다', 회선: '몸을 한 바퀴 돌려 그 힘으로 친다', 분운: '구름을 가르듯 아래에서 위로 올려 친다', 단류: '흐름을 끊듯 상대의 수 한가운데를 자른다', 벽력: '벼락처럼 짧고 무겁게 떨어진다', 낙뢰: '내리꽂히는 벼락처럼 위에서 찍는다', 혈랑: '굶주린 이리처럼 낮게 파고든다', 단악: '산을 끊듯 온몸을 실어 내리찍는다', 파천: '하늘을 깨듯 솟구쳐 친다', 패천: '거칠 것 없이 정면을 짓밟는다',
  벽산: '산을 쪼개듯 비스듬히 찍는다', 분석: '돌을 쪼개듯 한 점을 거듭 친다', 단목: '나무를 베듯 다리를 노린다', 붕운: '구름이 무너지듯 위에서 덮친다', 열지: '땅을 가르듯 낮게 쓴다', 개천: '하늘을 여는 듯 크게 들어 친다',
  직권: '주먹을 곧게 내지른다', 복호: '몸을 낮춰 범을 누르듯 아래에서 친다', 쌍룡: '두 주먹을 나란히 내지른다', 연환: '끊지 않고 서너 수를 잇는다', 충천: '아래에서 위로 치솟는다', 철벽: '팔을 세워 벽처럼 받는다', 맹호: '범이 덮치듯 앞으로 몸을 던진다', 붕산: '산이 무너지듯 어깨로 들이받는다', 진산: '발을 굴러 땅을 울리며 친다', 파산: '산을 깨듯 온몸을 실어 지른다', 천붕: '하늘이 무너지듯 위에서 짓누른다', 귀일: '흩어진 힘을 한 주먹에 모은다',
  추운: '구름을 밀듯 손바닥을 부드럽게 민다', 쌍장: '두 손바닥을 한꺼번에 내민다', 낙엽: '낙엽처럼 흔들리며 낮게 떨어져 든다', 회풍: '바람이 돌듯 손바닥을 감아 돌린다', 유수: '물처럼 흘려 받는다', 벽공: '허공을 밀어 장력을 날린다', 탁탑: '탑을 받쳐 들듯 아래에서 밀어 올린다', 번천: '하늘을 뒤집듯 손바닥을 뒤집어 친다', 천라: '하늘 그물처럼 손바닥 그림자로 사방을 막는다', 현천: '아득한 데서 내려오듯 위를 덮는다', 만상: '온갖 모양으로 바뀌며 어느 것이 참인지 모르게 한다',
  점성: '별을 짚듯 한 점을 찍는다', 탄지: '손가락을 튕겨 지력을 쏜다', 관혈: '혈도를 꿰뚫어 짚는다', 연주: '구슬을 꿰듯 잇달아 짚는다', 섬영: '그림자처럼 번쩍 스친다', 비성: '날아가는 별처럼 멀리서 찍는다', 일점: '한 점만 노린다', 파심: '가슴 한가운데를 꿰뚫는다', 낙성: '떨어지는 별처럼 위에서 짚는다', 천침: '하늘의 바늘처럼 가늘고 깊게 들어간다', 무형: '모양 없이 들어와 막을 데가 없다',
  금나: '손목과 팔꿈치를 잡아 꺾는다', 응비: '매가 날듯 덮쳐 움켜쥔다', 호조: '범의 발톱처럼 할퀸다', 분근: '힘줄을 비틀어 가른다', 회수: '잡힌 손을 돌려 되잡는다', 쌍구: '두 손으로 한꺼번에 걸어 당긴다', 착골: '뼈마디를 잡아 어긋나게 한다', 쇄골: '어깻죽지를 움켜 부순다', 탈혼: '넋을 빼앗듯 정신을 흔든다', 파갑: '막는 팔과 병기째 부순다', 귀령: '귀신 손처럼 보이지 않게 들어온다',
  탄퇴: '다리를 튕기듯 차 낸다', 선풍: '몸을 돌려 회오리처럼 찬다', 원앙: '두 발을 엇갈려 연달아 찬다', 비연: '제비처럼 몸을 띄워 위에서 찬다', 천각: '하늘을 차듯 높이 올려 찬다', 귀영: '그림자처럼 뒤로 돌아 들어 찬다',
  난나: '창끝으로 감아 눌러 길을 연다', 회마: '말머리를 돌리듯 돌아서며 찌른다', 이화: '배꽃 흩날리듯 창끝이 여럿으로 갈린다', 백조: '새가 모이듯 창끝을 한 점으로 모은다', 파진: '진을 깨듯 정면을 뚫는다', 천군: '천군만마가 밀듯 몰아친다', 낙일: '지는 해처럼 크게 내려 그린다', 탈명: '목숨을 앗듯 급소만 노린다', 귀종: '모든 수를 거두어 처음 자리로 돌아온다',
  봉천: '하늘을 받치듯 봉을 세운다', 타구: '개를 쫓듯 낮게 다리를 후린다', 제미: '눈썹 높이로 가로 휘두른다',
  영사: '뱀이 머리를 들듯 채찍 끝을 세운다', 회권: '채찍을 감아 돌려 휘감는다', 비룡: '용이 날듯 크게 휘감아 친다', 쇄쇄: '자잘하게 끊어 치며 다가선다', 낙영: '그림자가 떨어지듯 위에서 내리친다', 백사: '흰 뱀처럼 낮게 휘감아 든다', 쇄심: '마음을 꺾듯 정면을 후린다', 귀소: '새가 둥지로 돌듯 되감아 거둔다',
};
const FAM_DO = { 검: '칼끝이 노린 데로 곧게 간다', 도: '칼등에 몸무게를 실어 내리친다', 부: '도끼 무게를 그대로 떨어뜨린다', 권: '허리를 틀어 주먹에 힘을 싣는다', 장: '손바닥으로 밀고 누른다', 지: '손가락 끝으로 혈을 노린다', 조: '움켜쥐고 비튼다', 각: '허리를 틀어 다리를 채찍처럼 뻗는다', 퇴: '허리를 틀어 다리를 채찍처럼 뻗는다', 창: '창끝으로 거리를 지배한다', 봉: '봉 끝과 몸통을 번갈아 쓴다', 편: '채찍 끝이 휘어 들어온다', 암기: '손을 털어 날린다' };
const KIND_HOW = { 공: '정면으로 파고드는 공세다', 수: '받아 흘리며 틈을 만드는 수비 초식이다', 변: '허초로 눈을 끌고 실초로 찌르는 변초다', 살: '모든 것을 싣는 절초다. 빗나가면 몸이 크게 열린다' };
F.describe = function (def, f) {
  const w = String(f.n).slice(-2), act = WORD_DO[w] || FAM_DO[def.k] || '몸 전체로 친다';
  return `「${def.n}」 ${f.title.replace(/ .*/, '')}. ${act}. ${KIND_HOW[f.t]}.${f.fx && FX_LINE[f.fx] ? ` ${FX_LINE[f.fx]}.` : ''}`;
};

// 초식을 펼친다(2026-12-09 사용자: 「초식 단 한 번도 성공 못함」). 예전에는 주 스탯을 고정 문턱 45·55로 재서, 스탯이 경지로 나눈 바탕값이라
// 이류 무인의 순발(바탕 50 안팎)로는 열에 넷, 상대가 누구든 같았다. 이제는 이길 몫을 직접 짓는다:
//   바탕(공 .55 · 변 .5 · 수 .58 · 절 .42) + 성취(그 초식을 연 성보다 깊을수록) + 손에 익음(쓴 횟수) + 경지 차이(한 경지에 .14)
//   + 그 자리의 상성(몰아칠 때 수비 초식, 우직한 상대에게 변초, 지친 상대에게 절초) − 같은 싸움에서 이미 보여 준 초식(읽힌다) + 주 스탯이 갈래 평균보다 나은 만큼
// 판정은 check로 굴려 특성(싸움)·부상·대성공·대실패가 그대로 실린다. ctx = { n: 상대, mv: 상대의 수, m: 기세, bout }
F.chance = function (P, pk, n, ctx = {}) {
  const i = I(), { art, f } = pk, st = famOf(art.def).need[0][0], mx = maxOf(art.def), bout = ctx.bout, mv = ctx.mv;
  const fu = (art.fu || {})[f.n] || 0;
  let p = { 공: 0.55, 변: 0.5, 수: 0.58, 살: 0.42 }[f.t] || 0.5;
  p += Math.min(0.15, Math.max(0, i.s12(art) - f.at / mx * 12) * 0.025) + Math.min(0.1, fu * 0.01);
  if (n && n.realm != null) p += (LIFE.gapMod ? LIFE.gapMod(P, n, 14) : 0) / 100;
  p += Math.max(-0.1, Math.min(0.1, (i.baseOf(P, st) - 60) / 300));
  const why = [];
  const k = mv && mv.k, sty = n && LIFE.npcStyle && !n.beast ? LIFE.npcStyle(P, n) : null;
  if (f.t === '수' && /몰아침|내려침|강기|덮침|후려침|협공/.test(k || '')) { p += 0.12; why.push('press'); }
  if (f.t === '공' && k === '거리') { p -= 0.08; why.push('far'); }
  if (f.t === '변' && sty === '강') { p += 0.08; why.push('dull'); }
  if (f.t === '변' && sty === '변') { p -= 0.08; why.push('sly'); }
  if (f.t === '공' && (ctx.m || 0) >= 0.5) p += 0.05;
  if (f.t === '살' && bout && bout.fsta < 30) { p += 0.12; why.push('tired'); }
  const seen = bout && bout.seenF ? bout.seenF[f.n] || 0 : 0; if (seen) { p -= 0.12 * seen; why.push('seen'); }
  return { p: Math.max(0.07, Math.min(0.93, p)), why, st, seen };
};
// 장면 바깥(아직 장면을 거치지 않은 호출)도 받는다: 셋째 인자가 이름이면 상대를 모른다
F.use = function (P, pk, foe, ctx = {}) {
  const i = I(), { art, f } = pk, n = foe && typeof foe === 'object' ? foe : null, nm = n ? n.name : foe || '상대';
  const fu = art.fu || (art.fu = {}); fu[f.n] = (fu[f.n] || 0) + 1;
  if (LIFE.AG) LIFE.AG.onUse(P, art);
  const c = F.chance(P, pk, n, ctx), bout = ctx.bout;
  const r = i.check(P, '', Math.round(100 - c.p * 100), 0, '싸움 초식');
  if (bout) (bout.seenF || (bout.seenF = {}))[f.n] = c.seen + 1;
  const name = `「${f.n}」`, t = LIFE.QC ? LIFE.QC.tool(art.def.k)[3] : '손', J = i.J;
  const pick = l => l[(P.flags.formLineN = (P.flags.formLineN || 0) + 1) % l.length];
  const okL = {
    공: [`${name}! ${J(nm, '이가')} 막는 손이 한 박자 늦었다. ${J(t, '이가')} 정면으로 들어가 꽂혔다.`, `${name}. 곧게 뻗은 ${J(t, '이가')} ${nm}의 막는 팔을 뚫고 어깨를 때렸다. ${J(nm, '이가')} 두 걸음 물러섰다.`, `${name}. 들어가는 길이 보였다. 막으려던 ${nm}의 팔이 통째로 밀려났다.`],
    변: [`${name}. 허초에 ${nm}의 눈이 따라오는 순간 실초가 옆구리를 노렸다.`, `${name}. 위를 노리는 척 몸을 띄웠다가 아래로 떨어졌다. ${J(nm, '은는')} 엉뚱한 데를 막고 있었다.`, `${name}. 같은 첫 수에서 끝이 둘로 갈렸다. ${J(nm, '이가')} 고른 쪽은 빈 쪽이었다.`],
    수: [`${name}. 들어오는 수를 받아 흘리자 ${nm}의 자세가 무너졌다.`, `${name}. 받는 손이 그대로 되치는 손이 되었다. ${J(nm, '이가')} 제 힘에 밀려 비틀거렸다.`, `${name}. 반 자만 움직여 받았다. 빗나간 힘에 끌려 ${nm}의 등이 반쯤 열렸다.`],
    살: [`절초 ${name}. 모든 기운을 실은 한 수가 ${nm}의 방어를 꿰뚫었다.`, `절초 ${name}. ${J(nm, '이가')} 막으려 든 병기째 몸이 뒤로 날아갔다.`],
  };
  const ngL = {
    공: [`${name}${J(f.n, '을를').slice(-1)} 펼쳤지만 ${J(nm, '이가')} 읽고 있었다. 반 걸음 비켜선 자리로 ${t}만 지나갔다.`, `${name}. 들어가는 길을 ${J(nm, '이가')} 먼저 막았다. 손목이 저렸다.`],
    변: [`${name}의 허초가 먹히지 않았다. ${J(nm, '은는')} 눈 하나 깜빡이지 않았다.`, `${name}. 허초를 내는 사이 ${J(nm, '이가')} 실초가 올 자리에 먼저 와 있었다.`],
    수: [`${name}로 받으려 했지만 힘에 밀려 손목이 저렸다.`, `${name}. 흘리려던 수가 생각보다 무거웠다. 받은 팔이 밀려 가슴께가 비었다.`],
    살: [`절초 ${name}${J(f.n, '이가').slice(-1)} 허공을 갈랐다. 크게 열린 몸으로 ${nm}의 반격이 들어왔다.`, `절초 ${name}. 기운을 다 싣기 전에 ${J(nm, '이가')} 거리를 지워 버렸다. 실리지 못한 기운이 손끝에서 흩어졌다.`],
  };
  // 그 자리의 까닭을 한 줄 덧붙인다: 왜 통했나·왜 막혔나
  const tail = r.ok ? (c.why.includes('press') ? ' 몰아치던 기세가 그대로 제게 돌아갔다.' : c.why.includes('dull') ? ` 우직한 칼일수록 허초에 걸린다.` : c.why.includes('tired') ? ' 지친 몸은 그 한 수를 피하지 못했다.' : n && n.realm < P.realm ? ` 경지가 아래인 ${J(nm, '은는')} 초식의 끝을 끝내 보지 못했다.` : '')
    : (c.why.includes('seen') ? ` 이 싸움에서 이미 보여 준 초식이었다. ${J(nm, '이가')} 그 끝을 기억하고 있었다.` : c.why.includes('sly') ? ' 허초를 쓰는 상대에게 허초는 잘 먹히지 않는다.' : c.why.includes('far') ? ' 거리를 둔 상대에게 정면 공세는 닿기 전에 읽힌다.' : n && n.realm > P.realm ? ` 한 경지 위의 눈에는 초식의 이음매가 다 보였다.` : '');
  const fxNote = (r.ok && f.fx && FX_LINE[f.fx] ? ` (${FX_LINE[f.fx]})` : '') + (r.ok && f.q && LIFE.QC ? (LIFE.QC.lv(P) >= 5 ? ` ${i.J(LIFE.QC.tool(art.def.k)[2], '이가')} 실린 한 수였다.` : ` 초식 끝에서 ${i.J(LIFE.QC.tool(art.def.k)[1], '이가')} 뻗어 나갔다.`) : '');
  if (fu[f.n] <= 1 || (bout && !bout.descSaid)) { if (bout) bout.descSaid = 1; i.say(P, F.describe(art.def, f), 'muted'); } // 처음 쓰는 초식이거나 그 싸움의 첫 초식이면 어떤 초식인지 먼저 그린다
  i.say(P, pick((r.ok ? okL : ngL)[f.t]) + tail + fxNote, r.ok ? (f.t === '살' ? 'big' : 'ok') : 'ng');
  if (fu[f.n] === 10) i.say(P, `${name}${i.J(f.n, '이가').slice(-1)} 이제 생각보다 손이 먼저 나간다.`, 'art');
  const qm = f.q && LIFE.QC ? (LIFE.QC.lv(P) >= 5 ? 1.5 : 1.3) : 1;
  const d = r.ok ? f.pow * qm * (r.crit ? 1.6 : 1) + (f.fx ? 0.1 : 0) + 0.25 : -(f.t === '살' ? 0.9 : 0.25);
  return { ok: r.ok, d, p: c.p };
};
// 자동 싸움에서 이긴 줄에 초식 이름을 붙인다
F.finisher = function (P) { const p = F.pick(P, '살') || F.pick(P, '공'); return p ? p.f.n : null; };

// ---------- 화면 ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// 몸의 힘을 이 무공이 얼마나 실어 내는지
const utilWord = v => v >= 1.25 ? '제 몸보다 크게 싣는다' : v >= 0.95 ? '남김없이 싣는다' : v >= 0.75 ? '거의 싣는다' : v >= 0.5 ? '반 넘게 싣는다' : '조금 싣는다';
F.html = function (P, a) {
  const i = I(), def = a.def, mx = maxOf(def), unit = isHeart(def) ? '층' : '성', s = Math.floor(a.sung + 1e-9), next = s + 1;
  const rows = [];
  if (LIFE.AG) { const g = LIFE.AG.html(P, a); if (g) rows.push(g); }
  rows.push(`<div class="fm-k">${esc(famOf(def).fam)} · ${esc(def.g)} · 끝은 ${LIFE.stepWord(mx, unit)}${def.my && def.my[0] ? ` · 묘리 ${esc(def.my[0])}` : ''}</div>`);
  if (G.ART_PIECE && (def.roles || [def.role]).includes('공격')) { const w = G.ART_PIECE.word(def); if (w) rows.push(`<div class="muted">${w}</div>`); } // 이름의 조각이 싸움에서 하는 일
  if (LIFE.WORTH) { const w = [LIFE.WORTH.tierWord(def), LIFE.WORTH.bloomWord(def), LIFE.WORTH.well(a) ? '오래 닦아 제 등급을 넘어섰다' : ''].filter(Boolean); if (w.length) rows.push(`<div class="fm-r"><b>됨됨이</b> ${esc(w.join('. '))}</div>`); }
  if (next <= mx) {
    const need = F.needAt(def, next);
    rows.push(`<div class="fm-r"><b>${LIFE.stepWord(next, unit)}에 필요</b> ${need.length ? need.map(n => { const r = haveOf(P, n) / Math.max(1, n.v); return `<span class="${r >= 1 ? 'ok' : 'ng'}">${esc(n.k)}<i>${LIFE.AG ? LIFE.AG.lackWord(r) : r >= 1 ? '갖췄다' : '모자란다'}</i></span>`; }).join(' ') : '<span class="ok">없음</span>'}</div>`);
  } else rows.push('<div class="fm-r"><b>대성</b> 더 오를 성이 없다</div>');
  if (def.gr && def.gr.length) rows.push(`<div class="fm-r"><b>${unit}마다 단련</b> ${def.gr.map(esc).join('·')}</div>`);
  if (!isHeart(def) && (def.role === '공격' || (def.roles || []).includes('공격'))) {
    const u = F.util(def, i.s12(a)), u12 = F.util(def, 12);
    rows.push(`<div class="fm-r"><b>갈래 활용</b> ${BR5.map(b => `<span>${b}<i>${utilWord(u[b])}${u12[b] - u[b] >= 0.1 ? ` · 대성하면 ${utilWord(u12[b])}` : ''}</i></span>`).join(' ')}</div>`);
  }
  const fs = F.forms(def);
  if (fs.length) rows.push(`<div class="fm-f"><b>초식 ${(k => !k ? '아직 열린 것이 없다' : k >= fs.length ? '모두 열렸다' : `${LIFE.nativeN(fs.length)} 가지 가운데 ${LIFE.nativeN(k)} 가지가 열렸다`)(F.unlocked(a).length)}</b>${fs.map(f => { const on = a.sung + 1e-9 >= f.at, u = (a.fu || {})[f.n]; return `<div class="${on ? 'on' : 'off'}" data-tip="${esc(F.formLine(f))}"><span>${esc(f.title)}</span><span class="mut">${KIND_N[f.t]}${f.fx ? ' · ' + esc(f.fx) : ''}${LIFE.QC ? esc(LIFE.QC.formTail(P, a, f)) : ''}</span><span class="mut">${on ? (u ? `${LIFE.timesWord(u)} 썼다` : '익혔다') : `${LIFE.stepWord(Math.ceil(f.at), unit)}에 열린다`}</span></div>`; }).join('')}</div>`);
  return `<details class="fm"><summary>짜임·초식</summary>${rows.join('')}</details>`;
};
})(typeof window !== 'undefined' ? window : globalThis);
