// 하찮은 일 대장(data/trifle/ledger.js)을 만든다: 장면마다 고르는 길에 무엇이 걸렸는지 버리는 생에서 짚어 적는다(engine/trifle.js가 읽는다).
// 게임 안에서 짚으면 장면이 사람을 세우거나 기억을 남겨 생이 바뀌므로, 여기서만 짚는다. 새 장면을 만들면 다시 돌린다.
//   node tools/generators/gen_trifle.cjs          일꾼 여덟 몫을 둘씩 돌려 합쳐 쓴다(몇 분)
//   node tools/generators/gen_trifle.cjs --part k 일꾼 하나(안에서 쓴다)
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), cp = require('node:child_process'), root = path.join(__dirname, '..', '..'), N = 4; // 앞의 넷은 사건 목록을 짚고, 뒤의 넷은 생을 굴리며 물어 오는 장면을 그 자리에서 짚는다(부를 때 재료를 받아야 열리는 장면)
const pi = process.argv.indexOf('--part');
if (pi < 0) {
  const run = k => new Promise((ok, no) => { const p = cp.spawn(process.execPath, [__filename, '--part', k], { stdio: ['ignore', 'pipe', 'inherit'] }); let o = ''; p.stdout.on('data', d => o += d); p.on('close', c => c ? no(Error(`일꾼 ${k} 실패`)) : ok(JSON.parse(o))); });
  // 둘씩만 띄운다. 넷이 함께 돌면 개발 PC의 메모리를 다 쓴다(2026-12-28: PC가 멈췄다)
  (async () => { const q = [...Array(N * 2).keys()], l = []; await Promise.all([0, 1].map(async () => { while (q.length) l.push(await run(q.shift())); })); return l; })().then(l => {
    const m = {}; for (const x of l) for (const k in x) { const a = m[k] || (m[k] = {}); for (const o in x[k]) a[o] = a[o] ? a[o].map((v, i) => Math.max(v, x[k][o][i])) : x[k][o]; }
    const keep = {}; let seed = 0; for (const k of Object.keys(m).sort()) if (Object.values(m[k]).some(v => v[0] === 3)) seed++; else if (Object.values(m[k]).some(v => v[0] === 0)) keep[k] = m[k];
    fs.writeFileSync(path.join(root, 'data/trifle/ledger.js'), `// tools/generators/gen_trifle.cjs가 만든다. 손으로 고치지 않는다. 장면: { 길: [무게(0 가볍다, 1 무겁다), 돈, 이름값] }. 2 이어지는 일이 걸렸다. 되돌릴 수 없는 것이 걸린 장면은 싣지 않는다\n(typeof window !== 'undefined' ? window : globalThis).TRIFLE_LEDGER = {\n${Object.keys(keep).map(k => `${JSON.stringify(k)}:${JSON.stringify(keep[k])}`).join(',\n')}\n};\n`);
    console.log(`본 장면 ${Object.keys(m).length}, 귀한 것이 걸려 뺀 장면 ${seed}, 실은 장면 ${Object.keys(keep).length}`);
  }).catch(e => { console.error(e.message); process.exit(1); });
} else {
  const part = +process.argv[pi + 1]; global.window = global;
  for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]) && fs.existsSync(path.join(root, m[1]))) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
  LIFE.init();
  const SEED = LIFE.TRIFLE.SEED, HEAVY = LIFE.TRIFLE.HEAVY, OK = LIFE.TRIFLE.OKREL, num = e => { const m = /([+-])(\d+(?:\.\d+)?)/.exec(e); return m ? +m[2] : 0; }, out = {};
  const GOOD = /입문|join|enter|learn|art\b|grant|master|marry|propose|quest|seat/i;
  const see = z => { let w = 0, money = 0, fame = 0; for (const e of [].concat(z.fx || []).map(String)) { if (HEAVY.test(e) || /^rel:/.test(e) && !OK.test(e)) w = 3; else if (SEED.test(e)) w = Math.max(w, 2); else if (/^hurt:(중상|위중)/.test(e)) w = Math.max(w, 1); if (/^wealth/.test(e)) money = Math.max(money, num(e)); if (/^(fame|merit|infamy|rep)/.test(e)) fame = Math.max(fame, num(e)); } if (z.go) w = Math.max(w, GOOD.test(String(z.go)) ? 3 : 1); if (z.next) w = Math.max(w, 1); return [w, money, fame]; };
  const tpls = LIFE.TPL.filter(t => LIFE.TRIFLE.SRC.has(t.src) && ACTS[t.id]).filter((t, i) => i % N === part % N), t0 = Date.now(), CAR = Object.keys(CAREERS || {});
  const probe = P => { for (const t of tpls) { const D = ACTS[t.id], cs = [].concat((t.need || {}).career || []), was = [P.career, P.rung]; if (cs.length && !cs.includes(P.career)) { P.career = cs[0]; P.rung = Math.max(1, ((t.need || {}).rung || 0) + 1); }
    try { for (const h of D.happen) { const key = `${t.id}/${h.id}`; if (out[key] && out[key]._n > 5) continue; const ctx = D.ctx(P, t); if (!ctx) break; Object.assign(ctx, { P, mem: [], last: null, label: ctx.label || {}, me: ctx.me || LIFE.ACT.me(P), picks: [], acc: {}, lastOf: () => null }); let w = 0; try { w = h.w(ctx); } catch (e) { continue; } if (!(w > 0)) continue;
      ctx.h = h.id; if (h.mo) { ctx.mo = Object.keys(h.mo)[(P.age + (out[key] ? out[key]._n : 0)) % Object.keys(h.mo).length]; } try { if (h.prep) h.prep(ctx); LIFE.ACT.render(ctx, h.open); } catch (e) { continue; }
      let l; try { l = (h.opts ? h.opts(ctx) : []).filter(o => o && (!o.if || o.if(ctx))); } catch (e) { continue; } const a = out[key] || (out[key] = {}); a._n = (a._n || 0) + 1;
      for (const o of l) for (const [g, st] of [[true, '대성공'], [true, '성공'], [false, '실패'], [false, '대실패']]) { let v = [1, 0, 0]; try { ctx.ok = g; v = see(o.res(ctx, g, st) || {}); } catch (e) { v = [3, 0, 0]; } a[o.id] = a[o.id] ? a[o.id].map((x, i) => Math.max(x, v[i])) : v; } } } catch (e) { /* 이 처지에서는 열리지 않는 장면 */ }
    [P.career, P.rung] = was; } };
  if (part >= N) { // 굴리는 생: 물음이 뜬 바로 그 처지에서 길마다 무엇이 걸렸는지 짚는다
    const T = LIFE.TRIFLE; T.may = (P, q) => { const c = q._ac; if (!c || !c.opts || !T.SRC.has(c.t.src)) return null; const key = `${c.t.id}/${c.h.id}`, a = out[key] || (out[key] = {}); if (a._n > 3) return null; a._n = (a._n || 0) + 1; const R = P.R, was = c.ctx.ok, bonds = P.bonds.length;
      for (const o of c.opts) for (const [g, st] of [[true, '성공'], [false, '실패']]) { let v; try { c.ctx.ok = g; v = see(o.res(c.ctx, g, st) || {}); } catch (e) { v = [3, 0, 0]; } a[o.id] = a[o.id] ? a[o.id].map((x, i) => Math.max(x, v[i])) : v; }
      c.ctx.ok = was; P.R = R; P.bonds.length = Math.min(P.bonds.length, bonds); return null; };
    for (let i = 0; Date.now() - t0 < 52000 && i < 40; i++) { const P = V2.create({ seed: 31000 + (part * 40 + i) * 7919, start: V2.START_IDS[(i * 5 + part) % V2.START_IDS.length] }), g = LIFE.run(P); P.auto = false; let r = g.next(), n = 0; try { while (!r.done && n++ < 40000 && Date.now() - t0 < 55000) { const q = r.value; r = g.next(q && q.ask && q.options && !q.input ? LIFE.autoPick(P, q.options, P.R) : q && q.talk && q.talk.opts ? 0 : null); } } catch (e) { /* 버리는 생이다 */ } }
    for (const k in out) delete out[k]._n; process.stdout.write(JSON.stringify(out)); return;
  }
  for (let i = 0; Date.now() - t0 < 40000 && i < 40; i++) { const P = V2.create({ seed: 7000 + (part * 40 + i) * 7919, start: V2.START_IDS[(i * 5 + part) % V2.START_IDS.length] }), g = LIFE.run(P); let r = g.next(), n = 0, ny = 17; try { while (!r.done && n++ < 40000 && P.age < 66 && Date.now() - t0 < 42000) { const q = r.value; if (P.alive && P.age >= ny) { ny = P.age + 9; const R = P.R; probe(P); P.R = R; } r = g.next(q && q.ask && q.options && !q.input ? (q.options.length > 1 ? (P.year * 7 + q.options.length) % q.options.length : 0) : q && q.talk && q.talk.opts ? 0 : null); } } catch (e) { /* 버리는 생이다 */ } }
  for (const k in out) delete out[k]._n; process.stdout.write(JSON.stringify(out));
}
