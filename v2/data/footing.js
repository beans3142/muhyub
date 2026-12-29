// 집이 서는 땅(2026-12-29 사용자: 「대부분이 근본적 문제해결이 아닌 땜질같아서 근본적 해결법 고안」). 땅이 먼저 있고 집은 제게 맞는 땅에만 선다
//  need 평지(적지 않으면 평지) · 벼랑(파고들 벼랑 면이 있어야 한다). 맞는 땅이 없으면 instead로 바꾸어 세운다
//  rise 사람이 쌓은 돌대의 높이가 너비의 몇 할을 넘지 못하나 · edge 돌대가 집보다 양옆으로 더 나와야 하는 몫 · over 집끼리 터가 겹쳐도 되는 몫
// 그림은 ui/footing.js, 지키는지 보는 것은 tools/checks/check_footing.cjs다. 설계 docs/design/world/v2-footing.md
(function (G) {
'use strict';
G.FOOTING = { need: { 토굴: '벼랑' }, instead: { 토굴: '흙집' }, rise: .3, edge: .04, over: .22 };
})(typeof window !== 'undefined' ? window : globalThis);
