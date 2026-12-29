// 생을 여럿 도는 검사를 몫으로 나눠 함께 돌리고, 잰 것을 모두 합친 뒤에 판정한다(2026-12-28). 비율과 합계의 한도를 몫마다 따로 보지 않으려는 것이다.
//   for (let i = 0; i < N; i++) { if (!split.turn()) continue; ... }   한 바퀴가 일 하나다. 겹친 되풀이여도 된다
//   split.join({ M, S })                                              되풀이가 끝난 자리에 둔다. 이 아래의 판정은 합친 값으로 한 번만 돈다
//   ({ a, b } = split.join({ a, b }))                                 수는 돌려받아 넣는다. 묶음(배열·객체·Map·Set)은 제자리에서 합쳐진다
// 합치는 법: 수는 더하고, 배열은 잇고, Set은 모으고, 객체와 Map은 열쇠마다 합친다. 그래서 0이나 빈 묶음에서 시작해야 하고, 가장 큰 값 같은 것은 배열로 모아 뒤에 고른다. 되풀이 안에서 새로 만드는 칸 배열([0, 0, 0])은 이어 붙어 버리니 { 0: 0, 1: 0 }처럼 열쇠로 센다.
// 몫끼리는 앞 생의 결과를 서로 모른다. 앞 생을 보고 다음 생을 정하는 되풀이에는 쓰지 않는다.
const cp = require('node:child_process'), slots = require('./slots.js'), MARK = '\n@@split ';
const enc = v => typeof v === 'number' && !Number.isFinite(v) ? { $n: String(v) } : v instanceof Map ? { $m: [...v].map(([k, x]) => [k, enc(x)]) } : v instanceof Set ? { $s: [...v].map(enc) }
  : Array.isArray(v) ? v.map(enc) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) : v;
const dec = v => !v || typeof v !== 'object' ? v : Array.isArray(v) ? v.map(dec) : v.$n ? Number(v.$n) : v.$m ? new Map(v.$m.map(([k, x]) => [k, dec(x)])) : v.$s ? new Set(v.$s.map(dec)) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)]));
const slotsOf = new WeakSet(); // 되풀이 전부터 수가 든 배열([0, 0, 0, 0])은 칸마다 세는 것이다. 잇지 않고 칸끼리 더한다
function mark(v) { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) { if (v.length && v.every(x => typeof x === 'number')) slotsOf.add(v); } else if (v instanceof Map) v.forEach(mark); else if (!(v instanceof Set)) Object.values(v).forEach(mark); }
function add(a, b) {
  if (a === undefined || a === null) return b; if (b === undefined || b === null) return a;
  if (typeof a === 'number') return a + b;
  if (slotsOf.has(a)) { b.forEach((x, i) => { a[i] = (a[i] || 0) + x; }); return a; }
  if (Array.isArray(a)) { for (const x of b) a.push(x); return a; }
  if (a instanceof Set) { for (const x of b) a.add(x); return a; }
  if (a instanceof Map) { for (const [k, x] of b) a.set(k, add(a.get(k), x)); return a; }
  if (typeof a === 'object') { for (const k of Object.keys(b)) a[k] = add(a[k], b[k]); return a; }
  return a;
}
if (require.main === module) { // 몫들을 띄우고 나온 것을 이어 보낸다
  const [file, ...args] = process.argv.slice(2), n = slots.CAP;
  Promise.all(Array.from({ length: n }, (_, k) => slots.run(file, args, { env: { MUHYUB_SPLIT: `${k}/${n}` } }))).then(l => {
    const bad = l.find(r => r.err || !r.so.includes(MARK)); if (bad) { process.stderr.write((bad.so.slice(-2000) + bad.se || String(bad.err)) + '\n'); process.exitCode = 1; return; }
    process.stdout.write(JSON.stringify(l.map(r => { const i = r.so.lastIndexOf(MARK); return { log: r.so.slice(0, i), got: JSON.parse(r.so.slice(i + MARK.length)) }; })));
  });
} else {
  const mine = process.env.MUHYUB_SPLIT ? process.env.MUHYUB_SPLIT.split('/').map(Number) : null, alone = !mine && slots.CAP < 2; let at = 0;
  exports.child = !!mine;
  exports.turn = () => alone || !!mine && at++ % mine[1] === mine[0];
  exports.join = state => {
    if (alone) return state;
    if (mine) { const s = MARK + JSON.stringify(enc(state)), b = Buffer.from(s); for (let i = 0; i < b.length;) try { i += require('node:fs').writeSync(1, b, i); } catch (e) { if (e.code !== 'EAGAIN') throw e; } process.exit(0); }
    const out = JSON.parse(cp.execFileSync(process.execPath, [__filename, process.argv[1], ...process.argv.slice(2)], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'inherit'] }));
    mark(state); for (const { log, got } of out) { if (log.trim()) console.log(log.trim()); add(state, dec(got)); } return state;
  };
}
