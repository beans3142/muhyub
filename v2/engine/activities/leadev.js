// 주연 사건(2026-12-24 사용자: 주요 인물마다 나이·호감도별 사건이 스무 개쯤 있어야 한다).
// v2/data/leads.js에 적힌 첫 만남·가까워짐·고비·원수 길을 실제 장면으로 돌린다. 장면 자료는 v2/data/leadev/*.js(G.LEAD_EV['인물 id'] = [장면]), 칸 설명은 docs/design/story/lead-events.md.
// 장면이 오는 자리 넷: 해마다(한 해 많아야 셋, 한 사람은 한 번) · 찾아가기(engine/relationships/rapport.js visitNow) · 용봉지회 앞뒤(yb) · 그 사람이 죽은 해(dead)
// 불러오는 순서: v2/engine/v2.js, v2/engine/activities/arcs.js, v2/data/leadev/*.js 다음.
(function (G) {
'use strict';
const LIFE = G.LIFE, V2 = G.V2, I = () => LIFE._in;
if (!LIFE || !V2) return;
G.LEAD_EV = G.LEAD_EV || {};
const LV = LIFE.LEV = {}, EV = Object.assign({}, G.LEAD_MINI, G.LEAD_EV); // LEAD_MINI: 온 대본이 없는 사람의 짧은 이야기(v2/data/leadmini.js)
const PERSON = {}; for (const p of (G.V2_PEOPLE || []).concat(G.V2_PEERS || [])) if (!PERSON[p.id]) PERSON[p.id] = p;
const isPeer = id => (G.V2_PEERS || []).some(p => p.id === id);
const LOVE_R = ['마음에 둔 사람', '정인', '혼약', '배우자'], KIN_R = ['아버지', '어머니', '형제자매', '자식', '손주', '스승', '제자'];
const has = (n, l) => !!n && [].concat(l).some(r => (n.rels || []).includes(r));
const hasJong = w => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
const JOSA = { 이가: ['이', '가'], 을를: ['을', '를'], 은는: ['은', '는'], 과와: ['과', '와'], 으로: ['으로', '로'], 아야: ['아', '야'], 이: ['이', ''], 이다: ['이다', '다'], 이라는: ['이라는', '라는'], 이라고: ['이라고', '라고'], 이라: ['이라', '라'], 이야: ['이야', '야'], 이에요: ['이에요', '예요'], 이었다: ['이었다', '였다'], 이오: ['이오', '요'], 이랑: ['이랑', '랑'], 의: ['의', '의'], 에게: ['에게', '에게'] };
const J = (w, p) => { const m = JOSA[p]; if (!m) return w; if (p === '으로' && (String(w).charCodeAt(String(w).length - 1) - 0xAC00) % 28 === 8) return w + '로'; return w + (hasJong(w) ? m[0] : m[1]); };
const st = P => P.v2.lv = P.v2.lv || { done: {}, met: {}, flag: {}, yr: {}, log: [] };
const bondOf = (P, id) => (P.bonds || []).find(b => b.v2id === id) || null;
const deadY = (P, id) => { const q = P.world && P.world.v2 && P.world.v2.people && P.world.v2.people[id]; return q && q.diedY != null ? q.diedY : null; };
// 내 편으로 넘어온 사람: 그 뒤로는 옛 문파의 자리(맹주 추대 같은 세계 사건)에 서지 않는다(v2.js alive가 turned를 본다)
const turnedOf = (P, id) => { const q = P.world && P.world.v2 && P.world.v2.people && P.world.v2.people[id]; return q && q.turned || null; };
const fidOf = (P, id) => { const t = turnedOf(P, id); return t ? t.fid : PERSON[id].fid; };
const sameOf = (P, id) => { const t = turnedOf(P, id), n = bondOf(P, id); if (t && t.force) return !!P.force && !!n && n.org === P.force.name; const f = fidOf(P, id); return !!(P.member && f && P.member.fid === f); };
// 대본에서 말하는 다른 사람이 이미 죽었으면 그 장면은 열지 않는다(「신발 벗어요」에서 다섯 해 전에 죽은 울가르가 말했다)
const SPK = new WeakMap(), speakers = e => { let l = SPK.get(e); if (!l) { const t = [e.play].concat((e.cases || []).map(k => k.play)).filter(x => typeof x === 'string').join('\n'); SPK.set(e, l = [...new Set([...t.matchAll(/^(?:\[[^\]\n]*\] ?)*([가-힣]{2,4})(?:, [^:\n]{1,30}|\([^)\n]*\))?: /gm)].map(m => m[1]))]); } return l; };
const gone = (P, e) => { const D = (P.bonds || []).filter(b => b.alive === false && b.v2id); if (!D.length || e.dead) return false; const l = speakers(e); return D.some(b => l.includes(b.name)); };
const alive = (P, id) => { const p = PERSON[id], n = bondOf(P, id), d = deadY(P, id); return !V2.isPlayer(P, id) && !!p && p.born <= P.year && !(d != null && d <= P.year) && !(n && (n.alive === false || n.missing || n.captive)); };
// 그 사람의 경지. 아직 만나지 않았으면 그해 그 나이의 경지로 본다(첫 만남의 강함·약함도 갈리게)
const realmOf = (P, id, n) => { if (n) return n.realm || 0; const p = PERSON[id]; return !p ? 0 : (isPeer(id) ? V2.peerRealm(p, P.year) : V2.realmAt(p, P.year)) || 0; };
const inR = (v, r) => !r || (v >= (r[0] == null ? -1e9 : r[0]) && v <= (r[1] == null ? 1e9 : r[1]));
const regionOf = P => (G.PLACES2[P.place] || {}).r;
const fired = (P, id) => { const X = P.world && P.world.v2; return !!(X && X.firedSet && X.firedSet[id] != null); };
const atWar = P => !!(P.chain && P.chain.id === 'war');
const single = (P, n) => !(P.spouse && P.spouse.alive !== false && P.spouse !== n) && !(P.bonds || []).some(b => b !== n && b.alive !== false && has(b, ['정인', '혼약']));

// ---------- 처지 ----------
function ctx(P, id, n) {
  const p = PERSON[id] || { born: n && n.age ? P.year - n.age : 1490 }, i = I(), f = P.member && i.facDef(P.member.fid), s = st(P), la = P.year - p.born;
  const same = PERSON[id] ? sameOf(P, id) : !!(n && P.member && n.fid === P.member.fid);
  const myGen = (P.member && P.member.gen) || 3, itsGen = (G.LEAD_GEN || {})[id];
  const c = { P, id, n, J, i, X: P.world && P.world.v2, alive: id2 => alive(P, id2), year: P.year, age: P.age, la, older: P.age >= la, fem: P.sex === 'f', same, bond: n ? n.bond || 0 : 0,
    side: V2.mySide ? V2.mySide(P) : null, fac: f ? f.n : '', head: !!(P.force || (i.isHead && i.isHead(P))), force: P.force ? P.force.name : '',
    gap: (P.realm || 0) - realmOf(P, id, n), realm: P.realm || 0, rank: P.member ? P.member.rank || 0 : 0,
    // 그 사람의 사문에서 쫓겨났거나 제 발로 나온 몸
    turned: !!(id && turnedOf(P, id)), lad: f ? f.lad : null, dGen: same && itsGen != null && f && f.lad === 'sect' ? itsGen - myGen : 0, reg: regionOf(P), fid: P.member ? P.member.fid : null,
    ex: !!(p.fid && !same && (P.flags.expelled === p.fid || P.flags.leftSect === p.fid || (P.flags.shut || []).includes(p.fid))),
    lover: has(n, ['정인', '혼약']), spouse: has(n, '배우자'), crush: has(n, '마음에 둔 사람'), foe: has(n, '원수'), sworn: has(n, '의형제'), rival: has(n, '맞수'), disciple: has(n, '제자'), master: has(n, '스승'),
    war: atWar(P), hurt: P.hurt || 0, won: !!(n && n.ybLog && n.ybLog.some(x => x.win)), lost: !!(n && n.ybLog && n.ybLog.some(x => !x.win)),
    flag: k => (s.flag[id] || {})[k] != null, since: k => { const y = (s.flag[id] || {})[k]; return y == null ? null : P.year - y; },
    fired: k => fired(P, k), aliveP: k => PERSON[k] ? alive(P, k) : false, has: (...l) => (P.traits || []).some(t => l.includes(t.n)) };
  return c;
}
LV.ctx = ctx;

