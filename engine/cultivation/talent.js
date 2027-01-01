// 19단계: 하늘이 내린 재능, 사문의 수련 과정, 드러나는 특성(docs/phases/p19-talent.md).
// life.js가 LIFE.T의 함수를 연결 지점에서 부른다. 데이터: data/talentbook.js(새 재능·체질 보강), data/signature.js(사문 과정)
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const T = LIFE.T = {};

// ---------- 2-1 재능의 그릇: 자질이 속도를 정한다 ----------
// 높은 자질도 한계효용이 줄어든다. 환골탈태가 수련 배율을 지수적으로 증폭시키지 않는다.
const cur = a => a <= 50 ? 0.6 + 0.4 * Math.max(0, a) / 50 : 1 + 1.2 * Math.log1p((a - 50) / 30);
// 같은 노력으로 초반에는 크게, 높은 경지에서는 조금씩 나아간다.
T.growthMul = P => ([2, 1.8, 1.5, 1.2, 0.85, 0.6, 0.4, 0.25, 0.16][P.realm] || 0.16) * Math.max(0.45, 1 + 0.15 * Math.min(0, T.gift(P))); // 무공에 닿는 흠은 수련 자체를 더디게 한다
T.cur = cur;
const nums = (P, k) => I().fxAll(P, k).filter(v => typeof v === 'number');
const sum = (P, k) => nums(P, k).reduce((a, b) => a + b, 0);
const best = (P, k) => Math.max(0, ...nums(P, k));
const apt = (P, k) => P.apt[k] ?? 50;
T.qiMul = P => Math.pow(cur(apt(P, '근골')), 0.7);
T.breath = P => best(P, 'breath');
T.flowMul = P => Math.pow(cur((apt(P, '근골') + apt(P, '오성')) / 2), 0.5) * nums(P, 'flowMul').reduce((a, b) => a * b, 1);
// 무재(武才): 무공에 닿는 열쇠(수련·깨달음·내공·기감…)를 가진 큰 특성의 등급 합. 흠은 뺀다.
// 2026-12-15 특성 감사: 배율 열쇠는 아주 작은 깨달음 확률에 곱해져 경지를 못 바꿨고, 하품·중품·상품이 서로 구별되지 않았다.
// 그래서 등급이 직접 세 곳(깨달음 배율, 깨달음의 계기, 관문 판정)에 닿는 층을 하나 둔다. 수치 열쇠는 그대로 두고 이 층이 등급의 몫을 보탠다
const GIFT_KEYS = ['train', 'enlight', 'ng', 'inner', 'pace', 'insight', 'breath', 'flowMul', 'prodigy', 'real', 'gate', 'qi', 'qiReq', 'sungPlus'];
const GIFT_W = { 하품: 1, 중품: 2, 상품: 3, 극품: 5, 천품: 8 };
T.gift = P => { let g = 0; for (const t of P.traits || []) { const f = t.fx; if (!f || !GIFT_KEYS.some(k => k in f)) continue; const w = GIFT_W[t.tier] || 0; g += t.good === 0 ? -w : t.good === 2 ? w * 0.5 : w; } return g; };
T.giftEnl = P => Math.min(3, Math.max(0.4, 1 + 0.2 * T.gift(P)));
T.giftTrig = P => Math.min(0.35, 0.04 * Math.max(0, T.gift(P)));
T.enlMul = P => Math.pow(cur(apt(P, '오성')), 0.5) * T.giftEnl(P);
// 깨달음이 깊어질수록(견리 → 득의 → 통달 …) 오성이 더 크게 가른다. 상중(65) 언저리가 기준이고, 그 아래는 단계마다 더뎌진다
T.enlDepth = P => Math.pow(cur(apt(P, '오성')) / cur(65), Math.max(0, (P.enl || 0) - 1));
T.gate = P => (apt(P, '심성') - 50) / 2 + sum(P, 'gate') + 3 * T.gift(P);
T.qiReq = P => Math.min(1, ...nums(P, 'qiReq'));
T.noLock = P => I().fxAll(P, 'noLock').some(Boolean);
T.insight = P => Math.max(1, best(P, 'insight'));
T.reversal = P => sum(P, 'reversal');
T.teach = P => Math.max(1, best(P, 'teach'));
T.sungPlus = P => sum(P, 'sungPlus');
// 명문의 자제: 장로의 손주·가주의 자식·교주의 혈통처럼 집안이 사문 안에 있는 사람. 그 사문에 몸담고 있거나 아직 어릴 때
T.isHeir = P => {
  const o = P.origin || {};
  const born = (o.rank || 0) >= 1 || /혈통|손주|손녀|소가주|가주의|장문인의|교주의|문주의/.test(o.n || '');
  if (!born) return false;
  const home = (o.join || [])[0] || o.f;
  return !home || (P.member && P.member.fid === home) || P.age < 15;
};
// 「명문」 사건을 겪는 사람: 후계에 더해, 난 집안에 그대로 몸담은 세가의 방계 자제와 마교에서 자란 교도(교의 사건만).
// 지금 게임의 시작에는 가주·교주의 핏줄이 없어서 후계만 받으면 명문 사건이 하나도 뜨지 않았다. 절학·자리 같은 후계의 특전은 isHeir 그대로다
T.houseKid = (P, n) => {
  if (T.isHeir(P)) return true;
  const o = P.origin || {}, m = P.member, home = (o.join || [])[0] || o.f;
  if (!m || !home || m.fid !== home) return false;
  const f = I().facDef(home) || {};
  if (n && n.tag === '마교') return home === 'demon';
  return n ? f.lad === 'clan' : f.lad === 'clan' || home === 'demon';
};
// 진산 절학(신공·절세)을 받을 자리: 장문인, 그 문파 장문 혈통의 후계, 일대제자 가운데 대표(장로의 친전·진산으로 초절정 이상).
// 삼대제자가 맥락 없이 자하신공 시험을 보던 일(2026-12-09 사용자: 대표 절기는 보통 일인전승급)을 막는다. T.isHeir는 본가 문파가 없는 집안 출신을 어디서나 후계로 쳐서 여기서는 쓰지 않는다
// 무공마다 받을 자리(2026-12-09 사용자: 화산만이 아니라 모든 문파·세가·마교에). 데이터 등급은 문파마다 들쭉날쭉하니(이십사수매화검법은 「신공」, 자하신공도 「신공」) 등급이 아니라 갈래로 나눈다.
//  · 진산 심공(core): 절세 등급의 심법 — 장문인·장문인의 친전제자·장문 혈통의 후계(세가는 가주·소가주, 마교는 교주·교주 혈통)
//  · 대표 무공(sig): 그 밖의 절세와 함께 배우는 신공(이십사수매화검법·창궁무애검법 같은 것) — 문파는 일대제자부터, 세가는 직계 자제가 일류에 오르면, 마교·개방·혈교는 당주급 이상
//  · 일인전승(one): 한 대에 한 사람에게만 내려가는 것(거의 모든 신공과 항룡십팔장) — 수장과 정해진 후계만
//  · 상승: 문파는 진산제자·친전·이대 이상, 세가는 직계, 그 밖은 내원(rank 2) 이상
// 2026-12-29 사용자: 신공류는 대부분 일인전승이다. 신공 등급은 수장이 정해진 후계 한 사람에게만 내린다(one).
// 온 문파의 정예가 함께 배우는 대표 무공과 집안 직계가 함께 배우는 가전 무공(ART_SHARED)만 예외다
const ART_ONE = ['항룡십팔장'], ART_SHARED = ['이십사수매화검법', '운룡대팔식', '창궁무애검법', '오호단문도'];
// 이 문파의 신공을 이을 한 사람인가: 수장이거나, 정해진 후계(대제자·소가주·후개 …)이거나, 사문이 후계로 품은 천무지체
// 천마신공은 혁무진이 손자 혁천기에게 이미 내렸다. 그가 살아 있으면 소교주라도 받지 못한다
T.soleHeir = (P, f) => {
  if (P.flags.leader === f.id) return true;
  if (f.lad === 'demon') { const X = P.world && P.world.v2, h = LIFE.HEIR; return !!(h && h.is(P)) && !(X && G.V2 && G.V2.alive && G.V2.alive(X, '혁천기')); }
  if (T.prodBacked(P, f)) return true;
  return LIFE.HEIR ? LIFE.HEIR.is(P) : f.lad === 'sect' ? !!(P.flags.daeje && P.flags.daeje.me) : bloodOf(P, f) && T.isHeir(P);
};
T.artTier = d => { const gi = I().gIdx(d.g); if (gi < 4) return gi === 3 ? 'high' : 'low'; if (ART_ONE.includes(d.n) || (gi === 5 && !ART_SHARED.includes(d.n))) return 'one'; return (d.k === '심법' || d.role === '심법') ? 'core' : 'sig'; };
function bloodOf(P, f) { const o = P.origin || {}, home = (o.join || [])[0] || o.f; return home === f.id; }
T.artSeat = (P, f, d) => {
  const m = P.member; if (!m || !f || !d) return false;
  const tier = T.artTier(d); if (tier === 'low') return true;
  if (P.flags.leader === f.id) return true;
  // 핏줄·자리가 있어도 몸이 받쳐 주지 않으면 절학을 주지 않는다: 대표 무공은 일류부터, 진산 심공·수장 전승은 절정부터(2026-12-09 사용자: 삼류인데 가문이 절세 심법을 밀어붙여 가르치는 게 말이 되냐)
  if (P.realm < (tier === 'sig' ? 3 : 4)) return false;
  // 절학은 나이도 받쳐야 한다(2026-12-16 사용자: 열두 살에 이십사수매화검법이 갑자기 생겼다). 사문의 정예를 뽑는 나이(열일곱)부터, 진산 심공·수장 전승은 스물부터
  if (P.age < (tier === 'high' ? 15 : tier === 'sig' ? 17 : 20)) return false;
  const heirBlood = (bloodOf(P, f) && T.isHeir(P)) || T.prodBacked(P, f); // 사문이 알아본 천무지체는 후계처럼 절학을 받는다
  const headDisciple = I().relPeople(P, ['스승']).some(t => t.alive !== false && (t.fid === f.id || t.org === f.n) && /장문|가주|교주|방주|궁주|문주|곡주|성주/.test(t.role || ''));
  const lad = f.lad;
  if (tier === 'one') return T.soleHeir(P, f);
  if (tier === 'core') return heirBlood || ((m.gen || 3) === 1 && headDisciple) || (lad !== 'sect' && headDisciple && (m.rank || 0) >= 3);
  if (lad === 'sect') { if (tier === 'sig') return (m.gen || 3) === 1 || heirBlood || ((m.rank || 0) >= 3 && (['친전제자', '직전제자', '진산제자'].includes(m.disc) || !!m.elderEye)); return (m.rank || 0) >= 3 || (m.gen || 3) <= 2 || ['친전제자', '직전제자', '진산제자'].includes(m.disc); }
  if (lad === 'clan') { const born = m.kind === '직계' || m.born || bloodOf(P, f); if (tier === 'sig') return born && (P.realm >= 3 || heirBlood); return born || (m.rank || 0) >= 3; }
  if (tier === 'sig') return (m.rank || 0) >= 3 || heirBlood || headDisciple; return (m.rank || 0) >= 2 || headDisciple;
};
// 사문·가문이 천무지체임을 알고(집안 어른·스승이 짚어 봄) 정식으로 품은 몸
T.prodBacked = (P, f) => !!(P.flags.prod && P.member && f && P.member.fid === f.id && !['속가', '고용', '객경'].includes(P.member.kind) && P.traits.some(t => (t.fx || {}).prodigy >= 1));
T.sectHeir = (P, f) => {
  const m = P.member; if (!m || !f) return false;
  if (P.flags.leader === f.id) return true; /* 자기 세력(P.force)을 거느린 것은 이 문파의 장문이 아니다 */
  const o = P.origin || {}, home = (o.join || [])[0] || o.f;
  if (home === f.id && T.isHeir(P)) return true;
  return (m.gen || 3) === 1 && ['친전제자', '직전제자', '진산제자'].includes(m.disc) && (m.rank || 0) >= 3 && P.realm >= 5;
};
// 사문과 집안이 내리는 상품 영약은 한 생에 한 번이다. 그다음부터는 중품이 온다(2026-12-25, docs/design/systems/v2-elixirs-beasts.md 1-9절)
T.highPill = P => P.flags.sectHigh ? '중품' : (P.flags.sectHigh = P.year, '상품');
const HEIR_PILL = { 3: ['중품', '상품'], 2: ['하품', '중품'], 1: ['하품', '하품'] };
T.enlTrig = P => I().fxAll(P, 'enlTrig').some(Boolean);
// 재능의 궤도: 기초 실력(삼류·이류·일류)의 조기 성취만 보정한다. 절정부터는 실제 깨달음·수련·관문을 거친다.
// 뛰어난 후기지수(이름난 문파의 직전제자)는 20대에 절정~초절정 초입이 보편이다(사용자 기준, 2026-12-01)
// 재능별 경지 하한(나이, 경지). 2026-12-15 감사: 천무지체가 여섯 살에 스승 없이 삼류, 열하나에 일류였다. 특성 설명(열넷에 일류)과 맞추고, 열 살 전에는 오르지 않는다
const PACE = { 3: [[10, 1], [12, 2], [14, 3]], 2: [[11, 1], [14, 2], [17, 3]], 1: [[13, 1], [16, 2], [19, 3]] };
T.paceOf = P => {
  const a = (apt(P, '근골') + apt(P, '오성')) / 2;
  let p = Math.max(0, ...nums(P, 'pace'));
  if (a >= 140) p = Math.max(p, 3); else if (a >= 110) p = Math.max(p, 2); else if (a >= 85) p = Math.max(p, 1);
  // 이름난 문파(위상 2 이상)의 갑반·직전제자는 뛰어난 후기지수의 길을 걷는다
  const m = P.member, f = m && I().facDef(m.fid);
  if (f && (m.disc === '직전제자' || m.disc === '친전제자' || m.cls === '갑') && (f.prestige || 0) >= 2 && m.kind !== '객경') p = Math.max(p, 1);
  return p;
};
// 중품·상품 무재는 재능 궤도보다 늦은 하한을 갖는다(중품은 열아홉 무렵 이류까지, 상품은 스물하나 무렵 일류)
const GIFT_PACE = { 2: [[14, 1], [19, 2]], 3: [[13, 1], [17, 2], [21, 3]] };
T.paceFloor = P => { const p = T.paceOf(P); if (!p) { const g = T.gift(P), tb = g >= 3 ? GIFT_PACE[3] : g >= 2 ? GIFT_PACE[2] : null; if (!tb) return null; let r = 0; for (const [age, lv] of tb) if (P.age >= age) r = lv; return r; } let r = 0; for (const [age, lv] of PACE[p]) if (P.age >= age) r = lv; return r; };
// 죽음의 문턱: 병·싸움·재난으로 죽을 때 save 확률로 살아남는다(늙음·주화입마·이야기의 죽음은 그대로)
T.save = function (P, kind, cause) {
  if (!['combat', 'sick', 'child', 'disaster', ''].includes(kind || '')) return false;
  if (P.age >= 70 || (P.saves || 0) >= 4) return false; // 늙어서의 죽음은 막지 않는다. 문턱은 네 번까지
  const p = best(P, 'save'); if (!p || P.R() >= p) return false;
  P.saves = (P.saves || 0) + 1;
  I().say(P, '숨이 넘어가기 직전, 몸 깊은 곳의 기운이 스스로 돌아 목숨을 붙들었다.', 'big');
  I().hurtMe(P, 2, { kind: '내상', why: '죽음의 문턱에서 돌아와' });
  return true;
};
const yyOf = def => /음/.test(def.yy || '') ? '음' : /양/.test(def.yy || '') ? '양' : null;
// 무공 성취 배율: 오성의 그릇 × 체질이 맞는 무공 × 사문의 과정
T.artMul = function (P, a) {
  const { gIdx, facDef } = I();
  let m = Math.pow(cur(apt(P, '오성')), 0.6);
  for (const list of I().fxAll(P, 'artTrain')) for (const it of [].concat(list)) {
    // k '권·장·각'은 여럿, nm은 이름 정규식(쌍수), side는 정·사·마, main은 주무공(true)·보조(false). 2026-12-06 종류 한정 수련 배율
    const hit = it.all || (it.k && it.k.split('·').includes(a.def.k)) || (it.yy && yyOf(a.def) === it.yy) || (it.g != null && gIdx(a.def.g) === it.g)
      || (it.nm && new RegExp(it.nm).test(a.def.n)) || (it.side && LIFE.TF && LIFE.TF.side(a.def) === it.side) || (it.main != null && (I().mainArt(P) === a) === it.main);
    if (hit) m *= it.mul;
  }
  const mem = P.member, f = mem && facDef(mem.fid);
  if (f && ['sect', 'clan'].includes(f.lad) && mem.kind !== '객경' && a.def.f === mem.fid) m *= 1.4;
  return m;
};
// 돌파 판정에 체질이 맞는 심법이면 +10
T.breakBonus = function (P, h) {
  if (!h) return 0;
  const y = yyOf(h.def); if (!y) return 0;
  return I().fxAll(P, 'artTrain').some(list => [].concat(list).some(it => it.yy === y && it.mul >= 1.5)) ? 10 : 0;
};

