// 싸움 중 깨달음 연출(2026-12-15 다시 씀). 사용자: 「매화면 꽃잎 같은 걸로」는 매화검법 얘기였지 다 꽃잎 쓰라는 말이 아니다,
// 개성이 하나도 없다, 선만 그어 놓아서 알아보기 힘들다, 한두 개로 끝낼 생각 없다.
// 그래서 연출은 「내가 쓰는 무공」에서 출발한다. 무공이 만 개가 넘으므로 두 겹으로 고른다:
//   1) 병기 갈래가 몸놀림을 정한다 — 검은 화면을 가르는 검광, 도는 무겁게 내려찍는 도강과 갈라지는 땅, 권은 뚫리는 충격,
//      장은 앞으로 밀려 나오는 거대한 손바닥, 지는 한 점을 꿰는 지풍, 조는 찢고 지나가는 손톱자국, 창은 나선으로 파고드는 찌르기,
//      봉·편은 휘도는 원, 암기는 사방에서 쏟아지는 침, 각은 올려 차는 반달, 음공은 울리는 파문.
//   2) 무공 이름·오행·속성이 기운을 정한다 — 매화(꽃잎), 뇌(번개), 빙설(서리·얼음 결정), 혈·마공(핏빛 안개), 화염(불꽃·불티),
//      독(독무), 태극(음양의 원), 금강·불문(금빛 후광), 바람, 물, 흙. 없으면 내 소속 색의 맑은 기.
// 묘리는 박자를 정한다: 쾌 = 여러 번 빠르게, 강 = 한 번 크게·세게 흔들림, 중 = 느리고 무겁게 짓누름, 유 = 휘어 흐름,
//   변 = 방향이 꺾임, 환 = 잔상이 겹침, 수읽기 = 시간이 멎은 뒤 한 줄기. 돈오는 더 크고 길며 마지막에 빛이 화면을 덮는다.
// 글자는 띄우지 않는다(무엇을 깨쳤는지는 끝난 뒤 싸움 기록에 한 줄).
(function () {
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const eOut = t => 1 - Math.pow(1 - cl(t), 3), eIn = t => Math.pow(cl(t), 3), eio = t => (t = cl(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const bell = (t, a, b) => t < a ? 0 : t > b ? 0 : Math.sin(Math.PI * (t - a) / (b - a));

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
    if (/혈|수라|마라|혈마|흑살|사혼|귀왕|천마/.test(n) || f.demonic) return 'blood';
    if (/염|열양|화염|성화|열화|양강|흑염|적화|열응|구양|광명/.test(n) || f.wx === '화') return 'fire';
    if (/금강|나한|반야|대비|항마|보리|여래|달마|밀종|진언|불|연화|복마/.test(n)) return 'gold';
    if (/풍|회풍|광풍|질풍|선풍|송풍/.test(n)) return 'wind';
    if (/수룡|노도|탁랑|파도|풍랑|분수|창해|해/.test(n) || f.wx === '수') return 'water';
    if (/산|석|태산|개산|암|토/.test(n) || f.wx === '토') return 'earth';
    if (/북두|칠성|천강|성좌|유성|낙성|성검|칠살/.test(n)) return 'star';
    if (/월|명월|만월|달빛|월녀|월광/.test(n)) return 'moon';
    if (/운|학|청운|자운|구름/.test(n)) return 'cloud';
    return null;
  }
  // 기운별 색: [가장 밝은 심, 주색, 짙은 가장자리]
  const ECOL = {
    plum: ['#fff3f6', '#ff7fa6', '#c22a57'], taiji: ['#ffffff', '#dfe8ff', '#1c2536'], thunder: ['#ffffff', '#8fd8ff', '#5b4bff'],
    frost: ['#ffffff', '#bdefff', '#4aa8e0'], poison: ['#f4ffe0', '#8ee04a', '#5a1f8a'], blood: ['#ffe6e0', '#ff3b3b', '#5e0010'],
    fire: ['#fff6d8', '#ffa040', '#c8200a'], gold: ['#fffbe8', '#ffd45e', '#b07812'], wind: ['#f4fffb', '#9ff0d2', '#2f9a7c'],
    water: ['#f2fbff', '#7cc8ff', '#1b5fae'], star: ['#ffffff', '#c8d8ff', '#3a4a9a'], moon: ['#fffef4', '#e8e6ff', '#6c6a9a'], cloud: ['#ffffff', '#e8f2ff', '#8aa0c0'], earth: ['#fff4e2', '#e0b070', '#6e4a22'],
  };
  const hex = h => /^#[0-9a-f]{6}$/i.test(h || '');
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
  function colorsOf(elem, theme) {
    if (ECOL[elem]) return ECOL[elem];
    const c1 = theme && hex(theme.c1) ? theme.c1 : '#cfe2ff';
    return ['#ffffff', mix(c1, '#ffffff', 0.25), mix(c1, '#000000', 0.45)];
  }

  // ---------- 공용 그리기 ----------
  const SPR = {};
  function sprite(col) { // 부드러운 빛 덩이
    if (SPR[col]) return SPR[col]; const s = 64, c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d');
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, rgba(col, 1)); g.addColorStop(0.25, rgba(col, 0.55)); g.addColorStop(1, rgba(col, 0));
    x.fillStyle = g; x.fillRect(0, 0, s, s); return SPR[col] = c;
  }
  // 끝이 가늘고 가운데가 두꺼운 칼빛(채운 초승달). 중심 (cx,cy) 반지름 r, a0→a1, 최대 두께 w. p: 머리가 어디까지 왔나(0~1), tail: 꼬리가 어디서 사라지나
  function crescent(c, cx, cy, r, a0, a1, w, p, tail, cols, alpha) {
    if (alpha <= 0.01 || p <= tail || w <= 0) return; const N = 56, out = [], inn = [];
    for (let i = 0; i <= N; i++) {
      const v = i / N, u = tail + (p - tail) * v, a = a0 + (a1 - a0) * u;
      const k = Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.85 + 0.08)), 0.8) * (0.25 + 0.75 * v); // 머리 쪽이 두껍고 꼬리로 가늘어진다
      out.push([cx + Math.cos(a) * (r + w * 0.06), cy + Math.sin(a) * (r + w * 0.06)]); inn.push([cx + Math.cos(a) * (r - w * k), cy + Math.sin(a) * (r - w * k)]);
    }
    const shape = () => { c.beginPath(); c.moveTo(out[0][0], out[0][1]); for (const q of out) c.lineTo(q[0], q[1]); for (let i = inn.length - 1; i >= 0; i--) c.lineTo(inn[i][0], inn[i][1]); c.closePath(); };
    const g = c.createRadialGradient(cx, cy, Math.max(0, r - w), cx, cy, r + w * 0.08);
    g.addColorStop(0, rgba(cols[2], 0)); g.addColorStop(0.45, rgba(cols[2], 0.35)); g.addColorStop(0.8, rgba(cols[1], 0.9)); g.addColorStop(0.93, rgba(cols[0], 1)); g.addColorStop(1, rgba(cols[0], 0.2));
    c.save(); c.globalCompositeOperation = 'lighter';
    c.filter = `blur(${Math.max(4, w * 0.35)}px)`; c.globalAlpha = alpha * 0.8; shape(); c.fillStyle = cols[1]; c.fill(); c.filter = 'none';
    c.globalAlpha = alpha; shape(); c.fillStyle = g; c.fill();
    // 날 끝의 흰 선(가장 밝은 곳)
    c.globalAlpha = alpha; c.strokeStyle = cols[0]; c.lineWidth = Math.max(1.2, w * 0.05); c.lineCap = 'round'; c.beginPath(); out.forEach((q, i) => { const v = i / N; if (v < 0.15) return; i && v > 0.15 ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke();
    c.restore();
  }
  // 곧은 칼빛: 아주 큰 원의 호로 그린다(같은 칼빛 질감). 휜 정도 bow(0이면 거의 곧음)
  function slashLine(c, x0, y0, x1, y1, w, p, tail, cols, alpha, bow) {
    const L = Math.hypot(x1 - x0, y1 - y0), Rr = L * (bow ? 0.9 / bow : 2.6), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, h = Math.sqrt(Math.max(0, Rr * Rr - L * L / 4));
    const cx = mx + nx * h, cy = my + ny * h; let a0 = Math.atan2(y0 - cy, x0 - cx), a1 = Math.atan2(y1 - cy, x1 - cx); if (a1 - a0 > Math.PI) a1 -= TAU; if (a0 - a1 > Math.PI) a1 += TAU;
    crescent(c, cx, cy, Rr, a0, a1, w, p, tail, cols, alpha);
  }
  function glow(c, x, y, s, col, a) { if (a <= 0.003 || s <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.drawImage(sprite(col), x - s, y - s, s * 2, s * 2); c.restore(); }
  function ring(c, x, y, r, w, col, a) { if (a <= 0.01 || r <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.shadowColor = col; c.shadowBlur = w * 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.restore(); }
  // 번개(갈라지는 줄기)
  function bolt(c, x0, y0, x1, y1, cols, a, seed, w) {
    if (a <= 0.01) return; let s = seed; const R = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const seg = (ax, ay, bx, by, d, ww) => { const pts = [[ax, ay]], n = 7; for (let i = 1; i < n; i++) { const u = i / n, L = Math.hypot(bx - ax, by - ay); pts.push([ax + (bx - ax) * u + (R() - 0.5) * L * 0.22, ay + (by - ay) * u + (R() - 0.5) * L * 0.22]); } pts.push([bx, by]);
      for (const [col, lw, al] of [[cols[2], ww * 5, 0.35], [cols[1], ww * 2, 0.8], [cols[0], ww * 0.8, 1]]) { c.globalAlpha = a * al; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }
      if (d < 2) for (let i = 2; i < n; i += 2) if (R() < 0.55) { const q = pts[i], an = Math.atan2(by - ay, bx - ax) + (R() - 0.5) * 1.6, L = Math.hypot(bx - ax, by - ay) * 0.3; seg(q[0], q[1], q[0] + Math.cos(an) * L, q[1] + Math.sin(an) * L, d + 1, ww * 0.55); } };
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round'; seg(x0, y0, x1, y1, 0, w || 2.5); c.restore();
  }
  // 매화 꽃잎(채운 다섯 잎 중 한 잎)
  function plumPetal(c, x, y, s, rot, a, cols) {
    if (a <= 0.01) return; c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a;
    const g = c.createLinearGradient(0, 0, 0, -s); g.addColorStop(0, cols[0]); g.addColorStop(0.5, cols[1]); g.addColorStop(1, cols[2]);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-s * 0.7, -s * 0.25, -s * 0.6, -s, 0, -s * 0.9); c.bezierCurveTo(s * 0.6, -s, s * 0.7, -s * 0.25, 0, 0); c.fill(); c.restore();
  }
  function plumFlower(c, x, y, r, rot, a, cols) {
    if (a <= 0.01) return; for (let i = 0; i < 5; i++) plumPetal(c, x, y, r, rot + i / 5 * TAU, a, cols);
    c.save(); c.globalAlpha = a; c.fillStyle = '#8a1030'; c.beginPath(); c.arc(x, y, r * 0.16, 0, TAU); c.fill();
    c.strokeStyle = '#ffe9a0'; c.lineWidth = Math.max(0.8, r * 0.03); c.fillStyle = '#ffd860';
    for (let i = 0; i < 10; i++) { const an = rot + i / 10 * TAU, l = r * (0.32 + 0.08 * (i % 2)); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); c.stroke(); c.beginPath(); c.arc(x + Math.cos(an) * l, y + Math.sin(an) * l, r * 0.045, 0, TAU); c.fill(); }
    c.restore();
  }
  function snowflake(c, x, y, s, rot, a, col) {
    if (a <= 0.01) return; c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a; c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = Math.max(1, s * 0.12);
    for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s); c.moveTo(0, -s * 0.5); c.lineTo(-s * 0.28, -s * 0.75); c.moveTo(0, -s * 0.5); c.lineTo(s * 0.28, -s * 0.75); c.stroke(); }
    c.restore();
  }
  function shard(c, x, y, s, rot, a, cols) { // 얼음 조각·돌 조각
    if (a <= 0.01) return; c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a; const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[2]);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -s); c.lineTo(s * 0.4, -s * 0.1); c.lineTo(s * 0.15, s * 0.8); c.lineTo(-s * 0.35, s * 0.2); c.closePath(); c.fill(); c.restore();
  }
  function hand(c, s) { // 손바닥 하나(원점이 손바닥 가운데, 손가락이 위). 하나의 면으로 이어진 실루엣
    const cap = (x, y, w, l, an) => { c.save(); c.translate(x * s, y * s); c.rotate(an); const r = w * s, h = l * s; c.moveTo(-r, 0); c.lineTo(-r, -h + r); c.arc(0, -h + r, r, Math.PI, 0); c.lineTo(r, 0); c.arc(0, 0, r, 0, Math.PI); c.restore(); };
    c.beginPath(); c.moveTo(s * 0.44, s * 0.1); c.ellipse(0, s * 0.12, s * 0.44, s * 0.5, 0, 0, TAU);
    cap(-0.31, -0.2, 0.095, 0.55, -0.12); cap(-0.105, -0.25, 0.1, 0.72, -0.03); cap(0.11, -0.24, 0.1, 0.68, 0.04); cap(0.31, -0.16, 0.09, 0.5, 0.15); cap(-0.38, 0.22, 0.1, 0.5, -1.0);
  }
  function taiji(c, x, y, r, rot, a, cols) {
    if (a <= 0.01) return; c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a;
    c.fillStyle = cols[0]; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); c.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true); c.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2); c.fill();
    c.fillStyle = cols[2]; c.beginPath(); c.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5); c.arc(0, -r / 2, r / 2, -Math.PI / 2, Math.PI / 2, true); c.arc(0, r / 2, r / 2, -Math.PI / 2, Math.PI / 2); c.fill();
    c.fillStyle = cols[2]; c.beginPath(); c.arc(0, -r / 2, r * 0.13, 0, TAU); c.fill(); c.fillStyle = cols[0]; c.beginPath(); c.arc(0, r / 2, r * 0.13, 0, TAU); c.fill();
    c.restore();
  }

  // ---------- 입자 ----------
  function Parts() { this.l = []; }
  Parts.prototype.add = function (o) { o.life = 0; o.rot = o.rot || rnd(0, TAU); o.vr = o.vr || 0; this.l.push(o); };
  Parts.prototype.run = function (c, dt) {
    for (let i = this.l.length - 1; i >= 0; i--) {
      const p = this.l[i]; p.life += dt; if (p.life > p.max) { this.l.splice(i, 1); continue; }
      p.vx *= p.drag || 1; p.vy = p.vy * (p.drag || 1) + (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.wob) p.x += Math.sin(p.life * 3 + p.rot) * p.wob * dt;
      const u = p.life / p.max, a = (p.a || 1) * (u < 0.15 ? u / 0.15 : 1 - Math.pow((u - 0.15) / 0.85, 2));
      if (p.t === 'petal') plumPetal(c, p.x, p.y, p.s, p.rot, a, p.cols);
      else if (p.t === 'snow') snowflake(c, p.x, p.y, p.s, p.rot, a, p.col);
      else if (p.t === 'shard') shard(c, p.x, p.y, p.s, p.rot, a, p.cols);
      else if (p.t === 'needle') { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.strokeStyle = p.col; c.lineWidth = p.s; c.lineCap = 'round'; const L = Math.hypot(p.vx, p.vy) * 0.035 + 6; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx / Math.hypot(p.vx, p.vy || 1) * L, p.y - p.vy / Math.hypot(p.vx, p.vy || 1) * L); c.stroke(); c.restore(); }
      else if (p.t === 'smoke') { c.save(); c.globalAlpha = a * 0.5; c.drawImage(sprite(p.col), p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); c.restore(); p.s *= 1 + dt * 0.6; }
      else glow(c, p.x, p.y, p.s, p.col, a);
    }
  };

  // ---------- 장면 ----------
  // 각 갈래 함수: (S, t) — t는 「본 장면」 안의 초(0~DUR). S에 화면·색·묘리·입자가 들어 있다. 충격 순간에는 S.hit(세기) 를 부른다.
  const STYLE = {};
  // 검: 화면을 가르는 검광. 쾌 = 가는 칼빛이 여러 번 교차, 강 = 한 줄이 화면 끝에서 끝까지, 중 = 느리고 두꺼운 한 줄, 유 = 휘는 호,
  // 변 = 꺾이며 세 번, 환 = 같은 칼이 잔상으로 겹침, 수읽기 = 점 하나가 빛나다 한 줄
  STYLE.sword = {
    plan(S) {
      const { W, H, cx, cy, myo } = S, D = Math.hypot(W, H) * 0.6, cuts = [];
      const line = (an, off, at, dur, w) => { const nx = -Math.sin(an), ny = Math.cos(an); cuts.push({ k: 'l', x0: cx - Math.cos(an) * D + nx * off, y0: cy - Math.sin(an) * D + ny * off, x1: cx + Math.cos(an) * D + nx * off, y1: cy + Math.sin(an) * D + ny * off, at, dur, w }); };
      const arc = (r, a0, a1, at, dur, w, ox, oy) => cuts.push({ k: 'a', cx: cx + (ox || 0), cy: cy + (oy || 0), r, a0, a1, at, dur, w });
      const R = Math.min(W, H);
      if (myo === '쾌') for (let i = 0; i < 7; i++) line(rnd(-0.9, 0.9) + (i % 2 ? Math.PI / 2 : 0) * 0.5, rnd(-R * 0.18, R * 0.18), 0.12 + i * 0.085, 0.16, R * 0.05);
      else if (myo === '강') line(-0.42, 0, 0.25, 0.22, R * 0.17);
      else if (myo === '중') line(-0.2, 0, 0.2, 0.55, R * 0.22);
      else if (myo === '유') { arc(R * 0.36, -2.6, 0.2, 0.15, 0.45, R * 0.12); arc(R * 0.3, 0.6, 3.2, 0.5, 0.45, R * 0.1); }
      else if (myo === '변') { line(-0.6, -R * 0.08, 0.12, 0.15, R * 0.08); line(0.7, R * 0.05, 0.32, 0.15, R * 0.08); line(-1.45, 0, 0.52, 0.18, R * 0.12); }
      else if (myo === '환') for (let i = 0; i < 4; i++) arc(R * (0.34 + i * 0.03), -2.4 + i * 0.12, 0.1 + i * 0.12, 0.15 + i * 0.07, 0.4, R * 0.1, i * 18, -i * 12);
      else if (myo === 'read') line(-0.35, 0, 0.75, 0.16, R * 0.08);
      else line(-0.5, 0, 0.25, 0.3, R * 0.12);
      if (S.dono) { line(0.5, 0, 0.9, 0.25, R * 0.16); arc(R * 0.42, -3, 0.2, 1.05, 0.4, R * 0.16); }
      S.cuts = cuts;
    },
    draw(S, c, t) {
      for (const k of S.cuts) {
        const u = (t - k.at) / k.dur; if (u < -0.6 && S.myo !== 'read') continue; const ph = myoPh(S, k);
        if (u < 0 && S.myo === 'read') { const v = cl(t / k.at); glow(c, S.cx, S.cy, 8 + 70 * v, S.cols[1], 0.4 + 0.6 * v); ring(c, S.cx, S.cy, 160 * (1 - v) + 12, 1.5, S.cols[0], 0.7 * v); continue; }
        if (u < 0) { // 겨누는 순간: 지날 길에 가는 빛
          if (k.k === 'l') slashLine(c, k.x0, k.y0, k.x1, k.y1, 1.5, 1, 0, S.cols, 0.25 * (1 + u / 0.6)); continue; }
        if (!k.fired && u >= 0.5) { k.fired = 1; S.hit(S.myo === '강' || S.myo === '중' ? 1 : 0.45, k.k === 'l' ? { x: (k.x0 + k.x1) / 2, y: (k.y0 + k.y1) / 2, an: Math.atan2(k.y1 - k.y0, k.x1 - k.x0) } : null); }
        const p = eOut(u), tail = eIn((u - 0.35) / 1.6), a = 1 - cl((u - 1.3) / 1.2);
        if (k.k === 'l') slashLine(c, k.x0, k.y0, k.x1, k.y1, k.w * ph, p, tail, S.cols, a);
        else crescent(c, k.cx, k.cy, k.r, k.a0, k.a1, k.w * ph, p, tail, S.cols, a);
        if (u < 1 && k.k === 'l') { const hx = k.x0 + (k.x1 - k.x0) * p, hy = k.y0 + (k.y1 - k.y0) * p; glow(c, hx, hy, k.w * 2.5, S.cols[0], 1); if (Math.random() < 0.8) S.P.add({ x: hx, y: hy, vx: rnd(-300, 300), vy: rnd(-300, 300), drag: 0.9, max: rnd(0.3, 0.6), s: rnd(3, 6), col: S.cols[1] }); }
      }
    },
  };
  // 도: 무거운 반달 도강이 위에서 아래로 내려찍고, 바닥이 갈라지며 흙먼지와 불티
  STYLE.saber = {
    plan(S) {
      const R = Math.min(S.W, S.H), n = S.myo === '쾌' ? 3 : S.myo === '변' ? 2 : 1, cuts = [], heavy = S.myo === '강' || S.myo === '중';
      for (let i = 0; i < n; i++) { const sx = i % 2 ? -1 : 1; cuts.push({ x0: S.cx - sx * R * 0.75, y0: S.cy - R * 0.62, x1: S.cx + sx * R * 0.55, y1: S.cy + R * 0.55, at: 0.15 + i * 0.22, dur: S.myo === '중' ? 0.45 : 0.24, w: R * (heavy ? 0.34 : 0.22) * (n > 1 ? 0.75 : 1), bow: sx * 0.55 }); }
      if (S.dono) cuts.push({ x0: S.cx - R * 0.9, y0: S.cy - R * 0.7, x1: S.cx + R * 0.7, y1: S.cy + R * 0.6, at: 0.95, dur: 0.3, w: R * 0.42, bow: 0.6 });
      S.cuts = cuts;
    },
    draw(S, c, t) {
      for (const k of S.cuts) {
        const u = (t - k.at) / k.dur; if (u < 0) continue;
        if (!k.fired && u >= 0.9) { k.fired = 1; S.hit(1.2, { x: k.x1, y: k.y1, an: Math.atan2(k.y1 - k.y0, k.x1 - k.x0) }); S.crack(k.x1, Math.min(S.H * 0.92, k.y1 + 20), 7); for (let i = 0; i < 26; i++) S.P.add({ t: 'smoke', x: k.x1 + rnd(-S.W * 0.2, S.W * 0.2), y: Math.min(S.H * 0.92, k.y1 + 30), vx: rnd(-160, 160), vy: rnd(-110, -20), max: rnd(0.8, 1.4), s: rnd(30, 70), col: S.elem === 'earth' || !S.elem ? '#8a6a48' : S.cols[2], drag: 0.96, a: 0.55 }); for (let i = 0; i < 30; i++) { const an = rnd(-Math.PI, 0), v = rnd(300, 900); S.P.add({ x: k.x1, y: k.y1, vx: Math.cos(an) * v, vy: Math.sin(an) * v, g: 1400, drag: 0.97, max: rnd(0.4, 0.9), s: rnd(3, 6), col: '#ffcf80' }); } }
        slashLine(c, k.x0, k.y0, k.x1, k.y1, k.w, eOut(u), eIn((u - 0.6) / 2.2), S.cols, 1 - cl((u - 1.6) / 2), Math.abs(k.bow));
      }
      drawCracks(S, c, t);
    },
  };
  // 권: 주먹이 닿은 자리가 뚫린다 — 가운데 구멍처럼 터지는 충격파 고리, 방사형 금, 바깥으로 날리는 기운
  STYLE.fist = {
    plan(S) { const R = Math.min(S.W, S.H), n = S.myo === '쾌' ? 6 : S.myo === '변' ? 3 : S.myo === '환' ? 4 : 1; S.hits = [];
      for (let i = 0; i < n; i++) S.hits.push({ x: S.cx + (n > 1 ? rnd(-R * 0.3, R * 0.3) : 0), y: S.cy + (n > 1 ? rnd(-R * 0.2, R * 0.2) : 0), at: 0.2 + i * (S.myo === '쾌' ? 0.09 : 0.2), big: n > 1 ? 0.55 : 1, ghost: S.myo === '환' && i > 0 });
      if (S.dono) S.hits.push({ x: S.cx, y: S.cy, at: 1.0, big: 1.5 }); },
    draw(S, c, t) { const R = Math.min(S.W, S.H);
      for (const h of S.hits) { const u = t - h.at; if (u < -0.2) continue;
        if (u < 0) { glow(c, h.x, h.y, R * 0.12 * h.big * (1 + u / 0.2), S.cols[1], 0.9); continue; } // 모이는 힘
        if (!h.fired) { h.fired = 1; S.hit(h.big, { x: h.x, y: h.y }); if (S.elem !== 'taiji') S.crack(h.x, h.y, 9, R * 0.35 * h.big); for (let i = 0; i < 26 * h.big; i++) { const an = rnd(0, TAU), v = rnd(400, 1100) * h.big; S.P.add({ x: h.x, y: h.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, drag: 0.88, max: rnd(0.3, 0.7), s: rnd(4, 9), col: S.cols[1] }); } }
        const a = h.ghost ? 0.45 : 1, e = eOut(u / 0.55);
        ring(c, h.x, h.y, R * 0.06 + R * 0.55 * h.big * e, R * 0.05 * h.big * (1 - e) + 1, S.cols[1], a * (1 - e));
        ring(c, h.x, h.y, R * 0.04 + R * 0.32 * h.big * eOut(u / 0.4), R * 0.02 * h.big + 1, S.cols[0], a * (1 - cl(u / 0.4)));
        // 뚫린 구멍: 가운데가 잠깐 어둡고 둘레가 하얗게
        if (u < 0.5) { c.save(); c.globalAlpha = a * (1 - u / 0.5); c.fillStyle = '#000'; c.beginPath(); c.arc(h.x, h.y, R * 0.05 * h.big * eOut(u / 0.12), 0, TAU); c.fill(); c.restore(); ring(c, h.x, h.y, R * 0.055 * h.big, 3, S.cols[0], a * (1 - u / 0.5)); }
        glow(c, h.x, h.y, R * 0.25 * h.big, S.cols[1], a * (1 - cl(u / 0.6)) * 0.8);
        // 바람 줄기(밀려나가는 기운)
        if (u < 0.6) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = S.cols[1]; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + h.at * 7, r0 = R * 0.1 + R * 0.5 * h.big * eOut(u / 0.6), r1 = r0 + R * 0.12 * h.big; c.globalAlpha = a * 0.5 * (1 - u / 0.6); c.lineWidth = 2; c.beginPath(); c.moveTo(h.x + Math.cos(an) * r0, h.y + Math.sin(an) * r0); c.lineTo(h.x + Math.cos(an) * r1, h.y + Math.sin(an) * r1); c.stroke(); } c.restore(); }
      }
      drawCracks(S, c, t); },
  };
  // 장: 기운으로 된 거대한 손바닥이 앞으로 밀려 나온다(화면 쪽으로 커지며 다가옴). 쾌·환 = 여러 손바닥(천수), 강·중 = 하나가 화면을 덮음
  STYLE.palm = {
    plan(S) { const n = S.myo === '쾌' ? 7 : S.myo === '환' ? 5 : S.myo === '변' ? 3 : 1, R = Math.min(S.W, S.H); S.palms = [];
      for (let i = 0; i < n; i++) S.palms.push({ x: S.cx + (n > 1 ? Math.cos(i / n * TAU + 0.3) * R * 0.28 : 0), y: S.cy + (n > 1 ? Math.sin(i / n * TAU + 0.3) * R * 0.2 : 0), at: 0.1 + i * (S.myo === '쾌' ? 0.07 : 0.16), s: R * (n > 1 ? 0.3 : 0.55), rot: n > 1 ? rnd(-0.5, 0.5) : (S.myo === '유' ? -0.25 : 0), dur: S.myo === '중' ? 0.9 : 0.55 });
      if (S.dono) S.palms.push({ x: S.cx, y: S.cy, at: 0.95, s: R * 0.8, rot: 0, dur: 0.7 }); },
    draw(S, c, t) { const R = Math.min(S.W, S.H);
      for (const p of S.palms) { const u = (t - p.at) / p.dur; if (u < 0) continue;
        if (!p.fired && u >= 0.75) { p.fired = 1; S.hit(p.s > R * 0.4 ? 1.1 : 0.5, { x: p.x, y: p.y }); }
        const sc = 0.25 + 1.0 * eOut(u) + (u > 1 ? (u - 1) * 0.6 : 0), a = u < 0.15 ? u / 0.15 : 1 - cl((u - 0.9) / 0.8);
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(sc, sc); c.globalCompositeOperation = 'lighter';
        c.filter = `blur(${Math.round(p.s * 0.09)}px)`; c.globalAlpha = a * 0.75; hand(c, p.s * 1.04); c.fillStyle = S.cols[1]; c.fill('nonzero');
        c.filter = `blur(${Math.round(p.s * 0.025)}px)`; const g = c.createRadialGradient(0, p.s * 0.1, 0, 0, p.s * 0.1, p.s * 0.9); g.addColorStop(0, rgba(S.cols[0], 0.95)); g.addColorStop(0.45, rgba(S.cols[1], 0.5)); g.addColorStop(1, rgba(S.cols[2], 0.05));
        c.globalAlpha = a * 0.9; hand(c, p.s * 0.92); c.fillStyle = g; c.fill('nonzero'); c.filter = 'none'; c.restore();
        // 손바닥이 밀어내는 바람의 면
        if (u > 0.5 && u < 1.4) ring(c, p.x, p.y, p.s * sc * 0.9 + R * 0.3 * (u - 0.5), 4, S.cols[1], 0.5 * (1 - (u - 0.5) / 0.9));
      } },
  };
  // 지: 손끝 하나의 지풍이 한 점을 꿰뚫는다 — 화면 밖에서 날아든 가는 빛이 점에 박히고 둘레가 작게 터진다. 쾌 = 여러 점
  STYLE.finger = {
    plan(S) { const R = Math.min(S.W, S.H), n = S.myo === '쾌' ? 7 : S.myo === '변' || S.myo === '환' ? 4 : S.dono ? 3 : 1; S.pts = [];
      for (let i = 0; i < n; i++) { const tx = S.cx + (n > 1 ? rnd(-R * 0.3, R * 0.3) : 0), ty = S.cy + (n > 1 ? rnd(-R * 0.2, R * 0.2) : 0), an = S.myo === '변' ? rnd(0, TAU) : rnd(Math.PI * 0.85, Math.PI * 1.15), D = Math.hypot(S.W, S.H) * 0.7;
        S.pts.push({ tx, ty, sx: tx + Math.cos(an) * D, sy: ty + Math.sin(an) * D, at: 0.25 + i * (S.myo === '쾌' ? 0.07 : 0.18), dur: S.myo === '중' ? 0.25 : 0.1 }); } },
    draw(S, c, t) { const R = Math.min(S.W, S.H);
      for (const p of S.pts) { const u = (t - p.at) / p.dur; if (u < -2) continue;
        if (u < 0) { glow(c, p.tx, p.ty, 10 + 20 * (1 + u / 2), S.cols[0], 0.6 * (1 + u / 2)); continue; }
        if (!p.fired && u >= 1) { p.fired = 1; S.hit(0.5, { x: p.tx, y: p.ty }); for (let i = 0; i < 18; i++) { const an = rnd(0, TAU), v = rnd(200, 700); S.P.add({ x: p.tx, y: p.ty, vx: Math.cos(an) * v, vy: Math.sin(an) * v, drag: 0.86, max: rnd(0.2, 0.5), s: rnd(2, 5), col: S.cols[0] }); } }
        slashLine(c, p.sx, p.sy, p.tx, p.ty, R * 0.035, Math.min(1, u), eIn((u - 1) / 2.5), S.cols, 1);
        if (u >= 1) { const v = (u - 1) * p.dur; ring(c, p.tx, p.ty, 6 + R * 0.12 * eOut(v / 0.35), 2.5, S.cols[0], 1 - cl(v / 0.35)); glow(c, p.tx, p.ty, R * 0.06, S.cols[0], 1 - cl(v / 0.9)); c.save(); c.globalAlpha = 1 - cl(v / 1.2); c.fillStyle = '#000'; c.beginPath(); c.arc(p.tx, p.ty, 4, 0, TAU); c.fill(); c.restore(); }
      } },
  };
  // 조: 손톱 넷이 화면을 찢고 지나간다(벌어진 틈에서 빛이 샌다)
  STYLE.claw = {
    plan(S) { const R = Math.min(S.W, S.H), sets = S.myo === '쾌' ? 3 : S.myo === '변' ? 2 : 1; S.rakes = [];
      for (let k = 0; k < sets; k++) { const an = (k % 2 ? 0.75 : -0.85) + rnd(-0.15, 0.15), L = R * 0.75, ox = rnd(-R * 0.12, R * 0.12);
        for (let i = 0; i < 4; i++) { const off = (i - 1.5) * R * 0.07, nx = -Math.sin(an), ny = Math.cos(an); S.rakes.push({ x0: S.cx + ox - Math.cos(an) * L / 2 + nx * off, y0: S.cy - Math.sin(an) * L / 2 + ny * off, x1: S.cx + ox + Math.cos(an) * L / 2 + nx * off, y1: S.cy + Math.sin(an) * L / 2 + ny * off, at: 0.2 + k * 0.25 + i * 0.02, dur: S.myo === '중' ? 0.35 : 0.16, w: R * 0.05 }); } }
      if (S.dono) for (let i = 0; i < 5; i++) S.rakes.push({ x0: S.cx - R * 0.5, y0: S.cy - R * 0.4 + i * R * 0.12, x1: S.cx + R * 0.5, y1: S.cy - R * 0.1 + i * R * 0.12, at: 1.0 + i * 0.02, dur: 0.2, w: R * 0.03 }); },
    draw(S, c, t) { for (const k of S.rakes) { const u = (t - k.at) / k.dur; if (u < 0) continue; if (!k.fired && u >= 0.6) { k.fired = 1; if (k === S.rakes[0] || Math.random() < 0.3) S.hit(0.6, null); }
      // 찢긴 틈: 들쭉날쭉한 가장자리
      const p = eOut(u), a = 1 - cl((u - 2) / 2.5); slashLine(c, k.x0, k.y0, k.x1, k.y1, k.w * myoPh(S, k), p, eIn((u - 0.8) / 3), S.cols, a);
      c.save(); c.globalAlpha = a * 0.8; c.strokeStyle = S.cols[2]; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 12; i++) { const v = i / 12 * p, x = k.x0 + (k.x1 - k.x0) * v, y = k.y0 + (k.y1 - k.y0) * v; const j = (i % 2 ? 1 : -1) * k.w * 0.9; i ? c.lineTo(x - (k.y1 - k.y0) / 400 * j, y + (k.x1 - k.x0) / 400 * j) : c.moveTo(x, y); } c.stroke(); c.restore(); } },
  };
  // 창: 한 점을 향해 나선으로 감기며 파고드는 찌르기. 화면 깊은 곳에서 앞으로 튀어나오는 창끝 별빛
  STYLE.spear = {
    plan(S) { const n = S.myo === '쾌' ? 5 : S.myo === '변' ? 3 : 1, R = Math.min(S.W, S.H); S.thr = []; for (let i = 0; i < n; i++) S.thr.push({ an: n > 1 ? rnd(-0.5, 0.5) + Math.PI : Math.PI + 0.12, at: 0.2 + i * 0.15, dur: S.myo === '중' ? 0.5 : 0.22, oy: n > 1 ? rnd(-R * 0.2, R * 0.2) : 0 }); if (S.dono) S.thr.push({ an: Math.PI, at: 1.0, dur: 0.3, oy: 0, big: 1 }); },
    draw(S, c, t) { const R = Math.min(S.W, S.H);
      for (const k of S.thr) { const u = (t - k.at) / k.dur; if (u < 0) continue; const tx = S.cx + R * 0.15, ty = S.cy + k.oy, sx = tx + Math.cos(k.an) * S.W * 0.8, sy = ty + Math.sin(k.an) * S.W * 0.8;
        if (!k.fired && u >= 1) { k.fired = 1; S.hit(k.big ? 1.2 : 0.7, { x: tx, y: ty }); }
        const p = eOut(u), a = 1 - cl((u - 1.5) / 2); slashLine(c, sx, sy, tx, ty, R * 0.05 * (k.big ? 2 : 1), p, eIn((u - 0.7) / 2.5), S.cols, a);
        // 나선
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = S.cols[1]; c.lineWidth = 2.5; c.globalAlpha = a * 0.8; c.beginPath();
        for (let i = 0; i <= 80; i++) { const v = i / 80 * p, x = sx + (tx - sx) * v, y = sy + (ty - sy) * v, amp = R * 0.05 * (1 - v) * (k.big ? 2 : 1), ph = v * 26 + t * 20; const nx = -(ty - sy), ny = tx - sx, L = Math.hypot(nx, ny); i ? c.lineTo(x + nx / L * Math.sin(ph) * amp, y + ny / L * Math.sin(ph) * amp) : c.moveTo(x, y); }
        c.stroke(); c.restore();
        if (u >= 1) { const v = (u - 1) * k.dur; star(c, tx, ty, R * 0.22 * eOut(v / 0.3) * (k.big ? 1.6 : 1), S.cols, 1 - cl(v / 0.7)); }
      } },
  };
  // 봉·편: 휘도는 원. 여러 겹의 반달이 가운데를 돌며 회오리가 되고, 마지막에 땅을 내려친다
  STYLE.staff = {
    plan(S) { S.turns = S.myo === '쾌' ? 4 : S.myo === '중' ? 1.4 : 2.4; },
    draw(S, c, t) { const R = Math.min(S.W, S.H), D = S.dono ? 1.5 : 1.0;
      for (let j = 0; j < 3; j++) { const a0 = t * S.turns * TAU * 0.9 + j * TAU / 3, len = 1.4, al = bell(t, 0.1, D + 0.4);
        crescent(c, S.cx, S.cy, R * (0.3 + j * 0.05), a0, a0 + len, R * 0.05, 1, 0, S.cols, al * (S.myo === '환' ? 0.6 : 1)); if (S.myo === '환') crescent(c, S.cx, S.cy, R * (0.3 + j * 0.05), a0 - 0.5, a0 + len - 0.5, R * 0.04, 1, 0, S.cols, al * 0.3); }
      if (!S.slam && t > D) { S.slam = 1; S.hit(1, { x: S.cx, y: S.cy + R * 0.3 }); S.crack(S.cx, S.cy + R * 0.32, 8); }
      if (S.slam) { const v = t - D; ring(c, S.cx, S.cy, R * 0.3 + R * 0.6 * eOut(v / 0.5), 6 * (1 - cl(v / 0.5)) + 1, S.cols[0], 1 - cl(v / 0.5)); }
      drawCracks(S, c, t); },
  };
  // 암기: 사방에서 수백 개의 침이 한 점으로 쏟아진다(만천화우처럼 하늘을 덮었다가 내리꽂힘)
  STYLE.hidden = { // 만천화우처럼: 하늘 가득 침이 번쩍이며 떠 있다가, 한순간 한 점으로 쏟아진다
    plan(S) { S.nd = []; const N = (S.myo === '쾌' ? 220 : S.myo === '중' || S.myo === '강' ? 90 : 160) * (S.dono ? 1.4 : 1), R = Math.min(S.W, S.H);
      for (let i = 0; i < N; i++) { const hx = rnd(0.04, 0.96) * S.W, hy = rnd(0.04, 0.6) * S.H, tx = S.cx + rnd(-R * 0.12, R * 0.12), ty = S.cy + rnd(-R * 0.09, R * 0.09);
        S.nd.push({ hx, hy, tx, ty, ap: rnd(0, 0.35), go: 0.55 + (S.myo === '쾌' ? rnd(0, 0.15) : S.myo === '변' ? (i % 3) * 0.12 : rnd(0, 0.3)), dur: rnd(0.1, 0.18), cur: S.myo === '유' ? rnd(-1.2, 1.2) : S.myo === '환' ? rnd(-2, 2) : 0, ph: rnd(0, TAU) }); } },
    draw(S, c, t) { c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; const R = Math.min(S.W, S.H);
      for (const n of S.nd) {
        const an = Math.atan2(n.ty - n.hy, n.tx - n.hx), L = R * 0.035;
        if (t < n.go) { const a = cl((t - n.ap) / 0.12); if (a <= 0) continue; const tw = 0.5 + 0.5 * Math.sin(t * 30 + n.ph); // 떠서 겨눔(번쩍임)
          c.globalAlpha = a * 0.9; c.strokeStyle = S.cols[1]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(n.hx - Math.cos(an) * L, n.hy - Math.sin(an) * L); c.lineTo(n.hx, n.hy); c.stroke(); if (tw > 0.85) glow(c, n.hx, n.hy, 7, S.cols[0], a); continue; }
        const u = (t - n.go) / n.dur; if (u > 3) continue; const p = eIn(Math.min(1, u)), bend = n.cur * Math.sin(Math.PI * p) * 90;
        const x = n.hx + (n.tx - n.hx) * p + bend, y = n.hy + (n.ty - n.hy) * p, q = Math.max(0, p - 0.25), x2 = n.hx + (n.tx - n.hx) * q, y2 = n.hy + (n.ty - n.hy) * q;
        if (u < 1) { c.globalAlpha = 0.85; c.strokeStyle = S.cols[1]; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x2, y2); c.lineTo(x, y); c.stroke(); c.globalAlpha = 1; c.strokeStyle = S.cols[0]; c.lineWidth = 1; c.beginPath(); c.moveTo((x + x2) / 2, (y + y2) / 2); c.lineTo(x, y); c.stroke(); }
        else { if (!n.fired) { n.fired = 1; if (Math.random() < 0.05) S.hit(0.3, null); } glow(c, n.tx, n.ty, 9, S.cols[0], (3 - u) / 2 * 0.6); } }
      c.restore(); if (!S.big && t > 0.85) { S.big = 1; S.hit(1, { x: S.cx, y: S.cy }); } if (S.big) { const v = t - 0.85; ring(c, S.cx, S.cy, R * 0.05 + R * 0.4 * eOut(v / 0.4), 4, S.cols[0], 1 - cl(v / 0.4)); glow(c, S.cx, S.cy, R * 0.18, S.cols[1], 1 - cl(v / 0.7)); } },
  };
  // 각: 아래에서 위로 올려 차는 반달. 쾌 = 연환퇴(번갈아 여러 번)
  STYLE.kick = {
    plan(S) { const n = S.myo === '쾌' ? 4 : S.myo === '변' ? 3 : 1, R = Math.min(S.W, S.H); S.k = []; for (let i = 0; i < n; i++) { const sx = i % 2 ? -1 : 1; S.k.push({ cx: S.cx + sx * R * 0.08, cy: S.cy + R * 0.1, r: R * 0.38, a0: sx > 0 ? 2.4 : 0.74, a1: sx > 0 ? 4.7 : -1.56, at: 0.18 + i * 0.17, dur: 0.2, w: R * (n > 1 ? 0.07 : 0.11) }); } if (S.dono) S.k.push({ cx: S.cx, cy: S.cy + R * 0.25, r: R * 0.55, a0: 2.2, a1: 7.2, at: 1, dur: 0.35, w: R * 0.12 }); },
    draw(S, c, t) { for (const k of S.k) { const u = (t - k.at) / k.dur; if (u < 0) continue; if (!k.fired && u >= 0.8) { k.fired = 1; S.hit(0.8, { x: k.cx, y: k.cy - k.r }); } crescent(c, k.cx, k.cy, k.r, k.a0, k.a1, k.w * myoPh(S, k), eOut(u), eIn((u - 0.6) / 1.6), S.cols, 1 - cl((u - 1.5) / 1.5)); } },
  };
  // 음공: 가운데에서 울려 퍼지는 파문, 화면이 떨린다
  STYLE.sound = {
    plan(S) { S.n = S.myo === '쾌' ? 9 : 5; },
    draw(S, c, t) { const R = Math.min(S.W, S.H); for (let i = 0; i < S.n * (S.dono ? 1.6 : 1); i++) { const u = (t - 0.1 - i * (S.myo === '쾌' ? 0.08 : 0.16)) / 0.9; if (u < 0 || u > 1) continue; if (u < 0.05 && !S['h' + i]) { S['h' + i] = 1; S.hit(0.3, null); }
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = S.cols[1]; c.globalAlpha = (1 - u) * 0.9; c.lineWidth = 3 * (1 - u) + 1; c.beginPath();
      for (let j = 0; j <= 120; j++) { const an = j / 120 * TAU, rr = R * 0.05 + R * 0.7 * eOut(u) + Math.sin(an * 12 + t * 30) * 6 * (1 - u); j ? c.lineTo(S.cx + Math.cos(an) * rr, S.cy + Math.sin(an) * rr * 0.8) : c.moveTo(S.cx + rr, S.cy); } c.stroke(); c.restore(); }
      glow(c, S.cx, S.cy, R * 0.15, S.cols[0], bell(t, 0, 1.4)); },
  };
  function star(c, x, y, r, cols, a) { if (a <= 0.01) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; for (const [an, k] of [[0, 1], [Math.PI / 2, 1], [Math.PI / 4, 0.45], [-Math.PI / 4, 0.45]]) { c.save(); c.translate(x, y); c.rotate(an); const g = c.createLinearGradient(-r * k, 0, r * k, 0); g.addColorStop(0, rgba(cols[1], 0)); g.addColorStop(0.5, rgba(cols[0], 1)); g.addColorStop(1, rgba(cols[1], 0)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r * k, r * 0.04, 0, 0, TAU); c.fill(); c.restore(); } c.restore(); glow(c, x, y, r * 0.35, cols[0], a); }
  // 묘리에 따른 두께의 맥: 중은 두께가 천천히 차오르고, 강은 순간 두꺼움
  function myoPh(S) { return S.myo === '강' ? 1.15 : S.myo === '중' ? 1.25 : S.myo === '쾌' ? 0.8 : 1; }
  function drawCracks(S, c, t) {
    if (!S.cracks || !S.cracks.length) return; c.save(); c.lineCap = 'round';
    for (const k of S.cracks) { const u = (t - k.at) / 0.25, a = 1 - cl((t - k.at - 0.6) / 1.2); if (u < 0) continue;
      for (const br of k.br) { const n = Math.max(1, Math.floor(br.length * Math.min(1, u))); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * 0.9; c.strokeStyle = S.cols[1]; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < n; i++) i ? c.lineTo(br[i][0], br[i][1]) : c.moveTo(br[i][0], br[i][1]); c.stroke(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = a; c.strokeStyle = '#0b0705'; c.lineWidth = 1.5; c.stroke(); } }
    c.restore();
  }

  // ---------- 기운(속성) 겹 ----------
  // 충격(hit)과 매 장면에 함께 그려진다. 장면마다 다르게 섞이도록 갈래의 충격 자리·방향을 받는다.
  const AURA = {
    plum(S, at) { // 매화검법: 검이 지난 자리에 매화가 송이송이 핀다
      const R = Math.min(S.W, S.H), m = S.blooms.length > 14 ? 0 : S.myo === '쾌' ? 2 : at.an != null ? 6 : 3; for (let i = 0; i < m; i++) { const d = at.an != null ? (m > 1 ? (i / (m - 1) - 0.5) : rnd(-0.4, 0.4)) * R * 0.9 : 0, x = at.x + (at.an != null ? Math.cos(at.an) * d : rnd(-R * 0.15, R * 0.15)) + rnd(-20, 20), y = at.y + (at.an != null ? Math.sin(at.an) * d : rnd(-R * 0.12, R * 0.12)) + rnd(-20, 20); S.blooms.push({ x, y, r: R * rnd(0.05, 0.09), t: S.now + i * 0.04, rot: rnd(0, TAU) }); }
      const n = S.myo === '쾌' ? 8 : 22; for (let i = 0; i < n; i++) { const an = at.an != null ? at.an + rnd(-0.6, 0.6) + (Math.random() < 0.5 ? Math.PI : 0) : rnd(0, TAU), v = rnd(150, 520); S.P.add({ t: 'petal', x: at.x + rnd(-30, 30), y: at.y + rnd(-30, 30), vx: Math.cos(an) * v, vy: Math.sin(an) * v, drag: 0.94, g: 50, wob: 40, vr: rnd(-6, 6), max: rnd(1.2, 2.2), s: rnd(9, 16), cols: S.cols }); } },
    thunder(S, at) { if (S.bolts.length >= 3) return; S.bolts.push({ t: S.now, an: at && at.an, x: at ? at.x : S.cx, y: at ? at.y : S.cy, seed: Math.floor(rnd(1, 9999)), n: 2 + Math.floor(Math.random() * 2) }); },
    frost(S, at) { const x = at ? at.x : S.cx, y = at ? at.y : S.cy; for (let i = 0; i < 16; i++) { const an = rnd(0, TAU), v = rnd(120, 420); S.P.add({ t: Math.random() < 0.5 ? 'snow' : 'shard', x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, drag: 0.9, g: 30, vr: rnd(-3, 3), max: rnd(0.9, 1.6), s: rnd(6, 14), col: S.cols[0], cols: S.cols }); } S.frost = Math.min(1, (S.frost || 0) + 0.5); },
    blood(S, at) { const x = at ? at.x : S.cx, y = at ? at.y : S.cy; for (let i = 0; i < 22; i++) { const an = rnd(0, TAU), v = rnd(200, 700); S.P.add({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, drag: 0.9, g: 600, max: rnd(0.5, 1), s: rnd(3, 7), col: '#c0101e' }); } for (let i = 0; i < 6; i++) S.P.add({ t: 'smoke', x: x + rnd(-60, 60), y: y + rnd(-60, 60), vx: rnd(-40, 40), vy: rnd(-40, 10), max: rnd(1, 1.6), s: rnd(50, 90), col: '#5a0010', a: 0.8 }); },
    fire(S, at) { const x = at ? at.x : S.cx, y = at ? at.y : S.cy; for (let i = 0; i < 30; i++) { const an = rnd(0, TAU), v = rnd(100, 500); S.P.add({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 100, drag: 0.92, g: -160, wob: 80, max: rnd(0.6, 1.3), s: rnd(3, 8), col: Math.random() < 0.5 ? '#ffd27a' : '#ff6a2a' }); } for (let i = 0; i < 5; i++) S.P.add({ t: 'smoke', x: x + rnd(-40, 40), y, vx: 0, vy: -60, max: 1.2, s: rnd(40, 70), col: '#ff5a1a', a: 0.5 }); },
    poison(S, at) { const x = at ? at.x : S.cx, y = at ? at.y : S.cy; for (let i = 0; i < 10; i++) S.P.add({ t: 'smoke', x: x + rnd(-80, 80), y: y + rnd(-50, 50), vx: rnd(-50, 50), vy: rnd(-30, 20), max: rnd(1.4, 2.2), s: rnd(40, 80), col: Math.random() < 0.5 ? '#5ecf3a' : '#7a2fbf', a: 0.7 }); },
    gold(S, at) { S.halo = S.now; const x = at ? at.x : S.cx, y = at ? at.y : S.cy; for (let i = 0; i < 20; i++) { const an = rnd(0, TAU), v = rnd(60, 260); S.P.add({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 60, drag: 0.95, max: rnd(1, 1.8), s: rnd(3, 6), col: '#ffe28a' }); } },
    wind(S, at) { for (let i = 0; i < 12; i++) { const y = rnd(0, S.H); S.P.add({ t: 'needle', x: -40, y, vx: rnd(900, 1500), vy: rnd(-60, 60), max: rnd(0.5, 0.9), s: 2, col: S.cols[1] }); } },
    water(S, at) { const x = at ? at.x : S.cx, y = at ? at.y : S.cy; for (let i = 0; i < 28; i++) { const an = rnd(-Math.PI, 0), v = rnd(200, 600); S.P.add({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, drag: 0.97, g: 900, max: rnd(0.6, 1.1), s: rnd(3, 6), col: S.cols[1] }); } },
    earth(S, at) { const x = at ? at.x : S.cx, y = at ? at.y : S.cy; for (let i = 0; i < 14; i++) { const an = rnd(-Math.PI, 0), v = rnd(200, 600); S.P.add({ t: 'shard', x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, g: 1200, vr: rnd(-8, 8), max: rnd(0.6, 1.1), s: rnd(6, 12), cols: ['#c8a070', '#8a6a48', '#3a2a1a'] }); } },
    taiji(S) { S.tj = S.now; },
  };
  // 기운의 바탕(장면 내내): 매화는 뒤에서 꽃이 피고, 태극은 음양이 돌고, 금강은 후광, 빙설은 가장자리에 서리, 뇌는 번개, 혈은 붉은 빛
  function drawAura(S, c, t, END) {
    const R = Math.min(S.W, S.H), live = bell(t, 0, END);
    if (S.elem === 'moon') { const k = live * cl(t / 0.4); const g = c.createRadialGradient(S.cx + R * 0.25, S.cy - R * 0.12, R * 0.05, S.cx + R * 0.25, S.cy - R * 0.12, R * 0.34); g.addColorStop(0, rgba('#fffdf0', 0.5 * k)); g.addColorStop(0.75, rgba('#e8e6ff', 0.35 * k)); g.addColorStop(0.8, rgba('#e8e6ff', 0.6 * k)); g.addColorStop(1, rgba('#e8e6ff', 0)); c.fillStyle = g; c.beginPath(); c.arc(S.cx + R * 0.25, S.cy - R * 0.12, R * 0.34, 0, TAU); c.fill(); }
    if (S.elem === 'star') { const D = [[-0.55, -0.2], [-0.38, -0.28], [-0.2, -0.24], [-0.05, -0.12], [0.08, 0.08], [0.32, 0.12], [0.36, -0.1]], k = live; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(S.cols[1], 0.5 * k); c.lineWidth = 1.5; c.beginPath(); D.forEach(([x, y], i) => { const v = cl((t - i * 0.08) / 0.2); if (v <= 0) return; const X = S.cx + x * R, Y = S.cy + y * R; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); c.restore(); D.forEach(([x, y], i) => { const v = cl((t - i * 0.08) / 0.2); if (v > 0) { glow(c, S.cx + x * R, S.cy + y * R, 18 + 6 * Math.sin(t * 9 + i), S.cols[0], k * v); star(c, S.cx + x * R, S.cy + y * R, 26, S.cols, k * v * 0.8); } }); }
    if (S.elem === 'cloud') { if (!S.clouds) S.clouds = Array.from({ length: 9 }, (_, i) => ({ x: rnd(-0.2, 1.1) * S.W, y: S.H * (0.25 + i * 0.07), s: rnd(80, 160), v: rnd(60, 160) * (i % 2 ? 1 : -1) })); for (const q of S.clouds) { q.x += q.v * 0.016; c.save(); c.globalAlpha = 0.3 * live; c.drawImage(sprite(S.cols[1]), q.x - q.s * 1.6, q.y - q.s * 0.45, q.s * 3.2, q.s * 0.9); c.restore(); } }
    if (S.elem === 'plum') for (const b of S.blooms) { const u = S.now - b.t; if (u < 0) continue; plumFlower(c, b.x, b.y, b.r * eOut(u / 0.25), b.rot + u * 0.4, live * (1 - cl((u - 1.1) / 0.6)), S.cols); }
    if (S.elem === 'plum' && S.firstHit != null) { if (Math.random() < 0.5) S.P.add({ t: 'petal', x: rnd(-40, S.W), y: -20, vx: rnd(60, 160), vy: rnd(80, 200), wob: 60, vr: rnd(-3, 3), max: rnd(2, 3), s: rnd(8, 13), cols: S.cols, a: 0.9 }); }
    if (S.elem === 'taiji') { const u = S.tj != null ? S.now - S.tj : -1; const r = R * (0.2 + 0.1 * eOut(u / 0.5)); taiji(c, S.cx, S.cy, r, t * 1.6, (u >= 0 ? 0.6 : 0.3 * cl(t / 0.3)) * live, S.cols); ring(c, S.cx, S.cy, r * 1.05, 2, '#ffffff', 0.6 * live); }
    if (S.elem === 'gold' && S.halo != null) { const u = S.now - S.halo, k = live * cl(u / 0.3) * (1 - cl((u - 0.8) / 0.8)); // 금빛 후광: 뒤에서 은은하게(주인공은 무공 쪽)
      c.save(); c.globalCompositeOperation = 'lighter'; c.translate(S.cx, S.cy); c.rotate(t * 0.12); c.filter = 'blur(3px)'; for (let i = 0; i < 16; i++) { c.rotate(TAU / 16); const g = c.createLinearGradient(0, -R * 0.2, 0, -R * 0.6); g.addColorStop(0, rgba('#fff2b0', 0.1 * k)); g.addColorStop(1, rgba('#ffcf50', 0)); c.fillStyle = g; c.beginPath(); c.moveTo(-R * 0.03, -R * 0.2); c.lineTo(0, -R * 0.6 * (i % 2 ? 0.8 : 1)); c.lineTo(R * 0.03, -R * 0.2); c.fill(); } c.filter = 'none'; c.restore(); }
    if (S.elem === 'frost' && S.frost) { S.frost = Math.max(0, S.frost - 0.003); const g = c.createRadialGradient(S.cx, S.cy, R * 0.35, S.cx, S.cy, Math.hypot(S.W, S.H) * 0.6); g.addColorStop(0, 'rgba(200,240,255,0)'); g.addColorStop(1, `rgba(200,240,255,${0.35 * S.frost * live})`); c.fillStyle = g; c.fillRect(0, 0, S.W, S.H); }
    if (S.elem === 'blood') { const g = c.createRadialGradient(S.cx, S.cy, R * 0.2, S.cx, S.cy, Math.hypot(S.W, S.H) * 0.6); g.addColorStop(0, 'rgba(120,0,10,0)'); g.addColorStop(1, `rgba(120,0,10,${0.45 * live})`); c.fillStyle = g; c.fillRect(0, 0, S.W, S.H); }
  }

  function drawFront(S, c) { const R = Math.min(S.W, S.H);
    if (S.elem === 'thunder') for (const b of S.bolts) { const u = S.now - b.t; if (u > 0.9) continue; const fl = (Math.floor(S.now * 30) % 3) ? 1 : 0.25; const sd = b.seed + Math.floor(S.now * 20) * 7; // 번개는 칼길을 따라 기며 튄다(매 순간 모양이 바뀐다)
      if (b.an != null) { const L = R * 0.8; bolt(c, b.x - Math.cos(b.an) * L, b.y - Math.sin(b.an) * L, b.x + Math.cos(b.an) * L, b.y + Math.sin(b.an) * L, S.cols, fl * (1 - u / 0.9), sd, 3); }
      for (let i = 0; i < b.n; i++) { const an = b.seed * 0.37 + i * TAU / b.n; bolt(c, b.x, b.y, b.x + Math.cos(an) * R * 0.45, b.y + Math.sin(an) * R * 0.4, S.cols, fl * (1 - u / 0.9), sd + i * 17, 2); }
      if (u < 0.06) { c.fillStyle = `rgba(200,230,255,${0.3 * (1 - u / 0.06)})`; c.fillRect(0, 0, S.W, S.H); } }
  }

  // ---------- 시작 ----------
  let lastSpec = null, THEME = null;
  addEventListener('message', ev => { const d = ev.data || {}; if (d.type === 'bout-spec' && d.spec) { lastSpec = d.spec; if (d.spec.theme) THEME = d.spec.theme; } });
  if (window.BOUT && BOUT.create && !BOUT.create._wk) { const o = BOUT.create; BOUT.create = function (spec) { lastSpec = spec; if (spec && spec.theme) THEME = spec.theme; return o.apply(this, arguments); }; BOUT.create._wk = 1; }
  function myArt() { const me = lastSpec && lastSpec.me; return (me && me.forms && me.forms[0]) || { weapon: '검' }; }
  const css = '.wkfx{position:fixed;inset:0;z-index:70;pointer-events:none;transition:opacity .4s}.wkfx.out{opacity:0}.wkfx .dim{position:absolute;inset:0;backdrop-filter:grayscale(.85) brightness(.45) contrast(1.15);-webkit-backdrop-filter:grayscale(.85) brightness(.45) contrast(1.15);background:radial-gradient(ellipse at center,rgba(0,0,0,.15),rgba(0,0,0,.75) 75%);opacity:0;transition:opacity .18s}.wkfx.on .dim{opacity:1}.wkfx canvas{position:absolute;inset:0;width:100%;height:100%}.wkfx .white{position:absolute;inset:0;background:#fff;opacity:0}';
  function ensureCss() { if (document.getElementById('wkfx-css')) return; const s = document.createElement('style'); s.id = 'wkfx-css'; s.textContent = css; document.head.appendChild(s); }

  // e: { k: 'insight'|'dono', myo }, f: 무공(싸움 명세의 초식 하나: weapon·art·wx·sp·demonic), opts: { speed, theme }
  function WAKEFX(e, f, opts) {
    opts = opts || {}; ensureCss(); f = f || myArt();
    document.querySelectorAll('.wkfx').forEach(x => x.remove());
    const SPD = Math.max(0.25, opts.speed || window.BOUT_SPEED || 1), dono = e.k === 'dono', myo = e.myo || '평';
    const wpn = opts.weapon || weaponOf(f), elem = opts.elem !== undefined ? opts.elem : elemOf(f), theme = opts.theme || THEME;
    const ov = document.createElement('div'); ov.className = 'wkfx'; ov.innerHTML = '<div class="dim"></div><canvas></canvas><div class="white"></div>'; document.body.appendChild(ov);
    const cv = ov.querySelector('canvas'), c = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight, white = ov.querySelector('.white');
    cv.width = W * dpr; cv.height = H * dpr; c.scale(dpr, dpr);
    requestAnimationFrame(() => ov.classList.add('on'));
    const S = { W, H, cx: W / 2, cy: H * 0.47, myo, dono, elem, cols: colorsOf(elem, theme), P: new Parts(), bolts: [], blooms: [], cracks: [], now: 0, shake: 0 };
    S.hit = (k, at) => { S.shake = Math.max(S.shake, 18 * k * (S.myo === '강' || S.myo === '중' ? 1.4 : 1)); if (S.firstHit == null) S.firstHit = S.now; if (k >= 0.7) S.flash = Math.max(S.flash || 0, 0.35 * k); if (AURA[elem]) AURA[elem](S, at || { x: S.cx, y: S.cy }); };
    S.crack = (x, y, n, len) => { const R = Math.min(W, H), br = []; for (let i = 0; i < n; i++) { let an = (y > H * 0.7 ? -Math.PI + rnd(0.1, Math.PI - 0.1) : rnd(0, TAU)), px = x, py = y; const pts = [[px, py]], L = (len || R * 0.4) * rnd(0.6, 1.1); for (let j = 0; j < 8; j++) { an += rnd(-0.5, 0.5); px += Math.cos(an) * L / 8; py += Math.sin(an) * L / 8 * (y > H * 0.7 ? 0.35 : 1); pts.push([px, py]); } br.push(pts); } S.cracks.push({ at: S.now, br }); };
    const ST = STYLE[wpn] || STYLE.fist; ST.plan(S); WAKEFX.last = S;
    const PRE = myo === 'read' ? 0.55 : 0.28, MAIN = dono ? 2.1 : 1.45, END = PRE + MAIN + 0.5;
    const t0 = performance.now(); let last = t0;
    // 들어오는 집중선(시간이 멎는 순간): 화면 가장자리에서 가운데로 모이는 가는 선
    const lines = Array.from({ length: 70 }, () => ({ an: rnd(0, TAU), r: rnd(0.62, 0.95), w: rnd(0.6, 2.2) }));
    function frame(now) {
      if (!ov.isConnected) return; const dt = Math.min(0.05, (now - last) / 1000) * SPD; last = now; const tt = (now - t0) / 1000 * SPD; S.now = tt;
      c.clearRect(0, 0, W, H); const t = tt - PRE;
      // 집중선
      const fl = bell(tt, 0, PRE + 0.35); if (fl > 0) { c.save(); c.strokeStyle = 'rgba(255,255,255,0.5)'; const D = Math.hypot(W, H) * 0.55; for (const L of lines) { c.globalAlpha = fl * 0.6; c.lineWidth = L.w; c.beginPath(); c.moveTo(S.cx + Math.cos(L.an) * D, S.cy + Math.sin(L.an) * D); c.lineTo(S.cx + Math.cos(L.an) * D * L.r * (1 - 0.2 * fl), S.cy + Math.sin(L.an) * D * L.r * (1 - 0.2 * fl)); c.stroke(); } c.restore(); }
      drawAura(S, c, Math.max(0, t), MAIN + 0.3);
      if (t >= 0) ST.draw(S, c, t);
      drawFront(S, c);
      S.P.run(c, dt);
      // 흔들림·섬광
      S.shake *= Math.pow(0.02, dt); ov.style.transform = S.shake > 0.5 ? `translate(${rnd(-S.shake, S.shake)}px,${rnd(-S.shake, S.shake)}px)` : '';
      if (S.flash) { white.style.opacity = S.flash; S.flash = Math.max(0, S.flash - dt * 2.2); } else white.style.opacity = 0;
      // 돈오: 끝에 빛이 화면을 덮었다 걷힌다
      if (dono) { const u = (t - MAIN + 0.45) / 0.45; if (u > 0) { white.style.opacity = Math.max(+white.style.opacity, 0.9 * bell(u, 0, 2)); } }
      if (tt < END) requestAnimationFrame(frame); else { ov.style.transform = ''; ov.classList.add('out'); setTimeout(() => ov.remove(), 420); }
    }
    requestAnimationFrame(frame);
    return (END + 0.42) / SPD;
  }
  window.WAKEFX = WAKEFX;
  WAKEFX.weaponOf = weaponOf; WAKEFX.elemOf = elemOf; WAKEFX.STYLES = Object.keys(STYLE); WAKEFX.ELEMS = Object.keys(ECOL);
})();
