// 같은 일생이 없다는 기준(docs/p7-events.md 8장)과 사슬 빈도(7장)를 지금 엔진으로 잰다. 2026-12-07 검산.
// 실행: node tools/check_variety.js [같은 출신 생 수=100] [사슬 셀 생 수=300]
// 1) 같은 출신(강남 어부의 집) N생: 생마다 처음 30개 사건(실제로 열린 틀 id 순서)의 최장 공통 부분열(LCS) 비율. 0.5 이상이면 "겹친다".
//    기준: 겹치는 쌍 1% 미만, 앞 10개가 똑같은 쌍 0.
// 2) 자연 출생 M생: 사슬(engine/chain.js C.start)마다 열린 생의 비율, 끝까지 간 비율.
global.window = global;
const path = require('path'), fs = require('fs');
{ const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  for (const m of html.matchAll(/<script src="((?:data|engine)\/[^"?]+)/g)) require(path.join(__dirname, '..', m[1])); }
const LIFE = global.LIFE; LIFE.init();
const N = process.argv[2] != null ? +process.argv[2] : 100, M = +process.argv[3] || 300, K = 30;
let seq = null; const prev = LIFE.onTpl;
LIFE.onTpl = function (P, t) { if (seq) seq.push(t.id); return prev && prev.apply(this, arguments); };
function play(P) { P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && k++ < 100000) r = g.next(r.value && r.value.ask ? Math.floor(P.R() * r.value.options.length) : undefined); return P; }
function lcs(a, b) { const m = a.length, n = b.length, d = Array(n + 1).fill(0); for (let i = 1; i <= m; i++) { let pr = 0; for (let j = 1; j <= n; j++) { const t = d[j]; d[j] = a[i - 1] === b[j - 1] ? pr + 1 : Math.max(d[j], d[j - 1]); pr = t; } } return d[n]; }
const seqs = [], lens = [];
for (let i = 0; i < N; i++) { seq = []; play(LIFE.create({ seed: 3000 + i * 977, noWorld: true, custom: { origin: 'fisher_강남' } })); lens.push(seq.length); seqs.push(seq.slice(0, K)); }
seq = null;
let pairs = 0, over = 0, same10 = 0, sumR = 0, maxR = 0;
for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
  const a = seqs[i], b = seqs[j], L = Math.min(a.length, b.length); if (L < 10) continue;
  const r = lcs(a, b) / Math.min(K, L); pairs++; sumR += r; if (r > maxR) maxR = r; if (r >= 0.5) over++;
  if (a.slice(0, 10).join() === b.slice(0, 10).join()) same10++;
}
lens.sort((a, b) => a - b);
const used = new Set(seqs.flat());
if (N) console.log(`같은 출신 ${N}생: 사건 수 중앙 ${lens[N >> 1]}, 앞 ${K}개에 쓰인 틀 ${used.size}종. 쌍 ${pairs}: LCS 비율 평균 ${(sumR / pairs).toFixed(3)}, 최대 ${maxR.toFixed(3)}, 겹치는 쌍 ${over}(${(100 * over / pairs).toFixed(2)}%), 앞 10개가 같은 쌍 ${same10}`);
// 사슬
const C = LIFE.C, start0 = C.start, opened = {}, finished = {};
let cur = null;
C.start = function (P, id, v) { const ok = start0.apply(this, arguments); if (ok && cur) cur.add(id); return ok; };
for (let i = 0; i < M; i++) { cur = new Set(); const P = play(LIFE.create({ seed: 9000 + i * 7919, noWorld: true })); for (const id of cur) opened[id] = (opened[id] || 0) + 1; for (const a of P.ach) if (/^이야기의 끝: /.test(a)) finished[a.slice(7)] = (finished[a.slice(7)] || 0) + 1; }
const names = global.CHAINS || {};
console.log(`자연 출생 ${M}생 사슬이 열린 생 비율: ` + Object.entries(opened).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${(names[k] || {}).n || k} ${(100 * v / M).toFixed(1)}%`).join(', '));
console.log('이야기의 끝 업적: ' + Object.entries(finished).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(100 * v / M).toFixed(1)}%`).join(', '));
console.log('한 번도 안 열린 사슬: ' + Object.keys(names).filter(k => !opened[k]).map(k => names[k].n || k).join(', '));
