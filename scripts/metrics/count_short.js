// 짧은 본문·결과 없는 선택지 세기(원장 L-A205·L-A093). 고칠 자리를 숫자로 먼저 본다.
// 1) 본문이 짧고(대사 없이 일흔 자 미만) 첫 문장에 까닭이 없는 사건
// 2) 판정이 있는데 실패 글(r.bad·fum)이 없어 「일이 꼬였다」 같은 공용 한 줄로 끝나는 선택지
// 쓰는 법: node scripts/metrics/count_short.js [--list N]   (v2 게임에서 실제로 쓰는 대본만 센다: v2/index.html이 싣는 파일)
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..', '..');
process.chdir(root);
global.window = global;
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.navigator = { userAgent: 'node' };
global.document = { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, appendChild() {}, setAttribute() {} }), body: { appendChild() {}, classList: { add() {}, remove() {} } } };
const html = fs.readFileSync('v2/index.html', 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const s = m[1]; if (!/^src\/(data|engine)/.test(s)) continue; try { vm.runInThisContext(fs.readFileSync(s, 'utf8'), { filename: s }); } catch (e) { /* 화면 쪽 파일은 건너뛴다 */ } }
LIFE.init();
const N = +(process.argv[process.argv.indexOf('--list') + 1] || 0) || 0;
const body = t => String(Array.isArray(t.s) ? t.s[0] : t.s || '');
const short = [], noFail = []; let covered = 0, acted = 0; const G = global;
for (const t of LIFE.TPL) {
  if (!t || !t.ch) continue;
  if (t.act || (LIFE.ACT && LIFE.ACT.def && LIFE.ACT.def(t.id))) { acted++; continue; } // 장면 실행기(src/engine/events/act.js, src/data/scenes/evl)가 도입을 따로 쓴다
  // 장면 대본(LIFE.SCENES[id])이 있으면 그 본문이 뜬다. 수 대본(G.RP_EV[제목])은 선택지만 바꾸므로 본문 길이와는 따로 센다
  const sc = LIFE.SCENES && LIFE.SCENES[t.id], rp = G.RP_EV && G.RP_EV[t.n];
  const b = (sc && sc.s ? String([].concat(sc.s)[0]) : body(t)).replace(/\{[^}]+\}/g, '그');
  if (b && b.length < 70 && !/"/.test(b)) { short.push([t.id, t.src, b.length, b]); if (rp) covered++; }
  for (const c of t.ch) {
    if (!c || !c.c || c.c === '없음' || c.c === '싸움' || !(c.dc > 0)) continue;
    const r = c.r || {};
    if (!r.bad && !r.fum && !(c.bad && c.bad.length && r.ok && /[.!?]$/.test(String(r.ok)) && false)) noFail.push([t.id, t.src, c.t]);
  }
}
const bySrc = l => l.reduce((o, x) => (o[x[1]] = (o[x[1]] || 0) + 1, o), {});
console.log(JSON.stringify({ tpl: LIFE.TPL.length, playedAsScene: acted, shortWithChoiceScript: covered, shortBodies: short.length, shortBySrc: bySrc(short), checksWithoutFailText: noFail.length, noFailBySrc: bySrc(noFail) }, null, 1));
if (N) { console.log('-- 짧은 본문'); for (const x of short.slice(0, N)) console.log(x.join(' | ')); console.log('-- 실패 글 없는 판정'); for (const x of noFail.slice(0, N)) console.log(x.join(' | ')); }
