// 나들이: 내가 먼저 문밖으로 나서는 일(2026-12-25 대개편 4단계). 글은 v2/data/outing.js, 화면은 v2/outing.js.
// 고리: 화면의 「나선다」 단추가 OUT.want(P)를 부른다 → 달의 고리(engine/life.js year)가 그달에 OUT.go(P)를 돌린다 → { outing: 상태 } 조각을 내고 고른 행동을 돌려받는다.
// 조각의 꼴(화면은 보이기만 한다. 되고 안 되고·따고 잃고는 모두 여기서 정한다):
//   { view: 'hub',    town, word, kind, note, purse, places: [{ id, n, d, open, why }] }                 ← { a: 'go', id } | null(돌아간다)
//   { view: 'inn',    who, line, purse, talks: [{ i, who, t }], quiet, acts: [{ id, t, h }] }                    ← { a: 'talk', i } | { a: 'act', id } | null
//   { view: 'dice',   who, line, purse, stakes: [{ id, t }], sides: [{ id, t }], last: { dice, side, won, t } | null } ← { a: 'bet', stake, side } | null
//   { view: 'breath', line, beats, pace }                                                                 ← { a: 'done', hit, of } | null
//   { view: 'range',  kind, n, line, shots, pace }                                                         ← { a: 'done', hit, of } | null
//   { view: 'note',   n, lines }                              (한 일의 결과를 읽고 넘기는 장)             ← 아무 답
// 답이 null이거나 화면이 없으면(자동 진행·엔진만 도는 도구) 그 자리에서 접는다. 자동 진행은 나들이를 열지 않는다.
// 나들이 안에서 여는 물음(소문·일거리·속임수·뒤따르는 발소리)은 보통의 { ask }다. 감독(engine/events/director.js)은 OUT.을 「내가 고른 일」로 읽어 막지 않는다.
// 한 철(석 달)에 한 번 나설 수 있다. 값이 붙는 수련은 한 해에 두 번씩까지다.
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const T = G.V2_OUTING, OUT = LIFE.OUT = {}, I = () => LIFE._in, P2 = () => G.PLACES2 || {};
const st = P => P.out || (P.out = { y: null, q: {}, n: 0, breath: 0, range: 0, job: null, den: 0, face: 0 });
const year = P => { const o = st(P); if (o.y !== P.year) { o.y = P.year; o.q = {}; o.breath = 0; o.range = 0; } return o; };
const season = P => Math.floor(((P.month || 1) - 1) / 3);
const pick = (P, l) => l[Math.floor(P.R() * l.length)];
const fresh = (P, k, l) => (LIFE.fresh ? LIFE.fresh(P, 'out:' + k, l) : pick(P, l));
const say = (P, t, cls) => I().say(P, t, cls || 'act', P.month || 1);
const town = P => (LIFE.ECON && LIFE.ECON.town(P)) || P.place;
const bound = P => !P.sneak && !!(LIFE.boundWhy && LIFE.boundWhy(P)); // 사문의 명 없이는 산문을 나서지 못하는 몸: 경내만 돈다
const kindOf = P => { const p = P2()[P.place] || {}, t = P2()[town(P)] || p; return bound(P) ? '문안' : p.t === '산' ? '산' : t.t || '특수'; };
const facOf = P => P.member && I().facDef(P.member.fid);
const monk = P => { const f = facOf(P); return !!(f && f.rel === '불' && P.member.kind !== '속가'); };