// ---------- 2-4 드러나는 특성 ----------
const GOOD_CAT = ['지체', '맥', '재능', '몸', '운명', '기이'];
function hiddenGood(P, cats) {
  const order = ['천품', '극품', '상품', '중품', '하품', '범품'];
  return P.traits.filter(t => P.hidden.includes(t.id) && !(t.fx || {}).prodigy && (!cats || cats.includes(t.c))) /* 천무지체 같은 재목은 따로 드러난다(prodRevealYear) */
    .sort((a, b) => (b.good === 1) - (a.good === 1) || order.indexOf(a.tier) - order.indexOf(b.tier));
}
T.reveal = function (P, t, lead) {
  if (!t || !P.hidden.includes(t.id)) return false;
  P.hidden = P.hidden.filter(x => x !== t.id);
  I().say(P, `${lead ? lead + ' ' : ''}타고난 것이 드러났다: <b>${t.n}</b>.`, 'big');
  if (t.n === '천무지체') I().addAch(P, '천무지체');
  (P.revealLog = P.revealLog || []).push({ n: t.n, how: lead ? lead.slice(0, 12) : '', age: P.age });
  return true;
};
const EYE_LINE = ['맥을 짚어 보더니 한참 말이 없었다.', '어깨와 손목을 차례로 쥐어 보더니 눈빛이 달라졌다.', '운기하는 것을 지켜보다 혀를 찼다. 감탄인지 탄식인지 알 수 없었다.', '내 등에 손바닥을 대고 기운을 한 바퀴 돌려 보았다.'];
// 스승의 눈: 경지가 높을수록 깊이 본다
T.teacherEye = function (P, n, first) {
  if (!n || !n.alive) return;
  const p = n.realm >= 5 ? 1 : n.realm >= 4 ? 0.6 : n.realm >= 3 ? 0.3 : 0.08;
  if (P.R() >= p * (first ? 1 : 0.35)) return;
  const t = hiddenGood(P, ['지체', '맥', '재능', '몸'])[0]; if (!t) return;
  T.reveal(P, t, `${I().J(n.name, '이가')} ${I().pk(P, EYE_LINE)}`);
};
// 체질 검사: 열여섯 아래에 문파·세가에 들 때
T.bodyExam = function (P, f) {
  if (!f || P.age > 16 || !['sect', 'clan'].includes(f.lad) || P.R() >= 0.5) return;
  const t = hiddenGood(P, ['지체', '맥'])[0]; if (!t) return;
  T.reveal(P, t, `${f.n} 입문 때 체질을 살피던 장로가 손을 멈췄다.`);
};
T.kiyonReveal = function (P, cats) { // cats: 깨울 수 있는 특성 갈래(기연 사건은 몸·맥·재능만, 원장 L-A389)
  if (P.R() >= 0.5) return;
  const t = hiddenGood(P, cats)[0]; if (!t) return;
  T.reveal(P, t, '기연 속에서 몸 깊은 곳의 무언가가 깨어났다.');
};

// ---------- 해마다(무공이 떠오름·가르치며 깨달음·스승의 눈) ----------
const SYL = ['청', '운', '천', '무', '현', '비', '혈', '설', '광', '태', '일', '귀', '진', '허', '명', '공'];
// ---------- 선천과 후천(2026-12-14 사용자: 「선천도 중요하지만 후천도 중요하다」) ----------
// 경지가 오르는 빠르기는 타고난 것만이 아니라 이끌어 준 사람·사문의 투자·실전·강호행에 크게 좌우된다. 천무지체라도 마을에 눌러앉아 싸움을 피하면 빨리 오르지 않는다.
//  inv(투자): 문파·세가의 정식 제자, 나보다 높은 스승, 최근 열 해에 먹은 영약
//  grit(실전): 해마다 치른 싸움을 쌓되 묵으면 옅어진다(실전을 멈추면 감이 무뎌진다). 해마다 두 번 남짓 칼을 섞어야 다 찬다
//  road(강호행): 유람·협행·의뢰·소속의 일로 바깥을 돈 해. 강호와 연을 끊으면(quiet) 끊긴다
// 스승의 솜씨(0~1). 나보다 높고, 가까이 있고, 가르칠 줄 아는 사람일수록 크다(2026-12-26 사용자: 스승의 존재가 특히 중요하다. 잘 가르치는 스승, 대문파의 체계적인 교육)
const GOODT = /가르치는 기쁨|친전제자|자애로운|온후|정이 많음|꼼꼼함|기다릴 줄/, BADT = /냉혈|광기|오만|불같음|게으름|잔혹/;
T.mentor = P => Math.max(0, ...I().relPeople(P, ['스승']).filter(n => n.alive !== false && !n.gone && !n.captive && (n.realm || 0) > (P.realm || 0)).map(n => {
  const ts = (n.traits || []).map(t => typeof t === 'string' ? t : t.n || '');
  return Math.max(0.3, Math.min(1, 0.5 + 0.1 * Math.min(3, n.realm - P.realm) + Math.max(-0.1, Math.min(0.15, (n.bond || 0) / 500)) + (ts.some(t => GOODT.test(t)) ? 0.2 : 0) - (ts.some(t => BADT.test(t)) ? 0.15 : 0)));
}));
// 큰 벽(초절정·화경)을 넘을 채비(0~1): 스승이 가장 크고, 초식 숙련과 실전이 뒤를 잇는다. 스승이 없으면 문파의 체계가 절반을 대신한다. 이름난 사람도 같은 몫으로 센다(v2/engine/systems/growth.js ready)
T.ready = function (P, to) {
  const n = T.nurture(P), i = I(), m = i.mainArt(P);
  const p = { 스승: Math.max(T.mentor(P), 0.5 * n.school), 실전: Math.min(1, (P.real || 0) / (to >= 6 ? 900 : 650)), 초식: m && !m.lock ? Math.min(1, i.s12(m) / (to >= 6 ? 12 : 10)) : 0 };
  return { v: 0.4 * p.스승 + 0.3 * p.실전 + 0.3 * p.초식, low: ['스승', '초식', '실전'].sort((a, b) => p[a] - p[b])[0] };
};
T.nurture = function (P) {
  const X = I(), m = P.member, f = m && X.facDef(m.fid), fl = P.flags || {};
  let inv = 0, school = 0;
  // 세력이 사람을 기르는 정도(v3 감사 2026-12-15: 「고용」 한 칸이 투자를 0으로 만들어 흑수방·녹림 생의 절정 도달이 백에 셋이었다).
  // 세력 종류가 기르는 정도를 정하고, 몸의 신분(정식·고용·객경)은 거기에 배수로만 곱한다. 교도 집에서 난 아이는 고용으로 적혀도 교가 기른다
  if (f && m) { const V = LIFE.V3, kind = V ? V.kindOf(f) : '문파';
    const RAISE = { 문파: 1, 불문: 1, 세가: 1, 교: 1, 암: 0.6, 관: 0.55, 방회: 0.45, 연합: 0.45, 표국: 0.45, 녹림: 0.4, 수채: 0.4, 방: 0.35, 상단: 0.2 };
    const bodyM = f.lad === 'demon' && m.kind === '고용' ? 1 : ({ 고용: 0.6, 객경: 0.4, 속가: 0.6 })[m.kind] ?? 1;
    inv += ((f.prestige || 1) >= 2 ? 0.55 : 0.4) * (RAISE[kind] ?? 0.4) * bodyM; school = ((f.prestige || 1) >= 2 ? 1 : 0.6) * (RAISE[kind] ?? 0.4) * bodyM; }
  const mt = T.mentor(P); if (mt) inv += 0.1 + 0.35 * mt; // 잘 가르치는 스승은 문파 하나의 몫을 한다
  const pills = (P.medicineLedger || []).filter(r => r.year > P.year - 10).length;
  inv += Math.min(0.4, pills * 0.08);
  const grit = Math.min(1, (fl.grit || 0) / 10), road = fl.quiet ? 0 : Math.min(1, (fl.road || 0) / 2.5);
  return { inv: Math.min(1.2, inv), grit, road, school };
};
// 후천의 배율: 아무것도 없으면 0.5, 다 갖추면 1.5 언저리. 천무지체 같은 몸(fx.nurtureAmp)은 후천이 받쳐 줄수록 격이 다르게 벌어진다
T.nurtureMul = function (P) {
  const n = T.nurture(P), base = (LIFE.earlyMul ? LIFE.earlyMul(P.flags.artAge) : 1) * /* 일찍 배운 몸이 빠르다(v2/engine/systems/growth.js early) */ (0.5 + 0.5 * Math.min(1, n.inv) + 0.35 * n.grit + 0.15 * n.road);
  const amp = best(P, 'nurtureAmp');
  return amp ? base * (1 + amp * Math.max(0, base - 0.65)) : base;
};
// 낮은 벽(일류·절정)을 볼 눈: 투자 + 실전 + 깨달음(engine/life.js breakYear)
// 천무지체 같은 재목(fx.prodigy)은 혼자서도 무공을 다듬어 길을 찾는다(삼류 무공을 배워도 경지가 오른다)
// 한 세력에 오래 몸담으면 윗사람·선배가 어깨너머로 길을 보여 준다(2026-12-21 측정: 방회·산채·표국 사람은 투자가 얕아 서른 넘어서도 일류 문턱을 못 봤다). 해마다 조금씩, 위로 막힘
const yearsIn = P => P.member && !P.flags.ronin ? Math.max(0, P.year - (P.member.since || P.year)) : 0;
T.guide = P => { const n = T.nurture(P); return n.inv + 0.5 * n.grit + 0.1 * (P.enl || 0) + 0.6 * best(P, 'prodigy') + Math.min(0.3, yearsIn(P) * 0.035); };
// 영약·내단을 붙드는 몸(fx.pillAbsorb): 같은 약에서 더 많이 남기고 더 많이 녹인다(engine/cultivation/foundation.js)
T.pillAbsorb = P => Math.max(1, best(P, 'pillAbsorb'));
// 해마다 실전·강호행을 쌓는다(engine/life.js trainYear 첫머리, 돌파보다 먼저)
T.nurtureYear = function (P, cnt) {
  const fl = P.flags, fresh = Math.max(0, (P.fights || 0) - (fl.gritF ?? (P.fights || 0)));
  fl.gritF = P.fights || 0;
  if (fl.artAge == null && (P.arts || []).some(a => !a.lock)) fl.artAge = P.realm > 0 && P.age > 12 ? 8 : Math.max(4, P.age); // 첫 무공을 배운 나이. 이 칸이 없던 옛 저장은 보통 나이로 본다
  fl.gritNow = { y: P.year, n: fresh }; // 올해 칼을 섞은 횟수(돌파의 계기, engine/life.js breakYear)
  fl.grit = (fl.grit || 0) * 0.8 + Math.min(5, fresh);
  const out = (cnt.유람 || 0) + (cnt.협행 || 0) + (cnt.의뢰 || 0) + (cnt.탐색 || 0) + (cnt.사문 || 0) * 0.5;
  fl.road = (fl.road || 0) * 0.7 + Math.min(2, out / 2);
};
T.year = function (P, cnt) {
  const { mainArt, sungCap, artMax, s12, say, pk, learn, GRADES, gIdx, addFame, addAch, relPeople } = I();
  const idea = best(P, 'idea');
  const m = mainArt(P);
  if (idea && m && P.age >= 10 && P.R() < idea) {
    const cap = sungCap(P, m) / 12 * artMax(m.def);
    if (m.sung < cap) {
      const before = s12(m); m.sung = Math.min(cap, m.sung + artMax(m.def) / 12 * (1 + P.R()));
      say(P, `${pk(P, ['밥을 먹다가', '잠결에', '빗소리를 듣다가', '길을 걷다가'])} 머릿속에서 초식 하나가 떠올랐다. ${I().J('「' + m.def.n + '」', '이가')} ${I().sungTxt(m, before)}에서 ${I().J(I().sungTxt(m), '으로')} 깊어졌다.`, 'art');
      (P.ideaLog = P.ideaLog || []).push(P.age);
    }
    if (P.realm >= 3 && P.enl >= 2 && P.R() < idea * 1.2 && !(P.flags.ideaArtY > P.year - 6)) {
      const gi = Math.min(LIFE.INVENT.CAP, gIdx(m.def.g) + 1, Math.max(0, P.realm - 2));
      if (gi > gIdx(m.def.g) || P.R() < 0.4) {
        P.flags.ideaArtY = P.year;
        const def = LIFE.INVENT.make(P, m.def, { gi }), nm = def.n;
        learn(P, def, '머릿속에 떠오른 대로 지어 익히기 시작했다');
        P.created = (P.created || []).concat(nm); addAch(P, '무공 창안'); addFame(P, 1000 * (gi + 1));
        P.events.push(`${P.age}세에 머릿속에 떠오른 무공 ${I().J('「' + nm + '」', '을를')} 지었다`);
      }
    }
  }
  // 명문의 자제도 사문 지급과 합쳐 다섯 해 간격을 지킨다.
  if (T.isHeir(P) && P.age >= 8 && P.age <= 20 && P.age % 5 === 0 && P.year - (P.flags.sectPillY || -99) >= 5) {
    const o = P.origin || {}, f = I().facDef((o.join || [])[0] || o.f) || (P.member && I().facDef(P.member.fid));
    const tier = HEIR_PILL[Math.min(3, Math.max(1, (f && f.prestige) || 1))];
    let g = P.age >= 16 ? tier[1] : tier[0]; if (g === '상품') g = T.highPill(P);
    say(P, `${f ? f.n + '의 ' : ''}어른들이 ${g === '상품' ? '귀한' : g === '중품' ? '값비싼' : ''} 영약을 내렸다. 다른 아이들은 구경도 못 하는 약이다.`, 'muted');
    P.flags.sectPillY = P.year; I().givePill(P, g, null, null, { fid: f && f.id });
  }
  // 알아본 사문·가문의 투자(2026-12-14 사용자: 가문·사문이 알아보고 빠르게 투자한다 — 신공, 최상급 영약). 세 해마다 서른까지, 사문의 이름(위상)만큼
  { const m = P.member, f = m && I().facDef(m.fid);
    if (f && (f.prestige || 1) >= 2 && ['sect', 'clan', 'demon'].includes(f.lad) && T.prodBacked(P, f) && P.age >= 10 && P.age <= 30 && P.year - (P.flags.prodInvY || -99) >= 5 && P.year - (P.flags.sectPillY || -99) >= 2) {
      P.flags.prodInvY = P.year; P.flags.sectPillY = P.year;
      const g = P.age >= 16 ? T.highPill(P) : '중품'; // 최상급 영단은 후계자에게만 한 번 내려온다(2026-12-25 사용자: 최상급 영약 얻기가 너무 쉽다. v2/engine/systems/heir.js)
      say(P, pk(P, [`${f.n}의 어른들이 비고를 열었다. 대대로 아껴 온 귀한 영약이 내 앞에 놓였다. "네 몸에 쓰는 것이 아깝지 않다."`, `${f.n}에서 귀한 약재를 아낌없이 넣은 영약을 보내왔다. 다른 제자들은 이름만 들어 본 약이다.`, `장로 회의가 끝난 밤, 귀한 영약 한 함이 처소에 놓여 있었다. 사문이 나에게 거는 것이 무엇인지 말하지 않아도 알 수 있었다.`]), 'muted');
      I().givePill(P, g, null, null, { fid: f.id });
    } }
  // 체질에 맞는 무공을 만난다(음·양 심법, 독공, 검): 맞는 것이 없을 때 해마다 15%
  const fit = I().fxAll(P, 'fit')[0];
  if (fit && P.age >= 12 && P.R() < 0.15) {
    const { heartArt, learn, gIdx, COMMON_GRADE } = I();
    const lim = Math.min(4, (COMMON_GRADE[P.realm] || 0) + 1), h = heartArt(P);
    const isYY = fit === '음' || fit === '양' || fit === '음양';
    const has = isYY ? h && (fit === '음양' ? /음|양/.test(h.def.yy || '') : yyOf(h.def) === fit) : P.arts.some(a => a.def.k === fit);
    if (!has) {
      const pool = G.ARTS.filter(d => gIdx(d.g) <= lim && !P.arts.some(a => a.def.n === d.n) && (isYY ? d.role === '심법' && (fit === '음양' ? /음|양/.test(d.yy || '') : yyOf(d) === fit) : d.k === fit));
      if (pool.length) { const d = pool.sort((x, y) => gIdx(y.g) - gIdx(x.g)).slice(0, 8)[Math.floor(P.R() * Math.min(8, pool.length))]; learn(P, d, isYY ? `몸이 먼저 반기는 결의 심법이었다. ${I().J(pk(P, ['떠돌이 노인이 남긴 책', '헌책방 구석의 낡은 책', '폐사의 벽에 새겨진 구결']), '으로')} 익히기 시작했다` : `손에 맞는 무공을 만났다. ${I().J(pk(P, ['떠돌이 무사가 남긴 책', '헌책방 구석의 낡은 책']), '으로')} 익히기 시작했다`); }
    }
  }
  // 숨만 쉬어도: 심법이 없어도 단전에 기운이 고인다(breath 2 이상)
  const bth = T.breath(P);
  if (bth >= 2 && !I().heartArt(P) && !P.flags.crippled) { const before = P.qi; P.qi = Math.min(P.capa, P.qi + 0.25 * bth * T.qiMul(P) * (1 + 0.15 * P.realm)); if (before < 1 && P.qi >= 1) say(P, '아무것도 배우지 않았는데 숨을 쉴 때마다 아랫배가 따뜻해진다.', 'muted'); }
  // 혼자서 최적화: 대성한 무공을 제 몸에 맞게 고쳐 써서 한 등급 위의 위력을 낸다(refine)
  const rf = best(P, 'refine');
  if (rf && P.R() < rf) {
    const { gIdx, GRADES } = I();
    const cand = P.arts.filter(a => !a.lock && s12(a) >= 11 && gIdx(a.def.g) < 5 && !a.refined).sort((a, b) => gIdx(b.def.g) - gIdx(a.def.g))[0];
    if (cand) {
      const gi = gIdx(cand.def.g) + 1, old = cand.def.n;
      cand.lineage = [...new Set([...(cand.lineage || []),old])];
      cand.def = Object.assign({}, cand.def, { g: GRADES[gi], tech: [1, 1.5, 2.2, 4, 8, 15][gi], n: '진' + old });
      cand.refined = true; cand.sung = Math.min(cand.sung, artMax(cand.def) * 0.75);
      say(P, `${I().J('「' + old + '」', '을를')} 몸에 맞게 고쳐 썼다. 군더더기를 덜어 내자 한 등급 위의 무공이 되었다: 「${cand.def.n}」(${GRADES[gi]}).`, 'big');
      (P.refineLog = P.refineLog || []).push(old);
    }
  }
  // 교육의 천재: 제자를 가르치다 스스로 깨닫는다
  if (T.teach(P) > 1 && relPeople(P, ['제자']).some(b => b.alive) && P.R() < 0.2) { P.trigger = Math.max(P.trigger || 0, 1); say(P, '제자에게 초식을 풀어 설명하다가 스스로 막혀 있던 곳이 풀렸다.', 'muted'); }
  // 스승의 눈(해마다)
  for (const n of relPeople(P, ['스승'])) if (n.alive) T.teacherEye(P, n, false);
};

