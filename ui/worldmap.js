// 세력 지도 그리기(v3). 지형(data/mapgeo.js) 위에 세력 땅을 매끈한 국경으로 칠하고 깃발·고을·소문을 얹는다.
// 그림은 세계 좌표(PLACES2와 같은 판)로 한 번 만들고, 확대·이동은 viewBox만 바꾼다. 글자·깃발·점은 화면 크기로 고정한다(--k).
// 2026-12-26: 처음 보이는 것은 「땅」(지형의 색, 길, 고을)이다. 세력은 편의 색 다섯 가지로만 나누고, 가까이 가면 마을과 험한 자리가 나온다(docs/design/world/land.md)
// 설계: docs/design/world/v3-world-map-design.md(무엇을 어떻게 보이나), docs/design/world/v3-world-tech.md(그리는 방법과 대안)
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

  // ---------- 땅 나누기 ----------
  // 칸마다 가장 가까운 고을. 땅은 고을 단위로 나뉜다
  const _cell = {};
  function cellTown(rad) {
    if (_cell[rad]) return _cell[rad]; const gr = grid(), P = G.PLACES2, n = Math.ceil(rad / RAD), out = new Int16Array(gr.near.length).fill(-1), NX = gr.NX;
    for (let c = 0; c < out.length; c++) { const cx = (c % NX + 0.5) * ST, cy = (((c / NX) | 0) + 0.5) * ST, bx = Math.floor(cx / RAD), by = Math.floor(cy / RAD); let bd = rad * rad;
      for (let u = -n; u <= n; u++) for (let v = -n; v <= n; v++) for (const pi of gr.B[(bx + u) + ',' + (by + v)] || []) { const id = gr.ids[pi]; if (id === 'heidian') continue; const p = P[id], d = (p.x - cx) ** 2 + (p.y - cy) ** 2; if (d < bd) { bd = d; out[c] = pi; } } }
    return _cell[rad] = out;
  }
  // 고을마다 붙은 이름(own: place id → 이름)으로 땅을 나눈다. 이웃한 두 땅은 같은 선 하나를 나눠 갖는다. 그래서 경계가 겹쳐 보이지 않고 틈도 없다
  // 돌려주는 것: area { 이름: {d, n} }, line(고르기) 경계선
  const _mesh = new Map();
  WM.mesh = function (own, rad) {
    const gr = grid(), key = rad + ':' + gr.ids.map(id => own[id] || '').join(','); if (_mesh.has(key)) return _mesh.get(key);
    const T = cellTown(rad), NX = gr.NX, NY = gr.NY, names = [], idx = {}, lab = pi => { const o = pi >= 0 && own[gr.ids[pi]]; if (!o) return -1; if (idx[o] == null) idx[o] = names.push(o) - 1; return idx[o]; }, tl = gr.ids.map((_, i) => lab(i));
    const out = trace(NX, NY, (i, j) => { if (i < 0 || j < 0 || i >= NX || j >= NY) return -1; const t = T[j * NX + i]; return t < 0 ? -1 : tl[t]; }, names); if (_mesh.size > 24) _mesh.clear(); _mesh.set(key, out); return out;
  };
  // 칸마다 이름이 붙은 그물에서 땅의 모양을 뜬다. L(i, j)는 names의 차례(없으면 -1)
  function trace(NX, NY, L, names) {
    const W = NX + 1, segs = [], at = new Map(), cnt = names.map(() => 0);
    const add = (p, q, a, b) => { const k = segs.push([p, q, Math.min(a, b), Math.max(a, b)]) - 1; for (const v of [p, q]) { const l = at.get(v); if (l) l.push(k); else at.set(v, [k]); } };
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const c = L(i, j), l = L(i - 1, j), u = L(i, j - 1); if (c >= 0) cnt[c]++; if (c !== l) add(j * W + i, (j + 1) * W + i, l, c); if (c !== u) add(j * W + i, j * W + i + 1, u, c); }
    const used = new Uint8Array(segs.length), chains = [], XY = v => [(v % W) * ST, ((v / W) | 0) * ST];
    const walk = (v, k) => { const [, , a, b] = segs[k], pts = [v]; for (;;) { used[k] = 1; const s = segs[k]; v = s[0] === v ? s[1] : s[0]; pts.push(v); const l = at.get(v); if (l.length !== 2) break; const nx = l[0] === k ? l[1] : l[0]; if (used[nx]) break; k = nx; } chains.push({ a, b, from: pts[0], to: pts[pts.length - 1], pts }); };
    for (const [v, l] of at) if (l.length !== 2) for (const k of l) if (!used[k]) walk(v, k);
    segs.forEach((s, k) => { if (!used[k]) walk(s[0], k); });
    for (const c of chains) { // 계단을 편다. 세 땅이 만나는 점은 움직이지 않는다
      let p = c.pts.map(XY); const ring = c.from === c.to && p.length > 4; if (ring) p.pop(); const n = p.length;
      for (let t = 0; t < 6; t++) p = p.map((q, i) => { if (!ring && (i === 0 || i === n - 1)) return q; const a = p[(i + n - 1) % n], b = p[(i + 1) % n]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
      if (ring) p.push(p[0]); c.p = p;
    }
    const area = {}; names.forEach((nm, x) => { const my = chains.filter(c => c.a === x || c.b === x), on = new Map(), done = new Set(); let d = ''; my.forEach(c => { for (const v of [c.from, c.to]) { const l = on.get(v); if (l) l.push(c); else on.set(v, [c]); } });
      for (const c0 of my) { if (done.has(c0)) continue; done.add(c0); let r = c0.p.slice(), v = c0.to; while (v !== c0.from) { const nx = (on.get(v) || []).find(c => !done.has(c)); if (!nx) break; done.add(nx); const f = nx.from === v; r = r.concat((f ? nx.p : nx.p.slice().reverse()).slice(1)); v = f ? nx.to : nx.from; } d += dOf(r, true); }
      area[nm] = { d, n: cnt[x] }; });
    return { area, line: ok => chains.filter(c => ok(c.a < 0 ? null : names[c.a], names[c.b])).map(c => dOf(c.p, false)).join('') };
  }

  // ---------- 색 ----------
  const SIDE = { 정: ['#3f7fb0', '#1c4f7a'], 사: ['#d07f2e', '#8a4a0c'], 마: ['#8a4aa8', '#54206e'], 관: ['#b8982e', '#6b5410'], 중: ['#6f8a5a', '#3f5530'], 암: ['#77706a', '#3f3a36'] };
  const REL = { mine: ['#d9553a', '#8e1f14'], ally: ['#5c9e5f', '#245a2a'], foe: ['#b0453a', '#5e1611'], none: ['#b4aa98', '#6d6555'] };
  WM.color = function (F, view) {
    if (F.mine) return { fill: REL.mine[0], edge: REL.mine[1] };
    if (view === 'rel') { const r = REL[F.rel] || REL.none; return { fill: r[0], edge: r[1] }; }
    const t = SIDE[F.t] ? F.t : '중'; return { fill: SIDE[t][0], edge: SIDE[t][1] };
  };

  // ---------- 땅의 색: 바이옴 스무 가지를 눈으로 가려지는 여덟 가지로 묶는다 ----------
  WM.LANDS = (G.LAND && G.LAND.GROUND) || { 들: '#efe0ae' }; // 빛깔은 바이옴의 자료에 있다(v2/data/biome.js L.GROUND)
  WM.landOf = id => { const A = G.LIFE && G.LIFE.LAND; return A && A.biome && G.PLACES2[id] ? (G.LAND.BIOME[A.biome(id)] || {}).g || '들' : null; };
  let _bio = null, _road = null, _edge = null;
  // 경계: 지방은 늘 보이고, 고을은 고른 하나만 둘러 준다(townCell)
  const REG_AS = { guihun: '사천' }; // 이웃 지방에 외따로 박힌 고을은 둘러싼 지방에 넣어 그린다
  function edges() {
    if (_edge != null) return _edge; const reg = {}; for (const id in G.PLACES2) reg[id] = REG_AS[id] || G.PLACES2[id].r;
    const d1 = WM.mesh(reg, 62).line((a, b) => a && b);
    return _edge = `<g class="wm-edge" clip-path="url(#wmLand)"><path class="eg0" d="${d1}" vector-effect="non-scaling-stroke"/><path class="eg1" d="${d1}" vector-effect="non-scaling-stroke"/></g>`;
  }
  // 지금 고른 고을의 땅만 둘러 준다. 모든 고을의 경계를 다 긋지 않는다
  function townCell(id) { const own = {}; for (const k in G.PLACES2) own[k] = k; const a = id && WM.mesh(own, 62).area[id]; return a ? `<path class="wm-cell" clip-path="url(#wmLand)" d="${soft(a.d)}" vector-effect="non-scaling-stroke"/>` : ''; }
  const soft = d => d.split('M').filter(Boolean).map(t => { let l = (t.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), q = []; for (let i = 0; i + 1 < l.length; i += 2) q.push([l[i], l[i + 1]]); if (q.length < 4) return 'M' + t; const st = Math.max(1, Math.floor(q.length / 26)); q = q.filter((_, i) => i % st === 0).map((c, i, a) => { let x = 0, y = 0; for (let k = -2; k <= 2; k++) { const b = a[(i + k + a.length) % a.length]; x += b[0]; y += b[1]; } return [x / 5, y / 5]; }); return 'M' + q.map((c, i) => { const n = q[(i + 1) % q.length]; return `${i ? '' : `${f1((q[q.length - 1][0] + c[0]) / 2)} ${f1((q[q.length - 1][1] + c[1]) / 2)}`}Q${f1(c[0])} ${f1(c[1])} ${f1((c[0] + n[0]) / 2)} ${f1((c[1] + n[1]) / 2)}`; }).join('') + 'Z'; }).join('');
  // 보이는 땅(M.sight: LIFE.mapSight). 내가 오가는 만큼만 보이고 그 바깥은 종이로 덮는다. 가 본 곳과 사문·고향은 작은 구멍으로 남는다
  WM.sees = (M, x, y) => !M.sight || within(M.sight, x, y);
  // 환히 아는 땅(M.trod: LIFE.CHART). 이름만 들은 땅은 안개에 덮여 큰 고을과 산의 이름만 보인다. M.hid는 아직 모르는 숨은 자리(마교 본산)
  // 걸은 길이 쌓이면 동그라미가 수천이라 칸에 나눠 담고 찾는다
  const cells = l => { if (l._g && l._g.n === l.length) return l._g.m; const m = new Map(); for (const c of l) for (let i = Math.floor((c.x - c.r) / 12); i <= (c.x + c.r) / 12; i++) for (let j = Math.floor((c.y - c.r) / 12); j <= (c.y + c.r) / 12; j++) { const k = i * 4096 + j; let a = m.get(k); if (!a) m.set(k, a = []); a.push(c); } Object.defineProperty(l, '_g', { value: { n: l.length, m }, configurable: true, writable: true }); return m; };
  const within = (l, x, y) => { const a = cells(l).get(Math.floor(x / 12) * 4096 + Math.floor(y / 12)); return !!a && a.some(c => (c.x - x) ** 2 + (c.y - y) ** 2 <= c.r * c.r); };
  WM.knows = (M, x, y) => WM.sees(M, x, y) && (!M.trod || within(M.trod, x, y));
  WM.hidden = (M, id) => !!M.hid && M.hid.includes(id);
  WM.sightBox = function (M, aspect) {
    if (!M.sight) return null; const l = M.sight, q = M.places.filter(p => WM.sees(M, p.x, p.y)), pad = Math.min(26, l[0].r), x0 = Math.max(Math.min(...l.map(c => c.x - c.r)), Math.min(...q.map(p => p.x)) - pad), x1 = Math.min(Math.max(...l.map(c => c.x + c.r)), Math.max(...q.map(p => p.x)) + pad), y0 = Math.max(Math.min(...l.map(c => c.y - c.r)), Math.min(...q.map(p => p.y)) - pad), y1 = Math.min(Math.max(...l.map(c => c.y + c.r)), Math.max(...q.map(p => p.y)) + pad), // 바다뿐인 쪽은 비워 두지 않는다
     W = Math.max((x1 - x0) * 1.06, (y1 - y0) * 1.06 * aspect), H = W / aspect;
    return { x0: (x0 + x1 - W) / 2, y0: (y0 + y1 - H) / 2, W, H };
  };
  let _fogN = 0;
  // 이름만 들은 땅에 끼는 안개. 아는 땅의 가장자리에서 옅게 풀린다
  // 걸은 길은 길 모양으로 걷힌다. 세 켜로 가장자리를 푼다
  // 이름만 들은 고을은 점과 이름만 남는다. 그림은 가 보거나 지도를 사야 선다
  const trail = (M, k) => { if (!M.walk || !M.walk.length) return ''; const d = M.walk.map(l => 'M' + l.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')).join(''); return `<g fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">${[[8.4, .14], [7.6, .18], [6.8, .22], [6, .28], [5.2, .36], [4.4, 1]].map(([w, o]) => `<path d="${d}" stroke-width="${f1(w * k)}" stroke-opacity="${o}"/>`).join('')}</g>`; };
  function haze(M) {
    if (!M.trod) return ''; const id = 'wmHaze' + (++_fogN), cl = (x, y, w, o) => `<path d="M${x - w} ${y}q${w * .2} ${-w * .42} ${w * .6} ${-w * .24}q${w * .3} ${-w * .36} ${w * .74} ${-w * .06}q${w * .5} ${-w * .18} ${w * .66} ${w * .3}q${-w} ${w * .22} ${-w * 2} 0Z" fill="#fbfaf0" fill-opacity="${o}"/>`;
    return `<defs><radialGradient id="${id}g"><stop offset=".7" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><pattern id="${id}p" width="64" height="44" patternUnits="userSpaceOnUse">${cl(16, 14, 11, .5)}${cl(47, 25, 13, .42)}${cl(22, 38, 9, .36)}${cl(56, 7, 7, .34)}</pattern><mask id="${id}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1450" height="1320"><rect x="-400" y="-400" width="1450" height="1320" fill="#fff"/>${M.trod.filter(c => !c.w).map(c => `<circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="${f1(c.r * 1.16)}" fill="url(#${id}g)"/>`).join('')}${trail(M, 1)}</mask></defs><g class="wm-haze" mask="url(#${id})" pointer-events="none"><rect x="-400" y="-400" width="1450" height="1320" fill="#e4e4d6" fill-opacity=".9"/><rect class="wm-cl" x="-400" y="-400" width="1450" height="1320" fill="url(#${id}p)"/></g>`;
  }
  function fog(M) {
    if (!M.sight) return ''; const id = 'wmFog' + (++_fogN);
    return `<defs><radialGradient id="${id}g"><stop offset=".62" stop-color="#000"/><stop offset=".84" stop-color="#000" stop-opacity=".72"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1450" height="1320"><rect x="-400" y="-400" width="1450" height="1320" fill="#fff"/>${M.sight.filter(c => !c.w).map(c => `<circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="${f1(c.r * 1.08)}" fill="url(#${id}g)"/>`).join('')}${trail(M, 1.1)}</mask></defs><rect class="wm-fog" x="-400" y="-400" width="1450" height="1320" mask="url(#${id})"/>${wash() ? `<g mask="url(#${id})" pointer-events="none"><rect x="-400" y="-400" width="1450" height="1320" fill="#d6dfd8"/><rect class="wm-fog" x="-400" y="-400" width="1450" height="1320" clip-path="url(#wmLand)"/></g><g class="wm-far" mask="url(#${id})"><g clip-path="url(#wmLand)">${wash()}</g></g>` : ''}`; // 모르는 땅도 빛깔만은 옅게 이어진다
  }
  // 땅의 색 자리는 세력 땅과 같은 셈으로 뽑되 더 멀리 번진다. 두 번 바뀌지 않으므로 한 번만 만든다
  // 땅의 빛깔은 작은 그림 한 장으로 떠서 늘여 깐다. 칸과 칸 사이를 번지게 해 어느 단계에서 보아도 같은 빛깔이 이어진다(2026-12-28 사용자: 줌인 줌아웃해도 배경색이 자연스럽게, 그라데이션)
  let _wash = null, _washC = null; // _washC(x, y) 그 자리의 빛깔. 집과 마을 그림의 바닥도 이것을 쓴다(ui/homemap.js)
  WM.tintAt = (x, y) => wash() && _washC ? _washC(x, y) : null;
  function wash() {
    if (_wash != null) return _wash; const GR = G.LIFE && G.LIFE.GROUND; if (!GR || !GR.tone || typeof document === 'undefined' || !document.createElement) return _wash = ''; const cv = document.createElement('canvas'), cx = cv.getContext && cv.getContext('2d'); if (!cx) return _wash = '';
    const gr = grid(), Z = 2, w = gr.NX * Z, h = gr.NY * Z, RGB = {}; for (const n in WM.LANDS) { const v = parseInt(WM.LANDS[n].slice(1), 16); RGB[n] = [v >> 16, v >> 8 & 255, v & 255]; } let a = new Float32Array(w * h * 3), b = new Float32Array(w * h * 3);
    for (let j = 0; j < gr.NY; j++) for (let i = 0; i < gr.NX; i++) { const c = RGB[GR.tone((i + 0.5) * ST, (j + 0.5) * ST)] || RGB.들; for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) { const o = ((j * Z + y) * w + i * Z + x) * 3; a[o] = c[0]; a[o + 1] = c[1]; a[o + 2] = c[2]; } }
    const R = 3, N = R * 2 + 1, pass = (n, m, sn, sm) => { for (let q = 0; q < m; q++) for (let c = 0; c < 3; c++) { const at = i => a[(q * sm + Math.max(0, Math.min(n - 1, i)) * sn) * 3 + c]; let t = 0; for (let i = -R; i <= R; i++) t += at(i); for (let i = 0; i < n; i++) { b[(q * sm + i * sn) * 3 + c] = t / N; t += at(i + R + 1) - at(i - R); } } [a, b] = [b, a]; };
    for (let i = 0; i < 3; i++) { pass(w, h, 1, w); pass(h, w, w, 1); }
    cv.width = w; cv.height = h; const im = cx.createImageData(w, h); for (let i = 0; i < w * h; i++) { im.data[i * 4] = a[i * 3]; im.data[i * 4 + 1] = a[i * 3 + 1]; im.data[i * 4 + 2] = a[i * 3 + 2]; im.data[i * 4 + 3] = 255; } cx.putImageData(im, 0, 0);
    const A0 = a; _washC = (x, y) => { const i = Math.max(0, Math.min(w - 1, Math.floor(x / ST * Z))), j = Math.max(0, Math.min(h - 1, Math.floor(y / ST * Z))), o = (j * w + i) * 3; return '#' + [0, 1, 2].map(c => Math.round(A0[o + c]).toString(16).padStart(2, '0')).join(''); };
    const main = `<image href="${cv.toDataURL('image/jpeg', 0.92)}" x="0" y="0" width="${gr.NX * ST}" height="${gr.NY * ST}" preserveAspectRatio="none"/>`, c2 = document.createElement('canvas'); c2.width = w; c2.height = 4; c2.getContext('2d').drawImage(cv, 0, 0, w, 1, 0, 0, w, 4); // 북쪽 끝 너머로도 같은 빛깔이 이어진다
    return _wash = `<image href="${c2.toDataURL('image/jpeg', 0.92)}" x="0" y="-300" width="${gr.NX * ST}" height="300.6" preserveAspectRatio="none"/>` + main;
  }
  function biomes() {
    if (wash()) return wash();
    if (_bio != null) return _bio; const GR = G.LIFE && G.LIFE.GROUND; let T; // 땅의 칸(v2/engine/world/ground.js)에서 뜬다. 칸이 없으면 가까운 고을의 땅으로 칠한다
    if (GR && GR.tone) { const gr = grid(), names = Object.keys(WM.LANDS), ix = Object.fromEntries(names.map((n, i) => [n, i])), C = new Int8Array(gr.NX * gr.NY); for (let j = 0; j < gr.NY; j++) for (let i = 0; i < gr.NX; i++) C[j * gr.NX + i] = ix[GR.tone((i + 0.5) * ST, (j + 0.5) * ST)]; T = trace(gr.NX, gr.NY, (i, j) => i < 0 || j < 0 || i >= gr.NX || j >= gr.NY ? -1 : C[j * gr.NX + i], names).area; }
    else { const own = {}; for (const id in G.PLACES2) { const l = WM.landOf(id); if (l) own[id] = l; } T = WM.mesh(own, 62).area; } return _bio = Object.keys(T).filter(k => T[k].d).map(k => `<path d="${T[k].d}" fill="${WM.LANDS[k]}" stroke="${WM.LANDS[k]}" stroke-width="1.5" vector-effect="non-scaling-stroke" fill-rule="evenodd"/>`).join('');
  }
  // 두 고을을 잇는 길의 굽이. 그리는 길(roads)과 걷는 길(roadPts)이 같은 셈을 쓴다
  function bend(a, b) { const A = G.LIFE.LAND, s = a < b, p = G.PLACES2[s ? a : b], q = G.PLACES2[s ? b : a], o = (A.hash(s ? a + b : b + a) - 0.5) * 0.22; return [(p.x + q.x) / 2 + (q.y - p.y) * o, (p.y + q.y) / 2 - (q.x - p.x) * o]; }
  WM.roadPts = ids => { const out = []; for (let i = 1; i < ids.length; i++) { const p = G.PLACES2[ids[i - 1]], q = G.PLACES2[ids[i]], c = bend(ids[i - 1], ids[i]), l = []; for (let k = 0; k <= 12; k++) { const t = k / 12, u = 1 - t; l.push([u * u * p.x + 2 * u * t * c[0] + t * t * q.x, u * u * p.y + 2 * u * t * c[1] + t * t * q.y]); } out.push(l); } return out; };
  const wayD = (a, b) => { const GO = G.LIFE && G.LIFE.GO; if (!GO || a === b) return ''; const P = typeof Game !== 'undefined' && Game.P, X = P && P.place === a && (P.pendingTravel === b ? GO.pending(P) : GO.plan(P, b)); return dOf(WM.roadPts(X && !X.none ? X.ids : GO.path(a, b).ids).flat(), false); }; // 고을에서 고을까지 길을 따라가는 선
  WM.wayD = wayD;
  function roads() {
    if (_road != null) return _road; const A = G.LIFE && G.LIFE.LAND; if (!A || !A.map) return _road = ''; const M = A.map(); let big = '', small = '';
    for (const a in M.at) for (const b of M.at[a].road) if (a < b) { const p = G.PLACES2[a], q = G.PLACES2[b], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, o = (A.hash(a + b) - 0.5) * 0.22, cx = mx + (q.y - p.y) * o, cy = my - (q.x - p.x) * o; let d = `M${f1(p.x)} ${f1(p.y)}Q${f1(cx)} ${f1(cy)} ${f1(q.x)} ${f1(q.y)}`; const GR = G.LIFE.GROUND; if (GR) { const l = Array.from({ length: 41 }, (_, i) => { const t = i / 40, u = 1 - t; return [p.x * u * u + 2 * cx * u * t + q.x * t * t, p.y * u * u + 2 * cy * u * t + q.y * t * t]; }), on = l.map((z, i) => i < 2 || i > 38 || GR.dry(z[0], z[1])); if (on.includes(false)) { d = ''; l.forEach((z, i) => { if (on[i]) d += (on[i - 1] ? 'L' : 'M') + f1(z[0]) + ' ' + f1(z[1]); }); } } /* 물 위에는 길을 긋지 않는다 */ if (M.main.has(a + '|' + b)) big += d; else small += d; }
    return _road = `<path class="rd2" d="${small}" vector-effect="non-scaling-stroke"/><path class="rd0" d="${big}" vector-effect="non-scaling-stroke"/><path class="rd1" d="${big}" vector-effect="non-scaling-stroke"/>`;
  }

  // 가까이 볼 때 둘레의 땅에 그 지형의 그림을 흩어 놓는다. 큰 산줄기 그림은 이 배율에서 숨으므로 이것이 없으면 빈 종이로 보인다
  const TUFT = { 산: ['M-11 6L-3 -8L2 0L5 -4L12 6Z', '#b3a585', '#8d7c5c'], 숲: ['M0 -9L6 3H1V7H-1V3H-6Z', '#7fa06f', '#5e7f52'], 들: ['M-7 -2H7M-7 1.5H7M-7 5H7', 'none', '#c2aa68'], '물가 들': ['M-5 5L-6 -4M0 5V-7M5 5L6 -4', 'none', '#7d9c5b'], 누런언덕: ['M-11 5Q-4 -7 3 5M0 1Q6 -5 12 5', '#d3a963', '#a8803f'], 초원: ['M-4 4L-6 -3M0 4V-5M4 4L6 -3', 'none', '#9aa352'], 오아시스: ['M0 6Q1 0 0 -4M0 -4L-7 -6M0 -4L7 -6M0 -4L-4 -9M0 -4L4 -9', 'none', '#5e8a4a'], 사막: ['M-11 3Q-4 -4 3 3Q7 -1 12 3', 'none', '#c99f50'], 눈: ['M-10 6L0 -8L10 6Z', '#f4f8f9', '#a9bcc3'] };
  function tufts(M) {
    const A = G.LIFE && G.LIFE.LAND, c = M.sight && M.sight[0]; if (!c || c.r > 20 || !A || !A.map) return '';
    const L = A.map(), pts = [...Object.values(G.PLACES2), ...Object.values(L.vil), ...Object.values(L.wild)].filter(p => Math.hypot(p.x - c.x, p.y - c.y) < c.r + 3), out = [], PL = Object.entries(G.PLACES2);
    for (let i = 0; i < 150 && out.length < 42; i++) {
      const a = A.hash(`풀${M.here}|${i}`) * 6.283, r = Math.sqrt(A.hash(`${i}|풀${M.here}`)) * c.r, x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r;
      if (Math.abs(x - c.x) < 2.6 && y > c.y - 1.8 && y < c.y + 6 || pts.some(p => y > p.y - 1.3 && y < p.y + 1.3 && x > p.x - 1.3 && x < p.x + 4) || out.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.9)) continue;
      const GR = G.LIFE.GROUND; if (GR && !GR.dry(x, y)) continue; if (GR) { out.push([x, y, GR.tone(x, y)]); continue; } let id = null, d = 1e9; for (const [k, p] of PL) { const e = Math.hypot(p.x - x, p.y - y); if (e < d) { d = e; id = k; } } out.push([x, y, WM.landOf(id)]);
    }
    return `<g class="wm-tuft">${out.map(([x, y, l]) => { const t = TUFT[l] || TUFT.들; return `<g transform="translate(${f1(x)} ${f1(y)})"><path class="sc" d="${t[0]}" fill="${t[1]}" stroke="${t[2]}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/></g>`; }).join('')}</g>`;
  }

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
    const lakes = g.lakes.map(([x, y, rx, ry, rot, n]) => `<path d="${dOf(chaikin(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.2832, h = Math.abs(Math.sin(n.charCodeAt(0) * 12.9 + i * 78.233) * 43758.5) % 1, m = .8 + h * .22; return [x + Math.cos(a) * rx * m, y + Math.sin(a) * ry * m]; }), 2, true), true)}" transform="rotate(${rot} ${x} ${y})" fill="#bcd0cf" stroke="#6b8590" stroke-width=".8" vector-effect="non-scaling-stroke"><title>${esc(n)}</title></path>`).join('');
    const wall = dOf(chaikin(g.wall, 2, false), false);
    _base = {
      defs: `<pattern id="wmWave" width="14" height="9" patternUnits="userSpaceOnUse"><path d="M1 6q2.5-3 5 0t5 0" fill="none" stroke="#86a3a6" stroke-width=".55" opacity=".55"/></pattern>`
        + `<pattern id="wmDot" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".45" fill="#a88a55" opacity=".55"/><circle cx="3" cy="3" r=".35" fill="#a88a55" opacity=".4"/></pattern>`
        + `<pattern id="wmHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v5" stroke="#9c8b73" stroke-width=".45" opacity=".45"/></pattern>`
        + `<pattern id="wmGrass" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M1 5l1-2M4 4l.8-1.6" stroke="#8b9a5a" stroke-width=".45" opacity=".55"/></pattern>`
        + `<clipPath id="wmLand"><path d="${landD}"/></clipPath>`
        + `<radialGradient id="wmPaper" cx="45%" cy="45%" r="75%"><stop offset="0" stop-color="#f3ead3"/><stop offset="1" stop-color="#e6d8b6"/></radialGradient>`,
      sea: `<rect x="-400" y="-400" width="1450" height="1320" fill="#cbd9d6"/><rect x="-400" y="-400" width="1450" height="1320" fill="url(#wmWave)" class="wv"/><path d="${landD}" fill="none" stroke="#a9c0bd" stroke-width="9" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><path d="${landD}" fill="none" stroke="#bcd0cc" stroke-width="4" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`,
      land: `<path d="${landD}" fill="url(#wmPaper)"/>`
        + `<g clip-path="url(#wmLand)">`
        + g.plateau.map((p, i) => `<path d="${blob(p, 60 + i)}" fill="#e0d3bd" opacity=".55"/><path d="${blob(p, 60 + i)}" fill="url(#wmHatch)"/>`).join('')
        + g.steppe.map((p, i) => `<path d="${blob(p, 70 + i)}" fill="#e2e2bd" opacity=".55"/><path d="${blob(p, 70 + i)}" fill="url(#wmGrass)"/>`).join('')
        + g.desert.map((p, i) => `<path d="${blob(p, 80 + i)}" fill="#ead7a6" opacity=".7"/><path d="${blob(p, 80 + i)}" fill="url(#wmDot)"/>`).join('')
        + `</g>`,
      over: `<g class="mt" style="pointer-events:none">${mtn}</g><g style="pointer-events:none">${rivers}</g>`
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
    if (all && M.sight) return WM.sightBox(M, aspect);
    const box = all ? null : M.places.filter(p => p.reach || p.id === M.here || p.id === M.home);
    let x0, y0, W, H;
    if (!box) { x0 = -6; y0 = -6; W = 662; H = 532; if (aspect < 1) { x0 = 175; W = 400; y0 = 90; H = W / aspect; } } // 세로로 긴 화면은 중원에 맞춘다
    else { const pad = 26; x0 = Math.min(...box.map(p => p.x)) - pad; y0 = Math.min(...box.map(p => p.y)) - pad; W = Math.max(...box.map(p => p.x)) - x0 + pad; H = Math.max(...box.map(p => p.y)) - y0 + pad; }
    if (W < 170) { x0 -= (170 - W) / 2; W = 170; } if (H < 120) { y0 -= (120 - H) / 2; H = 120; }
    if (W / H < aspect) { x0 -= (H * aspect - W) / 2; W = H * aspect; } else { y0 -= (W / aspect - H) / 2; H = W / aspect; }
    return { x0, y0, W, H };
  };

  // ---------- 그리기 ----------
  // M: LIFE.mapData의 결과. o: { box, view: fac|side|rel, sel, owners(지난 판도), trail, hl }
  // 표지(점·글자·깃발)는 data-z(보이기 시작하는 확대 단계)와 data-pr(겹칠 때 먼저 남는 차례)을 가진다. mount가 정리한다
  const _bioHTML = () => `<g class="wm-bio" clip-path="url(#wmLand)">${biomes()}</g>`;
  // 고을 그림: 성은 성문, 산은 봉우리, 그 밖은 지붕
  const ICON = { 성: 'M-8 6V-4H-5V-7H-2V-4H2V-7H5V-4H8V6H3V1Q0 -2 -3 1V6Z', 산: 'M-8 6L-2 -6L1 -1L3 -4L8 6Z', 고을: 'M-7 -1L0 -7L7 -1H5V5H-5V-1Z' };
  const FARS = 58; // 편의 땅은 조금 더 멀리 번진다. 고을이 드문 서쪽도 한 덩어리로 보인다
  const FAR = 40; // 고을에서 이만큼 떨어진 땅은 누구 것도 아니다
  WM.render = function (M, o = {}) {
    const B = base(), box = o.box || WM.fitBox(M, true, 1.25), view = o.view || 'land', landView = view === 'land';
    const owners = o.owners || Object.fromEntries(M.places.filter(p => p.own).map(p => [p.id, p.own]));
    const facs = M.facs || {}, T = WM.mesh(owners, FAR).area;
    const order = Object.keys(T).filter(f => facs[f]).sort((a, b) => (facs[a].mine ? 1 : 0) - (facs[b].mine ? 1 : 0) || T[b].n - T[a].n);
    // 「정사마」·「내 처지」 보기는 같은 편끼리 땅을 합쳐 칠한다(세력 하나하나의 국경 대신 큰 판도가 보이게)
    let TT = T, gfac = facs, gorder = order, go2 = null;
    const bondView = view === 'bond', nameView = view === 'name'; // 이름 닿는 곳: 땅 색을 죽이고 사람과 내 둘레만 보인다
    if (view === 'rel') {
      const keyOf = f => { const F = facs[f]; return F.mine ? 'g:mine' : 'g:' + (F.rel || 'none'); };
      const go = {}; for (const pid in owners) if (facs[owners[pid]]) go[pid] = keyOf(owners[pid]);
      go2 = go; TT = WM.mesh(go, FAR).area; gfac = {};
      for (const k in TT) { const t = k.slice(2); gfac[k] = { id: k, t, rel: t, mine: t === 'mine' }; }
      gorder = Object.keys(TT).sort((a, b) => (gfac[a].mine ? 1 : 0) - (gfac[b].mine ? 1 : 0) || TT[b].n - TT[a].n);
    }
    let defs = B.defs, fills = '', bands = '', lines = '';
    gorder.forEach((f, i) => {
      const F = gfac[f], c = WM.color(F, view), d = TT[f].d; if (!d) return;
      if (bondView) return;
      if (nameView) { lines += `<path d="${d}" fill="none" stroke="#8d8068" stroke-width=".8" stroke-opacity=".35" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`; return; }
      if (landView) { if (F.mine) lines += `<path d="${d}" fill="#c0392b" fill-opacity=".1" stroke="#a52a1c" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`; return; }
      if (view === 'fac' && !F.mine) { // 땅은 아래에서 편끼리 합쳐 칠하고, 세력 하나하나는 가는 금으로만 가른다
        lines += `<path d="${d}" fill="transparent" stroke="${c.edge}" stroke-width="${F.pr >= 3 ? 1.1 : 0.7}" stroke-opacity="${F.pr >= 3 ? 0.55 : 0.3}" vector-effect="non-scaling-stroke" stroke-linejoin="round" data-f="${esc(f)}"/>`; return;
      }
      defs += `<clipPath id="wmc${i}"><path d="${d}" clip-rule="evenodd"/></clipPath>`;
      fills += `<path d="${d}" fill="${c.fill}" fill-opacity="${F.mine ? 0.22 : view === 'rel' && F.rel === 'none' ? 0.06 : 0.2}" fill-rule="evenodd" data-f="${esc(f)}"/>`;
      bands += `<path d="${d}" fill="none" stroke="${c.fill}" stroke-width="${F.mine ? 10 : 8}" stroke-opacity="${F.mine ? 0.5 : 0.38}" clip-path="url(#wmc${i})" vector-effect="non-scaling-stroke" data-f="${esc(f)}"/>`;
      lines += `<path d="${d}" fill="none" stroke="${c.edge}" stroke-width="${F.mine ? 2.6 : 1.2}" stroke-opacity="${F.mine ? 1 : 0.75}" vector-effect="non-scaling-stroke" stroke-linejoin="round" data-f="${esc(f)}"/>`;
    });
    // 세 편의 땅(v2/data/side.js): 정파, 사파, 마교가 한눈에 갈리게 편끼리 합쳐 옅게 한 겹 씌운다(밑의 땅이 비쳐야 한다. 2026-12-28 사용자). 땅 보기에서는 금만 긋는다
    if (view === 'fac' || landView && o.deep) { const lab = {}; for (const id in owners) { const F = facs[owners[id]]; if (F && ['정', '사', '마', '중'].includes(F.t) && !(landView && F.t === '중')) lab[id] = F.t; } const S = WM.mesh(lab, FARS), A2 = S.area;
      for (const t of landView ? ['사', '마'] : ['중', '정', '사', '마']) { const d = A2[t] && A2[t].d; if (!d) continue; // 땅 보기에서는 사파와 마교의 테두리만 두른다. 나머지는 정파의 땅이다
        const c = WM.color({ t }, 'side'); defs += `<clipPath id="wms${t}"><path d="${d}" clip-rule="evenodd"/></clipPath>`;
        if (!landView) fills = `<path d="${d}" fill="${c.fill}" fill-opacity="${t === '중' ? 0.08 : 0.2}" fill-rule="evenodd"/>` + fills;
        bands = `<path class="sb" d="${d}" fill="none" stroke="${c.fill}" stroke-width="${landView ? 7 : 10}" stroke-opacity="${landView ? 0.42 : 0.46}" clip-path="url(#wms${t})" vector-effect="non-scaling-stroke"/>` + bands; }
      const L2 = landView ? '' : S.line(() => true); if (L2) lines = `<path class="sb" d="${L2}" fill="none" stroke="#3a2a1c" stroke-width="${landView ? 1 : 1.4}" stroke-opacity="${landView ? 0.4 : 0.7}" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` + lines; }
    // 편이 갈리는 곳에만 선을 하나 긋는다. 같은 편 작은 세력끼리의 경계는 긋지 않는다
    if (view === 'rel') { const lab = {}; if (go2) Object.assign(lab, go2); else for (const id in owners) { const F = facs[owners[id]]; if (F) lab[id] = F.mine || F.pr >= 3 ? 'f:' + F.id : 's:' + F.t; }
      lines = `<path d="${WM.mesh(lab, FAR).line(() => true)}" fill="none" stroke="#4a3a2a" stroke-width="1.5" stroke-opacity=".8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` + lines; }
    // 층: 땅 빛깔 → 옅은 세력 색(tint) → 산·강·길 → 경계 띠와 금(terr) → 마을 → 고을과 이름. 세력 색이 산과 길을 덮지 않는다
    const tint = fills ? `<g clip-path="url(#wmLand)" class="wm-terr">${fills}</g>` : '', terr = `<g clip-path="url(#wmLand)" class="wm-terr">${bands}${lines}</g>`;
    // 내 활동 범위
    let reach = ''; // 갈 수 있는 고을은 점을 채우고 못 가는 고을은 비운다. 둘레 선은 긋지 않는다
    // 사람의 영향 범위(v2/engine/world/contact.js): 내 이름이 닿는 곳과, 이름을 아는 이들의 범위. 겹치면 서로 만날 수 있다
    // 세력 색 위에 겹치면 읽히지 않으므로 「이름 닿는 곳」 보기에서만 그린다. 남의 둘레는 그 사람을 가리킬 때만 보인다
    if (nameView) (M.infl || []).forEach((f, i) => { reach += `<circle class="wm-inf${f.me ? ' me' : ''}" data-i="${i}" cx="${f.x}" cy="${f.y}" r="${f.r}" vector-effect="non-scaling-stroke"/>`; });
    // 지나온 길, 고른 곳까지 선, 떠날 곳
    const here = M.places.find(p => p.id === M.here), sel = o.sel && M.places.find(p => p.id === o.sel), pend = M.pending && M.places.find(p => p.id === M.pending);
    const tp = (o.trail || []).map(id => G.PLACES2[id]).filter(Boolean);
    let route = tp.length > 1 ? `<path d="${dOf(tp.map(p => [p.x, p.y]), false)}" fill="none" stroke="#b8862a" stroke-width="2" stroke-opacity=".6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>` : '';
    if (here && sel && sel !== here && !M.road) route += `<path fill="none" d="${wayD(here.id, sel.id) || `M${here.x} ${here.y}L${sel.x} ${sel.y}`}" stroke="#b8321f" stroke-width="2.6" stroke-dasharray="3 6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
    if (M.road) route += `<path fill="none" d="${dOf(WM.roadPts(M.road.ids).flat(), false)}" stroke="#b8321f" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
    if (here && pend) route += `<path fill="none" d="${wayD(here.id, pend.id) || `M${here.x} ${here.y}L${pend.x} ${pend.y}`}" stroke="#c8961e" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`;
    // 지방 이름, 바다 이름(멀리 볼 때만)
    const regs = {}; for (const p of M.places) if (WM.sees(M, p.x, p.y)) (regs[p.r] = regs[p.r] || []).push(p); // 보이는 고을들의 가운데에 지방 이름을 쓴다
    const mk = (x, y, z, zmax, pr, w, h, inner, cls = '', extra = '') => !WM.sees(M, x, y) ? '' : `<g class="mk ${cls}" transform="translate(${f1(x)} ${f1(y)})" data-z="${z}"${zmax != null ? ` data-zx="${zmax}"` : ''} data-pr="${pr}" data-w="${w}" data-h="${h}"${extra}><g class="sc">${inner}</g></g>`;
    const LAN = G.LIFE && G.LIFE.LAND, seatAt = {}; let marks = '';
    for (const [r, l] of Object.entries(regs)) { if (M.sight && l.length < 2) continue; const cx = l.reduce((a, p) => a + p.x, 0) / l.length, cy = l.reduce((a, p) => a + p.y, 0) / l.length; marks += mk(cx, cy, 0, 2, 2.7, 0, 0, `<text class="wm-reg" text-anchor="middle" y="5">${esc(r)}</text>`, 'rg', ` data-n="${r.length}"`); }
    if (view === 'fac') { // 세 편의 이름을 가장 넓은 덩어리 위에 크게 쓴다
      const used = [], by = {}; for (const p of M.places) { const F = facs[owners[p.id]]; if (F && ['정', '사', '마'].includes(F.t) && WM.sees(M, p.x, p.y)) (by[F.t] = by[F.t] || []).push(p); }
      for (const t in by) { const l = by[t]; if (l.length < 2) continue; const c = WM.color({ t }, 'side'), nm = { 정: '정파', 사: '사파', 마: '마교' }[t], hm = G.PLACES2[M.here], sc = p => l.reduce((a, q) => a + Math.max(0, 1 - Math.hypot(q.x - p.x, q.y - p.y) / 70), 0) - (hm && Math.hypot(hm.x - p.x, hm.y - p.y) < 55 ? 99 : 0) - used.reduce((a, q) => a + (Math.abs(q.x - p.x) < 95 && Math.abs(q.y - p.y) < 34 ? 99 : 0), 0), b = l.reduce((a, p) => sc(p) > sc(a) ? p : a);
        const alt = l.slice().sort((p, q) => sc(q) - sc(p)).slice(0, 60).map(p => `${f1(Math.max(68, p.x))},${f1(p.y + 9)}`).join(' '); // 겹치면 다음으로 좋은 자리에 앉는다
        used.push(b); marks += mk(Math.max(68, b.x), b.y + 9, 0, 0, 0.5, 98, 44, `<text class="wm-side" text-anchor="middle" y="-14" fill="${c.edge}">${nm}</text>`, 'sd', ` data-above="1" data-alt="${alt}"`); } }
    // 고장의 이름: 무엇으로 먹고사는 땅인가(v2/data/settle.js L.BELT)
    const SE = G.LIFE && G.LIFE.SETTLE; if (o.deep && landView && SE) { const by = {}; for (const p of M.places) { const b = p.id !== 'heidian' && SE.belt(p.id); if (b && WM.sees(M, p.x, p.y)) (by[b] = by[b] || []).push(p); }
      for (const b in by) { const l = by[b], cx = l.reduce((a, p) => a + p.x, 0) / l.length, cy = l.reduce((a, p) => a + p.y, 0) / l.length; if (l.length > 1) marks += mk(cx, cy + 7, 1, 3, 3.2, b.length * 15, 20, `<text class="wm-belt" text-anchor="middle" y="5" fill="${G.LAND.BELT[b].c}">${esc(b)}</text>`, 'bt', ' data-mid="1"'); } }
    for (const [n, x, y, rot] of G.MAPGEO.seas) marks += mk(x, y, 0, 1, 99, 0, 0, `<text class="wm-sea" text-anchor="middle" transform="rotate(${rot})">${esc(n)}</text>`);
    // 고을: 성은 네모, 나머지는 동그라미. 갈 수 있으면 채우고 못 가면 비운다
    for (const p of M.places) if (LAN && LAN.scarred && LAN.scarred(p.id)) marks += mk(p.x, p.y, 0, null, 0, 0, 0, `<path d="M-34 -30L-22 -12L-28 -4L-12 10L-18 18L-4 34L-9 18L-3 10L-17 -4L-11 -12Z" fill="#3a2a20" stroke="#fff8e6" stroke-width="1.2" stroke-linejoin="round" transform="translate(-15 -3) scale(.62)"/>`, 'scar'); // 전쟁이 가른 땅(v2/engine/land.js A.scar)
    const markOf = new Set((M.marked || M.places.filter(p => p.mark)).map(p => p.id)), free = M.places.some(p => p.reach), seats = {};
    for (const f of order) { const h = facs[f].home; if (owners[h] === f && (!seats[h] || (facs[f].pr || 1) > (facs[seats[h]].pr || 1) || facs[f].mine)) seats[h] = f; }
    const way = M.via || (M.road ? M.road.ids : []); // 지금 걷는 길. 가는 곳과 거치는 곳의 이름은 가리지 않는다
    const tiesAt = new Set((M.people || []).map(x => x.at));
    for (const p of M.places) {
      if (p.id === 'heidian' && p.id !== M.here) continue; // 흑점은 도시마다 있는 가게다
      const me = p.id === M.here, isSel = p.id === o.sel, city = p.t === '성', imp = me || isSel || markOf.has(p.id) || p.id === M.pending || LAN && LAN.scarred && !!LAN.scarred(p.id), big = (G.BIG_CITIES || []).includes(p.id);
      const home2 = bondView && !me && !isSel && !tiesAt.has(p.id), z = home2 ? (big ? 0 : 2) : imp ? 0 : big ? 0 : city ? 1 : p.reach ? 1 : 2, pr = me ? 0 : isSel || p.id === (way.length ? way[way.length - 1] : M.pending) ? 1 : way.includes(p.id) ? 1.6 : big ? 2.6 : imp ? 2.8 : city ? 4 : p.reach ? 7 : 8;
      const r = city ? 8 : 6, open = me || !free || p.reach, col = me ? '#c0392b' : markOf.has(p.id) ? '#a8640a' : '#2f261c', fill = open ? col : '#fbf5e4';
      const fs = me ? 16 : big ? 15 : city ? 14 : 13, w = Math.round(p.n.length * fs * 0.98 + r + 8);
      const ring = isSel ? `<circle class="sr" r="${r + 5}" fill="none" stroke="#b8321f" stroke-width="2"/>` : '';
      const dot = `<path class="ic" d="${ICON[city ? '성' : p.t === '산' ? '산' : '고을']}" fill="${fill}" stroke="${open ? '#fffaf0' : col}" stroke-width="1.4" stroke-linejoin="round" paint-order="stroke"/>`;
      const nest = o.deep && !bondView && !nameView && WM.compound && M.P && G.BLD && WM.compound(M, p.id); if (nest) for (const q of nest.greats) { const F = facs[q.f.id] || G.LIFE.mapFacInfo && G.LIFE.mapFacInfo(M.P, q.f.id) || { t: q.f.t }, c = WM.color(F, 'side'), gd = WM.grade(q.f), z0 = gd >= 4 ? 16 : gd === 3 ? 15 : 14; const tx = p.x + q.x, ty = p.y + q.y - q.h - q.tw * .86, busy = WM.offWall && WM.offWall(p.id, tx, ty)[0] !== tx || M.places.some(z => z.id !== p.id && ['산', '섬'].includes(z.t) && Math.abs(z.x - tx) < 30 && Math.abs(z.y - ty) < 34 && (c => c && c.some(h => Math.abs(z.x + h.x - tx) < h.w * .45 && ty > z.y + h.y - h.h && ty < z.y + h.y + 1))((c => c ? c.greats : (l => l && [l])(WM.lonePeak && WM.lonePeak(M, z.id)))(WM.compound(M, z.id)))); marks += mk(tx - (busy ? q.w * .26 : 0), busy ? p.y + q.y + 1.6 : ty, 3, null, 1.2 - gd * .05, q.f.n.length * z0 + 8, 24, `<text class="wm-fn" text-anchor="middle" y="-10" font-size="${z0}" fill="${c.edge}">${esc(q.f.n)}</text>`, 'bt gt in', ` data-above="1" data-mid="1" data-p="${p.id}" data-f="${esc(q.f.id)}"`); }
      const st = nest && (nest.greats.find(q => M.P.member && q.f.id === M.P.member.fid) || nest.greats[0]).seat; const lone = !nest && o.deep && !bondView && !nameView && M.P && G.BLD && WM.lonePeak && WM.lonePeak(M, p.id), ls = nest ? nest.greats[0].seat : lone && lone.seat; if (nest) seatAt[p.id] = st; else if (ls) seatAt[p.id] = ls;
      if (nest || o.deep && !bondView && !nameView && M.P && G.BLD && WM._massif && WM._massif.isM(p.id, p) && !(WM.realm && WM.realm(p.id))) { marks += mk(p.x, p.y, z, null, pr, w, fs + 4, `${ring}${dot}<circle r="11" fill="transparent"/><text class="wm-t${me ? ' me' + (o.face ? o.home && o.home.n ? ' hid far1' : ' hid' : '') : imp ? ' imp' : open ? '' : ' far'}" x="${r + 4}" y="${fs * 0.36}" font-size="${fs}">${esc(p.n)}</text><title>${esc(p.n)}</title>`, 'pl', `${ls ? ` data-mx="${ls[0].toFixed(2)}" data-my="${ls[1].toFixed(2)}"` : ''} data-p="${p.id}" ${me && o.face ? ' data-me="1"' : ''}`); continue; }
      if (WM.realm && WM.realm(p.id)) { // 산속의 나라는 땅 위에 제 크기로 선다(ui/massif.js). 여기서는 이름만 적는다
        if (WM.realmGreat(p.id).seat && !WM.hidden(M, p.id) && !nameView && !bondView && o.deep) seatAt[p.id] = WM.realmGreat(p.id).seat; marks += mk(p.x, p.y, 0, null, me ? 0 : 1.4, Math.round(p.n.length * (fs + 3) + 8), fs + 8, `${ring}<circle r="11" fill="transparent"/><text class="wm-t${me ? ' me' + (o.face ? ' hid' : '') : ' imp'}" text-anchor="middle" y="6" font-size="${fs + 3}">${esc(p.n)}</text><title>${esc(p.n)}</title>`, 'pl rm', `${WM.realmGreat(p.id).seat && !WM.hidden(M, p.id) ? ` data-mx="${WM.realmGreat(p.id).seat[0].toFixed(2)}" data-my="${(WM.realmGreat(p.id).seat[1] + .6).toFixed(2)}"` : ''} data-mid="1" data-p="${p.id}"${me && o.face ? ' data-me="1"' : ''}`);
        if (landView) for (const [n, x, y, , pr2] of WM.realmParts(M, p.id)) marks += mk(p.x + x, p.y + y + .2, 3, null, pr2, Math.round(n.length * 14 + 8), 30, `<text class="wm-gn rn" text-anchor="middle" y="17">${esc(n)}</text>`, 'vl rp', ` data-below="1" data-p="${p.id}"`);
        continue; }
      const pw = city ? big ? 158 : { '큰 도시': 146, 도시: 100, '작은 도시': 74 }[G.LIFE && G.LIFE.SETTLE && G.LIFE.SETTLE.size(p.id)] || 90 : p.t === '관문' ? 78 : 62; marks += mk(p.x, p.y, z, null, pr, w, fs + 4, `${ring}${dot}${WM.knows(M, p.x, p.y) ? `<g class="bp" data-b="t:${p.id}"${['성', '관문'].includes(p.t) ? ` data-b2="g:${p.id}"` : ''} data-bw="${pw}"></g>` : ''}<circle r="11" fill="transparent"/><text class="wm-t${me ? ' me' + (o.face ? o.home && o.home.n ? ' hid far1' : ' hid' : '') : imp ? ' imp' : open ? '' : ' far'}" x="${r + 4}" y="${fs * 0.36}" font-size="${fs}">${esc(p.n)}</text><title>${esc(p.n)}${p.own && facs[p.own] ? ` · ${esc(facs[p.own].n)}의 땅` : ''}</title>`, 'pl', ` data-p="${p.id}" ${me && o.face ? ' data-me="1"' : ''} ${!WM.knows(M, p.x, p.y) ? '' : WM.cityR && WM.cityR(p.id) ? ` data-ty="${WM.titleUp(p).toFixed(2)}"` : WM.offWall && G.LIFE.SETTLE && !['산', '섬'].includes(p.t) ? (q => q[0] === p.x && q[1] === p.y ? '' : ` data-tx="${(q[0] - p.x).toFixed(2)}" data-ty="${(p.y - q[1]).toFixed(2)}"`)(WM.offWall(p.id, p.x, p.y)) : ''} data-pz="${p.t === '성' ? 1 : 3}" data-pw="${Math.max(pw, Math.round(p.n.length * fs + 6))}" data-ph="${Math.round(pw * .56)}"`);
    }
    // 문파와 세가의 도장: 근거지에 선다. 빛깔은 편, 크기는 이름값. 큰 세력은 멀리서도, 작은 세력은 가까이서
    // 가까이 가면 문파는 제 대문 자리에 하나씩 따로 선다(v2/engine/world/local.js LOC.gates). 그때 고을 위의 그림은 거둔다
    const LO = G.LIFE && G.LIFE.LOC, gateOf = new Set(), gatesAt = [], inCity = {}; let smk = '';
    if (o.deep && !nameView && !bondView && LO && M.P && G.BLD) for (const p of M.places) if (WM.knows(M, p.x, p.y)) { const nest = WM.compound && WM.compound(M, p.id); for (const g of LO.gates(M.P, p.id)) { if (!g.own && G.LIFE.CHART && G.LIFE.CHART.isSecret(g.v)) continue; gateOf.add(g.v.id); if (WM.cityR && WM.cityR(p.id)) { (inCity[p.id] = inCity[p.id] || []).push(g); continue; } if (!nest || !nest.facs.some(f => f.id === g.v.id)) gatesAt.push(g); }
      const lg = WM.cityR && WM.cityR(p.id) && (G.FACTIONS || []).find(f => f.at === p.id && f.lad === 'league' && (!G.LIFE._in || G.LIFE._in.factionAlive(M.P, f.id))); if (lg && !(inCity[p.id] || []).some(g => g.v.id === lg.id)) (inCity[p.id] = inCity[p.id] || []).push({ v: lg, n: lg.n }); } // 맹은 아무나 두드릴 문이 아니라 대문 목록에는 없지만 이름은 누구나 안다
    // 도시 안의 세력은 도시가 풀리면 담 안에 저택으로 선다(ui/cityplan.js). 멀리서는 고을 이름 밑에 이름만 적는다
    for (const h in inCity) { const l = inCity[h].sort((a, b) => (b.own ? 9 : WM.grade(b.v)) - (a.own ? 9 : WM.grade(a.v))).slice(0, 2), q = G.PLACES2[h]; marks += mk(q.x, q.y, 3, 3, 6, Math.round(l.reduce((a, g) => a + g.n.length * 12.5 + 16, 0)), 50, `<text class="wm-gn hn" y="44" text-anchor="middle">${l.map((g, i) => { const F = facs[g.v.id] || G.LIFE.mapFacInfo && G.LIFE.mapFacInfo(M.P, g.v.id) || { t: g.v.t }; return `${i ? '<tspan fill="#8a7a5c"> · </tspan>' : ''}<tspan fill="${WM.color(F, 'side').edge}">${esc(g.n)}</tspan>`; }).join('')}</text>`, 'cf', ` data-below="1" data-top="31" data-p="${h}"`); }
    // 지금 타고 있는 고을과 산에서는 멀리서도 연기가 보인다
    if (o.deep && !nameView && G.LIFE && G.LIFE.RUIN && M.P && M.P.v2 && G.BLD && G.BLD.plume) for (const p of M.places) { const U = G.LIFE.RUIN, hot = r => r && r.s === '불탐'; if (!WM.knows(M, p.x, p.y) || !(hot(U.town(M.P, p.id)) || hot(U.realm(M.P, p.id)) || (G.FACTIONS || []).some(f => f.at === p.id && hot(U.fac(M.P, f.id))))) continue; const Z = WM.realm && WM.realm(p.id) && WM.realmGreat(p.id); smk += `<g transform="translate(${f1(p.x + (Z ? Z.x + Z.halls[0].x : 0))} ${f1(p.y + (Z ? Z.y + Z.halls[0].y : 0))})"><g class="sc" transform="scale(1)"><g transform="translate(-4 -12) scale(.3)">${G.BLD.plume(p.id, 1)}</g></g></g>`; }
    // 정체를 알아낸 숨은 세력은 고을 바깥 외진 데에 선다(LIFE.CHART.secret)
    if (o.deep && !nameView && !bondView && M.P && M.P.v2 && M.sec && G.BLD) for (const f of G.FACTIONS || []) { const q = G.PLACES2[f.at]; if (!q || !G.LIFE.CHART.isSecret(f) || M.sec.includes(f.id) || !G.LIFE._in.factionAlive(M.P, f.id) || !WM.knows(M, q.x, q.y) || gateOf.has(f.id)) continue; const R = WM.cityR && WM.cityR(f.at, q) || [1.5, 1], a = G.LIFE.LAND.hash(f.id + '외진') * 6.283, z = WM.settle ? WM.settle(M, f.at, q.x + Math.cos(a) * (R[0] + 1.6), q.y + Math.sin(a) * (R[1] + 1.4), null) : [q.x, q.y]; gateOf.add(f.id); gatesAt.push({ id: 'x:' + f.id, n: f.n, town: f.at, v: f, x: z[0], y: z[1] }); }
    for (const g of gatesAt) { const F = facs[g.v.id] || G.LIFE.mapFacInfo && G.LIFE.mapFacInfo(M.P, g.v.id) || { t: g.v.t }, c = WM.color(F, 'side'), RK = g.own ? 0 : G.LIFE.EST ? G.LIFE.EST.rank(g.v) : (g.v.prestige || 1), GD = WM.grade && !g.own ? WM.grade(g.v) : RK, bw = g.own ? [70, 84, 94, 104, 114][g.v.look.tier] : [50, 68, 92, 122, 148][GD - 1], w = Math.max(bw, g.n.length * 14 + 6); marks += mk(g.x, g.y, 3, null, g.own ? 0.3 : F.mine ? 0.5 : 3 - RK * 0.4, w, 20, `<path class="ld" fill="none" stroke="${c.edge}" stroke-width="1.8" stroke-dasharray="2 3"/><g class="off"><g class="bp" data-b="${g.own ? esc(G.BLD.key(g.v.look)) : `f:${esc(g.v.id)}`}" data-bw="${bw}"></g><text class="wm-gn" y="17" text-anchor="middle" fill="${c.edge}">${esc(g.n)}</text></g>`, 'gt', ` data-p="${g.town}" data-dx="${f1(g.x - G.PLACES2[g.town].x + .01)}" data-dy="${f1(g.y - G.PLACES2[g.town].y)}" data-pz="3" data-pw="${w}" data-ph="${Math.round(bw * .56)}"`); }
    // 내가 세운 세력은 땅을 쥐지 못했어도 늘 제 고을에 제 모습으로 선다
    const mineF = M.P && M.P.force && G.LIFE.EST && G.BLD ? M.P.force : null, mineK = mineF ? mineF.wid || 'mine' : null; if (mineF && G.PLACES2[mineF.home]) { seats[mineF.home] = mineK; if (!facs[mineK]) facs[mineK] = { id: mineK, n: mineF.name, t: mineF.kind === '교단' ? '마' : mineF.kind === '산채' ? '사' : mineF.kind === '상단' ? '중' : '정', mine: true, home: mineF.home, pr: 1 }; }
    const X_ = (f, F) => G.LIFE && G.LIFE.facDef && G.LIFE.facDef(f) || { id: f, prestige: F.pr }; // 그림의 크기는 위상을 따른다(v2/data/massif.js TOP)
    for (const h in nameView || bondView ? {} : seats) {
      const f = seats[h], F = facs[f], q = G.PLACES2[h]; if (!q || WM.hidden(M, h) || f !== mineK && !F.mine && !WM.knows(M, q.x, q.y) && (WM.grade ? WM.grade(X_(f, F)) : F.pr || 1) < 3) continue; // 이름난 문파만 안개 너머로도 안다
      const c = WM.color(F, view === 'rel' ? 'rel' : 'side'), big = F.pr >= 3, GD = WM.grade ? WM.grade(X_(f, F)) : F.pr || 1, bw = f === mineK ? [56, 64, 72, 80, 88][Math.min(4, mineF.tier || 0)] : [38, 48, 58, 76, 96][GD - 1] || 46, z = F.mine || F.pr >= 2 ? 0 : 1, pr = F.mine ? 2 : big ? 2.4 : z === 1 ? 5 : 7.5, R0 = big || F.mine ? 11 : 9, fs = big || F.mine ? 13.5 : 12.5, nm = esc(F.n), pw = Math.round(F.n.length * fs + 8);
      if (WM.realm && WM.realm(h) && f !== mineK) { const GT = WM.realmGreat(h), T = GT.h - GT.y + GT.tw * .86; marks += mk(q.x, q.y - T, 0, null, 1.1, Math.round(F.n.length * 17 + 10), 24, `<text class="wm-fn" text-anchor="middle" y="-6" font-size="17" fill="${c.edge}">${nm}</text><title>${nm}</title>`, 'bt rf', ` data-mid="1" data-f="${esc(f)}"`); continue; }
      const kn = f === mineK || WM.knows(M, q.x, q.y); // 안개 속의 문파는 글자만 든 동그라미다. 산문의 그림은 가 보거나 지도를 사야 안다
      marks += mk(q.x, q.y, z, null, pr, Math.max(pw, R0 * 2), R0 * 2 + 24, `<g class="bp" data-b="${f === mineK ? esc(G.BLD.key(G.LIFE.EST.look(M.P))) : (r => r && r.s !== '다시' ? `r:${r.s}|집|${esc(f)}` : `f:${esc(f)}`)(G.LIFE && G.LIFE.RUIN && M.P ? G.LIFE.RUIN.fac(M.P, f) : null)}" data-bw="${bw}"></g><g class="st"><path d="M0 -3V-9" stroke="${c.edge}" stroke-width="2"/><circle cy="${-9 - R0}" r="${R0}" fill="${c.edge}" stroke="#fffaf0" stroke-width="2"/><text y="${-9 - R0 + R0 * 0.42}" font-size="${R0 * 1.15}" text-anchor="middle" class="wm-fg">${esc(F.n[0])}</text></g><text class="wm-fn" y="${-13 - R0 * 2}" text-anchor="middle" font-size="${fs}" fill="${c.edge}">${nm}</text><text class="wm-fn sd" x="${R0 + 4}" y="${-5 - R0}" font-size="${fs}" fill="${c.edge}">${nm}</text><title>${nm}${F.goal ? ' — ' + esc(F.goal) : ''}</title>`, 'flag', ` data-f="${esc(f)}"${f === mineK ? ' data-own="1"' : ''} data-r0="${R0}" data-pz="${!kn ? 99 : F.pr >= 2 || F.mine ? 0 : 1}" data-pw="${Math.max(bw, pw)}" data-ph="${Math.round(bw * .56)}" data-px="${gateOf.has(f) ? 2 : 9}" style="--ph:${R0 * 2 + 13 - Math.round(bw * .56) - 3}"`);
    }
    // 가까이 가면 마을과 험한 자리(v2/engine/world/land.js). 큰 지도에서만 그린다
    const LA = G.LIFE && G.LIFE.LAND;
    if (o.deep && landView && LA && LA.map) {
      const OS = new Map(), OL = c => WM.settle ? WM.settle(M, c.at, c.x, c.y, { id: c.n, x: c.x, y: c.y }) : [c.x, c.y], OW = v => { if (!WM.settle) return [v.x, v.y]; const k = v.id || v.n; if (!OS.has(k)) { let q = WM.settle(M, v.town, v.x, v.y, v); if (v.kind && WM.offWall) q = WM.offWall(v.town, q[0], q[1], .9); OS.set(k, q); } return OS.get(k); }, LM = LA.map(), ru = v => G.LIFE.RUIN && M.P ? G.LIFE.RUIN.vil(M.P, v) : null, vp = v => ru(v) ? `<g class="bp" data-b="r:${ru(v).s}|마을|${esc(v.id)}" data-bw="${vw(v)}"></g>` : `<g class="bp" data-b="v:${esc(v.size || '작은 마을')}|${esc(v.work || '')}|${esc(v.id)}|${esc(LA.biome(v.town))}|${(v.attr || []).includes('성벽과 망루') ? 1 : ''}" data-bw="${vw(v)}"></g>`, vw = v => ({ '큰 마을': 108, 마을: 84 }[v.size] || 62), VQ = v => ` data-vw="${vw(v)}" data-vu="${{ '큰 마을': 2.2, 마을: 1.45 }[v.size] || .92}" data-pz="4" data-pw="${Math.max(vw(v), v.n.length * 13)}" data-ph="${Math.round(vw(v) * .36)}"`;
      const ST2 = G.LIFE.SETTLE, ZN = G.LIFE.ZONE, hz = ST2 && M.P ? ZN.home(M.P) : null, mine = new Set(hz && hz.k === '마을' ? hz.vil.map(v => v.id) : []), pos = v => ST2 && M.P && (ST2.town(M.P, v.town).by[v.id] || v) || v;
      const vUp = v => { const p = G.PLACES2[v.town], R = p && WM.cityR && WM.cityR(v.town, p), q = OW(v), up = R && p.y - R[1] - q[1]; return R && up > -.4 && up < 2.6 && Math.abs(q[0] - p.x) < R[0] + 1 ? -1.35 : .4; }; // 성 바로 뒤의 마을은 이름을 집 위에 단다. 아래에 달면 성벽에 걸친다
      if (hz && hz.k === '마을') { for (const v of hz.vil) if (!(o.home && o.home.id === v.id)) marks += mk(OW(v)[0], OW(v)[1] + vUp(v), 3, null, 1.5, Math.round(v.n.length * 13 + 8), 27, `<circle r="12" fill="transparent"/>${vp(v)}<text class="wm-v my" text-anchor="middle" y="23">${esc(v.n)}</text><title>우리 동네</title>`, 'vl vm', ` data-below="1" data-p="${v.town}"${VQ(v)}`); }
      if (ST2 && M.P) for (const c of ST2.lairs(M.P)) if (LA.known(M.P, c.at) && WM.knows(M, c.x, c.y)) marks += mk(...OL(c), 2, null, 7.6, Math.round(c.n.length * 12 + 14), 16, `<path class="ic" d="M-6 6V-1L-3 -4L0 -1L3 -4L6 -1V6Z" fill="#5e2b16" stroke="#fffaf0" stroke-width="1.2" stroke-linejoin="round"/><g class="bp" data-b="c:${esc(c.camp)}|${esc(c.n)}|${esc(c.at)}" data-bw="70"></g><text class="wm-v cm" x="9" y="4.6">${esc(c.n)}</text><title>${esc(c.camp)}</title>`, 'vl', ` data-p="${c.at}" data-pz="3" data-pw="${Math.max(70, c.n.length * 13)}" data-ph="36"`);
      for (const v of Object.values(LM.vil).filter(v => !mine.has(v.id) && WM.knows(M, v.x, v.y)).map(v => WM.sees(M, v.x, v.y) ? pos(v) : v)) marks += mk(OW(v)[0], OW(v)[1] + vUp(v), 3, null, 9, Math.round(v.n.length * 13 + 8), 27, `<circle r="12" fill="transparent"/>${vp(v)}<text class="wm-v" text-anchor="middle" y="23">${esc(v.n)}</text>`, 'vl vm', ` data-below="1" data-p="${v.town}"${VQ(v)}`); // 집 그림은 houses가 그린다. 이름은 집을 가리지 않게 아래에 적는다
      // 가 본 고을은 안의 자리까지. 고을을 가운데 두고 둥글게 늘어놓는다(실제 거리의 배치가 아니라 무엇이 있는지 보이는 그림이다)
      for (const p of M.places) { if (!LA.known || !LA.known(M.P, p.id) || !LA.sitesOf || WM.cityR && WM.cityR(p.id)) continue; // 도시 안의 가게는 도시 그림이 제자리에 놓는다(ui/cityplan.js)
        const l = LA.sitesOf(M.P, p.id), GD = G.LIFE.GROUND, big = WM.compound && WM.compound(M, p.id), g0 = big && big.greats[0]; l.forEach((x, i) => { const a = (i + 0.5) / l.length * 6.283 - 1.57; let r = i % 2 ? 2.5 : 1.7; if (GD && !/(나루|고깃배|부두|배 짓는)/.test(x.n)) for (let t = 0; t < 24 && !GD.dry(p.x + Math.cos(a) * r * 1.25, p.y + Math.sin(a) * r); t++) r += .4; let qx = p.x + Math.cos(a) * r * 1.25, qy = p.y + Math.sin(a) * r; if (g0) { const u = p.x + g0.x + (i % 2 ? -1 : 1) * (g0.w * .5 + 1.6 + (i >> 2) * 2), v = p.y + g0.y + 1 + (i % 4 > 1 ? -2.4 : 0); if (!GD || GD.dry(u, v)) { qx = u; qy = v; } } if (WM.offWall) [qx, qy] = WM.offWall(p.id, qx, qy); /* 옆 도시의 성벽 위에 얹히지 않는다 */ marks += mk(qx, qy, 4, null, 8.5, Math.round(x.name.length * 12.5 + 14), 16, `<g class="bp" data-b="s:${esc(x.n)}|${esc(x.name)}" data-bw="58"></g><text class="wm-v" text-anchor="middle" y="15">${esc(x.name)}</text>`, 'vl vs', ` data-p="${p.id}" data-pz="4" data-pw="${Math.max(58, Math.round(x.name.length * 12.5 + 6))}" data-ph="30"`); }); }
      for (const w of Object.values(LM.wild)) if (WM.knows(M, w.x, w.y)) marks += mk(OW(w)[0], OW(w)[1], 3, null, 9.5, Math.round(w.n.length * 12 + 12), 15, `<path class="ic" d="M-5 4L0 -4.5L5 4Z" fill="#9a8c70" stroke="#fffaf0" stroke-width="1"/><g class="bp" data-b="w:${esc(w.kind)}|${esc(w.n)}" data-bw="62"></g><text class="wm-v cm w" x="8" y="4.2">${esc(w.n)}</text>`, 'vl', ` data-p="${w.town}" data-pz="4" data-pw="66" data-ph="34"`);
    }
    // 나와 아는 사람은 얼굴로 선다. 고을 점의 아래에 매달아 문파 도장(위)과 이름(오른쪽)을 가리지 않는다
    if (o.face) {
      const pic = (n, x, y, R, col, w) => `<circle cx="${x}" cy="${y}" r="${R + w}" fill="${col}"/><foreignObject x="${x - R}" y="${y - R}" width="${R * 2}" height="${R * 2}"><div xmlns="http://www.w3.org/1999/xhtml" class="wm-face">${o.face(n) || esc((n.name || '나')[0])}</div></foreignObject>`, by = {};
      for (const x of M.people || []) (by[x.at] = by[x.at] || []).push(x);
      const COL = { 원수: '#7d1d14', 짝: '#c2185b', 인연: '#3d6b4a' }; let tieN = 0;
      if (bondView && here) for (const at in by) { const q = G.PLACES2[at]; if (!q || at === M.here || !WM.sees(M, q.x, q.y)) continue; const mx = (here.x + q.x) / 2 - (q.y - here.y) * 0.12, my = (here.y + q.y) / 2 + (q.x - here.x) * 0.12, d = `M${f1(here.x)} ${f1(here.y)}Q${f1(mx)} ${f1(my)} ${f1(q.x)} ${f1(q.y)}`; reach += `<path class="wm-tie b" d="${d}" vector-effect="non-scaling-stroke"/><path class="wm-tie" d="${d}" stroke="${COL[by[at][0].k]}" stroke-width="${by[at].length > 2 ? 3 : 2}"${by[at][0].k === '원수' ? ' stroke-dasharray="7 6"' : ''} vector-effect="non-scaling-stroke"/>`; }
      for (const at in by) { const q = G.PLACES2[at], l = by[at], me = at === M.here; if (!q || me) continue; const a = l[0], R = bondView ? 19 : a.k === '인연' ? 15 : 18, more = l.slice(1, 3), nm = a.n.name + (l.length > 1 ? ` 외 ${l.length > 3 ? '여럿' : ['', '한 명', '두 명'][l.length - 1]}` : ''), jb = [a.job, a.rel].filter(Boolean).join(' · '), w = Math.max(nm.length * 12.5 + 8, jb.length * 10.4 + 8, R * 2 + more.length * 24 + 8);
        marks += mk(q.x, q.y, bondView || a.k !== '인연' ? 0 : 1, null, bondView ? 0.4 + tieN++ * 0.001 : a.k === '인연' ? 3 : 1 + l.length * 0.001, w, R * 2 + (jb ? 48 : 34), `<path class="ld" fill="none" stroke="${COL[a.k]}" stroke-width="1.8" stroke-dasharray="2 3"/><g class="off"><path d="M0 8L-5 14H5Z" fill="${COL[a.k]}"/>${more.map((x, i) => pic(x.n, (i + 1) * 21, 15 + R, 11, COL[x.k], 1.6)).reverse().join('')}${pic(a.n, 0, 14 + R, R, COL[a.k], 2.4)}<text class="wm-pn" text-anchor="middle" y="${R * 2 + 28}" font-size="12.5" fill="${COL[a.k]}">${esc(nm)}</text>${jb ? `<text class="wm-pj" text-anchor="middle" y="${R * 2 + 42}" font-size="11">${esc(jb)}</text>` : ''}</g><title>${esc(l.map(x => [x.n.name, x.job, x.rel].filter(Boolean).join(' · ')).join('\n'))}</title>`, 'who', ` data-below="1" data-face="${R}" data-m="${more.length}" data-nw="${Math.round(nm.length * 12.5 + 8)}" data-p="${at}"`); }
      if (here) { const l = (by[M.here] || []).slice(0, 3), v = o.home && o.home.n ? o.home : null; const sm = !v && seatAt[M.here], meAt = (x, y, z, zx, ml, ey) => { const mw = Math.round(ml.length * 12.5 + 14), w = Math.max(mw, 60 + l.length * 54); marks += mk(x, y, z, zx, -1, w, 84, `<circle class="wm-pulse" r="13" fill="none" stroke="#d1281a" stroke-width="3"/><path d="M0 7L-8 17H8Z" fill="#c4261a"/><g class="fr" data-n="${l.length}">${l.map((x, i) => pic(x.n, 40 + i * 27, 44, 12, COL[x.k], 1.8)).reverse().join('')}</g>${pic({ me: true }, 0, 40, 25, '#c4261a', 3.6)}<rect x="${-mw / 2}" y="60" width="${mw}" height="21" rx="10" fill="#c4261a" stroke="#fffaf0" stroke-width="1.6"/><text y="75.4" text-anchor="middle" font-size="14" class="wm-fg">${esc(ml)}</text>`, 'who meP', ` data-below="1" data-ml="${Math.max(mw / 2 + 2, 30)}" data-p="${M.here}"${ey ? ` data-ey="${ey}"` : sm ? ` data-mx="${sm[0].toFixed(2)}" data-my="${sm[1].toFixed(2)}"` : ''}`); }; const cr = !v && WM.cityR && WM.cityR(M.here); meAt(here.x, here.y, 0, v ? 2 : null, '나 · ' + here.n, cr ? (cr[1] + .3).toFixed(2) : 0); if (v) meAt(v.x, v.y, 3, null, '나 · ' + v.n); } // 가까이 가면 사는 마을에, 멀어지면 고을에 선다
    }
    if (nameView) (M.infl || []).forEach((f, i) => {
      if (f.me) return; const pw = Math.round(f.n.length * 12.5 + 14), near = WM.inflNear(M, f);
      marks += mk(f.x, f.y, 0, null, 1.5, pw, 32, `<path d="M0 -4V-13" stroke="${near ? '#1f4e66' : '#8d8068'}" stroke-width="1.6"/><g transform="translate(0 -13)"><rect x="${-pw / 2}" y="-18" width="${pw}" height="18" rx="3" fill="${near ? '#1f4e66' : '#f6efdd'}" stroke="${near ? '#1f4e66' : '#8d8068'}"/><text y="-5" text-anchor="middle" font-size="12.5" font-weight="700" fill="${near ? '#fff8ea' : '#5b4f3c'}">${esc(f.n)}</text></g>`, 'inf', ` data-i="${i}" data-above="1"`);
    });
    // 소문 난 배치물, 최근 세상의 일. 배치물은 맨 아래에 깔아 나와 사람의 이름을 덮지 않는다
    const SG = { 영물: '짐', 영초: '풀', 병기: '칼', 기연: '굴' };
    for (const s of nameView || bondView ? [] : M.sites || []) { const p = G.PLACES2[s.place]; if (!p) continue; marks = mk(p.x, p.y, 0, null, 50, 0, 0, `<g transform="translate(-13 9)"><circle r="9" fill="#a8640a" stroke="#fff8e6" stroke-width="1.6"/><text y="4" font-size="11" text-anchor="middle" class="wm-fg">${SG[s.c] || '?'}</text></g><title>${esc(p.n)} — ${esc(s.k)} 소문${s.want && s.want.length ? ` · ${esc(s.want.join('·'))} 쪽이 노린다` : ''}</title>`, 'site') + marks; }
    // 살아 있는 갈등: 엇갈린 두 칼(시비는 옅게, 피를 본 뒤로는 짙게)
    const ARK = { 경계: '경계 다툼', 수탈: '수탈', 후계: '후계 다툼', 피값: '피의 빚' }, AST = ['', '시비', '피를 봄', '결판'];
    for (const a of nameView || landView || bondView ? [] : M.arcs || []) { const p = G.PLACES2[a.place]; if (!p || !WM.knows(M, p.x, p.y)) continue; const col = a.st >= 2 ? '#8e1f14' : '#b4572a'; marks += mk(p.x, p.y, 1, null, 55, 0, 0, `<g transform="translate(11 9)" opacity="${a.st >= 2 ? 1 : 0.8}"><circle r="7.5" fill="#fff8e6" stroke="${col}" stroke-width="1.4"/><path d="M-4 -4L4 4M4 -4L-4 4" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/></g><title>${esc(p.n)} — ${esc([a.an, a.bn].filter(Boolean).join('·'))} ${esc(ARK[a.k] || a.k)}(${AST[a.st] || ''})
${esc(a.text)}${a.tr ? '\n속: ' + esc(a.tr) : ''}</title>`, 'arc'); }
    for (const e of view !== 'fac' ? [] : M.recent || []) { const p = G.PLACES2[e.place]; if (!p) continue; marks += mk(p.x, p.y, 1, null, 60, 0, 0, `<g transform="translate(-10 -9)"><path d="M0 -5L4.5 0L0 5L-4.5 0Z" fill="#8e1f14" stroke="#fff8e6" stroke-width="1"/></g><title>${esc(M.year != null && e.y >= M.year ? '올해' : G.LIFE.yearsWord(M.year - e.y) + ' 전')} · ${esc(e.t)}</title>`, 'ev'); }
    return `<svg class="wm${bondView ? ' ties' : ''}${nameView ? ' names' : ''}${nameView ? ' faded' : ''}" viewBox="${f1(box.x0)} ${f1(box.y0)} ${f1(box.W)} ${f1(box.H)}" preserveAspectRatio="xMidYMid meet" style="--k:1"${M.sight ? ` data-mw="${f1(Math.max(WM.sightBox(M, box.W / box.H).W * 1.1, box.W))}"` : ''}><defs>${defs}${WM.mistDef || ''}</defs>${B.sea}${B.land}${_bioHTML()}${tint}<g class="wm-over">${B.over}</g><g class="wm-road">${roads()}</g>${landView ? terr + edges() : `<g class="wm-eg">${edges()}</g>` + terr}${townCell(o.sel || M.here)}${B.coast}${reach}${o.deep && !nameView ? G.LIFE && G.LIFE.SETTLE && WM.scene ? '<g class="wm-scn"><g class="s3"></g><g class="s4"></g><g class="sc0"></g></g><g class="wm-ms"></g>' : tufts(M) : ''}${haze(M)}${fog(M)}${o.deep && !nameView && G.LIFE.SETTLE ? '<g class="wm-vil"></g>' : ''}${route}<g class="wm-smk" pointer-events="none">${smk}</g><g class="wm-mk">${marks}</g></svg>`;
  };
  // 그 사람과 마주칠 수 있나: 한쪽이 다른 쪽 둘레 안에 있다(v2/engine/world/reach.js touch와 같은 셈). 둘레가 닿기만 했으면 소문만 듣는다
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
  const zoomLevel = k => k > 0.42 ? 0 : k > 0.24 ? 1 : k > 0.13 ? 2 : k > 0.045 ? 3 : 4; // 4에서는 고을 안의 자리까지 보인다
  // 지도 위에 얹힌 단추와 안내 글이 차지한 자리. 이름은 그 밑에 앉지 않는다
  WM.taken = (svg, r) => { const h = svg.closest('.bm-map, .mp'); return h ? [...h.querySelectorAll('.bm-top > *, .bm-zoom, .bm-hint, .bm-time, .mp-zoom')].map(e => e.getBoundingClientRect()).filter(b => b.width).map(b => [b.left - r.left, b.right - r.left, b.top - r.top, b.bottom - r.top]) : []; };
  // 건물 그림은 처음 보일 때 채운다(ui/buildart.js). 모두 미리 그리면 지도가 무거워진다
  const art = g => { const b = g.querySelector('.bp'); if (!b || !G.BLD) return; const key = b.dataset.b2 && b.closest('svg.wm').dataset.zz ? b.dataset.b2 : b.dataset.b; if (b._k === key) return; const x = G.BLD.of(key); if (x) { b._k = key; b.innerHTML = G.BLD.fit(x, +b.dataset.bw); } }; // b2는 도시가 풀려 성벽과 집이 보일 때 한가운데 서는 문루
  // 가까이서는 화면 둘레의 지방 경계만 남긴다. 천하의 경계를 통째로 그리면 확대할 때마다 버벅인다
  function trim(svg, vb, zl) {
    const g = svg.querySelector('.wm-edge'); if (!g) return; const l = [...g.children]; if (!l.length) return; if (!g._all) { g._all = l[0].getAttribute('d'); g._sub = (g._all.match(/M[^M]*/g) || []).flatMap(d => { const z = /Z\s*$/.test(d), q = (d.match(/-?[\d.]+/g) || []).map(Number), pts = []; if (/[^ML\d\s.,Z-]/.test(d)) return [{ d, b: [-1e9, 1e9, -1e9, 1e9] }]; for (let i = 0; i + 1 < q.length; i += 2) pts.push([q[i], q[i + 1]]); if (z && pts.length) pts.push(pts[0]); const o = []; for (let i = 0; i < pts.length - 1; i += 12) { const c = pts.slice(i, i + 13), x = c.map(p => p[0]), y = c.map(p => p[1]); o.push({ d: `M${c.map(p => p.join(' ')).join('L')}`, b: [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)] }); } return o; }); }
    if (zl < 3) { if (g._w) { g._w = null; l.forEach(e => e.setAttribute('d', g._all)); } return; }
    const w = g._w; if (w && vb.x >= w[0] && vb.x + vb.width <= w[1] && vb.y >= w[2] && vb.y + vb.height <= w[3] && w[1] - w[0] < vb.width * 5) return; const a = g._w = [vb.x - vb.width * .7, vb.x + vb.width * 1.7, vb.y - vb.height * .7, vb.y + vb.height * 1.7], d = g._sub.filter(s => s.b[0] < a[1] && s.b[1] > a[0] && s.b[2] < a[3] && s.b[3] > a[2]).map(s => s.d).join(''); l.forEach(e => e.setAttribute('d', d)); }
  // 고을 이름의 높이. 위쪽이 이웃한 성벽에 걸리면 고을 아래에 적는다
  WM.titleUp = p => { const h = WM.cityR(p.id)[1], up = h + ({ 성: 1.7, 관문: 1.5 }[p.t] || .75); if (/^(성|관문)$/.test(p.t)) return up; for (const [o, q] of Object.entries(G.PLACES2)) { if (o === p.id || !/^(성|관문)$/.test(q.t) || Math.abs(q.x - p.x) > 14 || q.y > p.y) continue; const R = WM.cityR(o, q); if (R && Math.abs(q.x - p.x) < R[0] + 1 && p.y - up < q.y + R[1] + 1.3) return -(h * .72 + .3); } return up; };
  WM.trueW = id => { const R = WM.cityR && WM.cityR(id); return R ? R[0] * 2 : 1e9; }; // 고을 표지는 제 성보다 크게 서지 않는다(2026-12-28 사용자: 「크기가 이상해진 거임? 합리적으로 되어 있는 게 맞음?」)
  WM.NEAR = .17; // 끝까지 당기면 집 한 채와 마당이 화면을 가득 채운다(2026-12-29 사용자: 「지금보다 훨씬 더 땡겨져야 함」)
  function layout(svg) {
    const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(); if (!r.width || !r.height) return;
    const k = Math.max(vb.width / r.width, vb.height / r.height), zl = zoomLevel(k);
    const KG = svg._kg || (svg._kg = [...svg.children].filter(e => e.classList.contains('wm-mk') || e.querySelector('.sc'))), setV = (n, v) => { for (const e of KG) e.style.setProperty(n, v); }; setV('--k', k.toFixed(4)); trim(svg, vb, zl); svg.dataset.zl = zl; const zz = !!WM.cityOpen && WM.cityOpen(k); if (zz) svg.dataset.zz = '1'; else delete svg.dataset.zz; const wide = k > 0.085; svg.classList.toggle('wide', wide); // 고을이 여럿 보일 만큼 밀면 작은 마을과 외딴곳은 거둔다
    const S = zl >= 3 && r.width > 600 ? 1.22 : 1; setV('--s', S); // 가까이 가면 글자와 그림도 조금 커진다
    const items = [...svg.querySelectorAll('.wm-mk > .mk')], keep = WM.taken(svg, r);
    const parse = g => { if (!g._xy) { const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.getAttribute('transform')); g._xy = [+m[1], +m[2]]; } return g._xy; };
    const prOf = g => g.classList.contains('pl') && zl >= 3 ? g.dataset.pr / 5 : +g.dataset.pr; items.sort((a, b) => prOf(a) - prOf(b)); // 가까이서는 고을 이름이 먼저 앉고, 대문과 산채가 비켜 선다
    for (const g of items) {
      if (g.classList.contains('in')) { const q = parse(g); g.setAttribute('transform', `translate(${q[0]} ${q[1]})`); }
      const z = +g.dataset.z, zx = g.dataset.zx != null ? +g.dataset.zx : 9, cn = g.dataset.ty && zz, [x0, y0] = parse(g); let x = cn && g.dataset.tx ? x0 + +g.dataset.tx : x0, y = cn ? y0 - g.dataset.ty : y0; if (g.dataset.ty && g._cn !== !!cn) { g._cn = !!cn; g.classList.toggle('cn', !!cn && !g.dataset.tx); g.setAttribute('transform', `translate(${x} ${y.toFixed(2)})`); }
      if (g.dataset.my) { const on = zl >= 3; x = x0 + (on ? +g.dataset.mx : 0); y = y0 + (on ? +g.dataset.my : 0); g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`); } // 산의 이름과 거기 사는 내 얼굴은 산 위에 선다
      if (g.classList.contains('meP') && !g.dataset.ey) { const top = vb.y + vb.height - 88 * k * S; if (zl >= 3 && y0 > top && y0 < vb.y + vb.height + 60 * k) y = top; if (zl >= 3 && x0 > vb.x && x0 < vb.x + vb.width) { const m = (+g.dataset.ml + 5) * k * S; x = Math.max(vb.x + m, Math.min(vb.x + vb.width - m - (y > vb.y + vb.height * .6 ? 54 * k : 0), x0)); } g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`); }
      if (g.dataset.ey) { const d = zz && y0 > vb.y - 20 * k && y0 < vb.y + vb.height ? Math.max(0, Math.min(+g.dataset.ey, vb.y + vb.height - y0 - 96 * k * S)) : 0; y = y0 + d; g.setAttribute('transform', `translate(${x} ${y.toFixed(2)})`); } // 도시가 풀려 보이면 내 얼굴은 남쪽 성문 앞에 선다. 거기가 화면 밖이면 화면 아래쪽에 선다
      const zv = r.width < 600 && g.classList.contains('pl') && k < 1.25 ? Math.max(zl, 1) : zl; let show = !(cn && k < .006) && zv >= z && zl <= zx && (zz || !g.classList.contains('vs')) && !(g.dataset.kx && k > +g.dataset.kx) && !(zz && g.classList.contains('cf')) && !(wide && g.classList.contains('vl') && g.dataset.pz !== '3' && !(g.classList.contains('rp') && +g.dataset.pr < 2)) && x >= vb.x - 40 * k && x <= vb.x + vb.width + 40 * k && y >= vb.y - 40 * k && y <= vb.y + vb.height + 40 * k;
      // 멀리서는 도시 하나가 작은 그림 한 덩어리로 뭉친다
      const pic = g.dataset.pz && zv >= +g.dataset.pz && (zl > 0 || k < 0.7) && zl <= (g.dataset.px || 9); let big = !pic ? 1 : zl <= 2 && g.classList.contains('pl') ? (zl === 2 ? 0.52 : 0.42) : g.classList.contains('vm') && zz ? Math.max(.42, Math.min(1.9, +g.dataset.vu / (+g.dataset.vw * k * S))) : r.width < 600 ? 0.8 : 1; if (pic && zl > 0 && g.dataset.ty && !zz) big = Math.min(big, Math.max(zl > 2 ? .42 : .34, WM.trueW(g.dataset.p) * 1.12 / (+g.dataset.pw * k * S))); if (pic && g.dataset.f && g.dataset.px && zl > 0 && r.width >= 600) big = Math.min(big, zl > 1 ? .66 : .6); /* 문파의 표지도 이웃한 도시보다 크게 서지 않는다 */ if (g.dataset.px && zl > g.dataset.px) show = false; g.classList.toggle('pc', !!pic); g.classList.remove('pm'); if (g.dataset.own) g.setAttribute('transform', `translate(${x} ${y})`); g.style.setProperty('--b', big);
      { const t = g.classList.contains('pl') && g.querySelector('.wm-t'); if (t) t.removeAttribute('transform'); }
      const w = +(pic ? g.dataset.pw * big : g.dataset.w) * S, h = +(pic ? (cn && !g.dataset.tx ? 4 : +g.dataset.ph * big) + 24 : g.dataset.h) * S; g.classList.remove('side'); if (g.dataset.face) { g.classList.remove('mini', 'nojob'); g.querySelector('.off').removeAttribute('transform'); g.querySelector('.ld').removeAttribute('d'); }
      if (g.classList.contains('rg')) { // 지방 이름은 빈 데를 찾아 위아래로 비켜 앉는다
        const sx = (x - vb.x) / k, sy = (y - vb.y) / k, hw = g.dataset.n * 15; let at = null;
        if (show) for (const [ox, oy] of [[0, 0], [0, -22], [0, 22], [-30, 0], [30, 0], [-24, -22], [24, 22], [24, -22], [-24, 22]].filter(q => Math.hypot(q[0], q[1]) * k < 17)) { const b = [sx + ox - hw, sx + ox + hw, sy + oy - 14, sy + oy + 9]; if (!keep.some(q => b[0] < q[1] && b[1] > q[0] && b[2] < q[3] && b[3] > q[2])) { at = [ox, oy]; keep.push(b); break; } }
        g.style.display = at ? '' : 'none'; if (at) g.querySelector('text').setAttribute('transform', `translate(${at[0]} ${at[1]})`); continue;
      }
      if (show && g.dataset.alt) { // 정파·사파·마교의 큰 이름은 숨기지 않고 빈 자리를 찾아 앉힌다
        const nr = r.width < 600, W = nr ? w * 0.72 : w, H = nr ? h * 0.78 : h; g.classList.toggle('nr', nr); // 좁은 화면에서는 조금 작게. 위의 단추 줄과 아래의 눈금 자리는 비운다
        let at = null; for (const q of g.dataset.alt.split(' ').map(t => t.split(',').map(Number))) { const sx = (q[0] - vb.x) / k, sy = (q[1] - vb.y) / k, bx = [sx - W / 2, sx + W / 2, sy - H, sy - 9 * S]; if (bx[0] < 0 || bx[1] > r.width - 48 || bx[2] < 46 || bx[3] > r.height - 50 || keep.some(t => bx[0] < t[1] && bx[1] > t[0] && bx[2] < t[3] && bx[3] > t[2])) continue; at = q; keep.push(bx); break; }
        g.style.display = at ? '' : 'none'; if (at) g.setAttribute('transform', `translate(${at[0]} ${at[1]})`); continue;
      }
      if (pic && show) { // 그림이 서는 표지. 이름은 그림 밑에(고을, 대문, 산채, 가게) 또는 위에(먼 지도의 문파) 앉는다. 자리가 없으면 고을은 점으로 돌아가고 나머지는 숨는다
        const sx = (x - vb.x) / k, sy = (y - vb.y) / k, up = g.classList.contains('flag'), me = g.dataset.me && !g.querySelector('.far1'), b = [sx - w / 2, sx + w / 2, sy - (up ? h + 9 : h - (me ? 8 : 20) * S) - 2, sy + (up ? -10 : me ? -19 * S : 20 * S)], pl = g.classList.contains('pl');
        if (g.classList.contains('gt')) { // 대문은 자리가 막히면 제 쪽으로 비켜 서고 점선으로 이어 준다
          const a0 = Math.atan2(+g.dataset.dy, +g.dataset.dx); let at = null; for (const d of [0, 46, 78, 112, 150]) { for (const t of d ? [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1] : [0]) { const ox = Math.cos(a0 + t) * d * 1.25, oy = Math.sin(a0 + t) * d; if (b[0] + ox > 4 && b[1] + ox < r.width - 4 && b[2] + oy > 4 && b[3] + oy < r.height - 4 && !keep.some(q => b[0] + ox < q[1] && b[1] + ox > q[0] && b[2] + oy < q[3] && b[3] + oy > q[2])) { at = [ox, oy]; break; } } if (at) break; }
          g.style.display = at ? '' : 'none'; if (!at) continue; keep.push([b[0] + at[0], b[1] + at[0], b[2] + at[1], b[3] + at[1]]); art(g); g.querySelector('.off').setAttribute('transform', `translate(${(at[0] / S).toFixed(1)} ${(at[1] / S).toFixed(1)})`); g.querySelector('.ld').setAttribute('d', at[0] || at[1] ? `M0 0L${(at[0] / S).toFixed(1)} ${(at[1] / S - 6).toFixed(1)}` : ''); continue; }
        if (!keep.some(q => b[0] < q[1] && b[1] > q[0] && b[2] < q[3] && b[3] > q[2])) { keep.push(b); art(g); g.classList.remove('nolab'); g.style.display = ''; continue; }
        if (g.dataset.own) { // 내가 세운 세력은 내 얼굴에 가려 사라지지 않게 가까운 빈자리로 비켜 선다
          let at = null; for (const d of [54, 84, 116, 150]) { for (const t of [-1.57, -2.4, -.75, 3.14, 0, 2.4, .75, 1.57]) { const ox = Math.cos(t) * d * 1.2, oy = Math.sin(t) * d; if (b[0] + ox > 4 && b[1] + ox < r.width - 50 && b[2] + oy > 44 && b[3] + oy < r.height - 4 && !keep.some(q => b[0] + ox < q[1] && b[1] + ox > q[0] && b[2] + oy < q[3] && b[3] + oy > q[2])) { at = [ox, oy]; break; } } if (at) break; }
          if (at) { keep.push([b[0] + at[0], b[1] + at[0], b[2] + at[1], b[3] + at[1]]); art(g); g.classList.remove('nolab'); g.style.display = ''; g.setAttribute('transform', `translate(${(x + at[0] * k).toFixed(2)} ${(y + at[1] * k).toFixed(2)})`); continue; } }
        if (g.classList.contains('vm')) { const h2 = +g.dataset.ph * .55 * S, w2 = w * .22, c = [sx - w2, sx + w2, sy - h2, sy + 2]; if (!keep.some(q => c[0] < q[1] && c[1] > q[0] && c[2] < q[3] && c[3] > q[2])) { keep.push(c); art(g); g.classList.add('pm'); g.style.display = ''; continue; } } // 자리가 좁은 마을은 이름 없이 작게
        g.classList.remove('pc'); if (!pl && !up) { g.style.display = 'none'; continue; }
      }
      if (show && g.classList.contains('meP')) { // 벗들의 얼굴이 단추 밑이나 화면 밖에 들면 왼쪽으로 옮겨 세운다
        const fr = g.querySelector('.fr'), n = +fr.dataset.n, sx = (x - vb.x) / k, sy = (y - vb.y) / k, a = sx + 26 * S, e = sx + (54 + (n - 1) * 27) * S, bad = n && (e > r.width || WM.taken(svg, r).some(q => a < q[1] && e > q[0] && sy + 30 * S < q[3] && sy + 58 * S > q[2])) && sx - (54 + (n - 1) * 27) * S > 0;
        if (bad) fr.setAttribute('transform', `translate(${-(80 + (n - 1) * 27)} 0)`); else fr.removeAttribute('transform'); g._left = bad; }
      if (show && w) {
        const w = +g.dataset.w * S, h = +g.dataset.h * S, dn = g.dataset.below, fl = g.classList.contains('flag') || g.dataset.above || dn, sx = (x - vb.x) / k, sy = (y - vb.y) / k, bx = g.dataset.ml ? g._left ? [sx - w / 2, sx + g.dataset.ml * S] : [sx - g.dataset.ml * S, sx + w / 2] : fl || g.dataset.mid ? [sx - w / 2, sx + w / 2] : [sx - 9 * S, sx + w], by = dn ? [sy + (g.classList.contains('meP') ? -14 : +g.dataset.top || 10) * S, sy + h] : fl ? [sy - h, sy - 9 * S] : [sy - h / 2, sy + h / 2];
        if (!g.classList.contains('meP') && (g.dataset.face && r.width < 600 || keep.some(q => bx[0] < q[1] && bx[1] > q[0] && by[0] < q[3] && by[1] > q[2]))) { // 나는 늘 보인다
          // 고을 점은 남기고 글자만 숨긴다. 깃발은 통째로 숨긴다
          if (g.classList.contains('in')) { const at = [[0, -18], [0, 20], [-w * .6, 4], [w * .6, 4], [0, -36], [0, 40]].find(([a, b]) => !keep.some(q => bx[0] + a < q[1] && bx[1] + a > q[0] && by[0] + b < q[3] && by[1] + b > q[2])); g.style.display = at ? '' : 'none'; if (at) { keep.push([bx[0] + at[0], bx[1] + at[0], by[0] + at[1], by[1] + at[1]]); g.setAttribute('transform', `translate(${(x + at[0] * k).toFixed(2)} ${(y + at[1] * k).toFixed(2)})`); } continue; } // 문파 이름은 숨기지 않고 바로 곁으로 비킨다
          if (g.dataset.r0) { // 도장은 이름을 옆으로 돌려 한 번 더 앉혀 본다
            const R1 = +g.dataset.r0, c = [sx - R1 - 1, sx + R1 + w + 2, sy - 10 - R1 * 2, sy + 2]; if (!keep.some(q => c[0] < q[1] && c[1] > q[0] && c[2] < q[3] && c[3] > q[2])) { keep.push(c); g.classList.add('side'); g.style.display = ''; continue; }
          }
          if (g.dataset.face) { const R1 = +g.dataset.face * S; const mr = +g.dataset.m ? 14 + g.dataset.m * 21 : 0, nw = g.dataset.nw * S; let at = null;
            for (const [ox, oy, mini] of [...(r.width > 600 ? [] : [[0, 0, 2]]), [0, 0, 1], ...(r.width > 600 ? [0, 1] : [2, 1]).flatMap(m => (svg.classList.contains('ties') ? [1, 1.7, 2.5] : [1]).flatMap(d => [[0, -1], [1, -.6], [-1, -.6], [1, .4], [-1, .4], [0, 1]].map(([a, b]) => [a * (m === 1 ? R1 + 24 : (m ? nw : w) / 2 + 22) * d, b * (m === 1 ? R1 * 2 + 16 : m ? R1 * 2 + 38 : h) * d - (b < 0 ? 16 : 0), m])))].sort((a, b) => [0, 2, 1][a[2]] - [0, 2, 1][b[2]])) { const c = mini === 2 ? [sx + ox - nw / 2, sx + ox + Math.max(nw / 2, mr * S), sy + oy + 10 * S, sy + oy + R1 * 2 + 32 * S] : mini ? [sx + ox - R1, sx + ox + Math.max(R1, mr * S), sy + oy + 10 * S, sy + oy + 17 * S + R1 * 2] : [bx[0] + ox, bx[1] + ox, by[0] + oy, by[1] + oy]; if (c[0] > 0 && c[1] < r.width && c[2] > 0 && c[3] < r.height && !keep.some(q => c[0] < q[1] && c[1] > q[0] && c[2] < q[3] && c[3] > q[2])) { at = [ox / S, oy / S, mini]; keep.push(c); break; } }
            g.classList.toggle('mini', !!(at && at[2] === 1)); g.classList.toggle('nojob', !!(at && at[2] === 2)); g.style.display = at ? '' : 'none'; if (at) g.querySelector('.off').setAttribute('transform', `translate(${at[0].toFixed(1)} ${at[1].toFixed(1)})`), g.querySelector('.ld').setAttribute('d', Math.hypot(at[0], at[1]) > 12 ? `M0 0L${at[0].toFixed(1)} ${(at[1] + 14 + R1 / S).toFixed(1)}` : ''); continue; }
          if (fl || g.classList.contains('bt') || g.classList.contains('vl')) show = false; else { if (g.classList.contains('pl') && !g.dataset.me) { const W0 = w - 9 * S, f = (h / S - 4), T0 = g.querySelector('.wm-t'), R0 = +T0.getAttribute('x'), free = c => c[0] > 0 && c[1] < r.width && c[2] > 0 && c[3] < r.height && !keep.some(q => c[0] < q[1] && c[1] > q[0] && c[2] < q[3] && c[3] > q[2]); let ok = false;
            for (const [c, tx, ty] of [[[sx - w, sx + 9 * S, by[0], by[1]], -(W0 / S + R0 + 2), 0], [[sx - W0 / 2, sx + W0 / 2, sy - 7 * S, sy + (12 + f) * S], -(W0 / S / 2 + R0 - 4), f + 6], [[sx - W0 / 2, sx + W0 / 2, sy - (13 + f) * S, sy + 7 * S], -(W0 / S / 2 + R0 - 4), -f - 4]]) if (free(c)) { keep.push(c); T0.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)})`); ok = true; break; }
            if (ok) { g.classList.remove('nolab'); g.style.display = ''; continue; } }
            // 이름 자리가 없는 고을은 작은 점만 남긴다. 그 점이 남의 이름을 가리면 점도 거둔다
            const dot = [sx - 4, sx + 4, sy - 4, sy + 4], cover = keep.some(q => dot[0] < q[1] && dot[1] > q[0] && dot[2] < q[3] && dot[3] > q[2]); g.classList.add('nolab'); g.style.display = zv < 1 || cover && zl < 3 ? 'none' : ''; continue; }
        } else keep.push([bx[0], bx[1], by[0], by[1]]);
      }
      g.classList.remove('nolab'); g.style.display = show ? '' : 'none';
      if (!show && !w && zl >= z && zl <= zx) g.style.display = '';
    }
  }
  // 빼곡한 마을(v2/engine/world/settle.js). 천하를 한꺼번에 깔지 않고, 화면에 들어온 고을부터 몇 곳씩 그린다. 지붕의 크기가 마을의 크기다
  const ROOF = { '큰 마을': 0.62, 마을: 0.46, '작은 마을': 0.32 };
  function houses(svg, M) {
    const g = svg.querySelector('.wm-vil'), SE = G.LIFE && G.LIFE.SETTLE; if (!g || !M || !M.P || !SE || +svg.dataset.zl < 2) return; const vb = svg.viewBox.baseVal, done = g._done || (g._done = new Set()), hm = M.P.v2 && G.LIFE.ZONE && G.LIFE.ZONE.home && G.LIFE.ZONE.home(M.P), mine = new Set((hm && hm.vil || []).map(v => v.id)); let n = 0; // 멀리서도 우리 동네의 마을은 집이 보인다
    for (const p of M.places) { if (done.has(p.id) || p.id === 'heidian' || p.x < vb.x - 14 || p.x > vb.x + vb.width + 14 || p.y < vb.y - 14 || p.y > vb.y + vb.height + 14 || !WM.knows(M, p.x, p.y)) continue; if (n++ >= 14) { requestAnimationFrame(() => houses(svg, M)); return; } done.add(p.id);
      const d = {}, D = G.LAND, bio = G.LIFE.LAND.biome(p.id), hk = Object.keys(D.HOUSE || {}).find(k => D.HOUSE[k].includes(bio)), TC = { 흙집: '#c59a60', 토굴: '#a5a85a', 흰벽: '#55606a', 통나무: '#e3ecef', 천막: '#e4d8bb', 다락: '#a8854a', 돌집: '#857250' }[hk] || '#b98a48'; let wl = '', rf = '', tl = '';
      for (const v of SE.town(M.P, p.id).vil) { if (v.size !== '큰 마을' && !mine.has(v.id) || !WM.sees(M, v.x, v.y)) continue; const s = ROOF[v.size], VP = WM.settle ? WM.settle(M, v.town, v.x, v.y, v) : [v.x, v.y]; [[-.62, -.5], [.02, -.56], [.6, -.46], [-.95, -.06], [-.3, -.1], [.34, -.06], [.98, -.02], [-.6, .34], [.06, .36], [.68, .34]].filter((q, i) => v.size === '큰 마을' || (v.size === '마을' ? [0, 1, 3, 4, 5, 8] : [1, 4, 5]).includes(i)).forEach(([dx, dy], i) => { const q = s * .5, x = VP[0] + dx * .62, y = VP[1] + dy * .62; wl += `M${(x - q * .62).toFixed(2)} ${y.toFixed(2)}h${(q * 1.24).toFixed(2)}v${(q * .56).toFixed(2)}h${(-q * 1.24).toFixed(2)}Z`; const t = `M${(x - q).toFixed(2)} ${y.toFixed(2)}L${x.toFixed(2)} ${(y - q * .8).toFixed(2)}L${(x + q).toFixed(2)} ${y.toFixed(2)}Z`; if (i % 4 === 1) tl += t; else rf += t; }); }
      if (wl) g.insertAdjacentHTML('beforeend', `<path class="h0" d="${wl}"/><path class="h1" d="${rf}" style="fill:${TC}"/><path class="h1" d="${tl}" style="fill:#66727a"/>`); }
  }
  // 끌기, 바퀴, 두 손가락, 두 번 누르기, 글쇠로 옮기고 당긴다. 집 둘레 그림(ui/homemap.js)과 함께 쓴다
  // o: { min, max 너비의 끝, clamp(x,y,w,h), run 다시 앉히기, onView(box), onIn(v) 더 당기면, onOut() 더 밀면, slice 화면을 넘치게 채우는 그림인가, wheel·touch 거짓이면 받지 않는다 }
  WM.panzoom = function (svg, o) {
    // 움직이는 동안에는 이미 그린 화면을 통째로 밀고 키우고(목표는 V), 멈추면 그 자리를 다시 그린다. 집 수천 채를 움직일 때마다 다시 그리면 버벅인다
    let V = null, R0 = null, last = 0, idle = 0, cost = 0; const vb = () => V || svg.viewBox.baseVal, MM = o.slice ? Math.min : Math.max;
    const flush = () => { clearTimeout(idle); idle = 0; if (!V) return; const v = V; V = null; R0 = null; svg.style.transform = ''; /* will-change는 쓰지 않는다. 켜 두면 흐린 그림이 늘어난 채 남고, 켰다 끄면 브라우저가 굳는다 */ svg.setAttribute('viewBox', `${v.x.toFixed(5)} ${v.y.toFixed(5)} ${v.width.toFixed(5)} ${v.height.toFixed(5)}`); last = performance.now(); if (svg.isConnected) { o.run(); requestAnimationFrame(() => setTimeout(() => { cost = performance.now() - last; }, 0)); } }; svg._flush = flush;
    let moved = false, queued = 0, anim = 0, gone = false, push = 0;
    const kOf = () => { const r = V && R0 || svg.getBoundingClientRect(), v = vb(); return { r, k: MM(v.width / (r.width || 1), v.height / (r.height || 1)) || 1 }; };
    const pt = (cx, cy) => { const { r, k } = kOf(), v = vb(); return [v.x + v.width / 2 + (cx - r.left - r.width / 2) * k, v.y + v.height / 2 + (cy - r.top - r.height / 2) * k]; };
    const set = (x, y, w, h) => { [x, y] = o.clamp(x, y, w, h);
      if (cost > 34) { const c = svg.viewBox.baseVal; if (!V) R0 = svg.getBoundingClientRect(); V = { x, y, width: w, height: h }; const k0 = MM(c.width / (R0.width || 1), c.height / (R0.height || 1)), k1 = MM(w / (R0.width || 1), h / (R0.height || 1)), s = k0 / k1, dx = (c.x + c.width / 2 - x - w / 2) / k1, dy = (c.y + c.height / 2 - y - h / 2) / k1; svg.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${s.toFixed(4)})`; clearTimeout(idle); if (s < .5 || s > 2.4 || Math.abs(dx) > R0.width * .3 || Math.abs(dy) > R0.height * .3) flush(); else idle = setTimeout(flush, 130); if (o.onView) o.onView({ x0: x, y0: y, W: w, H: h }); return; }
      const t0 = performance.now(); svg.setAttribute('viewBox', `${x.toFixed(5)} ${y.toFixed(5)} ${w.toFixed(5)} ${h.toFixed(5)}`); if (!queued) queued = requestAnimationFrame(() => { queued = 0; if (svg.isConnected) o.run(); requestAnimationFrame(() => { cost = Math.max(cost * .6, performance.now() - t0 - 16); }); }); if (o.onView) o.onView({ x0: x, y0: y, W: w, H: h }); };
    const leave = fn => { if (gone || !fn) return false; flush(); const x = fn(vb()); if (x !== false) gone = true; return gone; };
    const by = (f, cx, cy, soft) => { // f가 1보다 크면 멀어진다. 끝에 닿은 채 더 밀거나 당기면 다음 단계로 넘어간다. soft는 바퀴와 손가락: 살짝 스친 것으로는 넘어가지 않는다
      const v = vb(); if (cx == null) { cx = v.x + v.width / 2; cy = v.y + v.height / 2; } const w = v.width * f, end = f > 1 ? v.width >= o.max * 0.995 : v.width <= o.min * 1.005;
      if (end) { push += Math.abs(Math.log(f)); if ((!soft || push > 0.3) && leave(f > 1 ? o.onOut : o.onIn)) return; } else push = 0;
      const W = Math.min(o.max, Math.max(o.min, w)), q = W / v.width; set(cx - (cx - v.x) * q, cy - (cy - v.y) * q, W, v.height * q); };
    const glide = (f, cx, cy) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return by(f, cx, cy); cancelAnimationFrame(anim); const n = 7, q = f ** (1 / n); let i = 0; const v = vb(); if (f > 1 ? v.width >= o.max * 0.995 : v.width <= o.min * 1.005) return by(f, cx, cy); const go = () => { by(q, cx, cy, true); if (++i < n && svg.isConnected && !gone) anim = requestAnimationFrame(go); }; go(); };
    // 옆 판의 작은 지도(wheel: 'side')는 더 갈 데가 없는 끝에 닿으면 바퀴를 판에 돌려주어 글이 이어서 넘어간다
    let stuck = 0; if (o.wheel !== false) svg.addEventListener('wheel', e => { const v0 = vb(), out = e.deltaY > 0, end = out ? v0.width >= o.max * 0.995 : v0.width <= o.min * 1.005; if (!end) stuck = 0; else if (o.wheel === 'side' && (!(out ? o.onOut : o.onIn) || ++stuck > 5)) return; e.preventDefault(); const d = Math.max(-120, Math.min(120, e.deltaMode ? e.deltaY * 30 : e.deltaY)); by(Math.exp(d * 0.0016 * (e.ctrlKey ? 4 : 1)), ...pt(e.clientX, e.clientY), true); }, { passive: false });
    svg.style.touchAction = o.touch === false ? 'pan-y' : 'none'; svg.tabIndex = 0;
    const F = new Map(); let base = null; const two = () => { const [a, b] = [...F.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    svg.addEventListener('pointerdown', e => { if (e.button > 0) return; if (!F.size) moved = false; F.set(e.pointerId, { x: e.clientX, y: e.clientY }); const v = vb(); base = F.size === 2 ? Object.assign(two(), { two: true }) : { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y }; });
    const mv = e => { if (!svg.isConnected) { off(); return; } const p = F.get(e.pointerId); if (!p || !base) return; p.x = e.clientX; p.y = e.clientY;
      if (F.size === 2) { const n = two(), a = pt(base.x, base.y); moved = true; by(base.d / n.d, a[0], a[1], true); const b = pt(n.x, n.y), a2 = pt(base.x, base.y), v = vb(); if (!gone) set(v.x - (b[0] - a2[0]), v.y - (b[1] - a2[1]), v.width, v.height); base = Object.assign(n, { two: true }); return; }
      if (base.two || o.touch === false && e.pointerType === 'touch') return; const dx = e.clientX - base.x, dy = e.clientY - base.y; if (!moved && Math.hypot(dx, dy) < 6) return; moved = true; svg.classList.add('dragging'); const { k } = kOf(), v = vb(); set(base.vx - dx * k, base.vy - dy * k, v.width, v.height); };
    const up = e => { if (!svg.isConnected) { off(); return; } if (!F.delete(e.pointerId)) return; svg.classList.remove('dragging'); flush(); const l = [...F.values()][0], v = vb(); base = l ? { x: l.x, y: l.y, vx: v.x, vy: v.y } : null; };
    const off = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    svg.addEventListener('dblclick', e => { e.preventDefault(); glide(1 / 1.7, ...pt(e.clientX, e.clientY)); });
    svg.addEventListener('keydown', e => { const v = vb(), s = v.width * 0.12, M = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (M) set(v.x + M[0], v.y + M[1], v.width, v.height); else if ('+='.includes(e.key)) glide(1 / 1.4); else if ('-_'.includes(e.key)) glide(1.4); else return; e.preventDefault(); e.stopPropagation(); });
    return { by, zoom: glide, moved: () => moved, set };
  };
  // o: { zoom: 확대·이동 허용, onPick(placeId), onView(box), M: 지도 자료, inner 우리 집이 있는 점, onIn 거기서 더 당기면 }
  WM.mount = function (host, o = {}) {
    injectCss();
    const svg = host.querySelector('svg.wm'); if (!svg) return null;
    svg._lay = () => layout(svg); const run = () => { layout(svg); houses(svg, o.M); if (WM.massif) WM.massif(svg, o.M); if (WM.scene) WM.scene(svg, o.M); }; const size = () => svg.clientWidth + 'x' + svg.clientHeight; let had = size(); run();
    if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(() => { const s = size(); if (s === had) return; had = s; run(); }); ro.observe(svg); svg._ro = ro; } // 크기가 그대로면 다시 그리지 않는다. 처음 붙일 때도 한 번 불린다
    svg.querySelectorAll('.mk.inf').forEach(g => { g.onmouseenter = () => WM.showInfl(host, g.dataset.i); g.onmouseleave = () => WM.showInfl(host, null); });
    svg.addEventListener('click', e => { if (svg._pz && svg._pz.moved()) return; const g = e.target.closest('[data-p]'), s = o.onSpot && +svg.dataset.zl >= 2 && near(e); if (s) return o.onSpot(s); if (g && o.onPick) o.onPick(g.dataset.p); });
    // 가까이 당긴 지도에서는 지금 있는 고을의 마을과 대문을 바로 누른다. 고을 표지보다 가까운 것이 있을 때만이다
    const near = e => { const P = o.M && o.M.P, L = P && G.LIFE.LOC, p = L && G.PLACES2[P.place]; if (!p) return null; const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, k = Math.max(v.width / r.width, v.height / r.height), x = v.x + (e.clientX - r.left - (r.width - v.width / k) / 2) * k, y = v.y + (e.clientY - r.top - (r.height - v.height / k) / 2) * k, d0 = Math.hypot(p.x - x, p.y - y); let b = null; for (const s of L.spots(P)) { if (s.k === '동네') continue; let q = s.k === '마을' && WM.settle ? WM.settle(o.M, s.town, s.x, s.y, s.v) : [s.x, s.y]; if (s.k === '문파' && WM.cityGate && svg.dataset.zz) q = WM.cityGate(o.M, s.town, s.v.id) || q; const d = Math.hypot(q[0] - x, q[1] - y); if (d < Math.max(0.7, 16 * k) && d < d0 && (!b || d < b[0])) b = [d, s.id]; } return b && b[1]; };
    if (o.zoom) {
      const max = +svg.dataset.mw || 700, inn = v => { const b = o.inner; if (!b) return false; const x = v.x + v.width / 2, y = v.y + v.height / 2; return Math.hypot(b.x - x, b.y - y) < Math.max(5, v.width * 0.3); };
      const pz = WM.panzoom(svg, { min: o.min || WM.NEAR || .7, max, wheel: o.wheel, touch: o.touch, run, onView: o.onView, onIn: (o.onIn || o.onEnd) && (v => o.onEnd && o.onEnd({ x0: v.x, y0: v.y, W: v.width, H: v.height }) || !!o.onIn && inn(v) && o.onIn()), clamp: (x, y, w, h) => [Math.min(650 - w * 0.3, Math.max(-w * 0.7, x)), Math.min(520 - h * 0.3, Math.max(-h * 0.7, y))] });
      svg.addEventListener('click', e => { if (pz.moved()) e.stopImmediatePropagation(); }, true); svg._pz = pz;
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
    s.textContent = `svg.wm .wm-cl{opacity:calc((var(--k) - .1) * 9)}svg.wm{display:block;width:100%;height:100%;user-select:none;font-family:inherit}svg.wm .sc{transform:scale(calc(var(--k)*var(--s,1)))}svg.wm .wm-face{width:100%;height:100%;border-radius:50%;overflow:hidden;background:#efe3c8;display:flex;align-items:center;justify-content:center;font-weight:800;color:#5b4632}svg.wm .wm-face img{width:100%;height:100%;object-fit:cover;object-position:50% 0;transform:scale(1.55);transform-origin:50% 8%}svg.wm .wm-pj{fill:#3a2f22;font-weight:600;paint-order:stroke;stroke:#fffaf0;stroke-width:3px;stroke-linejoin:round}svg.wm .wm-pn{font-weight:800;stroke:#fffaf0;stroke-width:4px}svg.wm .who{cursor:pointer}svg.wm .mini .wm-pn,svg.wm .mini .wm-pj,svg.wm .nojob .wm-pj{display:none}svg.wm.ties .wm-bio{opacity:.5}svg.wm.ties .wm-over{opacity:.38}svg.wm.ties .wm-road{opacity:.3}svg.wm.ties .wm-vil{opacity:.35}svg.wm.ties[data-zl="2"] .wm-vil{display:none}svg.wm.ties .wm-reg{opacity:.4}svg.wm .wm-tie{fill:none;stroke-linecap:round;pointer-events:none}svg.wm .wm-tie.b{stroke:#fffaf0;stroke-width:5;stroke-opacity:.7}svg.wm .wm-t.hid{display:none}svg.wm[data-zl="3"] .wm-t.far1,svg.wm[data-zl="4"] .wm-t.far1{display:block}svg.wm .wm-fog{fill:#e2e1d2;pointer-events:none}svg.wm .wm-cell{fill:#fffdf2;fill-opacity:.32;stroke:#c4261a;stroke-width:1.6;stroke-opacity:.6;pointer-events:none}svg.wm[data-zl="0"] .wm-cell{fill-opacity:.7}@keyframes wmPulse{0%{r:11px;opacity:1}100%{r:24px;opacity:0}}svg.wm .wm-pulse{animation:wmPulse 1.8s ease-out infinite}@media (prefers-reduced-motion:reduce){svg.wm .wm-pulse{animation:none}}
svg.wm text{paint-order:stroke;stroke-linejoin:round}
svg.wm .wm-t{fill:#241b12;stroke:#fbf5e4;stroke-width:3.6px;font-weight:700}svg.wm .wm-t.far{fill:#6b5f4d;font-weight:500}svg.wm .wm-t.imp{font-weight:800;fill:#8a4c00}svg.wm .wm-v{font-size:13px;font-weight:700;fill:#4a3a28;stroke:#fbf5e4;stroke-width:3px}svg.wm .wm-v.w{fill:#7a6c52;font-weight:500;font-size:12px}svg.wm .vl{cursor:pointer}
svg.wm[data-zl="1"] .wv{opacity:.45}svg.wm[data-zl="2"] .wv,svg.wm[data-zl="3"] .wv{opacity:.2}
svg.wm .wm-tuft{pointer-events:none;opacity:.75}@media (prefers-reduced-motion:no-preference){svg.wm .tbi{animation:tbi .4s ease-out}}@keyframes tbi{from{opacity:0}}svg.wm[data-zl="0"] .wm-tuft,svg.wm[data-zl="1"] .wm-tuft,svg.wm[data-zl="2"] .wm-tuft{display:none}svg.wm .wm-edge{pointer-events:none}svg.wm .wm-edge path{fill:none;stroke-linejoin:round}svg.wm .eg0{stroke:#fff6de;stroke-width:4.5;stroke-opacity:.6}svg.wm .eg1{stroke:#7b4a2c;stroke-width:1.9;stroke-dasharray:11 3 2 3;stroke-opacity:.9}svg.wm[data-zl="3"] .mt,svg.wm[data-zl="4"] .mt{display:none}svg.wm.faded .eg0{display:none}svg.wm.faded .eg1{stroke-width:1.1;stroke-opacity:.42}svg.wm[data-zl="4"] .wv{opacity:.1}
svg.wm .wm-road path{fill:none;stroke-linecap:round;pointer-events:none}svg.wm .rd0{stroke:#fbf2da;stroke-width:4}svg.wm .rd1{stroke:#a5763c;stroke-width:2}svg.wm .rd2{stroke:#a5865a;stroke-width:1.2;opacity:.45}svg.wm[data-zl="0"] .rd2{display:none}svg.wm[data-zl="0"] .rd0{stroke-width:3}svg.wm[data-zl="0"] .rd1{stroke-width:1.3}svg.wm .wm-bio{opacity:.94}svg.wm .wm-far{opacity:.2;pointer-events:none}svg.wm.faded .wm-bio{opacity:.42}svg.wm.faded .wm-road{opacity:.35}svg.wm .wm-t.me{font-weight:800;fill:#8e1f14}
svg.wm .bp{display:none;transform:scale(var(--b,1))}svg.wm .pc .bp{display:block}svg.wm .pc .st,svg.wm .pc .ic{display:none}svg.wm .pl.pc .wm-t{transform:translate(-12px,13px);text-anchor:middle}svg.wm .pc .wm-v.cm{transform:translate(-9px,11px);text-anchor:middle}svg.wm .flag.pc .wm-fn{transform:translateY(calc(var(--ph,0)*1px - 9px))}svg.wm .flag.pc .bp{transform:translateY(-9px) scale(var(--b,1))}svg.wm .pl.pc[data-me] .bp{transform:translateY(-20px) scale(var(--b,1))}svg.wm[data-zl="4"] .wm-vil{display:none}svg.wm[data-zl="3"] .wm-vil{opacity:.6}svg.wm.wide .wm-vil{display:none}svg.wm .wm-scn{pointer-events:none}svg.wm .s3,svg.wm .s4{opacity:.7}svg.wm .cn .bp,svg.wm .cn .sr,svg.wm .cn .st,svg.wm .cn .ic{display:none}svg.wm .cn .wm-t{font-size:19px;letter-spacing:1px}svg.wm .fc .wm-gn{font-size:15px;font-weight:800;fill:#1f3f66;stroke-width:4px}svg.wm .my2 .wm-gn{font-size:15.5px;font-weight:800;fill:#8e1f14;stroke-width:4px}svg.wm .wm-scn path{stroke-linejoin:round;stroke-linecap:round}svg.wm:not([data-zl="4"]) .swy4,svg.wm[data-zl="4"] .swy3{display:none}svg.wm .swy3{opacity:.86}svg.wm .s3 path{stroke-width:.05}svg.wm .s4 path{stroke-width:.022}svg.wm[data-zl="4"] .s3,svg.wm:not([data-zl="4"]) .s4,svg.wm:not([data-zz]) .sc0,svg.wm[data-zl="0"] .wm-scn,svg.wm[data-zl="1"] .wm-scn,svg.wm[data-zl="2"] .wm-scn{display:none}svg.wm .wm-ms{pointer-events:none}svg.wm .wm-ms path{stroke-linejoin:round;stroke-linecap:round}svg.wm[data-zl="0"] .wm-ms .sm,svg.wm[data-zl="1"] .wm-ms .sm,svg.wm[data-zl="2"] .wm-ms .sm{display:none}svg.wm.ties .wm-ms{opacity:.35}svg.wm.faded .wm-ms{opacity:.45}svg.wm .pl.rm .wm-t{stroke-width:5px}svg.wm .rp .rn{fill:#4a1712;font-weight:800}svg.wm.ties .wm-scn{opacity:.25}svg.wm.faded .wm-scn{opacity:.35}svg.wm .vl.pc .wm-v[y="23"]{transform:translateY(-7px)}svg.wm .pm .bp{transform:scale(.5)}svg.wm .pm text{display:none}svg.wm .wm-gn{font-size:14px;font-weight:800;stroke:#fffaf0;stroke-width:4px}svg.wm .wm-gn.hn{font-size:12.5px;font-weight:700;fill:#4a2a18;stroke-width:3.4px}svg.wm .gt{cursor:pointer}
svg.wm .nolab .ic{transform:scale(.5)}svg.wm .nolab .wm-t,svg.wm .wm-fn.sd,svg.wm .side .wm-fn{display:none}svg.wm .side .wm-fn.sd{display:block}
svg.wm:not([data-fz]) .fh,svg.wm[data-fz] .rf,svg.wm:not([data-yz]) .yd,svg.wm[data-vz] .wm-edge{display:none}svg.wm .wm-vil{pointer-events:none}svg.wm:not([data-vz]) .hvl{display:none}svg.wm.wide .wts{display:none}svg.wm[data-vz] .pk-y{opacity:.3}svg.wm[data-vz] .mk.vm.hz .bp{display:none}svg.wm .h0{fill:#f6ecd6;stroke:#5b3a22;stroke-width:.7;vector-effect:non-scaling-stroke}svg.wm .h1{fill:#8a5236;stroke:#4a2c18;stroke-width:.7;vector-effect:non-scaling-stroke}svg.wm[data-zl="0"] .wm-vil,svg.wm[data-zl="1"] .wm-vil{display:none}svg.wm[data-zl="2"] .wm-vil{opacity:.72}svg.wm .wm-v.my{fill:#8e1f14;font-weight:800}svg.wm .wm-v.cm{fill:#5e2b16}svg.wm .wm-belt{font-size:15px;font-weight:800;letter-spacing:3px;fill-opacity:.9;stroke:#fbf5e4;stroke-width:3.6px;pointer-events:none}svg.wm .wm-side{font-size:36px;font-weight:800;letter-spacing:10px;fill-opacity:.8;stroke:#fffaf0;stroke-width:5px;stroke-opacity:.7;pointer-events:none}svg.wm .wm-eg{opacity:.4}svg.wm .nr .wm-side{font-size:28px;letter-spacing:8px;stroke-width:5px}svg.wm[data-zl="3"] .sb,svg.wm[data-zl="4"] .sb{opacity:.45}
svg.wm .wm-inf{pointer-events:none;fill:#1f4e66;fill-opacity:.1;stroke:#1f4e66;stroke-width:2;display:none}svg.wm .wm-inf.on{display:block}svg.wm .wm-inf.me{display:block;fill:#c0392b;fill-opacity:.13;stroke:#a52a1c;stroke-width:2.4}svg.wm .wm-over{opacity:.9}svg.wm.faded .wm-over{opacity:.45}svg.wm.names .wm-over{opacity:.4}svg.wm.names .wm-reg{opacity:.22}svg.wm .mk.inf{cursor:pointer}
svg.wm .wm-reg{font-size:21px;font-weight:800;letter-spacing:7px;fill:#6a4a22;fill-opacity:.62;stroke:#fbf5e4;stroke-opacity:.55;stroke-width:4px;pointer-events:none}svg.wm[data-zl="2"] .wm-reg{font-size:28px;fill-opacity:.4}svg.wm .wm-sea{font-size:13px;letter-spacing:6px;fill:#3f626c;opacity:.75;stroke:none;font-style:italic}
svg.wm .wm-fn{font-weight:800;stroke:#fffaf0;stroke-width:3.6px}svg.wm .wm-fg{fill:#fff;font-weight:800;stroke:none}
svg.wm .pl{cursor:pointer}svg.wm .pl:hover .wm-t{fill:#8e1f14}svg.wm.dragging{cursor:grabbing}svg.wm .flag{cursor:default}
svg.wm.hl .wm-terr [data-f]{opacity:.18;transition:opacity .15s}svg.wm.hl .wm-terr [data-f].on{opacity:1}svg.wm.hl .flag:not(.on){opacity:.3}`;
    document.head.append(s);
  }
  // 지도를 처음 열 때 몰리던 셈(칸 나누기, 땅 빛깔)을 게임이 쉬는 틈에 조금씩 해 둔다. 하다 말고 지도를 열어도 남은 셈은 여는 자리에서 한다
  WM.warm = function () {
    const GR = G.LIFE && G.LIFE.GROUND, jobs = [() => grid(), () => cellTown(FAR), () => cellTown(FARS), () => cellTown(62)], gr = () => grid();
    if (GR && GR.tone) { const step = 12, NY = Math.ceil(G.MAPGEO.H / ST); for (let j = 0; j < NY; j += step) jobs.push(() => { for (let y = j; y < Math.min(NY, j + step); y++) for (let x = 0; x < gr().NX; x++) GR.tone((x + 0.5) * ST, (y + 0.5) * ST); }); jobs.push(() => biomes()); }
    const idle = f => typeof requestIdleCallback === 'function' ? requestIdleCallback(f) : setTimeout(f, 60), next = () => { const f = jobs.shift(); if (!f) return; try { f(); } catch (e) { return; } idle(next); }; idle(next);
  };
  WM._ = { grid, chaikin, rough, pip, base, zoomLevel };
})(typeof window !== 'undefined' ? window : globalThis);
