// 고을의 단계에서 나는 일을 나에게 보낸다(2026-12-29). 글 v2/data/front_sits.js, 판세 v2/engine/world/front.js, 장면은 v2/engine/activities/hearsay.js가 돌린다. 검사 tools/checks/check_frontev.cjs
//  내가 사는 고을과 활동 범위 안의 고을만 장면이 된다(L5). 산문 안에 살면 사문을 거쳐 오는 것(inn)만 온다(W1). 한 해에 하나
(function (G) {
'use strict';
const LIFE = G.LIFE, FR = LIFE && LIFE.FRONT, H = LIFE && LIFE.HEAR, A = LIFE && LIFE.LAND, S = G.FRONT_SITS, D = G.FRONT; if (!FR || !H || !S) return;
const place = id => G.PLACES2[id], dist = (a, b) => LIFE.REACH.dist(a, b), HOT = ['에워쌈', '넘어감', '되찾음'];
const facOf = P => P.member && !P.flags.ronin ? LIFE.facDef(P.member.fid) || null : null;
// 노리는 쪽 사람인가. 교는 마도 세력, 사도련은 련에 든 문파
const theirs = (P, by) => { const f = facOf(P); return !!f && (by === 'demon' ? f.t === '마' : f.t === '사'); };
FR.theirs = theirs;
// 이 장면이 지금 이 고을에 맞는가
function fits(P, s, at, e) {
  const X = P.world.v2, W = X.fr, F = s.front; if (F.eye != null || !e) return false;
  if (!F.st.includes(e.st) || F.by && F.by !== e.by || F.ter && !F.ter.includes(FR.terrain(at)) || F.way && e.way !== F.way) return false;
  if ((F.view === '그쪽') !== theirs(P, e.by)) return false;
  if (F.aim && !D.AIM.some(a => F.aim.includes(a.id) && a.towns.some(t => t.split(':')[0] === at))) return false;
  if (F.unset && W.turn && W.turn[F.unset] === 1) return false; if (F.cage && !(W.cage && !W.cage.out && W.cage.p === at)) return false; if (F.who && !F.who(P)) return false;
  return H.open(P, s) || !!(s.inn && LIFE.indoors(P) && H.open(P, Object.assign({}, s, { order: true })));
}
// 어느 고을까지 내 일인가. 0 사는 고을과 이웃 · 1 부름을 받아 가는 곳 · 2 명을 받아 가는 곳
const near = (P, far) => far === 2 ? 400 : far === 1 ? Math.max(60, LIFE.SPHERE ? LIFE.SPHERE.stretch(P, [30, 40, 60, 90]) : 60) : LIFE.SPHERE ? LIFE.SPHERE.stretch(P, [8, 14, 26, 40]) : 14;
FR.scenes = function (P) {
  const X = P.world && P.world.v2, W = X && X.fr; if (!W || !A.map().at[P.place]) return []; const inn = LIFE.indoors(P), l = [];
  for (const at in W.t) { const e = W.t[at], d = dist(at, P.place); if (!A.map().at[at] || !A.map().at[at].vil.length) continue; for (const s of S) if ((!inn || s.inn) && d <= near(P, s.far || 0) && fits(P, s, at, e)) l.push({ s, at, w: (at === P.place ? 3 : 1) * (HOT.includes(e.st) ? 1.5 : 1) * (s.front.cage || s.front.aim ? 1.6 : 1) * (((P.v2.frLast || {})[e.st] || -9) >= P.year - 1 ? 0.35 : 1) }); }
  if (!inn) for (const by of ['demon']) { const n = FR.eye(P, by), s = !theirs(P, by) && S.filter(x => x.front.eye != null && x.front.by === by).find(x => (P.v2.hear && P.v2.hear.done || {})[x.id] == null); if (s && n >= s.front.eye && H.open(P, s)) { const m = (W.mine || []).slice(-1)[0]; l.push({ s, at: P.place, tell: m && m.p, w: 6 }); } }
  return l;
};
const word = by => by === 'demon' ? '교' : '사도련';
FR.vars = function (P, x) {
  const at = x.tell || x.at, e = P.world.v2.fr.t[at], r = A.map().at[at].road.filter(k => ['성', '진', '관문'].includes(place(k).t) && !((P.world.v2.fr.t[k] || {}).st === '넘어감')).sort((a, b) => dist(a, at) - dist(b, at))[0];
  return { foe: word(e ? e.by : 'demon'), need: D.NEED[FR.terrain(at)], next: r ? place(r).n : '이웃 고을', town: place(at).n };
};
const year0 = FR.year; FR.year = function (P) {
  year0(P); if (!P.alive || P.age < 15 || P.captivity || P.jail || P.closed || !P.v2 || !P.world || !P.world.v2 || P.v2.queue.some(q => ['hear', 'side'].includes(q.k)) || LIFE.DIR && LIFE.DIR.tale(P)) return;
  const l = FR.scenes(P); if (!l.length) return; const X = P.world.v2, h = k => A.hash(`${X.seed}|${P.seed}|${P.year}|고을일|${k}`), own = l.some(x => x.at === P.place); if (h('올까') > (own ? 0.8 : 0.5)) return;
  let r = h('무엇') * l.reduce((a, x) => a + x.w, 0), hit = l[0]; for (const x of l) if ((r -= x.w) < 0) { hit = x; break; } const V = A.map().at[hit.at].vil, e = X.fr.t[hit.at], S0 = e ? [3, 6, 9, 11][e.since % 4] : 3;
  if (e) (P.v2.frLast = P.v2.frLast || {})[e.st] = P.year;
  P.v2.queue.push({ k: 'hear', id: hit.s.id, at: { town: hit.at, vil: V[Math.floor(h('마을') * V.length)], truth: null }, vars: FR.vars(P, hit), y: P.year, mo: Math.min(12, Math.max((P.month || 1) + 1, e && Math.floor(e.since / 4) === P.year ? S0 + 1 : 2 + Math.floor(h('달') * 8))) });
};
})(typeof window !== 'undefined' ? window : globalThis);
