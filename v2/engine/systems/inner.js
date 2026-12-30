// 속(2026-12-26). 주인공이 지난 일을 떠올리고, 갈림길마다 까닭을 말하고, 떠난 사람과 끝을 맺고, 스승을 얻으면 어떤 제자인지 정한다. 자료 v2/data/inner.js, 설계 docs/design/world/village.md 「속」.
//  - 떠올리는 줄은 지난달 장면의 글에 닿는 낱말이 있을 때만 온다. 두 해에 하나를 넘지 않고, 같은 기억은 두 번까지다
//  - 까닭은 다섯 갈림길(길·문·스승·혼인·첫칼)에서 한 번씩 묻고, 그 대답이 여러 해 뒤에 되돌아온다
//  - 문을 닫고 있는 동안의 소식은 쌓아 두었다가 나온 날 한꺼번에 듣는다
(function (G) {
'use strict';
const LIFE = G.LIFE, LV = LIFE && LIFE.LEV; if (!LV || !G.INNER_WHY) return;
const N = LIFE.INNER = {}, I = () => LIFE._in, V = () => LIFE.VIL, has = (n, r) => ((n && n.rels) || []).includes(r), J = (a, b) => I().J(a, b);
const hash = (P, k) => LIFE.LAND.hash(`${P.seed}|속|${k}`), pick = (P, l, k) => l[Math.floor(hash(P, k) * l.length) % l.length];
const fac = id => id ? LIFE.facDef(id) : null, say = (P, t, c, mo) => I().say(P, t, c || 'act', mo || P.month || 1);
const fill = (P, t, v) => LV.fill({ P, fem: P.sex === 'f', vars: v || {} }, t);
const sex2 = s => s === 'f' ? 'f' : 'm';
const newSt = P => ({ why: {}, mem: {}, last: -9, eng: {}, held: [], lastW: -9, left: {}, day: 0, seen: { fid: P.member ? P.member.fid : null, tid: P.teacher ? P.teacher.id : null, sp: P.spouse ? P.spouse.id : null, kills: P.kills || 0, realm: P.realm || 0 }, late: P.age > 1 });
const st = N.st = P => P.v2 ? P.v2.inn || (P.v2.inn = newSt(P)) : null;
const shut = P => P.captivity ? '잡힘' : P.jail ? '옥' : P.closed || P.plan === '폐관' ? '폐관' : null;
const dead = (P, ...r) => (P.bonds || []).filter(b => b.alive === false && b.name && !b._foe && r.some(x => has(b, x)));

// ---------- 처지 ----------
function ctx(P, o = {}) {
  const d = dead(P, '형제자매').concat(dead(P, '의형제'), dead(P, '아버지', '어머니'))[0], name = d ? has(d, '아버지') ? '아버지' : has(d, '어머니') ? '어머니' : d.name : null, home = P.birthHome || P.home;
  const c = Object.assign({ dead: name, poor: (P.wealth || 0) < 20, town: G.INNER_TOWN[home] || null }, o); c.been = !!P.flags.leftSect; /* 그 산문에 이미 살아 본 사람은 궁금해서 떠난다고 하지 않는다 */ c.near = !!(o.at && home && LIFE.REACH.dist(o.at, home) <= 20); return c;
}
const vars = (c, n) => ({ dead: c.dead || '', town: c.town || '', n: n ? n.name : '', w: c.w || '', gate: c.gate || '', k: c.k || '' });
function* ask(P, key, c, n, mo) {
  const W = G.INNER_WHY[key], s = st(P); if (!W || s.why[key]) return; const l = W.l.filter(x => x[1](c)), l2 = l.length > 4 ? l.filter(x => x[0] !== '모름' && x[0] !== '갈데').slice(0, 3).concat(l.filter(x => x[0] === '모름' || x[0] === '갈데').slice(0, 1)) : l, v = vars(c, n), open = fill(P, W.open, v).trim();
  const i = yield { ask: W.ask, text: open, major: true, noVar: true, who: n || undefined, month: mo, options: l2.map(x => [fill(P, x[2], v), '']) }, x = l2[i] || l2[0];
  say(P, open, 'path', mo); say(P, `▸ ${fill(P, x[2], v)}`, 'pick', mo); say(P, fill(P, x[3], v), 'path', mo); s.last = P.year; s.why[key] = { k: x[0], y: P.year, back: fill(P, x[4], v), done: 0 };
}
// 성인식에서 길을 고른 바로 그날(engine/life.js pathEvents)
N.path = function* (P, act) {
  if (!P.v2 || act === 'stay') return; const s = st(P); if (s.why.길) return; const kind = { wander: '강호', black: '흑도', monk: '입문', exam: '과거', home: '집', other: '일' }[act] || '일'; if (kind === '집') return;
  const el = (P.bonds || []).filter(b => b.alive !== false && !b.apart && !b.missing && (b.folk === '말' && V() && V().here(P) === b.vil || has(b, '어머니') || has(b, '아버지') || has(b, '할머니'))), w = el.find(b => has(b, '어머니')) || el.find(b => has(b, '아버지')) || el[0];
  yield* ask(P, '길', ctx(P, { act: kind, w: !w ? '설거지하던 이웃' : has(w, '어머니') ? '어머니' : has(w, '아버지') ? '아버지' : w.name }), w || null, P.month);
};
const GATE = f => !f ? null : f.t === '관' ? '관' : f.lad === 'demon' || f.t === '마' ? '교' : f.lad === 'clan' ? '세가' : f.lad === 'sect' ? '산문' : ['info', 'gang', 'bandit', 'beggar', 'assassin', 'shadow', 'river'].includes(f.lad) ? '뒷골목' : f.lad === 'escort' ? '표국' : '산문';

// ---------- 어떤 제자인가 ----------
const DISC = G.INNER_DISC, opp = (a, b) => a && b && a !== b && ['정', '사', '마'].includes(a) && ['정', '사', '마'].includes(b);
N.disciple = function* (P, n) { // 스승을 모신 그 자리(engine/cultivation/talent.js scoutYear)
  if (!P.v2 || !n || n._disc) return; n._disc = P.year; const f = fac(n.fid), v = { n: n.name, f: f ? f.n : '' }, s = st(P);
  if (P.member) { if (P.member.fid !== n.fid) { say(P, fill(P, DISC.openMem, v), 'bond'); n.disc = '숨김'; s.hid = { id: n.id, y: P.year }; } return; }
  const lone = !f, can = f && !(fac(f.id).entry || {}).closed, o = lone ? (P.age >= 12 ? [['follow', DISC.follow], ['stay', DISC.stay]] : [['stay', DISC.stay]]) : [can ? ['join', DISC.join] : null, f.lad === 'sect' && f.t === '정' ? ['outer', DISC.outer] : null, ['secret', DISC.secret]].filter(Boolean); if (o.length < 2) { n.disc = lone ? '떠돌이' : '숨김'; return; }
  const text = fill(P, lone ? DISC.openLone : DISC.open, v), i = yield { ask: DISC.ask, text, who: n, major: true, noVar: true, options: o.map(x => [fill(P, x[1][0], v), x[1][1]]) }, k = (o[i] || o[0])[0], at = P.place;
  say(P, text, 'bond'); say(P, `▸ ${fill(P, DISC[k][0], v)}`, 'pick'); say(P, fill(P, DISC[k + 'S'], v), 'bond'); n.disc = { join: '입문', outer: '속가', secret: '숨김', follow: '따라감', stay: '떠돌이' }[k];
  if (k === 'join') { if (V()) yield* V().leave(P, '입문', f.n); I().join(P, f.id, `${n.name}의 제자로 `); }
  else if (k === 'outer') { I().join(P, f.id, `${n.name}의 손을 거쳐 `, 0, '속가제자', '속가'); if (P.place !== at) I().relocate(P, at); }
  else if (k === 'secret') s.hid = { id: n.id, y: P.year };
  else if (k === 'follow' && P.age >= 12) { if (V()) { yield* V().leave(P, '스승'); V().out(P); } n.home = P.place; }
};
const crossOf = P => { const t = P.teacher, f = t && fac(t.fid), m = P.member && fac(P.member.fid); return t && t.alive !== false && f && m && f.id !== m.id && opp(f.t, m.t) && !t._cross ? { n: t, o: m.n } : null; };

// ---------- 해마다 ----------
const Q = (P, o) => { if (!P.v2.queue.some(q => q.k === 'inner' && q.s === o.s && q.w === o.w)) P.v2.queue.push(Object.assign({ k: 'inner', y: P.year, mo: Math.min(12, Math.max(P.month || 1, 2) + 1 + Math.floor(P.R() * 7)) }, o)); };
N.year = function (P) {
  const s = st(P); if (!s || !P.alive) return; const e = s.seen, m = P.member, sh = shut(P);
  const fid = m ? m.fid : null, t = P.teacher && P.teacher.alive !== false ? P.teacher : null, sp = P.spouse && P.spouse.alive !== false ? P.spouse : null;
  // 새로 닿은 갈림길
  if (fid && fid !== e.fid && P.age >= 9 && !s.why.문) Q(P, { s: 'why', w: '문' });
  if (t && t.id !== e.tid && P.age >= 8) { if (!t._disc && !m && !(t.fid && t.fid === P.flags.leftSect) /* 내가 나온 문파의 스승은 이름을 올리겠느냐고 다시 묻지 않는다 */ && P.age >= 8 /* 문파 없는 스승도 묻는다: 따라갈지, 남을지 */) Q(P, { s: 'disc', id: t.id }); if (!s.why.스승) Q(P, { s: 'why', w: '스승', id: t.id }); }
  if (sp && sp.id !== e.sp && !s.why.혼인 && P.age >= 16) P.v2.queue.push({ k: 'inner', s: 'why', w: '혼인', id: sp.id, y: P.year, mo: 12 });
  if ((P.kills || 0) > 0 && !e.kills && !s.why.첫칼 && P.age >= 13) Q(P, { s: 'why', w: '첫칼' });
  const c = fid !== e.fid && crossOf(P); if (c) { c.n._cross = P.year; Q(P, { s: 'cross', id: c.n.id }); }
  if (s.hid && P.age >= 16 && P.year - s.hid.y >= 4 && !s.hid.seen && P.R() < 0.3) { const n = (P.bonds || []).find(b => b.id === s.hid.id); if (n && n.alive !== false && n.fid) { s.hid.seen = P.year; Q(P, { s: 'seen', id: n.id }); } }
  s.seen = { fid, tid: t ? t.id : e.tid, sp: sp ? sp.id : e.sp, kills: P.kills || 0, realm: P.realm || 0 };
  if (sh) return;
  engage(P, s); lastOf(P, s); leftOf(P, s);
};
// 기다린 혼약
function engage(P, s) {
  const l = (P.bonds || []).filter(b => has(b, '혼약')); for (const n of l) { const g = s.eng[n.id] = s.eng[n.id] || { y: P.year, n: 0 };
    if (n.alive === false || n.captive || n.missing) continue; const w = n.v2id ? 6 : 3; if (P.year - g.y < w + g.n * 2 || g.q === P.year) continue;
    if (g.n >= 2) { n.rels = n.rels.filter(r => r !== '혼약').concat('헤어진 사람'); n.bond = Math.min(n.bond || 0, 10); say(P, fill(P, G.INNER_ENGAGE.gone, { n: n.name }), 'love'); continue; }
    g.q = P.year; Q(P, { s: 'eng', id: n.id }); return; }
}
// 오래 못 본 사람
function lastOf(P, s) {
  if (P.age < 35 || P.year - s.lastW < 5 || P.R() > 0.3) return; const l = (P.bonds || []).filter(b => b.alive !== false && !b.folk && !b.v2id && !b._last && !b.captive && !b.missing && !b.beast && (b.bond || 0) >= 20 && ['벗', '의형제', '동료', '사형', '사저', '사제', '사매', '동문', '옛 동문', '은인'].some(r => has(b, r)) && b.home !== P.place && P.year - Math.max(b.lastPhysical || 0, b.met || 0, b.since || 0) >= 15);
  if (!l.length) return; const n = l.sort((a, b) => (b.bond || 0) - (a.bond || 0))[0], u = s.lu = s.lu || [], o = G.INNER_LAST.filter(x => !u.includes(x[0])); if (!o.length) return; const x = pick(P, o, '끝' + n.id); u.push(x[0]); n._last = s.lastW = P.year; say(P, fill(P, x[1], { n: n.name }), 'bond');
}
function leftOf(P, s) {
  for (const b of P.bonds || []) for (const r of ['아버지', '어머니']) { if (b.alive !== false || !has(b, r) || b.apart || b._left) continue; if (s.late && !s.left[b.id] && P.year - (b.died || P.year) > 2) { b._left = P.year; continue; } if (!s.left[b.id]) { s.left[b.id] = P.year; continue; } if (P.year > s.left[b.id] && P.age >= 8) { b._left = P.year; say(P, fill(P, pick(P, G.INNER_LEFT[r], '남긴' + b.id), { d: r }), 'bond'); return; } }
}

// ---------- 장면 ----------
N.scene = function* (P, q, mo) {
  if (!P.alive || shut(P)) return; P.month = mo; const s = st(P), n = q.id != null ? (P.bonds || []).find(b => b.id === q.id) : null; if (q.id != null && (!n || n.alive === false)) return;
  if (q.s === 'why') { const f = P.member && fac(P.member.fid);
    if (q.w === '문') { if (!f) return; const g = GATE(f); yield* ask(P, '문', ctx(P, { at: f.at, gate: pick(P, G.INNER_GATE[g], '문간') }), null, mo); }
    else if (q.w === '첫칼') { const k = P.v2.lastKill; yield* ask(P, '첫칼', ctx(P, { k: k && k.n && !/^(?:살수|자객|도적|산적|수적|마적|왈패|흉수|괴한|복면인)$/.test(k.n) /* 이름을 모르는 상대 */ ? `${k.n}. 이름을 알고 나니 더 그랬다.` : '' }), null, mo); }
    else yield* ask(P, q.w, ctx(P), n, mo); return; }
  if (q.s === 'disc') { yield* N.disciple(P, n); return; }
  if (q.s === 'seen' || q.s === 'cross') { const D = DISC[q.s], f = fac(n.fid), m = P.member && fac(P.member.fid), v = { n: n.name, f: f ? f.n : '', o: m ? m.n : '' }; if (q.s === 'cross' && !m || !f) return; const text = fill(P, D.open, v), i = yield { ask: D.ask, text, who: q.s === 'cross' ? n : undefined, major: true, noVar: true, month: mo, options: D.l.map(x => [fill(P, x[0], v), '']) }, x = D.l[i] || D.l[0];
    say(P, text, 'bond', mo); say(P, `▸ ${fill(P, x[0], v)}`, 'pick', mo); say(P, fill(P, x[1], v), 'bond', mo);
    if (q.s === 'cross') { if (x[2] === 'cut') { n.rels = n.rels.filter(r => r !== '스승').concat('옛 스승'); if (P.teacher === n) P.teacher = null; } else if (x[2] === 'keep') n.bond = (n.bond || 0) + 8; else { n.disc = '숨김'; s.hid = { id: n.id, y: P.year, seen: P.year }; } }
    else if (i === 0) n.bond = Math.max(0, (n.bond || 0) - 4); else if (i === 1) { s.hid = null; n.disc = '속가'; if (!P.member && f.t === '정') { const at = P.place; I().join(P, f.id, '뒤늦게 ', 0, '속가제자', '속가'); if (P.place !== at) I().relocate(P, at); } } else I().addFame(P, 5); return; }
  if (q.s === 'eng') { if (!has(n, '혼약') || P.spouse && P.spouse.alive !== false) return; const E = G.INNER_ENGAGE, g = s.eng[n.id], v = { n: n.name }, far = n.home && n.home !== P.place, mourn = LIFE.SOC && LIFE.SOC.mourning && LIFE.SOC.mourning(P), text = fill(P, far ? E.far : E.open, v), o = []; if (mourn) return;
    o.push([E.day, 'day']); if (g.n < 1) o.push([E.wait, 'wait']); o.push([E.free, 'free']); const i = yield { ask: E.ask, text, who: n, major: true, noVar: true, month: mo, options: o.map(x => [x[0], '']) }, k = (o[i] || o[0])[1]; say(P, text, 'love', mo); say(P, `▸ ${o[i][0]}`, 'pick', mo);
    say(P, fill(P, n.v2id && k === 'free' ? '{n:은는} 한참 대답이 없었다. 그러다 옷감을 반으로 잘라 한쪽을 내밀었다. 다른 쪽은 제가 가지고 갔다.' : E[k + 'S'], v), 'love', mo); g.n++; if (k === 'day') { if (I().wed) yield* I().wed(P, n); } else if (k === 'free') { n.rels = n.rels.filter(r => r !== '혼약').concat('헤어진 사람'); n.bond = Math.max(5, (n.bond || 0) - 15); } }
};

// ---------- 떠올리는 한 줄 ----------
function tokens(P, s) {
  const out = [], put = (key, re, l, v, y, max, w) => { const u = s.mem[key] || 0; if (u < max && P.year - y >= 3 && l[u % l.length]) out.push({ key, re, t: fill(P, l[(u + Math.floor(hash(P, key) * l.length)) % l.length], v), w }); };
  const H = P.v2.hear; if (H && H.homeId && G.INNER_HOME[H.homeId]) put('고향', G.INNER_HOME[H.homeId][0], [G.INNER_HOME[H.homeId][1]], {}, H.home + 3, 1, 3);
  for (const b of P.bonds || []) { if (b.alive !== false || !b.name || (b.bond || 0) < 15 && !has(b, '형제자매') && !has(b, '아버지') && !has(b, '어머니')) continue; const k = has(b, '형제자매') || has(b, '의형제') ? '형제' : has(b, '아버지') || has(b, '어머니') ? '부모' : has(b, '스승') || has(b, '옛 스승') ? '스승' : has(b, '벗') || has(b, '동료') ? '벗' : null; if (!k || has(b, '원수')) continue; const D = G.INNER_DEAD[k]; put('상' + b.id, D.re, D.l, { d: b.name, r: has(b, '아버지') ? '아버지' : '어머니' }, b.died || P.year, 2, k === '형제' ? 2.5 : 1.6); }
  const K = P.v2.lastKill; if (K) put('칼', G.INNER_KILL.re, G.INNER_KILL.l, { d: K.n || '그 사람' }, K.y, 3, 1.4);
  const L = V() && V().st(P); if (L && L.left && L.left.item) put('물건', G.INNER_ITEM.re, G.INNER_ITEM.l, { i: L.left.item[1] }, L.left.y + 1, 2, 1.8); if (L && L.left && L.left.why === '물난리') put('물', G.INNER_MOVE.re, G.INNER_MOVE.l, {}, L.left.y, 2, 2);
  for (const k in s.why) { const w = s.why[k]; if (!w.done && P.year - w.y >= { 길: 11, 문: 8, 스승: 6, 혼인: 7, 첫칼: 5 }[k]) out.push({ key: '까닭:' + k, re: k === '첫칼' ? G.INNER_KILL.re : /./, t: w.back, w: 2.2, why: w }); }
  return out;
}
const plain = t => String(t).replace(/<[^>]+>/g, '');
N.month = function (P, mo) {
  const s = st(P); if (!s || !P.alive) return; const sh = shut(P);
  if (P.v2.lineQ && P.v2.lineQ.length) { const q = P.v2.lineQ; P.v2.lineQ = q.filter(x => x.y === P.year && x.mo > mo); for (const x of q) if (x.y === P.year && x.mo <= mo && !sh) say(P, x.t, x.c, mo); }
  // 문을 닫고 있던 동안의 소식
  if (sh) s.sh = sh; else if (s.sh) { const k = s.sh, l = s.held.splice(0); s.sh = null; s.outY = P.year; if (l.length) { say(P, pick(P, G.INNER_HELD[k], '나온' + P.year), 'world', mo); for (const t of l.slice(-3)) say(P, t, 'world', mo); } }
  if (sh || P.age < 10) return; const L = P.card && P.card.year === P.year ? P.card.lines : (P.log && P.log[P.log.length - 1] || {}).lines || [];
  if (mo === 12 && P.age >= 8) { const own = L.filter(x => (x.cls || x.c) !== 'world' && (x.cls || x.c) !== 'muted').length; if (own < 2) { const k = V() ? V().lot(P) : '집', d = G.INNER_DAY[k] || G.INNER_DAY.집; say(P, d[(s.day++ + Math.floor(hash(P, '하루' + k) * d.length)) % d.length], 'act', mo); } }
  if (P.year - s.last < 2 || P.chain && !P.chain.paused && P.chain.id === 'war' && P.R() < 0.7) return; const at = L.length - 1; let i = at; while (i >= 0 && at - i < 14 && (L[i].m || mo) >= mo - 1) i--; const seg = L.slice(i + 1); if (!seg.some(x => (x.cls || x.c) === 'pick') || P.R() > 0.3) return;
  const text = seg.map(x => plain(x.t)).join(' '), l = tokens(P, s).filter(x => x.re.test(text)); if (!l.length) return; let r = P.R() * l.reduce((a, x) => a + x.w, 0), x = l[0]; for (const y of l) if ((r -= y.w) < 0) { x = y; break; }
  s.last = P.year; s.mem[x.key] = (s.mem[x.key] || 0) + 1; if (x.why) x.why.done = P.year; say(P, x.t, 'act', Math.max(1, (seg[seg.length - 1] || {}).m || mo));
};
// 큰 사건의 소식(v2/engine/v2.js V2NEWS)이 지금 닿는가. 닿지 않으면 쌓아 둔다
N.hold = function (P, t) { if (!P.v2 || !shut(P)) return false; const s = st(P); s.sh = shut(P); s.held.push(t); if (s.held.length > 8) s.held.shift(); return true; };
})(typeof window !== 'undefined' ? window : globalThis);
