// 지역 안에서 오가기: 한 고을에 닿은 뒤 그 안의 마을, 외딴집, 도시의 동네, 문파의 대문까지 가는 일(2026-12-28 사용자: 「사천으로 가서 당가까지 이동하는 그런거」).
//  먼 길은 v2/engine/world/journey.js(LIFE.GO)가 맡는다. 여기는 닿은 뒤다. 글은 v2/data/local.js, 화면은 ui/mapui.js의 약도와 고을 카드, 설계는 docs/design/world/journey.md.
//  LOC.spots(P, town)  들를 수 있는 곳 [{ id, k 마을|외딴집|동네|문파, n, sub 한 줄, x, y, day, v 자료 }]. town이 다른 고을이면 문파와 장사하는 동네만 준다(거기 마을은 가 봐야 안다)
//  LOC.why(P, s)       못 가는 까닭. 없으면 ''
//  LOC.ways(P, s)      가는 방법 [{ k: walk|horse|cart, n, day, cost, acts }]. 걸어서 먼 길이면 한 가지 일만 볼 수 있다
//  LOC.want(P, id, k)  이달에 간다고 정한다(P.outWant, P.outTo). 그달의 나들이가 이 일이 된다. 한 철에 한 번인 것은 나들이와 같다
//  LOC.go(P, to)       간다. 할 일을 고르고 돌아온다
//  GO.set(P, 고을, { then: 곳 })으로 떠나면 닿은 달에 LOC.arrive가 그곳까지 마저 간다
//  부탁: 자리마다 있는 사람이 닿자마자 말을 건다(v2/data/favor.js). 한 생에 한 번이고, 들어준 사람은 다음에 먼저 알아본다
// 남는 것은 P.loc 하나다: fav 들은 부탁, seen 온 횟수, taught 가르친 마을, fam 마을마다의 사이, load 지고 있는 짐, feud 풀린 다툼, gate 대문마다의 해
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE || !LIFE.OUT || !LIFE.ZONE) return;
const T = G.V2_LOCAL, D = G.LAND, OUT = LIFE.OUT, SE = LIFE.SETTLE, Z = LIFE.ZONE, A = LIFE.LAND, GO = LIFE.GO, LOC = LIFE.LOC = {}, I = () => LIFE._in, place = id => (G.PLACES2 || {})[id];
const J = (w, j) => I().J(w, j), JO = { 을: '을를', 은: '은는', 이: '이가', 과: '과와', 으로: '으로' };
const fill = (t, v) => String(t).replace(/\{(\w+)(?::(을|은|이|과|으로))?\}/g, (m, k, j) => v[k] == null ? '' : j ? J(v[k], JO[j]) : v[k]);
const st = P => { const o = P.loc || (P.loc = { fam: {}, load: null, feud: {}, gate: {} }); o.fav = o.fav || {}; o.seen = o.seen || {}; o.taught = o.taught || {}; return o; }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const say = (P, t, cls) => I().say(P, t, cls || 'act', P.month || 1), pick = (P, k, l) => LIFE.fresh(P, 'loc:' + k, l), won = x => I().money(x);
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const facs = () => G.FACTIONS || [], sideT = P => (P.member && (I().facDef(P.member.fid) || {}).t) || null;
const HIDE = ['demon', 'shadow', 'assassin', 'info', 'guard', 'bandit', 'league']; // 대문이 어디인지 알려지지 않았거나, 지나던 사람이 두드릴 문이 아니다
const TRADE = ['상단거리', '시장거리', '상가', '강나루', '바다항구'];

// ---------- 어디에 무엇이 있나 ----------
// 지도의 마을은 알아보기 좋게 벌려 그린 자리다. 닷새장을 함께 보는 사이라 이웃은 한나절에서 이틀이면 닿는다
const dayOf = d => { const x = d / 2.6; return x < 0.7 ? 0 : x < 1.5 ? 1 : x < 2.7 ? 2 : x < 5 ? 3 : x < 8 ? 4 : 5; }, half = i => [0, 0, 1, 1, 2, 3][i];
const mk = (o, c) => Object.assign(o, { day: dayOf(Math.hypot(o.x - c.x, o.y - c.y)) });
const wardAt = (p, w) => ({ x: p.x + w.x * 0.6, y: p.y + w.y * 0.6 });
const mapped = town => !!(town && place(town) && A.map().at[town]);
const gateAt = (f, p) => { const a = hash(f.id + '각') * 6.283, big = (f.prestige || 1) >= 2 && f.lad !== 'gang' && f.lad !== 'beggar', r = p.t === '산' ? 0.4 + hash(f.id + '멀') : big ? 1 + hash(f.id + '멀') * 1.5 : 0.35; return { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r }; };
function gates(P, town, c) {
  const p = place(town), i = I(); return facs().filter(f => f.at === town && !HIDE.includes(f.lad) && i.factionAlive(P, f.id) && !(P.force && P.force.fid === f.id) && !(LIFE.CHART && LIFE.CHART.veil(P, f))).sort((a, b) => (b.prestige || 1) - (a.prestige || 1)).slice(0, 8)
    .map(f => mk(Object.assign({ id: 'f:' + f.id, k: '문파', n: f.n, sub: LIFE.EST.word(f), town, v: f }, gateAt(f, p)), c || p));
}
LOC.gates = (P, town) => mapped(town) && P && P.v2 ? own(P, town).concat(gates(P, town)) : [];
// 내가 세운 세력도 제 터에 선다. 산 중턱이면 멀리, 큰길가면 가까이
function own(P, town) { const f = P.force; if (!f || f.home !== town || !LIFE.EST) return []; const p = place(town), k = LIFE.EST.look(P), a = hash((f.name || '') + '터') * 6.283, r = k.site === '산' ? 1.9 : k.site === '성' ? .5 : 1.1; return [mk({ id: 'f:mine', k: '문파', n: f.name, sub: LIFE.forceTierName(f), town, own: true, v: { id: f.wid || 'mine', n: f.name, prestige: k.tier >= 3 ? 3 : k.tier >= 1 ? 2 : 1, look: k }, x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r }, p)]; }
LOC.spots = function (P, town = P && P.place) {
  if (!P || !mapped(town) || !P.v2) return []; const p = place(town), T0 = SE.town(P, town), here = town === P.place && !P.road, me = here ? Z.me(P) : null;
  const mine = me && (me.ward ? wardAt(p, T0.ward.find(w => w.id === me.id) || { x: 0, y: 0 }) : me.stay ? T0.by[me.id] || p : p), c = mine || p, wards = (T0.ward || []).map(w => mk(Object.assign({ id: 'w:' + w.id, k: '동네', n: w.n, sub: w.k === w.n ? '성 안의 동네' : w.k, town, v: w }, wardAt(p, w)), c));
  { const d = me && me.ward ? 0 : Math.min(2, dayOf(Math.hypot(p.x - c.x, p.y - c.y))); for (const w of wards) w.day = me && !me.ward ? d : 0; }
  if (!here) return gates(P, town).concat(wards.filter(w => ['상단거리', '시장거리', '강나루', '바다항구'].includes(w.v.k)).slice(0, 3)); // 처음 가는 고을에서는 이름난 곳만 안다
  const z0 = Z.home(P), z = z0 && z0.k === '마을' ? z0 : (() => { const q = T0.zones.slice().sort((a, b) => dz(T0, a, c) - dz(T0, b, c))[0]; return q ? Z.of(P, q.seat) : null; })(), out = [];
  if (z) { for (const v of z.vil) out.push(mk({ id: 'v:' + v.id, k: '마을', n: v.n, sub: `${v.size} · ${v.work}`, town, x: v.x, y: v.y, v, z }, c)); for (const l of z.lone) { const b = z.vil.find(v => v.id === l.by); out.push(mk({ id: `l:${z.id}:${l.n}`, k: '외딴집', n: l.n, sub: b ? `${b.n} 곁` : '외딴집', town, x: l.x, y: l.y, v: l, z }, c)); } }
  return out.filter(s => !(me && me.stay && s.id === 'v:' + me.id)).concat(gates(P, town, c).map(g => P.member && P.member.fid === g.v.id ? Object.assign(g, { day: 0 }) : g), wards.filter(s => !(me && s.id === 'w:' + me.id)));
};
const dz = (T0, z, c) => { const v = T0.by[z.seat]; return Math.hypot(v.x - c.x, v.y - c.y); };
LOC.spot = (P, id, town) => LOC.spots(P, town).find(s => s.id === id) || null;
// 다툼 줄. 풀린 다툼은 빼고, 화면은 LOC.settled로 읽는다
const fkey = (a, b) => [a, b].sort().join('|');
LOC.settled = (P, a, b) => (P && P.loc && P.loc.feud[fkey(a, b)]) || null;
const feudOf = (P, s) => { const l = s.z ? s.z.line : s.k === '동네' ? SE.town(P, s.town).wline || [] : [], id = s.v.id; const e = s.k === '외딴집' ? null : l.find(x => x.k === 'feud' && (x.a === id || x.b === id) && !LOC.settled(P, x.a, x.b)); if (!e) return null; const o = e.a === id ? e.b : e.a, q = s.z ? s.z.vil : SE.town(P, s.town).ward; return { why: e.why, say: e.say, to: o, n: (q.find(v => v.id === o) || {}).n, key: fkey(e.a, e.b) }; };

