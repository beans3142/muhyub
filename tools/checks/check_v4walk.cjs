#!/usr/bin/env node
// v4에서 걷는 땅을 고을마다 본다(2026-12-31 사용자: 불 위에 올라간다, 투명벽, 아이가 벽을 탄다, 각도에 따라 벽이 지워진다, 꺾인 계단)
//  하나, 고을 한가운데에서 모든 문 앞과 나가는 길까지 아이 걸음(비탈 17)으로도 닿는가   둘, 길 찾기가 불이나 짐 한가운데를 지나지 않는가
//  셋, 꺾인 층계의 높이가 들어서는 쪽과 올라서는 쪽에서 땅과 맞는가   넷, 돌려 본 판이 앞판에 매단 셈을 물려받거나 담과 집을 잃지 않는가(작은 고을 몇 곳)
// node tools/checks/check_v4walk.cjs [--part=0/4]
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'); global.window = global; const run = f => (0, eval)(fs.readFileSync(path.join(root, f), 'utf8'));
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]) || /^ui\/tile\w*\.js$/.test(m[1])) run(m[1]);
run('v4/grid.js'); LIFE.init();
const [a, b] = (process.argv.find(x => x.startsWith('--part=')) || '--part=0/1').slice(7).split('/').map(Number), P = V2.create({ seed: 7, start: 'village' }); LIFE.run(P).next();
const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], cnt = { 고을: 0, 문: 0, 길: 0, 꺾인층계: 0, 돌린판: 0 }, bad = [];
Object.keys(PLACES2).filter((_, i) => i % b === a).forEach(id => { TILECITY.forget(); let o; P.place = id; try { o = TILECITY.plan(P, id); } catch (e) { bad.push(`판을 짓지 못한다 ${id} ${e.message}`); return; } if (!o || !o.at) return; cnt.고을++;
  const g = V4.grid(o), n = o.n, h = g.near(o.hub[0], o.hub[1]); if (!h) { bad.push(`설 자리 없는 한가운데 ${id}`); return; }
  const seen = new Uint8Array(n * n), q = [h[0] * n + h[1]]; seen[q[0]] = 1; for (let k = 0; k < q.length; k++) { const x = Math.floor(q[k] / n), y = q[k] % n; for (const [u, v] of D8) { const i = x + u, j = y + v; if (i < 0 || j < 0 || i >= n || j >= n || seen[i * n + j] || u && v && (!g.ok(i, y) || !g.ok(x, j)) || !g.step(x, y, i, j, false, false, 17)) continue; seen[i * n + j] = 1; q.push(i * n + j); } }
  const ends = []; for (const s of o.spots) { if (!s.n) continue; const d = g.door(s); cnt.문++; if (!d) bad.push(`문 앞이 없다 ${id} ${s.n}`); else if (!seen[d[0] * n + d[1]]) bad.push(`아이가 닿지 못하는 문 앞 ${id} ${s.n}`); else ends.push([s.n, d]); }
  for (const d of o.doors || []) if (d.end) { const e = g.exit(d); cnt.문++; if (!e || !seen[e[0] * n + e[1]]) bad.push(`아이가 닿지 못하는 나가는 길 ${id} ${d.to}`); }
  for (const [name, d] of ends.filter((_, i) => i % 5 === 0).slice(0, 8)) { const p = g.path([h[0] + .5, h[1] + .5], [d[0] + .5, d[1] + .5], { lim: 17 }); cnt.길++; if (!p) { bad.push(`길을 잡지 못한다 ${id} ${name}`); continue; } let x = h[0] + .5, y = h[1] + .5, hit = 0; for (const [u, v] of p) { const m = Math.max(1, Math.ceil(Math.hypot(u - x, v - y) / .2)); for (let k = 1; k <= m; k++) if (g.hit(x + (u - x) * k / m, y + (v - y) * k / m, .02)) hit++; x = u; y = v; } if (hit > 2) bad.push(`물건 위를 지난다 ${id} ${name} ${hit}걸음`); }
  for (let i = 1; i < n - 1; i++) for (let j = 1; j < n - 1; j++) { const k = TILECITY.bend(o.at, i, j); if (!k) continue; cnt.꺾인층계++; const c = o.at(i, j), lo = (c.sl ? c.sl[1] : c.h) * 18, hi = c.sl ? c.sl[0] * 18 : lo + (c.up || c.upi) * 18, e = 1e-3, s = k < 0 ? e : 1 - e, t = c.upr ? 1 - e : e, f = c.up ? [[s, .5], [.5, t]] : [[.5, s], [t, .5]], z = f.map(([u, v]) => g.z(i + u, j + v)); if (Math.abs(z[0] - lo) > 1 || Math.abs(z[1] - hi) > 1) bad.push(`어긋난 꺾인 층계 ${id} ${i},${j}`); }
  if (n < 120 && cnt.돌린판 < 2) { cnt.돌린판++; o.wind9 = o.junk9 = new Map([[1, 1]]); const walls = w => w.list.filter(z => !z.c).length; for (const k of [1, 2, 3]) { const w = TILECITY.face(o, k); if (w.junk9 || w.wind9) bad.push(`돌린 판이 앞판의 셈을 물려받았다 ${id} ${k}`); if (walls(w) !== walls(o)) bad.push(`돌린 판에서 빠진 것 ${id} ${k} ${walls(o)} → ${walls(w)}`); } } });
console.log(JSON.stringify(cnt)); bad.slice(0, 40).forEach(x => console.log('  걸림', x)); console.log(bad.length ? `걸린 곳 ${bad.length}` : '걸린 곳 없음'); process.exit(bad.length ? 1 : 0);
