// 생이 얼마나 쉽게 끝나는지 센다: 죽은 까닭, 죽은 나이, 위중한 상처를 넘긴 횟수, 죽음의 문턱 구제 횟수.
// 실행: node tools/audits/audit_death.js [생 수] [--manual]
//   --manual  P.auto=false로 장면 싸움을 타고, 물러날 수 있으면 물러난다(사람이 몸을 사리는 플레이를 흉내)
global.window = global;
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
LIFE.init();
const N = +(process.argv[2] || 200), MANUAL = process.argv.includes('--manual');
const kinds = {}, ages = [], wi = [], sv = [], hurt3 = [], peak = {}, early = { k: 0 }, byRealm = {};
const hits = { hurtCalls: 0, stack3: 0 };
for (let i = 0; i < N; i++) {
  const P = LIFE.create({ seed: 5000 + i * 7919, noWorld: true });
  P.auto = !MANUAL;
  const gen = LIFE.run(P); let r = gen.next(), g = 0;
  while (!r.done && g++ < 40000) {
    const v = r.value; let a;
    if (v && v.ask && Array.isArray(v.options)) {
      const o = v.options.map(x => String(Array.isArray(x) ? x[0] : (x && (x.n || x.t)) || x));
      const j = MANUAL ? o.findIndex(x => /물러난다|달아난다|물러선다|몸을 사리고/.test(x)) : -1;
      a = j >= 0 ? j : Math.floor(P.R() * o.length);
    } else if (v && v.ask) a = 0;
    r = gen.next(a);
  }
  const k = P.causeKind || '?'; kinds[k] = (kinds[k] || 0) + 1; ages.push(P.age);
  const c = P.cnt || {}; wi.push(c.위중n || 0); sv.push(P.saves || 0);
  const pk = LIFE.REALMS[P.peak] || P.peak; peak[pk] = (peak[pk] || 0) + 1;
  (byRealm[pk] = byRealm[pk] || []).push(P.age);
  if (P.age < 40 && k !== 'child') early.k++;
}
const avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1), med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
console.log(`${N}생${MANUAL ? ' (수동 흉내)' : ''}`);
console.log('죽은 까닭:', Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / N).toFixed(1)}%`).join(', '));
console.log('죽은 나이 평균', avg(ages), '중앙', med(ages), '/ 40세 전 죽음(아이 제외)', (100 * early.k / N).toFixed(1) + '%');
console.log('위중한 상처 생당 평균', avg(wi), '최대', Math.max(...wi), '/ 위중 3회 이상 넘긴 생', (100 * wi.filter(x => x >= 3).length / N).toFixed(1) + '%');
console.log('죽음의 문턱 구제 생당', avg(sv));
console.log('최고 경지별 죽은 나이 중앙:', Object.entries(byRealm).map(([k, a]) => `${k} ${a.length}명 ${med(a)}세`).join(', '));
