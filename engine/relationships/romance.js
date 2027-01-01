// 26단계 연애·정인·혼인·바람·자식(docs/phases/p26-orgs.md 6장). LIFE.LOVE
// 처지마다 그 처지의 일이 온다: 마음에 둔 사람에게는 설렘, 정인에게는 밀회·연적·집안의 반대, 혼인한 사람에게는 처가와 유혹과 의심,
// 자식에게는 나이마다의 일(돌잡이·열병·반항·정인·혼례·손주). 바람은 끝장으로 가지 않는다. 들키면 말로, 눈물로, 헤어짐으로 끝난다.
(function () {
const LOVE = LIFE.LOVE = {};
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'love', P.month);
const ok = (P, k, dc, b) => I().check(P, k, dc, b || 0).ok;
const fx = function* (P, list, n) { yield* I().applyFx(P, list, n); };
const bump = (n, d) => { if (n) n.bond = Math.max(-100, Math.min(Math.max(100, n.bond || 0), (n.bond || 0) + d)); };
const has = (n, r) => (n.rels || []).includes(r);
const alive = n => n && n.alive !== false && !n.missing && !n.captive;
const kin = (P, n) => (LIFE.kinWord ? LIFE.kinWord(P, n) : '');
function* ask(P, title, text, n, opts) {
  const l = opts.filter(o => !o.need || o.need(P, n)); if (!l.length) return;
  const ch = LIFE.AUTO.delegated(P) ? LIFE.autoPick(P, l) : yield { ask: title, text, month: P.month, who: n, _own: 1, options: l.map(o => [o.t, o.h || '']) };
  if (!P.auto && P._dpOwn) { if (n) (n.log = n.log || []).push(`${P.age}세 · ${title}`); return; } // 고른 수가 그 자리의 끝이면 바탕 길은 걷지 않는다
  say(P, text, 'bond'); say(P, `▸ ${l[ch].t}`, 'pick');
  if (n) (n.log = n.log || []).push(`${P.age}세 · ${title}`);
  if (n && MEM[title] && ['마음에 둔 사람', '정인', '혼약'].some(r => has(n, r))) LOVE.mark(P, n, MEM[title]); // 함께 겪은 일로 쌓는다(2026-12-09)
  yield* l[ch].go(P, n);
}
// 손으로 짠 장면(data/act_kin.js). 함께 겪은 일로 쌓는 것은 ask와 같다
function* scene(P, e, n) {
  const love = ['마음에 둔 사람', '정인', '혼약'].some(r => has(n, r)); // 장면 안에서 사이가 바뀔 수 있어 먼저 본다
  if ((yield* LIFE.BE.act(P, e.act, e.t, n, e.arg ? e.arg(P, n) : {})) && love && MEM[e.t]) LOVE.mark(P, n, MEM[e.t]);
}
const lovers = P => P.bonds.filter(b => alive(b) && (has(b, '정인') || has(b, '혼약')));
const crushes = P => P.bonds.filter(b => alive(b) && has(b, '마음에 둔 사람'));
const spouseOf = P => (P.spouse && alive(P.spouse) && has(P.spouse, '배우자')) ? P.spouse : null;
const kids = P => P.bonds.filter(b => alive(b) && has(b, '자식'));
const rival = (P, n) => { const i = I(), r = i.makeNpc(P, pk(P, n.sex === 'f' ? ['부잣집 도령', '젊은 무인', '선비'] : ['부잣집 아가씨', '여협', '이웃 처녀']), [0, 1], { sex: n.sex === 'f' ? 'm' : 'f' }); r.age = Math.max(16, (n.age || 20) + Math.floor(P.R() * 7) - 3); r.role = LIFE.agedRole(r.role, r.age, r.sex); r.loveRival = n.id; return r; }; // 연적이었던 사람은 뒤에 내 정인·짝 자리로 오지 않는다(원장 L-A467)

// ---------- 마음에 둔 사람 ----------
const CRUSH = [
  { t: '같은 길', act: 'love_road', arg: (P, n) => ({ go: { talk: function* () { bump(n, 8); }, slip: function* () { bump(n, 2); }, pass: function* () { bump(n, 3); } } }) },
  { t: '감싸 주기', act: 'love_shield' },
  { t: '선물', act: 'love_gift', arg: (P, n) => ({ k: (n.handN || 0) + (n.giftN || 0), hk: n.handN || 0, gk: n.giftN || 0, go: {
    hand: function* () { n.handN = (n.handN || 0) + 1; bump(n, 10); }, poor: function* () { bump(n, 4); }, buy: function* () { P.wealth -= 2; n.giftN = (n.giftN || 0) + 1; bump(n, 7); } } }) }, /* 같은 빗·같은 손수건이 해마다 나오지 않게 몇 번째인지 넘긴다 */
];
// ---------- 정인 ----------
const LOVER = [
  { t: '연적', act: 'love_rival', arg: (P, n) => { const r = rival(P, n); return { cast: { r }, label: { r: r.name, role: r.role }, calm: (n.bond || 0) + (n.heart || 0) * 30 >= 55, free: !(P.spouse && P.spouse.alive), go: {
    trust: function* () { bump(n, 10); I().meet(P, r, '아는 사람'); }, doubt: function* () { bump(n, -12); I().meet(P, r, '아는 사람'); },
    talk: function* () { I().meet(P, r, '맞수'); bump(n, 6); }, lose: function* () { I().meet(P, r, '맞수'); },
    ask: function* () { bump(n, 8); n.bond = Math.max(n.bond, 60); },
  } }; } },
  // 집안의 반대는 누가 반대하는지(내 집안인지 그 사람 집안인지)와 내 힘에 따라 LOVE.barAsk가 짓는다(2026-12-09 사용자 불만: 천하제일인에게 "칼 쓰는 떠돌이에게 줄 수 없다")
  { t: '집안의 반대', need: (P, n) => P.age >= 16 && !(n && ((n.rels || []).includes('혼약') || n.blessed)), bar: true },
  { t: '밀회', act: 'love_moon', arg: (P, n) => ({ go: { talk: function* () { bump(n, 7); }, quiet: function* () { bump(n, 5); } } }) },
  { t: '떠나는 날의 정표', need: P => (P.member || P.realm >= 2) && (!!P.pendingTravel || P.movedY === P.year || !!(P.chain && !P.chain.paused)) /* 실제로 먼 길을 나서는 해에만(원장 L-I097) */, act: 'love_token', arg: (P, n) => ({ go: { give: function* () { bump(n, 8); n.token = P.year; }, cold: function* () { bump(n, -15); } } }) },
];
// ---------- 혼인 생활 ----------
function inlaw(P, sp) {
  if (sp.inlaw && alive(sp.inlaw)) return sp.inlaw;
  const i = I(), w = sp.sex === 'f' ? (P.sex === 'm' ? '장인' : '시아버지') : (P.sex === 'm' ? '장인' : '시아버지');
  const n = i.makeNpc(P, `${sp.name}의 아버지`, [0, 0], { sex: 'm', martial: false }); n.age = (sp.age || 25) + 25 + Math.floor(P.R() * 8); n.home = sp.home; n.role = w; if (P.walks && sp.name && n.name[0] !== sp.name[0]) { LIFE.resur(P, n, sp.surname || sp.name[0]); n.surname = sp.surname || sp.name[0]; } /* 제 아버지와 성이 다른 아내(2026-12-31 손 플레이) */
  sp.inlaw = n; return n;
}
const MARRIED = [
  { t: '처가의 부탁', act: 'love_inlaw', arg: (P, sp) => { const ln = inlaw(P, sp); return { cast: { ln }, label: { ln: ln.name, home: sp.sex === 'm' ? '본가' : '친정' }, nth: (sp.inlawNo || 0) + 1, go: {
    all: function* () { P.wealth -= 5; bump(sp, 12); I().meet(P, ln, '은혜 입은 이'); },
    part: function* () { bump(sp, 5); },
    no: function* () { sp.inlawNo = (sp.inlawNo || 0) + 1; bump(sp, -12); },
  } }; } }, /* 거절을 거듭하면 대답이 달라진다(nth, 2026-12-16 정독) */
  { t: '오래 비운 집', need: P => P.walks ? !!P.flags.back9 && P.place === P.home && P.year * 12 + (P.month || 1) - P.flags.back9 < 3 /* 걷는 화면에서는 정말로 다섯 달 넘게 집을 비웠다 온 때만(v4/scene.js) */ : P.member || P.force || P.realm >= 2, act: 'home_back', arg: (P, sp) => { const ks = kids(P), small = ks.find(k => (k.age || 0) >= 3 && (k.age || 0) <= 5), big = ks.find(k => (k.age || 0) >= 6 && (k.age || 0) <= 14);
    return { small, big, cast: Object.assign({}, small && { small }, big && { big }), label: Object.assign({}, small && { small: small.name }, big && { big: big.name }), go: {
      stay: function* () { bump(sp, 12); for (const k of ks) bump(k, 6); }, leave: function* () { bump(sp, -6); },
      trip: function* () { bump(sp, 4); for (const k of ks) bump(k, 10); }, move: function* () { P.wealth -= Math.min(50, P.wealth * 0.15); bump(sp, 8); },
    } }; } },
  { t: '부부 싸움', act: 'home_row', arg: (P, sp) => ({ go: { sorry: function* () { sp.sorryN = (sp.sorryN || 0) + 1; bump(sp, 6); }, ask: function* () { bump(sp, 3); }, out: function* () { bump(sp, -2); } } }) },
];
// 유혹: 혼인했거나 정인이 있는 사람에게. 바람은 이야기가 되지만 끝장은 아니다
function tempter(P) {
  const i = I(), old = P.bonds.find(b => alive(b) && has(b, '헤어진 사람'));
  if (old && P.R() < 0.4) return old;
  const fit = LOVE.high && LOVE.high(P) && P.R() < 0.7 ? LOVE.fitMate(P) : null; if (fit) return fit; // 이름 높은 몸을 흔드는 사람도 그 처지의 자리(연회·맹약)에서 만난 사람이다(2026-12-09)
  const n = i.makeNpc(P, pk(P, P.sex === 'm' ? ['기루의 이름난 기녀', '홀로 된 객잔 안주인', '연회에서 본 귀부인'] : ['풍류 공자', '이름난 검객', '연회에서 본 귀공자']), [0, 1], { sex: P.sex === 'm' ? 'f' : 'm' });
  n.age = Math.max(18, P.age + Math.floor(P.R() * 10) - 6); return n;
}
function* temptation(P, mate) {
  const n = tempter(P), old = has(n, '헤어진 사람');
  const go = {
    cut: function* (c, P2, ok) { if (ok) bump(mate, 3); else P2.flags.wavering = P2.year; },
    cup: function* (c, P2) { I().meet(P2, n, '아는 사람'); bump(n, 10); if (P2.R() < 0.3) { bump(mate, -5); say(P2, `${J(mate.name, '이가')} 내 겉옷을 받아 걸다가 소매에 코를 대 보았다. 아무 말도 하지 않고 옷을 볕에 내다 널었다.`, 'ng'); } },
    stay: function* (c, P2) { I().meet(P2, n, '마음에 둔 사람'); bump(n, 25); P2.flags.affair = { n: n.id, y: P2.year, mate: mate.id }; },
  };
  yield* LIFE.BE.act(P, 'love_tempt', '흔들리는 마음', n, { old, high: !!n.fitted, label: { mate: `${kin(P, mate) || ''} ${mate.name}`.trim(), who: String(n.role || '').replace(/^(연회에서 본|이름난|홀로 된) /, '') }, go });
}
// 들킴: 해마다 30%. 짝이 고른다(정·성정에 따라). 칼은 나오지 않는다
function* found(P, mate, n) {
  const drop = (r) => { n.rels = (n.rels || []).filter(x => x !== '마음에 둔 사람' && x !== '정인').concat(r); }, warm = (mate.bond || 0) >= 40;
  yield* LIFE.BE.act(P, 'love_found', '들킨 마음', mate, { warm, cast: { o: n }, label: { o: n.name }, go: {
    quit: function* (c, P2) { drop('헤어진 사람'); P2.flags.affair = null; if (warm) bump(mate, -15); else yield* part(P2, mate, ''); },
    lie: function* (c, P2, ok) { bump(mate, ok ? -10 : -25); if (!ok && (mate.bond || 0) < 20) yield* part(P2, mate, `사흘 뒤 ${J(mate.name, '은는')} ${mate.sex === 'm' ? '본가' : '친정'}으로 가는 수레를 불렀다.`); },
    choose: function* (c, P2) { yield* part(P2, mate, ''); drop('정인'); bump(n, 10); P2.flags.affair = null; },
  } });
}
function* part(P, mate, line) {
  mate.rels = (mate.rels || []).filter(r => r !== '배우자').concat('헤어진 사람'); if (P.spouse === mate) P.spouse = null;
  for (const k of kids(P)) bump(k, -15);
  { const big = kids(P).filter(k => (k.age || 0) >= 5)[0], l = [line, big ? `${J(big.name, '이가')} 문지방에 서서 어느 쪽 손도 잡지 않았다.` : `${mate.name}의 신이 놓이던 자리가 비었다.`].filter(Boolean).join(' '); say(P, l, 'ng'); }
  P.events.push(`${P.age}세에 ${J(mate.name, '과와')} 헤어졌다`);
}
// 짝의 바람 낌새: 오래 비웠거나 정이 식었을 때
function* doubt(P, sp) {
  const truth = (sp.bond || 0) < 30 && P.R() < 0.5;
  yield* LIFE.BE.act(P, 'love_doubt', '짝의 낌새', sp, { truth, go: {
    see: function* () { if (truth) sp.cheat = P.year; else bump(sp, 4); },
    ask: function* () { bump(sp, -4); }, trust: function* () { if (truth) { bump(sp, -3); sp.cheat = P.year; } else bump(sp, 3); },
    stay: function* () { bump(sp, 15); }, part: function* (c, P2) { yield* part(P2, sp, ''); }, warn: function* () { bump(sp, -5); },
  } });
}
// ---------- 자식 ----------
const KID = [
  { at: [1, 1], t: '돌잡이', act: 'kid_dol', arg: (P, k) => ({ label: { side: (spouseOf(P) || {}).name || '옆집 할머니' }, go: { take: function* (g) { k.doljabi = g; bump(k, 5); if (g === '목검') k.martial = true; } } }) },
  { at: [3, 6], t: '열병', act: 'kid_fever', arg: (P, k) => ({ go: { watch: function* () { bump(k, 10); }, qi: function* () { bump(k, 12); P.qi = (P.qi || 0) * 0.97; }, doc: function* () { P.wealth -= 8; bump(k, 8); } } }) },
  { at: [13, 16], t: '반항', act: 'kid_rebel', arg: (P, k) => ({ label: { pa: P.sex === 'f' ? '어머니' : '아버지' }, go: { scold: function* () { bump(k, -10); }, day: function* () { bump(k, 12); } } }) },
  { at: [20, 30], t: '자식의 정인', need: (P, k) => !k.married && !(k.mateWait >= P.year), act: 'kid_match', arg: (P, k) => ({ kind: P._mateK = pk(P, ['poor', 'house', 'blade'].filter(k => k !== P._mateK)), go: {
    yes: function* () { bump(k, 15); k.married = P.year; P.events.push(`${P.age}세에 ${kin(P, k) || '자식'} ${k.name}의 혼례를 치렀다`); },
    gone: function* () { bump(k, -20); k.married = P.year; k.home = null; }, cry: function* () { bump(k, -20); }, wait: function* () { bump(k, 3); k.mateWait = P.year; if (k.kdone) delete k.kdone['자식의 정인']; }, // 「한 해 동안 지켜보자」면 이듬해 다시 와서 혼사로 맺는다(원장 L-A485)
  } }) },
];
function* kidYear(P) {
  const ks = kids(P).filter(k => !k.cut);
  for (const k of ks) {
    const done = k.kdone || (k.kdone = {});
    const e = KID.find(x => !done[x.t] && (k.age || 0) >= x.at[0] && (k.age || 0) <= x.at[1] && (!x.need || x.need(P, k)));
    if (!e || (e.t === '열병' && P.R() > 0.3) || (e.t === '반항' && P.R() > 0.5)) continue;
    done[e.t] = P.year;
    if (e.act) yield* scene(P, e, k);
    else yield* ask(P, e.t, e.s(P, k), k, e.o);
    return true;
  }
  // 손주: 혼인한 자식에게서 몇 해 뒤
  const m = ks.find(k => k.married && P.year - k.married >= 1 && !k.grand && P.R() < 0.35);
  if (m) {
    const i = I(), g = i.makeNpc(P, '손주', [0, 0], { band: [0, 0], martial: false, sex: P.R() < 0.5 ? 'f' : 'm', surname: m.surname }); g.age = 0; g.family = true; g.home = m.home || P.place; g.bond = 50;
    i.meet(P, g, '손주'); g.rels.push('가족'); m.grand = P.year; bump(m, 6);
    yield* LIFE.BE.act(P, 'kid_grand', '손주', m, { far: !m.home || (m.bond || 0) < 0, label: { g: g.name } }); I().addAch && I().addAch(P, '손주를 보다');
    return true;
  }
  return false;
}

// ---------- 해마다 ----------
LOVE.year = function* (P) {
  if (!P.alive || P.captivity || P.age < 13) return;
  if (!LIFE.DIR.room(P, 3)) return;
  if (LIFE.ordained(P) || LIFE.palaceBody(P)) return; // 출가한 몸(불문·도호 받은 도가·산사). 속가제자는 아니다(원장 L-A238)
  const sp = spouseOf(P);
  // 바람: 들킬 일부터
  if (P.flags.affair && sp && sp.id === P.flags.affair.mate) { const n = P.bonds.find(b => b.id === P.flags.affair.n); if (!n || !alive(n)) P.flags.affair = null; else if (P.R() < 0.3) { yield* found(P, sp, n); return; } }
  if (kids(P).length && P.R() < 0.55 && (yield* kidYear(P))) return;
  const r = P.R();
  if (sp) {
    if (r < 0.08 * (P.traits.some(t => t.n === '정 없는 혼인') ? 2.5 : 1) * (P.traits.some(t => t.n === '지킬 것이 있는 몸') && (sp.bond || 0) >= 40 ? 0.6 : 1) && P.age >= 22 && !P.flags.affair && (P.year - (P.flags.tempY || 0)) >= 6) { P.flags.tempY = P.year; yield* temptation(P, sp); return; }
    if (r < 0.14 && (sp.bond || 0) < 45 && !sp.cheat) { yield* doubt(P, sp); return; }
    if (r < 0.4) { const sy = P.mEvY = P.mEvY || {}, ml = MARRIED.filter(e => (!e.need || e.need(P)) && !(P.year - (sy[e.t] ?? -99) < 5)); if (!ml.length) return; const e = pk(P, ml); sy[e.t] = P.year; /* 같은 집안일이 해마다 되풀이되지 않게 다섯 해 쉰다(2026-12-08 QA: 처가의 부탁 세 번) */ yield* scene(P, e, sp); }
    return;
  }
  const lv = lovers(P)[0];
  if (lv && r < 0.45) {
    const lu = lv.loverEv || (lv.loverEv = {}), l = LOVER.filter(e => (!e.need || e.need(P, lv)) && !(lu[e.t] > P.year - 3)); if (!l.length) return; const e = pk(P, l); lu[e.t] = P.year; // 정인 사건도 짝사랑처럼 같은 일을 세 해 안에 되풀이하지 않는다. 밀회만 열 해 되풀이되던 것(원장 L-A200)
    if (e.bar) { yield* LOVE.barAsk(P, lv, function* (P2, n) { n.blessed = P2.year; }); return; }
    yield* scene(P, e, lv);
    return;
  }
  const cr = crushes(P)[0];
  // 같은 사건을 해마다 되풀이하지 않는다. '같은 길'(우연히 세 번째 마주침)은 아직 서먹할 때 한 번뿐(2026-12-04 QA: '이번이 세 번째다' 네 번)
  const used = cr && (cr.crushEv || (cr.crushEv = {})), pool = cr ? CRUSH.filter(e => (!e.need || e.need(P)) && !(used[e.t] > P.year - 3) && !(e.t === '같은 길' && (used[e.t] || (cr.bond || 0) >= 40)) && !(e.t === '감싸 주기' && used[e.t]) /* 같은 사람이 세 해마다 저잣거리에서 시달렸다(2026-12-16 정독) */) : [];
  if (cr && r < 0.4 && pool.length) { const e = pk(P, pool); used[e.t] = P.year; yield* scene(P, e, cr); return; }
  // 혼담: 세가 교류에서 오간 혼처
  if (P.matchOffer && !sp && P.age >= 16 && P.age <= 40 && r < 0.6) { const o = P.matchOffer; P.matchOffer = null; yield* matchAsk(P, o); }
};
LOVE.matchFrom = function (P, f, guest) { if (!(P.spouse && P.spouse.alive)) P.matchOffer = { fid: f.id, n: f.n }; };
// 혼담: 내 처지가 높으면 그 집안의 이름 있는 자제가 오고, 왜 그 혼인인지(집안의 정치)가 먼저 선다. 내 힘으로 고를 길을 준다(2026-12-09)
function* matchAsk(P, o) {
  const i = I(), hi = LOVE.high(P), pw = LOVE.pow(P);
  let mate = hi ? LOVE.fitMate(P, { fid: o.fid }) : null;
  if (!mate) { mate = i.makeNpc(P, P.sex === 'm' ? `${o.n}의 규수` : `${o.n}의 공자`, [-2, 0], { sex: P.sex === 'm' ? 'f' : 'm' }); mate.org = o.n; mate.fid = o.fid; mate.age = Math.max(16, P.age + Math.floor(P.R() * 7) - 4); }
  const lv = lovers(P)[0];
  // 장면은 data/act_kin.js의 love_match
  yield* LIFE.BE.act(P, 'love_match', '혼담', mate, { hi, why: mate.matchWhy, top: pw.top, power: pw.high, label: Object.assign({ org: o.n }, lv && { lv: lv.name }),
    line: hi ? `${J(mate.name, '은는')} ${mate.epithet ? `강호에서 「${mate.epithet}」${J(mate.epithet, '이라').slice(String(mate.epithet).length)} 부르는 사람이었다` /* 조사만 붙인다. 「X」X이라로 이름이 두 번 찍혔다(원장 L-A002) */ : `벌써 ${I().REALMS[mate.realm || 0]}에 이른 사람이었다`}.` : `후원에서 스쳐 지나며 길을 비켜 주던 이가 ${J(mate.name, '이다')}.`,
    go: {
      yes: function* () { if (lv) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -40); } i.meet(P, mate, '아는 사람'); if (i.wed) yield* i.wed(P, mate); else i.meet(P, mate, '배우자'); i.repAdd && i.repAdd(P, o.fid, 15); },
      see: function* () { i.meet(P, mate, '마음에 둔 사람'); mate.bond = Math.max(mate.bond || 0, 18); LOVE.mark(P, mate, '선을 보던 날'); },
      pact: function* (win) { i.repAdd && i.repAdd(P, o.fid, win ? 10 : -6); },
      no: function* () { i.repAdd && i.repAdd(P, o.fid, -8); },
    } });
}
// ---------- 처지(2026-12-09) ----------
// 사용자 불만(2026-12-09): 천하제일인에 명문정파 직계인 여자 주인공에게 아무 칼잡이가 짝으로 붙고, 본가는 이름이나 얻어 오라 하고,
// 주선은 한참 아래 사람을 잇는다. 혼처·주선·집안의 압박은 내 경지·명성·집안의 격과 집안의 정치(동맹·숙적)를 따른다.
// 내 처지 = 경지 + 명성 단계 + 집안의 격(세력 격 + 직계 1, 소속 문파의 격과 큰 쪽) + 천하제일인 2
// 사람의 처지 = 경지 + 별호 1 + 소속의 격(자제·제자면 +1) + 수장 2. tools/audits/audit_romance.js가 같은 셈으로 잰다
const W = typeof window !== 'undefined' ? window : globalThis;
const fdef = id => { try { return id ? I().facDef(id) : null; } catch (e) { return null; } };
function houseOf(P) { const og = P.origin || {}, id = og.f || (og.join || [])[0], f = fdef(id); return f && I().factionAlive(P, f.id) ? f : null; }
LOVE.house = houseOf;
LOVE.stand = function (P) {
  const og = P.origin || {}, f = houseOf(P), m = P.member && fdef(P.member.fid);
  const house = f ? (f.prestige || 0) + (/직계/.test(og.n || '') ? 1 : 0) : 0;
  const mem = m && ['sect', 'clan'].includes(m.lad) ? (m.prestige || 0) : 0;
  return (P.realm || 0) + I().stageOf(Math.max(P.fame || 0, 0)) + Math.max(house, mem) + (P.flags.tianxiaWin ? 2 : 0);
};
LOVE.standN = function (n) {
  const f = fdef(n.fid) || (n.org && (W.FACTIONS || []).find(x => x.n === n.org)) || null;
  let s = (n.realm || 0) + (n.epithet ? 1 : 0);
  if (f) s += (f.prestige || 0) + (/공자|규수|소가주|가주|장문|장로|후기지수|소저|아가씨|직계|제자/.test(n.role || '') ? 1 : 0);
  if (/가주|장문인|맹주|교주|련주|천하제일/.test(n.role || '')) s += 2;
  return s;
};
LOVE.high = P => LOVE.stand(P) >= 9; // 명문 직계(3) + 일류(3) + 명진강호(3) 즈음부터 집안이 혼처를 가린다
LOVE.pow = P => ({ top: !!P.flags.tianxiaWin || (P.realm || 0) >= 7, high: (P.realm || 0) >= 5 || I().stageOf(P.fame || 0) >= 3 });
const SPRE = ['옥면', '청풍', '비룡', '현천', '설화', '자운', '창해', '낙월'], SFX = { f: ['선자', '검희', '옥녀', '비연'], m: ['검룡', '신검', '옥룡', '검협'] };
// 처지에 맞는 혼처: 내 집안의 동맹을 먼저, 숙적은 빼고, 이름 높은 세가·문파의 자제. 왜 그 사람인지(집안의 정치)를 matchWhy에 남긴다
LOVE.fitMate = function (P, o = {}) {
  const i = I(), sexW = P.sex === 'm' ? 'f' : 'm', hf = houseOf(P), good = (P.align || 0) > -30;
  const part = hf && LIFE.SOC && LIFE.SOC.partners ? LIFE.SOC.partners(P, hf.id) : { al: [], rv: [] };
  const pool = (W.FACTIONS || []).filter(f => (!hf || f.id !== hf.id) && i.factionAlive(P, f.id) && (f.prestige || 0) >= 1 && ['clan', 'sect'].includes(f.lad) && (good ? ['정', '중'] : ['사', '마', '중', '암']).includes(f.t) && !(f.rules || []).includes('혼인 금지') && f.rel !== '불' && !part.rv.includes(f.id));
  let f = fdef(o.fid);
  if (!f) f = i.wpick(P, pool, x => (part.al.includes(x.id) ? 4 : 1) * (1 + (x.prestige || 0)));
  if (!f) return null;
  const clan = f.lad === 'clan';
  const role = o.role || (clan ? (sexW === 'f' ? `${f.n}의 규수` : pk(P, ['소가주', `${f.n}의 공자`])) : `${f.n}의 ${pk(P, ['수석제자', '장문인의 친전제자'])}`);
  const r = Math.max(2, Math.min(6, (P.realm || 0) - 1 - (P.R() < 0.5 ? 1 : 0)));
  const n = i.makeNpc(P, role, [0, 0], { sex: sexW, band: [r, r], keep: true, surname: clan && f.sur ? f.sur : undefined });
  i.fleshOut(P, n); n.sex = sexW; n.org = f.n; n.fid = f.id; n.home = f.at; n.martial = true; n.role = role; n.realm = r;
  n.age = Math.max(18, P.age + Math.floor(P.R() * 8) - 4);
  if (LOVE.stand(P) >= 12 && !n.epithet) n.epithet = pk(P, SPRE) + pk(P, SFX[sexW]);
  const ally = part.al.includes(f.id), rv = part.rv.map(fdef).filter(Boolean)[0];
  n.matchWhy = ally ? `${J(f.n, '과와')} ${hf ? hf.n : '우리 집안'}은 대를 이어 손을 잡아 온 사이다` : rv && hf ? `두 집안이 맺어지면 ${rv.n}도 ${hf.n}을 함부로 넘보지 못한다` : `${J(f.n, '은는')} 천하에 이름 높은 ${clan ? '집안' : '문파'}다`;
  n.fitted = P.year;
  return n;
};
// 이미 만들어진 사람(사건 글의 혼담 상대)을 내 처지에 맞는 집안 자제로 세운다. 역할 이름은 글에 맞게 그대로 둔다
LOVE.lift = function (P, n) {
  const f = LOVE.fitMate(P); if (!f) return n;
  for (const k of ['name', 'surname', 'realm', 'stage', 'g', 'real', 'org', 'fid', 'home', 'epithet', 'age', 'sex', 'matchWhy', 'fitted']) n[k] = f[k];
  n.martial = true; return n;
};
LOVE.mateLine = n => `${n.org ? n.org + '의 ' : ''}${n.name}${n.epithet ? `, 「${n.epithet}」` : ''}. ${LIFE.ageWord(n.age)}에 ${I().REALMS[n.realm || 0]}에 이른 사람이다`; // 나이는 우리말로(플레이어 글에 숫자 금지)

