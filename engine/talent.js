// 19단계: 하늘이 내린 재능, 사문의 수련 과정, 드러나는 특성(docs/p19-talent.md).
// life.js가 LIFE.T의 함수를 연결 지점에서 부른다. 데이터: data/talentbook.js(새 재능·체질 보강), data/signature.js(사문 과정)
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const T = LIFE.T = {};

// ---------- 2-1 재능의 그릇: 자질이 속도를 정한다 ----------
// 타고나는 범위(3d6×5, 90까지)는 완만하게, 그 너머(특성·환골탈태·시작 설정)는 하늘만큼 가파르게
const cur = a => a <= 50 ? 0.6 + 0.4 * Math.max(0, a) / 50 : a <= 90 ? Math.pow(1.02, a - 50) : 2.208 * Math.pow(1.05, a - 90);
T.cur = cur;
const nums = (P, k) => I().fxAll(P, k).filter(v => typeof v === 'number');
const sum = (P, k) => nums(P, k).reduce((a, b) => a + b, 0);
const best = (P, k) => Math.max(0, ...nums(P, k));
const apt = (P, k) => P.apt[k] ?? 50;
T.qiMul = P => Math.pow(cur(apt(P, '근골')), 0.7);
T.breath = P => best(P, 'breath');
T.flowMul = P => Math.pow(cur((apt(P, '근골') + apt(P, '오성')) / 2), 0.5) * nums(P, 'flowMul').reduce((a, b) => a * b, 1);
T.enlMul = P => Math.pow(cur(apt(P, '오성')), 0.5);
T.gate = P => (apt(P, '심성') - 50) / 2 + sum(P, 'gate');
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
// 진산 절학(신공·절세)을 받을 자리: 장문인, 그 문파 장문 혈통의 후계, 일대제자 가운데 대표(장로의 친전·진산으로 초절정 이상).
// 삼대제자가 맥락 없이 자하신공 시험을 보던 일(2026-12-09 사용자: 대표 절기는 보통 일인전승급)을 막는다. T.isHeir는 본가 문파가 없는 집안 출신을 어디서나 후계로 쳐서 여기서는 쓰지 않는다
// 무공마다 받을 자리(2026-12-09 사용자: 화산만이 아니라 모든 문파·세가·마교에). 데이터 등급은 문파마다 들쭉날쭉하니(이십사수매화검법은 「신공」, 자하신공도 「신공」) 등급이 아니라 갈래로 나눈다.
//  · 진산 심공(core): 절세·신공 등급의 심법과 그 문파 수장만 쓰는 독문 보법(천마군림보) — 장문인·장문인의 친전제자·장문 혈통의 후계(세가는 가주·소가주, 마교는 교주·교주 혈통)
//  · 대표 무공(sig): 그 밖의 절세·신공(이십사수매화검법·태극혜검·창궁무애검법 같은 것) — 문파는 일대제자부터, 세가는 직계 자제가 일류에 오르면, 마교·개방·혈교는 당주급 이상
//  · 수장 전승(one): 수장 한 사람에게만 내려가는 것(개방의 타구봉법·항룡십팔장) — 수장과 정해진 후계만
//  · 상승: 문파는 진산제자·친전·이대 이상, 세가는 직계, 그 밖은 내원(rank 2) 이상
const ART_ONE = ['타구봉법', '항룡십팔장'], ART_CORE_MOVE = ['천마군림보'];
T.artTier = d => { const gi = I().gIdx(d.g); if (gi < 4) return gi === 3 ? 'high' : 'low'; if (ART_ONE.includes(d.n)) return 'one'; return (d.k === '심법' || d.role === '심법' || ART_CORE_MOVE.includes(d.n)) ? 'core' : 'sig'; };
function bloodOf(P, f) { const o = P.origin || {}, home = (o.join || [])[0] || o.f; return home === f.id; }
T.artSeat = (P, f, d) => {
  const m = P.member; if (!m || !f || !d) return false;
  const tier = T.artTier(d); if (tier === 'low') return true;
  if (P.flags.leader === f.id) return true;
  // 핏줄·자리가 있어도 몸이 받쳐 주지 않으면 절학을 주지 않는다: 대표 무공은 일류부터, 진산 심공·수장 전승은 절정부터(2026-12-09 사용자: 삼류인데 가문이 절세 심법을 밀어붙여 가르치는 게 말이 되냐)
  if (P.realm < (tier === 'sig' ? 3 : 4)) return false;
  const heirBlood = bloodOf(P, f) && T.isHeir(P);
  const headDisciple = I().relPeople(P, ['스승']).some(t => t.alive !== false && (t.fid === f.id || t.org === f.n) && /장문|가주|교주|방주|궁주|문주|곡주|성주/.test(t.role || ''));
  const lad = f.lad;
  if (tier === 'one') return heirBlood && lad !== 'sect' ? true : false;
  if (tier === 'core') return heirBlood || ((m.gen || 3) === 1 && headDisciple) || (lad !== 'sect' && headDisciple && (m.rank || 0) >= 3);
  if (lad === 'sect') { if (tier === 'sig') return (m.gen || 3) === 1 || heirBlood; return (m.rank || 0) >= 3 || (m.gen || 3) <= 2 || ['친전제자', '직전제자', '진산제자'].includes(m.disc); }
  if (lad === 'clan') { const born = m.kind === '직계' || m.born || bloodOf(P, f); if (tier === 'sig') return born && (P.realm >= 3 || heirBlood); return born || (m.rank || 0) >= 3; }
  if (tier === 'sig') return (m.rank || 0) >= 3 || heirBlood || headDisciple; return (m.rank || 0) >= 2 || headDisciple;
};
T.sectHeir = (P, f) => {
  const m = P.member; if (!m || !f) return false;
  if (P.flags.leader === f.id) return true; /* 자기 세력(P.force)을 거느린 것은 이 문파의 장문이 아니다 */
  const o = P.origin || {}, home = (o.join || [])[0] || o.f;
  if (home === f.id && T.isHeir(P)) return true;
  return (m.gen || 3) === 1 && ['친전제자', '직전제자', '진산제자'].includes(m.disc) && (m.rank || 0) >= 3 && P.realm >= 5;
};
const HEIR_PILL = { 3: ['중품', '상품'], 2: ['하품', '중품'], 1: ['하품', '하품'] };
T.enlTrig = P => I().fxAll(P, 'enlTrig').some(Boolean);
// 재능의 궤도(2-6): 나이별 바닥 경지. 천무지체·자질 140 이상 / 극품 체질·대종사·자질 110 이상 / 자질 85 이상·천재류
// 뛰어난 후기지수(이름난 문파의 직전제자)는 20대에 절정~초절정 초입이 보편이다(사용자 기준, 2026-12-01)
const PACE = { 3: [[7, 1], [10, 2], [13, 3], [16, 4], [20, 5], [25, 6]], 2: [[10, 1], [13, 2], [17, 3], [21, 4], [28, 5]], 1: [[12, 1], [16, 2], [20, 3], [25, 4]] };
T.paceOf = P => {
  const a = (apt(P, '근골') + apt(P, '오성')) / 2;
  let p = Math.max(0, ...nums(P, 'pace'));
  if (a >= 140) p = Math.max(p, 3); else if (a >= 110) p = Math.max(p, 2); else if (a >= 85) p = Math.max(p, 1);
  // 이름난 문파(위상 2 이상)의 갑반·직전제자는 뛰어난 후기지수의 길을 걷는다
  const m = P.member, f = m && I().facDef(m.fid);
  if (f && (m.disc === '직전제자' || m.disc === '친전제자' || m.cls === '갑') && (f.prestige || 0) >= 2 && m.kind !== '객경') p = Math.max(p, 1);
  return p;
};
T.paceFloor = P => { const p = T.paceOf(P); if (!p) return null; let r = 0; for (const [age, lv] of PACE[p]) if (P.age >= age) r = lv; return r; };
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
  return P.traits.filter(t => P.hidden.includes(t.id) && (!cats || cats.includes(t.c)))
    .sort((a, b) => (b.good === 1) - (a.good === 1) || order.indexOf(a.tier) - order.indexOf(b.tier));
}
T.reveal = function (P, t, lead) {
  if (!t || !P.hidden.includes(t.id)) return false;
  P.hidden = P.hidden.filter(x => x !== t.id);
  I().say(P, `${lead ? lead + ' ' : ''}타고난 것이 드러났다: <b>${t.n}</b>(${t.tier}).`, 'big');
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
T.kiyonReveal = function (P) {
  if (P.R() >= 0.5) return;
  const t = hiddenGood(P)[0]; if (!t) return;
  T.reveal(P, t, '기연 속에서 몸 깊은 곳의 무언가가 깨어났다.');
};

// ---------- 해마다(무공이 떠오름·가르치며 깨달음·스승의 눈) ----------
const SYL = ['청', '운', '천', '무', '현', '비', '혈', '설', '광', '태', '일', '귀', '진', '허', '명', '공'];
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
      const gi = Math.min(5, gIdx(m.def.g) + 1, Math.max(0, P.realm - 2));
      if (gi > gIdx(m.def.g) || P.R() < 0.4) {
        P.flags.ideaArtY = P.year;
        const nm = pk(P, SYL) + pk(P, SYL) + (m.def.k === '검' ? '검법' : m.def.k === '도' ? '도법' : m.def.k === '심법' ? '신공' : m.def.k + '법');
        const def = Object.assign({}, m.def, { n: nm, g: GRADES[gi], f: 'own', o: 'own', nx: null, uq: null, tech: [1, 1.5, 2.2, 4, 8, 15][gi] });
        learn(P, def, '머릿속에 떠오른 대로 지어 익히기 시작했다');
        P.created = (P.created || []).concat(nm); addAch(P, '무공 창안'); addFame(P, 1000 * (gi + 1));
        P.events.push(`${P.age}세에 머릿속에 떠오른 무공 ${I().J('「' + nm + '」', '을를')} 지었다`);
      }
    }
  }
  // 명문의 자제: 여덟에서 스물까지 두 해에 한 번 집안이 영약을 먹인다(위상이 높을수록 좋은 것)
  if (T.isHeir(P) && P.age >= 8 && P.age <= 20 && P.age % 2 === 0) {
    const o = P.origin || {}, f = I().facDef((o.join || [])[0] || o.f) || (P.member && I().facDef(P.member.fid));
    const tier = HEIR_PILL[Math.min(3, Math.max(1, (f && f.prestige) || 1))];
    const g = P.age >= 16 ? tier[1] : tier[0];
    say(P, `${f ? f.n + '의 ' : ''}어른들이 ${g === '상품' ? '귀한' : g === '중품' ? '값비싼' : ''} 영약을 내렸다. 다른 아이들은 구경도 못 하는 약이다.`, 'muted');
    I().givePill(P, g, null, null, { fid: f && f.id });
  }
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
  yield* scoutYear(P);
  if (!P.alive) return;
  yield* covetYear(P);
  if (!P.alive) return;
  yield* sectYear(P, cnt);
};
const YY_FAC = { 음: ['bingung'], 양: ['taiyanggong', 'nanhaisun'] };
// 천무지체의 대가(2026-12-09): 몸이 드러나면(숨은 특성이 아니게 되면) 그 몸을 탐하는 마도·사도의 고수가 온다.
// 경맥째 뽑아 쓰거나(흡성) 교의 그릇으로 삼으려는 자들이다. 소문이 난 까닭(고수가 찾아옴·체질 검사·이름)을 먼저 말하고, 한 생에 두 번까지
function* covetYear(P) {
  const X = I();
  const t = P.traits.find(x => (x.fx || {}).covet); if (!t || P.hidden.includes(t.id)) return;
  if (P.age < 12 || P.age > 45 || P.captivity || P.jail || P.closed || (P.flags.covetN || 0) >= 2 || P.flags.covetY > P.year - 6) return;
  const loud = (P.fameMax || 0) >= 3000 || (P.flags.scoutN || 0) > 0 || (P.revealLog || []).some(r => r.n === t.n && r.how);
  if (P.R() >= (loud ? 0.07 : 0.03)) return;
  const fs = G.FACTIONS.filter(f => (f.t === '마' || f.t === '사') && ['demon', 'shadow', 'assassin', 'league'].includes(f.lad) && (!X.factionAlive || X.factionAlive(P, f.id)));
  const f = fs.length ? X.pk(P, fs) : null;
  const lo = Math.max(2, Math.min(6, P.realm)), hi = Math.max(2, Math.min(6, P.realm + 1)); // 그 몸을 꺾을 수 있다고 믿고 온 자다(내 경지를 보고 온다)
  const n = X.makeNpc(P, f ? (f.t === '마' ? `${f.n}의 노마두` : `${f.n}의 사도 고수`) : '이름 모를 마두', [0, 0], { band: [lo, hi], keep: true });
  if (f) { n.fid = f.id; n.org = f.n; } n.age = 50 + Math.floor(P.R() * 25); X.fleshOut(P, n);
  P.flags.covetN = (P.flags.covetN || 0) + 1; P.flags.covetY = P.year;
  const why = (P.flags.scoutN || 0) > 0 ? '고수가 먼 데서 내 기운을 느끼고 찾아온 일이 소문이 되어 돈 모양이다.' : (P.fameMax || 0) >= 3000 ? '내 이름이 퍼지며 몸에 대한 말도 함께 퍼진 모양이다.' : '내 몸을 두고 떠돈 말이 끝내 이런 자를 불렀다.';
  const want = f && f.t === '마' ? '"교의 그릇으로 쓰기에 이만한 몸이 없다. 순순히 따라오면 몸은 성하게 데려가마."' : '"경맥째 뽑아 쓰면 십 년 공부를 하루에 넘는다. 아까운 몸이 남의 손에 썩기 전에 내가 쓰마."';
  const lead = `해 질 녘, 길목에서 ${X.J(n.name, '이가')} 나를 막아섰다. 사흘째 같은 객잔 구석에서 나를 보던 늙은이였다. ${why} 그가 내 손목께를 훑어보았다. "뼈마디가 곧고 숨이 깊구나. 소문으로만 듣던 몸이 이것이었나." 내가 물었다. "무슨 소리요?" 그가 웃었다. ${want}`;
  X.say(P, lead, 'big');
  const ch = P.auto ? (P.R() < 0.8 ? 0 : 1) : yield { ask: '몸을 노린 자', text: lead, who: n, major: true, options: [['맞선다', '목숨을 건 싸움이다'], ['틈을 봐 달아난다', '다리가 받쳐 줘야 한다']] };
  if (ch === 1) {
    if (X.check(P, '순발', 55, 0, '도주').ok) { X.say(P, `등 뒤에서 ${X.J(n.name, '이가')} 껄껄 웃었다. "달아나 봐야 그 몸은 숨겨지지 않는다." 그날부터 잠자리를 자주 옮겼다.`, 'muted'); X.meet(P, n, '원수'); return; }
    X.say(P, '세 걸음도 못 가 앞이 막혔다. 칼을 뽑는 수밖에 없었다.', 'ng');
  }
  const r = yield* X.fightAsk(P, n, '몸을 노린 자', { lethal: true, forced: true });
  if (!P.alive) return;
  if (r && r.win) {
    X.addFame(P, 80);
    if (P.R() < 0.5) { n.alive = false; X.say(P, `${X.J(n.name, '이가')} 무릎을 꿇었다. 숨이 넘어가기 전에 그가 중얼거렸다. "그 몸… 탐내는 게 나 하나인 줄 아느냐."`, 'ok'); }
    else { X.say(P, `${X.J(n.name, '이가')} 피를 토하며 물러났다. 어둠 속에서 목소리만 남았다. "오늘은 내가 졌다. 그 몸은 언젠가 내 것이 된다."`, 'ok'); X.meet(P, n, '원수'); }
    return;
  }
  // 지면 기운을 빨린다: 단전의 기운이 손바닥 쪽으로 빠져나간다
  P.qi *= 0.6;
  X.hurtMe(P, 3, { kind: '내상', why: '기운을 빨린 자리' });
  X.say(P, `${X.J(n.name, '이가')} 내 등에 손바닥을 붙였다. 아랫배의 기운이 그 손바닥 쪽으로 빨려 나갔다. 한참 뒤 그가 혀를 차며 손을 거두었다. "아직 덜 익었구나. 몇 해 더 키워 두어라. 그때 다시 와서 통째로 거두마." 깨어 보니 단전이 반쯤 비어 있었다.`, 'ng');
  X.meet(P, n, '원수');
}
function* scoutYear(P) {
  const X = I();
  if (P.age < 6 || P.age > 25 || P.captivity || (P.lot && P.lot.k !== '채주') || (P.flags.scoutN || 0) >= 3) return;
  if (X.relPeople(P, ['스승']).some(b => b.alive && b.realm >= 5)) return;
  let p = best(P, 'scout') + (apt(P, '근골') + apt(P, '오성') >= 170 ? 0.05 : 0);
  if (p <= 0 || P.R() >= p) return;
  P.flags.scoutN = (P.flags.scoutN || 0) + 1;
  const tal = P.traits.filter(t => (t.fx || {}).scout).sort((a, b) => (b.fx.scout || 0) - (a.fx.scout || 0))[0];
  const yy = tal && tal.fx.scoutYY;
  const mk = () => {
    if (yy) {
      const f = X.pk(P, (YY_FAC[yy] || []).map(X.facDef).filter(Boolean));
      if (f) { const n = X.makeNpc(P, `${f.n}의 장로`, [0, 0], { band: [4, 5], keep: true }); n.fid = f.id; n.org = f.n; n.age = 55 + Math.floor(P.R() * 30); X.fleshOut(P, n); return n; }
    }
    const lg = P.R() < 0.5 && X.legendNpc ? X.legendNpc(P) : null;
    if (lg && lg.realm >= 5) { lg.age = lg.age || 60 + Math.floor(P.R() * 25); X.fleshOut(P, lg); return lg; }
    const n = X.makeNpc(P, X.pk(P, ['은거기인', '천하에 이름난 고수', '산중의 노고수']), [0, 0], { band: [5, 6], keep: true });
    n.age = 60 + Math.floor(P.R() * 30); X.fleshOut(P, n);
    n.epithet = n.epithet || X.pk(P, ['검성', '권왕', '천수', '일검', '무영', '청운']) + X.pk(P, ['노인', '거사', '진인', '선생']);
    return n;
  };
  const a = mk(); let two = tal && tal.n === '천무지체' && P.R() < 0.3 ? mk() : null;
  if (two && (two === a || two.name === a.name)) two = null; // 같은 고수가 둘로 찾아오지 않는다(2026-12-03 사용자 지적)
  const name = n => `${n.epithet ? '「' + n.epithet + '」 ' : ''}${n.name}`;
  // 찾아온 사람이 누군지, 무엇으로 이름났는지 밝힌다(2026-12-09 사용자: 누가 찾아오든 그 사람이 누군지·뭐로 알려졌는지 자기소개든 내가 알아보든 있어야)
  const lead = (two ? `${X.J(name(a), '과와')} ${X.J(name(two), '이가')} 같은 해에 찾아왔다. 둘 다 먼 곳에서 내 기운을 느끼고 왔다고 한다.` : `${X.J(name(a), '이가')} 찾아왔다. 먼 곳에서 내 기운을 느끼고 왔다고 한다. ${X.perceive ? X.perceive(P, a).txt + '.' : ''}`) + ' ' + [a, two].filter(Boolean).map(n => T.introOf(P, n)).join(' ');
  if (tal) T.reveal(P, tal, `${X.J(a.name, '이가')} 네 손목을 쥐고 오래 놓지 않았다.`);
  const mem = P.member && X.facDef(P.member.fid);
  const asWhat = mem ? '기명제자로(사문은 그대로)' : '제자로';
  const opts = two ? [[`${X.J(a.name, '을를')} 따른다`, asWhat], [`${X.J(two.name, '을를')} 따른다`, asWhat], ['둘 다 사양한다', '']] : [[`${a.name}의 ${asWhat.replace(/\(.*\)/, '')} 된다`, mem ? '사문은 그대로 둔다' : ''], ['사양한다', '']];
  const ch = P.auto ? (P.R() < 0.85 ? (two && P.R() < 0.5 ? 1 : 0) : opts.length - 1) : yield { ask: '먼저 찾아온 고수', text: lead, who: a, major: true, options: opts };
  X.say(P, lead, 'big');
  if (ch === opts.length - 1) { X.say(P, '정중히 사양했다. 고수는 "아깝구나" 한마디를 남기고 떠났다.', 'muted'); return; }
  const m = two && ch === 1 ? two : a;
  X.meet(P, m, '스승'); X.relHook(P, m, '스승'); m.bond = Math.max(m.bond, 30);
  X.say(P, `${X.J(m.name, '을를')} ${mem ? '기명제자로서' : ''} 스승으로 모셨다.`, 'big'); X.addAch(P, '스승의 부름');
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
  const self = n.org ? `"${n.org}의 ${n.name}이오. ${art} 하나는 우리 ${n.org}에서도 손꼽힌다고들 하지."`
    : X.pk(P, [`"${ira(n.name)} 하오.${ep ? ` 강호 사람들은 「${ep}」${(ep.charCodeAt(ep.length - 1) - 0xAC00) % 28 ? '이라' : '라'} 부르더군.` : ''}"`, `"성은 ${n.name.slice(0, 1)}가요. 이름은 묻지 마시오. 다들 ${ep ? '「' + ep + '」' + ((ep.charCodeAt(ep.length - 1) - 0xAC00) % 28 ? '이라고' : '라고') : '늙은이라고'} 부르니."`]);
  const deed = n.legend ? '' : n.org ? '' : X.pk(P, [`${yrs}년 전 ${at}에서 ${art} 하나로 녹림 산채 셋을 무너뜨려 얻은 이름이라 한다.`, `${at}의 비무대회에서 열 해 동안 한 번도 지지 않았다는 이야기가 따라붙는 이름이다.`, `${at}에서 사람을 해친 마두를 천 리 밖까지 쫓아가 베었다는 이야기로 알려진 이름이다.`, `${yrs}년 전 ${at}에서 이름을 날리다 어느 날 강호에서 사라졌다고 한다.`]);
  const fam = X.relPeople(P, ['아버지', '어머니']).find(b => b.alive !== false);
  const heard = (n.legend || (ep && P.R() < 0.4 + (P.age >= 15 ? 0.3 : 0))) ? '어디선가 들어 본 이름이다.' : fam && P.age < 15 ? `나는 처음 듣는 이름인데 ${X.J(fam.name, '이가')} 그 이름에 낯빛이 바뀌었다.` : '처음 듣는 이름이다.';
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
function* sectYear(P, cnt) {
  const X = I(), m = P.member, f = m && X.facDef(m.fid);
  if (!f || !['sect', 'clan'].includes(f.lad) || m.kind === '객경' || m.kind === '고용' || P.age < 8) return; /* 외성 무사·고용인에게는 사문 과정·영약·병기가 내려오지 않는다 */
  const training = (cnt.수련 || cnt.사문 || cnt.폐관 || 0) > 0 || ['무학 정진', '소속의 일', '사제와 함께'].includes(P.plan);
  if (!m.cls) m.cls = T.assessClass(P, f);
  const cls = m.cls, quick = apt(P, '오성') >= 72 ? 1 : apt(P, '오성') <= 37 ? -1 : 0, gap = Math.max(1, { 갑: 1, 을: 1.5, 병: 2 }[cls] - quick)  /* 2026-12-03 사용자: 문파 무공이 너무 안 나온다 */, pr = Math.min(3, Math.max(1, f.prestige || 1));
  // 반에 따른 영약: 갑 두 해마다, 을 네 해마다(위상이 높을수록 좋은 것)
  if (P.age >= 8 && P.age <= 35 && cls !== '병' && P.year - (m.pillY || 0) >= (cls === '갑' ? 2 : 4)) {
    m.pillY = P.year;
    const g = cls === '갑' ? (pr >= 3 ? (P.age >= 16 ? '상품' : '중품') : pr >= 2 ? '중품' : '하품') : (P.age >= 18 || (m.rank || 0) >= 2 ? (pr >= 3 ? '중품' : '하품') : pr >= 3 ? '하품' : '최하품');
    X.say(P, `${f.n}에서 ${cls === '갑' ? '장로의 친전제자에게' : P.age >= 18 || (m.rank || 0) >= 2 ? '공을 쌓은 제자에게' : '삼대제자 가운데 눈에 띈 아이에게'} 내리는 영약을 받았다.`, 'muted');
    X.givePill(P, g, null, null, { fid: f.id });
  }
  // 반에 따른 병기: 갑은 열다섯에 사문의 병기, 을은 내문 이상이 되면
  if (!m.weaponGiven && ((cls === '갑' && P.age >= 15) || (cls === '을' && m.rank >= 3))) {
    m.weaponGiven = P.year;
    yield* X.applyFx(P, [cls === '갑' && pr >= 3 ? 'weapon:보검' : 'weapon:명병']);
    X.say(P, `${f.n}의 병기고에서 ${cls === '갑' && pr >= 3 ? '이름 있는 보검을' : '잘 벼린 병기를'} 내주었다. 사문의 이름을 걸고 쓰라는 뜻이다.`, 'muted');
  }
  // 반이 오른다: 병 → 을(기초 시험 통과·삼류), 을 → 갑(스물둘 전에 일류, 또는 대련 두 번 승리)
  if (cls === '병' && m.test1 && P.realm >= 1 && (m.gen || 3) > 1) { m.cls = '을'; if (f.lad === 'sect' && (!m.disc || m.disc === '외문제자')) m.disc = CLASS_DISC.을; X.say(P, `외문을 벗어나 당주 문하의 삼대제자가 되었다. 이제 당주들이 이름을 안다.`, 'ok'); }
  else if (cls === '을' && (apt(P, '근골') + apt(P, '오성')) / 2 >= 65 && ((P.realm >= 3 && P.age <= 20) || (m.sparWin || 0) >= 3 || (m.noticed && P.realm >= 2 && P.age <= 18))) {
    m.cls = '갑'; X.say(P, [m.noticed ? '입문 날 내 이름을 물었던 장로가 연무장에 나타났다.' : `${f.n}의 장로 하나가 연무장 가장자리에서 한참 지켜보았다.`, '다음 날 아침 당주가 나를 불렀다. "짐을 싸라. 장로님 처소로 간다."', '삼대제자 반의 또래들이 말없이 내 짐을 날라 주었다. 이제 일대제자의 항렬에 선다.'].join(' '), 'big');
    const t = X.makeNpc(P, '장로', [0, 0], { band: [4, Math.min(6, 3 + pr)] }); t.org = f.n; t.fid = f.id; t.age = 55 + Math.floor(P.R() * 25);
    X.meet(P, t, '스승'); t.bond = 25; X.relHook(P, t, '스승');
    if (f.lad === 'sect') { m.disc = CLASS_DISC.갑; m.gen = 1; }
  }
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
    const r = X.check(P, null, 50 + (f.prestige || 1) * 5, (apt(P, '근골') + apt(P, '오성') - 100) / 4, '입문');
    X.say(P, `${f.n}의 기초 시험을 치렀다.`, 'path');
    if (r.ok) { X.say(P, `통과했다. ${f.lad === 'clan' ? '사촌들' : '사형들'}의 눈빛이 달라졌다.`, 'ok'); X.promote(P, 'merit'); } else { m.t1fail = (m.t1fail || 0) + 1; if (m.t1fail >= 3) { X.say(P, '세 번째로 떨어졌다. 사형들은 더는 묻지 않는다. 기초는 기초대로 두고 내 길을 가기로 했다.', 'ng'); } else { X.say(P, m.t1fail === 2 ? '또 떨어졌다. 사제들이 먼저 붙어 나가는 것을 보았다.' : '떨어졌다. 한 해를 더 기초로 보내야 한다.', 'ng'); m.test1 = null; m.since = P.year - 2; } }
    return;
  }
  // 사형제 대련: 내문 이후 세 해마다. 다친 제자는 낫기 전까지 대련에 세우지 않는다(2026-12-03 사용자 지적: 내상 입었는데 사문에서 계속 비무)
  if (m.rank >= 2 && !(P.flags.roamUntil > P.year) && !(P.hurt > 0) && P.age >= 14 && P.age <= 35 && P.year - (m.sparY || m.since) >= 3 && P.R() < 0.5) {
    m.sparY = P.year;
    const n = X.makeNpc(P, P.R() < 0.5 ? '사형' : '사제', [0, 0], { band: [Math.max(0, P.realm - 1), P.realm + 1] }); n.org = f.n; n.fid = f.id;
    X.say(P, `${f.n}의 사형제 대련 날이다. 상대는 ${n.name}.`, 'path');
    const r = yield* X.fight(P, n, { spar: true, draw: true });
    if (r.win) { P.merit += 10; X.addFame(P, 60); m.sparWin = (m.sparWin || 0) + 1; } else P.merit += r.draw ? 6 : 3;
    X.meet(P, n, r.draw ? '맞수' : '아는 사람');
    return;
  }
  // 절학 전수: 일류부터, 과정의 맨 끝(가장 높은) 무공
  // 시험이 아니라 자리다(2026-12-09 사용자: 절세·신공은 시험이 아니라 자격이 되어야). 자리(T.artSeat)에 오를 때마다 한 단씩 내려온다: 상승 → 대표 무공 → 진산 심공. 한 해에 하나
  const TIER_LV = { high: 1, sig: 2, core: 3, one: 4 };
  if (P.realm >= 3 && curr.length && m.jeolY !== P.year) {
    const top = curr.map(n => G.ARTS.find(a => a.n === n)).filter(d => d && X.gIdx(d.g) >= 3 && !P.arts.some(a => a.def.n === d.n) && T.artSeat(P, f, d) && TIER_LV[T.artTier(d)] > (m.jeolLv || 0)).sort((a, b) => TIER_LV[T.artTier(b)] - TIER_LV[T.artTier(a)] || X.gIdx(b.g) - X.gIdx(a.g))[0];
    if (top) {
      m.jeol = P.year; m.jeolY = P.year; m.jeolLv = TIER_LV[T.artTier(top)];
      const tier = T.artTier(top), HEAD = f.lad === 'clan' ? '가주' : f.lad === 'demon' ? '교주' : f.lad === 'beggar' ? '방주' : '장문';
      const why = tier === 'high' ? `${f.lad === 'clan' ? '직계에게' : '자리에 선 제자에게'} 내리는 절학이다.` : tier === 'sig' ? `${f.n}의 대표 무공이다. ${f.lad === 'sect' ? '일대제자가 되어야 배우기 시작한다.' : f.lad === 'clan' ? '가문의 핏줄이 일류에 올라야 손에 쥔다.' : '당주의 자리에 올라야 손에 쥔다.'}` : P.flags.leader === f.id ? `${HEAD}의 자리에 오른 사람만 펼쳐 보는 책이다.` : `${HEAD}의 뒤를 이을 사람에게만 내려 온 것이다.`;
      X.say(P, `${f.n}의 장로들이 나를 불러 절학 「${top.n}」의 구결을 내주었다. ${why} 밖으로 한 글자라도 새면 무공을 거둔다는 맹세를 받았다.`, 'path');
      X.learn(P, top, '사문의 절학으로 전수받았다'); X.addFame(P, X.gIdx(top.g) >= 4 ? 2000 : 600); X.addAch(P, '사문의 절학');
    }
  }
  // 몰래 내리는 절학(2026-12-09 사용자: 삼류에게 가문이 절세 심법을 밀어붙여 가르치는 건 말이 안 된다. 밀어붙인다면 몰래 가르치는 것이고, 남 앞에서 쓰면 탈이 나며, 생사결이나 경지를 노릴 때 쓰는 것)
  // 자리는 받을 핏줄·사승인데 경지가 아직 못 미칠 때만. 가르치는 사람이 서두를 까닭이 있어야 한다: 늙었거나, 집안이 기울었거나, 후계를 두고 다툼이 있거나
  if (!m.secretY && P.age >= 12 && P.age <= 30 && P.realm >= 1 && curr.length) {
    const heir = f.lad === 'clan' ? bloodOf(P, f) && T.isHeir(P) : X.relPeople(P, ['스승']).some(t => t.alive !== false && (t.fid === f.id || t.org === f.n) && /장문|문주|가주/.test(t.role || ''));
    const cand = heir && curr.map(n => G.ARTS.find(a => a.n === n)).filter(d => d && X.gIdx(d.g) >= 4 && !P.arts.some(a => a.def.n === d.n) && ['sig', 'core', 'one'].includes(T.artTier(d)) && !T.artSeat(P, f, d))[0];
    let who = cand && X.relPeople(P, f.lad === 'clan' ? ['아버지', '조부모', '어머니'] : ['스승']).find(t => t.alive !== false && (t.realm || 0) >= 3);
    // 집안 어른이 그 구결을 쥘 경지가 아니면 나를 미는 집안 장로가 가르친다
    if (cand && !who && f.lad === 'clan') { who = m.backer || (m.backer = X.makeNpc(P, `${f.n}의 장로`, [0, 0], { fac: f, seated: true, keep: true })); who.org = f.n; who.fid = f.id; { const sur = f.n.replace(/세가$|가$/, ''); if (sur && sur.length <= 2 && !who.name.startsWith(sur)) who.name = sur + who.name.slice(1); } if (who.age == null || who.age < 55) who.age = 58 + Math.floor(P.R() * 20); }
    const urge = who && ((who.age || 50) >= 60 || (who.hurt || 0) > 0 || (f.prestige || 3) <= 2);
    if (who && P.R() < (urge ? 0.3 : 0.06)) {
      m.secretY = P.year;
      const why = (who.age || 50) >= 60 ? '"내게 남은 해가 많지 않다. 장로회가 너를 일류로 인정할 때까지 기다릴 수 없다."' : (f.prestige || 3) <= 2 ? `"${f.n}이 기울고 있다. 네가 이것을 쥐고 있어야 집안이 산다."` : '"장로회는 아직 이르다 하겠지. 그래도 너는 지금 배워야 한다."';
      const intro = who === m.backer ? `집안 장로 ${X.J(who.name, '은는')} 나를 후계로 미는 쪽이다. ` : '';
      const ch = P.auto ? 0 : yield { ask: '몰래 내리는 구결', text: `${intro}밤늦게 ${X.J(who.name, '이가')} 나를 ${f.lad === 'clan' ? '사당 뒤 창고' : '뒷산 석실'}로 불렀다. 등잔 하나를 사이에 두고 앉았다. ${why} 「${cand.n}」의 구결을 입으로만 불러 주겠다 한다. "익히되 남 앞에서는 쓰지 마라. 목숨이 걸린 자리가 아니면."`, who, major: true,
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
const CLASS_NAME = { 갑: '장로의 친전제자(일대제자 항렬)', 을: '당주 문하의 삼대제자', 병: '외문 삼대제자' };
const CLASS_DISC = { 갑: '친전제자', 을: '입문제자', 병: '외문제자' };  // 신분. 배분(삼대·일대)은 m.gen이 따로 든다
T.CLASS_DISC = CLASS_DISC;
T.CLASS_NAME = CLASS_NAME;
})(typeof window !== 'undefined' ? window : globalThis);
