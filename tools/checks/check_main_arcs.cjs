// 메인 줄기에 넣은 장면(v2/data/arcs_main.js) 점검
// node tools/checks/check_main_arcs.cjs            장면마다 모든 길을 성공·실패로 펴 본다(예외, 빈 글, 숫자, 물러설 길). 장면마다 따로 띄워 동시에 돌리고 모아서 알린다
// node tools/checks/check_main_arcs.cjs 1/3        장면을 셋으로 나눈 가운데 첫 묶음만(한 번에 1분 안팎). 2/3, 3/3까지 돌리면 전부다
// node tools/checks/check_main_arcs.cjs main_flags  장면 하나만 편다
// node tools/checks/check_main_arcs.cjs 생 수 [씨앗]  실제 생을 돌려 저절로 뜨는 수를 센다. 뜰 수 있는 사람(그해 살아 있고 조건이 맞는 사람) 가운데 몇이 보았는지
const PART = /^(\d+)\/(\d+)$/.exec(process.argv[2] || '');
if (!process.argv[2] || PART) { // 한 번에 다 펴면 몇 분이 걸린다. 장면마다 다른 프로세스로 나눈다
  const { spawn } = require('node:child_process'), src = require('node:fs').readdirSync(require('node:path').join(__dirname, '../../v2/data')).filter(f => /^arcs_main\d*\.js$/.test(f)).map(f => require('node:fs').readFileSync(require('node:path').join(__dirname, '../../v2/data', f), 'utf8')).join('\n');
  const ids = [...src.matchAll(/id: '(main_\w+)'/g)].map(m => m[1]).filter((id, i) => !PART || i % PART[2] === PART[1] - 1), left = ids.slice(), t0 = Date.now(); let ng = 0, live = 0;
  const go = () => { while (live < Math.max(2, require('node:os').cpus().length) && left.length) { const id = left.shift(), c = spawn(process.execPath, [__filename, id]); let o = ''; live++; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d);
    c.on('close', code => { live--; if (code) ng++; console.log(`[${id}] ${o.trim()}`); if (left.length) go(); else if (!live) { console.log(`장면 ${ids.length} · ${Math.round((Date.now() - t0) / 1000)}초 · ${ng ? `실패한 장면 ${ng}` : '모두 통과'}`); process.exit(ng ? 1 : 0); } }); } };
  go(); return;
}
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const ONE = /^main_/.test(process.argv[2] || '') ? process.argv[2] : null; // 장면 하나만 펴 보기(나누어 동시에 돌릴 때)
const IDS = V2.ARCS.filter(a => ONE ? a.id === ONE : /^main_/.test(a.id)).map(a => a.id), N = +process.argv[2] || 0, bad = [];
if (!N) {
  // 같은 씨앗의 태어난 사람은 한 번만 만들고 베껴 쓴다(태어나 세상이 굴러가는 데가 가장 오래 걸린다). 함수와 틀이 있는 객체는 그대로 가리킨다
  const BORN = [], born = seed => { const P = V2.create({ seed, start: 'jeong' }); LIFE.run(P).next(); return P; };
  const copy = root => { const m = new Map(), cp = o => { if (!o || typeof o !== 'object') return o; if (m.has(o)) return m.get(o); const pr = Object.getPrototypeOf(o); let c;
    if (Array.isArray(o)) { m.set(o, c = []); for (const k of Object.keys(o)) c[k] = cp(o[k]); return c; }
    if (o instanceof Map) { m.set(o, c = new Map()); for (const [k, v] of o) c.set(cp(k), cp(v)); return c; } if (o instanceof Set) { m.set(o, c = new Set()); for (const v of o) c.add(cp(v)); return c; }
    if (pr !== Object.prototype && pr !== null || Object.isFrozen(o)) return o; m.set(o, c = Object.create(pr)); for (const k of Object.keys(o)) { const d = Object.getOwnPropertyDescriptor(o, k); if (d.get || d.set) Object.defineProperty(c, k, d); else c[k] = cp(d.value); } return c; }; return cp(root); };
  const FID = { main_flags: 'huashan', main_flags_after: 'huashan', main_pot: 'huashan', main_pot_after: 'huashan', main_thirty: 'heishui', main_split: 'sado',
    main_grain: 'huashan', main_grain_after: 'huashan', main_gate: 'jinyiwei', main_tooth: 'demon', main_tooth_after: 'demon', main_council: 'heishui', main_creek: 'huashan' }, JOB = { main_grain: 'merchant', main_creek: 'doctor' };
  const all = [...new Set(V2.ARCS.flatMap(a => /^main_/.test(a.id) ? [a.id, ...a.opts.flatMap(o => [o.fx, o.won, o.lost, o.ok, o.ng].filter(Boolean).flatMap(x => [].concat(x.flag || [])))] : []))];
  let ways = 0, force = null; const seen = {}, IN = LIFE._in, CK = IN.check; IN.check = function () { const r = CK.apply(this, arguments); return force == null ? r : Object.assign({}, r, { ok: force }); }; // 판정 길은 고를 때마다 성공과 실패를 번갈아 낸다
  for (const id of IDS) { const a = V2.ARC_BY_ID[id];
    if (!a.opts.some(o => o.must)) bad.push(id + ': 물러설 길 없음');
    const pre = { main_flags_after: 'mf_', main_pot_after: 'mp_', main_split: 'mt_', main_grain_after: 'mr_', main_tooth_after: 'ms_', main_council: 'mt_' }[id];
    for (const fl of [null, ...all.filter(k => pre && k.startsWith(pre))]) for (const rank of [1, 5]) for (let t = 0; t < (pre ? 18 : 70); t++) {
      const P = copy(BORN[t] = BORN[t] || born(100 + t));
      P.year = a.y[0]; P.age = 30; P.realm = 4; P.wealth = 400; P.member = { fid: FID[id], rank, kind: '문도', since: 1500 }; P.flags = {}; P.career = JOB[id] || null; P.rung = 2; P.chain = null; P.jail = null; P.captivity = null; P.v2.af = {};
      for (const k of a.need || []) P.v2.af[k] = 1510; if (fl) P.v2.af[fl] = 1510;
      const X = P.world.v2; X.fired = V2_WORLD.BIG.filter(b => b.y <= P.year && !/_alt$/.test(b.id) && b.id !== a.before).map(b => ({ id: b.id, y: b.y, s: b.s })); X.firedSet = Object.fromEntries(X.fired.map(f => [f.id, f.y]));
      if (a.npc.keep) P.v2.keep = fl === 'mt_new' ? { [a.npc.keep]: Object.assign(LIFE._in.makeNpc(P, '막내', [-1, 0]), { alive: false }) } : { [a.npc.keep]: LIFE._in.makeNpc(P, '사람', [-1, 0]) };
      if (!V2.arcEligible(P, X, a)) { bad.push(`${id}: 조건이 맞는데 열리지 않음 ${fl}`); continue; }
      const n0 = P.log.flatMap(c => c.lines).length;
      try { const g = V2.arcScene(P, { id, y: P.year }, 7); let r = g.next(), k = 0;
        if (!r.value || !r.value.ask) { bad.push(id + ': 묻지 않음'); continue; }
        if (r.value.options.length > 6 || r.value.options.length < 4) bad.push(`${id}: 선택지 ${r.value.options.length}`);
        const S = seen[id] = seen[id] || {}, L = r.value.options.map(o => o[0]), at = L.reduce((b, w, j) => (S[w] || 0) < (S[L[b]] || 0) ? j : b, 0), w = L[at]; force = !((S[w] || 0) % 2); S[w] = (S[w] || 0) + 1; // 가장 적게 고른 길부터
        r = g.next(at); while (!r.done && k++ < 300) r = g.next(LIFE.autoPick(P, r.value.options || [], P.R)); ways++;
        const out = P.log.flatMap(c => c.lines).slice(n0).map(l => String(l.t)).join('\n'); if (/undefined|NaN|\[object|\{[a-z]/.test(out)) bad.push(`${id}: 글 오류 ${w} ${out.match(/.{0,30}(undefined|NaN|\[object|\{[a-z]).{0,30}/)[0]}`);
      } catch (e) { bad.push(`${id}: ${e.stack.split('\n').slice(0, 2).join(' ')}`); } }
    for (const o of a.opts) if (!(seen[id] || {})[o.t]) bad.push(`${id}: 한 번도 못 고른 길 ${o.t}`);
    for (const o of a.opts) if (o.ck && !(o.okT && o.ngT) || o.fight && !(o.wonT && o.lostT) || !o.ck && !o.fight && !o.out) bad.push(`${id}: 끝 글이 없는 길 ${o.t}`);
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