// ---------- 조건 ----------
// how: 'year' 해마다 · 'visit' 찾아감 · 'yb' 용봉지회 · 'dead' 그 사람이 죽은 해 · 'wedding' 나와 혼례를 올린 날
function ok(P, id, e, how, n) {
  const s = st(P), p = PERSON[id], la = P.year - p.born;
  if (s.done[id + ':' + e.id] != null) return false;
  if (!!e.yb !== (how === 'yb') || !!e.dead !== (how === 'dead') || !!e.wedding !== (how === 'wedding')) return false;
  if (!!e.ord !== (how === 'ord')) return false; // 인물이 겪는 일의 장면은 v2/engine/world/ordeal.js만 놓는다
  if (e.first ? (how === 'visit' || s.met[id] != null || (n && (n.bond || 0) >= 25)) : !n && !e.any) return false;
  if (!e.dead && !alive(P, id)) return false;
  if (gone(P, e)) return false;
  const X = P.world && P.world.v2, FL = LIFE.FALL; if (FL && X && !FL.sceneOk(X, e)) return false;
  const late = FL && e.fy && FL.on(X) ? e.fy[0] - e.y[0] : LIFE.FRONT && e.after && X ? LIFE.FRONT.late(X, e) : 0; // fy: 천산이 무너진 세상에서의 해(v2/data/fall.js). // 앞 사건이 밀렸으면 장면의 때도 함께 밀린다
  if (!inR(P.age - late, e.age) || !inR(la - late, e.la) || !(FL && e.fy && FL.on(X) ? inR(P.year, e.fy) : inR(P.year - late, e.y))) return false;
  if (!e.first && n && !inR(n.bond || 0, e.bond || (e.foe ? [-100, 0] : e.dead ? [25, 100] : [-15, 100]))) return false;
  if (e.sex && P.sex !== e.sex) return false;
  if (P.jail || P.captivity || (P.closed && (how === 'year' || how === 'ord'))) return false;
  // 자리: home 그 사람의 문파 안(내가 거기 사람일 때) · away 다른 문파이거나 떨어져 있을 때 · front 전선 · road 어디서나 · letter 서신
  const same = sameOf(P, id), at = e.at || 'road', war = atWar(P);
  if (at === 'home' && (!same || war || ((I().facDef(p.fid) || {}).at && P.place !== (I().facDef(p.fid) || {}).at))) return false;
  if (at === 'away' && same) return false;
  if (at === 'front' ? !war : war && !e.war) return false;
  if (how === 'visit' && ['front', 'letter'].includes(at)) return false;
  if (e.start && !e.start.includes(P.v2.start)) return false;
  if (e.side && !e.side.includes(V2.mySide ? V2.mySide(P) : null)) return false;
  if (e.notSide && e.notSide.includes(V2.mySide ? V2.mySide(P) : null)) return false;
  if (e.fid && !(P.member && e.fid.includes(P.member.fid))) return false;
  if (e.reg && !e.reg.includes(regionOf(P))) return false;
  if (e.rel && !has(n, e.rel)) return false;
  if (e.no && has(n, e.no)) return false;
  if (!e.first && !e.foe && !e.dead && !e.rel && !e.any && has(n, '원수')) return false; // 원수에게는 원수의 장면만
  if (e.realm && !inR(P.realm || 0, e.realm)) return false;
  if (e.gap && !inR((P.realm || 0) - realmOf(P, id, n), e.gap)) return false;
  if (e.after && !fired(P, e.after)) return false;
  if (e.before && fired(P, e.before)) return false;
  const F = s.flag[id] || {};
  if (e.need) for (const k of [].concat(e.need)) { if (k[0] === '!' ? F[k.slice(1)] != null : F[k] == null) return false; }
  if (e.gapY && e.need) { const k = [].concat(e.need).find(k => k[0] !== '!'); if (k && P.year - F[k] < e.gapY) return false; }
  // 마음이 기우는 장면: 둘 다 스물 언저리는 되어야 하고, 다른 짝이 없어야 한다. 같은 성끼리는 정이 더 쌓였을 때 열린다
  if (e.love) { if (!n || P.age < 18 || la < 18 || has(n, KIN_R) || (n.rels || []).includes('가족') && !has(n, '배우자') || !single(P, n)) return false;
    if (P.sex === p.sex && !has(n, LOVE_R) && (n.bond || 0) < 45) return false;
    if (P.member && (I().facDef(P.member.fid) || {}).rel === '불') return false; }
  if (LIFE.VIL && how === 'year' && !LIFE.VIL.leadOk(P, id, e)) return false; // 어린 날의 주연은 제 마을에 산다
  if (e.ok && !e.ok(ctx(P, id, n))) return false;
  if (e.if && !test(ctx(P, id, n), e.if)) return false;
  if (e.cases && !caseOf(P, id, e, n)) return false;
  return true;
}
// 같은 사건을 내가 선 자리마다 다른 대본으로 겪는다(2026-12-24 사용자: 공통 이벤트가 아니다. 적일 수도, 같은 사문일 수도, 이웃 문파일 수도, 내가 더 높거나 셀 수도 있다).
// cases는 위에서부터 보아 처음 맞는 자리를 쓴다. 좁은 자리를 위에, 넓은 자리를 아래에 적는다
function caseOf(P, id, e, n) { const c = ctx(P, id, n); return e.cases.find(k => (!k.if || test(c, k.if)) && (!k.ok || k.ok(c))) || null; }
LV.caseOf = caseOf;
LV.ok = ok;
const spec = e => 1 + (e.need ? 3 : 0) + (e.rel ? 1.5 : 0) + (e.y ? 1 : 0) + (e.love ? 0.8 : 0) + (e.ok ? 0.5 : 0) + (e.w || 0);
// 해마다 오는 장면은 서로의 영향 범위가 맞닿을 때만 온다. 먼 벗은 내가 길을 나설 때 만난다(v2/engine/world/reach.js)
const modeOf = (P, id, e, n) => LIFE.REACH ? LIFE.REACH.leadMode(P, id, e, n, e.cases ? caseOf(P, id, e, n) : e) : 'near';
LV.list = function (P, id, how) { const n = bondOf(P, id); return (EV[id] || []).filter(e => ok(P, id, e, how, n) && (how !== 'year' || modeOf(P, id, e, n))); };
function pickOne(P, l, w) { let t = 0; const ws = l.map(x => { const v = Math.max(0.01, w(x)); t += v; return v; }); let r = P.R() * t; for (let k = 0; k < l.length; k++) { r -= ws[k]; if (r <= 0) return l[k]; } return l[l.length - 1]; }

