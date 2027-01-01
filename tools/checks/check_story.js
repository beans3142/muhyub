require('../../v2/combat/engine/conditions.js');
// 공용 엔진(engine/, data/)만 본다. 나이와 경지를 정해 태어나는 생은 v2 시작에 없어 v1 목록으로 돈다. 서비스하는 화면의 생은 test_v3.js와 v2_gate.js가 본다.
// 데이터 연결, 숙명 분기, 재난과 포로 상태의 회귀 검산.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const match of html.matchAll(/<script src="([^"?]+)/g)) {
  assert(fs.existsSync(path.join(root, match[1])), `missing script ${match[1]}`);
  if (!match[1].startsWith('ui/')) require(path.join(root, match[1]));
}
for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) if (match[1].trim()) new vm.Script(match[1]);
LIFE.init();
assert.equal(SAGAS.length, 18);
assert.equal(MURIMBOOK5.length, 58);
assert.equal(MURIMBOOK6.length, 50);
assert.equal(new Set(TRAITS_MINOR.map(t => t.id)).size, TRAITS_MINOR.length);
// 화면 글의 돈은 말로 읽고(AGENTS.md 숫자 금지), 정확한 셈은 moneyExact가 맡는다(2026-12-15)
assert.equal(LIFE.moneyRecord(0), '한 푼도 없음');
assert.equal(LIFE.moneyRecord(.015), '십오 문');
assert.equal(LIFE.moneyRecord(5.015), '오 냥 십오 문');
assert.equal(LIFE.moneyExact(0), '0문');
assert.equal(LIFE.moneyExact(0.03), '30문');
assert.equal(LIFE.moneyExact(1.08), '1냥 80문');
assert.equal(LIFE.moneyExact(19999), '1만 9,999냥');
assert.equal(LIFE.money(0), '푼돈');
assert.equal(LIFE.money(1.08), '한 냥');
assert.equal(LIFE.money(250), '이백여 냥');
assert.equal(LIFE.money(19999), '만여 냥');
const namedMissing = NAMED.filter(n => n.art && !ARTS.some(a => a.n === n.art));
assert.deepEqual(namedMissing.map(n => n.name), [], 'named arts must resolve');
for (const saga of SAGAS) {
  const ids = new Set(saga.ch.map(c => c.id));
  for (const ch of saga.ch) for (const c of ch.ch) for (const next of [].concat(c.go || []).filter(x => x != null) /* 배열 안의 null은 그 결과에서 이야기가 끝난다는 뜻(engine/life.js saga) */) assert(ids.has(next), `${saga.id}:${ch.id} -> ${next}`);
}
function make(seed, custom = {}) {
  const P = LIFE.create({ seed, noWorld: true, custom: { year: 1450, ...custom } });
  P.auto = true;
  const gen = LIFE.run(P); const r = gen.next();
  return { P, gen, r };
}
function finish(state) {
  let { P, gen, r } = state, guard = 0;
  while (!r.done && guard++ < 15000) r = gen.next(r.value && r.value.ask ? Math.floor(P.R() * r.value.options.length) : undefined);
  assert(r.done, `stuck seed ${P.seed}`);
  assert(P.end, `missing ending ${P.seed}`);
  // 장 머리말 검사에서 사건 본문의 제사장(祭司長)은 빼고 본다
  // 15단계: 숙명은 일부 생에만 붙고, 끝까지 간 생만 엔딩에서 이름이 드러난다
  assert(!P.end.story || (P.saga && P.saga.end), `story shown without finished saga ${P.seed}`);
  assert(!P.log.flatMap(c => c.lines).some(l => /이 생의 이야기|제\d장|(?<![가-힣])(?!제사장)제[일이삼사오육]장(?![가-힣])/.test(l.t)), `saga revealed in log ${P.seed}`);
  assert(Number.isFinite(P.wealth) && P.wealth >= 0, JSON.stringify({ seed: P.seed, wealth: P.wealth, last: P.log.slice(-1) }));
  assert(P.bonds.some(b => b.rels.includes('아버지')));
  assert(P.bonds.some(b => b.rels.includes('어머니')));
  assert(!P.log.flatMap(c => c.lines).some(l => /\{(?:나|고향|아버지|어머니|원수|은인|형제|돌잡이)(?::[^}]+)?\}/.test(l.t)), `unfilled story token ${P.seed}`);
  return P;
}
const exact = make(42, { name: '검산', sex: 'f', age: 20, realm: 4, apt: { 오성: 90 }, wealth: 17.25, saga: 'rival', traits: [] }).P;
assert.equal(exact.name, '검산'); assert.equal(exact.sex, 'f'); assert.equal(exact.realm, 4); assert.equal(exact.apt.오성, 90); assert.equal(exact.wealth, 17.25); assert.equal(exact.saga.def.id, 'rival');
const senseNpc = { alive: true, name: '검산상대', role: '복면인', realm: 2, stage: 0, g: 1, sung: 8, qiK: 1, real: 100, shown: 2, men: 30 };
exact.realm = 0; exact.real = 0; assert.equal(LIFE.senseScene(exact, senseNpc), '');
// 22단계 기감 단계: 절정+실전은 머릿수 어림과 기척 수준, 초절정이면 정확한 머릿수와 자리
exact.realm = 2; exact.real = 0; assert.doesNotMatch(LIFE.senseScene(exact, senseNpc), /시선이 느껴진다|명 남짓/); // 기감이 낮으면 머릿수를 읽지 못한다(「시선이 느껴진다」 줄은 2026-12-24 장면 층 정리에서 뺐다)
exact.realm = 4; exact.real = 500; assert.match(LIFE.senseScene(exact, senseNpc), /스무 명 남짓이 주위를 에워싸고 있었다\. 숨결로 보아 삼류/);
exact.realm = 5; exact.real = 500; assert.match(LIFE.senseScene(exact, senseNpc), /서른 명 남짓이 나를 둘러싸고/); // 2026-12-24 장면 층 정리: 앞·옆·뒤 머릿수 나열을 한 문장으로
exact.realm = 4;
assert.notEqual(LIFE.itemSense(exact, { k: 'pill', q: '상품', qi: 30 }), LIFE.itemSense({ ...exact, realm: 0 }, { k: 'pill', q: '상품', qi: 30 }));
// 삼백 명의 생은(2026-12-28: 천 명이면 GitHub에서 13분이라 줄였다. 비율로 보는 기준이라 표본이 줄어도 같은 것을 잰다) 프로세스 여럿으로 나눠 돈다(2026-12-16: 혼자 335초라 회귀 전체의 꼬리였다). STORY_SHARD=k/n이면 그 몫만 돌고 결과를 JSON으로 내고 끝낸다
const t0 = Date.now(), stats = { lives: 300, sagaLives: 0, sagaAdults: 0, adults: 0, completed: 0, crises: 0, captives: 0, rich: 0 }, kinds = new Set(), realms = {};
function storyShard(k, n) {
  for (let i = k; i < stats.lives; i += n) {
    const P = finish(make(1000 + i * 7919)); if (P.saga) { kinds.add(P.saga.def.id); stats.sagaLives++; }
    if (P.age >= 15) { stats.adults++; if (P.saga) stats.sagaAdults++; if (P.saga && P.saga.end) stats.completed++; }
    if (P.flags.lastCrisis != null) stats.crises++;
    if (P.log.some(c => c.lines.some(l => /나포되어/.test(l.t)))) stats.captives++;
    if (P.ach.has('부자')) stats.rich++;
    realms[P.peak] = (realms[P.peak] || 0) + 1;
  }
}
if (process.env.STORY_SHARD) { const [k, n] = process.env.STORY_SHARD.split('/').map(Number); storyShard(k, n); process.stdout.write('\n@@' + JSON.stringify({ stats, kinds: [...kinds], realms })); process.exit(0); }
(async () => {
{ const slots = require('../lib/slots.js'), n = slots.CAP;
  const outs = await Promise.all(Array.from({ length: n }, (_, k) => slots.run(__filename, [], { env: { STORY_SHARD: `${k}/${n}` } }).then(({ err, so, se }) => { if (err) throw new Error(String(se || err).slice(0, 400)); return JSON.parse(so.split('\n@@').pop()); })));
  for (const o of outs) { for (const key of Object.keys(stats)) if (key !== 'lives') stats[key] += o.stats[key]; for (const x of o.kinds) kinds.add(x); for (const [r, v] of Object.entries(o.realms)) realms[r] = (realms[r] || 0) + v; } }
const sameOrigin = new Set(); let noSaga = 0; for (let i = 0; i < 100; i++) { const sp = make(i * 977 + 7, { origin: 'st_halfbook' }).P; if (sp.saga) sameOrigin.add(sp.saga.def.id); else noSaga++; }
assert(sameOrigin.size >= 3, 'same origin needs varied stories');
assert(noSaga > 0 && stats.sagaLives > stats.lives * 0.1 && stats.sagaLives < stats.lives * 0.7, 'sagas must be optional but present');
assert(kinds.size >= 12, 'most saga kinds should appear');
const motives = new Set(); for (let i = 0; i < 200; i++) { const p = make(i * 51 + 3, { age: 20 }).P; const offer = LIFE.proposalBuild(p); if (offer) motives.add(offer.motive); }
assert(motives.size >= 8, 'offers must contain distinct hidden motives');
assert(stats.crises > 0 && stats.crises < stats.lives, 'crises must be optional');
const outcomes = new Set();
for (let seed = 1; seed <= 200; seed++) {
  const P = make(seed, { age: 20 }).P;
  const f = FACTIONS.find(f => f.lad === 'bandit' && PLACES2[f.at] && (!f.from || f.from[0] <= P.year));
  P.place = P.home = f.at;
  for (const n of P.bonds.filter(n => n.family)) n.home = f.at;
  if (seed % 2) P.brink = { n: 1, last: { 싸움: P.year - 1 }, push: null, open: null }; // 절반은 한 해 전에 사경을 겪은 몸이다. 첫 고비는 사경이고, 되풀이하면 죽는다(engine/events/brink.js)
  const gen = LIFE.localCrisis(P, 'raid'); let r = gen.next(), steps = 0;
  while (!r.done && steps++ < 20) r = gen.next(0);
  assert(P.alive || seed % 2, '첫 고비에 예고 없이 죽었다');
  outcomes.add(!P.alive ? 'death' : P.brink && P.brink.open ? 'brink' : P.captivity ? 'captured' : P.hurt ? 'injured' : 'escaped');
}
assert(outcomes.has('captured') && outcomes.has('death') && outcomes.has('brink') && outcomes.has('escaped'), JSON.stringify([...outcomes]));
console.log(JSON.stringify({ ...stats, storyKinds: kinds.size, completedAdultPct: +(100 * stats.completed / Math.max(1, stats.sagaAdults)).toFixed(1), raidOutcomes: [...outcomes], realms, seconds: +((Date.now() - t0) / 1000).toFixed(1) }, null, 2));
})().catch(e => { console.error(e); process.exit(1); });