// ---------- 갈 수 있는가, 어떻게 가는가 ----------
const elder = P => (P.bonds || []).some(b => b.alive !== false && (b.rels || []).some(r => ['아버지', '어머니', '할아버지', '할머니', '스승', '형', '누나', '오빠', '언니'].includes(r)));
const nearest = P => { const l = LOC.spots(P).filter(s => s.k !== '문파' && !(s.k === '동네' && ['뒷골목', '기루거리'].includes(s.v.k))); return l.length ? l.reduce((a, b) => b.day < a.day ? b : a).id : ''; };
LOC.why = function (P, s) {
  if (!s) return T.why.gone; if (P.road) return T.why.road; if (s.town !== P.place) return T.why.wait; if (LIFE.boundWhy) { const b = LIFE.boundWhy(P); if (b) return b; }
  const w = OUT.why(P); if (w) return w === G.V2_OUTING.shut.season ? T.why.season : w; if (s.k === '문파' && P.member && P.member.fid === s.v.id) return T.why.own; if ((P.hurt || 0) >= 2 && !LOC.ways(P, s).length) return T.why.hurt;
  if (P.age < 10) { if (s.k === '문파' && !elder(P)) return T.why.kid; if (s.day > 1 && !(s.k !== '문파' && s.day <= 3 && s.id === nearest(P))) return T.why.far; if (s.k === '동네' && ['뒷골목', '기루거리'].includes(s.v.k)) return T.why.kid; } return '';
};
LOC.ways = function (P, s) {
  const far = s.day >= 2, hurt = (P.hurt || 0), city = !!SE.size(s.town), t = (place(s.town) || {}).t, out = [];
  if (hurt < 2 || !s.day) out.push({ k: 'walk', n: P.age < 10 ? '어른을 따라 걸어서' : '걸어서', day: T.day[s.day], cost: 0, acts: far ? 1 : 2 });
  if (far && P.age >= 13 && hurt < 2 && (city || t === '관문' || t === '진' || t === '새외') && P.wealth >= 0.4) out.push({ k: 'horse', n: '말을 빌려', day: T.day[half(s.day)], cost: 0.4, acts: 2 });
  if ((far || hurt >= 2) && city && t !== '산' && P.wealth >= 0.8) out.push({ k: 'cart', n: '삯마차로', day: T.day[Math.max(0, s.day - 1)], cost: 0.8, acts: 2 }); return out;
};
LOC.want = function (P, id, k) { const s = LOC.spot(P, id), w = LOC.why(P, s); if (w) return w; const l = LOC.ways(P, s), y = l.find(x => x.k === k) || l[0]; P.outWant = true; P.outTo = { id, k: y.k }; return ''; };
LOC.cancel = P => { P.outWant = false; P.outTo = null; };
LOC.arrive = function (P, id) { if (!P.alive || P.jail || P.captivity || !LOC.spot(P, id)) return; if (P.out && P.out.q) P.out.q = {}; P.outWant = true; P.outTo = { id, k: 'ride' }; }; // 먼 길 끝이라 그 철에 이미 나섰어도 마저 간다

// ---------- 마을 사람들과의 사이 ----------
const born = (P, s) => { if (!P.home || P.home !== P.place || P.age < 8 || s.k === '문파' || LIFE.AB && LIFE.AB.everLeft && LIFE.AB.everLeft(P) && P.age > 30) return 0; const h = Z.home(P); return s.k === '동네' ? (h && String(h.me).includes('w') && s.town === P.place ? 1 : 0) : h && s.z && s.z.id === h.id ? 1 : 0; };
const fam = (P, s) => { const f = st(P).fam[s.id] || 0; return f < 0 ? f : Math.max(f, born(P, s)); }, famUp = (P, s, v) => { st(P).fam[s.id] = clamp(fam(P, s) + v, -3, 9); };
LOC.fam = (P, s) => { const f = fam(P, s); return f < 0 ? -1 : f < 1 ? 0 : f < 4 ? 1 : f < 7 ? 2 : 3; };
LOC.famWord = (P, s) => s.k === '문파' ? '' : ((f) => f < 0 ? '나를 보면 문을 닫는다' : ['아직 나를 모른다', '내 얼굴을 안다', '내 이름을 부른다', '내게 밥을 내준다'][f])(LOC.fam(P, s));

