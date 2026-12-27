// 후진 양성과 도움 주고받기가 한 생에 몇 번 나오고 무엇을 바꾸는지 잰다(docs/design/systems/mentor.md).
// 실행: node tools/metrics/measure_mentor.cjs [출신마다 생 수=4] [시드 바탕=5100] [--jobs 나눌 수=8]   P.auto를 끄고 LIFE.autoPick으로 답한다(P.auto에서는 막힌 물음이 있다).
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..'), cp = require('node:child_process');
const opt = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; }, part = opt('--part', null);
const report = (rows, titles, gifts) => {
  const D = rows.filter(r => r.제자 > 0), avg = (l, q) => (l.reduce((a, r) => a + r[q], 0) / (l.length || 1)).toFixed(2);
  console.log(`생 ${rows.length}, 제자를 둔 생 ${D.length}`);
  for (const q of Object.keys(rows[0]).filter(q => q !== 'st')) console.log(`${q}\t전체 평균 ${avg(rows, q)}\t제자 둔 생 ${avg(D, q)}\t한 번이라도 있은 생 ${rows.filter(r => r[q] > 0).length}`);
  console.log('물음', JSON.stringify(titles)); console.log('선물 갈래', JSON.stringify(gifts)); };
if (part == null && !process.argv.includes('-v')) { // 나누어 동시에 돌린 뒤 합친다. 생의 씨앗은 나누지 않을 때와 같다
  const N = +opt('--jobs', 8), a = process.argv.slice(2).filter((x, i, l) => x !== '--jobs' && l[i - 1] !== '--jobs');
  Promise.all(Array.from({ length: N }, (_, i) => new Promise((ok, no) => cp.execFile(process.execPath, [__filename, ...(a.length ? a : ['4']), '--part', `${i}/${N}`], { maxBuffer: 1 << 26 }, (e, out, err) => e ? no(new Error(err || e.message)) : ok(JSON.parse(out.slice(out.lastIndexOf('\n@@') + 3)))))))
    .then(l => { const sum = k => l.reduce((o, x) => { for (const [q, v] of Object.entries(x[k])) o[q] = (o[q] || 0) + v; return o; }, {}); report(l.flatMap(x => x.rows).sort((x, y) => x.i - y.i).map(({ i, ...r }) => r), sum('titles'), sum('gifts')); }, e => { console.error(e.message); process.exitCode = 1; });
  return;
}
global.window = global;
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const per = +(process.argv[2] || 4), seed0 = +(process.argv[3] || 5100), verbose = process.argv.includes('-v'), GIVE = process.argv.includes('--give'); // --give: 두 해에 한 번 사람을 골라 가진 것을 준다
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
const YOUNG = ['제자', '사제', '사매'], has = (n, l) => (n.rels || []).some(r => l.includes(r));
const T = {}, add = (k, v = 1) => { T[k] = (T[k] || 0) + v; };
let cur = null, lives = 0, withDisc = 0, who = new Set();
{ const t0 = LIFE.GROW.teach; LIFE.GROW.teach = function (P, n, k) { const r = t0.apply(this, arguments); if (cur && has(n, YOUNG)) { cur.teach++; if (r) cur.up++; } return r; }; }
{ const p0 = LIFE.GROW.pill; LIFE.GROW.pill = function (P, n, g) { const r = p0.apply(this, arguments); if (cur) { cur.pill++; cur.pillWho.add(n.id); } return r; }; }
const TEACH_ASK = /^(제자의 첫 초식|제자의 하산|직전제자|후배의 막힌 초식)$|지도 비무|가르침을 청/, titles = {}, rows = [], ends = {};
const [pi, pn] = part ? part.split('/').map(Number) : [0, 1]; let idx = -1;
for (const st of V2.START_IDS) for (let j = 0; j < per; j++) {
  if (++idx % pn !== pi) continue; lives = idx;
  const P = V2.create({ seed: seed0 + lives * 7919, start: st }); P.auto = false; P.autoStyle = j % 5;
  cur = { teach: 0, up: 0, pill: 0, pillWho: new Set(), ask: 0, spar: 0, pillAsk: 0 };
  const g0 = Object.values(LIFE.BD.stats.gift).reduce((a, b) => a + b, 0), g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 300000) { const v = r.value; let a = null;
    if (GIVE && LIFE.GV && r.value && P.alive && P.age >= 16 && P.rpWant == null && P._gvTry !== P.year && P.year % 2 === 0) { P._gvTry = P.year; const l = P.bonds.filter(n => LIFE.RP.canVisit(P, n) && LIFE.GV.can(P, n)); if (l.length) P.rpWant = l[Math.floor(P.R() * l.length)].id; }
    if (v && v._mt === 'gv_pick') { titles['MT:gv_pick'] = (titles['MT:gv_pick'] || 0) + 1; const b = v.market.bag.filter(x => /^gv/.test(x.id)); r = g.next({ a: 'bag', id: b[Math.floor(P.R() * b.length)].id }); continue; }
    if (GIVE && v && v.ask === '찾아가기') { const i = (v.options || []).findIndex(o => /가진 것을 내준다/.test(o[0])); if (i >= 0) { r = g.next(i); continue; } }
    if (GIVE && v && v._mt === 'gv_give' && P.R() < 0.5) { const i = v.options.findIndex(o => /곁을 떠나지|내 편이 되어|밑으로 들어와/.test(o[0])); if (i >= 0) { titles['MT:gv_give'] = (titles['MT:gv_give'] || 0) + 1; r = g.next(i); continue; } }
    if (v && v.ask) { const t = plain(v.ask); if (TEACH_ASK.test(t)) { cur.ask++; titles[t] = (titles[t] || 0) + 1; } if (/간직한 영약/.test(t)) cur.pillAsk++;
      if (LIFE.MT && v._mt) { titles['MT:' + v._mt] = (titles['MT:' + v._mt] || 0) + 1; }
      if (!v.input) a = LIFE.autoPick(P, v.options || [], P.R); if (verbose && (v._mt || TEACH_ASK.test(t))) console.log(`${st} ${P.age}세 ${t} | ${plain(v.text)}\n   ${(v.options || []).map((o, i) => (i === a ? '▸' : '·') + plain(o[0])).join('  ')}`); }
    r = g.next(a); }
  lives++; const ds = P.bonds.filter(n => has(n, ['제자'])), sib = P.bonds.filter(n => has(n, ['사제', '사매'])); if (ds.length) withDisc++;
  const gift = Object.values(LIFE.BD.stats.gift).reduce((a, b) => a + b, 0) - g0, m = P.mt || {};
  const row = { st, age: P.age, 제자: ds.length, 사제: sib.length, 가르침물음: cur.ask, teach: cur.teach, 경지상승: cur.up, 약물음: cur.pillAsk, 약나눔: cur.pill, 약받은사람: cur.pillWho.size, 받은선물: gift, 회유: (P.gv || {}).give || 0, 내편: (P.gv || {}).join || 0, 거절당함: (P.gv || {}).refuse || 0, 준것의뒷일: ((P.gv || {}).use || 0) + ((P.gv || {}).lure || 0), 떠남: (P.gv || {}).leave || 0, 지도비무: (m.n && m.n.guide) || 0, 나눔: (m.n && m.n.give) || 0, 보살핌: (m.n && m.n.care) || 0, 돌아옴: (m.n && m.n.back) || 0 };
  rows.push(row); for (const [q, v] of Object.entries(row)) if (typeof v === 'number') add(q, v);
}
if (part) console.log('\n@@' + JSON.stringify({ rows: rows.map((r, i) => Object.assign({ i: pi + i * pn }, r)), titles, gifts: LIFE.BD.stats.gift })); else report(rows, titles, LIFE.BD.stats.gift);
