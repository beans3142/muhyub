// 대개편(2026-12-25) 실제 화면 조작기. 사람처럼 대화창을 넘기고 선택 단추·주연 대답·싸움 빛을 눌러 한 생을 끝까지 간다.
// 준비: 저장소 루트에서 `python3 -m http.server <포트> --bind 127.0.0.1` (작업 위치마다 다른 포트를 쓴다)
// 실행: QA_URL=http://127.0.0.1:<포트> node tests/qa/overhaul_drive.cjs <시작점> <시드> <출력 앞머리> [최대 걸음=30000] [고르기 rot|first]
//   <출력 앞머리>-screen.txt  화면에 뜬 물음·선택지·결과·주연 대사·싸움 글(누른 것은 ▸)
//   <출력 앞머리>-log.txt     엔진 기록 전체와 일대기
//   <출력 앞머리>-NN-*.png    나이 구간·첫 싸움·주연 장면·끝 화면 캡처
// 마지막 줄(JSON): 물음 수 nAsk, 누른 횟수 clicks, 싸움 수 nBout, 화면 오류 errs, 알 수 없는 화면 unk
// Playwright는 /opt/node-tools에 있다(QA_PW로 바꿀 수 있다). 처음 두 싸움은 직접 누르고 그 뒤는 자동 전투에 맡긴다.
const { chromium } = require(process.env.QA_PW || '/opt/node-tools/node_modules/playwright');
const URL0 = process.env.QA_URL || 'http://127.0.0.1:8886'; const fs = require('fs');
const [start, seed, out, maxS = '30000', mode = 'rot'] = process.argv.slice(2);
const plain = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.setDefaultTimeout(240000); // 여럿이 함께 돌릴 때 느린 기계에서도 끊기지 않게
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).map(s => s.trim().replace(/https?:\/\/[^\/]+\//, '')).join(' < ')));
  await p.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\/|_vercel/, r => r.abort());
  await p.goto(URL0 + '/v2/index.html', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { document.getElementById('goBtn').disabled = false; });
  await p.locator(`[data-st="${start}"]`).click();
  await p.evaluate(({ seed }) => {
    buildOpts = () => ({ seed }); document.querySelector('#autoStart').checked = false;
    Game.wait = async () => {}; Game.speed = 50;
    const st = document.createElement('style'); st.textContent = '*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important}#account-records{display:none!important}'; document.head.append(st);
    if (LIFE.CUT && LIFE.CUT.setMode) LIFE.CUT.setMode('off');
    window.qa = { end: false, clicks: 0 };
    const end = hooks.onEnd; hooks.onEnd = function (e, info) { qa.end = { name: e.name, grade: e.grade, age: Game.P.age, cause: Game.P.cause }; return end.call(this, e, info); };
    startLife();
  }, { seed: +seed });
  const L = []; let shots = 0, waits = 0, step = 0, nAsk = 0, clicks = 0, lastAge = -1, unk = 0; const kinds = {}; let boutOpen = false, nBout = 0, lastBout = '', boutShots = 0;
  const shot = async n => { if (shots < 60) await p.screenshot({ path: `${out}-${String(++shots).padStart(2, '0')}-${n}.png` }); };
  const wantShotAges = new Set([0, 3, 8, 12, 16, 20, 23, 26, 30, 40, 55]);
  while (step++ < +maxS) {
    const s = await p.evaluate(() => {
      if (qa.end) return { k: 'end', end: qa.end };
      const vis = e => e && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
      const cc = document.querySelector('#chapterCard.on');
      if (cc) return { k: 'chapter', t: cc.innerText };
      { const mk = document.querySelector('#market .mk-foot button:last-child'); if (mk) { mk.click(); return { k: 'market' }; } } // 가게·서신 선물 창은 화면에 붙어 있어 offsetParent가 없다. 나온다
      // 나들이(src/ui/outing.js): 조작기는 스스로 나서지 않지만, 서 있으면 돌아간다(종이 한 장은 넘긴다)
      const og = document.getElementById('outing');
      if (og && window.Outing && Outing.open) { const t = og.innerText.slice(0, 400), b = og.querySelector('[data-leave]:not(:disabled),[data-ok]'); if (b) b.click(); return { k: 'outing', t, hit: !!b }; }
      const lt = document.getElementById('leadTalk');
      if (lt && vis(lt) || (lt && lt.classList.contains('on'))) {
        const ob = [...lt.querySelectorAll('.lt-opts button')];
        const name = (lt.querySelector('.lt-name') || {}).innerText || '', t = (lt.querySelector('.lt-t') || {}).innerText || '', dir = (lt.querySelector('.lt-dir') || {}).innerText || '';
        if (ob.length) return { k: 'leadopt', opts: ob.map(x => x.innerText), name, t };
        return { k: 'lead', name, t, dir };
      }
      const dlg = [...document.querySelectorAll('dialog[open]')];
      if (dlg.length) return { k: 'dialog', id: dlg[0].id, txt: dlg[0].innerText.slice(0, 600), btns: [...dlg[0].querySelectorAll('button')].filter(vis).map(x => x.innerText.trim().slice(0, 30)) };
      if (typeof cur !== 'undefined' && cur && cur.type === 'ask' && pickResolve) {
        let pages = 1; while (askNext()) pages++;
        const q = cur.q;
        const btn = [...document.querySelectorAll('#decision [data-i]')].filter((b, k, a) => b.tagName === 'BUTTON' || !a.some(x => x.tagName === 'BUTTON' && x.dataset.i === b.dataset.i)).map(b => [+b.dataset.i, (b.innerText || '').replace(/\s+/g, ' ').trim()]);
        return { k: 'ask', pages, title: q.ask, text: q.text, opts: btn.length ? btn : (q.options || []).map((o, i) => [i, Array.isArray(o) ? o[0] : o.t]), input: !!q.input, age: Game.P.age, mo: Game.P.month, stake: q.stake, src: (LIFE.srcOf ? LIFE.srcOf(Game.P) : []).slice(-2).join('>') };
      }
      if (typeof cur !== 'undefined' && cur && cur.type === 'res') { const t = (document.querySelector('#decision') || {}).innerText || ''; resNext(); return { k: 'res', t: t.slice(0, 400) }; }
      if (typeof newsCur !== 'undefined' && newsCur) { const t = (document.querySelector('#decision') || document.body).innerText.slice(0, 300); nextNews(); return { k: 'news', t }; }
      if (typeof trainHolding !== 'undefined' && trainHolding) { trainReleased(); return { k: 'train' }; }
      // 그 밖: 화면 맨 위에 떠 있는 것
      const top = [...document.querySelectorAll('body > *')].filter(e => vis(e) && getComputedStyle(e).position === 'fixed' && +getComputedStyle(e).zIndex > 100).map(e => ({ id: e.id, cls: e.className, txt: e.innerText.slice(0, 300), btns: [...e.querySelectorAll('button')].filter(vis).map(x => x.innerText.trim().slice(0, 30)) }));
      return { k: 'wait', top, age: Game.P && Game.P.age };
    });
    kinds[s.k] = (kinds[s.k] || 0) + 1;
    if (s.k === 'end') { L.push(`=== 끝: ${JSON.stringify(s.end)}`); await p.waitForTimeout(800); await shot('end'); break; }
    if (s.k === 'market') { clicks++; L.push('  [가게] 나온다'); await p.waitForTimeout(400); waits = 0; continue; }
    if (s.k === 'chapter') { clicks++; L.push(`\n  [장 표지] ${plain(s.t)}`); await p.waitForTimeout(300); await shot('chapter'); await p.locator('#chapterCard .cc-go').click().catch(() => {}); await p.waitForTimeout(560); waits = 0; continue; }
    if (s.k === 'lead') { clicks++; L.push(`  [주연] ${s.name ? s.name + ': ' : ''}${s.dir ? '(' + s.dir + ') ' : ''}${s.t}`); if (kinds.lead === 2 || kinds.lead === 40) await shot('lead'); await p.locator('#leadTalk').click({ position: { x: 700, y: 780 } }).catch(() => {}); await p.waitForTimeout(30); waits = 0; continue; }
    if (s.k === 'leadopt') { clicks++; const i = mode === 'first' ? 0 : (step * 7 + 3) % s.opts.length; L.push(`  [주연 대답] ${s.opts.map((o, x) => (x === i ? '▸' : '') + o).join(' | ')}`); if (kinds.leadopt === 1) await shot('leadopt'); await p.locator('#leadTalk .lt-opts button').nth(i).click().catch(() => {}); await p.waitForTimeout(30); waits = 0; continue; }
    if (s.k === 'outing') { if (s.hit) clicks++; L.push(`  [나들이] ${plain(s.t)}`); await p.waitForTimeout(60); waits = 0; continue; }
    if (s.k === 'dialog') { L.push(`  [창 ${s.id}] ${plain(s.txt).slice(0, 300)} :: ${s.btns.join(' / ')}`); if ((kinds.dialog || 0) < 6) await shot('dialog-' + s.id); await p.evaluate(() => { const d = document.querySelector('dialog[open]'); const bs = [...d.querySelectorAll('button')].filter(e => e.offsetParent !== null); const c = bs.find(x => /닫|확인|그만|나간|돌아|계속/.test(x.innerText)) || bs[bs.length - 1]; if (c) c.click(); else d.close(); }); clicks++; await p.waitForTimeout(50); waits = 0; continue; }
    if (s.k === 'ask') { nAsk++; clicks += s.pages; const i = s.input ? 0 : (mode === 'first' ? s.opts[0][0] : s.opts[(step * 7 + 3) % s.opts.length][0]);
      L.push(`\n## ${s.age}세 ${s.mo || 0}월 「${s.title}」 (장 ${s.pages}, 무게 ${s.stake ?? '-'}, ${s.src})\n${plain(s.text)}\n${s.opts.map(o => (o[0] === i ? '▸' : '·') + ' ' + o[1]).join('\n')}`);
      if (s.age !== lastAge && wantShotAges.has(s.age)) { lastAge = s.age; await shot('ask' + s.age); }
      if (s.input) { await p.evaluate(() => { const inp = document.querySelector('#decision input'); if (inp) { inp.value = inp.value || '무명'; } }); }
      await p.evaluate(i => choose(i), i); clicks++; await p.waitForTimeout(20); waits = 0; continue; }
    if (s.k === 'res') { clicks++; L.push(`  [결과] ${plain(s.t)}`); if (kinds.res === 3) await shot('res'); waits = 0; continue; }
    if (s.k === 'news') { clicks++; L.push(`  [소식] ${plain(s.t)}`); waits = 0; continue; }
    if (s.k === 'train') { clicks++; continue; }
    // 싸움 화면(iframe)
    { const fr = p.frames().find(f => /combat\/draft\//.test(f.url()));
      if (fr) { kinds.bout = (kinds.bout || 0) + 1; if (!boutOpen) { boutOpen = true; nBout++; L.push(`\n  [싸움 ${nBout} 시작 ${s.age}세] ${fr.url().split('draft/')[1]}`); }
        const st = await fr.evaluate(({ manual }) => { const vis = e => e && e.offsetParent !== null; const tx = id => (document.getElementById(id) || {}).innerText || '';
          if (!manual) { window.BOUT_SPEED = 30; if (window.BOUT_AUTO && !BOUT_AUTO.on) document.getElementById('auto-bout').click(); }
          const bs = [...document.querySelectorAll('button')].filter(b => vis(b) && !['pause', 'auto-bout', 'speed-bout'].includes(b.id) && !/초식 · 독/.test(b.innerText));
          const labs = [...document.querySelectorAll('#labels > *')].map(x => x.innerText.replace(/\s+/g, ' '));
          return { lead: tx('lead'), tell: tx('tell'), breath: tx('breath'), labs, btns: bs.map(b => (b.className + ':' + b.innerText.replace(/\s+/g, ' ')).slice(0, 80)), body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 500) }; }, { manual: nBout <= 2 }).catch(() => null);
        if (st) { const key = st.lead + '|' + st.tell + '|' + st.btns.length; if (key !== lastBout) { lastBout = key; L.push(`    ${st.tell ? '<' + st.tell + '> ' : ''}${st.lead} [${st.breath}] 선택: ${st.labs.join(' / ') || st.btns.join(' / ')}`); if (nBout <= 2 && boutShots < 5 && st.btns.length) { boutShots++; await shot('bout'); } }
          if (st.btns.length) { const i = Math.floor(Math.random() * st.btns.length); await fr.evaluate(i => { const vis = e => e && e.offsetParent !== null; const bs = [...document.querySelectorAll('button')].filter(b => vis(b) && !['pause', 'auto-bout', 'speed-bout'].includes(b.id) && !/초식 · 독/.test(b.innerText)); if (bs[i]) bs[i].click(); }, i).catch(() => {}); clicks++; L.push(`    ▸ ${st.btns[i]}`); }
          else if (nBout <= 2) { await fr.evaluate(() => document.body.click()).catch(() => {}); } }
        await p.waitForTimeout(nBout <= 2 ? 250 : 60); waits = 0; continue; }
      else if (boutOpen) { boutOpen = false; L.push('  [싸움 끝]'); } }
    waits++;
    if (waits > 150) { unk++; L.push(`  [모름 ${s.age}세] ${JSON.stringify(s.top).slice(0, 900)}`); if (unk < 12) await shot('unknown'); 
      const did = await p.evaluate(() => { const vis = e => e && e.offsetParent !== null; const tops = [...document.querySelectorAll('body > *')].filter(e => vis(e) && getComputedStyle(e).position === 'fixed' && +getComputedStyle(e).zIndex > 100); for (const t of tops.reverse()) { const bs = [...t.querySelectorAll('button')].filter(vis); if (bs.length) { const c = bs[Math.floor(Math.random() * bs.length)]; c.click(); return c.innerText; } } const d = document.querySelector('#decision'); if (d) d.click(); return 'decision'; });
      L.push(`  [누름] ${did}`); clicks++; waits = 100; if (unk > 400) { L.push('=== 막힘'); break; } }
    await p.waitForTimeout(20);
  }
  const fin = await p.evaluate(() => { const P = Game.P, A = []; for (const c of P.log) { A.push(`== ${c.age}세 (${c.year})`); for (const l of c.lines) A.push(`${l.m ? l.m + '월 ' : ''}${l.cls ? '[' + l.cls + '] ' : ''}${l.t}`); } return { log: A, sum: (() => { try { return LIFE.summary(P); } catch (e) { return ''; } })(), end: P.end && { n: P.end.name, g: P.end.grade }, age: P.age }; });
  fs.writeFileSync(out + '-screen.txt', L.join('\n'));
  fs.writeFileSync(out + '-log.txt', fin.log.map(plain).join('\n') + '\n\n== 요약\n' + plain(fin.sum));
  console.log(JSON.stringify({ start, seed, steps: step, nAsk, clicks, nBout, kinds, age: fin.age, end: fin.end, errs: errs.slice(0, 8), unk }));
  await b.close();
})();
