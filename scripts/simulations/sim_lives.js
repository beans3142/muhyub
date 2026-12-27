// 엔진을 화면 없이 N생 돌려 엔딩·경지 분포를 센다. 규칙: docs/phases/p9-endings.md 6장.
// 실행: node scripts/simulations/sim_lives.js [생 수] [--world] [--log]
//   --world  세계 시뮬레이션까지 돌린다(한 생에 약 1초 더 든다). 없으면 세계 사건 없이 돈다.
//   --log    첫 생의 기록을 출력한다.
global.window = global;
const path = require('path');
for (const f of ['factions', 'places', 'regions', 'names', 'anchors', 'traits', 'traits_life', 'traits_compat', 'traits_more', 'latent', 'chainbook', 'chainbook2', 'chainbook3', 'outcomes', 'outcomes_b1', 'outcomes_b2', 'outcomes_b3', 'outcomes_b4', 'outcomes_b5', 'outcomes_b6', 'outcomes_b7', 'outcomes_b8', 'outcomes_b9', 'outcomes_b10', 'outcomes_b11', 'outcomes_b12', 'clichebook', 'looksbook', 'looksbook2', 'looksbook3', 'situations', 'agebook', 'traitbook', 'depthbook', 'flowbook', 'arts', 'arts_basic', 'arts_named', 'careers', 'origins', 'items', 'eventbook', 'lifebook', 'murimbook', 'murimbook2', 'factionbook', 'murimbook3', 'murimbook4', 'birthbook', 'origins_more', 'sagabook', 'traits_story', 'talentbook', 'heirbook', 'murimbook5', 'murimbook6', 'genrebook', 'scopebook', 'localbook', 'events', 'starts', 'canon', 'named'])
  require(path.join(__dirname, '..', '..', require('../lib/src_files.js').data(f)));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'world.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'life.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'events', 'flow.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'cultivation', 'talent.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'cultivation', 'traitfx.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'events', 'reader.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'events', 'foresee.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'events', 'scene.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'cultivation', 'artfx.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'events', 'chain.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'events', 'fit.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'events', 'depth.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'combat', 'war.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'combat', 'warlife.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'organizations', 'society.js'));
require(path.join(__dirname, '..', '..', 'src', 'engine', 'relationships', 'rapport.js')); // 되풀이되는 사이·기억·찾아가기(src/engine/relationships/rapport.js)
require(path.join(__dirname, '..', '..', 'src', 'engine', 'world', 'epithet.js')); // 여러 별호·칭호 계승·진영별 이름(src/engine/world/epithet.js)
require(path.join(__dirname, '..', '..', 'src', 'engine', 'cultivation', 'madness.js')); // 마공·사공·광증(src/engine/cultivation/madness.js)
const LIFE = global.LIFE; LIFE.init();
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 200), WORLD = args.includes('--world'), LOG = args.includes('--log');
const PERSONA = ['무학 정진', '무공과 생업', '생업 전념', '강호 유람', '협행'];

function live(seed) {
  const P = LIFE.create({ seed, noWorld: !WORLD });
  P.auto = true;
  const R = P.R;
  const persona = PERSONA[Math.floor(R() * PERSONA.length)];
  const gen = LIFE.run(P);
  let r = gen.next(), guard = 0;
  while (!r.done && guard++ < 100000) {
    let ans;
    if (r.value && r.value.ask) {
      const o = r.value.options;
      // 무작위로 고르되 "지나친다/사양한다"류는 조금 덜 고른다
      const w = o.map(x => /사양|남는다|그만|홀로|숨|피한다|지나/.test(x[0]) ? 0.5 : 1);
      let t = R() * w.reduce((a, b) => a + b, 0); ans = 0; for (let i = 0; i < w.length; i++) if ((t -= w[i]) <= 0) { ans = i; break; }
    }
    if (P.age === 16 && !P.flags.persona) { P.flags.persona = 1; if (P.arts.length || persona.startsWith('생업')) P.plan = persona; }
    r = gen.next(ans);
  }
  return P;
}

const t0 = Date.now();
const grade = {}, names = {}, peak = {}, ach = {}, ages = [], causes = {}, ccause = {};
let first;
for (let i = 0; i < N; i++) {
  const P = live(1000 + i * 7919);
  if (!first) first = P;
  grade[P.end.grade] = (grade[P.end.grade] || 0) + 1;
  names[P.end.name] = (names[P.end.name] || 0) + 1;
  peak[P.peak] = (peak[P.peak] || 0) + 1;
  for (const a of P.ach) ach[a] = (ach[a] || 0) + 1;
  ages.push(P.age); causes[P.causeKind || '?'] = (causes[P.causeKind || '?'] || 0) + 1; if (P.causeKind === 'combat') { const k = (P.cause || '').replace(/^.*의 손에/, '손에').replace(/[가-힣]+의 칼/, '산적 칼').slice(0, 14); ccause[k] = (ccause[k] || 0) + 1; }
}
const pct = (o, k) => Object.entries(o).sort((a, b) => (k ? k(a, b) : b[1] - a[1])).map(([x, v]) => `${x} ${(100 * v / N).toFixed(2)}%`).join(', ');
console.log(`${N}생, ${((Date.now() - t0) / 1000).toFixed(1)}초${WORLD ? ' (세계 포함)' : ''}`);
console.log('등급:', ['천품', '극품', '상품', '중품', '하품', '범품'].map(g => `${g} ${(100 * (grade[g] || 0) / N).toFixed(2)}%`).join(', '));
console.log('최고 경지:', LIFE.REALMS.map((r, i) => `${r} ${(100 * (peak[i] || 0) / N).toFixed(2)}%`).join(', '));
console.log('엔딩:', pct(names));
ages.sort((a, b) => a - b); console.log(`향년 중앙 ${ages[N >> 1]}, 사인:`, pct(causes));
console.log('업적:', pct(ach));
console.log('싸움 사인:', pct(ccause));
if (LOG) for (const c of first.log) { console.log(`\n[${c.year}년 ${c.age}세 ${c.place}]`); for (const l of c.lines) console.log(' ', (l.m ? l.m + '월 ' : '') + l.t.replace(/<[^>]+>/g, '')); }
