// 좋은 출신·큰 재능이 삶에 얼마나 드러나는가: 같은 seed로 시작 조건만 바꿔 도달 경지·사문의 몫·고수의 관심을 센다.
// 실행: node scripts/metrics/measure_talent.js [생 수]
global.window = global;
const path = require('path'), fs = require('fs');
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'scripts', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(path.join(__dirname, '..', '..', m[1]));
const LIFE = global.LIFE; LIFE.init();
const N = +(process.argv[2] || 200);
const ALL = v => ({ 근골: v, 오성: v, 심성: v, 풍모: v, 기연: v });
const CASES = [
  ['무작위', null],
  ['대문파 장로의 손주, 자질 90', { origin: 'shaolin_110', apt: ALL(90) }],
  ['위 + 천무지체', { origin: 'shaolin_110', apt: ALL(90), traits: ['b_0'] }],
  ['무소속 출신, 자질 150 + 천무지체', { apt: ALL(150), traits: ['b_0'] }],
];
const R = LIFE.REALMS;
for (const [name, custom] of CASES) {
  const peak = {}, peak40 = {}, st = { n40: 0, sectYears: 0, sectArts: 0, allArts: 0, master: 0, masterHigh: 0, scout: 0, scoutHigh: 0, left: 0, rankTop: 0, ageMed: [], first: {} };
  for (let i = 0; i < N; i++) {
    const P = LIFE.create({ seed: 4000 + i * 7919, noWorld: true, custom: custom ? Object.assign({ year: 1450 }, custom) : undefined });
    P.auto = true;
    const g = LIFE.run(P); let r = g.next(), k = 0, memberYears = 0, lastY = null;
    while (!r.done && k++ < 1e5) {
      let a; if (r.value && r.value.ask) a = Math.floor(P.R() * r.value.options.length);
      if (P.member && lastY !== P.year) { lastY = P.year; memberYears++; }
      r = g.next(a);
    }
    peak[P.peak] = (peak[P.peak] || 0) + 1; st.ageMed.push(P.age);
    if (P.age >= 40) { st.n40++; peak40[P.peak] = (peak40[P.peak] || 0) + 1; }
    st.sectYears += memberYears;
    st.allArts += P.arts.length; st.sectArts += P.arts.filter(a => /사문|비급각|전수받았다/.test(a.from || '')).length;
    const teachers = P.bonds.filter(b => b.rels.includes('스승'));
    if (teachers.length) st.master++; if (teachers.some(b => b.realm >= 5)) st.masterHigh++;
    const lines = P.log.flatMap(c => c.lines.map(l => l.t));
    if (lines.some(t => /제자로 삼고 싶다|스승으로 모셨다/.test(t))) st.scout++;
    for (const [rl, lv] of [['일류', 3], ['절정', 4], ['초절정', 5], ['화경', 6]]) { const event = P.events.find(e => new RegExp(`^\\d+세에 ${rl}에 올랐다$`).test(e)); if (event) (st.first[rl] = st.first[rl] || []).push(parseInt(event)); }
  }
  st.ageMed.sort((a, b) => a - b);
  const dist = o => R.map((r, i) => o[i] ? `${r} ${o[i]}` : '').filter(Boolean).join(', ');
  const med = a => a && a.length ? a.sort((x, y) => x - y)[a.length >> 1] : '-';
  console.log(`\n[${name}] ${N}생, 향년 중앙 ${st.ageMed[N >> 1]}, 40세 넘긴 생 ${st.n40}`);
  console.log(`  최고 경지(전체): ${dist(peak)}`);
  console.log(`  최고 경지(40세 넘긴 생): ${dist(peak40)}`);
  console.log(`  경지에 처음 오른 나이 중앙: 일류 ${med(st.first['일류'])}, 절정 ${med(st.first['절정'])}, 초절정 ${med(st.first['초절정'])}, 화경 ${med(st.first['화경'])}`);
  console.log(`  소속으로 산 햇수 평균 ${(st.sectYears / N).toFixed(1)}, 무공 평균 ${(st.allArts / N).toFixed(1)}개 중 사문에서 받은 것 ${(st.sectArts / N).toFixed(1)}개`);
  console.log(`  스승이 있던 생 ${st.master}, 초절정 이상 스승 ${st.masterHigh}, 고수가 먼저 찾아온 생 ${st.scout}`);
}
