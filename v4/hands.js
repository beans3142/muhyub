// 다가가서 손대는 것(2026-12-30 사용자: 「아이템 얻을 수 있는 보물상자 같은거나 도둑질,(매판 가판 등..), 책장 … 상호작용 가능 요소들」 「농사같은것도」). 설계: docs/design/world/v4-map-walk.md 「손대는 것」
//  E는 사람에게 쓰고 Space는 자리와 물건에 쓴다. 물건 곁에 멈춰 서면 발치에 한 줄이 뜨고, 펼치면 할 수 있는 일과 지금 누가 보고 있는지가 나온다(v4/flow.js)
//  V4.hands.at(P) → 손이 닿는 것 | null   list(P, s) → [{ t, f }]   head(P, s) → [제목, 한 줄]   sig(P, s) 카드를 다시 그릴 때를 안다   step(dt)   turn(P) 달이 바뀔 때   eyes(s) 보고 있는 사람들
// 물건은 지도에 이미 있는 것을 쓴다. 새로 놓는 것은 궤짝 하나뿐이고, 있을 법한 자리(산채 두목의 집 앞, 불탄 고을의 폐가)에만 둔다
// 무엇이 들었는지는 해시로 정한다. 엔진의 난수를 쓰지 않는다. 남는 것은 P.hands { got: { 열쇠: 달 }, read: 달, books 읽은 수, stole: { 고을: [수, 달] }, caught 들킨 수, crop: { k, mo } }
(function (G) {
'use strict';
const LIFE = G.LIFE, V4 = G.V4; if (!LIFE || !V4) return;
const W = V4.hands = { last: null }, S = () => V4.stage, F = () => V4.folk, FL = () => V4.flow, H = k => LIFE.LAND.hash(k), now = P => P.year * 12 + (P.month || 1), J = (w, p) => LIFE._in.J(w, p);
const st = P => P.hands = P.hands || { got: {}, read: 0, books: 0, stole: {}, caught: 0 }; W.st = st;
const tell = (t, ms) => FL().tell(t, ms || 2600 + t.length * 80), say = (P, t, c) => { LIFE._in.say(P, t, c || 'act', P.month); tell(t); };
const coin = (P, mun) => { P.wealth = Math.max(0, Math.round(((P.wealth || 0) + mun / 1000) * 1000) / 1000); }, money = mun => LIFE.money(mun / 1000);
const got = (P, k) => { const g = st(P).got, n = now(P); for (const q in g) if (n - g[q] > 60 && !/^굴/.test(q)) delete g[q]; g[k] = n; }, rested = (P, k, mo) => { const v = st(P).got[k]; return v == null || now(P) - v >= mo; };

// ---------- 무엇이 어디에 있는가 ----------
// 파는 물건. t 카드의 제목, n 집는 것, g 품에 넣는 물건(없으면 그 자리에서 먹는다), mun 값(문), ate 먹은 뒤의 글
const STALL = {
  찐만두솥: { t: '만두 솥 곁', n: '만두 한 개', mun: 3, ate: '소매 속에서 만두가 식기를 기다렸다가 골목에서 먹었다. 손목이 데었다.' },
  과일좌판: { t: '과일 좌판 곁', n: '배 한 알', mun: 4, ate: '배 한 알을 소매에 넣고 모퉁이를 돌았다. 껍질째 먹었다. 달았다.' },
  약재채반: { t: '약재 말리는 채반 곁', n: '말린 당귀 한 줌', g: 'danggui', mun: 1400 },
  생선덕장: { t: '생선 말리는 덕장 곁', n: '말린 물고기 한 두름', g: 'geoneo', mun: 500 },
  비단볕틀: { t: '비단 말리는 볕틀 곁', n: '비단 한 필', g: 'bidan', mun: 11000 },
};
const BULK = /^(상자더미|나무상자|덮은짐|곡식자루|빼앗은짐)$/, BOOK = /책방|서원$|동네서당/, HALL = /장경각|장서|서고|서각|서경대/;
let o = null, g = null, L = [], cells = [], near0 = null, tick = 0; const chest = [];
const lair = s => !!s && s.kind === 'x' && G.TILECITY.isLair(s), ours = (P, s) => !!(s && (s.mine || P.lot && lair(s) && /^(산채|채주)$/.test(P.lot.k) || P.member && (s.id === 'f:' + P.member.fid || s.x && s.x.f && s.x.f.id === P.member.fid) || P.member && (LIFE.facDef(P.member.fid) || {}).lad === 'bandit' && lair(s)));
W.ours = ours; const put = (k, key, x, y, w, d, e = {}) => { const c = g.stand(x + w / 2, y + d / 2, 2); L.push(Object.assign({ k, key: `${o.id}|${key}`, x, y, w, d, z9: c ? g.z(c[0] + .5, c[1] + .5) : null /* 벼랑 아래에서는 손이 닿지 않는다 */ }, e)); };
const fill = P => { for (const c of cells) if (g) g.solid[c[0] * g.n + c[1]] = 0; cells = []; chest.length = 0; L = []; near0 = null; o = S().plan(); g = S().grid(); if (!o || !g || o.road) return;
  for (const q of o.stuff || []) { const c = o.at(Math.floor(q.i), Math.floor(q.j)), w = c && c.own, k = `${q.n}|${q.i.toFixed(1)}|${q.j.toFixed(1)}`, a = [q.i, q.j, q.w, q.d];
    if (V4.marks && V4.marks.on(q.n)) put('물건', k, q.i + (q.w - (TILEKIT.stuff.all[q.n] || q).w) / 2, q.j, (TILEKIT.stuff.all[q.n] || q).w, (TILEKIT.stuff.all[q.n] || q).d, { own: w, n: q.n }); /* v4/marks.js */ else if (lair(w) && BULK.test(q.n)) put('짐', k, ...a, { own: w, n: q.n }); else if (w && /^[fpxm]$/.test(w.kind) && q.n !== '책평상') continue; /* 문파 마당의 채반은 그 문파의 살림이다 */
    else if (q.n === '책평상') put('책', k, ...a, { own: w }); else if (STALL[q.n]) put('좌판', k, ...a, { d9: STALL[q.n], n: q.n }); else if (q.n === '나무상자' && o.size) put('짐', k, ...a, { own: null, n: q.n, dock: 1 }); else if (q.n === '깨진수레') put('수레', k, ...a); }
  // 궤짝은 사람이 다니는 길과 층계를 막지 않고, 벽이나 담을 등지고 놓인다. 둘레가 평평하고 앞이 트인 마당만 고른다
  const nook = (c, own) => { const l = []; for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const x = c[0] + a, y = c[1] + b, q = o.at(x, y); if (!q || own && q.own !== own || q.t === '길' || q.dk || !g.ok(x, y) || g.solid[x * g.n + y] || !V4.town.bare(o, x, y) || V4.sect.held(x, y)) continue; const z = g.z(x + .5, y + .5), N = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [x + i, y + j]), go = N.filter(n => g.ok(...n)); if (go.length < 2 || go.length > 3 || go.some(n => Math.abs(g.z(n[0] + .5, n[1] + .5) - z) > 1 || (o.at(...n) || {}).dk) || !go.some(n => g.linked(...n)) || go.length === 2 && go[0][0] !== go[1][0] && go[0][1] !== go[1][1] && !g.ok(go[0][0] + go[1][0] - x, go[0][1] + go[1][1] - y) || go.length === 2 && (go[0][0] === go[1][0] || go[0][1] === go[1][1])) continue; l.push([Math.hypot(a, b) + S().cover(x + .5, y + .5) * 5, [x, y]]); } l.sort((a, b) => a[0] - b[0]); return l.length ? l[0][1] : null; };
  const box = (key, c, e) => { const s = c && nook(c, e.own); if (!s || g.solid[s[0] * g.n + s[1]] || cells.some(z => z[0] === s[0] && z[1] === s[1])) return; cells.push(s); put('궤짝', key, s[0] + .2, s[1] + .2, .6, .6, e); const z = L[L.length - 1]; chest.push(z); g.solid[s[0] * g.n + s[1]] = 1; };
  let ruin = 0; for (const s of o.spots) { const c0 = o.at(s.i, s.j) || {};
    if (lair(s)) { const t = ((s.m && s.m.things) || []).find(t => /대청|취의|채주|두령|다락/.test(t.n)), h = (s.halls || []).find(h => /채주|두목|두령|대청|다락/.test(h.n)) || t && { i: s.i + t.x, j: s.j + t.y, w: t.w, d: t.d } || { i: s.i, j: s.j, w: s.w, d: Math.floor(s.d / 2) } /* 두목 집이 따로 없으면 안뜰 */; box('궤짝|' + s.n + s.i, g.stand(Math.floor(h.i + h.w / 2) + 1, Math.floor(h.j + h.d) + 1, 5), { own: s, den: 1 }); }
    else if (c0.dead && s.kind === 's' && ruin < 2 && H(P.seed + s.n + s.i + '폐가') < .6) { ruin++; box('폐가|' + s.n + s.i, g.stand(s.i + Math.floor(s.w / 2), s.j + s.d, 4), { own: null, ruin: 1 }); }
    if (BOOK.test(s.n)) { const c = s.door || [s.i + s.w / 2, s.j + s.d]; put('책', '서재|' + s.n + s.i, c[0], c[1], 1, 1, { own: s, room: s.n }); } if (/굴$/.test(s.n) && s.n !== '빈민굴' && s.kind === 's') { const c = s.door || g.stand(Math.floor(s.i + s.w / 2), Math.floor(s.j + s.d), 3); if (c) put('굴', '굴|' + s.n, c[0], c[1], 1, 1, { n: s.n }); }
    for (const h of s.halls || []) if (HALL.test(h.n) && h.i != null) put('책', '서고|' + s.id + h.n, h.i + h.w / 2 - .5, h.j + h.d, 1, 1, { own: s, room: h.n, sect: 1 }); } };
