// 피할 수 없는 화(engine/events/peril.js)와 죽음 경로 보강(2026-12-04)의 회귀 검사.
// 실행: node tools/checks/check_peril.js
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
LIFE.init();
const drive = (P, gen, pick = () => 0) => { let r = gen.next(), g = 0; while (!r.done && g++ < 2000) r = gen.next(r.value && r.value.ask ? pick(r.value) : undefined); };
function adult(seed, realm, infamy) {
  const P = LIFE.create({ seed, noWorld: true, custom: { year: 1450 } }); P.auto = true;
  P.age = 30; P.realm = realm; P.infamy = infamy; P.alive = true; P.wounds = []; P.hurt = 0;
  return P;
}
// 사경(engine/events/brink.js, 2026-12-25): 처음 넘어가는 고비는 죽음이 아니라 사경이다. 게임은 다음 달에 사경 장면을 연다. pick 0은 누워 쉬는 길, 2는 목숨을 걸고 일어나는 길
const settle = (P, pick = 0) => { if (P.alive && P.brink && P.brink.open) { drive(P, LIFE.BR.scene(P), () => pick); return true; } return false; };
const fell = P => !P.alive || !!(P.brink && P.brink.open); // 고비를 넘겼다: 사경이거나 죽음
const lines = P => P.log.flatMap(c => (c.lines || []).map(l => String(l.t)));
// 1. 노림이 없으면 아무도 오지 않는다
{ const P = adult(11, 3, 0); for (let y = 0; y < 20; y++) drive(P, LIFE.PR.year(P)); assert.equal(lines(P).filter(t => /현상금|추살대|돈으로 칼을 샀다/.test(t)).length, 0, '노림 없는 사람에게 추적이 왔다'); }
// 2. 악명이 천하에 퍼지면 거의 해마다 온다. 연달아 오는 해가 있다
{ let came = 0, chain = 0, dead = 0, brink = 0, first = 0, N = 60;
  for (let s = 0; s < N; s++) { const P = adult(100 + s, 4, 1e7); for (let y = 0; y < 10 && P.alive; y++) { const before = lines(P).length; P.year++; drive(P, LIFE.PR.year(P)); const t = lines(P).slice(before); if (t.some(x => /현상금|방이 붙었다/.test(x))) came++; if (t.some(x => /달포도 되지 않아 또/.test(x))) chain++; if (settle(P)) brink++; } if (!P.alive) { dead++; if (!P.brink || !P.brink.n) first++; } }
  console.log(`악명 최고 절정 ${N}명 × 10년: 추적 ${came}회, 연달아 ${chain}회, 사경 ${brink}번, 죽음 ${dead}명`);
  assert(came >= N * 3, '악명이 높은데 추적이 드물다'); assert(chain >= 1, '연달아 오는 해가 없다'); assert(brink >= 1, '사경이 없다'); assert(dead >= N * 0.1, '악명 높은 사람이 거의 죽지 않는다'); assert.equal(first, 0, '예고 없이 첫 고비에 죽었다'); }
// 3. 독: 알아채지 못한 범인은 자주 죽고, 화경은 거의 죽지 않는다
{ let again = 0; const rate = realm => { let d = 0; for (let s = 0; s < 200; s++) { const P = adult(500 + s, realm, 0); P.real = 0; drive(P, LIFE.PR.poison(P, '원수', '검사')); if (fell(P)) { d++; assert(P.alive, '첫 독에 예고 없이 죽었다'); settle(P); P.alive && drive(P, LIFE.PR.poison(P, '원수', '검사')); if (!P.alive) { again++; assert.equal(P.causeKind, 'poison'); } } } return d / 200; };
  const r0 = rate(0), r6 = rate(6); console.log(`독으로 넘어간 몫: 범인 ${(r0 * 100).toFixed(0)}%, 화경 ${(r6 * 100).toFixed(0)}%, 잇달아 독을 먹고 죽은 사람 ${again}명`); assert(again >= 20, '사경 뒤에 또 독을 먹어도 죽지 않는다');
  assert(r0 >= 0.25 && r6 <= 0.05, '독의 치명도가 경지를 따르지 않는다'); }
// 4. 주화입마의 폐인: 경지를 잃고 단전이 깨진다
{ let crip = 0; for (let s = 0; s < 100; s++) { const P = adult(900 + s, 3, 0); P.qi = 50; if (LIFE.crippleByQi(P, '검사')) { crip++; assert.equal(P.realm, 0); assert.equal(P.qi, 0); assert(P.flags.crippled); } }
  console.log(`일류 주화입마 실패 100번 중 폐인 ${crip}번`); assert(crip >= 20 && crip <= 55); }