// ---------- 해마다 ----------
const CAP = 3;
LV.year = function (P) {
  if (!P.v2 || !P.alive || P.age < 6) return;
  const s = st(P), pool = [];
  const q = (id, e, mo) => { s.done[id + ':' + e.id] = -1; P.v2.queue.push({ k: 'lead', id, ev: e.id, y: P.year, mo }); };
  for (const id of Object.keys(EV)) {
    if (!PERSON[id] || s.yr[id] === P.year) continue;
    if (deadY(P, id) != null && deadY(P, id) >= P.year - 1) { const d = LV.list(P, id, 'dead')[0]; if (d) q(id, d, Math.min(12, (P.month || 1) + 1 + Math.floor(P.R() * 8))); continue; }
    const l = LV.list(P, id, 'year'); if (!l.length || P.v2.queue.some(z => z.k === 'lead' && z.id === id && z.y === P.year)) continue;
    const n = bondOf(P, id), same = sameOf(P, id);
    pool.push({ id, l, w: (same ? 2 : 1) * (1 + Math.abs(n ? n.bond || 0 : 0) / 30) * (has(n, ['정인', '혼약', '배우자', '의형제', '맞수', '원수', '스승']) ? 1.8 : 1) * (l.some(e => e.need) ? 1.5 : 1) });
  }
  for (let k = 0; k < CAP && pool.length; k++) {
    if (P.R() >= [0.75, 0.35, 0.1][k]) break; // 2026-12-26: 전에는 0.9·0.6·0.3
    const x = pickOne(P, pool, x => x.w); pool.splice(pool.indexOf(x), 1);
    const e = pickOne(P, x.l, spec);
    const taken = new Set(P.v2.queue.filter(z => z.y === P.year).map(z => z.mo)); let mo = e.mo || 2 + Math.floor(P.R() * 10);
    for (let d = 0; d < 11 && taken.has(mo); d++) mo = mo % 12 + 1;
    q(x.id, e, Math.max(mo, P.month || 1));
  }
};
LV.scene = function* (P, q, mo) {
  const e = (EV[q.id] || []).find(x => x.id === q.ev), k = q.id + ':' + q.ev; if (!e) return;
  delete st(P).done[k];
  // 그사이 처지가 바뀌었으면 접는다. 다음에 다시 맞으면 온다
  const n0 = bondOf(P, q.id), way = e.dead ? 'near' : modeOf(P, q.id, e, n0);
  if (!ok(P, q.id, e, e.dead ? 'dead' : e.ord ? 'ord' : 'year', n0) || !way) return;
  if (way !== 'near') LIFE.REACH.noteTrip(P, q.id, way);
  yield* LV.play(P, q.id, e, mo, e.dead && deadY(P, q.id) < P.year ? `지난해 ${J(n0 && n0.name || PERSON[q.id].name, '이가')} 떠나던 무렵의 일이다.` /* 해 끝에 죽은 사람의 장면은 이듬해에 온다. 지금 일처럼 읽히지 않게 밝힌다 */ : way !== 'near' ? LIFE.REACH.tripLine(P, q.id, way) : LIFE.VIL && e.first ? LIFE.VIL.leadLine(P, q.id, e) : null);
};
// 찾아가기. 차례: 만나 주는가(문턱) → 무거운 말감 → 남은 장면 → 가벼운 말감. 셋 다 없으면 false를 돌려주어 보통의 찾아가기 차림이 이어진다(engine/relationships/rapport.js visitNow)
// 말감은 한 생에 한 번씩만 꺼낸다. 최근의 큰 일이 먼저 나오도록 무게(w)로 고른다
const HEAVY = 5;
const first = (c, l) => (l || []).find(x => !x.if || test(c, x.if)) || null;
LV.door = function (P, n) { const id = n && n.v2id; return id ? first(ctx(P, id, n), (G.LEAD_DOOR || {})[id]) : null; };
// 같은 조건의 문턱이 여러 벌이면 올 때마다 다른 것
function doorPick(P, n) { const d = LV.door(P, n); if (!d) return null; const l = G.LEAD_DOOR[n.v2id], same = l.filter(x => x.if === d.if); return fresh(P, n.v2id, '문턱', same.map(x => ({ k: l.indexOf(x), x }))).x; }
// ---------- 평소 말(LEAD_SAY) ----------
// 한 생에서 나온 토막은 남은 것이 다 나올 때까지 다시 나오지 않는다. 다 나왔으면 가장 오래전에 나온 것부터
function fresh(P, id, kind, l, R = P) {
  const s = st(P), m = s.said = s.said || {}, seen = (m[id] = m[id] || {})[kind] = m[id][kind] || [];
  const left = l.filter(o => !seen.includes(o.k));
  const o = left.length ? pickOne(R, left, z => z.w || 1) : l.reduce((a, b) => seen.indexOf(a.k) <= seen.indexOf(b.k) ? a : b);
  const at = seen.indexOf(o.k); if (at >= 0) seen.splice(at, 1); seen.push(o.k); return o;
}
const SAYS = {}, PLAIN = /^(데면|가까움|깊음|!전쟁|)$/;
LV.says = function (id) { // 「=== 자리」 아래 「== 조건」, 빈 줄마다 한 토막
  if (SAYS[id] || !(G.LEAD_SAY || {})[id]) return SAYS[id] || null;
  const r = {}; let kind = null, base = '', cond = '', cur = null; // 「=== 자리 [조건]」의 조건은 그 아래 모든 토막에 붙는다. 같은 자리를 다시 열어도 된다
  for (const raw of G.LEAD_SAY[id].split('\n')) {
    const l = raw.trim();
    if (!l) { cur = null; continue; }
    if (l.startsWith('===')) { const m = l.slice(3).trim().match(/^(\S+)(?:\s*\[(.+)\])?$/); kind = m[1]; base = m[2] || ''; r[kind] = r[kind] || []; cond = ''; cur = null; continue; }
    if (l.startsWith('==')) { cond = l.slice(2).trim(); cur = null; continue; }
    if (!cur) r[kind].push(cur = { k: r[kind].length, base, if: cond, own: '', play: '', w: cond.split('&').every(t => PLAIN.test(t)) ? 1 : 2.5 }); // 처지에 꼭 맞는 말이 먼저 나온다
    if (l[0] === '?') cur.own = l.slice(1).trim(); else cur.play += (cur.play ? '\n' : '') + l;
  }
  return SAYS[id] = r;
};
LV.say = function (P, n, kind, o = {}) { // o.once 이미 한 말은 다시 하지 않는다, o.tags 그 자리의 낱말(경지오름, 상:벗 …), o.vars 글에 넣을 이름, o.R 난수
  const id = n && n.v2id, S = id && P.v2 && PERSON[id] && LV.says(id), c = S && ctx(P, id, n); if (!c || c.la < 12) return null;
  if (o.tags) c.tags = new Set(o.tags); if (o.vars) c.vars = o.vars;
  const l = (S[kind] || []).filter(x => test(c, x.base) && test(c, x.if) && test(c, x.own) && !(o.once && (((st(P).said || {})[id] || {})[kind] || []).includes(x.k))); return l.length ? { c, x: fresh(P, id, kind, l, o.R) } : null;
};
LV.hello = function* (P, n) { // 찾아가서 할 일을 고르기 앞의 첫머리
  if (!n || LV.door(P, n)) return false;
  const o = LV.say(P, n, '찾아감'); if (!o) return false;
  n._hi = P.year * 12 + (P.month || 0); n._lvY = P.year; const home = (G.LEAD_HOME || {})[n.v2id]; yield* LV.side(P, n, { play: o.x.play, bg: home ? home(o.c, COND) : null }, n.name, { here: true }); return true;
};
LV.line = (P, n, kind) => { const o = LV.say(P, n, kind); return o ? fill(o.c, o.x.play) : null; };
// 게임 곳곳의 공용 대사 자리(engine/relationships/speech.js가 감싼 함수)에서 이 사람이면 제 말을 한다. null이면 공용 대사로 간다
LV.speak = function (key, [P, n, a, b]) {
  if (!n || typeof n !== 'object' || !P || !(G.LEAD_SAY || {})[n.v2id]) return null;
  const foe = has(n, '원수'), q = k => { const t = LV.line(P, n, k); return t == null ? null : `"${LIFE.SP && LIFE.SP.MARK || ''}${t}"`; };
  if (key === 'talk') return a === 'spar' ? q('비무앞') : foe ? q('원수앞') : a === 'foe' ? null : q('마주침');
  if (key === 'talkAfter') return b && b.spar ? q(a ? '비무짐' : '비무이김') : foe ? q(a ? '원수짐' : '원수이김') : null;
  if (key === 'bondTalk') { if (foe || (n.bond || 0) < 0 || n._hi === P.year * 12 + (P.month || 0)) return ''; const t = q('마주침'); return t && `${J(n.name, '이가')} 나를 보고 말했다. ${t}`; }
  return null;
};
// ---------- 상황에 따른 말(명받음 명마침 한집 귀가 배웅 내부상 제부상 오름 꺾임 살림 아이 상사) ----------
// 달마다 지난달과 견주어 달라진 일을 찾고, 가까이 있는 주연이 그 일로 한마디 한다. 기록에 남을 뿐 새로 누르는 창은 없다. 글이 없으면 아무 일도 없다.
// 난수는 생의 난수(P.R)를 쓰지 않는다. 말이 늘어도 그 생에서 벌어지는 일은 달라지지 않는다.
LV.SITU = ['명받음', '명마침', '한집', '귀가', '배웅', '내부상', '제부상', '오름', '꺾임', '살림', '아이', '상사'];
LV.TAGS = ['경지오름', '자리오름', '크게짐', '자리잃음', '큰부상', '전장', '유람', '가난', '넉넉', '아기', '어린아이', '다큰아이', '우리아이', '내아이', '내제자', '첫돌전']; // 그 자리에서만 쓰는 낱말. 이 밖에 일:순찰/서신/곳간/아이들/자리, 상:부모/짝/자식/스승/벗/제자/동문
const NEARBY = 25, YEAR_CAP = 9, ONE_CAP = 5;
const under = c => !!c.n && (has(c.n, '수하') || (c.same && c.head)), HEAD_SEAT = /장문|방장|가주|교주|궁주|방주|맹주|총표파자|련주|문주|채주|태상|장로|원로|당주|각주|호법|좌사|우사/;
const above = c => !!c.n && !under(c) && !c.spouse && (has(c.n, ['스승', '사부', '윗사람']) || (c.same && (c.dGen > 0 || (c.la >= 30 && c.rank < 4 && HEAD_SEAT.test(String(V2.seatAt(PERSON[c.id], c.year, '')).split(/[.,(]/)[0])))));
// 내가 사는 곳에 있는가: 고향 집, 사문이나 내 문파의 자리, 한 해 넘게 머문 곳. 떠나 있으면 집안 사람도 말을 걸지 못한다
function settled(P) {
  const w = st(P).at, f = P.member && LIFE.facDef && LIFE.facDef(P.member.fid);
  return !P.home || P.place === P.home || !!(P.force && P.force.home === P.place) || !!(f && f.at === P.place) || !!(w && w[0] === P.place && P.year * 12 + 11 - w[1] >= 12);
}
function voices(P, kind, want) { // 그 일에 말할 만한 주연. 가까운 사이부터
  const out = [];
  for (const n of P.bonds || []) {
    const id = n.v2id, S = id && PERSON[id] && LV.says(id); if (!S || !(S[kind] || []).length || !alive(P, id) || has(n, '원수') || (n.bond || 0) < 0) continue;
    const c = ctx(P, id, n), mate = c.spouse && !n.apart, un = under(c), away = !settled(P), near = ((mate || un || c.same) && !away) || !LIFE.REACH || LIFE.REACH.touch(P, id) && !LIFE.REACH.shut(P, id); if (!near) continue;
    if (want === 'mate' ? !mate : want === 'under' ? !un : want === 'house' ? !(mate || un || c.lover || c.sworn) : !(mate || un || c.lover || (n.bond || 0) >= NEARBY)) continue;
    out.push({ n, v: (mate ? 200 : c.lover ? 120 : un ? 90 : c.sworn ? 80 : 0) + (n.bond || 0) });
  }
  return out.sort((a, b) => b.v - a.v).map(x => x.n);
}
const FRAME = {
  명받음: '{n:이가} 말했다.', 명마침: '{n:이가} 말했다.', 한집: '집에서 {n:이가} 말했다.', 귀가: '돌아온 나를 보고 {n:이가} 말했다.', 배웅: '떠나는 나에게 {n:이가} 말했다.', 내부상: '내 상처를 보고 {n:이가} 말했다.', 제부상: '다친 {n:을를} 보러 갔다. {n:이가} 말했다.',
  오름: '소식을 듣고 온 {n:이가} 말했다.', 꺾임: '그 일이 있고 나서 {n:이가} 찾아와 말했다.', 살림: '살림 이야기를 하다가 {n:이가} 말했다.', 아이: '{n:이가} 말했다.', 상사: '{dead}의 상을 치른 뒤에 {n:이가} 말했다.',
};
// 한 사람이 그 자리의 말을 한다. pre는 앞에 붙는 서술. 말했으면 true
LV.situ = function (P, n, kind, o = {}) {
  const q = st(P).si = st(P).si || {}, id = n.v2id; if (q.y !== P.year) Object.assign(q, { y: P.year, n: 0, by: {} });
  if (!o.free && (q.n >= YEAR_CAP || (q.by[id] || 0) >= ONE_CAP)) return false;
  const r = LV.say(P, n, kind, { once: true, tags: o.tags, vars: Object.assign({}, o.vars), R: { R: () => rnd(P) } }); if (!r) return false;
  const c = r.c, b = parse(r.x).out.filter(x => !x.cond || test(c, x.cond)), talk = b.some(x => x.k === 'say'), MK = LIFE.SP && LIFE.SP.MARK || ''; // 대본 꼴이면 서술과 대사를 잇고, 아니면 그 한 줄이 이 사람의 말이다
  c.vars = Object.assign({ n: n.name }, o.vars);
  let t = b.filter(x => x.k === 'say' || x.k === 'nar').map(x => x.k === 'say' || !talk ? `"${MK}${fill(c, x.t)}"` : fill(c, x.t)).join(' ');
  if (t[0] === '"') t = `${fill(c, FRAME[kind])} ${t}`;
  I().say(P, I().OWN + (o.pre ? fill(c, o.pre) + ' ' : '') + t, 'bond', P.month); q.n++; q.by[id] = (q.by[id] || 0) + 1; return true;
};
const rnd = P => { const s = st(P); s.rk = (s.rk || 0) + 1; let h = 2166136261; for (const ch of `${P.seed || P.name}|${P.year}|${P.month}|${s.rk}`) h = Math.imul(h ^ ch.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const JOBS = [['순찰', '영역 끝까지 순찰을 다녀오는 일을 {n}에게 맡겼다.', '{n:이가} 순찰을 마치고 돌아왔다.'], ['서신', '이웃 고을에 서신을 전하는 일을 {n}에게 맡겼다.', '{n:이가} 서신을 전하고 돌아왔다.'], ['곳간', '곳간의 물건과 장부를 맞추는 일을 {n}에게 맡겼다.', '{n:이가} 곳간 장부를 다 맞추었다고 알려 왔다.'], ['아이들', '새로 들어온 아이들을 한 철 가르치는 일을 {n}에게 맡겼다.', '{n:이가} 맡은 아이들을 한 철 다 가르쳤다.']];
const DEAD = [['부모', ['아버지', '어머니']], ['짝', ['배우자']], ['자식', ['자식']], ['스승', ['스승', '사부']], ['제자', ['제자']], ['벗', ['의형제', '벗', '맞수', '정인']], ['동문', ['사형', '사저', '사제', '사매', '동문', '동료', '형제자매']]];
const deadKind = n => (DEAD.find(([, r]) => has(n, r)) || [])[0];
const money = P => (P.wealth || 0) < 10 ? '가난' : (P.wealth || 0) >= 300 ? '넉넉' : '';
const hurtOf = (P, id) => { const q = P.world && P.world.v2 && P.world.v2.people && P.world.v2.people[id], l = q && q.gr && q.gr.log; return q && q.gr && q.gr.hurt >= 2 ? (l && l.length ? l[l.length - 1][0] : P.year) : 0; };
const snap = P => ({ hurt: P.hurt || 0, realm: P.realm || 0, rank: P.member ? P.member.rank || 0 : -1, fid: P.member ? P.member.fid : null, force: !!P.force, head: !!(P.force || (I().isHead && I().isHead(P))), f: P.fights || 0, w: P.wins || 0, war: atWar(P), roam: P.plan === '강호 유람', kids: (P.bonds || []).filter(b => has(b, '자식')).length,
  dead: (P.bonds || []).filter(b => b.alive === false && deadKind(b)).map(b => b.id), posts: ((P.force || {}).posts || []).map(x => x.id) });
// 그 사람이 지금 나를 보러 올 수 있는가: 같이 살거나 같은 문중이거나 범위가 닿는다
LV.nearMe = (P, n) => { if (n.v2id === '당설' && LIFE.ORD && LIFE.ORD.held(P)) return false; /* 붙잡혀 있는 사람은 제 발로 찾아오지 않는다 */ const c = ctx(P, n.v2id, n), away = !settled(P); return ((c.spouse && !n.apart) || under(c) || c.same) && !away || !LIFE.REACH || LIFE.REACH.touch(P, n.v2id) && !LIFE.REACH.shut(P, n.v2id) /* 산문 안에 있는 사람은 나를 찾아오지 못한다 */; };
LV.peer = isPeer;
LV.month = function (P, mo) { if (LIFE.ORD) LIFE.ORD.month(P, mo); if (LV.come) LV.come(P, mo); return LV.monthSay(P, mo); };
LV.monthSay = function (P, mo) {
  if (P.v2 && P.alive) { const s = st(P); if (!s.at || s.at[0] !== P.place) s.at = [P.place, P.year * 12 + mo]; }
  if (!P.v2 || !P.alive || P.age < 12 || P.captivity || P.jail || P.closed || P.plan === '폐관' || !(P.bonds || []).some(b => b.v2id && (G.LEAD_SAY || {})[b.v2id])) return;
  const s = st(P), was = s.snap, now = s.snap = snap(P); if (!was) return;
  const tell = (kind, want, o) => { for (const n of voices(P, kind, want).slice(0, 3)) if (LV.situ(P, n, kind, o)) return n; return null; };
  // 큰 일부터. 한 달에 한 가지만 말한다
  const gone = now.dead.find(id => !was.dead.includes(id));
  if (gone != null) { const d = P.bonds.find(b => b.id === gone); if (tell('상사', 'any', { tags: ['상:' + deadKind(d)], vars: { dead: d.name }, free: true })) return; }
  if (was.war && !now.war && tell('귀가', 'any', { tags: ['전장'], free: true })) return;
  if (was.roam && !now.roam && !now.war && tell('귀가', 'any', { tags: ['유람'] })) return;
  if (!was.roam && now.roam && tell('배웅', 'any', { tags: ['유람'] })) return;
  if (((was.head && !now.head) || (was.fid && !now.fid && !now.force)) && tell('꺾임', 'any', { tags: ['자리잃음'], free: true })) return;
  if (now.hurt >= 2 && now.hurt > was.hurt && now.f > was.f && now.w === was.w && tell('꺾임', 'any', { tags: ['크게짐'] })) return;
  if (now.hurt > was.hurt && !now.war && tell('내부상', 'any', { tags: now.hurt >= 2 ? ['큰부상'] : [] })) return;
  if (now.realm > was.realm && now.realm >= 2 && tell('오름', 'any', { tags: ['경지오름'], free: true })) return;
  if (((now.fid && now.fid === was.fid && now.rank > was.rank) || (!was.head && now.head)) && tell('오름', 'any', { tags: ['자리오름'] })) return;
  if (now.war) return;
  { const id = now.posts.find(x => !was.posts.includes(x)), n = id != null && P.bonds.find(b => b.id === id); if (n && n.v2id && LV.situ(P, n, '명받음', { tags: ['일:자리'] })) return; }
  if (now.kids > was.kids && tell('아이', 'mate', { tags: ['우리아이', '아기', '첫돌전'], vars: { child: '아기' }, free: true })) return;
  for (const n of P.bonds) if (n.v2id && PERSON[n.v2id]) { const y = hurtOf(P, n.v2id), m = s.hurtY = s.hurtY || {}; if (y && m[n.v2id] !== y && y >= P.year - 1) { const v = voices(P, '제부상', 'any').includes(n); if (v) { m[n.v2id] = y; if (LV.situ(P, n, '제부상')) return; } } }
  // 맡긴 일이 끝났다
  if (s.job) { if (P.year * 12 + mo < s.job.at) return; const n = bondOf(P, s.job.id), j = JOBS.find(x => x[0] === s.job.k); s.job = null; if (n && j && voices(P, '명마침', 'under').includes(n) && LV.situ(P, n, '명마침', { tags: ['일:' + j[0]], pre: j[2] })) return; }
  const r = rnd(P), last = s.siAt = s.siAt || {}, gap = k => P.year * 12 + mo - (last[k] == null ? -999 : last[k]), mark = k => { last[k] = P.year * 12 + mo; };
  if (r < 0.1 && gap('명') >= 20 && P.age >= 16) { const l = voices(P, '명받음', 'under').filter(n => P.year - PERSON[n.v2id].born >= 15), n = l[Math.floor(rnd(P) * l.length)], j = JOBS[Math.floor(rnd(P) * JOBS.length)]; if (n && LV.situ(P, n, '명받음', { tags: ['일:' + j[0]], pre: j[1] })) { mark('명'); s.job = { id: n.v2id, k: j[0], at: P.year * 12 + mo + 2 }; return; } }
  if (r < 0.32 && gap('집') >= 4 && tell('한집', 'mate', {})) { mark('집'); return; }
  if (r > 0.9 && gap('아이') >= 16) { // 우리 아이, 아니면 내 제자 이야기
    const l = P.bonds.filter(b => b.alive !== false && has(b, ['자식', '제자']) && !b.v2id), k = l[Math.floor(rnd(P) * l.length)];
    if (k) { const kid = has(k, '자식'), a = k.age || 0; for (const n of voices(P, '아이', 'any').slice(0, 3)) if (LV.situ(P, n, '아이', { tags: [kid ? (P.spouse === n ? '우리아이' : '내아이') : '내제자', a < 4 ? '아기' : a < 13 ? '어린아이' : '다큰아이'], vars: { child: k.name } })) { mark('아이'); return; } } }
  if (r > 0.8 && money(P) && !P.member && gap('살림') >= 30 && tell('살림', 'house', { tags: [money(P)] })) mark('살림');
};
// 전장으로 나서는 날. engine/events/chain.js의 C.start가 부른다
LV.leave = function (P) { if (!P.v2 || !P.alive) return; for (const n of voices(P, '배웅', 'any').slice(0, 3)) if (LV.situ(P, n, '배웅', { tags: ['전장'], free: true })) return; };
if (LIFE.C && LIFE.C.start) { const f = LIFE.C.start; LIFE.C.start = function (P, id, ...a) { const r = f.call(this, P, id, ...a); if (r && id === 'war') LV.leave(P); return r; }; }

LV.topic = function (P, n) {
  const id = n && n.v2id, s = st(P), c = ctx(P, id, n);
  return ((G.LEAD_TOPIC || {})[id] || []).filter(t => s.done[`${id}:말감:${t.id}`] == null && (!t.if || test(c, t.if))).sort((a, b) => (b.w || 1) - (a.w || 1))[0] || null;
};
LV.side = function* (P, n, e, t, opt = {}) { // 사건이 아닌 짧은 자리(문턱·말감·선물). 돌려주는 값은 대본이 남긴 결말(~ out:낱말)
  const c = ctx(P, n.v2id, n); Object.assign(c, { e: Object.assign({ t }, e), vars: opt.vars || {}, tags: new Set(opt.tags || []), vil: opt.vil || null, dBond: 0 });
  yield* run(P, c, e, { id: n.v2id, ev: e.id || t, title: t, bg: e.bg, here: !!opt.here }); return c.out || null;
};
// 장면이 그 사람의 집에서 열리지 않으면, 찾아간 걸음이 어떻게 거기 닿았는지를 먼저 적는다(2026-12-26 점검: 찾아갔다는 말 없이 엉뚱한 자리에서 시작했다)
const CAME = { 집: ['{n:을를} 보러 갔다.', '{n:을를} 찾아 나선 길이었다.', '얼굴이나 보자고 {n}에게 들렀다.'], 밖: ['{n:을를} 찾아갔더니 방금 나갔다고 했다. 간 쪽을 물어 뒤따라 걸었다.', '{n:은는} 집에 없었다. 이웃이 가리킨 쪽으로 가 보았다.', '{n:을를} 찾아 고을을 한 바퀴 돌았다. 사람들이 일러 준 데에 가 보았다.'] };
const came = (P, n, e) => { const l = CAME[['home', 'front', 'letter'].includes(e.at) ? '집' : '밖'], k = (st(P).cameN = (st(P).cameN || 0) + 1); return l[k % l.length].replace(/\{n(?::(..))?\}/g, (m, j) => j ? I().J(n.name, j) : n.name); };
LV.visit = function* (P, n) {
  const id = n && n.v2id; if (!id || !P.v2 || !PERSON[id]) return false;
  const s = st(P), d = doorPick(P, n);
  if (d) { yield* LV.side(P, n, d, n.name); n._lvY = P.year; return true; }
  const t = LV.topic(P, n), l = s.yr[id] === P.year ? [] : LV.list(P, id, 'visit');
  if (t && ((t.w || 1) >= HEAVY || !l.length)) { s.done[`${id}:말감:${t.id}`] = P.year; yield* LV.side(P, n, t, n.name); n._lvY = P.year; return true; }
  if (!l.length) return false;
  const e = pickOne(P, l, spec); yield* LV.play(P, id, e, P.month, came(P, n, e)); return true;
};
// 선물. 물건은 { n: 이름, tags: [낱말] }(v2/engine/systems/bag.js). 주연의 대본이 없으면 null을 돌려주어 보통 반응이 이어진다
LV.gift = function* (P, n, item) {
  const id = n && n.v2id, l = (G.LEAD_GIFT || {})[id]; if (!l || !item) return null;
  const c = ctx(P, id, n); c.tags = new Set(item.tags || []);
  const g = first(c, l); if (!g) return null;
  return (yield* LV.side(P, n, g, n.name, { vars: { gift: item.n }, tags: item.tags })) === '거절' ? '거절' : '받음';
};
// 용봉지회 앞뒤: 대회장에 온 주연 하나를 만난다. at 'before' | 'after'
LV.tour = function* (P, when) {
  const l = []; for (const id of Object.keys(EV)) for (const e of PERSON[id] ? LV.list(P, id, 'yb') : []) if (e.yb === when) l.push({ id, e });
  if (!l.length) return; const x = pickOne(P, l, x => spec(x.e) * (bondOf(P, x.id) ? 2 : 1)); yield* LV.play(P, x.id, x.e, P.month);
};
LV.noteBout = function (P, n, round, win) { if (n && n.v2id) (n.ybLog = n.ybLog || []).push({ y: P.year, round, win: !!win }); };

// 같은 문파에서 함께 크는 주연: 한 줄 소개 대신 첫 만남 장면을 그해에 넣는다(v2.js leadsOfHouse)
LV.firstHome = function (P, id) {
  const s = st(P), e = LV.list(P, id, 'year').find(e => e.first && e.at === 'home'); if (!e) return !!(EV[id] || []).some(e => e.first && e.at === 'home' && s.done[id + ':' + e.id] != null);
  s.done[id + ':' + e.id] = -1; P.v2.queue.push({ k: 'lead', id, ev: e.id, y: P.year, mo: Math.min(12, Math.max(P.month || 1, 2) + Math.floor(P.R() * 5)) }); return true;
};

// ---------- 대본 읽기 ----------
// 한 줄이 한 박자다.
//   서술문                          앞에 이름이 없으면 서술
//   위소청: 대사                    말하는 사람: 대사.  위소청(고개를 숙이며): 대사 — 괄호는 몸짓
//   나: 대사
//   [조건] 줄                       조건이 맞을 때만 나온다. ! 아님 · & 그리고 · , 또는
//   # 이름표                        갈래의 시작
//   -> 이름표                       그리로 간다(-> 끝 은 장면을 맺는다). 갈래 끝에서 쓰지 않으면 그대로 다음 줄로 흐른다
//   * [조건] 선택지 -> 이름표       이어진 * 줄들이 한 번의 고르기(둘~넷)
//   * 선택지 (검 50) -> 됨 / 안됨   능력치 판정
//   ~ bond+10 flag:이름 …          결과. 화면에는 숫자로 적지 않는다
//   ! 비무 -> 이김 / 짐             그 사람과 겨룬다. 비무 | 생사
//   ! 생사 -> 이김 / 짐 / 죽음      셋째 갈래는 그 사람이 이 싸움에서 숨졌을 때. 적지 않으면 짧은 맺음 한 줄로 끝난다
//   ! 흉적 -> 이김 / 짐             그 자리의 악인(opt.vil)과 나 혼자 싸운다. ! 함께 는 그 사람이 곁에서 같이 싸운다(v2/engine/activities/crossing.js)
//   ~ npc:hurt:2:내상              그 사람이 다친다. npc:win·npc:lose 그 사람이 이기거나 진 싸움으로 남는다. npc:mend 상처를 돌봐 준다
//   ~ shut                         연정을 물린다(내가 거절한 갈래에 쓴다)
//   ~ rel:마음에_둔_사람            낱말 사이가 벌어진 관계는 밑줄로 잇는다
//   ~ world:river_held             세계에 표시를 남긴다. 이듬해부터의 큰 사건이 이것을 읽고 달라진다(v2/data/turning.js W.MARK)
//   @ 장소                         배경을 바꾼다(art/bg 이름, 끝에 _night)
// 글 안: {남말|여말} 주인공 성별 · {me} {me:이가} 내 이름 · {call} 그 사람이 나를 부르는 말 · {force} 내가 세운 곳 · {fac} 내 소속
const far = c => LIFE.REACH && c.id ? LIFE.REACH.dist(c.P.place, LIFE.REACH.seat(c.id, c.year)) : Infinity;
const COND = {
  동문: c => c.same, 타문: c => !c.same, 정파: c => c.side === '정', 사파: c => c.side === '사', 마교: c => c.side === '마', 관: c => c.side === '관', 무소속: c => !c.P.member && !c.P.force,
  남: c => !c.fem, 여: c => c.fem, 전쟁: c => c.war, 파문: c => c.ex, 문주: c => !!c.P.force, 수장: c => c.head, 연모: c => c.crush, 연인: c => c.lover, 혼인: c => c.spouse, 의형제: c => c.sworn, 맞수: c => c.rival, 원수: c => c.foe, 제자: c => c.disciple, 스승: c => c.master,
  이겼음: c => c.won, 졌음: c => c.lost, 강함: c => c.gap >= 1, 약함: c => c.gap <= -1, 비등: c => c.gap === 0, 다침: c => c.hurt >= 1, 서먹: c => c.bond < 25, 가까움: c => c.bond >= 25, 깊음: c => c.bond >= 60,
  유부: c => !!(c.P.spouse && c.P.spouse.alive !== false && c.P.spouse !== c.n), 사별: c => !!(c.P.spouse && c.P.spouse.alive === false), 자식: c => (c.P.bonds || []).some(b => b.alive !== false && has(b, '자식')), 어린자식: c => (c.P.bonds || []).some(b => b.alive !== false && has(b, '자식') && b.age >= 3 && b.age <= 9), 악명: c => (c.P.infamy || 0) > (c.P.fame || 0) && (c.P.infamy || 0) > 500, 이름남: c => (c.P.fame || 0) >= 5000,
  윗배분: c => c.dGen > 0, 아랫배분: c => c.dGen < 0, 같은배분: c => c.dGen === 0, 높은자리: c => c.rank >= 4 || c.head, 말단: c => c.rank <= 1 && !c.head, 훨강: c => c.gap >= 2, 훨약: c => c.gap <= -2,
  녹림: c => c.lad === 'bandit', 문파: c => c.lad === 'sect', 세가: c => c.lad === 'clan', 넘어옴: c => c.turned, 데면: c => c.bond >= 0 && c.bond < 25, 틀어짐: c => c.bond < 0,
  봄: c => [3, 4, 5].includes(c.P.month), 여름: c => [6, 7, 8].includes(c.P.month), 가을: c => [9, 10, 11].includes(c.P.month), 겨울: c => [12, 1, 2].includes(c.P.month),
  수하: c => under(c), 상관: c => above(c), 부부오래: c => c.spouse && c.year - (c.P.married || c.year) >= 10, 오래: c => !!c.n && c.n.since != null && c.year - c.n.since >= 12, // 수하는 내 밑에 있는 사람, 상관은 내 윗자리 사람
  설욕: c => !!(c.n && LIFE.GROW && LIFE.GROW.lostToMe && LIFE.GROW.lostToMe(c.P, c.n)), // 가장 가까운 겨룸에서 그 사람이 나에게 졌다
  이웃: c => !c.same && !c.spouse && far(c) <= 30, 먼길: c => { const d = far(c); return !c.same && !c.spouse && d > 60 && d < Infinity; }, // 내가 사는 고을과 그 사람 자리의 거리(v2/engine/world/reach.js). 배우자는 어느 쪽도 아니다
  오랜만: c => !!c.n && c.year - Math.max(c.n._lvY || 0, st(c.P).yr[c.id] || 0, c.n.since || 0) >= 4, // 마지막으로 찾아가거나 일을 함께 겪은 지 네 해가 넘었다
  협: c => (c.P.align || 0) >= 25, 악: c => (c.P.align || 0) <= -25, 술꾼: c => c.has('주당', '술고래'), 글앎: c => !c.has('문맹'),
};
function test(c, src) {
  if (!src) return true;
  return src.split(',').some(p => p.split('&').every(t => {
    t = t.trim(); let neg = false; if (t[0] === '!') { neg = true; t = t.slice(1).trim(); }
    let r; const m = t.match(/^(해|나이|경지|특성|사건|산사람|소속|지방|시작|정|일|상):(.+)$/), m2 = !m && LV.TEST && t.match(/^([가-힣]+):(.+)$/);
    if (m && (m[1] === '일' || m[1] === '상')) r = !!c.tags && m[2].split('/').some(x => c.tags.has(m[1] + ':' + x));
    else if (m) { const [x, y] = m[2].split('-').map(Number); r = m[1] === '해' ? c.year >= x && c.year <= (y || x) : m[1] === '나이' ? c.age >= x && c.age <= (y || 200) : m[1] === '경지' ? c.realm >= x && c.realm <= (y || 9) : m[1] === '특성' ? c.has(...m[2].split('/')) : m[1] === '정' ? c.bond >= x && c.bond <= (y || 100) : m[1] === '소속' ? m[2].split('/').includes(c.fid) : m[1] === '지방' ? m[2].split('/').includes(c.reg) : m[1] === '시작' ? m[2].split('/').includes(c.P.v2.start) : m[1] === '사건' ? c.fired(m[2]) : c.aliveP(m[2]); }
    else if (m2 && LV.TEST[m2[1]]) { const [x, y] = m2[2].split('-').map(Number); r = LV.TEST[m2[1]](c, x, y, m2[2]); } // 삶의 길의 낱말(v2/engine/calling.js)
    else r = COND[t] ? COND[t](c) : c.tags && c.tags.has(t) || c.flag(t);
    return neg ? !r : !!r;
  }));
}
LV.test = test; LV.COND = COND;
const CACHE = new WeakMap();
function parse(e) {
  if (CACHE.has(e)) return CACHE.get(e);
  if (typeof e.play !== 'string') throw Error('대본이 없다: ' + e.id);
  const out = [], label = {};
  for (let raw of String(e.play).split('\n')) {
    raw = raw.trim(); if (!raw || raw.startsWith('//')) continue;
    let m, cond = null, l = raw;
    if (l[0] === '#') { label[l.slice(1).trim()] = out.length; out.push({ k: 'label', n: l.slice(1).trim() }); continue; }
    if (l[0] === '*') {
      l = l.slice(1).trim(); if ((m = l.match(/^\[([^\]]+)\]\s*/))) { cond = m[1]; l = l.slice(m[0].length); }
      const x = l.match(/^(.*?)(?:\s*\(([가-힣:]+) (\d+)\))?\s*->\s*([^/]+?)(?:\s*\/\s*(.+))?$/);
      if (!x) throw Error(`대본 선택지 모양: ${raw}`);
      const o = { cond, t: x[1].trim(), ck: x[2] ? [x[2], +x[3]] : null, to: x[4].trim(), no: x[5] ? x[5].trim() : null }, p = out[out.length - 1];
      if (p && p.k === 'ask') p.opts.push(o); else out.push({ k: 'ask', opts: [o] }); continue;
    }
    const alt = /^\?\s/.test(l), n0 = out.length; if (alt) l = l.slice(1).trim(); // 이어진 「? 」 줄은 한 칸이다. 지금 처지에 가장 맞는 한 줄만 나온다(engine/events/draw.js D.lead)
    if ((m = l.match(/^\[([^\]]+)\]\s*/))) { cond = m[1]; l = l.slice(m[0].length); }
    if (l.startsWith('->')) out.push({ k: 'go', cond, to: l.slice(2).trim() });
    else if (l[0] === '~') out.push({ k: 'fx', cond, fx: fxOf(l.slice(1).trim()) });
    else if (l[0] === '@') out.push({ k: 'bg', cond, bg: l.slice(1).trim() });
    else if (l[0] === '!') { m = l.match(/^!\s*(비무|생사|흉적|함께)\s*->\s*([^/]+?)\s*\/\s*([^/]+?)(?:\s*\/\s*(.+))?$/); if (!m) throw Error(`대본 겨루기 모양: ${raw}`); out.push({ k: 'fight', cond, real: m[1] === '생사', vil: m[1] === '흉적' || m[1] === '함께', ally: m[1] === '함께', to: m[2].trim(), no: m[3].trim(), die: m[4] ? m[4].trim() : null }); }
    else if ((m = l.match(/^([가-힣][가-힣 ]{0,11}?|\?\?\?|\{[a-z]+\})(?:\(([^)]*)\))?:\s*(.+)$/))) out.push({ k: 'say', cond, who: m[1], dir: m[2] || '', t: m[3] });
    else out.push({ k: 'nar', cond, t: l });
    if (alt) { const p = out[n0 - 1]; out[n0].alt = p && p.alt || n0 + 1; }
  }
  const r = { out, label }; CACHE.set(e, r); return r;
}
function fxOf(s) {
  const r = {};
  for (const w of s.split(/\s+/)) {
    let m;
    if ((m = w.match(/^(bond|align|merit|fame|infamy|gold|know)([+-]\d+)$/))) r[m[1]] = +m[2];
    else if (w === 'art') r.art = 1; // 배운 것이 손에 남는다
    else if (w === 'teach') r.teach = 1; // 내가 가르친 것이 그 사람의 몸에 남는다
    else if ((m = w.match(/^flag:(.+)$/))) (r.flag = r.flag || []).push(m[1]);
    else if ((m = w.match(/^rel:(.+)$/))) r.rel = m[1].replace(/_/g, ' '); else if ((m = w.match(/^unrel:(.+)$/))) (r.unrel = r.unrel || []).push(m[1].replace(/_/g, ' '));
    else if ((m = w.match(/^grow:(.+)$/))) (r.grow = r.grow || {})[m[1]] = 0.03; else if ((m = w.match(/^hurt:(\d)(?::(.+))?$/))) r.hurt = [+m[1], m[2] || '외상'];
    else if ((m = w.match(/^mem:(.+)$/))) r.court = m[1].replace(/_/g, ' ');
    else if ((m = w.match(/^out:(.+)$/))) r.out = m[1];
    else if ((m = w.match(/^world:([a-z_]+)$/))) { if (!V2.W.MARK[m[1]]) throw Error(`대본의 세계 표시: ${w}`); (r.world = r.world || []).push(m[1]); } // 이듬해부터의 큰 사건이 읽는다(v2/data/turning.js)
    else if ((m = w.match(/^meet:([가-힣]+)([+-]\d+)$/))) (r.meet = r.meet || []).push([m[1], +m[2]]);
    else if ((m = w.match(/^npc:(win|lose|mend)$/))) r[`npc_${m[1]}`] = 1; else if ((m = w.match(/^npc:hurt:(\d)(?::(.+))?$/))) r.npcHurt = [+m[1], m[2] || '외상'];
    else if (w === 'turn' || w === 'quit' || w === 'shut') r[w] = true;
    else if ((m = w.match(/^(skill|pay|poison)([+-]\d+)$/))) (r.call = r.call || []).push([m[1], +m[2]]); else if ((m = w.match(/^road:([가-힣]+)\+(\d+)$/))) (r.call = r.call || []).push(['road', [m[1], +m[2]]]); else if ((m = w.match(/^(open|take|item|die):(.+)$/))) (r.call = r.call || []).push([m[1], m[2]]); else if (w === 'rung+' || w === 'mend') (r.call = r.call || []).push([w.replace('+', ''), 1]); // 삶의 길(v2/engine/calling.js)
    else throw Error(`대본 결과 모양: ${w}`);
  }
  return r;
}
LV.parse = parse;
const myName = P => P.dharma || P.name;
const callOf = c => { const f = (G.LEAD_CALL || {})[c.id]; return f ? f(c) : myName(c.P); };
// 소리마디에 받침이 없으면 「이」가 줄어드는 말끝(이랑·이고·이네·이에요)까지
const JX = (w, j) => { const m = /^이(랑|고|고요|네|네요|에요|죠)$/.exec(j); if (!m) { if (/^(도|만|의|에게|한테|까지|부터|처럼|보다|하고)$/.test(j)) return w + j; /* 받침을 가리지 않는 조사 */ if (!JOSA[j]) throw Error('대본의 조사: ' + j); return J(w, j); } const open = J(w, '이가').endsWith('가'); return w + (open ? (m[1] === '에요' ? '예요' : m[1]) : j); };
function fill(c, t) {
  if (String(t).includes(' ‖ ')) t = String(t).split(' ‖ ')[c.tags && c.tags.has('높임') ? 1 : 0]; // 낮춤 ‖ 높임. 나를 높이는 사람이면 뒤의 것을 말한다(v2/data/mind_deeds.js)
  const V = { me: myName(c.P), call: callOf(c), fac: c.fac, force: c.force }; Object.assign(V, c.vars);
  return String(t).replace(/\{([a-z]+)(?::([가-힣]+))?\}/g, (m, k, j) => { if (V[k] == null) throw Error('대본의 이름 자리: ' + m); return j ? JX(V[k], j) : V[k]; }).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (c.fem ? b : a));
}
LV.fill = fill; LV.PERSON = PERSON; LV.callOf = callOf;

