// 가진 것을 내주며 마음을 얻는 일(LIFE.GV). 설계: docs/design/systems/mentor.md. 글: src/data/scenes/act_giving.js. 검사: tests/checks/check_mentor.cjs
// 언제나 내가 사람을 찾아가 시작한다. 물건을 얻었을 때 누구에게 줄지 먼저 묻지 않는다(2026-12-25 사용자).
//   줄 것: 병장기(소지품) · 땅과 가게(P.estate, P.biz) · 돈 · 영약(P.pills) · 무공(P.arts)
//   바라는 것: 없음 · 내 사람이 되어 달라 · 다쳐 누웠을 때 한 번 지키러 와 달라. 받아들일지는 준 것의 무게, 그 사람에게 필요한 것이었는지, 정과 성품으로 갈린다
//   n.gv { l [{ k, n, y, w, ask, bad, used }] 준 것, vow 와 주기로 한 해, side 내 편이 된 해, no 내 사람이 되기를 거절한 해 }  충성은 LIFE.REL의 loyalty를 쓴다
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE || !LIFE.MT) return;
const GV = LIFE.GV = {}, MT = LIFE.MT, I = () => LIFE._in, J = (w, p) => I().J(w, p), has = MT.has;
const hash = MT.hash, S = P => P.gv || (P.gv = { give: 0, join: 0, refuse: 0, use: 0, lure: 0, leave: 0, y: {} });
const V = n => n.gv || (n.gv = { l: [] });
const KN = { arm: '병장기', land: '땅과 가게', money: '돈', pill: '영약', art: '무공' };
const ELDER = ['스승', '사부', '사형', '사저', '사문 어른'], under = n => has(n, ['제자', '수하']) || !!(n.gv && n.gv.side), kin = n => has(n, ['자식', '배우자', '아버지', '어머니', '형제자매', '조부모', '할아버지', '할머니']);
const facOf = (P, id) => id && id !== 'own' && id !== 'free' ? I().facDef(id) : null, same = (P, n) => !!P.member && n.fid != null && n.fid === P.member.fid;
const loyal = (P, n) => LIFE.REL ? LIFE.REL.state(P, n).loyalty : 30, tieUp = (P, n, v) => LIFE.REL && LIFE.REL.record(P, n, 'gift', { loyalty: v, trust: v / 2 });

// ---------- 내가 줄 수 있는 것 ----------
const g = x => Math.max(0, I().gIdx(x));
GV.goods = function (P, n) {
  const B = LIFE.BAG, L = { arm: [], land: [], money: [], pill: [], art: [] }, fights = (n.realm || 0) > 0 || n.martial || has(n, ['제자']);
  if (fights && B) for (const it of B.list(P, x => !x.pill && !x.job && !x.broken && !x.fake && (x.lv != null || B.def(x).use === 'mail'))) L.arm.push({ k: 'arm', id: it.id, n: it.n, w: it.lv != null ? 1 + it.lv : 2, worn: it.worn, h: it.worn ? '내가 지금 쓰는 것이다' : '' });
  for (const it of P.estate || []) if (!it.lost && it.k !== 'men' && (it.src !== 'fac' || (same(P, n) && it.fid === n.fid))) L.land.push({ k: 'land', id: it.id, n: it.n, w: 5, h: `해마다 들어오던 ${I().money(it.inc)}쯤이 끊긴다` });
  if (P.biz > 0) L.land.push({ k: 'land', id: 'biz', n: '장사하던 가게 한 곳', w: 4, h: '가게 하나가 그 사람 것이 된다' });
  for (const r of [0.06, 0.18, 0.4]) { const v = Math.round(P.wealth * r * 10) / 10, [, w, t] = [[60, 4, '집 한 채를 살 돈'], [20, 3, '몇 해를 버틸 돈'], [5, 2, '한 해를 지낼 돈'], [0.5, 1, '한 달 살림에 보탤 돈']].find(x => v >= x[0]) || []; if (!w) continue; const o = L.money.find(x => x.n === t); if (o) L.money.splice(L.money.indexOf(o), 1); L.money.push({ k: 'money', v, n: t, w, h: I().money(v) }); }
  if (fights && (n.realm || 0) < 6) for (const x of P.pills || []) L.pill.push({ k: 'pill', x, n: x.n || LIFE.pillName(P, x.g), w: 1 + g(x.g), h: LIFE.pillOver(n.realm || 0, x.g) >= 1 ? '그 사람이 받아들이기에는 셀 수 있다' : '' });
  { const t = LIFE.SUC && LIFE.SUC.pill(P, n); if (t) L.pill.push({ k: 'pill', top: t, x: { g: '극품', n: t.name, fid: t.fid }, n: t.name, w: 9, h: `${t.S.n}에서 한 대에 하나만 내리는 약이다. 한 번 내리면 다시는 없다` }); } // 문파의 대표 영단은 수장인 내가 찾아가 내린다
  if (fights) for (const a of P.arts || []) { const d = a.def, f = facOf(P, d.f), mineF = f && P.member && P.member.fid === f.id, head = f && (P.flags.leader === f.id); if ((n.realm || 0) > P.realm || I().s12(a) < 6 || (f && n.fid === f.id && (has(n, ELDER) || (g(d.g) < 3 && !has(n, ['제자', '사제', '사매'])))) /* 제 문파의 얕은 무공은 이미 배운다 */ || (n.arts || []).includes(d.n)) continue;
    const bad = !!f && !head && !(mineF && same(P, n) && g(d.g) < 3); // 사문 사람끼리도 깊은 무공은 허락이 있어야 한다
    L.art.push({ k: 'art', a, n: d.n, w: 2 + g(d.g), bad, fid: f ? f.id : null, h: bad ? `${f.n}의 허락 없이 전하는 것이다. 알려지면 벌을 받는다` : g(d.g) >= 3 ? '아무나 가질 수 없는 무공이다' : '' }); }
  L.art.sort((a, b) => b.w - a.w); L.pill.sort((a, b) => a.w - b.w); return L;
};
GV.can = (P, n) => P.age >= 14 && !P.captivity && !P.jail && !has(n, ['원수', '습격자']) && (n.age || 0) >= 8 && !(n.gvY === P.year) && Object.values(GV.goods(P, n)).some(l => l.length);

