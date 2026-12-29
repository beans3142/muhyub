// 길을 가는 방법(2026-12-26 사용자: 마차, 도보, 경공처럼 이동 방식도 다양하게. 섞고 도중에 바꾼다). 자료는 v2/data/ways.js, 설계는 docs/design/world/journey.md
//  - 길은 고을에서 고을까지의 구간이 이어진 것이고 구간마다 방법이 다를 수 있다. 여기서는 셈만 한다. 떠나고 걷는 일은 v2/engine/world/journey.js
//  - WAYS.plans(P, 어디로)가 빠른 길, 싼 길, 편한 길을 짠다. 가진 돈을 넘는 길은 내놓지 않는다
//  - WAYS.fit이 어떤 짜임이든 말이 되게 고친다(말을 빌릴 수 없는 곳, 물길이 없는 곳, 산을 못 넘는 마차)
(function (G) {
'use strict';
const LIFE = G.LIFE, A = LIFE && LIFE.LAND, R = LIFE && LIFE.REACH, D = G.LAND, M = G.WAYS; if (!A || !R || !D || !M) return;
const W = LIFE.WAYS = {}, place = id => (G.PLACES2 || {})[id] || null, nm = id => (place(id) || {}).n || '먼 곳', SEA = new Set(G.SEA_ONLY), ROUGH = new Set(G.ROUGH), I = () => LIFE._in;
const FOOT = 40, NEAR = 26, SAND = ['서역', '대막'], SOUTH = ['운남', '복건', '광동', '남만'], MODES = ['walk', 'horse', 'camel', 'cart', 'boat', 'cara'];
W.NEAR = NEAR; W.mode = m => M[m];

// ---------- 땅과 물 ----------
let NET = null;
function net() {
  if (NET) return NET; const at = A.map().at, main = A.map().main, water = {}, near = {}; for (const id in at) near[id] = new Set(at[id].road);
  const sea = (a, b) => SEA.has(a) || SEA.has(b);
  for (const l of G.WATERWAYS) for (let i = 1; i < l.w.length; i++) { const a = l.w[i - 1], b = l.w[i]; if (!place(a) || !place(b)) continue; water[a + '|' + b] = { k: l.k, down: true, ice: l.ice }; water[b + '|' + a] = { k: l.k, down: false, ice: l.ice }; near[a].add(b); near[b].add(a); }
  const land = {}; for (const a in at) for (const b of at[a].road) if (sea(a, b)) { if (!water[a + '|' + b]) water[a + '|' + b] = { k: '바다', down: true }; } else land[a + '|' + b] = true;
  for (const id in G.PLACES2) if (!near[id]) { const q = Object.keys(at).filter(x => t(x) === '성').sort((x, y) => R.dist(id, x) - R.dist(id, y))[0]; near[id] = new Set([q]); near[q].add(id); land[id + '|' + q] = land[q + '|' + id] = true; } // 길 그림에 없는 곳은 가장 가까운 성에서 걸어 들어간다
  const high = new Set([...main].map(x => x.split('|')[0])); return NET = { water, land, main, near, high };
}
const t = id => place(id).t, r = id => place(id).r;
const hill = (a, b) => t(a) === '산' || t(b) === '산' || ROUGH.has(a) || ROUGH.has(b), sand = (a, b) => SAND.includes(r(a)) || SAND.includes(r(b));
W.water = (a, b) => net().water[a + '|' + b] || null;
// 그 고을에서 탈것을 구할 수 있는가
const has = (id, m, c) => { if (c && c.own && (m === 'horse' || m === 'cart' && c.own.cart)) return true; /* 내 말은 어디서든 탄다 */ const T = t(id), town = A.isTown(id), v = place(id).v || 1; return m === 'walk' || m === 'light' ? true : m === 'boat' ? true : m === 'horse' ? town && (v >= 2 || T === '관문' || D.TRADE.includes(id)) : m === 'camel' ? (town || T === '새외') && (SAND.includes(r(id)) || r(id) === '감숙') : m === 'cart' ? T === '성' || D.TRADE.includes(id) : D.TRADE.includes(id) || T === '관문' || T === '산' && net().high.has(id) || T === '성' && v >= 2 || T === '새외' && SAND.includes(r(id)); };

W.has = has;

// ---------- 떠나는 사람의 형편 ----------
W.light = function (P) { // 몸을 가볍게 하는 무공. 멀리는 못 간다
  const l = (P.arts || []).filter(a => !a.lock && a.def && /^(경공|신법|보법)$/.test(a.def.k)).map(a => [I().s12(a) * (a.def.k === '경공' ? 1 : 0.75), a]).sort((x, y) => y[0] - x[0])[0];
  if (!l || l[0] < 1) return { why: '몸을 가볍게 하는 무공을 익히지 않았다' }; if ((P.realm || 0) < 2 || l[0] < 2) return { why: '아직 먼 길을 갈 만한 경공이 아니다' }; if (P.flags && P.flags.crippled) return { why: '단전이 상해 경공을 쓰지 못한다' };
  if ((P.hurt || 0) >= 1) return { why: '다친 몸으로는 경공을 쓰지 못한다' }; if (P.age < 15 || P.age > 78) return { why: '몸이 견디지 못한다' }; const cap = P.capa || 1; if ((P.qi || 0) < cap * 0.25) return { why: '남은 내공이 적다' };
  return { a: l[1], v: 1.3 + 0.12 * P.realm + 0.04 * l[0], range: 25 + 14 * P.realm + 5 * l[0] };
};
W.ctx = function (P, o = {}) {
  const L = W.light(P), w = (o.with || []).map(id => P.bonds.find(b => b.id === id)).filter(Boolean), weak = w.some(n => n.age < 12 || n.age > 66 || (n.hurt || 0) >= 1), foot = FOOT * (1 + 0.1 * Math.max(0, (P.realm || 0) - 1));
  const sd = P.steed && LIFE.STEED && LIFE.STEED.here(P) ? P.steed : null;
  return { own: sd && { v: LIFE.STEED.GRADE[sd.g].v, cart: !!sd.cart, k: sd.g + (sd.cart ? 'c' : '') }, foot: w.length ? Math.min(foot, FOOT * 1.1) : foot, slow: ((P.hurt || 0) >= 1 || P.age < 15 || P.age > 66 || weak) ? 0.8 : 1, ail: (P.hurt || 0) >= 1 || P.age > 66 || weak, mo: P.month || 1, n: w.length, kid: P.age < 13, strong: P.realm >= 2,
    light: L.why ? null : w.length ? null : L, lightWhy: L.why || (w.length ? '함께 가는 이가 따라오지 못한다' : ''), ban: new Set(o.ban || []), known: P.wanted ? '쫓기는 몸은 받아 주지 않는다' : '' };
};
// 한 구간을 그 방법으로 갈 때 드는 달과 돈. 못 가면 null
W.step = function (c, a, b, m) {
  if (c.ban.has(m) && m !== 'walk') return null; const k = a + '|' + b, N = net(), d = R.dist(a, b), H = hill(a, b), S = sand(a, b), w = N.water[k], X = M[m]; let v = 0, cost = X.c * d;
  if (m === 'boat') { if (!w || w.ice && w.ice.includes(c.mo)) return null; v = w.k === '바다' ? (c.mo === 7 || c.mo === 8 ? 48 : 84) : w.k === '운하' ? 50 : w.down ? 80 : 34; if (w.k === '바다') cost *= 1.6; else if (!w.down) cost *= 1.4; }
  else if (!N.land[k]) return null;
  else if (m === 'walk') v = c.foot * c.slow * (S ? 0.75 : 1) * (H ? 0.92 : 1);
  else if (m === 'horse') { if (S || c.kid) return null; v = H ? Math.min(c.foot * c.slow, 44) : FOOT * X.v * (c.slow < 1 ? 0.88 : 1) * (c.own ? c.own.v : 1); if (c.own) cost *= 0.35; if (SOUTH.includes(r(a))) cost *= 1.4; }
  else if (m === 'camel') { if (!S) return null; v = FOOT * X.v; }
  else if (m === 'cart') { if (H || S) return null; v = FOOT * X.v; if (c.own && c.own.cart) cost *= 0.3; }
  else if (m === 'cara') { if (!N.main.has(k) || c.kid || c.known) return null; v = FOOT * X.v * (S ? 1.15 : 1); if (c.strong) cost = 0; }
  else if (m === 'light') { if (!c.light) return null; v = FOOT * c.light.v * (S ? 0.8 : 1); }
  if (S && (m === 'walk' || m === 'camel')) cost *= 1.6; return { t: d / v, c: cost * (1 + 0.7 * c.n), d };
};
const enter = (m, o) => o && (m === 'horse' || m === 'cart' && o.cart) ? { t: 0, c: 0 } : ({ t: m === 'walk' || m === 'light' ? 0 : M[m].wait || 0.05, c: M[m].hire });

// ---------- 길 찾기 ----------
// 무엇을 아끼는가. mid는 고르지 않은 사람의 길
const WANT = { fast: { t: 1, c: 0.006, p: 0.02 }, cheap: { t: 0.25, c: 0.12, p: 0.02 }, ease: { t: 0.45, c: 0.012, p: 0.9 }, mid: { t: 1, c: 0.022, p: 0.15 } };
const memo = new Map();
function heap() { const h = []; return { get n() { return h.length; }, put(k, v) { let i = h.length; h.push([k, v]); while (i) { const p = i - 1 >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } }, pop() { const o = h[0], e = h.pop(); if (h.length) { h[0] = e; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[i][0] <= h[c][0]) break; [h[c], h[i]] = [h[i], h[c]]; i = c; } } return o; } }; }
function seek(c, from, w, key) { // 한 곳에서 모든 곳까지
  const k = [from, key, c.foot, c.slow, c.mo, c.n, c.kid, c.strong, c.known, c.own ? c.own.k : '', [...c.ban].join()].join('/'); if (memo.has(k)) return memo.get(k); if (memo.size > 60) memo.clear();
  const best = {}, back = {}, done = new Set(), q = heap(), s0 = from + '/-'; best[s0] = 0; q.put(0, s0); const val = (x, m) => x.t * w.t + x.c * w.c + x.t * M[m].pain * w.p;
  while (q.n) { const [g, s] = q.pop(); if (done.has(s)) continue; done.add(s); const [a, m0] = s.split('/');
    for (const b of net().near[a] || []) for (const m of MODES) { if (m !== m0 && !has(a, m, c)) continue; const x = W.step(c, a, b, m); if (!x) continue; const e = m === m0 ? { t: 0, c: 0 } : enter(m, c.own), z = g + val(x, m) + val(e, m) + (m === m0 ? 0 : 0.02), n = b + '/' + m; if (best[n] == null || z < best[n] - 1e-9) { best[n] = z; back[n] = s; q.put(z, n); } } }
  const T = { best, back }; memo.set(k, T); return T;
}
function trace(T, to) { let e = null; for (const m of MODES) { const n = to + '/' + m; if (T.best[n] != null && (e == null || T.best[n] < T.best[e])) e = n; } if (!e) return null; const ids = [], by = []; while (e) { const [a, m] = e.split('/'); ids.unshift(a); if (T.back[e]) by.unshift(m); e = T.back[e]; } return { ids, by }; }
// 짜 놓은 것을 말이 되게 고친다. 그 자리에서 구할 수 없는 탈것, 지나지 못하는 땅은 걷기나 배로 바꾼다
W.fit = function (c, ids, by) {
  const out = []; let cur = '-', left = c.light ? c.light.range : 0;
  for (let i = 1; i < ids.length; i++) { const a = ids[i - 1], b = ids[i], ok = m => m && (m === cur || has(a, m, c)) && (m !== 'light' || left >= R.dist(a, b)) && W.step(c, a, b, m), m = [by[i - 1], by[i - 1] === 'horse' ? 'camel' : by[i - 1] === 'camel' ? 'horse' : null, cur === 'light' ? null : cur, 'walk', 'boat', 'camel'].find(x => x !== '-' && ok(x)); if (!m) return null; if (m === 'light') left -= R.dist(a, b); out.push(m); cur = m; }
  return out;
};
W.sum = function (c, ids, by) { // 달과 돈, 구간
  const cum = [0], tm = [0], legs = []; let T = 0, cost = 0, pain = 0, idle = 0;
  for (let i = 1; i < ids.length; i++) { const m = by[i - 1], x = W.step(c, ids[i - 1], ids[i], m); if (!x) return null; let g = legs[legs.length - 1]; if (!g || g.m !== m) { const e = enter(m, c.own); T += e.t; cost += e.c * (m === 'horse' || m === 'camel' ? 1 + c.n : 1); legs.push(g = { m, a: ids[i - 1], i: i - 1, d: 0, t: e.t, c: e.c }); } T += x.t; cost += x.c; pain += x.t * M[m].pain; idle += x.t * M[m].idle; g.b = ids[i]; g.j = i; g.d += x.d; g.t += x.t; g.c += x.c; cum.push(cum[i - 1] + x.d); tm.push(T); }
  return { ids, by, cum, tm, d: cum[cum.length - 1], T, cost, pain, idle, legs };
};
const score = (s, w) => s.T * w.t + s.cost * w.c + s.pain * w.p;
function dash(c, s, w) { // 경공을 어디에 쓸까: 한 번에 갈 수 있는 거리 안에서 가장 많이 줄어드는 대목
  if (!c.light) return s; let best = s, bs = score(s, w);
  const roads = [s.ids]; { const l = A.road(s.ids[0], s.ids[s.ids.length - 1]); if (l.length > 1 && l.join() !== s.ids.join()) roads.push(l); }
  for (const ids of roads) { const n = ids.length - 1; for (let i = 0; i < n; i++) { let d = 0; for (let j = i; j < n; j++) { d += R.dist(ids[j], ids[j + 1]); if (d > c.light.range) break; if (j < n - 1 && d < c.light.range * 0.6) continue; const by = W.fit(c, ids, ids.slice(1).map((_, k) => k >= i && k <= j ? 'light' : ids === s.ids ? s.by[k] : 'horse')), x = by && W.sum(c, ids, by), z = x && score(x, w); if (x && z < bs - 0.12) { best = x; bs = z; } } } }
  return best;
}
const months = s => s.d <= NEAR || s.T < 0.55 ? 0 : Math.max(1, Math.round(s.T));
function round(c, s) { // 오가는 길. 돌아올 때는 거꾸로 간다. 내려온 강은 거슬러 오른다
  const ids = s.ids.slice().reverse(), by = W.fit(c, ids, s.by.slice().reverse()), b = by && W.sum(c, ids, by); return b;
}
const CNT = ['', '한', '두', '석', '넉', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한'];
W.word = n => n < 1 ? '며칠' : n < 12 ? `${CNT[n]} 달` : n === 12 ? '한 해' : '한 해 넘게';
function dress(P, c, s, o) { // 화면과 떠남이 함께 쓰는 꼴
  if (!s) return null; const mo = months(s), b = o.round ? round(c, s) : null; let cost = s.cost + (b ? b.cost : 0), work = false, T = s.T; if (mo < 1 && s.legs.every(l => l.m === 'walk')) cost = Math.min(cost, P.wealth || 0);
  if (cost > (P.wealth || 0) + 1e-6 && s.by.every(m => m === 'walk' || m === 'cara' || m === 'boat')) { work = true; cost = Math.max(0, (P.wealth || 0) * 0.8); T *= 1.3; } // 노잣돈이 없으면 품을 팔며 간다. 더디지만 못 가지는 않는다
  const m2 = work ? Math.max(1, Math.round(T)) : mo, bm = b ? Math.max(mo < 1 ? 0 : 1, work ? Math.round(b.T * 1.3) : months(b)) : 0;
  return Object.assign(s, { to: s.ids[s.ids.length - 1], mo: mo < 1 ? 0 : m2, word: W.word(mo < 1 ? 0 : m2), back: bm, all: (mo < 1 ? 0 : m2) + bm, cost, work, via: s.ids.slice(1, -1).map(nm), T, tm: work ? s.tm.map(x => x * 1.3) : s.tm });
}
const loop = r => { for (let i = 0; i < r.ids.length; i++) { const j = r.ids.lastIndexOf(r.ids[i]); if (j > i) { r.ids.splice(i, j - i); r.by.splice(i, j - i); } } return r; }; // 탈것을 구하러 갔다 되돌아오는 길은 잘라 낸다
const poor = (P, x) => x.cost > (P.wealth || 0) + 1e-6;
W.best = function (P, to, k, o = {}) { // 한 가지를 아끼는 길. 가진 돈으로 갈 수 있는 것만
  const c = W.ctx(P, o), from = o.from || P.place; if (from === to || !place(to)) return null; let last = null;
  for (let i = 0; i < 6; i++) { const w = Object.assign({}, WANT[k]), up = Math.pow(4, i); w.c = Math.min(4, w.c * up); const tr = trace(seek(c, from, w, k + i), to); if (!tr) return null; loop(tr); const f = W.fit(c, tr.ids, tr.by), s = f && W.sum(c, tr.ids, f); if (!s) return null; const x = dress(P, c, k === 'cheap' || k === 'ease' ? s : dash(c, s, w), o); if (!x) return null; last = x; if (!poor(P, x)) { x.k = k; return x; } }
  const c2 = W.ctx(P, Object.assign({}, o, { ban: ['horse', 'camel', 'cart'] })), l = trace(seek(c2, from, WANT.cheap, 'foot'), to), x = l && dress(P, c2, W.sum(c2, l.ids, l.by), o); if (x && !poor(P, x)) { x.k = k; return x; } return last && poor(P, last) ? Object.assign(last, { k, short: last.cost - (P.wealth || 0) }) : last;
};
const NAMES = { fast: '빠른 길', cheap: '싼 길', ease: '편한 길' };
W.plans = function (P, to, o = {}) { // 많아야 세 가지. 같은 길이면 이름을 하나로 친다
  const out = [], mid = W.best(P, to, 'mid', o); for (const k of ['fast', 'cheap', 'ease']) { let x = W.best(P, to, k, o); if (!x) continue; if (k === 'ease' && x.legs.reduce((d, g) => d + (g.m === 'walk' || g.m === 'cara' ? g.d : 0), 0) > x.d * 0.5 && out.length) continue; /* 절반 넘게 걷는 길은 편한 길이라 하지 않는다 */ if (k === 'fast' && mid && !mid.short && (x.short || mid.all <= x.all && mid.cost < x.cost)) x = Object.assign(mid, { k }); const y = out.find(z => z.ids.join() === x.ids.join() && z.by.join() === x.by.join()) || (x.mo < 1 && out[0]); if (y) { y.ks.push(k); continue; } x.ks = [k]; x.n = NAMES[k]; out.push(x); }
  // 달과 돈이 모두 못한 길은 편한 길이 아니면 내놓지 않는다
  const keep = out.filter(x => x.ks.includes('ease') && x.pain < Math.min(...out.map(z => z.pain)) + 1e-6 || !out.some(y => y !== x && !y.work && x.work && y.all <= x.all) && !out.some(y => y !== x && y.all <= x.all && y.cost <= x.cost + 0.5 && (y.all < x.all || y.cost < x.cost - 0.5))); return keep.length ? keep : out;
};
W.own = function (P, ids, by, o = {}) { const c = W.ctx(P, o), f = W.fit(c, ids, by), s = f && W.sum(c, ids, f), x = s && dress(P, c, s, o); if (x) { x.k = 'own'; if (poor(P, x)) x.short = x.cost - (P.wealth || 0); } return x; };
// 이 구간을 이 방법으로 갈 수 있는가. 못 가면 까닭
W.can = function (P, ids, i, j, m, o = {}) {
  const c = W.ctx(P, o); if (m === 'light') { if (c.lightWhy) return c.lightWhy; let d = 0; for (let k = i; k < j; k++) d += R.dist(ids[k], ids[k + 1]); if (d > c.light.range) return '이 거리는 경공으로 한 번에 못 간다'; }
  for (let k = i; k < j; k++) { const a = ids[k], b = ids[k + 1]; if (W.step(c, a, b, m)) continue; const w = W.water(a, b);
    if (m === 'boat') return !w ? '물길이 없다' : '물이 얼어 배가 못 다닌다'; if (!net().land[a + '|' + b]) return '뭍길이 없다'; if (m === 'cart') return sand(a, b) ? '모래에 바퀴가 빠진다' : `${hill(a, a) ? nm(a) : nm(b)} 쪽은 마차가 못 넘는다`; if (m === 'horse') return c.kid ? '아직 말을 못 탄다' : '모래땅은 말이 못 견딘다'; if (m === 'camel') return '모래땅이 아니다'; if (m === 'cara') return c.known || (c.kid ? '아이는 받아 주지 않는다' : '이 길로 가는 상단이 없다'); return '지금은 안 된다'; }
  if (!has(ids[i], m, c)) return m === 'horse' ? `${nm(ids[i])}에는 빌릴 말이 없다` : m === 'cart' ? `${nm(ids[i])}에는 마차가 없다` : m === 'cara' ? `${nm(ids[i])}에서 떠나는 상단이 없다` : `${nm(ids[i])}에서는 구하지 못한다`; return null;
};
// 말로 풀기: 배로 이릉까지, 거기서 말을 타고
W.say = function (x) { // 짧게 갈아타는 대목은 빼고 적는다
  const l = []; for (const g of x.legs) { if (g.d < x.d * 0.1 && x.legs.length > 1) continue; const p = l[l.length - 1]; if (p && p.m === g.m) p.b = g.b; else l.push({ m: g.m, a: g.a, b: g.b }); }
  if (l.length < 2) return M[(l[0] || x.legs[0]).m].by; const a = l.slice(0, 3); return a.map((g, i) => i === a.length - 1 ? `그다음 ${M[g.m].by}` : `${nm(g.b)}까지 ${M[g.m].by}`).join(', ');
};
})(typeof window !== 'undefined' ? window : globalThis);
