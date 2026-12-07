// 인재와 이름난 군사(2026-12-07 사용자: 「좋은 전략가 NPC나 … 인재 영입 시도나 객경 혹은 ~~로 초빙 이런것도 해주고」). LIFE.RC. docs/p33-talent.md
//  1. 이름난 군사: 한 생의 강호에 이름난 책사·군사가 넷~여섯 있다(별호, 장기: 화공·수공·이간·진법·기관·병참, 성향, 바라는 것).
//     소문을 듣고 찾아가 세 번 걸음(삼고초려: 출타·시험·조건)으로 모셔 온다. 늦으면 다른 세력이 먼저 데려간다.
//     적 쪽에 붙은 이름난 군사와는 원정에서 지략을 겨룬다. 군사의 장기는 war.js 상성(arsenal.js tacK)에 실제로 얹힌다.
//  2. 인재 영입: 세력 수장·간부가 처지별 인재(낙방 서생·몰락 무장·파문 고수·은거 기인·장인·독술사)를 찾아가거나,
//     다른 세력 사람을 빼온다(들키면 원한). 객경·호법·총관·군사·당주로 앉히고 녹봉과 대우를 흥정한다.
//     앉힌 사람은 rapport.js 기억에 남고, 해마다 녹봉이 나가며 공·불만·다른 곳의 초빙·배신이 이어진다.
//  3. 내가 초빙받는 쪽: 객경 초빙 서신(life.js postsYear·invitations)에 대우 흥정(녹봉을 올려 달라·조건을 건다·사양)을 붙인다.
//  웹 자료: 식객의 세 등급(전사·행사·대사)과 풍훤의 「장협가」(대우를 올려 달라는 노래), 삼고초려, 사천당가의 독·기관(docs/p33-talent.md 참고 자료).
(function (G) {
const LIFE = G.LIFE; if (!LIFE || !LIFE.WAR) return;
const W = LIFE.WAR, I = () => LIFE._in;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const J = (w, p) => I().J(w, p);
const RC = LIFE.RC = { stats: { sage: 0, visit: 0, sageGot: 0, sageLost: 0, wits: 0, witsWin: 0, foeSage: 0, offer: 0, hire: {}, refuse: 0, poach: 0, poachCaught: 0, merit: 0, lure: 0, keep: 0, leave: 0, betray: 0, unpaid: 0, guest: 0, haggle: 0, haggleOk: 0, cond: 0, guestNo: 0 } };
for (const a of ['삼고초려', '인재를 모으다', '빼 온 인재']) if (LIFE.ACHS && !LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);
const say = (P, t, c) => I().say(P, t, c || 'act', P.month);
const st = () => RC.stats;
const rcOf = P => P.rc || (P.rc = { sages: null, staff: [], pursue: null, lastOffer: -9 });
function* ask(P, title, text, opts, auto, who) {
  let ch = auto;
  if (!P.auto) { ch = yield { ask: title, text, month: P.month, who, npc: who, options: opts.map(o => [o[0], o[1] || '', 'fore']) }; if (!Number.isInteger(ch) || !opts[ch]) ch = 0; }
  say(P, text, 'act'); say(P, `▸ ${opts[ch][0]}`, 'pick'); return ch;
}
const note = (P, n, t) => { if (LIFE.RP && LIFE.RP.note) LIFE.RP.note(P, n, 'event', { t }); };
const pung = P => (P.apt && P.apt.풍모) || 50;
const zhi = P => I().baseOf ? I().baseOf(P, '지략') : 50;
const good = P => (P.align || 0) >= 0;

// ---------- 1. 이름난 군사 ----------
const SAGE_A = ['묵린', '청람', '운중', '야학', '백우', '현기', '송풍', '도원', '석담', '취옹', '와송', '한산', '금낭', '귀곡', '소요', '철필'];
const SAGE_B = ['선생', '거사', '처사', '서생', '노인', '수재'];
const SPECS = ['화공', '수공', '이간', '진법', '기관', '병참'];
const SPEC_T = { 화공: '바람과 불을 읽는다', 수공: '물길을 다룬다. 둑 하나로 성을 잠근다', 이간: '사람 사이를 벌린다', 진법: '진을 펼치고 진을 깬다', 기관: '기관과 함정에 밝다', 병참: '군량과 길을 셈한다' };
// 바라는 것: 찾아갔을 때 마지막 걸음의 조건
const WANTS = {
  명분: { t: '"칼을 드는 까닭이 무엇이오? 백성을 위한 칼이 아니면 나는 돕지 않소."', ok: P => (P.align || 0) >= 20, how: '성향이 바르면(선 20 이상) 받아들인다' },
  은자: { t: '"세상 사람들은 내 머리를 비싸다고들 하오. 그대는 얼마로 보시오?"', ok: null, how: '해마다 녹봉을 크게 쳐 준다' },
  책: { t: '"내 평생 보고 싶은 책이 하나 있소. 『육도비전』 사본이 낙양 어느 서고에 있다 하오."', ok: null, how: '고서를 구해 온다(은자)' },
  복수: { t: '"나를 내쫓고 내 스승을 죽인 자들이 있소. 그들을 꺾어 준다면 이 몸을 맡기겠소."', ok: null, how: '그 세력을 치겠다고 약조한다' },
  자유: { t: '"벼슬도 자리도 싫소. 싸움이 있을 때만 부르시오. 끝나면 나는 산으로 돌아가오."', ok: null, how: '직함 없이 싸움에만 부른다(녹봉이 적다)' },
  인정: { t: '"나를 군사라 부르는 것으로는 모자라오. 모든 장수 앞에서 내 말이 곧 그대의 말이라 하시오."', ok: null, how: '모든 장수 앞에서 군사에게 전권을 준다(장수들이 불만)' },
};
RC.sages = function (P) {
  const R = rcOf(P); if (R.sages) return R.sages;
  const i = I(), n = 4 + Math.floor(P.R() * 3), used = new Set(), places = Object.keys(G.PLACES2 || {}).filter(k => ['산', '진', '촌', '성'].includes((G.PLACES2[k] || {}).t));
  R.sages = []; const off = Math.floor(P.R() * SPECS.length);
  for (let k = 0; k < n; k++) {
    let a; do a = pk(P, SAGE_A); while (used.has(a) && used.size < SAGE_A.length); used.add(a);
    const nick = a + pk(P, SAGE_B), spec = SPECS[(k + off) % SPECS.length];
    const np = i.makeNpc(P, '이름난 책사', [-4, -2], { band: [0, 3] }); np.sage = 1; np.sk = k + 1; np.spec = spec; np.zhi = Math.round(80 + P.R() * 15); np.epithet = nick;
    np.want = pk(P, Object.keys(WANTS)); np.align = pk(P, [40, 20, 0, -20, -40]); np.home = pk(P, places) || P.place;
    // 넷에 하나꼴은 이미 어느 세력의 군사다
    if (P.R() < 0.3) { const fl = (G.FACTIONS || []).filter(f => (f.prestige || 1) >= 2 && f.t !== '관' && i.factionAlive(P, f.id)); if (fl.length) np.fid = pk(P, fl).id; }
    R.sages.push(np);
  }
  return R.sages;
};
const sageName = s => `「${s.epithet}」 ${s.name}`;
const freeSages = P => RC.sages(P).filter(s => s.alive !== false && !s.fid && !s.mine);
// 원정 시작: 저쪽 세력에 이름난 군사가 붙어 있으면 그가 계책을 짠다
RC.begin = function (P, X) {
  if (!X.o.fid || X.o.short) return;
  const s = RC.sages(P).find(x => x.fid === X.o.fid && x.alive !== false);
  if (!s) return;
  X.foe.sage = s; X.foe.strat = true; X.foe.cunning = true; st().foeSage++;
};
// 지략 대결: 척후 뒤, 양쪽 군사가 서로의 수를 읽는다
RC.wits = function (P, X) {
  const s = X.foe.sage; if (!s) return;
  st().wits++;
  const mz = X.strat ? X.strat.zhi + (X.strat.sage ? 5 : 0) : zhi(P);
  const win = P.R() < clamp(0.5 + (mz - s.zhi) / 80, 0.15, 0.85);
  const me = X.strat ? (X.strat.self ? '나' : `군사 ${X.strat.name}`) : '나';
  if (win) { st().witsWin++; X.B.mom += 15; X.B.read = Math.max(X.B.read, 2); X.foe.sage = Object.assign({}, s, { spec: null }); s.respect = (s.respect || 0) + 1;
    X.log(`저쪽 진에는 ${J(sageName(s), '이가')} 있었다. ${SPEC_T[s.spec]}는 사람이다. 사흘 밤 동안 ${J(me, '과와')} 그가 서로의 수를 지웠다. 나흘째 새벽, 저쪽이 파 둔 ${s.spec === '수공' ? '둑' : s.spec === '화공' ? '불길' : s.spec === '기관' ? '함정' : '계책'}이 거꾸로 저쪽을 덮쳤다. 멀리서 그가 우리 진을 향해 허리를 숙이는 것이 보였다.`, 'big'); }
  else { X.B.mom -= 12; X.me.mor -= 6;
    X.log(`저쪽 진에는 ${J(sageName(s), '이가')} 있었다. ${J(me, '이가')} 짠 수는 번번이 한 걸음씩 늦었다. 우리가 길을 바꾸면 그 길 끝에 저쪽이 먼저 와 있었다.`, 'ng'); }
};

// 삼고초려: 해마다 한 걸음. 소문 → 첫 걸음(출타) → 둘째 걸음(시험) → 셋째 걸음(조건)
function* visit(P) {
  const i = I(), R = rcOf(P), s = R.pursue && RC.sages(P).find(x => x.sk === R.pursue.sk);
  if (!s || s.alive === false) { R.pursue = null; return; }
  st().visit++;
  const v = R.pursue; v.n = (v.n || 0) + 1; v.y = P.year;
  const where = (G.PLACES2[s.home] || {}).n || '산골';
  // 늦게 오면 다른 세력이 먼저 데려간다
  if (s.fid) { say(P, `${where}의 초막은 비어 있었다. 이웃 늙은이가 말했다. "달포 전에 ${i.facDef(s.fid).n}에서 수레를 보내 모셔 갔소." 늦었다.`, 'ng'); st().sageLost++; R.pursue = null; return; }
  if (v.n === 1 && !s.respect) {
    const ch = yield* ask(P, '첫 걸음', `${where}까지 사흘 길을 갔다. 대나무 울타리 너머 초막에서 동자가 나왔다. "선생께서는 벗을 찾아 나가셨습니다. 언제 오실지는 모릅니다."`, [['문 앞에서 사흘을 기다린다', '돌아오면 만날 수도 있다. 그사이 할 일을 놓친다'], ['서찰을 남기고 돌아간다', '다음 해에 다시 온다'], ['그만둔다', '헛걸음은 한 번으로 족하다']], 1, s);
    if (ch === 2) { R.pursue = null; say(P, '말머리를 돌렸다.', 'muted'); return; }
    if (ch === 0 && P.R() < 0.35) { v.n = 2; say(P, `사흘째 저녁, 나귀를 탄 사내가 울타리 앞에 내렸다. ${LIFE._in.ESS(sageName(s))}. 그는 나를 한참 보더니 "밥이나 먹고 가시오" 하고 들어갔다.`, 'ok'); }
    else say(P, ch === 0 ? '사흘을 기다렸지만 그는 돌아오지 않았다. 동자에게 이름을 남기고 돌아섰다.' : '서찰에 찾아온 까닭을 적어 동자에게 맡겼다.', 'muted');
    return;
  }
  if (v.n <= 2 && !v.tested) {
    v.tested = 1;
    // 시험: 세 갈래 답 가운데 그의 성향·바라는 것에 맞는 답이 있다. 지략으로도 뚫는다
    const ansGood = s.align >= 0 ? 0 : 1;
    const ch = yield* ask(P, '둘째 걸음', `${J(sageName(s), '은는')} 바둑판을 앞에 두고 앉아 있었다. "그대가 천하를 얻으면 무엇을 하겠소?" 돌 하나를 놓으며 물었다.`, [['"칼 아래 우는 사람이 없게 하겠소."', '바른 뜻'], ['"나를 따른 자들이 배부르게 하겠소."', '내 사람을 먼저'], ['판 위의 돌로 답한다', '지략. 말보다 수로 보인다']], s.align >= 0 ? 0 : zhi(P) >= 65 ? 2 : 1, s);
    const ok = ch === 2 ? i.check(P, '지략', 60 + (s.zhi - 80), 0, '바둑').ok : ch === ansGood;
    if (ok) { v.pass = 1; say(P, ch === 2 ? `백 수 만에 그가 돌을 던졌다. "판을 넓게 보는군." 처음으로 웃었다.` : `그는 오래 말이 없다가 고개를 끄덕였다. "다시 오시오. 그때 내 뜻을 말하리다."`, 'ok'); }
    else say(P, ch === 2 ? `그는 내 대마를 잡고 판을 쓸었다. "아직 이르오."` : `"그 말이라면 다른 사람도 하오." 그는 문을 닫았다.`, 'ng');
    if (!ok && P.R() < 0.5) { say(P, `${J(s.name, '은는')} 이후로 문을 열어 주지 않았다.`, 'muted'); R.pursue = null; }
    return;
  }
  // 셋째 걸음: 조건
  const w = WANTS[s.want], C = i.commandOf(P);
  const opts = [['조건을 받아들인다', w.how], ['다른 대우를 내건다', '풍모. 마음이 움직이면 조건 없이도 온다'], ['물러난다', '이번에는 인연이 아니다']];
  const okNow = w.ok ? w.ok(P) : true;
  const fee = Math.round(60 + (P.force ? P.force.men || 50 : 50) * 0.8);
  const ch = yield* ask(P, '셋째 걸음', `세 번째 찾아갔다. ${J(sageName(s), '이가')} 이번에는 문 앞까지 나와 있었다. ${w.t}`, opts, okNow ? 0 : pung(P) >= 55 ? 1 : 2, s);
  if (ch === 2) { R.pursue = null; say(P, '고개를 숙이고 물러났다. 그는 끝내 산을 나오지 않았다.', 'muted'); return; }
  let got = false;
  if (ch === 1) got = i.check(P, '풍모', 65, (s.respect ? 10 : 0) + (v.pass ? 5 : 0), '초빙').ok;
  else if (!okNow) { say(P, `"그대 이름 뒤에 붙은 소문을 들었소." 그는 고개를 저었다.`, 'ng'); }
  else {
    got = true;
    if (s.want === '은자') { s.pay = 3; } else if (s.want === '책') { const c = 150; if (W.purse(P) >= c) { W.pay(P, c); say(P, `낙양 서고를 뒤져 『육도비전』 사본을 은자 ${i.money(c)}에 샀다.`, 'muted'); } else { got = false; say(P, '책값을 마련하지 못했다.', 'ng'); } }
    else if (s.want === '복수') { const tf = (G.FACTIONS || []).find(f => (f.prestige || 1) >= 2 && i.factionAlive(P, f.id) && !(P.member && P.member.fid === f.id)); if (tf) { P.rc.vow = { fid: tf.id, y: P.year }; say(P, `${J(tf.n, '을를')} 꺾어 주겠다고 약조했다.`, 'muted'); } }
    else if (s.want === '자유') s.pay = 0.5;
    else if (s.want === '인정') { for (const b of (P.bonds || []).filter(b => (b.rels || []).includes('수하') && b !== s)) b.bond = Math.max(0, (b.bond || 0) - 4); s.pay = 1.5; }
  }
  if (!got) { if (ch === 1) say(P, '그는 끝내 고개를 끄덕이지 않았다.', 'ng'); R.pursue = null; return; }
  hireSage(P, s, C);
}
function hireSage(P, s, C) {
  const i = I(), R = rcOf(P);
  s.mine = 1; i.meet(P, s, '군사'); s.bond = Math.max(s.bond || 0, 45); P.flags.stratId = s.id;
  if (!(s.rels || []).includes('수하')) s.rels.push('수하');
  R.staff.push({ id: s.id, post: '군사', pay: Math.round(80 * (s.pay || 1)), y: P.year, type: 'sage' });
  R.pursue = null; st().sageGot++; note(P, s, '삼고초려');
  say(P, `${J(sageName(s), '이가')} 짐 보따리 하나를 들고 산을 내려왔다. ${C ? `${C.name}의 ` : ''}군사가 되었다. ${SPEC_T[s.spec]}. 그가 처음 한 말은 지도를 다시 그리자는 것이었다.`, 'big');
  P.events.push(`${P.age}세에 ${J(sageName(s), '을를')} 군사로 모셨다`); if (i.addAch) i.addAch(P, '삼고초려');
}

// ---------- 2. 인재 영입 ----------
const KINDS = {
  서생: { role: '낙방한 서생', band: [0, 1], posts: ['군사', '총관'], why: '과거에 세 번 떨어졌다. 고향에 돌아갈 낯이 없어 주막에서 남의 편지를 대신 써 주며 산다. 셈이 빠르고 병서를 줄줄 왼다는 말이 돈다.', pay: 20, zhi: [55, 78], spec: ['병참', '이간', '화공'] },
  무장: { role: '몰락한 무장', band: [-2, -1], posts: ['당주', '호법'], why: '변방 위소의 백호였는데 상관의 죄를 뒤집어쓰고 쫓겨났다. 철갑을 입고 싸우는 법과 진 치는 법을 안다.', pay: 35, craft: '무장' },
  파문: { role: '파문당한 고수', band: [-1, 0], posts: ['호법', '객경'], why: '사문의 어른과 다투고 무공을 반쯤 폐당한 채 쫓겨났다. 그래도 칼끝은 아직 살아 있다. 옛 사문이 그를 쫓는다는 말도 있다.', pay: 50, risk: 1 },
  기인: { role: '은거 기인', band: [0, 1], posts: ['객경'], why: '산중에 숨어 진법과 기관을 궁리하며 산다. 세상 일에 관심이 없다고 하나, 재주를 알아주는 사람을 기다린다는 말도 있다.', pay: 60, hard: 1, craft: () => null, spec: ['진법', '기관'] },
  기관: { role: '기관 장인', band: [-4, -3], posts: ['장인'], why: '장원의 담장과 산문의 돌계단에 기관을 묻는 장인 집안의 막내다. 일감이 끊겨 연장을 팔 지경이다.', pay: 15, craft: '기관', nomartial: 1 },
  화약: { role: '화약 장인', band: [-4, -3], posts: ['장인'], why: '불꽃놀이를 만들던 집안이다. 관부 화약고에서 일하다 폭발 사고를 내고 쫓겨났다. 벽력탄을 만들 줄 안다.', pay: 15, craft: '화약', nomartial: 1 },
  독술: { role: '떠돌이 독술사', band: [-2, -1], posts: ['장인', '객경'], why: '독문에서 나왔다는 사람이다. 손톱 밑이 검다. 해독도 독도 다룬다. 정파 사람들은 이름만 들어도 얼굴을 찡그린다.', pay: 30, craft: '독', evil: 1 },
  진법: { role: '진법에 밝은 도사', band: [-2, 0], posts: ['객경', '군사'], why: '도관에서 진법을 익혔다. 깃발 몇 개로 연무장을 미로로 만든다는 소문이 돈다.', pay: 30, craft: '진법', zhi: [60, 75], spec: ['진법'] },
};
const POST_T = { 군사: '군사', 총관: '총관', 당주: '당주', 호법: '호법', 객경: '객경', 장인: '장인' };
// 대우 셋(식객의 전사·행사·대사를 본뜸): 녹봉 배율, 정(충성) 시작값
const TREAT = [['말석에 둔다', 0.6, 25, '밥과 잠자리만'], ['상객으로 대한다', 1, 40, '녹봉과 따로 쓰는 방'], ['귀빈으로 모신다', 1.6, 55, '수레와 시종, 큰 녹봉']];
const canRecruit = P => { const i = I(); return !!(i.commandOf && i.commandOf(P)) || !!(P.member && (P.member.rank || 0) >= 3 && !['객경', '속가', '고용'].includes(P.member.kind)); };
RC.offers = function (P) {
  const i = I(), R = rcOf(P), out = []; if (P.age < 22 || !P.alive) return out;
  const C = i.commandOf && i.commandOf(P);
  // 이름난 군사 소문 / 이어지는 걸음
  if (C && R.pursue && P.year > (R.pursue.y ?? -9)) { const s = RC.sages(P).find(x => x.sk === R.pursue.sk); if (s) out.push({ n: `${J(sageName(s), '을를')} 다시 찾아간다`, hint: `${['첫', '두', '세'][Math.min(2, R.pursue.n || 0)]} 번째 걸음. ${SPEC_T[s.spec]}는 사람이다`, go: function* () { yield* visit(P); } }); }
  else if (C && !R.pursue && !(P.flags.stratId != null && RC.sages(P).some(s => s.id === P.flags.stratId)) && P.year - (R.sageY ?? -9) >= 3) {
    const fs = freeSages(P); if (fs.length && P.R() < 0.5) { const s = pk(P, fs); R.sageY = P.year; out.push({ n: `「${s.epithet}」라는 기재를 찾아간다`, hint: `${(G.PLACES2[s.home] || {}).n || '산골'}에 숨어 산다는 책사. ${SPEC_T[s.spec]}. 쉽게 나오지 않는다는 말이 있다`, go: function* () { R.pursue = { sk: s.sk, n: 0, y: P.year - 1 }; st().sage++; say(P, `「${s.epithet}」의 소문을 처음 들은 것은 객잔에서였다. ${SPEC_T[s.spec]}고 했다. 그 길로 짐을 꾸렸다.`, 'act'); yield* visit(P); } }); }
  }
  // 인재: 두 해에 한 번
  if (canRecruit(P) && P.year - R.lastOffer >= 2 && (R.staff || []).length < 6 && P.R() < 0.6) {
    const ks = Object.keys(KINDS).filter(k => !(KINDS[k].evil && good(P) && P.R() < 0.6));
    const k = pk(P, ks);
    out.push({ n: `${KINDS[k].role}의 소문을 듣고 찾아간다`, hint: `${KINDS[k].posts.map(x => POST_T[x]).join('·')}로 앉힐 만한 사람이라 한다`, go: function* () { R.lastOffer = P.year; yield* recruit(P, k); } });
    // 빼 오기: 다른 세력의 인재
    if (C && P.R() < 0.35) { const fl = (G.FACTIONS || []).filter(f => i.factionAlive(P, f.id) && f.t !== '관' && !(P.member && P.member.fid === f.id) && (f.prestige || 1) >= 1); if (fl.length) { const f = pk(P, fl); out.push({ n: `${f.n}의 사람을 빼 온다`, hint: `${f.n}에서 푸대접받는 당주가 있다고 한다. 들키면 ${LIFE._in.J(f.n, '과와')} 척진다`, go: function* () { R.lastOffer = P.year; yield* poach(P, f); } }); } }
  }
  return out;
};
function mkTalent(P, k) {
  const i = I(), K = KINDS[k];
  const n = i.makeNpc(P, K.role, K.band, K.nomartial ? { band: [0, 1] } : {});
  if (K.zhi) n.zhi = Math.round(K.zhi[0] + P.R() * (K.zhi[1] - K.zhi[0]));
  if (K.spec) n.spec = pk(P, K.spec);
  n.talent = k; n.craft = typeof K.craft === 'string' ? K.craft : k === '기인' ? n.spec : null;
  if (K.risk) n.hunted = 1;
  return n;
}
function* recruit(P, k) {
  const i = I(), K = KINDS[k], n = mkTalent(P, k), C = i.commandOf && i.commandOf(P);
  st().offer++;
  const who = C ? C.name : (P.member && i.facDef(P.member.fid).n) || '우리';
  const opts = K.posts.map(p => [`${J(POST_T[p], '으로')} ${p === '장인' ? '들인다' : '앉히겠다고 청한다'}`, postHint(p, n)]);
  opts.push(['재주부터 시험해 본다', `${n.zhi ? '지략' : n.craft ? '솜씨' : '무공'}을 본다. 마음에 들면 녹봉을 덜 줘도 된다`], ['그냥 돌아온다', '']);
  const auto = K.hard && pung(P) < 55 ? opts.length - 1 : 0;
  const ch = yield* ask(P, '인재', `${K.role} ${J(n.name, '을를')} 만났다. ${K.why}`, opts, auto, n);
  if (ch === opts.length - 1) { say(P, '말 몇 마디만 나누고 돌아왔다.', 'muted'); return; }
  let post = K.posts[0], discount = 1;
  if (ch === opts.length - 2) {
    const r = n.zhi ? P.R() < n.zhi / 100 : P.R() < 0.7;
    if (!r) { say(P, `${J(n.name, '은는')} 시험을 받는 것이 불쾌했던 모양이다. "나를 못 믿는 곳에서는 일하지 않소."`, 'ng'); st().refuse++; return; }
    discount = 0.7; say(P, n.zhi ? `병서 한 대목을 물었다. 막힘이 없었다. 지도 위에 길 셋을 긋는데 내가 생각지 못한 길이 하나 있었다.` : n.craft ? '솜씨를 보여 달라 했다. 그는 마당 한쪽에서 반나절 만에 작은 기관 상자를 짜 보였다.' : '목검을 쥐여 주었다. 세 합 만에 그가 내 소매를 갈랐다.', 'ok');
  } else post = K.posts[ch];
  // 대우 흥정
  const tch = yield* ask(P, '대우', `${J(n.name, '이가')} 물었다. "${who}에서 나를 어떻게 대하시겠소?"`, TREAT.map(t => [t[0], `${t[3]}. 한 해 ${i.money(Math.round(K.pay * t[1] * discount))}`]), K.hard ? 2 : 1, n);
  const T = TREAT[tch];
  const need = K.hard ? 55 + (tch === 2 ? -12 : tch === 0 ? 15 : 0) : 35 + (tch === 0 ? 15 : tch === 2 ? -12 : 0);
  const r = i.check(P, '풍모', need, (P.force ? 5 : 0) + i.stageOf(P.fame || 0) * 3, '영입');
  if (!r.ok) { st().refuse++; say(P, tch === 0 ? `"말석이라." 그는 피식 웃고 일어섰다.` : `그는 생각해 보겠다고 했다. 다시 기별은 오지 않았다.`, 'ng'); return; }
  hire(P, n, post, Math.round(K.pay * T[1] * discount), T[2]);
}
function postHint(p, n) {
  return { 군사: `원정에서 계책을 짠다${n.spec ? `(장기: ${n.spec})` : ''}`, 총관: '곳간과 보급을 맡는다. 해마다 군량·은자가 조금 는다', 당주: '무리를 맡는다. 사람이 는다', 호법: '진 앞의 겨룸에 나선다', 객경: '이름과 무공을 빌린다. 진 앞의 겨룸에 나선다', 장인: `${n.craft === '기관' ? '본거지에 기관을 짓는다' : n.craft === '화약' ? '화탄을 만든다' : n.craft === '독' ? '독 무기를 만든다' : n.craft === '무장' ? '철갑을 더 두껍게 짓는다' : '솜씨를 빌린다'}` }[p] || '';
}
function hire(P, n, post, pay, loyal) {
  const i = I(), R = rcOf(P), C = i.commandOf && i.commandOf(P);
  i.meet(P, n, post === '호법' || post === '객경' ? '호법' : '수하'); n.bond = Math.max(n.bond || 0, loyal); n.post = post;
  R.staff.push({ id: n.id, post, pay, y: P.year, type: n.talent || 'sage', craft: n.craft || null });
  st().hire[post] = (st().hire[post] || 0) + 1; note(P, n, `${LIFE._in.J(post, '으로')} 들임`);
  if (post === '군사' && P.flags.stratId == null) P.flags.stratId = n.id;
  if (post === '당주' && P.force && i.gainMen) i.gainMen(P, Math.max(3, Math.round((P.force.men || 30) * 0.06)), `${J(n.name, '을를')} 따라온 이들 가운데`);
  if (!C && P.member) { P.merit = (P.merit || 0) + 8; i.repAdd(P, P.member.fid, 5); }
  say(P, `${J(n.name, '이가')} ${C ? C.name : i.facDef(P.member.fid).n}의 ${J(post, '이가')} 되었다. 한 해 녹봉 ${i.money(pay)}.`, 'ok');
  if (R.staff.length >= 4 && i.addAch) i.addAch(P, '인재를 모으다');
  if (n.hunted) P.flags.harbor = (P.flags.harbor || 0) + 1;
}
function* poach(P, f) {
  const i = I(), n = i.makeNpc(P, `${f.n}의 당주`, [-1, 0]); n.org = f.n; n.fid = f.id; n.talent = '빼옴';
  st().poach++;
  const ch = yield* ask(P, '빼 오기', `${f.n}의 ${J(n.name, '이가')} 술자리에서 푸념을 했다고 한다. 공을 세워도 윗선이 가로채고, 녹봉은 세 해째 그대로라고. 밤에 사람을 넣어 만나 보기로 했다.`, [['녹봉을 두 배로 주겠다고 한다', '은자로 마음을 산다'], ['그의 공을 알아주겠다고 한다', '풍모. 들킬 위험이 적다'], ['그만둔다', '']], pung(P) >= 55 ? 1 : 0, n);
  if (ch === 2) return;
  const r = ch === 0 ? { ok: P.R() < 0.6 } : i.check(P, '풍모', 55, 0, '빼 오기');
  const caught = P.R() < (r.ok ? 0.15 : 0.45) + (ch === 0 ? 0.1 : 0);
  if (caught) { st().poachCaught++; i.repAdd(P, f.id, -30); say(P, `${f.n}에서 이 일을 알았다. "남의 집 기둥을 뽑아 가려 하다니." ${J(f.n, '은는')} 이 일을 잊지 않을 것이다.`, 'ng'); }
  if (!r.ok) { say(P, `${J(n.name, '은는')} 끝내 고개를 저었다. "그래도 내 사문이오."`, 'ng'); return; }
  n.fid = null; n.org = null;
  hire(P, n, '당주', ch === 0 ? 70 : 40, ch === 0 ? 30 : 45); if (i.addAch) i.addAch(P, '빼 온 인재');
}

// 해마다: 녹봉, 공, 다른 곳의 초빙, 배신
RC.year = function* (P) {
  const i = I(), R = P.rc; if (!R || !R.staff || !R.staff.length || !P.alive) return;
  const live = R.staff.filter(s => { const b = (P.bonds || []).find(x => x.id === s.id); return b && b.alive !== false && !b.captive; });
  R.staff = live;
  if (!live.length) return;
  // 녹봉: 수장이면 곳간·내 돈에서. 간부가 들인 사람은 사문이 준다
  const C = i.commandOf && i.commandOf(P);
  if (C) { const sum = live.reduce((a, s) => a + s.pay, 0), paid = W.pay(P, sum);
    if (paid < sum) { st().unpaid++; for (const s of live) { const b = P.bonds.find(x => x.id === s.id); b.bond = Math.max(0, (b.bond || 0) - 10); } say(P, `곳간이 비어 인재들에게 줄 녹봉 ${i.money(sum - paid)}이 밀렸다. 다들 말이 없어졌다.`, 'ng'); } }
  // 총관: 곳간과 보급을 맡아 조금씩 불린다
  for (const s of live.filter(x => x.post === '총관')) { const sp = W.store(P); sp.식 += 6; if (P.force) P.force.treasury = (P.force.treasury || 0) + 15; }
  if (P.R() > 0.4) return;
  const s = pk(P, live), b = P.bonds.find(x => x.id === s.id);
  // 배신: 정이 바닥이면
  if ((b.bond || 0) < 30 && P.R() < ((b.bond || 0) < 20 ? 0.6 : 0.25)) {
    st().betray++; R.staff = R.staff.filter(x => x !== s); b.rels = (b.rels || []).filter(r => !['수하', '호법', '군사'].includes(r)); if (!b.rels.includes('원수')) b.rels.push('원수');
    if (P.flags.stratId === b.id) P.flags.stratId = null;
    const lost = P.force ? Math.round((P.force.treasury || 0) * 0.15) : 0; if (lost) P.force.treasury -= lost;
    if (b.sage || s.post === '군사') { const fl = (G.FACTIONS || []).filter(f => (f.prestige || 1) >= 2 && i.factionAlive(P, f.id)); if (fl.length) { b.fid = pk(P, fl).id; b.mine = 0; } }
    say(P, `${J(b.name, '이가')} 밤사이 사라졌다. ${lost ? `곳간 은자 ${i.money(lost)}과 함께였다. ` : ''}${b.fid ? `얼마 뒤 ${i.facDef(b.fid).n}의 진에서 그를 보았다는 말이 들렸다.` : '어디로 갔는지는 아무도 모른다.'}`, 'ng');
    note(P, b, '배신하고 떠남'); return;
  }
  // 다른 곳의 초빙 제의
  if (!(s.lureY && P.year - s.lureY < 6) && P.R() < 0.3) { // 한 사람에게 여섯 해에 한 번까지
    s.lureY = P.year; st().lure++;
    const fl = (G.FACTIONS || []).filter(f => i.factionAlive(P, f.id) && (f.prestige || 1) >= 2 && !(P.member && P.member.fid === f.id)); if (!fl.length) return;
    const f = pk(P, fl);
    const ch = yield* ask(P, '다른 곳의 초빙', `${J(b.name, '이가')} 찾아왔다. ${f.n}에서 녹봉을 두 배로 주겠다는 서신이 왔다고 한다. "어찌하면 좋겠소?" 그의 눈은 내 대답을 재고 있었다.`, [['녹봉을 올려 붙잡는다', `한 해 ${i.money(Math.round(s.pay * 0.5))} 더`], ['함께한 날을 말하며 붙잡는다', `풍모. 정이 깊으면 남는다`], ['가라고 한다', '좋은 길이면 막지 않는다']], (b.bond || 0) >= 50 ? 1 : 0, b);
    if (ch === 0) { s.pay = Math.round(s.pay * 1.5); b.bond = (b.bond || 0) + 8; st().keep++; say(P, `녹봉을 올려 주었다. 그는 서신을 그 자리에서 찢었다.`, 'ok'); note(P, b, '녹봉을 올려 붙잡음'); }
    else if (ch === 1) { const r = i.check(P, '풍모', 60 - Math.max(0, (b.bond || 0) - 40) / 2, 0, '붙잡기'); if (r.ok) { b.bond = (b.bond || 0) + 12; st().keep++; say(P, `"그래, 그 겨울 이야기를 하면 내가 뭐라 하겠소." 그는 웃으며 남았다.`, 'ok'); note(P, b, '정으로 붙잡음'); } else { leave(P, R, s, b, f); } }
    else leave(P, R, s, b, f);
    return;
  }
  // 공
  st().merit++; b.bond = (b.bond || 0) + 4;
  const post = s.post;
  if (post === '총관' && P.force) { const g = Math.round(40 + (P.force.men || 30)); P.force.treasury = (P.force.treasury || 0) + g; say(P, `총관 ${J(b.name, '이가')} 장부를 뒤져 새던 돈을 막았다. 곳간에 은자 ${i.money(g)}이 늘었다.`, 'ok'); }
  else if (post === '당주' && P.force && i.gainMen) i.gainMen(P, 3 + Math.floor(P.R() * 5), `당주 ${J(b.name, '이가')} 데려온 이들 가운데`);
  else if (post === '호법' || post === '객경') { i.addFame(P, 2000, 'fame'); say(P, `${J(b.name, '이가')} 산문 앞에 시비를 걸러 온 자를 혼자 돌려보냈다. 소문이 났다.`, 'ok'); }
  else if (post === '군사') { W.host(P).mom = (W.host(P).mom || 0) + 8; say(P, `군사 ${J(b.name, '이가')} 한 해 동안 이웃 세력의 길과 곳간을 그린 지도를 내밀었다. 다음 싸움은 한 걸음 앞서 시작한다.`, 'ok'); }
  else if (post === '장인') { const a = W.A && W.A.arsOf(P); if (a && s.craft === '화약') { a.화탄 = (a.화탄 || 0) + 3; say(P, `화약 장인 ${J(b.name, '이가')} 남는 숯으로 화탄 세 상자를 더 만들어 두었다.`, 'ok'); } else if (a && s.craft === '독') { W.host(P).antidote = (W.host(P).antidote || 0) + 5; say(P, `독술사 ${J(b.name, '이가')} 해독약 다섯 첩을 지어 곳간에 넣었다.`, 'ok'); } else say(P, `장인 ${J(b.name, '이가')} 망루의 낡은 기관을 손보았다.`, 'muted'); }
  note(P, b, '공을 세움');
  // 파문 고수를 들였으면 옛 사문이 찾아온다
  if (b.hunted && P.R() < 0.3) say(P, `${b.name}의 옛 사문에서 사람이 와 그를 내놓으라 했다. 돌려보냈지만 앙금이 남았다.`, 'muted');
};
function leave(P, R, s, b, f) { st().leave++; R.staff = R.staff.filter(x => x !== s); if (P.flags.stratId === b.id) P.flags.stratId = null; b.rels = (b.rels || []).filter(r => !['수하', '호법', '군사'].includes(r)); if (!b.rels.includes('벗')) b.rels.push('벗'); b.fid = f.id; b.org = f.n; say(P, `${J(b.name, '은는')} ${J(f.n, '으로')} 떠났다. 떠나는 날 술 한 병을 놓고 갔다.`, 'muted'); note(P, b, `${J(f.n, '으로')} 떠남`); }

// ---------- 3. 내가 초빙받는 쪽: 대우 흥정 ----------
// accept(how, pay): 받아들일 때 부른다(겸직이면 addPost, 무소속이면 join). pay는 녹봉 배율
RC.guestOffer = function* (P, f, accept, me) {
  const i = I(); st().guest++;
  const lines = [`${f.n}에서 객경으로 모시겠다는 서신이 왔다.${me ? ` ${me.n} 사람인 줄 알고도 청한다.` : ''} 해마다 녹봉이 나오고, 일이 생기면 부른다.`,
    `${f.n}의 총관이 직접 찾아왔다. 비단 두 필과 서신을 내밀었다. 객경 자리를 비워 두었다고 한다.${me ? ` ${me.n}의 일은 알고 있다고 했다.` : ''}`];
  const opts = [['그대로 받아들인다', '보통 녹봉'], ['녹봉과 대우를 더 청한다', '풍모. 통하면 녹봉이 늘고, 안 통하면 없던 일이 된다'], ['조건을 건다: 사문과 맞서는 일에는 부르지 말 것', me ? '녹봉은 줄지만 두 자리가 부딪칠 일이 준다' : '녹봉이 조금 준다. 매이지 않는다'], ['사양한다', '']];
  const auto = P.auto ? (P.R() < 0.45 ? 0 : P.R() < 0.5 ? 1 : P.R() < 0.6 ? 2 : 3) : 0;
  const ch = yield* ask(P, '객경 초빙', pk(P, lines), opts, auto);
  if (ch === 3) { st().guestNo++; say(P, `${f.n}의 초빙을 정중히 사양했다.`, 'muted'); return; }
  if (ch === 1) {
    st().haggle++;
    const r = i.check(P, '풍모', 55, i.stageOf(P.fame || 0) * 4 + (P.realm || 0) * 2, '대우');
    if (r.ok) { st().haggleOk++; say(P, pk(P, [`"칼은 길어도 밥상에 생선이 없구려." 총관이 웃었다. 녹봉을 반 더 얹고 따로 거처를 내주겠다는 답이 왔다.`, `한 번 사양하자 서신이 다시 왔다. 녹봉이 더 붙고 수레를 보내 주겠다고 했다.`]), 'ok'); accept(`${f.n}의 청을 받아 상객으로 `, 1.5); return; }
    if (P.R() < 0.5) { say(P, `${f.n}에서 답이 끊겼다. 값을 너무 높게 불렀던 모양이다.`, 'ng'); return; }
    say(P, '대우는 그대로라는 답이 왔다. 그래도 받아들였다.', 'muted'); accept(`${f.n}의 청을 받아 `, 1); return;
  }
  if (ch === 2) { st().cond++; (P.flags.guestCond = P.flags.guestCond || []).push(f.id); accept(`${f.n}에 조건을 걸고 `, 0.8); return; }
  accept(`${f.n}의 청을 받아 `, 1);
};
RC.condOk = (P, fid) => (P.flags.guestCond || []).includes(fid);

// ---------- 화면: 세력 탭의 인재 ----------
const baseHtml = W.html;
W.html = function (P, esc) {
  const h0 = baseHtml(P, esc); if (!h0) return h0;
  const R = P.rc; if (!R || !R.staff || !R.staff.length) return h0 + (R && R.pursue ? `<div class="h5">인재</div><div class="kv"><span>찾아가는 중</span><b>${esc ? esc(sageName(RC.sages(P).find(s => s.sk === R.pursue.sk) || { epithet: '?', name: '' })) : ''}</b></div>` : '');
  const rows = R.staff.map(s => { const b = (P.bonds || []).find(x => x.id === s.id); if (!b) return ''; const e = esc || (x => x); return `<span>${e(s.post)}</span><b>${e(b.epithet ? `「${b.epithet}」 ` : '')}${e(b.name)}<small style="display:block;color:var(--ink3)">${b.spec ? `장기 ${e(b.spec)} · ` : ''}${s.craft ? `솜씨 ${e(s.craft)} · ` : ''}녹봉 ${s.pay}냥 · 정 ${Math.round(b.bond || 0)}</small></b>`; }).join('');
  return h0 + `<div class="h5">인재</div><div class="kv">${rows}</div>`;
};
})(typeof window !== 'undefined' ? window : globalThis);