// 그 사람에게 지금 아쉬운 것. 처지와 성격에서 나오고 몇 해는 그대로다
GV.need = function (P, n) {
  const got = new Set(((n.gv || {}).l || []).filter(x => P.year - x.y < 8).map(x => x.k)), t = LIFE.PS.tone6(n), f = (n.realm || 0) > 0 || has(n, ['제자']), old = has(n, ELDER), rich = /가주|행수|객주|대행수|장주/.test(n.role || '') || (facOf(P, n.fid) || {}).lad === 'clan';
  const w = { arm: f && !old && (n.realm || 0) <= 3 ? 2 : 0, art: f && !old && (n.realm || 0) <= Math.min(2, P.realm) ? 2 : 0, pill: f && ((n.gr || {}).hurt > 0 || (n.realm || 0) === 2) ? 2 : f ? 0.5 : 0, money: old || kin(n) || rich ? 0 : t === '욕심' ? 4 : 1.5, land: (n.age || 0) >= 35 && !old && !kin(n) && !rich ? 3 : 0 };
  const l = Object.keys(w).filter(k => w[k] > 0 && !got.has(k)); if (!l.length) return null;
  let r = hash(`${P.seed}|${n.id}|${n.name}|아쉬운것|${Math.floor(((n.age || 20)) / 6)}`) * l.reduce((a, k) => a + w[k], 0); for (const k of l) if ((r -= w[k]) <= 0) return k; return l[0];
};

