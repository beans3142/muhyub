// 특성 효과의 열쇠가 엔진에 닿는가(T60, 2026-12-08). 몇 분이면 끝난다.
// 1) check{라벨}: N생을 돌려 실제로 열린 판정(스탯·라벨)을 모으고, 같은 규칙(life.js check)으로 걸리는지 본다.
// 2) mul{이름}·special·ban: 엔진 코드가 그 이름을 읽는지 본다.
// 실행: node tools/checks/check_trait_keys.js [생 수=22]
global.window = global;
const path = require('path'), fs = require('fs');
const R = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(R, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(path.join(R, m[1]));
const L = global.LIFE; L.init();
const N = +(process.argv[2] || 30); // 열두 생은 은신이나 비밀 같은 드문 판정이 한 번도 안 열리는 때가 있어 수가 열씩 출렁였다(2026-12-28)
const seenCk = new Map();
L.ckSpy = (stat, label) => { const k = `${stat || ''}\u0001${label || ''}`; seenCk.set(k, (seenCk.get(k) || 0) + 1); };
const split = require('../lib/split.cjs'); // 생을 나눠 돌리고 합쳐서 판정한다
for (let i = 0; i < N; i++) {
  if (!split.turn()) continue;
  const P = V2.create({ seed: 4242 + i * 131, start: V2.START_IDS[(i) % V2.START_IDS.length] }); P.auto = true;
  const g = L.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 3e5) { let a; if (r.value && r.value.ask) a = Math.floor(P.R() * r.value.options.length); r = g.next(a); }
}
split.join({ seenCk });
L.ckSpy = null;
const opened = [...seenCk.keys()].map(k => k.split('\u0001'));
const src = fs.readdirSync(path.join(R, 'engine'), {recursive:true, withFileTypes:true}).filter(e => e.isFile() && e.name.endsWith('.js')).map(e => fs.readFileSync(path.join(e.parentPath || e.path, e.name), 'utf8')).join('\n') + fs.readFileSync(path.join(R, 'data', 'traitbook.js'), 'utf8'); // 특성 이름으로 여는 사건(traitbook)도 읽는 곳이다
const tfSp = [...src.matchAll(/\.special\(P, '([^']+)'/g)].map(m => m[1]);
const tfCk = new Set([...src.matchAll(/TF\.ck\(P, '([^']+)'/g)].map(m => m[1]));
const G = global, pool = [...(G.TRAITS || []), ...(G.TRAITS_STORY || []), ...(G.TRAITS_EVENT || []), ...(G.TRAITS_MINOR || [])];
const seen = new Set(), dead = [];
const ART_KEYS = new Set(['검', '도', '창', '봉', '권', '장', '각', '지법', '암기', '편', '곤']);
const fakeP = { arts: [], traits: [] };
const hit = k => tfCk.has(k) || src.includes(`tsum(P, '${k}')`) || src.includes(`x.${k} `) || src.includes(`c.${k} `) || k.split('·').every(w => ART_KEYS.has(w)) /* 무공 종류 열쇠는 싸움(life.js kindCk)이 읽는다 */ || opened.some(([stat, label]) => L.ckMatch(fakeP, k, stat, label));
for (const t of pool) {
  if (seen.has(t.n)) continue; seen.add(t.n);
  const fx = t.fx || {};
  for (const k of Object.keys(fx.check || {})) if (!hit(k)) dead.push(['check', t.n, k]);
  for (const k of Object.keys(fx.mul || {})) if (!src.includes(`'${k}'`)) dead.push(['mul', t.n, k]);
  for (const k of [].concat(fx.special || [])) if (!src.includes(`'${t.n}'`) && !tfSp.some(a => String(k).includes(a))) dead.push(['special', t.n, k]);
}
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, opened.map(x => x.join(' | ')).join(String.fromCharCode(10)));
console.log(`특성 ${seen.size}종, ${N}생에서 열린 판정 ${opened.length}가지. 엔진에 닿지 않는 열쇠 ${dead.length}개`);
for (const d of dead) console.log(d.join(' | '));
