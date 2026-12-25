// 용봉지회 진행(2026-12-24 사용자 요구로 새로 짬). 대본은 v2/data/yongbong.js.
// 순서: 가는 길(대표 뽑기) → 첫 밤 → 관문 둘 → 둘째 밤 → 관문 하나 → 본선 네 판(판마다 겨루는 법이 다르다) → 돌아오는 길.
// 비무로 맞붙는 판은 둘에서 셋이다. 기록(P.tournaments)의 모양은 engine/tournaments.js와 같다.
(function (G) {
'use strict';
const LIFE = G.LIFE, V2 = G.V2, LV = LIFE && LIFE.LEV, I = () => LIFE._in;
if (!LV || !G.YB) return;
const Y = G.YB, T = LIFE.TOURNAMENT;
const PEERS = G.V2_PEERS || [], PEOPLE = G.V2_PEOPLE || [];
const SIDE_OK = ['정', '중', '관'];
const realmOf = (p, y) => PEERS.includes(p) ? V2.peerRealm(p, y) : V2.realmAt(p, y);
const facT = p => { const f = p.fid && I().facDef(p.fid); return f ? f.t : '중'; };
const pickR = (P, l) => l[Math.floor(P.R() * l.length)];

// 그해 대회장에 온 이름난 후기지수
function guests(P) {
  const X = P.world.v2, out = [], seen = new Set();
  for (const p of PEERS.concat(PEOPLE)) {
    const age = P.year - p.born, q = X.people[p.id];
    if (age < 15 || age > 29 || seen.has(p.name) || !SIDE_OK.includes(facT(p)) && !p.ronin || q && q.diedY != null) continue;
    const b = (P.bonds || []).find(b => b.v2id === p.id); if (b && (b.alive === false || b.captive || b.missing || (b.hurt || 0) >= 2)) continue;
    const realm = realmOf(p, P.year); if (realm < 1) continue;
    seen.add(p.name); out.push({ p, age, realm: Math.max(realm, b ? b.realm || 0 : 0), lead: !!(G.LEAD_EV || {})[p.id] || (G.V2_LEADS || {})[p.id] && G.V2_LEADS[p.id].tier === '주연' });
  }
  return out.sort((a, b) => b.realm - a.realm || (b.lead ? 1 : 0) - (a.lead ? 1 : 0) || (b.p.talent || 80) - (a.p.talent || 80));
}
const npcOf = (P, g, rel) => PEERS.includes(g.p) ? V2.meetPeer(P, g.p, rel) : V2.meetV2(P, g.p, rel);
const FORMAL = n => !Y.casual.includes(n);

// ---------- 나가는 자격과 처지 ----------
// 일류부터 이름을 올린다. 이류라도 이름난 문파의 제자면 사형들의 짐을 들고 따라가 어울리고 배운다
Y.standing = function (P) {
  const f = P.member && I().facDef(P.member.fid), t = f && f.t, big = !!f && SIDE_OK.includes(t) && (f.prestige || 0) >= 1;
  if (T.eligibility(P, '용봉').ok) return t === '사' || t === '암' ? '사파' : big ? '문중' : '홀로';
  if (P.realm === 2 && f && f.lad === 'sect' && big && P.age >= 15 && P.age <= 24 && !P.jail && !P.captivity && !(P.hurt >= 2) && !P.flags.quiet && !P.flags.crippled) return '수행';
  return null;
};
const elderOf = P => { const f = P.member && I().facDef(P.member.fid); return !f ? '어른' : f.lad === 'clan' ? '숙부' : f.t === '관' ? '천호' : '장로'; };

Y.run = function* (P) {
  const i = I(), st = Y.standing(P); if (!st) return { result: '접수 불가' };
  const s = { kind: '용봉', name: '용봉지회', year: P.year, phase: '접수', qualifiers: [], matches: [], log: [], enteredMain: false, place: null, result: '진행 중', invited: false };
  P.tournaments = P.tournaments || {}; if (P.tournaments[`${P.year}:용봉`]) return P.tournaments[`${P.year}:용봉`];
  P.tournaments[`${P.year}:용봉`] = s;
  const log = (t, c) => { s.log.push(t); i.say(P, t, c || 'path', P.month); };
  const all = guests(P), here = new Set(all.map(g => g.p.name)); here.delete(P.name);
  const elder = elderOf(P), done = P.flags.ybSeen = P.flags.ybSeen || {}, tags = [st], use = l => { const f = l.filter(x => !done[x.id]); const x = pickR(P, f.length ? f : l); done[x.id] = P.year; return x; };

  if (st === '수행') { // 짐을 들고 따라간다
    yield* nights(P, all, here, done, 1, tags);
    const nf = P.flags.ybFollow = (P.flags.ybFollow || 0) + 1; // 처음은 「짐을 든 사람」, 다시 따라가면 아직 안 본 장면. 「세 번째 낙양」은 세 번째부터
    yield* LV.script(P, use(done.h_follow ? Y.home.filter(h => h.if === '수행' && h.id !== 'h_follow' && (h.id !== 'h_follow5' || nf >= 3)) : Y.home.filter(h => h.id === 'h_follow')), { vars: { elder }, tags });
    s.result = '수행'; s.phase = '종료'; return s;
  }
  // 참가할지는 내가 정한다
  if (!P.auto) { const a = yield { ask: '용봉지회', text: `올가을 낙양에서 용봉지회가 열린다. 스물아홉을 넘지 않은 후기지수들이 모여 힘과 내공과 생각을 겨루고, 밤이면 한 상에 둘러앉는 자리다.${st === '문중' ? ` ${i.J(elder, '이가')} 나를 부른다는 전갈이 왔다.` : ''}`, month: P.month, options: [['낙양으로 간다', '가을 한 철을 쓴다'], ['올해는 가지 않는다', '하던 일을 한다']] }; if (a !== 0) { s.result = '불참'; return s; } }

  // 1. 누구의 이름으로 나가는가
  let rep = null;
  if (st === '문중') { const g = all.find(g => g.p.fid === P.member.fid && g.realm >= 2 && Math.abs(g.realm - P.realm) <= 1); if (g) rep = npcOf(P, g, '아는 사람'); }
  const call = Y.call.find(c => c.if === (rep ? '동행' : st)) || Y.call.find(c => !c.if);
  const how = yield* LV.script(P, call, { n: rep, vars: { elder, rep: rep ? rep.name : '' }, tags });
  if (!P.alive) return s; if (how) tags.push(how); s.standing = how;
  if ((P.hurt || 0) >= 2) { s.result = '접수 불가'; s.reason = '부상'; log('짐을 싸다가 주저앉았다. 다친 몸으로는 갈 수 없었다. 깃발은 다른 사람이 들고 떠났다.', 'muted'); return s; }

  // 2. 밤과 관문
  yield* nights(P, all, here, done, 1, tags);
  yield* LV.tour(P, 'before');
  const casual = all.filter(g => Y.casual.includes(g.p.name) && !(P.member && g.p.fid === P.member.fid));
  let pass = 0; const used = new Set(), gates = Y.gate.slice();
  for (let k = 0; k < 3; k++) {
    if (k === 2) yield* nights(P, all, here, done, 1, tags, 1);
    const e = use(gates.filter(g => !used.has(g.id))); used.add(e.id); s.phase = '관문';
    const pool = casual.filter(g => !used.has(g.p.name)), g = pool.find(g => g.lead && P.R() < 0.5) || pickR(P, pool.length ? pool : casual); if (!g) break;
    used.add(g.p.name); const n = npcOf(P, g, '아는 사람');
    const r = yield* LV.script(P, e, { n, vars: { foe: n.name }, tags, ckMod: (P.realm - 2) * 8 }); if (!P.alive) return s;
    s.qualifiers.push({ stage: e.t, opponent: n.name, realm: n.realm, win: r === '통과' }); if (r === '통과') pass++;
    // 둘을 넘으면 본선이다. 남은 관문은 서지 않는다
    if (pass >= 2 || k + 1 - pass >= 2) break;
  }
  if (pass < 2) { s.result = '예선 탈락'; log('저녁에 본선 명부가 나붙었다. 아래에서부터 읽었다. 끝까지 읽고 처음부터 한 번 더 읽었다. 내 이름은 없었다.', 'ng'); yield* LV.tour(P, 'after'); yield* home(P, s, tags, elder, false); return s; }

  // 3. 본선: 열여섯 이름. 센 사람일수록 늦게 만난다
  s.enteredMain = true; s.phase = '본선';
  log('본선 명부가 나붙었다. 이름은 모두 열여섯이었다. 내 이름은 가운데쯤, 먹이 조금 번진 채로 있었다.', 'big');
  if (LIFE.EP && LIFE.EP.onTournament) LIFE.EP.onTournament(P, 16);
  const field = lineup(P, all); s.field = field.map(g => ({ id: g.p.id, name: g.p.name, realm: g.realm, age: g.age }));
  const FORMAT = { 16: P.R() < 0.5 ? 'force' : 'three', 8: 'choice', 4: '비무', 2: '비무' };
  const met = new Set();
  for (const round of [16, 8, 4, 2]) {
    s.phase = round === 2 ? '결승' : `${round}강`; s.place = round;
    if ((P.hurt || 0) >= 2) { s.result = '본선 중도 기권'; log('의원이 내 옷깃을 벌려 보고 고개를 저었다. 내 이름이 불렸을 때 나는 의원의 막사에 누워 있었다.', 'muted'); break; }
    const g = foeFor(P, field, round, met); met.add(g.p.name); const n = npcOf(P, g, '비무 상대'); n.realm = Math.max(n.realm || 0, g.realm);
    const vars = { foe: n.name }, tg = tags.concat(FORMAL(n.name) ? '존대' : []), own = Y.say[n.name], gen = own || pickR(P, Y.generic), ln = k => own ? `{foe}: ${gen[k]}` : gen[k];
    let r = null, f = FORMAT[round];
    if (f === 'choice') { r = yield* LV.script(P, Y.main.choice, { n, vars, tags: tg }); f = r === '내공' ? 'force' : '비무'; }
    if (f === '비무') {
      const e = { id: 'm_bout', t: round === 2 ? '마지막 판' : '비무', bg: round === 2 ? 'palace' : 'sect2', play: `${round === 2 ? Y.final.trim() + '\n' : '심판이 두 이름을 불렀다. 맞은편 계단으로 {foe:이가} 올라왔다.\n'}${ln(0)}\n! 비무 -> 이김 / 짐\n# 이김\n${ln(1)}\n~ out:이김 bond+8\n-> 끝\n# 짐\n${ln(2)}\n~ out:짐 bond+6` };
      const k0 = P.deeds && P.deeds.비무살인 || 0;
      r = yield* LV.script(P, e, { n, vars, tags: tg, fightOpt: { tournament: '용봉' } }); if (!P.alive) return s;
      if (r === '죽음' || (P.deeds && P.deeds.비무살인 || 0) > k0) { s.matches.push({ round, opponent: n.name, realm: n.realm, win: false }); s.result = '실격'; log('비무대가 조용해졌다. 심판이 내 목패를 받아 반으로 꺾었다. 아무도 나에게 말을 걸지 않았다.', 'ng'); return s; }
    } else r = yield* LV.script(P, Y.main[f], { n, vars, tags: tg, ckMod: (P.realm - n.realm) * 14 + (P.realm - 2) * 5 });
    if (!P.alive) return s;
    const win = r === '이김'; s.matches.push({ round, opponent: n.name, realm: n.realm, win, how: f }); LV.noteBout(P, n, round, win);
    if (!win) { s.result = '본선 탈락'; break; }
    if (round === 2) { s.result = '우승'; s.place = 1; i.meet(P, n, '맞수'); }
    else if (LIFE.EP && LIFE.EP.onTournament && round <= 8) LIFE.EP.onTournament(P, round / 2);
    // 넷만 남은 밤에는 한 번 더 어울린다
    if (win && round === 8) yield* nights(P, all, here, done, 1, tags, 2);
  }
  s.phase = '종료';
  const top = s.result === '우승' || s.place <= 4 && s.result === '본선 탈락';
  if (s.result === '우승') {
    i.addAch(P, '용봉지회 우승'); i.addFame(P, T.rules.용봉.fame); P.wealth += T.rules.용봉.prize; P.flags.bigWin = true; P.v2.yongbongWin = P.year; if (P.member) P.merit = (P.merit || 0) + (tags.includes('대표') ? 40 : 25);
    P.events.push(`${P.age}세에 용봉지회에서 우승했다`);
  } else {
    if (top) { i.addAch(P, '용봉지회 입상'); i.addFame(P, Math.round(T.rules.용봉.fame / 10)); P.wealth += Math.round(T.rules.용봉.prize / 4); }
    const w = field.find(g => g.p.id === '위소청' && P.year === 1517) || field.filter(g => !met.has(g.p.name) || s.matches.some(m => m.opponent === g.p.name && !m.win))[0];
    if (w) { s.champion = w.p.name; log(`그해 비단 띠는 ${i.J(w.p.name, '이가')} 둘렀다.`, 'world'); }
  }
  yield* LV.tour(P, 'after'); yield* home(P, s, tags, elder, top);
  return s;
};

// 밤마다 자리를 고른다. 와 있는 사람들의 자리만 보인다
const NIGHT = ['숙소로 쓰는 장원에 등불이 켜졌다. 후기지수들이 여기저기 모여 앉았다. 어디에 끼어 볼까.', '관문 둘을 치른 날 밤에도 장원에 등불이 켜졌다. 낮에 본 얼굴들이 자리를 바꿔 앉아 있었다. 오늘은 어디에 끼어 볼까.', '넷만 남은 날 밤이었다. 진 사람들도 떠나지 않고 장원 마당에 모여 있었다. 어디에 앉을까.'];
function* nights(P, all, here, done, count, tags, when) {
  for (let k = 0; k < count; k++) {
    const l = Y.night.filter(e => !done[e.id] && inY(P, e.y) && e.need.every(n => here.has(n)));
    const show = []; const pool = l.slice().sort((a, b) => (b.w || 0) - (a.w || 0));
    while (show.length < 3 && pool.length) { const x = pool[0].w ? pool[0] : pickR(P, pool); pool.splice(pool.indexOf(x), 1); show.push(x); }
    if (!done[Y.alone.id] || !show.length) show.push(Y.alone);
    let a = 0;
    if (P.auto) a = Math.floor(P.R() * show.length);
    else a = yield { ask: '낙양의 밤', text: NIGHT[when || 0], month: P.month, options: show.map(e => [e.hint, '']) };
    const e = show[a] || show[0]; done[e.id] = P.year;
    yield* LV.script(P, e, { tags, ckMod: 6 }); if (!P.alive) return;
  }
}
const inY = (P, y) => !y || P.year >= y[0] && P.year <= y[1];
function lineup(P, all) { return all.filter(g => g.p.name !== P.name).slice(0, 15); }
function foeFor(P, field, round, met) {
  const free = field.filter(g => !met.has(g.p.name)), other = free.filter(g => !(P.member && g.p.fid === P.member.fid)), l = round >= 8 && other.length ? other : free;
  const [a, b] = { 16: [0.5, 1], 8: [0.25, 0.7], 4: [0.05, 0.4], 2: [0, 0.18] }[round];
  if (round === 2 && P.year === 1517) { const w = free.find(g => g.p.id === '위소청') || free.find(g => g.p.id === '남궁현'); if (w) return w; }
  const s = l.slice(Math.floor(l.length * a), Math.max(Math.floor(l.length * a) + 1, Math.ceil(l.length * b))), ld = s.filter(g => g.lead);
  return ld.length && P.R() < 0.6 ? pickR(P, ld) : pickR(P, s);
}
function* home(P, s, tags, elder, top) {
  const key = s.result === '우승' ? '우승' : top ? '입상' : '탈락', b = P.bonds && s.matches.length ? P.bonds.find(b => b.name === s.matches[s.matches.length - 1].opponent) : null;
  yield* LV.script(P, Y.home.find(h => h.if === key), { n: key === '우승' ? b : null, vars: { elder }, tags });
}
})(typeof window !== 'undefined' ? window : globalThis);
