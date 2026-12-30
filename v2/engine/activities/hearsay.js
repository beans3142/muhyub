// 땅에서 난 일이 나에게 닿는 길(2026-12-26). 자료 G.HEAR(v2/data/hearsay.js와 v2/data/hear/*.js), 땅은 v2/engine/world/land.js와 site.js, 설계 docs/design/world/land.md.
//  - 소문의 속은 그 자리에 정말 누가 사는지가 정한다. 불 켜진 빈터에 유민이 살면 유민 이야기, 도적이 살면 도적 이야기다. 따로 뽑지 않는다
//  - 내 경지와 직책과 이름값이 들리는 거리와 크기를 정한다. 작은 일은 큰 사람에게 묻지 않고 아랫사람이 다녀온다
//  - 문파는 남의 산 밑에 사람을 보내지 않는다. 제 산 밑과 임자 없는 곳만이다
//  - 결말은 땅에 남는다. 마을 형편이 바뀌고, 험한 자리가 비고, 몇 해 뒤 소식이 온다
(function (G) {
'use strict';
const LIFE = G.LIFE, LV = LIFE && LIFE.LEV, A = LIFE && LIFE.LAND, R = LIFE && LIFE.REACH, D = G.LAND; if (!LV || !A || !A.dwell || !G.HEAR) return;
const I = () => LIFE._in, H = LIFE.HEAR = { list: G.HEAR }, BY = {}; for (const s of H.list) BY[s.id] = s;
const GAP = 1, P_YEAR = 0.6, place = id => G.PLACES2[id];
const st = P => { const T = P.v2.hear = P.v2.hear || { done: {}, last: -99, due: [], log: [] }; return T; };
const busy = P => !!(P.jail || P.captivity || P.closed || P.plan === '폐관' || P.hurt >= 2 || P.chain && !P.chain.paused);
const seatOf = (P, id) => (A.seed(P).seats[id] || [])[0] || null, my = P => P.member && !P.flags.ronin ? P.member.fid : null;
const fame = P => LIFE.stageOf ? LIFE.stageOf(Math.max(P.fame || 0, P.infamy || 0)) : 0, rank = P => P.member && (I().isHead(P) ? 6 : P.member.rank || 0) || (P.force ? 5 : 0);
// 나에게 들리는 크기. 1 마을의 일, 2 고을의 일, 3 지방의 일
H.tier = P => { const lv = LIFE.rangeLevel(P); return lv >= 3 ? 3 : lv === 2 || P.realm >= 2 || rank(P) >= 2 ? 2 : 1; }; // 활동 범위와 같은 자로 잰다(engine/life.js rangeLevel)
const under = P => P.realm >= 5 || rank(P) >= 5; // 마을 일에 몸소 나서지 않는 사람
const HELP = ['제자', '수하', '사제', '사매', '자식', '동생', '의동생', '동료', '벗', '의형제'];
const helper = P => (P.bonds || []).filter(b => b.alive !== false && !b.captive && !b.missing && !b.gone && (b.age || 0) >= 16 && (b.age || 0) <= 45 && (b.realm || 0) >= 1 && (b.bond || 0) >= 25 && (b.rels || []).some(r => HELP.includes(r)) && ((b.rels || []).some(r => ['제자', '수하', '사제', '사매'].includes(r)) || b.home === P.place)).sort((a, b) => HELP.findIndex(r => a.rels.includes(r)) - HELP.findIndex(r => b.rels.includes(r)) || b.bond - a.bond)[0] || null;
const elder = P => { const b = (P.bonds || []).find(x => x.alive !== false && !x.gone && (x.rels || []).includes('스승')); return b ? b.name + (b.name.length > 3 ? '' : '') : '사문 어른'; };
const ordered = P => { const f = my(P) && LIFE.facDef(my(P)); return !!f && f.t === '정' && ['sect', 'clan'].includes(f.lad) && P.age >= 16 && P.realm >= 1 && rank(P) <= 3 && P.member.disc !== '속가제자' && P.place === f.at; };

// ---------- 어디의 무슨 일인가 ----------
const mineLand = (P, town) => { const s = seatOf(P, town), f = my(P); return !s || s.id === f || s.t !== '정' && (s.prestige || 0) < 3; }; // 남의 큰 문파가 앉은 산 밑은 그 문파의 일이다
function spots(P, s) { // 이 이야기가 날 수 있는 자리 [{town, vil, w, truth, x}]
  const M = A.map(), inn = LIFE.indoors(P), far = inn ? 18 : LIFE.WHEN ? LIFE.WHEN.reach(P, '부탁') : Math.min(60, R.mine(P)), out = [], put = o => out.push(o);
  const towns = Object.keys(M.at).filter(id => (R.dist(id, P.place) <= far || !inn && LIFE.SPHERE && P.age >= 17 && LIFE.SPHERE.tieAt(P, id) && R.dist(id, P.place) <= far * 2.5) && mineLand(P, id));
  if (s.by) { const dw = A.dwell(P); for (const id of towns) for (const w of M.at[id].wild) { const x = dw[w], W = M.wild[w], t = x ? s.by[x.k] : s.by.빈자리; if (!t || s.wild && !s.wild.includes(W.kind)) continue; const v = x && x.vil || M.at[id].vil[0]; if (!v) continue; const V = A.vil(P, v); if (s.fit && !s.fit(P, V, x, W)) continue; put({ town: id, vil: v, w, truth: t, x }); } }
  else if (s.site) for (const id of towns) { if (id !== P.place && !s.road) continue; if (D.SITE[s.site].in === '마을') { for (const v of M.at[id].vil) if (A.has(P, v, s.site)) put({ town: id, vil: v, site: s.site, sat: v, truth: s.truth ? pickT(P, s, v) : null }); continue; } if (!A.has(P, id, s.site)) continue; put({ town: id, vil: M.at[id].vil[0], site: s.site, truth: s.truth ? pickT(P, s, id) : null }); }
  else if (s.free) { const f = D.FREE[s.free]; if (!inn && (R.dist(f.at[0], P.place) <= (LIFE.WHEN ? LIFE.WHEN.reach(P, '부탁') * 1.4 : Math.max(70, R.mine(P))) || P.plan === '강호 유람' && R.dist(f.at[0], P.place) <= 140)) put({ town: f.at[0], vil: M.at[f.at[0]].vil[0], free: s.free, truth: s.truth ? pickT(P, s, s.free) : null }); }
  return out;
}
const pickT = (P, s, k) => { if (!s.truth) return null; const l = s.truth, sum = l.reduce((a, x) => a + x[1], 0); let r = A.hash(`${(P.world.v2 && P.world.v2.seed) || P.seed}|${s.id}|${k}|속`) * sum; for (const x of l) if ((r -= x[1]) < 0) return x[0]; return l[0][0]; };
H.spots = spots;
const okStory = (P, s, T) => T.done[s.id] == null && s.tier <= H.tier(P) && !(s.max && (P.realm > s.max)) && P.age >= (s.age || 15) && (!s.min || P.realm >= s.min) && (!LIFE.indoors(P) || s.comes || s.order && ordered(P)) && (!s.if || s.if(P));

// 같은 해에 다른 줄의 일이 있으면 두 달 넘게 벌려 놓는다
H.month = function (P, last) { const m0 = Math.max(P.month || 1, 2), used = P.v2.queue.filter(q => q.y === P.year && q.mo).map(q => q.mo), all = []; for (let m = m0; m <= last; m++) all.push(m); const ok = all.filter(m => used.every(u => Math.abs(u - m) >= 2)), l = ok.length ? ok : all; return l.length ? l[Math.floor(P.R() * l.length)] : last; };
H.year = function (P) {
  if (!P.v2 || !P.alive || !P.world || !P.world.v2 || !place(P.place)) return; const T = st(P);
  after(P, T); if (P.v2.queue.some(q => q.k === 'hear')) return;
  if (childhood(P, T)) return;
  if (march(P, T)) return;
  if (P.age < 15 || busy(P) || P.year - T.last < GAP || P.v2.queue.some(q => q.k === 'side') || LIFE.DIR && LIFE.DIR.tale(P) || P.R() > P_YEAR) return;
  const l = []; for (const s of H.list) { if (s.home || s.march || s.sit || s.front || s.house || s.news || s.fall || !okStory(P, s, T)) continue; const x = spots(P, s); if (x.length) l.push([s, x[Math.floor(P.R() * x.length)]]); } if (!l.length) return;
  l.sort((a, b) => b[0].tier - a[0].tier); const top = l.filter(x => x[0].tier === l[0][0].tier || P.R() < 0.55), cur = P.v2.town && P.v2.town.cur, wt = x => (x[1].town === P.place ? 1.6 : 1) * (cur && cur.wid && x[1].w === cur.wid ? 3 : 1); let r = P.R() * top.reduce((a, x) => a + wt(x), 0), hit = top[0]; for (const x of top) if ((r -= wt(x)) < 0) { hit = x; break; } const [s, x] = hit; // 내가 사는 고을의 일이 먼저다
  // 마을 일에 몸소 나서지 않는 사람은 아랫사람이 다녀온 말만 듣는다
  if (s.tier === 1 && under(P)) { const h = helper(P); T.done[s.id] = P.year; if (h && s.sent) { const L = open(P, s, x, h); settle(P, T, s, L, '맡김'); } return; }
  P.v2.queue.push({ k: 'hear', id: s.id, at: { town: x.town, vil: x.vil, w: x.w || null, site: x.site || null, sat: x.sat || null, free: x.free || null, truth: x.truth }, y: P.year, mo: s.mo ? Math.max(s.mo, (P.month || 1) + 1) : H.month(P, 12) });
};

// ---------- 사람과 이름 ----------
// 임자 없는 곳에 젊은 제자를 보낼 만한 가까운 정파. 내 문파는 뺀다
const rival = (P, town) => { const f = my(P), l = (G.FACTIONS || []).filter(x => x.t === '정' && (x.prestige || 0) >= 2 && x.id !== f && x.at && place(x.at) && ['sect', 'clan'].includes(x.lad) && I().factionAlive(P, x.id)).sort((a, b) => R.dist(a.at, town) - R.dist(b.at, town)); return l[0] ? l[0].n : '근처 문파'; };
function open(P, s, x, help) {
  const M = A.map(), V = x.vil ? A.vil(P, x.vil) : null, W = x.w ? M.wild[x.w] : null, S = x.site ? A.site(P, x.sat || x.town, x.site) : null, p = place(x.town), f = my(P), F = f && LIFE.facDef(f), d = x.w && A.dwell(P)[x.w];
  const nm = (k, l) => l[Math.floor(A.hash(`${P.seed}|${s.id}|${x.town}|${k}`) * l.length)], hold = V && V.hold;
  let man = (s.name || (V && V.man.n)) || nm('사람', D.SUR) + '씨'; if (!s.name) { const D0 = new Set((P.bonds || []).filter(b => b.folk && b.alive === false).map(b => b.name)); if (D0.has(man)) { const l = D.SUR.filter(x => !D0.has(x + '씨')); if (l.length) man = nm('다른 사람', l) + '씨'; } } /* 죽은 이웃과 같은 이름으로 나오지 않게 */
  const vars = { man, v: V ? V.n : p.n, town: p.n, w: W ? W.n : x.free || p.n, ruin: (W && W.why || '오래전에 사람이 떠난 자리다').replace(/(이다|(?<=[자리터])다)$/, '입니다').replace(/([가-힣])다$/, (m, c) => c === '니' ? m : c + '습니다') /* 말 속에 들어가므로 높임말로 */, head: V ? V.head.n : '촌장', hold: hold ? hold.n : '근처 흑도', good: V ? V.good : '곡식', help: help ? help.name : '', up: elder(P), fac: F ? F.n : '', site: S ? S.name : '', own: S && S.run ? S.run.n : '', by: S && S.by ? S.by.n : '', gang: d && d.n || '산적 패', riv: rival(P, x.town) };
  const tags = [x.truth, x.free].filter(Boolean); if (help) tags.push('맡길사람'); if (V) tags.push('성격:' + V.temper, V.temper); if (V && V.guan >= 2) tags.push('관가까움'); if (hold && hold.fid && hold.fid === f) tags.push('내사문'); if (hold) tags.push('임자');
  if (rank(P) >= 4) tags.push('윗사람'); if ((P.wealth || 0) >= 100) tags.push('부자'); if (F) tags.push(F.t === '정' ? '정파사람' : F.t === '마' ? '교인' : '사파사람'); else tags.push('홀몸'); if (S && S.by) tags.push('뒷배'); if (P.sex === 'f') tags.push('여인'); const K = LIFE.MEANS || {}; try { if (K.doc && K.doc({ P, me: {}, cast: {}, label: {} })) tags.push('의술'); } catch (e) { /* 능력 표가 없으면 넘어간다 */ }
  return { id: s.id, y: P.year, truth: x.truth, vil: x.vil, w: x.w, town: x.town, vars, tags, man, help: help ? help.id : null };
}
const HEADS = [['E01_n4', 64], ['E01_n5', 58]]; // 촌장은 마을마다 한 얼굴이다. 어려운 일을 말하는 자리라 웃는 그림은 뺀다
function person(P, s, k, L) { // k: man 말하는 사람, foe 마주 서는 사람
  if (k === 'man' && L.nid != null) return (P.bonds || []).find(b => b.id === L.nid) || null; // 내 제자의 일이면 그 제자가 말한다
  const X = k === 'man' && L.as || {}; // 문파의 주인처럼 세계에 이미 있는 사람
  const T = st(P), d = k === 'foe' ? s.foe && (s.foe[L.truth] || s.foe.늘) : null, key = `${s.id}:${k}`; if (k === 'foe' && !d) return null; T.n = T.n || {}; const role = d ? d[0] : L.house && X.n ? `${L.vars.house}의 ${s.house && s.house.man === '제자' ? '제자' : '주인'}` : s.man, realm = d ? d[1] : X.realm != null ? X.realm : s.realm || 0;
  const folk = !d && (P.bonds || []).find(b => b.folk && b.alive !== false && b.vil === L.vil && b.name === L.man); if (folk) return folk; // 난 마을의 아는 얼굴이면 그 사람이다
  const n = I().makeNpc(P, role, [0, 0], { name: d ? (d[2] || L.vars.fo || D.SUR[Math.floor(A.hash(key + P.seed) * D.SUR.length)] + '씨') : L.man, sex: d ? d[3] || 'm' : X.sex || s.sex || 'm', age: d ? d[4] || 34 : X.age || s.old || 38, martial: realm > 0 });
  Object.assign(n, { name: d ? d[2] || n.name : L.man, realm, martial: realm > 0, fid: null, title: null }); if (s.face && !d) n.face = s.face; if ((s.sit || (s.front || s.fall) && s.man === '촌장') && !d) { const h = HEADS[Math.floor(A.hash(`${P.seed}|촌장|${L.vil}`) * HEADS.length)]; n.face = h[0]; n.age = h[1]; } return n;
}
const obj = (s, k) => s['_' + k] || (s['_' + k] = { id: s.id + ':' + k, t: s.t, play: s[k], bg: s.bg ? s.bg : null, pool: s.front || s.house || s.news || s.fall ? 1 : 0 /* 길이 넷보다 많으면 처지로 여는 길과 물러설 길을 섞어 뽑는다 */ });
const bgOf = (P, s, L, k) => k !== 'hear' && L.w ? D.WILD[A.map().wild[L.w].kind].bg : s.bg || (L.vil ? A.vil(P, L.vil).bg : null);
// 대본의 「! 흉적」이 부르는 상대. 자료의 vil: [신분, 이름, 경지, 나이, 그림, 남다른 힘]. 남다른 힘은 만들어 놓은 상대에 덮어쓴다(예: { v2id, stage: 0 } 이름난 사람 본인이고 초입만큼 싸운다). 싸움이 없는 대본이면 만들지 않는다
function foeOf(P, s, k) { const v = s.vil; if (!v || !/^!\s*(흉적|함께)/m.test(s[k] || '')) return null; const n = I().makeNpc(P, v[0], [0, 0], { name: v[1], sex: 'm', age: v[3], martial: true }); return Object.assign(n, { name: v[1], realm: v[2], martial: true, fid: null, title: null, face: v[4] }, v[5] || {}, (v[5] || {}).now ? nowOf(P, v[5].v2id) : {}); }
// 그해의 경지로 선다(vil의 now: 1). 세계가 자라게 한 사람은 해마다 세다
const nowOf = (P, id) => { const c = LIFE.GROW.cellAt(P.world && P.world.v2, id, P.year); return { realm: Math.floor(c / 3), stage: c % 3 }; };
const play = function* (P, s, L, k, n) { const e = Object.assign({}, obj(s, k), { bg: bgOf(P, s, L, k) }); return yield* LV.script(P, e, Object.assign({ n, vars: L.vars, tags: L.tags, at: L.town && L.town !== P.place ? L.town : null, vil: foeOf(P, s, k) }, s.rough && k !== 'hear' ? { fightOpt: { spar: false } } : {})); };

H.open = (P, s) => okStory(P, s, st(P)) && !busy(P); // 고을의 사정이 장면을 내도 되나(v2/engine/world/townyear.js)
H.scene = function* (P, q, mo) {
  const s = BY[q.id], T = st(P); if (!s || !P.alive || T.done[s.id] != null) return;
  if (q.vars && !q.vars.gate) q.vars.gate = '산문'; // 예전 저장
  if (s.home || s.march || s.sit || s.front || s.house || s.news || s.fall) { if (busy(P) || LIFE.indoors(P) && !s.inn || s.sit && R.dist(q.at.town, P.place) > 60) return; P.month = mo; T.done[s.id] = P.year; const L = open(P, s, q.at, null); L.tags.push(...(q.tags || [])); Object.assign(L.vars, q.vars || {}); if (s.sit || s.front || s.house || s.news || s.fall) { if (q.as) { L.as = q.as; L.man = L.vars.man = q.as.n; } if (q.house) L.house = q.house; if (q.nid != null) { const b = (P.bonds || []).find(x => x.id === q.nid); if (!b || b.alive === false || b.gone) { delete T.done[s.id]; return; } L.nid = b.id; L.man = L.vars.man = b.name; } if (s.sit || s.man === '촌장') L.man = L.vars.man = L.vars.head; if (!s.stay && q.at.town !== P.place) I().say(P, `${place(q.at.town).n}까지 가 보았다.`, 'act', mo); } const m0 = person(P, s, 'man', L); const own = s.home && s.kid && !P.member; let out = yield* play(P, s, L, own ? 'kid' : 'hear', m0); if (own) L.own = true; if (P.alive && out === '감' && s.go) out = yield* play(P, s, L, 'go', person(P, s, 'foe', L) || m0); T.last = P.year; if (P.alive && out) settle(P, T, s, L, out); return; }
  if (busy(P) || !okStory(P, s, T) || !place(q.at.town) || q.y !== P.year) return; if (q.at.w && !A.dwell(P)[q.at.w] && !(s.by || {}).빈자리) return;
  const M = A.map(), help = helper(P), L = open(P, s, q.at, help), how = s.order && ordered(P) && (LIFE.indoors(P) || P.R() < 0.6) ? '명' : fame(P) >= 2 ? '청' : q.at.town === P.place ? '들름' : null; if (how) L.tags.push(how);
  if (LIFE.indoors(P) && how !== '명') return;
  P.month = mo; T.done[s.id] = T.last = P.year; T.log.push({ id: s.id, y: P.year, at: q.at.town, truth: L.truth });
  const tie = LIFE.SPHERE && R.dist(q.at.town, P.place) > Math.min(60, R.mine(P)) && LIFE.SPHERE.tieAt(P, q.at.town); if (tie) I().say(P, `${tie.n.name}의 얼굴을 볼 겸 ${place(q.at.town).n}까지 걸음을 했다.`, 'act', mo); // 먼 고을의 일은 그곳에 사는 사람을 보러 간 길에 만난다
  const man = person(P, s, 'man', L); let out = yield* play(P, s, L, 'hear', man); if (!P.alive) return;
  if (out === '감' && s.go) { const foe = person(P, s, 'foe', L); out = yield* play(P, s, L, 'go', foe || man); if (P.alive && out === '깊이' && s.deep) out = yield* play(P, s, L, 'deep', null); }
  if (P.alive && out) settle(P, T, s, L, out);
};
// 결말을 땅과 앞날에 적는다
function settle(P, T, s, L, out) {
  if (s.sit && LIFE.TOWN) LIFE.TOWN.done(P, s, out);  if (s.house && LIFE.SECTS) LIFE.SECTS.done(P, s, out, L); if (LIFE.TALE) { if (s.news) LIFE.TALE.done(P, s, out); else if (s.front || s.house) LIFE.TALE.put(P, s.id, out, L.town, 0, (s.front && s.front.by) || 'demon'); } if (s.front && LIFE.FRONT) LIFE.FRONT.done(P, s, out, L.town); if (s.fall && LIFE.FALL) LIFE.FALL.done(P, s, out); if (s.front && (s.fix || {})[out] && s.fix[out].mood && L.vil) A.change(P, L.vil, { mood: s.fix[out].mood });
  const log = T.log[T.log.length - 1]; if (log && log.id === s.id) log.out = out; const F = t => t && LV.fill({ P, vars: L.vars }, t), due = (y, t, o) => T.due.push(Object.assign({ y: P.year + y, t: F(t) }, o));
  if (out === '맡김') { const x = s.sent && (s.sent[L.truth] || s.sent.늘); if (x) due(1, x[0], { help: L.help, fx: x[1], vil: L.vil }); }
  else if (out === '흘림') { const x = s.pass && (s.pass[L.truth] || s.pass.늘); if (x) due(1, x, { fx: s.passFx || {}, vil: L.vil }); }
  else { const e = (L.own && s.kidEnd || s.end || {})[out]; if (e) { if (e[1] && L.vil) A.change(P, L.vil, { mood: e[1] }); if (e[3] && e[3].pill) { I().givePill(P, e[3].pill[0], null, null, { name: e[3].pill[1] }); } if (e[2]) due(e[0], e[2], { fx: e[3] && !e[3].pill ? e[3] : {}, home: !!s.home }); } }
  if (L.w && (s.clear || []).includes(out)) A.empty(P, L.w);
}
H.settle = settle;
function after(P, T) {
  if (P.captivity || P.jail || P.closed) return; const k = T.due.findIndex(x => x.y <= P.year); if (k < 0) return; const x = T.due.splice(k, 1)[0], b = x.help != null && (P.bonds || []).find(n => n.id === x.help); if (x.help != null && (!b || b.alive === false)) return;
  I().say(P, /\d/.test(x.t) ? x.t : '\u2063' + x.t /* 그곳 사람들의 뒷소식이라 내 소속의 말로 바꾸지 않는다 */, x.help != null ? 'bond' : 'world', P.month || 1); const f = x.fx || {}; if (f.gold) P.wealth = Math.max(0, (P.wealth || 0) + f.gold); if (f.fame) I().addFame(P, f.fame); if (f.bond && b) b.bond = Math.max(-100, Math.min(100, (b.bond || 0) + f.bond)); if (f.mood && x.vil) A.change(P, x.vil, { mood: f.mood }); if (f.align) P.align = (P.align || 0) + f.align;
}

// ---------- 고향의 큰 사정: 한 생에 하나. 아이 적에 겪고 어른이 되어 뒷일을 듣는다 ----------
// 난 마을의 일이 먼저다. 산문에 든 아이는 산문에서 겪는 대본(hear)으로, 마을 아이는 마을에서 겪는 대본(kid)으로 온다
H.home = function (P) {
  const at = P.birthHome || P.home, l0 = H.list.filter(s => s.home === at && (s.inn || !LIFE.indoors(P)) && !(s.name && (P.bonds || []).some(b => b.name === s.name)) /* 이미 아는 이름이 처음 보는 사람으로 나오지 않게 */), V = LIFE.VIL && LIFE.VIL.st(P), M = A.map().at[at], k = V && V.born && M ? M.vil.indexOf(V.born) : -1, l1 = l0.filter(s => (s.vil || 0) === k), l = l1.length ? l1 : l0; if (!l.length) return null;
  return l[Math.floor(A.hash(`${(P.world.v2 && P.world.v2.seed) || P.seed}|고향|${P.seed}`) * l.length)];
};
function childhood(P, T) {
  if (T.home != null || P.age < 8 || P.age > 13 || P.place !== P.home || P.birthHome && P.place !== P.birthHome || busy(P)) return false; const s = H.home(P); if (!s || P.age < 9 + Math.floor(A.hash(`${P.seed}|고향나이`) * 4)) return false; // 아홉에서 열둘 사이
  if (s.inn && !s.kid && !P.member) return false;
  T.home = P.year; T.homeId = s.id; P.v2.queue.push({ k: 'hear', id: s.id, at: { town: P.home, vil: A.map().at[P.home].vil[s.vil || 0], truth: pickT(P, s, 'home') }, y: P.year, mo: s.mo || Math.min(11, Math.max(3, (P.month || 1) + 1)) }); return true;
}

// ---------- 큰 무리가 지나는 길 ----------
// 싸우러 가는 쪽의 본산에서 전선까지 길을 따라, 길가 고을이 겪는 일. 전선 바로 곁은 v2.js의 civilScene이 맡는다
const ARMY = ['demon', 'heishui', 'sado', 'tiexue', 'huashan', 'shaolin', 'kunlun', 'wudang', 'namgung', 'emei'], NEAR = 13; // 길에서 이만큼 안에 있는 고을까지 소식과 사람이 번진다
A.marchOn = function (P) { const X = P.world && P.world.v2; if (!X) return null; for (const f of ARMY) { const to = R.front(P, f), F = LIFE.facDef(f); if (!to || !F || !place(to) || !place(F.at)) continue; const way = A.road(F.at, to), k = way.slice(1).some(id => R.dist(id, P.place) <= NEAR); if (k && R.dist(to, P.place) > 22 && F.at !== P.place) return { fid: f, n: F.n, t: F.t, from: F.at, to, way, k }; } return null; };
function march(P, T) {
  const m = A.marchOn(P); if (!m) { T.mv = null; return false; } const key = m.fid + m.to; T.mvd = T.mvd || {}; for (const v of A.map().at[P.place].vil) if (T.mv !== key) A.change(P, v, { mood: -1 });
  const l = (G.HEAR_MARCH || {})[m.t === '정' ? '정' : '사'] || [], used = T.mvd.line || (T.mvd.line = {}); const t = l.find((x, i) => !used[m.t + i]); T.mv = key; const V = { army: m.n, where: place(P.place).n, to: place(m.to).n, from: place(m.from).n };
  if (t && !LIFE.indoors(P)) { used[m.t + l.indexOf(t)] = P.year; I().say(P, LV.fill({ P, vars: V }, t), 'world', P.month || 1); }
  const s = H.list.find(x => x.march && T.done[x.id] == null && x.march.includes(m.t === '정' ? '정' : '사') && P.age >= x.age && (!x.if || x.if(P, m))); if (!s || LIFE.indoors(P) || busy(P) || P.year - T.last < 1) return false;
  P.v2.queue.push({ k: 'hear', id: s.id, at: { town: P.place, vil: A.map().at[P.place].vil[0], truth: null }, vars: V, y: P.year, mo: Math.min(12, Math.max(3, (P.month || 1) + 1) + Math.floor(P.R() * 5)) }); return true;
}
})(typeof window !== 'undefined' ? window : globalThis);
