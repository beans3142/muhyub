// 집 둘레와 마을 그림(2026-12-28 사용자: 처음에는 집이 압도적으로 크고 주변 집 몇 개, 강해지면 마을·고을·지역으로 넓어지게).
// 큰 지도(ui/worldmap.js)의 가장 안쪽 두 단계다. 자료는 LIFE.ZONE(우리 동네)·LIFE.LOC(갈 곳)·P.house에서 읽고 새로 저장하지 않는다.
//  HMAP.can(P)          그릴 수 있나(길 위이거나 옛 땅이면 아니다)
//  HMAP.data(P, M)      그림에 놓을 것들. 같은 생이면 늘 같은 자리다
//  HMAP.render(D, o)    svg 문자열. o: { box, face }
//  HMAP.box(D, 'home'|'vil', 화면 비율)
//  HMAP.mount(host, { D, onOut, onView, onSpot, wheel })
/* global WMAP BLD */
(function (G) {
'use strict';
const H = G.HMAP = {}, INK = '#4a3321', esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), f1 = n => (+n).toFixed(1);
const rnd = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
const at = (x, y, s, inner, extra = '') => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(+s).toFixed(3)})"${extra}>${inner}</g>`;
const p = (d, fill, sw = 2.4, extra = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
const ln = (d, c = INK, w = 1.6, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shade = (x, y, rx, ry, o = .16) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2c1d10" fill-opacity="${o}"/>`;

// ---------- 집 ----------
const STRAW = ['#dcb968', '#d2ab5c', '#c79f58', '#e0c27c'], TILE = ['#5d6a72', '#6a6f70', '#566470'];
function door(x, y, w, h) { return p(`M${x} ${y}h${w}v${-h}h${-w}Z`, '#8a5a34', 2) + ln(`M${x + w / 2} ${y}v${-h}`, '#4a2c18', 1.4); }
function win(x, y, w, h) { return p(`M${x} ${y}h${w}v${h}h${-w}Z`, '#fbf1d6', 1.8) + ln(`M${x + w / 3} ${y}v${h}M${x + w * 2 / 3} ${y}v${h}M${x} ${y + h / 2}h${w}`, '#8a6a44', 1.1); }
const A = {};
A.hut = (c = '#b9985e') => shade(0, 4, 118, 13) + p('M-84 0L-78 -46H80L86 0Z', '#c9a77a') + ln('M-70 -8l22 -4M-40 -30l26 3M30 -34l30 2M44 -10l24 -3', '#8d6b42', 1.6, .7) + p('M-24 0V-40H12V0Z', '#5a3d25', 2) + p('M-24 -40H12L8 -12L-20 -16Z', '#d8c39a', 1.6) + p('M44 -36h20v14h-20Z', '#3f2c1b', 1.6)
  + p('M-110 -38Q-74 -98 -6 -104Q66 -100 112 -40Q92 -34 78 -42Q60 -32 40 -44Q10 -34 -14 -46Q-42 -34 -62 -44Q-86 -32 -110 -38Z', c) + ln('M-84 -50Q-52 -88 -8 -96M-50 -50Q-30 -80 -4 -96M18 -52Q14 -80 0 -98M60 -50Q44 -82 6 -98M92 -48Q66 -84 12 -100', '#8a6a34', 1.6, .8) + p('M22 -74l34 6l-6 20l-36 -6Z', '#a78a62', 1.6) + ln('M28 -72l-4 18M42 -69l-4 18', '#6d532f', 1) + ln('M100 0L82 -44', '#6b4a2a', 5) + ln('M100 0L82 -44', '#a57c4c', 2.4);
A.thatch = (c = STRAW[0], o = {}) => shade(0, 5, 142, 14) + p('M-116 2H116V-8H-116Z', '#b7aa92', 2) + p('M-104 -8V-62H104V-8Z', '#ecdcb6') + ln('M-104 -8V-62M-44 -8V-62M40 -8V-62M104 -8V-62', '#7a4f2c', 5) + (o.b ? win(-88, -48, 30, 24) + door(-20, -8, 38, 44) + win(56, -48, 32, 24) : door(-90, -8, 34, 42) + win(-30, -48, 56, 26) + win(56, -48, 32, 24))
  + p('M-138 -52Q-126 -104 -84 -128Q-40 -142 0 -142Q42 -142 86 -128Q126 -104 138 -52Q128 -42 114 -50Q60 -62 0 -62Q-62 -62 -114 -50Q-128 -42 -138 -52Z', c) + ln('M-118 -58Q-104 -98 -74 -122M-88 -62Q-76 -102 -54 -130M-56 -64Q-48 -104 -34 -134M-22 -66Q-20 -106 -12 -138M14 -66Q14 -106 12 -138M50 -65Q44 -104 32 -135M84 -62Q74 -102 54 -130M114 -58Q102 -98 76 -123', '#96732f', 1.8, .75) + ln('M-84 -128Q-40 -118 0 -118Q42 -118 86 -128', '#7e5f28', 3, .8) + p('M-86 -128Q-40 -150 0 -150Q42 -150 88 -128Q42 -136 0 -136Q-42 -136 -86 -128Z', '#b28d45', 2);
A.tile = (c = TILE[0], o = {}) => { let t = ''; for (let i = -7; i <= 7; i++) t += `M${i * 13.5} -134Q${i * 16.5} -100 ${i * 20} -66`; return shade(0, 5, 166, 15) + p('M-146 4H146V-10H-146Z', '#c4bcab', 2) + p('M-128 -10V-68H128V-10Z', '#f7efdc') + ln('M-128 -10V-68M-78 -10V-68M-26 -10V-68M26 -10V-68M78 -10V-68M128 -10V-68', '#7b3b22', 5) + win(-119, -54, 32, 30) + win(-68, -54, 34, 30) + door(-19, -10, 38, 50) + win(35, -54, 34, 30) + win(87, -54, 32, 30)
  + p('M-172 -78Q-136 -84 -110 -136H110Q136 -84 172 -78Q160 -60 138 -64Q70 -70 0 -70Q-70 -70 -138 -64Q-160 -60 -172 -78Z', c) + ln(t, '#333d44', 1.5, .7) + p('M-120 -134Q-126 -148 -138 -150Q-122 -158 -104 -146H104Q122 -158 138 -150Q126 -148 120 -134Z', '#3e4a52', 2) + (o.plain ? '' : ln('M-150 -67Q-70 -76 0 -76Q70 -76 150 -67', '#9a4a2c', 3)); };
const wall = (w, y, gap, hi = 30) => p(`M${-w} ${y}V${y - hi}H${-gap}V${y}Z`, '#e9dfc8', 2) + p(`M${gap} ${y}V${y - hi}H${w}V${y}Z`, '#e9dfc8', 2) + p(`M${-w - 5} ${y - hi}H${-gap + 5}L${-gap} ${y - hi - 8}H${-w}Z`, '#5a666e', 1.8) + p(`M${gap - 5} ${y - hi}H${w + 5}L${w} ${y - hi - 8}H${gap}Z`, '#5a666e', 1.8);
const gateArt = (y, s = 1, c = '#6a3b26') => at(0, y, s, p('M-34 0V-52H-26V0ZM26 0V-52H34V0Z', c, 2) + p('M-26 0V-44H26V0Z', '#8c4a2e', 2) + ln('M0 0V-44', '#4a2416', 2) + p('M-54 -56Q-36 -58 -26 -76H26Q36 -58 54 -56Q44 -46 34 -50H-34Q-44 -46 -54 -56Z', '#4c5961', 2.2));
const fence = (w, y, gap) => { let d = ''; for (let x = -w; x <= w; x += 13) if (Math.abs(x) > gap) d += `M${x} ${y + (Math.abs(x) % 3)}v${-22 - (Math.abs(x) * 7 % 6)}`; return ln(d, '#7a5630', 3.4) + ln(`M${-w - 4} ${y - 14}H${-gap - 4}M${gap + 4} ${y - 14}H${w + 4}`, '#8f6a3e', 2.6); };
const jars = p('M0 0q-13 -2 -12 -16q2 -10 12 -10t12 10q1 14 -12 16Z', '#8a5136', 2) + p('M-9 -25q9 -6 18 0Z', '#6a3a26', 1.8) + p('M24 2q-10 -2 -9 -12q1 -8 9 -8t9 8q1 10 -9 12Z', '#9a6040', 2) + p('M17 -17q7 -5 14 0Z', '#6a3a26', 1.6);
const wood = (() => { let s = ''; for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) s += `<circle cx="${-18 + i * 12 + r * 6}" cy="${-6 - r * 10}" r="6" fill="#d3a870" stroke="${INK}" stroke-width="1.8"/><circle cx="${-18 + i * 12 + r * 6}" cy="${-6 - r * 10}" r="2.4" fill="none" stroke="#9a7040" stroke-width="1.2"/>`; return s; })();
const smoke = `<path class="hm-smoke" d="M0 0q-9 -12 2 -22t-1 -24q-8 -12 3 -22" fill="none" stroke="#fffaf0" stroke-width="7" stroke-opacity=".75" stroke-linecap="round"/>`;
// 우리 집: 형편대로. 0 움집 · 1 작은 초가 · 2 마당 있는 초가 · 3 기와집 · 4 담을 두른 큰 집
A.home = lv => lv <= 0 ? at(0, 0, 1.18, A.hut()) + at(-128, 14, .9, wood) + at(-40, -112, .8, smoke)
  : lv === 1 ? at(62, -140, 1, smoke) + A.thatch(STRAW[0]) + at(-160, 16, 1, wood) + at(150, 14, 1, jars)
  : lv === 2 ? at(62, -156, 1, smoke) + at(0, -14, 1.02, A.thatch(STRAW[3])) + at(-172, -4, .8, wood) + at(160, -2, 1, jars) + fence(206, 52, 34)
  : lv === 3 ? at(-176, -22, .56, A.tile(TILE[1], { plain: 1 })) + at(0, -22, 1.04, A.tile()) + at(172, 0, 1, jars) + wall(232, 56, 36) + gateArt(57, .84)
  : at(0, -92, .92, A.tile(TILE[2])) + at(-198, -30, .6, A.tile(TILE[1], { plain: 1 })) + at(198, -30, .6, A.tile(TILE[1], { plain: 1 })) + at(0, 0, 1.06, A.tile()) + wall(272, 74, 46, 36) + gateArt(76, 1.14);
// 산문: 문파 안에서 사는 사람의 집
A.gate = c => at(0, -96, 1.1, A.tile(TILE[2])) + at(-206, -34, .62, A.tile(TILE[1], { plain: 1 })) + at(206, -34, .62, A.tile(TILE[1], { plain: 1 })) + at(-96, 26, .5, A.dummy()) + at(98, 26, .5, A.dummy()) + wall(280, 74, 74, 36) + p('M-74 76V-26H-60V76ZM60 76V-26H74V76Z', c, 2.6) + p('M-104 -28Q-72 -32 -56 -62H56Q72 -32 104 -28Q90 -12 74 -18H-74Q-90 -12 -104 -28Z', '#46525a', 2.6) + ln('M-52 -58L-66 -26M-28 -60L-34 -24M0 -60V-24M28 -60L34 -24M52 -58L66 -26', '#2f393f', 1.6, .7);

// ---------- 땅과 일터 ----------
A.dummy = () => shade(0, 2, 24, 6) + ln('M0 0V-70M-24 -50H24M-18 -30H18', INK, 11) + ln('M0 0V-70M-24 -50H24M-18 -30H18', '#b98a55', 6.5);
A.pine = (c = '#4f7a50') => shade(0, 2, 22, 5) + ln('M0 0V-24', '#6b4526', 7) + p('M-30 -18Q0 -30 30 -18L14 -44H20L0 -88L-20 -44H-14Z', c) + ln('M-14 -28L0 -40L12 -30M-8 -52L0 -60L8 -52', '#2f5236', 1.6, .7);
A.tree = (c = '#7fa35c') => shade(0, 2, 28, 6) + ln('M0 0Q3 -20 0 -38M0 -20L12 -34', '#6b4526', 7) + p('M-32 -40Q-42 -62 -20 -70Q-12 -92 10 -84Q36 -84 34 -60Q44 -42 22 -34Q2 -26 -14 -32Q-28 -30 -32 -40Z', c) + ln('M-16 -56q8 -8 16 -2M8 -66q9 -5 14 2', '#4f7338', 1.8, .7);
A.bamboo = () => shade(0, 2, 26, 5) + ln('M-16 0Q-18 -50 -10 -92M0 0Q0 -56 4 -104M15 0Q18 -46 14 -84', '#3f6a3c', 5.5) + ln('M-16 0Q-18 -50 -10 -92M0 0Q0 -56 4 -104M15 0Q18 -46 14 -84', '#8bb56a', 2.8) + p('M-10 -92q-22 2 -26 18q18 -2 26 -18ZM4 -104q24 0 30 18q-20 0 -30 -18ZM14 -84q20 4 20 20q-16 -4 -20 -20ZM4 -104q-20 -4 -28 8q18 6 28 -8Z', '#7eab58', 1.5);
A.palm = () => shade(0, 2, 20, 5) + ln('M0 0Q8 -34 2 -66', '#7a5630', 7) + p('M2 -66Q-26 -82 -40 -58Q-20 -62 2 -66Q-20 -52 -24 -34Q-6 -46 2 -66Q22 -50 24 -32Q32 -54 2 -66Q34 -78 42 -52Q34 -84 2 -66Z', '#7ba35a', 1.8);
A.cactus = () => shade(0, 2, 22, 5) + p('M-26 0Q-30 -20 -12 -26Q-8 -38 8 -32Q26 -34 26 -14Q30 -2 22 0Z', '#c2ab74', 1.8) + ln('M-14 -4l-6 -14M0 -4l1 -20M14 -4l7 -13', '#8b7440', 1.8);
A.hill = (c, d, snow) => shade(0, 4, 178, 14, .12) + p('M-176 2Q-150 -34 -122 -62L-96 -46Q-60 -104 -22 -138Q4 -112 26 -72L52 -100Q92 -52 128 -28Q160 -14 176 2Z', c) + `<path d="M-22 -138Q4 -112 26 -72L16 -40L0 -78Z M52 -100Q92 -52 128 -28L96 -20L70 -56Z" fill="${d}" fill-opacity=".5"/>` + ln('M-122 -62L-108 -30M-60 -84L-44 -40M-22 -138L-30 -86M52 -100L46 -62', d, 2.2, .8) + (snow ? p('M-22 -138Q-6 -124 8 -104L-2 -100L-12 -110L-26 -98L-38 -108L-46 -110Z', '#fbfdff', 1.8) + p('M52 -100Q64 -86 78 -74L66 -72L54 -80L42 -72L40 -86Z', '#fbfdff', 1.6) : '');
const plot = (w, h, sk, fill) => `M${-w - sk} ${h}L${-w + sk} ${-h}H${w + sk}L${w - sk} ${h}Z`;
const rows = (w, h, sk, n, c, sw, dash) => { let d = ''; for (let i = 1; i < n; i++) { const x = -w + 2 * w * i / n; d += `M${f1(x + sk)} ${-h + 4}L${f1(x - sk)} ${h - 4}`; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`; };
const WORK = {
  논밭: ['밭', () => p(plot(104, 52, 16), '#e6cf6a') + rows(104, 52, 16, 11, '#8fae3e', 5.5, '9 7') + rows(104, 52, 16, 11, '#b3922e', 1.4)],
  둔전: ['군량 밭', () => p(plot(104, 52, 16), '#e2c760') + rows(104, 52, 16, 11, '#8fae3e', 5.5, '9 7') + ln('M92 -44V-116', '#5a3d25', 5) + p('M92 -114L134 -100L92 -84Z', '#a8322a', 2)],
  산촌: ['가죽 말리는 터', () => p(plot(96, 40, 12), '#d8c79a', 1.6) + [-54, 8, 66].map(x => ln(`M${x - 22} 22L${x - 12} -48H${x + 14}L${x + 24} 22`, '#6b4526', 5) + p(`M${x - 10} -44q12 6 22 0q4 22 -2 44q-9 8 -18 0q-6 -22 -2 -44Z`, '#b98357', 1.8)).join('')],
  약초: ['약초 말리는 터', () => p(plot(98, 42, 12), '#ddd0a0', 1.6) + [-50, 14].map((y, i) => [-60, 0, 60].map(x => at(x - i * 6, y * .5, 1, p('M-26 8L-20 -10H28L22 8Z', '#c79c62', 1.8) + ln('M-14 2l4 -9M-4 3l3 -10M7 3l3 -10M17 2l3 -9', '#5f8b45', 3.6))).join('')).join('')],
  고기잡이: ['그물 말리는 터', () => p(plot(98, 38, 12), '#e0d2a4', 1.6) + ln('M-86 20V-54M-28 24V-48M32 24V-48M88 20V-54', '#6b4526', 5) + '<path d="M-86 -50Q-56 -26 -28 -46Q2 -22 32 -46Q62 -24 88 -50V-8Q62 14 32 -4Q2 18 -28 -4Q-56 14 -86 -8Z" fill="#6f8f94" fill-opacity=".28" stroke="#456a70" stroke-width="1.6"/>' + ln('M-72 -42V0M-58 -36V5M-44 -38V3M-14 -38V5M0 -35V8M16 -38V5M46 -38V4M60 -35V6M74 -40V2M-86 -30Q-56 -10 -28 -28Q2 -6 32 -28Q62 -8 88 -30', '#456a70', 1.1, .8)],
  갯마을: null, 길목: ['주막', () => shade(0, 5, 120, 12) + at(0, 4, .82, A.thatch(STRAW[1], { b: 1 })) + ln('M104 6V-96', '#5a3d25', 5) + p('M104 -94h34v44l-17 -10l-17 10Z', '#c8452f', 2) + p('M-88 26h44v-12h-44ZM-40 34h44v-12h-44Z', '#a57043', 1.8)],
  광산: ['갱 입구', () => at(0, 20, .72, A.hill('#b0a184', '#7c6c50')) + p('M-34 22V-22Q0 -52 34 -22V22Z', '#2a1d12', 3) + ln('M-34 22V-22M34 22V-22M-40 -24H40', '#8a5a30', 7) + ln('M-14 22L-34 52M12 22L30 52M-22 34H22M-30 46H29', '#6d6256', 3) + at(66, 40, 1, p('M-18 0L-24 -20H24L18 0Z', '#8a6038', 2) + p('M-20 -20Q-8 -36 4 -28Q16 -34 21 -20Z', '#6f6a66', 1.8))],
  소금: ['소금 굽는 터', () => p(plot(104, 48, 14), '#cbbd9a', 1.8) + [[-70, -22], [0, -22], [70, -22], [-78, 22], [-8, 22], [62, 22]].map(([x, y], i) => p(`M${x - 26} ${y + 14}L${x - 20} ${y - 14}H${x + 32}L${x + 26} ${y + 14}Z`, i % 3 ? '#b5d3d6' : '#f7f6f0', 1.8) + (i % 3 ? '' : p(`M${x - 12} ${y + 6}q14 -22 28 0Z`, '#fff', 1.5))).join('')],
  누에: ['뽕밭', () => p(plot(104, 48, 14), '#d5cf8e', 1.6) + [-28, 6, 40].map((y, r) => [-72, -24, 24, 72].map(x => at(x - r * 5, y, .46, A.tree(r % 2 ? '#6f9b52' : '#7ea95c'))).join('')).join('')],
  차밭: ['차밭', () => p(plot(108, 52, 16), '#cfcf8a', 1.6) + [-34, -12, 12, 36].map((y, i) => `<path d="M${-96 - i * 4} ${y}Q-48 ${y - 12} 0 ${y}T${96 - i * 4} ${y}" fill="none" stroke="#3f6a3a" stroke-width="16" stroke-linecap="round"/><path d="M${-96 - i * 4} ${y - 2}Q-48 ${y - 14} 0 ${y - 2}T${96 - i * 4} ${y - 2}" fill="none" stroke="#7fae58" stroke-width="11" stroke-linecap="round" stroke-dasharray="1 13"/>`).join('')],
  목장: ['풀밭', () => p(plot(108, 50, 14), '#c4d183', 1.6) + [[-54, -12], [16, 8], [66, -20]].map(([x, y], i) => at(x, y, i ? .9 : 1.05, p('M-24 0V-20Q-22 -34 -6 -32H14L24 -48L34 -40L30 -34L24 -24V0H18V-14H-16V0Z', i === 1 ? '#f4ecd8' : '#8c5a36', 2) + ln('M-24 -26q-9 5 -8 16', INK, 3))).join('') + ln('M-122 50L-94 -50H122M-122 34L-90 -36M-122 50H94L122 -50', '#7a5630', 3.6)],
  오아시스: ['우물', () => `<ellipse cx="0" cy="8" rx="104" ry="38" fill="#c9d59a" stroke="${INK}" stroke-width="1.6"/><ellipse cx="0" cy="10" rx="70" ry="24" fill="#8fbfc4" stroke="${INK}" stroke-width="2"/>` + ln('M-36 8h26M4 16h30M-8 2h18', '#fff', 2, .8) + at(-84, 4, .9, A.palm()) + at(86, 0, 1, A.palm())],
  나무: ['숯 굽는 터', () => p(plot(98, 40, 12), '#d5c294', 1.6) + p('M-58 20Q-60 -34 -14 -38Q34 -36 32 20Z', '#a48662', 2.4) + p('M-26 20V-2Q-13 -14 0 -2V20Z', '#2a1d12', 2) + at(-14, -40, .7, smoke) + at(68, 26, 1.1, wood)],
};
WORK.갯마을 = WORK.고기잡이;
const boat = shade(0, 6, 52, 6, .1) + p('M-50 -8H50L36 8H-36Z', '#9a6a3e', 2.2) + ln('M0 -8V-64', '#5a3d25', 4) + p('M3 -62Q34 -44 30 -16H3Z', '#f2e6c6', 2);
// 마을에 있는 것(v2/data/settle.js L.ATTR)
const MARK = {
  장터: ['장터', () => p(plot(120, 40, 14), '#e5d2a6', 1.4) + [[-76, '#c8604a'], [0, '#4f7d86'], [76, '#c79a3a']].map(([x, c]) => ln(`M${x - 28} 14V-30M${x + 28} 14V-30`, '#5a3d25', 4) + p(`M${x - 24} 12V-4H${x + 24}V12Z`, '#b98a55', 1.8) + p(`M${x - 38} -28L${x - 24} -52H${x + 24}L${x + 38} -28Z`, c, 2) + ln(`M${x - 13} -28l5 -24M${x + 13} -28l-5 -24`, '#fffaf0', 3, .7)).join('')],
  나루: ['나루', () => p('M-70 10L-58 -14H66L78 10Z', '#b98a55', 2) + ln('M-44 -12L-52 9M-16 -13L-20 9M12 -13L12 9M40 -13L46 9', '#6b4526', 1.8) + ln('M-60 10V30M68 10V30', '#5a3d25', 6) + at(8, 48, .8, boat)],
  길목: ['주막', () => WORK.길목[1]()],
  글방: ['글방', () => at(0, 0, .78, A.tile(TILE[1], { plain: 1 }))],
  '절이나 사당': ['사당', () => at(0, 0, .72, A.tile('#7a4a3a')) + p('M-12 30h24l-4 -18h-16Z', '#8a8378', 2) + at(0, 10, .35, smoke)],
  무관: ['무관', () => at(0, -10, .78, A.tile(TILE[0])) + at(-70, 34, .55, A.dummy()) + at(74, 34, .55, A.dummy())],
  온천: ['온천', () => `<ellipse rx="66" ry="26" fill="#9cc7c4" stroke="${INK}" stroke-width="2.4"/>` + at(-22, -4, .6, smoke) + at(18, 0, .7, smoke) + p('M-70 6q-12 -16 4 -20q14 2 10 18ZM58 10q-4 -18 14 -18q14 6 6 20Z', '#a49a8a', 2)],
  '성벽과 망루': ['망루', () => p('M-26 0L-18 -92H18L26 0Z', '#c8b48c', 2.4) + p('M-34 -92V-120H34V-92Z', '#a5743f', 2.2) + p('M-48 -120Q-24 -128 0 -152Q24 -128 48 -120Z', '#55616a', 2.4) + door(-9, 0, 18, 30)],
};
const well = shade(0, 4, 40, 8) + p('M-28 0V-20H28V0Z', '#b3a999', 2.4) + `<ellipse cy="-20" rx="28" ry="8" fill="#5d7f86" stroke="${INK}" stroke-width="2.2"/>` + ln('M-24 -20V-60M24 -20V-60', '#6b4526', 5) + p('M-38 -56L0 -80L38 -56Z', '#b98f4e', 2.2);
const oldTree = at(0, 0, 1.9, A.tree('#6f9750')) + ln('M-10 -18L12 -20', '#c8402e', 4);

// ---------- 자리 잡기 ----------
const KIN = ['아버지', '어머니', '형제자매', '할아버지', '할머니', '배우자', '자식', '아들', '딸', '외할아버지', '외할머니', '형', '누나', '오빠', '언니', '동생'];
const lvOf = P => { const h = P.house && P.house.lv || 0, o = P.origin || {}, at0 = P.place === (P.birthHome || P.home); if (at0 && P.age < 20) return o.status === '천민' ? 0 : h ? Math.min(4, h + 1) : 1; const w = P.wealth || 0, m = w >= 1000 ? 4 : w >= 120 ? 3 : w >= 15 ? 2 : w >= 1 ? 1 : 0; return Math.max(m, at0 ? Math.min(4, h + 1) : 0); };
H.can = P => !!(P && P.v2 && !P.road && !P.jail && !P.captivity && G.LAND && G.LIFE.ZONE && G.LIFE.ZONE.home && G.LIFE.ZONE.home(P));
H.data = function (P, M) {
  const L = G.LIFE, z = L.ZONE.home(P), v = L.ZONE.at(z, z.me), D = G.LAND, ward = z.k === '동네', B = D.BIOME[v.b || L.LAND.biome(P.place)] || {}, ter = (v.ter && v.ter.length ? v.ter : B.ter || []), r = rnd(`${P.seed}|${v.id}|집둘레`), f = P.member && L.facDef(P.member.fid), gate = !!(f && L.gateIn && L.gateIn(P)) && !z.stay || !!(f && L.gateIn && L.gateIn(P));
  const has = (...l) => l.some(x => ter.includes(x)), g = B.g || '들', snow = has('눈', '얼음') || g === '눈', dry = g === '사막', wet = has('강', '호수', '바다', '늪'), steep = has('산', '벼랑', '언덕', '눈') || g === '산' || g === '숲', work = v.work || '';
  const out = { P, name: gate ? f.n : v.n, zone: z.n, ward, gate, snow, dry, wet: wet && !ward, sea: has('바다'), g, ground: (D.GROUND || {})[g] || '#efe0ae', lv: gate ? 5 : lvOf(P), home: gate ? '우리 산문' : P.place === P.home || P.place === P.birthHome ? '우리 집' : '지금 사는 집', things: [], folk: [], faces: [], ways: [], size: v.size || '마을' };
  const T = out.things, put = (x, y, w, h, art, o = {}) => { const t = Object.assign({ x, y, w, h, art }, o); T.push(t); return t; };
  const hit = (x, y, w, h, m = 10) => T.some(t => Math.abs(t.x - x) < (t.w + w) / 2 + m && y - h < t.y + m && t.y - t.h < y + m);
  // 우리 집이 한가운데 크게 선다. 집에서 본 풍경은 사용자가 그린 대로다: 왼쪽에 밭, 오른쪽 위에 이웃집, 왼쪽 위와 오른쪽 아래에 산
  const big = out.lv >= 3; let hw = [280, 340, 430, 490, 590, 620][out.lv], hh = [150, 170, 190, 200, 260, 260][out.lv], seat = gate ? BLD.fac(f, true) : null; if (seat) hh = Math.max(230, seat.h - 40); /* 문파 안에 살면 그 문파의 건물이 선다(ui/buildart.js) */ out.hw = hw; out.hh = hh;
  T.push({ x: 0, y: big ? 76 : out.lv === 2 ? 54 : 14, w: hw, h: hh + (big ? 76 : 14), art: gate ? seat.art : A.home(out.lv), oy: 0, home: true });
  out.mx = hw / 2 + (out.lv < 3 ? 84 : 70); out.hy = gate ? 100 : big ? 84 : out.lv === 2 ? 60 : 18; put(out.mx, 74, 128, 170, '', { ghost: true }); // 내 얼굴이 설 자리
  const sx = hw / 2 + (ward ? 60 : 74), roof = near => { const k = near ? Math.max(.25, r()) : r(); return ward ? (v.k === '빈촌' ? (k < .7 ? A.hut(STRAW[2]) : A.thatch(STRAW[1])) : v.k === '부촌' || v.k === '상단거리' ? A.tile(TILE[Math.floor(k * 3)], { plain: 1 }) : k < .62 ? A.tile(TILE[Math.floor(k * 4) % 3], { plain: 1 }) : A.thatch(STRAW[Math.floor(k * 4)], { b: k > .8 })) : k < (v.size === '큰 마을' ? .22 : v.size === '마을' ? .1 : .03) ? A.tile(TILE[1], { plain: 1 }) : k > .86 ? A.hut() : A.thatch(STRAW[Math.floor(k * 4) % 4], { b: k > .5 }); };
  const house = (x, y, s, o = {}) => { const a = roof(o.near); return put(x, y, (a.includes('H110Q136') ? 344 : 280) * s, 150 * s, at(0, 0, s, a), Object.assign({ house: true }, o)); };
  const HC = snow ? ['#cfd8db', '#8d9da3'] : dry ? ['#e0c48c', '#b08c50'] : g === '산' ? ['#a9b58c', '#6f7d58'] : g === '누런언덕' ? ['#d4b06a', '#9b7a3e'] : ['#8fb074', '#5c7d4a'], hill = (x, y, s) => put(x, y, 350 * s, 140 * s, at(0, 0, s, A.hill(HC[0], HC[1], snow)), { hill: true });
  const TR = x => dry ? (r() < .5 ? A.cactus() : A.palm()) : snow || g === '산' || g === '숲' && r() < .5 ? A.pine(snow ? '#5f8272' : '#4f7a50') : has('대숲') && r() < .6 ? A.bamboo() : r() < .3 ? A.pine() : A.tree(['#7fa35c', '#8cab5e', '#6f9750'][Math.floor(r() * 3)]);
  const tree = (x, y, s) => put(x, y, 54 * s, 78 * s, at(0, 0, s, TR()), { tree: true });
  const W0 = WORK[work], topY = -hh - (big ? 10 : 34);
  if (ward) { put(0, out.hy + 136, 390, 84, '', { ghost: true }); const nx = hw / 2 + 96; house(nx + 26, topY + 26, .52, { near: true }); house(-nx - 10, topY + 30, .52); house(-nx - 6, out.hy + 336, .52, { near: true }); house(nx + 20, out.hy + 346, .52); put(-nx - 40, out.hy + 84, 80, 84, at(0, 0, .86, well), { n: '우물', pr: 6 }); }
  else {
    const nx = hw / 2 + 74, by = out.hy + 292; put(0, out.hy + 136, 390, 84, '', { ghost: true }); // 식구가 설 자리
    if (steep || !dry) hill(-nx - 6, topY + 14, steep ? .62 : .46); else tree(-nx, topY, 1); house(nx + 12, topY + 8, .44, { near: true });
    if (W0) put(-nx - 28, out.hy + 74, 184, 96, at(0, 0, .76, W0[1]()), { n: W0[0], pr: 4, work: true, flat: true }); else tree(-nx, 60, 1);
    if (!wet) hill(nx + 6, by, steep ? .6 : .44); else tree(nx, by - 20, .9); house(-nx + 6, by - 4, .44, { near: true }); tree(-hw * .24, topY - 8, .7);
  }
  // 마을: 큰길을 끼고 이웃집이 늘어선다
  const SHAPE = { 글방: '서원', '절이나 사당': '암자', 무관: '무관', 길목: '고개 주막' }, stand = (k, s) => { const b = BLD.shop(k, v.id + k, true); return at(0, 0, s, `<g transform="translate(0 ${-b.low * .4})">${b.art}</g>`); };
  const RX = { '큰 마을': 1010, 마을: 830, '작은 마을': 660 }[v.size] || 900, RY = RX * .62; out.R = [RX, RY]; const yR = x => out.hy + 190 + Math.sin(x / 260) * 26, xR = y => (hw / 2 + 210) + Math.sin(y / 190) * 46; out.road = [yR, xR];
  const offRoad = (x, y, h) => !(y > yR(x) - (ward ? 42 : 22) && y - h * (ward ? .95 : .7) < yR(x) + (ward ? 40 : 26)) && !(ward && Math.abs(x - xR(y)) < 140) && !(!ward && Math.abs(x - xR(y)) < 96), shore = Math.max(RY * .74, out.hy + 322); out.shore = shore;
  const ok = (x, y, w, h) => (x / RX) ** 2 + (y / RY) ** 2 < 1.02 && !(Math.abs(x) < sx + (ward ? 60 : 190) && y > topY - 70 && y < out.hy + 350) && offRoad(x, y, h) && !hit(x, y, w, h) && !(out.wet && y > shore - 26);
  const seek = (w, h, fn, tries = 90, min = 0) => { for (let i = 0; i < tries; i++) { const a = r() * 6.283, q = Math.sqrt(min + (1 - min) * r()), x = Math.cos(a) * q * RX, y = Math.sin(a) * q * RY; if (ok(x, y, w, h)) { fn(x, y); return true; } } return false; };
  const LC = L.LOC, spots = LC ? LC.spots(P) : [];
  // 이웃 마을로 나가는 길. 지도에서 놓인 쪽에 푯말을 세운다
  const way = spots.filter(s => (s.k === '마을' || ward && s.k === '동네')).filter(s => z.vil.some(q => s.id === (ward ? 'w:' : 'v:') + q.id)).slice(0, 6), base = ward ? v : v; let last = [];
  for (const s of way) { const q = z.vil.find(o => s.id.endsWith(':' + o.id) || s.id === (ward ? 'w:' : 'v:') + o.id); let a = Math.atan2(q.y - base.y, q.x - base.x); for (let i = 0; i < 12 && last.some(b => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < .5); i++) a += .26; last.push(a); let wx = Math.cos(a) * RX * 1.07, wy = Math.sin(a) * RY * 1.05; if (out.wet && wy > shore - 34) { wy = shore - 34; wx = Math.sign(wx || 1) * Math.max(Math.abs(wx), RX * .5); while (out.ways.some(o => Math.hypot(o.x - wx, (o.y - wy) * 2) < 190)) wy -= 74; } out.ways.push({ x: wx, y: wy, n: s.n, id: s.id, a }); T.push({ x: wx, y: wy + 24, w: 150, h: 100, art: '', ghost: true }); }
  if (!gate) for (const a of v.attr || []) { const m = MARK[a]; if (!m || a === '길목' && work === '길목') continue; if (a === '나루' && out.wet) { put(-RX * .34, shore + 18, 160, 60, m[1](), { n: m[0], pr: 3, flat: true, water: true }); continue; } seek(250, 140, (x, y) => put(x, y, 230, 130, SHAPE[a] ? stand(SHAPE[a], .74) : m[1](), { n: m[0], pr: 3 }), 120, .12); }
  if (!ward) seek(90, 90, (x, y) => put(x, y, 84, 88, well, { n: '우물', pr: 6 }), 60, .1);
  if (!ward && !dry) seek(150, 180, (x, y) => put(x, y, 130, 170, oldTree, { n: '당산나무', pr: 7 }), 60, .12);
  for (const s of spots.filter(s => s.k === '외딴집' && s.v.by === v.id).slice(0, 4)) seek(200, 110, (x, y) => put(x, y, 180, 100, at(0, 0, .62, A.thatch(STRAW[2], { b: 1 })), { n: s.n, pr: 2, spot: s.id }), 90, .3);
  // 성 안의 동네에는 그 동네의 가게와 관아가 이름을 달고 선다(v2/engine/world/land.js sitesOf). 큰길 끝에는 성문이 선다
  if (ward) { const TL = L.SETTLE && L.SETTLE.size(P.place) ? BLD.town(P.place, true) : null; if (TL && (G.PLACES2[P.place] || {}).t === '성') { const gy = -RY * .98, gx = xR(gy); put(gx, gy, 420, 260, at(0, 0, .92, TL.art), { n: G.PLACES2[P.place].n + ' 성문', pr: 2.5 }); }
    const ST = (L.LAND.sitesOf(P, P.place) || []).filter(x => BLD.shop(x.n)), here = ST.filter(x => x.q === v.k), rest = ST.filter(x => x.q !== v.k); let shops = 0; for (const x of here.concat(rest).slice(0, 7)) if (shops < 5 && seek(290, 190, (a, b) => put(a, b, 270, 180, stand(x.n, .78), { n: x.name, pr: 3 + shops * .1, shop: true }), 110, .1)) shops++; }
  // 아는 사람의 집. 이 마을에 사는 것이 적힌 사람만 이름을 단다
  const ppl = (M && M.people || []).filter(x => x.at === P.place), fam = ppl.filter(x => KIN.includes(x.rel) || KIN.includes((x.n.rels || [])[0])), near = ppl.filter(x => !fam.includes(x) && x.n.vil === v.id);
  const mates = gate ? ppl.filter(x => x.n.fid === f.id && !near.includes(x)) : []; out.faces = (gate ? mates : fam).slice(0, 5); out.more = (gate ? mates : fam).length > 5;
  const own = T.filter(t => t.near); near.slice(0, 5).forEach((x, i) => { const t = own[i]; if (t) { t.who = x; t.n = x.n.name + '네 집'; t.pr = 2; } else seek(170, 100, (a, b) => house(a, b, .56, { who: x, n: x.n.name + '네 집', pr: 2 }), 90, .16); });
  const N = ward ? 22 : { '큰 마을': 27, 마을: 17, '작은 마을': 9 }[v.size] || 12; for (let i = 0; i < N; i++) seek(ward ? 190 : 176, 96, (x, y) => house(x, y, ward ? .5 + r() * .08 : .5 + r() * .1));
  if (W0 && !ward) for (let i = 0; i < 4; i++) seek(230, 120, (x, y) => put(x, y, 220, 110, at(0, 0, .92, W0[1]()), { work: true, flat: true }), 60, .4);
  if (!ward) for (let i = 0; i < (steep ? 9 : 3); i++) { const a = -2.75 + i / (steep ? 8 : 2) * 2.4 + (r() - .5) * .12, x = Math.cos(a) * RX * 1.12, y = Math.sin(a) * RY * 1.06; if (!hit(x, y, 240, 90)) hill(x, y, (steep ? .95 : .62) + r() * .3); }
  for (let i = 0; i < (ward ? 14 : dry ? 12 : 46); i++) { const a = r() * 6.283, q = .3 + r() * .95, x = Math.cos(a) * q * RX, y = Math.sin(a) * q * RY, s = .7 + r() * .4; if (offRoad(x, y, 120) && !(Math.abs(x) < sx + 20 && y > topY - 90 && y < out.hy + 310) && !hit(x, y, 54 * s, 78 * s, 4) && !(out.wet && y > shore - 20)) tree(x, y, s); }
  T.sort((a, b) => (a.flat ? a.y - a.h : a.y) - (b.flat ? b.y - b.h : b.y)); return out;
};

// ---------- 그리기 ----------
H.box = function (D, st, as) { // 집: 우리 집과 내 얼굴이 화면을 차지한다. 좁은 화면에서는 이웃을 덜 보이고 집을 키운다
  const nr = as < 1; let W, x = 0, y = 0;
  if (st === 'home') { const l = -D.hw / 2 - (nr ? 34 : 0), r = D.mx + 76; W = nr ? r - l : Math.max(D.hw + 340, 640); W = Math.max(W, (D.lv >= 3 ? 620 : 500) * as); x = nr ? (l + r) / 2 : 12; y = D.lv >= 3 ? 0 : 26; }
  else W = Math.max(D.R[0] * 2.34 * (as < 1.25 ? .74 : 1), D.R[1] * 2.2 * as * (as < 1.25 ? .6 : 1));
  return { x0: x - W / 2, y0: y - W / as / 2, W, H: W / as }; };
H.edge = D => D.R[0] * 2.9; // 이보다 멀어지면 고을 지도로 넘어간다
const lab = (x, y, pr, z, n, cls = '', dy = 0, extra = '') => { const w = [...n].length * (cls === 'fam' ? 13.4 : 14) + (cls === 'fam' ? 11 : 18); return `<g class="lb ${cls}" transform="translate(${f1(x)} ${f1(y)})" data-pr="${pr}" data-z="${z}" data-w="${w}" data-dy="${dy}"${extra}><g class="sc"><rect x="${-w / 2}" y="${dy - 12}" width="${w}" height="24" rx="12"/><text y="${dy + 5}" text-anchor="middle">${esc(n)}</text></g></g>`; };
H.render = function (D, o = {}) {
  const [RX, RY] = D.R, [yR, xR] = D.road, box = o.box, r = rnd(D.name + '풀'); let g = '', tuft = '', lbs = '';
  const far = 2600, dirt = D.snow ? '#eef0ea' : D.ward ? '#ddcfb0' : '#e9d4a2', edge = D.snow ? '#b9c3c4' : '#bd9a63';
  let rd = 'M', rv = 'M'; for (let x = -far; x <= far; x += 80) rd += `${x === -far ? '' : 'L'}${x} ${f1(yR(x))}`; for (let y = -1700; y <= (D.wet ? D.shore - 6 : 1700); y += 60) rv += `${y === -1700 ? '' : 'L'}${f1(xR(y))} ${y}`;
  for (let i = 0; i < 200; i++) { const x = (r() - .5) * RX * 2.7, y = (r() - .5) * RY * 2.7; if (D.wet && y > D.shore - 20) continue; tuft += D.dry ? `M${f1(x - 16)} ${f1(y)}q16 -7 32 0` : D.ward ? `M${f1(x)} ${f1(y)}h${f1(8 + r() * 10)}` : `M${f1(x)} ${f1(y)}l-4 -9m4 9l0 -12m0 12l5 -8`; }
  const lane = D.things.filter(t => t.house && !t.near).map(t => { const y = yR(t.x), side = t.y < y ? 6 : -6; return Math.abs(y - t.y) < 330 ? `M${f1(t.x)} ${f1(t.y + 2)}Q${f1(t.x + 14)} ${f1((t.y + y) / 2)} ${f1(t.x + 4)} ${f1(y - side)}` : ''; }).join('');
  const water = !D.wet ? '' : (() => { const s = D.shore; let d = `M-2600 ${s + 30}`; for (let x = -2600; x <= 2600; x += 130) d += `Q${x + 32} ${f1(s + 6 + Math.sin(x / 210) * 22)} ${x + 130} ${f1(s + 16 + Math.sin((x + 130) / 210) * 22)}`; const wv = Array.from({ length: 60 }, () => { const x = (r() - .5) * RX * 2.8, y = s + 60 + r() * 700; return `M${f1(x)} ${f1(y)}q12 -8 24 0t24 0`; }).join(''); return `<path d="${d}V2000H-2600Z" fill="${D.snow ? '#bcd6dd' : '#8fbcc0'}" stroke="#6d9298" stroke-width="5"/><path d="${d}" fill="none" stroke="#f3e6bd" stroke-width="12" stroke-opacity=".7" transform="translate(0 -9)"/>${ln(wv, '#fff', 3, .6)}${at(RX * .22, s + 96, 1, boat)}${at(-RX * .58, s + 128, .84, boat)}`; })();
  for (const t of D.things) { if (t.ghost) continue; g += `<g transform="translate(${f1(t.x)} ${f1(t.oy != null ? t.oy : t.y)})"${t.spot ? ` class="hs" data-s="${esc(t.spot)}"` : ''}>${t.art}</g>`; if (t.n) lbs += lab(t.x, t.flat ? t.y + t.h / 2 - 4 : t.y, t.pr, t.pr <= 4 ? 0 : 1, t.n, t.who ? 'pn' : '', 18, t.spot ? ` data-s="${esc(t.spot)}"` : ''); }
  const pic = (n, R, col, w) => `<circle r="${R + w}" fill="${col}"/><foreignObject x="${-R}" y="${-R}" width="${R * 2}" height="${R * 2}"><div xmlns="http://www.w3.org/1999/xhtml" class="hm-face">${o.face && o.face(n) || esc((n.name || '나')[0])}</div></foreignObject>`;
  const mx = D.mx, my = 6, hy = D.hy; let who = '';
  // 나는 집 곁에 붉은 동그라미로, 식구는 집 앞에 작게 선다. 멀어져도 얼굴이 너무 작아지지 않게 화면 크기에 맞춘다
  who += `<g class="hm-me" transform="translate(${mx} ${my})"><circle class="hm-pulse" r="54" fill="none" stroke="#d1281a" stroke-width="4"/>${pic({ me: true }, 46, '#c4261a', 6)}</g>` + lab(mx, my + 52, -2, 0, '나', 'me', 14);
  D.faces.forEach((x, i) => { const n = D.faces.length, gap = box.W / box.H < 1 ? Math.min(112, (box.W - 130) / n) : 78, X = (i - (n - 1) / 2) * gap + (box.W / box.H < 1 ? box.x0 + box.W / 2 - 62 : 0), Y = hy + 96; who += `<g class="hm-fam" transform="translate(${f1(X)} ${Y})"><title>${esc(x.n.name)} · ${esc(x.rel)}</title>${pic(x.n, 25, '#3d6b4a', 3.4)}</g>`; lbs += lab(X, Y + 28, 1 + i / 10, 2, D.gate ? x.n.name : x.rel === '형제자매' ? x.n.name : x.rel, 'fam', 13); });
  for (const t of D.things) if (t.who) who += `<g class="hm-fam" transform="translate(${f1(t.x - t.w / 2 - 6)} ${f1(t.y - 26)})"><title>${esc([t.who.n.name, t.who.job, t.who.rel].filter(Boolean).join(' · '))}</title>${pic(t.who.n, 24, t.who.k === '원수' ? '#7d1d14' : '#3d6b4a', 3.4)}</g>`;
  lbs += lab(0, -D.hh - 6, -1, 0, D.home, 'my', -8);
  const wy = D.ways.map(w => { const c = Math.cos(w.a), fl = c < -.2 ? -1 : 1; return `<g class="hs" data-s="${esc(w.id)}" transform="translate(${f1(w.x)} ${f1(w.y)})">${shade(0, 2, 20, 5)}${ln('M0 0V-56', INK, 11)}${ln('M0 0V-56', '#a5743f', 6)}${p(fl > 0 ? 'M-28 -66H26L44 -50L26 -34H-28Z' : 'M28 -66H-26L-44 -50L-26 -34H28Z', '#e6c98c', 2.4)}</g>` + lab(w.x, w.y, 3.5, 1, w.n + ' 가는 길', 'way', 16, ` data-s="${esc(w.id)}"`); }).join('');
  return `<svg class="hm${D.snow ? ' snow' : ''}" viewBox="${f1(box.x0)} ${f1(box.y0)} ${f1(box.W)} ${f1(box.H)}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(`${D.home}과 ${D.name}`)}" style="--k:1"><defs><radialGradient id="hmSun" cx=".5" cy=".46" r=".6"><stop offset="0" stop-color="#fffbe9" stop-opacity=".55"/><stop offset="1" stop-color="#fffbe9" stop-opacity="0"/></radialGradient></defs>
    <rect x="-3600" y="-3000" width="7200" height="6000" fill="${D.ground}"/><ellipse rx="${RX * 1.3}" ry="${RY * 1.35}" fill="url(#hmSun)"/><path d="${tuft}" fill="none" stroke="${D.snow ? '#9fb0b3' : D.dry ? '#c9a868' : D.ward ? '#b7a888' : '#8d9a4e'}" stroke-width="2" stroke-opacity=".6" stroke-linecap="round"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${lane}" stroke="${edge}" stroke-width="15" stroke-opacity=".55"/><path d="${rv}" stroke="${edge}" stroke-width="${D.ward ? 70 : 42}"/><path d="${rd}" stroke="${edge}" stroke-width="${D.ward ? 78 : 50}"/><path d="${lane}" stroke="${dirt}" stroke-width="11"/><path d="${rv}" stroke="${dirt}" stroke-width="${D.ward ? 64 : 36}"/><path d="${rd}" stroke="${dirt}" stroke-width="${D.ward ? 72 : 44}"/><path d="M0 ${hy - 2}Q6 ${f1((hy + yR(0)) / 2)} 0 ${f1(yR(0))}" stroke="${dirt}" stroke-width="34"/></g>
    ${water}${g}${wy}${who}<g class="hm-lb">${lbs}</g></svg><div class="hm-rim" aria-hidden="true"></div>`;
};
// 이름표: 화면에서 늘 같은 크기로 읽히게 하고, 겹치면 덜 중요한 것을 숨긴다
H.layout = function (svg) {
  const v = svg.viewBox.baseVal, r = svg.getBoundingClientRect(); if (!r.width || !r.height) return; const k = Math.min(v.width / r.width, v.height / r.height), kl = Math.max(k, .62); svg.style.setProperty('--k', kl.toFixed(3)); svg.style.setProperty('--f', Math.max(1, Math.min(2.6, k * (r.width < 520 ? .62 : .72))).toFixed(3)); const zl = v.width > 1200 ? 0 : 1; svg.dataset.zl = v.width > 1200 ? 'far' : 'near';
  const cx = v.x + v.width / 2, cy = v.y + v.height / 2, keep = WMAP.taken(svg, r), me = svg.querySelector('.hm-me'), m = me && /\(([-\d.]+) ([-\d.]+)/.exec(me.getAttribute('transform')); if (m) { const F = +svg.style.getPropertyValue('--f'), X = r.width / 2 + (m[1] - cx) / k, Y = r.height / 2 + (m[2] - cy) / k, R = 52 * F / k; keep.push([X - R, X + R, Y - R, Y + R]); }
  for (const g of [...svg.querySelectorAll('.lb')].sort((a, b) => a.dataset.pr - b.dataset.pr)) { const q = g._q || (g._q = /\(([-\d.]+) ([-\d.]+)/.exec(g.getAttribute('transform'))), s = kl / k, X = r.width / 2 + (q[1] - cx) / k, Y = r.height / 2 + (q[2] - cy) / k + g.dataset.dy * s + (g.classList.contains('me') ? (+svg.style.getPropertyValue('--f') - 1) * 52 / k : 0), w = g.dataset.w * s / 2, b = [X - w, X + w, Y - 12 * s, Y + 12 * s], a = +g.dataset.pr < 0; const on = zl >= (g.dataset.z === '2' ? 1 : 0) && (a || !keep.some(t => b[0] < t[1] && b[1] > t[0] && b[2] < t[3] && b[3] > t[2])) && (a || b[0] > 0 && b[1] < r.width && b[3] < r.height && b[2] > 0); if (on) keep.push(b); g.style.display = on ? '' : 'none'; }
};
H.mount = function (host, o = {}) {
  css(); const svg = host.querySelector('svg.hm'); if (!svg) return null; const D = o.D, lim = H.edge(D), run = () => H.layout(svg); run(); if (typeof ResizeObserver !== 'undefined') new ResizeObserver(run).observe(svg);
  const pz = WMAP.panzoom(svg, { slice: true, wheel: o.wheel, touch: o.touch, min: 420, max: lim, run, onView: o.onView, onOut: o.onOut, clamp: (x, y, w, h) => [Math.max(-D.R[0] * 1.35 - w * .2, Math.min(D.R[0] * 1.35 - w * .8, x)), Math.max(-D.R[1] * 1.4 - h * .2, Math.min(D.R[1] * 1.4 - h * .8, y))] });
  svg._pz = pz; svg.addEventListener('click', e => { if (pz.moved()) return; const g = e.target.closest('[data-s]'); if (g && o.onSpot) o.onSpot(g.dataset.s); }); return pz;
};
function css() {
  if (document.getElementById('hm-css')) return; const s = document.createElement('style'); s.id = 'hm-css';
  s.textContent = `svg.hm{display:block;width:100%;height:100%;user-select:none;cursor:grab;font-family:inherit}svg.hm.dragging{cursor:grabbing}svg.hm .sc{transform:scale(var(--k))}svg.hm .lb rect{fill:#fffaf0;fill-opacity:.94;stroke:#b79a6a;stroke-width:1.2}svg.hm .lb text{font-size:13.5px;font-weight:700;fill:#3a2a1c}svg.hm .lb.my rect{fill:#8e1f14;stroke:#fffaf0}svg.hm .lb.my text,svg.hm .lb.me text{fill:#fff}svg.hm .lb.me rect{fill:#c4261a;stroke:#fffaf0;stroke-width:1.6}svg.hm .lb.fam rect,svg.hm .lb.pn rect{fill:#f3f8ee;stroke:#3d6b4a}svg.hm .lb.fam text,svg.hm .lb.pn text{fill:#264a32}svg.hm .lb.way rect{fill:#f3e2b6;stroke:#8a6432}svg.hm [data-s]{cursor:pointer}svg.hm .lb[data-s]:hover rect{fill:#8e1f14}svg.hm .lb[data-s]:hover text{fill:#fff}
svg.hm .hm-face{width:100%;height:100%;border-radius:50%;overflow:hidden;background:#efe3c8;display:flex;align-items:center;justify-content:center;font-weight:800;color:#5b4632}svg.hm .hm-face img{width:100%;height:100%;object-fit:cover;object-position:50% 0;transform:scale(1.55);transform-origin:50% 8%}svg.hm .hm-me .hm-face img{transform:scale(1.22);transform-origin:50% 12%}svg.hm .hm-me>*,svg.hm .hm-fam>*{transform:scale(var(--f,1))}svg.hm[data-zl="far"] .hm-fam{display:none}
@keyframes hmPulse{0%{stroke-opacity:.9;r:50px}70%,100%{stroke-opacity:0;r:74px}}svg.hm .hm-pulse{animation:hmPulse 2s ease-out infinite}@media (prefers-reduced-motion:reduce){svg.hm .hm-pulse{animation:none}}
.hm-rim{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 70% 70% at 50% 50%,rgba(246,240,225,0) 74%,rgba(246,240,225,.7) 93%,#f6f0e1 100%)}`;
  document.head.append(s);
}
H._ = { WORK, MARK, A, lvOf };
})(typeof window !== 'undefined' ? window : globalThis);
