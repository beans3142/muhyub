// 작은 문파의 한살이(2026-12-29). 자료 v2/data/houses.js, 장면 v2/data/house_sits.js, 규칙 docs/rules/sect.md, 설계 docs/design/world/minds-and-sects.md 2·3절, 검사 tools/checks/check_house.cjs
//  X.hs { l: [집], log: [{y,k,h,who,why}], n } · 집 { id, n, town, way, by:{n,sex,born,realm}, from, fromN, why, men, top:[{n,y0,realm,why}], y0, st, hurt, feud, end, endWhy, was }
//  확률로 갈라지지 않는다. 후계 다툼에서 진 사람(세계 층 worldgen)이 제 사람을 데리고 나가고, 산을 내려온 제자가 고향에 연다(K5·K6). 난수는 세계 씨앗의 해시라 다른 층의 난수를 밀지 않는다
//  내 세력은 여기 들지 않고 P.force 그대로 두되 같은 자(가르칠 사람 수)로 잰다: HS.mine
(function (G) {
'use strict';
const LIFE = G.LIFE, D = G.HOUSE, A = LIFE && LIFE.LAND, H = LIFE && LIFE.HEAR, LV = LIFE && LIFE.LEV; if (!D || !A || !H) return;
const HS = LIFE.SECTS = {}, I = () => LIFE._in, place = id => G.PLACES2[id], dist = (a, b) => LIFE.REACH.dist(a, b), Z = ['홀로', '사범', '당', '이름'];
const st = X => X.hs = X.hs || { l: [], log: [], n: 0, y: 0 }, rnd = (X, ...k) => A.hash(`${X.seed}|집|${k.join('|')}`), pick = (l, r) => l[Math.floor(r * l.length)];
HS.st = st; HS.live = X => st(X).l.filter(h => !h.end);
let CITY = null; const cities = () => CITY || (CITY = Object.keys(A.map().at).filter(id => A.map().at[id].vil.length && ['성', '진', '도성', '도시'].includes(place(id).t)));
const person = (X, key, age, realm, sex) => { let k = 0; const R = () => A.hash(`${X.seed}|사람|${key}|${k++}`); const S = st(X), used = S.names = S.names || {}, n = G.NAMER.person(R, { sex: sex || 'm', bad: n => !!used[n] }); used[n] = 1; return { n, sex: sex || 'm', born: X.year - age, realm }; };
const note = (X, k, h, o) => { st(X).log.push(Object.assign({ y: X.year, k, h: h.id, by: h.by.n }, o)); };
const age = (X, p) => X.year - p.born, named = (X, way, key) => { const S = st(X), used = new Set(S.l.map(h => h.n)); for (let i = 0; i < 24; i++) { const n = pick(D.NAME[way], rnd(X, key, '이름', i)) + pick(D.TAIL[way], rnd(X, key, '꼬리', i)); if (/무무/.test(n)) continue; if (!used.has(n)) return n; } return null; };
const family = (X, way, by) => { const used = new Set(st(X).l.map(h => h.n)), n = by.n[0] + '가' + pick(D.TAIL[way], 0); return used.has(n) ? null : n; }; // 지을 이름이 다하면 세운 사람의 성을 딴다
HS.found = function (X, way, town, o) {
  const S = st(X), key = `${way}${S.n + 1}`, W = D.WAY[way], by = o.by || person(X, key, 32 + Math.floor(rnd(X, key, '나이') * 16), way === '맨손' ? 2 + (rnd(X, key, '경지') < 0.3 ? 1 : 0) : 3, rnd(X, key, '성') < 0.18 ? 'f' : 'm');
  const n = o.n || (rnd(X, key, '성을 딴다') < 0.25 ? family(X, way, by) : null) || named(X, way, key) || family(X, way, by); if (!n) return null;
  const h = { id: 'h' + (++S.n), n, way, town, by, from: o.from || null, fromN: o.fromN || '', why: o.why || pick(D.WHY[way], rnd(X, key, '까닭')), men: o.men || W.men, top: [], y0: X.year, st: 0, tie: way === '속가' ? 1 : 0, feud: way === '분가' ? X.year + 8 : 0 };
  for (let i = 0; i < (way === '분가' ? 2 : 1); i++) h.top.push(Object.assign(person(X, key + '제자' + i, 17 + Math.floor(rnd(X, key, '제자', i) * 8), way === '분가' ? 2 : 1), { y0: X.year, why: way === '분가' ? '함께 나왔다' : way === '무릎' ? '가장 먼저 무릎을 꿇었다' : '처음으로 배우러 왔다' }));
  S.l.push(h); note(X, '섬', h, { why: h.why }); return h;
};
const close = (X, h, why, who) => { h.end = X.year; h.endWhy = why; h.endWho = who || ''; note(X, '닫', h, { end: why, who }); };
const stage = h => { const t = h.top.filter(p => p.realm >= 2).length; return h.men >= 52 && t >= 3 && h.by.realm >= 4 ? 3 : h.men >= 26 && t >= 2 ? 2 : t >= 1 && h.men >= 9 ? 1 : 0; };
// 처음 세계에 서 있는 집들. 세 길에서 고루
function seed(ctx) {
  const X = ctx.v2, S = st(X), c = cities(), y = X.year; if (S.y) return; S.y = y; const l = ['맨손', '맨손', '맨손', '맨손', '속가', '속가', '속가', '무릎', '무릎', '무릎'];
  l.forEach((w, i) => { const t = pick(c, rnd(X, '처음', i)); if (S.l.some(h => h.town === t)) return; const f = w === '속가' ? bigOf(ctx, t) : null; if (w === '속가' && !f) return; const h = HS.found(X, w, t, f ? { from: f.id, fromN: f.n } : {}); if (!h) return; const a = 4 + Math.floor(rnd(X, '햇수', i) * 14); h.y0 -= a; h.men = Math.round(h.men * (1 + a * 0.12)); for (const p of h.top) { p.y0 = h.y0; p.born -= 4; p.realm = 2; } h.st = stage(h); }); S.log.length = 0;
}
const bigOf = (ctx, town) => ctx.list.concat(G.FACTIONS.map(f => ctx.F[f.id]).filter(Boolean)).filter((f, i, l) => l.indexOf(f) === i && f.alive !== false && f.t === '정' && ['sect'].includes((LIFE.facDef(f.id) || {}).lad) && (f.prestige || 0) >= 2 && f.home && place(f.home)).sort((a, b) => dist(a.home, town) - dist(b.home, town)).find(f => dist(f.home, town) <= 90 && f.home !== town);
// ---------- 한 해 ----------
HS.step = function (ctx) {
  const X = ctx.v2; if (!X || !A.map) return; const S = st(X), y = X.year; seed(ctx); if (S.y === y) return; S.y = y;
  const live = HS.live(X), free = () => cities().filter(t => HS.live(X).filter(h => h.town === t).length < 2), room = live.length < 26;
  // 갈라져 나온다: 올해 결판난 후계 다툼에서 밀려 떠난 사람
  if (ctx.wg) for (const a of ctx.wg.arcs) if (a.done === y && a.k === '후계' && a.how === '결판') { const l = [a.pa, a.pb].map(i => ctx.wg.people[i]).find(p => p && p.gone === y && !p.dead), f = ctx.F[a.a]; if (!l || !f || !f.home || (l.realm || 0) < 2) continue; const t = free().filter(t => t !== f.home).sort((p, q) => dist(p, f.home) - dist(q, f.home))[Math.floor(rnd(X, y, '갈', a.id || l.id) * 4)]; if (t) HS.found(X, '분가', t, { by: { n: l.n, sex: l.sex || 'm', born: l.born, realm: l.realm }, from: f.id, fromN: f.n, men: 5 + Math.floor(rnd(X, y, '데려온', l.id) * 7), why: D.WHY.분가[a.seat ? 0 : 1] }); }
  // 옛 흐름(engine/world.js)이 가른 군소 문파에도 누가 왜 나갔는지를 붙인다
  for (const v of ctx.ev) if (v.y === y && v.k === '분열' && !v.by && v.t) { const p = person(X, `${y}${v.f}분열`, 38, 3); v.by = p.n; v.t = `${v.t} 뒤를 잇지 못한 ${LIFE._in.J(p.n, '이가')} 제 사람들을 데리고 나간 것이다.`; }
  if (room) for (const [w, p] of [['속가', 0.4], ['맨손', 0.45], ['무릎', 0.3]]) if (rnd(X, y, w) < p) { const t = pick(free(), rnd(X, y, w, '곳')), f = w === '속가' ? bigOf(ctx, t) : null; if (w !== '속가' || f) HS.found(X, w, t, f ? { from: f.id, fromN: f.n } : {}); }
  for (const h of live) if (!h.end) year(ctx, h);
  // 무너진 뒤에도 사람은 남는다(K8): 전쟁에 닫은 집은 고을이 돌아온 뒤 남은 제자가 다시 건다
  for (const h of S.l) if (h.end && !h.again && ['전쟁', '피함'].includes(h.endWhy) && y - h.end >= 2 && !lost(X, h.town) && h.top.length && rnd(X, y, h.id, '다시') < 0.4) { const p = h.top[0], by = h.endWhy === '피함' ? h.by : p; h.again = y; const nh = HS.found(X, '물려', h.town, { n: h.n, by, from: h.from, fromN: h.fromN, men: 4, why: h.endWhy === '피함' ? '떠날 때 떼어 간 현판을 도로 가져왔다.' : `${LIFE._in.J(h.by.n, '이가')} 죽던 밤에 뒷문으로 나간 제자다.` }); if (nh) { nh.was = h.id; S.log.pop(); note(X, '다시', nh, { who: by.n, why: nh.why }); } }
};
const front = (X, t) => (X.fr && X.fr.t[t]) || null, lost = (X, t) => { const e = front(X, t); return !!(e && ['넘어감', '눌러앉음'].includes(e.st)); };
const teach = h => 1 + h.top.filter(p => p.realm >= 2).length;
function year(ctx, h) {
  const X = ctx.v2, y = X.year, W = D.WAY[h.way], r = (...k) => rnd(X, y, h.id, ...k), a = age(X, h.by), e = front(X, h.town);
  // 전쟁: 노리는 쪽은 작은 문파부터 친다. 버티면 무너지고, 매인 데가 적으면 떠나고, 힘을 따르는 무리는 붙는다
  if (e && e.st === '넘어감' && h.war !== e.since) { h.war = e.since; if (h.way === '무릎') { h.bent = e.by; } else if (e.way === '문엶' ? r('남') < 0.35 : r('남') < 0.6) { h.by.dead = y; close(X, h, '전쟁'); return; } else { close(X, h, '피함'); return; } }
  if (h.bent && !lost(X, h.town)) h.bent = null;
  // 사람이 자란다
  if (a < 55 && h.by.realm < 5 && r('벽') < 0.035) h.by.realm++;
  for (const p of h.top) { if (p.realm < Math.min(4, h.by.realm - 0) && r(p.n, '벽') < 0.07 * (age(X, p) < 40 ? 1 : 0.3)) p.realm++; }
  if (h.top.length < 5 && h.men > h.top.length * 9 + 8 && r('새제자') < 0.5) h.top.push(Object.assign(person(X, y + h.id, 16 + Math.floor(r('새나이') * 8), 1), { y0: y, why: h.st >= 2 ? '이름을 듣고 멀리서 왔다' : '옆집 아이가 다니는 것을 보고 왔다' }));
  // 세운 사람의 힘과 이름이 끌고(K1) 가르칠 사람 수가 막는다(K3)
  if (h.hurt && y > h.hurt) h.hurt = 0;
  const room = teach(h) * (h.way === '무릎' ? 20 : 13) + (h.by.realm - 2) * 6, g = W.grow * 0.6 * (0.5 + h.by.realm * 0.22) * (h.hurt ? -1 : 1) * (1 - h.men / Math.max(6, room)); h.men = Math.max(2, Math.round(h.men * (1 + g) + (r('듦') < 0.5 && h.men < room ? 1 : 0))); if (h.hurt) h.men = Math.max(2, Math.round(h.men * (1 - W.tied * 0.4)));
  const s0 = h.st, s1 = stage(h); if (s1 !== s0) { h.st = s1; if (s1 > (h.best || 0)) { h.best = s1; const t = h.top.filter(p => p.realm >= 2)[0]; note(X, Z[s1], h, { who: t ? t.n : '' }); } }
  // 옆집과 부딪친다: 같은 고을의 두 집. 무릎을 꿇리는 쪽은 삼키고 나머지는 사람이 빠진다(K4)
  const nb = HS.live(X).find(o => o !== h && o.town === h.town && o.id > h.id); if (nb && r('옆집') < 0.22) { const [w, l] = h.by.realm + r('승') * 2 >= nb.by.realm + r('패') * 2 ? [h, nb] : [nb, h]; l.hurt = y; if (w.way === '무릎' && l.men < w.men * 1.2) { w.men += Math.round(l.men * 0.6); if (l.top[0]) w.top.push(Object.assign({}, l.top[0], { y0: y, why: '꺾인 뒤 무릎을 꿇었다' })); close(X, l, '삼킴', w.n); note(X, '삼', w, { who: l.n, why: `${l.by.n}의 자리는 그대로 두고 상납을 받기로 했다.` }); if (l === h) return; } else note(X, '싸', w, { who: l.n, why: l.way === '분가' || w.way === '분가' ? '같은 무공을 쓰는 사람을 두고 누가 진짜인지 다투었다.' : '제자 하나가 이쪽에서 저쪽으로 옮긴 일이 시작이었다.', lose: l.id }); }
  // 힘으로 모은 무리는 우두머리가 약해지면 먼저 무릎 꿇은 사람이 먼저 칼을 든다(K2)
  if (h.way === '무릎' && h.top.length && (h.hurt || a >= 55) && r('뒤집') < 0.14) { const p = h.top[0], old = h.by; note(X, '뒤집', h, { who: p.n, why: `${LIFE._in.J(old.n, '이가')} ${h.hurt ? '크게 진 뒤로 상납이 끊겼다' : '늙은 뒤로 몫을 두고 말이 많았다'}. ${p.why === '가장 먼저 무릎을 꿇었다' ? '가장 먼저 무릎을 꿇었던 사람이다.' : '꺾인 뒤에 들어온 사람이다.'}` }); if (p.realm >= 2 && h.men >= 14) { h.by = { n: p.n, sex: p.sex, born: p.born, realm: Math.max(2, p.realm) }; h.top.shift(); h.men = Math.round(h.men * 0.6); h.hurt = 0; } else { close(X, h, '뒤집힘', p.n); return; } }
  // 세운 사람이 없으면(카드의 여섯째 칸)
  if (r('수명') < (a < 50 ? 0.006 : a < 65 ? 0.03 : 0.09)) { const p = h.top.filter(p => p.realm >= 2 && y - p.y0 >= 3).sort((p, q) => q.realm - p.realm || p.y0 - q.y0)[0]; h.by.dead = y; if (p && (h.st >= 1 || r('잇') < 0.4)) { const old = h.by.n; h.by = { n: p.n, sex: p.sex, born: p.born, realm: p.realm }; h.top.splice(h.top.indexOf(p), 1); h.gen = (h.gen || 1) + 1; h.men = Math.max(3, Math.round(h.men * (1 - W.tied * 0.5))); note(X, '잇', h, { by: old, who: p.n, why: h.top.some(q => q.realm >= p.realm) ? '함께 배운 사람 하나는 그 뒤로 보이지 않는다.' : '다른 말을 하는 사람은 없었다고 한다.' }); } else close(X, h, a >= 60 ? '늙음' : '이을이'); }
}
// 소문 한 줄
HS.word = function (X, r) {
  const h = st(X).l.find(x => x.id === r.h); if (!h) return ''; const V = { n: h.n, by: r.by || h.by.n, town: place(h.town).n, from: h.fromN || '본산', who: r.who || '', why: '' };
  V.why = r.k === '닫' ? LV.fill({ P: {}, vars: V }, D.END[r.end]) : r.k === '섬' ? h.why : r.why || ''; const t = r.k === '섬' ? D.WORD.섬[h.way] : r.k === '사범' && h.way === '무릎' ? D.WORD.맡 : D.WORD[r.k]; return t ? LV.fill({ P: {}, vars: V }, t) : '';
};
// ---------- 내 세력 ---------- 가르칠 사람과 크기로 단계를 잰다. 길은 세운 까닭을 따른다
HS.teachers = P => { const ids = new Set((P.force && P.force.posts || []).map(x => x.id)); for (const b of P.bonds || []) if (b.alive !== false && !b.gone && !b.captive && (b.rels || []).some(r => ['제자', '수하', '자식'].includes(r)) && (b.realm || 0) >= 3) ids.add(b.id); return ids.size; };
HS.mine = function (P) { const f = P.force; if (!f) return null; const t = HS.teachers(P), way = f.heirOf ? '물려' : ['산채', '방회', '살막'].includes(f.kind) ? '무릎' : P.flags.leftSect || (P.v2 && P.v2.house && P.v2.house.from) ? '분가' : '맨손'; return { way, t, st: f.men >= 100 && t >= 3 && LIFE.stageOf(Math.max(P.fame || 0, P.infamy || 0)) >= 3 ? '이름' : f.men >= 40 && t >= 2 || t >= 4 ? '당' : t >= 1 && f.men >= 10 ? '사범' : '홀로' }; };
// 가르칠 사람보다 많이 들지 못하고(K3) 내가 크게 다치면 사람이 덜 온다(K1). engine/organizations/forcerun.js의 pull이 곱한다
HS.pull = function (P) { const f = P.force; if (!f || f.kind === '상단') return 1; const k = f.men > (1 + HS.teachers(P)) * 30 ? 0.55 : 1; return k * (P.hurt >= 2 ? 0.5 : 1); };
// ---------- 장면 ----------
const S0 = () => G.HOUSE_SITS || [];
HS.scenes = function (P) {
  const X = P.world && P.world.v2; if (!X || !A.map().at[P.place]) return []; const out = [], inn = LIFE.indoors(P), m = HS.mine(P), open = s => H.open(P, s) || !!(s.inn && inn && H.open(P, Object.assign({}, s, { order: true })));
  for (const s of S0()) { const F = s.house; if (inn && !s.inn || !open(s)) continue;
    if (F.mine) { if (!m || P.force.home !== P.place || F.st && !F.st.includes(m.st) || F.way && !F.way.includes(m.way) || F.kind && !F.kind.includes(P.force.kind)) continue; const n = F.pupil ? HS.pupil(P, F.pupil) : null; if (F.pupil && !n || F.if && !F.if(P, m)) continue; out.push({ s, at: P.place, n, w: 2.5 }); continue; }
    for (const h of st(X).l) { const d = dist(h.town, P.place); if (d > (F.far || 14) || (F.dead ? !h.end || X.year - h.end > 2 || !F.dead.includes(h.endWhy) : !!h.end)) continue; if (F.way && !F.way.includes(h.way) || F.st && !F.st.includes(Z[h.st]) || F.kin && !(P.member && P.member.fid === h.from) || F.other && P.member && P.member.fid === h.from || F.age && X.year - h.y0 > F.age || F.if && !F.if(P, h, X)) continue; if (!A.map().at[h.town] || !A.map().at[h.town].vil.length) continue; out.push({ s, at: h.town, h, w: d < 1 ? 1.6 : 0.8 }); } }
  return out;
};
// 이야기의 임자가 될 내 제자. 가 = 가장 먼저 든, 센 = 가장 센, 밀림 = 후계에서 밀린
HS.pupil = function (P, k) { const l = (P.bonds || []).filter(b => b.alive !== false && !b.gone && !b.captive && !b.v2id && (b.rels || []).some(r => ['제자', '수하'].includes(r)) && (b.age || 0) >= 18 && (b.realm || 0) >= 2); return k === '밀림' ? l.find(b => b.passed) || null : k === '센' ? l.sort((a, b) => (b.realm || 0) - (a.realm || 0))[0] || null : l.filter(b => !(P.force && P.force.heir != null && P.force.heir === b.id)).sort((a, b) => (b.age || 0) - (a.age || 0))[0] || null; };
HS.done = function (P, s, out, L) {
  const f = (s.fix || {})[out], X = P.world && P.world.v2; if (!f || !X) return; const h = L.house && st(X).l.find(x => x.id === L.house), F = P.force; (st(X).mine = st(X).mine || []).push({ y: P.year, id: s.id, h: L.house || null, out });
  if (h) { if (f.men) h.men = Math.max(2, Math.round(h.men * (1 + f.men))); if (f.hurt) h.hurt = P.year; if (f.feud != null) h.feud = f.feud; if (f.close && !h.end) close(X, h, f.close, ''); if (f.realm) h.by.realm = Math.min(5, h.by.realm + f.realm); if (f.again && h.end && h.top[0]) { h.again = P.year; const nh = HS.found(X, '물려', h.town, { n: h.n, by: h.top[0], from: h.from, fromN: h.fromN, men: 4, why: '남은 제자가 이었다.' }); if (nh) nh.was = h.id; } if (f.knows) h.me = f.knows; }
  if (F && s.house.mine) { if (f.men) { const n = Math.round(Math.max(2, F.men * Math.abs(f.men))); if (f.men > 0) F.men += n; else F.men = Math.max(3, F.men - n); if (LIFE.FR) LIFE.FR.note(P, null, f.men > 0 ? { 찾아옴: n } : {}, f.men < 0 ? { 떠남: n } : {}); } if (f.mood) F.mood = Math.max(0, Math.min(100, (F.mood == null ? 60 : F.mood) + f.mood)); if (f.gold) F.treasury = (F.treasury || 0) + f.gold; }
  const n = L.nid != null && (P.bonds || []).find(b => b.id === L.nid); if (n && f.child) { const t = cities().filter(t => t !== P.place).sort((a, b) => dist(a, P.place) - dist(b, P.place))[Math.floor(rnd(X, P.year, n.name) * 3)]; const nh = HS.found(X, f.child, t, { by: { n: n.name, sex: n.sex || 'm', born: P.year - (n.age || 30), realm: Math.min(5, n.realm || 2) }, fromN: F ? F.name : '내 문하', from: 'me', men: f.child === '분가' ? 6 : 4, why: f.child === '분가' ? '자리에서 밀려난 뒤 남아 있을 수가 없어서' : '스승의 허락을 받고 고향으로 돌아와서' }); if (nh) { n.house = nh.id; n.title = `${nh.n}의 주인`; n.home = t; if (F && F.posts) F.posts = F.posts.filter(x => x.id !== n.id); if (F && F.heir === n.id) F.heir = null; st(X).log.pop(); } }
};
HS.year = function (P) {
  const X = P.world && P.world.v2; if (!X || !P.alive || !P.v2 || P.age < 8) return; const S = st(X), T = P.v2.hs = P.v2.hs || { last: -9, said: 0 }, big = { 닫: 2, 뒤집: 2, 삼: 2, 잇: 1.4, 섬: 1.2 };
  // 소문: 사는 고을과 이웃의 일만 한 해에 하나
  const l = S.log.filter(r => r.y === P.year).map(r => ({ r, h: S.l.find(h => h.id === r.h) })).filter(x => x.h && dist(x.h.town, P.place) <= (x.h.st >= 3 || x.h.from && P.member && P.member.fid === x.h.from ? 80 : 22)).sort((a, b) => (big[b.r.k] || 1) - (big[a.r.k] || 1)); if (l.length && !P.closed && !P.jail) { const t = HS.word(X, l[0].r); if (t) { const mo = 2 + Math.floor(rnd(X, P.year, '소문달') * 10); if (mo <= (P.month || 1)) I().say(P, t, 'world', P.month || 1); else (P.v2.newsQ = P.v2.newsQ || []).push({ y: P.year, mo, t }); } }
  if (P.age < 15 || P.captivity || P.jail || P.closed || P.year - T.last < 2 || P.v2.queue.some(q => ['hear', 'side'].includes(q.k)) || LIFE.DIR && LIFE.DIR.tale(P)) return;
  const c = HS.scenes(P); if (!c.length || rnd(X, P.year, P.seed, '올까') > (c.some(x => x.s.house.mine) ? 0.75 : 0.4)) return; let r = rnd(X, P.year, P.seed, '무엇') * c.reduce((a, x) => a + x.w, 0), hit = c[0]; for (const x of c) if ((r -= x.w) < 0) { hit = x; break; }
  T.last = P.year; const h = hit.h, V = A.map().at[hit.at].vil, by = h && (s => s === '제자' ? h.top[0] : h.by)(hit.s.house.man);
  P.v2.queue.push({ k: 'hear', id: hit.s.id, at: { town: hit.at, vil: V[Math.floor(rnd(X, P.year, '마을') * V.length)], truth: null }, vars: HS.vars(P, hit), house: h ? h.id : null, nid: hit.n ? hit.n.id : null, as: by ? { n: by.n, age: X.year - by.born, sex: by.sex, realm: Math.round(by.realm) } : null, y: P.year, mo: Math.min(12, Math.max((P.month || 1) + 1, 2 + Math.floor(rnd(X, P.year, '달') * 9))) });
};
HS.vars = (P, x) => { const h = x.h; return { house: h ? h.n : P.force ? P.force.name : '무관', from: h && h.fromN || '본산', boss: h ? h.by.n : P.name, first: h && h.top[0] ? h.top[0].n : '맏제자' }; };
})(typeof window !== 'undefined' ? window : globalThis);
