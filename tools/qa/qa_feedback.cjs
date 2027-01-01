// 첨부 E2E 보고서의 작은 수정: 고정 상태를 넣은 브라우저 재현. 자연 플레이와 구별한다.
// node tools/qa/qa_feedback.cjs before|after
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), cp = require('node:child_process');
const root = path.resolve(__dirname, '../..'), phase = process.argv[2] || 'after', out = path.join(root, 'artifacts/qa-feedback');
const { chromium } = require(require.resolve('playwright', { paths: [root, path.join(root, '_workspace/qa-deps/node_modules')] }));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { const f = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res); });
(async () => {
  fs.mkdirSync(out, { recursive: true }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ['--no-proxy-server'] });
  const rows = [], errors = [], context = await browser.newContext({ viewport: { width: 1047, height: 901 } });
  try {
    const p = await context.newPage(); p.on('pageerror', e => errors.push(e.message));
    const openActions = async () => { await p.locator('#v4here .p').click(); await p.waitForSelector('#v4here.open'); await p.waitForTimeout(100); const more = p.locator('#v4here [data-h]').filter({ hasText: '다른 할 일' }); if (await more.count() && await more.first().isVisible()) await more.first().click(); };
    console.log('open'); await p.goto(`http://127.0.0.1:${server.address().port}/v4/index.html`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.V4 && V4.flow && typeof startLife === 'function');
    console.log('loaded'); await p.evaluate(() => startLife({ start: 'il', seed: 731 }));
    await p.waitForFunction(() => V4.stage.on && V4.stage.me);
    console.log('stage'); await p.evaluate(async () => { Game.run++; Game.hold = true; Game.auto = false; cur = null; Object.assign(Game.P, { age: 10, year: 1500, month: 4, auto: false }); V4.flow.free = true; V4.flow.ev = null; V4.scene.stage = () => {}; await Promise.race([V4.flow.sync(), new Promise(r => setTimeout(r, 5000))]); draw(); V4.flow.paint(); });
    console.log('setup');
    await p.waitForTimeout(1200);
    rows.push({ case: 'setup', state: await p.evaluate(() => ({ age: Game.P.age, place: Game.P.place, free: V4.flow.free, cur: cur && cur.type, seed: Game.P.seed })) });
    // 주인공은 화면 가운데 있다. 판을 좌우 어느 쪽에 놓아도 너비가 모자라는 해상도를 포함한다.
    for (const [width, height] of [[1047, 901], [1280, 720], [800, 600], [640, 480]]) {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(300);
      await p.evaluate(() => { V4.flow.pause(false); V4.flow.free = true; V4.flow.goal = null; V4.flow.hike = null; V4.flow.paint(); });
      await openActions(); await p.waitForTimeout(400);
      const state = await p.evaluate(() => { const e = document.querySelector('#v4here.open .card'), r = e && e.getBoundingClientRect(); return r && { transform: e.parentElement.style.transform, parentX: e.parentElement.getBoundingClientRect().x, offset: e.offsetLeft, scrollX, hudX: document.querySelector('#v4hud').getBoundingClientRect().x, viewX: V4.stage.view().el.getBoundingClientRect().x, x: r.x, y: r.y, right: r.right, bottom: r.bottom, tabs: [...e.querySelectorAll('[role=tab]')].map(b => b.textContent), visible: r.x >= 0 && r.right <= innerWidth && r.y >= 0 && r.bottom <= innerHeight }; });
      rows.push({ case: 'BUG-003', width, height, state, ok: !!(state && state.visible && state.tabs.length >= 3) });
      console.log('menu', width, state);
      await p.screenshot({ path: path.join(out, `${phase}-menu-${width}.png`) });
      if (width === 640) {
        await p.setViewportSize({ width: 640, height: 360 }); await p.waitForTimeout(200);
        await p.locator('[data-t9=road]').click();
        await p.keyboard.press('ArrowUp');
        const scroll = await p.evaluate(() => { const e = document.querySelector('#v4here .rows'), b = e.querySelector('.main'), r = e.getBoundingClientRect(), q = b && b.getBoundingClientRect(); return { scrollHeight: e.scrollHeight, height: e.clientHeight, scrollTop: e.scrollTop, visible: !!q && q.y >= r.y - 1 && q.bottom <= r.bottom + 1 }; });
        rows.push({ case: 'BUG-003-keyboard-scroll', width: 640, height: 360, state: scroll, ok: scroll.visible && scroll.scrollHeight > scroll.height && scroll.scrollTop > 0 });
        await p.screenshot({ path: path.join(out, `${phase}-menu-scroll.png`) });
      }
      await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    }
    // 이동 중 대화 등으로 완료 콜백이 사라진 뒤 목적지에 도착한 상태.
    await p.evaluate(() => { const S = V4.stage, F = V4.flow; F.hike = { c: [Math.floor(S.me.x), Math.floor(S.me.y)], n: '우리 집', id: S.plan().id }; S.halt(S.me); F.paint(); });
    await p.waitForTimeout(350);
    rows.push({ case: 'BUG-008-arrived', ok: await p.evaluate(() => !V4.flow.hike), caption: await p.locator('#v4bar .cap').textContent() });
    await p.screenshot({ path: path.join(out, `${phase}-arrived.png`) });
    await p.evaluate(() => { const S = V4.stage; V4.flow.hike = { c: [S.me.x + 12, S.me.y], n: '먼 곳', id: S.plan().id }; V4.flow.paint(); });
    await p.waitForTimeout(250); rows.push({ case: 'BUG-008-interrupted-away', ok: await p.evaluate(() => !!V4.flow.hike) });
    await p.evaluate(() => { V4.flow.hike = null; V4.flow.paint(); });
    // 인물첩을 읽는 동안 평소 해가 멈추는지 현재 구현을 확인한다.
    await p.evaluate(() => V4.flow.pause(false)); await p.setViewportSize({ width: 1047, height: 901 }); await p.locator('#v4me').click();
    const before = await p.evaluate(() => [Game.P.year, Game.P.month, V4.folk.hour]); await p.waitForTimeout(900);
    const after = await p.evaluate(() => [Game.P.year, Game.P.month, V4.folk.hour]);
    rows.push({ case: 'BUG-009-free-drawer', before, after, ok: JSON.stringify(before) === JSON.stringify(after) });
    await p.screenshot({ path: path.join(out, `${phase}-drawer.png`) });
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    // 자동 진행의 엔진 대기도 인물첩을 덮을 때까지 멈추고, 닫으면 원래 hold를 되돌린다.
    await p.evaluate(() => { Game.auto = true; Game.hold = false; }); await p.locator('#v4me').click();
    await p.evaluate(() => { window.qaDrawerWait = false; Game.wait(30).then(() => { window.qaDrawerWait = true; }); });
    await p.waitForTimeout(300); rows.push({ case: 'BUG-009-auto-drawer', ok: await p.evaluate(() => Game.hold && !window.qaDrawerWait) });
    await p.keyboard.press('Escape'); await p.waitForFunction(() => window.qaDrawerWait);
    rows.push({ case: 'BUG-009-auto-drawer-close', ok: await p.evaluate(() => !Game.hold) });
    await p.evaluate(() => { Game.auto = false; Game.hold = true; });
    // 작은 식당의 식사 행동도 일반 상점과 같은 사전 조건을 알려야 한다.
    await p.evaluate(() => { const S = V4.stage; window.feedbackFood = S.add({ id: S.me.id, x: S.me.x + 8, y: S.me.y, cm: 168, n: '만두집', kind: 'man', fix: 1, a: 1, post: ['man', [], '만두를 사 먹는다', '만두를 받았다.'] }); });
    for (const age of [7, 8]) {
      await p.evaluate(age => { Game.P.age = age; V4.flow.here(true); V4.flow.paint(); }, age);
      await openActions(); await p.locator('[data-t9=shop]').click();
      const state = await p.evaluate(() => { const b = [...document.querySelectorAll('#v4here [data-h]')].find(b => b.textContent.includes('만두를 사 먹는다')); return b && { text: b.textContent, disabled: b.classList.contains('no') }; });
      rows.push({ case: 'BUG-011', age, state, ok: !!state && state.disabled === (age < 8) });
      await p.screenshot({ path: path.join(out, `${phase}-food-${age}.png`) });
      if (phase === 'after') {
        const transaction = await p.evaluate(() => { const P = Game.P, w = P.wealth = 5; V4.town.eat(P, feedbackFood); return { before: w, after: P.wealth, age: P.age }; });
        rows.push({ case: 'BUG-011-purchase', ...transaction, ok: Math.abs(transaction.after - (age < 8 ? 5 : 4.98)) < 1e-9 });
      }
      await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    }
    const wages = await p.evaluate(() => { const P = Game.P; P.age = 10; P.month = 4; P.wealth = 5; V4.flow.paint(); const before = document.querySelector('#v4me .won').textContent; V4.hands.list(P, { k: '밭', key: '밭' }).find(x => x.t === '품을 판다').f(); V4.flow.paint(); return { wealth: P.wealth, before, after: document.querySelector('#v4me .won').textContent }; });
    rows.push({ case: 'BUG-012-wages-diagnosis', state: wages, ok: Math.abs(wages.wealth - 5.015) < 1e-9 });
    await p.evaluate(() => V4.flow.pause(true));
    await p.screenshot({ path: path.join(out, `${phase}-pause.png`) });
    if (phase === 'after') {
      await p.locator('#v4pause details summary').click();
      await p.locator('#v4pause [data-v4-tri]').check();
      const state = await p.evaluate(() => ({ paused: V4.flow.paused, ask: LIFE.TRIFLE.ask, stored: localStorage.getItem('muhyub_tri_ask'), original: document.querySelector('#triAsk').checked }));
      rows.push({ case: 'AUTO-02-live-setting', state, ok: state.paused && state.ask && state.stored === '1' && state.original });
      await p.screenshot({ path: path.join(out, `${phase}-help.png`) });
      await p.locator('#v4pause [data-v4-tri]').uncheck();
      rows.push({ case: 'AUTO-02-setting-off', ok: await p.evaluate(() => !LIFE.TRIFLE.ask && localStorage.getItem('muhyub_tri_ask') === '0') });
    }
  } finally { await browser.close(); server.close(); }
  const hashes = Object.fromEntries(['v4/flow.js', 'v4/todo.js', 'v4/town.js', 'v4/v4.css'].map(f => [f, require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex')]));
  const result = { phase, commit: cp.execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(), dirty: cp.execFileSync('git', ['status', '--short'], { cwd: root, encoding: 'utf8' }), hashes, method: '시드 731, il 출신. 진행을 중단하고 나이/해/달을 넣은 고정 상태 UI 검사. 자연 플레이 아님. 식당은 지도 위에 넣은 고정 대상.', rows, errors };
  fs.writeFileSync(path.join(out, `${phase}.json`), JSON.stringify(result, null, 2)); console.log(JSON.stringify(result, null, 2));
  if (phase === 'after' && (errors.length || rows.some(x => x.ok === false))) process.exitCode = 1;
})().catch(e => { console.error(e); server.close(); process.exitCode = 1; });
