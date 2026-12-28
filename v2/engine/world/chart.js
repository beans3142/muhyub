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
// 옛 저장 고치기. 태어날 때 임시로 놓였던 고을과 거기서 집까지의 길이 「가 본 데」로 적혀 있었다. 한 번만 걷어 낸다
const mend = P => {
  const L = st(P); if (L.fix || !P.v2) return L; L.fix = 1; const b = L.been || [], n = b.indexOf(P.birthHome); if (n < 1 || !LIFE.GO) return L;
  const ways = new Set(), eds = new Set(); for (let i = 0; i < n; i++) { const ids = LIFE.GO.path(b[i], b[i + 1]).ids; ids.forEach((k, j) => { ways.add(k); if (j) eds.add(ids[j - 1] < k ? ids[j - 1] + '|' + k : k + '|' + ids[j - 1]); }); }
  L.been = b.filter((k, i) => i >= n || (L.live || {})[k] > 0); if (L.way) L.way = L.way.filter(k => !ways.has(k) || L.been.includes(k)); if (L.walk) L.walk = L.walk.filter(e => !eds.has(e)); return L;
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
  const L = mend(P), T = A.map().at, s = new Set(L.walk || []), put = (a, b) => { if (T[a] && T[b] && T[a].road.includes(b)) s.add(a < b ? a + '|' + b : b + '|' + a); };
  const w = L.walk ? [] : L.way || []; for (let i = 1; i < w.length; i++) put(w[i - 1], w[i]); // 옛 저장은 지나온 길목만 있다
  const m = L.maps || [], no = C.hid(P); if (m.length) for (const a in T) if (m.includes(place(a).r) && !no.includes(a)) for (const b of T[a].road) if (m.includes(place(b).r) && !no.includes(b)) put(a, b); return [...s]; };
