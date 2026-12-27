// 보고 싶은 장면을 실제 게임 화면에 바로 띄운다. 생을 처음부터 눌러 가며 기다리지 않아도 된다.
//   node tests/qa/qa_scene.cjs <장면,장면…> [--set 크게다침,부자] [--pick 1,0,2] [--all] [--phone] [--sec 40] [--seed 0] [--out 폴더] [--part 뒷이야기 id] [--base 주소]
//   장면: 「사건/갈래」(src/data/scenes/draw·src/data/scenes/auto) · 메인 장면 id(main_grain) · 사이드 스토리 id(saint)
//   --set   처지를 억지로 만든다. 이름은 scripts/lib/draw_lib.cjs의 SET(크게다침 · 부자 · 문파 · 떠돎 · 유부 …)
//             그 밖에 생업:merchant · 소속:heishui · 앞일:mr_sent · 인연:main_officer
//   --pick  갈림길마다 고를 번호(0부터). 모자라면 운에 맡긴다. --all은 첫 갈림길의 선택지를 하나씩 다 골라 본다
//   조건이 맞는 해를 못 찾은 사건은 아무에게나 억지로 열고 그렇게 적는다. --strict를 주면 억지로 열지 않는다
//   --base  서버 주소. 비우면 이 폴더를 스스로 연다
// 하는 일: 생을 화면 없이 빨리 굴리다가 그 장면의 조건이 실제로 맞는 해에 멈추고, 거기서부터 화면으로 잇는다.
//   글은 화면에 뜬 그대로 적고, 갈림길과 결과를 찍고, 걸린 것(오류·빈칸·숫자·넘친 글·없는 그림)을 모은다. 결과는 <폴더>/index.html
const { chromium } = require('playwright'), fs = require('node:fs'), path = require('node:path'), http = require('node:http'), root = path.join(__dirname, '..', '..');
const a = process.argv.slice(2), g = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; }, keys = (a[0] || '').split(',').filter(Boolean), out = path.resolve(g('out', path.join(root, 'artifacts', 'qa-scene'))), sec = +g('sec', 40), phone = a.includes('--phone');
if (!keys.length) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 12).join('\n')); process.exit(1); }
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2' };
const serve = () => new Promise(ok => { const s = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); s.listen(0, '127.0.0.1', () => ok(s)); });

