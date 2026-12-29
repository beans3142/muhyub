// 사건이 언제, 어디서, 누구에게 오는가(2026-12-27). 표는 data/when.js와 data/when_events.js, 설계는 docs/design/systems/when.md. 화면에 내는 글은 없다.
//  찾아오는 일(옴)   내 활동 반경 안에서 지역·지형·세력의 일을 모으고, 지금 내 처지에 맞는 것만 남겨 그 가운데서 뽑는다. 한 해의 수는 engine/director.js가 쥔다
//  내가 벌인 일(벌)  고른 행동과 하기로 한 일에 붙는다. 수에 묶이지 않는다
//  뒷일(뒤)          지난 일의 이어짐. 처지가 닫혀 있으면 사라지지 않고 기다린다
//   W.state(P)          겹친 처지의 이름들   · W.open(P, 결)  0 오지 않음, 'h' 미룸, 아니면 무게
//   W.gate(P, 급, 무엇)  자리를 얻는가(engine/events/director.js room이 묻는다)
//   W.due(P, q)         달마다 여는 차례의 일이 지금 와도 되는가(v2/engine/v2.js, DIR.prune)
//   W.fits(P, id, h, t)  사건 하나(갈래까지)가 이 자리, 이 사람에게 맞는가
//   W.reach(P, 결)      몸이 닿는 거리
//   W.card(P)           지금 열린 장면의 {key, lane, kind, tier, urgent}. 물음에는 q.occ로 실린다
(function (G) {
'use strict';
const LIFE = G.LIFE, D = G.WHEN, DIR = LIFE && LIFE.DIR; if (!LIFE || !D || !DIR) return;
const W = LIFE.WHEN = { stats: { hold: {}, drop: {}, open: {}, mine: 0 } }, EV = G.WHEN_EVENTS || {}, I = () => LIFE._in, place = id => (G.PLACES2 || {})[id];
const on = P => !!(P && P.v2), count = (o, k) => { o[k] = (o[k] || 0) + 1; };
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const mem = P => P.wh || (P.wh = { miss: {} });

// ---------- 처지 ----------
const ROAM = ['강호 유람', '협행·의뢰'];
W.doing = P => LIFE.SITU ? LIFE.SITU.doing(P) : P.jail ? '옥살이' : P.captivity ? '붙잡힘' : P.chain && !P.chain.paused ? (P.chain.id === 'war' ? '전쟁' : '이야기') : P.closed || P.plan === '폐관' ? '폐관' : P.road ? '여정' : P.plan === '요양' ? '요양' : ['수련', '재정립'].includes(P.plan) ? '수련' : '평소';
const sig = P => [P.year, P.month, P.plan, P.hurt, P.closed ? 1 : 0, P.jail ? 1 : 0, P.captivity ? 1 : 0, P.chain ? P.chain.id + (P.chain.paused ? 1 : 0) : '', P.road ? 1 : 0, P.place, P.member ? P.member.fid + P.member.rank : '', P.force ? 1 : 0, Math.floor(Math.log2(1 + Math.max(0, P.wealth || 0))), LIFE.srcOf ? LIFE.srcOf(P).some(x => /^OUT\./.test(x)) : 0].join('|');
const CACHE = new WeakMap(), cache = P => { const k = sig(P); let c = CACHE.get(P); if (!c || c.k !== k) CACHE.set(P, c = { k, open: {}, cond: {} }); return c; };
W.state = function (P) {
  const c = cache(P); if (c.state) return c.state; const l = [W.doing(P)];
  if (P.hurt >= 2 && l[0] !== '요양') l.push('크게다침'); if (LIFE.SOC && LIFE.SOC.mourning && LIFE.SOC.mourning(P)) l.push('상중'); if (LIFE.indoors && LIFE.indoors(P)) l.push('산문안'); if (P.age < 15) l.push('아이');
  return c.state = l;
};
// ---------- 조건 이름 ----------
// 몸·힘·이름·돈·자리·성정의 이름은 engine/events/situ.js 한 곳의 것을 쓴다. 땅에 관한 이름만 여기서 안다
const ter = P => LIFE.LAND && LIFE.LAND.ter && place(P.place) ? LIFE.LAND.ter(P.place) : [], site = (P, n) => !!(LIFE.SITEV && LIFE.SITEV.find(P, n));
const LOCAL = {
  지형: (P, a) => ter(P).some(x => a.includes(x)), 큰고을: P => !!(LIFE.BIG && LIFE.BIG.has(P.place)), 다투는땅: P => !!(LIFE.REACH && LIFE.REACH.contest(P, P.place)),
  혼기: P => P.age >= 17 && P.age <= 36 && !(P.spouse && P.spouse.alive !== false),
  전란: P => { const X = P.world && P.world.v2, p = place(P.place); return !!(X && p && G.V2 && G.V2.warZones && G.V2.warZones(X)[p.r]); },
};
const st = (P, k) => LIFE.stageOf ? LIFE.stageOf(P[k] || 0) : 0, temper = P => { try { return LIFE.ACT.temper(P); } catch (e) { return {}; } };
// engine/situ.js가 아직 없는 판(옛 저장 도구 등)에서만 쓰는 최소한
const BASE = { 무명: P => st(P, 'fame') < 1 && st(P, 'infamy') < 1, 이름남: P => st(P, 'fame') >= 1, 악명: P => st(P, 'infamy') >= 1, 별호: P => !!P.epithet, 부자: P => P.wealth >= 100, 가난: P => P.wealth < 5, 무공없음: P => !(P.realm >= 1), 고수: P => P.realm >= 4, 늙은이: P => P.age >= 60, 유부: P => !!(P.spouse && P.spouse.alive !== false), 홀몸: P => !(P.spouse && P.spouse.alive !== false), 문주: P => !!P.force || I().isHead(P), 내선함: P => P.align >= 20, 내악함: P => P.align <= -20,
  나의리: P => !!temper(P).loyal, 나냉정: P => !!temper(P).cold, 나꾀: P => !!temper(P).sly, 나다혈: P => !!temper(P).hot, 나겁: P => !!temper(P).timid, 나오만: P => !!temper(P).proud, 문파: P => !!P.member && !P.flags.ronin, 무공: P => P.realm >= 1 || !!(P.arts || []).length, 수하있음: P => !!P.force || (P.bonds || []).some(b => b.alive !== false && (b.rels || []).includes('수하')), 아이: P => P.age < 15, 젊은이: P => P.age >= 15 && P.age < 35, 중년: P => P.age >= 35 && P.age < 60, 남: P => P.sex !== 'f', 여: P => P.sex === 'f',
  정파: P => I().sideOf(P) === '정', 사파: P => I().sideOf(P) === '사', 마교: P => I().sideOf(P) === '마', 관부: P => I().sideOf(P) === '관', 떠돎: P => !P.member && !P.force };
W.cond = function (P, name) {
  const c = cache(P).cond; if (c[name] != null) return c[name];
  const no = name[0] === '!', nm = no ? name.slice(1) : name, [k, arg] = nm.split(':'); let v;
  if (LOCAL[k]) v = LOCAL[k](P, (arg || '').split('/')); else if (!arg && nm.includes('/')) v = nm.split('/').some(x => W.cond(P, x)); else if (LIFE.SITU && LIFE.SITU.ok) v = LIFE.SITU.ok(P, [nm]); else v = BASE[k] ? BASE[k](P) : true;
  return c[name] = no ? !v : !!v;
};

// ---------- 결마다 열림 ----------
W.open = function (P, k) {
  const c = cache(P).open; if (c[k] != null) return c[k]; if (k === '연분' && LIFE.palaceBody(P)) return c[k] = 0; let m = 1, h = false;
  for (const s of W.state(P)) { const v = (D.STATE[s] || {})[k]; if (v === 0) return c[k] = 0; if (v === 'h') h = true; else if (v != null) m *= v; }
  if (h) return c[k] = 'h'; if (W.state(P)[0] === '평소' && D.PLAN[P.plan]) m *= D.PLAN[P.plan][k] || 1;
  return c[k] = Math.min(3, m);
};
W.shut = (P, k) => { if (!on(P)) return false; const v = W.open(P, k); return v === 0 || v === 'h'; };
W.fit = function (P, k) { const c = cache(P); c.fit = c.fit || {}; if (c.fit[k] != null) return c.fit[k]; let m = 1; for (const [n, o] of D.FIT) if (o[k] && W.cond(P, n)) m *= o[k]; return c.fit[k] = Math.max(0.4, Math.min(2.6, m)); };
// 하기로 한 일에 딸린 결인가
W.mine = (P, k) => (D.MINE[W.doing(P) === '폐관' ? '폐관' : P.plan] || []).includes(k);

// ---------- 지금 열린 길의 규칙 ----------
let LAST = null; // 방금 갈래를 고르려고 문을 두드린 사건(engine/act.js가 LIFE.door를 부른 뒤 DIR.enter를 부른다)
const rule = id => { for (const r of D.SRC) if (r[0].test(id)) return { lane: r[1], kind: r[2], tier: r[3], urgent: !!r[4] }; return null; }, RC = {};
const ruleOf = id => RC[id] !== undefined ? RC[id] : (RC[id] = rule(id));
const tplOf = id => { if (!tplOf.m || tplOf.n !== LIFE.TPL.length) { tplOf.m = {}; for (const t of LIFE.TPL) tplOf.m[t.id] = t; tplOf.n = LIFE.TPL.length; } return tplOf.m[id]; };
W.kindOf = (id, h) => { const e = h && tags(id + '/' + h) || tags(id), t = tplOf(id); return e && e.kind || t && D.TPL_SRC[t.src] || null; };
W.cur = function (P) {
  const S = LIFE.srcOf ? LIFE.srcOf(P) : []; let r = null, id = null, key = null;
  for (const x of S) { if (!r && (r = ruleOf(x))) key = x; if (/^tplb?:/.test(x)) id = x.slice(x.indexOf(':') + 1); }
  if (P._mainScene && r) r = Object.assign({}, r, { lane: '뒤', urgent: true }); // 이 시대의 큰 줄기(queueRule의 q.main과 같은 뜻)
  if (S.some(x => x === 'ACT.run') && LAST && LAST.P === P) id = LAST.id;
  const k = id && W.kindOf(id); if (!r && !k) return null;
  return { key: id ? (LAST && LAST.id === id ? 'act:' : 'tpl:') + id : key, lane: r ? r.lane : W.mine(P, k) ? '벌' : '옴', kind: k || r.kind, tier: r ? r.tier : 2, urgent: !!(r && r.urgent) };
};
W.card = P => { const r = W.cur(P); return r && { key: r.key, lane: r.lane === '벌' ? '벌임' : r.lane === '뒤' ? '뒷일' : '찾아옴', kind: r.kind, tier: r.tier, urgent: r.urgent }; };

// ---------- 자리를 얻는가 ----------
// null이면 이 층이 할 말이 없다(감독의 셈대로). { ok:false } 처지가 닫혔다. { p } 뽑는 확률, { free } 내가 벌인 일이라 뽑지 않는다
W.gate = function (P, tier, what) {
  if (!on(P)) return null; let r = null;
  if (what) { const s = D.SLOT[what], k = s ? s[1] : D.TPL_SRC[what]; if (k) r = { lane: s ? s[0] : '옴', kind: k, tier, w: s && s[2] }; } r = r || W.cur(P); if (!r) return null;
  const B = what && !D.SLOT[what] ? D.MONTH : D.ROOM; if (r.urgent) return { free: true }; const v = W.open(P, r.kind), M = mem(P).miss;
  if (r.lane === '벌' || B === D.MONTH && W.mine(P, r.kind) && v !== 0 && v !== 'h') { // 그달에 하던 일이 스스로 고른 일이면 거기서 나는 사건도 내가 벌인 일이다
    W.stats.mine++; return { free: true }; }
  if (v === 0) { count(W.stats.drop, r.kind); return { ok: false }; }
  if (v === 'h') { count(W.stats.hold, r.kind); M[r.kind] = Math.min(3, (M[r.kind] || 0) + 0.34); return { ok: false }; }
  if (r.lane === '뒤') return { p: Math.min(1, B[tier] * 1.6 * (1 + D.MISS * (M[r.kind] || 0))), kind: r.kind };
  return { p: Math.min(1, B[tier] * (r.w || 1) * v * (D.KIND[r.kind] || 1) * W.fit(P, r.kind) * (W.mine(P, r.kind) ? D.SELF : 1) * (P.age < 15 ? D.KID : 1) * (1 + D.MISS * (M[r.kind] || 0))), kind: r.kind };
};
W.took = (P, k) => { if (k && P.wh && P.wh.miss[k]) delete P.wh.miss[k]; if (k) count(W.stats.open, k); };

// ---------- 활동 반경 ----------
W.reach = function (P, k) {
  const R = D.RANGE, s = LIFE.VIL && LIFE.VIL.scale ? LIFE.VIL.scale(P).k : 4, now = W.state(P);
  if (s <= 2 && !now.includes('산문안')) return 0; if (now.includes('산문안')) return R.산문안; if (s === 3) return 20;
  const m = P.member && !P.flags.ronin ? Math.min(5, P.member.rank || 0) : 0, name = Math.min(6, Math.max(st(P, 'fame'), st(P, 'infamy')));
  return (R[P.plan] != null ? R[P.plan] : R.보통) + (now[0] === '수련' ? 0 : R.자리 * m + (['부탁', '세력', '먼벗', '기연'].includes(k) ? R.이름 * name : 0) + (P.force ? 10 : 0));
};
W.near = (P, at, k) => !at || !place(at) || at === P.place || !LIFE.REACH || LIFE.REACH.dist(P.place, at) <= W.reach(P, k);

// ---------- 달마다 여는 차례 ----------
const arcOf = id => (G.V2 && G.V2.ARCS || []).find(a => a.id === id);
const seatOf = (P, id) => { try { return LIFE.REACH.seat(id, P.year, P); } catch (e) { return null; } };
W.queueRule = function (P, q) {
  const d = D.QUEUE[q.k]; if (!d) return null; const r = { lane: d[0], kind: d[1], keep: d[2], urgent: !!d[3] };
  if (q.k === 'side') { if (q.news) r.urgent = true; else if (q.part) { r.lane = '뒤'; r.kind = '벗'; r.keep = 3; } }
  else if (q.k === 'arc') { const A = G.V2 && G.V2.arcRank ? G.V2.arcRank(q.id) : 0; if (A >= 4 || G.V2 && G.V2.arcCamp && G.V2.arcCamp(q.id)) r.urgent = true; }
  else if (q.k === 'lead') { const e = ((G.LEAD_EV || {})[q.id] || []).find(x => x.id === q.ev) || {}, at = seatOf(P, q.id), far = LIFE.VIL ? LIFE.VIL.far(P) : 20; if (e.dead || q.ord) r.urgent = true; else if (at && !['home', 'front', 'letter'].includes(e.at) && !e.reg && LIFE.REACH.dist(P.place, at) > Math.max(far, 0.5)) r.kind = '먼벗'; }
  else if (q.main) { r.lane = '뒤'; r.urgent = true; } // 이 시대의 큰 줄기. 처지는 낼 때 이미 보았다(v2/engine/world/fall.js okFor)
  else if (q.k === 'hear') { const s = (G.HEAR || []).find(x => x.id === q.id) || {}; if (s.home) { r.lane = '뒤'; r.kind = '집안'; r.keep = 2; } else if (s.march) r.urgent = true; else if (s.order && LIFE.indoors && LIFE.indoors(P) || q.order) r.kind = '소속'; r.at = q.at && q.at.town; }
  else if (q.k === 'boon') { if (q.s !== 'hear') { r.lane = '뒤'; r.keep = 2; } if (q.order) r.kind = '소속'; }
  return r;
};
W.due = function (P, q) {
  if (!on(P)) return true; const r = W.queueRule(P, q); if (!r || r.urgent) return true; const v = W.open(P, r.kind);
  if (v === 0 || v === 'h') return false; if (r.lane === '옴' && r.at && !W.near(P, r.at, r.kind)) return false;
  return r.lane !== '옴' || v >= 1 || W.mine(P, r.kind) || hash([P.seed, P.year, q.k, q.id, q.ev].join('|')) < v;
};
// 묵힌 햇수가 찼는가. 큰 부름과 이미 시작한 이야기는 접지 않는다
W.stale = function (P, q) { const r = W.queueRule(P, q); return !!r && !r.urgent && P.year - q.y > r.keep; };

// ---------- 사건 하나가 이 자리에 맞는가 ----------
// 꼬리표: 결:이름 · 안(내 집단의 담 안) · 밖(저잣거리와 길) · 길(집을 떠나 다니는 몸에게만) · 집(내 집이 있는 고을) · 나섬(내 발로 나가 몸을 써야 하는 일) · 산문(산문을 세운 문파의 사람에게만) · 고을에 있어야 하는 것(data/when.js PLACE) · 그 밖은 engine/situ.js의 조건 이름
const TC = {}, FREE = /^(chain:|follow:|hook:|OUT\.|GO\.|RP\.visitNow|arc:|d:later)/;
function parse(s) { const o = { need: [] }; for (const x of String(s).split(' ')) if (!x) continue; else if (x.startsWith('결:')) o.kind = x.slice(2); else if (['안', '밖', '길', '집', '나섬', '산문'].includes(x)) o[x] = true; else if (D.PLACE[x]) (o.at = o.at || []).push(x); else o.need.push(x); return o; }
function tags(k) { return TC[k] !== undefined ? TC[k] : (TC[k] = EV[k] == null ? null : parse(EV[k])); }
W.tags = tags;
W.hasPlace = function (P, k) { if (!place(P.place)) return true; const c = cache(P); c.pl = c.pl || {}; if (c.pl[k] != null) return c.pl[k]; const [t, ...a] = D.PLACE[k]; return c.pl[k] = t === 'any' ? true : t === 'ter' ? ter(P).some(x => a.includes(x)) || k === '물' && ['부두', '나루터', '고깃배 나루'].some(n => site(P, n)) : t === 'site' ? a.some(n => site(P, n)) : t === 'big' ? !!(LIFE.BIG && LIFE.BIG.has(P.place)) : a.includes(P.place); };
const GATELESS = new Set(['gang', 'info', 'guard', 'escort', 'beggar', 'league', 'assassin', 'shadow', 'bandit']);
W.gated = P => !!P.member && !P.flags.ronin && !GATELESS.has((LIFE.facDef(P.member.fid) || {}).lad);
const roam = P => !!P.road || ROAM.includes(P.plan) || P.career === 'merchant' && P.plan === '생업';
function ok(P, e, free) {
  if (!e) return null; const inn = LIFE.indoors && LIFE.indoors(P);
  if (e.산문 && !W.gated(P)) return '산문'; if (e.안 && !P.member) return '안';
  if (!free) { if (e.밖 && (inn || W.doing(P) === '폐관')) return '밖'; if (e.길 && !roam(P)) return '길'; if (e.나섬 && (P.hurt || 0) >= 2) return '몸'; if (e.집 && P.home && P.place !== P.home && !(LIFE.AB && LIFE.AB.atHome(P))) return '집'; }
  if (e.at) for (const k of e.at) if (!W.hasPlace(P, k)) return k; for (const n of e.need) if (!W.cond(P, n)) return n; return null;
}
const free = P => (LIFE.srcOf ? LIFE.srcOf(P) : []).some(x => FREE.test(x));
W.fits = function (P, id, h, t) { // 맞으면 null, 아니면 걸린 까닭
  if (!on(P)) return null; const e = tags(id), b = h && tags(id + '/' + h), f = free(P); return ok(P, e, f) || ok(P, b, f);
};
const ATC = {}, atTags = at => ATC[at] !== undefined ? ATC[at] : (ATC[at] = D.AT[at] ? parse(D.AT[at]) : null);
const WORK = new Set(['생업', '생업관문']), ALWAYS = new Set(['후속', '큰', '옥중', '세계']);
W.tplOk = function (P, t) {
  if (!on(P) || ALWAYS.has(t.src)) return true; const e = tags(t.id), f = free(P), k = e && e.kind || D.TPL_SRC[t.src];
  if (k && !f) { const v = W.open(P, k); if (v === 0 || v === 'h') return false; }
  if (ok(P, e, f)) return false; if (e && (e.at || e.안 || e.밖)) return true;
  const a = !t.homeLife && atTags(t.at); if (!a) return true; if (WORK.has(t.src)) return !(a.at || []).includes('물') || W.hasPlace(P, '물');
  return !ok(P, a.안 ? Object.assign({}, a, { 안: false }) : a, f); // 자리가 산문 안이라고 적힌 틀은 need.member가 이미 가린다
};
// 이 고을이라서, 나라서 나는 일일수록 앞선다. 어디서나 누구에게나 나는 일은 그 뒤다(표는 data/when.js OWN). 자리와 사람이 맞는지는 fits가 이미 걸렀다
W.own = function (P, id, h, t) {
  if (!on(P)) return 1; const O = D.OWN, l = [tags(id), h && tags(id + '/' + h), !h && t && !t.homeLife && atTags(t.at)]; let w = 1, at = new Set(), need = new Set(), gate = false;
  for (const e of l) if (e) { for (const k of e.at || []) at.add(k); for (const n of e.need) if (n[0] !== '!') need.add(n); if (e.산문 || e.안) gate = true; }
  for (const k of at) w = Math.max(w, O.rare.includes(k) ? O.자리 * O.드문 : O.자리); if (!h && t && t.need && t.need.region) w = Math.max(w, O.자리); if (gate) w *= O.안; return w * Math.min(O.사람끝, 1 + O.사람 * need.size);
};
W.tplW = (P, t) => { if (!on(P)) return 1; const k = W.kindOf(t.id), v = k ? W.open(P, k) : 1; return (typeof v === 'number' && v > 0 ? Math.max(0.2, v) * W.fit(P, k) : 1) * W.own(P, t.id, null, t); };

// 결 하나를 통째로 놓고 뽑을 때의 사건 틀(수련하는 달의 배움). 저마다의 길이 따로 있는 갈래는 뺀다
const OWNWAY = new Set(['생업', '생업관문', '관문', '후속', '큰', '세계', '옥중', '놀이', '표행', '약탈']);
W.pool = (P, k, okT) => LIFE.TPL.filter(t => !OWNWAY.has(t.src) && W.kindOf(t.id) === k && !D.CLOSED.ids.includes(t.id) && okT(P, t));

// ---------- 다른 층에 잇기 ----------
const door0 = LIFE.door; LIFE.door = function (P, id, h) {
  if (!h) LAST = { P, id }; if (door0 && !door0(P, id, h)) return false; if (!on(P)) return true;
  if (W.fits(P, id, h)) { count(W.stats.drop, '자리'); return false; }
  const k = h && W.kindOf(id, h); return !(k && !free(P) && W.shut(P, k)); // 다른 틀에서 옮겨 온 장면도 제 결로 다시 본다
};
if (LIFE.EVX && LIFE.EVX.tplW) { const w0 = LIFE.EVX.tplW; LIFE.EVX.tplW = (P, t) => w0(P, t) * W.tplW(P, t); }
if (LIFE.REACH) { const R = LIFE.REACH, c0 = R.covers, m0 = R.leadMode;
  // 이름이 닿는 거리(R.mine)는 소문과 영향력의 자다. 내가 그 일을 겪으려면 몸이 닿아야 한다
  R.covers = function (P, at) { if (!on(P) || !at) return c0(P, at); if (W.near(P, at, '부탁')) return true; const f = P.member && !P.flags.ronin && LIFE.facDef(P.member.fid); return !!(f && f.at && P.age >= 16 && ((P.member.rank || 0) >= 2 || P.plan === '소속의 일') && W.doing(P) !== '수련' && R.dist(f.at, at) <= Math.min(70, R.fac(f, P))); };
  R.leadMode = function (P, id, e, n, kase) { const w = m0(P, id, e, n, kase); if (!w || !on(P)) return w; if (w === 'near') return w; const v = W.open(P, '먼벗'); if (v === 0 || v === 'h') return null; if (w === 'road' && !W.near(P, seatOf(P, id), '먼벗')) return null; return w; };
}
W.mark = function (P, q) { if (!on(P) || !q || q.occ || !(q.ask || q.talk)) return; const c = W.card(P); if (c) { try { q.occ = Object.assign(c, { step: !!q.step }); } catch (e) { /* 얼린 물음 */ } } }; // 물음이 화면에 가기 전에 붙인다(engine/events/depth.js LIFE.run)
})(typeof window !== 'undefined' ? window : globalThis);