// 5. 사경을 헤매는 몸에 또 큰 상처가 나면 죽기도 한다(범인), 상처가 겹쳐 위중이 되면 갓 입은 위중으로 다시 센다
{ let d = 0; for (let s = 0; s < 200; s++) { const P = adult(1300 + s, 0, 0); LIFE._in.hurtMe(P, 3, { kind: '외상' }); P.year += 3; LIFE._in.hurtMe(P, 3, { kind: '외상' }); if (fell(P)) d++; if (P.alive) assert.equal(Math.max(...P.wounds.map(w => w.y)), P.year); }
  console.log(`범인 위중+위중 200번 중 사경이나 죽음 ${d}번`); assert(d >= 50 && d <= 140); }
// 6. 억지 부상 정리: 평범한 선택은 글에 없는 상처를 입지 않고, 몸을 건 선택만 적힌 대로 다친다(위중은 대실패에서만)
{ const tame = LIFE._in.tameHurt, P = adult(1700, 2, 0), T0 = { n: '장부 다툼', s: '빚쟁이가 장부를 내민다.' };
  assert.deepEqual(tame(P, T0, { t: '장부를 펴 놓고 따진다', c: '지략' }, '실패', ['hurt:중상', 'wealth-5'], '말이 막혔다.'), ['wealth-5']);
  assert.deepEqual(tame(P, T0, { t: '묵묵히 해낸다', c: '지속' }, '실패', ['hurt:중상'], '도끼가 미끄러져 발등을 찍었다.'), ['hurt:경상']);
  assert.deepEqual(tame(P, { n: '주화입마의 조짐', s: '' }, { t: '멈추고 다스린다', c: '정신력' }, '실패', ['hurt:중상'], '기가 엉켰다.'), ['hurt:경상']);
  assert.deepEqual(tame(P, T0, { t: '벼랑을 탄다', c: '지속' }, '실패', ['hurt:위중'], ''), ['hurt:중상']);
  assert.deepEqual(tame(P, T0, { t: '벼랑을 탄다', c: '지속' }, '대실패', ['hurt:위중'], ''), ['hurt:위중']);
  assert.deepEqual(tame(P, T0, { t: '정면으로 나선다', c: '싸움' }, '실패', ['hurt:중상'], ''), ['hurt:중상']);
  console.log('억지 부상 정리 6건 통과'); }
// 7. 다친 몸으로 수련: 한 가지로 끝나지 않는다. 더딤·헛수고·조금·멀쩡·트임·벌어짐이 모두 나온다
{ const seen = {}; for (let s = 0; s < 400; s++) { const P = adult(2100 + s, 2, 0); const art = LIFE._in.mainArt(P); const w = { k: '외상', lv: 2, part: '팔', left: 6, total: 6, y: P.year }; P.wounds = [w]; const r = LIFE._in.woundedTrainRoll(P, w, art); seen[r.k] = (seen[r.k] || 0) + 1; }
  console.log('다친 몸 수련 400번:', JSON.stringify(seen)); for (const k of ['open', 'waste', 'slow', 'little', 'fine']) assert(seen[k] > 0, `다친 몸 수련에 ${k}가 없다`); assert(seen.slow + seen.little + seen.waste > seen.fine, '다쳐도 멀쩡한 게 너무 흔하다'); }
// 8. 치료는 상처 무게만큼은 걸린다: 위중은 아무리 잘 맞아도 여섯 달, 중상은 두 달 밑으로 줄지 않는다(영약은 예외)
{ const P = adult(2600, 2, 0); P.wounds = [{ k: '외상', lv: 3, part: '배', left: 12, total: 12, y: P.year }, { k: '내상', lv: 2, part: '', left: 5, total: 5, y: P.year }];
  LIFE._in.treatWound(P, 0.01); assert(P.wounds.find(w => w.lv === 3).left >= 6, '위중이 한 번에 나았다'); }
// 9. 경지 높은 사람의 큰 상처는 동네 의원이 아니라 큰 의원 길이 열린다. 값은 상처와 경지를 따른다
{ const P = adult(2700, 4, 0); P.wealth = 1e6; P.wounds = [{ k: '외상', lv: 2, part: '어깨', left: 8, total: 8, y: P.year }]; P.hurt = 2;
  const ns = LIFE.E.woundOffers(P).map(o => o.n); assert(!ns.includes('고을 의원을 찾아간다'), '절정의 중상을 동네 의원이 맡는다'); assert(ns.includes('큰 의원을 찾아간다'), '큰 의원 길이 없다');
  const Q = adult(2701, 0, 0); Q.wealth = 1e6; Q.wounds = [{ k: '외상', lv: 1, part: '팔', left: 2, total: 2, y: Q.year }]; Q.hurt = 1; const o = LIFE.E.woundOffers(Q).find(x => x.n === '고을 의원을 찾아간다');
  assert(o, '범인 경상에 동네 의원이 없다'); console.log('의원 길:', ns.join(' · '), '| 범인 경상:', o.hint); }
console.log('check_peril 통과');
