// 큰 지도를 가까이 볼 때의 풍경(2026-12-28 사용자: 줌아웃하면 너무 횡하다. 그렇다고 빼곡한 것도 싫다)
//  WMAP.scene(svg, M)  보이는 만큼만 그려 .wm-scn에 붙인다. ui/worldmap.js의 layout 다음에 부른다
// 두 겹이다. 들판(논밭·숲·산·모래)은 땅의 칸(v2/engine/world/ground.js)에서 빛깔과 꼴을 받고, 성은 성벽을 두르고 안에 지붕과 골목을 옅게 깐다.
// 이름과 가게 그림이 앞에 서야 하므로 풍경은 옅고, 길·마을·대문·강 둘레는 비워 둔다. 저장하는 것은 없고 같은 자리에는 늘 같은 것이 선다
/* global WMAP BLD */
(function (G) {
'use strict';
const WM = G.WMAP; if (!WM) return; const n2 = n => (+n).toFixed(2), H = s => G.LIFE.LAND.hash(s);
// 획 본. 바닥 가운데가 (0,0)이고 너비가 하나쯤이다
const put = (d, x, y, k) => d.replace(/([MLQHV])([^MLQHVZ]*)/g, (m, c, n) => c + n.trim().split(/[ ,]+/).map(Number).map((q, i) => n2(c === 'H' ? x + q * k : c === 'V' ? y + q * k : i % 2 ? y + q * k : x + q * k)).join(' '));
const SH = {
  hill: ['M-.95 0Q-.62 -.16 -.46 -.42L-.34 -.36Q-.14 -.78 .04 -.86Q.2 -.7 .32 -.42L.46 -.52Q.66 -.18 .95 0Z', 'M.04 -.86Q.2 -.7 .32 -.42L.46 -.52Q.66 -.18 .95 0H.34Q.3 -.4 .04 -.86Z'],
  karst: ['M-.86 0Q-.9 -.5 -.62 -.56Q-.36 -.56 -.36 0ZM.28 0Q.26 -.66 .56 -.72Q.88 -.66 .86 0ZM-.36 0Q-.4 -.92 0 -1Q.42 -.92 .38 0Z', 'M.06 -1Q.42 -.92 .38 0H.16Q.28 -.6 .06 -1ZM.6 -.72Q.88 -.66 .86 0H.7Q.78 -.4 .6 -.72Z'],
  pillar: ['M-.8 0L-.74 -.5L-.62 -.56L-.54 0ZM-.5 0L-.42 -.86L-.26 -.92L-.18 0ZM-.12 0L-.02 -.62L.12 -.66L.2 0ZM.26 0L.34 -.98L.5 -.92L.58 0ZM.64 0L.68 -.54L.8 -.5L.86 0Z', 'M-.3 -.92L-.26 -.92L-.18 0H-.3ZM.44 -.94L.5 -.92L.58 0H.44Z'],
  mesa: ['M-.95 0L-.8 -.32L-.66 -.36L-.6 -.56H-.12L-.04 -.4H.1L.18 -.72H.66L.76 -.36L.95 0Z', 'M.4 -.72H.66L.76 -.36L.95 0H.5ZM-.3 -.56H-.12L-.04 -.4L0 0H-.2Z'],
  cone: ['M-.95 0Q-.46 -.14 -.24 -.78Q0 -.7 .24 -.78Q.46 -.14 .95 0Z', 'M.06 -.74Q.16 -.76 .24 -.78Q.46 -.14 .95 0H.36Q.12 -.3 .06 -.74Z'],
  dune: ['M-.95 0Q-.5 -.36 -.1 -.34Q.1 -.2 .3 -.1Q.6 -.24 .95 0Z', 'M-.1 -.34Q.1 -.2 .3 -.1L.1 0H-.16Q.02 -.16 -.1 -.34Z'],
  round: ['M-.2 -.16Q-.26 -.34 -.1 -.4Q0 -.54 .12 -.4Q.28 -.34 .2 -.16Q0 -.08 -.2 -.16Z'], pine: ['M-.2 -.08L-.08 -.28H-.14L0 -.6L.14 -.28H.08L.2 -.08Z'], palm: ['M0 -.38Q-.24 -.46 -.28 -.2Q-.14 -.34 0 -.36Q.14 -.34 .28 -.2Q.24 -.46 0 -.38Z'], bamboo: ['M-.1 -.1Q-.16 -.4 -.06 -.58Q.02 -.4 0 -.1ZM.04 -.1Q.02 -.36 .12 -.5Q.18 -.32 .14 -.1Z'],
  plot: ['M-.62 .2L-.46 -.2H.62L.46 .2Z'], rows: ['M-.44 .16L-.3 -.16M-.24 .16L-.1 -.16M-.04 .16L.1 -.16M.16 .16L.3 -.16M.36 .16L.5 -.16'], grass: ['M-.4 0L-.46 -.14M-.34 0V-.18M-.28 0L-.22 -.14M.2 .1L.14 -.04M.26 .1V-.08M.32 .1L.38 -.04'], reed: ['M-.2 .04Q-.22 -.24 -.28 -.4M-.08 .04V-.46M.04 .04L.08 -.36M.16 .04Q.2 -.22 .28 -.36'],
};
// 빛깔의 이름(v2/data/biome.js L.GROUND)마다: h 산의 꼴 c 산빛 t 나무 g 나뭇빛 f 밭빛 · w [밭, 산, 숲, 풀]이 놓이는 몫
const GR0 = ['#86ab62', '#5f8448'], T = {
  들: { h: 'hill', c: ['#b7bf8c', '#8d9a62'], t: 'round', g: GR0, f: ['#e3cf74', '#c8cf7e'], w: [.5, .03, .2, .1] }, '물가 들': { h: 'hill', c: ['#a5c08c', '#759463'], t: 'round', g: ['#93b86a', '#668b4b'], f: ['#cbd98a', '#b2d3a6'], w: [.46, .03, .2, .14] },
  누런언덕: { h: 'dune', c: ['#d6b377', '#ab8449'], t: 'round', g: ['#a3a75c', '#7a7f3f'], f: ['#dfc472', '#d2b066'], w: [.28, .3, .1, .06] }, 산: { h: 'hill', c: ['#b9ae8c', '#8b7e5c'], t: 'pine', g: ['#7a9a66', '#53744a'], f: ['#d9cd80', '#c4c67e'], w: [.12, .36, .24, .04] },
  숲: { h: 'hill', c: ['#92ad7c', '#637f54'], t: 'pine', g: ['#74996a', '#4d7049'], f: ['#cfd084', '#b9c67a'], w: [.12, .22, .42, .02] }, 초원: { h: 'dune', c: ['#c3c77e', '#969d55'], t: 'round', g: ['#a5b266', '#7a8745'], f: ['#cfcf86', '#c0c678'], w: [.04, .1, .04, .42] },
  오아시스: { h: 'dune', c: ['#e2c78a', '#b99557'], t: 'palm', g: ['#8fae5c', '#66853f'], f: ['#cfd184', '#b8c974'], w: [.24, .14, .3, .04] }, 사막: { h: 'dune', c: ['#e6cb92', '#c09c60'], t: 'palm', g: ['#a9b06a', '#7f8746'], f: ['#dcc47e', '#d2b872'], w: [.02, .44, .03, .02] }, 눈: { h: 'hill', c: ['#dbe5ea', '#a5b7c0'], t: 'pine', g: ['#7c9c92', '#56766d'], f: ['#dfe2cf', '#d2d9c8'], w: [.05, .32, .28, .02] },
};
const V = { '큰 협곡': { h: 'mesa', w: [.12, .4, .16, .04] }, '갈대 호수': { t: 'reed', w: [.34, .01, .34, .1] }, '붉은 바위': { h: 'mesa' }, '둥근 봉우리': { h: 'karst', t: 'bamboo', w: [.28, .3, .2, .02] }, 소금땅: { t: 'reed', f: ['#f3f1e8', '#dfe6e2'] }, '김 나는 산': { h: 'cone' }, 다락논: { f: ['#c5d98c', '#a9cfb8'], w: [.44, .22, .16, .02] }, '모래 바다': {}, '불타는 산': { h: 'mesa' },
  '꽃 피는 들': { g: ['#e9a9b6', '#b9748a'], f: ['#f2dc62', '#e6d27a'] }, '자작나무 숲': { t: 'round', g: ['#c6c16a', '#928e43'] }, 대숲: { t: 'bamboo' }, '구름 봉우리': { h: 'hill' }, '단풍 산': { t: 'round', g: ['#d5803f', '#a25426'] }, '바닷가 벼랑': { h: 'mesa' }, 갯벌: { t: 'reed', w: [.24, .01, .34, .06] }, '물에 잠긴 숲': { t: 'round', g: ['#5f9a76', '#3f7354'], w: [.06, .02, .56, .1] }, '독안개 숲': { t: 'round', g: ['#7b8f56', '#566639'] },
  '바람 벌판': { h: 'mesa', w: [.02, .4, .03, .04] }, '검은 흙': { f: ['#d8c36c', '#b0966a'], t: 'round' }, '얼음 강': {}, 돌숲: { h: 'pillar', w: [.12, .36, .2, .04] }, '붉은 흙': { f: ['#dfc66e', '#d99b6c'], t: 'round' } };
const LK = {}, look = n => { if (LK[n]) return LK[n]; const D = G.LAND, b = (D.GROUND_OF || {})[n] || n, hm = G.HMAP && G.HMAP._ && G.HMAP._.LOOK[n]; return LK[n] = Object.assign({}, T[b] || T.들, hm && hm.c ? { c: hm.c } : null, V[n]); };
let SEG = null; // 길과 강. 풍경이 비켜 선다
const segs = () => { if (SEG) return SEG; SEG = []; const M = G.LIFE.LAND.map(), add = (l, w) => { for (let i = 1; i < l.length; i++) SEG.push([l[i - 1][0], l[i - 1][1], l[i][0], l[i][1], w]); }; for (const a in M.at) for (const b of M.at[a].road) if (a < b) add(WM.roadPts([a, b])[0], M.main.has(a + '|' + b) ? .5 : .36); for (const z of (G.MAPGEO || {}).rivers || []) add(z.pts, 1.1); return SEG; };
const dSeg = (x, y, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(s[0] + dx * t - x, s[1] + dy * t - y); };
const wallOf = p => ({ 성: 1, 관문: .8 }[p.t] || 0), flatOf = p => ({ 진: .82, 새외: .74 }[p.t] || 0), RX = 3.95, RY = 3.1;
const grow = id => ({ '큰 도시': 1.06, 도시: 1 }[G.LIFE.SETTLE.size(id)] || .92), cityR = (id, p) => { const k = (wallOf(p) || flatOf(p)) * (wallOf(p) ? grow(id) : 1); return k ? [RX * k, RY * k] : null; };
// 들판 한 조각. st 칸의 너비, sz 그림의 너비
function land(M, x0, y0, W, st, sz, block) {
  const GR = G.LIFE.GROUND, B = {}, add = (z, fill, stroke, d) => { const k = `${z}|${fill}|${stroke}`; B[k] = (B[k] || '') + d; }, near = segs().filter(s => Math.max(s[0], s[2]) > x0 - 2 && Math.min(s[0], s[2]) < x0 + W + 2 && Math.max(s[1], s[3]) > y0 - 2 && Math.min(s[1], s[3]) < y0 + W + 2), bk = block.filter(b => b.x > x0 - 6 && b.x < x0 + W + 6 && b.y > y0 - 6 && b.y < y0 + W + 6);
  for (let y = y0 + st * .5; y < y0 + W; y += st * .72) for (let x = x0 + st * .5; x < x0 + W; x += st) { const q = `들|${n2(x)}|${n2(y)}`, X = x + (H(q + '가로') - .5) * st * .7, Y = y + (H(q + '세로') - .5) * st * .5; if (!WM.sees(M, X, Y) || !GR.dry(X, Y) || !GR.dry(X, Y + sz * .4) || near.some(s => dSeg(X, Y - sz * .1, s) < s[4] + sz * .34)) continue;
    let farm = false, hit = false; for (const b of bk) { const dx = Math.abs(b.x - X), dy = Y - b.y; if (dx < b.w + sz * .5 && dy > -b.u && dy < b.d + sz * .5) { hit = true; break; } if (b.v && dx < 3 && Math.abs(dy) < 2.4) farm = true; } if (hit) continue;
    // 멀리서는 같은 것끼리 무리 짓고 사이를 비운다. 고르게 흩으면 얼룩처럼 보인다
    const far = st > 3, L = look(GR.tone(X, Y)), cx = Math.floor(X / 15), cy = Math.floor(Y / 11), cq = `무리|${cx}|${cy}`; if (far) { const gx = (cx + .3 + H(cq + 'x') * .4) * 15, gy = (cy + .3 + H(cq + 'y') * .4) * 11; if (H(cq) > .42 || Math.hypot((X - gx) / 5.4, (Y - gy) / 3.6) > 1) continue; }
    const r = far ? H(cq + '몫') * (L.w[0] + L.w[1] + L.w[2]) : H(q + '몫'), v = H(q + '꼴'), w = farm ? [Math.max(L.w[0], L.w[0] > .1 ? .72 : L.w[0]), L.w[1] * .3, L.w[2] * .6, L.w[3]] : L.w, k = sz * (.86 + v * .3);
    if (r < w[0]) { const f = L.f[v > .55 ? 1 : 0]; add(0, f, '#a58c4e', put(SH.plot[0], X, Y, k)); add(1, 'none', '#8f8440', put(SH.rows[0], X, Y, k)); if (v > .6) { const f2 = L.f[v > .8 ? 0 : 1]; add(0, f2, '#a58c4e', put(SH.plot[0], X + k * .22, Y + k * .46, k * .82)); add(1, 'none', '#8f8440', put(SH.rows[0], X + k * .22, Y + k * .46, k * .82)); } }
    else if (r < w[0] + w[1]) { const h = SH[L.h]; add(2, L.c[0], L.c[1], put(h[0], X, Y, k * 1.12)); add(3, L.c[1], 'none', put(h[1], X, Y, k * 1.12)); if (L.c[0] === T.눈.c[0] || L === LK['얼음 강']) add(4, '#fff', 'none', put('M.04 -.86Q-.08 -.8 -.16 -.6L-.06 -.52L.02 -.6L.12 -.5L.24 -.56Q.14 -.78 .04 -.86Z', X, Y, k * 1.12)); }
    else if (r < w[0] + w[1] + w[2]) { const t = SH[L.t][0], line = L.t === 'reed', n = 2 + Math.floor(v * 4); for (let i = 0; i < n; i++) { const a = [[0, 0], [-.34, .1], [.32, .06], [-.14, -.18], [.18, -.2]][i], tx = X + a[0] * k, ty = Y + a[1] * k, z = k * (.86 + H(q + i) * .3); if (!line) add(5, 'none', '#6b4f30', `M${n2(tx)} ${n2(ty)}V${n2(ty - z * .14)}`); add(6, line ? 'none' : i % 2 ? L.g[1] : L.g[0], line ? L.g[1] : L.g[1], put(t, tx, ty, z)); } }
    else if (r < w[0] + w[1] + w[2] + w[3]) add(5, 'none', L.g[1], put(SH.grass[0], X, Y, k)); }
  return Object.keys(B).sort().map(k => { const [z, f, s] = k.split('|'); return `<path d="${B[k]}" fill="${f}" stroke="${s}"${z === '3' ? ' fill-opacity=".45"' : ''}/>`; }).join('');
}
// 성 하나. 성벽, 길이 드나드는 문, 옅은 지붕과 골목
function town(M, id, p, marks) {
  const R = cityR(id, p), D = G.LAND, A = G.LIFE.LAND, bio = A.biome(id), L = look((D.BIOME[bio] || {}).g || '들'), [X, Y] = R, wall = wallOf(p), ra = G.BLD.rampart(id), GR = G.LIFE.GROUND, dryK = {}, wet = !wall, se = (a, k = 1) => { const q = se0(a, k); if (!wet) return q; const i = Math.round(a * 24); let f = dryK[i]; if (f == null) { f = 1; const e = se0(a, 1); while (f > .25 && !GR.dry(p.x + e[0] * f, p.y + e[1] * f)) f -= .08; dryK[i] = f; } return [q[0] * f, q[1] * f]; }, se0 = (a, k = 1) => [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .62 * X * k, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .62 * Y * k], ring = (a0, a1, dy = 0, k = 1) => { const n = Math.max(4, Math.round(Math.abs(a1 - a0) * 9)), o = []; for (let i = 0; i <= n; i++) { const q = se(a0 + (a1 - a0) * i / n, k); o.push(`${n2(q[0])} ${n2(q[1] + dy)}`); } return o; };
  // 길마다 문 하나. 가까운 문끼리는 합친다
  const doors = []; for (const b of A.map().at[id].road) { const l = WM.roadPts([id, b])[0].map(q => [q[0] - p.x, q[1] - p.y]), c = l.find(q => (Math.abs(q[0]) / X) ** 3.2 + (Math.abs(q[1]) / Y) ** 3.2 > 1) || l[l.length - 1], a = Math.atan2(c[1] / Y, c[0] / X); if (!doors.some(d => Math.abs(Math.atan2(Math.sin(d - a), Math.cos(d - a))) < .5)) doors.push(a); }
  const at = a => { let lo = 0, hi = 1.6; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, x = Math.cos(a) * m, y = Math.sin(a) * m; if (Math.abs(x) ** 3.2 + Math.abs(y) ** 3.2 > 1) hi = m; else lo = m; } return [Math.cos(a) * lo * X, Math.sin(a) * lo * Y]; }, dr = doors.map(at);
  const st = dr.map(d => `M0 0L${n2(d[0])} ${n2(d[1])}`).join('') + `M${ring(0, 6.2832, 0, .6).join('L')}Z`;
  let o = `<path d="M${ring(0, 6.2832).join('L')}Z" fill="${mix(D.GROUND[(D.BIOME[bio] || {}).g || '들'] || '#e0e2a8', wall ? '#ecdcb4' : '#eedfb8', .62)}" stroke="${wall ? '#a58c62' : '#c9b283'}" stroke-width=".05"${wall ? '' : ' stroke-dasharray=".2 .14"'}/><path d="${st}" fill="none" stroke="#cbb68a" stroke-width=".3" stroke-linecap="round"/><path d="${st}" fill="none" stroke="#f0e4c2" stroke-width=".22" stroke-linecap="round"/>`;
  if (wall) o += `<path d="M${ring(-3.1416, 0).join('L')}L${ring(0, -3.1416, -.34).join('L')}Z" fill="${ra.stone}" stroke="#4a3321" stroke-width=".035"/><path d="M${ring(-3.1416, 0, -.38).join('L')}" fill="none" stroke="#4a3321" stroke-width=".11" stroke-dasharray=".13 .1"/>`;
  // 지붕. 가게와 대문과 한가운데, 길 위에는 두지 않는다
  const z = .0060, rows = [], hk = Object.keys(D.HOUSE).find(k => D.HOUSE[k].includes(bio)) || '초가', near = marks.filter(m => Math.abs(m[0] - p.x) < X + 1 && Math.abs(m[1] - p.y) < Y + 1).map(m => [m[0] - p.x, m[1] - p.y]); let trees = '';
  for (let y = -Y + .62, i = 0; y < Y - .2; y += .35, i++) { const l = []; for (let x = -X + .4 + i % 2 * .18; x < X - .3; x += .43) { if (wet && (!GR.dry(p.x + x, p.y + y) || !GR.dry(p.x + x, p.y + y + .25) || !GR.dry(p.x + x * 1.12, p.y + y * 1.12))) continue; const q = `${id}|지붕|${i}|${n2(x)}`, h = H(q), xx = x + (h - .5) * .1; if ((Math.abs(xx) / (X - .3)) ** 3.2 + (Math.abs(y - .1) / (Y - .28)) ** 3.2 > 1 || Math.abs(xx) < .95 && y > -1 && y < .62 || dr.some(d => dSeg(xx, y - .1, [0, 0, d[0], d[1]]) < .27) || Math.abs(Math.hypot(xx / X, (y - .08) / Y) - .64) < .045 || near.some(m => Math.abs(m[0] - xx) < .56 && y - m[1] > -.62 && y - m[1] < .52)) continue; const g = H(q + '비움'); if (g < .15) { if (g < .07) trees += put(SH[L.t === 'reed' ? 'round' : L.t][0], xx, y, .62); continue; } l.push([xx / z, h < .34 && hk !== '초가' ? hk : h < .2 ? '초가' : h > .9 ? '이층' : '기와', .92 + h * .12]); } if (l.length) rows.push({ y: Math.round(y / z), l }); }
  o += `<g class="wm-rf"><g transform="scale(${z})">${G.BLD.roofs(rows)}</g><path d="${trees}" fill="${L.g[0]}" stroke="${L.g[1]}" stroke-width=".03"/></g>`;
  if (wall) { o += `<path d="M${ring(0, 3.1416).join('L')}L${ring(3.1416, 0, -.4).join('L')}Z" fill="${ra.stone}" stroke="#4a3321" stroke-width=".035"/><path d="M${ring(0, 3.1416, -.44).join('L')}" fill="none" stroke="#4a3321" stroke-width=".11" stroke-dasharray=".13 .1"/>`;
    const tw = [.62, 2.52, 3.76, 5.66].filter(a => !doors.some(d => Math.abs(Math.atan2(Math.sin(d - a), Math.cos(d - a))) < .3)); o += tw.map(a => { const q = at(a); return `<g transform="translate(${n2(q[0])} ${n2(q[1] + .06)}) scale(.0056)">${ra.tower}</g>`; }).join('');
    o += dr.slice().sort((a, b) => a[1] - b[1]).map(q => `<g transform="translate(${n2(q[0])} ${n2(q[1] + .08)}) scale(.0058)">${ra.side}</g>`).join(''); }
  return `<g transform="translate(${n2(p.x)} ${n2(p.y)})">${o}</g>`;
}
// 성벽에 걸친 마을은 벽 밖으로 비켜 그린다. 자료의 자리는 그대로다
WM.offWall = function (id, x, y) { const p = (G.PLACES2 || {})[id], R = p && G.LIFE.SETTLE && cityR(id, p); if (!R) return [x, y]; const dx = x - p.x, dy = y - p.y, a = R[0] + .75, b = R[1] + .62, q = ((Math.abs(dx) / a) ** 3.2 + (Math.abs(dy - .15) / b) ** 3.2) ** (1 / 3.2); return q >= 1 || q < .01 ? [x, y] : [p.x + dx / q, p.y + (dy - .15) / q + .15]; };
const mix = (a, b, t) => { const h = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), x = h(a), y = h(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
WM.cityOpen = k => k < .0455; // 이보다 가까우면 도시 그림 하나가 풀려 성벽과 집들이 보인다
WM.scene = function (svg, M) {
  const g = svg.querySelector('.wm-scn'); if (!g || !M || !M.P || !G.LIFE.GROUND || !G.LIFE.SETTLE || !G.BLD) return; const zl = +svg.dataset.zl; if (zl < 3) return; const v = svg.viewBox.baseVal;
  const S = g._s || (g._s = { done: new Set(), town: new Set(), xy: [...svg.querySelectorAll('.wm-mk > .mk.vl, .wm-mk > .mk.gt')].map(e => { const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(e.getAttribute('transform')); return [+m[1], +m[2], e.classList.contains('vm')]; }) }), [far, nearG, ct] = g.children;
  if (!S.block) S.block = Object.entries(G.PLACES2).map(([id, p]) => { const R = cityR(id, p); return R ? { x: p.x, y: p.y, w: R[0] + .1, u: R[1] + .5, d: R[1] + .3 } : { x: p.x, y: p.y, w: 1, u: 1, d: .7 }; }).concat(S.xy.map(m => ({ x: m[0], y: m[1], w: .72, u: .75, d: .45, v: m[2] })));
  const [host, W, st, sz] = zl === 3 ? [far, 36, 3.4, 2.5] : [nearG, 9, 1.62, .82]; let n = 0;
  for (let i = Math.floor(v.x / W); i <= (v.x + v.width) / W; i++) for (let j = Math.floor(v.y / W); j <= (v.y + v.height) / W; j++) { const key = `${zl}|${i}|${j}`; if (S.done.has(key)) continue; if (n++ >= 6) { requestAnimationFrame(() => svg.isConnected && WM.scene(svg, M)); return; } S.done.add(key); host.insertAdjacentHTML('beforeend', land(M, i * W, j * W, W, st, sz, S.block)); }
  if (svg.dataset.zz) for (const [id, p] of Object.entries(G.PLACES2)) { const R = cityR(id, p); if (!R || S.town.has(id) || id === 'heidian' || !WM.sees(M, p.x, p.y) || p.x + R[0] < v.x || p.x - R[0] > v.x + v.width || p.y + R[1] < v.y || p.y - R[1] > v.y + v.height) continue; if (n++ >= 6) { requestAnimationFrame(() => svg.isConnected && WM.scene(svg, M)); return; } S.town.add(id); ct.insertAdjacentHTML('beforeend', town(M, id, p, S.xy)); }
};
WM._scene = { SH, look, land, town };
})(typeof window !== 'undefined' ? window : globalThis);
