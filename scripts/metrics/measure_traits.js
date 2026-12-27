// 특성 하나가 삶을 얼마나 바꾸나: 같은 seed로 특성 하나만 붙인 생과 특성 없는 생을 견준다(마흔한 살까지).
// 스무 살·마흔 살의 경지 평균(그 나이까지 산 생만), 싸움 승률(이긴 수 ÷ 싸운 수), 마흔까지 산 몫, 스무 살의 세부 능력치 몇 가지, 주화입마를 겪은 생의 몫.
// 실행: node scripts/metrics/measure_traits.js [생 수=60] [이름 거르기(쉼표)] [--json 파일]
global.window = global;
const path = require('path'), fs = require('fs');
const R = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(R, 'scripts', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(path.join(R, m[1]));
const L = global.LIFE; L.init();
const args = process.argv.slice(2), jx = args.indexOf('--json'), jsonOut = jx >= 0 ? args.splice(jx, 2)[1] : null;
const N = +(args[0] || 60), only = (args[1] || '').split(',').filter(Boolean);
const G = global, pool = [...G.TRAITS, ...G.TRAITS_MINOR];
const BDK = ['반사신경', '지구력', '골강도', '근막', '내력 순환', '기감', '관절 가동', '통증 내성'];
function run(ids) {
  const s = { r20: 0, n20: 0, r40: 0, n40: 0, w: 0, f: 0, bd: Object.fromEntries(BDK.map(k => [k, 0])), nb: 0, dev: 0, hurt: 0 };
  for (let i = 0; i < N; i++) {
    const P = L.create({ seed: 9000 + i * 7919, noWorld: true, custom: { year: 1450, traits: ids } }); P.auto = true;
    const g = L.run(P); let r = g.next(), k = 0, a20 = false;
    while (!r.done && k++ < 2e5) {
      if (!a20 && P.age >= 20) { a20 = true; s.r20 += P.realm; s.n20++; if (L.BS) { s.nb++; for (const k2 of BDK) s.bd[k2] += L.BS.v(P, k2); } }
      if (P.age > 40) break;
      let a; if (r.value && r.value.ask) a = Math.floor(P.R() * r.value.options.length); r = g.next(a);
    }
    if (P.age >= 40 && P.alive !== false) { s.r40 += P.realm; s.n40++; }
    s.w += P.wins || 0; s.f += P.fights || 0; 
    s.hurt += (P.wounds || []).reduce((a, w) => a + (w.lv || 0), 0);
    if (P.log.some(c => c.lines.some(l => typeof l.t === 'string' && l.t.includes('<b>주화입마</b>')))) s.dev++;
  }
  return { r20: s.r20 / Math.max(1, s.n20), r40: s.r40 / Math.max(1, s.n40), live40: s.n40 / N, dev: s.dev / N, win: s.f ? s.w / s.f : 0, fights: s.f / N, bd: Object.fromEntries(BDK.map(k => [k, s.bd[k] / Math.max(1, s.nb)])) };
}
const f = (x, d = 2) => (x >= 0 ? '+' : '') + x.toFixed(d);
const base = run([]);
console.log(`기준 ${N}생: 20세 경지 ${base.r20.toFixed(2)}, 40세 경지 ${base.r40.toFixed(2)}, 40까지 삶 ${(base.live40 * 100).toFixed(0)}%, 승률 ${(base.win * 100).toFixed(1)}% (생당 ${base.fights.toFixed(1)}번), 주화입마 ${(base.dev * 100).toFixed(0)}%, 20세 세부 ${BDK.map(k => k + ' ' + base.bd[k].toFixed(0)).join(' ')}`);
const seen = new Set(), list = pool.filter(t => !seen.has(t.n) && seen.add(t.n) && (!only.length || only.some(o => t.n === o || t.id === o)));
const rows = [];
for (const t of list) {
  const r = run([t.id]);
  const d = { n: t.n, tier: t.tier, r20: r.r20 - base.r20, r40: r.r40 - base.r40, live: r.live40 - base.live40, win: r.win - base.win, dev: r.dev - base.dev, bd: Object.fromEntries(BDK.map(k => [k, r.bd[k] - base.bd[k]])) };
  rows.push(d);
  const bds = BDK.filter(k => Math.abs(d.bd[k]) >= 3).map(k => `${k}${f(d.bd[k], 0)}`).join(' ');
  console.log(`${t.tier} ${t.n.padEnd(9)} 20세 ${f(d.r20)} 40세 ${f(d.r40)} 승률 ${f(d.win * 100, 1)}%p 40생존 ${f(d.live * 100, 0)}%p 주화입마 ${f(d.dev * 100, 0)}%p | 20세 세부 ${bds}`);
}
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ N, base, rows }, null, 1));
