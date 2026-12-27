// 까닭 문(2026-12-26). 남의 집 일이 하필 나에게 오려면 이어진 끈이 있어야 한다(docs/rules/events.md 「온 까닭」의 세 물음).
// 재 보니 세계 사건(src/engine/world/worldevents.js)에서 처음 보는 높은 사람이 상관없는 나를 불러 서찰·독·복수·혼약을 맡기는 일이 까닭 없는 물음의 큰 몫이었다.
// 글로 까닭을 지어 붙이지 않는다. 끈이 없으면 그 일은 나에게 오지 않고 세상 소식으로만 흐른다.
// CAUSE.tied(P, 사람들, 소속들): 끈이 있으면 그 이름(내 소속·아는 사이·은원·내 이름·내 일), 없으면 null
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const C = LIFE.CAUSE = { stats: { pass: {}, shut: {} } };
const THIN = /^(아는 사람|제안자|습격자|단골)$/;
const close = b => b.alive !== false && ((b.rels || []).some(r => !THIN.test(r)) || Math.abs(b.bond || 0) >= 15);
C.tied = function (P, people, fids) {
  const F = new Set((fids || []).filter(Boolean)); for (const p of people || []) if (p && p.fid) F.add(p.fid);
  if (P.member && F.has(P.member.fid) || P.force && P.force.wid && F.has(P.force.wid)) return '내 소속';
  const ids = new Set((people || []).filter(Boolean).map(p => p.id).filter(x => x != null));
  if ((P.wgTies || []).some(t => ids.has(t.pid))) return '은원';
  if ((P.bonds || []).some(b => b.wp != null && ids.has(b.wp) && close(b))) return '아는 사이';
  if ((P.bonds || []).some(b => b.fid && F.has(b.fid) && close(b))) return '그 집에 아는 사람';
  return null;
};
const job = (P, re) => re.test(String(P.career || '')) || re.test(LIFE.careerDef && P.career ? (LIFE.careerDef(P.career) || {}).n || '' : '');
const named = P => (LIFE._in.stageOf ? LIFE._in.stageOf(P.fame) : 0) >= 2;
// 세계 사건 가운데 사람이 나를 짚어 찾아오는 것. 값은 끈 말고도 되는 까닭
const SOUGHT = {
  'arc.heir.woundedHeir': P => job(P, /의원|약|medic|doctor|heal/), 'arc.heir.newHead': P => job(P, /객잔|점소이|inn/), 'arc.feud.hireBlade': named,
  'bond.sworn.warning': null, 'bond.sworn.avenge': null, 'bond.wed.unwilling': null, 'bond.wed.dowry': null, 'bond.love.rival': null, 'bond.love.truce': null, 'bond.love.elder': null,
  'bond.ally.slight': named, 'bond.ally.aid': null, 'bond.ally.envoy': null, 'bond.grudge.recruit': named, 'bond.grudge.duel': named, 'bond.grudge.poison': P => job(P, /객잔|점소이|주루|숙수|inn|cook/),
  'bond.exile.return': null, 'bond.exile.price': null, 'core.wtie.love.letter': null,
};
C.sought = id => id in SOUGHT;
C.world = function (P, d, x) {
  if (!(d.id in SOUGHT) || x.on === 'later') return true;
  if (d.id === 'bond.grudge.poison') return !!SOUGHT[d.id](P); // 「네가 일하는 객잔」에서 일하는 사람에게만 맞는 말이다
  const people = [x.p, x.p1, x.p2, x.pa, x.pb, x.me, x.foe], w = C.tied(P, people, [x.A && x.A.id, x.B && x.B.id, x.F1 && x.F1.id, x.F2 && x.F2.id]) || (SOUGHT[d.id] && SOUGHT[d.id](P) ? '내 이름이나 내 일' : null);
  const s = C.stats[w ? 'pass' : 'shut']; s[d.id] = (s[d.id] || 0) + 1; return !!w;
};
})(typeof window !== 'undefined' ? window : globalThis);