// ---------- 결과 ----------
LV.flags = P => st(P).flag['null'] || {}; // 주연이 아닌 사람의 장면(사이드 스토리)이 남긴 표시
const npcFought = (P, c, win) => LIFE.GROW.fought(P, c.n, { win, gap: c.vil ? (c.vil.realm || 0) * 3 + (c.vil.stage || 0) - LIFE.GROW.cell(P, c.n) : 0, real: true, me: false }); // 그 사람이 내 곁에서 치른 싸움
function setFlag(P, id, k) { const s = st(P); (s.flag[id] = s.flag[id] || {})[k] = P.year; }
function* apply(P, c, o) {
  const i = I(), n = c.n;
  if (o.out) c.out = o.out;
  if (o.meet) for (const [nm, v] of o.meet) { const q = Object.values(PERSON).find(x => x.name === nm); if (!q) throw Error('대본의 사람: ' + nm); const b = bondOf(P, q.id) || (isPeer(q.id) ? V2.meetPeer(P, q, '아는 사람') : V2.meetV2(P, q, '아는 사람')); if (b) b.bond = Math.max(-100, Math.min(Math.max(100, b.bond || 0), (b.bond || 0) + v)); }
  if (o.bond && n) { n.bond = Math.max(-100, Math.min(Math.max(100, n.bond || 0), (n.bond || 0) + (o.bond > 0 && LIFE.BORN ? Math.max(1, Math.round(o.bond * LIFE.BORN.warm(P, n))) : o.bond))); c.bond = n.bond; c.dBond += o.bond; }
  if (o.unrel) n.rels = (n.rels || []).filter(r => !o.unrel.includes(r));
  if (o.rel) {
    if (o.rel === '맞수') n.drawnY = n.drawnY || P.year;
    if (o.rel === '배우자') yield* i.wed(P, n);
    else { P._loveYes = n; try { i.meet(P, n, o.rel); } finally { P._loveYes = null; } } // 대본의 정인·마음에 둔 사람은 내가 고른 갈래에만 있다. 알리지 않으면 engine/relationships/consent.js가 고르지 않은 인연으로 보아 물린다
    if (o.rel === '정인') { n.rels = n.rels.filter(r => r !== '마음에 둔 사람'); n.loverY = n.loverY || P.year; n.heart = Math.max(n.heart || 0, 0.7); }
    if (o.rel === '마음에 둔 사람') { n.wasClose = true; n.heart = Math.max(n.heart || 0, 0.5); }
  }
  if (o.turn) { // 그 사람이 내 쪽으로 넘어온다
    const X = P.world && P.world.v2, q = X && X.people && X.people[c.id];
    if (P.force || P.member) { if (q) q.turned = { y: P.year, fid: P.force ? null : P.member.fid, force: !!P.force };
      if (P.force) { n.org = P.force.name; n.fid = null; i.meet(P, n, '수하'); } else { n.org = c.fac; n.fid = P.member.fid; i.meet(P, n, '동료'); }
      n.home = P.place; n.far = false; if (X) X.broken.push({ y: P.year, k: 'turn', pid: c.id }); } }
  if (o.call && LIFE.CALL) LIFE.CALL.fx(P, c, o.call);
  if (o.quit && P.member) { P.flags.leftSect = P.member.fid; P.flags.ronin = true; P.member = null; }
  if (o.shut && n && LIFE.CN) LIFE.CN.shut(P, n); // 내가 물린 마음: 게임의 다른 길(기우는 마음·찾아온 속마음)로도 다시 오지 않는다. 내가 먼저 마음을 전하면 풀린다
  if (o.court && LIFE.LOVE) LIFE.LOVE.mark(P, n, o.court);
  if (o.know && n) i.know(P, n, o.know);
  if (o.fame) i.addFame(P, o.fame);
  if (o.infamy) i.addFame(P, o.infamy, 'infamy');
  if (o.gold) P.wealth = Math.max(0, (P.wealth || 0) + o.gold);
  if (o.align) P.align = (P.align || 0) + o.align;
  if (o.merit && P.member) P.merit = (P.merit || 0) + o.merit;
  if (o.art) { const m = i.mainArt(P); if (m) m.sung = Math.min(Math.max(i.sungCap(P, m) / 12 * i.artMax(m.def), m.sung), m.sung + i.artMax(m.def) / 40); }
  if (o.teach && n && LIFE.GROW) LIFE.GROW.teach(P, n, 0.4);
  if (n && LIFE.GROW) { if (o.npcHurt) LIFE.GROW.injure(P, n, o.npcHurt[0], o.npcHurt[1]); if (o.npc_mend) LIFE.GROW.heal(P, n, 1); if (o.npc_win || o.npc_lose) npcFought(P, c, !!o.npc_win); }
  if (o.grow) for (const [s, r] of Object.entries(o.grow)) i.grow(P, s, r);
  if (o.hurt) i.hurtMe(P, o.hurt[0], { kind: o.hurt[1].split('/')[0], part: o.hurt[1].split('/')[1], /* 외상/가슴처럼 다친 데를 적을 수 있다 */ why: fill(c, c.e.t) });
  if (o.flag) for (const k of o.flag) setFlag(P, c.id, k);
  if (o.world) for (const k of o.world) V2.mark(P, k);
  if (n) Object.assign(c, ctxRel(n));
}
const ctxRel = n => ({ lover: has(n, ['정인', '혼약']), spouse: has(n, '배우자'), crush: has(n, '마음에 둔 사람'), foe: has(n, '원수'), sworn: has(n, '의형제'), rival: has(n, '맞수') });