const flat = (s, m) => s.z9 == null || Math.abs(s.z9 - (m.z || 0)) < 7, dist = (s, m) => Math.hypot(Math.max(s.x - m.x, 0, m.x - s.x - s.w), Math.max(s.y - m.y, 0, m.y - s.y - s.d));

// ---------- 내 텃밭 ----------
// n 이름, on 심는 달, mo 거두기까지의 달, mun 팔면 받는 돈(문), g 거두는 물건
const CROP = W.CROP = [
  { k: '파와 배추', on: [2, 3, 4, 7, 8], mo: 3, mun: 160, sow: '이랑을 파고 파 모종과 배추씨를 심었다. 허리를 펴니 해가 서쪽에 있었다.', got: '배추를 뽑고 파를 묶었다. 먹을 것을 남기고 나머지는 저자에 넘겨 {돈}을 받았다.' },
  { k: '콩', on: [3, 4, 5], mo: 5, mun: 260, sow: '구덩이마다 콩을 세 알씩 넣었다. 한 알은 새 몫이고 한 알은 벌레 몫이라고 들었다.', got: '콩대를 베어 마당에서 털었다. 자루에 담으니 한 말 반이었다. {돈}에 팔았다.' },
  { k: '참외', on: [3, 4], mo: 3, mun: 0, sow: '볕이 잘 드는 쪽에 참외씨를 심고 재를 뿌렸다.', got: '참외가 열일곱 개 열렸다. 셋은 까치가 먼저 먹었다. 나머지는 이웃과 나누어 먹었다.', gift: 1 },
  { k: '당귀', on: [2, 3], mo: 14, mun: 0, g: 'danggui', n: 3, sow: '당귀 모종을 한 뼘씩 띄워 심었다. 이듬해 늦봄은 되어야 뿌리가 굵는다.', got: '당귀 뿌리를 캤다. 흙을 털자 마당에 약 냄새가 찼다. 세 묶음을 말려서 짐에 넣었다.' },
];
const plot = P => { const own = LIFE.OWN && LIFE.OWN.of(P, P.place); if (!own) return null; const h = o && o.spots.find(s => s.mine && s.kind === 'home') || o && o.home; const s = Object.keys(own.b).find(k => own.b[k].k === '텃밭'), q = s && LIFE.OWN.slots(own.lv).find(z => z.s === s); return q && h && h.i != null ? { k: '텃밭', key: '텃밭', x: h.i + q.x, y: h.j + q.y, w: q.w, d: q.d } : null; };
W.crop = P => { const c = st(P).crop; if (!c) return null; const d = CROP.find(x => x.k === c.k), n = now(P) - c.mo; return !d ? null : { d, left: d.mo - n, late: n - d.mo > 6 }; };

