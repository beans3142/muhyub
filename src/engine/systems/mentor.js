// 후진 양성과 도움 주고받기(LIFE.MT). 설계: docs/design/systems/mentor.md. 글: src/data/scenes/act_mentor.js. 검사: tests/checks/check_mentor.cjs
// 사람마다 장부(n.mt)를 두고 지도 비무·나눔·보살핌·돌아옴이 모두 그것을 읽고 쓴다. 장부에 없는 일은 돌아오지 않는다.
//   n.mt  { ok 고친 버릇들, cur 지금 버릇, miss { k, p, y, way } 어긋난 지도, way soft|hard|show, tale { y, k, good, way } 아직 못 들은 소식, no 내가 거절한 해, got 약을 받은 해, over 못 받은 해 }
//   P.mt  { n 일마다 센 수, y 일마다 마지막 해, seen 이 생에 쓴 토막글 }
// 밖에서 부르는 것: year(P) 해마다 · act(P, n, k) 찾아가서 고른 일 · note(P, n) 인연 카드의 한 줄
// 자라는 셈은 GROW.teach·GROW.pill만 쓴다. 사람을 고르는 난수는 씨앗에서 뽑아 다른 사건의 주사위를 덜 흔든다.
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const MT = LIFE.MT = {}, I = () => LIFE._in, J = (w, p) => I().J(w, p);
MT.hash = s => hash(s);
const has = (n, l) => (n.rels || []).some(r => l.includes(r));
const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const S = MT.st = P => P.mt || (P.mt = { n: { guide: 0, give: 0, care: 0, back: 0 }, y: {}, seen: {} });
const M = MT.of = n => n.mt || (n.mt = { ok: [] });
const count = (P, k) => { const s = S(P); s.n[k]++; s.y[k] = P.year; };
const near = (P, n) => n && n.alive !== false && !n.gone && !n.captive && !n.missing && !n.beast && !n.storyOnly && !n.parted && !(n.cut && n.cut.m) && !(n.hurt >= 2) && (!LIFE.CONT || LIFE.CONT.contact(P, n) === 'visit') && (!LIFE.V3 || LIFE.V3.canCast(P, n));
const cell = n => (n.realm || 0) * 3 + (n.stage || 0), mine = P => (P.realm || 0) * 3 + (P.stage || 0);
const sameFac = (P, n) => !!P.member && n.fid != null && n.fid === P.member.fid;
MT.has = has; MT.near = near;
// 내가 한 일의 뒷이야기는 이미 열린 이야기의 뒤이음이다(src/engine/events/director.js의 follow:). 갈래 간격과 한 해 자리에 걸려 사라지지 않는다.
// 다만 올해 자리가 찼으면 한 해 미루었다가 연다
MT.follow = function* (P, g) { const k = LIFE.srcPush(P, 'follow:mt'); try { return yield* g; } finally { LIFE.srcPop(P, k); } };
MT.room = P => { if (!LIFE.DIR) return true; const k = P._keep; P._keep = 1; try { return LIFE.DIR.room(P, 3); } finally { if (k) P._keep = k; else delete P._keep; } };

// ---------- 누구를 가르칠 수 있나 ----------
const UP = ['스승', '사부', '사형', '사저', '아버지', '어머니', '배우자', '정인', '원수', '습격자', '사문 어른', '윗사람', '장인어른'];
const PUPIL = ['제자', '사제', '사매', '자식'];
MT.canGuide = (P, n) => near(P, n) && (P.hurt || 0) < 2 && P.realm >= 1 && (P.arts || []).length > 0 && (n.age || 0) >= 8 && !has(n, UP) && cell(n) < mine(P) && ((n.realm || 0) > 0 || n.martial || has(n, ['제자'])) &&
  (has(n, PUPIL) || (sameFac(P, n) && (n.age || 99) < P.age));
MT.juniors = P => (P.bonds || []).filter(n => MT.canGuide(P, n)).sort((a, b) => rank(b) - rank(a) || (b.bond || 0) - (a.bond || 0));
const rank = n => has(n, ['제자']) ? 3 : has(n, ['자식']) ? 2 : has(n, ['사제', '사매']) ? 2 : 1;

