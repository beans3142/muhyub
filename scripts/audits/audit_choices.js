// 선택지·진행 감사: 갈림길마다 선택지 수, 한 생에서 같은 일이 되풀이되는 횟수, 본문 길이와 사건 등급, 뜬금없는 한 줄 대사를 센다.
// 실행: node scripts/audits/audit_choices.js [생 수] [--auto] [--show] [--raw]
//   --raw  선택지 4개 제한(src/engine/events/choice.js)을 거치기 전 원래 선택지 수를 센다
global.window = global;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'), 'utf8');
const RAW = process.argv.includes('--raw');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { if (m[1] === 'src/ui/core.js') continue; if (RAW && m[1] === 'src/engine/events/choice.js') continue; require(path.join(root, m[1])); }
LIFE.init();
const N = +(process.argv.find(a => /^\d+$/.test(a)) || 60), AUTO = process.argv.includes('--auto'), SHOW = process.argv.includes('--show');
const plain = s => String(s || '').replace(/<[^>]+>/g, '');
let LAST = null; LIFE.onTpl = (P, t) => { LAST = t; };
const optN = {}, over = {}, rep = {}, lenByGrade = {}, oneLiner = {}, asks = { n: 0 };
const repPer = {};
for (let i = 0; i < N; i++) {
  const P = LIFE.create({ seed: 9100 + i * 7919, noWorld: true }); P.auto = AUTO;
  const g = LIFE.run(P); let r = g.next(), guard = 0; const seen = {};
  while (!r.done && guard++ < 200000) {
    let a;
    const q = r.value;
    if (q && q.ask && Array.isArray(q.options) && q.sub) a = Math.floor(P.R() * q.options.length);
    else if (q && q.ask && Array.isArray(q.options)) {
      asks.n++;
      const n = q.options.length; optN[n] = (optN[n] || 0) + 1;
      const key = plain(q.ask).replace(/\d+/g, '#');
      if (n > 4) { const o = over[key] = over[key] || { c: 0, n: 0, ex: null }; o.c++; o.n = Math.max(o.n, n); if (!o.ex) o.ex = q.options.map(x => plain(x[0])).join(' / '); }
      seen[key] = (seen[key] || 0) + 1;
      const t = LAST && plain(q.ask) === plain(LAST.n) ? LAST : null;
      const gr = t ? (LIFE._in.gradeOf ? LIFE._in.gradeOf(t) : t.grade || '흔함') : '(틀 밖)'; const L = plain(String(q.text).replace(/<div class="sense">[\s\S]*$/, '')).length;
      (lenByGrade[gr] = lenByGrade[gr] || []).push(L);
      // 「누가 말했다. "한 줄"」로 끝에 덧붙은 한마디
      for (const m of plain(q.text).matchAll(/([가-힣 ]{1,14}?)(?:이|가|께서) (?:갑자기 |불쑥 |문득 |나직이 |작게 |낮게 )?(?:말했다|덧붙였다|중얼거렸다|입을 열었다)\. ?"([^"]{2,40})"(?=\s*$)/g)) { const k = m[0].slice(0, 60); oneLiner[k] = (oneLiner[k] || 0) + 1; }
      a = Math.floor(P.R() * n);
      if (q.input) a = null;
    }
    r = g.next(a);
  }
  for (const [k, v] of Object.entries(seen)) { if (v >= 3) { rep[k] = rep[k] || []; rep[k].push(v); } repPer[k] = (repPer[k] || 0) + 1; }
}
console.log(`${N}생, 갈림길 ${asks.n}개`);
console.log('선택지 수 분포:', Object.entries(optN).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}개 ${v}(${(100 * v / asks.n).toFixed(1)}%)`).join(', '));
const ov = Object.entries(over).sort((a, b) => b[1].c - a[1].c);
console.log(`\n선택지 5개 이상: 갈림길 종류 ${ov.length}, 횟수 ${ov.reduce((s, x) => s + x[1].c, 0)}`);
for (const [k, o] of ov.slice(0, SHOW ? 60 : 25)) console.log(`  ${o.c}회 최대 ${o.n}개 「${k}」 ${SHOW ? '— ' + o.ex.slice(0, 160) : ''}`);
const rp = Object.entries(rep).map(([k, v]) => [k, v.length, Math.max(...v), repPer[k]]).sort((a, b) => b[1] - a[1]);
console.log(`\n한 생에 세 번 넘게 뜬 갈림길(생 수 / 한 생 최대 / 뜬 생 수):`);
for (const [k, c, m, all] of rp.slice(0, SHOW ? 80 : 40)) console.log(`  ${c}생 최대 ${m}회 / ${all}생 「${k}」`);
console.log('\n등급별 본문 길이(중앙·90%):');
for (const [g, l] of Object.entries(lenByGrade)) { l.sort((a, b) => a - b); console.log(`  ${g}: ${l.length}개 중앙 ${l[l.length >> 1]} 90% ${l[Math.floor(l.length * 0.9)]}`); }
const ol = Object.entries(oneLiner).sort((a, b) => b[1] - a[1]);
console.log(`\n끝에 덧붙은 「~가 말했다. "한 줄"」: ${ol.reduce((s, x) => s + x[1], 0)}회`);
for (const [k, v] of ol.slice(0, 30)) console.log(`  ${v} ${k}`);
