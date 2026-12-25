// 접점(2026-12-25 사용자: 지역마다 사람을 심어 두고, 문명처럼 나와 상대의 영향력이 맞닿으면 자연스럽게 만난다).
// 세상 사람(V2_PEOPLE)은 이미 저마다의 고을에 산다. 여기서는 그들과 닿는 차례만 정한다.
//   1. 이름을 듣는다: 내 범위와 그 사람의 범위가 맞닿은 해. 한 해에 한 사람
//   2. 마주 앉는다: 한쪽이 다른 쪽 범위 안에 들어온 해. 세 해에 한 번쯤, 누가 높은지와 어느 편인지에 따라 대본이 다르다
//   3. 인연이 된 뒤는 게임의 다른 길(인연·부름·찾아가기)이 이어받는다
// 주연은 저마다의 이야기(v2/engine/leadev.js)가 있으므로 빼고, 거기에도 같은 범위를 쓴다(v2/engine/reach.js).
(function (G) {
'use strict';
const LIFE = G.LIFE, V2 = G.V2, LV = LIFE && LIFE.LEV, R = LIFE && LIFE.REACH, I = () => LIFE._in; if (!LV || !R || !G.CONTACT_PLAY) return;
const CT = LIFE.CONTACT = {};
const LEAD = new Set(Object.keys(G.LEAD_EV || {}).concat(['위소청', '당설', '도청하', '연비홍', '남궁린', '당소미']));
const st = P => P.v2.contact = P.v2.contact || { heard: {}, met: {}, used: {}, last: -99 };
const BY = {}; for (const p of G.V2_PEOPLE || []) if (!BY[p.id]) BY[p.id] = p;
const alive = (P, p) => { const X = P.world.v2, q = X.people && X.people[p.id]; return !!q && q.diedY == null && P.year < p.died; };
const side = p => { const f = p.fid && LIFE.facDef(p.fid); return !f ? '중' : f.t === '관' ? '중' : f.t; };
const war = P => { const f = P.world.v2.firedSet || {}, on = (a, b) => f[a] != null && f[b] == null; return on('war1', 'luoyang_truce') || on('war2', 'beimang_truce') || on('sado_war', 'sado_truce'); };
const known = (P, id) => (P.bonds || []).some(b => b.v2id === id);
const words = (P, p) => { const f = p.fid && LIFE.facDef(p.fid), pl = G.PLACES2[R.seat(p.id, P.year)], ep = V2.epAt ? V2.epAt(p, P.year) : p.ep; return { who: p.name, ep: ep ? `${ep} ${p.name}` : p.name, org: f ? f.n : '떠돌이 무인', seat: String(V2.seatAt ? V2.seatAt(p, P.year, '고수') : p.seat || '고수').split(/[.,(]/)[0].trim(), town: pl ? pl.n : '먼 고을', where: (G.PLACES2[P.place] || {}).n || '이 고을' }; };
CT.words = words;
const free = P => !(P.jail || P.captivity || P.closed || P.plan === '폐관' || P.hurt >= 2 || P.chain);
// 어느 대본인가. 원수진 편(정파와 마교)끼리는 이렇게 마주 앉지 않는다
CT.kindOf = function (P, p) {
  const d = V2.realmAt(p, P.year) - P.realm, s = side(p), f = P.member && LIFE.facDef(P.member.fid);
  if (s === '마' || f && f.t === '마' || f && f.id === p.fid) return null;
  if (d >= 1) { const g = p.fid && LIFE.facDef(p.fid), top = /장문|방장|가주|교주|궁주|맹주|총표파자|련주/.test(String(V2.seatAt(p, P.year, '')).split(/[.,(]/)[0]);
    if (!g) return 'hermit'; if (top) return null; // 큰 문파의 수장은 객잔이나 골목에서 혼자 사람을 기다리지 않는다
    return s === '사' ? (g.lad === 'bandit' ? null : 'toll') : 'elder'; }
  if (d === 0) return Math.abs(P.year - p.born - P.age) <= 15 ? 'rival' : null;
  return P.age >= 25 && P.year - p.born <= P.age ? 'visit' : null;
};
function pool(P) {
  const T = st(P), out = [];
  for (const id in BY) { const p = BY[id]; if (LEAD.has(id) || known(P, id) || T.met[id] || P.year - p.born < 17 || !alive(P, p)) continue;
    const a = R.seat(id, P.year), d = R.dist(P.place, a), r = R.of(id, P.year), m = R.mine(P); if (d <= r + m) out.push({ id, p, d, r, m, in: d <= Math.max(r, m) }); }
  return out;
}
CT.pool = pool;
CT.year = function (P) {
  if (!P.alive || P.age < 14 || !P.world || !P.world.v2 || LIFE.boundWhy && LIFE.boundWhy(P)) return;
  const T = st(P), l = pool(P); if (!l.length) return;
  const fresh = l.filter(x => T.heard[x.id] == null && side(x.p) !== '마').sort((a, b) => b.r - a.r || (a.id < b.id ? -1 : 1));
  if (fresh.length && P.R() < 0.35) { const x = fresh[0], w = words(P, x.p), set = G.CONTACT_NEWS[side(x.p)] || G.CONTACT_NEWS.중; T.heard[x.id] = P.year;
    I().say(P, LV.fill({ P, vars: w }, set[Math.floor(P.R() * set.length)]), 'world', Math.max(2, P.month || 2)); }
  if (P.realm < 2 || war(P) || P.year - T.last < 3 || !free(P) || P.v2.queue.some(q => ['contact', 'side'].includes(q.k)) || P.R() >= 0.5) return;
  const go = l.filter(x => { const k = x.in && CT.kindOf(P, x.p); return k && !T.used[k]; }).sort((a, b) => (T.heard[b.id] != null) - (T.heard[a.id] != null) || a.d - b.d || (a.id < b.id ? -1 : 1))[0];
  if (go) P.v2.queue.push({ k: 'contact', id: go.id, y: P.year, mo: Math.min(12, Math.max(P.month || 1, 3) + Math.floor(P.R() * 7)) });
};
CT.scene = function* (P, q, mo) {
  const p = BY[q.id], T = st(P), k = p && alive(P, p) && free(P) && !known(P, q.id) && CT.kindOf(P, p); if (!k || T.used[k]) return;
  P.month = mo; T.used[k] = P.year; T.met[q.id] = P.year; T.last = P.year;
  const n = V2.meetV2(P, p, '아는 사람'); n.bond = 0;
  yield* LV.script(P, G.CONTACT_PLAY[k], { n, vars: words(P, p), tags: T.heard[q.id] != null ? ['들음'] : [] });
};
// 지도에 얹는 범위: 나, 그리고 이름을 들었거나 아는 사람 가운데 범위가 넓은 이들
CT.map = function (P) {
  if (!P.v2 || !P.world || !P.world.v2 || P.age < 12) return []; const T = st(P), me = G.PLACES2[P.place], out = me ? [{ me: true, n: '나', x: me.x, y: me.y, r: R.mine(P) }] : [];
  const l = []; const add = (id, name) => { const at = G.PLACES2[R.seat(id, P.year)]; if (at && at !== me && !l.some(x => x.at === at.n && x.r >= R.of(id, P.year)) && R.dist(P.place, R.seat(id, P.year)) <= R.of(id, P.year) + R.mine(P) + 40) l.push({ n: name, x: at.x, y: at.y, r: R.of(id, P.year), at: at.n }); };
  for (const b of P.bonds || []) if (b.v2id && b.alive !== false) add(b.v2id, b.name);
  for (const id in T.heard) if (BY[id] && alive(P, BY[id]) && !known(P, id)) add(id, BY[id].name);
  return out.concat(l.sort((a, b) => b.r - a.r).filter((x, k, a) => a.findIndex(y => y.at === x.at) === k).slice(0, 5)); // 한 고을에 한 사람만
};
})(typeof window !== 'undefined' ? window : globalThis);