// ---------- 보는 눈 ----------
const faces = (m, t) => { const a = Math.atan2((t.x - t.y) - (m.x - m.y), (t.x + t.y) - (m.x + m.y)); let d = Math.abs(a - (m.want == null ? m.yaw : m.want)) % (Math.PI * 2); if (d > Math.PI) d = Math.PI * 2 - d; return d < 1.25; };
W.eyes = (s, loud) => { const me = S().me; if (!me) return []; return S().folk.filter(m => !m.me && !m.beast && !m.thing && !m.off && !m.bye && m.a > .5 && m.dim !== .001 && m.kind !== 'mate' && Math.abs((m.z || 0) - (me.z || 0)) < 14 && (d => d < 1.1 || d < (loud ? 9 : 6.5) && (loud || faces(m, me)))(Math.hypot(m.x - me.x, m.y - me.y))); };
const who = l => { if (!l.length) return '지금은 아무도 보지 않는다'; const v = l.find(m => m.vend || m.post), n = l.length; return v ? n > 1 ? '주인과 다른 사람이 보고 있다' : '주인이 보고 있다' : n > 2 ? '여럿이 보고 있다' : n > 1 ? '두 사람이 보고 있다' : '한 사람이 보고 있다'; };
// 좌판 임자는 가끔 등을 돌리고 제 일을 한다. 그때가 손을 뻗을 틈이다
const owner = s => S().folk.find(m => m.vend && m.vend.q.n === s.n && Math.abs(m.vend.q.i - s.x) < .1 && Math.abs(m.vend.q.j - s.y) < .1) || null;
const glance = (s, dt) => { const m = owner(s), me = S().me; if (!m || m.say || !S().free(m)) return; m.gl = (m.gl == null ? 3 : m.gl) - dt; if (m.gl > 0) return; m.gl9 = !m.gl9; m.gl = m.gl9 ? 2.6 + Math.random() * 1.6 : 4 + Math.random() * 4; S().face(m, m.gl9 ? { x: m.x * 2 - me.x, y: m.y * 2 - me.y } : me); };

