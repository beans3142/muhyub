// 하찮은 일과 소일(engine/events/trifle.js, data/trifle/*.js)을 검사한다. 설계는 docs/design/story/life-paths.md 2절
// node tools/checks/check_trifle.cjs [시작=0] [몇 생=12] [show]
//  글: 숫자, 부호, 길이, 끝맺음, 겹치는 이름과 글 / 생: 까닭별 몇 번, 빈칸, 되풀이, 저절로 지나간 일로 크게 바뀐 것
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init(); LIFE.ML.strict = true;
const from = +process.argv[2] || 0, lives = process.argv[3] == null ? 12 : +process.argv[3], show = process.argv.includes('show');
const bad = {}, put = (k, s) => (bad[k] = bad[k] || []).push(s), ids = new Set(), txt = new Set();
for (const d of TRIFLE_DAY) { if (ids.has(d.id)) put('겹친 이름', d.id); ids.add(d.id); if (typeof d.t !== 'string') continue; if (txt.has(d.t)) put('겹친 글', d.t); txt.add(d.t); if (/[0-9]/.test(d.t)) put('숫자', d.t); if (/["“”!?—–…()]/.test(d.t)) put('부호', d.t); if (!/다\.$/.test(d.t)) put('끝맺음', d.t); if (d.t.length > 130) put('길다', d.t); }
const line = (id, s) => { if (/[0-9]/.test(s)) put('숫자', `${id} ${s}`); if (/…|—|\(/.test(s)) put('부호', `${id} ${s}`); if (!/다\.$/.test(s.replace(/"$/, ''))) put('끝맺음', `${id} ${s}`); if (s.length > 170) put('길다', `${id} ${s}`); };
for (const d of TRIFLE_MINOR) { const ks = Object.keys(d.o); if (ids.has(d.id)) put('겹친 이름', d.id); ids.add(d.id); line(d.id, d.s); if (ks.filter(k => !d.o[k].if).length < 2 || ks.length < 4) put('길이 적다', d.id); if (!d.tri || !Object.keys(d.tri).length) put('하찮아지는 까닭이 없다', d.id); for (const w in d.tri) line(d.id, d.tri[w][1]);
  for (const k of ks) { const o = d.o[k]; if (/[0-9]/.test(o.t)) put('숫자', o.t); line(d.id, o.ok.t); if (o.c) { if (!o.bad) put('놓쳤을 때가 없다', `${d.id}/${k}`); else line(d.id, o.bad.t); } if (!o.again) put('다시 겪을 때가 없다', `${d.id}/${k}`); else line(d.id, o.again); } }
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ''), hash = s => { let x = 7; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
const why = {}, seen = new Map(); let yr = 0, days = 0, ask = 0;
for (let i = from; i < from + lives; i++) {
  const P = V2.create({ seed: 91000 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = false; const mine = {}, add0 = LIFE.ML.add;
  LIFE.ML.add = function (Q, r) { if (Q === P && r && (r.tri || r.day)) { if (r.day) days++; else why[r.tri] = (why[r.tri] || 0) + 1; mine[r.t] = (mine[r.t] || 0) + 1; seen.set(r.t, 1); if (/[{}\u0000]|undefined|null|NaN/.test(r.t)) put('남은 빈칸', r.t); if (/[0-9]/.test(r.t)) put('기록에 숫자', r.t); if (r.tri && r.t.length > 200) put('너무 긴 줄', r.t); if (show) console.log(`${i}번 ${P.age}세 [${r.tri || r.day}] ${r.t}`); } return add0.apply(this, arguments); };
  try { const g = LIFE.run(P); let r = g.next(), n = 0; while (!r.done && n++ < 60000) { const q = r.value; if (q && q.ask && q.options && q.options.length > 1 && !q.input) ask++; r = g.next(q && q.ask && q.options && !q.input ? hash(P.year + plain(q.ask) + q.options.length) % q.options.length : q && q.talk && q.talk.opts ? hash(P.year + q.talk.ev) % q.talk.opts.length : null); } } finally { LIFE.ML.add = add0; }
  yr += P.age; for (const t in mine) if (mine[t] > 3) put('한 생에 네 번 넘게', `${i}번 ${mine[t]}번 ${t}`);
}
if (lives) console.log(`소일 글 ${TRIFLE_DAY.length}줄. 한 생에(평균 ${(yr / lives).toFixed(0)}세) 물음 ${(ask / lives).toFixed(1)}, 소일 ${(days / lives).toFixed(1)}, 하찮은 일 ${(Object.values(why).reduce((a, b) => a + b, 0) / lives).toFixed(1)}`, why);
let n = 0; for (const k in bad) { n += bad[k].length; console.log(`■ ${k} ${bad[k].length}\n   ` + bad[k].slice(0, 6).join('\n   ')); }
console.log(n ? `걸린 곳 ${n}` : '걸린 곳 없음'); process.exit(n ? 1 : 0);
