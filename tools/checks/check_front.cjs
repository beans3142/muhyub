// 판세가 규칙대로 도는지 본다(docs/rules/force.md, town.md). 손대지 않은 세계 여럿을 전쟁이 끝날 때까지 굴린다. 생은 굴리지 않아 빠르다.
// 실행: node tools/checks/check_front.cjs [씨앗 수=24] [--table]   --table이면 씨앗마다 큰 사건의 해와 고을이 넘어간 해를 찍는다
// 기준: 한 해에 넘어가는 고을이 정한 수를 넘지 않는다 · 단계를 건너뛰지 않는다 · 닿지 않는 고을을 치지 않는다 · 까닭이 남는다 · 세계마다 다르게 간다 · 손대지 않으면 서쪽은 무너진다
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const N = +(process.argv.slice(2).find(x => /^\d+$/.test(x)) || 24), TABLE = process.argv.includes('--table'), bad = [], D = FRONT, FR = LIFE.FRONT, nm = p => PLACES2[p].n;
const BIGS = [...FR.CHAIN], years = {}, falls = {}, shape = new Set(), skip = {}; let taken = 0, opened = 0, held = 0, back = 0, most = 0, cages = 0;
// 글: 단계마다 땅의 갈래마다 말이 있고, 숫자가 없다
for (const [k, w] of Object.entries(D.WORD)) { const walk = x => typeof x === 'string' ? (/\d/.test(x) && bad.push(`글에 숫자 ${k}: ${x}`), /\{p\}/.test(x) || bad.push(`고을 이름이 없다 ${k}: ${x}`)) : Array.isArray(x) ? x.forEach(walk) : Object.values(x).forEach(walk); walk(w); }
for (const a of D.AIM) for (const x of a.towns) if (!PLACES2[x.split(':')[0]]) bad.push(`없는 고을 ${a.id} ${x}`);
for (let i = 0; i < N; i++) {
  const seed = 700 + i * 37, P = V2.create({ seed, start: V2.START_IDS[i % V2.START_IDS.length] }); { const g = LIFE.run(P); let r = g.next(), n = 0; while (!P.world && !r.done && n++ < 200) r = g.next(0); }
  const c = P.world, X = c.v2, S = FR.st(X); let own0 = Object.keys(S.own); const line = {};
  while (c.year <= 1535) { const y = c.year; WORLDSIM.step(c); P.year = y;
    const own = Object.keys(S.own), got = own.filter(p => !own0.includes(p)), lost = own0.filter(p => !own.includes(p)); own0 = own; back += lost.length; for (const p of got) line[p] = y;
    const quick = got.filter(p => !Object.values(D.FALL).flat().includes(p)); most = Math.max(most, quick.length); if (quick.length > 12) bad.push(`씨앗 ${seed} ${y}: 한 해에 고을 ${quick.length}곳`);
    for (const p of own) if (c.owner[p] !== S.own[p] && c.F[S.own[p]] && c.F[S.own[p]].alive && !(P.force && P.force.wid === c.owner[p])) bad.push(`씨앗 ${seed} ${y}: ${nm(p)}의 임자가 판세와 다르다(${c.owner[p]}, ${S.own[p]})`); }
  // 단계: 넘어가기 전에 스며듦과 흔들림을 거친다. 큰 사건으로 넘어간 고을은 뺀다
  const seen = {}; for (const r of S.log) { const s = seen[r.p] = seen[r.p] || []; if (r.k === '넘어감') { if (r.way === '문엶') opened++; else taken++; if (!Object.values(D.FALL).flat().includes(r.p) && !s.includes('흔들림') && S.log.length < 240) bad.push(`씨앗 ${seed}: ${nm(r.p)}이 흔들리지도 않고 넘어갔다`); } if (r.k === '물러남') held++; if (r.k === '갇힘') cages++; s.push(r.k); if (r.k === '되찾음') seen[r.p] = s; }
  for (const id of BIGS) { if (X.firedSet[id] != null) (years[id] = years[id] || []).push(X.firedSet[id]); else (skip[id] = skip[id] || []).push((X.skipped[id] || {}).why || '때가 오지 않음'); }
  for (const p in line) (falls[p] = falls[p] || []).push(line[p]);
  shape.add(['kongtong_siege', 'kunlun_fall', 'tongguan_fall', 'counter_1526', 'sado_war', 'dancheon', 'luoyang_truce'].map(k => X.firedSet[k] || '-').join()); if (!S.why.length || S.why.some(w => !w.why || !w.who)) bad.push(`씨앗 ${seed}: 까닭이 없다`);
  if (TABLE) console.log(`${seed} ` + BIGS.filter(k => X.firedSet[k] != null).map(k => `${k}:${X.firedSet[k]}`).join(' ') + '\n   ' + Object.entries(line).sort((a, b) => a[1] - b[1]).map(([p, y]) => nm(p) + y).join(' '));
}
// 손을 댄 세계: 작은 문파를 묶고, 실력 있는 사람을 앞에 세우고, 에워싸인 고을을 해마다 돕는다. 큰 사람이 하면 서쪽이 버티고, 이름 없는 사람이 하면 거의 그대로다(A4)
const M = Math.max(4, Math.round(N / 4)), hand = { big: [], small: [] };
for (const who of ['small', 'big']) for (let i = 0; i < M; i++) {
  const P = V2.create({ seed: 700 + i * 37, start: V2.START_IDS[i % V2.START_IDS.length] }); { const g = LIFE.run(P); let r = g.next(), n = 0; while (!P.world && !r.done && n++ < 200) r = g.next(0); } const c = P.world, X = c.v2, S = FR.st(X); P.realm = who === 'big' ? 6 : 0;
  while (c.year <= 1525) { P.year = c.year; if (c.year >= 1509 && c.year <= 1516) { FR.lean(P, 'union', 0.2); FR.lean(P, 'merit', 0.2); for (const p of Object.keys(S.t).filter(p => S.t[p].by === 'demon' && ['스며듦', '흔들림', '에워쌈'].includes(S.t[p].st))) FR.touch(P, p, 0.5); } WORLDSIM.step(c); }
  hand[who].push(['tongguan_fall', 'dancheon'].map(k => X.firedSet[k] || 0).concat(X.firedSet.luoyang_truce || X.firedSet.truce_alt || 0)); }
