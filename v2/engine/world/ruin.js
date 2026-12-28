// 난리가 지나간 자리. 자료는 v2/data/ruin.js, 그림은 ui/ruinart.js
//  LIFE.RUIN.fac(P, id)     그 문파의 지금 { s: 불탐·폐허·다시, y 지난 햇수 } 또는 null. 멸문한 문파는 마흔 해 동안 폐허로 남는다
//  LIFE.RUIN.realm(P, id)   산속 나라 · LIFE.RUIN.town(P, id) 고을 · LIFE.RUIN.vil(P, v) 마을 { id, town }
//  LIFE.RUIN.hit(P, key)    내가 겪은 난리를 적는다. key는 「p:고을」이나 마을 이름표. P.v2.land.burn에 남는다
(function (G) {
'use strict';
const LIFE = G.LIFE, D = G.RUIN, A = LIFE && LIFE.LAND; if (!A || !D) return;
const R = LIFE.RUIN = {}, fired = P => P.world && P.world.v2 && P.world.v2.firedSet || {}, stage = (y, T) => y < 0 ? null : y <= T.불탐 ? { s: '불탐', y } : y <= T.폐허 ? { s: '폐허', y } : y <= T.다시 ? { s: '다시', y } : null;
const last = (P, k, id) => { let b = null; for (const e of D.EV) if ((e[k] || []).includes && (e[k] || []).includes(id) && fired(P)[e.ev] != null && fired(P)[e.ev] <= P.year && (!b || fired(P)[e.ev] > b.y)) b = { y: fired(P)[e.ev], e }; return b; };
const of = (P, k, id) => { const b = last(P, k, id); if (!b) return null; if (b.e.end) { const z = fired(P)[b.e.end]; return z == null || z > P.year ? stage(Math.min(P.year - b.y, D.YEAR.폐허), D.YEAR) : stage(P.year - z + D.YEAR.폐허 + 1, D.YEAR); } return stage(P.year - b.y, D.YEAR); };
R.fac = function (P, id) {
  if (!P || !P.v2) return null; const w = P.world && P.world.F && P.world.F[id];
  if (w && !w.alive && w.state === '멸문') { const L = P.world.leaders && P.world.leaders[id], y = L && L.length ? L[L.length - 1].to : null, n = y == null ? 99 : P.year - y; return n < 0 || n > 40 ? null : { s: '폐허', y: n, gone: true }; }
  return of(P, 'fac', id);
};
R.realm = (P, id) => P && P.v2 ? of(P, 'realm', id) : null;
const burn = P => A.st(P).burn || {}, own = (P, k) => burn(P)[k] != null ? stage(P.year - burn(P)[k], D.TOWN_YEAR) : null, worse = (a, b) => !a ? b : !b ? a : a.y <= b.y ? a : b;
R.town = (P, id) => { if (!P || !P.v2) return null; const b = last(P, 'town', id); return worse(own(P, 'p:' + id), b && stage(P.year - b.y, D.TOWN_YEAR)); };
// 싸움이 지나간 고을의 둘레 마을은 셋에 하나꼴로 탔다. 어느 마을인지는 세계마다 정해져 있다
R.vil = function (P, v) {
  if (!P || !P.v2 || !v) return null; let out = own(P, v.id); const T = own(P, 'p:' + v.town); if (T && A.hash(`${P.seed}|탄마을|${v.id}`) < .36) out = worse(out, T);
  for (const e of D.EV) { const y = fired(P)[e.ev], at = e.vil === true ? e.town : e.vil || []; if (y == null || y > P.year || !at.includes(v.town) || A.hash(`${P.world.v2.seed}|탄마을|${e.ev}|${v.id}`) > .36) continue; out = worse(out, stage(P.year - y, D.TOWN_YEAR)); }
  return out;
};
R.hit = (P, key) => { if (P && P.v2 && key) { const l = A.st(P); (l.burn = l.burn || {})[key] = P.year; } };
R.say = (k, r) => r ? D.SAY[k][r.s] : '';
})(typeof window !== 'undefined' ? window : globalThis);
