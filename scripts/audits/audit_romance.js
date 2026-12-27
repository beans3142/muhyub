// 연애·혼인·잉태를 잰다(2026-12-09). node scripts/audits/audit_romance.js [생 수] [--top] [--auto] [--show]
// 사용자 불만: 천하제일인·명문정파 직계 여자 주인공에게 아무 칼잡이가 짝으로 붙고, 주선은 한참 아래 사람을 잇고,
// 아는 사이도 아닌 사람과 감정선 없이 맺어지며, 홀몸이 아닌 때가 없이 갑자기 아이를 낳는다.
// 수동 흉내(P.auto=false, 선택은 무작위). 출신은 정파 세가 직계, 성별은 여자로 고정한다.
// --top: 열다섯에 화경·명동천하·천하제일인으로 올려(사용자가 겪은 처지) 그 뒤의 짝을 본다.
// 잰 것:
//  1. 짝 후보(마음에 둔 사람·정인·혼약·정혼자·배우자가 처음 된 순간)의 처지와 내 처지의 차(gap = 나 − 상대). 이 도구 안의 같은 셈법을 쓴다.
//  2. 그 사람이 짝이 되기 전에 이미 가까웠는지(벗·사형제·동료·맞수·은인 등, 또는 한 해 넘게 알고 정이 30 넘음)
//  3. 아이가 태어날 때 그 앞 열 달 안에 잉태한 몸(P.preg)이 보였는지
global.window = global; const ROOT = process.env.ROMANCE_ROOT || require('path').join(__dirname, '..', '..'); // ROMANCE_ROOT: 고치기 전 코드(git archive로 푼 곳)를 같은 자로 잴 때
const html = require('fs').readFileSync(ROOT + '/scripts/lib/base_scripts.html', 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const N = +(process.argv[2] || 80), AUTO = process.argv.includes('--auto'), TOP = process.argv.includes('--top'), SHOW = process.argv.includes('--show');
const G = global;
const ORIGINS = G.ORIGINS.filter(o => /직계/.test(o.n) && o.f && (LIFE.facDef(o.f) || {}).t === '정');
const fac = id => { try { return LIFE.facDef(id); } catch (e) { return null; } };
const facByName = n => (G.FACTIONS || []).find(f => f.n === n);
const stageOf = v => LIFE.stageOf(v || 0);
// 처지 셈(도구 안에서만 쓴다. 엔진의 LIFE.LOVE.stand와 따로 둔다: 고치기 전후를 같은 자로 잰다)
function standP(P) {
  const og = P.origin || {}, f = fac(og.f || (og.join || [])[0]);
  const house = f ? (f.prestige || 0) + (/직계/.test(og.n) ? 1 : 0) : 0;
  const mem = P.member && fac(P.member.fid) ? (fac(P.member.fid).prestige || 0) : 0;
  return (P.realm || 0) + stageOf(Math.max(P.fame, 0)) + Math.max(house, mem) + (P.flags.tianxiaWin ? 2 : 0);
}
function standN(n) {
  const f = (n.fid && fac(n.fid)) || (n.org && facByName(n.org)) || null;
  let s = (n.realm || 0) + (n.epithet ? 1 : 0);
  if (f) s += (f.prestige || 0) + (/공자|규수|소가주|가주|장문|장로|후기지수|소저|아가씨|직계|제자/.test(n.role || '') ? 1 : 0);
  if (/가주|장문인|맹주|교주|련주|천하제일/.test(n.role || '')) s += 2;
  return s;
}
const LOVE_R = ['마음에 둔 사람', '정인', '혼약', '정혼자', '배우자'];
const CLOSE_R = ['벗', '의형제', '사형', '사저', '사제', '사매', '동료', '맞수', '은인', '은혜 입은 이', '동문', '수하', '스승'];
const rows = [], births = [], pregs = { seen: 0, lost: 0 };
let seedR = 4242; const rnd = () => (seedR = (seedR * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let s = 1; s <= N; s++) {
  const og = ORIGINS[s % ORIGINS.length];
  const P = LIFE.create({ seed: 9100 + s, noWorld: true, custom: { origin: og.id, sex: 'f' } }); P.auto = AUTO;
  const gen = LIFE.run(P); let r = gen.next(), g = 0;
  const seenLove = new Set(), firstSeen = new Map(), closeOf = new Map(); let lastPreg = -99, wasPreg = false;
  const snap = () => new Map((P.bonds || []).map(b => [b.id, { rels: (b.rels || []).slice(), bond: b.bond || 0, met: b.met }]));
  let before = snap();
  while (!r.done && g++ < 300000) {
    const v = r.value; let ans;
    if (v && v.ask) ans = v.input ? '무명' : Math.floor(rnd() * v.options.length);
    if (TOP && P.age >= 15 && !P._topped) { P._topped = true; P.realm = Math.max(P.realm, 7); P.fame = Math.max(P.fame, 6000000); P.fameMax = Math.max(P.fameMax || 0, P.fame); P.flags.tianxiaWin = true; }
    r = gen.next(ans);
    const t = P.year * 12 + (P.month || 1);
    if (P.preg) { lastPreg = t; if (!wasPreg) pregs.seen++; wasPreg = true; } else wasPreg = false;
    for (const b of P.bonds || []) {
      if (!firstSeen.has(b.id)) firstSeen.set(b.id, P.year);
      for (const rel of (b.rels || []).filter(x => LOVE_R.includes(x))) {
        const key = b.id + '|' + rel; if (seenLove.has(key) || b.id === undefined) continue;
        seenLove.add(key);
        if (!closeOf.has(b.id)) { const pre = before.get(b.id); closeOf.set(b.id, !!pre && (pre.rels.some(x => CLOSE_R.includes(x)) || ((pre.bond || 0) >= 30 && P.year - (pre.met ?? P.year) >= 1))); }
        rows.push({ seed: 9100 + s, id: b.id, y: P.year, age: P.age, rel, role: b.role, name: b.name, sp: standP(P), sn: standN(b), close: closeOf.get(b.id), yrs: P.year - (Math.min(firstSeen.get(b.id), b.met ?? 1e9)), tx: P.flags.tianxiaWin, ask: v && v.ask ? v.ask : '', log: SHOW ? P.log.flatMap(c => c.lines).slice(-5).map(l => String(l.t).replace(/<[^>]+>/g, '')).join(' / ').slice(-500) : '' });
      }
      if ((b.rels || []).includes('자식') && !before.has(b.id) && (b.age || 0) === 0) births.push({ seed: 9100 + s, age: P.age, vis: t - lastPreg <= 12 && lastPreg > 0 });
    }
    before = snap();
    if (!P.alive) break;
  }
}
const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length) : 0;
const pct = (a, b) => b ? `${Math.round(a / b * 100)}%` : '-';
const high = rows.filter(x => x.sp >= 10);
console.log(`생 ${N}${TOP ? ' (--top: 15세에 천하제일인)' : ''}${AUTO ? ' auto' : ' 수동 흉내'}: 짝 후보 ${rows.length}`);
for (const [k, l] of [['전체', rows], ['내 처지 10 이상', high], ['배우자', rows.filter(x => x.rel === '배우자')]]) {
  if (!l.length) continue;
  console.log(`  ${k.padEnd(10)} n=${String(l.length).padStart(4)}  처지 차 평균 ${avg(l.map(x => x.sp - x.sn)).toFixed(1)}  차 6 이상 ${pct(l.filter(x => x.sp - x.sn >= 6).length, l.length)}  상대 처지 7 이상 ${pct(l.filter(x => x.sn >= 7).length, l.length)}  이미 가까웠던 사람 ${pct(l.filter(x => x.close).length, l.length)}`);
}
{ const l = rows.filter(x => x.rel === '정인' || x.rel === '배우자'); console.log(`  정인·배우자가 되기까지 알고 지낸 해 평균 ${avg(l.map(x => x.yrs)).toFixed(1)} · 같은 해에 맺어짐 ${pct(l.filter(x => x.yrs < 1).length, l.length)} (n=${l.length})`); }
{ const l = rows.filter(x => (x.rel === '정인' || x.rel === '배우자') && x.yrs < 1), c = {}; for (const x of l) { const k = `${x.ask || '(묻지 않음)'} / ${x.role}`; c[k] = (c[k] || 0) + 1; } console.log('  같은 해에 맺어진 자리 상위: ' + Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${v}`).join(' · ')); }
{ // 감정선: 마음에 둔 사람이 된 해에서 정인·배우자가 된 해까지
  const k = x => x.seed + '|' + x.id, crush = new Map(rows.filter(x => x.rel === '마음에 둔 사람').map(x => [k(x), x.y]));
  for (const rel of ['정인', '배우자']) { const l = rows.filter(x => x.rel === rel && crush.has(k(x))).map(x => x.y - crush.get(k(x))); console.log(`  마음에 둔 뒤 ${rel}까지 걸린 해 평균 ${avg(l).toFixed(1)} · 그해 바로 ${pct(l.filter(v => v < 1).length, l.length)} (n=${l.length})`); } }
{ const l = rows.filter(x => ['정혼자', '배우자'].includes(x.rel) && x.sp >= 10); console.log(`  처지 10 이상의 정혼자·배우자 처지 차 평균 ${avg(l.map(x => x.sp - x.sn)).toFixed(1)} · 차 6 이상 ${pct(l.filter(x => x.sp - x.sn >= 6).length, l.length)} (n=${l.length})`); }
const byRel = {}; for (const x of rows) { const k = x.rel; (byRel[k] = byRel[k] || []).push(x); }
console.log('  관계별: ' + Object.entries(byRel).map(([k, l]) => `${k} ${l.length}(차 ${avg(l.map(x => x.sp - x.sn)).toFixed(1)}, 가까움 ${pct(l.filter(x => x.close).length, l.length)})`).join(' · '));
const byAsk = {}; for (const x of high) { const k = (x.ask || '(묻지 않음)') + ' / ' + x.role; byAsk[k] = byAsk[k] || { n: 0, gap: [] }; byAsk[k].n++; byAsk[k].gap.push(x.sp - x.sn); }
console.log('  처지 10 이상에서 짝이 붙은 자리(물음 / 역할) 상위:');
console.log(Object.entries(byAsk).sort((a, b) => b[1].n - a[1].n).slice(0, 14).map(([k, o]) => `    ${String(o.n).padStart(3)}  차 ${avg(o.gap).toFixed(1).padStart(5)}  ${k}`).join('\n'));
console.log(`아이 ${births.length}: 태어나기 전 열두 달 안에 잉태한 몸이 보임 ${pct(births.filter(b => b.vis).length, births.length)} · 잉태 시작 ${pregs.seen}`);
const ROLE = (process.argv.find(a => a.startsWith('--role=')) || '').slice(7); // --role=역할 이면 그 역할만, 직전 기록 줄까지
if (SHOW) for (const x of high.filter(x => x.sp - x.sn >= 6 && (!ROLE || x.role === ROLE)).slice(0, 30)) console.log(`  [${x.seed} ${x.age}세] ${x.rel} ${x.role} ${x.name} 나 ${x.sp} 상대 ${x.sn} 가까움 ${x.close} · ${x.ask}${ROLE ? '\n    ' + x.log : ''}`);