// ---------- 나설 수 있는가 ----------
OUT.why = function (P) {
  const S = T.shut;
  if (!P || !P.alive) return S.none;
  if (P.age < 6) return S.kid;
  if (P.jail || P.captivity) return S.jail;
  if (P.closed || P.plan === '폐관') return S.closed;
  if (LIFE.CULT && LIFE.CULT.inGwan && LIFE.CULT.inGwan(P)) return S.gwan;
  if (P.chain && !P.chain.paused) return S.chain;
  if ((P.hurt || 0) >= 3 || (P.brink && P.brink.open)) return S.hurt;
  if (LIFE.LOVE && LIFE.LOVE.heavy && LIFE.LOVE.heavy(P)) return S.preg;
  if (!P.outIn && year(P).q[season(P)]) return S.season; // outIn: 제 발로 걸어 들어간 술자리(v4). 문 앞까지 왔으니 철마다 한 번이라는 셈을 하지 않는다
  return '';
};
OUT.word = P => T.word[kindOf(P)] || T.word.특수;
// 화면이 단추를 그릴 때 읽는다
OUT.state = P => { const why = OUT.why(P); return { word: OUT.word(P), ok: !why, why, wanted: !!(P && P.outWant) }; };
OUT.want = function (P) { const why = OUT.why(P); if (why) return why; P.outWant = true; return ''; };

// ---------- 닿을 곳 ----------
OUT.places = function (P) {
  const out = [], kid = P.age < 15, tk = (P2()[town(P)] || {}).t, f = facOf(P), lad = f && f.lad, add = (id, o = {}) => out.push(Object.assign({ id, n: T.place[id][0], d: T.place[id][1], open: true, why: '' }, o));
  const shops = LIFE.ECON ? LIFE.ECON.shops(P).list : [];
  if (shops.length && P.age >= 8) add('shops');
  if (bound(P)) { if (I().heartArt(P) && !P.flags.crippled) add('breath'); add('range', { n: '연무장 과녁', d: '연무장 끝에 과녁이 서 있다. 손끝과 눈을 볼 수 있다.' }); return out; }
  if (kid) { add('tale'); add('candy'); add('toho'); if (P.age >= 10) add('shrine'); return out; }
  add('inn'); if (P.walks && PLACE.gibang && ((G.LAND || {}).PLEASURE || []).includes(town(P))) add('gibang'); if (P.walks && town(P) === 'luoyang' && !(LIFE.FA && P.world && P.world.v2 && ['멸문', '준멸문'].includes((P.world.v2.state || {}).league))) add('gunyeong'); // 홍등 거리의 기루. 제 발로 다니는 판에서만
  const dark = ['gang', 'bandit', 'info', 'assassin'].includes(lad) || P.align <= -20;
  if (tk === '성' || tk === '물' || tk === '관문' || dark) { if (monk(P)) add('den', { open: false, why: '문 앞에서 발이 멎었다. 계를 받은 몸으로 넘을 문턱이 아니다.' }); else add('den'); }
  if (I().heartArt(P) && !P.flags.crippled) add('breath');
  add('range');
  add('shrine');
  if (PLACE.near) add('near');
  return out;
};

// ---------- 한 번의 나들이 ----------
OUT.go = function* (P) {
  P.outWant = false; const why = OUT.why(P); if (why) { say(P, why, 'muted'); return; }
  const o = year(P), in9 = P.outIn; P.outIn = 0; if (!in9) o.q[season(P)] = 1; o.n++; LIFE._curP = P;
  const kind = kindOf(P), tn = (P2()[town(P)] || {}).n || '', did = [];
  let note = fresh(P, 'arr' + kind, T.arrive[kind] || T.arrive.특수), guard = 0, first = note;
  while (P.alive && guard++ < 24) {
    if (P.jail || P.captivity || (P.chain && !P.chain.paused) || (P.hurt || 0) >= 3) break; // 나들이에서 벌인 일로 몸이 매였으면 거기서 끝난다
    const places = OUT.places(P); for (const x of places) if (x.id !== 'shops' && x.id !== 'inn' && did.includes(x.id)) { x.open = false; x.why = T.again; } // 같은 문을 하루에 두 번 두드리지 않는다
    const res = yield { outing: { view: 'hub', town: tn, word: OUT.word(P), kind, note, purse: I().money(P.wealth), places: places.map(x => ({ id: x.id, n: x.n, d: x.d, open: x.open, why: x.why })) } };
    if (!res || res.a !== 'go') break;
    const pl = places.find(x => x.id === res.id); if (!pl) continue; if (!pl.open) { note = pl.why; continue; }
    if (!did.length) say(P, first, 'act'); // 어디든 들어섰을 때 비로소 나선 일을 적는다
    did.push(pl.id); note = (yield* PLACE[pl.id](P)) || '';
  }
  if (P.alive && did.length && !P.jail && !P.captivity) say(P, fresh(P, 'back', T.back), 'muted');
  else if (!did.length) { if (!in9) o.q[season(P)] = 0; o.n--; } // 문 앞에서 돌아섰으면 나선 것으로 치지 않는다
};
const noteView = function* (n, lines) { yield { outing: { view: 'note', n, lines: [].concat(lines).filter(Boolean) } }; };

