// 밝혀 가는 지도(2026-12-28 사용자: 「미개척지역을 열어가는 것도 필요할 듯」, 「마교 바로 보이거나 지도 같은 거 없으면 다 보이는 것도 이상하니까」). 설계는 docs/design/world/neighborhood.md 「밝혀 가는 지도」
// 땅은 세 겹이다. 가 본 땅은 다 보이고, 이름만 들은 땅(LIFE.mapSight)은 안개에 덮여 큰 이름만 보이고, 그 바깥은 종이다
//  CHART.trod(P)       환히 아는 땅 [{ x, y, r }]. 지금 사는 둘레, 가 본 고을, 지나온 길목, 사문, 산 지도
//  CHART.open(P, id)   그 고을을 환히 아는가
//  CHART.hid(P)        숨은 자리(마교 본산). 가 보거나, 교도이거나, 그곳 사람과 정을 붙이거나, 큰 사건으로 드러나야 안다. 지도를 사도 나오지 않는다
//  CHART.sale(P)       이 고을에서 파는 지도 [{ r 지방, cost }] · CHART.buy(P, r)
// 남는 것은 P.v2.land의 been(산 곳과 들른 곳), way(지나온 길목), maps(산 지도)다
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
C.trod = function (P) {
  const me = place(P.place); if (!me || !P.v2) return null; const s = LIFE.mapSight(P), lv = LIFE.rangeLevel ? LIFE.rangeLevel(P) : 0, out = [{ x: me.x, y: me.y, r: P.age < 12 && s ? s[0].r : Math.max(wide(P.place), [24, 30, 36, 42][Math.min(3, lv)]) }], got = new Set([P.place]);
  const add = (id, k) => { const p = place(id); if (!p || got.has(id)) return; got.add(id); out.push({ x: p.x, y: p.y, r: wide(id, k) }); }, L = st(P), f = P.member && LIFE._in.facDef(P.member.fid);
  for (const id of L.been || []) add(id, 1); add(P.home, 1); add(f && f.at, 1); add(P.force && P.force.home, 1); if (LIFE.SPHERE) for (const t of LIFE.SPHERE.ties(P)) add(t.at, .8);
  for (const id of L.way || []) add(id, .75);
  if (L.maps && L.maps.length) { const no = C.hid(P); for (const id in G.PLACES2) if (id !== 'heidian' && !no.includes(id) && L.maps.includes(place(id).r)) add(id, 1); } // 숨은 산은 지도에도 빈칸이다
  return out;
};
const inside = (l, x, y) => l.some(c => (c.x - x) ** 2 + (c.y - y) ** 2 <= c.r * c.r);
C.open = (P, id) => { const l = C.trod(P), p = place(id); return !l || !!p && inside(l, p.x, p.y); };
// 지나온 길목도 눈에 익는다
const saw0 = A.saw; A.saw = function (P, id) { const from = P.place; saw0(P, id); if (!P.v2 || !LIFE.GO || !place(from) || !place(id) || from === id) return; const w = st(P).way = st(P).way || []; for (const k of LIFE.GO.path(from, id).ids) if (!w.includes(k)) w.push(k); };
// 지도. 책방이나 표국이 있을 만한 큰 고을에서 판다. 제 지방 것은 싸고 먼 데 것은 비싸다
C.sale = function (P) {
  const me = place(P.place); if (!P.v2 || !me || P.age < 10 || P.road || !['성', '관문'].includes(me.t)) return []; const near = {}; for (const id in G.PLACES2) { const p = place(id); if (id === 'heidian' || !p.r) continue; const d = Math.hypot(p.x - me.x, p.y - me.y); if (near[p.r] === undefined || d < near[p.r]) near[p.r] = d; }
  return Object.entries(near).filter(([r, d]) => (r === me.r || d < 78) && !(st(P).maps || []).includes(r)).sort((a, b) => (b[0] === me.r) - (a[0] === me.r) || a[1] - b[1]).slice(0, 5).map(([r, d]) => ({ r, own: r === me.r, cost: r === me.r ? 2 : Math.round(3 + d / 12) }));
};
C.buy = function (P, r) {
  const x = C.sale(P).find(q => q.r === r); if (!x || (P.wealth || 0) < x.cost) return null; P.wealth -= x.cost; const L = st(P); (L.maps = L.maps || []).push(r);
  const hole = C.hid(P).some(id => place(id).r === r), l = SAY[x.own ? 'own' : 'far'], t = `${l[Math.floor(A.hash(`${P.place}|${r}`) * l.length)]}${hole ? ' ' + SAY.hole : ''} 값을 치르고 ${r} 지도를 샀다.`; LIFE._in.say(P, t, 'act', P.month || 1); return t;
};
const data0 = LIFE.mapData; LIFE.mapData = function (P) { const M = data0.apply(this, arguments); if (P && P.v2) { M.trod = C.trod(P); M.hid = C.hid(P); const own = st(P).maps || []; if (M.sight && own.length) M.sight = M.sight.concat(Object.entries(G.PLACES2).filter(([id, p]) => id !== 'heidian' && !M.hid.includes(id) && own.includes(p.r)).map(([id, p]) => ({ x: p.x, y: p.y, r: wide(id) }))); } return M; };
})(typeof window !== 'undefined' ? window : globalThis);
