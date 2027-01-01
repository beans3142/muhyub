// 통합보고서의 고정 상태 화면 비교. 기준 커밋 사후 재현과 현재 구현을 같은 조작으로 확인한다.
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const home = path.resolve(__dirname, '../..'), root = path.resolve(process.env.QA_SOURCE_ROOT || home), phase = process.argv[2] || 'after', out = path.join(home, 'artifacts/qa-report-states');
const { chromium } = require(require.resolve('playwright', { paths: [home, path.join(home, '_workspace/qa-deps/node_modules')] }));
const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { const f = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res); });
(async () => {
  fs.mkdirSync(out, { recursive: true }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 1047, height: 901 } }), p = await ctx.newPage(), errors = [], rows = [];
  p.on('pageerror', e => errors.push(e.stack || e.message));
  await ctx.route('**/auth/**', r => r.fulfill({ contentType: 'application/json', body: '{"user":null}' }));
  try {
    await p.goto(`http://127.0.0.1:${server.address().port}/v4/index.html`);
    await p.waitForFunction(() => window.V4 && V4.flow && typeof startLife === 'function');
    await p.evaluate(() => { LIFE.CUT.setMode('off'); startLife({ seed: 731, start: 'il' }); });
    await p.waitForFunction(() => V4.stage.on && V4.stage.me);
    await p.evaluate(async () => { Game.run++; Game.hold = true; Game.auto = false; cur = null; Object.assign(Game.P, { age: 7, year: 1497, month: 4, walks: 1, auto: false }); V4.flow.free = true; V4.flow.ev = null; V4.flow.goal = null; await V4.flow.sync(); });
    await p.evaluate(() => { const P = Game.P, SC = V4.scene; SC.st(P).live = { id: 'hide1a', place: P.place, till: SC.now(P) + 2 }; SC.stage(P); const m = V4.stage.folk.find(x => x.scn && x.scn.id === 'hide1a'); if (!m) throw Error('hide1a actor missing'); const S = V4.stage, c = S.grid().near(Math.floor(m.x) + 2, Math.floor(m.y) + 2, 8); S.halt(S.me); S.me.x = c[0] + .5; S.me.y = c[1] + .5; S.me.z = S.grid().z(S.me.x, S.me.y); S.follow = true; S.look(true); });
    await p.waitForTimeout(1000);
    rows.push({ case: 'BUG-015-concealed', state: await p.evaluate(() => { const m = V4.stage.folk.find(x => x.scn && x.scn.id === 'hide1a'); return { name: m.n, tag: m.tag, mark: m.mark, concealed: !!m.concealed, prop: m.prop }; }) });
    await p.screenshot({ path: path.join(out, `${phase}-hide.png`) });
    await p.evaluate(() => { V4.scene.st(Game.P).live = null; V4.scene.stage(Game.P); Game.P.place = 'kaifeng'; V4.flow.leg = { ids: ['luoyang', 'kaifeng'], to: 'kaifeng', d: 8, at: 4 }; V4.flow.paint(); });
    rows.push({ case: 'BUG-016-travel', text: await p.locator('#v4me em').textContent() });
    await p.screenshot({ path: path.join(out, `${phase}-travel.png`) });
    await p.evaluate(() => { V4.flow.leg = null; Game.P.place = 'luoyang'; Game.P.wealth = 5; V4.hands.list(Game.P, { k: '밭', key: '밭' }).find(x => x.t === '품을 판다').f(); V4.flow.paint(); });
    rows.push({ case: 'BUG-012-ledger', state: await p.evaluate(() => ({ wealth: Game.P.wealth, last: (Game.P.activityNotes || []).slice(-1), visible: Game.P.card.lines.slice(-2).map(x => x.t) })) });
    if (phase === 'after') {
      const interaction = await p.evaluate(() => { const S = V4.stage, me = S.me, T = V4.town, a = S.add({ id: me.id, x: me.x + .1, y: me.y, n: '가까운 사람', kind: 'man', a: 1, fix: 1, sure: 1 }), b = S.add({ id: me.id, x: me.x + .2, y: me.y, n: '옆 사람', kind: 'man', a: 1, fix: 1, sure: 1 }); a.off = b.off = 0; const first = T.near(), next = T.next(); for (let i = 0; T.near() !== b && i < 30; i++) T.next(); b.x = me.x + 1.15; b.y = me.y; return { multiple: first !== next, retained: T.near() === b }; });
      rows.push({ case: 'BUG-004-FIELD-05-targets', state: interaction, ok: interaction.multiple && interaction.retained });
      rows.push({ case: 'BUG-013-small-reputation', state: await p.evaluate(() => { Game.P.fame = 5; Game.P.infamy = 0; return LIFE.renown(Game.P); }) });
      await p.evaluate(() => V4.journal.show()); await p.locator('dialog[open] [data-year]').first().click();
      rows.push({ case: 'journal-dialog', text: (await p.locator('dialog[open]').innerText()).slice(0, 1200) });
      await p.screenshot({ path: path.join(out, 'after-journal.png') });
      await p.locator('[data-close]').click();
    }
  } finally { await browser.close(); server.close(); }
  fs.writeFileSync(path.join(out, `${phase}.json`), JSON.stringify({ phase, source: root, method: 'seed731 낙양 출생, 일곱 살 사월 고정. 숨은 장면과 이동 상태 주입. 자연 플레이 아님.', rows, errors }, null, 2));
  console.log(JSON.stringify({ phase, rows, errors }, null, 2)); if (rows.some(x => x.ok === false) || errors.length || phase === 'after' && (rows[0].state.concealed !== true || rows[1].text.indexOf('낙양에서 개봉으로 가는 길') < 0 || !rows[2].state.last.length)) process.exitCode = 1;
})().catch(e => { console.error(e); server.close(); process.exitCode = 1; });
