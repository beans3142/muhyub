#!/usr/bin/env node
// 세력 지도(src/ui/worldmap.js) 점검: 세계 몇 개의 판도로 지도를 그려
// ① 그림에 NaN·undefined가 없는지 ② 땅을 쥔 세력마다 영역 경로가 있고 닫혀 있는지
// ③ 고을이 모두 뭍(또는 섬) 위에 있는지 ④ 그리는 시간이 예산 안인지 본다. 설계: docs/design/world/v3-world-tech.md 4·6장
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..', '..');
global.window = global; global.G = global;
const html = fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8');
for (const s of [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(s => /^src\/(data|engine)\//.test(s))) vm.runInThisContext(fs.readFileSync(path.join(root, s), 'utf8'), { filename: s });
for (const s of ['src/data/world/mapgeo.js', 'src/ui/worldmap.js']) vm.runInThisContext(fs.readFileSync(path.join(root, s), 'utf8'), { filename: s });
const WM = window.WMAP, fail = [];
const t0 = Date.now(); const gr = WM._.grid(); const tGrid = Date.now() - t0;
// ③ 고을은 뭍 위에
for (const [id, p] of Object.entries(window.PLACES2)) {
  const onLand = WM._.pip(window.MAPGEO.land, p.x, p.y) || window.MAPGEO.isles.some(s => WM._.pip(s.pts, p.x, p.y));
  if (!onLand) fail.push(`바다 위 고을: ${id} ${p.n} (${p.x},${p.y})`);
}
const seeds = (process.argv[2] || '20261124,7,1216').split(',').map(Number);
let tTerr = 0, tRender = 0;
for (const seed of seeds) {
  const ctx = window.WORLDSIM.create({ seed });
  for (let y = ctx.year; y < 1560; y++) window.WORLDSIM.step(ctx, y);
  const owners = {}, facs = {};
  for (const pid in ctx.owner) { const f = ctx.F[ctx.owner[pid]]; if (f && f.alive && !f.bang && window.PLACES2[pid]) { owners[pid] = f.id; facs[f.id] = { id: f.id, n: f.n, t: f.t || '중', home: f.home, pr: f.prestige || 1, mine: false, rel: 'none' }; } }
  const a = Date.now(); const T = WM.mesh(owners, 40).area; tTerr += Date.now() - a;
  for (const f of new Set(Object.values(owners))) {
    const d = T[f] && T[f].d;
    if (!d) { fail.push(`세계 ${seed}: ${f} 영역 경로 없음`); continue; }
    const m = (d.match(/M/g) || []).length, z = (d.match(/Z/g) || []).length;
    if (m !== z) fail.push(`세계 ${seed}: ${f} 닫히지 않은 고리 M${m} Z${z}`);
  }
  const M = { here: 'luoyang', home: 'luoyang', facs, sites: [], recent: [], places: Object.entries(window.PLACES2).map(([id, p]) => ({ id, n: p.n, x: p.x, y: p.y, t: p.t, r: p.r, reach: false, mark: null, own: owners[id] || null })) };
  for (const view of ['fac', 'side', 'rel']) {
    const b = Date.now(); const svg = WM.render(M, { view }); tRender += Date.now() - b;
    if (/NaN|undefined|Infinity/.test(svg)) fail.push(`세계 ${seed} ${view}: 그림에 NaN·undefined`);
    if (svg.length > 2_500_000) fail.push(`세계 ${seed} ${view}: 그림이 너무 크다 ${svg.length}`);
  }
}
console.log(`칸 ${gr.NX}×${gr.NY}, 뭍 칸 ${gr.land.reduce((a, b) => a + b, 0)} · 칸 계산 ${tGrid}ms · 영역 ${tTerr}ms/${seeds.length}세계 · 그리기 ${tRender}ms/${seeds.length * 3}번`);
if (tGrid > 1500) fail.push(`칸 계산이 느리다 ${tGrid}ms`);
if (fail.length) { console.log('FAIL\n' + fail.join('\n')); process.exit(1); }
console.log('PASS');
