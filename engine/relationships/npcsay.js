// 주연이 아닌 사람들의 평소 말(docs/design/story/npc-voice.md). 글은 data/say/*.js(G.NPC_SAY), 성격은 engine/relationships/persona.js.
// 하는 일 셋: 그 사람의 성격·사이·나이·하는 일·지금 형편에 맞는 토막을 고른다 / 한 생에 한 번 나온 토막은 다시 내지 않는다 / 맞는 것이 없으면 null을 준다(말하지 않는다).
// 주사위는 생의 난수(P.R)를 쓰지 않는다. 말이 늘어도 그 생에서 벌어지는 일은 달라지지 않는다.
(function (G) {
'use strict';
const L = G.LIFE, PS = L.PS, NV = L.NV = {}, I = () => L._in, SP = () => L.SP;
const has = (n, ...l) => (n.rels || []).some(r => l.includes(r));

// ---------- 글 읽기 ----------
// @ 결:다정 사이:벗/동료 버릇:값 눈:시샘 일:의원 자리:마주침 말:요     다음 @까지의 토막에 두루 걸리는 갈래. /는 또는
// [조건 조건 !조건] 몸짓 :: 대사                                    한 줄이 한 토막. 조건과 몸짓은 없어도 된다. 몸짓은 「누가 …」에 이어지는 말
// @ 줄거리:당나귀 결:수다 사이:벗/동료                               한 사람에게 여러 해에 걸쳐 차례로 일어나는 일. 적힌 차례대로 한 해 넘어 하나씩
// 말: 그 적힌 그대로(누구에게든) · 없음 해체로 적어 그 사이의 말씨로 바꾼다 · 요 높이는 사이에만 그대로 · 라 해라체로 적었다(하게체로만 바꾼다)
let UNITS = null, SAGA = null;
NV.parse = () => {
  if (UNITS) return UNITS; UNITS = []; SAGA = {};
  for (const src of G.NPC_SAY || []) {
    let h = {}; const plain = src.startsWith('\n// 담담');
    for (const raw of src.split('\n')) {
      const l = raw.trim(); if (!l || l.startsWith('//')) continue;
      if (l[0] === '@') { h = {}; for (const w of l.slice(1).trim().split(/\s+/)) { const i = w.indexOf(':'); if (i < 0) throw Error('말의 머리: ' + l); const k = w.slice(0, i); h[k] = k === '말' || k === '줄거리' ? w.slice(i + 1) : w.slice(i + 1).split('/'); } if (h.줄거리) SAGA[h.줄거리] = { id: h.줄거리, h, l: [] }; continue; }
      let t = l, c = []; const m = t.match(/^\[([^\]]+)\]\s*/); if (m) { c = m[1].split(/\s+/); t = t.slice(m[0].length); }
      const i = t.indexOf('::'), u = { h, c, dir: i >= 0 ? t.slice(0, i).trim() : '', t: (i >= 0 ? t.slice(i + 2) : t).trim() }; u.id = PS.hash(u.t + u.dir).toString(36); if (plain) u.p = 1;
      if (h.줄거리) SAGA[h.줄거리].l.push(u); else UNITS.push(u);
    }
  }
  return UNITS;
};
NV.saga = () => (NV.parse(), SAGA);

// ---------- 처지 ----------
const SAI = [['원수', '원수', '숙적'], ['짝', '배우자'], ['연인', '정인', '혼약', '마음에 둔 사람'], ['사부', '스승', '사부'], ['제자', '제자'], ['수하', '수하'], ['부모', '아버지', '어머니', '의부', '의모'], ['조부모', '조부모'], ['자식', '자식', '손주'], ['형제', '형제자매'],
  ['윗동문', '사형', '사저'], ['아랫동문', '사제', '사매'], ['벗', '의형제', '벗'], ['맞수', '맞수'], ['단골', '단골'], ['어른', '사문 어른', '장인어른', '윗사람'], ['동료', '동료', '같은 패', '동업자', '고참', '동문', '사촌'], ['은인', '은인'], ['지인', '은혜 입은 이', '아는 사람', '친척']];
NV.sai = n => { if (/^(?:외)?할(?:아버지|머니)$/.test(n.role || '')) return '조부모'; const h = SAI.find(([, ...r]) => has(n, ...r)); return h ? h[0] : null; };
const BLOOD = ['짝', '부모', '형제', '자식', '조부모'];
NV.st = P => P.nv || (P.nv = { v: 1, said: {}, old: {}, cast: [], n: {} });
const rnd = P => { const s = NV.st(P); s.k = (s.k || 0) + 1; return PS.hash(`${P.seed || P.name}:${P.year}:${s.k}`, 97) / 4294967296; };
const newsOf = P => (P.log || []).slice(-1).flatMap(c => c.lines || []).map(l => String(l.t || '')).join(' ');
// 사부와 부모는 평생 한 말씨로 나를 「너」라 부른다. 해마다 자네와 너, 해체와 해라체를 오가면 한 사람으로 들리지 않는다
const relOf = (P, n, sai) => { const r = SP().rel(P, n); return ['사부', '부모', '조부모'].includes(sai) && ['hae', 'hage'].includes(r.reg) ? Object.assign({}, r, { reg: 'haera', you: '너' }) : keepReg(n, sai, r); };
// 벗과 짝의 말씨: 하오체에서 놓은 말은 다시 올리지 않고, 해체와 하게체는 처음 것을 지킨다
const keepReg = (n, sai, r) => { if (!['짝', '벗', '동료', '맞수', '형제', '윗동문', '단골'].includes(sai) || !['hae', 'hage', 'hao'].includes(r.reg)) return r;
  const o = n.nvReg; if (o && o[0] === sai && o[1] !== r.reg && !(o[1] === 'hao' && r.reg === 'hae')) return Object.assign({}, r, { reg: o[1], you: o[2] });
  n.nvReg = [sai, r.reg, r.you]; return r; };
function ctx(P, n, o = {}) {
  const sai = NV.sai(n), na = n.age == null ? 30 : n.age, d = na - P.age, sp = n.rpSpar || [0, 0], mo = o.month || P.month || 5, mem = n.mem || [];
  const home = !n.apart && !n.far && (sai === '짝' || BLOOD.includes(sai) && n.home === P.place) && !P.captivity;
  const sameSect = !!(P.member && n.fid != null && n.fid === P.member.fid);
  return { P, n, o, sai, na, d, mo, sp, mem, home, sameSect, bond: n.bond || 0, gap: (P.realm || 0) - (n.realm || 0), 결: PS.base(n), 버릇: PS.habit(n), 눈: PS.eye(P, n), 일: PS.work(n), monk: PS.monk(n), rel: relOf(P, n, sai) };
}
NV.ctx = ctx; NV.rnd = P => rnd(P); NV.test = (c, t) => test(c, t); NV.fits = (c, u, s) => fits(c, u, s); // engine/relationships/npcchat.js가 쓴다
const wed = P => P.spouse && P.spouse.alive !== false;
const COND = NV.COND = {
  데면: c => c.bond >= 0 && c.bond < 25, 가까움: c => c.bond >= 25, 깊음: c => c.bond >= 60, 틀어짐: c => c.bond < 0,
  식구: c => BLOOD.includes(c.sai), 강함: c => c.gap >= 1, 약함: c => c.gap <= -1, 비등: c => c.gap === 0, 무인: c => (c.n.realm || 0) >= 1, 나무인: c => (c.P.realm || 0) >= 1,
  윗분: c => ['사부', '부모', '조부모', '어른'].includes(c.sai),
  손위: c => c.d >= 4, 손아래: c => c.d <= -4, 또래: c => Math.abs(c.d) <= 8, 늙음: c => c.na >= 55, 젊음: c => c.na < 35, 그남: c => c.n.sex !== 'f', 그여: c => c.n.sex === 'f', 남: c => c.P.sex !== 'f', 여: c => c.P.sex === 'f',
  다침: c => (c.P.hurt || 0) >= 1, 크게다침: c => (c.P.hurt || 0) >= 2, 그다침: c => (c.n.hurt || 0) >= 1, 전쟁: c => !!(c.P.chain && c.P.chain.id === 'war'), 유부: c => !!wed(c.P), 홀몸: c => !wed(c.P), 그유부: c => c.n === c.P.spouse || !!c.n.spouse || has(c.n, '아버지', '어머니'),
  자식: c => (c.P.bonds || []).some(b => b.alive !== false && has(b, '자식')), 부자: c => (c.P.wealth || 0) >= 300, 가난: c => (c.P.wealth || 0) < 10, 이름남: c => I().stageOf(c.P.fame || 0) >= 2, 악명: c => (c.P.infamy || 0) > (c.P.fame || 0) && I().stageOf(c.P.infamy || 0) >= 1, 문파: c => !!c.P.member, 떠돎: c => !c.P.member && !c.P.force, 문주: c => !!c.P.force,
  같은문파: c => c.sameSect, 한집: c => c.home, 출가: c => c.monk, 속인: c => !c.monk, 오래: c => c.n.since != null && c.P.year - c.n.since >= 12, 새사이: c => c.n.since == null || c.P.year - c.n.since <= 4,
  내가이김: c => c.sp[0] > c.sp[1], 내가짐: c => c.sp[1] > c.sp[0], 겨뤘음: c => c.sp[0] + c.sp[1] > 0, 봄: c => c.mo >= 3 && c.mo <= 5, 여름: c => c.mo >= 6 && c.mo <= 8, 가을: c => c.mo >= 9 && c.mo <= 11, 겨울: c => c.mo === 12 || c.mo <= 2,
  도와줌: c => c.mem.some(e => e.k === 'helped'), 선물함: c => c.mem.some(e => e.k === 'gift'), 다툼: c => c.mem.some(e => e.k === 'quarrel' && c.P.year - e.y <= 4), 거절함: c => c.mem.some(e => e.k === 'refused' && c.P.year - e.y <= 3), 함께함: c => c.mem.some(e => e.k === 'together'), 속말: c => c.mem.some(e => e.k === 'confide'), 술친구: c => c.mem.some(e => e.k === 'drink'), 빚줌: c => (c.n.debt || 0) > 0,
};
// 지금 형편(data/say/now.js 「자리:처지」)
const recentD = (P, n) => (P.bonds || []).some(b => b !== n && b.alive === false && b.name && b.died != null && P.year - b.died <= 1 && ['사부', '부모', '형제', '짝', '자식'].includes(NV.sai(b)));
const inn = P => (P.v2 && P.v2.inn) || {}, vil = P => (P.v2 && P.v2.vil) || {}, tr = (c, re) => !!(c.n.trouble && c.P.year - c.n.trouble.y <= 1 && re.test(c.n.trouble.k || ''));
Object.assign(COND, {
  상중: c => recentD(c.P, c.n), 새집: c => { const l = vil(c.P).left; return !!l && c.P.year - l.y <= 1 && !c.home && c.n.folk !== '말' && c.n.home === c.P.place && !BLOOD.includes(c.sai) || !!vil(c.P).moved && c.home && c.P.year - vil(c.P).moved <= 1; },
  갇혔다나옴: c => c.P.year - (inn(c.P).outY == null ? -9 : inn(c.P).outY) <= 1, 그빚: c => tr(c, /빚/), 그쫓김: c => tr(c, /원수/), 그누명: c => tr(c, /누명/), 그쫓겨날: c => tr(c, /쫓겨날/), 그납치: c => tr(c, /납치/),
  그새혼인: c => c.n.married > 1000 && c.P.year - c.n.married <= 1 && !BLOOD.includes(c.sai),
});
for (const k of ['다정', '느긋', '여림', '수다', '짓궂', '당차', '고집', '의리', '뚝뚝', '냉', '셈', '허영']) COND[k] = c => c.결 === k; // [다정]처럼 결 이름도 조건으로 쓴다
const KIND = u => u.c.some(x => /^(?:다정|느긋|여림|수다|짓궂|당차|고집|의리|뚝뚝|냉|셈|허영)$/.test(x));
function test(c, t) {
  let neg = false; if (t[0] === '!') { neg = true; t = t.slice(1); }
  { const a = t.match(/^뒤:([^/]+)(?:\/(.+))?$/); if (a) { const r = NV.after(c, a[1], a[2]); return neg ? !r : r; } } // 지난 대화의 뒷이야기(engine/relationships/npcchat.js)
  { const a = t.match(/^난:(.+)$/); if (a) { const w = c.P.v2 && c.P.v2.town && c.P.v2.town.cur, r = !!w && !w.res && w.at === c.P.place && a[1].split('/').includes(w.k) && !(L.indoors && L.indoors(c.P)); return neg ? !r : r; } } // 고을의 사정(v2/engine/world/townyear.js)
  const m = t.match(/^(나이|그나이|경지|해):(\d+)(?:-(\d+))?$/); let r;
  if (m) { const v = m[1] === '나이' ? c.P.age : m[1] === '그나이' ? c.na : m[1] === '경지' ? c.P.realm || 0 : c.P.year; r = v >= +m[2] && v <= (m[3] ? +m[3] : 999); }
  else { if (!COND[t]) throw Error('말의 조건: ' + t); r = COND[t](c); }
  return neg ? !r : !!r;
}
// 조건을 적지 않아도 늘 지키는 것: 술과 고기는 어른의 속인만, 무공 이야기는 둘 다 무공을 아는 사이에서만, 철은 철대로
const DRINK = /술(?![사수래법])|안주|해장|고기|마누라|장가|시집|혼례|처가/, MARTIAL = /비무|초식|내공|검기|경지|대련|목검/, COLD = /함박눈|눈발|눈이 (?:내리|쌓|녹)|고드름|얼음|동짓|화롯불/, HOT = /매미|모내기|장맛비|땡볕|더위|수박|모기/;
const liveB = (P, ...l) => (P.bonds || []).some(b => b.alive !== false && has(b, ...l)), anyB = (P, ...l) => (P.bonds || []).some(b => has(b, ...l));
// 말 속의 사람이 살아 있어야 한다: 동문이 말하는 사부, 형제가 말하는 부모
NV.about = (c, t) => !(/사부님/.test(t) && /^(?:윗동문|아랫동문|동문|동료|벗|맞수)$/.test(c.sai) && !(liveB(c.P, '사부', '스승') || c.P.member && !anyB(c.P, '사부', '스승')))
  && !(c.sai === '형제' && (/부모님|두 분/.test(t) && !liveB(c.P, '아버지', '어머니') || /아버지/.test(t) && !liveB(c.P, '아버지') || /어머니/.test(t) && !liveB(c.P, '어머니')));
NV.guard = (c, t) => NV.about(c, t) && !(DRINK.test(t) && (c.P.age < 16 || c.na < 16 || c.monk || c.sameSect && PS.monk(Object.assign({ role: '제자' }, { fid: c.P.member.fid, rels: [] })) && /술|안주|고기/.test(t))) && !(MARTIAL.test(t) && !((c.P.realm || 0) >= 1 && (c.n.realm || 0) >= 1)) && !(/업어 줘/.test(t) && c.na >= c.P.age) /* 손위가 어린 동생에게 업어 달라지 않는다 */ && !(/있는 쪽에/.test(t) && c.n.home === c.P.place) /* 한 고을에 살면 그쪽 소식이라 하지 않는다 */ && !(COLD.test(t) && c.mo > 2 && c.mo < 11) && !(HOT.test(t) && (c.mo < 5 || c.mo > 9));
const POL = r => r === 'haeyo' || r === 'hapsyo';
function fits(c, u, slot) {
  const h = u.h; if (slot && !(h.자리 || ['마주침']).includes(slot)) return false;
  if (h.결 && !h.결.includes(c.결) || h.버릇 && (!h.버릇.includes(c.버릇) || !h.결 && (c.결 === '뚝뚝' || c.결 === '냉')) || h.눈 && !h.눈.includes(c.눈) || h.일 && !h.일.includes(c.일)) return false;
  if (h.사이 ? !h.사이.includes(c.sai) : c.sai === '원수' && !/^옛_/.test(slot || '')) return false;
  if (!h.사이 && (slot === '상' && BLOOD.includes(c.sai) || slot === '혼인' && (c.sai === '짝' || c.sai === '연인'))) return false; // 같이 상을 당한 식구, 혼인한 당사자는 남의 인사를 하지 않는다
  if (!h.사이 && BLOOD.includes(c.sai) && /우리 (할머니|할아버지|어머니|아버지|집)/.test(u.t)) return false; // 한집 식구가 「우리 할머니」 「우리 집」을 남의 집처럼 이르지 않는다
  if (h.말 === '그' ? false : h.말 === '요' ? !POL(c.rel.reg) : h.말 === '라' ? !['haera', 'hage', 'hae'].includes(c.rel.reg) : false) return false;
  const kid = c.na < 13 && !['사부', '부모', '조부모', '어른', '짝'].includes(c.sai); if (kid !== !!(h.나이대 && h.나이대.includes('아이'))) return false; // 아이는 아이의 말만 한다
  return u.c.every(t => test(c, t)) && NV.guard(c, u.dir + ' ' + u.t);
}
const weigh = u => (KIND(u) ? 6 : 1) * (u.h.결 ? 2.5 : 1) * (u.h.사이 ? 3.4 : 1) * (u.h.버릇 ? 1.6 : 1) * (u.h.눈 ? 2 : 1) * (u.h.일 ? 1.5 : 1) * (1 + 0.7 * u.c.filter(x => x[0] !== '!').length);

// ---------- 말씨 ----------
const bat = w => { const k = String(w).charCodeAt(String(w).length - 1) - 0xac00; return k >= 0 && k < 11172 && k % 28 > 0; }, josa = (w, p) => (p === '이랑' ? w + (bat(w) ? '이랑' : '랑') : I().J(w, p)), NEO = { 는: '너는', 가: '네가', 를: '너를', 의: '네', 한테: '너한테', 도: '너도', 랑: '너랑', 만: '너만', 보다: '너보다', 처럼: '너처럼' };
const JP = { 는: '은는', 가: '이가', 를: '을를', 랑: '이랑' };
function call(c) { const cm = L.BE && L.BE.callMe ? L.BE.callMe(c.P, c.n) : null; if (cm && !/^(?:야|어이|이봐)$/.test(cm) && !(c.sai === '사부' && /얘야|녀석/.test(cm) && c.P.age >= 25)) return cm; if (POL(c.rel.reg) || c.rel.kind === 'sibY') return SP().addr(c.P, c.n); const nm = String(c.P.dharma || c.P.name || ''), g = !c.P.dharma && nm.length >= 3 ? nm.slice(-2) : nm; return josa(g, '아야'); }
function you(c) { const r = c.rel; if (r.kind === 'spouseF' || r.kind === 'loverF' || r.kind === 'spouseM') return '당신'; if (r.reg === 'hage') return '자네'; if (r.reg === 'hao') return r.you && r.you !== '너' ? r.you : '그쪽'; if (POL(r.reg)) return SP().addr(c.P, c.n); return null; }
NV.fill = (c, t) => t.replace(/\{너\} (?!어떤|있는|같은|혼자|나한테|요즘|우는|되게|때렸|취해|맞수라|볼 |말 많|말 듣|없|닮|보|오|올|있|만나|때문|말고|찾|죽|기다|울|놀|준|좋|괴|나은|들어온|넘어|모시|이기|안 |주|는)/g, '{너:의} ').replace(/\{너(?::(.+?))?\}/g, (m, p) => { const y = you(c); if (!y) return p ? NEO[p] || '너' + (p === '이야' ? '야' : p === '이라고' ? '라고' : p === '이다' ? '다' : p) : '너'; if (!p) return y; if (p === '의') return POL(c.rel.reg) && !/당신/.test(y) ? y + ' ' : y; return JP[p] ? josa(y, JP[p]) : y + p; })
  .replace(/\{부름(?::(.+?))?\}/g, (m, p) => { const w = call(c); return p ? (JP[p] ? josa(w, JP[p]) : w + p) : w; }).replace(/\{나\}/g, () => c.P.dharma || c.P.name).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (c.P.sex === 'f' ? b : a)).replace(/  +/g, ' ');
