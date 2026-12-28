// 위에서 비스듬히 내려다본 지붕과 벽(2026-12-28 사용자: 「위에서 보는 조감 그런 느낌」, 「마을도 그렇고」). 지도의 모든 건물이 이 붓을 같이 쓴다
// 본뜬 것: 북경 사합원 모형, 곤명 옛 거리의 지붕, 청명상하도. 지붕 윗면이 크게 보이고 앞벽과 오른쪽 옆벽은 얇게 보인다. 뒤로 갈수록 오른쪽 위로 물러난다
//  BIRD.K                      뒤로 한 자 갈 때 오른쪽으로 밀리는 길이
//  BIRD.roof(e, r, y, h, o)    옆으로 누운 지붕. e 처마 반너비, r 용마루 반너비, y 앞 처마, h 앞 지붕면의 높이. o: { x, tip 처마 끝 들림, sag 처마 배, soft 초가처럼 둥글게, lines }
//      → { back, left, right, front, ribs, hips, ridge, top } 획의 글자. 뒤에서 앞의 순서로 그린다
//  BIRD.side(x, y, w, L, h, rh, o)  앞뒤로 길게 누운 채 { wall, gable, right, left, ribs, ridge }
//  BIRD.flank(x, y, h, D)      오른쪽 옆벽
//  BIRD.slab(x0, x1, y, D)     바닥이나 평평한 지붕
(function (G) {
'use strict';
const K = .34, n = v => { const q = Math.abs(v) < 5 ? (+v).toFixed(3) : (+v).toFixed(1); return q.includes('.') ? q.replace(/\.?0+$/, '') : q; }, pt = (x, y) => `${n(x)} ${n(y)}`;
const roof = (e, r, y, h, o = {}) => { const X = o.x || 0, t = o.tip == null ? h * .16 : o.tip, c = o.sag == null ? h * .05 : o.sag, d = h * .62, s = K * d, yr = y - h, yb = y - d * 2, L = X - e, R = X + e, l = X - r + s, q = X + r + s, bl = L + s * 2, br = R + s * 2, g = o.soft ? -.1 : .09, m = (a, b, u, v, k) => pt(a + (u - a) * .5, b + (v - b) * .5 + h * k), hip = e - r > s * 1.25;
  const front = `M${pt(L, y - t)}Q${pt(X - e * .84, y + c)} ${pt(X - e * .58, y + c)}H${n(X + e * .58)}Q${pt(X + e * .84, y + c)} ${pt(R, y - t)}Q${m(R, y - t, q, yr, g)} ${pt(q, yr)}H${n(l)}Q${m(L, y - t, l, yr, g)} ${pt(L, y - t)}Z`;
  const m1 = o.lines || Math.max(3, Math.round(e * 2 / (h * .3))); let ribs = ''; for (let i = 1; i < m1; i++) { const u = i / m1 * 2 - 1; ribs += `M${pt(X + s + u * r, yr)}L${pt(X + u * e * .94, y + c * .4)}`; }
  return { back: `M${pt(l, yr)}H${n(q)}L${pt(br, yb - t * .5)}H${n(bl)}Z`, left: hip ? `M${pt(L, y - t)}Q${m(L, y - t, l, yr, g)} ${pt(l, yr)}L${pt(bl, yb - t * .5)}Z` : '', right: `M${pt(R, y - t)}Q${m(R, y - t, q, yr, g)} ${pt(q, yr)}L${pt(br, yb - t * .5)}Q${pt(R + s * 1.1, y - d)} ${pt(R, y - t)}Z`, front, ribs, hips: `M${pt(L, y - t)}Q${m(L, y - t, l, yr, g)} ${pt(l, yr)}M${pt(R, y - t)}Q${m(R, y - t, q, yr, g)} ${pt(q, yr)}`, ridge: `M${pt(l - h * .07, yr - h * .13)}L${pt(l, yr)}H${n(q)}L${pt(q + h * .07, yr - h * .13)}`, top: yb, hip }; };
const side = (x, y, w, L, h, rh, o = {}) => { const e = w / 2 + (o.over == null ? w * .1 : o.over), a = o.over == null ? w * .1 : o.over, dx = K * (L + a), y0 = y + a * .5, zr = y0 - h - rh, ze = y0 - h, W = w / 2; let ribs = ''; const m = Math.max(3, Math.round(L / (w * .2))); for (let i = 1; i < m; i++) { const u = i / m, X = x + dx * u, Y = -(L + a) * u; ribs += `M${pt(X - e, ze + Y)}L${pt(X, zr + Y)}L${pt(X + e, ze + Y)}`; }
  return { wall: `M${pt(x + W, y)}L${pt(x + W + K * L, y - L)}V${n(y - L - h)}L${pt(x + W, y - h)}Z`, gable: `M${pt(x - W, y)}V${n(y - h)}L${pt(x, y - h - rh * .94)}L${pt(x + W, y - h)}V${n(y)}Z`, right: `M${pt(x + e, ze)}L${pt(x, zr)}L${pt(x + dx, zr - L - a)}L${pt(x + e + dx, ze - L - a)}Z`, left: `M${pt(x - e, ze)}L${pt(x, zr)}L${pt(x + dx, zr - L - a)}L${pt(x - e + dx, ze - L - a)}Z`, ribs, ridge: `M${pt(x, zr)}L${pt(x + dx, zr - L - a)}`, top: zr - L - a }; };
const flank = (x, y, h, D) => `M${pt(x, y)}L${pt(x + K * D, y - D)}V${n(y - D - h)}L${pt(x, y - h)}Z`, slab = (x0, x1, y, D) => `M${pt(x0, y)}H${n(x1)}L${pt(x1 + K * D, y - D)}H${n(x0 + K * D)}Z`;
const mix = (a, b, t) => { const h = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), x = h(a), y = h(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
G.BIRD = { K, roof, side, flank, slab, mix, n };
})(typeof window !== 'undefined' ? window : globalThis);
