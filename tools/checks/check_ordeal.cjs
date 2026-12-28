// 인물이 겪는 일(v2/engine/world/ordeal.js): 선 자리마다 장면이 열리는지, 갈래마다 끝까지 도는지, 끼지 않은 생에는 소식이 오는지. node tools/checks/check_ordeal.cjs
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init();
const bad = [], ID = '당설', O = LIFE.ORD, LV = LIFE.LEV;
// 1516년까지 자동으로 살린 뒤 소속과 땅을 바꿔 자리를 만든다
function live(seed, start) { for (let t = 0; t < 8; t++) { const P = V2.create({ seed: seed + t * 997, start, sex: seed % 2 ? 'f' : 'm' }); P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && P.year < 1515 && k++ < 60000) { const o = r.value && r.value.options; r = g.next(o ? LIFE.autoPick(P, o, P.R) : null); } if (P.alive && !r.done) return P; } throw Error('살아 있는 사람을 만들지 못했다'); }
const pool = [0, 1, 2].map(v => live(31 + v * 7, V2.START_IDS[v * 4 % V2.START_IDS.length]));
const KEYS = ['bonds', 'hooks', 'member', 'v2', 'place', 'chain', 'alive', 'hurt', 'realm', 'flags', 'world', 'jail', 'captivity', 'closed', 'age', 'year', 'month', 'force', 'auto', 'spouse', 'wounds', 'card', 'fame', 'infamy', 'align', 'merit', 'wealth', 'hp', 'statuses'];
const SEATS = { 안: 'tang', 편: 'wudang', 적: 'heishui', 도적: 'river', 강가: null };
function reset(P, fid) {
  Object.assign(P, { auto: false, alive: true, hurt: 0, wounds: [], realm: Math.max(2, P.realm || 0), member: fid ? { fid, rank: 1, gen: 3, since: 1510 } : null, place: 'wuchang', region: '호북', chain: null, jail: null, captivity: null, closed: false, year: 1516, month: 5, force: null, plan: '수련', hooks: [] });
  P.age = Math.max(16, P.age); P.flags.ronin = false; P.v2.ord = null; P.v2.queue = []; P.bonds = P.bonds.filter(b => b.v2id !== ID); P.card = { year: 1516, lines: [] };
  if (P.v2.lv) { P.v2.lv.done = {}; P.v2.lv.flag = {}; P.v2.lv.yr = {}; P.v2.lv.met = {}; } const X = P.world.v2; Object.assign(X.firedSet, { war1: 1512, sado_war: 1515, yangtze_front: 1515 }); delete X.firedSet.sado_truce; Object.assign(X.people[ID], { diedY: null }); LIFE._curP = P;
}
const lines = P => P.card.lines.map(l => l.t || '').join('\n');
let runs = 0; const ends = {}, seen = new Set();
function drive(P, g, script) { let r = g.next(), k = 0, at = 0; while (!r.done && k++ < 500) { const q = r.value, os = q && (q.talk ? q.talk.opts : q.options); let a = null; if (os && os.length) { a = (script[at] == null ? 0 : script[at]) % os.length; script.n = Math.max(script.n || 0, at + 1); (script.w = script.w || [])[at] = os.length; at++; } r = g.next(a); } if (!r.done) bad.push('끝나지 않는다'); runs++; }
for (const [seat, fid] of Object.entries(SEATS)) for (let v = 0; v < 90; v++) {
  const P = pool[v % 3]; reset(P, fid); if (seat === '강가') P.v2.start = P.v2.start0 || P.v2.start;
  const s = O.seat(P); if (s !== seat) { bad.push(`${seat}: 자리가 ${s}로 잡힌다`); break; }
  O.year(P); const q = P.v2.queue.find(q => q.ev === 'galdae'); if (!q) { bad.push(`${seat}: 장면이 놓이지 않는다`); break; }
  let z = v; const script = Array.from({ length: 12 }, (_, k) => { const a = Math.floor(z / 4 ** k) % 4; return k < 4 ? a : (v * 7 + k) % 3; });
  try { drive(P, LV.scene(P, q, 6), script); } catch (x) { bad.push(`${seat}: ${x.stack.slice(0, 300)}`); break; }
  if (!P.alive) { ends[seat + ' 내가 죽음'] = (ends[seat + ' 내가 죽음'] || 0) + 1; continue; }
  const F = Object.keys((P.v2.lv.flag || {})[ID] || {}).filter(k => k.startsWith('galdae_') && !['galdae_master', 'galdae_out'].includes(k)).join('+'); ends[`${seat} ${F}`] = (ends[`${seat} ${F}`] || 0) + 1; seen.add(F);
  if (!((P.v2.lv.flag || {})[ID] || {}).galdae_out) bad.push(`${seat}: 맺음 표시가 없다`);
  P.v2.queue = P.v2.queue.filter(x => x.ev !== 'galdae'); O.month(P, 7); // 뒷일
  if (O.held(P)) { const h = P.v2.queue.find(x => x.ev === 'galdae_ransom'); if (!h) { bad.push('납치 뒤에 당가가 오지 않는다'); break; } P.v2.queue = []; try { drive(P, LV.scene(P, h, 9), Array.from({ length: 12 }, (_, k) => (Math.floor(v / 3) + k * v) % 4)); } catch (x) { bad.push('몸값: ' + x.stack.slice(0, 300)); break; } const G2 = P.v2.lv.flag[ID]; if (P.alive && !G2.galdae_freed && !G2.galdae_killed) bad.push('몸값: 맺음 표시가 없다'); const e2 = `몸값 ${G2.galdae_killed ? '죽음' : G2.galdae_cut ? '싸움 끝에 놓침' : '풀려남'}`; ends[e2] = (ends[e2] || 0) + 1; O.month(P, 10); }
  const n = P.bonds.find(b => b.v2id === ID), killed = !!P.v2.lv.flag[ID].galdae_killed; if (P.alive && killed !== (n && n.alive === false)) bad.push(`${seat}: 죽음 표시와 생사가 다르다`);
  if (P.alive && killed && !P.hooks.some(h => h.n === n)) bad.push('죽였는데 당가의 뒷일이 없다');
  if (P.alive && !killed && /독을 풀던 의원이 없어진/.test(lines(P))) bad.push('살아 있는데 죽은 뒤의 소식이 온다');
}
// 몸값 장면의 갈래를 모두 걷는다. 넷째 길 끝에서는 싸움 뒤에 죽일 수도 있다
for (let v = 0; v < 48; v++) { const P = pool[v % 3]; reset(P, v % 2 ? 'river' : 'nokrim'); P.realm = 4; P.align = v < 24 ? 20 : -40; /* 훨씬 약한 상대는 묻지 않고 성향대로 살리거나 죽인다. 두 성향을 다 세운다 */ O.year(P); P.v2.queue = []; P.v2.ord = { y: 1516 }; const p = LV.PERSON[ID], n = LV.peer(ID) ? V2.meetPeer(P, p, '아는 사람') : V2.meetV2(P, p, '아는 사람'); n.age = 16; P.v2.lv.flag[ID] = { galdae_held: 1516, galdae_out: 1516 }; O.month(P, 7); const h = P.v2.queue.find(x => x.ev === 'galdae_ransom'); if (!h) { bad.push('몸값 장면이 놓이지 않는다'); break; } P.v2.queue = [];
  try { drive(P, LV.scene(P, h, 9), [Math.floor(v / 3) % 4, Math.floor(v / 12) % 2, 1, 1, 1, 1, 1, 1, 1, 1]); } catch (x) { bad.push('몸값: ' + x.stack.slice(0, 300)); break; } if (!P.alive) continue; const F = P.v2.lv.flag[ID], e2 = `몸값 ${F.galdae_killed ? '죽음' : F.galdae_cut ? '싸움 끝에 놓침' : '풀려남'}`; ends[e2] = (ends[e2] || 0) + 1; if (!F.galdae_freed && !F.galdae_killed) bad.push('몸값: 맺음 표시가 없다'); if (!!F.galdae_killed !== (n.alive === false)) bad.push('몸값: 죽음 표시와 생사가 다르다'); if (O.held(P) && !F.galdae_killed) bad.push('풀려났는데 붙잡힌 것으로 남는다'); }
