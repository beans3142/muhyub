// 도심 한가운데에 솟는 큰 본전과 굵은 망루(2026-12-28 사용자의 그림: 굵은 망루가 선 성벽 안에 처마가 치켜 올라간 아주 큰 집 하나, 둘레에 작은 집들).
//  BLD.grand(꼴, 꾸밈, 열쇠)  꼴은 홑집·겹집·세층·쌍루·날개. 꾸밈은 { r 지붕, c 벽, f 깃발, a [무기와 물건] }. 폭 720이 한 채의 너비다
//  BLD.bastion(돌, 지붕, 깃발)  성벽 모서리의 굵은 둥근 망루
/* global BLD */
(function (G) {
'use strict';
const B = G.BLD; if (!B || !B._) return; const { p, ln, at, shade, stairs, flag, banner, lions, drum, sword, blade, spears, fists, cauldron, smoke, lantern, tower, make, cache, INK, RF, WL } = B._, f1 = n => (+n).toFixed(1);
// 휘어 오른 지붕. e 처마의 반너비, r 용마루의 반너비, h 높이, y 처마의 높이
const sweep = (e, r, h, y, c) => { const lift = e * .17, sag = e * .07, k = e * .8, t = y - h; let o = '', s = '';
  o += p(`M${f1(-k)} ${f1(y)}Q0 ${f1(y + sag * 2 + 16)} ${f1(k)} ${f1(y)}L${f1(k * .92)} ${f1(y + 18)}Q0 ${f1(y + sag * 2 + 30)} ${f1(-k * .92)} ${f1(y + 18)}Z`, c[2], 2.4);
  o += p(`M${f1(-r)} ${f1(t)}Q0 ${f1(t + 12)} ${f1(r)} ${f1(t)}Q${f1(e * .66)} ${f1(y - lift * .75)} ${f1(e * 1.04)} ${f1(y - lift * 1.35)}Q${f1(e * .98)} ${f1(y - lift * .1)} ${f1(k)} ${f1(y + 2)}Q0 ${f1(y + sag * 2 + 14)} ${f1(-k)} ${f1(y + 2)}Q${f1(-e * .98)} ${f1(y - lift * .1)} ${f1(-e * 1.04)} ${f1(y - lift * 1.35)}Q${f1(-e * .66)} ${f1(y - lift * .75)} ${f1(-r)} ${f1(t)}Z`, c[0], 3.4);
  for (let i = -9; i <= 9; i++) { const u = i / 10, d = (1 - u * u) * sag; s += `M${f1(u * r * .97)} ${f1(t + 10)}Q${f1(u * (r + (k - r) * .3))} ${f1(y - h * .42)} ${f1(u * k)} ${f1(y + d)}`; } o += ln(s, c[1], 2.2);
  o += ln(`M${f1(-k)} ${f1(y - 6)}Q0 ${f1(y + sag * 2 + 5)} ${f1(k)} ${f1(y - 6)}`, c[1], 4);
  for (const q of [-1, 1]) o += ln(`M${f1(q * r)} ${f1(t)}Q${f1(q * e * .64)} ${f1(y - lift * .85)} ${f1(q * e * 1.02)} ${f1(y - lift * 1.35)}`, c[1], 9) + p(`M${f1(q * (r - 14))} ${f1(t + 6)}L${f1(q * (r + 4))} ${f1(t + 6)}Q${f1(q * (r + 26))} ${f1(t - 14)} ${f1(q * (r + 8))} ${f1(t - 40)}Q${f1(q * (r + 6))} ${f1(t - 18)} ${f1(q * (r - 14))} ${f1(t - 8)}Z`, c[1], 2.4);
  return o + p(`M${f1(-r)} ${f1(t - 8)}Q0 ${f1(t + 4)} ${f1(r)} ${f1(t - 8)}V${f1(t + 7)}Q0 ${f1(t + 19)} ${f1(-r)} ${f1(t + 7)}Z`, c[1], 2.4); };
// 벽과 기둥. w 반너비, h 높이, y 바닥. 가운데 칸은 문이고 나머지는 살창이다
const body = (w, h, y, c, n, door) => { const s = w * 2 / n; let o = p(`M${f1(-w)} ${f1(y)}V${f1(y - h)}H${f1(w)}V${f1(y)}Z`, c[0], 3), l = ''; for (let i = 0; i < n; i++) { const x = -w + s * i, m = i === (n - 1) / 2; o += m && door ? p(`M${f1(x + 7)} ${f1(y)}V${f1(y - h * .8)}H${f1(x + s - 7)}V${f1(y)}Z`, '#7a2f1c', 2.6) + ln(`M${f1(x + s / 2)} ${f1(y)}V${f1(y - h * .8)}`, INK, 2.4) + ln(`M${f1(x + s / 2 - 9)} ${f1(y - h * .38)}v7M${f1(x + s / 2 + 9)} ${f1(y - h * .38)}v7`, '#e0b04a', 5) : p(`M${f1(x + 10)} ${f1(y - h * .2)}V${f1(y - h * .78)}H${f1(x + s - 10)}V${f1(y - h * .2)}Z`, '#f3dfa6', 2); if (!(m && door)) for (const u of [.33, .66]) l += `M${f1(x + 10 + (s - 20) * u)} ${f1(y - h * .2)}V${f1(y - h * .78)}M${f1(x + 10)} ${f1(y - h * (.2 + .58 * u))}H${f1(x + s - 10)}`; }
  o += ln(l, c[1], 2); for (let i = 0; i <= n; i++) o += p(`M${f1(-w + s * i - 6)} ${f1(y)}V${f1(y - h)}h12V${f1(y)}Z`, c[1], 1.8); return o; };
const base = (w, h) => shade(w * 1.1, 22, 0, h * .6) + p(`M${f1(-w * 1.08)} ${f1(h)}L${f1(-w * 1.02)} ${f1(h * .42)}H${f1(w * 1.02)}L${f1(w * 1.08)} ${f1(h)}Z`, '#b9ae98', 3) + p(`M${f1(-w * 1.02)} ${f1(h * .42)}L${f1(-w * .95)} -4H${f1(w * .95)}L${f1(w * 1.02)} ${f1(h * .42)}Z`, '#d8cdb4', 3) + ln(`M${f1(-w * .98)} ${f1(h * .2)}H${f1(w * .98)}M${f1(-w * 1.05)} ${f1(h * .72)}H${f1(w * 1.05)}`, '#9a8c74', 2);
const sign = (y, f) => p(`M-44 ${y}V${y - 30}H44V${y}Z`, f || '#26384a', 3) + ln(`M-26 ${y - 15}H-8M8 ${y - 15}H26`, '#f0c24a', 6);
const col = (r, c) => [RF[r] || RF.청, WL[c] || WL.흰];
const FORM = {
  // 지붕 하나가 집을 다 덮는다
  홑집: (r, c, o) => body(232, 118, -6, c, 7, 1) + sweep(352, 150, 168, -122, r) + sign(-132, o.f),
  겹집: (r, c, o) => body(236, 92, -6, c, 7, 1) + sweep(346, 190, 84, -98, r) + body(158, 58, -176, c, 5) + sweep(262, 112, 118, -232, r) + sign(-238, o.f),
  세층: (r, c, o) => body(236, 84, -6, c, 7, 1) + sweep(346, 194, 72, -90, r) + body(170, 52, -156, c, 5) + sweep(268, 142, 62, -206, r) + body(114, 44, -262, c, 3) + sweep(198, 78, 104, -304, r) + sign(-212, o.f),
  // 다섯 층으로 솟는 성. 곁에 이층 망루 둘이 붙는다
  높은성: (r, c, o) => [-1, 1].map(s => at(s * 268, 0, 1, body(62, 150, -6, c, 3) + sweep(116, 44, 40, -156, r) + body(44, 46, -190, c, 1) + sweep(92, 26, 70, -236, r))).join('') + body(236, 92, -6, c, 7, 1) + sweep(346, 214, 62, -98, r) + [[186, 58, -152, 290, 174, 56, -210], [148, 52, -262, 236, 138, 52, -314], [114, 48, -362, 188, 104, 48, -410], [80, 46, -454, 148, 46, 104, -500]].map(q => body(q[0], q[1], q[2], c, q[0] > 120 ? 5 : 3) + sweep(q[3], q[4], q[5], q[6], r)).join('') + p('M-9 -600L-5 -640Q-12 -652 0 -664Q12 -652 5 -640L9 -600Z', '#e0aa3e', 3) + sign(-218, o.f),
  쌍루: (r, c, o) => [-1, 1].map(s => at(s * 262, 0, 1, body(58, 190, -6, c, 3) + sweep(112, 40, 78, -194, r))).join('') + body(196, 104, -6, c, 5, 1) + sweep(292, 124, 150, -110, r) + sign(-118, o.f),
  날개: (r, c, o) => [-1, 1].map(s => at(s * 236, -4, 1, body(96, 72, -2, c, 3) + sweep(146, 72, 72, -74, r))).join('') + body(172, 106, -6, c, 5, 1) + sweep(270, 140, 78, -112, r) + body(108, 52, -184, c, 3) + sweep(194, 80, 106, -234, r) + sign(-240, o.f),
};
const ARM = { 검: () => sword(), 도: () => blade(), 창: () => spears(), 권: () => fists(), 독: () => cauldron() + at(0, -50, 1.2, smoke('#9fc07a', .9)), 약: () => cauldron(), 북: () => drum(), 등: () => lantern() };
B.grandForms = Object.keys(FORM);
B.grand = (form, o = {}, id = '') => { const K = `큰|${form}|${o.r}|${o.c}|${o.f}|${(o.a || []).join()}|${id}`; if (cache[K]) return cache[K]; const [r, c] = col(o.r, o.c), arm = (o.a || []).map(a => ARM[a]).filter(Boolean).slice(0, 2), fl = o.f || '#a8432f';
  return cache[K] = { art: make(true, () => at(-318, 30, 1.5, flag(150, fl)) + at(318, 30, 1.5, `<g transform="scale(-1 1)">${flag(150, fl)}</g>`) + base(300, 56) + (FORM[form] || FORM.겹집)(r, c, o) + at(0, -4, 2.1, stairs(92, 32)) + at(0, 66, 1.35, lions(96)) + arm.map((f, i) => at(i ? 236 : -236, 62, 1.5, f())).join('')), w: 720, h: form === '높은성' ? 700 : 460, low: 62 }; };
B.bastion = (stone = '#b9ad98', roof = '청', fl) => { const K = `굵은|${stone}|${roof}|${fl}`; if (cache[K]) return cache[K]; return cache[K] = make(true, () => shade(62, 13) + (fl ? at(0, -176, .8, flag(84, fl)) : '') + p('M-50 0Q0 22 50 0L43 -128Q0 -112 -43 -128Z', stone, 3.6) + p('M20 9Q38 7 50 0L43 -128Q34 -122 22 -120Z', '#3d2c1a', 0, ' fill-opacity=".16"') + ln('M-47 -34Q0 -14 47 -34M-46 -66Q0 -46 46 -66M-44 -98Q0 -80 44 -98M-18 -20v-30M16 -52v-30M-22 -84v-26', '#7d705c', 2.2) + p('M-9 -58v-20q9 -11 18 0v20Z', '#2a2028', 2) + p('M-56 -126Q0 -106 56 -126V-150Q0 -130 -56 -150Z', stone, 3.4) + p('M-56 -150V-168H-38V-145ZM-24 -142V-160H-8V-139ZM8 -139V-160H24V-142ZM38 -145V-168H56V-150Z', stone, 3) + p('M-56 -150Q0 -170 56 -150Q0 -130 -56 -150Z', '#8a7c66', 2.6)); };
})(typeof window !== 'undefined' ? window : globalThis);
