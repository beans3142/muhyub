const assert = require('node:assert/strict');
const { createSync, editionOf, loadFailure } = require('../../ui/account.js');

(async () => {
  for (const url of ['/v2/', '/v4/index.html', '/muhyub/v4/']) assert.equal(editionOf(url), 'v2');
  assert.equal(editionOf('/index.html'), 'v1');
  assert.match(loadFailure({ status: 401 }), /로그인/);
  assert.match(loadFailure({ status: 503 }), /보관소/);
  assert.match(loadFailure({ name: 'TimeoutError' }), /응답이 늦/);
  const writes = [], cache = new Map(); let release;
  const sync = createSync({ userId: 'alice', revision: 0, cache: (k, v) => cache.set(k, v), notify() {},
    send: async body => { writes.push(body); if (writes.length === 1) await new Promise(r => { release = r; }); return { revision: body.revision + 1 }; } });
  sync.save({ lives: 1 }); await Promise.resolve();
  sync.save({ lives: 2 }); release(); await sync.flush();
  assert.deepEqual(writes.map(x => [x.revision, x.data.lives]), [[0, 1], [1, 2]]);
  assert.equal(sync.dirty(), false);
  assert.equal(cache.get('alice').dirty, false);
  let attempts = 0;
  const stale = createSync({ userId: 'bob', revision: 2, cache: (k, v) => cache.set(k, v), notify() {}, send: async () => { attempts++; throw Object.assign(new Error('conflict'), { status: 409 }); } });
  stale.save({ lives: 3 }); await stale.flush();
  stale.save({ lives: 4 }); await stale.flush(); await stale.retry();
  assert.equal(attempts, 1, 'a conflict must never retry against a newer server revision');
  assert.equal(stale.dirty(), true);
  assert.equal(cache.get('bob').data.lives, 4);
  assert.equal(cache.get('alice').data.lives, 2, 'account drafts must not mix');
  console.log('account sync: queued saves, revisions, account drafts and conflict stop passed');
})().catch(e => { console.error(e); process.exitCode = 1; });
