// 세계 사건: 세계 층(src/engine/world/worldgen.js)의 갈등·은원·인연이 생에 닿는 갈림길. 설계: docs/design/world/v3-world-story.md 11장.
//  사건 정의는 src/data/world/wev_*.js가 G.WORLDEVENTS에 넣는다. 이 파일은 고르기·보여 주기·결과 적용만 한다.
//  - 계기(on): arc(올해 장면이 난 갈등), tie(나와 은원·인연이 있는 세계 사람), wtie(가까운 세계 사람끼리 맺은 인연·원한),
//    person(내 소속 안의 사람과 그 욕심), site(배치물), later(지난 선택이 남긴 뒷일, 정해진 해에 온다)
//  - 한 해에 지난 선택의 뒷일은 모두, 새 사건은 하나까지. 같은 사건은 한 생에 한 번(again: true면 다시)
//  - 나와 세계 사람 사이의 은원은 P.wgTies에 둔다. 그 사람이 생의 인물(WGL.face)이 되면 관계 축(src/engine/relationships/relationships.js)에도 적는다
//  - 글에 숫자를 쓰지 않는다. 사람 이름 뒤 조사는 x.J로 붙인다
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const WEV = LIFE.WEV = {};
const DEFS = G.WORLDEVENTS = G.WORLDEVENTS || [];
const WG = () => G.WORLDGEN;
const I = () => LIFE._in;
const ON = new Set(['arc', 'tie', 'wtie', 'person', 'site', 'later']);
WEV.ON = ON;
WEV.defs = () => DEFS;
WEV.byId = id => DEFS.find(d => d.id === id) || null;

const live = (w, p) => !!p && !p.dead && !p.gone && w.F[p.fid] && w.F[p.fid].alive;
function mine(P) { const s = new Set(); if (P.member) s.add(P.member.fid); if (P.force && P.force.wid) s.add(P.force.wid); return s; }
function dist(a, b) { const x = G.PLACES2[a], y = G.PLACES2[b]; return x && y ? Math.hypot(x.x - y.x, x.y - y.y) : 999; }
const pn = id => (G.PLACES2[id] || {}).n || '그 고을';

// ---------- 나와 세계 사람 사이 ----------
// k: 은(그가 내게 진 은혜) · 빚(내가 그에게 진 은혜) · 원(그가 내게 품은 원한) · 원수(내가 그에게 품은 원한) · 의형제 · 정(마음을 준 사이)
const TIE_K = ['은', '빚', '원', '원수', '의형제', '정'];
WEV.TIE_K = TIE_K;
// 은원 → 인연 이름(생의 인연에 쓰는 말). 원수도 악연으로 둔다: 생의 원수는 복수 사건을 부르므로 그쪽 일로 남긴다
const TIE_REL = { 은: '은혜 입은 이', 빚: '은인', 원: '악연', 원수: '악연', 의형제: '의형제', 정: '정인' };
function addTie(P, pid, k, why) {
  if (!TIE_K.includes(k)) throw new Error('worldevents: 모르는 은원 ' + k);
  const w = P.world, p = WG().person(w, pid); if (!p) return null;
  const L = P.wgTies = P.wgTies || [];
  let t = L.find(x => x.pid === pid && x.k === k);
  if (t) { t.y = P.year; t.n = (t.n || 1) + 1; if (why) t.why = why; }
  else { t = { pid, k, why: why || '', y: P.year, y0: P.year, fid: p.fid, n: 1 }; L.push(t); }
  // 원한과 은혜가 같은 사람에게 겹치면 나중 것이 앞선 것을 덜어 낸다
  if (k === '은') { const o = L.find(x => x.pid === pid && x.k === '원'); if (o) o.n = (o.n || 1) - 1; }
  if (k === '원') { const o = L.find(x => x.pid === pid && x.k === '은'); if (o) o.n = (o.n || 1) - 1; }
  P.wgTies = L.filter(x => (x.n || 1) > 0);
  // 은원이 생긴 세계 사람은 인연에도 오른다(사람 카드에서 찾을 수 있게). 원한은 갈등과 원한 칸으로
  let n = (P.bonds || []).find(b => b.wp === pid);
  if (!n && !p.dead && LIFE.WGL) {
    n = LIFE.WGL.face(P, pid, TIE_REL[k]);
    if (n && (k === '원' || k === '원수')) n.bond = Math.min(n.bond || 0, -30);
    else if (n && (k === '의형제' || k === '정')) n.bond = Math.max(n.bond || 0, 40);
  }
  if (n && LIFE.REL) {
    const d = k === '은' ? { trust: 12, affection: 6 } : k === '빚' ? { respect: 6 } : k === '원' ? { resentment: 20 } : k === '원수' ? { resentment: 8 } : k === '의형제' ? { trust: 20, affection: 15, loyalty: 10 } : { affection: 20, openness: 10 };
    LIFE.REL.record(P, n, 'world', d, why ? `${P.age}세: ${why}` : '');
  }
  return t;
}
WEV.addTie = addTie;
WEV.ties = (P, k) => (P.wgTies || []).filter(t => !k || t.k === k);
WEV.tieOf = (P, pid, k) => (P.wgTies || []).find(t => t.pid === pid && (!k || t.k === k)) || null;

