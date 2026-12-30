#!/usr/bin/env node
// v4에서 사람과 짐이 서는 자리(v4/seat.js)를 고을마다 본다: 집과 성벽 뒤에 가려지지 않는가, 성문 밑을 막지 않는가, 수레와 좌판이 벽에 겹치지 않는가
// 2026-12-30 사용자: 「이런거 가려지는거 잘 신경써라」. 표행 수레가 성벽 위에 겹쳐 그려지고 사람이 문간에 서 있었다
// node tools/checks/check_v4seat.cjs [--part=0/4]
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'); global.window = global; const run = f => (0, eval)(fs.readFileSync(path.join(root, f), 'utf8'));
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]) || /^ui\/tile\w*\.js$/.test(m[1])) run(m[1]);
run('v4/grid.js'); run('v4/seat.js'); LIFE.init();
const [a, b] = (process.argv.find(x => x.startsWith('--part=')) || '--part=0/1').slice(7).split('/').map(Number), P = V2.create({ seed: 5, start: 'village' }), g0 = LIFE.run(P); let r = g0.next(), k = 0; while (!r.done && P.age < 6 && k++ < 900) r = g0.next(0);
const T = V4.seat, KIND = [[null, 9], ['달구지', 9], ['표행', 15]], cnt = { 자리: 0, 가림: 0, 문간: 0, 짐: 0 }, bad = [];
Object.keys(PLACES2).filter((_, i) => i % b === a).forEach(id => { TILECITY.forget(); let o; try { o = TILECITY.plan(P, id); } catch (_) { return; } if (!o || !o.size) return; const g = V4.grid(o), from = [];
  for (const d of o.doors) { const c = d.gate && g.near(d.gate[0], d.gate[1], 8); if (c) from.push(['성문', c, 15]); } for (const s of o.spots.filter(s => /^[sxy]$/.test(s.kind)).slice(0, 14)) { const c = g.door(s); if (!c || !g.linked(c[0], c[1])) bad.push(`길에서 닿지 않는 문 앞 ${id} ${s.n || s.kind}`); if (c) from.push([s.n || s.kind, c, 9]); }
  for (const [n, c, r9] of from) for (const [p, r0] of KIND) { if (p === '표행' && n !== '성문') continue; /* 표행은 성문과 산길에만 선다 */ const q = T.pick(o, g, c, { r: Math.max(r0, r9), props: p && { x: p } }); if (!q) continue; cnt.자리++; const w = `${id} ${n} ${p || '사람'} ${q}`; if (T.cover(o, q[0] + .5, q[1] + .5)) { cnt.가림++; bad.push('가려진다 ' + w); } if (T.gate(o, q[0], q[1])) { cnt.문간++; bad.push('성문을 막는다 ' + w); } if (p && T.foot(p).some(([x, y]) => !g.ok(q[0] + x, q[1] + y))) { cnt.짐++; bad.push('짐이 벽에 겹친다 ' + w); } } });
console.log(JSON.stringify(cnt)); bad.slice(0, 40).forEach(x => console.log('  걸림', x)); console.log(bad.length ? `걸린 곳 ${bad.length}` : '걸린 곳 없음'); process.exit(bad.length ? 1 : 0);
