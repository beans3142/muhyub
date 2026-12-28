// 무공의 값: 등급 안의 하·중·상, 피는 때, 한 우물, 갈래마다 다른 경지의 힘(docs/phases/p38-art-worth.md 3장)
const assert = require('assert'), path = require('path'), fs = require('fs');
const root = path.join(__dirname, '../..'); process.chdir(root); global.window = global;
require(path.join(root, 'v2/combat/engine/conditions.js'));
for (const [, f] of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(f)) require(path.resolve(f));
LIFE.init();
const W = LIFE.WORTH, B = require(path.join(root, 'v2/combat/engine/bout.js')), EN = B.energy, G = ['삼류', '이류', '일류', '상승', '절세'];

// 1. 칸: 등급마다 셋으로 고르게 갈리고, 아래 등급의 상이 위 등급의 하를 넘지 않는다
for (const g of G.slice(0, 4)) { const n = [0, 0, 0]; for (const d of ARTS) if (d.g === g) n[W.tier(d)]++; const s = n[0] + n[1] + n[2]; n.forEach((x, t) => assert(x / s > 0.25 && x / s < 0.42, `${g} ${t}칸이 치우쳤다 ${n}`)); }
const TECH = LIFE._in.TECH || [1, 1.5, 2.2, 4, 8, 15], at = (g, t) => ARTS.find(d => d.g === g && W.tier(d) === t && !W.bloom(d) && d.role === '공격');
for (let i = 0; i < 4; i++) { const a = at(G[i], 2), b = at(G[i + 1], 0); if (a && b) assert(TECH[i] * W.tierK(a) < TECH[i + 1] * W.tierK(b), `${G[i]} 상이 ${G[i + 1]} 하를 넘는다`); }
assert.equal(W.tier(ARTS.find(d => d.g === '신공')), 1);

// 2. 피는 때: 마공은 일찍, 정종 심법과 초식 많은 무공은 늦게. 늦은 무공은 낮은 성에서 처지고 대성에서 앞선다
const demon = ARTS.find(d => (d.tg || []).includes('마공')), late = ARTS.find(d => d.k === '심법' && d.g === '일류' && W.bloom(d) === 'late'), many = ARTS.find(d => d.peak && !W.bloom(d).startsWith('e')), even = at('일류', 1);
assert.equal(W.bloom(demon), 'early'); assert(late && many && W.bloom(many) === 'late');
assert(W.powK(demon, 4) > W.powK(even, 4) && W.powK(even, 4) > W.powK(late, 4) && W.powK(late, 12) > W.powK(even, 12) && W.powK(even, 12) > W.powK(demon, 12));
assert(W.edge(late, 5) < 0 && W.edge(late, 12) > 0 && W.edge(demon, 4) > 0 && W.edge(demon, 12) < 0);
{ const P = { traits: [] }, Q = { traits: [{ n: '대기만성' }] }, a = { def: late }; assert(W.train(Q, a) > W.train(P, a), '늦은 사람과 늦은 무공이 겹쳐 더뎌진다'); }

// 3. 한 우물: 스무 해 전에는 넘지 않고, 넘을 수 있는 벽은 둘까지다
{ const b = ARTS.find(d => d.g === '삼류' && d.role === '공격'), a = { def: b, sung: b.max || 12, well: null }, keep = LIFE._in.mainArt, lines = [], say = LIFE._in.say;
  LIFE._in.mainArt = () => a; LIFE._in.say = (P, t) => lines.push(t);
  const P = { arts: [a], flags: {}, apt: { 오성: 60 }, events: [], age: 40, R: () => 0.001 };
  for (let y = 0; y < 19; y++) W.year(P); assert.equal(W.well(a), 0); for (let y = 0; y < 60; y++) W.year(P);
  LIFE._in.mainArt = keep; LIFE._in.say = say;
  assert.equal(W.well(a), 2); assert.equal(W.grade(a), 2); assert.equal(lines.length, 2); for (const t of lines) assert(!/\d|undefined/.test(t), t); }

// 4. 말: 숫자가 없고 비어 있지 않다
for (const d of [demon, late, many, at('일류', 2)]) { const t = W.learnLine(d); assert(t && !/\d|undefined|NaN/.test(t), d.n + ': ' + t); }

// 5. 갈래와 경지
const F = (r, o = {}) => Object.assign({ n: '무인', realm: r, stage: 1, sty: '강', exp: 0.5, eye: 1, weapon: '검', base: [1, 1, 1, 1], emit: EN.emitOf(r, 1) }, o);
let seed = 0;
const run = (a, b) => { const g = B.create({ lethal: true, me: { ...a }, foes: [{ id: 'f1', ...b }], seed: 7919 * ++seed }); let k = 0; while (!g.over && k++ < 400) { if (B.waiting(g) === 'me') B.act(g, B.autoChoice(g)); else B.step(g); } for (const e of g.log) if (e.k === 'rave') { raves++; assert(!/\d|undefined/.test(B.say(g, e))); } return /승$/.test((g.over && g.over.stage) || ''); };
let raves = 0;
// 300판은 오차가 위아래 여섯 판이라 멀쩡한 값도 걸렸다. 800판이면 세 판 반쯤이다
const band = (name, a, b, lo, hi, n = 800) => { let w = 0; for (let i = 0; i < n; i++) { const f = i % 2; if (run(f ? b : a, f ? a : b) !== !!f) w++; } const r = (100 * w) / n; console.log(name, r.toFixed(0)); assert(r >= lo && r <= hi, `${name} ${r}`); };
const ma = { way: '마공', pur: 70, forms: [{ n: '마검', pow: 0.5, t: '공', weapon: '검', demonic: true }] }, jeong = { way: '정종', pur: 95 },
  po = { weapon: '독공', forms: [{ n: '독장', pow: 0.5, t: '공', weapon: '독공', effects: ['중독'] }] }, palm = { weapon: '장', forms: [{ n: '장법', pow: 0.5, t: '공', weapon: '장' }] };
band('일류 마공 대 보통', F(3, ma), F(3), 55, 70);
band('초절정 마공 대 정종', F(5, ma), F(5, jeong), 33, 47); assert(raves > 0, '마성이 한 번도 치밀지 않는다');
band('화경 마공 대 정종', F(6, ma), F(6, jeong), 40, 55);
band('이류 독공 대 보통', F(2, po), F(2, palm), 60, 75);
band('화경 독공 대 보통', F(6, po), F(6, palm), 45, 61);
console.log('무공의 값 검사 통과');