// ---------- 지금 손이 닿는 것 ----------
const usable = (P, s) => { const kid = P.age < 13; switch (s.k) {
  case '물건': return V4.marks.ok(P, s);
  case '궤짝': return rested(P, s.key, 24) && !ours(P, s.own); case '짐': return !ours(P, s.own) && rested(P, s.key, 12) && (!s.dock || !kid); case '좌판': return P.wealth != null && !!owner(s) && rested(P, s.key, 1);
  case '수레': return rested(P, s.key, 24); case '굴': return P.age >= 10 && rested(P, s.key, 9999); case '책': return P.age >= 7; case '텃밭': return P.age >= 10; case '밭': return P.age >= 9 && rested(P, '품|' + P.place, 1); } return false; };
// 할 일 판(v4/todo.js)이 읽는다. 갈래마다 가장 가까운 것 하나. 남의 것을 뒤지는 일은 알려 주지 않는다
W.near = P => { if (!o || S().plan() !== o || o.road || !S().me) return []; const m = S().me, b = {}, p9 = plot(P); for (const s of L) { if (!/^(책|굴|수레)$/.test(s.k) || !usable(P, s)) continue; const d = dist(s, m); if (!b[s.k] || d < b[s.k].d) b[s.k] = { k: s.k, n: s.n, d, x: s.x + (s.w || 1) / 2, y: s.y + (s.d || 1) / 2 }; } if (p9) b.텃밭 = { k: '텃밭', d: dist(p9, m), x: p9.x + (p9.w || 1) / 2, y: p9.y + (p9.d || 1) / 2 }; return Object.values(b); };
W.at = P => { if (!o || S().plan() !== o || o.road || !S().me || P.jail || P.captivity) return null; const m = S().me; let b = null; const p9 = plot(P); for (const s of near0 || []) { const d = dist(s, m); if (d < 1.15 && flat(s, m) && (!b || d < b[0]) && usable(P, s)) b = [d, s]; } if (p9 && (!b) && dist(p9, m) < .8) b = [0, p9]; if (!b && P.month >= 2 && P.month <= 9 && field(m) && usable(P, { k: '밭' })) b = [1, { k: '밭', key: '밭' }]; return b ? b[1] : null; };
const field = m => { const h = F().hour; if (h < 6 || h > 18) return false; const i = Math.floor(m.x), j = Math.floor(m.y); return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const c = o.at(i + a, j + b); return c && c.t === '밭' && !c.own; }) && S().folk.some(q => !q.me && !q.beast && !q.thing && /^(man|woman|old|known)$/.test(q.kind) && q.a > .5 && Math.hypot(q.x - m.x, q.y - m.y) < 14); };
const HEAD = { 궤짝: '궤짝을 살핀다', 짐: '쌓인 짐을 살핀다', 수레: '부서진 수레를 살핀다', 굴: '굴 안을 살핀다', 책: '책을 본다', 텃밭: '텃밭을 본다', 밭: '밭일을 본다' };
W.word = s => s.k === '물건' ? V4.marks.word(s) : s.k === '좌판' ? '좌판을 살핀다' : HEAD[s.k];
W.head = (P, s) => { const E = () => who(W.eyes(s)); switch (s.k) {
  case '물건': return V4.marks.head(P, s);
  case '궤짝': return [s.den ? '두목의 궤짝' : '재를 뒤집어쓴 궤짝', !rested(P, s.key, 24) ? '비어 있다' : s.den ? E() : '자물쇠가 녹슬어 있다'];
  case '짐': return [s.dock ? '부두에 쌓인 상자' : '채에 쌓인 짐', E()]; case '좌판': return [s.d9.t, E()]; case '수레': return ['버려진 수레', '바퀴가 빠진 채 오래 서 있었다']; case '굴': return [s.n, '안에서 찬 바람이 나온다'];
  case '책': return [s.room || '책 말리는 평상', st(P).read === now(P) ? '이달에는 읽을 만큼 읽었다' : secret(P, s) ? E() : '눈이 밝을 때 한 권을 읽을 수 있다']; case '밭': return ['마을 밭', '손이 모자라 보인다'];
  case '텃밭': { const c = W.crop(P); return ['우리 집 텃밭', !c ? '이랑이 비어 있다' : c.late ? J(c.d.k, '이가') + ' 때를 넘겨 시들었다' : c.left <= 0 ? J(c.d.k, '을를') + ' 거둘 때다' : `${J(c.d.k, '이가')} 자라고 있다. ${['', '한', '두', '석', '넉', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두', '열석', '열넉'][c.left]} 달 남았다`]; } } return ['', '']; };
