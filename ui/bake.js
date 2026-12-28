// 무거운 그림을 한 장으로 굳힌다(2026-12-28 사용자: 「효율적으로 보여줄 방법도 고민해야, 너무 많으면 랙 걸리고」, 「블럭 단위 구현이라던가」).
//  WMAP.bake(열쇠, 그림, [x, y, 너비, 높이])  다 굳으면 주소, 아직이면 null. 굳은 뒤에는 기다리던 곳을 부른다(then). 같은 열쇠는 다시 굳히지 않는다
//  WMAP.townBody(g, M, id, k)                 도시 하나의 몸통. 멀리서는 굳힌 한 장, 아주 가까이서는 화면에 걸친 줄만 낱낱이 그린다
/* global WMAP */
(function (G) {
'use strict';
const WM = G.WMAP; if (!WM) return; const PPU = 104, MAX = 2600, DONE = new Map(), WAIT = new Map(), Q = []; let busy = false;
const next = () => { if (busy || !Q.length) return; busy = true; let at = 0; Q.forEach((q, i) => { if (q[3] < Q[at][3]) at = i; }); const [key, art, [x, y, w, h]] = Q.splice(at, 1)[0], s = Math.min(PPU, MAX / Math.max(w, h)), W = Math.ceil(w * s), Hh = Math.ceil(h * s), end = u => { busy = false; DONE.set(key, u); if (DONE.size > 60) { const [k0, u0] = DONE.entries().next().value; DONE.delete(k0); if (u0) setTimeout(() => URL.revokeObjectURL(u0), 4000); } for (const f of WAIT.get(key) || []) f(u); WAIT.delete(key); setTimeout(next, 16); };
  try { const src = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${W}" height="${Hh}"><defs>${WM.mistDef || ''}</defs>${art}</svg>`], { type: 'image/svg+xml' })), im = new Image(); im.onerror = () => { URL.revokeObjectURL(src); end(''); }; im.onload = () => { try { const c = document.createElement('canvas'); c.width = W; c.height = Hh; c.getContext('2d').drawImage(im, 0, 0, W, Hh); URL.revokeObjectURL(src); c.toBlob(b => end(b ? URL.createObjectURL(b) : ''), 'image/webp', .92); } catch (e) { end(''); } }; im.src = src; } catch (e) { end(''); } };
WM.bake = (key, art, box, then, far = 1e6) => { if (DONE.has(key)) return DONE.get(key); const w = WAIT.get(key); if (w) { w.push(then); return null; } WAIT.set(key, [then]); Q.push([key, art(), box, far]); /* far가 작은 것, 곧 화면 가운데에 가까운 도시부터 굳힌다 */ setTimeout(next, 0); return null; };
WM.fineLimit = 80; WM.bakeLimit = PPU * 1.45; // 화면의 점이 이보다 촘촘하면 굳힌 그림이 흐려 보이므로 낱낱이 그린다
// 이미 붙은 그림 묶음(산)을 하나씩 굳힌다. 화면이 그림보다 촘촘해지면 원래 그림으로 돌아간다
const refs = (svg, t, have = new Set()) => { let o = ''; for (const m of t.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) { const id = m[1]; if (have.has(id) || /^(wmHole|wmMist|wmPuff)$/.test(id) || t.includes(`id="${id}"`)) continue; have.add(id); const e = svg.querySelector('#' + CSS.escape(id)); if (e) { const s = e.outerHTML; o += s + refs(svg, s, have); } } return o; };
const sum = s => { let h = 7; for (let i = 0; i < s.length; i += 3) h = (h * 31 + s.charCodeAt(i)) | 0; return s.length + '|' + h; };
WM.bakeGroups = (svg, host) => { if (typeof CSS === 'undefined' || !CSS.escape) return; const v = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), dens = Math.min(r.width / v.width, r.height / v.height) * (G.devicePixelRatio || 1); if (!r.width) return;
  for (const g of host.children) { let b = g._bk; if (!b) { if (!g.getClientRects().length) continue; let q; try { q = g.getBBox(); } catch (e) { continue; } if (!q.width) continue; const box = [q.x - .3, q.y - .3, q.width + .6, q.height + .6].map(n => +n.toFixed(2)); const t = g.innerHTML; g.innerHTML = `<g>${t}</g>`; b = g._bk = { box, el: g.firstElementChild, ppu: Math.min(PPU, MAX / Math.max(box[2], box[3])), key: '산' + sum(t) }; }
    const near = dens > b.ppu * 1.45 || b.box[0] + b.box[2] < v.x || b.box[0] > v.x + v.width; if (!near && !b.im) { const u = WM.bake(b.key, () => { const t = b.el.innerHTML; return `<defs>${refs(svg, t)}</defs>` + t; }, b.box, () => svg.isConnected && WM.bakeGroups(svg, host)); if (u) { g.insertAdjacentHTML('beforeend', `<image href="${u}" x="${b.box[0]}" y="${b.box[1]}" width="${b.box[2]}" height="${b.box[3]}" preserveAspectRatio="none"/>`); b.im = g.lastElementChild; } }
    if (b.im) { b.el.style.display = near ? '' : 'none'; b.im.style.display = near ? 'none' : ''; } } };
// t: { key, box, bands [[위, 아래, 그림]] }. g는 몸통이 설 빈 칸이다
WM.townBody = (g, t, v, dens) => {
  const near = dens > WM.bakeLimit, y0 = g._oy; let u = '';
  if (!near) { u = WM.bake(t.key, () => t.bands.map(b => b[2]).join(''), t.box, () => g.isConnected && g._last && WM.townBody(g, t, g._last[0], g._last[1]), Math.hypot((t.px || 0) - v.x - v.width / 2, y0 - v.y - v.height / 2)); g._last = [v, dens]; if (u === null) return; if (u && !g._im) { g.insertAdjacentHTML('beforeend', `<image class="tbi" href="${u}" x="${t.box[0]}" y="${t.box[1]}" width="${t.box[2]}" height="${t.box[3]}" preserveAspectRatio="none"/>`); g._im = g.lastElementChild; g._im.addEventListener('animationend', e => { e.target.style.animation = 'none'; }); } }
  if (g._im) g._im.style.display = near ? 'none' : ''; if (!near && u) { if (g._b) g._b.style.display = 'none'; return; }
  // 가까이서, 또는 굳히지 못하는 기기에서
  if (!g._b) { g.insertAdjacentHTML('beforeend', `<g>${t.bands.map(() => '<g></g>').join('')}</g>`); g._b = g.lastElementChild; } g._b.style.display = '';
  t.bands.forEach((b, i) => { const e = g._b.children[i], on = y0 + b[1] > v.y - .2 && y0 + b[0] < v.y + v.height + .2; const lv = dens > WM.fineLimit && t.fine ? dens > (WM.YARDK || 1e9) ? 3 : 2 : 1; if (on && e._f !== lv) { e._f = lv; if (lv > 1 && WM.fineDefs) WM.fineDefs(g.ownerSVGElement); e.innerHTML = lv > 1 ? t.fine(b, lv > 2) : b[2]; } /* 더 당기면 집마다 창과 문이 보이는 그림으로 갈아 끼운다 */ e.style.display = on ? '' : 'none'; }); };
})(typeof window !== 'undefined' ? window : globalThis);
