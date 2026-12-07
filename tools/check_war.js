// 세력전(engine/war.js, docs/p30-war.md) 회귀 검사.
// 실행: node tools/check_war.js [판 수]
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (m[1] !== 'ui/core.js') require(path.join(root, m[1]));
LIFE.init();
const i = LIFE._in, W = LIFE.WAR, N = +(process.argv[2] || 150);
assert(W && W.campaign, 'LIFE.WAR가 없다(index.html에 engine/war.js가 실렸나)');
const lines = P => P.log.flatMap(c => (c.lines || []).map(l => String(l.t)));
function mk(seed, realm, men, auto) {
  const P = LIFE.create({ seed, noWorld: true, custom: { year: 1450 } }); P.auto = auto;
  if (!global.PLACES2[P.place]) { P.place = global.PLACES2.luoyang ? 'luoyang' : Object.keys(global.PLACES2)[0]; P.region = global.PLACES2[P.place].r; }
  P.age = 40; P.realm = realm; P.alive = true; P.wounds = []; P.hurt = 0; P.real = 500; P.fame = 2e6;
  P.force = { name: '청운문', kind: '문파', home: P.place, men, avg: Math.max(1, realm - 3), since: 1440, treasury: 600, biz: [] };
  P.month = 3 + (seed % 9); return P;
}
function foeOf(P, s, prestige, band, mul = 1) {
  const fl = global.FACTIONS.filter(x => (x.prestige || 0) === prestige && x.t !== '관'), f = fl[s % fl.length];
  const leader = i.makeNpc(P, `${f.n}의 장문인`, [-1, 1], { band }); leader.org = f.n;
  return { men: Math.round(Math.sqrt(f.size || 500) * 4 * mul), avg: Math.max(1, leader.realm - 2), leader, foe: f.n, fid: f.id, t: f.t, attack: true, cause: '사파를 친다', kind: 'test', prestige: f.prestige };
}
// asks: 원정이 직접 묻는 선택(손으로 하는 겨룸 장면 안의 선택은 따로 센다: all)
function run(P, o, pick) { const a0 = W.stats.asks, g = W.campaign(P, o); let r = g.next(), k = 0, all = 0; while (!r.done && k++ < 500) { const a = r.value && r.value.ask; if (a) all++; r = g.next(a ? pick(r.value) : undefined); } return Object.assign({ asks: W.stats.asks - a0, all }, r.value || {}); }

// 1. 상성표는 서로 뒤집힌다
for (const a of Object.keys(W.M)) for (const b of Object.keys(W.M)) assert(Math.abs(W.M[a][b] * W.M[b][a] - 1) < 1e-9, `상성 ${a}-${b}`);
// 2. 결과 모양이 groupFight와 같고, 자동 선택이 아무렇게나 고르기보다 낫다. 너무 쉽거나 어렵지 않다
{ let wa = 0, wr = 0, da = 0, maxAsk = 0, asks = 0, allA = 0;
  for (let s = 0; s < N; s++) {
    const A = mk(100 + s * 13, 6, 200, true), ra = run(A, foeOf(A, s, 3, [5, 6]), () => 0);
    assert('win' in ra && typeof ra.outcome === 'string', '결과 모양'); if (ra.win) wa++; if (!A.alive) da++;
    const B = mk(100 + s * 13, 6, 200, false), rb = run(B, foeOf(B, s, 3, [5, 6]), q => Math.floor(B.R() * q.options.length)); if (rb.win) wr++;
    maxAsk = Math.max(maxAsk, rb.asks); asks += rb.asks; allA += rb.all;
  }
  console.log(`대문파 토벌(화경, 200명) ${N}판: 자동 선택 승 ${(100 * wa / N).toFixed(0)}% · 아무렇게나 ${(100 * wr / N).toFixed(0)}% · 지휘관 죽음 ${(100 * da / N).toFixed(1)}% · 원정 선택 평균 ${(asks / N).toFixed(1)}번, 최대 ${maxAsk}번(진 앞 겨룸 장면까지 ${(allA / N).toFixed(1)}번)`);
  assert(wa > wr, '생각해서 고른 쪽이 아무렇게나 고른 쪽보다 낫지 않다');
  assert(wa / N >= 0.25 && wa / N <= 0.85, '대문파 토벌 승률이 너무 쉽거나 어렵다');
  assert(maxAsk <= 7 && asks / N >= 3.5, '원정의 선택 수가 4~7번을 벗어난다');
}
// 3. 군량이 없으면 행군에서 흔들린다(사람이 빠지거나 허리띠를 졸라맨다)
{ let short = 0; for (let s = 0; s < 40; s++) { const P = mk(700 + s, 6, 200, true); P.force.treasury = 0; P.wealth = 0; W.store(P).식 = 0; const o = foeOf(P, s, 2, [4, 5]); const me = global.PLACES2[P.place]; o.home = Object.keys(global.PLACES2).sort((x, y) => Math.hypot(global.PLACES2[y].x - me.x, global.PLACES2[y].y - me.y) - Math.hypot(global.PLACES2[x].x - me.x, global.PLACES2[x].y - me.y))[0]; run(P, o, () => 0); if (lines(P).some(t => /군량이 (모자라|바닥)/.test(t))) short++; }
  console.log(`군량 없는 원정 40번 중 굶주린 행군 ${short}번`); assert(short >= 30, '군량이 없어도 행군이 멀쩡하다'); }
// 4. 해마다 보급이 들어온다
{ const P = mk(900, 5, 150, true); const s = W.store(P); s.식 = s.철 = s.탄 = 0; W.year(P); console.log(`150명 문파 한 해 보급: ${W.supTxt(s)}`); assert(s.식 > 0 && s.철 > 0 && s.탄 > 0); }
// 5. 소집 전쟁의 사기·기세: 적장을 베면 기세가 오르고, 그 기세가 전쟁의 끝에 얹힌다
{ const S = { step: 'cmdr', v: { score: 0, unit: 10 } }; W.chainBeat(null, S, { fight: {} }, true); assert(S.v.mom >= 25 && W.chainEdge(S) >= 1, '적장 격파가 기세를 올리지 않는다');
  const S2 = { step: 'assault', v: { score: 0 } }; W.chainBeat(null, S2, { squad: {} }, false); assert(S2.v.mom < 0 && W.chainMul(S2) < 1); }
// 6. 세계: 주인공 보정은 최대 1.5배이고, pow면 두 편의 힘이 옮겨 간다
{ const w = global.WORLDSIM.create({ seed: 3, start: 1300 }); global.WORLDSIM.runTo(w, 1400); const a = w.list.find(f => f.alive && f.t === '정'), b = w.list.find(f => f.alive && f.t === '마');
  if (a && b) { const pa = a.pow, pb = b.pow; global.WORLDSIM.hero(w, { fid: a.id, foe: b.id, mul: 9, pow: true }); assert.equal(w.hero.mul, 1.5); assert(a.pow > pa && b.pow < pb, '주인공 보정이 힘을 옮기지 않는다'); } }
console.log('세력전 검사 통과', JSON.stringify(W.stats));
