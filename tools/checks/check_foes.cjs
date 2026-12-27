// 적으로 만난 주연: 붙잡기·무릎 꿇리기·죽이기 갈래가 모두 끝까지 도는지, 죽음 표시와 생사가 맞는지. node tools/checks/check_foes.cjs
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init();
const LV = LIFE.LEV, bad = new Set(), t0 = Date.now();
const make = seed => { for (let t = 0; t < 9; t++) { const P = V2.create({ seed: seed + t * 991, start: 'nokrim', sex: seed % 2 ? 'f' : 'm' }), g = (P.auto = true, LIFE.run(P)); let r = g.next(), k = 0; while (!r.done && P.year < 1514 && k++ < 60000) { const o = r.value && r.value.options; r = g.next(o ? LIFE.autoPick(P, o, P.R) : null); } if (P.alive && !r.done) return P; } throw Error('살아 있는 사람을 만들지 못했다'); };
const pool = [make(5), make(8)];
// 사람, 사건, 해, 소속, 앞서 있던 일, 꼭 나와야 하는 표시
const L = [['pr_dang_somi', 'taken', 1513, 'nokrim', {}, ['taken_ransom', 'taken_fled', 'taken_kneel', 'som_killed'], 1], ['pr_dang_somi', 'foe', 1520, 'nokrim', {}, ['foe_paid', 'foe_kneel', 'foe_held', 'som_killed']], ['pr_dang_somi', 'foe', 1518, 'heishui', { 당설: ['galdae_killed'] }, ['sis_told', 'foe_spared', 'som_killed']],
  ['pr_do_cheongha', 'foe', 1520, 'nokrim', {}, ['foe_kneel', 'foe_held']], ['pr_yeon_bihong', 'foe', 1520, 'nokrim', {}, ['foe_kneel', 'foe_held']], ['pr_wonji', 'block', 1520, 'nokrim', {}, ['block_moved']], ['pr_namgung_rin', 'foe', 1520, 'nokrim', {}, ['foe_kneel', 'foe_held']], ['pr_ma_cheolgu', 'foe', 1520, 'wudang', {}, ['foe_kneel']], ['pr_yayul_cho', 'hunt', 1520, null, {}, ['foe_kneel'], 0, '파문'], ['pr_yeom_sohwa', 'page', 1520, 'wudang', {}, ['foe_kneel', 'page_burnt']], ['pr_seol_harin', 'foe', 1520, 'nokrim', {}, ['foe_kneel', 'foe_held']], ['pr_gwak_eunseol', 'foe', 1520, 'nokrim', { pr_gwak_eunseol: ['snow_sword'] }, ['foe_book', 'foe_book_back']], ['pr_gwak_eunseol', 'foe', 1520, 'nokrim', {}, ['foe_held']], ['pr_gang_soeo', 'wonsu', 1520, 'nokrim', { pr_gang_soeo: ['met'] }, ['wonsu_push']]];
for (const [id, ev, y, fid, fl, want, fresh, ifs] of L) {
  const p = LV.PERSON[id], e = LEAD_EV[id].find(e => e.id === ev), got = {}, name = `${p.name} ${ev}${fl.당설 ? '(당설)' : ''}`; let opened = 0;
  for (let v = 0; v < 400 && !(v >= 60 && want.every(k => got[k])); v++) {
    const P = pool[v % 2]; Object.assign(P, { auto: false, alive: true, hurt: 0, wounds: [], realm: 6, member: fid ? { fid, rank: 1, gen: 3, since: 1508 } : null, place: 'wuchang', region: '호북', chain: null, jail: null, captivity: null, closed: false, year: y, age: y - 1490, month: 5, force: null, hooks: [], spouse: null });
    P.flags.ronin = false; P.v2.queue = []; P.v2.lv = { done: {}, met: {}, flag: {}, yr: {}, log: [] }; for (const [k, a] of Object.entries(fl)) P.v2.lv.flag[k] = Object.fromEntries(a.map(x => [x, y - 2])); P.world.v2.people[id] && (P.world.v2.people[id].diedY = null);
    P.bonds = P.bonds.filter(b => b.v2id !== id); let n = null; if (!fresh) { n = LV.peer(id) ? V2.meetPeer(P, p, '원수') : V2.meetV2(P, p, '원수'); Object.assign(n, { bond: -50, age: y - p.born, rels: ['원수'] }); }
    const kase = e.cases && ifs ? e.cases.find(k => k.if === ifs) : null; if (!ifs && LV.ok(P, id, e, 'year', n)) opened++; const run = kase ? Object.assign({}, e, kase, { cases: null, base: e }) : e;
    let z = v * 7 + 3, k = 0, r; const g = LV.play(P, id, run, 5);
    try { r = g.next(); while (!r.done && k++ < 400) { const q = r.value, os = q && (q.talk ? q.talk.opts : q.options); let a = null; if (os && os.length) { z = z + 0x6D2B79F5 | 0; let h = Math.imul(z ^ z >>> 15, 1 | z); h = h + Math.imul(h ^ h >>> 7, 61 | h) ^ h; a = ((h ^ h >>> 14) >>> 0) % os.length; } r = g.next(a); } } catch (x) { bad.add(`${name}: ${x.stack.slice(0, 260)}`); break; }
    if (!r.done) bad.add(`${name}: 끝나지 않는다`); if (!P.alive) continue;
    const F = P.v2.lv.flag[id] || {}; for (const k of Object.keys(F)) got[k] = (got[k] || 0) + 1;
    n = P.bonds.find(b => b.v2id === id); if (F.som_killed && n && n.alive !== false) bad.add(`${name}: 죽였는데 살아 있다`);
    if (F.som_killed) { P.v2.ord = null; LIFE.ORD.month(P, 6); if (!P.hooks.some(h => h.n === n)) bad.add(`${name}: 죽였는데 당가의 뒷일이 없다`); }
  }
  if (!ifs && !opened) bad.add(`${name}: 게임의 조건으로는 한 번도 열리지 않는다`); for (const k of want) if (!got[k]) bad.add(`${name}: 나오지 않은 끝 ${k}`);
  console.log(name, JSON.stringify(got));
}
console.log(((Date.now() - t0) / 1000).toFixed(0) + '초'); if (bad.size) { console.log('틀린 것\n  ' + [...bad].join('\n  ')); process.exitCode = 1; } else console.log('검사 통과');