// ---------- 건네는 셈 ----------
function hand(P, n, q) { // 물건이 실제로 옮겨 간다. 되돌려줄 글감도 함께 돌려준다
  const i = I(); let up = false;
  if (q.k === 'arm') { LIFE.BAG.take(P, q.id); n.arm = q.n; if (n.gr) n.gr.drive = Math.max(n.gr.drive || 0, 2); }
  if (q.k === 'land') { if (q.id === 'biz') P.biz--; else { const it = P.estate.find(x => x.id === q.id); it.lost = P.year; it.gave = n.id; } }
  if (q.k === 'money') P.wealth = Math.max(0, P.wealth - q.v);
  if (q.top) { P.flags.headPill = { fid: q.top.fid, y: P.year, to: n.id }; n.topPill = P.year; MT.of(n).got = P.year; q.ill = !q.safe && P.R() < 0.35; if (!q.ill && LIFE.GROW) up = LIFE.GROW.pill(P, n, g('극품')); if (q.ill && n.gr) n.gr.hurt = Math.max(n.gr.hurt || 0, 1); if (q.top.heir === 'other') MT.envy(P, n, q.top.h); }
  else if (q.k === 'pill') { P.pills.splice(P.pills.indexOf(q.x), 1); n.pillGot = (n.pillGot || 0) + 1; MT.of(n).got = P.year; q.ill = LIFE.pillOver(n.realm || 0, q.x.g) >= 1 && P.R() < 0.5; if (!q.ill && LIFE.GROW) up = LIFE.GROW.pill(P, n, g(q.x.g)); MT.envy(P, n); }
  if (q.k === 'art') { n.arts = (n.arts || []).concat(q.n); if (LIFE.GROW) up = LIFE.GROW.teach(P, n, Math.min(1, 0.4 + 0.12 * q.w), '전수'); }
  if (up) n.shown = Math.max(n.shown || 0, n.realm); return up ? i.REALMS[n.realm] : '';
}
const NAT = { 강직: -0.1, 인선: 0.15, 중용: 0, 반골: -0.2, 유아: 0.2 };
function odds(P, n, q, hit) { const b = n.bond || 0; return Math.max(0.03, Math.min(0.95, 0.02 + 0.08 * q.w * (hit ? 1.7 : 1) + b / 160 + (P.realm - (n.realm || 0)) * 0.05 + (NAT[LIFE.BOARD ? LIFE.BOARD.nature(n) : '중용'] || 0))); }
GV.act = function* (P, n, open = '') {
  if (P.auto) return false;
  const i = I(), l = Object.values(GV.goods(P, n)).flat(), need = GV.need(P, n); if (!l.length) return false;
  const B = LIFE.BAG, GD = G.GOODS || {}, look = x => x.k === 'arm' ? B.pic(x.n, B.def(B.get(P, x.id))) : x.k === 'pill' ? { art: (Object.values(GD).find(d => d.n === x.n) || {}).art || null, alt: B.PILL_ART[x.x.g] || 'pill_1' } : { art: { land: 'deed', money: 'money', art: 'book_mid' }[x.k] };
  B.list(P); // 영약에 열쇠가 없으면 여기서 붙는다
  const pick = {}, bag = l.map((x, k) => { pick['gv' + k] = x; return Object.assign({ id: 'gv' + k, src: x.k === 'arm' ? x.id : x.k === 'pill' ? x.x.id : null, n: x.n, d: x.h || '', tag: '', lab: KN[x.k] }, look(x)); });
  const q = yield* LIFE.ECON.gift(P, n, open, { bag, pick, say: G.GV_NEED(P, n, need) }); if (!q || !q.k || !KN[q.k]) return true; // 가벼운 선물을 골랐거나 그만두었다
  const hit = need === q.k, v = V(n), canAsk = !n.v2id && !kin(n) && v.no == null && P.age >= 18 && (n.realm || 0) <= P.realm && !(has(n, ['스승', '사부', '사형', '사저'])) && !(under(n) && v.sworn);
  const done = (what, o) => { const r = { ok: true, up: '' }; if (what === 'back') return r; if (o && o.safe) q.safe = 1;
    if (what === 'mine') r.ok = P.R() < odds(P, n, q, hit) + (under(n) ? 0.2 : 0);
    if (!r.ok) { v.no = P.year; S(P).refuse++; i.applyFx && (n.bond = (n.bond || 0) - 2); return r; }
    r.up = hand(P, n, q); r.ill = q.ill; const w = q.w * (hit ? 1.6 : 1); S(P).give++; n.gvY = P.year; v.l.push({ k: q.k, n: q.n, y: P.year, w: Math.round(w), ask: what, bad: q.bad ? q.fid : null });
    n.bond = Math.min(100, (n.bond || 0) + Math.round(w * (what === 'free' ? 3 : 1.6))); tieUp(P, n, w * (what === 'mine' ? 6 : what === 'free' ? 3 : 2)); LIFE.RP.note(P, n, 'gift', { item: q.k === 'money' ? '돈' : q.n, m: P.month });
    if (what === 'free' && !kin(n)) n.owe = (n.owe || 0) + 1; if (what === 'vow') v.vow = P.year;
    if (what === 'free') r.first = !!MT.once(P, 'gvfree', '1'); if (what === 'mine') { r.was = under(n); v.sworn = P.year; if (!r.was) { S(P).join++; if (n.fid && !same(P, n)) v.side = P.year; else if (same(P, n)) v.side = P.year; else n.rels.push('수하'); } }
    return r; };
  yield* MT.run(P, 'gv_give', n, '가진 것을 주는 자리', { q, hit, canAsk, under: under(n), kin: kin(n), other: !!(n.fid && !same(P, n)), same: same(P, n), done, label: { h: q.top && q.top.h ? q.top.h.name : '', word: q.top ? q.top.S.word : '', top: q.top ? q.top.S.top : '', seat: q.top ? q.top.S.n : '', item: q.k === 'money' ? '돈' : q.id === 'biz' ? '가게 문서' : q.k === 'land' ? `${q.n} 문서` : q.k === 'art' ? `「${q.n}」` : q.n } });
  return true;
};

