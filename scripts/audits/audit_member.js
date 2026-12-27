// 소속이 바뀌는 순간을 잰다. node scripts/audits/audit_member.js [생 수] [--auto]
// 수동 흉내(P.auto=false, 선택은 무작위)로 생을 돌리며 P.member·P.force·P.career가 바뀔 때마다
// 그 직전 갈림길(있으면), 바뀌기 전후, 그 세력 사람과 인연이 있었는지, 그 사이 기록 줄을 모은다.
global.window = global; const ROOT = require('path').join(__dirname, '..', '..');
const html = require('fs').readFileSync(ROOT + '/scripts/lib/base_scripts.html', 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const N = +(process.argv[2] || 60), AUTO = process.argv.includes('--auto');
const plain = t => String(t || '').replace(/<[^>]+>/g, '');
const facN = fid => { try { return LIFE.facDef(fid).n; } catch (e) { return String(fid); } };
const memKey = P => P.member ? `${P.member.fid}` : '';
const bondIn = (P, fid) => (P.bonds || []).some(b => b.alive !== false && (b.fid === fid || b.fac === fid || (b.org && b.org === facN(fid))));
const rows = [];
let seedR = 12345; const rnd = () => (seedR = (seedR * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let s = 1; s <= N; s++) {
  const P = LIFE.create({ seed: 7000 + s, noWorld: true }); P.auto = AUTO;
  const gen = LIFE.run(P); let r = gen.next(), g = 0, lastAsk = null, lastPick = null;
  let prev = memKey(P), prevForce = P.force ? P.force.name : '', lines0 = 0;
  const allLines = () => P.log.flatMap(c => c.lines);
  while (!r.done && g++ < 200000) {
    const v = r.value; let ans;
    if (v && v.ask) { lastAsk = v; ans = v.input ? '무명' : Math.floor(rnd() * v.options.length); lastPick = v.input ? ans : (v.options[ans] || [''])[0]; lines0 = allLines().length; }
    const before = memKey(P), hadBond = P.member ? null : null;
    const bonds0 = (P.bonds || []).map(b => ({ fid: b.fid, fac: b.fac, org: b.org, rels: (b.rels || []).slice(), name: b.name }));
    r = gen.next(ans);
    const after = memKey(P);
    if (after !== before) {
      const fid = after || before;
      const knew = after ? bonds0.some(b => b.fid === after || b.fac === after || (b.org && b.org === facN(after))) : null;
      const ls = allLines().slice(Math.max(0, lines0 - 1)).map(l => plain(l.t)).filter(Boolean);
      rows.push({ seed: 7000 + s, age: P.age, from: before ? facN(before) : '-', to: after ? facN(after) : '-', form: P.member ? P.member.form || P.member.kind || '' : '', asked: v && v.ask ? `${v.ask} ▸ ${lastPick}` : (lastAsk ? `(묻지 않음; 직전 물음 ${lastAsk.ask} ▸ ${lastPick})` : '(묻지 않음)'), fame: P.fame, knew, text: ls.slice(-4).join(' / ').slice(0, 260) });
    }
    if (!P.alive) break;
  }
}
const sw = rows.filter(x => x.from !== '-' && x.to !== '-'), join = rows.filter(x => x.from === '-' && x.to !== '-'), leave = rows.filter(x => x.to === '-');
console.log(`생 ${N}: 바뀜 ${rows.length} (들어감 ${join.length}, 옮김 ${sw.length}, 나감 ${leave.length}). 인연 없이 들어감 ${join.filter(x => !x.knew).length}, 인연 없이 옮김 ${sw.filter(x => !x.knew).length}`);
const byAsk = {}; for (const x of rows) { const k = (x.from === '-' ? '들어감' : x.to === '-' ? '나감' : '옮김') + ' | ' + x.asked.replace(/ ▸ .*$/, '').replace(/^\(묻지 않음; 직전 물음 /, '(묻지않음) '); byAsk[k] = (byAsk[k] || 0) + 1; }
console.log(Object.entries(byAsk).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, n]) => `${String(n).padStart(4)}  ${k}`).join('\n'));
if (process.argv.includes('--show')) for (const x of rows.filter(x => x.to !== '-' && !x.knew).slice(0, 40)) console.log(`\n[${x.seed} ${x.age}세] ${x.from} → ${x.to} 명성 ${x.fame}\n  ${x.asked}\n  ${x.text}`);