// ---------- 2-4 고수가 먼저 온다 / 2-5 사문의 과정 (월 사건) ----------
T.events = function* (P, cnt) {
  yield* prodRevealYear(P);
  if (!P.alive) return;
  yield* scoutYear(P);
  if (!P.alive) return;
  yield* prodigyYear(P);
  if (!P.alive) return;
  if (LIFE.BL) { yield* LIFE.BL.year(P); if (!P.alive) return; } // 천무지체 밖의 극품 몸이 드러난 뒤의 쟁탈·견제·시기(engine/cultivation/bodylore.js)
  if (LIFE.KS) { yield* LIFE.KS.year(P); if (!P.alive) return; } // 천살성(engine/combat/killstar.js)
  yield* sectYear(P, cnt);
};
const YY_FAC = { 음: ['bingung'], 양: ['taiyanggong', 'nanhaisun'] };
// ---------- 천하가 탐내는 재목(2026-12-09 사용자: 천무지체임이 밝혀지면 제자로 삼으려 들거나 공동전인, 반대 세력의 견제) ----------
// fx.prodigy(천무지체 1, 대종사의 자질·공령지체 같은 극품 재능은 그보다 드물게)가 드러나고, 그 소문이 날 까닭(고수가 찾아옴·체질 검사·이름)이 있을 때
//  · 쟁탈(vie): 두 문파의 어른이 같은 해에 찾아와 서로 데려가려 한다. 이미 사문이 있으면 사문이 내주지 않고 나를 끌어올린다. 고르지 않은 쪽은 섭섭함을 품는다
//  · 비무(vieDuel): 데려가지 못한 문파가 그 문파의 후기지수를 보내 내가 소문만큼인지 겨뤄 본다(쟁탈의 뒷이야기)
//  · 공동전인(coheir): 평생 승부를 못 낸 은거 고수 둘·셋이 나를 함께 가르쳐 누가 옳았는지 보려 한다. 몇 해 뒤 한 사람이 먼저 떠나며 남은 내공을 넘긴다
//  · 견제(chk): 맞선 편(정파 아이면 마교·사파·살문, 마·사의 아이면 무림맹·정파)이 먼저 끌어들이려 하고, 거절하면 몇 해 뒤 자라기 전에 꺾으러 온다. 스승·사문이 막아 주기도 한다
// ---------- 재목이 드러나는 길(2026-12-09 사용자: 출생에 따라 다르다. 소작농이나 보통 집에 나면 나중에 두각을 드러내기 시작하고, 기운으로 알아보는 일은 없다.
// 명문가에 나면 경지 높은 어른이 알아보고 비밀리에 혹은 공표하고 키운다) ----------
//  · 명문(그 문파·세가 어른의 손주·직계): 세 살에서 여덟 살 사이, 집안의 절정 이상 어른이 몸을 짚어 보고 안다. 집안이 숨길지 알릴지 정한다
//      알리면 곧 세상이 안다(쟁탈·견제가 일찍 온다). 숨기면 집안 어른만 알고, 몇 해 뒤 비무·이름·입방아로 들킬 수 있다(들키면 경쟁 문파가 속았다며 따진다)
//  · 보통 집: 아무도 모른다. 무공을 배우고 성취가 남달라야(열여섯에 이류, 스물하나에 일류, 스물여덟에 절정) 그걸 본 사람(스승, 또는 비무를 본 문파 어른)이 몸을 짚어 보고 안다.
//      그 사람의 입에서 몇 해 뒤, 또는 이름이 나면 세상으로 퍼진다
// 세상이 알게 된 뒤(flags.prodPub)에만 쟁탈·공동전인·견제(prodigyYear)와 소문을 듣고 오는 고수(scoutYear)가 온다
const isProd = t => !!(t && (t.fx || {}).prodigy) && !(LIFE.BL && LIFE.BL.owns(t)); // 금강지체처럼 engine/cultivation/bodylore.js가 맡는 몸은 여기서 드러내거나 다투지 않는다(이름·소문이 두 번 붙던 것)
const prodTrait = P => P.traits.filter(isProd).sort((a, b) => b.fx.prodigy - a.fx.prodigy)[0] || null;
const HOUSE_LAD = ['sect', 'clan', 'demon', 'shadow', 'beggar', 'league'];
T.houseOf = P => { const o = P.origin || {}; if ((o.rank || 0) < 1) return null; const f = I().facDef((o.join || [])[0] || o.f); return f && HOUSE_LAD.includes(f.lad) ? f : null; };
T.prodKnown = P => P.flags.prod || null;
// 이름을 붙여 준다: 아직 숨은 특성이면 드러내고, 이미 아는 것(시작 설정에서 고른 것)이면 그 사람이 이름을 불러 준 것만 적는다
function nameIt(P, t, lead) {
  // 이야기 글에 품 꼬리표(「(극품)」)를 붙이지 않는다. 품은 특성 칩에서만 보인다(원장 L-A180)
  if (!T.reveal(P, t, lead)) { I().say(P, `${lead} 「${t.n}」. 그 이름을 남의 입으로 처음 들었다.`, 'big'); if (t.n === '천무지체') I().addAch(P, '천무지체'); }
}
// 재목을 알아볼 자격(2026-12-25 사용자: 아무나 찾아와 알아보는 것이 말이 안 된다). 몸을 짚어 이름까지 아는 사람은 화경 이상이거나,
// 절정 이상이면서 여러 해 곁에서 지켜본 사람(집안 어른, 세 해 넘게 가르친 스승)뿐이다. 그 밖의 사람은 이상하다고만 여긴다
const canSee = (P, n, near) => !!n && (n.realm >= 6 || (n.realm >= 4 && (near || P.year - (n.met || P.year) >= 3)));
T.canSee = canSee;
function houseElder(P, f) {
  const X = I();
  const kin = X.relPeople(P, ['아버지', '어머니', '조부모', '친척']).filter(n => n.alive !== false && canSee(P, n, true)).sort((a, b) => b.realm - a.realm)[0];
  if (kin) return kin;
  const role = f.lad === 'clan' ? '가문의 원로' : f.lad === 'demon' ? '교의 장로' : '장로';
  const n = X.makeNpc(P, role, [0, 0], { fac: f, band: (f.prestige || 1) >= 2 ? [6, 6] : [4, 4], keep: true }); /* 큰 집은 화경 어른이, 작은 집은 태어날 때부터 나를 보아 온 절정 어른이 안다 */ n.fid = f.id; n.org = f.n; n.age = 60 + Math.floor(P.R() * 20); X.fleshOut(P, n);
  X.meet(P, n, '친척'); n.kinWord = /손주|손녀/.test((P.origin || {}).n || '') ? '할아버지' : '집안 어른'; n.houseRole = role;
  return n;
}
function* prodRevealYear(P) {
  const X = I(), F = P.flags, t = prodTrait(P); if (!t || P.captivity || P.jail) return;
  const hf = T.houseOf(P), nm = n => `${n.epithet ? '「' + n.epithet + '」 ' : ''}${n.name}`;
  // 명문: 집안 어른이 짚어 본다
  if (!F.prod && hf && P.age >= 3 && P.age <= 8 && P.R() < 0.45) {
    const e = houseElder(P, hf), who = e.kinWord ? `${e.kinWord} ${e.name}` : nm(e);
    const lead = `${LIFE.ageWord(P.age)} 되던 해, ${hf.n}의 ${e.houseRole || e.role || '어른'}인 ${X.J(who, '이가')} 마당에서 뛰노는 나를 불러 세웠다. 내 손목과 어깨, 등뼈 마디를 하나하나 짚어 내려가던 손이 허리께에서 멈췄다. 한참 말이 없더니 문을 닫고 집안 어른들을 불러 모았다. "…하늘이 무(武)를 위해 낸 몸이다. 내 눈이 틀렸기를 바랄 정도다."`;
    const ch = LIFE.AUTO.delegated(P) ? (P.R() < 0.5 ? 0 : 1) : yield { ask: '집안의 결정', text: lead, who: e, major: true, options: [['숨긴다', '집안 어른 몇만 알고 바깥에는 평범한 아이로 키운다. 들키면 시끄럽다'], ['알린다', '집안의 이름이 오르지만, 경쟁 문파와 맞선 편이 일찍 움직인다']] };
    X.say(P, lead, 'big');
    nameIt(P, t, `${X.J(who, '이가')} 내 몸을 이렇게 불렀다:`);
    F.prod = { how: 'house', y: P.year, age: P.age, by: who, secret: ch === 0 };
    if (!X.relPeople(P, ['스승']).includes(e)) { X.meet(P, e, '스승'); X.relHook(P, e, '스승'); } e.bond = Math.max(e.bond || 0, 35);
    X.givePill(P, (hf.prestige || 1) >= 3 ? T.highPill(P) : '중품', null, null, { fid: hf.id });
    if (ch === 0) X.say(P, `그날부터 ${X.J(who, '은는')} 남의 눈을 피해 새벽마다 뒤뜰에서 나를 따로 가르쳤다. 집안 사람들의 입도 막았다. 바깥에서 나는 "몸이 조금 튼튼한 아이"로 통했다. "때가 오기 전까지 네 몸은 네 것이 아니라 집안의 비밀이다."`, 'muted');
    else { F.prodPub = P.year; X.addFame(P, 200); X.repAdd(P, hf.id, 10); X.say(P, `${X.J(hf.n, '은는')} 잔치를 열었다. 무림 곳곳에서 축하 서신이 왔고, 축하 사절 틈에는 남의 집 사정을 살피러 온 눈도 섞여 있었다. "${hf.n}에 ${t.n}가 났다"는 말이 한 해 만에 천하에 퍼졌다.`, 'big'); }
    return;
  }
  // 숨긴 것이 들킨다: 열 살부터. 어린 나이에 높은 경지·이름이 나면 감추기 어렵다
  if (F.prod && F.prod.secret && F.prodPub == null) {
    if (P.age < 10 || F.prodHideY > P.year - 4) return;
    const young = P.realm >= 3 && P.age <= 20, famed = (P.fameMax || 0) >= 1500;
    if (P.R() >= 0.04 + (young ? 0.25 : 0) + (famed ? 0.3 : 0)) return;
    const why = young ? `${LIFE.ageWord(P.age)}에 ${X.REALMS[P.realm]}에 오른 아이를 두고 비무장 구경꾼들이 수군거렸다. 다른 문파의 태상장로가 비무를 보러 와 있었다. 화경에 오른 지 오래된 사람이었다. 그가 내 손목을 잡아 보고는 우리 집안 어른에게 왜 숨겼느냐고 물었다.`
      : famed ? '이름이 나자 내 지난 일을 캐는 사람이 늘었다. 어려서부터 집안 어른이 나만 따로 가르쳤다는 말이 새어 나갔다.'
      : '집안 하인 하나가 술자리에서 입을 잘못 놀렸다. 우리 집 아이 몸이 보통이 아니라 어른들이 쉬쉬한다는 말이었다.';
    const rivals = LIFE.nearOnly(P, G.FACTIONS.filter(f => f.id !== (hf || {}).id && f.t === (hf || {}).t && (f.prestige || 1) >= 2 && (!X.factionAlive || X.factionAlive(P, f.id))));
    const rv = rivals.length ? X.pk(P, rivals) : null, hn = (hf || {}).n || '그 집';
    const lead = `${why}${rv ? ` 얼마 뒤 ${rv.n}에서 사람이 와 따졌다. "${X.J(hn, '이가')} 그런 몸을 감추고 무림을 속였소. 무슨 꿍꿍이요?"` : ''}`;
    const ch = LIFE.AUTO.delegated(P) ? (P.R() < 0.6 ? 0 : 1) : yield { ask: '숨겨 온 몸이 들키다', text: lead, major: true, options: [['인정한다', '이제 감출 수 없다'], ['발뺌한다', '잘 넘기면 몇 해 더 감춘다. 들키면 더 시끄럽다']] };
    X.say(P, lead, 'big');
    if (ch === 1 && X.check(P, '지략', 55, 0, '발뺌').ok) { F.prodHideY = P.year; X.say(P, '"아이가 남보다 조금 일찍 깨친 것뿐이오." 집안 어른들과 말을 맞췄다. 의심은 남았지만 소문은 거기서 멎었다.', 'muted'); return; }
    F.prod.exposed = P.year; F.prodPub = P.year; X.addFame(P, 150); if (rv) X.repAdd(P, rv.id, ch === 1 ? -20 : -10);
    X.say(P, ch === 1 ? `발뺌은 오래가지 못했다. 거짓말까지 했다는 말이 붙어 소문은 더 크게 번졌다. "${hn}에 숨겨 둔 ${t.n}가 있다."` : `집안은 더 감추지 않았다. "${hn}에 숨겨 둔 ${t.n}가 있다"는 말이 천하에 퍼졌다.`, 'big');
    return;
  }
  // 보통 집(또는 명문인데 어려서 못 알아본 아이): 성취가 남달라야 본 사람이 안다
  if (F.lvAt !== P.realm) { F.lvAt = P.realm; F.lvY = P.year; } // 지금 경지에 언제 올랐는지. 몇 해 전에 이룬 경지를 처음처럼 말하지 않는다(원장 L-A151)
  if (!F.prod && (!hf || P.age > 8) && P.age >= 8) {
    const lv = P.realm, odd = (lv >= 2 && P.age <= 16) || (lv >= 3 && P.age <= 21) || (lv >= 4 && P.age <= 28);
    if (!odd || P.year - F.lvY > 1 || P.R() >= 0.5) return;
    const tch = X.relPeople(P, ['스승']).filter(n => n.alive !== false && n.realm >= 3).sort((a, b) => b.realm - a.realm)[0];
    const brag = `${LIFE.ageWord(P.age)}에 ${X.REALMS[lv]}. ${lv <= 2 ? '같이 시작한 아이들이 아직 기초 심법을 붙들고 있을 때였다.' : lv === 3 ? (P.member && ['sect', 'demon'].includes((X.facDef(P.member.fid) || {}).lad) ? '나보다 열 살 많은 사형들도 아직 오르지 못한 자리였다.' : '무관에서 십 년을 구른 어른들도 아직 오르지 못한 자리였다.') : '사람들이 내 나이를 두 번씩 물었다.'}`;
    // 스승이 못 알아보면 이상하다고만 여기고, 볼 줄 아는 사람에게 편지를 쓴다. 그 사람이 다음 해에 온다
    if (tch && !canSee(P, tch) && !F.prodOdd) {
      F.prodOdd = { y: P.year, by: tch.name };
      X.say(P, `${brag} ${X.J(nm(tch), '이가')} 수련을 마친 나를 한참 보았다. "가르치지 않은 것까지 네가 먼저 해낸다. 까닭을 나는 모르겠구나. 이런 몸을 볼 줄 아는 분께 편지를 써 보마."`, 'big');
      return;
    }
    if (tch && canSee(P, tch)) {
      const lead = `${brag} ${X.J(nm(tch), '이가')} 수련을 마친 나를 불러 앉혔다. 내 손목을 쥐고 뼈마디와 맥을 하나하나 짚더니 오래 말이 없었다. "…내 눈이 어두웠구나. 처음부터 이상하다 했다. 가르친 것보다 늘 한 걸음 앞서 있었지." 스승이 목소리를 낮췄다. "당분간 아무에게도 말하지 마라."`;
      X.say(P, lead, 'big'); nameIt(P, t, '스승이 내 몸을 이렇게 불렀다:');
      F.prod = { how: 'deed', y: P.year, age: P.age, by: tch.name, pubDue: P.year + 2 + Math.floor(P.R() * 3), hush: true }; // 스승이 입을 막았다. 말은 스승이 아니라 본 사람들에게서 샌다
      tch.bond = Math.min(Math.max(100, tch.bond || 0), (tch.bond || 0) + 10);
      return;
    }
    const sd = X.sideOf(P), sides = sd === '마' || sd === '암' ? ['마', '암'] : sd === '사' ? ['사'] : ['정'];
    const fs = LIFE.nearOnly(P, G.FACTIONS.filter(f => sides.includes(f.t) && ['sect', 'clan', 'demon', 'beggar', 'bandit'].includes(f.lad) && (f.prestige || 1) >= 2 && (!X.factionAlive || X.factionAlive(P, f.id)))); // 화경 장로가 있는 큰 곳
    const f = fs.length ? X.pk(P, fs) : null;
    const n = X.makeNpc(P, f ? '태상장로' : '떠돌이 노고수', [0, 0], { band: [6, 6], keep: true }); if (f) { n.fid = f.id; n.org = f.n; } n.age = 55 + Math.floor(P.R() * 25); X.fleshOut(P, n);
    const letter = F.prodOdd && F.prodOdd.by;
    const lead = `${letter ? `스승이 편지를 보낸 지 한 해쯤 지나 노인 한 사람이 찾아왔다. ${T.introOf(P, n)} 노인은 내가 수련하는 것을 하루 종일 지켜본 뒤에 내 손목을 잡았다.` : `${brag} 장터 공터에서 나보다 나이 많은 무관 제자와 겨루어 이긴 날이었다. 지나던 노인이 끝까지 지켜보다가 다가와 내 손목을 잡았다. ${T.introOf(P, n)}`} 그는 내 어깨와 등뼈를 차례로 짚어 보더니 웃음을 거두었다. "누구한테 배웠느냐. …아니, 누구한테 배웠든 상관없겠구나. 이 몸이면."`;
    const free = !P.member || ['속가', '고용', '객경'].includes(P.member.kind);
    const ch = LIFE.AUTO.delegated(P) ? (free && f && P.R() < 0.7 ? 0 : 1) : yield { ask: '나를 알아본 사람', text: lead, who: n, major: true, options: free && f ? [[`${X.J(n.name, '을를')} 따라 ${f.n}에 든다`, '그의 친전제자'], ['사양한다', '그는 본 것을 오래 담아 두지 않을 것이다']] : [['고개를 숙인다', '']] };
    X.say(P, lead, 'big'); nameIt(P, t, `${X.J(n.name, '이가')} 내 몸을 이렇게 불렀다:`);
    F.prod = { how: 'deed', y: P.year, age: P.age, by: n.name, pubDue: P.year + 1 + Math.floor(P.R() * 3) };
    if (ch === 0 && free && f) { X.join(P, f.id, `${n.name}의 손에 이끌려 `); if (P.member && P.member.fid === f.id) { if (!X.relPeople(P, ['스승']).includes(n)) { X.meet(P, n, '스승'); X.relHook(P, n, '스승'); } n.bond = Math.max(n.bond || 0, 30); if (f.lad === 'sect') { P.member.disc = '친전제자'; P.member.cls = '갑'; } } }
    else X.meet(P, n, '아는 사람');
    return;
  }
  // 알아본 사람의 입에서 세상으로
  if (F.prod && F.prod.how === 'deed' && F.prodPub == null && (P.year >= F.prod.pubDue || ((P.fameMax || 0) >= 800 && P.year > F.prod.y))) { // 「아무에게도 말하지 마라」 한 그해에 소문이 돌지 않는다(원장 L-A151)
    F.prodPub = P.year;
    X.say(P, `${F.prod.hush ? '나를 겨뤄 본 사람들 입에서' : F.prod.by + '의 입에서'} 시작된 말이 돌고 돌았다. 어느새 강호에 "${LIFE.ageWord(P.age)} ${X.REALMS[P.realm]} 하나가 ${t.n}라더라"는 소문이 퍼져 있었다. 낯선 사람들이 내 얼굴을 보러 오기 시작했다.`, 'big');
    X.addFame(P, 100);
  }
}
const prodOf = P => { const t = prodTrait(P); return t ? { t, w: t.fx.prodigy } : null; };
const heardOf = P => P.flags.prodPub != null; // 세상이 알게 된 뒤에만(집안이 알렸거나, 숨긴 것이 들켰거나, 알아본 사람의 입에서 소문이 났거나)
const whyHeard = (P, t) => P.flags.prodTold ? '' : (P.flags.prodTold = 1, whyFirst(P, t));
const whyFirst = (P, t) => { const d = P.flags.prod || {}, hf = T.houseOf(P);
  if (d.how === 'house' && !d.exposed) return `${X0().J((hf || {}).n || '집안', '이가')} 「${t.n}」가 났다고 천하에 알린 뒤였다.`;
  if (d.how === 'house') return `${(hf || {}).n || '집안'}에서 숨겨 온 아이가 「${t.n}」라는 말이 퍼진 뒤였다.`;
  return `${d.by || '누군가'}의 입에서 「${t.n}」라는 말이 나온 뒤로 소문이 돌았다.`; };
