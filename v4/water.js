// 움직이는 물빛. 물 그림은 한 번 구워 두고, 그 위에 옅은 빛줄기만 얹는다. 굴절이나 반사를 셈하지 않아 가볍다(2026-12-29 사용자: 「물 깊이나 쉐이더는 어렵겠지? 무거워서」)
(G => { 'use strict'; const V4 = G.V4 = G.V4 || {}, WET = /^(물|못|해자)$/, W = 32, H = 16;
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  // 물 칸 가운데 뭍에 닿지 않고, 앞에 선 집이나 나무나 배에 가리지 않는 칸만 고른다
  const cells = w => { if (w.lit9) return w.lit9; const g = w.g, n = w.n, hid = new Uint8Array(n * n), at = (i, j) => g[i] && g[i][j], wet = (i, j) => { const c = at(i, j); return !c || WET.test(c.t); }, l = [];
    for (const z of w.list) { if (z.c) continue; const b = z.b, up = Math.ceil(b[5] / (H * 2)) + 1; for (let x = Math.floor(b[0]) - 1; x <= b[2] + .5; x++) for (let y = Math.floor(b[1]) - 1; y <= b[3] + .5; y++) for (let k = 0; k <= up; k++) { const i = x - k, j = y - k; if (i >= 0 && j >= 0 && i < n && j < n) hid[i * n + j] = 1; } }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = g[i][j]; if (!WET.test(c.t) || hid[i * n + j]) continue; let ok = true; for (let a = -1; a <= 1 && ok; a++) for (let b = -1; b <= 1 && ok; b++) if (!wet(i + a, j + b)) ok = false; for (let k = 1; k < 7 && ok; k++) { const q = at(i + k, j + k); if (q && (q.h - c.h) * 18 > k * 32 - 24) ok = false; } if (ok) l.push([i, j, (c.h || 0) * 18, hash(i, j)]); }
    return w.lit9 = l; };
  V4.water = { cells, seen: false, draw(c, w, v, t, open) { const l = cells(w); this.seen = false; if (!l.length) return; const hw = v.w / v.s / 2 + 40, hh = v.h / v.s / 2 + 30, arcs = [];
    for (const [i, j, z, h] of l) { const x = (i - j) * W, y = (i + j + 1) * H - z; if (Math.abs(x - v.x) > hw || Math.abs(y - v.y) > hh || !open(i, j)) continue; if (h > .62) { const p = (t * .22 + h * 7) % 1; arcs.push(x + (h * 97 % 1 - .5) * 26 + p * 7, y + (h * 53 % 1 - .5) * 10, Math.sin(p * Math.PI), 7 + h * 41 % 1 * 7); } this.seen = true; }
    c.lineCap = 'round'; c.lineWidth = 1.3; for (const lv of [.3, .6, 1]) { c.beginPath(); let any = 0; for (let q = 0; q < arcs.length; q += 4) { const a = arcs[q + 2]; if (a > lv || a <= lv - .4) continue; const x = arcs[q], y = arcs[q + 1], r = arcs[q + 3]; c.moveTo(x - r, y); c.quadraticCurveTo(x - r / 2, y - 2.6, x, y); c.quadraticCurveTo(x + r / 2, y + 2.6, x + r, y); any = 1; } if (any) { c.strokeStyle = `rgba(246,255,250,${lv * .6})`; c.stroke(); } } } };
})(window);