// ---------- 그 자리에서 할 일 ----------
// 한 일은 { id, t 이름, d 덧말, run* }. 되는 것만 넣는다. 앞에 놓인 것일수록 그 자리에만 있는 일이다
const grow = (P, k, v) => I().grow(P, k, v), pay = (P, v) => { P.wealth = Math.max(0, P.wealth + v); };
const monk = P => { const f = P.member && I().facDef(P.member.fid); return !!(f && f.rel === '불' && P.member.kind !== '속가'); };
const WAGE = { 광산: 0.35, 부촌: 0.35, 상단거리: 0.3, 전장거리: 0.3, 바다항구: 0.3 };
function job(P, s, w, wage) { return { id: 'work', t: w[0], d: w[1], run: function* () { grow(P, w[2], 0.009); if (wage) pay(P, wage); famUp(P, s, 1); say(P, pick(P, 'w' + w[0], w[3])); } }; }
const act = (id, v, run) => ({ id, t: fill(T.act[id][0], v || {}), d: fill(T.act[id][1], v || {}), run });
const rumor = P => (P.rumorQueue || []).find(r => r && !r.heard && G.RUMORS[r.kind]);
const hear = P => act('hear', {}, function* () { const r = rumor(P); if (!r) return; r.heard = P.year; r.month = P.month || 1; P.rumorQueue.splice(P.rumorQueue.indexOf(r), 1); yield* I().rumorHear(P, r); });
const at = k => function* (P) { yield* OUT.at[k](P); };
const goodsAt = s => { if (s.k === '마을') { const l = Object.keys(D.GIVE).filter(g => D.GIVE[g].includes(s.v.work)); return s.v.good && (s.v.attr || []).includes('유명한 물건') ? [s.v.good].concat(l) : { 광산: ['구리 그릇'], 누에: ['비단 실'], 약초: ['말린 약초'], 오아시스: ['말린 과일'] }[s.v.work] || l; } return s.k === '동네' ? { 상단거리: ['남쪽 비단'], 바다항구: ['바다 건너온 향'], 강나루: ['말린 생선'] }[s.v.k] || [] : []; };
const D2 = g => T.price[g] || 1.5, market = s => s.k === '마을' ? (s.v.attr || []).includes('장터') : s.k === '동네' && TRADE.includes(s.v.k);
function trade(P, s) { // 짐 하나를 사서 모자라는 곳에 판다. 멀리 가져갈수록 남는다
  const L = st(P).load, out = []; if (P.age < 13 || monk(P)) return out;
  const cost = g => D2(g); if (L) { const need = s.k === '마을' && (D.NEED[s.v.work] || []).includes(L.g), low = goodsAt(s).includes(L.g), far = L.town !== s.town, d = far ? LIFE.REACH.dist(L.town, s.town) : 0;
    if (need || market(s) || low && L.id !== s.id) out.push(act('sell', { g: L.g, from: L.from }, function* () { const m = low ? 0.7 : far && d >= 30 ? 2.2 : far ? 1.8 : need ? 1.5 : 1.25, v = Math.max(0.1, L.paid * m * (0.92 + P.R() * 0.16)); pay(P, v); st(P).load = null; if (!low) grow(P, '지략', 0.006); if (need) famUp(P, s, 1); say(P, fill(low ? T.did.sellLow : far ? T.did.sellFar : need ? T.did.sellNeed : T.did.sellMkt, { g: L.g, pay: won(v) }), low ? 'muted' : 'ok'); })); return out; }
  const l = goodsAt(s), g = l[Math.floor(hash(`${P.seed}|${s.id}|${P.year}|물건`) * l.length)], c = g ? cost(g) * (0.85 + hash(`${P.seed}|${s.id}|${P.year}|값`) * 0.3) : 0; if (g && P.wealth >= c * 1.2 && (P.hurt || 0) < 2) { out.push(act('buy', { g, pay: won(c) }, function* () { pay(P, -c); st(P).load = { g, from: s.n, id: s.id, town: s.town, paid: c, y: P.year }; say(P, fill(T.did.buy, { g })); })); } return out;
}
const wounded = P => (P.wounds || []).length > 0;
function doctor(P, s, free) { if (!wounded(P)) return null; const c = clamp(P.wealth * 0.08, 0.5, 6); if (!free && P.wealth < c) return null; const x = act(free ? 'healFree' : 'heal', { pay: won(c) }, function* () { if (!free) pay(P, -c); I().treatWound(P, 0.4, pick(P, 'heal', T.did.healed)); }); x.id = 'heal'; return x; }
function mend(P) { const B = LIFE.BAG, it = B && B.list(P, x => x.broken && !x.job)[0], c = clamp(P.wealth * 0.1, 1, 8); return it && P.wealth >= c ? act('fix', { w: it.n, pay: won(c) }, function* () { pay(P, -c); it.broken = 0; it.mended = (it.mended || 0) + 1; if (B.wear) B.wear(P, it); say(P, fill(T.did.fixed, { w: it.n }), 'ok'); }) : null; }
function fist(P) { if (P.age < 8 || P.arts.length || P.wealth < 3) return null; const d = ['태조장권', '장권', '육합권', '태조곤법'].map(n => (G.ARTS || []).find(a => a.n === n)).find(Boolean); return d ? act('fist', { pay: won(3) }, function* () { pay(P, -3); say(P, fill(T.did.fist, { a: d.n }), 'art'); I().learn(P, d, '동네 무관에서 배웠다'); }) : null; }
function folks(P, ok) { // 그곳에 사는 아는 사람. 얼굴을 보러 온 길이다
  if (!LIFE.RP || !LIFE.RP.visitsLeft(P)) return []; return (P.bonds || []).filter(n => n.alive !== false && !n.gone && ok(n) && (GO.where(P, n) === P.place) && (() => { P._visitAt = n.id; try { return LIFE.RP.canVisit(P, n); } finally { P._visitAt = null; } })()).slice(0, 2);
}
const visit = n => function* (P) { P._visitAt = n.id; P.rpWant = n.id; try { yield* LIFE.RP.visitNow(P); } finally { P._visitAt = null; } };
const thug = (P, h, lv) => { const n = I().makeNpc(P, `${h}의 졸개`, [-1, 0], { sex: 'm', band: [Math.max(0, Math.min(P.realm, 2) - 1), Math.min(2, Math.max(1, P.realm))] }); n.org = h; return n; };
function sides(P, s) { // 누가 쥔 마을인가, 나는 어느 편인가
  if (s.k !== '마을' || P.age < 15) return []; const X = A.vil(P, s.v.id), h = X && X.hold, t = sideT(P), f = P.member && I().facDef(P.member.fid), out = [], dark = h && h.small && h.t === '사';
  if (dark && P.realm >= 1 && t !== '사' && (P.hurt || 0) < 2) out.push(act('guard', { h: h.n }, function* () { const r = yield* I().fightAsk(P, thug(P, h.n), '자릿세를 걷는 자들', {}); if (!P.alive) return; const ok = r && r.win; if (ok) { famUp(P, s, 3); I().addFame(P, 60); P.align = clamp(P.align + 2, -100, 100); } else famUp(P, s, 0); say(P, ok ? T.did.guardWin : r && r.retreat ? T.did.guardOff : T.did.guardLose, ok ? 'ok' : 'muted'); }));
  if (f && t === '사' && (!h || h.fid === f.id || h.n === f.n)) out.push(act('tax', {}, function* () { pay(P, 1 + P.realm * 0.5); famUp(P, s, -2); P.align = clamp(P.align - 3, -100, 100); I().repAdd(P, f.id, 4); say(P, pick(P, 'tax', T.did.tax)); }));
  if (f && t === '정' && P.realm >= 1) out.push(act('teach', { f: f.n }, function* () { const t = st(P).taught, again = t[s.id] != null; t[s.id] = P.year; famUp(P, s, 2); I().repAdd(P, f.id, 3); grow(P, '이해', 0.007); say(P, pick(P, again ? 'teach2' : 'teach', again ? T.did.teachAgain : T.did.teach)); }));
  if (f && t === '마') out.push(act('creed', {}, function* () { const l = T.did.creed, ok = P.R() < 0.6; if (ok) { famUp(P, s, 1); I().repAdd(P, f.id, 4); } else famUp(P, s, -1); P.align = clamp(P.align - 2, -100, 100); say(P, l[ok ? 0 : 1], ok ? 'act' : 'muted'); })); return out;
}
function feudAct(P, s) { // 두 마을 사이에 나선다
  const e = P.age >= 15 && feudOf(P, s); if (!e || !e.n) return null; const v = { a: s.n, b: e.n, why: e.why, say: e.say };
  return act('feud', v, function* () {
    const X = T.feud, i = I(), f = P.member && i.facDef(P.member.fid), c = clamp(P.wealth * 0.15, 2, 20), o = [['talk', X.talk]]; if (P.wealth >= c * 1.2) o.push(['pay', X.pay]); if (P.realm >= 1 && !(s.k === '동네' && ['관아앞', '군영'].includes(s.v.k))) o.push(['force', X.force]); if (f && (P.member.rank || 0) >= 2) o.push(['seat', X.seat]); o.push(['off', X.off]); const w = Object.assign({}, v, { pay: won(c), f: f && f.n });
    const text = fill(X.text[Math.floor(hash(e.key + '글') * X.text.length)], w), opts = o.map(x => [fill(x[1][0], w), fill(x[1][1], w), 'fore']), k0 = LIFE.AUTO.delegated(P) ? 0 : yield { ask: X.ask, text, month: P.month, options: opts, _menu: 1, noVar: true, sys: 1, at: '마을' }, k = o[k0] ? k0 : o.length - 1, id = o[k][0]; say(P, text); say(P, `▸ ${opts[k][0]}`, 'pick');
    const other = { id: s.id.slice(0, 2) + e.to }, end = by => { st(P).feud[e.key] = { y: P.year, by }; }, tell = (t, c2) => say(P, fill(X[t], w), c2);
    if (id === 'talk') { const r = i.check(P, '지략', 52, fam(P, s) * 3 + (P.fame > 200 ? 8 : 0), '중재'); if (r.ok) { end('말'); famUp(P, s, 2); famUp(P, other, 2); i.addFame(P, 50); grow(P, '성품', 0.01); tell('talkOk', 'ok'); } else { famUp(P, s, -1); famUp(P, other, -1); tell('talkNo', 'ng'); } }
    else if (id === 'pay') { pay(P, -c); end('돈'); famUp(P, s, 2); famUp(P, other, 2); tell('payOk', 'ok'); }
    else if (id === 'force' && !i.check(P, '근력', 50, P.realm * 9, '몰아내기').ok) { famUp(P, s, -1); famUp(P, other, -3); if (P.R() < 0.5) i.hurtMe(P, 1, { why: '다툼에 끼었다가 몽둥이에 맞았다' }); tell('forceNo', 'ng'); }
    else if (id === 'force') { end('힘'); famUp(P, s, 3); famUp(P, other, -6); P.align = clamp(P.align - 4, -100, 100); i.addFame(P, 40, 'infamy'); tell('forceOk'); }
    else if (id === 'seat') { end('자리'); famUp(P, s, 1); famUp(P, other, 1); i.repAdd(P, f.id, 5); tell('seatOk'); } else tell('offOk', 'muted');
  });
}
const give = (P, s) => { const c = clamp(P.wealth * 0.08, 0.5, 10); return P.age >= 10 && P.wealth >= c * 1.5 ? act('give', { pay: won(c) }, function* () { pay(P, -c); famUp(P, s, 2); P.align = clamp(P.align + 2, -100, 100); say(P, pick(P, 'give', T.did.give)); }) : null; };
const study = (P, s) => act('study', {}, function* () { grow(P, '학식', 0.012); say(P, pick(P, 'study', T.did.study), 'muted'); });
function gossip(P, s) { // 정말 있는 다툼과 쥔 편을 듣는다
  return act(s.n === '방앗간' ? 'gossip' : 'askLone', { who: (D.LONE[s.n] || {}).run || '주인' }, function* () { const z = s.z, n = id => z.vil.find(v => v.id === id).n, l = []; for (const e of z.line) if (e.k === 'feud' && !LOC.settled(P, e.a, e.b)) l.push(`${n(e.a)}${J(n(e.a), '과와').slice(n(e.a).length)} ${J(n(e.b), '은는')} ${e.say}.`); for (const v of z.vil) { const X = A.vil(P, v.id), h = X && X.hold; if (h) l.push(`${v.n}에서는 ${h.n}의 말이 법이다.`); if (v.good && (v.attr || []).includes('유명한 물건')) l.push(`${v.n}의 ${J(v.good, '은는')} 다른 고을에서도 사러 온다.`); }
    const o = l.map((t, i) => [hash(`${P.seed}|${P.year}|${P.month}|${i}`), t]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]); grow(P, '지략', 0.006); say(P, o.length ? `${tell0(s)} ${o.join(' ')}` : `${tell0(s)} 올해는 큰일이 없다고 한다.`); });
}
const tell0 = s => s.n === '방앗간' ? '기다리는 사람들이 이웃 마을 이야기를 했다.' : `${J((D.LONE[s.n] || {}).run || '주인', '이가')} 하던 일을 놓고 이웃 마을 이야기를 해 주었다.`;
// 성 안의 동네 사정: 동네끼리의 다툼, 이 동네가 내놓는 것과 모자란 것
const WARD = G.LAND.WARD || {}, FV = G.V2_FAVOR || {};
function askWard(P, s) { const W0 = WARD[s.v.k] || {}, line = (SE.town(P, s.town).wline || []).filter(e => e.k === 'feud' && (e.a === s.v.id || e.b === s.v.id) && !LOC.settled(P, e.a, e.b)), n = id => (SE.town(P, s.town).ward.find(w => w.id === id) || {}).n, l = line.map(e => `${J(n(e.a === s.v.id ? e.b : e.a), '과와')} ${e.say}고 했다.`), sell = W0.sell || s.v.sell || [], buy = W0.buy || s.v.buy || [];
  const el = a => J(a.map(x => T.goods[x] || x).join(', '), '이가'); if (sell.length && buy.length) l.push(`이 동네에는 ${el(sell)} 많고, ${el(buy)} 늘 모자란다고 했다.`);
  const who = s.v.who || W0.who || ((FV.동네 || {})[s.v.k] || {}).who || '골목 어른', c = st(P).told || (st(P).told = {}), i = c[s.id] || 0; if (i >= l.length) return null; return act('askWard', { who }, function* () { c[s.id] = i + 1; grow(P, '이해', 0.006); famUp(P, s, 0.5); say(P, `${J(who, '이가')} 문턱에 걸터앉아 이야기했다. ${l[i]}`); }); }
