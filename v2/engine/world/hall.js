// 산문으로 들어온 일(2026-12-26). 산문 안에 사는 몸에게는 바깥 일이 저절로 닥치지 않는다(engine/events/door.js). 막기만 하면 바깥세상이 사라지므로, 같은 일을 소식·손님·심부름으로 들여온다.
//  - 한 가지 일에 자리마다 다른 대본이 있다. 제자는 보고 듣고 청하고, 사형은 맡아 나서고, 장로는 정한다(docs/rules/events.md E5)
//  - 고른 결말(~ out:낱말)은 한두 해 뒤의 뒷일로 돌아온다
//  - 맞는 일이 없는 해는 아무것도 띄우지 않고 넘어간다
// 자료는 v2/data/hall/*.js의 G.HALL_STORY. 칸 설명은 docs/design/story/side-stories.md 「산문으로 들어온 일」. 사람은 사이드 스토리의 틀(LIFE.SIDE.who)을 같이 써서 얼굴과 나이가 한 생 동안 이어진다
(function (G) {
'use strict';
const LIFE = G.LIFE, LV = LIFE && LIFE.LEV, S = LIFE && LIFE.SIDE, V2 = G.V2; if (!LV || !S) return;
const H = LIFE.HALL = { list: G.HALL_STORY || [], cast: G.HALL_CAST || {} };
const GAP = 4, P_YEAR = 0.45, BY = {}; for (const s of H.list) BY[s.id] = s;
const I = () => LIFE._in, st = P => P.v2.hall = P.v2.hall || { done: {}, last: -99, log: [] };
const busy = P => !!(P.jail || P.captivity || P.closed || P.plan === '폐관' || P.hurt >= 2 || P.chain && !P.chain.paused);
// 이야기가 난 곳이 내가 든 곳인가. fid가 「@갈래」면 전용 이야기가 없는 같은 갈래(lad)의 어느 문파든 맞는다. @etc는 갈래 이야기도 없는 나머지
const OWN = new Set(H.list.map(s => s.fid).filter(f => f[0] !== '@')), LADS = new Set(H.list.map(s => s.fid).filter(f => f[0] === '@').map(f => f.slice(1)));
const fits = (P, s) => { const m = P.member; if (!m) return false; if (s.fid[0] !== '@') return m.fid === s.fid; const f = LIFE.facDef(m.fid); return !!f && !OWN.has(m.fid) && (s.fid === '@etc' ? !LADS.has(f.lad) : f.lad === s.fid.slice(1)); };
// 내 자리. 직책이 먼저고, 직책이 없으면 나이로 가른다
H.seat = P => { const m = P.member; if (!m || P.age < 13) return null; return I().isHead(P) || (m.rank || 0) >= 4 ? '장로' : P.age >= 24 || (m.rank || 0) >= 3 && P.age >= 20 ? '사형' : '제자'; };
const gen = P => (P.member && P.member.gen) || 3;
// 한 자리를 맡을 사람. 나이가 맞고 살아 있고 나와 남다른 사이가 아닌 첫 사람을 쓴다. 이미 아는 사람이면 그 인연을 그대로 쓴다
const NEAR = ['배우자', '정인', '혼약', '마음에 둔 사람', '원수', '제자', '스승'];
const bondOf = (P, d) => d.v2id && (P.bonds || []).find(b => b.v2id === d.v2id) || null;
const spared = (P, d) => { const q = d.v2id && P.world && P.world.v2 && P.world.v2.people[d.v2id]; return !!(q && q.alt != null); }; // 문서의 끝을 넘겨 산 사람은 자리를 지킨다(v2/data/turning.js spare)
function castOf(P, s, slot) {
  const l = (H.cast[s.fid] || {})[slot] || [];
  for (const d of l) {
    const a = P.year - d.born; if (a < d.age[0] || a > d.age[1] || d.till && P.year >= d.till && !spared(P, d)) continue;
    if ((d.kin || d.jr || d.gen === gen(P)) && a >= P.age) continue; // 나를 사형이라고 부를 사람은 나보다 어려야 한다
    const b = bondOf(P, d); if (b && (b.alive === false || b.gone || b.captive || (b.rels || []).some(r => NEAR.includes(r)))) continue;
    if (d.v2id && !LV.ctx(P, d.v2id, b).aliveP(d.v2id)) continue;
    return d;
  }
  return null;
}
const who = (P, s, d) => { const b = bondOf(P, d) || (d.v2id && LV.peer(d.v2id) ? V2.meetPeer(P, LV.PERSON[d.v2id], '아는 사람') : null), T = S.st(P), key = 'hall:' + d.key; if (b) { T.n[key] = b; return b; } return S.who(P, { id: 'hall', cast: { [d.key]: Object.assign({ fid: P.member ? P.member.fid : s.fid }, d) } }, d.key); };
// 배분에 맞는 부름말. 그 사람이 나를 부르는 말
// 세가 사람(kin)은 배분이 아니라 집안 촌수로 부른다
// 흑도와 교(jr)는 직책이 있으면 직책으로, 없으면 형님·선배로 부른다
const jrCall = (P, d) => { const m = P.member, l = I().ladderOf(LIFE.facDef(m.fid)) || [], x = String(l[m.rank] && l[m.rank].n || l[m.rank] || '').split('·')[0]; return (m.rank || 0) >= 4 && x ? x + '님' : d.jr === '사형' ? (I().isHead(P) ? '장문인' : P.age - (P.year - d.born) >= 18 ? '사숙' : P.sex === 'f' ? '사저' : '사형') : d.jr === '선배' ? '선배님' : P.sex === 'f' ? '누님' : '형님'; };
const callBy = (P, d) => { if (d && d.jr) return jrCall(P, d); if (d && d.kin) { const f = P.sex === 'f', g = P.age - (P.year - d.born) > 20; return g ? (f ? '당고모님' : '당숙') : d.sex === 'f' ? (f ? '언니' : '오라버니') : f ? '누님' : '형님'; } if (!d || d.gen == null) return ''; const f = P.sex === 'f', k = d.gen - gen(P); return I().isHead(P) ? '장문인' : k <= 0 ? (f ? '사저' : '사형') : k === 1 ? '사숙' : '사숙조'; };
const ready = (P, s, seat) => !!s.seat[seat] && P.year >= s.y[0] && P.year <= s.y[1] && s.who.every(k => castOf(P, s, k));
// 산문 안에 있는가. 세가(house)는 산문이 없으니 본가가 있는 고을에 머무는 식구면 된다
const inHouse = (P, s) => LIFE.indoors(P) || !!(s.base && P.member && P.member.kind !== '객경' && P.place === (LIFE.facDef(P.member.fid) || {}).at) || !!(s.house && P.member && !['고용', '객경'].includes(P.member.kind) && P.place === (LIFE.facDef(P.member.fid) || {}).at);
H.can = (P, s) => { const seat = H.seat(P); return !!seat && !(P.member.kind === '속가' && seat !== '제자') /* 속가제자는 절의 일을 맡거나 정하는 자리에 없다 */ && fits(P, s) && gen(P) <= 3 && inHouse(P, s) && !busy(P) && ready(P, s, seat); };
H.year = function (P) {
  if (!P.v2 || !P.alive) return; const T = st(P);
  if (P.year - T.last < GAP || P.v2.queue.some(q => q.k === 'hall') || LIFE.DIR && LIFE.DIR.tale(P)) return;
  const l = H.list.filter(s => T.done[s.id] == null && H.can(P, s)); if (!l.length || P.R() > P_YEAR) return;
  const s = l[Math.floor(P.R() * l.length)], mo = Math.max(s.mo, (P.month || 1) + 1); if (mo > 12) return;
  P.v2.queue.push({ k: 'hall', id: s.id, y: P.year, mo });
};
// 처음 보는 사람이면 이야기에 맞는 얼굴(looks: [그림, 그 나이까지])을 먼저 적어 둔다. 이미 본 얼굴은 바꾸지 않고, 자라는 것은 ui/core.js의 얼굴 규칙이 맡는다
function look(P, d, n) {
  if (d.pin) { const a = P.year - d.born, l = d.looks.find(x => a <= x[1]); n.face = l ? l[0] : null; return; } // pin: 문파 옷을 입지 않는 사람(셈꾼). 소속 옷으로 다시 고르지 않고 정한 그림을 쓴다
  if (!d.looks || typeof faceStage === 'undefined') return; /* 화면이 없는 검사에서는 넘어간다 */ if (!(P.faceMemo instanceof Map)) P.faceMemo = new Map(); if (P.faceMemo.has(n.name)) return;
  const a = P.year - d.born, l = d.looks.find(x => a <= x[1]); if (l) P.faceMemo.set(n.name, { id: l[0], sex: d.sex, st: faceStage(a), dis: false, weak: false });
}
const play = function* (P, s, L, src, main) {
  const vars = {}, N = {}; for (const k of s.who) { const d = L.cast[k], n = who(P, s, d); N[k] = n; vars[k] = n.name; look(P, d, n); } vars.sa = callBy(P, L.cast.msg || L.cast[s.who[0]]);
  P.v2.hallNow = true; try { return yield* LV.script(P, src, { n: main ? N[main] : null, tags: L.tags, vars }); } finally { P.v2.hallNow = false; }
};
H.scene = function* (P, q, mo) {
  const s = BY[q.id]; if (!s || !P.alive) return; const T = st(P);
  if (q.part) { const L = T.log.find(x => x.id === s.id); if (!L || L.tags.includes('죽음') || !fits(P, s) || busy(P) || !inHouse(P, s)) return; P.month = mo; yield* play(P, s, L, s.later, s.later.n); return; }
  if (q.y !== P.year || !H.can(P, s)) return; // 그사이 산문을 나섰거나 자리가 바뀌었으면 다음 해에 다시 본다
  const seat = H.seat(P), e = s.seat[seat], L = { id: s.id, y: P.year, seat, tags: ['자리:' + seat], cast: {} };
  for (const k of s.who) L.cast[k] = castOf(P, s, k);
  T.done[s.id] = T.last = P.year; T.log.push(L); P.month = mo;
  const out = yield* play(P, s, L, e, e.n); if (out) L.tags.push(out);
  if (P.alive && s.later) P.v2.queue.push({ k: 'hall', id: s.id, part: true, y: P.year + s.later.gap, mo: s.later.mo });
};
})(typeof window !== 'undefined' ? window : globalThis);
