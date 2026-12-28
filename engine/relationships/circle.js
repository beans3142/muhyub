// 28단계 주변 인물의 흐름(docs/phases/p28-circle.md). LIFE.CIRCLE
// 내가 어디에 매였는지에 따라 곁의 사람이 바뀐다.
//  1. 연락 상태(n.contact): near(곁) / visit(오간다) / letter(서신만) / lost(소식 끊김). 출가·마교·사파 입문은 집과 끊기고,
//     대문파·중소 문파 본산제자는 서신만 오간다. 속가제자·객경·고용은 집과 그대로다. 떠도는 몸은 정이 깊은 사람만 서신이 닿는다.
//  2. 곁에 없는 사람도 산다(n.away): 형제가 혼인하고, 부모가 늙고, 벗이 이사한다. 서신이 닿으면 그때 듣고, 끊겼으면 다시 만날 때 한꺼번에 듣는다.
//  3. 다시 만남: 귀향, 명절 말미(본산제자), 옛 동무.
//  4. 사문이 산을 내려보낼 때 동문이 따라나선다(sendOff). 강호행이 끝나면 함께 돌아온다.
//  5. 대제자: 같은 배분에서 다음 대를 이끌 사람을 가린다. 내가 되면 대사형 노릇이, 남이 되면 그 사람의 부탁이 따라온다.
//  6. 별호 묶음(○○오검): 한 배분의 빼어난 제자들을 강호가 묶어 부른다. 이름은 세력의 줄임 이름에서 만든다.
(function () {
const C = LIFE.CIRCLE = {};
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'bond', P.month);
const bump = (n, d) => { if (n) n.bond = Math.max(-100, Math.min(Math.max(100, n.bond || 0), (n.bond || 0) + d)); };
const has = (n, r) => (n.rels || []).some(x => (Array.isArray(r) ? r : [r]).includes(x));
const alive = n => n && n.alive !== false && !n.missing && !n.captive && !n.gone;
const fac = P => P.member ? I().facDef(P.member.fid) : null;
const FAM = ['아버지', '어머니', '형제자매'];
const SIB = ['사형', '사저', '사제', '사매'];
const FRIEND = ['벗', '의형제'];
const TRACK = FAM.concat(FRIEND, SIB, ['스승', '제자', '은인']);
const isFam = n => has(n, FAM) && has(n, '가족');
const kin = (P, n) => (LIFE.kinWord && LIFE.kinWord(P, n)) || n.role || '';
const who = (P, n) => isFam(n) ? `${kin(P, n)} ${n.name}` : n.name;
const metAge = (P, n) => (n.since ?? P.year) - (P.year - P.age);
const sinceSeen = (P, n) => P.year - (n.seenY ?? n.since ?? P.year);

// ---------- 1. 연락 상태 ----------
// 내 처지: 산문에 매였는가(어떤 꼴의 사문인가), 떠도는가, 그 밖인가
function myPlace(P) {
  if (P.flags.roamUntil > P.year) return { k: 'roam' };
  if (I().settledIn(P)) { const f = fac(P), key = LIFE.ORG ? LIFE.ORG.formKey(f) : 'mid'; return { k: 'sect', f, key, monk: f.rel === '불' && LIFE.ordained(P) }; } // 혼인한 몸에는 출가 줄을 붙이지 않는다(원장 L-A238)
  return { k: 'free' };
}
// 집과의 연락: 사문의 꼴이 정한다(출가·마교·사파는 끊고, 큰 산문은 서신, 산채는 드문 서신)
function famState(P, me, n) {
  if (me.k === 'sect') {
    if (me.monk || me.key === 'demon' || me.key === 'evil' || me.key === 'shadow') return 'lost';
    return 'letter';
  }
  if (me.k === 'roam') return (n.bond || 0) >= 40 ? 'letter' : 'lost';
  return (n.bond || 0) >= 30 ? 'visit' : 'letter';
}
function stateOf(P, me, n) {
  const m = P.member;
  if (P.comp === n.id) return 'near';
  if (me.k === 'sect' && m && n.fid === m.fid && has(n, SIB.concat(['스승', '제자']))) return 'near';
  if (n.home && n.home === P.place) return 'near';
  if (isFam(n)) return famState(P, me, n);
  return (n.bond || 0) >= 40 ? 'letter' : 'lost';
}
const FAM_LINE = {
  monk: ['출가한 몸이라 집 소식이 끊겼다. 산문 밖의 일은 이제 내 일이 아니라고 배웠다.', '머리를 깎은 날부터 집에서 오는 서신은 받지 않는 것이 법이었다.'],
  demon: ['교에 든 뒤로 집에는 소식을 넣지 않았다. 넣을 수도 없었다.', '교에 몸을 바친 자에게 옛집은 없다고 했다. 집은 내 소식을 모른다.'],
  evil: ['그 문하에 든 뒤로 집에 소식을 넣지 않았다. 어디서 무엇을 하는지 차마 적을 수가 없었다.'],
  letter: ['산문에 든 뒤로 집과는 서신만 오간다. 한 해에 한두 통, 인편에 실려 온다.', '산에 오른 뒤로 집 소식은 서신으로만 듣는다. 어머니의 글씨가 해마다 조금씩 흐려졌다.'],
  bandit: ['산채에 들었다는 말을 집에 못 했다. 몇 해에 한 번, 잘 지낸다는 말만 적어 보낸다.'],
  roamL: ['떠도는 몸이라 집에는 이따금 서신만 보낸다.'],
  roamX: ['떠돈 뒤로 집에 소식을 전하지 못했다. 집에서도 내가 어디 있는지 모를 것이다.'],
};
function famLine(P, me, s) {
  if (me.k === 'sect') return pk(P, FAM_LINE[me.monk ? 'monk' : me.key === 'demon' ? 'demon' : (me.key === 'evil' || me.key === 'shadow') ? 'evil' : me.key === 'bandit' ? 'bandit' : 'letter']);
  if (me.k === 'roam') return pk(P, FAM_LINE[s === 'lost' ? 'roamX' : 'roamL']);
  return '';
}
// 서신이 닿을 확률: 산채는 드물게 보낸다
const letterRate = me => me.k === 'sect' && me.key === 'bandit' ? 0.2 : 0.5;
function contactYear(P) {
  const me = myPlace(P);
  let famShift = null;
  for (const n of P.bonds) {
    if (!alive(n) || !has(n, TRACK) || has(n, ['배우자', '자식'])) continue;
    const prev = n.contact, s = stateOf(P, me, n);
    n.contact = s;
    if (s === 'near' || s === 'visit') n.seenY = P.year;
    else if (n.seenY == null) n.seenY = P.year - 1;
    // 멀어지면 정도 옅어진다. 피붙이는 끝내 바닥까지 가지 않는다
    if (s === 'letter' && (n.bond || 0) > 40) bump(n, -0.5);
    if (s === 'lost') { const floor = isFam(n) ? 25 : 0; if ((n.bond || 0) > floor) n.bond = Math.max(floor, n.bond - 2); }
    if (isFam(n) && has(n, ['아버지', '어머니']) && prev && prev !== s && (s === 'letter' || s === 'lost') && (prev === 'near' || prev === 'visit')) famShift = s;
  }
  if (famShift) { const l = famLine(P, me, famShift); if (l) say(P, l, 'muted'); }
}

// ---------- 2. 곁에 없는 사람의 삶 ----------
// 형제가 사는 고향의 사돈 마을(v2/engine/world/settle.js). 줄이 없으면 이름 없이 말한다
function kinVil(P, n) { const Z = LIFE.ZONE, v = Z && P.v2 && P.v2.vil && P.v2.vil.born; if (!v || Z.town(v) !== n.home) return '이웃 마을'; const z = Z.of(P, v), e = z && Z.links(z, v).find(e => e.k === 'kin'); return e ? `사돈 마을 ${Z.at(z, e.to).n}` : '이웃 마을'; }
function awayYear(P) {
  const me = myPlace(P), i = I();
  for (const n of P.bonds) {
    if (!alive(n) || !n.contact || n.contact === 'near' || n.contact === 'visit') continue;
    const a = n.age || 0; let t = null;
    if (has(n, '형제자매') && isFam(n)) {
      if (!n.wed && a >= 18 && a <= 28 && P.R() < 0.15) { n.wed = P.year; t = `${who(P, n)}${J(n.name, '이가').slice(-1)} 혼인했다. ${pk(P, [`${kinVil(P, n)} 사람과 맺어졌다고 한다`, '중매로 만난 사람이라고 했다', '어릴 적부터 알던 사람이라고 했다'])}`; }
      else if (a >= 20 && P.R() < 0.05) { const to = i.nearPlace(P, 160); if (to && to !== n.home) { n.home = to; t = `${who(P, n)}${J(n.name, '이가').slice(-1)} ${J(i.placeName(to), '으로')} 살림을 옮겼다`; } }
    } else if (has(n, ['아버지', '어머니']) && isFam(n)) {
      if (!n.aged && a >= 60 && P.R() < 0.3) { n.aged = P.year; t = `${kin(P, n)}의 ${pk(P, ['허리가 굽고 머리가 하얗게 셌다', '눈이 어두워져 서신을 남이 대신 읽어 준다', '걸음이 느려져 장에도 잘 못 나간다'])}`; }
    } else if (has(n, FRIEND)) {
      const vow = /스님|대사|선사|비구니|사태|도사|진인|도장|노승|승려/.test(n.role || ''), tied = !!n.fid; // 출가한 벗은 혼인하지 않고, 문파·세가·세력에 몸담은 벗은 까닭 없이 고장을 떠나지 않는다(원장 L-A310)
      if (!n.wed && !vow && a >= 18 && a <= 35 && P.R() < 0.10) { n.wed = P.year; t = `${J(n.name, '이가')} 장가를 들었다`.replace('장가를 들었다', n.sex === 'f' ? '시집을 갔다' : '장가를 들었다'); }
      else if (!tied && P.R() < 0.08) { const to = i.nearPlace(P, 200); if (to && to !== n.home) { n.home = to; t = `${J(n.name, '이가')} ${J(i.placeName(to), '으로')} 떠났다`; } }
    }
    if (!t) continue;
    if (n.contact === 'letter' && P.R() < letterRate(me)) say(P, `서신이 왔다. ${t}.`, 'muted');
    else (n.away = n.away || []).push(`${P.age}세 무렵 ${t}`);
  }
}

// ---------- 3. 다시 만남 ----------
const awayText = n => (n.away || []).map(x => x.replace(/^\d+세 무렵 /, '')).join('. ');
function tell(P, l) { for (const n of l) { n.away = []; n.seenY = P.year; n.contact = 'visit'; } }
function* homecoming(P) {
  const fam = P.bonds.filter(n => alive(n) && isFam(n) && n.home === P.place);
  if (!fam.length) return false;
  const yrs = Math.max(...fam.map(n => sinceSeen(P, n)));
  if (yrs < 3 || P.flags.homeY === P.year) return false;
  const news = fam.filter(n => (n.away || []).length).map(n => awayText(n) + '.').join(' ');
  P.flags.homeY = P.year;
  const pa = fam.find(n => has(n, ['어머니'])) || fam.find(n => has(n, ['아버지'])) || fam[0];
  yield* LIFE.BE.act(P, 'home_again', '귀향', pa, { kin: kin(P, pa), yrsN: yrs, news, sour: fam.some(n => (n.bond || 0) < 0), label: { k: kin(P, pa), yrs: LIFE.yearsWord(yrs), at: I().placeName(P.place) }, go: {
    stay: function* () { for (const n of fam) bump(n, 8); tell(P, fam); },
    night: function* () { for (const n of fam) bump(n, 3); tell(P, fam); },
    turn: function* () { for (const n of fam) bump(n, -5); },
  } });
  return true;
}
function* festival(P) {
  const me = myPlace(P); if (me.k !== 'sect' || me.monk || !['great', 'mid'].includes(me.key)) return false;
  const fam = P.bonds.filter(n => alive(n) && isFam(n) && n.contact !== 'near');
  // 기다리는 부모가 있어야 말미가 의미 있다. 큰 산문은 세 해, 작은 산문은 두 해에 한 번꼴
  if (!fam.some(n => has(n, ['아버지', '어머니'])) || P.age < 10) return false;
  const gap = me.key === 'great' ? 3 : 2;
  if (P.year - (P.flags.leaveY ?? P.member.since ?? P.year) < gap || P.R() >= 0.3) return false;
  const f = me.f, pa = fam.find(n => has(n, ['어머니', '아버지'])) || fam[0];
  // 장면은 data/act_kin.js의 kin_leave
  const sj = P.bonds.find(b => b.alive !== false && (b.rels || []).some(r => /^사(제|매)$/.test(r)) && (b.bond || 0) >= 10);
  const cost = Math.min(5, Math.round((P.wealth || 0) * 0.1 * 10) / 10), news = fam.filter(n => (n.away || []).length).map(n => awayText(n) + '.').join(' ');
  const y = P.year, came = yield* LIFE.BE.act(P, 'kin_leave', '명절 말미', pa, { years: sinceSeen(P, pa), cost, news, cast: sj ? { sj } : {}, label: Object.assign({ k: kin(P, pa), sect: f.n }, sj && { sj: sj.name }), go: {
    home: function* () { for (const n of fam) bump(n, 6); tell(P, fam); if (LIFE.ORG) LIFE.ORG.st(P, -1); },
    stay: function* () { for (const n of fam) bump(n, -2); if (LIFE.ORG) LIFE.ORG.st(P, 2, '말미에도 산을 지킨 일이 어른들 눈에 들었다.'); },
    gift: function* () { P.wealth -= cost; for (const n of fam) bump(n, 3); if (LIFE.ORG) LIFE.ORG.st(P, 1); },
    with: function* () { for (const n of fam) bump(n, 6); bump(sj, 8); tell(P, fam); if (LIFE.ORG) LIFE.ORG.st(P, -1); },
  } });
  if (!came) return false; // 그해에 자리가 없어 열리지 못했으면 말미를 쓴 것으로 치지 않는다. 다음 해에 다시 온다
  P.flags.leaveY = y; return true;
}
function* oldFriend(P) {
  const l = P.bonds.filter(n => alive(n) && has(n, '벗') && metAge(P, n) < 15 && n.contact === 'lost' && !n.reunited && sinceSeen(P, n) >= 6 && P.age >= 18);
  const n = l.find(n => n.home === P.place) || (P.R() < 0.02 ? pk(P, l) : null);
  if (!n) return false;
  n.reunited = P.year; const yrs = sinceSeen(P, n);
  const look = (n.away || []).length ? awayText(n) + '.' : pk(P, [n.wed ? '등에 아이를 업고 있었다.' : '키가 훌쩍 자라 있었다.', '얼굴에 고생한 티가 났다.', '목소리만은 그대로였다.']);
  yield* LIFE.BE.act(P, 'old_friend', '옛 동무를 다시 만나다', n, { label: { yrs: LIFE.yearsWord(yrs), look, at: I().placeName(P.place) }, go: {
    drink: function* () { bump(n, 5); tell(P, [n]); n.contact = 'letter'; },
    pass: function* () { bump(n, 1); n.away = []; n.seenY = P.year; },
  } });
  return true;
}

// ---------- 4. 함께 나서는 동문 ----------
function peers(P, f) {
  return P.bonds.filter(n => alive(n) && n.fid === f.id && has(n, SIB.concat(['사촌'])) && (n.age || 0) >= 14 && (n.age || 0) <= 45);
}
C.sendOff = function (P, kind) {
  const f = fac(P); if (!f || P.comp) return null;
  const g = P.flags.group; let l = peers(P, f);
  if (!l.length && kind !== 'errand' && ['sect', 'clan'].includes(f.lad)) { newPeer(P, f); l = peers(P, f); }
  const inG = g ? l.filter(n => g.ids.includes(n.id)) : [];
  const pool = kind === 'errand' ? l.filter(n => has(n, ['사형', '사저'])) : (inG.length ? inG : l);
  const sc = n => LIFE.RP && LIFE.RP.compScore ? LIFE.RP.compScore(P, n) : (n.bond || 0); // 인연끼리의 사이도 본다(engine/relationships/rapport.js 8장)
  const c = pool.sort((a, b) => sc(b) - sc(a))[0];
  if (!c) return null;
  P.comp = c.id; P.flags.circleComp = { id: c.id, until: P.flags.roamUntil };
  const rel = c.rels.find(r => SIB.includes(r));
  if (kind !== 'errand') say(P, pk(P, [
    `${f.n}에서 ${rel} ${J(c.name, '을를')} 함께 내려보냈다. "혼자 보내면 사고를 친다고들 하더라." ${J(c.name, '이가')} 웃었다.`,
    `산문을 나서는데 ${rel} ${J(c.name, '이가')} 짐을 메고 따라나섰다. 어른들이 둘을 함께 보내기로 했다고 했다.`,
  ]), 'bond');
  return c;
};
function compBack(P) {
  const cc = P.flags.circleComp; if (!cc || P.flags.roamUntil > P.year) return;
  P.flags.circleComp = null;
  const c = P.bonds.find(b => b.id === cc.id);
  if (c && P.comp === c.id) { P.comp = null; if (alive(c)) { bump(c, 5); say(P, `${J(c.name, '과와')} 함께 산으로 돌아왔다. 길에서 쌓인 정은 그대로 남았다.`, 'bond'); } }
}

// ---------- 5. 대제자 ----------
const DAE_OK = P => { const m = P.member, f = fac(P); return !!(f && f.lad === 'sect' && m.kind === '정식' && m.disc !== '속가제자' && I().settledIn(P)); };
function rivalFor(P, f) {
  const l = peers(P, f).filter(n => Math.abs((n.age || 0) - P.age) <= 8 && (n.realm || 0) <= P.realm + 1).sort((a, b) => (b.realm || 0) - (a.realm || 0));
  if (l[0]) return l[0];
  return newPeer(P, f);
}
// 산문에 든 지 얼마 안 되어 이름을 아는 동문이 아직 없을 때: 같은 대의 사형·사저 하나를 이름 있는 사람으로 세운다
// (2026-12-15: 늦게 입문한 사람은 강호행에 함께 갈 동문도, 묶어 부를 동문도 없어서 동행·별호가 통째로 빠졌다)
function newPeer(P, f) {
  const i = I(), sex = P.R() < 0.3 ? 'f' : 'm';
  const n = i.makeNpc(P, sex === 'f' ? '사저' : '사형', [0, 1], { martial: true, keep: true, sex });
  n.sex = sex; n.age = P.age + 1 + Math.floor(P.R() * 4); n.realm = Math.max(1, P.realm + (P.R() < 0.5 ? 0 : 1)); n.g = i.COMMON_GRADE[n.realm];
  n.org = f.n; n.fid = f.id; n.home = f.at || P.place; n.martial = true; n.bond = 15;
  i.meet(P, n, sex === 'f' ? '사저' : '사형');
  return n;
}
function* daeje(P) {
  const m = P.member, f = fac(P);
  if (P.flags.daeje || !DAE_OK(P) || P.age < 18 || P.age > 35 || (m.rank || 0) < 2 || m.disc === '대제자' || P.realm < 3 || P.R() >= 0.2) return false; // 다음 장문인이 될 사람이라 일류부터 물망에 오른다(2026-12-25)
  const rv = rivalFor(P, f), rel = rv.rels.find(r => SIB.includes(r)) || '사형';
  const st = (v, t) => { if (LIFE.ORG) LIFE.ORG.st(P, v, t); }, w = LIFE.SCOUT.weigh(P, rv), h = LIFE.SCOUT.head(P, f);
  if (!h) return false;
  const win = () => {
    bump(rv, -2); m.disc = '대제자'; P.flags.daeje = { me: true, y: P.year }; st(10);
    (P.events = P.events || []).push(`${P.age}세에 ${f.n}의 대제자가 되었다`);
  };
  const lose = d => { bump(rv, d); rv.title = `${f.n} 대제자`; P.flags.daeje = { id: rv.id, y: P.year }; };
  // 비무로 가리지 않는다. 어른들이 저울(engine/events/scout.js weigh)로 고르고 장문인이 임명식에서 세운다. 장면은 data/act_circle.js의 dae_win·dae_lose
  P._keep = 1; try {
  yield* LIFE.BE.act(P, w.win ? 'dae_win' : 'dae_lose', '대제자 임명식', rv, { cast: { h }, label: { rel, h: h.name, head: f.rel === '불' ? '방장' : '장문인', why: LIFE.SCOUT.WHY[w.top], lack: LIFE.SCOUT.LACK[w.low] }, go: {
    take: function* () { win(); },
    yield: function* () { st(5, '자리를 양보한 일이 사문에 알려졌다.'); lose(20); },
    bow: function* () { lose(10); st(2); },
    ask: function* () { lose(2); st(3); },
    leave: function* () { lose(-8); st(-4, '임명식에서 먼저 나간 일이 어른들 귀에 들어갔다.'); },
  } }); } finally { delete P._keep; }
  return true;
}
function junior(P, f) {
  const l = peers(P, f).filter(n => has(n, ['사제', '사매']));
  if (l.length) return pk(P, l);
  const i = I(), sex = P.R() < 0.35 ? 'f' : 'm', n = i.makeNpc(P, sex === 'f' ? '사매' : '사제', [-2, -1], { martial: true, keep: true, sex });
  n.sex = sex; n.age = Math.max(14, P.age - 3 - Math.floor(P.R() * 6)); n.realm = Math.max(0, P.realm - 2); n.g = i.COMMON_GRADE[n.realm];
  n.org = f.n; n.fid = f.id; n.home = f.at || P.place; n.martial = true; n.bond = 20; i.meet(P, n, sex === 'f' ? '사매' : '사제');
  return n;
}
function* daejeAfter(P) {
  const d = P.flags.daeje; if (!d || !DAE_OK(P) || P.year - (d.lastY || d.y) < 2 || P.R() >= 0.3) return false;
  if ((P.member.rank || 0) >= 4 || P.age >= 40) return false; /* 당주·교두가 된 뒤에도 대제자 사저가 「사제들 좀 다잡아 다오」를 다섯 해 되풀이했다(2026-12-16 정독). 대제자 다툼은 젊은 배분의 일이다 */
  const f = fac(P); d.lastY = P.year;
  if (d.me && P.member.disc === '대제자') {
    const j = junior(P, f), rj = j.rels.find(r => SIB.includes(r));
    const st = (v, t) => { if (LIFE.ORG) LIFE.ORG.st(P, v, t); };
    if (P.R() < 0.5) {
      const leak = P.R() < 0.3;
      yield* LIFE.BE.act(P, 'dae_fault', '사제의 잘못', j, { leak, label: { rel: rj }, go: {
        hide: function* () { bump(j, 12); if (leak) st(-6, '감싸 준 일이 어른들 귀에 들어갔다.'); },
        tell: function* () { bump(j, -10); st(3); },
        own: function* () { bump(j, -3); st(1); },
      } });
    } else {
      yield* LIFE.BE.act(P, 'dae_teach', '사제들을 가르치다', j, { label: { rel: rj }, go: {
        teach: function* () { bump(j, 8); st(2); },
        pass: function* () { bump(j, -3); st(-1); },
      } });
    }
    return true;
  }
  const rv = P.bonds.find(b => b.id === d.id);
  if (!alive(rv) || rv.fid !== f.id) return false;
  const rel = rv.rels.find(r => SIB.includes(r)) || '사형';
  yield* LIFE.BE.act(P, 'dae_ask', '대제자의 부탁', rv, { nth: rv.daeNo || 0, label: { rel }, go: {
    yes: function* () { bump(rv, 8); if (LIFE.ORG) LIFE.ORG.st(P, 2); },
    no: function* () { bump(rv, -6); rv.daeNo = (rv.daeNo || 0) + 1; },
  } });
  return true;
}

// ---------- 6. 별호 묶음 ----------
const HEADS = { 2: '둘', 3: '셋', 4: '넷', 5: '다섯', 6: '여섯', 7: '일곱' };
const NUM = { 2: '쌍', 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠' };
function shortName(f) {
  const s = (f.n || '').replace(/\s/g, '');
  const m = s.match(/^(.{2,}?)(세가|신교|문파|파|문|궁|곡|방|사|교|채|장|보|련|회|각|원)$/);
  let b = m ? m[1] : s;
  b = b.replace(/(문하|제자|일문)$/, '');
  if (b.length >= 3 && /[검도권창]$/.test(b)) b = b.slice(0, -1); // 태백검 + 쌍검 → 태백쌍검(검이 겹치던 일)
  b = b.length > 3 ? b.slice(0, 2) : b; // 긴 이름은 앞 두 글자로 부른다
  // 역할어(검객·무사·낭인…)는 묶음 이름의 머리가 될 수 없다(「검객삼검」, 2026-12-06). 빈 값이면 묶음을 만들지 않는다
  return ROLE_WORD.test(b) ? '' : b;
}
const ROLE_WORD = /^(검객|도객|무사|낭인|협객|자객|제자|문하|무인|고수|검수|도수|살수|표사)$/;
C.roleWord = w => ROLE_WORD.test(w);
function wordOf(P, f, allF) {
  if (f.t === '마') return '마';
  if (f.t === '사') return '귀';
  if (allF) return '봉';
  if (f.t === '정' && (!LIFE.ORG || LIFE.ORG.weaponOf(f) === '검')) return '검';
  return f.id && f.id.length % 2 ? '걸' : '협';
}
const groupName = (g, N) => N >= 2 && NUM[N] ? `${g.base}${NUM[N]}${g.word}` : '';
function* groupYear(P) {
  const m = P.member, f = fac(P);
  if (!f || !['sect', 'clan'].includes(f.lad) || m.kind === '고용' || P.flags.group || P.age < 16 || P.age > 30 || P.realm < 2) return false;
  const fs = LIFE.fameName ? LIFE.fameName(P).fs : 0;
  const shown = P.ach && (P.ach.has('용봉지회 입상') || P.ach.has('용봉지회 우승'));
  if (!((shown || fs >= 1) && P.R() < 0.25) && !(P.realm >= 3 && P.R() < 0.06)) return false;
  let l = peers(P, f).filter(n => (n.age || 0) <= 35).sort((a, b) => (b.realm || 0) - (a.realm || 0));
  if (!shortName(f)) return false;
  if (!l.length) { newPeer(P, f); l = peers(P, f).filter(n => (n.age || 0) <= 35); }
  if (!l.length) return false; // 줄임 이름이 역할어인 세력은 묶음 이름을 만들지 않는다
  const i = I(), clan = f.lad === 'clan';
  while (l.length < 2) { // 셋이 안 되면 이름난 동문을 더한다
    const sex = P.R() < 0.35 ? 'f' : 'm', role = clan ? '사촌' : sex === 'f' ? '사매' : '사제';
    const n = i.makeNpc(P, role, [-1, 0], { martial: true, keep: true, sex });
    n.sex = sex; n.age = Math.max(16, P.age - 2 + Math.floor(P.R() * 5)); n.realm = Math.max(1, P.realm - (P.R() < 0.5 ? 0 : 1)); n.g = i.COMMON_GRADE[n.realm];
    n.org = f.n; n.fid = f.id; n.home = f.at || P.place; n.martial = true; n.bond = 20; i.meet(P, n, clan ? '사촌' : role);
    l.push(n);
  }
  const avail = l.length + 1, N = [7, 5, 4, 3].find(k => k <= avail) || 3;
  const mem = l.slice(0, N - 1);
  const allF = P.sex === 'f' && mem.every(n => n.sex === 'f');
  const g = { base: shortName(f), word: wordOf(P, f, allF), ids: mem.map(n => n.id), N, y: P.year, fid: f.id };
  g.n = groupName(g, N);
  P.flags.group = g;
  for (const n of mem) { n.group = g.n; bump(n, 10); }
  i.addFame(P, 8);
  const names = mem.map(n => n.name).join(', ');
  say(P, `언제부터인가 강호 사람들이 ${f.n}의 젊은 제자 ${HEADS[N]}을 묶어 「${g.n}」이라 불렀다. 나와 ${names}. ${pk(P, ['객잔에서 처음 그 이름을 들었을 때는 귀가 뜨거웠다.', '사문 어른들은 이름값을 하라며 수련을 더 시켰다.', '이름이 나자 시비를 걸어 오는 자도 늘었다.'])}`, 'big');
  (P.events = P.events || []).push(`${P.age}세에 「${g.n}」의 하나로 불렸다`);
  if (LIFE.EP) LIFE.EP.add(P, { n: g.n, from: '소문', fame: 12, group: true, why: `${f.n}의 젊은 제자 ${HEADS[N]}을 묶은 이름` }, { quiet: true, replace: false }); // 여러 별호의 하나(engine/world/epithet.js)
  return true;
}
function* groupAfter(P) {
  const g = P.flags.group; if (!g || !g.n) return false;
  // 하나가 떠나면 이름이 줄어든다
  const dead = P.bonds.filter(n => g.ids.includes(n.id) && n.alive === false && !n.groupGone);
  if (dead.length) {
    for (const n of dead) n.groupGone = true;
    const old = g.n; g.N -= dead.length; g.n = groupName(g, g.N);
    const nm = dead.map(n => n.name).join(', ');
    if (LIFE.EP) { if (g.n) LIFE.EP.rename(P, old, g.n); else LIFE.EP.drop(P, old); }
    if (g.n) { for (const n of P.bonds) if (g.ids.includes(n.id) && n.alive !== false) n.group = g.n; say(P, `${J(nm, '이가')} 떠난 뒤로 사람들은 「${old}」 대신 「${g.n}」이라 불렀다. 빈자리는 이름에서도 지워졌다.`, 'ng'); }
    else { say(P, `${J(nm, '이가')} 떠나자 「${old}」이라는 이름도 더는 불리지 않았다.`, 'ng'); P.flags.group = { n: '', gone: old, ids: g.ids }; }
    return true;
  }
  // 한 번은 다른 문파의 이름난 젊은이들과 마주친다
  if (g.met || P.year - g.y < 2 || P.R() >= 0.15) return false;
  const i = I(), f = fac(P); if (!f) return false;
  const of = pk(P, i.nearFactions(P, o => ['sect', 'clan'].includes(o.lad) && o.id !== f.id && (o.prestige || 0) >= 1, 400));
  if (!of || !shortName(of)) return false;
  g.met = P.year;
  const og = { base: shortName(of), word: wordOf(P, of, false) }, on = groupName(og, pk(P, [3, 4, 5, 7]));
  const sex = P.R() < 0.3 ? 'f' : 'm', ld = i.makeNpc(P, `${on}의 맏이`, [0, 1], { martial: true, keep: true, sex });
  ld.sex = sex; ld.age = P.age + Math.floor(P.R() * 4) - 1; ld.realm = Math.max(1, P.realm + (P.R() < 0.5 ? 0 : P.R() < 0.5 ? 1 : -1)); ld.g = i.COMMON_GRADE[ld.realm]; ld.org = of.n; ld.fid = of.id; ld.group = on; ld.martial = true;
  yield* LIFE.BE.act(P, 'group_meet', '다른 문파의 후기지수들', ld, { label: { org: of.n, on, my: g.n }, go: {
    bout: function* () { i.meet(P, ld, '맞수'); const r = yield* i.fight(P, ld, { spar: true, noAfter: true, title: '후기지수 비무' }); return !!(r && r.win); },
    drink: function* () { ld.bond = 25; i.meet(P, ld, '벗'); },
  } });
  return true;
}

// ---------- 해마다 ----------
C.year = function* (P) {
  compBack(P);
  contactYear(P);
  awayYear(P);
  if (yield* homecoming(P)) return; if (!P.alive) return;
  if (yield* festival(P)) return; if (!P.alive) return;
  if (LIFE.SCOUT) for (const n of P.bonds) LIFE.SCOUT.floor(P, n); // 자리에 오른 사람, 옛 저장의 사람
  if (yield* daeje(P)) return; if (!P.alive) return;
  if (LIFE.SCOUT && (yield* LIFE.SCOUT.year(P))) return; if (!P.alive) return;
  if (yield* groupYear(P)) return; if (!P.alive) return;
  if (yield* groupAfter(P)) return; if (!P.alive) return;
  if (yield* daejeAfter(P)) return; if (!P.alive) return;
  yield* oldFriend(P);
};
const CW = { near: '곁에 있다', visit: '오간다', letter: '서신만 오간다', lost: '소식이 끊겼다' };
C.contactText = function (P, n) {
  if (!n || !n.contact || n.alive === false) return '';
  const y = sinceSeen(P, n);
  return CW[n.contact] + (n.contact !== 'near' && y >= 1 ? ` · ${LIFE.yearsWord(y)}째 못 봄` : '');
};
C.status = function (P) {
  const out = [], g = P.flags.group, d = P.flags.daeje, f = fac(P);
  if (g && g.n) { const names = P.bonds.filter(n => g.ids.includes(n.id) && n.alive !== false).map(n => n.name); out.push(`「${g.n}」: 나, ${names.join(', ')}`); }
  else if (g && g.gone) out.push(`「${g.gone}」: 이제는 불리지 않는 이름`);
  if (d && f) { if (d.me && P.member && P.member.disc === '대제자') out.push(`${f.n}의 대제자: 나`); else if (d.id != null) { const rv = P.bonds.find(b => b.id === d.id); if (rv) out.push(`${f.n}의 대제자: ${rv.name}`); } }
  { const h = P.flags.heir, w = LIFE.HEIR && f && LIFE.HEIR.word(f); if (h && w && h.fid === f.id && f.lad !== 'sect') { const rv = h.id != null && P.bonds.find(b => b.id === h.id); if (h.me || rv) out.push(`${f.n}의 ${w}: ${h.me ? '나' : rv.name}`); } }
  return out;
};
C._t = { myPlace, stateOf, famState, shortName, wordOf, groupName, homecoming, festival, oldFriend, daeje, daejeAfter, groupYear, groupAfter, compBack };
})();
