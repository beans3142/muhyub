// 특성과 정·사·마가 싸움에서 일하고 드러나는가(docs/phases/p38-art-worth.md 11장, 전투 규칙 F1·F9, 특성 규칙 T2·T6)
const assert = require('assert'), fs = require('fs'), path = require('path'); process.chdir(path.join(__dirname, '../..')); global.window = global;
for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(m[1])) require(path.resolve(m[1]));
LIFE.init(); const B = BOUT, EN = B.energy, NT = B.nature, PC = ART_PIECE;
// 글: 둘씩, 숫자 없음, 서로 겹치지 않음. 숨은 특성의 이름을 대지 않는다
const seen = new Set();
for (const [k, x] of [...Object.entries(NT.NAT), ...Object.entries(NT.WAY)]) {
  assert(x.t.length === 2 && x.w[1], k); assert(x.pre || x.post || x.dpre || x.dpost, k + ': 하는 일이 없다');
  for (const s of [...x.t, ...(x.alt || []), x.w[1]]) { assert(!/\d|undefined/.test(s), s); assert(!seen.has(s), '같은 글 ' + s); seen.add(s); if (/지체|재능|맥$|재$/.test(k)) assert(!s.includes(k), `${k}: 글이 이름을 댄다`); }
  assert(PC.ACT[(NT.NAT[k] === x ? 'nat:' : 'way:') + k] === x);
}
for (const l of Object.values(NT.GIFT)) for (const n of l) assert(NT.NAT[n], n);
// 갈래의 한 수와 늘 하는 일이 모두 나오고, 한 판에 한 번뿐이다
const F = (r, o = {}) => ({ n: '무인', realm: r, stage: 1, sty: '강', exp: .5, eye: 1.4, weapon: '검', base: [1, 1, 1, 1], emit: EN.emitOf(r, 1), forms: [{ n: '수', pow: .5, t: '공', weapon: '검' }], ...o });
const T = {}, up = k => { T[k] = (T[k] || 0) + 1; }, ROAD = { 마공: { way: '마공', road: '마공', pur: 70 }, 정종: { way: '정종', road: '정종', pur: 95 }, 사공: { way: '사공', road: '사공', pur: 78 }, 정공: { road: '정공' } }, names = Object.keys(NT.NAT); let seed = 0;
const SAY = (() => { const src = f => fs.readFileSync('v2/combat/draft/' + f, 'utf8'); try { (0, eval)(src('moves.js')); (0, eval)(src('5-gan/say.js')); return global.DUELSAY; } catch (e) { return null; } })();
assert(SAY, '1:1 화면의 글을 읽지 못했다'); const told = new Set();
// 글은 그 수의 결과와 어긋나지 않는다. 맞은 글은 맞았을 때, 비킨 글은 비켰을 때만 나온다(2026-12-28 읽기 QA에서 나온 것)
const LAND = ['금강지체', '외가의 재능', '귀머거리', '순진함', '오만', '질긴 명줄'], SAFE = ['싸움 감각', '연골', '왜소한 체구'];
const truth = (e, l) => { const n = e.act.replace('nat:', ''); if (!l) return; if (LAND.includes(n)) assert(/^(hit|break|slip)$/.test(l.k), `${n}: ${l.k}인데 맞았다고 한다`); if (SAFE.includes(n)) assert(/^(block|parry|evade)$/.test(l.k), `${n}: ${l.k}인데 받아 냈다고 한다`); };
for (let i = 0; i < 700; i++) {
  const ks = Object.keys(ROAD), a = ks[i % 4], b = ks[(i >> 2) % 4], r = 2 + (i % 6), spar = i % 3 === 0;
  const g = B.create({ lethal: !spar, spar, me: F(r, { ...ROAD[a], nat: [[names[i % names.length], 1 + i % 4]] }), foes: [{ id: 'f1', ...F(r, { ...ROAD[b], n: '진무강', nat: [[names[(i * 7 + 3) % names.length], 2]], unity: r >= 5 ? '검' : null, weapon: '검' }) }], seed: 7919 * ++seed });
  const mv = MOVES.mem(g, 'f1'), say = SAY.make(g, 'f1', mv); let k = 0;
  while (!g.over && k++ < 300) {
    if (B.waiting(g) === 'me') B.act(g, B.autoChoice(g));
    else { const p = B.intent(g); if (p && !g.clash && !p.stance) { const l = say.foeLine(p); assert(l && !/undefined|\d/.test(l), l); if (p.sp) told.add(p.sp.id); const gs = say.guards(p); assert(!gs || gs.length <= 4); } B.step(g); }
  }
  assert(g.over); const per = {};
  let last = null; for (const e of g.log) { if (/^(hit|break|slip|block|parry|evade)$/.test(e.k)) last = e; if (e.k === 'piece') { up(e.act); truth(e, last); assert(B.say(g, e)); } if (/^(settle|feign|heir|grace)$/.test(e.k) || (e.k === 'erupt' && e.on)) { up(e.k); per[e.who + e.k] = (per[e.who + e.k] || 0) + 1; const t = B.say(g, e); assert(t && !/\d|undefined/.test(t), t); } }
  assert(Object.values(per).every(v => v === 1), '한 판에 두 번 ' + JSON.stringify(per)); assert(spar || !g.log.some(e => e.k === 'grace'), '목숨 건 싸움에서 기다려 주었다');
}
for (const k of ['settle', 'feign', 'heir', 'erupt', 'grace', ...Object.keys(NT.WAY).map(x => 'way:' + x)]) assert(T[k] > 0, '한 번도 나오지 않는다: ' + k);
for (const k of ['erupt', 'feign', 'heir']) assert(told.has(k), '예고 글을 만들지 못했다: ' + k);
// 게임 사람에게서 길을 읽는다. 정파 윗사람은 비무에서 첫 수를 권하고 정말 내가 먼저 친다. 업이 있는 사람은 업이 먼저다
{ const P = V2.create({ seed: 77, start: V2.START_IDS[0] }); P.realm = 3; const mk = (fid, t, role = '무인') => { const n = LIFE._in.makeNpc(P, role, { realm: 4, t, fid }, {}); Object.assign(n, { realm: 4, t, fid, age: 35, role }); return n; };
  const road = { huashan: ['정', '정종'], namgung: ['정', '정공'], badao: ['사', '사공'], demon: ['마', '마공'] };
  for (const [f, [t, w]] of Object.entries(road)) { const s = B.specFromGame(LIFE, P, mk(f, t), { spar: true }, .5); assert.equal(s.foes[0].road, w); assert(s.line.length > 14, s.line); assert.equal(!!s.yields, t === '정'); if (s.yields) { assert(/먼저|오라/.test(s.line)); const g = B.create(s); assert.equal(B.waiting(g), 'me'); } }
  assert(!/포권|침을 뱉|기운이 어깨/.test(B.specFromGame(LIFE, P, mk('badao', '사', '살수'), { lethal: true }, .5).line), '살수가 몸가짐을 보였다'); }
