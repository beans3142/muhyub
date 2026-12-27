// 만나는 사람의 경지가 내 경지를 따라가는지, 세력·자리를 따르는지 잰다(2026-12-09).
// node scripts/audits/audit_npc_realm.js [생 수=40] [시작 시드=1]
global.window = global;
const path = require('path'), ROOT = process.env.NPC_ROOT || path.join(__dirname, '..', '..');
const html = require('fs').readFileSync(ROOT + '/scripts/lib/base_scripts.html', 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const N = +(process.argv[2] || 40), S0 = +(process.argv[3] || 1);
const rows = [];
LIFE.npcTap = (P, n) => rows.push({ me: P.realm, r: n.realm, role: n.role || '', seat: !!n.seat || !!(LIFE.seatBand && LIFE.seatBand(P, n.role || '')) });
let deaths40 = 0;
for (let s = S0; s < S0 + N; s++) {
  let seed = s * 7919 + 1; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const P = LIFE.create({ seed: s }); P.auto = false;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 300000) { const v = r.value; let a = 0; if (v && v.ask) a = v.input ? '무명' : Math.floor(rnd() * Math.max(1, (v.options || []).length)); r = g.next(a); }
  if (P.age < 40) deaths40++;
}
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '-';
const near = rows.filter(x => Math.abs(x.r - x.me) <= 1).length;
console.log(`사람 ${rows.length}명, 내 경지 ±1: ${pct(near, rows.length)}, 마흔 전 죽음 ${deaths40}/${N}`);
const byMe = {}; for (const x of rows) { const b = byMe[x.me] = byMe[x.me] || []; b.push(x.r); }
for (const k of Object.keys(byMe).sort()) { const a = byMe[k]; console.log(`내 경지 ${k}: 상대 평균 ${(a.reduce((s, v) => s + v, 0) / a.length).toFixed(2)} (${a.length}명)`); }
{ const loose = rows.filter(x => !x.seat), c = {}; for (const x of loose) c[x.role] = (c[x.role] || 0) + 1;
  console.log(`자리 폭이 없는 사람 ${pct(loose.length, rows.length)} — 많은 역할: ${Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => k + ' ' + v).join(', ')}`); }
const pick = [/소림|무당/, /화산|종남|청성|곤륜|남궁|모용/, /무관/, /산적|녹림/, /장로/, /대주|당주|각주/, /현상금/, /칼잡이|낭인/];
for (const re of pick) { const a = rows.filter(x => re.test(x.role)); if (!a.length) continue; const lo = a.filter(x => x.me <= 2), hi = a.filter(x => x.me >= 5); const av = l => l.length ? (l.reduce((s, x) => s + x.r, 0) / l.length).toFixed(2) : '-'; console.log(`${re.source}: 내가 이류 이하일 때 ${av(lo)} (${lo.length}) · 초절정 이상일 때 ${av(hi)} (${hi.length})`); }
