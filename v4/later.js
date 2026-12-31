// 미룬 대답(2026-12-31 사용자: 선택을 미룬다는 선택지도 필요하다). 한 생의 방향을 바꾸는 물음에만 둔다: 성인식의 진로, 문파와 세력의 영입, 자리, 혼담, 진산제자.
// 미루면 물은 사람이 몇 달 뒤 같은 일을 다시 물으러 온다. 두 번까지 기다리고, 그 뒤로는 그 사람이 제 갈 길을 간다. 미룬 동안은 하던 대로 산다.
// 적는 자리: engine/life.js의 각 물음이 LIFE.LATER.put을 부른다. 여는 자리: v4/scene.js가 달이 바뀔 때 LIFE.LATER.due를 본다. 다시 묻는 글은 LIFE.LATER.ask[k](P, d)이 쓴다
(function (G) {
'use strict';
const LIFE = G.LIFE, V4 = G.V4 = G.V4 || {}; if (!LIFE) return;
const L = LIFE.LATER = { ask: {}, T: '조금 더 생각해 보겠다고 한다', MAX: 2 };
const now = P => P.year * 12 + (P.month || 1);
// 아직 더 미룰 수 있는가. 처음 묻는 자리면 d가 없다
L.can = (P, d) => !!P.walks && !P.auto && ((d && d.n9) || 0) < L.MAX;
L.put = (P, k, d, months) => { P.later = (P.later || []).filter(x => x.k !== k); P.later.push({ k, at: now(P) + months, d: Object.assign({}, d, { n9: ((d && d.n9) || 0) + 1 }) }); };
// 갇혔거나 길 위이거나 크게 다친 동안에는 물으러 오지 않는다
L.due = P => { if (!P.later || !P.later.length || P.auto || P.jail || P.captivity || P.closed || P.road || P.chain || (P.hurt || 0) >= 3) return null; return P.later.find(x => x.at <= now(P) && L.ask[x.k]) || null; };
L.run = function* (P, x) { P.later = P.later.filter(y => y !== x); yield* L.ask[x.k](P, x.d); };
Object.assign(L.ask, LIFE._late);
V4.later = L;
})(typeof window !== 'undefined' ? window : globalThis);
