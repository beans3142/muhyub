// 공용 타격 연출 — 검: 검흔(하나·무수히), 일도양단 / 권·장·지·풍: 뚫림, 충격파
// FX.beat(beat, 대상 요소, 실제 쓴 초식 이름) 하나로 부른다. 대상 요소 안의 img 를 그대로 쓴다.
(() => {
// 가려진 창에서도 흐르는 프레임(알트탭 멈춤, 2026-12-16)
const raf = f => document.hidden ? setTimeout(() => f(performance.now()), 30) : requestAnimationFrame(f);
const sleep = ms => new Promise(r => setTimeout(r, ms / (window.BOUT_SPEED || 1))); // 배속(auto.js)
const BLUNT = /[권장지풍]$/;
const kindOf = (b, art) => b.fx || (BLUNT.test(art || b.art || '') ? 'fist' : 'slash');
const imgsOf = el => el.tagName === 'IMG' ? [el] : [...el.querySelectorAll('img')].filter(i => i.getBoundingClientRect().width > 4 && getComputedStyle(i).visibility !== 'hidden');
// 대상 무리면 앞줄 하나를 고른다(가장 큰 그림)
const lead = el => imgsOf(el).sort((a, b) => b.getBoundingClientRect().height * (+getComputedStyle(b).zIndex || 1) - a.getBoundingClientRect().height * (+getComputedStyle(a).zIndex || 1))[0];
// 연출은 화면 맨 위 층에 그린다. 칸 안에서만 보여야 하면(만화 칸) 그 칸 경계로 자른다
let clipEl = null;
function layer(cls) {
  const d = document.createElement('div'); d.className = 'fx-layer ' + (cls || '');
  const o = document.createElement('div'); o.className = 'fx-layer';
  if (clipEl) { const r = clipEl.getBoundingClientRect(); o.style.clipPath = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`; }
  o.appendChild(d); document.body.appendChild(o); d.drop = o; return d;
}
const drop = (n, ms) => { const o = n.drop || n; setTimeout(() => o.parentNode && o.parentNode.removeChild(o), ms); };
// 그림이 실제로 차지한 몸통 영역(투명 여백 제외 근사): 가로 가운데 60%, 세로 8~80%
function body(img) { if (window.FIGFIT) { const b = FIGFIT.body(img); return { x: b.x - b.w * .5, y: b.y(.08), w: b.w, h: b.h * .72, r: b.r }; } const r = img.getBoundingClientRect(); return { x: r.left + r.width * .2, y: r.top + r.height * .08, w: r.width * .6, h: r.height * .72, r }; }

// ---- 검흔: n 줄을 빠르게 긋고, 붉은 자국으로 남았다가 사라진다
async function marks(el, n, big) {
  const img = lead(el); if (!img) return; const B = body(img);
  const L = layer(); const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'fx-marks'); Object.assign(svg.style, { left: B.x - B.w * .25 + 'px', top: B.y + 'px', width: B.w * 1.5 + 'px', height: B.h + 'px' });
  svg.setAttribute('viewBox', '0 0 150 100'); svg.setAttribute('preserveAspectRatio', 'none'); L.appendChild(svg);
  for (let i = 0; i < n; i++) {
    const a = (Math.random() - .5) * (n > 3 ? 2.4 : 1.1) + (i % 2 ? .5 : -.5), len = big ? 70 + Math.random() * 50 : 40 + Math.random() * 40;
    const cx = 45 + Math.random() * 60, cy = 15 + Math.random() * 70, dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 2 * .55;
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', `M ${cx - dx} ${cy - dy} Q ${cx} ${cy + (Math.random() - .5) * 6} ${cx + dx} ${cy + dy}`);
    p.setAttribute('class', 'fx-cut'); p.style.setProperty('--w', (big ? 1.6 : 1.1) + Math.random() * .8); svg.appendChild(p);
    await sleep(n > 4 ? 45 : 110);
  }
  drop(L, 2600);
}

// ---- 일도양단: 그림을 떠서 선을 따라 둘로 가른다. 원본은 숨긴 채 남긴다(쓰러짐은 각 시안이 처리)
function snap(imgs) {
  const rs = imgs.map(i => i.getBoundingClientRect());
  const x0 = Math.min(...rs.map(r => r.left)), y0 = Math.min(...rs.map(r => r.top)), x1 = Math.max(...rs.map(r => r.right)), y1 = Math.max(...rs.map(r => r.bottom));
  const c = document.createElement('canvas'), k = Math.min(2, devicePixelRatio || 1); c.width = (x1 - x0) * k; c.height = (y1 - y0) * k;
  const g = c.getContext('2d'); g.scale(k, k);
  imgs.forEach((im, i) => {
    const r = rs[i]; let f = []; for (let n = im, d = 0; n && d < 3; n = n.parentElement, d++) { const v = getComputedStyle(n).filter; if (v && v !== 'none') f.push(v.replace(/drop-shadow\((?:[^()]|\([^()]*\))*\)/g, '')); }
    g.filter = f.join(' ').trim() || 'none'; g.globalAlpha = +getComputedStyle(im).opacity || 1;
    const fit = getComputedStyle(im).objectFit, nw = im.naturalWidth, nh = im.naturalHeight;
    if ((fit === 'cover' || fit === 'contain') && nw) {
      const s = fit === 'cover' ? Math.max(r.width / nw, r.height / nh) : Math.min(r.width / nw, r.height / nh), dw = nw * s, dh = nh * s;
      const [px, py] = getComputedStyle(im).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      g.save(); g.beginPath(); g.rect(r.left - x0, r.top - y0, r.width, r.height); g.clip();
      g.drawImage(im, r.left - x0 + (r.width - dw) * (isNaN(px) ? .5 : px), r.top - y0 + (r.height - dh) * (isNaN(py) ? .5 : py), dw, dh); g.restore();
    } else g.drawImage(im, r.left - x0, r.top - y0, r.width, r.height);
  });
  return { c, x0, y0, w: x1 - x0, h: y1 - y0 };
}
async function split(el, deg = -18) {
  const all = imgsOf(el); if (!all.length) return;
  // 무리는 앞줄 둘만 갈라 쓰러뜨리고 나머지는 남긴다
  const imgs = all.length > 2 ? all.slice(0, 3).filter((_, i) => i !== 1) : all;
  const S = snap(imgs), L = layer('fx-split');
  Object.assign(L.style, { left: S.x0 + 'px', top: S.y0 + 'px', width: S.w + 'px', height: S.h + 'px' });
  // 자르는 선: 몸 가운데(위 40%)를 지나는 직선
  const t = Math.tan(deg * Math.PI / 180), cy = 40 + 0, y1 = cy - t * 50, y2 = cy + t * 50;
  const half = (top) => { const d = document.createElement('div'); d.className = 'fx-half'; d.appendChild(top ? S.c : S.c.cloneNode()); if (!top) d.firstChild.getContext('2d').drawImage(S.c, 0, 0);
    d.style.clipPath = top ? `polygon(0 0, 100% 0, 100% ${y2}%, 0 ${y1}%)` : `polygon(0 ${y1}%, 100% ${y2}%, 100% 100%, 0 100%)`; L.appendChild(d); return d; };
  const lo = half(false), hi = half(true);
  const line = document.createElement('i'); line.className = 'fx-line'; line.style.top = cy + '%'; line.style.rotate = deg + 'deg'; L.appendChild(line);
  imgs.forEach(i => i.style.visibility = 'hidden');
  await sleep(380);   // 선만 지나가고 아직 붙어 있다 — 한 박자 뒤에 어긋난다
  const ux = Math.cos(deg * Math.PI / 180), uy = Math.sin(deg * Math.PI / 180);
  hi.style.translate = `${-ux * S.w * .2}px ${-uy * S.w * .2 - S.h * .05}px`; hi.style.rotate = (deg < 0 ? -9 : 9) + 'deg';
  // 갈린 자리에서 피가 튄다
  for (let i = 0; i < 22; i++) { const d = document.createElement('i'); d.className = 'fx-bit'; const fx = Math.random(), a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 30 + Math.random() * 120;
    Object.assign(d.style, { left: fx * 100 + '%', top: (y1 + (y2 - y1) * fx) + '%', '--tx': Math.cos(a) * v + 'px', '--ty': Math.sin(a) * v + 'px', '--s': 3 + Math.random() * 7 + 'px' }); L.appendChild(d); }
  lo.style.translate = `${ux * S.w * .02}px ${S.h * .04}px`;
  L.classList.add('go'); drop(L, 2000);
  await sleep(1300);
}

// ---- 뚫림: 장력·지력이 몸을 꿰뚫는다. 구멍 너머로 뒤 배경이 보인다
async function hole(el, kill) {
  const img = lead(el); if (!img) return; const r = img.getBoundingClientRect();
  const b = body(img), X = b.x + b.w * .5 - r.left, Y = b.y + b.h * .33 - r.top, R = Math.min(b.w * .5, b.h * .15);
  const L = layer(); const ring = document.createElement('i'); ring.className = 'fx-ring';
  Object.assign(ring.style, { left: r.left + X + 'px', top: r.top + Y + 'px', '--r': R * 2 + 'px' }); L.appendChild(ring);
  const rim = document.createElement('i'); rim.className = 'fx-rim'; Object.assign(rim.style, { left: r.left + X + 'px', top: r.top + Y + 'px', width: R * 2 + 'px', height: R * 2 + 'px' }); L.appendChild(rim);
  for (let i = 0; i < 16; i++) { const d = document.createElement('i'); d.className = 'fx-bit'; const a = Math.random() * Math.PI * 2, v = R * (1.5 + Math.random() * 3);
    Object.assign(d.style, { left: r.left + X + 'px', top: r.top + Y + 'px', '--tx': Math.cos(a) * v + 'px', '--ty': Math.sin(a) * v * .6 + 'px', '--s': 3 + Math.random() * 6 + 'px' }); L.appendChild(d); }
  const set = q => { const m = `radial-gradient(circle ${R * q}px at ${X}px ${Y}px, transparent 96%, #000 100%)`; img.style.maskImage = m; img.style.webkitMaskImage = m; };
  const t0 = performance.now();
  await new Promise(done => { (function f(now) { const q = Math.min(1, (now - t0) / 140); set(q); q < 1 ? raf(f) : done(); })(t0); });
  if (kill) { await sleep(900); img.classList.add('fx-die'); rim.classList.add('out'); drop(L, 1400); return; }
  await sleep(1100); rim.classList.add('out'); drop(L, 900);
  const t1 = performance.now();
  await new Promise(done => { (function f(now) { const q = 1 - Math.min(1, (now - t1) / 500); set(q); q > 0 ? raf(f) : done(); })(t1); });
  img.style.maskImage = img.style.webkitMaskImage = '';
}

// ---- 충격: 주먹·장력이 박힌 자리에 둥근 파문과 바람 줄기
async function fist(el) {
  const img = lead(el); if (!img) return; const r = img.getBoundingClientRect(), x = r.left + r.width * .5, y = r.top + r.height * .36;
  const L = layer();
  [0, 1, 2].forEach(i => { const w = document.createElement('i'); w.className = 'fx-wave'; Object.assign(w.style, { left: x + 'px', top: y + 'px', '--r': r.width * (.5 + i * .3) + 'px', animationDelay: i * 70 + 'ms' }); L.appendChild(w); });
  for (let i = 0; i < 9; i++) { const s = document.createElement('i'); s.className = 'fx-gust'; const a = (Math.random() - .5) * .9; Object.assign(s.style, { left: x + 'px', top: y + (Math.random() - .5) * r.height * .3 + 'px', rotate: a + 'rad', '--l': r.width * (.6 + Math.random() * .8) + 'px', animationDelay: i * 25 + 'ms' }); L.appendChild(s); }
  const core = document.createElement('i'); core.className = 'fx-core'; Object.assign(core.style, { left: x + 'px', top: y + 'px', '--r': r.width * .5 + 'px' }); L.appendChild(core);
  img.classList.add('fx-dent'); setTimeout(() => img.classList.toggle('fx-dent', false), 500);
  drop(L, 1200); await sleep(500);
}

const FX = {
  kindOf,
  async beat(b, el, art, clip) {
    if (!el) return; const k = kindOf(b, art); clipEl = clip || null;
    if (k === 'marks') return marks(el, 11, true);
    if (k === 'split') return split(el, b.deg != null ? b.deg : -18);
    if (k === 'hole') return hole(el, !!b.kill);
    if (k === 'fist') return fist(el);
    return marks(el, b.k === 'fall' ? 3 : 1 + (Math.random() < .5), b.k === 'fall');
  },
  marks, split, hole, fist,
};
window.FX = FX;
const css = document.createElement('style'); css.textContent = `
.fx-layer { position: fixed; inset: 0; pointer-events: none; z-index: 60; }
.fx-marks { position: fixed; overflow: visible; }
.fx-cut { fill: none; stroke: #fff; stroke-width: var(--w); stroke-linecap: round; vector-effect: non-scaling-stroke; stroke-dasharray: 400; stroke-dashoffset: 400; filter: drop-shadow(0 0 3px #fff) drop-shadow(0 0 8px rgba(255,255,255,.7));
  animation: fxDraw .12s ease-out forwards, fxScar 2.4s .14s forwards; }
@keyframes fxDraw { to { stroke-dashoffset: 0; } }
@keyframes fxScar { 8% { stroke: #fff; } 30% { stroke: #b31d14; filter: none; stroke-width: calc(var(--w) * .6); } 70% { opacity: .9; } 100% { stroke: #7a120c; stroke-width: calc(var(--w) * .6); opacity: 0; filter: none; } }
.fx-split { position: fixed; inset: auto; }
.fx-half { position: absolute; inset: 0; transition: translate .7s cubic-bezier(.2,.7,.3,1), rotate .9s cubic-bezier(.2,.7,.3,1), opacity .6s .9s; }
.fx-half canvas { width: 100%; height: 100%; display: block; }
.fx-split.go .fx-half { opacity: 0; }
.fx-line { position: absolute; left: -6%; width: 112%; height: 4px; margin-top: -2px; background: #fff; box-shadow: 0 0 10px #fff, 0 0 26px rgba(255,255,255,.8); transform-origin: 50% 50%; animation: fxLine .5s ease-out forwards; }
@keyframes fxLine { from { clip-path: inset(0 100% 0 0); } 40% { clip-path: inset(0 0 0 0); opacity: 1; } to { clip-path: inset(0 0 0 0); opacity: 0; } }
.fx-ring { position: absolute; width: var(--r); height: var(--r); margin: calc(var(--r) / -2) 0 0 calc(var(--r) / -2); border-radius: 50%; border: 3px solid rgba(255,255,255,.9); animation: fxRing .6s ease-out forwards; }
@keyframes fxRing { from { transform: scale(.2); opacity: 1; } to { transform: scale(3.2); opacity: 0; border-width: 1px; } }
.fx-rim { position: absolute; translate: -50% -50%; border-radius: 50%; box-shadow: inset 0 0 0 2px rgba(20,8,6,.9), inset 0 0 14px 6px rgba(120,10,6,.55), 0 0 0 1px rgba(0,0,0,.5); transition: opacity .5s; }
.fx-rim.out { opacity: 0; }
.fx-bit { position: absolute; width: var(--s); height: var(--s); border-radius: 50%; background: #8f1510; animation: fxBit .7s ease-out forwards; }
@keyframes fxBit { to { transform: translate(var(--tx), var(--ty)); opacity: 0; } }
img.fx-die { transition: opacity 1s .2s, filter 1s; opacity: 0 !important; filter: brightness(.3) !important; }
.fx-wave { position: absolute; width: var(--r); height: var(--r); margin: calc(var(--r) / -2) 0 0 calc(var(--r) / -2); border-radius: 50%; border: 4px solid rgba(255,250,235,.95); box-shadow: 0 0 0 2px rgba(40,20,10,.35), inset 0 0 0 1px rgba(40,20,10,.3), 0 0 18px rgba(255,255,255,.6); opacity: 0; animation: fxWave .55s ease-out forwards; }
@keyframes fxWave { from { transform: scale(.15); opacity: 1; } to { transform: scale(1); opacity: 0; } }
.fx-gust { position: absolute; width: var(--l); height: 2px; transform-origin: 0 50%; background: linear-gradient(90deg, rgba(255,255,255,.9), transparent); animation: fxGust .45s ease-out forwards; opacity: 0; }
@keyframes fxGust { from { transform: scaleX(.1); opacity: 1; } to { transform: scaleX(1) translateX(10%); opacity: 0; } }
.fx-core { position: absolute; width: var(--r); height: var(--r); margin: calc(var(--r) / -2) 0 0 calc(var(--r) / -2); border-radius: 50%; background: radial-gradient(circle, #fff 0 18%, rgba(255,240,210,.7) 30%, transparent 62%); animation: fxCore .35s ease-out forwards; }
@keyframes fxCore { from { transform: scale(.3); } to { transform: scale(1.3); opacity: 0; } }
img.fx-dent { animation: fxDent .5s ease-out !important; }
@keyframes fxDent { 20% { transform: scale(.96, 1.02) translateX(-2%); } }
`; document.head.appendChild(css);
})();
