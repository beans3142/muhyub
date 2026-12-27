// 메인 줄기에 넣은 장면(v2/data/arcs_main.js) 점검
// node tools/checks/check_main_arcs.cjs            장면마다 모든 길을 성공·실패로 펴 본다(예외, 빈 글, 숫자, 물러설 길)
// node tools/checks/check_main_arcs.cjs 생 수 [씨앗]  실제 생을 돌려 저절로 뜨는 수를 센다. 뜰 수 있는 사람(그해 살아 있고 조건이 맞는 사람) 가운데 몇이 보았는지
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const ONE = /^main_/.test(process.argv[2] || '') ? process.argv[2] : null; // 장면 하나만 펴 보기(나누어 동시에 돌릴 때)
const IDS = V2.ARCS.filter(a => ONE ? a.id === ONE : /^main_/.test(a.id)).map(a => a.id), N = +process.argv[2] || 0, bad = [];
if (!N) {
  const FID = { main_flags: 'huashan', main_flags_after: 'huashan', main_pot: 'huashan', main_pot_after: 'huashan', main_thirty: 'heishui', main_split: 'sado' };
  const all = [...new Set(V2.ARCS.flatMap(a => /^main_/.test(a.id) ? [a.id, ...a.opts.flatMap(o => [o.fx, o.won, o.lost, o.ok, o.ng].filter(Boolean).flatMap(x => [].concat(x.flag || [])))] : []))];
  let ways = 0; const seen = {};
  for (const id of IDS) { const a = V2.ARC_BY_ID[id];
    if (!a.opts.some(o => o.must)) bad.push(id + ': 물러설 길 없음');
    const pre = { main_flags_after: 'mf_', main_pot_after: 'mp_', main_split: 'mt_' }[id];
    for (const fl of [null, ...all.filter(k => pre && k.startsWith(pre))]) for (const rank of [1, 5]) for (let t = 0; t < (pre ? 18 : 70); t++) {
      const P = V2.create({ seed: 100 + t, start: 'jeong' }), g0 = LIFE.run(P); g0.next();
      P.year = a.y[0]; P.age = 30; P.realm = 4; P.wealth = 400; P.member = { fid: FID[id], rank, kind: '문도', since: 1500 }; P.flags = {}; P.chain = null; P.jail = null; P.captivity = null; P.v2.af = {};
      for (const k of a.need || []) P.v2.af[k] = 1510; if (fl) P.v2.af[fl] = 1510;
      const X = P.world.v2; X.fired = V2_WORLD.BIG.filter(b => b.y <= P.year && !/_alt$/.test(b.id) && b.id !== a.before).map(b => ({ id: b.id, y: b.y, s: b.s })); X.firedSet = Object.fromEntries(X.fired.map(f => [f.id, f.y]));
      if (a.npc.keep) P.v2.keep = fl === 'mt_new' ? { [a.npc.keep]: Object.assign(LIFE._in.makeNpc(P, '막내', [-1, 0]), { alive: false }) } : { [a.npc.keep]: LIFE._in.makeNpc(P, '사람', [-1, 0]) };
      if (!V2.arcEligible(P, X, a)) { bad.push(`${id}: 조건이 맞는데 열리지 않음 ${fl}`); continue; }
      const n0 = P.log.flatMap(c => c.lines).length;
      try { const g = V2.arcScene(P, { id, y: P.year }, 7); let r = g.next(), k = 0;
        if (!r.value || !r.value.ask) { bad.push(id + ': 묻지 않음'); continue; }
        if (r.value.options.length > 6 || r.value.options.length < 4) bad.push(`${id}: 선택지 ${r.value.options.length}`);
        const w = r.value.options[t % r.value.options.length][0]; (seen[id] = seen[id] || {})[w] = ((seen[id][w]) || 0) + 1;
        r = g.next(t % r.value.options.length); while (!r.done && k++ < 300) r = g.next(LIFE.autoPick(P, r.value.options || [], P.R)); ways++;
        const out = P.log.flatMap(c => c.lines).slice(n0).map(l => String(l.t)).join('\n'); if (/undefined|NaN|\[object|\{[a-z]/.test(out)) bad.push(`${id}: 글 오류 ${w} ${out.match(/.{0,30}(undefined|NaN|\[object|\{[a-z]).{0,30}/)[0]}`);
      } catch (e) { bad.push(`${id}: ${e.stack.split('\n').slice(0, 2).join(' ')}`); } }
    for (const o of a.opts) if (!(seen[id] || {})[o.t]) bad.push(`${id}: 한 번도 못 고른 길 ${o.t}`);
    const src = a.opts.flatMap(o => [o.t, o.h, o.okT, o.ngT, o.wonT, o.lostT, typeof o.out === 'function' ? '' : o.out]).concat(a.title).flat().join(' '); if (/[0-9]/.test(src)) bad.push(id + ': 숫자');
  }
  console.log(`장면 ${IDS.length}, 펴 본 것 ${ways}`); for (const b of [...new Set(bad)]) console.log('실패 ' + b); console.log(bad.length ? `실패 ${new Set(bad).size}` : '통과'); process.exit(bad.length ? 1 : 0);
}
const S0 = +process.argv[3] || 1, hit = {}, can = {}, drop = {}, STARTS = ['jeong', 'shaolin', 'namgung', 'tang', 'sa', 'jeong', 'sa', 'il']; let err = 0, to16 = 0, to35 = 0;
const AY = V2.arcYear; V2.arcYear = function (P, X) { for (const id of IDS) if (V2.arcEligible(P, X, V2.ARC_BY_ID[id])) (can[id] = can[id] || new Set()).add(P); return AY.apply(this, arguments); };
for (let s = 0; s < N; s++) { const P = V2.create({ seed: (S0 + s) * 7919 + 13, start: STARTS[(S0 + s) % STARTS.length] }); P.auto = true;
  try { const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && k++ < 200000 && P.year <= 1537) r = g.next(r.value && r.value.options ? LIFE.autoPick(P, r.value.options, P.R) : 0); } catch (e) { err++; console.log('예외 ' + e.stack.split('\n').slice(0, 3).join(' ')); }
  if (P.year >= 1516) to16++; if (P.year >= 1535) to35++;
  for (const x of P.v2.arcLog || []) if (IDS.includes(x.id)) { (hit[x.id] = hit[x.id] || new Set()).add(P); console.log(`  ${x.id} ${x.y} ${x.t}`); }
  for (const x of P.v2.arcDrop || []) if (IDS.includes(x.id)) drop[x.id + ':' + x.why] = (drop[x.id + ':' + x.why] || 0) + 1; }
console.log(`생 ${N} · 1516년까지 ${to16} · 1535년까지 ${to35} · 예외 ${err}`); for (const id of IDS) console.log(`= ${id} 조건 맞은 생 ${(can[id] || new Set()).size} · 뜬 생 ${(hit[id] || new Set()).size}`); console.log('= 접힘', JSON.stringify(drop));