// 조사: 생의 J(이가·을를·은는·과와)에 이었·으로·이라·이나를 더한다
function josa(w, p) {
  w = String(w ?? ''); const ch = w[w.length - 1] || '', c = ch.charCodeAt(0) - 0xac00, b = c >= 0 && c < 11172 && c % 28 !== 0;
  if (p === '이었') return w + (b ? '이었' : '였');
  if (p === '으로') return w + (b && c % 28 !== 8 ? '으로' : '로');
  if (p === '이라') return w + (b ? '이라' : '라');
  if (p === '이나') return w + (b ? '이나' : '나');
  if (p === '아야') return w + (b ? '아' : '야');
  return I().J(w, p);
}
WEV.J = josa;
// ---------- 문맥 ----------
function baseX(P) {
  const i = I(), w = P.world;
  const x = {
    P, i, w, W: w.wg, J: josa, year: P.year, age: P.age, realm: P.realm,
    member: !!P.member, myF: P.member ? w.F[P.member.fid] : null,
    pn, place: pn(P.place), home: pn(P.home || P.place),
    // 그 세력 이름까지 붙인 사람 이름, 자리만 붙인 이름
    nm: p => p ? `${(w.F[p.fid] || {}).n ? w.F[p.fid].n + '의 ' : ''}${WG().disp(w, p)}` : '그 사람',
    short: p => p ? WG().disp(w, p) : '그 사람',
    bare: p => p ? p.n : '그 사람',
    fn: fid => (w.F[fid] || {}).n || '그쪽',
    stat: s => i.baseOf ? i.baseOf(P, s) : 50,
    has: k => !!(P.wgMem && P.wgMem[k]),
    memY: k => (P.wgMem && P.wgMem[k]) || null,
    tieTo: (pid, k) => WEV.tieOf(P, pid, k),
    ago: y => { const d = P.year - y; return d <= 1 ? '지난해' : d <= 4 ? '몇 해 전' : d <= 10 ? '여러 해 전' : '오래전'; },
    facts: p => p ? WG().facts(w, p.id) : null,
    man: p => !(p && /소저|낭자|부인|여협|선자|사태|비구니/.test(WG().disp(w, p))),
    R: () => P.R(),
    pick: a => a[Math.floor(P.R() * a.length)],
  };
  return x;
}
function sideOf(P, a) { const m = mine(P); if (m.has(a.a)) return 'a'; if (a.b && m.has(a.b)) return 'b'; return null; }

