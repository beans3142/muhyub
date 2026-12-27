// 전투 여섯(3차) 브라우저 E2E: 실제 버튼·키보드로 끝 화면까지 진행한다. 서버 없이 file://로 연다.
// 실행: node tests/qa/e2e_combat_v3.cjs [엔진...]   (기본: 여섯 모두)
// 환경변수: SHOTS=폴더(끝 화면 저장), REPORT=파일(JSON 기록), VW·VH(화면 크기)
const { chromium } = require('playwright');
const path = require('node:path'), fs = require('node:fs');
const ROOT = 'file://' + path.join(__dirname, '..', '..') + '/src/combat/';
const SHOTS = process.env.SHOTS || '';
const VW = +process.env.VW || 1440, VH = +process.env.VH || 900;
const SCENES = ['spar', 'death', 'gang', 'melee', 'chase', 'war'];
const CASES = [];
for (const s of SCENES) CASES.push({ s, role: '무인' });
for (const s of ['melee', 'war']) for (const role of ['병사', '지휘관', '군사']) CASES.push({ s, role });
CASES.push({ s: 'death', role: '무인', me: '3.1', foe: '5.0', prep: '암습,독' });
CASES.push({ s: 'melee', role: '무인', me: '6.1', foe: '3.0' });
const rand = l => l[Math.floor(Math.random() * l.length)];
// 엔진마다: 한 걸음(실제 클릭), 끝났나
const DRIVE = {
  pokemon: {
    async step(p) {
      const pk = await p.$$('.unit.foe.pickable'); if (pk.length) return rand(pk).click();
      if (await p.isVisible('#deck')) { const c = await p.$$('#deck .card:not(.no)'); return c.length ? rand(c).click() : p.keyboard.press('Escape'); }
      const b = await p.$$('#cmds:not(.off) .cmd:not(:disabled)'); if (!b.length) return;
      const pick = rand([0, 0, 0, 0, 0, 0, 1, 2].map(i => b[Math.min(i, b.length - 1)]));
      if ((await pick.getAttribute('data-k')) === 'run' && Math.random() < 0.9) return;
      return pick.click();
    },
    done: p => p.isVisible('#result'),
  },
  rpg: {
    async step(p) {
      if (await p.isVisible('#skill')) { const k = await p.$$('#skill .sk:not(.off)'); if (k.length && Math.random() < 0.85) return rand(k).click(); const t = await p.$$('#skill .tabs button'); return t.length && Math.random() < 0.5 ? rand(t).click() : p.keyboard.press('Escape'); }
      const fo = await p.$$('#foes .foe'); if (fo.length && await p.$('#foes .foe.sel')) return rand(fo).click();
      const m = await p.$$('#cmd .mi:not(.off)'); if (!m.length) return;
      const txt = await Promise.all(m.map(x => x.textContent()));
      const ok = m.filter((x, i) => !/달아난다|패배|맡긴다/.test(txt[i]) || Math.random() < 0.02);
      const sk = ok.filter((x, i) => /무공/.test(txt[m.indexOf(x)]));
      return (sk.length && Math.random() < 0.5 ? sk[0] : rand(ok.length ? ok : m)).click();
    },
    done: p => p.isVisible('#result'),
  },
  tempo: {
    async step(p) {
      if (await p.$('#act.wait')) return;
      const r = Math.random();
      if (r < 0.15) return p.keyboard.press(Math.random() < 0.5 ? 'q' : 'e');
      if (r < 0.2) { const o = await p.$$('#others button'); if (o.length) return rand(o).click(); }
      if (r < 0.26) return p.click('#page');
      const c = await p.$$('#cards .card:not(.off)'); if (!c.length) return p.click('#page');
      const txt = await Promise.all(c.map(x => x.textContent()));
      const ok = c.filter((x, i) => !/물러선다|패배|퇴각|몸을 던진다/.test(txt[i]) || Math.random() < 0.03);
      return rand(ok.length ? ok : c).click();
    },
    done: p => p.isVisible('#result'),
  },
  chronicle: {
    async step(p) {
      const o = await p.$$('#ask.on .opt'); if (o.length) return rand(o).click();
      if (Math.random() < 0.05) { const pb = await p.$$('#policy .pbtn'); if (pb.length) return rand(pb).click(); }
    },
    done: p => p.isVisible('#result'),
  },
};
(async () => {
  const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(DRIVE);
  const b = await chromium.launch();
  let pass = 0, fail = 0; const rep = [];
  for (const eng of want) for (const c of CASES) {
    const q = new URLSearchParams({ s: c.s, role: c.role, fast: '1', seed: String(1 + rep.length) });
    if (c.me) q.set('me', c.me); if (c.foe) q.set('foe', c.foe); if (c.prep) q.set('prep', c.prep);
    const p = await b.newPage({ viewport: { width: VW, height: VH } });
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/fonts|net::/.test(m.text())) errs.push(m.text()); });
    await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    await p.goto(ROOT + eng + '/index.html?' + q);
    let steps = 0, ok = false; const t0 = Date.now();
    while (steps < 500 && Date.now() - t0 < 120000) {
      if (await DRIVE[eng].done(p)) { ok = true; break; }
      await DRIVE[eng].step(p).catch(e => { if (!/not attached|detached|not visible|Timeout/.test(e.message)) errs.push('step ' + e.message.split('\n')[0]); });
      steps++; await p.waitForTimeout(50);
    }
    const st = await p.evaluate(() => ({ over: document.documentElement.scrollWidth > innerWidth + 2, res: ((document.querySelector('#result h2') || {}).textContent || '').trim() }));
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${eng}-${c.s}-${c.role}.png`) });
    const good = ok && !errs.length && !st.over;
    if (good) pass++; else fail++;
    rep.push({ eng, ...c, ok, steps, res: st.res, errs: errs.slice(0, 3), overflow: st.over });
    const tag = c.foe ? ` ${c.me}→${c.foe}` : '';
    console.log(`${good ? 'PASS' : 'FAIL'} ${eng} ${c.s} ${c.role}${tag}${c.prep ? ' ' + c.prep : ''} · ${steps}걸음 · ${st.res || '(끝나지 않음)'}${errs.length ? ' · ' + errs.slice(0, 2).join(' | ') : ''}`);
    await p.close();
  }
  await b.close();
  console.log(`통과 ${pass} · 실패 ${fail}`);
  if (process.env.REPORT) fs.writeFileSync(process.env.REPORT, JSON.stringify(rep, null, 1));
  process.exit(fail ? 1 : 0);
})();
