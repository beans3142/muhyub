// ver 2 이벤트 통계: 여러 생을 자동으로 굴려, 갈림길(이벤트)마다 나온 횟수·선택지 수·앞 글 길이를 센다.
// 실행: node scripts/metrics/v2_events.js [생 수] [시작점]   → 자주 나오는데 글이 길거나 선택지가 적은 것부터 보여 준다
global.window = global;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { if (/ui\/core\.js$|(^|\/)ui(-pre)?\.js$/.test(m[1])) continue; require(path.join(root, m[1])); }
LIFE.init();
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 40), ONLY = args.find(a => /^[a-z_]+$/.test(a));
const starts = ONLY ? [ONLY] : V2.START_IDS;
const st = {}, strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
let lives = 0, years = 0, P_CHARS = 0;
for (let i = 0; i < N; i++) {
  const P = V2.create({ seed: 5300 + i * 7919, start: starts[i % starts.length] }); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0, mark = 0;
  const lineCount = () => P.log.reduce((a, c) => a + (c.lines || []).length, 0);
  while (!r.done && k++ < 60000) {
    const v = r.value; let a;
    if (v && v.ask) {
      const key = String(v.ask).replace(/\d+/g, '#').slice(0, 30);
      const now = lineCount(), chars = P.log.slice(-2).flatMap(c => c.lines || []).slice(-(now - mark)).reduce((s, l) => s + strip(l.t).length, 0);
      const o = st[key] = st[key] || { n: 0, opts: 0, chars: 0, lives: new Set(), ex: '' };
      o.n++; o.opts += (v.options || []).length; o.chars += chars + strip(v.text).length; o.lives.add(i);
      if (!o.ex) o.ex = strip(v.text).slice(0, 90) + ' ‖ ' + (v.options || []).map(x => strip(Array.isArray(x) ? x[0] : x && x.t)).join(' / ').slice(0, 120);
      a = v.input ? null : LIFE.autoPick(P, v.options || [], P.R);
      mark = lineCount();
    }
    r = g.next(a);
  }
  lives++; years += P.age; P_CHARS += P.log.reduce((a, c) => a + (c.lines || []).reduce((b, l) => b + strip(l.t).length, 0), 0);
}
const rows = Object.entries(st).map(([k, o]) => ({ k, n: o.n, per: o.lives.size / lives, opts: o.opts / o.n, chars: Math.round(o.chars / o.n), ex: o.ex }));
rows.sort((a, b) => b.n - a.n);
console.log(`${lives}생, 평균 ${Math.round(years / lives)}세, 갈림길 ${rows.reduce((s, r) => s + r.n, 0)}번, 종류 ${rows.length}, 갈림길 하나의 글 평균 ${Math.round(rows.reduce((s, r) => s + r.chars * r.n, 0) / rows.reduce((s, r) => s + r.n, 0))}자, 한 생의 글 ${Math.round(P_CHARS / lives)}자`);
console.log('횟수 | 생 비율 | 선택지 | 글자 | 이름 | 예');
for (const r of rows.slice(0, +(args.find(a => /^top=\d+$/.test(a)) || 'top=60').split('=')[1])) console.log(`${r.n} | ${(100 * r.per).toFixed(0)}% | ${r.opts.toFixed(1)} | ${r.chars} | ${r.k} | ${r.ex}`);