const rest = (P, s) => P.age >= 13 && P.wealth >= 0.3 ? act('rest', { pay: won(0.15) }, function* () { pay(P, -0.15); grow(P, '지속', 0.006); famUp(P, s, 0.5); say(P, pick(P, 'rest', T.did.rest), 'muted'); }) : null;
// 원한이 있는 마을에서 할 수 있는 일: 사과하거나, 말없이 일하거나, 숨어서 듣는다
function sorry(P, s) { const c = clamp(P.wealth * 0.12, 0.8, 12), l = []; if (P.wealth >= c) l.push(act('amend', { pay: won(c) }, function* () { pay(P, -c); const ok = I().check(P, '성품', 46, 0, '사과').ok; famUp(P, s, ok ? 3 : 1); say(P, ok ? T.did.amendOk : T.did.amendNo, ok ? 'ok' : 'muted'); })); l.push(act('toil', {}, function* () { famUp(P, s, 1); grow(P, '의지', 0.012); say(P, pick(P, 'toil', T.did.toil)); }), act('lurk', {}, function* () { grow(P, '이해', 0.01); grow(P, '지략', 0.006); say(P, pick(P, 'lurk', T.did.lurk), 'muted'); })); return l; }
// 품팔이가 어울리지 않는 사람: 스님은 경을 읽고, 큰 집안 사람은 어른들과 앉고, 센 사람은 젊은이들을 가르친다
function mine(P, s) { const f = P.member && I().facDef(P.member.fid); if (P.age < 15) return null; if (monk(P)) return act('bless', {}, function* () { famUp(P, s, 2); grow(P, '정신력', 0.012); P.align = clamp(P.align + 1, -100, 100); say(P, pick(P, 'bless', T.did.bless)); }); if (f && f.lad === 'clan' && P.member.kind !== '고용') return act('host', { f: f.n }, function* () { famUp(P, s, 1.5); I().repAdd(P, f.id, 1); grow(P, '지략', 0.01); say(P, pick(P, 'host', T.did.host)); }); return P.realm >= 2 ? act('drill', {}, function* () { famUp(P, s, 2); I().addFame(P, 10); grow(P, '수읽기', 0.008); say(P, pick(P, 'drill', T.did.drill)); }) : null; }
const lofty = P => monk(P) || P.realm >= 3 || !!(P.member && (I().facDef(P.member.fid) || {}).lad === 'clan' && P.member.kind !== '고용');