const PLACE = OUT.at = {};
OUT.use = P => { const o = year(P); o.q[season(P)] = 1; o.n++; }; // 이 철의 걸음을 썼다(v2/engine/world/local.js)
PLACE.shops = function* (P) { yield* LIFE.ECON.visit(P); return ''; };

// ---------- 객잔 ----------
// 귀에 담을 말: 고을에 도는 소문(P.rumorQueue). 흔한 소문은 여기서만 듣는다(engine/life.js OUT.forced)
const RUMOR_OPEN = r => r && !r.heard;
function innTalks(P) {
  const out = [], q = (P.rumorQueue || []).filter(RUMOR_OPEN).slice(0, 3), used = new Set();
  q.forEach((r, k) => { const R0 = G.RUMORS[r.kind]; if (!R0) return; let who = pick(P, T.inn.teller.filter(w => !used.has(w))); used.add(who);
    const lead = pick(P, T.inn.tell).replace('{who}', who).replace(/([가-힣])가 /, (m, c) => (c.charCodeAt(0) - 0xAC00) % 28 ? `${c}이 ` : m);
    out.push({ i: k, r, who, t: `${lead} ${String(R0.s).replace('{place}', I().atText({ place: r.place })).replace(/<[^>]+>/g, '')}` }); });
  return out;
}
const friendsHere = P => (P.bonds || []).filter(n => n.alive !== false && !n.far && !n.captive && (n.rels || []).some(r => r === '벗' || r === '의형제') && LIFE.RP && LIFE.RP.canVisit(P, n) && LIFE.RP.visitsLeft(P) && (!n.home || n.home === P.place || n.home === town(P))).slice(0, 2);
PLACE.inn = P => tavern(P, T.inn, '객잔', '객잔 주인');
PLACE.gibang = P => tavern(P, T.gibang, '기루', '기루 행수');
PLACE.gunyeong = P => tavern(P, T.gunyeong, '군영루', '군영루 주인');
// 객잔과 기루는 같은 고리로 돈다. 다른 것은 글과 주인, 그리고 그 집에서만 하는 일(D.own: [이름, 덧말, 값, 한 해에 한 번인가, 자라는 것, 겪은 일])이다
const tavern = function* (P, D, K, role9) {
  const i = I(), o = st(P), kp = LIFE.ECON.keeper(P, town(P), K, K === '기루' ? { sex: 'f' } : {}), who = { name: kp.name, role: role9, sex: kp.sex, age: P.year - kp.born, keeper: true };
  if (kp.role !== role9) kp.role = role9;
  let line = kp.deal > 2 ? D.hi[3] : pick(P, D.hi.slice(0, 3)), guard = 0, sat = false, spent = false; const did9 = new Set(); kp.deal++;
  say(P, `${(P2()[town(P)] || {}).n || '고을'}의 ${D.sit || '객잔에 들어가 앉았다'}.`, 'muted');
  while (P.alive && guard++ < 12) {
    const talks = innTalks(P), fr = friendsHere(P), acts = [];
    if (D.job && P.age >= 15 && o.job !== P.year) acts.push({ id: 'job', t: D.job[0], h: D.job[1] });
    fr.forEach((n, k) => acts.push({ id: 'drink' + k, t: D.drink[0].replace('{n|과와}', i.J(n.name, '과와')), h: D.drink[1] }));
    for (const [id, x] of Object.entries(D.own || {})) if (P.wealth >= x[2] && !did9.has(id) && !(x[3] && (o.own || {})[id] === P.year)) acts.push({ id: 'own' + id, t: x[0], h: `${x[1]} ${i.J(i.money(x[2]), '이가')} 든다.` });
    if (!sat) acts.push({ id: 'alone', t: D.alone[0], h: D.alone[1] });
    const res = yield { outing: { view: 'inn', bg: D.bg, n: D.sign, who, line, purse: i.money(P.wealth), talks: talks.map(x => ({ i: x.i, who: x.who, t: x.t })), quiet: talks.length ? '' : pick(P, D.none), acts } };
    if (!res) break;
    if (res.a === 'talk') { const x = talks.find(y => y.i === res.i); if (!x) continue; x.r.heard = P.year; P.rumorQueue.splice(P.rumorQueue.indexOf(x.r), 1); x.r.month = P.month || 1;
      const L0 = lineCount(P), g = i.rumorHear(P, x.r); let asked = false, r = g.next(); while (!r.done) { asked = true; r = g.next(yield r.value); }
      if (!P.alive || (P.chain && !P.chain.paused)) return '';
      if (asked) { line = D.out ? D.out[2] : '"그 말을 따라갈 셈이오? 조심하시오."'; continue; }
      // 산문에 매인 몸처럼 듣기만 하는 때는 물음이 서지 않는다. 적힌 줄을 그대로 보여 준다
      const heard = lastLines(P, L0); if (heard.length) yield* noteView(K, heard); line = D.out ? D.out[0] : '"듣고 흘리는 것도 재주요. 한 잔 더 하겠소?"'; continue; }
    if (res.a !== 'act') break;
    if (res.id === 'job') { o.job = P.year; const L0 = lineCount(P); yield* i.proposalYear(P, true); if (!P.alive) return ''; if (lineCount(P) === L0) line = D.jobNone; else return ''; continue; }
    if (/^drink/.test(res.id)) { const n = fr[+res.id.slice(5)]; if (!n) continue; P.rpWant = n.id; yield* LIFE.RP.visitNow(P); if (!P.alive) return ''; spent = true; return ''; }
    if (/^own/.test(res.id)) { const id = res.id.slice(3), x = (D.own || {})[id]; if (!x || P.wealth < x[2]) continue; did9.add(id); spent = true; P.wealth = Math.max(0, P.wealth - x[2]); if (x[3]) (o.own = o.own || {})[id] = P.year; for (const s in x[4]) i.grow(P, s, x[4][s]); const t = fresh(P, 'own' + id, x[5]); say(P, t, 'muted'); yield* noteView(K, [t]); line = x[6] || line; continue; }
    if (res.id === 'alone') { sat = true; if (!spent && P.wealth >= 0.05) { P.wealth = Math.max(0, P.wealth - 0.05); spent = true; } const t = fresh(P, 'chat', D.chatter); say(P, t, 'muted'); line = D.out ? D.out[talks.length ? 0 : 1] : talks.length ? '"저쪽 상에서 하는 말이나 들어 보시오. 나는 못 들은 것으로 하겠소."' : '"요즘은 조용하오. 다음 장에나 새 말이 돌 것이오."';
      yield* noteView(K, [t]); continue; }
  }
  const bill = fresh(P, 'bill', D.bill); return spent || sat ? bill : '자리에서 일어나 밖으로 나왔다.'; // 시킨 것이 없으면 값을 치렀다고 하지 않는다
};
const lastLines = (P, from) => ((P.log && P.log[P.log.length - 1] || {}).lines || []).slice(from).map(l => String(l.t).replace(/<[^>]+>/g, ''));
const lineCount = P => ((P.log && P.log[P.log.length - 1] || {}).lines || []).length;

