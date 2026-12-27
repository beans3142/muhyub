// ver 2 메인스트림 점검: 여러 생을 자동으로 굴려, 큰 사건이 일어난 몫과 주인공에게 닿은 길(소문·명·초빙·그 자리)을 센다.
// 실행: node scripts/metrics/v2_mainstream.js [생 수] [--long]  (--long: 예순 전에는 죽지 않게 해 1512년 뒤까지 본다)
global.window = global;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { if (/ui\/core\.js$|(^|\/)ui(-pre)?\.js$/.test(m[1])) continue; require(path.join(root, m[1])); }
LIFE.init();
const N = +(process.argv[2] || 80), starts = V2.START_IDS;
if (process.argv.includes('--long')) { const o = LIFE.AF.save; LIFE.AF.save = function (P) { return P.age < 60 ? true : o.apply(this, arguments); }; }

const KEY = ['war1', 'tongguan_fall', 'sado_war', 'dancheon', 'tianshan_raid', 'court_intervenes', 'tourney_1538'];
const ev = {}, by = {}, alive1520 = {}, broken = {};
for (let i = 0; i < N; i++) {
  const start = starts[i % starts.length], P = V2.create({ seed: 7700 + i * 7919, start }); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 60000) { const v = r.value; r = g.next(v && v.ask ? (v.input ? null : LIFE.autoPick(P, v.options || [], P.R)) : undefined); }
  const X = P.world.v2;
  for (const f of X.fired) ev[f.id] = (ev[f.id] || 0) + 1;
  for (const b of X.broken) broken[b.k] = (broken[b.k] || 0) + 1;
  const s = by[start] = by[start] || { n: 0, at1520: 0, order: 0, invite: 0, present: 0, rumor: 0, support: 0, member: {} };
  s.n++;
  if (P.year >= 1512) { s.at1520++; const m = P.v2.memberAt1520 || '-'; s.member[m] = (s.member[m] || 0) + 1; }
  for (const h of P.v2.heard) if (KEY.includes(h.id)) s[h.how] = (s[h.how] || 0) + 1;
  s.support += P.v2.support || 0; s.haul = (s.haul || 0) + (P.v2.haul || 0);
}
console.log(`${N}생`);
console.log('큰 사건이 일어난 몫:', KEY.map(id => `${id} ${Math.round(100 * (ev[id] || 0) / N)}%`).join(' · '));
console.log('주인공이 바꾼 일:', JSON.stringify(broken));
for (const [st, s] of Object.entries(by)) console.log(`${st}: ${s.n}생, 1512년(개전)까지 산 생 ${s.at1520} | 주요 사건이 닿은 길: 명 ${s.order}, 초빙 ${s.invite || 0}, 그 자리 ${s.present || 0}, 소문 ${s.rumor || 0}, 뒷일 ${s.support} | 1520년 소속 ${JSON.stringify(s.member)}`);
