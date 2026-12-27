// ver 2 고정 세계 후보 뽑기: 1490~1639년(무림 부흥기 → 쇠퇴기) 150년 연대기를 시드마다 돌려 본다.
// 닻(정해진 큰 사건)의 갈래는 정본 강제 없이 세력의 힘으로 갈린다. 무림 전체 힘이 오르다 꺾이는 판을 고른다.
// 실행: node scripts/simulations/chronicle150.js [판 수] [자세히 볼 시드 순위 수]  → 표준 출력에 순위, scratch 파일에 연대기
const fs = require('fs'), path = require('path');
global.window = global;
for (const f of ['src/data/world/factions.js', 'src/data/world/places.js', 'src/data/world/regions.js', 'src/data/characters/names.js', 'src/data/world/anchors.js', 'src/data/characters/named.js', 'src/engine/world.js']) require(path.join(__dirname, '..', '..', f));
const WS = global.WORLDSIM;
const Y0 = 1490, Y1 = 1639, N = +process.argv[2] || 60, SHOW = +process.argv[3] || 3;
const OUT = process.env.OUT || path.join(__dirname, '..', '..', '_workspace', 'chronicle_out');
const MURIM = f => ['정', '사', '마', '중', '암'].includes(f.t) && f.cat !== '관부';
const power = f => f.pow * (f.land || 1);

function run(seed) {
  const c = WS.create({ seed, canon: false, founders: global.FOUNDERS, named: global.NAMED });
  WS.runTo(c, Y0 - 1);
  const ev0 = c.ev.length, curve = [], lead = {}, seats = [];
  for (let y = Y0; y <= Y1; y++) {
    WS.step(c);
    for (const f of c.list) {
      if (!f.alive || !f.leader) continue;
      const key = f.leader.name + '|' + f.gen;
      if (lead[f.id] !== key) { if (lead[f.id] !== undefined || y === Y0) seats.push({ y, f: f.id, n: f.n, t: f.t, cat: f.cat, gen: f.gen, name: f.leader.name, first: lead[f.id] === undefined }); lead[f.id] = key; }
    }
    if ((y - Y0) % 10 === 0 || y === Y1) curve.push({ y, p: Math.round(c.list.filter(f => f.alive && MURIM(f)).reduce((s, f) => s + power(f), 0)), n: c.list.filter(f => f.alive && MURIM(f)).length });
  }
  const ev = c.ev.slice(ev0).filter(e => e.y >= Y0 && e.y <= Y1);
  const anchors = Object.entries(c.fired).filter(([, v]) => v.y >= Y0 && v.y <= Y1).map(([id, v]) => ({ id, y: v.y, out: v.out }));
  // 부흥 → 쇠퇴: 정점이 1510~1580년에 있고, 시작보다 높고, 끝은 시작보다 낮을수록 좋다
  const top = curve.reduce((a, b) => (b.p > a.p ? b : a));
  const s = curve[0].p, e = curve[curve.length - 1].p;
  const score = (top.y >= 1510 && top.y <= 1580 ? 1 : 0.3) * ((top.p - s) / top.p + (top.p - e) / top.p) + (e < s ? 0.3 : 0) + Math.min(anchors.length, 8) * 0.05;
  return { seed, score: +score.toFixed(3), curve, top, anchors, ev, seats, alive: c.list.filter(f => f.alive && MURIM(f)).map(f => f.n) };
}

const runs = [];
for (let i = 1; i <= N; i++) runs.push(run(i * 104729 + 17));
runs.sort((a, b) => b.score - a.score);
fs.mkdirSync(OUT, { recursive: true });
console.log(`${N}판, ${Y0}~${Y1}년. 부흥→쇠퇴 점수 순위:`);
for (const r of runs.slice(0, 10)) console.log(`  seed ${r.seed}  점수 ${r.score}  정점 ${r.top.y}  힘 ${r.curve.map(c => c.p).join('→')}  닻 ${r.anchors.map(a => a.id + ':' + a.out).join(', ')}`);
for (const r of runs.slice(0, SHOW)) {
  const L = [`# seed ${r.seed} (점수 ${r.score})`, '', `무림 힘 곡선(10년마다): ${r.curve.map(c => `${c.y} ${c.p}(${c.n}개 세력)`).join(' / ')}`, '', '## 닻(큰 사건) 갈래', ...r.anchors.map(a => `- ${a.y} ${a.id}: ${a.out}`), '', '## 자리 계승(대·이름)'];
  const byF = {};
  for (const x of r.seats) (byF[x.n] = byF[x.n] || []).push(x);
  for (const [n, xs] of Object.entries(byF)) L.push(`- ${n} (${xs[0].cat}/${xs[0].t}): ${xs.map(x => `${x.y} ${x.gen}대 ${x.name}`).join(' → ')}`);
  L.push('', '## 연대기', ...r.ev.map(e => `- ${e.y} [${e.k}] ${e.t}`), '', `## ${Y1}년에 남은 무림 세력`, r.alive.join(', '));
  fs.writeFileSync(path.join(OUT, `seed_${r.seed}.md`), L.join('\n'));
}
console.log('자세한 연대기:', OUT);
