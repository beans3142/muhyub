// 이름난 사람이 바꾸는 세상 검사(v2/data/turning.js). node tools/checks/check_turning.cjs
// 1) 표시마다 남기는 장면과 읽는 큰 사건이 있다  2) 자리·큰 사건의 이름과 곳이 맞다  3) 표시가 없으면 문서의 역사대로, 있으면 그 이듬해 역사와 땅이 달라진다  4) 장면을 실제로 골라 이듬해 세계까지 이어 본다
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert'), root = path.join(__dirname, '..', '..');
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init();
const W = V2.W, peers = new Set(V2_PEERS.map(p => p.id || p[0])), ids = new Set(W.BIG.map(b => b.id).concat('night_out', 'fall_out', Object.keys(V2.W.FALL.END).map(k => 'end_' + k))), needs = W.BIG.flatMap(b => [b.need || {}].concat((b.plus || []).map(p => p.need || {})));
const plays = JSON.stringify([LEAD_EV, LEAD_MINI]);
for (const k of Object.keys(W.MARK)) { assert(plays.includes('world:' + k), `남기는 장면이 없는 표시 ${k}`); assert(needs.some(n => (n.mark || []).concat(n.nomark || []).includes(k)), `읽는 사건이 없는 표시 ${k}`); }
for (const n of needs) { for (const p of n.peer || []) assert(peers.has(p), `없는 또래 ${p}`); for (const k of (n.mark || []).concat(n.nomark || [])) assert(W.MARK[k], `없는 표시 ${k}`); for (const a of (n.after || []).concat(n.unless || [])) assert(ids.has(a), `없는 사건 ${a}`); }
for (const b of W.BIG) assert(PLACES2[b.at], `${b.id}: 없는 곳 ${b.at}`);
for (const [id, l] of Object.entries(W.PEER_SEAT)) { assert(peers.has(id), `자리표의 없는 또래 ${id}`); for (const [, , on] of l) assert(!on || ids.has(on), `${id}: 없는 사건 ${on}`); }
for (const s of W.LAND.step) { assert(ids.has(s.on) || /_alt$/.test(s.on), `땅: 없는 사건 ${s.on}`); for (const f of Object.values(s.take || {})) for (const p of [].concat(f)) assert(PLACES2[p], `땅: 없는 곳 ${p}`); }

const life = seed => { const P = V2.create({ seed, start: 'il', sex: 'm' }); P.auto = true; LIFE.run(P).next(); return P; };
const go = (P, to) => { while (P.world.year <= to) WORLDSIM.step(P.world); return P.world.v2; };
// 또래가 먼저 죽지 않는 생에서 표시의 앞뒤를 견준다
const KEEP = ['pr_gang_soeo', 'pr_bang_soyeon', 'pr_yeom_sohwa', 'pr_namgung_rin', 'pr_yeon_bihong', 'pr_yayul_cho'], seeds = [];
for (let s = 1; s <= 60 && seeds.length < 3; s++) { const X = go(life(s * 7919), 1562); if (KEEP.every(id => X.people[id].diedY == null || X.people[id].diedY >= 1562)) seeds.push(s * 7919); }
assert(seeds.length, '견줄 생이 없다');
// 손을 안 대면 무림이 무너져 뒷일을 볼 세상이 없다. 둘 다 막아 낸 세상에서 표시만 달리해 견준다(무너지는 쪽은 check_fall.cjs가 본다)
const branch = (seed, marks) => { const P = life(seed), X = P.world.v2; Object.assign(LIFE.FALL.st(X), { fill: 1, mole: 1, trust: 1, blood: 1 }); for (const [k, y] of marks) { go(P, y); (X.mark = X.mark || {})[k] = y; } go(P, 1572); return { X, w: P.world, has: id => X.firedSet[id] != null, plus: id => ((X.fired.find(f => f.id === id) || {}).plus || []).length }; };
for (const seed of seeds) {
  const a = branch(seed, []), hold = branch(seed, [['rin_retreat', 1515], ['bihong_saw', 1516], ['child_spared', 1517], ['bang_open', 1525], ['yeom_seal', 1525], ['river_held', 1561]]), share = branch(seed, [['river_share', 1560]]);
  assert(a.has('warring_peak') && !a.has('river_holds') && !a.has('seal_kept'), `${seed}: 표시가 없는데 역사가 바뀌었다`);
  assert(hold.has('river_holds') && !hold.has('warring_peak'), `${seed}: 물목을 막았는데 장강이 넘어갔다`);
  assert(share.has('river_shares') && !share.has('warring_peak'), `${seed}: 물길을 나눴는데 장강이 넘어갔다`);
  assert(hold.has('seal_kept'), `${seed}: 제단 앞을 막았는데 세계에 남지 않았다`);
  // 단천협의 싸움이 나는 해는 생마다 한두 해 흔들린다. 그 싸움이 난 해를 읽어 견준다
  const lost = a.X.firedSet.dancheon; assert(lost != null && a.X.people.혜명.diedY === lost && hold.X.people.혜명.diedY > lost, `${seed}: 물러날 길이 혜명을 살리지 못했다`);
  for (const id of ['haomun_split', 'postwar_trial']) assert(hold.plus(id) > a.plus(id), `${seed}: ${id}에 고른 몫이 붙지 않았다`);
  assert.notEqual(a.w.owner.yichang, hold.w.owner.yichang, `${seed}: 의창의 임자가 그대로다`);
}
// 실제로 장면을 골라 본다: 강소어 삼협 어귀에서 물길을 나눈다
{ const P = life(seeds[0]); Object.assign(LIFE.FALL.st(P.world.v2), { fill: 1, mole: 1, trust: 1, blood: 1 }); go(P, 1560); Object.assign(P, { auto: false, alive: true, year: 1560, age: 70, month: 5 }); LIFE._curP = P; P.card = P.card || { lines: [] }; P.R = P.R || Math.random;
  Object.assign(V2.meetPeer(P, LIFE.LEV.PERSON.pr_gang_soeo, '아는 사람'), { bond: 40 });
  const e = LEAD_EV.pr_gang_soeo.find(x => x.id === 'mulmok'), g = LIFE.LEV.play(P, 'pr_gang_soeo', e, 5); let r = g.next(), k = 0;
  while (!r.done && k++ < 200) { const os = r.value && (r.value.talk ? r.value.talk.opts : r.value.options), i = (os || []).findIndex(o => /나눠/.test(JSON.stringify(o))); r = g.next(os && os.length ? Math.max(0, i) : null); }
  assert.equal(P.world.v2.mark.river_share, 1560, '장면이 표시를 남기지 않았다'); go(P, 1563); assert(P.world.v2.firedSet.river_shares, '장면에서 고른 일이 세계에 닿지 않았다'); }
console.log(`표시 ${Object.keys(W.MARK).length}, 견준 생 ${seeds.length}\n검사 통과`);
