// 길 위의 탈것(말 · 낙타 · 마차 · 배). 말(체스말) 뒤나 앞에 그린다. 무엇을 타는지는 엔진의 길(P.trip.way, v2/data/ways.js)이 정하고 v4/flow.js가 m.ride에 적는다
//  V4.ride.back(c, m, X, Y, h) 사람보다 먼저 그릴 것 · V4.ride.front(...) 사람 위에 그릴 것 · V4.ride.up[종류] 사람이 올라앉는 높이(키의 배수)
// 고을 안(m.pack)에서는 덜 눕힌다. 선 말이 치켜 선 것처럼 보였다
// 길은 화면에서 비스듬히 뻗으므로 옆모습을 그 기울기만큼 눕혀 그린다. 칸 지도의 집들과 같은 먹선과 두 톤으로 칠한다
(function (G) {
'use strict';
const V4 = G.V4 = G.V4 || {}, R = V4.ride = { up: { horse: .5, camel: .66, cart: .42, boat: .06 }, lane: { boat: 8 } };
const INK = '#4a3220', TONE = { horse: ['#8a5a35', '#6f4527', '#3a2618'], camel: ['#c39a62', '#a67f4a', '#6b4d2b'] }, COAT = [TONE.horse, ['#4b4348', '#37323a', '#221d22'], ['#e9e2d4', '#cfc6b5', '#a99d8a'], ['#a3a19c', '#86847f', '#55524e'], ['#c79a55', '#a87e40', '#5d4222']]; /* 내 말의 털빛은 m.coat */
// 가는 쪽. 멈추면 마지막으로 가던 쪽을 본다
const way = m => { const y9 = m.face9 == null ? m.yaw : m.face9 /* 화면에서 본 쪽 */, s = Math.sin(y9), k = Math.cos(y9); if (Math.abs(s) > .12) m.rx = s > 0 ? 1 : -1; m.ry = k >= -.05 ? 1 : -1; return [m.rx || 1, m.ry]; };
const set = (c, m, X, Y, h) => { const [a, b] = way(m), u = h / 100; c.save(); c.transform(a * u, b * (m.pack ? .2 : .42) * u, 0, u, X, Y); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 3.2; };
const blob = (c, p, f) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) c.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); c.closePath(); c.fillStyle = f; c.fill(); c.stroke(); };
const leg = (c, x, y, l, a, w, f) => { const kx = x + Math.sin(a) * l * .5, ky = y + Math.cos(a) * l * .5, b = a * .3 - (a > 0 ? 0 : .35 * -a), ex = kx + Math.sin(b) * l * .5, ey = ky + Math.cos(b) * l * .5; for (const [s, k] of [[INK, w + 5], [f, w]]) { c.strokeStyle = s; c.lineWidth = k; c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.lineTo(ex, ey); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 3.2; };
const beast = (c, m, kind, dx = 0) => { const [A, B, D] = kind === 'horse' && COAT[m.coat] || TONE[kind], t = m.path || m.push && !m.idle ? m.ph / 8 * Math.PI * 2 : null, s = k => t == null ? 0 : Math.sin(t + k) * .5, tall = kind === 'camel' ? 12 : 0, y = -52 - tall, bob = t == null ? 0 : Math.sin(t * 2) * 1.4; c.save(); c.translate(dx, bob);
  leg(c, 34, y + 12, 38 + tall, s(0), 7, B); leg(c, -34, y + 12, 38 + tall, s(3.1), 8, B);
  c.beginPath(); c.moveTo(-46, y - 8); c.quadraticCurveTo(-66, y + 2, -60, y + 34); c.quadraticCurveTo(-52, y + 20, -44, y + 6); c.fillStyle = D; c.fill(); c.stroke();
  if (kind === 'camel') { blob(c, [38, y + 8, 62, y + 14, 66, y - 22, 66, y - 34, 74, y - 34, 90, y - 34, 90, y - 26, 88, y - 20, 76, y - 20, 78, y + 22, 40, y + 22], A); blob(c, [-48, y, -44, y - 14, -28, y - 14, -20, y - 40, -8, y - 14, 0, y - 10, 8, y - 14, 20, y - 38, 30, y - 12, 50, y - 8, 48, y + 10, 40, y + 24, 0, y + 24, -46, y + 24, -48, y], A); }
  else { blob(c, [34, y - 10, 52, y - 22, 58, y - 44, 64, y - 54, 72, y - 48, 88, y - 36, 90, y - 28, 86, y - 20, 74, y - 26, 66, y, 44, y + 14], A); c.beginPath(); c.moveTo(32, y - 10); c.quadraticCurveTo(46, y - 26, 56, y - 52); c.lineTo(63, y - 50); c.quadraticCurveTo(54, y - 22, 40, y - 4); c.closePath(); c.fillStyle = D; c.fill(); c.stroke(); blob(c, [-48, y + 2, -48, y - 14, -26, y - 13, 0, y - 6, 26, y - 13, 50, y - 14, 50, y + 4, 46, y + 22, 24, y + 20, 0, y + 24, -24, y + 20, -46, y + 22, -48, y + 2], A); }
  leg(c, 26, y + 12, 38 + tall, s(3.1), 8, A); leg(c, -26, y + 12, 38 + tall, s(0), 9, A); c.fillStyle = INK; c.beginPath(); c.arc(kind === 'camel' ? 76 : 71, y - (kind === 'camel' ? 28 : 40), 2, 0, 7); c.fill(); c.restore(); };
const saddle = (c, y) => { blob(c, [-16, y - 13, 0, y - 6, 17, y - 13, 20, y, 16, y + 13, 0, y + 17, -15, y + 13, -20, y, -16, y - 13], '#a5352a'); c.strokeStyle = '#e2b659'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, y + 9); c.quadraticCurveTo(0, y + 13, 15, y + 9); c.stroke(); };
const wheel = (c, m, x, r) => { const t = (m.ph || 0) * .5; c.fillStyle = '#b98a54'; c.beginPath(); c.arc(x, -r, r, 0, 7); c.fill(); c.stroke(); c.lineWidth = 2.4; for (let i = 0; i < 4; i++) { const a = t + i * Math.PI / 4; c.beginPath(); c.moveTo(x - Math.cos(a) * r, -r - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, -r + Math.sin(a) * r); c.stroke(); } c.lineWidth = 3.2; c.fillStyle = '#7a5230'; c.beginPath(); c.arc(x, -r, 5, 0, 7); c.fill(); c.stroke(); };
R.back = (c, m, X, Y, h) => { set(c, m, X, Y, h); const k = m.ride;
  if (k === 'horse' || k === 'camel') beast(c, m, k);
  else if (k === 'cart') { beast(c, m, 'horse', 128); c.lineWidth = 5; c.beginPath(); c.moveTo(30, -34); c.lineTo(112, -44); c.stroke(); c.lineWidth = 3.2; blob(c, [-62, -36, -62, -112, -54, -118, -6, -132, 40, -118, 46, -112, 46, -36], '#5f3f28'); }
  else if (k === 'boat') { c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(0, 8, 112, 12, 0, 0, 7); c.fill(); blob(c, [-96, -26, -70, -4, 0, -6, 70, -4, 104, -30, 60, -18, 0, -18, -60, -18, -96, -26], '#7a5230'); }
  c.restore(); };
