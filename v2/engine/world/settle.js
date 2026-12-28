// 마을과 도시를 빼곡하게 놓고 생활권으로 묶는다(2026-12-27). 자료 v2/data/settle.js, v2/data/zone.js, 땅의 칸 v2/engine/world/ground.js, 설계 docs/design/world/neighborhood.md 5~8절.
// 고을 하나씩, 볼 때 깐다. 같은 씨앗이면 언제 어느 차례로 깔아도 같다. 난수(P.R)는 쓰지 않는다.
//  늘 같은 것: 고을, 고장, 이름 있는 마을(A.map의 마을. 모두 큰 마을이다). 생마다 다른 것: 새로 깔리는 마을, 외딴집, 비경, 마을 사이의 줄.
//  저장은 P.v2.zone 하나다. 내가 산 동네의 모습(home)만 남겨서, 나중에 자료를 고쳐도 살던 동네가 달라지지 않는다.
(function (G) {
'use strict';
const D = G.LAND, LIFE = G.LIFE, A = LIFE && LIFE.LAND, GR = LIFE && LIFE.GROUND; if (!D || !D.BELT || !D.NEED || !A || !GR) return;
const SE = LIFE.SETTLE = {}, Z = LIFE.ZONE = {}, hash = A.hash, place = id => G.PLACES2[id], of = (l, s) => l[Math.floor(hash(s) * l.length)], dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const seedOf = P => (P.world && P.world.v2 && P.world.v2.seed) || P.seed || 1, any = (a, b) => a.some(x => b.includes(x));
const wpick = (o, s) => { const e = Object.entries(o).filter(x => x[1] > 0), t = e.reduce((a, x) => a + x[1], 0); let r = hash(s) * t; for (const [k, v] of e) if ((r -= v) < 0) return k; return e.length ? e[0][0] : null; };

// ---------- 늘 같은 겹 ----------
SE.belt = id => { const p = place(id); for (const k in D.BELT) { const b = D.BELT[k]; if (b.not && b.not.includes(id)) continue; if (b.at && b.at.includes(id) || b.r && b.r.includes(p.r) && (!b.t || b.t.includes(p.t))) return k; } return null; };
SE.size = id => { const p = place(id); return p ? (G.BIG_CITIES || []).includes(id) ? '큰 도시' : D.SIZE_AT[id] || D.SIZE_T[p.t] || null : null; }; // 도시의 크기. 산, 섬, 물가는 도시가 아니라 null
let MAIN = null; const main = id => { if (!MAIN) { MAIN = new Set(); for (const k of A.map().main) MAIN.add(k.split('|')[0]); } return MAIN.has(id); };
const EDGE = ['감숙', '대막', '서역', '요동', '서장', '북해']; // 변방. 마을에 흙벽을 두른다

// 그 자리의 땅에서 할 수 있는 일
const DO = { 고기잡이: c => any(c.ter, ['강', '호수', '바다']), 갯마을: c => c.ter.includes('바다'), 오아시스: c => GR.is(c.b, ['사막']), 목장: c => any(c.ter, ['초원', '사막', '언덕']) || GR.is(c.b, ['눈산', '황토언덕']), 누에: c => !GR.is(c.b, ['사막', '초원', '눈산', '고원', '얼음땅', '북쪽숲']), 차밭: c => !GR.is(c.b, ['사막', '초원', '눈산', '고원', '얼음땅', '북쪽숲', '황토언덕']),
  논밭: c => !GR.is(c.b, ['사막', '눈산', '얼음땅']) || c.b === '사막 속 강들', 나무: c => any(c.ter, ['숲', '산', '대숲']), 산촌: c => any(c.ter, ['산', '숲', '벼랑', '언덕', '대숲', '눈']), 약초: c => any(c.ter, ['산', '숲', '벼랑', '대숲', '늪', '초원']), 광산: c => any(c.ter, ['산', '언덕', '벼랑']) };
const worksAt = (p, belt, c) => { const o = {}, add = (w, k) => { const t = Object.values(w || {}).reduce((a, x) => a + x, 0) || 1; for (const n in w) if (!DO[n] || DO[n](c)) o[n] = (o[n] || 0) + w[n] / t * k; }; add(D.WORK_OF[p.r], 0.6); add((D.BIOME[c.b] || {}).work, 1); if (belt) o[D.BELT[belt].work] = (o[D.BELT[belt].work] || 0) + 1.5; return o; };

// ---------- 고을 하나를 깐다 ----------
const TOWNS = new Map(), KEEP = 230;
const sizeOf = h => { let r = h; for (const k of D.VILL) if ((r -= D.SIZE[k].p) < 0) return k; return D.VILL[2]; };
SE.town = function (P, id) { return at(seedOf(P), id); };
function at(seed, id) {
  const key = seed + '|' + id; if (TOWNS.has(key)) return TOWNS.get(key); const T = build(seed, id); if (TOWNS.size >= KEEP) TOWNS.delete(TOWNS.keys().next().value); TOWNS.set(key, T); return T;
}
function build(seed, id) {
  const p = place(id), M = A.map(), size = SE.size(id), belt = SE.belt(id), H = s => hash(`${seed}|${id}|${s}`), T = { id, size, belt, vil: [], zones: [], secret: null };
  const [n, R] = size ? D.SIZE[size].ring : D.RING_WILD, want = Math.max(5, Math.round(n * (belt ? D.BELT[belt].mul : D.SPARSE[p.r] || 1)));
  const near = Object.keys(M.at).filter(k => k !== id && Math.abs(place(k).x - p.x) < R * 4 && Math.abs(place(k).y - p.y) < R * 4).map(place), fixed = Object.values(M.vil).filter(v => Math.abs(v.x - p.x) < R * 3 && Math.abs(v.y - p.y) < R * 3);
  const seen = new Set(Object.values(M.vil).filter(v => v.r === p.r).map(v => v.n)); for (const k in G.PLACES2) seen.add(G.PLACES2[k].n);
  for (const k of M.at[id].vil) { const v = M.vil[k]; let x = v.x, y = v.y; if (!GR.dry(x, y)) seek: for (let r = 0.6; r < 12; r += 0.6) for (let j = 0; j < 16; j++) { const X = v.x + Math.cos(j * 0.3927) * r, Y = v.y + Math.sin(j * 0.3927) * r; if (GR.dry(X, Y) && T.vil.every(u => Math.hypot(u.x - X, u.y - Y) > 0.8)) { x = X; y = Y; break seek; } } /* 바다나 호수에 놓인 마을은 가까운 뭍으로 옮긴다 */ const c = GR.at(x, y); T.vil.push({ id: k, n: v.n, town: id, r: p.r, work: v.work, temper: v.temper, x: +x.toFixed(2), y: +y.toFixed(2), size: '큰 마을', b: c.land ? c.b : A.biome(id), ter: c.ter, old: 1 }); }
  // 새 마을: 제 고을에 가장 가까운 자리에만 선다. 그래서 고을을 어느 차례로 깔아도 겹치지 않는다. 자리가 모자라면 조금씩 멀리, 조금씩 촘촘히 찾는다
  let c = 0; for (let k = 0; c < want && k < want * 14; k++) {
    const s = `새|${k}`, wide = 1 + Math.floor(k / (want * 3)) * 0.35, gap = 0.95 - Math.min(0.35, Math.floor(k / (want * 4)) * 0.12), a = H(s + '각') * 6.283, r = 1.6 + (R * wide - 1.6) * Math.pow(H(s + '멀'), 0.8), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r, me = Math.hypot(x - p.x, y - p.y);
    if (near.some(q => Math.hypot(q.x - x, q.y - y) < me + 0.5) || !GR.dry(x, y) || T.vil.some(v => Math.hypot(v.x - x, v.y - y) < gap) || fixed.some(v => Math.hypot(v.x - x, v.y - y) < gap)) continue;
    let ce = GR.at(x, y); if (!ce.land) ce = Object.assign({}, ce, { b: A.biome(id), ter: ['바다'].concat(D.BIOME[A.biome(id)].ter) }); const work = wpick(worksAt(p, belt, ce), `${seed}|${id}|${s}일`) || '산촌', W = D.WORK[work];
    let nm; for (let j = 0; j < 60; j++) { nm = (H(`${s}성${j}`) < 0.3 ? of(D.SUR, `${seed}|${id}|${s}씨${j}`) + '가' : of(D.HEAD, `${seed}|${id}|${s}|${j}`)) + of(W.suf, `${seed}|${id}|${s}끝${j}`); if (!seen.has(nm)) break; } if (seen.has(nm)) continue; seen.add(nm);
    const fit = Object.keys(D.TEMPER).filter(t => D.TEMPER[t].fit.includes(work)), temper = H(s + '성격') < 0.7 && fit.length ? of(fit, key(s, '결')) : of(Object.keys(D.TEMPER), key(s, '결'));
    T.vil.push({ id: `${id}:n${k}`, n: nm, town: id, r: p.r, work, temper, x: +x.toFixed(2), y: +y.toFixed(2), size: sizeOf(H(s + '크기')), b: ce.b, ter: ce.ter }); c++;
  }
  function key(s, w) { return `${seed}|${id}|${s}${w}`; }
  zones(T, seed); attrs(T, seed); secret(T, seed); for (const z of T.zones) lines(T, z, seed); if (size) wards(T, seed);
  T.by = Object.fromEntries(T.vil.map(v => [v.id, v])); return T;
}

// ---------- 장으로 묶는다 ----------
function zones(T, seed) {
  const l = T.vil, [lo, hi] = D.ZONE_N; let n = Math.max(1, Math.round(l.length / 7)); if (l.length > n * hi) n++; const bigs = l.filter(v => v.size === '큰 마을'), S = [bigs[0] || l[0]], far = (S, v) => Math.min(...S.map(s => dist(s, v)));
  while (S.length < n) { const o = bigs.filter(v => !S.includes(v)), q = o.length ? o : l.filter(v => !S.includes(v)); S.push(q.reduce((a, b) => far(S, b) > far(S, a) ? b : a)); }
  // 가까운 마을끼리 묶는다. 묶음의 가운데를 고쳐 가며 몇 번 다시 묶으면 멀리 떨어진 마을이 끼지 않는다. 장터는 그 가운데에 가까운 큰 마을이다
  let C = S.map(s => ({ x: s.x, y: s.y })), zs; for (let g = 0; g < 7; g++) { zs = C.map(c => ({ c, vil: [] })); const o = l.map(v => { const d = C.map(c => dist(c, v)).sort((a, b) => a - b); return [d[0] - (d[1] || d[0]), v]; }).sort((a, b) => a[0] - b[0]); for (const [, v] of o) zs.filter(z => z.vil.length < hi).reduce((a, b) => dist(b.c, v) < dist(a.c, v) ? b : a).vil.push(v); C = zs.map(z => z.vil.length ? { x: z.vil.reduce((a, v) => a + v.x, 0) / z.vil.length, y: z.vil.reduce((a, v) => a + v.y, 0) / z.vil.length } : z.c); }
  zs.forEach((z, i) => { z.c = C[i]; const b = z.vil.filter(v => v.size === '큰 마을'); z.seat = (b.length ? b : z.vil).reduce((a, v) => dist(v, z.c) < dist(a, z.c) ? v : a, (b.length ? b : z.vil)[0]); }); zs = zs.filter(z => z.vil.length);
  for (let g = 0; g < 60; g++) { const z = zs.find(z => z.vil.length < lo), from = zs.filter(x => x !== z && x.vil.length > lo); if (!z || !from.length) break; let b = null; for (const x of from) for (const v of x.vil) if (v !== x.seat) { const d = dist(v, z.c) - dist(v, x.c) * 0.5; if (!b || d < b[0]) b = [d, x, v]; } b[1].vil.splice(b[1].vil.indexOf(b[2]), 1); z.vil.push(b[2]); }
  const d0 = Math.floor(hash(`${seed}|${T.id}|장날`) * 5); T.zones = zs.map((z, i) => { const id = `${T.id}:z${i}`; for (const v of z.vil) v.zone = id; return { id, k: '마을', town: T.id, seat: z.seat.id, n: `${z.seat.n} 장`, day: (d0 + i) % 5, vil: z.vil.map(v => v.id) }; });
}
// 땅에서 마을을 놓은 뒤에 속성을 붙인다. 장터는 생활권마다 하나다
function attrs(T, seed) {
  const p = place(T.id), seats = new Set(T.zones.map(z => z.seat)), sites = A.sites();
  for (const v of T.vil) {
    const i = D.VILL.indexOf(v.size), H = s => hash(`${seed}|${v.id}|${s}`), [lo, hi] = D.SIZE[v.size].attr, l = [];
    for (const k in D.ATTR) { const a = D.ATTR[k]; if (a.only || a.ter && !any(a.ter, v.ter) || a.bio && !GR.is(v.b, a.bio) || a.main && !(v.work === '길목' || main(T.id) && dist(v, p) < 7) || a.edge && !(EDGE.includes(p.r) || p.t === '관문') || a.belt && !(T.belt && D.BELT[T.belt].work === v.work)) continue;
      const own = a.site && v.old && (sites[v.id] || []).includes(a.site), clan = a.clan && D.SUR.some(s => v.n.startsWith(s + '가')), chance = own ? 1 : clan ? 0.85 : a.clan ? a.p[i] * 0.4 : a.p[i]; if (chance > 0) l.push([H(k) / chance, k]); }
    l.sort((a, b) => a[0] - b[0]); const top = hi - (seats.has(v.id) ? 1 : 0), least = lo - (seats.has(v.id) ? 1 : 0), got = l.filter((x, j) => x[0] < 1 && j < top || j < least).map(x => x[1]); if (seats.has(v.id)) got.unshift('장터');
    v.attr = got.slice(0, Math.max(1, hi)); if (T.belt && D.BELT[T.belt].work === v.work && v.attr.includes('유명한 물건')) v.good = D.BELT[T.belt].good;
  }
}
// 비경: 이 고을에 하나 있거나 없다. 찾기 전에는 화면에 나오지 않는다(phase 3)
function secret(T, seed) {
  if (hash(`${seed}|${T.id}|비경`) >= D.SECRET_P) return; const p = place(T.id), busy = new Set(T.vil.map(v => GR.at(v.x, v.y).k)); busy.add(GR.at(p.x, p.y).k);
  const l = GR.around(p.x, p.y, 15).filter(c => c.town === T.id && c.land && !c.lake && !busy.has(c.k) && !(c.x === p.x && c.y === p.y)), o = {}; for (const k in D.SECRET) { const s = D.SECRET[k]; if (l.some(c => !s.bio || GR.is(c.b, s.bio))) o[k] = s.w; }
  const k = wpick(o, `${seed}|${T.id}|비경종류`); if (!k) return; const c = of(l.filter(c => !D.SECRET[k].bio || GR.is(c.b, D.SECRET[k].bio)), `${seed}|${T.id}|비경자리`); T.secret = { k, x: +c.x.toFixed(1), y: +c.y.toFixed(1), b: c.b };
}

// ---------- 마을 사이의 세 줄 ----------
// give a가 b에게 대 준다 · kin 사돈 마을 · feud 다툼. 줄은 두 마을에 하나씩이라 어느 쪽에서 보아도 같다
function lines(T, z, seed) {
  const l = z.vil.map(id => T.vil.find(v => v.id === id)), H = s => hash(`${seed}|${z.id}|${s}`), out = [], pair = []; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) pair.push([dist(l[i], l[j]), l[i], l[j]]); pair.sort((a, b) => a[0] - b[0]);
  // 동네에 곡식이나 소금을 내는 집이 없으면 새로 놓인 작은 마을 하나가 그 일을 한다
  const need = {}; for (const v of l) for (const g of D.NEED[v.work]) need[g] = (need[g] || 0) + 1; const lack = Object.entries(need).filter(([g]) => !l.some(v => D.GIVE[g].includes(v.work))).sort((a, b) => b[1] - a[1])[0];
  if (lack && lack[1] >= 3) { const free = l.filter(v => !v.old && v.id !== z.seat && v.size !== '큰 마을' && !v.good), cnt = w => l.filter(v => v.work === w).length; const opt = free.flatMap(v => D.GIVE[lack[0]].filter(w => (!DO[w] || DO[w](v)) && !(w === '둔전' && !EDGE.includes(v.r)) && !(w === '소금' && !v.ter.includes('바다') && !['사천', '강북', '산서', '감숙'].includes(v.r))).map(w => [cnt(v.work), v, w])).sort((a, b) => b[0] - a[0])[0]; if (opt && opt[0] > 1) { const [, v, w] = opt; v.work = w; if (!D.WORK[w].suf.some(s => v.n.endsWith(s))) { const suf = D.WORK[w].suf, old = v.n.slice(0, -1); for (const s of suf) if (!T.vil.some(u => u.n === old + s)) { v.n = old + s; break; } } } }
  const foe = new Set(), kin = new Set(); for (const [, a, b] of pair) { if (foe.has(a.id) || foe.has(b.id)) continue; const f = D.FEUD.find(f => f[0].includes(a.work) && f[0].includes(b.work)); if (!f || H(`다툼|${a.id}|${b.id}`) >= D.FEUD_P) continue; foe.add(a.id); foe.add(b.id); out.push({ k: 'feud', a: a.id, b: b.id, why: f[1], say: f[2] }); }
  const feud = (a, b) => out.some(e => e.k === 'feud' && (e.a === a.id && e.b === b.id || e.a === b.id && e.b === a.id)), order = pair.map(x => [H(`사돈|${x[1].id}|${x[2].id}`) + x[0] / 40, x[1], x[2]]).sort((a, b) => a[0] - b[0]);
  for (const [, a, b] of order) if (!kin.has(a.id) && !kin.has(b.id) && !feud(a, b)) { kin.add(a.id); kin.add(b.id); out.push({ k: 'kin', a: a.id, b: b.id }); }
  for (const v of l) if (!kin.has(v.id)) { const e = order.find(x => (x[1] === v || x[2] === v) && !feud(x[1], x[2])); if (e) { kin.add(v.id); out.push({ k: 'kin', a: e[1].id, b: e[2].id }); } }
  for (const v of l) for (const g of D.NEED[v.work]) { const s = l.filter(u => u !== v && D.GIVE[g].includes(u.work)).sort((a, b) => D.GIVE[g].indexOf(a.work) - D.GIVE[g].indexOf(b.work) || dist(a, v) - dist(b, v))[0]; if (s) out.push({ k: 'give', a: s.id, b: v.id, good: g }); }
  z.line = out;
  const lone = []; for (const n in D.LONE) { const o = D.LONE[n], c = l.filter(v => (!o.work || o.work.includes(v.work)) && (!o.ter || any(o.ter, v.ter))); if (c.length) lone.push([o.always ? -1 : H('외딴' + n) / o.p, n, of(c, `${seed}|${z.id}|곁${n}`)]); }
  lone.sort((a, b) => a[0] - b[0]); const used = new Set(); z.lone = lone.filter((x, i) => i < 3 || x[0] < 0.8).slice(0, 5).map(([, n, v]) => { let a = H(n + '각') * 6.283; while (used.has(v.id + Math.floor(a / 1.6))) a += 1.6; used.add(v.id + Math.floor(a / 1.6)); return { n, by: v.id, x: +(v.x + Math.cos(a) * 0.8).toFixed(2), y: +(v.y + Math.sin(a) * 0.8).toFixed(2) }; });
}

// ---------- 도시 안의 동네 ----------
const GATE = [0, Math.PI, Math.PI / 2, -Math.PI / 2]; // 동문, 서문, 남문, 북문 밖
function wards(T, seed) {
  const l = [], H = s => hash(`${seed}|${T.id}|동네|${s}`), q = A.town(T.id).q, add = (k, n, at, a, o) => l.push(Object.assign({ id: `${T.id}:q${l.length}`, k, n, town: T.id, x: +(Math.cos(a) * at).toFixed(3), y: +(Math.sin(a) * at).toFixed(3) }, o)); let g = H('틀') * 6.283;
  for (const k of q) { const w = D.QUARTER_IN[k]; if (w) add(k, k, w[0], g += 2.4, { rank: w[1], sell: w[2], buy: w[3], live: w[4] }); }
  const W = D.SIZE[T.size].ward; for (const k in W) { const w = D.WARD[k], nm = w.names.map((n, i) => [k === '성문 밖' ? i : H(k + n), n, i]).sort((a, b) => a[0] - b[0]), f = k === '성문 밖' ? Math.floor(H('문') * 4) : 0; for (let i = 0; i < W[k]; i++) { const [, n, j] = nm[(i * (W[k] < 3 && k === '성문 밖' ? 2 : 1) + f) % nm.length]; add(k, n, w.at + (k === '성문 밖' ? 0 : (H(k + i + '멀') - 0.5) * 0.16), k === '성문 밖' ? GATE[j] : g += 2.4, { rank: w.rank, sell: w.sell, buy: w.buy, live: w.live }); } }
  for (let t = 0; t < 40; t++) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], d = dist(a, b) || 0.01, m = 0.4; if (d < m) { const u = (m - d) / 2 / d, dx = (b.x - a.x) * u, dy = (b.y - a.y) * u; if (a.k !== '성문 밖') { a.x -= dx; a.y -= dy; } if (b.k !== '성문 밖') { b.x += dx; b.y += dy; } } } // 겹친 동네를 밀어낸다
  const out = [], foe = new Set(), kin = new Set(), pair = []; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) pair.push([dist(l[i], l[j]), l[i], l[j]]); pair.sort((a, b) => a[0] - b[0]);
  for (const [d, a, b] of pair) if (d < 0.8 && !foe.has(a.id) && !foe.has(b.id) && a.rank < 3 && b.rank < 3 && H(`다툼|${a.id}|${b.id}`) < 0.5) { const f = [a, b].some(x => x.k === '뒷골목') && [a, b].some(x => ['시장거리', '객잔거리', '기루거리', '상가'].includes(x.k)) ? D.FEUD_WARD[2] : [a, b].some(x => ['강나루', '바다항구', '상단거리'].includes(x.k)) ? D.FEUD_WARD[1] : D.FEUD_WARD[a.rank === 0 || b.rank === 0 ? 3 : 0]; foe.add(a.id); foe.add(b.id); out.push({ k: 'feud', a: a.id, b: b.id, why: f[0], say: f[1] }); }
  const feud = (a, b) => out.some(e => e.k === 'feud' && (e.a === a.id && e.b === b.id || e.a === b.id && e.b === a.id)), rank = pair.map(x => [Math.abs(x[1].rank - x[2].rank) * 2 + x[0], x[1], x[2]]).sort((a, b) => a[0] - b[0]);
  for (const [, a, b] of rank) if (!kin.has(a.id) && !kin.has(b.id) && !feud(a, b)) { kin.add(a.id); kin.add(b.id); out.push({ k: 'kin', a: a.id, b: b.id }); }
  for (const v of l) if (!kin.has(v.id)) { const e = rank.find(x => (x[1] === v || x[2] === v) && !feud(x[1], x[2])); if (e) { kin.add(v.id); out.push({ k: 'kin', a: e[1].id, b: e[2].id }); } }
  for (const v of l) for (const g of v.buy) { const s = l.filter(u => u !== v && u.sell.includes(g)).sort((a, b) => dist(a, v) - dist(b, v))[0]; if (s) out.push({ k: 'give', a: s.id, b: v.id, good: g }); }
  T.ward = l; T.wline = out;
}

