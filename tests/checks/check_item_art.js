// 가게·가방·선물에 나오는 물건마다 그림이 있는지 본다. 글자 패(物)로 떨어지는 물건이 있으면 실패한다
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'), bad = [];
const files = new Set(fs.readdirSync(path.join(root, 'assets', 'items')).map(f => f.replace(/\.webp$/, '')));
const LIFE = { _in: {} }, G = { LIFE }; G.window = G;
const run = f => new Function('window', 'globalThis', 'LIFE', fs.readFileSync(path.join(root, f), 'utf8'))(G, G, LIFE);
run('src/data/world/goods.js'); run('src/engine/systems/bag.js');
const { BAG } = LIFE, see = (n, d) => { const p = BAG.pic(n, d), a = p.art || p.alt; if (!a || !files.has(a)) bad.push(`${n}: ${a || '그림 없음'}`); return a; };
let count = 0;
const ARMS = { 검: /^w_(mingbing|baojian|shenbing)$/, 도: /^w_do$/, 창: /^w_chang$/, 봉: /^w_bong$/, 수투: /^w_sutu$/, 비도: /^w_bido$/, 채찍: /^w_pyeon$/, 활: /^w_gung$/, 도끼: /^w_bu$/, 철선: /^w_seon$/ };
for (const g of Object.values(G.GOODS)) {
  const names = g.use === 'arm' ? Object.keys(ARMS).flatMap(w => g.n.includes('{w}') ? [[g.n.replace('{w}', w), w]] : [[`이름난 장인의 ${w}`, w], [`운철 ${w} 「빈 이름」`, w], [g.n, '검']]) : [[g.n, null]];
  for (const [n, w] of names) { count++; const a = see(n, g); if (w && a && !ARMS[w].test(a)) bad.push(`${n}: ${a}은(는) ${w} 그림이 아니다`); }
}
for (const n of ['가시 속갑', '냉옥 좌대', '만년한철', '운철', '화섭자', '진천뢰', '봉인한 궤짝']) { count++; see(n, BAG.def({ g: Object.keys(G.GOODS).find(k => G.GOODS[k].n === n) || 'old', n, tags: [], q: '하품' })); }
for (const q of ['최하품', '하품', '중품', '상품', '극품', '내단']) { count++; see('이름 모를 약', BAG.def({ g: 'pill', n: '이름 모를 약', q })); }
for (const f of ['src/engine/systems/economy.js', 'src/engine/systems/giving.js']) for (const m of fs.readFileSync(path.join(root, f), 'utf8').matchAll(/\b(?:art|land|money): (?:f\.id === 'tang' \? '(\w+)' : )?'([a-z]+_?\w*)'/g)) for (const a of [m[1], m[2]]) if (a) { count++; if (!files.has(a)) bad.push(`${f}: ${a}`); }
console.log(bad.length ? `물건 그림 ${bad.length}건 어긋남\n` + bad.join('\n') : `물건 ${count}가지에 그림이 모두 있다`);
process.exit(bad.length ? 1 : 0);