NV.speak = (c, u) => { // 그 사이의 말씨로 바꾸지 못하는 토막은 null
  const r = c.rel, t = NV.fill(c, u.t); if (u.h.말) return t;
  return L.NR.fit(t, r.reg, { you: r.you, humble: r.humble, hon: r.hon, addr: SP().addr(c.P, c.n), proud: !r.humble, keepPolite: r.reg === 'hao' });
};

// ---------- 고르기 ----------
const alive = (P, n) => n && n.alive !== false && !n.gone && !n.missing && !n.captive && !n.beast && !n.storyOnly && !n.parted && n.name && (n.age == null || n.age >= 5) && (!L.V3 || !L.V3.castWhy(P, n));
// 이름난 주연은 제 대사 파일(LEAD_SAY)이 말한다. 여기 있는 말은 쓰지 않는다
NV.lead = n => !!(n && n.v2id && ((G.LEAD_SAY || {})[n.v2id] || ((G.V2_LEADS || {})[n.v2id] || (G.V2_LEADS || {})[n.name] || {}).tier === '주연' || (G.LEAD_EV || {})[n.v2id]));
const pickW = (P, l, w) => { const ws = l.map(w), t = ws.reduce((a, b) => a + b, 0); let x = rnd(P) * t; for (let i = 0; i < l.length; i++) { x -= ws[i]; if (x <= 0) return l[i]; } return l[l.length - 1]; };
NV.pick = function (P, n, slot, o = {}) {
  if (!P || !n || typeof n !== 'object' || !alive(P, n) || NV.lead(n) || P.age < 5 || !NV.sai(n) && !/^옛_/.test(slot)) return null;
  const s = NV.st(P), c = ctx(P, n, o); let u = null; if (slot === '오랜만' && c.home || slot === '비무청' && ((P.hurt || 0) >= 1 || (n.hurt || 0) >= 1)) return null;
  if (slot === '마주침' && !o.noSaga) u = saga(P, n, c);
  let t = u && NV.speak(c, u);
  if (!u) { const l = NV.parse().filter(u => !s.said[u.id] && fits(c, u, slot)); const calm = slot === '마주침' && (n.nvN || 0) % 3 === 2, w = u => weigh(u) * (calm && u.p ? 6 : 1); /* 세 번에 한 번은 웃기지 않는 말(data/say/plain.js)이 먼저다 */ while (l.length && t == null) { u = pickW(P, l, w); t = NV.speak(c, u); if (t == null) l.splice(l.indexOf(u), 1); } }
  if (!u || t == null) return null;
  s.said[u.id] = 1; n.nvN = (n.nvN || 0) + 1; n.nvY = P.year;
  return { c, u, dir: NV.fill(c, u.dir).trim(), t };
};
// 여러 해에 걸친 제 일. 한 사람에 하나, 한 생에서 두 사람이 같은 일을 겪지 않는다
function saga(P, n, c) {
  if (c.na < 13 || BLOOD.includes(c.sai) || c.bond < 5) return null;
  const s = NV.st(P), T = NV.saga(), ok = (S, u) => fits(c, Object.assign({}, u, { h: Object.assign({ 자리: ['마주침'] }, S.h) }), '마주침');
  if (n.saga2 === undefined) { const used = s.saga || (s.saga = {}), l = Object.values(T).filter(S => !used[S.id] && S.l.length && ok(S, S.l[0])); if (!l.length) return null; const S = l[Math.floor(rnd(P) * l.length)]; n.saga2 = { id: S.id, k: 0, y: -99 }; used[S.id] = 1; }
  const g = n.saga2, S = g && T[g.id]; if (!S || g.k >= S.l.length || P.year - g.y < 1 || rnd(P) > 0.45) return null;
  const u = S.l[g.k]; if (!ok(S, u) || NV.speak(c, u) == null) return null;
  g.k++; g.y = P.year; return u;
}
const GEST = {
  다정: ['내 소매에 붙은 실밥을 떼어 주며 말했다', '걱정스러운 얼굴로 나를 살폈다', '김이 나는 그릇을 내 앞에 밀어 놓았다', '제 겉옷을 벗어 내 어깨에 걸쳤다', '내 얼굴을 들여다보다 말했다', '손을 잡고 놓지 않았다'],
  느긋: ['그늘에 앉은 채 손만 들었다', '하품을 길게 하고 나서 말했다', '하늘을 한참 올려다보았다', '신발을 벗어 돌을 털며 말했다', '볕 드는 쪽으로 자리를 옮겨 앉았다', '턱을 긁으며 웃었다'],
  여림: ['소매 끝을 만지작거렸다', '눈을 마주치지 못하고 말했다', '말을 꺼냈다가 삼키고 다시 꺼냈다', '귀 끝까지 붉어졌다', '문 뒤에서 고개만 내밀었다', '목소리가 자꾸 기어들어 갔다'],
  수다: ['멀리서부터 손을 흔들며 뛰어왔다', '숨도 고르지 않고 말을 쏟아 냈다', '손짓 발짓을 섞어 떠들었다', '제 말에 제가 먼저 웃었다', '내 옆에 바짝 붙어 앉았다', '묻지도 않았는데 말을 꺼냈다'],
  짓궂: ['입꼬리를 올리고 다가왔다', '뒤에서 내 눈을 가렸다가 놓았다', '웃음을 참느라 볼이 부풀었다', '심각한 얼굴을 꾸며 냈다', '내 걸음을 흉내 내며 따라왔다', '한쪽 눈을 찡긋했다'],
  당차: ['성큼성큼 걸어와 앞을 막았다', '상을 손바닥으로 쳤다', '소매를 걷어붙이며 말했다', '내 등을 철썩 때렸다', '허리에 손을 얹고 섰다', '말보다 먼저 웃음을 터뜨렸다'],
  고집: ['팔짱을 끼고 고개를 저었다', '벌써 세 번째 같은 자리를 고치고 있었다', '들은 척도 않고 하던 일을 마저 했다', '바닥에 금을 그어 가며 따졌다', '턱을 내밀고 말했다', '누가 뭐라지도 않았는데 언성을 높였다'],
  의리: ['주먹으로 제 가슴을 쳤다', '자리에서 벌떡 일어났다', '내 어깨를 움켜쥐었다', '목에 핏대를 세웠다', '남의 일로 벌써 얼굴이 벌겠다', '내 짐을 말도 없이 받아 들었다'],
  뚝뚝: ['턱으로 자리를 가리켰다', '하던 일에서 눈을 떼지 않았다', '한참 만에 입을 열었다', '무언가를 툭 던져 주었다', '고개만 끄덕이다가 말했다', '돌아서다 말고 멈췄다'],
  냉: ['나를 위에서 아래로 한 번 훑었다', '젖은 데 없는 소매를 다시 털었다', '눈썹 하나 까딱하지 않았다', '줄이 안 맞는 찻잔을 바로 놓았다', '내 말이 끝나기를 기다렸다가 말했다', '창밖을 보며 말했다'],
  셈: ['손가락을 꼽아 보고 말했다', '장부를 덮으며 말했다', '내 짐을 눈으로 달아 보았다', '주머니를 여민 뒤에 말했다', '주위를 살피고 목소리를 낮췄다', '그릇에 남은 것까지 닦아 먹고 말했다'],
  허영: ['새 옷자락이 보이게 돌아섰다', '헛기침을 두 번 하고 말했다', '머리를 매만지며 말했다', '들으라는 듯 목소리를 높였다', '빌린 부채를 활짝 폈다', '누가 보는지 둘러보고 말했다'],
};
const FAR = ['인편에 말을 전해 왔다', '짧은 서신을 보내왔다', '지나는 장사꾼 편에 말을 실어 보냈다', '삐뚤빼뚤한 글씨로 몇 줄을 적어 보냈다', '심부름꾼을 보내 말을 전했다'];
const label = NV.label = (P, n) => { const f = (n.rels || []).find(r => ['아버지', '어머니', '의부', '의모'].includes(r)); if (f) return f; if (NV.sai(n) === '조부모') return n.role; if (has(n, '형제자매')) { const o = (n.age || 0) > P.age; return `${n.sex === 'f' ? (o ? (P.sex === 'f' ? '언니' : '누나') : '누이동생') : o ? (P.sex === 'f' ? '오라비' : '형') : '아우'} ${n.name}`; } if (has(n, '배우자')) return n.name; const r = L.ORG && L.ORG.relWord ? L.ORG.relWord(P, n) : ''; return r && !/사람|이$|제안|단골/.test(r) && r !== n.name && !n.name.includes(r) ? `${r} ${n.name}` : n.name; };
const ROUGH = /^(?:내 등을 철썩|뒤에서 내 눈을|상을 손바닥으로|내 어깨를 움켜|나를 위에서 아래로)/;
const gest = (P, c, far) => { const s = NV.st(P), l = far ? FAR : c.na < 13 ? ['쪼르르 달려왔다', '내 옷자락을 잡아당겼다', '콧물을 훔치며 말했다', '돌멩이를 차며 말했다'] : GEST[c.결].filter(x => !(POL(c.rel.reg) && c.sai !== '짝' && c.sai !== '연인' && ROUGH.test(x))), k = far ? 'far' : c.na < 13 ? 'kid' : c.결, i = s.n[k] = ((s.n[k] == null ? Math.floor(rnd(P) * l.length) : s.n[k]) + 1) % l.length; return l[i]; };
const quote = (c, t) => `<i class="say-by" data-by="${c.n.name}"></i>"${SP().MARK || ''}${t}"`;
NV.frame = (P, r, far, bare) => { const d = r.dir || gest(P, r.c, far); return `${josa(bare ? r.c.n.name : label(P, r.c.n), /^(목소리가|웃음을 참느라|남의 일로)/.test(d) ? '은는' : '이가')} ${d}${/[.?!…]$/.test(d) ? '' : '.'} ${quote(r.c, r.t)}`; };
NV.line = (P, n, slot, o) => { const r = NV.pick(P, n, slot, o); return r ? NV.frame(P, r, slot === '전갈', o && o.bare) : ''; };
NV.word = (P, n, slot, o) => { const r = NV.pick(P, n, slot, o); return r ? `"${SP().MARK || ''}${r.t}"` : ''; };
// 짝 대사가 있던 자리(engine/relationships/rapport.js): 성격에 맞는 말이 있으면 그것을, 없으면 원래 짝을
NV.or = (P, n, slot, old) => NV.word(P, n, slot) || old();
NV.greet = (P, n) => NV.line(P, n, '찾아감', { bare: true }); // 앞 문장이 이미 「벗 아무개를 찾아갔다」이니 이름만 부른다