// ---------- 고쳐야 할 버릇 ----------
// 처진 축과 성격에서 나온다. 한 버릇의 장면은 한 생에 한 번만 쓰므로(글이 같다) 이미 본 버릇은 뺀다
const HABS = MT.HABS = ['foot', 'breath', 'eyes', 'form', 'fear', 'rush'];
MT.habit = function (P, n) {
  const m = M(n), used = ((P.actMem || {}).mt_guide || []).map(x => x.h), free = HABS.filter(k => !used.includes(k) && !m.ok.includes(k));
  if (m.cur && free.includes(m.cur)) return m.cur; if (!free.length) return null;
  if (LIFE.GROW && !n.v2id) LIFE.GROW.step(P, n); // 세 축이 없던 사람은 여기서 선다
  const g = n.gr, low = g && g.e != null ? (g.b <= g.e && (g.b <= g.q || (n.realm || 0) < 4) ? 'b' : g.e <= g.q || (n.realm || 0) < 4 ? 'e' : 'q') : ['b', 'e', 'q'][Math.floor(hash(`${P.seed}|${n.name}|축`) * 3)];
  const t = LIFE.PS ? LIFE.PS.tone6(n) : '밝음';
  const w = { foot: low === 'b' ? 4 : 1, breath: low === 'q' ? 4 : low === 'b' ? 2 : 1, eyes: low === 'e' ? 3 : 1, form: low === 'e' ? 3 : 1, fear: t === '여림' ? 5 : 0.4, rush: t === '거침' || t === '욕심' ? 4 : 0.4 };
  let r = hash(`${P.seed}|${n.id}|${n.name}|버릇${m.ok.length}`) * free.reduce((a, k) => a + w[k], 0);
  for (const k of free) if ((r -= w[k]) <= 0) return (m.cur = k); return (m.cur = free[0]);
};
// 짚을 것으로 늘어놓는 넷. 눈이 밝으면 셋으로 좁혀진다
const points = (P, n, k, not) => { const l = HABS.filter(x => x !== k && x !== not).sort((a, b) => hash(`${P.seed}|${n.id}|${k}|${a}`) - hash(`${P.seed}|${n.id}|${k}|${b}`)).slice(0, LIFE.ACT.me(P).sharp ? 2 : 3).concat(k); return l.sort((a, b) => HABS.indexOf(a) - HABS.indexOf(b)); };

