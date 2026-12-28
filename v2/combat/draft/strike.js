// 싸움의 몸놀림과 타격 붓질(2026-12-28 사용자: 연출도 개선). 간·일합이 같이 쓴다.
// 초식 이름 뒷말이 붓질의 꼴을, 쥔 병기가 굵기와 결을, 무공 이름이 묻어나는 것(매화 꽃잎·서리·불티 …)을 정한다.
// 기본 동작(베기·찌르기·막기·튕겨냄·주고받기·호신강기)은 blade.js가 그린다. 아래 붓질은 셰이더를 못 쓰는 화면과 실검·이기어검·심검이 쓴다. 뚫림·일도양단(fx.js)은 숨을 끊는 수에만 쓴다.
window.STRIKE = (() => {
  const spd = () => window.BOUT_SPEED || 1, sleep = ms => new Promise(r => setTimeout(r, ms / spd()));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raf = f => document.hidden ? setTimeout(() => f(performance.now()), 30) : requestAnimationFrame(f);
  const R = (a, b) => a + Math.random() * (b - a), cl = v => Math.max(0, Math.min(1, v)), out3 = t => 1 - Math.pow(1 - t, 3);

  // ---------- 무엇으로 어떻게 치는가 ----------
  const SHAPE = [
    ['multi', /연주|연환|쇄쇄|폭우|만천|쌍룡|쌍장|쌍구|원앙|분광|환영|천변|산화/], ['pierce', /일섬|직도|직권|관일|관혈|일점|탄지|점성|비성|천침|파심|섬광|관월/],
    ['fall', /낙화|낙엽|낙뢰|낙성|낙일|낙영|낙안/], ['sweep', /횡소|횡참|횡행|선풍|회선|회풍|회류|회마|회권|회수|회음|회전/],
    ['crush', /개산|벽산|벽력|벽공|분운|분석|단천|단류|단악|단목|파산|파천|파진|파갑|붕산|붕운|천붕|진산|개천|패천|열지|봉천/], ['net', /천망|천라|지망|만상|천군/],
    ['twist', /금나|착골|쇄골|백사|영사|이화|난나|분근|호조|응비/], ['swift', /유성|비홍|비연|비룡|섬영|표홍|무영/], ['flow', /유수|추운|탁탑|번천|현천|귀원|귀일|귀종|귀소|귀영|귀령/],
    ['wave', /진음|파음|사자|천뢰|멸음|무음|탈혼|섭심|탈명|쇄심/],
  ];
  const BYMY = { 쾌: 'pierce', 강: 'crush', 중: 'crush', 유: 'flow', 변: 'multi', 환: 'multi' };
  const ELEM = [['plum', /매화|산화무|암향/], ['frost', /빙|한백|설|현음|동천|한기/], ['fire', /화염|염|열화|적양|태양|구양|홍련/], ['bolt', /뇌|벽력|천둥/], ['venom', /독|만독|부식|침골|산독/], ['blood', /혈|마영|천마|수라|아수라/]];
  const HAND = /^(권|장|지|각|퇴|조|수|맨손|권법|장법|지법|각법)/, FAR = /암기|궁|활|비도|비수|음|악기/;
  // e: 판정기 사건, f: 치는 사람. 병기는 실제로 쓴 초식의 것을 먼저 본다
  function read(e, f, realm) {
    const art = String(e.art || ''), form = ((f && f.forms) || []).find(x => x.n === art), w = String((form && (form.weapon || form.k)) || (f && f.weapon) || '');
    const hand = HAND.test(w) || (!w && /[권장지각퇴조]$/.test(art)), palm = /장|장법/.test(w) || /장$/.test(art), far = FAR.test(w);
    const shape = (SHAPE.find(([, r]) => r.test(art)) || [])[0] || BYMY[(form && form.sty) || e.myo || (f && f.sty)] || 'swift';
    let elem = (ELEM.find(([, r]) => r.test(art)) || [])[0] || ''; if (elem === 'plum' && (realm != null ? realm : (f && f.realm) || 0) < 4) elem = ''; // 꽃잎은 절정부터
    return { lv: realm != null ? realm : (f && f.realm) || 0, way: (f && f.way) || '', shape, elem, w: far ? 'far' : hand ? (palm ? 'palm' : 'fist') : /도|부|대도|월도/.test(w) ? 'blade' : /곤|봉|추|편|철퇴/.test(w) ? 'staff' : /창|극/.test(w) ? 'spear' : 'sword', power: cl((e.dmg || .08) / .34) };
  }

  // ---------- 붓 ----------
  let cv = null, g = null, acts = [], on = false, last = 0;
  function loop(now) {
    const dt = Math.min(50, now - last) * spd(); last = now; g.clearRect(0, 0, cv.width, cv.height);
    acts = acts.filter(a => { a.t += dt; const p = (a.t - a.wait) / a.ms; if (p >= 1) return false; if (p >= 0) { g.save(); a.draw(p, dt); g.restore(); } return true; });
    if (acts.length) raf(loop); else { on = false; cv.style.display = 'none'; }
  }
  function add(ms, wait, draw) {
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'strike'; cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:14'; document.body.appendChild(cv); g = cv.getContext('2d'); }
    if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
    acts.push({ ms, wait: wait || 0, t: 0, draw }); if (!on) { on = true; cv.style.display = ''; last = performance.now(); raf(loop); }
  }
  // 획 하나. at(u) → [x, y] (u: 0~1). 붓털 수십 가닥이 저마다 먹을 머금은 만큼 지나가고, 마르는 쪽부터 갈라진다(비백).
  // 가장자리는 먹, 안쪽은 무공의 색, 한가운데만 가늘게 빛난다. 머리가 앞서 달리고 꼬리가 따라 사라진다
  function brush(at, width, { ms = 420, wait = 0, tint = '#c9271a', core = '#fff8ea', dry = .5 } = {}) {
    const N = 40, pts = Array.from({ length: N + 1 }, (_, i) => at(i / N)), nor = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    const wd = u => width * Math.pow(Math.sin(Math.PI * Math.pow(cl(u), .8)), 1.15); // 두 끝이 뾰족하고 들어가는 쪽이 부르다
    const M = Math.max(5, Math.min(46, Math.round(width / 1.7))), hairs = Array.from({ length: M }, (_, i) => {
      const o = (i + R(.1, .9)) / M * 2 - 1, r = Math.abs(o), wet = 1 - r * R(.2, .9) * dry * 1.3;
      return { o, r, col: r > R(.62, .86) ? '#140d09' : r < R(.1, .26) ? core : tint, al: r > .7 ? R(.45, .85) : R(.6, 1), a: R(0, .12) * (1 + r), b: cl(1 - R(0, .5) * (1 - wet) - R(0, .05)), lw: width / M * R(.7, 1.7), gap: Math.random() < dry * .8 ? R(.35, .9) : 2, gl: R(.03, .12), w: R(0, 6) };
    }).sort((p, q) => q.r - p.r);
    add(ms, wait, p => {
      const head = out3(cl(p / .34)), tail = Math.pow(cl((p - .22) / .78), 1.5), fade = 1 - Math.pow(p, 3); g.lineCap = 'round'; g.lineJoin = 'round';
      for (const h of hairs) {
        const i0 = Math.max(tail + (1 - h.al) * tail * .4, h.a), i1 = Math.min(head, h.b); if (i1 <= i0) continue;
        g.globalAlpha = h.al * fade; g.strokeStyle = h.col; g.lineWidth = Math.max(.7, h.lw * (1 - p * .45)); g.beginPath(); let pen = false;
        for (let i = Math.floor(i0 * N); i <= Math.ceil(i1 * N); i++) { const u = i / N; if (u > h.gap && u < h.gap + h.gl) { pen = false; continue; } const w = wd(u) * .5 * (h.o + Math.sin(u * 7 + h.w) * .05), x = pts[i][0] + nor[i][0] * w, y = pts[i][1] + nor[i][1] * w; pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; }
        g.stroke();
      }
    });
  }
  // 획을 따라 튀는 방울·조각
  function spray(x, y, dir, n, v, { col = ['#8f1510', '#5c0d0a', '#1a100b'], spread = .7, ms = 620, wait = 0, size = [1, 3.5], fall = .0011, long = true } = {}) {
    const L = Array.from({ length: n }, () => { const a = dir + R(-spread, spread) * R(.4, 1), s = v * R(.25, 1); return { x: x + Math.cos(a) * s * R(0, 60), y: y + Math.sin(a) * s * R(0, 60), vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: R(...size), c: col[Math.floor(Math.random() * col.length)] }; });
    add(ms, wait, (p, dt) => { for (const d of L) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += fall * dt; d.vx *= .985; g.globalAlpha = 1 - p * p; g.fillStyle = d.c; g.beginPath(); const sp = Math.hypot(d.vx, d.vy); g.ellipse(d.x, d.y, d.r * (long ? 1.2 + sp * 3 : 1), d.r * (1 - p * .5), Math.atan2(d.vy, d.vx), 0, 7); g.fill(); } });
  }
  // 바람·먼지·독기: 번지는 덩어리
  function puff(x, y, dir, n, reach, { rgb = '232,220,196', al = .34, ms = 760, wait = 0, spread = .6, r = [.1, .3] } = {}) {
    const L = Array.from({ length: n }, () => ({ a: dir + R(-spread, spread), d: reach * R(.3, 1), r: reach * R(...r), k: R(.7, 1) }));
    add(ms, wait, p => { const q = out3(p); for (const o of L) { const X = x + Math.cos(o.a) * o.d * q, Y = y + Math.sin(o.a) * o.d * q, rr = o.r * (.4 + q), gr = g.createRadialGradient(X, Y, 0, X, Y, rr); gr.addColorStop(0, `rgba(${rgb},${al * o.k * (1 - p)})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(X, Y, rr, 0, 7); g.fill(); } });
  }
  // 눌린 공기: 맞은 쪽으로 쏠린 이지러진 고리
  function press(x, y, r, dir, wait = 0, ms = 380) {
    const L = Array.from({ length: 15 }, (_, i) => ({ k: 1 + (i / 14 - .5) * .24, a: R(-1.45, -.6), b: R(.6, 1.45), al: R(.25, .8), c: i % 4 ? '#f3e6c8' : '#1a120c', w: R(.6, 1.6) }));
    add(ms, wait, p => { const q = out3(p), rr = r * (.15 + q); g.translate(x + Math.cos(dir) * r * .25 * q, y + Math.sin(dir) * r * .25 * q); g.rotate(dir); g.scale(.62, 1); g.lineCap = 'round'; for (const h of L) { g.globalAlpha = h.al * (1 - p); g.strokeStyle = h.c; g.lineWidth = Math.max(.7, r * .014 * h.w * (1 - p * .5)); g.beginPath(); g.arc(0, 0, rr * h.k, h.a, h.b); g.stroke(); } });
  }
  function glow(x, y, r, rgb = '255,240,206', wait = 0, ms = 230) { add(ms, wait, p => { const q = r * (.5 + p * .7), gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, `rgba(${rgb},${.95 * (1 - p)})`); gr.addColorStop(.35, `rgba(${rgb},${.5 * (1 - p)})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }); }
  function petals(x, y, dir, n, S) {
    const L = Array.from({ length: n }, () => ({ x: x + R(-.1, .1) * S, y: y + R(-.12, .12) * S, vx: Math.cos(dir) * R(.05, .3) + R(-.05, .05), vy: R(-.16, .05), r: S * R(.008, .016), a: R(0, 6), s: R(-.006, .006), f: R(0, 6), c: ['#f3b3c0', '#e58a9e', '#fbdfe4'][Math.floor(R(0, 3))] }));
    add(1700, 60, (p, dt) => { for (const o of L) { o.vx *= .985; o.vy += .00016 * dt; o.x += (o.vx + Math.sin(o.f + p * 9) * .03) * dt; o.y += o.vy * dt; o.a += o.s * dt; g.save(); g.globalAlpha = Math.min(1, (1 - p) * 1.8); g.translate(o.x, o.y); g.rotate(o.a); g.scale(1, .45 + .4 * Math.abs(Math.sin(o.f + p * 11))); g.fillStyle = o.c; g.beginPath(); g.moveTo(-o.r, 0); g.quadraticCurveTo(-o.r * .3, -o.r * 1.1, o.r, -o.r * .25); g.lineTo(o.r * .7, 0); g.lineTo(o.r, o.r * .25); g.quadraticCurveTo(-o.r * .3, o.r * 1.1, -o.r, 0); g.fill(); g.restore(); } });
  }
  const line = (x, y, a, len, bow = 0) => u => { const d = (u - .5) * len, b = -bow * len * 4 * (u - .5) * (u - .5); return [x + Math.cos(a) * d - Math.sin(a) * b, y + Math.sin(a) * d + Math.cos(a) * b]; };
  const TINT = { plum: '#c23f5c', frost: '#6fa9c4', fire: '#d9571c', bolt: '#6d6fc0', venom: '#5c8a3a', blood: '#8c0f16', '': '#b8281b' };

  // 맞은 자리에 그 무공의 붓질. o: read()의 값 + { x, y, S: 몸 키(px), dir: 친 쪽에서 맞은 쪽으로(라디안), spar }
  function paint(o) {
    if (window.BLADE && BLADE.ok()) return BLADE.hit(o);
    const { x, y, S, shape } = o, d = o.dir || 0, f = Math.cos(d) < 0 ? -1 : 1, k = .62 + .5 * o.power, L = S * .62 * k, tint = o.spar ? '#8a7a5c' : TINT[o.elem || ''];
    const edge = o.w === 'sword' || o.w === 'blade' || o.w === 'spear', wd = S * ({ sword: .048, blade: .078, spear: .042, staff: .085 }[o.w] || .05) * k, st = (a, len, bow, x2 = {}) => brush(line(x + (x2.dx || 0) * S, y + (x2.dy || 0) * S, a, len, bow), wd * (x2.k || 1), Object.assign({ tint }, x2));
    let sprayDir = d;
    if (edge || o.w === 'staff') {
      if (shape === 'pierce' || (o.w === 'spear' && shape !== 'sweep')) { st(d + .06 * f, L * 1.7, .01, { k: .62, ms: 340 }); press(x, y, S * .12 * k, d, 90); }
      else if (shape === 'fall') { st(Math.PI / 2 - .22 * f, L * 1.5, .1 * f, { ms: 430 }); puff(x, y + S * .3, -Math.PI / 2, 7, S * .22, { wait: 120 }); sprayDir = d - .5 * f; }
      else if (shape === 'sweep') { st(.05 * f + (f < 0 ? Math.PI : 0), L * 1.9, -.2 * f, { ms: 460, k: 1.15 }); puff(x, y, d, 6, S * .4, { al: .2 }); }
      else if (shape === 'crush') { st(f > 0 ? .95 : Math.PI - .95, L * 1.6, .13 * f, { k: 1.4, ms: 520 }); puff(x, y + S * .42, -Math.PI / 2, 10, S * .3, { wait: 120, spread: 1.4 }); spray(x, y + S * .4, -Math.PI / 2, 10, S * .0011, { col: ['#3a2f25', '#6b5a45', '#1a120c'], spread: 1.1, wait: 110, long: false }); }
      else if (shape === 'multi') for (let i = 0, n = 4 + Math.round(o.power * 3); i < n; i++) st(d + R(-.95, .95), L * R(.55, .9), R(-.12, .12), { k: .55, wait: i * 62, ms: 300, dx: R(-.08, .08), dy: R(-.17, .19) });
      else if (shape === 'net') for (let i = 0; i < 6; i++) st((i % 2 ? .8 : -.8) + R(-.12, .12), L * 1.35, (i % 2 ? .1 : -.1), { k: .6, wait: i * 55, ms: 420, dx: (i - 2.5) * .035, dy: (i - 2.5) * .05 * (i % 2 ? 1 : -1) });
      else if (shape === 'flow') brush(u => [x + (u - .5) * L * 1.7 * f, y + Math.sin(u * 6.1) * S * .1 * (1 - u * .3)], wd * .95, { tint, ms: 560 });
      else if (shape === 'twist') brush(u => { const a = u * 5.6, r = S * .2 * (1 - u * .72); return [x + Math.cos(a) * r * f, y + Math.sin(a) * r * .8]; }, wd * .8, { tint, ms: 520 });
      else if (shape === 'wave') [0, 1, 2].forEach(i => press(x, y, S * (.16 + i * .1), d, i * 90, 460));
      else st(d - .5 * f, L * 1.35, .1 * f, { ms: 380 });
    } else if (o.w === 'far') { // 멀리서 날아와 박힌다
      const n = shape === 'multi' || shape === 'net' ? 9 : shape === 'pierce' ? 1 : 4;
      for (let i = 0; i < n; i++) { const a = d + R(-.12, .12), tx = x + R(-.07, .07) * S, ty = y + (n > 1 ? R(-.18, .18) : 0) * S, len = S * .5; brush(line(tx - Math.cos(a) * len * .5, ty - Math.sin(a) * len * .5, a, len), S * .009, { tint: '#2a2119', core: '#dfe6e6', wait: i * 34, ms: 240, dry: 0 }); glow(tx, ty, S * .035, '255,246,224', 60 + i * 34, 160); }
    } else if (o.w === 'palm') { // 장력: 등 뒤로 빠져나가는 바람
      press(x, y, S * .22 * k, d, 0, 460); press(x, y, S * .34 * k, d, 80, 460); puff(x, y, d, 14, S * .62 * k, { spread: .5, al: .42, wait: 40 });
      for (let i = 0; i < 5; i++) brush(line(x + Math.cos(d) * S * .3, y + (i - 2) * S * .055, d + (i - 2) * .09, S * R(.3, .52) * k), S * .012, { tint: '#d8c7a2', core: '#fffaf0', wait: 50 + i * 18, ms: 330, dry: 0 });
    } else { // 주먹·발: 짧고 눌러 박힌다
      const n = shape === 'multi' ? 4 : 1;
      for (let i = 0; i < n; i++) { const X = x + (n > 1 ? R(-.08, .08) * S : 0), Y = y + (n > 1 ? R(-.14, .14) * S : 0), wt = i * 95; glow(X, Y, S * .13 * k, '255,240,206', wt); press(X, Y, S * .17 * k, d, wt); puff(X, Y, d, 6, S * .24 * k, { wait: wt, spread: 1 }); }
      if (shape === 'crush') spray(x, y, d, 9, S * .001, { col: ['#e9dcc0', '#8a7a5c', '#2a2018'], spread: 1.2, long: false });
      if (shape === 'sweep' || shape === 'fall') st(shape === 'fall' ? Math.PI / 2 : d, L * 1.2, -.16 * f, { k: 1.2, tint: '#8a7a5c', core: '#fff6e2' });
    }
    if (edge) glow(x, y, S * .1 * k, '255,244,220', 40);
    if (o.spar) spray(x, y, sprayDir, 7, S * .0009, { col: ['#e9dcc0', '#cbb489', '#5a4c3b'], wait: 60, size: [1.5, 4] });
    else spray(x, y, sprayDir, Math.round((edge ? 12 : o.w === 'far' ? 7 : 4) + 20 * o.power), S * (.0009 + .0009 * o.power), { wait: 70 });
    // 무공에서 묻어나는 것
    if (o.elem === 'plum') petals(x, y, d, 16 + Math.round(14 * o.power), S);
    else if (o.elem === 'frost') { spray(x, y, d, 16, S * .0009, { col: ['#e8f6fb', '#a9d3e4', '#6fa9c4'], spread: 1.6, wait: 60, ms: 900, fall: .0004 }); puff(x, y, d, 8, S * .34, { rgb: '206,232,242', al: .4, ms: 1100, spread: 1.6 }); }
    else if (o.elem === 'fire') { spray(x, y, -Math.PI / 2, 24, S * .0007, { col: ['#ffd27a', '#ff8a3c', '#d9441c'], spread: 1.3, fall: -.0003, ms: 950, size: [1.5, 4] }); puff(x, y, -Math.PI / 2, 8, S * .3, { rgb: '255,132,52', al: .42 }); }
    else if (o.elem === 'bolt') for (let i = 0; i < 3; i++) { const z = Array.from({ length: 35 }, () => R(-1, 1)), top = y - S * .55, bx = x + R(-.12, .12) * S; brush(u => [bx + (x - bx) * u + z[Math.round(u * 8)] * S * .035 * (1 - u), top + (y - top) * u], S * .012, { tint: '#7e86e0', core: '#fff', wait: i * 85, ms: 240, dry: 0 }); }
    else if (o.elem === 'venom') puff(x, y, -Math.PI / 2, 12, S * .3, { rgb: '104,140,58', al: .5, ms: 1500, spread: 2.4 });
    else if (o.elem === 'blood') puff(x, y, d, 11, S * .38, { rgb: '96,8,16', al: .55, ms: 1150, spread: 1.7 });
  }
  // 받아 낸 자리. how: block 부딪혀 멈춘다 · parry 결을 틀어 흘린다. bare면 쇳소리 대신 먼지
  function guard(o) {
    if (window.BLADE && BLADE.ok()) return BLADE.guard(o);
    const { x, y, S } = o, d = o.dir || 0, back = d + Math.PI;
    if (o.how === 'parry') { const f = Math.cos(d) < 0 ? -1 : 1; brush(u => { const a = -2.2 + u * 2.5; return [x + Math.cos(a) * S * .2 * f, y + Math.sin(a) * S * .2]; }, S * .026, { tint: '#8fb3a6', core: '#fbfff8', ms: 440 }); if (!o.bare) spray(x, y, d - 1 * f, 12, S * .0014, { col: ['#fff3c8', '#ffd27a'], spread: .35, ms: 380, size: [1, 2.6] }); else puff(x, y, d - 1 * f, 7, S * .26); return; }
    glow(x, y, S * .13, '255,240,206'); press(x, y, S * .17, back);
    if (o.bare) puff(x, y, back, 9, S * .22, { spread: 1.5 }); else spray(x, y, back, 26, S * .0016, { col: ['#fff6d8', '#ffd27a', '#ff9a3c'], spread: 1.5, ms: 440, size: [1, 3] });
  }

  // ---------- 기를 밖으로 내는 수(docs/phases/p37-energy.md 5절). 급마다 꼴이 다르다 ----------
  // o: { x, y 맞는 자리, S 몸 키, from [x, y] 나온 자리, tint 기운의 빛깔 }
  function emit(id, o) {
    if (/^(qiblade|gang|shot|ring)$/.test(id) && window.BLADE && BLADE.ok()) return BLADE.wave(id, o);
    const { x, y, S, tint } = o, [fx, fy] = o.from, d = Math.atan2(y - fy, x - fx), n = [-Math.sin(d), Math.cos(d)];
    const at = (u, k = 0) => [fx + (x - fx) * u + n[0] * k * S, fy + (y - fy) * u + n[1] * k * S], pale = { core: '#fbfffd', tint, dry: .2 };
    if (id === 'qiblade') for (let i = 0; i < 3; i++) brush(line(...at(.45 + i * .27), d + Math.PI / 2, S * (.34 + i * .1), .16), S * (.03 + i * .008), { ...pale, wait: i * 70, ms: 340 }); // 날의 꼴 그대로 밀려오는 기
    else if (id === 'silk') for (let i = 0; i < 11; i++) { const a = R(-.28, .28), b = R(-.2, .2), w = R(0, 6); brush(u => at(u, a * Math.sin(u * Math.PI) + b * u * u * .5 + Math.sin(u * 9 + w) * .018), S * .007, { ...pale, wait: i * 26, ms: 640, dry: 0 }); } // 가는 실이 저마다 휘어 모인다
    else if (id === 'gang') { glow(...at(.5), S * .3, '235,248,255', 0, 380); brush(u => at(u), S * .15, { ...pale, ms: 520, dry: .05 }); press(x, y, S * .3, d, 150, 520); } // 두껍고 매끈한 한 줄기
    else if (id === 'shot') for (let i = 0; i < 3; i++) { const k = (i - 1) * .09; brush(u => at(.25 + u * .75, k * (1 - u)), S * .05, { ...pale, wait: i * 85, ms: 260, dry: 0 }); glow(...at(1, k * .3), S * .12, '235,248,255', 90 + i * 85); }
    else if (id === 'ring') for (let i = 0; i < 4; i++) { const r = S * (.16 + i * .12); brush(u => { const a = u * 6.6 + i; return [x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * .62]; }, S * .028, { ...pale, wait: i * 90, ms: 620, dry: .1 }); }
    else if (id === 'fly') { brush(u => at(u, .34 * Math.sin(u * Math.PI) * (1 - u * .3)), S * .03, { ...pale, ms: 620, dry: 0 }); brush(line(x, y, d + .7, S * .7), S * .03, { ...pale, wait: 300, ms: 300 }); } // 크게 돌아 들어와 스치고 지나간다
    else if (id === 'mind') { add(640, 0, p => { g.globalAlpha = .5 * Math.sin(Math.PI * p); g.fillStyle = '#0d0a08'; g.fillRect(0, 0, cv.width, cv.height); }); brush(line(x, y, Math.PI / 2 + .06, S * 1.5), S * .006, { tint: '#fff', core: '#fff', wait: 380, ms: 420, dry: 0 }); } // 빛이 죽고 금 하나만 남는다
  }
  // 공력대결: 위의 기운과 아래의 기운이 맞닿은 자리가 press(-1~1, 클수록 내가 민다)만큼 밀려간다
  function clash(o) {
    const { x, top, bottom, S } = o, mid = (top + bottom) / 2 - o.press * (bottom - top) * .3;
    for (const [y0, col, sg] of [[bottom, o.mine, 1], [top, o.his, -1]]) for (let i = 0; i < 8; i++) { const k = (i - 3.5) * .085, w = R(0, 6); brush(u => [x + (k * Math.pow(1 - u, 1.4) + Math.sin(u * 7 + w) * .016) * S, y0 + (mid - y0) * u], S * .055, { tint: col, core: '#fff8ea', dry: .25, wait: i * 40, ms: 900 }); }
    for (let i = 0; i < 3; i++) glow(x, mid, S * (.1 + i * .04), '255,246,220', 180 + i * 190, 340);
    press(x, mid, S * .2, 0, 220, 520); press(x, mid, S * .2, Math.PI, 220, 520);
    spray(x, mid, o.press >= 0 ? -Math.PI / 2 : Math.PI / 2, 18, S * .0009, { col: ['#fff6d8', o.mine, o.his], spread: 1.5, wait: 220, fall: .0002 });
    if (o.burst) puff(x, mid, o.press >= 0 ? -Math.PI / 2 : Math.PI / 2, 16, S * .6, { spread: 1.5, al: .45, wait: 160 });
  }
  // 부러진 병기: 짧은 섬광과 돌며 떨어지는 쇳조각
  function snap({ x, y, S }) {
    glow(x, y, S * .2, '235,248,255', 0, 300); spray(x, y, -Math.PI / 2, 22, S * .0014, { col: ['#f2f4f5', '#aeb6bb', '#4b5358'], spread: 1.4, ms: 900, size: [1.5, 4] });
    add(1100, 0, p => { g.globalAlpha = Math.min(1, (1 - p) * 2); g.translate(x + p * S * .22, y - S * .3 * p + S * .75 * p * p); g.rotate(p * 9); g.fillStyle = '#cfd6da'; g.strokeStyle = '#1a120c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-S * .07, -S * .008); g.lineTo(S * .06, -S * .008); g.lineTo(S * .08, 0); g.lineTo(S * .06, S * .008); g.lineTo(-S * .06, S * .008); g.closePath(); g.fill(); g.stroke(); });
  }

  // ---------- 몸놀림. translate·scale·rotate만 움직여 화면이 준 자리(transform)를 건드리지 않는다 ----------
  const anim = (el, fr, ms, easing = 'ease-out') => { if (!el || calm) return Promise.resolve(); const a = el.animate(fr, { duration: ms, easing }); a.playbackRate = spd(); return a.finished.catch(() => {}); };
  const shake = (el, amp, dir = 0) => anim(el, [1, -.7, .5, -.32, .18, 0].map((k, i) => ({ translate: `${(Math.cos(dir) * amp * k + (i % 2 ? .15 : -.15) * amp * Math.abs(k)).toFixed(1)}px ${(Math.sin(dir) * amp * k + (i % 2 ? .2 : -.2) * amp * Math.abs(k)).toFixed(1)}px` })), 300 + amp * 5);
  // 맞은 몸: 밀려났다가(짧게 굳고) 돌아온다
  const recoil = (el, dx, dy, rot = 0) => anim(el, [{ translate: '0 0', rotate: '0deg' }, { translate: `${dx}px ${dy}px`, rotate: `${rot}deg`, offset: .16, easing: 'linear' }, { translate: `${dx * 1.06}px ${dy}px`, rotate: `${rot}deg`, offset: .42, easing: 'cubic-bezier(.3,0,.2,1)' }, { translate: '0 0', rotate: '0deg' }], 560);
  // 치러 드는 몸: 뒤로 물렸다가 뛰어들고, 닿는 순간(약속이 풀릴 때)에 잠깐 멎고, 제자리로
  async function dash(el, dx, dy, grow = 1) {
    if (!el || calm) return sleep(200); const bx = -Math.sign(dx || 1) * 16;
    anim(el, [{ translate: '0 0', scale: '1', easing: 'ease-out' }, { translate: `${bx}px 4px`, scale: '1', offset: .22, easing: 'cubic-bezier(.7,0,.9,.4)' }, { translate: `${dx}px ${dy}px`, scale: String(grow), offset: .42, easing: 'linear' }, { translate: `${dx}px ${dy}px`, scale: String(grow), offset: .58, easing: 'cubic-bezier(.3,0,.2,1)' }, { translate: '0 0', scale: '1' }], 760);
    setTimeout(() => ghost(el, 2), 210 / spd()); await sleep(310);
  }
  // 몸이 지나간 자리의 잔상
  function ghost(el, n = 1, ms = 320) {
    if (calm || !el) return;
    for (let i = 0; i < n; i++) setTimeout(() => el.querySelectorAll('img').forEach(im => { const r = im.getBoundingClientRect(), c = new Image(); c.src = im.src; c.className = 'st-ghost'; c.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none;z-index:1;filter:brightness(.5) saturate(.4) blur(1.5px)`; (el.parentNode || document.body).insertBefore(c, el); const a = c.animate([{ opacity: .42 }, { opacity: 0 }], { duration: ms }); a.onfinish = a.oncancel = () => c.remove(); }), i * 55 / spd());
  }
  // 비켜 서는 몸
  const dodge = (el, dx) => { ghost(el, 2, 420); return anim(el, [{ translate: '0 0', rotate: '0deg' }, { translate: `${dx}px 6px`, rotate: `${dx < 0 ? -3 : 3}deg`, offset: .3 }, { translate: `${dx}px 6px`, rotate: `${dx < 0 ? -2 : 2}deg`, offset: .55 }, { translate: '0 0', rotate: '0deg' }], 640, 'cubic-bezier(.2,.8,.2,1)'); };
  return { read, paint, guard, emit, clash, snap, shake, recoil, dash, dodge, ghost };
})();
