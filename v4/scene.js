// v4의 장면(설계: docs/design/world/v4-map-walk.md 「지도에서 시작하는 사건」). 창이 먼저 뜨지 않는다. 사람이 그 자리에 서서 제 일을 하고 있고, 내가 다가가 말을 걸면 시작한다.
//  V4.scene.add({ id, n 제목, call 막대에 뜨는 한 줄, word 손대는 말, at 자리, months 기다려 주는 달, ok(P, c) 열리는 조건, cast 사람들, men 서 있을 사람, bark 곁에서 들리는 말, play*(s) 대본, miss 지나쳤을 때 })
//  글은 v2의 대본 형식(LIFE.LEV.script)을 그대로 쓴다. 겪은 일은 P.scn에 남고, 엔진의 난수를 쓰지 않는다. 고르는 일만 엔진을 지난다
(function (G) {
'use strict';
const LIFE = G.LIFE, V4 = G.V4 = G.V4 || {}, SC = V4.scene = { list: [], go: false, again: false }, BY = {}; if (!LIFE) return;
const st = P => P.scn = P.scn || { done: {}, live: null, tags: [], last: 0 }, now = P => P.year * 12 + (P.month || 1), H = (P, k) => LIFE.LAND.hash(`${P.seed}|장면|${k}`);
SC.st = st; SC.now = now; SC.add = s => { SC.list.push(s); BY[s.id] = s; return s; }; SC.has = (P, t) => st(P).tags.includes(t); SC.mark = (P, t) => { if (t && !SC.has(P, t)) st(P).tags.push(t); };
// 식구. 같은 집에 사는 사람만 센다
SC.kin = (P, rel) => LIFE._in.familyOf(P).find(n => n.alive !== false && !n.apart && !n.missing && !n.captive && n.home === P.place && (n.rels || []).includes(rel)) || null;
SC.since = (P, id) => { const d = st(P).done[id]; return d ? now(P) - d.mo : -1; }; SC.out = (P, id) => (st(P).done[id] || {}).out || null;
const story = s => ({ id: 'v4:' + (s.of || s.id), cast: s.cast || {} }); SC.who = (P, s, k) => { const f = s.kin && s.kin[k]; if (f) return SC.kin(P, f); const n = LIFE.SIDE.who(P, story(s), k), d = (s.cast || {})[k]; if (n && typeof d === 'function') { const e = d(P); n.face = e.face || null; n.role = e.role; } /* 자라면 얼굴과 하는 일이 바뀐다 */ return n; };
// 대본에서 「아버지:」라고 쓰면 내 아버지의 얼굴로 말한다
if (LIFE.SIDE) { const b0 = LIFE.SIDE.byName; LIFE.SIDE.byName = (P, nm) => b0(P, nm) || (P && P.walks && /^(아버지|어머니)$/.test(nm) ? SC.kin(P, nm) : null); }
// 지금 다른 큰일에 매인 몸이면 오지 않는다
const busy = P => !P.alive || P.age < 6 || P.road || P.jail || P.captivity || P.closed || P.pendingTravel || P.rpWant || (P.hurt || 0) >= 3 || P.chain && !P.chain.paused || P.plan === '폐관' || LIFE.FRONT && LIFE.FRONT.at(P, P.place);
SC.live = P => { const l = st(P).live; return l ? BY[l.id] : null; };
SC.month = P => { const T = st(P), t = now(P); if (T.live) { const s = BY[T.live.id]; if (!s || P.place !== T.live.place || t > T.live.till) { const was = T.live; T.live = null; if (s) { T.done[s.id] = { mo: t, out: '놓침' }; if (s.miss && was.place === P.place) LIFE._in.say(P, s.miss, 'bond', P.month); } } else return null; }
  if (busy(P) || t - (T.last || 0) < 3) return null; const l = SC.list.filter(s => !T.done[s.id] && s.ok(P, SC)); if (!l.length) return null; const s = l.sort((a, b) => (b.need ? 1 : 0) - (a.need ? 1 : 0) || H(P, a.id) - H(P, b.id))[0]; if (H(P, s.id + '|' + t) > (s.rate || .5)) return null; T.live = { id: s.id, place: P.place, mo: t, till: t + (s.months || 6) }; SC.fresh = true; return s; };
SC.play = function* (P) { const T = st(P), s = SC.live(P); SC.go = false; if (!s) return; T.live = null; T.last = now(P); T.done[s.id] = { mo: now(P), out: '봄' };
  const api = { P, tag: t => SC.mark(P, t), has: t => SC.has(P, t), who: k => SC.who(P, s, k), out: null,
    *talk(e, k, tags = [], vars = {}) { for (const c in s.cast || {}) SC.who(P, s, c); const r = yield* LIFE.LEV.script(P, Object.assign({ id: 'v4:' + s.id }, e), { n: k ? SC.who(P, s, k) : null, tags: T.tags.concat(tags), vars, full: true }); return r; } };
  const out = yield* s.play(api); T.done[s.id].out = out || api.out || '봄'; };
// 달이 넘어가기 전에 끼어든다. 장면을 치른 뒤에는 달이 가지 않고 다시 걷는다
const run0 = LIFE.run; LIFE.run = function* (P) { const g = run0.call(this, P); let r = g.next(); while (!r.done) { const v = r.value; if (v && v.tick === 'month' && !v.road && P.walks) { SC.fresh = false; SC.go = false; SC.month(P); if (P.auto && SC.live(P)) { yield* SC.play(P); r = g.next(yield v); continue; } let a = yield v; while (SC.go && P.alive) { yield* SC.play(P); SC.again = true; a = yield v; SC.again = false; } r = g.next(a); } else r = g.next(yield v); } return r.value; };

// ---------- 지도 위 ----------
let men = [], S0 = null, id0 = '', t0 = 0; const S = () => V4.stage, F = () => V4.flow;
SC.here = P => { const s = SC.live(P); return s && !P.road && st(P).live.place === P.place ? s : null; };
const spots = (P, s) => { const g = S().grid(), o = S().plan(), h = s.at === '집' ? F().homeAt(P, o) : F().spotFor(s.at, P); if (!h) return null; const c = [Math.floor(h[0]), Math.floor(h[1])], l = []; for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) { const d = Math.hypot(a, b), e = o.at(c[0] + a, c[1] + b); if (d < (s.off || 0) || !e || !/^(길|터|돌길)$/.test(e.t) || !g.ok(c[0] + a, c[1] + b)) continue; let open = 0; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) if (g.ok(c[0] + a + x, c[1] + b + y)) open++; l.push([Math.abs(d - (s.off || 0)) - open * .35, c[0] + a, c[1] + b]); } l.sort((a, b) => a[0] - b[0]); return l.length ? [l[0][1], l[0][2]] : g.near(c[0], c[1]); };
SC.stage = P => { const s = SC.here(P), k = S().S || S(); if (!k.on || !k.me) return; if (men.length && (S0 !== k.plan() || !s || id0 !== s.id)) { for (const m of men) { m.scn = null; m.busy = 0; if (m.ev) k.drop(m); else m.mark = null; } men = []; } if (!s || men.length) return; const c = spots(P, s), g = k.grid(); if (!c) return; S0 = k.plan(); id0 = s.id;
  const fk = V4.folk; if (!s.night && (fk.hour < 7 || fk.hour > 16.5)) fk.hour = 14; /* 아이들 놀이나 목수 일은 낮에 벌어진다. 밤 장면만 night를 적는다 */
  (s.men || []).forEach((q, i) => { const w = typeof q === 'string' ? q : q[0], n = SC.who(P, s, w); if (!n) return; const e = g.near(c[0] + (i % 2) * 2, c[1] + (i >> 1) * 2, 4) || c, m = F().stand(F().personOf({ who: n }) || { n, id: null, name: n.name }, e, { mark: i ? null : '!' }); m.n = n.name; m.tag = 1; m.scn = s; m.home9 = [m.x, m.y]; if (s.arms && s.arms[w]) m.k = V4.cast.arm(m.k, s.arms[w]); men.push(m); }); t0 = 0; };
