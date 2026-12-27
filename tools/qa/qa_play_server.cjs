// 직접 QA용 실제 화면 서버(skills/muhyub-life-qa). 실제 v2 화면을 브라우저로 띄우고, 갈림길마다 사람이 고른 번호를 실제 선택 단추(choose)로 넣는다.
// 결과 대화창·지난 몇 해 묶음은 끝까지 넘기고(resNext), 그 사이 기록에 쌓인 글을 모두 돌려준다. 그림은 요청할 때 실제 화면을 찍는다.
// 자동 고르기는 하지 않는다. 전투는 화면 조작 없이 엔진 판정(LIFE.BOUT_ON=false), 연출 대기는 줄인다(Game.wait).
// 실행: node tools/qa/qa_play_server.cjs [포트=8766]   브라우저: QA_BROWSER(기본 Windows Edge), playwright-core 필요(QA_PW로 경로 지정 가능)
// 조작은 tools/qa/qa_play.cjs(같은 폴더)로 한다.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..'), port = +(process.argv[2] || 8766), webPort = port + 1;
const { chromium } = require(process.env.QA_PW || 'playwright-core');
const { startTraits } = require('./qa_tiers.cjs');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
// 저장소 정적 제공
http.createServer((q, s) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html'; const p = path.join(root, f); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(webPort);
// 엔진 데이터로 특성 단계를 셈하려고 같은 스크립트를 노드에도 싣는다
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const lives = {}; let browser;
const BROWSER = process.env.QA_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
async function boot() { if (!browser) browser = await chromium.launch({ executablePath: BROWSER, headless: true }); return browser; }
// 화면 안에서 돌릴 준비: 갈림길·결과를 기록하고, 대기를 줄인다
function prep({ seed, traits }) {
  buildOpts = () => (traits ? { seed, custom: { traits } } : { seed });
  document.querySelector('#autoStart').checked = false;
  Game.wait = async () => {}; Game.speed = 50;
  const st = document.createElement('style'); st.textContent = '*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important}#account-records{display:none!important}'; /* 로컬에는 계정 서버가 없어 뜨는 알림은 가린다 */ document.head.append(st);
  if (LIFE.CUT && LIFE.CUT.setMode) LIFE.CUT.setMode('off'); LIFE.BOUT_ON = false;
  window.qa = { serial: 0, end: false, asks: [], results: [] };
  const ask = hooks.onAsk; hooks.onAsk = function (q, face) { qa.serial++; qa.asks.push({ serial: qa.serial, q }); return ask.call(this, q, face); };
  const res = hooks.onResult; hooks.onResult = function (r) { qa.results.push({ title: r.title, pick: r.pick, lines: (r.lines || []).map(l => l.t) }); return res.call(this, r); };
  const end = hooks.onEnd; hooks.onEnd = function (e, info) { qa.end = { name: e.name, grade: e.grade, age: Game.P.age, cause: Game.P.cause }; return end.call(this, e, info); };
}
// 갈림길에서 선택 단추가 열릴 때까지(또는 생이 끝날 때까지) 결과창·묶음을 넘긴다
async function settle(p) {
  for (let k = 0; k < 4000; k++) {
    const st = await p.evaluate(() => { if (qa.end) return 'end'; if (cur && cur.type === 'ask' && pickResolve) { while (askNext()); return 'ask'; } if (cur && cur.type === 'res') { resNext(); return 'res'; } return 'wait'; });
    if (st === 'end' || st === 'ask') return st;
    if (st === 'wait') await p.waitForTimeout(st === 'wait' ? 15 : 0);
  }
  return 'stuck';
}
const plain = s => String(s || '').replace(/<div class="sense">/g, ' (').replace(/<\/div>/g, ') ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
async function state(id, full) {
  const L = lives[id], p = L.page;
  const s = await p.evaluate(({ mark }) => {
    const P = Game.P, A = [];
    for (const c of P.log) for (const l of c.lines) A.push({ age: c.age, m: l.m, cls: l.cls, t: l.t });
    const R = LIFE.REALMS, mem = P.member, f = mem && LIFE.facDef(mem.fid);
    const q = cur && cur.type === 'ask' ? cur.q : null;
    const btn = [...document.querySelectorAll('#decision [data-i]')].filter((b, k, a) => b.tagName === 'BUTTON' || !a.some(x => x.tagName === 'BUTTON' && x.dataset.i === b.dataset.i)).map(b => [+b.dataset.i, (b.innerText || b.textContent || b.getAttribute('aria-label') || b.getAttribute('title') || '').replace(/\s+/g, ' ').trim()]);
    const people = q ? [q.who, q.npc, ...(q.people || [])].filter(Boolean).map(n => `${n.name}(${n.age ?? '?'}세${n.sex === 'f' ? '·여' : ''})`) : [];
    const fam = P.bonds.filter(n => n.family).map(n => `${n.rels[0]} ${n.name}${n.alive === false ? '(죽음)' : ''}${n.apart ? '(떨어져 삶)' : ''}`);
    const close = P.bonds.filter(n => !n.family && n.alive !== false).sort((a, b) => Math.abs(b.bond || 0) - Math.abs(a.bond || 0)).slice(0, 6).map(n => `${n.name}[${(n.rels || []).join('/')}] ${Math.round(n.bond || 0)}`);
    return { mark: A.length, log: A.slice(mark), end: qa.end,
      me: { name: P.name, sex: P.sex, age: P.age, year: P.year, month: P.month, place: LIFE.atText ? LIFE.atText(P) : P.place, realm: R[P.realm], member: f ? `${f.n} ${mem.disc || mem.kind || ''} ${mem.rank ?? ''}` : '무소속', hurt: P.hurt || 0, wealth: Math.round(P.wealth || 0), plan: P.plan, traits: (P.traits || []).map(t => t.n), fam, close },
      ask: q ? { title: q.ask, text: q.text, opts: btn.length ? btn : (q.options || []).map((o, i) => [i, Array.isArray(o) ? o[0] + (o[1] ? ' — ' + o[1] : '') : o.t]), people } : null };
  }, { mark: full ? 0 : L.mark });
  L.mark = s.mark; s.log = s.log.map(l => `${l.age}세 ${l.m ? l.m + '월 ' : ''}${l.cls ? '[' + l.cls + '] ' : ''}${plain(l.t)}`);
  if (s.ask) s.ask.text = plain(s.ask.text);
  return s;
}
// 고른 번호는 생마다 파일에 남긴다. 서버가 죽어도 같은 시드·같은 번호를 다시 넣어 그 자리로 돌아온다(new의 replay)
const dayDir = () => path.join(root, 'artifacts', 'qa-direct', process.env.QA_DAY || new Date().toLocaleDateString('sv-SE'));
const picksFile = id => path.join(dayDir(), 'picks', id + '.json');
function savePicks(id) { const L = lives[id]; fs.mkdirSync(path.dirname(picksFile(id)), { recursive: true }); fs.writeFileSync(picksFile(id), JSON.stringify({ id, start: L.start, seed: L.seed, level: L.level, picks: L.picks })); }
const api = {
  async new({ id, start, seed, level = '기본', width = 1440, height = 900, replay }) {
    if (lives[id]) throw Error('이미 있음: ' + id);
    await boot(); seed = +seed;
    const traits = startTraits(global, V2, start, seed, level);
    const page = await browser.newPage({ viewport: { width: +width, height: +height } }), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\/|_vercel/, r => r.abort());
    await page.goto(`http://localhost:${webPort}/v2/index.html`, { waitUntil: 'networkidle' });
    // 계정 기록 확인(ui/account.js)이 끝날 때까지 태어나기 단추가 잠긴다. 로컬에는 계정 서버가 없으니 기다렸다가 손님으로 연다
    await page.waitForFunction(() => !document.getElementById('goBtn').disabled, null, { timeout: 12000 }).catch(() => page.evaluate(() => { document.getElementById('goBtn').disabled = false; }));
    await page.locator(`[data-st="${start}"]`).click();
    await page.evaluate(prep, { seed, traits });
    await page.evaluate(() => startLife()); // 태어나기 단추와 같은 함수(계정 확인이 단추를 다시 잠글 수 있어 직접 부른다)
    const shotsDir = path.join(dayDir(), 'shots'), shots = fs.existsSync(shotsDir) ? fs.readdirSync(shotsDir).filter(f => f.startsWith(id + '-')).length : 0;
    lives[id] = { page, mark: 0, errors, start, seed, level, shots, picks: [] };
    await settle(page);
    // 이어 하기: replay가 true면 저장된 번호를, 배열이면 그 번호를 차례로 넣는다. 같은 갈림길이 다시 나오는지 제목으로 확인한다
    let list = replay === true ? (fs.existsSync(picksFile(id)) ? JSON.parse(fs.readFileSync(picksFile(id), 'utf8')).picks : []) : Array.isArray(replay) ? replay : [];
    let k = 0;
    for (const x of list) {
      const i = typeof x === 'object' ? x.i : x, want = typeof x === 'object' ? x.title : null;
      const got = await page.evaluate(i => { if (!(cur && cur.type === 'ask' && pickResolve)) return null; const t = cur.q.ask; choose(+i); return t; }, i);
      if (got == null) throw Error(`재생 ${k}번째에서 갈림길이 없음`);
      if (want && got !== want) throw Error(`재생 ${k}번째 갈림길이 다름: 기록 「${want}」, 지금 「${got}」`);
      lives[id].picks.push({ i: +i, title: got }); k++;
      await settle(page);
    }
    if (k) { savePicks(id); const s0 = await state(id, true); s0.log = s0.log.slice(-40); s0.replayed = k; return s0; }
    savePicks(id);
    return state(id);
  },
  async state({ id, full }) { return state(id, !!full); },
  async pick({ id, i }) {
    const p = lives[id].page;
    const ok = await p.evaluate(i => { if (!(cur && cur.type === 'ask' && pickResolve)) return null; const t = cur.q.ask; choose(+i); return t; }, i);
    if (ok == null) throw Error('지금은 고를 수 없음');
    lives[id].picks.push({ i: +i, title: ok }); savePicks(id);
    const r = await settle(p); const s = await state(id); s.settle = r; s.errors = lives[id].errors.splice(0); return s;
  },
  async shot({ id, name, dir }) {
    const L = lives[id]; dir = dir || path.join(dayDir(), 'shots'); fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${id}-${String(++L.shots).padStart(3, '0')}${name ? '-' + String(name).replace(/[^\w가-힣-]/g, '') : ''}.png`);
    await L.page.screenshot({ path: file }); return { file };
  },
  async close({ id }) { await lives[id].page.close(); delete lives[id]; return { closed: id }; },
  async list() { return Object.fromEntries(Object.entries(lives).map(([k, v]) => [k, { start: v.start, level: v.level, seed: v.seed }])); },
};
http.createServer(async (q, s) => {
  let body = ''; for await (const c of q) body += c;
  const [, fn] = q.url.split('/'); let out;
  try { if (!api[fn]) throw Error('없는 명령 ' + fn); out = await api[fn](body ? JSON.parse(body) : {}); } catch (e) { out = { error: String(e && e.message || e) }; }
  s.writeHead(200, { 'content-type': 'application/json; charset=utf-8' }); s.end(JSON.stringify(out));
}).listen(port, () => console.log(`qa play server :${port} (web :${webPort})`));
