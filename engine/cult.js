// 마교의 정세와 피의 삶(2026-12-09 사용자: 마교가 마교스럽지 않고 오락가락한다. 강자존인데 개판이다).
// 1. 정마의 형세(stance): 세계 시뮬레이션에서 읽는다. 정마대전이거나 교가 정파 문파와 싸우는 중이면 전면전, 정파 여럿과 원한이 깊으면
//    국지전(접경의 칼부림), 그 밖에는 대치. 교의 일과 교도의 행동이 이 형세를 따른다.
//    - 대치: 정파 땅을 치는 일은 외교 문제다. 허락 없이 칼을 뽑으면 형당이 다스린다. 교도가 홀로 정파 문을 두드리지 않는다.
//    - 국지전: 장로원이 정한 접경에서 칼끝만 섞고 물러난다. 목을 베어 오면 일이 커진다.
//    - 전면전: 분타 습격·정벌·사석대. 교는 앞줄이 몇이나 죽는지 세지 않는다.
// 2. 교 안의 파벌: 장로원(신중파)과 혈마전(주전파), 소교주 자리를 두고 갈리는 공자들. 아랫사람은 윗선 대주를 따라 갈린다.
// 3. 마도관: 교도의 아이들은 열 살에 마도관에 들어 다섯 해를 버틴다. 들어간 아이 가운데 걸어 나오는 것은 몇 안 된다.
// 4. 피의 일: 교를 거스른 마을을 지우는 정벌. 마공을 익힌 몸은 피 냄새에 기운이 들끓는다.
// 장르 공통 구조만 쓴다(마교 교육관·사석대·후계 다툼·주전파와 원로원은 여러 작품에 겹친다).
(function () {
const G = typeof window !== 'undefined' ? window : global, LIFE = G.LIFE;
if (!LIFE) return;
const I = () => LIFE._in;
const CU = LIFE.CULT = { stats: { stance: {}, offer: {}, gwan: 0, gwanDead: 0, grad: {}, hot: {}, heir: 0, sasuk: 0, purge: {} } };
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const isCult = f => !!(f && f.t === '마' && f.lad === 'demon');
CU.isCult = isCult;
// 교에 매인 몸. 객경·고용·속가는 교의 명을 받는 몸이 아니다
function cultOf(P) {
  const m = P.member; if (!m || ['객경', '속가'].includes(m.kind)) return null; // 교도 집에서 난 아이도 '고용'으로 적혀 있다(engine/life.js 출신 처리)
  const f = I().facDef(m.fid); return isCult(f) ? f : null;
}
CU.cultOf = cultOf;

// ---------- 1. 정마의 형세 ----------
const ST_N = { war: '전면전', skirmish: '국지전', standoff: '대치' };
CU.ST_N = ST_N;
// 교의 세계 속 모습. 아직 서지 않았거나 흩어져 숨은 교단이면 마도에서 가장 센 교단의 형세를 따른다(천마신교가 서기 전에는 광명성교)
function worldCult(P, f) {
  const w = P.world; if (!w || !f) return null;
  const x = w.F[f.id]; if (x && x.alive && x.state !== '잠적') return x;
  let best = null; for (const y of w.list) if (y.alive && y.state !== '잠적' && y.t === '마' && (y.def || {}).lad === 'demon' && (!best || y.pow > best.pow)) best = y;
  return best;
}
function topJeong(P) {
  const w = P.world; if (!w) return null;
  let best = null; for (const y of w.list) if (y.alive && y.state !== '잠적' && y.t === '정' && (y.def || {}).lad !== 'guard' && (!best || y.pow > best.pow)) best = y;
  return best;
}
const RANK = { standoff: 0, skirmish: 1, war: 2 };
CU.stance = function (P) {
  if (P._cuSt && P._cuSt.y === P.year) return P._cuSt.v;
  const i = I(), f = cultOf(P) || (P.origin && isCult(i.facDef(P.origin.f)) ? i.facDef(P.origin.f) : null);
  const era = P.era || {}, w = P.world, wf = worldCult(P, f), prev = P.flags.cuStK;
  const out = (k, foe, why) => ({ k, fid: foe ? foe.id : null, fn: foe ? foe.n : null, why });
  let v = out('standoff', null, '');
  // 세계 시뮬레이션에서 교는 늘 어딘가와 싸운다. 구파급(위상 3) 정파와 붙어야 전면전이고, 이름 있는 문파(위상 2)와의 싸움은 그 문파 접경의 국지전,
  // 군소 문파·세가를 누르는 것은 정마의 형세를 바꾸지 않는다
  const wfoe = wf && wf.war && w.F[wf.war.with] && w.F[wf.war.with].t === '정' ? w.F[wf.war.with] : null;
  if (era.label === '정마대전의 한가운데') v = out('war', topJeong(P), '정마대전');
  else if (wfoe && (wfoe.prestige || 1) >= 3) v = out('war', wfoe, '교전');
  else if (wfoe && (wfoe.prestige || 1) >= 2) v = out('skirmish', wfoe, '교전');
  else if (wf) {
    const r = x => wf.rels[x.id] ?? -65;
    const hot = w.list.filter(x => x.alive && x.state !== '잠적' && x.t === '정' && (x.def || {}).lad !== 'guard' && r(x) <= -80).sort((a, b) => r(a) - r(b));
    // 들어갈 때와 나올 때 문턱을 달리 한다: 원한이 깊은 문파 셋(또는 아주 깊은 하나)이면 국지전, 둘이 남아 있으면 이어진다
    if (hot.length >= 3 || (hot.length && r(hot[0]) <= -88) || (prev && prev.k === 'skirmish' && hot.length >= 2)) v = out('skirmish', hot[0], '접경');
  } else if (!w && era.label === '마도가 기세를 올리는 시기') v = out('skirmish', null, '접경');
  // 형세는 해마다 오락가락하지 않는다. 격해지는 것은 바로, 누그러지는 것은 그 형세가 세 해를 넘긴 뒤에
  if (prev && RANK[v.k] < RANK[prev.k] && P.year - prev.y < 3) v = { k: prev.k, fid: prev.fid, fn: prev.fn, why: prev.why };
  if (!prev || prev.k !== v.k) P.flags.cuStK = Object.assign({ y: P.year }, v);
  P._cuSt = { y: P.year, v };
  return v;
};
// 교도가 홀로 정파 문을 두드리는 일(도장 깨기·비무 청하기)을 막는 까닭
CU.dojoWhy = function (P) {
  if (!cultOf(P)) return '';
  const s = CU.stance(P).k;
  return s === 'war' ? '전쟁 중이다. 정파의 문은 비무가 아니라 교의 출정으로 두드린다'
    : s === 'skirmish' ? '접경의 칼부림은 장로원이 정한 자리에서만 한다. 교도가 홀로 비무를 청하러 다닐 일이 아니다'
    : '정마가 대치하는 때다. 교도가 홀로 정파 문을 두드리면 교의 일이 되고, 형당이 그 목부터 친다';
};
// 소속의 일 가운데 정파와 칼을 섞는 것: quarrel(시비), trail(진검 추적)
CU.allowFoe = function (P, kind, foeT) {
  if (!cultOf(P) || foeT !== '정') return true;
  const s = CU.stance(P).k;
  if (s === 'war') return true;
  if (s === 'skirmish') return kind === 'quarrel';
  return false;
};

// ---------- 소속의 일(engine/life.js memberOffers의 마교 갈래가 부른다) ----------
// add(id, n, hint, go, cond): life.js의 add. sq: 거느린 교도 수, r: 직위
CU.memberOffers = function (P, add, sq, r, f) {
  const i = I(), J = i.J, st = CU.stance(P), big = P.realm >= 4;
  // 전면전: 적 문파의 분타를 친다
  add('strike', `${st.fn ? st.fn + '의' : '정파'} 분타를 친다`, `교도 ${sq}명. 교가 허락한 출정`, function* () {
    bump(CU.stats.offer, 'strike:' + st.k);
    const g = i.foeGroup(P, `${st.fn || '정파'}의 분타주`, [Math.max(1, P.realm - 1), P.realm + 1], sq);
    i.say(P, `${f.n}의 출정 명이 내려왔다. ${st.fn ? st.fn + '의 분타' : '정파 분타'}를 치라는 것이다. 교도 ${sq}명을 이끌고 밤길을 달렸다.`, 'act', P.month);
    const res = yield* i.squadFight(P, sq, g); if (!P.alive) return;
    if (res.win) { P.merit += 20; i.addFame(P, 200, 'infamy'); P.kills = (P.kills || 0) + 2 + Math.floor(P.R() * 4); i.say(P, pk(P, ['분타의 현판을 떼어 성화 앞에 바쳤다. 단주가 그 위에 침을 뱉었다.', '분타 마당에 시신이 쌓였다. 살아서 달아난 자들이 우리 이름을 중원에 퍼뜨릴 것이다.', '분타에 불을 놓았다. 불빛이 십 리 밖에서도 보였다고 한다.']), 'ok', P.month); }
    else { P.merit = Math.max(0, P.merit - 10); i.say(P, '물러나는 길에 교도 몇이 돌아오지 못했다. 단주는 죽은 자들의 이름을 묻지 않고 나에게 책임을 물었다.', 'ng', P.month); }
  }, r >= 2 && st.k === 'war');
  // 국지전: 접경에서 칼끝만 섞는다
  add('border', '접경에서 정파 순찰대와 부딪친다', '장로원의 명: 칼끝만 섞고 물러난다', function* () {
    bump(CU.stats.offer, 'border:' + st.k);
    const g = i.foeGroup(P, `${st.fn || '정파'}의 순찰대 조장`, [Math.max(1, P.realm - 1), P.realm], Math.max(3, Math.round(sq * 0.6)));
    i.say(P, `접경의 고갯마루에서 ${st.fn ? st.fn + '의 ' : '정파 '}순찰대와 마주쳤다. 떠나기 전 장로원의 당부가 있었다. "칼끝만 섞고 물러나라. 목을 베어 오면 일이 커진다."`, 'act', P.month);
    const res = yield* i.squadFight(P, Math.max(3, Math.round(sq * 0.6)), g); if (!P.alive) return;
    if (res.win) { P.merit += 10; i.addFame(P, 60, 'infamy'); i.say(P, pk(P, ['순찰대가 깃발을 버리고 물러났다. 쫓지 않았다. 고갯마루에 교의 깃발만 꽂고 돌아왔다.', '저쪽 조장의 팔을 베고 물러났다. 돌아오는 길에 교도 하나가 "다 죽일 수 있었다"고 투덜거렸다. 단주가 그의 뺨을 쳤다.']), 'ok', P.month); }
    else { P.merit = Math.max(0, P.merit - 5); i.say(P, '밀려서 물러났다. 고갯마루는 저쪽 깃발이 차지했다. 장로원은 다음 달을 기약하라 했다.', 'ng', P.month); }
  }, r >= 1 && st.k === 'skirmish' && !big);
  // 교를 거스른 마을: 대치·국지전에는 교의 땅 안, 전면전에는 적의 땅으로 넘어가는 길목
  add('purge', st.k === 'war' ? `${st.fn || '정파'}에 길을 대는 마을을 친다` : '교를 거스른 마을을 친다', '단주의 명. 본보기', function* () { yield* purge(P, f, st); }, r >= 1 && P.age >= 16 && !(P.flags.cuPurgeY > P.year - 4));
};

// 마을 정벌: 피의 일. 고르는 대로 남는 것이 다르다
function* purge(P, f, st) {
  const i = I(), J = i.J; P.flags.cuPurgeY = P.year; bump(CU.stats.purge, st.k);
  const war = st.k === 'war';
  const head = i.makeNpc(P, `${f.n}의 단주`, [1, 2], { fac: f }); head.org = f.n; head.fid = f.id;
  // 마을이 왜 본보기가 되었는지(사건엔 까닭이 있다). 같은 까닭이 되풀이되지 않게 돌려 쓴다
  const WHY = war
    ? [`${st.fn || '정파'}의 땅으로 넘어가는 길목 마을이다. 그 마을이 ${st.fn || '정파'}에 쌀과 길잡이를 댄다고 한다.`, `${st.fn || '정파'}의 부상자들이 길목 마을 의원 집에 숨어 있다는 말이 들어왔다. 마을 사람들이 입을 맞춰 숨겨 준다고 한다.`]
    : ['교의 땅 끝자락 마을 하나가 공물을 끊고 중원 관아에 사람을 보냈다는 말이 들어왔다.', '교의 땅 끝자락 마을이 정파 떠돌이 무인을 숨겨 주었다. 그자가 교도 둘을 베고 그 마을로 달아났다고 한다.', '교의 전도사가 끝자락 마을에서 돌에 맞아 돌아왔다. 마을 사람들이 성화를 섬기지 않겠다고 했다고 한다.'];
  const wi = (P.flags.cuPurgeN = (P.flags.cuPurgeN || 0) + 1) % WHY.length;
  const text = `${WHY[wi]} 단주 ${J(head.name, '이가')} 본보기로 마을을 지우라 했다. ${war ? '"피는 거짓말을 안 한다. 남은 자는 우리 이름만 기억하면 된다."' : '"교를 거스른 자는 두 번 용서하지 않는다."'}`;
  const c = yield { ask: '마을 정벌', text, who: head, options: [['명대로 마을을 쓸어 낸다', '피·악명·공'], ['촌장과 장정들만 벤다', '본보기만 남긴다'], ['아이와 노인을 산으로 빼돌린다', '들키면 형당']] };
  i.say(P, text, 'act', P.month);
  const q = i.qn(P), h = i.heartArt(P), maHeart = h && !h.lock && i.isDemonArt(h.def);
  const blood = () => { if (!maHeart || P.flags.talma) return; q.ma = Math.min(100, q.ma + 3); if (!(P.flags.cuBloodSayY > P.year - 4)) { P.flags.cuBloodSayY = P.year; i.say(P, `피 냄새가 짙어질수록 「${h.def.n}」${J(h.def.n, '이가').slice(-1)} 단전에서 꿈틀거렸다. 칼이 가벼웠다. 그게 더 무서웠다.`, 'muted', P.month); } };
  if (c === 0) {
    const k = 8 + Math.floor(P.R() * 13); P.kills = (P.kills || 0) + k; P.merit += 15; P.align = Math.max(-100, P.align - 12); i.addFame(P, 300, 'infamy'); P.deeds.도륙 = (P.deeds.도륙 || 0) + 1; bump(CU.stats.purge, 'all');
    i.say(P, pk(P, [`불길이 지붕을 넘었다. 우물가에 쓰러진 사람만 ${k >= 15 ? '스물 가까이' : '열 남짓'}이었다. 단주가 고개를 끄덕였다. "잘했다. 교주께서 네 이름을 들으실 거다." 그 밤 손을 세 번 씻었다. 냄새가 빠지지 않았다.`, `마을 어귀부터 사당까지 걸어 들어가며 베었다. 비명이 그치자 개 짖는 소리만 남았다. 돌아오는 길에 아무도 말을 하지 않았다.`]), 'ng', P.month);
    blood();
    if (P.R() < 0.35) { const s = i.makeNpc(P, '살아남은 마을 아이', [-9, -9]); s.age = 8 + Math.floor(P.R() * 6); s.realm = 0; i.meet(P, s, '원수'); s.bond = -80; i.say(P, '불탄 헛간 뒤에서 아이 하나가 나를 보고 있었다. 칼을 들자 숲으로 달아났다. 그 눈은 잊히지 않을 것이다.', 'ng', P.month); }
  } else if (c === 1) {
    const k = 2 + Math.floor(P.R() * 3); P.kills = (P.kills || 0) + k; P.merit += 8; P.align = Math.max(-100, P.align - 5); i.addFame(P, 100, 'infamy');
    i.say(P, `촌장과 장정 ${['', '', '둘', '셋', '넷'][k]}의 목을 마을 어귀 장대에 걸었다. 남은 사람들은 이튿날 공물을 지고 왔다. 단주가 혀를 찼다. "반쪽짜리 본보기로군. 다음엔 그 반쪽이 너를 찌를 거다."`, 'act', P.month);
    blood();
  } else {
    const r = i.check(P, '지략', 55);
    if (r.ok) { P.align = Math.min(100, P.align + 8); P.merit = Math.max(0, P.merit - 5); i.say(P, '불을 지르기 전 뒷산 길을 열어 두었다. 아이와 노인 몇이 어둠 속으로 빠져나갔다. 단주는 시신 수를 세지 않았다. 세었다면 모자랐을 것이다.', 'ok', P.month); }
    else { P.merit = Math.max(0, P.merit - 20); i.hurtMe(P, 2, { kind: '외상', part: '등', why: '형당에서 매를 맞아' }); i.say(P, '뒷산 길목에 집법사가 먼저 와 있었다. 빼돌린 사람들은 그 자리에서 베였다. 나는 형당으로 끌려가 등에 피가 배도록 매를 맞았다. "교의 칼이 교를 거스르느냐."', 'ng', P.month); }
  }
}

// ---------- 2. 정세가 바뀔 때: 교가 무엇을 허락하는지 교도에게 들린다 ----------
function stanceNews(P, f, s, prev) {
  const i = I(), J = i.J;
  const t = s.k === 'war'
    ? (s.why === '정마대전' ? `성화 앞에서 교주의 출정 명이 읽혔다. 정마대전이다. 장로원도 더는 말리지 않았다. 혈마전 사람들이 칼을 갈며 웃었다.` : `${J(f.n, '이가')} ${J(s.fn || '정파', '과와')} 칼을 맞대기로 했다. 성화 앞에서 출정 명이 읽혔다. 이제 ${s.fn || '정파'}의 땅을 치는 것은 공이다.`)
    : s.k === 'skirmish'
      ? (prev === 'war' ? '전쟁은 멎었지만 접경의 칼부림은 그치지 않았다. 장로원은 정한 고갯마루에서만 칼을 섞으라 했다.' : `접경에서 ${s.fn ? J(s.fn, '과와') : '정파와'} 칼이 오갔다는 말이 돌았다. 장로원은 작은 칼부림까지만 허락했다. 목을 베어 오면 일이 커진다.`)
      : (prev === 'war' ? '교주가 칼을 거두라 명했다. 이제 허락 없이 정파 땅을 밟는 자는 형당이 다스린다. 혈마전 사람들이 이를 갈았다.' : '접경이 조용해졌다. 장로원이 교도들의 출입을 막았다. 정파와 부딪치는 일은 이제 교의 허락이 있어야 한다.');
  i.say(P, t, 'world', P.month);
}

// ---------- 3. 교 안의 파벌 ----------
const CAMP = { elder: '장로원', blood: '혈마전' };
CU.CAMP = CAMP;
function* campAsk(P, f) {
  const i = I(), J = i.J, cu = P.cult;
  const a = i.makeNpc(P, `${f.n} 장로원 쪽 대주`, [1, 2], { fac: f }), b = i.makeNpc(P, `${f.n} 혈마전 쪽 대주`, [1, 2], { fac: f });
  a.org = b.org = f.n; a.fid = b.fid = f.id;
  const text = `${f.n} 안은 둘로 갈려 있다. 교리와 법도를 쥔 장로원은 때를 기다리자 하고, 혈마전은 당장 중원을 치자 한다. 아랫사람은 윗선 대주를 따라 갈린다. 장로원 쪽 ${J(a.name, '과와')} 혈마전 쪽 ${J(b.name, '이가')} 나를 눈여겨본다.`;
  const c = yield { ask: '교 안의 줄', text, options: [[`${a.name} 밑으로 간다`, '장로원: 법도·신중'], [`${b.name} 밑으로 간다`, '혈마전: 주전·피'], ['어느 줄에도 서지 않는다', '홀로 선다. 위로 끌어 줄 사람이 없다']] };
  i.say(P, text, 'act', P.month);
  if (c === 0) { cu.camp = 'elder'; i.meet(P, a, '아는 사람'); a.bond = 20; i.say(P, `${J(a.name, '은는')} 말이 적었다. "교는 천 년을 간다. 칼은 뽑을 때를 아는 자가 오래 쥔다."`, 'bond', P.month); }
  else if (c === 1) { cu.camp = 'blood'; i.meet(P, b, '아는 사람'); b.bond = 20; i.say(P, `${J(b.name, '이가')} 내 어깨를 움켜쥐었다. "장로원 늙은이들은 성화 앞에서 졸기나 한다. 우리는 피로 교를 넓힌다."`, 'bond', P.month); }
  else { cu.camp = 'none'; P.merit = Math.max(0, P.merit - 3); i.say(P, '어느 쪽에도 고개를 숙이지 않았다. 양쪽 대주 모두 나를 지나치며 이름을 부르지 않았다. 강자존이라면 혼자 올라가면 된다.', 'muted', P.month); }
}
// 대치·국지전에 주전파가 몰래 정파 땅을 치자고 꼬드긴다. 허락 없는 칼은 외교 문제가 되고 형당이 다스린다
function* hothead(P, f, st) {
  const i = I(), J = i.J; bump(CU.stats.hot, 'ask:' + st.k);
  const n = i.makeNpc(P, `${f.n} 혈마전의 교도`, [0, 1], { fac: f }); n.org = f.n; n.fid = f.id; i.meet(P, n, '동료'); n.bond = Math.max(n.bond || 0, 15);
  const tgt = st.fn || '정파';
  const text = `혈마전의 ${J(n.name, '이가')} 밤에 찾아왔다. "${J(tgt, '이가')} 뒤를 봐주는 상단 하나가 접경 너머 창고에 짐을 쌓아 두었다. 장로원 늙은이들은 손가락만 빨고 있지. 우리 몇이서 털어 오면 교주께서도 속으로는 웃으실 거다." ${st.k === 'standoff' ? '지금은 정마가 대치하는 때다. 허락 없이 정파 땅을 치면 교의 일이 된다.' : '접경의 칼부림은 정한 고갯마루에서만 하라는 것이 장로원의 명이다.'}`;
  const c = yield { ask: '허락 없는 칼', text, who: n, options: [['따라간다', '재물·악명. 들키면 형당'], ['거절한다', `${n.name}과 멀어진다`], ['형당에 고한다', '공. 혈마전의 원한']] };
  i.say(P, text, 'act', P.month);
  if (c === 0) {
    bump(CU.stats.hot, 'go:' + st.k);
    const g = i.foeGroup(P, '상단 호위대장', [1, 3], 6 + Math.floor(P.R() * 6));
    const res = yield* i.squadFight(P, 5, g); if (!P.alive) return;
    if (res.win) { P.wealth += 20 + P.realm * 10; i.addFame(P, 120, 'infamy'); P.kills = (P.kills || 0) + 1 + Math.floor(P.R() * 3); i.say(P, '상단 창고를 털고 불을 놓았다. 짐을 나눠 지고 접경을 넘어 돌아왔다.', 'ok', P.month); }
    const caught = P.R() < (st.k === 'standoff' ? 0.7 : 0.45) + (res.win ? 0 : 0.2);
    if (caught) {
      bump(CU.stats.hot, 'caught:' + st.k);
      i.say(P, `달포 뒤 ${tgt}에서 교에 항의 서신이 왔다. 교주는 서신을 읽고 웃었다고 한다. 그러나 허락 없이 칼을 뽑은 자는 형당으로 끌려갔다. 형당주가 말했다. "교의 칼은 교주의 것이다. 제 손으로 뽑은 칼은 제 손목으로 갚는다."`, 'ng', P.month);
      P.merit = Math.max(0, P.merit - 25); i.hurtMe(P, 2, { kind: '외상', part: '팔', why: '형당에서 벌을 받아' });
      if (P.R() < 0.35) { n.alive = false; n.died = P.year; i.say(P, `앞장선 ${J(n.name, '은는')} 형당 앞 장대에 목이 걸렸다. 교도들은 그 앞을 지날 때 고개를 숙였다.`, 'ng', P.month); }
      else i.say(P, `${J(n.name, '은는')} 손목 힘줄이 끊겨 잡역으로 떨어졌다.`, 'ng', P.month);
    } else if (res.win) { P.merit += 3; i.say(P, '형당은 아무 말이 없었다. 혈마전 사람들이 나를 볼 때 눈빛이 달라졌다.', 'muted', P.month); }
  } else if (c === 1) {
    n.bond -= 10; i.say(P, `${J(n.name, '이가')} 침을 뱉었다. "겁쟁이가 성화를 지키는 척하는군."`, 'muted', P.month);
    if (P.R() < 0.4) { n.alive = false; n.died = P.year; i.say(P, `사흘 뒤 ${n.name}의 목이 형당 앞 장대에 걸렸다. 정파에서 항의 서신이 왔다고 했다.`, 'ng', P.month); }
  } else {
    P.merit += 12; P.align = Math.max(-100, P.align - 3); n.alive = false; n.died = P.year;
    i.say(P, `형당에 고했다. 그날 밤 ${J(n.name, '이가')} 끌려갔다. 이튿날 그의 목이 장대에 걸렸다. 형당주가 내 이름을 적었다. 혈마전 사람들은 나를 밀고자라 불렀다.`, 'ng', P.month);
    const e = i.makeNpc(P, `${f.n} 혈마전의 대주`, [1, 2], { fac: f }); e.org = f.n; e.fid = f.id; i.meet(P, e, '원수'); e.bond = -40;
  }
}
// 소교주 자리를 두고 공자들이 갈린다. 몇 해 뒤 한쪽이 이기고, 진 쪽 사람들은 숙청된다
function* heirAsk(P, f) {
  const i = I(), J = i.J; CU.stats.heir++;
  const a = i.makeNpc(P, `${f.n}의 대공자`, [0, 1], { fac: f }), b = i.makeNpc(P, `${f.n}의 이공자`, [0, 1], { fac: f });
  a.org = b.org = f.n; a.fid = b.fid = f.id; a.age = 28 + Math.floor(P.R() * 8); b.age = a.age - 2 - Math.floor(P.R() * 4);
  const text = `교주가 늙었다. 소교주 자리를 두고 대공자 ${J(a.name, '과와')} 이공자 ${J(b.name, '이가')} 갈렸다. 교에서 이 자리는 물려받는 것이 아니라 빼앗는 것이다. 진 쪽에 섰던 사람들이 어떻게 되는지는 누구나 안다.`;
  const c = yield { ask: '소교주 자리', text, options: [[`대공자 ${a.name}에게 선다`, '힘이 센 쪽'], [`이공자 ${b.name}에게 선다`, '독한 쪽'], ['어느 편도 들지 않는다', '양쪽 다 나를 믿지 않는다']] };
  i.say(P, text, 'act', P.month);
  const side = c === 0 ? a : c === 1 ? b : null;
  if (side) { i.meet(P, side, '아는 사람'); side.bond = 25; }
  P.cult.heir = { side: c, a: a.name, b: b.name, due: P.year + 2 + Math.floor(P.R() * 3) };
  i.say(P, side ? `${J(side.name, '이가')} 내 손을 잡았다. "자리를 잡으면 오늘을 잊지 않겠다."` : '두 공자의 사람들이 번갈아 찾아왔다. 다 돌려보냈다.', side ? 'bond' : 'muted', P.month);
}
function* heirEnd(P, f) {
  const i = I(), J = i.J, h = P.cult.heir; P.cult.heir = null; P.cult.heirDone = P.year;
  const won = P.R() < 0.55 ? 0 : 1, wn = won === 0 ? h.a : h.b, ln = won === 0 ? h.b : h.a;
  i.say(P, `${J(wn, '이가')} 성화 앞에서 ${J(ln, '을를')} 꺾었다. ${ln}의 사람들은 그 밤 사이에 사라졌다. 이튿날 ${J(wn, '이가')} 소교주의 자리에 앉았다.`, 'world', P.month);
  if (h.side === won) { P.merit += 30; i.addFame(P, 150, 'infamy'); i.say(P, `${J(wn, '이가')} 나를 불러 술잔을 내렸다. "오늘을 잊지 않는다 했지." 내 이름이 교 안에서 무거워졌다.`, 'ok', P.month); }
  else if (h.side == null || h.side === 2) { P.merit = Math.max(0, P.merit - 5); i.say(P, '어느 편도 들지 않은 사람에게 상은 없었다. 다만 목은 붙어 있다.', 'muted', P.month); }
  else {
    i.say(P, `${ln}의 편에 섰던 사람들을 추살대가 찾아다녔다. 내 문 앞에도 그림자가 섰다.`, 'ng', P.month);
    const n = i.makeNpc(P, `${f.n}의 추살대장`, [0, 1], { fac: f }); n.org = f.n; n.fid = f.id;
    const r = yield* i.fightAsk(P, n, '숙청', { forced: true, lethal: true, why: '숙청' });
    if (!P.alive) return;
    if (r.win) { P.merit = Math.max(0, P.merit - 15); i.say(P, `추살대장을 베었다. 새 소교주는 나를 더 쫓지 않았다. "살아남은 자는 쓸모가 있다." 강자존이었다.`, 'muted', P.month); }
    else { P.merit = Math.max(0, P.merit - 30); if (P.member && P.member.rank > 0) P.member.rank -= 1; i.say(P, '목숨은 건졌지만 자리를 잃었다. 잡역으로 떨어진 옛 동료들 틈에 섞였다.', 'ng', P.month); }
  }
}

// ---------- 4. 마도관 ----------
const GWAN = [
  ['pair', 11, '마도관의 밥은 둘에 하나다. 짝지은 두 아이가 마당에서 맞붙고, 이긴 아이만 밥을 먹는다. 오늘 내 짝은 같은 방 동기 {p}다.', [['이긴다', '근력'], ['밥을 반으로 나눠 먹는다', '들키면 둘 다 매']]],
  ['poison', 12, '교관이 아이들 입에 검은 환약을 하나씩 넣었다. 독을 조금씩 먹여 몸에 독을 익히는 것이라 했다. 밤새 열이 끓었다. 옆자리 {p}의 숨이 점점 가늘어진다.', [['이를 악물고 버틴다', '지속'], ['{p}의 입에 물을 흘려 넣어 준다', '교관이 보면 벌']]],
  ['march', 13, '한겨울 설산 행군이다. 사흘 동안 불을 피우지 말고 산 하나를 넘으라 했다. 둘째 날 밤 {p}가 눈 속에 주저앉았다.', [['업고 간다', '근력·지속'], ['두고 간다', '살아남는다']]],
  ['first', 14, '교관이 사로잡은 정파 무사를 마당에 꿇렸다. 아이들 손에 목검 대신 진검이 쥐여졌다. "교의 칼은 망설이지 않는다. 망설이는 아이는 내일 저 자리에 앉는다."', [['벤다', '첫 살인'], ['칼을 내린다', '벌. 교관의 경멸']]],
];
function gwanPeer(P, f) {
  const i = I(), cu = P.cult;
  let b = (cu.peers || []).map(id => P.bonds.find(x => x.id === id)).find(x => x && x.alive && !x.gone);
  if (b) return b;
  b = i.makeNpc(P, '마도관 동기', [-9, -9]); b.realm = 0; b.age = P.age; b.org = f.n; b.fid = f.id; i.meet(P, b, '동료'); b.bond = 20;
  (cu.peers = cu.peers || []).push(b.id); return b;
}
function* gwanYear(P, f) {
  const i = I(), J = i.J, cu = P.cult, g = cu.gwan;
  if (P.age === 10 && !g.in) {
    g.in = P.year; CU.stats.gwan++;
    const p = gwanPeer(P, f);
    i.say(P, `열 살이 된 교도의 아이들이 마도관에 들었다. 문이 닫히자 교관이 말했다. "백이 들어와서 스물이 나간다. 나머지는 거름이 된다. 교는 약한 피를 먹여 살리지 않는다." 같은 방에 배정된 ${J(p.name, '이가')} 내 손을 꼭 잡았다.`, 'big', P.month);
    P.events.push(`${P.age}세에 마도관에 들었다`);
    return;
  }
  if (!g.in || g.out) return;
  if (P.age >= 11 && P.age <= 14) {
    const e = GWAN.find(x => x[1] === P.age) || pk(P, GWAN);
    const p = gwanPeer(P, f), fill = s => s.replace(/\{p\}/g, p.name);
    const c = yield { ask: '마도관', text: fill(e[2]), who: p, options: e[3].map(o => [fill(o[0]), o[1]]) };
    i.say(P, fill(e[2]), 'act', P.month);
    if (e[0] === 'pair') {
      if (c === 0) { const r = i.check(P, '근력', 45); if (r.ok) { g.pts += 2; p.bond -= 15; i.say(P, `${J(p.name, '이가')} 모래 위에 엎어졌다. 그날 밤 나는 밥을 먹었고 ${J(p.name, '은는')} 벽만 보고 누웠다.`, 'ok', P.month); } else { g.pts -= 1; i.say(P, `${J(p.name, '이가')} 내 밥그릇을 가져갔다. 미안하다는 눈빛이었지만 그릇은 돌려주지 않았다.`, 'ng', P.month); } }
      else { const r = i.check(P, '정교', 55); p.bond += 15; if (r.ok) i.say(P, '밥을 반으로 갈라 이불 속에서 나눠 먹었다. 들키지 않았다.', 'ok', P.month); else { g.pts -= 1; i.hurtMe(P, 1, { kind: '외상', part: '등', why: '마도관 교관의 매를 맞아' }); i.say(P, `교관에게 들켰다. 둘 다 등에 채찍을 맞았다. "나눠 먹는 놈들은 같이 굶어 죽는다."`, 'ng', P.month); } }
    } else if (e[0] === 'poison') {
      if (c === 0) { const r = i.check(P, '지속', 50); if (r.ok) { g.pts += 1; i.say(P, '사흘 만에 열이 내렸다. 혀끝에 쓴맛이 오래 남았다.', 'ok', P.month); } else i.hurtMe(P, 1, { kind: '내상', why: '마도관에서 먹은 독에' }); }
      else { p.bond += 20; if (P.R() < 0.4) { g.pts -= 1; i.say(P, '교관이 지나가다 물그릇을 걷어찼다. "남의 숨을 챙기는 놈은 제 숨부터 잃는다."', 'ng', P.month); } else i.say(P, `새벽에 ${J(p.name, '이가')} 눈을 떴다. 말없이 내 손가락을 쥐었다.`, 'bond', P.month); }
    } else if (e[0] === 'march') {
      if (c === 0) { const r = i.check(P, '지속', 55); if (r.ok) { p.bond += 25; g.pts += 1; i.say(P, `${J(p.name, '을를')} 업고 산을 넘었다. 교관은 아무 말도 하지 않았다. 다만 명부의 내 이름 옆에 점을 하나 찍었다.`, 'ok', P.month); } else { i.hurtMe(P, 1, { kind: '외상', part: '다리', why: '설산에서 동기를 업고 가다' }); i.say(P, '둘 다 눈 속에 쓰러졌다. 뒤따르던 교관이 둘을 썰매에 던져 실었다. "다음엔 버리고 간다."', 'ng', P.month); } }
      else { g.pts += 1; if (P.R() < 0.6) { p.alive = false; p.died = P.year; CU.stats.gwanDead++; i.say(P, `돌아보지 않았다. 봄에 눈이 녹자 ${J(p.name, '이가')} 그 자리에서 나왔다고 한다.`, 'ng', P.month); } else { p.bond -= 40; i.say(P, `${J(p.name, '은는')} 기어서 돌아왔다. 발가락 셋을 잃었다. 그 뒤로 나와 눈을 마주치지 않는다.`, 'ng', P.month); } }
    } else if (e[0] === 'first') {
      if (c === 0) { g.pts += 2; P.kills = (P.kills || 0) + 1; P.align = Math.max(-100, P.align - 5); i.say(P, '칼이 생각보다 쉽게 들어갔다. 교관이 내 어깨를 두드렸다. 그 밤 꿈에 그 무사의 눈이 나왔다.', 'ng', P.month); if (P.flags.maHeart) { const q = i.qn(P); q.ma = Math.min(100, q.ma + 2); } }
      else { g.pts -= 2; i.hurtMe(P, 1, { kind: '외상', part: '등', why: '마도관에서 벌을 받아' }); i.say(P, `칼을 내렸다. 교관이 다른 아이에게 칼을 넘겼다. 그 아이는 망설이지 않았다. 나는 그 밤 형틀에 매달렸다.`, 'ng', P.month); }
    }
    // 해마다 아이들이 줄어든다
    const gone = 2 + Math.floor(P.R() * 5), gn = ['', '', '둘', '셋', '넷', '다섯', '여섯'][gone]; CU.stats.gwanDead += gone;
    i.say(P, pk(P, [`올해도 동기 ${gn}이 돌아오지 않았다. 교관은 이름을 부르지 않고 명부에 줄만 그었다.`, `방 하나가 비었다. 지난달까지 ${gn}이 자던 방이다. 아무도 그 방 이야기를 하지 않는다.`, `한 해 사이 동기 ${gn}이 죽거나 잡역으로 떨어졌다. 교관은 "거름"이라고만 했다.`]), 'muted', P.month);
    if (p.alive && P.R() < 0.12) { p.alive = false; p.died = P.year; CU.stats.gwanDead++; i.say(P, `그중에 ${J(p.name, '이가')} 있었다.`, 'ng', P.month); }
    return;
  }
  if (P.age >= 15) {
    g.out = P.year;
    const top = g.pts >= 3 || P.realm >= 2, mid = !top && (g.pts >= 0 || P.realm >= 1);
    bump(CU.stats.grad, top ? 'top' : mid ? 'mid' : 'low');
    if (top) { if (P.member && P.member.rank < 1) P.member.rank = 1; P.merit += 15; i.say(P, '마도관 문이 열렸다. 다섯 해 전 백이던 아이들 가운데 걸어 나온 것은 열아홉이었다. 교관이 내 이름을 첫째로 불렀다. 하급 무사의 검은 띠를 받았다.', 'big', P.month); P.events.push(`${P.age}세에 마도관을 첫손에 꼽혀 나왔다`); }
    else if (mid) { if (P.member && P.member.rank < 1) P.member.rank = 1; P.merit += 5; i.say(P, '마도관 문이 열렸다. 걸어 나온 아이는 스물이 안 되었다. 그 가운데 하나로 하급 무사의 띠를 받았다. 이름은 중간쯤에서 불렸다.', 'big', P.month); }
    else { cu.sasuk = 1; i.say(P, '마도관 문이 열렸다. 살아서 나오기는 했지만 이름은 맨 끝에서 불렸다. 끝줄의 아이들은 사석대로 간다. 싸움이 나면 맨 앞에 서는 자리다.', 'big', P.month); }
  }
}

// 전면전의 사석대: 아랫자리 교도는 맨 앞줄에 선다. 교는 앞줄이 몇이나 죽는지 세지 않는다
function* sasuk(P, f, st) {
  const i = I(), J = i.J; CU.stats.sasuk++;
  const tgt = st.fn || '정파';
  i.say(P, `${J(f.n, '이가')} ${tgt}의 진을 치기로 했다. 맨 앞에 서는 것은 아랫자리 교도들이다. 정예는 뒤에 선다. 단주가 말했다. "앞줄은 길을 여는 돌이다. 돌은 이름이 없다."`, 'act', P.month);
  const g = i.foeGroup(P, `${tgt}의 선봉 대주`, [Math.max(1, P.realm - 1), P.realm + 1], 14 + Math.floor(P.R() * 10));
  const res = yield* i.squadFight(P, 10, g); if (!P.alive) return;
  const fell = 15 + Math.floor(P.R() * 15);
  i.say(P, `앞줄 서른 가운데 돌아온 것은 ${30 - fell}이었다. 정예들은 우리가 연 길로 들어가 공을 세웠다. 죽은 자의 이름을 묻는 사람은 없었다.`, res.win ? 'muted' : 'ng', P.month);
  const co = P.bonds.filter(b => b.alive && !b.gone && !b.captive && b.rels.some(r => ['동료', '벗'].includes(r)) && b.fid === f.id);
  if (co.length && P.R() < 0.5) { const b = pk(P, co); b.alive = false; b.died = P.year; i.say(P, `${J(b.name, '은는')} 돌아오지 못했다. 그의 칼은 다음 날 다른 교도에게 넘어갔다.`, 'ng', P.month); }
  if (res.win) { P.merit += 12; P.kills = (P.kills || 0) + 1 + Math.floor(P.R() * 3); if (P.cult.sasuk && P.R() < 0.4) { P.cult.sasuk = 0; i.say(P, '살아 돌아온 앞줄 몇이 뒷줄로 옮겨졌다. 나도 그중 하나였다.', 'ok', P.month); } }
}

// ---------- 해마다(1월에 life.js가 부른다) ----------
CU.year = function* (P) {
  const i = I(); if (!P.alive || P.captivity || P.jail) return;
  const f = cultOf(P); if (!f) return;
  const cu = P.cult || (P.cult = { camp: null, gwan: { pts: 0 }, peers: [] });
  if (!cu.gwan) cu.gwan = { pts: 0 };
  const st = CU.stance(P); bump(CU.stats.stance, st.k);
  // 정세가 바뀌면 교가 무엇을 허락하는지 들린다
  if (P.age >= 12 && P.flags.cuSt !== st.k) { const prev = P.flags.cuSt; P.flags.cuSt = st.k; if (prev) { P.month = 2 + Math.floor(P.R() * 3); stanceNews(P, f, st, prev); } }
  P.month = 3 + Math.floor(P.R() * 6);
  // 마도관: 교도의 집이나 교의 마을에서 난 아이
  if (P.member.born && P.age >= 10 && P.age <= 15 && !(P.flags.cuGwanSkip)) { if (P.age === 10 && P.realm >= 3) P.flags.cuGwanSkip = 1; else { yield* gwanYear(P, f); P.month = 1; return; } }
  if (P.age < 16 || P.plan === '폐관' || P.closed) { P.month = 1; return; }
  // 전면전의 사석대
  const low = (P.member.rank || 0) <= 1 || cu.sasuk;
  if (st.k === 'war' && low && (P.hurt || 0) < 2 && P.R() < (cu.sasuk ? 0.6 : 0.35)) { yield* sasuk(P, f, st); P.month = 1; return; }
  // 파벌
  if (!cu.camp && (P.member.rank || 0) >= 1 && P.age >= 17 && P.R() < 0.5) { yield* campAsk(P, f); P.month = 1; return; }
  if (cu.heir && cu.heir.due <= P.year) { yield* heirEnd(P, f); P.month = 1; return; }
  if (!cu.heir && !cu.heirDone && (P.member.rank || 0) >= 2 && P.age >= 20 && P.R() < 0.08) { yield* heirAsk(P, f); P.month = 1; return; }
  // 대치·국지전의 허락 없는 칼
  if (st.k !== 'war' && (P.member.rank || 0) >= 1 && (P.member.rank || 0) <= 4 && !(P.flags.cuHotY > P.year - 4) && P.R() < (cu.camp === 'blood' ? 0.3 : 0.15)) { P.flags.cuHotY = P.year; yield* hothead(P, f, st); P.month = 1; return; }
  P.month = 1;
};
})();