// ---------- 노름방: 대소 ----------
// 주사위 셋의 합이 열하나부터 큰 쪽. 같은 눈 셋은 집이 먹는다. 따면 건 만큼 받는다
const roll = P => [0, 0, 0].map(() => 1 + Math.floor(P.R() * 6));
const sideOfDice = d => (d[0] === d[1] && d[1] === d[2] ? 'triple' : d[0] + d[1] + d[2] >= 11 ? 'big' : 'small');
function stakes(P) { const w = P.wealth || 0, out = []; if (w < 0.1) return out; out.push({ id: 's', t: T.den.stake.s, v: Math.min(w, Math.max(0.1, Math.min(3, w * 0.03))) }); if (w >= 1) out.push({ id: 'm', t: T.den.stake.m, v: w / 2 }); if (w >= 0.5) out.push({ id: 'a', t: T.den.stake.a, v: w }); return out; }
function thug(P) { const i = I(), n = i.makeNpc(P, T.den.thug, [-1, 0], { sex: 'm' }); n.age = 24 + Math.floor(P.R() * 14); n.born = P.year - n.age; return n; }
PLACE.den = function* (P) {
  const i = I(), o = st(P), kp = LIFE.ECON.keeper(P, town(P), '노름방'), who = { name: kp.name, role: '노름방 물주', sex: kp.sex, age: P.year - kp.born, keeper: true };
  kp.role = '노름방 물주'; const w0 = P.wealth || 0; let line = T.den.hi[kp.deal > 1 ? 2 : kp.deal ? 1 : 0], last = null, rounds = 0, lent = false, out = false; kp.deal++; o.den++;
  say(P, '노름방의 발을 걷고 들어갔다.', 'muted');
  while (P.alive && !out) {
    const sk = stakes(P);
    if (!sk.length) { // 빈 주머니
      if (!rounds || lent || P.age < 18) { line = T.den.empty; yield { outing: { view: 'dice', who, line, purse: i.money(P.wealth), stakes: [], sides: [], last } }; break; }
      const c = yield { ask: T.den.debtTitle, text: T.den.debt, month: P.month, npc: { name: kp.name, role: '노름방 물주' }, options: T.den.debtOpts.map(x => [x[0], x[1], 'fore']), _menu: 1, noVar: true };
      say(P, T.den.debt, 'act'); say(P, `▸ ${T.den.debtOpts[c === 0 ? 0 : 1][0]}`, 'pick');
      if (c !== 0) { say(P, T.den.debtNo, 'muted'); break; }
      lent = true; const loan = Math.max(5, Math.min(60, w0 * 0.5)), d = roll(P), sd = sideOfDice(d), mine = P.R() < 0.5 ? 'big' : 'small', won = sd === mine;
      say(P, T.den.debtTake, 'act');
      if (won) { P.wealth += loan; say(P, T.den.debtWin, 'ok'); last = { dice: d, side: sd, won: true, t: T.den.debtWin }; }
      else { P.debt = (P.debt || 0) + Math.round(loan); if (!P.traits.some(t => t.n === '빚진 몸')) i.gainTrait(P, '빚진 몸', '노름빚을 졌다.'); say(P, T.den.debtLose, 'ng'); last = { dice: d, side: sd, won: false, t: T.den.debtLose }; }
      line = T.den.last; yield { outing: { view: 'dice', who, line, purse: i.money(P.wealth), stakes: [], sides: [], last } }; break;
    }
    if (rounds >= 5) { line = T.den.last; yield { outing: { view: 'dice', who, line, purse: i.money(P.wealth), stakes: [], sides: [], last } }; break; }
    const res = yield { outing: { view: 'dice', who, line, purse: i.money(P.wealth), stakes: sk.map(x => ({ id: x.id, t: x.t })), sides: [{ id: 'big', t: T.den.side.big }, { id: 'small', t: T.den.side.small }], last } };
    if (!res || res.a !== 'bet') break;
    const s = sk.find(x => x.id === res.stake) || sk[0], mine = res.side === 'small' ? 'small' : 'big', v = Math.min(P.wealth, s.v); rounds++;
    // 물주의 손장난: 큰 판일수록 잦다. 눈이 밝으면 보인다
    const rig = P.R() < (v >= 20 ? 0.3 : v >= 3 ? 0.18 : 0.08);
    let d = roll(P), sd = sideOfDice(d);
    if (rig) { let k = 0; while (sd === mine && k++ < 20) { d = roll(P); sd = sideOfDice(d); } }
    if (rig && (i.check(P, '수읽기', 58).ok || i.check(P, '정교', 68).ok)) {
      const c = yield { ask: T.den.rigTitle, text: T.den.rig, month: P.month, npc: { name: kp.name, role: '노름방 물주' }, options: T.den.rigOpts.map(x => [x[0], x[1], 'fore']), stake: 2, _menu: 1, noVar: true };
      const k = c === 1 ? 1 : c === 2 ? 2 : 0; say(P, T.den.rig, 'act'); say(P, `▸ ${T.den.rigOpts[k][0]}`, 'pick');
      if (k === 2) { say(P, T.den.rigLeave, 'muted'); out = true; break; }
      if (k === 1) { P.wealth += v; P.align -= 2; kp.trust = Math.min(3, (kp.trust || 0) + 1); say(P, T.den.rigRide, 'ok'); last = { dice: d, side: sd === 'triple' ? 'triple' : sd, won: true, t: T.den.rigRide }; line = '"…다음 판 거시오."'; continue; }
      if (i.check(P, '의지', 50).ok || i.check(P, '정신력', 55).ok) { const t = pick(P, T.den.rigCall); P.wealth += 1; i.addFame(P, 8); say(P, t, 'ok'); last = null; line = '"…눈 밝은 손님이오. 다음 판 거시오."'; yield* noteView(T.den.rigTitle, [t]); continue; }
      say(P, T.den.rigFail, 'ng'); const n = thug(P), r = yield* i.fightAsk(P, n, '노름방의 덩치', { noAfter: true }); if (!P.alive) return '';
      if (r && r.win) { P.wealth += v * 2; say(P, T.den.thugWin, 'big'); i.addFame(P, 15); } else { P.wealth = Math.max(0, P.wealth - v); say(P, T.den.thugLose, 'ng'); }
      out = true; break;
    }
    const won = sd === mine, tx = (sd === 'triple' ? T.den.triple[0] : pick(P, won ? T.den.win : T.den.lose)).replace('{side}', T.den.side[sd] || '');
    P.wealth = Math.max(0, P.wealth + (won ? v : -v));
    last = { dice: d, side: sd, won, t: `${pick(P, T.den.roll)} ${tx}` }; line = won ? '"운이 붙었소. 한 판 더 하겠소?"' : '"통은 정직하오. 한 판 더 하겠소?"';
  }
  const diff = (P.wealth || 0) - w0, big = diff >= Math.max(10, w0 * 0.5);
  say(P, Math.abs(diff) < 0.05 ? T.den.sumEven : (diff > 0 ? T.den.sumWin : T.den.sumLose).replace('{w}', I().moneyWord(Math.abs(diff))), diff > 0 ? 'ok' : diff < 0 ? 'ng' : 'muted');
  if (P.alive && big && !out && P.R() < 0.6) yield* follow(P, diff);
  return pick(P, T.den.out);
};
function* follow(P, diff) {
  const i = I(), c = yield { ask: T.den.followTitle, text: T.den.follow, month: P.month, options: T.den.followOpts.map(x => [x[0], x[1], 'fore']), stake: 2, _menu: 1, noVar: true };
  const k = c === 1 ? 1 : c === 2 ? 2 : 0; say(P, T.den.follow, 'act'); say(P, `▸ ${T.den.followOpts[k][0]}`, 'pick');
  if (k === 2) { P.wealth = Math.max(0, P.wealth - diff / 2); say(P, T.den.followPay, 'muted'); return; }
  if (k === 0 && (i.check(P, '순발', 50).ok || i.check(P, '유연', 55).ok)) { say(P, T.den.followSlip, 'ok'); return; }
  if (k === 0) say(P, T.den.followCaught, 'ng');
  const n = thug(P), r = yield* i.fightAsk(P, n, '골목의 몽둥이', { noAfter: true }); if (!P.alive) return;
  if (r && r.win) { say(P, T.den.followWin, 'big'); i.addFame(P, 10); } else { P.wealth = Math.max(0, P.wealth - diff); say(P, T.den.followLose, 'ng'); }
}

