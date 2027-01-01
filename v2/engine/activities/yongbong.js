// 용봉지회 진행(2026-12-24 사용자 요구로 새로 짬). 대본은 v2/data/yongbong.js.
// 며칠의 자리(2026-12-25): 가는 길(누구의 이름으로, 같이 가는 사람의 볼일) → 도착과 방 → 첫날 저녁 → 관문 → 낮의 자리 → 본선 → 마지막 밤 → 떠나는 아침 → 돌아가는 길.
// 저녁·낮·마지막 밤은 누구와 보낼지 내가 고른다. 떨어져도 남은 날은 그대로 있다. 두 사람이 맞붙는 큰 비무는 넷이 남은 다음의 두 판뿐이다.
// 안면을 튼 사람과는 다음 해의 편지, 그다음 해의 방문, 다음 대회의 재회로 이어진다(Y.tie, 줄은 v2.js의 v2Slot이 Y.slot을 부른다).
// 기록(P.tournaments)의 모양은 engine/combat/tournaments.js와 같다.
(function (G) {
'use strict';
const LIFE = G.LIFE, V2 = G.V2, LV = LIFE && LIFE.LEV, I = () => LIFE._in;
if (!LV || !G.YB) return;
const scr = (P, e, o) => LV.script(P, e, Object.assign({ full: true }, o)); // 대회는 저녁부터 마지막 밤까지 이어지는 한 편이라 큰 화면으로 본다
const Y = G.YB, T = LIFE.TOURNAMENT;
const PEERS = G.V2_PEERS || [], PEOPLE = G.V2_PEOPLE || [];
const SIDE_OK = ['정', '중', '관'];
const realmOf = (p, y) => PEERS.includes(p) ? V2.peerRealm(p, y) : V2.realmAt(p, y);
const stepOf = (p, y) => { const c = LIFE.GROW ? LIFE.GROW.cellOf(LIFE._curP, p.id, y) : null; return c == null ? realmOf(p, y) * 3 : c; }; // 초입·완숙·극까지 본 높이
const facT = p => { const f = p.fid && I().facDef(p.fid); return f ? f.t : '중'; };
const pickR = (P, l) => l[Math.floor(P.R() * l.length)];

// 문파마다 대표를 뽑는다(2026-12-29 사용자: 억지로 만나는 게 아니라 자연스럽게 대표로 선정되고 와야 한다).
// 주연은 그 문파에서 가장 뛰어난 후기지수라 언제나 먼저 뽑힌다. 남는 자리를 나머지가 실력, 재능, 타고난 몸과 성정으로 다툰다. 다음 차례 하나는 수행으로 따라가 비무대에는 서지 않는다.
// 떠도는 사람은 제 발로 오고, 관부 사람은 하나만 비무에 나가고 나머지는 대회장을 지킨다. 한 번 뽑은 명단은 세계에 적어 두고 그해 내내 쓴다
const SEATS = f => (f.prestige || 0) >= 3 ? 3 : (f.prestige || 0) >= 2 ? 2 : 1;
// 장로들은 지금의 무공만 보지 않는다(2026-12-29 사용자). 타고난 지체는 아직 덜 여물었어도 먼저 눈에 들고, 큰 자리에서 물러서지 않는 성정을 높이 치고, 문파의 이름을 맡기기 어려운 성정은 뒤로 미룬다
const FIT = [[/지체$|^선골$/, 5], [/검재|도재|창재|권재|천재|재능$|싸움 감각|천생신력|^불연$|^도골$/, 2], [/승부욕|호승심|대담함|호방함|집념|꺾이지 않는 고집|흔들리지 않는 손/, 1], [/시기심|속을 알 수 없음|성급함|불같음|술을 좋아함/, -1]];
const fit = g => (((G.V2_LEADS || {})[g.p.id] || {}).traits || {}).born ? G.V2_LEADS[g.p.id].traits.born.reduce((a, t) => a + ((FIT.find(f => f[0].test(t)) || [0, 0])[1]), 0) : 0;
const star = g => ((G.V2_LEADS || {})[g.p.id] || {}).tier === '주연' && facT(g.p) !== '관'; // 관부의 곽은설은 대회장을 지켜보러 온다
const luck = (P, id) => { let h = P.seed | 0; for (const c of id + P.year) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
const worth = (P, g) => g.cell + ((g.p.talent || 88) - 80) / 6 + fit(g) + (star(g) ? 99 : 0) + luck(P, g.p.id);
Y.able = able; // v4/hong.js가 맹문 앞에 지금 살아 있는 후기지수를 세울 때 읽는다
Y.reps = function (P) {
  const X = P.world.v2, all = X.ybReps = X.ybReps || {}; if (all[P.year]) return all[P.year];
  const by = {}, r = all[P.year] = { rep: {}, aide: [] };
  for (const g of able(P)) if (g.p.fid && !g.p.ronin) (by[g.p.fid] = by[g.p.fid] || []).push(g);
  const my = Y.standing(P) === '문중' ? P.member.fid : null; // 내가 나가면 우리 문파의 한 자리는 내 것이다
  for (const fid in by) {
    const f = I().facDef(fid); if (!f) continue;
    const w = g => worth(P, g), l = by[fid].filter(g => g.p.name !== P.name).sort((a, b) => w(b) - w(a)), n = Math.max(SEATS(f) - (my === fid ? 1 : 0), l.filter(star).length);
    r.rep[fid] = l.slice(0, n).map(g => g.p.id); r.aide.push(...l.slice(n, f.t === '관' ? 99 : n + 1).map(g => g.p.id));
  }
  return r;
};
// 대표가 정해졌다는 소문. 우리 문파가 먼저고, 나머지는 이름난 후기지수를 보내는 곳부터
Y.repNews = function (P) {
  const r = Y.reps(P), i = I(), nm = {}; for (const p of PEERS.concat(PEOPLE)) nm[p.id] = p.name;
  const mine = P.member && P.member.fid, top = Object.fromEntries(able(P).map(g => [g.p.id, g.cell])), f = Object.keys(r.rep).filter(k => r.rep[k].length).sort((a, b) => (b === mine) - (a === mine) || r.rep[b].filter(id => star({ p: NAMED[nm[id]] })).length - r.rep[a].filter(id => star({ p: NAMED[nm[id]] })).length || (I().facDef(b).prestige || 0) - (I().facDef(a).prestige || 0) || (top[r.rep[b][0]] || 0) - (top[r.rep[a][0]] || 0)).slice(0, 5);
  if (!f.length) return '';
  return `올가을 낙양의 용봉지회에 나갈 대표들이 정해졌다. ${f.map(k => `${i.J(i.facDef(k).n, '은는')} ${r.rep[k].map((id, j, l) => j < l.length - 1 ? i.J(nm[id], '과와') : i.J(nm[id], '을를')).join(' ')} 보낸다`).join('. ')}고 했다.`.replace(/보낸다\. /g, '보내고, ');
};
// 그해 대회장에 온 이름난 후기지수
function guests(P) {
  const r = Y.reps(P), rep = new Set(Object.values(r.rep).flat()), aide = new Set(r.aide);
  return able(P).filter(g => !g.p.fid || g.p.ronin || rep.has(g.p.id) || aide.has(g.p.id)).map(g => Object.assign(g, { aide: aide.has(g.p.id) }));
}
// 나갈 나이와 실력이 되는 사람
function able(P) {
  const X = P.world.v2, out = [], seen = new Set();
  for (const p of PEERS.concat(PEOPLE)) {
    const age = P.year - p.born, q = X.people[p.id];
    if (V2.isPlayer(P, p.id) || age < 15 || age > 29 || seen.has(p.name) || !SIDE_OK.includes(facT(p)) && !p.ronin || q && q.diedY != null) continue;
    const b = (P.bonds || []).find(b => b.v2id === p.id); if (b && (b.alive === false || b.captive || b.missing || (b.hurt || 0) >= 2)) continue;
    const realm = realmOf(p, P.year); if (realm < 1) continue;
    seen.add(p.name); out.push({ p, age, cell: stepOf(p, P.year), realm: Math.max(realm, b ? b.realm || 0 : 0), lead: !!(G.LEAD_EV || {})[p.id] || (G.V2_LEADS || {})[p.id] && G.V2_LEADS[p.id].tier === '주연' });
  }
  return out.sort((a, b) => b.realm - a.realm || b.cell - a.cell || (b.lead ? 1 : 0) - (a.lead ? 1 : 0) || (b.p.talent || 80) - (a.p.talent || 80));
}
const npcOf = (P, g, rel) => PEERS.includes(g.p) ? V2.meetPeer(P, g.p, rel) : V2.meetV2(P, g.p, rel);
const FORMAL = n => !Y.casual.includes(n);

// ---------- 나가는 자격과 처지 ----------
// 일류부터 이름을 올린다. 이류라도 이름난 문파의 제자면 사형들의 짐을 들고 따라가 어울리고 배운다
// 제 발로 가는 판에서는 사파에 몸담은 사람과 악명이 앞선 사람을 명부에 올리지 않는다(2026-12-30 사용자). 소속 없는 낭인은 받는다
Y.barred = P => { if (!P.walks) return null; const f = P.member && I().facDef(P.member.fid); return f && /^[사암마]$/.test(f.t) ? '사파' : LIFE.renown(P).face === '악명' ? '악명' : null; };
Y.standing = function (P) {
  if (Y.barred(P)) return null;
  const f = P.member && I().facDef(P.member.fid), t = f && f.t, big = !!f && SIDE_OK.includes(t) && (f.prestige || 0) >= 1;
  if (T.eligibility(P, '용봉').ok) return t === '사' || t === '암' ? '사파' : big ? '문중' : '홀로';
  if (P.realm === 2 && f && f.lad === 'sect' && big && P.age >= 15 && P.age <= 24 && !P.jail && !P.captivity && !(P.hurt >= 2) && !P.flags.quiet && !P.flags.crippled) return '수행';
  return null;
};
const elderOf = P => { const f = P.member && I().facDef(P.member.fid); return !f ? '어른' : f.lad === 'clan' ? '숙부' : f.t === '관' ? '천호' : '장로'; };

// ---------- 대본 입히기 ----------
// 통성명하기 전이면 「?이름:」은 ???가 되고 <아는 말|모르는 말>이 갈린다(소개 규칙 I1)
const NAMED = {}; for (const p of PEERS.concat(PEOPLE)) if (!NAMED[p.name]) NAMED[p.name] = p;
const bondBy = (P, nm) => { const p = NAMED[nm]; return p ? (P.bonds || []).find(b => b.v2id === p.id) : null; };
const known = (P, nm) => !!bondBy(P, nm);
function dress(P, e) {
  const need = e.need || (e.who ? [e.who] : []), all = need.every(nm => known(P, nm));
  const f = t => String(t || '').replace(/^(\s*(?:\[[^\]]+\]\s*)?)\?([가-힣]+)/gm, (m, a, nm) => a + (known(P, nm) ? nm : '???')).replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => need.filter(nm => a.includes(nm)).every(nm => known(P, nm)) && need.some(nm => a.includes(nm)) ? a : b);
  return { e: Object.assign({}, e, { play: f(e.play), hint: f(e.hint) }), tag: need.length ? [all ? '앎' : '모름'].concat(need.filter(nm => !known(P, nm)).map(nm => '첫' + nm)) : null };
}
const inY = (P, y) => !y || P.year >= y[0] && P.year <= y[1];

// ---------- 한 번의 용봉지회 ----------
Y.run = function* (P) {
  const i = I(), st = Y.standing(P); if (!st) { const w = Y.barred(P); if (Y.going(P)) { P.flags.ybGo = null; const at = P.place === 'luoyang' && !P.road; i.say(P, w ? at ? Y.barText.door[w] : Y.late.away : at ? Y.barText.unfit : Y.late.away, 'ng', P.month); } return { result: '접수 불가' }; }
  const s = { kind: '용봉', name: '용봉지회', year: P.year, phase: '접수', qualifiers: [], matches: [], log: [], enteredMain: false, place: null, result: '진행 중', invited: false };
  P.tournaments = P.tournaments || {}; if (P.tournaments[`${P.year}:용봉`]) return P.tournaments[`${P.year}:용봉`];
  P.tournaments[`${P.year}:용봉`] = s;
  const log = (t, c) => { s.log.push(t); i.say(P, t, c || 'path', P.month); };
  const all = guests(P), elder = elderOf(P), f = P.member && i.facDef(P.member.fid);
  const done = P.flags.ybSeen = P.flags.ybSeen || {}, F = P.flags.ybTie = P.flags.ybTie || {}; // ybSeen: 본 대본, ybTie: 안면을 튼 사람마다 무엇까지 이어졌나
  const V = { P, s, st, all, elder, done, F, tags: [st], seen: [], lad: f ? f.lad : null, bond0: new Map((P.bonds || []).map(b => [b, b.bond || 0])), here: new Set(all.map(g => g.p.name)) };
  for (const nm of ['석대웅', '방철호', '허인수']) { const p = NAMED[nm], q = p && P.world.v2.people[p.id]; if (p && P.year - p.born >= 15 && !(q && q.diedY != null)) V.here.add(nm); } // 낙양에 살거나 대회를 지키러 온 사람. 비무대에는 서지 않는다
  V.here.delete(P.name); for (const nm of [...V.here]) { const b = bondBy(P, nm); if (b && (b.alive === false || b.captive || b.missing || b.name !== nm)) V.here.delete(nm); }
  if (f && f.lad === 'sect' && ['shaolin', 'emei', 'wudang'].includes(f.id)) V.tags.push('출가'); if ((P.wealth || 0) >= 10) V.tags.push('돈');

  if (st === '수행') { // 짐을 들고 따라간다
    yield* evening(V); if (!P.alive) return s; yield* day(V, true); if (!P.alive) return s;
    const nf = P.flags.ybFollow = (P.flags.ybFollow || 0) + 1; // 처음은 「짐을 든 사람」, 다시 따라가면 아직 안 본 장면. 「세 번째 낙양」은 세 번째부터
    yield* scr(P, use(V, done.h_follow ? Y.home.filter(h => h.if === '수행' && h.id !== 'h_follow' && (h.id !== 'h_follow5' || nf >= 3)) : Y.home.filter(h => h.id === 'h_follow')), { vars: { elder }, tags: V.tags });
    s.result = '수행'; s.phase = '종료'; return s;
  }
  // 참가할지는 내가 정한다. 제 발로 가는 판에서는 봄에 이미 정했다
  const nth = V.nth = P.flags.ybCount = (P.flags.ybCount || 0) + 1, go = P.flags.ybGo; P.flags.ybGo = null;
  if (go && !P.auto) {
    if (P.place !== 'luoyang' || P.road || go.y !== P.year || (P.month || 8) > (go.near ? 10 : 9)) { P.flags.ybCount--; s.result = '불참'; s.reason = '늦음'; s.phase = '종료'; log(P.place === 'luoyang' && !P.road ? Y.late.there : Y.late.away, 'ng'); return s; }
  } else if (!P.auto) {
    const why = nth > 1 ? '낙양에서 다시 용봉지회가 열린다. 지난번에 본 얼굴들도 올 것이다. 이번에도 가겠는가?' : '올가을 낙양에서 용봉지회가 열린다. 서른이 안 된 젊은 무인들이 며칠을 같이 묵으며 겨루고 사귀는 자리다. 가겠는가?';
    const a = yield { ask: '용봉지회', noVar: true, notice: true, text: (st === '문중' ? `${i.J(elder, '이가')} 나를 불렀다. ` : '') + why, month: P.month, options: [['낙양으로 간다', '가을 한 철을 쓴다'], ['올해는 가지 않는다', '하던 일을 한다']] };
    if (a === 1) { P.flags.ybCount--; s.result = '불참'; return s; }
  }

  // 1. 누구의 이름으로, 누구와 가는가
  let rep = null;
  if (st === '문중') { const g = all.find(g => g.p.fid === P.member.fid && !g.aide && g.realm >= 2 && Math.abs(g.realm - P.realm) <= 1); if (g) rep = npcOf(P, g, '아는 사람'); }
  const call = rep && !done.call_rep ? Y.call.find(c => c.id === 'call_rep') : use(V, Y.call.filter(c => c.if !== '동행' && (c.if || '홀로') === st && inY(P, c.y) && (!c.again || nth >= (c.min || 2))));
  done[call.id] = P.year;
  const how = yield* scr(P, call, { n: call.if === '동행' ? rep : null, vars: { elder, rep: rep ? rep.name : '' }, tags: V.tags });
  if (!P.alive) return s; if (how) V.tags.push(how); s.standing = how;
  if ((P.hurt || 0) >= 2) { s.result = '접수 불가'; s.reason = '부상'; log('짐을 싸다가 주저앉았다. 다친 몸으로는 갈 수 없었다. 깃발은 다른 사람이 들고 떠났다.', 'muted'); return s; }
  mates(V, rep); yield* road(V);

  // 낙양에 머무는 동안은 있는 곳이 낙양이다(비무 배경, 화면 머리말). 떠날 때 되돌린다
  const from = go && go.y === P.year && go.from || [P.place, P.region]; V.home = () => { [P.place, P.region] = from; }; P.place = 'luoyang'; P.region = (G.PLACES2.luoyang || {}).r || P.region;
  try { yield* stay(V, log); } finally { if (P.alive) V.home(); }
  if (!P.alive || s.result === '실격') return s;
  yield* homeward(V);
  return s;
};
// 제 발로 가는 판(P.walks는 v4/flow.js가 건다). 봄에 기별이 오고, 팔월까지 낙양에 닿아 있어야 나갈 수 있다. 늦으면 그해는 끝이다
Y.calls = P => !!P.walks && !P.auto && Y.standing(P) !== '수행';
Y.going = P => P.flags.ybGo && P.flags.ybGo.y === P.year ? P.flags.ybGo : null; // 가기로 한 해인가. 길(journey.js)과 화면이 묻는다
Y.near = (P, mo) => { const g = Y.going(P); if (mo !== 8 || !g) return false; const X = P.road, W = LIFE.GO, ok = X ? X.to === 'luoyang' && !X.back : P.pendingTravel === 'luoyang'; if (!ok) return false; const pl = W.plan(P, 'luoyang'); if (!pl || pl.mo > 1) return false; g.near = 1; return true; }; // 길이 며칠 늦어 팔월에 걸렸다. 한 달 안에 닿을 거리면 명부를 닫지 않고 기다린다
Y.bid = function* (P, mo) { // 봄의 기별. 물었으면 참
  if (!Y.calls(P) || mo >= 8 || Y.going(P)) return false; const i = I(), st = Y.standing(P), again = (P.flags.ybCount || 0) > 0;
  const a = yield { ask: '용봉지회', noVar: true, notice: true, text: (st === '문중' ? `${i.J(elderOf(P), '이가')} 나를 불렀다. ` : '') + (again ? Y.bidText.again : Y.bidText.first), month: mo, options: [['가겠다고 한다', '팔월 전에 낙양에 닿아야 한다'], ['올해는 가지 않는다', '하던 일을 한다']] };
  if (a === 1) return true;
  P.flags.ybGo = { y: P.year, from: [P.place, P.region] }; P.v2.queue.push({ k: 'yongbong', y: P.year, mo: 8 }); i.say(P, P.place === 'luoyang' ? Y.bidText.home : Y.bidText.go, 'path', mo); return true;
};
function* stay(V, log) {
  const { P, s, all, done, elder } = V, i = I();
  // 2. 도착한 날과 첫날 저녁
  yield* arrive(V); if (!P.alive) return s;
  yield* evening(V); if (!P.alive) return s;

  // 3. 관문: 한 번 떨어지면 한 번 더 설 수 있다
  let pass = false; const used = new Set(V.mates.map(m => m.n.name));
  for (let k = 0; k < 2 && !pass; k++) {
    s.phase = '관문'; const e = use(V, Y.gate.filter(g => g.id !== (V.gate || {}).id)); V.gate = e;
    const pool = all.filter(g => Y.casual.includes(g.p.name) && V.here.has(g.p.name) && !(P.member && g.p.fid === P.member.fid) && !used.has(g.p.name)), g = pool.find(g => V.seen.includes(g.p.name) && P.R() < 0.6) || pickR(P, pool); if (!g) break;
    used.add(g.p.name); const n = npcOf(P, g, '아는 사람');
    const r = yield* scr(P, e, { n, vars: { foe: n.name }, tags: V.tags, ckMod: (P.realm - 2) * 8 - 14 }); if (!P.alive) return s;
    pass = r === '통과'; s.qualifiers.push({ stage: e.t, opponent: n.name, realm: n.realm, win: pass });
  }
  if (!pass) { s.result = '예선 탈락'; log(line(V, 'out', ['저녁에 본선 명부가 나붙었다. 아래에서부터 끝까지 읽었다. 내 이름은 없었다. 그래도 대회는 며칠이 더 남아 있었다.', '본선 명부에 이번에는 내 이름이 없었다. 짐을 싸는 대신 구경할 자리를 찾기로 했다.', '명부를 두 번 읽었다. 두 번 다 내 이름은 없었다. 아는 이름은 여럿 있었다.', '명부 앞에서 돌아섰다. 낙양에 온 까닭이 비무만은 아니었다.']), 'ng'); }
  else {
    s.enteredMain = true; s.phase = '본선';
    log(line(V, 'in', ['본선 명부가 나붙었다. 이름은 모두 열여섯이었다. 내 이름은 가운데쯤에 있었다.', '본선 명부에 이번에도 내 이름이 올랐다. 아는 이름 옆이었다.', '명부 앞에 선 사람들이 내 이름을 소리 내어 읽었다. 본선이었다.', '본선에 올랐다. 내 이름은 맨 윗줄 가까이에 있었다.']), 'big');
    if (LIFE.EP && LIFE.EP.onTournament) LIFE.EP.onTournament(P, 16);
  }

  // 4. 낮의 자리와 본선
  yield* day(V, !pass); if (!P.alive) return s; settle(V);
  const field = lineup(P, all); s.field = field.map(g => ({ id: g.p.id, name: g.p.name, realm: g.realm, age: g.age }));
  const big = field.filter(g => g.p.fid && i.facDef(g.p.fid)).sort((a, b) => star(b) - star(a)); if (big.length > 1) log(`명부에는 ${big.slice(0, 7).map(g => `${i.facDef(g.p.fid).n}의 ${g.p.name}`).join(', ')} 같은 이름이 올라 있었다.`, 'world');
  if (pass) { yield* bouts(V, field, log); if (!P.alive || s.result === '실격') return s; }
  if (!V.second) { yield* day(V, true); if (!P.alive) return s; }
  s.phase = '종료';
  const top = V.top = s.result === '우승' || s.place <= 4 && s.result === '본선 탈락';
  if (s.result === '우승') {
    i.addAch(P, '용봉지회 우승'); i.addFame(P, T.rules.용봉.fame); P.wealth += T.rules.용봉.prize; P.flags.bigWin = true; P.v2.yongbongWin = P.year; if (P.member) P.merit = (P.merit || 0) + (V.tags.includes('대표') ? 40 : 25);
    P.events.push(`${P.age}세에 용봉지회에서 우승했다`);
    if (!done.h_win) { done.h_win = P.year; const last = s.matches[s.matches.length - 1]; yield* scr(P, Y.home.find(h => h.id === 'h_win'), { n: P.bonds.find(b => b.name === last.opponent) || null, vars: { elder }, tags: V.tags }); }
  } else {
    if (top) { i.addAch(P, '용봉지회 입상'); i.addFame(P, Math.round(T.rules.용봉.fame / 10) + 300); P.wealth += Math.round(T.rules.용봉.prize / 4); if (P.member) P.merit = (P.merit || 0) + 15; }
    const met = new Set(s.matches.map(m => m.opponent)), w = field.find(g => g.p.id === '위소청' && P.year === 1517) || field.find(g => !met.has(g.p.name) || s.matches.some(m => m.opponent === g.p.name && !m.win));
    if (w) { s.champion = w.p.name; log(`그해 비단 띠는 ${i.J(w.p.name, '이가')} 둘렀다.`, 'world'); }
  }

  // 5. 마지막 밤, 떠나는 아침, 돌아가는 길
  if ((P.hurt || 0) >= 2) log('마지막 밤은 의원의 막사에 누워서 보냈다. 멀리서 노랫소리가 들렸다.', 'muted'); else { yield* lastNight(V); if (!P.alive) return s; }
  yield* leave(V);
}
const use = (V, l) => { const f = l.filter(x => !V.done[x.id]), x = pickR(V.P, f.length ? f : l); V.done[x.id] = V.P.year; return x; };
const line = (V, k, l) => { const K = 'ln_' + k, c = V.done[K] = (V.done[K] || 0) + 1; return l[Math.min(c, l.length) - 1]; }; // 몇 번째로 겪는 일인가에 따라 다른 줄
const play = function* (V, e, o = {}) { // 한 사람의 자리면 그 사람을 앞에 세운다. 둘 이상이면 얼굴이 섞이지 않게 비워 둔다
  const need = e.need || (e.who ? [e.who] : []), d = dress(V.P, e); V.done[e.id] = V.P.year;
  const n = o.n || (need.length === 1 ? personOf(V, need[0]) : null); for (const nm of need) if (!V.seen.includes(nm)) V.seen.push(nm);
  return yield* scr(V.P, d.e, Object.assign({ ckMod: 6 }, o, { n, tags: V.tags.concat(d.tag || [], o.tags || []) }));
};
const personOf = (V, nm) => { const g = V.all.find(g => g.p.name === nm) || { p: NAMED[nm] }; return bondBy(V.P, nm) || npcOf(V.P, g, '아는 사람'); };
const seats = (V, l) => l.filter(e => !V.done[e.id] && inY(V.P, e.y) && (e.need || []).every(nm => V.here.has(nm)));
function some(P, l, k) { const out = [], pool = l.slice(); while (out.length < k && pool.length) { const x = pool.find(e => e.w) || pickR(P, pool); pool.splice(pool.indexOf(x), 1); out.push(x); } return out; }
const PICK = ['가', '나', '다', '라'];
function* choose(V, ask, bg, text, l) { // l: [{hint, go}]. 낙양의 배경 그대로 대화 화면에서 고른다(갈림길 창을 쓰면 사문 배경이 뜬다)
  if (l.length === 1) return yield* l[0].go();
  const r = yield* scr(V.P, { id: 'pick', t: ask, bg, play: `${text}\n${l.map((x, k) => `* ${x.hint} -> ${PICK[k]}`).join('\n')}\n${l.map((x, k) => `# ${PICK[k]}\n~ out:${PICK[k]}\n-> 끝`).join('\n')}` }, { tags: V.tags });
  return yield* l[Math.max(0, PICK.indexOf(r))].go();
}
const seatOpt = (V, e, o) => ({ hint: dress(V.P, e).e.hint, go: () => play(V, e, o) });
// 대회장에 온 주연의 이야기 하나를 고를 자리로 세운다(대본은 주연 파일의 yb)
function leadSeat(V, when) {
  const P = V.P, l = []; for (const id of Object.keys(G.LEAD_EV || {})) if (LV.PERSON[id] && V.here.has(LV.PERSON[id].name)) for (const e of LV.list(P, id, 'yb')) if (e.yb === when) l.push({ id, e });
  if (!l.length) return null; const mine = l.filter(x => (P.bonds || []).some(b => b.v2id === x.id)), x = pickR(P, mine.length ? mine : l), nm = LV.PERSON[x.id].name;
  return { hint: known(P, nm) ? `${I().J(bondBy(P, nm).name, '을를')} 찾아본다` : when === 'before' ? '숙소에 들지 않고 저잣거리를 걸어 본다' : '대회 이야기로 떠들썩한 거리로 나가 본다', go: () => LV.play(P, x.id, x.e, P.month) };
}

// ---------- 같이 가는 사람 ----------
const HIGH = new Set(['haeyo', 'hapsyo', 'hao']);
const upTo = (P, n) => HIGH.has((LIFE.SP.rel(P, n) || {}).reg);
function mates(V, rep) {
  const { P, st, all } = V, i = I(); V.mates = [];
  let l = [];
  if (st === '홀로') { // 떠도는 처지의 동행. 한 번 사귄 사람과 다시 온다
    let n = (P.bonds || []).find(b => b.ybPal && b.alive !== false && !b.captive && !b.missing && (b.hurt || 0) < 2 && b.age <= 29);
    if (!n) { n = i.makeNpc(P, '떠돌이 무인', [-1, 0], { band: [2, 3], age: Math.min(26, Math.max(16, P.age + Math.floor(P.R() * 4) - 1)) }); i.meet(P, n, '아는 사람'); n.ybPal = P.year; V.newPal = true; }
    l = [n];
  } else {
    l = (P.bonds || []).filter(b => b.alive !== false && P.member && b.fid === P.member.fid && b.age >= 15 && b.age <= 29 && !b.captive && !b.missing && (b.hurt || 0) < 2 && (b.bond || 0) > -20 && !(b.rels || []).some(r => /원수|스승|제자|수하|자식/.test(r)));
    for (const g of all) if (l.length < 2 && P.member && g.p.fid === P.member.fid && g.p.name !== P.name && !l.some(b => b.v2id === g.p.id)) l.push(npcOf(P, g, '아는 사람'));
    l.sort((x, y) => (y === rep) - (x === rep) || (y.bond || 0) - (x.bond || 0)); l = l.slice(0, 2);
  }
  const fits = (w, n) => !V.done[w.id] && (!w.not || !(w.not === '세가' ? V.lad === 'clan' : w.not === st)) && (!w.only || (w.only === '세가' ? V.lad === 'clan' && st === '문중' : w.only === st)) && V.nth >= (w.min || 1) && (!w.ok || w.ok(P, n, V.tags));
  ['a', 'b'].forEach((k, j) => {
    const n = l[j]; if (!n) return; const c = Y.wish[k].filter(w => fits(w, n)); if (!c.length) return;
    const w = c.find(w => w.only === '홀로') || pickR(P, c); V.done[w.id] = P.year;
    const m = { k, n, w, high: upTo(P, n), vars: { [k]: n.name, eld: V.elder + '님', bro: n.sex === 'f' ? '오라버니' : '형' }, tags: [] };
    if (m.high) m.tags.push(k === 'a' ? '존A' : '존B');
    if (k === 'a') { const c = all.filter(g => g.p.fid && facT(g.p) === '정' && !(G.LEAD_EV || {})[g.p.id] && !(P.member && g.p.fid === P.member.fid) && i.facDef(g.p.fid) && V.here.has(g.p.name)).sort((x, y) => Math.abs(x.realm - (n.realm || 2)) - Math.abs(y.realm - (n.realm || 2))).slice(0, 5), g = c.length ? pickR(P, c) : null; if (!g) return; m.r = g; m.vars.r = g.p.name; m.vars.rorg = i.facDef(g.p.fid).n; }
    V.mates.push(m);
  });
}
function* road(V) {
  const P = V.P, k = V.st === '홀로' ? '홀로' : '문중';
  for (const m of V.mates) {
    const j = k === '홀로' ? (V.newPal ? 0 : Math.max(1, V.nth - 1)) : V.nth - 1, first = m === V.mates[0] ? Y.road[k][Math.min(j, 3)].replace(/\{a/g, '{' + m.k) : Y.roadB[Math.min(V.nth - 1, 3)];
    yield* scr(P, { id: m.w.id + '_go', t: m.w.t, bg: m.k === 'a' ? 'village' : 'pass', play: first + m.w.road }, { n: m.n, vars: m.vars, tags: V.tags.concat(m.tags) });
  }
}
// 그 사람의 판이 어떻게 났는가. 거든 것이 조금 보탬이 된다
function settle(V) {
  const P = V.P; for (const m of V.mates) if (m.k === 'a') {
    const p = 0.42 + ((m.n.realm || 2) - m.r.realm) * 0.14 + (m.help ? 0.2 : 0) + (m.out === '이겨' ? 0.15 : 0);
    m.win = m.out === '져' || m.out === '의원' ? false : P.R() < Math.max(0.1, Math.min(0.9, p));
  }
}

// ---------- 며칠의 자리 ----------
function* arrive(V) { // 지난번에 정든 사람이 와 있으면 그 사람이 먼저 알아본다. 아니면 먼 데서 온 사람과 한방을 쓴다
  const { P, F } = V, my = P.member && P.member.fid;
  const back = Object.keys(Y.tie).filter(nm => V.here.has(nm) && F[nm] && F[nm].y < P.year && !F[nm].re && NAMED[nm].fid !== my && (bondBy(P, nm) || {}).bond >= 8).sort((x, y) => bondBy(P, y).bond - bondBy(P, x).bond)[0];
  if (back) { F[back].re = P.year; const war = seats(V, Y.again).filter(e => e.w), e = use(V, war.length ? war : Y.again.filter(e => !e.y)), n = bondBy(P, back); V.seen.push(back); yield* scr(P, e, { n, vars: { n: n.name, re: Y.tie[back].re }, tags: V.tags.concat(F[back].reply && F[back].reply !== '안함' ? '편지' : []) }); return; }
  const l = Y.room.filter(e => !V.done[e.id] && V.here.has(e.who) && !known(P, e.who) && NAMED[e.who].sex === P.sex && NAMED[e.who].fid !== my);
  if (l.length) yield* play(V, pickR(P, l)); else if (Y.floor.some(e => !V.done[e.id])) yield* play(V, use(V, Y.floor));
}
function* evening(V) {
  const lead = leadSeat(V, 'before'), l = some(V.P, seats(V, Y.night), lead ? 2 : 3).map(e => seatOpt(V, e)); if (lead) l.push(lead);
  if (l.length < 4 && (!V.done.n_alone || !l.length)) l.push(seatOpt(V, Y.alone));
  yield* choose(V, '첫날 저녁', 'manor2_night', line(V, 'eve', ['장원에 등불이 켜졌다. 젊은 무인들이 여기저기 모여 앉았다. 오늘 저녁은 어디에 끼어 볼까?', '첫날 저녁이었다. 여기저기서 웃음소리가 났다. 어느 자리로 갈까?', '저녁상이 물러가자 다들 자리를 옮기기 시작했다. 누구 옆에 앉을까?', '등불이 하나씩 켜졌다. 처음 온 얼굴이 절반이었다. 오늘은 누구와 보낼까?']), l);
}
function* day(V, watching) { // 첫날과 둘째 날. 같이 온 사람의 판(a)은 첫날 저녁이라 첫날에만 거든다
  const P = V.P, two = V.second = V.first; V.first = true; const l = [];
  for (const m of V.mates || []) if (!m.help && !(two && m.k === 'a')) l.push({ hint: LV.fill({ P, vars: m.vars, fac: '', force: '' }, m.w.hint), go: function* () { m.help = true; m.out = yield* scr(P, { id: m.w.id, t: m.w.t, bg: m.w.bg, play: m.w.play }, { n: m.n, vars: m.vars, tags: V.tags.concat(m.tags), ckMod: 6 }); } });
  const train = !watching && !V.warm && Y.train.find(e => !V.done[e.id]), w = Y.watch.find(e => !V.done[e.id]), pair = w && some(P, V.all.filter(g => V.here.has(g.p.name) && !(G.LEAD_EV || {})[g.p.id] && !(V.mates || []).some(m => m.n.name === g.p.name || m.vars.r === g.p.name) && !V.s.matches.some(m => m.win && m.opponent === g.p.name)), 2), show = w && pair.length === 2 && (two || !train);
  const rest = 4 - l.length - (train ? 1 : 0) - (show ? 1 : 0);
  for (const e of some(P, seats(V, Y.day), Math.max(0, rest))) l.push(seatOpt(V, e));
  if (show) { const vars = { x: pair[0].p.name, y: pair[1].p.name }; l.push({ hint: LV.fill({ P, vars, fac: '', force: '' }, w.hint), go: () => play(V, w, { vars }) }); }
  if (train) l.push({ hint: train.hint, go: function* () { yield* play(V, train); V.warm = true; } });
  if (!l.length) return;
  yield* choose(V, two ? '둘째 날의 낙양' : '낮의 낙양', two ? 'market' : 'manor2', line(V, two ? 'day2' : 'day', two ? ['둘째 날이 밝았다. 저녁까지는 하루가 비었다. 오늘은 누구와 보낼까?', '어제보다 거리에 사람이 많았다. 낮 동안은 아무 할 일이 없었다. 어디로 갈까?', '둘째 날 아침, 장원의 절반은 아직 자고 있었다. 누구를 찾아갈까?', '낙양에서 보내는 마지막 낮이었다. 못 가 본 데가 아직 있었다. 어디로 갈까?']
    : [watching ? '비무대에서는 남의 판이 이어지고 있었다. 저녁까지 하루가 비었다. 누구와 보낼까?' : '내 판은 저녁이었다. 그때까지 한나절이 비었다. 누구와 보낼까?', watching ? '구경석은 만원이고 해는 아직 높았다. 오늘 하루는 어디로 갈까?' : '저녁의 첫판까지 할 일이 없었다. 한 군데는 다녀올 수 있었다. 어디로 갈까?', watching ? '북소리가 멀리서 들렸다. 오늘은 누구를 따라가 볼까?' : '아침 일찍 눈이 떠졌다. 판은 저녁이었다. 누구에게 가 볼까?', '낮 하루가 온전히 비었다. 다 들를 수는 없었다. 어디로 갈까?']), l);
}
function* lastNight(V) {
  const { P, s } = V, wall = V.top && s.result !== '우승' && !V.done.h_top ? Y.home.find(h => h.id === 'h_top') : null, lead = leadSeat(V, 'after');
  const l = some(P, seats(V, Y.last).filter(e => e.id !== 'l_loser' || s.result !== '우승'), 3 - (wall ? 1 : 0) - (lead ? 1 : 0)).map(e => seatOpt(V, e));
  if (wall) l.unshift({ hint: wall.hint, go: () => play(V, wall, { vars: { elder: V.elder } }) }); if (lead) l.push(lead);
  if (l.length < 4 && (!V.done.n_alone2 || !l.length)) l.push(seatOpt(V, Y.alone2));
  yield* choose(V, '마지막 밤', 'manor2_night', line(V, 'last', ['대회가 끝났다. 내일이면 다들 흩어진다. 마지막 밤을 누구와 보낼까?', '낙양에서 보내는 마지막 밤이었다. 이긴 사람도 진 사람도 밖에 나와 있었다. 어디로 갈까?', '짐은 다 쌌다. 자기에는 아직 일렀다. 누구를 보러 갈까?', '내일 아침이면 이 마당도 빈다. 오늘 밤은 어디에 앉을까?']), l);
}

// ---------- 본선 ----------
function* bouts(V, field, log) { // 열여섯과 여덟은 짧게 넘기고, 넷이 남으면 칼을 맞댄다
  const { P, s } = V, i = I(), met = new Set(V.mates.flatMap(m => [m.n.name, m.vars.r])), tags = V.tags;
  for (const round of [16, 8, 4, 2]) {
    s.phase = round === 2 ? '결승' : `${round}강`; s.place = round;
    if ((P.hurt || 0) >= 2) { s.result = '본선 중도 기권'; log('의원이 내 옷깃을 벌려 보고 고개를 저었다. 내 이름이 불렸을 때 나는 의원의 막사에 누워 있었다.', 'muted'); break; }
    if (round === 4) { yield* day(V, false); if (!P.alive) return; } // 둘째 날 낮
    const g = foeFor(P, field, round, met); met.add(g.p.name); const n = npcOf(P, g, '비무 상대'); n.realm = Math.max(n.realm || 0, g.realm);
    const vars = { foe: n.name }, tg = tags.concat(FORMAL(n.name) ? '존대' : []), ck = (P.realm - n.realm) * 14 + (P.realm - 2) * 5 + (V.warm ? 8 : 0), lead = g.lead;
    let r = null, how = '짧은 판';
    if (round >= 8) r = yield* scr(P, use(V, lead ? Y.quick : Y.quick.concat(Y.main.force, Y.main.three)), { n, vars, tags: tg, ckMod: ck });
    else {
      how = '비무'; const again = (n.ybLog || []).some(b => b.y < P.year) && !V.done['re_' + n.name], own = V.done['own_' + n.name] ? null : Y.say[n.name]; // 제 말은 한 생에 한 번. 세 번째부터는 공용 말
      if (again) V.done['re_' + n.name] = P.year;
      if (own && !again) V.done['own_' + n.name] = P.year;
      const gen = again ? Y.rematch : own || use(V, Y.generic.map((x, j) => ({ id: 'gen' + j, x }))).x, ln = k => own && !again ? `{foe}: ${gen[k]}` : gen[k];
      const e = { id: 'm_bout', t: round === 2 ? '마지막 판' : '비무', bg: round === 2 ? 'palace' : 'temple2', play: `${round === 2 ? line(V, 'final', Y.final) : line(V, 'enter', Y.enter)}\n${ln(0)}\n! 비무 -> 이김 / 짐\n# 이김\n${ln(1)}\n~ out:이김 bond+8\n-> 끝\n# 짐\n${ln(2)}\n~ out:짐 bond+6` };
      const k0 = P.deeds && P.deeds.비무살인 || 0;
      r = yield* scr(P, e, { n, vars, tags: tg, fightOpt: { tournament: '용봉' } }); if (!P.alive) return;
      if (r === '죽음' || (P.deeds && P.deeds.비무살인 || 0) > k0) { s.matches.push({ round, opponent: n.name, realm: n.realm, win: false }); s.result = '실격'; log('비무대가 조용해졌다. 심판이 내 목패를 받아 반으로 꺾었다. 아무도 나에게 말을 걸지 않았다.', 'ng'); return; }
    }
    if (!P.alive) return;
    const win = r === '이김'; s.matches.push({ round, opponent: n.name, realm: n.realm, win, how }); LV.noteBout(P, n, round, win);
    if (!win) { s.result = '본선 탈락'; break; }
    if (round === 2) { s.result = '우승'; s.place = 1; i.meet(P, n, '맞수'); }
    else if (LIFE.EP && LIFE.EP.onTournament && round <= 8) LIFE.EP.onTournament(P, round / 2);
  }
}

// ---------- 떠나는 날 ----------
const STAY = new Set(['석대웅', '허인수', '방철호']); // 낙양에 살거나 대회를 지키는 사람은 떠나지 않고 배웅한다
function* leave(V) { // 이번에 한자리에 있던 사람 가운데 가장 정든 사람 하나가 인사하러 온다
  const { P, F } = V, my = P.member && P.member.fid, up = nm => { const b = bondBy(P, nm); return b ? (b.bond || 0) - (V.bond0.get(b) || 0) : 0; };
  for (const nm of V.seen) if (Y.tie[nm] && NAMED[nm].fid !== my) F[nm] = Object.assign({}, F[nm], { y: P.year });
  const nm = V.seen.filter(nm => Y.tie[nm] && NAMED[nm].fid !== my && !F[nm].bye && up(nm) >= 6 && (bondBy(P, nm) || {}).alive !== false).sort((x, y) => up(y) - up(x))[0]; if (!nm) return;
  const n = bondBy(P, nm), e = use(V, Y.leave.filter(x => !!x.stay === STAY.has(nm))); F[nm].bye = P.year;
  const r = yield* scr(P, e, { n, vars: { n: n.name, bye: Y.tie[nm].bye }, tags: V.tags, ckMod: 6 });
  if (r === '편지') P.v2.queue.push({ k: 'ybtie', who: nm, step: 'letter', y: P.year + 1, mo: 2 + Math.floor(P.R() * 6) });
}
function* homeward(V) { // 같이 온 사람이 제 볼일이 어떻게 됐는지 말한다
  const { P, s } = V, key = s.result === '우승' ? '우승' : V.top ? '입상' : '탈락', where = V.st === '문중' || V.st === '사파' && P.member ? '문중' : '밖';
  const back = use(V, Y.back.filter(b => b.if === key)).play.trim(), close = use(V, Y.close.filter(c => c.if === where && (c.id !== 'c_flag' || V.tags.includes('대표')))).play.trim();
  const l = V.mates, titles = ['돌아가는 길', '낙양을 나서며', '성문 밖에서', '집으로 가는 길'], T1 = line(V, 'homeT', titles);
  if (!l.length) { yield* scr(P, { id: 'h_go', t: T1, bg: 'village', play: `${back}\n${close}` }, { vars: { elder: V.elder }, tags: V.tags }); return; }
  for (let j = 0; j < l.length; j++) {
    const m = l[j], tg = V.tags.concat(m.tags); if (m.help) tg.push('도움'); if (m.out && m.out !== '됨') tg.push(m.out); if (m.k === 'a') tg.push(m.win ? '이겼다' : '졌다');
    yield* scr(P, { id: m.w.id + '_home', t: j ? m.w.t : T1, bg: j ? 'pass' : 'village', play: `${j ? '' : back + '\n'}${m.w.home.trim()}\n# 맺음\n${j === l.length - 1 ? close : ''}` }, { n: m.n, vars: Object.assign({ elder: V.elder }, m.vars), tags: tg });
    m.n.bond = Math.min(100, (m.n.bond || 0) + 3); (m.n.log = m.n.log || []).push(`${P.age}세 · 용봉지회에 같이 다녀왔다. ${m.w.t}`);
  }
}

// ---------- 그 뒤: 편지와 방문 ----------
Y.slot = function* (P, q, mo) {
  const F = P.flags.ybTie || {}, t = Y.tie[q.who], n = bondBy(P, q.who), p = NAMED[q.who], w = p && P.world.v2.people[p.id]; if (!t || !n || n.alive === false || w && w.diedY != null || n.captive || n.missing || P.jail || P.captivity) return;
  const done = P.flags.ybSeen = P.flags.ybSeen || {}, V = { P, done }, tie = F[q.who] = F[q.who] || { y: P.year }; P.month = mo;
  if (q.step === 'letter') {
    const r = yield* scr(P, use(V, Y.letter), { n, vars: { n: n.name, la: t.let[0], lb: t.let[1] }, tags: P.member ? ['문중'] : [] }); tie.reply = r;
    if (r === '길게') P.v2.queue.push({ k: 'ybtie', who: q.who, step: 'visit', y: P.year + 1, mo: 3 + Math.floor(P.R() * 7) });
    return;
  }
  if (P.chain || (P.hurt || 0) >= 2) { if ((q.late || 0) < 2) P.v2.queue.push(Object.assign({}, q, { y: P.year + 1, late: (q.late || 0) + 1 })); return; } // 싸움터에 있거나 다친 해에는 미룬다
  const seat = LIFE.REACH.seat(p.id, P.year), go = seat && seat === P.place ? '볼일이 없는 날이었다. 같은 고을이라 걸어서 갔다.' : (seat && LIFE.REACH.tripLine(P, p.id)) || '낙양을 지나는 길에 하루를 비웠다.';
  tie.visit = P.year; yield* scr(P, Object.assign({}, Y.call_on, { bg: Y.at_bg[q.who] || 'town' }), { n, vars: { n: n.name, go, at: t.at[0], hi: t.at[1] }, tags: P.member ? ['문중'] : [] });
};
// 이립 전 정파 최고 후기지수가 모이는 자리다. 본선은 일류 극부터, 우승을 다투는 사람은 절정 극에서 초절정 초입이다(2026-12-26 사용자). 전쟁 뒤처럼 사람이 모자란 해에만 그 아래가 메운다
function lineup(P, all) { const l = all.filter(g => g.p.name !== P.name && !g.aide); const by = l.slice().sort((a, b) => worth(P, b) - worth(P, a)), in15 = new Set(by.filter(g => g.cell >= 11).concat(by.filter(g => g.cell < 11)).slice(0, 15)); return l.filter(g => in15.has(g)); } // 누가 오르는가는 대표를 뽑는 눈과 같고, 서는 차례는 실력 순이다
function foeFor(P, field, round, met) {
  const free = field.filter(g => !met.has(g.p.name)), other = free.filter(g => !(P.member && g.p.fid === P.member.fid)), l = round >= 8 && other.length ? other : free;
  const [a, b] = { 16: [0.5, 1], 8: [0.25, 0.7], 4: [0.05, 0.4], 2: [0, 0.18] }[round];
  if (round === 2 && P.year === 1517) { const w = free.find(g => g.p.id === '위소청') || free.find(g => g.p.id === '남궁현'); if (w) return w; }
  const s = l.slice(Math.floor(l.length * a), Math.max(Math.floor(l.length * a) + 1, Math.ceil(l.length * b))), ld = s.filter(g => g.lead);
  return ld.length && P.R() < 0.6 ? pickR(P, ld) : pickR(P, s);
}
})(typeof window !== 'undefined' ? window : globalThis);
