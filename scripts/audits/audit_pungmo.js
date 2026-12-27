// 풍모가 여는 사건이 한 생에 몇 번 오는지 잰다(2026-12-09). node scripts/audits/audit_pungmo.js [생 수] [--auto]
// 풍모 사건 = 조건(need.cond)에 풍모:상/하·st:풍모 가 들어간 사건 + 새 풍모 사건(pm_). 일인전승 사건(ij_)도 함께 센다
// 풍모 구간(하 <38, 중, 상 >=72)별로 생마다 몇 번 겪었는지 평균을 낸다
global.window = global; const ROOT = require('path').join(__dirname, '..', '..');
const html = require('fs').readFileSync(ROOT + '/scripts/lib/base_scripts.html', 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const N = +(process.argv[2] || 60), AUTO = process.argv.includes('--auto'), SEED = +((process.argv.find(a => /^--seed=/.test(a)) || '--seed=9100').slice(7));
const condOf = t => String((t.need && t.need.cond) || '');
const isPm = t => /풍모:|st:풍모/.test(condOf(t)) || /^pm_/.test(t.id || '');
const PM = new Set(LIFE.TPL.filter(isPm).map(t => t.id));
const PMHI = new Set(LIFE.TPL.filter(t => /풍모:상|st:풍모/.test(condOf(t)) || /^pm_/.test(t.id || '')).map(t => t.id));
let seedR = 4242; const rnd = () => (seedR = (seedR * 1103515245 + 12345) % 2147483648) / 2147483648;
const B = { 하: [], 중: [], 상: [] }, byId = {}, ij = { lives: 0, met: 0, heirs: 0, ids: {} };
for (let s = 1; s <= N; s++) {
  const P = LIFE.create({ seed: SEED + s, noWorld: true }); P.auto = AUTO;
  const pm0 = P.apt.풍모;
  const gen = LIFE.run(P); let r = gen.next(), g = 0;
  while (!r.done && g++ < 200000) { const v = r.value; let ans; if (v && v.ask) ans = v.input ? '무명' : Math.floor(rnd() * v.options.length); r = gen.next(ans); }
  const pmE = P.apt.풍모; const lv = pmE >= 72 ? '상' : pmE < 38 ? '하' : '중';
  let n = 0, nh = 0; for (const [id, c] of Object.entries(P.used || {})) { if (PM.has(id)) { n += c; byId[id] = (byId[id] || 0) + c; } if (PMHI.has(id)) nh += c; }
  const pmx = Object.keys(P.used || {}).filter(id => /^pm_/.test(id)).length;
  B[lv].push({ n, nh, pmx });
  const ijs = Object.keys(P.used || {}).filter(id => /^ij_/.test(id)); for (const id of ijs) ij.ids[id] = (ij.ids[id] || 0) + 1;
  if (ijs.length) ij.lives++;
  if (P.flags && P.flags.ijMet) ij.met++;
  if (P.flags && P.flags.ijHeir) ij.heirs++; if (P.ij) { const k = (P.ij.step || '?') + (P.ij.why ? ':' + P.ij.why : '') + (P.alive ? '' : '(사망)'); ij.ids[k] = (ij.ids[k] || 0) + 1; }
}
const avg = (l, k) => l.length ? (l.reduce((a, x) => a + x[k], 0) / l.length).toFixed(2) : '-';
console.log(`풍모 사건 종류 ${PM.size} (풍모 상 쪽 ${PMHI.size})`);
for (const k of ['하', '중', '상']) console.log(`풍모 ${k}: 생 ${B[k].length}, 풍모 사건 평균 ${avg(B[k], 'n')}회, 그중 풍모 상 쪽 ${avg(B[k], 'nh')}회, 새 pm_ 사건 ${avg(B[k], 'pmx')}종`);
console.log(`일인전승: 사건을 겪은 생 ${ij.lives}/${N}, 은거고수를 만난 생 ${ij.met}/${N}, 전인이 된 생 ${ij.heirs}/${N}`, JSON.stringify(ij.ids));
console.log(Object.entries(byId).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, n]) => `${String(n).padStart(4)} ${k}`).join('\n'));
