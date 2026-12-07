// 큰 헤드리스 검산(10만 생)을 여러 조각으로 나눠 돌린다. 2026-12-07 검산 기록(docs/검산-기록-2026-12-07.md).
// 실행: node tools/sim_bulk.js <시작 번호> <생 수> <결과.json>   예: node tools/sim_bulk.js 0 25000 /tmp/b0.json
//       node tools/sim_bulk.js --merge a.json b.json ...   (조각을 합쳐 표로 찍는다)
// 한 생을 고르는 법은 tools/sim_lives.js와 같다(갈림길 무작위, "지나친다"류 반만, 열여섯에 다섯 성향 중 하나). 씨앗은 1000 + i × 7919.
global.window = global;
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2);

function pctTable(o, n, top) { return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, top || 999).map(([k, v]) => `${k} ${(100 * v / n).toFixed(2)}%`).join(', '); }
function median(h) { const keys = Object.keys(h).map(Number).sort((a, b) => a - b), tot = keys.reduce((s, k) => s + h[k], 0); let c = 0; for (const k of keys) { c += h[k]; if (c >= tot / 2) return k; } return null; }

if (args[0] === '--merge') {
  const M = {};
  for (const f of args.slice(1)) { const d = JSON.parse(fs.readFileSync(f, 'utf8')); for (const [k, v] of Object.entries(d)) { if (typeof v === 'number') M[k] = (M[k] || 0) + v; else { M[k] = M[k] || {}; for (const [a, b] of Object.entries(v)) M[k][a] = (M[k][a] || 0) + b; } } }
  const N = M.lives;
  console.log(`${N}생 (오류 ${M.errors || 0}, ${(M.ms / 1000 / 60).toFixed(0)}분 합)`);
  console.log('등급:', ['천품', '극품', '상품', '중품', '하품', '범품'].map(g => `${g} ${(100 * (M.grade[g] || 0) / N).toFixed(3)}%`).join(', '));
  console.log('최고 경지:', pctTable(M.peak, N));
  console.log('엔딩(상위 30):', pctTable(M.name, N, 30));
  console.log('사인:', pctTable(M.cause, N));
  console.log(`향년 중앙 ${median(M.age)}, 15세 넘김 ${(100 * M.adults / N).toFixed(1)}%, 60세 넘김 ${(100 * (Object.entries(M.age).filter(([a]) => +a >= 60).reduce((s, [, v]) => s + v, 0)) / N).toFixed(1)}%`);
  console.log(`숙명 있는 생 ${(100 * M.sagaLives / N).toFixed(1)}%, 15세 넘긴 숙명 생 중 결말 ${(100 * M.sagaDone / Math.max(1, M.sagaAdults)).toFixed(1)}%, 숙명 종류 ${Object.keys(M.sagaKind).length}`);
  console.log(`부자 업적 ${(100 * (M.ach['부자'] || 0) / N).toFixed(2)}% (15세 넘긴 생 중 ${(100 * (M.ach['부자'] || 0) / M.adults).toFixed(2)}%), 거부 ${(100 * (M.ach['거부'] || 0) / N).toFixed(2)}%, 마지막 재산/출신 층 시작값 중앙 ${median(M.wratio)}배(15세 넘긴 생, 0.1배 눈금)`);
  console.log('출생 세기:', Object.entries(M.century).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k} ${(100 * v / N).toFixed(1)}%`).join(', '));
  console.log('생업 최고 단(생업 가진 생):', Object.entries(M.trade).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, v]) => `${k} ${v}`).join(', '));
  console.log('업적(상위 60):', pctTable(M.ach, N, 60));
  process.exit(0);
}

{ const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  for (const m of html.matchAll(/<script src="((?:data|engine)\/[^"?]+)/g)) require(path.join(__dirname, '..', m[1])); }
const LIFE = global.LIFE; LIFE.init();
const START = +args[0] || 0, COUNT = +args[1] || 100, OUT = args[2] || null;
const PERSONA = ['무학 정진', '무공과 생업', '생업 전념', '강호 유람', '협행'];
const D = { lives: 0, errors: 0, ms: 0, adults: 0, sagaLives: 0, sagaAdults: 0, sagaDone: 0, grade: {}, name: {}, peak: {}, cause: {}, age: {}, ach: {}, sagaKind: {}, wratio: {}, century: {}, trade: {} };
const inc = (o, k) => { o[k] = (o[k] || 0) + 1; };
const t0 = Date.now();
for (let i = START; i < START + COUNT; i++) {
  try {
    const P = LIFE.create({ seed: 1000 + i * 7919, noWorld: true }); P.auto = true;
    const R = P.R, persona = PERSONA[Math.floor(R() * PERSONA.length)], gen = LIFE.run(P);
    let r = gen.next(), guard = 0, w0 = null;
    while (!r.done && guard++ < 100000) {
      let ans;
      if (r.value && r.value.ask) { const o = r.value.options, w = o.map(x => /사양|남는다|그만|홀로|숨|피한다|지나/.test(x[0]) ? 0.5 : 1); let t = R() * w.reduce((a, b) => a + b, 0); ans = 0; for (let j = 0; j < w.length; j++) if ((t -= w[j]) <= 0) { ans = j; break; } }
      if (P.age === 16 && !P.flags.persona) { P.flags.persona = 1; if (P.arts.length || persona.startsWith('생업')) P.plan = persona; }
      r = gen.next(ans);
    }
    w0 = [3, 30, 300, 3000, 30000, 300000][(P.origin && P.origin.wealth) || 0]; // p12 8장: 출신 층의 시작값(엔진 출신 카드와 같은 눈금)
    D.lives++; inc(D.grade, P.end.grade); inc(D.name, P.end.name); inc(D.peak, LIFE.REALMS[P.peak] || P.peak); inc(D.cause, P.causeKind || '?'); inc(D.age, P.age);
    for (const a of P.ach) inc(D.ach, a);
    inc(D.century, Math.floor(((P.start && P.start.y) || 0) / 100) * 100);
    if (P.saga) { D.sagaLives++; inc(D.sagaKind, P.saga.def.id); }
    if (P.age >= 15) { D.adults++; if (P.saga) { D.sagaAdults++; if (P.saga.end) D.sagaDone++; } inc(D.wratio, Math.round(10 * Math.min(100, (P.wealth || 0) / (w0 || 1))) / 10); }
    for (const k of Object.keys(P.flags)) if (/^rung_/.test(k)) inc(D.trade, `${k.slice(5)}:${P.flags[k]}`);
  } catch (e) { D.errors++; if (D.errors < 5) console.error(i, e.stack.split('\n').slice(0, 4).join(' | ')); }
  if (OUT && (i - START) % 500 === 499) { D.ms = Date.now() - t0; fs.writeFileSync(OUT, JSON.stringify(D)); } // 도중에도 합칠 수 있게 500생마다 쓴다
}
D.ms = Date.now() - t0;
if (OUT) fs.writeFileSync(OUT, JSON.stringify(D)); else console.log(JSON.stringify(D).slice(0, 2000));
console.log(`${START}..${START + COUNT - 1} 끝, ${(D.ms / 1000).toFixed(0)}초, 오류 ${D.errors}`);
