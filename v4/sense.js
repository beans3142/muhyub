// 보고 듣는 것(2026-12-31 사용자: 화면 말고 위치, 작업 중 여부, 대화 가능, 벽 이런 것을 다 고려해야 한다). 설계: docs/design/world/v4-react.md
//  V4.sense.los(a, b)      두 자리 사이가 트였나. 키보다 높은 담과 집이 막는다. 울타리, 수레, 나무는 막지 않는다
//  V4.sense.at(m, v, k)    그 사람이 v의 일을 { see 보았나, hear 들었나 }. 집 안에 든 사람은 모른다
//  V4.sense.job(m)         지금 무엇을 하고 있나. '' 한가 · '자리' 좌판이나 문을 지켜 떠나지 못한다 · '지킴' 순라꾼과 보초 · '일행' 무리와 함께 간다 · '바쁨' 말을 나누거나 사건 중이다
// 화면 안에 있는지는 묻지 않는다. 화면 밖에서도 가까우면 듣고, 화면에 보여도 담 너머면 못 본다
(G => { 'use strict'; const V4 = G.V4 = G.V4 || {}, N = V4.sense = {}, S = () => V4.stage;
N.los = (a, b) => { const g = S().grid(); if (!g || !g.veil) return true; const n = g.n, W = g.veil, d = Math.hypot(b.x - a.x, b.y - a.y), k = Math.max(1, Math.ceil(d / .16)); let i = Math.floor(a.x), j = Math.floor(a.y); const ei = Math.floor(b.x), ej = Math.floor(b.y), side = (x, y, u, v) => u > x ? W[x * n + y] & 1 : u < x ? W[u * n + y] & 1 : v > y ? W[x * n + y] & 2 : v < y ? W[x * n + v] & 2 : 0;
  for (let q = 1; q <= k; q++) { const x = Math.floor(a.x + (b.x - a.x) * q / k), y = Math.floor(a.y + (b.y - a.y) * q / k); if (x === i && y === j) continue; if (x < 0 || y < 0 || x >= n || y >= n) return false; if (x !== i && y !== j) { /* 모서리를 지날 때는 어느 쪽으로든 트여 있으면 보인다 */ if ((side(i, j, x, j) || side(x, j, x, y)) && (side(i, j, i, y) || side(i, y, x, y))) return false; } else if (side(i, j, x, y)) return false; if (W[x * n + y] & 4 && !(x === ei && y === ej)) return false; i = x; j = y; } return true; };
// 소리가 닿는 데와 눈이 닿는 데. 칸으로 잰다(한 칸이 두어 걸음). 담을 사이에 두면 소리가 반쯤 준다
N.FAR = { 언성: [11, 9], 주먹: [15, 13], 칼: [17, 19], 시신: [9, 0], 쓰러짐: [11, 7], 도둑: [15, 16], 울음: [11, 12], 비명: [16, 20] };
N.at = (m, v, k) => { const [s, h] = N.FAR[k] || [10, 8], d = S().near(m, v); if (m.dim === .001 || m.bye || d > Math.max(s, h)) return { see: false, hear: false, d }; const open = N.los(m, v); return { see: open && d <= s, hear: d <= (open ? h : h * .55), d }; };
N.job = m => m.busy || m.re9 || m.lieTo || m.scn || m.guide || V4.chat && V4.chat.open && V4.chat.who === m ? '바쁨' : m.guard || m.post && V4.chase && V4.chase.duty(m) ? '지킴' : m.vend || m.stall || m.fst || m.fix ? '자리' : m.band || m.troop || m.kind === 'mate' ? '일행' : '';
N.person = m => !m.beast && !m.thing && !m.fauna && !m.me && /^(kid|man|woman|old|monk|mart|sect|shop|stall|agent|guard|post|band)$/.test(m.kind || '');
})(typeof window !== 'undefined' ? window : globalThis);
