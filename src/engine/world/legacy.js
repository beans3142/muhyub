// 지난 생이 남기는 것(2026-12-27 사용자: 엔딩과 업적에 따라 초기 재능의 바닥과 천장, 좋은 특성이 나올 몫, 유품, 시작 자리가 열린다). 설계는 docs/design/story/life-paths.md 3절.
//  PAST.sum(rec)        기록에서 셈한 것 { lo, hi, gift, turn, slots, open } (화면과 태어날 때가 함께 쓴다)
//  PAST.opts(rec, ids)  다음 생에 실어 보낼 값(P.opts.past). 값만 담는다
//  PAST.apt/traits/born 태어날 때 엔진(src/engine/life.js birth)이 부른다 · PAST.ck 판정 덕
// 같은 업적을 되풀이해도 더 오르지 않는다. 가짓수가 힘이고, 갈수록 조금씩 오른다
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const N = LIFE.PAST = {}, APT = N.APT = ['근골', '오성', '심성', '기연', '풍모'];
const KN = {}; N.kind = a => KN[a] || (KN[a] = (G.PAST_KIND.find(k => k[1].test(a)) || ['기연'])[0]);
const soft = (n, top, half) => top * n / (n + half); // 처음 몇 개가 가장 크고 끝없이 오르지 않는다
const GW = { 천품: 5, 극품: 3, 상품: 2, 중품: 1.2, 하품: 0.6, 범품: 0.3 };
// 기록을 묻기 좋은 모양으로
N.view = rec => { rec = rec || {}; const A = rec.achs || {}, E = Object.assign({}, rec.reached || {}, rec.endings || {}), en = Object.keys(E); return { lives: rec.lives || 0, has: n => !!A[n], any: re => Object.keys(A).some(a => re.test(a)), end: x => typeof x === 'string' ? !!E[x] : en.some(n => x.test(n)), cause: k => !!(rec.causes || {})[k], ends: E, achs: Object.keys(A) }; };
N.sum = function (rec) {
  const r = N.view(rec), n = {}; for (const k of APT) n[k] = 0; for (const a of r.achs) n[N.kind(a)]++;
  const w = Object.values(r.ends).reduce((a, e) => a + (GW[e.g] || 0.3), 0), kinds = Object.keys(r.ends).length, lo = {}, hi = {};
  for (const k of APT) { lo[k] = +soft(n[k], 16, 22).toFixed(2); hi[k] = +soft(n[k], 7, 30).toFixed(2); }
  const slots = r.lives < 1 ? 0 : 1 + (kinds >= 4 ? 1 : 0) + (kinds >= 12 ? 1 : 0) + (kinds >= 30 ? 1 : 0);
  return { n, lo, hi, w, kinds, gift: +soft(w, 1.5, 24).toFixed(3), turn: +soft(w, 0.6, 30).toFixed(3), slots, next: r.lives < 1 ? '한 번 살아 보면' : kinds < 4 ? '서로 다른 끝을 넷 보면' : kinds < 12 ? '서로 다른 끝을 열둘 보면' : kinds < 30 ? '서로 다른 끝을 서른 보면' : '', open: G.PAST_RELICS.filter(x => { try { return x.open(r); } catch (e) { return false; } }).map(x => x.id) };
};
N.relic = id => G.PAST_RELICS.find(x => x.id === id) || null;
N.opts = function (rec, ids) { const s = N.sum(rec); return { lo: s.lo, hi: s.hi, gift: s.gift, turn: s.turn, relics: (ids || []).filter(i => s.open.includes(i)).slice(0, s.slots) }; };
// 태어날 때 정할 수 있는 것: 이름은 두 번, 성별은 네 번 살아 보면
N.WANT = { name: [2, '두 번 살아 보면'], sex: [4, '네 번 살아 보면'] };
N.can = (rec, k) => (rec && rec.lives || 0) >= N.WANT[k][0];
N.startOpen = (rec, id) => { const x = G.PAST_START[id]; return !x || !!x[1](N.view(rec)); };

const of = P => P.opts && P.opts.past || null, fixed = P => { const c = P.opts && P.opts.custom || {}; return !!(c.apt || c.traits); }; // 시작 설정에서 손수 정한 생은 건드리지 않는다
// 자질: 가장 낮은 자리와 가장 높은 자리를 함께 밀어 올린다. 굴린 값의 차례는 그대로다
N.apt = function (P) { const o = of(P); if (!o || fixed(P)) return; for (const k of APT) { const a = P.apt[k], lo = 15 + (o.lo[k] || 0), hi = 90 + (o.hi[k] || 0); P.apt[k] = Math.round(lo + (a - 15) * (hi - lo) / 75); } };
// 특성: 좋은 것이 나올 몫을 올리고(gift), 나쁜 것은 때로 다른 것으로 바뀐다(turn)
N.giftMul = (P, t) => { const o = of(P); return o && t.good === 1 ? 1 + o.gift : 1; };
N.traits = function (P, wpick) {
  const o = of(P); if (!o || fixed(P)) return; const M = LIFE.MINOR_IDS;
  for (const t of P.traits.filter(t => M.has(t.id) && !t.good)) { if (P.R() >= o.turn) continue; const l = (G.TRAITS_MINOR || []).filter(x => x.good === 1 && !P.traits.some(y => y.id === x.id) && !LIFE.traitClash(P.traits.filter(y => y !== t), x)); if (!l.length) continue; P.traits[P.traits.indexOf(t)] = wpick(P, l, x => x.w || 10); }
};
const CHILD = { 지속: 1, 체력: 1, 학식: 1 };
N.born = function (P) {
  const o = of(P); if (!o || !o.relics || !o.relics.length) return; P.relics = o.relics.slice();
  for (const id of P.relics) { const x = N.relic(id); if (!x) continue;
    for (const [k, v] of Object.entries(x.skill || {})) P.skill[k] = Math.max(P.skill[k] || 0, v);
    for (const [k, v] of Object.entries(x.st || {})) if (k in P.st) P.st[k] = (P.st[k] || 0) + v;
    if (x.align) P.align = (P.align || 0) + x.align; if (x.purse) P.wealth = (P.wealth || 0) + x.purse; if (x.flag) P.flags[x.flag] = 1; if (x.reveal) P.hidden = [];
    if (x.home) for (const n of P.bonds || []) if (n.family) n.bond = Math.min(100, (n.bond || 0) + x.home); }
  const nm = P.relics.map(i => N.relic(i)).filter(Boolean).map(x => `「${x.n}」`); if (nm.length) LIFE._in.say(P, `갓난아이의 손에 ${LIFE._in.J(nm.join(', '), '이가')} 쥐여 있었다. 누가 두고 갔는지 아는 사람이 없었다.`, 'big');
};
N.hasRelic = (P, id) => !!(P.relics && P.relics.includes(id));
N.ck = function (P, stat, label, ctx) { if (!P.relics || !P.relics.length) return 0; let m = 0; for (const id of P.relics) { const x = N.relic(id); if (!x || !x.ck) continue; let b = 0; for (const [k, v] of Object.entries(x.ck)) if (stat === k || String(ctx || '').includes(k)) b = Math.max(b, v); m += b; } return m; };
// 이 생이 무엇을 보태는가(끝 화면): 앞뒤 기록을 견준다
N.gain = function (before, after) { const a = N.sum(before), b = N.sum(after), up = APT.filter(k => b.n[k] > a.n[k]); return { up, relics: b.open.filter(i => !a.open.includes(i)).map(N.relic), slot: b.slots > a.slots, gift: b.gift - a.gift > 0.004 }; };
})(typeof window !== 'undefined' ? window : globalThis);