// ---------- 화면 안에서 도는 것 ----------
// 도구의 처지 이름표(SET)를 화면 안에서 그대로 쓴다
function install(lib) {
  const I = LIFE._in, S = LIFE.ACT, D = LIFE.DRAW, ex = {}, mod = { exports: ex };
  new Function('module', 'exports', 'require', lib)(mod, ex, () => ({ S, D, I, make: () => null }));
  // 사건 틀: 그 사건의 것과, 그 사건에 합쳐진 것
  // 이름표에 없는 처지: 생업:merchant · 소속:heishui · 앞일:mr_sent(메인 장면의 앞에서 고른 길) · 인연:main_officer(메인 장면에 다시 나오는 사람)
  const put = (P, n, w) => { const [k, v] = w.split(':'); if (k === '생업') { P.career = v; P.rung = Math.max(P.rung || 0, 2); } else if (k === '소속') P.member = Object.assign({ rank: 3, kind: '문도', since: P.year - 5 }, P.member && P.member.fid === v ? P.member : null, { fid: v }); else if (k === '앞일') (P.v2.af = P.v2.af || {})[v] = P.v2.af[v] || P.year - 3; else if (k === '인연') { P.v2.keep = P.v2.keep || {}; P.v2.keep[v] = P.v2.keep[v] || I.makeNpc(P, '사람', [-1, 0]); } else mod.exports.set(P, n, w); };
  window.QS = { put, tpls: id => LIFE.TPL.filter(t => t.id === id && !LIFE.EVL.cut(id) || EV_LEDGER[t.id] && EV_LEDGER[t.id][0] === '합침' && LIFE.EVL.key(t.id) === id && !LIFE.EVL.cut(t.id)) };
}
// 조건이 맞는 해까지 화면 없이 산다. 찾으면 { P, gen, at }
function find({ key, set, sec, seed, part, force }) {
  const I = LIFE._in, S = LIFE.ACT, [id, hid] = key.split('/'), arc = !hid && V2.ARC_BY_ID && V2.ARC_BY_ID[id], side = !hid && LIFE.SIDE.list.find(s => s.id === id);
  if (!hid && !arc && !side) return { why: '그런 장면이 없다' }; if (hid && (!S.def(id) || !S.def(id).happen.some(h => h.id === hid))) return { why: '그런 사건이나 갈래가 없다' };
  if (hid && LIFE.EVL.cut(id)) return { why: '사건을 합치거나 닫아서 지금은 뜨지 않는다' };
  const t0s = hid ? (window.QS.tpls(id)) : [], stop = Date.now() + sec * 1000; let years = 0, lives = 0, near = 0;
  const fit = P => {
    if (arc) { const i = P.v2.queue.findIndex(q => q.k === 'arc' && q.id === id && q.y === P.year); if (i < 0 && !V2.arcEligible(P, P.world.v2, arc)) return null; const q = i < 0 ? { k: 'arc', id, y: P.year, mo: P.month || 3 } : P.v2.queue.splice(i, 1)[0]; return () => V2.arcScene(P, q, q.mo); }
    if (side) { const i = P.v2.queue.findIndex(q => q.k === 'side' && q.id === id && !q.news && (part ? q.part === part : !q.part) && q.y === P.year); if (i < 0) return null; const q = P.v2.queue[i]; return () => { P.v2.queue.splice(P.v2.queue.indexOf(q), 1); return LIFE.SIDE.scene(P, q, q.mo); }; }
    for (const t0 of t0s) { if (!set && !force && !I.tplOk(P, t0)) continue; if (force) { // 틀이 적어 둔 나이·생업·단·경지·소속에 맞춘다
        const need = t0.need || {}, lo = v => Array.isArray(v) ? v[0] : v; if (P.age < Math.max(22, lo(need.age) || 0)) continue;
        if (need.career) { P.career = lo(need.career); P.rung = Math.max(P.rung || 0, lo(need.rung) || 1); } if (need.realm != null) P.realm = Math.max(P.realm, lo(need.realm) || 0); if (need.fid) P.member = Object.assign({ rank: 3, kind: '문도', since: P.year - 5 }, P.member || {}, { fid: lo(need.fid) }); if (need.nomember) P.member = null; }
       const t = LIFE.EVL.to(t0), c = S.def(id).ctx(P, t); if (!c) continue; const m = (P.actMem || {})[id] || []; Object.assign(c, { P, mem: m, last: m[m.length - 1] || null, label: c.label || {}, me: c.me || S.me(P), picks: [], acc: {} }); c.lastOf = h => m.filter(x => x.h === h).pop() || null;
      const h = S.def(id).happen.find(x => x.id === hid); near++; if (force) { h.w = () => 1; h.again = true; LIFE.door = null; LIFE.SCENE_MON = null; LIFE.WHEN.own = () => 1; return () => S.run(P, t, P.month || 3); } if ((h.w(c) || 0) > 0 && (h.again || !m.some(x => x.h === hid)) && (!LIFE.WHEN || LIFE.WHEN.fits(P, id, hid) == null)) return () => S.run(P, t, P.month || 3); }
    return null;
  };
  for (let no = seed; Date.now() < stop; no++) { lives++;
    const P = V2.create({ seed: 60000 + no * 7919, start: V2.START_IDS[no % V2.START_IDS.length] }); P.auto = true; const gen = LIFE.run(P); let r = gen.next(), y = P.age, k = 0;
    while (!r.done && k++ < 200000 && P.age < 85 && P.alive && Date.now() < stop) {
      if (side || arc || P.age !== y) { if (P.age !== y) years++; y = P.age; if (set && P.age >= 18) { const n = (P.bonds || []).find(b => b.alive !== false) || I.makeNpc(P, '동료', [0, 0], {}); for (const s of set) window.QS.put(P, n, s); }
        let f = null; try { f = fit(P); } catch (e) { f = null; } if (f) { P.auto = false; window.QS.hit = { P, gen, r, f, hid }; return { ok: true, who: `${P.name} ${P.age}세 ${P.year}년`, lives, years }; } }
      const v = r.value; let c = null; if (v && v.talk && v.talk.opts) c = Math.floor(P.R() * v.talk.opts.length); else if (v && v.ask && !v.input) { c = LIFE.autoPick(P, v.options || [], P.R); if (!Number.isInteger(c)) c = 0; } r = gen.next(c); }
  }
  return { why: `${sec}초 동안 조건이 맞는 해가 없었다`, lives, years, near };
}
// 멈춘 자리에서 화면으로 잇는다. 장면이 끝나면 표시만 남기고 선다
function open() {
  const { P, f, hid } = window.QS.hit; window.QS.end = false; window.QS.n0 = P.log.length; const q0 = (P.log[P.log.length - 1] || { lines: [] }).lines.length; window.QS.l0 = q0;
  LIFE.DIR.enter = () => ({ ok: true, free: true, tier: 9 }); LIFE.DIR.fresh = () => true; // 이야기 감독의 한 해 자리와 상관없이 연다
  const gen = (function* () { P._actForce = hid || null; try { yield* f(); } finally { P._actForce = null; } window.QS.end = true; Game.run++; yield null; })();
  document.getElementById('intro').classList.add('hide'); document.getElementById('end').classList.add('hide'); document.getElementById('life').classList.remove('hide', 'sheet', 'peek');
  cur = null; results = []; shown = 10; stick = true; tab = isMobile() ? STORY_TAB : HOME_TAB; layoutTab();
  Game.hooks = hooks; Game.paused = false; Game.auto = false; Game.P = P; Game.drive(hooks, P, gen, null).catch(e => { window.QS.err = e.stack; });
}
function look() {
  const vis = e => e && e.offsetParent && getComputedStyle(e).visibility !== 'hidden', P = Game.P, ln = (P.log[P.log.length - 1] || { lines: [] }).lines.slice(window.QS.l0).map(l => String(l.t || '').replace(/<[^>]+>/g, ''));
  const ask = typeof cur !== 'undefined' && cur && cur.type === 'ask' && pickResolve, plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/[\u2060\u241E]/g, '').trim();
  const over = [...document.querySelectorAll('button, .txt, h1, h2, h3, p')].filter(e => vis(e) && e.scrollWidth > e.clientWidth + 3 && e.innerText.trim() && getComputedStyle(e).overflowX === 'hidden' && getComputedStyle(e).textOverflow !== 'ellipsis').map(e => e.innerText.slice(0, 40));
  // 화면 전체 이야기(src/ui/leadtalk.js)
  const lt = document.querySelector('#leadTalk.on'); if (lt && !lt.querySelector('.lt-opts')) { const k = lt.querySelector('[data-skip]'); if (k) k.click(); }
  const lb = lt ? [...lt.querySelectorAll('.lt-opts button')] : []; let talk = null; if (lb.length) { const lg = lt.querySelector('[data-log]'); lg.click(); const box = lt.querySelector('.lt-log'); talk = { full: true, t: (lt.querySelector('.lt-title') || {}).textContent || '이야기', text: box ? [...box.querySelectorAll('p')].map(x => x.innerText.replace(/\n/g, ' ')).join('\n') : '', opts: lb.map(x => x.textContent) }; if (box) box.remove(); }
  const rs = cur && cur.type === 'res' && cur.r && !cur.r._digest ? { t: [cur.r.pick ? '▸ ' + plain(cur.r.pick) : '', ...resultSeq(cur.r).filter(l => !l.hide).map(l => plain(l.t)), ...(cur.r.deltas || []).map(d => `[${plain(d.k)}] ${plain(d.v)}`)].filter(Boolean).join('\n'), step: cur.step || 0 } : null;
  return { rs, end: window.QS.end, err: window.QS.err, type: cur && cur.type, ask: talk || (ask ? { t: plain(cur.q.title || cur.q.ask), text: plain(cur.q._talk ? cur.q._talk.pages.flatMap(g => g.items).map(b => (b.who || b.me ? (b.me ? '나' : b.who) + ': ' : '') + b.t).join('\n') : cur.q.text || ''), opts: (cur.q.options || []).map(o => plain(Array.isArray(o) ? [o[0], o[1]].filter(x => typeof x === 'string').join(' · ') : o.t || o.n || o)), input: !!cur.q.input } : null), screen: document.body.innerText.replace(/\n{2,}/g, '\n'), log: ln, over, wide: document.documentElement.scrollWidth > innerWidth + 2, broken: [...document.images].filter(i => vis(i) && i.complete && !i.naturalWidth).map(i => i.src) };
}

