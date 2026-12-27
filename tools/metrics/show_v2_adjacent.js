require('../../v2/combat/engine/conditions.js');
// ver 2 「주연 곁의 삶」 검사(2026-12-10 사용자): 메인스토리 주연들 곁에서 산 삶이 실제로 나오는가.
// 한 생마다 전쟁에 몇 번 나갔는지(명·초빙·보조), 용봉지회에서 어디까지 갔는지, 삼신단천을 보았는지·거기서 죽었는지·막았는지,
// 주연(인물 문서 lives·cast에 오른 사람)을 몇 명 만났는지, 이름이 기록에 몇 번 오르는지를 센다. 가장 메인스트림에 가까운 생 몇을 요약해 보인다.
// 실행: node tools/metrics/show_v2_adjacent.js [생 수] [--long] [--show N] [--gifted]
// --gifted: 큰 문파(화산·소림·남궁·당가) 출신에 근골·오성 85, 특성 천무지체로 태어난 주인공만 굴린다(2026-12-10 사용자: 「특성이나 수치로 자라난 세계로 테스트」)
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { if (!/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) continue; require(path.join(root, m[1])); }
LIFE.init();
const N = +(process.argv[2] || 48), SHOW = process.argv.includes('--show') ? +process.argv[process.argv.indexOf('--show') + 1] : 3;
if (process.argv.includes('--long')) { const o = LIFE.AF.save; LIFE.AF.save = function (P) { return P.age < 60 ? true : o.apply(this, arguments); }; }
const GIFTED = process.argv.includes('--gifted'), GIFT_STARTS = ['jeong', 'shaolin', 'namgung', 'tang'];
const LEADS = (global.V2_PEOPLE || []).filter(p => /lives|cast/.test(p.src || ''));
const LEAD_NAMES = new Set(LEADS.map(p => p.name)), LEAD_ID = new Set(LEADS.map(p => p.id));
const rows = [];
for (let i = 0; i < N; i++) {
  const start = GIFTED ? GIFT_STARTS[i % 4] : V2.START_IDS[i % 12], P = V2.create(Object.assign({ seed: 8800 + i * 7919, start }, GIFTED ? { custom: { apt: { 근골: 85, 오성: 85, 기연: 70 }, traits: ['b_0'] } } : {})); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 90000) { const v = r.value; r = g.next(v && v.ask ? (v.input ? null : LIFE.autoPick(P, v.options || [], P.R)) : undefined); }
  const lines = []; for (const L of P.log) for (const l of L.lines || []) if (typeof l.t === 'string') lines.push({ y: L.year || (L.age != null ? P.start.y + L.age : 0), t: l.t });
  const all = lines.map(l => l.t).join('\n');
  const war = (P.v2.heard || []).filter(h => h.how === 'order' || h.how === 'invite').length, sup = P.v2.support || 0;
  let yb = 99; for (const m of all.matchAll(/(\d+)강에서 [^\n]*?졌다/g)) yb = Math.min(yb, +m[1]); if (/용봉지회에서 우승했다/.test(all)) yb = 1;
  const ybN = (all.match(/용봉지회 (예선|본선)|용봉지회에 나갔|용봉지회가 낙양에서 열렸다/g) || []).length;
  const dan = /단천협에서 삼신의 동귀어진에 휩쓸려 죽었다/.test(all) ? '죽음' : /세 신 사이로 뛰어들었다/.test(all) ? '막음' : /그 빛을 보았다/.test(all) ? '목격' : /단천협/.test(all) ? '소식' : '-';
  const met = new Set((P.bonds || []).filter(b => b.v2id && LEAD_ID.has(b.v2id)).map(b => b.name));
  const named = new Set(); for (const n of LEAD_NAMES) if (all.includes(n)) named.add(n);
  const score = war * 3 + sup + (yb <= 8 ? 6 : yb <= 32 ? 3 : 0) + (dan === '목격' || dan === '죽음' ? 6 : dan === '막음' ? 10 : 0) + met.size * 2 + named.size * 0.3;
  rows.push({ start, seed: 8800 + i * 7919, end: P.start.y + P.age, age: P.age, war, sup, yb, dan, met: [...met], named: named.size, score, member: P.member ? LIFE.facDef(P.member.fid).n : '-', P, lines });
}
console.log("용봉 결과 분포", JSON.stringify(rows.reduce((a, r) => (a[r.yb] = (a[r.yb] || 0) + 1, a), {})));
const pct = f => Math.round(100 * rows.filter(f).length / rows.length) + '%';
console.log(`${rows.length}생 (${process.argv.includes('--long') ? '예순 전 죽지 않음' : '보통'}${GIFTED ? ', 천무지체·큰 문파' : ''})`);
console.log(`전쟁에 명·초빙으로 한 번 이상 나간 생 ${pct(r => r.war > 0)}, 두 번 이상 ${pct(r => r.war >= 2)}, 뒷일(보조)만 ${pct(r => r.war === 0 && r.sup > 0)}`);
console.log(`용봉지회 32강 이상 ${pct(r => r.yb <= 32)}, 8강 이상 ${pct(r => r.yb <= 8)}, 우승 ${pct(r => r.yb === 1)}`);
console.log(`삼신단천: 목격 ${pct(r => r.dan === '목격')}, 거기서 죽음 ${pct(r => r.dan === '죽음')}, 막음 ${pct(r => r.dan === '막음')}, 소식으로만 ${pct(r => r.dan === '소식')}`);
console.log(`주연을 직접 만난 생 ${pct(r => r.met.length > 0)}, 셋 이상 ${pct(r => r.met.length >= 3)}; 기록에 주연 이름이 오른 평균 ${(rows.reduce((a, r) => a + r.named, 0) / rows.length).toFixed(1)}명`);
for (const r of rows.sort((a, b) => b.score - a.score).slice(0, SHOW)) {
  console.log(`\n■ ${r.start} 시드 ${r.seed} · ${r.member} · ${r.end}년(${r.age}세)에 끝 · 전쟁 ${r.war} 보조 ${r.sup} · 용봉 ${r.yb === 99 ? '-' : r.yb === 1 ? '우승' : r.yb + '강'} · 단천 ${r.dan} · 만난 주연 ${r.met.join(', ') || '-'}`);
  for (const l of r.lines.filter(l => /용봉지회|단천|명이 내려왔다|초빙|전선|삼신|맹주|교주|련주|검신|도신|권신|우승|강에서|결의|혼례|사부|스승/.test(l.t) && l.y >= 1500).slice(0, 26)) console.log(`  ${l.y} ${l.t.slice(0, 120)}`);
}
