// 삶의 길(2026-12-27 사용자: 무인이 아닌 삶도 큰 이야기와 이어지고, 한 사람이 여러 일을 하며, 단발이 아니라 이어진다). 설계 docs/design/story/life-paths.md 5절, 쓰는 법 docs/rules/scenario.md.
//  자료 v2/data/calling/*.js → G.CALLING[id] = { id, n 이름, is(P) 지금 그 일을 하면 단(없으면 -1), sk [솜씨 칸, [능력치 둘]], roads { 길: 한 줄 }, cast { 열쇠: { name, sex, role, o 나와의 나이 차, realm, face } }, ev [사건] }
//  사건 { id, t 제목, k 갈래(배움·일·길·문·큰일), rung [낮은 단, 높은 단], age, need 조건 낱말, after [앞 사건], gap 사이 해, w 몫, who 마주 앉는 사람, bg, mo, rep 되풀이하는 해, dies 이 일로 그 사람이 세상을 떠난다(까닭), start 첫걸음이라 먼저 오는 일, main 내 가게나 자리가 있어야 하는 일, play 대본, end { 결말: 연표에 남는 말 } }
//  대본은 v2/engine/activities/leadev.js의 문법 그대로이고 낱말이 몇 개 는다.
//    조건  단:2-4 · 솜:300(이 일의 솜씨) · 돈:100 · 길:살림 · 유품:needle · 업:doctor · 겪음:사건 · 열림:herb · 독(독을 다룬다)
//    결과  die:사람열쇠(그 사람이 세상을 떠난다) · skill+20 · pay+2(이 단의 벌이에 견준 몫 1~4) · road:살림+2 · open:herb(그 길이 열린다) · take:doctor(생업으로 삼는다) · rung+ · item:열쇠 · poison+1 · mend(내 몸이 낫는다)
//    판정  (의술 55)처럼 솜씨 이름을 쓰면 능력치에 솜씨가 더해진다
//  P.v2.call = { done { '일:사건': 해 }, road { 일: { 길: 몫 } }, open { 일: 해 }, who { '일:사람': npc }, out { '일:사건': 결말 }, y 마지막 해 }
(function (G) {
'use strict';
const LIFE = G.LIFE, LV = LIFE && LIFE.LEV; if (!LV || !G.CALLING) return;
const C = LIFE.CALL = {}, D = G.CALLING, I = () => LIFE._in, hash = s => LIFE.LAND.hash(s);
const st = C.st = P => P.v2.call = P.v2.call || { done: {}, road: {}, open: {}, who: {}, out: {}, y: -9 };
C.ids = Object.keys(D);
C.SK = {}; for (const id of C.ids) if (D[id].sk) C.SK[D[id].sk[2] || D[id].n] = id;
const carRung = (P, ids) => { for (const id of ids) if (P.career === id) return P.rung || 0; return -1; };
C.carRung = carRung;
// 직업이 아니라 소속으로 하는 일(표국). 소속의 사다리를 이 길의 단으로 옮긴다
C.facRung = (P, lad, map) => { const m = P.member, f = m && LIFE.facDef(m.fid); return f && f.lad === lad ? map[Math.min(map.length - 1, m.rank || 0)] : -1; };
C.now = (P, id) => D[id].is(P); // 지금 그 일을 업으로 삼으면 단, 아니면 -1
C.rung = (P, id) => { const r = C.now(P, id); if (r >= 0) return r; const s = C.skill(P, id); return s >= 700 ? 4 : s >= 480 ? 3 : s >= 260 ? 2 : s >= 110 ? 1 : 0; };
C.skill = (P, id) => { if (!D[id]) return P.skill[id] || 0; const k = D[id].sk[0]; return k === 'escort' ? Math.max(P.skill.escort || 0, C.now(P, id) * 150) : k === 'office' ? Math.max(P.skill.office || 0, P.skill.scholar || 0, (P.skill.military || 0) * 0.8) : P.skill[k] || 0; };
C.knows = (P, id) => C.now(P, id) >= 0 || !!st(P).open[id] || C.skill(P, id) >= 150;
C.active = P => C.ids.filter(id => C.knows(P, id));
C.road = (P, id) => { const r = st(P).road[id] || {}, l = Object.entries(r).sort((a, b) => b[1] - a[1]); return l.length && l[0][1] >= 2 ? l[0][0] : null; };
const INC = [5, 12, 35, 150, 700, 3000], PAY = [0, 0.3, 0.8, 1.8, 4];
// 솜씨를 얹은 판정
C.check = function (P, nm, dc, extra, label) { const id = C.SK[nm], d = D[id], s = d.sk[1].slice().sort((a, b) => (P.st[b] || 0) - (P.st[a] || 0))[0]; return I().check(P, s, dc, extra + C.skill(P, id) / 22 + (C.now(P, id) >= 0 ? 6 : 0), `${label} ${nm}`); };

// ---------- 대본의 낱말 ----------
LV.TEST = Object.assign(LV.TEST || {}, {
  단: (c, a, b) => { const r = C.rung(c.P, c.call || 'doctor'); return r >= a && r <= (b == null ? 9 : b); }, 솜: (c, a) => C.skill(c.P, c.call || 'doctor') >= a, 돈: (c, a) => (c.P.wealth || 0) >= a,
  길: (c, _a, _b, s) => s.split('/').includes(C.road(c.P, c.call)), 유품: (c, _a, _b, s) => !!(LIFE.PAST && LIFE.PAST.hasRelic(c.P, s)), 업: (c, _a, _b, s) => s.split('/').some(id => D[id] ? C.now(c.P, id) >= 0 : c.P.career === id), 겪음: (c, _a, _b, s) => s.split('/').some(k => st(c.P).done[k.includes('.') ? k.replace('.', ':') : c.call + ':' + k] != null), 열림: (c, _a, _b, s) => C.knows(c.P, s),
  결말: (c, _a, _b, s) => { const [k, v] = s.split('='); return st(c.P).out[c.call + ':' + k] === v; },
});
LV.COND.독 = c => !!(LIFE.POISON && LIFE.POISON.knows && LIFE.POISON.knows(c.P)) || C.skill(c.P, 'herb') >= 200 && !!C.flag(c.P, '독배움');
LV.COND.의술스승계심 = c => !(c.P.bonds || []).some(b => b.alive === false && (b.rels || []).includes('의술 스승')); // 죽은 스승이 나를 보내지 않는다
LV.COND.업없음 = c => !c.P.career && !c.P.member && !c.P.force; LV.COND.직업 = c => !!c.P.career && !c.P.member && !c.P.force; LV.COND.부모 = c => (c.P.bonds || []).some(b => b.alive !== false && (b.rels || []).some(r => r === '아버지' || r === '어머니'));
C.flag = (P, k) => !!(((P.v2.lv || {}).flag || {})['null'] || {})[k];
C.fx = function (P, c, l) {
  const i = I(), T = st(P), id = c.call || (C.active(P)[0]) || 'doctor';
  for (const [k, v] of l) {
    if (k === 'skill') { const s = D[id].sk[0]; P.skill[s] = Math.max(0, Math.min(1000, (P.skill[s] || 0) + v)); }
    else if (k === 'pay') { const n = Math.max(3, INC[Math.min(5, C.rung(P, id))] * PAY[Math.min(4, Math.abs(v))]); P.wealth = v > 0 ? (P.wealth || 0) + n : Math.max(0, (P.wealth || 0) - Math.min(n, (P.wealth || 0) * 0.6)); }
    else if (k === 'road') { const r = T.road[id] = T.road[id] || {}; r[v[0]] = (r[v[0]] || 0) + v[1]; }
    else if (k === 'open') C.open(P, v);
    else if (k === 'take' && v === 'escort') { if (!P.member) P.career = null; if (!P.member) i.join(P, 'escortunion', '짐꾼으로 ', 0, null, '고용'); C.open(P, 'escort', true); } // 표국은 소속이다
    else if (k === 'take') { if (P.career !== v && (G.CAREERS || []).some(x => x.id === v)) i.setCareer(P, v, P.career ? '하던 일을 접고 ' : ''); C.open(P, C.ids.find(x => D[x].sk[0] === v) || id, true); }
    else if (k === 'rung') { const f = (G.CAREERS || []).find(x => x.id === P.career); if (f && C.now(P, id) >= 0 && P.rung + 1 < f.lad.length - 1 && i.rungUp) i.rungUp(P); }
    else if (k === 'item') { LIFE.BAG.add(P, v, D[id].n + ' 일'); }
    else if (k === 'poison') { if (LIFE.POISON && LIFE.POISON.learn) LIFE.POISON.learn(P, v); else P.v2.poisonPt = (P.v2.poisonPt || 0) + v; }
    else if (k === 'mend') { P.hurt = Math.max(0, (P.hurt || 0) - 1); }
    else if (k === 'die') { const n = C.who(P, id, v); if (n && n.alive !== false) { n.alive = false; n.died = P.year; } } // 이 길에서 그 사람이 세상을 떠난다
  }
};
C.open = function (P, id, quiet) { const T = st(P); if (!D[id] || T.open[id]) return; T.open[id] = P.year; const s = D[id].sk[0]; P.skill[s] = Math.max(P.skill[s] || 0, 60); if (!quiet && C.now(P, id) < 0) I().say(P, `${D[id].n}의 길이 조금 열렸다. 하던 일을 그대로 하면서도 이 일이 가끔 나를 찾는다.`, 'path', P.month); };

// ---------- 사람 ----------
C.who = function (P, id, k) {
  const T = st(P), key = id + ':' + k, d = D[id].cast[k]; if (!d) return null; let n = T.who[key] && (P.bonds || []).find(b => b.id === T.who[key].id) || T.who[key]; if (n) { if (n.alive !== false && n.born != null) n.age = P.year - n.born; return n; }
  const age = Math.max(4, d.age != null ? d.age : P.age + (d.o || 0)); n = I().makeNpc(P, d.role, [0, 0], { name: d.name, sex: d.sex, age, martial: (d.realm || 0) > 0 });
  Object.assign(n, { name: d.name, sex: d.sex, age, born: P.year - age, role: d.role, realm: d.realm || 0, stage: 1, martial: (d.realm || 0) > 0, fid: d.fid || null, org: d.fid ? (LIFE.facDef(d.fid) || {}).n || null : d.org || null, title: null, home: P.place, callId: key }); if (d.face) n.face = d.face; return T.who[key] = n;
};
{ const S = LIFE.SIDE, b0 = S && S.byName; if (b0) S.byName = (P, nm) => b0(P, nm) || (P && P.v2 && P.v2.call && Object.values(P.v2.call.who).map(x => (P.bonds || []).find(b => b.id === x.id) || x).find(n => n.name === nm)) || null; }

// ---------- 업적 ----------
// 생업으로 이름을 얻으면 업적으로 남는다. 다음 생의 덕(engine/world/legacy.js)이 이것을 읽는다
const ACH = { doctor: ['이름난 의원', '신의'], herb: ['이름난 약초꾼', '약산의 주인'], merchant: ['이름난 상인', '거상'], farm: ['이름난 농부', '만석꾼'], fisher: ['이름난 어부', '강의 주인'], office: ['이름난 관원', '고을의 어른'], escort: ['이름난 표사', '천하제일표국'], cook: ['이름난 숙수', '천하제일숙수'] };
for (const l of Object.values(ACH)) for (const a of l) if (LIFE.ACHS && !LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);
if (LIFE.ACHS && !LIFE.ACHS.includes('두 가지 삶')) LIFE.ACHS.push('두 가지 삶');
C.ach = function (P) {
  const i = I(); if (!i.addAch) return;
  let n = 0;
  for (const id of C.ids) {
    const r = C.now(P, id), sk = C.skill(P, id);
    if (r >= 0 || sk >= 260) n++; // 업으로 삼았거나, 그만두고도 솜씨가 남았으면 그 삶을 산 것이다
    const a = ACH[id]; if (!a) continue;
    if (r >= 2 || sk >= 420) i.addAch(P, a[0]);
    if (r >= 4 || sk >= 800) i.addAch(P, a[1]); }
  if (n >= 2) i.addAch(P, '두 가지 삶');
};

// ---------- 해마다 ----------
const busy = P => !!(P.jail || P.captivity || P.closed || P.plan === '폐관' || (P.hurt || 0) >= 3 || P.chain && !P.chain.paused || P.flags.madness);
const ctx0 = (P, id) => Object.assign(LV.ctx(P, null, null), { call: id, tags: new Set() });
// 이름이 높거나 윗자리에 앉은 사람에게 설거지와 붓 심부름을 권하지 않는다. 그 일을 업으로 삼은 사람은 빼고 본다
const lofty = P => !!P.force || !!(P.member && (P.member.rank || 0) >= 3) || I().stageOf(P.fame) >= 3;
C.ok = function (P, id, e, deep) { // deep: 큰일의 뒷이야기는 단이 넘어가도 이어진다
  const T = st(P), key = id + ':' + e.id, dn = (T.que || {})[key]; if (dn != null && !(e.rep && P.year - dn >= e.rep)) return false;
  if (e.main && C.now(P, id) < 0) return false; // 간판이 있어야 오는 일
  if (P.walks && P.member && C.now(P, id) < 0 && e.k !== '문' && !(e.k === '큰일' && (e.after || []).length)) return false; // 걷는 화면: 문파나 방회에 몸담은 사람이 남의 생업을 제 일처럼 하지 않는다(2026-12-31 손 플레이: 하오문 조장이 까닭 없이 그물을 걷었다). 벌여 놓은 큰일의 뒤만 이어진다
  const now = C.now(P, id) >= 0; if ((e.start || e.k === '문' && !/문파/.test(e.need || '')) && !now && lofty(P)) return false;
  const a = e.age || [12, 90], up = now && (e.start || e.k === '길') ? 14 : 0; if (P.age < a[0] || P.age > a[1] + up) return false; // 늦게 시작한 사람도 첫걸음과 갈림길은 겪는다
  const r = C.rung(P, id), g = e.rung || [0, 5]; if (!(deep && e.after) && (r < g[0] || r > g[1])) return false;
  for (const x of e.after || []) { const y = T.done[id + ':' + x]; if (y == null || P.year - y < (e.gap == null ? 1 : e.gap)) return false; }
  if (e.year && (P.year < e.year[0] || P.year > e.year[1])) return false;
  try { return !e.need || LV.test(ctx0(P, id), e.need); } catch (x) { return false; }
};
// 소일 글(data/trifle/*.js)이 쓰는 이름표: 길 이름과 겪은 일
const mark = P => { const T = st(P), g = T.tag = {}; for (const id of C.ids) { const r = C.road(P, id); if (r) g[`${id}:${r}`] = 1; } for (const k in T.done) g[k] = 1; };
const put = (P, id, e, at) => { const T = st(P); (T.que = T.que || {})[id + ':' + e.id] = P.year; T.y = P.year; const mo = at || (e.mo ? e.mo : P.walks && e.mo9 ? e.mo9 : 2 + Math.floor(hash(`${P.seed}|${P.year}|${e.id}`) * 10)); P.v2.queue.push({ k: 'call', c: id, id: e.id, y: P.year + (mo > 12 ? 1 : 0), mo: mo > 12 ? mo - 12 : Math.max(mo, P.month || 1) }); }; // que는 차례에 넣은 해, done은 정말로 겪은 해다. 뒷이야기는 done만 본다
C.year = function (P) {
  if (!P.alive || P.age < 8) return; const T = st(P);
  if (P.relics && LIFE.PAST && P.age === 11) for (const x of P.relics.map(i => LIFE.PAST.relic(i))) if (x && x.call) C.open(P, x.call === 'poison' ? 'herb' : x.call);
  for (const id of C.ids) if (C.now(P, id) >= 0 && !T.open[id]) T.open[id] = P.year; // 한 번 업으로 삼았으면 그만둔 뒤에도 아는 일이다
  mark(P); C.ach(P); if (busy(P)) return; const u = k => hash(`${P.seed}|${P.year}|길 ${k}`), act = C.active(P); let n = 0;
  for (const id of act) { const main = C.now(P, id) >= 0, all = D[id].ev.filter(e => e.k !== '문' && C.ok(P, id, e, true)); if (!all.length) continue;
    const next = all.filter(e => e.after && e.k === '큰일'), p = main ? (T.last === P.year - 1 ? 0.5 : 0.78) : 0.3;
    let e = null; if (next.length && u(id + '이어') < 0.85) e = next[Math.floor(u(id + '차례') * next.length)]; else if (n < 1 && u(id) < p) { const l = all.filter(x => !next.includes(x)), rd = C.road(P, id), w = x => (x.w || 10) * (x.road && x.road === rd ? 2.5 : 1) * (x.k === '배움' ? 1.6 : 1) * (x.start ? 40 : 1); let s = l.reduce((a, x) => a + w(x), 0) * u(id + '무엇'); for (const x of l) if ((s -= w(x)) < 0) { e = x; break; } }
    if (e && n < 2) { put(P, id, e); T.last = P.year; n++; } }
  // 아직 모르는 일이 문을 두드린다. 한 생에 세 갈래까지
  if (!n && P.age >= 12 && P.age <= 45 && act.length < 3 && u('문') < 0.13) { const l = C.ids.filter(id => !act.includes(id)).flatMap(id => D[id].ev.filter(e => e.k === '문' && C.ok(P, id, e)).map(e => [id, e])); if (l.length) { const x = l[Math.floor(u('어느 문') * l.length)]; put(P, x[0], x[1]); } }
};
C.scene = function* (P, q, mo) {
  const d = D[q.c], e = d && d.ev.find(x => x.id === q.id), T = st(P); if (!e || !P.alive) return; if (busy(P)) { delete (T.que || {})[q.c + ':' + q.id]; return; } // 묶인 몸이면 다음 해에 다시 온다
  if (!q.force && (e.after || []).some(x => T.done[q.c + ':' + x] == null)) { delete (T.que || {})[q.c + ':' + q.id]; return; }
  // 떠난 사람이 대본에 나오면 그 장면은 오지 않는다(2026-12-27 점검: 장례를 치른 스승이 나를 배웅했다)
  if (!q.force) { const T0 = st(P); for (const k in d.cast) { if (e.dies && k === e.who) continue; if (!new RegExp('(^|\\n)\\s*(\\[[^\\]]+\\]\\s*)?' + d.cast[k].name + '(\\(|:)').test(e.play) && k !== e.who) continue;
    const w = (T0.who || {})[q.c + ':' + k]; const n0 = w && ((P.bonds || []).find(b => b.id === w.id) || w); if (n0 && n0.alive === false) { delete (T0.que || {})[q.c + ':' + q.id]; return; } } }
  T.done[q.c + ':' + q.id] = P.year;
  P.month = mo; const n = e.who ? C.who(P, q.c, e.who) : null; for (const k in d.cast) if (new RegExp('(^|\\n)\\s*(\\[[^\\]]+\\]\\s*)?' + d.cast[k].name + '(\\(|:)').test(e.play)) C.who(P, q.c, k);
  const place = G.PLACES2[P.place] || {}, vars = { town: place.n || '고을', reg: place.r || '', lad: (C.now(P, q.c) >= 0 && LIFE.CALL.title(P, q.c)) || d.n };
  const out = yield* LV.script(P, e, { n, vars, tags: [], full: true, call: q.c }); if (out) T.out[q.c + ':' + e.id] = out;
  for (const x of P.alive ? d.ev : []) if (x.gap === 0 && (x.after || []).includes(e.id) && C.ok(P, q.c, x, true)) put(P, q.c, x, (P.month || mo) + 1); // 며칠 뒤로 이어지는 일은 해를 넘기지 않는다
  if (e.dies && n && P.alive) { n.alive = false; n.died = P.year; n.cause = e.dies; }
  const t = e.end && (e.end[out] || e.end['']); if (t) (P.events = P.events || []).push(`${P.age}세에 ${t}`); if (n && n.v2met !== true && (P.bonds || []).includes(n)) n.v2met = true;
};
// 지금 무어라 불리는가
C.title = function (P, id) { const r = C.now(P, id), f = (G.CAREERS || []).find(x => x.id === P.career); return D[id].title ? D[id].title(P, C.road(P, id), r) : f ? f.lad[P.rung || 0] : D[id].n; };
})(typeof window !== 'undefined' ? window : globalThis);
