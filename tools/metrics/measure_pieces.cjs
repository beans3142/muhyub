// 무공 조각이 싸움에서 얼마나 힘을 쓰는지, 상대에 따라 얼마나 갈리는지 잰다(docs/phases/p38-art-worth.md 9장).
// node tools/metrics/measure_pieces.cjs act|grade|matrix|wall 판수 (ONLY='^own'처럼 주면 act에서 그 이름만)
const path = require('path'), fs = require('fs'), slots = require('../lib/slots.js'); process.chdir(path.join(__dirname, '../..')); global.window = global;
const [mode = 'act', n = '100', part] = process.argv.slice(2), N = +n;
if (part == null) {
  (async () => { const rs = await Promise.all([0, 1].map(i => slots.run(__filename, [mode, n, String(i)], { timeout: 6e5 }))), t = {};
    for (const r of rs) { if (r.err) { console.log(r.se.slice(-900)); process.exit(1); } const o = JSON.parse(r.so.trim().split('\n').pop()); for (const k in o) { t[k] = t[k] || [0, 0, 0]; o[k].forEach((v, i) => t[k][i] += v); } }
    console.log(Object.entries(t).map(([k, [w, m, c]]) => `${k} ${(100 * w / m).toFixed(1)}${c ? ' 알림 ' + (c / m).toFixed(1) : ''}`).join('\n')); })();
} else {
  const off = +part; for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(m[1])) require(path.resolve(m[1]));
  LIFE.init(); const B = BOUT, EN = B.energy, PC = ART_PIECE, WAY = d => (d.tg || []).includes('마공') ? '마공' : undefined;
  const F = (r, o = {}) => Object.assign({ n: '무인', realm: r, stage: 1, sty: '강', exp: .5, eye: 1, weapon: '검', base: [1, 1, 1, 1], emit: EN.emitOf(r, 1) }, o), form = (o = {}) => ({ n: '수', pow: .5, t: '공', weapon: '검', ...o });
  let told = 0; const run = (a, b, seed) => { const g = B.create({ lethal: true, me: { ...a }, foes: [{ id: 'f1', ...b }], seed }); let k = 0; while (!g.over && k++ < 400) { if (B.waiting(g) === 'me') B.act(g, B.autoChoice(g)); else B.step(g); } told += (g.log || []).filter(e => e.k === 'piece').length; return /승$/.test((g.over && g.over.stage) || ''); };
  const duel = (a, b, n, key) => { let w = 0; told = 0; for (let i = 0; i < n; i++) { const s = i % 2, sd = 15485863 * (off * 50000 + i + 1) + key; if (run(s ? b : a, s ? a : b, sd) !== !!s) w++; } return [w, n, told]; };
  const out = {}; let key = 0;
  const art = (r, d, sung = 10) => { const st = LIFE.styleOf ? LIFE.styleOf(d) : '강', p = PC.of(d, sung); return F(r, { sty: st, weapon: d.k, way: WAY(d), q: B.artQ ? B.artQ(LIFE, d, sung) : 0, forms: LIFE.FM.forms(d).filter(f => f.t !== '수').slice(-3).map(f => ({ n: f.n, pow: .5, t: f.t, fx: f.fx, weapon: d.k, wx: d.wx, yy: d.yy, sp: d.sp, effects: d.fx || [], piece: p, element: p && p.el || undefined, demonic: !!WAY(d), art: d.n })) }); };
  const A = ARTS.filter(d => (d.roles || [d.role]).includes('공격') && /^(검|도|권|장|창|조|봉|각|편)$/.test(d.k)); let sd = 99; const R = () => (sd = (sd * 48271) % 2147483647) / 2147483647, pick = l => l[Math.floor(R() * l.length)];
  if (mode === 'act') for (const k of Object.keys(PC.ACT).filter(k => new RegExp(process.env.ONLY || '.').test(k))) out[k] = duel(F(4, { forms: [form({ piece: { acts: [k], s: 1 } })] }), F(4, { forms: [form()] }), N, ++key);
  if (mode === 'grade') { const G = ['삼류', '이류', '일류', '상승', '절세', '신공']; for (const r of [3, 5]) for (let i = 0; i < 4; i++) { const t = [0, 0, 0]; for (let j = 0; j < N; j++) duel(art(r, pick(A.filter(d => d.g === G[i + 1]))), art(r, pick(A.filter(d => d.g === G[i]))), 2, ++key).forEach((v, x) => t[x] += v); out[`경지${r} ${G[i + 1]} 대 ${G[i]}`] = t; } const t = [0, 0, 0]; for (let j = 0; j < N; j++) duel(art(4, pick(A.filter(d => d.g === '절세'))), art(4, pick(A.filter(d => d.g === '이류'))), 2, ++key).forEach((v, x) => t[x] += v); out['절세 대 이류'] = t; }
  if (mode === 'wall') for (const [r, g] of [[3, '상승'], [4, '절세'], [5, '절세']]) { const t = [0, 0, 0]; for (let j = 0; j < N; j++) duel(art(r, pick(A.filter(d => d.g === g)), 12), { ...art(r + 1, pick(A.filter(d => d.g === '일류')), 8), stage: 0, emit: EN.emitOf(r + 1, 0) }, 2, ++key).forEach((v, x) => t[x] += v); out[`경지${r} ${g} 대성 대 한 경지 위 초입 일류`] = t; }
  if (mode === 'matrix') { const S = ['wolf', 'iron', 'soft', 'frost', 'phantom', 'mount', 'tiger', 'taiji', 'venom', 'flash', 'python', 'chain']; for (const a of S) for (const b of S) if (a < b) out[a + '>' + b] = duel(F(4, { forms: [form({ piece: { acts: [a], s: 1.25 } })] }), F(4, { forms: [form({ piece: { acts: [b], s: 1.25 } })] }), N, ++key); }
  console.log(JSON.stringify(out));
}
