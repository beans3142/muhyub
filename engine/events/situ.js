// 처지 읽기(2026-12-26 사용자: 사건도 대사도 선택지도 지금 내 처지에 맞아야 한다). 쓰는 법은 docs/design/systems/situ.md.
// 사건이 뜰지 정하는 쪽(engine/events/director.js)과 사건 안의 말과 선택지를 고르는 쪽(engine/events/draw.js)이 같은 눈으로 나를 보게 한 곳에 모았다.
//  SITU.me(P) 나 · SITU.where(P) 있는 곳 · SITU.doing(P) 하고 있는 일 · SITU.you(P, n) 상대와의 사이 · SITU.mate(P, key) 곁에 있는 사람
//  SITU.ok(P, ['크게다침', '!가난', '산문안'], n) 조건 이름으로 묻기. 이름의 뜻은 아래 COND 한 곳에만 적는다
// 읽기만 한다. P를 바꾸지 않고 생의 난수(P.R)도 쓰지 않는다.
(function (G) {
'use strict';
const L = G.LIFE; if (!L) return;
const T = L.SITU = {}, I = () => L._in, stage = v => I().stageOf(v || 0), has = (n, ...l) => !!n && (n.rels || []).some(r => l.includes(r));
const hash = s => { let x = 7; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d) >>> 0; return ((x ^ (x >>> 12)) >>> 0) / 4294967296; };
const safe = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
const well = n => !!n && n.alive !== false && !n.beast && !n.captive && !n.missing && !n.jail && !n.gone;

// ---------- 나 ----------
// 몸 0 성하다 1 다쳤다 2 크게 다쳤다 3 위중 · 이름 0 무명 1 고을이 안다 2 이웃 성까지 3 강호가 안다 4 천하 · 자리 0 없음 1 말단 2 가운데 3 윗자리 4 우두머리
T.me = P => {
  const m = P.member, f = m && I().facDef(m.fid), lad = f ? safe(() => I().ladderOf(f), []) || [] : [], r = m ? (m.rank || 0) / Math.max(1, (lad.length || 8) - 1) : 0;
  return { 몸: P.hurt || 0, 경지: P.realm || 0, 이름: stage(P.fame), 악명: stage(P.infamy), 돈: P.wealth || 0, 나이: P.age, 여: P.sex === 'f',
    자리: safe(() => I().isHead(P), false) ? 4 : !m ? 0 : r >= 0.55 ? 3 : r >= 0.25 ? 2 : 1, 자리말: m && L.rankName ? safe(() => L.rankName(P), '') : '', 소속: f || null, 결: L.ACT ? L.ACT.bucket(P) : null, 수하: L.myMen ? safe(() => L.myMen(P), 0) : 0,
    성향: P.align || 0, 성정: L.ACT ? L.ACT.temper(P) : {}, 짝: well(P.spouse) ? P.spouse : null };
};
// ---------- 땅 ---------- 쥔 편, 고장, 크기, 내 마을의 속성, 내 동네(v2/engine/world/settle.js). 땅이 없는 판이면 모두 비어 있다
const land = P => safe(() => { const S = L.SETTLE, Z = L.ZONE, A = L.LAND; if (!S || !P.v2 || !P.world) return {}; const s = A.side(P, P.place) || {}, z = Z.home(P), v = z && z.stay && Z.at(z, z.me); return { 편: s.k || '없음', 다투는땅: !!s.vs, 마교이웃: !!Z.nearMa(P), 고장: S.belt(P.place) || '', 크기: S.size(P.place) || (v && v.size) || '', 속성: v && v.attr || [], 동네: v && z.k === '동네' ? v.k : '' }; }, {});
// ---------- 있는 곳 ----------
T.where = P => {
  const p = (G.PLACES2 || {})[P.place] || {}, A = L.LAND, gate = !!(L.gateIn && safe(() => L.gateIn(P), false));
  return { 고을: P.place, 이름: p.n || '', 갈래: p.t || '', 지방: p.r || '', 바이옴: A && A.biome ? safe(() => A.biome(P.place), '') : '', 바이옴밑: A && A.biome && G.LAND ? safe(() => (G.LAND.BIOME[A.biome(P.place)] || {}).up || '', '') : '', 산문안: L.indoors ? safe(() => L.indoors(P), gate) : gate, 길위: !!P.road, 고향: P.place === (P.birthHome || P.home),
    ...land(P), 철: ['겨울', '봄', '여름', '가을'][Math.floor(((P.month || 1) % 12) / 3)] }; // 12·1·2월 겨울
};
// ---------- 하고 있는 일 ---------- 앞의 것이 이긴다
T.doing = P => P.jail ? '옥살이' : P.captivity ? '붙잡힘' : P.chain && !P.chain.paused ? (P.chain.id === 'war' ? '전쟁' : '이야기') : P.closed || P.plan === '폐관' ? '폐관' : P.road ? '여정' : (P.hurt || 0) >= 2 || P.plan === '요양' ? '요양' : /수련|무공/.test(P.plan || '') ? '수련' : '평소';
// ---------- 상대 ---------- 반응: 같은 말에 어떻게 받아치는 사람인가(engine/persona.js의 결 열둘을 여섯으로 묶는다)
const REACT = { 여림: '겁많음', 당차: '자존심', 고집: '자존심', 허영: '자존심', 셈: '셈빠름', 다정: '정많음', 느긋: '정많음', 의리: '정많음', 수다: '말많음', 짓궂: '말많음', 냉: '차가움', 뚝뚝: '차가움' };
T.REACTS = ['겁많음', '자존심', '셈빠름', '정많음', '말많음', '차가움'];
T.react = n => (n && n.react) || REACT[L.PS ? L.PS.base(n) : '느긋'] || '정많음';
T.you = (P, n) => ({ 정: n.bond || 0, 힘차: (P.realm || 0) - (n.realm || 0), 반응: T.react(n), 원수: has(n, '원수', '숙적') || (n.bond || 0) <= -40, 은인: has(n, '은인'), 빚진이: has(n, '은혜 입은 이'), 살려줌: n.spared != null && n.spared < P.year, 식구: has(n, '배우자', '아버지', '어머니', '형제자매', '자식', '손주', '의부', '의모'), 같은소속: !!(P.member && n.fid != null && n.fid === P.member.fid), 나이차: (n.age || 30) - P.age });
// ---------- 곁에 있는 사람 ----------
// 늘 함께 다니는 동행 → 같이 길을 나선 사람 → 이 일에 따라나선 사람(같은 고을에 사는 가까운 사람. 같은 해 같은 사건이면 늘 같은 답이 나온다)
const FOLLOW = ['제자', '사제', '사매', '사형', '사저', '의형제', '벗', '수하', '정인', '배우자', '동료'];
T.mates = P => { const c = L.D && L.D.compOf ? L.D.compOf(P) : null, l = c ? [c] : []; for (const id of (P.road && P.road.with) || []) { const n = (P.bonds || []).find(b => b.id === id); if (well(n) && !l.includes(n) && (n.age || 20) >= 12) l.push(n); } return l; };
T.mate = (P, key, o = {}) => {
  const not = [].concat(o.not || []), l = T.mates(P).filter(n => !not.includes(n)); if (l.length) return l[0];
  if (P.age < 14 || P.road || P.jail || P.captivity || P.closed || hash(`${P.seed || P.name}|${P.year}|${key}|곁`) >= (o.p == null ? 0.4 : o.p)) return null;
  const x = (P.bonds || []).filter(n => well(n) && !not.includes(n) && n.name && (n.age || 20) >= 13 && (n.age || 20) <= 65 && (n.hurt || 0) < 2 && (n.bond || 0) >= 35 && has(n, ...FOLLOW) && !has(n, '원수', '스승', '아버지', '어머니') && (n.home === P.place || P.member && n.fid === P.member.fid) && !n.far && !n.apart);
  return x.length ? x.sort((a, b) => (b.bond || 0) - (a.bond || 0) || (String(a.name) < String(b.name) ? -1 : 1))[Math.floor(hash(`${P.year}|${key}|누구`) * Math.min(3, x.length))] : null;
};

// ---------- 조건 이름 ---------- (P, n). n이 없으면 상대를 묻는 조건은 거짓이다
const you = (n, f) => !!n && f(n);
const C = T.COND = {
  성함: P => !(P.hurt > 0), 다침: P => (P.hurt || 0) >= 1, 크게다침: P => (P.hurt || 0) >= 2,
  무공: P => (P.realm || 0) >= 1, 고수: P => (P.realm || 0) >= 5, 화경: P => (P.realm || 0) >= 6, 현경: P => (P.realm || 0) >= 7, 무공없음: P => !(P.realm > 0),
  무명: P => stage(P.fame) <= 0 && stage(P.infamy) <= 0, 이름남: P => stage(P.fame) >= 2, 알려짐: P => stage(P.fame) >= 3, 악명: P => (P.infamy || 0) > (P.fame || 0) && stage(P.infamy) >= 1, 별호: P => !!P.epithet,
  빈털터리: P => (P.wealth || 0) < 5, 가난: P => (P.wealth || 0) < 15, 부자: P => (P.wealth || 0) >= 300, 큰부자: P => (P.wealth || 0) >= 1500,
  자리없음: P => T.me(P).자리 === 0, 말단: P => T.me(P).자리 === 1, 가운데자리: P => T.me(P).자리 === 2, 윗자리: P => T.me(P).자리 >= 3, 우두머리: P => T.me(P).자리 === 4, 문파: P => !!P.member, 떠돎: P => !P.member && !P.force, 문주: P => !!P.force, 수하있음: P => T.me(P).수하 >= 3,
  정파: P => ['sect', 'monk', 'clan'].includes(T.me(P).결), 사파: P => ['bandit', 'gang'].includes(T.me(P).결), 마교: P => T.me(P).결 === 'cult', 관부: P => T.me(P).결 === 'gov', 표국: P => T.me(P).결 === 'merc', 세가: P => T.me(P).결 === 'clan', 절: P => T.me(P).결 === 'monk',
  내선함: P => (P.align || 0) >= 25, 내악함: P => (P.align || 0) <= -25, 나다혈: P => !!T.me(P).성정.hot, 나냉정: P => !!T.me(P).성정.cold, 나꾀: P => !!T.me(P).성정.sly, 나의리: P => !!T.me(P).성정.loyal, 나오만: P => !!T.me(P).성정.proud, 나겁: P => !!T.me(P).성정.timid, 나뒤끝: P => !!T.me(P).성정.grudge,
  아이: P => P.age < 15, 젊은이: P => P.age >= 15 && P.age < 30, 중년: P => P.age >= 35 && P.age < 55, 늙은이: P => P.age >= 55, 남: P => P.sex !== 'f', 여: P => P.sex === 'f', 유부: P => well(P.spouse), 홀몸: P => !well(P.spouse),
  산문안: P => T.where(P).산문안, 길위: P => !!P.road, 고향: P => T.where(P).고향, 전쟁: P => T.doing(P) === '전쟁', 폐관: P => T.doing(P) === '폐관', 수련중: P => T.doing(P) === '수련', 요양중: P => T.doing(P) === '요양', 이야기중: P => T.doing(P) === '이야기', 매인몸: P => !!(P.jail || P.captivity),
  다투는땅: P => !!T.where(P).다투는땅, 마교이웃: P => !!T.where(P).마교이웃, 도시: P => ['큰 도시', '도시', '작은 도시'].includes(T.where(P).크기),
  봄: P => T.where(P).철 === '봄', 여름: P => T.where(P).철 === '여름', 가을: P => T.where(P).철 === '가을', 겨울: P => T.where(P).철 === '겨울',
  // 상대
  한참위: (P, n) => you(n, n => (P.realm || 0) - (n.realm || 0) >= 2), 한참아래: (P, n) => you(n, n => (P.realm || 0) - (n.realm || 0) <= -2), 강함: (P, n) => you(n, n => (P.realm || 0) > (n.realm || 0)), 약함: (P, n) => you(n, n => (P.realm || 0) < (n.realm || 0)), 비등: (P, n) => you(n, n => (P.realm || 0) === (n.realm || 0)),
  데면: (P, n) => you(n, n => (n.bond || 0) >= 0 && (n.bond || 0) < 25), 가까움: (P, n) => you(n, n => (n.bond || 0) >= 25), 깊음: (P, n) => you(n, n => (n.bond || 0) >= 60), 틀어짐: (P, n) => you(n, n => (n.bond || 0) < 0),
  원수: (P, n) => has(n, '원수', '숙적'), 은인: (P, n) => has(n, '은인'), 살려줬음: (P, n) => you(n, n => n.spared != null && n.spared < P.year), 식구원수: (P, n) => you(n, n => n.id != null && !!P.flags && P.flags.familyFoe === n.id), 습격: (P, n) => has(n, '습격자'), 같은문파: (P, n) => you(n, n => !!P.member && n.fid != null && n.fid === P.member.fid),
  그다침: (P, n) => you(n, n => (n.hurt || 0) >= 1), 그여: (P, n) => you(n, n => n.sex === 'f'), 그남: (P, n) => you(n, n => n.sex !== 'f'), 손위: (P, n) => you(n, n => (n.age || 30) - P.age >= 4), 손아래: (P, n) => you(n, n => (n.age || 30) - P.age <= -4), 또래: (P, n) => you(n, n => Math.abs((n.age || 30) - P.age) <= 8),
  // 목숨을 거두는 길은 까닭이 있어야 선다: 원한, 나에게 먼저 칼을 댄 사람, 모진 성향
  죽일까닭: (P, n) => (P.align || 0) <= -30 || !!T.me(P).성정.grudge && you(n, n => (n.bond || 0) < 0) || has(n, '원수', '숙적', '습격자') || C.식구원수(P, n),
};
for (const r of T.REACTS) C[r] = (P, n) => you(n, n => T.react(n) === r);
// ---------- 특성 ---------- 표는 data/situ_traits.js. 묶음 이름 앞에 「나」를 붙여 조건으로 쓴다(나말재주, 나겁많은몸…). 특성 하나를 콕 집을 때는 특:술고래 체질 (빈칸은 _)
const GR = G.SITU_TRAITS || {}, names = P => new Set((P.traits || []).map(t => t.n));
T.traits = names;
T.groups = P => { const s = names(P), o = {}; for (const [k, l] of Object.entries(GR)) { const h = l.filter(x => s.has(x)); if (h.length) o[k] = h; } return o; };
for (const [k, l] of Object.entries(GR)) C['나' + k] = P => (P.traits || []).some(t => l.includes(t.n));
// ---------- 이미 있는 다른 값들 ----------
const live = (P, ...l) => (P.bonds || []).some(b => well(b) && has(b, ...l)), KINDS = { 검: /^검/, 도: /^도/, 창: /^(창|봉|편)/, 권: /^(권|장|각|지|조|금나)/, 암기: /암기/, 독: /독/, 음공: /음공/ };
T.arm = P => { const a = I().mainArt ? safe(() => I().mainArt(P), null) : null, k = (a && a.def && a.def.k) || P.wpnFocus || ''; for (const [n, re] of Object.entries(KINDS)) if (re.test(k)) return n; return (P.realm || 0) >= 1 ? '맨손' : '없음'; };
const JOB = { 상인: 'merchant', 숙수: 'cook', 의원: 'doctor', 대장장이: 'smith', 장인: 'craft', 기예인: 'artist', 도둑: 'thief', 무관: 'military', 환관: 'eunuch', 농부: 'farm', 어부: 'fisher', 사냥꾼: 'hunter', 약초꾼: 'herb', 광대: 'troupe', 풍수가: 'geomancer', 방사: 'fangshi', 무당: 'mudang', 선비: 'scholar' };
T.JOB = JOB;
Object.assign(C, {
  동행: P => T.mates(P).length > 0, 스승있음: P => live(P, '스승', '사부'), 스승남자: P => (P.bonds || []).some(b => well(b) && b.sex !== 'f' && has(b, '스승', '사부')), 제자있음: P => live(P, '제자'), 자식있음: P => live(P, '자식'), 부모있음: P => live(P, '아버지', '어머니'), 정인있음: P => live(P, '정인', '혼약'), 형제같은벗: P => live(P, '의형제', '벗'), 원수있음: P => live(P, '원수', '숙적'), 상중: P => (P.bonds || []).some(b => b.alive === false && b.died != null && P.year - b.died <= 1 && has(b, '아버지', '어머니', '스승', '배우자', '자식', '형제자매')),
  사람죽여봄: P => (P.kills || 0) >= 1, 손에피많음: P => (P.kills || 0) >= 8, 사람안죽임: P => !(P.kills > 0), 협행이력: P => ((P.deeds || {}).협행 || 0) >= 2, 구휼이력: P => ((P.deeds || {}).구휼 || 0) >= 1, 표행이력: P => ((P.deeds || {}).표행 || 0) >= 2, 약탈이력: P => ((P.deeds || {}).약탈 || 0) >= 1, 청부이력: P => ((P.deeds || {}).청부 || 0) >= 1, 술이력: P => ((P.deeds || {}).술 || 0) >= 2,
  빚있음: P => !!(P.debt && (P.debt.n || P.debt > 0 || (P.debt.length || 0) > 0)), 수배중: P => !!(P.wanted && (P.wanted === true || P.wanted > 0 || P.wanted.lv > 0 || P.wanted.until >= P.year)), 마기낌: P => !!(P.mad && P.mad.lv >= 1), 새신랑신부: P => P.married > 1000 && P.year - P.married <= 1 && well(P.spouse), 아이가짐: P => !!P.preg, 회임: P => !!P.preg && P.sex === 'f',
  이겨본몸: P => (P.wins || 0) >= 5 && (P.wins || 0) >= (P.fights || 0) * 0.7, 져본몸: P => (P.fights || 0) - (P.wins || 0) >= 4, 옛상처: P => (P.wounds || []).length > 0, 영약있음: P => (P.pills || []).length > 0, 비급있음: P => (P.books || []).length > 0, 좋은병기: P => (P.weapon || 0) >= 2 || !!(P.blade && P.blade.name),
  의술앎: P => Math.max((P.skill && P.skill.doctor) || 0, (P.skill && P.skill.herb) || 0) >= 100 || C.나의술(P), 글앎: P => !C.나까막눈(P) && (C.나글눈(P) || safe(() => I().baseOf(P, '학식'), 0) >= 55), 경공앎: P => (P.arts || []).some(a => !a.lock && a.def && /^(경공|신법|보법)$/.test(a.def.k)),
});
// 조건 하나. !는 아닐 때, A/B는 어느 하나, 돈:30은 그만큼 가졌을 때, 나이:15-30, 경지:3-, 지방:강남/하남, 바이옴:사막/초원, 편:정/사/마/없음, 고장:쇠_고장, 크기:큰_도시/도시, 속성:나루/장터, 동네:빈촌/부촌, 하는일:수련/평소
const MIX = /\/[가-힣]+:/;
T.known = t => { t = t.replace(/^!/, ''); if (MIX.test(t)) return t.split('/').every(T.known); return /^(돈|나이|경지|지방|바이옴|편|고장|크기|속성|동네|하는일|결|특|병기|직업|지님|다친곳):./.test(t) || !t.includes(':') && t.split('/').every(k => !!C[k]); };
T.is = (P, t, n) => {
  if (t[0] === '!') return !T.is(P, t.slice(1), n);
  if (MIX.test(t)) return t.split('/').some(k => T.is(P, k, n)); // 「나손재주꾼/직업:장인」처럼 섞어 쓴 것. 뒤쪽 낱말에 콜론이 있으면 하나씩 본다
  const m = t.match(/^(돈|나이|경지|지방|바이옴|편|고장|크기|속성|동네|하는일|결|특|병기|직업|지님|다친곳):(.+)$/);
  if (m) { if (/^(돈|나이|경지)$/.test(m[1])) { const v = m[1] === '돈' ? P.wealth || 0 : m[1] === '나이' ? P.age : P.realm || 0, [a, b] = m[2].split('-'); return v >= +a && (b === undefined ? m[1] === '돈' || v === +a : b === '' || v <= +b); }
    if (m[1] === '특') { const s = names(P); return m[2].split('/').some(x => s.has(x.replace(/_/g, ' '))); }
    if (m[1] === '병기') return m[2].split('/').includes(T.arm(P)); if (m[1] === '직업') return m[2].split('/').some(x => JOB[x] && P.career === JOB[x]);
    if (m[1] === '지님') return m[2].split('/').some(x => ((P.bag && P.bag.items) || []).some(b => (b.tags || []).includes(x) || (b.n || '').includes(x))); if (m[1] === '다친곳') return (P.wounds || []).some(x => m[2].split('/').some(y => (x.part || '').includes(y)));
    if (/^(편|고장|크기|속성|동네)$/.test(m[1])) { const w = [].concat(T.where(P)[m[1]] || []); return m[2].split('/').some(x => w.includes(x.replace(/_/g, ' '))); }
    const w = T.where(P), v = m[1] === '지방' ? w.지방 : m[1] === '바이옴' ? w.바이옴 : m[1] === '하는일' ? T.doing(P) : n && L.PS ? L.PS.base(n) : ''; return m[2].split('/').includes(v) || m[1] === '바이옴' && m[2].split('/').includes(w.바이옴밑); }
  if (t.includes('/')) return t.split('/').some(k => T.is(P, k, n));
  if (!C[t]) throw Error('모르는 처지: ' + t);
  return !!C[t](P, n);
};
T.ok = (P, l, n) => [].concat(l || []).every(t => T.is(P, t, n));
T.hash = hash;
})(typeof window !== 'undefined' ? window : globalThis);