// 계기마다 이 해의 후보 문맥을 모은다
function contexts(P, evs) {
  const w = P.world, out = [], m = mine(P);
  const B = () => baseX(P);
  // 갈등: 올해 장면이 난 것. 내 소속이 걸렸거나, 그 자리가 내 둘레다
  const seen = new Set();
  for (const e of evs) {
    if (!e.lay || !e.arc || seen.has(e.arc)) continue;
    const a = WG().arc(w, e.arc); if (!a || a.blind) continue;
    seen.add(e.arc);
    const sd = sideOf(P, a), place = a.pl || (w.F[a.a] || {}).home;
    const d = Math.min(dist(place, P.place), dist(place, P.home || P.place));
    if (!sd && d > 60) continue;
    const x = B(); x.on = 'arc'; x.a = a; x.e = e; x.k = a.k; x.st = a.st; x.done = !!a.done; x.how = a.how;
    x.A = w.F[a.a]; x.B = a.b ? w.F[a.b] : null; x.pa = WG().person(w, a.pa); x.pb = WG().person(w, a.pb);
    x.side = sd ? 'mine' : 'near'; x.near = d;
    if (sd) { x.myF = sd === 'a' ? x.A : x.B; x.foeF = sd === 'a' ? x.B : x.A; x.me = sd === 'a' ? x.pa : x.pb; x.foe = sd === 'a' ? x.pb : x.pa; }
    x.arcPlace = pn(place); x.why = a.whyT || a.why || '';
    x.truth = e.tr || null; x.seesTruth = !!(e.tr && LIFE.WGL && LIFE.WGL.sees(P, e));
    out.push(x);
  }
  // 나와 은원·인연이 있는 사람
  for (const t of P.wgTies || []) {
    const p = WG().person(w, t.pid); if (!live(w, p)) continue;
    const x = B(); x.on = 'tie'; x.t = t; x.k = t.k; x.p = p; x.pf = w.F[p.fid];
    x.pArcs = WG().liveArcs(w, p.fid).filter(a => !a.blind);
    x.n = (P.bonds || []).find(b => b.wp === p.id) || null;
    out.push(x);
  }
  // 가까운 세계 사람끼리의 인연·원한(새로 맺었거나 숨은 것)
  for (const t of WG().ties(w)) {
    if (P.year - t.y > 3) continue;
    const p1 = WG().person(w, t.a), p2 = WG().person(w, t.b); if (!live(w, p1) || !live(w, p2)) continue;
    const inMine = m.has(p1.fid) || m.has(p2.fid);
    const d = Math.min(dist(w.F[p1.fid].home, P.place), dist(w.F[p2.fid].home, P.place));
    if (!inMine && d > 70) continue;
    const x = B(); x.on = 'wtie'; x.t = t; x.k = t.k; x.p1 = p1; x.p2 = p2; x.F1 = w.F[p1.fid]; x.F2 = w.F[p2.fid]; x.side = inMine ? 'mine' : 'near';
    x.arc = t.from ? WG().arc(w, t.from) : null;
    out.push(x);
  }
  // 내 소속 안의 사람(욕심·빚·몸)
  if (P.member) for (const p of WG().people(w, P.member.fid)) {
    // 한 사람에게 처지가 여럿일 수 있다(벽에 막힌 장로가 다치기도 한다): 처지마다 문맥을 하나씩 낸다
    const ks = [p.want && p.want.k, p.debt && '피값', p.body && p.body !== '멀쩡' && p.body].filter(Boolean);
    for (const k of ks.length ? ks : ['평소']) {
      const x = B(); x.on = 'person'; x.p = p; x.pf = w.F[p.fid]; x.k = k;
      x.debtTo = p.debt ? WG().person(w, p.debt.who) : null;
      out.push(x);
    }
  }
  // 배치물: 내 둘레에서 소문이 났거나, 누가 거두어 간 것
  for (const s of w.wg.sites) {
    if (s.state !== 'rumor' && s.state !== 'taken') continue;
    // 내가 거두었거나 내 소속이 거둔 것은 멀리 있어도 내 일이다
    const ours = s.state === 'taken' && (s.holder === 'player' || (P.member && s.holder === P.member.fid));
    if (!ours && dist(s.place, P.place) > 70) continue;
    const x = B(); x.on = 'site'; x.s = s; x.k = s.c; x.state = s.state; x.sitePlace = pn(s.place);
    x.holderF = s.holder && s.holder !== 'player' ? w.F[s.holder] : null; x.byP = s.byP ? WG().person(w, s.byP) : null;
    out.push(x);
  }
  return out;
}

