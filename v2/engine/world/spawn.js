// 이름 없는 마을에서 태어나기(2026-12-27 사용자: 지역 시스템에 따른 마을 단위 무작위 스폰). 자료 v2/data/spawn.js, 설계 docs/design/story/life-paths.md 4절.
//  SPAWN.pick(seed, wish)  씨앗이 마을과 집을 정한다 → 시작점과 같은 꼴 { n, side, title, origin, home, kid, vil, work, d }. P.v2.sp에 남는다
//  V2.startOf(P)           이 생의 시작점. 열두 곳은 W.STARTS에서, 마을은 P.v2.sp에서 읽는다
//  SPAWN.cross(P, mo)      열넷 무렵 앞길을 정하는 날(v2.js 큐 'spawn_cross')
(function (G) {
'use strict';
const LIFE = G.LIFE, A = LIFE && LIFE.LAND, S = G.SPAWN, V2 = G.V2; if (!A || !S || !V2) return;
const N = LIFE.SPAWN = {}, I = () => LIFE._in, J = (a, b) => I().J(a, b), hash = A.hash, place = id => G.PLACES2[id];
const by = (l, u, w) => { const s = l.reduce((a, x) => a + w(x), 0); let r = u * s; for (const x of l) if ((r -= w(x)) < 0) return x; return l[l.length - 1]; };
const orig = (id, r) => G.ORIGINS.find(o => o.id === `${id}_${r}`) || G.ORIGINS.find(o => o.id === id);
// 말끝 조사를 붙여 채운다: {t:으로}
const fill = (t, o) => t.replace(/\{(\w)(?::([가-힣]+))?\}/g, (_, k, j) => j ? LIFE._in.J(o[k], j) : o[k]);
N.pick = function (seed, wish) {
  const h = k => hash(`${seed}|태어날 ${k}`), M = A.map(), r = wish && S.REGION[wish] ? wish : by(Object.keys(S.REGION), h('땅'), k => S.REGION[k]);
  const T = Object.keys(M.at).filter(id => place(id).r === r && place(id).v > 0 && ['성', '진', '관문', '산', '물', '섬'].includes(place(id).t) && M.at[id].vil.length), town = T[Math.floor(h('고을') * T.length)], l = M.at[town].vil, vil = l[Math.floor(h('마을') * l.length)], v = M.vil[vil];
  const pool = h('드문 집') < 0.22 ? S.RARE : S.HOUSE[v.work] || S.HOUSE.논밭, row = by(pool.filter(x => orig(x[0], r)), h('집'), x => x[1]), o = orig(row[0], r), p = place(town);
  const lines = S.HOME[v.work] || S.HOME.논밭, house = o.n.replace(new RegExp('^' + r + ' '), '');
  return { n: '마을', side: null, title: `${p.r === p.n ? p.n : `${p.r} ${p.n}`} ${v.n}`, origin: o.id, home: town, fid: null, kid: v.n, vil, work: v.work, r, house, d: fill(lines[Math.floor(h('말') * lines.length)], { v: `${p.n} ${v.n}`, t: p.n, h: house }) };
};
V2.startOf = P => (P && P.v2 && (P.v2.sp || V2.STARTS[P.v2.start])) || {};
N.is = P => !!(P.v2 && P.v2.sp);

// 앞길을 정하는 날. 마을과 자질과 유품에 맞는 길이 앞에 오고, 집에 남는 길은 늘 있다
const cityOf = P => { const p = place(P.place); return p && p.t === '성' ? P.place : Object.keys(A.map().at).filter(k => place(k).t === '성').sort((a, b) => LIFE.REACH.dist(a, P.place) - LIFE.REACH.dist(b, P.place))[0]; };
N.sects = P => { const F = (P.world && P.world.F) || {}; return G.FACTIONS.filter(f => f.lad === 'sect' && f.at && place(f.at) && f.t !== '마' && (!F[f.id] || (F[f.id].alive !== false && F[f.id].state !== '멸문')) && F[f.id] && LIFE.REACH.dist(f.at, P.place) <= 45 && !(f.sex && f.sex !== P.sex)).sort((a, b) => LIFE.REACH.dist(a.at, P.place) - LIFE.REACH.dist(b.at, P.place)).slice(0, 3); };
N.ways = function (P) {
  const sp = P.v2.sp || {}, rel = (P.relics || []).map(i => LIFE.PAST && LIFE.PAST.relic(i)).filter(Boolean).map(x => x.call), sc = w => { if (!w) return 0; let n = hash(`${P.seed}|${w.k}`) * 1.2; const x = w.w || {}; for (const k of ['근골', '오성', '심성', '기연', '풍모']) if (x[k]) n += (P.apt[k] - x[k]) / 25; if (x.work && x.work.includes(sp.work)) n += 1.6; if (x.call && x.call.some(c => rel.includes(c))) n += 5; if (w.c && w.c === P.flags.homeCareer) n -= 3; return n; };
  const sect = N.sects(P), pickS = sect.length ? sect[Math.floor(hash(`${P.seed}|산문`) * sect.length)] : null, stay = S.WAYS[0], l = S.WAYS.slice(1).filter(w => (w.k !== 'sect' || pickS) && !(w.c === 'scholar' && LIFE.TF && LIFE.TF.banned(P, '학자')) && (!w.c || w.c !== P.flags.homeCareer)).map(w => [sc(w), w]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  const top = l.filter(w => w.k !== 'sect').slice(0, 4), out = [stay, ...top]; if (pickS) out.push(S.WAYS.find(w => w.k === 'sect')); const n9 = LIFE.POOL ? LIFE.POOL.MAX : 6; if (out.length > n9) out.splice(n9 - (pickS ? 1 : 0), out.length - n9); /* 나다운 차례로 섰으니 뒤에서 덜되 산문 길은 남긴다. v4는 넷이다 */ return { l: out, sect: pickS };
};
N.cross = function* (P, mo) {
  const i = I(), sp = P.v2.sp; P.v2.crossed = P.year; if (!sp || P.member || P.career || P.jail || P.captivity || P.flags.leftHome) return;
  const W = N.ways(P), city = cityOf(P), cn = place(city).n, f = W.sect, open = S.CROSS[sp.work] || S.CROSS[''], word = t => t.replace(/\{f\}/g, f ? f.n : '').replace(/\{t\}/g, cn);
  const o = W.l.map(w => [word(w.t), word(w.h), { k: w.k === 'stay' ? '지키기' : '나서기' }]);
  const n = LIFE.AUTO.delegated(P) ? (P.R() < 0.45 ? 0 : Math.floor(P.R() * o.length)) : yield { ask: '앞길을 정하는 날', text: open, month: mo, major: true, noVar: true, pool: LIFE.POOL ? LIFE.POOL.MAX : 6, options: o };
  const w = W.l[n] || W.l[0]; if (!P.auto) i.say(P, `▸ ${word(w.t)}`, 'pick', mo); P.v2.way = w.k;
  if (w.k === 'stay') { i.say(P, w.say, 'path', mo); const c = P.flags.homeCareer; if (c) { P.skill[c] = Math.min(1000, (P.skill[c] || 0) + 25); } for (const b of i.familyOf(P)) if (b.alive !== false) b.bond = Math.min(100, (b.bond || 0) + 4); return; }
  if (w.k === 'sect') { if (LIFE.VIL) yield* LIFE.VIL.leave(P, '입문', f.n); if (!P.alive) return; const ok = i.check(P, P.apt.근골 >= P.apt.오성 ? '체력' : '이해', 46, 0, '입문 시험').ok; if (ok) { i.join(P, f.id, '입문 시험을 치르고 '); return; }
    i.say(P, `${J(f.n, '은는')} 나를 돌려보냈다. 시험을 보던 사람은 몸이 아니라 숨이 모자란다고 했다. 돌아오는 길에 ${J(cn, '으로')} 가는 짐꾼 무리에 끼었고, 거기서 며칠 품을 팔아 노자를 갚고 집으로 왔다.`, 'path', mo); P.v2.sectNo = f.id; P.st.의지 = (P.st.의지 || 0) + 2; if (LIFE.VIL && P.v2.vil) { P.v2.vil.at = P.v2.vil.at || P.v2.vil.born; P.v2.vil.left = null; } return; }
  if (LIFE.VIL && city !== P.place) yield* LIFE.VIL.leave(P, '생업', cn); if (!P.alive) return;
  if (city !== P.place) i.moveTo(P, city);
  if (w.fac) i.join(P, w.fac, '짐꾼으로 ', 0, null, '고용'); else i.setCareer(P, w.c, `${cn}에서 `);
  i.say(P, word(w.say), 'path', mo); if (w.c) P.skill[w.c] = Math.max(P.skill[w.c] || 0, 30);
};
// 해마다: 열셋에서 열다섯 사이에 한 번
N.year = P => { if (!N.is(P) || P.v2.crossed || P.age < 13 || P.age > 16 || P.member || P.career || P.v2.queue.some(q => q.k === 'spawn_cross')) return; if (P.age < 15 && hash(`${P.seed}|앞길 ${P.age}`) > 0.45) return; P.v2.queue.push({ k: 'spawn_cross', y: P.year, mo: { 논밭: 10, 산촌: 11, 약초: 9 }[P.v2.sp.work] || 5 }); };
})(typeof window !== 'undefined' ? window : globalThis);