R.front = (c, m, X, Y, h) => { set(c, m, X, Y, h); const k = m.ride;
  if (k === 'horse') saddle(c, -52); else if (k === 'camel') saddle(c, -66);
  else if (k === 'cart') { blob(c, [-64, -60, 0, -58, 48, -60, 50, -46, 48, -30, 0, -28, -64, -30, -66, -46, -64, -60], '#9c6b3e'); for (const x of [-34, -8, 20]) { c.lineWidth = 2; c.beginPath(); c.moveTo(x, -58); c.lineTo(x, -30); c.stroke(); } c.lineWidth = 3.2; for (const x of [-60, 44]) { c.beginPath(); c.moveTo(x, -58); c.lineTo(x, -114); c.stroke(); } blob(c, [-78, -106, -60, -128, -6, -146, 44, -128, 62, -106, -8, -114, -78, -106], '#d8b06a'); wheel(c, m, -10, 25); }
  else if (k === 'boat') { blob(c, [-98, -28, -78, 10, 0, 12, 78, 10, 108, -34, 64, -8, 0, -8, -64, -8, -98, -28], '#a8773f'); c.lineWidth = 2; c.beginPath(); c.moveTo(-74, -2); c.quadraticCurveTo(0, 4, 78, -4); c.stroke(); const t = m.path ? Math.sin((m.ph || 0) / 8 * Math.PI * 2) * 8 : 0; c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(-52, -48); c.lineTo(-104 + t, 20); c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#d9b67c'; c.stroke(); }
  c.restore(); };
})(typeof window !== 'undefined' ? window : globalThis);