// ---------- 한 해 ----------
const W = { 사부: 9, 짝: 9, 윗동문: 8, 아랫동문: 8, 벗: 9, 연인: 8, 부모: 7, 조부모: 4, 형제: 7, 맞수: 7, 자식: 7, 제자: 7, 수하: 5, 동료: 5, 단골: 5, 어른: 3, 은인: 3 };
const score = n => (W[NV.sai(n)] || 1) + Math.max(-3, Math.min(6, (n.bond || 0) / 20)) + (n.nvN || 0) * 0.5;
const away = (P, n) => { if (!P.v2 || !L.GO || !L.GO.where || P.member && P.member.fid === n.fid && L.gateIn && L.gateIn(P)) return false; const w = L.GO.where(P, n); return !!w && w !== P.place; }; // 내가 먼 고을에 가 있으면 고향의 식구가 눈앞에 나타나지 않는다
const near = (P, n) => !away(P, n) && (!L.CONT || L.CONT.contact(P, n) === 'visit') && !(L.REACH && L.REACH.shutN(P, n) && !(P.member && P.member.fid === n.fid)); // 산문 안에 있는 어린 제자는 나를 찾아오지 못한다
NV.near = near; NV.ok = (P, n) => ok(P, n);
const letter = (P, n) => L.CONT && L.CONT.contact(P, n) === 'letter';
const ok = (P, n) => alive(P, n) && !n.soldMe && !NV.lead(n) && NV.sai(n) && NV.sai(n) !== '원수' && (NV.sai(n) !== '지인' || (n.bond || 0) >= 25) && !(n.cut && n.cut.m === 'hostile') && (n.bond || 0) > -25;
NV.cast = function (P) { // 자주 보는 사람들. 한번 들면 떠나거나 죽을 때까지 남아 말이 몇 사람에게 모인다
  const s = NV.st(P), by = new Map((P.bonds || []).map(b => [b.id, b])); let l = s.cast.map(id => by.get(id)).filter(n => n && ok(P, n) && (near(P, n) || letter(P, n) && P.year - (n.nvY || 0) < 6));
  const more = (P.bonds || []).filter(n => !l.includes(n) && ok(P, n) && near(P, n)).sort((a, b) => score(b) - score(a));
  while (l.length < 5 && more.length && score(more[0]) >= 3) l.push(more.shift());
  if (more.length && l.length >= 5) { const low = l.reduce((a, b) => score(a) < score(b) ? a : b); if (score(more[0]) > score(low) + 3) l[l.indexOf(low)] = more[0]; } // 새로 생긴 짝·사부가 밀려나지 않게
  s.cast = l.map(n => n.id); return l;
};
const snap = P => ({ r: P.realm || 0, ep: P.epithet || '', wed: P.married || 0, dead: (P.bonds || []).filter(b => b.alive === false && BLOOD.concat('사부', '벗').includes(NV.sai(b))).length });
// 해마다의 한마디에 다는 표시. 화면은 이 줄을 고른 일의 결과 창에 섞지 않고 지난 몇 달 요약의 「말」 칸에 모은다(ui/core.js, v2/index.html stretchDigest0)
const YR = NV.YR = '<i class="nv-yr"></i>';
NV.year = function (P) {
  if (!P.alive || P.age < 6 || P.captivity || P.jail || P.plan === '폐관' || P.closed) return;
  const s = NV.st(P); if (s.y === P.year) return; s.y = P.year;
  for (const b of P.bonds || []) PS.fill(b); // 예전 저장에서 비어 있던 사람
  const was = s.snap, now = s.snap = snap(P), l = NV.cast(P); if (!l.length) return;
  // 올해 말할 거리: 지난해와 달라진 일이 먼저
  const occ = []; if (was) { if (now.dead > was.dead) occ.push('상'); if (now.r > was.r) occ.push('승급'); if (now.ep && now.ep !== was.ep) occ.push('별호'); if (now.wed && now.wed !== was.wed) occ.push('혼인'); }
  if (P.hurt) occ.unshift('다침'); const nw = newsOf(P); if (/흉년|가뭄|굶어 죽/.test(nw) && rnd(P) < 0.5) occ.push('흉년');
  if (P.chain && P.chain.id === 'war' && rnd(P) < 0.6) occ.push('전쟁'); if (rnd(P) < 0.16 && (P.hurt || 0) < 2 && !occ.includes('상')) occ.push('명절'); // 크게 다쳐 누웠거나 상을 치른 해에 세배·떡 이야기를 꺼내지 않는다(2026-12-26 QA: 산채가 불탄 정월에 세배 자랑)
  const max = P.v2 && L.DIR && L.DIR.talks ? Math.max(L.DIR.talks(P), occ.length ? 1 : 0) : P.age < 10 ? 1 : P.age < 15 ? 2 : 4, turn = l.slice().sort((a, b) => (a.nvY || 0) - (b.nvY || 0) || rnd(P) - 0.5), mos = []; let k = 0;
  for (const n of turn) {
    if (k >= max) break;
    const far = !near(P, n); if (far && rnd(P) > 0.35) continue;
    let mo = Math.min(12, Math.max(P.month || 1, 1) + 1 + Math.floor(rnd(P) * Math.max(1, 12 - (P.month || 1)))); if (mos.includes(mo)) mo = mos.includes(mo - 1) ? mo : Math.max(P.month || 1, mo - 1);
    let t = '', slot = far ? '전갈' : occ[0]; const gap = P.year - Math.max(n.lastPhysical || 0, n.nvY || 0, n.since || 0);
    if (slot === '명절') mo = Math.max(P.month || 1, [1, 5, 8][Math.floor(rnd(P) * 3)]);
    if (slot) { t = NV.line(P, n, slot, { month: mo }); if (t && !far) occ.shift(); }
    if (!t && !far && s.now !== P.year && rnd(P) < 0.75) { t = NV.line(P, n, '처지', { month: mo }); if (t) s.now = P.year; } // 지금 형편이 먼저다
    if (!t && !far && gap >= 3 && !['짝', '부모', '형제', '사부', '윗동문', '아랫동문'].includes(NV.sai(n))) t = NV.line(P, n, '오랜만', { month: mo });
    if (!t && !far) t = NV.line(P, n, '마주침', { month: mo });
    if (!t) continue;
    mos.push(mo); k++; I().say(P, t + YR, 'bond', mo); if (P.v2 && !far && (n.bond || 0) >= 5 && n.bond < 60) n.bond += 3; // 말을 나누는 사이는 조금씩 가까워진다. 장면이 줄어든 만큼 여기서 채운다(2026-12-26)
  }
};
// 사귐이 끊기는 자리·다시 만난 자리의 첫마디(engine/relationships/rapport.js lead)
NV.again = (P, n) => NV.line(P, n, '오랜만');

