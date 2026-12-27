// 결말 시나리오(engine/world/endarcs.js, docs/phases/p33-endings.md 6장): 출신마다 여러 시드를 자동으로 끝까지 돌려
// 시나리오가 열린 수, 단계 장면이 뜬 수·넘은 수·넘어진 수, 시나리오 결말과 닿은 결말의 분포를 센다.
// 쓰기: node tools/metrics/arc_freq.js [출신마다 생 수=8] [시작 시드=1] [--lines] (--lines: 시나리오 장면 글을 그대로 찍는다)
//   --strong: 천무지체에 근골·오성 높은 재목으로만 굴린다(시나리오가 끝 단계까지 가는지 보기 위해)
global.window = global;
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..'); process.chdir(root);
const html = fs.readFileSync('v2/index.html', 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.resolve(m[1]));
LIFE.init();
const args = process.argv.slice(2), N = +args[0] || 8, S0 = +args[1] || 1, LINES = args.includes('--lines'), STRONG = args.includes('--strong');
const TMJ = [].concat(...Object.keys(global).filter(k => /TRAIT/.test(k) && Array.isArray(global[k])).map(k => global[k])).find(t => t && t.n === '천무지체');
const A = LIFE.ARC, arcEnd = {}, reached = {}, grade = {}, upg = [], bad = []; let lives = 0, nReached = 0, withArc = 0;
for (const st of V2.START_IDS) for (let s = S0; s < S0 + N; s++) {
  const P = V2.create(Object.assign({ seed: s * 7919 + 13, start: st }, STRONG ? { custom: { traits: [TMJ.id], apt: { 근골: 85, 오성: 85, 심성: 60 } } } : {})); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 400000) { const v = r.value; r = g.next(v && v.options ? (V2.autoPick ? V2.autoPick(P, v) : 0) : 0); }
  lives++; const e = P.end; if (!e) continue;
  grade[e.grade] = (grade[e.grade] || 0) + 1;
  if ((e.arcs || []).length) withArc++;
  for (const a of e.arcs || []) arcEnd[`${a.arc}:${a.n.replace(/^.+의 (장문인|가주|방주|국주|채주|문주|막주|수뇌|중흥조|개파조사|시조|두령)$/, '…의 $1')}`] = (arcEnd[`${a.arc}:${a.n.replace(/^.+의 (장문인|가주|방주|국주|채주|문주|막주|수뇌|중흥조|개파조사|시조|두령)$/, '…의 $1')}`] || 0) + 1;
  for (const x of e.reached || []) reached[x.n] = (reached[x.n] || 0) + 1;
  nReached += (e.reached || []).length;
  if (e.was) upg.push(`${st}#${s}: ${e.was.name} → ${e.name}`);
  // 플레이어 글 점검: 시나리오 장면의 글에 숫자·남은 토큰·받침 오류가 있는가
  const lines = P.log.flatMap(c => c.lines.map(l => ({ age: c.age, t: String(l.t || '') })));
  const arcLines = lines.filter(l => /후계|다음 대|현판|깃발의 뜻|결전|선포|자리를 잇|자리를 지키|강호의 인정|천하제일|결투장|원수|원한|마두|추살|토벌|걸어 둔 칼|전인/.test(l.t));
  for (const l of lines) if (/\{[a-zA-Z]+(:[^}]*)?\}/.test(l.t) || /장문인가 |가문를|문파이 |방회이 /.test(l.t)) bad.push(`${st}#${s} ${l.age}: ${l.t.slice(0, 120)}`);
  if (LINES && (P.arcs && Object.values(P.arcs).some(x => x.st >= 0))) { console.log(`\n=== ${st}#${s} ${e.grade} ${e.name}`); for (const l of arcLines) console.log(`  ${l.age}세 ${l.t.replace(/<[^>]+>/g, '').slice(0, 220)}`); console.log('  결말:', (e.arcs || []).map(a => `${a.n}(${a.g})`).join(' / '), '· 닿은 결말:', (e.reached || []).map(x => x.n).join(', ')); }
}
const sorted = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · ');
console.log(`생 ${lives} · 시나리오 결말이 붙은 생 ${withArc} · 닿은 결말 평균 ${(nReached / lives).toFixed(2)}`);
console.log('열림', JSON.stringify(A.stats.open)); console.log('장면', JSON.stringify(A.stats.start)); console.log('넘음', JSON.stringify(A.stats.pass)); console.log('넘어짐', JSON.stringify(A.stats.fail)); console.log('닫힘', JSON.stringify(A.stats.end));
console.log('시나리오 결말', sorted(arcEnd)); console.log('대표 등급', sorted(grade)); console.log('올라간 대표 엔딩', upg.length, upg.slice(0, 12).join(' | '));
console.log('닿은 결말 상위', sorted(reached).split(' · ').slice(0, 30).join(' · '));
console.log('글 오류', bad.length); for (const b of bad.slice(0, 20)) console.log('  ' + b);
