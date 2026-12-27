// 사건 정리 대장과 새 장면 검사. node tools/checks/check_evledger.cjs <묶음> [장면 id: 그 장면의 글을 보인다] [--seconds 60] [--part 1/2: 장면을 나눠 나란히 돌린다] [--job military: 그 생업 장면만] [--only 장면,장면: 그 장면만, 늦은 나이까지 살려서]
// 1) 묶음의 모든 사건을 대장에 적었는가, 합친 곳이 있는가, 뺀 사건을 다른 코드가 부르는가
// 생업 장면(ACTS[id].trade·home·marks, data/evl/tradea.js의 K.act)은 그 생업과 단, 표시, 도제와 자식을 잠깐 입혀서 돌리고 벗긴다
// 2) 묶음의 새 장면을 실제로 산 사람에게 억지로 띄워 끝까지 가 본다: 멈춤, 빈칸, 숫자, 선택지 수, 괄호, 고르기 전의 내 말, 한 번도 못 뜨는 장면
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global; const read = f => fs.readFileSync(path.join(root, f), 'utf8'), files = [...read('v2/index.html').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => /^(data|engine|v2\/data|v2\/engine)\//.test(f));
for (const f of files) vm.runInThisContext(read(f), { filename: f });
LIFE.init();
const a = process.argv.slice(2), sec = a.includes('--seconds') ? +a[a.indexOf('--seconds') + 1] : 60, [b, show] = a.filter((x, i) => !/^--/.test(x) && !/^--(seconds|part|job|only)$/.test(a[i - 1] || '')), bad = new Set(), plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/[⁠]/g, '').replace(/\s+/g, ' ').trim();
const rows = read(`docs/ev-ledger/${b}.tsv`).trim().split('\n').slice(1).map(l => l.split('\t')), L = EV_LEDGER, KIND = ['새로', '합침', '뺌', '둠'], n = {}, todo = [], cuts = [], mine = new Set();
for (const [id, t] of rows) { const e = L[id]; if (!e) { todo.push(`${id} ${t}`); continue; } n[e[0]] = (n[e[0]] || 0) + 1;
  if (!KIND.includes(e[0])) bad.add(`${id}: 모르는 처리 「${e[0]}」`);
  if (e[0] === '새로') { if (!ACTS[id]) bad.add(`${id}: 새로 썼다는데 장면이 없다`); mine.add(id); }
  if (e[0] === '합침') { const k = LIFE.EVL.key(id); if (!ACTS[k]) bad.add(`${id}: 합친 곳 ${e[1]}에 새 장면이 없다`); mine.add(k); }
  if (e[0] === '뺌') { cuts.push(id); if (!e[1] || e[1].length < 6) bad.add(`${id}: 뺀 까닭이 없다`); }
  if (e[0] === '둠' && (!e[1] || e[1].length < 6)) bad.add(`${id}: 둔 까닭이 없다`); }