// ---------- 운기조식 ----------
// 으뜸(2)은 하나도 놓치지 않았을 때만이다. 글이 「한 번도 엉키지 않았다」「족족 꽂혔다」라서다
const grade = (res, lo = 0.5) => { if (!res || res.a !== 'done' || !res.of) return -1; const r = res.hit / res.of; return r >= 1 ? 2 : r >= lo ? 1 : 0; };
PLACE.breath = function* (P) {
  const i = I(), o = year(P), line = pick(P, T.breath.open);
  const res = yield { outing: { view: 'breath', line, beats: 6, pace: P.realm >= 4 ? 'slow' : P.realm >= 2 ? 'mid' : 'quick' } };
  const g = grade(res); if (g < 0) return '';
  const t = pick(P, g === 2 ? T.breath.great : g === 1 ? T.breath.good : T.breath.poor), worth = o.breath < 2;
  if (g > 0) { if (worth) { o.breath++; const add = i.REQQI[Math.min(8, (P.realm || 0) + 1)] * (g === 2 ? 0.015 : 0.007); P.pqi = (P.pqi || 0) + add; i.grow(P, '정신력', g === 2 ? 0.012 : 0.006); } }
  const lines = [t, g > 0 && !worth ? T.breath.dull : '']; say(P, lines.filter(Boolean).join(' '), g === 2 ? 'ok' : 'muted'); yield* noteView(T.place.breath[0], lines); return '';
};

