// 전쟁에서 살아 돌아온 사람은 화경 안에서 빨리 익는다(2026-12-24 사용자: 전쟁 직후에는 극에 오르기 더 쉽다. 현경은 어렵다).
// 까닭: 평시의 화경은 목숨을 걸 상대가 없어 완숙과 극 사이에서 수십 년을 보낸다. 전장은 그 상대를 해마다 만나게 한다. 그때 몸에 남은 것을 돌아와서 정리하는 몇 해가 가장 빠르다.
// 플레이어의 몫은 여기, NPC의 몫은 v2/engine/systems/growth.js가 같은 기준(LIFE.AW.YEARS, LIFE.AW.K)으로 센다. 화경에 드는 벽과 현경에 드는 벽에는 쓰지 않는다.
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const AW = LIFE.AW = { YEARS: 10, K: 5 };
const at = (X, ...ids) => { const l = ids.map(k => X.firedSet[k]).filter(y => y != null); return l.length ? Math.min(...l) : null; };
// 세상이 큰 전쟁 중인가. 1차는 낙양 휴전, 2차는 맹의 밤부터 결전까지다(v2/data/fall.js)
AW.on = X => !!X && !!X.firedSet && ((at(X, 'war1', 'war1_alt') != null && at(X, 'luoyang_truce', 'truce_alt') == null) || (at(X, 'night_out') != null && at(X, 'fall_out') == null));
// 해마다 한 번 부른다(engine/life.js practiceYear). 전쟁 중이면 그해 목숨을 걸고 싸웠는지 적고, 전쟁이 끝난 뒤면 익히는 빠르기의 곱을 돌려준다
AW.year = function (P) {
  const X = P.world && P.world.v2; if (!X || !X.firedSet) return 1;
  const f = P.flags.aw = P.flags.aw || { n: 0, y: null, c: (P.cnt || {}).생사결 || 0 }, c = (P.cnt || {}).생사결 || 0, fought = c > f.c || P.flags.warYear === P.year; f.c = c;
  if (AW.on(X)) { if (fought) { f.n++; f.y = P.year; } return 1; }
  return P.realm === 6 && f.n > 0 && P.year - f.y <= AW.YEARS ? AW.K : 1;
};
})(typeof window !== 'undefined' ? window : globalThis);
