// 시드 배치 층(engine/world/worldgen.js) 점검. 세계 시드 여럿으로 1440~1639년을 돌려 층이 큰 줄기를 흔들지 않는지와 이야기가 고르게 나는지 잰다.
// 실행: node tools/checks/worldgen_check.js [시드 수=200] [--show 시드] [--part 1/2]
//  - 정본에서 살아남은 큰 세력(위상 2 이상)이 그대로 있고, 전쟁으로 멸문한 큰 세력이 없는가
//  - 닻(큰 사건)이 정본과 같은 갈래로 났는가(해는 몇 해 밀릴 수 있다)
//  - 세계마다 소문·쟁탈·복수·혼약 따위가 몇 번 났는가(너무 잦거나 드물지 않은가)
// 실패하면 종료 코드 1.
global.window = global;
const path = require('node:path');
for (const f of ['data/factions.js', 'data/places.js', 'data/regions.js', 'data/names.js', 'data/anchors.js', 'data/named.js', 'v2/data/people.js', 'data/worldstory.js', 'engine/world.js', 'engine/world/worldgen.js']) require(path.join(__dirname, '..', '..', f));
const WS = window.WORLDSIM, WG = window.WORLDGEN;
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 200), show = args.includes('--show') ? +args[args.indexOf('--show') + 1] : null;
const CANON = (window.CANON || {}).seed || 20261124;
const run = (wseed, layer) => {
  const keep = WS.layers.slice(); if (!layer) WS.layers.length = 0;
  const w = WS.create({ seed: CANON, canon: true, named: window.NAMED, wseed });
  WS.runTo(w, 1639);
  WS.layers.length = 0; WS.layers.push(...keep);
  return w;
};
const bigAlive = (w) => w.list.filter(f => (f.prestige || 1) >= 2 && !f.bang && f.alive).map(f => f.id).sort().join(',');
// 해는 층의 힘 변화로 몇 해 밀릴 수 있다(출생 뒤 생 시드로 바뀌는 것과 같은 폭). 어떤 닻이 어떤 갈래로 났는지만 맞춘다
const FIXED = new Set(window.ANCHORS.filter(a => a.y !== 'any').map(a => a.id)); // 해마다 확률로 되풀이되는 작은 닻(y: 'any')은 세계마다 다르다
const anchors = w => [...new Set(w.ev.filter(e => e.k === '닻' && e.y >= 1440 && FIXED.has(e.a)).map(e => `${e.a}:${e.out || ''}`))].sort().join('|');
const base = run(1, false), baseBig = bigAlive(base), baseAnc = anchors(base);
const [PART, OF] = (args.includes('--part') ? args[args.indexOf('--part') + 1] : '1/1').split('/').map(Number);
const fails = [], tally = {}, per = [];
for (let i = PART - 1; i < N; i += OF) {
  const s = 1000 + i * 7919, w = run(s, true);
  const now = bigAlive(w).split(','), gone = baseBig.split(',').filter(id => !now.includes(id)); // 층 없는 정본에서는 큰 세력도 전쟁으로 멸문하지만, 층이 도는 세계(1440년부터)에서는 멸문하지 않고 봉문한다(2026-12-10 사용자)
  if (gone.length) fails.push(`시드 ${s}: 정본에서 살아남은 큰 세력이 없어짐 ${gone.join(', ')}`);
  const wiped = w.ev.filter(e => e.y >= 1440 && e.k === '멸문' && /에게 멸문당했다/.test(e.t) && w.list.some(f => f.id === e.f && (f.prestige || 1) >= 2)); if (wiped.length) fails.push(`시드 ${s}: 큰 세력이 전쟁으로 멸문함 ${wiped.map(e => e.t).join(' ')}`);
  if (anchors(w) !== baseAnc) fails.push(`시드 ${s}: 닻이 정본과 다름`);
  const c = {}; for (const e of w.wg.lore) c[e.k] = (c[e.k] || 0) + 1;
  for (const [k, v] of Object.entries(c)) (tally[k] = tally[k] || []).push(v);
  per.push(c);
  if (show === s || (show == null && i === 0)) {
    console.log(`세계 「${WG.name(s)}」(시드 ${s}) 1490~1520 이야기:`);
    for (const e of w.wg.lore.filter(e => e.y >= 1490 && e.y <= 1520)) console.log(`  ${e.y} [${e.k}] ${e.t}`);
  }
}
const n = per.length;
console.log(`\n세계 ${n}개, 1440~1639년 층 사건 수(세계 하나당 평균 / 최소 / 최대):`);
for (const [k, v] of Object.entries(tally)) { const a = v.concat(Array(n - v.length).fill(0)); console.log(`  ${k.padEnd(4)} ${(a.reduce((x, y) => x + y, 0) / n).toFixed(1)} / ${Math.min(...a)} / ${Math.max(...a)}`); }
if (fails.length) { console.log(`\n실패 ${fails.length}건`); console.log(fails.slice(0, 8).join('\n')); process.exit(1); }
console.log('\n큰 세력 생존, 닻 모두 맞음');
