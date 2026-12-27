require('../../v2/combat/engine/conditions.js');
// ver 2 이야기 검사(2026-12-10 사용자: 삶이 하나의 이야기가 되어야 한다. 무의미한 선택지의 반복이나 이해가 안 되는 행동이 없어야 한다)
// 한 생에 같은 사건이 세 번 넘게 물어진 생, 사문·세가·교·관에 매인 몸에게 보인 「수소문한다」를 센다. node tools/simulations/v2_story.js 48
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const src = m[1]; if (!/^(data|engine|v2\/data|v2\/engine)\//.test(src)) continue; require(path.join(root, src)); }
LIFE.init();
if (process.env.LONG) { const o = LIFE.AF.save; LIFE.AF.save = function (P) { return P.age < 60 ? true : o.apply(this, arguments); }; }
const N = +(process.argv[2] || 48), rep = {}, boundOdd = {}; let asks = 0, lives = 0, repLives = 0;
const GENERIC = /^(이번 달 할 일|앞으로 몇 해|올해 찾아갈 사람|지난 일|싸움|소문)/;
for (let i = 0; i < N; i++) {
  const P = V2.create({ seed: 6100 + i * 7919, start: V2.START_IDS[i % 12] }); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0; const cnt = {};
  while (!r.done && k++ < 80000) { const v = r.value; let a = null;
    if (v && v.ask) { asks++; const nm = String(v.ask).replace(/ · .*/, ''); if (!GENERIC.test(nm) && !v.notice) cnt[nm] = (cnt[nm] || 0) + 1;
      const f = P.member && LIFE.facDef(P.member.fid);
      if (f && !['escortunion','merchants','smithunion','yaowang'].includes(f.id) && v.options) for (const o of v.options) { const t = String(Array.isArray(o) ? o[0] : o && o.t || ''); if (/수소문한다/.test(t)) { boundOdd[t.slice(0, 20)] = (boundOdd[t.slice(0, 20)] || 0) + 1; } }
      if (!v.input) a = LIFE.autoPick(P, v.options || [], P.R); }
    r = g.next(a); }
  lives++; let any = false;
  for (const [nm, c] of Object.entries(cnt)) if (c >= 3) { rep[nm] = (rep[nm] || 0) + 1; any = true; }
  if (any) repLives++;
}
console.log(`생 ${lives}, 갈림길 ${asks}; 같은 사건이 한 생에 세 번 넘게 나온 생 ${repLives}`);
console.log('세 번 넘게 나온 사건(생 수):', Object.entries(rep).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => k + ' ' + v).join(', '));
console.log('매인 몸에게 보인 수소문/쫓는다:', JSON.stringify(boundOdd));
