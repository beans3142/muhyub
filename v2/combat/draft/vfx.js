// 싸움의 타격 연출(docs/phases/p38-art-worth.md 8장). 2026-12-28 사용자: 붓털로 그린 짐승 머리는 버린다. 메이플 아델처럼 또렷한 VFX로, 기본은 베기다.
// 병기 갈래가 치는 꼴을, 무공 이름의 앞 글자가 빛깔과 재질을, 짐승 글자가 베는 결을 정한다. 늑대는 날아오지 않고 늑대처럼 할퀴고 문다.
// 강기를 쓰는 초절정부터만 용, 매화, 백보신권의 주먹, 천수의 손 같은 형상이 기운으로 떠오른다.
window.VFX = (() => {
  const T = STRIKE.tools, { add, R, cl, out3 } = T, TAU = Math.PI * 2;
  // [하얀 심, 밝은 빛, 제 빛깔, 깊은 그늘, 파편]
  const PAL = {
    '': ['#fffdf5', '#ffe9b8', '#d99a4a', '#3a2208', 'spark'], iron: ['#ffffff', '#d3d9e2', '#78828f', '#101419', 'spark'], gold: ['#fffef2', '#ffe48a', '#e0a020', '#3d2600', 'spark'],
    frost: ['#ffffff', '#b8f0ff', '#3fa9e0', '#062a48', 'ice'], moon: ['#ffffff', '#dfe4ff', '#8f9ae0', '#171a40', 'ice'], fire: ['#fffbe0', '#ffc04a', '#ff5a14', '#4a0c00', 'ember'], sun: ['#fffff0', '#ffe070', '#ff9a1e', '#4a2200', 'ember'],
    bolt: ['#ffffff', '#cdd2ff', '#6a5cff', '#130a48', 'bolt'], venom: ['#f9ffe0', '#c4f04a', '#58a81e', '#12280a', 'drip'], blood: ['#ffe9e4', '#ff6a5a', '#c40f22', '#30030a', 'drip'], demon: ['#ffd9e6', '#e0407a', '#7a0f3a', '#12020c', 'smoke'],
    ghost: ['#f4fff8', '#a8f0d0', '#3f9a7c', '#08261e', 'smoke'], shade: ['#f3ecff', '#b79cf0', '#6440b0', '#120828', 'smoke'], wind: ['#fbfffb', '#c0f5dc', '#4fb890', '#0a2e22', 'wisp'], cloud: ['#ffffff', '#eef2f6', '#a4b4c4', '#28323c', 'wisp'], water: ['#ffffff', '#a8e8ff', '#2f8fd0', '#042844', 'drop'],
    wood: ['#fcffe8', '#d0ee8a', '#6a9c34', '#1a2c08', 'leaf'], earth: ['#fff8e6', '#f0c884', '#b07a34', '#2e1a06', 'rock'], taiji: ['#ffffff', '#f0f0f0', '#8a8a92', '#000000', 'wisp'], black: ['#e6def5', '#8a7fa6', '#3c3450', '#040208', 'smoke'], white: ['#ffffff', '#ffffff', '#c9d2dc', '#303840', 'spark'],
    blue: ['#ffffff', '#a8d4ff', '#2f78e0', '#041c48', 'spark'], red: ['#fff4ee', '#ff9a7a', '#e03020', '#3c0604', 'ember'], purple: ['#fff6ff', '#e4b0ff', '#a040e0', '#28063c', 'spark'], plum: ['#fffafc', '#ffb8d4', '#f0508c', '#480a28', 'petal'],
  };
  const pal = m => PAL[m] || PAL[''], rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
  // 그림을 한 장씩 넘기듯 끊어 움직인다. 매끈하게 흐르면 힘이 빠진다
  const step = (p, ms) => { const n = Math.max(4, Math.round(ms / 42)); return Math.min(1, (Math.floor(p * n) + .35) / n); };
  const act = (ms, wait, f) => add(ms, wait, p => f(T.g(), step(p, ms), p));
  const poly = (g, L) => { g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const lit = g => { g.globalCompositeOperation = 'lighter'; }, dark = g => { g.globalCompositeOperation = 'source-over'; };

  // ---------- 재료 ----------
  // 초승달 참격. (x, y)를 지나며 a 쪽으로 len만큼 긋는다. bow 휨(음수면 반대로), w 두께
  function cut(x, y, a, len, w, { c = pal(''), bow = .5, ms = 430, wait = 0, edge = '', al = 1, core = 1 } = {}) {
    const sg = bow < 0 ? -1 : 1, r = len / (2 * Math.max(.12, Math.abs(bow))), span = len / r, nx = -Math.sin(a) * sg, ny = Math.cos(a) * sg, cx = x + nx * r, cy = y + ny * r, mid = Math.atan2(-ny, -nx), N = 44, J = Array.from({ length: N + 1 }, () => Math.random()), S = Array.from({ length: 7 }, () => [R(.1, .95), R(0, .5), R(.3, .5), R(.012, .05)]);
    const wid = u => w * Math.pow(Math.sin(Math.PI * Math.pow(cl(u), 1.35)), .72), arc = (u, k) => { const t = mid + (u - .5) * span * sg; return [cx + Math.cos(t) * (r + k), cy + Math.sin(t) * (r + k)]; };
    act(ms, wait, (g, p) => {
      const head = Math.min(1, out3(cl(p / .3)) * 1.02), tail = Math.pow(cl((p - .2) / .8), 1.7), fade = al * (1 - Math.pow(cl((p - .45) / .55), 1.6)), thin = 1 - .62 * Math.pow(p, 1.5); if (head - tail < .02) return;
      const shape = (o, i, jag) => { const A = [], B = []; for (let n = 0; n <= N; n++) { const u = tail + (head - tail) * n / N, W = wid(u) * thin, q = jag ? edge === 'ice' ? .6 + .75 * J[(n >> 2) << 2] : edge === 'flame' ? .55 + .9 * J[(n + Math.floor(p * 9)) % N] : 1 : 1; A.push(arc(u, W * o)); B.push(arc(u, -W * i * q)); } return A.concat(B.reverse()); };
      dark(g); g.globalAlpha = fade * .62; g.fillStyle = c[3]; poly(g, shape(.2, 1.12, 1));
      lit(g); g.globalAlpha = fade * .85; g.shadowColor = c[2]; g.shadowBlur = w * .5; g.fillStyle = c[2]; poly(g, shape(.08, .92, 1)); g.shadowBlur = 0;
      g.globalAlpha = fade * .9; g.fillStyle = c[1]; poly(g, shape(.05, .46, 0));
      dark(g); g.globalAlpha = fade * core; g.fillStyle = c[0]; poly(g, shape(.03, .2, 0)); lit(g);
      g.lineCap = 'round'; for (const [k, u0, l, lw] of S) { const a0 = tail + (head - tail) * u0, a1 = Math.min(head, a0 + l * (head - tail)); g.globalAlpha = fade * .7; g.strokeStyle = c[1]; g.lineWidth = Math.max(1, w * lw * thin); g.beginPath(); for (let n = 0; n <= 14; n++) { const u = a0 + (a1 - a0) * n / 14, [X, Y] = arc(u, -wid(u) * thin * k * 1.15); n ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); }
      const [hx, hy] = arc(head * .97, 0); if (p < .4) { const gr = g.createRadialGradient(hx, hy, 0, hx, hy, w * .9); gr.addColorStop(0, rgba(c[0], .9)); gr.addColorStop(1, rgba(c[2], 0)); g.fillStyle = gr; g.globalAlpha = fade; g.fillRect(hx - w, hy - w, w * 2, w * 2); }
    });
  }
  // 꿰뚫기: 한 점에서 나와 뚫고 지나간다
  function lance(x0, y0, x1, y1, w, { c = pal(''), ms = 340, wait = 0, rings = 0, al = 1 } = {}) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
    act(ms, wait, (g, p) => {
      const h = out3(cl(p / .28)) * L, t = Math.pow(cl((p - .22) / .78), 1.3) * L * .96, k = 1 - Math.pow(p, 2) * .8, f = al * (1 - Math.pow(cl((p - .5) / .5), 2)); if (h - t < 2) return;
      g.translate(x0, y0); g.rotate(a); const sh = q => [[t, 0], [t + (h - t) * .72, -w * q * k], [h, 0], [t + (h - t) * .72, w * q * k]];
      dark(g); g.globalAlpha = f * .55; g.fillStyle = c[3]; poly(g, sh(1.35)); lit(g); g.globalAlpha = f; g.shadowColor = c[2]; g.shadowBlur = w; g.fillStyle = c[2]; poly(g, sh(1)); g.shadowBlur = 0; g.fillStyle = c[1]; poly(g, sh(.55)); dark(g); g.fillStyle = c[0]; poly(g, sh(.24));
      lit(g); for (let i = 0; i < rings; i++) { const X = L * (.35 + i * .2); if (h < X) continue; const q = cl(p * 1.7 - i * .1); g.globalAlpha = f * (1 - q); g.strokeStyle = c[1]; g.lineWidth = w * .3 * (1 - q); g.beginPath(); g.ellipse(X, 0, w * (.4 + q * 1.1), w * (1 + q * 3.4), 0, 0, TAU); g.stroke(); }
    });
  }
  // 별 모양 타격 섬광
  function burst(x, y, r, { c = pal(''), n = 8, wait = 0, ms = 300, rot = R(0, 1), long = 0 } = {}) {
    const L = Array.from({ length: n }, (_, i) => ({ a: rot + i * TAU / n + R(-.12, .12), l: i % 2 ? R(.45, .7) : R(.85, 1.25), w: R(.06, .13) }));
    act(ms, wait, (g, p) => {
      g.translate(x, y); lit(g); const q = out3(cl(p * 1.5)), f = 1 - Math.pow(p, 1.8), gr = g.createRadialGradient(0, 0, 0, 0, 0, r * (.55 + .35 * q)); gr.addColorStop(0, rgba(c[0], 1)); gr.addColorStop(.28, rgba(c[1], .85)); gr.addColorStop(.6, rgba(c[2], .4)); gr.addColorStop(1, rgba(c[2], 0)); g.globalAlpha = f; g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2);
      for (const h of L) { const l = r * h.l * (.5 + .8 * q) * (1 + (long && Math.abs(Math.sin(h.a - long)) < .35 ? 1 : 0)), w = r * h.w * (1 - p); g.save(); g.rotate(h.a); g.fillStyle = c[1]; poly(g, [[r * .12 * q, 0], [l * .35, -w], [l, 0], [l * .35, w]]); g.fillStyle = c[0]; poly(g, [[r * .1 * q, 0], [l * .3, -w * .45], [l * .7, 0], [l * .3, w * .45]]); g.restore(); }
    });
  }
  // 퍼져 나가는 충격의 고리
  function ring(x, y, r, { c = pal(''), sq = 1, rot = 0, wait = 0, ms = 380, w = .16, al = 1 } = {}) {
    act(ms, wait, (g, p) => { const q = out3(p), rr = r * (.2 + .8 * q), W = r * w * Math.pow(1 - p, 1.2) + 1; g.translate(x, y); g.rotate(rot); g.scale(1, sq); lit(g); g.globalAlpha = al * (1 - p * p); for (const [k, col] of [[1, c[2]], [.5, c[1]], [.18, c[0]]]) { g.strokeStyle = col; g.lineWidth = W * k; g.beginPath(); g.arc(0, 0, rr, 0, TAU); g.stroke(); } });
  }
  // 파편. 재질마다 꼴과 날아가는 품이 다르다
  function bits(x, y, dir, n, S, { c = pal(''), spread = 1.1, wait = 0, v = 1, kind = c[4] } = {}) {
    const life = { spark: 460, ice: 820, ember: 900, bolt: 340, drip: 760, smoke: 1100, wisp: 800, drop: 700, leaf: 1300, rock: 760, petal: 1500 }[kind] || 500;
    const L = Array.from({ length: n }, () => { const a = dir + R(-spread, spread), s = S * v * R(.0005, .0022); return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: S * R(.008, .024), a: R(0, 6), s: R(-.012, .012), q: R(0, 6), c: c[Math.random() < .35 ? 0 : Math.random() < .6 ? 1 : 2], l: R(.6, 1) }; });
    const G = { ice: .0009, drip: .0016, drop: .0016, rock: .002, ember: -.0004, smoke: -.0003, leaf: .0003, petal: .0002, spark: .0008 }[kind] || 0, drag = { smoke: .955, wisp: .96, leaf: .965, petal: .97 }[kind] || .975;
    add(life, wait, (p, dt) => {
      const g = T.g(); lit(g);
      for (const o of L) {
        const q = p / o.l; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += G * dt * S / 700; o.vx *= drag; o.vy *= kind === 'drip' || kind === 'rock' ? 1 : drag; o.a += o.s * dt; if (q >= 1) continue; const f = 1 - q * q, r = o.r; g.globalAlpha = f; g.fillStyle = g.strokeStyle = o.c;
        g.save(); g.translate(o.x, o.y);
        if (kind === 'spark') { g.rotate(Math.atan2(o.vy, o.vx)); const l = r * (1.5 + Math.hypot(o.vx, o.vy) * 9); poly(g, [[-l, 0], [0, -r * .22], [l * .4, 0], [0, r * .22]]); }
        else if (kind === 'ice') { g.rotate(o.a); poly(g, [[-r * 1.1, 0], [-r * .1, -r * .5], [r * 1.5, 0], [-r * .1, r * .5]]); g.globalAlpha = f * .9; g.fillStyle = '#fff'; poly(g, [[-r * 1.1, 0], [-r * .1, -r * .5], [r * .2, 0]]); }
        else if (kind === 'ember') { const z = r * (1 - q) * (1 + .3 * Math.sin(o.q + p * 30)); g.rotate(Math.atan2(o.vy, o.vx) + Math.PI / 2); poly(g, [[0, -z * 1.8], [z * .7, 0], [0, z], [-z * .7, 0]]); }
        else if (kind === 'bolt') { g.lineWidth = r * .3; g.beginPath(); g.moveTo(0, 0); for (let i = 1; i < 5; i++) g.lineTo(Math.cos(o.a) * i * r * 1.6 + R(-1, 1) * r, Math.sin(o.a) * i * r * 1.6 + R(-1, 1) * r); g.stroke(); }
        else if (kind === 'drip' || kind === 'drop') { if (kind === 'drip') dark(g); g.rotate(Math.atan2(o.vy, o.vx)); g.beginPath(); g.ellipse(0, 0, r * (1 + Math.hypot(o.vx, o.vy) * 2), r * .55, 0, 0, TAU); g.fill(); }
        else if (kind === 'smoke' || kind === 'wisp') { const z = r * (kind === 'smoke' ? 6 : 4) * (.5 + q), gr = g.createRadialGradient(0, 0, 0, 0, 0, z); if (kind === 'smoke') dark(g); gr.addColorStop(0, rgba(kind === 'smoke' ? c[3] : c[1], .5)); gr.addColorStop(.6, rgba(c[2], .16)); gr.addColorStop(1, rgba(c[2], 0)); g.fillStyle = gr; g.fillRect(-z, -z, z * 2, z * 2); }
        else if (kind === 'rock') { dark(g); g.rotate(o.a); g.fillStyle = c[Math.floor(o.q) % 2 + 2]; poly(g, [[-r, -r * .4], [r * .2, -r], [r, r * .1], [r * .1, r * .9], [-r * .8, r * .5]]); }
        else { dark(g); g.rotate(o.a); g.scale(1, .4 + .6 * Math.abs(Math.sin(o.q + p * 8))); g.beginPath(); g.moveTo(-r * 1.2, 0); g.quadraticCurveTo(0, -r * 1.2, r * 1.2, 0); g.quadraticCurveTo(0, r * 1.2, -r * 1.2, 0); g.fill(); }
        g.restore();
      }
    });
  }
  // 허공에 맺힌 기운의 병기(검·도·창)가 저마다 날아가 꽂힌다
  function spirit(x, y, S, kind, { c, n = 5, from = 1, wait = 0 }) {
    const len = S * (kind === 'spear' ? .5 : .34), w = len * (kind === 'blade' ? .13 : kind === 'spear' ? .05 : .075);
    for (let i = 0; i < n; i++) {
      const k = n > 1 ? i / (n - 1) - .5 : 0, sx = x + k * S * 1.25, sy = y - from * S * (.52 - Math.abs(k) * .5), hit = [x + k * S * .16, y + R(-.05, .05) * S], w0 = wait + Math.abs(i - (n - 1) / 2) * 30;
      act(620, w0, (g, p) => {
        const go = Math.pow(cl((p - .5) / .22), 2), a = Math.atan2(hit[1] - sy, hit[0] - sx), X = sx + (hit[0] - sx) * go - Math.cos(a) * len * .25 * Math.sin(cl(p / .5) * Math.PI), Y = sy + (hit[1] - sy) * go - Math.sin(a) * len * .25 * Math.sin(cl(p / .5) * Math.PI), f = cl(p / .14) * (1 - Math.pow(cl((p - .76) / .24), 2));
        g.translate(X, Y); g.rotate(a); const B = q => kind === 'blade' ? [[-len * .3, -w * .5 * q], [len * .35, -w * 1.1 * q], [len * .62, 0], [len * .3, w * .5 * q], [-len * .3, w * .5 * q]] : [[-len * .3, -w * q], [len * .4, -w * q], [len * .62, 0], [len * .4, w * q], [-len * .3, w * q]];
        dark(g); g.globalAlpha = f * .7; g.fillStyle = c[3]; poly(g, B(1.5)); lit(g); g.globalAlpha = f; g.shadowColor = c[2]; g.shadowBlur = w * 3; g.fillStyle = c[2]; poly(g, B(1.05)); g.shadowBlur = 0; g.fillStyle = c[1]; poly(g, B(.55)); g.fillStyle = c[2]; poly(g, [[-len * .34, -w * 2.4], [-len * .28, -w * 2.4], [-len * .28, w * 2.4], [-len * .34, w * 2.4]]); poly(g, [[-len * .52, -w * .5], [-len * .34, -w * .5], [-len * .34, w * .5], [-len * .52, w * .5]]);
        if (go > 0 && go < 1) { g.globalAlpha = f * .6; g.fillStyle = c[1]; poly(g, [[-len * 1.5, 0], [-len * .3, -w * .8], [-len * .3, w * .8]]); }
      });
      burst(...hit, S * .1, { c, n: 6, wait: w0 + 440, ms: 200 });
    }
  }

  // ---------- 강기의 형상(초절정부터) ----------
  const path = d => new Path2D(d);
  // 기운으로 된 덩어리: 안은 어둡게 비치고 가장자리가 빛난다
  function aura(g, P, c, f, k = 1) { dark(g); g.globalAlpha = f * .5; g.fillStyle = c[3]; g.fill(P); lit(g); g.save(); g.clip(P); const gr = g.createLinearGradient(0, -1, 0, 1); gr.addColorStop(0, rgba(c[1], .75)); gr.addColorStop(.5, rgba(c[2], .5)); gr.addColorStop(1, rgba(c[3], .3)); g.globalAlpha = f; g.fillStyle = gr; g.fillRect(-3, -3, 6, 6); g.shadowColor = c[1]; g.shadowBlur = 26; g.strokeStyle = c[1]; g.lineWidth = .11 * k; g.stroke(P); g.restore(); g.shadowBlur = 0; g.globalAlpha = f; g.strokeStyle = c[0]; g.lineWidth = .022 * k; g.lineJoin = 'round'; g.stroke(P); }
  // 손과 주먹: 마디를 굵기가 변하는 살덩이로 쌓아 한 장으로 구워 두고, 기운처럼 겹쳐 비춘다. 테를 두르지 않는다
  const limb = L => L.map(([x, y, r]) => [x, y, r]);
  const FORM = {
    fist: { back: [limb([[-.05, .1, .52], [-.02, .5, .44], [0, 1, .34], [.02, 1.5, .36]])], parts: [limb([[-.5, -.42, .2], [-.5, -.16, .185], [-.46, .12, .165]]), limb([[-.17, -.5, .215], [-.17, -.2, .195], [-.15, .13, .17]]), limb([[.16, -.47, .205], [.16, -.18, .19], [.16, .12, .165]]), limb([[.46, -.36, .18], [.46, -.12, .165], [.43, .12, .145]]), limb([[-.62, .3, .17], [-.32, .38, .19], [.02, .33, .165], [.2, .26, .13]])], knuckle: [[-.5, -.46], [-.17, -.55], [.16, -.52], [.46, -.4]] },
    palm: { back: [limb([[-.2, .1, .3], [.16, .08, .3], [.16, .42, .28], [-.18, .46, .3], [-.02, .8, .24], [0, 1.3, .22], [0, 1.7, .24]])], parts: [limb([[-.36, -.1, .13], [-.42, -.42, .115], [-.46, -.7, .085]]), limb([[-.1, -.16, .14], [-.12, -.56, .125], [-.13, -.92, .09]]), limb([[.15, -.14, .135], [.19, -.52, .12], [.22, -.84, .085]]), limb([[.36, -.04, .12], [.44, -.32, .1], [.5, -.58, .07]]), limb([[-.34, .44, .19], [-.6, .16, .14], [-.78, -.12, .095]]), limb([[-.28, .42, .2], [-.2, .6, .16]]), limb([[.28, .4, .17], [.24, .62, .15]])], crease: [[[-.4, .1], [-.1, .2], [.12, .56]], [[-.42, .02], [0, .1], [.34, .3]], [[-.2, -.02], [.14, -.02], [.42, .12]]] },
  };
  const baked = new Map();
  function bake(kind, c) {
    const key = kind + c[2]; if (baked.has(key)) return baked.get(key);
    const Z = 640, K = 200, OY = 260, mk = () => { const v = document.createElement('canvas'); v.width = v.height = Z; const g = v.getContext('2d'); return [v, g]; }, F = FORM[kind];
    const blob = (g, L) => { for (let i = 0; i + 1 < L.length; i++) for (let t = 0; t <= 20; t++) { const u = t / 20, a = L[i], b = L[i + 1]; g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, 0, TAU); g.fill(); } }, at = g => { g.translate(Z / 2, OY); g.scale(K, K); };
    const [v, g] = mk();
    for (const L of [...F.back, ...F.parts]) { // 마디마다 제 그늘과 빛을 가진 한 겹
      const [m, h] = mk(); h.save(); at(h); h.fillStyle = '#fff'; blob(h, L); h.restore(); h.globalCompositeOperation = 'source-in'; const gr = h.createLinearGradient(0, OY - K, 0, OY + K * 1.35); gr.addColorStop(0, c[1]); gr.addColorStop(.42, c[2]); gr.addColorStop(.75, rgba(c[3], .9)); gr.addColorStop(1, rgba(c[3], 0)); h.fillStyle = gr; h.fillRect(0, 0, Z, Z);
      h.globalCompositeOperation = 'source-atop'; h.filter = 'blur(9px)'; h.save(); at(h); h.lineCap = 'round'; h.lineJoin = 'round'; h.strokeStyle = rgba(c[3], .85); h.lineWidth = .1; h.beginPath(); L.forEach(([x, y, q], i) => i ? h.lineTo(x + q * .95, y + q * .5) : h.moveTo(x + q * .95, y + q * .5)); h.stroke(); h.strokeStyle = rgba(c[0], .8); h.lineWidth = .075; h.beginPath(); L.forEach(([x, y, q], i) => i ? h.lineTo(x - q * .4, y - q * .35) : h.moveTo(x - q * .4, y - q * .35)); if (L.length < 4 || kind === 'palm') h.stroke(); h.restore(); h.filter = 'none';
      g.shadowColor = rgba(c[3], .95); g.shadowBlur = 12; g.shadowOffsetX = 4; g.shadowOffsetY = 5; g.drawImage(m, 0, 0); g.shadowColor = 'transparent';
    }
    g.save(); at(g); g.globalCompositeOperation = 'source-atop'; g.filter = 'blur(3px)'; g.lineCap = 'round';
    for (const [x, y] of F.knuckle || []) { const q = g.createRadialGradient(x - .04, y - .04, 0, x, y, .17); q.addColorStop(0, rgba(c[0], .95)); q.addColorStop(1, rgba(c[0], 0)); g.fillStyle = q; g.fillRect(x - .2, y - .2, .4, .4); }
    g.strokeStyle = rgba(c[3], .75); g.lineWidth = .03; for (const [a, b, d] of F.crease || []) { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...d); g.stroke(); } g.restore(); g.filter = 'none';
    baked.set(key, v); return v;
  }
  function sprite(kind, x, y, s, { c, wait, ms, rot = 0, al = 1, flip = 1, thrust = 0 }) {
    const V = bake(kind, c), sz = s * 640 / 200, put = (g, a) => { g.globalAlpha = a; g.drawImage(V, -sz / 2, -sz * 260 / 640, sz, sz); };
    act(ms, wait, (g, p) => {
      const q = thrust ? Math.pow(cl(p / .3), 2.4) : out3(cl(p / .32)), f = al * cl(p / .08) * (1 - Math.pow(cl((p - .48) / .52), 1.4)); g.translate(x, y + thrust * s * 1.1 * (1 - q)); g.rotate(rot);
      for (let i = 3; i > 0; i--) { const z = thrust ? (.3 + .7 * q) * (1 - i * .1 * (1 - p)) : (.6 + .4 * q) * (1 + i * .11 * p); g.save(); g.scale(z * flip, z); lit(g); put(g, f * .16); g.restore(); } // 잔상
      const z = thrust ? .3 + .7 * q + .1 * cl((p - .3) * 3) : .6 + .4 * q; g.scale(z * flip, z); dark(g); put(g, f * .85); lit(g); g.shadowColor = c[2]; g.shadowBlur = s * .3; put(g, f * .5); g.shadowBlur = 0;
    });
  }
  const fist = (x, y, s, { c, wait = 0, ms = 620 }) => sprite('fist', x, y, s * .95, { c, wait, ms, thrust: 1 });
  const palm = (x, y, s, { c, wait = 0, ms = 640, rot = 0, al = 1, flip = 1 }) => sprite('palm', x, y, s * .95, { c, wait, ms, rot, al, flip });
  // 매화: 한 송이가 크게 피고 꽃잎이 흩어진다
  const PET = path('M0 0C-.5 -.22 -.52 -.86 -.12 -.98L0 -.86L.12 -.98C.52 -.86 .5 -.22 0 0Z');
  function bloom(x, y, s, { c, wait = 0, ms = 760, al = 1 }) { act(ms, wait, (g, p) => { const q = out3(cl(p / .4)), f = al * cl(p / .1) * (1 - Math.pow(cl((p - .55) / .45), 1.5)); g.translate(x, y); g.rotate(-.5 + .5 * q); g.scale(s * (.2 + .8 * q), s * (.2 + .8 * q)); for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); aura(g, PET, c, f, .8); g.restore(); } lit(g); g.globalAlpha = f; g.strokeStyle = '#ffe9a0'; g.lineWidth = .025; for (let i = 0; i < 15; i++) { const a = i * TAU / 15, l = .2 + .12 * (i % 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.stroke(); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(Math.cos(a) * l, Math.sin(a) * l, .028, 0, TAU); g.fill(); } }); }
  // 용: 몸이 휘감아 돌아 베는 길을 따라 지나간다. 머리는 몸 끝의 빛 덩어리다
  const DHEAD = path('M-.5 -.26C-.2 -.44 .06 -.4 .22 -.24C.44 -.26 .66 -.36 .92 -.26C1.06 -.18 1.02 -.06 .9 -.04L.62 0L.92 .1C.86 .22 .6 .24 .34 .2C.06 .3 -.26 .34 -.5 .26Z'), DHORN = [path('M-.12 -.34C-.4 -.66 -.8 -.8 -1.3 -.78C-.9 -.66 -.6 -.46 -.42 -.26Z'), path('M-.16 .28C-.5 .5 -.8 .56 -1.2 .5C-.9 .42 -.6 .3 -.44 .18Z')];
  function dragon(x, y, S, f0, { c, wait = 0, ms = 980 }) {
    const at = u => { const a = -2.5 + u * 6.4, r = S * (.66 - .42 * u); return [x - f0 * Math.cos(a) * r * 1.25, y + Math.sin(a) * r * .72 - S * .1 * (1 - u)]; }, N = 70;
    act(ms, wait, (g, p) => {
      const head = out3(cl(p / .5)), tail = Math.max(0, head - .62) + .62 * Math.pow(cl((p - .5) / .5), 1.4), f = 1 - Math.pow(cl((p - .62) / .38), 1.5); if (head - tail < .03) return; const P = Array.from({ length: N + 1 }, (_, i) => at(tail + (head - tail) * i / N)), nm = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
      const W = i => S * .062 * Math.pow(Math.sin(Math.PI * Math.pow(i / N, .55) * .86 + .1), .8) * (1 + .1 * Math.sin(i * .5 - p * 16)), body = (k, o = 0) => P.map((q, i) => [q[0] + nm[i][0] * (W(i) * k + o), q[1] + nm[i][1] * (W(i) * k + o)]).concat(P.map((q, i) => [q[0] - nm[i][0] * (W(i) * k - o), q[1] - nm[i][1] * (W(i) * k - o)]).reverse());
      dark(g); g.globalAlpha = f * .6; g.fillStyle = c[3]; poly(g, body(1.5)); lit(g); g.globalAlpha = f * .8; g.shadowColor = c[2]; g.shadowBlur = S * .06; g.fillStyle = c[2]; poly(g, body(1)); g.shadowBlur = 0; g.globalAlpha = f; g.fillStyle = c[1]; poly(g, body(.3, -S * .012));
      for (let i = 4; i < N - 3; i += 2) { const [X, Y] = P[i], [a, b] = nm[i], w = W(i), t = [b, -a]; g.globalAlpha = f * .9; g.fillStyle = c[1]; poly(g, [[X + a * w, Y + b * w], [X + a * w * 2.1 - t[0] * w * 1.1, Y + b * w * 2.1 - t[1] * w * 1.1], [X + a * w + t[0] * w * .8, Y + b * w + t[1] * w * .8]]); g.globalAlpha = f * .5; g.strokeStyle = c[0]; g.lineWidth = Math.max(1, w * .1); g.beginPath(); g.arc(X, Y, w * .8, Math.atan2(b, a) - 1.1, Math.atan2(b, a) + 1.1); g.stroke(); }
      const [hx, hy] = P[N], [qx, qy] = P[N - 3], a = Math.atan2(hy - qy, hx - qx), k = S * .2; g.translate(hx, hy); g.rotate(a); g.scale(k, k * (Math.cos(a) < 0 ? -1 : 1)); for (const h of DHORN) aura(g, h, c, f, .8); aura(g, DHEAD, c, f, 1); dark(g); g.globalAlpha = f; g.fillStyle = '#fff'; g.shadowColor = c[1]; g.shadowBlur = 20; poly(g, [[.1, -.18], [.34, -.12], [.12, -.08]]); g.shadowBlur = 0;
    });
  }
  // 날개: 학은 희고 가지런하게, 봉황은 불꼬리로, 매는 짧고 날카롭게
  function wings(x, y, S, { c, wait = 0, n = 7, spread = .17, len = .8, edge = '', up = 1 }) { for (const q of [-1, 1]) for (let i = 0; i < n; i++) { const a = -Math.PI / 2 * up + q * (.3 + i * spread), l = S * len * (1 - Math.abs(i - 2) * .07); cut(x + Math.cos(a) * l * .52, y + Math.sin(a) * l * .52, a, l, S * .055, { c, bow: .22 * q, wait: wait + i * 14, ms: 640, edge, core: .7 }); } }

  // ---------- 짐승의 결로 베기 ----------
  const SLASH = {
    // 늑대: 낮게 세 줄로 할퀴고, 위아래 송곳니가 맞물리듯 닫힌다
    wolf(o) { const { x, y, S, f, k, c, edge } = o; for (let i = 0; i < 3; i++) cut(x - f * S * .04, y + (i - 1) * S * .12 * k + S * .05, f > 0 ? -.42 : Math.PI + .42, S * (1 - .12 * Math.abs(i - 1)) * k, S * .085 * k, { c, bow: .34 * f, wait: i * 34, ms: 380, edge }); for (const q of [-1, 1]) { cut(x, y + q * S * .1 * k, f > 0 ? 0 : Math.PI, S * .92 * k, S * .14 * k, { c, bow: -q * .62 * f, wait: 230, ms: 420, edge }); for (const j of [-.24, -.1, .1, .24]) lance(x + j * S * k, y + q * S * .3 * k, x + j * S * .8 * k, y - q * S * .02, S * (Math.abs(j) > .2 ? .032 : .02) * k, { c, wait: 250, ms: 330 }); } o.hit = 330; },
    // 호랑이: 위에서 덮쳐 굵은 발톱 셋을 내리긋는다
    tiger(o) { const { x, y, S, f, k, c, edge } = o; for (let i = 0; i < 3; i++) cut(x + (i - 1) * S * .15 * k, y, Math.PI / 2 + .32 * f, S * (1.15 - .14 * Math.abs(i - 1)) * k, S * .135 * k, { c, bow: -.36 * f, wait: i * 42, ms: 460, edge }); ring(x, y + S * .3, S * .5 * k, { c, sq: .28, wait: 170 }); o.hit = 150; },
    bear(o) { const { x, y, S, f, k, c, edge } = o; for (let i = 0; i < 4; i++) cut(x, y + (i - 1.5) * S * .1 * k, (f > 0 ? 0 : Math.PI) + .22 * f, S * 1.1 * k, S * .12 * k, { c, bow: .3 * f, wait: i * 20, ms: 440, edge }); ring(x, y, S * .5 * k, { c, wait: 130 }); o.hit = 130; },
    // 용: 굽어 들어 한 번, 비킨 쪽으로 다시 한 번
    dragon(o) { const { x, y, S, f, k, c, edge } = o; cut(x, y + S * .04, f > 0 ? .5 : Math.PI - .5, S * 1.3 * k, S * .15 * k, { c, bow: .62 * f, ms: 470, edge }); cut(x + f * S * .05, y - S * .02, f > 0 ? Math.PI - .75 : .75, S * 1.1 * k, S * .12 * k, { c, bow: .7 * f, wait: 170, ms: 470, edge }); o.hit = 230; },
    // 구렁이·뱀: 휘감고 조이다 두 점을 문다
    snake(o) { const { x, y, S, f, k, c, edge } = o; for (let i = 0; i < 3; i++) cut(x, y + (i - 1) * S * .13 * k, i % 2 ? .12 : Math.PI - .12, S * (.95 - i * .12) * k, S * .07 * k, { c, bow: (i % 2 ? -1 : 1) * .85, wait: i * 85, ms: 480, edge }); for (const q of [-1, 1]) lance(x + q * S * .05 - f * S * .2, y - S * .3 * k, x + q * S * .05, y + S * .03, S * .022 * k, { c, wait: 290 }); o.hit = 330; },
    // 학: 비껴 서며 가볍게 긋고 부리처럼 한 점을 찌른다
    crane(o) { const { x, y, S, f, k, c, edge } = o; cut(x - f * S * .08, y - S * .06, f > 0 ? -.95 : Math.PI + .95, S * 1.15 * k, S * .075 * k, { c, bow: .5 * f, ms: 460, edge }); lance(x - f * S * .75 * k, y - S * .12, x + f * S * .22, y + S * .02, S * .024 * k, { c, wait: 190, rings: 2 }); o.hit = 250; },
    // 매: 높은 데서 곧장 떨어져 움킨다
    eagle(o) { const { x, y, S, f, k, c, edge } = o; lance(x - f * S * .25, y - S * .95 * k, x, y, S * .05 * k, { c, ms: 320 }); for (let i = 0; i < 4; i++) cut(x + (i - 1.5) * S * .08 * k, y + S * .05, Math.PI / 2 + (i - 1.5) * .16, S * .55 * k, S * .05 * k, { c, bow: (i < 2 ? -1 : 1) * .45, wait: 140 + i * 12, ms: 380, edge }); o.hit = 150; },
    // 봉황: 물러서며 깃을 펼치듯 부채꼴로 벤다
    phoenix(o) { const { x, y, S, f, k, c, edge } = o; for (let i = 0; i < 6; i++) { const a = (f > 0 ? Math.PI : 0) + (i - 2.5) * .27 * f; cut(x + Math.cos(a) * S * .26 * k, y + Math.sin(a) * S * .26 * k, a, S * .72 * k, S * .075 * k, { c, bow: (i - 2.5) * .12, wait: i * 34, ms: 560, edge }); } o.hit = 170; },
  };
  // 초식 이름의 꼴로 베기
  function slash(o) {
    const { x, y, S, f, k, c, edge, shape } = o, base = f > 0 ? 0 : Math.PI, e = { c, edge }, w = S * (o.w === 'blade' ? .17 : .115) * k; o.hit = 110;
    if (shape === 'pierce') { lance(x - f * S * .95 * k, y + S * .06, x + f * S * .45 * k, y - S * .02, w * .42, { ...e, rings: 3 }); o.hit = 90; }
    else if (shape === 'fall') cut(x, y, Math.PI / 2 + .12 * f, S * 1.35 * k, w * 1.1, { ...e, bow: -.42 * f });
    else if (shape === 'sweep') cut(x, y, base, S * 1.6 * k, w, { ...e, bow: .5 * f, ms: 470 });
    else if (shape === 'crush') { cut(x, y, f > 0 ? .95 : Math.PI - .95, S * 1.45 * k, w * 1.45, { ...e, bow: .36 * f, ms: 480 }); ring(x, y + S * .38, S * .55 * k, { c, sq: .26, wait: 130 }); bits(x, y + S * .38, -Math.PI / 2, 14, S, { c: pal('earth'), spread: 1.2, wait: 130 }); }
    else if (shape === 'multi') { cut(x - S * .1, y, base - .8, S * 1.1 * k, w * .8, { c: pal('shade'), bow: .4, al: .4, core: .1, ms: 330 }); cut(x + S * .1, y, base + .75, S * 1.1 * k, w * .8, { c: pal('shade'), bow: -.4, al: .4, core: .1, wait: 90, ms: 330 }); cut(x, y, base - .2, S * 1.4 * k, w, { ...e, bow: .45 * f, wait: 210 }); o.hit = 300; } // 앞의 둘은 거짓이고 마지막이 칼이다
    else if (shape === 'net') { for (let i = 0; i < 4; i++) cut(x + (i % 2 ? .1 : -.1) * S * k, y + (i < 2 ? -.08 : .08) * S * k, i % 2 ? .78 : 2.36, S * 1.15 * k, w * .55, { ...e, bow: .16, wait: i * 58, ms: 400 }); o.hit = 230; }
    else if (shape === 'twist') { for (let i = 0; i < 3; i++) cut(x, y, i * 2.1, S * (.95 - i * .15) * k, w * .7, { ...e, bow: 1.1, wait: i * 62, ms: 400 }); o.hit = 190; }
    else if (shape === 'flow') { cut(x - f * S * .22, y, base - .35 * f, S * .95 * k, w * .8, { ...e, bow: .6 * f, ms: 520 }); cut(x + f * S * .22, y, base + .35 * f, S * .95 * k, w * .8, { ...e, bow: -.6 * f, wait: 130, ms: 520 }); o.hit = 200; }
    else if (shape === 'wave') { for (let i = 0; i < 3; i++) cut(x - f * S * (.3 - i * .24), y, Math.PI / 2, S * (.7 + i * .18) * k, w * .6, { ...e, bow: .55 * f, wait: i * 70, ms: 400 }); o.hit = 180; }
    else { cut(x, y, f > 0 ? .7 : Math.PI - .7, S * 1.2 * k, w * .8, { ...e, bow: .42 * f, ms: 340 }); cut(x, y, f > 0 ? -.6 : Math.PI + .6, S * 1.2 * k, w * .8, { ...e, bow: -.42 * f, wait: 85, ms: 340 }); o.hit = 130; }
  }
  // 베지 않는 갈래. 저마다 닿는 꼴이 다르다
  const HIT = {
    // 권: 정면에서 눌러 터진다
    fist(o) { const { x, y, S, k, c, shape, d } = o, n = shape === 'multi' ? 4 : shape === 'crush' ? 1 : 2; for (let i = 0; i < n; i++) { const X = x + (n > 1 ? (i % 2 ? .09 : -.09) * S : 0), Y = y + (n > 2 ? (i - 1.5) * .09 * S : 0), t = i * 105, last = i === n - 1, s = S * (last ? .42 : .26) * k * (shape === 'crush' ? 1.25 : 1); burst(X, Y, s, { c, n: 10, wait: t }); ring(X, Y, s * 1.35, { c, wait: t, w: .18 }); if (last) { ring(X, Y, s * 2, { c, wait: t + 60, w: .08 }); for (let j = 0; j < 12; j++) { const a = j * TAU / 12 + R(-.1, .1); lance(X + Math.cos(a) * s * .8, Y + Math.sin(a) * s * .8, X + Math.cos(a) * s * R(1.5, 2.3), Y + Math.sin(a) * s * R(1.5, 2.3), S * .009, { c, wait: t + 20, ms: 260 }); } } } o.hit = (n - 1) * 105; },
    // 장: 눌린 바람이 등 뒤로 빠져나간다
    palm(o) { const { x, y, S, k, c, d, f } = o; for (let i = 0; i < 4; i++) ring(x + Math.cos(d) * S * .13 * i, y + Math.sin(d) * S * .13 * i, S * (.26 + i * .1) * k, { c, sq: 1, rot: d, wait: i * 52, w: .2, ms: 440 }); burst(x, y, S * .3 * k, { c, n: 12 }); for (let i = 0; i < 6; i++) cut(x + Math.cos(d) * S * .34, y + (i - 2.5) * S * .08, d + (i - 2.5) * .12, S * R(.5, .85) * k, S * .03, { c, bow: (i - 2.5) * .1, wait: 60 + i * 12, ms: 400, core: .5 }); if (o.r >= 4 && !o.big) palm(x, y, S * .26 * k, { c, wait: 0, ms: 420, al: .7, rot: .1 * f, flip: f }); o.hit = 30; },
    // 지: 가는 빛 하나가 뚫고 지나간다
    finger(o) { const { x, y, S, k, c, f, shape } = o, n = shape === 'multi' || shape === 'net' ? 5 : 1; for (let i = 0; i < n; i++) { const X = x + (n > 1 ? R(-.14, .14) * S : 0), Y = y + (n > 1 ? R(-.2, .2) * S : 0), t = i * 62; lance(X - f * S * .9, Y + S * .34, X + f * S * .3, Y - S * .1, S * .016 * k, { c, wait: t, ms: 260 }); burst(X, Y, S * .16 * k, { c, n: 4, rot: .785, wait: t + 50, ms: 260 }); ring(X, Y, S * .12 * k, { c, wait: t + 60, ms: 300 }); } o.hit = 60; },
    // 조: 다섯 손톱이 할퀴고 움켜쥔다
    claw(o) { const { x, y, S, f, k, c, edge } = o; for (let i = 0; i < 5; i++) cut(x + (i - 2) * S * .075 * k, y + Math.abs(i - 2) * S * .02, Math.PI / 2 + .5 * f + (i - 2) * .07, S * (.95 - Math.abs(i - 2) * .1) * k, S * .05 * k, { c, bow: -.5 * f, wait: i * 16, ms: 380, edge }); o.hit = 110; },
    // 각: 몸을 돌린 다리가 크게 휘감아 지나간다
    kick(o) { const { x, y, S, f, k, c, shape } = o; cut(x - f * S * .08, y + S * .03, f > 0 ? -.18 : Math.PI + .18, S * 1.5 * k, S * .21 * k, { c, bow: .75 * f, core: .35, ms: 430 }); if (shape === 'multi' || shape === 'swift') cut(x, y - S * .1, f > 0 ? Math.PI + .3 : -.3, S * 1.2 * k, S * .16 * k, { c, bow: .7 * f, core: .35, wait: 150, ms: 400 }); burst(x, y, S * .32 * k, { c, n: 8, wait: 110 }); ring(x, y, S * .42 * k, { c, wait: 110, w: .2 }); o.hit = 110; },
    // 창: 회오리를 두르고 곧게 꿰뚫는다
    spear(o) { const { x, y, S, f, k, c, shape, edge } = o; if (shape === 'sweep' || shape === 'twist') { cut(x, y, f > 0 ? 0 : Math.PI, S * 2 * k, S * .1 * k, { c, bow: .55 * f, edge, ms: 470 }); lance(x - f * S * .8, y + S * .1, x + f * S * .5, y - S * .04, S * .035 * k, { c, wait: 190, rings: 2 }); o.hit = 260; return; } const n = shape === 'multi' ? 4 : 1; for (let i = 0; i < n; i++) { const dy = n > 1 ? (i - 1.5) * .11 * S : 0; lance(x - f * S * 1.25 * k, y + S * .3 + dy, x + f * S * .7 * k, y - S * .16 + dy, S * .06 * k * (n > 1 ? .6 : 1), { c, rings: n > 1 ? 1 : 4, wait: i * 80, ms: 400 }); } for (let i = 0; i < 3; i++) cut(x - f * S * (.45 - i * .28), y + S * (.1 - i * .07), Math.PI / 2 - .2 * f, S * (.42 + i * .1) * k, S * .035, { c, bow: 1 * f, wait: 40 + i * 40, ms: 340, core: .4 }); o.hit = 90 + (n - 1) * 80; },
    // 봉·곤: 날이 없다. 굵고 둔한 획과 묵직한 울림
    staff(o) { const { x, y, S, f, k, c, shape } = o, a = shape === 'fall' || shape === 'crush' ? Math.PI / 2 + .3 * f : shape === 'pierce' ? null : f > 0 ? .1 : Math.PI - .1; if (a == null) lance(x - f * S * k, y + S * .12, x + f * S * .2, y, S * .075 * k, { c, rings: 2 }); else cut(x, y, a, S * 1.5 * k, S * .2 * k, { c, bow: .4 * f, core: .25, ms: 430 }); burst(x, y, S * .36 * k, { c, n: 8, wait: 100 }); ring(x, y, S * .55 * k, { c, wait: 100, w: .24 }); ring(x, y, S * .8 * k, { c, wait: 170, w: .07 }); o.hit = 100; },
    // 편: 굽이쳐 날아온 끝이 한 점에서 터진다
    whip(o) { const { x, y, S, f, k, c, edge } = o; cut(x - f * S * .5 * k, y + S * .1, f > 0 ? -.5 : Math.PI + .5, S * .75 * k, S * .055 * k, { c, bow: .8 * f, ms: 330, edge }); cut(x - f * S * .08 * k, y - S * .06, f > 0 ? .45 : Math.PI - .45, S * .7 * k, S * .05 * k, { c, bow: -.8 * f, wait: 80, ms: 330, edge }); burst(x, y, S * .24 * k, { c, n: 6, wait: 190, long: .1 }); ring(x, y, S * .22 * k, { c, wait: 190, ms: 260 }); o.hit = 190; },
    // 암기: 저마다 다른 데서 날아와 박힌다
    dart(o) { const { x, y, S, f, k, c, shape } = o, n = shape === 'multi' || shape === 'net' ? 18 : shape === 'pierce' ? 1 : 5; for (let i = 0; i < n; i++) { const X = x + (n > 1 ? R(-.2, .2) * S : 0), Y = y + (n > 1 ? R(-.3, .3) * S : 0), a = (f > 0 ? 0 : Math.PI) + R(-.5, .5) * (n > 5 ? 1 : .4), t = i * (n > 5 ? 22 : 70), l = S * R(.7, 1); lance(X - Math.cos(a) * l, Y - Math.sin(a) * l, X, Y, S * .013, { c, wait: t, ms: 230 }); burst(X, Y, S * .07, { c, n: 4, wait: t + 60, ms: 180 }); } o.hit = 60; },
    // 독공: 터지지 않고 번진다. 방울이 맺히고 흘러내린다
    poison(o) { const { x, y, S, k } = o, c = o.mat ? o.c : pal('venom'); act(1300, 0, (g, p) => { for (let i = 0; i < 11; i++) { const a = i * 2.4, r = S * .3 * k * out3(p) * (.35 + (i % 4) * .22), X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * .8 - S * .06 * p, z = S * (.13 + .03 * (i % 3)) * (.4 + out3(p)) * k, gr = g.createRadialGradient(X, Y, 0, X, Y, z); dark(g); gr.addColorStop(0, rgba(c[2], .5 * (1 - p))); gr.addColorStop(.6, rgba(c[3], .42 * (1 - p))); gr.addColorStop(1, rgba(c[3], 0)); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(X - z, Y - z, z * 2, z * 2); } }); const B = Array.from({ length: 16 }, () => [R(-.26, .26), R(-.2, .3), R(.012, .04), R(0, .5)]); act(1200, 40, (g, p) => { lit(g); for (const [a, b, r, t] of B) { const q = cl((p - t) / .5); if (q <= 0 || q >= 1) continue; const X = x + a * S * k, Y = y + b * S * k - q * S * .16, z = r * S * (.4 + q) * k; g.globalAlpha = q > .85 ? .3 : .8; g.strokeStyle = c[1]; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, z, 0, TAU); g.stroke(); g.fillStyle = rgba(c[2], .35); g.fill(); g.fillStyle = c[0]; g.beginPath(); g.arc(X - z * .35, Y - z * .35, z * .18, 0, TAU); g.fill(); } }); bits(x, y, Math.PI / 2, 14, S, { c, spread: 1.4, kind: 'drip', v: .6 }); o.hit = 0; },
    // 음공: 소리의 골이 겹겹이 밀려온다
    sound(o) { const { x, y, S, k, c } = o; for (let i = 0; i < 6; i++) ring(x, y, S * (.3 + i * .16) * k, { c, sq: .82, wait: i * 75, w: .07, ms: 520, al: .9 }); burst(x, y, S * .16, { c, n: 4, ms: 420 }); o.hit = 60; },
  };
  const FAM = [[/독공/, 'poison'], [/음/, 'sound'], [/암기|침|표|궁|활|비도|비수/, 'dart'], [/지법|^지$/, 'finger'], [/조|금나|^수$/, 'claw'], [/각|퇴/, 'kick'], [/장/, 'palm'], [/권|맨손/, 'fist'], [/편/, 'whip'], [/창|극/, 'spear'], [/곤|봉|추|철퇴/, 'staff']];
  const famOf = o => (FAM.find(([r]) => r.test(o.wk || '')) || [])[1] || { far: 'dart', palm: 'palm', fist: 'fist', staff: 'staff', spear: 'spear' }[o.w] || 'edge';
  // 무공 이름이 부르는 형상. 강기를 쓰는 경지에만
  function figure(o) {
    const { x, y, S, f, k, c } = o, n = o.art || '';
    if (/백보신권|신권/.test(n)) { fist(x, y, S * .4 * k, { c: o.mat ? c : pal('gold') }); o.hit = 180; return 'fist'; }
    if (/천수|여래|대수인|불장|관음/.test(n)) { const g = /여래|불장|관음|천수/.test(n) ? pal('gold') : o.mat ? c : pal('gold'), many = /천수/.test(n); if (many) for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .36; palm(x + Math.cos(a) * S * .52 * k, y + Math.sin(a) * S * .42 * k, S * .15 * k, { c: g, wait: i * 32, ms: 700, rot: (i - 4) * .3, al: .8, flip: i % 2 ? 1 : -1 }); } palm(x, y, S * .4 * k, { c: g, wait: many ? 260 : 0, ms: 640, flip: f }); o.big = 1; o.hit = many ? 340 : 110; return 'palm'; }
    if (o.mat === 'plum') { bloom(x, y, S * .4 * k, { c, wait: 60 }); for (let i = 0; i < 4; i++) bloom(x + Math.cos(i * 1.7 + .6) * S * .5, y + Math.sin(i * 1.7 + .6) * S * .36, S * .13 * k, { c, wait: 150 + i * 60, ms: 640, al: .85 }); return ''; }
    if (o.beast === 'dragon') { dragon(x, y, S * k, f, { c }); return ''; }
    if (o.beast === 'phoenix') { wings(x, y, S * k, { c: o.mat ? c : pal('fire'), edge: 'flame', len: .95, n: 8 }); return ''; }
    if (o.beast === 'crane') { wings(x, y, S * k, { c: o.mat ? c : pal('white'), len: .75 }); return ''; }
    if (o.beast === 'eagle') { wings(x, y - S * .12, S * k, { c, len: .62, n: 5, spread: .13 }); return ''; }
    return '';
  }
  const EDGE = { fire: 'flame', sun: 'flame', demon: 'flame', blood: 'flame', shade: 'flame', frost: 'ice', moon: 'ice' };
  // o: STRIKE.read()의 값 + { x, y, S, dir, spar }
  function paint(o) {
    const r = o.realm == null ? 3 : o.realm, miss = o.spar && !o.power, fam = famOf(o), k = (r >= 7 ? 1.2 : r >= 5 ? 1.08 : r >= 4 ? .92 : .72) * (.88 + .3 * o.power), mat = r >= 2 || o.own ? o.mat : '', d = o.dir || 0;
    const q = { ...o, x: o.x, y: Math.max(o.y, o.S * .2), S: o.S, r, k, d, fam, mat, c: pal(mat), f: Math.cos(d) < 0 ? -1 : 1, edge: EDGE[mat] || '', hit: 90 };
    if (miss) { if (fam === 'edge' || fam === 'kick') cut(q.x, q.y, d - .4 * q.f, q.S * .9, q.S * .045, { c: q.c, al: .45, core: .4, bow: .4 * q.f, ms: 300 }); else lance(q.x - q.f * q.S * .7, q.y + q.S * .2, q.x + q.f * q.S * .3, q.y - q.S * .05, q.S * .018, { c: q.c, al: .45 }); return q; }
    if (r >= 5) figure(q);
    if (fam === 'edge') (SLASH[o.beast] || slash)(q); else { HIT[fam](q); if (o.beast && SLASH[o.beast] && r >= 4 && !q.big && fam !== 'dart' && fam !== 'poison' && fam !== 'sound') SLASH[o.beast]({ ...q, k: k * .72 }); }
    if (r >= 5 && fam === 'edge' && !o.beast && mat !== 'plum' && o.power > .35) spirit(q.x, q.y, q.S, o.w === 'blade' ? 'blade' : 'sword', { c: q.c, n: o.own || r >= 6 ? 7 : 5, wait: 90 }); // 강기로 맺힌 병기가 뒤따라 꽂힌다
    const n = Math.round((8 + 16 * o.power) * (r >= 5 ? 1.5 : 1));
    if (!['poison', 'fist', 'palm', 'staff', 'kick', 'sound'].includes(fam)) burst(q.x, q.y, q.S * (.2 + .14 * o.power) * k, { c: q.c, n: 6, wait: q.hit });
    bits(q.x, q.y, d, n, q.S, { c: q.c, wait: q.hit });
    if (mat === 'bolt') zap(q.x, q.y, q.S * k, q.c, q.hit); if (mat === 'frost' && r >= 3) crystal(q.x, q.y, q.S * k, q.c, q.hit);
    if (!o.spar && o.power > .1 && ['edge', 'claw', 'spear', 'dart', 'whip', 'finger'].includes(fam)) bits(q.x, q.y, d, Math.round(5 + 14 * o.power), q.S, { c: pal('blood'), kind: 'drip', wait: q.hit, spread: .7 });
    return q;
  }
  function zap(x, y, S, c, wait) { for (let j = 0; j < 4; j++) { const a = R(0, TAU), L = Array.from({ length: 9 }, () => R(-1, 1)); act(260, wait + j * 55, (g, p) => { lit(g); g.globalAlpha = 1 - p; g.lineJoin = 'miter'; for (const [w, col] of [[S * .03, c[2]], [S * .01, c[0]]]) { g.strokeStyle = col; g.lineWidth = w * (1 - p); g.beginPath(); L.forEach((v, i) => { const u = i / 8 * S * .62; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * u - Math.sin(a) * v * S * .05, y + Math.sin(a) * u + Math.cos(a) * v * S * .05); }); g.stroke(); } }); } }
  // 얼음: 맞은 자리에서 결정이 돋아났다 깨진다
  function crystal(x, y, S, c, wait) { const L = Array.from({ length: 9 }, (_, i) => ({ a: -Math.PI / 2 + (i - 4) * .33 + R(-.08, .08), l: R(.2, .42) * (1 - Math.abs(i - 4) * .09), w: R(.03, .05) })); act(720, wait, (g, p) => { const q = out3(cl(p / .22)), f = 1 - Math.pow(cl((p - .6) / .4), 1.5); g.translate(x, y + S * .16); for (const h of L) { g.save(); g.rotate(h.a); const l = S * h.l * q, w = S * h.w; dark(g); g.globalAlpha = f * .85; g.fillStyle = c[2]; poly(g, [[0, -w * .6], [l * .7, -w], [l, 0], [l * .7, w], [0, w * .6]]); lit(g); g.fillStyle = c[1]; g.globalAlpha = f * .8; poly(g, [[0, -w * .6], [l * .7, -w], [l, 0], [0, 0]]); g.fillStyle = '#fff'; g.globalAlpha = f; poly(g, [[l * .3, -w * .5], [l * .7, -w], [l, 0], [l * .66, -w * .3]]); g.restore(); } }); }
  // 받아 낸 자리. 쇠끼리는 불꽃이 튀고 맨손은 바람이 터진다
  function guard(o) { const { x, y, S } = o, d = (o.dir || 0) + Math.PI, c = pal(o.bare ? 'cloud' : ''); if (o.how === 'parry') { cut(x, y, d + 1.2, S * .7, S * .045, { c, bow: .9, ms: 340 }); bits(x, y, d + 1.3, 12, S, { c, spread: .4 }); burst(x, y, S * .12, { c, n: 4, ms: 220 }); return; } burst(x, y, S * .27, { c, n: 8, long: d + Math.PI / 2 }); ring(x, y, S * .3, { c, ms: 300, w: .1 }); bits(x, y, d, 26, S, { c, spread: 1.4, v: 1.3 }); }
  // 기를 밖으로 내는 수
  function emit(id, o) {
    const { x, y, S } = o, [a, b] = o.from, d = Math.atan2(y - b, x - a), c = pal(o.mat || o.way), at = u => [a + (x - a) * u, b + (y - b) * u];
    if (id === 'qiblade') for (let i = 0; i < 3; i++) cut(...at(.4 + i * .3), d + Math.PI / 2, S * (.45 + i * .16), S * (.06 + i * .02), { c, bow: -.55, wait: i * 62, ms: 300 });
    else if (id === 'silk') for (let i = 0; i < 9; i++) lance(a + R(-.3, .3) * S, b + R(-.15, .15) * S, x + R(-.1, .1) * S, y + R(-.14, .14) * S, S * .008, { c, wait: i * 24, ms: 420 });
    else if (id === 'gang') { lance(a, b, x + Math.cos(d) * S * .4, y + Math.sin(d) * S * .4, S * .12, { c, ms: 520, rings: 4 }); burst(x, y, S * .4, { c, n: 10, wait: 120 }); ring(x, y, S * .6, { c, wait: 130 }); }
    else if (id === 'shot') for (let i = 0; i < 3; i++) { const [X, Y] = [x + (i - 1) * S * .12, y + R(-.06, .06) * S]; act(300, i * 85, (g, p) => { const u = p * p, px = a + (X - a) * u, py = b + (Y - b) * u, r = S * .08, gr = g.createRadialGradient(px, py, 0, px, py, r); lit(g); gr.addColorStop(0, c[0]); gr.addColorStop(.4, rgba(c[1], .9)); gr.addColorStop(1, rgba(c[2], 0)); g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2); }); burst(X, Y, S * .2, { c, wait: i * 85 + 270 }); }
    else if (id === 'ring') for (let i = 0; i < 4; i++) ring(x, y, S * (.26 + i * .13), { c, sq: .42, wait: i * 80, ms: 620, w: .12 });
    else if (id === 'fly') { spirit(x, y, S * 1.1, 'sword', { c, n: 1 }); cut(x, y, .7, S * 1.2, S * .06, { c, wait: 470, ms: 380 }); }
    else return false;
    return true;
  }
  return { paint, guard, emit, cut, lance, burst, ring, bits, bloom, fist, palm, dragon, spirit, pal, famOf };
})();
