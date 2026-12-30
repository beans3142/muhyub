// 사람이 아닌, 지도 위에 서거나 움직이는 것. 무대(v4/stage.js)가 사람과 같은 차례로 그린다
//  S.add({ thing: '통나무', … })  V4.things[이름](c, m, X, Y, k, iso)  X·Y 화면의 발밑, k 지도 한 픽셀이 화면 몇 픽셀인가, iso(x, y, z) 지도의 칸을 지도 픽셀로
(function (G) {
'use strict';
const V4 = G.V4 = G.V4 || {}, T = V4.things = {};
// 길을 막은 통나무. across면 길을 가로지르고, 치우면 길 따라 눕는다
T.통나무 = (c, m, X, Y, k, iso) => { const o = iso(m.x, m.y, 0), a = m.across ? iso(m.x, m.y - 1.5, 0) : iso(m.x - 1.3, m.y, 0), b = m.across ? iso(m.x, m.y + 1.6, 0) : iso(m.x + 1.4, m.y, 0), A = [X + (a[0] - o[0]) * k, Y + (a[1] - o[1]) * k], B = [X + (b[0] - o[0]) * k, Y + (b[1] - o[1]) * k], r = 5 * k, [L, R] = A[0] < B[0] ? [A, B] : [B, A], n = Math.atan2(R[1] - L[1], R[0] - L[0]), len = Math.hypot(R[0] - L[0], R[1] - L[1]); c.save(); c.translate(L[0], L[1] - r * .8); c.rotate(n); c.fillStyle = 'rgba(34,24,14,.3)'; c.beginPath(); c.ellipse(len / 2, r * 1.05, len / 2 + r * .4, r * .6, 0, 0, 7); c.fill();
  const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#a87b4c'); g.addColorStop(.4, '#7d5732'); g.addColorStop(1, '#442c18'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -r); c.lineTo(len, -r * .86); c.ellipse(len, 0, r * .42, r * .86, 0, -Math.PI / 2, Math.PI / 2); c.lineTo(0, r); c.ellipse(0, 0, r * .46, r, 0, Math.PI / 2, -Math.PI / 2); c.fill();
  c.strokeStyle = 'rgba(48,30,16,.55)'; c.lineWidth = Math.max(.6, k * .8); for (let i = 0; i < 9; i++) { const x = len * (.08 + i * .1), y = r * (((i * 37) % 13) / 13 * 1.3 - .65); c.beginPath(); c.moveTo(x, y); c.lineTo(x + len * .09, y + r * .06); c.stroke(); }
  c.fillStyle = '#d9b077'; c.beginPath(); c.ellipse(0, 0, r * .46, r, 0, 0, 7); c.fill(); c.strokeStyle = '#9a6f3f'; for (const q of [.72, .42, .15]) { c.beginPath(); c.ellipse(0, 0, r * .46 * q, r * q, 0, 0, 7); c.stroke(); }
  c.fillStyle = '#6b4a2b'; for (const [x, d] of [[.3, -1], [.62, -1], [.8, -1]]) { c.beginPath(); c.moveTo(len * x, d * r * .8); c.lineTo(len * x + r * .35, d * r * 1.75); c.lineTo(len * x + r * .8, d * r * 1.7); c.lineTo(len * x + r * .85, d * r * .8); c.fill(); } c.fillStyle = '#6f8a4a'; c.beginPath(); c.ellipse(len * .47, -r * .72, r * 1.2, r * .3, 0, 0, 7); c.fill(); c.restore(); };
})(window);
