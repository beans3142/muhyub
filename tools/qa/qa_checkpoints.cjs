'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const root = path.resolve(__dirname, '../..'), out = path.join(root, 'artifacts/qa-checkpoints'); fs.mkdirSync(out, { recursive: true });
const { chromium } = require(require.resolve('playwright', { paths: [root, path.join(root, '_workspace/qa-deps/node_modules')] }));
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer((req, res) => { const f = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chromium.launch(), rows = [], errors = [];
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } }); await context.route('**/auth/**', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ user: null }) })); const p = await context.newPage(); p.on('pageerror', e => { errors.push(e.stack || e.message); console.log('pageerror', e.stack || e.message); }); p.setDefaultTimeout(60000); await p.clock.install();
  try {
    await p.goto(`http://127.0.0.1:${server.address().port}/v4/index.html`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.MuhyubResume && window.V4 && V4.flow && typeof startLife === 'function');
    await p.evaluate(() => {
      LIFE.CUT.setMode('off'); const P = V2.create({ start: 'tang', seed: 731 }); LIFE.run(P).next(); Object.assign(P, { name: '옛 스승', age: 76, year: 1566, month: 8, alive: false, wealth: 2104 });
      const n = LIFE._in.makeNpc(P, '제자', [4, 4], { band: [4, 4], age: 40, sex: 'f' }); Object.assign(n, { name: '계승 제자', sex: 'f', age: 40, realm: 4, stage: 1, wealth: 17.25, home: 'changan', member: { fid: 'huashan', rank: 2, since: 1542, kind: '정식' }, rels: ['제자'] }); LIFE._in.meet(P, n, '제자'); window.qaHeirFace = npcFace(n, P); startLife(LIFE.legacy(P, n.id));
    });
    console.log('succession-started');
    await p.waitForFunction(() => cur && cur.type === 'res' || V4.flow.free);
    await p.evaluate(() => { if (cur && cur.type === 'res') cur.go(); });
    await p.waitForFunction(() => V4.flow.free && V4.stage.me && Game.P.age === 40);
    await p.waitForFunction(() => V4.stage.whole()); await p.waitForTimeout(700);
    const heir = await p.evaluate(() => ({ face: portrait(Game.P), expectedFace: window.qaHeirFace, npcFace: npcFace(Game.P._asNpc, Game.P), sex: Game.P.sex, age: Game.P.age, year: Game.P.year, month: Game.P.month, realm: Game.P.realm, stage: Game.P.stage, name: Game.P.name, member: Game.P.member, wealth: Game.P.wealth, worldPlayer: Game.P.world.v2.P === Game.P }));
    rows.push({ case: 'successor-ui', state: heir, ok: heir.face === heir.expectedFace && heir.sex === 'f' && heir.month === 8 && heir.year === 1566 && heir.wealth === 17.25 && heir.member.fid === 'huashan' && heir.worldPlayer }); await p.screenshot({ path: path.join(out, 'after-successor.png') });
    await p.evaluate(() => {
      Game.run++; const P = V2.create({ seed: 811, start: 'tang' }), g = LIFE.run(P); let r = g.next(), i = 0;
      while (!r.done && i++ < 50000 && !(P.age >= 18 && r.value && r.value.tick === 'month' && P.month >= 3 && P.month <= 9 && P._yearState.safe)) r = g.next(r.value && r.value.ask ? r.value.input ? null : LIFE.autoPick(P, r.value.options || [], P.R) : null);
      Game.resume(hooks, P);
    });
    await p.waitForFunction(() => V4.flow.free && V4.stage.me && Game.P.age === 18);
    const saved = await p.evaluate(async () => { const P = Game.P; V4.flow.pause(true); const r = await MuhyubResume.request(P, 'manual'); return { result: r, age: P.age, year: P.year, month: P.month, wealth: P.wealth, rng: P.R.rngAt }; });
    rows.push({ case: 'manual-save', state: saved, ok: saved.result.state === 'saved' && saved.result.meta.month === saved.month }); await p.screenshot({ path: path.join(out, 'after-manual-save.png') });
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.locator('#resumeBtn').click();
    await p.waitForFunction(() => V4.flow.free && V4.stage.me && Game.P.age >= 18);
    const restored = await p.evaluate(() => ({ year: Game.P.year, month: Game.P.month, age: Game.P.age, wealth: Game.P.wealth, rng: Game.P.R.rngAt }));
    rows.push({ case: 'reload-checkpoint', state: restored, ok: restored.year === saved.year && restored.month === saved.month && restored.wealth === saved.wealth && restored.rng === saved.rng }); await p.screenshot({ path: path.join(out, 'after-reload.png') });
    const failed = await p.evaluate(async () => { V4.flow.pause(true); const before = await MuhyubResume.peek(), put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function () { throw new DOMException('QA quota', 'QuotaExceededError'); }; let r; try { r = await MuhyubResume.request(Game.P, 'manual'); } finally { IDBObjectStore.prototype.put = put; } const after = await MuhyubResume.peek(); return { state: r.state, preserved: before.at === after.at }; });
    rows.push({ case: 'save-failure-keeps-prior', state: failed, ok: failed.state === 'failed' && failed.preserved });
    await p.clock.fastForward(30050); await p.waitForFunction(() => MuhyubResume.state && MuhyubResume.state.meta && MuhyubResume.state.meta.reason === 'periodic');
    const periodic = await p.evaluate(() => MuhyubResume.peek()); rows.push({ case: 'periodic-save', state: periodic, ok: periodic.reason === 'periodic' });
    await p.clock.resume();
    await p.evaluate(() => { V4.flow.pause(false); const P = Game.P; Game.run++; Game.auto = P.auto = true; LIFE.AUTO.configure(P, { minRank: 4, linked: true, life: true }); function* g() { yield { ask: '검사할 큰 사건', text: '고정 상태에서 자동 중단을 확인한다.', options: [['직접 고른다'], ['돌아선다']], tax: { rank: 4, form: '단발형' }, month: P.month }; } Game.drive(hooks, P, g()); });
    await p.waitForFunction(() => !Game.auto && cur && cur.q && cur.q.ask === '검사할 큰 사건');
    rows.push({ case: 'auto-weight-stop-ui', ok: await p.evaluate(() => !Game.P.auto && !!Game.P.autoStop && cur.type === 'ask') }); await p.screenshot({ path: path.join(out, 'after-auto-stop.png') });
    await p.evaluate(() => autoToggle()); await p.locator('#adGo').click();
    rows.push({ case: 'auto-cannot-consume-open-major-choice', ok: await p.evaluate(() => !Game.auto && cur && cur.type === 'ask' && cur.q.ask === '검사할 큰 사건') });
    await p.evaluate(() => { Game.run++; cur = null; Game.hold = false; V4.flow.free = true; V4.flow.ev = null; V4.flow.goal = null; V4.flow.paint(); });
    await p.locator('[data-m=half]').click(); rows.push({ case: 'mode-before-choice', ok: await p.locator('dialog[open]').innerText().then(t => t.includes('가던 길은 유지')) });
    await p.locator('[data-mode-no]').click();
    for (const [m, word] of [['hand', '지도'], ['auto', '무게']]) { await p.locator(`[data-m=${m}]`).click(); rows.push({ case: 'mode-before-choice-' + m, ok: (await p.locator('dialog[open]').innerText()).includes(word) }); await p.locator('[data-mode-no]').click(); }

    await p.evaluate(() => { const S = V4.stage, F = V4.flow, c = S.grid().near(Math.floor(S.me.x) + 20, Math.floor(S.me.y), 10); F.mode = 'hand'; F.hike = { c, n: '검사 목적지', id: S.plan().id }; F.resting = 0; S.walk(S.me, c, { run: 2 }); F.paint(); });
    await p.locator('[data-m=half]').click();
    const modeHold = await p.evaluate(() => ({ hold: Game.hold, paused: V4.stage.paused, hike: V4.flow.hike && V4.flow.hike.n }));
    await p.locator('[data-mode-go]').click(); await p.waitForTimeout(1100);
    rows.push({ case: 'mode-holds-and-preserves-route', state: modeHold, ok: modeHold.hold && modeHold.paused && await p.evaluate(() => V4.flow.mode === 'half' && V4.flow.hike && V4.flow.hike.n === '검사 목적지' && !V4.flow.resting) });
    await p.evaluate(() => { V4.flow.mode = 'hand'; V4.flow.hike = null; V4.stage.halt(V4.stage.me); });
    const duration = await p.evaluate(() => { const P = Game.P; Game.setAuto(P, true, 0, 1/12); const before = P.autoLeft; autoTick(P, 'month'); Game.autoCheck(P); return { before, after: P.autoLeft, auto: Game.auto }; });
    rows.push({ case: 'one-month-duration', state: duration, ok: duration.before === 1 && duration.after === null && !duration.auto });

    // 별도 탭이 같은 저장본을 읽은 뒤 원래 탭이 앞서 저장하면 뒤처진 쓰기는 중단한다.
    const other = await context.newPage(); await other.goto(`http://127.0.0.1:${server.address().port}/v4/index.html`);
    await other.waitForFunction(() => window.MuhyubResume && window.LIFE && typeof startLife === 'function');
    await other.evaluate(async () => { const got = await MuhyubResume.load(); window.qaStale = got.P; MuhyubResume.boundary(qaStale, 'month'); });
    const fresh = await p.evaluate(async () => { MuhyubResume.boundary(Game.P, 'month'); return MuhyubResume.request(Game.P, 'manual'); });
    const stale = await other.evaluate(async () => { qaStale.wealth += 100; const result = await MuhyubResume.request(qaStale, 'manual'); return { result, meta: await MuhyubResume.peek() }; });
    rows.push({ case: 'stale-tab-cannot-overwrite', ok: fresh.state === 'saved' && stale.result.state === 'conflict' && stale.meta.rev === fresh.meta.rev }); await other.close();
    // 새 생을 시작할 때 쓰는 clear는 직전 진행본을 보존하며 시작 화면에서 실제로 되돌린다.
    await p.evaluate(() => MuhyubResume.clear()); await p.reload({ waitUntil: 'domcontentloaded' });
    const previous = p.locator('#resumeBox button').filter({ hasText: '직전 진행본으로 돌아가기' }); await previous.click();
    await p.waitForFunction(() => V4.flow.free && V4.stage.me && Game.P.age >= 18);
    const previousRestored = await p.evaluate(() => ({ year: Game.P.year, month: Game.P.month, wealth: Game.P.wealth }));
    rows.push({ case: 'previous-life-ui-restore', state: previousRestored, ok: previousRestored.year === saved.year && previousRestored.month === saved.month && previousRestored.wealth === saved.wealth });

  } catch (e) { console.log('completed-rows', JSON.stringify(rows)); console.log('failure-state', await p.evaluate(() => ({ errors: document.body.innerText.slice(-1600), age: Game.P && Game.P.age, year: Game.P && Game.P.year, month: Game.P && Game.P.month, alive: Game.P && Game.P.alive, hold: Game.hold, auto: Game.auto, cur: cur && cur.type, free: V4.flow.free, event: !!V4.flow.ev, stage: V4.stage.on, at: V4.flow.at }))); await p.screenshot({ path: path.join(out, 'failure.png') }); throw e; }
  finally { await browser.close(); server.close(); }
  const result = { method: '고정 NPC 계승 및 실제 엔진으로 성장시킨 생의 월 경계 재개. 자연 플레이 아님. 주기 저장은 Playwright 가상 시계, 실패는 IndexedDB 오류 주입.', rows, errors };
  fs.writeFileSync(path.join(out, 'browser.json'), JSON.stringify(result, null, 2)); console.log(JSON.stringify(result, null, 2)); if (errors.length || rows.some(x => !x.ok)) process.exitCode = 1;
})().catch(e => { console.error(e); server.close(); process.exitCode = 1; });
