// 무공을 어디서, 몇 살에, 얼마나 쉽게 얻는지 센다. 실행: node tools/audits/audit_arts.js [생 수]
global.window = global;
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..', '..'), html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
const LIFE = global.LIFE; LIFE.init();
const flush = P => { if (P._lt) for (const a of P.arts.slice(P._ln || 0)) if (!a._tpl) a._tpl = P._lt; };
const prevOn = LIFE.onTpl; LIFE.onTpl = (P, t) => { if (prevOn) prevOn(P, t); flush(P); P._lt = t.id; P._ln = P.arts.length; };
const N = +(process.argv[2] || 300);
const src2 = {}, firstAge = [], byG = {}, perLife = [];
const wT = {}, wTop = [], firstSrc = {}, joinedAge = [], civ = { n: 0, none: 0, real: 0, quiet: 0 }, civSrc = {}, civWpn = [];
let none = 0, adults = 0, viaTeacher = 0, viaBook = 0;
const careerOf = {};
for (let i = 0; i < N; i++) {
  const P = LIFE.create({ seed: 5000 + i * 7919, noWorld: true }); P.auto = true;
  const gen = LIFE.run(P); let r = gen.next(), g = 0;
  while (!r.done && g++ < 100000) { if (P.member) P._wasM = 1; let ans; if (r.value && r.value.ask) ans = Math.floor(P.R() * r.value.options.length); r = gen.next(ans); }
  flush(P); if (P.age < 16) continue; adults++;
  for (const t of P.traits) if (/^w_/.test(t.id) || /합일|권의일체|심검/.test(t.n)) wT[t.n] = (wT[t.n] || 0) + 1; wTop.push(Math.max(0, ...Object.values(P.wpn || {})));
  const arts = P.arts.filter(a => a.def);
  if (!arts.length) none++;
  perLife.push(arts.length);
  const ys = arts.map(a => a.year - (P.year - P.age)).filter(x => x >= 0);
  if (ys.length) firstAge.push(Math.min(...ys));
  for (const a of arts) {
    const k = (a.from || '?').replace(/[가-힣]+(에게서|에게|이가|가) /, '○○$1 ').replace(/「[^」]+」/g, '「○」').replace(/\d+해/, 'N해').slice(0, 30);
    src2[k] = (src2[k] || 0) + 1; byG[a.def.g] = (byG[a.def.g] || 0) + 1;
  }
  if (arts.length) { const f = arts.slice().sort((x, y) => x.year - y.year)[0]; const k = (f._tpl && /전수받았다$/.test(f.from) ? f._tpl + ' ' + f.def.n + ' ' : '') + (f.from || '?').replace(/[가-힣]+(에게서|에게|이가|가) /, '○○$1 ').replace(/「[^」]+」/g, '「○」').slice(0, 40); firstSrc[k] = (firstSrc[k] || 0) + 1; }
  const evs = {}; for (const c of P.log) for (const l of c.lines) { const m = (l.t || '').match(/전수받았다/); if (m) {} }
  joinedAge.push(P.flags.joinAge || -1);
  const everMember = !!P._wasM;
  if (!everMember) { civ.n++; if (!arts.length) civ.none++; if (arts.some(a => !a.def.basic && (a.def.roles || [a.def.role]).includes('공격'))) civ.real++; for (const a of arts) if (!a.def.basic) { const k = (a._tpl && /전수받았다$/.test(a.from) ? a._tpl + ' ' : '') + (a.from || '?').replace(/[가-힣]+(에게서|에게|이가|가) /, '○○$1 ').slice(0, 30); civSrc[k] = (civSrc[k] || 0) + 1; } civWpn.push(Math.max(0, ...Object.values(P.wpn || {}))); if (P.flags.quiet) civ.quiet++; }
  const c = P.career || '없음'; careerOf[c] = careerOf[c] || [0, 0]; careerOf[c][0]++; if (arts.length) careerOf[c][1]++;
}
firstAge.sort((a, b) => a - b); perLife.sort((a, b) => a - b);
console.log(`성인 ${adults}생, 무공 없는 생 ${none} (${(100 * none / adults).toFixed(1)}%), 첫 무공 나이 중앙 ${firstAge[firstAge.length >> 1]}, 생당 무공 수 중앙 ${perLife[perLife.length >> 1]} / 90% ${perLife[Math.floor(perLife.length * 0.9)]}`);
console.log('등급:', JSON.stringify(byG));
console.log('출처 상위:'); Object.entries(src2).sort((a, b) => b[1] - a[1]).slice(0, 40).forEach(([k, v]) => console.log(' ', v, k));
console.log('생업별 [생, 무공 있음]:', JSON.stringify(careerOf));
console.log('첫 무공 출처:'); Object.entries(firstSrc).sort((a, b) => b[1] - a[1]).slice(0, 20).forEach(([k, v]) => console.log(' ', v, k));
civWpn.sort((a, b) => a - b);
console.log(`소속을 거친 적 없는 성인 ${civ.n}생: 무공 없음 ${civ.none}, 기초 말고 공격 무공 있음 ${civ.real}, 강호와 연을 끊음 ${civ.quiet}, 최고 병기술 중앙 ${Math.round(civWpn[civWpn.length >> 1] || 0)}`);
console.log('그들의 기초 아닌 무공 출처:'); Object.entries(civSrc).sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([k, v]) => console.log(' ', v, k));
wTop.sort((a, b) => a - b);
console.log('병기 특성:', JSON.stringify(wT), '최고 병기술 중앙', Math.round(wTop[wTop.length >> 1]), '90%', Math.round(wTop[Math.floor(wTop.length * 0.9)]));
