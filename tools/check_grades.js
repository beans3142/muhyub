// 엔딩 등급 분포와 그 원인(어느 엔딩 줄이 등급을 채우는가)을 잰다. 2026-12-07 등급 문턱 조정(docs/검산-기록-2026-12-07.md 11장).
// 실행: node tools/check_grades.js <시작 번호> <생 수> [out.jsonl]   (생마다 한 줄: 등급·엔딩·맞는 엔딩 줄 전부·주요 수치)
//       node tools/check_grades.js --sum a.jsonl b.jsonl ...      (등급 분포, 등급별 엔딩, 극품 이상이 함께 맞는 줄)
// 한 생을 고르는 법과 씨앗(1000 + i × 7919)은 tools/sim_bulk.js와 같다. 같은 시드로 조정 전후를 비교한다.
global.window = global;
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2);
const GR = ['천품', '극품', '상품', '중품', '하품', '범품'];
if (args[0] === '--sum') {
  const L = args.slice(1).flatMap(f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)));
  const N = L.length, pc = v => (100 * v / N).toFixed(2) + '%', cnt = (f) => L.filter(f).length;
  console.log(`${N}생. 등급: ` + GR.map(g => `${g} ${pc(cnt(x => x.g === g))}`).join(', '));
  for (const g of GR.slice(0, 4)) { const by = {}; for (const x of L) if (x.g === g) by[x.n] = (by[x.n] || 0) + 1; console.log(`  ${g}: ` + Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pc(v)}`).join(', ')); }
  const rowc = {}; for (const x of L) for (const r of x.rows) rowc[r] = (rowc[r] || 0) + 1;
  console.log('엔딩 줄이 맞는 생 비율(앞 등급 줄에 가려진 것 포함): ' + Object.entries(rowc).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, v]) => `${k} ${pc(v)}`).join(', '));
  console.log(`부자 ${pc(cnt(x => x.rich))}, 거부 ${pc(cnt(x => x.grich))}, 천하제일인 결투 승 ${pc(cnt(x => x.champ))}, 천하 대회 우승 ${pc(cnt(x => x.cup))}, 향년 중앙 ${L.map(x => x.age).sort((a, b) => a - b)[N >> 1]}`);
  process.exit(0);
}
{ const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  for (const m of html.matchAll(/<script src="((?:data|engine)\/[^"?]+)/g)) require(path.join(__dirname, '..', m[1])); }
const LIFE = global.LIFE; LIFE.init();
if (process.env.MHCFG && LIFE.MH) for (const k of process.env.MHCFG.split(',')) LIFE.MH.cfg[k] = true; // 무학 장면 끄개(noDefer·noTemper·noDrift·noStyle)로 원인 가르기
const START = +args[0] || 0, COUNT = +args[1] || 100, OUT = args[2] || null;
const PERSONA = ['무학 정진', '무공과 생업', '생업 전념', '강호 유람', '협행'];
const out = [];
for (let i = START; i < START + COUNT; i++) {
  try {
    const P = LIFE.create({ seed: 1000 + i * 7919, noWorld: true }); P.auto = true;
    const R = P.R, persona = PERSONA[Math.floor(R() * PERSONA.length)], gen = LIFE.run(P);
    let r = gen.next(), guard = 0;
    while (!r.done && guard++ < 100000) {
      let ans;
      if (r.value && r.value.ask) { const o = r.value.options, w = o.map(x => /사양|남는다|그만|홀로|숨|피한다|지나/.test(x[0]) ? 0.5 : 1); let t = R() * w.reduce((a, b) => a + b, 0); ans = 0; for (let j = 0; j < w.length; j++) if ((t -= w[j]) <= 0) { ans = j; break; } }
      if (P.age === 16 && !P.flags.persona) { P.flags.persona = 1; if (P.arts.length || persona.startsWith('생업')) P.plan = persona; }
      r = gen.next(ans);
    }
    const rows = LIFE.endingRows(P).filter(x => x[2]).map(x => x[0] + ':' + x[1]);
    const line = { i, g: P.end.grade, n: P.end.name, rows, peak: P.peak, age: P.age, cause: P.causeKind, fame: P.fameMax, inf: P.infamyMax, wealth: Math.round(P.wealth || 0), rich: P.ach.has('부자'), grich: P.ach.has('거부'), champ: !!P.flags.champWin, cup: !!(P.flags.cupWin || (P.flags.tianxiaWin && !P.flags.champWin)) };
    if (OUT) fs.appendFileSync(OUT, JSON.stringify(line) + '\n'); else out.push(line);
  } catch (e) { console.error(i, e.stack.split('\n').slice(0, 3).join(' | ')); }
}
if (!OUT) console.log(out.map(l => `${l.g} ${l.n}`).join('\n'));
