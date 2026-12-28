// 앞서 한 생이 뒤의 생을 바꾸지 않는가: 같은 씨앗의 생은 혼자 돌든 다른 생들 뒤에 돌든 기록이 같아야 한다(2026-12-28).
// 생마다 새 프로세스에서 혼자 돌린 것과, 한 프로세스에서 이어 돌린 것을 견준다. 실행: node tools/checks/check_life_order.cjs [번호,번호,…]
// 어긋나면 엔진이나 자료의 어딘가에 앞 생이 남긴 것이 있다. 처음에는 V2.create가 G.ORIGINS에 덧붙인 출신이 남아, 만나는 사람의 생업이 달라졌다.
const fs = require('node:fs'), path = require('node:path'), slots = require('../lib/slots.js'), root = path.join(__dirname, '..', '..');
const args = process.argv.slice(2), LIST = (args.find(a => /^\d/.test(a)) || '0,5,12,17').split(',').map(Number);
if (args.includes('--run')) {
  global.window = global;
  for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(path.join(root, m[1]));
  LIFE.init(); const out = [];
  for (const i of LIST) {
    const P = V2.create({ seed: 5000 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = true;
    const g = LIFE.run(P); let r = g.next(), n = 0; while (!r.done && n++ < 100000) r = g.next(r.value && r.value.ask ? LIFE.autoPick(P, r.value.options || [], P.R) : null);
    out.push({ i, age: P.age, l: P.log.flatMap(c => (c.lines || []).map(l => `${c.age}세 ${String(l.t).replace(/<[^>]+>/g, '')}`)), job: P.bonds.map(b => `${b.name} ${b.job || ''}`) });
  }
  fs.writeFileSync(args[args.indexOf('--run') + 1], JSON.stringify(out));
} else (async () => {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'order-')), go = async (k, l) => { const f = path.join(dir, k + '.json'), r = await slots.run(__filename, [l.join(','), '--run', f]); if (r.err) throw Error(r.se || String(r.err)); return JSON.parse(fs.readFileSync(f, 'utf8')); };
  let bad = 0;
  try {
    // 앞에서부터와 뒤에서부터 이어 돌린다. 첫 생은 혼자 돈 것과 같으므로 두 줄이 서로의 잣대가 된다. 사이의 생은 혼자 돌린 것과 견준다
    const [fwd, back, ...solo] = await Promise.all([go('f', LIST), go('b', LIST.slice().reverse()), ...LIST.slice(1, -1).map(i => go('s' + i, [i]))]);
    const alone = new Map([[LIST[0], fwd[0]], [LIST.at(-1), back[0]], ...solo.map(l => [l[0].i, l[0]])]);
    for (const [name, l] of [['차례대로', fwd], ['거꾸로', back]]) for (const x of l) {
      const a = alone.get(x.i), k = x.l.findIndex((t, j) => t !== a.l[j]), q = x.job.findIndex((t, j) => t !== a.job[j]);
      if (k < 0 && q < 0 && x.l.length === a.l.length && x.age === a.age) continue;
      bad++; console.log(`어긋남 ${name} ${x.i}번 생(혼자 ${a.age}세, 이어서 ${x.age}세)\n  혼자   ${k >= 0 ? a.l[k] : a.job[q]}\n  이어서 ${k >= 0 ? x.l[k] : x.job[q]}`);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  console.log(`생 ${LIST.length}개를 혼자, 차례대로, 거꾸로 돌렸다. 어긋남 ${bad}`); process.exitCode = bad ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
