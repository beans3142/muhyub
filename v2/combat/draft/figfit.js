// 싸움 화면에 인물을 세우는 자(2026-12-28 사용자: 머리가 잘리거나 비율이 이상한 그림이 너무 많다).
// 간(1:1)·일합(다수) 두 화면이 같이 쓴다. 그림은 언제나 원본 비율대로 그리고, 크기는 캔버스가 아니라 「머리끝~발끝」으로 잰다.
// fit = { fh: 캔버스에서 머리끝~발끝이 차지하는 비율, hx: 얼굴의 가로 자리, age } — 본편이 PORTRAIT_META로 넘긴다(v2/index.html openBout)
window.FIGFIT = (() => {
  const of = f => { const t = (f && f.fit) || {}; return { fh: Math.max(.6, Math.min(1, t.fh || .975)), hx: t.hx || .5, age: t.age == null ? 30 : t.age, at: t.at || null, w: t.w || 0 }; };
  // 몸의 중심: 얼굴이 옆으로 치우친 그림은 창·펼친 팔 때문이다. 얼굴과 그림 가운데 사이를 몸으로 본다
  const mid = fit => fit.at ? .5 : .5 + (fit.hx - .5) * .7;
  const ready = img => img.complete && img.naturalWidth ? Promise.resolve(img) : new Promise(r => { img.addEventListener('load', () => r(img), { once: true }); img.addEventListener('error', () => r(img), { once: true }); });
  // 판이 서기 전에 그림을 모두 받아 둔다. 오래 걸리면 기다리지 않고 세운 뒤 다시 맞춘다
  const load = (srcs, ms = 2500) => Promise.race([Promise.all([...new Set(srcs.filter(Boolean))].map(s => { const i = new Image(); i.src = s; return ready(i); })), new Promise(r => setTimeout(r, ms))]);
  // 몸 키(px)에서 캔버스 크기로. 머리 위로 든 병기까지 화면 안에 들게 천장(room)에서 멈춘다
  function size(img, body, fit, room) {
    const a = img.naturalWidth ? img.naturalWidth / img.naturalHeight : .47, h = Math.min(body / fit.fh, room || 1e9);
    return { w: h * a, h, body: h * fit.fh };
  }
  // 그림의 빈 데가 아니라 몸 위를 짚게 한다: 작은 판에 떠서 불투명한 칸을 표로 만든다(그림을 읽을 수 없으면 null)
  function scan(img) {
    const H = 160, W = Math.max(8, Math.round(H * img.naturalWidth / img.naturalHeight)); if (!img.naturalWidth) return null;
    try {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 150;
      return { W, H, solid: (x, y) => on(x, y) && on(x - 2, y) && on(x + 2, y) && on(x, y - 2) && on(x, y + 2) };
    } catch (e) { return null; }
  }
  // (x, y)는 캔버스 비율. 가장 가까운 몸 위의 자리
  function snap(sc, x, y) {
    if (!sc) return [x, y]; const X = Math.round(x * sc.W), Y = Math.round(y * sc.H); let best = null, bd = 1e9;
    for (let j = -14; j <= 14; j++) for (let i = -40; i <= 40; i++) { const q = i * i + j * j * 5; if (q < bd && sc.solid(X + i, Y + j)) { bd = q; best = [X + i, Y + j]; } }
    return best ? [best[0] / sc.W, best[1] / sc.H] : [x, y];
  }
  // 급소 자리(캔버스 %). 가로는 몸 키에 대한 거리라 폭 넓은 그림에서도 몸을 벗어나지 않는다. 아이는 머리가 커서 얼굴이 더 아래다
  const HEAD = age => age <= 8 ? .15 : age <= 13 ? .115 : .075;
  function spots(img, fit) {
    if (fit.at) { const sc = scan(img), out = {}; for (const k in fit.at) { const s = snap(sc, fit.at[k][0], fit.at[k][1]); out[k] = { x: +(s[0] * 100).toFixed(1), y: +(s[1] * 100).toFixed(1) }; } return out; } /* 네발짐승은 급소 자리를 그림마다 적어 두었다(ui/beastart.js) */
    const sc = scan(img), a = img.naturalWidth / img.naturalHeight || .47, top = 1 - fit.fh, hd = HEAD(fit.age), m = mid(fit);
    const P = { face: [fit.hx, hd], neck: [fit.hx, hd * 2.05], torso: [m, .285, .03], flank: [m, .41, -.075], wrist: [m, .42, .14], blade: [m, .53, .17], legs: [.5, .78, -.03] }, out = {};
    for (const k in P) { const [x, y, dx = 0] = P[k], s = snap(sc, x + dx * fit.fh / a, top + y * fit.fh); out[k] = { x: +(s[0] * 100).toFixed(1), y: +(s[1] * 100).toFixed(1) }; }
    return out;
  }
  // 화면 위 몸의 자리: 연출이 투명한 여백이 아니라 몸에 맞게 한다
  function body(img) {
    const r = img.getBoundingClientRect(), fit = img._fit || of(null), h = r.height * fit.fh, x = r.left + r.width * mid(fit), top = r.bottom - h;
    return { x, top, h, w: Math.min(r.width, h * .34), y: k => top + h * k, r };
  }
  return { of, mid, load, ready, size, spots, body };
})();
