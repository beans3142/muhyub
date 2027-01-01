// ver 2 서브 스토리 실행기와 사건 분류.
// 서브 스토리는 메인 스토리(v2/data/world.js W.BIG의 큰 사건)에서 갈라져 나와 주인공의 고향, 소속, 지금 있는 땅에서 벌어지는 장면이다.
// 장면 정의는 v2/data/arcs.js(G.V2_ARCS)에 있다. 분류 체계는 docs/v2-event-types.md에 있다.
// 불러오는 순서: v2/engine/v2.js 다음. 장면 자료는 v2/data/arcs.js·camps.js(원정)·arcs_war.js(내 자리의 전쟁) 셋이다.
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
// a.who: 이 장면이 누구에게 오는가. start(태생, 고향 땅에 있을 때만. home: false면 어디서나), fid(지금 소속), side(지금 편), at(지금 있는 지방)
// ---------- 원정 묶음(v2/data/camps.js) ----------
// 큰 사건 하나(원정·전쟁)에 전조·출정·행군·현장·여파 장면이 딸린다. 같은 원정이라도 내가 어느 처지(공격측·방어측·목표지·본거지·원정로·상단)이고
// 어느 자리(말단·중견·수뇌)냐에 따라 다른 장면이 온다
const CAMPS = {}; for (const c of G.V2_CAMPS || []) CAMPS[c.id] = c;
const TRADERS = ['merchants', 'escortunion'];
// 출정 명을 받지 않는 몸: 소속이 없거나, 명 대신 일감·눈치로 사는 곳에 있다(who.out). 이 사람들에게 대전은 제 집 앞으로 온다(v2/data/arcs_war.js)
const UNCALLED = new Set(['merchants', 'escortunion', 'smithunion', 'yaowang', 'nokrim', 'river', 'haomun', 'heidian']);
function roleOf(P, cp) {
  if (!cp) return null;
  const f = memberOf(P), reg = regionOf(P);
  if (f && cp.att.includes(f)) return 'att';
  if (f && cp.def.includes(f)) return 'def';
  if ((cp.target || []).includes(P.place)) return 'target';
  // 본거지: 그 땅에 있거나, 그 땅에서 나고 아직 그 지방에 있다(천산 교도 마을 태생은 교에 들지 않아도 원정군의 뒷마당에서 산다)
  const bh = V2.startOf(P).home;
  if ((cp.home || []).includes(P.place) || ((cp.home || []).includes(bh) && reg === (G.PLACES2[bh] || {}).r)) return 'home';
  if ((cp.road || []).includes(reg)) return 'road';
  if (cp.trade && ((f && TRADERS.includes(f)) || P.career === 'merchant')) return 'trade';
  return null;
}
function seatOf(P) { if (!P.member || P.flags.ronin) return null; const r = P.member.rank || 0; return r >= 4 ? 'high' : r >= 2 ? 'mid' : 'low'; }
V2.campRole = (P, id) => roleOf(P, CAMPS[id]);
V2.CAMPS = CAMPS;
V2.campSeat = seatOf;
// 연관 조건. 모두 걸러 내는 조건이다(하나라도 어긋나면 오지 않는다)
// realm [낮은, 높은] 경지 칸(0 범인 ~ 8 생사경) · fame 명성 단계 이상 · infamy 악명 단계 이상 · pm 풍모 이상 · trait 특성 가운데 하나 · job 생업 가운데 하나 · sex
const realmOf = P => P.realm || 0;
const fameSt = (P, k) => LIFE.stageOf ? LIFE.stageOf(Math.max(P[k] || 0, 0)) : 0;
const pmOf = P => (P.apt && P.apt.풍모) || 0;
const hasTrait = (P, ns) => (P.traits || []).some(t => ns.includes(t.n));
function linkOk(P, w) {
  if (w.realm && (realmOf(P) < w.realm[0] || realmOf(P) > (w.realm[1] == null ? 9 : w.realm[1]))) return false;
  if (w.fame != null && fameSt(P, 'fame') < w.fame) return false;
  if (w.infamy != null && fameSt(P, 'infamy') < w.infamy) return false;
  if (w.pm != null && pmOf(P) < w.pm) return false;
  if (w.trait && !hasTrait(P, w.trait)) return false;
  if (w.job && !w.job.includes(P.career)) return false;
  if (w.sex && P.sex !== w.sex) return false;
  return true;
}
const ROLE_N = { att: '공격하는 쪽', def: '막는 쪽', target: '싸움터가 될 땅', home: '원정군의 본거지', road: '원정로', trade: '원정로를 오가는 상단' };
const SEAT_N = { low: '말단', mid: '중견', high: '수뇌' };
// 이 장면이 나에게 온 까닭(화면 칩에 마우스를 올리면 보인다)
function whyOf(P, a) {
  const w = a.who || {}, out = [];
  if (a.camp) { const r = roleOf(P, CAMPS[a.camp]); if (r) out.push('처지: ' + ROLE_N[r]); }
  if (w.seat) out.push('직책: ' + (SEAT_N[seatOf(P)] || ''));
  if (w.at) out.push('지역: ' + (regionOf(P) || ''));
  if (w.fid) out.push('소속: ' + ((P.member && (LIFE.facDef(P.member.fid) || {}).n) || ''));
  if (w.side) out.push('편: ' + (sideOf(P) || ''));
  if (w.start) out.push('태생');
  if (w.out) out.push('처지: 명을 받지 않는 몸');
  if (w.realm) out.push('경지: ' + ((LIFE.REALMS || [])[realmOf(P)] || ''));
  if (w.fame != null) out.push('명성');
  if (w.infamy != null) out.push('악명');
  if (w.pm != null) out.push('풍모');
  if (w.trait) out.push('특성: ' + (P.traits || []).filter(t => w.trait.includes(t.n)).map(t => t.n).join('·'));
  if (w.job) out.push('생업');
  return out.join(' · ');
}
const OUT_SPOT = /장터|우물가|국밥집|국숫집|객잔|주막|나루|길목|고갯길/; // 이 자리의 일은 산문 안에 오지 않는다
function whoOk(P, a, atScene) {
  const w = a.who || {}, fid = memberOf(P), reg = regionOf(P);
  if ((a.out || OUT_SPOT.test(a.spot || '')) && LIFE.indoors && LIFE.indoors(P)) return false; // 길에서 마주치는 일은 산문 안에 오지 않는다(engine/events/door.js)
  if (a.camp) { const cp = CAMPS[a.camp], rl = roleOf(P, cp); if (w.role && !w.role.includes(rl)) return false;
    // 공격측의 행군·현장(과 went 표시한 여파)은 명을 받고 실제로 나간 사람에게만. 명은 그해 장면보다 늦게 올 수 있어 장면을 펼 때 따진다
    if (rl === 'att' && (a.went || ['행군', '현장'].includes(a.sub)) && !(P.v2.went && P.v2.went[cp.start] != null)) {
      const sy = P.world && P.world.v2 ? firedY(P.world.v2, cp.start) : null;
      if (atScene || (sy != null && sy < P.year)) return false; // 지난해에 명이 왔는데 나가지 않았으면 해 머리에서 거른다
    }
    // 전선에서 다쳐 막사로 옮겨진 몸(전쟁 연계가 멈춤)에는 행군·현장 장면이 오지 않는다
    if (rl === 'att' && ['행군', '현장'].includes(a.sub) && P.chain && P.chain.id === 'war' && P.chain.paused) return false; }
  if (a.rear && P.chain && P.chain.id === 'war') return false; // 앞줄 단에 든 사람은 보급대 명부에 없다
  if (w.seat && !w.seat.includes(seatOf(P))) return false;
  if (w.out && fid && !UNCALLED.has(fid)) return false;
  if (!linkOk(P, w)) return false;
  const hits = [];
  /* 태생으로 걸리는 장면은 고향 땅에 있을 때만 온다(2026-12-16 1배 QA: 사천으로 피난 간 화산 소작농에게 화산 의관총·사문 연무장). 어디서나 받을 소식이면 home: false */
  if (w.start) hits.push(w.start.includes(P.v2.start) && (w.home === false || reg === (G.PLACES2[V2.startOf(P).home] || {}).r));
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
  if (LIFE.FALL && !LIFE.FALL.sceneOk(X, a)) return false;
  const sh = LIFE.FRONT ? LIFE.FRONT.shift(X, a) : 0; if (a.y && (y < a.y[0] + sh || y > a.y[1] + sh)) return false; // 큰 사건이 밀리면 딸린 장면도 밀린다
  if (a.after) for (const id of [].concat(a.after)) { if (!fired(X, id)) return false; const fy = firedY(X, id); if (a.gap && fy != null && (y - fy < a.gap[0] || y - fy > a.gap[1])) return false; }
  // 같은 해에 큰 사건이 여럿이다(2026-12-13 연표 당김: 총공세 논쟁과 단천협이 한 해). 막는 사건이 올해 이 장면의 달보다 늦은 철에 일어나면 아직 일어나지 않은 것으로 본다
  if (a.before && fired(X, a.before)) { const f = X.fired.find(x => x.id === a.before); if (!(f && f.y === y && [3, 6, 9, 11][f.s || 0] > planMo(P, X, a))) return false; }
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
// 이 장면이 놓일 달: 정해 둔 달, 아니면 올해 일어난 '뒤' 사건의 다음 달, 아니면 5월
// 같은 해에 일어난 '뒤' 사건의 다음 달보다 앞서지 않는다
function afterFloor(P, X, a) {
  const fy = a.after ? Math.max(...[].concat(a.after).map(id => { const f = X.fired.find(x => x.id === id); return f && f.y === P.year ? f.s || 0 : -1; })) : -1;
  return fy >= 0 ? Math.min(12, [3, 6, 9, 11][fy] + 1) : 1;
}
function planMo(P, X, a) {
  const floor = afterFloor(P, X, a);
  return Math.max(a.mo || (floor > 1 ? floor : 5), floor);
}
V2.arcYear = function (P, X) {
  if (!P.alive) return;
  const due = [], warY = P.year - 1512, met = (P.v2.arcLog || []).filter(x => x.y >= 1512 && x.t).length, short = warY >= 0 && warY <= 5 && met <= Math.floor(warY * 0.75);
  for (const a of ARCS) {
    if (!eligible(P, X, a)) continue;
    // 여러 자리에 두루 열리는 장면(common)은 생마다 다르게 섞는다. 대전에 만난 장면이 해에 견주어 모자라면 꼭 하나를 연다(어느 자리든 세 번은 넘게 만난다)
    const p = a.common ? (short ? 1 : a.p) : a.p == null || (a.rank || 0) >= 5 ? 1 : a.p;
    if (P.R() >= p) continue;
    due.push(a);
  }
  { const c = due.filter(a => a.common), keep = c[Math.floor(P.R() * c.length)]; for (const a of c) if (a !== keep) due.splice(due.indexOf(a), 1); } // 두루 열리는 장면은 한 해에 하나
  due.sort((x, y) => (y.rank || 0) - (x.rank || 0));
  let n = 0, nc = 0;
  for (const a of due) {
    if ((a.rank || 0) < 5 && (a.camp ? nc >= CAP : n >= CAP)) continue;
    P.v2.arc[a.id] = -1; // 올해 잡혔다(아직 고르지 않음)
    // 같은 해에 일어난 큰 사건보다 앞서지 않는다(2026-12-13 시뮬: 9월 단천협 뒤의 술자리가 2월에 나왔다). 한 달에 장면 하나라 이미 잡힌 달은 비켜 간다
    const floor = afterFloor(P, X, a);
    let mo = planMo(P, X, a);
    const taken = new Set(P.v2.queue.filter(q => q.y === P.year).map(q => q.mo));
    for (let d = 0; d < 12 && taken.has(mo); d++) { const up = mo + 1, dn = mo - 1; mo = up <= 12 && !taken.has(up) ? up : dn >= floor && !taken.has(dn) ? dn : Math.min(12, up); }
    P.v2.queue.push({ k: 'arc', id: a.id, y: P.year, mo });
    if (a.camp) nc++; else n++;
  }
};

// ---------- 장면 ----------
function npcFor(P, a, c) {
  const d = a.npc; if (!d) return null;
  const i = I();
  if (d.keep) { // 같은 원정의 앞 장면에서 만난 사람을 다시 쓴다. 없으면 이번에 만난다
    const K = P.v2.keep = P.v2.keep || {}, k = K[d.keep];
    if (k) { const n = (P.bonds || []).find(b => b.name === k.name) || k; if (n === k && k.keepY != null) { k.age = (k.age || 0) + P.year - k.keepY; k.keepY = P.year; } /* 인연 목록에 없는 사람도 그사이 나이를 먹는다 */ return n.alive === false && !d.dead ? null : n; }
    if (d.only) return null; // 앞 장면을 거친 사람에게만 오는 장면
    const n = i.makeNpc(P, d.role, d.d || [0, 1], Object.assign({}, d.sex ? { sex: d.sex } : {}, d.age ? { age: d.age } : {}));
    if (d.face) n.face = d.face;
    if (d.rel) i.meet(P, n, d.rel);
    n.keepY = P.year; K[d.keep] = n; return n;
  }
  if (d.v2) { const p = PEOPLE[d.v2]; if (p && alive(c.X, d.v2)) return V2.meetV2(P, p, d.rel || '아는 사람'); }
  if (d.v2 && d.alt) return i.makeNpc(P, d.alt, d.d || [0, 1], d.sex ? { sex: d.sex } : {});
  if (d.role) return i.makeNpc(P, d.role, d.d || [0, 1], Object.assign({}, d.sex ? { sex: d.sex } : {}, d.band ? { band: d.band } : {}, d.age ? { age: d.age } : {}));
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
  if (o.promote && P.member && i.promote) i.promote(P, o.promote); // 자리를 넘겨받는 결과는 실제 자리를 올린다(원장 L-A337)
  if (o.bond && c.n) c.n.bond = (c.n.bond || 0) + o.bond;
  if (o.rel && c.n) i.meet(P, c.n, o.rel);
  if (o.meet) { const p = PEOPLE[o.meet[0]]; if (p && alive(c.X, o.meet[0])) V2.meetV2(P, p, o.meet[1] || '아는 사람'); }
  if (o.move && G.PLACES2[o.move] && P.place !== o.move) { i.moveTo(P, o.move); if (o.home && typeof P.home === 'string') P.home = o.move; }
}
// 장면이 벌어지는 자리(v2/data/camps.js SPOT): 지금 고을 뒤에 붙이거나, @로 시작하면 그대로 쓴다
function whereOf(P, a) { const pl = G.PLACES2[P.place] || {}; if (a.spot && a.spot[0] === '@') return a.spot.slice(1); return [pl.r, pl.n, a.spot].filter(Boolean).join(' · '); }
V2.arcRank = id => (BY_ID[id] && BY_ID[id].rank) || 0;
V2.arcCamp = id => (BY_ID[id] && BY_ID[id].camp) || null;
V2.arcScene = function* (P, q, mo) {
  const a = BY_ID[q.id]; if (!a || !P.alive) return;
  const i = I(), X = P.world.v2;
  // 그사이 처지가 바뀌었으면(고향을 떠났다, 소속이 바뀌었다) 접는다. 다음 해에 다시 맞으면 온다
  // 접힌 장면은 까닭을 남긴다(점검용)
  const drop = why => { delete P.v2.arc[a.id]; (P.v2.arcDrop = P.v2.arcDrop || []).push({ id: a.id, y: P.year, why }); };
  if (a.npc && a.npc.v2 && V2.isPlayer(P, a.npc.v2)) return drop('player');
  if (!whoOk(P, a, true) || P.jail || P.captivity) return drop('who');
  // 그 해를 넘겨 밀린 장면은 버린다(2026-12-13 QA: 전선에 나가 있던 1509년의 원정대 차출이 1511년에 나왔다). 이미 전쟁 연계로 전선에 있는 몸에는 차출·소집 장면을 꺼내지 않는다
  if (P.year > a.y[1] + (LIFE.FRONT ? LIFE.FRONT.shift(X, a) : 0)) return drop('late');
  if (a.notAtFront && P.chain && P.chain.id === 'war') return drop('front');
  // 전조는 그 일이 벌어진 뒤에 꺼내지 않는다
  // 큰 사건은 해 머리에 한꺼번에 적힌다. 올해 이 달보다 늦은 철의 일이면 아직 벌어지지 않은 것이다(2026-12-27: 「빈 깃발」과 「총공세 명단」이 같은 해 단천협 때문에 늘 접혔다)
  if (a.before && fired(X, a.before)) { const f = X.fired.find(x => x.id === a.before); if (!(f && f.y === P.year && [3, 6, 9, 11][f.s || 0] > mo)) return drop('before'); }
  P.month = mo;
  const cp = a.camp ? CAMPS[a.camp] : null;
  const c = { a, i, X, J, P, flag: k => flag(P, k), realm: realmOf(P), job: P.career || null, trait: ns => hasTrait(P, [].concat(ns)), fac: (P.member && (i.facDef(P.member.fid) || {}).n) || '', place: (G.PLACES2[P.place] || {}).n || '', camp: cp, role: roleOf(P, cp), seat: seatOf(P), rank: (P.member && LIFE.rankName && LIFE.rankName(P)) || '' };
  c.n = npcFor(P, a, c);
  if (a.npc && a.npc.keep && a.npc.only && !c.n) return drop('nokeep');
  if (a.on) a.on(P, c); // 장면이 세상 일을 내 처지(식구·집)에 먼저 내린다(원장 L-A260)
  let opts = (a.opts || []).filter(o => !o.if || o.if(P, c));
  // 후보가 여섯을 넘으면 여섯만 보인다. 물러설 길(must)은 늘, 내 처지로 열린 길(if)은 먼저 남긴다
  const six = LIFE.POOL ? LIFE.POOL.MAX : 6; if (a.pool && opts.length > six) { const w = new Map(opts.map(o => [o, o.must ? 9 : P.R() + (o.if ? 0.6 : 0)])), keep = new Set(opts.slice().sort((x, y) => w.get(y) - w.get(x)).slice(0, six)); opts = opts.filter(o => keep.has(o)); }
  const lead = lines(a.lead, P, c);
  for (const l of lead) i.say(P, l, 'big', mo);
  const text = txt(a.text, P, c);
  let ch = 0, shownT = null;
  if (opts.length) {
    const shown = opts.map(o => [txt(o.t, P, c), txt(o.h, P, c) || '']);
    ch = LIFE.AUTO.delegated(P) ? (a.autoPick ? a.autoPick(P, c) : LIFE.autoPick(P, shown, P.R)) : yield { ask: a.title, text, month: mo, who: c.n, options: shown, cat: a.cls, sub: [cp && cp.n, a.sub, a.form].filter(Boolean).join(' · '), why: whyOf(P, a), where: whereOf(P, a), of: a.of, arc: a.id, form: a.form, rank: a.rank || 3, phase: a.sub || '평시', whoAx: Object.keys(a.who || {}), major: !!a.major, keepTalk: !!a.keepTalk };
    if (ch == null || ch < 0 || ch >= opts.length) ch = 0;
    if (P.auto && text) i.say(P, `【${a.title}】 ${text}`, 'qtext', mo); // 자동 진행이면 물음 본문이 기록에 남지 않아 고른 줄만 보였다(원장 L-A311). 손으로 고를 때는 record.js가 남긴다
    shownT = shown[ch][0]; i.say(P, '▸ ' + shownT, 'pick', mo);
  } else if (text) i.say(P, text, '', mo);
  const o = opts[ch] || {};
  // 깃발 번호는 걸러지기 전 원래 선택지 번호로 남긴다(2026-12-15 감사: 열셋에게 빠진 0번 대신 「업고 빠져나온다」가 0번이 되어, 싸우지도 않았는데 남궁이 내 이름을 요구했다)
  const oi = Math.max(0, (a.opts || []).indexOf(o));
  P.v2.arc[a.id] = oi;
  setFlag(P, a.id + ':' + oi); setFlag(P, a.id); // need에 장면 id만 쓰면 「그 장면을 겪었다」
  (P.v2.arcLog = P.v2.arcLog || []).push({ id: a.id, y: P.year, ch: oi, of: a.of, sub: a.sub, camp: a.camp || null, cls: a.cls, form: a.form, age: P.age, rank: a.rank || 3, t: opts.length ? shownT : null, mem: o.mem || null });
  for (const l of lines(o.pre, P, c)) i.say(P, l, '', mo);
  let win = null;
  const foe = o.fight ? (o.fight.foe ? i.makeNpc(P, o.fight.foe, o.fight.d || [0, 1]) : c.n) : null;
  if (o.fight && foe && P.age >= 12) {
    const h0 = P.hurt || 0, r = yield* i.fight(P, foe, { lethal: !!o.fight.lethal });
    if (!P.alive) return;
    win = !!(r && r.win);
    c.win = win;
    { const f = win ? o.won : o.lost; applyFx(P, f && f.hurt && (P.hurt || 0) > h0 ? Object.assign({}, f, { hurt: null }) : f, c); } // 싸움에서 이미 다쳤으면 결과의 상처를 또 주지 않는다
    for (const l of lines(win ? o.wonT : o.lostT, P, c)) i.say(P, l, win ? 'ok' : 'ng', mo);
  }
  if (o.ck) { // 능력 판정(v2/data/arcs_main.js)
    P._drawn = true; const r = i.check(P, o.ck[0], o.ck[1], 0, shownT || ''); P._drawn = false; c.win = !!r.ok;
    applyFx(P, r.ok ? o.ok : o.ng, c);
    for (const l of lines(r.ok ? o.okT : o.ngT, P, c)) i.say(P, l, r.ok ? 'ok' : 'ng', mo);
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
  if (q.cat) return { cat: q.cat, sub: q.sub || null, of: q.of || null, why: q.why || null };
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
    if (v && v.ask && P.v2 && !v._cat) { const c = V2.catOf(v, P); if (c) { v._cat = true; v.cat = c.cat; v.sub = c.sub; v.of = c.of || v.of; if (c.why) v.why = c.why; if (c.tax) v.tax = c.tax; const t = P.v2.cats = P.v2.cats || {}; t[c.cat] = (t[c.cat] || 0) + 1; } }
    const ans = yield v; r = g.next(ans);
  }
  return r.value;
};
// ---------- 분류 체계: 장면마다 다섯 축 ----------
// 1 갈래 cls  필수(무게 5, 맞으면 확률·상한 없이 온다) · 메인 스토리(원정 묶음) · 직업(생업이 맞아야 온다) · 문파(소속이 맞아야 온다) · 서브 스토리 · 인연 · 공통
// 2 꼴 form   암시형(고를 것 없이 앞일을 비춘다) · 연계형(같은 사람이 단계를 이어 나온다) · 분기형(고른 것이 뒤 장면을 바꾼다)
//             · 회수형(앞에서 고른 것을 거둬들인다) · 단발형
// 3 단계 sub  원정은 전조 → 출정 → 행군 → 현장 → 여파
// 4 연관 who  지역·처지·소속·편·직책·경지·명성·악명·풍모·특성·생업·나이·태생
// 5 무게 rank 1~5
const SRC = {}; for (const a of ARCS) SRC[a.id] = [a.text, a.lead, a.ok, ...(a.opts || []).flatMap(o => [o.t, o.out, o.if, o.wonT, o.lostT])].filter(f => typeof f === 'function').map(String).join('\n');
const READ = new Set(); for (const a of ARCS) { for (const k of a.need || []) READ.add(k.replace(/^!/, '').split(':')[0]); for (const m of SRC[a.id].matchAll(/af(?:\.|\[')([a-z_0-9]+)/g)) READ.add(m[1].split(':')[0]); for (const m of SRC[a.id].matchAll(/flag\('([a-z_0-9]+)/g)) READ.add(m[1].split(':')[0]); }
for (const a of ARCS) {
  const w = a.who || {};
  if (!a.cls) a.cls = (a.rank || 0) >= 5 ? '필수' : w.job ? '직업' : a.camp ? '메인 스토리' : w.fid && !w.start && !w.at ? '문파' : '서브 스토리';
  if (!a.form) {
    const sets = (a.opts || []).flatMap(o => [o.fx, o.won, o.lost, o.ok, o.ng].filter(Boolean).flatMap(x => [].concat(x.flag || [])));
    a.form = a.npc && a.npc.keep ? '연계형'
      : (a.need && a.need.length) || /af(\.|\[)|flag\(/.test(SRC[a.id]) ? '회수형'
      : READ.has(a.id) || sets.some(k => READ.has(k)) ? '분기형'
      : !(a.opts || []).length || a.sub === '전조' ? '암시형' : '단발형';
  }
}
V2.FORMS = ['암시형', '연계형', '분기형', '회수형', '단발형'];
V2.ARCS = ARCS;
V2.arcEligible = (P, X, a) => eligible(P, X, a); // 점검용(tools/checks/check_war_seats.cjs)
V2.arcWhoOk = (P, a, atScene) => whoOk(P, a, atScene);
V2.ARC_BY_ID = BY_ID;
})(typeof window !== 'undefined' ? window : globalThis);
