// 고을의 사정이 사건을 고른다(2026-12-26). 자료 v2/data/townyear.js, 땅은 v2/engine/world/land.js·site.js, 설계 docs/design/world/land.md 「고을의 사정」.
//  사정  고을마다 두세 해씩 이어지는 일. 정말 그 고을에 있는 마을, 산채, 문파의 이름으로 난다. 장면이 하나 오고, 결말이 땅에 남는다
//  고름  사건 틀의 글에 나오는 낱말(흑도, 산적, 농사…)을 고을의 표와 견준다. 있는 것은 자주, 없는 것은 드물게, 사정과 이어지는 것은 훨씬 자주 온다
//  이름  「이웃 마을」「산적들」처럼 이름 없이 쓴 글에 이 고을의 실제 이름을 붙인다
(function (G) {
'use strict';
const LIFE = G.LIFE, A = LIFE && LIFE.LAND, R = LIFE && LIFE.REACH, LV = LIFE && LIFE.LEV, D = G.LAND; if (!A || !A.dwell || !LV || !G.TOWN_SIT) return;
const TW = LIFE.TOWN = {}, I = () => LIFE._in, place = id => G.PLACES2[id], FIT = G.LAND_FIT || { TAG: {}, SIDE: {}, BELT: {}, SIZE: {}, ATTR: {}, WARD: {}, OFF: {}, EDGE: [0.1, 9] }, TAG = G.TOWN_TAG, MORE = FIT.TAG, SIT = G.TOWN_SIT;
const on = P => !!(P && P.v2 && P.world && P.world.v2 && place(P.place) && A.map().at[P.place]);
const st = P => P.v2.town = P.v2.town || { cur: null, last: {}, log: [], y: -9 };
const seed = P => (P.world.v2 && P.world.v2.seed) || P.seed;

// ---------- 고을의 표 ----------
const cache = new WeakMap(); // 한 해에 한 번 셈한다
function table(P, at = P.place) {
  const key = `${P.year}|${((P.v2.town || {}).log || []).length}`; let c = cache.get(P); if (!c || c.key !== key) cache.set(P, c = { key, by: {} }); if (c.by[at]) return c.by[at];
  const M = A.map(), S = A.seed(P), dw = A.dwell(P), p = place(at), vil = M.at[at].vil.map(v => A.vil(P, v)), ter = A.ter(at);
  const names = new Set(), small = []; for (const x of S.small.filter(x => x.at === at && !x.vil).concat(vil.filter(v => v.hold && !v.hold.fid).map(v => ({ kind: v.hold.k, n: v.hold.n, vil: v.id })))) if (!names.has(x.n)) { names.add(x.n); small.push(x); }
  const dwell = M.at[at].wild.filter(w => dw[w]).map(w => Object.assign({}, dw[w], { wn: M.wild[w].n }));
  const T = { at, n: p.n, vil, small, dwell, ter, seat: (S.seats[at] || [])[0] || null, guan: vil.length ? vil.reduce((a, v) => a + v.guan, 0) / vil.length : 1, trade: D.TRADE.includes(at), war: A.war(P, at), side: A.side(P, at) || {}, mine: P.member ? (LIFE.facDef(P.member.fid) || {}).t : null, ma: LIFE.ZONE ? LIFE.ZONE.nearMa(P, at) : null, belt: LIFE.SETTLE ? LIFE.SETTLE.belt(at) : null, size: LIFE.SETTLE && LIFE.SETTLE.size(at) || '없음', feud: feuds(P, at), wet: ter.some(x => ['강', '호수', '바다'].includes(x)), h: s => A.hash(`${seed(P)}|${at}|${P.year}|${s}`) };
  return c.by[at] = T;
}
// 이 고을의 이름난 마을이 끼어 있는 다툼(v2/engine/world/settle.js의 줄)
function feuds(P, at) { const SE = LIFE.SETTLE; if (!SE || !(P.v2.zone && P.v2.zone.v)) return []; const T = SE.town(P, at), old = new Set(A.map().at[at].vil); return T.zones.flatMap(z => z.line).filter(e => e.k === 'feud' && (old.has(e.a) || old.has(e.b))).map(e => { const [v, o] = old.has(e.a) ? [e.a, e.b] : [e.b, e.a]; return { vil: v, a: T.by[o].n, b: e.why }; }); }
TW.table = P => on(P) ? table(P) : null;
TW.now = (P, id) => { const c = P && P.v2 && P.v2.town && P.v2.town.cur; return c && c.at === id && !c.res ? LV.fill({ P, vars: old(c).vars }, SIT[c.k].now) : ''; }; // 지도의 고을 카드에 적는다
const kind = (T, ...k) => T.small.some(x => k.includes(x.kind)), work = (T, ...k) => T.vil.some(v => k.includes(v.work)), lives = (T, ...k) => T.dwell.some(x => k.includes(x.k));
// 이 고을에서 그 갈래의 일이 얼마나 잦은가. 1이 보통
const HAVE = {
  흑도: T => kind(T, '방회') ? 1.7 : 0.5, 산적: T => lives(T, '도적') || kind(T, '산채') ? 1.8 : 0.45, 수적: T => lives(T, '해적') ? 2 : T.wet ? 0.9 : 0.15, 관: T => T.guan >= 1.6 ? 1.5 : T.guan < 0.7 ? 0.5 : 1, 상: T => T.trade || kind(T, '상회') ? 1.5 : 0.7,
  흉년: T => T.vil.some(v => v.mood === 0) ? 1.7 : T.vil.every(v => v.mood >= 2) ? 0.4 : 0.8, 역병: () => 0.6, 전란: T => T.war ? 2.2 : 0.5, 무관: T => kind(T, '무관', '표국', '소문파') ? 1.4 : 0.6, 산: T => T.ter.some(x => ['산', '숲'].includes(x)) ? 1.4 : 0.6, 물: T => T.wet ? 1.4 : 0.2, 농: T => work(T, '논밭', '차밭', '누에', '둔전') ? 1.3 : 0.5,
  마교: T => T.side.k === '마' ? 1 : T.ma ? 0.9 : 0.45, 소금: T => work(T, '소금') ? 1.3 : 1, 쇠: T => work(T, '광산') ? 1.3 : 1, 비단: T => work(T, '누에') ? 1.3 : 1, 차: T => work(T, '차밭') ? 1.3 : 1, 말: T => work(T, '목장') ? 1.4 : 1, 글: () => 1, 절: () => 1, 빈: () => 1, 부: () => 1,
};
// 땅을 쥔 편, 고장, 도시의 크기, 내가 사는 마을과 동네가 곱하는 몫(자료 v2/data/where.js)
function fit(P, T, k) {
  const m = o => o && o[k] || 1; let x = m(FIT.SIDE[T.side.k]) * m(T.side.vs ? FIT.CLASH : null) * m(T.ma && T.side.k !== '마' ? FIT.NEAR_MA : null) * (T.belt && FIT.BELT[T.belt][k] || FIT.OFF[k] || 1) * m(FIT.SIZE[T.size]);
  const Z = LIFE.ZONE, z = Z && T.at === P.place && Z.home(P), v = z && z.stay && Z.at(z, z.me); if (v) x *= z.k === '동네' ? m(FIT.WARD[v.k]) : (v.attr || []).reduce((a, n) => a * m(FIT.ATTR[n]), 1); return x;
}
const often = (P, T, k) => Math.max(FIT.EDGE[0], Math.min(FIT.EDGE[1], HAVE[k](T) * fit(P, T, k)));
TW.often = (P, k) => on(P) && HAVE[k] ? often(P, table(P), k) : 1; // 이 땅에서 그 갈래의 일이 얼마나 잦은가
const TAGS = new WeakMap(), OWN = new Set(['가족', '가족2', '벗', '스승', '연애', '제자', '문파', '생업관문', '관문', '나이', '요양', '특성', '옥중', '세력', '마교', '명문', '풍모', '후속', '병기', '빚']); // 사람과 소속에서 나는 일은 땅이 고르지 않는다
const flat = x => typeof x === 'string' ? x : Array.isArray(x) ? x.map(flat).join(' ') : x && typeof x === 'object' ? Object.values(x).map(flat).join(' ') : '';
const deepText = x => typeof x === 'function' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(deepText).join(' ') : x && typeof x === 'object' ? Object.values(x).map(deepText).join(' ') : ''; // 장면 형식(engine/events/act.js)의 글은 함수 안에 있다
const actText = id => { try { const d = id && LIFE.ACT && LIFE.ACT.def(id); return d ? deepText(d) : ''; } catch (e) { return ''; } };
const few = (l, n) => l.length > n ? [] : l; // 무엇이든 나오는 글은 어느 갈래도 아니다
const kinds = (s, n) => few(Object.keys(TAG).filter(k => TAG[k].test(s)), n).concat(few(Object.keys(MORE).filter(k => MORE[k].test(s)), 3));
TW.tags = function (t) { let l = TAGS.get(t); if (!l) { const s = [t.n, flat(t.s), flat(((LIFE.SCENES || {})[t.id] || {}).s)].join(' '), a = actText(t.id); l = OWN.has(t.src) || t.need && t.need.fid ? [] : kinds(a || s, a ? 4 : 12); TAGS.set(t, l); } return l; };
const factor = (P, l) => { const T = table(P), v = l.map(k => often(P, T, k)), c = st(P).cur; return Math.max(...v) * Math.max(0.4, Math.min(1, ...v)) * (c && SIT[c.k].tags.some(k => l.includes(k)) ? c.at === P.place ? 3 : 1.6 : 1); };
// 세계 사건(engine/world/worldevents.js)도 같은 표로 견준다. 글은 장면 형식이면 그 자료에서, 아니면 글을 짓는 함수에서 읽는다
TW.wev = function (P, d) { if (!on(P)) return 1; let l = TAGS.get(d); if (!l) { l = kinds(d.act ? actText(d.act) : String(d.text || ''), 4); TAGS.set(d, l); } return l.length ? factor(P, l) : 1; };
TW.yield = P => on(P) && P.v2.queue.some(q => ['hear', 'boon'].includes(q.k) && (q.y == null || q.y === P.year)) ? 0.4 : 1;
TW.w = function (P, t) {
  if (!on(P)) return 1; const l = TW.tags(t); if (!l.length) return OWN.has(t.src) || t.need && t.need.fid ? 1 : 0.8; return factor(P, l);
};

// ---------- 사정 ----------
const old = c => { if (c && c.vars && !c.vars.gate) c.vars.gate = '산문'; return c; }; // 예전 저장의 소작 사정에는 문 이름이 없다
const fill = (P, c, t) => LV.fill({ P, vars: old(c).vars }, t), say = (P, c, t) => I().say(P, fill(P, c, t), 'world', P.month || 1);
const change = (P, c, o) => { if (!o) return; if (o.mood) A.change(P, c.vil, { mood: o.mood }); if (o.empty && c.wid) A.empty(P, c.wid);
  if (o.hold !== undefined) { const T = table(P, c.at), b = o.hold && T.small.find(x => x.n === c.vars[o.hold]); A.change(P, c.vil, { hold: b ? { k: b.kind, n: b.n, t: (G.LOCAL_KINDS[b.kind] || {}).t || '중', small: true } : null }); }
  cache.delete(P); };
const REACH = [0, 14, 26, 40]; // 넓이마다 사정을 듣고 손을 댈 수 있는 거리
const reach = P => LIFE.SPHERE ? LIFE.SPHERE.stretch(P, REACH) : REACH[LIFE.rangeLevel(P)];
function begin(P, S) {
  // 내가 사는 고을이 먼저고, 활동 범위가 넓을수록 이웃 고을의 사정까지 내 일이 된다
  const l = [], far = LIFE.indoors(P) ? 0 : reach(P); for (const at in A.map().at) { const own = at === P.place; if (!own && (R.dist(at, P.place) > far || (A.seed(P).seats[at] || []).some(f => f.t === '정' && (f.prestige || 0) >= 2 && !(P.member && P.member.fid === f.id)))) continue; // 남의 큰 문파가 앉은 산 밑은 그 문파가 맡는다
    const T = table(P, at); for (const k in SIT) { if (S.last[k] != null && P.year - S.last[k] < 5 || S.last[at + k] != null && P.year - S.last[at + k] < (k === '역병' ? 40 : 12)) continue; const x = SIT[k].need(T); if (x) l.push([k, x, SIT[k].w * (own ? 1 : 0.4), T]); } } const sum = l.reduce((a, x) => a + x[2], 0); if (!l.length || P.R() > sum / 6) return; // 겪을 만한 일이 적은 고을은 조용한 해가 많다
  let r = P.R() * sum, g = l[0]; for (const x of l) if ((r -= x[2]) < 0) { g = x; break; } const [k, x, , T] = g, d = SIT[k], V = T.vil.find(v => v.id === x.vil), n = d.dur[0] + Math.floor(P.R() * (d.dur[1] - d.dur[0] + 1));
  const c = S.cur = { k, at: T.at, vil: x.vil, wid: x.wid || null, y: P.year, until: P.year + n, help: 0, ask: 0, vars: { town: ['성', '진', '관문', '물'].includes(place(T.at).t) ? T.n : '고을' /* 산이나 섬에는 관아와 쌀가게가 없다. 그 아래 고을의 일이다 */, v: V.n, good: V.good, head: V.head.n, a: x.a || '', b: x.b || '', gang: x.gang || '산적 패', w: x.w || V.n, own: x.own || '' } };
  S.last[T.at + k] = S.last[k] = P.year; change(P, c, d.start); I().say(P, (T.at === P.place ? '' : `${T.n}에서 온 사람에게 들었다. `) + fill(P, c, d.open[Math.floor(P.R() * d.open.length)]), 'world', P.month || 1);
}
function finish(P, S, c) {
  const d = SIT[c.k], T = table(P, c.at), V = T.vil.find(v => v.id === c.vil); S.cur = null; S.y = P.year; let r, x;
  if (c.res) { S.log.push({ k: c.k, at: c.at, y: P.year, res: c.res }); cache.delete(P); return; } // 장면에서 맺은 일은 그 뒷일이 따로 온다
  if (c.help >= 2 && d.mine) { r = '거듦'; x = d.mine; } else { r = d.auto(T, V, T.h('결말')); x = d.end[r]; }
  change(P, c, x[1]); S.log.push({ k: c.k, at: c.at, y: P.year, res: r }); say(P, c, x[0]); if (r === '거듦') I().addFame(P, 15);
}
TW.year = function (P) {
  if (!P.alive || !on(P) || P.captivity || P.jail || P.closed) return; const S = st(P); let c = S.cur;
  if (c && c.at !== P.place && R.dist(c.at, P.place) > Math.max(8, reach(P))) { S.cur = c = null; S.y = P.year; } // 떠난 고을의 일은 그 고을에 두고 온다
  if (c && (P.year >= c.until && !(SIT[c.k].keep && SIT[c.k].keep(table(P, c.at)) && P.year < c.until + 3) || c.res)) { finish(P, S, c); c = null; }
  if (!c) { if (P.age >= 6 && P.year - S.y >= 2 && P.R() < 0.24) begin(P, S); c = S.cur; }
  if (!c || c.ask || c.res || P.age < 15 || LIFE.indoors(P) || P.v2.queue.some(q => ['hear', 'side'].includes(q.k)) || LIFE.DIR && LIFE.DIR.tale(P)) return;
  const s = G.HEAR.find(x => x.sit === c.k); if (!s || !LIFE.HEAR || !LIFE.HEAR.open(P, s) || P.R() > 0.7) return; c.ask = P.year;
  P.v2.queue.push({ k: 'hear', id: s.id, at: { town: c.at, vil: c.vil, truth: null }, vars: c.vars, y: P.year, mo: LIFE.HEAR.month(P, 11) });
};
// 장면이 끝났다(v2/engine/activities/hearsay.js settle). 고른 결말이 사정의 결말이다
TW.done = function (P, s, out) { const c = st(P).cur, f = s.fix && s.fix[out]; if (!c || c.k !== s.sit || !f) return; c.res = out; change(P, c, f); };
// 사정과 이어지는 다른 사건에서 내가 한 일도 센다(engine/life.js runTpl)
TW.after = function (P, t, ok) { if (!ok || !on(P)) return; const c = st(P).cur; if (c && SIT[c.k].fight && TW.tags(t).includes(SIT[c.k].fight)) c.help++; };

// ---------- 이름 ----------
const NEAR = /(이웃|옆|건너|건넛|산 아래|고개 너머|강 건너) ?마을(?=(?:에|에서|에는|의|이|은|을|과|까지|로|도|사람|촌장|처녀|아이|노인)|[ ,.])/, GANG = /(^|[.!?"”\n]\s*|[가-힣](?:이|가|은|는|에|에서|을|를|와|과|데|자|고|서|날|때) )(산적|왈패)(?=들|가|이| 떼| 무리| 두목| 몇| 하나| 셋| 둘)/;
const TOWN = /이웃 고을(?=(?:에|에서|에는|의|이|은|을|과|까지|로|도|사람|관아|장)|[ ,.])/, TOWNS = new Set(['성', '진', '관문', '물']); // 이웃 고을에는 길로 이어진 가장 가까운 고을의 이름을 붙인다
const nextTown = P => { const l = ((A.map().at[P.place] || {}).road || []).filter(k => TOWNS.has(place(k).t)).sort((a, b) => R.dist(a, P.place) - R.dist(b, P.place)); return l.length ? place(l[0]).n : null; };
const PRE = { 옆: '이웃', 건넛: '건너' };
TW.bind = function (P, t) { // 사건 틀 하나의 글에 이 고을의 이름을 붙인다. 붙일 것이 없으면 그대로 돌려준다
  if (!on(P) || t.need && t.need.fid || P.jail || P.captivity) return t; const all = flat([t.s, t.s2, t.pre, t.ch]), nv = NEAR.test(all) || TOWN.test(all), ng = GANG.test(all); if (!nv && !ng) return t;
  for (const id in G.PLACES2) { const n = G.PLACES2[id].n; if (id !== P.place && n.length >= 2 && all.includes(n)) return t; } // 다른 고을의 이야기다
  const one = namer(P, TW.tags(t), t.id, nv, ng);
  const deep = x => typeof x === 'string' ? one(x) : Array.isArray(x) ? x.map(deep) : x && Object.getPrototypeOf(x) === Object.prototype ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v)])) : x;
  const o = Object.assign({}, t); for (const k of ['s', 's2', 'pre', 'ch']) if (o[k]) o[k] = deep(o[k]); TAGS.set(o, TW.tags(t)); st(P).bn = (st(P).bn || 0) + 1; return o;
};
function namer(P, tags, key, nv, ng) { // 글 하나에 이름을 붙이는 함수를 돌려준다. 같은 사건 안에서는 같은 마을, 같은 무리다
  const T = table(P), c = st(P).cur, live = c && c.at === P.place, V = live && SIT[c.k].tags.some(k => tags.includes(k)) && T.vil.find(v => v.id === c.vil) || T.vil[Math.floor(T.h(key) * T.vil.length)];
  // 내가 사는 생활권의 마을이 먼저다. 다투는 글이면 다투는 마을, 혼사나 잔치의 글이면 사돈 마을(v2/engine/world/settle.js)
  const z = LIFE.ZONE && LIFE.ZONE.tell(P), zv = z && z.k === '마을' && z.others.length ? z : null, live2 = live && SIT[c.k].tags.some(k => tags.includes(k)), next = nextTown(P);
  const near = s => !zv || live2 ? V && V.n : zv.foe && /물꼬|논물|다투|다툼|싸움|시비|맞서/.test(s) ? zv.foe : zv.kin && /혼인|혼담|사돈|시집|장가|잔치|중매/.test(s) ? zv.kin : zv.others[Math.floor(T.h(key + '이웃') * zv.others.length)]; let pin = null;
  const ls = ((P.locals || {})[P.region] || []).filter(L => L.alive), nameOf = w => { const k = w === '산적' ? '산채' : '방회', L = ls.find(x => x.kind === k), x = !L && T.small.find(x => x.kind === k); return L ? L.n : x ? x.n : null; };
  return s => { if (nv && NEAR.test(s)) { const n = pin = pin || near(s); if (n && !s.includes(n)) s = s.replace(NEAR, (m, a) => `${PRE[a] || a} ${n} 마을`); } if (nv && next && !s.includes(next)) s = s.replace(TOWN, `이웃 ${next} 고을`); if (ng) s = s.replace(GANG, (m, a, w) => { const n = nameOf(w); return n && !s.includes(n) ? `${a}${n} ${w}` : m; }); return s; };
}
// 장면 형식과 세계 사건은 창에 뜨기 바로 앞에서 붙인다. 주연과 사이드 스토리는 제 무대가 따로 있어 건드리지 않는다
const other = (P, t) => { for (const id in G.PLACES2) { const n = G.PLACES2[id].n; if (id !== P.place && n.length >= 2 && t.includes(n)) return true; } return false; };
const show0 = LIFE.DIR.show; LIFE.DIR.show = function (P, q0) {
  const q = show0(P, q0); if (!on(P) || !q || q.talk && q.talk.ev || q.input || q.notice || P.jail || P.captivity || P.chain && !P.chain.paused) return q; const beats = q.talk && q.talk.beats, all = flat([q.text, beats && beats.map(b => b && b.t || ''), (q.options || []).map(x => Array.isArray(x) ? x[0] : x && x.t || x)]), nv = NEAR.test(all) || TOWN.test(all), ng = GANG.test(all);
  if (!nv && !ng || other(P, all) || /우리 산채|내 산채|맡은 마을/.test(all)) return q; const f = namer(P, Object.keys(TAG).filter(k => TAG[k].test(all)), q.ask || '', nv, ng), g = x => typeof x === 'string' ? f(x) : x, o = Object.assign({}, q);
  o.text = g(q.text); if (beats) o.talk = Object.assign({}, q.talk, { beats: beats.map(b => b && typeof b.t === 'string' ? Object.assign({}, b, { t: f(b.t) }) : b) }); st(P).bn = (st(P).bn || 0) + 1; o._town = 1; return o;
};
})(typeof window !== 'undefined' ? window : globalThis);