// ---------- 부탁 ----------
function favorOf(P, s) { // 이 자리에서 지금 나올 부탁. 없으면 null
  if (P.age < 6 || (P.hurt || 0) >= 2 || s.k === '문파' && (cold(P, s.v) || P.member && P.member.fid === s.v.id || P.age < 13) || s.k !== '문파' && fam(P, s) < 0) return null; const kid = P.age < 13, l = kid ? (FV.아이 || {})[s.k] || [] : [((FV[s.k] || {})[s.k === '마을' ? s.v.work : s.k === '동네' ? s.v.k : s.k === '문파' ? s.v.lad : s.n])].filter(Boolean);
  for (let i = 0; i < l.length; i++) { const key = kid ? `아이${s.k}${i}` : s.k + (s.k === '마을' ? s.v.work : s.k === '동네' ? s.v.k : s.k === '문파' ? s.v.lad : s.n); if (!st(P).fav[key]) return { key, f: l[i] }; } return null;
}
LOC.favorOf = favorOf;
const can = (P, n) => !n || !(n.realm && P.realm < n.realm || n.skill && !(LIFE.CALL && LIFE.CALL.ids.includes(n.skill) && (LIFE.CALL.now(P, n.skill) >= 0 || LIFE.CALL.skill(P, n.skill) >= 100)) || n.dark && P.align > -15 && sideT(P) !== '사');
function favorActs(P, s, F) { // 누구나 할 수 있는 길 둘과, 내가 가진 것으로 여는 길 하나까지
  const all = F.f.opts.filter(o => can(P, o[2].need) && !(o[2].cost && P.wealth < o[2].cost * 1.1)), mineO = all.filter(o => o[2].need), l = all.filter(o => !o[2].need).slice(0, mineO.length ? 2 : 3).concat(mineO.slice(0, 1));
  return l.map(o => { const e = o[2]; return { id: 'favor', t: o[0], d: o[1] + (e.cost ? `. ${J(won(e.cost), '이가')} 든다` : ''), run: function* () {
    const i = I(); if (e.cost) pay(P, -e.cost); const ok = !e.c || i.check(P, e.c[0], e.c[1], P.realm * 4 + (LOC.fam(P, s) || 0) * 3, '부탁').ok; st(P).fav[F.key] = ok ? 2 : 1; if (ok) { st(P).friend = st(P).friend || {}; if (s.k !== '문파') st(P).friend[s.id] = F.f.who; }
    if (ok && e.pay) pay(P, e.pay); if (s.k !== '문파') famUp(P, s, ok ? e.fam || 1 : 0.5); if (e.rep && s.v.id) i.repAdd(P, s.v.id, ok ? e.rep : e.rep < 0 ? e.rep : 1); if (ok && e.name) i.addFame(P, e.name); if (e.al && (ok || e.al < 0)) P.align = clamp(P.align + e.al, -100, 100); if (e.g) grow(P, e.g[0], ok ? e.g[1] : e.g[1] / 2);
    if (!ok && e.hurt && P.R() < e.hurt) i.hurtMe(P, 1, { why: `${s.n}에서 남을 돕다가 다쳤다` }); say(P, ok ? o[3] : o[4], ok ? 'ok' : 'ng');
  } }; });
}
// 그 마을의 사정. 자료(LIFE.ZONE의 줄, 쥔 편, 외딴집)에 있는 것만 말하고, 들은 것은 다시 말하지 않는다
function facts(P, s) {
  const v = s.v, z = s.z, F = T.fact, n = id => (z.vil.find(x => x.id === id) || {}).n, l = [], X = A.vil(P, v.id), h = X && X.hold, o = e => n(e.a === v.id ? e.b : e.a);
  for (const e of z.line) if ((e.a === v.id || e.b === v.id) && o(e)) { if (e.k === 'feud' && !LOC.settled(P, e.a, e.b)) l.push(fill(F.feud, { b: o(e), why: e.why })); else if (e.k === 'kin') l.push(fill(F.kin, { b: o(e) })); else if (e.k === 'give') l.push(fill(e.b === v.id ? F.give : F.given, { b: o(e), g: e.good })); }
  if (h) l.push(fill(F.hold, { h: h.n })); for (const x of z.lone) if (x.by === v.id) l.push(fill(F.lone, { n: x.n })); return l;
}
const nextFact = (P, s, k) => { const c = st(P).told || (st(P).told = {}), l = facts(P, s), i = c[s.id] || 0, out = l.slice(i, i + k); c[s.id] = i + out.length; return out.length ? out.join(' ') : l.length ? '' : T.fact.none; };
function chat(P, s) { // 마을의 성격대로 답한다. 다 들은 마을에서는 다시 묻지 않는다
  if ((st(P).told || {})[s.id] >= Math.max(1, facts(P, s).length)) return null; const t = s.v.temper, C = T.chatIn[t] || T.chatIn.인심, f = LOC.fam(P, s);
  return { id: 'chat', t: T.chat[0], d: (D.TEMPER[t] || {}).ask || '', run: function* () {
    const fee = t === '셈빠름' ? clamp(P.wealth * 0.03, 0.05, 1) : 0, ok = !C.no || (t === '닫힘' ? f >= 1 : t === '셈빠름' ? P.wealth >= 0.3 : f >= 2 || I().check(P, '이해', 48, f * 8, '말 걸기').ok); grow(P, '이해', 0.008); famUp(P, s, ok ? 1 : 0.5); if (ok && fee) pay(P, -fee);
    if (!ok) { say(P, pick(P, 'chatno' + t, C.no), 'muted'); return; } const x = nextFact(P, s, t === '인심' || t === '갈라짐' ? 2 : 1); if (!(st(P).told[s.id])) st(P).told[s.id] = 1; say(P, `${pick(P, 'chat' + t, C.say)} ${x}`.trim());
  } };
}
const kidHear = (P, s) => (st(P).told || {})[s.id] >= Math.max(1, facts(P, s).length) ? null : { id: 'chat', t: T.kidChat[0], d: T.kidChat[1], run: function* () { const x = nextFact(P, s, 1); if (!st(P).told[s.id]) st(P).told[s.id] = 1; grow(P, '이해', 0.009); famUp(P, s, 0.5); say(P, `${pick(P, 'kidHear', T.kidHear)} ${x}`.trim()); } };
const kidPlay = (P, s) => ({ id: 'play', t: T.kidPlay[0], d: T.kidPlay[1], run: function* () { grow(P, '순발', 0.009); famUp(P, s, 1); say(P, pick(P, 'kidGame', T.kidGame)); } });
function acts(P, s) {
  const out = [], add = (...l) => { for (const x of l) if (x && !out.some(o => o.id === x.id)) out.push(x); }, kid = P.age < 13, o15 = P.age >= 15, shops = LIFE.ECON && P.age >= 8 && LIFE.ECON.shops(P).list.length, v = s.v, bad = LOC.fam(P, s) < 0;
  if (s.k === '마을') { for (const n of folks(P, b => b.vil === v.id)) add(Object.assign(act('folk', { n: n.name }, visit(n)), { id: 'folk' + n.id })); const has = a => (v.attr || []).includes(a);
    if (!bad) { if (has('온천') && wounded(P)) add(act('spa', {}, function* () { I().treatWound(P, 0.65, pick(P, 'spa', T.did.spa)); })); if (has('무관')) add(fist(P)); add(feudAct(P, s), ...sides(P, s), ...trade(P, s)); if (has('장터') && shops) add(act('stall', {}, at('shops'))); if ((has('나루') || has('길목') || has('장터')) && P.age >= 12 && rumor(P)) add(hear(P)); if (has('글방') && P.age <= 40) add(study(P, s)); if (has('흘러든 사람')) add(give(P, s)); if (has('절이나 사당') && P.age >= 10) add(act('shrine', {}, at('shrine'))); }
    else add(...sides(P, s).filter(x => x.id !== 'teach' && x.id !== 'creed'), ...sorry(P, s)); if (!bad) { if (P.age < 13) add(kidPlay(P, s), kidHear(P, s), job(P, s, T.kidWork, 0)); else { const j = job(P, s, T.work[v.work] || T.work.논밭, WAGE[v.work] || 0.2); if (out.length < 5) add(chat(P, s)); if (lofty(P)) add(mine(P, s)); else add(j, mine(P, s)); } } }
  else if (s.k === '외딴집') { const w = T.loneWork[s.n], n = s.n; if (n === '의원 집') add(doctor(P, s, LOC.fam(P, s) >= 2)); if (n === '대장간') add(mend(P)); if (['방앗간', '주막', '나루집'].includes(n) && P.age >= 8) add(gossip(P, s)); if (bad) add(...sorry(P, s).slice(1)); if (n === '암자') { if (P.align <= -20) add(act('confess', {}, function* () { P.align = clamp(P.align + 5, -100, 100); grow(P, '의지', 0.012); say(P, T.did.confess); })); add(act('pray', {}, function* () { grow(P, '정신력', 0.01); say(P, pick(P, 'pray', T.did.pray), 'muted'); })); }
    if ((n === '나루집' || n === '주막') && P.age >= 12 && rumor(P)) add(hear(P)); if (n === '사냥꾼 막' && P.age >= 10) add(act('shoot', {}, at('range'))); if (n === '무당 집' && P.wealth >= 0.3) add(act('omen', { pay: won(0.3) }, function* () { pay(P, -0.3); grow(P, '정신력', 0.008); say(P, pick(P, 'omen', T.did.omen), 'muted'); })); if (w && P.age >= 8 && !bad) add(job(P, s, w, kid ? 0 : 0.18)); if (['주막', '나루집', '암자', '사냥꾼 막'].includes(n)) add(rest(P, s)); if (out.length < 3 && P.age >= 13) add(['무당 집', '의원 집', '숯가마', '대장간'].includes(n) && gossip(P, s)); if (P.age < 13 && out.length < 3) add(gossip(P, s)); }
  else if (s.k === '동네') { const k = v.k, w = T.wardWork[k]; add(feudAct(P, s), ...trade(P, s)); if (['시장거리', '상가', '공방골목'].includes(k) && shops) add(act('shop', {}, at('shops'))); if (k === '객잔거리' && o15) add(act('inn', {}, at('inn'))); if (k === '뒷골목' && o15 && !monk(P)) add(act('den', {}, at('den'))); if (k === '공방골목') add(mend(P)); if (k === '서원거리') add(study(P, s)); if (k === '절앞거리' && P.age >= 10) add(act('shrine', {}, at('shrine'))); if (k === '군영' && P.age >= 10) add(act('shoot', {}, at('range'))); if (k === '빈촌') add(give(P, s)); if (['관아앞', '강나루', '바다항구', '기루거리', '전장거리'].includes(k) && o15 && rumor(P)) add(hear(P)); if (bad) add(...sorry(P, s)); if (!bad && P.age >= 10) { if (lofty(P)) add(mine(P, s)); else if (w) add(job(P, s, w, k === '빈촌' ? 0 : WAGE[k] || 0.2)); add(askWard(P, s)); } if (P.age < 13 && !bad) add(kidPlay(P, s)); if (out.length < 3 && k !== '객잔거리' && P.age >= 13 && !bad) add(rest(P, s)); }
  return out.slice(0, 5);
}

