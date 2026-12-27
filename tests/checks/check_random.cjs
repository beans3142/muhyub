const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.join(__dirname, '..', '..');
const source = fs.readFileSync(path.join(root, 'src/engine/core/random.js'), 'utf8');
const sandbox = {}; vm.createContext(sandbox); vm.runInContext(source, sandbox);
const { rng } = require('../../src/engine/core/random.js');
const rows = require('./random-baseline.json');
for (const row of rows) {
  for (const factory of [rng, sandbox.MUHYUB_RANDOM.rng]) {
    const f = factory(row.seed);
    assert.deepEqual(row.vals, Array.from({length: row.vals.length}, () => f()));
    assert.equal(f.rngAt, row.at);
    assert.deepEqual(row.rest, Array.from({length: row.rest.length}, () => f()));
    const replay = factory(0, row.at);
    assert.deepEqual(row.rest, Array.from({length: row.rest.length}, () => replay()));
    assert.equal(Object.keys(f).includes('rngAt'), false);
  }
}
global.window = global;
const html = fs.readFileSync(path.join(root, 'scripts/lib/base_scripts.html'), 'utf8');
for (const [,src] of html.matchAll(/<script src="([^"?]+)/g)) {
  if (!/^src\/(data|engine)\//.test(src)) continue;
  require(path.join(root, src));
  if (src === 'src/engine/world.js') assert.equal(WORLDSIM._.rng, rng);
  if (src === 'src/engine/life.js') assert.equal(LIFE.rng, rng);
}
console.log('rng: original sequences, signed state, resume, isolated browser and Node, shared entrypoints passed');
