// v3 엔딩(설계 9.1 「쓰기 전에 잰다」): 출신마다 여러 시드를 자동으로 끝까지 돌려 네 축 조합이 몇 번 나오는지 센다.
// 쓰기: node tools/metrics/end3_freq.js [출신마다 생 수=20] [시작 시드=1]
global.window = global;
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..'); process.chdir(root);
const html = fs.readFileSync('v2/index.html', 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.resolve(m[1]));
LIFE.init();
const N = +process.argv[2] || 20, S0 = +process.argv[3] || 1, E3 = LIFE.END3;
const cnt = {}, ax = { seat: {}, deed: {}, end: {}, side: {} }, cov = {}, oldK = {}; let lives = 0;
for (const st of V2.START_IDS) for (let s = S0; s < S0 + N; s++) {
  const P = V2.create({ seed: s * 7919 + 13, start: st }); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 400000) { const v = r.value; r = g.next(v && v.options ? (V2.autoPick ? V2.autoPick(P, v) : 0) : 0); }
  const e = P.end3; if (!e) continue; lives++;
  cnt[e.key] = (cnt[e.key] || 0) + 1;
  for (const a of Object.keys(ax)) ax[a][e.axes[a]] = (ax[a][e.axes[a]] || 0) + 1;
  if (e.cover) cov[e.cover.n] = (cov[e.cover.n] || 0) + 1;
  const ok = E3.fromOld(P.end.name); oldK[ok] = (oldK[ok] || 0) + 1;
}
const name = { seat: E3.SEATS, deed: E3.DEEDS, end: E3.ENDS, side: E3.SIDES };
console.log(`생 ${lives} · 나온 조합 ${Object.keys(cnt).length}/128`);
for (const a of Object.keys(ax)) console.log(a, Object.entries(ax[a]).map(([k, v]) => `${name[a][k]} ${v}`).join(' · '));
console.log('덮개', JSON.stringify(cov)); console.log('옛 이름 갈래', JSON.stringify(oldK));
console.log(Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(' '));