// ---------- 고르기 ----------
function fits(P, d, x) {
  if (d.on !== x.on) return false;
  if (d.k && !d.k.includes(x.k)) return false;
  if (d.st && !d.st.includes(x.st)) return false;
  if (d.side && x.side && d.side !== 'any' && d.side !== x.side) return false;
  if (d.who === 'member' && !P.member) return false;
  if (d.who === 'free' && P.member) return false;
  if (d.age && (P.age < d.age[0] || P.age > d.age[1])) return false;
  if (d.realm && (P.realm < d.realm[0] || P.realm > (d.realm[1] ?? 99))) return false;
  if (P.v2 && [x.p, x.p1, x.p2, x.foe].some(p => p && p.n && (P.bonds || []).some(b => b.alive === false && b.name === p.n))) return false; // 내가 떠나보낸 사람이 살아서 찾아오지 않는다
  if (d.when) { try { if (!d.when(x)) return false; } catch (err) { return false; } }
  // 산문 안에 있는 몸에게는 내 소속의 일만 온다. 바깥 사람끼리의 은원·내게 원한 진 바깥 사람·바깥 배치물 소문은 산문을 넘어오지 않는다(2026-12-25 사용자: 화산 제자에게 종남 수석제자가 주막에서 원수의 길을 알아봐 달라고 했다).
  // 지난 선택의 뒷일(later)은 따로 온다
  if (x.on !== 'later' && LIFE.gateIn && LIFE.gateIn(P) && !ourCtx(P, d, x)) return false;
  if (LIFE.LAND && P.v2 && !LIFE.LAND.world(P, x)) return false; // 먼 집의 사람은 까닭 없이 이 고을에 나타나지 않는다(src/engine/world/land.js)
  if (LIFE.CAUSE && !LIFE.CAUSE.world(P, d, x)) return false; // 나와 끈이 없는 집의 사람이 나를 짚어 찾아오지 않는다(src/engine/events/cause.js)
  return true;
}
function ourCtx(P, d, x) {
  if (d.who === 'member' || x.side === 'mine' || x.on === 'person') return true;
  const fid = P.member && P.member.fid;
  if (x.on === 'tie') return !!(x.p && x.p.fid === fid) && x.k !== '원'; // 같은 문파 사람이 객잔 앞에서 원수로 기다리지는 않는다(docs/rules/cast.md N4)
  if (x.on === 'site') return !!(x.s && x.s.state === 'taken' && x.s.holder === fid);
  return false;
}
const busy = P => P.captivity || P.jail || P.closed || (P.road || P.chain && !P.chain.paused);

