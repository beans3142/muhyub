// 28단계 주변 인물의 흐름(docs/p28-circle.md). LIFE.CIRCLE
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
const bump = (n, d) => { if (n) n.bond = Math.max(-100, Math.min(100, (n.bond || 0) + d)); };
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
function* ask(P, title, text, n, opts) {
  const l = opts.filter(o => !o.need || o.need(P, n)); if (!l.length) return;
  const ch = P.auto ? Math.floor(P.R() * l.length) : yield { ask: title, text, month: P.month, who: n, options: l.map(o => [o.t, o.h || '']) };
  say(P, text); say(P, `▸ ${l[ch].t}`, 'pick');
  if (n) (n.log = n.log || []).push(`${P.age}세 · ${title}`);
  yield* l[ch].go(P, n);
}

// ---------- 1. 연락 상태 ----------
// 내 처지: 산문에 매였는가(어떤 꼴의 사문인가), 떠도는가, 그 밖인가
function myPlace(P) {
  if (P.flags.roamUntil > P.year) return { k: 'roam' };
  if (I().settledIn(P)) { const f = fac(P), key = LIFE.ORG ? LIFE.ORG.formKey(f) : 'mid'; return { k: 'sect', f, key, monk: f.rel === '불' }; }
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
  // 세가에 피로 든 사람(직계)의 식구는 세가 안 사람이다. 같은 담장 안에 산다(p28 2장, 2026-12-07)
  if (me.k === 'sect' && m && me.f.lad === 'clan' && m.kind === '직계' && isFam(n)) { if (n.fid == null) { n.fid = me.f.id; n.org = n.org || me.f.n; } if (!n.missing) return 'near'; }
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
function awayYear(P) {
  const me = myPlace(P), i = I();
  for (const n of P.bonds) {
    if (!alive(n) || !n.contact || n.contact === 'near' || n.contact === 'visit') continue;
    const a = n.age || 0; let t = null;
    if (has(n, '형제자매') && isFam(n)) {
      if (!n.wed && a >= 18 && a <= 28 && P.R() < 0.15) { n.wed = P.year; t = `${who(P, n)}${J(n.name, '이가').slice(-1)} 혼인했다. ${pk(P, ['이웃 마을 사람과 맺어졌다고 한다', '중매로 만난 사람이라고 했다', '어릴 적부터 알던 사람이라고 했다'])}`; }
      else if (a >= 20 && P.R() < 0.05) { const to = i.nearPlace(P, 160); if (to && to !== n.home) { n.home = to; t = `${who(P, n)}${J(n.name, '이가').slice(-1)} ${J(i.placeName(to), '으로')} 살림을 옮겼다`; } }
    } else if (has(n, ['아버지', '어머니']) && isFam(n)) {
      if (!n.aged && a >= 60 && P.R() < 0.3) { n.aged = P.year; t = `${kin(P, n)}의 ${pk(P, ['허리가 굽고 머리가 하얗게 셌다', '눈이 어두워져 서신을 남이 대신 읽어 준다', '걸음이 느려져 장에도 잘 못 나간다'])}`; }
    } else if (has(n, FRIEND)) {
      if (!n.wed && a >= 18 && a <= 35 && P.R() < 0.10) { n.wed = P.year; t = `${J(n.name, '이가')} 장가를 들었다`.replace('장가를 들었다', n.sex === 'f' ? '시집을 갔다' : '장가를 들었다'); }
      else if (P.R() < 0.08) { const to = i.nearPlace(P, 200); if (to && to !== n.home) { n.home = to; t = `${J(n.name, '이가')} ${J(i.placeName(to), '으로')} 떠났다`; } }
    }
    if (!t) continue;
    if (n.contact === 'letter' && P.R() < letterRate(me)) say(P, `서신이 왔다. ${t}.`, 'muted');
    else (n.away = n.away || []).push(`${P.age}세 무렵 ${t}`);
  }
}

// ---------- 3. 다시 만남 ----------
const awayText = n => (n.away || []).map(x => x.replace(/^\d+세 무렵 /, '')).join('. ');
function tell(P, l) { for (const n of l) { n.away = []; n.seenY = P.year; n.contact = 'visit'; } }
// 다른 고을에 사는 몸이 고향에 다녀오는 길(2026-12-07): 네 해 넘게 못 본 부모가 있고, 사문·감옥에 매이지 않았으면 해마다 30%로 묻는다
function* tripHome(P) {
  const me = myPlace(P); if (me.k === 'sect' || P.age < 16 || P.jail || P.captivity || P.flags.homeY === P.year) return false;
  const fam = P.bonds.filter(n => alive(n) && isFam(n) && n.home != null && n.home !== P.place && n.contact !== 'lost');
  const pa = fam.find(n => has(n, ['어머니'])) || fam.find(n => has(n, ['아버지']));
  if (!pa || sinceSeen(P, pa) < 4 || P.R() >= 0.15) return false;
  const home = fam.filter(n => n.home === pa.home), yrs = sinceSeen(P, pa);
  C.nTrip = (C.nTrip || 0) + 1; (P.circ = P.circ || {}).trip = (P.circ.trip || 0) + 1;
  const text = `${kin(P, pa)}${J(kin(P, pa), '을를').slice(-1)} 못 본 지 ${yrs}년째다. ${I().placeName(pa.home)}까지는 ${pk(P, ['보름 길', '열흘 길', '스무날 길'])}이다. ${pa.aged ? '서신마다 글씨가 조금씩 흐려진다.' : '올해는 다녀올까.'}`;
  let went = false;
  yield* ask(P, '고향 길', text, pa, [
    { t: '짐을 꾸려 고향에 다녀온다', h: '한 철을 쓴다', go: function* (P) { went = true; P.wealth = Math.max(0, P.wealth - 0.5); } },
    { t: '서신과 노잣돈만 보낸다', go: function* (P) { for (const n of home) bump(n, 2); say(P, '서신과 돈을 인편에 보냈다. 답장은 짧았다. "몸 성히만 있어라."', 'muted'); } },
  ]);
  if (went) {
    if (P.R() < 0.5 && !pa.knowDeep) { pa.knowDeep = P.year; say(P, `밤늦게 ${kin(P, pa)}${J(kin(P, pa), '이가').slice(-1)} 처음으로 젊은 날 이야기를 꺼냈다. ${pk(P, ['집을 나가려다 주저앉은 해', '먼저 보낸 아이', '한때 마음에 두었던 사람', '빚을 지고 도망치던 밤'])}의 일이었다. 다 큰 자식이라 할 수 있는 말이라고 했다.`, 'bond'); }
    return yield* homecoming(P, home);
  }
  return true;
}
function* homecoming(P, trip) {
  const fam = trip || P.bonds.filter(n => alive(n) && isFam(n) && n.home === P.place);
  if (!fam.length) return false;
  const yrs = Math.max(...fam.map(n => sinceSeen(P, n)));
  if ((!trip && yrs < 3) || (!trip && P.flags.homeY === P.year)) return false;
  const news = fam.filter(n => (n.away || []).length);
  P.flags.homeY = P.year;
  const pa = fam.find(n => has(n, ['어머니'])) || fam.find(n => has(n, ['아버지'])) || fam[0];
  if (!trip) (P.circ = P.circ || {}).home = (P.circ.home || 0) + 1;
  const text = [`${I().placeName(trip ? fam[0].home : P.place)}에 돌아온 것은 ${yrs}년 만이었다.`,
    pa ? `문을 연 ${kin(P, pa)}${J(kin(P, pa), '이가').slice(-1)} 한참 내 얼굴을 보았다.` : '',
    news.length ? news.map(n => awayText(n)).join('. ') + '.' : '집은 그대로였는데, 식구들 얼굴이 조금씩 낯설었다.'].filter(Boolean).join(' ');
  yield* ask(P, '귀향', text, pa, [
    { t: '며칠 머물며 밀린 이야기를 듣는다', h: '식구들의 정이 깊어진다', go: function* (P) { for (const n of fam) bump(n, 8); tell(P, fam); say(P, pk(P, ['밤마다 밥상 앞에서 이야기가 끝나지 않았다.', '떠나는 날 아침, 보따리에 떡이 한가득 들어 있었다.']), 'ok'); } },
    { t: '하룻밤만 묵고 길을 떠난다', go: function* (P) { for (const n of fam) bump(n, 3); tell(P, fam); say(P, '새벽에 나섰다. 대문 밖까지 나온 그림자가 오래 서 있었다.', 'muted'); } },
    { t: '문 앞에서 돌아선다', need: () => fam.some(n => (n.bond || 0) < 0), h: '아직 마주할 낯이 없다', go: function* (P) { for (const n of fam) bump(n, -5); say(P, '대문 앞까지 갔다가 돌아섰다. 안에서 웃음소리가 들렸다.', 'ng'); } },
  ]);
  return true;
}
function* festival(P) {
  const me = myPlace(P); if (me.k !== 'sect' || me.monk || !['great', 'mid'].includes(me.key)) return false;
  const fam = P.bonds.filter(n => alive(n) && isFam(n) && n.contact !== 'near');
  // 기다리는 부모가 있어야 말미가 의미 있다. 큰 산문은 세 해, 작은 산문은 두 해에 한 번꼴
  if (!fam.some(n => has(n, ['아버지', '어머니'])) || P.age < 10) return false;
  const gap = me.key === 'great' ? 3 : 2;
  if (P.year - (P.flags.leaveY ?? P.member.since ?? P.year) < gap || P.R() >= 0.3) return false;
  P.flags.leaveY = P.year;
  const f = me.f, pa = fam.find(n => has(n, ['어머니', '아버지'])) || fam[0];
  const text = `설을 앞두고 ${f.n}에서 제자들에게 말미를 주었다. 집에 다녀올 사람은 다녀오라고 했다. ${sinceSeen(P, pa) >= 2 ? `${kin(P, pa)}${J(kin(P, pa), '을를').slice(-1)} 못 본 지 ${sinceSeen(P, pa)}년째다.` : ''}`.trim();
  yield* ask(P, '명절 말미', text, pa, [
    { t: '집에 다녀온다', h: '식구들의 정 +6, 사문 평판 −1', go: function* (P) {
      const news = fam.filter(n => (n.away || []).length);
      say(P, [`보름 길을 걸어 집에 닿았다.`, news.length ? news.map(n => awayText(n)).join('. ') + '.' : '집은 그대로였다.', '돌아가는 날 산문까지 따라오겠다는 걸 겨우 말렸다.'].join(' '), 'ok');
      for (const n of fam) bump(n, 6); tell(P, fam); if (LIFE.ORG) LIFE.ORG.st(P, -1);
    } },
    { t: '산에 남아 수련한다', h: '사문 평판 +2, 식구들의 정 −2', go: function* (P) {
      say(P, '텅 빈 연무장에서 혼자 수련했다. 밤에는 집에 보낼 서신을 썼다가 지웠다.', 'muted');
      for (const n of fam) bump(n, -2); if (LIFE.ORG) LIFE.ORG.st(P, 2, '말미에도 산을 지킨 일이 어른들 눈에 들었다.');
    } },
  ]);
  return true;
}
function* oldFriend(P) {
  const l = P.bonds.filter(n => alive(n) && has(n, '벗') && metAge(P, n) < 15 && n.contact === 'lost' && !n.reunited && sinceSeen(P, n) >= 6 && P.age >= 18);
  const n = l.find(n => n.home === P.place) || (P.R() < 0.02 ? pk(P, l) : null);
  if (!n) return false;
  n.reunited = P.year; const yrs = sinceSeen(P, n);
  const look = (n.away || []).length ? awayText(n) + '.' : pk(P, [n.wed ? '등에 아이를 업고 있었다.' : '키가 훌쩍 자라 있었다.', '얼굴에 고생한 티가 났다.', '목소리만은 그대로였다.']);
  const text = `${I().placeName(P.place)} 저잣거리에서 누가 내 이름을 불렀다. ${n.name}. ${yrs}년 만이었다. ${look}`;
  yield* ask(P, '옛 동무를 다시 만나다', text, n, [
    { t: '술 한잔 하며 회포를 푼다', h: '다시 소식이 닿는다', go: function* (P, n) { bump(n, 5); tell(P, [n]); n.contact = 'letter'; say(P, `밤이 깊도록 어릴 적 이야기를 했다. 헤어질 때 ${J(n.name, '이가')} 서신 보낼 곳을 적어 주었다.`, 'ok'); } },
    { t: '인사만 나누고 헤어진다', go: function* (P, n) { bump(n, 1); n.away = []; n.seenY = P.year; say(P, '반가웠지만 할 말이 많지 않았다. 각자 갈 길이 있었다.', 'muted'); } },
  ]);
  return true;
}

// ---------- 길에서 세 번 만난 사람이 동행이 된다(p28, 2026-12-07) ----------
// 떠도는 몸(사문에 매이지 않음)이 아는 사람(관계말이 「아는 사람」뿐인 사람)과 세 번 넘게 함께 일을 겪었으면 「이쯤 되면 인연」이라며 함께 다니자고 묻는다
const LOOSE = ['아는 사람', '제안자', '길손', '단골', '벗', '은혜 입은 이', '은인'];
const MATE_KEEP = ['벗', '은혜 입은 이', '은인'];
function* roadmate(P) {
  if (myPlace(P).k === 'sect' || P.comp || P.age < 16 || P.jail || P.captivity) return false;
  const l = P.bonds.filter(n => alive(n) && (n.rels || []).length && (n.rels || []).every(r => LOOSE.includes(r)) && !n.rtMate && (n.age || 0) >= 16 && (n.age || 0) <= 55 && (n.bond || 0) >= 8 && ((n.log || []).length >= 3 || (n.mem || []).length >= 3) && sinceSeen(P, n) <= 2 && !(n.home && n.home === P.place && n.fid != null));
  if (!l.length || P.R() >= 0.45) return false;
  const n = l.sort((a, b) => (b.log || []).length - (a.log || []).length)[0]; n.rtMate = P.year;
  (P.circ = P.circ || {}).mate = (P.circ.mate || 0) + 1;
  const times = Math.max(3, (n.log || []).length);
  const text = `${pk(P, ['갈림길 주막에서', '나루터 배 위에서', '산마루 쉼터에서'])} ${J(n.name, '과와')} 또 마주쳤다. 이번이 ${['', '', '', '세', '네', '다섯', '여섯'][Math.min(6, times)] || '여러'} 번째다. ${J(n.name, '이가')} 먼저 웃었다. "이쯤 되면 인연이오. 가는 길이 같으면 같이 갑시다."`;
  yield* ask(P, '길에서 세 번', text, n, [
    { t: '함께 다닌다', h: '동행이 된다', go: function* (P, n) { I().meet(P, n, '동료'); n.rels = n.rels.filter(r => !LOOSE.includes(r) || MATE_KEEP.includes(r)); P.comp = n.id; bump(n, 12); say(P, `그날부터 둘이 길을 나눴다. ${J(n.name, '은는')} ${pk(P, ['길을 잘 알았다.', '밥을 잘 지었다.', '말이 많아 길이 짧았다.', '밤이면 먼저 불침번을 섰다.'])}`, 'ok'); } },
    { t: '인사만 나누고 각자 간다', go: function* (P, n) { bump(n, 3); say(P, '웃으며 헤어졌다. 또 만날 것 같았다.', 'muted'); } },
  ]);
  return true;
}

// ---------- 4. 함께 나서는 동문 ----------
function peers(P, f) {
  return P.bonds.filter(n => alive(n) && n.fid === f.id && has(n, SIB.concat(['사촌'])) && (n.age || 0) >= 14 && (n.age || 0) <= 45);
}
C.sendOff = function (P, kind) {
  const f = fac(P); if (!f || P.comp) return null;
  const g = P.flags.group, l = peers(P, f);
  const inG = g ? l.filter(n => g.ids.includes(n.id)) : [];
  const pool = kind === 'errand' ? l.filter(n => has(n, ['사형', '사저'])) : (inG.length ? inG : l);
  const c = pool.sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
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
  const i = I(), sex = P.R() < 0.3 ? 'f' : 'm';
  const n = i.makeNpc(P, sex === 'f' ? '사저' : '사형', [0, 1], { martial: true, keep: true, sex });
  n.sex = sex; n.age = P.age + 1 + Math.floor(P.R() * 4); n.realm = Math.max(1, P.realm + (P.R() < 0.5 ? 0 : 1)); n.g = i.COMMON_GRADE[n.realm];
  n.org = f.n; n.fid = f.id; n.home = f.at || P.place; n.martial = true; n.bond = 15;
  i.meet(P, n, sex === 'f' ? '사저' : '사형');
  return n;
}
function* daeje(P) {
  const m = P.member, f = fac(P);
  if (P.flags.daeje || !DAE_OK(P) || P.age < 18 || P.age > 35 || (m.rank || 0) < 2 || m.disc === '대제자' || P.R() >= 0.10) return false;
  const rv = rivalFor(P, f), rel = rv.rels.find(r => SIB.includes(r)) || '사형';
  const i = I(), fs = LIFE.fameName ? LIFE.fameName(P).fs : 0;
  const per = (rv.realm || 0) > P.realm ? '실력은 한 수 위였다.' : (rv.realm || 0) < P.realm ? '실력은 내가 앞섰지만, 아래 사제들이 따르는 쪽은 저쪽이었다.' : '실력도 인망도 엇비슷했다.';
  const text = `${f.n}에서 다음 대를 이끌 대제자를 정한다는 말이 돌았다. 어른들의 눈은 나와 ${rel} ${rv.name}에게 머물렀다. ${per}`;
  const win = (P, how) => {
    m.disc = '대제자'; P.flags.daeje = { me: true, y: P.year };
    if (LIFE.ORG) LIFE.ORG.st(P, 10);
    say(P, `${how} 그날부터 나는 ${f.n}의 대제자로 불렸다. 사제들이 길을 비켜섰다.`, 'big');
    (P.events = P.events || []).push(`${P.age}세에 ${f.n}의 대제자가 되었다`);
  };
  const lose = (P, how) => {
    rv.title = `${f.n} 대제자`; P.flags.daeje = { id: rv.id, y: P.year };
    say(P, `${how} ${f.n}의 대제자는 ${rel} ${J(rv.name, '이가')} 되었다.`, 'muted');
  };
  yield* ask(P, '대제자를 가리다', text, rv, [
    { t: '비무로 가리자고 청한다', h: '이기면 대제자. 지면 승복해야 한다', go: function* (P) {
      const r = yield* i.fight(P, rv, { spar: true, title: '대제자 비무' });
      if (!P.alive) return;
      if (r && r.win) { bump(rv, -3); win(P, `${J(rv.name, '이가')} 손을 거두고 고개를 숙였다.`); }
      else { bump(rv, 3); lose(P, '연무장 바닥에서 일어나 먼저 포권했다.'); }
    } },
    { t: '어른들의 뜻에 맡긴다', h: '사문 평판·경지·이름이 함께 저울에 오른다', go: function* (P) {
      const me = (m.st ?? 30) + P.realm * 10 + fs * 5, him = 25 + P.R() * 35 + (rv.realm || 0) * 10;
      if (me >= him) win(P, '장로 회의가 끝나고 장문인이 나를 불렀다.'); else lose(P, '장로 회의는 오래 걸리지 않았다.');
    } },
    { t: `${rv.name}에게 양보한다`, h: `${rv.name}의 정 +20, 사문 평판 +5`, go: function* (P) {
      bump(rv, 20); if (LIFE.ORG) LIFE.ORG.st(P, 5, '자리를 양보한 일이 사문에 알려졌다.');
      lose(P, `"사${rel === '사저' ? '저' : '형'}이 맡는 게 맞습니다." 어른들 앞에서 그렇게 말했다.`);
    } },
  ]);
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
  const f = fac(P); d.lastY = P.year;
  if (d.me && P.member.disc === '대제자') {
    const j = junior(P, f), rj = j.rels.find(r => SIB.includes(r));
    if (P.R() < 0.5) {
      const what = pk(P, ['밤에 몰래 산을 내려가 술을 마시다 저잣거리에서 시비가 붙었다', '연무장에서 동문을 다치게 했다', '장경각 금서 칸에 들어갔다가 들켰다']);
      yield* ask(P, '사제의 잘못', `${rj} ${J(j.name, '이가')} ${what}. 대사형인 나를 먼저 찾아왔다.`.replace('대사형', P.sex === 'f' ? '대사저' : '대사형'), j, [
        { t: '덮어 준다', h: `${j.name}의 정 +12. 드러나면 평판이 깎인다`, go: function* (P, n) { bump(n, 12); if (P.R() < 0.3) { if (LIFE.ORG) LIFE.ORG.st(P, -6, '감싸 준 일이 어른들 귀에 들어갔다.'); say(P, '결국 들통이 났다. 어른들은 나를 더 나무랐다.', 'ng'); } else say(P, `없던 일로 했다. ${J(n.name, '은는')} 그 뒤로 내 그림자처럼 따랐다.`, 'ok'); } },
        { t: '어른께 아뢴다', h: '사문 평판 +3', go: function* (P, n) { bump(n, -10); if (LIFE.ORG) LIFE.ORG.st(P, 3); say(P, `${J(n.name, '은는')} 석 달 동안 면벽했다. 나와 눈을 마주치지 않았다.`, 'muted'); } },
        { t: '직접 벌을 준다', h: '내 선에서 끝낸다', go: function* (P, n) { bump(n, -3); if (LIFE.ORG) LIFE.ORG.st(P, 1); say(P, `한 달 동안 새벽마다 물을 길어 오게 했다. ${J(n.name, '은는')} 투덜대면서도 빠지지 않았다.`, 'ok'); } },
      ]);
    } else {
      yield* ask(P, '사제들을 가르치다', `아래 사제들의 수련을 대제자가 봐 주는 것이 ${f.n}의 법이었다. ${rj} ${J(j.name, '이가')} 같은 초식에서 몇 달째 막혀 있었다.`, j, [
        { t: '기초부터 다시 짚어 준다', h: '사제들의 정, 사문 평판 +2', go: function* (P, n) { bump(n, 8); if (LIFE.ORG) LIFE.ORG.st(P, 2); say(P, `보름을 붙어 있었다. ${J(n.name, '이가')} 초식을 이어 내던 날, 내 쪽이 더 기뻤다.`, 'ok'); } },
        { t: '내 수련이 먼저다', h: '사문 평판 −1', go: function* (P, n) { bump(n, -3); if (LIFE.ORG) LIFE.ORG.st(P, -1); say(P, '한두 마디 일러 주고 돌아섰다. 등 뒤의 눈길이 따가웠다.', 'muted'); } },
      ]);
    }
    return true;
  }
  const rv = P.bonds.find(b => b.id === d.id);
  if (!alive(rv) || rv.fid !== f.id) return false;
  const rel = rv.rels.find(r => SIB.includes(r)) || '사형';
  yield* ask(P, '대제자의 부탁', `대제자 ${rel} ${J(rv.name, '이가')} 나를 따로 불렀다. "${pk(P, ['산 아래 장원과 땅 문제로 시비가 붙었다. 네가 같이 가 주면 좋겠다.', '아래 사제들이 내 말을 잘 듣지 않는다. 네가 좀 다잡아 다오.', '다음 달 다른 문파 사람들이 온다. 비무 상대를 네가 맡아 다오.'])}"`, rv, [
    { t: '돕는다', h: `${rv.name}의 정 +8, 사문 평판 +2`, go: function* (P, n) { bump(n, 8); if (LIFE.ORG) LIFE.ORG.st(P, 2); say(P, `일이 끝나고 ${J(n.name, '이가')} 말없이 술 한 병을 내밀었다.`, 'ok'); } },
    { t: '거절한다', h: `${rv.name}의 정 −6`, go: function* (P, n) { bump(n, -6); say(P, `"그래, 알았다." ${J(n.name, '은는')} 더 묻지 않았다.`, 'muted'); } },
  ]);
  return true;
}

// ---------- 6. 별호 묶음 ----------
const NUM = { 2: '쌍', 3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠' };
function shortName(f) {
  const s = (f.n || '').replace(/\s/g, '');
  const m = s.match(/^(.{2,}?)(세가|신교|문파|파|문|궁|곡|방|사|교|채|장|보|련|회|각|원)$/);
  let b = m ? m[1] : s;
  b = b.replace(/(문하|제자|일문)$/, '');
  if (b.length >= 3 && /[검도권창]$/.test(b)) b = b.slice(0, -1); // 태백검 + 쌍검 → 태백쌍검(검이 겹치던 일)
  b = b.length > 3 ? b.slice(0, 2) : b; // 긴 이름은 앞 두 글자로 부른다
  // 역할어(검객·무사·낭인…)는 묶음 이름의 머리가 될 수 없다(「검객삼검」, 2026-12-06). 빈 값이면 묶음을 만들지 않는다
  if (!ROLE_WORD.test(b)) return b;
  // 역할어 세력(「검객 문하」)은 본거지 고을 이름 앞 두 글자로 부른다(「봉양쌍검」, 2026-12-07). 고을도 없으면 묶음을 만들지 않는다
  const at = f.at != null && I().placeName ? String(I().placeName(f.at) || '').replace(/\s/g, '') : '';
  return at && !/^\d/.test(at) && !ROLE_WORD.test(at.slice(0, 2)) ? at.slice(0, 2) : '';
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
  if (!l.length || !shortName(f)) return false; // 줄임 이름이 역할어이고 본거지 고을도 없으면 묶음 이름을 만들지 않는다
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
  say(P, `언제부터인가 강호 사람들이 ${f.n}의 젊은 제자 ${N}명을 묶어 ${J('「' + g.n + '」', '이라')} 불렀다. 나와 ${names}. ${pk(P, ['객잔에서 처음 그 이름을 들었을 때는 귀가 뜨거웠다.', '사문 어른들은 이름값을 하라며 수련을 더 시켰다.', '이름이 나자 시비를 걸어 오는 자도 늘었다.'])}`, 'big');
  (P.events = P.events || []).push(`${P.age}세에 「${g.n}」의 하나로 불렸다`);
  if (LIFE.EP) LIFE.EP.add(P, { n: g.n, from: '소문', fame: 12, group: true, why: `${f.n}의 젊은 제자 ${N}명을 묶은 이름` }, { quiet: true, replace: false }); // 여러 별호의 하나(engine/epithet.js)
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
    if (g.n) { for (const n of P.bonds) if (g.ids.includes(n.id) && n.alive !== false) n.group = g.n; say(P, `${J(nm, '이가')} 떠난 뒤로 사람들은 「${old}」 대신 ${J('「' + g.n + '」', '이라')} 불렀다. 빈자리는 이름에서도 지워졌다.`, 'ng'); }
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
  const text = `객잔에서 ${of.n}의 젊은 제자들과 마주쳤다. 저쪽은 ${J('「' + on + '」', '이라')} 불리는 이들이었다. 맏이 ${J(ld.name, '이가')} 잔을 들고 다가왔다. "「${g.n}」의 이름은 들었소. 이름만큼 하는지 한번 봅시다."`;
  yield* ask(P, '다른 문파의 후기지수들', text, ld, [
    { t: '대표로 나서 겨룬다', h: '이기면 이름이 오르고, 지면 깎인다', go: function* (P, n) {
      i.meet(P, n, '맞수');
      const r = yield* i.fight(P, n, { spar: true, title: '후기지수 비무' }); if (!P.alive) return;
      if (r && r.win) { i.addFame(P, 10); say(P, `그날 밤 「${g.n}」의 이름이 객잔 밖으로 퍼져 나갔다.`, 'ok'); }
      else { i.addFame(P, -3); say(P, `"다음에 다시 봅시다." ${J(n.name, '이가')} 웃으며 돌아섰다. 사제들 앞에서 낯이 뜨거웠다.`, 'ng'); }
    } },
    { t: '웃으며 술자리로 돌린다', h: '새 인연', go: function* (P, n) { n.bond = 25; i.meet(P, n, '벗'); say(P, `겨루는 대신 술을 겨뤘다. 새벽녘 ${J(n.name, '이가')} 먼저 탁자에 엎어졌다.`, 'ok'); } },
  ]);
  return true;
}

// ---------- 해마다 ----------
C.year = function* (P) {
  compBack(P);
  contactYear(P);
  awayYear(P);
  if (yield* homecoming(P)) return; if (!P.alive) return;
  if (yield* tripHome(P)) return; if (!P.alive) return;
  if (yield* roadmate(P)) return; if (!P.alive) return;
  if (yield* festival(P)) return; if (!P.alive) return;
  if (yield* daeje(P)) return; if (!P.alive) return;
  if (yield* groupYear(P)) return; if (!P.alive) return;
  if (yield* groupAfter(P)) return; if (!P.alive) return;
  if (yield* daejeAfter(P)) return; if (!P.alive) return;
  yield* oldFriend(P);
};
const CW = { near: '곁에 있다', visit: '오간다', letter: '서신만 오간다', lost: '소식이 끊겼다' };
C.contactText = function (P, n) {
  if (!n || !n.contact || n.alive === false) return '';
  const y = sinceSeen(P, n);
  return CW[n.contact] + (n.contact !== 'near' && y >= 1 ? ` · ${y}년째 못 봄` : '');
};
C.status = function (P) {
  const out = [], g = P.flags.group, d = P.flags.daeje, f = fac(P);
  if (g && g.n) { const names = P.bonds.filter(n => g.ids.includes(n.id) && n.alive !== false).map(n => n.name); out.push(`「${g.n}」: 나, ${names.join(', ')}`); }
  else if (g && g.gone) out.push(`「${g.gone}」: 이제는 불리지 않는 이름`);
  if (d && f) { if (d.me && P.member && P.member.disc === '대제자') out.push(`${f.n}의 대제자: 나`); else if (d.id != null) { const rv = P.bonds.find(b => b.id === d.id); if (rv) out.push(`${f.n}의 대제자: ${rv.name}`); } }
  return out;
};
C._t = { tripHome, roadmate, myPlace, stateOf, famState, shortName, wordOf, groupName, homecoming, festival, oldFriend, daeje, daejeAfter, groupYear, groupAfter, compBack };
})();