if (!ends['몸값 죽음']) bad.push('몸값 장면에서 죽이는 끝이 나오지 않는다');
// 녹림에서 위소청을 상대한다: 목숨을 건 싸움, 무릎, 뒷날의 재대결
{ const id = '위소청', p = LV.PERSON[id], got = {}; for (let v = 0; v < 240; v++) { const P = pool[v % 3]; reset(P, 'nokrim'); P.realm = 5; P.year = 1512; P.align = Math.floor(v / 40) % 2 ? -40 : 20; P.age = 24; P.bonds = P.bonds.filter(b => b.v2id !== id); P.world.v2.people[id].diedY = null; const again = v >= 160; if (again) { const n = V2.meetV2(P, p, '아는 사람'); n.bond = -22; P.v2.lv = P.v2.lv || { done: {}, met: {}, flag: {}, yr: {}, log: [] }; P.v2.lv.flag[id] = { hill_kneel: 1512 }; P.year = 1515; if (!LV.ok(P, id, LEAD_EV[id].find(e => e.id === 'hill_again'), 'year', n)) { bad.push('재대결이 열리지 않는다'); break; } }
    const e = LEAD_EV[id].find(e => e.id === (again ? 'hill_again' : 'bandit')); try { drive(P, LV.play(P, id, e, 5), [v % 4, Math.floor(v / 4) % 4, Math.floor(v / 16) % 4, Math.floor(v / 64) % 4, v % 2, 1, 0, 1, 0, 1]); } catch (x) { bad.push('산채: ' + x.stack.slice(0, 300)); break; } if (!P.alive) continue; const F = P.v2.lv.flag[id] || {}, n = P.bonds.find(b => b.v2id === id), k = (again ? '재대결 ' : '산채 ') + (F.hill_killed ? '죽임' : F.hill_kept ? '붙잡아 둠' : F.hill_kneel && !again ? '무릎' : F.ransom ? '몸값' : F.hill_even ? '셈이 끝남' : '그 밖'); got[k] = (got[k] || 0) + 1; if (F.hill_killed && n.alive !== false) bad.push(`산채: 죽음 표시와 생사가 다르다 ${again} ${v} ${JSON.stringify(F)} ${n.alive} ${P.card.lines.slice(-6).map(l => l.t).join(' / ')}`); O.month(P, 6); if (F.hill_killed && !P.hooks.some(h => h.n === n)) bad.push('위소청을 죽였는데 화산의 뒷일이 없다'); }
  console.log(JSON.stringify(got)); for (const k of ['산채 죽임', '산채 무릎', '산채 붙잡아 둠', '산채 몸값', '재대결 죽임', '재대결 셈이 끝남']) if (!got[k]) bad.push('나오지 않은 끝: ' + k); }
