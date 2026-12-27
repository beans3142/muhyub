// 사건과 갈래가 실제로 뜰 수 있는지 본다. 생을 돌리면서 달마다 「지금 이 사건이 열리는가」를 모든 사건에 묻는다.
// 뽑기 운을 빼고 조건만 보므로 드문 사건도 적은 생으로 확인된다. 저절로 뜬 것도 함께 센다.
// node tools/check_reach.cjs 첫생 생수 결과.json [끝나이=60] [초=100]
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const [from, N, out, END, SEC] = [+process.argv[2], +process.argv[3], process.argv[4], +process.argv[5] || 60, +process.argv[6] || 100], I = LIFE._in, S = LIFE.ACT, can = {}, saw = {}, err = {}, T0 = Date.now();
const put = (o, k) => { o[k] = (o[k] || 0) + 1; };
const run0 = S.run; S.run = function* (P, t, mo) { const id = LIFE.EVL.key(t.id), last = () => { const l = (P.actMem || {})[id] || []; return l[l.length - 1]; }, a = last(), r = yield* run0.call(S, P, t, mo), b = last(); if (b && b !== a) put(saw, id + '/' + b.h); return r; };
let lives = 0, months = 0;
for (let i = from; i < from + N && Date.now() - T0 < SEC * 1000; i++) {
  const P = V2.create({ seed: 9100 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = false; const g = LIFE.run(P); let r = g.next(), k = 0, last = '';
  try { while (!r.done && k++ < 40000 && P.age < END && Date.now() - T0 < SEC * 1000) {
    const v = r.value, now = P.year + '.' + P.month; let a = null;
    if (now !== last && (P.month || 0) % 4 === 1) { last = now; months++;
      const hold = JSON.stringify([P.usedYear, P.month]), R0 = P.R; P.R = Math.random;
      for (const t of LIFE.TPL) { if (!(G_ACTS()[LIFE.EVL.key(t.id)])) continue; try { if (!I.tplOk(P, t)) continue; for (const h of heads(P, t)) put(can, h); } catch (e) { put(err, t.id + ' ' + e.message.slice(0, 80)); } }
      P.R = R0; const [u, m] = JSON.parse(hold); if (u) P.usedYear = u; P.month = m; }
    if (v && v.ask && !v.input) { a = LIFE.autoPick(P, v.options || [], P.R); if (!Number.isInteger(a)) a = 0; }
    r = g.next(a); } } catch (e) { put(err, '생 ' + i + ' ' + e.message.slice(0, 120)); }
  lives++;
}
function G_ACTS() { return globalThis.ACTS || {}; }
function heads(P, t) { // engine/act.js S.run이 갈래를 고르는 것과 같은 조건
  const u = LIFE.EVL.to(t), D = S.def(u.id); if (!D || !D.happen) return []; const x = D.ctx(P, u); if (!x) return []; const mem = (P.actMem || {})[u.id] || [];
  Object.assign(x, { P, mem, last: mem[mem.length - 1] || null, label: x.label || {}, me: x.me || S.me(P), picks: [], acc: {} }); x.lastOf = h => mem.filter(m => m.h === h).pop() || null;
  return D.happen.filter(h => { try { return (h.w(x) || 0) > 0 && (!LIFE.door || LIFE.door(P, u.id, h.id)) && (h.again || !mem.some(m => m.h === h.id)); } catch (e) { put(err, u.id + '/' + h.id + ' ' + e.message.slice(0, 80)); return false; } }).map(h => u.id + '/' + h.id);
}
fs.writeFileSync(out, JSON.stringify({ lives, months, can, saw, err })); console.log(`생 ${lives} · 본 달 ${months} · 열릴 수 있는 갈래 ${Object.keys(can).length} · 뜬 갈래 ${Object.keys(saw).length} · 예외 ${Object.keys(err).length} · ${(Date.now() - T0) / 1000 | 0}초`);