// ---------- 이미 있던 자리에 끼운다 ----------
{ const y0 = L.RP.year; L.RP.year = function* (P) { try { NV.year(P); } catch (e) { if (NV.strict) throw e; } yield* y0(P); }; } // 말이 잘못돼도 생은 멈추지 않는다
const plain = t => String(t).replace(/<[^>]+>/g, '').replace(/\u2060/g, '');
// 공용 대사: 한 생에 이미 나온 말이면 하지 않는다
function once(P, out) { if (!out || typeof out !== 'string') return out; const s = NV.st(P), q = [...plain(out).matchAll(/"([^"]{5,})"/g)].map(m => PS.hash(m[1]).toString(36)); if (!q.length) return out; if (q.some(k => s.old[k])) return ''; q.forEach(k => { s.old[k] = 1; }); return out; }
NV.once = once;
const wrap = (key, mine) => { const f = L[key]; if (typeof f !== 'function') return; const g = function (P, n, ...a) { const t = P && P.R && n && typeof n === 'object' && !NV.lead(n) && mine ? mine(P, n, ...a) : null; return t || (P && P.R ? once(P, f.call(this, P, n, ...a)) : f.call(this, P, n, ...a)); }; g._sp = 1; L[key] = g; };
wrap('talk', (P, n, k) => k === 'spar' ? NV.word(P, n, '비무앞') : k === 'foe' && has(n, '원수') ? NV.word(P, n, '원수앞') : null);
wrap('talkAfter', (P, n, win, o) => o && o.spar ? NV.word(P, n, win ? '비무짐' : '비무이김') : has(n, '원수') ? NV.word(P, n, win ? '원수짐' : '원수이김') : null);
wrap('lesson', (P, n) => NV.sai(n) === '사부' && rnd(P) < 0.6 ? NV.line(P, n, '가르침') : null);
wrap('friendTalk', (P, n) => NV.line(P, n, '마주침', { bare: 1 })); // 앞 문장에 이미 이름과 사이가 나온다
wrap('bondTalk', (P, n) => (n.bond || 0) > 0 ? NV.line(P, n, '마주침', { bare: 1 }) : null); wrap('anyTalk');

// ---------- 여러 파일에 한 줄로 박혀 있던 말 ----------
// 누가 말해도 같은 문장이던 자리에, 그 사람의 성격에 맞는 말(data/say/old.js)을 끼운다. 새 말이 다 나왔으면 원래 말을 한 번 쓴다
const OLD = [
  ['사과', /^지난번 일은 (?:내가|제가) 잘못했/], ['은혜', /^그때 (?:진 빚|입은 은혜)|^그 일은 한 번으로 갚을|^지난번 (?:것으로는|걸로는) (?:내|제) 마음/], ['연', /^(?:이제 )?빚은 갚(?:은|았).*연은 남/],
  ['말아낌', /^아직은 여기까지만 말하|^조금 더 생각할 시간을 [주달줘]|^그 일은 아직 마음에 남아|^먼저 지난 일부터 짚/], ['털어놓음', /^털어놓고 나니 속이|^다음에 또 이야기|^…들어 줘서 고맙|^…들어 주셔서|^기억해 두겠/],
  ['부탁', /^…식구들을, 부탁/], ['노름빚', /^…죄송합니다\. 말씀드릴 데가|^…미안하다\. 너한테밖에/], ['빚갚음', /^늦어서 미안/], ['꼭갚음', /^이 은혜(?:는)? 꼭 갚/], ['함께', /^그날 (?:같이 애썼던|같이 고생한|함께 애쓴|등을? 맞댔던)/],
  ['작별', /^몸 성히 있어라\. 다시 만나면/], ['갈림길', /^…(?:앞으로도 모시고 다녀도|그래서, 계속 같이)/], ['합격', /^둘이 같이 싸우는데 매번/], ['귀띔', /^(?:손님, |자네, )?단골이(?:니|시니) (?:하는 말|드리는 말씀)/], ['소금값', /^큰손 상인 둘이/],
  ['길', /^답을 재촉하지 마|^무엇을 지키고 싶으신지부터/], ['혼자감', /^괜찮아… 혼자 갈 수 있|혼자 갈 수 있을 것 같아|^걱정할 거 없어\. 이 정도 길은|^다들 바쁜데 나까지/], ['역시', /^역시 너뿐이다/], ['몫', /^몫이 너무 적소|^석 달째 쉬지를|^지난 싸움에서 죽은 애들/],
  ['딴비급', /^사부님 무공은 너무 느립/], ['첫승', /^사부님! 이겼습니다! 가르쳐|^사부님, 제가… 제가 이겼|^보셨습니까, 사부님! 셋째/], ['왜칼', /^사부는 왜 칼을 잡으셨/], ['그초식', /^사부, 방금 그 초식 다시/], ['배움', /^아직 배울 것이 많습니다/],
  ['가르침', /^한 번만 천천히 해 보아라|^숨이 끊기는 곳에서 멈춰|^발을 먼저 놓고 손을 내라|^빠르게 하려 하지 말고 끝까지|^힘을 빼라\. 그 초식은 네가/], ['점검', /^지난번에 일러 준 「[^」]+」의 그 수, 몸에|^지난번에 짚어 준 (?:것은|건) 고쳤/], ['원한', /^나를 모르시겠소\? 그날 일|^나를 모르겠[^"]*그날 일/], ['결의', /^(?:우리|저희) 사이에 벗이라는 말은 좀|^오래 알고 지내며 마음이 쌓였/], ['넋두리', /^지난번엔 내 넋두리|^지난번엔 제 넋두리/], ['합격둘', /^등을 맞대고 원을 그리자/], ['꿈', /^너랑 끝까지 같이 다니는 거|^언젠가 내 이름으로 무관|^늙어서 고향 개울가|^천하제일인 한번 되어/], ['반항', /^(?:어머니|아버지)처럼 살기 싫/],
  ['배운것', /^(?:네가 )?일러 (?:준|주신) 대로 (?:해 보니|하니까) 되|^일러 주신 대로 해 보니 됩/], ['도운사람', /^그때 일은 마음에 두지 마/], ['등돌림', /^그날 일, 나는 (?:잊지 않|안 잊)/], ['할말없음', /^…그때 일은,? 할 말/], ['선물씀', /^지난번에 (?:준|주신) [^,]{1,14}, 아직 잘 쓰고/],
  ['다툰뒤', /^지난번엔 (?:서로|제가) 말이 심했/], ['거절뒤', /^지난번엔 바쁘(?:다|시다)더니/], ['받아줌', /^그날 받아 (?:줘|주셔)서 고마/], ['술값', /^지난번 술값은/], ['그일어때', /^지난번 (?:털어놓은|말씀하신) 그 일은 좀/],
  ['항복', /^목숨을 거두지 않으신다면 평생|^살려 주신 목숨입니다\. 평생/], ['분가', /^우리, 나가서 살까요/], ['문밖', /^약당 어른이 약을 봐|^어른께 운기를 봐 달라/], ['맞수서신', /^올해도 그 (?:다리|산마루|버드나무)/], ['고향길', /요즘 산적들이 그 길목을 막고/], ['돌려받은목숨', /^그날 받은 목숨, 이제/], ['다시해봐', /^방금 그 초식, 다시 해 봐/], ['무슨낯', /^이제 와서 무슨 낯으로/], ['다음에', /^그래, 다음에\.?$/], ['동냥', /^밥을 나눠 준 사람을 배신하면/], ['더더욱', /^그런 길이라면 더더욱/], ['건량', /^산 아래 심부름 갈 때 배/], ['지나칠거야', /^그냥 지나칠 거/], ['윗분소문', /^장로님들 사이가 요즘 좀/], ['헐값', /^이참에 땅을 헐값에/],
  ['진뒤', /^지난번엔 (?:내가|제가) 졌지/], ['빌린돈', /^빌린 돈은… 조금만/], ['곧올', /^너도 곧 올 거다/], ['두령', /^역시 우리 두령이오/], ['혼담물림', /^기다린 사람이 있다고 했어/], ['돌아옴', /^…돌아오마\. 꼭/],
  ['또동행', /^지난번에도 혼자 가셨|^또 혼자 (?:가려고요|갈 생각)|^지난번엔 (?:남아서 문을|집을 지켰|남았지)/],
  ['살아남', /^이 녀석아, 이 녀석아/],
  ['선물', /^이런 걸 (?:왜 들고 (?:왔|와)|다… 앉)/], ['동행', /^이번에도 (?:같이 가|제가 뒤를)|^사부, 이번 길|^어디를 가시든 앞장|^혼자 보내 놓고 밤마다|^형제가 혼자 강호를|^혼자 다니는 꼴을 더는/], ['감쌈', /^괜찮아\. 괜찮으니까 울지 마|^이 정도로 안 죽네\. 엄살/], ['피묻음', /^자네 손에 너무 쉽게 피가/], ['칭찬', /^자네 같은 사람이 있어서 강호가/], ['벤뒤', /^없던 일로 여기라 하지는|^잊으라고는 못 하겠|^잊으시라는 말씀은 못/], ['조급', /^성한 척할 필요 없|^괜찮은 척하지 마\. 오늘은 쉬고|^성한 척하지 않으셔도/],
  ['답장윗', /^잘 지내니 됐다\. 몸 아껴|^네 글씨가 많이 늘었구나|^나는 그럭저럭 지낸다\. 너나/], ['답장아랫', /^보내 주신 글, 몇 번이고|^덕분에 잘 지냅니다\. 한번 찾아|^요즘 배운 것을 적어 올립니다/], ['답장또래', /^그쪽도 무탈하다니|^바쁘다더니 서신은|^여긴 별일 없다\. 너도/],
];
// 성격이 드러날 만큼 긴 말은 아니지만 같은 일이 거듭되면 글자까지 같던 것(내 말, 소문, 한마디 평). 차례로 돌려 쓴다
const MINE = [[/^네가 진 빚이다\.$/, ['네가 진 빚이다.', '지난번에도 이 얘기였다. 이번엔 네 손으로 갚아라.', '돈은 없다. 있어도 노름판에는 안 준다.', '또냐. 문은 열어 두마. 지갑은 닫았다.']], [/^네가 가져라\. 네 칼에 더 맞다\.$/, ['네가 가져라. 네 칼에 더 맞다.', '이건 너한테 가야 제값을 한다. 받아라.']],
  [/^너는 이기려고 쳤고, 저 아이는/, ['너는 이기려고 쳤고, 저 아이는 안 지려고 쳤다.', '마지막에 눈을 감았지. 눈을 뜬 쪽이 이긴 거다.', '진 건 칼이 아니라 숨이다. 밥 먹고 다시 해라.', '잘 졌다. 저번에는 못나게 졌거든.', '두 번째 수까지는 네가 이겼다. 세 번째에 이겼다고 생각한 게 졌다.', '무릎 털어라. 그리고 저 아이에게 물 떠다 줘라.', '울어도 된다. 다만 서서 울어라.', '이긴 까닭을 말해 봐라. 못 하겠으면 아직 네 것이 아니다.', '팔은 됐다. 이제 귀로 들어라. 상대 발소리가 먼저 온다.', '손바닥 보자. 물집이 엉뚱한 데 잡혔구나. 잡는 법부터 다시 하자.']], [/^네가 해라\. 나는 아직 칼이 덜 됐다/, ['네가 해라. 나는 아직 칼이 덜 됐다.', '이번에도 네가 나가라. 나는 뒤에서 보고 배우마.']],
  [/^아직 멀었다\. 그래도 바탕은 있구나/, ['아직 멀었다. 그래도 바탕은 있구나.', '지난번보다 한 걸음 가까이 왔다. 아직 한참 남았고.', '칼은 빨라졌는데 마음이 먼저 뛴다. 그걸 붙잡아라.', '이번에는 내 소매가 조금 베였다. 꿰매 놓아야겠구나.', '오늘 본 것을 잊지 마라. 다음에는 안 봐준다.']], [/몸에 담고 나가겠다는 말이냐/, [null, '또 그 말이냐. 지난번에 들은 답이 오늘의 답이다. 문파의 무공은 문파 밖으로 나가지 않는다.', '내가 살아 있는 동안에는 답이 바뀌지 않는다.']],
  [/^\.{3}운이 좋았(?:구려|군요|구나)/, ['...운이 좋았구려.', '...오늘은 그쪽 날이었나 보오.', '...다들 그쪽만 보는구려.']], [/^졌어도 규칙은/, ['졌어도 규칙은 지켰네', '다음에는 이길 아이를 키우면 되네']], [/^나도 그때 그렇게 받았다/, ['나도 그때 그렇게 받았다', '저번에도 섰는데 한 번 더 선다고 다리가 닳지는 않는다', '다음에 내가 누우면 네가 서면 된다']],
  [/^(?:내|제) 몫이 이것뿐이라/, ['내 몫이 이것뿐이라…', '지난번에도 이만큼이었는데…']], [/^강한 자가 먼저 먹는다/, ['강한 자가 먼저 먹는다. 그게 교리다.', '교리를 또 읊어야 하느냐. 강한 자가 먼저다.', '억울하면 강해져라. 나도 그렇게 이 자리에 앉았다.', '올해도 불만 있는 놈은 칼을 들고 나와라.']], [/^다음엔 말리지 않겠/, ['다음엔 말리지 않겠소.', '또 붙들 거요. 내 팔이 남아 있는 동안은.', '이제 내게는 멀쩡한 뼈가 몇 개 안 남았소.']], [/^다시 내 앞에 서지 마/, ['다시 내 앞에 서지 마라.', '가라. 두 번 살려 주지는 않는다.', '칼은 두고 가라. 다시 들지 않는 게 네게 낫다.', '돌아보지 말고 가라.']],
  [/^손은 서툴러도 마음/, ['손은 서툴러도 마음 쓰는 건 보이는구려.', '일은 틀어졌어도 헛일은 아니었소.']], [/^올해는 큰 고을을 피/, ['올해는 큰 고을을 피해라. 사람들이 너를 찾고 있다.', '성문마다 네 얼굴이 붙었다. 산길로 다녀라.']],
  [/제 식구에게도 칼을 든다/, [null, '저 집 법은 안에서부터 무섭다']],
  [/^이제 둘 다 무릎이 먼저/, ['이제 둘 다 무릎이 먼저 아프군.', '방금 우두둑 소리, 그쪽이오, 나요?', '칼보다 숨이 먼저 떨어지는군. 앉읍시다.']], [/^곳간을 조금만 열어/, ['곳간을 조금만 열어 주십시오. 봄에 갚겠습니다.', '지난번 은혜도 다 못 갚았습니다. 염치없이 또 왔습니다.', '아이들만이라도 먹여 주십시오. 어른은 나무껍질로 버티겠습니다.']],
  [/^우리 아이들 겨울 양식도/, ['우리 아이들 겨울 양식도 빠듯하오.', '곳간 바닥이 보이오. 내 눈으로 보고 왔소.']], [/^(?:산 아래|담 밖)[이가] 무너지면/, [null, '저 자루가 빈 채로 돌아가면 우리 문 앞에 무덤이 생기오.']],
  [/^좋은 칼이었소\. 어느 문하/, ['좋은 칼이었소. 어느 문하이시오?', '손이 아직 저리오. 어디서 그런 칼을 배우셨소?', '이름을 여쭤도 되겠소? 오늘 일은 적어 두고 싶소.']], [/… 그랬군\.$/, [null, '짐작은 했소. 짐작만 했소.']], [/^그때 일에서 배우셨구려/, ['그때 일에서 배우셨구려', '사람이 바뀌기도 하는구려']],
  [/^칼 쓰는 사람에게 우리 아이를/, ['칼 쓰는 사람에게 우리 아이를 줄 수 없소.', '칼은 언제고 부러지오. 그때 우리 아이는 어디로 가오.', '작년에 이웃집이 무인 사위를 봤소. 올해 상을 치렀소.', '사람은 나쁘지 않소. 그 허리에 찬 것이 싫은 거요.', '우리 아이 우는 걸 보고도 이러는 내 속은 편하겠소?']],
  [/^이제 이름을 붙여야겠는데/, ['이제 이름을 붙여야겠는데.', '이름을 먼저 지을까, 얼굴을 먼저 더 볼까.', '부르기 쉬운 이름이 좋겠는데. 크게 부를 일이 많을 테니까.']], [/^식구가 하나 더 늘겠/, ['식구가 하나 더 늘겠어요.', '당신, 요람을 어디에 치워 뒀는지 기억나요?', '저, 요즘 신 살구가 자꾸 먹고 싶어요. 무슨 뜻인지 알지요?']], [/^또 생긴 것 같아요/, ['또 생긴 것 같아요.', '이번에는 발길질이 세요. 벌써 알겠어요.']],
  [/^갚을 생각 마\. 우리 사이에/, ['갚을 생각 마. 우리 사이에.', '고기 두 점 얹어 주셨잖아. 벌써 받았어.', '다음에 내가 막힌 길 앞에 서면 네가 앞에 서. 그걸로 하자.']],
  [/^내가 가는 길이 맞는지 모르겠다\.?$/, ['내가 가는 길이 맞는지 모르겠다.', '열심히 가고는 있는데 어디로 가는지는 모르겠다.', '다른 길로 갔으면 지금쯤 뭘 하고 있었을까.', '요즘은 앞이 잘 안 보인다.']], [/^사람을 벤 뒤로 잠이 얕다\.?$/, ['사람을 벤 뒤로 잠이 얕다.', '눈을 감으면 그날 얼굴이 보인다.', '손을 씻어도 씻은 것 같지가 않다.']], [/^몸이 예전처럼 움직이지 않아 조급하다\.?$/, ['몸이 예전처럼 움직이지 않아 조급하다.', '남들은 앞으로 가는데 나만 누워 있는 것 같다.']]];
const near2 = (P, who, pre, post, raw) => { const tag = (raw || pre).match(/data-by="([^"]+)"><\/i>$/); if (tag) return (P.bonds || []).find(b => b.name === tag[1]) || null; // 말한 사람: 바로 앞 문장들의 이름, 없으면 바로 뒤 문장의 이름
  const l = (P.bonds || []).filter(b => b.name && b.alive !== false), by = (s, f) => { let best = null, at = -1; for (const b of l) { const k = s[f](b.name); if (k >= 0 && (at < 0 || (f === 'lastIndexOf' ? k > at : k < at))) { at = k; best = b; } } return best; };
  const p = pre.slice(-220), a = by(p, 'lastIndexOf') || by(post.slice(0, 40), 'indexOf'); if (a) return a;
  const kin = p.match(/(어머니|아버지)[가께는]/); if (kin) return l.find(b => has(b, kin[1])) || null; if (/(?:사부|스승)[가이은는께]/.test(p)) return l.find(b => NV.sai(b) === '사부') || null;
  return who && typeof who === 'object' && who.name ? who : null;
};
// 비무 끝에 승패를 셈하는 말. t = [내가 이긴 판, 그가 이긴 판]. 결 셋씩 묶어 네 가지 투로 말한다
const N1 = ['영', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], cnt = n => N1[n] ? `${N1[n]} 판` : '셀 수 없이 많은 판';
NV.tally = function (P, n, t) {
  const b = PS.base(n), me = t[0], he = t[1], w = he > me ? 0 : he < me ? 1 : 2, G = [['느긋', '다정', '여림'], ['수다', '짓궂', '당차'], ['냉', '셈', '뚝뚝'], ['고집', '의리', '허영']].findIndex(g => g.includes(b));
  const T = [
    [`${cnt(he)}이나 이겼는데 이긴 기분이 안 나. {너:가} 자꾸 봐주는 것 같아서.`, `또 졌네. ${cnt(me)} 졌으면 이제 익숙해질 만도 한데.`, `또 똑같아졌네. 나는 이게 제일 좋아.`],
    [`내가 ${cnt(he)}! {너:는} ${me ? cnt(me) : '아직 없고'}! 외워 둬!`, `${cnt(me)}이나 졌어! 다음 판은 내 거야! 벌써 정했어!`, `비겼다! 또 비겼어! 이러다 늙어서도 비기겠어!`],
    [`${cnt(he)}. 내 쪽이 그래.`, `${cnt(me)} 졌어. 세고 있어.`, `같아. 다음에 갈리겠지.`],
    [`내가 앞서. ${cnt(he)}째야. 따라올 때까지 기다려 줄 생각은 없어.`, `진 건 진 거야. ${cnt(me)}. 하지만 끝까지 세면 내가 이겨.`, `승부가 안 났으니 아직 안 끝난 거야. 또 와.`]][G < 0 ? 2 : G][w];
  const x = NV.speak(NV.ctx(P, n, {}), { h: {}, t: T }); return x ? `"${SP().MARK || ''}${x}"` : '';
};
// 이미 들은 말이 해를 넘겨 또 나오면 글자까지 옮기지 않는다. 앞뒤가 이어지면 그 말만 빼고, 아니면 「지난번과 같은 말이었다」처럼 내가 알아들은 것으로 적는다.
// 갈래(OLD, MINE)를 다 쓴 뒤의 마지막 막이다. 묻는 글(고르는 화면)에는 쓰지 않는다: 고르려면 그 말을 읽어야 한다
const SAME = ['지난번과 같은 말이었다.', '전에도 들은 말이었다.', '저번에 한 말 그대로였다.', '또 그 말이었다.'], ELSE = ['어디서 들어 본 말이었다.', '전에 다른 사람에게서도 들은 말이었다.'];
NV.hush = function (P, t) {
  if ((t.match(/[가-힣]: "/g) || []).length > 1) return t; const s = NV.st(P), h = s.heard || (s.heard = {}); let cut = 0; // 여럿이 맞서는 회의는 말을 빼면 무엇을 다투는지 모른다
  const again = (q, b, a) => { // 해를 넘겨 다시 나온 말인가: 0 아니다, 1 같은 사람, 2 다른 사람, 3 인연이 아닌 사람
    if (/(?:^|[.?!…"]\s*)(?:내가|나는) [^."]*(?:말했|물었|답했|대답|대꾸|외쳤|불렀|중얼|되뇌)[^."]*[.?!…]\s*$/.test(b)) return 0; /* 내 말 */ const n = near2(P, null, b, a), k = PS.hash(q.replace(/\u2060/g, '')).toString(36), id = n ? n.id || n.name : 0, x = h[k];
    if (x == null) { h[k] = [P.year, id]; return 0; } return x[0] === P.year ? 0 : !x[1] || !id ? 3 : x[1] === id ? 1 : 2; };
  return t.replace(/(<i class="say-by"[^>]*><\/i>)?(=?)"([^"]{8,})"(이?라고 (?:말)?했다|이?라고 한다| 하고 |(?:이라)?고만 |이?라며 )?/g, (m, tag, eq, q, tail, at) => {
    if (eq || (!tail && /^[가-힣 ]{2,12}(?:, [^.]{1,30})?\. ?$/.test(plain(t.slice(0, at))) && !/[다요]\. ?$/.test(plain(t.slice(0, at))))) return m; /* 「장각. "…"」처럼 대본 꼴로 적힌 줄은 말을 빼면 이름만 남는다 */ const pre0 = t.slice(0, at) + (tag || ''), after = t.slice(at + m.length), b = plain(pre0), a = plain((tail || '') + after); const w = again(q, tag ? pre0 : b, a); if (!w) return m;
    s.nHush = (s.nHush || 0) + 1;
    if (tail) return /만/.test(tail) ? '지난번과 같은 말만 ' : `${w !== 2 ? '지난번과' : '어디서 들어 본 것과'} 같은 말을 ${/며/.test(tail) ? '하며 ' : /하고/.test(tail) ? '하고 ' : /한다/.test(tail) ? '한다' : '했다'}`;
    if ((b.trim() && !/[.?!…"”]\s*$/.test(b)) || /^[가-힣]/.test(after)) { s.nHush--; return m; } // 문장 가운데 물린 말은 그대로 둔다
    const free = b.trim() && !/(?:말|물|외쳤|소리쳤|대답|입을 열|불렀|속삭|중얼|답했|전해|적혀|적어|한마디|불러 세웠|서신|편지|찾아왔|전갈|다가와|나를 보)[^.]{0,8}[.?!…]\s*$/.test(b) && !/^\s*(?:그 말|그러|그렇|하고|대답|나는 대답)/.test(a);
    if (free || cut) return ''; cut = 1; const L0 = w === 1 ? SAME : w === 2 ? ELSE : SAME.slice(0, 2); return L0[s.nHush % L0.length];
  }).replace(/  +/g, ' ').replace(/\s+$/, '');
};
NV.swap = function (P, t, who) {
  if (!P || !P.R || typeof t !== 'string' || !t.includes('"')) return t; const s = NV.st(P); if (who && who.name) s.who = [who.id, P.year]; else if (s.who && s.who[1] === P.year) who = /털어놓고 나니 속이|다음에 또 이야기하/.test(t) ? (P.bonds || []).find(b => b.id === s.who[0]) : null; // 이야기를 마친 결과 글에는 이름이 없다. 방금 물음의 상대다
  const mk = SP().MARK || '', sw = s.sw || (s.sw = {});
  t = t.replace(/(=?)"([^"]*)"/g, (m, eq, q, at) => { // 화자 표시(data-by="이름")의 따옴표를 먼저 떼어 낸다
    if (eq || q.length < 4) return m; const q0 = q.replace(/\u2060/g, ''), me = MINE.find(x => x[0].test(q0)); if (me) { const k = 'me' + MINE.indexOf(me), key = k + P.year; if (sw[key] == null) { sw[k] = (sw[k] == null ? -1 : sw[k]) + 1; sw[key] = sw[k]; } const v = me[1][sw[key] % me[1].length]; return v == null ? m : `"${v}"`; }
    const o = OLD.find(x => x[1].test(q0)); if (!o) return m; const n = near2(P, who, plain(t.slice(0, at)), plain(t.slice(at + m.length)), t.slice(0, at)); if (!n || NV.lead(n)) return m;
    const key = o[0] + ':' + (n.id || n.name) + ':' + P.year; if (sw[key] === undefined) sw[key] = (NV.pick(P, n, '옛_' + o[0]) || {}).t || ''; // 묻는 글과 기록에 같은 말이 남는다
    return sw[key] ? `"${mk}${sw[key]}"` : m;
  });
  return t; // 그래도 남은 되풀이는 기록에 적히기 바로 앞에서 NV.hush가 막는다(engine/life.js say)
};
// 오랜만에 본 자리: 「몇 년 만이구려」 대신 그 사람의 첫마디
{ const f = L.RP.lead; L.RP.lead = function (P, n, ...a) { const r = f.call(this, P, n, ...a); if (r && r.q && P.R && !NV.lead(n)) { const t = NV.again(P, n); if (t) r.pre = t + ' '; } return r; }; }
})(typeof window !== 'undefined' ? window : globalThis);
