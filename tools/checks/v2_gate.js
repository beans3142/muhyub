require('../../v2/combat/engine/conditions.js');
// ver 2 검토 게이트. 규칙: docs/v2-gates.md
// 실행: node tools/checks/v2_gate.js [생 수] [--show] [--seed N [--start 시작점 id]]  (시드만 주면 게이트 실행 때와 같은 시작점을 쓴다)
// 생이 여럿이면 몫을 나눠 함께 돌린 뒤 합쳐서 판정한다. 비율 검사를 몫마다 따로 보면 표본이 적어 흔들린다(2026-12-28)
// v2/index.html이 부르는 스크립트를 그대로 불러, 시작점 넷을 고르게 돌려 가며 생을 자동으로 굴린다.
global.window = global;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) {
  const src = m[1];
  if (!/^(data|engine|v2\/data|v2\/engine)\//.test(src)) continue; // 화면 스크립트는 브라우저에서만 돈다
  require(path.join(root, src)); // v2/index.html은 <base href="../">라 주소가 저장소 맨 위 기준이다
}
LIFE.init();
const V2 = window.V2;
const args = process.argv.slice(2);
const N = +(args.find(a => /^\d+$/.test(a)) || 120), SHOW = args.includes('--show');
const ONE = args.includes('--seed') ? +args[args.indexOf('--seed') + 1] : null;
// --long: 예순 전에는 죽지 않게 해서 1512년 뒤의 장면(대전, 단천, 토벌, 대회)을 끝까지 본다.
const [PART, OF] = (process.env.GATE_PART || '1/1').split('/').map(Number);
const LONG = args.includes('--long');
if (LONG) { const orig = LIFE.AF.save; LIFE.AF.save = function (P, kind, cause) { if (P.age < 60) { P.v2saved = (P.v2saved || 0) + 1; return true; } return orig.apply(this, arguments); }; }

const fails = {}, notes = {};
const fail = (g, seed, msg) => { (fails[g] = fails[g] || []).push(`[${seed}] ${msg}`); };
const strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
const RES = {}; // 비율 검사의 분자·분모
const bump = (k, ok) => { const r = RES[k] = RES[k] || { n: 0, ok: 0 }; r.n++; if (ok) r.ok++; };

const GONE = V2.GONE_NAMES; // ver 2 세계에 없는 세력 이름
const PEOPLE = V2.PEOPLE;   // ver 2 인물(이름, born, died)
const ALLP = PEOPLE.concat(V2.PEERS || []); // 또래도 죽은 뒤 산 사람처럼 나오면 안 된다
const DEAD_OK = /생전|옛|죽은|돌아가신|무덤|유품|전설|남긴|추모|기리|제사|떠난|잃은|죽었|숨졌|세상을 떠|최후|마지막|입적|위패|영전|일기|먼저 갔다|뒤를 이어|의 일로/;
const START_HOME = V2.START_HOME;
// 이름이 글에 나왔는가. 두 글자 이하 이름은 앞뒤가 다른 낱말에 붙어 있지 않을 때만 센다(하연 ≠ 하연화).
const NAMED_RE = {};
const named = (t, n) => {
  if (n.length > 2) return global.V2 && V2._nameIn ? V2._nameIn(t, n) : t.includes(n); // 낱말 단위로 찾는다: 죽은 「남궁명」을 살아 있는 사촌 「남궁명호」 안에서 찾던 오탐(2026-12-16)
  const re = NAMED_RE[n] = NAMED_RE[n] || new RegExp(`(?<![가-힣])${n}(?:이|가|은|는|을|를|과|와|의|에게|도|만|께|에서|이다|이었다|이라)?(?![가-힣])`);
  return re.test(t);
}; // 시작점마다 태어날 수 있는 곳 id 목록

function runLife(seed, start) {
  const P = V2.create({ seed, start });
  P.auto = true;
  const gen = LIFE.run(P); let r = gen.next(), g = 0;
  const asks = {}; // 'y-m' → 갈림길 수
  while (!r.done && g++ < 60000) {
    const v = r.value; let a;
    if (v && v.ask) {
      const k = P.year + '-' + (P.month || 0); asks[k] = (asks[k] || 0) + 1;
      a = v.input ? null : LIFE.autoPick(P, v.options || [], P.R);
    }
    r = gen.next(a);
  }
  return { P, asks };
}

function checkLife(P, asks) {
  const seed = P.seed, W = P.world, X = W && W.v2;
  if (!X) { fail('G0', seed, 'ver 2 세계가 없다'); return; }
  // ---- G1 어색한 삶 ----
  const seen = {};
  for (const c of P.log) for (const l of c.lines || []) {
    const t = strip(l.t); if (!t) continue;
    if (/기원전/.test(t)) fail('G1a', seed, `${c.year} ${t.slice(0, 80)}`);
    for (const m of t.matchAll(/(\d{3,4})년(?!\s*(?:전|간|동안|\())/g)) { const y = +m[1]; if (y >= 1000 && (y < 1400 || y > 1700)) fail('G1a', seed, `${c.year} ${t.slice(0, 80)}`); } // 세 자리 수는 햇수다(106년 함께 등)
    for (const n of GONE) if (t.includes(n)) fail('G1b', seed, `${c.year} 「${n}」 ${t.slice(0, 70)}`);
    if (l.cls !== 'world') for (const p of ALLP) {
      const d = (X.people[p.id] || {}).diedY ?? p.died;
      if (d != null && c.year > d + 1 && named(t, p.name) && !DEAD_OK.test(t)) fail('G1c', seed, `${c.year} ${p.name}(${d}년 죽음) ${t.slice(0, 70)}`);
    }
    if (t.length > 10 && l.cls !== 'opts' && l.cls !== 'pick') seen[t] = (seen[t] || 0) + 1;
  }
  { const rep = Object.entries(seen).filter(([, n]) => n > 5); bump('G1d', !rep.length); for (const [t, n] of rep.slice(0, 2)) fail('G1d', seed, `${n}번: ${t.slice(0, 70)}`); }
  const homes = START_HOME[P.v2.start] || [];
  const born = P.birthHome || P.home; /* P.home은 살다 옮길 수 있다(부모 집으로 들어감). 난 곳을 본다 */
  if (!homes.includes(born)) fail('G1e', seed, `${P.v2.start} 시작인데 ${born}에서 태어났다`);

  // ---- G2 등장인물 ----
  for (const [y, seats] of Object.entries(X.seatLog || {})) for (const [fid, s] of Object.entries(seats)) {
    if (!s) continue;
    const p = s.pid && X.people[s.pid];
    if (p && p.diedY != null && +y > p.diedY) fail('G2a', seed, `${y} ${fid} 수장 ${s.name}은 ${p.diedY}년에 죽었다`);
    if (s.age != null && (s.age < 15 || s.age > 110)) fail('G2a', seed, `${y} ${fid} 수장 ${s.name} ${s.age}세`);
  }
  for (const [y, seats] of Object.entries(X.seatLog || {})) {
    const byName = {};
    for (const [fid, s] of Object.entries(seats)) if (s && s.pid) (byName[s.pid] = byName[s.pid] || []).push(fid);
    for (const [pid, l] of Object.entries(byName)) if (l.length > 1 && !V2.SEAT_SHARE_OK(pid, l)) fail('G2b', seed, `${y} ${pid}가 ${l.join(', ')}의 수장`);
  }
  const passive = !X.broken.length;
  // 천산이 무너진 뒤의 세상은 새 연표를 따른다(v2/data/fall.js). 자리와 죽음은 고수가 사라지고 문파가 꺾이는 데 따라 달라지므로 문서의 해와 견주지 않고, 까닭이 적혔는지와 사건이 제 때 안에 났는지만 본다. 승계와 갈래는 check_fall.cjs가 본다
  const FA = LIFE.FALL, FY = FA && FA.on(X) ? X.firedSet.tianshan_raid : null;
  // 또래가 앉는 자리와 또래가 하는 일은 그 사람이 살아 있어야 난다(v2/data/turning.js). 조건이 안 맞아 빠진 것은 실패가 아니다. 조건이 맞는데 빠지면 실패다
  const peerDead = (id, y) => { const q = X.people[id]; return !q || (q.diedY != null && q.diedY <= y) || !!q.turned; }, peerGone = (name, y) => { const q = V2.PEERS.find(p => p.name === name); return !!q && peerDead(q.id, y); };
  const excused = b => { const n = b.need || {}; return (n.peer || []).some(id => peerDead(id, b.y)) || /경지 모자람$/.test((X.skipped[b.id] || {}).why || '') || (n.mark || []).some(k => !X.mark || X.mark[k] == null) || (n.nomark || []).some(k => X.mark && X.mark[k] != null) || (n.unless || []).some(id => X.firedSet[id] != null) || (n.after || []).some(id => { const a = V2.W.BIG.find(x => x.id === id); return X.firedSet[id] == null && a && excused(a); }); };
  // 전쟁에서 몸을 못 쓰게 다쳐 화경에 오르지 못한 후계는 앉지 못하고 앞사람이 자리를 지킨다(v2/engine/v2.js seatFor)
  const maimed = (name, y, fid) => (X.held || {})[y + fid] === name;
  if (passive) {
    for (const [y, want] of Object.entries(V2.SEAT_CHECK)) {
      const got = (X.seatLog || {})[y]; if (!got || FY != null && +y > FY) continue;
      for (const [fid, name] of Object.entries(want)) { const s = got[fid]; if ((!s || s.name !== name) && !peerGone(name, +y) && !maimed(name, y, fid) && !/경지 모자람$/.test((X.skipped[fid + '_head'] || {}).why || '')) fail('G2c', seed, `${y} ${fid}: 문서 ${name}, 실제 ${s ? s.name : '없음'}`); }
    }
    // 1차 무림대전에 매인 죽음은 문서의 해가 아니라 그 사건을 따라간다(docs/rules/world.md의 표). 늙어 죽는 해는 문서 그대로다
    for (const p of PEOPLE) { const q = X.people[p.id]; if (!q || p.died == null) continue;
      if (p.tie && LIFE.FRONT.CHAIN.has(p.tie)) { const e = V2.W.BIG.find(b => b.id === p.tie), f = X.firedSet[p.tie];
        if (f == null) { if (q.diedY != null && q.diedY < p.died) fail('G2d', seed, `${p.name}: ${p.tie}가 나지 않았는데 ${q.diedY}년에 먼저 죽었다`); }
        else { const want = p.died - (e.y0 || e.y) + f; if (q.diedY != null ? q.diedY !== want : want < P.year) fail('G2d', seed, `${p.name}: ${p.tie}(${f}년)를 따르면 ${want}, 실제 ${q.diedY}`); }
        continue; }
      if (FY != null && q.diedY != null && q.diedY > FY && q.diedY < p.died) { if (!q.cause) fail('G2d', seed, `${p.name}: 문서 ${p.died}, 실제 ${q.diedY}, 까닭 없음`); continue; }
      if (q.diedY != null && q.diedY !== p.died && q.diedY <= P.year) fail('G2d', seed, `${p.name}: 문서 ${p.died}, 실제 ${q.diedY}`); if (q.diedY == null && p.died < P.year) fail('G2d', seed, `${p.name}: ${p.died}년에 죽지 않았다`); }
  }

  // ---- G3 스토리 ----
  const fired = X.fired; // [{id, y}]
  if (passive) {
    const byId = {}; for (const f of fired) byId[f.id] = f.y;
    // 1차 무림대전에 매인 사건은 조건이 차야 난다. 늦거나 빠졌으면 까닭이 기록에 있어야 한다. 그 밖의 사건은 문서의 해 그대로다
    const gate = ((X.fr || {}).gate) || {}, held = id => { const e = V2.W.BIG.find(b => b.id === id); return !!e && LIFE.FRONT.CHAIN.has(id) && ((gate[id] || {}).n > 0 || [].concat((e.need || {}).after || []).some(held)); };
    // 첫 대전이 다르게 끝나 앞 사건이 없으면 뒤 시대의 사건도 나지 않는다. 뿌리까지 거슬러 까닭이 있는지 본다
    const cut = id => { const e = V2.W.BIG.find(b => b.id === id); return !!e && !!(X.skipped[id] || {}).why && (LIFE.FRONT.CHAIN.has(id) || ((e.need || {}).after || []).some(a => X.firedSet[a] == null && cut(a))); };
    for (const b of V2.W.BIG) {
      if (b.y > P.year || b.y < 1490) continue;
      if (b.only === 'fall' && FY == null) { if (byId[b.id] != null) fail('G3a', seed, `천산이 서 있는데 남: ${b.id}`); continue; }
      if (LIFE.FRONT.CHAIN.has(b.id)) { const y = byId[b.id];
        if (y == null) { if (!(X.skipped[b.id] || {}).why && P.year > b.y + 12) fail('G3a', seed, `까닭 없이 빠짐: ${b.y} ${b.id}`); }
        else if (y < b.y) fail('G3a', seed, `앞당겨짐: ${b.id} 문서 ${b.y}, 실제 ${y}`);
        else if (y > b.y && !held(b.id)) fail('G3a', seed, `까닭 없이 밀림: ${b.id} 문서 ${b.y}, 실제 ${y}`);
        continue; }
      if (FY != null && b.y > FY) { const y = byId[b.id], f = b.fall || b; if (y != null ? y < f.y || !b.late && y > (f.till || f.y) : !(X.skipped[b.id] || {}).why && P.year > Math.max(b.y, f.till || f.y) && FA.shape(X, b, true) && FA.shape(X, b)) fail('G3a', seed, `새 연표: ${b.id} ${f.y}~${f.till || f.y}, 실제 ${y == null ? '까닭 없이 빠짐' : y}`); continue; }
      if (byId[b.id] == null && (cut(b.id) || excused(b))) continue;
      if (byId[b.id] == null) fail('G3a', seed, `빠짐: ${b.y} ${b.id} (${(X.skipped[b.id] || {}).why || '까닭 없음'})`);
      else if (byId[b.id] < b.y || byId[b.id] > (b.till || b.y)) fail('G3a', seed, `해 다름: ${b.id} 문서 ${b.y}, 실제 ${byId[b.id]}`);
    }
    for (let i = 1; i < fired.length; i++) if (fired[i].y < fired[i - 1].y) fail('G3a', seed, `순서: ${fired[i - 1].id} 뒤에 ${fired[i].id}`);
  }
  // 천산이 무너진 뒤에는 맹의 밤부터, 혁천기를 일찍 끝내 맹의 밤이 오지 않은 세상에서는 교가 끝난 해부터 멸문이 맞다(docs/design/world/murim-fall.md 「일찍 끝내는 길」)
  const FELL = X.firedSet.night_out ?? ((X.fa || {}).end === 'headless' ? X.firedSet.fall_out : null);
  for (const fid of V2.NO_FALL) for (const [y, st] of Object.entries(X.stateLog || {})) if (st[fid] === '멸문' && !(FY != null && FELL != null && +y >= FELL)) fail('G3b', seed, `${y} ${fid} 멸문`);
  { const g = ['p_jin_muryang', 'p_dokgo_mu', 'p_hyeok_mujin'].map(id => X.people[id] || {}); const mutual = g.filter(x => x.cause === 'mutual'); if (mutual.length && (mutual.length !== 3 || new Set(g.map(x => x.diedY)).size !== 1)) fail('G3c', seed, `삼신 ${g.map(x => (x.name || '') + ':' + x.diedY + ':' + x.cause).join(' / ')}`); }
  const firedY = {}; for (const f of fired) firedY[f.id] = f.y;
  for (const h of P.v2.heard) if (firedY[h.id] == null || h.y < firedY[h.id]) fail('G3d', seed, `${h.y}년에 ${h.id}를 들었는데 사건은 ${firedY[h.id] ?? '없음'}`);
  for (const f of fired) if (f.condFail) fail('G3e', seed, `${f.y} ${f.id}: ${f.condFail}`);

  // ---- G4 메인스트림 ----
  if (P.age >= 35) bump('G4a', P.v2.heard.length > 5);
  if (['정', '사', '마'].includes(V2.STARTS[P.v2.start].side) && P.year >= 1515 && P.v2.memberAt1520 && P.v2.memberAt1527 === P.v2.memberAt1520) { const ok = P.v2.orders.some(o => !o.invite); bump('G4b', ok); if (!ok) fail('G4b', seed, `${P.v2.start} ${P.v2.memberAt1520} 나이${P.age} 명 ${P.v2.orders.length}(초빙 ${P.v2.orders.filter(o => o.invite).length}) 들은 것 ${P.v2.heard.map(h => h.id + ':' + h.how).join(',')}`); } // 사문에 든 채 1527년까지(문서 G4b)

  // ---- G5 끼어들기 ----
  const months = Object.values(asks); for (const n of months) bump('G5a', n <= 3);
  bump('G5b', !(P.v2.clash || 0));
}

const starts = V2.START_IDS;
const t0 = Date.now(), SPLIT = ONE == null && N >= 12 && !process.env.GATE_PART;
if (!SPLIT) for (let i = PART - 1; i < (ONE != null ? 1 : N); i += OF) {
  const seed = ONE != null ? ONE : 9100 + i * 7919, start = ONE != null ? (args.includes('--start') ? args[args.indexOf('--start') + 1] : starts[((ONE - 9100) / 7919 | 0) % starts.length] || starts[0]) : starts[i % starts.length];
  let res;
  try { res = runLife(seed, start); } catch (e) { fail('G0', seed, `${start} 생이 멈췄다: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); continue; }
  checkLife(res.P, res.asks);
  const k = res.P.causeKind || '?'; notes.cause = notes.cause || {}; notes.cause[k] = (notes.cause[k] || 0) + 1;
  (notes.age = notes.age || []).push(res.P.age);
}

const RATIO = { G1d: [0.95, '이상'], G4a: [0.8, '이상'], G4b: [0.5, '이상'], G5a: [0.97, '이상'], G5b: [0.9, '이상'] };
const ZERO = ['G0', 'G1a', 'G1b', 'G1c', 'G1e', 'G2a', 'G2b', 'G2c', 'G2d', 'G3a', 'G3b', 'G3c', 'G3d', 'G3e'];
if (process.env.GATE_PART) { require('node:fs').writeSync(1, '\n@@' + JSON.stringify({ fails, RES, notes })); process.exit(0); }
(async () => {
if (SPLIT) { const slots = require('../lib/slots.js'), n = slots.CAP;
  const outs = await Promise.all(Array.from({ length: n }, (_, k) => slots.run(__filename, args, { env: { GATE_PART: `${k + 1}/${n}` } }).then(({ err, so, se }) => { if (err) throw new Error(String(se || err).slice(0, 600)); return JSON.parse(so.split('\n@@').pop()); })));
  for (const o of outs) { for (const k in o.fails) (fails[k] = fails[k] || []).push(...o.fails[k]); for (const k in o.RES) { const r = RES[k] = RES[k] || { n: 0, ok: 0 }; r.n += o.RES[k].n; r.ok += o.RES[k].ok; } (notes.age = notes.age || []).push(...o.notes.age || []); notes.cause = notes.cause || {}; for (const k in o.notes.cause) notes.cause[k] = (notes.cause[k] || 0) + o.notes.cause[k]; } }
let bad = 0;
console.log(`ver 2 게이트: ${ONE != null ? '시드 ' + ONE : N + '생'} (${((Date.now() - t0) / 1000).toFixed(1)}초)`);
for (const g of ZERO) { const l = fails[g] || []; if (l.length) bad++; console.log(`${l.length ? '실패' : '통과'} ${g} ${l.length}건`); if (SHOW || l.length) for (const x of l.slice(0, SHOW ? 30 : 3)) console.log('   ', x); }
for (const [g, [th]] of Object.entries(RATIO)) { if (SHOW && fails[g]) for (const x of fails[g].slice(0, 30)) console.log('   ', g, x); const r = RES[g]; if (!r || !r.n) { console.log(`없음 ${g} (대상 없음)`); continue; } const v = r.ok / r.n; const ok = v >= th; if (!ok) bad++; console.log(`${ok ? '통과' : '실패'} ${g} ${(100 * v).toFixed(1)}% (기준 ${th * 100}% 이상, ${r.n}건)`); }
const ages = notes.age || []; if (ages.length) console.log(`참고: 여덟 살 전에 끝난 생 ${ages.filter(a => a < 8).length}, 서른 전 ${ages.filter(a => a < 30).length}/${ages.length}`);
if (ages.length) console.log(`참고: 죽은 나이 중앙 ${ages.slice().sort((a, b) => a - b)[ages.length >> 1]}, 까닭 ${Object.entries(notes.cause).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => k + ' ' + v).join(', ')}`);
process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