// ---------- 함께 지난 일(2026-12-09) ----------
// 사용자 불만: 연인이 감정선 없이 나타나 진척된다. 마음에 둔 뒤로 함께 겪은 일(court.h)이 쌓여야 고백하고, 정인으로 한 해는 지나야 청혼한다.
// 고백·청혼 장면은 그 일 가운데 하나를 꺼내 말한다. 기억 말은 모두 '날·밤·때·세월'로 끝나 '~부터'를 붙일 수 있다
const MEM = { '같은 길': '길에서 자꾸 마주치던 날들', '감싸 주기': '저잣거리에서 그 사람을 막아서 주던 날', 선물: '서툰 선물을 건네던 날', 밀회: '남몰래 만나던 밤', '떠나는 날의 정표': '마을 어귀에서 정표를 건네던 날', 연적: '연적이 곁을 맴돌던 때', '집안의 반대': '집안의 반대를 함께 견디던 때', '내 집안의 반대': '가문 어른들 앞에 함께 서던 때' };
LOVE.mark = function (P, n, what) {
  if (!n || !what) return; const c = n.court || (n.court = { n: 0, h: [] });
  c.n++; if (!c.h.includes(what)) c.h.push(what); if (c.h.length > 6) c.h.shift();
};
LOVE.memory = (P, n) => { const h = (n.court && n.court.h) || []; return h.length ? h[Math.floor(P.R() * h.length)] : null; };
// 이미 가까운 사람(벗·사형제·동료·맞수·은인)에게 마음이 기우는 장면. engine/life.js meetSomeone이 낯선 사람보다 먼저 찾는다
const NEAR_R = ['벗', '의형제', '사형', '사저', '사제', '사매', '동료', '맞수', '은인', '은혜 입은 이', '동문'];
const NOT_R = ['원수', '배우자', '스승', '제자', '수하', '가족', '형제자매', '자식', '아버지', '어머니', '손주', '헤어진 사람', '정혼자'];
// 같은 성끼리도 마음이 기울 수 있다(2026-12-16 사용자: 여자와 여자, 남자와 남자도 호감·연인이 되게). 다만 오래 쌓인 정이 있어야 한다
LOVE.sexOk = (P, b) => !!b && !!b.sex && (b.sex !== P.sex || (b.bond || 0) >= 45);
LOVE.nearOnes = P => P.bonds.filter(b => alive(b) && !b.gone && LOVE.sexOk(P, b) && (b.rels || []).some(r => NEAR_R.includes(r)) && !(b.rels || []).some(r => NOT_R.includes(r)) && Math.abs((b.age || P.age) - P.age) <= 12 && (b.age || 20) >= 16 && !b.married && !b.spouseOf && (b.bond || 0) >= 25 && P.year - (b.met ?? P.year) >= 1 && !(b.loveNo > P.year - 6) && b.loveRival == null);
const GATE = ['사형', '사저', '사제', '사매'];
// [함께 지낸 일(고백 때 꺼내는 말), 도입의 첫 문장]
const PAST = (r, n) => GATE.includes(r) ? ['연무장에서 함께 구르던 세월', `${J(n.name, '과와')}는 같은 연무장에서 자랐다.`]
  : r === '동문' ? ['같은 문 아래서 지낸 세월', `${J(n.name, '과와')}는 몇 해째 같은 솥의 밥을 먹었다.`]
  : r === '동료' ? ['등을 맡기던 세월', `${J(n.name, '과와')}는 일이 있을 때마다 서로 뒤를 봐 주었다.`]
  : r === '맞수' ? ['칼을 맞대던 세월', `${J(n.name, '과와')}는 만나면 칼부터 뽑는 사이였다.`]
  : r === '은인' ? ['나를 살려 준 그날', `${J(n.name, '은는')} 예전에 내 목숨을 건져 준 사람이다.`]
  : r === '은혜 입은 이' ? ['그 사람을 구해 내던 날', `${J(n.name, '은는')} 예전에 내가 구해 준 사람이다.`]
  : r === '의형제' ? ['형제로 지낸 세월', `${J(n.name, '과와')}는 형제가 되기로 하고 잔을 나눈 사이다.`]
  : ['술잔을 나누던 세월', `${J(n.name, '과와')}는 술값을 누가 냈는지 세지 않는 사이였다.`];
