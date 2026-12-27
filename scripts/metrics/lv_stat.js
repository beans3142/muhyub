// 같은 선택지가 처지에 따라 몇 가지 꼴로 보이는지 잰다(src/engine/events/labelvar.js).
// 실제 생에서 나온 사건 물음의 선택지마다, 처지 표본(나이 다섯 × 상대 경지 차 아홉 × 사이 셋 × 몸 상태 둘)을 돌며 나올 수 있는 꼴을 모두 모아 센다.
// 실행: node scripts/metrics/lv_stat.js [생 수]
global.window = global; global.addEventListener = () => {}; global.document = undefined;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { if (/^src\/(ui|combat\/shared)/.test(m[1])) continue; try { require(path.join(root, 'v2', m[1])); } catch (e) { try { require(path.join(root, m[1].replace(/^\.\.\//, ''))); } catch (e2) {} } }
LIFE.init();
const N = +process.argv[2] || 2, strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').trim();
const LV = LIFE.LV, qs = [];
const d0 = LV.dressQ; LV.dressQ = function (P, q) { if (qs.length < 400 && !q.sub) qs.push({ q, who: q.who || null }); return d0.apply(this, arguments); };
for (let i = 0; i < N; i++) {
  const P = V2.create({ seed: 7100 + i * 7919, start: V2.START_IDS[(i * 3) % V2.START_IDS.length] }); P.auto = false;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 60000) { const v = r.value; let a = null; if (v && v.ask) { a = v.input ? null : LIFE.autoPick(P, v.options || [], P.R); if (v.options && v.options[a] && v.options[a].back) a = 0; } r = g.next(a); }
}
LV.dressQ = d0;
const states = [];
for (const age of [10, 18, 28, 45, 68]) { const P = V2.create({ seed: 8800 + age, start: V2.START_IDS[age % V2.START_IDS.length] }); P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && k++ < 90000 && P.alive && P.age < age) r = g.next(0); if (P.alive) { P.auto = false; states.push(P); } }
const per = [], seen = new Set();
for (const { q } of qs) for (const o of q.options || []) {
  const l = strip(Array.isArray(o) ? o[0] : o); if (!l || seen.has(l) || /^["“「(←◆]|…$| — /.test(l)) continue; seen.add(l);
  const all = new Set();
  for (const P of states) for (const dr of [-4, -3, -2, -1, 0, 1, 2, 3, 5]) for (const bond of [-30, 20, 70]) for (const hurt of [0, 2]) {
    const n = q.who ? Object.assign(Object.create(Object.getPrototypeOf(q.who)), q.who, { realm: Math.max(0, (P.realm || 0) - dr), bond, alive: true }) : null;
    const h0 = P.hurt; P.hurt = hurt;
    try { for (const f of LV.forms(P, Object.assign({}, q, { who: n }), l)) all.add(f); } catch (e) { /* 표본 처지에서 못 셈 */ }
    P.hurt = h0;
  }
  per.push({ l, k: all.size, ex: [...all].slice(0, 6) });
}
const ks = per.map(x => x.k), avg = ks.reduce((a, b) => a + b, 0) / Math.max(1, ks.length);
console.log(`선택지 ${per.length} · 꼴 평균 ${avg.toFixed(1)} · 최소 ${Math.min(...ks)} · 최대 ${Math.max(...ks)} · 둘 미만 ${ks.filter(k => k < 2).length}`);
for (const x of per.sort((a, b) => a.k - b.k).slice(0, 5)) console.log(`  적음 ${x.k}: ${x.ex.join(' / ')}`);
for (const x of per.sort((a, b) => b.k - a.k).slice(0, 3)) console.log(`  많음 ${x.k}: ${x.ex.join(' / ')}`);
