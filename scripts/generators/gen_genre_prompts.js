// 단일 원본에서 태생·특성·사건 데이터와 생성 대기 프롬프트를 함께 만든다.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..', '..');
const bundles = JSON.parse(fs.readFileSync(path.join(root, 'src/data/events/genrelinks.json'), 'utf8'));
assert.equal(bundles.length, 12);
assert.equal(new Set(bundles.map(b => b.id)).size, bundles.length);
for (const b of bundles) {
  assert(/^[a-z_]+$/.test(b.id));
  assert(b.trait.n && b.trait.fx && b.scene.inspect);
  assert.equal(b.scene.variants.length, 2);
  const [a, c] = b.scene.variants;
  assert.equal(a.s || b.scene.s, c.s || b.scene.s, `${b.id}: common initial scene`);
  assert.deepEqual(a.ch.map(x => x.t), c.ch.map(x => x.t), `${b.id}: common choices`);
  for (const v of b.scene.variants) assert(v.clue && v.ch.length >= 2);
  for (const k of ['birth', 'origin', 'trait', 'scene']) assert(b.visual[k]);
}
const source = `// scripts/generators/gen_genre_prompts.js가 src/data/events/genrelinks.json에서 생성한다.
(function (G) {
G.GENRE_LINKS = ${JSON.stringify(bundles, null, 2)};
G.GENREBOOK = [];
for (const b of G.GENRE_LINKS) {
  const id = 'genre_' + b.id;
  const tr = { id, n: b.trait.n, e: b.trait.e, fx: b.trait.fx, tier: '범품', c: '태생' };
  if (!G.TRAITS_EVENT.some(t => t.id === id)) G.TRAITS_EVENT.push(tr);
  const origin = { id, n: b.n, w: 3, wealth: b.wealth, align: 0, status: b.status, career: b.career, martial: !!b.martial, tag: [id], saga: b.saga, birthFx: { traits: [tr.n] } };
  if (!G.ORIGINS.some(o => o.id === id)) { G.ORIGINS.push(origin); G.ORIGINS_STORY.push(origin); }
  G.GENREBOOK.push({ id, n: b.scene.n, src: b.scene.src, w: 6, max: 1, grade: '드묾', need: { tag: id, age: [12, 100] }, who: { r: b.scene.who, k: 'new' }, s: b.scene.s || b.scene.variants[0].s, ch: b.scene.variants[0].ch, variants: b.scene.variants, inspect: b.scene.inspect });
}
})(typeof window !== 'undefined' ? window : globalThis);
`;
const roster = JSON.parse(fs.readFileSync(path.join(root, 'assets/roster.json'), 'utf8'));
const style = roster.find(r => r.id === 'B21').prompt.split('Character')[0];
assert(style.includes('transparent'));
const sceneStyle = 'Generate an image. Wuxia life-simulation event illustration, wide 16:9 composition. Modern Korean murim action webtoon, bold variable ink linework, hard-edged two-step cel shading, muted colors, no text or readable lettering. Opaque environment background. No modern objects, no floating statistics. Show only observable details; do not reveal hidden identity, guilt, motives, ancestry, or whether the commission is genuine. ';
const prompts = [];
for (const b of bundles) {
  const links = { link: b.id, origin: 'genre_' + b.id, trait: b.trait.n, event: 'genre_' + b.id, status: 'prompt_ready' };
  for (const [sex, child, adult] of [['m', 'a boy', 'a man'], ['f', 'a girl', 'a woman']]) {
    prompts.push({ ...links, id: `genre_${b.id}_birth_${sex}`, kind: 'origin', sex, age: 8, prompt: style + `Character (${child}), age 8, child proportions and modest practical clothing: ${b.visual.birth} No adult occupation or rank is implied. No readable lettering. ` });
    prompts.push({ ...links, id: `genre_${b.id}_trait_${sex}`, kind: 'trait', sex, age: 25, prompt: style + `Character (${adult}), age 25: ${b.visual.origin} ${b.visual.trait} These are learned habits and equipment, not proof of morality, ancestry, or hidden powers. No readable lettering. ` });
  }
  prompts.push({ ...links, id: `genre_${b.id}_scene`, kind: 'event', prompt: sceneStyle + b.visual.scene });
}
fs.writeFileSync(path.join(root, 'src/data/events/genrebook.js'), source);
fs.writeFileSync(path.join(root, 'assets/roster_genre.json'), JSON.stringify(prompts, null, 2) + '\n');
console.log(JSON.stringify({ links: bundles.length, origins: bundles.length, traits: bundles.length, events: bundles.length, variants: bundles.length * 2, prompts: prompts.length }));
