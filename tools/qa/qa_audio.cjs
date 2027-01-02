// 고정 상태의 실제 브라우저에서 음원 복호화·신호·설정·중첩을 확인한다. 청취 평가는 아니다.
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
const home = path.resolve(__dirname, '../..'), root = path.resolve(process.env.QA_SOURCE_ROOT || home), phase = process.argv[2] || 'after', out = path.join(home, 'artifacts/qa-audio');
const { chromium } = require(require.resolve('playwright', { paths: [home, path.join(home, '_workspace/qa-deps/node_modules')] }));
const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => { const f = path.resolve(root, '.' + decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res); });
(async () => {
  fs.mkdirSync(out, { recursive: true }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }), ctx = await browser.newContext({ viewport: { width: 1047, height: 901 } }), p = await ctx.newPage(), errors = [], rows = [];
  p.on('pageerror', e => errors.push(e.stack || e.message));
  await ctx.route('**/auth/**', r => r.fulfill({ contentType: 'application/json', body: '{"user":null}' }));
  await p.addInitScript(() => { const AC = window.AudioContext; window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__audioContext = this; } createGain() { const g = super.createGain(); if (!window.__master) window.__master = g; return g; } }; });
  try {
    await p.goto(process.env.QA_BASE_URL || `http://127.0.0.1:${server.address().port}/v4/index.html`);
    await p.waitForFunction(() => window.V4 && V4.flow);
    await p.evaluate(() => document.querySelector('#introSet').parentElement.open = true);
    await p.screenshot({ path: path.join(out, `${phase}-intro.png`) });
    if (phase === 'before') { rows.push({ case: 'baseline', audio: await p.evaluate(() => !!V4.audio) }); return; }
    assert.equal(await p.evaluate(() => V4.audio.inspect().state), 'locked'); rows.push({ case: 'autoplay', before: 'locked' });
    await p.keyboard.press('Shift'); await p.waitForFunction(() => V4.audio.inspect().state === 'running');
    await p.evaluate(() => startLife({ start: 'il', seed: 731 })); await p.waitForFunction(() => V4.stage.me && Game.P);
    await p.evaluate(async () => { Game.run++; Game.hold = true; Game.auto = false; cur = null; Object.assign(Game.P, { age: 10, year: 1500, month: 4, place: 'luoyang' }); V4.flow.free = true; V4.flow.ev = null; await V4.flow.sync(); V4.folk.hour = 12; V4.weather.kind = '맑음'; Game.P.air4 = { luoyang: { k: '여느', y: 9999 } }; Game.P.member = null; V4.audio.update(); });
    console.log('audio start', await p.evaluate(() => ({ audio: V4.audio.inspect(), hidden: document.querySelector('#life').className, hour: V4.folk.hour, name: V4.stage.plan().n })));
    await p.waitForFunction(() => V4.audio.inspect().track === V4.music.select(V4.audio.musicState())); await p.waitForTimeout(2500);
    const signal = await p.evaluate(async () => { const a = __audioContext.createAnalyser(); a.fftSize = 2048; __master.connect(a); let max = 0; const f = new Float32Array(2048); for (let i = 0; i < 12; i++) { a.getFloatTimeDomainData(f); max = Math.max(max, ...f.map(Math.abs)); await new Promise(r => setTimeout(r, 80)); } __master.disconnect(a); return max; });
    assert(signal > .00001); rows.push({ case: 'decode-and-signal', peak: signal, state: await p.evaluate(() => V4.audio.inspect()) });
    const rng = await p.evaluate(() => Game.P.R.rngAt);
    await p.evaluate(() => V4.audio.open());
    for (const [key, count] of [['music', 5], ['effects', 4]]) { const input = p.locator(`[data-audio-level=${key}]`); await input.focus(); await input.press('Home'); for (let i = 0; i < count; i++) await input.press('ArrowRight'); }
    await p.screenshot({ path: path.join(out, 'after-settings.png') });
    await p.locator('[data-audio-mute]').check(); await p.waitForTimeout(1200); assert((await p.evaluate(() => V4.audio.inspect().master)) < .01); await p.waitForFunction(() => V4.audio.inspect().voices === 0);
    await p.locator('[data-audio-mute]').uncheck(); await p.locator('[data-audio-close]').click();
    rows.push({ case: 'saved-settings', settings: await p.evaluate(() => JSON.parse(localStorage.getItem('v4.audio'))) });
    await p.evaluate(() => { V4.flow.pause(true); V4.audio.open(); }); await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.querySelector('#v4audio').open); assert(await p.evaluate(() => V4.flow.paused && Game.hold));
    await p.evaluate(() => V4.flow.pause(false)); rows.push({ case: 'nested-dialog-escape', ok: true });
    await p.waitForFunction(() => V4.audio.inspect().effects === 0);
    await p.evaluate(() => { Game.auto = true; for (let i = 0; i < 100; i++) V4.audio.effect('ui'); }); assert.equal(await p.evaluate(() => V4.audio.inspect().effects), 0);
    await p.evaluate(() => { Game.auto = false; for (let i = 0; i < 100; i++) V4.audio.effect('ui'); }); assert((await p.evaluate(() => V4.audio.inspect().effects)) <= 1);
    rows.push({ case: 'effect-rate-limit', ok: true });
    await ctx.route('**/art/audio/bgm/07_town_night.ogg', r => r.fulfill({ status: 503, body: '' }));
    await p.evaluate(() => { V4.folk.hour = 22; V4.audio.update(); }); await p.waitForFunction(() => V4.audio.inspect().failed === '07_town_night');
    await p.evaluate(() => V4.audio.open()); assert((await p.locator('[data-audio-status]').innerText()).includes('불러오지 못했다'));
    await ctx.unroute('**/art/audio/bgm/07_town_night.ogg'); await p.locator('[data-audio-retry]').click(); await p.locator('[data-audio-close]').click(); await p.waitForFunction(() => V4.audio.inspect().track === '07_town_night');
    for (let i = 0; i < 12; i++) { await p.evaluate(hour => { V4.folk.hour = hour; V4.audio.update(); }, i % 2 ? 12 : 22); await p.waitForTimeout(100); assert((await p.evaluate(() => V4.audio.inspect().voices)) <= 2); }
    await p.waitForTimeout(2000); rows.push({ case: 'crossfade-and-recovery', state: await p.evaluate(() => V4.audio.inspect()) });
    assert.equal(await p.evaluate(() => Game.P.R.rngAt), rng);
    const snapshots = await p.evaluate(() => {
      const choose = () => V4.music.select(V4.audio.musicState()), out = {}, original = { hour:V4.folk.hour, weather:V4.weather.kind, inside:V4.inside.open, name:V4.inside.name, alive:Game.P.alive };
      V4.folk.hour=12; V4.weather.kind='비'; out.rain=choose();
      V4.inside.open=true; V4.inside.name='우리 집'; out.home=choose();
      V4.inside.name='기루'; out.gibang=choose(); V4.inside.open=false;
      V4.weather.kind='맑음'; const air=LIFE.AIR.of; LIFE.AIR.of=()=> '흑도'; out.grim=choose(); LIFE.AIR.of=air;
      const plan=V4.stage.plan(), at=plan.at, f=FACTIONS.find(f=>f.n==='개방');
      plan.at=(i,j)=>({...at(i,j),own:{kind:'h',fac:{kind:'f',id:'f:'+f.id+':1',x:{f}}}}); out.cellBranch=choose(); plan.at=at;
      cur={q:{ask:'혼례',text:''}}; out.wedding=choose(); cur=null;
      Game.P.alive=false; out.death=choose(); document.getElementById('end').classList.remove('hide'); out.ending=choose(); document.getElementById('end').classList.add('hide');
      V4.folk.hour=original.hour; V4.weather.kind=original.weather; V4.inside.open=original.inside; V4.inside.name=original.name; Game.P.alive=original.alive;
      return out;
    });
    assert.deepEqual(snapshots,{rain:'16_rain',home:'12_home',gibang:'10_gibang',grim:'08_town_grim',cellBranch:'31_beggars',wedding:'15_feast',death:'04_death',ending:'03_ending'});
    rows.push({case:'live-snapshot-injected',snapshots});
    const metadata=await p.evaluate(()=>{
      const n=Game.P.bonds.find(n=>n.alive!==false&&n.age>=18); if(!n)throw Error('no adult bond fixture');
      window.__musicSpec=LIFE.BOUT.specFromGame(LIFE,Game.P,n,{title:'일기토',battle:true,lethal:true},.5);
      return __musicSpec.music;
    });
    assert.equal(metadata.battle,true); assert.equal(metadata.title,'일기토');
    await p.evaluate(()=>{ window.__musicBoutDone=false; hooks.onCombat(__musicSpec,Game.P).then(()=>window.__musicBoutDone=true); });
    await p.waitForFunction(()=>V4.audio.inspect().track==='62_great_war');
    await p.locator('.bout-box iframe').waitFor({state:'visible'}); await p.waitForTimeout(1200);
    await p.screenshot({path:path.join(out,'after-combat.png')});
    const bout=await p.locator('.bout-box iframe').elementHandle(); const frame=await bout.contentFrame();
    await frame.evaluate(()=>parent.postMessage({type:'bout-result',result:{stage:'무승부'}},'*'));
    await p.waitForFunction(()=>window.__musicBoutDone); rows.push({case:'real-combat-hook-injected-spec',metadata});
    // 실제 창 숨김은 브라우저/OS별로 다르다. 아래는 visibility 상태를 주입한 재생 정책 검사다.
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForFunction(() => V4.audio.inspect().state === 'suspended');
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: false }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForFunction(() => V4.audio.inspect().state === 'running');
    rows.push({ case: 'hidden-tab-policy-injected', ok: true });
    await p.reload(); await p.waitForFunction(() => window.V4 && V4.audio); const restored = await p.evaluate(() => V4.audio.inspect().settings); assert.equal(restored.music, .25); assert.equal(restored.effects, .2); rows.push({ case: 'reload-settings', restored });
    await p.keyboard.press('Shift'); await p.evaluate(() => V4.audio.open()); await p.setViewportSize({ width: 640, height: 360 });
    const rect = await p.locator('#v4audio').boundingBox(); assert(rect.x >= 0 && rect.y >= 0 && rect.x + rect.width <= 640 && rect.y + rect.height <= 360); await p.screenshot({ path: path.join(out, 'after-small.png') });
    assert.equal(errors.length, 0); console.log('audio browser checks passed');
  } finally { if (phase !== 'before') rows.push({ case: 'last-state', state: await p.evaluate(() => V4.audio.inspect()).catch(() => null) }); fs.writeFileSync(path.join(out, `${phase}.json`), JSON.stringify({ source: root, method: '고정 상태, 실제 Chromium WebAudio 복호화와 신호 표본. 귀로 듣지 못함. 숨김 상태는 주입.', rows, errors }, null, 2)); await browser.close(); server.close(); }
})().catch(e => { console.error(e); server.close(); process.exitCode = 1; });
