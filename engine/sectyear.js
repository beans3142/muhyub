// 사문의 한 해(LIFE.SY). 2026-12-14 사용자:
//  - 사문에서 무공을 배우고 서로 성장한다는 느낌이 전혀 없다. 산문에서 배우는 성취가 없다시피 하다. 이벤트 여러 개 받기 같다
//  - 자하각 같은 이름이 뜨는데 무엇인지 몰라 뭘 해야 할지 모르겠다. 각·당마다 조건·입문 심사·경쟁률·필요조건이 있을 법한데 없다
// 그래서 배우는 동안 사문의 한 해를 정해진 순서로 돌린다.
//  - 봄(삼월) 연례 점검: 고정 또래 셋과 함께 초식을 점검받는다. 순위와 「몇째 초식까지」가 나오고, 앞서면 다음 초식을 받는다
//  - 가을(구월) 각·당 심사: 서각(비급을 두는 곳)과 정예대. 무엇을 하는 곳인지·조건·자리와 청한 사람 수를 보여 주고, 모자란 것을 말해 준다
//  - 나머지 달의 곁가지 사건은 한 해 하나로 줄인다(engine/life.js 계획표에서 SY.prune)
// 플레이어 글에는 숫자를 쓰지 않는다(AGENTS.md): 초식 단계·자리 수는 말로
(function (G) {
  const LIFE = G.LIFE; if (!LIFE) return;
  const I = () => LIFE._in;
  const SY = LIFE.SY = {};
  const NUM = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘', '열셋'];
  const ORD = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째', '열한째', '열두째'];
  const PLACE = ['', '맨 앞', '두 번째', '세 번째', '맨 끝'];
  const was_ = w => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '이었다' : '였다');
  const STEPS = 12; // 무공 하나를 열두 초식으로 본다(대성 = 열두째까지)
  // 사문마다 정예대의 이름(장르에서 흔한 것). 없으면 결에 따라
  const SQUAD = { huashan: '매화검수', shaolin: '십팔나한', wudang: '칠성검진', emei: '아미검진', kunlun: '운룡검대', zhongnan: '종남검대', qingcheng: '청성검대', diancang: '창산검대', kongtong: '공동권대', namgung: '창궁검대', peng: '오호도대', tang: '암기당', murong: '모용 무사대', zhuge: '제갈 진대', gaibang: '타구진' };
  const squadOf = f => SQUAD[f.id] || (f.rel === '불' ? '나한당' : f.lad === 'clan' ? `${f.n.replace(/세가|가$/, '')} 무사대` : f.rel === '도' ? '검진' : '정예 검대');

  const facOf = P => { const m = P.member; if (!m || !['정식', '직계', '방계'].includes(m.kind) || m.disc === '속가제자') return null; const f = I().facDef(m.fid); return f && ['sect', 'clan'].includes(f.lad) ? f : null; };
  // 배우는 자리에 있는 동안만: 윗자리(직위 셋째 단 이상·절정 이상·마흔 이상)는 가르치고 돌보는 일과다
  SY.on = P => !!P && P.alive !== false && P.age >= 9 && P.age < 40 && !P.captivity && !P.jail && !(P.chain && !P.chain.paused) && P.plan !== '폐관' && !!facOf(P) && (P.member.rank || 0) < 3 && (P.realm || 0) < 4 && (P.arts || []).length > 0;

  const step = (P, a) => { if (!a || !a.def) return 0; const mx = I().artMax(a.def) || 12; return Math.max(1, Math.min(STEPS, Math.floor((a.sung || 0) / mx * STEPS + 0.0001) || 1)); };
  SY.stepText = (P, a) => a && a.def ? `「${a.def.n}」 ${ORD[step(P, a)]} 초식` : '';
  // 점검하는 무공: 아직 익히는 중인 공격 무공 가운데 등급이 가장 높은 것. 다 익혔으면 주무공
  // 막 받은 무공(올해·지난해)은 아직 잣대로 삼지 않는다. 오래 익혀 온 것이 있으면 그것으로 견준다(원장 L-A374)
  const examArt = P => { const X = I(), l0 = (P.arts || []).filter(a => a.def && !a.lock && (a.def.roles || [a.def.role]).includes('공격') && (a.sung || 0) < (X.artMax(a.def) || 12) - 0.01), old = l0.filter(a => a.year == null || a.year < P.year - 1), l = (old.length ? old : l0).sort((x, y) => X.gIdx(y.def.g) - X.gIdx(x.def.g) || (y.sung || 0) - (x.sung || 0)); return l[0] || X.mainArt(P); };
  const myScore = P => { const X = I(), a = examArt(P), mx = a ? X.artMax(a.def) || 12 : 12; return (a ? (a.sung || 0) / mx * 60 : 0) + (P.realm || 0) * 22 + (X.baseOf(P, '근골') + X.baseOf(P, '이해')) / 12 + Math.min(10, (P.age - 9) * 0.6); };

  // 고정 또래 셋: 같은 해에 들어온(또는 같은 또래의) 사형제. 점검 때마다 함께 견준다
  function mates(P, f) {
    const X = I(), m = P.member;
    m.mates = (m.mates || []).filter(n => n && n.alive !== false && !n.gone);
    if (m.mates.length >= 3 || m.matesY === P.year) return m.mates;
    m.matesY = P.year;
    const have = X.relPeople(P, f.lad === 'sect' ? ['사형', '사저', '사제', '사매'] : ['동료', '사형', '사제']).filter(b => !b.captive && !b.storyOnly && (b.fid === f.id || b.org === f.n) && Math.abs((b.age || P.age) - P.age) <= 3 && !m.mates.includes(b));
    for (const b of have) { if (m.mates.length >= 3) break; m.mates.push(b); }
    const base = myScore(P);
    while (m.mates.length < 3) {
      const older = P.R() < 0.5, rel = f.lad === 'sect' ? (older ? (P.R() < 0.6 ? '사형' : '사저') : (P.R() < 0.6 ? '사제' : '사매')) : '동료';
      const n = X.makeNpc(P, f.lad === 'sect' ? rel : `${f.n}의 동료`, [-1, 0]); n.org = f.n; n.fid = f.id; n.home = f.at; n.age = Math.max(8, P.age + (older ? 1 : -1) * (P.R() < 0.5 ? 0 : 1));
      X.meet(P, n, rel); n.bond = 25; m.mates.push(n);
    }
    for (const n of m.mates) if (n.sk == null) { n.sk = base + (P.R() - 0.5) * 18; n.gift = 0.75 + P.R() * 0.6; }
    return m.mates;
  }
  // 또래도 해마다 자란다(재능에 따라). 앞지르고 뒤처지는 것이 점검 때 보인다
  function growMates(P, list) { for (const n of list) { const was = n.sk; n.sk += (4.5 + P.R() * 3) * n.gift; while ((n.realm || 0) < (n.sk > 70 ? 2 : n.sk > 35 ? 1 : 0) && G.WORLDGEN.wall(n, P.year)); n._d = n.sk - was; } }

  SY.plan = function (P, put) {
    if (!SY.on(P)) return false;
    put(3, 'sy:exam'); put(9, 'sy:hall');
    return true;
  };
  // 배우는 해에는 곁가지 칸(생애·상태·만남·제안·사문 사건…)을 한 해 하나만 남긴다
  SY.prune = function (P, plan, side) {
    const all = []; for (const k of Object.keys(plan)) plan[k].forEach((f, i) => { if (typeof f === 'string' && side.has(f)) all.push([k, f]); });
    const keep = all.length ? all[Math.floor(P.R() * all.length)] : null;
    for (const k of Object.keys(plan)) { let kept = false; plan[k] = plan[k].filter(f => { if (!(typeof f === 'string' && side.has(f))) return true; if (!kept && keep && keep[0] === k && keep[1] === f) { kept = true; return true; } return false; }); if (!plan[k].length) delete plan[k]; }
  };

  SY.slot = function* (P, k, mo) { const f = facOf(P); if (!f || !SY.on(P)) return; if (k === 'exam') yield* exam(P, f, mo); else if (k === 'hall') yield* hall(P, f, mo); };

  // ── 봄 점검 ──
  function* exam(P, f, mo) {
    const X = I(), { say, J, pk } = X, m = P.member, list = mates(P, f), a = examArt(P); for (const n of list) { n.lastPhysical = P.year; }
    if (!a) return;
    growMates(P, list);
    let teach = f.lad === 'clan' ? '가문 교두' : f.rel === '불' ? '나한당 교두승' : '연무장 교두';
    const first = !m.exams;
    if (first) say(P, `삼월이면 ${f.lad === 'clan' ? '가문' : '사문'}의 어린 제자들이 연무장에 줄지어 선다. 한 해 동안 익힌 초식을 ${teach} 앞에서 펼쳐 보이는 날이다. 앞선 사람은 다음 초식을 받고, 가을 각·당 심사에 이름이 오른다.`, 'act', mo);
    // 2026-12-14 사용자: 삼대제자가 언제 이대제자가 되는지, 언제까지 삼대제자인지 모르겠다 → 처음 점검 때 한 번 일러 준다
    if (first && f.lad === 'sect') say(P, `배분은 연차로 오르지 않는다. 장문인의 제자가 일대, 그 제자가 이대, 또 그 제자가 삼대다. 장문인 자리가 다음 대로 넘어가면 모두의 배분이 한 대씩 오른다. 연차와 실력으로 오르는 것은 사문 안의 신분이다. 입문제자에서 평제자, 내문제자, 진산제자로 오르고, 봄 점검에서 앞서고 공을 쌓아야 오른다.`, 'muted', mo);
    const relOf = n => ['사형', '사저', '사제', '사매'].find(r => (n.rels || []).includes(r)) || '', names = list.map(n => (relOf(n) ? relOf(n) + ' ' : '') + n.name).join(', '); /* 또래 사형제를 「또래」로 뭉뚱그리지 않는다(2026-12-16 정독: 나보다 늦게 들어온 사매를 또래라 불렀다) */
    // 물음은 겪을 장면이 남은 해에만, 두 해 넘게 띄워 온다(대본 data/jh_road.js jx_exam). 나머지 해에는 배운 대로 펼친다(2026-12-24)
    const tm = LIFE.ST && LIFE.ST.tempersOf ? LIFE.ST.tempersOf(P).map(x => x.g) : [];
    m.teachMood = m.teachMood || (P.R() < 0.5 ? 'open' : 'strict'); // 교두는 사람마다 다르다. 처음 점검 때 정해 두고 해마다 같은 교두가 본다
    let me = myScore(P) + (P.R() - 0.5) * 10;
    if (LIFE.ACT && LIFE.ACT.def('jx_exam') && (first || P.year - (m.examAsk || 0) >= 2)) {
      const arg = { teach, list, first, step: SY.stepText(P, a), open: m.teachMood === 'open', weak: list.find(n => n.sk < myScore(P) - 8) || null, hot: tm.some(g => g === 'proud' || g === 'hot'), bare: !!a && ['권', '장', '각', '지법', '암기'].includes(a.def.k), out: { me: 0 } }, n0 = (S => S ? S.length : 0)((P.actMem || {}).jx_exam);
      yield* LIFE.ACT.run(P, { id: 'jx_exam', n: '봄 점검', arg }, mo); if (!P.alive) return;
      if (((P.actMem || {}).jx_exam || []).length > n0) m.examAsk = P.year;
      if (arg.out.by) teach = arg.out.by; // 그해 점검을 본 사람이 끝까지 본다
      me += arg.out.me; if (arg.out.eye && !m.noticed) m.noticed = P.year;
    }
    const order = list.map(n => ({ n, s: n.sk + (P.R() - 0.5) * 10 })).concat([{ me: true, s: me }]).sort((x, y) => y.s - x.s);
    const place = order.findIndex(x => x.me) + 1;
    m.exams = (m.exams || 0) + 1; m.examPlace = place; m.examY = P.year; m.examN = order.length; // 몇 사람 가운데의 자리인지 남긴다. 꼴찌를 사문 대표로 세우지 않는다(원장 L-A290)
    const top = order[0].me ? null : order[0].n;
    // 또래들의 자리(말로). 누가 앞질렀는지
    // 또래의 초식 단계는 내 단계에서 점수 차만큼 앞뒤로(같은 잣대로 견준다)
    const meNow = myScore(P), myStep = step(P, a), mateStep = n => { let v = Math.max(1, Math.min(STEPS, Math.round(myStep + (n.sk - meNow) / 60 * STEPS))); if ((n.realm || 0) > (P.realm || 0)) v = Math.max(v, myStep); if (n.stpA === a.def.n) v = Math.max(v, Math.min(STEPS, (n.stp || 1) + (n._d >= 5 && n.stpY !== P.year ? 1 : 0))); /* 또래도 제 속도로 한 해에 한 초식씩 나아간다. 내가 크게 앞서도 해마다 같은 줄이 되풀이되지 않게(원장 L-A297) */ if (n.sk < meNow && (n.realm || 0) <= (P.realm || 0)) v = Math.min(v, myStep); n.stpA = a.def.n; n.stpY = P.year; return (n.stp = v); }; /* 또래의 초식은 뒤로 가지 않고, 나보다 경지가 높으면 나보다 뒤에 있지 않다(2026-12-16 정독: 일류에 오른 사제가 첫째 초식) */
    const mateLine = list.map(n => `${J(n.name, '은는')} ${ORD[mateStep(n)]}`).join(', ');
    const passed = m.lastMe == null ? [] : list.filter(n => n.sk > meNow && (n.sk - n._d) <= m.lastMe).map(n => n.name);
    m.lastMe = meNow;
    if (place === 1) {
      const mx = X.artMax(a.def) || 12, was = step(P, a); a.sung = Math.min(mx, (a.sung || 0) + mx / STEPS); P.merit = (P.merit || 0) + 10; m.examTop = (m.examTop || 0) + 1;
      say(P, pk(P, [`${J(teach, '이가')} 끝까지 지켜보고는 고개를 한 번 끄덕였다. 그날 저녁 따로 불려 가 ${ORD[Math.min(STEPS, was + 1)]} 초식의 구결을 받았다.`, `또래들 가운데 맨 앞이었다. ${J(teach, '이가')} 아무 말 없이 다음 초식을 한 번 펼쳐 보였다. 그것이 상이었다.`]), 'big', mo);
      for (const n of list) if (/질투|호승|도도|승부|야심/.test([n.temper, n.persona].join(' '))) { n.bond -= 4; n.rivalry = (n.rivalry || 0) + 1; }
    } else if (place === 2) {
      const mx = X.artMax(a.def) || 12; a.sung = Math.min(mx, (a.sung || 0) + mx / (STEPS * 2)); P.merit = (P.merit || 0) + 5;
      say(P, `${was_(PLACE[2])}. 맨 앞은 ${top ? top.name : '다른 또래'}였다. ${J(teach, '이가')} "반 박자 늦다"고만 했다.`, 'ok', mo);
    } else {
      say(P, pk(P, [`${was_(PLACE[place] || '뒤쪽')}. ${J(teach, '이가')} 내 ${pk(P, ['발을 가리켰다. "발이 늦으니 칼이 늦는다."', '어깨를 짚었다. "힘이 어깨에 걸려 있다. 손끝까지 가지 않는다."', '손목을 잡아 돌려 보였다. "꺾이는 자리가 늘 같다. 읽히기 쉽다."', '숨을 들어 보라며 가슴에 손을 댔다. "초식마다 숨이 끊긴다."'])} 한 해를 더 다듬어야 한다.`, `${was_(PLACE[place] || '뒤쪽')}. 맨 앞에 선 ${top ? top.name : '또래'}의 초식이 눈에 남았다.`]), 'muted', mo);
    }
    say(P, `지금 내 손에는 ${SY.stepText(P, a)}까지 붙었다. 또래 ${mateLine} 초식에 이르렀다.${passed.length ? ` 지난해엔 뒤에 있던 ${J(passed.join('·'), '이가')} 나를 앞질렀다.` : ''}`, 'muted', mo);
    // 두 해 맨 앞이면 윗전에 이름이 오른다(나이·경지 조건은 promote가 지킨다)
    if (place === 1 && m.examTop >= 2 && m.examTop % 2 === 0 && X.promote) X.promote(P, 'merit');
  }

  // ── 가을 각·당 심사 ──
  // 자격은 한 곳에서: 심사 글과 다른 길(공적 열람·선발 사건)이 같은 줄을 읽는다(원장 L-A236)
  const needOf = P => { const m = P.member; return {
    arch: [[(m.rank || 0) >= 1, '평제자 이상이어야 한다'], [P.age >= 15, '열다섯이 넘어야 한다'], [(P.merit || 0) >= 40, '사문에 쌓은 공이 모자라다'], [(m.examTop || 0) >= 1, '봄 점검에서 한 번은 맨 앞에 서야 한다']],
    squad: [[(P.realm || 0) >= 2, '이류에 이르러야 한다'], [P.age >= 17, '열일곱이 넘어야 한다'], [(m.examPlace || 9) <= 2 && m.examY === P.year, '올봄 점검에서 두 번째 안에 들어야 한다']] }; };
  function halls(P, f) {
    const X = I(), m = P.member, arch = f.lad === 'clan' ? '가문 서고' : LIFE.archOf(f);
    return [
      { k: 'arch', n: arch, what: f.lad === 'clan' ? '집안 대대로 내려온 비급과 옛 주석을 두는 곳이다' : `${f.n}의 비급과 조사들의 옛 주석을 두는 서각이다`, gain: '한 달 동안 들어가 사문 무공의 요결을 읽는다',
        need: needOf(P).arch,
        seats: 1 + (P.R() < 0.4 ? 1 : 0), many: 4 + Math.floor(P.R() * 4), gap: P.year - (P.flags.libY ?? -99) >= 3 },
      { k: 'squad', n: squadOf(f), what: f.lad === 'clan' ? '집안의 정예 무사다. 큰일에 먼저 나간다' : `${f.n}의 정예다. 큰일에 먼저 나간다`, gain: '정예로 뽑히면 상승 무공 하나를 전수받는다',
        need: needOf(P).squad,
        seats: 2 + Math.floor(P.R() * 3), many: 8 + Math.floor(P.R() * 6), gap: !m.squad },
    ];
  }
  // 서각·정예대의 자격을 다른 길(공적 열람·선발 사건)도 같이 읽는다(원장 L-A236)
  SY.archOk = P => !facOf(P) || needOf(P).arch.every(x => x[0]);
  SY.squadOk = P => !!facOf(P) && !P.member.squad && !P.flags.squadWon && needOf(P).squad.every(x => x[0]);
  function* hall(P, f, mo) {
    const X = I(), { say, J } = X, m = P.member;
    if (P.flags.squadWon && !m.squad) m.squad = P.flags.squadWon.y || P.year; // 선발 사건에서 이겨 이미 정예가 된 몸(원장 L-A236)
    const H = halls(P, f).filter(h => h.gap);
    if (!H.length) return;
    // 올해 볼 곳: 조건을 다 채운 곳이 있으면 그곳, 없으면 아직 소개받지 못한 곳(무엇이고 무엇이 모자란지 알려 준다)
    const ok = H.filter(h => h.need.every(x => x[0]));
    m.hallSeen = m.hallSeen || {};
    const h = ok[0] || H.find(x => !m.hallSeen[x.k]) || null;
    if (!h) return;
    const lack = h.need.filter(x => !x[0]).map(x => x[1]);
    const intro = `가을에 ${J(h.n, '이가')} 사람을 뽑는다. ${J(h.n, '은는')} ${h.what}. ${h.gain}. 올해 자리는 ${NUM[h.seats]}, 청한 사람은 ${NUM[h.many] || '열 남짓'}이다.`;
    if (lack.length) { m.hallSeen[h.k] = P.year; say(P, `${intro} 나는 아직 청할 수 없다. ${lack.join('. ')}.`, 'act', mo); return; }
    m.hallSeen[h.k] = P.year;
    const opts = [[`${h.n} 심사에 이름을 올린다`, `자리는 ${NUM[h.seats]}, 청한 사람은 ${NUM[h.many] || '열 남짓'}이다`, 'fore'], ['올해는 청하지 않는다', '한 해 더 다듬는다', 'fore']];
    const ch = P.auto ? (P.R() < 0.75 ? 0 : 1) : yield { ask: `${h.n} · 가을 심사`, text: intro, month: mo, options: opts };
    say(P, `▸ ${opts[ch] ? opts[ch][0] : opts[0][0]}`, 'pick', mo);
    if (ch === 1) { say(P, `이름을 올리지 않았다. ${h.n} 앞에 줄이 늘어선 날, 나는 빈 연무장에서 같은 초식을 되풀이했다. 비질하던 사람이 왜 안 갔느냐고 물었다. 내년에 간다고 했다.`, 'muted', mo); return; }
    // 경쟁: 내 점수와 공로, 봄 점검 자리. 자리가 적고 청한 사람이 많을수록 어렵다
    const odds = Math.min(0.85, Math.max(0.08, (h.seats / h.many) * 1.6 + (myScore(P) - 45) / 120 + ((P.merit || 0) - 40) / 300 + (m.examPlace === 1 ? 0.15 : 0)));
    const win = P.R() < odds;
    if (!win) { const rival = (m.mates || []).slice().sort((x, y) => y.sk - x.sk)[0]; say(P, `${h.k === 'arch' ? '심사를 맡은 장로가 책 한 줄을 짚으며 뜻을 물었다. 대답이 중간에서 끊겼다.' : '심사장에서 세 사람과 손을 섞었다. 마지막 판에서 발이 한 치 늦었다.'} 이름이 불리지 않았다.${rival && rival.sk > myScore(P) ? ` 뽑힌 이름 가운데 ${J(rival.name, '이가')} 있었다.` : ''} 내년 가을에 다시 열린다.`, 'ng', mo); return; }
    if (h.k === 'arch') { P.flags.libY = P.year; say(P, `${h.n} 출입이 허락되었다.`, 'big', mo); if (LIFE.E && LIFE.E.libraryDuty) yield* LIFE.E.libraryDuty(P, f, LIFE.E.foeOf ? LIFE.E.foeOf(P, f) : null, true); return; }
    m.squad = P.year; P.merit = (P.merit || 0) + 15;
    say(P, `<b>${h.n}</b>에 뽑혔다. 자리 ${NUM[h.seats]} 가운데 하나에 내 이름이 들었다.`, 'big', mo);
    const art = X.factionArt(P, m.fid, Math.min(3, X.accessGrade(P) + 1));
    if (art) X.learn(P, art, `${h.n}에 들어 전수받았다`);
  }
})(typeof window !== 'undefined' ? window : globalThis);
