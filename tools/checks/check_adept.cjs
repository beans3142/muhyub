// 상성, 병기 숙련과 겪은 싸움, 호신강기, 창안(docs/phases/p38-art-worth.md 5~7장)
const assert = require('assert'), fs = require('fs'), path = require('path'); process.chdir(path.join(__dirname, '../..')); global.window = global;
for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(m[1])) require(path.resolve(m[1]));
LIFE.init(); const B = BOUT, EN = B.energy, AF = B.affinity, AD = B.adept, PC = ART_PIECE;
const F = (r, o = {}) => ({ n: '무인', realm: r, stage: 1, sty: '강', exp: .5, eye: 1, weapon: '검', base: [1, 1, 1, 1], emit: EN.emitOf(r, 1), ...o, forms: [{ n: '수', pow: .5, t: '공', weapon: '검', ...(o.f || {}) }] });
const T = { n: 0 }; let seed = 0;
const run = (a, b, s) => { const g = B.create({ lethal: true, me: { ...a }, foes: [{ id: 'f1', ...b }], seed: s }); let k = 0; while (!g.over && k++ < 400) { if (B.waiting(g) === 'me') B.act(g, B.autoChoice(g)); else B.step(g); } assert(g.over);
  for (const e of g.log) for (const k of ['shell', 'crack', 'recoil', 'unity', 'burst']) if (e[k]) { T[k] = (T[k] || 0) + 1; const t = B.say(g, e); assert(t && !/\d|undefined|null|NaN/.test(t), k + ' ' + t); }
  for (const e of g.log) if (/^(aff|leave|erupt)$/.test(e.k)) { T[e.k] = (T[e.k] || 0) + 1; const t = B.say(g, e); assert(!/\d|undefined|null/.test(t) && (e.k === 'leave' || t), e.k + t); } return /승$/.test(g.over.stage); };
