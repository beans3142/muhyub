'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
global.window = global;
for (const [, f] of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(f)) require(path.resolve(f));
require('../../ui/resume.js'); LIFE.init();
const R = MuhyubResume;
{ const p = V2.create({ seed: 5, start: V2.START_IDS[0] }); LIFE.run(p).next(); const keys = Object.keys(p).sort().join('|'), r = p.R.rngAt, cultivation = p.cultivation; LIFE.snapshot(p); assert.equal(Object.keys(p).sort().join('|'), keys, '변화 기록은 생의 초기화 시점을 바꾸지 않는다'); assert.equal(p.cultivation, cultivation); assert.equal(p.R.rngAt, r); }
const answer = (P, r) => r.value && r.value.ask ? r.value.input ? null : LIFE.autoPick(P, r.value.options || [], P.R) : null;
const signature = P => JSON.stringify({ year: P.year, age: P.age, month: P.month, alive: P.alive, wealth: P.wealth, realm: P.realm, st: P.st, rng: P.R.rngAt, worldRng: P.world.R.rngAt, logs: P.log, arts: P.arts.map(a => [a.def.n, a.sung]), bonds: P.bonds.map(b => [b.id, b.name, b.age, b.realm, b.alive, b.bond]) });
let cases = 0;
for (const seed of [731, 811, 977]) {
  const P = V2.create({ start: 'tang', seed }), g = LIFE.run(P); let r = g.next(), guard = 0;
  while (!r.done && guard++ < 50000 && !(P.age >= 18 && r.value && r.value.tick === 'month' && P.month >= 3 && P.month <= 9 && P._yearState.safe)) r = g.next(answer(P, r));
  assert(!r.done && guard < 50000, '저장 경계에 닿아야 한다');
  const year = P.year, mo = P.month, pack = R._encode(P), tables = R._tablesNow();
  while (!r.done && P.year === year && guard++ < 60000) r = g.next(answer(P, r));
  const expected = signature(P);
  R._tablesPut(tables); const Q = R._decode(pack); LIFE.revive(Q); Q._resume = 1;
  assert.equal(Q.month, mo); const h = LIFE.run(Q); let s = h.next(), n = 0;
  while (!s.done && Q.year === year && n++ < 10000) s = h.next(answer(Q, s));
  assert.equal(signature(Q), expected, `씨앗 ${seed}: 연간 일정·보상·난수·인연이 그대로 이어져야 한다`); cases++;
}
console.log(`checkpoint: ${cases} mid-year resumes match uninterrupted events, rewards, growth and random streams`);
