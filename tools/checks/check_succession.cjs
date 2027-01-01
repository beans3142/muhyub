'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
global.window = global;
for (const [, f] of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(f)) require(path.resolve(f));
LIFE.init();
const P = V2.create({ start: 'tang', seed: 731 }); LIFE.run(P).next();
Object.assign(P, { age: 76, year: 1566, month: 8, alive: false, wealth: 2104, name: '옛 스승' });
const n = LIFE._in.makeNpc(P, '제자', [4, 4], { band: [4, 4], age: 40, sex: 'f' });
Object.assign(n, { name: '계승 제자', age: 40, realm: 4, stage: 1, wealth: 17.25, home: 'changan', place: 'luoyang', alive: true, rels: ['제자'], member: { fid: 'huashan', rank: 2, kind: '정식', since: 1542 }, traits: [TRAITS.find(t => t.good === 1)], hurt: 1 });
n.arts = [ARTS.find(a => a.role === '공격' && a.f === 'huashan') || ARTS.find(a => a.role === '공격')].filter(Boolean).map(def => ({ def, sung: 6, year: 1540, prof: 7 }));
LIFE._in.meet(P, n, '제자');
const oldRng = P.R.rngAt, oldWorld = P.world;
const next = V2.create(LIFE.legacy(P, n.id)), g = LIFE.run(next); g.next();
assert.equal(next.name, n.name); assert.equal(next.sex, n.sex); assert.equal(next.age, 40); assert.equal(next.year, 1566); assert.equal(next.month, 8);
assert.equal(next.realm, 4); assert.equal(next.stage, 1); assert.equal(next.member.fid, 'huashan'); assert.equal(next.member.rank, 2);
assert.equal(next.wealth, 17.25); assert.equal(next.place, 'luoyang'); assert.equal(next.home, 'changan'); assert.equal(next.hurt, 1);
assert(next.arts.some(a => a.def.n === n.arts[0].def.n && a.prof === 7)); assert(next.traits.some(t => t.id === n.traits[0].id));
assert(next.bonds.some(b => b.name === '옛 스승' && !b.alive && b.rels.includes('옛 스승')));
assert(!next.bonds.some(b => b.id === n.id)); assert.notEqual(next.world, oldWorld); assert.equal(next.world.year, oldWorld.year);
assert.equal(next.world.v2.P, next); assert.equal(P.R.rngAt, oldRng); assert.equal(P.alive, false);
assert.equal(n.age, 40); assert.equal(n.wealth, 17.25);
console.log('succession: identity, present time, skills, possessions, relationships and independent world passed');

// 명부 인물을 계승하면 그 명부의 자동 성장·만남·예정된 죽음과 분리한다.
{ const before = V2.create({ start: 'tang', seed: 743 }); LIFE.run(before).next();
  const person = V2.PEOPLE.find(p => p.born <= before.year - 18 && before.world.v2.people[p.id].diedY == null);
  assert(person); const npc = V2.meetV2(before, V2.BY_ID[person.id], '제자'); npc.rels = ['제자'];
  before.alive = false; const heir = V2.create(LIFE.legacy(before, npc.id)), X = heir.world.v2;
  assert(V2.isPlayer(heir, person.id)); assert(V2.isPlayer(heir, person.name));
  assert.equal(V2.meetV2(heir, V2.BY_ID[person.id], '아는 사람'), null);
  const state = JSON.stringify(X.people[person.id].gr);
  LIFE.GROW.world(heir.world, heir.year + 1); assert.equal(JSON.stringify(X.people[person.id].gr), state);
  assert.equal(LIFE.GROW.cellOf(heir, person.id, heir.year), heir.realm * 3 + heir.stage);
  V2.kill(heir, person.id, 'old'); assert.equal(X.people[person.id].diedY, null); assert(heir.alive);
  assert(!heir.bonds.some(b => b.v2id === person.id));
  heir.alive = false; V2.syncPlayer(heir); assert.equal(X.people[person.id].diedY, heir.year);
  console.log('succession: registered identity, self encounter, independent growth and actual death passed');
}

// 일반 NPC의 압축 자료도 초보 출생 자료로 되돌리지 않는다.
{ const npc = LIFE._in.makeNpc(P, '제자', [4, 4], { band: [4, 4], age: 40, sex: 'f' }); Object.assign(npc, { age: 40, g: 3, sung: 9, skill: 9, qiK: 1.2, member: { fid: 'huashan', rank: 2, kind: '정식' }, rels: ['제자'] }); delete npc.arts; LIFE._in.meet(P, npc, '제자'); const heir = V2.create(LIFE.legacy(P, npc.id)); assert.equal(heir.realm, npc.realm); assert.equal(heir.stage, npc.stage); assert.equal(typeof heir.skill, 'object'); assert(heir.arts.some(a => a.def.f === 'huashan')); assert(heir.arts.every(a => Math.abs(LIFE._in.s12(a) - 9) < .0001)); assert(Math.abs(heir.qi - LIFE._in.REQQI[heir.realm] * 1.2) < .0001); }