// ---------- 장면을 부른다 ----------
const callOf = (P, n) => { const c = has(n, ['자식']) ? (P.sex === 'f' ? '어머니' : '아버지') : has(n, ['제자']) ? '사부님' : has(n, ['사제', '사매']) ? (P.sex === 'f' ? '사저' : '사형') : LIFE.BE && LIFE.BE.callMe ? LIFE.BE.callMe(P, n) : null; return c && !/^(?:야|어이|이봐)$/.test(c) ? c : '선배'; };
const yardOf = P => P.member && LIFE.gateIn && LIFE.gateIn(P) ? '연무장' : '마당';
// 이 생에 아직 안 쓴 토막글이면 준다
MT.once = (P, k, t) => { const s = S(P).seen; if (s[k]) return ''; s[k] = P.year; return t; };
MT.once.seen = (P, k) => !!S(P).seen[k];
// ---------- 저마다 바라는 것 ----------
// 왜 강해지려 하는지가 사람마다 다르다. 처지와 성격에서 한 번 정해지면 그대로 가고, 이미 다른 제자가 품은 것은 잘 겹치지 않는다. 글은 G.MT_WANT(src/data/scenes/act_want.js)
const RIV = MT.rival = (P, n) => (P.bonds || []).filter(b => b !== n && b.alive !== false && !b.gone && !b.sentDown && !b.captive && b.name && has(b, PUPIL) && !has(b, ['자식']) && Math.abs((b.age || 0) - (n.age || 0)) <= 7 && cell(b) >= cell(n)).sort((a, b) => cell(b) - cell(a) || (a.id || 0) - (b.id || 0))[0] || null;
const MONK = ['shaolin', 'emei', 'wudang'];
MT.want = function (P, n) {
  if (!n || n.v2id || (n.age || 0) < 8 || !has(n, PUPIL.concat(['후배', '동료', '수하']))) return null; const m = M(n);
  if (m.want && (m.want !== 'beat' || RIV(P, n))) return m.want;
  const t = LIFE.PS.tone6(n), kid = has(n, ['자식']), lone = kid || MONK.includes(n.fid) || /고아|거지|굶주린/.test(n.role || ''), tk = (l, a, b) => l.includes(t) ? a : b;
  const w = { beat: RIV(P, n) ? tk(['거침', '밝음', '욕심'], 3, 1) : 0, home: lone ? 0 : tk(['여림', '무뚝뚝'], 2, 1), name: tk(['욕심', '거침', '밝음'], 2, 0.4), near: tk(['여림', '밝음', '무뚝뚝'], 2, 0.6), safe: t === '여림' ? 3 : (n.gr || {}).hurt > 0 ? 2 : 0.3, earn: lone ? 0 : t === '욕심' ? 3 : 0.8, why: tk(['차가움'], 4, 0.6), repay: (n.owe || 0) > 0 || (n.gv && n.gv.l.length) ? 3 : t === '무뚝뚝' ? 1 : 0.3 };
  for (const b of P.bonds || []) if (b !== n && b.alive !== false && b.mt && w[b.mt.want]) w[b.mt.want] *= 0.12;
  const l = Object.keys(w); let r = hash(`${P.seed}|${n.id}|${n.name}|바람`) * l.reduce((a, k) => a + w[k], 0); for (const k of l) if (w[k] > 0 && (r -= w[k]) <= 0) return (m.want = k); return (m.want = 'near');
};
// 제자가 처음 싸움에 지고 온 날(src/engine/organizations/society.js가 부른다). 두 해 남짓 기른 제자의 일이라 뒤이음으로 연다
MT.beaten = function* (P, n) {
  if (!near(P, n) || !G.ACT_LEFT(P, 'd_disciple_challenged', { peer: n })) return false; let opened = false;
  yield* MT.follow(P, (function* () { const g = LIFE.ACT.run(P, { id: 'd_disciple_challenged', n: '맞고 온 제자', arg: { peer: n } }, P.month); let r = g.next(); opened = !r.done; while (!r.done) { if (r.value) { r.value._mt = 'd_disciple_challenged'; r.value.major = true; } r = g.next(yield r.value); } })());
  if (opened) { n.beatY = P.year; remember(P, n, 'event', { t: '처음 싸움에 지고 와서 나를 찾았다' }); } return opened;
};
const run = MT.run = function* (P, id, n, title, arg) {
  const a = Object.assign({ cast: { n } }, arg); if (a.wish === undefined) a.wish = MT.want(P, n); a.label = Object.assign({ call: callOf(P, n), yard: yardOf(P), rival: (a.wish === 'beat' && RIV(P, n) || {}).name || '' }, arg && arg.label);
  const g = LIFE.ACT.run(P, { id, n: title, arg: a }, P.month); let r = g.next();
  while (!r.done) { if (r.value) { r.value._mt = id; r.value.major = true; if (id === 'gv_give') r.value.sub = '주는 자리'; /* 성향 층이 이 물음에 「묻어 버린다」 같은 답을 끼우지 않게 한다 */ } /* 세 번 같은 쪽을 고르면 묻지 않는 규칙(src/engine/events/choice.js habitTry, src/engine/v2.js quietAnswer)에서 뺀다. 묻지 않고 내 물건을 내주면 안 된다 */ r = g.next(yield r.value); }
  if (LIFE.RP && LIFE.RP.saw && n.alive !== false) LIFE.RP.saw(P, n); n.met = P.year;
};
const left = (P, id, n, arg) => G.ACT_LEFT(P, id, Object.assign({ cast: { n } }, arg));
const remember = (P, n, k, o) => LIFE.RP && LIFE.RP.note(P, n, k, Object.assign({ m: P.month }, o));

