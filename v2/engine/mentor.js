// 후진 양성과 도움 주고받기(LIFE.MT). 설계: docs/mentor.md. 글: v2/data/act_mentor.js. 검사: tools/check_mentor.cjs
// 사람마다 장부(n.mt)를 두고 지도 비무·나눔·보살핌·돌아옴이 모두 그것을 읽고 쓴다. 장부에 없는 일은 돌아오지 않는다.
//   n.mt  { ok 고친 버릇들, cur 지금 버릇, miss { k, p, y, way } 어긋난 지도, way soft|hard|show, tale { y, k, good, way } 아직 못 들은 소식, no 내가 거절한 해, got 약을 받은 해, over 못 받은 해 }
//   P.mt  { n 일마다 센 수, y 일마다 마지막 해, seen 이 생에 쓴 토막글 }
// 밖에서 부르는 것: year(P) 해마다 · act(P, n, k) 찾아가서 고른 일 · share(P) 간직한 약을 꺼낼 때 · note(P, n) 인연 카드의 한 줄
// 자라는 셈은 GROW.teach·GROW.pill만 쓴다. 사람을 고르는 난수는 씨앗에서 뽑아 다른 사건의 주사위를 덜 흔든다.
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const MT = LIFE.MT = {}, I = () => LIFE._in, J = (w, p) => I().J(w, p);
const has = (n, l) => (n.rels || []).some(r => l.includes(r));
const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const S = MT.st = P => P.mt || (P.mt = { n: { guide: 0, give: 0, care: 0, back: 0 }, y: {}, seen: {} });
const M = MT.of = n => n.mt || (n.mt = { ok: [] });
const count = (P, k) => { const s = S(P); s.n[k]++; s.y[k] = P.year; };
const near = (P, n) => n && n.alive !== false && !n.gone && !n.captive && !n.missing && !n.beast && !n.storyOnly && !n.parted && !(n.cut && n.cut.m) && !(n.hurt >= 2) && (!LIFE.CONT || LIFE.CONT.contact(P, n) === 'visit') && (!LIFE.V3 || LIFE.V3.canCast(P, n));
const cell = n => (n.realm || 0) * 3 + (n.stage || 0), mine = P => (P.realm || 0) * 3 + (P.stage || 0);
const sameFac = (P, n) => !!P.member && n.fid != null && n.fid === P.member.fid;
MT.has = has; MT.near = near;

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
const run = MT.run = function* (P, id, n, title, arg) {
  const a = Object.assign({ cast: { n } }, arg); a.label = Object.assign({ call: callOf(P, n), yard: yardOf(P) }, arg && arg.label);
  const g = LIFE.ACT.run(P, { id, n: title, arg: a }, P.month); let r = g.next();
  while (!r.done) { if (r.value) r.value._mt = id; r = g.next(yield r.value); }
  if (LIFE.RP && LIFE.RP.saw && n.alive !== false) LIFE.RP.saw(P, n); n.met = P.year;
};
const left = (P, id, n, arg) => G.ACT_LEFT(P, id, Object.assign({ cast: { n } }, arg));
const remember = (P, n, k, o) => LIFE.RP && LIFE.RP.note(P, n, k, Object.assign({ m: P.month }, o));

