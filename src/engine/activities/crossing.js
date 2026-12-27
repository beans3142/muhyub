// 마주침(2026-12-26 사용자: 「플레이어처럼 이벤트 겪고 플레이어랑 이벤트 등으로 자연스레 마주침(비무나 흉적 추적 등..)」, 「본인에게 닥친 이벤트도 다 저런 성향으로 간다」).
// 인연들도 저마다 흉적을 쫓고, 겨루고, 남의 일에 끼어든다(src/engine/systems/growth.js의 한 해). 그 일을 하는 자리에 내가 있으면 만난다.
//  - 만날 까닭이 있어야 한다: 함께 다니거나, 한솥밥을 먹거나, 이웃 고을이거나, 두 사람이 다니는 땅이 겹치거나, 내가 들은 현상금의 흉적을 그 사람도 쫓는다
//  - 한 해에 한 번까지다. 결과는 그 사람의 몸과 성장 기록에도 남는다
//  - 놓친 흉적은 한두 해 뒤 다시 나타난다. 끝내 다시 만나지 못하면 그 사람이 혼자 매듭을 짓고 소식이 온다
// 글은 src/data/scenes/crossing.js의 G.LEAD_CROSS[id] = [{ id, k, t, if, bg, card, play }]. k: 추적 | 재등장 | 비무 | 구함. 대본 꼴은 leadev.js와 같고 {foe}는 흉적, {last}는 그 사람을 최근에 이긴 사람, {place}는 지금 고을이다
(function (G) {
'use strict';
const LIFE = G.LIFE, LV = LIFE && LIFE.LEV; if (!LV || !LIFE.REACH) return;
const C = LIFE.CROSS = {}, I = () => LIFE._in, NEAR = 25, HUNT = '흉적 현상금';
const st = P => P.v2.cx = P.v2.cx || { y: null, loose: [], n: {} }, now = P => P.year * 12 + (P.month || 0);
const free = P => P.alive && !P.jail && !P.captivity && !P.closed && P.plan !== '폐관' && P.age >= 15 && (P.hurt || 0) < 2 && P.realm >= 1 && !(P.chain && !P.chain.paused);
const bounty = P => (P.rumorQueue || []).find(r => r.kind === HUNT);
// 만날 까닭. 없으면 null
C.why = function (P, n) {
  const id = n.v2id, c = LIFE.D && LIFE.D.compOf ? LIFE.D.compOf(P) : null; if (c === n) return '동행';
  const away = LIFE.REACH.stay(P, id); if (away && ['치료', '전쟁'].includes(away.k)) return null;
  const same = P.member && n.fid === P.member.fid && !n.parted; if (same && !away) return '한솥';
  if (!same && LIFE.REACH.shut(P, id)) return null; // 산문 안에 있다
  if (LIFE.REACH.dist(P.place, LIFE.REACH.seat(id, P.year, P)) <= NEAR) return '이웃';
  return LIFE.REACH.touch(P, id) ? '길' : null; // 두 사람이 다니는 땅이 겹치면 길에서 만난다
};
const W = { 추적: 1.2, 비무: 1, 구함: 1.2, 재등장: 6 };
C.open = function (P, n, only) {
  const id = n.v2id, l = id && (G.LEAD_CROSS || {})[id]; if (!l || n.alive === false || n.captive || n.gone || (n.rels || []).includes('원수') || (n.bond || 0) < 0 || LV.door(P, n)) return [];
  const h = LIFE.GROW.hurtOf(P, n); if (h && h.lv >= 2) return []; const why = C.why(P, n); if (!why) return [];
  const s = P.v2.lv || { done: {} }, loose = st(P).loose.find(x => x.id === id && P.year > x.y), last = LIFE.GROW.lastLoss(P, n), plan = LIFE.GROW.planOf(P, n), c = LV.ctx(P, id, n);
  if (c.la < 16) return []; const tags = [why].concat(bounty(P) ? ['의뢰'] : [], last ? ['진적'] : []); c.tags = new Set(tags);
  return l.filter(e => (!only || e.id === only) && s.done[`${id}:마주침:${e.id}`] == null && (e.k !== '재등장' || loose) && (e.k !== '추적' || !st(P).loose.some(x => x.id === id)) && LV.test(c, e.if))
    .map(e => ({ n, e, tags, last, loose, w: W[e.k] * (e.k === '추적' && tags.includes('의뢰') ? 3 : 1) * (plan === '실전' && e.k !== '비무' ? 1.6 : 1) * (e.k === '비무' && last ? 1.8 : 1) * (why === '동행' ? 1.5 : why === '길' && P.plan !== '강호 유람' ? 0.6 : 1) }));
};
C.month = function (P, mo) {
  if (!P.v2 || !free(P) || mo >= 12) return; const S = st(P); if (S.y === P.year || P.v2.queue.some(q => q.k === 'cross') || LIFE.DIR && LIFE.DIR.thread && !LIFE.DIR.thread(P)) return;
  const l = (P.bonds || []).filter(b => b.v2id).flatMap(b => C.open(P, b)); if (!l.length) return;
  if (P.R() > (l.some(x => x.e.k === '재등장') ? 0.2 : bounty(P) ? 0.16 : 0.1)) return;
  let t = l.reduce((a, x) => a + x.w, 0) * P.R(); const x = l.find(x => (t -= x.w) <= 0) || l[0]; P.v2.queue.push({ k: 'cross', id: x.n.v2id, ev: x.e.id, y: P.year, mo: mo + 1 });
};
// 고을을 어지럽히는 흉적의 솜씨는 일류에서 절정 사이다. 내가 아직 낮으면 나와 비슷한 자가 걸린다
function villain(P) { const r = Math.max(1, Math.min(4, P.realm)), v = I().makeNpc(P, '수배된 흉적', [0, 0], { band: [Math.max(1, r - (P.realm > 4 ? 1 : 0)), r] }); v.men = 0; return v; }
C.scene = function* (P, q, mo) {
  const n = (P.bonds || []).find(b => b.v2id === q.id), x = n && free(P) && C.open(P, n, q.ev)[0]; if (!x) return; // 그사이 처지가 바뀌었으면 만나지 않는다
  const S = st(P), s = P.v2.lv, e = x.e, hunt = e.k === '추적' || e.k === '재등장', vil = !hunt ? null : e.k === '재등장' ? x.loose.vil : villain(P); S.y = P.year; P.month = mo; s.done[`${q.id}:마주침:${e.id}`] = P.year; n._lvY = P.year; (n.log = n.log || []).push(`${P.age}세 · ${e.t}`);
  const out = yield* LV.side(P, n, e, e.t, { tags: x.tags, vil, vars: { foe: vil ? vil.name : '', last: x.last || '', place: (G.PLACES2[P.place] || {}).n || '이 고을' } }); if (!P.alive) return;
  if (hunt) {
    S.loose = S.loose.filter(v => v.id !== q.id); if (out === '놓침') S.loose.push({ id: q.id, y: P.year, vil }); S.n[out || '지나침'] = (S.n[out || '지나침'] || 0) + 1;
    if (x.tags.includes('의뢰') && out && out !== '지나침') P.rumorQueue = P.rumorQueue.filter(r => r.kind !== HUNT); // 같은 자를 쫓던 일이다
  }
};
// 해마다: 다시 만나지 못한 흉적은 그 사람이 혼자 매듭을 짓는다
C.year = function (P) {
  if (!P.v2 || !P.alive) return; const S = st(P);
  for (const v of S.loose.slice()) { if (P.year - v.y < 5) continue; S.loose.splice(S.loose.indexOf(v), 1); const n = P.bonds.find(b => b.v2id === v.id); if (!n || n.alive === false) continue;
    LIFE.GROW.fought(P, n, { win: true, gap: 0, real: true, me: false }); I().say(P, `${I().J(n.name, '이가')} 그때 놓친 ${I().J(v.vil.name, '을를')} 끝내 찾아내 관아에 넘겼다는 소식이 왔다.`, 'bond', P.month); }
};
const f = LV.month; LV.month = function (P, mo) { C.month(P, mo); return f.call(LV, P, mo); };
const g = LV.year; LV.year = function (P) { C.year(P); if (LIFE.CF) LIFE.CF.year(P); return g.call(LV, P); };
})(typeof window !== 'undefined' ? window : globalThis);
