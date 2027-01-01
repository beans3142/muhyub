// 실제 장사 줄거리의 선택지를 고정 상태로 열어 비교한다. 자연 플레이나 여행 전체 검사가 아니다.
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
const home = path.resolve(__dirname, '../..'), root = path.resolve(process.env.QA_SOURCE_ROOT || home), phase = process.argv[2] || 'after', out = path.join(home, 'artifacts/qa-story-states');
const { chromium } = require(require.resolve('playwright', { paths: [home, path.join(home, '_workspace/qa-deps/node_modules')] }));
const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => { const f = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res); });
(async () => {
  fs.mkdirSync(out, { recursive: true }); await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 1047, height: 901 } }), p = await ctx.newPage(), rows = [], errors = [];
  p.on('pageerror', e => errors.push(e.message)); await ctx.route('**/auth/**', r => r.fulfill({ contentType: 'application/json', body: '{"user":null}' }));
  try {
    await p.goto(`http://127.0.0.1:${server.address().port}/v4/index.html`); await p.waitForFunction(() => window.V4 && V4.flow);
    await p.evaluate(() => startLife({ start: 'il', seed: 731 })); await p.waitForFunction(() => V4.stage.me && Game.P);
    await p.evaluate(() => { Game.run++; Game.hold = true; Game.auto = false; cur = null; if (V4.audio) V4.audio.configure({ muted: true }); Object.assign(Game.P, { age: 11, year: 1501, month: 4, walks: 1, member: null }); V4.stage.paused = true; });
    for (const state of ['away', 'home']) {
      const q = await p.evaluate(state => { const P = Game.P, mother = P.bonds.find(n => n.rels.includes('어머니')); mother.alive = true; mother.home = P.home; mother.apart = state === 'away'; P.place = state === 'away' ? 'kaifeng' : P.home; P.road = state === 'away' ? { from: P.home, to: 'kaifeng', ids: [P.home, 'kaifeng'], by: ['walk'], cum: [0, 100], tm: [0, 1], T: 1, d: 100, at: 50, k: 0, mo: 1, done: 0, with: [] } : null; const def = SAGAS.find(s => s.id === 'merchant'); P.saga = { def, chapter: 'c1', cast: {}, flags: {}, history: [], lastAge: 10 }; const g = LIFE._in.sagaYear(P, true), r = g.next(); if (!r.value || !r.value.ask) throw Error('merchant question missing'); cur = { type: 'ask', q: r.value, face: null, gap: null }; draw(); return { ask: r.value.ask, options: r.value.options, mother: mother.name, road: !!P.road, apart: mother.apart }; }, state);
      const contains = q.options.some(o => o[0].includes('께 드린다')); if (phase === 'after') assert.equal(contains, state === 'home');
      await p.waitForTimeout(250); await p.screenshot({ path: path.join(out, `${phase}-${state}.png`) }); rows.push({ case: state, question: q, directGift: contains });
    }
    assert.equal(errors.length, 0); console.log('story states browser checks passed');
  } finally { fs.writeFileSync(path.join(out, `${phase}.json`), JSON.stringify({ source: root, method: 'seed731 실제 거상 첫 장 생성기에 가출/길 위/가족 동거 상태 주입. 선택지의 실제 렌더러를 직접 호출. 기준 화면은 수정 후 사후 재현.', rows, errors }, null, 2)); await browser.close(); server.close(); }
})().catch(e => { console.error(e); server.close(); process.exitCode = 1; });