// ---------- 준 것이 돌아오는 해(MT.year가 부른다) ----------
GV.year = function* (P, u) {
  const s = S(P), near = (P.bonds || []).filter(n => n.gv && n.gv.l.length && MT.near(P, n));
  // 다른 데서 더 큰 값을 부른다. 내 사람이 되었거나 내 밑에 있는 사람에게만
  if (u < 0.35 && !(s.y.lure > P.year - 6)) { const n = near.find(x => under(x) && !x.v2id && (x.realm || 0) >= 2 && P.year - x.gv.l[x.gv.l.length - 1].y >= 2 && !x.gv.lured); if (n) {
    const open = loyal(P, n) + (n.bond || 0) * 0.4 + (NAT[LIFE.BOARD ? LIFE.BOARD.nature(n) : '중용'] || 0) * 40 >= 60, q = n.gv.l[n.gv.l.length - 1], cost = Math.max(2, Math.round(P.wealth * 0.12));
    const arg = { open, q, cost, price: I().money(cost), can: P.wealth >= cost, label: { item: q.k === 'money' ? '돈' : q.n }, done: what => { s.lure++; s.y.lure = n.gv.lured = P.year;
      if (what === 'raise') { P.wealth -= cost; tieUp(P, n, 10); return { stay: true }; } if (what === 'trust') { tieUp(P, n, 14); return { stay: true }; } if (what === 'go') { leave(P, n, true); return { stay: false }; }
      if (what === 'face') { const stay = P.R() < 0.25 + loyal(P, n) / 130 + (n.bond || 0) / 250; if (stay) tieUp(P, n, 12); else leave(P, n, false); return { stay }; }
      if (what === 'watch') { const stay = P.R() < 0.1 + loyal(P, n) / 120; if (!stay) leave(P, n, false); return { stay }; } return {}; } };
    if (G.ACT_LEFT(P, 'gv_lure', Object.assign({ cast: { n } }, arg))) { yield* MT.run(P, 'gv_lure', n, '다른 데서 온 제안', arg); return true; } } }
  if (u < 0.6 && !(s.y.use > P.year - 2)) for (const n of near) { const q = n.gv.l.find(x => !x.used && P.year - x.y >= 1 && P.year - x.y <= 8 && x.k !== 'pill' && !(x.k === 'money' && x.w < 2)); if (!q) continue; q.used = P.year;
    const f = q.bad ? I().facDef(q.bad) : null, t = LIFE.PS.tone6(n), greedy = t === '욕심' || (LIFE.BOARD && LIFE.BOARD.nature(n) === '유아'), kind = q.k === 'art' ? (f && P.member && P.member.fid === f.id && !P.flags.leader ? 'leak' : 'own') : q.k === 'land' ? 'land' : q.k === 'arm' ? (greedy ? 'pawn' : /(검|도|창|도끼)$/.test(q.n) ? 'arm' : null) : greedy ? 'dice' : 'seed'; if (!kind) continue;
    const back = Math.max(0.5, Math.round(P.wealth * 0.05 * 10) / 10), arg = { kind, q, back, price: I().money(back), can: P.wealth >= back, sib: under(n), label: { item: q.k === 'money' ? '돈' : q.n, sect: f ? f.n : '' }, done: (what, lied) => { s.use++; s.y.use = P.year;
      if (what === 'tie') tieUp(P, n, 10); if (what === 'cold') tieUp(P, n, -12); if (what === 'own') { LIFE.ruleBreak(P, '전수', `「${q.n}」을 허락 없이 가르친 일`, { tried: lied }); tieUp(P, n, 20); }
      if (what === 'hide') { P.flags.artLeak = { fid: q.bad, y: P.year }; I().repAdd(P, q.bad, -25); } if (what === 'stop') { n.arts = (n.arts || []).filter(x => x !== q.n); tieUp(P, n, -15); } return {}; } };
    if (G.ACT_LEFT(P, 'gv_use', Object.assign({ cast: { n } }, arg))) { yield* MT.run(P, 'gv_use', n, '전에 준 것', arg); return true; } }
  return false;
};
function leave(P, n, kindly) { S(P).leave++; n.rels = n.rels.filter(r => !['제자', '수하'].includes(r)); if (!n.rels.length) n.rels.push('아는 사람'); n.gv.side = null; n.gv.sworn = null; if (n.ds) n.ds.end = '떠남'; n.gone = P.year; if (!kindly) LIFE.RP.note(P, n, 'betray', { t: '내가 준 것을 들고 다른 데로 갔다' }); else LIFE.RP.note(P, n, 'event', { t: '더 나은 자리로 보내 주었다' }); }
GV.note = function (P, n) { const v = n.gv; if (!v || !v.l.length) return ''; const l = [...new Set(v.l.map(x => x.k === 'money' ? '돈' : `「${x.n}」`))].slice(-3); return `${J(l.join(', '), '을를')} 내가 주었다.${v.vow ? ' 내가 다쳐 누우면 지키러 오겠다고 약속했다.' : ''}${v.side ? ' 내 편이 되기로 했다.' : ''}`; };

