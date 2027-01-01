// 길(2026-12-26 사용자: 이동도 딸깍 하고 가는 게 아니라 길을 따라 몇 달에 걸쳐 간다. 인연을 찾아가는 일도 지도와 함께).
//  - 갈 곳을 고르면 땅의 길(LIFE.LAND.road)을 따라 달마다 나아간다. 지나는 고을이 그달의 내 자리(P.place)다
//  - 이웃 고을까지는 며칠이면 다녀온다. 그보다 멀면 달로 센다. 걷기, 말, 낙타, 마차, 배, 상단, 경공을 구간마다 섞을 수 있고(v2/engine/world/ways.js) 도중에 바꿀 수 있다
//  - 길 위의 달에는 갈림길이 오지 않는다. 떠난 줄, 사이의 한두 줄, 닿은 줄만 적는다. 세상의 달은 그대로 흐른다(engine/life.js year가 P.road를 본다)
//  - 사람을 찾아가면 만난 뒤 온 길로 돌아온다. 가 보니 없을 수도 있다
//  - 누가 어디까지 갈 수 있는지는 행동 반경(LIFE.VIL, v2/engine/world/village.js)을 그대로 따른다. 이웃 고을은 셋째 자(이웃 고을)부터, 먼 길은 넷째 자(길)부터다
// 화면은 GO.visit, GO.plan, GO.why로 묻고 GO.set으로 고른다. 규칙은 모두 여기 있다. 설계는 docs/design/world/journey.md
(function (G) {
'use strict';
const LIFE = G.LIFE, A = LIFE && LIFE.LAND, R = LIFE && LIFE.REACH, RP = LIFE && LIFE.RP; if (!A || !R || !RP) return;
const GO = LIFE.GO = {}, I = () => LIFE._in, J = (w, j) => I().J(w, j), place = id => (G.PLACES2 || {})[id] || null, nm = id => (place(id) || {}).n || '먼 곳', has = (n, l) => (n.rels || []).some(r => l.includes(r));
const W = LIFE.WAYS, NEAR = W.NEAR; // 길의 거리. 스물여섯까지는 며칠 길
const CNT = ['', '한', '두', '석', '넉', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한'];
GO.word = n => n < 1 ? '며칠' : n < 12 ? `${CNT[n]} 달` : n === 12 ? '한 해' : '한 해 넘게';
const say = (P, t, c) => I().say(P, t, c || 'act', P.month);

// ---------- 길 ----------
const memo = new Map();
GO.path = function (a, b) { // { ids: 지나는 고을들, d: 길의 거리 }
  const k = a + '|' + b; if (memo.has(k)) return memo.get(k); let ids = a === b ? [a] : A.road(a, b); if (ids.length < 2 && a !== b) ids = [a, b];
  let d = 0; for (let i = 1; i < ids.length; i++) d += R.dist(ids[i - 1], ids[i]); const r = { ids, d }; memo.set(k, r); return r;
};
GO.road = n => n > 12 ? '한 해가 넘는 길' : `${GO.word(n)} 길`;
const optOf = (P, o) => ({ round: !!o.round, with: o.with || adultOf(P), from: o.from });
GO.plan = function (P, to, o = {}) { // 떠나기 전에 보여 줄 것. mo는 가는 데만 드는 달. 고르지 않으면 늘 고르던 길, 그것도 없으면 무난한 길
  const k = o.k || P.wayPref || 'mid', x = k === 'own' && o.ids ? W.own(P, o.ids, o.by, optOf(P, o)) : W.best(P, to, k === 'own' ? 'mid' : k, optOf(P, o)); if (x) return x; const p = GO.path(P.place, to); return { to, ids: p.ids, by: [], d: p.d, mo: 1, word: '한 달', cost: 0, legs: [], via: [], all: 1, none: true };
};
GO.plans = (P, to, o = {}) => W.plans(P, to, optOf(P, o));
GO.own = (P, ids, by, o = {}) => W.own(P, ids, by, optOf(P, o));
GO.can = (P, ids, i, j, m, o = {}) => W.can(P, ids, i, j, m, optOf(P, o));
// 함께 떠날 수 있는 사람: 같은 고을의 식구와 곁을 지키는 이. 아이와 노인, 다친 이는 걷는 길이 더디다
const KIN = ['배우자', '아들', '딸', '자식', '자녀', '아버지', '어머니', '부모', '형제자매', '할머니', '할아버지'];
GO.mates = P => (P.bonds || []).filter(n => n.alive !== false && !n.beast && !n.missing && !n.captive && !n.jail && (n.age == null || n.age >= 5) && (n.id === P.comp || has(n, KIN)) && GO.where(P, n) === P.place).slice(0, 8);
const elder = P => (P.bonds || []).find(n => n.alive !== false && !n.captive && !n.missing && has(n, ['아버지', '어머니']) && (n.age || 40) < 66 && GO.where(P, n) === P.place);
const alone = P => LIFE.VIL && LIFE.VIL.scale ? LIFE.VIL.scale(P).k >= 3 : P.age >= 12;
const adultOf = P => { const n = !alone(P) && P.age >= 10 && elder(P); return n ? [n.id] : []; }; // 아이는 어른을 따라 이웃 고을까지만 간다

// ---------- 갈 수 있는가 ----------
const STAY = { 포로: '붙잡힌 몸이다', 옥: '옥에 갇혀 있다', 폐관: '문을 걸고 수련하는 중이다', 진산: '산문을 나서지 못한다', 관생: '아직 관 밖으로 나서지 못한다', 전장: '싸움터에 나가 있다' };
const SCALE = { 다친몸: '상처가 깊어 길을 나서지 못한다', 상중: '상중이라 집을 비우지 못한다' };
GO.hold = function (P) { // 어디로든 먼 길을 못 나서는 까닭(내 쪽 사정). 화면은 이것을 한 번만 적는다
  if (P.road) return '이미 길 위에 있다';
  const st = LIFE.V3 && LIFE.V3.stayWhy && LIFE.V3.stayWhy(P); if (P.jail) return STAY.옥; if (P.captivity) return STAY.포로; if (st) return STAY[st] || '지금은 자리를 비우지 못한다';
  if (P.closed || P.plan === '폐관') return STAY.폐관;
  if (P.chain && !P.chain.paused) return '벌여 둔 일이 끝나야 떠날 수 있다';
  if (P.hurt >= 2) return SCALE.다친몸;
  if (LIFE.BG && LIFE.BG.heavy && LIFE.BG.heavy(P)) return '홀몸이 아니라 먼 길은 해산 뒤로 미룬다';
  const bid = G.YB && G.YB.going && G.YB.going(P); if (bid) return null; // 용봉지회에 가겠다고 한 해에는 사문도 맡은 자리도 길을 막지 않는다
  const b = LIFE.boundWhy && LIFE.boundWhy(P); if (b) return b;
  if (LIFE.CONT && LIFE.CONT.canDepart && !LIFE.CONT.canDepart(P)) return '지금 맡은 자리를 비울 수 없다';
  return null;
};
GO.why = function (P, to) { // 못 가는 까닭. 갈 수 있으면 null
  if (!P || !place(to)) return '모르는 곳이다'; if (to === P.place && !P.road) return '지금 있는 곳이다';
  const h = GO.hold(P); if (h) return h;
  if (to === 'luoyang' && G.YB && G.YB.going && G.YB.going(P)) return null;
  const near = GO.path(P.place, to).d <= NEAR;
  if (near && P.age >= 10 && (!(LIFE.VIL && LIFE.VIL.scale) || LIFE.VIL.scale(P).k === 2 && LIFE.VIL.scale(P).why === '나이') && !alone(P) && elder(P)) return null; // 어른과 함께면 이웃 고을까지
  if (LIFE.VIL && LIFE.VIL.scale) { const s = LIFE.VIL.scale(P), w = String(s.why || '').replace(/ /g, ''); if (s.k < 3 || s.k < 4 && !near) return SCALE[w] || (w === '산문' ? '사문의 명 없이 산문을 나서지 못한다' : near ? '아직 혼자 고을을 나설 나이가 아니다' : '아직 혼자 먼 길을 나설 나이가 아니다'); }
  else if (P.age < 12) return near ? '아직 혼자 고을을 나설 나이가 아니다' : '아직 혼자 먼 길을 나설 나이가 아니다';
  return null; // 노잣돈이 없어도 품을 팔며 걷거나 상단에 끼어 갈 수 있다
};
// 그 사람이 사는 고을. 이름난 사람은 그해의 자리(LIFE.REACH.seat), 나머지는 적힌 집. 모르면 null
GO.where = function (P, n) {
  if (!n) return null; if (has(n, ['배우자']) && !n.apart && !n.captive && (n.home == null || n.home === P.home || n.home === P.place)) return P.road ? P.road.from : n.home || P.place;
  if (n.v2id && R.home && R.home(n.v2id)) { const s = R.seat(n.v2id, P.year, P); if (s) return s; }
  if (n.home && place(n.home)) return n.home;
  const f = n.fid && LIFE.facDef(n.fid); if (f && f.at && !n.far && P.member && P.member.fid === n.fid && place(f.at)) return f.at; // 같은 문중 사람은 본산에 산다
  if (!P.road && LIFE.CONT && LIFE.CONT.contact(P, n) === 'visit') return P.place;
  if (n.family && !n.apart && !n.far && P.home) return P.home;
  return f && f.at && !n.far ? f.at : null;
};
// 이 사람을 지금 찾아갈 수 있는가: { ok, kind: near 같은 고을 | trip 길을 나선다, at, why, foe }
GO.visit = function (P, n) {
  const no = why => ({ ok: false, why }); if (!P || !n || !P.alive || !(n.rels || []).length || n.beast) return no('');
  if (n.alive === false) return no(LIFE.REL && LIFE.REL.deathKnown && !LIFE.REL.deathKnown(P, n) ? '소식이 닿지 않는다' : '세상을 떠났다');
  if (n.missing) return no('어디에 있는지 모른다'); if (n.captive && !n.captiveWith) return no('붙잡혀 있어 만날 수 없다'); if (n.jail && P.year < n.jail) return no('옥에 갇혀 있다');
  if (n.age != null && n.age < 6) return no('아직 어리다'); if (P.age < 10) return no('어려서 혼자 못 간다');
  if (n.shun != null && P.year - n.shun < 3) return no('찾아오지 말라고 했다');
  const foe = has(n, ['원수']); if (!foe && (has(n, ['습격자', '추적자']) || n.cut && n.cut.m === 'hostile')) return no(has(n, ['추적자']) ? '나를 쫓는 사람이다' : has(n, ['습격자']) ? '나를 친 사람이다' : '발길을 끊은 사이다'); if (foe && P.age < 16) return no('아직 맞설 나이가 아니다');
  if (n.parted && !n.parted.met && ['road', 'seek', 'shut'].includes(n.parted.k) && P.year - n.parted.y < 4) return no('떠난 뒤로 소식이 없다');
  if (P.road) return no(P.road.visit === n.id ? '만나러 가는 길이다' : '길 위에 있다');
  if (!RP.visitsLeft(P)) return no('올해는 더 찾아갈 틈이 없다');
  const at = GO.where(P, n); if (!at) return no('어디 사는지 모른다');
  if (at === P.place) { P._visitAt = n.id; try { return (foe ? RP.canFace(P, n) : RP.canVisit(P, n)) ? { ok: true, kind: 'near', at, foe } : no(LIFE.V3 && STAY[LIFE.V3.stayWhy(P)] || (P.jail ? STAY.옥 : P.captivity ? STAY.포로 : '지금은 만날 수 없다')); } finally { P._visitAt = null; } }
  const why = GO.why(P, at); return why ? { ok: false, why, at } : { ok: true, kind: 'trip', at, foe };
};

// ---------- 고른다 ----------
// o: visit 찾아갈 사람, k 길의 이름(fast cheap ease own), ids와 by는 손수 짠 길, with 함께 갈 사람
GO.set = function (P, to, o = {}) {
  if (GO.why(P, to)) return false; const k = o.k || (o.horse ? 'fast' : null); if (k && k !== 'own') P.wayPref = k; P.rpWant = null; P.pendingTravel = to; P.pendingHow = { visit: o.visit || null, k: k || P.wayPref || null }; if (k === 'own') { P.pendingHow.ids = o.ids.slice(); P.pendingHow.by = o.by.slice(); } if (o.with && o.with.length) P.pendingHow.with = o.with.slice(); if (o.then) P.pendingHow.then = o.then; /* 닿은 뒤 그 고을 안에서 들를 곳(local.js) */ return true;
};
GO.pending = P => P.pendingTravel ? GO.plan(P, P.pendingTravel, howOf(P.pendingHow || {})) : null;
const howOf = h => ({ k: h.k || (h.horse ? 'fast' : null), ids: h.ids, by: h.by, with: h.with, round: !!h.visit });
GO.cancel = P => { P.pendingTravel = null; P.pendingHow = null; P.rpWant = null; };
GO.swap = (P, o) => { if (P.road && !P.road.back) { if (o.k && o.k !== 'own') P.wayPref = o.k; P.road.turn = null; P.road.swap = o.same ? null : { k: o.k, ids: o.ids || null, by: o.by || null }; } }; // 가는 방법을 바꾼다. 다음 달에 따른다
GO.turn = (P, how) => { if (P.road) P.road.turn = P.road.turn === how ? null : how; }; // back 되돌아간다, stay 여기서 머문다. 다음 달에 따른다
LIFE.travelTo = (P, pid) => GO.set(P, pid);
RP.want = function (P, id, o = {}) { // 인연 탭과 지도의 「찾아간다」. 같은 고을이면 이달에, 멀면 길을 나선다
  const n = P.bonds.find(b => b.id === +id), v = n && GO.visit(P, n); if (!v || !v.ok) return false;
  if (v.kind === 'trip') return GO.set(P, v.at, Object.assign({}, o, { visit: n.id })); GO.cancel(P); P.rpWant = n.id; return true;
};
// 얼굴을 마주하는 동안에는 집이 어디로 적혀 있든 만난 것이다(engine/relationships/continuity.js contact)
const visitNow = RP.visitNow;
RP.visitNow = function* (P) {
  const n = P.bonds.find(b => b.id === P.rpWant), at = n && GO.where(P, n); if (n && P._visitAt == null && at && at !== P.place) { P.rpWant = null; say(P, `${J(n.name, '을를')} 찾아갔지만 그사이 다른 고을로 옮긴 뒤였다.`, 'muted'); return; }
  const was = P._visitAt; if (n) P._visitAt = n.id; try { yield* visitNow(P); } finally { P._visitAt = was == null ? null : was; }
};

// ---------- 길 위의 글 ----------
const SEASON = m => m <= 3 ? '봄' : m <= 6 ? '여름' : m <= 9 ? '가을' : '겨울';
const LINE = {
  봄: ['{at}의 나루에서 배를 기다리며 하루를 보냈다. 강물이 아직 찼다.', '{at}에서 신을 새로 샀다. 떠날 때 신은 것은 바닥이 다 닳아 있었다.', '{at}에 닿을 무렵 보리가 무릎까지 자라 있었다.'],
  여름: ['{at}에 닿기 전에 비를 만났다. 헛간에서 이틀을 잤다.', '한낮에는 걷지 않았다. 새벽에 나서 해가 높아지면 {at}의 나무 그늘에서 쉬었다.', '{at}의 우물가에서 물통을 채웠다. 물을 길어 준 아이가 어디로 가느냐고 물었다.'],
  가을: ['{at}의 들에는 벼를 베는 사람이 많았다. 물 한 그릇을 얻어 마시고 지나왔다.', '{at}에 장이 서 있었다. 볶은 콩을 한 봉지 사서 걸으며 먹었다.', '{at}에서 같은 쪽으로 가는 봇짐장수를 만나 사흘을 함께 걸었다.'],
  겨울: ['{at}의 주막에 손님이 많아 부엌 옆에서 잤다. 그 자리가 제일 따뜻했다.', '눈이 와서 {at}에서 사흘을 묵었다. 주인은 방값을 하루치만 받았다.', '{at}을 지날 때 손이 곱아 짐을 두 번 떨어뜨렸다.'],
  산: ['{at}의 고개를 넘는 데 하루가 꼬박 걸렸다. 내려오는 길이 더 힘들었다.', '{at}에서 길을 물었다. 나무꾼은 사람 다니는 길과 짐승 다니는 길을 따로 일러 주었다.'],
  물: ['{at}에서 배를 탔다. 이틀을 앉아서 갔다.', '{at}의 뱃사공은 물살이 세다며 저녁까지 배를 띄우지 않았다.'],
  새외: ['{at}을 지나고부터는 물값이 술값보다 비쌌다.', '{at}의 바람은 하루 종일 한쪽에서만 불었다. 저녁에 보니 한쪽 뺨만 터 있었다.'],
  말: ['{at}에서 말에게 콩을 먹였다. 나는 그다음에 먹었다.', '{at}의 역참에서 말을 갈았다. 새 말은 자꾸 오던 길을 돌아보았다.'],
};
const put = (P, t, at) => t.replace(/\{at\}(을|의|에서|에|는|이)?/g, (m, j) => j === '을' ? J(nm(at), '을를') : j === '는' ? J(nm(at), '은는') : j === '이' ? J(nm(at), '이가') : nm(at) + (j || ''));
const nowWay = X => X.by[Math.min(X.k, X.by.length - 1)] || 'walk';
function roadLine(P, X) {
  const t = (place(P.place) || {}).t, m = nowWay(X), w = m === 'boat' && W.water(X.ids[X.k], X.ids[X.k + 1] || X.ids[X.k - 1]), own = m === 'boat' ? G.WAY_LINES[w ? w.k : '강'] : G.WAY_LINES[m] || (m === 'horse' ? LINE.말 : null);
  const l = own && P.R() < 0.75 ? own : m === 'boat' ? LINE[SEASON(P.month || 1)].slice(0, 1) : ['산', '관문'].includes(t) && P.R() < 0.6 ? LINE.산 : t === '새외' && P.R() < 0.7 ? LINE.새외 : LINE[SEASON(P.month || 1)];
  const seen = P.roadSeen = P.roadSeen || [], left = l.filter(x => !seen.includes(x)), pick = (left.length ? left : l)[Math.floor(P.R() * (left.length ? left.length : l.length))]; seen.push(pick); if (seen.length > 14) seen.shift(); return put(P, pick, P.place);
}

// ---------- 떠나고, 걷고, 닿는다 ----------
// 떠나기 전에 곁에 있던 사람들의 사는 곳을 적어 둔다. 적어 두지 않으면 내가 가는 고을마다 그 사람이 따라와 있는 셈이 된다
const anchor = P => { for (const n of P.bonds) if (n.alive !== false && n.home == null && !n.v2id && !n.beast && n.id !== P.comp && !has(n, ['배우자', '수하']) && GO.where(P, n) === P.place) n.home = P.place; };
const hop = (P, id) => { if (P.place !== id) I().moveTo(P, id); };
const era = P => { P.era = I().eraOf(P); };
function lay(P, pl, o) { // 길 하나를 편다. pl은 GO.plan이 돌려준 것
  return P.road = Object.assign({ from: P.place, to: pl.to, ids: pl.ids.slice(), by: pl.by.slice(), cum: pl.cum.slice(), tm: pl.tm.slice(), T: pl.T, d: pl.d, at: 0, k: 0, mo: Math.max(1, pl.mo), done: 0, since: P.year * 12 + (P.month || 1), rest: 0, told: 0, turn: null, visit: null, home: null, how: pl.k || null, paid: pl.cost || 0, work: !!pl.work, with: [] }, o);
}
const old = X => { if (X.by && X.tm) return X; X.by = X.ids.slice(1).map(() => X.horse ? 'horse' : 'walk'); X.T = X.mo; X.tm = X.cum.map(c => X.d ? c / X.d * X.mo : 0); X.with = X.with || []; X.how = X.horse ? 'fast' : null; return X; }; // 구간이 없던 때의 저장
// 온 길을 되짚어 간다. 삯은 떠날 때 이미 챙겼다. 내려온 강은 거슬러 오른다
function backLay(P, X0, to, o) {
  const X = X0.go ? Object.assign({}, X0, { ids: X0.go.concat(X0.ids.slice(1)), by: X0.goBy.concat(X0.by) }) : X0, ids = X.ids.slice(0, X.ids.indexOf(P.place) + 1).reverse(), by = X.by.slice(0, ids.length - 1).reverse(), keep = P.wealth; let pl = null;
  if (ids.length > 1 && ids[ids.length - 1] === to) { P.wealth = 1e9; try { pl = GO.own(P, ids, by, { with: X.with }); } finally { P.wealth = keep; } }
  pl = pl || GO.plan(P, to, { with: X.with }); return lay(P, pl, Object.assign({ back: true, since: X.since, with: X.with, how: X.how, paid: 0 }, o));
}
const wayWord = pl => pl.mo < 1 && !pl.by.includes('light') ? '' : W.say(pl);
GO.start = function* (P) {
  const to = P.pendingTravel, h = P.pendingHow || {}; P.pendingTravel = null; P.pendingHow = null; if (!to || !place(to) || to === P.place) return;
  const why = GO.why(P, to), n = h.visit && P.bonds.find(b => b.id === h.visit); if (why) { say(P, `${n ? `${J(n.name, '을를')} 만나러` : J(nm(to), '으로')} 떠나려던 길은 미루었다. ${why}.`, 'muted'); return; }
  const pl = GO.plan(P, to, howOf(h)), cost = Math.min(P.wealth, pl.cost), mo = pl.mo, mates = (h.with || adultOf(P)).map(id => P.bonds.find(b => b.id === id)).filter(Boolean); P.wealth -= cost; anchor(P); const from = P.place, fee = pl.work ? ' 노잣돈이 모자라 품을 팔며 가기로 했다.' : cost >= 0.05 ? ` 노잣돈으로 ${J(I().money(cost), '을를')} 챙겼다.` : '', withW = mates.length ? `${J(mates.map(x => x.name).join(', '), '과와')} 함께 ` : '';
  if (mo < 1) { // 이웃 고을은 이달 안에 다녀온다
    hop(P, to); era(P); if (!n) { say(P, `${withW}${wayWord(pl) ? wayWord(pl) + ' ' : ''}며칠을 가 ${nm(to)}에 닿았다.${fee}`); near(P, mates, to); settle(P); after(P, h.then); return; }
    say(P, `${J(n.name, '을를')} 만나러 ${withW}${nm(to)}까지 며칠 길을 갔다.${fee}`); near(P, mates, null); yield* meet(P, n.id); if (P.alive && !P.road && P.place === to) { hop(P, from); era(P); } return;
  }
  if (P._sayLater) P._sayLater = P._sayLater.filter(x => ['world', 'rumor', 'big'].includes(x.cls)); // 집에 있었으면 들었을 말들은 두고 떠난다
  lay(P, pl, { visit: n ? n.id : null, home: n ? from : null, with: mates.map(x => x.id), then: n ? null : h.then || null });
  say(P, `${n ? `${J(n.name, '을를')} 만나러 ${J(nm(to), '으로')}` : J(nm(to), '으로')} ${withW}길을 나섰다. ${wayWord(pl)} 가는 ${GO.road(mo)}이다.${fee}`); I().addAch(P, '길 떠나기');
};
GO.month = function* (P) { // 달마다 한 걸음(engine/life.js year). 길이 끝나면 P.road가 비거나 돌아오는 길로 바뀐다
  let X = P.road; if (!X) return; old(X);
  if (P.jail || P.captivity) { P.road = null; return; } // 길에서 붙잡혔다
  if (X.turn === 'stay') { P.road = null; say(P, `${nm(P.place)}에 짐을 풀었다. 더 가지 않기로 했다.`); settle(P); return; }
  if (X.turn === 'back' && !X.back) { X.turn = null; const to = X.home || X.from; if (P.place === to || X.at <= 0) { P.road = null; hop(P, to); era(P); say(P, '멀리 가지 못하고 발길을 돌렸다.', 'muted'); return; } say(P, `${nm(P.place)}에서 발길을 돌렸다.`, 'muted'); backLay(P, X, to); return; }
  if (X.swap && X.back) X.swap = null; if (X.swap) { const o = X.swap; X.swap = null; X = change(P, X, o, '') || X; }
  if ((P.hurt || 0) >= 2 && X.rest < 3 && ['walk', 'horse', 'camel', 'light'].includes(nowWay(X))) { P.roadMo.e = (P.roadMo.e || 0) + 1; if (!X.rest) say(P, `더 걸을 수 없어 ${nm(P.place)}에서 몸을 추슬렀다.`, 'muted'); X.rest++; return; }
  X = snag(P, X); { const m = nowWay(X), L = m === 'light' && W.light(P); if (L && L.a) { P.qi = Math.max(0, (P.qi || 0) * 0.95); L.a.sung = Math.min(Math.max(L.a.sung, I().sungCap(P, L.a) / 12 * I().artMax(L.a.def)), L.a.sung + I().artMax(L.a.def) / 90); } P.roadMo.e = (P.roadMo.e || 0) + (G.WAYS[m] || {}).idle; } // 배와 마차에서는 책을 보고 숨을 고를 틈이 있다
  X.done++; const k0 = X.k, t = X.done >= X.mo ? X.T : (X.t0 || 0) + (X.T - (X.t0 || 0)) * X.done / X.mo; while (X.k < X.ids.length - 1 && X.tm[X.k + 1] <= t + 0.01) X.k++; X.at = X.k >= X.ids.length - 1 ? X.d : Math.min(X.d, X.cum[X.k] + (X.cum[X.k + 1] - X.cum[X.k]) * Math.max(0, Math.min(1, (t - X.tm[X.k]) / Math.max(0.01, X.tm[X.k + 1] - X.tm[X.k]))));
  if (X.done < X.mo) { hop(P, X.ids[Math.min(X.k, X.ids.length - 2)]); era(P); const i = X.by.findIndex((m, q) => q > 0 && q > k0 && q <= X.k && m !== X.by[q - 1]); if (!X.back && X.mo >= 2 && X.told < (X.mo >= 5 ? 2 : 1) && X.k > 0 && (i > 0 || X.done >= X.mo * (X.told ? 0.7 : 0.4))) { X.told++; say(P, i > 0 ? turnLine(P, X.ids[i], X.by[i - 1], X.by[i]) : roadLine(P, X), 'muted'); } return; }
  hop(P, X.to); era(P); P.road = null; const took = GO.word(Math.max(1, P.year * 12 + (P.month || 1) - X.since));
  kin(P, X); if (X.back) { say(P, `온 길을 되짚어 ${nm(X.to)}에 돌아왔다. 떠난 지 ${took} 만이었다.`); return; }
  if (!X.visit) { say(P, `${nm(X.to)}에 닿았다. 떠난 지 ${took} 만이었다.`); settle(P); after(P, X.then); return; }
  yield* reach(P, X);
};
// 갈아타는 자리의 한 줄
const OFF = { boat: '배에서 내려', horse: '말을 돌려주고', camel: '낙타를 돌려주고', cart: '마차를 보내고', cara: '상단과 헤어져', light: '경공을 거두고', walk: '' }, ON = { boat: '배를 탔다', horse: '말을 빌렸다', camel: '낙타를 빌렸다', cart: '마차를 빌렸다', cara: '상단에 끼었다', light: '산등성이로 올랐다', walk: '걷기 시작했다' };
// 내 말로 가는 길에는 빌리고 돌려주는 일이 없다(steed.js)
const mine = (P, m) => { const s = P.steed; return s && s.with && (m === 'horse' || m === 'cart' && s.cart) ? s.n : ''; };
const turnLine = (P, id, a, b) => { const x = mine(P, a), y = mine(P, b), off = x ? (y ? '' : `${x}에서 내려`) : OFF[a], on = y ? (b === 'cart' ? `${y}에게 수레를 메웠다` : `${y} 등에 올랐다`) : ON[b]; return `${nm(id)}에서 ${off ? off + ' ' : ''}${on}.`; };
// 지금 있는 고을에서 남은 길을 다시 짠다. 쓰지 않은 삯은 여섯 푼만 돌려받는다
function change(P, X, o, why) {
  const left = X.paid * (X.visit ? 0.5 : 1) * Math.max(0, 1 - X.tm[X.k] / Math.max(0.01, X.T)) * 0.6, keep = X.visit ? X.paid * 0.5 : 0; P.wealth += left; const pl = o.ids ? GO.own(P, o.ids, o.by, { with: X.with }) : W.best(P, X.to, o.k || 'mid', { with: X.with, ban: o.ban }); if (!pl || pl.none || pl.short || pl.ids[0] !== P.place) { P.wealth -= left; return null; }
  P.wealth = Math.max(0, P.wealth - pl.cost); const f = X.k < X.ids.length - 1 && pl.ids[1] === X.ids[X.k + 1] ? Math.max(0, Math.min(0.95, (X.at - X.cum[X.k]) / Math.max(0.01, X.cum[X.k + 1] - X.cum[X.k]))) : 0, t0 = f * pl.tm[1], nx = lay(P, pl, { t0, at: f * pl.cum[1], then: X.then || null, mo: Math.max(1, Math.round(pl.T - t0)), from: X.from, visit: X.visit, home: X.home, since: X.since, with: X.with, told: X.told, rest: X.rest, snag: X.snag, how: o.k || X.how, paid: pl.cost + keep, go: (X.go || [X.ids[0]]).concat(X.ids.slice(1, X.k + 1)), goBy: (X.goBy || []).concat(X.by.slice(0, X.k)) });
  say(P, `${why || `${nm(P.place)}에서 가는 방법을 바꾸었다.`} 남은 길은 ${W.say(pl)} ${GO.word(nx.mo)} 더 간다.${pl.work ? ' 노잣돈이 떨어져 품을 팔며 간다.' : ''}`, 'act'); return nx;
}
// 도중에 탈것을 버리게 되는 일. 한 길에 많아야 한 번이다. 물음은 띄우지 않고 남은 길을 다시 짠 뒤 알린다. 마음에 들지 않으면 화면에서 바꾼다
function snag(P, X) {
  const m = nowWay(X), a = X.ids[X.k], b = X.ids[X.k + 1], w = b && m === 'boat' && W.water(a, b), mo = P.month || 1; let why = null, ban = null;
  if (X.back && X.mo - X.done < 2 || !b) return X;
  if (w && w.ice && w.ice.includes(mo)) [why, ban] = ['얼음', 'boat']; else if ((P.hurt || 0) >= 1 && ['light', 'horse'].includes(m) && X.rest) [why, ban] = ['몸', m]; else if (!X.snag && X.done >= 1) { const p = { horse: 0.07, camel: 0.05, cart: 0.06, cara: 0.03 }[m] || (w && w.k === '강' && mo >= 6 && mo <= 8 ? 0.14 : 0); if (p && P.R() < p) [why, ban] = [m === 'boat' ? '물' : m, m]; }
  if (!why) return X; const nx = change(P, X, { k: why === '몸' ? 'ease' : X.how && X.how !== 'own' ? X.how : 'mid', ban: [ban] }, put(P, G.WAY_SNAGS[why], P.place)); if (!nx) return X; nx.snag = 1; if (X.back) { nx.back = true; nx.paid = 0; } return nx;
}
// 길을 함께 걸은 사람. 옮겨 가는 길이면 그 사람의 집도 옮긴다
function near(P, l, to) { for (const n of l) { n.bond = Math.min(100, (n.bond || 0) + 2); if (to && !has(n, ['배우자'])) n.home = to; } }
function kin(P, X) { const l = (X.with || []).map(id => P.bonds.find(b => b.id === id)).filter(n => n && n.alive !== false); if (l.length) near(P, l, X.visit ? null : X.back ? null : X.to); }
GO.here = (P, n) => !P.road || n.id === P.comp || (P.road.with || []).includes(n.id) || GO.where(P, n) === P.place && P.place !== P.road.from; // 길 위에서 부르면 올 수 있는 사람
// 쫓는 사람의 눈을 피하는 정도(engine/life.js year). 배와 상단에 섞이거나 산을 넘으면 찾기 어렵다
GO.hide = P => P.road ? (G.WAYS[nowWay(old(P.road))] || {}).hide || 0 : 0;
const after = (P, then) => { if (then && LIFE.LOC) LIFE.LOC.arrive(P, then); };
function settle(P) { era(P); for (const x of (P.era && P.era.local) || []) say(P, x + '.', 'world'); if (LIFE.E && LIFE.E.arrive) LIFE.E.arrive(P); }
const homeward = (P, X) => { if (P.alive && !P.road && !P.jail && !P.captivity && X.home && X.home !== P.place) backLay(P, X, X.home); };
function* meet(P, id) { P._visitAt = id; P.rpWant = id; try { yield* RP.visitNow(P); } finally { P._visitAt = null; } }
function* reach(P, X) { // 찾아간 사람의 집 앞
  const n = P.bonds.find(b => b.id === X.visit), here = nm(P.place); if (!n) { homeward(P, X); return; }
  if (n.alive === false) { n.deathKnown = true; say(P, `${here}에 닿았다. ${n.name}의 집 대문에는 흰 등이 걸려 있었다. 상을 치른 지 얼마나 되었는지 묻고, 무덤이 어디인지 물었다.`, 'bond'); homeward(P, X); return; }
  const at = GO.where(P, n);
  if (at !== P.place) { // 가 보니 없다
    const far = at && !GO.why(P, at), pl = far && GO.plan(P, at), o = [['돌아간다', `온 길로 ${GO.word(Math.max(1, X.mo))}`]]; if (far && pl) o.push([`${J(nm(at), '으로')} 따라간다`, pl.mo < 1 ? '며칠이면 닿는다' : GO.road(pl.mo)]); o.push([`${here}에 머문다`, '']);
    const text = `${here}에 닿았지만 ${J(n.name, '은는')} 없었다. ${at ? `이웃이 ${J(nm(at), '으로')} 갔다고 일러 주었다.` : '어디로 갔는지 아는 사람이 없었다.'}`;
    const i = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '엇갈린 걸음', text, noVar: true, month: P.month, options: o }; say(P, text, 'bond'); say(P, `▸ ${o[i][0]}`, 'pick');
    if (o[i][0] === '돌아간다') homeward(P, X); else if (i === o.length - 1) settle(P); else { P.pendingTravel = at; P.pendingHow = { visit: n.id, k: X.how === 'own' ? null : X.how, with: X.with }; const home = X.home; yield* GO.start(P); if (P.road && P.road.visit) P.road.home = home; else if (P.alive && !P.road && P.place !== home) homeward(P, X); }
    return;
  }
  say(P, `${here}에 닿았다. 떠난 지 ${GO.word(Math.max(1, P.year * 12 + (P.month || 1) - X.since))} 만이었다.`); yield* meet(P, n.id); homeward(P, X);
}
// 한 해에 길 위에서 보낸 달만큼 그해의 수련과 일이 준다(engine/life.js year 끝). 걸으며 하는 수련이 조금은 남는다
GO.tithe = function (P, cnt) { const m = P.roadMo && P.roadMo.y === P.year ? P.roadMo.e == null ? P.roadMo.n : P.roadMo.e : 0; if (m < 2) return cnt; const k = 1 - 0.8 * Math.min(12, m) / 12, o = {}; for (const x in cnt) o[x] = typeof cnt[x] === 'number' && x !== '유람' ? Math.round(cnt[x] * k * 10) / 10 : cnt[x]; return o; };
GO.count = P => { if (!P.roadMo || P.roadMo.y !== P.year) P.roadMo = { y: P.year, n: 0, e: 0 }; P.roadMo.n++; };
// 화면: 지금 걷고 있는 길
GO.view = function (P) { const X = P.road; if (!X) return null; old(X); const n = X.visit && P.bonds.find(b => b.id === X.visit); return { ids: X.ids, by: X.by, cum: X.cum, d: X.d, at: X.at, k: X.k, to: X.to, back: !!X.back, way: nowWay(X), who: n || null, left: Math.max(1, X.mo - X.done), word: GO.word(Math.max(1, X.mo - X.done)), next: X.ids[Math.min(X.ids.length - 1, X.k + 1)], turn: X.turn, swap: X.swap || null, home: X.home, place: P.place, work: X.work, with: (X.with || []).map(id => P.bonds.find(b => b.id === id)).filter(Boolean) }; };
})(typeof window !== 'undefined' ? window : globalThis);
