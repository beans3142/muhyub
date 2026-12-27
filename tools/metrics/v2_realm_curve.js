// 재능·투자·특성 집단별 경지 성장 곡선(v2 생을 자동으로 굴린다). 80세 전에는 죽지 않게 한다(목숨의 운이 아니라 성장만 본다).
//   node tools/metrics/v2_realm_curve.js [N=30] [집단,...] [--rows]
// 집단(시뮬레이션 쪽에서 강제한 것):
//   A  평범: 근골·오성 35~55(하위~중간), 시작 il·il_s·river·nokrim. 문파·세가·마교에 들면 그해에 내보낸다(무소속 또는 흑도 방회·표국 졸개로 산다).
//   B  투자형: 근골·오성 35~50, 시작 namgung·tang·jeong·shaolin. 열두 살까지 소속이 없으면 그 문파에 넣고, 그 뒤 소속을 바꾸거나 잃으면 되돌린다. 열넷~예순 사이 해마다 반 확률로 영약 한 알(경지에 맞는 품).
//   C  명문 상위 재능: 근골·오성 75~85(상위 약 10%), B와 같은 시작·소속 강제, 지체 특성은 뺀다. 영약 강제 없음.
//   D1 천무지체·요인 다: 천무지체를 넣고 B와 같은 소속·영약 강제. 전쟁은 소속을 따라 저절로 나간다.
//   D2 천무지체·요인 없음: 천무지체, 시작 il·il_s, 문파·세가에 들면 내보낸다. 영약 강제 없음.
//   D3 천무지체·은거: D2에 더해 열여섯부터 강호와 연을 끊고(quiet) 생업에 눌러앉는다.
//   (D 집단의 근골·오성은 40~70으로 굴리고, 천무지체 자체가 재목이다.)
// 경지·단계 도달 나이는 매 걸음 뒤 P.realm·P.stage를 본다. 머리줄의 특성 몫은 80세 때 지닌 특성(무재: 검재·도재·권재·창재와 그 거듭난 검심 등, 합일: 신검합일·인도합일 등, 외공: 금강불괴·도검불침)이다.
// 결과: artifacts/realm-curve/before.txt(고치기 전), after.txt(고친 뒤). 여섯 집단을 따로 돌리면 빠르다: node tools/metrics/v2_realm_curve.js 30 A --rows
require(process.cwd() + '/v2/combat/engine/conditions.js');
global.window = global; const fs = require('fs'), path = require('path');
const html = fs.readFileSync('v2/index.html', 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const s = m[1]; if (!/^(data|engine|v2\/data|v2\/engine)\//.test(s)) continue; require(path.resolve(s)); }
LIFE.init(); const o = LIFE.AF.save; LIFE.AF.save = function (P) { return P.age < 80 ? true : o.apply(this, arguments); };
const args = process.argv.slice(2), ROWS = args.includes('--rows');
const pos = args.filter(a => !a.startsWith('--'));
const N = +pos[0] || 30, WANT = (pos[1] || 'A,B,C,D1,D2,D3').split(',');
const pool = [].concat(...Object.keys(global).filter(k => /TRAIT/.test(k) && Array.isArray(global[k])).map(k => global[k]));
const TMJ = pool.find(t => t && t.n === '천무지체');
const I = LIFE._in;
const FAMOUS = new Set(['namgung', 'tang', 'huashan', 'shaolin', 'wudang', 'emei', 'kunlun', 'kongtong', 'diancang', 'qingcheng', 'zhongnan', 'hebei_peng', 'peng', 'moyong', 'zhuge', 'hwangbo', 'murimmeng']);
const isFamous = fid => { const f = I.facDef(fid); return !!f && f.t === '정' && (FAMOUS.has(fid) || (f.prestige || 0) >= 2 || ['sect', 'clan'].includes(f.lad) && (f.prestige || 0) >= 2); };
const GROUPS = {
  A: { starts: ['il', 'il_s', 'river', 'nokrim'], apt: [35, 55], noSect: true },
  B: { starts: ['namgung', 'tang', 'jeong', 'shaolin'], apt: [35, 50], member: true, pills: true },
  C: { starts: ['namgung', 'tang', 'jeong', 'shaolin'], apt: [75, 85], member: true, noBody: true },
  D1: { starts: ['namgung', 'tang', 'jeong', 'shaolin'], apt: [40, 70], member: true, pills: true, tmj: true },
  D2: { starts: ['il', 'il_s'], apt: [40, 70], noFamous: true, noMember: true, tmj: true },
  D3: { starts: ['il', 'il_s'], apt: [40, 70], noFamous: true, noMember: true, tmj: true, quiet: true },
};
const HOME = { namgung: 'namgung', tang: 'tang', jeong: 'huashan', shaolin: 'shaolin' };
const R = ['범', '삼', '이', '일', '절', '초', '화', '현', '생'], SG = ['초입', '완숙', '극'];
function life(g, G, i) {
  const seed = 9100 + i * 7919 + g.charCodeAt(0) * 131 + (g.length > 1 ? +g[1] * 17 : 0);
  let s = seed; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pick5 = ([a, b]) => Math.round((a + rnd() * (b - a)) / 5) * 5;
  const start = G.starts[i % G.starts.length];
  const P = V2.create({ seed, start, custom: { apt: { 근골: pick5(G.apt), 오성: pick5(G.apt), 심성: pick5([40, 60]) } } }); P.auto = true;
  const gen = LIFE.run(P); let r = gen.next(); const apt0 = P.apt.근골 + '/' + P.apt.오성;  let k = 0, inj = false, lastY = P.year;
  const at = {}, st = {}; let pills = 0, kicked = 0, homeM = null;
  while (!r.done && k++ < 150000) {
    if (G.tmj && !inj && P.traits && P.traits.length) { P.traits.push(JSON.parse(JSON.stringify(TMJ))); inj = true; }
    if (G.noBody && P.traits) P.traits = P.traits.filter(t => !(t.c === '지체' && t.good === 1));
    if (P.year !== lastY) {
      lastY = P.year;
      if (G.member && P.age >= 12 && !P.member) { I.join(P, HOME[start], '입문', 0, '속가제자'); }
      if ((G.noFamous && P.member && isFamous(P.member.fid)) || (G.noSect && P.member && ['sect', 'clan', 'demon'].includes((I.facDef(P.member.fid) || {}).lad)) || (G.noMember && P.member)) { P.member = null; kicked++; }
      if (G.member && homeM && (!P.member || P.member.fid !== homeM.fid)) P.member = homeM;
      if (G.member && P.member && P.member.fid === HOME[start]) homeM = P.member;
      if (G.quiet && P.age >= 16 && !P.flags.quiet) { P.flags.quiet = P.year; P.plan = '생업'; }
      if (G.pills && P.age >= 14 && P.age <= 60 && rnd() < 0.5) { const q = P.realm < 3 ? '하품' : P.realm < 5 ? '중품' : '상품'; try { I.givePill(P, q, null, null); pills++; } catch (e) { } }
    }
    const v = r.value; r = gen.next(v && v.ask && v.options && !v.input ? LIFE.autoPick(P, v.options, P.R) : null);
    if (P.realm && at[P.realm] == null) at[P.realm] = P.age;
    const key = P.realm * 3 + (P.stage || 0); if (P.realm >= 4 && st[key] == null) st[key] = P.age;
  }
  return { g, start, apt: apt0, at, st, end: P.realm, endSt: P.stage || 0, age: P.age, pills, fights: P.fights || 0, real: Math.round(P.real || 0), mem: P.member ? P.member.fid : '-', tr: P.traits.map(t => t.n), tmj: P.traits.some(t => t.n === '천무지체'), kicked };
}
const q = (a, p) => { if (!a.length) return '-'; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
const out = [];
for (const g of WANT) {
  const G = GROUPS[g]; if (!G) continue; const rows = [];
  for (let i = 0; i < N; i++) rows.push(life(g, G, i));
  out.push(`== ${g} (n=${N}) 끝 경지: ` + [1, 2, 3, 4, 5, 6, 7, 8].map(n => `${R[n]} ${Math.round(100 * rows.filter(x => x.end === n).length / N)}%`).filter(t => !/ 0%$/.test(t)).join(' · ')
    + ` | 특성 무재 ${Math.round(100 * rows.filter(x => x.tr.some(n => /^(검재|도재|권재|창재|검심|도심|권심|창심)$/.test(n))).length / N)}% · 싸움 감각 ${Math.round(100 * rows.filter(x => x.tr.some(n => /^(싸움 감각|전장의 감)$/.test(n))).length / N)}% · 합일 ${Math.round(100 * rows.filter(x => x.tr.some(n => /합일|권의일체/.test(n))).length / N)}% · 외공 ${Math.round(100 * rows.filter(x => x.tr.some(n => /^(금강불괴|도검불침)$/.test(n))).length / N)}% · 오기조원 ${Math.round(100 * rows.filter(x => x.tr.includes('오기조원')).length / N)}%`
    + ` | 실전 중앙 ${q(rows.map(x => x.real), 0.5)} 싸움 중앙 ${q(rows.map(x => x.fights), 0.5)} 영약 중앙 ${q(rows.map(x => x.pills), 0.5)}`);
  for (let n = 3; n <= 8; n++) {
    const a = rows.map(x => x.at[n]).filter(v => v != null);
    if (!a.length) { out.push(`  ${R[n]}: 도달 0%`); continue; }
    out.push(`  ${R[n]}: 도달 ${Math.round(100 * a.length / N)}% · 중앙 ${q(a, 0.5)}세 · 빠른 10% ${q(a, 0.1)}세 · 30세 전 ${Math.round(100 * a.filter(v => v < 30).length / N)}%`);
  }
  for (const [nm, key] of [['초절정 완숙', 16], ['초절정 극', 17], ['화경 완숙', 19]]) { const a = rows.map(x => x.st[key]).filter(v => v != null); if (a.length) out.push(`  ${nm}: 도달 ${Math.round(100 * a.length / N)}% · 중앙 ${q(a, 0.5)}세 · 30세 전 ${Math.round(100 * a.filter(v => v < 30).length / N)}%`); }
  if (ROWS) for (const x of rows) out.push(`   ${x.start} apt ${x.apt} ${x.mem} 끝 ${R[x.end]}${x.end >= 4 ? SG[x.endSt] : ''} 실전 ${x.real} 싸움 ${x.fights} 영약 ${x.pills} | ` + [3, 4, 5, 6, 7, 8].map(n => R[n] + (x.at[n] ?? '-')).join(' '));
  console.log(out.join('\n')); out.length = 0;
}