const rate = (a, b, n = 200) => { let w = 0; for (let i = 0; i < n; i++) { const f = i % 2; if (run(f ? b : a, f ? a : b, 7919 * ++seed) !== !!f) w++; } return 100 * w / n; };
const say = (n, v, lo, hi) => { console.log(n, v.toFixed(1)); assert(v >= lo && v <= hi, `${n} ${v}`); };
// 상성: 이기는 기운은 유리하고, 결까지 맞으면 압도한다. 경지의 벽은 넘지 못한다. 이김에는 모두 까닭이 있다
for (const x in AF.OVER) for (const y of AF.OVER[x]) { assert(AF.WHY[x + y], x + y); assert(!(AF.OVER[y] || '').includes(x), '서로 이긴다 ' + x + y); }
const fire = F(4, { f: { wx: '화', my: '강' } }), water = rate(F(4, { f: { wx: '수' } }), fire, 300), soft = rate(F(4, { sty: '유', f: { wx: '수', my: '유' } }), fire, 300);
say('물 대 불', water, 55, 78); say('부드러운 물 대 굳센 불', soft, 66, 90); assert(soft > water);
say('한 경지 위 불 앞의 물', rate(F(3, { f: { wx: '수' } }), fire), 0, 8);
// 병기를 쥔 손: 칸마다 하는 일이 하나씩 늘고 병기마다 다르다
const all = new Set(); for (const g in AD.HAND) { assert.equal(AD.HAND[g].length, 3); for (const x of AD.HAND[g]) { assert(!all.has(x.w[1])); all.add(x.w[1]); } }
assert(!AD.hand('검', 20) && AD.hand('검', 40).acts.length === 1 && AD.hand('검', 90).acts.length === 3);
say('겪은 싸움이 있는 사람', rate(F(4, { inner: AD.scars({ 속임: 9, 고비: 9, 상대검: 9 }, []) }), F(4), 300), 52, 75);
// 겪은 만큼만 남는다. 비무로는 죽을 고비가 남지 않는다
{ const P = { realm: 3 }, foe = { realm: 3, t: '사' }; for (let i = 0; i < 4; i++) AD.mark(P, foe, { lethal: true, hurt: 2 }); assert(P.tried.고비 === 4 && P.tried.속임 === 4 && !P.tried.윗수); const Q = { realm: 3 }; AD.mark(Q, foe, { spar: true, hurt: 2 }); assert(!Q.tried.고비); for (const k in AD.SCAR) assert(AD.learnLine(k), k); }
for (const [n, k] of Object.entries(AD.DEEPEN)) { assert(TRAITS_ACQ.some(t => t.n === n), n); assert(AD.scars({}, [n]).some(x => x.n === k)); }
// 호신강기와 합일의 수, 되돌아오는 내상
say('화경 대 초절정', rate(F(6), F(5), 100), 90, 100); rate(F(6, { way: '마공' }), F(6, { unity: '검' })); rate(F(7), F(7, { way: '정종' })); rate(F(6, { f: { sp: '빙' } }), F(6, { f: { wx: '화' } }), 60);
say('초절정 마공 대 정종', rate(F(5, { way: '마공', pur: 70 }), F(5, { way: '정종', pur: 95 }), 300), 30, 52);
for (const k of ['shell', 'crack', 'unity', 'recoil', 'aff', 'leave', 'erupt']) assert(T[k] > 0, '한 번도 나오지 않는다: ' + k); assert(T.shell > T.crack * 3);
{ const g = B.create({ lethal: true, me: F(5), foes: [{ id: 'f1', ...F(5) }], seed: 3 }); assert(!EN.canShell(g.fighters.me), '초절정은 호신강기를 두르지 못한다'); }
// 창안: 바탕과 다른 무공이 나오고, 버린 것이 약점으로 남고, 신공은 나오지 않고, 이름이 조각을 말한다
{ const src = ARTS.filter(a => a.role === '공격' && ['일류', '상승', '절세', '신공'].includes(a.g)), seen = new Set(); let n = 0;
  for (let s = 0; s < 60; s++) { const P = V2.create({ seed: 500 + s, start: V2.START_IDS[s % V2.START_IDS.length] }); P.epithet = null; P.tried = [{ 독: 5 }, { 속임: 9 }, { 여럿: 4 }, { 고비: 5 }][s % 4]; const m = src[(s * 97) % src.length], d = LIFE.INVENT.make(P, m, { gi: 5, way: ['base', 'zero'][s % 2] });
    assert(d.g !== '신공' && d.n !== m.n && !d._forms && d.inv.acts.length && PC.ACT[d.inv.flaw].flaw && !PC.of(d).own, d.n); assert(PC.of(d).acts.includes(d.inv.flaw)); assert(PC.letters(d.n).length, d.n); assert(!/\d|undefined/.test(LIFE.INVENT.tell(d))); seen.add(d.inv.acts.join() + d.inv.flaw); n++; }
  assert(seen.size > n * 0.7, '지은 무공이 서로 같다 ' + seen.size);
  const P0 = V2.create({ seed: 77, start: V2.START_IDS[0] }); for (const m of src) assert(LIFE.INVENT.lived(P0, m).length >= 2, m.n + ': 담을 것이 하나뿐이다'); }
for (const f of ['v2/index.html', 'tools/lib/base_scripts.html', ...fs.readdirSync('v2/combat/draft').map(d => `v2/combat/draft/${d}/index.html`).filter(f => fs.existsSync(f) && /engine\/bout\.js/.test(fs.readFileSync(f, 'utf8')))]) { const t = fs.readFileSync(f, 'utf8'); assert(t.indexOf('engine/adept.js') > t.indexOf('engine/pieces.js') && t.indexOf('engine/affinity.js') > 0 && t.indexOf('engine/adept.js') < t.indexOf('engine/bout.js'), f); }
console.log('상성·숙련·호신강기·창안 검사 통과', JSON.stringify(T));