for (const f of ['v2/index.html', 'tools/lib/base_scripts.html', ...fs.readdirSync('v2/combat/draft').map(d => `v2/combat/draft/${d}/index.html`).filter(f => fs.existsSync(f) && /engine\/bout\.js/.test(fs.readFileSync(f, 'utf8')))]) { const t = fs.readFileSync(f, 'utf8'); assert(t.indexOf('engine/nature.js') > t.indexOf('engine/pieces.js') && t.indexOf('engine/nature.js') < t.indexOf('engine/bout.js'), f); }
// 조건이 까다로운 것(독이 도는 몸, 권법, 여럿 싸움)까지 모두: 자리를 꾸며 놓고 하나씩 제 때에 일하는지 본다
{ const out = ['hit', 'block', 'parry', 'evade'], wp = ['검', '도', '창', '권', '지', '조', '암기'], cond = { poison: { power: 1 }, burn: { power: 1 }, cold: { power: 1 }, demonic: { power: 1 }, fear: { power: 1 } }, dead = [];
  const body = (o) => ({ id: 'a', side: 'me', alive: true, hp: .5, qi: .4, sta: .5, realm: 4, acts: 0, recent: ['강'], hurt: { 오른팔: 2 }, conditions: JSON.parse(JSON.stringify(cond)), ps: {}, ...o });
  for (const [n, x] of [...Object.entries(NT.NAT), ...Object.entries(NT.WAY)]) { let ok = false;
    for (let i = 0; i < 2000 && !ok; i++) { const a = body({ hp: [.9, .4, .2][i % 3], sta: [.9, .3][i % 2], qi: [.9, .2][(i >> 1) % 2], realm: 3 + i % 3 }), d = body({ id: 'd', side: 'foe', hp: [.2, .4, .9][(i >> 2) % 3], sta: [.3, .9][(i >> 3) % 2], realm: 3 + (i >> 1) % 3, way: '마공' }), h = body({ id: 'h' }); a.ps = d.ps; // 받은 뒤에 치는 특성은 받을 때 적은 것을 칠 때 읽는다
      const B0 = { fighters: { a, d, h, k: body({ id: 'k', side: 'foe' }) }, R: () => .05 };
      for (let j = 0; j < 9 && !ok; j++) { a.acts = d.acts = j; const form = { n: '수', weapon: wp[(i + (i >> 3)) % 7] }, c = PC.ctx(B0, a, d, form, ['강', '쾌', '변', '환', '중'][(i + j) % 5], ['막기', '흘리기', '피하기'][(i + j) % 3], (i + j) % 3, { bare: false, lv: () => 0, wait: () => 5, gapTo: () => 0, add: () => true });
        for (const st of ['pre', 'dpre', 'post', 'dpost']) { if (st === 'post') c.out = out[(i + (i >> 2)) % 4]; if (x[st] && x[st](c)) ok = true; }
        assert([a.hp, a.qi, a.sta, d.hp, d.qi, d.sta, c.p, c.x].every(Number.isFinite), n); } }
    if (!ok) dead.push(n); }
  assert(!dead.length, '싸움에서 나올 길이 없다: ' + dead.join(', ')); }
const got = names.filter(n => T['nat:' + n]).length; console.log(`특성·갈래 검사 통과: 싸움에 드는 특성 ${names.length}가지, 이번에 글로 나온 것 ${got}, ` + JSON.stringify(Object.fromEntries(Object.entries(T).filter(([k]) => !/^nat|^hand|^scar/.test(k)))));
