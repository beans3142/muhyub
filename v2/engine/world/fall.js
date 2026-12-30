// 천산이 무너진 뒤의 세상(2026-12-29). 자료 v2/data/fall.js, 장면 v2/data/fall_sits.js, 설계 docs/design/world/murim-fall.md, 검사 tools/checks/check_fall.cjs
//  X.fa { fill 혁천기를 덜 채운 몫 · mole 맹 안의 줄을 끊은 몫 · trust 문파 사이의 믿음 · blood 혈교를 줄인 몫(모두 0~1, 막는 쪽으로 쌓인다)
//         trail 달아난 혁천기를 여럿이 몰아붙인 몫 · early 강해지기 전에 내가 그를 끝낸 해
//         hunt [{ y, n, out }] · guard { 이름: 지켜 주는 해 } · keep { 문파: 지킨 해 } · fell { 문파: 꺾인 해 } · ev { 사건: 글 } · night held|saved|slain · flee 결전에서 이겼으나 혁천기가 달아난 해 · slain 내가 그를 끝낸 해 · end both|demon|back(놓쳐서 채우고 돌아왔다)|blood|none|headless|turned(교의 사람인 내가 혁천기를 꺾고 교주가 되었다) · await 내가 끼어 판가름을 기다리는 것 · log 까닭 }
//  손대지 않은 세상은 늘 무너진다. 내가 한 일은 내 크기만큼(FR.weight) 쌓이고, 맹의 밤과 결전이 그것을 읽는다
(function (G) {
'use strict';
const LIFE = G.LIFE, W = G.V2_WORLD, D = W && W.FALL, V2 = G.V2, FR = LIFE && LIFE.FRONT, GR = LIFE && LIFE.GROW, A = LIFE && LIFE.LAND, H = LIFE && LIFE.HEAR; if (!D || !V2 || !FR || !GR || !A) return;
const FA = LIFE.FALL = {}, I = () => LIFE._in, AX = ['fill', 'mole', 'trust', 'blood'], S = G.FALL_SITS || [];
const NAME = {}, PID = {}; for (const p of G.V2_PEOPLE) if (!NAME[p.name]) NAME[p.name] = p; for (const p of G.V2_PEERS) PID[p.id] = p; const PNAME = {}; for (const p of G.V2_PEERS) PNAME[p.name] = p;
const fired = (X, id) => X.firedSet[id] != null, rnd = (X, k) => A.hash(`${X.seed}|무너짐|${k}`), clamp = v => Math.max(0, Math.min(1, v)), JO = (w, j) => I().J(w, j);
const FDEF = {}; for (const f of G.FACTIONS) FDEF[f.id] = f;
FA.on = X => !!X && fired(X, 'tianshan_raid');
const st = X => X.fa = X.fa || { fill: 0, mole: 0, trust: 0, blood: 0, hunt: [], guard: {}, keep: {}, fell: {}, ev: {}, night: null, end: null, await: null, mine: [], log: [] };
FA.st = st;
// 지금까지 쌓인 것. 세계마다 조금씩 다른 처음 형편과 주연이 고른 일이 바닥에 깔리지만, 그것만으로는 판을 뒤집지 못한다
FA.val = function (X, k) {
  const f = st(X); let lean = 0; for (const m in X.mark || {}) lean += (D.LEAN[m] || {})[k] || 0;
  let v = rnd(X, '형편|' + k) * 0.12 + Math.min(0.22, lean) + f[k];
  if (k === 'fill') v += 0.05 * f.hunt.filter(h => h.out === '돌아옴').length; if (k === 'trust' && fired(X, 'mixed_band')) v += 0.08;
  return clamp(v);
};
FA.is = function (X, c) {
  const m = /^([a-z]+)(>=|<|:)(.+)$/.exec(c); if (!m) throw Error('무너진 세상의 조건: ' + c); const [, k, op, v] = m;
  if (k === 'hunted') return st(X).hunt.filter(h => h.out === '사라짐').length >= +v; if (k === 'night') return v.split('|').includes(st(X).night); if (k === 'end') return v.split('|').includes(st(X).end); if (k === 'flee') return st(X).flee != null && !st(X).end; if (k === 'gone') return !V2.alive(X, '혁천기') && st(X).flee == null;
  if (!AX.includes(k)) throw Error('무너진 세상의 조건: ' + c); return op === '<' ? FA.val(X, k) < +v : FA.val(X, k) >= +v;
};
FA.world = X => { const e = X && X.fa && X.fa.end; return e ? D.END[e].world : null; }; // saved | doom | null 아직
// 이 사건이 이 세상에서는 어떤 모습인가. 나지 않으면 null
FA.shape = function (X, e, now) {
  const on = FA.on(X); if (!on) return e.only === 'fall' ? null : e; const w = FA.world(X);
  if (!now && X.year > 1533) { if (!w) return null; if (w === 'doom' ? !e.doom : e.world === 'doom') return null; }
  return e.fall ? Object.assign({}, e, e.fall) : e;
};
// 때가 되었나. till이 있으면 그해까지 조건이 차기를 기다린다
FA.open = (e, y, s) => { const q = e.y * 4 + (e.s || 0), n = y * 4 + s; return e.till ? q <= n && y <= e.till : q === n; };
// 문서의 해에서 옮겨진 사건에 딸린 장면을 함께 옮긴다. 앞당겨진 해는 음수다
const BIGS = {}; for (const e of W.BIG) BIGS[e.id] = e;
FA.moved = function (X, ids) { if (!FA.on(X)) return null; const id = [].concat(ids || []).filter(k => BIGS[k] && BIGS[k].fall && fired(X, k)).pop(); return id ? X.firedSet[id] - BIGS[id].y : null; };
const late0 = FR.late, shift0 = FR.shift;
FR.late = (X, a) => { const m = FA.moved(X, a.after); return m == null ? late0(X, a) : m; };
FR.shift = (X, a) => { const m = FA.moved(X, [].concat(a.of || [], a.after || [])); return m == null ? shift0(X, a) : m; };
// 이 세상에서 이 글이 말이 되는가. 맹이 사라진 뒤에는 맹과 맹주와 대회를 말하는 장면이 오지 않는다
const LEAGUE = /맹주|무림맹|장로원|용봉지회|천하제일무림대회|사도련주/;
FA.noLeague = (X, y) => FA.on(X) && (X.state.league === '멸문' || X.state.league === '준멸문');
// 장면의 nofall: 이 세상에서는 나지 않는다 · soon: 그 사람이 죽은 지(그 사건이 난 지) 한 해 안에만 난다
FA.sceneOk = function (X, e) { if (!FA.on(X)) return !e.fyOnly; if (e.nofall) return false; if (e.soon) { const y = X.people[e.soon] ? X.people[e.soon].diedY : X.firedSet[e.soon]; if (y == null || X.year - y > 1) return false; } if (FA.world(X) !== 'doom') return true; if (e._lg == null) e._lg = LEAGUE.test(JSON.stringify([e.t, e.play, e.cases, e.s, e.txt, e.hear].map(x => typeof x === 'function' ? String(x) : x))) ? 1 : 0; return !e._lg; };
// 천하제일무림대회는 첫 대회 뒤로 해마다 연다. 맹이 무너지면 끊기고, 막아 낸 세상에서는 다시 연다
FA.cup = (X, y) => { const f = X.firedSet.tourney_first; if (f == null || y < f) return false; if (!FA.on(X)) return true; const w = FA.world(X); if (w === 'doom') return false; if (w === 'saved') return y > X.firedSet['end_' + X.fa.end]; return X.fa.night == null || X.fa.night === 'held' || y <= 1529; };

// ---------- 사람 ----------
const gr = (X, id) => { const q = X.people[id]; return q && q.diedY == null ? q.gr || null : null; };
function lift(X, id, to, step) { const g = gr(X, id); if (!g || g.c == null || g.c >= to) return; for (const k of ['e', 'b', 'q']) g[k] = Math.max(g[k] || 0, step ? Math.min(to + 0.05, (g[k] || 0) + step) : to + 0.05); const c = Math.min(to, Math.floor(Math.min(g.e, g.b, g.q) + 1e-9)); if (c > g.c) { if (Math.floor(c / 3) > Math.floor(g.c / 3)) g.up = X.year; g.c = c; } }
const bornOf = k => (NAME[k] || PNAME[k] || PID[k] || {}).born || 0;
const idOf = nm => NAME[nm] ? NAME[nm].id : PNAME[nm] ? PNAME[nm].id : PID[nm] ? nm : null;
// 자리를 잇는다. 대문파면 넘겨받은 내공으로 마지막 벽을 넘는다(docs/rules/force.md)
FA.heir = function (ctx, seat, y) { const X = ctx.v2, [fid, nm] = seat, id = idOf(nm); if (!id) return; (X.heir = X.heir || {})[fid] = { name: nm, y }; const g = gr(X, id); if (!g || !(g.c >= 9)) return; /* 무공으로 앉는 자리가 아니다(하오문) */ lift(X, id, D.HEIR_LOW.includes(id) ? 15 : 16); if (V2.hwaHead(fid)) GR.inherit(X, id, y); };
FA.spared = (X, id, y) => FA.on(X) && y <= 1534 && D.HEIR.includes(id);
function people(ctx) {
  const X = ctx.v2, y = X.year; for (const nm in D.RISE) { let c = 0; for (const [a, v] of D.RISE[nm]) if (y >= a) c = v; if (nm === '혁천기' && y >= 1529) c = FA.val(X, 'fill') >= 0.5 ? 21 : 22; if (c) lift(X, idOf(nm), c); }
  if (y >= 1520 && y <= 1533) for (const k of D.HEIR) lift(X, idOf(k), y - bornOf(k) < 30 ? 13 /* 서른 전에는 절정 완숙까지 끌어올린다. 서른 전의 초절정은 재능으로만 난다(check_young) */ : D.HEIR_LOW.includes(k) ? 15 : 17, fired(X, 'bequest') ? 0.75 : 0.4); // 싸움터에서 자라고, 어른들이 내공을 넘기기 시작하면 더 빨리 자란다
}
// ---------- 사냥 ----------
// 다음에 노리는 사람. 세계마다 차례가 조금씩 바뀐다
FA.order = X => D.HUNT.map(h => ({ y: Math.max(1522, Math.min(1533, Math.round(h[0] + (rnd(X, '차례|' + h[1]) - 0.5) * 2.4))), h })).sort((a, b) => a.y - b.y);
FA.next = (X, y) => !V2.alive(X, '혁천기') ? [] : FA.order(X).filter(x => x.y === y && V2.alive(X, x.h[1])).map(x => x.h[1]);
const put = (ctx, id, o, s) => { const X = ctx.v2; st(X).ev[id] = { id, at: o.at, t: o.t, hear: o.hear, to: o.to }; V2.fire(ctx, Object.assign({ id, s }, o), X.year); };
FA.ev = (X, id) => X.fa && X.fa.ev[id] || null;
function hunt(ctx, s) {
  const X = ctx.v2, f = st(X), y = X.year; if (!V2.alive(X, '혁천기') || !fired(X, 'blood_cult')) return;
  for (const nm of FA.next(X, y)) {
    const h = D.HUNT.find(x => x[1] === nm), g = f.guard[nm] || 0, back = rnd(X, '살아옴|' + nm) < 0.06 + g; const n = NAME[nm], tt = X.titles[n.id] || '', who = `${tt ? tt + ' ' : ''}${nm}`, where = G.PLACES2[h[2]].n;
    f.hunt.push({ y, n: nm, out: back ? '돌아옴' : '사라짐' });
    if (back) put(ctx, 'back_' + n.id, { at: h[2], to: ['all'], t: `${JO(who, '은는')} ${where} 쪽에서 습격을 받았다. ${D.HUNT_BACK}.`, hear: `${JO(who, '이가')} ${where} 쪽에서 크게 다쳤지만 살아서 돌아왔다고 한다. 혼자 보내지 않은 덕이라는 것이다.` }, s);
    else put(ctx, 'hunt_' + n.id, { at: h[2], to: ['all'], kill: [nm], t: `${JO(who, '은는')} ${where} 쪽에서 싸우다 돌아오지 못했다. ${h[3]}.${h[5] != null ? ' ' + D.HUNT_BODY[h[5]] + '.' : ''}`, hear: h[4] }, s);
  }
}
// ---------- 꺾이는 문파 ----------
function fall1(ctx, s) {
  const X = ctx.v2, f = st(X), y = X.year; if (!f.night || !V2.alive(X, '혁천기') || !(fired(X, 'yueyang_fall') || y > 1530)) return;
  const q = [[1530, 3], [1531, 0], [1531, 2], [1531, 3], [1532, 0], [1532, 1], [1532, 3], [1533, 0], [1533, 1]], turns = q.length - Math.round(FA.val(X, 'trust') * 6) - (f.night === 'held' ? 1 : 0); const i = q.findIndex(x => x[0] === y && x[1] === s); if (i < 0 || i >= turns) return;
  const l = D.BREAK.map((b, k) => [b, k + rnd(X, '꺾임|' + b[0]) * 4]).sort((a, b) => a[1] - b[1]).map(x => x[0]).filter(b => f.fell[b[0]] == null && f.keep[b[0]] == null && ctx.F[b[0]] && ctx.F[b[0]].alive && !['멸문', '준멸문'].includes(X.state[b[0]])); const b = l[0]; if (!b) return; f.fell[b[0]] = y;
  const F = FDEF[b[0]]; put(ctx, 'fell_' + b[0], { at: b[1], to: [F.t, G.PLACES2[b[1]].r], state: { [b[0]]: '준멸문' }, t: b[2] + '.', hear: b[3] }, s);
}
// ---------- 맹의 밤과 결전 ----------
const NIGHT_AT = 'luoyang';
FA.night = X => { const n = ['fill', 'mole', 'trust'].filter(k => FA.val(X, k) >= 0.5).length; return n >= 3 ? 'held' : n ? 'saved' : 'slain'; };
// 교를 이기는 데 드는 것은 덜 채워진 혁천기와 하나가 된 사람들이다. 맹을 지켜 냈으면 조금 낫다
// 힘의 셈(2026-12-29 사용자): 화경 극 하나를 1로 센다. 현경 초입은 다섯, 완숙은 스물이다. 많이 막아 덜 채워진 혁천기는 초입에 머문다
const UNIT = c => c >= 23 ? 40 : c === 22 ? 20 : c === 21 ? 5 : c >= 18 ? [1 / 1.7, 1.35 / 1.7, 1][c - 18] : 0;
FA.unit = UNIT;
FA.foe = X => UNIT(FA.val(X, 'fill') >= 0.5 ? 21 : 22);
// 들판에 함께 서는 힘. 정파와 사파의 화경에 나를 더한다. 서로 믿는 만큼만 한꺼번에 나선다
FA.might = X => { let u = 0; for (const id in X.people) { const q = X.people[id], p = NAME[id] || PID[id]; if (!p || q.diedY != null || p.fid && !(FDEF[p.fid] && ['정', '사'].includes(FDEF[p.fid].t))) continue; if (/마|새외|관/.test(p.side || '')) continue; u += UNIT(GR.cellAt(X, id, X.year)); } const P = X.P; if (P && P.alive && P.realm >= 6 && !(P.member && P.member.fid === 'demon')) u += UNIT(P.realm * 3 + (P.stage || 0)); return u * (0.5 + 0.5 * Math.max(0, Math.min(1, FA.val(X, 'trust')))); };
FA.last = X => { const f = st(X), v = FA.val(X, 'fill') * 0.4 + FA.val(X, 'trust') * 0.4 + FA.val(X, 'mole') * 0.2 + (f.night === 'held' ? 0.08 : f.night === 'saved' ? 0.03 : 0), blood = !V2.alive(X, '묵영'); return v >= 0.5 && FA.might(X) >= FA.foe(X) ? (blood ? 'both' : 'demon') : blood ? 'blood' : 'none'; };
// 달아난 혁천기를 끝내는 길은 둘이다(2026-12-29 사용자): 여럿이 함께 막고 추격까지 해낸다, 또는 현경인 내가 꺾는다. 혈교가 남았는지는 상관없다. 몰아붙인 몫(trail)과 서로 믿는 만큼(trust)이 추격을 정한다
FA.press = X => Math.max(0, st(X).trail || 0) + FA.val(X, 'trust') * 0.5 + FA.val(X, 'fill') * 0.2;
FA.caught = X => { const f = st(X), gone = !V2.alive(X, '묵영'); return f.slain || !V2.alive(X, '혁천기') || FA.press(X) >= 0.55 ? (gone ? 'both' : 'demon') : 'back'; };
function judge(ctx, what, s) {
  const X = ctx.v2, f = st(X); f.await = null;
  if (what === 'night') { const r = f.night = FA.night(X), o = D.NIGHT[r]; put(ctx, 'night_' + r, Object.assign({ at: NIGHT_AT, to: ['all'] }, o), s); X.firedSet.night_out = X.year; return r; }
  let r = what === 'chase' ? FA.caught(X) : f.turned && V2.alive(X, '혁천기') ? 'turned' : V2.alive(X, '혁천기') ? FA.last(X) : 'headless';
  // 결전에서 이겨도 끝이 아니다. 혁천기는 달아나고, 두 해 안에 끝내지 못하면 다시 채우고 돌아온다(2026-12-29 사용자)
  if (what === 'end' && (r === 'both' || r === 'demon')) { f.flee = X.year; f.said = D.ROUT; f.saidId = 'rout'; put(ctx, 'rout', D.ROUT, s); X.firedSet.fall_out = X.year; return 'rout'; }
  const o = D.END[r], t = f.slain && o.me || o.t; f.end = r; f.said = { t }; f.saidId = 'end_' + r; put(ctx, 'end_' + r, { at: o.at, to: ['all'], state: o.state, kill: o.kill, t, hear: o.hear }, s); X.firedSet.fall_out = X.firedSet.fall_out || X.year; if (o.world === 'doom') doom(ctx); return r;
}
FA.judge = judge;
const mine = (X, id) => ['demon', 'league', 'sado'].includes(id) || !FDEF[id] || !['정', '사'].includes(FDEF[id].t);
function doom(ctx) { const X = ctx.v2, f = st(X); f.low = [];
  for (const id in X.state) { if (mine(X, id) || !ctx.F[id] || !ctx.F[id].alive) continue; const k = f.keep[id] != null; X.state[id] = k ? '봉문' : '준멸문'; ctx.F[id].state = k ? '봉문' : '몰락'; ctx.F[id].sealUntil = X.year + 25; ctx.F[id].pow = Math.min(ctx.F[id].pow, ctx.F[id].target * (k ? 0.4 : 0.2)); }
  for (const g of ctx.list) if (g.alive && !g.bang && ['정', '사'].includes(g.t) && X.state[g.id] == null && !(X.P && X.P.force && X.P.force.wid === g.id) && rnd(X, '작은문|' + g.id) < 0.75) { g.state = '몰락'; g.pow *= 0.3; f.low.push(g.id); }
}
// 뒤의 세상: 막아 낸 세상은 몇 해 안에 문을 다시 열고, 무너진 세상은 옥좌가 빈 뒤에야 하나씩 돌아온다
function after(ctx) {
  const X = ctx.v2, f = st(X), w = FA.world(X); if (!w) return; const p = w === 'saved' ? 0.28 : fired(X, 'empty_throne') ? 0.1 : 0;
  if (!p) { for (const id of f.low || []) { const g = ctx.F[id]; if (g && g.alive && g.state === '정상') { g.state = '몰락'; g.pow = Math.min(g.pow, g.target * 0.3); } } for (const id in X.state) if (!mine(X, id) && X.state[id] === '준멸문' && ctx.F[id]) ctx.F[id].pow = Math.min(ctx.F[id].pow, ctx.F[id].target * 0.25); return; }
  f.low = []; for (const id in X.state) if (!mine(X, id) && ['준멸문', '봉문'].includes(X.state[id]) && (f.fell[id] != null || w === 'doom') && ctx.F[id] && ctx.F[id].alive && rnd(X, `다시|${id}|${X.year}`) < p) { X.state[id] = '정상'; ctx.F[id].state = '정상'; }
}
const part = X => { const P = X.P; return !!P && P.alive && !P.auto0 && !P.jail && !P.captivity && !P.closed && P.age >= 16 && !!P.v2; };
FA.season = function (ctx, s) {
  const X = ctx.v2, y = X.year; if (!FA.on(X) || y < 1518) return; const f = st(X);
  if (s === 0) { if (f.await) judge(ctx, f.await, 0); people(ctx); after(ctx); }
  if (f.end) return; if (f.flee) { if (s === 2 && y > f.flee + 1 /* 쫓는 해를 한 해 둔다. 그사이 마을이 비고 소굴을 끊을 수 있다 */ && !f.await) { if (scene(X, 'chase')) f.await = 'chase'; else judge(ctx, 'chase', s); } return; }
  if (s === 2) hunt(ctx, s);
  if (!f.night && s === 3 && y >= 1529 && fired(X, 'shadow_cult') && fired(X, 'blood_cult') && V2.alive(X, '혁천기')) { if (scene(X, 'night')) f.await = 'night'; else judge(ctx, 'night', s); }
  if (f.night) fall1(ctx, s);
  if (y >= 1533 && s === 2 && !f.await) { if (f.night && V2.alive(X, '혁천기') && scene(X, 'end')) f.await = 'end'; else judge(ctx, 'end', s); }
};

// ---------- 나에게 닿는 일 ----------
// 한 해에 하나. 내 처지와 사는 데에 맞는 것을 고른다. 줄기가 이미 있으면 양보한다(P.v2.queue)
const side = P => V2.mySide ? V2.mySide(P) : null, dist = (a, b) => LIFE.REACH.dist(a, b);
const doneY = (P, id) => (P.v2.hear && P.v2.hear.done || {})[id];
function scene(X, big) { const P = X.P; if (!part(X)) return null; const l = S.filter(s => s.fall.big === big && doneY(P, s.id) == null && okFor(P, X, s)); return l.find(s => s.fall.side) || l[0] || null; } // 내 편만의 자리가 있으면 그것이 먼저다
function okFor(P, X, s) {
  const F = s.fall, m = side(P); if (F.side && !F.side.includes(m || '없음') || F.notSide && F.notSide.includes(m)) return false; if (F.need && !F.need.every(k => fired(X, k)) || F.unless && F.unless.some(k => fired(X, k))) return false; if (F.is && !F.is.every(c => FA.is(X, c))) return false;
  if (F.after && !F.after.some(([id, o]) => doneY(P, id) != null && st(X).mine.some(q => q.id === id && (!o || [].concat(o).includes(q.out))))) return false; // 앞에서 겪은 일의 뒷일
  if (F.alive && !F.alive.every(n => NAME[n] ? V2.alive(X, n) : (X.people[n] || {}).diedY == null) || F.who && !F.who(P, X)) return false;
  return F.big ? P.age >= 16 : !!H && (H.open(P, s) || !!(s.inn && LIFE.indoors(P) && H.open(P, Object.assign({}, s, { comes: true }))));
}
FA.scenes = function (P) {
  const X = P.world && P.world.v2, y = P.year; if (!X || !FA.on(X) || !A.map().at[P.place]) return []; const inn = LIFE.indoors(P), l = [];
  for (const s of S) { const F = s.fall; if (F.big || y < F.y[0] || y > F.y[1] || inn && !s.inn || doneY(P, s.id) != null || !okFor(P, X, s)) continue;
    const at = F.at && !F.at.includes(P.place) ? F.at.filter(a => A.map().at[a] && A.map().at[a].vil.length && dist(a, P.place) <= (F.call ? 400 : LIFE.SPHERE ? LIFE.SPHERE.stretch(P, [14, 24, 45, 90]) : 30)).sort((a, b) => dist(a, P.place) - dist(b, P.place))[0] : P.place; if (!at || !A.map().at[at] || !A.map().at[at].vil.length) continue;
    if (F.hunt && !FA.next(X, y + 1).length) continue; l.push({ s, at, w: (F.w || 1) * (F.after ? 2.2 : 1) * (F.y[1] - y <= 1 ? 1.6 : 1) * (at === P.place ? 1.3 : 1) }); }
  return l;
};
const queue = (P, s, at, mo) => { const X = P.world.v2, V = A.map().at[at].vil, nx = FA.next(X, P.year + 1)[0], n = nx && NAME[nx], F = P.member && FDEF[P.member.fid]; P.v2.queue.push({ k: 'hear', id: s.id, at: { town: at, vil: V[Math.floor(A.hash(`${P.seed}|${s.id}|마을`) * V.length)], truth: null }, vars: { king: n ? `${X.titles[n.id] ? X.titles[n.id] + ' ' : ''}${nx}` : '늙은 고수', our: F ? F.n : '우리' }, tags: tags(P, X), as: s.as, y: P.year, mo, main: s.fall.big ? 2 : 1 /* 이 시대의 큰 줄기다. 다른 줄기보다 먼저 온다(v2.js v2Slot, director.js weigh, when.js queueRule) */ }); if (s.fall.hunt && nx) st(X).aim = nx; };
// 이 세상의 형편을 대본이 읽는 낱말로
const tags = (P, X) => { const f = st(X), l = []; for (const k of AX) if (FA.val(X, k) >= 0.35) l.push({ fill: '덜채움', mole: '줄끊김', trust: '믿음', blood: '혈교줄음' }[k]); if ((f.trail || 0) >= 0.12) l.push('몰아붙임'); if (f.night) l.push({ held: '맹지킴', saved: '맹잃음', slain: '맹잃음' }[f.night]); for (const q of f.mine) l.push(q.id + ':' + q.out); if (P.member && X.fa.fell[P.member.fid] != null) l.push('산문잃음'); if (P.member && P.member.fid === 'sado') l.push('련사람'); if (P.flags.leader === 'sado') l.push('내가련주'); if (P.flags.leader === 'demon') l.push('내가교주'); return l; };
FA.year = function (P) {
  const X = P.world && P.world.v2; if (!P.v2 || !P.alive || !X || !FA.on(X) || P.year < 1518) return; const f = st(X);
  if (f.await) { const s = scene(X, f.await), at0 = s && s.fall.at ? s.fall.at[0] : 'luoyang', at = A.map().at[at0] ? at0 : P.place; if (s && !P.v2.queue.some(q => q.k === 'hear' && q.id === s.id)) { P.v2.queue = P.v2.queue.filter(q => !['hear', 'side'].includes(q.k) || q.y !== P.year); queue(P, s, at, f.await === 'night' ? 11 : 9); } return; }
  P.v2.queue = P.v2.queue.filter(q => !(q.main && q.y < P.year)); // 해를 넘긴 일은 접고 올해 형편으로 다시 고른다
  if (P.age < 15 || P.captivity || P.jail || P.closed || P.v2.queue.some(q => q.main) || LIFE.DIR && ['chain', 'side'].includes(LIFE.DIR.tale(P))) return;
  const l = FA.scenes(P), h = k => A.hash(`${X.seed}|${P.seed}|${P.year}|무너짐|${k}`); const quiet = P.year - Math.max(1517, ...f.mine.map(q => q.y)) >= 3; if (!l.length || !(f.flee && !f.end) && !quiet /* 산문에 매인 몸에게는 올 수 있는 일이 드물다. 세 해 넘게 조용했으면 운으로 건너뛰지 않는다. 열한 해 동안 아무 일도 닿지 않은 화산 제자가 있었다(2026-12-30) */ && h('올까') > 0.6) return; let r = h('무엇') * l.reduce((a, x) => a + x.w, 0), hit = l[0]; for (const x of l) if ((r -= x.w) < 0) { hit = x; break; }
  queue(P, hit.s, hit.at, Math.min(12, Math.max((P.month || 1) + 1, 2 + Math.floor(h('달') * 9))));
};
// 내가 그 세력의 수장이 된다. 세계의 자리표에도 내 이름이 오르고, 문서가 정한 다음 사람보다 앞선다(v2/engine/v2.js seatFor)
FA.crown = function (P, fid) {
  const X = P.world && P.world.v2, m = P.member, F = FDEF[fid]; if (!X || !m || m.fid !== fid || P.flags.leader === fid) return false; const lad = I().ladderOf(F), top = lad.length - 1, n = String(lad[top]).split('·')[0];
  m.rank = top; m.rankY = P.year; P.flags.leader = fid; (X.heir = X.heir || {})[fid] = { name: P.name, y: P.year, me: true }; X.seat[fid] = { name: P.name, pid: null, me: true, age: P.age, from: P.year, until: P.year + 60 };
  I().addAch(P, '수장의 자리'); P.events.push(`${P.age}세에 ${F.n}의 ${JO(n, '이가')} 되었다`); return true;
};
// 장면의 결말이 세상에 남는다. fix { 결말: { fall:{ 몫 }, guard: 1 노려지는 고수를 지킨다, keep: 1 내 문파를 지킨다 } }
FA.done = function (P, s, out) {
  const X = P.world && P.world.v2; if (!X || !FA.on(X)) return; const f = st(X), x = (s.fix || {})[out] || {}, w = FR.weight(P); f.mine.push({ y: P.year, id: s.id, out });
  for (const k in x.fall || {}) { f[k] = Math.max(-0.3, Math.min(1, (f[k] || 0) + x.fall[k] * w)); f.log.push({ y: P.year, id: s.id, out, k, n: +(x.fall[k] * w).toFixed(3) }); }
  if (x.bait && f.aim) f.guard[f.aim] = -1; if (x.crown) FA.crown(P, x.crown); if (x.turn) f.turned = P.year; if (x.slay && V2.alive(X, '혁천기')) { f.slain = P.year; if (f.flee == null) { f.early = P.year; put(P.world, 'slain_early', D.EARLY, 2); P.v2.heard.push({ id: 'slain_early', y: P.year, how: 'present' }); I().say(P, '\u2063' + D.EARLY.t, 'big', P.month); } }
  if (x.guard && f.aim) f.guard[f.aim] = 0.35 + 0.6 * w; if (x.keep && P.member && FDEF[P.member.fid]) f.keep[P.member.fid] = P.year;
  if (x.eye) FR.seen(P, 'demon', x.eye);
  if (s.fall.big && f.await === s.fall.big) { const r = judge(P.world, s.fall.big, s.fall.big === 'night' ? 3 : 2), night = s.fall.big === 'night', o = night ? D.NIGHT[r] : f.said; if (P.alive) { P.v2.heard.push({ id: night ? 'night_' + r : f.saidId, y: P.year, how: 'present' }); I().say(P, '\u2063' + o.t, 'big', P.month); } }
};
})(typeof window !== 'undefined' ? window : globalThis);
