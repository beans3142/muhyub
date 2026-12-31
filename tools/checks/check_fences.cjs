#!/usr/bin/env node
// 담 끝은 다른 담이나 집에 닿고, 드나드는 문의 앞뒤는 비어 있다(2026-12-31 사용자: 「여전히 존재하는 벽이랑 집 따로 노는 이슈」 「문 기준 몇칸 이내는 블럭 안두기」)
// 그림에 올린 상자를 그대로 잰다. 고을 이름을 주면 그곳만 본다
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'); global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]) || /^ui\/tile\w*\.js$/.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); const P = V2.create({ seed: 7, start: 'village' }), arg = process.argv.slice(2), ids = arg.length ? arg : ['hefei', 'chengdu', 'luoyang', 'hangzhou', 'kaifeng', 'wudang']; LIFE.run(P).next();
const gap = (a, b) => Math.hypot(Math.max(a[0] - b[2], b[0] - a[2], 0), Math.max(a[1] - b[3], b[1] - a[3], 0)); let ends = 0, doors = 0; const bad = [];
for (const id of ids) { P.place = id; TILECITY.forget(); const o = TILECITY.plan(P, id); if (!o || !o.list) continue; const cell = new Map(), F = [], G = [], loose = [], shut = [];
  for (const q of o.list) { const b = q.b; if (q.c || b.bush) continue; const w = b[2] - b[0], d = b[3] - b[1], h = b[5] - b[4], kind = b.fen || b.rail ? 0 : Math.max(w, d) > .4 && h >= 9 ? 1 : 2; if (b.fen === 1 && !b.rail) F.push(b); if (b.fen === 2) G.push(b); if (h < 5) continue;
    for (let i = Math.floor(b[0] - 1); i <= b[2] + 1; i++) for (let j = Math.floor(b[1] - 1); j <= b[3] + 1; j++) { const k = i + ',' + j; (cell.get(k) || cell.set(k, []).get(k)).push([b, kind]); } }
  const by = (x, y) => cell.get(Math.floor(x) + ',' + Math.floor(y)) || [];
  for (const f of F) { const v = f[2] - f[0] < f[3] - f[1], mx = (f[0] + f[2]) / 2, my = (f[1] + f[3]) / 2; for (const [x, y] of v ? [[mx, f[1]], [mx, f[3]]] : [[f[0], my], [f[2], my]]) { ends++; if (!by(x, y).some(([b, k]) => b !== f && k < 2 && Math.abs(b[4] - f[4]) <= 40 && gap([x - .02, y - .02, x + .02, y + .02], b) < .3)) loose.push(x.toFixed(1) + ',' + y.toFixed(1)); } }
  // 문을 나선 칸과 들어선 칸의 가운데(사람이 지나는 너비)에 사람 무릎보다 높은 것이 없다
  for (const g of G) { const v = g[2] - g[0] < g[3] - g[1], mx = (g[0] + g[2]) / 2, my = (g[1] + g[3]) / 2; for (const e of [-1, 1]) { const c = o.at(Math.floor(v ? mx + e * .55 : mx), Math.floor(v ? my : my + e * .55)), lot = c && c.own && c.own.m && c.own.m.rows; if (lot && lot.length * lot[0].length < 2) continue; /* 종 하나만 둘러친 한 칸짜리 담은 들어가는 데가 아니다 */ doors++; const x = v ? mx + e * .55 : mx, y = v ? my : my + e * .55, r = v ? [x - .45, y - .2, x + .45, y + .2] : [x - .2, y - .45, x + .2, y + .45]; if (by(x, y).some(([b, k]) => b !== g && k && Math.min(b[2] - b[0], b[3] - b[1]) > .13 && b[4] < g[4] + 12 && b[5] > g[4] + 5 && b[0] < r[2] && b[2] > r[0] && b[1] < r[3] && b[3] > r[1])) shut.push(mx.toFixed(1) + ',' + my.toFixed(1)); } }
  if (loose.length) bad.push(`${id} 벌어진 담 끝 ${loose.length}: ${loose.slice(0, 6).join(' ')}`); if (shut.length) bad.push(`${id} 막힌 문 ${shut.length}: ${shut.slice(0, 6).join(' ')}`); }
console.log(`담 끝 ${ends}, 문 앞뒤 ${doors}, 틀림 ${bad.length}`); if (bad.length) console.log(bad.join('\n')); process.exit(bad.length || !arg.length && (ends < 9000 || doors < 900) ? 1 : 0);