// 가르친 셈. 맞게 짚었는지에 따라 든다. 경지가 올랐으면 그 이름을 돌려준다
const AMT = { hard: 0.85, soft: 0.7, show: 0.65 };
function lesson(P, n, k, p, way) {
  const m = M(n), good = k === p; m.way = way || m.way || 'soft'; m.cur = good ? null : k;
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
const elderOf = (P, n) => (P.bonds || []).find(x => x !== n && near(P, x) && has(x, ['스승', '사부', '사형', '사저']) && cell(x) >= mine(P)) || null;
function* again(P, n) {
  const m = M(n), x = m.miss, e = elderOf(P, n), clue = ['soft', 'hard', 'show'].filter(w => w !== x.way)[Math.floor(hash(`${P.seed}|${n.id}|${x.y}`) * 2)];
  const arg = { k: x.k, p: x.p, clue, points: points(P, n, x.k, x.p), done: (what, p) => {
    m.miss = null;
    if (what === 'more') { m.cur = null; m.tale = { y: P.year, k: x.k, good: false, way: x.way }; return null; }
    count(P, 'guide'); const r = lesson(P, n, x.k, what === 'elder' ? x.k : p, m.way);
    if (!r.good) { m.miss = null; m.cur = null; m.tale = { y: P.year, k: x.k, good: false, way: x.way }; } // 두 번 어긋나면 버릇은 싸움에서 드러난다
    return r; } };
  if (e) arg.cast = { n, e }; if (e) arg.label = { e: `${e.rels.find(r => ['스승', '사부', '사형', '사저'].includes(r))} ${e.name}` };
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
  if (!left(P, 'mt_tale', n, arg)) return false;
  if (LIFE.GROW) LIFE.GROW.fought(P, n, { win: x.good, gap: 0, real: true, me: false });
  if (n.alive === false) return false;
  yield* run(P, 'mt_tale', n, x.good ? '제자의 싸움' : '지고 돌아온 사람', arg); return true;
}

// ---------- 찾아가서 고른 일(engine/rapport.js doAct) ----------
MT.act = function* (P, n, k) {
  if (!['lesson', 'test', 'guide'].includes(k) || P.auto || !MT.canGuide(P, n)) return false;
  const m = M(n); if (m.miss) return yield* again(P, n);
  return yield* MT.guide(P, n, 'me');
};
// ---------- 인연 카드의 한 줄 ----------
const FIXED = { foot: '늦던 뒷발', breath: '참던 숨', eyes: '손끝만 보던 눈', form: '외운 차례로만 치던 것', fear: '먼저 물러나던 것', rush: '먼저 덤비던 것' };
MT.note = function (P, n) {
  const m = n.mt; if (!m) return ''; const out = [];
  if (m.ok.length) out.push(`${J(m.ok.map(k => FIXED[k]).join(', '), '을를')} 내가 고쳐 주었다.`);
  if (m.miss) out.push('지난번에 짚어 준 것은 아직 효과가 없다.');
  if (m.no != null) out.push('봐 달라는 부탁을 내가 거절했다.');
  return out.join(' ');
};
// ---------- 한 해 ----------
MT.year = function* (P) {
  if (P.age < 12 || P.captivity || P.jail || (P.hurt || 0) >= 3 || P.plan === '폐관' || (P._askN && P._askN.y === P.year && P._askN.n >= 7)) return;
  const mo0 = P.month; P.month = 2 + Math.floor(hash(`${P.seed}|${P.year}|달`) * 9);
  try {
    const s = S(P), u = hash(`${P.seed}|${P.year}|지도`), known = (P.bonds || []).filter(n => n.mt && near(P, n));
    for (const n of known) if (n.mt.tale && P.year - n.mt.tale.y > 4) n.mt.tale = null; // 철 지난 소식은 버린다
    const t = known.find(n => n.mt.tale && P.year > n.mt.tale.y); if (t && u < 0.75 && (yield* tale(P, t))) return;
    const a = known.find(n => n.mt.miss && P.year > n.mt.miss.y && MT.canGuide(P, n)); if (a && u < 0.85 && (yield* again(P, a))) return;
    if (P.age >= 16 && !(s.y.guide > P.year - 2) && u < 0.6) { const n = MT.juniors(P).find(x => !(M(x).no != null) && !x.mt.miss && !x.mt.tale && !(x.mt.askY > P.year - 3)); if (n) { n.mt.askY = P.year; if (yield* MT.guide(P, n, 'n')) return; } }
  } finally { if (P.alive) P.month = mo0; }
};
// ---------- 점검 도구용: 갈래마다 그 처지를 만들어 실제 길로 부른다(tools/check_mentor.cjs) ----------
MT.CASES = (mk, P) => {
  const set = (rel, tone, age, m) => { const n = mk(rel, tone, age); n.mt = Object.assign({ ok: [] }, m); return n; };
  const L = [];
  for (const k of HABS) { L.push({ id: 'mt_guide', h: k, go: t => MT.guide(P, set('제자', t, 16, { cur: k }), 'n') }, { id: 'mt_guide', h: k, go: t => MT.act(P, set('사제', t, 13, { cur: k }), 'lesson') });
    const p = HABS[(HABS.indexOf(k) + 2) % 6];
    for (const h of ['come', 'dawn']) L.push({ id: 'mt_again', h, go: t => { mk('스승', '밝음', 60, 5); return again(P, set('제자', t, 16, { miss: { k, p, y: P.year - 1, way: 'soft' } })); } });
    for (const way of ['soft', 'hard', 'show']) L.push({ id: 'mt_tale', h: { soft: 'win' }[way] || way, go: t => tale(P, set('제자', t, 17, { way, tale: { y: P.year - 1, k, good: true, way } })) });
    L.push({ id: 'mt_tale', h: 'lose', go: t => tale(P, set('사매', t, 14, { tale: { y: P.year - 1, k, good: false, way: 'soft' } })) }); }
  return L;
};
})(typeof window !== 'undefined' ? window : globalThis);