W.sig = (P, s) => s ? s.key + (/궤짝|짐|좌판|책|물건/.test(s.k) ? W.head(P, s)[1] : '') : '';

// ---------- 하는 일 ----------
const item = (P, id, from, hot) => LIFE.BAG.add(P, id, from, hot ? { hot: 1 } : {});
const nm = id => LIFE.BAG.name(Game.P, id);
// 상자마다 든 것. [이만큼까지의 몫, 은(냥), 물건, 글]
const DEN = [[.3, 5, '', '은자를 싼 보자기가 나왔다.'], [.5, 2, 'geumchang', '은자 몇 개와 금창약이 들어 있었다. 약봉지에 다른 고을 약방의 도장이 찍혀 있다.'], [.66, 1, 'okjam', '누군가의 옥비녀가 천에 싸여 있었다. 비녀 끝에 이름 한 자가 새겨져 있다.'], [.8, 3, 'haedok', '은자 밑에 해독단 한 알이 들어 있었다. 두목이 제 밥그릇도 믿지 못하는 모양이다.'], [.92, 0, 'jinju', '진주 귀걸이 한 쌍이 짚 속에 들어 있었다. 짚에는 마른 피가 묻어 있다.'], [1, 0, 'hasuo', '맨 밑에 하수오 한 뿌리가 숨겨져 있었다. 팔 줄을 몰라서 그냥 둔 것 같다.']];
const OLD = [[.35, 2, '', '재 밑에서 은자가 나왔다. 겉이 검게 그을었다.'], [.55, 0, 'sijip', '시집 한 권이 나왔다. 가장자리만 타고 글은 남았다.'], [.75, 0, 'dando', '은장 단도가 나왔다. 칼집 안쪽에 아이 이름이 새겨져 있다.'], [1, 0, '', '문서뿐이었다. 불탄 집과 없어진 밭의 이름이 적혀 있었다. 도로 넣고 뚜껑을 덮었다.']];
// 굴에 남은 궤짝. 누가 잠깐 묵으며 숨겨 둔 것이다
const CAVE = [[.35, 2, '', '이끼 낀 뚜껑 밑에서 은자가 나왔다. 싼 천은 다 삭았다.'], [.55, 0, 'sutdol', '숫돌 하나가 나왔다. 가운데가 움푹 닳아 있다. 여기서 오래 칼을 간 사람이 있었다.'], [.75, 0, 'dando', '은장 단도가 나왔다. 물이 새어 들었는데도 녹이 슬지 않았다.'], [1, 0, '', '바싹 마른 떡 세 개와 산길을 그린 종이가 나왔다. 종이는 손을 대자 부스러졌다. 도로 덮었다.']];
const SACK = [[.3, .4, '', '자루 틈에서 동전 꾸러미가 나왔다.'], [.5, 0, 'gotgam', '곶감 한 접이 나왔다. 아직 말랑하다.'], [.7, 0, 'mumyeong', '무명 한 필이 접혀 있었다.'], [.82, 0, 'geumchang', '금창약 한 봉지가 나왔다.'], [1, 0, '', '쌀겨와 노끈뿐이었다.']];
const DOCK = [[.35, 0, 'mumyeong', '무명 한 필을 빼냈다.'], [.6, 0, 'boi', '보이차 한 덩이를 빼냈다. 상자에 받을 집 이름이 적혀 있다.'], [.8, 0, 'geoneo', '말린 물고기 한 두름을 빼냈다.'], [1, 0, '', '빈 상자였다. 못만 가득 들어 있었다.']];
const CART = [[.4, .12, '', '바퀴 밑 진흙에서 동전 꾸러미를 주웠다. 끈이 삭아서 하나씩 주워 담았다.'], [.6, 0, 'sutdol', '짐칸 틈에 숫돌 하나가 끼어 있었다. 아직 쓸 만하다.'], [1, 0, '', '쓸 만한 것은 벌써 누가 다 가져갔다. 굴대에 칼자국이 세 줄 나 있다.']];
W.boxes = () => chest; W.T = { DEN, OLD, CAVE, SACK, DOCK, CART }; W.STALL = STALL; const open = (P, s, T, hot, own) => { const u = H(P.seed + s.key + '속' + Math.floor(now(P) / 24)), r = T.find(q => u < q[0]) || T[T.length - 1], c = r[1] * (.7 + H(P.seed + s.key + '은' + Math.floor(now(P) / 24)) * .6), mun = Math.round(c * 1000 / 10) * 10; got(P, s.key); if (mun) coin(P, mun); if (r[2]) item(P, r[2], own, hot); say(P, r[3] + (mun ? ` 모두 ${money(mun)}이었다.` : '') + (r[2] && !new RegExp(nm(r[2]).slice(-2)).test(r[3]) ? ` ${J(nm(r[2]), '을를')} 짐에 넣었다.` : '')); };
const CAUGHT = (P, id, last) => { W.last = last; st(P).caught++; S().halt(S().me); if (last.m) { S().face(last.m, S().me); V4.town.put(last.m, last.cry, 1600, 'say'); } setTimeout(() => { if (FL().free && !FL().ev && !FL().covered()) V4.scene.start(id, { done: out => { if (/^(hands1|dock1)$/.test(id) && out === '달아남' && P.age >= 13) setTimeout(() => V4.chase.alarm(P, '도둑', last.m), 600); } }); }, 1100); };
const nearest = l => l.slice().sort((a, b) => S().near(a, S().me) - S().near(b, S().me))[0];
const pinch = (P, s) => { const l = W.eyes(s), q = s.d9, m = owner(s); got(P, s.key); if (l.length) return CAUGHT(P, 'hands1', { m: m || nearest(l), item: q.n, mun: q.mun, give: (why, hot) => { if (q.g) item(P, q.g, why, hot); }, cry: '거기, 손!' }); const z = st(P).stole[P.place] || [0, 0]; st(P).stole[P.place] = [z[0] + 1, now(P)]; LIFE.HEART.pick(P, '훔친다', null, { greed: 3, sly: 1 }); st(P).miss = { key: s.key, mo: now(P), n: q.n }; if (P.align != null) P.align = Math.max(-100, P.align - (q.mun > 1000 ? 2 : 1)); if (q.g) { item(P, q.g, '좌판에서 슬쩍한 것', 1); say(P, `${J(q.n, '을를')} 옷 속에 넣고 걸음을 늦추었다. 뒤에서 부르는 소리는 없었다.`); } else say(P, q.ate); };
const sack = (P, s) => { const l = W.eyes(s); if (l.length) { got(P, s.key); return s.dock ? CAUGHT(P, 'dock1', { m: nearest(l), item: '무명 한 필', mun: 900, give: (why, hot) => item(P, 'mumyeong', why, hot), cry: '그 상자 누구 거요!' }) : CAUGHT(P, 'hands2', { m: nearest(l), s, cry: '누구냐!' }); } if (s.dock) { const z = st(P).stole[P.place] || [0, 0]; st(P).stole[P.place] = [z[0] + 1, now(P)]; LIFE.HEART.pick(P, '훔친다', null, { greed: 3, sly: 1 }); if (P.align != null) P.align = Math.max(-100, P.align - 1); } open(P, s, s.dock ? DOCK : SACK, s.dock, s.dock ? '부두에서 빼낸 짐' : '산채의 짐'); };
const crack = (P, s, hard) => { const l = W.eyes(s, hard); if (s.den && l.length) { got(P, s.key + '들킴'); return CAUGHT(P, 'hands2', { m: nearest(l), s, cry: hard ? '무슨 소리야! 궤짝이다!' : '누구냐!' }); } if (!hard) { const v = (P.st.지략 || 30) / 100, u = H(P.seed + s.key + '바늘' + now(P)); got(P, s.key + '바늘'); if (u > .35 + v * .6) return tell('바늘이 안에서 부러졌다. 오늘은 이 자물쇠를 더 만질 수 없다.'); } s.open = 1; open(P, s, s.den ? DEN : OLD, s.den, s.den ? '산채 두목의 궤짝' : '불탄 집의 궤짝'); };
W.crack = (P, s) => { s.open = 1; open(P, s, s.k === '궤짝' ? DEN : SACK, s.k === '궤짝', '산채 두목의 궤짝'); };

