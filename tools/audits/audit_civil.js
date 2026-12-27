// 평범한 삶 점검(docs/phases/p25-arms-trades.md 2-6): 입문·제자·표행 제안을 사양하고 생업 쪽을 고르는 사람으로 돌려,
// 무인이 아닌 동안 어떤 사건을 겪는지 센다. 실행: node tools/audits/audit_civil.js [생 수] [--quiet]
global.window = global;
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..', '..'), html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
const LIFE = global.LIFE; LIFE.init();
const N = +(process.argv[2] || 150), QUIET = process.argv.includes('--quiet');
const AVOID = /입문|들어간다|따라간다|배운다|제자|모신다|표행|호위|싸운다|맞선다|덤빈다|나선다|쫓는다|맡는다|받아들인다|무림인|흑도|출가|떠난다|도전/;
const PREFER = /생업|가업|사양|그만|지나|거절|돌아|집|모른 척|피한다|물러|관아에 알린|숨는다/;
const why = {}, seen = {}, bad = {}, fights = {};
let lives = 0, civYears = 0, quietN = 0;
const BAD = /살수|자객|현상금|현상수배|비무|도전장|무림 대회|뒤를 쫓|추적|청부|고수와|결투|생사결/;
for (let i = 0; i < N; i++) {
  const P = LIFE.create({ seed: 9000 + i * 7919, noWorld: true }); P.auto = true;
  const prevOn = LIFE.onTpl;
  LIFE.onTpl = (Q, t) => { if (prevOn) prevOn(Q, t); if (Q !== P || Q.age < 16 || !LIFE.W.civil(Q)) return; const k = `${t.src}|${t.id}|${t.n}`; seen[k] = (seen[k] || 0) + 1; const txt = (t.s || '') + ' ' + ((t.who && t.who.r) || ''); if (BAD.test(txt)) bad[k] = (bad[k] || 0) + 1; if ((t.ch || []).some(c => c.c === '싸움')) fights[k] = (fights[k] || 0) + 1; };
  const gen = LIFE.run(P); let r = gen.next(), g = 0, lastY = -1;
  while (!r.done && g++ < 100000) {
    let ans;
    if (r.value && r.value.ask) {
      const o = r.value.options.map(x => x[0] || '');
      let k = o.findIndex(x => QUIET && /강호와 연을 끊/.test(x));
      if (k < 0) k = o.findIndex(x => /생업|가업/.test(x) && !AVOID.test(x));
      if (k < 0) k = o.findIndex(x => PREFER.test(x));
      if (k < 0) { const ok = o.map((x, j) => j).filter(j => !AVOID.test(o[j])); k = ok.length ? ok[Math.floor(P.R() * ok.length)] : o.length - 1; }
      ans = k;
    }
    if (P.year !== lastY && P.age === 25) { why[P.realm > 0 ? 'realm' + P.realm : P.member ? 'member:' + P.member.kind : P.force ? 'force' : (P.arts || []).some(a => !a.def.basic && (a.def.roles || [a.def.role]).includes('공격')) ? 'realArt:' + P.arts.find(a => !a.def.basic && (a.def.roles || [a.def.role]).includes('공격')).from.slice(0, 20) : 'civil'] = (why[P.realm > 0 ? 'realm' + P.realm : P.member ? 'member:' + P.member.kind : P.force ? 'force' : (P.arts || []).some(a => !a.def.basic && (a.def.roles || [a.def.role]).includes('공격')) ? 'realArt:' + P.arts.find(a => !a.def.basic && (a.def.roles || [a.def.role]).includes('공격')).from.slice(0, 20) : 'civil'] || 0) + 1; }
    if (P.year !== lastY) { lastY = P.year; if (P.age >= 16 && LIFE.W.civil(P)) civYears++; }
    r = gen.next(ans);
  }
  LIFE.onTpl = prevOn;
  lives++; if (P.flags.quiet) quietN++;
}
const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
console.log(`${lives}생, 평범한 사람으로 산 성인 해 ${civYears}, 강호와 연을 끊은 생 ${quietN}`);
console.log('25세 처지:', JSON.stringify(why));
console.log('평범한 성인이 겪은 사건 상위:'); for (const [k, v] of top(seen, 40)) console.log(' ', v, k);
console.log('무인 전제 문구가 든 사건:'); for (const [k, v] of top(bad, 30)) console.log(' ', v, k);
console.log('싸움 선택지가 든 사건:'); for (const [k, v] of top(fights, 30)) console.log(' ', v, k);