C.walk = P => P.v2 ? edges(P).map(k => line(...k.split('|'))) : [];
C.trod = function (P) {
  const me = place(P.place); if (!me || !P.v2) return null; const s = LIFE.mapSight(P), L = mend(P), f = P.member && LIFE._in.facDef(P.member.fid), out = [{ x: me.x, y: me.y, r: P.age < 12 && s ? s[0].r : near(P, P.place) }], got = {};
  const add = (id, r) => { const p = place(id); if (!p || id === P.place && r <= out[0].r) return; const g = got[id]; if (g) { g.r = Math.max(g.r, r); return; } out.push(got[id] = { x: p.x, y: p.y, r }); };
  for (const id of L.been || []) if (place(id)) add(id, near(P, id)); if (place(P.home)) add(P.home, near(P, P.home)); if (f && place(f.at)) add(f.at, near(P, f.at)); if (P.force && place(P.force.home)) add(P.force.home, near(P, P.force.home));
  for (const id of L.way || []) if (place(id)) add(id, { 산: 7, 섬: 7, 성: 6 }[place(id).t] || 4.6); // 지나치며 본 고을은 겉만
  for (const f of L.told || []) { const d = LIFE.facDef(f); if (d && place(d.at)) add(d.at, 5); }
  if (L.maps && L.maps.length) { const no = C.hid(P); for (const id in G.PLACES2) if (id !== 'heidian' && !no.includes(id) && L.maps.includes(place(id).r)) add(id, wide(id)); } // 숨은 산은 지도에도 빈칸이다
  for (const l of C.walk(P)) for (const [x, y] of l) out.push({ x, y, r: 3.2, w: 1 }); return out;
};
// 문파의 안. 문을 한 번 넘었다고 다 보이지 않는다
const KIN = ['배우자', '정인', '혼약', '스승', '사부', '제자', '의형제', '벗', '아버지', '어머니', '자식', '형제자매'];
// 자리의 높이로 안다: 갓 든 제자 2, 내문 3, 당주쯤 4, 각주와 장로부터 5. 세가의 식구는 제 집이라 3부터다. 오래 살면 여섯 해에 하나씩 늘되 깊은 곳은 자리가 올라야 열린다
const inside5 = (f, P) => { const n = ((G.LADDERS || {})[f.lad] || []).length || 9, r = (P.member.rank || 0) / Math.max(1, n - 1), d = r >= .6 ? 5 : r >= .36 ? 4 : r >= .18 || f.lad === 'clan' ? 3 : 2; return Math.max(d, Math.min(4, d + Math.floor(C.live(P, f.at) / 6))); };
C.depth = function (P, f) {
  if (!P || !P.v2 || !f) return 5; if (P.force && P.force.fid === f.id) return 5; const L = st(P), IN = L.in || {}; let d = 0;
  if (P.member && P.member.fid === f.id && !['고용', '객경'].includes(P.member.kind)) d = inside5(f, P); else if ((L.been || []).includes(f.at) || P.place === f.at || P.home === f.at) d = P.member && P.member.fid === f.id || (P.bonds || []).some(b => b.fid === f.id && !b.gone && (b.rels || []).some(r => KIN.includes(r))) ? 2 : 1;
  return Math.max(d, IN[f.id] || 0);
};
// 안에서 본 것은 나온 뒤에도 안다. 몸담은 해마다 적어 둔다
if (LIFE.E && LIFE.E.factionYear) { const y0 = LIFE.E.factionYear; LIFE.E.factionYear = function* (P) { const f = P.member && P.v2 && LIFE._in.facDef(P.member.fid); if (f) { const L = st(P), d = C.depth(P, f); if (d > ((L.in || {})[f.id] || 0)) (L.in = L.in || {})[f.id] = d; } return yield* y0.apply(this, arguments); }; }
// 숨은 세력. 이름과 자리는 알게 된 까닭이 있어야 지도에 선다
const COVERT = ['heidian', 'v2_wansha']; C.isSecret = f => !!f && (['assassin', 'shadow', 'bandit'].includes(f.lad) || COVERT.includes(f.id)); C.secret = P => !P || !P.v2 ? [] : (G.FACTIONS || []).filter(f => C.isSecret(f) && !(P.member && P.member.fid === f.id || (st(P).told || []).includes(f.id) || st(P).in && st(P).in[f.id] || C.live(P, f.at) >= (f.at === 'heidian' ? 0.1 : 2) || f.at === 'heidian' && (P.place === f.at || (st(P).been || []).includes(f.at)) || (P.bonds || []).some(b => b.fid === f.id && b.name && (b.rels || []).length))).map(f => f.id);
C.veil = (P, f) => C.isSecret(f) && C.secret(P).includes(f.id); // 이 사람에게는 아직 숨은 세력인가
C.hush = (P, t) => { if (!t || !P || !P.v2) return t || ''; const no = C.secret(P).map(id => LIFE.facDef(id).n); return no.some(n => t.includes(n) || n.length > 4 && t.includes(n.slice(-3))) ? '' : t; }; // 숨은 세력의 이름이 든 말은 하지 않는다
C.told = (P, id) => (st(P).told || []).map(k => LIFE.facDef(k)).filter(f => f && f.at === id);
// 하오문 사람이 하는 말. 세력마다 다르다
const TELL = {
  nokrim: '하오문 노파가 국수를 말다 말고 옆에 앉았다. "산길에서 짐 터는 놈들이 다 제멋대로인 줄 아시오? 위에 어른이 있소. 녹림 총채라고, {p}에 있소. 솔숲에 깃발 하나 없으니 모르고 지나들 가지."',
  river: '뱃사공 차림의 하오문 사람이 노를 닦으며 말했다. "강에서 뱃삯 말고 돈을 또 내 봤소? 그게 장강수로채로 가는 거요. 본채는 {p} 물굽이에 있소. 안개 낀 날에는 근처에도 가지 마시오."',
  haisha: '소금 장수가 자루를 묶다가 목소리를 낮췄다. 하오문 사람이었다. "관에서 찍은 소금보다 싼 게 있거든 해사방 것이오. {p} 바닷가에 배를 대 놓고 있소. 샀다는 말은 어디서도 하지 마시오."',
  heidian: '하오문 사람은 돈부터 세었다. 다 세고도 한참 문 쪽을 보았다. "흑점이라고, 못 파는 물건을 파는 장이 있소. {p}요. 해가 진 뒤에만 열리니 낮에 가면 빈터만 볼 거요."',
  v2_wansha: '약방 뒷문에서 만난 하오문 사람은 끝까지 장갑을 벗지 않았다. "독 쓰는 자들이 모여 사는 골짜기가 있소. 만사곡이오. {p}에서 숲으로 더 들어가야 하오. 거기서 주는 물은 마시지 마시오."',
  mazei: '하오문 사람이 말 장수 틈에서 나를 불러냈다. "상단이 통째로 사라졌다는 소문 들었소? 마적단 짓이오. {p}에서 천막을 옮겨 다니며 사오. 모래바람이 불면 그때 온다고들 하오."',
};
C.asks = function (P) {
  const me = place(P.place), on = id => LIFE._in.factionAlive(P, id); if (!P.v2 || !me || P.age < 16 || P.road || me.t !== '성' || !on('haomun')) return []; const no = C.secret(P);
  return (G.FACTIONS || []).filter(f => no.includes(f.id) && place(f.at) && on(f.id)).map(f => ({ fid: f.id, d: Math.hypot(place(f.at).x - me.x, place(f.at).y - me.y), cost: Math.round(18 * (f.prestige || 1) + Math.hypot(place(f.at).x - me.x, place(f.at).y - me.y) / 8) })).sort((a, b) => a.d - b.d).slice(0, 1);
};
C.ask = function (P, fid) {
  const x = C.asks(P).find(q => q.fid === fid), f = LIFE.facDef(fid); if (!x || (P.wealth || 0) < x.cost) return null; P.wealth -= x.cost; const L = st(P); (L.told = L.told || []).push(fid);
  const t = (TELL[fid] || `객잔 뒷방에서 하오문 사람을 만났다. 돈을 세어 본 그가 물 묻은 손가락으로 탁자에 글자를 썼다. "${J(f.n, '이라')}고 들어 봤소? {p}에 있소." 그는 글자를 곧 문질러 지웠다.`).replace('{p}', place(f.at).n); LIFE._in.say(P, t, 'act', P.month || 1); return t;
};
const inside = (l, x, y) => l.some(c => (c.x - x) ** 2 + (c.y - y) ** 2 <= c.r * c.r);
C.open = (P, id) => { const l = C.trod(P), p = place(id); return !l || !!p && inside(l, p.x, p.y) && (C.town(P, id) > 0 || (st(P).maps || []).includes(p.r)); };
// 지나온 길목도 눈에 익는다
const saw0 = A.saw; A.saw = function (P, id) { if (P.v2 && !P.age) { st(P).fix = 1; return; } /* 태어나는 자리를 잡는 것은 걸은 것이 아니다 */ const from = P.place; if (P.v2 && place(from)) mend(P); if (P.v2 && place(from) && place(id) && from !== id) { const L = st(P), y = C.live(P, from); (L.live = L.live || {})[from] = y; if (!L.walk) L.walk = edges({ ...P, v2: { ...P.v2, land: { ...L, maps: [] } } }); L.liveY = P.year; } saw0(P, id); if (!P.v2 || !LIFE.GO || !place(from) || !place(id) || from === id) return; const L = st(P), w = L.way = L.way || [], ids = LIFE.GO.path(from, id).ids; ids.forEach((k, i) => { if (!w.includes(k)) w.push(k); const e = i && (ids[i - 1] < k ? ids[i - 1] + '|' + k : k + '|' + ids[i - 1]); if (e && !L.walk.includes(e)) L.walk.push(e); }); };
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
  for (const p of M.places) for (const f of C.told(P, p.id)) (p.mark = (p.mark || []).slice()).push({ k: '숨은 세력', t: f.n }); // 하오문에서 산 자리는 멀리서도 짚인다
  // 숨은 세력은 이름도 땅도 다툼도 지도에 오르지 않는다
  if (M.sec.length) { const no = new Set(M.sec); if (no.has('heidian')) M.places = M.places.filter(p => p.id !== 'heidian'); for (const id of no) delete M.facs[id]; for (const p of M.places) if (no.has(p.own)) p.own = null; M.arcs = (M.arcs || []).filter(a => !no.has(a.a) && !no.has(a.b)); for (const s of M.sites || []) s.want = (s.want || []).filter(n => !M.sec.some(id => (LIFE.facDef(id) || {}).n === n)); }
  for (const id in M.facs) if (M.facs[id].goal && !C.hush(P, M.facs[id].goal)) M.facs[id] = Object.assign({}, M.facs[id], { goal: null }); return M; };
const own0 = LIFE.mapOwnersAt; LIFE.mapOwnersAt = function (P, y) { const o = own0.apply(this, arguments); if (!o || !P.v2) return o; const no = new Set(C.secret(P)), r = {}; for (const id in o) if (!no.has(o[id])) r[id] = o[id]; return r; };
})(typeof window !== 'undefined' ? window : globalThis);