WEV.year = function* (P, evs) {
  if (!LIFE.WGL || !LIFE.WGL.on(P) || !P.alive || P.flags.quiet || P.age < 10 || busy(P)) return;
  const used = P.wgUsed = P.wgUsed || {};
  P.wgMem = P.wgMem || {};
  // 지난 선택이 남긴 뒷일: 때가 되면 온다
  const due = (P.wgLater || []).filter(l => l.due <= P.year);
  P.wgLater = (P.wgLater || []).filter(l => l.due > P.year);
  for (const l of due) {
    const d = WEV.byId(l.id); if (!d) continue;
    const x = baseX(P); x.on = 'later'; x.d = l.data || {}; x.from = l.from;
    for (const k of ['p', 'p1', 'p2', 'foe', 'me']) if (x.d[k]) x[k] = WG().person(P.world, x.d[k]);
    if (x.d.arc) x.a = WG().arc(P.world, x.d.arc);
    if (!fits(P, d, x)) continue;
    yield* run(P, d, x); if (!P.alive) return;
  }
  // 새 사건: 한 해 하나까지, 가까울수록 자주
  if (P.wgEvY === P.year) return;
  const xs = contexts(P, evs), cand = [];
  if (WEV.ctxSpy) WEV.ctxSpy(P, xs);
  for (const x of xs) for (const d of DEFS) {
    if (d.on === 'later' || (used[d.id] && !d.again)) continue;
    if (d.again && used[d.id] && P.year - used[d.id] < (d.gap || 6)) continue;
    if (!fits(P, d, x)) continue;
    cand.push([d, x, (d.w || 1) * (x.side === 'mine' || x.on === 'tie' || x.on === 'person' ? 2 : 1) * (P.v2 && LIFE.TOWN ? LIFE.TOWN.wev(P, d) : 1)]); // 고을에 있는 갈래의 일이 먼저 온다(src/engine/world/townyear.js)
  }
  if (!cand.length) return;
  // 점검 도구(tests/checks/check_worldevents.js)는 아직 안 나온 사건을 먼저, 빠짐없이 부른다
  if (WEV.prefer) { const pf = cand.filter(c => !WEV.prefer.has(c[0].id)); if (pf.length) { cand.length = 0; cand.push(...pf); } }
  const gap = P.year - (P.wgLastEv || -99);
  const tied = cand.some(c => c[1].side === 'mine' || c[1].on === 'tie' || c[1].on === 'person'); // 나와 줄이 닿은 일이 아니면 더 드물게(2026-12-26)
  if (!WEV.prefer && P.R() > (!P.v2 ? (gap >= 3 ? 0.7 : gap >= 2 ? 0.45 : 0.2) : (gap >= 3 ? 0.55 : gap >= 2 ? 0.25 : 0.06) * (tied ? 1 : 0.5)) * (P.v2 && LIFE.TOWN ? LIFE.TOWN.yield(P) : 1)) return; // 고을의 일이 오는 해에는 바깥 세상의 일이 자리를 비켜 준다
  // 사건 하나를 먼저 고르고 그 사건이 맞는 문맥 가운데 하나를 고른다.
  // 문맥이 많은 사건(은원·갈등이 여럿)이 후보를 여러 칸 차지해 드문 사건을 밀어내지 않게 한다
  const byD = new Map(); for (const c of cand) { const g = byD.get(c[0]); if (g) { g.l.push(c); g.w = Math.max(g.w, c[2]); } else byD.set(c[0], { l: [c], w: c[2] }); }
  if (WEV.seen) WEV.seen(P, [...byD.keys()].map(d => d.id));
  const gs = [...byD.values()]; let tot = gs.reduce((s, g) => s + g.w, 0), r = P.R() * tot, pg = gs[0];
  for (const g of gs) { r -= g.w; if (r <= 0) { pg = g; break; } }
  let t2 = pg.l.reduce((s, c) => s + c[2], 0), r2 = P.R() * t2, pick = pg.l[0];
  for (const c of pg.l) { r2 -= c[2]; if (r2 <= 0) { pick = c; break; } }
  P.wgEvY = P.year;
  yield* run(P, pick[0], pick[1]);
};

