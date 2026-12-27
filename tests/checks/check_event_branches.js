// 추가 사건의 모든 선택과 독 면역, 제안 조사 경로를 직접 실행한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
global.window = global;
const root = path.join(__dirname, '..', '..');
// 실제 게임(v2) 화면이 싣는 엔진·데이터로 돌린다. 옛 v1 목록에는 새 장면 파일(src/data/scenes/evl 등)이 없어 사건 정리 대장이 합친 사건이 빈손으로 끝났다(2026-12-25)
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const [, file] of html.matchAll(/<script src="([^"?]+)/g)) {
  if (!/^src\/(data|engine)\//.test(file)) continue;
  if (file === 'src/engine/life.js') {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    vm.runInThisContext(source.replace(/\}\)\(typeof window/, 'LIFE._testEvents = { runTpl, tplOk, applyFx, proposalYear, birth };\n})(typeof window'), { filename: file });
  } else require(path.join(root, file));
}
LIFE.init();
const test = LIFE._testEvents;
function make() {
  const P = LIFE.create({ seed: 31415, noWorld: true, custom: { year: 1450, age: 30, realm: 3, traits: [], wealth: 100 } });
  drain(test.birth(P));
  return P;
}
function drain(gen, choice = 0) {
  let r = gen.next(), steps = 0;
  while (!r.done && steps++ < 100) r = gen.next(choice);
  assert(r.done, 'event must finish');
}
const immune = make();
immune.traits = [TRAITS_ACQ.find(t => t.n === '만독불침')];
assert(immune.traits[0]);
drain(test.applyFx(immune, ['poison:침독']));
assert(!immune.poison, '만독불침 must prevent event poison');
assert(!immune.cnt?.중독, 'immune exposure must not count as poisoning');
const ordinary = make();
drain(test.applyFx(ordinary, ['poison:침독']));
assert.equal(ordinary.poison, 1);
assert.equal(ordinary.cnt.중독, 1);
// 속사정은 조사 때문에 다시 뽑히지 않으며, 같은 접근에서 보상·피해가 달라진다.
function variantRun(roll, investigate) {
  const P = make(); P.R = () => roll;
  const template = {
    id: 'test_hidden_case', n: '같은 부탁', src: '의뢰', s: '봉한 상자를 맡아 달라 한다.',
    inspect: { c: '지략', dc: 50 },
    variants: [
      { clue: '봉인과 장부가 맞는다.', ch: [{ t: '상자를 맡는다', c: '없음', ok: ['wealth+10'] }, { t: '거절한다', c: '없음', ok: [] }] },
      { clue: '봉인 뒤에 금지품 표식이 있다.', ch: [{ t: '상자를 맡는다', c: '없음', ok: ['wealth-10'] }, { t: '거절한다', c: '없음', ok: [] }] },
    ],
  };
  const gen = test.runTpl(P, template, 6), first = gen.next();
  assert(first.value.ask);
  let r;
  if (investigate) {
    P.R = () => 0.98;
    r = gen.next(2); // 마지막 선택은 한 번만 가능한 조사다.
    assert.match(r.value.text, roll < 0.5 ? /봉인과 장부/ : /금지품/);
    assert.equal(r.value.options.length, 2);
    r = gen.next(1);
  } else r = gen.next(0);
  assert(r.done);
  return { P, text: first.value.text };
}
const good = variantRun(0.01, false), bad = variantRun(0.98, false);
assert.equal(good.P.wealth, 110);
assert.equal(bad.P.wealth, 90);
// 계절 묘사는 기존 난수에 따르므로 속사정에 공통인 제안 문구만 대조한다.
assert(good.text.includes('봉한 상자를 맡아 달라 한다.'));
assert(bad.text.includes('봉한 상자를 맡아 달라 한다.'));
assert.equal(variantRun(0.98, true).P.wealth, 100);
let branches = 0;
const fixtureMiss = new Set();
for (const t of MURIMBOOK6) {
  assert(LIFE.TPL.includes(t), `${t.id} must be loaded`);
  if (LIFE.EVL && LIFE.EVL.cut(t.id)) continue; // 사건 정리 대장이 뺀 사건은 더 뜨지 않는다
  for (let i = 0; i < t.ch.length; i++) for (const roll of [0.01, 0.98]) {
    const P = make();
    if (t.need.traitsAny) P.traits = [TRAITS_MINOR.concat(TRAITS, TRAITS_ACQ, TRAITS_COND, TRAITS_EVENT, TRAITS_LIFE).find(x => t.need.traitsAny.includes(x.n))].filter(Boolean);
    if (t.need.career) P.career = t.need.career;
    if (t.need.fame) P.fame = 1000000;
    if (t.need.member) P.member = { fid: FACTIONS.find(f => f.lad === 'sect').id, rank: 1 };
    if (t.need.rel) { P.bonds[0].alive = true; P.bonds[0].rels.push(t.need.rel); }
    if (t.id === 'p13_disband_sect') { P.world = P.world || {}; P.world.F = P.world.F || {}; P.world.F[P.member.fid] = Object.assign(P.world.F[P.member.fid] || {}, { state: '몰락' }); } // 폐문은 사문이 기운 때만(src/engine/relationships/continuity.js)
    if (LIFE.premOf(t)?.child) P.age = 13; // 대본이 나를 「꼬마」라 부르는 사건은 어릴 때만 온다(src/engine/life.js premOf)
    if (!test.tplOk(P, t)) { fixtureMiss.add(t.id); continue; } // 처지 층(전제·연속성·v3 처지)이 늘어 이 단순한 몸으로는 안 열리는 사건이 있다. 갈래 실행은 그대로 본다(실제 생의 도달은 check_flow·v2_gate가 본다)
    P.R = () => roll;
    drain(test.runTpl(P, t, 6), i);
    assert.equal(P.used[LIFE.EVL ? LIFE.EVL.key(t.id) : t.id], 1, t.id); // 사건 정리 대장이 합친 사건은 합쳐진 사건 이름으로 센다(src/engine/events/evledger.js)
    assert(Number.isFinite(P.wealth) && P.wealth >= 0, t.id);
    assert(!P.log.flatMap(c => c.lines).some(l => /\{who\}/.test(l.t)), t.id);
    assert(!test.tplOk(P, t), `${t.id} must respect max: 1`);
    branches++;
  }
}
// 같은 난수열의 같은 제안에서 조사 뒤 거절하면 사기 피해를 피한다.
let fakeSeed;
for (let seed = 1; seed <= 500; seed++) {
  const P = make(); P.R = LIFE.create({ seed, noWorld: true }).R;
  if (LIFE.proposalBuild(P)?.motive !== 'fakebook') continue;
  // 한 번에 보이는 선택지는 넷이라 「묻는다」가 빠지는 생도 있다. 두 길이 다 보이는 생을 고른다
  const Q = make(); Q.R = LIFE.create({ seed, noWorld: true }).R;
  const opts = (test.proposalYear(Q, true).next().value?.options || []).map(o => o[0]).join('|');
  if (/어디로 가는지 묻는다/.test(opts) && /손을 잡는다/.test(opts)) { fakeSeed = seed; break; }
}
assert(fakeSeed, 'fake offer seed');
function fakeOffer(investigate) {
  const P = make(); P.R = LIFE.create({ seed: fakeSeed, noWorld: true }).R;
  const gen = test.proposalYear(P, true);
  const first = gen.next(); assert.equal(first.value.ask, '함께 일하자는 제안');
  P.R = () => investigate ? 0.98 : 0.01;
  // 제안 장면(src/data/scenes/act_offer.js)의 선택지는 사람마다 순서와 개수가 다르다. 번호가 아니라 글로 고른다
  const choose = (r, re) => { const k = r.value.options.findIndex(o => re.test(o[0])); assert(k >= 0, `${re} 선택지가 없다: ${r.value.options.map(o => o[0]).join(' / ')}`); return gen.next(k); };
  let r = choose(first, investigate ? /어디로 가는지 묻는다/ : /손을 잡는다/), guard = 0, seen = false;
  while (!r.done && guard++ < 20) {
    if (r.value && r.value.ask === '제안의 속사정') { seen = true; assert.match(r.value.text, /구결은 몸 안에서 이어지지 않는다/); r = choose(r, /자리에서 일어난다/); }
    else r = gen.next(0);
  }
  assert(r.done); assert.equal(seen, investigate, '속사정은 물었을 때만 드러난다');
  return { P, text: first.value.text };
}
const accept = fakeOffer(false), investigate = fakeOffer(true);
assert.equal(accept.text, investigate.text);
assert(accept.P.wealth < 100, 'accepting an undetected fake costs money');
assert.equal(investigate.P.wealth, 100, 'investigate and refuse preserves money');
assert.equal(global.GENRE_LINKS?.length, 12, 'world backgrounds must be registered');
for (const b of GENRE_LINKS) {
  const P = LIFE.create({ seed: 891, noWorld: true, custom: { origin: 'genre_' + b.id, year: 1450, age: 20, traits: [] } });
  drain(test.birth(P));
  assert.equal(P.origin.id, 'genre_' + b.id);
  assert(P.traits.some(t => t.n === b.trait.n), `${b.id} birth trait`);
  const t = LIFE.TPL.find(t => t.id === 'genre_' + b.id);
  if (LIFE.EVL && (LIFE.EVL.cut(t.id) || LIFE.EVL.key(t.id) !== t.id)) continue; // 사건 정리 대장이 빼거나 새 장면으로 합친 배경 사건: 옛 판본·「상황을 더 살핀다」 틀은 더 쓰지 않는다
  assert(test.tplOk(P, t), JSON.stringify({id:b.id,need:t.need,member:P.member,age:P.age,realm:P.realm,flags:P.flags,plan:P.plan}));
  assert(!test.tplOk(make(), t), `${b.id} must not appear for unrelated origins`);
  for (const v of t.variants) for (let i = 0; i < v.ch.length; i++) {
    const p = make(); p.origin = P.origin; p.traits = P.traits.slice();
    drain(test.runTpl(p, { ...t, ...v, variants: null }, 6), i);
    assert(Number.isFinite(p.wealth) && p.wealth >= 0);
  }
  for (const roll of [0.01, 0.98]) {
    const p = make(); p.origin = P.origin; p.traits = P.traits.filter(t => t.n === b.trait.n); p.R = () => roll;
    const gen = test.runTpl(p, t, 6), first = gen.next();
    const inspectIndex = first.value.options.findIndex(o => o[0] === '상황을 더 살핀다');
    assert(inspectIndex >= 3, 'base choices plus one investigation option');
    const variant = t.variants[roll < 0.5 ? 0 : 1];
    p.R = () => 0.98;
    const investigated = gen.next(inspectIndex);
    assert(investigated.value.text.includes(variant.clue), `${b.id} stable truth`);
    assert(!investigated.value.options.some(o => o[0] === '상황을 더 살핀다'), 'inspection cannot repeat');
    drainAfter(gen, gen.next(2));
  }
}
const prompts = JSON.parse(fs.readFileSync(path.join(root, 'assets/roster_genre.json'), 'utf8'));
assert.equal(prompts.length, 60);
assert.equal(new Set(prompts.map(p => p.id)).size, prompts.length);
for (const p of prompts) {
  assert(GENRE_LINKS.some(b => b.id === p.link));
  assert.equal(p.status, 'prompt_ready');
  assert(p.prompt.length > 200);
}
function drainAfter(gen, result) {
  let r = result, guard = 0;
  while (!r.done && guard++ < 100) r = gen.next(0);
  assert(r.done);
}
console.log(JSON.stringify({ fixtureMiss: [...fixtureMiss], templates: MURIMBOOK6.length, branches, poisonImmunity: true, investigatedFakeOffer: true, genreLinks: GENRE_LINKS.length, prompts: prompts.length, totalEvents: LIFE.TPL.length, totalOrigins: ORIGINS.length, totalArts: ARTS.length }));
