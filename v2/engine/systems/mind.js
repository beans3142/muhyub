// 사람의 판단(2026-12-29). 설계와 본뜬 게임: docs/design/world/minds-and-sects.md, docs/research/npc-ai-games.md. 글: v2/data/mind.js. 검사: tools/checks/check_mind.cjs
//  소임   동문마다 맡은 일 하나(순찰·집법·약방·곳간·서고·교습·바깥일). 성격과 나이로 정해지고, 일의 결말로 바뀐다
//  바람   같은 문파 사형제마다 큰 바람 하나(자리·인정·돈·사랑·원한·비밀). 성격이 기울이고, 해가 갈수록 급해진다(p.s)
//  할 일  할 수 있나 → 차마 할 수 있나(성격) → 얼마나 급한가 → 왜 나인가. 까닭이 없으면 나를 빼고 일이 벌어지고 나는 나중에 듣는다
//  낌새   일이 오기 몇 달 전에 한 줄. 그 사이에 찾아가면 내가 먼저 묻는다(M.visit). 넷에 하나는 다른 까닭이 있는 헛짚음이다
//  텀     뼈대·사람·느낌·바람이 최근 일과 겹치는 만큼 몫을 줄인다. 막지는 않는다
//  뒷일   고른 결말마다 한두 해 뒤의 소식. 거절해도 그 사람은 제 뜻대로 움직인다
// 난수는 생의 씨앗·해·사람에서 뽑는다(P.R을 쓰지 않는다). 왜 그 일을 골랐는지는 P.v2.mind.why에 남는다
(function (G) {
'use strict';
const LIFE = G.LIFE, LV = LIFE && LIFE.LEV, D = G.MIND; if (!LV || !D || !LIFE.PS) return;
const M = LIFE.WILL = {}, I = () => LIFE._in, SIB = ['사형', '사저', '사제', '사매'];
const st = M.st = P => P.v2.mind = P.v2.mind || { last: -99, p: {}, tag: [], plan: null, after: [], why: [] };
const rnd = (P, k) => LIFE.PS.hash(`${P.seed}|${k}`) / 4294967296;
const has = (n, l) => (n.rels || []).some(r => l.includes(r));
const me = (P, id) => (P.bonds || []).find(b => b.id === id);
// 얼굴을 볼 수 있는 같은 문파 사형제. 제 대본이 있는 주연은 뺀다
const cell = x => (x.realm || 0) * 3 + (x.stage || 0);
// 글의 「말:」은 그 사람의 말이다. 조건 「처:」는 나의 처지, 「맡음:」은 그 사람의 소임
for (const d of D.DEED) if (!d.ready) { d.play = d.play.replace(/^((?:\? )?(?:\[[^\]]+\] )?)말: /gm, '$1{who}: '); d.ready = true; }
LV.TEST = Object.assign(LV.TEST || {}, { 처: (c, _a, _b, s) => LIFE.SITU.is(c.P, s, c.n), 집: (c, _a, _b, s) => s.split('/').some(k => c.tags.has('집:' + k)), 맡음: (c, _a, _b, s) => s.split('/').some(k => c.tags.has('맡음:' + k)) });
// 집: 내가 몸담은 곳의 결. 집마다 곁에 두는 사람과 나는 일이 다르다(v2/data/mind_homes.js). 소속이 없어도, 있어도 이웃과 벗의 일은 온다
const HOUSE = { clan: '세가', gang: '흑도', bandit: '흑도', demon: '마교', beggar: '개방', guard: '관' }, CREW = ['같은 패', '동료', '벗', '의형제', ...SIB];
const TIE = { 산문: SIB, 빙궁: SIB.concat('동료'), 세가: ['사촌', '형제자매', '동료', ...SIB], 흑도: CREW, 마교: CREW, 개방: CREW, 관: CREW };
const lad = P => { const f = P.member && LIFE.facDef(P.member.fid); return f ? f.lad : ''; };
const house = P => { const m = P.member, f = m && LIFE.facDef(m.fid); if (!f || P.flags.ronin || I().isHead(P) || m.kind === '객경') return ''; if (f.lad === 'sect') return m.kind === '고용' || lay(P) && P.place !== f.at ? '' : f.id === 'bingung' ? '빙궁' : '산문'; return m.kind === '고용' && f.lad === 'clan' ? '' : HOUSE[f.lad] || ''; };
const well = (P, n) => !!n && n.alive !== false && !n.gone && !n.captive && !n.missing && !n.parted && !n.beast && !(n.hurt >= 2) && !(n.v2id && (G.LEAD_EV || {})[n.v2id]) && !has(n, ['원수', '배우자', '정인', '혼약', '스승', '사부', '아버지', '어머니']) && (n.age || 0) >= 14 && (!LIFE.CONT || LIFE.CONT.contact(P, n) === 'visit');
const tie = (P, n) => { if (!well(P, n)) return ''; const h = house(P), own = !!P.member && n.fid === P.member.fid; if (h && has(n, TIE[h]) && (own || h === '세가' && has(n, ['사촌', '형제자매']))) return h; if (P.walks && n.home && n.home !== P.place && n.home !== P.home) return ''; /* 딴 고을에 사는 벗이 이웃처럼 집을 봐 달라고 오지 않는다 */ return !own && !n.fid && has(n, ['이웃', '벗', '의형제']) && !LIFE.SITU.is(P, '산문안') ? '이웃' : ''; }; // 산문 안에는 바깥 일이 오지 않는다
const near = (P, n) => !!tie(P, n), still = (P, n) => !!n && n.alive !== false && !n.gone && (!n.fid || !!P.member && n.fid === P.member.fid);
const lay = P => P.member.kind === '속가' || P.member.disc === '속가제자'; // 절에 살며 배우는 속가제자에게도 온다. 산문을 지키는 일만 뺀다
const home = P => house(P) === '산문';
const busy = P => !!(P.jail || P.captivity || P.closed || P.plan === '폐관' || P.hurt >= 2 || P.chain && !P.chain.paused);
const up = (P, n) => has(n, SIB) ? has(n, ['사제', '사매']) : (n.age || 20) <= P.age - 2; // 나를 높이는 사람
const ctxOf = (P, n) => ({ P, n, tone: LIFE.PS.tone6(n), up: up(P, n), bond: n.bond || 0, age: n.age || 20, monk: LIFE.PS.monk(n), single: !has(n, ['배우자']) && !n.spouse, job: M.job(P, n), house: tie(P, n), realm: n.realm || 0, ahead: cell(P) - cell(n), is: t => LIFE.SITU.is(P, t, n) });
// ---------- 소임 ----------
// 이미 직함이 있으면 그것을 읽고, 없으면 성격과 나이로 맡긴다. 열에 셋쯤은 맡은 것이 없다. 한 소임은 한 사람이 맡는다
const JOBN = {}; for (const k in D.JOB) (JOBN[D.JOB[k].of || '산문'] = JOBN[D.JOB[k].of || '산문'] || []).push(k); // 집마다 소임이 다르다. 표에 없는 집에는 소임이 없다
M.job = function (P, n) {
  const J = st(P).j = st(P).j || {}, h = tie(P, n), a = n.age || 20, g = a < 17 ? 0 : a < 22 ? 1 : 2; let o = J[n.id]; if (o && (!h || (o.h || '산문') === h) && o.g >= g) return o.k; if (!h) return ''; if (o && (o.h || '산문') !== h) o = null; const JOBS = JOBN[h] || []; // 스물둘이 되면 한 번 다시 맡는다. 반쯤은 하던 일을 이어서 한다
  const held = JOBS.filter(k => Object.keys(J).some(id => id !== String(n.id) && J[id].k === k && (P.bonds || []).some(b => String(b.id) === id && b.alive !== false && !b.gone && P.member && b.fid === P.member.fid)));
  let k = JOBS.find(x => D.JOB[x].re.test(`${n.role || ''} ${n.title || ''}`)) || '';
  if (!k && o && o.k && rnd(P, `${n.id}|${n.name}|이어맡음`) < 0.5) k = o.k;
  if (!k && g && rnd(P, `${n.id}|${n.name}|소임|${g}`) < 0.72) { const c = { age: a, realm: n.realm || 0 }, tone = LIFE.PS.tone6(n); k = pick(rnd(P, `${n.id}|${n.name}|소임고름|${g}`), JOBS.filter(x => D.JOB[x].ok(c) && !held.includes(x)), x => D.JOB[x].tone[tone] || 1) || ''; }
  J[n.id] = { k, g, h }; return k;
};
const setJob = (P, n, k) => { const J = st(P).j = st(P).j || {}; for (const id in J) if (J[id].k === k) J[id] = { k: '', g: 2, h: J[id].h }; J[n.id] = { k, g: 2, h: tie(P, n) || '산문' }; };
// 그 소임을 맡은 다른 동문. 얼굴을 볼 수 있는 사람만 센다
const holder = (P, k, not) => (P.bonds || []).find(b => b !== not && near(P, b) && M.job(P, b) === k) || null;
const NAMED = { 순찰: 'guard', 집법: 'law', 약방: 'healer', 곳간: 'store', 서고: 'book', 교습: 'teacher' };
const pick = (r, l, w) => { const s = l.reduce((a, x) => a + w(x), 0); if (!(s > 0)) return null; let v = r * s; for (const x of l) if ((v -= w(x)) < 0) return x; return l[l.length - 1]; };
// ---------- 바람 ----------
M.want = function (P, n) {
  const S = st(P), c = ctxOf(P, n); let p = S.p[n.id];
  if (p && p.young && c.age >= 17 && !(S.plan && S.plan.id === n.id)) { p.young = 0; p.was = null; p.n = (p.n || 0) + 1; } // 어린 날에는 인정만 바란다. 자라면 제 바람이 새로 선다
  else if (p && D.WANT[p.w].ok(c)) return p; const l = Object.keys(D.WANT).filter(k => D.WANT[k].ok(c) && !(p && p.was === k)); if (!l.length) return null;
  const w = pick(rnd(P, `${n.id}|${n.name}|바람|${p ? p.n || 0 : 0}`), l, k => (D.WANT[k].tone[c.tone] || 1) * ((D.WANT[k].job || {})[c.job] || 1));
  return S.p[n.id] = { w, s: rnd(P, n.id + '|급함') * 2, was: p ? p.was : null, n: p ? (p.n || 0) + 1 : 0, young: c.age < 17 ? 1 : 0, did: p && p.did };
};
// ---------- 왜 나인가 ----------
const whyMe = (d, c) => d.me.find(k => D.WHY[k](c)) || null;
const wants = d => [].concat(d.바람);
// 여러 갈래로 적은 소식에서 이 사람과 나에게 처음 맞는 것
const fit = (P, n, l, tags) => { const c = { P, n, tags: new Set(tags), flag: () => false, has: () => false }; return [].concat(l).find(x => !x.if || LV.test(c, x.if)) || null; };
const tagsOf = (P, n, c) => [c.tone].concat(c.job ? '맡음:' + c.job : [], c.up ? '높임' : [], '집:' + c.house, lad(P) === 'bandit' ? '집:산채' : [], Object.keys(NAMED).filter(k => holder(P, k, n)).map(k => '사람:' + k));
const aloneOf = (P, n, d) => { const x = typeof d.alone === 'string' ? d.alone : (fit(P, n, d.alone, tagsOf(P, n, ctxOf(P, n))) || {}).t; return x || ''; };
// ---------- 비슷한 일 사이의 텀 ----------
const HOLD = { 뼈대: 0.85, 사람: 0.5, 느낌: 0.3, 바람: 0.35 }, BACK = 8;
M.cool = function (P, d, n) { let v = 1; for (const t of st(P).tag) { const k = Math.max(0, 1 - (P.year - t.y) / BACK); if (!k) continue; for (const x in HOLD) if (x === '바람' ? wants(d).length === 1 && t[x] === d[x] : t[x] === (x === '사람' ? n.id : d[x])) v *= 1 - HOLD[x] * k; } return v; };
// 낌새는 있었는데 내가 자리를 비웠거나 그 사람을 볼 수 없게 됐다. 혼자 벌인 일의 소식만 듣는다
function drop(P, S) {
  const pl = S.plan, n = me(P, pl.id), d = D.DEED.find(x => x.id === pl.d), w = S.why.filter(x => x.d === pl.d).pop(); S.plan = null; P.v2.queue = P.v2.queue.filter(q => q.k !== 'mind' || q.id === 'roam'); if (w) w.out = '혼자';
  if (!d.job) settle(S, pl.id); if (still(P, n)) { say(P, n, aloneOf(P, n, d), 'bond', 0, pl.o); if (d.hurt && LIFE.GROW) LIFE.GROW.injure(P, n, d.hurt, '외상'); }
}
// ---------- 한 해 ----------
const month = (P, from) => Math.min(12, Math.max(from, P.month || 1));
const arm = P => P.member && P.member.fid === 'shaolin' ? '봉' : '검';
const hall = P => { const f = P.member && LIFE.facDef(P.member.fid); return f && f.rel === '불' ? '계율원' : '집법당'; };
const SAY = (P, n) => has(n, SIB) ? (up(P, n) ? (P.sex === 'f' ? '사저' : '사형') : P.sex === 'f' ? '사매' : '사제') : P.sex === 'f' ? (n.sex === 'f' ? '언니' : '누님') : n.sex === 'f' ? '오라버니' : '형님';
const vars = (P, n, o) => { const v = { arm: arm(P), hall: hall(P), who: n.name, sa: SAY(P, n), boss: lad(P) === 'bandit' ? '두령' : '형님', nest: P.member && P.member.fid === 'river' ? '물 건너 빈 섬' : lad(P) === 'bandit' ? '고개 너머 빈 절터' : '강 건너 빈 창고' }; for (const k in NAMED) { const h = holder(P, k, n); if (h) v[NAMED[k]] = h.name; } const q = o != null && me(P, o); if (q) v.o = q.name; return v; };
const say = (P, n, t, k = 'bond', mo, o, v) => I().say(P, LV.fill({ P, fem: P.sex === 'f', vars: v || vars(P, n, o) }, t), k, mo || P.month || 1);
const push = (P, S, mo) => P.v2.queue.push({ k: 'mind', id: S.plan.id, y: P.year, mo });
const settle = (S, id) => { const p = S.p[id]; if (p) { S.p[id] = { w: p.w, s: -4, was: p.w, n: p.n || 0, young: p.young, did: p.did }; } }; // 한 고비를 넘긴 바람은 한동안 잦아든다
function aftermath(P, S) {
  for (const a of S.after.slice()) { if (a.y > P.year) continue; S.after.splice(S.after.indexOf(a), 1);
    const n = me(P, a.id), d = D.DEED.find(x => x.id === a.d), e = d && d.later[a.out] && fit(P, n, d.later[a.out], a.tags || []); if (!e || !still(P, n)) continue;
    { const ago = P.year - a.y + (e.gap || 1); say(P, n, (P.walks && d.t ? `${ago > 1 ? '몇 해 전' : '지난해'} 그 ${d.t} 일이 있고 나서다. ` /* 앞일을 짚지 않으면 방금 고른 일의 결과처럼 읽힌다 */ : '') + e.t, 'bond', 0, null, a.v || vars(P, n)); } const x = e.fx || {}; if (x.bond) n.bond = Math.max(-100, Math.min(100, (n.bond || 0) + x.bond)); if (x.gold) P.wealth = Math.max(0, (P.wealth || 0) + x.gold); if (x.merit) P.merit = (P.merit || 0) + x.merit;
    if (e.set) setJob(P, n, e.set); if (x.hurt && LIFE.GROW) LIFE.GROW.injure(P, n, x.hurt, '외상'); if (LIFE.RP && LIFE.RP.note) LIFE.RP.note(P, n, 'event', { t: d.t }); }
}
// 흑도·마교·개방에는 제 대본이 없는 또래가 거의 없다. 날마다 보는 얼굴을 둘까지 채운다(녹림·관은 engine/relationships/rapport.js의 같은 패가 하나를 먼저 앉힌다)
const FACE = { 흑도: '같은 패', 마교: '동료', 개방: '같은 패', 관: '같은 패' }, FACE_T = { 흑도: ['돈을 걷으러 갈 때마다 옆에 서는 사람이다.', '잠자리가 내 옆이다.'], 마교: ['갱에서 같은 수레를 끈다.', '밥 줄에서 늘 내 뒤에 선다.'], 개방: ['같은 처마 밑에서 잔다.', '얻은 밥을 늘 반으로 나누는 사람이다.'], 관: ['번을 서는 날이 나와 같다.', '문서방 옆자리에 앉는 사람이다.'] };
function crew(P) {
  const h = house(P), role = FACE[h]; if (!role || P.age < 14 || P.flags.roamUntil > P.year || (P.bonds || []).filter(n => tie(P, n) === h).length >= 2 || rnd(P, P.year + '|새얼굴') > 0.5) return;
  const f = LIFE.facDef(P.member.fid), sex = rnd(P, P.year + '|새얼굴몸') < (h === '흑도' || h === '관' ? 0.2 : 0.4) ? 'f' : 'm', n = I().makeNpc(P, role, [-2, 2], { fac: f, martial: true, sex });
  n.org = f.n; n.fid = f.id; n.home = P.place; n.age = Math.max(15, P.age - 4 + Math.floor(rnd(P, P.year + '|새얼굴나이') * 9)); I().meet(P, n, role); n.bond = Math.max(n.bond || 0, 10);
  const t = FACE_T[h]; I().say(P, LV.fill({ P, vars: { who: n.name } }, `요즘 {who:과와} 자주 마주친다. ${t[Math.floor(rnd(P, P.year + '|새얼굴말') * t.length)]}`), 'bond', P.month || 1);
}
M.year = function (P) {
  if (!P.v2 || !P.alive) return; const S = st(P); aftermath(P, S);
  roamYear(P, S);
  if (P.age < 13 || busy(P)) { if (S.plan) { if (++S.plan.wait <= 3) S.plan.y++; else drop(P, S); } return; } // 내가 큰일에 묶여 있으면 그 사람도 기다린다
  crew(P); const l = (P.bonds || []).filter(n => near(P, n)); for (const n of l) { const p = M.want(P, n); if (p) p.s += 1; }
  if (S.roam || !S.roamed && home(P) && roam(P, S, l.filter(n => tie(P, n) === '산문'))) return;
  if (S.plan) { const n = me(P, S.plan.id); if (!near(P, n) || P.year - S.plan.y > 2) { drop(P, S); return; } if (!P.v2.queue.some(q => q.k === 'mind')) push(P, S, month(P, 3)); return; }
  if (P.year - S.last < 2 || LIFE.DIR && LIFE.DIR.tale(P)) return;
  const C = []; for (const n of l) { const p = S.p[n.id], c = ctxOf(P, n); if (!p) continue;
    for (const d of D.DEED) { if ((d.집 || '산문') !== c.house) continue; if (d.job ? !d.job.includes(c.job) : p.s < 2 || !wants(d).includes(p.w)) continue; // 소임이 거는 일은 바람과 상관없이 온다
      if (d.formal && lay(P) || (p.did || []).includes(d.id) || S.why.some(x => x.d === d.id && x.out) || d.tone && !d.tone.includes(c.tone) || d.if && !d.if(c)) continue;
      const o = d.other ? l.filter(x => x !== n && (x.age || 0) >= 16 && M.job(P, x) !== '순찰' /* 밤에 도는 것이 일인 사람은 의심받지 않는다 */).sort((x, y) => rnd(P, P.year + '|얽힘|' + x.id) - rnd(P, P.year + '|얽힘|' + y.id))[0] : null; if (d.other && !o) continue;
      const cool = M.cool(P, d, n), k = ((d.fit || {})[c.job] || 1) * ((d.fit || {})[c.tone] || 1), by = whyMe(d, c); C.push({ n, d, o, w: (d.job ? 1 : Math.min(3, p.s / 2)) * cool * k, cool, by, s: p.s, want: p.w, tone: c.tone, job: c.job }); } }
  if (!C.length || rnd(P, P.year + '|올해') >= Math.min(0.6, C.reduce((a, x) => a + x.w, 0) * 0.22)) return;
  const g = pick(rnd(P, P.year + '|누구'), C, x => x.w); if (!g) return; const { n, d } = g, oid = g.o ? g.o.id : null, note = { y: P.year, id: n.id, n: n.name, d: d.id, w: g.want, tone: g.tone, job: g.job, s: +g.s.toFixed(1), cool: +g.cool.toFixed(2), by: g.by }; S.why.push(note); S.last = P.year;
  const T = { y: P.year, 뼈대: d.뼈대, 사람: n.id, 느낌: d.느낌, 바람: d.job ? '' : g.want };
  if (!g.by) { note.out = '혼자'; S.tag.push(T); settle(S, n.id); say(P, n, aloneOf(P, n, d), 'bond', 0, oid); if (d.hurt && LIFE.GROW) LIFE.GROW.injure(P, n, d.hurt, '외상'); return; } // 나를 찾을 까닭이 없다. 나중에 들었다
  if (!d.job) { // 소임으로 오는 일에는 낌새가 없다. 맡은 일을 하러 올 뿐이다
    const hs = d.hint ? [d.hint] : D.WANT[g.want].hint.filter(x => !x[2] || x[2] === g.job), h = hs[Math.floor(rnd(P, P.year + '|낌새') * hs.length)]; say(P, n, h[0]);
    if (rnd(P, P.year + '|헛') < 0.25) { note.out = '헛짚음'; S.p[n.id].s = 0; P.v2.newsQ = P.v2.newsQ || []; P.v2.newsQ.push({ y: P.year, mo: Math.min(12, (P.month || 1) + 5), t: LV.fill({ P, fem: P.sex === 'f', vars: vars(P, n) }, h[1]) }); return; } }
  S.plan = { id: n.id, d: d.id, y: P.year, by: g.by, o: oid, wait: 0 }; S.tag.push(T); push(P, S, month(P, (P.month || 1) + 3));
};
// ---------- 강호 한 바퀴 ----------
// 스승이 나를 볼 때가 됐다고 여기면 사형·사저 하나와 함께 산 아래로 내보낸다. 길에서 나는 일은 앞장선 사람의 바람에서 나온다. 돌아오면 스승이 따로 묻는다
const R = D.ROAM, i2 = () => LIFE._in;
const master = P => (P.bonds || []).find(b => b.alive !== false && !b.gone && has(b, ['스승', '사부']) && P.member && b.fid === P.member.fid) || null;
function roam(P, S, l) {
  if (P.age < 15 || P.age > 19 || P.realm < 1 || P.flags.roamUntil > P.year || P.flags.errandY > P.year - 3 || P.flags.jinsan > P.year || P.comp || !LIFE.boundWhy(P) || P.v2.queue.some(q => q.k === 'mind')) return false;
  const e = l.filter(n => !up(P, n) && (n.age || 0) <= 45).sort((a, b) => (b.bond || 0) - (a.bond || 0)), a = e[0]; if (!a) return false; const o = l.filter(n => n !== a && (n.age || 0) <= 30).sort((x, y) => (y.bond || 0) - (x.bond || 0))[0]; if (!o) return false;
  if (rnd(P, P.year + '|강호') > 0.3 + 0.12 * (P.age - 15) + 0.15 * (P.realm - 1)) return false; // 내 무공과 나이를 보고 스승이 정한다
  S.roam = { a: a.id, b: o.id, w: S.p[a.id] ? S.p[a.id].w : '인정', y: P.year, at: 'go' }; S.why.push({ y: P.year, id: a.id, n: a.name, d: 'roam', w: S.roam.w, by: '스승' }); P.v2.queue.push({ k: 'mind', id: 'roam', y: P.year, mo: Math.min(12, (P.month || 1) + 2) }); return true;
}
function roamYear(P, S) {
  for (const x of (S.roamLater || []).slice()) { if (x.y > P.year) continue; S.roamLater.splice(S.roamLater.indexOf(x), 1); const a = me(P, x.a); if (a && a.alive !== false && P.member && a.fid === P.member.fid && R.after[x.k]) i2().say(P, LV.fill({ P, fem: P.sex === 'f', vars: { a: a.name, arm: arm(P) } }, R.after[x.k]), 'bond', P.month || 1); }
  const r = S.roam; if (!r) return; if (P.year - r.y > 1 || !P.member || r.at === 'go' && P.year > r.y) { S.roam = null; return; }
  if (r.at === 'back' && !P.v2.queue.some(q => q.k === 'mind' && q.id === 'roam')) P.v2.queue.push({ k: 'mind', id: 'roam', y: P.year, mo: Math.min(12, (P.month || 1) + 1) });
}
function* roamScene(P, mo) {
  const S = st(P), r = S.roam; if (!r) return; const a = me(P, r.a), b = me(P, r.b), m = master(P), f = P.member && LIFE.facDef(P.member.fid); if (!a || a.alive === false || !b || !f) { S.roam = null; return; } P.month = mo;
  const v = { a: a.name, b: b.name, m: m ? m.name : '장로', arm: arm(P) }, job = M.job(P, a), run = (e, n, tags) => LV.script(P, Object.assign({ pool: true }, e), { n, vars: v, tags: ['바람:' + r.w].concat(job ? '맡음:' + job : [], r.three ? '셋' : [], tags || []) });
  if (r.at === 'go') {
    if (!home(P) || busy(P) || !near(P, a) || !near(P, b)) { S.roam = null; S.why = S.why.filter(x => x.d !== 'roam'); return; }
    const l = i2().placesInRange(P, ['성', '진'], 1), to = l.length ? l[Math.floor(rnd(P, P.year + '|갈곳') * l.length)] : null; if (!to) { S.roam = null; return; } v.to = G.PLACES2[to[0]].n;
    S.roamed = P.year; const out = yield* run(R.go, a); if (out === '남음' || !P.alive) { S.why[S.why.length - 1].out = out; S.roam = null; a.bond = (a.bond || 0) - 1; return; }
    r.three = out === '셋'; P.flags.errandY = P.year; P.flags.roamUntil = P.year + 1; P.flags.roamBack = P.plan; P.plan = '강호 유람'; P.merit = (P.merit || 0) + 4; P.comp = a.id; P.flags.circleComp = { id: a.id, until: P.flags.roamUntil }; i2().moveTo(P, to[0]);
    r.at = 'road'; P.v2.queue.push({ k: 'mind', id: 'roam', y: P.year, mo: Math.min(12, mo + 4) }); return;
  }
  if (r.at === 'road') { if (busy(P) || P.comp !== a.id) { S.roam = null; return; } r.road = yield* run(R.road, a); r.at = 'back'; r.y = P.year; const n = S.why.filter(x => x.d === 'roam').pop(); if (n) n.out = r.road; return; }
  S.roam = null; if (!home(P) || busy(P) || !near(P, a) || !r.road) return; yield* run(R.back, a, ['길에서:' + r.road]);
  if (LIFE.RP && LIFE.RP.note) LIFE.RP.note(P, a, 'together', { t: '강호 한 바퀴', fight: false }); (S.roamLater = S.roamLater || []).push({ y: P.year + 1, a: a.id, k: r.road + r.w });
}
// ---------- 장면 ----------
// 앞서 이 사람의 일을 들어주었거나 거절했으면 그 말부터 꺼낸다. 첫 용건 바로 앞에 넣는다
function past(P, n, c, d) {
  const w = st(P).why.filter(x => x.id === n.id && x.d !== d.id && x.gain != null).pop(), k = !w ? null : w.out === '거절' ? '거절' : w.gain >= 5 ? '도움' : null, l = k && D.PAST[k][c.tone]; if (!l) return d.play;
  const i = d.play.search(/^\{who\}: /m); return i < 0 ? d.play : d.play.slice(0, i) + l[c.up && l[1] ? 1 : 0] + '\n' + d.play.slice(i);
}
function* play(P, n, first) {
  const S = st(P), pl = S.plan, d = D.DEED.find(x => x.id === pl.d), c = ctxOf(P, n), o = pl.o != null ? me(P, pl.o) : null; if (d.other && !near(P, o)) { drop(P, S); return; } S.plan = null; P.v2.queue = P.v2.queue.filter(q => q.k !== 'mind' || q.id === 'roam');
  const tags = tagsOf(P, n, c).concat('왜:' + pl.by, first ? '먼저물음' : []), v = vars(P, n, pl.o), b0 = n.bond || 0, help = d.by || {}, held = Object.fromEntries(Object.values(help).map(k => [k, holder(P, k, n)]));
  const out = yield* LV.script(P, { id: 'mind_' + d.id, t: d.t, bg: d.bg, play: past(P, n, c, d), pool: true }, { n, tags, vars: v });
  const note = S.why.filter(x => x.d === d.id).pop(); if (note) { note.out = out || '끝'; note.first = !!first; note.gain = (n.bond || 0) - b0; } S.last = P.year; if (!d.job) settle(S, n.id); const p = S.p[n.id]; if (p) p.did = (p.did || []).concat(d.id);
  const RP = LIFE.RP && LIFE.RP.note; if (RP) LIFE.RP.note(P, n, 'event', { t: d.t }); if (!P.alive || !out) return;
  if (d.set && d.set[out]) setJob(P, n, d.set[out]);
  const h = help[out] && held[help[out]]; if (h) { h.bond = Math.min(100, (h.bond || 0) + 3); if (RP) LIFE.RP.note(P, h, 'event', { t: d.t }); } // 함께 거든 동문도 이 일을 기억한다
  if (o && d.oBond && d.oBond[out]) { o.bond = Math.max(-100, Math.min(100, (o.bond || 0) + d.oBond[out])); if (RP) LIFE.RP.note(P, o, 'event', { t: d.t }); }
  if (d.later[out]) S.after.push({ y: P.year + [].concat(d.later[out])[0].gap, id: n.id, d: d.id, out, tags, v });
}
M.scene = function* (P, q, mo) { if (q.id === 'roam') { yield* roamScene(P, mo); return; } const S = st(P), n = me(P, q.id); if (!S.plan || S.plan.id !== q.id || busy(P) || !near(P, n)) return; P.month = mo; yield* play(P, n, false); };
// 낌새를 보고 내가 먼저 찾아갔다(engine/relationships/rapport.js)
M.visit = function* (P, n) { const S = P.v2 && P.v2.mind; if (!S || !S.plan || S.plan.id !== n.id || (D.DEED.find(x => x.id === S.plan.d) || {}).job || !near(P, n)) return false; yield* play(P, n, true); return true; };
})(typeof window !== 'undefined' ? window : globalThis);
