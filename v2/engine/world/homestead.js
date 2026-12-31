// 내 돈으로 산 집. 자료는 v2/data/homestead.js, 화면은 v4/house.js, 지도에 앉히는 곳은 ui/tilecity.js다. 태어난 집(P.house)과는 따로다
//  P.own = { at 고을, ward 동네, i, j 산 집의 자리, lv 크기, b: { 자리: { k, y } }, w: { s 자리 | 'up', k, due 달 } | null, t 마지막으로 셈한 달, paid 들인 돈, y 산 해 }
// v2에는 집을 사는 화면이 없어 P.own이 생기지 않는다. 난수를 쓰지 않는다
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE || !G.HOMESTEAD) return;
const D = G.HOMESTEAD, W = LIFE.OWN = {}, I = () => LIFE._in, J = (w, p) => I().J(w, p), say = (P, t, c) => I().say(P, t, c || 'act', P.month), now = P => P.year * 12 + (P.month || 1), SLOT = '①②③④⑤⑥⑦⑧';
W.of = (P, at) => P && P.own && (!at || P.own.at === at) ? P.own : null;
W.def = k => D.MAKE.find(x => x.k === k);
// 그 크기의 집에 난 자리들. { s 글자, x, y, w, d }
W.slots = lv => { const o = new Map(); D.LV[lv].rows.forEach((r, y) => [...r].forEach((c, x) => { if (!SLOT.includes(c)) return; const e = o.get(c); if (!e) o.set(c, { s: c, x, y, w: 1, d: 1 }); else { e.w = Math.max(e.w, x - e.x + 1); e.d = Math.max(e.d, y - e.y + 1); } })); return [...o.values()].sort((a, b) => a.s < b.s ? -1 : 1); };
const fits = (d, s) => s.w * s.d >= d.s && (d.s < 2 || s.w > 1);
W.fits = (lv, s) => { const q = W.slots(lv).find(x => x.s === s); return q ? D.MAKE.filter(d => fits(d, q)) : []; };
// 지도에 앉힐 배치. 짓는 자리에는 재목을 쌓아 둔다
W.plan = own => { const L = D.LV[own.lv], [c1, c2, wall, fence] = L.look.split(' '), g = L.rows.map(r => [...r]); for (const q of W.slots(own.lv)) { const b = own.b[q.s], d = b && W.def(b.k), wk = own.w && own.w.s === q.s; for (let y = 0; y < q.d; y++) for (let x = 0; x < q.w; x++) g[q.y + y][q.x + x] = wk ? (y ? '.' : 'y') : !d ? '.' : y ? ((d.g2 || '')[x] || '.') : d.g[x] || '.'; } return { id: 'home', c1, c2, wall, fence, z: '', rows: g.map(r => r.join('')), built: W.slots(own.lv).filter(q => own.b[q.s] && !(own.w && own.w.s === q.s)).map(q => ({ k: own.b[q.s].k, x: q.x, y: q.y, w: q.w, d: q.d })) }; };
W.key = own => own ? [own.lv, own.i, own.j, ...W.slots(own.lv).map(q => own.w && own.w.s === q.s ? '짓' : (own.b[q.s] || {}).k || '')].join('.') : '';
W.sum = (P, k) => { const o = P && P.own; if (!o || o.at !== P.place) return 0; let v = 0; for (const s in o.b) { const d = W.def(o.b[s].k); if (d) v += d.fx[k] || 0; } return v; };
W.mul = (P, k) => 1 + W.sum(P, k);
W.worth = own => Math.round(own.paid * .7);
W.cost = own => own.lv < 5 ? D.LV[own.lv + 1].c - Math.round(D.LV[own.lv].c * .6) : 0;
const pay = (P, c) => { P.wealth = Math.max(0, (P.wealth || 0) - c); };
W.why = (P, c) => P.jail || P.captivity ? '갇힌 몸으로는 할 수 없다' : (P.wealth || 0) < c ? '돈이 모자란다' : '';
W.free = own => own && own.w ? '지금 하는 공사가 끝나야 한다' : '';
W.buy = (P, q) => { // q { at, ward, i, j, lv, c }
  const old = P.own, back = old ? W.worth(old) : 0; if (P.age < 15 || W.why(P, Math.max(0, q.c - back))) return false; if (back >= q.c) P.wealth += back - q.c; else pay(P, q.c - back);
  P.own = { at: q.at, ward: q.ward || '', i: q.i, j: q.j, lv: q.lv, b: {}, w: null, t: now(P), paid: q.c, y: P.year }; const pl = (G.PLACES2[q.at] || {}).n || '', n = D.LV[q.lv].n;
  say(P, `${old ? '살던 집을 넘기고 ' : ''}${pl}에 ${J(n, '을를')} 샀다. 문서에 손도장을 찍고 열쇠를 받았다.`, 'ok'); P.events.push(`${P.age}세에 ${pl}에 ${J(n, '을를')} 샀다`); return true; };