(async () => {
  fs.mkdirSync(out, { recursive: true }); let srv = null, base = g('base'); if (!base) { srv = await serve(); base = `http://127.0.0.1:${srv.address().port}`; }
  const b = await chromium.launch(), lib = fs.readFileSync(path.join(root, 'scripts/lib/draw_lib.cjs'), 'utf8'), rows = [];
  const one = async key => {
    const p = await b.newPage({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: phone, hasTouch: phone }), er = [], row = { key, steps: [], bad: [] }; rows.push(row);
    p.on('pageerror', e => er.push(e.message)); p.on('dialog', d => d.dismiss()); p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(base)) er.push(`${r.status()} ${r.url().slice(base.length)}`); });
    await p.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\/|_vercel/, r => r.abort());
    try {
      await p.goto(`${base}/v2/index.html`); await p.waitForFunction(() => typeof Game !== 'undefined' && typeof hooks !== 'undefined' && LIFE._in, null, { timeout: 30000 }); await p.waitForTimeout(500);
      await p.evaluate(install, lib);
      const n = a.includes('--all') ? 99 : 1;
      for (let turn = 0; turn < n; turn++) {
        const ask = { key, set: g('set') ? g('set').split(',') : null, sec, seed: +g('seed', 0), part: g('part') }; let got = await p.evaluate(find, ask); if (!got.ok && got.near !== undefined && key.includes('/') && !a.includes('--strict')) { got = await p.evaluate(find, Object.assign(ask, { force: true, sec: 10 })); if (got.ok) got.who += ' · 조건이 맞는 사람을 못 찾아 억지로 열었다'; } if (!got.ok) { row.bad.push(got.why + ` (생 ${got.lives || 0}, 해 ${got.years || 0})`); break; }
        row.who = got.who; await p.evaluate(open); const picks = (g('pick') || '').split(',').filter(Boolean).map(Number); if (a.includes('--all')) picks.unshift(turn);
        let stay = 0, was = '', no = 0, first = 0; const t0 = Date.now(), tag = `${key.replace(/\W+/g, '_')}${n > 1 ? '_' + turn : ''}`;
        while (Date.now() - t0 < 100000) {
          const s = await p.evaluate(look); if (s.err) { row.bad.push('멈춤: ' + s.err.split('\n').slice(0, 2).join(' ')); break; } if (s.end && !(s.type === 'res')) { row.log = s.log; break; }
          const sig = String(s.type) + (s.ask ? s.ask.t + s.ask.text + s.ask.opts.join() : s.screen.length); if (sig !== was) { was = sig; stay = 0; } else if (p.frames().length < 2) stay++;
          const say = (s.ask ? [s.ask.t, s.ask.text, ...s.ask.opts] : []).concat(s.rs ? s.rs.t.replace(/\n\[[^]*$/, '') : []).join('\n'), m = say.match(/.{0,20}(undefined|NaN|null|\[object|\{[a-z]|\d).{0,20}/); if (m) row.bad.push('글: ' + m[0].trim()); if (s.wide) row.bad.push('화면이 옆으로 넘친다'); for (const x of s.over) row.bad.push('글이 넘친다: ' + x); for (const x of s.broken) row.bad.push('없는 그림: ' + x);
          if (s.ask) {
            await p.evaluate(() => { while (typeof askNext === 'function' && askNext()); }); await p.waitForTimeout(700); const f = `${tag}_${no}.png`; await p.screenshot({ path: path.join(out, f) });
            const c = s.ask.input || !s.ask.opts.length ? 0 : picks.length ? Math.min(picks.shift(), s.ask.opts.length - 1) : Math.floor(Math.random() * s.ask.opts.length); if (!no) first = s.ask.opts.length; if (!no && !s.ask.input && s.ask.opts.length < 2) row.bad.push('선택지 하나'); row.steps.push({ f, ask: s.ask, pick: c }); no++;
            if (s.ask.full) { await p.evaluate(i => { const x = document.querySelectorAll('#leadTalk.on .lt-opts button')[i]; if (x) x.click(); }, c); } else await p.evaluate(i => choose(i), c); await p.waitForTimeout(150);
          } else if (s.type === 'res') { if (!s.rs) { await p.evaluate(() => { if (cur && cur.r && cur.r._grow) cur.r._t0 = 0; resNext(); }); await p.waitForTimeout(40); continue; } await p.waitForTimeout(500); const f = `${tag}_${no}r.png`; await p.screenshot({ path: path.join(out, f) }); row.steps.push({ f, res: s.rs && !s.rs.step ? s.rs.t : '' }); no++; await p.evaluate(() => resNext()); await p.waitForTimeout(150); }
          else { await p.evaluate(() => { const c = document.getElementById('contBtn'); if (c && c.offsetParent) c.click(); Game.paused = false; Game.speed = 10; }); for (const fr of p.frames().slice(1)) await fr.evaluate(() => { const f = [...document.querySelectorAll('button')].find(x => /^(알아서 싸우기|돌아간다|계속|마친다|닫기)/.test(x.innerText.trim()) && x.offsetParent && !x.disabled && x.dataset.qs !== x.innerText); if (f) { f.dataset.qs = f.innerText; f.click(); } }).catch(() => {}); /* 싸움판은 안쪽 창이다: 알아서 싸우게 둔다 */ await p.waitForTimeout(120); if (stay === 25) { const f = `${tag}_stuck.png`; await p.screenshot({ path: path.join(out, f) }); row.steps.push({ f, res: '여기서 넘어가지 않는다' }); } if (stay > 160) { row.bad.push('화면이 넘어가지 않는다'); break; } }
        }
        if (!row.steps.length) row.bad.push('장면이 열리지 않았다'); if (turn + 1 >= first) break; await p.goto(`${base}/v2/index.html`); await p.waitForFunction(() => typeof Game !== 'undefined' && typeof hooks !== 'undefined' && LIFE._in, null, { timeout: 30000 }); await p.waitForTimeout(400); await p.evaluate(install, lib);
      }
    } catch (e) { row.bad.push('도구 오류: ' + e.message.split('\n')[0]); }
    row.bad = [...new Set(row.bad.concat(er))]; await p.close(); console.log(`${row.bad.length ? '걸림' : '됨'}  ${key}  ${row.who || ''}  갈림길 ${row.steps.filter(x => x.ask).length}${row.bad.length ? '\n      ' + row.bad.join('\n      ') : ''}`);
  };
  const q = keys.slice(); await Promise.all([0, 1, 2].map(async () => { while (q.length) await one(q.shift()); }));
  const e = s => String(s == null ? '' : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html><meta charset="utf-8"><title>장면 QA</title><style>body{font:16px/1.6 sans-serif;max-width:1100px;margin:24px auto;padding:0 16px}img{width:100%;border:1px solid #999}.b{color:#b00}section{border-top:2px solid #333;margin-top:32px}article{margin:20px 0}li.on{font-weight:700}</style><h1>장면 QA</h1><p>${rows.length}개 · 걸린 장면 ${rows.filter(r => r.bad.length).length}개</p>${rows.map(r => `<section><h2>${e(r.key)}</h2><p>${e(r.who)}</p>${r.bad.map(x => `<p class="b">${e(x)}</p>`).join('')}${r.steps.map(s => `<article>${s.ask ? `<h3>${e(s.ask.t)}</h3><p>${e(s.ask.text).replace(/\n/g, '<br>')}</p><ol>${s.ask.opts.map((o, i) => `<li${i === s.pick ? ' class="on"' : ''}>${e(o)}</li>`).join('')}</ol>` : `${s.res ? `<p>${e(s.res).replace(/\n/g, '<br>')}</p>` : ''}`}<img loading="lazy" src="${s.f}"></article>`).join('')}</section>`).join('')}`);
  fs.writeFileSync(path.join(out, 'result.json'), JSON.stringify(rows, null, 1)); console.log(`${rows.length}개 가운데 걸린 것 ${rows.filter(r => r.bad.length).length} → ${path.join(out, 'index.html')}`); await b.close(); if (srv) srv.close();
})();