LOVE.nearScene = function* (P, n) {
  if (n.loveShut) return; // 내가 접은 마음은 저절로 다시 일지 않는다
  const r = (n.rels || []).find(x => NEAR_R.includes(x)), [past, line] = PAST(r, n);
  // 장면은 data/act_heart.js의 love_near
  yield* LIFE.BE.act(P, 'love_near', '기우는 마음', n, { monk: !!(n.fid && (I().facDef(n.fid) || {}).rel === '불'), warm: () => (n.heart || 0) >= 0.3 || I().check(P, '수읽기', 50).ok, label: { line }, go: {
    own: function* (c, P2, mem) { I().meet(P2, n, '마음에 둔 사람'); n.wasClose = true; n.bond = (n.bond || 0) + 5; n.heart = Math.max(n.heart || 0, 0.45 + Math.min(0.25, (n.bond || 0) / 300)); LOVE.mark(P2, n, past); LOVE.mark(P2, n, mem); },
    warm: function* () { n.bond = (n.bond || 0) + 3; n.heart = Math.max(n.heart || 0, 0.35); }, cold: function* () { n.loveNo = P.year; },
    far: function* () { n.loveNo = P.year; }, keep: function* () { n.loveNo = P.year; bump(n, 2); },
  } });
};

// ---------- 집안의 반대: 누가 반대하는가(2026-12-09) ----------
// 사용자 불만: 천하제일인에게 그 사람의 집안이 "칼 쓰는 떠돌이에게 줄 수 없다"고 하고, 혼약 뒤에는 의지 판정 한 번으로만 결판났다.
// 내 처지가 그 사람보다 한참 위면 반대하는 쪽은 내 집안이다. 어느 쪽이든 내 힘과 처지로 고를 수 있는 길을 준다.
LOVE.mine = (P, n) => !!houseOf(P) && LOVE.high(P) && !n.fitted && LOVE.standN(n) < 6 && LOVE.stand(P) - LOVE.standN(n) >= 5; // 집안이 고른 혼처(fitted)나 이름 있는 집안 자제·고수(처지 6 이상)는 반대하지 않는다
// 지도 화면의 혼약: 그 자리에서 혼례까지 치르지 않고 두 달 뒤로 날을 받는다. 그날 집에 있어야 한다(v4/scene.js가 달마다 본다)
LOVE.engage = (P, n) => { n.rels = n.rels.filter(x => x !== '정인' && x !== '마음에 둔 사람').concat('혼약'); n.blessed = true; n.wedAt = P.year * 12 + (P.month || 1) + 2; };
LOVE.wedWhen = P => `${['정월', '이월', '삼월', '사월', '오월', '유월', '칠월', '팔월', '구월', '시월', '동짓달', '섣달'][((P.month || 1) + 1) % 12]}에`;
LOVE.wedDay = function* (P, n) { const i = I(), J = i.J; if (P.home !== P.place || P.road) { n.wedAt = P.year * 12 + P.month + 2; bump(n, -12); n.wedNo = (n.wedNo || 0) + 1; if (n.wedNo >= 3) { n.wedAt = 0; n.rels = n.rels.filter(x => x !== '혼약').concat('헤어진 사람'); i.say(P, `혼롓날을 세 번이나 비웠다. ${J(n.name, '이가')} 받은 예물을 돌려보냈다. 편지는 없었다.`, 'ng', P.month); return; } i.say(P, `오늘이 혼롓날인데 나는 집에 없었다. ${LOVE.wedWhen(P)} 다시 날을 받았다는 편지가 왔다. ${J(n.name, '이가')} 쓴 글은 짧았다.`, 'ng', P.month); return; } n.wedAt = 0; i.say(P, `${J(n.name, '과와')} 혼례를 올리기로 한 날이 되었다. 아침부터 집 안이 북적였다.`, 'love', P.month); yield* i.wed(P, n); };
LOVE.barAsk = function* (P, n, wedNow) {
  if (n.barY === P.year) return; n.barY = P.year;
  /* 해마다 같은 반대·같은 문전박대가 되풀이됐다(2026-12-16 정독: 「또 문전박대를 당했다」 일곱 번). 버틴 해가 쌓이면 문이 조금씩 열리고, 끝내 어른들이 진다 */
  const barN = n.barN = (n.barN || 0) + 1;
  const i = I(), pw = LOVE.pow(P), hf = houseOf(P), mine = LOVE.mine(P, n), wed = wedNow || i.wed;
  n.barEl = n.barEl || pk(P, ['아버지', '어머니', '큰오라비']).replace('큰오라비', n.sex === 'f' ? '큰오라비' : '맏형');
  const par = (d) => { for (const p of P.bonds.filter(b => alive(b) && has(b, '가족') && (has(b, '아버지') || has(b, '어머니')))) bump(p, d); };
  const winW = function* (P2, real) { LOVE.mark(P2, n, MEM[mine ? '내 집안의 반대' : '집안의 반대']); bump(n, 8); yield* (real ? i.wed : wed)(P2, n); };
  const LOSE = { oath: 1, elope: -10, gate: 2, wait: mine ? -3 : 0, hall: -4, yard: -6 };
  // 장면은 data/act_heart.js의 love_bar. 해마다 자리가 다르고, 다섯 해째에는 그쪽 어른들이 먼저 문을 연다
  yield* LIFE.BE.act(P, 'love_bar', mine ? '내 집안의 반대' : barN >= 5 ? '열린 대문' : '혼약의 벽', n, {
    no: barN, mine, high: pw.high, top: pw.top, blade: P.realm >= 1 && !(n.realm >= 1), great: ((fdef(n.fid) || {}).prestige || 0) >= 1, away: !!(hf && P.member && P.member.fid !== hf.id), canElope: !(n.elopeNo > P.year - 3) /* 한 번 고개를 저은 사람에게 이듬해 또 같은 말을 꺼내지 않는다(2026-12-16 정독) */, asked: !!n.elopeNo,
    prove: () => P.R() < 0.25 + (n.realm || 0) * 0.08 + (n.bond || 0) / 400,
    label: { el: mine ? '집안 어른' : `${n.name}의 ${n.barEl}`, house: hf ? hf.n : '우리 집' }, go: {
      win: function* (c, P2, real) { yield* winW(P2, real); },
      speak: function* (c, P2) { par(-8); yield* winW(P2); },
      prove: function* (c, P2) { WORLDGEN.enter(P2, n); WORLDGEN.nurture(P2, n, 1.6, '시험', 0.6); i.addFame(P2, 10); yield* winW(P2); },
      leave: function* (c, P2) { par(-25); if (hf) i.repAdd(P2, hf.id, -20); P2.flags.leftHouse = P2.year; yield* winW(P2, true); },
      elope: function* (c, P2) { n.eloped = P2.year; const to = i.nearPlace(P2, 160); if (to) i.moveTo(P2, to); yield* winW(P2, true); },
      lose: function* (c, P2, k) { bump(n, LOSE[k] || 0); if (k === 'elope') n.elopeNo = P2.year; if (k === 'yard') LOVE.mark(P2, n, '연무장에서 무릎 꿇던 날'); },
    } });
};

