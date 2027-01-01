'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
global.window = global;
for (const [, f] of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(f)) require(path.resolve(f));
LIFE.init();
const P = V2.create({ start: 'il', seed: 731 }); LIFE.run(P).next(); Object.assign(P, { age: 11, year: 1501, month: 4 });
const mother = P.bonds.find(n => n.rels.includes('어머니')); assert(mother); mother.alive = true; mother.home = P.home; P.place = P.home;
const def = SAGAS.find(s => s.id === 'merchant'), ch = def.ch.find(c => c.id === 'c1'), gift = ch.ch.find(c => c.t.includes('{어머니}'));
assert(gift.need(P));
mother.apart = true; assert(!gift.need(P)); mother.apart = false;
mother.home = 'kaifeng'; assert(!gift.need(P)); mother.home = P.home;
P.road = { from: P.home, to: 'kaifeng', with: [] }; assert(!gift.need(P));
P.road.with.push(mother.id); assert(gift.need(P));
for (const k of ['missing', 'gone', 'captive']) { mother[k] = true; assert(!gift.need(P), k); delete mother[k]; }
mother.alive = false; assert(!gift.need(P)); mother.alive = true; P.road.with = [];
P.saga = { def, chapter: 'c1', cast: {}, flags: {}, lastAge: 10, history: [] };
const g = LIFE._in.sagaYear(P, true); let r = g.next(); for (let i = 0; i < 20 && !r.done && !r.value.ask; i++) r = g.next();
assert(r.value && r.value.ask); assert(!r.value.options.some(o => String(o.t || o[0]).includes(mother.name) || String(o.t || o[0]).includes('께 드린다')));
console.log('family presence: home, separated, different town, road companion, missing, captive and dead passed');
