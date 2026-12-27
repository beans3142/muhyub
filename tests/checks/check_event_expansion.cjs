// Loads exactly the scripts the V2 page loads; fails on missing files and invalid content.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
require('../../src/combat/engine/conditions.js');
for (const [, src] of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) {
  if (/^src\/(data|engine)\//.test(src)) require(path.join(root, src));
}
LIFE.init();
const stats = new Set(['없음','싸움','지략','풍모','성품','의지','수읽기','학식','정교','이해','순발','정신력','체력','지속','위압','반응','근력','유연','회복','자질:근골','자질:오성','언변']);
const ids = new Set(), names = new Map();
for (const t of LIFE.TPL) names.set(t.n, (names.get(t.n) || 0) + 1);
const oldInsight = LIFE.V.insight, P = V2.create({ seed: 11, start: 'jeong' });
P.age = 40; P.traits = []; P.R = () => 0.9;
let deep = 0, guarded = 0;
for (const t of V2BOOK) {
  assert(!ids.has(t.id), 'duplicate id ' + t.id); ids.add(t.id);
  assert.equal(LIFE.TPL.filter(x => x.id === t.id).length, 1, t.id);
  assert.equal(names.get(t.n), 1, 'duplicate title ' + t.n);
  assert(t.s && t.who?.r && t.at && t.ch.length >= 3, t.id);
  assert(t.facts.length >= 2 && t.facts.length <= 4, t.id);
  const tags = new Set(t.facts.filter(f => f.open).map(f => f.open));
  for (const f of t.facts) if (f.lv) { assert(stats.has(f.by), t.id + ' by'); assert(f.lv.length >= 3, t.id + ' levels'); assert(!f.open || f.at <= 2, t.id + ' gated at 3'); }
  for (const c of t.ch) {
    assert(stats.has(c.c) && c.t && c.r?.ok && (c.c === '없음' || c.r.bad), t.id + ' choice');
    if (c.need?.startsWith('seen:')) { assert(tags.has(c.need.slice(5)), t.id + ' missing clue'); guarded++; }
  }
  LIFE.V.insight = () => 100;
  LIFE.scene(P, t.facts, null);
  for (const c of t.ch) if (c.need?.startsWith('seen:')) assert(P._seen.has(c.need.slice(5)), t.id + ' unreachable clue');
}
// These preexisting level-3 clues must open choices while their unwitnessed certainty stays hidden.
for (const t of LIFE.TPL) for (const f of t.facts || []) if (f.open && f.at === 3 && f.lv?.[2] && (t.ch || []).some(c => c.need === 'seen:' + f.open)) {
  LIFE.V.insight = () => 100; const text = LIFE.scene(P, [f], null);
  assert(P._seen.has(f.open), t.id + ' high insight still locked');
  if (f.lv[3] && f.lv[3] !== f.lv[2]) assert(!text.includes(f.lv[3]), t.id + ' certainty leak');
  LIFE.V.insight = () => 75; LIFE.scene(P, [f], null); assert(!P._seen.has(f.open), t.id + ' medium insight unlocked deep clue');
  LIFE.V.insight = () => 100; P.age = 9; LIFE.scene(P, [f], null); assert(!P._seen.has(f.open), t.id + ' child unlocked deep clue'); P.age = 40;
  deep++;
}
// 124: 자리 사건(src/data/events/seatbook.js)의 깊은 단서 여섯(곳간 장부·장문인의 후계·담장 밖 소작인·아래에서 올라오는 칼·부두 국숫집 자릿세·총채의 사자)이 더해졌다(2026-12-24)
// 118: ob_clan_branch_meal(방계 밥상)이 src/data/events/stage_clan.js의 장면 형식 명절 잔치로 옮겨 가며 빠졌다(2026-12-14)
assert.equal(deep, 124, 'all remaining legacy level-3 choice clues, including the repaired shoulder clue');
LIFE.V.insight = oldInsight;
const ok = (need, p = P) => LIFE.EVX.tplOk(p, { need });
P.place = 'luoyang'; P.year = 1511;
assert(ok({ war: 'war1', wst: 'soon', yr: [1510,1511], region: '하남' }));
assert(!ok({ war: 'war1', wst: 'on' })); assert(!ok({ yr: [1512,1517] })); assert(!ok({ region: '북해' }));
P.year = 1512; assert(ok({ war: 'war1', wst: 'on' })); assert(!ok({ war: 'war1', wst: 'soon' }));
P.year = 1518; assert(ok({ war: 'war1', wst: 'after' }));
P.year = 1522; assert(!ok({ war: 'war1', wst: 'after' }));
const ma = V2.create({ seed: 11, start: 'ma' }); ma.year = 1512; ma.place = 'luoyang';
assert(ok({ war: 'war1', wst: 'on' }, ma), 'western war must not hide overlapping war1');
P.apt.풍모 = 0; assert(ok({ pmMax: 0 })); assert(!ok({ pm: 1 }));
P.apt.풍모 = 70; assert(ok({ pm: 70, pmMax: 70 })); assert(!ok({ pm: 71 })); assert(!ok({ pmMax: 69 }));
P.member = null; assert(!ok({ seat: 'low' }));
for (const [rank, seat] of [[0,'low'],[1,'low'],[2,'mid'],[3,'mid'],[4,'high'],[5,'high']]) {
  P.member = { rank }; assert(ok({ seat })); assert(!ok({ seat: seat === 'high' ? 'low' : 'high' }));
}
P.flags.ronin = true; assert(!ok({ seat: 'high' })); delete P.flags.ronin;
// The base page has no V2 condition evaluator and must fail closed.
const evx = LIFE.EVX; LIFE.EVX = null; P.member = null;
assert(!LIFE._in.tplOk(P, { id: 'test', src: '생애', need: { pm: 1 } })); LIFE.EVX = evx;
assert.equal(V2BOOK.length, 93);
const patchedIds = ['a','b','c','d'].flatMap(x => [...fs.readFileSync(path.join(root, 'src/data/events/factpatch4' + x + '.js'), 'utf8').matchAll(/^  (\w+): \{/gm)].map(m => m[1]));
let hooks = 0;
for (const t of V2BOOK.concat(LIFE.TPL.filter(t => patchedIds.includes(t.id)))) for (const effect of new Set((V2BOOK.includes(t) ? t.ch : FACTPATCH[t.id].add || []).flatMap(c => [...c.ok, ...c.bad]).filter(e => e.startsWith('hook:')))) {
  const p = V2.create({ seed: 314, start: 'il' }); LIFE.run(p).next(); p.age = 35; p.auto = false;
  const npc = LIFE._in.makeNpc(p, t.who?.r || '찾아온 사람', [-1,0]);
  assert(LIFE.D.fx(p, effect, npc, t), t.id + ' effect not handled');
  const h = p.hooks.at(-1); assert(h, t.id + ' hook not scheduled');
  if (LIFE.V.HOOKS.includes(h.k)) assert(h.u?.t && t.hookContext, t.id + ' typed hook missing context');
  p.year = h.due;
  const gen = LIFE._in.hookEvent(p, h, 1); let r = gen.next(), steps = 0;
  while (!r.done && steps++ < 1000) {
    if (r.value?.ask) {
      assert(!/undefined|null/.test(r.value.ask + ' ' + r.value.text), t.id + ' malformed followup');
      r = gen.next((r.value.options || []).length - 1);
    } else r = gen.next();
  }
  assert(r.done, t.id + ' followup stalled');
  assert(!p.log.some(card => card.lines.some(line => /undefined|null/.test(line.t))), t.id + ' malformed followup log'); hooks++;
}
// 제목(src/data/scenes/act_heads.js): 한 갈래 이름을 여러 판이 나눠 쓰면 판마다 보이는 제목이 있고, 제목표의 열쇠는 모두 있는 판이다
for (const [id, d] of Object.entries(ACTS)) { const H = ACT_HEADS[id] || {}, by = {}; for (const h of d.happen) (by[h.title || '-'] = by[h.title || '-'] || []).push(h);
  if (d.happen.length > 1) for (const [t, l] of Object.entries(by)) if (l.length > 1) for (const h of l) assert(h.head || H[h.id], `${id}/${h.id}: 「${t}」의 판에 제 제목이 없다`); }
for (const [id, H] of Object.entries(ACT_HEADS)) for (const [h, v] of Object.entries(H)) { assert(ACTS[id] && ACTS[id].happen.some(x => x.id === h), `제목표에 없는 판: ${id}/${h}`); assert(typeof v !== 'string' || !/\d/.test(v), `제목의 숫자: ${id}/${h}`); }
console.log(JSON.stringify({ events: V2BOOK.length, layeredPatches: ['a','b','c','d'].map(x => (fs.readFileSync(path.join(root, 'src/data/events/factpatch4' + x + '.js'), 'utf8').match(/^  \w+: \{/gm) || []).length), guardedChoices: guarded, legacyDeepClues: deep, conditions: 'pass' }, null, 2));
console.log('followup variants exercised:', hooks);
