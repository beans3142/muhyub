// 상품 이상 특성이 삶을 실제로 바꾸는가: 같은 seed에서 특성 하나만 붙인 생과 특성 없는 생을 비교한다.
// 실행: node tools/check_trait_impact.js [생 수] [이름 거르기]
global.window = global;
const path = require('path'), fs = require('fs');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine)\/[^"?]+)/g)) require(path.join(__dirname, '..', m[1]));
const LIFE = global.LIFE; LIFE.init();
const N = +(process.argv[2] || 60), only = process.argv[3] || '';
const G = global;
const pool = [...G.TRAITS, ...(G.TRAITS_STORY || []), ...(G.TRAITS_EVENT || []), ...(G.TRAITS_MINOR || [])];
const seen = new Set(), list = pool.filter(t => ['상품', '극품', '천품'].includes(t.tier) && !seen.has(t.n) && seen.add(t.n) && (!only || t.n.includes(only)));
function run(traits) {
  const s = { peak: 0, ilryu: 0, jeol: 0, age: 0, fame: 0, adult: 0, adultPeak: 0, ageIl: [] };
  for (let i = 0; i < N; i++) {
    const P = LIFE.create({ seed: 9000 + i * 7919, noWorld: true, custom: { year: 1450, traits } }); P.auto = true;
    const g = LIFE.run(P); let r = g.next(), k = 0;
    try { while (!r.done && k++ < 1e5) { let a; if (r.value && r.value.ask) a = Math.floor(P.R() * r.value.options.length); r = g.next(a); } } catch (e) { s.err = (s.err || 0) + 1; } // 다른 모듈 오류 한 생이 전체 측정을 멈추지 않게(2026-12-07)
    s.peak += P.peak; s.age += P.age; s.fame += Math.log10(1 + P.fameMax);
    if (P.peak >= 3) s.ilryu++; if (P.peak >= 4) s.jeol++;
    if (P.age >= 30) { s.adult++; s.adultPeak += P.peak; }
  }
  return { peak: s.peak / N, il: 100 * s.ilryu / N, jeol: 100 * s.jeol / N, age: s.age / N, fame: s.fame / N, adultPeak: s.adult ? s.adultPeak / s.adult : 0 };
}
const base = run([]);
const f = (x, d = 2) => x.toFixed(d);
console.log(`기준(특성 없음) ${N}생: 평균 최고 경지 ${f(base.peak)}, 서른 넘긴 생의 평균 ${f(base.adultPeak)}, 일류 이상 ${f(base.il, 0)}%, 절정 이상 ${f(base.jeol, 0)}%, 향년 ${f(base.age, 1)}, 명성(로그) ${f(base.fame)}`);
const rows = [];
for (const t of list) {
  const r = run([t.id]);
  rows.push([t, r, r.adultPeak - base.adultPeak]);
}
rows.sort((a, b) => b[2] - a[2]);
for (const [t, r, d] of rows) console.log(`${t.tier} ${t.n.padEnd(10)} 서른 넘긴 생 경지 ${d >= 0 ? '+' : ''}${f(d)} | 일류+ ${f(r.il, 0)}% 절정+ ${f(r.jeol, 0)}% 향년 ${f(r.age, 1)} 명성 ${f(r.fame)} | ${JSON.stringify(t.fx || {}).slice(0, 70)}`);
