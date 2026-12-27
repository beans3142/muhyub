// 판세 칸 분포 측정(src/engine/events/standoff.js). 실행: node scripts/simulations/sim_standoff.js [생 수] [--dump]
// 열다섯 이후 상대가 있는 물음마다 지표 넷(강함·사이·뒤탈·걸린 것)을 읽어 칸별로 센다. --dump는 지표마다 장면 글 보기를 찍는다(추정이 맞는지 눈으로 본다)
const fs = require('node:fs'), path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^src\/(data|engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const N = +(process.argv.find(a => /^\d+$/.test(a)) || 16), DUMP = process.argv.includes('--dump');
const ORIG = ['demon_188', 'bandit', 'gang', 'huashan_124', 'farmer_강남', 'sect_wudang', 'merchant', 'military'];
const cnt = {}, ind = { gap: {}, real: {}, tie: {}, eyes: {}, stake: {}, back: {}, theyRead: {}, face: {}, arena: {} }, ex = {};
let asks = 0, withOpp = 0, misread = 0;
const inc = (o, k) => o[k] = (o[k] || 0) + 1;
for (let s = 0; s < N; s++) {
  const P = LIFE.create({ seed: 5100 + s * 37, custom: { year: [1460, 1480, 1500, 1520][s % 4], origin: ORIG[s % ORIG.length] } });
  P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  try {
    while (!r.done && k++ < 30000) {
      const q = r.value;
      if (q && q.ask && Array.isArray(q.options) && !q.input && !q.sub && P.age >= 15 && q.options.length > 1) {
        asks++;
        const so = LIFE.SO.read(P, q);
        if (so && so.n) {
          withOpp++; inc(cnt, LIFE.SO.cell(so));
          for (const key of ['gap', 'real', 'tie', 'eyes', 'stake', 'theyRead', 'face']) inc(ind[key], String(so[key]));
          inc(ind.back, `${so.back.lv}${so.back.seen ? '' : '(숨김)'}`); inc(ind.arena, so.arena.k);
          if (so.gap != null && so.gap !== so.real) misread++;
          if (DUMP) for (const key of ['eyes', 'stake']) { const kk = key + so[key]; (ex[kk] = ex[kk] || []).length < 3 && ex[kk].push(so.txt.slice(0, 110)); }
        }
      }
      r = g.next(q && Array.isArray(q.options) ? Math.floor(P.R() * q.options.length) : undefined);
    }
  } catch (e) { console.log('ERR', s, e.message); }
}
const pc = (a, b) => Math.round(100 * a / Math.max(1, b)) + '%';
console.log(`물음 ${asks} · 상대 있음 ${withOpp}(${pc(withOpp, asks)}) · 쓰인 칸 ${Object.keys(cnt).length}/625 · 가늠이 실제와 다름 ${pc(misread, withOpp)}`);
for (const [k, o] of Object.entries(ind)) console.log(`  ${k}: ` + Object.entries(o).sort().map(([a, b]) => `${a} ${pc(b, withOpp)}`).join(' · '));
console.log('  자주 나오는 칸(강함|사이|뒤탈|걸린 것):');
for (const [k, v] of Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 15)) console.log(`    ${k}  ${pc(v, withOpp)}`);
if (DUMP) for (const [k, v] of Object.entries(ex).sort()) console.log(`  [${k}] ` + v.join(' ‖ '));
