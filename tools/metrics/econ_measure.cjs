'use strict';
// 돈의 드나듦을 실제 생으로 잰다. 결과는 docs/design/systems/v2-economy.md 1절의 표가 된다.
// 실행: node tools/metrics/econ_measure.cjs [생 수] [--base 다른 checkout 경로]
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const args = process.argv.slice(2), N = +(args.find((a, k) => /^\d+$/.test(a) && args[k - 1] !== '--from') || 48);
const from = args.includes('--from') ? +args[args.indexOf('--from') + 1] : 0, only = args.includes('--who') ? args[args.indexOf('--who') + 1] : null; // --from 씨앗 자리(나눠 돌릴 때) · --who 신분 하나의 쉰 뒤 장부만
const root = args.includes('--base') ? path.resolve(args[args.indexOf('--base') + 1]) : path.join(__dirname, '..', '..');
global.window = global;
require(path.join(root, 'v2/combat/engine/conditions.js'));
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const orig = LIFE.AF.save; LIFE.AF.save = function (P) { if (P.age < 60) return true; return orig.apply(this, arguments); }; // 나이마다 재려고 예순까지 살린다
const who = P => { const m = P.member, f = m && LIFE._in.facDef(m.fid); return P.force ? '제 세력' : f ? ({ sect: '문파', clan: '세가', gang: '방파', bandit: '녹림', demon: '마교', guard: '관', league: '맹', escort: '표국', info: '하오문', assassin: '살수', shadow: '마교' }[f.lad] || f.lad) : P.career ? '생업' : '떠돌이'; };
const rows = {}, flow = {}, off = {}; let gone = 0;
const add = (o, k, v) => { const r = o[k] = o[k] || []; r.push(v); };
const t0 = Date.now();
for (let i = from; i < from + N; i++) {
  const start = V2.START_IDS[i % V2.START_IDS.length], seed = 31000 + i * 7919;
  const P = V2.create({ seed, start });
  P.auto = false; const g = LIFE.run(P); let r = g.next(), k = 0, last = P.wealth, ly = null, title = '해마다';
  while (!r.done && k++ < 60000 && P.age < 75) {
    const v = r.value; let a = null;
    if (v && v.ask) { a = v.input ? null : LIFE.autoPick(P, v.options || [], P.R); title = String(v.ask).split(' · ')[0]; }
    r = g.next(a);
    if (P.ledgerY !== ly) { ly = P.ledgerY; const L = P.ledger || { in: [], out: [] }, w = who(P), d = Math.floor(P.age / 10) * 10; add(rows, `${w}|${d}`, P.wealth);
      const net = L.in.reduce((s, x) => s + x[1], 0) - L.out.reduce((s, x) => s + x[1], 0); last += net; if (only) { if (w !== only || P.age < 50) continue; add(rows, '해|0', 1); }
      for (const [n, x] of L.in) { const key = '들어옴|' + n.replace(/\(.*|[가-힣]+(?= (객경|지객|교두).*녹봉)|제자 .*/, m => m.startsWith('제자') ? '제자의 사례' : ''); flow[key] = (flow[key] || 0) + x; } for (const [n, x] of L.out) flow['나감|' + n.replace(/\(.*/, '')] = (flow['나감|' + n.replace(/\(.*/, '')] || 0) + x; }
    const dw = P.wealth - last; if (Math.abs(dw) > 0.01) { const key = (dw > 0 ? '들어옴|' : '나감|') + title; const o = off[key] = off[key] || { n: 0, v: 0 }; o.n++; o.v += Math.abs(dw); } last = P.wealth;
  }
}
const med = (l, q = 0.5) => l.slice().sort((a, b) => a - b)[Math.floor((l.length - 1) * q)];
const f = n => n >= 100 ? Math.round(n) : Math.round(n * 10) / 10;
console.log(`${N}생 ${((Date.now() - t0) / 1000).toFixed(0)}초`);
for (const w of [...new Set(Object.keys(rows).map(k => k.split('|')[0]))]) console.log(w.padEnd(6), [10, 20, 30, 40, 50, 60, 70].map(d => { const l = rows[w + '|' + d]; return l && l.length >= 5 ? `${d}대 ${f(med(l, .25))}/${f(med(l))}/${f(med(l, .75))}` : `${d}대 -`; }).join('  '));
console.log('\n장부(한 생 평균 냥)'); for (const [k, v] of Object.entries(flow).sort((a, b) => b[1] - a[1]).slice(0, 24)) console.log(' ', k, f(v / N));
console.log('\n장부 밖(사건·가게)'); for (const [k, o] of Object.entries(off).sort((a, b) => b[1].v - a[1].v).slice(0, 34)) console.log(' ', k, `생마다 ${f(o.v / N)}냥`, `${f(o.n / N)}번`);
