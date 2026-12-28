// 기운: 정순도와 깊이, 갈래의 흐름, 검기와 강기, 공력대결, 대기만성(docs/phases/p37-energy.md). 판정기만 불러 규칙과 큰 승률을 본다.
const assert = require('assert'), path = require('path'), fs = require('fs');
const B = require(path.join(__dirname, '../../v2/combat/engine/bout.js')), EN = B.energy;
const F = (r, o = {}) => Object.assign({ n: '무인', realm: r, stage: 1, sty: '강', exp: 0.5, eye: 1, weapon: '검', base: [1, 1, 1, 1], emit: EN.emitOf(r, 1) }, o);
const make = (a, b, seed = 7, o = {}) => B.create(Object.assign({ lethal: true, me: Object.assign({}, a), foes: [Object.assign({ id: 'f1' }, b)], seed }, o));
const auto = (g) => { let k = 0; while (!g.over && k++ < 400) { if (B.waiting(g) === 'me') B.act(g, B.autoChoice(g)); else B.step(g); } assert(g.over, '싸움이 끝나지 않는다'); return /승$/.test(g.over.stage) && g.over.stage !== '무승부'; };
let seed = 0;
const rate = (a, b, n) => { let w = 0; for (let i = 0; i < n; i++) { const flip = i % 2; if (auto(make(flip ? b : a, flip ? a : b, 7919 * ++seed)) !== !!flip) w++; } return (100 * w) / n; };
const clean = (t, why) => { assert(t && !/\d|undefined|null|NaN/.test(t), `${why}: ${t}`); };

// 1. 단계: 설계(v2-realms.md)와 같은 자리에서 열리고, 상승 무공이 없으면 경지가 높아도 열리지 않는다
const picks = (r, s, o = {}) => { const f = make(F(r, { stage: s, emit: EN.emitOf(r, s), ...o }), F(r)).fighters; return EN.EMIT.filter((e) => f.me.emit >= e.at).map((e) => e.id); };
assert.deepEqual(picks(3, 2), []);
assert.deepEqual(picks(4, 0), ['qiblade']);
assert(picks(4, 2).includes('silk') && !picks(4, 2).includes('gang') && picks(5, 0).includes('gang') && !picks(5, 1).includes('shot') && picks(5, 2).includes('shot'));
assert(!picks(6, 0).includes('ring') && picks(6, 1).includes('ring') && picks(7, 0).includes('fly') && picks(8, 0).includes('mind'));
{ const g = make(F(5, { emit: 0 }), F(5)); assert(!B.specialMoves(g, 'f1').some((x) => x.emit), '상승 무공 없이 기가 나온다'); }
{ const g = make(F(5), F(5)); assert.equal(B.specialMoves(g, 'f1').filter((x) => x.emit).length, 1, '기의 수는 한 번에 하나'); }

// 2. 급이 모자라면 막기 어렵고, 병기가 부러진다. 비무와 신병에서는 부러지지 않는다
{ const g = make(F(5), F(4)), f = g.fighters.f1, gang = { ...EN.EMIT_BY.gang, emit: true }, blade = { ...EN.EMIT_BY.qiblade, emit: true };
  assert(EN.guardLoss(gang, f, '막기') > 0.2 && EN.guardLoss(blade, f, '막기') === 0);
  f.qi = 0; assert(EN.guardLoss(blade, f, '막기') > 0.2, '내력이 없으면 기를 두르지 못한다'); }
const snaps = (o, foe) => { let n = 0; for (let s = 1; s <= 150; s++) { const g = make(F(5), F(4, foe), s * 13, o); let k = 0; while (!g.over && k++ < 400) { if (B.waiting(g) === 'me') { const sp = B.specialMoves(g, 'f1').find((x) => x.emit); B.act(g, sp ? { kind: 'atk', form: g.fighters.me.forms[0], myo: sp.myo, target: 'f1', special: sp.id } : B.autoChoice(g)); } else B.step(g); } for (const e of g.log) if (e.k === 'snap') { n++; clean(B.say(g, e), '파손'); } } return n; };
assert(snaps({}, {}) > 0, '강기가 병기를 끊지 않는다');
assert.equal(snaps({ spar: true, lethal: false }, {}), 0);
assert.equal(snaps({}, { blade: 3 }), 0);

