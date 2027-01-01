// 접점(2026-12-25 사용자: 지역마다 사람을 심어 두고, 문명처럼 나와 상대의 영향력이 맞닿으면 자연스럽게 만난다).
// 세상 사람(V2_PEOPLE)은 이미 저마다의 고을에 산다. 여기서는 그들과 닿는 차례만 정한다.
//   1. 이름을 듣는다: 내 범위와 그 사람의 범위가 맞닿은 해. 한 해에 한 사람
//   2. 마주 앉는다: 한쪽이 다른 쪽 범위 안에 들어온 해. 세 해에 한 번쯤, 누가 높은지와 어느 편인지에 따라 대본이 다르다
//   3. 내 범위가 넓어지면 부탁하러, 인사하러, 견제하러 오는 사람이 생기고 피해 가는 사람도 생긴다(G.INFLUENCE_PLAY)
//   4. 내가 사는 고을을 두 세력이 다투거나 주인이 바뀌면 그 소식이 온다(R.contest)
// 산문에 묶인 제자에게는 아무도 오지 않는다. 산문 안에 사는 높은 사람은 손님방에서 손님을 맞는다.
//   인연이 된 뒤는 게임의 다른 길(인연·부름·찾아가기)이 이어받는다
// 주연은 저마다의 이야기(v2/engine/activities/leadev.js)가 있으므로 빼고, 거기에도 같은 범위를 쓴다(v2/engine/world/reach.js).
(function (G) {
'use strict';
const LIFE = G.LIFE, V2 = G.V2, LV = LIFE && LIFE.LEV, R = LIFE && LIFE.REACH, I = () => LIFE._in; if (!LV || !R || !G.CONTACT_PLAY) return;
const CT = LIFE.CONTACT = {};
const LEAD = new Set(Object.keys(G.LEAD_EV || {}).concat(['위소청', '당설', '도청하', '연비홍', '남궁린', '당소미']));
const st = P => { const T = P.v2.contact = P.v2.contact || { heard: {}, met: {}, used: {}, last: -99 }; T.after = T.after || []; if (T.inf == null) T.inf = -99; return T; };
const BY = {}, PEER = new Set(); for (const p of G.V2_PEOPLE || []) if (!BY[p.id]) BY[p.id] = p; for (const p of G.V2_PEERS || []) if (!BY[p.id]) { BY[p.id] = p; PEER.add(p.id); }
const alive = (P, p) => { const X = P.world.v2, q = X.people && X.people[p.id]; return p.born <= P.year && !(q && q.diedY != null) && (PEER.has(p.id) || !!q) && !(p.died && P.year >= p.died); };
const realmOf = (P, p) => (PEER.has(p.id) ? V2.peerRealm(p, P.year) : V2.realmAt(p, P.year)) || 0;
const side = p => { const f = p.fid && LIFE.facDef(p.fid); return !f ? '중' : f.t === '관' ? '중' : f.t; };
const war = P => { const f = P.world.v2.firedSet || {}, on = (a, b) => f[a] != null && f[b] == null; return on('war1', 'luoyang_truce') || on('night_out', 'fall_out') || on('sado_war', 'sado_truce'); };
const known = (P, id) => (P.bonds || []).some(b => b.v2id === id);
const myFid = P => P.member && !P.flags.ronin ? P.member.fid : null;
const words = (P, p) => { const f = p.fid && LIFE.facDef(p.fid), pl = G.PLACES2[R.seat(p.id, P.year, P)], ep = V2.epAt ? V2.epAt(p, P.year) : p.ep; return { who: p.name, ep: ep ? `${ep} ${p.name}` : p.name, org: f ? f.n : '떠돌이 무인', seat: String(V2.seatAt ? V2.seatAt(p, P.year, '고수') : p.seat || '고수').split(/[.,(]/)[0].trim().replace(f ? f.n + ' ' : '\u0000', ''), town: pl ? pl.n : '먼 고을', where: (G.PLACES2[P.place] || {}).n || '이 고을' }; };
CT.words = words;
const free = P => !(P.jail || P.captivity || P.closed || P.plan === '폐관' || P.hurt >= 2 || P.chain);
const gate = P => !!(LIFE.gateIn && LIFE.gateIn(P)), high = P => !!(P.member && (P.member.rank || 0) >= 4 || I().isHead && I().isHead(P));
// 그 세력에 이름을 부를 만한 사람을 알고 있나. 대본의 {pal}
const palOf = (P, fid, not) => fid && (P.bonds || []).filter(b => b.fid === fid && b.name && b.alive !== false && !b.captive && !b.missing && (b.bond || 0) >= 25 && (b.age || 20) >= 16 && b.v2id !== not).sort((a, b) => b.bond - a.bond)[0] || null;
// 내가 가진 것 가운데 대본이 길을 여는 데 쓰는 낱말(engine/events/means.js와 같은 값을 읽는다)
function mine(P) {
  const K = LIFE.MEANS || {}, c = { P, me: {}, cast: {}, label: {} }, out = [];
  if (K.doc && K.doc(c)) out.push('의술'); if ((P.wealth || 0) >= 100) out.push('넉넉'); if (K.light && K.light(c)) out.push('경공'); if (P.force || K.men && K.men(c)) out.push('거느림'); return out;
}
// 어느 자리에서 만나나. 원수진 편(정파와 마교)끼리는 이렇게 마주 앉지 않는다
CT.kindOf = function (P, p) {
  if (V2.isPlayer(P, p.id)) return null;
  const d = realmOf(P, p) - P.realm, s = side(p), f = P.member && LIFE.facDef(P.member.fid), g = p.fid && LIFE.facDef(p.fid);
  if (s === '마' || f && f.t === '마' || f && f.id === p.fid) return null;
  if (R.isTop(p, P.year) && d >= 0) return null; // 큰 세력의 수장은 객잔이나 골목에서 혼자 사람을 기다리지 않는다
  if (g && g.t === '관') return ['jinyiwei', 'dongchang', 'liushan'].includes(g.id) && P.year - p.born >= 25 && !(f && f.t === '관') ? 'office' : null;
  if (d >= 1) return !g ? 'hermit' : s === '사' ? (g.lad === 'bandit' ? 'bandit' : 'toll') : 'elder';
  if (d === 0) return Math.abs(P.year - p.born - P.age) <= 15 ? 'rival' : null;
  return P.age >= 25 && P.year - p.born <= P.age ? 'visit' : null;
};
// 이 사람과 지금 열 수 있는 대본. 집을 떠나 있는 사람은 그 까닭에 맞는 대본만 연다. 좁게 맞는 것이 먼저다
CT.playOf = function (P, p) {
  const T = st(P), k = CT.kindOf(P, p); if (!k || gate(P)) return null;
  const s = R.stay(P, p.id), c = !s && R.contest(P, P.place), tags = [], v = {};
  if (s) tags.push(s.k);
  if (c && myFid(P) !== c.a.id && myFid(P) !== c.b.id && (p.fid === c.a.id || p.fid === c.b.id)) { const o = p.fid === c.a.id ? c.b : c.a, pal = palOf(P, o.id, p.id); tags.push('다툼'); v.other = o.f.n; if (pal) { tags.push('아는사람'); v.pal = pal.name; } }
  const age = P.year - p.born, fits = e => (!e.who || e.who.includes(p.id)) && !(e.no || []).includes(p.id) && age >= (e.min || 0) && age <= (e.max || 999); // 말투와 처지가 그 사람과 맞는 대본만
  const l = Object.values(G.CONTACT_PLAY).filter(e => !T.used[e.id] && fits(e) && (e.k === k || e.k === '*') && (e.need || []).every(t => tags.includes(t)) && (!s || (e.need || []).includes(s.k) || s.k === '은거' && e.k === 'hermit' && !e.need));
  if (!l.length) return null; const n = Math.max(...l.map(e => (e.need || []).length)), m = l.filter(e => (e.need || []).length === n);
  return { e: m[(p.id.length + P.year) % m.length], tags, vars: v };
};
function pool(P) {
  const T = st(P), out = [];
  for (const id in BY) { const p = BY[id]; if (LEAD.has(id) || known(P, id) || T.met[id] || P.year - p.born < 17 || !alive(P, p)) continue;
    const a = R.seat(id, P.year, P); if (!a) continue; const d = R.dist(P.place, a), r = R.of(id, P.year), m = R.mine(P); if (d <= r + m) out.push({ id, p, d, r, m, in: d <= Math.max(r, m) }); }
  return out;
}
CT.pool = pool;
const say = (P, t, vars, mo) => I().say(P, LV.fill({ P, vars }, t), 'world', mo || 1 /* 해가 바뀔 때 듣는 말이다. 둘째 달로 적으면 뒤에 오는 첫 달 일보다 앞서 달이 거꾸로 갔다 */);
const busy = P => P.v2.queue.some(q => ['contact', 'side'].includes(q.k));
CT.year = function (P) {
  if (!P.alive || !P.world || !P.world.v2) return; const T = st(P);
  town(P, T); after(P, T);
  if (P.age < 14 || LIFE.boundWhy && LIFE.boundWhy(P)) return;
  rise(P, T);
  const l = pool(P), fresh = l.filter(x => T.heard[x.id] == null && side(x.p) !== '마').sort((a, b) => b.r - a.r || (a.id < b.id ? -1 : 1));
  if (fresh.length && (LIFE.DIR && LIFE.DIR.far ? LIFE.DIR.far(P, 0.2) : P.R() < 0.35)) { const x = fresh[0], w = words(P, x.p), s = R.stay(P, x.id), set = G.CONTACT_NEWS[side(x.p)] || G.CONTACT_NEWS.중; T.heard[x.id] = P.year;
    say(P, s && G.CONTACT_AWAY[s.k] || set[Math.floor(P.R() * set.length)], w); }
  if (P.realm < 2 || war(P) || !free(P) || busy(P)) return;
  if (P.age >= 18 && P.year - T.inf >= 4 && P.R() < 0.5) { const e = inflOf(P, T); if (e) { P.v2.queue.push({ k: 'contact', inf: e.id, y: P.year, mo: Math.min(12, Math.max(P.month || 1, 2) + Math.floor(P.R() * 8)) }); return; } }
  if (P.year - T.last < 3 || P.R() >= 0.5) return;
  const go = l.filter(x => x.in && CT.playOf(P, x.p)).sort((a, b) => (T.heard[b.id] != null) - (T.heard[a.id] != null) || (R.stay(P, b.id) != null) - (R.stay(P, a.id) != null) || a.d - b.d || (a.id < b.id ? -1 : 1))[0];
  if (go) P.v2.queue.push({ k: 'contact', id: go.id, y: P.year, mo: Math.min(12, Math.max(P.month || 1, 3) + Math.floor(P.R() * 7)) });
};
// 장면을 맺은 갈래에 뒷소식이 적혀 있으면 때가 되었을 때 한 줄이 온다
function later(P, T, e, out, vars, id) { const x = out && (G.CONTACT_AFTER[e.id] || {})[out]; if (x) T.after.push({ y: P.year + x[0], e: e.id, out, vars, id: id || null, at: P.place }); }
function after(P, T) {
  const k = T.after.findIndex(x => x.y <= P.year); if (k < 0) return; const x = T.after.splice(k, 1)[0], t = ((G.CONTACT_AFTER[x.e] || {})[x.out] || [])[1];
  if (!t || /\{who/.test(t) && x.id && !alive(P, BY[x.id]) || LIFE.boundWhy && LIFE.boundWhy(P) || /\{where/.test(t) && x.at !== P.place) return; // 떠나온 고을의 일은 들리지 않는다
  say(P, t, x.vars);
}
CT.scene = function* (P, q, mo) {
  const T = st(P); if (q.inf) return yield* influence(P, T, q, mo);
  const p = BY[q.id], x = p && alive(P, p) && free(P) && !known(P, q.id) && CT.playOf(P, p); if (!x || R.dist(P.place, R.seat(q.id, P.year, P)) > Math.max(R.of(q.id, P.year), R.mine(P))) return; // 그사이 내가 멀리 옮겼으면 만나지 못한다
  P.month = mo; T.used[x.e.id] = P.year; T.met[q.id] = P.year; T.last = P.year; const vars = Object.assign(words(P, p), x.vars);
  const n = PEER.has(p.id) ? V2.meetPeer(P, p, '아는 사람') : V2.meetV2(P, p, '아는 사람'); if (!n) return; n.bond = 0;
  later(P, T, x.e, yield* LV.script(P, x.e, { n, vars, tags: x.tags.concat(mine(P), T.heard[q.id] != null ? ['들음'] : []) }), vars, p.id);
};

// ---------- 내 영향력이 부르는 사람들 ----------
function inflTags(P) {
  const l = R.powers(P, P.place), c = R.contest(P, P.place), top = l[0], me = myFid(P), tags = mine(P), v = { where: (G.PLACES2[P.place] || {}).n || '이 고을', fa: top ? top.f.n : '', fb: c ? c.b.f.n : '' };
  if (c && c.a.id !== me && c.b.id !== me) tags.push('다툼');
  const mf = me && LIFE.facDef(me); if (top && top.id !== me && top.t !== '마' && !(mf && mf.t === '마') && (P.force || !mf || (G.PLACES2[P.place] && mf.at !== P.place))) tags.push('주인'); if (mf && !P.force) tags.push('매인몸');
  if (gate(P)) tags.push('산문'); const pal = top && palOf(P, top.id); if (pal) { tags.push('아는사람'); v.pal = pal.name; } return { tags, v, top };
}
function inflOf(P, T) {
  const x = inflTags(P), m = R.mine(P); if (x.tags.includes('산문') && !high(P)) return null;
  const l = G.INFLUENCE_PLAY.filter(e => !T.used[e.id] && m >= e.min && (e.need || []).every(t => x.tags.includes(t)) && !(e.not || []).some(t => x.tags.includes(t)));
  return l.length ? l[Math.floor(P.R() * l.length)] : null;
}
CT.inflOf = P => inflOf(P, st(P));
function* influence(P, T, q, mo) {
  const e = G.INFLUENCE_PLAY.find(x => x.id === q.inf), x = inflTags(P); if (!e || T.used[e.id] || !free(P) || LIFE.boundWhy && LIFE.boundWhy(P)) return;
  if (!(e.need || []).every(t => x.tags.includes(t)) || (e.not || []).some(t => x.tags.includes(t)) || x.tags.includes('산문') && !high(P)) return;
  P.month = mo; T.used[e.id] = P.year; T.inf = P.year; let n = null; const d = e.cast;
  if (d) { const f = d.fid === 'fa' && x.top ? x.top.f : null; // 세력의 사람은 그 자리가 경지를 정한다. 내 경지를 보지 않는다
    n = I().makeNpc(P, d.role, [0, 0], Object.assign({ name: d.name, sex: d.sex, age: d.age, martial: d.realm !== 0 }, f ? { fac: f } : {})); Object.assign(n, { name: d.name, title: d.title || null, face: d.face || null }, d.realm != null ? { realm: d.realm, martial: d.realm > 0 } : {}, f ? { org: f.n, fid: f.id } : {}); }
  const out = yield* LV.script(P, e, { n, vars: x.v, tags: x.tags }); if (n && P.alive && n.alive !== false && (n.bond || 0) >= 10 && !(P.bonds || []).includes(n)) { const b = n.bond; I().meet(P, n, '아는 사람'); n.bond = b; }
  if (P.alive) later(P, T, e, out, x.v);
}
// 둘레가 넓어진 해의 한 줄. 산문 안에 있는 동안은 미룬다
function rise(P, T) {
  if (gate(P)) return; const m = R.mine(P), k = G.CONTACT_RISE.filter(x => m >= x[0]).length; if (k <= (T.rise || 0)) return;
  T.rise = k; say(P, G.CONTACT_RISE[k - 1][(P.infamy || 0) > (P.fame || 0) ? 2 : 1], { where: (G.PLACES2[P.place] || {}).n || '이 고을' });
}
// 내가 사는 고을을 누가 쥐었나. 달라졌을 때만 말하고, 네 해 안에 다시 말하지 않는다
function town(P, T) {
  const l = R.powers(P, P.place), c = R.contest(P, P.place), top = l[0], now = { at: P.place, top: top ? top.id : null, foe: c ? [c.a.id, c.b.id].sort().join('|') : null }, was = T.town;
  if (!was || was.at !== now.at || P.age < 10) { T.town = Object.assign({ y: P.year }, now); return; }
  if (was.top === now.top && was.foe === now.foe || P.year - was.y < 4) return;
  const old = was.top && l.find(x => x.id === was.top), swap = was.top && now.top && was.top !== now.top; if (swap && old && top.pull < old.pull * 1.08) return; // 엎치락뒤치락하는 동안은 아직 바뀐 것이 아니다
  const k = swap ? '바뀜' : c ? '다툼' : was.foe ? '가라앉음' : null; T.town = Object.assign({ y: P.year }, now); if (!k) return;
  const set = G.CONTACT_TOWN[k], F = id => (LIFE.facDef(id) || (P.world.F[id] || {}).def || {}).n; say(P, set[Math.floor(P.R() * set.length)], { where: (G.PLACES2[P.place] || {}).n || '이 고을', fa: top ? F(top.id) : '', fb: c ? c.b.f.n : '', old: swap ? F(was.top) : '' });
}
// 지도에 얹는 범위: 나, 그리고 이름을 들었거나 아는 사람 가운데 범위가 넓은 이들
CT.map = function (P) {
  if (!P.v2 || !P.world || !P.world.v2 || P.age < 12) return []; const T = st(P), me = G.PLACES2[P.place], out = me ? [{ me: true, n: '나', x: me.x, y: me.y, r: R.mine(P) }] : [];
  const l = []; const add = (id, name) => { const at = G.PLACES2[R.seat(id, P.year, P)]; if (at && at !== me && !l.some(x => x.at === at.n && x.r >= R.of(id, P.year)) && R.dist(P.place, R.seat(id, P.year, P)) <= R.of(id, P.year) + R.mine(P) + 40) l.push({ n: name, x: at.x, y: at.y, r: R.of(id, P.year), at: at.n }); };
  for (const b of P.bonds || []) if (b.v2id && b.alive !== false) add(b.v2id, b.name);
  return out.concat(l.sort((a, b) => b.r - a.r).filter((x, k, a) => a.findIndex(y => y.at === x.at) === k).slice(0, 5)); // 한 고을에 한 사람만
};
})(typeof window !== 'undefined' ? window : globalThis);