// ---------- 과녁 ----------
function* shoot(P, kind) {
  const i = I(), o = year(P), K = T.range.kind[kind];
  const res = yield { outing: { view: 'range', kind, n: K[3] || K[0], line: K[1], shots: 5, pace: (P.st.정교 || 0) >= 60 ? 'slow' : (P.st.정교 || 0) >= 35 ? 'mid' : 'quick' } };
  const g = grade(res, 0.4); if (g < 0) return -1;
  const tx = l => pick(P, l).replace(/\{v\}/g, K[2]), t = tx(g === 2 ? T.range.great : g === 1 ? T.range.good : T.range.poor), worth = o.range < 2;
  if (g > 0 && worth) { o.range++; i.grow(P, '정교', g === 2 ? 0.014 : 0.007); i.grow(P, '반응', g === 2 ? 0.008 : 0.004); }
  const lines = [t, g > 0 && !worth ? T.range.dull : ''];
  if (kind === 'toho' && P.age < 15) lines.push(g === 2 ? T.range.candyWin : g === 0 ? T.range.candyLose : '');
  say(P, lines.filter(Boolean).join(' '), g === 2 ? 'ok' : 'muted'); yield* noteView(K[0], lines); return g;
}
PLACE.range = function* (P) { const hid = (P.arts || []).some(a => /암기|비도|표|침/.test((a.n || '') + (a.kind || ''))); yield* shoot(P, hid ? 'dart' : 'bow'); return ''; };
PLACE.toho = function* (P) { yield* shoot(P, 'toho'); return ''; };

