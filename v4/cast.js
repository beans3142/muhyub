// v4의 말(설계: docs/design/world/v4-map-walk.md). 그림 이름을 체스말로 바꾸고, 필요한 방향과 걸음만 틈틈이 만들어 둔다.
//  V4.cast.key(그림 이름) → 말 이름   V4.cast.get(말, 도는 각, 크기, 걸음) → { c, ox, oy, k } | null(아직)   V4.cast.work(남은 시간)
(function (G) {
'use strict';
/* global keyPal, CIVIL_DYE, PIECES, PIECE_DATA, PAL, VAR, HAIR, SKIN, artFile, heightScale, figFit */
const V4 = G.V4 = G.V4 || {}, C = V4.cast = {}, TAU = Math.PI * 2, W = () => G.PIECES.WHO, D = () => G.PIECE_DATA || {};
// 그림에 색을 입힌 이름(C07~wudang+hs)은 말에도 같은 색을 입힌다
const made = new Map(), h9 = s => { let h = 7; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return (h ^ h >>> 13) >>> 0; };
// 옷을 갈아입히라고 바탕색(파랑, 초록)으로 그린 그림은 사람마다 옷 색을 골라 입힌다. 색이 이미 붙은 이름은 그대로 둔다(ui/core.js keyPal)
C.dress = (id, salt, rank) => { if (!id || String(id).includes('~')) return id; const k = keyPal(id, salt || id, rank === 'poor' || rank == null ? 0 : 1); if (k !== id || !/^([ABDE]\d|Z_)/.test(id) || !CIVIL_DYE.has(((G.PORTRAIT_META || {})[id] || {}).cls)) return k; const i = h9((salt || id) + '물') % 4; return i ? id + '~v' + i : id; };
// 눈동자 빛(2026-12-31 사용자: 「색깔까진 들어가도 될거같은데 갈색이나 빨간색 동공」). 흰자는 없고 점의 빛만 다르다. 한 사람의 나이별 벌은 같은 빛이다
//  검정과 갈색은 여느 사람에게 고루, 서역 사람은 옅은 갈색, 붉은 눈은 그림이 붉은 사람과 마공이 몸에 밴 마교의 험한 어른 몇
const EYE = { 검정: '#2b2326', 갈색: '#643a1e', 옅은갈색: '#8a5426', 붉은: '#a81f1b' }, RED = /^(C11|C12|C12f|Z_demon_1)$/, FELL = /^(험상|냉혹|비웃음|음흉|사나움|음침|매서움)$/;
C.eye = f => { const m = (G.PORTRAIT_META || {})[f] || {}, l = m.line || f, h = h9(l + '눈') % 20; if (RED.test(l) || m.cls === 'demon' && m.age >= 16 && FELL.test((V4.FACES || {})[f]) && h < 9) return '붉은'; return m.cls === 'foreign' ? '옅은갈색' : h < 9 ? '검정' : h < 16 ? '갈색' : '옅은갈색'; };
const base = f => { if (W()[f]) return f; if (D()[f]) { const d = D()[f]; if (!d.eyec && !d.carve && !d.fine && !d.face && !/^V/.test(f)) d.eyec = EYE[C.eye(f)]; W()[f] = d; return f; } let q = f; while (/_/.test(q)) { q = q.replace(/_[^_]*$/, ''); if (W()[q] || D()[q]) return base(q); } return null; };
const ANY = { m: ['C08', 'C07', 'C05', 'A05'], f: ['C08f', 'C07f', 'C05f', 'A05f'] };
C.key = (id, sex) => { if (!id) return C.key(sex === 'f' ? 'C08f' : 'C08'); if (made.has(id)) return made.get(id); const [f, pal] = String(C.dress(id)).split('~'); let b = base(f); if (!b) b = ANY[sex === 'f' || /f(_|$)/.test(f) ? 'f' : 'm'].map(base).find(Boolean) || Object.keys(W())[0]; let k = b; if (pal) { const t = pal.split('+'), p = t.map(x => PAL[x]).find(Boolean), h = t.map(x => HAIR[x]).find(Boolean), s = t.map(x => SKIN[x]).find(Boolean), vr = typeof VAR === 'undefined' ? null : t.map(x => VAR[x]).find(x => x && x.dye != null); if (p || h || s || vr) { k = b + '~' + pal; if (!W()[k]) { let d = W()[b]; if (p) d = G.PIECES.dye(d, p); else if (vr) d = G.PIECES.shadeTo(d, vr); else d = Object.assign({}, d); if (h) d.hair = '#' + h.slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join(''); if (s && d.skin) d.skin = '#' + [1, 3, 5].map(i => Math.round(Math.min(255, parseInt(d.skin.slice(i, i + 2), 16) * s[2])).toString(16).padStart(2, '0')).join(''); W()[k] = d; } } } made.set(id, k); return k; };
// 소속의 차림을 입힌다(ui/piece_house.js). o.fid 세력, o.id 그림. 세력을 모르면 그림의 갈래(kin)로 본다. 주연과 이미 입은 말은 그대로 둔다
C.house = (k, o = {}) => { const PH = G.PIECE_HOUSE, d = W()[k]; if (!PH || !d || o.plain || d.house || d.carve || d.fine || String(k).includes('^') || /^V/.test(k)) return k; const f = String(o.id || k).split('~')[0], m = (G.PORTRAIT_META || {})[f] || {}, pal = (String(o.id || k).split('~')[1] || '').split('+').find(t => PH.of(t)), n = o.house || (o.fid ? PH.of(o.fid) : pal ? PH.of(pal) : d.kin || ''); if (!n || m.cls === 'monk' || m.cls === 'gov' || o.fid && LAYFOLK.has(m.cls)) return k; const v = h9(f + (o.salt || '')) % 3, q = k + '^차림' + n + v + (o.me ? '나' : ''); if (!W()[q]) W()[q] = PH.dress(d, n, v, o.me); return q; };
const LAYFOLK = new Set(['steward', 'inn', 'smith', 'craft', 'med', 'merchant', 'farm', 'porter', 'fish']); // 문파에 매여 살아도 제 일의 옷을 입는 사람
// 지도에 선 사람의 말. m.fid 매인 세력, m.house 정해진 차림, m.plain 여느 옷
C.suit = m => C.house(m.k || C.key(m.id, m.sex), { id: m.id, house: m.house, plain: m.plain || m.beast || m.thing, fid: m.fid || m.who && m.who.fid || '', salt: m.key || m.n || '', me: m.me });
// 옷 한 벌을 갈아입힌다(무복, 평상복, 비단옷, 야행복, 혼례복)
C.wear = (id, name, o) => { const b = C.key(id), k = b + '^' + name + JSON.stringify(o || ''); if (!W()[k]) W()[k] = G.PIECES.wear(W()[b], name, o); return k; };
// 이미 고른 말에 옷만 갈아입힌다(색을 입힌 말도 된다)
C.over = (k, name, o) => { const n = k + '^' + name + JSON.stringify(o || ''); if (!W()[k]) return k; if (!W()[n]) W()[n] = G.PIECES.wear(W()[k], name, o); return n; };
// 낯을 바꾼 말(v4/mood.js). 한 사람씩 깎은 얼굴과 복면은 그대로 둔다
C.mood = (k, n) => { const d = W()[k]; if (!d || d.carve || d.fine || d.face || d.mask || !G.PIECES.FACE.EYE[String(n).replace('그늘', '')]) return k; const q = k + '^낯' + n; if (!W()[q]) W()[q] = Object.assign({}, d, { mood: n, by: undefined }); return q; };
// 허리에 찬 것만 바꾼다. 나무 칼은 자루와 날이 모두 나무 빛이다
const ARMS = { 산칼: ['#a9703f', '#6b2f22', 0, 0, 0], 깎은칼: ['#b98a58', '#8a5f38', 0, 0, 0], 막대기: ['#7a5a3c', '#7a5a3c', 0, 0, 0] };
C.armed = k => !!(W()[k] && W()[k].arms);
C.arm = (k, a) => { const n = k + '^' + a; if (!W()[n] && ARMS[a]) W()[n] = Object.assign({}, W()[k], { arms: ARMS[a] }); return W()[n] ? n : k; };
// 만들어 둔 그림. 한 장에 몇 밀리초가 드니 화면이 바라는 것을 줄 세워 두고 쉬는 틈에 만든다. 아직 없으면 가장 가까운 것을 준다
const S = new Map(), Q = new Map(), used = new Map(); let tick = 0;
const H = px => px < 70 ? 60 : px < 170 ? 160 : 600, id9 = (n, i, h, g) => n + '|' + i + '|' + h + '|' + (g == null ? '-' : g);
C.get = (n, yaw, px, step, rank = 1) => { const N = 16, i = ((Math.round(yaw / TAU * N) % N) + N) % N, h = H(px), g = step == null ? null : step === '의자' ? 8 : step === '바닥' ? 9 : (Math.floor(step) % 8 + 8) % 8, k = id9(n, i, h, g); used.set(n, ++tick); const s = S.get(k); if (s) return s; if (s === null); else if (!Q.has(k)) Q.set(k, [rank, n, i, h, g]); else if (rank < Q.get(k)[0]) Q.get(k)[0] = rank;
  for (const h2 of [h, 160, 60, 600]) { for (const g2 of g == null ? [null] : g > 7 ? [g, null] : [g, (g + 1) % 8, (g + 7) % 8, (g + 2) % 8, null]) { const q = S.get(id9(n, i, h2, g2)); if (q) return q; } for (let e = 1; e <= 8; e++) for (const j of [i + e, i - e]) { const q = S.get(id9(n, (j + N) % N, h2, null)); if (q) return q; } } return null; };
// 바로 그 그림이 다 되어 있을 때만 준다(비슷한 그림으로 갈음하지 않는다)
C.now = (n, yaw, px, step) => { used.has(n) && used.set(n, ++tick); return S.get(id9(n, ((Math.round(yaw / TAU * 16) % 16) + 16) % 16, H(px), step == null ? null : step === '의자' ? 8 : step === '바닥' ? 9 : (Math.floor(step) % 8 + 8) % 8)) || null; };
const keep = (k, s) => { S.set(k, s); if (!s) console.warn('말을 만들지 못했다', k); };
// 그리는 일은 뒤편 일꾼 둘에게 맡긴다. 한 사람의 말은 늘 같은 일꾼이 맡아 몸을 두 번 짜지 않는다. 일꾼을 못 쓰는 곳에서는 여기서 틈틈이 그린다
const crew = [], fly = new Map(); try { const v = (document.querySelector('script[src*="v4/cast.js"]') || {}).src || '', q = v.includes('?') ? v.slice(v.indexOf('?')) : ''; for (let i = 0; i < 2; i++) { const w = new Worker('v4/cast_worker.js' + q), c = { w, n: 0, known: new Set() }; w.onmessage = ({ data: r }) => { c.n--; const live = fly.delete(r.id); if (r.err) keep(r.id, null); else if (live) keep(r.id, { c: r.b, ox: r.ox, oy: r.oy, k: r.k }); else r.b.close(); C.work(0); }; w.onerror = () => { crew.length = 0; for (const [k, v2] of fly) Q.set(k, v2); fly.clear(); }; crew.push(c); } } catch (e) { crew.length = 0; }
const mine = who => { let h = 0; for (let i = 0; i < who.length; i++) h = h * 31 + who.charCodeAt(i) | 0; return (h >>> 3) % 2; };
const next = f => { let b = null; for (const e of Q) if ((!f || f(e[1])) && (!b || e[1][0] < b[1][0])) b = e; if (b) Q.delete(b[0]); return b; };
C.work = ms => { if (crew.length) crew.forEach((c, i) => { while (c.n < 2) { const b = next(q => mine(q[1]) === i); if (!b) break; const [, who, a, h, g] = b[1]; fly.set(b[0], b[1]); c.n++; c.w.postMessage({ id: b[0], who, d: c.known.has(who) ? null : W()[who], yaw: a / 16 * TAU, h, g }); c.known.add(who); } });
  else { const t = performance.now(); let n = 0; while (Q.size && (!n || performance.now() - t < ms)) { const b = next(), [, who, i, h, g] = b[1]; let s = null; try { s = G.PIECES.bake(who, i / 16 * TAU, h, g); } catch (e) { console.warn(e); } keep(b[0], s); n++; } }
  // 오래 안 나온 사람의 그림은 버린다
  if (used.size > 70) for (const [who] of [...used].sort((a, b) => a[1] - b[1]).slice(0, 25)) { used.delete(who); G.PIECES.clear(who); if (crew.length) crew[mine(who)].w.postMessage({ drop: who }); for (const M of [S, Q, fly]) for (const k of [...M.keys()]) if (k.startsWith(who + '|')) { M.delete(k); /* 닫지 않는다. 화면의 말이 아직 그 그림을 쥐고 있을 수 있다(닫으면 그 프레임의 그리기가 멈춘다) */ } } return Q.size + fly.size; };
C.idle = () => !Q.size && !fly.size; C.count = () => [S.size, Q.size + fly.size]; C.mem = () => { let n = 0; for (const s of S.values()) if (s) n += s.c.width * s.c.height * 4; return n / 1048576; };
// 사람의 키(센티미터). 그림마다 정해 둔 키를 그대로 쓴다(ui/core.js heightScale)
C.cm = (id, o) => { try { const f = figFit(id, o.age), h = heightScale(id, o.tr || o.traits, o.age, o.sex, o.key || o.uid || o.name || id) * f.fh * 170 / Math.min(1, ((G.PORTRAIT_META || {})[String(id).split('~')[0]] || {}).pose || 1) /* 앉은 그림이라도 지도에서는 서서 다닌다 */; return Math.max(60, Math.min(205, h || 165)); } catch (e) { return 165; } };
})(window);