// 책. 한 달에 한 번. 같은 글이 되풀이되지 않게 읽은 수만큼 넘어간다
const READ = {
  병서: ['지략', ['병서의 셋째 장까지 읽었다. 강을 등지고 싸운 장수가 왜 이겼는지는 넷째 장에 있다고 한다.', '물러날 길을 먼저 정하고 들어간다는 대목을 두 번 읽었다. 내가 지금까지 들어간 문을 하나씩 떠올려 보았다.', '여백에 누가 적어 놓았다. 「이대로 했다가 졌다.」 그 아래 다른 글씨로 「비가 와서 그렇다」고 적혀 있었다.', '성을 지키는 장을 읽었다. 밥과 물과 화살의 순서였다. 사람은 넷째에 나왔다.']],
  의서: ['학식', ['맥 짚는 법을 읽고 내 손목을 짚어 보았다. 책에 적힌 스물여덟 가지 가운데 어느 것인지 알 수 없었다.', '칼에 다친 데 쓰는 풀을 외웠다. 그림이 서툴러 쑥과 구분이 안 되는 것이 셋이었다.', '열이 날 때 먹이면 안 되는 것이 한 장 가득이었다. 내가 다 먹어 본 것들이었다.', '뼈 맞추는 그림을 오래 보았다. 덮고 나서도 내 어깨가 어디서 도는지 자꾸 만져 보게 되었다.']],
  시집: ['성품', ['시 두 수를 읽었다. 앞의 것은 술 이야기이고 뒤의 것은 술이 깬 이야기였다.', '변방에 간 사람이 집에 보낸 시를 읽었다. 답장은 실려 있지 않았다.', '달을 읊은 시가 스무 수나 이어졌다. 그 가운데 한 수만 달이 안 보이는 밤에 쓴 것이었다.', '이름 없는 사람의 시가 맨 뒤에 있었다. 글자가 틀렸는데 아무도 고치지 않았다.']],
  기록: ['이해', ['선대가 남긴 비무 기록을 읽었다. 이긴 것은 한 줄, 진 것은 한 장씩 적혀 있었다.', '같은 초식을 세 사람이 다르게 풀어 놓았다. 셋째 풀이에서야 손목이 왜 먼저 도는지 알았다.', '파문당한 사람의 이름에 먹이 칠해져 있었다. 그 사람이 쓴 주석은 그대로 남아 있었다.', '글씨가 해마다 조금씩 떨렸다. 마지막 장은 그림뿐이었다. 그 그림이 제일 알기 쉬웠다.']],
};
const secret = (P, s) => !!(s.own && s.own.kind === 'f' && !(P.member && s.own.id === 'f:' + P.member.fid));
const read = (P, k, sly) => { const q = READ[k], z = st(P); if (sly) { const l = W.eyes(sly); if (l.length) { z.read = now(P); return CAUGHT(P, 'hands3', { m: nearest(l), s: sly, cry: '거기 누구십니까?' }); } } z.read = now(P); z.n9 = z.n9 || {}; const n = z.n9[k] = (z.n9[k] || 0) + 1; z.books++; if (n <= q[1].length) { LIFE._in.grow(P, q[0], sly ? .05 : .03); say(P, q[1][n - 1]); } else { LIFE._in.grow(P, q[0], .01); tell('전에 읽은 데를 다시 폈다. 처음 볼 때 지나친 글자가 몇 개 있었다.'); } F().hour = Math.min(23, F().hour + 2); };
W.page = (P, k) => read(P, k); // 방 안의 책장(v4/room_hold.js)
W.list = (P, s) => { const l = [], add = (t, f) => l.push({ t, f }), blind = (P.traits || []).some(t => t.n === '문맹'); switch (s.k) {
  case '물건': l.push(...V4.marks.list(P, s)); break;
  case '궤짝': if (rested(P, s.key, 24)) { if (rested(P, s.key + '들킴', 1)) { if (rested(P, s.key + '바늘', 1)) add('바늘로 자물쇠를 딴다', () => crack(P, s, false)); add(s.den ? '자물쇠를 부순다. 소리가 난다' : '자물쇠를 부순다', () => crack(P, s, true)); } } break;
  case '짐': add(s.dock ? '상자 하나를 슬쩍 연다' : '짐을 뒤진다', () => sack(P, s)); break;
  case '좌판': { const m = owner(s), b = V4.vendor.jobs[s.n].buy; if (b && m) add(b[0], () => V4.vendor.buy(P, m)); add(`${J(s.d9.n, '을를')} 슬쩍 집는다`, () => pinch(P, s)); break; }
  case '수레': add('짐칸과 바퀴 밑을 뒤진다', () => open(P, s, CART, 0, '버려진 수레')); break;
  case '굴': add('더듬어 들어가 본다', () => { const u = H(P.seed + s.key); if (u < .4) { got(P, s.key); say(P, '스무 걸음쯤 들어가니 벽이 막혔다. 바닥에 오래된 숯과 그릇 조각이 있었다. 누군가 여기서 겨울을 났다.'); } else open(P, s, CAVE, 0, '굴에서 찾은 것'); }); break;
  case '책': if (st(P).read === now(P)) break; if (blind) { add('글은 모르니 그림만 넘겨 본다', () => { st(P).read = now(P); tell('그림만 넘겨 보았다. 말을 탄 사람이 다섯, 물고기가 둘이었다.'); }); break; } if (s.sect) add(secret(P, s) ? '몰래 한 권을 뽑아 읽는다' : '선대의 기록을 읽는다', () => read(P, '기록', secret(P, s) ? s : null)); else for (const [k, t] of [['병서', '병서를 읽는다'], ['의서', '의서를 읽는다'], ['시집', '시집을 읽는다']]) add(t, () => read(P, k, secret(P, s) ? s : null)); break;
  case '밭': add('품을 판다', () => { const kid = P.age < 13, mun = kid ? 15 : 40, m = P.month, t = m < 4 ? '이랑을 내고 거름을 날랐다' : m < 7 ? '김을 맸다. 허리를 펼 때마다 고랑이 그대로 남아 있었다' : m < 9 ? '물꼬를 트고 새를 쫓았다' : '볏단을 묶어 날랐다'; got(P, '품|' + P.place); coin(P, mun); LIFE._in.grow(P, '지속', .01); F().hour = Math.min(19, Math.max(F().hour, 17)); say(P, `해가 기울 때까지 ${t}. 품삯으로 ${J(money(mun), '을를')} 받았다.`); }); break;
  case '텃밭': { const c = W.crop(P), z = st(P); if (!c) { const v = CROP.filter(d => d.on.includes(P.month)); for (const d of v) add(J(d.k, '을를') + ' 심는다', () => { z.crop = { k: d.k, mo: now(P) }; say(P, d.sow); FL().moon(); }); } else if (c.late) add('갈아엎는다', () => { z.crop = null; say(P, `시든 ${J(c.d.k, '을를')} 갈아엎었다. 다음에는 거둘 달을 잊지 말아야겠다.`); FL().moon(); }); else if (c.left <= 0) add('거둔다', () => { z.crop = null; if (c.d.mun) coin(P, c.d.mun); for (let i = 0; i < (c.d.g ? c.d.n : 0); i++) item(P, c.d.g, '우리 집 텃밭'); if (c.d.gift) for (const b of P.bonds || []) if (b.alive !== false && !b.gone && b.home === P.place && (b.bond || 0) > 0) b.bond = Math.min(100, b.bond + 1); say(P, c.d.got.replace('{돈}', money(c.d.mun)), 'ok'); FL().moon(); }); break; } } return l; };