// 3. 갈래의 흐름: 마공은 앞에서, 정종과 대기만성은 뒤에서
const fl = (o, n) => EN.flow({ ...o, acts: n }, {});
assert(fl({ way: '마공', realm: 5 }, 0) > 1 && fl({ way: '마공', realm: 5 }, 6) < 1 && fl({ way: '정종' }, 0) < 1 && fl({ way: '정종' }, 6) > 1);
assert(fl({ late: 1 }, 0) < 1 && fl({ late: 1 }, 6) > fl({ late: 0.2 }, 6) && fl({ late: 0.2 }, 6) > 1 && fl({ way: '사공' }, 0) > 1.1);
assert(EN.cost({ pur: 97 }) < EN.cost({ pur: 70 }) && EN.cost({ deep: 1.6 }) < EN.cost({ deep: 0.8 }));

// 4. 공력대결: 세 번 안에 끝나고, 맞물린 동안 다른 차례가 없고, 글이 온전하다
{ let opened = 0, ends = new Set();
  for (let s = 1; s <= 400; s++) {
    const g = make(F(5, { way: s % 2 ? '마공' : '정종', pur: s % 2 ? 66 : 96 }), F(5, { way: '정종', pur: 95 }), s * 31); let k = 0;
    while (!g.over && k++ < 400) {
      if (g.clash) { assert.equal(B.waiting(g), 'me'); assert.equal(B.intent(g), null); assert(g.clash.round < 3); B.act(g, { kind: 'clash', way: ['push', 'hold', 'turn', 'off'][(s + k) % 4] }); }
      else if (B.waiting(g) === 'me') B.act(g, B.autoChoice(g)); else B.step(g);
    }
    assert(g.over); if (g.clashes) opened++;
    for (const e of g.log) if (e.k === 'clash' || e.emit) { const t = B.say(g, e); if (e.k === 'clash' || /^(hit|break|slip|block|parry|evade)$/.test(e.k)) clean(t, e.k); if (e.step === 'end') ends.add(e.how); }
  }
  assert(opened >= 24 && opened <= 100, '공력대결이 열린 판 ' + opened); for (const h of ['win', 'lose', 'slip']) assert(ends.has(h), '없는 끝 ' + h); }
{ const g = B.create({ lethal: true, seed: 3, me: F(5), foes: [F(5, { id: 'f1' }), F(5, { id: 'f2' })] }); assert(!EN.canClash(g, g.fighters.me, g.fighters.f1)); }
{ const g = make(F(3), F(5)); assert(!EN.canClash(g, g.fighters.me, g.fighters.f1)); }

// 5. 큰 승률
const N = 400, band = (name, a, b, lo, hi) => { const r = rate(a, b, N); console.log(`${name} ${r.toFixed(1)}`); assert(r >= lo && r <= hi, `${name} ${r}`); };
band('맑음 대 탁함', F(5, { pur: 97 }), F(5, { pur: 70 }), 51, 70);
band('마공 대 보통', F(5, { way: '마공', pur: 70 }), F(5), 38, 55);
band('대기만성 대 보통', F(4, { late: 1 }), F(4), 42, 61);
band('상승 대 하승', F(5), F(5, { emit: 0 }), 57, 86);
band('한 경지 위, 기운은 모두 유리', F(4, { pur: 98, deep: 1.8, late: 1, way: '정종' }), F(5, { stage: 0, emit: EN.emitOf(5, 0), pur: 70, deep: 0.8 }), 0, 20);

// 6. 불러오는 순서: 기운 모듈이 판정기보다 먼저다
for (const f of ['v2/index.html', 'tools/lib/base_scripts.html', 'v2/combat/draft/5-gan/index.html', 'v2/combat/draft/1-ilhap/index.html', 'v2/combat/draft/2-yeonui/index.html', 'v2/combat/draft/2b-webtoon/index.html', 'v2/combat/draft/2c-hancut/index.html']) {
  const t = fs.readFileSync(path.join(__dirname, '../..', f), 'utf8'); assert(t.indexOf('engine/energy.js') > 0 && t.indexOf('engine/energy.js') < t.indexOf('engine/bout.js'), f);
}
console.log('기운 검사 통과');