// 가르친 셈. 맞게 짚었는지에 따라 든다. 경지가 올랐으면 그 이름을 돌려준다
const AMT = { hard: 0.85, soft: 0.7, show: 0.65 };
function lesson(P, n, k, p, way) {
  const m = M(n), good = k === p; m.way = way || m.way || 'soft'; m.y0 = m.y0 || P.year; m.cur = good ? null : k;
  const up = !!LIFE.GROW && LIFE.GROW.teach(P, n, good ? AMT[m.way] : 0.15, '지도');
  if (good) { m.ok.push(k); m.miss = null; m.tale = { y: P.year, k, good: true, way: m.way }; remember(P, n, 'taught'); }
  else { m.miss = { k, p, y: P.year, way: m.way }; remember(P, n, 'talk', { t: '지도 비무를 했지만 버릇을 못 고쳤다' }); }
  if (up) n.shown = Math.max(n.shown || 0, n.realm);
  return { good, up: up ? I().REALMS[n.realm] : '' };
}
MT.guide = function* (P, n, from) {
  const k = MT.habit(P, n); if (!k) return false;
  const arg = { k, from, points: points(P, n, k), done: (what, p, way) => { if (what === 'no') { M(n).no = P.year; remember(P, n, 'refused', { t: '지도 비무' }); return null; } count(P, 'guide'); return lesson(P, n, k, p, way); } };
  if (!left(P, 'mt_guide', n, arg)) return false;
  yield* run(P, 'mt_guide', n, '지도 비무', arg); return true;
};
// 어긋나게 짚은 뒤: 시킨 대로 하고도 또 진 사람이 온다
const ELD = ['스승', '사부', '사형', '사저'], eldLabel = e => { const el = e.rels.find(r => ELD.includes(r)); return { e: `${el} ${e.name}`, el }; };
const elderOf = (P, n) => (P.bonds || []).find(x => x !== n && near(P, x) && has(x, ['스승', '사부', '사형', '사저']) && cell(x) >= mine(P)) || null;
function* again(P, n) {
  const m = M(n), x = m.miss, e = elderOf(P, n), clue = ['soft', 'hard', 'show'].filter(w => w !== x.way)[Math.floor(hash(`${P.seed}|${n.id}|${x.y}`) * 2)];
  const arg = { k: x.k, p: x.p, clue, points: points(P, n, x.k, x.p), done: (what, p) => {
    m.miss = null;
    if (what === 'more') { m.cur = null; m.tale = { y: P.year, k: x.k, good: false, way: x.way }; return null; }
    count(P, 'guide'); const r = lesson(P, n, x.k, what === 'elder' ? x.k : p, m.way);
    if (!r.good) { m.miss = null; m.cur = null; m.tale = { y: P.year, k: x.k, good: false, way: x.way }; } // 두 번 어긋나면 버릇은 싸움에서 드러난다
    return r; } };
  if (e) arg.cast = { n, e }; if (e) arg.label = eldLabel(e);
  if (!G.ACT_LEFT(P, 'mt_again', Object.assign({ cast: { n } }, arg))) { m.miss = null; m.tale = { y: P.year, k: x.k, good: false, way: x.way }; return false; }
  yield* run(P, 'mt_again', n, '고치지 못한 버릇', arg); return true;
}
// 배운 것이 남과의 싸움에서 드러난다
const FOES = [['장터의 왈패', () => true], ['지나던 낭인', () => true], ['이웃 무관의 문하생', () => true], ['산길의 도적', (n, good) => !good && (n.age || 20) >= 15]];
function* tale(P, n) {
  const m = M(n), x = m.tale; m.tale = null;
  const l = FOES.filter(f => f[1](n, x.good)), foe = l[Math.floor(hash(`${P.seed}|${n.id}|${x.y}|상대`) * l.length)][0];
  const arg = { k: x.k, good: x.good, way: x.way, points: points(P, n, x.k), label: { foe }, done: (what, p) => {
    if (what === 'fix') return lesson(P, n, x.k, p, 'soft');
    if (what === 'again') { const up = LIFE.GROW.teach(P, n, 0.25, '지도'); return { up: up ? I().REALMS[n.realm] : '' }; }
    if (what === 'soft') m.way = 'soft'; if (what === 'keep') m.harsh = (m.harsh || 0) + 1; return null; } };
  const seen = !left(P, 'mt_tale', n, arg);
  if (LIFE.GROW) LIFE.GROW.fought(P, n, { win: x.good, gap: 0, real: true, me: false });
  if (n.alive === false) return false;
  if (seen) { const t = G.MT_NEWS[x.good ? 'win' : 'lose'][x.k].replace(/\{(n|foe)(?:\|([가-힣]+))?\}/g, (m, a, p) => { const w = a === 'n' ? n.name : foe; return p ? J(w, p) : w; }); if (MT.once(P, `news${x.good}${x.k}`, '1')) I().say(P, t, x.good ? 'bond' : 'muted'); n.bond = (n.bond || 0) + (x.good ? 2 : 0); return true; }
  yield* run(P, 'mt_tale', n, x.good ? '제자의 싸움' : '지고 돌아온 사람', arg); return true;
}

