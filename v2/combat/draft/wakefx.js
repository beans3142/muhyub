// 싸움 중 깨달음 연출 — 수묵(2026-12-15 세 번째로 다시 씀).
// 사용자: 빛나는 선·별 모양은 짜치고 억지다, 전문가의 먹 모양 중국 무협풍 모션그래픽을 배워서 만들라, 건너뛸 수 있게(Esc·버튼).
// 참고한 만듦새(수묵 스킬 이펙트 작례들): 빛을 쓰지 않고 먹으로 그린다 —
//   · 붓자국이 지나가는 방향으로 차례로 드러난다(획의 머리에서 꼬리로). 누른 곳은 굵고 젖었고, 끝은 마른 붓이 갈라진다(비백).
//   · 먹은 두 번 번진다: 짙은 심이 먼저, 옅은 물기가 늦게 더 넓게.
//   · 먹 튀김은 작게. 큰 덩이는 획을 덮어 버린다.
//   · 그 순간 화면은 종이가 된다(싸움 장면이 흐리게 비친다). 색은 먹 하나에 강조색 하나만.
// 무공에서 고른다: 병기 갈래가 획을 정하고(검 = 한 획 베기, 도 = 굵은 마른 반달, 권 = 발묵 터짐, 장 = 먹 손도장, 지 = 점 하나,
//   조 = 갈라진 네 획, 창 = 꿰는 긴 획, 봉 = 원상(한 붓 원), 암기 = 흩뿌린 점획, 각 = 올려 긋는 반달, 음공 = 번지는 먹물결),
//   이름의 기운이 강조를 정한다(매화 = 묵매 가지와 붉은 꽃, 혈·화염 = 주묵, 독 = 녹묵, 빙설 = 쪽빛 먹, 뇌 = 꺾인 획, 금강 = 금박, 태극 = 원상을 가르는 S획,
//   바람 = 가는 마른 획, 물 = 옅은 물결 담묵, 흙 = 무거운 마른 얼룩). 묘리는 박자, 돈오는 큰 발묵과 두 번째 획.
(function () {
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const eOut = t => 1 - Math.pow(1 - cl(t), 3), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const vnoise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; };

  // ---------- 무공 → 갈래·기운 ----------
  const WPN = { 검: 'sword', 도: 'saber', 권: 'fist', 장: 'palm', 지: 'finger', 조: 'claw', 창: 'spear', 봉: 'staff', 편: 'staff', 암기: 'hidden', 각: 'kick', 음공: 'sound', 독공: 'palm', 외공: 'fist' };
  function weaponOf(f) { const k = (f && f.weapon) || ''; return WPN[k] || (/검/.test(k) ? 'sword' : /도/.test(k) ? 'saber' : 'fist'); }
  function elemOf(f) {
    f = f || {}; const n = (f.art || '') + ' ' + (f.n || ''), sp = f.sp || '';
    if (/매화/.test(n)) return 'plum';
    if (/태극|양의|무극/.test(n)) return 'taiji';
    if (/뇌|뢰|벽력|섬전|번개|천둥/.test(n) || /뇌|전/.test(sp)) return 'thunder';
    if (/빙|한빙|설화|북풍|현음|빙백|서리|동결|설검|표설/.test(n) || /빙|한|설/.test(sp)) return 'frost';
    if (/혈마|혈영|수라|마라|천마/.test(n)) return 'blood';
    if (/독|금잠|오독|만독|부식/.test(n) || sp === '독' || f.weapon === '독공') return 'poison';
    if (/혈|흑살|사혼|귀왕/.test(n) || f.demonic) return 'blood';
    if (/염|열양|화염|성화|열화|양강|흑염|적화|열응|구양|광명/.test(n) || f.wx === '화') return 'fire';
    if (/금강|나한|반야|대비|항마|보리|여래|달마|밀종|진언|불|연화|복마/.test(n)) return 'gold';
    if (/풍|회풍|광풍|질풍|선풍|송풍/.test(n)) return 'wind';
    if (/수룡|노도|탁랑|파도|풍랑|분수|창해|해/.test(n) || f.wx === '수') return 'water';
    if (/산|석|태산|개산|암|토/.test(n) || f.wx === '토') return 'earth';
    return null;
  }
  // 먹과 강조색: 획은 먹, 강조색은 한 군데만
  const INK = '#15120f';
  const ACC = { plum: '#c8283c', blood: '#a3141c', fire: '#c2391a', poison: '#2f5a2a', frost: '#3a6f9a', thunder: '#3b3f8f', gold: '#b8902c', water: '#2f5f86', wind: '#4a6a5a', earth: '#6a4a2a', taiji: INK };
  const INKOF = { frost: '#1d2f40', poison: '#16231a' };

  // ---------- 종이 ----------
  let PAPER = null;
  function paper(W, H) {
    if (PAPER && PAPER.width === W && PAPER.height === H) return PAPER;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#ece3cf'; x.fillRect(0, 0, W, H);
    const im = x.getImageData(0, 0, W, H), d = im.data; // 결: 고운 잡음 + 굵은 얼룩
    for (let i = 0; i < d.length; i += 4) { const p = i / 4, X = p % W, Y = (p / W) | 0, n = (Math.random() - 0.5) * 10 + (vnoise(X * 0.012 + Y * 0.003) - 0.5) * 12 + (vnoise(Y * 0.02 + 91) - 0.5) * 6; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.9; }
    x.putImageData(im, 0, 0);
    x.strokeStyle = 'rgba(120,100,70,0.07)'; x.lineWidth = 0.7; // 닥섬유
    for (let i = 0; i < 700; i++) { const px = Math.random() * W, py = Math.random() * H, a = rnd(0, TAU), l = rnd(4, 18); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + 0.6) * l * 0.5, py + Math.sin(a + 0.6) * l * 0.5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    const g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.62); g.addColorStop(0, 'rgba(90,70,40,0)'); g.addColorStop(1, 'rgba(90,70,40,0.28)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    return PAPER = c;
  }

  // ---------- 붓 ----------
  function resample(pts, step) {
    const out = [pts[0]]; let acc = 0;
    for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; const L = Math.hypot(bx - ax, by - ay); let d = step - acc; while (d <= L) { out.push([ax + (bx - ax) * d / L, ay + (by - ay) * d / L]); d += step; } acc = (acc + L) % step; }
    out.push(pts[pts.length - 1]); return out;
  }
  const bez = (p0, p1, p2, p3, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; });
  const arcPts = (cx, cy, r, a0, a1, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const PRESS = { // 굵기의 흐름(u: 0 머리 → 1 꼬리)
    stroke: u => (u < 0.08 ? 0.75 + 0.45 * ss(0, 0.08, u) : 1.2 - 0.2 * ss(0.08, 0.3, u)) * (1 - 0.85 * ss(0.62, 1, u)),
    heavy: u => (u < 0.1 ? 0.9 + 0.4 * ss(0, 0.1, u) : 1.3 - 0.25 * ss(0.1, 0.5, u)) * (1 - 0.6 * ss(0.75, 1, u)),
    thrust: u => (0.25 + 0.95 * ss(0, 0.85, u)) * (1 - 0.3 * ss(0.95, 1, u)),
    even: u => (u < 0.05 ? 0.7 + 0.3 * ss(0, 0.05, u) : 1) * (1 - 0.7 * ss(0.85, 1, u)),
    leaf: u => 0.15 + 1.05 * Math.sin(Math.PI * Math.min(1, u * 1.05)) * (1 - 0.35 * ss(0.6, 1, u)), // 난 잎: 가늘게 들어가 가운데서 불룩, 끝은 가늘게
    flick: u => (u < 0.15 ? 0.6 + 0.6 * ss(0, 0.15, u) : 1.2) * (1 - 0.95 * ss(0.3, 1, u)),
  };
  // 획 하나: 털 여러 가닥이 길을 따라 지나간다. press로 굵기, dry로 꼬리가 갈라진다(비백)
  function Stroke(pts, o) {
    this.p = resample(pts, 2.5); this.n = this.p.length; this.w = o.w; this.at = o.at; this.dur = o.dur; this.col = o.col || INK; this.alpha = o.alpha == null ? 1 : o.alpha;
    this.press = PRESS[o.press || 'stroke']; this.dry = o.dry == null ? 0.6 : o.dry; this.done = 0; this.wet = o.wet !== false;
    const nb = Math.max(10, Math.min(56, Math.round(this.w / 1.4)));
    this.br = Array.from({ length: nb }, (_, i) => ({ off: (i / (nb - 1) - 0.5) * (1 + rnd(-0.04, 0.04)), th: rnd(0.8, 1.5), a: rnd(0.55, 1), seed: rnd(0, 999), ink: rnd(0.75, 1.25) }));
    this.nx = this.p.map((q, i) => { const a = this.p[Math.max(0, i - 2)], b = this.p[Math.min(this.n - 1, i + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
    this.fired = false; this.hook = o.hook || null;
  }
  // 새로 지난 마디만 먹 층에 칠한다(먹은 쌓인다)
  Stroke.prototype.paint = function (c, t, S) {
    const u = (t - this.at) / this.dur; if (u <= 0) return;
    const to = Math.min(this.n - 1, Math.floor(eOut(u) * (this.n - 1)));
    if (to > this.done) {
      const from = Math.max(0, this.done - 1); c.save(); c.lineCap = 'round'; c.strokeStyle = this.col;
      if (this.done === 0 && this.wet) { const [x, y] = this.p[0]; S.blot(x, y, this.w * 0.55, this.col, 0.55 * this.alpha, true); } // 붓이 닿는 곳은 젖어 번진다
      for (const b of this.br) {
        for (let i = from; i < to; i++) {
          const v = i / (this.n - 1), W = this.w * this.press(v), dry = this.dry * ss(0.25, 1, v) / b.ink + (Math.abs(b.off) > 0.42 ? 0.25 : 0);
          if (vnoise(b.seed + i * 0.09) < dry * 0.95) continue; // 마른 털은 종이를 건너뛴다(줄무늬로 끊김)
          const q = this.p[i], r = this.p[i + 1], n0 = this.nx[i], n1 = this.nx[i + 1], W1 = this.w * this.press((i + 1) / (this.n - 1));
          c.globalAlpha = this.alpha * b.a * (0.85 - 0.35 * v * this.dry); c.lineWidth = Math.max(0.6, W / this.br.length * 2.1 * b.th);
          c.beginPath(); c.moveTo(q[0] + n0[0] * b.off * W, q[1] + n0[1] * b.off * W); c.lineTo(r[0] + n1[0] * b.off * W1, r[1] + n1[1] * b.off * W1); c.stroke();
        }
      }
      c.restore();
      if (S.spray && Math.random() < 0.04 * (to - from)) { const q = this.p[to]; S.drops(q[0], q[1], 1, this.col, this.nx[to], this.w * 0.8); }
      this.done = to;
    }
    if (u >= 1 && !this.fired) { this.fired = true; this.hook && this.hook(S, this); }
  };

  // 먹 얼룩: 짙은 심이 먼저 퍼지고, 옅은 물기가 늦게 더 넓게. 가장자리는 들쭉날쭉
  function blobPath(c, x, y, r, seed, sq, rot) {
    if (rot) { c.translate(x, y); c.rotate(rot); c.translate(-x, -y); }
    c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, q = 0.66 + 0.42 * vnoise(seed + i * 0.16) + 0.1 * vnoise(seed * 3 + i * 0.9) + 0.05 * hash(seed + i); const X = x + Math.cos(a) * r * q, Y = y + Math.sin(a) * r * q * (sq || 1); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath();
  }
  // 먹 번짐: 짙은 심이 먼저, 옅은 물기가 늦게 더 넓게. 둘 다 흐리게 번지고, 마르면서 먹이 가장자리에 모여 테두리가 짙다
  function drawBlot(c, b, t, k) {
    const u = t - b.t; if (u < 0) return; const R1 = b.r * eOut(u / 0.3), R2 = b.r * (1.3 + 0.8 * eOut(u / 1.2));
    c.save(); c.fillStyle = b.col; c.strokeStyle = b.col;
    c.filter = `blur(${Math.max(1, R2 * 0.07).toFixed(1)}px)`; c.globalAlpha = b.a * 0.2 * k; blobPath(c, b.x, b.y, R2, b.seed + 40, b.sq, b.rot); c.fill();
    c.globalAlpha = b.a * 0.3 * k; c.lineWidth = Math.max(1, R2 * 0.035); c.stroke();
    if (!b.soft) { c.filter = `blur(${Math.max(0.6, R1 * 0.04).toFixed(1)}px)`; c.globalAlpha = b.a * 0.8 * k; blobPath(c, b.x, b.y, R1, b.seed, b.sq); c.fill(); c.globalAlpha = b.a * 0.5 * k; c.lineWidth = Math.max(1, R1 * 0.06); c.stroke(); }
    c.restore();
  }
  function drawDrop(c, d, t, k) { // 먹방울: 작은 점과 짧은 꼬리
    const u = (t - d.t) / d.dur; if (u < 0) return; const p = eOut(Math.min(1, u)), x = d.x + d.vx * p, y = d.y + d.vy * p;
    c.save(); c.globalAlpha = d.a * k; c.fillStyle = d.col; c.beginPath(); c.arc(x, y, d.s, 0, TAU); c.fill();
    if (u < 1) { c.strokeStyle = d.col; c.lineWidth = d.s * 0.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - d.vx * 0.12, y - d.vy * 0.12); c.stroke(); }
    c.restore();
  }
  // 매화 꽃잎: 끝이 살짝 패인 둥근 잎. 날며 뒤집히고(가로 폭이 줄었다 늘었다) 바람에 흔들리며 천천히 내려앉는다
  function drawPetal(c, p, t, k, col) {
    const u = t - p.t; if (u < 0 || u > p.life) return; const drag = Math.exp(-1.6 * u), d = (1 - drag) / 1.6;
    const x = p.x + p.vx * d + Math.sin(p.ph + u * 3.2) * p.s * 2.2, y = p.y + p.vy * d + 0.5 * p.s * 9 * u * u + p.s * 3 * u;
    const a = Math.min(1, u / 0.08) * (1 - ss(p.life * 0.6, p.life, u)) * k; if (a <= 0.01) return;
    c.save(); c.translate(x, y); c.rotate(p.rot + p.spin * u); c.scale(0.25 + 0.75 * Math.abs(Math.cos(p.ph + p.flip * u)), 1); c.globalAlpha = 0.92 * a; c.fillStyle = col;
    const r = p.s; c.beginPath(); c.moveTo(0, r * 1.1); c.bezierCurveTo(r * 1.15, r * 0.7, r * 1.05, -r * 0.9, r * 0.22, -r * 1.05); c.lineTo(0, -r * 0.78); c.lineTo(-r * 0.22, -r * 1.05); c.bezierCurveTo(-r * 1.05, -r * 0.9, -r * 1.15, r * 0.7, 0, r * 1.1); c.fill();
    c.globalAlpha = 0.35 * a; c.fillStyle = '#f6e9dc'; c.beginPath(); c.ellipse(0, r * 0.55, r * 0.22, r * 0.35, 0, 0, TAU); c.fill(); c.restore();
  }
  function plumBlossom(c, x, y, r, col, a, rot) { // 묵매의 꽃: 붉은 다섯 잎, 흰 속, 먹 꽃술
    if (a <= 0.01) return; c.save(); c.globalAlpha = a; c.fillStyle = col;
    for (let i = 0; i < 5; i++) { const an = rot + i / 5 * TAU; c.beginPath(); c.arc(x + Math.cos(an) * r * 0.55, y + Math.sin(an) * r * 0.55, r * 0.5, 0, TAU); c.fill(); }
    c.fillStyle = '#f4e8d0'; c.beginPath(); c.arc(x, y, r * 0.28, 0, TAU); c.fill();
    c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = Math.max(0.7, r * 0.07);
    for (let i = 0; i < 6; i++) { const an = rot + i / 6 * TAU + 0.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * r * 0.42, y + Math.sin(an) * r * 0.42); c.stroke(); c.beginPath(); c.arc(x + Math.cos(an) * r * 0.45, y + Math.sin(an) * r * 0.45, r * 0.06, 0, TAU); c.fill(); }
    c.restore();
  }

  // ---------- 갈래별 획 ----------
  const PLAN = {};
  const diag = (S, an, len, off, bowK) => { const c = Math.cos(an), s = Math.sin(an), nx = -s, ny = c, cx = S.cx + nx * off, cy = S.cy + ny * off, L = len / 2, b = len * (bowK || 0.12);
    return bez([cx - c * L, cy - s * L], [cx - c * L * 0.35 + nx * b, cy - s * L * 0.35 + ny * b], [cx + c * L * 0.35 + nx * b, cy + s * L * 0.35 + ny * b], [cx + c * L, cy + s * L]); };
  PLAN.sword = S => { const R = S.R, m = S.myo;
    if (m === '쾌') for (let i = 0, N = S.cap(5); i < N; i++) S.add(diag(S, rnd(-0.75, 0.75) + (i % 2 ? 0.3 : -0.3), R * rnd(1.0, 1.3), rnd(-R * 0.15, R * 0.15), rnd(-0.1, 0.1)), { w: R * 0.035, at: 0.08 + i * 0.09, dur: 0.12, dry: 0.75, press: 'flick', hook: i === N - 1 ? S.impact : null });
    else if (m === '중') S.add(diag(S, -0.22, R * 1.35, 0, 0.06), { w: R * 0.13, at: 0.1, dur: 0.6, dry: 0.45, press: 'heavy', hook: S.impact });
    else if (m === '유') S.add(bez([S.cx - R * 0.7, S.cy + R * 0.2], [S.cx - R * 0.2, S.cy - R * 0.55], [S.cx + R * 0.1, S.cy + R * 0.55], [S.cx + R * 0.7, S.cy - R * 0.2], 70), { w: R * 0.07, at: 0.1, dur: 0.55, dry: 0.6, hook: S.impact });
    else if (m === '변') S.add([[S.cx - R * 0.6, S.cy - R * 0.3], [S.cx + R * 0.05, S.cy - R * 0.22], [S.cx - R * 0.25, S.cy + R * 0.32], [S.cx + R * 0.65, S.cy + R * 0.25]], { w: R * 0.065, at: 0.1, dur: 0.5, dry: 0.65, press: 'even', hook: S.impact }); // 꺾이는 획
    else if (m === '환') { const p = diag(S, -0.4, R * 1.25, 0, 0.1); [[-R * 0.07, 0.22], [R * 0.06, 0.4], [0, 1]].forEach(([o, a], i) => S.add(p.map(q => [q[0] + o, q[1] - o * 0.6]), { w: R * 0.08, at: 0.08 + i * 0.1, dur: 0.22, dry: 0.7, alpha: a, hook: i === 2 ? S.impact : null })); }
    else if (m === 'read') { S.ev.push({ at: 0.08, f: () => S.dot(S.cx - R * 0.05, S.cy - R * 0.05, R * 0.04) }); S.add(diag(S, -0.35, R * 1.3, R * 0.04, 0.04), { w: R * 0.07, at: 0.75, dur: 0.14, dry: 0.8, press: 'flick', hook: S.impact }); }
    else S.add(diag(S, -0.4, R * 1.35, 0, 0.1), { w: R * 0.09, at: 0.12, dur: 0.22, dry: 0.75, hook: S.impact });
    if (S.dono) S.add(diag(S, 0.45, R * 1.4, 0, -0.1), { w: R * 0.1, at: 0.95, dur: 0.25, dry: 0.75, hook: S.impact });
  };
  PLAN.saber = S => { const R = S.R, n = S.cap(S.myo === '쾌' ? 3 : S.myo === '변' ? 2 : 1), heavy = S.myo === '강' || S.myo === '중';
    for (let i = 0; i < n; i++) { const sx = i % 2 ? -1 : 1, cx = S.cx + sx * R * 0.55, cy = S.cy - R * 0.55; S.add(arcPts(cx, cy, R * 0.95, sx > 0 ? Math.PI * 0.98 : 0.02, sx > 0 ? Math.PI * 0.45 : Math.PI * 0.55, 60), { w: R * (heavy ? 0.2 : 0.14) * (n > 1 ? 0.75 : 1), at: 0.1 + i * 0.22, dur: S.myo === '중' ? 0.55 : 0.3, dry: 0.85, press: 'heavy', hook: S.impact }); }
    if (S.dono) S.add(arcPts(S.cx + R * 0.7, S.cy - R * 0.7, R * 1.25, Math.PI * 0.97, Math.PI * 0.5, 70), { w: R * 0.26, at: 0.95, dur: 0.35, dry: 0.85, press: 'heavy', hook: S.impact });
  };
  PLAN.fist = S => { const R = S.R, n = S.cap(S.myo === '쾌' ? 5 : S.myo === '변' || S.myo === '환' ? 3 : 1);
    for (let i = 0; i < n; i++) { const x = S.cx + (n > 1 ? rnd(-R * 0.3, R * 0.3) : 0), y = S.cy + (n > 1 ? rnd(-R * 0.2, R * 0.2) : 0), at = 0.2 + i * (S.myo === '쾌' ? 0.1 : 0.22), big = n > 1 ? 0.6 : 1, a = S.myo === '환' && i < n - 1 ? 0.35 : 1, an = rnd(-0.25, 0.25);
      S.add([[x - Math.cos(an) * R * 0.32 * big, y - Math.sin(an) * R * 0.32 * big], [x, y]], { w: R * 0.11 * big, at: at - 0.09, dur: 0.09, dry: 0.85, press: 'thrust', wet: false, alpha: a });
      S.ev.push({ at, f: () => { S.burst(x, y, R * 0.11 * big, a, an); S.impact(S, { p: [[x, y]] }, big); } }); }
    if (S.dono) { S.add([[S.cx - R * 0.5, S.cy], [S.cx, S.cy]], { w: R * 0.18, at: 0.9, dur: 0.1, dry: 0.85, press: 'thrust', wet: false }); S.ev.push({ at: 1.0, f: () => { S.burst(S.cx, S.cy, R * 0.2, 1, 0); S.impact(S, null, 1.4); } }); }
    for (let i = 0; i < n; i++) { const x = S.cx + (n > 1 ? rnd(-R * 0.35, R * 0.35) : 0), y = S.cy + (n > 1 ? rnd(-R * 0.22, R * 0.22) : 0), at = 0.15 + i * (S.myo === '쾌' ? 0.1 : 0.22), big = n > 1 ? 0.55 : 1;
      S.ev.push({ at, f: () => { S.burst(x, y, R * 0.16 * big, S.myo === '환' && i > 0 ? 0.35 : 1); S.impact(S, { p: [[x, y]] }, big); } }); }
    if (S.dono) S.ev.push({ at: 1.0, f: () => { S.burst(S.cx, S.cy, R * 0.28, 1); S.impact(S, null, 1.4); } });
  };
  PLAN.palm = S => { const R = S.R, n = S.cap(S.myo === '쾌' ? 4 : S.myo === '환' ? 3 : S.myo === '변' ? 2 : 1);
    for (let i = 0; i < n; i++) { const x = S.cx + (n > 1 ? (i - (n - 1) / 2) * R * 0.28 : 0), y = S.cy + (n > 1 ? (i % 2 ? 1 : -1) * R * 0.1 : 0), at = 0.15 + i * (S.myo === '쾌' ? 0.1 : 0.22), sz = R * (n > 1 ? 0.16 : 0.26), a = S.myo === '환' && i < n - 1 ? 0.35 : 1;
      S.ev.push({ at, f: () => { S.wash(x, y, sz, a); S.impact(S, { p: [[x, y]] }, sz / R * 3); } });
      for (let j = 0; j < 6; j++) { const an = (j - 2.5) * 0.16 + rnd(-0.05, 0.05), r0 = sz * 0.55, r1 = sz * rnd(1.6, 2.3); S.add([[x + Math.cos(an) * r0, y + Math.sin(an) * r0], [x + Math.cos(an) * r1, y + Math.sin(an) * r1]], { w: sz * 0.07, at: at + 0.08 + j * 0.02, dur: 0.3, dry: 0.95, press: 'flick', wet: false, alpha: 0.5 * a }); } } // 장력이 민 쪽으로 퍼지는 마른 결
    if (S.dono) S.ev.push({ at: 1.0, f: () => { S.wash(S.cx, S.cy, R * 0.4, 1); S.impact(S, null, 1.4); } });
  };
  PLAN.finger = S => { const R = S.R, n = S.cap(S.myo === '쾌' ? 6 : S.myo === '변' || S.myo === '환' ? 3 : 1);
    for (let i = 0; i < n; i++) { const x = S.cx + (n > 1 ? rnd(-R * 0.32, R * 0.32) : 0), y = S.cy + (n > 1 ? rnd(-R * 0.2, R * 0.2) : 0), at = 0.3 + i * (S.myo === '쾌' ? 0.07 : 0.18), an = rnd(2.7, 3.5);
      S.add([[x + Math.cos(an) * R * 0.8, y + Math.sin(an) * R * 0.8], [x, y]], { w: R * 0.016, at: at - 0.1, dur: 0.1, dry: 0.9, press: 'thrust', wet: false });
      S.ev.push({ at, f: () => { S.dot(x, y, R * (n > 1 ? 0.03 : 0.05)); S.impact(S, { p: [[x, y]] }, 0.4); } }); }
  };
  PLAN.claw = S => { const R = S.R, sets = S.cap(S.myo === '쾌' ? 3 : S.myo === '변' ? 2 : 1);
    for (let k = 0; k < sets; k++) { const an = (k % 2 ? 0.8 : -0.85) + rnd(-0.12, 0.12), ox = rnd(-R * 0.15, R * 0.15);
      for (let i = 0; i < 4; i++) S.add(diag({ cx: S.cx + ox, cy: S.cy }, an, R * 0.85, (i - 1.5) * R * 0.08, 0.05), { w: R * 0.035, at: 0.12 + k * 0.25 + i * 0.025, dur: S.myo === '중' ? 0.4 : 0.18, dry: 0.85, press: 'flick', hook: i === 0 ? S.impact : null }); }
  };
  PLAN.spear = S => { const R = S.R, n = S.cap(S.myo === '쾌' ? 4 : S.myo === '변' ? 2 : 1);
    for (let i = 0; i < n; i++) { const y = S.cy + (n > 1 ? (i - (n - 1) / 2) * R * 0.14 : 0), x1 = S.cx + R * 0.35; S.add([[S.cx - R * 0.95, y + R * 0.05], [x1, y]], { w: R * 0.06, at: 0.12 + i * 0.12, dur: S.myo === '중' ? 0.45 : 0.2, dry: 0.7, press: 'thrust', hook: S.impact }); }
  };
  PLAN.staff = S => { const R = S.R; // 원상: 한 붓으로 긋는 원. 끝이 마르며 닫히지 않는다
    S.add(arcPts(S.cx, S.cy, R * 0.36, -1.9, -1.9 + TAU * (S.myo === '쾌' ? 0.95 : 0.88), 120), { w: R * 0.09, at: 0.1, dur: S.myo === '쾌' ? 0.35 : S.myo === '중' ? 0.9 : 0.6, dry: 0.75, press: 'even', hook: S.impact });
    if (S.myo === '환' || S.dono) S.add(arcPts(S.cx, S.cy, R * 0.47, -0.5, -0.5 + TAU * 0.8, 120), { w: R * 0.04, at: 0.45, dur: 0.55, dry: 0.85, press: 'even', alpha: 0.5 });
  };
  PLAN.hidden = S => { const R = S.R, N = S.cap(S.myo === '쾌' ? 36 : S.myo === '중' || S.myo === '강' ? 14 : 24); // 점획이 사방에서 한 점을 향해 박힌다
    for (let i = 0; i < N * (S.dono ? 1.5 : 1); i++) { const an = rnd(0, TAU), d = R * rnd(0.25, 0.65), x = S.cx + Math.cos(an) * d, y = S.cy + Math.sin(an) * d * 0.75, l = R * rnd(0.06, 0.12);
      S.add([[x + Math.cos(an) * l, y + Math.sin(an) * l * 0.75], [x, y]], { w: R * rnd(0.014, 0.024), at: 0.1 + rnd(0, S.myo === '쾌' ? 0.35 : 0.6) + (S.myo === '변' ? (i % 3) * 0.15 : 0), dur: 0.07, dry: 0.5, press: 'thrust', wet: false }); }
    S.ev.push({ at: 0.9, f: () => { S.dot(S.cx, S.cy, R * 0.045); S.impact(S, null, 0.8); } });
  };
  PLAN.kick = S => { const R = S.R, n = S.cap(S.myo === '쾌' ? 3 : 1);
    for (let i = 0; i < n; i++) { const sx = i % 2 ? -1 : 1; S.add(arcPts(S.cx + sx * R * 0.1, S.cy + R * 0.35, R * 0.55, sx > 0 ? Math.PI * 0.85 : Math.PI * 0.15, sx > 0 ? Math.PI * 1.75 : -Math.PI * 0.75, 70), { w: R * 0.08 * (n > 1 ? 0.75 : 1), at: 0.12 + i * 0.18, dur: 0.28, dry: 0.8, press: 'flick', hook: S.impact }); }
  };
  PLAN.sound = S => { const R = S.R, N = S.cap(S.myo === '쾌' ? 6 : 4); S.ev.push({ at: 0.08, f: () => S.dot(S.cx, S.cy, R * 0.04) }); for (let i = 0; i < N; i++) { const r = R * (0.12 + i * 0.09), a0 = rnd(-0.6, 0.2); [0, Math.PI].forEach((o, j) => S.add(arcPts(S.cx, S.cy, r, a0 + o - 0.9, a0 + o + 0.9, 40), { w: R * 0.022 * (1 - i * 0.1), at: 0.12 + i * 0.13 + j * 0.03, dur: 0.25, dry: 0.75, press: 'even', alpha: 0.9 - i * 0.12, wet: false })); } };

  // ---------- 기운(강조) ----------
  function accent(S) {
    const R = S.R, A = S.acc, e = S.elem;
    if (e === 'plum' && S.realm >= 4) { // 2026-12-15 사용자: 매화는 절정부터, 꽃송이 말고 꽃잎이 흩날린다
      const N = (S.realm >= 5 ? 22 : 12) + (S.dono ? 10 : 0);
      S.ev.push({ at: 0.22, f: () => { const st = S.st[0], P = st && st.p && st.p.length > 1 ? st.p : [[S.cx - R * 0.4, S.cy + R * 0.2], [S.cx + R * 0.4, S.cy - R * 0.2]];
        for (let i = 0; i < N; i++) { const q = P[Math.floor(rnd(0.15, 0.95) * (P.length - 1))], a = P[0], b = P[P.length - 1], dir = Math.atan2(b[1] - a[1], b[0] - a[0]) + rnd(-0.7, 0.7), v = R * rnd(0.15, 0.55);
          S.petals.push({ x: q[0] + rnd(-R * 0.03, R * 0.03), y: q[1] + rnd(-R * 0.03, R * 0.03), vx: Math.cos(dir) * v, vy: Math.sin(dir) * v - R * 0.05, rot: rnd(0, TAU), spin: rnd(-5, 5), flip: rnd(4, 9), ph: rnd(0, TAU), s: R * rnd(0.016, 0.026), t: S.now + rnd(0, 0.18), life: rnd(1.0, 1.5) }); } } });
      for (let i = 0; i < Math.round(N / 3); i++) S.petals.push({ x: -R * 0.05, y: S.H * rnd(0.1, 0.6), vx: R * rnd(0.45, 0.8), vy: R * rnd(0.02, 0.12), rot: rnd(0, TAU), spin: rnd(-4, 4), flip: rnd(4, 8), ph: rnd(0, TAU), s: R * rnd(0.014, 0.022), t: rnd(0.05, 0.5), life: rnd(1.3, 1.7) }); // 바람에 실려 들어오는 잎
    }
    if (e === 'taiji') { S.add(arcPts(S.cx, S.cy, R * 0.38, -1.6, -1.6 + TAU * 0.92, 120), { w: R * 0.06, at: 0.05, dur: 0.6, dry: 0.7, press: 'even' }); S.add(bez([S.cx, S.cy - R * 0.38], [S.cx + R * 0.32, S.cy - R * 0.15], [S.cx - R * 0.32, S.cy + R * 0.15], [S.cx, S.cy + R * 0.38], 60), { w: R * 0.04, at: 0.5, dur: 0.4, dry: 0.6 }); S.ev.push({ at: 0.85, f: () => S.dot(S.cx, S.cy - R * 0.19, R * 0.025) }); }
    if (e === 'wind') for (let i = 0; i < 4; i++) { const y = S.cy + (i - 1.5) * R * 0.14; S.add(bez([S.W * 0.02, y + R * 0.05], [S.W * 0.3, y - R * 0.04], [S.W * 0.6, y + R * 0.04], [S.W * 0.98, y - R * 0.03], 60), { w: R * 0.01, at: 0.2 + i * 0.06, dur: 0.35, dry: 0.92, press: 'flick', alpha: 0.45, wet: false }); }
    if (e === 'water') for (let i = 0; i < 3; i++) S.ev.push({ at: 0.3 + i * 0.12, f: () => S.blot(S.cx + (i - 1) * R * 0.32, S.cy + R * (0.3 + (i % 2) * 0.05), R * 0.2, A, 0.45, true, 0.28) }); // 물: 옅은 쪽빛 담묵이 수면처럼 길게 번진다
    if (e === 'thunder') S.ev.push({ at: 0.32, f: () => { for (let k = 0; k < 2; k++) { const pts = [[S.cx + rnd(-R * 0.1, R * 0.1), S.cy]]; let an = k ? 2.3 : -0.8; for (let i = 0; i < 4; i++) { const [x, y] = pts[pts.length - 1]; an += (i % 2 ? 1 : -1) * rnd(0.6, 1.0); pts.push([x + Math.cos(an) * R * 0.12, y + Math.sin(an) * R * 0.12]); } S.add(pts, { w: R * 0.022, at: S.now, dur: 0.08, dry: 0.85, press: 'flick', wet: false }); } } }); // 뇌: 꺾여 갈라지는 마른 먹 획
    if (e === 'earth') for (let i = 0; i < 3; i++) S.ev.push({ at: 0.3 + i * 0.08, f: () => S.blot(S.cx + rnd(-R * 0.5, R * 0.5), S.cy + R * rnd(0.3, 0.45), R * rnd(0.06, 0.1), A, 0.6) });
  }

  // ---------- 시작 ----------
  let lastSpec = null, THEME = null;
  addEventListener('message', ev => { const d = ev.data || {}; if (d.type === 'bout-spec' && d.spec) { lastSpec = d.spec; if (d.spec.theme) THEME = d.spec.theme; } });
  if (window.BOUT && BOUT.create && !BOUT.create._wk) { const o = BOUT.create; BOUT.create = function (spec) { lastSpec = spec; if (spec && spec.theme) THEME = spec.theme; return o.apply(this, arguments); }; BOUT.create._wk = 1; }
  function myArt() { const me = lastSpec && lastSpec.me; return (me && me.forms && me.forms[0]) || { weapon: '검' }; }
  const css = ".wkfx{position:fixed;inset:0;z-index:9000;pointer-events:none;transition:opacity .35s}.wkfx.out{opacity:0}.wkfx canvas{position:absolute;inset:0;width:100%;height:100%}.wkfx .skip{position:absolute;right:18px;bottom:18px;pointer-events:auto;padding:7px 16px;border:1px solid #6b5a43;border-radius:4px;background:#efe6d2cc;color:#2a2219;font:600 14px/1 'Nanum Myeongjo',serif;letter-spacing:.1em;cursor:pointer;opacity:0;transition:opacity .3s}.wkfx.on .skip{opacity:1}.wkfx .skip:hover{background:#efe6d2}";
  function ensureCss() { if (document.getElementById('wkfx-css')) return; const s = document.createElement('style'); s.id = 'wkfx-css'; s.textContent = css; document.head.appendChild(s); }

  // e: { k: 'insight'|'dono', myo }, f: 무공(싸움 명세의 초식: weapon·art·wx·sp·demonic), opts: { speed, theme, onEnd }
  // 반환: 끝나기까지 걸리는 초. 건너뛰면(Esc·버튼) 그때 onEnd가 불린다
  function WAKEFX(e, f, opts) {
    opts = opts || {}; f = f || myArt(); if (opts.theme) THEME = opts.theme;
    const wpn = opts.weapon || weaponOf(f), elem = opts.elem !== undefined ? opts.elem : elemOf(f);
    const rl = opts.realm != null ? opts.realm : lastSpec && lastSpec.me && lastSpec.me.realm != null ? lastSpec.me.realm : 3, tier = rl <= 2 ? 0 : rl <= 4 ? 1 : 2; // 삼류·이류 / 일류·절정 / 초절정 이상
    const sec = run({ speed: Math.max(0.25, opts.speed || window.BOUT_SPEED || 1), ts: 1.35, tier, realm: rl, dono: e.k === 'dono', myo: e.myo || '평', elem, onEnd: opts.onEnd, plan: S => { (PLAN[wpn] || PLAN.fist)(S); if (tier > 0 || S.dono) accent(S); } });
    return sec;
  }
  const deepC = h => /^#[0-9a-f]{6}$/i.test(h || '') ? deep(h) : h;
  const yellowish = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 0.15) return false; const hue = mx === r ? 60 * (((g - b) / (mx - mn)) % 6) : mx === g ? 60 * ((b - r) / (mx - mn) + 2) : 60 * ((r - g) / (mx - mn) + 4); return hue >= 30 && hue <= 70; };
  const deep = h => { const v = [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.62)); return '#' + v.map(x => x.toString(16).padStart(2, '0')).join(''); }; // 문파 색을 먹에 어울리게 가라앉힌다
  // 공통 실행: o = { speed, dono, myo, elem, acc, plan(S), hold, paper, onEnd }
  function run(o) {
    ensureCss(); document.querySelectorAll('.wkfx').forEach(x => x.remove());
    const SPD = (o.speed || 1) * (o.ts || 1), TIER = o.tier == null ? 2 : o.tier, dono = !!o.dono, myo = o.myo || '평', elem = o.elem || null, opts = o;
    const ov = document.createElement('div'); ov.className = 'wkfx'; ov.innerHTML = '<canvas></canvas><button class="skip" type="button">건너뛰기</button>'; document.body.appendChild(ov);
    const cv = ov.querySelector('canvas'), c = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; c.scale(dpr, dpr);
    const ink = document.createElement('canvas'); ink.width = W * dpr; ink.height = H * dpr; const ic = ink.getContext('2d'); ic.scale(dpr, dpr);
    const inkCol = INKOF[elem] || INK, SC = [0.62, 0.8, 1][TIER] * (o.scale || 1), INKA = [0.72, 0.88, 1][TIER];
    const hw = Math.ceil(W / 7), hh = Math.ceil(H / 7), halo = document.createElement('canvas'); halo.width = hw; halo.height = hh; const hc = halo.getContext('2d'); // 먹 둘레의 옅은 종이빛(어두운 장면 위에서도 먹이 읽히게)
    const BX = o.anchor && o.anchor.getBoundingClientRect ? o.anchor.getBoundingClientRect() : null, box = BX && BX.width > 80 && BX.height > 80 ? BX : { left: 0, top: 0, width: W, height: H }; // 연출 자리: 넘겨받은 칸(성장 카드 등)이 있으면 그 칸 한가운데
    const R = Math.min(box.width, box.height) * SC, S = { W, H, R, by: box.top + box.height, cx: box.left + box.width / 2, cy: box.top + box.height * 0.47, myo, dono, elem, acc: o.acc || ACC[elem] || (THEME && /^#[0-9a-f]{6}$/i.test(THEME.c1 || '') ? deep(THEME.c1) : '#8a2a2a'), st: [], ev: [], blots: [], dropsL: [], flowers: [], petals: [], glows: [], motes: [], orbs: [], cracks: [], now: 0, shake: 0, spray: true, leaf: !!o.leaf, tier: TIER, realm: o.realm == null ? 9 : o.realm };
    S.cap = n => n <= 1 ? n : Math.max(1, Math.round(n * [0.4, 0.7, 1][TIER]));
    S.add = (pts, o) => { const s = new Stroke(pts, Object.assign({ col: inkCol }, o)); S.st.push(s); return s; };
    S.blot = (x, y, r, col, a, soft, sq, rot) => S.blots.push({ x, y, r, sq, rot, col: col || inkCol, a: a == null ? 0.85 : a, t: S.now, seed: rnd(0, 99), soft });
    S.drops = (x, y, n, col, nrm, spread) => { for (let i = 0; i < n; i++) { const an = nrm ? Math.atan2(nrm[1], nrm[0]) + (Math.random() < 0.5 ? Math.PI : 0) + rnd(-0.5, 0.5) : rnd(0, TAU), v = rnd(0.4, 1) * (spread || R * 0.15); S.dropsL.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, s: rnd(1, 3), col: col || inkCol, a: rnd(0.6, 0.95), t: S.now, dur: rnd(0.12, 0.25) }); } };
    S.dot = (x, y, r) => { S.blot(x, y, r, inkCol, 0.95); S.drops(x, y, 5, inkCol, null, r * 2.5); };
    S.burst = (x, y, r, a, dir) => { S.blot(x, y, r, inkCol, 0.85 * a); dir = dir || 0; for (let i = 0; i < 4; i++) { const an = dir + rnd(-0.45, 0.45), l = r * rnd(1.6, 2.8); S.add([[x + Math.cos(an) * r * 0.6, y + Math.sin(an) * r * 0.6], [x + Math.cos(an) * l, y + Math.sin(an) * l]], { w: r * rnd(0.1, 0.2), at: S.now, dur: 0.12, dry: 0.9, press: 'flick', wet: false, alpha: a * 0.8 }); } for (let i = 0; i < 14; i++) { const an = dir + rnd(-0.6, 0.6), v = r * rnd(1.2, 3.6); S.dropsL.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, s: rnd(1, 3.4), col: inkCol, a: rnd(0.6, 0.95) * a, t: S.now, dur: rnd(0.12, 0.25) }); } }; // 주먹: 뭉쳐 터진 먹, 튀김은 친 방향으로만
    S.wash = (x, y, r, a) => { S.blot(x, y, r * 1.1, inkCol, 0.35 * a, true, 0.8); S.blots.push({ x, y, r: r * 0.7, col: inkCol, a: 0.6 * a, t: S.now + 0.12, seed: rnd(0, 99), sq: 0.85 }); S.drops(x + r * 0.5, y, 8, inkCol, [1, 0], r * 1.5); }; // 장: 젖은 먹이 두 번 번진다(먼저 옅고 넓게, 늦게 짙은 심)
    // 획이 끝나는 자리: 작은 먹 튀김과 흔들림. 강조색이 있으면 그 색이 한 번 번진다
    S.impact = (S_, st, k) => { k = k || 1; const q = st && st.p ? st.p[st.p.length - 1] : [S.cx, S.cy]; S.shake = Math.max(S.shake, 8 * k * (myo === '강' || myo === '중' ? 1.6 : 1));
      S.drops(q[0], q[1], Math.round(5 * k), inkCol, null, R * 0.1 * k);
      if (!S.accDone && ['blood', 'fire', 'poison', 'frost', 'gold'].includes(S.elem)) { S.accDone = 1; if (S.elem === 'gold') S.gold = S.now; else { S.blot(q[0] + rnd(-R * 0.04, R * 0.04), q[1] + rnd(-R * 0.04, R * 0.04), R * 0.045 * Math.min(1.4, k), S.acc, 0.85); if (S.elem === 'blood' || S.elem === 'fire') S.drops(q[0], q[1], 10, S.acc, null, R * 0.18); } } };
    o.plan(S);
    if (dono) S.ev.push({ at: 0.0, f: () => S.blot(S.cx, S.cy, R * 0.45, inkCol, 0.14, true) });
    const lastAt = Math.max(1.0, ...S.st.map(s => s.at + s.dur), ...S.ev.map(x => x.at), ...S.flowers.map(x => x.at + 0.2), ...S.petals.map(x => x.t + x.life * 0.7), ...S.motes.map(x => x.t + x.life * 0.8), ...S.orbs.map(x => x.go + x.dur), ...S.glows.map(x => x.t + x.life * 0.6));
    const IN = 0.12, HOLD = o.hold || (dono ? 0.45 : 0.22), OUT = 0.3, END = lastAt + HOLD + OUT;
    const t0 = performance.now(); let ended = false, last = t0;
    const kd = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); finish(true); } };
    function finish(fast) { if (ended) return; ended = true; removeEventListener('keydown', kd, true); ov.style.transform = ''; ov.classList.add('out'); setTimeout(() => ov.remove(), fast ? 220 : 360); if (opts.onEnd) opts.onEnd(fast); }
    addEventListener('keydown', kd, true); ov.querySelector('.skip').onclick = ev => { ev.stopPropagation(); finish(true); };
    requestAnimationFrame(() => ov.classList.add('on'));
    function frame(now) {
      if (ended || !ov.isConnected) return; const dt = Math.min(0.05, (now - last) / 1000) * SPD; last = now; const t = (now - t0) / 1000 * SPD; S.now = t;
      for (const x of S.ev) if (!x.done && t >= x.at) { x.done = 1; x.f(); }
      for (const s of S.st) s.paint(ic, t, S);
      const k = 1 - ss(END - OUT, END, t), pa = ss(0, IN, t) * k;
      c.clearRect(0, 0, W, H);
      const z = 1 + 0.025 * cl(t / END); c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); // 아주 천천히 다가온다
      // 2026-12-15 사용자: 화면을 가리지 않는다. 종이는 연출 자리에만 옅게 번지고 바깥은 싸움 장면 그대로
      { const vr = R * 0.8, g = c.createRadialGradient(S.cx, S.cy, vr * 0.15, S.cx, S.cy, vr); g.addColorStop(0, 'rgba(236,227,207,1)'); g.addColorStop(1, 'rgba(236,227,207,0)'); c.globalAlpha = (o.paper || 0.42) * pa; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
      hc.globalCompositeOperation = 'source-over'; hc.clearRect(0, 0, hw, hh); hc.drawImage(ink, 0, 0, hw, hh); hc.globalCompositeOperation = 'source-in'; hc.fillStyle = '#ece3cf'; hc.fillRect(0, 0, hw, hh);
      c.globalAlpha = 0.55 * k; c.drawImage(halo, 0, 0, W, H); c.globalAlpha = 1;
      for (const g of S.glows) { const u = (t - g.t) / g.life; if (u < 0 || u > 1) continue; const a = Math.sin(Math.PI * Math.min(1, u * 1.4)) * 0.8 * k, gr = c.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r); gr.addColorStop(0, `rgba(255,222,150,${a})`); gr.addColorStop(1, 'rgba(255,222,150,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = gr; c.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2); c.restore(); } // 꽃 뒤에 차오르는 따뜻한 빛
      for (const b of S.blots) drawBlot(c, b, t, k * INKA * (b.end ? 1 - ss(b.end, b.end + 0.3, t) : 1));
      for (const q of S.cracks) { if (t < q.t) continue; const a = Math.min(1, (t - q.t) / 0.08) * (1 - ss(q.end - 0.1, q.end + 0.15, t)) * k; if (a <= 0.01) continue; c.globalAlpha = 0.8 * a; c.strokeStyle = '#ece3cf'; c.lineWidth = q.w; c.beginPath(); q.p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } c.globalAlpha = 1; // 마른 먹의 잔금(새 먹이 덮으면 사라진다)
      for (const o of S.orbs) { if (o.drop) { const v = cl((t - o.go) / o.dur); if (t < o.t || v >= 1) continue; const y = o.y1 + (o.y2 - o.y1) * v * v, a = Math.min(1, (t - o.t) / 0.1) * k; c.globalAlpha = 0.9 * a; c.fillStyle = o.col || S.dropCol || INK; c.beginPath(); c.ellipse(o.x, y, o.s * 0.75, o.s * (1 + v * 0.8), 0, 0, TAU); c.fill(); c.globalAlpha = 1; continue; } if (t < o.t) continue; const v = cl((t - o.go) / o.dur), e = v * v * (3 - 2 * v); if (v >= 1) continue; const a = Math.min(1, (t - o.t) / 0.2) * k;
        for (let j = 4; j >= 0; j--) { const ee = Math.max(0, e - j * 0.035), rr = o.r0 * (1 - ee), aa = o.an + ee * 2.2, x = S.cx + Math.cos(aa) * rr, y = S.cy + Math.sin(aa) * rr, sz = o.s * (1 - 0.15 * j) * (1 - 0.4 * e), g = c.createRadialGradient(x, y, 0, x, y, sz);
          g.addColorStop(0, `rgba(21,18,15,${(j ? 0.18 : 0.9) * a})`); g.addColorStop(0.6, `rgba(21,18,15,${(j ? 0.1 : 0.55) * a})`); g.addColorStop(1, 'rgba(21,18,15,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, sz, 0, TAU); c.fill(); if (v <= 0) break; } } // 움직이는 먹 기운(뒤로 옅은 꼬리만)
      if (S.gold != null) { const u = t - S.gold; c.save(); c.fillStyle = '#c9a443'; for (let i = 0; i < 26; i++) { const an = hash(i) * TAU, d = R * (0.08 + 0.3 * hash(i + 7)) * eOut(u / 0.5); c.globalAlpha = 0.85 * k; c.save(); c.translate(S.cx + Math.cos(an) * d, S.cy + Math.sin(an) * d); c.rotate(hash(i + 3) * TAU); const sz = 3 + 6 * hash(i + 5); c.fillRect(-sz / 2, -sz / 2, sz, sz * 0.7); c.restore(); } c.restore(); } // 금박 조각
      c.globalAlpha = k * INKA; c.drawImage(ink, 0, 0, W, H); c.globalAlpha = 1;
      for (const d of S.dropsL) drawDrop(c, d, t, k * INKA);
      for (const pt of S.petals) drawPetal(c, pt, t, k, S.acc);
      for (const m of S.motes) { const u = (t - m.t) / m.life; if (u < 0 || u > 1) continue; c.globalAlpha = Math.sin(Math.PI * u) * 0.9 * k; c.fillStyle = m.col || (m.leaf ? '#d9b04a' : '#f0d27a'); if (m.leaf) { c.save(); c.translate(m.x + m.sx * u, m.y + m.vy * u); c.rotate(m.rot + u); c.fillRect(-m.s / 2, -m.s * 0.35, m.s, m.s * 0.7); c.restore(); } else c.fillRect(m.x + m.sx * u - m.s / 2, m.y + m.vy * u - m.s / 2, m.s, m.s); } c.globalAlpha = 1; // 위로 오르는 금빛 티끌
      for (const fl of S.flowers) { const u = (t - fl.at) / 0.18; if (u < 0) continue; plumBlossom(c, fl.x, fl.y, fl.r * (0.6 + 0.4 * eOut(u)), S.acc, cl(u * 2) * 0.95 * k, fl.rot); }
      c.restore();
      S.shake = Math.min(S.shake, [5, 9, 99][TIER]); S.shake *= Math.pow(0.015, dt); ov.style.transform = S.shake > 0.5 ? `translate(${rnd(-S.shake, S.shake)}px,${rnd(-S.shake, S.shake)}px)` : '';
      if (t < END) requestAnimationFrame(frame); else finish(false);
    }
    requestAnimationFrame(frame);
    WAKEFX.last = S;
    return END / SPD;
  }

  // ---------- 경지 고비(삼화취정·오기조원 등) ----------
  // 2026-12-15 사용자: 별 모양 같은 연출이 짜치고 억지다. 도형을 선으로 그려 보이지 말고 먹이 하는 일로 보인다:
  //   삼화취정 = 머리 위에 먹꽃 세 송이가 차례로 번지고 한 붓 원이 셋을 감싼다, 오기조원 = 다섯 먹점이 한가운데로 끌려 들어 한 점이 된다,
  //   천인합일·심검 = 느린 한 붓 원과 옅은 번짐, 임독 = 끊기지 않는 한 획이 몸을 돈다, 환골탈태 = 먹이 갈라진 뒤 새 먹이 덮는다,
  //   마공 = 붉은 먹이 아래에서 치솟는다, 독 = 녹묵이 떨어져 번진다, 금강불괴 = 무거운 네 획과 금박, 강기 = 엇갈린 두 큰 획.
  const M2E = { plum: 'plum', taiji: 'taiji', bagua: 'taiji', snow: 'frost', blood: 'blood', thunder: 'thunder', buddha: 'gold', lotus: 'gold', needle: 'poison' };
  // 2026-12-16 사용자: 세 꽃이 얼룩처럼 보인다. 한 덩이 번짐은 얼룩이다. 꽃 한 송이 = 둥근 붓자국 세 개가 겹쳐 핀 몰골 꽃(사방 잎 금지, 별처럼 보임),
  //   뒤에 따뜻한 빛이 차오르고 금빛 티끌이 위로 오른다(기운이 맺혀 정수리로 모인다). 색은 소속 색, 소속이 없으면 먹.
  function inkFlower(S, x, y, r, at, col) {
    S.glows.push({ x, y, r: r * 2.4, t: at, life: 1.6 });
    const a0 = rnd(0, TAU);
    const inkish = col === '#2b2420'; // 먹 꽃은 담묵(옅은 먹)으로, 짙으면 기호처럼 보인다
    for (let i = 0; i < 3; i++) { const an = a0 + i / 3 * TAU + rnd(-0.35, 0.35), d = r * 0.32, sz = r * rnd(0.55, 0.68); S.ev.push({ at: at + i * 0.07, f: () => S.blot(x + Math.cos(an) * d, y + Math.sin(an) * d, sz, col, inkish ? 0.42 : 0.78, false, 0.86, an) }); }
    S.ev.push({ at: at + 0.3, f: () => S.blot(x, y, r * (inkish ? 0.16 : 0.22), inkish ? '#c9a443' : deepC(col), inkish ? 0.95 : 0.85) }); // 먹 꽃의 속을 먹으로 짙게 하면 구멍처럼 보인다. 금빛 꽃술로
    if (S.leaf) for (let i = 0; i < 14; i++) { const an = rnd(0, TAU), d = r * rnd(0, 0.8); S.motes.push({ x: x + Math.cos(an) * d, y: y + Math.sin(an) * d, t: at + 0.2 + rnd(0, 0.3), life: rnd(1.4, 1.9), vy: -r * rnd(0.05, 0.2), sx: rnd(-1, 1) * r * 0.08, s: rnd(2.5, 5), leaf: 1, rot: rnd(0, TAU) }); } // 꽃 위에 앉는 금박 조각
    for (let i = 0; i < 7; i++) S.motes.push({ x: x + rnd(-r * 0.5, r * 0.5), y: y + rnd(-r * 0.3, r * 0.3), t: at + 0.25 + rnd(0, 0.5), life: rnd(0.8, 1.2), vy: -r * rnd(0.9, 1.6), sx: rnd(-1, 1) * r * 0.3, s: rnd(1.5, 3) });
  }
  const ENSO = (S, r, at, dur, w) => S.add(arcPts(S.cx, S.cy, r, -1.75, -1.75 + TAU * 0.9, 140), { w: w || S.R * 0.07, at, dur, dry: 0.75, press: 'even' });
  const GATE = {
    flower: S => { const R = S.R, P = [[S.cx - R * 0.2, S.cy + R * 0.08], [S.cx + R * 0.2, S.cy + R * 0.08], [S.cx, S.cy - R * 0.16]]; P.forEach(([x, y], i) => inkFlower(S, x, y, R * 0.1, 0.1 + i * 0.3, S.acc)); ENSO(S, R * 0.34, 1.0, 0.8, R * 0.045); },
    youth: S => { const R = S.R; S.ev.push({ at: 0.05, f: () => S.blot(S.cx, S.cy, R * 0.3, null, 0.12, true) }); inkFlower(S, S.cx, S.cy, R * 0.12, 0.4, S.acc); },
    five: S => { const R = S.R; // 2026-12-16: 소용돌이 획이 남으면 바람개비(별)처럼 보인다. 다섯 먹 기운이 움직여 들어가고 자취는 남기지 않는다
      for (let i = 0; i < 5; i++) S.orbs.push({ an: -Math.PI / 2 + i / 5 * TAU, r0: R * 0.34, t: 0.1 + i * 0.12, go: 0.95 + i * 0.04, dur: 0.55, s: R * 0.04 });
      S.ev.push({ at: 1.55, f: () => { S.wash(S.cx, S.cy, R * 0.16, 1); S.blot(S.cx, S.cy, R * 0.06, null, 0.9); S.shake = 10; } }); }, // 다섯 기운이 끌려 들어 한 점이 된다
    heaven: S => { const R = S.R; S.ev.push({ at: 0.05, f: () => S.blot(S.cx, S.cy, R * 0.42, null, 0.12, true) }); ENSO(S, R * 0.38, 0.2, 1.5, R * 0.08); S.ev.push({ at: 1.9, f: () => S.dot(S.cx, S.cy - R * 0.02, R * 0.03) }); },
    calm: S => { const R = S.R; ENSO(S, R * 0.36, 0.15, 1.3, R * 0.045); S.ev.push({ at: 0.6, f: () => S.blot(S.cx, S.cy + R * 0.5, R * 0.3, S.acc, 0.3, true, 0.18) }); },
    meridian: S => { const R = S.R, pts = Array.from({ length: 161 }, (_, i) => { const th = Math.PI / 2 + i / 160 * TAU * 0.96; return [S.cx + Math.cos(th) * R * 0.2, S.cy - Math.sin(th) * R * 0.36]; }); // 2026-12-16: 8자처럼 꼬인 선은 숫자로 읽힌다. 한 붓으로 몸을 한 바퀴 도는 긴 고리(독맥으로 올라 임맥으로 내려온다)
      S.add(pts, { w: R * 0.05, at: 0.15, dur: 1.2, dry: 0.7, press: 'even' }); S.ev.push({ at: 1.4, f: () => { S.blot(S.cx, S.cy - R * 0.36, R * 0.05, S.acc, 0.85); S.blot(S.cx, S.cy + R * 0.36, R * 0.05, S.acc, 0.85); } }); },
    bone: S => { const R = S.R; // 2026-12-16: 갈라지는 선·사방 튀김(거미·별처럼 보임)은 쓰지 않는다. 묵은 먹이 조각나 아래로 떨어지며 사라지고, 빛 속에서 새 먹이 번진다
      S.ev.push({ at: 0.1, f: () => { const b = S.blot(S.cx, S.cy, R * 0.24, '#4a423a', 0.75, false, 0.95); S.blots[S.blots.length - 1].end = 0.75; } });
      for (let i = 0; i < 40; i++) { const an = rnd(0, TAU), d = R * 0.22 * Math.sqrt(Math.random()); S.motes.push({ x: S.cx + Math.cos(an) * d, y: S.cy + Math.sin(an) * d, t: 0.6 + rnd(0, 0.25), life: rnd(0.7, 1.0), vy: R * rnd(0.12, 0.3), sx: rnd(-1, 1) * R * 0.05, s: rnd(3, 7), col: '#3a332c', leaf: 1, rot: rnd(0, TAU) }); }
      S.glows.push({ x: S.cx, y: S.cy, r: R * 0.45, t: 0.75, life: 1.3 });
      S.ev.push({ at: 0.85, f: () => { S.wash(S.cx, S.cy, R * 0.2, 1); S.shake = 10; } }); },
    demon: S => { const R = S.R; for (let i = 0; i < 6; i++) { const x = S.cx + (i - 2.5) * R * 0.12, h = R * (0.45 + 0.2 * Math.sin(i * 1.7)); S.add(bez([x, S.by], [x + rnd(-R * 0.08, R * 0.08), S.by - (S.by - S.cy) * 0.35], [x + rnd(-R * 0.12, R * 0.12), S.cy + h * 0.2], [x + rnd(-R * 0.05, R * 0.05), S.cy - h * 0.6], 40), { w: R * 0.045, at: 0.15 + i * 0.08, dur: 0.5, dry: 0.9, press: 'flick', col: i % 2 ? S.acc : null }); }
      S.ev.push({ at: 0.9, f: () => { S.blot(S.cx, S.cy - R * 0.1, R * 0.2, S.acc, 0.6, true); S.blot(S.cx, S.cy - R * 0.1, R * 0.09, S.acc, 0.85); S.shake = 12; } }); }, // 가운데 튀김은 사방 가시처럼 보여 번짐만
    poison: S => { const R = S.R; for (let i = 0; i < 3; i++) { const x = S.cx + (i - 1) * R * 0.22, y1 = S.cy + R * (0.05 + 0.1 * (i % 2)), at = 0.1 + i * 0.25; // 2026-12-20: 바늘 같은 세로 획 대신 녹묵 방울이 떨어져 번진다
      S.orbs.push({ drop: 1, col: S.acc, x, y1: S.cy - R * 0.5, y2: y1, t: at, go: at + 0.05, dur: 0.35, s: R * 0.024 }); S.ev.push({ at: at + 0.4, f: () => { S.blot(x, y1, R * 0.12, S.acc, 0.65); S.blot(x, y1, R * 0.2, S.acc, 0.3, true, 0.8); } }); } },
    iron: S => { const R = S.R; S.add(arcPts(S.cx, S.cy, R * 0.3, -1.75, -1.75 + TAU * 0.93, 140), { w: R * 0.14, at: 0.15, dur: 1.1, dry: 0.5, press: 'heavy' }); S.ev.push({ at: 1.3, f: () => { S.gold = S.now; S.shake = 14; S.drops(S.cx, S.cy - R * 0.3, 10, null, null, R * 0.2); } }); }, // 금강불괴: 아주 무겁게 눌러 그은 굵은 원과 금박
    awaken: S => { const R = S.R, bx = S.cx - R * 0.28, by = S.cy + R * 0.36; // 2026-12-20: 납작한 물결은 눈처럼 읽혔다. 각성 = 사군자의 난: 한 뿌리에서 잎 몇 줄기가 휘며 뻗어 오르고(가늘게-굵게-가늘게), 끝에 꽃 한 송이가 맺힌다
      const leaf = (an, len, bend, at, w) => { const ex = bx + Math.cos(an) * len, ey = by + Math.sin(an) * len, nx = -Math.sin(an) * bend * len, ny = Math.cos(an) * bend * len;
        S.add(bez([bx, by], [bx + (ex - bx) * 0.33 + nx, by + (ey - by) * 0.33 + ny], [bx + (ex - bx) * 0.7 + nx * 0.6, by + (ey - by) * 0.7 + ny * 0.6], [ex, ey], 60), { w, at, dur: 0.45, dry: 0.7, press: 'leaf' }); };
      leaf(-0.85, R * 0.95, -0.32, 0.1, R * 0.03); leaf(-1.3, R * 0.68, 0.3, 0.3, R * 0.026); leaf(-0.4, R * 0.58, -0.22, 0.45, R * 0.022); leaf(-1.95, R * 0.32, 0.18, 0.6, R * 0.018); // 한쪽으로 쏠려 휘는 잎(대칭이면 사람·글자처럼 보인다)
      S.ev.push({ at: 1.0, f: () => { const x = bx + R * 0.1, y = by - R * 0.24; const ia = S.acc === '#2b2420' ? 0.45 : 1; S.blot(x, y, R * 0.05, S.acc, 0.8 * ia, false, 0.7, -0.4); S.blot(x + R * 0.03, y - R * 0.02, R * 0.04, S.acc, 0.7 * ia, false, 0.6, 0.6); S.blot(x, y, R * 0.012, '#c9a443', 0.95); } });
      S.glows.push({ x: bx + R * 0.1, y: by - R * 0.24, r: R * 0.3, t: 1.0, life: 1.2 }); },
    gang: S => { S.myo = '강'; PLAN.sword(S); S.add(diag(S, 0.5, S.R * 1.3, 0, -0.08), { w: S.R * 0.1, at: 0.6, dur: 0.22, dry: 0.75, hook: S.impact }); },
  };
  const EMBLEM = { plum: 'sword', taiji: 'staff', bagua: 'staff', buddha: 'staff', lotus: 'staff', snow: 'sword', blood: 'claw', needle: 'hidden', blade: 'saber', thunder: 'sword', cloud: 'palm', smoke: 'palm', sword: 'sword' };
  function INKGATE(kind, theme, opts) {
    opts = opts || {}; theme = theme || {}; const m = theme.m || 'sword';
    const elem = kind === 'demon' ? 'blood' : kind === 'poison' ? 'poison' : GATE[kind] ? null : (M2E[m] || null);
    const yel = /^#[0-9a-f]{6}$/i.test(theme.c1 || '') && yellowish(theme.c1), leaf = yel && /buddha|lotus/.test(m), none = yel && !leaf; // 불문(소림 등)의 노랑은 금박 꽃, 소속 없는 노랑은 먹 // 노란 계열(소속 없음·소림)은 가라앉히면 겨자색 얼룩이 된다. 먹으로 그리고 금빛은 빛과 티끌이 맡는다
    const acc = kind === 'demon' ? ACC.blood : kind === 'poison' ? ACC.poison : leaf ? '#b8892a' : none ? '#2b2420' : /^#[0-9a-f]{6}$/i.test(theme.c1 || '') ? deep(theme.c1) : null;
    return run({ speed: Math.max(0.25, opts.speed || 1), ts: 1.25, elem, acc, myo: '강', hold: 0.6, paper: 0.55, anchor: opts.anchor, leaf, scale: GATE[kind] && kind !== 'gang' ? 1 : 0.7, onEnd: opts.onEnd,
      plan: S => { if (GATE[kind]) GATE[kind](S); else { (PLAN[EMBLEM[m]] || PLAN.sword)(S); accent(S); } } });
  }
  window.INKGATE = INKGATE;
  window.WAKEFX = WAKEFX;
  WAKEFX.weaponOf = weaponOf; WAKEFX.elemOf = elemOf; WAKEFX.STYLES = Object.keys(PLAN);
})();