// ---------- 사당 ----------
PLACE.shrine = function* (P) {
  const i = I(), can = P.wealth >= 0.05, opts = T.shrine.opts.filter((x, k) => k || can);
  const c = yield { ask: T.place.shrine[0], text: T.place.shrine[1], month: P.month, options: opts.map(x => [x[0], x[1], 'fore']), _menu: 1, noVar: true, sys: 1 };
  const pray = can && c === 0, t = fresh(P, pray ? 'pray' : 'rest', pray ? T.shrine.pray : T.shrine.rest);
  if (pray) { P.wealth = Math.max(0, P.wealth - 0.05); i.grow(P, '의지', 0.004); }
  say(P, t, 'muted'); return '';
};

// ---------- 아이 ----------
PLACE.tale = function* (P) { const t = fresh(P, 'tale', T.kid.tale); I().grow(P, '학식', 0.006); say(P, t, 'muted'); yield* noteView(T.place.tale[0], [t]); return ''; };
PLACE.candy = function* (P) { const can = P.wealth >= 0.02, t = can ? fresh(P, 'candy', T.kid.candy) : T.kid.candyNo; if (can) P.wealth = Math.max(0, P.wealth - 0.02); say(P, t, 'muted'); yield* noteView(T.place.candy[0], [t]); return ''; };