// ---------- 약을 받은 사람 옆에서 보기만 한 아랫사람(src/engine/systems/giving.js가 부른다) ----------
MT.envy = function (P, n, who) {
  const o = (P.bonds || []).filter(b => b !== n && near(P, b) && has(b, ['제자', '사제', '사매']) && (b.realm || 0) >= 1), e = who || o.find(b => M(b).word) || (has(n, PUPIL) ? o[0] : null); if (!e || !has(n, PUPIL)) return;
  const m = M(e), broke = !!m.word; m.over = P.year; m.overBy = n.id; m.overN = (m.overN || 0) + 1; m.word = null; e.bond = (e.bond || 0) - (broke ? 12 : 2); if (broke) { remember(P, e, 'wronged', { t: '약을 주겠다는 약속을 내가 어겼다' }); m.sore = (m.sore || 0) + 1; }
};
function* missed(P, n) {
  const m = M(n), w = P.bonds.find(b => b.id === m.overBy); m.overSaid = m.over; if (!w || w.alive === false) return false;
  const arg = { cast: { n, w }, can: MT.canGuide(P, n), done: what => { if (what === 'word') m.word = P.year; if (what === 'scold') m.sore = (m.sore || 0) + 1; if (what === 'why') m.over = null; if (what === 'teach') { m.over = null; const up = LIFE.GROW.teach(P, n, 0.5, '지도'); remember(P, n, 'taught'); return { up: up ? I().REALMS[n.realm] : '' }; } return null; } };
  if (!G.ACT_LEFT(P, 'mt_miss', arg)) return false; yield* run(P, 'mt_miss', n, '받지 못한 약', arg); return true;
}

