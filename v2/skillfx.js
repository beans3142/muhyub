// 고비 연출(스킬 이펙트풍 모션그래픽). window.SKFX(kind, theme), window.SKFX_THEME(faction)
// 2026-12-14 사용자 요구가 쌓인 순서:
//  - 경지·관문·귀한 특성을 얻을 때 화면 전체를 암전시키고 글자 없이 화려한 모션그래픽으로(그림 덧씌우기 말고)
//  - 마법진은 무협이 아니다. 붓 느낌이 좋다. 문파마다 컨셉 컬러와 문파 이펙트(화산 매화, 무당 태극 …)
//  - 그린 예시: 굽은 선들이 사방에서 모여들어 꽃(삼화)을 이루고, 둘레에 네온 빛 튐이 반짝이는 느낌
// 흐름: 암전 → 붓선 여러 가닥이 휘어 날아들며 모양을 이룸 → 다 이루는 순간 터짐(번쩍·충격파·흔들림·불티)
//       → 모양이 네온처럼 숨 쉬고 둘레에 빛 튐, 문파 입자(매화잎·눈·불티…) → (삼화는 세 꽃이 하나로) → 선이 풀리며 끝
(function () {
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = x => x * x * (3 - 2 * x), eOut = x => 1 - Math.pow(1 - x, 3), eIn = x => x * x * x;
  // 고비의 결(불티·빛 튐 색)
  const PAL = {
    qi: '#ffcf6a', gang: '#bfeaff', flower: '#ffe2a8', five: '#ffffff', heaven: '#f4f8ff', bone: '#ffd98a', meridian: '#ff8a7a',
    youth: '#ffc1d6', calm: '#cfe8ff', demon: '#ff2b3a', poison: '#6dff9a', iron: '#ffd36a', awaken: '#ffe08a'
  };
  // 문파 컨셉 컬러(c1 선과 빛, c2 속심)와 문파 이펙트(m: 모양·입자)
  const FAC_THEME = {
    huashan: { c1: '#ff5d8a', c2: '#ffe0ea', m: 'plum' }, wudang: { c1: '#7fb4ff', c2: '#eef4ff', m: 'taiji' }, shaolin: { c1: '#ffc23a', c2: '#fff0c0', m: 'buddha' },
    emei: { c1: '#c9a2ff', c2: '#fbf2ff', m: 'lotus' }, tang: { c1: '#3fe07a', c2: '#d0ffe0', m: 'needle' }, namgung: { c1: '#5fc8ff', c2: '#ffffff', m: 'thunder' },
    zhuge: { c1: '#4fe0cc', c2: '#e0fff8', m: 'bagua' }, peng: { c1: '#ff7a2a', c2: '#ffe0b0', m: 'blade' }, murong: { c1: '#b07aff', c2: '#f0e4ff', m: 'cloud' },
    gaibang: { c1: '#ffab3a', c2: '#fff0c0', m: 'cloud' }, kunlun: { c1: '#a8dcff', c2: '#ffffff', m: 'snow' }, xueshan: { c1: '#a8dcff', c2: '#ffffff', m: 'snow' },
    bingung: { c1: '#8fe4ff', c2: '#ffffff', m: 'snow' }, demon: { c1: '#ff2236', c2: '#ffb08a', m: 'blood' }, quanzhen: { c1: '#7fb4ff', c2: '#eef4ff', m: 'taiji' },
    qingcheng: { c1: '#5fe0a8', c2: '#e8fff2', m: 'sword' }, zhongnan: { c1: '#8fbcff', c2: '#f0f6ff', m: 'sword' }, diancang: { c1: '#ffcf6a', c2: '#fff4d0', m: 'sword' },
    kongtong: { c1: '#ffa060', c2: '#ffe6c8', m: 'cloud' }, potala: { c1: '#ff9a3a', c2: '#ffe0a0', m: 'buddha' }, songshanp: { c1: '#ffc23a', c2: '#fff0c0', m: 'buddha' },
  };
  function themeOf(f) {
    if (!f) return { c1: '#ffcf6a', c2: '#fff4d6', m: 'cloud' };
    if (FAC_THEME[f.id]) return FAC_THEME[f.id];
    if (f.lad === 'demon') return FAC_THEME.demon;
    if (f.t === '사') return { c1: '#b45cff', c2: '#ffd0f0', m: 'smoke' };
    if (f.rel === '불') return FAC_THEME.shaolin;
    if (f.rel === '도') return FAC_THEME.wudang;
    if (f.lad === 'clan') return { c1: '#7fa4ff', c2: '#ffe8b0', m: 'sword' };
    return { c1: '#8fc8ff', c2: '#ffffff', m: 'sword' };
  }
  const SPR = {};
  function sprite(col) {
    if (SPR[col]) return SPR[col];
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, col); g.addColorStop(0.45, col + '55'); g.addColorStop(1, col + '00');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return (SPR[col] = c);
  }
  const SMOKE = {};
  function smoke(col) {
    if (SMOKE[col]) return SMOKE[col];
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    for (let i = 0; i < 14; i++) { const px = rnd(34, 94), py = rnd(34, 94), r = rnd(16, 34), g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col + '40'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
    return (SMOKE[col] = c);
  }

  // ── 모양: 단위 좌표(가운데 0,0, 반지름 1 안팎)의 선 묶음 ──
  const M = 44; // 선 하나의 점 수(날아드는 선과 이룰 모양을 같은 수로 맞춘다)
  const resample = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = L[L.length - 1] || 1, out = []; let j = 0; for (let k = 0; k < M; k++) { const d = T * k / (M - 1); while (j < L.length - 2 && L[j + 1] < d) j++; const u = (d - L[j]) / ((L[j + 1] - L[j]) || 1); out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u]); } return out; };
  const arc = (x, y, r, a0, a1, n = 30, sy = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r * sy]; });
  const cub = (p0, p1, p2, p3, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map(k => v * v * v * p0[k] + 3 * v * v * u * p1[k] + 3 * v * u * u * p2[k] + u * u * u * p3[k]); });
  const xf = (pts, x, y, s, r = 0) => pts.map(([a, b]) => [x + (a * Math.cos(r) - b * Math.sin(r)) * s, y + (a * Math.sin(r) + b * Math.cos(r)) * s]);
  const pol = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  // 꽃잎 하나(둥근 매화잎이면 round, 뾰족한 연잎이면 아니다)
  function petalLine(a, inner, outer, half, round) {
    const p0 = pol(a - half * 0.5, inner), p3 = pol(a + half * 0.5, inner);
    if (round) return cub(p0, pol(a - half * 1.05, outer * 1.3), pol(a + half * 1.05, outer * 1.3), p3, 30);
    return cub(p0, pol(a - half * 0.9, outer * 0.75), pol(a - half * 0.08, outer), pol(a, outer)).concat(cub(pol(a, outer), pol(a + half * 0.08, outer), pol(a + half * 0.9, outer * 0.75), p3).slice(1));
  }
  const curl = (r0, turns = 1.4, rot = 0) => Array.from({ length: 30 }, (_, i) => { const u = i / 29, a = rot + u * turns * TAU, r = r0 * (1 - u * 0.85); return pol(a, r); });
  function flower(style, rot) {
    const L = [];
    if (style === 'plum') { for (let i = 0; i < 5; i++) L.push(petalLine(rot + i / 5 * TAU, 0.1, 0.9, 0.72, true)); for (let i = 0; i < 7; i++) { const a = rot + i / 7 * TAU + 0.3, e = pol(a, 0.42); L.push([pol(a, 0.1), e]); L.push(arc(e[0], e[1], 0.04, 0, TAU, 8)); } L.push(arc(0, 0, 0.12, 0, TAU, 20)); }
    else if (style === 'lotus') { for (let i = 0; i < 8; i++) L.push(petalLine(rot + i / 8 * TAU, 0.18, 1, 0.55, false)); for (let i = 0; i < 6; i++) L.push(petalLine(rot + i / 6 * TAU + 0.5, 0.1, 0.58, 0.7, false)); L.push(arc(0, 0, 0.14, 0, TAU, 20)); }
    else { for (let i = 0; i < 6; i++) L.push(petalLine(rot + i / 6 * TAU, 0.15, 1, 0.8, false)); L.push(curl(0.32, 1.3, rot)); }
    return L;
  }
  function taiji() { return [arc(0, 0, 1, 0, TAU, 60), arc(0, -0.5, 0.5, -Math.PI / 2, Math.PI / 2, 24).concat(arc(0, 0.5, 0.5, -Math.PI / 2, -Math.PI * 1.5, 24).slice(1)), arc(0, -0.5, 0.13, 0, TAU, 16), arc(0, 0.5, 0.13, 0, TAU, 16)]; }
  function bagua() { const L = [arc(0, 0, 0.42, 0, TAU, 40)]; const tri = [7, 0, 5, 2, 6, 1, 4, 3]; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < 3; k++) { const r = 0.62 + k * 0.13, tx = -s, ty = c, px = c * r, py = s * r, w = 0.17; if ((tri[i] >> k) & 1) L.push([[px - tx * w, py - ty * w], [px + tx * w, py + ty * w]]); else { L.push([[px - tx * w, py - ty * w], [px - tx * w * 0.2, py - ty * w * 0.2]]); L.push([[px + tx * w * 0.2, py + ty * w * 0.2], [px + tx * w, py + ty * w]]); } } } return L; }
  function sword(rot) { const b = [[-0.06, 0.25], [-0.06, -0.95], [0, -1.1], [0.06, -0.95], [0.06, 0.25]]; return [b, [[-0.28, 0.25], [0.28, 0.25]], [[0, 0.25], [0, 0.6]], arc(0, 0.68, 0.08, 0, TAU, 12)].map(l => xf(l, 0, 0, 1, rot)); }
  function saber(rot) { const b = cub([-0.07, 0.3], [-0.1, -0.3], [0.05, -0.8], [0.25, -1.05]).concat(cub([0.25, -1.05], [0.2, -0.7], [0.14, -0.2], [0.09, 0.3]).slice(1)); return [b, [[-0.25, 0.3], [0.25, 0.3]], [[0, 0.3], [0, 0.65]]].map(l => xf(l, 0, 0, 1, rot)); }
  function cloud(x, y, s, flip) { const f = flip ? -1 : 1; return [xf(curl(0.5, 1.2, 0).map(([a, b]) => [a * f, b]), x, y, s), xf(cub([0.5 * f, 0.1], [1.2 * f, 0.4], [1.6 * f, -0.2], [1.1 * f, -0.4]), x, y, s), xf(curl(0.3, 1.1, Math.PI).map(([a, b]) => [a * f + 1.05 * f, b - 0.15]), x, y, s)]; }
  function snowflake() { const L = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; L.push([[0, 0], pol(a, 1)]); for (const d of [0.45, 0.72]) L.push([pol(a + 0.35, d + 0.22), pol(a, d), pol(a - 0.35, d + 0.22)]); } return L; }
  function flames() { const L = []; for (let i = -2; i <= 2; i++) { const x = i * 0.28, h = 1 - Math.abs(i) * 0.2; L.push(cub([x - 0.2, 0.6], [x - 0.4, 0], [x + 0.2, -0.4 * h], [x + 0.05 * i, -1.1 * h]).concat(cub([x + 0.05 * i, -1.1 * h], [x + 0.1, -0.5 * h], [x + 0.4, 0.1], [x + 0.2, 0.6]).slice(1))); } L.push(arc(0, 0.35, 0.28, 0, TAU, 24)); return L; }
  function drop() { return [cub([0, -1], [0.1, -0.6], [0.6, -0.1], [0.5, 0.3]).concat(arc(0, 0.3, 0.5, 0, Math.PI, 20).slice(1)).concat(cub([-0.5, 0.3], [-0.6, -0.1], [-0.1, -0.6], [0, -1]).slice(1)), arc(-0.15, 0.25, 0.12, 0, TAU, 12), arc(0.75, -0.6, 0.12, 0, TAU, 12), arc(-0.8, -0.35, 0.09, 0, TAU, 12), [[0.95, 0.2], [1.5, 0.05]], [[-0.95, 0.5], [-1.5, 0.4]], [[0.8, 0.75], [1.35, 0.95]]]; }
  function hexes() { const L = []; for (const r of [1, 0.72, 0.44]) L.push(arc(0, 0, r, -Math.PI / 2, Math.PI * 1.5, 6)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2; L.push([pol(a, 0.44), pol(a, 1)]); } return L; }
  function star5() { const pts = [0, 2, 4, 1, 3, 0].map(i => pol(-Math.PI / 2 + i / 5 * TAU, 0.95)); return [pts, arc(0, 0, 1, 0, TAU, 50)].concat([0, 1, 2, 3, 4].map(i => { const c = pol(-Math.PI / 2 + i / 5 * TAU, 0.95); return arc(c[0], c[1], 0.16, 0, TAU, 14); })); }
  function loop() { return [arc(0, 0, 1, 0, TAU, 60).map(([a, b]) => [a * 0.45, b]), arc(0, -1, 0.17, 0, TAU, 14), arc(0, 1, 0.17, 0, TAU, 14), arc(0, 0, 0.12, 0, TAU, 12), [[0, -0.8], [0, 0.8]]]; }
  function cracks() { const L = []; for (let i = 0; i < 10; i++) { let a = i / 10 * TAU + rnd(-0.2, 0.2), x = 0, y = 0; const l = [[0, 0]]; for (let k = 0; k < 6; k++) { a += rnd(-0.5, 0.5); x += Math.cos(a) * 0.18; y += Math.sin(a) * 0.18; l.push([x, y]); } L.push(l); } L.push(arc(0, 0, 0.3, 0, TAU, 20)); return L; }
  const ripples = () => [0.35, 0.6, 0.85, 1.1].map(r => arc(0, 0, r, 0, TAU, 50));
  // 싸움 중 깨달음의 결(묘리마다). 2026-12-15 사용자: 전투 중 깨달음에도 고비 연출 같은 이펙트를
  const swifts = () => [[-0.5, 0.95], [0, 1.25], [0.5, 0.85]].map(([o, l]) => xf(cub([-l, 0.12], [-l * 0.3, -0.16], [l * 0.3, -0.16], [l, 0.04]), o * 0.55, o * 0.9, 1, -0.62));                  // 쾌: 스쳐 가는 세 줄기 칼바람
  const peaks = () => [[[-1.1, 0.6], [-0.55, -0.35], [-0.2, 0.2], [0.25, -0.95], [0.7, 0.05], [1.1, -0.3], [1.1, 0.6]], [[-1.2, 0.6], [1.2, 0.6]], [[0.25, -0.95], [0.25, 0.6]]]; // 강: 솟은 산
  const weight = () => [arc(0, 0, 0.7, 0, TAU, 50), arc(0, 0, 0.3, 0, TAU, 30), [[-1.15, 0.95], [1.15, 0.95]], [[-0.85, 1.12], [0.85, 1.12]], [[0, -1.1], [0, -0.7]]]; // 중: 내리누르는 무게
  const waves = () => [-0.5, 0, 0.5].map((y, i) => Array.from({ length: 40 }, (_, k) => { const u = k / 39; return [-1.15 + 2.3 * u, y + Math.sin(u * TAU * 1.25 + i) * 0.2]; })).concat([curl(0.35, 1.3, 0).map(([a, b]) => [a + 0.6, b - 0.85])]); // 유: 흐르는 물
  const turns = () => [curl(1, 2.1, 0), curl(0.6, 1.5, Math.PI).map(([a, b]) => [-a * 0.9, b * 0.9])];                                                   // 변: 꺾여 도는 소용돌이
  const ghosts = () => [-0.36, 0, 0.36].map(dx => arc(dx, 0, 0.75, -Math.PI * 0.85, Math.PI * 0.85, 40));                                                // 환: 잔상처럼 겹친 원
  const eye = () => [cub([-1.15, 0], [-0.5, -0.75], [0.5, -0.75], [1.15, 0]), cub([-1.15, 0], [-0.5, 0.75], [0.5, 0.75], [1.15, 0]), arc(0, 0, 0.32, 0, TAU, 30), arc(0, 0, 0.1, 0, TAU, 12)].concat([0, 1, 2, 3, 4, 5].map(i => { const a = -Math.PI / 2 + (i - 2.5) * 0.32; return [pol(a, 0.95), pol(a, 1.25)]; })); // 읽기: 눈
  const MYO_SHAPE = { 'myo-쾌': swifts, 'myo-강': peaks, 'myo-중': weight, 'myo-유': waves, 'myo-변': turns, 'myo-환': ghosts, 'myo-read': eye, 'myo-평': ripples };

  // 고비·문파에 따라 이룰 모양(선 묶음, 화면 좌표). groups는 따로 숨 쉬는 덩어리(삼화의 세 꽃 등)
  function build(kind, th, cx, cy, S) {
    const emblem = (x, y, s) => {
      const m = th.m;
      if (m === 'plum') return flower('plum', 0).map(l => xf(l, x, y, s));
      if (m === 'lotus' || m === 'buddha') return flower('lotus', 0).map(l => xf(l, x, y, s));
      if (m === 'taiji') return taiji().map(l => xf(l, x, y, s));
      if (m === 'bagua') return bagua().concat(taiji().map(l => l.map(([a, b]) => [a * 0.36, b * 0.36]))).map(l => xf(l, x, y, s));
      if (m === 'snow') return snowflake().map(l => xf(l, x, y, s));
      if (m === 'blood') return flames().map(l => xf(l, x, y, s));
      if (m === 'needle') return drop().map(l => xf(l, x, y, s));
      if (m === 'blade') return saber(0.5).concat(saber(-0.5).map(l => l.map(([a, b]) => [-a, b]))).map(l => xf(l, x, y, s));
      if (m === 'thunder') return sword(0.4).concat([[[0.1, -1.1], [-0.25, -0.35], [0.2, -0.3], [-0.15, 0.6]]]).map(l => xf(l, x, y, s));
      if (m === 'smoke' || m === 'cloud') return cloud(-0.75, -0.1, 0.6, false).concat(cloud(0.75, 0.35, 0.5, true), cloud(-0.1, 0.75, 0.38, false)).map(l => xf(l, x, y, s));
      return sword(0.6).concat(sword(-0.6)).map(l => xf(l, x, y, s));
    };
    // 삼화취정·반로환동은 경지의 일이라 문파와 상관없이 같은 꽃(2026-12-15 사용자: 삼화취정은 공통인데 왜 매화냐). 문파 색만 따른다
    const flowerStyle = (kind === 'flower' || kind === 'youth') ? 'six' : th.m === 'plum' ? 'plum' : (th.m === 'lotus' || th.m === 'buddha') ? 'lotus' : 'six';
    if (kind === 'flower') { // 삼화취정: 세 꽃이 피고, 뒤에 하나로 모인다
      const pos = [[-1.05, 0.3], [1.05, 0.3], [0, -0.75]];
      return { groups: pos.map(([x, y], i) => ({ lines: flower(flowerStyle, 0).map(l => xf(l, cx + x * S, cy + y * S, S * 0.6)), x: cx + x * S, y: cy + y * S })), merge: true };
    }
    let L;
    if (MYO_SHAPE[kind]) L = MYO_SHAPE[kind]().map(l => xf(l, cx, cy, S));
    else if (kind === 'heaven' || kind === 'calm') L = (kind === 'heaven' ? taiji().map(l => xf(l, cx, cy, S * 0.8)) : []).concat(ripples().map(l => xf(l, cx, cy, S)));
    else if (kind === 'five') L = star5().map(l => xf(l, cx, cy, S));
    else if (kind === 'meridian') L = loop().map(l => xf(l, cx, cy, S));
    else if (kind === 'bone') L = cracks().map(l => xf(l, cx, cy, S * 1.4));
    else if (kind === 'demon') L = flames().map(l => xf(l, cx, cy, S));
    else if (kind === 'poison') L = drop().map(l => xf(l, cx, cy, S));
    else if (kind === 'iron') L = hexes().map(l => xf(l, cx, cy, S));
    else if (kind === 'gang') L = sword(0.75).concat(sword(-0.75)).map(l => xf(l, cx, cy, S * 1.05));
    else if (kind === 'youth') L = flower(flowerStyle, 0).map(l => xf(l, cx, cy, S));
    else L = emblem(cx, cy, S); // 절정·기 발출·그 밖: 문파의 상징
    return { groups: [{ lines: L, x: cx, y: cy }] };
  }

  // 싸움 화면(iframe)은 v2/index.html의 .skfx 규칙을 못 받으므로 여기서 한 번 넣는다
  function ensureCss() {
    if (document.getElementById('skfx-css')) return;
    const st = document.createElement('style'); st.id = 'skfx-css';
    st.textContent = '.skfx{position:fixed;inset:0;z-index:9000;pointer-events:all;background:radial-gradient(circle at 50% 50%,rgba(14,10,6,.95),#000);animation:skIn .25s ease both;transition:opacity .45s ease}.skfx.out{opacity:0;pointer-events:none}.skfx canvas{position:absolute;inset:0;width:100%;height:100%}@keyframes skIn{from{opacity:0}to{opacity:1}}.skfx.fx-demon{background:radial-gradient(circle,rgba(40,0,4,.96),#000)}.skfx.fx-poison{background:radial-gradient(circle,rgba(2,24,10,.96),#000)}.skfx.fight{background:radial-gradient(circle at 50% 50%,rgba(14,10,6,.82),rgba(0,0,0,.93))}@media (prefers-reduced-motion:reduce){.skfx{display:none}}';
    document.head.appendChild(st);
  }
  // ── 채워 그리는 문파 문양(2026-12-15 사용자: 화산이면 매화 꽃잎 같은 걸로. 알아보기 힘든 선만 그어 놓은 건 안 된다) ──
  // 꽃잎 하나, 꽃 한 송이를 실제 모양으로 채워 그린다. 선이 아니라 면이고, 가운데가 밝고 끝이 짙다.
  const MOTIF_COL = { plum: ['#fff0f4', '#ff7aa2', '#d8335f'], lotus: ['#fffaf0', '#ffd27a', '#e0a020'], buddha: ['#fffaf0', '#ffd27a', '#e0a020'], snow: ['#ffffff', '#cdeeff', '#7fc8ff'], taiji: ['#ffffff', '#cfe0ff', '#24324a'], blood: ['#ffe0c0', '#ff4a3a', '#8a0010'], needle: ['#eafff0', '#5fe08a', '#167a3a'], thunder: ['#ffffff', '#9fdcff', '#2f7fd0'], blade: ['#fff4e0', '#ffa860', '#c04a10'], cloud: ['#ffffff', '#ffe2a8', '#d0a050'], smoke: ['#fff0ff', '#d08aff', '#6a2aa0'], bagua: ['#f0fffb', '#7fe8d6', '#1f8a7a'], sword: ['#ffffff', '#cfe6ff', '#5f8fd0'] };
  function petalPath(c, m, s) { // 원점에서 위(-y)로 뻗은 꽃잎/조각 하나
    c.beginPath();
    if (m === 'plum') { c.moveTo(0, 0); c.bezierCurveTo(-s * 0.75, -s * 0.25, -s * 0.62, -s * 1.05, 0, -s * 0.95); c.bezierCurveTo(s * 0.62, -s * 1.05, s * 0.75, -s * 0.25, 0, 0); }
    else if (m === 'lotus' || m === 'buddha') { c.moveTo(0, 0); c.bezierCurveTo(-s * 0.45, -s * 0.3, -s * 0.35, -s * 0.85, 0, -s * 1.15); c.bezierCurveTo(s * 0.35, -s * 0.85, s * 0.45, -s * 0.3, 0, 0); }
    else if (m === 'blood') { c.moveTo(0, 0); c.bezierCurveTo(-s * 0.5, -s * 0.3, -s * 0.15, -s * 0.7, -s * 0.05, -s * 1.2); c.bezierCurveTo(s * 0.3, -s * 0.7, s * 0.5, -s * 0.35, 0, 0); }
    else if (m === 'needle') { c.moveTo(-s * 0.06, 0); c.lineTo(0, -s * 1.2); c.lineTo(s * 0.06, 0); c.closePath(); }
    else { c.moveTo(0, 0); c.bezierCurveTo(-s * 0.18, -s * 0.4, -s * 0.12, -s * 0.9, 0, -s * 1.2); c.bezierCurveTo(s * 0.32, -s * 0.85, s * 0.22, -s * 0.35, 0, 0); } // 검기·잎 한 조각
  }
  function fillPetal(c, m, x, y, s, rot, a, col) {
    if (a <= 0.01) return; const C = col || MOTIF_COL[m] || MOTIF_COL.sword;
    c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = a;
    if (m === 'snow') { c.strokeStyle = C[1]; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.lineWidth = s * 0.16; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s); c.moveTo(0, -s * 0.55); c.lineTo(-s * 0.25, -s * 0.78); c.moveTo(0, -s * 0.55); c.lineTo(s * 0.25, -s * 0.78); c.stroke(); } c.restore(); return; }
    if (m === 'taiji') { taijiFill(c, 0, 0, s * 0.6, C); c.restore(); return; }
    const g = c.createLinearGradient(0, 0, 0, -s * 1.1); g.addColorStop(0, C[0]); g.addColorStop(0.45, C[1]); g.addColorStop(1, C[2]);
    petalPath(c, m, s); c.fillStyle = g; c.fill();
    c.globalAlpha = a * 0.5; c.strokeStyle = C[2]; c.lineWidth = Math.max(0.6, s * 0.04); c.stroke();
    c.restore(); c.globalAlpha = 1;
  }
  function taijiFill(c, x, y, r, C) {
    c.save(); c.translate(x, y);
    c.fillStyle = C[0]; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); c.arc(0, r / 2, r / 2, Math.PI / 2, -Math.PI / 2, true); c.arc(0, -r / 2, r / 2, Math.PI / 2, -Math.PI / 2); c.fill();
    c.fillStyle = C[2]; c.beginPath(); c.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5); c.arc(0, -r / 2, r / 2, -Math.PI / 2, Math.PI / 2, true); c.arc(0, r / 2, r / 2, -Math.PI / 2, Math.PI / 2); c.fill();
    c.fillStyle = C[2]; c.beginPath(); c.arc(0, -r / 2, r * 0.14, 0, TAU); c.fill(); c.fillStyle = C[0]; c.beginPath(); c.arc(0, r / 2, r * 0.14, 0, TAU); c.fill();
    c.strokeStyle = C[1]; c.lineWidth = Math.max(1, r * 0.04); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.restore();
  }
  // 꽃 한 송이(문양 하나): open 0→1로 피어난다
  function bloom(c, m, x, y, r, rot, open, a, col) {
    if (a <= 0.01 || open <= 0) return; const C = col || MOTIF_COL[m] || MOTIF_COL.sword, o = ease(cl(open));
    if (m === 'taiji' || m === 'bagua') { c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(rot); taijiFill(c, 0, 0, r * 0.7 * o, C); c.restore(); c.globalAlpha = 1; return; }
    if (m === 'snow') { fillPetal(c, 'snow', x, y, r * o, rot, a, C); return; }
    const n = m === 'plum' ? 5 : (m === 'lotus' || m === 'buddha') ? 8 : m === 'blood' ? 7 : m === 'needle' ? 12 : 6;
    if (m === 'lotus' || m === 'buddha') for (let i = 0; i < n; i++) fillPetal(c, m, x, y, r * 0.72 * o, rot + (i + 0.5) / n * TAU, a * 0.8, C);
    for (let i = 0; i < n; i++) fillPetal(c, m, x, y, r * (m === 'plum' ? 0.62 : 0.95) * o, rot + i / n * TAU, a, C);
    c.save(); c.globalAlpha = a; c.translate(x, y);
    if (m === 'plum') { c.fillStyle = '#8a1030'; c.beginPath(); c.arc(0, 0, r * 0.13 * o, 0, TAU); c.fill(); c.strokeStyle = '#ffe9a0'; c.lineWidth = Math.max(0.8, r * 0.018); c.fillStyle = '#ffe070'; for (let i = 0; i < 12; i++) { const aa = rot + i / 12 * TAU, l = r * (0.26 + 0.07 * (i % 3)) * o; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(aa) * l, Math.sin(aa) * l); c.stroke(); c.beginPath(); c.arc(Math.cos(aa) * l, Math.sin(aa) * l, r * 0.03 * o, 0, TAU); c.fill(); } }
    else { c.fillStyle = C[0]; c.beginPath(); c.arc(0, 0, r * 0.12 * o, 0, TAU); c.fill(); }
    c.restore(); c.globalAlpha = 1;
  }
  // 싸움 중 깨달음(채워 그린 꽃잎·문양). 묘리는 꽃잎이 오는 몸놀림으로 가른다:
  // 쾌 = 한쪽에서 비스듬히 쏟아지는 꽃잎 바람, 유 = 감겨 도는 소용돌이, 강·중 = 사방에서 내리꽂혀 한 점에 부딪힘, 변·환 = 잔상을 끌며 휘돎, 읽기 = 멈춘 듯 떠 있다가 한꺼번에 모임
  // 다 모이면 한 송이가 피어나고(터짐·충격파), 잠시 숨 쉬다 꽃잎으로 흩어진다. 돈오는 더 크고 오래, 흰 섬광과 겹꽃.
  function fightFx(kind, th, SPD) {
    const ov = document.createElement('div'); ov.className = 'skfx fight'; ov.innerHTML = '<canvas></canvas>'; document.body.appendChild(ov);
    const cv = ov.firstChild, c = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; c.scale(dpr, dpr);
    const shade = (h, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
    const m = th.m || 'sword', C = m === 'plum' || m === 'taiji' || !/^#[0-9a-f]{6}$/i.test(th.c1 || '') ? (MOTIF_COL[m] || MOTIF_COL.sword) : [th.c2 || '#ffffff', th.c1, shade(th.c1, 0.55)], dono = kind === 'heaven', myo = (kind || '').replace('myo-', '');
    const cx = W / 2, cy = H * 0.46, R = Math.min(W, H) * (dono ? 0.3 : 0.24), D = Math.hypot(W, H) / 2;
    const GATHER = dono ? 1.1 : 0.8, HOLD = dono ? 1.7 : 1.1, SCAT = 0.7, END = GATHER + HOLD + SCAT, t0 = performance.now() + 120 / SPD;
    const N = dono ? 90 : 60, ps = [];
    for (let i = 0; i < N; i++) {
      let sx, sy; const a = rnd(0, TAU);
      if (myo === '쾌') { sx = -W * rnd(0.1, 0.5); sy = H * rnd(-0.2, 1.1); } else { sx = cx + Math.cos(a) * D * rnd(0.8, 1.2); sy = cy + Math.sin(a) * D * rnd(0.8, 1.2); }
      const ta = i / N * TAU * 3 + rnd(-0.3, 0.3), tr = R * rnd(0.05, 0.9);
      ps.push({ sx, sy, tx: cx + Math.cos(ta) * tr, ty: cy + Math.sin(ta) * tr, at: rnd(0, GATHER * 0.45), s: rnd(0.07, 0.13) * R, rot: rnd(0, TAU), spin: rnd(-4, 4), sw: myo === '유' || myo === '변' || myo === '환' ? rnd(2.2, 3.4) * (Math.random() < 0.5 ? -1 : 1) : myo === '쾌' ? 0 : rnd(-0.6, 0.6), vx: 0, vy: 0, out: rnd(0.6, 1) });
    }
    const sparks = []; let last = t0, burst = 0;
    const glow = (x, y, s, col, a) => { if (a <= 0.003) return; c.globalAlpha = Math.min(1, a); c.drawImage(sprite(col), x - s, y - s, s * 2, s * 2); c.globalAlpha = 1; };
    function frame(now) {
      if (!ov.isConnected) return; const tt = (now - t0) / 1000 * SPD; if (tt < 0) { requestAnimationFrame(frame); return; }
      const dt = Math.min(0.05, (now - last) / 1000) * SPD; last = now; c.clearRect(0, 0, W, H);
      const t = tt - GATHER, scat = cl((tt - GATHER - HOLD) / SCAT), fade = 1 - eIn(scat);
      // 가운데 빛(모일수록 커진다)
      c.globalCompositeOperation = 'lighter';
      glow(cx, cy, R * (t < 0 ? 0.3 + 0.9 * cl(tt / GATHER) : 1.6 + 0.1 * Math.sin(t * 5)), C[1], (t < 0 ? 0.35 * cl(tt / GATHER) : 0.55) * fade);
      if (t >= 0 && !burst) { burst = 1; for (let i = 0; i < 90; i++) { const a = rnd(0, TAU), v = rnd(300, 1000); sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.4, 0.9) }); } }
      if (t >= 0 && t < 0.14) { c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(255,255,255,${(dono ? 0.6 : 0.3) * (1 - t / 0.14)})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'lighter'; }
      if (t >= 0 && t < 0.8) { const b = eOut(t / 0.8); c.globalAlpha = 0.8 * (1 - b); c.strokeStyle = C[1]; c.lineWidth = 3 * (1 - b) + 0.5; c.beginPath(); c.arc(cx, cy, R * 0.6 + D * 0.9 * b, 0, TAU); c.stroke(); if (dono) { c.beginPath(); c.arc(cx, cy, R * 0.4 + D * 0.6 * b, 0, TAU); c.stroke(); } c.globalAlpha = 1;
        const sh = (myo === '강' || myo === '중' || dono ? 14 : 6) * (1 - t / 0.8); ov.style.transform = `translate(${rnd(-sh, sh)}px,${rnd(-sh, sh)}px)`; } else ov.style.transform = '';
      for (let i = sparks.length - 1; i >= 0; i--) { const q = sparks[i]; q.life += dt; if (q.life > q.max) { sparks.splice(i, 1); continue; } q.vx *= 0.93; q.vy *= 0.93; q.x += q.vx * dt; q.y += q.vy * dt; glow(q.x, q.y, 5, C[1], 1 - q.life / q.max); }
      c.globalCompositeOperation = 'source-over';
      // 핀 꽃(뒤에 크게 비치는 겹꽃 + 앞의 한 송이)
      if (t >= 0) { const op = cl(t / 0.35), rot = t * (myo === '변' || myo === '환' ? 0.9 : 0.25); if (dono) bloom(c, m, cx, cy, R * 1.9, rot * -0.6, op, 0.28 * fade, C); bloom(c, m, cx, cy, R * (1 + 0.04 * Math.sin(t * 4)), rot, op, fade, C);
        if (myo === '환') for (const k of [-1, 1]) bloom(c, m, cx + k * R * 0.5 * op, cy, R * 0.8, rot, op, 0.25 * fade, C); }
      // 꽃잎
      for (const p of ps) {
        const u = cl((tt - p.at) / (GATHER - p.at)), e = myo === '읽기' || myo === 'read' ? eIn(u) : ease(u); if (u <= 0) continue;
        let x, y;
        if (t < 0) { const ang = (1 - e) * p.sw, dx = p.sx + (p.tx - p.sx) * e - cx, dy = p.sy + (p.ty - p.sy) * e - cy; x = cx + dx * Math.cos(ang) - dy * Math.sin(ang); y = cy + dx * Math.sin(ang) + dy * Math.cos(ang); p.x = x; p.y = y; }
        else { if (!p.vx && !p.vy) { const a = Math.atan2(p.y - cy, p.x - cx); p.vx = Math.cos(a) * rnd(60, 160); p.vy = Math.sin(a) * rnd(60, 160); } const k = scat > 0 ? 1 + 6 * scat : 0.25; p.x += p.vx * dt * k; p.y += (p.vy * k + (scat > 0 ? 80 : 0)) * dt; x = p.x; y = p.y; }
        p.rot += p.spin * dt;
        const a = t < 0 ? 0.35 + 0.65 * u : (0.85 * fade * p.out) * (t < 0.35 ? 1 - 0.5 * (t / 0.35) : 0.5);
        if (myo === '쾌' && t < 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3 * a; c.strokeStyle = C[1]; c.lineWidth = p.s * 0.35; c.beginPath(); c.moveTo(x - (p.tx - p.sx) * 0.08, y - (p.ty - p.sy) * 0.08); c.lineTo(x, y); c.stroke(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
        fillPetal(c, m === 'taiji' || m === 'bagua' ? 'sword' : m, x, y, p.s, p.rot, a, m === 'taiji' || m === 'bagua' ? MOTIF_COL.sword : C);
      }
      if (tt < END) requestAnimationFrame(frame); else { ov.style.transform = ''; ov.classList.add('out'); setTimeout(() => ov.remove(), 450); }
    }
    requestAnimationFrame(frame);
    return END / SPD + 0.12 / SPD + 0.45;
  }
  window.SKFX_BLOOM = bloom;
  // opts.fight: 싸움 중 깨달음. 짧게 끝나고 뒤 장면이 희미하게 비친다. opts.speed: 배속(싸움 화면의 BOUT_SPEED)
  function SKFX(kind, theme, opts) {
    opts = opts || {}; ensureCss();
    if (opts.fight) { document.querySelectorAll('.skfx').forEach(e => e.remove()); return fightFx(kind, theme || themeOf(null), Math.max(0.25, opts.speed || 1)); }
    const th = theme || themeOf(null), SPD = Math.max(0.25, opts.speed || 1), FIGHT = !!opts.fight;
    if (window.INKGATE) return window.INKGATE(kind, th, opts); // 2026-12-15 먹 연출로 바꿈(wakefx.js). 아래 빛 선 연출은 INKGATE가 없을 때만
    document.querySelectorAll('.skfx').forEach(e => e.remove());
    const ov = document.createElement('div'); ov.className = 'skfx' + (FIGHT ? ' fight' : ''); ov.innerHTML = '<canvas></canvas>'; document.body.appendChild(ov);
    const cv = ov.firstChild, ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    const T1 = th.c1, T2 = th.c2, K = PAL[kind] || PAL.awaken, cx = W / 2, cy = H * 0.47, R = Math.min(W, H) * 0.5, D = Math.hypot(W, H) / 2, S = R * (FIGHT ? 0.5 : 0.62);
    const shape = build(kind, th, cx, cy, S), MERGE = !!shape.merge;
    const FORM = FIGHT ? (kind === 'heaven' ? 1.2 : 0.85) : 1.55, HOLD = FIGHT ? (kind === 'heaven' ? 1.9 : 1.25) : MERGE ? 2.9 : 2.3, OUT = FIGHT ? 0.45 : 0.6, END = FORM + HOLD + OUT, t0 = performance.now() + 220 / SPD;
    // 날아드는 선: 화면 밖 어딘가의 굽은 선에서 출발해 제 자리(모양의 한 선)로 휘어 든다
    const strands = [];
    shape.groups.forEach((g, gi) => g.lines.forEach(l => {
      const tgt = resample(l), len = Math.max(S * 0.5, tgt.reduce((s, p, i) => i ? s + Math.hypot(p[0] - tgt[i - 1][0], p[1] - tgt[i - 1][1]) : 0, 0));
      const a = rnd(0, TAU), d = D * rnd(0.75, 1.15), sx = cx + Math.cos(a) * d, sy = cy + Math.sin(a) * d, ta = a + Math.PI / 2 + rnd(-0.6, 0.6), bend = rnd(-1, 1) * len * 0.4;
      const src = Array.from({ length: M }, (_, i) => { const u = i / (M - 1) - 0.5, w = Math.sin((u + 0.5) * Math.PI) * bend; return [sx + Math.cos(ta) * u * len * 0.8 - Math.sin(ta) * w, sy + Math.sin(ta) * u * len * 0.8 + Math.cos(ta) * w]; });
      strands.push({ src, tgt, g: gi, at: (0.15 + gi * 0.22 + rnd(0, 0.55)) * FORM / 1.55, dur: rnd(0.65, 0.9) * FORM / 1.55, sw: rnd(0.8, 1.6) * (Math.random() < 0.5 ? -1 : 1), w: rnd(2.2, 3.4), col: T1 });
    }));
    const ticks = Array.from({ length: 34 }, () => { const s = strands[(Math.random() * strands.length) | 0], p = s.tgt[(Math.random() * M) | 0], g = shape.groups[s.g]; return { p, g: s.g, a: Math.atan2(p[1] - g.y, p[0] - g.x) + rnd(-0.4, 0.4), ph: rnd(0, TAU), sp: rnd(2, 5), l: rnd(10, 22) }; });
    const P = []; let last = t0, burst = 0, burst2 = 0;
    const add = o => { if (P.length < 900) P.push(Object.assign({ life: 0, max: 1, s: 3, col: T1, drag: 1, g: 0, a: 1 }, o)); };
    const glow = (x, y, s, col, a = 1) => { if (a <= 0.003 || s <= 0) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(sprite(col), x - s, y - s, s * 2, s * 2); ctx.globalAlpha = 1; };
    const path = pts => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); };
    // 네온 붓선: 넓고 흐린 빛 두 겹 + 양 끝이 가늘어지는 속심
    function neon(pts, col, w, a, core = '#ffffff') {
      if (a <= 0.01 || pts.length < 2) return;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      path(pts); ctx.strokeStyle = col; ctx.globalAlpha = a * 0.16; ctx.lineWidth = w * 6; ctx.stroke(); ctx.globalAlpha = a * 0.4; ctx.lineWidth = w * 2.6; ctx.stroke();
      const n = pts.length - 1; ctx.strokeStyle = core; ctx.globalAlpha = a;
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; ctx.lineWidth = w * (0.35 + 0.9 * Math.pow(Math.sin(u * Math.PI), 0.6)); ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    const ring = (x, y, r, col, w, a) => { if (a > 0.01) neon(arc(x, y, r, 0, TAU, 72), col, w, a, col); };
    function bolt(x1, y1, x2, y2, d, out) { if (d < 6) { out.push([x2, y2]); return; } const mx = (x1 + x2) / 2 + rnd(-d, d), my = (y1 + y2) / 2 + rnd(-d, d); bolt(x1, y1, mx, my, d / 2, out); bolt(mx, my, x2, y2, d / 2, out); }
    function plumPetal(x, y, s, r, col, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.globalAlpha = a; ctx.fillStyle = col; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(Math.cos(i / 5 * TAU) * s * 0.55, Math.sin(i / 5 * TAU) * s * 0.55, s * 0.5, 0, TAU); ctx.fill(); } ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.arc(0, 0, s * 0.25, 0, TAU); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
    // 세 꽃이 하나로: 각 덩어리의 자리를 옮긴다
    const off = (g, t) => { if (!MERGE) return [0, 0, 1]; const m = ease(cl((t - 1.15) / 0.7)), G = shape.groups[g]; return [(cx - G.x) * m, (cy - S * 0.1 - G.y) * m, 1 + 0.9 * m]; };
    const place = (pts, g, t) => { if (!MERGE) return pts; const [dx, dy, sc] = off(g, t), G = shape.groups[g]; return pts.map(([x, y]) => [G.x + (x - G.x) * sc + dx, G.y + (y - G.y) * sc + dy]); };

    function frame(now) {
      if (!ov.isConnected) return; const tt = (now - t0) / 1000 * SPD;
      if (tt < 0) { requestAnimationFrame(frame); return; }
      const dt = Math.min(0.05, (now - last) / 1000) * SPD; last = now;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      const t = tt - FORM, outK = tt > FORM + HOLD ? cl((tt - FORM - HOLD) / OUT) : 0, F = 1 - eIn(outK);
      // 모이는 동안: 가운데 희미한 기운과 빨려 드는 불티
      if (t < 0.2) { const k = cl(tt / FORM); glow(cx, cy, R * (0.1 + 0.35 * k * k), T1, 0.25 + 0.45 * k); for (let i = 0; i < 3; i++) { const a = rnd(0, TAU), d = D * rnd(0.6, 1); add({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, tx: cx, ty: cy, max: 1.2, s: rnd(1, 2.4), col: Math.random() < 0.5 ? T1 : K, seek: rnd(1.5, 2.6) }); } }
      // 터짐
      if (t >= 0 && !burst) { burst = 1; for (let i = 0; i < 160; i++) { const a = rnd(0, TAU), v = rnd(250, 1100); add({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, max: rnd(0.5, 1.2), s: rnd(1, 3), drag: 0.92, col: Math.random() < 0.6 ? T1 : '#ffffff', trail: 1 }); } }
      if (t >= 0) {
        const sh = cl(1 - t / 0.5) * 16; ov.style.transform = `translate(${rnd(-sh, sh)}px,${rnd(-sh, sh)}px) scale(${1 + 0.05 * cl(1 - t / 0.35)})`;
        if (t < 0.12) { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - t / 0.12)})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; }
        if (t < 0.9) { const b = eOut(cl(t / 0.9)); for (const [o, col] of [[-5, '#ff4a6a'], [0, T2], [5, '#4aa8ff']]) ring(cx, cy, S * 0.4 + D * b + o, col, 2.2 * (1 - b) + 0.4, 0.7 * (1 - b)); }
        if (t < 0.5) { const f = 1 - t / 0.5; ctx.globalAlpha = f; ctx.drawImage(sprite(T1), cx - W * 0.7, cy - 6 - 24 * f, W * 1.4, 12 + 48 * f); ctx.globalAlpha = 1; }
        sect(t, F);
      }
      // 선
      for (const s of strands) {
        const p = cl((tt - s.at) / s.dur), e = ease(p); if (p <= 0) continue;
        let pts;
        if (p < 1) { const rot = (1 - e) * s.sw; pts = s.src.map(([x0, y0], i) => { const [x1, y1] = s.tgt[i]; const x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e, dx = x - cx, dy = y - cy; return [cx + dx * Math.cos(rot) - dy * Math.sin(rot), cy + dx * Math.sin(rot) + dy * Math.cos(rot)]; }); }
        else pts = s.tgt;
        pts = place(pts, s.g, t);
        if (outK > 0) pts = pts.slice(0, Math.max(2, Math.round(M * (1 - eOut(outK)))));
        const breathe = t > 0 ? 1 + 0.25 * Math.sin(t * 5 + s.g) : 1;
        neon(pts, s.col, s.w * breathe, (p < 1 ? 0.5 + 0.5 * p : 1) * F, p < 1 ? T2 : '#ffffff');
        if (p < 1) glow(pts[0][0], pts[0][1], 10, T1, 0.8);
      }
      // 이룬 뒤: 덩어리마다 가운데 빛, 둘레 빛 튐
      if (t >= 0) {
        shape.groups.forEach((G, gi) => { const [dx, dy, sc] = off(gi, t); glow(G.x + dx, G.y + dy, S * 0.7 * sc * (1 + 0.08 * Math.sin(t * 6 + gi)), T1, 0.3 * F); glow(G.x + dx, G.y + dy, S * 0.08 * sc, T2, 0.5 * F); });
        for (const k of ticks) { const v = Math.sin(t * k.sp + k.ph); if (v < 0.2) continue; const [dx, dy, sc] = off(k.g, t), G = shape.groups[k.g], x = G.x + (k.p[0] - G.x) * sc + dx, y = G.y + (k.p[1] - G.y) * sc + dy, r0 = 10 + 6 * v; neon([[x + Math.cos(k.a) * r0, y + Math.sin(k.a) * r0], [x + Math.cos(k.a) * (r0 + k.l), y + Math.sin(k.a) * (r0 + k.l)]], T1, 1.6, (v - 0.2) * F, T2); }
        if (MERGE && t > 1.85 && !burst2) { burst2 = 1; for (let i = 0; i < 120; i++) { const a = rnd(0, TAU), v = rnd(200, 800); add({ x: cx, y: cy - S * 0.1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, max: rnd(0.5, 1.1), s: rnd(1, 2.6), drag: 0.92, col: Math.random() < 0.5 ? T1 : '#ffffff', trail: 1 }); } }
        if (MERGE && t > 1.85 && t < 2.6) { const b = eOut(cl((t - 1.85) / 0.75)); ring(cx, cy - S * 0.1, S * 0.5 + D * 0.8 * b, T1, 2 * (1 - b) + 0.5, (1 - b)); glow(cx, cy - S * 0.1, S * 1.4 * (1 - b), '#ffffff', 0.6 * (1 - b)); }
      }
      // 입자
      for (let i = P.length - 1; i >= 0; i--) {
        const q = P[i]; q.life += dt; if (q.life > q.max) { P.splice(i, 1); continue; }
        const px = q.x, py = q.y;
        if (q.seek) { if (t > 0) { P.splice(i, 1); continue; } q.x += (q.tx - q.x) * q.seek * dt; q.y += (q.ty - q.y) * q.seek * dt; }
        else { q.vx *= Math.pow(q.drag, dt * 60); q.vy = q.vy * Math.pow(q.drag, dt * 60) + q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.wob) q.x += Math.sin(q.life * 4 + i) * q.wob * dt; }
        const a = q.a * (1 - q.life / q.max) * (t > 0 ? F : cl(q.life * 4));
        if (q.plum) { ctx.globalCompositeOperation = 'source-over'; plumPetal(q.x, q.y, q.s, q.life * 2 + i, q.col, a); ctx.globalCompositeOperation = 'lighter'; continue; }
        if (q.flake) { for (let k = 0; k < 3; k++) { const aa = q.life + k / 3 * Math.PI; neon([[q.x - Math.cos(aa) * q.s, q.y - Math.sin(aa) * q.s], [q.x + Math.cos(aa) * q.s, q.y + Math.sin(aa) * q.s]], q.col, 1, a); } continue; }
        if (q.smoke) { ctx.globalAlpha = a; ctx.drawImage(smoke(q.col), q.x - q.s, q.y - q.s, q.s * 2, q.s * 2); ctx.globalAlpha = 1; continue; }
        if (q.trail || q.seek) { ctx.globalAlpha = a; ctx.strokeStyle = q.col; ctx.lineWidth = q.s; ctx.beginPath(); ctx.moveTo(px - (q.x - px) * (q.len || 2), py - (q.y - py) * (q.len || 2)); ctx.lineTo(q.x, q.y); ctx.stroke(); ctx.globalAlpha = 1; }
        glow(q.x, q.y, q.s * 3, q.col, a);
      }
      if (outK > 0) { const s = Math.sin(outK * Math.PI); ctx.globalAlpha = s; ctx.drawImage(sprite('#ffffff'), cx - W * 0.45 * s, cy - 2, W * 0.9 * s, 4); ctx.globalAlpha = 1; }
      ctx.globalCompositeOperation = 'source-over';
      if (tt < END) requestAnimationFrame(frame);
      else { ov.style.transform = ''; ov.classList.add('out'); setTimeout(() => ov.remove(), 450); }
    }
    // 문파마다 흩날리는 것
    function sect(t, F) {
      const m = kind === 'flower' ? '' : th.m, r = Math.random(); // 삼화취정에는 문파 입자(매화잎 등)를 띄우지 않는다
      if (m === 'plum' || kind === 'youth') { if (r < 0.75) add({ x: rnd(-40, W), y: -20, vx: rnd(40, 140), vy: rnd(90, 200), max: rnd(2.5, 4), s: rnd(5, 9), plum: 1, col: Math.random() < 0.6 ? T1 : '#ffb8cc', wob: 60, a: 0.9 }); if (t < 0.05) for (let i = 0; i < 40; i++) { const a = rnd(0, TAU), v = rnd(150, 600); add({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, max: rnd(1.5, 2.5), s: rnd(5, 9), plum: 1, col: T1, drag: 0.95, g: 60, a: 0.95 }); } }
      else if (m === 'snow') { if (r < 0.8) add({ x: rnd(0, W), y: -10, vx: rnd(-20, 40), vy: rnd(60, 140), max: rnd(3, 5), s: rnd(3, 7), flake: 1, col: T1, wob: 40, a: 0.9 }); }
      else if (m === 'lotus' || m === 'buddha') { const k = cl(t / 0.6); for (let i = 0; i < 3; i++) ring(cx, cy, S * (1.25 + i * 0.22) * (0.8 + 0.2 * k), T1, 1.2, 0.35 * k * F); if (r < 0.5) add({ x: cx + rnd(-S, S), y: cy + S * 1.2, vx: rnd(-10, 10), vy: rnd(-120, -50), max: rnd(1.5, 2.5), s: rnd(1.5, 3), col: T1, a: 0.9, wob: 20 }); }
      else if (m === 'needle') { if (r < 0.6) { const dir = Math.random() < 0.5 ? 1 : -1; add({ x: dir > 0 ? -30 : W + 30, y: rnd(0, H), vx: dir * rnd(1400, 2200), vy: rnd(-80, 80), max: 0.7, s: 1.4, col: T1, trail: 1, len: 6 }); } if (r < 0.3) add({ x: cx + rnd(-S * 1.2, S * 1.2), y: cy + rnd(-S, S), vx: rnd(-20, 20), vy: rnd(-40, -10), max: 2.2, s: rnd(S * 0.4, S * 0.8), smoke: 1, col: T1, a: 0.5 }); }
      else if (m === 'thunder') { if (r < 0.18) { const a = rnd(0, TAU), pts = [[cx + Math.cos(a) * D, cy + Math.sin(a) * D]]; bolt(pts[0][0], pts[0][1], cx + rnd(-S, S), cy + rnd(-S, S), D * 0.25, pts); neon(pts, T1, 1.6, F); } }
      else if (m === 'blood') { if (r < 0.8) add({ x: rnd(0, W), y: H + 10, vx: rnd(-20, 20), vy: rnd(-260, -120), max: rnd(1.2, 2.4), s: rnd(1.5, 3), col: Math.random() < 0.6 ? T1 : T2, trail: 1, wob: 50 }); if (r < 0.35) add({ x: cx + rnd(-S, S), y: cy + rnd(-S, S), vx: rnd(-30, 30), vy: rnd(-60, -20), max: 2, s: rnd(S * 0.5, S), smoke: 1, col: '#b0101c', a: 0.7 }); ctx.globalCompositeOperation = 'source-over'; const g = ctx.createRadialGradient(cx, cy, S, cx, cy, D); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(80,0,8,${0.5 * F})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; }
      else if (m === 'smoke') { if (r < 0.4) add({ x: cx + rnd(-S * 1.5, S * 1.5), y: cy + rnd(-S, S), vx: rnd(-40, 40), vy: rnd(-40, 10), max: 2.4, s: rnd(S * 0.5, S), smoke: 1, col: T1, a: 0.6 }); }
      else if (m === 'taiji' || m === 'bagua') { const k = cl(t / 0.8); for (let i = 0; i < 2; i++) ring(cx, cy, S * (1.3 + 0.25 * i) * (0.85 + 0.15 * k), i ? T2 : T1, 1, 0.35 * k * F); if (r < 0.5) { const a = rnd(0, TAU), d = S * rnd(1.3, 1.8); add({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: -Math.sin(a) * 200, vy: Math.cos(a) * 200, max: 1, s: 1.6, col: Math.random() < 0.5 ? T1 : '#ffffff', trail: 1, drag: 0.99 }); } }
      else if (m === 'blade') { if (r < 0.6) add({ x: cx + rnd(-S, S), y: cy + rnd(-S, S), vx: rnd(-500, 500), vy: rnd(-500, 200), max: 0.6, s: 1.8, col: T1, trail: 1, drag: 0.9, g: 600 }); }
      else if (r < 0.6) add({ x: rnd(0, W), y: H + 10, vx: rnd(-20, 20), vy: rnd(-200, -80), max: rnd(1.5, 3), s: rnd(1, 2.4), col: Math.random() < 0.5 ? T1 : K, trail: 1, wob: 40 });
      if (kind === 'myo-쾌') for (let i = 0; i < 2; i++) { const y = rnd(0, H), dir = Math.random() < 0.5 ? 1 : -1; add({ x: dir > 0 ? -40 : W + 40, y, vx: dir * rnd(1800, 2800), vy: -dir * rnd(300, 600), max: 0.5, s: rnd(1, 1.8), col: Math.random() < 0.5 ? T1 : '#ffffff', trail: 1, len: 5 }); }
      if (kind === 'poison' && r < 0.5) add({ x: cx + rnd(-S, S), y: cy + rnd(-S * 0.5, S), vx: rnd(-20, 20), vy: rnd(-50, -10), max: 2, s: rnd(S * 0.4, S * 0.8), smoke: 1, col: K, a: 0.5 });
      if (kind === 'demon' && m !== 'blood' && r < 0.4) add({ x: cx + rnd(-S, S), y: cy + rnd(-S, S), vx: 0, vy: -30, max: 2, s: rnd(S * 0.4, S * 0.8), smoke: 1, col: '#b0101c', a: 0.6 });
    }
    requestAnimationFrame(frame);
    return END / SPD + 0.22 / SPD + 0.45; // 다 사라지기까지(초)
  }
  window.SKFX = SKFX; window.SKFX_THEME = themeOf;
})();
