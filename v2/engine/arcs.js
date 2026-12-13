// ver 2 서브 스토리 실행기와 사건 분류.
// 서브 스토리는 메인 스토리(v2/data/world.js W.BIG의 큰 사건)에서 갈라져 나와 주인공의 고향, 소속, 지금 있는 땅에서 벌어지는 장면이다.
// 장면 정의는 v2/data/arcs.js(G.V2_ARCS)에 있다. 분류 체계는 docs/v2-event-types.md에 있다.
// 불러오는 순서: v2/engine/v2.js 다음.
(function (G) {
const LIFE = G.LIFE, V2 = G.V2, I = () => LIFE._in;
const ARCS = (G.V2_ARCS || []).slice();
const BY_ID = {}; for (const a of ARCS) BY_ID[a.id] = a;
const hasJong = w => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
const J = (w, p) => { const m = { 이가: ['이', '가'], 을를: ['을', '를'], 은는: ['은', '는'], 과와: ['과', '와'], 으로: ['으로', '로'], 아야: ['아', '야'] }[p]; return w + (hasJong(w) ? m[0] : m[1]); };
const PEOPLE = {}; for (const p of G.V2_PEOPLE || []) if (!PEOPLE[p.name]) PEOPLE[p.name] = p;

// ---------- 조건 ----------
const regionOf = P => (G.PLACES2[P.place] || {}).r;
const fired = (X, id) => X.firedSet && X.firedSet[id] != null;
const firedY = (X, id) => { const f = X.fired.find(x => x.id === id); return f ? f.y : null; };
const alive = (X, name) => { const p = PEOPLE[name]; if (!p) return false; const q = X.people[p.id]; return !!q && q.diedY == null && p.born <= X.year; };
function memberOf(P) { return P.member && !P.flags.ronin ? P.member.fid : null; }
function sideOf(P) { return V2.mySide ? V2.mySide(P) : null; }
// a.who: 이 장면이 누구에게 오는가. start(태생), fid(지금 소속), side(지금 편), at(지금 있는 지방), home(태생이고 아직 고향 땅에 있다)
function whoOk(P, a) {
  const w = a.who || {}, fid = memberOf(P), reg = regionOf(P);
  const hits = [];
  if (w.start) hits.push(w.start.includes(P.v2.start) && (!w.home || reg === (G.PLACES2[(V2.STARTS[P.v2.start] || {}).home] || {}).r));
  if (w.fid) hits.push(!!fid && w.fid.includes(fid));
  if (w.side) hits.push(w.side.includes(sideOf(P)));
  if (w.at) hits.push(w.at.includes(reg));
  if (!hits.length) return true;
  return w.all ? hits.every(Boolean) : hits.some(Boolean);
}
function eligible(P, X, a) {
  const st = P.v2.arc = P.v2.arc || {};
  if (st[a.id] != null) return false;
  const y = P.year, age = P.age;
  if (a.y && (y < a.y[0] || y > a.y[1])) return false;
  if (a.after) for (const id of [].concat(a.after)) { if (!fired(X, id)) return false; const fy = firedY(X, id); if (a.gap && fy != null && (y - fy < a.gap[0] || y - fy > a.gap[1])) return false; }
  if (a.before && fired(X, a.before)) return false;
  const ag = a.age || [6, 90]; if (age < ag[0] || age > ag[1]) return false;
  if (a.alive && !a.alive.every(n => alive(X, n))) return false;
  if (a.need && !a.need.every(k => k.startsWith('!') ? !flag(P, k.slice(1)) : flag(P, k))) return false;
  if (!whoOk(P, a)) return false;
  if (P.jail || P.captivity) return false;
  if (a.free && (P.flags.quiet || P.flags.retired)) return false;
  if (a.ok && !a.ok(P, X)) return false;
  return true;
}
// 서브 스토리가 남기는 표시: 'arc:선택' 꼴. 다음 장면이 이것으로 갈린다
function flag(P, k) { const f = P.v2.af || {}; return f[k] != null; }
function setFlag(P, k) { (P.v2.af = P.v2.af || {})[k] = P.year; }

// ---------- 한 해: 올해 올 서브 스토리를 고른다 ----------
const CAP = 2; // 한 해에 많아야 둘
V2.arcYear = function (P, X) {
  if (!P.alive) return;
  const due = [];
  for (const a of ARCS) {
    if (!eligible(P, X, a)) continue;
    const p = a.p == null ? 1 : a.p;
    if (P.R() >= p) continue;
    due.push(a);
  }
  due.sort((x, y) => (y.rank || 0) - (x.rank || 0));
  let n = 0;
  for (const a of due) {
    if (n >= CAP) break;
    P.v2.arc[a.id] = -1; // 올해 잡혔다(아직 고르지 않음)
    const fy = a.after ? Math.max(...[].concat(a.after).map(id => { const f = X.fired.find(x => x.id === id); return f && f.y === P.year ? f.s || 0 : -1; })) : -1;
    const mo = a.mo || (fy >= 0 ? Math.min(12, [3, 6, 9, 11][fy] + 1) : 5);
    P.v2.queue.push({ k: 'arc', id: a.id, y: P.year, mo });
    n++;
  }
};

// ---------- 장면 ----------
function npcFor(P, a, c) {
  const d = a.npc; if (!d) return null;
  const i = I();
  if (d.v2) { const p = PEOPLE[d.v2]; if (p && alive(c.X, d.v2)) return V2.meetV2(P, p, d.rel || '아는 사람'); }
  if (d.v2 && d.alt) return i.makeNpc(P, d.alt, d.d || [0, 1], d.sex ? { sex: d.sex } : {});
  if (d.role) return i.makeNpc(P, d.role, d.d || [0, 1], Object.assign({}, d.sex ? { sex: d.sex } : {}, d.band ? { band: d.band } : {}));
  return null;
}
const txt = (v, P, c) => typeof v === 'function' ? v(P, c) : v;
function lines(v, P, c) { const t = txt(v, P, c); if (!t) return []; return Array.isArray(t) ? t.filter(Boolean) : [t]; }
function applyFx(P, o, c) {
  const i = I(); if (!o) return;
  if (o.fame) i.addFame(P, o.fame);
  if (o.infamy) i.addFame(P, o.infamy, 'infamy');
  if (o.wealth) P.wealth = Math.max(0, (P.wealth || 0) * o.wealth);
  if (o.gold) P.wealth = Math.max(0, (P.wealth || 0) + o.gold);
  if (o.align) P.align = (P.align || 0) + o.align;
  if (o.merit && P.member) P.merit = (P.merit || 0) + o.merit;
  if (o.grow) for (const [s, r] of Object.entries(o.grow)) i.grow(P, s, r);
  if (o.hurt) i.hurtMe(P, o.hurt[0], { kind: o.hurt[1] || '외상', why: o.hurt[2] || c.a.title });
  if (o.flag) for (const k of [].concat(o.flag)) setFlag(P, k);
  if (o.bond && c.n) c.n.bond = (c.n.bond || 0) + o.bond;
  if (o.rel && c.n) i.meet(P, c.n, o.rel);
  if (o.meet) { const p = PEOPLE[o.meet[0]]; if (p && alive(c.X, o.meet[0])) V2.meetV2(P, p, o.meet[1] || '아는 사람'); }
  if (o.move && G.PLACES2[o.move] && P.place !== o.move) { i.moveTo(P, o.move); if (o.home && typeof P.home === 'string') P.home = o.move; }
}
V2.arcRank = id => (BY_ID[id] && BY_ID[id].rank) || 0;
V2.arcScene = function* (P, q, mo) {
  const a = BY_ID[q.id]; if (!a || !P.alive) return;
  const i = I(), X = P.world.v2;
  // 그사이 처지가 바뀌었으면(고향을 떠났다, 소속이 바뀌었다) 접는다. 다음 해에 다시 맞으면 온다
  if (!whoOk(P, a) || P.jail || P.captivity) { delete P.v2.arc[a.id]; return; }
  // 그 해를 넘겨 밀린 장면은 버린다(2026-12-13 QA: 전선에 나가 있던 1509년의 원정대 차출이 1511년에 나왔다). 이미 전쟁 연계로 전선에 있는 몸에는 차출·소집 장면을 꺼내지 않는다
  if (P.year > a.y[1] || (a.notAtFront && P.chain && P.chain.id === 'war')) { delete P.v2.arc[a.id]; return; }
  P.month = mo;
  const c = { a, i, X, J, P, flag: k => flag(P, k), fac: (P.member && (i.facDef(P.member.fid) || {}).n) || '', place: (G.PLACES2[P.place] || {}).n || '' };
  c.n = npcFor(P, a, c);
  const opts = (a.opts || []).filter(o => !o.if || o.if(P, c));
  const lead = lines(a.lead, P, c);
  for (const l of lead) i.say(P, l, 'big', mo);
  const text = txt(a.text, P, c);
  let ch = 0;
  if (opts.length) {
    const shown = opts.map(o => [txt(o.t, P, c), txt(o.h, P, c) || '']);
    ch = P.auto ? (a.autoPick ? a.autoPick(P, c) : LIFE.autoPick(P, shown, P.R)) : yield { ask: a.title, text, month: mo, who: c.n, options: shown, cat: '서브 스토리', sub: a.sub, of: a.of, major: !!a.major };
    if (ch == null || ch < 0 || ch >= opts.length) ch = 0;
    i.say(P, '▸ ' + shown[ch][0], 'pick', mo);
  } else if (text) i.say(P, text, '', mo);
  const o = opts[ch] || {};
  P.v2.arc[a.id] = ch;
  setFlag(P, a.id + ':' + ch);
  (P.v2.arcLog = P.v2.arcLog || []).push({ id: a.id, y: P.year, ch, of: a.of, sub: a.sub });
  for (const l of lines(o.pre, P, c)) i.say(P, l, '', mo);
  let win = null;
  const foe = o.fight ? (o.fight.foe ? i.makeNpc(P, o.fight.foe, o.fight.d || [0, 1]) : c.n) : null;
  if (o.fight && foe && P.age >= 12) {
    const r = yield* i.fight(P, foe, { lethal: !!o.fight.lethal });
    if (!P.alive) return;
    win = !!(r && r.win);
    c.win = win;
    applyFx(P, win ? o.won : o.lost, c);
    for (const l of lines(win ? o.wonT : o.lostT, P, c)) i.say(P, l, win ? 'ok' : 'ng', mo);
  }
  applyFx(P, o.fx, c);
  for (const l of lines(o.out, P, c)) i.say(P, l, o.cls || '', mo);
  if (o.die && P.alive) { const d = txt(o.die, P, c); if (d) i.die(P, d, 'war'); }
};

// ---------- 사건 분류 ----------
// 대분류: 메인 스토리 · 서브 스토리 · 문파 · 인연 · 연계 · 대회 · 수련 · 일과 · 공통. 세분류는 sub에 둔다
const CAT_RULES = [
  [/^(이번 달 할 일|앞으로 몇 해|올해 찾아갈 사람|생업|성인식|열다섯|하산|금분세수)/, '일과'],
  [/용봉지회|천하제일|예선|본선|비무대회|대회/, '대회'],
  [/^(초빙|삼신단천|천산이 불타는 날)$/, '메인 스토리'],
  [/^(마을에 든 칼|징발|전란의 흉년|피난민 행렬|수레가 습격당했다)$/, '서브 스토리', '전란'],
  [/영약|내단|깨달음|폐관|주화입마|운기|경지|구결|비급|무공/, '수련'],
];
const BOND_REL = /스승|제자|벗|의형제|정인|배우자|혼약|마음에 둔 사람|맞수|원수|은인/;
V2.catOf = function (q, P) {
  if (!q || !q.ask) return null;
  if (q.cat) return { cat: q.cat, sub: q.sub || null, of: q.of || null };
  const k = String(q.ask);
  // 전쟁 연계 가운데 전선의 장면(「전쟁 · …」과 그 안의 난전·결단)만 메인 스토리다. 같은 해의 다른 일(이번 달 할 일·영약·수련)은 제 갈래로(2026-12-13 QA)
  const CW = P && P.chain && P.chain.id === 'war' && G.CHAINS && G.CHAINS.war;
  if (CW && (k.startsWith(CW.n) || /^(난전|결단)$/.test(k)) && P.v2 && (P.v2.orders || []).some(o => P.year - o.y <= 2)) return { cat: '메인 스토리', sub: '전선' };
  for (const [re, cat, sub] of CAT_RULES) if (re.test(k)) return { cat, sub: sub || null };
  const CD = P && P.chain && G.CHAINS && G.CHAINS[P.chain.id];
  if (CD && CD.n && k.startsWith(CD.n)) return { cat: '연계', sub: CD.n };
  const who = q.who || q.npc;
  if (who && (who.rels || []).some(r => BOND_REL.test(r))) return { cat: '인연', sub: (who.rels || []).find(r => BOND_REL.test(r)) };
  const f = P && P.member && LIFE.facDef(P.member.fid);
  if (f && (k.includes(f.n) || /사문|문파|장문|장로|사형|사저|사제|사매|사부|교두|방주|가주|본산|산문|문규|당주|궁주|채주|련/.test(k + ' ' + String(q.text || '').slice(0, 80)))) return { cat: '문파', sub: f.n };
  return { cat: '공통', sub: null };
};
// 모든 갈림길에 분류를 붙인다(화면이 머리에 칩으로 보인다)
const RUN0 = LIFE.run;
LIFE.run = function* (P) {
  const g = RUN0.call(LIFE, P); let r = g.next();
  while (!r.done) {
    const v = r.value;
    if (v && v.ask && P.v2 && !v._cat) { const c = V2.catOf(v, P); if (c) { v._cat = true; v.cat = c.cat; v.sub = c.sub; v.of = c.of || v.of; const t = P.v2.cats = P.v2.cats || {}; t[c.cat] = (t[c.cat] || 0) + 1; } }
    const ans = yield v; r = g.next(ans);
  }
  return r.value;
};
V2.ARCS = ARCS;
V2.ARC_BY_ID = BY_ID;
})(typeof window !== 'undefined' ? window : globalThis);
