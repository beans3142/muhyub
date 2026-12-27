// 사건 틀 전부를 장면 종류(v3 설계 6.2, 열두 종류)로 분류해 src/data/scenes/scenekinds.js에 적는다.
// 엔진은 실행 중에 본문 낱말을 읽지 않고 이 표를 먼저 본다(src/engine/events/plight.js PL.kindsOf). 사건 틀에 kind를 직접 적으면 그것이 이긴다.
// 실행: node scripts/generators/scene_kinds.js [--report]   (--report: 종류별 개수와 종류 없는 사건 수만 보인다)
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
global.window = global;
const html = fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const src = m[1]; if (!/^src\/(data|engine)\//.test(src) || /scenekinds/.test(src)) continue; require(path.join(root, src)); }
global.LIFE.init();
const L = global.LIFE, PL = L.PL, T = L.TPL || [];
const tab = {}, cnt = {}; let none = 0, dup = 0;
for (const t of T) {
  if (!t || !t.id) continue;
  if (tab[t.id]) { dup++; continue; }
  const k = t.kind ? [].concat(t.kind) : PL.classify(t);
  if (!k.length) { none++; continue; }
  tab[t.id] = k; for (const x of k) cnt[x] = (cnt[x] || 0) + 1;
}
const n = Object.keys(tab).length;
console.log(`사건 틀 ${T.length} · 종류 붙음 ${n} · 종류 없음 ${none} · 같은 id ${dup}`);
console.log(PL.KINDS.map(k => `${k} ${cnt[k] || 0}`).join(' · '));
if (!process.argv.includes('--report')) {
  const body = Object.keys(tab).sort().map(id => `${JSON.stringify(id)}:${JSON.stringify(tab[id])}`).join(',\n');
  fs.writeFileSync(path.join(root, 'src', 'data', 'scenes', 'scenekinds.js'), `// 장면 종류 표(v3 설계 6.2). scripts/generators/scene_kinds.js가 만든다. 손으로 고치지 말고 사건 틀에 kind를 적은 뒤 다시 돌린다.\nwindow.SCENE_KINDS = {\n${body}\n};\n`);
  console.log('src/data/scenes/scenekinds.js 씀');
}
