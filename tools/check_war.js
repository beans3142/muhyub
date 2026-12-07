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
// 7. 진중의 일(engine/warlife.js): 주목도는 오르고 해마다 식는다
const WL = W.L; assert(WL, 'engine/warlife.js가 실리지 않았다');
{ const P = mk(1200, 6, 100, true); P.year = 1450; WL.heatAdd(P, 50); assert.equal(WL.heat(P), 50); P.year += 2; assert.equal(WL.heat(P), 18, '주목도가 식지 않는다'); }
// 8. 군사가 있으면 척후에 계책이 하나 늘고, 주목도가 높으면 나를 노리는 일이 온다
{ let five = 0, ev = 0; const e0 = Object.values(WL.stats.heatEv).reduce((a, b) => a + b, 0);
  for (let s = 0; s < 40; s++) { const P = mk(1300 + s, 6, 200, false); P.year = 1450; const b = i.makeNpc(P, '책사', [-2, -1]); i.meet(P, b, '수하'); b.bond = 60; b.zhi = 80; P.flags.stratId = b.id; WL.heatAdd(P, 80);
    run(P, foeOf(P, s, 2, [4, 5]), q => { if (q.ask === '척후' && q.options.length === 5) five++; return Math.floor(P.R() * q.options.length); }); }
  ev = Object.values(WL.stats.heatEv).reduce((a, b) => a + b, 0) - e0;
  console.log(`군사를 둔 원정 40번: 척후 계책 5갈래 ${five}번 · 주목도 80이 부른 일 ${ev}번`); assert(five >= 30, '군사가 척후에 계책을 더하지 않는다'); assert(ev >= 10, '주목도가 높아도 나를 노리는 일이 없다'); }
// 9. 상부의 지시: 거부하면 항명죄, 탈주하면 파문·수배. 진중의 일 세 갈래가 막힘없이 돈다
{ const mkM = seed => { const P = mk(seed, 5, 50, false); P.force = null; P.year = 1450; const f = global.FACTIONS.find(f => f.t === '정' && f.lad === 'sect'); P.member = { fid: f.id, rank: 2, kind: '정식', since: 1440 }; return P; };
  const drive = (P, step, pick) => { LIFE.C.start(P, 'war', { txt: '', foe: '마교' }); P.chain.step = step; P.chain.at = 0; const g = LIFE.C.month(P, 4); let r = g.next(), k = 0; while (!r.done && k++ < 300) { const q = r.value; r = g.next(q && q.ask ? pick(q, P) : undefined); } };
  const P = mkM(1400), fid = P.member.fid; drive(P, 'edict', q => q.ask === '쫓기는 몸' ? 0 : q.options.length - 1);
  assert(P.flags.deserter && !P.chain && (P.rep[fid] || 0) <= -100 && (!P.member || P.member.fid !== fid), '거부→탈주가 파문·수배로 이어지지 않는다');
  let n = 0; for (let s = 0; s < 90; s++) { const Q = mkM(1500 + s); if (s % 3 === 1) WL.heatAdd(Q, 60); drive(Q, ['edict', 'marked', 'turn'][s % 3], (q, Q) => Math.floor(Q.R() * q.options.length)); n++; }
  console.log(`진중의 일 ${n}번:`, JSON.stringify({ edict: WL.stats.edict, refuse: WL.stats.refuse, punish: WL.stats.punish, desert: WL.stats.desert, turn: WL.stats.turn })); }