// ---------- 문파의 대문 ----------
const G0 = (P, f) => st(P).gate[f.id] || (st(P).gate[f.id] = {});
const cold = (P, f) => (P.rep[f.id] || 0) <= -30 || f.t === '정' && sideT(P) === '마' || f.t === '정' && !!P.flags.gongjeok;
LOC.cold = (P, f) => cold(P, f);
function enter(P, f) { // 들어가는 길. 매인 몸은 여기서 고르지 않는다(「앞으로 몇 해」의 사문 찾기가 맡는다)
  const i = I(), m = P.member, g = G0(P, f), E = f.entry || {}; if (m || P.force || !i.sideOk(P, f) || E.sex && E.sex !== P.sex || g.join > P.year - 3 || P.flags.leftSect === f.id) return null; const pr = f.prestige || 1, gen = (P.apt.근골 + P.apt.오성 - 100) / 4, ap = [40 + pr * 10 + (P.origin && P.origin.status === '천민' ? 15 : 0), gen];
  if (f.lad === 'sect') { const [lo, hi] = E.age || [6, 15]; if (P.age >= lo && P.age <= hi) return { h: T.gate.joinSay.sect, dc: ap, how: '시험을 통과해 ', disc: '입문제자', kind: '정식' }; const c = [0, 50, 200, 800][pr] || 200; return P.age <= 30 && f.t === '정' ? { h: fill(T.gate.joinSay.lay, { pay: won(c) }), fee: c, how: `입문비 ${won(c)}{을} 내고 `.replace('{을}', J(won(c), '을를').slice(won(c).length)), disc: '속가제자', kind: '속가' } : null; }
  if (f.lad === 'clan') return P.age >= 15 && P.age <= 45 && P.realm >= 1 ? { h: T.gate.joinSay.clan, dc: [38 + pr * 10, P.realm * 6], how: '무사를 뽑는 자리에서 뽑혀 ' } : null; if (f.lad === 'gang') return P.age >= 14 && P.age <= 45 ? { h: T.gate.joinSay.gang, dc: [35, P.realm * 6], how: '' } : null; if (f.lad === 'escort') return P.age >= 16 && P.age <= 45 ? { h: T.gate.joinSay.escort, dc: [30, P.realm * 8], how: '', kind: '고용', rank: P.realm >= 1 ? 1 : 0 } : null; return null;
}
LOC.enter = (P, f) => enter(P, f);
// 이 세력의 이야기. 자료에 있는 것만 하나씩 듣는다: 무엇으로 이름났나, 누가 이끄나, 안에서 무엇을 가장 무겁게 여기나
function about(P, f) { const w = P.world && P.world.F && P.world.F[f.id], h = w && w.leader && w.leader.name, t = (LIFE.ED && LIFE.ED.headTitle && LIFE.ED.headTitle(f)) || '우두머리', l = []; if (f.d) l.push(`${J(f.n, '을를')} 두고 하는 말이었다. ${String(f.d).replace(/[.]?$/, '.')}`); if (h) l.push(`지금 ${J(t, '은는')} ${h}라고 했다.`.replace(/라고 했다/, J(h, '이다').slice(h.length, -1) + '라고 했다')); if ((f.rules || []).length) l.push(`안에서 가장 무겁게 여기는 것은 「${f.rules[0]}」라고 했다.`); return l; }
function gateActs(P, s) {
  const f = s.v, i = I(), X = T.gate, g = G0(P, f), out = [], mk1 = (id, v, run) => out.push({ id, t: fill(X.act[id][0], v || {}), d: fill(X.act[id][1], v || {}), run }), rep = v => i.repAdd(P, f.id, v), tell = (t, v, c) => say(P, fill(t, v || {}), c), pr = f.prestige || 1;
  const peek = () => f.lad !== 'beggar' && P.age >= 8 && P.member?.kind !== '정식' && !(g.peek > P.year - 3) && (LOC.over === s.id || P.align < 0 || cold(P, f) || P.age < 15) && mk1('peek', {}, function* () { g.peek = P.year; const r = i.check(P, '순발', 45 + pr * 8, P.realm * 5, '월담'); if (r.ok) { grow(P, '이해', 0.02); grow(P, '수읽기', 0.01); tell(X.did.peekOk, {}, 'ok'); } else { rep(-20); if (P.R() < 0.3) i.hurtMe(P, 1, { why: '담에서 떨어졌다' }); tell((X.did.peekNoBy || {})[f.lad] || X.did.peekNo, {}, 'ng'); } });
  // 쳐들어간다(제 발로 가는 판에서만. P.walks는 v4/flow.js가 건다). 문지기를 넘으면 안마당에서 무엇을 할지 고른다
  const raid = () => P.walks && P.age >= 16 && P.realm >= 2 && (P.hurt || 0) < 1 && !(P.member && P.member.fid === f.id) && !(g.raid > P.year - 5) && ['sect', 'clan', 'gang', 'escort'].includes(f.lad) && mk1('raid', {}, function* () {
    g.raid = P.year; rep(-60); const man = (r, b) => { const n = i.makeNpc(P, `${f.n}의 ${r}`, [-1, 1], { fac: f, band: b }); n.fid = f.id; n.org = f.n; return n; }, a = yield* i.fightAsk(P, man('문지기', [Math.max(1, P.realm - 2), Math.max(1, P.realm - 1)]), `${f.n}의 대문`, {});
    if (!P.alive) return; if (!a || a.retreat) { tell(X.did.raidOff, {}, 'ng'); return; } if (!a.win) { tell(X.did.raidLose, {}, 'ng'); return; }
    const top = man({ sect: '장로', clan: '집안 어른', gang: '두목', escort: '총표두' }[f.lad], [P.realm, Math.min(6, P.realm + 1)]), v = { n: top.name }, c = 20 + 25 * pr;
    const k = LIFE.AUTO.delegated(P) ? 3 : yield { ask: `${f.n}의 안마당`, noVar: true, who: top, at: f.n, month: P.month, text: `문지기들이 쓰러지자 안마당에 있던 사람들이 벽 쪽으로 물러섰다. 안채 문이 열리고 ${J(top.name, '이가')} 칼을 들고 나왔다. "여기까지 들어온 까닭이나 듣자."`, options: [[`${J(top.name, '과와')} 끝까지 겨룬다`, '이기면 이름이 크게 난다'], ['곳간으로 달려가 돈궤를 들고 나간다', '도둑이라는 말을 듣는다'], ['현판만 떼어 들고 나간다', '이 집의 얼굴을 깎는다'], ['까닭을 말하지 않고 칼을 넣는다', '여기서 그만둔다']] };
    if (k === 0) { const r = yield* i.fightAsk(P, top, `${f.n}의 안마당`, {}); if (!P.alive) return; if (r && r.win) { rep(-60); i.addFame(P, 120 * pr); i.meet(P, top, '원수'); tell(X.did.raidWin, v, 'ok'); } else tell(r && r.retreat ? X.did.raidBack : X.did.raidDown, v, 'ng'); }
    else if (k === 1) { rep(-60); pay(P, c); i.meet(P, top, '원수'); tell(X.did.raidLoot, { pay: won(c) }, 'ok'); } else if (k === 2) { rep(-30); i.addFame(P, 50 * pr); tell(X.did.raidSign, {}, 'ok'); } else { rep(15); tell(X.did.raidStop, v); } });
  if (cold(P, f)) { const c = clamp(P.wealth * 0.2, 5, 60); if ((P.rep[f.id] || 0) <= -30 && P.wealth >= c && !(g.sorry > P.year - 2) && P.age >= 13) mk1('sorry', { pay: won(c) }, function* () { g.sorry = P.year; if (i.check(P, '성품', 48, 0, '사과').ok) { pay(P, -c); rep(20); tell(X.did.sorry); } else { tell(X.did.sorryNo, {}, 'ng'); } }); peek(); raid(); return out; }
  for (const n of folks(P, b => (b.fid === f.id || b.org === f.n) && !(b.rels || []).includes('원수'))) { mk1('folk', { n: n.name }, visit(n)); out[out.length - 1].id = 'folk' + n.id; }
  if (wounded(P) && ['yaowang', 'yijia', 'shenyi'].includes(f.id)) mk1('heal', {}, function* () { i.treatWound(P, 0.3, X.did.heal); rep(1); });
  if (P.age >= 15 && P.realm >= 1 && (P.hurt || 0) < 1 && !(g.spar > P.year - 2) && P.realm <= Math.min(5, 2 + pr) && ['sect', 'clan', 'gang', 'escort'].includes(f.lad)) mk1('spar', {}, function* () {
    g.spar = P.year; const lo = Math.max(1, P.realm - 1), n = i.makeNpc(P, `${f.n}의 ${{ sect: '제자', clan: '무사', gang: '조장', escort: '표사' }[f.lad]}`, [-1, 0], { fac: f, band: [lo, P.realm] }); n.fid = f.id; n.org = f.n;
    const r = yield* i.fightAsk(P, n, '비무 청하기', { spar: true }); if (!P.alive) return; P.flags.shownY = P.year; P.flags.shownWhat = `${f.n} 앞의 비무`; if (r && r.win) { i.addFame(P, 60 * pr); rep(2); tell(X.did.sparWin, {}, 'ok'); } else if (r && r.retreat) tell(X.did.sparOff, {}, 'muted'); else { rep(1); grow(P, '수읽기', 0.01); tell(X.did.sparLose); } });
  const e = enter(P, f); if (e && !(e.fee && P.wealth < e.fee)) mk1('join', { h: e.h }, function* () { g.join = P.year; if (e.dc && !i.check(P, null, e.dc[0], e.dc[1], '입문').ok) { tell(X.did.joinNo, {}, 'ng'); return; } if (e.fee) pay(P, -e.fee); i.join(P, f.id, e.how, e.rank || 0, e.disc, e.kind); });
  if (P.member && P.member.fid !== f.id && sideT(P) === f.t && !(g.own === P.year)) { const m = i.facDef(P.member.fid); mk1('own', { f: m.n }, function* () { g.own = P.year; rep(3); i.repAdd(P, m.id, 2); tell(X.did.own); }); }
  if (P.member && P.member.fid === f.id) { // 내 집의 대문이다. 손님처럼 굴지 않는다
    for (const o of out) { const w = o.id.startsWith('folk') ? 'folkIn' : o.id === 'spar' ? 'sparIn' : null; if (w) { const n = (/^(.+?)[을를] 불러/.exec(o.t) || [])[1]; o.t = fill(X.act[w][0], { n: n || '' }); o.d = X.act[w][1]; } }
    const own = (id, run) => { if (!(g[id] === P.year)) mk1(id, {}, function* () { g[id] = P.year; run(); tell(pick(P, id, X.did[id])); }); };
    if (f.lad !== 'beggar') own('watch', () => { grow(P, '수읽기', 0.008); rep(1); }); own('greet', () => { grow(P, '의지', 0.008); rep(2); }); if (P.age >= 13) own('serve', () => { grow(P, '지략', 0.008); rep(1); }); return out.slice(0, 5); }
  const c = clamp(P.wealth * 0.1, 3, 60); if (P.age >= 13 && P.wealth >= c && !(g.gift === P.year)) mk1('gift', { pay: won(c) }, function* () { g.gift = P.year; pay(P, -c); rep(6); tell(pick(P, 'gift' + f.lad, (X.did.giftBy || {})[f.lad] || X.did.gift)); });
  if (!(g.see === P.year)) mk1('see', {}, function* () { g.see = P.year; rep(1); grow(P, '이해', 0.009); say(P, pick(P, 'see' + f.lad, (X.did.seeBy || {})[f.lad] || X.did.see)); }); { const l = about(P, f), n = g.ask || 0; if (n < l.length) mk1('ask', {}, function* () { g.ask = n + 1; grow(P, '이해', 0.006); tell(`${X.did.talk} ${l[n]}`); }); } peek(); if (LOC.over === s.id) { const k = out.findIndex(x => x.id === 'peek'); if (k > 0) out.unshift(...out.splice(k, 1)); } /* 담을 넘어 이미 안에 선 몸(v4/flow.js trespass)이면 엿보기가 잘려 나가지 않는다 */ out.splice(5); raid(); return out;
}
LOC.acts = (P, s) => s.k === '문파' ? gateActs(P, s) : acts(P, s);
const HOLD = P => !P.alive || P.jail || P.captivity || (P.chain && !P.chain.paused) || (P.hurt || 0) >= 3 || P.road;
const spotAt = s => s.k === '문파' ? (s.v.lad === 'clan' ? '장원' : s.v.lad === 'sect' ? '산문' : '골목') : s.k === '동네' ? ({ 시장거리: '장터', 상가: '상가', 상단거리: '상가', 전장거리: '전장', 객잔거리: '객잔', 기루거리: '기루', 관아앞: '관아', 강나루: '나루', 바다항구: '부두', 군영: '군영', 서원거리: '서원', 절앞거리: '절', 부촌: '저잣거리' }[s.v.k] || '골목') : s.k === '외딴집' ? ({ 암자: '절', 나루집: '나루', '사냥꾼 막': '숲', 숯가마: '숲', 주막: '주막', '의원 집': '약방', 대장간: '대장간' }[s.n] || '마을') : ({ 고기잡이: '물가', 갯마을: '포구', 나무: '숲', 광산: '산', 산촌: '산길' }[s.v.work] || '마을');
const famLine = (P, s) => { const f = LOC.fam(P, s), who = st(P).friend && st(P).friend[s.id]; if (who && f >= 0) return fill(T.known, { who }).replace(/[.]$/, ''); if (f === 0 && s.k !== '외딴집' && (P.fame || 0) >= 900) return T.famName; if (f >= 0 && s.k !== '마을') return (s.k === '동네' ? T.famWard : T.famLone)[f]; return f < 0 ? T.famBad : f === 0 && s.v && s.v.temper === '닫힘' ? T.famShut : T.fam[f]; };
const gangAt = f => T.gate.gang[Math.floor(hash(f.id + '문') * T.gate.gang.length)];
const sight = (P, s, F) => s.k === '문파' ? (cold(P, s.v) ? T.gate.cold : P.member && P.member.fid === s.v.id ? T.gate.did.mineAt[s.v.lad] || T.gate.did.mineAt.sect : (P.sex === 'f' && T.gate.lookF[s.v.id] || T.gate.look[s.v.id] || s.v.lad === 'gang' && gangAt(s.v) || T.gate.lad[s.v.lad] || T.gate.lad.sect) + ((e, r) => e && e.fee && P.wealth < e.fee ? ' ' + fill(T.gate.poor, { pay: won(e.fee) }) : P.age >= 15 && r > 0 && !P.member ? ' ' + T.gate.high : '')(enter(P, s.v), P.realm - Math.min(5, 2 + (s.v.prestige || 1)))) : s.k === '외딴집' ? `${J(s.v.say || (D.LONE[s.n] || {}).say || s.n, '이다')}.${F ? '' : ` ${famLine(P, s)}.`}` : `${s.k === '마을' ? `${(D.TEMPER[s.v.temper] || {}).say || s.n}이다.` : `${s.v.live}${J(s.v.live, '이가').slice(s.v.live.length)} 사는 동네다.`}${F ? '' : ` ${famLine(P, s)}.`}`;
LOC.visit = function* (P, s, way) {
  if (LOC.over === s.id) { const q = LOC.acts(P, s).find(x => x.id === 'peek'); LOC.over = null; if (q) { say(P, '뒷담 위로 몸을 올렸다. 안에서 기합 소리가 났다.'); yield* q.run(P); return ['peek']; } } // 담을 넘어 들어온 몸은 대문을 두드리지 않는다(v4/flow.js trespass)
  const w = way || LOC.ways(P, s)[0] || { k: 'walk', acts: 2, cost: 0, day: T.day[s.day] }, k = w.k === 'ride' ? 'ride' : P.age < 10 ? 'kid' : w.k === 'walk' && s.day === 0 ? 'near' : w.k; if (w.cost) pay(P, -w.cost); let left = w.acts || 2, note = fill(pick(P, 'come' + k, T.come[k]), { n: s.n, day: w.day || T.day[s.day] }), did = []; say(P, note);
  const F = favorOf(P, s), first = sight(P, s, F) + (F ? ` ${F.f.say}` : ''), isNew = !st(P).seen[s.id]; st(P).seen[s.id] = (st(P).seen[s.id] || 0) + 1; if (F) st(P).fav[F.key] = 1; if (s.k !== '문파' && fam(P, s) >= 0) famUp(P, s, 0.5);
  while (left > 0 && !HOLD(P)) {
    const fl = F && !did.length ? favorActs(P, s, F) : [], l = fl.concat(LOC.acts(P, s).slice(0, 5 - fl.length)).filter(x => !did.includes(x.id)); if (!l.length) break; const text = did.length ? `${J(s.n, '이다')}. ${T.more}` : `${first}${left === 1 && w.k === 'walk' && s.day >= 2 ? ' ' + T.late : ''}`, o = l.map(x => [x.t, x.d, 'fore']).concat([T.leave]);
    const c0 = LIFE.AUTO.delegated(P) ? 0 : yield { ask: s.n, text, month: P.month, options: o, _menu: 1, noVar: true, sys: 1, at: spotAt(s) }, c = Number.isInteger(c0) && o[c0] ? c0 : l.length; if (!did.length) say(P, text); say(P, `▸ ${o[c][0]}`, 'pick'); if (c >= l.length) break; did.push(l[c].id); left--; LOC.stats[l[c].id.replace(/\d+$/, '')] = (LOC.stats[l[c].id.replace(/\d+$/, '')] || 0) + 1; const C = P.log && P.log[P.log.length - 1], n0 = C ? C.lines.length : 0; yield* l[c].run(P); if (P.alive && C && C === P.log[P.log.length - 1] && C.lines.length === n0) say(P, fill(pick(P, isNew ? 'sameNew' : 'same', isNew ? T.sameNew : T.same), { n: s.n }), 'muted'); // 한 해에 같은 일을 또 하면 되풀이 문장이 지워진다(engine/life.js say). 그래도 한 줄은 남긴다
  }
  if (P.alive && !P.jail && !P.captivity && !(P.member && did.includes('join'))) say(P, pick(P, 'back' + (s.day >= 2 ? 'far' : ''), s.day >= 2 ? T.backFar : T.back), 'muted'); return did;
};
LOC.stats = {};
LOC.go = function* (P, to) {
  const s = LOC.spot(P, to.id), why = to.k === 'ride' ? (s ? '' : T.why.gone) : LOC.why(P, s); if (why) { say(P, s ? `${J(s.n, '으로')} 가려던 걸음은 미루었다. ${/[.]$/.test(why) ? why : why + '.'}` : `${why}.`, 'muted'); return; }
  OUT.use(P); LIFE._curP = P; const w = LOC.ways(P, s); LOC.over = to.over ? s.id : null; yield* LOC.visit(P, s, to.k === 'ride' ? { k: 'ride', acts: 2, cost: 0, day: T.day[Math.max(1, s.day)] } : w.find(x => x.k === to.k) || w[0]);
};
// 나들이 화면에서도 간다: 가까운 곳 다섯을 골라 준다
OUT.at.near = function* (P) {
  const seen = {}, l = LOC.spots(P).filter(s => !LOC.why2(P, s)).sort((a, b) => a.day - b.day || (st(P).fam[b.id] || 0) - (st(P).fam[a.id] || 0)).filter(s => (seen[s.k] = (seen[s.k] || 0) + 1) <= 2).slice(0, 5), o = l.map(s => [`${J(s.n, '으로')} 간다`, `${s.sub}. ${T.day[s.day]} 길`, 'fore']).concat([['그만둔다', '다른 곳을 본다']]);
  const c = yield { ask: G.V2_OUTING.place.near[0], text: G.V2_OUTING.place.near[1], month: P.month, options: o, _menu: 1, noVar: true, sys: 1 }; if (!l[c]) return ''; yield* LOC.visit(P, l[c]); return '';
};
LOC.why2 = (P, s) => { const o = P.out, q = o && o.q; if (o) o.q = {}; try { return LOC.why(P, s) || (LOC.ways(P, s).length ? '' : T.why.hurt); } finally { if (o) o.q = q; } }; // 이미 나선 걸음이라 철은 따지지 않는다
const go0 = OUT.go;
const local = LOC.go; LOC.go = function* (P, to) { const n = LIFE.srcPush(P, 'OUT.local'); try { return yield* local(P, to); } finally { LIFE.srcPop(P, n); } };
OUT.go = function* (P) { const to = P.outTo; P.outTo = null; if (!to) return yield* go0(P); P.outWant = false; return yield* LOC.go(P, to); };
})(typeof window !== 'undefined' ? window : globalThis);
