// v4의 말(설계: docs/design/world/v4-map-walk.md). 그림 이름을 체스말로 바꾸고, 필요한 방향과 걸음만 틈틈이 만들어 둔다.
//  V4.cast.key(그림 이름) → 말 이름   V4.cast.get(말, 도는 각, 크기, 걸음) → { c, ox, oy, k } | null(아직)   V4.cast.work(남은 시간)
(function (G) {
'use strict';
/* global PIECES, PIECE_DATA, PAL, HAIR, SKIN, artFile, heightScale, figFit */
const V4 = G.V4 = G.V4 || {}, C = V4.cast = {}, TAU = Math.PI * 2, W = () => G.PIECES.WHO, D = () => G.PIECE_DATA || {};
// 그림에 색을 입힌 이름(C07~wudang+hs)은 말에도 같은 색을 입힌다
const made = new Map();
const base = f => { if (W()[f]) return f; if (D()[f]) { W()[f] = D()[f]; return f; } let q = f; while (/_/.test(q)) { q = q.replace(/_[^_]*$/, ''); if (W()[q] || D()[q]) return base(q); } return null; };
const ANY = { m: ['C08', 'C07', 'C05', 'A05'], f: ['C08f', 'C07f', 'C05f', 'A05f'] };
C.key = (id, sex) => { if (!id) return C.key(sex === 'f' ? 'C08f' : 'C08'); if (made.has(id)) return made.get(id); const [f, pal] = String(id).split('~'); let b = base(f); if (!b) b = ANY[sex === 'f' || /f(_|$)/.test(f) ? 'f' : 'm'].map(base).find(Boolean) || Object.keys(W())[0]; let k = b; if (pal) { const t = pal.split('+'), p = t.map(x => PAL[x]).find(Boolean), h = t.map(x => HAIR[x]).find(Boolean), s = t.map(x => SKIN[x]).find(Boolean); if (p || h || s) { k = b + '~' + pal; if (!W()[k]) { let d = W()[b]; if (p) d = G.PIECES.dye(d, p); else d = Object.assign({}, d); if (h) d.hair = '#' + h.slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''); if (s && d.skin) d.skin = '#' + [1, 3, 5].map(i => Math.round(Math.min(255, parseInt(d.skin.slice(i, i + 2), 16) * s[2])).toString(16).padStart(2, '0')).join(''); W()[k] = d; } } } made.set(id, k); return k; };
// 옷 한 벌을 갈아입힌다(무복, 평상복, 비단옷, 야행복, 혼례복)
C.wear = (id, name, o) => { const b = C.key(id), k = b + '^' + name + JSON.stringify(o || ''); if (!W()[k]) W()[k] = G.PIECES.wear(W()[b], name, o); return k; };
// 만들어 둔 그림. 한 장에 몇 밀리초가 드니 화면이 바라는 것을 줄 세워 두고 쉬는 틈에 만든다. 아직 없으면 가장 가까운 것을 준다
const S = new Map(), Q = new Map(), used = new Map(); let tick = 0;
const H = px => px < 70 ? 60 : px < 170 ? 160 : 600, id9 = (n, i, h, g) => n + '|' + i + '|' + h + '|' + (g == null ? '-' : g);
C.get = (n, yaw, px, step, rank = 1) => { const N = 16, i = ((Math.round(yaw / TAU * N) % N) + N) % N, h = H(px), g = step == null ? null : (Math.floor(step) % 8 + 8) % 8, k = id9(n, i, h, g); used.set(n, ++tick); const s = S.get(k); if (s) return s; if (s === null); else if (!Q.has(k)) Q.set(k, [rank, n, i, h, g]); else if (rank < Q.get(k)[0]) Q.get(k)[0] = rank;
  for (const h2 of [h, 160, 60, 600]) { for (const g2 of g == null ? [null] : [g, (g + 1) % 8, (g + 7) % 8, (g + 2) % 8, null]) { const q = S.get(id9(n, i, h2, g2)); if (q) return q; } for (let e = 1; e <= 8; e++) for (const j of [i + e, i - e]) { const q = S.get(id9(n, (j + N) % N, h2, null)); if (q) return q; } } return null; };
C.work = ms => { const t = performance.now(); let n = 0; while (Q.size && (!n || performance.now() - t < ms)) { let b = null; for (const e of Q) if (!b || e[1][0] < b[1][0]) b = e; Q.delete(b[0]); const [, who, i, h, g] = b[1]; try { S.set(b[0], G.PIECES.sprite(who, i / 16 * TAU, h, g)); } catch (e) { console.warn('말을 만들지 못했다', who, e); S.set(b[0], null); } n++; } if (used.size > 70) { const l = [...used].sort((a, b) => a[1] - b[1]).slice(0, 25); for (const [who] of l) { used.delete(who); G.PIECES.clear(who); for (const k of [...S.keys()]) if (k.startsWith(who + '|')) S.delete(k); for (const k of [...Q.keys()]) if (k.startsWith(who + '|')) Q.delete(k); } } return Q.size; };
C.idle = () => !Q.size; C.count = () => [S.size, Q.size];
// 사람의 키(센티미터). 그림마다 정해 둔 키를 그대로 쓴다(ui/core.js heightScale)
C.cm = (id, o) => { try { const f = figFit(id, o.age), h = heightScale(id, o.tr || o.traits, o.age, o.sex, o.key || o.uid || o.name || id) * f.fh * 170; return Math.max(60, Math.min(205, h || 165)); } catch (e) { return 165; } };
})(window);
