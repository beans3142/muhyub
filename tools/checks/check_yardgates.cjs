#!/usr/bin/env node
// 안담의 문은 실제로 걸어서 지나간다(2026-12-30 배포 뒤 QA: 그림은 열린 문인데 걷기 판에는 담으로 적혀, 글쇠로는 어느 문도 지나지 못했다)
// check_yards.cjs는 배치도만 본다. 여기서는 지도를 실제로 짓고 v4/grid.js의 한 걸음 값을 문마다 잰다. 고을 이름을 주면 그곳만, --all이면 모든 고을을 본다
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'); global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]) || /^ui\/tile\w*\.js$/.test(m[1])) require(path.join(root, m[1]));
require(path.join(root, 'v4/grid.js')); LIFE.init(); const P = V2.create({ seed: 7, start: 'village' }), arg = process.argv.slice(2).filter(a => a[0] !== '-');
const ids = process.argv.includes('--all') ? Object.keys(PLACES2) : arg.length ? arg : ['hefei', 'songshan', 'wudang', 'huashan', 'chengdu', 'beihai', 'taishan', 'beijing', 'kaifeng', 'hangzhou', 'guangzhou', 'yuezhou']; let n = 0; const bad = []; LIFE.run(P).next();
for (const id of ids) { P.place = id; TILECITY.forget(); const o = TILECITY.plan(P, id); if (!o || !o.at || !o.list || o.alp) continue; const g = V4.grid(o);
  for (const q of new Set(o.spots.filter(s => /^f:/.test(s.id || '')))) { const c9 = q.w && o.at(q.i + (q.w >> 1), q.j + (q.d >> 1)), m = c9 && c9.own && c9.own.m; if (!m || !m.iw || !m.rows) continue;
    for (const [a, b, s, k = 1] of [...(m.iw.gates || []), ...(m.iw.wide || [])]) { n++; let good = 0; for (let e = 0; e < k; e++) { const B = s === 'n' ? [q.i + a + e, q.j + b] : [q.i + a, q.j + b + e], A = s === 'n' ? [B[0], B[1] - 1] : [B[0] - 1, B[1]], v = g.ok(...A) && g.ok(...B) ? g.step(...A, ...B) : 0; if (v && v < 14 && g.linked(...A) && g.linked(...B)) good++; } if (!good) bad.push(`${q.n} ${a},${b}`); }
    let lost = 0, at = ''; m.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '_' && g.ok(q.i + x, q.j + y) && !g.linked(q.i + x, q.j + y)) { lost++; at = at || `${x},${y}`; } })); if (lost > 3) bad.push(`${q.n} 걸어서 닿지 않는 뜰 ${lost}칸 @${at}`); } }
console.log(`문 ${n} 틀림 ${bad.length}`); if (bad.length) console.log(bad.slice(0, 20).join(' / ')); process.exit(bad.length || n < 7 ? 1 : 0);