// 10. 특수 병장(engine/arsenal.js): 철갑은 정면에, 독은 해독약이 막고, 기관은 지킬 때만, 진법 파훼가 뜬다
const A = W.A, RC = LIFE.RC; assert(A && RC, 'engine/arsenal.js·recruit.js가 실리지 않았다');
{ const P = mk(1600, 6, 200, true); const X = { o: { attack: true, prestige: 2, fid: 'tang' }, me: { men: 200 }, foe: { men: 200, ars: A.innate('tang') }, myArs: { 철갑: 2, 기관: 3, 해독: 0 }, h: { antidote: 0 }, strat: null };
  X.foe.ars.bomb = 0; const k2 = A.tacK(X, '정면', true, '맑음'); X.myArs.철갑 = 0; assert(k2 > A.tacK(X, '정면', true, '맑음') * 1.15, '철갑이 정면을 돕지 않는다'); X.myArs.철갑 = 2; assert(A.tacK(X, '수성', true, '맑음') < 1.25, '치러 간 쪽이 기관을 쓴다');
  const noAnti = A.tacK(X, '매복', false, '맑음'); X.h.antidote = 50; assert(A.tacK(X, '매복', false, '맑음') < noAnti, '해독약이 저쪽 독을 막지 않는다');
  X.strat = { spec: '화공', zhi: 85 }; assert(A.tacK(X, '화공', true, '맑음') >= 1.2, '화공 군사의 장기가 붙지 않는다'); }
{ const s0 = JSON.stringify(A.stats); let pois = 0, trap = 0;
  for (let s = 0; s < 30; s++) { const P = mk(1700 + s, 6, 200, true); P.year = 1450; const o = foeOf(P, s, 2, [4, 5]); o.fid = 'tang'; o.foe = '사천당가'; o.t = '정'; o.attack = s % 2 === 0; if (!o.attack) A.arsOf(P).기관 = 2; A.arsOf(P).화탄 = 20; A.arsOf(P).진법 = 2; run(P, o, () => 0); }
  console.log('당가 상대 원정 30번:', JSON.stringify(A.stats)); assert(A.stats.poisonHit > 0 && A.stats.trap > 0 && A.stats.bomb > 0, '독·기관·화탄이 결전에 뜨지 않는다'); void s0; void pois; void trap; }
{ const P = mk(1800, 6, 150, true); P.year = 1450; W.store(P).철 = 300; W.store(P).탄 = 300; P.force.treasury = 5000; const ns = A.offers(P).map(o => o.n); console.log('병장 기회:', ns.join(' / ')); assert(ns.some(n => /철갑/.test(n)) && ns.some(n => /화탄/.test(n)), '철·탄·은자가 있어도 병장을 갖출 길이 없다'); }
// 11. 인재·이름난 군사(engine/recruit.js): 세 번 걸음 끝에 모셔 오고, 인재를 앉히고, 해마다 일이 이어진다
{ const drive = (P, g) => { let r = g.next(), k = 0; while (!r.done && k++ < 500) { const q = r.value; r = g.next(q && q.ask ? Math.floor(P.R() * q.options.length) : undefined); } };
  for (let s = 0; s < 60; s++) { const P = mk(1900 + s * 7, 6, 150, false); P.year = 1450; P.apt.풍모 = 60; P.force.treasury = 4000; P.wealth = 2000;
    for (let y = 0; y < 8 && P.alive; y++) { P.year = 1450 + y; for (const o of RC.offers(P)) drive(P, o.go()); drive(P, RC.year(P)); } }
  const r = RC.stats; console.log('인재 60생×8년:', JSON.stringify({ 찾아감: r.sage, 걸음: r.visit, 모심: r.sageGot, 영입시도: r.offer, 앉힘: r.hire, 거절: r.refuse, 빼옴: r.poach, 들킴: r.poachCaught, 공: r.merit, 초빙제의: r.lure, 떠남: r.leave, 배신: r.betray }));
  assert(r.sageGot > 0 && Object.values(r.hire).reduce((a, b) => a + b, 0) > 10 && r.lure > 0 && r.merit > 0, '인재 영입이 이어지지 않는다'); }
// 12. 저쪽에 붙은 이름난 군사와 지략 대결
{ let w = 0; for (let s = 0; s < 20; s++) { const P = mk(2100 + s, 6, 200, true); P.year = 1450; const o = foeOf(P, s, 2, [4, 5]); const sg = RC.sages(P)[0]; sg.fid = o.fid; sg.mine = 0; run(P, o, () => 0); } w = RC.stats.wits; console.log(`이름난 적 군사와의 원정 20번: 지략 대결 ${w}번, 이김 ${RC.stats.witsWin}`); assert(w >= 15, '저쪽 이름난 군사가 나오지 않는다'); }
// 13. 내가 초빙받는 쪽: 흥정
{ const drive = (P, g, pick) => { let r = g.next(), k = 0; while (!r.done && k++ < 50) r = g.next(r.value && r.value.ask ? pick : undefined); }; let up = 0;
  for (let s = 0; s < 40; s++) { const P = mk(2200 + s, 6, 0, false); P.force = null; P.apt.풍모 = 65; let pay = 0; drive(P, RC.guestOffer(P, global.FACTIONS.find(f => f.id === 'zhuge'), (h, p) => { pay = p; }, null), 1); if (pay > 1) up++; }
  console.log(`객경 대우 흥정 40번: 녹봉이 오른 것 ${up}번`); assert(up >= 10 && up < 40, '대우 흥정이 통하지 않거나 늘 통한다'); }
console.log('세력전 검사 통과', JSON.stringify(W.stats));