// 끼지 않은 생: 갇혔다는 소식과 나왔다는 소식이 한 번씩, 차례로
{ const P = pool[0]; reset(P, 'shaolin'); P.place = 'dengfeng' in PLACES2 ? 'dengfeng' : 'luoyang'; P.chain = { id: 'war', v: { front: '동관 앞 들판' } }; if (O.seat(P)) bad.push('다른 전선에 있는데 자리가 있다'); O.year(P); if (P.v2.queue.length) bad.push('끼지 않은 생에 장면이 놓인다'); for (let m = 5; m <= 12; m++) O.month(P, m); const t = lines(P), a = t.indexOf('섬을 에워쌌다'), b = t.indexOf('살아 나왔다'); if (a < 0 || b < a || t.split('살아 나왔다').length !== 2) bad.push('소식이 차례대로 한 번씩 오지 않는다'); if (!P.v2.lv || !P.v2.lv.flag[ID].galdae_far) bad.push('뒷날 이야기의 표시가 없다'); console.log(t); }
// 이미 죽었으면 일어나지 않는다
{ const P = pool[1]; reset(P, 'tang'); P.world.v2.people[ID].diedY = 1514; O.year(P); if (P.v2.queue.length || P.v2.ord && P.v2.ord.y) bad.push('죽은 사람이 겪는다'); P.world.v2.people[ID].diedY = null; }
console.log(`장면 ${runs}번`, JSON.stringify(ends, null, 1));
for (const k of ['galdae_in', 'galdae_saved', 'galdae_left', 'galdae_let', 'galdae_held', 'galdae_killed', 'galdae_sold', 'galdae_boat']) if (![...seen].some(x => x.split('+').includes(k))) bad.push(`한 번도 나오지 않은 끝: ${k}`);
if (bad.length) { console.log('틀린 것 ' + bad.length + '\n  ' + [...new Set(bad)].slice(0, 30).join('\n  ')); process.exitCode = 1; } else console.log('검사 통과');