// ---------- 길에서 덮쳐 오는 소문을 줄인다 ----------
// 흔한 소문(현상금 따위)은 객잔에 가야 듣는다. 드문 것부터는 예전처럼 찾아온다. 객잔에 새 말이 돌면 한 해에 한 번 귀띔한다
// 자동 진행은 객잔에 가지 않는다. 그런 생에서는 흔한 소문도 셋에 하나쯤은 찾아온다
OUT.forced = function (P, r) { const R0 = G.RUMORS[r.kind]; if (!R0 || (R0.grade || '흔함') !== '흔함' || P.age < 15) return true; if (!P.auto) return false; if (r.ah == null) r.ah = P.R() < 0.3; return r.ah; };
OUT.hint = function (P) { const o = st(P); if (o.hintY === P.year || P.age < 15 || OUT.why(P)) return; if ((P.rumorQueue || []).some(r => RUMOR_OPEN(r) && !OUT.forced(P, r))) { o.hintY = P.year; say(P, '객잔에 새 소문이 돈다고 한다. 가서 들어 보면 무슨 일인지 알 수 있겠다.', 'rumor'); } };

const wrap = (name, fn) => function* (P) { const n = LIFE.srcPush(P, name); try { return yield* fn.apply(this, arguments); } finally { LIFE.srcPop(P, n); } };
// 사문의 명 없이 몰래 나선 걸음(P.sneak는 v4/flow.js가 건다). 막지 않고, 들키면 벌을 받는다
OUT.canSneak = P => !!(P && P.member && P.age >= 8 && LIFE.boundWhy && LIFE.boundWhy(P)) && !OUT.why(P);
const plain0 = OUT.go; OUT.go = function* (P) {
  if (!P.sneak || !LIFE.boundWhy || !LIFE.boundWhy(P)) { P.sneak = 0; return yield* plain0(P); }
  const n0 = st(P).n; try { yield* plain0(P); } finally { P.sneak = 0; } if (!P.alive || P.jail || P.captivity || !P.member || st(P).n <= n0) return;
  const r = I().check(P, '순발', 42, P.realm * 4, '몰래 나들이'); if (r.ok) { say(P, fresh(P, 'sneakOk', T.sneak.ok), 'muted'); return; }
  P.merit = Math.max(0, (P.merit || 0) - 12); I().repAdd(P, P.member.fid, -6, true); say(P, fresh(P, 'sneakNo', T.sneak.no), 'ng');
};
OUT.go = wrap('OUT.go', OUT.go);
})(typeof window !== 'undefined' ? window : globalThis);