// 점검 도구용(tests/checks/check_mentor.cjs)
GV.CASES = (mk, P) => {
  const Q = { arm: { k: 'arm', n: '이름난 장인의 검', w: 2 }, land: { k: 'land', id: 'biz', n: '장사하던 가게 한 곳', w: 4 }, money: { k: 'money', v: 20, n: '몇 해를 버틸 돈', w: 2 }, art: { k: 'art', n: '삼재검법', w: 3 }, pill: { k: 'pill', n: '소환단', w: 3 } }, L = [];
  const last = (n, k, o) => { n.gv = { l: [Object.assign({}, Q[k], { y: P.year - 3 }, o)] }; return n; };
  for (const [k, rel, need] of [['arm', '제자'], ['land', '수하'], ['money', '벗'], ['pill', '제자'], ['art', '아는 사람']]) L.push({ id: 'gv_give', h: k, go: t => { const n = mk(rel, t, 24, 2); n.gvY = null; P.wealth = 500; P.biz = 1; P.pills = [{ g: '중품', n: '소환단', from: '약방', y: P.year }]; P.arts.forEach(a => { a.sung = I().artMax(a.def); }); LIFE.BAG.add(P, 'myeong', '장터'); n.fid = null; n.arts = []; const g0 = GV.goods; const only = GV.goods(P, n); GV.goods = () => ({ arm: [], land: [], money: [], pill: [], art: [], [k]: only[k].slice(0, 1) }); return (function* () { try { yield* GV.act(P, n); } finally { GV.goods = g0; } })(); } });
  for (const open of [1, 0]) L.push({ id: 'gv_lure', h: open ? 'tell' : 'letter', go: t => { const n = last(mk('수하', t, 30, 3), 'arm'); n.bond = open ? 90 : 0; if (LIFE.REL) { n.relation = null; LIFE.REL.state(P, n).loyalty = open ? 100 : 0; } return GV.year(P, 0.1); } });
  for (const [k, t0] of [['arm', '거침'], ['arm', '욕심'], ['land', '밝음'], ['money', '거침'], ['money', '욕심'], ['art', '밝음']]) L.push({ id: 'gv_use', go: t => { last(mk('수하', t, 30, 1), k); return GV.year(P, 0.5); } });
  L.push({ id: 'gv_use', h: 'leak', go: t => { const f = P.member ? P.member.fid : 'hwasan'; P.member = P.member || { fid: f, rank: 1 }; last(mk('벗', t, 30, 1), 'art', { bad: f }); return GV.year(P, 0.5); } });
  if (LIFE.SUC) L.push(...LIFE.SUC.CASES(mk, P));
  L.push({ id: 'mt_back', h: 'guard', go: t => { P.wounds = []; while (!P.wounds.length) I().hurtMe(P, 2, { kind: '외상' }); P.wounds[0].lv = 2; P.hurt = 2; mk('원수', '거침', 40, 3).bond = -50; mk('벗', t, 30, 3).gv = { l: [], vow: P.year - 2 }; return MT.year(P); } });
  return L;
};
})(typeof window !== 'undefined' ? window : globalThis);
