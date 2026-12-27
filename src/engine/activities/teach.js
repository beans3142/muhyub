// 간직한 영약, 제자의 첫 초식과 하산, 후배의 막힌 초식을 장면(src/data/scenes/act_teach.js)으로 부른다. 부르는 때는 src/engine/life.js·society.js·rapport.js가 그대로 정한다
(function (G) {
'use strict';
const LIFE = G.LIFE, TC = LIFE.TC = {}, I = () => LIFE._in, MT = () => LIFE.MT;
const has = (n, l) => (n.rels || []).some(r => l.includes(r));
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; return ((h >>> 0) % 100003) / 100003; };
const lift = (P, n, v) => { const up = v && (n.realm || 0) < P.realm && LIFE.GROW ? LIFE.GROW.teach(P, n, v, '지도') : 0; if (up) n.shown = Math.max(n.shown || 0, n.realm); return { up: up ? I().REALMS[n.realm] : '' }; };
const note = (P, n, k, o) => LIFE.RP && LIFE.RP.note(P, n, k, Object.assign({ m: P.month }, o));
// 장면이 실제로 열렸는지 돌려준다. 이야기 감독(src/engine/events/director.js)이 올해 자리가 없어 접었으면 false다
const act = function* (P, id, title, arg) { const N = arg.cast.n; if (N && MT()) { arg.wish = MT().want(P, N); arg.label = Object.assign({ rival: (arg.wish === 'beat' && MT().rival(P, N) || {}).name || '' }, arg.label); } const g = LIFE.ACT.run(P, { id, n: title, arg }, P.month); let r = g.next(); const opened = !r.done; while (!r.done) { if (r.value) { r.value._mt = id; r.value.major = true; } r = g.next(yield r.value); } return opened; };

// ---------- 간직한 영약. 누구에게 줄지는 묻지 않는다 ----------
TC.pill = function* (P, x, over) {
  const i = I(), it = LIFE.BAG.list(P).find(y => y.pill === x); if (!it) return;
  let way = 'keep', how = {};
  const src = x.from && !/(약|것)$/.test(x.from) ? ` ${x.from}에서 얻은 것이다.` : '';
  const kind = P.hurt > 0 ? 'hurt' : over >= 1 ? 'strong' : (x.looked || 0) > 1 ? 'old' : 'fit';
  const opened = yield* act(P, 'mt_pill', '간직한 영약', { cast: {}, kind, again: (x.looked || 0) > 1, dan: !LIFE.FOUNDATION || LIFE.FOUNDATION.hasDan(P), deadly: over >= 2, label: { pill: x.n, src }, done: (k, o) => {
    if (k === 'look') { if (it.fake || x.fake) { way = 'fake'; return { fake: true }; } return {}; }
    way = k; Object.assign(how, o); return {}; } });
  if (!P.alive || !opened) return; // 열리지 않았으면 「간직하기로 했다」고 적지 않는다
  if (way === 'fake') { LIFE.BAG.take(P, it.id); return; }
  if (way === 'keep') { const k = P.flags.pillKeep; P.flags.pillKeep = { r: P.realm, y: P.year, n: k && k.r === P.realm ? (k.n || 1) + 1 : 1 }; return; }
  yield* LIFE.BAG.use(P, it.id, Object.assign({ way }, how));
};

// ---------- 제자의 첫 초식 ----------
const artOf = P => { const i = I(), m = i.mainArt(P), f = m && m.def.f && m.def.f !== 'own' ? i.facDef(m.def.f) : null; return { m, f, stolen: !!f && !(P.member && P.member.fid === f.id) && P.flags.leader !== f.id && !(P.force && P.force.heirOf) }; };
TC.first = function* (P, n) {
  const i = I(), { m, f, stolen } = artOf(P), tal = n.tal || 0.7, quick = tal >= 1; n.teach = n.teach || '기초';
  return yield* act(P, 'mt_first', '제자의 첫 초식', { cast: { n }, quick, art: !!m, stolen, label: { art: m ? m.def.n : '', sect: f ? f.n : '' }, done: (k, o = {}) => {
    if (k === 'base') { n.teach = '기초'; return lift(P, n, o.grow || 0); }
    if (k === 'field') { n.teach = '실전'; n.real = (n.real || 0) + 20; const hurt = !o.safe && !quick && P.R() < 0.5; if (hurt && n.gr) n.gr.hurt = Math.max(n.gr.hurt || 0, 1); return { hurt }; }
    n.teach = '전수'; const deep = i.s12(m) >= 8, ok = deep && (quick || P.R() < 0.4);
    if (stolen) { i.repAdd ? i.repAdd(P, f.id, -25) : LIFE.repAdd && LIFE.repAdd(P, f.id, -25); P.flags.artLeak = { fid: f.id, y: P.year }; }
    if (ok) G.WORLDGEN.enter(P, n); return { ok, shallow: !deep, hi: i.gIdx(m.def.g) >= 4 }; } });
};

// ---------- 제자의 하산 ----------
TC.leave = function* (P, n) {
  const i = I(), hill = !!(P.member && (i.facDef(P.member.fid) || {}).lad === 'sect'), u = hash(`${P.seed}|${n.id}|${n.name}|하산`);
  const w = MT() ? MT().want(P, n) : null, lone = /고아|거지|굶주린/.test(n.role || '') || P.bonds.some(b => b !== n && (b.links || {})[n.id]); // 바라는 것이 떠나는 까닭을 정한다. 곁에 있고 싶은 사람은 밖에서 불러도 남고 싶어 한다
  const stayer = ['near', 'repay', 'safe', 'beat'].includes(w), kind = w === 'home' && !lone ? 'home' : w === 'why' ? 'night' : ['earn', 'name'].includes(w) || stayer ? 'letter' : (n.bond || 0) < 45 && u < 0.6 ? 'night' : u < 0.35 && !lone ? 'home' : 'letter';
  const want = kind === 'night' || (w === 'home' || w === 'earn' || w === 'name' ? true : stayer ? false : hash(`${P.seed}|${n.id}|바람`) < 0.55);
  return yield* act(P, 'mt_leave', '제자의 하산', { cast: { n }, kind, want, hill, ready: (n.realm || 0) >= 2 || (n.realm || 0) >= P.realm - 1, label: { gate: hill ? '산문을' : '문을' }, done: (k, o = {}) => {
    if (o.real) n.real = (n.real || 0) + o.real;
    if (k === 'send') { n.sentDown = true; note(P, n, 'talk', { t: '내 곁을 떠나 제 길로 갔다' }); return {}; }
    if (o.taught) { note(P, n, 'taught'); return lift(P, n, 0.4); } return {}; } });
};

// ---------- 후배의 막힌 초식. 두 장면을 다 보았으면 오지 않는다 ----------
const jrArg = (P, n) => {
  const S = LIFE.ACT.mem(P, 'mt_junior'), seen = k => S.some(m => m.h === k);
  const o = (P.bonds || []).find(b => b !== n && b.alive !== false && !b.captive && !b.gone && !b.far && has(b, ['사형', '사저']) && b.fid === n.fid && (b.realm || 0) <= P.realm);
  return o && !seen('wrong') ? { kind: 'wrong', cast: { n, o } } : !seen('hand') && LIFE.gateIn(P) ? { kind: 'hand', cast: { n } } : null;
};
TC.canJunior = (P, n) => !!jrArg(P, n);
TC.junior = function* (P, n) {
  const a = jrArg(P, n); if (!a) return false; const o = a.cast.o;
  return yield* act(P, 'mt_junior', '후배의 막힌 초식', Object.assign(a, { label: { yard: LIFE.gateIn(P) ? '연무장' : '마당' }, done: k => {
    if (o) o.bond = (o.bond || 0) + ({ right: -8, both: 6, miff: -7, book: 2 }[k] || 0);
    if (k === 'right') note(P, o, 'quarrel', { t: '남들 앞에서 틀린 것을 짚었다' });
    if (k === 'hurt' && n.gr) n.gr.hurt = Math.max(n.gr.hurt || 0, 1);
    if (['leave', 'miff', 'hurt'].includes(k)) return {};
    note(P, n, k === 'rest' ? 'helped' : 'taught', k === 'rest' ? { t: '다친 손목을 돌보아 주었다' } : {}); n.owe = (n.owe || 0) + 1;
    return k === 'rest' ? {} : lift(P, n, 0.4); } }));
};

// ---------- 점검 도구용(tests/checks/check_mentor.cjs) ----------
TC.CASES = (mk, P) => {
  const L = [], pill = (h, g, f) => L.push({ id: 'mt_pill', h, go: () => { P.pills = [{ g, n: '소환단', from: '약방', y: P.year, looked: h === 'old' ? 2 : 1 }]; if (h === 'hurt') { I().hurtMe(P, 1, { kind: '외상' }); P.hurt = Math.max(1, P.hurt); } return TC.pill(P, P.pills[0], h === 'strong' ? 1 : 0); } });
  L.push({ id: 'mt_pill', h: 'hurt', go: () => { P.pills = [{ g: '상품', n: '소환단', from: '약방', y: P.year, looked: 2 }]; P.hurt = 1; return TC.pill(P, P.pills[0], 0); } }, { id: 'mt_pill', h: 'strong', go: () => { P.pills = [{ g: '극품', n: '소환단', from: '약방', y: P.year, looked: 2 }]; return TC.pill(P, P.pills[0], 1); } });
  pill('fit', '상품'); pill('strong', '극품'); pill('hurt', '상품'); pill('old', '상품');
  for (const h of ['quick', 'slow']) L.push({ id: 'mt_first', h, go: t => { const n = mk('제자', t, 15, 0); n.tal = h === 'quick' ? 1.2 : 0.6; return TC.first(P, n); } });
  for (const [h, l] of [['letter', ['earn', 'name', 'near', 'repay', 'safe', 'beat']], ['home', ['home']], ['night', ['why']]]) for (const w of l) for (const r of [1, 3]) L.push({ id: 'mt_leave', h, go: t => { mk('사매', '밝음', 21, 3); const n = mk('제자', t, 20, r); n.mt = { ok: [], want: w }; return TC.leave(P, n); } });
  for (const w of Object.keys(G.MT_WANT)) L.push({ id: 'mt_first', h: 'quick', go: t => { mk('사매', '밝음', 16, 1); const n = mk('제자', t, 15, 0); n.tal = 1.2; n.mt = { ok: [], want: w }; return TC.first(P, n); } });
  L.push({ id: 'mt_junior', h: 'wrong', go: t => { const n = mk('사제', t, 15, 1), o = mk('사형', '거침', 34, 2); o.fid = n.fid; return TC.junior(P, n); } });
  L.push({ id: 'mt_junior', h: 'hand', go: t => { const g = LIFE.gateIn; LIFE.gateIn = () => true; const n = mk('사매', t, 15, 1); n.fid = -1; const it = TC.junior(P, n); return (function* () { try { yield* it; } finally { LIFE.gateIn = g; } })(); } });
  return L;
};
})(typeof window !== 'undefined' ? window : globalThis);
