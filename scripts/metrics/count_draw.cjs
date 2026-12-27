// 새로 쓴 장면(src/data/scenes/draw)이 몇 개이고, 실제 플레이에서 얼마나 새 글로 나오는지 센다. node scripts/metrics/count_draw.cjs [등장 횟수.json] [자동 처리 목록.md, 없으면 data/auto]
// 등장 횟수.json: [[「ACT 사건/갈래」, 횟수], …]. 여러 생을 굴려 센 것
const fs = require('fs'), { S, D } = require('../lib/draw_lib.cjs'), all = D.parse(), done = k => all[k] && all[k].opts.some(o => o.k);
const keys = []; for (const id in ACTS) { const d = S.def(id); for (const h of (d && d.happen) || []) keys.push(id + '/' + h.id); }
const auto = new Set(!process.argv[3] ? Object.keys(globalThis.AUTO_EV || {}).filter(k => !k.startsWith('q:')) : process.argv[3] && fs.existsSync(process.argv[3]) ? [...fs.readFileSync(process.argv[3], 'utf8').matchAll(/`([\w]+\/[\w]+)`/g)].map(m => m[1]) : []), nw = keys.filter(done);
const skip = keys.filter(k => auto.has(k) && !done(k)); console.log(`장면 ${keys.length} · 새로 쓴 것 ${nw.length} · 자동으로 지나가 쓰지 않을 것 ${skip.length} · 남은 것 ${keys.length - nw.length - skip.length}`);
if (process.argv[2]) { const r = JSON.parse(fs.readFileSync(process.argv[2])).map(([k, n]) => [k.replace(/^ACT /, ''), n]), tot = r.reduce((a, x) => a + x[1], 0), sum = f => r.filter(x => f(x[0])).reduce((a, x) => a + x[1], 0), a = sum(done), b = sum(k => auto.has(k) && !done(k));
  console.log(`등장 ${tot}번 가운데 새 글 ${a} (${(a / tot * 100).toFixed(1)}%), 자동 처리 ${b} (${(b / tot * 100).toFixed(1)}%), 물어보는 것 가운데 새 글 ${(a / (tot - b) * 100).toFixed(1)}%`);
  const l = r.filter(x => !done(x[0]) && !auto.has(x[0])).sort((x, y) => y[1] - x[1]), t2 = l.reduce((p, x) => p + x[1], 0) + a; let s = a; const at = {}; l.forEach((x, i) => { s += x[1]; for (const p of [50, 80, 95]) if (!at[p] && s >= t2 * p / 100) at[p] = i + 1; }); console.log('더 쓸 장면 수: 새 글 절반까지', at[50] || 0, '· 팔 할까지', at[80], '· 구 할 오 푼까지', at[95], '· 본 적 있는 것 모두', l.length);
  if (process.argv[4]) console.log(l.slice(0, +process.argv[4]).map(x => x[1] + ' ' + x[0]).join('\n')); }