// ---------- 나를 챙기는 사람과 돌아온 것 ----------
const MINEK = ['big', 'same', 'drop'];
const myHabit = (P, k) => { const l = MINEK.filter(x => !S(P).seen['mine' + x]); return l.length ? l[Math.floor(hash(`${P.seed}|${k}`) * l.length)] : null; };
function* care(P) { // 크게 다쳤거나 오래 막혔을 때, 만날 수 있는 윗사람이 있으면
  const s = S(P), no = s.no || (s.no = {}), l = (P.bonds || []).filter(n => near(P, n) && has(n, ELD) && (n.bond || 0) >= 15 && !no[n.id] && !(n.careY > P.year - 6)).sort((a, b) => (b.bond || 0) - (a.bond || 0)); if (!l.length) return false;
  const T = l.find(n => has(n, ['스승', '사부'])), B = l.find(n => has(n, ['사형', '사저']) && sameFac(P, n)), up = l.find(n => cell(n) > cell(P)), mine = myHabit(P, '내버릇' + P.age);
  const L = P.hurt >= 2 ? [T && ['door', T], B && ['share', B]] : P.realm >= 1 && P.year - (s.rc || [0, P.year])[1] >= 4 && up && mine ? [['spar', up]] : [];
  for (const [kind, e] of L.filter(Boolean)) { const arg = { cast: { e }, kind, mine, label: eldLabel(e), done: what => { e.careY = P.year; count(P, 'care'); if (kind === 'spar') { s.seen['mine' + mine] = P.year; s.rc = [cell(P), P.year]; } if (what === 'no') no[e.id] = P.year; if (what === 'take' || what === 'half') { e.iowe = (e.iowe || 0) + 1; remember(P, e, 'helpMe', { t: { door: '밤마다 문밖을 지켜 주었다', share: '자기 몫의 약을 나누어 주었다', spar: '내 버릇을 짚어 주었다' }[kind] }); } return null; } };
    if (!left(P, 'mt_care', e, arg)) continue; yield* run(P, 'mt_care', e, '나를 챙기는 사람', arg); return true; }
  return false;
}
const foeOf = P => (P.bonds || []).find(n => n.alive !== false && !n.gone && !n.captive && n.name && has(n, ['원수', '습격자']));
function* back(P, late) { // 장부에 적힌 사람만 돌아온다
  const s = S(P), l = (P.bonds || []).filter(n => n.mt && near(P, n)), taught = l.filter(n => n.mt.ok.length && !n.mt.no && (n.bond || 0) >= 20).sort((a, b) => b.mt.ok.length - a.mt.ok.length || (b.bond || 0) - (a.bond || 0)), L = [], foe = foeOf(P);
  if (P.hurt >= 2) {
    const g = l.concat((P.bonds || []).filter(n => n.gv && n.gv.vow && !n.mt && near(P, n))).find(n => n.gv && n.gv.vow && (n.realm || 0) >= 1) || taught.find(n => (n.realm || 0) >= 1 && (n.age || 0) >= 15); if (g && foe && !LIFE.gateIn(P)) L.push(['guard', g]);
    const h = l.find(n => n.mt.got && P.year - n.mt.got >= 2 && (n.age || 0) >= 16 && (n.bond || 0) >= 25 && !has(n, ['스승', '사부'])); if (h) L.push(['herb', h]);
  } else if (late) {
    const t = l.find(n => n.mt.over != null && has(n, ['제자', '사제', '사매']) && ((n.mt.sore || 0) >= 1 || (n.mt.overN || 0) >= 2 || ['거침', '욕심'].includes(LIFE.PS.tone6(n))) && P.year > n.mt.over + 1 && n.mt.overSaid === n.mt.over && (P.pills || []).length && P.bonds.some(b => b.id === n.mt.overBy && b.alive !== false)); if (t) L.push(['thief', t]);
    const q = taught.find(n => cell(n) >= cell(P) && P.realm >= 1); if (q && myHabit(P, '되짚음')) L.push(['equal', q]);
    const c = taught.find(n => has(n, ['제자', '사제', '사매']) && n.mt.y0 && P.year - n.mt.y0 >= 7 && (n.age || 0) >= 24); if (c) L.push(['child', c]);
  }
  for (const [kind, n] of L) {
    const m = M(n), x = kind === 'thief' ? P.pills[0] : null, w = kind === 'thief' ? P.bonds.find(b => b.id === m.overBy) : null, mine = myHabit(P, '되짚음'), cost = Math.max(0.5, Math.round(P.wealth * 0.04 * 10) / 10);
    const arg = { cast: w ? { n, w } : { n }, kind, way: m.way || 'soft', ok: m.ok[m.ok.length - 1], vow: !!(n.gv && n.gv.vow), mine, cost, price: I().money(cost), can: kind === 'thief' ? MT.canGuide(P, n) : P.wealth >= cost, label: { foe: foe ? foe.name : '', pill: x ? x.n : '' }, done: what => {
      count(P, 'back'); if (kind === 'equal') s.seen['mine' + mine] = P.year; if (kind === 'child' && what === 'other' && m.way === 'hard') m.way = 'soft';
      if (kind === 'guard') { if (n.gv) n.gv.vow = null; remember(P, n, 'helpMe', { t: '다친 나를 지켜 문 앞을 막아 주었다' }); if (what === 'voice') { const win = hash(`${P.seed}|${n.id}|${P.year}|문앞`) < 0.55 + 0.08 * (n.realm || 0) + 0.05 * m.ok.length; if (!win && n.gr) n.gr.hurt = Math.max(n.gr.hurt || 0, 1); return { win }; } }
      if (kind === 'herb') { m.got = null; if (what !== 'no') remember(P, n, 'repaid', { t: '의원을 데려와 나를 치료해 주었다' }); if (what === 'take') n.owe = Math.max(0, (n.owe || 0) - 1); }
      if (kind === 'thief') { m.over = null; m.overN = 0; m.sore = 0;
        if (what === 'give') { P.pills.splice(P.pills.indexOf(x), 1); m.got = P.year; count(P, 'give'); remember(P, n, 'gift', { item: x.n }); const up = LIFE.GROW.pill(P, n, I().gIdx(x.g)); return { up: up ? I().REALMS[n.realm] : '' }; }
        if (what === 'teach') { remember(P, n, 'taught'); const up = LIFE.GROW.teach(P, n, 0.6, '지도'); return { up: up ? I().REALMS[n.realm] : '' }; }
        n.rels = n.rels.filter(r => !['제자', '사제', '사매'].includes(r)); if (!n.rels.length) n.rels.push('악연'); if (n.ds) n.ds.end = '내보냄'; n.gone = P.year; remember(P, n, 'quarrel', { t: '약함을 열었다가 나에게 쫓겨났다' }); }
      return null; } };
    if (!left(P, 'mt_back', n, arg)) continue; yield* run(P, 'mt_back', n, '돌아온 것', arg); return true;
  }
  return false;
}

