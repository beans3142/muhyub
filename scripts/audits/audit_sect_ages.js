// 사형제·사문 어른의 나이와 부르는 말이 맞는지 잰다. node scripts/audits/audit_sect_ages.js [생 수] [--auto] [--show]
// 수동 흉내(선택 무작위)로 생을 돌리며, 인연에 사형·사저·사제·사매가 붙는 순간 나와의 나이 차를 본다.
// 같은 배분(같은 스승 아래)인데 열다섯 살 넘게 나는 것은 어색하다(2026-12-09 사용자: 스무 살인데 사형이 마흔여섯).
global.window = global; const ROOT = require('path').join(__dirname, '..', '..');
const html = require('fs').readFileSync(ROOT + '/scripts/lib/base_scripts.html', 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const N = +(process.argv[2] || 60), AUTO = process.argv.includes('--auto'), SHOW = process.argv.includes('--show');
const plain = t => String(t || '').replace(/<[^>]+>/g, '');
const SIB = ['사형', '사저', '사제', '사매'];
let seedR = 12345; const rnd = () => (seedR = (seedR * 1103515245 + 12345) % 2147483648) / 2147483648;
const bad = [], all = []; const byRole = {};
for (let s = 1; s <= N; s++) {
  const P = LIFE.create({ seed: 9000 + s, noWorld: true }); P.auto = AUTO;
  const gen = LIFE.run(P); let r = gen.next(), g = 0; const seen = new Map();
  while (!r.done && g++ < 200000) {
    const v = r.value; let ans; if (v && v.ask) ans = v.input ? '무명' : Math.floor(rnd() * v.options.length);
    r = gen.next(ans);
    for (const n of P.bonds || []) {
      const rel = (n.rels || []).find(x => SIB.includes(x)); if (!rel || seen.has(n)) continue;
      seen.set(n, 1); const gap = (n.age || 0) - P.age; all.push(gap);
      const older = rel === '사형' || rel === '사저';
      const wrong = Math.abs(gap) > 15 || (older && gap < -3) || (!older && gap > 3);
      if (wrong) { const k = `${rel} | ${n.role}`; byRole[k] = (byRole[k] || 0) + 1; const ls = P.log.flatMap(c => c.lines).slice(-4).map(l => plain(l.t)).join(' / ').slice(0, 300); bad.push({ seed: 9000 + s, age: P.age, nAge: n.age, rel, role: n.role, ls }); }
    }
    if (!P.alive) break;
  }
}
console.log(`생 ${N}: 사형제 ${all.length}명, 어색한 나이 ${bad.length}명 (15살 넘게 차이 ${bad.filter(b => Math.abs(b.nAge - b.age) > 15).length}, 사형인데 어림 ${bad.filter(b => /사형|사저/.test(b.rel) && b.nAge < b.age - 3).length}, 사제인데 많음 ${bad.filter(b => /사제|사매/.test(b.rel) && b.nAge > b.age + 3).length})`);
console.log(Object.entries(byRole).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, n]) => `${String(n).padStart(4)}  ${k}`).join('\n'));
if (SHOW) for (const b of bad.slice(0, 30)) console.log(`\n[${b.seed}] 나 ${b.age}세, ${b.rel} ${b.nAge}세 (${b.role})\n  ${b.ls}`);
