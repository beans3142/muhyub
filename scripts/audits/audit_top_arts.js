// 문파·세가·마교의 절세·신공을 누가 어떤 자리에서 어떤 경로로 받는지 잰다. node scripts/audits/audit_top_arts.js [생 수] [--show]
// 2026-12-09 사용자: 대표 무공은 일대제자부터, 진산 심공은 장문급. 화산만이 아니라 모든 세력에서 맞는지 본다.
global.window = global; const ROOT = require('path').join(__dirname, '..', '..');
const html = require('fs').readFileSync(ROOT + '/scripts/lib/base_scripts.html', 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const N = +(process.argv[2] || 120), SHOW = process.argv.includes('--show');
const plain = t => String(t || '').replace(/<[^>]+>/g, '');
let seedR = 999; const rnd = () => (seedR = (seedR * 1103515245 + 12345) % 2147483648) / 2147483648;
const GR = ['삼류', '이류', '일류', '상승', '절세', '신공'];
const rows = [];
for (let s = 1; s <= N; s++) {
  const P = LIFE.create({ seed: 61000 + s, noWorld: s % 3 === 0 }); P.auto = false;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 200000) {
    const v = r.value; let a; if (v && v.ask) a = v.input ? '무명' : Math.floor(rnd() * v.options.length);
    const had = new Set(P.arts.map(x => x.def.n)); const n0 = P.log.flatMap(c => c.lines).length;
    const mem = P.member ? Object.assign({}, P.member) : null, leader = P.flags.leader;
    r = g.next(a);
    for (const x of P.arts) if (!had.has(x.def.n) && GR.indexOf(x.def.g) >= 4 && x.def.f && x.def.f !== 'own') {
      const f = global.FACTIONS.find(y => y.id === x.def.f); if (!f) continue;
      const mine = mem && mem.fid === f.id;
      const src = P.log.flatMap(c => c.lines).slice(n0).map(l => plain(l.t)).find(l => l.includes(x.def.n)) || '';
      const tier = LIFE.T.artTier(x.def);
      const T0 = (P.bonds || []).find(b => (b.rels || []).includes('스승') && (b.fid === f.id || b.org === f.n));
      rows.push({ seed: 61000 + s, age: P.age, art: x.def.n, g: x.def.g, tier, fac: f.n, lad: f.lad, mine, gen: mem && mem.gen, kind: mem && mem.kind, rank: mem && mem.rank, disc: mem && mem.disc, leader: leader === f.id, master: T0 ? T0.role : '', src: src.slice(0, 120) });
    }
    if (!P.alive) break;
  }
}
const sum = {}; for (const x of rows) { const k = `${x.mine ? '내 세력' : '바깥'} | ${x.lad} | ${x.tier} | ${x.mine ? (x.leader ? '수장' : x.lad === 'sect' ? '대' + (x.gen || '?') + ' ' + (x.disc || '') : (x.kind || '') + ' r' + x.rank) : ''}`; sum[k] = (sum[k] || 0) + 1; }
console.log(`생 ${N}: 절세·신공 ${rows.length}번`); console.log(Object.entries(sum).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${String(n).padStart(4)}  ${k}`).join('\n'));
if (SHOW) for (const x of rows.slice(0, 40)) console.log(`[${x.seed} ${x.age}] ${x.fac} 「${x.art}」(${x.g}/${x.tier}) ${x.mine ? '대' + x.gen + ' ' + x.disc + ' ' + x.kind + ' r' + x.rank + ' 스승:' + x.master : '바깥'}\n   ${x.src}`);
