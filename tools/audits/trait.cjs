// 특성 찾기와 색인. 꼬리표는 engine/cultivation/traittag.js가 효과 칸에서 읽는다(한 특성이 여럿에 속한다).
//   node tools/audits/trait.cjs                     꼬리표마다 몇 가지인지
//   node tools/audits/trait.cjs BATTLE TRAINING     둘 다에 속하는 특성
//   node tools/audits/trait.cjs 싸움 독 -순간       싸움이면서 「독」이 든 것 가운데 싸움의 한순간이 없는 것(-낱말은 뺀다)
//   node tools/audits/trait.cjs --write | --check   색인 docs/kb/generated/traits.json을 쓴다 | 낡았는지 본다
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..'); process.chdir(ROOT); global.window = globalThis;
for (const [, f] of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(f)) require(path.resolve(f));
LIFE.init();
const T = LIFE.TAG, OUT = 'docs/kb/generated/traits.json', args = process.argv.slice(2);
const seen = new Map();
for (const k of Object.keys(globalThis).filter(k => /^TRAITS/.test(k) && k !== 'TRAITS_RETIRED' && Array.isArray(globalThis[k]))) for (const t of globalThis[k]) if (t && t.n && !seen.has(t.n)) seen.set(t.n, t);
const files = []; ['data', 'engine', 'v2/data', 'v2/engine', 'v2/combat/engine'].forEach(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)) /* 폴더를 읽는 순서가 Windows와 Linux에서 다르다 */) { const p = d + '/' + e.name; if (e.isDirectory()) walk(p); else if (/\.js$/.test(p) && !/^data\/(traits|trait_|latent)/.test(p)) files.push([p, fs.readFileSync(p, 'utf8')]); } });
// 이름을 따옴표로 적었거나 표의 이름으로 쓴 자리. 한 번에 훑어 이름마다 파일을 모은다
const at = new Map();
for (const [p, s] of files) for (const m of s.matchAll(/['"`]([가-힣][가-힣 ·]*)['"`]|(?:^|[{,\s])([가-힣]+):/gm)) { const n = m[1] || m[2]; if (seen.has(n)) (at.get(n) || at.set(n, new Set()).get(n)).add(p); }
const rows = [...seen.values()].map(t => { const w = T.why(t); return { n: t.n, tier: t.tier || '', c: t.c || '', good: t.good ?? 1, tags: T.of(t), why: Object.fromEntries(T.of(t).map(k => [k, w[k].slice(0, 6)])), fight: T.inFight(t.n), use: [...(at.get(t.n) || [])].slice(0, 6), e: String(t.e || '').replace(/`/g, '') }; }).sort((a, b) => a.n.localeCompare(b.n, 'ko'));
const text = '[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n]\n'; // 한 줄에 특성 하나: grep으로도 찾는다
if (args[0] === '--write') { fs.writeFileSync(OUT, text); console.log(`${OUT}: 특성 ${rows.length}가지`); }
else if (args[0] === '--check') {
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '', none = rows.filter(r => !r.tags.length);
  const FIGHT = globalThis.BOUT.nature.NAT, lost = Object.keys(FIGHT).filter(n => !seen.has(n) && !BOUT.traitFight(n)); // 능소화·설중매처럼 이름난 사람만 지니는 것은 bout.js TR에만 있다
  if (lost.length) { console.log('게임에 없는 특성이 싸움 표에 있다: ' + lost.join(', ')); process.exitCode = 1; }
  if (none.length > 60) { console.log(`꼬리표가 하나도 없는 특성 ${none.length}가지(한도 60): ` + none.slice(0, 20).map(r => r.n).join(', ')); process.exitCode = 1; }
  if (old !== text) { console.log('특성 색인이 낡았다. node tools/audits/trait.cjs --write'); process.exitCode = 1; }
  if (!process.exitCode) console.log(`특성 색인 통과: ${rows.length}가지, 꼬리표 없음 ${none.length}, 싸움의 한순간 ${rows.filter(r => r.fight).length}`);
} else if (!args.length) {
  for (const k of T.KEYS) console.log(`${k} ${T.NAME[k]}: ${rows.filter(r => r.tags.includes(k)).length}`);
  console.log(`전체 ${rows.length}, 둘 이상에 속함 ${rows.filter(r => r.tags.length > 1).length}, 꼬리표 없음 ${rows.filter(r => !r.tags.length).length}`);
} else {
  const key = a => T.KEYS.find(k => k === a.toUpperCase() || T.NAME[k] === a), hit = (r, a) => (key(a) ? r.tags.includes(key(a)) : JSON.stringify(r).includes(a) || (a === '순간' && !!r.fight));
  const l = rows.filter(r => args.every(a => (a[0] === '-' ? !hit(r, a.slice(1)) : hit(r, a))));
  for (const r of l) console.log(`${r.n} | ${r.tier || r.c} | ${r.tags.map(k => T.NAME[k]).join('·')} | ${r.fight ? '싸움: ' + r.fight + ' | ' : ''}${r.e.slice(0, 90)}${r.use.length ? ' | ' + r.use.map(p => path.basename(p)).join(' ') : ''}`);
  console.log(`── ${l.length}가지`);
}
