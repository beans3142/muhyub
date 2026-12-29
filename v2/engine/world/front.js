// 판세(2026-12-29): 천마신교 · 사도련 · 무림맹이 철마다 한 번씩 정하고, 고을은 저마다 단계를 밟아 넘어간다. 자료 v2/data/front.js, 규칙 docs/rules/force.md · town.md. 검사 tools/checks/check_front.cjs
//  순서  노리는 판(AIM)에서 닿는 고을을 고른다 → 스며들기 · 문 열기 · 길 끊기 · 치기 가운데 하나를 쓴다 → 까닭을 적는다(why)
//  고을  t[고을] = { by 노리는 쪽, fid 쥘 세력, st 단계, since 철, k 스며든 정도, aid 와 준 지원, help 내가 보탠 것, burn 싸워서 넘어갔나 }
//  사건  큰 사건은 해가 아니라 조건(GATE)으로 난다. 밀리면 뒤에 이어지는 사건도 그만큼 밀린다(FR.due). v2/engine/v2.js의 v2Year가 묻는다
// 난수는 세계의 씨앗 · 철 · 고을에서 뽑는다. 난수줄을 쓰지 않는다
(function (G) {
'use strict';
const D = G.FRONT, LIFE = G.LIFE, W = G.V2_WORLD; if (!D || !LIFE || !W) return;
const FR = LIFE.FRONT = {}, WAR0 = 1512, WAR1 = 1518;
const hash = s => LIFE.PS ? LIFE.PS.hash(s) / 4294967296 : 0.5, BIGS = {}; for (const e of W.BIG) BIGS[e.id] = e;
const CHAIN = new Set(W.BIG.filter(e => e.y >= WAR0 && e.y <= WAR1).map(e => e.id)); // 1차 무림대전에 매인 사건. 하나가 밀리면 함께 밀린다
const st = X => X.fr = X.fr || { t: {}, own: {}, mem: {}, why: [], log: [], gate: {} };
FR.st = st; FR.CHAIN = CHAIN;
const rnd = (X, k) => hash(`${X.seed}|판세|${k}`), fired = (X, id) => X.firedSet[id] != null, some = (X, l) => [].concat(l || []).some(id => fired(X, id));
const live = (ctx, nm) => { const p = G.V2_PEOPLE.find(x => x.name === nm), q = p && ctx.v2.people[p.id]; return !!q && q.diedY == null && !q.turned && p.born <= ctx.v2.year - 15; };
const road = p => { const T = LIFE.LAND && LIFE.LAND.town(p); return T ? T.road : []; };
// ---------- 땅 ----------
const TERR = {}; FR.terrain = p => TERR[p] || (TERR[p] = (() => { const q = G.PLACES2[p] || {}, b = LIFE.LAND && LIFE.LAND.biome ? String(LIFE.LAND.biome(p) || '') : ''; return q.t === '산' || /산$|고개/.test(b) ? '산' : /오아시스|사막|벌판|모래/.test(b) ? '사막' : q.t === '물' || /강|물|늪|협곡|나루/.test(b) ? '물' : '들'; })());
const WEST = new Set(D.AIM.filter(a => ['hexi', 'longyou'].includes(a.id)).flatMap(a => a.towns)); // 작은 문파들이 손을 잡으면 함께 버티는 곳
// 버티는 힘: 거기 앉은 문파, 관문과 성벽, 와 준 지원, 내가 보탠 것
const guard = (ctx, p) => (G.FACTIONS || []).filter(f => f.at === p && !f.bang && f.t !== '마' && ctx.F[f.id] && ctx.F[f.id].alive && !['준멸문', '멸문'].includes(ctx.v2.state[f.id])).reduce((a, f) => a + 0.45 * (f.prestige || 0), 0);
const hold = FR.hold = (ctx, p) => { const e = st(ctx.v2).t[p] || {}; return Math.max(0.15, 0.55 + guard(ctx, p) + ({ 관문: 0.35, 성: 0.25, 산: 0.15 }[(G.PLACES2[p] || {}).t] || 0) + (e.aid || 0) + (e.help || 0) + (st(ctx.v2).turn && st(ctx.v2).turn.union && WEST.has(p) ? 0.55 : 0) - (e.worn || 0)); };
const now = X => X.year * 4 + (st(X).s || 0);
const mind = (ctx, who) => { const M = D.MIND[who], a = M.adv.find(n => live(ctx, n)), v = (M.van || []).find(n => live(ctx, n)); return Object.assign({ who: a || v || '수장', adv: !!a, van: !!v }, a ? M.with : M.alone); };
// 큰 사건과 고을마다 까닭 한 줄을 남긴다. 소문과 점검에 쓴다
const note = (X, o) => { const S = st(X); S.why.push(Object.assign({ y: X.year, s: S.s }, o)); if (S.why.length > 160) S.why.shift(); };
const log = (X, p, k, way) => { const S = st(X); S.log.push({ y: X.year, s: S.s, p, k, way: way || '' }); if (S.log.length > 240) S.log.shift(); };
const set = (X, p, e, k, way) => { e.st = k; e.since = now(X); log(X, p, k, way); };
const mine = (ctx, p, by) => { const S = st(ctx.v2), o = ctx.owner[p], e = S.t[p]; return S.own[p] ? !!e && e.by === by : by === 'demon' ? ['demon', 'v2_yeolsa'].includes(o) : ['sado', 'heishui', 'tiexue', 'v2_xuelang', 'heisha', 'river', 'nokrim'].includes(o); };
const reach = (ctx, p, by) => road(p).some(q => mine(ctx, q, by)); // 제 땅에서 길로 이어져야 칠 수 있다(P2)
// 싸워서든 문을 열어서든 넘어갔다
function take(ctx, p, way) {
  const X = ctx.v2, S = st(X), e = S.t[p]; if (!e) return; S.own[p] = e.fid; e.burn = way === '싸움'; e.way = way; e.aid = 0; e.worn = 0; set(X, p, e, '넘어감', way); scar(X, p, e);
}
// 내 생의 땅에 자국을 남긴다. 싸운 고을은 마을이 타고, 문을 연 고을은 갈라진다(L6)
function scar(X, p, e) { const P = X.P; if (!P || !P.v2 || !LIFE.LAND) return; const T = LIFE.LAND.town(p); if (T) T.vil.forEach((v, i) => { if (e.burn || i === 0) LIFE.LAND.change(P, v, { mood: -1 }); }); }
function back(ctx, p, k) { const X = ctx.v2, S = st(X), e = S.t[p]; if (!S.own[p] && !(e && e.st === '에워쌈')) return; const had = !!S.own[p]; delete S.own[p]; if (e) { e.help = 0; set(X, p, e, had ? '되찾음' : '물러남'); if (!had) delete S.t[p]; } }
// ---------- 한 철: 노리는 쪽 ----------
const open = (X, a) => fired(X, a.on) && !(a.off && fired(X, a.off)) && (!a.late || X.year >= X.firedSet[a.on] + a.late);
function strike(ctx, by) {
  const X = ctx.v2, S = st(X), m = mind(ctx, by), T = now(X), A = D.AIM.filter(a => a.by === by && open(X, a)); if (!A.length) return;
  if (by === 'demon' && (!ctx.F.demon || !ctx.F.demon.alive || X.state.demon === '준멸문')) return;
  const hot = !!ctx.F[by].war, yrs = hot ? X.year - ctx.F[by].war.since : 0, slots = !hot ? 0 : by === 'demon' ? (yrs >= 2 ? 4 : 2) : 2;
  const C = []; for (const a of A) a.towns.forEach((x, i) => { const [p, f] = x.split(':'), fid = f || by, e = S.t[p]; if (S.own[p] || ctx.owner[p] === fid || X.P && X.P.force && X.P.force.wid === ctx.owner[p] || e && e.st === '되찾음' && T - e.since < 6) return;
    C.push({ p, fid, a, e, war: !a.war || some(X, a.war), v: 1 / (1 + i * 0.25) * (road(p).length > 4 ? 1.2 : 1) }); });
  // 스며들기는 멀어도 된다. 한 철에 한 곳씩, 전쟁 전에도 한다
  const soft = C.filter(c => !c.e || ['스며듦', '되찾음'].includes(c.e.st)).sort((x, y) => (y.v * (1 - S0(S, y.p, '스며듦', X)) + rnd(X, T + y.p) * 0.35) - (x.v * (1 - S0(S, x.p, '스며듦', X)) + rnd(X, T + x.p) * 0.35)).slice(0, hot ? 3 : 1);
  for (const c of soft) { let e = c.e; if (!e || e.st === '되찾음') { e = S.t[c.p] = { by, fid: c.fid, k: 0, help: 0 }; set(X, c.p, e, '스며듦'); note(X, { by, who: m.who, p: c.p, way: '스며듦', why: D.WHY.스며듦 }); }
    e.k += (hot ? m.adv ? 0.64 : 0.5 : m.adv ? 0.14 : 0.1) /* 전쟁 전에는 두 해쯤 걸린다 */ - 0.5 * Math.min(0.6, e.help || 0);
    if (e.k < -0.35) { log(X, c.p, '쫓아냄'); delete S.t[c.p]; S.mem[c.p + '|스며듦'] = X.year; } else if (e.k >= 1) set(X, c.p, e, '흔들림'); }
  if (!slots) return;
  // 문을 열게 하거나, 길을 끊거나, 친다. 닿는 고을만, 힘이 되는 만큼만(P7)
  const go = C.filter(c => c.war && c.e && ['흔들림', '에워쌈'].includes(c.e.st) && reach(ctx, c.p, by)).map(c => { const h = hold(ctx, c.p), at = (by === 'demon' ? 1.25 : 0.7) * (yrs >= 2 ? 1.25 : 1) * (S.tired ? 0.8 : 1); return Object.assign(c, { h, win: at / (at + h) }); }).sort((x, y) => (y.v + y.win * 1.5 + rnd(X, T + '|고름|' + y.p) * 0.3) - (x.v + x.win * 1.5 + rnd(X, T + '|고름|' + x.p) * 0.3)).slice(0, slots);
  for (const c of go) {
    const e = c.e, r = rnd(X, T + '|굴림|' + c.p), key = c.p + '|'; // 같은 고을에 같은 방법을 잇달아 쓰면 잘 통하지 않는다(P6)
    if (e.st === '흔들림') { const o = m.open * (1.25 - Math.min(1, c.h * 0.55)) * (1 - S0(S, c.p, '문엶', X)); if (r < o) { note(X, { by, who: m.who, p: c.p, way: '문엶', why: D.WHY.문엶 }); take(ctx, c.p, '문엶'); continue; }
      S.mem[key + '문엶'] = X.year; if (rnd(X, T + '|성미|' + c.p) < m.rush * 0.6 && r < o + c.win * 0.6) { note(X, { by, who: m.van ? D.MIND[by].van[0] : m.who, p: c.p, way: '침', why: D.WHY.침 }); ctx.F[by].pow *= 1 - 0.02 * m.waste; take(ctx, c.p, '싸움'); continue; }
      set(X, c.p, e, '에워쌈'); note(X, { by, who: m.who, p: c.p, way: '끊음', why: D.WHY.끊음 }); continue; }
    e.worn = (e.worn || 0) + 0.12 * m.siege; if (r < c.win * (0.55 + 0.25 * m.siege) * (1 - 0.5 * S0(S, c.p, '침', X))) { note(X, { by, who: m.who, p: c.p, way: '침', why: '버틸 것이 떨어진 때를 골랐다' }); ctx.F[by].pow *= 1 - 0.015 * m.waste; take(ctx, c.p, '싸움'); }
    else { S.mem[key + '침'] = X.year; ctx.F[by].pow *= 1 - 0.01 * m.waste; if (T - e.since >= 6 && (e.aid || 0) + (e.help || 0) >= 0.7) { S.mem[key + '스며듦'] = X.year; back(ctx, c.p); } }
  }
}
const S0 = (S, p, way, X) => { const y = S.mem[p + '|' + way]; return y == null ? 0 : Math.max(0, 0.6 - 0.2 * (X.year - y)); };
// ---------- 한 철: 맹 ----------
// 장로원은 늦게 정한다. 큰 문파의 사람이 걸리면 빨라지고, 이름 없는 고을은 차례가 밀린다(P4). 갇힌 사람이 있으면 그쪽으로 병력이 빠진다
function defend(ctx) {
  const X = ctx.v2, S = st(X), L = ctx.F.league, m = mind(ctx, 'league'), T = now(X); if (!L || !L.alive) return;
  for (const p in S.t) if (S.t[p].aid) S.t[p].aid = Math.max(0, S.t[p].aid - 0.12);
  const l = Object.keys(S.t).filter(p => S.t[p].st === '에워쌈'); if (!l.length) return; const yrs = L.war ? X.year - L.war.since : 0;
  const big = p => guard(ctx, p) >= 0.8, ok = l.map(p => ({ p, v: (big(p) ? 0.6 : 0) + rnd(X, T + '|지원|' + p) * 0.4 + (S.t[p].help || 0) * 0.5 })).sort((a, b) => b.v - a.v)[0], will = (S.turn && S.turn.merit ? 0.4 : 0.12) + 0.12 * yrs + (big(ok.p) ? 0.25 : 0) + 0.1 * m.see + (S.voice || 0);
  if (rnd(X, T + '|장로원') >= Math.min(0.85, will)) { note(X, { by: 'league', who: '장로원', p: ok.p, way: '늦음', why: D.WHY.늦음 }); return; }
  let p = ok.p; if (S.cage && S.t[S.cage.p] && l.includes(S.cage.p) && !S.cage.out) p = S.cage.p; // 갇힌 도련님을 구하러 간다. 다른 고을이 빈다
  S.t[p].aid = Math.min(1, (S.t[p].aid || 0) + 0.5); note(X, { by: 'league', who: m.who, p, way: '지원', why: S.cage && S.cage.p === p ? D.WHY.갇힘 : big(p) ? D.WHY.지원 : '버틴다는 소식이 장로원에 닿았다' });
}
// 이름 있는 집 사람은 죽이지 않고 가둔다(신도겸). 그 집이 맹을 대신 흔들어 준다
function cage(ctx) {
  const X = ctx.v2, S = st(X), T = now(X);
  if (S.cage && !S.cage.out) { if (T - S.cage.t >= 5 || !fired(X, 'war1') || S.t[S.cage.p] && !['에워쌈', '넘어감', '눌러앉음'].includes(S.t[S.cage.p].st)) S.cage.out = X.year; return; }
  if (S.cage || !ctx.F.demon || !ctx.F.demon.war || !live(ctx, '신도겸') || !live(ctx, '남궁현')) return; const p = Object.keys(S.t).find(q => S.t[q].st === '에워쌈' && (S.t[q].aid || 0) > 0); if (!p || rnd(X, T + '|갇힘') > 0.4) return;
  S.cage = { n: '남궁현', p, t: T, y: X.year }; note(X, { by: 'demon', who: '신도겸', p, way: '가둠', why: '이름 있는 집 사람을 쥐면 맹이 그쪽으로 끌려온다' }); log(X, p, '갇힘');
}
// 세계마다 다르게 서는 형편을 정한다. 내가 보탠 것(S.lean)이 있으면 그만큼 기운다
function turn(X) {
  const S = st(X); S.turn = S.turn || {};
  for (const [k, d] of Object.entries(D.TURN)) if (S.turn[k] == null && fired(X, d.on)) { S.turn[k] = rnd(X, '형편|' + k) < d.p + ((S.lean || {})[k] || 0) ? 1 : 0; note(X, { by: 'league', who: d.by, p: null, way: '형편', id: k, why: S.turn[k] ? d.why : d.no }); if (k === 'pactOut' && S.turn[k]) X.pactOut = X.year; }
}
FR.lean = function (P, k, n) { const S = P.world && P.world.v2 && st(P.world.v2); if (!S) return; S.lean = S.lean || {}; S.lean[k] = Math.max(-0.5, Math.min(0.8, (S.lean[k] || 0) + n * FR.weight(P))); };
// ---------- 한 철이 지난다 ----------
FR.season = function (ctx, s) {
  const X = ctx.v2, S = st(X); if (!LIFE.LAND) return; S.s = s; const T = now(X); turn(X);
  for (const p in S.t) { const e = S.t[p]; if (e.st === '넘어감' && T - e.since >= 4) set(X, p, e, '눌러앉음'); else if (e.st === '되찾음' && T - e.since >= 6) delete S.t[p]; else if (e.help) e.help *= 0.97; }
  strike(ctx, 'demon'); if (fired(X, 'sado_war') && !fired(X, 'sado_truce')) strike(ctx, 'sado'); cage(ctx); defend(ctx);
};
// 큰 사건이 난 자리를 판세에 옮긴다
FR.fired = function (ctx, id) {
  const X = ctx.v2, S = st(X); if (!LIFE.LAND) return; const by = id === 'tongguan_lost' || D.FALL[id] ? 'demon' : null;
  for (const p of D.FALL[id] || []) { S.t[p] = S.t[p] && S.t[p].by === by ? S.t[p] : { by, fid: 'demon', k: 1, help: 0 }; take(ctx, p, '싸움'); }
  const b = D.BACK[id]; if (b) for (const p of Object.keys(S.own)) { const e = S.t[p] || {}; if (typeof b === 'string' ? e.by === b.slice(1) : b.includes(p)) back(ctx, p); }
  if (typeof b === 'string') for (const p of Object.keys(S.t)) if (S.t[p].by === b.slice(1) && ['스며듦', '흔들림', '에워쌈'].includes(S.t[p].st)) delete S.t[p];
};
FR.own = X => st(X).own;
// ---------- 큰 사건의 때 ----------
// 때는 철로 센다. 뒤에 이어지는 사건은 앞 사건이 밀린 만큼 밀린다. 조건이 차지 않으면 한 철씩 기다리고, 기다릴 만큼 기다려도 안 되면 나지 않는다
const q0 = e => e.y * 4 + (e.s || 0), firedQ = (X, id) => { const f = X.fired.find(x => x.id === id); return f ? f.y * 4 + (f.s || 0) : null; };
const lag = (X, id) => { const e = BIGS[id]; if (!e || !CHAIN.has(id) || X.skipped[id]) return 0; const f = firedQ(X, id); if (f != null) return Math.max(0, f - q0(e)); return Math.max((st(X).gate[id] || {}).lag || 0, 0, ...[].concat((e.need || {}).after || []).map(k => lag(X, k))); };
FR.dueQ = (X, e) => q0(e) + (CHAIN.has(e.id) ? lag(X, e.id) : 0);
FR.due = (X, e) => Math.floor(FR.dueQ(X, e) / 4); FR.dueS = (X, e) => FR.dueQ(X, e) % 4;
// 이 철에 볼 사건인가. 앞 사건이 기다리는 중이면 함께 기다린다
// 전쟁 뒤의 사건(1518년)은 정해진 휴전이 나지 않게 되면 대신 날 휴전을 기다린다(v2/data/world.js W.INSTEAD). 끝내 없으면 나지 않는다
const later = (X, e) => e.y >= WAR1 && X.year <= 1545 && (X.firedSet.war1 != null || X.firedSet.war1_alt != null) && ((e.need || {}).after || []).some(id => X.skipped[id] && (W.INSTEAD || {})[id] && !fired(X, W.INSTEAD[id]) && !(id === 'luoyang_truce' && fired(X, 'dancheon')));
// 앞 사건이 연표보다 늦게 난 해의 수. 그 사건 뒤에 붙은 주연 장면의 때를 그만큼 늦춘다
FR.late = (X, a) => Math.max(0, ...[].concat(a.after || []).map(id => BIGS[id] && CHAIN.has(id) && fired(X, id) ? X.firedSet[id] - BIGS[id].y : 0));
FR.open = (X, e, y, s) => { const n = y * 4 + s; if (!CHAIN.has(e.id)) return q0(e) === n; if (FR.dueQ(X, e) > n) return false; if (((e.need || {}).after || []).some(id => FR.pending(X, id)) || later(X, e)) { st(X).gate[e.id] = Object.assign({ n: 0 }, st(X).gate[e.id], { lag: n - q0(e) + 1 }); return false; } return true; };
// 'go' 난다 · 'wait' 다음 철을 기다린다 · 까닭(글) 끝내 나지 않는다
FR.gate = function (ctx, e) {
  const X = ctx.v2, S = st(X), g = D.GATE[e.id]; if (!g || !LIFE.LAND || !CHAIN.has(e.id)) return 'go';
  const f = { X, owns: p => mine(ctx, p, 'demon'), count: (a, n) => D.AIM.find(x => x.id === a).towns.filter(p => { const t = S.t[p.split(':')[0]]; return mine(ctx, p.split(':')[0], 'demon') || t && D.STAGE.indexOf(t.st) >= n; }).length };
  if (g.test(f)) return 'go'; const q = S.gate[e.id] = Object.assign({ n: 0 }, S.gate[e.id]); q.n++; note(X, { by: 'demon', who: '형편', p: e.at, way: '밀림', why: g.why, id: e.id });
  if (q.n > g.wait) return g.why; q.lag = now(X) - q0(e) + 1; return 'wait';
};
// 앞 사건이 아직 기다리는 중인가
FR.pending = (X, id) => CHAIN.has(id) && !fired(X, id) && !X.skipped[id];
// 장면의 해(v2/data/arcs*.js, camps.js)는 연표의 해로 적혀 있다. 그 사건이 밀리거나 당겨진 만큼 함께 옮긴다(P12)
FR.shift = function (X, a) { const id = [].concat(a.of || [], a.after || [], a.before || []).find(k => BIGS[k] && CHAIN.has(k)); if (!id) return 0; const e = BIGS[id]; return (fired(X, id) ? X.firedSet[id] : FR.due(X, e)) - (e.y0 || e.y); };
FR.docLag = (X, id) => { const e = BIGS[id]; return e ? (fired(X, id) ? X.firedSet[id] : FR.due(X, e)) - (e.y0 || e.y) : 0; };
// ---------- 플레이어 ----------
// 내가 한 일은 내 크기만큼 닿는다(A4). 이름 없는 사람은 마을 하나, 절정과 이름난 사람은 고을 하나
FR.weight = P => Math.min(1, 0.25 + 0.09 * (P.realm || 0) + 0.12 * (LIFE.fameName ? LIFE.fameName(P).fs || 0 : 0));
FR.touch = function (P, p, n) { const X = P.world && P.world.v2, S = X && st(X), e = S && S.t[p]; if (!e) return; e.help = Math.max(-0.8, Math.min(1.2, (e.help || 0) + n * FR.weight(P))); if (e.st === '스며듦') e.k -= n * 0.6 * FR.weight(P); if (n > 0) (LIFE.TALE ? LIFE.TALE.eye : FR.seen)(P, e.by, n); }; // 저쪽은 소식이 닿은 뒤에야 안다(v2/engine/world/tales.js)
// 저쪽이 나를 아는 만큼(P9). 이름 없는 사람은 여간해서 눈에 띄지 않고, 조용히 지내면 잊는다. 0 모른다 · 1 이상하다 · 2 누구인가 · 3 쓸 만한가 · 4 막아야 한다 · 5 없애야 한다
FR.seen = function (P, by, n) { const S = st(P.world.v2), E = S.eye = S.eye || {}, x = E[by] = E[by] || { v: 0, y: P.year }; x.v = Math.min(6, x.v + n * FR.weight(P) * 1.6); x.y = P.year; };
FR.eye = function (P, by) { const S = P.world && P.world.v2 && P.world.v2.fr, x = S && S.eye && S.eye[by]; return x ? Math.min(5, Math.floor(Math.max(0, x.v - Math.max(0, P.year - x.y - 1) * 0.5))) : 0; };
FR.voice = function (P, n) { const S = st(P.world.v2); S.voice = Math.max(-0.2, Math.min(0.4, (S.voice || 0) + n * FR.weight(P))); };
FR.done = function (P, s, out, town) {
  const f = (s.fix || {})[out], S = P.world && P.world.v2 && st(P.world.v2); if (!f || !S) return; if (f.help) FR.touch(P, town, f.help); if (f.voice) FR.voice(P, f.voice); for (const k in f.lean || {}) FR.lean(P, k, f.lean[k]);
  if (f.cage && S.cage && !S.cage.out) { S.cage.out = P.year; S.cage.by = 'me'; FR.seen(P, 'demon', 1.5); } if (f.eye && S.eye && S.eye[s.front.by]) S.eye[s.front.by].v = Math.max(0, S.eye[s.front.by].v + f.eye); (S.mine = S.mine || []).push({ y: P.year, id: s.id, p: town, out });
};
FR.at = (P, p) => { const X = P.world && P.world.v2; return X && X.fr && X.fr.t[p] || null; };
// 지금 싸움이 가장 뜨거운 고을. 전선의 자리와 마을의 전쟁 배경이 이것을 본다
FR.hot = (X, by = 'demon') => { const S = X.fr; if (!S) return null; const l = Object.keys(S.t).filter(p => S.t[p].by === by && ['에워쌈', '넘어감'].includes(S.t[p].st)).sort((a, b) => S.t[b].since - S.t[a].since || (a < b ? -1 : 1)); return l[0] || null; };
const fill = (t, p) => t.replace(/\{p\}(이가|을를|은는|으로|가|를|는|로)?/g, (m, j) => { const n = G.PLACES2[p].n; return j ? LIFE._in.J(n, { 가: '이가', 를: '을를', 는: '은는', 로: '으로' }[j] || j) : n; });
FR.word = function (P, r) {
  const far = LIFE.REACH.dist(P.place, r.p), nearby = far <= 30, w = D.WORD[r.k]; if (!w) return null; const q = r.k === '넘어감' ? w[r.way] || w.싸움 : w, l = nearby ? (Array.isArray(q.near) ? q.near : q.near[FR.terrain(r.p)]) : q.far; return fill(l[Math.floor(hash(`${P.seed}|${r.y}|${r.p}|${r.k}`) * l.length)], r.p);
};
// 올해 있었던 일 가운데 가까운 것부터 많아야 둘. 스며드는 일은 가까이 살아야만 안다(L5)
FR.year = function (P) {
  const X = P.world && P.world.v2, S = X && X.fr; if (!S || !P.alive || P.age < 8) return; const seen = P.v2.frSaid = P.v2.frSaid || {}, R = LIFE.REACH.dist;
  const l = S.log.filter(r => r.y === P.year && D.WORD[r.k] && !seen[r.p + r.k]).map(r => ({ r, d: R(P.place, r.p) })).filter(x => ['스며듦', '흔들림', '쫓아냄'].includes(x.r.k) ? x.d <= 30 : x.d <= 60 || ['넘어감', '되찾음'].includes(x.r.k) && !(BIGFALL.has(x.r.p) && x.d > 30)).sort((a, b) => a.d - b.d).slice(0, 2);
  for (const { r, d } of l) { if (d > 60 && Object.values(seen).filter(y => y === P.year).length) continue; const t = FR.word(P, r); if (!t) continue; seen[r.p + r.k] = P.year; const mo = [3, 6, 9, 11][r.s || 0]; if (mo <= (P.month || 1)) LIFE._in.say(P, t, 'world', P.month || 1); else (P.v2.newsQ = P.v2.newsQ || []).push({ y: P.year, mo, t }); }
};
const BIGFALL = new Set(Object.values(D.FALL).flat()); // 큰 사건의 소식이 따로 오는 고을
})(typeof window !== 'undefined' ? window : globalThis);
