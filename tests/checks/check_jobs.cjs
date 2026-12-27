// 검사가 한꺼번에 너무 많이 돌지 않는지 본다: 훅(.claude/hooks/check_jobs.cjs)이 셈하는 수, 자리표(scripts/lib/slots.js)가 지키는 한도
// node tests/checks/check_jobs.cjs
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), cp = require('node:child_process'), root = path.join(__dirname, '..', '..');
if (process.argv[2] === 'kid') { const s = require('../../scripts/lib/slots.js'); Promise.all([1, 2, 3].map(() => s.run(__filename, ['leaf']))); return; }
if (process.argv[2] === 'leaf') { fs.appendFileSync(process.env.JOBS_LOG, '+'); setTimeout(() => fs.appendFileSync(process.env.JOBS_LOG, '-'), 250); return; }
const { asked, CAP } = require('../../.claude/hooks/check_jobs.cjs'), bad = [], T = 'tests/checks/';
for (const [c, want] of [
  ['ls -la', 0], [`grep -n x ${T}regress.js`, 0], [`node --check ${T}regress.js`, 0], ['git commit -m "a & b"', 0],
  [`cat > a.txt <<'E'\nnode ${T}a.cjs & node ${T}b.cjs &\nE\nls`, 0],
  [`node ${T}regress.js`, CAP], [`cd x; node ${T}a.cjs | tail -1; node ${T}b.cjs`, 1], [`node ${T}a.cjs && node ${T}b.cjs`, 1],
  [`(node ${T}a.cjs|tail)& (timeout 9 node ${T}b.cjs)& node ${T}c.cjs 2>&1 & wait`, 3],
  [`for i in 1 2; do node ${T}a.cjs $i; done`, 1], [`for i in 1 2; do node ${T}a.cjs $i & done; wait`, 99], [`seq 9 | xargs -P 8 -I{} node ${T}a.cjs {}`, 8],
]) if (asked(c) !== want) bad.push(`훅이 ${asked(c)}로 셌다(맞는 수 ${want}): ${c}`);
// 자리를 받은 일이 다시 여럿을 띄워도 한도를 넘지 않고, 서로 기다리다 멈추지도 않는다. 따로 띄운 둘을 겹쳐 본다
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muhyub-jobs-')), log = path.join(dir, 'log'), env = { ...process.env, MUHYUB_SLOTS: path.join(dir, 'slots'), JOBS_LOG: log }; delete env.MUHYUB_SLOT; fs.writeFileSync(log, '');
const outer = "const s=require('./scripts/lib/slots.js');Promise.all([1,2,3,4].map(()=>s.run('./tests/checks/check_jobs.cjs',['kid'])))";
Promise.all([0, 1].map(() => new Promise(r => cp.execFile(process.execPath, ['-e', outer], { cwd: root, env, timeout: 60000 }, e => { if (e) bad.push(`자리 시험이 끝나지 않았다: ${String(e.message).slice(0, 200)}`); r(); })))).then(() => {
  let n = 0, top = 0, all = 0; for (const c of fs.readFileSync(log, 'utf8')) if (c === '+') { n++; all++; top = Math.max(top, n); } else n--;
  if (top > CAP) bad.push(`한도 ${CAP}인데 ${top}개가 함께 돌았다`); if (all !== 24) bad.push(`스물넷 가운데 ${all}개만 돌았다`);
  const left = fs.existsSync(env.MUHYUB_SLOTS) ? fs.readdirSync(env.MUHYUB_SLOTS) : []; if (left.length) bad.push(`자리표가 남았다: ${left}`);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(bad.length ? bad.join('\n') : `한도 ${CAP}, 함께 돈 수 많아야 ${top}, 모두 ${all}개 끝남`); process.exitCode = bad.length ? 1 : 0;
});
