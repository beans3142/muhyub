#!/usr/bin/env node
// v4의 배율과 말 크기를 진짜 브라우저에서 본다(로컬 전용). 2026-12-30 사용자: 「줌 관련해서도 신경쓰고 기껏 만든 저 체스말 잘 보이게」
// 그날 휠을 굴려도 배율이 그대로였다. 나를 따라가는 눈이 다음 장면에서 옛 배율로 되돌리고 있었는데, 아무 검사도 휠을 굴려 보지 않아 몰랐다.
// node tools/checks/check_v4view.cjs
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), root = path.join(__dirname, '..', '..'), bad = [], MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const sv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
sv.listen(0, '127.0.0.1', async () => {
  const b = await require('playwright').chromium.launch({ args: ['--no-proxy-server'] }), p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', e => bad.push('오류 ' + e.message.slice(0, 160)));
  const wait = ms => p.waitForTimeout(ms), W = () => p.evaluate(() => V4.stage.width()), must = (ok, t) => { console.log((ok ? '  맞음 ' : '  틀림 ') + t); if (!ok) bad.push(t); };
  try {
    await p.goto(`http://127.0.0.1:${sv.address().port}/v4/index.html`); await p.waitForFunction(() => typeof startLife === 'function' && window.V4 && V4.flow, null, { timeout: 60000 }); await wait(500);
    await p.evaluate(() => startLife({ start: 'il', seed: 5 })); await p.waitForFunction(() => V4.stage.on && V4.stage.me && V4.stage.view(), null, { timeout: 60000 }); await wait(1500);
    const roll = (dy, n, x = 800, y = 450) => p.evaluate(async ([dy, n, x, y]) => { const e = V4.stage.view().el; for (let i = 0; i < n; i++) { e.dispatchEvent(new WheelEvent('wheel', { deltaY: dy, clientX: x, clientY: y, bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 30)); } }, [dy, n, x, y]);
    const w0 = await W(); await roll(120, 4); await wait(1300); const w1 = await W(); must(w1 > w0 * 1.5, `휠을 내리면 멀어진다: ${Math.round(w0)} → ${Math.round(w1)}`);
    await wait(900); must(Math.abs(await W() - w1) < 2, '멀어진 배율이 그대로 남는다'); const c = await p.evaluate(() => { const [x, y] = V4.stage.spot(V4.stage.me); return [x, y]; }); must(Math.abs(c[0] - 800) < 90 && Math.abs(c[1] - 450) < 90, '당기고 미는 동안에도 내가 한가운데 있다');
    await roll(-120, 14); await wait(1300); must(await W() < w0, `휠을 올리면 가까워진다: ${Math.round(await W())}`);
    // 배율마다 내 말과 남의 말이 화면에서 충분히 큰가(어른 키로 잰다)
    // 사람은 어느 배율에서나 땅과 같은 비율이다(2026-12-31 사용자: 「줌하면 사람이 크기가 커지는데」). 전에는 멀리서도 크게 남겨 배율을 바꿀 때마다 땅에 견준 크기가 달라졌다
    let r0 = 0; for (const w of [240, 600, 1200, 3000]) { await p.evaluate(w => V4.stage.width(w), w); const [h, v] = await p.evaluate(() => { const S = V4.stage, k = S.me.cm, t = q => S.spot(Object.assign({}, S.me, q))[2]; const r = [t({ cm: 168 }), t({ cm: 168, me: 0 })]; S.me.cm = k; return [r, S.width()]; }); const r = h[0] * v; r0 = r0 || r; must(h[0] >= 5 && Math.abs(h[0] - h[1]) < 1 && Math.abs(r / r0 - 1) < .06, `너비 ${w}: 나 ${Math.round(h[0])}점, 남 ${Math.round(h[1])}점, 땅에 견준 크기 ${(r / r0).toFixed(2)}`); }
    // 어느 틈에 Space를 눌러도 세월이 표시 없이 서지 않는다. 옛 화면의 멈춤 글쇠로 새던 결함(2026-12-30)
    { let stuck = 0; for (let i = 0; i < 40; i++) { await p.keyboard.press('Space'); await wait(230 + i % 5 * 170); if (await p.evaluate(() => Game.paused && !document.querySelector('dialog[open]'))) stuck++; } must(!stuck, `Space를 마흔 번 눌러도 세월이 멈춘 채 남지 않는다: ${stuck}`); }
    { // 마우스가 판 위에 가만히 놓여 있어도 화살표가 줄을 옮긴다
      const ready = () => p.evaluate(() => V4.flow.free && !V4.flow.ev && !document.querySelector('dialog[open]'));
      const settle = async () => { for (let i = 0; i < 240 && !await ready(); i++) { await p.keyboard.press(i % 3 === 2 ? '1' : 'Enter'); await wait(250); } if (!await ready()) console.log('  아직', JSON.stringify(await p.evaluate(() => ({ free: V4.flow.free, ev: !!V4.flow.ev, cur: cur && cur.type, talk: !!document.querySelector("#v4bar.open"), pause: V4.flow.paused, dlg: !!document.querySelector('dialog[open]'), t: document.body.innerText.slice(-200) })))); };
      const rows = () => p.evaluate(() => { const l = [...document.querySelectorAll('#v4here.open [data-h]')], on = l.findIndex(b => b.classList.contains('main')), r = l.length && l[l.length - 1].getBoundingClientRect(); return { n: l.length, on, at: r && r.width ? [r.x + r.width / 2, r.y + r.height / 2] : null }; });
      let a = { n: 0 }; for (let i = 0; i < 6 && !a.at; i++) { await settle(); a = await rows(); if (a.at) break; await p.keyboard.press('Space'); await wait(700); a = await rows(); }
      if (a.at && a.n > 1) { await p.mouse.move(a.at[0], a.at[1]); await wait(200); await p.mouse.move(a.at[0] + 3, a.at[1]); let b = await rows(); for (let i = 0; i < 20 && !(b.on > 0); i++) { await wait(150); b = await rows(); } /* 기계가 바쁘면 가리킨 줄이 늦게 켜진다 */ await p.keyboard.press('ArrowUp'); await wait(500); const c = await rows(); must(b.on > 0 && c.on >= 0 && c.on < b.on, `마우스가 판 위에 있어도 화살표가 줄을 옮긴다: ${b.on} → ${c.on}`); } else must(false, '「무엇을 할까」 판이 열리지 않았다');
      await p.evaluate(() => { const c = document.querySelector('#v4here.open'); if (c) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }); await wait(400); await p.mouse.move(800, 860); await settle();
      // W A S D로도 걷는다. 넷 가운데 하나는 트인 쪽이다
      let went = 0; for (const k of ['w', 'a', 's', 'd']) { const m0 = await p.evaluate(() => [V4.stage.me.x, V4.stage.me.y]); await p.keyboard.down(k); await wait(700); await p.keyboard.up(k); const m1 = await p.evaluate(() => [V4.stage.me.x, V4.stage.me.y]); went = Math.max(went, Math.hypot(m1[0] - m0[0], m1[1] - m0[1])); } must(went > .5, `W A S D로 걷는다: ${went.toFixed(1)}칸`); }
  } catch (e) { bad.push(e.message.slice(0, 300)); }
  await b.close(); sv.close(); bad.forEach(x => console.log('걸림 ' + x)); console.log(bad.length ? `걸린 곳 ${bad.length}` : '걸린 곳 없음'); process.exit(bad.length ? 1 : 0); });
