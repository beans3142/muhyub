// 사이드 스토리(2026-12-25 사용자): 메인 스토리와 따로 가는 큰 이야기. 한번 시작하면 끝까지 이어지고, 그 사이에 상관없는 사건이 끼어들지 않는다.
// 고정: 세상에서 꼭 일어난다. 해만 생마다 조금 다르다. 내가 닿지 않는 곳에 있으면 남들끼리 치르고 소문만 온다.
// 발생: 조건이 맞을 때 생긴다(kind: '발생', open(P, X)이 참인 해).
// 자료는 src/data/characters/side/*.js(G.SIDE_STORY). 설계와 칸 설명은 docs/design/story/side-stories.md.
(function (G) {
'use strict';
const LIFE = G.LIFE, LV = LIFE && LIFE.LEV, I = () => LIFE._in; if (!LV) return;
const S = LIFE.SIDE = { list: G.SIDE_STORY || [] };
const BY = {}; for (const s of S.list) BY[s.id] = s;
const st = P => P.v2.side = P.v2.side || { done: {}, log: [], n: {} };
S.st = st;
// 이 생에서 그 일이 일어나는 해. 세상의 씨앗으로 정해 두어 다시 셈해도 같다
S.yearOf = function (P, s) {
  let h = 2166136261; for (const c of s.id + ':' + ((P.world && P.world.v2 && P.world.v2.seed) || 0)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return s.y[0] + h % (s.y[1] - s.y[0] + 1);
};
const busy = P => !!(P.jail || P.captivity || P.closed || P.plan === '폐관' || P.hurt >= 3 || P.chain && !P.chain.paused);
// 내가 그 이야기에서 맡을 자리. 자리가 없거나 그 땅에 닿지 않으면 null
const atOf = (P, s) => typeof s.at === 'function' ? s.at(P) : s.at; // 발생 이야기는 생마다 벌어지는 산이 다르다
const roleOf = (P, s) => P.age >= s.age[0] && P.age <= s.age[1] && (s.from || []).concat(atOf(P, s)).some(a => LIFE.REACH.covers(P, a)) ? s.role(P) : P.age >= s.age[0] && P.age <= s.age[1] && s.far && s.far.includes(s.role(P)) ? s.role(P) : null; // far: 위에서 명이 내려와 거리와 상관없이 가는 자리
S.roleOf = roleOf;
// 해가 정해진 이야기가 올해 나를 부르는가. 정월에 먼저 도는 일(src/engine/life.js sagaYear)은 아래 S.year가 차례에 넣기 전이라 이것으로 미리 안다
S.due = P => !!LIFE.REACH && !busy(P) && S.list.some(s => s.kind !== '발생' && st(P).done[s.id] == null && S.yearOf(P, s) === P.year && roleOf(P, s));
S.year = function (P, X) {
  if (!P.alive || !X || !LIFE.REACH) return; const T = st(P);
  for (const s of S.list) {
    if (T.done[s.id] != null) continue;
    if (s.kind === '발생' && LIFE.WHEN && !LIFE.WHEN.due(P, { k: 'side', id: s.id, y: P.year, mo: s.mo })) continue; // 수련하는 해처럼 남의 일이 못 오는 해에 열면 장면을 못 보고 접힌다. 다음 해로 미룬다
    if (s.kind === '발생' ? !s.open(P, X) : S.yearOf(P, s) !== P.year) continue;
    T.done[s.id] = P.year; const mo = Math.max(s.mo, P.month || 1);
    P.v2.queue.push(!busy(P) && roleOf(P, s) ? { k: 'side', id: s.id, y: P.year, mo } : { k: 'side', id: s.id, news: true, y: P.year, mo: Math.min(12, mo + 1) });
  }
};
// 옛 단발 소문을 이야기의 시작으로 돌린다(src/engine/life.js rumorHear, thread:·rumor: 결과). 이야기로 이었거나 이미 겪은 이야기면 참
S.start = function (P, id, mo, site) {
  const s = BY[id], T = P.v2 && st(P); if (!s || !P.alive) return false;
  if (T.done[id] != null) return true;
  if (!s.begin(P, site) || busy(P) || !roleOf(P, s)) return false;
  T.done[id] = P.year; P.v2.queue.push({ k: 'side', id, y: P.year, mo: Math.min(12, Math.max(s.mo, (mo || P.month || 1) + 1)) }); return true;
};
function news(P, s, mo) {
  if (P.age < 8) return; const t = s.news(P, LIFE.REACH.dist(P.place, atOf(P, s))); if (t) I().say(P, t, 'world', mo);
}
// 이야기 속 사람. 한 생 안에서는 같은 사람으로 남는다
S.who = function (P, s, k) {
  const T = st(P), key = s.id + ':' + k, d = typeof s.cast[k] === 'function' ? s.cast[k](P) : s.cast[k]; let n = T.n[key] && (P.bonds || []).find(b => b.id === T.n[key].id) || T.n[key];
  if (n) { n.age = d.born ? P.year - d.born : n.age; return n; }
  const f = d.fid && LIFE.facDef(d.fid);
  n = I().makeNpc(P, d.role, [0, 0], Object.assign({ name: d.name, sex: d.sex, age: P.year - d.born, martial: d.realm > 0 }, f ? { fac: f } : {}));
  if (d.v2id) n.v2id = d.v2id; // 세상에 이름난 사람은 제 얼굴로 나온다
  Object.assign(n, { name: d.name, sex: d.sex, age: P.year - d.born, realm: d.realm, martial: d.realm > 0, fid: d.fid || null, org: f ? f.n : d.org || null, title: d.title || null, face: d.face || null, sideId: key }); T.n[key] = n; return n;
};
S.byName = (P, nm) => { const T = P && P.v2 && P.v2.side; return T && Object.values(T.n).map(x => (P.bonds || []).find(b => b.id === x.id) || x).find(n => n.name === nm) || null; };
S.meet = (P, n, rel, bond) => { if (n.alive === false) return; I().meet(P, n, rel); n.bond = Math.max(-100, Math.min(100, (n.bond || 0) + (bond || 0))); };
S.scene = function* (P, q, mo) {
  const s = BY[q.id]; if (!s || !P.alive) return; P.month = mo; const T = st(P);
  if (q.part) { const p = s.later.find(x => x.id === q.part), L = T.log.find(x => x.id === s.id); if (p && L && !busy(P)) yield* p.play(P, L, api(P, s, L)); return; }
  const role = q.news || busy(P) ? null : roleOf(P, s); if (!role) return news(P, s, mo);
  const L = { id: s.id, y: P.year, role, tags: [role], out: null }; T.log.push(L);
  yield* s.play(P, L, api(P, s, L)); L.mo = P.month || mo; if (!P.alive) return;
  if (L.out === '빠짐') { P.v2.queue.push({ k: 'side', id: s.id, news: true, y: P.year, mo: Math.min(12, mo + 2) }); return; }
  (P.events = P.events || []).push(`${P.age}세에 「${s.n}」${L.end ? `: ${L.end}` : '에 나섰다'}`);
  for (const p of s.later || []) if (p.when(L)) P.v2.queue.push({ k: 'side', id: s.id, part: p.id, y: P.year + p.gap, mo: p.mo });
};
// 대본의 flag:는 마주 앉은 사람 칸에 남는다(src/engine/activities/leadev.js). 세상에 이름난 사람(v2id)과의 장면이면 공용 칸이 아니므로 모든 칸을 본다
const marks = P => new Set(Object.entries((P.v2.lv && P.v2.lv.flag) || {}).flatMap(([id, f]) => Object.keys(f).map(t => id + '|' + t)));
// 장면 하나를 연다. 대본의 ~ out:낱말 은 그대로 다음 장면들의 조건 낱말이 된다
function api(P, s, L) {
  const A = { who: k => S.who(P, s, k), has: t => L.tags.includes(t), tag: t => { if (t && !L.tags.includes(t)) L.tags.push(t); },
    *play(e, k, opt = {}) {
      for (const c in s.cast) A.who(c); // 곁에서 말하는 사람의 얼굴도 미리 정해 둔다
      const flags0 = marks(P);
      const out = yield* LV.script(P, e, { n: k ? A.who(k) : null, tags: L.tags, vars: Object.assign({}, L.vars, opt.vars), ckMod: opt.ckMod || 0, fightOpt: opt.fightOpt || {}, full: true });
      for (const x of marks(P)) if (!flags0.has(x)) A.tag(x.slice(x.indexOf('|') + 1));
      A.tag(out); return out;
    } };
  return A;
}
})(typeof window !== 'undefined' ? window : globalThis);
