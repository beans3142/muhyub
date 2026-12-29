// 천산이 무너진 뒤의 세상(v2/data/fall.js, v2/engine/world/fall.js, v2/data/fall_sits.js)
//  ① 손대지 않은 세계는 1533년에 무너진다 ② 쌓으면 맹의 밤 세 갈래와 결전 네 갈래가 모두 열린다 ③ 앞세대가 사라지고 다음 세대가 1534년 안에 자리를 잇는다 ④ 천산이 무너지지 않은 세계는 이 일들을 겪지 않는다 ⑤ 장면은 끝까지 돌고 처지에 따라 갈린다
const fs = require('fs'), path = require('path'), assert = require('assert'), root = path.join(__dirname, '..', '..'); global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); const W = V2_WORLD, D = W.FALL, FA = LIFE.FALL, S = FALL_SITS, N = +(process.argv[2] || 14), ID = {}; for (const p of V2_PEOPLE) ID[p.name] = p.id; for (const p of V2_PEERS) ID[p.name] = p.id;
const born = seed => { const P = V2.create({ seed, start: 'il' }); P.auto = true; LIFE.run(P).next(); return P; };
const run = (seed, to, push) => { const P = born(seed); let X; while (P.world.year <= to) { X = P.world.v2; if (push && P.world.year >= 1518) push(X, P.world.year); WORLDSIM.step(P.world); } return P.world; };
// ---- 자료 ----
{ const ids = new Set(W.BIG.map(e => e.id)); assert.equal(ids.size, W.BIG.length, '사건 이름이 겹친다');
  for (const e of W.BIG) for (const v of [e, e.fall].filter(Boolean)) { for (const id of (v.need || {}).after || []) assert(ids.has(id) || id === 'night_out', `${e.id}: 없는 앞 사건 ${id}`); for (const n of ((v.need || {}).alive || []).concat((v.need || {}).gone || [], v.kill || [])) assert(ID[n], `${e.id}: 없는 사람 ${n}`); if (v.seat) assert(ID[v.seat[1]], `${e.id}: 자리`); if (v.at) assert(PLACES2[v.at], `${e.id}: 없는 고을 ${v.at}`); }
  for (const h of D.HUNT) assert(ID[h[1]] && PLACES2[h[2]], h[1]); for (const b of D.BREAK) assert(FACTIONS.some(f => f.id === b[0]) && PLACES2[b[1]], b[0]); for (const m in D.LEAN) assert(W.MARK[m], m);
  const txt = JSON.stringify([W.BIG.filter(e => e.only || e.fall).map(e => [e.t, e.hear, e.fall && e.fall.t, e.fall && e.fall.hear, (e.plus || []).map(p => [p.t, p.hear])]), D.HUNT.map(h => [h[3], h[4]]), D.BREAK.map(b => [b[2], b[3]]), D.NIGHT, D.ROUT, D.EARLY, D.END]); assert(!/\d/.test(txt.replace(/"y":\d+/g, '').replace(/"(state|kill)"/g, '')), '글에 숫자'); }
// ---- 세계 ----
let fallen = 0, sum = { heads: 0, of: 0, last: 0 }; const HEADS = ['tang_head', 'emei_head', 'wudang_head', 'gaibang_head', 'qingcheng_head', 'zhongnan_head', 'diancang_head', 'murong_head', 'kunlun_head', 'kongtong_head', 'namgung_head', 'peng_head', 'tiexue_head', 'heishui_head', 'xuelang_head', 'shaolin_head'];
for (let k = 1; k <= N; k++) {
  const w = run(k * 733, 1540), X = w.v2, F = X.firedSet;
  if (F.tianshan_raid == null) { for (const e of W.BIG) if (e.only) assert(F[e.id] == null, `${k}: ${e.id}가 천산이 서 있는 세계에서 났다`); assert(!X.fa || !X.fa.end); continue; }
  fallen++; assert.equal(FA.world(X), 'doom', `${k}: 손대지 않았는데 ${X.fa.end}`); assert.equal(X.fa.night, 'slain');
  assert(X.state.league === '멸문' && ['huashan', 'wudang', 'peng', 'tang', 'namgung', 'shaolin'].every(f => X.state[f] !== '정상'), `${k}: 문파가 멀쩡하다`);
  for (const [h, id] of HEADS.map(h => [h, W.BIG.find(e => e.id === h)])) { const who = ID[(id.seat || [])[1]], alive = X.people[who].diedY == null || X.people[who].diedY > 1534; if (!alive) continue; sum.of++; if (F[h] != null) { sum.heads++; sum.last = Math.max(sum.last, F[h]); } }
  assert(X.people.혁천기.diedY == null && LIFE.GROW.cellAt(X, '혁천기', 1533) >= 21); assert(X.fa.hunt.filter(h => h.out === '사라짐').length >= 7, `${k}: 존과 왕이 덜 사라졌다`);
}
assert(fallen >= N * 0.6, `천산이 무너진 세계 ${fallen}/${N}`); assert(sum.heads / sum.of > 0.93, `자리를 이은 몫 ${sum.heads}/${sum.of}`);
// ---- 갈래 ----
const got = {}; const want = [[{ fill: .6, mole: .6, trust: .6, blood: .6, trail: .3 }, 'held', 'both'], [{ fill: .6, trust: .6, mole: .3 }, 'saved', 'back'], [{ fill: .6, trust: .6, mole: .3, blood: .45 }, 'saved', 'back'], [{ fill: .6, trust: .6, mole: .3, trail: .3 }, 'saved', 'demon'], [{ blood: .6 }, 'slain', 'blood'], [{}, 'slain', 'none'], [{ mole: .6 }, 'saved', 'none']];
let seed = 0; for (let k = 1; k <= 30 && !seed; k++) if (run(k * 733, 1518).v2.firedSet.tianshan_raid === 1516) seed = k * 733; assert(seed);
for (const [p, night, end] of want) { const X = run(seed, 1560, (X, y) => { if (y === 1519) Object.assign(FA.st(X), p); }).v2; got[end] = 1; assert.equal(X.fa.night, night, JSON.stringify(p)); assert.equal(X.fa.end, end, JSON.stringify(p)); const saved = FA.world(X) === 'saved'; assert.equal(X.people.혁천기.diedY != null && X.people.혁천기.diedY <= 1535, saved); if (['both', 'back'].includes(end)) assert(X.fa.flee != null, '이긴 결전에서 혁천기가 달아나지 않았다'); if (saved) assert(X.state.demon === '멸문' && !X.seat.demon && X.seat.league); else assert(X.firedSet.empty_throne != null && !X.seat.league); }
{ const X = run(seed, 1540, (X, y) => { if (y === 1525 && X.people.혁천기.diedY == null) X.people.혁천기.diedY = 1525; }).v2; assert.equal(X.fa.end, 'headless', '받들 사람을 잃은 교'); }
// 혈교가 남아 있어도 현경인 내가 끝내면 산다
{ const X = run(seed, 1540, (X, y) => { if (y === 1519) Object.assign(FA.st(X), { fill: .6, trust: .6, mole: .3 }); if (X.fa && X.fa.flee) X.fa.slain = y; }).v2; got[X.fa.end] = 1; assert.equal(X.fa.end, 'demon', '내가 끝낸 혁천기'); assert.equal(FA.world(X), 'saved'); }
console.log(`fall: 세계 ${N} 가운데 천산이 무너진 ${fallen}, 모두 멸망 · 승계 ${sum.heads}/${sum.of}(늦어도 ${sum.last}) · 갈래 ${Object.keys(got).join(' ')}`);
module.exports = { born, FA, S };
