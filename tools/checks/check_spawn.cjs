// 이름 없는 마을(v2/engine/world/spawn.js)을 검사한다: 땅과 집이 고르게 나오는지, 이웃과 앞길이 붙는지, 끝까지 사는지
// node tools/checks/check_spawn.cjs [끝까지 살 생=6] [씨앗 옮김=0] · --show 어린 날을 찍는다
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..'), args = process.argv.slice(2).filter(a => a[0] !== '-'), N = +args[0] || 6, OFF = +args[1] || 0, SHOW = process.argv.includes('--show');
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init(); const bad = [], cnt = { r: {}, w: {}, h: {} }, add = (o, k) => o[k] = (o[k] || 0) + 1;
for (const k in SPAWN.HOUSE) for (const [id] of SPAWN.HOUSE[k].concat(SPAWN.RARE)) if (!ORIGINS.some(o => o.id === id || o.id === id + '_강남')) bad.push('없는 출신 ' + id);
for (const k in LAND.WORK) if (!SPAWN.HOUSE[k] || !SPAWN.HOME[k] || !VILLAGE_BORN.일[k]) bad.push('빠진 마을 일 ' + k);
for (let i = 0; i < 4000; i++) { const s = LIFE.SPAWN.pick(i * 7919 + 13); add(cnt.r, s.r); add(cnt.w, s.work); add(cnt.h, s.house); if (/[0-9{}]|undefined/.test(s.d + s.title)) bad.push('글 ' + s.d); }
console.log('땅', cnt.r, '\n일', cnt.w, '\n집', Object.keys(cnt.h).length, Object.entries(cnt.h).sort((a, b) => b[1] - a[1]).slice(0, 8));
const way = {}; let folk = 0, opt = 0, nq = 0;
for (let i = 0; i < N; i++) {
  const P = V2.create({ seed: 640 + (OFF + i) * 7919, start: 'village' }); P.auto = false; const g = LIFE.run(P); let r = g.next(), k = 0, rs = P.seed >>> 0; const R = () => ((rs = (rs * 1664525 + 1013904223) >>> 0) / 4294967296);
  try { while (!r.done && k++ < 60000) { const q = r.value; let a; if (q && q.options && q.options.length) { a = Math.floor(R() * q.options.length); nq++; if (q.ask === '앞길을 정하는 날') { opt += q.options.length; if (SHOW) console.log('◆', q.text, q.options.map(o => o[0]).join(' / ')); if (q.options.length < 5) bad.push(`앞길이 적다 ${q.options.length}`); } } r = g.next(a); if (SHOW && P.age > 17) break; } } catch (e) { bad.push(`${P.seed} ${P.age}세 ${e.stack.split('\n').slice(0, 3).join(' ')}`); }
  add(way, P.v2.way || '없음'); folk += (P.bonds || []).filter(b => b.folk).length;
  if (P.birthHome !== P.v2.sp.home) bad.push('난 곳이 다르다'); if (!P.v2.vil || P.v2.vil.born !== P.v2.sp.vil) bad.push('난 마을이 다르다');
  if (SHOW) { console.log(`\n==== ${P.name} ${P.v2.sp.title} ${P.origin.n}`); for (const c of P.log) for (const l of c.lines) console.log(`${c.age ?? c.year}`, String(l.t).replace(/<[^>]+>/g, '')); }
}
console.log('앞길', way, '이웃/생', folk / N, '물음/생', nq / N); console.log(bad.length ? '■ ' + [...new Set(bad)].slice(0, 20).join('\n■ ') : '걸린 곳 없음'); process.exit(bad.length ? 1 : 0);