// ---------- 한 장면 ----------
// 화면에는 { talk: { … } }를 낸다(ui/core.js drive → v2/leadtalk.js). 고를 것이 있으면 고른 번호를 돌려받는다.
// 화면이 없거나 자동 진행이면 엔진이 고른다. 오간 말은 모두 기록에도 남는다.
// 화면을 다 쓰는 자리인가(2026-12-26 사용자: 전체 화면은 진짜 주요 사건과 이어지는 이야기만). 나머지는 여느 사건처럼 대화창에 뜨고 자동 진행과 빠르기 단추가 그대로 있다.
//  - 주요 인연: 온 대본이 있는 주연(LEAD_EV)의 사건 가운데 마음을 주고받거나(love), 사람을 보내거나(dead), 사이의 이름이 바뀌거나, 목숨을 거는 자리
//  - 이어지는 이야기: 앞 사건을 겪어야 오는 사건(need). 사이드 스토리와 용봉지회와 상단 이야기는 부르는 쪽이 full로 알린다
// 새 장면은 아무 말이 없으면 대화창이다. 꼭 크게 띄울 장면에는 대본에 full: true를 적는다
const TURN = /~[^\n]*\b(?:(?:rel|unrel):|turn\b|quit\b)|^\s*! 생사/m;
LV.full = (id, e, src) => e.full != null ? !!e.full : !!((G.LEAD_EV || {})[id] && (e.love || e.dead || e.need || TURN.test((src || e).play || '')));
LV.play = function* (P, id, e, mo, pre0 = null) {
  const i = I(), s = st(P), p = PERSON[id];
  let n = bondOf(P, id);
  const pre = e.cases ? caseOf(P, id, e, n) : null; // 첫 만남이면 인연을 맺기 전의 처지로 자리를 고른다
  const anew = !n && !!e.any; if (e.first || (!n && (e.yb || e.any))) { const f1 = pre && pre.first || e.first, r = typeof f1 === 'string' ? f1 : '아는 사람'; n = isPeer(id) ? V2.meetPeer(P, p, r) : V2.meetV2(P, p, r); }
  if (!n) return;
  if (!e.dead) n.age = P.year - p.born;
  const c = ctx(P, id, n); c.dBond = 0; let ver = null;
  if (e.cases) { ver = e.cases.find(k => k === pre) || caseOf(P, id, e, n); if (!ver) return; }
  c.e = e = ver ? Object.assign({}, e, ver, { id: e.id, base: e }, anew ? { first: true } : {}) : e;
  s.done[id + ':' + e.id] = P.year; s.met[id] = s.met[id] || P.year; s.yr[id] = P.year; P.month = mo || P.month || 5;
  const title = fill(c, e.t); (n.log = n.log || []).push(`${P.age}세 · ${title}`);
  const picks = yield* run(P, c, ver || e, { id, ev: e.id, title, bg: e.bg, pre: pre0, full: LV.full(id, e, ver) });
  s.log.push({ id, ev: e.id, y: P.year, picks });
};
// 대본 한 편을 돌린다. c.n은 마주 선 사람(없으면 여럿이 있는 자리). 고른 번호들을 돌려준다
const DEPTH = new WeakMap(), WED = new WeakMap();
function* run(P, c, src, o) {
  DEPTH.set(P, (DEPTH.get(P) || 0) + 1); let r;
  try { r = yield* run0(P, c, src, o); } finally { DEPTH.set(P, DEPTH.get(P) - 1); }
  if (!DEPTH.get(P) && WED.has(P)) { const n = WED.get(P); WED.delete(P); yield* LV.wedding(P, n); }
  return r;
}
// 혼례 날의 장면(wedding: true). engine/life.js의 wed가 부른다. 다른 대본 안에서 혼인했으면 그 대본이 끝난 뒤에 잇는다
LV.wedding = function* (P, n) {
  const id = n && n.v2id, e = P.v2 && id && (EV[id] || []).find(e => e.wedding); if (!e || !P.alive) return;
  if (DEPTH.get(P)) { WED.set(P, n); return true; }
  if (ok(P, id, e, 'wedding', n)) { yield* LV.play(P, id, e, P.month); return true; } // 제 장면이 있었는지를 알린다
};
// 후보가 자리보다 많을 때(e.pool): 물러설 길 하나, 누구나 할 수 있는 길 하나, 내 처지로 열린 길 하나를 먼저 세우고 나머지는 나다운 것부터 뽑는다(engine/events/pool.js)
const EXITS = ['거절', '남음'];
// 고르면 내 은이 나가는 길은 그만한 은이 있을 때만 뜬다(v4의 장면). 값은 그 갈래에 적힌 gold-로 안다. 판정에 져서 빼앗기는 값은 여기 들지 않는다
function costOf(c, out, label, to) { let n = 0; for (let k = (label[to] == null ? out.length : label[to]) + 1; k < out.length && out[k].k !== 'label'; k++) if (out[k].k === 'fx' && out[k].fx.gold < 0 && (!out[k].cond || test(c, out[k].cond))) n -= out[k].fx.gold; return n; }
// v4의 장면은 후보가 열이 넘어도 된다. 그 가운데 넷을 내 처지와 상대의 상태로 무게를 달아 뽑는다(engine/events/pool.js). 맨 끝의 물러설 길은 늘 남고 비슷한 결은 하나만다. 고른 적 있는 길은 다음에 덜 나온다
function trimTo(P, c, ev, all, cap, out9) {
  const got = LIFE.POOL.choose(P, c.n, 'v4:' + ev, all.map(o => { const t = fill(c, o.t); return { id: o.to, t, k: o === out9 ? '거절' : LIFE.POOL.kindOf(t), loose: true, base: !o.cond, core: o === out9, w: o.cond ? 2.2 : 1 }; }), { max: cap });
  const idx = got.map(x => x.i); for (let i = 0; i < all.length && idx.length < Math.min(4, cap); i++) if (!idx.includes(i)) idx.push(i); /* 비슷한 결을 덜어 내다 넷이 안 되면 덜어 낸 것을 도로 넣는다. 최소 넷이다(2026-12-31 사용자) */
  return idx.sort((a, b) => a - b).map(i => all[i]);
}
function drawn(P, c, ev, all, cap) {
  const h = o => LIFE.SITU.hash(`${P.seed || P.name}|${ev}|${o.to}`), tied = o => /(^|[,&])(fs_[a-z_]+:|련사람|내가련주|내가교주)/.test(o.cond || ''), mine = all.filter(tied)[0] /* 앞에서 겪은 일이나 내 자리로 열린 길은 빠지지 않는다 */ || all.filter(o => o.cond).sort((a, b) => h(b) - h(a))[0];
  const got = LIFE.POOL.choose(P, c.n, 'pool:' + ev, all.map(o => { const t = fill(c, o.t), out = EXITS.includes(o.to); return { id: o.to, t, k: out ? '거절' : LIFE.POOL.kindOf(t), loose: true, base: !o.cond, core: out || o === mine, w: o.cond ? 1.7 : 1 }; }), { max: cap });
  return got.length >= 2 ? got.map(x => all[x.i]) : all.slice(0, cap);
}
function* run0(P, c, src, { id, ev, title, bg = null, here = false, pre = null, full = false }) { // here: 첫 줄이 서술이어도 그 사람이 처음부터 서 있다
  const i = I(), n = c.n, { out, label } = P.walks && LIFE.MORE ? LIFE.MORE.of(src) : parse(src), log = (t, k, sp) => { const n0 = P.card ? P.card.lines.length : 0; i.say(P, i.OWN + t, k || 'bond', P.month); const l = P.card && P.card.lines, x = l && l.length > n0 && l[l.length - 1]; if (x && sp) x._sp = 1; /* 이름을 앞세운 말. 결과 창이 그 사람의 말로 묶는다 */ if (P.auto || P.quietSkip && !full) return; if (x) x._tt = 1; /* 장면에서 이미 읽은 글. 결과창과 「그동안」에 다시 싣지 않는다 */ }; // 대본의 낱말은 쓴 그대로 남긴다(산채 사람의 생에서도 화산의 산문은 산문이다)
  log(title, c.e && c.e.small ? 'bond' : 'big');
  let k = 0, beats = [], first = true, guard = 0; const picks = [];
  // 처음 만난 사람은 글에 이름이 나올 때까지 이름표가 ???다(docs/rules/events.md E9). 대본 어디에도 이름을 밝히는 말이 없으면 가리지 않는다
  let hid = !!(n && c.e && c.e.first === true && out.some(b => (b.k === 'nar' || b.k === 'say') && b.t.includes(n.name)));
  const veil = c.e && c.e.v4 ? LV.veil(P, out, c.e) : null; // v4의 장면은 거기 나오는 사람 모두에게 같은 규칙을 댄다
  if (pre) { beats.push({ t: pre }); log(pre); } // 먼 길을 나선 까닭
  const seg = (opts, end) => { const q = { id, ev, title, full, at: c.at || null, npc: n, beast: c.e && c.e.beast ? fill(c, c.e.beast) : undefined /* 말없이 서 있는 짐승(ui/beastart.js) */, first, here, end: !!end, bg, bond: c.dBond, beats, opts: opts ? opts.map(o => fill(c, o.t)) : null, go: opts ? opts.map(o => o.to) : null /* 갈래 이름(engine/events/selfact.js) */, need: opts ? LV.needs(out, label, opts) : false /* 사건이 이 답을 기다린다(v4/four.js) */ }; beats = []; first = false; c.dBond = 0; return { talk: q }; };
  const jump = t => { if (t === '끝') return out.length; if (label[t] == null) throw Error(`대본 갈래 없음: ${id} ${ev} ${t}`); return label[t]; };
  while (k < out.length && guard++ < 900) {
    let x = out[k++];
    if (x.alt) { const g = [x]; while (out[k] && out[k].alt === x.alt) g.push(out[k++]); x = LIFE.DRAW ? LIFE.DRAW.lead(P, c, g, test) : g.find(q => !q.cond || test(c, q.cond)); if (!x) continue; }
    if (x.cond && !test(c, x.cond)) continue;
    if (x.k === 'nar') { let t = fill(c, x.t); if (P.walks && LIFE.LATER) { t = LIFE.LATER.time(P, t, 'bond'); if (t === '') continue; } /* 아직 오지 않은 철의 뒷말(v4/later.js) */ if (hid && t.includes(n.name)) hid = false; if (veil) veil.hear(t); beats.push({ t }); log(t); }
    else if (x.k === 'say') { const t = fill(c, x.t), me = x.who === '나'; let who = fill(c, x.who); if (hid && t.includes(n.name)) hid = false; if (hid && who === n.name) who = '???'; const nm = who; if (veil) { veil.hear(t); if (!me && veil.hid(who)) who = '???'; } beats.push({ who: me ? myName(P) : who, nm: nm === who ? undefined : nm /* 이름은 가려도 얼굴은 그 사람이다 */, me, lead: !!n && (nm === n.name || nm === '???') /* 통성명하기 전의 얼굴 */, dir: fill(c, x.dir), t }); log(`${me ? myName(P) : who}${x.dir ? `, ${fill(c, x.dir)}` : ''}. "${t}"`, null, 1); }
    else if (x.k === 'bg') { bg = x.bg; beats.push({ bg }); }
    else if (x.k === 'go') k = jump(x.to);
    else if (x.k === 'fx') yield* apply(P, c, x.fx);
    else if (x.k === 'fight') {
      if (!LIFE.AUTO.delegated(P)) yield seg(null, true); first = true; P._sceneBg = bg; // 싸움 화면이 장면의 자리를 이어받는다(v2/index.html openBout)
      if (x.vil) {
        // 「함께」면 그 사람이 곁에 서고, 「흉적」이면 그 사람은 다른 일을 하는 중이라 이 싸움에 없다
        const comp = P.comp; let r; if (x.ally) P._withId = n.id; else { P._soloId = n.id; if (comp === n.id) P.comp = null; }
        try { r = yield* i.fight(P, c.vil, Object.assign({ scene: true, noGap: true, noAfter: true } /* 산 채로 잡는 싸움이다 */, x.ally ? { boutAlly: { who: n, k: 'bond' }, ally: true, pMul: 1.3 } : {})); }
        finally { delete P._sceneBg; delete P._withId; delete P._soloId; if (!x.ally && comp === n.id && P.comp == null) P.comp = comp; } if (!P.alive) return picks;
        if (x.ally && LIFE.GROW) npcFought(P, c, !!(r && r.win)); if (!LIFE.AUTO.delegated(P)) yield seg(null); c.hurt = P.hurt || 0; k = jump(r && r.win ? x.to : x.no); continue; }
      const r = yield* i.fight(P, n, Object.assign({ spar: !x.real, lethal: x.real, scene: true, noGap: true, noSpare: !x.die /* 대본에 죽은 뒤의 갈래가 없으면 상대는 산다. 따로 묻지 않는다(2026-12-27) */ }, c.fightOpt)); if (!P.alive) return picks;
      if (n.alive === false && !x.die && c.fightOpt) { c.dead = true; return picks; } // 용봉지회는 부른 쪽이 맺는다
      here = n.alive !== false; /* 방금 맞붙은 사람은 싸움 뒤 첫 줄부터 그 자리에 서 있다 */
      if (!LIFE.AUTO.delegated(P)) yield seg(null); // 싸움 끝(쓰러진 상대를 어떻게 할지)의 결과창에 다음 갈래의 글이 먼저 딸려 나오지 않게 여기서 한 번 끊는다
      delete P._sceneBg; c.hurt = P.hurt || 0; if (n.alive === false) { c.dead = true; if (x.die) { k = jump(x.die); continue; } const t = `${J(n.name, '은는')} 다시 일어나지 않았다. 나는 한참 뒤에야 손을 내렸다.`; beats.push({ t }); log(t); break; }
      k = jump(r && r.win ? x.to : x.no);
    } else if (x.k === 'ask') {
      const out9 = x.opts.filter(o => !o.cond).pop(), cap = full ? Math.min(6, LIFE.POOL ? LIFE.POOL.MAX : 6) : LIFE.POOL && LIFE.POOL.SAME ? LIFE.POOL.MAX : 4 /* 전체 화면은 여섯까지(docs/rules/README.md C8). v4도 여섯까지 */, all = x.opts.filter(o => (!o.cond || test(c, o.cond)) && (!(c.e && c.e.v4) || o.ck /* 재주로 해 보는 일은 돈으로 막지 않는다. 진 값은 진 뒤에 치른다 */ || o === out9 /* 물러설 길은 늘 열어 둔다 */ || costOf(c, out, label, o.to) <= (P.wealth || 0))), os = c.e && c.e.pool && all.length > cap && LIFE.POOL ? drawn(P, c, ev, all, cap) : all.length > cap && c.e && c.e.v4 ? trimTo(P, c, ev, all, cap, out9) : all.slice(0, cap); if (!os.length) continue;
      let a = LIFE.AUTO.delegated(P) ? LIFE.autoPick(P, os.map(o => [fill(c, o.t), '']), P.R) : yield seg(os);
      if (a === 'cut') { /* 내 성정대로 해서 장면이 여기서 끝났다(v4/four.js) */ if (P.alive && !LIFE.AUTO.delegated(P)) yield seg(null, true); return picks; } if (!Number.isInteger(a) || a < 0 || a >= os.length) a = Math.floor(P.R() * os.length);
      const o = os[a]; picks.push(x.opts.indexOf(o)); if (c.e && c.e.onGo) c.e.onGo(o.to); log('▸ ' + fill(c, o.t), 'pick');
      P._drawn = true; // 대본에는 결과마다 제 글이 있다(engine/cultivation/bodylog.js)
      k = jump(o.ck && !(LIFE.CALL && LIFE.CALL.SK[o.ck[0]] ? (a, b, d, l) => LIFE.CALL.check(P, a, b, d, l) : (a, b, d, l) => i.check(P, a, b, d, l))(o.ck[0], o.ck[1], (n ? (n.bond || 0) / 8 : 0) + (n && LIFE.BORN ? LIFE.BORN.check(P, n, o.ck[0]) : 0) + (c.ckMod || 0), o.t).ok ? o.no : o.to); P._drawn = false;
    }
  }
  if (!LIFE.AUTO.delegated(P)) yield seg(null, true);
  return picks;
}
// 아직 모르는 사람의 이름은 글이나 말에 그 이름이 나올 때까지 ???로 둔다(docs/rules/README.md C4). 한 번 안 이름은 다음 장면에도 이어진다(P.scn.know). 대본 어디에도 이름을 밝히는 곳이 없으면(「국수 할멈」처럼 부르는 말뿐이면) 가리지 않는다
LV.names = nm => { const w = nm.split(' '), l = [nm]; if (w.length === 2) { if (w[0].length === 1) l.push(w[0] + '가요', w[0] + '가라', w[0] + '가네', w[0] + '씨', w[0] + ' 씨'); } else if (nm.length === 3) l.push(nm.slice(1)); return l; };
// 부르는 말뿐인 사람(좌판 주인, 서고 지기)은 가릴 이름이 없다. 부름글이 이름을 부르면 나도 아는 사람이다
LV.calls = (w, e) => / (할멈|주인|지기)$/.test(w) || !!(e && e.call) && LV.names(w).some(x => e.call.includes(x));
// 서술이 이름을 먼저 부르면 나는 그 사람을 알고 있던 것이다(「연두가 내 어깨를 건드렸다」). 이름을 밝히는 서술(「연두의 아버지 여 씨였다」)만 소개로 친다. 낯선 사람은 제 입으로 이름을 대게 쓴다
// 물음의 길마다 답(out:)이 있으면 사건이 그 답으로 다음 자리를 정한다. 답 없이 맺으면 안 된다
LV.needs = (out, label, opts) => opts.length > 1 && opts.every(o => { for (let j = (label[o.to] ?? out.length) + 1; j < out.length && out[j].k !== 'label' && out[j].k !== 'ask'; j++) if (out[j].k === 'fx' && out[j].fx.out) return true; return false; });
const knownBy = (out, w) => { const l = LV.names(w), has = t => l.some(x => t.includes(x)), intro = t => l.some(x => new RegExp(x + '(이었|였|이라|라고|라는|이다|다\\.)').test(t)); let trunk = false, seg = null, told = false; for (const b of out) { if (b.k === 'label') { if (seg === null) trunk = told; seg = b; told = trunk; continue; } if ((b.k !== 'nar' && b.k !== 'say') || told || !has(b.t)) continue; if (b.k === 'nar' && !intro(b.t)) return true; told = true; } return false; };
LV.veil = (P, out, e) => { const T = P.scn = P.scn || { done: {}, live: null, tags: [], last: 0 }, know = T.know = T.know || [], said = out.filter(b => b.k === 'nar' || b.k === 'say').map(b => b.t).join('\n'), who = [...new Set(out.filter(b => b.k === 'say').map(b => b.who))].filter(w => w !== '나' && w !== '???' && !/^\{/.test(w) && !/^(아버지|어머니)$/.test(w) && LV.names(w).some(x => said.includes(x)) && !LV.calls(w, e) && !knownBy(out, w));
  return { hear: t => { for (const w of who) if (!know.includes(w) && LV.names(w).some(x => t.includes(x))) know.push(w); }, hid: w => who.includes(w) && !know.includes(w) && !((LIFE.SIDE && LIFE.SIDE.byName(P, w) || {}).rels || []).length /* 이미 아는 사이 */ }; };
// 주연 이야기가 아닌 자리(용봉지회)도 같은 대본으로 돌린다. vars는 글에 넣을 이름({foe}…), tags는 조건으로 쓸 낱말. 대본이 ~ out:낱말 로 남긴 결말을 돌려준다
LV.script = function* (P, e, { n = null, vars = {}, tags = [], ckMod = 0, fightOpt = {}, full = null, call = null, at = null /* 장면이 벌어지는 고을. 사는 곳과 다를 때 */, vil = null /* 「! 흉적」으로 싸우는 상대 */ } = {}) {
  const c = ctx(P, n && n.v2id && PERSON[n.v2id] ? n.v2id : null, n); Object.assign(c, { e, vars, tags: new Set(tags), ckMod, fightOpt, dBond: 0, call, at, vil });
  yield* run(P, c, e, { id: 'scene', ev: e.id, title: fill(c, e.t), bg: e.bg, full: full == null ? !!e.full : full });
  return c.dead ? '죽음' : c.out || null;
};
})(typeof window !== 'undefined' ? window : globalThis);
