// 검사 묶음 실행기. 배포 전에 GitHub가 이것을 돌리고, 하나라도 실패하면 배포하지 않는다(.github/workflows/repository-quality.yml).
// 무엇을 돌리는지는 tools/checks/suite.json 하나가 정한다.
//  - run    돌릴 명령. limits는 출력에서 센 수의 한도, must는 출력에 꼭 있어야 하는 글, sec은 어림 시간이다.
//  - paused 잠시 쉬는 검사. 까닭(why)이 없으면 실패한다. 돌릴 때마다 무엇이 쉬는지 보여 준다.
//  - tools/checks에 있는데 suite.json에 없는 검사는 실패로 친다. 만들어 놓고 안 돌리는 검사를 막는다.
// 「알려진 실패」는 두지 않는다. 고치거나, 까닭을 적고 쉬게 하거나, 지운다.
// 실행: node tools/checks/regress.js [--shard 1/6] [--only 낱말] [--list]
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..'), args = process.argv.slice(2), opt = k => args.includes(k) ? args[args.indexOf(k) + 1] : null;
const suite = JSON.parse(fs.readFileSync(path.join(__dirname, 'suite.json'), 'utf8')), fileOf = c => c.run.split(' ')[0];
const bad = [], known = new Set([...suite.checks, ...suite.paused].map(fileOf));
for (const f of fs.readdirSync(__dirname)) if (/\.c?js$/.test(f) && f !== 'regress.js' && !known.has(f)) bad.push(`suite.json에 없는 검사 ${f}`);
for (const f of known) if (!fs.existsSync(path.join(__dirname, f))) bad.push(`파일이 없는 검사 ${f}`);
for (const p of suite.paused) if (!p.why || p.why.length < 10) bad.push(`쉬는 까닭이 없는 검사 ${p.run}`);
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
let list = suite.checks.slice().sort((a, b) => (b.sec || 5) - (a.sec || 5));
if (opt('--shard')) { // 긴 것부터 가장 한가한 몫에 넣는다
  const [k, n] = opt('--shard').split('/').map(Number); if (!(n >= 1 && k >= 1 && k <= n)) throw Error('--shard는 1/6 꼴이다');
  const bins = Array.from({ length: n }, () => ({ t: 0, l: [] })); for (const c of list) { const b = bins.reduce((x, y) => y.t < x.t ? y : x); b.t += c.sec || 5; b.l.push(c); } list = bins[k - 1].l;
}
if (opt('--only')) list = list.filter(c => c.run.includes(opt('--only')));
if (args.includes('--list')) { console.log(list.map(c => c.run).join('\n')); process.exit(0); }
if (!list.length) { console.log('돌릴 검사가 없다'); process.exit(1); }
function judge(c, out) {
  const why = [];
  for (const { find, max } of c.limits || []) { const m = out.match(new RegExp(find)); if (!m) why.push(`「${find}」 수를 못 찾음`); else if (!(+m[1] <= max)) why.push(`「${find}」 ${m[1]} (한도 ${max})`); }
  if (c.must && !new RegExp(c.must).test(out)) why.push(`「${c.must}」가 없음`);
  return why.join(', ');
}
const os = require('node:os'), CI = !!process.env.CI;
// 여러 세션이 한 PC를 같이 쓴다. 검사 묶음은 PC에서 한 번에 하나만 돈다. 몫(--shard)을 나란히 띄우는 것도 막는다. 죽은 실행이 남긴 잠금은 넘겨받는다.
const LOCK = path.join(os.tmpdir(), 'muhyub-regress.lock');
function lock() {
  for (let i = 0; i < 2; i++) {
    try { fs.writeFileSync(LOCK, String(process.pid), { flag: 'wx' }); process.on('exit', () => { try { fs.unlinkSync(LOCK); } catch (e) { /* 이미 없다 */ } }); return; }
    catch (e) { if (e.code !== 'EEXIST') throw e; }
    const pid = +fs.readFileSync(LOCK, 'utf8'); let alive = false;
    try { if (pid) { process.kill(pid, 0); alive = true; } } catch (e) { alive = e.code === 'EPERM'; }
    if (alive) break;
    fs.unlinkSync(LOCK);
  }
  console.log('다른 검사 묶음이 이 PC에서 돌고 있다. 끝난 뒤에 다시 돌린다'); process.exit(2);
}
if (!CI) lock();
<<<<<<< /tmp/tmp.ewamF8kSx5/m2
const slots = require('../lib/slots.js'); // 한꺼번에 도는 수는 여기 하나가 정한다. 검사가 안에서 또 띄우는 것까지 센다
const run = async c => {
  const [file, ...a] = c.run.split(' '), { err, so, se, sec } = await slots.run(path.join(__dirname, file), a, { cwd: root, timeout: 900000 }), out = so + se, over = err ? '' : judge(c, out);
  return { c, ok: !err && !over, sec, out, why: err && err.killed ? '시간 초과' : err ? '검사 실패' : over };
};
=======
async function room() {
  for (let i = 0; !CI && freeGB() < NEED_GB; i++) {
    if (i >= 24) { console.log(`남은 메모리 ${freeGB().toFixed(1)}GB, ${NEED_GB}GB가 필요하다. 2분을 기다려도 모자라 멈춘다`); process.exit(2); }
    await new Promise(r => setTimeout(r, 5000));
  }
}
// 걸린 줄은 출력 어디에 있든 먼저 보인다. 끝 몇 줄만 남기면 까닭이 잘려 나간다
const tell = out => { const l = out.trim().split('\n').map(x => x.slice(0, 400)), bad = l.slice(0, -40).filter(x => /^\s*(BAD|ERR|CHECK|✗|틀린|걸림)/.test(x)).slice(0, 20); return bad.concat(bad.length ? ['…'] : [], l.slice(-40)).join('\n'); };
const run = c => new Promise(res => {
  const [file, ...a] = c.run.split(' '), t0 = Date.now();
  cp.execFile(process.execPath, [path.join(__dirname, file), ...a], { cwd: root, maxBuffer: 1 << 27, timeout: 900000 }, (err, so, se) => {
    const out = String(so || '') + String(se || ''), over = err ? '' : judge(c, out);
    res({ c, ok: !err && !over, sec: Math.round((Date.now() - t0) / 1000), out, why: err && err.killed ? '시간 초과' : err ? '검사 실패' : over });
  });
});
>>>>>>> /tmp/tmp.ewamF8kSx5/m3
(async () => {
  const q = list.slice(), done = [], wide = slots.CAP;
  await Promise.all(Array.from({ length: wide }, async () => { while (q.length) { const r = await run(q.shift()); done.push(r); console.log(`${r.ok ? '통과' : '실패'} ${r.c.run} (${r.sec}초)${r.ok ? '' : ' ' + r.why}`); } }));
  const fail = done.filter(r => !r.ok);
  for (const r of fail) console.log(`\n──── ${r.c.run}: ${r.why}\n${tell(r.out)}`);
  for (const p of suite.paused) console.log(`쉬는 검사 ${p.run}: ${p.why}`);
  console.log(`\n통과 ${done.length - fail.length}, 실패 ${fail.length}, 쉬는 것 ${suite.paused.length}`); if (fail.length) process.exit(1);
})();
