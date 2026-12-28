// 무거운 검사를 이 기계에서 한꺼번에 몇 개까지 돌릴지 한곳에서 정한다. 검사가 다른 검사를 띄울 때는 cp.execFile/spawn 대신 이것을 쓴다.
// 자리표는 임시 폴더의 파일이라 따로 띄운 검사끼리도 서로 센다. 자리가 없으면 기다린다(기다린 시간은 시간 제한에 넣지 않는다).
// 자리를 받은 검사가 다시 여럿을 띄우면 제 자리를 먼저 내놓는다. 그러지 않으면 서로 기다리다 멈춘다.
// 셸에서 직접 여럿 띄우는 것은 .claude/hooks/check_jobs.cjs가 막는다.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), cp = require('node:child_process');
// 개발 PC에서는 다른 일과 같이 돈다: 둘씩만, 낮은 우선순위로 돌리고, 남은 메모리가 모자라면 미룬다(2026-12-28: PC가 멈춰 작업이 날아갔다). GitHub와 클라우드 세션(CLAUDE_CODE_REMOTE)은 혼자 쓰는 기계라 코어를 다 써 넷까지 돌린다.
const GB = 2 ** 30, CI = !!process.env.CI || process.env.CLAUDE_CODE_REMOTE === 'true', NEED_GB = 6, TOP = CI ? Math.min(4, os.cpus().length) : Math.max(1, Math.min(2, os.cpus().length - 1)), want = parseInt(process.env.MUHYUB_JOBS, 10);
const CAP = want >= 1 ? Math.min(TOP, want) : TOP; // 환경 변수로는 줄일 수만 있다
const DIR = process.env.MUHYUB_SLOTS || path.join(os.tmpdir(), 'muhyub-slots'), LOCK = path.join(DIR, 'lock');
const sleep = ms => new Promise(r => setTimeout(r, ms)), alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } }, drop = f => { try { fs.unlinkSync(f); } catch { /* 이미 없다 */ } };
let seq = 0, spent = 0; // spent: 이 검사가 띄운 것들이 돈 시간의 합. regress.js가 몫을 고르게 나누는 데 쓴다
if (process.env.MUHYUB_SLOT) process.on('exit', () => { if (spent > 0) try { fs.writeSync(2, `\n[함께 돈 시간 합 ${Math.round(spent)}초]\n`); } catch { /* 닫힌 출력 */ } });
function tryTake() { // 자리표 하나를 집는다. 없으면 null. 여럿이 한꺼번에 보지 않게 잠근다
  fs.mkdirSync(DIR, { recursive: true });
  try { fs.mkdirSync(LOCK); } catch { try { if (Date.now() - fs.statSync(LOCK).mtimeMs > 10000) fs.rmdirSync(LOCK); } catch { /* 그새 풀렸다 */ } return null; }
  try {
    const held = fs.readdirSync(DIR).filter(f => /^s\d+$/.test(f)).filter(f => { const pid = +read(path.join(DIR, f)).split(' ')[0]; if (pid && alive(pid)) return true; drop(path.join(DIR, f)); return false; }); // 죽은 주인의 자리는 거둔다
    if (held.length >= CAP) return null;
    let k = 0; while (held.includes('s' + k)) k++;
    const f = path.join(DIR, 's' + k), tok = `${process.pid} ${++seq} ${Date.now()}`; fs.writeFileSync(f, tok); return { f, tok };
  } finally { try { fs.rmdirSync(LOCK); } catch { /* 이미 풀렸다 */ } }
}
const give = s => { if (s && read(s.f) === s.tok) drop(s.f); };
async function room() { // 2분을 기다려도 모자라면 멈춘다
  for (let i = 0; !CI && os.freemem() < NEED_GB * GB; i++) { if (i >= 24) { console.log(`남은 메모리 ${(os.freemem() / GB).toFixed(1)}GB, ${NEED_GB}GB가 필요하다. 2분을 기다려도 모자라 멈춘다`); process.exit(2); } await sleep(5000); }
}
async function take() { await room(); let s; while (!(s = tryTake())) await sleep(150 + Math.random() * 150); return s; }
function giveMine() { const m = process.env.MUHYUB_SLOT; if (!m) return; delete process.env.MUHYUB_SLOT; const i = m.indexOf('|'); give({ f: m.slice(0, i), tok: m.slice(i + 1) }); }
// node로 파일 하나를 자리 안에서 돌린다 → { err, so, se, sec }
async function run(file, args = [], opt = {}) {
  if (!CI) try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* 못 낮추면 그대로 돈다 */ }
  giveMine(); const s = await take(), t0 = Date.now();
  return new Promise(res => cp.execFile(process.execPath, [file, ...args], { maxBuffer: 1 << 27, ...opt, env: { ...process.env, ...opt.env, MUHYUB_SLOT: `${s.f}|${s.tok}` } }, (err, so, se) => { give(s); spent += (Date.now() - t0) / 1000; res({ err, so: String(so || ''), se: String(se || ''), sec: Math.round((Date.now() - t0) / 1000) }); }));
}
module.exports = { CAP, DIR, run };
