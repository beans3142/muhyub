// 회귀 묶음 실행기. push 전에 돌린다(AGENTS.md).
// tools/checks/test_v3.js와 핵심 검사들을 여덟까지 나란히(오래 걸리는 것부터) 돌리고, 결과를 tools/checks/regress_baseline.json과 비교한다.
//  - 기준표에 「통과」로 적힌 검사가 실패하면 회귀다. 종료 코드 1로 끝난다.
//  - 기준표에 「알려진 실패」로 적힌 검사는 실패해도 회귀로 치지 않는다. 그 검사가 통과하기 시작하면 알려 준다(기준표를 고칠 때다).
//  - 기준표에 없는 새 검사는 결과만 보여 준다.
 // 검사 결과는 artifacts/에 보존한다. 다른 작업의 결과를 자동으로 되돌리지 않는다.
// 실행: node tools/checks/regress.js [--all] [--quick]
//   --all   tools/checks/check_*.* 전부를 돈다(느림). 기본은 기준표의 `core` 목록만.
//   --quick test_v3를 짧은 생 하나로만 돈다.
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process');
const root = path.join(__dirname, '..', '..'), args = process.argv.slice(2);
const base = JSON.parse(fs.readFileSync(path.join(__dirname, 'regress_baseline.json'), 'utf8'));
let list = base.core.slice();
if (args.includes('--all')) for (const f of fs.readdirSync(__dirname).filter(f => /^check_.*\.(c?js)$/.test(f)).sort()) if (!list.some(c => c.split(' ')[0] === 'tools/checks/' + f)) list.push('tools/checks/' + f);
list = list.map(c => c === 'tools/checks/test_v3.js' && args.includes('--quick') ? 'tools/checks/test_v3.js --quick' : c);
// 오래 걸리는 검사부터 먼저 띄운다(2026-12-16: 335초짜리 check_story가 목록 끝에서 시작해 전체가 15분 걸렸다). 지난 실행의 시간은 regress_times.json에 남는다
const TIMES = path.join(root, '_workspace', 'regress_times.json'), seedTimes = path.join(__dirname, 'regress_times.json');
const past = JSON.parse(fs.readFileSync(fs.existsSync(TIMES) ? TIMES : seedTimes, 'utf8'));
for (const c of list) if (!fs.existsSync(path.join(root, c.split(' ')[0]))) throw Error('Missing regression entry: ' + c);
if (args.includes('--list')) { console.log(list.join('\n')); process.exit(0); }
list.sort((x, y) => (past[y] ?? 30) - (past[x] ?? 30));
const run = c => new Promise(res => {
  const [file, ...a] = c.split(' '), t0 = Date.now();
  cp.execFile(process.execPath, [path.join(root, file), ...a], { cwd: root, maxBuffer: 1 << 26, timeout: (base.timeoutSec || 600) * 1000 }, (err, so, se) => {
    const out = String(so || '') + String(se || ''), last = out.trim().split('\n').filter(Boolean).slice(-3).join(' | ').slice(0, 300);
    res({ c, ok: !err, sec: Math.round((Date.now() - t0) / 1000), last: err && err.killed ? '시간 초과' : last });
  });
});
(async () => {
  const q = list.slice(), done = [];
  await Promise.all(Array.from({ length: Math.max(base.parallel || 4, Math.min(8, require('node:os').cpus().length - 2)) }, async () => { while (q.length) { const c = q.shift(); const r = await run(c); done.push(r); console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${c} (${r.sec}s)${r.ok ? '' : ' :: ' + r.last}`); } }));
  for (const r of done) past[r.c] = r.sec; fs.mkdirSync(path.dirname(TIMES), { recursive: true }); fs.writeFileSync(TIMES, JSON.stringify(past, null, 1));
  // QA outputs remain available; never revert unrelated tracked files.
  const known = new Set(base.knownFail), key = c => c.split(' ')[0];
  const regress = done.filter(r => !r.ok && !known.has(key(r.c))), healed = done.filter(r => r.ok && known.has(key(r.c)));
  console.log(`\n통과 ${done.filter(r => r.ok).length} · 알려진 실패 ${done.filter(r => !r.ok && known.has(key(r.c))).length} · 회귀 ${regress.length}`);
  if (healed.length) console.log('알려진 실패였는데 통과함(기준표에서 빼기): ' + healed.map(r => key(r.c)).join(', '));
  if (regress.length) { console.log('회귀:'); for (const r of regress) console.log('  ✗ ' + r.c + ' :: ' + r.last); process.exit(1); }
})();