const X0 = () => I();
const SIDE_FOE = { 정: ['마', '암'], 중: ['마', '암'], 관: ['마', '암'], 사: ['정'], 마: ['정'], 암: ['정'] };
// 기명·객원 사부를 들일 때 먼저 모신 스승이 한마디 한다. 정이 깊으면 보내 주고, 얕으면 서운해한다(원장 L-A344)
function mainReact(P, m) {
  const X = I(), t = P.bonds.find(b => b !== m && b.alive !== false && (b.rels || []).includes('스승'));
  if (!t) return;
  const b = t.bond || 0, nm = `${t.name} 사부`;
  if (b >= 60) X.say(P, `그 말을 전하자 ${J2(X, nm, '이가')} 찻잔을 내려놓았다. "${m.name} 어른이라면 내가 못 가르치는 것을 가르칠 게다. 배워 와서 나한테도 보여 다오."`, 'bond');
  else if (b >= 20) X.say(P, `${J2(X, nm, '은는')} 한동안 말이 없다가 입을 열었다. "가르치는 사람이 둘이면 듣는 귀도 둘이어야 한다. 새것을 배우되 내 것을 버리지는 마라."`, 'bond');
  else { t.bond = b - 5; X.say(P, `${J2(X, nm, '은는')} 내 쪽을 보지 않고 말했다. "그래, 내 칼이 모자랐던 게지." 그날 저녁 연무장에 사부의 자리가 비어 있었다.`, 'muted'); }
}
const J2 = (X, w, p) => X.J(w, p);
function* prodigyYear(P) {
  const X = I(), pr = prodOf(P); if (!pr) return;
  if (P.captivity || P.jail || P.closed || !heardOf(P, pr.t)) return;
  const F = P.flags, side = X.sideOf(P), houseKid = (F.prod || {}).how === 'house' && !P.member && P.age < 16, myF = (P.member && X.facDef(P.member.fid)) || (houseKid ? T.houseOf(P) : null);
  const alive = f => f && (!X.factionAlive || X.factionAlive(P, f.id));
  const name = n => `${n.epithet ? '「' + n.epithet + '」 ' : ''}${n.name}`;
  const elder = (f, band) => { const n = X.makeNpc(P, f.lad === 'clan' ? '원로' : f.lad === 'demon' ? '호법' : f.lad === 'league' ? '장로' : '장로', [0, 0], { fac: f, age: 55 + Math.floor(P.R() * 25), keep: true }); n.fid = f.id; n.org = f.n; X.fleshOut(P, n); return n; };
  if (F.prodY > P.year - 2) return; // 한 해에 하나, 사이를 둔다
  // 쟁탈: 열여덟 아래, 한 번
  // 이미 이름을 이룬 고수(초절정 이상)를 아이 거두듯 데려가겠다는 쟁탈은 없다(2026-12-24 옥청 기록: 현경이 된 화산 진산제자를 「거두겠네」)
  if (!F.vie && P.age >= 7 && P.realm <= 4 && P.age <= ((F.prod || {}).how === 'deed' ? 26 : 18) && P.year - F.prodPub >= 1 && P.R() < 0.35 * pr.w) {
    const mine = side === '마' || side === '암' ? ['demon', 'shadow'] : side === '사' ? ['bandit', 'clan', 'sect'] : ['sect', 'clan'];
    const fs = LIFE.nearOnly(P, G.FACTIONS.filter(f => alive(f) && mine.includes(f.lad) && (side === '사' ? f.t === '사' : side === '마' || side === '암' ? ['마', '암'].includes(f.t) : f.t === '정') && (f.prestige || 1) >= 2 && (!myF || f.id !== myF.id)));
    if (fs.length < 2) { F.vie = { y: P.year, none: true }; return; }
    const A = X.pk(P, fs), B = X.pk(P, fs.filter(f => f.id !== A.id));
    const a = elder(A, [4, 6]), b = elder(B, [4, 6]);
    F.vie = { y: P.year, a: A.id, b: B.id }; F.prodY = P.year;
    const bound = myF && (houseKid || (P.member && !['속가', '고용', '객경'].includes(P.member.kind))); // 명문에서 난 아이는 아직 입문 전이어도 그 집안의 아이다
    const lead = `${whyHeard(P, pr.t)} 같은 달에 ${A.n}의 ${a.role} ${X.J(name(a), '과와')} ${B.n}의 ${b.role} ${X.J(name(b), '이가')} 찾아왔다. ${T.introOf(P, a)} ${b.introY == null ? (b.introY = P.year, `${X.J(b.name, '은는')} ${B.n}에서 ${X.pk(P, ['제자를 가장 많이 길러 낸', '장문인 다음 자리에 앉는', '바깥일을 도맡는'])} 어른이라 했다.`) : ''} 둘은 마당에서 마주치자 낯빛이 굳었다. ${X.J(a.name, '이가')} 먼저 말했다. "이 아이는 ${A.n}에서 거두겠소. 그 몸을 제대로 길러 낼 곳은 천하에 우리뿐이오." ${X.J(b.name, '이가')} 코웃음을 쳤다. "${A.n}의 무공으로 이 몸을 기르겠다니, 보검으로 장작을 패겠다는 말이군."`
      + (bound ? ` 이 말을 들은 ${myF.n}의 어른들이 나섰다. "이 아이는 이미 ${myF.n}의 사람이오."` : '');
    const opts = bound ? [['사문에 그대로 남는다', `${X.J(myF.n, '이가')} 나를 끌어올린다`], [`${X.J(a.name, '을를')} 기명 사부로 모신다`, '사문은 그대로, 한 분을 더 모신다'], [`${X.J(b.name, '을를')} 기명 사부로 모신다`, '사문은 그대로, 한 분을 더 모신다']]
      : [[`${X.J(A.n, '으로')} 간다`, `${a.name}의 친전제자`], [`${X.J(B.n, '으로')} 간다`, `${b.name}의 친전제자`], ['둘 다 사양한다', '어느 쪽에도 매이지 않는다']];
    const ch = LIFE.AUTO.delegated(P) ? (bound ? (P.R() < 0.6 ? 0 : 1 + (P.R() < 0.5 ? 0 : 1)) : (P.R() < 0.9 ? (P.R() < 0.5 ? 0 : 1) : 2)) : yield { ask: '두 문파가 다투다', text: lead, who: a, major: true, options: opts };
    X.say(P, lead, 'big');
    if (bound) {
      if (ch === 0) {
        X.say(P, `${myF.n}에서는 그날로 나를 ${myF.lad !== 'sect' ? `${myF.lad === 'clan' ? '가주' : '수장'}이 직접 가르치기로 했다` : houseKid ? '장문인이 직접 거두기로 했다' : P.member.disc === '친전제자' ? '장문인 처소 곁으로 옮겼다' : '친전제자로 올렸다'}. 두 손님은 빈손으로 돌아가며 서로를 노려보았다. "${X.J(myF.n, '이가')} 이 아이를 망치면 그때는 내가 다시 오겠소."`, 'ok');
        if (myF.lad === 'sect' && P.member && P.member.disc !== '친전제자' && P.member.disc !== '진산제자') { P.member.disc = '친전제자'; P.member.cls = '갑'; }
        X.givePill(P, (myF.prestige || 1) >= 3 ? T.highPill(P) : '중품', null, null, { fid: myF.id });
        X.repAdd(P, myF.id, 10);
        F.vieLost = [A.id, B.id];
      } else {
        const m = ch === 1 ? a : b, other = ch === 1 ? B : A;
        X.meet(P, m, '스승'); X.relHook(P, m, '스승'); m.bond = Math.max(m.bond || 0, 25);
        X.say(P, `사문의 허락을 받아 ${X.J(m.name, '을를')} 기명 사부로 모셨다. ${X.J(m.name, '은는')} 해마다 한 철씩 와서 손수 가르치기로 했다.`, 'big'); mainReact(P, m);
        X.giveArt(P, X.GRADES[Math.min(3, Math.max(2, X.COMMON_GRADE[m.realm] || 2))], m, `${m.name}에게서 배웠다`);
        F.vieLost = [other.id];
      }
      return;
    }
    if (ch === 2) { X.say(P, '나는 둘 다에게 고개를 숙였다. 두 사람은 한참 나를 보다가 같은 말을 남기고 떠났다. "마음이 바뀌면 언제든 오너라." 그 뒤로 두 문파 사람이 번갈아 내 주변을 맴돌았다.', 'muted'); F.vieLost = [A.id, B.id]; return; }
    const G2 = ch === 0 ? A : B, m = ch === 0 ? a : b, lost = ch === 0 ? B : A, lm = ch === 0 ? b : a;
    X.join(P, G2.id, `${m.name}의 손에 이끌려 `);
    if (P.member && P.member.fid === G2.id) {
      if (!X.relPeople(P, ['스승']).includes(m)) { X.meet(P, m, '스승'); X.relHook(P, m, '스승'); }
      m.bond = Math.max(m.bond || 0, 30);
      if (G2.lad === 'sect') { P.member.disc = '친전제자'; P.member.cls = '갑'; P.member.gen = 1; }
      X.say(P, `${X.J(m.name, '이가')} 나를 친전제자로 삼았다. 돌아서는 ${lm.name}의 등이 굳어 있었다. "${G2.n}에 간 것을 후회하는 날이 올 게다."`, 'big');
      X.repAdd(P, lost.id, -10); F.vieLost = [lost.id];
    }
    return;
  }
  // 데려가지 못한 문파의 후기지수가 겨뤄 본다: 쟁탈 두 해 뒤부터, 스물다섯 아래
  if (F.vie && F.vieLost && F.vieLost.length && !F.vieDuel && P.year - F.vie.y >= 2 && P.age >= 13 && P.age <= 25 && P.R() < 0.1) {
    const f = X.facDef(X.pk(P, F.vieLost)); if (!alive(f)) { F.vieDuel = -1; return; }
    const n = X.makeNpc(P, `${f.n}의 후기지수`, [0, 0], { fac: f, age: P.age + 1 + Math.floor(P.R() * 4), keep: true }); n.fid = f.id; n.org = f.n; X.fleshOut(P, n);
    F.vieDuel = P.year; F.prodY = P.year;
    const lead = `${f.n}에서 ${X.J(n.name, '이가')} 찾아왔다. ${f.n}에서 그 또래 가운데 으뜸으로 꼽히는 제자라 했다. "우리 어른께서 아직도 너를 두고 아쉬워하신다. 소문만큼인지 내 눈으로 보고 오라 하셨다." 뒤에 ${f.n}의 사람 여럿이 팔짱을 끼고 서 있었다.`;
    const ch = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '소문을 확인하러 온 후기지수', text: lead, who: n, major: true, options: [['비무에 응한다', '지면 소문이 꺾인다'], ['응하지 않는다', '겁먹었다는 말이 돈다']] };
    X.say(P, lead, 'big');
    if (ch === 1) { X.say(P, `${X.J(n.name, '이가')} 어깨를 으쓱하고 돌아갔다. 얼마 뒤 "그 천재가 비무를 피했다"는 말이 돌았다.`, 'muted'); X.addFame(P, -30); return; }
    const r = yield* X.fightAsk(P, n, '소문을 확인하러 온 후기지수', { spar: true });
    if (!P.alive) return;
    if (r && r.win) { X.addFame(P, 120); X.meet(P, n, '맞수'); X.say(P, `${X.J(n.name, '이가')} 검을 거두며 이를 악물었다. "다음엔 내가 이긴다." ${f.n} 사람들은 말없이 돌아갔고, 그 비무 이야기가 강호에 퍼졌다.`, 'ok'); }
    else { X.meet(P, n, '맞수'); X.say(P, `졌다. ${X.J(n.name, '이가')} 손을 내밀었다. "몸은 소문대로인데 아직 덜 여물었군. 몇 해 뒤에 다시 보자." 그날 밤 잠이 오지 않았다. 이튿날 새벽부터 수련을 두 배로 늘렸다.`, 'muted'); }
    return;
  }
  // 공동전인: 열둘에서 서른다섯, 한 번
  if (!F.coheir && P.age >= 12 && P.age <= 35 && P.R() < 0.035 * pr.w) {
    const k = P.R() < 0.4 ? 3 : 2, ms = [];
    for (let i = 0; i < k; i++) {
      const lg = P.R() < 0.4 && X.legendNpc ? X.legendNpc(P) : null;
      let n = lg && lg.realm >= 5 && !ms.includes(lg) && !X.relPeople(P, ['스승', '원수']).includes(lg) ? lg : null;
      if (!n) { n = X.makeNpc(P, X.pk(P, ['은거기인', '산중의 노고수', '강호를 떠난 고수']), [0, 0], { band: [5, 6], keep: true }); n.epithet = n.epithet || X.pk(P, ['검', '권', '도', '장', '창', '지']) + X.pk(P, ['성', '왕', '선', '마', '존']); }
      n.age = Math.max(n.age || 0, 70 + Math.floor(P.R() * 25)); X.fleshOut(P, n); if (!ms.some(x => x.name === n.name)) ms.push(n);
    }
    if (ms.length < 2) return;
    F.coheir = { y: P.year, ids: [] }; F.prodY = P.year;
    const names = ms.map(name).join(', ');
    const lead = `${whyHeard(P, pr.t) || '내 이야기가 산속 늙은이들 귀에까지 들어간 모양이었다.'} 산길에서 늙은이 ${ms.length === 3 ? '셋' : '둘'}이 나를 불러 세웠다. ${names}. ${ms.map(n => T.introOf(P, n)).join(' ')} ${ms.length === 3 ? '가운데 하나가' : '하나가'} 말했다. "우리는 젊어서부터 누구 무공이 옳은지 다퉜다. 평생을 겨루고도 승부를 못 냈지. 이제 다들 늙어 칼을 들 날이 얼마 남지 않았다." 다른 하나가 내 손목을 쥐었다. "그래서 내기를 하기로 했다. 너에게 우리 것을 모두 넣어 보고, 네 안에서 무엇이 이기는지 보겠다. 몇 해만 산에 들어와라."`;
    X.say(P, lead, 'big'); /* 기록에 사건 글이 고른 줄보다 먼저 남게 */
    const ch = LIFE.AUTO.delegated(P) ? (P.R() < 0.9 ? 0 : 1) : yield { ask: '공동전인', text: lead, who: ms[0], people: ms, major: true, options: [['산에 든다', `${ms.length === 3 ? '세' : '두'} 사람의 무공과 내공을 함께 받는다`], ['사양한다', '']] };
    if (ch === 1) { X.say(P, '정중히 사양했다. 늙은이들은 서로 얼굴을 보더니 껄껄 웃었다. "이 아이가 우리보다 낫군. 내기는 없던 일로 하세."', 'muted'); return; }
    for (const m of ms) { X.meet(P, m, '스승'); X.relHook(P, m, '스승'); m.bond = Math.max(m.bond || 0, 30); X.giveArt(P, X.GRADES[Math.min(4, Math.max(2, X.COMMON_GRADE[m.realm] || 3))], m, `${m.name}에게서 전수받았다`); }
    F.coheir.ids = ms.map(n => n.id || n.name);
    yield* X.applyFx(P, [`qi+${10 * ms.length}`]);
    X.say(P, `${myF && P.member && !['속가', '고용', '객경'].includes(P.member.kind) ? `${myF.n}에는 몇 해 수련을 떠난다고 알렸다. ` : ''}세 해 동안 산에서 내려오지 않았다. 아침에는 ${ms[0].name}의 무공을, ${ms[2] ? `낮에는 ${ms[1].name}의 무공을, 밤에는 ${ms[2].name}의 무공을` : `저녁에는 ${ms[1].name}의 무공을`} 익혔다. 늙은이들은 밤마다 누가 더 잘 가르쳤는지로 다투다가, 다 늙어 처음으로 같은 편이 된 것을 깨닫고 웃었다. 산을 내려오는 날, 그들이 손바닥을 내 등에 대고 기운을 나눠 주었다.`, 'big');
    X.addAch(P, '절대고수의 후인'); X.addFame(P, 150);
    return;
  }
  // 공동전인의 뒷이야기: 몇 해 뒤 한 사람이 먼저 떠난다
  if (F.coheir && F.coheir.ids.length && !F.coheirEnd && P.year - F.coheir.y >= 4 && P.R() < 0.3) {
    const ms = X.relPeople(P, ['스승']).filter(n => n.alive !== false && F.coheir.ids.includes(n.id || n.name));
    F.coheirEnd = P.year; if (!ms.length) return;
    const m = ms.sort((x, y) => (y.age || 0) - (x.age || 0))[0];
    m.alive = false; m.died = P.year; F.prodY = P.year;
    X.say(P, `${X.J(name(m), '이가')} 위독하다는 전갈을 받고 산으로 달려갔다. 그는 나를 보자 손짓으로 다른 이들을 물렸다. "내기는 내가 진 걸로 하마. 네 안에서 내 것이 제일 약하더구나." 그가 웃으며 내 손을 잡았다. 남은 기운이 손바닥으로 넘어왔다. 그날 밤 그는 눈을 감았다.`, 'big');
    yield* X.applyFx(P, ['qi+20']);
    return;
  }
  // 견제: 열넷에서 마흔, 두 단계(끌어들이기, 그다음 꺾기)
  const stage = F.chk || 0;
  if (stage < 2 && P.age >= ((F.prod || {}).how === 'house' && !(F.prod || {}).secret ? 10 : 14) && P.age <= 40 && P.year - F.prodPub >= 1 && P.R() < (stage === 0 ? 0.07 : 0.3) * pr.w && (!F.chkY || P.year - F.chkY >= (F.chkLate ? 5 : 2))) {
    const ts = SIDE_FOE[side] || ['마'];
    const fs = LIFE.nearOnly(P, G.FACTIONS.filter(f => alive(f) && ts.includes(f.t) && ['demon', 'shadow', 'assassin', 'league', 'sect', 'bandit'].includes(f.lad) && (f.prestige || 1) >= 1 && (!myF || f.id !== myF.id)));
    if (!fs.length) return;
    const f = stage === 1 && F.chkF ? (X.facDef(F.chkF) || X.pk(P, fs)) : X.pk(P, fs);
    F.chkF = f.id; F.chkY = P.year; F.prodY = P.year; F.chk = stage + 1;
    if (stage === 0) {
      const n = elder(f, [Math.max(3, Math.min(5, P.realm + 1)), 6]);
      const offer = f.t === '정' ? `"${f.n}의 뜻을 전하러 왔다. 그만한 재목이 ${side === '마' ? '마도' : '사도'}에서 썩는 것을 두고 볼 수 없다. 우리 쪽으로 오면 지난 일은 묻지 않겠다. 오지 않겠다면, 무림은 너를 지켜볼 것이다."`
        : `"${f.n}의 뜻을 전하러 왔다. 정파 늙은이들 밑에서 그 몸을 썩힐 텐가. 우리에게 오면 그 몸에 맞는 무공과 자리를 주겠다." 그가 웃었다. "거절해도 좋다. 다만 그 몸이 다 자라는 것을 반기지 않는 이들이 우리 쪽에는 많다."`;
      const lead = `${whyHeard(P, pr.t) || `${f.n}에까지 내 이야기가 들어간 모양이었다.`} 밤늦게 ${X.J(name(n), '이가')} 찾아왔다. ${T.introOf(P, n)} ${offer}`;
      const ch = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '맞선 편의 손짓', text: lead, who: n, major: true, options: [['거절한다', '몇 해 뒤 다시 올 것이다'], ['답을 미룬다', '시간을 번다']] };
      X.say(P, lead, 'big');
      if (ch === 1) { F.chkLate = true; X.say(P, `"생각해 보겠소." ${X.J(n.name, '이가')} 고개를 끄덕였다. "기다리지. 오래는 아니다."`, 'muted'); }
      else { F.chkLate = false; X.say(P, `${X.J(n.name, '이가')} 웃음을 거두었다. "아깝군." 그는 문을 나서며 돌아보지 않았다.`, 'muted'); }
      X.meet(P, n, '아는 사람');
      return;
    }
    // 둘째: 자라기 전에 꺾으러 온다. 스승이나 사문이 막아 주기도 한다
    const guard = X.relPeople(P, ['스승']).find(t => t.alive !== false && t.realm >= Math.min(6, P.realm + 1) && t.realm >= 4);
    const kill = X.makeNpc(P, f.t === '정' ? `${f.n}의 고수` : f.lad === 'assassin' ? `${f.n}의 살수` : `${f.n}의 고수`, [0, 0], { fac: f, keep: true });
    kill.fid = f.id; kill.org = f.n; X.fleshOut(P, kill); kill.men = 2 + Math.floor(P.R() * 4);
    const why = f.t === '정' ? '"그 몸이 다 자라면 무림이 피를 본다. 지금 싹을 자르는 것이 협이다."' : f.lad === 'demon' ? '"교의 앞길에 그런 몸이 서 있게 둘 수는 없다. 다 자라기 전에 거둔다."' : '"그 몸이 정파 늙은이들 손에서 다 자라면 우리가 설 자리가 없다. 다 자라기 전에 거둔다."';
    const lead = `${F.chkLate ? '답을 미룬 지 몇 해가 지났다. ' : ''}해 질 녘, 길목 양쪽에서 ${f.n}의 사람들이 나왔다. 앞에 선 ${X.J(kill.name, '이가')} 말했다. ${why}`;
    X.say(P, lead, 'big');
    if (guard && P.R() < 0.5) {
      X.say(P, `칼이 뽑히기도 전에 뒤에서 낯익은 목소리가 났다. "내 제자에게 손을 대려면 나부터 넘어야 할 게다." ${X.J(name(guard), '이가')} 걸어 나오자 ${f.n}의 사람들이 서로 눈치를 보다 물러갔다. 스승은 한동안 나를 혼자 다니지 못하게 했다.`, 'ok');
      guard.bond = Math.min(Math.max(100, guard.bond || 0), (guard.bond || 0) + 10); X.meet(P, kill, '원수');
      return;
    }
    const r = yield* X.fightAsk(P, kill, `${f.n}의 견제`, { lethal: true, forced: true, why: `자라기 전에 꺾겠다는 ${f.n}의 뜻` }); // 「싸울 까닭은 …이다」에 이름씨로 들어간다(원장 L-A185)
    if (!P.alive) return;
    if (r && r.win) { X.addFame(P, 150); X.repAdd(P, f.id, -20); X.say(P, `${X.J(kill.name, '이가')} 쓰러지자 남은 자들이 그를 들쳐 메고 달아났다. ${X.J(f.n, '이가')} 나를 꺾으려다 되레 꺾였다는 이야기가 강호에 돌았다.`, 'ok'); X.meet(P, kill, '원수'); }
    else { X.hurtMe(P, 3, { kind: '외상', why: `${f.n}의 습격` }); X.say(P, `쓰러진 나를 두고 그들은 확인도 하지 않고 떠났다. 죽은 줄 안 것이다. 지나던 약초꾼이 나를 업어 갔다. 몸을 추스르며 ${f.n}의 이름을 가슴에 새겼다.`, 'ng'); X.meet(P, kill, '원수'); }
  }
}
function* scoutYear(P) {
  const X = I();
  if (P.age < 6 || P.age > 25 || P.captivity || (P.lot && P.lot.k !== '채주') || (P.flags.scoutN || 0) >= 3) return;
  if (X.relPeople(P, ['스승']).some(b => b.alive && b.realm >= 5)) return;
  // 천무지체 같은 재목은 세상이 알기 전에는 아무도 멀리서 느끼고 오지 않는다(2026-12-09 사용자: 기운으로 알아보는 일은 없다). 알려진 뒤에는 소문을 듣고 온다
  const quiet = P.traits.some(t => isProd(t) && P.flags.prodPub == null);
  const cands = P.traits.filter(t => (t.fx || {}).scout && (!isProd(t) || P.flags.prodPub != null));
  let p = Math.max(0, ...cands.map(t => t.fx.scout)) + (!quiet && apt(P, '근골') + apt(P, '오성') >= 170 ? 0.05 : 0);
  if (p <= 0 || P.R() >= p) return;
  P.flags.scoutN = (P.flags.scoutN || 0) + 1;
  const tal = cands.sort((a, b) => (b.fx.scout || 0) - (a.fx.scout || 0))[0];
  const heard = isProd(tal);
  const yy = tal && tal.fx.scoutYY;
  // 내 편과 칼을 맞대는 세력의 사람은 사부로 찾아오지 않는다(마교 아이를 금의위 도지휘사가 공공연히 거두던 것, 원장 L-A424)
  const sideFit = fid => fid !== P.flags.leftSect && (!fid || !X.sideOk || X.sideOk(P, X.facDef(fid))); // 내가 나온 문파의 사람이 처음 보는 제자처럼 거두러 오지도 않는다
  const mk = () => {
    const fac = (tal && tal.fx.scoutFac) || (yy && YY_FAC[yy]);
    if (fac) {
      const f = X.pk(P, fac.map(X.facDef).filter(x => x && sideFit(x.id)));
      if (f) { const n = X.makeNpc(P, `${f.n}의 장로`, [0, 0], { fac: f, band: isProd(tal) ? [6, 6] : [5, 6], keep: true }); n.fid = f.id; n.org = f.n; n.age = 55 + Math.floor(P.R() * 30); X.fleshOut(P, n); return n; }
    }
    const lg = P.R() < 0.5 && X.legendNpc ? X.legendNpc(P) : null;
    if (lg && lg.realm >= 5 && sideFit(lg.fid)) { lg.age = lg.age || 60 + Math.floor(P.R() * 25); X.fleshOut(P, lg); return lg; }
    const n = X.makeNpc(P, X.pk(P, ['은거기인', '천하에 이름난 고수', '산중의 노고수']), [0, 0], { band: [5, 6], keep: true });
    n.age = 60 + Math.floor(P.R() * 30); X.fleshOut(P, n);
    n.epithet = n.epithet || X.pk(P, ['검성', '권왕', '천수', '일검', '무영', '청운']) + X.pk(P, ['노인', '거사', '진인', '선생']);
    return n;
  };
  const a = mk(); let two = tal && tal.n === '천무지체' && P.R() < 0.3 ? mk() : null;
  if (two && (two === a || two.name === a.name)) two = null; // 같은 고수가 둘로 찾아오지 않는다(2026-12-03 사용자 지적)
  const name = n => `${n.epithet ? '「' + n.epithet + '」 ' : ''}${n.name}`;
  // 찾아온 사람이 누군지, 무엇으로 이름났는지 밝힌다(2026-12-09 사용자: 누가 찾아오든 그 사람이 누군지·뭐로 알려졌는지 자기소개든 내가 알아보든 있어야)
  // 어떻게 알고 왔는지는 눈으로 본 것이나 들은 말로 적는다. 기운을 멀리서 느끼고 왔다는 말은 쓰지 않는다(docs/rules/traits.md T7)
  const how = X.pk(P, ['며칠 전 고갯길에서 내가 혼자 수련하는 것을 보고 사는 곳을 물어 찾아왔다고 한다', '마을 의원에게서 맥이 남다른 아이가 있다는 말을 듣고 왔다고 한다', '장날에 내가 또래와 겨루는 것을 보았다고 한다']);
  const lead = (two ? `${X.J(name(a), '과와')} ${X.J(name(two), '이가')} 같은 해에 찾아왔다. 둘 다 ${heard ? `「${tal.n}」 소문을 듣고 내 얼굴을 보러 왔다고 한다` : how}.` : `${X.J(name(a), '이가')} 찾아왔다. ${heard ? `「${tal.n}」 소문을 듣고 왔다고 한다.` : how + '.'} ${X.perceive ? X.perceive(P, a).txt + '.' : ''}`) + ' ' + [a, two].filter(Boolean).map(n => T.introOf(P, n)).join(' ');
  if (tal) T.reveal(P, tal, `${X.J(a.name, '이가')} 네 손목을 쥐고 오래 놓지 않았다.`);
  const mem = P.member && X.facDef(P.member.fid);
  const asWhat = mem ? '기명제자로(사문은 그대로)' : '제자로';
  const opts = two ? [[`${X.J(a.name, '을를')} 따른다`, asWhat], [`${X.J(two.name, '을를')} 따른다`, asWhat], ['둘 다 사양한다', '']] : [[`${a.name}의 ${mem ? '기명제자가' : '제자가'} 된다`, mem ? '사문은 그대로 둔다' : ''], ['사양한다', '']];
  X.say(P, lead, 'big');
  const ch = LIFE.AUTO.delegated(P) ? (P.R() < 0.85 ? (two && P.R() < 0.5 ? 1 : 0) : opts.length - 1) : yield { ask: '먼저 찾아온 고수', text: lead, who: a, people: two ? [a, two] : undefined, major: true, options: opts };
  if (ch === opts.length - 1) { X.say(P, `정중히 사양했다. ${two ? '두 고수는' : '고수는'} "아깝구나" 한마디를 남기고 떠났다. 그 뒤로 나를 거두겠다고 먼 길을 오는 사람은 없었다.`, 'muted'); if (!P.auto) P.flags.scoutN = 9; return; }
  const m = two && ch === 1 ? two : a;
  X.meet(P, m, '스승'); X.relHook(P, m, '스승'); m.bond = Math.max(m.bond, 30);
  X.say(P, `${X.J(m.name, '을를')} ${mem ? '기명 사부로' : '스승으로'} 모셨다.`, 'big'); mainReact(P, m); X.addAch(P, '스승의 부름'); if (LIFE.INNER && P.v2 && !LIFE.AUTO.delegated(P)) yield* LIFE.INNER.disciple(P, m); /* 어떤 제자인가(v2/engine/systems/inner.js) */
  P.flags.masterLuck = Math.max(P.flags.masterLuck || 0, 2);
  const g = Math.min(4, Math.max(2, (X.COMMON_GRADE[m.realm] || 3)));
  const art = m.fid ? X.factionArt(P, m.fid, g) : null;
  if (art) X.learn(P, art, `${m.name}에게서 전수받았다`); else X.giveArt(P, X.GRADES[Math.min(g, 3)], m, `${m.name}에게서 배웠다`);
  if (!X.heartArt(P) || X.gIdx(X.heartArt(P).def.g) < 2) { const h = m.fid ? X.factionArt(P, m.fid, g, '심법') : null; if (h) X.learn(P, h, `${m.name}에게서 전수받았다`); }
}
// 처음 보는 고수의 자기소개와 내가 들은 이야기. 별호의 끝 글자로 무엇을 쓰는 사람인지 잡고, 소속이 있으면 소속으로, 없으면 이름을 얻은 일로 소개한다
const EP_ART = [[/검|섬/, '검'], [/도$|도[왕성]/, '도'], [/권|왕|패/, '주먹'], [/장$|장[왕성]/, '장법'], [/지$/, '손가락'], [/퇴|각/, '발'], [/창/, '창'], [/봉/, '봉'], [/수$/, '맨손']];
const ira = w => { const c = String(w).charCodeAt(String(w).length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? '이라' : '라'); };
const EP_PLACE = ['하북', '산동', '강남', '사천', '섬서', '호광', '운남', '하남', '감숙', '요동'];
T.introOf = (P, n) => {
  const X = I(); if (!n || n.introY != null) return ''; n.introY = P.year;
  const ep = n.epithet, art = ((EP_ART.find(([re]) => re.test(ep || '')) || [])[1]) || '맨손', at = X.pk(P, EP_PLACE), yrs = 10 + Math.floor(P.R() * 4) * 10;
  const self = n.org ? `"${n.org}의 ${n.name}${(n.name.charCodeAt(n.name.length - 1) - 0xAC00) % 28 ? '이오' : '요'}. ${art} 하나는 우리 ${n.org}에서도 손꼽힌다고들 하지."`
    : X.pk(P, [`"${ira(n.name)} 하오.${ep ? ` 강호 사람들은 「${ep}」${(ep.charCodeAt(ep.length - 1) - 0xAC00) % 28 ? '이라' : '라'} 부르더군.` : ''}"`, `"성은 ${n.name.slice(0, 1)}가요. 이름은 묻지 마시오. 다들 ${ep ? '「' + ep + '」' + ((ep.charCodeAt(ep.length - 1) - 0xAC00) % 28 ? '이라고' : '라고') : '늙은이라고'} 부르니."`]);
  const deed = n.legend ? '' : n.org ? '' : X.pk(P, [`${yrs}년 전 ${at}에서 ${art} 하나로 녹림 산채 셋을 무너뜨려 얻은 이름이라 한다.`, `${at}의 비무대회에서 열 해 동안 한 번도 지지 않았다는 이야기가 따라붙는 이름이다.`, `${at}에서 사람을 해친 마두를 천 리 밖까지 쫓아가 베었다는 이야기로 알려진 이름이다.`, `${yrs}년 전 ${at}에서 이름을 날리다 어느 날 강호에서 사라졌다고 한다.`]);
  const fam = X.relPeople(P, ['아버지', '어머니']).find(b => b.alive !== false);
  const heard = n.legend ? '' : (ep && P.R() < 0.4 + (P.age >= 15 ? 0.3 : 0)) ? '어디선가 들어 본 이름이다.' : fam && P.age < 15 ? `나는 처음 듣는 이름인데 ${X.J(fam.name, '이가')} 그 이름에 낯빛이 바뀌었다.` : '처음 듣는 이름이다.';
  return `${self} ${deed} ${heard}`.replace(/\s+/g, ' ').trim();
};
// 사문의 과정
const ROLE_ORDER = { 심법: 0, 경신: 1, 공격: 2, 방어: 3 };
function currOf(P, f) {
  const X = I(), m = P.member;
  if (m.curr && m.currF === f.id) return m.curr;
  const names = (G.SIGNATURE && G.SIGNATURE[f.id]) || [];
  const defs = names.map(n => G.ARTS.find(a => a.n === n && a.f === f.id) || G.ARTS.find(a => a.n === n)).filter(Boolean);
  defs.sort((a, b) => X.gIdx(a.g) - X.gIdx(b.g) || (ROLE_ORDER[a.role] ?? 4) - (ROLE_ORDER[b.role] ?? 4));
  m.curr = defs.map(d => d.n); m.currF = f.id; m.cy = m.cy || 0;
  return m.curr;
}
T.curriculum = function (P) { const X = I(), m = P.member, f = m && X.facDef(m.fid); if (!f || !['sect', 'clan'].includes(f.lad) || m.kind === '고용') return null; return currOf(P, f).map(n => ({ n, done: P.arts.some(a => a.def.n === n) })); };
// 사문의 살림(2026-12-09 사용자: 사문에서 뭘 주거나 같이 공부하고 수련하는 게 너무 없다).
// 산문 안에 사는 제자는 해마다 사형제와 함께 수련하고, 강론을 듣고, 공적이 쌓이면 사문이 무엇을 내린다. 고르는 창을 띄우지 않고 한 줄씩 남긴다
function* sectCommons(P, f, m, cls, pr) {
  const X = I();
  if (!X.settledIn(P) || P.plan === '폐관' || P.age < 12 || P.age > 50 || (P.hurt || 0) >= 2 || P.R() > 0.7) return;
  const bud = f.rel === '불', tao = f.rel === '도', pkx = a => X.pk(P, a);
  const sibs = X.relPeople(P, ['사형', '사저', '사제', '사매']).filter(b => b.alive && !b.captive && (b.fid === f.id || b.org === f.n));
  const art = X.mainArt(P), an = art ? `「${art.def.n}」` : '사문의 기초 초식';
  // 공적이 쌓이면 사문이 내린다: 공적 장부가 앞선 내림보다 서른 넘게 늘었을 때
  const gm = m.giftMerit ?? (m.giftMerit = P.merit || 0);
  if ((P.merit || 0) - gm >= 30 && P.year - (m.giftY || 0) >= 3) {
    m.giftMerit = P.merit; m.giftY = P.year;
    const kind = pkx(['pill', 'pill', 'manual', 'arms']);
    if (kind === 'pill' && P.year - (P.flags.sectPillY || -99) >= 5) { P.flags.sectPillY=P.year; X.say(P, `공적 장부에 이름이 쌓였다. ${f.n}의 ${bud ? '약왕원' : tao ? '단방' : '약당'}에서 ${m.rank >= 3 ? '내문 제자 몫의' : '공을 세운 제자 몫의'} 영약 한 알을 내렸다.`, 'ok'); X.givePill(P, pr >= 3 && m.rank >= 3 ? '중품' : '하품', null, null, { fid: f.id }); return; }
    if (kind === 'manual' && (m.rank || 0) >= 1 && P.age >= 15 && !(LIFE.SY && LIFE.SY.on(P) && !LIFE.SY.archOk(P))) { const next = currOf(P, f).map(n => G.ARTS.find(a => a.n === n)).find(d => d && !P.arts.some(a => a.def.n === d.n) && X.gIdx(d.g) <= X.accessGrade(P) + 1 && T.artSeat(P, f, d));
      if (next) { m.cy = P.year; X.learn(P, next, `공적이 쌓여 ${archOf0(f)} 열람이 한 철 허락되었다. 차례를 앞당겨 익혔다`); return; } } // 서각 열람은 가을 심사와 같은 자격(평제자·열다섯·심사 조건)을 읽는다(원장 L-A236)
    /* 병기는 한 번만 내린다. 쇠심 박은 봉을 다섯 번 받았다(2026-12-16 정독). 그 뒤의 공은 다른 것으로 갚는다 */
    m.armsN = (m.armsN || 0) + 1;
    if (m.armsN === 1) { X.say(P, `공적 장부에 이름이 쌓였다. ${f.rel === '불' ? '나한당에서 쇠심 박은 봉을' : '병기고에서 손에 맞게 다시 벼린 병기를'} 내주었다.`, 'ok'); P.weapon = Math.max(P.weapon || 0, 1); return; }
    const rw = pkx([0, 1, 2].filter(k => k !== m.armsLast)); m.armsLast = rw;
    if (rw === 0) { P.wealth = (P.wealth || 0) + 10; X.say(P, `공적 장부에 이름이 쌓였다. ${f.n}에서 노자에 보태라며 은자 몇 냥을 내렸다.`, 'ok'); }
    else if (rw === 1) X.say(P, `공적 장부에 이름이 쌓였다. 어른들 앞에서 내 이름이 한 번 불렸다. 아랫사람들의 눈이 달라졌다.`, 'ok');
    else X.say(P, `공적 장부에 이름이 쌓였다. 한 철 동안 볕 잘 드는 수련 자리를 내 몫으로 쓰게 되었다.`, 'ok');
    return;
  }
  const r = P.R();
  if (r < 0.4) { // 사형제와 함께 수련
    const sb = sibs.length ? pkx(sibs) : null, who = sb ? `${(sb.rels || []).find(x => /사형|사저|사제|사매/.test(x)) || '동문'} ${sb.name}` : '같은 항렬 동문들';
    X.say(P, pkx([`한 철 동안 새벽마다 ${who}${sb ? '와' : '과'} 마주 서서 ${an}의 대련 형을 맞췄다. 서로 빈 곳을 짚어 주다 보니 혼자 할 때 보이지 않던 것이 보였다.`, `${who}${sb ? '와' : '과'} 밤마다 연무장 구석에서 같은 초식을 백 번씩 주고받았다. 지치면 돌계단에 앉아 어디가 막혔는지 이야기했다.`, `해 뜨기 전 ${who}${sb ? '와' : '과'} 산길을 뛰어 오르내렸다. 먼저 오른 사람이 물을 길어 두기로 했다.`]), 'bond');
    if (sb) sb.bond = (sb.bond || 0) + 4;
    yield* X.applyFx(P, [pkx(['grow:정교', 'grow:반응', 'grow:체력'])]); return;
  }
  if (r < 0.75) { // 강론
    const elder = pkx(['장로', '당주', '교두']), topic = bud ? pkx(['「금강경」 한 구절로 힘을 빼는 법', '나한권이 왜 먼저 막고 나중에 치는지', '살생하지 않고 이기는 법']) : tao ? pkx(['「도덕경」의 부드러움이 단단함을 이기는 이치', '호흡과 보법을 하나로 잇는 법', '태극의 원을 손끝에 담는 법']) : pkx(['선대가 남긴 비무 기록 한 권', '사문 무공의 뿌리가 되는 구결 한 줄', '실전에서 초식이 무너지는 까닭']);
    X.say(P, `초하루마다 ${bud ? '설법당' : tao ? '강경당' : '강당'}에서 ${elder}의 강론이 있다. 이번 달은 ${topic}에 관한 이야기였다. ${pkx(['받아 적은 것을 밤에 다시 펼쳐 보았다.', '다 알아듣지는 못했지만 한 대목이 오래 남았다.', '옆자리 사형제와 끝나고도 한참 그 이야기를 했다.'])}`, 'muted');
    yield* X.applyFx(P, ['grow:이해']); return;
  }
  // 연무장 집체 수련
  X.say(P, `${f.n}의 ${X.J(pkx(['교두', '연무장 사범', '당주']), '이가')} ${m.rank >= 2 ? '내문' : '같은 반'} 제자들을 연무장에 세웠다. 한 달 동안 ${pkx(['마보를 서고 기본 권형을 처음부터 다시 맞췄다', '모래주머니를 차고 돌계단을 오르내렸다', '둘씩 짝을 지어 막고 치는 것만 되풀이했다'])}. 지루했지만 몸이 정직해졌다.`, 'muted');
  yield* X.applyFx(P, [pkx(['grow:근력', 'grow:지속'])]);
}
const archOf0 = f => !f ? '장경각' : f.rel === '불' ? '장경각' : f.rel === '도' ? '장서각' : '비전각';
function* sectYear(P, cnt) {
  const X = I(), m = P.member, f = m && X.facDef(m.fid);
  if (!f || !['sect', 'clan'].includes(f.lad) || m.kind === '객경' || m.kind === '고용' || P.age < 8) return; /* 외성 무사·고용인에게는 사문 과정·영약·병기가 내려오지 않는다 */
  const training = (cnt.수련 || cnt.사문 || cnt.폐관 || 0) > 0 || ['무학 정진', '소속의 일', '사제와 함께'].includes(P.plan);
  if (!m.cls) m.cls = T.assessClass(P, f);
  const cls = m.cls, quick = apt(P, '오성') >= 72 ? 1 : apt(P, '오성') <= 37 ? -1 : 0, gap = Math.max(1, { 갑: 1, 을: 1.5, 병: 2 }[cls] - quick)  /* 2026-12-03 사용자: 문파 무공이 너무 안 나온다 */, pr = Math.min(3, Math.max(1, f.prestige || 1));
  // 반·공적에 따른 영약: 갑 다섯 해, 을 일곱 해. 다른 사문 보상과 지급 시계를 공유한다.
  if (P.age >= 8 && P.age <= 35 && cls !== '병' && P.year - (P.flags.sectPillY || -99) >= 5 && P.year - (m.pillY || m.since || P.year) >= (cls === '갑' ? 5 : 7) && P.merit - (m.pillMerit || 0) >= 35) {
    m.pillY = P.year; P.flags.sectPillY = P.year; m.pillMerit = P.merit;
    const g = cls === '갑' ? (pr >= 3 ? (P.age >= 16 ? T.highPill(P) : '중품') : pr >= 2 ? '중품' : '하품') : (P.age >= 18 || (m.rank || 0) >= 2 ? (pr >= 3 ? '중품' : '하품') : pr >= 3 ? '하품' : '최하품');
    // 세가는 친전제자·삼대제자가 아니라 본가·방계 자제로 부른다(방계 아이에게 「장로의 친전제자에게」가 붙던 것, 원장 L-A239)
    const who = f.lad === 'clan' ? `${m.kind === '직계' ? '본가' : '방계'} 자제 가운데 ${cls === '갑' ? '어른들 눈에 든 이에게' : P.age >= 18 || (m.rank || 0) >= 2 ? '공을 쌓은 이에게' : '눈에 띈 아이에게'}` : cls === '갑' ? '장로의 친전제자에게' : P.age >= 18 || (m.rank || 0) >= 2 ? '공을 쌓은 제자에게' : '삼대제자 가운데 눈에 띈 아이에게';
    X.say(P, `${f.n}에서 ${who} 내리는 영약을 받았다.`, 'muted');
    X.givePill(P, g, null, null, { fid: f.id });
  }
  // 반에 따른 병기: 갑은 열다섯에 사문의 병기, 을은 내문 이상이 되면
  if (!m.weaponGiven && ((cls === '갑' && P.age >= 15) || (cls === '을' && m.rank >= 3))) {
    m.weaponGiven = P.year;
    yield* X.applyFx(P, [cls === '갑' && pr >= 3 ? 'weapon:보검' : 'weapon:명병']);
    { const wk = LIFE.ORG ? LIFE.ORG.weaponOf(f) : '검', good = cls === '갑' && pr >= 3; /* 사문이 쓰는 병기로(2026-12-09 사용자: 소림은 권·봉이다) */
      // 외팔에게 양손 병기·권갑 한 벌을 내주지 않는다. 한 손에 맞춘 것을 내준다(원장 L-I120)
      const what = P.traits.some(t => t.n === '외팔') ? (wk === '도' ? (good ? '한 손에 맞춰 벼린 보도를' : '한 손에 맞춰 벼린 도를') : (good ? '한 손에 맞춰 벼린 보검을' : '한 손에 맞춰 벼린 검을')) : f.rel === '불' ? (good ? '대대로 내려온 철봉과 쇠 권갑을' : '손때 묻은 철봉 한 자루를') : wk === '검' ? (good ? '이름 있는 보검을' : '잘 벼린 검을') : wk === '도' ? (good ? '이름 있는 보도를' : '잘 벼린 도를') : wk === '창' ? (good ? '이름 있는 창을' : '잘 벼린 창을') : wk === '봉' ? (good ? '쇠심을 박은 봉을' : '단단한 봉을') : (good ? '쇠 권갑과 사문의 호신 패를' : '쇠 권갑 한 벌을');
      X.say(P, `${f.n}의 ${f.rel === '불' ? '나한당' : '병기고'}에서 ${what} 내주었다. 사문의 이름을 걸고 쓰라는 뜻이다.`, 'muted'); }
  }
  // 반이 오른다: 병 → 을(기초 시험 통과·삼류), 을 → 갑(스물둘 전에 일류, 또는 대련 두 번 승리)
  if (cls === '병' && m.test1 && P.realm >= 1 && (m.gen || 3) > 1) { m.cls = '을'; if (f.lad === 'sect' && (!m.disc || m.disc === '외문제자')) m.disc = CLASS_DISC.을; X.say(P, `외문을 벗어나 당주 문하의 삼대제자가 되었다. 이제 당주들이 이름을 안다.`, 'ok'); }
  else if (cls === '을' && (apt(P, '근골') + apt(P, '오성')) / 2 >= 65 && ((P.realm >= 3 && P.age <= 20) || (m.sparWin || 0) >= 3 || (m.noticed && P.realm >= 2 && P.age <= 18))) {
    // 배분은 사부를 따라간다(2026-12-16 사용자: 일대제자는 직급이 아니라 배분인데 열네 살에 왜 일대제자냐). 장로가 눈여겨봐도 사부와 배분은 그대로이고,
    // 장로는 사부의 허락을 받아 따로 짚어 주는 어른이 된다. 정식으로 장로의 제자가 되는 길은 「장로의 후인」 시험 하나뿐이다
    const teacher0 = X.relPeople(P, ['스승']).find(b => b.alive !== false && (b.fid === f.id || b.org === f.n));
    m.cls = '갑'; X.say(P, [m.noticed ? '입문 날 내 이름을 물었던 장로가 연무장에 나타났다.' : `${f.n}의 장로 하나가 연무장 가장자리에서 한참 지켜보았다.`, teacher0 ? `그날 저녁 사부 ${X.J(teacher0.name, '이가')} 나를 불렀다. "장로께서 너를 가끔 따로 보시겠다 한다. 사부는 여전히 나다. 배분도 그대로다. 다만 보는 눈이 늘었으니 몸가짐을 조심해라."` : '그날 저녁 당주가 나를 불렀다. "장로께서 너를 가끔 따로 보시겠다 한다. 배분은 그대로다. 보는 눈이 늘었으니 몸가짐을 조심해라."', '또래들의 눈길이 하루 만에 달라졌다.'].join(' '), 'big');
    const t = X.makeNpc(P, '장로', [0, 0], { band: [4, Math.min(6, 3 + pr)] }); t.org = f.n; t.fid = f.id; t.age = 55 + Math.floor(P.R() * 25);
    X.meet(P, t, '윗사람'); t.bond = 20; m.elderEye = t.id;
  }
  if (f.lad === 'sect') yield* sectCommons(P, f, m, cls, pr);
  const curr = currOf(P, f);
  const teacher = X.relPeople(P, ['스승']).find(b => b.alive && (b.fid === f.id || b.org === f.n)); /* 문파 밖 스승(어릴 적 떠돌이 무인 등)을 사문 사부로 세우지 않는다(2026-12-03 QA) */
  // 과정의 다음 무공: 두 해에 하나, 열린 등급과 경지 안에서
  if (training && P.year - (m.cy || 0) >= gap) {
    const acc = X.accessGrade(P) + (m.cls === '갑' ? 1 : 0), lim = Math.min(5, (X.COMMON_GRADE[P.realm] || 0) + (m.cls === '갑' ? 2 : 1));
    const fit = X.fxAll(P, 'fit')[0];
    const avail = curr.map(n => G.ARTS.find(a => a.n === n)).filter(d => d && !P.arts.some(a => a.def.n === d.n) && X.gIdx(d.g) <= Math.min(acc, lim) && T.artSeat(P, f, d));
    // 갑반은 몸에 맞는 무공(체질의 결·주무공 갈래)을 먼저 골라 준다
    const suits = d => (fit && (d.k === fit || (/음|양/.test(fit) && d.role === '심법' && new RegExp(fit === '음양' ? '음|양' : fit).test(d.yy || '')))) || (X.mainArt(P) && d.k === X.mainArt(P).def.k);
    const next = (m.cls === '갑' && avail.find(suits)) || avail[0];
    if (next) { m.cy = P.year; X.learn(P, next, `${quick > 0 && P.year - (m.cy0 || -9) <= gap ? '배움이 빨라 ' : ''}${teacher ? `사부 ${teacher.name}에게 과정의 다음 무공으로 전수받았다` : f.lad === 'clan' ? '가문의 과정을 따라 전수받았다' : '사문의 과정을 따라 전수받았다'}`); m.cy0 = P.year; (P.currLog = P.currLog || []).push(next.n); }
  }
  // 입문 3년째 기초 시험
  if (!m.test1 && P.year - m.since >= 3 && m.rank <= 1) {
    m.test1 = P.year;
    // 세가의 핏줄은 가숙에 들기 전부터 집에서 기초를 받는다. 무인인 부모가 살아 있으면 그 몫이 크다(2026-12-22 사용자: 대세가 방계면 가문 지원을 당연히 받아야 한다)
    const blood = f.lad === 'clan' && ['직계', '방계'].includes(m.kind), home = blood ? X.relPeople(P, ['아버지', '어머니']).find(b => b.alive !== false && !b.gone && (b.realm || 0) >= 2) : null;
    // 핏줄은 집에서 미리 닦고 들어오니 대개 붙는다. 두 번 떨어진 핏줄은 집안이 끝까지 붙들어 세 번째에는 넘긴다(가문의 아이를 기초에서 내버리지 않는다)
    const r0 = X.check(P, null, 50 + (f.prestige || 1) * 5, (apt(P, '근골') + apt(P, '오성') - 100) / 4 + (home ? 28 : blood ? 18 : 0), '입문');
    // 이미 이류 이상인 몸이 기초에서 떨어지는 일은 없다(일류가 된 아이가 기초 시험에 두 번 떨어지던 것을 고침)
    const r = (blood && (m.t1fail || 0) >= 2) || (P.realm || 0) >= 2 ? Object.assign({}, r0, { ok: true }) : r0;
    X.say(P, `${f.n}의 기초 시험을 ${m.t1fail ? (m.t1fail >= 2 ? '세 번째로 ' : '다시 ') : ''}치렀다.`, 'path');
    const homeRel = home ? (home.rels.includes('아버지') ? '아버지' : '어머니') : '';
    if (r.ok && !r0.ok && (P.realm || 0) >= 2) { X.say(P, `통과했다. 교두는 몇 수를 받아 보더니 더 볼 것 없다며 손을 내저었다.`, 'ok'); X.promote(P, 'merit'); }
    else if (r.ok && !r0.ok) { X.say(P, `세 번째에야 겨우 붙었다. 교두가 고개를 저으면서도 이름을 올려 주었다. ${home ? `${X.J(homeRel, '이가')} 두 해 동안 밤마다 붙들어 준 덕이었다.` : '집안 어른들이 끝까지 내 몫을 챙겨 준 덕이었다.'}`, 'ok'); X.promote(P, 'merit'); }
    else if (r.ok) { X.say(P, `통과했다. ${f.lad === 'clan' ? '사촌들' : '사형들'}의 눈빛이 달라졌다.`, 'ok'); X.promote(P, 'merit'); } else { m.t1fail = (m.t1fail || 0) + 1; if (m.t1fail >= 3) { X.say(P, `세 번째로 떨어졌다. ${f.lad === 'clan' ? '집안 어른들' : '사형들'}은 더는 묻지 않는다. 기초는 기초대로 두고 내 길을 가기로 했다.`, 'ng'); } else { X.say(P, (m.t1fail === 2 ? `또 떨어졌다. ${f.lad === 'clan' ? '어린 사촌들' : '사제들'}이 먼저 붙어 나가는 것을 보았다.` : '떨어졌다. 한 해를 더 기초로 보내야 한다.') + (home ? (m.t1fail === 2 ? ` ${X.J(homeRel, '은는')} 이번에는 꾸짖지 않았다. 다음 날부터 새벽마다 나를 깨워 뒷마당으로 데려갔다.` : ` 그날 밤 ${X.J(homeRel, '이가')} 마당에 불을 밝히고 내 손목을 다시 잡아 주었다. "가숙 교두가 짚은 데부터 다시 하자."`) : ''), 'ng'); m.test1 = null; m.since = P.year - 2; } }
    return;
  }
  // 사형제 대련: 내문 이후 세 해마다. 다친 제자는 낫기 전까지 대련에 세우지 않는다(2026-12-03 사용자 지적: 내상 입었는데 사문에서 계속 비무)
  if (m.rank >= 2 && !(P.flags.roamUntil > P.year) && !(P.hurt > 0) && P.age >= 14 && P.age <= 35 && P.year - (m.sparY || m.since) >= 3 && P.R() < 0.5) {
    m.sparY = P.year;
    const n = X.makeNpc(P, P.R() < 0.5 ? '사형' : '사제', [0, 0], { fac: f }); n.org = f.n; n.fid = f.id;
    X.say(P, `${f.n}의 사형제 대련 날이다. 상대는 ${n.name}.`, 'path');
    const r = yield* X.fight(P, n, { spar: true, draw: true });
    if (r.win) { P.merit += 10; X.addFame(P, 60); m.sparWin = (m.sparWin || 0) + 1; } else P.merit += r.draw ? 6 : 3;
    X.meet(P, n, r.draw ? '맞수' : '아는 사람');
    return;
  }
  // 절학 전수: 일류부터, 과정의 맨 끝(가장 높은) 무공
  // 시험이 아니라 자리다(2026-12-09 사용자: 절세·신공은 시험이 아니라 자격이 되어야). 자리(T.artSeat)에 오를 때마다 한 단씩 내려온다: 상승 → 대표 무공 → 진산 심공. 한 해에 하나
  const TIER_LV = { high: 1, sig: 2, core: 3, one: 4 };
  if (P.realm >= 3 && curr.length && m.jeolY !== P.year && !(m.jeolWait > P.year)) {
    const top = curr.map(n => G.ARTS.find(a => a.n === n)).filter(d => d && X.gIdx(d.g) >= 3 && !P.arts.some(a => a.def.n === d.n) && T.artSeat(P, f, d) && TIER_LV[T.artTier(d)] > (m.jeolLv || 0)).sort((a, b) => TIER_LV[T.artTier(b)] - TIER_LV[T.artTier(a)] || X.gIdx(b.g) - X.gIdx(a.g))[0];
    if (top) {
      const lv0 = m.jeolLv || 0; m.jeol = P.year; m.jeolY = P.year; m.jeolLv = TIER_LV[T.artTier(top)];
      const tier = T.artTier(top), HEAD = f.lad === 'clan' ? '가주' : f.lad === 'demon' ? '교주' : f.lad === 'beggar' ? '방주' : '장문';
      const why = tier === 'high' ? `${f.lad === 'clan' ? '직계에게' : '자리에 선 제자에게'} 내리는 절학이다.` : tier === 'sig' ? `${f.n}의 대표 무공이다. ${f.lad === 'sect' ? '정예로 뽑혀 진산의 자리에 선 제자라야 배우기 시작한다.' : f.lad === 'clan' ? '가문의 핏줄이 일류에 올라야 손에 쥔다.' : '당주의 자리에 올라야 손에 쥔다.'}` : P.flags.leader === f.id ? `${HEAD}의 자리에 오른 사람만 펼쳐 보는 책이다.` : `${HEAD}의 뒤를 이을 사람에게만 내려 온 것이다.`;
      // 기록 한 줄로 지나가면 배운 줄도 모른다(2026-12-16 사용자). 장로전에 불려 가는 장면으로 보이고, 받을지는 내가 정한다
      const sit = (m.elderEye ? (P.bonds || []).find(b => b.id === m.elderEye && b.alive !== false) : null), sitTxt = sit ? `몇 해 동안 나를 따로 보아 온 장로 ${X.J(sit.name, '이가')} 그 자리에 있었다. ` : '';
      const ch = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '장로전의 부름', major: true, month: P.month, text: `${f.n}의 장로전에서 사람이 왔다. 향이 타는 전각 안에 장로들이 둘러앉아 있었다. ${sitTxt}「${top.n}」의 구결을 내주겠다 한다. ${why} ${sit ? X.J(sit.name, '이가') : '가운데 앉은 장로가'} 물었다. "밖으로 한 글자라도 새면 무공을 거둔다. 맹세하겠느냐."`, who: sit || undefined,
        options: [['무릎을 꿇고 맹세한다', `「${top.n}」${X.J(top.n, '을를').slice(top.n.length)} 받는다`], ['아직 그릇이 못 된다며 물러선다', '사양하면 다음에 다시 부를지는 장로들 마음이다']] };
      if (ch === 0) {
        X.say(P, `장로전에서 맹세하고 「${top.n}」의 구결을 받았다.`, 'path');
        X.learn(P, top, '사문의 절학으로 전수받았다'); X.addFame(P, X.gIdx(top.g) >= 4 ? 2000 : 600); X.addAch(P, '사문의 절학');
      } else { m.jeolLv = lv0; m.jeolWait = P.year + 2; P.merit = (P.merit || 0) + 5; X.say(P, `장로 하나가 수염을 쓸며 웃었다. "제 그릇을 아는 것도 공부다." 두 해 뒤에 다시 부르겠다 했다.`, 'muted'); }
    }
  }
  // 몰래 내리는 절학(2026-12-09 사용자: 삼류에게 가문이 절세 심법을 밀어붙여 가르치는 건 말이 안 된다. 밀어붙인다면 몰래 가르치는 것이고, 남 앞에서 쓰면 탈이 나며, 생사결이나 경지를 노릴 때 쓰는 것)
  // 자리는 받을 핏줄·사승인데 경지가 아직 못 미칠 때만. 가르치는 사람이 서두를 까닭이 있어야 한다: 늙었거나, 집안이 기울었거나, 후계를 두고 다툼이 있거나
  if (!m.secretY && P.age >= 12 && P.age <= 30 && P.realm >= 1 && curr.length) {
    const heir = f.lad === 'clan' ? bloodOf(P, f) && T.isHeir(P) : X.relPeople(P, ['스승']).some(t => t.alive !== false && (t.fid === f.id || t.org === f.n) && /장문|문주|가주/.test(t.role || ''));
    const cand = heir && curr.map(n => G.ARTS.find(a => a.n === n)).filter(d => d && X.gIdx(d.g) >= 4 && !P.arts.some(a => a.def.n === d.n) && ['sig', 'core', 'one'].includes(T.artTier(d)) && (T.artTier(d) !== 'one' || T.soleHeir(P, f)) && !T.artSeat(P, f, d))[0];
    let who = cand && X.relPeople(P, f.lad === 'clan' ? ['아버지', '조부모', '어머니'] : ['스승']).find(t => t.alive !== false && (t.realm || 0) >= 3);
    // 집안 어른이 그 구결을 쥘 경지가 아니면 나를 미는 집안 장로가 가르친다
    if (cand && !who && f.lad === 'clan') { who = m.backer || (m.backer = X.makeNpc(P, `${f.n}의 장로`, [0, 0], { fac: f, seated: true, keep: true })); who.org = f.n; who.fid = f.id; { const sur = f.n.replace(/세가$|가$/, ''); if (sur && sur.length <= 2 && !who.name.startsWith(sur)) { who.surname = sur; LIFE.resur(P, who, sur); } } if (who.age == null || who.age < 55) who.age = 58 + Math.floor(P.R() * 20); }
    const urge = who && ((who.age || 50) >= 60 || (who.hurt || 0) > 0 || (f.prestige || 3) <= 2);
    if (who && P.R() < (urge ? 0.3 : 0.06)) {
      m.secretY = P.year;
      const why = (who.age || 50) >= 60 ? '"내게 남은 해가 많지 않다. 장로회가 너를 일류로 인정할 때까지 기다릴 수 없다."' : (f.prestige || 3) <= 2 ? `"${f.n}이 기울고 있다. 네가 이것을 쥐고 있어야 집안이 산다."` : '"장로회는 아직 이르다 하겠지. 그래도 너는 지금 배워야 한다."';
      const intro = who === m.backer ? `집안 장로 ${X.J(who.name, '은는')} 나를 후계로 미는 쪽이다. ` : '';
      const ch = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '몰래 내리는 구결', text: `${intro}밤늦게 ${X.J(who.name, '이가')} 나를 ${f.lad === 'clan' ? '사당 뒤 창고' : '뒷산 석실'}로 불렀다. 등잔 하나를 사이에 두고 앉았다. ${why} 「${cand.n}」의 구결을 입으로만 불러 주겠다 한다. "익히되 남 앞에서는 쓰지 마라. 목숨이 걸린 자리가 아니면."`, who, major: true,
        options: [['받는다', '아직 몸이 받쳐 주지 않는 구결이다. 남 앞에서 드러나면 장로회가 가만있지 않는다'], ['때를 기다리겠다고 한다', '정식으로 받을 때까지 기다린다']] };
      if (ch === 0) {
        const a = X.learn(P, cand, `${who.name}에게서 몰래 전수받았다`);
        if (a) a.secret = P.year;
        X.say(P, `석 달 동안 밤마다 ${who.name}의 입에서 구결이 한 줄씩 나왔다. 종이에는 한 글자도 남기지 않았다. 낮에는 아무것도 모르는 얼굴로 다른 제자들과 같은 수련을 했다.`, 'path');
      } else { who.bond = (who.bond || 0) + 4; X.say(P, `${X.J(who.name, '이가')} 한참 나를 보다가 등잔을 껐다. "…그래. 네 말이 맞을지도 모르지."`, 'muted'); }
    }
  }
}
// 입문 심사(2-5): 재능에 따라 갑(직전·진산 후보)·을(내문)·병(외문) 반으로 나뉜다. 장로들은 드러나지 않은 체질도 어느 정도 알아본다
T.assessClass = function (P, f) {
  let sc = (apt(P, '근골') + apt(P, '오성')) / 2;
  for (const t of P.traits) if (t.good === 1 && ['지체', '재능', '맥'].includes(t.c)) sc += t.tier === '천품' ? 60 : t.tier === '극품' ? 25 : t.tier === '상품' ? 10 : 0;
  if (T.isHeir(P)) sc += 30;
  if (P.age >= 20) sc -= (P.age - 20) * 2;
  return sc >= 80 ? '갑' : sc >= 58 ? '을' : '병';
};
T.directDisciple = (P, f) => T.assessClass(P, f) === '갑' && P.age < 25;
// 사문의 대(代): 재능 있는 아이는 장로·단주급의 친전제자(이대제자, 도제식), 보통은 당주 문하 삼대제자, 외문은 교두들의 단체 지도
// 2026-12-02: 입문하면 누구나 삼대제자로 단체 수련부터 한다. 장로의 친전제자는 입문 뒤 따로 거두어지는 자리이고, 일대제자의 항렬에 선다
const CLASS_NAME = { 갑: '장로가 눈여겨보는 제자', 을: '당주 문하의 삼대제자', 병: '외문 삼대제자' };
const CLASS_DISC = { 갑: '친전제자', 을: '입문제자', 병: '외문제자' };  // 신분. 배분(삼대·일대)은 m.gen이 따로 든다
T.CLASS_DISC = CLASS_DISC;
T.CLASS_NAME = CLASS_NAME;
})(typeof window !== 'undefined' ? window : globalThis);