// 거둘 때가 되면 한 번 알린다
// 내가 심은 것이 자란 만큼을 그림에 알린다(ui/tilegreen.js V.plot)
W.sow = P => { const p = plot(P), c = p && W.crop(P); G.TILEKIT.mine = p ? { x: p.x, y: p.y, w: p.w, d: p.d, k: c ? c.d.k : '', g: c ? Math.max(0, Math.min(1, 1 - c.left / c.d.mo)) : 0, late: c && c.late ? 1 : 0 } : null; };
W.turn = P => { const c = W.crop(P), z = st(P); if (c && c.left === 0 && !z.crop.told) { z.crop.told = 1; LIFE._in.say(P, `텃밭의 ${J(c.d.k, '이가')} 다 자랐다. 거둘 때다.`, 'act', P.month); } };
// 이달에 물건이 없어진 좌판 임자는 그 이야기부터 한다(v4/vendor.js)
W.missed = (P, q) => { const m = st(P).miss; return m && now(P) - m.mo <= 1 && m.key.startsWith(`${P.place}|${q.n}|${q.i.toFixed(1)}`) ? P.age < 13 ? '얘, 여기서 손 빠른 아이 못 봤니? 하나가 비어서 그래.' : `아까 ${J(m.n, '이가')} 없어졌소. 혹시 집어 가는 사람을 보셨소?` : ''; };
// 한 고을에서 자주 훔치면 순찰이 얼굴을 살핀다(v4/band.js)
W.heat = P => { const z = P.hands && P.hands.stole[P.place]; return z && now(P) - z[1] <= 12 ? z[0] : 0; };
// 내가 서 있던 칸에 궤짝이 놓였으면 보이는 앞쪽으로 비켜 선다. 전에는 상자 뒤에 파묻혀 내가 보이지 않았다(2026-12-30)
const aside = k => { const m = k.me, i = Math.floor(m.x), j = Math.floor(m.y); if (!cells.some(c => i <= c[0] && c[0] - i < 2 && j <= c[1] && c[1] - j < 2)) return; const c = [[2, 2], [2, 1], [1, 2], [1, 1], [2, 0], [0, 2]].map(([a, b]) => [i + a, j + b]).find(q => g.ok(q[0], q[1]) && !g.slope(q[0], q[1]) && Math.abs(g.z(q[0] + .5, q[1] + .5) - g.z(m.x, m.y)) < 6 && !cells.some(c => q[0] <= c[0] && q[1] <= c[1])) || g.stand(i, j, 6); if (!c) return; m.x = c[0] + .5; m.y = c[1] + .5; m.z = g.z(m.x, m.y); k.look(true); };
W.step = dt => { const P = typeof Game !== 'undefined' && Game.P, k = S(); if (!P || !k.on || !k.me || !k.plan()) return; if (k.plan() !== o || k.grid() !== g) { fill(P); if (cells.length) aside(k); } if (!L.length) { near0 = []; return; } if ((tick -= dt) <= 0) { tick = .4; const me = k.me; near0 = L.filter(s => dist(s, me) < 6); for (const s of chest) { const d = dist(s, me), on = s.m && k.folk.includes(s.m); if (!on && d < 26) { s.m = k.add({ thing: '궤짝', x: s.x + .3, y: s.y + .3, kind: 'thing', fix: 1, sure: 1, plan: [] }); s.m.a = 1; } else if (on && d > 34) { k.drop(s.m, 1); s.m = null; } if (s.m) s.m.open = !rested(P, s.key, 24); } } for (const s of near0 || []) if (s.k === '좌판' && dist(s, k.me) < 5) glance(s, dt); };
})(window);