// 고르기 전의 글에 나오는 따옴표는 남의 말이다. 내 말은 고른 뒤에만 나온다. 「내가 물었다.」처럼 바로 앞에 적은 것만 내 말로 둔다.
// 표식(U+2060)이 없으면 「내가 못 본 척 지나갔다. "그날 지나가신 분이죠?"」의 말하는 사람이 나로 읽혔다. by를 적으면 이름칸에 그 호칭을 쓴다
const othersSay = (t, by) => String(t).replace(/"(?!\u2060)([^"]{2,})"/g, (m, q, at, all) => { if (/(?:^|[.!?"]\s*)(?:내가|나는)[^.!?"]*(?:말했|물었|답했|대답했|외쳤|불렀|일렀)다\.\s*$/.test(all.slice(0, at))) return m; if (by) LIFE.SAID.push({ t: q, who: by, n: null }); return `"\u2060${q}"`; });
const w0 = P => P.world;
// 같은 사건이라도 산문이 없는 집(방회, 정보 조직, 표국, 관아)에서는 산을 내려가지 않는다(2026-12-26: 흑수방 사람이 봉투를 품고 산을 내려갔다)
const TOWNY = new Set(['gang', 'info', 'guard', 'escort', 'beggar', 'league', 'clan', 'assassin', 'shadow']), HOUSE = [[/산 아래 약방/g, '뒷골목 약방'], [/산을 내려간다/g, '거리로 나선다'], [/산을 내려가 /g, '문을 나가 '], [/산을 내려갔/g, '문을 나갔'], [/산 아래/g, '문밖']];
const atHome = (P, d, x, t) => P.v2 && d.who === 'member' && x.myF && TOWNY.has(x.myF.lad) ? HOUSE.reduce((s, [a, b]) => s.replace(a, b), String(t)) : t;
function* run(P, d, x) {
  const i = I();
  (P.wgUsed = P.wgUsed || {})[d.id] = P.year; P.wgLastEv = P.year;
  const fx = makeFx(P, x, d);
  if (d.act) { // 글은 장면 형식(src/data/scenes/act_world.js)이 짓고, 여기 정의는 때·사람·값만 정한다
    x.fx = fx;
    const at = () => { const l = P.log[P.log.length - 1]; return l ? l.lines : []; }, L0 = at(), n0 = L0.length;
    if (WEV.prefer) WEV.prefer.add(d.id);
    yield* LIFE.ACT.run(P, { id: d.act, n: d.ask, arg: Object.assign({ x }, d.arg(x)) }, P.month);
    if (WEV.out) for (const l of at() === L0 ? L0.slice(n0) : at()) WEV.out(l.t || l.text || '', d.id);
    if (WEV.spy) WEV.spy(P, d, x, 0);
    return;
  }
  const text = othersSay(atHome(P, d, x, d.text(x)), typeof d.by === 'function' ? d.by(x) : d.by);
  const opts = d.opts.filter(o => { try { return !o.if || o.if(x); } catch (e) { return false; } });
  if (!opts.length) return;
  // 사건 창의 그림: 사건이 정한 사람(d.who), 없으면 그 사건의 주인공 세계 사람
  let who = null; try { const wp = d.who ? d.who(x) : (x.p || x.p1 || x.foe || (x.on === 'arc' ? x.pa : null)); if (wp && wp.id != null && w0(P).wg.people[wp.id] === wp) who = LIFE.WGL.look(P, wp.id); } catch (e) { who = null; }
  const ch = yield { who: who || undefined, ask: typeof d.ask === 'function' ? d.ask(x) : (d.ask || '세상 일'), text, month: P.month, noVar: d.plain || undefined, keepTalk: d.plain || undefined, options: opts.map(o => [atHome(P, d, x, typeof o.t === 'function' ? o.t(x) : o.t), (typeof o.hint === 'function' ? o.hint(x) : o.hint) || '']) };
  let c2 = ch; if (WEV.choose) c2 = WEV.choose(P, d, opts.map(o => d.opts.indexOf(o)), ch); // 점검 도구가 갈래를 고루 지나게 한다
  const o = opts[Math.max(0, Math.min(opts.length - 1, c2 | 0))];
  i.say(P, text, 'world');
  i.say(P, `▸ ${atHome(P, d, x, typeof o.t === 'function' ? o.t(x) : o.t)}`, 'pick');
  if (WEV.out) { WEV.out(text, d.id); WEV.out(typeof o.t === 'function' ? o.t(x) : o.t, d.id); }
  (P.wgPicks = P.wgPicks || []).push({ id: d.id, y: P.year, o: opts.indexOf(o) });
  if (WEV.prefer && !WEV.choose) WEV.prefer.add(d.id);
  if (WEV.spy) WEV.spy(P, d, x, d.opts.indexOf(o));
  if (o.go) yield* o.go(x, fx);
}
WEV.run = run;

// ---------- 결과 ----------
function makeFx(P, x, d) {
  const i = I(), w = P.world;
  const pid = p => typeof p === 'string' ? p : p && p.id;
  const fx = {
    say: (t, c = 'act') => { if (WEV.out) WEV.out(t, d.id); i.say(P, atHome(P, d, x, t), c); },
    // 고른 뒤에 한 번 더 묻는다(전개 → 뒤집힘 → 맺음). 고른 칸의 번호를 돌려준다. 도입·선택지 글은 기록에도 남긴다
    ask: function* (title, text, L) {
      const v = yield { ask: title, text: atHome(P, d, x, text), month: P.month, noVar: true, keepTalk: true, options: L.map(t => [atHome(P, d, x, t), '']) };
      const k = Math.max(0, Math.min(L.length - 1, v | 0));
      fx.say(text, 'world'); fx.say(`▸ ${L[k]}`, 'pick'); return k;
    },
    check: (s, dc, extra = 0) => !!i.check(P, s, dc, extra, 'wev:' + d.id).ok,
    nudge: (dir, arc) => { const a = arc || x.a; if (a) WG().nudge(w, a.id, dir); },
    help: (amt, fid, arc) => { const a = arc || x.a, f = fid || (x.myF && x.myF.id); if (a && f) WG().help(w, a.id, f, amt); },
    calm: arc => { const a = arc || x.a; return a ? WG().calmArc(w, a.id, P.year) : false; },
    face: (p, rel) => p ? LIFE.WGL.face(P, pid(p), rel) : null,
    tie: (p, k, why) => p ? addTie(P, pid(p), k, why) : null,
    wtie: (a, b, k, why, o) => WG().addTie(w, pid(a), pid(b), k, why, o),
    cutWtie: (a, b, k) => WG().cutTie(w, pid(a), pid(b), k),
    // 세계 사람과 싸운다. 경지 차가 너무 크면 그 사람 대신 그 세력의 무사가 나온다
    fight: function* (p, why, o = {}) {
      let n = null;
      // 세계 사람인지는 세계 층 명부로 가린다(생의 인물도 fid를 가질 수 있다)
      const isW = p && p.id != null && w.wg && w.wg.people[p.id] === p;
      if (isW && !p.dead) {
        const f = w.F[p.fid];
        n = p.realm <= P.realm + (o.up ?? 1) ? LIFE.WGL.face(P, p.id, o.rel) : null;
        if (!n) n = i.makeNpc(P, `${f ? f.n + '의 ' : ''}무사`, o.band || [0, 1], f && i.facDef(f.id) ? { fac: i.facDef(f.id) } : {});
      } else n = p || i.makeNpc(P, o.label || '낯선 자', o.band || [0, 1]);
      const r = yield* i.fightAsk(P, n, why || '싸움', Object.assign({ lethal: false }, o.opts || {}));
      return Object.assign({ n }, r || {});
    },
    npc: (label, band, fid) => i.makeNpc(P, label, band || [0, 1], fid && i.facDef(fid) ? { fac: i.facDef(fid) } : {}),
    fame: v => i.addFame(P, v), infamy: v => i.addFame(P, v, 'infamy'),
    money: v => { P.wealth = Math.max(0, (P.wealth || 0) + v); },
    merit: v => { P.merit = (P.merit || 0) + v; },
    rep: (fid, v) => { if (fid) i.repAdd(P, fid, v); },
    hurt: (lv, why) => i.hurtMe(P, lv, { why: why || d.id }),
    // 세계 사람의 몸: 다침·중독·죽음(정해진 인물은 죽지 않는다)
    harm: (p, h) => { const q = typeof p === 'string' ? WG().person(w, p) : p; if (!q || q.dead) return; if (h === '죽음' && !q.fixed) q.dead = P.year; else q.body = h === '죽음' ? '다침' : h; },
    heal: p => { const q = typeof p === 'string' ? WG().person(w, p) : p; if (q && !q.dead) q.body = '멀쩡'; },
    clearDebt: p => { const q = typeof p === 'string' ? WG().person(w, p) : p; if (q) q.debt = null; },
    reveal: (secretArc, by) => WG().reveal(w, secretArc, P.year, by === undefined ? P.name : by),
    later: (id, yrs, data) => { if (!WEV.byId(id)) throw new Error('worldevents: 뒷일 ' + id + ' 없음'); const dd = {}; for (const [k, v] of Object.entries(data || {})) dd[k] = v && typeof v === 'object' && v.id ? v.id : v; (P.wgLater = P.wgLater || []).push({ id, due: P.year + Math.max(1, yrs | 0), data: dd, from: d.id }); },
    mem: (k, v) => { (P.wgMem = P.wgMem || {})[k] = v ?? P.year; },
    lore: (t, o = {}) => { const e = { id: 'p' + (w.wg.next++), y: P.year, k: '생', t, lay: true, place: P.place, by: 'player' }; Object.assign(e, o); w.wg.lore.push(e); return e; },
    win: r => !!(r && r.win),
  };
  return fx;
}
WEV.fx = makeFx;
WEV.contexts = contexts;
WEV.fits = fits;
})(typeof window !== 'undefined' ? window : globalThis);