// ---------- 바깥에서 묻는 말 ----------
const st = P => P.v2.zone = P.v2.zone || {}; // v는 새 땅에서 시작한 생에만 있다
SE.get = (P, id) => { const s = P && P.v2 && P.v2.zone && P.v2.zone.home; if (s && s.vil) { const v = s.vil.find(x => x.id === id); if (v) return v; } const t = String(id).split(':'); return t[1] && t[1][0] === 'n' && place(t[0]) && A.map().at[t[0]] ? SE.town(P, t[0]).by[id] || null : null; };
// 새로 놓인 마을을 누가 쥐었나. 고을을 쥔 큰 세력이 몇을 쥐고, 몇은 가까운 작은 무리(무관, 방회, 산채)의 손에 있다. 나머지는 아무도 쥐지 않았다
SE.hold = function (P, v) {
  if (!v || v.old || !(P.v2 && P.v2.zone && P.v2.zone.v)) return null; const o = P.world && P.world.owner && P.world.owner[v.town], f = o && P.world.F[o], big = f && f.alive && !f.bang && LIFE.facDef(f.id) ? f : null, u = hash(`${seedOf(P)}|${v.id}|쥔쪽`), n = big ? { 정: 0.2, 사: 0.32, 마: 0.75 }[big.t] || 0.1 : 0;
  if (u < n) return { k: '문파', n: big.n, t: big.t, fid: big.id }; if (u > n + (big && big.t === '마' ? 0.05 : 0.34)) return null;
  const l = A.seed(P).small.filter(x => x.at === v.town && x.kind !== '의방' && x.kind !== '전장').map(x => { const q = x.vil && A.map().vil[x.vil] || place(x.at); return [dist(q, v), x]; }).sort((a, b) => a[0] - b[0])[0]; return l ? { k: l[1].kind, n: l[1].n, t: G.LOCAL_KINDS[l[1].kind].t || '중', small: true, camp: l[1].camp || undefined } : null;
};
SE.lairs = (P, at) => P.v2 && P.v2.zone && P.v2.zone.v ? A.seed(P).small.filter(x => x.camp && (!at || x.at === at)) : []; // 이 생에 무리가 웅크리는 곳 { kind, n, vil, camp, x, y }
Z.town = id => { const t = String(id).split(':')[0]; return t; };
const pack = (T, z) => ({ id: z.id, k: '마을', town: T.id, n: z.n, seat: z.seat, day: z.day, vil: z.vil.map(id => { const v = T.by[id]; return { id: v.id, n: v.n, town: v.town, r: v.r, work: v.work, temper: v.temper, x: v.x, y: v.y, size: v.size, b: v.b, ter: v.ter, attr: v.attr, good: v.good, zone: v.zone, old: v.old }; }), line: z.line, lone: z.lone });
const packW = (T, me) => { const l = T.ward.slice().sort((a, b) => dist(a, me) - dist(b, me)).slice(0, 7), ids = new Set(l.map(x => x.id)); return { id: `${me.id}`, k: '동네', town: T.id, n: me.n, seat: me.id, day: null, vil: l, line: T.wline.filter(e => ids.has(e.a) && ids.has(e.b)), lone: [] }; };
Z.of = (P, vid) => { const T = SE.town(P, Z.town(vid)), v = T.by[vid]; return v ? pack(T, T.zones.find(z => z.id === v.zone)) : null; };
// 내가 사는 동네의 자리: 마을에 살면 그 마을, 도시에 살면 형편에 맞는 동네, 산문이나 섬이면 가장 가까운 마을(그때는 stay가 거짓이다)
Z.me = function (P) {
  const at = P && P.place; if (!P || !P.v2 || !at || !A.map().at[at]) return null; const v = LIFE.VIL && LIFE.VIL.here(P); if (v && A.map().vil[v]) return { id: v, stay: true };
  const T = SE.town(P, at); if (T.ward && !(LIFE.gateIn && LIFE.gateIn(P))) { const lv = (P.house && P.house.lv) || 0, k = lv >= 4 ? '부촌' : lv >= 1 ? '서민 동네' : '빈촌', l = T.ward.filter(w => w.k === k); const w = l.length ? of(l, `${seedOf(P)}|${at}|사는데`) : T.ward.find(w => w.k === '서민 동네'); return { id: w.id, stay: true, ward: true }; }
  const p = place(at); return { id: T.vil.reduce((a, b) => dist(b, p) < dist(a, p) ? b : a).id, stay: false };
};
Z.home = function (P) { // 지금의 우리 동네. 한 번 정해지면 옮길 때까지 그대로다
  const m = Z.me(P); if (!m) return null; const s = st(P), k = m.ward ? 'w|' + P.place + '|' + ((P.house && P.house.lv) || 0) : m.id; if (s.home && s.key === k) return s.home;
  const T = SE.town(P, Z.town(m.id)), z = m.ward ? packW(T, T.ward.find(w => w.id === m.id)) : Z.of(P, m.id); if (!z) return null; z.me = m.id; z.stay = m.stay; s.key = k; s.home = z; return z;
};
Z.at = (z, id) => z && z.vil.find(v => v.id === id) || null;
Z.links = (z, id) => z.line.filter(e => e.a === id || e.b === id).map(e => Object.assign({ to: e.a === id ? e.b : e.a, out: e.a === id }, e)); // 그 마을에서 본 줄들. out은 give에서 내가 대 주는 쪽
// 다른 체계가 이 땅을 읽는 창 하나(2026-12-28). 소일(data/trifle/zone.js), 이름 붙이기(townyear.js), 조건(engine/events/situ.js)이 함께 쓴다. 줄이 없으면 그 칸은 null이다
//  { k 마을/동네, me, seat, others[], kin, foe, why, say, from·fromGood 대 주는 곳, to·toGood 대 받는 곳, attr[], good, ward, doc 의원 집이 붙은 마을, side·vs·lord·sect 쥔 편, mine 내 편, ma 가까운 마교 땅, city, wet }
Z.tell = function (P) {
  if (!P || !P.v2 || !P.world || !A.map().at[P.place]) return null; const z = Z.home(P); if (!z) return null; const v = Z.at(z, z.me), n = id => Z.at(z, id).n, lk = Z.links(z, z.me), one = f => lk.find(f) || null, live = z.stay;
  const kin = one(e => e.k === 'kin'), foe = one(e => e.k === 'feud'), from = one(e => e.k === 'give' && !e.out), to = one(e => e.k === 'give' && e.out), doc = z.lone.find(x => x.n === '의원 집'), s = A.side(P, P.place) || {}, f = P.member && LIFE.facDef(P.member.fid), sz = SE.size(P.place), S = s.fid && LIFE.facDef(s.fid);
  return { k: live ? z.k : '', me: v.n, seat: n(z.seat), others: z.vil.filter(x => x.id !== z.me).map(x => x.n), kin: kin && n(kin.to), foe: foe && n(foe.to), why: foe && foe.why, say: foe && foe.say || '', from: from && n(from.to), fromGood: from && from.good, to: to && n(to.to), toGood: to && to.good, attr: live && v.attr || [], good: v.good || null, ward: live && z.k === '동네' ? v.k : null, doc: doc ? n(doc.by) : null,
    side: s.n ? s.k : null, vs: s.vs || null, lord: s.n || null, sect: !!(S && ['sect', 'clan'].includes(S.lad)), mine: f ? f.t : null, ma: Z.nearMa(P), city: !!sz, wet: A.ter(P.place).some(x => ['강', '호수', '바다'].includes(x)) };
};
Z.nearMa = function (P, at = P.place) { // 가까운 마교 땅의 이름
  const p = place(at), w = P.world, far = (G.LAND_FIT || {}).NEAR || 34; let b = null; if (!p || !w || !w.owner) return null; for (const id in w.owner) { const o = w.owner[id], q = o && place(id); if (!q || id === at) continue; const d = dist(p, q); if (d < far && (!b || d < b[0])) { const f = w.F[o]; if (f && f.alive && f.t === '마') b = [d, q.n]; } } return b && b[1];
};
// 사는 곳을 떠나면 그 마을이 바뀌는 해에 새 동네를 적는다. 화면을 열지 않아도 저장에 남는다
Z.year = P => { try { Z.home(P); } catch (e) { if (G.console) G.console.warn('우리 동네', e); } };
})(typeof window !== 'undefined' ? window : globalThis);
