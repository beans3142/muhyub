// 실제 화면에서 한 생을 저절로 눌러 가며 살다가, 보고 싶은 것이 뜨면 찍는다. 배포 QA(skills/muhyub-deploy-qa)가 쓴다.
//   node tools/qa/shot_life.cjs --sel ".tri-k" --out 폴더 [--start jeong] [--seed 11] [--w 1440] [--h 900] [--max 3] [--sec 60] [--base http://localhost:8886] [--js "화면에서 태어난 뒤 한 번 돌릴 글"]
// 서버를 먼저 켠다: python3 -m http.server 8886
const { chromium } = require('playwright'), path = require('node:path'), a = process.argv.slice(2), g = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +g('w', 1440), height: +g('h', 900) } }), er = [], t0 = Date.now(), sel = g('sel', '.opts'), out = g('out', '.'), max = +g('max', 3), sec = +g('sec', 60); let n = 0, last = '', st = '';
  p.on('pageerror', e => er.push(e.message)); p.on('dialog', d => d.dismiss());
  await p.addInitScript(([s]) => { try { sessionStorage.setItem('v2_start', s); } catch (e) { /* 없어도 된다 */ } }, [g('start', 'jeong')]);
  await p.goto(`${g('base', 'http://localhost:8886')}/v2/index.html?seed=${g('seed', 11)}`); await p.waitForTimeout(1500);
  await p.evaluate(s => { window.V2_START = s; const e = document.querySelector(`[data-st="${s}"]`); if (e) e.click(); }, g('start', 'jeong')); await p.evaluate(() => { document.getElementById('goBtn').disabled = false; startLife(); }); // 계정 확인이 단추를 잠글 수 있어 같은 함수를 부른다
  await p.waitForTimeout(500);
  await p.evaluate(() => { const x = [...document.querySelectorAll('button')].filter(e => e.innerText.trim() === '쉰 배')[0]; if (x) x.click(); }); // 가장 빠르게
  if (g('js')) await p.evaluate(g('js'));
  while (Date.now() - t0 < sec * 1000 && n < max) {
    const r = await p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.offsetParent), P = typeof Game !== 'undefined' ? Game.P : null; return { hit: e ? (e.closest('.resb') || e).innerText.slice(0, 160) : '', end: !document.getElementById('end').classList.contains('hide'), age: P && P.age }; }, sel);
    if (r.end) { console.log('생이 끝났다'); break; }
    if (r.hit && r.hit !== last) { last = r.hit; await p.waitForTimeout(1900); const f = path.join(out, `shot_${g('start', 'jeong')}_${g('w', 1440)}_${n++}.png`); await p.screenshot({ path: f }); console.log(f, r.age, r.hit.replace(/\n/g, ' ')); }
    st = await p.evaluate(() => { const v = x => x && x.offsetParent, c = document.getElementById('contBtn'); if (typeof cur !== 'undefined' && cur && cur.type === 'ask' && typeof pickResolve !== 'undefined' && pickResolve) { const n = (cur.q.options || []).length; choose(cur.q.input || !n ? 0 : Math.floor(Math.random() * n)); return 'ask ' + cur?.q?.ask; } if (v(c)) { c.click(); return 'cont'; } document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); document.body.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); return 'space ' + (typeof cur !== 'undefined' && cur ? cur.type : '') + ' ' + [...document.querySelectorAll('button')].filter(v).map(x => x.id || x.className || x.innerText).slice(0, 12).join('|'); });
    await p.waitForTimeout(60);
  }
  console.log(`오류 ${er.length}`, er.slice(0, 4)); if (!n) { const f = path.join(out, 'shot_none.png'); await p.screenshot({ path: f }); console.log('못 찾았다', f, st, await p.evaluate(() => Game.P && Game.P.age)); } await b.close();
})();
