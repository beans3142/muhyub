// 「앞으로 몇 해」의 새 갈래(2026-12-21 사용자). 처지마다 고르는 길이 다르다.
//  사문에 몸담은 사람: 사문의 일을 도맡아 한다 / 다른 사문을 알아본다 / 사문을 벗어난다 (칼 한 자루·생업 길은 뜨지 않는다)
//  무공: 무공을 단련한다 / 폐관에 들어간다 / 무공을 재정립한다
//  강호를 주유한다: 더 넓은 강호로 나간다 / 사문 언저리에서 활동한다(정파는 녹림을 소탕하고, 사파는 작은 문파를 친다)
//  세력을 이끄는 사람: 안의 일에 힘쓴다 / 공격적으로 뻗어나간다
// 고르는 즉시 일어나는 일(다른 사문·벗어남)과, 고른 해 동안 한 해에 한 번 오는 장면(재정립·언저리·뻗어나감)을 여기서 돈다.
// 길의 목록·칸·이름은 engine/life.js(PLAN_DEF·planWord·commitYear)에 있다
(function () {
const PP = LIFE.PP = { stats: { seek: {}, leave: {}, rebuild: {}, local: {}, expand: {} } };
const I = () => LIFE._in;
const cnt = (o, k) => { o[k] = (o[k] || 0) + 1; };
const one = (P, a) => (a && a.length ? a[Math.floor(P.R() * a.length)] : null);
const BOUND_LAD = ['sect', 'clan', 'demon', 'league', 'shadow', 'assassin'];
const HOUSE = { gang: '방', beggar: '방', bandit: '산채', info: '문', escort: '표국', shadow: '회', demon: '교', guard: '위소', clan: '가문', league: '맹' };
const T_WORD = { 정: '정파의', 사: '사파의', 마: '마도의', 중: '정사를 가리지 않는', 관: '관부의', 암: '그늘 속의' };
const KIND = { sect: '문파', gang: '방회', escort: '표국', bandit: '산채', beggar: '방', league: '연합' };
PP.ACT = new Set(['사문 찾기', '사문 이탈']); // 고르는 즉시 일어나는 길
PP.YEARLY = new Set(['재정립', '언저리 활동', '확장']); // 고른 해 동안 한 해에 한 번 장면이 오는 길
PP.house = P => { const f = P.member && I().facDef(P.member.fid); return (f && HOUSE[f.lad]) || '사문'; };
// 정파·관·중립 쪽은 녹림을 치고, 사파·마도·그늘 쪽은 이웃의 작은 문파를 친다
PP.side = P => { const f = P.member && I().facDef(P.member.fid), t = f && f.t; return ['정', '관', '중'].includes(t) ? '정' : ['사', '마', '암'].includes(t) ? '사' : (P.align >= 0 ? '정' : '사'); };
PP.localWord = P => {
  const i = I(), f = P.member && i.facDef(P.member.fid), home = f ? f.n : '사는 고을', mates = f && f.lad === 'sect' ? '사형제들' : '같은 편 사람들';
  return PP.side(P) === '정'
    ? [`${home} 언저리의 녹림을 소탕한다`, `${home} 언저리의 녹림을 소탕하기로 했다`, `${mates}과 함께 산길을 막고 오가는 사람을 터는 무리를 친다. 공과 이름이 쌓이고 칼날도 가깝다`]
    : [`${home} 언저리의 작은 문파들을 친다`, `${home} 언저리의 작은 문파들을 치기로 했다`, '말을 듣지 않는 이웃 무관과 작은 문파를 쳐서 땅과 돈줄을 넘겨받는다. 공이 쌓이는 만큼 원한도 쌓인다'];
};

// ---------- 다른 사문을 알아본다 ----------
// 매인 몸(정식 제자·직계·교도)이 다른 문으로 가는 것은 사문을 등지는 일이다. 정파는 그런 사람을 받지 않는다(join의 규칙과 같다)
PP.seek = function* (P) {
  const i = I(), m = P.member, old = m && i.facDef(m.fid); if (!old) return null;
  const hw = PP.house(P), bound = !['속가', '고용', '객경'].includes(m.kind) && BOUND_LAD.includes(old.lad);
  P.flags.seekY = P.year; cnt(PP.stats.seek, 'ask');
  const good = ['정', '중', '관'].includes(old.t);
  let c = i.nearFactions(P, f => f.id !== old.id && !!KIND[f.lad] && (good ? ['정', '중'].includes(f.t) : ['사', '마', '중', '암'].includes(f.t)), 600);
  const shut = bound && c.some(f => f.t === '정'); if (bound) c = c.filter(f => f.t !== '정');
  c = c.sort((a, b) => (b.prestige || 1) - (a.prestige || 1) || (P.R() - 0.5)).slice(0, 3);
  const lead = `${old.n} 밖의 문들을 넌지시 알아보았다. 오가는 사람에게 묻고 소문을 모았다.${shut ? ' 정파의 문은 사문을 등진 사람을 받지 않는다. 두드릴 수 있는 곳은 그 밖이다.' : ''}`;
  if (!c.length) { i.say(P, `${lead} 나를 받아 줄 만한 곳은 보이지 않았다. ${J(old.n, '으로')} 돌아가 하던 일을 이었다.`, 'muted'); cnt(PP.stats.seek, 'none'); return '소속의 일'; }
  const opts = c.map(f => [`${f.n}의 문을 두드린다`, `${T_WORD[f.t] || ''} ${KIND[f.lad]}. ${(f.prestige || 1) >= 2 ? '이름난 곳이라 문턱이 높다' : '사람을 까다롭게 가려 받는 곳은 아니다'}${bound ? `. ${J(old.n, '을를')} 등지는 일이라 배신자로 쫓긴다` : ''}`.trim()])
    .concat([['알아보기만 하고 마음을 접는다', `${old.n}에 남는다`]]);
  const ch0 = LIFE.AUTO.delegated(P) ? opts.length - 1 : yield { ask: `다른 ${hw}`, text: lead, options: opts, _menu: 1 }; // 두드릴 문 고르기: 대응 층이 수를 붙이지 않는다
  const ch = Number.isInteger(ch0) && opts[ch0] ? ch0 : opts.length - 1;
  i.say(P, lead, 'act', P.month); i.say(P, `▸ ${opts[ch][0]}`, 'pick', P.month);
  if (ch >= c.length) { i.say(P, `마음을 접었다. ${old.n}에서 하던 일로 돌아갔다.`, 'muted', P.month); cnt(PP.stats.seek, 'stay'); return '소속의 일'; }
  const f = c[ch]; cnt(PP.stats.seek, 'go');
  if (bound) { const ok = yield* LIFE.leaveGate(P, `${J(f.n, '으로')} 가겠다고`); if (!P.alive) return null; if (!ok) return P.member ? '소속의 일' : '강호 유람'; }
  const pass = P.realm >= 2 + (f.prestige || 1) || i.check(P, '자질:오성', 30 + (f.prestige || 1) * 12, P.realm * 6, f.n).ok;
  if (!pass) {
    i.say(P, `${J(f.n, '은는')} 문을 열어 주지 않았다. 문을 지키던 사람이 내 손발을 한 번 훑어보고는 고개를 저었다.`, 'ng', P.month); cnt(PP.stats.seek, 'refused');
    if (P.member && P.member.fid === old.id) { i.repAdd(P, old.id, -15); i.say(P, `다른 문을 기웃거렸다는 말이 ${old.n}에 들어갔다. 윗사람들의 눈길이 차가워졌다.`, 'muted', P.month); return '소속의 일'; }
    return '강호 유람';
  }
  if (P.member && P.member.fid === old.id && bound) P._betray = true;
  i.join(P, f.id, `${f.n}의 문을 두드렸다. `, Math.min(2, Math.floor(P.realm / 2)));
  P._betray = false;
  if (P.member && P.member.fid === f.id) { cnt(PP.stats.seek, 'joined'); return '소속의 일'; }
  return P.member ? '소속의 일' : '강호 유람';
};

// ---------- 사문을 벗어난다 ----------
// 사문의 무공을 지닌 몸은 집법당 앞을 지나야 한다(leaveGate). 지닌 것이 없으면 하직 인사를 올리고 나간다
PP.leave = function* (P) {
  const i = I(), m = P.member, f = m && i.facDef(m.fid); if (!f) return null;
  const hw = PP.house(P); cnt(PP.stats.leave, 'ask');
  const ok = yield* LIFE.leaveGate(P, `${J(f.n, '을를')} 떠나겠다고`);
  if (!P.alive) return null;
  if (!ok) { cnt(PP.stats.leave, 'stay'); return P.member ? '소속의 일' : '강호 유람'; }
  if (P.member && P.member.fid === f.id) {
    i.say(P, `${f.n}의 윗사람들에게 하직 인사를 올리고 ${J(hw, '을를')} 나섰다. 붙잡는 사람은 없었다. 등 뒤로 문이 닫혔다.`, 'big', P.month);
    i.repAdd(P, f.id, -10); P.member = null; P.flags.ronin = true; P.events.push(`${P.age}세에 ${J(f.n, '을를')} 떠났다`); cnt(PP.stats.leave, 'quiet');
  } else cnt(PP.stats.leave, 'hard');
  return '강호 유람';
};

// ---------- 무공을 재정립한다 ----------
// 첫해는 익힌 무공을 처음부터 다시 펼쳐 보며 어긋난 자리를 찾는다(깨달음의 계기가 생긴다). 마지막 해에 무엇을 기준으로 다시 세울지 정한다
PP.rebuild = function* (P) {
  const i = I(); if (!P.arts.length || P.flags.rbY === P.year) return; P.flags.rbY = P.year;
  const left = (P.flags.planUntil || P.year) - P.year;
  if (left >= 2) {
    P.trigger = Math.max(P.trigger || 0, 1); cnt(PP.stats.rebuild, 'look');
    i.say(P, i.pk(P, ['익힌 초식을 처음부터 하나씩 다시 펼쳐 보았다. 몸에 밴 버릇과 이음매가 어긋난 자리가 하나둘 눈에 들어왔다.', '아무도 없는 마당에서 아는 무공을 모두 느리게 펼쳤다. 빠르게 쓸 때는 보이지 않던 빈틈이 보였다.']), 'muted', P.month);
    return;
  }
  const m = i.mainArt(P), mn = m ? `「${m.def.n}」` : '익힌 무공';
  const opts = [['가진 무공을 한 줄기로 꿴다', `${J(mn, '을를')} 줄기로 삼아 흩어진 수를 하나로 모은다`, 'one'], ['기초부터 다시 다진다', '보법과 호흡부터 다시 짠다. 당장은 더디어도 바탕이 단단해진다', 'base']];
  if ((P.fights || 0) >= 3) opts.push(['맞섰던 상대들의 수를 되짚는다', '이기고 진 싸움을 다시 떠올려 내 허점을 메운다', 'foe']);
  if (P.enl >= 2) opts.push(['틀을 허물고 새로 짠다', '익힌 초식의 틀을 버리고 내 몸에 맞게 다시 세운다. 크게 얻거나 크게 흔들린다', 'raze']);
  const text = `${J(mn, '을를')} 처음부터 다시 펼쳐 본 해들이 지났다. 어긋난 이음매는 다 보았다. 이제 무엇을 기준으로 다시 세울지 정해야 한다.`;
  const ch0 = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '무공을 다시 세운다', text, options: opts.map(o => [o[0], o[1]]) };
  const o = opts[Number.isInteger(ch0) && opts[ch0] ? ch0 : 0];
  i.say(P, text, 'act', P.month); i.say(P, `▸ ${o[0]}`, 'pick', P.month); cnt(PP.stats.rebuild, o[2]);
  const wit = 0.5 + (P.apt.오성 || 30) / 90;
  if (o[2] === 'one') { i.surge(P, { prog: 35 }); i.say(P, `흩어져 있던 수들이 ${mn} 아래로 모였다. 손이 덜 헤맨다.`, 'ok', P.month); if (P.R() < 0.3 * wit) i.surge(P, { enl: 1 }); }
  else if (o[2] === 'base') { if (LIFE.FOUNDATION) LIFE.FOUNDATION.refine(P, 2); i.surge(P, { prog: 15 }); i.say(P, '걸음 하나, 숨 하나부터 다시 맞췄다. 몸 밑바닥이 한결 단단해졌다.', 'ok', P.month); }
  else if (o[2] === 'foe') { P.trigger = 2; i.surge(P, { prog: 25 }); i.say(P, '나를 이긴 칼과 내가 이긴 칼을 하나씩 다시 그려 보았다. 같은 자리에서 두 번 지지는 않을 것이다.', 'ok', P.month); if (P.R() < 0.35 * wit) i.surge(P, { enl: 1 }); }
  else if (P.R() < 0.45 * wit) { i.surge(P, { prog: 60, enl: 1 }); i.say(P, '익힌 틀을 다 무너뜨리고 다시 세웠다. 남에게서 받은 무공이던 것이 이제 내 무공이 되었다.', 'big', P.month); P.events.push(`${P.age}세에 무공의 틀을 허물고 새로 세웠다`); cnt(PP.stats.rebuild, 'razeOk'); }
  else { i.hurtMe(P, 1, { kind: '내상', why: '무공의 틀을 허물다' }); i.say(P, '틀을 허물자 기운이 길을 잃었다. 한동안 초식이 손에 붙지 않았다. 다시 쌓아야 한다.', 'ng', P.month); }
};

// ---------- 사문 언저리에서 활동한다 ----------
const GEN_BANDIT = ['흑풍채', '청랑채', '적호채', '철우채', '야묘채', '독사채'];
const GEN_SMALL = ['송학무관', '청하검관', '운림문', '석천무관', '남악문', '취죽검관'];
// 치러 갈 곳은 내 고장 언저리에서만 고른다. 지도 절반 거리(300)에서 천 리 밖 문파를 뽑던 것을 고장 범위로 줄인다(원장 L-A406)
const NEAR_D = 140;
// 정보 조직(하오문)은 무리를 이끌고 남의 문을 치지 않는다(원장 L-A406)
PP.localOk = P => { const f = P.member && I().facDef(P.member.fid); return !!f && f.lad !== 'info'; };
PP.local = function* (P) {
  const i = I(), side = PP.side(P), f = P.member && i.facDef(P.member.fid); if (!f || !PP.localOk(P) || P.flags.lcY === P.year) return; P.flags.lcY = P.year;
  const mates = f.lad === 'sect' ? '사형제들' : '같은 편 사람들';
  const near0 = side === '정' ? one(P, i.nearFactions(P, x => x.lad === 'bandit' && x.t !== '정' && (x.prestige || 1) <= 1 && /채$/.test(x.n), NEAR_D)) /* 「녹림」 같은 큰 이름은 한 문파가 칠 상대가 아니다 */
    : one(P, i.nearFactions(P, x => x.id !== f.id && ['정', '중'].includes(x.t) && ['sect', 'gang', 'escort'].includes(x.lad) && (x.prestige || 1) <= 1 && /(무관|검관|문|파|방|표국)$/.test(x.n), NEAR_D));
  // 정파 쪽은 가까운 산채가 늘 장강수로채 하나뿐이라 해마다 같은 물길만 쳤다. 바로 앞에 친 곳은 피하고, 이름 없는 산채도 섞는다(2026-12-24)
  const tg = side === '정' && near0 && (P.flags.lcTn === near0.n || P.R() < 0.6) ? null : near0;
  const tn = tg ? tg.n : i.pk(P, (side === '정' ? GEN_BANDIT : GEN_SMALL).filter(x => x !== P.flags.lcTn)); P.flags.lcTn = tn;
  const boss = side === '정' ? '채주' : /관$/.test(tn) ? '관주' : '문주';
  const L = i.makeNpc(P, `${tn}의 ${boss}`, [0, 1], { band: [2, 3], martial: true }); L.org = tn; if (tg) L.fid = tg.id;
  // 공과 이름의 크기(예전 값 그대로). quiet: 원한이 남지 않게 끝난 일
  const done = (k, o = {}) => {
    cnt(PP.stats.local, side + k); const hate = (rate, lo, w, why) => { if (!o.quiet && P.R() < rate) { i.meet(P, L, '원한'); i.addHook(P, { k: '설욕적', n: L, due: P.year + lo + Math.floor(P.R() * w), why }); } };
    if (k === 'lose') i.hurtMe(P, 1, { kind: '외상', why: `${J(tn, '을를')} 치다가` });
    else if (k === 'talk') { i.addFame(P, 30); P.merit = (P.merit || 0) + 15; }
    else if (k === 'loot') { P.wealth += 40; P.merit = (P.merit || 0) + 10; i.addFame(P, 15, 'infamy'); if (tg) i.repAdd(P, tg.id, -15); }
    else if (k === 'tribute') { P.wealth += 30; i.addFame(P, 20, 'infamy'); if (tg) i.repAdd(P, tg.id, -20); hate(0.3, 2, 4, `${J(tn, '을를')} 겁준 일`); }
    else if (k === 'back') { P.merit = (P.merit || 0) + 10; if (side === '정') { i.addFame(P, 10); P.deeds.협행 = (P.deeds.협행 || 0) + 1; } }
    else if (k === 'win') {
      P.merit = (P.merit || 0) + 25;
      if (side === '정') { i.addFame(P, 40); i.repAdd(P, f.id, 6); P.deeds.협행 = (P.deeds.협행 || 0) + 1; }
      else { i.addFame(P, 35, 'infamy'); P.wealth += 60; if (tg) i.repAdd(P, tg.id, -30); hate(0.35, 3, 5, `${J(tn, '을를')} 친 일`); }
    }
  };
  // 맡는 일은 강함과 자리가 정한다(2026-12-24 사용자: 산적 소탕도 내가 약하거나 강하거나 직책이 높거나 산적일 때가 다 달라야 한다). 대본: data/jh_bandit.js
  const rk = P.member.rank || 0, tier = P.realm >= 4 ? 'high' : P.realm >= 3 || (P.realm >= 2 && rk >= 3) ? 'lead' : P.realm >= 2 ? 'mid' : 'low';
  const near = side === '사' && f.lad === 'bandit' ? one(P, i.nearFactions(P, x => x.t === '정' && ['sect', 'clan'].includes(x.lad), 400)) : null;
  let raider = null; if (near) { const n = i.makeNpc(P, `${near.n}의 젊은 고수`, [0, 0], { fac: near }); n.age = Math.max(18, P.age + 1); n.org = near.n; n.fid = near.id; raider = { n, fn: near.n }; }
  const arg = { side, f, tn, bt: boss, boss: L, tier, seat: rk >= 3, water: side === '정' && /수로|수채|水/.test(tn), raider, done,
    fight: function* (n) { return yield* i.fightAsk(P, n || L, n ? '산채를 지키는 밤' : side === '정' ? `${tn} 토벌` : `${J(tn, '을를')} 친다`, {}); } };
  // 산채 하나를 여러 해에 걸쳐 깬다(원장 L-I140): 정탐 → 보급로 → 산채 공격. 한 번 정한 산채와 채주는 끝날 때까지 바뀌지 않는다. data/jh_bandit.js jx_fort
  if (side === '정' && LIFE.ACT && LIFE.ACT.def('jx_fort')) {
    let fo = P.flags.fort;
    if ((!fo || (fo.done && P.year - fo.done >= 6)) && P.R() < 0.45) { L.age = Math.max(35, L.age || 40); fo = P.flags.fort = { tn, boss: L, step: 0, y: P.year - 1, men: 3, know: 0, cut: 0 }; }
    if (fo && !fo.done && fo.y < P.year && fo.boss && fo.boss.alive !== false) {
      fo.y = P.year; const n1 = ((P.actMem || {}).jx_fort || []).length;
      yield* LIFE.ACT.run(P, { id: 'jx_fort', n: `${fo.tn} 소탕`, arg: Object.assign({}, arg, { tn: fo.tn, boss: fo.boss, fo, fight: function* () { return yield* i.fightAsk(P, fo.boss, `${fo.tn}의 채주`, {}); } }) }, P.month);
      if (!P.alive) return; if (((P.actMem || {}).jx_fort || []).length > n1) { P.flags.lcAsk = P.year; return; }
    }
  }
  const len = () => ((P.actMem || {}).jx_bandit || []).length, n0 = len();
  if (LIFE.ACT && (P.flags.lcAsk == null || P.year - P.flags.lcAsk >= 2)) yield* LIFE.ACT.run(P, { id: 'jx_bandit', n: side === '정' ? '녹림 소탕' : '이웃 문파를 친다', arg }, P.month);
  if (!P.alive) return;
  if (len() > n0 || len() >= 12) { P.flags.lcAsk = P.year; if (len() > n0) return; }
  // 겪을 이야기가 없는 해: 묻지 않고 지나간다
  P.merit = (P.merit || 0) + 8;
  i.say(P, i.pk(P, side === '정' ? [`${mates}과 ${tn}의 길목을 막았다. 큰 칼부림 없이 졸개 몇을 관아에 넘기고 돌아왔다.`, `${J(tn, '을를')} 치는 일에 끼어 하루를 산 아래에서 샜다. 우리가 닿기 전에 저쪽은 자리를 비웠다.`] : [`${J(tn, '으로')} 가는 길에 따라나섰다. 저쪽이 먼저 문을 열어 칼 뽑을 일은 없었다.`, `${mates}과 ${tn}의 문 앞에 섰다. 해가 지기 전에 말로 끝났다.`]), 'muted', P.month);
};

// ---------- 공격적으로 뻗어나간다 ----------
const DIRS = ['동쪽', '서쪽', '남쪽', '북쪽', '강 건너'];
const LANDK = [['장터', '장터'], ['나루', '나루'], ['고갯길', '고개'], ['광산 마을', '마을'], ['염전 마을', '마을']];
const VN = [['흑풍', '적호', '청랑', '혈랑', '철우', '야묘', '독사'], ['채', '방', '패']];
PP.expand = function* (P) {
  const i = I(), f = P.force; if (!f || P.flags.exY === P.year) return; P.flags.exY = P.year;
  const here = i.placeName(P.place), [kn, kk] = i.pk(P, LANDK), ln = `${here} ${i.pk(P, DIRS)} ${kn}`;
  const V = (f.vassals || []).filter(v => !v.left);
  const vn = i.pk(P, VN[0]) + i.pk(P, VN[1]);
  const opts = [['수하를 이끌고 칼로 차지한다', `${J(ln, '을를')} 쥔 왈패 우두머리와 맞붙는다. 이기면 온전히 내 땅이 된다`, 'take'], ['보호를 약조하고 들어간다', '그곳 사람들이 받아들여야 한다. 들어오는 것은 적어도 민심이 따른다', 'guard'], ['힘으로 눌러 다달이 뜯어낸다', '많이 들어오지만 원망이 쌓이고 이름이 더러워진다', 'squeeze']];
  if (V.length < 5 && f.men >= 20) opts.push([`이웃의 ${J(vn, '을를')} 꺾어 아래로 거둔다`, '그 무리의 두목과 겨룬다. 이기면 하위 세력이 된다', 'vassal']);
  const text = `${f.name}의 깃발을 더 멀리 꽂을 때다. 수하들이 이웃 땅의 사정을 알아 왔다. ${J(ln, '은는')} 아직 주인이 없다시피 하고, 근처에는 깃발 없는 ${J(vn, '이가')} 있다.`;
  const ch0 = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * opts.length) : yield { ask: `${f.name} · 깃발을 넓힌다`, text, options: opts.map(o => [o[0], o[1]]) };
  const o = opts[Number.isInteger(ch0) && opts[ch0] ? ch0 : 0];
  i.say(P, text, 'act', P.month); i.say(P, `▸ ${o[0]}`, 'pick', P.month); cnt(PP.stats.expand, o[2]);
  const lose = (rate, why) => { const n = Math.max(1, Math.min(f.men - 3, Math.round(f.men * rate))); if (n > 0) { f.men -= n; if (LIFE.FR) LIFE.FR.note(P, null, null, { [why]: n }); } };
  const press = () => { f.press = (f.press || 0) + 2; };
  if (o[2] === 'take' || o[2] === 'vassal') {
    const L = i.makeNpc(P, o[2] === 'take' ? `${ln}의 왈패 우두머리` : `${vn}의 두목`, [-1, 0], { band: [1, 3], martial: true }); L.org = o[2] === 'take' ? ln : vn;
    const r = yield* i.fightAsk(P, L, o[2] === 'take' ? `${J(ln, '을를')} 두고` : `${J(vn, '을를')} 꺾는다`, {}); if (!P.alive) return;
    if (r && r.win) {
      lose(0.02, '싸움에서 잃음'); press();
      if (o[2] === 'take') LIFE.BD.addLand(P, { n: ln, k: kk, how: '점령', inc: 40 });
      else if (LIFE.BD.addVassal(P, '무리', i.pk(P, ['none', 'none', 'hunted', 'debt', 'proud']), L, vn)) i.say(P, `${J(vn, '이가')} ${f.name}의 깃발 아래 들었다.`, 'ok', P.month);
    } else { lose(0.07, '싸움에서 잃음'); i.say(P, `이번에는 물러났다. 잃은 수하들의 이름을 하나씩 불렀다.`, 'ng', P.month); }
    return;
  }
  if (o[2] === 'guard') {
    if (i.check(P, '풍모', 45, P.realm * 5 + Math.min(20, (P.fame || 0) / 50), ln).ok) { press(); LIFE.BD.addLand(P, { n: ln, k: kk, how: '보호', inc: 25 }); }
    else i.say(P, `${ln}의 노인들은 정중했지만 문을 열지 않았다. "우리를 지켜 줄 사람은 우리가 고르겠소."`, 'muted', P.month);
    return;
  }
  press(); f.press += 1; i.addFame(P, 25, 'infamy'); LIFE.BD.addLand(P, { n: ln, k: kk, how: '수탈', inc: 55 });
};

PP.year = function* (P) {
  const k = P.plan;
  if (k === '재정립') yield* PP.rebuild(P);
  else if (k === '언저리 활동' && P.member) yield* PP.local(P);
  else if (k === '확장' && P.force) yield* PP.expand(P);
};
const J = (w, p) => I().J(w, p);
})();
