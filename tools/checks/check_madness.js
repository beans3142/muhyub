// 마공·사공·광증(engine/cultivation/madness.js, docs/phases/p29-madness.md) 회귀 검사.
// 실행: node tools/checks/check_madness.js
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
LIFE.init();
const I = LIFE._in, MAD = LIFE.MAD;
const drive = (P, gen, pick = () => 0) => { let r = gen.next(), g = 0; while (!r.done && g++ < 5000) r = gen.next(r.value && r.value.ask ? pick(r.value) : undefined); };
function adult(seed, realm) {
  const P = LIFE.create({ seed, noWorld: true, custom: { year: 1450 } }); P.auto = true;
  P.age = 30; P.realm = realm; P.alive = true; P.wounds = []; P.hurt = 0; P.member = null;
  return P;
}
const lines = P => P.log.flatMap(c => (c.lines || []).map(l => String(l.t)));
const ARTS = window.ARTS, tg = (d, t) => (d.tg || []).includes(t);
// 1. 마공 축기 ×1.5는 데이터에만 있다(엔진이 한 번 더 곱하지 않는다)
{ const src = fs.readFileSync(path.join(root, 'engine', 'life.js'), 'utf8'); assert(/isDemonArt\(h\.def\) && !h\.def\.ng \? 1\.5 : 1/.test(src), '마공 축기 이중 배율이 남아 있다');
  assert(ARTS.filter(d => d.k === '심법' && tg(d, '마공')).every(d => d.ng), '마공 심법 데이터에 ng가 없다'); }
// 2. 사공: 일류까지 ×1.3, 초절정부터 더디고 상한 −2
{ const d = ARTS.find(d => tg(d, '사공') && d.role === '공격'), a = { def: d, sung: 0 };
  const P = adult(1, 2); assert.equal(MAD.trainMul(P, a), 1.3); assert.equal(MAD.capAdj(P, a), 0);
  P.realm = 5; assert(MAD.trainMul(P, a) < 1); assert.equal(MAD.capAdj(P, a), -2);
  console.log(`사공 「${d.n}」: 이류 ×1.3, 초절정 ×${MAD.trainMul(P, a)}·상한 −2`); }
// 3. 가전: 핏줄이면 빠르고, 피가 다르면 상한 −2
{ const d = ARTS.find(d => tg(d, '가전')), a = { def: d, sung: 0 }, P = adult(2, 3);
  assert.equal(MAD.capAdj(P, a), -2); P.origin = Object.assign({}, P.origin, { f: d.f }); assert.equal(MAD.capAdj(P, a), 0); assert.equal(MAD.trainMul(P, a), 1.2); }
// 4. 정파 평판 상한: 마공을 쓰면 0, 낙인이면 −50
{ const P = adult(3, 3), jf = window.FACTIONS.find(f => f.t === '정'), d = ARTS.find(d => d.k === '심법' && tg(d, '마공') && d.g === '이류');
  I.repAdd(P, jf.id, 50); assert.equal(P.rep[jf.id], 50);
  I.learn(P, d, '검사'); P.arts.find(a => a.def === d).sung = 3; assert(P.flags.maHeart);
  I.repAdd(P, jf.id, 10); assert(P.rep[jf.id] <= 0, '마공 수련자의 정파 평판이 0을 넘는다');
  P.flags.maBrand = 1; I.repAdd(P, jf.id, 10); assert(P.rep[jf.id] <= -50, '낙인이 −50을 지키지 않는다'); }
// 5. 살생 흡수: 마공 심법이면 죽인 자의 기운이 들어온다
{ const P = adult(4, 3), d = ARTS.find(d => d.k === '심법' && tg(d, '마공') && d.g === '일류');
  I.learn(P, d, '검사'); P.arts.find(a => a.def === d).sung = 3; P.capa = 100; P.qi = 10; const ma0 = I.qn(P).ma;
  MAD.onKill(P, { realm: 3, name: '검사' }, { lethal: true }); assert(P.qi > 10 && I.qn(P).ma > ma0, '흡수되지 않았다');
  assert(lines(P).some(t => /빨려 들어왔다/.test(t))); }
// 6. 이지 상실: 선택이 손을 떠난다(싸우는 쪽으로)
{ const P = adult(5, 3); MAD.st(P).rage = 6; MAD.st(P).lv = 3;
  const q = { ask: '검사', text: '', options: [['물러난다', ''], ['칼을 뽑아 벤다', '']] };
  for (let k = 0; k < 20; k++) assert.equal(MAD.force(P, q).idx, 1);
  MAD.st(P).rage = 0; MAD.st(P).lv = 0; assert.equal(MAD.force(P, q), null); }
// 7. 광기가 쌓이면 단계가 오르고, 날뛰고, 돌아오거나 끝난다
{ let rage = 0, ends = 0, back = 0, N = 60;
  for (let s = 0; s < N; s++) { const P = adult(100 + s, 4); const m = MAD.st(P); m.pts = 95;
    for (let y = 0; y < 15 && P.alive; y++) { drive(P, MAD.year(P), q => q.options.length - 1); P.year++; P.age++; m.pts = Math.max(m.pts, m.rage > 0 ? 0 : 85); }
    if (m.rages) rage++; if (!P.alive || P.flags.madForever || P.flags.crippled) ends++; if (m.rages && m.lv < 3 && !P.flags.madForever) back++; }
  console.log(`광기 95에서 시작한 절정 ${N}명 × 15년: 이지 상실 ${rage}명, 돌아옴 ${back}명, 끝(죽음·폐인·광마로 남음) ${ends}명`);
  assert(rage >= N * 0.5, '이지 상실이 드물다'); assert(ends >= 1, '끝나는 사람이 없다'); }
// 8. 탈마: 입마한 초절정이 폐관하면 드물게 마기의 고삐를 잡는다. 잡으면 광증이 사라진다
{ let ok = 0, N = 80;
  for (let s = 0; s < N; s++) { const P = adult(300 + s, 5), d = ARTS.find(d => d.k === '심법' && tg(d, '마공') && d.g === '상승');
    I.learn(P, d, '검사'); P.arts.find(a => a.def === d).sung = 6; I.qn(P).ma = 90; P.enl = 4; P.flags.ipma = 1; P.plan = '폐관';
    for (let y = 0; y < 10 && P.alive && !P.flags.talma; y++) { drive(P, MAD.year(P)); P.year++; P.age++; }
    if (P.flags.talma) { ok++; assert(!P.traits.some(t => /광증|이지 상실|입마/.test(t.n))); assert.equal(MAD.st(P).pts, 0); } }
  console.log(`입마한 초절정 ${N}명 × 10년 폐관: 탈마 ${ok}명`); assert(ok >= 1 && ok <= N * 0.6, '탈마가 너무 쉽거나 없다'); }
console.log('check_madness: 통과');