const code = files.filter(f => /engine\//.test(f) && !/evledger/.test(f)).map(f => [f, read(f)]);
for (const id of cuts) for (const [f, s] of code) if (new RegExp(`['"\`]${id}['"\`]`).test(s)) console.log(`  볼 것: 뺀 ${id}을(를) ${f}가 이름으로 부른다`);
console.log(`${b}: 전체 ${rows.length}, ${KIND.map(k => `${k} ${n[k] || 0}`).join(', ')}, 아직 ${todo.length}`); if (todo.length) console.log('  아직:', todo.slice(0, 12).join(', '));
const runs = {}, want = []; for (const id of mine) if (ACTS[id]) for (const h of ACTS[id].happen) { runs[id + '/' + h.id] = 0; want.push([id, h]); }
const optOf = k => a.includes(k) ? a[a.indexOf(k) + 1] : null, [pi, pn] = (optOf('--part') || '1/1').split('/').map(Number), job = optOf('--job'), only = optOf('--only') && optOf('--only').split(',');
if (pn > 1 || job || only) { const keep = want.filter(([id, h], i) => (!only || only.includes(id + '/' + h.id) || only.includes(id)) && (!job || (ACTS[id].trade || ACTS[id].home) === job) && i % pn === pi - 1); want.length = 0; want.push(...keep); for (const k of Object.keys(runs)) if (!want.some(([id, h]) => id + '/' + h.id === k)) delete runs[k]; }
const from = {}; for (const [id] of rows) { const k = LIFE.EVL.key(id); if (mine.has(k)) (from[k] = from[k] || []).push(id); }
const tpl = new Map(LIFE.TPL.map(t => [t.id, t])), t0 = Date.now(), late = () => Date.now() - t0 > sec * 1000; let total = 0;
const text = (at, s, ui) => { if (/\{[a-zA-Z]+(\|[^}]*)?\}|[{}|]|undefined|NaN|\[object/.test(s)) bad.add(`${at}: 빈칸 ${s.slice(0, 90)}`); if (ui && /\d/.test(s)) bad.add(`${at}: 숫자 ${s.slice(0, 70)}`); };
const KEEP = ['career', 'rung', 'biz', 'fame', 'infamy', 'wealth', 'member', 'captivity', 'jail', 'plan'];
function dress(P, D, h, t) { // 생업 옷을 입히고, 벗기는 함수를 돌려준다
  if (!D.trade && !D.home) return () => {};
  const old = KEEP.map(k => P[k]), fl = Object.assign({}, P.flags), sk = Object.assign({}, P.skill), bonds = P.bonds.slice(), job = D.trade || D.home, pick = l => l[Math.floor(P.R() * l.length)], n = (t && t.need) || {};
  if (D.home) P.flags.homeCareer = job;
  else {
    const top = LIFE.careerDef(job).lad.length - 1, r = h.rung || [n.rung || 0, top]; P.member = null; P.career = job; P.rung = n.to ? n.to - 1 : r[0] + Math.floor(P.R() * (Math.min(top, r[1]) - r[0] + 1)); P.skill[job] = 100 + P.rung * 170; P.biz = P.rung >= 2 ? 1 + Math.floor(P.R() * 2) : 0; P.wealth = pick([4, 60, 900]); P.fame = pick([P.fame, 300, 6000, 60000]); P.infamy = pick([0, 0, 300, 6000]);
    P.flags.homeCareer = pick([job, null]); for (const m of D.marks || []) if (P.R() < 0.7) P.flags[m] = { y: P.year - 2 }; else delete P.flags[m];
    if (P.age >= 30 && P.R() < 0.6) { const b = LIFE._in.makeNpc(P, '도제', [-9, -9]); b.age = 17; LIFE._in.meet(P, b, '도제'); b.trade = job; if (!b.rels.includes('도제')) b.rels.push('도제'); }
    if (P.age >= 38 && P.R() < 0.6) { const b = LIFE._in.makeNpc(P, '자식', [-9, -9]); b.age = 16; LIFE._in.meet(P, b); b.rels = ['자식']; }
    if (P.R() < 0.5) { const b = LIFE._in.makeNpc(P, '사부', [-9, -9]); b.age = P.age + 28; LIFE._in.meet(P, b); b.rels = ['사부']; b.trade = job; }
  }
  return () => { KEEP.forEach((k, i) => { P[k] = old[i]; }); for (const k of Object.keys(P.flags)) if (!(k in fl)) delete P.flags[k]; Object.assign(P.flags, fl); P.skill = sk; P.bonds = bonds; P.followUps = (P.followUps || []).filter(f => !ACTS[LIFE.EVL.key(f.id)] || !ACTS[LIFE.EVL.key(f.id)].trade); };
}
function one(P, id, h) { const D = ACTS[id], l = from[id] || [id]; if (D.home ? P.age < 10 || P.age > 14 : D.trade && (P.age < 15 || P.captivity || P.jail)) return; const own = (h.from || []).filter(x => l.includes(x)), src = (own.length ? own : l)[Math.floor(P.R() * (own.length || l.length))], off0 = dress(P, D, h, tpl.get(src)), un = h.probe ? h.probe(P) : null, off = () => { if (un) un(); off0(); }; /* probe: 드문 처지(높은 경지, 앞일의 뒤)를 잠깐 입힌다 */ P._actForce = h.id; try { play(P, id, h, src); } finally { P._actForce = null; off(); } }
function play(P, id, h, src) {
  const t = LIFE.EVL.to(tpl.get(src) || { id, n: h.title || id, ch: [] }), at = `${id}/${h.id}`, D = ACTS[id];
  const mem = P.actMem; let undo = null; P.actMem = {}; // 어린 날의 기억이 있어야 뜨는 장면은 h.trial이 시험용 과거를 놓는다
  try { const c = D.ctx(P, t); if (!c) return; undo = h.trial ? h.trial(P) : null; c.P = P; c.me = c.me || LIFE.ACT.me(P); c.mem = []; c.last = null; c.picks = []; c.acc = {}; c.label = c.label || {}; c.lastOf = () => null; if (!(h.w(c) > 0)) { P.actMem = mem; if (undo) undo(); return; } } catch (e) { bad.add(`${at}: 조건 ${e.message}`); P.actMem = mem; if (undo) undo(); return; }
  const say = show === h.id || show === id || (show === 'all' && !runs[at]);
  try { const g = LIFE.ACT.run(P, t, P.month || 3); let r = g.next(), k = 0, first = true; runs[at]++; total++;
    while (!r.done && k++ < 120) { const v = r.value, os = (v && v.options || []).map(o => plain(Array.isArray(o) ? o[0] : o && (o.t || o.n) || o));
      if (v && v.ask && v.stake) { const s = plain(v.text); text(at, s, true); os.forEach(o => { text(at, o, true); if (/^\(/.test(o)) bad.add(`${at}: 선택지 앞의 괄호 「${o}」`); if (/^(받아들인다|거절한다|사양한다|승낙한다|수락한다)$/.test(o)) bad.add(`${at}: 빈 선택지 「${o}」`); }); if (os.length > 4) bad.add(`${at}: 선택지 ${os.length}개`);
        if (first && /(^|[^가-힣])내가 (물었다|말했다|답했다|대답했다|되물었다)|(^|[.”"] )나: /.test(s)) bad.add(`${at}: 고르기 전에 내가 말한다`); first = false; }
      const i = os.length ? Math.floor(P.R() * os.length) : 0; if (say && v && v.ask) console.log(`\n[${P.age}] ■ ${plain(v.ask)}\n  ${plain(v.text)}\n${os.map((o, j) => `   ${j === i ? '▶' : '·'} ${o}`).join('\n')}`); r = g.next(v && v.options ? i : null); }
    if (k >= 120) bad.add(`${at}: 끝나지 않는다`);
    const ls = (P.log || []).slice(-1).flatMap(c => c.lines || []).map(l => plain(l.t)); ls.slice(-8).forEach(s => text(at, s)); if (say) console.log('   = ' + ls.slice(-3).join('\n     '));
  } catch (e) { bad.add(`${at}: ${e.stack.split('\n').slice(0, 3).join(' ')}`); } finally { P.actMem = mem; if (undo) undo(); }
}
for (let i = 0; i < 400 && want.length && !late() && want.some(([id, h]) => runs[id + '/' + h.id] < 3); i++) {
  const P = V2.create({ seed: 4000 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0, y = P.age, end = only || Date.now() - t0 > sec * 400 ? 90 : 14 + (i * 13) % 60;
  while (!r.done && P.alive && P.age < end && k++ < 20000 && !late()) { if (P.age !== y) { y = P.age; if (!P.alive) break; for (const [id, h] of want) if (runs[id + '/' + h.id] < 3 && P.alive && P.R() < 0.5) one(P, id, h); }
    if (!P.alive) break; const o = r.value && r.value.options; r = g.next(o ? LIFE.autoPick(P, o, P.R) : null); } }
const none = Object.keys(runs).filter(k => !runs[k]); if (none.length) console.log(`  실제 생에서 자리를 못 찾은 장면 ${none.length}: ${none.slice(0, 20).join(', ')}`);
console.log(`장면 ${want.length}편, ${total}번 돌림, 걸린 것 ${bad.size}`); for (const x of bad) console.log(' ', x);
process.exitCode = bad.size || todo.length || none.length ? 1 : 0;
