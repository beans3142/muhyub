// 삶의 길을 사는 생을 읽는다. node tools/qa/read_calling.cjs <길> [씨앗] [몇 생] [--full]   full이면 장면의 글을 모두 찍는다
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8'); globalThis.window = globalThis;
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init(); const [way, s0, n0] = process.argv.slice(2).filter(x => x[0] !== '-'), full = process.argv.includes('--full'), W = LIFE.SPAWN && G_way(way);
function G_way(w) { return ({ doctor: 'doctor', herb: 'herb', merchant: 'merchant', cook: 'cook', escort: 'escort', office: 'clerk', farm: 'stay', fisher: 'stay' })[w] || w; }
const G_CAREER = { doctor: 'doctor', herb: 'herb', merchant: 'merchant', cook: 'cook', farm: 'farm', fisher: 'fisher', office: 'scholar' };
const C = LIFE.CALL, sum = [];
for (let i = 0; i < (+n0 || 4); i++) {
  const seed = (+s0 || 100) + i * 7919, P = V2.create({ seed, start: 'village' }); P.auto = false; const L = []; let any = 0;
  const g = LIFE.run(P); let r = g.next(), k = 0, h = seed; const rnd = n => (h = (h * 1103515245 + 12345) >>> 0, (h >>> 8) % n);
  while (!r.done && k++ < 60000) { const q = r.value; let a = null;
    if (q && q.talk) { const t = q.talk; if (t.id === 'scene' && t.ev && C.ids.some(id => CALLING[id].ev.some(e => e.id === t.ev))) { if (t.first) { L.push(`${P.age}세 ${P.year}년 「${t.title}」 ${P.career || '-'}${P.rung || 0} 단${C.rung(P, way)} 솜씨${Math.round(C.skill(P, way) || 0)} 돈${Math.round(P.wealth)}`); any++; } if (full) for (const b of t.beats) if (b.t) L.push('    ' + (b.who ? b.who + (b.dir ? `(${b.dir})` : '') + ': ' : '') + b.t); if (t.opts) { a = rnd(t.opts.length); if (full) t.opts.forEach((o, j) => L.push(`      ${j === a ? '▶' : '·'} ${o}`)); } } else if (t.opts) a = rnd(t.opts.length); }
    else if (q && q.ask && q.options && !q.input) { a = LIFE.autoPick(P, q.options, P.R); if (/앞길을 정하는 날/.test(q.ask) && W) { const j = q.options.findIndex(o => (LIFE.SPAWN.wayOf ? LIFE.SPAWN.wayOf(o) : '') === W); const z = SPAWN.WAYS && SPAWN.WAYS[W]; const jj = j >= 0 ? j : q.options.findIndex(o => z && String(Array.isArray(o) ? o[0] : o.t || o).includes(String(z.t || z.n || '').slice(0, 6))); if (jj >= 0) a = jj; } }
    if (P.career !== G_CAREER[way] && !P.member && P.age >= 17 && G_CAREER[way] && !P._tk) { P._tk = 1; LIFE._in.setCareer(P, G_CAREER[way], ''); }
    r = g.next(a); }
  console.log(`\n── ${seed} ${P.name} ${P.sex === 'f' ? '여' : '남'} 끝 ${P.age}세, 길 장면 ${any}, 이 길 ${C.road(P, way) || '없음'}, 열린 길 ${Object.keys(C.st(P).open).join(',')}, 불리는 말 ${C.title(P, way)}`); console.log(L.join('\n')); sum.push(any); }
console.log('\n생마다 길 장면', sum.join(' '));
