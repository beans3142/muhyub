// 무공이 다르면 싸움도 다르다: 이름과 등급만 다르고 하는 일은 똑같은 공격 무공을 센다(docs/phases/p38-art-worth.md 9장)
const assert = require('assert'), path = require('path'), fs = require('fs');
process.chdir(path.join(__dirname, '../..')); global.window = global;
for (const [, f] of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(f)) require(path.resolve(f));
LIFE.init();
const PC = ART_PIECE, A = ARTS.filter(d => (d.roles || [d.role]).includes('공격'));
// 판정기가 실제로 읽는 것만 견준다. 싸움에 들지 않는 자료의 차이는 차이로 치지 않는다
const READ = /화상|둔화|동결|파갑|중독|마비|점혈|위압|탈혼|출혈|흡기|내상/;
const sig = d => [d.k, (d.my || [])[0], d.wx || '', d.yy || '', d.sp || '', (d.fx || []).filter(x => READ.test(x)).sort().join('+'), (d.tg || []).includes('마공') ? 1 : 0, PC.of(d).all.slice().sort().join('+')].join('/');
const groups = l => { const m = {}; for (const d of l) (m[sig(d)] = m[sig(d)] || []).push(d.n); return Object.values(m).sort((a, b) => b.length - a.length); };
const all = groups(A), by = g => groups(A.filter(d => g.includes(d.g)));
const low = by(['삼류']), mid = by(['이류', '일류']), top = A.filter(d => /상승|절세|신공/.test(d.g)), tops = groups(top);
console.log(`공격 무공 ${A.length}, 저마다 다른 묶음 ${all.length}, 가장 큰 묶음 ${all[0].length} ${all[0].slice(0, 4).join(' ')}`);
console.log(`삼류 가장 큰 묶음 ${low[0].length}, 이류·일류 ${mid[0].length}, 상승 이상 ${top.length} 가운데 ${tops.length}가지`);
assert(all.length > A.length * 0.72, '하는 일이 겹치는 무공이 너무 많다');
assert(mid[0].length < 8, `이류·일류에 똑같은 무공이 ${mid[0].length}개다: ${mid[0].join(' ')}`);
assert(tops.length >= top.length * 0.97, `상승 이상에서 겹친다: ${tops.filter(x => x.length > 1).map(x => x.join('=')).join(', ')}`);
const none = A.filter(d => d.g !== '삼류' && !PC.of(d).acts.length); assert(!none.length, `하는 일이 없는 무공: ${none.slice(0, 8).map(d => d.n).join(' ')}`);
// 절세와 신공은 심법과 걸음까지 저만의 규칙이 있다
const lone = ARTS.filter(d => /절세|신공/.test(d.g) && !PC.of(d).own); assert(!lone.length, `저만의 규칙이 없는 절세 무공: ${lone.map(d => d.n).join(' ')}`);
// 성이 오르면 할 수 있는 일이 는다. 일찍 피는 무공은 세 성이면 거의 다 열리고, 늦은 무공은 대성에서 하나를 더 얻는다
const W = LIFE.WORTH, cnt = (d, s) => PC.of(d, s).acts.length, rich = A.filter(d => PC.of(d).acts.length >= 4 && d.g !== '삼류');
for (const d of rich.slice(0, 400)) assert(cnt(d, 1) <= cnt(d, 6) && cnt(d, 6) <= cnt(d, 12) && (PC.of(d).stale || cnt(d, 1) < cnt(d, 12)), d.n);
const early = rich.find(d => W.bloom(d) === 'early'), late = A.find(d => W.bloom(d) === 'late');
assert(cnt(early, 4) >= cnt(early, 12) - 1); assert(!PC.of(late, 11).acts.some(k => PC.ACT[k].ripe) && PC.of(late, 12).acts.some(k => PC.ACT[k].ripe));
// 하는 못하는 일이 있고 상은 몰렸을 때 꺼낼 것이 있다. 한 우물로 벽을 넘으면 흠이 사라진다
const bad = A.find(d => W.tier(d) === 0 && d.g === '이류'), good = A.find(d => W.tier(d) === 2 && d.g === '이류');
assert(PC.of(bad).flaw && PC.of(bad, 12).acts.includes(PC.of(bad).flaw) && !PC.of(bad, 12, 1).acts.includes(PC.of(bad).flaw)); assert(PC.of(good).clutch && !PC.of(good, 5).acts.includes(PC.of(good).clutch));
// 이름을 한 글자씩 떼어 읽다 뜻이 어긋나지 않는다. 항마는 마기가 아니고 사자는 뱀이 아니며 발도의 도는 길이 아니다
for (const d of ARTS) for (const k of PC.of(d).all) assert(PC.ACT[k], `${d.n}: 없는 조각 ${k}`);
const has = (n, k) => { const d = ARTS.find(x => x.n === n); assert(d && PC.of(d).all.includes(k), `${n}에 ${k}가 없다`); }, not = (n, k) => { const d = ARTS.find(x => x.n === n); assert(d && !PC.of(d).all.includes(k), `${n}에 ${k}가 있다`); };
has('항마권', 'quell'); has('복마검법', 'quell'); has('사일검법', 'flash'); has('회마창', 'startle'); for (const n of ['달마검법', '항마권', '사마검법', '라마권공', '회마창', '마상창법']) not(n, 'demon'); for (const n of ['사자후', '사일검법']) not(n, 'venom');
const BUDDHA = /^(shaolin|emei|putuo|wutaip|jiuhua|potala|tianzhu)$/, evil = ARTS.filter(d => BUDDHA.test(d.f) && PC.of(d).all.includes('demon')); assert(!evil.length, `불가의 무공에 마기: ${evil.map(d => d.n).join(' ')}`);
// 말에는 숫자가 없다
for (const [k, a] of Object.entries(PC.ACT)) for (const t of [...a.w, ...a.t]) assert(!/\d|undefined/.test(t), k + ' ' + t);
console.log('무공마다 다른 싸움 검사 통과');
