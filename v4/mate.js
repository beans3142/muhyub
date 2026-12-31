/* global Game, LIFE */
// 동행(2026-12-31 사용자: 「동행(나를 따라오는) 것도 만들고」). 아는 사람에게 같이 다니자고 하면 곁을 따라 걷는다.
//  V4.mate.row(P, m, n)   말 거는 창에 놓을 줄. 같이 다니자고 하거나, 이미 함께 있으면 그만 헤어지자고 한다. 없으면 null
//  V4.mate.on(n)          지금 나를 따라다니는가
//  V4.mate.step(dt)       따라 걷기, 해 질 녘에 돌아가기
// 따라오는 사람은 내가 밟은 자리를 그대로 밟는다. 길을 따로 찾지 않으니 담을 뚫거나 딴 데로 돌지 않고, 문도 내가 연 문으로 따라 들어온다.
// 두 가지다. 잠깐 따라나선 사람은 해가 지거나 달이 바뀌거나 고을을 떠나면 제 집으로 간다. 수행으로 들어온 내 사람(v4/bond.js)은 날마다, 먼 길에도 함께 다닌다.
(G => { 'use strict'; const V4 = G.V4 = G.V4 || {}, X = V4.mate = { l: [] }, S = () => V4.stage, F = () => V4.folk, B = () => V4.bond, H = s => LIFE.LAND.hash(s), mo = P => P.year * 12 + (P.month || 1), has = (n, re) => (n.rels || []).some(r => re.test(r)), KIN = /아내|남편|배우자|아들|딸|자녀|자식|형제|자매|형|아우|동생|누이|누나|오라버니|언니/, OLD = /아버지|어머니|할머니|할아버지/;
const servant = n => !!(n.post9 && n.post9.k === '수행'), temp = n => X.l.some(q => q.n === n), on = X.on = n => servant(n) || temp(n), MAX = 3;
const YES = [['좋소. 마침 할 일도 없었소. 어디로 가오?', '좋아. 마침 할 일도 없었어. 어디로 갈까?', '좋아요. 마침 할 일도 없었어요. 어디로 갈까요?'], ['그럽시다. 앞장서시오.', '그러자. 앞장서.', '그래요. 앞장서세요.'], ['잠깐, 신만 고쳐 신고. 됐소, 갑시다.', '잠깐, 신만 고쳐 신고. 됐다, 가자.', '잠깐만요, 신만 고쳐 신고요. 됐어요, 가요.']];
const NO = { 일: ['오늘은 안 되겠소. 집에 할 일이 밀렸소.', '오늘은 안 되겠다. 집에 할 일이 밀렸어.', '오늘은 안 되겠어요. 집에 할 일이 밀렸어요.'], 밤: ['해가 졌는데 어딜 가오. 내일 봅시다.', '해가 졌는데 어딜 가. 내일 보자.', '해가 졌는데 어딜 가요. 내일 봬요.'], 정: ['같이 다닐 만큼 아는 사이는 아닌 것 같소.', '우리가 같이 다닐 만큼 아는 사이는 아니잖아.', '같이 다닐 만큼 아는 사이는 아닌 것 같아요.'], 몸: ['나는 걸음이 느려서 짐만 될 거요. 다녀오시오.', '나는 걸음이 느려서 짐만 된다. 다녀오너라.', '저는 걸음이 느려서 짐만 돼요. 다녀오세요.'] };
const BYE = ['그럼 나는 이만 가 보겠소. 살펴 가시오.', '그럼 나는 이만 가 볼게. 살펴 가.', '그럼 저는 이만 가 볼게요. 살펴 가세요.'], DUSK = ['해가 졌소. 나는 이만 들어가겠소.', '해 졌다. 나는 이만 들어갈게.', '해가 졌어요. 저는 이만 들어갈게요.'], KIDUSK = ['해 졌다. 늦으면 엄마한테 혼나.', '해 졌다. 늦으면 엄마한테 혼나.', '해가 졌어요. 늦으면 엄마한테 혼나요.'];
// 따라나설까. 식구와 가까운 벗은 나서고, 서먹한 사이는 사양한다. 하는 일이 있는 어른은 그날그날 다르다
const why = (P, n) => { const h = F().hour, age = n.age || 30, b = n.bond || 0, day = H([P.seed, n.id, mo(P), '동행'].join('|')); if (h > 19.5 || h < 5.5) return '밤'; if (age > 66) return '몸'; if (has(n, KIN)) return b < -20 ? '정' : ''; if (has(n, OLD)) return day < .45 ? '일' : ''; if (b < 25) return '정'; return day < .75 - b / 125 ? '일' : ''; };
const join = (P, m, n) => { X.l.push({ n, t: 0, mo: mo(P), at: P.place }); m.fix = 0; if (n.wk9 !== mo(P)) { n.wk9 = mo(P); B().up(P, n, 1); } };
const leave = (P, n, line) => { const i = X.l.findIndex(q => q.n === n), m = F().of(n); if (i >= 0) X.l.splice(i, 1); if (!m) return; m.fix = 0; m.run = 0; S().halt(m); m.rest = 1.5; if (line && V4.town) V4.town.put(m, B().q(P, n, line), 2600, 'bark'); };
X.row = (P, m, n) => { if (servant(n) || P.age < 6 || S().plan().road || (n.age || 30) < 5 || P.captivity || P.jail) return null; if (temp(n)) return ['그만 헤어지자고 한다', () => { V4.meet.board(P, m, n, B().q(P, n, BYE), 0, { opts: [], gone: () => leave(P, n) }); }]; if (X.l.length >= MAX || has(n, /스승|사부|장문|원수/)) return null;
  return ['같이 다니자고 한다', () => { const w = n.nw9 === mo(P) ? '일' : why(P, n); if (w) { if (w !== '밤') n.nw9 = mo(P); return V4.meet.board(P, m, n, B().q(P, n, NO[w])); } join(P, m, n); V4.meet.board(P, m, n, B().q(P, n, YES[Math.floor(H([P.seed, n.id, mo(P), '답'].join('|')) * YES.length)]), 0, { opts: [['앞장선다', null]] }); }]; };
// ---------- 따라 걷기 ----------
let trail = [], last = null, talk = 26; const GAP = .7, STEP9 = .16;
const mark = me => { if (me.high || me.leap) return; const e = trail[trail.length - 1]; if (e && Math.hypot(e[0] - me.x, e[1] - me.y) > 3) trail = []; if (!e || !trail.length || Math.hypot(e[0] - me.x, e[1] - me.y) > STEP9) { trail.push([me.x, me.y]); if (trail.length > 90) trail.shift(); } };
// 내 발자국을 거슬러 back만큼 뒤의 자리
const spot = (me, back) => { let x = me.x, y = me.y, s = 0; for (let i = trail.length - 1; i >= 0; i--) { const d = Math.hypot(trail[i][0] - x, trail[i][1] - y); s += d; [x, y] = trail[i]; if (s >= back) return i; } return 0; };
let my9 = 0, at9 = null; const gauge = (me, dt) => { if (at9 && dt > 0) { const d = Math.hypot(me.x - at9[0], me.y - at9[1]); if (d < 3) my9 += (d / dt - my9) * Math.min(1, dt * 6); } at9 = [me.x, me.y]; };
// 내 걸음에 맞춰 걷고, 벌어진 만큼만 더 빨리 걷는다. 벌어진 만큼만 보고 걸었더니 먼 길에서 늘 세 칸 뒤에 있었다
const pace = (m, len, back) => { const st = S().plan(), sp = Math.max(.8, m.sp) * (st && st.road ? 1 : .5), v = Math.max(sp * .8, my9 + (len - back) * 2); return Math.min(v / sp, 14 / sp); };
const beside = (st, me, k) => { const g = st.grid(), c = g.near(Math.floor(me.x) - 3 - k, Math.floor(me.y) - 2, 4); return c && !st.cover(c[0], c[1]) ? c : null; };
const follow = (st, me, m, k, dt) => { const d = st.near(m, me), back = GAP * (k + 1); m.dim = 1; m.fix = 1; m.mate9 = 1; if (d > 24) { const c = beside(st, me, k); if (c) { st.halt(m); m.x = c[0] + .5; m.y = c[1] + .5; m.z = st.grid().z(m.x, m.y); m.a = 0; } return; }
  if ((m.f9 = (m.f9 || 0) - dt) > 0) return; m.f9 = my9 > 3 ? .04 : .18; const to = spot(me, back); if (!trail.length) { if (d > 1.4 && !m.path) st.walk(m, [me.x, me.y], { stop: back, run: 1.6 }); return; }
  let i = -1, b = 1.5; for (let j = 0; j <= to; j++) { const e = Math.hypot(trail[j][0] - m.x, trail[j][1] - m.y); if (e < b) { b = e; i = j; } } if (i < 0) { if (d < back + .3) { if (m.path) st.halt(m); return; } if (!m.path || (m.g9 = (m.g9 || 0) + 1) > 7) { m.g9 = 0; st.walk(m, trail[to], { run: pace(m, d, back) }); } else m.run = pace(m, d, back); return; }
  if (d < back + .12 && !me.path && !me.push) { if (m.path) st.halt(m); if (me.idle > .5 && !m.say) st.face(m, me); return; } const p = trail.slice(i + 1, to + 1).map(q => [q[0], q[1], 0]); if (!p.length) return; let len = 0; [[m.x, m.y]].concat(p).reduce((a, q) => { len += Math.hypot(q[0] - a[0], q[1] - a[1]); return q; }); m.path = p; m.done = null; m.hand = 0; m.run = pace(m, d, back); st.dirty(); };
X.step = dt => { const P = typeof Game !== 'undefined' && Game.P, st = S(); if (!P || !st.on || !st.me || !st.plan()) return; const me = st.me; if (last !== st.plan()) { last = st.plan(); trail = []; at9 = null; my9 = 0; } mark(me); gauge(me, dt);
  for (const q of X.l.slice()) { const n = q.n; if (P.auto || n.alive === false || q.mo !== mo(P) || q.at !== P.place || P.jail) { leave(P, n); continue; } const m = F().of(n), home = n.family && P.home === P.place; if (m && F().hour > 20.5 && !home && !V4.flow.covered() && !m.say) leave(P, n, (n.age || 30) < 13 ? KIDUSK : DUSK); q.t += dt; }
  const l = []; for (const m of F().on) { const n = m.who; if (!n) continue; if (!on(n)) { if (m.mate9) { m.mate9 = 0; m.fix = 0; } continue; } const w = B().walk; if (m.busy || V4.chat.who === m || w && w.m === m || servant(n) && !temp(n) && (F().hour > 21.5 || F().hour < 6)) { if (!m.busy) m.fix = 0; continue; } l.push(m); } l.forEach((m, k) => follow(st, me, m, k, dt));
  if (l.length && (me.path || me.push) && (talk -= dt) <= 0) { talk = 38 + Math.random() * 30; const m = l[Math.floor(Math.random() * l.length)]; if (!m.say && !m.bark && !V4.flow.covered() && st.near(m, me) < 3) V4.town.put(m, B().q(P, m.who, B().WAYSIDE[Math.floor(Math.random() * B().WAYSIDE.length)]), 2600, 'bark'); } };
// 먼 길에도 수행은 함께 걷는다
X.road = (P, o) => { const st = S(), g = st.me; let k = 0; for (const n of P.bonds || []) { if (!servant(n) || n.alive === false || k >= MAX) continue; const id = G.npcFace(n, P), m = st.add({ id, sex: n.sex, x: g.x - .8 * (k + 1), y: g.y + .4, n: n.name, who: n, cm: V4.cast.cm(id, n), sp: 2, kind: 'known', yaw: .6, tag: 1 }); m.k = V4.garb.kin(P, n, m.k); m.plan = []; m.fix = 1; F().on.push(m); k++; } void o; };
})(typeof window !== 'undefined' ? window : globalThis);
