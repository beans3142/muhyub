// 평민 가족의 무공·성씨와 잔액 부족 의뢰를 직접 재현한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const [, file] of html.matchAll(/<script src="([^"?]+)/g)) {
  if (!/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(file)) continue;
  if (file === 'engine/life.js') {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    vm.runInThisContext(source.replace(/\}\)\(typeof window/, 'LIFE._testFamily = { npcLife, leadOffers, doAction, relHook, matchmaking, runTpl };\n})(typeof window'), { filename: file });
  } else require(path.join(root, file));
}
LIFE.init();
const T = LIFE._testFamily;
const origin = ORIGINS.find(o => o.career === 'farm' && !o.martial && !o.join && !(o.tag || []).includes('고아'));
assert(origin);
function make(seed = 101, name) {
  const P = V2.create({ seed, start: 'il', custom: { traits: [], ...(name ? { name } : {}) } });
  LIFE.run(P).next();
  P.age = 20;
  return P;
}
function drain(gen) { let r = gen.next(), steps = 0; while (!r.done && steps++ < 50) r = gen.next(0); assert(r.done); }
const P = make(), mother = P.bonds.find(b => b.rels.includes('어머니'));
mother.age = 35; P.R = () => 0.01;
for (let i = 0; i < 15; i++) { T.npcLife(P, mother); mother.age++; }
assert.equal(mother.realm, 0, 'a civilian mother must not cultivate automatically');
assert(!mother.title && !mother.epithet);
// 재능은 세상의 씨앗마다 달라 어떤 이는 스무 해가 걸린다. 여덟 세상 가운데 넷에서 열두 해 안에 오르면 가르침이 통하는 것이다
let grown = 0;
for (let seed = 101; seed < 109; seed++) {
  const P = make(seed), mother = P.bonds.find(b => b.rels.includes('어머니'));
  const pupil = { ...mother, name: '검산제자', rels: ['제자'], age: 20, martial: false, realm: 0, gr: undefined, tal: undefined };
  T.relHook(P, pupil, '제자'); P.R = () => 0.5; // 0.01이면 큰일이 해마다 겹쳐 제자가 먼저 죽는다
  for (let i = 0; i < 12 && !pupil.realm; i++) { T.npcLife(P, pupil); pupil.age++; P.year++; } // 경지는 해마다 쌓은 수련으로 오른다
  if (pupil.realm >= 1) grown++;
}
assert(grown >= 4, `explicit teaching must still permit cultivation (${grown}/8)`);
let siblings = 0;
for (let seed = 1; seed <= 30; seed++) {
  const p = make(seed);
  assert(p.surname, 'family surname must be stored');
  for (const n of p.bonds.filter(n => n.rels.some(r => ['아버지', '형제자매'].includes(r)))) {
    assert.equal(n.surname, p.surname, `${p.name} and ${n.name} must share a family surname`);
    assert(n.name.startsWith(p.surname));
    if (n.rels.includes('형제자매')) siblings++;
  }
}
assert(siblings > 0);
const compound = make(123, '남궁검산');
assert.equal(compound.surname, '남궁');
assert(compound.bonds.find(n => n.rels.includes('아버지')).name.startsWith('남궁'));
const poor = make(); poor.wealth = 0; poor.R = () => 0.99;
assert.equal(T.leadOffers(poor).length, 0, 'unaffordable paid leads must not be offered');
assert.equal(LIFE.actions(poor).find(a => a.id === 'intel').ok, false);
const rumoursBefore = (poor.rumorQueue || []).length;
drain(T.doAction(poor, 'intel'));
assert.equal((poor.rumorQueue || []).length, rumoursBefore, 'unpaid intel must give no information');
assert.equal(poor.wealth, 0);
const stale = make(); stale.wealth = 100; stale.R = () => 0.99;
const offer = T.leadOffers(stale)[0]; assert(offer);
stale.wealth = 0; drain(offer.go());
assert.equal(stale.leads.length, 0, 'recheck funds when an old offer is accepted');
assert(!Object.keys(stale.leadUsed || {}).length);
const paid = make(); paid.wealth = 100; paid.R = () => 0.99;
const paidOffer = T.leadOffers(paid)[0]; const cost = Number(paidOffer.cost);
assert(cost > 0); drain(paidOffer.go());
assert.equal(paid.wealth, 100 - cost); assert.equal(paid.leads.length, 1);
const meeting = make(); meeting.R = () => 0.01;
const scene = T.matchmaking(meeting).next().value;
assert.equal(scene.people.length, 2, 'matchmaker and prospective partner must both be present');
assert.notEqual(scene.people[0], scene.people[1]);
assert(scene.people.some(n => /중매/.test(n.role)));
assert(scene.people.includes(scene.who));
console.log(JSON.stringify({ civilianMother: true, taughtPupil: true, surnameLives: 30, siblings, compoundSurname: true, unpaidActionsBlocked: true, paidLead: true, matchmakingActors: 2 }));