const span = l => `${Math.min(...l)}~${Math.max(...l)} ×${l.length}`;
for (const id of BIGS) console.log(`  ${id.padEnd(18)} ${years[id] ? span(years[id]) : '-'}${skip[id] ? '  안 남 ' + skip[id].length + ' (' + [...new Set(skip[id])].join(', ') + ')' : ''}`);
console.log('고을 ' + Object.entries(falls).map(([p, l]) => `${nm(p)} ${span(l)}`).join(', '));
console.log(`세계 ${N}, 싸워 넘어감 ${taken}, 문을 엶 ${opened}, 버텨 냄 ${held}, 되찾음 ${back}, 갇힌 사람 ${cages}, 한 해 가장 많이 ${most}, 서로 다른 흐름 ${shape.size}`);
console.log(`손을 댄 세계(동관 함락 · 단천협 · 휴전의 해, 0은 나지 않음)\n  이름 없는 사람 ${hand.small.map(x => x.join('/')).join('  ')}\n  화경의 고수 ${hand.big.map(x => x.join('/')).join('  ')}`);
if (!hand.big.some(x => !x[1])) bad.push('큰 사람이 손을 대도 단천협이 늘 난다'); if (hand.small.some(x => !x[0])) bad.push('이름 없는 사람 혼자 동관을 지켰다');
if (shape.size < Math.min(5, N / 3)) bad.push(`세계가 다 같은 길로 간다(${shape.size})`); if (!opened || !taken) bad.push('넘어가는 길이 하나뿐이다'); if (((years.dancheon || []).length) < N * 0.5) bad.push('손대지 않은 세계의 절반 넘게 단천협이 나지 않는다'); if (((years.tongguan_fall || []).length) < N * 0.6) bad.push('손대지 않은 세계에서 동관이 잘 버틴다');
for (const b of bad.slice(0, 30)) console.log('실패 ' + b); console.log(bad.length ? `실패 ${bad.length}` : '통과'); process.exit(bad.length ? 1 : 0);