// ---------- 찾아가서 고른 일(src/engine/relationships/rapport.js doAct) ----------
MT.act = function* (P, n, k) {
  if (!['lesson', 'test', 'guide'].includes(k) || P.auto || !MT.canGuide(P, n)) return false;
  const m = M(n); if (m.miss) return yield* again(P, n);
  return yield* MT.guide(P, n, 'me');
};
// ---------- 인연 카드의 한 줄 ----------
const FIXED = { foot: '늦던 뒷발', breath: '참던 숨', eyes: '손끝만 보던 눈', form: '외운 차례로만 치던 것', fear: '먼저 물러나던 것', rush: '먼저 덤비던 것' };
MT.note = function (P, n) {
  const m = n.mt || { ok: [] }, out = []; if (LIFE.GV) { const t = LIFE.GV.note(P, n); if (t) out.push(t); }
  if (LIFE.SUC) { const t = LIFE.SUC.note(P, n); if (t) out.push(t); }
  if (m.ok.length) out.push(`${J(m.ok.map(k => FIXED[k]).join(', '), '을를')} 내가 고쳐 주었다.`);
  if (m.miss) out.push('지난번에 짚어 준 것은 아직 효과가 없다.');
  if (m.word) out.push('다음에 약이 생기면 주기로 약속했다.'); else if (m.over != null) out.push('다른 사람이 약을 받는 것을 옆에서 보았다.');
  if (m.no != null) out.push('봐 달라는 부탁을 내가 거절했다.');
  return out.join(' ');
};
// ---------- 한 해 ----------
MT.year = function* (P) {
  if (P.age < 12 || P.captivity || P.jail || P.plan === '폐관' || (P._askN && P._askN.y === P.year && P._askN.n >= 7)) return;
  const mo0 = P.month; P.month = 2 + Math.floor(hash(`${P.seed}|${P.year}|달`) * 9);
  try {
    const s = S(P), u = hash(`${P.seed}|${P.year}|지도`), known = (P.bonds || []).filter(n => n.mt && near(P, n));
    for (const n of known) if (n.mt.tale && P.year - n.mt.tale.y > 4) n.mt.tale = null; // 철 지난 소식은 버린다
    { const c = cell(P); if (!s.rc || s.rc[0] !== c) s.rc = [c, P.year]; } // 언제부터 같은 자리에 머물렀나
    const room = MT.room(P); if (!room && s.late !== P.year - 1) { s.late = P.year; return; } s.late = null; // 자리가 없으면 한 해 미룬다. 이듬해에는 뒷이야기만 연다
    if (LIFE.SUC && (yield* LIFE.SUC.year(P, room))) return; // 후계와 밀린 사람(src/engine/world/succ.js)
    // 사제가 막혀 있는 해는 드물다(한 생의 열에 아홉 해는 사제가 없다). 조건이 맞는 해를 다른 뽑기에 맡겨 흘려보내지 않는다. 한 생에 많아야 두 번이라 그해 이야기 자리가 없어도, 이듬해로 미룰 수 있는 뒷이야기보다 먼저 연다
    if (LIFE.TC && P.hurt < 2 && P.member && P.age >= 14 && P.realm >= 1 && !(s.y.jr > P.year - 4) && hash(`${P.seed}|${P.year}|막힌`) < 0.8) { const j = (P.bonds || []).find(n => near(P, n) && has(n, ['사제', '사매']) && (n.age || 0) >= 9 && (n.realm || 0) <= P.realm && LIFE.TC.canJunior(P, n)); if (j) { s.y.jr = P.year; if (yield* MT.follow(P, LIFE.TC.junior(P, j))) return; } }
    if (P.hurt >= 2) { if (yield* MT.follow(P, back(P))) return; if (room) yield* care(P); return; }
    const t = known.find(n => n.mt.tale && P.year > n.mt.tale.y); if (t && u < 0.75 && (yield* MT.follow(P, tale(P, t)))) return;
    const a = known.find(n => n.mt.miss && P.year > n.mt.miss.y && MT.canGuide(P, n)); if (a && u < 0.85 && (yield* MT.follow(P, again(P, a)))) return;
    const o = known.find(n => n.mt.over != null && P.year > n.mt.over && n.mt.overSaid !== n.mt.over); if (o && u < 0.8 && (yield* MT.follow(P, missed(P, o)))) return;
    if (LIFE.GV && (yield* MT.follow(P, LIFE.GV.year(P, hash(`${P.seed}|${P.year}|준것`))))) return;
    if (!room) return;
    if (u < 0.45 && !(s.y.back > P.year - 2) && (yield* back(P, true))) return;
    if (u < 0.7 && !(s.y.care > P.year - 3) && (yield* care(P))) return;
    if (P.age >= 16 && !(s.y.guide > P.year - 2) && u < 0.6) { const n = MT.juniors(P).find(x => !(M(x).no != null) && !x.mt.miss && !x.mt.tale && !(x.mt.askY > P.year - 3)); if (n) { n.mt.askY = P.year; if (yield* MT.guide(P, n, 'n')) return; } }
  } finally { if (P.alive) P.month = mo0; }
};
// ---------- 점검 도구용: 갈래마다 그 처지를 만들어 실제 길로 부른다(tests/checks/check_mentor.cjs) ----------
MT.CASES = (mk, P) => {
  const set = (rel, tone, age, m) => { const n = mk(rel, tone, age); n.mt = Object.assign({ ok: [] }, m); return n; };
  const L = [];
  for (const w of Object.keys(G.MT_WANT)) L.push({ id: 'mt_guide', h: 'foot', go: t => { mk('사매', '밝음', 17, 2); return MT.guide(P, set('제자', t, 16, { cur: 'foot', want: w }), 'n'); } });
  for (const k of HABS) { L.push({ id: 'mt_guide', h: k, go: t => MT.guide(P, set('제자', t, 16, { cur: k }), 'n') }, { id: 'mt_guide', h: k, go: t => MT.act(P, set('사제', t, 13, { cur: k }), 'lesson') });
    const p = HABS[(HABS.indexOf(k) + 2) % 6];
    for (const h of ['come', 'dawn']) L.push({ id: 'mt_again', h, go: t => { mk('스승', '밝음', 60, 5); return again(P, set('제자', t, 16, { miss: { k, p, y: P.year - 1, way: 'soft' } })); } });
    for (const way of ['soft', 'hard', 'show']) L.push({ id: 'mt_tale', h: { soft: 'win' }[way] || way, go: t => tale(P, set('제자', t, 17, { way, tale: { y: P.year - 1, k, good: true, way } })) });
    L.push({ id: 'mt_tale', h: 'lose', go: t => tale(P, set('사매', t, 14, { tale: { y: P.year - 1, k, good: false, way: 'soft' } })) }); }
  L.push({ id: 'mt_miss', go: t => { const w = set('제자', '밝음', 18, {}); return missed(P, set('제자', t, 16, { over: P.year - 1, overBy: w.id })); } });
  const eld = (r, t) => mk(r, t, r === '스승' ? 60 : 34, 5), C = f => { P.wounds = []; while (!P.wounds.length) I().hurtMe(P, 2, { kind: '외상' }); P.wounds[0].lv = 2; P.hurt = 2; return f(); };
  L.push({ id: 'mt_care', h: 'door', go: t => C(() => { eld('스승', t); return care(P); }) }, { id: 'mt_care', h: 'share', go: t => C(() => { const e = eld('사형', t); if (P.member) e.fid = P.member.fid; else { P.member = { fid: e.fid = Object.keys(G.FACTIONS || {})[0] || 'hwasan' }; } return care(P); }) });
  for (const k of MINEK) L.push({ id: 'mt_care', h: 'spar', go: t => { eld('스승', t); S(P).rc = [cell(P), P.year - 9]; for (const x of MINEK) if (x !== k) S(P).seen['mine' + x] = 1; return care(P); } }, { id: 'mt_back', h: 'equal', go: t => { mk('제자', t, 30, 5).mt = { ok: ['foot'], way: 'soft' }; for (const x of MINEK) if (x !== k) S(P).seen['mine' + x] = 1; return back(P, true); } });
  for (const k of HABS) L.push({ id: 'mt_back', h: 'guard', go: t => C(() => { const f = mk('원수', '거침', 40, 3); f.bond = -50; set('제자', t, 20, { ok: [k], way: 'soft' }); return back(P); }) });
  L.push({ id: 'mt_back', h: 'herb', go: t => C(() => { set('벗', t, 30, { got: P.year - 4 }); return back(P); }) });
  for (const way of ['soft', 'hard', 'show']) L.push({ id: 'mt_back', h: 'child', go: t => back(P, (set('제자', t, 30, { ok: ['foot'], way, y0: P.year - 9 }), true)) });
  L.push({ id: 'mt_back', h: 'thief', go: t => { const w = set('제자', '밝음', 18, {}); set('사제', t, 20, { over: P.year - 3, overSaid: P.year - 3, overBy: w.id, sore: 1 }); P.pills = [{ g: '중품', n: '소환단', from: '약방', y: P.year }]; return back(P, true); } });
  return LIFE.GV ? L.concat(LIFE.GV.CASES(mk, P)) : L;
};
})(typeof window !== 'undefined' ? window : globalThis);
