// 고정된 선택지 감사: 같은 제목의 갈림길이 여러 생·여러 번 떴을 때 선택지가 늘 같은 한두 개뿐인지 센다.
// 실행: node scripts/audits/audit_fixed_choices.js [생 수] [--all]
//   출력: 뜬 횟수가 많은 순으로, 선택지 묶음이 늘 같고(종류 1) 선택지가 둘 이하인 갈림길. --all이면 셋 이상인 것도 보인다
global.window = global;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { if (m[1] === 'src/ui/core.js') continue; require(path.join(root, m[1])); }
LIFE.init();
const N = +(process.argv.find(a => /^\d+$/.test(a)) || 40), ALL = process.argv.includes('--all');
const plain = s => String(s || '').replace(/<[^>]+>/g, '');
const keyOf = s => plain(s).replace(/\d+/g, '#').replace(/「[^」]*」/g, '「」').trim();
const T = {};
for (let i = 0; i < N; i++) {
  const P = LIFE.create({ seed: 5300 + i * 7919, noWorld: true });
  const g = LIFE.run(P); let r = g.next(), guard = 0;
  while (!r.done && guard++ < 200000) {
    const q = r.value; let a;
    if (q && q.ask && Array.isArray(q.options)) {
      if (!q.sub && !q.input) {
        const k = keyOf(q.ask), set = q.options.map(o => keyOf(Array.isArray(o) ? o[0] : o)).join(' / ');
        const t = T[k] || (T[k] = { n: 0, lives: new Set(), sets: {}, nOpt: [] });
        t.n++; t.lives.add(i); t.sets[set] = (t.sets[set] || 0) + 1; t.nOpt.push(q.options.length);
      }
      a = Math.floor(P.R() * q.options.length); if (q.input) a = null;
    }
    r = g.next(a);
  }
}
const rows = Object.entries(T).map(([k, t]) => ({ k, n: t.n, lives: t.lives.size, kinds: Object.keys(t.sets).length, max: Math.max(...t.nOpt), top: Object.entries(t.sets).sort((a, b) => b[1] - a[1])[0] }))
  .map(r => Object.assign(r, { share: r.top[1] / r.n }));
const fixed = rows.filter(r => r.n >= 4 && r.share >= 0.8 && (ALL || r.max <= 2)).sort((a, b) => b.n - a.n);
const totalN = rows.reduce((a, r) => a + r.n, 0), fixedN = fixed.reduce((a, r) => a + r.n, 0), twoN = Object.values(T).reduce((a, t) => a + t.nOpt.filter(x => x <= 2).length, 0);
console.log(`물음 ${totalN}개 가운데 선택지 둘 이하 ${twoN}개(${(twoN / totalN * 100).toFixed(1)}%), 늘 같은 둘 이하 묶음에 든 물음 ${fixedN}개(${(fixedN / totalN * 100).toFixed(1)}%)`);
console.log(`${N}생, 갈림길 종류 ${rows.length}. 선택지 묶음의 80% 이상이 늘 같은 갈림길${ALL ? '' : '(선택지 둘 이하)'}: ${fixed.length}`);
for (const r of fixed.slice(0, 60)) console.log(`  ${String(r.n).padStart(4)}회 ${String(r.lives).padStart(3)}생  묶음 ${r.kinds}종  「${r.k}」  ${r.top[0].slice(0, 90)}`);
