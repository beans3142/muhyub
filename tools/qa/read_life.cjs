// 한 생을 플레이어가 읽는 차례 그대로 글로 뽑는다(docs/design/story/scene-craft.md 5절 「플레이로 다시 읽기」).
// node tools/qa/read_life.cjs <시작 번호> <몇 생> <나올 폴더> [제목에 든 말]
// 넷째 값을 주면 그 말이 제목에 든 물음과 그 뒤에 이어진 글만 뽑는다. 번호가 같으면 같은 생이다. 여러 개를 나눠 동시에 돌려도 된다(둘까지)
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global;
const html = fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init();
const [from, n, dir, only] = [+process.argv[2] || 0, +process.argv[3] || 1, process.argv[4] || '.', process.argv[5]];
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/⁠/g, '').replace(/\s+/g, ' ').trim();
for (let i = from; i < from + n; i++) {
  const out = [], seen = new WeakSet(), P = V2.create({ seed: 9100 + i * 7919, start: V2.START_IDS[i % 12] }); P.auto = false;
  let on = !only; const put = t => { if (on) out.push(t); };
  const flush = () => { for (const c of (P.log || []).slice(-2).concat(P.card || [])) for (const l of (c && c.lines) || []) if (!seen.has(l)) { seen.add(l); if (l.cls !== 'pick') put(`    ${plain(l.t)}`); } };
  const g = LIFE.run(P), t0 = Date.now(); let r = g.next(), k = 0;
  try {
    while (!r.done && k++ < 30000 && Date.now() - t0 < 60000) {
      const v = r.value; let a = null; flush();
      if (v && v.talk) { const q = v.talk; if (only) on = plain(q.title).includes(only); put(`\n[${P.age}] ◎ ${plain(q.title)}`); for (const b of q.beats || []) if (b.t) put(`  ${b.who ? `${b.who}${b.dir ? `(${b.dir})` : ''}: ` : ''}${plain(b.t)}`); if (q.opts) { a = Math.floor(P.R() * q.opts.length); q.opts.forEach((o, j) => put(`   ${j === a ? '▶' : '·'} ${plain(o)}`)); } }
      else if (v && v.ask && !v.input) { const os = v.options || []; a = LIFE.autoPick(P, os, P.R); if (!Number.isInteger(a)) a = 0; if (only) on = plain(v.ask).includes(only);
        put(`\n[${P.age}] ■ ${plain(v.ask)}\n  ${plain(v.text)}`); os.forEach((o, j) => put(`   ${j === a ? '▶' : '·'} ${plain(Array.isArray(o) ? o[0] : o && (o.t || o.n) || o)}`)); }
      r = g.next(a);
    }
  } catch (e) { out.push(`멈춤 ${P.year}: ${e.stack.slice(0, 500)}`); process.exitCode = 1; }
  flush(); fs.writeFileSync(path.join(dir, `life_${i}.txt`), `${P.name} · ${V2.START_IDS[i % 12]} · ${P.age}세까지\n${out.join('\n')}\n`);
  console.log(`${i} ${V2.START_IDS[i % 12]} ${P.age}세 물음 ${k}`);
}
