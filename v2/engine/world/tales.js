// 내가 한 일이 남에게 닿는 길과 동문끼리의 일(2026-12-29). 자료 v2/data/tales.js, 규칙 docs/rules/news.md H1~H8·people.md M10, 검사 tools/checks/check_tales.cjs
//  P.v2.tl { l: [{ id, out, y, q 일이 난 철, at, hop 0 가까운 사람 1 같은 문파 2 이웃 고을 3 먼 곳, path:[{hop,q,who}], eye 저쪽이 알게 될 몫, by, right }], pair }
//  본 사람에게서 시작해 한 걸음씩 간다. 노리는 쪽이 나를 의심하는 것도 이웃 고을까지 번진 다음이다(H3)
(function (G) {
'use strict';
const LIFE = G.LIFE, D = G.TALES, H = LIFE && LIFE.HEAR, A = LIFE && LIFE.LAND, LV = LIFE && LIFE.LEV; if (!D || !H || !A) return;
const TL = LIFE.TALE = {}, I = () => LIFE._in, S = G.TALE_SITS, WAIT = [0, 1, 2, 4]; // 걸음마다 드는 철
const st = P => P.v2.tl = P.v2.tl || { l: [], pair: [], said: -9 }, q = P => P.year * 4 + Math.floor(((P.month || 1) - 1) / 3), h = (P, ...k) => A.hash(`${P.seed}|소식|${k.join('|')}`);
TL.st = st; const of = t => (D.OF[t.id] || {})[t.out];
const NEAR = ['사형', '사저', '사제', '사매', '벗', '의형제', '동료', '제자', '수하', '배우자', '정인', '스승', '형', '누이', '동생'];
const close = P => (P.bonds || []).filter(b => b.alive !== false && !b.gone && !b.captive && !b.missing && (b.age || 0) >= 12 && (b.rels || []).some(r => NEAR.includes(r)));
// 일이 났다. 본 사람이 없으면 퍼지지 않는다
TL.put = function (P, id, out, at, eye, by) { const T = st(P), t = { id, out, y: P.year, q: q(P), at, hop: -1, path: [], eye: eye || 0, by: by || null }; const o = of(t); if (!o) { if (eye) { t.hop = 0; t.mute = 1; T.l.push(t); } return null; } T.l.push(t); if (T.l.length > 14) T.l.shift(); return t; };
// 저쪽의 눈: 고을에 닿은 일이 곧바로 알려지지 않게 모아 두었다가 이웃 고을까지 번지면 넘긴다
TL.eye = function (P, by, n) { const T = st(P), t = T.l.filter(t => t.y === P.year && t.by === by).pop(); if (t) t.eye += n; else T.l.push({ id: '', out: '', y: P.year, q: q(P), at: P.place, hop: 0, path: [], eye: n, by, mute: 1 }); };
TL.step = function (P) {
  const T = st(P), now = q(P); for (const t of T.l) { let last = t.path.length ? t.path[t.path.length - 1].q : t.q; while (t.hop < 3) { const n = t.hop + 1; if (n === 3 && t.right || now - last < WAIT[n]) break; const c = close(P), w = n === 0 ? c.length ? c[Math.floor(h(P, t.y, t.id, '들은이') * c.length)] : null : null; t.hop = n; last += WAIT[n]; t.path.push({ hop: n, q: last, who: w ? w.id : null }); if (n === 2 && t.eye && t.by && LIFE.FRONT) LIFE.FRONT.seen(P, t.by, t.eye); } }
  T.l = T.l.filter(t => P.year - t.y <= (of(t) && of(t).dark ? 6 : 3)); // 작은 일은 잊힌다(H7)
};
const nextTown = P => { const m = A.map().at[P.place]; const r = m && m.road[0]; return r ? G.PLACES2[r].n : '이웃 고을'; };
TL.vars = (P, t) => { const o = of(t), w = (P.bonds || []).find(b => b.id === (t.path[0] || {}).who); return { t: o.t, up: o.up, seen: o.seen, nm: w ? w.name : '', next: nextTown(P) }; };
// 동문 둘이 나 없이 틀어진다. 한 해에 많아야 하나, 함께 지내는 사람끼리만
TL.pair = function (P) { if (!P.member || h(P, P.year, '둘') > 0.3) return null; const l = close(P).filter(b => b.fid === P.member.fid && !b.v2id && ['사형', '사저', '사제', '사매'].some(r => (b.rels || []).includes(r))); if (l.length < 2) return null; const a = l[Math.floor(h(P, P.year, '첫') * l.length)], r = l.filter(b => b !== a), b = r[Math.floor(h(P, P.year, '둘째') * r.length)], T = st(P), used = T.pair.map(x => x.k), k = D.PAIR.map((x, i) => i).filter(i => !used.includes(i)); if (!k.length || T.pair.some(x => [x.a, x.b].includes(a.id) && [x.a, x.b].includes(b.id))) return null; const p = { y: P.year, a: a.id, b: b.id, k: k[Math.floor(h(P, P.year, '까닭') * k.length)] }; T.pair.push(p); return p; };
TL.year = function (P) {
  if (!P.alive || !P.v2 || !P.world || !P.world.v2) return; const T = st(P); TL.step(P); if (P.captivity || P.jail || P.closed) return; const inn = LIFE.indoors(P);
  // 한 해에 한 줄만 듣는다. 산문 안에서는 동문의 입으로만(W1)
  const l = T.l.filter(t => of(t) && !t.mute && (t.said == null || t.said < t.hop) && (t.hop === 0 || t.hop === 1 && t.said == null || t.hop >= 2 && !inn)); if (l.length) { const t = l[l.length - 1], o = of(t), V = TL.vars(P, t), first = t.said == null, k = first && V.nm ? o.dark ? '곁어둠' : '곁' : t.hop === 2 && !o.dark ? '이웃' : t.hop === 3 && !o.dark ? '이름없이' : null; t.said = t.hop; if (k) { const w = D.SAY[k]; I().say(P, LV.fill({ P, vars: V }, w[Math.floor(h(P, t.y, k) * w.length)]), k.startsWith('곁') ? 'bond' : 'world', P.month || 1); if (first && V.nm) { const b = P.bonds.find(b => b.id === t.path[0].who); if (b) { b.bond = Math.max(-100, Math.min(100, (b.bond || 0) + (o.dark ? -3 : 2))); LIFE.RP.note(P, b, 'event', { t: `내가 ${o.t} 일을 ${o.seen}에게서 들었다` }); } } } }
  if (P.age < 13 || P.v2.queue.some(x => ['hear', 'side'].includes(x.k)) || LIFE.DIR && LIFE.DIR.tale(P) || P.year - T.said < 3) return;
  const c = []; for (const s of S) { const F = s.news; if (F.pair) { if (!H.open(P, inn ? Object.assign({}, s, { order: true }) : s)) continue; const p = TL.pair(P); if (p) c.push({ s, p }); continue; } if (inn || !H.open(P, s)) continue; const t = T.l.filter(t => of(t) && !t.right && t.hop >= F.hop && (F.dark ? of(t).dark : !of(t).dark) && (!F.teller || close(P).some(b => b.id === (t.path[0] || {}).who))).pop(); if (t) c.push({ s, t }); }
  if (!c.length || h(P, P.year, '올까') > 0.7) return; const x = c[Math.floor(h(P, P.year, '무엇') * c.length)]; T.said = P.year; let nid = null, vars; if (x.p) { const b = P.bonds.find(b => b.id === x.p.b), d = D.PAIR[x.p.k]; nid = x.p.a; vars = { two: b.name, why: d.why, side: d.side, hid: d.hid }; } else { vars = TL.vars(P, x.t); if (x.s.news.teller) nid = x.t.path[0].who; }
  P.v2.queue.push({ k: 'hear', id: x.s.id, at: { town: P.place, vil: A.map().at[P.place] && A.map().at[P.place].vil[0], truth: null }, vars, nid, y: P.year, mo: Math.min(12, (P.month || 1) + 2 + Math.floor(h(P, P.year, '달') * 7)) });
};
TL.done = function (P, s, out) { const f = (s.fix || {})[out], T = st(P); if (!f) return; if (f.right) for (const t of T.l) if (of(t) && (!s.news.pair)) t.right = 1; if (f.eye && LIFE.FRONT) { const E = P.world.v2.fr && P.world.v2.fr.eye; if (f.eye > 0) LIFE.FRONT.seen(P, 'demon', f.eye); else if (E && E.demon) E.demon.v = Math.max(0, E.demon.v + f.eye); } if (f.pair != null && T.pair.length) { const p = T.pair[T.pair.length - 1], b = (P.bonds || []).find(b => b.id === p.b); p.end = f.pair; if (b) b.bond = Math.max(-100, Math.min(100, (b.bond || 0) + Math.round(f.pair * 8))); } };
})(typeof window !== 'undefined' ? window : globalThis);
