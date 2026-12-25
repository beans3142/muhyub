// 지역과 영향 범위(2026-12-25 사용자: 지역마다 사람과 세력을 심어 두고, 문명처럼 서로의 영향력이 맞닿을 때 자연스럽게 만난다).
// 세상 사람과 세력은 저마다 자리(place)와 영향 범위(지도 거리)를 갖는다. 범위는 경지·직책·이름값이 오를수록 넓어진다.
// 내 범위와 저쪽 범위가 맞닿으면 서로 만날 수 있다. 닿지 않으면 소문이나 서신으로만 안다.
// 쓰는 곳: 주연 사건(v2/engine/leadev.js), 사이드 스토리(v2/engine/side.js). 설계는 docs/side-stories.md.
// 지도 거리의 어림: 화산에서 낙양 23, 숭산 41, 무당 59, 무창 100, 성도 122, 천산 290.
(function (G) {
'use strict';
const LIFE = G.LIFE, V2 = G.V2, I = () => LIFE._in; if (!LIFE || !V2) return;
const R = LIFE.REACH = {};
const PERSON = {}; for (const p of (G.V2_PEOPLE || []).concat(G.V2_PEERS || [])) if (!PERSON[p.id]) PERSON[p.id] = p;
const PEER = new Set((G.V2_PEERS || []).map(p => p.id));
const place = id => (G.PLACES2 || {})[id] || null;
R.dist = (a, b) => { const p = place(a), q = place(b); return p && q ? Math.hypot(p.x - q.x, p.y - q.y) : Infinity; };

// ---------- 자리 ----------
// 문파의 자리와 다른 곳에 사는 사람. 해마다 바뀌면 [그해부터, 곳]을 차례로 적는다
const SEAT = { pr_dang_somi: [[0, 'chengdu'], [1518, 'wuchang']], pr_bang_soyeon: [[0, 'luoyang']] };
// 전쟁 동안 교의 사람들은 동관 쪽 전선에 나와 있다
const FRONT = { demon: [1512, 1517, 'tongguan'] };
R.seat = function (id, y) {
  const p = PERSON[id]; if (!p) return null;
  if (SEAT[id]) return SEAT[id].filter(s => s[0] <= y).pop()[1];
  const w = FRONT[p.fid]; if (w && y >= w[0] && y <= w[1]) return w[2];
  const f = p.fid && LIFE.facDef(p.fid); return (f && f.at) || p.at || null;
};

// ---------- 범위 ----------
const TOP = /장문|방장|가주|교주|궁주|방주|맹주|총표파자|련주|문주|채주/, HIGH = /태상|장로|원로|당주|각주|호법|좌사|우사/;
const base = realm => 10 + 7 * (realm || 0);
R.of = function (id, y) {
  const p = PERSON[id]; if (!p) return 0; const age = y - p.born; if (age < 12) return 8;
  const realm = (PEER.has(id) ? V2.peerRealm(p, y) : V2.realmAt(p, y)) || 0, seat = age >= 30 ? String(p.seat || '').split('.')[0] : '';
  return base(realm) + (TOP.test(seat) ? 15 : HIGH.test(seat) ? 8 : 0);
};
R.mine = function (P) {
  if (P.age < 12) return 8;
  const m = P.member, st = LIFE.stageOf ? LIFE.stageOf(Math.max(P.fame || 0, P.infamy || 0)) : 0;
  return base(P.realm) + (m ? 3 * Math.min(5, m.rank || 0) : 0) + 5 * Math.min(6, st || 0) + (P.force || (I().isHead && I().isHead(P)) ? 15 : 0);
};
// 세력의 범위: 명망이 큰 문파일수록 먼 곳 일에도 사람을 보낸다
R.fac = f => f ? 20 + 25 * (f.prestige || 0) : 0;

// ---------- 닿는가 ----------
R.touch = (P, id) => R.dist(P.place, R.seat(id, P.year)) <= R.mine(P) + R.of(id, P.year);
// 내가(또는 내 문파가) 그 땅의 일에 불려 갈 만한가
R.covers = function (P, at) {
  if (R.dist(P.place, at) <= 15 + R.mine(P)) return true;
  const f = P.member && !P.flags.ronin && LIFE.facDef(P.member.fid); return !!(f && f.at && R.dist(f.at, at) <= R.fac(f));
};
// 그 땅에 이름이 닿아 있는 사람들. 사이드 스토리에서 누가 올지 고를 때 쓴다
R.at = function (P, at) {
  const X = P.world && P.world.v2, out = [];
  for (const id in PERSON) { const p = PERSON[id], q = X && X.people && X.people[id]; if (p.born > P.year - 15 || (q && q.diedY != null) || (p.died && p.died < P.year)) continue;
    const d = R.dist(R.seat(id, P.year), at), r = R.of(id, P.year); if (d <= r) out.push({ id, p, d, r }); }
  return out.sort((a, b) => b.r - a.r);
};

// ---------- 먼 길 ----------
// 범위가 닿지 않는 벗을 만나러 내가 나선다. 스물 남짓한 정이 있거나, 떠돌며 사는 몸이거나, 이 자리의 사람에게만 쓴 대본일 때다
const LOOSE = P => P.plan === '강호 유람' || !!P.flags.ronin || !P.member && !P.force;
const FAC_CASE = /소속:|시작:/;
R.leadMode = function (P, id, e, n, kase) { // 'near' | 'trip' | null
  if (['home', 'front', 'letter'].includes(e.at) || e.yb || e.dead || e.reg) return 'near';
  if (P.chain && P.chain.id === 'war') return 'near';
  const same = P.member && PERSON[id] && PERSON[id].fid === P.member.fid;
  if (same || n && ((n.rels || []).some(r => ['배우자', '수하'].includes(r)) || n.home === P.place) || R.touch(P, id)) return 'near';
  if (P.age < 15) return null;
  const T = P.v2.trip = P.v2.trip || { last: -99, by: {} };
  if (P.year - T.last < 2 || P.year - (T.by[id] == null ? -99 : T.by[id]) < 4) return null;
  if (kase && FAC_CASE.test(kase.if || '')) return 'trip';
  if (e.first) return LOOSE(P) && P.age >= 17 ? 'trip' : null;
  return n && (n.bond || 0) >= 25 ? 'trip' : null;
};
R.noteTrip = (P, id) => { const T = P.v2.trip = P.v2.trip || { last: -99, by: {} }; T.last = P.year; T.by[id] = P.year; };
const LINES = {
  sect: ['사문의 서신을 전하러 {to}까지 갔다. 심부름은 사흘 만에 끝났고, 돌아갈 날까지 며칠이 남았다.', '{to}에서 물건을 받아 오라는 명이 있었다. 물건이 늦어져 그곳에 며칠 묵게 되었다.', '윗사람에게 말미를 얻어 {to}까지 갔다. 보고 싶은 사람이 있다고 하니 더 묻지 않았다.'],
  loose: ['떠돌던 길이 {to}에 닿았다. 며칠 쉬어 가기로 했다.', '일거리를 따라 {to}까지 왔다. 일이 끝나고도 바로 떠나지 않았다.', '{to}로 가는 장사꾼 무리에 끼어 보름을 걸었다.'],
  work: ['거래할 일이 있어 {to}까지 갔다. 흥정이 일찍 끝나 하루가 비었다.', '{to}에 볼일이 생겨 집을 비웠다. 온 김에 아는 얼굴을 찾아보기로 했다.'],
};
R.tripLine = function (P, id) {
  const p = place(R.seat(id, P.year)), to = p ? `${p.r} ${p.n}` : '먼 고을', k = P.member && !P.flags.ronin ? 'sect' : P.career || P.force ? 'work' : 'loose', l = LINES[k];
  return l[Math.floor(P.R() * l.length)].replace(/\{to\}(으로|로)?/g, (m, j) => j ? I().J(to, '으로') : to);
};
})(typeof window !== 'undefined' ? window : globalThis);