// ---------- 잉태와 해산(2026-12-09) ----------
// 사용자 불만: 홀몸이 아닌 때가 없이 갑자기 아이를 가지고 낳았다. 잉태를 알게 되는 달(두 달째), 남들이 알아보는 달(넉 달째),
// 먼 길과 바깥일을 못 하는 달(다섯 달째부터)을 거쳐 열 달 즈음 낳는다. 그동안 크게 다치거나 몸을 함부로 쓰면 아이를 잃을 수 있다.
// 남자 주인공이면 배우자의 몸이 그렇고, 해산하는 달에 곁에 없으면 그 일이 남는다. 상태 칸(H.status)과 특성 칸에 보인다
W.TRAITS_LIFE = W.TRAITS_LIFE || [];
W.TRAITS_LIFE.push({ id: 'h_preg', n: '홀몸이 아닌 몸', e: '수련 ×0.7, 싸움·순발 판정 −8, 싸우는 힘이 준다. 다섯 달째부터 먼 길과 바깥일을 나서지 않는다. 크게 다치면 아이를 잃을 수 있다', fx: { train: { mul: 0.7 }, check: { 싸움: -8, 순발: -8 }, outer: { mul: 0.85 } }, how: '아이를 가졌다', lose: '해산하거나 아이를 잃음', tier: '후천', c: '후천', good: 0 });
const nowM = P => P.year * 12 + (P.month || 1);
const pregMate = (P, g) => P.bonds.find(b => b.id === (g.mom === 'me' ? g.fa : g.mom));
LOVE.heavy = P => !!(P.preg && P.preg.mom === 'me' && nowM(P) - P.preg.start >= 5);
LOVE.conceive = function (P) {
  const sp = P.spouse;
  if (P.preg || !sp || sp.alive === false || sp.captive || P.captivity || !has(sp, '배우자')) return false;
  if (sp.sex && sp.sex === P.sex) return false; // 같은 성별 부부에게 아이가 들어서지 않는다. 남-남인데 배우자를 어머니로 적던 것을 막는다(원장 L-I150)
  const momAge = P.sex === 'f' ? P.age : (sp.age || P.age);
  if (P.age < 19 || P.age > 45 || momAge < 17 || momAge > 45) return false;
  if (P.flags.bornAt && nowM(P) - P.flags.bornAt < 10) return false; // 해산하거나 잃은 뒤 한동안은 몸을 추스른다
  if (P.R() >= 0.2) return false;
  P.preg = { start: P.year * 12 + 12 - Math.floor(P.R() * 3), mom: P.sex === 'f' ? 'me' : sp.id, fa: P.sex === 'f' ? sp.id : 'me', st: 0, h: P.hurt || 0, f: P.fights || 0, late: P.R() < 0.3 ? 1 : 0 };
  return true;
};
LOVE.pregStatus = function (P) {
  const g = P.preg; if (!g) return null; const k = nowM(P) - g.start; if (k < 2 || g.st < 1) return null;
  const mate = pregMate(P, g);
  return g.mom === 'me' ? `아이를 가졌다 · ${k}달째${k >= 5 ? ' · 먼 길과 바깥일을 나서지 않는다' : ''}${g.scare ? ' · 한 번 피가 비쳤다' : ''}` : `${mate ? J(mate.name, '이가') : '짝이'} 아이를 가졌다 · ${k}달째`;
};
function doctorOf(P) { const m = P.member && fdef(P.member.fid); return m ? (m.lad === 'clan' ? '가문의 의원이' : m.lad === 'sect' ? '사문의 의약당 어른이' : '아는 의원이') : '고을 의원이'; }
function* pregLose(P, g, why) {
  const mate = pregMate(P, g), known = g.st >= 1;
  P.preg = null; P.flags.bornAt = nowM(P);
  if (g.mom === 'me') { I().loseTrait(P, '홀몸이 아닌 몸', false); }
  say(P, `${why} 그날 밤 아랫배가 끊어질 듯 아팠다. 새벽에 ${doctorOf(P)} 고개를 저었다. ${known ? '배 속의 아이를 잃었다.' : '아이가 있었다는 것을 아이를 잃고서야 알았다.'}${mate ? ` ${J(mate.name, '이가')} 내 머리맡에서 밤을 새웠다. 둘 다 그 아이 이야기를 꺼내지 못했다.` : ''}`, 'ng');
  if (mate) bump(mate, 4);
  P.events.push(`${P.age}세에 배 속의 아이를 잃었다`);
}
LOVE.pregMonth = function* (P, mo) {
  const g = P.preg; if (!g || !P.alive) return;
  const i = I(), me = g.mom === 'me', mate = pregMate(P, g), k = nowM(P) - g.start;
  if (!mate || mate.alive === false) { if (!me) { P.preg = null; return; } }
  if (k < 0) return;
  const held = !!(P.captivity || P.jail), onChain = !!(P.chain && !P.chain.paused), free = !P.auto && !held && !onChain;
  // 다치면: 크게 다친 달에 아이가 위태롭다. 다섯 달 넘어 칼을 쓴 달에는 한 번 피가 비치고, 두 번째에는 잃는다
  if (me) {
    const hurtUp = (P.hurt || 0) > g.h && (P.hurt || 0) >= 2, fought = (P.fights || 0) > g.f;
    g.h = P.hurt || 0; g.f = P.fights || 0;
    if (hurtUp && P.R() < ((P.hurt || 0) >= 3 ? 0.65 : 0.35) * (k < 4 ? 1.3 : 1)) { yield* pregLose(P, g, '크게 다친 몸으로 버티던 달이었다.'); return; }
    if (fought && k >= 5 && g.st >= 1) {
      if (g.scare) { if (P.R() < 0.5) { yield* pregLose(P, g, '피가 비친 뒤에도 또 칼을 들었다.'); return; } }
      else if (P.R() < 0.5) { g.scare = P.year; say(P, `싸움이 끝나고 배가 돌처럼 뭉쳤다. 속곳에 피가 비쳤다. ${doctorOf(P)} 혀를 찼다. "한 번 더 이러면 아이를 장담 못 합니다."`, 'ng'); }
    }
  }
  // 알게 되는 달
  if (g.st === 0 && k >= 2) {
    g.st = 1; g.knewK = k; // 알게 된 달을 적어 둔다(원장 L-A441)
    if (me) {
      { const t = i.acqTrait('홀몸이 아닌 몸'); if (t && !P.traits.some(x => x.n === t.n)) { P.traits.push(t); if (LIFE.D) LIFE.D.traitOn(P, t); } } // 특성 칸에 보이되 '떨쳐지지 않는다' 같은 붙는 말은 없이(장면이 대신 말한다)
      const pn = P._pregN = (P._pregN || 0) + 1; /* 아이를 가질 때마다 같은 글이 되풀이되지 않게(2026-12-16 정독: 한 생에 네 번 똑같은 「달거리가 두 달째」) */
      if (pn > 1 && free && mate) ; /* 둘째부터는 장면(love_carry)이 먼저 알아차린 일을 말한다 */ else if (pn > 1) say(P, ((l) => l[(pn - 2) % l.length])([`이번에는 몸이 먼저 알았다. 아침 밥 냄새에 속이 뒤집히는 것이 지난번과 같았다. ${doctorOf(P)} 맥을 짚고는 고개를 끄덕였다.${mate ? ` ${J(mate.name, '은는')} 말없이 내 어깨에 겉옷을 덮어 주었다.` : ''}`, `달이 두 번 지나도록 아무 기별이 없었다. 이제는 무슨 뜻인지 안다.${mate ? ` ${J(mate.name, '이가')} 내 손을 잡았다. "이번에도 잘 지켜 보자."` : ''}`, `또 아이가 들어섰다. 이번엔 의원보다 내가 먼저 알았다. 배를 쓸어 보며 혼자 웃었다.${mate ? ` ${J(mate.name, '이가')} 그 얼굴을 보고 무슨 일인지 바로 알아챘다.` : ''}`]), 'big');
      else say(P, `달거리가 두 달째 없었다. 아침마다 밥 냄새에 속이 뒤집혔다. ${doctorOf(P)} 맥을 짚더니 손을 거두고 웃었다. "경하드립니다. 석 달이 채 안 되었습니다."${mate ? ` 그 말을 전하자 ${J(mate.name, '이가')} 한참 아무 말도 못 하다가 내 손을 두 손으로 감쌌다.` : ''}`, 'big');
      if (free && mate) { const f = P.member && fdef(P.member.fid), ft = f && f.t; // 장면은 data/act_heart.js의 love_carry
        const told = ft === '사' ? [['nar', '윗사람에게 말했다. 그날로 바깥일 명단에서 빠졌고 내 몫도 같이 빠졌다. 저녁에 문간에 닭 한 마리가 묶여 있었다. 누가 두고 갔는지 묻자 다들 모른다고 했다.']]
          : ft === '마' ? [['nar', '대주가 명부의 내 이름 옆에 작은 점을 찍었다. 교도의 배에 든 것은 교의 것이니 낳으면 교가 이름을 적는다고 했다. {n|은는} 그 말을 전해 듣고 밤새 돌아누워 있었다.']]
          : f ? [['nar', '어른들께 아뢰자 그날로 명단에서 이름이 빠졌다. 저녁부터 사람들이 번갈아 보약을 달여 왔다. 같은 약인데 달인 사람마다 맛이 달랐다.']]
          : [['nar', '이웃들에게 알렸다. {n|이가} 싸 둔 짐을 풀었다. 그날부터 무거운 것은 내 손에 오지 않았다. 빗자루까지 빼앗겼다.']];
        yield* LIFE.BE.act(P, 'love_carry', '홀몸이 아닌 몸', mate, { no: P._pregN || 1, kids: kids(P).length, org: !!f, fame: LOVE.pow(P).high, told, label: { org: f ? f.n : '' }, go: {
          tell: function* (c, P2) { g.care = 2; g.st = 2; if (P2.member && LIFE.ORG) LIFE.ORG.st(P2, -2, '아이를 가져 바깥일을 내려놓았다'); bump(mate, 6); },
          hide: function* () { g.hide = true; },
        } }); }
    } else {
      const pn2 = P._pregN = (P._pregN || 0) + 1;
      if (!(pn2 > 1 && free)) say(P, pn2 > 1 ? (P._pregLine = pk(P, [`${J(mate.name, '이가')} 빨래를 개다 말고 배에 손을 얹었다. "또 생긴 것 같아요." 이번에는 떨지 않고 웃었다.`, `${J(mate.name, '이가')} 등잔을 끄려다 말고 내 옆에 앉았다. "식구가 하나 더 늘겠어요." 나는 한참 그 얼굴을 보았다.`, `아이들이 잠든 밤, ${J(mate.name, '이가')} 내 손을 끌어 제 배에 얹었다. "이번엔 누굴 닮을까요."`, `${J(mate.name, '이가')} 아침상 앞에서 숟가락을 내려놓고 입을 막았다. 눈이 마주치자 둘 다 웃음이 터졌다.`].filter(x => x !== P._pregLine))) : `${J(mate.name, '이가')} 저녁상을 물리고 한참 머뭇거리다 말했다. "…아이가 생긴 것 같아요." 손끝이 떨리고 있었다. 나도 모르게 그 손을 잡았다.`, 'big');
      const due = g.start + 9 + (g.late || 0), dueY = Math.floor((due - 1) / 12);
      const dm = (due - 1) % 12, MN = ['정월', '이월', '삼월', '사월', '오월', '유월', '칠월', '팔월', '구월', '시월', '동짓달', '섣달'];
      const busy = ['눈이 제일 깊을 때라고 했다', '우물이 아직 얼어 있을 때라고 했다', '꽃샘추위가 올 때라고 했다', '모판을 낼 때라고 했다', '앵두가 익을 때라고 했다', '장마가 들 때라고 했다', '제일 더울 때라고 했다', '햇곡식이 나기 시작할 때라고 했다', '감이 익을 때라고 했다', '김장을 할 때라고 했다', '첫눈이 올 때라고 했다', '설빔을 지을 때라고 했다'][dm];
      if (free) yield* LIFE.BE.act(P, 'love_bairn', '아이가 생겼다', mate, { no: P._pregN || 1, kids: kids(P).length, missed: !!P.flags.missedBirth, rich: (P.wealth || 0) >= 10, kin: (mate.rels || []).length > 0 && P.age < 60, label: { due: `${dueY > P.year ? '내년 ' : ''}${MN[dm]}`, busy }, go: {
        stay: function* () { g.care = 2; bump(mate, 8); }, go: function* () { bump(mate, 1); },
        wife: function* (c, P2) { P2.wealth -= Math.min(30, Math.round(P2.wealth * 0.05)); g.midwife = 1; bump(mate, 5); },
        kin: function* () { g.care = 1; bump(mate, 3); },
      } });
    }
    return;
  }
  // 남들이 알아보는 달
  if (g.st >= 1 && g.st < 3 && k >= 4 && k - (g.knewK ?? 2) >= 2) { // 알린 다음 달에 바로 「배가 눈에 띄게」가 오지 않게 두 달은 띄운다(원장 L-A441)
    g.st = 3;
    if (me) {
      const who = P.bonds.find(b => alive(b) && (b.rels || []).some(r => ['사형', '사저', '사제', '사매', '스승', '벗', '어머니'].includes(r)));
      const lines = [];
      if (g.hide && who) lines.push((P._pregN || 1) <= 1 ? `배가 불러 오자 더는 감출 수 없었다. ${J(who.name, '이가')} 먼저 알아보고 눈을 크게 떴다. "…언제부터야? 그 몸으로 지난달까지 칼을 들었단 말이야?"` : pk(P, [`이번에도 배가 불러서야 들켰다. ${J(who.name, '이가')} 한숨부터 쉬었다. "또 말 안 했지."`, `${J(who.name, '이가')} 내 허리춤을 보더니 말없이 내 칼을 빼앗아 갔다. 해산 때까지 돌려주지 않겠다고 한다.`]));
      else lines.push(`배가 눈에 띄게 불렀다.${who ? ` ${J(who.name, '이가')} 볼 때마다 내 손에서 짐을 빼앗아 들었다.` : ''}`);
      const m = P.member && fdef(P.member.fid);
      if (m && m.lad === 'clan') lines.push('가문 어른들이 내 처소에 산파를 들이고 바깥 출입을 줄이라 일렀다.');
      else if (m && m.lad === 'sect') lines.push('장로가 해산 때까지 산문 밖 일을 맡기지 말라고 일렀다.');
      if (i.stageOf(P.fame || 0) >= 3) lines.push(`${J(P.name, '이가')} 아이를 가졌다는 말이 강호에 퍼졌다. 축하 예물이 줄을 이었고, 이 틈을 엿보는 눈도 늘었다.`);
      say(P, lines.join(' '), 'bond');
    } else say(P, `${mate.name}의 배가 불러 왔다. 이웃 아낙들이 아들이네 딸이네 내기를 걸었다.${g.care ? '' : ' 먼 길에서 돌아올 때마다 배가 한 뼘씩 불러 있었다.'}`, 'bond');
    return;
  }
  if (me && g.st === 3 && k >= 6 && !g.heavySaid) { g.heavySaid = true; say(P, '배가 무거워 먼 길은 엄두가 나지 않는다. 칼을 걸어 두고 해산을 기다린다.', 'muted'); }
  // 해산
  if (k >= 9 + (g.late || 0)) yield* LOVE.birth(P, g, mo);
};
LOVE.birth = function* (P, g, mo) {
  const i = I(), me = g.mom === 'me', mate = pregMate(P, g), away = !!P.captivity || !!P.jail || (!g.care && (!!(P.chain && !P.chain.paused) || !!P.pendingTravel)); // 곁에 머물기로 했으면 먼 길을 미뤄 두었다
  P.preg = null; P.flags.bornAt = nowM(P); P.kids++;
  const sur = (LIFE.HOUSE ? LIFE.HOUSE.kidSurname : (P2, d) => d)(P, P.sex === 'm' ? P.surname : ((mate && (mate.surname || String(mate.name || '').slice(0, 1))) || P.surname));
  const child = i.makeNpc(P, '자식', [0, 0], { band: [0, 0], sex: P.R() < 0.5 ? 'f' : 'm', martial: false, surname: sur });
  child.age = 0; child.family = true; child.home = (mate && mate.home) || P.place; child.bond = 55; i.meet(P, child, '자식'); child.rels.push('가족');
  const sx = child.sex === 'f' ? '딸' : '아들', hard = me ? !i.check(P, '의지', 40, g.midwife ? 15 : 0).ok : P.R() < (g.midwife ? 0.1 : 0.25);
  const first = P.kids === 1, m = mate && mate.name, c = child.name, pa = P.sex === 'f' ? '어머니' : '아버지', out = t => t.filter(Boolean).join(' ');
  if (me) {
    i.loseTrait(P, '홀몸이 아닌 몸', false);
    say(P, hard ? out([first ? '빨래를 널다가 진통이 왔다. 하루 밤낮을 앓았다. 산파가 들보에 매어 준 끈을 쥐고 버텼는데 새벽에 그 끈이 끊어졌다.' : '두 번째는 수월하다던 산파의 말은 틀렸다. 하루 밤낮을 앓았다. 산파도 나중에는 말이 없었다.', `끊어질 듯하던 울음소리가 났다. ${sx}이었다. 이름은 ${c}.`, m && `${J(m, '이가')} 들어와 아이를 받았는데, 안은 팔이 아니라 턱이 떨렸다.`, '나는 한 달을 자리에서 일어나지 못했다. 아이 울음으로 때를 알았다.'])
      : out([first ? '솥에 불을 넣다가 진통이 왔다. 산파가 닿기 전에 아이가 먼저 나오려고 했다.' : '이번에는 반나절이었다. 산파가 손을 씻을 물이 다 데워지지도 않았다.', `${sx}이었다. 이름은 ${c}.`, m && (first ? `문밖에 있던 ${J(m, '이가')} 들어와 아이를 안고는 앉지도 서지도 못했다. 앉아도 된다고 내가 말해 주었다.` : `${J(m, '은는')} 이제 제법 익숙하게 아이를 받았다. 강보는 거꾸로 싸 놓았다.`), first ? '솥은 다 타서 버렸다.' : '낮에는 내 손으로 국을 떠먹었다.']), 'big');
  } else if (away) {
    if (mate) bump(mate, -6); P.flags.missedBirth = P.year;
    say(P, out([`먼 데서 기별을 받았다. ${sx}을 낳았고 이름은 ${J(c, '이라')} 지었다고 했다.`, `편지는 달포나 묵은 것이었다.`, first ? `돌아가 보니 ${J(c, '이가')} 내 얼굴을 보고 울었다.` : `돌아가 보니 ${J(c, '은는')} 벌써 목을 가누고 있었다.`, m && (first ? `${J(m, '이가')} 아이를 받아 안고 귀에다 말했다. "이 사람이 네 ${pa}야." 나한테는 아무 말도 하지 않았다.` : `${J(m, '이가')} 아이를 건네주고 나가서 해 질 때까지 들어오지 않았다. 밀린 잠을 잤다고 했다.`)]), 'bond');
  } else {
    if (mate) bump(mate, 8); const w = m || '아이 어미';
    say(P, hard ? out([`${J(w, '이가')} 하루 밤낮을 앓았다. 나는 문밖에서 물을 데웠다. 데운 물이 식으면 또 데웠다.`, first ? '안에서 소리가 그칠 때가 더 무서웠다.' : '산파가 문을 열고 물을 더 달라고 할 때마다 얼굴부터 보았다.', `새벽에 울음소리가 났다. ${sx}이었다. 이름은 ${c}.`, `${J(w, '이가')} 내 손을 잡았는데 힘이 하나도 없었다. 내 손은 물에 불어 쭈글쭈글했다.`])
      : out([first ? `저녁상을 물리는데 ${J(w, '이가')} 상다리를 붙잡았다. 산파를 업고 뛰었다. 업힌 산파가 천천히 가도 된다고 했다.` : `${J(w, '이가')} 산파를 부르라고 했다. 뛰지 말고 걸어서 다녀오라고 했다. 뛰었다.`, `자정이 되기 전에 ${sx}이 태어났다. 이름은 ${c}.`, first ? `${J(w, '이가')} 아이를 내 품에 놓아 주며 숨은 쉬라고 했다. 참고 있는 줄 몰랐다.` : `${J(w, '은는')} 아이를 안은 채 미역국이 싱겁다고 했다. 다시 끓였다.`]), 'big');
  }
  P.events.push(`${P.age}세에 ${sx} ${J(child.name, '을를')} 얻었다`);
  if (P.kids >= 5) i.addAch(P, '다복');
};
})();
