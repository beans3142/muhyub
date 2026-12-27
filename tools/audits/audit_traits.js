// 특성이 얼마나 자주 붙고 사라지는지 센다. 실행: node tools/audits/audit_traits.js [생 수]
global.window = global;
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..', '..'), html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
const LIFE = global.LIFE; LIFE.init();
const NEW = new Set([...LIFE.MK.RULES, ...LIFE.MK.MARKS].map(r => r.n).concat(LIFE.MK.SQ.map(x => x[1])));
const N = +(process.argv[2] || 200);
const lost = {}, gained = {}, held = {}, why = {}, lostPer = [], gainPer = [];
let adults = 0; const ever = {}, perLife = [], adaptN = {};
const strip = s => s.replace(/<[^>]+>/g, '');
for (let i = 0; i < N; i++) {
  const P = LIFE.create({ seed: 3000 + i * 7919, noWorld: true }); P.auto = true;
  const gen = LIFE.run(P); let r = gen.next(), g = 0;
  while (!r.done && g++ < 100000) { let a; if (r.value && r.value.ask) a = Math.floor(P.R() * r.value.options.length); r = gen.next(a); }
  if (P.age < 16) continue; adults++;
  const gotAt = {}; let nl = 0, ng = 0;
  for (const c of P.log) for (const l of c.lines) {
    const t = strip(l.t || '');
    for (const m of t.matchAll(/「([^」]+)」[이가] (몸에 붙었다|내 것이 되었다|몸에 배었다|생겼다|떨쳐지지 않는다)/g)) { gained[m[1]] = (gained[m[1]] || 0) + 1; gotAt[m[1]] = c.age; ng++; }
    for (const m of t.matchAll(/「([^」]+)」[이가] 사라졌다/g)) { lost[m[1]] = (lost[m[1]] || 0) + 1; nl++; if (gotAt[m[1]] != null) (held[m[1]] = held[m[1]] || []).push(c.age - gotAt[m[1]]); const w = t.split('「' + m[1] + '」')[0].slice(-26); why[m[1]] = why[m[1]] || {}; why[m[1]][w] = (why[m[1]][w] || 0) + 1; }
    for (const m of t.matchAll(/「([^」]+)」[을를] (떨쳐 냈다|이겨 냈다|벗어났다|털어 냈다)/g)) { lost[m[1]] = (lost[m[1]] || 0) + 1; nl++; }
  }
  lostPer.push(nl); gainPer.push(ng);
  const mine = new Set([...P.traits.map(t => t.n), ...Object.keys(P.flags.lostT || {})].filter(n => NEW.has(n)));
  for (const n of mine) ever[n] = (ever[n] || 0) + 1; perLife.push(mine.size);
  for (const [n, r] of Object.entries(P.tst || {})) if (r.lv === 3 && LIFE.MK.perm(n) && P.traits.some(t => t.n === n)) adaptN[n] = (adaptN[n] || 0) + 1;
}
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
console.log(`성인 ${adults}생, 생당 얻은 특성 중앙 ${med(gainPer)}, 사라진 특성 중앙 ${med(lostPer)}, 평균 ${(lostPer.reduce((a, b) => a + b, 0) / adults).toFixed(1)}`);
console.log('많이 사라진 특성 (사라진 수 / 얻은 수, 지닌 햇수 중앙):');
for (const [k, v] of Object.entries(lost).sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(` ${v} / ${gained[k] || 0}  ${k}  지닌 해 ${held[k] ? med(held[k]) : '?'}  까닭: ${Object.entries(why[k] || {}).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0].trim()).join(' | ')}`);

console.log(`
27단계 새 특성 ${NEW.size}종: 생당 중앙 ${med(perLife)}, 평균 ${(perLife.reduce((a, b) => a + b, 0) / adults).toFixed(1)}, 한 번이라도 나온 것 ${Object.keys(ever).length}`);
const cats = {}; for (const r of [...LIFE.MK.RULES, ...LIFE.MK.MARKS]) cats[r.n] = r.cat; for (const x of LIFE.MK.SQ) cats[x[1]] = '후유증';
const byCat = {}; for (const n of NEW) { const k = cats[n]; (byCat[k] = byCat[k] || []).push(`${n} ${ever[n] || 0}`); }
for (const [k, v] of Object.entries(byCat)) console.log(` [${k}] ` + v.join(', '));
console.log('몸에 익은 것(사라지지 않고 남음):', Object.entries(adaptN).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join(', '));
