// 세력 지도 그리기(v3). 지형(data/mapgeo.js) 위에 세력 땅을 매끈한 국경으로 칠하고 깃발·고을·소문을 얹는다.
// 그림은 세계 좌표(PLACES2와 같은 판)로 한 번 만들고, 확대·이동은 viewBox만 바꾼다. 글자·깃발·점은 화면 크기로 고정한다(--k).
// 설계: docs/v3-world-map-design.md(무엇을 어떻게 보이나), docs/v3-world-tech.md(그리는 방법과 대안)
(function (G) {
  'use strict';
  const WM = G.WMAP = {};
  const ST = 2.5, RAD = 34; // 영역 칸 크기, 주인 있는 고을이 미치는 거리
  const f1 = v => Math.round(v * 10) / 10;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // ---------- 도형 도구 ----------
  function rng(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function chaikin(p, n, closed) {
    for (let k = 0; k < n; k++) {
      const q = [], m = p.length;
      for (let i = 0; i < (closed ? m : m - 1); i++) { const a = p[i], b = p[(i + 1) % m]; q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
      if (!closed) { q.unshift(p[0]); q.push(p[m - 1]); }
      p = q;
    }
    return p;
  }
  // 선을 잘게 나눠 옆으로 흔든다(해안이 붓으로 그은 듯 보이게). 판 가장자리 위의 선은 흔들지 않는다
  function rough(p, amp, seed, closed) {
    const R = rng(seed), out = [], m = p.length, W = 650, H = 520, edge = q => q[0] <= -300 || q[0] >= W + 300 || q[1] <= -300 || q[1] >= H + 300;
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const a = p[i], b = p[(i + 1) % m], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.round(L / 3.5)), nx = -dy / L, ny = dx / L, A = edge(a) && edge(b) ? 0 : amp;
      for (let j = 0; j < n; j++) { const t = j / n, o = j === 0 ? 0 : (R() - 0.5) * 2 * A; out.push([a[0] + dx * t + nx * o, a[1] + dy * t + ny * o]); }
    }
    if (!closed) out.push(p[m - 1]);
    return out;
  }
  const dOf = (p, closed) => p.map((q, i) => (i ? 'L' : 'M') + f1(q[0]) + ' ' + f1(q[1])).join('') + (closed ? 'Z' : '');
  function pip(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }

  // ---------- 칸: 칸마다 뭍인지, 가장 가까운 고을 ----------
  let _grid = null;
  function grid() {
    if (_grid) return _grid;
    const g = G.MAPGEO, P = G.PLACES2, ids = Object.keys(P), NX = Math.ceil(g.W / ST), NY = Math.ceil(g.H / ST);
    const near = new Int16Array(NX * NY).fill(-1), land = new Uint8Array(NX * NY), B = {};
    ids.forEach((id, i) => { const p = P[id], k = Math.floor(p.x / RAD) + ',' + Math.floor(p.y / RAD); (B[k] = B[k] || []).push(i); });
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const cx = (i + 0.5) * ST, cy = (j + 0.5) * ST, bx = Math.floor(cx / RAD), by = Math.floor(cy / RAD); let best = -1, bd = RAD * RAD;
      for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const pi of B[(bx + u) + ',' + (by + v)] || []) { const p = P[ids[pi]], d = (p.x - cx) ** 2 + (p.y - cy) ** 2; if (d < bd) { bd = d; best = pi; } }
      near[j * NX + i] = best;
      land[j * NX + i] = pip(g.land, cx, cy) || g.isles.some(s => pip(s.pts, cx, cy)) ? 1 : 0;
    }
    _grid = { NX, NY, ids, near, land, B, idx: Object.fromEntries(ids.map((id, i) => [id, i])) };
    return _grid;
  }

  // ---------- 영역 등고선(행진 사각형) ----------
  // 세력 칸을 1, 나머지를 0으로 놓고 한 번 흐린 뒤 0.5 높이의 등고선을 뽑는다. 이웃한 두 세력의 국경은 같은 선에서 만난다
  function contour(cells) {
    const gr = grid(), NX = gr.NX; let i0 = 1e9, i1 = -1, j0 = 1e9, j1 = -1;
    for (const c of cells) { const i = c % NX, j = (c / NX) | 0; if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j; }
    const pad = 3, w = i1 - i0 + 1 + pad * 2, h = j1 - j0 + 1 + pad * 2; let a = new Float32Array(w * h);
    for (const c of cells) { const i = c % NX - i0 + pad, j = ((c / NX) | 0) - j0 + pad; a[j * w + i] = 1; }
    for (let pass = 0; pass < 1; pass++) { // [1 2 1] 흐리기, 가로·세로
      const b = new Float32Array(w * h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b[j * w + i] = ((i > 0 ? a[j * w + i - 1] : 0) + 2 * a[j * w + i] + (i < w - 1 ? a[j * w + i + 1] : 0)) / 4;
      const c2 = new Float32Array(w * h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) c2[j * w + i] = ((j > 0 ? b[(j - 1) * w + i] : 0) + 2 * b[j * w + i] + (j < h - 1 ? b[(j + 1) * w + i] : 0)) / 4;
      a = c2;
    }
    const V = (i, j) => a[j * w + i], X = i => (i + i0 - pad + 0.5) * ST, Y = j => (j + j0 - pad + 0.5) * ST, iso = 0.5;
    const pt = {}, segs = [];
    const P = (k, x, y) => { if (!pt[k]) pt[k] = [x, y]; return k; };
    const top = (i, j) => { const t = (iso - V(i, j)) / (V(i + 1, j) - V(i, j)); return P('h' + i + ',' + j, X(i) + t * ST, Y(j)); };
    const bot = (i, j) => { const t = (iso - V(i, j + 1)) / (V(i + 1, j + 1) - V(i, j + 1)); return P('h' + i + ',' + (j + 1), X(i) + t * ST, Y(j + 1)); };
    const lef = (i, j) => { const t = (iso - V(i, j)) / (V(i, j + 1) - V(i, j)); return P('v' + i + ',' + j, X(i), Y(j) + t * ST); };
    const rig = (i, j) => { const t = (iso - V(i + 1, j)) / (V(i + 1, j + 1) - V(i + 1, j)); return P('v' + (i + 1) + ',' + j, X(i + 1), Y(j) + t * ST); };
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const tl = V(i, j) >= iso, tr = V(i + 1, j) >= iso, br = V(i + 1, j + 1) >= iso, bl = V(i, j + 1) >= iso, c = (tl << 3) | (tr << 2) | (br << 1) | bl;
      if (c === 0 || c === 15) continue;
      const mid = (V(i, j) + V(i + 1, j) + V(i + 1, j + 1) + V(i, j + 1)) / 4 >= iso, S = (p, q) => segs.push([p, q]);
      switch (c) {
        case 1: case 14: S(lef(i, j), bot(i, j)); break;
        case 2: case 13: S(bot(i, j), rig(i, j)); break;
        case 3: case 12: S(lef(i, j), rig(i, j)); break;
        case 4: case 11: S(top(i, j), rig(i, j)); break;
        case 6: case 9: S(top(i, j), bot(i, j)); break;
        case 7: case 8: S(lef(i, j), top(i, j)); break;
        case 5: if (mid) { S(lef(i, j), top(i, j)); S(bot(i, j), rig(i, j)); } else { S(lef(i, j), bot(i, j)); S(top(i, j), rig(i, j)); } break;
        case 10: if (mid) { S(top(i, j), rig(i, j)); S(lef(i, j), bot(i, j)); } else { S(lef(i, j), top(i, j)); S(bot(i, j), rig(i, j)); } break;
      }
    }
    // 조각을 이어 닫힌 고리로
    const adj = {}; segs.forEach((s, n) => { for (const k of s) (adj[k] = adj[k] || []).push(n); });
    const used = new Uint8Array(segs.length), rings = [];
    for (let n = 0; n < segs.length; n++) {
      if (used[n]) continue; used[n] = 1; const ring = [segs[n][0]]; let cur = segs[n][1];
      while (cur !== ring[0]) { ring.push(cur); const nx = (adj[cur] || []).find(m => !used[m]); if (nx == null) break; used[nx] = 1; cur = segs[nx][0] === cur ? segs[nx][1] : segs[nx][0]; }
      if (ring.length > 3) rings.push(chaikin(ring.map(k => pt[k]), 2, true));
    }
    return rings.map(r => dOf(r, true)).join('');
  }
  // 고을 주인(place id → 세력 id)에서 세력마다 영역 경로를 만든다. 판도가 같으면 다시 계산하지 않는다
  const _terr = new Map();
  WM.territories = function (owners) {
    const gr = grid(), key = gr.ids.map(id => owners[id] || '').join(','); if (_terr.has(key)) return _terr.get(key);
    // 칸마다 가장 가까운 「주인 있는」 고을을 고른다. 주인 없는 고을은 땅을 차지하지 않는다(구멍이 생기지 않게). 어느 세력에서도 멀면 빈 땅이다
    const cells = {}, P = G.PLACES2, NX = gr.NX;
    for (let c = 0; c < gr.near.length; c++) {
      if (gr.near[c] < 0) continue; const i = c % NX, j = (c / NX) | 0, cx = (i + 0.5) * ST, cy = (j + 0.5) * ST, bx = Math.floor(cx / RAD), by = Math.floor(cy / RAD); let best = null, bd = RAD * RAD;
      for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const pi of gr.B[(bx + u) + ',' + (by + v)] || []) { const id = gr.ids[pi]; if (!owners[id]) continue; const p = P[id], d = (p.x - cx) ** 2 + (p.y - cy) ** 2; if (d < bd) { bd = d; best = id; } }
      const f = best && owners[best]; if (f) (cells[f] = cells[f] || []).push(c);
    }
    const out = {}; for (const f in cells) out[f] = { d: contour(cells[f]), n: cells[f].length };
    if (_terr.size > 24) _terr.clear(); _terr.set(key, out); return out;
  };

  // ---------- 색 ----------
  const HUE = { 정: [168, 228], 사: [10, 36], 마: [276, 320], 관: [42, 52], 중: [78, 112], 암: [30, 40] };
  const SIDE = { 정: ['#4c93a3', '#1f5866'], 사: ['#d08a45', '#7a4416'], 마: ['#8f5aa6', '#4c2160'], 관: ['#c9a640', '#6f5713'], 중: ['#8c9a66', '#4a5530'], 암: ['#8a8378', '#45403a'] };
  const REL = { mine: ['#d9553a', '#8e1f14'], ally: ['#5c9e5f', '#245a2a'], foe: ['#b0453a', '#5e1611'], none: ['#b4aa98', '#6d6555'] };
  WM.color = function (F, view) {
    if (F.mine) return { fill: REL.mine[0], edge: REL.mine[1] };
    if (view === 'rel') { const r = REL[F.rel] || REL.none; return { fill: r[0], edge: r[1] }; }
    const t = HUE[F.t] ? F.t : '중';
    if (view === 'side') return { fill: SIDE[t][0], edge: SIDE[t][1] };
    let h = 0; for (const ch of String(F.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const [a, b] = HUE[t], hue = a + (h % 997) / 997 * (b - a), sat = t === '암' ? 8 : t === '중' ? 30 + (h >> 5) % 14 : 50 + (h >> 5) % 26, lt = 38 + (h >> 11) % 22;
    return { fill: `hsl(${hue.toFixed(0)},${sat}%,${lt}%)`, edge: `hsl(${hue.toFixed(0)},${sat + 10}%,${Math.max(18, lt - 22)}%)` };
  };

  // ---------- 바탕(지형): 한 번 만들어 둔다 ----------
  let _base = null;
  function base() {
    if (_base) return _base;
    const g = G.MAPGEO, landP = chaikin(rough(g.landX || g.land, 1.6, 7, true), 1, true), isles = g.isles.map((s, i) => chaikin(rough(s.pts, 0.8, 30 + i, true), 2, true));
    const landD = dOf(landP, true) + isles.map(p => dOf(p, true)).join('');
    const blob = (pts, s) => dOf(chaikin(rough(pts, 3, s, true), 3, true), true);
    const R = rng(91);
    // 산: 산줄기를 따라, 그리고 산 고을마다 봉우리 하나
    const peaks = [];
    // 산줄기를 따라 4단위마다 봉우리 하나, 좌우로 흩고 크기를 섞는다. 가끔 곁에 작은 봉우리를 하나 더 둔다
    g.ranges.forEach(r => { const pts = chaikin(r.pts, 2, false); let acc = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; acc += L; while (acc >= 4.2) { acc -= 4.2; const t = 1 - acc / L, o = (R() - 0.5) * 7 * r.s, x = a[0] + (b[0] - a[0]) * t + nx * o, y = a[1] + (b[1] - a[1]) * t + ny * o; peaks.push([x, y, r.s * (0.55 + R() * 0.6)]); if (R() < 0.35) peaks.push([x + (R() - 0.5) * 6, y + 2 + R() * 2, r.s * (0.4 + R() * 0.3)]); } } });
    for (const p of Object.values(G.PLACES2)) if (p.t === '산') peaks.push([p.x, p.y - 2, 1.25]);
    peaks.sort((a, b) => a[1] - b[1]);
    const mtn = peaks.map(([x, y, s]) => { const w = 3.4 * s, h = 4.6 * s, lx = x - w, rx = x + w * 0.9, pk = x + w * 0.08; return `<path d="M${f1(lx)} ${f1(y)}Q${f1(x - w * 0.45)} ${f1(y - h * 0.55)} ${f1(pk)} ${f1(y - h)}Q${f1(x + w * 0.5)} ${f1(y - h * 0.45)} ${f1(rx)} ${f1(y)}Z" fill="#efe4c9" opacity=".92"/><path d="M${f1(pk)} ${f1(y - h)}Q${f1(x + w * 0.5)} ${f1(y - h * 0.45)} ${f1(rx)} ${f1(y)}L${f1(x + w * 0.15)} ${f1(y)}Q${f1(x + w * 0.2)} ${f1(y - h * 0.5)} ${f1(pk)} ${f1(y - h)}Z" fill="#bda983" opacity=".85"/><path d="M${f1(lx)} ${f1(y)}Q${f1(x - w * 0.45)} ${f1(y - h * 0.55)} ${f1(pk)} ${f1(y - h)}Q${f1(x + w * 0.5)} ${f1(y - h * 0.45)} ${f1(rx)} ${f1(y)}" fill="none" stroke="#5f4f3a" stroke-width=".75" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`; }).join('');
    const rivers = g.rivers.map(r => `<path d="${dOf(chaikin(r.pts, 3, false), false)}" fill="none" stroke="${r.n === '황하' ? '#a88d58' : '#6f90a3'}" stroke-width="${r.w * 0.8}" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" opacity=".9"><title>${esc(r.n)}</title></path>`).join('');
    const lakes = g.lakes.map(([x, y, rx, ry, rot, n]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="#bcd0cf" stroke="#6b8590" stroke-width=".8" vector-effect="non-scaling-stroke"><title>${esc(n)}</title></ellipse>`).join('');
    const wall = dOf(chaikin(g.wall, 2, false), false);
    _base = {
      defs: `<pattern id="wmWave" width="14" height="9" patternUnits="userSpaceOnUse"><path d="M1 6q2.5-3 5 0t5 0" fill="none" stroke="#86a3a6" stroke-width=".55" opacity=".55"/></pattern>`
        + `<pattern id="wmDot" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".45" fill="#a88a55" opacity=".55"/><circle cx="3" cy="3" r=".35" fill="#a88a55" opacity=".4"/></pattern>`
        + `<pattern id="wmHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v5" stroke="#9c8b73" stroke-width=".45" opacity=".45"/></pattern>`
        + `<pattern id="wmGrass" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M1 5l1-2M4 4l.8-1.6" stroke="#8b9a5a" stroke-width=".45" opacity=".55"/></pattern>`
        + `<clipPath id="wmLand"><path d="${landD}"/></clipPath>`
        + `<radialGradient id="wmPaper" cx="45%" cy="45%" r="75%"><stop offset="0" stop-color="#f3ead3"/><stop offset="1" stop-color="#e6d8b6"/></radialGradient>`,
      sea: `<rect x="-400" y="-400" width="1450" height="1320" fill="#cbd9d6"/><rect x="-400" y="-400" width="1450" height="1320" fill="url(#wmWave)"/><path d="${landD}" fill="none" stroke="#a9c0bd" stroke-width="9" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><path d="${landD}" fill="none" stroke="#bcd0cc" stroke-width="4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`,
      land: `<path d="${landD}" fill="url(#wmPaper)"/>`
        + `<g clip-path="url(#wmLand)">`
        + g.plateau.map((p, i) => `<path d="${blob(p, 60 + i)}" fill="#e0d3bd" opacity=".55"/><path d="${blob(p, 60 + i)}" fill="url(#wmHatch)"/>`).join('')
        + g.steppe.map((p, i) => `<path d="${blob(p, 70 + i)}" fill="#e2e2bd" opacity=".55"/><path d="${blob(p, 70 + i)}" fill="url(#wmGrass)"/>`).join('')
        + g.desert.map((p, i) => `<path d="${blob(p, 80 + i)}" fill="#ead7a6" opacity=".7"/><path d="${blob(p, 80 + i)}" fill="url(#wmDot)"/>`).join('')
        + `</g>`,
      over: `<g style="pointer-events:none">${mtn}</g><g style="pointer-events:none">${rivers}</g>`
        + `<path d="${dOf(g.canal, false)}" fill="none" stroke="#6f90a3" stroke-width="1" stroke-dasharray="3 2" vector-effect="non-scaling-stroke" opacity=".8" style="pointer-events:none"/>`
        + `<g style="pointer-events:none">${lakes}</g>`
        + `<path d="${wall}" fill="none" stroke="#f3ead3" stroke-width="3.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><path d="${wall}" fill="none" stroke="#6e5c44" stroke-width="2.2" stroke-dasharray="2.2 1.2" vector-effect="non-scaling-stroke"><title>장성</title></path>`,
      coast: `<path d="${landD}" fill="none" stroke="#5e4f3c" stroke-width="1.1" vector-effect="non-scaling-stroke" stroke-linejoin="round" style="pointer-events:none"/>`,
    };
    return _base;
  }

  // ---------- 보는 범위 ----------
  // 열두 살 전이나 범위가 좁으면 둘레가 보이게 넓힌다. 화면 비율(aspect)에 맞춰 가운데를 맞춘다
  WM.fitBox = function (M, all, aspect) {
    const box = all ? null : M.places.filter(p => p.reach || p.id === M.here || p.id === M.home);
    let x0, y0, W, H;
    if (!box) { x0 = -6; y0 = -6; W = 662; H = 532; }
    else { const pad = 26; x0 = Math.min(...box.map(p => p.x)) - pad; y0 = Math.min(...box.map(p => p.y)) - pad; W = Math.max(...box.map(p => p.x)) - x0 + pad; H = Math.max(...box.map(p => p.y)) - y0 + pad; }
    if (W < 170) { x0 -= (170 - W) / 2; W = 170; } if (H < 120) { y0 -= (120 - H) / 2; H = 120; }
    if (W / H < aspect) { x0 -= (H * aspect - W) / 2; W = H * aspect; } else { y0 -= (W / aspect - H) / 2; H = W / aspect; }
    return { x0, y0, W, H };
  };

  // ---------- 그리기 ----------
  // M: LIFE.mapData의 결과. o: { box, view: fac|side|rel, sel, owners(지난 판도), trail, hl }
  // 표지(점·글자·깃발)는 data-z(보이기 시작하는 확대 단계)와 data-pr(겹칠 때 먼저 남는 차례)을 가진다. mount가 정리한다
  WM.render = function (M, o = {}) {
    const B = base(), box = o.box || WM.fitBox(M, true, 1.25), view = o.view || 'fac';
    const owners = o.owners || Object.fromEntries(M.places.filter(p => p.own).map(p => [p.id, p.own]));
    const facs = M.facs || {}, T = WM.territories(owners);
    const order = Object.keys(T).filter(f => facs[f]).sort((a, b) => (facs[a].mine ? 1 : 0) - (facs[b].mine ? 1 : 0) || T[b].n - T[a].n);
    // 「정사마」·「내 처지」 보기는 같은 편끼리 땅을 합쳐 칠한다(세력 하나하나의 국경 대신 큰 판도가 보이게)
    let TT = T, gfac = facs, gorder = order;
    const nameView = view === 'name'; // 이름 닿는 곳: 땅 색을 죽이고 사람과 내 둘레만 보인다
    if (view !== 'fac' && !nameView) {
      const keyOf = f => { const F = facs[f]; return F.mine ? 'g:mine' : view === 'side' ? 'g:' + (F.t || '중') : 'g:' + (F.rel || 'none'); };
      const go = {}; for (const pid in owners) if (facs[owners[pid]]) go[pid] = keyOf(owners[pid]);
      TT = WM.territories(go); gfac = {};
      for (const k in TT) { const t = k.slice(2); gfac[k] = { id: k, t, rel: t, mine: t === 'mine' }; }
      gorder = Object.keys(TT).sort((a, b) => (gfac[a].mine ? 1 : 0) - (gfac[b].mine ? 1 : 0) || TT[b].n - TT[a].n);
    }
    let defs = B.defs, fills = '', bands = '', lines = '';
    gorder.forEach((f, i) => {
      const F = gfac[f], c = WM.color(F, view), d = TT[f].d; if (!d) return;
      if (nameView) { lines += `<path d="${d}" fill="none" stroke="#8d8068" stroke-width=".8" stroke-opacity=".35" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`; return; }
      if (view === 'fac' && !F.mine && !(F.pr >= 3)) { // 이름난 세력과 내 소속만 진하게. 작은 세력은 옅은 바탕으로 물러난다
        fills += `<path d="${d}" fill="${c.fill}" fill-opacity=".13" fill-rule="evenodd" data-f="${esc(f)}"/>`; lines += `<path d="${d}" fill="none" stroke="${c.edge}" stroke-width=".9" stroke-opacity=".4" vector-effect="non-scaling-stroke" stroke-linejoin="round" data-f="${esc(f)}"/>`; return;
      }
      defs += `<clipPath id="wmc${i}"><path d="${d}" clip-rule="evenodd"/></clipPath>`;
      fills += `<path d="${d}" fill="${c.fill}" fill-opacity="${F.mine ? 0.4 : view === 'rel' && F.rel === 'none' ? 0.18 : 0.3}" fill-rule="evenodd" data-f="${esc(f)}"/>`;
      bands += `<path d="${d}" fill="none" stroke="${c.fill}" stroke-width="${F.mine ? 10 : 8}" stroke-opacity="${F.mine ? 0.6 : 0.5}" clip-path="url(#wmc${i})" vector-effect="non-scaling-stroke" data-f="${esc(f)}"/>`;
      lines += `<path d="${d}" fill="none" stroke="${c.edge}" stroke-width="${F.mine ? 2.6 : 1.2}" stroke-opacity="${F.mine ? 1 : 0.75}" vector-effect="non-scaling-stroke" stroke-linejoin="round" data-f="${esc(f)}"/>`;
    });
    const terr = `<g clip-path="url(#wmLand)" class="wm-terr">${fills}${bands}${lines}</g>`;
    // 내 활동 범위
    const rp = M.places.filter(p => p.reach || p.id === M.here);
    let reach = '';
    if (rp.length >= 2 && !nameView) { const h = hullOf(rp.flatMap(p => [0, 1, 2, 3, 4, 5, 6, 7].map(k => [p.x + Math.cos(k * Math.PI / 4) * 11, p.y + Math.sin(k * Math.PI / 4) * 11]))); reach = `<path d="${dOf(chaikin(h, 2, true), true)}" fill="#c0392b" fill-opacity=".05" stroke="#b8321f" stroke-width="2" stroke-dasharray="7 5" vector-effect="non-scaling-stroke" stroke-linejoin="round" style="pointer-events:none"/>`; }
    // 사람의 영향 범위(v2/engine/contact.js): 내 이름이 닿는 곳과, 이름을 아는 이들의 범위. 겹치면 서로 만날 수 있다
    // 세력 색 위에 겹치면 읽히지 않으므로 「이름 닿는 곳」 보기에서만 그린다. 남의 둘레는 그 사람을 가리킬 때만 보인다
    if (nameView) (M.infl || []).forEach((f, i) => { reach += `<circle class="wm-inf${f.me ? ' me' : ''}" data-i="${i}" cx="${f.x}" cy="${f.y}" r="${f.r}" vector-effect="non-scaling-stroke"/>`; });
    // 지나온 길, 고른 곳까지 선, 떠날 곳
    const here = M.places.find(p => p.id === M.here), sel = o.sel && M.places.find(p => p.id === o.sel), pend = M.pending && M.places.find(p => p.id === M.pending);
    const tp = (o.trail || []).map(id => G.PLACES2[id]).filter(Boolean);
    let route = tp.length > 1 ? `<path d="${dOf(tp.map(p => [p.x, p.y]), false)}" fill="none" stroke="#b8862a" stroke-width="2" stroke-opacity=".6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` : '';
    if (here && sel && sel !== here) route += `<path d="M${here.x} ${here.y}L${sel.x} ${sel.y}" stroke="#b8321f" stroke-width="1.6" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>`;
    if (here && pend) route += `<path d="M${here.x} ${here.y}L${pend.x} ${pend.y}" stroke="#c8961e" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`;
    // 지방 이름, 바다 이름(멀리 볼 때만)
    const regs = {}; for (const p of M.places) (regs[p.r] = regs[p.r] || []).push(p);
    const mk = (x, y, z, zmax, pr, w, h, inner, cls = '', extra = '') => `<g class="mk ${cls}" transform="translate(${f1(x)} ${f1(y)})" data-z="${z}"${zmax != null ? ` data-zx="${zmax}"` : ''} data-pr="${pr}" data-w="${w}" data-h="${h}"${extra}><g class="sc">${inner}</g></g>`;
    let marks = '';
    for (const [r, l] of Object.entries(regs)) { const cx = l.reduce((a, p) => a + p.x, 0) / l.length, cy = l.reduce((a, p) => a + p.y, 0) / l.length; marks += mk(cx, cy, 0, 1, 99, 0, 0, `<text class="wm-reg" text-anchor="middle" y="5">${esc(r)}</text>`); }
    for (const [n, x, y, rot] of G.MAPGEO.seas) marks += mk(x, y, 0, 1, 99, 0, 0, `<text class="wm-sea" text-anchor="middle" transform="rotate(${rot})">${esc(n)}</text>`);
    // 고을
    const markOf = new Set((M.marked || M.places.filter(p => p.mark)).map(p => p.id));
    for (const p of M.places) {
      const me = p.id === M.here, isSel = p.id === o.sel, city = p.t === '성', imp = me || isSel || markOf.has(p.id) || p.id === M.pending;
      const z = imp ? 0 : p.reach && city ? 0 : city ? 1 : p.reach ? 1 : 2, pr = me ? 0 : isSel ? 1 : imp ? 2 : p.reach && city ? 4 : city ? 6 : p.reach ? 7 : 8;
      const r = me ? 4.2 : city ? 2.9 : 2.2, fill = me ? '#c0392b' : markOf.has(p.id) ? '#c8961e' : p.t === '새외' ? '#7d6b55' : '#3d3226';
      const fs = me ? 12.5 : city ? 11.5 : 10.5, w = Math.round(p.n.length * fs * 0.98 + r + 6);
      const ring = isSel ? `<circle r="${r + 4}" fill="none" stroke="#b8321f" stroke-width="1.6"/>` : me ? `<circle r="${r + 3.2}" fill="none" stroke="#c0392b" stroke-width="1.4" opacity=".7"/>` : '';
      const dot = city && !me ? `<rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" fill="${fill}" stroke="#f3ead3" stroke-width="1"/>` : `<circle r="${r}" fill="${fill}" stroke="#f3ead3" stroke-width="1"/>`;
      marks += mk(p.x, p.y, z, null, pr, w, fs + 2, `${ring}${dot}<circle r="9" fill="transparent"/><text class="wm-t${me ? ' me' : imp ? ' imp' : ''}" x="${r + 3}" y="${fs * 0.36}" font-size="${fs}">${esc(p.n)}</text><title>${esc(p.n)}${p.own && facs[p.own] ? ` · ${esc(facs[p.own].n)}의 땅` : ''}${p.mark ? ' — ' + esc(p.mark.map(m => m.k + ': ' + m.t).join(', ')) : ''}</title>`, 'pl', ` data-p="${p.id}"`);
    }
    // 깃발: 근거지를 쥔 세력만. 큰 세력은 멀리서도, 작은 세력은 가까이서
    for (const f of nameView ? [] : order) {
      const F = facs[f], h = G.PLACES2[F.home]; if (!h || owners[F.home] !== f) continue;
      const c = WM.color(F, view), big = F.pr >= 3, z = F.mine || big || T[f].n > 260 ? 0 : F.pr >= 2 || T[f].n > 120 ? 1 : 2, pr = F.mine ? 2 : big ? 3 : z === 1 ? 5 : 7;
      const fw = big ? 16 : 13, fh = big ? 13 : 11, pole = big ? 25 : 21, nm = esc(F.n), pw = Math.round(F.n.length * 11.2 + 10);
      marks += mk(h.x, h.y, z, null, pr, pw, pole + 16, `<path d="M0 -2V${-pole}" stroke="#2f261c" stroke-width="1.5"/><path d="M0.5 ${-pole}h${fw}l-2.5 ${fh / 2}l2.5 ${fh / 2}h${-fw}z" fill="${c.edge}" stroke="#f3ead3" stroke-width=".8"/><text x="${fw / 2 - 0.5}" y="${-pole + fh * 0.78}" font-size="${fh * 0.78}" text-anchor="middle" class="wm-fg">${esc(F.n[0])}</text><g transform="translate(0 ${-pole - 3})"><rect x="${-pw / 2}" y="-15" width="${pw}" height="15" rx="2" fill="${F.mine ? '#8e1f14' : '#2b231b'}" opacity=".88"/><text y="-4" text-anchor="middle" class="wm-fn">${nm}</text></g><title>${nm}${F.goal ? ' — ' + esc(F.goal) : ''}</title>`, 'flag', ` data-f="${esc(f)}" data-fy="${-pole - 18}"`);
    }
    if (nameView) (M.infl || []).forEach((f, i) => {
      if (f.me) return; const pw = Math.round(f.n.length * 12.5 + 14), near = WM.inflNear(M, f);
      marks += mk(f.x, f.y, 0, null, 1.5, pw, 32, `<path d="M0 -4V-13" stroke="${near ? '#1f4e66' : '#8d8068'}" stroke-width="1.6"/><g transform="translate(0 -13)"><rect x="${-pw / 2}" y="-18" width="${pw}" height="18" rx="3" fill="${near ? '#1f4e66' : '#f6efdd'}" stroke="${near ? '#1f4e66' : '#8d8068'}"/><text y="-5" text-anchor="middle" font-size="12.5" font-weight="700" fill="${near ? '#fff8ea' : '#5b4f3c'}">${esc(f.n)}</text></g>`, 'inf', ` data-i="${i}" data-above="1"`);
    });
    // 소문 난 배치물, 최근 세상의 일
    const SG = { 영물: '靈', 영초: '草', 병기: '劍', 기연: '墓' };
    for (const s of nameView ? [] : M.sites || []) { const p = G.PLACES2[s.place]; if (!p) continue; marks += mk(p.x, p.y, 0, null, 50, 0, 0, `<g transform="translate(-11 -9)"><circle r="6.5" fill="#c8961e" stroke="#fff8e6" stroke-width="1.4"/><text y="3.1" font-size="8.5" text-anchor="middle" class="wm-fg">${SG[s.c] || '?'}</text></g><title>${esc(p.n)} — ${esc(s.k)} 소문${s.want && s.want.length ? ` · ${esc(s.want.join('·'))} 쪽이 노린다` : ''}</title>`, 'site'); }
    // 살아 있는 갈등: 엇갈린 두 칼(시비는 옅게, 피를 본 뒤로는 짙게)
    const ARK = { 경계: '경계 다툼', 수탈: '수탈', 후계: '후계 다툼', 피값: '피의 빚' }, AST = ['', '시비', '피를 봄', '결판'];
    for (const a of nameView ? [] : M.arcs || []) { const p = G.PLACES2[a.place]; if (!p) continue; const col = a.st >= 2 ? '#8e1f14' : '#b4572a'; marks += mk(p.x, p.y, 1, null, 55, 0, 0, `<g transform="translate(11 9)" opacity="${a.st >= 2 ? 1 : 0.8}"><circle r="7.5" fill="#fff8e6" stroke="${col}" stroke-width="1.4"/><path d="M-4 -4L4 4M4 -4L-4 4" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/></g><title>${esc(p.n)} — ${esc([a.an, a.bn].filter(Boolean).join('·'))} ${esc(ARK[a.k] || a.k)}(${AST[a.st] || ''})
${esc(a.text)}${a.tr ? '\n속: ' + esc(a.tr) : ''}</title>`, 'arc'); }
    for (const e of nameView ? [] : M.recent || []) { const p = G.PLACES2[e.place]; if (!p) continue; marks += mk(p.x, p.y, 1, null, 60, 0, 0, `<g transform="translate(-10 -9)"><path d="M0 -5L4.5 0L0 5L-4.5 0Z" fill="#8e1f14" stroke="#fff8e6" stroke-width="1"/></g><title>${esc(M.year != null && e.y >= M.year ? '올해' : G.LIFE.yearsWord(M.year - e.y) + ' 전')} · ${esc(e.t)}</title>`, 'ev'); }
    return `<svg class="wm${nameView ? ' names' : ''}" viewBox="${f1(box.x0)} ${f1(box.y0)} ${f1(box.W)} ${f1(box.H)}" preserveAspectRatio="xMidYMid meet" style="--k:1"><defs>${defs}</defs>${B.sea}${B.land}${terr}<g class="wm-over">${B.over}</g>${B.coast}${reach}${route}<g class="wm-mk">${marks}</g></svg>`;
  };
  // 그 사람과 마주칠 수 있나: 한쪽이 다른 쪽 둘레 안에 있다(v2/engine/reach.js touch와 같은 셈). 둘레가 닿기만 했으면 소문만 듣는다
  WM.inflNear = (M, f) => { const me = (M.infl || []).find(x => x.me); return !!me && Math.hypot(me.x - f.x, me.y - f.y) <= Math.max(me.r, f.r); };
  WM.showInfl = function (host, i) { const s = host && host.querySelector('svg.wm'); if (s) s.querySelectorAll('.wm-inf:not(.me)').forEach(c => c.classList.toggle('on', c.dataset.i === String(i))); };
  function hullOf(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = []; for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }

  // ---------- 화면에 붙이기: 글자 크기, 겹침 정리, 확대·이동, 고르기 ----------
  // 확대 단계: 화면 1px에 세계 단위가 몇인가(k)로 정한다. 0 멀리, 1 중간, 2 가까이
  const zoomLevel = k => k > 0.42 ? 0 : k > 0.2 ? 1 : 2;
  function layout(svg) {
    const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(); if (!r.width || !r.height) return;
    const k = Math.max(vb.width / r.width, vb.height / r.height), zl = zoomLevel(k);
    svg.style.setProperty('--k', k.toFixed(4)); svg.dataset.zl = zl;
    const items = [...svg.querySelectorAll('.wm-mk > .mk')], keep = [];
    const parse = g => { if (!g._xy) { const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.getAttribute('transform')); g._xy = [+m[1], +m[2]]; } return g._xy; };
    items.sort((a, b) => a.dataset.pr - b.dataset.pr);
    for (const g of items) {
      const z = +g.dataset.z, zx = g.dataset.zx != null ? +g.dataset.zx : 9, [x, y] = parse(g);
      let show = zl >= z && zl <= zx && x >= vb.x - 40 * k && x <= vb.x + vb.width + 40 * k && y >= vb.y - 40 * k && y <= vb.y + vb.height + 40 * k;
      const w = +g.dataset.w, h = +g.dataset.h;
      if (show && w) {
        const fl = g.classList.contains('flag') || g.dataset.above, sx = (x - vb.x) / k, sy = (y - vb.y) / k, bx = fl ? [sx - w / 2, sx + w / 2] : [sx - 5, sx + w], by = fl ? [sy - h, sy + 3] : [sy - h / 2, sy + h / 2];
        if (keep.some(q => bx[0] < q[1] && bx[1] > q[0] && by[0] < q[3] && by[1] > q[2])) {
          // 고을 점은 남기고 글자만 숨긴다. 깃발은 통째로 숨긴다
          if (fl) show = false; else { g.classList.add('nolab'); g.style.display = ''; continue; }
        } else keep.push([bx[0], bx[1], by[0], by[1]]);
      }
      g.classList.remove('nolab'); g.style.display = show ? '' : 'none';
      if (!show && !w && zl >= z && zl <= zx) g.style.display = '';
    }
  }
  // o: { zoom: 확대·이동 허용, onPick(placeId), onView(box) }
  WM.mount = function (host, o = {}) {
    injectCss();
    const svg = host.querySelector('svg.wm'); if (!svg) return null;
    const run = () => layout(svg); run();
    if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(run); ro.observe(svg); svg._ro = ro; }
    svg.querySelectorAll('.mk.inf').forEach(g => { g.onmouseenter = () => WM.showInfl(host, g.dataset.i); g.onmouseleave = () => WM.showInfl(host, null); });
    let moved = false;
    svg.addEventListener('click', e => { if (moved) { moved = false; return; } const g = e.target.closest('[data-p]'); if (g && o.onPick) o.onPick(g.dataset.p); });
    if (o.zoom) {
      const vb = () => svg.viewBox.baseVal, set = (x, y, w, h) => { w = Math.min(700, Math.max(55, w)); h = w * (vb().height / vb().width); x = Math.min(650 - w * 0.3, Math.max(-w * 0.7, x)); y = Math.min(520 - h * 0.3, Math.max(-h * 0.7, y)); svg.setAttribute('viewBox', `${f1(x)} ${f1(y)} ${f1(w)} ${f1(h)}`); requestAnimationFrame(run); if (o.onView) o.onView({ x0: x, y0: y, W: w, H: h }); };
      WM.zoomBy = (f, cx, cy) => { const v = vb(); if (cx == null) { cx = v.x + v.width / 2; cy = v.y + v.height / 2; } set(cx - (cx - v.x) * f, cy - (cy - v.y) * f, v.width * f, v.height * f); };
      svg.addEventListener('wheel', e => { e.preventDefault(); const r = svg.getBoundingClientRect(), v = vb(), k = Math.max(v.width / r.width, v.height / r.height), ox = (r.width - v.width / k) / 2, oy = (r.height - v.height / k) / 2; const cx = v.x + (e.clientX - r.left - ox) * k, cy = v.y + (e.clientY - r.top - oy) * k; WM.zoomBy(e.deltaY > 0 ? 1.18 : 1 / 1.18, cx, cy); }, { passive: false });
      let drag = null;
      svg.addEventListener('pointerdown', e => { if (e.button !== 0) return; const v = vb(); drag = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y }; moved = false; });
      addEventListener('pointermove', e => { if (!drag || !svg.isConnected) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!moved && Math.hypot(dx, dy) < 5) return; moved = true; svg.classList.add('dragging'); const r = svg.getBoundingClientRect(), v = vb(), k = Math.max(v.width / r.width, v.height / r.height); set(drag.vx - dx * k, drag.vy - dy * k, v.width, v.height); });
      addEventListener('pointerup', () => { drag = null; svg.classList.remove('dragging'); });
      svg.addEventListener('dblclick', e => { e.preventDefault(); const r = svg.getBoundingClientRect(), v = vb(), k = Math.max(v.width / r.width, v.height / r.height), ox = (r.width - v.width / k) / 2, oy = (r.height - v.height / k) / 2; WM.zoomBy(1 / 1.6, v.x + (e.clientX - r.left - ox) * k, v.y + (e.clientY - r.top - oy) * k); });
    }
    return svg;
  };
  // 한 세력만 밝힌다(null이면 모두)
  WM.highlight = function (host, fid) {
    const svg = host && host.querySelector('svg.wm'); if (!svg) return;
    svg.classList.toggle('hl', !!fid);
    svg.querySelectorAll('[data-f]').forEach(e => e.classList.toggle('on', e.dataset.f === fid));
  };
  function injectCss() {
    if (document.getElementById('wm-css')) return;
    const s = document.createElement('style'); s.id = 'wm-css';
    s.textContent = `svg.wm{display:block;width:100%;height:100%;user-select:none;font-family:inherit}svg.wm .sc{transform:scale(var(--k))}
svg.wm text{paint-order:stroke;stroke-linejoin:round}
svg.wm .wm-t{fill:#30271d;stroke:#f4ecd6;stroke-width:3px;font-weight:500}svg.wm .wm-t.imp{font-weight:700;fill:#7a5410}svg.wm .wm-t.me{font-weight:800;fill:#8e1f14}
svg.wm .nolab .wm-t{display:none}
svg.wm .wm-inf{pointer-events:none;fill:#1f4e66;fill-opacity:.1;stroke:#1f4e66;stroke-width:2;display:none}svg.wm .wm-inf.on{display:block}svg.wm .wm-inf.me{display:block;fill:#c0392b;fill-opacity:.13;stroke:#a52a1c;stroke-width:2.4}svg.wm .wm-over{opacity:.65}svg.wm.names .wm-over{opacity:.4}svg.wm.names .wm-reg{opacity:.22}svg.wm .mk.inf{cursor:pointer}
svg.wm .wm-reg{font-size:16px;font-weight:800;letter-spacing:5px;fill:#5b4a33;opacity:.32;stroke:none}svg.wm .wm-sea{font-size:13px;letter-spacing:6px;fill:#3f626c;opacity:.75;stroke:none;font-style:italic}
svg.wm .wm-fn{font-size:11px;font-weight:700;fill:#fff8ea;stroke:none}svg.wm .wm-fg{fill:#fff;font-weight:800;stroke:none}
svg.wm .pl{cursor:pointer}svg.wm .pl:hover .wm-t{fill:#8e1f14}svg.wm.dragging{cursor:grabbing}svg.wm .flag{cursor:default}
svg.wm.hl .wm-terr [data-f]{opacity:.18;transition:opacity .15s}svg.wm.hl .wm-terr [data-f].on{opacity:1}svg.wm.hl .flag:not(.on){opacity:.3}`;
    document.head.append(s);
  }
  WM._ = { grid, contour, chaikin, rough, pip, base, zoomLevel };
})(typeof window !== 'undefined' ? window : globalThis);
