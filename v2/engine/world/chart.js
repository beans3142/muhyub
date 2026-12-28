// 밝혀 가는 지도(2026-12-28 사용자: 「미개척지역을 열어가는 것도 필요할 듯」, 「마교 바로 보이거나 지도 같은 거 없으면 다 보이는 것도 이상하니까」). 설계는 docs/design/world/neighborhood.md 「밝혀 가는 지도」
// 땅은 세 겹이다. 가 본 땅은 다 보이고, 이름만 들은 땅(LIFE.mapSight)은 안개에 덮여 큰 이름만 보이고, 그 바깥은 종이다
// 지도가 없으면 걸은 만큼만 걷힌다(2026-12-28 사용자: 「지도가 없다면 가지 않은 길은 전부 안개로」, 「산문만 넘었다고 다 보이면 안 될 것 같아서 최대한 조금씩」)
//  CHART.trod(P)       환히 아는 땅 [{ x, y, r }]. 사는 고을(오래 살수록 넓다), 가 본 고을, 걸은 길의 양옆, 산 지도
//  CHART.walk(P)       환히 아는 길 [[점, 점, …]]. 안개를 길 모양으로 걷는 데 쓴다
//  CHART.live(P, id)   그 고을에 산 햇수 · CHART.town(P, id) 그 고을 안을 아는 깊이(0 겉만, 1 들렀다, 2 이상 산 햇수대로)
//  CHART.near(P)       사는 마을에서 눈에 익은 몫(0~1). 갓 옮겨 오면 집 둘레뿐이고 열 해쯤이면 다 안다
//  CHART.wards(P, id)  성 안에서 가 본 동네의 이름표 · CHART.years(id) 그 성을 다 아는 데 걸리는 햇수
//  CHART.depth(P, f)   그 문파 안을 아는 깊이. 0 밖에서 본 모습, 1 손님, 2 갓 든 제자나 가까운 사람, 3·4 오른 제자, 5 장로와 수장
//  CHART.secret(P)     아직 자리를 모르는 숨은 세력(암시장, 밀림의 독문, 도적의 본채, 살수와 비밀 결사). 그 사람이 되거나, 그쪽 사람을 알거나, 그 땅에 두 해 넘게 살거나, 하오문에서 사야 안다
//  CHART.asks(P)       하오문에 물을 수 있는 것 [{ fid, cost }] · CHART.ask(P, fid)
//  CHART.open(P, id)   그 고을을 환히 아는가
//  CHART.hid(P)        숨은 자리(마교 본산). 가 보거나, 교도이거나, 그곳 사람과 정을 붙이거나, 큰 사건으로 드러나야 안다. 지도를 사도 나오지 않는다
//  CHART.sale(P)       이 고을에서 파는 지도 [{ r 지방, cost }] · CHART.buy(P, r)
// 남는 것은 P.v2.land의 been(산 곳과 들른 곳), way(지나온 길목), walk(걸은 길), live(산 햇수), maps(산 지도), told(하오문에서 산 숨은 세력)다
(function (G) {
'use strict';
const LIFE = G.LIFE, A = LIFE && LIFE.LAND; if (!A || !LIFE.mapData) return;
const C = LIFE.CHART = {}, place = id => (G.PLACES2 || {})[id], st = P => A.st(P), J = (w, j) => LIFE._in.J(w, j), HIDE = ['tianshan', 'shiwan'];
// 지방마다 지도에 적히지 않은 데를 두고 파는 사람이 하는 말
const SAY = {
  own: ['주인이 책 더미 밑에서 접힌 종이를 꺼냈다. 이 고장 길과 마을이 자세히 적혀 있었다.', '표사 하나가 품에서 손때 묻은 종이를 꺼냈다. 제가 걸어 본 길만 그렸다고 했다.'],
  far: ['주인이 먼 데 지도를 펼쳤다. 접힌 자리가 닳아 고개 이름 하나는 읽히지 않았다.', '상단 사람이 베껴 둔 지도를 내주었다. 나루마다 뱃삯이 작은 글씨로 적혀 있었다.'],
  hole: '다만 산줄기 하나가 비어 있었다. 까닭을 묻자 파는 사람이 목소리를 낮췄다. "거기 들어간 그림쟁이가 안 돌아왔소."',
};
C.hid = function (P) {
  const been = st(P).been || [], fired = (P.world && P.world.v2 && P.world.v2.firedSet) || {}, tie = LIFE.SPHERE ? LIFE.SPHERE.ties(P).map(t => t.at) : [];
  return HIDE.filter(id => place(id) && !(P.place === id || P.home === id || been.includes(id) || tie.includes(id) || P.member && P.member.fid === 'demon' || id === 'tianshan' && fired.tianshan_raid != null));
};
const wide = (id, k = 1) => { const p = place(id); return ({ 산: 20, 섬: 17, 성: 15, 관문: 13 }[p.t] || 12) * (HIDE.includes(id) ? 1.7 : 1) * k; };
// 산 햇수는 고을을 옮길 때 셈한다. 옛 저장에는 이사한 해가 없으면 태어난 해부터 센다
C.live = function (P, id) { const L = st(P), y0 = L.liveY != null ? L.liveY : P.place === P.home ? P.year - P.age : P.movedY || P.year; return ((L.live || {})[id] || 0) + (P.place === id ? Math.max(0, P.year - y0) : 0); };
C.town = function (P, id) { if (!(id === P.place || id === P.home || (st(P).been || []).includes(id))) return 0; return 1 + Math.min(6, Math.floor(Math.max(C.live(P, id), id === P.home ? Math.min(P.age, 6) : 0))); };
C.near = P => !P || !P.v2 ? 1 : Math.min(1, .2 + .075 * C.live(P, P.place) + .03 * Object.keys(P.loc && P.loc.seen || {}).length);
C.wards = (P, id) => id === P.place || id === P.home ? Object.keys(P.loc && P.loc.seen || {}).filter(k => k.startsWith('w:')).map(k => k.slice(2)) : [];
C.years = id => ({ '큰 도시': 16, 도시: 12 }[LIFE.SETTLE && LIFE.SETTLE.size(id)] || 8);
const near = (P, id) => ({ 산: HIDE.includes(id) ? 30 : 14, 섬: 11, 성: 7.5, 관문: 7 }[place(id).t] || 6) + Math.min(6, C.live(P, id) * .5);
const MEMO = {}, line = (a, b) => { if (a > b) [a, b] = [b, a]; const k = a + '|' + b; if (MEMO[k]) return MEMO[k]; const p = place(a), q = place(b), o = (A.hash(a + b) - .5) * .22, cx = (p.x + q.x) / 2 + (q.y - p.y) * o, cy = (p.y + q.y) / 2 - (q.x - p.x) * o, n = Math.max(2, Math.ceil(Math.hypot(p.x - q.x, p.y - q.y) / 2.4)), l = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; l.push([u * u * p.x + 2 * u * t * cx + t * t * q.x, u * u * p.y + 2 * u * t * cy + t * t * q.y]); } return MEMO[k] = l; }; // 지도에 그은 길과 같은 굽이(ui/worldmap.js roads)
const edges = function (P) {
  const L = st(P), T = A.map().at, s = new Set(L.walk || []), put = (a, b) => { if (T[a] && T[b] && T[a].road.includes(b)) s.add(a < b ? a + '|' + b : b + '|' + a); };
  const w = L.walk ? [] : L.way || []; for (let i = 1; i < w.length; i++) put(w[i - 1], w[i]); // 옛 저장은 지나온 길목만 있다
  const m = L.maps || [], no = C.hid(P); if (m.length) for (const a in T) if (m.includes(place(a).r) && !no.includes(a)) for (const b of T[a].road) if (m.includes(place(b).r) && !no.includes(b)) put(a, b); return [...s]; };
C.walk = P => P.v2 ? edges(P).map(k => line(...k.split('|'))) : [];
C.trod = function (P) {
  const me = place(P.place); if (!me || !P.v2) return null; const s = LIFE.mapSight(P), L = st(P), f = P.member && LIFE._in.facDef(P.member.fid), out = [{ x: me.x, y: me.y, r: P.age < 12 && s ? s[0].r : near(P, P.place) }], got = {};
  const add = (id, r) => { const p = place(id); if (!p || id === P.place && r <= out[0].r) return; const g = got[id]; if (g) { g.r = Math.max(g.r, r); return; } out.push(got[id] = { x: p.x, y: p.y, r }); };
  for (const id of L.been || []) if (place(id)) add(id, near(P, id)); if (place(P.home)) add(P.home, near(P, P.home)); if (f && place(f.at)) add(f.at, near(P, f.at)); if (P.force && place(P.force.home)) add(P.force.home, near(P, P.force.home));
  for (const id of L.way || []) if (place(id)) add(id, { 산: 7, 섬: 7, 성: 6 }[place(id).t] || 4.6); // 지나치며 본 고을은 겉만
  for (const f of L.told || []) { const d = LIFE.facDef(f); if (d && place(d.at)) add(d.at, 5); }
  if (L.maps && L.maps.length) { const no = C.hid(P); for (const id in G.PLACES2) if (id !== 'heidian' && !no.includes(id) && L.maps.includes(place(id).r)) add(id, wide(id)); } // 숨은 산은 지도에도 빈칸이다
  for (const l of C.walk(P)) for (const [x, y] of l) out.push({ x, y, r: 3.2, w: 1 }); return out;
};
// 문파의 안. 문을 한 번 넘었다고 다 보이지 않는다
const KIN = ['배우자', '정인', '혼약', '스승', '사부', '제자', '의형제', '벗', '아버지', '어머니', '자식', '형제자매'];
C.depth = function (P, f) {
  if (!P || !P.v2 || !f) return 5; if (P.force && P.force.fid === f.id) return 5; const L = st(P), IN = L.in || {}; let d = 0;
  if (P.member && P.member.fid === f.id && !['고용', '객경'].includes(P.member.kind)) d = Math.min(5, 2 + (P.member.rank || 0)); else if ((L.been || []).includes(f.at) || P.place === f.at || P.home === f.at) d = P.member && P.member.fid === f.id || (P.bonds || []).some(b => b.fid === f.id && !b.gone && (b.rels || []).some(r => KIN.includes(r))) ? 2 : 1;
  return Math.max(d, IN[f.id] || 0);
};
// 안에서 본 것은 나온 뒤에도 안다. 몸담은 해마다 적어 둔다
if (LIFE.E && LIFE.E.factionYear) { const y0 = LIFE.E.factionYear; LIFE.E.factionYear = function* (P) { const f = P.member && P.v2 && LIFE._in.facDef(P.member.fid); if (f) { const L = st(P), d = C.depth(P, f); if (d > ((L.in || {})[f.id] || 0)) (L.in = L.in || {})[f.id] = d; } return yield* y0.apply(this, arguments); }; }
// 숨은 세력. 이름과 자리는 알게 된 까닭이 있어야 지도에 선다
const COVERT = ['heidian', 'v2_wansha']; C.isSecret = f => !!f && (['assassin', 'shadow', 'bandit'].includes(f.lad) || COVERT.includes(f.id)); C.secret = P => !P || !P.v2 ? [] : (G.FACTIONS || []).filter(f => C.isSecret(f) && !(P.member && P.member.fid === f.id || (st(P).told || []).includes(f.id) || st(P).in && st(P).in[f.id] || C.live(P, f.at) >= (f.at === 'heidian' ? 0.1 : 2) || f.at === 'heidian' && (P.place === f.at || (st(P).been || []).includes(f.at)) || (P.bonds || []).some(b => b.fid === f.id && b.name && (b.rels || []).length))).map(f => f.id);
C.asks = function (P) {
  const me = place(P.place), on = id => LIFE._in.factionAlive(P, id); if (!P.v2 || !me || P.age < 16 || P.road || me.t !== '성' || !on('haomun')) return []; const no = C.secret(P);
  return (G.FACTIONS || []).filter(f => no.includes(f.id) && place(f.at) && on(f.id)).map(f => ({ fid: f.id, d: Math.hypot(place(f.at).x - me.x, place(f.at).y - me.y), cost: Math.round(18 * (f.prestige || 1) + Math.hypot(place(f.at).x - me.x, place(f.at).y - me.y) / 8) })).sort((a, b) => a.d - b.d).slice(0, 1);
};
C.ask = function (P, fid) {
  const x = C.asks(P).find(q => q.fid === fid), f = LIFE.facDef(fid); if (!x || (P.wealth || 0) < x.cost) return null; P.wealth -= x.cost; const L = st(P); (L.told = L.told || []).push(fid);
  const t = `객잔 뒷방에서 하오문 사람을 만났다. 돈을 세어 본 그가 물 묻은 손가락으로 탁자에 글자를 썼다가 지웠다. "${f.n} 말이오? ${place(f.at).say || place(f.at).n} 언저리요. 내가 말했다는 소리는 마시오."`; LIFE._in.say(P, t, 'act', P.month || 1); return t;
};
const inside = (l, x, y) => l.some(c => (c.x - x) ** 2 + (c.y - y) ** 2 <= c.r * c.r);
C.open = (P, id) => { const l = C.trod(P), p = place(id); return !l || !!p && inside(l, p.x, p.y) && (C.town(P, id) > 0 || (st(P).maps || []).includes(p.r)); };
// 지나온 길목도 눈에 익는다
const saw0 = A.saw; A.saw = function (P, id) { const from = P.place; if (P.v2 && place(id) && from !== id) { const L = st(P), y = C.live(P, from); (L.live = L.live || {})[from] = y; if (!L.walk) L.walk = edges({ ...P, v2: { ...P.v2, land: { ...L, maps: [] } } }); L.liveY = P.year; } saw0(P, id); if (!P.v2 || !LIFE.GO || !place(from) || !place(id) || from === id) return; const L = st(P), w = L.way = L.way || [], ids = LIFE.GO.path(from, id).ids; ids.forEach((k, i) => { if (!w.includes(k)) w.push(k); const e = i && (ids[i - 1] < k ? ids[i - 1] + '|' + k : k + '|' + ids[i - 1]); if (e && !L.walk.includes(e)) L.walk.push(e); }); };
// 지도. 책방이나 표국이 있을 만한 큰 고을에서 판다. 제 지방 것은 싸고 먼 데 것은 비싸다
C.sale = function (P) {
  const me = place(P.place); if (!P.v2 || !me || P.age < 10 || P.road || !['성', '관문'].includes(me.t)) return []; const near = {}; for (const id in G.PLACES2) { const p = place(id); if (id === 'heidian' || !p.r) continue; const d = Math.hypot(p.x - me.x, p.y - me.y); if (near[p.r] === undefined || d < near[p.r]) near[p.r] = d; }
  return Object.entries(near).filter(([r, d]) => (r === me.r || d < 78) && !(st(P).maps || []).includes(r)).sort((a, b) => (b[0] === me.r) - (a[0] === me.r) || a[1] - b[1]).slice(0, 5).map(([r, d]) => ({ r, own: r === me.r, cost: r === me.r ? 2 : Math.round(3 + d / 12) }));
};
C.buy = function (P, r) {
  const x = C.sale(P).find(q => q.r === r); if (!x || (P.wealth || 0) < x.cost) return null; P.wealth -= x.cost; const L = st(P); (L.maps = L.maps || []).push(r);
  const hole = C.hid(P).some(id => place(id).r === r), l = SAY[x.own ? 'own' : 'far'], t = `${l[Math.floor(A.hash(`${P.place}|${r}`) * l.length)]}${hole ? ' ' + SAY.hole : ''} 값을 치르고 ${r} 지도를 샀다.`; LIFE._in.say(P, t, 'act', P.month || 1); return t;
};
const data0 = LIFE.mapData; LIFE.mapData = function (P) {
  const M = data0.apply(this, arguments); if (!P || !P.v2) return M; M.trod = C.trod(P); M.walk = C.walk(P); M.hid = C.hid(P); if (M.sight && M.trod) M.sight = M.sight.concat(M.trod.slice(1)); M.sec = C.secret(P);
  // 숨은 세력은 이름도 땅도 다툼도 지도에 오르지 않는다
  if (M.sec.length) { const no = new Set(M.sec); if (no.has('heidian')) M.places = M.places.filter(p => p.id !== 'heidian'); for (const id of no) delete M.facs[id]; for (const p of M.places) if (no.has(p.own)) p.own = null; M.arcs = (M.arcs || []).filter(a => !no.has(a.a) && !no.has(a.b)); for (const s of M.sites || []) s.want = (s.want || []).filter(n => !M.sec.some(id => (LIFE.facDef(id) || {}).n === n)); }
  return M; };
const own0 = LIFE.mapOwnersAt; LIFE.mapOwnersAt = function (P, y) { const o = own0.apply(this, arguments); if (!o || !P.v2) return o; const no = new Set(C.secret(P)), r = {}; for (const id in o) if (!no.has(o[id])) r[id] = o[id]; return r; };
})(typeof window !== 'undefined' ? window : globalThis);
