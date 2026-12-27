// v3 지표: 여러 시드로 열두 출신의 생을 돌려, 고친 것이 실제로 나아졌는지 숫자로 본다(docs/qa/reviews/v3-audit.md).
// 한 시드는 우연에 흔들리므로 시드 여럿의 평균과 최댓값을 함께 본다.
// 실행: node tools/metrics/v3_metrics.js [시드 수=3] [--long] [--json 파일]
// 보는 것(한 생 기준):
//   lint: 숫자·토큰·조사·죽은 사람·같은 글(tools/lib/life_lint.js)
//   물음: 전체, 선택지 다섯 이상(한 화면 넷 규칙 위반), 선택지 하나뿐, 「앞으로 몇 해」
//   글: 한 해 줄 수 평균·최대, 새로 익힌 무공 가짓수
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), cp = require('node:child_process');
const { lintLines } = require('../lib/life_lint.js');
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 3), long = args.includes('--long');
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muhyub-m-'));
const seeds = Array.from({ length: N }, (_, i) => String(3000 + i * 97));
const runOne = sd => new Promise(res => cp.execFile(process.execPath, [path.join(__dirname, '../qa/v2_lifelog.js'), path.join(dir, sd), sd].concat(long ? ['--long'] : []), { maxBuffer: 1 << 26, timeout: 1200000 }, err => res(err)));
function measure(raw) {
  const b = lintLines(raw), asks = raw.filter(l => /^\[ask\]/.test(l));
  const opts = raw.filter(l => /^\[opts\]/.test(l)).map(l => l.split(' · ').length);
  const years = []; let cur = 0;
  for (const l of raw) { if (/^== \d+세/.test(l)) { years.push(cur); cur = 0; } else if (l.trim()) cur++; }
  years.push(cur);
  return {
    num: b.num.length, tok: b.tok.length, part: b.part.length, dead: b.dead.length, rep: b.rep.length,
    asks: asks.length, over4: opts.filter(n => n > 4).length, one: opts.filter(n => n === 1).length,
    fore: asks.filter(l => /「앞으로 몇 해」/.test(l)).length,
    perYear: +(years.reduce((a, c) => a + c, 0) / Math.max(1, years.length)).toFixed(1), maxYear: Math.max(...years),
    arts: new Set(raw.filter(l => /\[art\] 「[^」]*」\([^)]*\)/.test(l)).map(l => l.match(/「[^」]*」/)[0])).size, // 새로 익힌 무공 가짓수(「이름」(등급 갈래) 꼴의 첫 줄)
  };
}
Promise.all(seeds.map(runOne)).then(errs => {
  const rows = {};
  seeds.forEach((sd, i) => {
    if (errs[i]) { console.log(`시드 ${sd} 실패: ${String(errs[i]).slice(0, 200)}`); return; }
    for (const f of fs.readdirSync(path.join(dir, sd)).filter(f => f.endsWith('.txt') && !/^_/.test(f))) (rows[f] = rows[f] || []).push(measure(fs.readFileSync(path.join(dir, sd, f), 'utf8').split('\n')));
  });
  const keys = ['num', 'tok', 'part', 'dead', 'rep', 'asks', 'over4', 'one', 'fore', 'perYear', 'maxYear', 'arts'];
  const avg = (a, k) => +(a.reduce((s, r) => s + r[k], 0) / a.length).toFixed(1);
  console.log(['출신'].concat(keys).join('\t'));
  const out = {};
  for (const [f, a] of Object.entries(rows).sort()) { out[f] = Object.fromEntries(keys.map(k => [k, avg(a, k)])); console.log([f.replace('.txt', '')].concat(keys.map(k => out[f][k])).join('\t')); }
  const all = Object.values(rows).flat(); out._all = Object.fromEntries(keys.map(k => [k, avg(all, k)]));
  console.log(['평균'].concat(keys.map(k => out._all[k])).join('\t'));
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify({ seeds, long, out }, null, 1));
  fs.rmSync(dir, { recursive: true, force: true });
});
