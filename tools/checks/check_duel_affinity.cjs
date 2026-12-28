// 일대일 싸움의 상성·거리·숙련·위력(docs/phases/p36-duel-affinity.md). 판정기만 불러 규칙과 큰 승률을 본다.
const assert = require('assert'), path = require('path');
const B = require(path.join(__dirname, '../../v2/combat/engine/bout.js'));
const F = (sty, weapon, o = {}) => Object.assign({ n: '무인', realm: 3, stage: 1, sty, exp: 0.5, eye: 1, weapon, base: [1, 1, 1, 1] }, o);
const make = (a, b, seed = 7, o = {}) => B.create(Object.assign({ lethal: true, me: Object.assign({}, a), foes: [Object.assign({ id: 'f1' }, b)], seed }, o));
const auto = (g) => { let k = 0; while (!g.over && k++ < 400) { if (B.waiting(g) === 'me') B.act(g, B.autoChoice(g)); else B.step(g); } assert(g.over, '싸움이 끝나지 않는다'); return /승$/.test(g.over.stage) && g.over.stage !== '무승부'; };
let seed = 0;
// 자리를 바꿔 가며 재서 먼저 움직이는 쪽의 치우침을 없앤다
const rate = (a, b, n) => { let w = 0; for (let i = 0; i < n; i++) { const flip = i % 2; if (auto(make(flip ? b : a, flip ? a : b, 7919 * ++seed)) !== !!flip) w++; } return (100 * w) / n; };

// 1. 시작 거리: 긴 병기가 있으면 멀고, 기습이면 닿는다. 여럿이면 늘 닿는다
const g = make(F('강', '창'), F('강', '검')), me = g.fighters.me, f1 = g.fighters.f1;
const gapNow = (x) => B.gapOf(x, x.fighters.me, x.fighters.f1);
assert.equal(gapNow(g), 2);
assert.equal(B.gapOf(g, f1, me), 2);
assert.equal(gapNow(make(F('강', '검'), F('강', '도'))), 1);
assert.equal(gapNow(make(F('강', '창'), F('강', '검'), 7, { ambush: 'me' })), 1);
assert.equal(gapNow(B.create({ lethal: true, seed: 3, me: F('강', '창'), foes: [F('강', '검', { id: 'f1' }), F('강', '검', { id: 'f2' })] })), 1);

// 2. 편한 거리는 병기마다 다르고, 나쁜 자리에서는 옮길 길이 열린다
assert(B.reachGain(g, me, f1, null, 2) > 0.4 && B.reachGain(g, me, f1, null, 0) < -0.2);
assert.equal(B.moveFor(g, f1, me, null).move, 'in');
{ const x = make(F('강', '창'), F('강', '권')); x.gaps['f1|me'] = 0; assert.equal(B.moveFor(x, x.fighters.me, x.fighters.f1, null).move, 'out'); }
{ const x = make(F('강', '창'), F('강', '창')); for (const k of [0, 1, 2]) assert.equal(B.reachGain(x, x.fighters.me, x.fighters.f1, null, k), 0); }
{
  let moved = 0;
  for (let s = 1; s <= 60; s++) {
    const x = make(F('쾌', '권'), F('강', '창'), s * 31);
    const ev = B.act(x, { kind: 'atk', form: x.fighters.me.forms[0], myo: '쾌', target: 'f1', move: 'in' });
    if (ev.some((e) => e.k === 'gap' && e.who === 'me' && e.why === 'in' && e.gap === 1)) moved++;
  }
  assert(moved > 20 && moved < 60, '파고들기 ' + moved);
}

// 3. 결 고리의 부호, 중과 환, 다 보이는 속임수
const lean = (a, d, mk) => { const x = make(a, d); return B.leanOf(x, x.fighters.me, x.fighters.f1, null, mk); };
for (const [a, b] of Object.entries(B.BEAT)) {
  const w = lean(F(a, '검'), F(b, '검'), a), l = lean(F(b, '검'), F(a, '검'), b);
  assert(w.x > 1.1 && w.g < 0, a + ' 이김 ' + b);
  assert(l.x < 1 && l.g > 0, b + ' 짐 ' + a);
}
assert(lean(F('강', '검'), F('변', '검'), '중').x > lean(F('강', '검'), F('변', '검'), '강').x);
assert(lean(F('강', '검'), F('쾌', '검'), '중').x < 1);
assert(lean(F('변', '검'), F('강', '검'), '환').x > lean(F('변', '검'), F('강', '검'), '변').x);
assert.equal(lean(F('변', '검'), F('쾌', '검', { base: [1, 1, 1, 2] }), '변').x, 1);
// 경지가 위인 상대에게는 이로운 몫이 줄고, 모두 합해도 정한 폭을 넘지 않는다
assert(lean(F('유', '검'), F('강', '검', { realm: 4 }), '유').x < lean(F('유', '검'), F('강', '검'), '유').x);
for (const a of Object.keys(B.BEAT)) for (const b of Object.keys(B.BEAT)) for (const w of Object.keys(B.REACH)) for (const mk of B.MYO_KEYS) {
  const v = lean(F(a, w), F(b, '검'), mk);
  assert(v.x >= B.LEAN.min && v.x <= B.LEAN.max && Math.abs(v.g) <= B.LEAN.gmax);
}

// 4. 상대도 손이 꼬이고, 거리의 글에는 숫자와 빈 이름이 없다
{
  let f = 0;
  for (let s = 1; s <= 40; s++) { const x = make(F('강', '검'), F('강', '검', { hand0: -0.8, exp: 0.1 }), s * 17); auto(x); for (const e of x.log) if (e.fumble && e.who === 'f1') { f++; assert(B.say(x, e)); } }
  assert(f > 0, '서툰 상대가 한 번도 꼬이지 않는다');
}
for (const why of ['in', 'stuck', 'out', 'enter', 'grab', 'push']) for (const who of ['me', 'f1']) for (const gap of [0, 1]) {
  const t = B.say(g, { k: 'gap', who, to: who === 'me' ? 'f1' : 'me', gap, was: 1, why });
  assert(t && !/[0-9]|undefined/.test(t), t);
}

// 5. 큰 승률: 상성은 기울이고, 경지는 넘지 못한다
const ring = Object.entries(B.BEAT).map(([a, b]) => [a + '/' + b, rate(F(a, '검'), F(b, '검'), 500)]);
for (const [k, v] of ring) assert(v > 49 && v < 70, k + ' ' + v);
assert(ring.reduce((t, x) => t + x[1], 0) / 4 > 53.5, '결 고리가 느껴지지 않는다');
const best = { q: 0.24, blade: 3, hand0: 0.6 };
const fine = rate(F('강', '검', best), F('강', '검'), 300), up = rate(F('유', '창', best), F('강', '권', { realm: 4 }), 200);
assert(fine > 62, '좋은 무공과 병기, 솜씨 ' + fine);
assert(up <= 20, '한 경지 위를 넘었다 ' + up);
console.log('통과 결', ring.map((x) => x.join(' ')).join(', '), '· 위력', fine.toFixed(0), '· 한 경지 위', up.toFixed(0));
