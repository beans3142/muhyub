// 대사 회귀 점검: 사람이 나오는 갈림길 가운데 대사가 붙은 비율, 대사 줄의 다양성, 너무 자주 되풀이되는 줄,
// 장면과 어긋날 의심이 있는 조합(빚쟁이가 반기는 말, 임종 장면의 인사 같은 것)을 센다.
// 쓰는 법: node tools/checks/check_talk.js [생 수=30]
const fs = require('node:fs');
const path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(path.join(root, m[1]));
LIFE.init();
const N = +process.argv[2] || 30;
let withNpc = 0, quoted = 0;
const lines = new Map(), miss = {}, odd = [];
const ODD = [
  [/빚쟁이|도적|산적|자객|흉적/, /고마웠다|반갑소|보고 싶었/],
  [/숨을 거두|임종|위독|시신/, /오랜만|반갑|얼굴이 좋아/],
];
const split = require('../lib/split.cjs'); // 생을 나눠 돌리고 합쳐서 판정한다
for (let i = 0; i < N; i++) {
  if (!split.turn()) continue;
  const P = V2.create({ seed: 31000 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 100000) {
    const v = r.value; let a;
    if (v && v.ask) {
      if (v.who && typeof v.text === 'string') {
        withNpc++;
        const t = v.text.replace(/<[^>]+>/g, '');
        const q = t.match(/"[^"]{4,}"/g);
        if (q) { quoted++; for (const s of q) lines.set(s, (lines.get(s) || 0) + 1); } else miss[v.ask] = (miss[v.ask] || 0) + 1;
        const said = (q || []).join(' ') + ' ' + t.slice(-120); // 어긋남은 그 사람의 역할(빚쟁이·도적)이나 장면(임종)과 덧붙은 말로 본다
        if (ODD[0][0].test(v.who.role || '') && ODD[0][1].test(said)) odd.push(`[${v.ask}] ${t.slice(-160)}`);
        if (ODD[1][0].test(t) && ODD[1][1].test((q || []).join(' '))) odd.push(`[${v.ask}] ${t.slice(-160)}`);
      }
      a = Math.floor(P.R() * v.options.length);
    }
    r = g.next(a);
  }
}
({ withNpc, quoted } = split.join({ withNpc, quoted, lines, miss, odd }));
const top = [...lines.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15);
const out = {
  lives: N, withNpc, quotedPct: +(quoted / Math.max(1, withNpc) * 100).toFixed(1), uniqueLines: lines.size,
  mostRepeated: top.map(([s, c]) => `${c}× ${s.slice(0, 50)}`),
  quietAsks: Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x.join(':')),
  suspicious: odd.slice(0, 10),
};
console.log(JSON.stringify(out, null, 2));
if (out.quotedPct < 70) { console.error('대사가 붙은 갈림길이 70% 아래다'); process.exit(1); }
if (odd.length) { console.error('장면과 어긋난 대사 의심이 있다'); process.exit(1); }