// 부르기 전에도 저희끼리 놀고 말한다
SC.step = dt => { const k = S(), P = G.Game && Game.P; if (!men.length || !P) return; const s = SC.here(P); if (!s) return SC.stage(P); if ((t0 -= dt) > 0) return; t0 = 1.6 + Math.random() * 1.4; const near = men.some(m => k.near(m, k.me) < 11); if (!near || F().covered()) return; if (men.length > 1) { const m = men[Math.floor(Math.random() * men.length)], q = men[(men.indexOf(m) + 1) % men.length]; if (s.romp && k.free(m)) { const to = k.grid().near(m.home9[0] + Math.random() * 4 - 2, m.home9[1] + Math.random() * 4 - 2, 3); if (to) k.walk(m, [to[0] + .5, to[1] + .5], { run: 1.6, done: () => k.face(m, q) }); } else { k.face(m, q); k.face(q, m); } }
  if (s.bark && Math.random() < .6 && !men.some(m => m.bark || m.say)) { const b = s.bark[SC.bk = ((SC.bk || 0) + 1) % s.bark.length], m = men[Math.min(men.length - 1, b[0])]; V4.town.put(m, b[1], 2600 + b[1].length * 70); } };
SC.enter = () => { const P = Game.P; if (!SC.here(P) || !men.length) return; const k = S(), m = men[0]; k.halt(k.me); for (const q of men) { k.halt(q); k.face(q, k.me); } k.face(k.me, m); SC.go = true; F().settle('scene'); };
SC.goal = P => { const s = SC.here(P); return s && men.length ? { k: 'z' + s.id, t: s.call, b: '가 본다', quiet: 1, c: () => men[0] && [men[0].x, men[0].y, 1.6] } : null; };
// 허리에 찬 나무 칼은 버리거나 떠날 때까지 말에도 보인다
SC.dress = (P, k) => { const a = P.scn && P.scn.arms && P.age < 16 ? P.scn.arms : null; return a ? V4.cast.arm(k, a) : k; };
})(typeof window !== 'undefined' ? window : globalThis);