W.sell = P => { const o = P.own; if (!o || o.w) return 0; const v = W.worth(o); P.wealth = (P.wealth || 0) + v; P.own = null; say(P, `${(G.PLACES2[o.at] || {}).n || ''}의 집을 팔았다. 빈 마당을 한 바퀴 돌아보고 열쇠를 넘겼다.`); return v; };
W.build = (P, s, k) => { const o = P.own, d = W.def(k); if (!o || o.at !== P.place || o.w || o.b[s] || !W.fits(o.lv, s).includes(d) || W.why(P, d.c)) return false; pay(P, d.c); o.paid += d.c; o.w = { s, k, due: now(P) + d.m }; say(P, `집 마당에 ${J(k, '을를')} 짓기로 했다. 목수가 재목을 부려 놓았다.`); return true; };
W.raze = (P, s) => { const o = P.own, b = o && o.b[s], d = b && W.def(b.k); if (!d || o.w || o.at !== P.place) return false; delete o.b[s]; o.paid = Math.max(0, o.paid - d.c); P.wealth = (P.wealth || 0) + d.c * .2; say(P, `${J(d.k, '을를')} 헐었다. 쓸 만한 재목은 팔고 터를 골랐다.`); return true; };
W.grow = P => { const o = P.own, c = o && W.cost(o); if (!o || o.lv > 4 || o.w || o.at !== P.place || W.why(P, c)) return false; pay(P, c); o.paid += c; o.w = { s: 'up', k: '', due: now(P) + D.LV[o.lv + 1].up }; say(P, `집을 넓히기로 했다. 옆 터를 사들이고 담부터 헐었다.`); return true; };
// 지은 것을 크기가 다른 집으로 옮긴다. 넓힌 집에서는 맞는 자리를 다시 찾는다
const move = (o, lv) => { const had = Object.values(o.b).sort((a, b) => W.def(b.k).s - W.def(a.k).s), l = W.slots(lv).sort((a, b) => a.w * a.d - b.w * b.d); o.lv = lv; o.b = {}; for (const b of had) { const q = l.find(s => !o.b[s.s] && fits(W.def(b.k), s)); if (q) o.b[q.s] = b; } };
// 지난 달만큼 한꺼번에 셈한다. 집에 없는 달에도 공사와 벌이는 이어진다. 돌려주는 값은 지도가 달라졌는가
W.turn = P => { const o = P.own; if (!o) return false; const n = now(P), mo = Math.min(240, n - o.t); if (mo <= 0) return false; o.t = n; let inc = 0, kin = 0, host = 0, ch = false; for (const s in o.b) { const f = W.def(o.b[s].k).fx; inc += f.inc || 0; kin += f.kin || 0; host += f.host || 0; } P.wealth = (P.wealth || 0) + inc * mo;
  if (o.at === P.place) for (const b of P.bonds || []) { if (b.alive === false || b.gone || b.captive || (b.bond || 0) < 0) continue; const own = b.family || (b.rels || []).includes('배우자'), up = own ? kin : (b.rels || []).length && LIFE.GO && LIFE.GO.where(P, b) === o.at ? host : 0; if (up && b.bond < 80) b.bond = Math.min(80, b.bond + up * .12 * mo); }
  if (o.w && n >= o.w.due) { const w = o.w; o.w = null; ch = true; if (w.s === 'up') { move(o, o.lv + 1); say(P, `집을 넓히는 공사가 끝났다. 이제 누가 보아도 어엿한 ${D.LV[o.lv].n}이다.`, 'ok'); P.events.push(`${P.age}세에 집을 넓혀 ${J(D.LV[o.lv].n, '을를')} 이루었다`); } else { o.b[w.s] = { k: w.k, y: P.year }; say(P, W.def(w.k).done, 'ok'); } } return ch; };
// 수련과 상처에 얹는 몫
if (LIFE.EST) { const t0 = LIFE.EST.train; LIFE.EST.train = P => P.own ? t0(P) * W.mul(P, 'train') : t0(P); }
})(typeof window !== 'undefined' ? window : globalThis);
