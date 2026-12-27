// 지난 생이 남기는 것(engine/world/legacy.js, data/legacy.js)을 검사한다: 업적의 결이 고르게 흩어지는지, 유품이 열리고 실제로 걸리는지, 자취가 자질과 특성을 얼마나 움직이는지
// node tools/checks/check_legacy.cjs [몇 번 태어나나=150]
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..'), N = +process.argv[2] || 150;
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init(); const X = LIFE.PAST, bad = [], ok = (c, t) => { if (!c) bad.push(t); };
const cnt = {}; for (const a of LIFE.ACHS) (cnt[X.kind(a)] = cnt[X.kind(a)] || []).push(a);
console.log('업적의 결', Object.fromEntries(Object.entries(cnt).map(([k, l]) => [k, l.length])));
for (const k of X.APT) ok((cnt[k] || []).length >= 15, `${k}에 드는 업적이 적다`);
const ends = ['의원의 일생', '일대종사', '범부의 일생', '요절', '절정 고수', '화경의 고수', '대협', '명진강호', '은거기인', '산적'], rec = (n, lives, all) => ({ lives, causes: all ? { poison: 1 } : {}, achs: Object.fromEntries((all ? LIFE.ACHS : LIFE.ACHS.filter((a, i) => i % Math.ceil(LIFE.ACHS.length / Math.max(1, n)) === 0)).map(a => [a, 1])), endings: Object.fromEntries((all ? [...ends, ...CAREERS.flatMap(c => c.lad || [])] : ends.slice(0, Math.min(ends.length, lives))).map((e, i) => [e, { g: ['하품', '상품', '범품', '하품', '중품', '극품'][i % 6], c: 1 }])) });
const LV = [['첫 생', { lives: 0 }], ['세 생', rec(12, 3)], ['열 생', rec(50, 10)], ['다 이룬 이', rec(0, 60, true)]], base = {};
for (const [nm, r] of LV) {
  const s = X.sum(r), sum = { apt: 0, top: 0, low: 0, big: 0, bad: 0 }; for (let i = 0; i < N; i++) { const P = V2.create({ seed: 300 + i * 7919, start: V2.START_IDS[i % 12], past: X.opts(r, s.open) }); LIFE.run(P).next(); const v = X.APT.map(k => P.aptBorn[k]); sum.apt += v.reduce((a, b) => a + b, 0) / 5 / N; sum.top += Math.max(...v) / N; sum.low += Math.min(...v) / N; const M = LIFE.MINOR_IDS; sum.big += P.traits.filter(t => !M.has(t.id) && t.good === 1).length / N; sum.bad += P.traits.filter(t => M.has(t.id) && !t.good).length / N; ok(v.every(Number.isFinite), `${nm} 자질이 값이 아니다`); if (s.slots) ok((P.relics || []).length === Math.min(s.slots, s.open.length), `${nm} 유품 수`); }
  base[nm] = sum; console.log(nm, `칸 ${s.slots} 유품 ${s.open.length} 몫 ×${(1 + s.gift).toFixed(2)} 바뀜 ${s.turn}`, Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, +v.toFixed(2)])));
}
ok(base['다 이룬 이'].apt > base['열 생'].apt && base['열 생'].apt > base['첫 생'].apt, '자취가 쌓여도 자질이 오르지 않는다'); ok(base['다 이룬 이'].apt - base['첫 생'].apt < 22, '자취가 너무 세다'); ok(base['다 이룬 이'].big > base['첫 생'].big, '좋은 특성의 몫이 오르지 않는다');
const s = X.sum(LV[3][1]); for (const x of PAST_RELICS) { ok(s.open.includes(x.id), `열 수 없는 유품 ${x.n}`); for (const t of [x.d, x.why, x.from]) if (/[0-9]/.test(t)) bad.push('숫자 ' + t); const P = V2.create({ seed: 5, start: 'il', past: { lo: {}, hi: {}, gift: 0, turn: 0, relics: [x.id] } }); LIFE.run(P).next(); ok(X.hasRelic(P, x.id), `${x.n}이 걸리지 않는다`); if (x.ck) ok(Object.keys(x.ck).some(k => X.ck(P, k, k, k) > 0), `${x.n} 판정 덕`); }
for (const id of V2.START_IDS) { ok(!!PAST_START[id], `시작 자리 ${id}의 여는 길이 없다`); ok(X.startOpen(LV[3][1], id), `다 이룬 이에게도 닫힌 자리 ${id}`); }
console.log(bad.length ? '■ ' + bad.join('\n■ ') : '걸린 곳 없음'); process.exit(bad.length ? 1 : 0);
