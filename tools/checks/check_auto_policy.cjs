'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'); global.window = global;
for (const [, f] of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(f)) require(path.resolve(f));
LIFE.init(); const P = V2.create({ start: 'tang', seed: 731 }); LIFE.run(P).next(); P.auto = true;
const A = LIFE.AUTO, q = (rank, form = '단발형') => ({ ask: '기존 사건', options: [['한다'], ['그만둔다']], tax: { rank, form } });
assert(A.reason(P, q(5))); assert(A.reason(P, q(4))); assert(!A.reason(P, q(3))); assert(A.reason(P, q(3, '연계형'))); assert(A.reason(P, q(3, '회수형'))); assert(!A.reason(P, q(2, '연계형')));
assert(A.reason(P, { ...q(1), ask: '성인식' })); assert(A.reason(P, { combat: { lethal: true } }));
A.configure(P, { minRank: 0, linked: false, life: false }); assert(!A.reason(P, q(5))); assert(!A.reason(P, q(3, '회수형')));
A.configure(P, { minRank: 4, linked: true, life: true });
const before = P.R.rngAt; for (let i = 0; i < 20; i++) A.reason(P, q(4)); assert.equal(P.R.rngAt, before, '정지 기준은 사건 난수를 소비하지 않는다');
const count = s => { const n = LIFE.srcPush(P, s); try { return A.delegated(P); } finally { LIFE.srcPop(P, n); } };
assert.equal(count('pathEvents'), false, '엔진이 직접 고르던 큰 사건도 물음을 내야 한다');
console.log('auto policy: existing weights, linked/return stories, life choices, delegation and random neutrality passed');

// 초빙에서 전쟁 소집으로 이어지는 같은 장면은 별개 사건의 충돌이 아니다.
{ const p = V2.create({ seed: 9100, start: V2.START_IDS[0] }); p.auto = true; const g = LIFE.run(p); let r = g.next(), turns = 0; while (!r.done && p.age < 27 && turns++ < 20000) { const v = r.value || {}; r = g.next(v.ask ? v.input ? null : LIFE.autoPick(p, v.options || [], p.R) : undefined); } assert.equal(p.v2.clash || 0, 0); }
