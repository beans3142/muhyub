// 마교의 정세와 피의 삶(2026-12-09 사용자: 마교가 마교스럽지 않고 오락가락한다. 강자존인데 개판이다).
// 1. 정마의 형세(stance): 세계 시뮬레이션에서 읽는다. 정마대전이거나 교가 정파 문파와 싸우는 중이면 전면전, 정파 여럿과 원한이 깊으면
//    국지전(접경의 칼부림), 그 밖에는 대치. 교의 일과 교도의 행동이 이 형세를 따른다.
//    - 대치: 정파 땅을 치는 일은 외교 문제다. 허락 없이 칼을 뽑으면 형당이 다스린다. 교도가 홀로 정파 문을 두드리지 않는다.
//    - 국지전: 장로원이 정한 접경에서 칼끝만 섞고 물러난다. 목을 베어 오면 일이 커진다.
//    - 전면전: 분타 습격·정벌·사석대. 교는 앞줄이 몇이나 죽는지 세지 않는다.
// 2. 교 안의 파벌: 장로원(신중파)과 혈마전(주전파), 소교주 자리를 두고 갈리는 공자들. 아랫사람은 윗선 대주를 따라 갈린다.
// 3. 마도관: 교도의 자식은 열다섯에 마도관에 들어 다섯 해 동안 다섯 단의 승단시험을 치른다. 다 넘는 것은 몇 안 된다.
// 4. 피의 일: 교를 거스른 마을을 지우는 정벌. 마공을 익힌 몸은 피 냄새에 기운이 들끓는다.
// 5. 바깥에서 온 지원자: 쫓기는 자·정파에 원수가 있는 자·굶주린 자에게 모집책이 오고, 입교 시험에서 많이 죽거나 망가진다. 산 자는 사석대에서 시작한다.
// 6. 강자존(2026-12-09 사용자: 개인주의, 시험 기관의 높은 사망률, 결과로 매기는 등급, 장로의 눈, 소모품으로 갈아 넣는 이야기):
//    교도~상급 무사 자리는 햇수로 오르지 않는다. 마도관 성적, 윗자리에 거는 도전, 싸움의 공으로만 바뀌고, 아래에서 도전받아 지면 띠를 잃는다.
//    강한 자가 먼저 갖는다(밥·약·구결·끌려온 사람). 다친 자는 버려진다. 장로의 눈에 들면 개인 제자가 되어 상승 마공과 비호를 받고 그 장로의 적을 떠안는다.
// 장르 공통 구조만 쓴다(마교 교육관·사석대·후계 다툼·주전파와 원로원·생사 시험·자리 도전은 여러 작품에 겹친다).
(function () {
const G = typeof window !== 'undefined' ? window : global, LIFE = G.LIFE;
if (!LIFE) return;
const I = () => LIFE._in;
const CU = LIFE.CULT = { stats: { stance: {}, offer: {}, gwan: 0, gwanDead: 0, grad: {}, hot: {}, heir: 0, sasuk: 0, purge: {} } };
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
// 플레이어 글에 숫자를 쓰지 않는다: 마도관의 단은 말로 쓴다(「셋째 단」, 「세 단까지」)
const DAN = s => (['', '첫', '둘째', '셋째', '넷째', '다섯째'][s] || '마지막') + ' 단', UPTO = n => (['', '한', '두', '세', '네', '다섯'][n] || '여러') + ' 단';
const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
// 대응 층의 수가 장면의 결말이면(route own) 바탕의 물러서는 길(engine/relationships/bondev.js rpOwn)의 결과·값은 치르지 않는다(4차 검수 p14: 숨은 길이 형당 매·띠 잃기·약자 몫 걷기를 몰래 치렀다)
const rpOwn = (P, opts, ch) => !!(LIFE.BE && LIFE.BE.rpOwn && LIFE.BE.rpOwn(P, opts.map(o => Array.isArray(o) ? o[0] : o), ch));
const isCult = f => !!(f && f.t === '마' && f.lad === 'demon');
CU.isCult = isCult;
// 교에 매인 몸. 객경·고용·속가는 교의 명을 받는 몸이 아니다
function cultOf(P) {
  const m = P.member; if (!m || ['객경', '속가'].includes(m.kind)) return null; // 교도 집에서 난 아이도 '고용'으로 적혀 있다(engine/life.js 출신 처리)
  if ((P.flags.shut || []).includes(m.fid) || P.flags.expelled === m.fid) return null; // 파문·탈교한 교의 규율은 더는 나를 묶지 않는다(2026-12-10 로그 감사)
  const f = I().facDef(m.fid); return isCult(f) ? f : null;
}
// 교의 땅에 있는가: 연무장의 띠 다툼·보급·구결 다툼은 교의 터에서 일어난다. 사천·강남을 떠도는 교도에게 오지 않는다(2026-12-10 로그 감사)
CU.atBase = (P, f) => { const i = I(); return !f || !f.at || !P.place || !i.regionOf || i.regionOf(P.place) === i.regionOf(f.at); };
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
  add('strike', `${st.fn ? st.fn + '의' : '정파'} 분타를 친다`, `교도 ${LIFE.menWord(sq)}. 교가 허락한 출정`, function* () {
    bump(CU.stats.offer, 'strike:' + st.k);
    const g = i.foeGroup(P, `${st.fn || '정파'}의 분타주`, null, sq);
    i.say(P, `${f.n}의 출정 명이 내려왔다. ${st.fn ? st.fn + '의 분타' : '정파 분타'}를 치라는 것이다. 교도 ${LIFE.menWord(sq)}을 이끌고 밤길을 달렸다.`, 'act', P.month);
    const res = yield* i.squadFight(P, sq, g); if (!P.alive) return;
    if (res.win) { P.merit += 20; i.addFame(P, 200, 'infamy'); P.kills = (P.kills || 0) + 2 + Math.floor(P.R() * 4); i.say(P, pk(P, ['분타의 현판을 떼어 성화 앞에 바쳤다. 단주가 그 위에 침을 뱉었다.', '분타 마당에 시신이 쌓였다. 살아서 달아난 자들이 우리 이름을 중원에 퍼뜨릴 것이다.', '분타에 불을 놓았다. 불빛이 십 리 밖에서도 보였다고 한다.']), 'ok', P.month); }
    else { P.merit = Math.max(0, P.merit - 10); i.say(P, '물러나는 길에 교도 몇이 돌아오지 못했다. 단주는 죽은 자들의 이름을 묻지 않고 나에게 책임을 물었다.', 'ng', P.month); }
  }, r >= 2 && st.k === 'war');
  // 국지전: 접경에서 칼끝만 섞는다
  add('border', '접경에서 정파 순찰대와 부딪친다', '장로원의 명: 칼끝만 섞고 물러난다', function* () {
    bump(CU.stats.offer, 'border:' + st.k);
    const g = i.foeGroup(P, `${st.fn || '정파'}의 순찰대 조장`, null, Math.max(3, Math.round(sq * 0.6)));
    i.say(P, `접경의 고갯마루에서 ${st.fn ? st.fn + '의 ' : '정파 '}순찰대와 마주쳤다. 떠나기 전 장로원의 당부가 있었다. "칼끝만 섞고 물러나라. 목을 베어 오면 일이 커진다."`, 'act', P.month);
    const res = yield* i.squadFight(P, Math.max(3, Math.round(sq * 0.6)), g); if (!P.alive) return;
    if (res.win) { P.merit += 10; i.addFame(P, 60, 'infamy'); i.say(P, pk(P, ['순찰대가 깃발을 버리고 물러났다. 쫓지 않았다. 고갯마루에 교의 깃발만 꽂고 돌아왔다.', '저쪽 조장의 팔을 베고 물러났다. 돌아오는 길에 교도 하나가 "다 죽일 수 있었다"고 투덜거렸다. 단주가 그의 뺨을 쳤다.']), 'ok', P.month); }
    else { P.merit = Math.max(0, P.merit - 5); i.say(P, '밀려서 물러났다. 고갯마루는 저쪽 깃발이 차지했다. 장로원은 다음 달을 기약하라 했다.', 'ng', P.month); }
  }, r >= 1 && st.k === 'skirmish' && !big);
  // 교를 거스른 마을: 대치·국지전에는 교의 땅 안, 전면전에는 적의 땅으로 넘어가는 길목
  add('purge', st.k === 'war' ? `${st.fn || '정파'}에 길을 대는 마을을 친다` : '교를 거스른 마을을 친다', '단주의 명. 본보기', function* () { yield* purge(P, f, st); }, r >= 1 && r <= 4 && P.age >= 16 && !(P.flags.cuPurgeY > P.year - 6));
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
  const opts = [['명대로 마을을 쓸어 낸다', '피·악명·공'], ['촌장과 장정들만 벤다', '본보기만 남긴다'], ['아이와 노인을 산으로 빼돌린다', '들키면 형당']];
  const c = yield { ask: '마을 정벌', text, who: head, options: opts };
  if (rpOwn(P, opts, c)) return;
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
    i.say(P, `촌장과 장정 ${['', '', '둘', '셋', '넷'][k]}의 목을 마을 어귀 장대에 걸었다. 남은 사람들은 이튿날 공물을 지고 왔다. ${pk(P, ['단주가 혀를 찼다. "반쪽짜리 본보기로군. 다음엔 그 반쪽이 너를 찌를 거다."', '단주는 장대를 올려다보고 아무 말 없이 돌아섰다. 다음 정벌 명단에서 내 이름이 한 칸 밀려 있었다.', '돌아오는 길에 같은 대의 교도가 침을 뱉었다. "목 몇 개로 끝낼 거면 우리를 왜 데려왔나." 단주는 듣고도 말리지 않았다.'])}`, 'act', P.month);
    blood();
  } else {
    const r = i.check(P, '지략', 55);
    if (r.ok) { P.align = Math.min(100, P.align + 8); P.merit = Math.max(0, P.merit - 5); i.say(P, '불을 지르기 전 뒷산 길을 열어 두었다. 아이와 노인 몇이 어둠 속으로 빠져나갔다. 단주는 시신 수를 세지 않았다. 세었다면 모자랐을 것이다.', 'ok', P.month); }
    else { P.merit = Math.max(0, P.merit - 20); i.say(P, '뒷산 길목에 집법사가 먼저 와 있었다. 빼돌린 사람들은 그 자리에서 베였다. 나는 형당으로 끌려가 등에 피가 배도록 매를 맞았다. "교의 칼이 교를 거스르느냐."', 'ng', P.month); i.hurtMe(P, 2, { kind: '외상', part: '등', why: '형당에서 매를 맞아' }); }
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
  const opts = [[`${a.name} 밑으로 간다`, '장로원: 법도·신중'], [`${b.name} 밑으로 간다`, '혈마전: 주전·피'], ['어느 줄에도 서지 않는다', '홀로 선다. 위로 끌어 줄 사람이 없다']];
  const c = yield { ask: '교 안의 줄', text, options: opts };
  if (rpOwn(P, opts, c)) { cu.camp = 'none'; return; }
  i.say(P, text, 'act', P.month);
  cu.campY = P.year; cu.boss = c === 0 ? a.id : c === 1 ? b.id : null;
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
  const c = yield { ask: '허락 없는 칼', text, who: n, options: [['따라간다', '재물·악명. 들키면 형당'], ['거절한다', `${J(n.name, '과와')} 멀어진다`], ['형당에 고한다', '공. 혈마전의 원한']] };
  if (rpOwn(P, ['따라간다', '거절한다', '형당에 고한다'], c)) return;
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
  const opts = [[`대공자 ${a.name}에게 선다`, '힘이 센 쪽'], [`이공자 ${b.name}에게 선다`, '독한 쪽'], ['어느 편도 들지 않는다', '양쪽 다 나를 믿지 않는다']];
  const c = yield { ask: '소교주 자리', text, options: opts };
  if (rpOwn(P, opts, c)) { P.cult.heir = { side: 2, a: a.name, b: b.name, due: P.year + 2 + Math.floor(P.R() * 3) }; return; } // 어느 편에도 서지 않은 것으로 친다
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
  ['pair', 11, '마도관의 밥은 둘에 하나다. 짝지은 두 관생이 마당에서 맞붙고, 이긴 쪽만 밥을 먹는다. 오늘 내 짝은 같은 방 동기 {p}다.', [['힘으로 맞붙어 이긴다', '근력'], ['밤에 그의 밥을 훔친다', '정교. 들키면 매']]],
  ['poison', 12, '교관이 관생들 입에 검은 환약을 하나씩 넣었다. 독을 조금씩 먹여 몸에 독을 익히는 것이라 했다. 해독 탕약은 방마다 한 사발뿐이다. 밤새 열이 끓었다. 옆자리 {p}도 사발을 노려보고 있다.', [['이를 악물고 버틴다', '지속'], ['{p}보다 먼저 해독 탕약을 다 마신다', '그의 몫까지. 그는 버텨야 한다']]],
  ['march', 13, '한겨울 설산 행군이다. 사흘 동안 불을 피우지 말고 산 하나를 넘으라 했다. 둘째 날 밤 {p}가 눈 속에 주저앉았다.', [['업고 간다', '근력·지속. 교관은 약한 짓으로 본다'], ['두고 간다', '살아남는다']]],
  ['first', 14, '교관이 사로잡은 정파 무사를 마당에 꿇렸다. 관생들 손에 목검 대신 진검이 쥐여졌다. "교의 칼은 망설이지 않는다. 망설이는 놈은 내일 저 자리에 앉는다."', [['벤다', '첫 살인'], ['칼을 내린다', '벌. 교관의 경멸']]],
];
function gwanPeer(P, f) {
  const i = I(), cu = P.cult;
  let b = (cu.peers || []).map(id => P.bonds.find(x => x.id === id)).find(x => x && x.alive && !x.gone);
  if (b) return b;
  b = i.makeNpc(P, '마도관 동기', [-9, -9]); b.realm = 0; b.age = P.age; b.org = f.n; b.fid = f.id; i.meet(P, b, '아는 사람'); b.bond = 0;
  (cu.peers = cu.peers || []).push(b.id); return b;
}
// 마도관(2026-12-10 사용자: 어린아이부터가 아니라 열다섯부터. 다섯 해 과정이고 해마다 갈아 넣는 장면이 아니라 승단시험이 있다.
// 단마다 두 경지 걸음(초입~완숙, 완숙~극)이 기준이고, 붙거나 떨어지거나 탈락하거나 스스로 그만둔다. 그 안의 장면들은 배움이다).
// 1단 삼류 초입~완숙 · 2단 삼류 완숙~극 · 3단 이류 초입~완숙 · 4단 이류 완숙~극 · 5단 일류 초입~완숙.
// 시험의 결은 단마다 오른다: 백인 비무 → 기관진·깃발 뺏기 → 요수 사냥 → 교두와의 대련·논무 → 붙잡힌 정파 무인과의 생사결.
// 떨어지면 이듬해 그 단을 다시 치른다. 두 번 떨어지면 탈락이다. 다섯 해가 지나면 붙은 단까지로 첫 자리가 정해진다
const STAGE_LO = [0, 3, 4, 6, 7, 9]; // 단의 아래 끝: 경지×3 + 숙련(초입 0·완숙 1·극 2)
const lvOf = P => P.realm * 3 + (P.stage || 0);
const LV_TXT = l => `${['범인', '삼류', '이류', '일류', '절정'][Math.floor(l / 3)]} ${['초입', '완숙', '극'][l % 3]}`;
CU.STAGE_LO = STAGE_LO;
CU.inGwan = P => !!(P.cult && P.cult.gwan && P.cult.gwan.in && !P.cult.gwan.out);
function gtStat(s, k, r, real) { const T = CU.stats.gwanT || (CU.stats.gwanT = { entry: {}, st: {}, byLv: {}, reach: {}, grad: {} }); const o = T.st[s] || (T.st[s] = {}); bump(o, k); const b = T.byLv[real] || (T.byLv[real] = {}); bump(b, s + ':' + k); }
function* gwanYear(P, f) {
  const i = I(), J = i.J, cu = P.cult, g = cu.gwan;
  const T = CU.stats.gwanT || (CU.stats.gwanT = { entry: {}, st: {}, byLv: {}, reach: {}, grad: {} });
  if (!g.in) {
    g.in = P.year; g.st = 1; g.fail = 0; CU.stats.gwan++; bump(T.entry, P.age);
    /* 이미 몸이 앞선 관생은 제 몸에 맞는 단부터 치른다(2026-12-22 QA 03d: 일류에게 삼류 단 시험) */ { const lv0 = lvOf(P); while (g.st < 5 && STAGE_LO[g.st + 1] <= lv0) { g.passed = g.st; g.st++; } }
    if (P.plan === '폐관' || P.plan === '강호 유람') { i.say(P, P.plan === '폐관' ? '석실 문을 걸려던 참에 마도관의 명부가 내 이름을 불렀다. 교도의 자식에게 마도관은 고르는 길이 아니다. 문 걸 뜻은 접었다.' : '떠나려던 길은 접었다. 교도의 자식에게 마도관은 고르는 길이 아니다.', 'muted'); P.plan = '수련'; P.flags.planUntil = P.year + 5; }
    const p = gwanPeer(P, f);
    if (P.flags.trialFail && P.flags.trialFail.done) i.say(P, '노역 반에서 버틴 아이들은 마도관 명부 맨 끝에 이름이 적혔다. 교관이 내 손등의 물린 자국을 보고 코웃음을 쳤다. "독충에 손 뺀 놈이구나. 여기서는 한 번 빼면 목이 빠진다."', 'muted', P.month);
    i.say(P, `열다섯이 된 교도의 자식들이 마도관에 들었다. 문이 닫히자 교관이 말했다. "첫해는 배우기만 한다. 이듬해부터 해마다 한 단씩, 다섯 단을 넘는다. 두 번 떨어지는 놈은 내보낸다. 시험에서 죽는 놈은 거름이 된다." 같은 방에 배정된 ${J(p.name, '이가')} 나를 위아래로 훑었다. 첫 밥그릇을 두고 다툴 상대였다.`, 'big', P.month);
    P.events.push(`${P.age}세에 마도관에 들었다`);
  }
  if (g.out) return;
  // 마도관은 관생을 시험에서 죽이지, 매와 독의 상처로 썩혀 죽이지 않는다: 교의 의원이 해마다 상처를 돌본다(2026-12-10 조정)
  if ((P.wounds || []).some(w => w.left > 0) && !g.healY) { g.healY = 1; i.treatWound(P, 0.3, '마도관의 의원이 상처에 검은 고약을 처발랐다. 쓰라렸지만 살이 빨리 차올랐다. 교는 다 벼리지 않은 칼을 녹슬게 두지 않는다.'); i.treatWound(P, 0.3); }
  else if ((P.wounds || []).length) { i.treatWound(P, 0.3); i.treatWound(P, 0.3); }
  // 마도관의 한 해: 새벽 토납과 단약, 저녁 대련. 몸이 한 해 치만큼 자란다(첫해는 시험 없이 배우기만 한다)
  i.surge(P, { prog: 25, qiTo: 0.55 });
  gwanGrow(P, g);
  // 배움: 한 해에 하나쯤, 시험과는 따로
  if (P.R() < 0.6) {
    const fit = GWAN.filter(x => !LIFE.seasonOk || LIFE.seasonOk(P, x[2])), left = fit.filter(x => !(g.seen || []).includes(x[0])), e = left.length ? left[0] : pk(P, fit); /* 한여름에 한겨울 설산 행군이 왔다 */ (g.seen = g.seen || []).push(e[0]);
    const p = gwanPeer(P, f), fill = s => s.replace(/\{p\}(가|이|는|은|를|을|와|과|다)?(?![가-힣])/g, (_, j) => j ? I().J(p.name, { 가: '이가', 이: '이가', 는: '은는', 은: '은는', 를: '을를', 을: '을를', 와: '과와', 과: '과와', 다: '이다' }[j]) : p.name).replace(/\{p\}/g, p.name); // 조사 아닌 말이 붙은 {p}(보다 등)도 이름으로 채운다 // 받침 따라 조사(2026-12-13 QA: 「형운가 눈 속에」)
    const c = yield { ask: '마도관의 배움', text: fill(e[2]), who: p, options: e[3].map(o => [fill(o[0]), o[1]]) };
    const own = rpOwn(P, e[3].map(o => fill(o[0])), c);
    if (!own) i.say(P, fill(e[2]), 'act', P.month);
    if (own) { /* 대응 층의 수가 이 배움의 결말이다 */ } else if (e[0] === 'pair') {
      if (c === 0) { const r = i.check(P, '근력', 45); if (r.ok) { g.pts += 2; p.bond -= 15; i.say(P, `${J(p.name, '이가')} 모래 위에 엎어졌다. 그날 밤 나는 밥을 먹었고 ${J(p.name, '은는')} 벽만 보고 누웠다.`, 'ok', P.month); } else { g.pts -= 1; i.say(P, `${J(p.name, '이가')} 내 밥그릇을 가져갔다. 미안하다는 눈빛이었지만 그릇은 돌려주지 않았다.`, 'ng', P.month); } }
      else { const r = i.check(P, '정교', 55); p.bond -= 20; if (r.ok) { g.pts += 1; i.say(P, `${J(p.name, '이가')} 이긴 밥그릇을 밤중에 비웠다. 아침에 ${J(p.name, '은는')} 빈 그릇을 들고 방 안을 둘러보았다. 교관은 알고도 웃었다. "훔쳐 먹는 것도 힘이다."`, 'ok', P.month); } else { g.pts -= 1; i.say(P, `${J(p.name, '이가')} 깨어 교관을 불렀다. 등에 채찍을 맞았다. ${J(p.name, '은는')} 내 몫의 밥까지 받았다.`, 'ng', P.month); i.hurtMe(P, 1, { kind: '외상', part: '등', why: '마도관 교관의 매를 맞아' }); } }
    } else if (e[0] === 'poison') {
      if (c === 0) { const r = i.check(P, '지속', 50); if (r.ok) { g.pts += 1; i.say(P, '사흘 만에 열이 내렸다. 혀끝에 쓴맛이 오래 남았다.', 'ok', P.month); } else { if (P.R() < 0.05) { CU.stats.gwanMe = (CU.stats.gwanMe || 0) + 1; i.die(P, '마도관에서 먹은 독을 이기지 못하고', 'sick'); return; } i.hurtMe(P, 1, { kind: '내상', why: '마도관에서 먹은 독에' }); } }
      else { p.bond -= 30; g.pts += 1; if (P.R() < 0.45) { p.alive = false; p.died = P.year; CU.stats.gwanDead++; i.say(P, `사발을 먼저 비웠다. 새벽에 열이 내렸다. ${J(p.name, '은는')} 아침에 일어나지 않았다. 교관은 빈 사발을 보고 고개를 끄덕였다.`, 'ng', P.month); } else i.say(P, `사발을 먼저 비웠다. ${J(p.name, '은는')} 사흘을 앓고 일어나 나를 오래 쳐다보았다. 그 눈을 잊지 않을 것이다.`, 'ng', P.month); }
    } else if (e[0] === 'march') {
      if (c === 0) { const r = i.check(P, '지속', 55); if (r.ok) { p.bond += 25; g.pts -= 1; i.say(P, `${J(p.name, '을를')} 업고 산을 넘었다. 교관은 명부의 내 이름 옆에 줄을 하나 그었다. "남을 업는 놈은 언젠가 업힌 놈 칼에 죽는다." ${J(p.name, '은는')} 고맙다는 말을 하지 않았다.`, 'ok', P.month); } else { i.say(P, '둘 다 눈 속에 쓰러졌다. 뒤따르던 교관이 둘을 썰매에 던져 실었다. "다음엔 버리고 간다."', 'ng', P.month); i.hurtMe(P, 1, { kind: '외상', part: '다리', why: '설산에서 동기를 업고 가다' }); } }
      else { g.pts += 1; if (P.R() < 0.6) { p.alive = false; p.died = P.year; CU.stats.gwanDead++; i.say(P, `돌아보지 않았다. 봄에 눈이 녹자 ${J(p.name, '이가')} 그 자리에서 나왔다고 한다.`, 'ng', P.month); } else { p.bond -= 40; i.say(P, `${J(p.name, '은는')} 기어서 돌아왔다. 발가락 셋을 잃었다. 그 뒤로 나와 눈을 마주치지 않는다.`, 'ng', P.month); } }
    } else if (e[0] === 'first') {
      if (c === 0) { g.pts += 2; P.kills = (P.kills || 0) + 1; P.align = Math.max(-100, P.align - 5); i.say(P, '칼이 생각보다 쉽게 들어갔다. 교관이 내 어깨를 두드렸다. 그 밤 꿈에 그 무사의 눈이 나왔다.', 'ng', P.month); if (P.flags.maHeart) { const q = i.qn(P); q.ma = Math.min(100, q.ma + 2); } }
      else { g.pts -= 2; i.say(P, `칼을 내렸다. 교관이 다른 관생에게 칼을 넘겼다. 그는 망설이지 않았다. 나는 그 밤 형틀에 매달렸다.`, 'ng', P.month); i.hurtMe(P, 1, { kind: '외상', part: '등', why: '마도관에서 벌을 받아' }); }
    }
  }
  if (!P.alive) return;
  // 첫해 끝: 기초 토납과 교의 단약으로 대개 삼류의 문턱을 넘는다. 뼈대가 따라 주지 않는 몸은 범인으로 남아 1단에서 떨어진다
  if (P.year === g.in) {
    if (P.realm === 0 && P.arts.length && P.R() < 0.85) { P.qi = Math.max(P.qi || 0, (i.REQQI && i.REQQI[1]) || 0); P.capa = Math.max(P.capa || 0, P.qi); LIFE.enterRealm(P, 1); P.events.push(`${P.age}세에 마도관 첫해를 버티고 삼류에 들었다`); i.say(P, '마도관의 첫 겨울이 끝날 무렵 단전에 처음으로 뜨거운 덩어리가 맺혔다. 교관이 손목을 짚어 보더니 명부에 적었다. 삼류.', 'realm', 12); }
    return;
  }
  P.month = 10 + Math.floor(P.R() * 2);
  const res = yield* stageTest(P, f, g.st);
  if (!P.alive) return;
  if (res === 'pass') { bump(T.reach, g.st); g.passed = g.st; g.st++; if (g.passed === 2 || g.passed === 4) gwanArt(P, f, g.passed === 2 ? 1 : 2); }
  else if (res === 'fail') { g.fail = (g.fail || 0) + 1; if (g.fail >= 2) return yield* gwanEnd(P, f, 'out'); i.say(P, `${DAN(g.st)}을 다시 치른다. 한 번 더 떨어지면 내보낸다.`, 'muted', P.month); }
  else if (res === 'out' || res === 'quit') return yield* gwanEnd(P, f, res);
  if (g.st > 5 || P.year - g.in >= 5) yield* gwanEnd(P, f, 'done');
}
// 마도관은 교에서 가장 독한 과정이다(2026-12-10 조정): 단약, 독한 수련, 교관의 손이 한 해에 한 걸음 남짓 몸을 밀어 올린다.
// 평범한 관생은 이류로, 뛰어난 몇은 일류 초입으로 나선다. 단의 기준(STAGE_LO)과 맞춘다. 뼈대와 오성이 좋을수록, 시험에서 눈에 들수록 빠르다
function gwanGrow(P, g) {
  const i = I();
  if (P.year === g.in || P.flags.crippled || !P.arts.length || P.realm < 1) return;
  const z = (((P.apt && P.apt.근골) || 52) + ((P.apt && P.apt.오성) || 52) - 104) / 21;
  const p = Math.max(0.05, Math.min(0.8, 0.22 + 0.2 * z + 0.03 * (g.pts || 0)));
  const steps = 1 + (P.R() < p ? 1 : 0), lv0 = lvOf(P);
  for (let k = 0; k < steps && lvOf(P) < 10; k++) {
    if (P.stage < 2) { P.stage++; const rp = P.realmPractice; if (rp) rp.progress = Math.max(rp.progress || 0, P.stage * 50); }
    else if (P.realm < 3) { const to = P.realm + 1; if (i.NEXT[to] && P.enl < i.NEXT[to][1]) i.surge(P, { enl: i.NEXT[to][1] - P.enl }); P.qi = Math.max(P.qi || 0, (i.REQQI && i.REQQI[to]) || 0); P.capa = Math.max(P.capa || 0, P.qi); LIFE.enterRealm(P, to); P.events.push(`${P.age}세에 마도관에서 ${['', '삼류', '이류', '일류'][to]}에 들었다`); }
  }
  // 저녁 대련과 교관의 손찌검이 주무공과 심법을 한 해에 두 성쯤 밀어 올린다(경지가 허락하는 데까지)
  for (const a of [i.mainArt(P), i.heartArt(P)].filter((x, k, l) => x && !x.lock && l.indexOf(x) === k)) { const cap = i.sungCap(P, a), now = i.s12(a); if (now < cap) a.sung = Math.max(a.sung, Math.floor(Math.min(cap, now + 2) * i.artMax(a.def) / 12)); }
  if (lvOf(P) > lv0) { const MD = ['마도관의 한 해가 몸에 쌓였다. 피를 토하며 삼킨 단약과 매일의 대련이 단전을 밀어 올렸다.', '같이 들어온 아이들 자리가 또 몇 비었다. 나는 살아남았고, 단전이 한 뼘 더 차올랐다.', '교관의 매가 줄었다. 맞기 전에 피하는 법을 몸이 먼저 알았다.', '겨울 대련장에서 피가 얼어붙었다. 봄이 되자 내공이 한 갈래 더 돌았다.']; /* 해마다 같은 문장(2026-12-13 QA) */ i.say(P, `${MD[(P.age || 0) % MD.length]} 교관이 손목을 짚고 명부에 적었다. ${LV_TXT(lvOf(P))}.`, 'realm', 9); }
}
// 단을 넘은 관생에게 교의 무공을 내린다(2단을 넘으면 이류의 무공, 4단을 넘으면 일류의 무공). 교관이 몸에 새겨 넣어 반쯤 익은 채로 시작한다
function gwanArt(P, f, G) {
  const i = I(); let got = 0;
  for (const role of ['공격', '심법']) {
    const cur = role === '공격' ? i.mainArt(P) : i.heartArt(P); if (cur && i.gIdx(cur.def.g) >= G) continue;
    const d = i.factionArt(P, f.id, G, role); if (!d || i.gIdx(d.g) < G || ((d.roles || [d.role]).indexOf(role) < 0)) continue;
    i.learn(P, d, '마도관 교관에게'); const a = P.arts.find(x => x.def === d); if (!a) continue;
    a.sung = Math.max(a.sung, Math.floor(Math.min(i.sungCap(P, a), 6) * i.artMax(d) / 12)); got++;
    if (role === '공격' && P.useArt && P.useArt !== a) P.useArt = null;
  }
  if (got) i.say(P, `단을 넘은 관생들만 들어가는 안쪽 연무장 문이 열렸다. 교관이 교의 ${G >= 2 ? '일류' : '이류'} 무공 구결을 귀에 대고 한 번 읊었다. 두 번은 읊지 않는다. 그날 밤부터 손발이 그 길을 따라 움직이도록 맞았다.`, 'art', P.month);
}
// 승단시험. 'pass' | 'fail' | 'out'(탈락: 몸이 망가지거나 크게 져서) | 'quit'(스스로 그만둔다)
function* stageTest(P, f, s) {
  const i = I(), J = i.J, g = P.cult.gwan, p = gwanPeer(P, f), lv = lvOf(P), lo = STAGE_LO[s], gap = lv - lo;
  const real = LV_TXT(Math.min(14, lv));
  const T = [null,
    ['백인 비무', `${DAN(s)} 시험은 백인 비무다. 관생 백이 모래판에 둘씩 올라 지는 쪽이 내려간다. 세 번 이기면 붙는다.`, ['정면으로 붙는다', '근력·반응'], ['약해 보이는 상대만 골라 붙는다', '수읽기. 교관이 보고 있다']],
    P.R() < 0.5 ? ['기관진', `${DAN(s)} 시험은 기관진이다. 바닥이 꺼지고 벽에서 독침이 나오는 복도를 해가 지기 전에 지나야 한다. 앞서 들어간 관생의 비명이 들린다.`, ['혼자 뚫는다', '순발·반응'], [`${J(p.name, '을를')} 앞세워 함정을 밟게 한다`, '지략. 그는 알게 된다']]
      : ['깃발 뺏기', `${DAN(s)} 시험은 깃발 뺏기다. 관생 열이 한 조가 되어 산꼭대기의 깃발을 가져온다. 깃발을 든 사람의 조만 붙는다. 같은 조에 ${J(p.name, '이가')} 있다.`, ['조를 이끌고 올라간다', '근력·지략'], ['깃발을 잡는 순간 조를 버리고 혼자 내려온다', '순발. 조원들이 원수가 된다']],
    ['요수 사냥', `${DAN(s)} 시험은 사냥이다. 십만대산 골짜기에 풀어 둔 요수의 송곳니를 가져와야 한다. 지난해에는 셋이 돌아오지 않았다.`, ['정면으로 사냥한다', '근력·반응. 다칠 수 있다'], [`${J(p.name, '이가')} 몰아 놓은 짐승을 가로챈다`, '순발. 그가 다친다']],
    P.R() < 0.6 ? ['교두와의 대련', `${DAN(s)} 시험은 교두와의 대련이다. 이기라는 것이 아니다. 교두 앞에서 서른 합을 버티면 붙는다. 버티지 못하면 교두가 손을 거두지 않는다.`, ['서른 합을 버틴다', '지속·반응'], ['교두의 옛 상처를 노린다', '수읽기. 교두가 기억한다']]
      : ['논무', `${DAN(s)} 시험은 논무다. 장로 셋 앞에서 마공의 이치를 논한다. 말이 막히면 떨어진다. 맞은편에 ${J(p.name, '이가')} 앉았다.`, ['이치로 맞선다', '이해·학식'], [`${p.name}의 말에서 배교의 냄새를 찾아 고한다`, '지략. 그는 끌려간다']],
    ['정파 무인과의 생사결', `마지막 ${DAN(s)} 시험이다. 교가 납치해 온 정파 무인이 철창 안에서 칼을 받았다. 석 달을 굶기고 혈도 몇 곳을 막아 두었지만 일류의 손이다. 둘 중 하나만 철창을 나간다.`, null, null],
  ][s];
  const opts = s === 5 ? [['칼을 받는다', '생사결'], ['기권한다', '마도관을 그만둔다']] : [T[2], T[3], ['기권한다', '마도관을 그만둔다']];
  const c = yield { ask: `마도관 ${DAN(s)} 시험: ${T[0]}`, text: T[1] + ' ' + (gap >= 2 ? '이 단에 선 관생들 가운데 내 몸이 한참 앞서 있다. 교관도 그것을 안다.' : gap >= 0 ? '이 단의 문턱에 내 몸이 겨우 닿아 있다. 한 수만 밀려도 떨어진다.' : '이 단의 관생들은 나보다 한 자락 위다. 몸이 아직 이 단에 닿지 않았다.'), /* 시스템 말(경지 구간) 대신 몸으로 느끼는 차이(L-A180) */ who: s === 5 ? null : p, options: opts };
  i.say(P, T[1], 'act', P.month);
  if (c === opts.length - 1) { gtStat(s, 'quit', 0, real); i.say(P, pk(P, ['기권했다. 교관이 내 이름 옆에 줄을 그었다. "그만두는 놈은 거름도 못 된다."', '목검을 내려놓았다. 관생들의 눈이 등에 꽂혔다. 그날로 마도관 문 밖에 짐이 놓였다.']), 'ng', P.month); return 'quit'; }
  if (s === 5) {
    const n = i.makeNpc(P, '붙잡힌 정파 무인', [0, 0], { band: [3, 3] }); n.t = '정'; n.stage = 0; n.qiK = 0.6; n.g = Math.min(n.g, 2); n.sung = Math.min(n.sung, 7); n.real = Math.min(n.real || 0, 200); // 석 달을 철창에서 굶었고 혈도 몇 곳이 막혀 있다
    const r = yield* i.fightAsk(P, n, '마도관 마지막 시험', { lethal: true, forced: true, indoor: true, why: '마도관 마지막 시험' }); if (!P.alive) { gtStat(s, 'dead', 0, real); return 'out'; }
    if (r && r.win) { gtStat(s, 'pass', 0, real); P.kills = (P.kills || 0) + 1; i.say(P, '철창 문이 열렸다. 나 혼자 걸어 나왔다. 장로석에서 누군가 내 이름을 물었다.', 'big', P.month); return 'pass'; }
    gtStat(s, 'fail', 0, real); i.say(P, '정파 무인의 칼이 내 칼을 쳐냈다. 교관들이 철창에 뛰어들어 그를 베었다. 살려 준 것이 아니다. 시험을 끝낸 것이다.', 'ng', P.month); return 'fail';
  }
  // 경지가 단의 폭 위면 거의 붙고, 아래 끝에서 하나 넘게 모자라면 거의 떨어진다
  const stat = c === 0 ? { 1: '근력', 2: T[0] === '기관진' ? '순발' : '근력', 3: '근력', 4: T[0] === '논무' ? '이해' : '지속' }[s] : { 1: '수읽기', 2: T[0] === '기관진' ? '지략' : '순발', 3: '순발', 4: T[0] === '논무' ? '지략' : '수읽기' }[s];
  // 단의 폭 아래(모자람) 25% · 아래 끝 60% · 위 끝 80% · 폭 위 95%. 그날의 몸놀림(판정)이 조금 더한다. 꾀를 쓰면 조금 쉽다
  const base = [0.05, 0.25, 0.6, 0.8, 0.95][Math.max(0, Math.min(4, gap + 2))], rc = i.check(P, stat, 50);
  const pr = Math.min(0.97, base + (rc.ok ? 0.08 : -0.08) + (c === 1 ? 0.1 : 0)), u = P.R();
  const r = { ok: u < pr, crit: u < pr * 0.15 };
  if (c === 1) { P.align = Math.max(-100, P.align - 4); p.bond -= 30; if (T[0] === '논무' && r.ok) { p.alive = false; p.died = P.year; CU.stats.gwanDead++; } }
  if (r.ok) {
    gtStat(s, 'pass', 0, real); g.pts = (g.pts || 0) + (r.crit ? 2 : 1);
    i.say(P, c === 1 ? pk(P, [`붙었다. ${J(p.name, '은는')} 그 뒤로 나를 똑바로 보지 않는다. 보지 않는 눈이 더 무섭다.`, '붙었다. 교관이 말했다. "꾀도 힘이다. 들키지 않는 동안은."']) : pk(P, ['붙었다. 교관이 명부의 내 이름 옆에 점을 찍었다.', `붙었다. 같은 날 시험을 친 관생 가운데 붙은 것은 셋에 하나였다.`]), 'ok', P.month);
    if (T[0] === '논무' && c === 1) i.say(P, `${J(p.name, '은는')} 그날 밤 형당으로 끌려갔다. 돌아오지 않았다.`, 'ng', P.month);
    return 'pass';
  }
  // 떨어졌다. 사냥·기관진은 몸을 잃을 수 있다
  const harsh = s === 3 || T[0] === '기관진' || T[0] === '교두와의 대련';
  if (harsh && P.R() < 0.3) { i.hurtMe(P, 3, { kind: '외상', part: pk(P, ['다리', '팔', '얼굴']), why: `마도관 ${DAN(s)} 시험에서`, maim: true }); if (!P.alive) { gtStat(s, 'dead', 0, real); return 'out'; } if (P.R() < 0.5) { gtStat(s, 'out', 0, real); i.say(P, '들것에 실려 나왔다. 교관이 명부에서 내 이름을 지웠다. "망가진 칼은 다시 벼리지 않는다."', 'ng', P.month); return 'out'; } }
  else if (harsh) i.hurtMe(P, 1, { kind: '외상', why: `마도관 ${DAN(s)} 시험에서` });
  gtStat(s, 'fail', 0, real); i.say(P, `떨어졌다. ${gap < 0 ? '아직 이 단을 넘을 몸이 아니었다.' : '몸은 됐는데 그날 손이 따라 주지 않았다.'}`, 'ng', P.month);
  return 'fail';
}
// 마도관을 나선다: 붙은 단까지로 첫 자리, 그리고 배속될 대
// 마도관을 다 넘지 못한 교도도 배속된 대에서 교의 기초 무공 하나는 받는다. 교는 칼받이에게도 칼 쓰는 법은 가르친다(원장 L-A155: 마교 생 대부분이 범인·삼류로 끝났다)
function baseArt(P, f, how) { const i = I(); if (P.arts.some(a => i.gIdx(a.def.g) >= 1 && (a.def.roles || [a.def.role]).includes('공격'))) return; const d = i.factionArt(P, f.id, 1, '공격'); if (d) i.learn(P, d, how); }
function* gwanEnd(P, f, how) {
  const i = I(), J = i.J, cu = P.cult, g = cu.gwan, T = CU.stats.gwanT;
  g.out = P.year;
  const n = g.passed || 0, setR = r => { if (P.member && P.member.rank < r) { P.member.rank = r; P.member.rankY = P.year; } };
  const UNITS = ['흑풍대', '혈랑대', '마검대', '암혈대', '철혈대'];
  const k = how !== 'done' ? how : n >= 5 ? (g.pts >= 7 ? 'first' : 'top') : n >= 4 ? 'mid4' : n >= 3 ? 'low3' : 'low';
  bump(T.grad, k); bump(CU.stats.grad, k);
  if (n >= 1 && n < 3) {
    cu.unit = pk(P, UNITS);
    i.say(P, `${how === 'quit' ? '마도관을 그만두었다' : how === 'out' ? '마도관에서 내쳐졌다' : '다섯 해가 지났다'}. ${UPTO(n)}까지 넘었다. 띠 없는 교도로 ${cu.unit}의 말석에 배속되었다. 띠는 이제 누군가에게서 빼앗아야 한다.`, 'big', P.month);
    P.events.push(`${P.age}세에 마도관을 ${UPTO(n)}까지 넘고 ${cu.unit}의 교도가 되었다`);
    baseArt(P, f, cu.unit + '의 대주에게');
    return;
  }
  if (how === 'quit' || how === 'out' || n < 3) {
    cu.sasuk = 1;
    i.say(P, how === 'quit' ? '마도관을 그만두었다. 띠 없는 교도로 사석대에 이름이 올랐다. 싸움이 나면 맨 앞에 서는 자리다.' : how === 'out' ? '마도관에서 내쳐졌다. 띠 없는 교도로 사석대에 이름이 올랐다.' : `다섯 해가 지났다. ${n ? `${UPTO(n)}까지밖에 넘지 못했다.` : '한 단도 넘지 못했다.'} 띠 없이 사석대로 간다.`, 'big', P.month);
    P.events.push(`${P.age}세에 마도관을 ${how === 'quit' ? '그만두고' : how === 'out' ? '내쳐지고' : '끝줄로 나와'} 사석대에 들었다`);
    baseArt(P, f, '사석대의 조장에게');
    return;
  }
  cu.unit = pk(P, UNITS);
  const rank = n >= 5 ? 3 : n >= 4 ? 2 : 1; setR(rank);
  P.merit += [0, 5, 10, 20][rank];
  const head = `마도관 문을 나섰다. 다섯 해 전 함께 들어간 관생 가운데 다섯 단을 다 넘은 것은 열에 하나가 안 되었다. `;
  i.say(P, head + (k === 'first' ? `다섯 단을 첫손으로 넘었다. 상급 무사의 붉은 띠를 받고 ${cu.unit}에 배속되었다. 다음은 대주 시험이다.` : rank === 3 ? `다섯 단을 다 넘었다. 상급 무사의 띠를 받고 ${cu.unit}에 배속되었다.` : rank === 2 ? `네 단을 넘었다. 중급 무사의 띠를 받고 ${cu.unit}에 배속되었다.` : `세 단을 넘었다. 하급 무사의 띠를 받고 ${cu.unit}에 배속되었다.`), 'big', P.month);
  P.events.push(`${P.age}세에 마도관을 ${UPTO(n)}까지 넘고 ${cu.unit}의 ${['', '하급', '중급', '상급'][rank]} 무사가 되었다`);
  if (k === 'first' ? P.R() < 0.6 : rank === 3 ? P.R() < 0.2 : false) yield* mentor(P, f, k === 'first' ? '마도관 수석' : '마도관 다섯 단');
}

const stays = (P, b) => !!(b.v2id && G.V2 && G.V2.stays && G.V2.stays(P, b)); // 이름난 사람은 이름 없는 동료의 죽음에 뽑히지 않는다
// 전면전의 사석대: 아랫자리 교도는 맨 앞줄에 선다. 교는 앞줄이 몇이나 죽는지 세지 않는다
function* sasuk(P, f, st) {
  const i = I(), J = i.J; CU.stats.sasuk++;
  const tgt = st.fn || '정파';
  i.say(P, `${J(f.n, '이가')} ${tgt}의 진을 치기로 했다. 맨 앞에 서는 것은 아랫자리 교도들이다. 정예는 뒤에 선다. 단주가 말했다. "앞줄은 길을 여는 돌이다. 돌은 이름이 없다."`, 'act', P.month);
  const g = i.foeGroup(P, `${tgt}의 선봉 대주`, null, 14 + Math.floor(P.R() * 10));
  const res = yield* i.squadFight(P, 10, g); if (!P.alive) return;
  const fell = 15 + Math.floor(P.R() * 15);
  i.say(P, `앞줄 서른 가운데 돌아온 것은 ${30 - fell}이었다. 정예들은 우리가 연 길로 들어가 공을 세웠다. 죽은 자의 이름을 묻는 사람은 없었다.`, res.win ? 'muted' : 'ng', P.month);
  const co = P.bonds.filter(b => b.alive && !b.gone && !b.captive && b.rels.some(r => ['동료', '벗'].includes(r)) && b.fid === f.id && !stays(P, b));
  if (co.length && P.R() < 0.5) { const b = pk(P, co); b.alive = false; b.died = P.year; i.say(P, `${J(b.name, '은는')} 돌아오지 못했다. 그의 칼은 다음 날 다른 교도에게 넘어갔다.`, 'ng', P.month); }
  if (res.win) { P.merit += 12; P.kills = (P.kills || 0) + 1 + Math.floor(P.R() * 3); if (P.cult.sasuk && P.R() < 0.4) { P.cult.sasuk = 0; i.say(P, '살아 돌아온 앞줄 몇이 뒷줄로 옮겨졌다. 나도 그중 하나였다.', 'ok', P.month); } }
}

// ---------- 5. 바깥에서 온 지원자(2026-12-09 사용자: 무사 지원하고, 대신 사람 아끼지 않고 갈아넣는 느낌) ----------
// 장르 공통: 마교는 갈 데 없는 자를 받는다. 정파에 쫓기는 자, 정파에 원수가 있는 자, 굶주린 자. 과거는 묻지 않되
// 입교 시험에서 많이 죽거나 몸이 망가지고, 살아 나온 외인은 사석대(맨 앞줄·미끼·숙청의 먹잇감)에서 시작한다.
// 오르는 길은 강자존뿐이다. 윗자리 교도에게 도전해 이기거나, 싸움에서 공을 세워야 한다(promote의 햇수 승급은 막는다)
const KN = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘'];
CU.stats.vol = { offer: {}, take: 0, pass: 0, dead: 0, crip: 0, out: 0, duty: {}, mateDead: 0, duel: { win: 0, lose: 0 }, up: 0, foe: { win: 0, lose: 0 } };
// 무엇이 나를 교로 떠미는가. 하나도 없으면 교는 오지 않는다
function despair(P) {
  const i = I(), ap = P.flags.apostate;
  if (P.flags.gongjeok) return { k: 'hunt', why: '무림맹이 나를 무림공적으로 쫓는다' };
  if (P.wanted > P.year) return { k: 'hunt', why: '관아 방에 내 얼굴이 붙었다' };
  if (ap && P.year - ap.y < 15 && i.facDef(ap.fid)) return { k: 'hunt', why: `${i.facDef(ap.fid).n}의 추격자가 뒤를 밟는다` };
  const foe = (P.bonds || []).find(b => b.alive !== false && !b.gone && (b.rels || []).includes('원수') && b.fid && (i.facDef(b.fid) || {}).t === '정');
  if (foe) return { k: 'grudge', n: foe, why: `원수 ${J0(foe.name, '이가')} ${i.facDef(foe.fid).n}의 그늘에 있다` };
  if ((P.cnt && P.cnt.굶주림 || 0) >= 1 && P.wealth < 1) return { k: 'hunger', why: '굶은 지 해가 넘었다' };
  return null;
}
const J0 = (a, b) => I().J(a, b);
function liveCult(P) {
  const near = I().nearFactions(P, isCult, 260);
  if (near.length) return { f: near[0], near: true };
  const l = (G.FACTIONS || []).filter(f => isCult(f) && I().factionAlive(P, f.id));
  if (!l.length) return null;
  const w = P.world && P.world.F;
  return { f: l.sort((a, b) => ((w && w[b.id] && w[b.id].pow) || b.prestige || 0) - ((w && w[a.id] && w[a.id].pow) || a.prestige || 0))[0], near: false };
}
// life.js recruitOffers가 소속 없는 사람에게 부른다. 한 해에 한 번만 따진다
CU.recruitOffer = function (P) {
  if (P.member || P.force || P.age < 15 || P.age > 40 || P.realm > 3 || P.flags.cuVolDone || P.flags.cuRecY === P.year || (P.flags.cuRecNo > P.year - 3)) return null;
  P.flags.cuRecY = P.year;
  const d = despair(P); if (!d) return null;
  const c = liveCult(P); if (!c) return null;
  // 교의 땅 가까이에서는 누구든, 중원에서는 쫓기거나 원한이 깊은 자에게 교의 모집책이 먼저 닿는다. 굶주린 자에게는 흉년·전란에만 포교사가 온다
  const war = P.era && P.era.dz && P.era.dz.war >= 0.3;
  const p = c.near ? 0.5 : d.k === 'hunt' ? 0.3 : d.k === 'grudge' ? 0.2 : war ? 0.15 : 0;
  if (!(P.R() < p)) return null;
  const x = Object.assign({ f: c.f, near: c.near }, d); bump(CU.stats.vol.offer, d.k);
  return { n: `${c.f.n}의 모집책`, hint: `${d.why}. 교는 과거를 묻지 않는다. 대신 입교 시험에서 많이 죽는다`, go: function* () { yield* recruitGo(P, x); } };
};
function* recruitGo(P, x) {
  const i = I(), J = i.J, f = x.f;
  const n = i.makeNpc(P, `${f.n}의 모집책`, [0, 1], { fac: f }); n.org = f.n; n.fid = f.id;
  const lead = x.k === 'hunt'
    ? `주막 구석의 사내가 내 얼굴을 알아보았다. ${x.why}고 했다. 그런데 사람을 부르지 않았다. "${f.n}에서 왔소. 교는 과거를 묻지 않소. 정파가 쫓는 사람을 정파가 들어오지 못하는 땅에서 받아 주지."`
    : x.k === 'grudge'
      ? `${J(x.n.name, '을를')} 죽이고 싶다는 말이 어디로 샌 모양이다. 낯선 사내가 찾아왔다. ${f.n} 사람이라 했다. "혼자서는 평생 그자 그림자도 못 밟소. 교는 정파의 원수에게 칼을 주오. 다만 그 칼은 교의 것이오. 언제 휘두를지는 교가 정하지."`
      : `${x.near ? '교의 땅 어귀' : '장터 한쪽'}에 죽 솥이 걸렸다. 검은 옷을 입은 ${f.n}의 사람들이 성화를 섬기면 날마다 밥을 주고 무공도 가르친다고 했다. 줄 선 사람 옆의 노인이 중얼거렸다. 작년에 저 사람들을 따라간 동네 장정 열 가운데 소식이 온 것은 둘뿐이라고.`;
  const c = yield { ask: `${f.n}의 모집`, text: `${lead} "입교 시험이 있소. 살아서 걸어 나오면 교도요."`, who: n, npc: n, options: [['따라간다 (입교 시험)', '많이 죽거나 몸이 망가진다. 들면 교를 떠날 수 없다'], ['거절한다', '']] };
  if (rpOwn(P, ['따라간다 (입교 시험)', '거절한다'], c)) { P.flags.cuRecNo = P.year; return; }
  i.say(P, lead, 'act', P.month);
  if (c !== 0) { P.flags.cuRecNo = P.year; i.say(P, x.k === 'hunger' ? '죽 한 그릇만 받아 먹고 줄에서 빠졌다.' : '사내는 더 조르지 않았다. "서쪽 길은 늘 열려 있소."', 'muted', P.month); return; }
  CU.stats.vol.take++; P.flags.cuVolDone = P.year;
  if (!x.near) i.say(P, `${J(n.name, '을를')} 따라 서쪽으로 석 달을 걸었다. 같은 길을 가는 사람이 날마다 늘었다. 다들 어디선가 쫓겨났거나 굶주렸거나 누군가를 죽이고 싶은 얼굴이었다.`, 'act', P.month);
  yield* trial(P, f, x, n);
}
// 입교 시험: 골짜기에 몰아넣고 열흘. 걸어 나오는 자가 교도다
function* trial(P, f, x, rec) {
  const i = I(), J = i.J, V = CU.stats.vol;
  const total = pk(P, [['서른', 30], ['마흔', 40], ['쉰', 50]]);
  const mate = () => { const b = i.makeNpc(P, '입교 지원자', [-1, 0]); b.realm = P.R() < 0.55 ? 1 : P.R() < 0.8 ? 2 : 0; b.age = 17 + Math.floor(P.R() * 18); /* 새로 드는 사람은 대개 삼류·이류다 */ i.meet(P, b, '동료'); b.bond = 10; return b; };
  const a = mate(), b = mate();
  const text = `${f.n}의 입교 시험장은 바위 골짜기였다. 지원자 ${total[0]}을 몰아넣고 어귀를 막았다. 열흘 먹을 것은 열 사람 몫이었다. 교관이 말했다. "열흘 뒤 어귀를 연다. 걸어 나오는 자가 교도다. 기어 나오는 자는 생각해 보마." 같은 날 온 ${J(a.name, '과와')} ${J(b.name, '이가')} 내 곁에 자리를 잡았다.`;
  const c = yield { ask: '입교 시험', text, who: rec, options: [['혼자 버틴다', '지속·의지'], [`${J(a.name, '과와')} 등을 맞댄다`, '지략. 둘이 낫지만 배신도 있다'], ['먼저 남의 몫을 빼앗는다', '근력. 피를 본다']] };
  i.say(P, text, 'act', P.month);
  const rb = P.realm * 12;
  let r;
  if (c === 0) r = i.check(P, P.R() < 0.5 ? '지속' : '의지', 50, rb);
  else if (c === 1) { r = i.check(P, '지략', 48, rb); if (r.ok) { a.bond += 25; i.say(P, `${J(a.name, '과와')} 번갈아 잠을 잤다. 밤마다 누가 우리 쪽으로 기어 왔지만 둘이 눈을 뜨고 있으면 돌아갔다.`, 'ok', P.month); } else { a.bond -= 40; i.say(P, `엿새째 밤, 눈을 떠 보니 ${J(a.name, '이가')} 내 몫의 마른 떡을 들고 사라진 뒤였다.`, 'ng', P.month); } }
  else { r = i.check(P, '근력', 40, rb); P.align = Math.max(-100, P.align - 8); if (r.ok) { P.kills = (P.kills || 0) + 1 + Math.floor(P.R() * 2); i.say(P, '사흘째에 먼저 움직였다. 자루를 쥔 사내의 손목을 꺾고 돌로 머리를 내리쳤다. 그 뒤로 아무도 내 쪽으로 오지 않았다.', 'ng', P.month); } }
  // 함께 들어간 사람들의 끝
  for (const m of [a, b]) if (m.alive !== false && P.R() < (m === a && c === 1 && r.ok ? 0.25 : 0.6)) { m.alive = false; m.died = P.year; i.say(P, pk(P, [`${J(m.name, '은는')} 여드레째 아침 일어나지 않았다.`, `${J(m.name, '은는')} 물웅덩이를 두고 벌어진 싸움에서 머리가 깨졌다.`, `${J(m.name, '은는')} 밤에 벼랑을 타고 달아나려다 떨어졌다. 교관들은 내려가 보지도 않았다.`]), 'ng', P.month); }
  const left = Math.round(total[1] * (0.15 + P.R() * 0.15)), lw = left >= 10 ? (left >= 20 ? '스물 남짓' : '열 남짓') : KN[left];
  if (r.ok) {
    V.pass++;
    if (P.R() < 0.4) i.hurtMe(P, 1, { kind: '외상', why: '입교 시험장에서' });
    i.say(P, `열흘째 어귀가 열렸다. 걸어 나온 것은 ${total[0]} 가운데 ${lw}이었다. 기어 나온 몇은 교관이 손짓하자 잡역으로 끌려갔다. 나머지는 골짜기에 남았다.`, 'big', P.month);
    if (r.crit) { P.merit += 10; i.say(P, '교관 하나가 명부의 내 이름 옆에 점을 찍었다.', 'muted', P.month); }
    return yield* sworn(P, f, x, [a, b]);
  }
  // 떨어졌다: 죽거나, 몸이 망가져 내쳐지거나, 몸이 망가진 채로 기어 나와 받아들여진다
  const deathP = Math.max(0.05, 0.4 - P.realm * 0.12);
  if (P.R() < deathP) { V.dead++; i.die(P, `${f.n}의 입교 시험장에서 굶주리고 맞아`, 'combat'); return; }
  i.hurtMe(P, 3, { kind: '외상', part: pk(P, ['다리', '팔', '얼굴']), why: '입교 시험장에서 짓밟혀', maim: true, merciless: true });
  if (!P.alive) { V.dead++; return; }
  if (P.R() < 0.45) {
    V.pass++; V.crip++;
    i.say(P, `열흘째 어귀가 열렸을 때 나는 기어서 나왔다. 교관이 한참 내려다보더니 말했다. "기어서라도 나온 놈은 앞줄에 세울 만하다." 걸어 나온 것은 ${total[0]} 가운데 ${lw}이었다.`, 'big', P.month);
    return yield* sworn(P, f, x, [a, b]);
  }
  V.crip++; V.out++;
  i.say(P, `기어서 나왔지만 교관은 고개를 저었다. "교는 다리 끄는 놈을 먹이지 않는다." 산 아래 길가에 버려졌다. 같이 버려진 사람이 여럿이었다.`, 'ng', P.month);
  P.events.push(`${P.age}세에 ${f.n}의 입교 시험에서 몸을 잃고 내쳐졌다`);
}
// 입교의 값: 피로 맹세하고, 외인 출신은 사석대에서 시작한다
function* sworn(P, f, x, mates) {
  const i = I(), J = i.J;
  i.join(P, f.id, '입교 시험에서 살아 나와 ', 0, null, '교도');
  if (!P.member || P.member.fid !== f.id) return;
  const cu = P.cult = P.cult || { camp: null, gwan: { pts: 0, out: P.year }, peers: [] };
  cu.gwan = cu.gwan || { pts: 0, out: P.year }; cu.sasuk = 1;
  cu.vol = { y: P.year, k: x.k, mates: mates.filter(m => m.alive !== false).map(m => { m.org = f.n; m.fid = f.id; return m.id; }), foe: x.k === 'grudge' && x.n ? x.n.id : null };
  P.align = Math.max(-100, P.align - 10);
  for (const g of G.FACTIONS) if (g.t === '정') i.repAdd(P, g.id, -15);
  i.say(P, '성화 앞에서 손바닥을 갈라 피로 맹세했다. "교를 떠나는 길은 죽음뿐이다." 이름 대신 번호가 적힌 나무패를 받았다. 외인 출신이 가는 곳은 사석대다. 마도관을 나온 교도의 아이들은 우리를 "거름"이라 불렀다.', 'big', P.month);
  if (x.k === 'hunt') i.say(P, '중원의 방에는 이제 내 이름 옆에 마교도라는 말이 붙을 것이다. 다만 추격자들은 교의 땅 어귀에서 발길을 돌렸다.', 'muted', P.month);
  else if (x.k === 'grudge') i.say(P, `교는 ${J(x.n.name, '을를')} 칠 칼을 주겠다고 했다. 언제 줄지는 교가 정한다고 했다.`, 'muted', P.month);
  else { P.wealth = Math.max(P.wealth, 2); i.say(P, '그날 저녁 처음으로 배불리 먹었다. 밥값은 앞으로 몸으로 치른다.', 'muted', P.month); }
  P.events.push(`${P.age}세에 ${f.n}의 입교 시험을 살아 나와 사석대에 들었다`);
}
// 사석대의 동료: 둘이 넘게 살아 있게 채운다. 빈자리는 새 얼굴이 채우고 아무도 이름을 묻지 않는다
function volMates(P, f, quiet) {
  const i = I(), J = i.J, v = P.cult.vol;
  const l = (v.mates || []).map(id => P.bonds.find(b => b.id === id)).filter(b => b && b.alive !== false && !b.gone);
  while (l.length < 2) {
    const b = i.makeNpc(P, '사석대 교도', [-1, 0]); b.realm = P.R() < 0.55 ? 1 : P.R() < 0.8 ? 2 : 0; b.age = 17 + Math.floor(P.R() * 15); b.org = f.n; b.fid = f.id; i.meet(P, b, '동료'); b.bond = 5;
    v.mates = (v.mates || []).concat(b.id); l.push(b);
    if (!quiet) i.say(P, `빈자리에 ${J(b.name, '이가')} 들어왔다. 어디서 왔는지 묻지 않았다. 나도 그랬다.`, 'muted', P.month);
  }
  return l;
}
function fall(P, b, txt) { b.alive = false; b.died = P.year; CU.stats.vol.mateDead++; I().say(P, txt, 'ng', P.month); }
// 국지전의 미끼: 사석대가 정파 순찰대를 골짜기로 끌어낸다. 정예는 위에서 기다린다
function* bait(P, f, st) {
  const i = I(), J = i.J, [m1, m2] = volMates(P, f), tgt = st.fn || '정파';
  const text = `장로원이 접경의 ${tgt} 순찰대를 골짜기로 끌어내라 했다. 미끼는 사석대다. 대주가 말했다. "정예는 골짜기 위에서 기다린다. 너희가 다 쓰러지기 전에는 내려가지 않는다."`;
  const c = yield { ask: '사석대: 미끼', text, who: m1, options: [['맨 앞에서 달린다', '순발. 공이 크다'], [`${J(m1.name, '과와')} ${m2.name} 뒤에 붙는다`, '덜 다친다. 앞사람이 먼저 쓰러진다']] };
  i.say(P, text, 'act', P.month);
  if (c === 0) {
    const r = i.check(P, '순발', 50, P.realm * 8);
    if (r.ok) { P.merit += 12; P.cult.wins = (P.cult.wins || 0) + 1; i.say(P, '순찰대의 화살이 등 뒤에서 바람을 갈랐다. 골짜기 어귀까지 쓰러지지 않고 달렸다.', 'ok', P.month); }
    else i.hurtMe(P, 2, { kind: '외상', part: '등', why: '미끼로 달리다 화살을 맞아' });
    if (P.R() < 0.45) fall(P, m1, `${J(m1.name, '은는')} 어귀 열 걸음 앞에서 쓰러졌다.`);
  } else {
    P.merit += 3;
    fall(P, m1, `앞에서 달리던 ${J(m1.name, '이가')} 화살 셋을 맞고 넘어졌다. 넘어지면서 나를 돌아보았다.`);
    if (P.R() < 0.3) fall(P, m2, `${m2.name}도 일어나지 못했다.`);
  }
  if (!P.alive) return;
  const lost = 4 + Math.floor(P.R() * 5);
  i.say(P, `정예가 내려온 것은 사석대 열둘 가운데 ${KN[lost]}이 쓰러진 뒤였다. 순찰대는 골짜기에서 하나도 나가지 못했다. 공은 정예의 몫이 되었다.`, 'muted', P.month);
  P.kills = (P.kills || 0) + (P.R() < 0.5 ? 1 : 0);
}
// 대치의 숙청: 외인 출신은 늘 첩자로 의심받는다
function* spyHunt(P, f) {
  const i = I(), J = i.J, [m1, m2] = volMates(P, f);
  P.flags.cuSpyY = P.year;
  const text = `형당이 외인 출신 교도를 하나씩 불러냈다. 정파 첩자가 섞여 들었다는 것이다. 집법사가 내게 물었다. "같은 대의 ${m1.name}. 밤에 어디를 다니던가."`;
  const c = yield { ask: '사석대: 형당', text, who: m1, options: [['모른다고 한다', '의지. 나도 의심받는다'], [`${J(m1.name, '을를')} 판다`, '공. 그는 돌아오지 못한다']] };
  if (rpOwn(P, ['모른다고 한다', `${J(m1.name, '을를')} 판다`], c)) return;
  i.say(P, text, 'act', P.month);
  if (c === 1) { P.merit += 10; P.align = Math.max(-100, P.align - 6); m2.bond -= 20; fall(P, m1, `${J(m1.name, '은는')} 그날 밤 끌려가 돌아오지 않았다. 첩자였는지는 아무도 모른다. 대의 눈길이 나를 피했다.`); return; }
  const r = i.check(P, '의지', 50, P.realm * 6);
  if (r.ok) { m1.bond += 15; i.say(P, '집법사는 한참 나를 보다가 돌려보냈다.', 'ok', P.month); }
  else { P.merit = Math.max(0, P.merit - 5); i.say(P, '사흘 동안 형틀에 매달렸다. 손톱 셋이 빠졌다. 집법사는 끝내 아무것도 묻지 않고 풀어 주었다.', 'ng', P.month); i.hurtMe(P, 1, { kind: '외상', part: '손', why: '형당의 심문에서' }); }
  if (P.R() < 0.5) fall(P, m2, `그 달 대에서 셋이 형당에 끌려가 돌아오지 않았다. ${J(m2.name, '이가')} 그중 하나였다.`);
  else i.say(P, '그 달 대에서 셋이 형당에 끌려가 돌아오지 않았다. 빈자리는 다음 달 채워졌다.', 'muted', P.month);
}
// 대치의 대련: 진검으로 짝지어 겨룬다. 지는 쪽이 다음 싸움 맨 앞에 선다
function* drill(P, f) {
  const i = I(), J = i.J, [m1] = volMates(P, f);
  const text = `교관이 사석대를 둘씩 짝지어 진검을 쥐여 주었다. "지는 쪽은 다음 싸움에서 맨 앞에 선다." 내 짝은 ${J(m1.name, '이다')}.`;
  const c = yield { ask: '사석대: 대련', text, who: m1, options: [['베어서 이긴다', '근력. 짝이 크게 다친다'], ['겨루되 피는 보지 않는다', '정교. 지면 맨 앞줄']] };
  if (rpOwn(P, ['베어서 이긴다', '겨루되 피는 보지 않는다'], c)) return;
  i.say(P, text, 'act', P.month);
  if (c === 0) {
    const r = i.check(P, '근력', 45, (P.realm - (m1.realm || 0)) * 15);
    if (r.ok) { P.cult.wins = (P.cult.wins || 0) + 1; P.merit += 5; m1.bond -= 30; if (P.R() < 0.3) fall(P, m1, `${J(m1.name, '은는')} 베인 어깨가 덧나 보름 뒤에 죽었다. 교관은 "약한 피"라고만 했다.`); else i.say(P, `${J(m1.name, '이가')} 피를 쏟으며 모래에 무릎을 꿇었다. 교관이 내 이름을 불렀다.`, 'ok', P.month); }
    else i.hurtMe(P, 1, { kind: '외상', part: '팔', why: '사석대 진검 대련에서' });
  } else {
    const r = i.check(P, '정교', 50, (P.realm - (m1.realm || 0)) * 12);
    if (r.ok) { m1.bond += 10; P.merit = Math.max(0, P.merit - 3); i.say(P, '칼등으로만 쳐서 이겼다. 교관이 침을 뱉었다. "이번 대에는 칼이 무딘 놈들만 왔군."', 'muted', P.month); }
    else { P.cult.vol.front = P.year; i.say(P, '졌다. 다음 싸움에 나는 맨 앞줄이다.', 'ng', P.month); i.hurtMe(P, 1, { kind: '외상', why: '사석대 진검 대련에서' }); }
  }
}
// 강자존: 자리는 빼앗는 것이다. 교의 사다리(G.LADDERS.demon: 교도·하급·중급·상급 무사·대주·단주·당주·호법·장로·부교주·교주)에서
// 교도~단주는 윗자리에 도전해 꺾어서 오르고, 당주~장로는 공과 윗선(사부·교주)의 천거로 오른다. 부교주·교주는 후계 다툼의 몫이다.
// 햇수로는 어느 자리도 오르지 않는다(life.js promote가 막는다). 마도관 성적·도전·천거·싸움의 공(promote 'merit')만 자리를 바꾼다.
// 자리에 앉은 사람의 경지는 그 세력의 자리 폭(life.js ladderBand)을 따른다. 그 폭의 아래 끝에 한 단 못 미치면 도전할 수 없다
const SEAT = (G.LADDERS && G.LADDERS.demon || ['교도', '하급 무사', '중급 무사', '상급 무사', '대주', '단주·향주', '당주', '호법', '장로', '부교주', '교주']).map(x => x.split('·')[0]);
const seatNeed = (P, f, k) => { const b = LIFE.seatBand && LIFE.seatBand(P, `${f.n}의 ${SEAT[k]}`, { fac: f }); return b ? b[0] : k; };
CU.SEAT = SEAT;
CU.climbOk = function (P) { const cu = P.cult, rk = (P.member && P.member.rank) || 0, f = cultOf(P); return !!cu && !!f && rk <= 4 && P.age >= 16 && P.realm >= seatNeed(P, f, rk + 1) - 1 && ((cu.wins || 0) >= 2 || P.merit >= 20 + rk * 15) && !(cu.duelY > P.year - 2); };
function* duel(P, f) {
  const i = I(), J = i.J, cu = P.cult, rk = P.member.rank || 0, next = rk + 1, V = CU.stats.vol;
  cu.duelY = P.year;
  const seat = SEAT[next];
  const n = i.makeNpc(P, `${f.n}의 ${seat}`, [0, 1], { fac: f }); n.org = f.n; n.fid = f.id; /* 그 자리의 경지 폭(ladderBand) */
  const why = cu.vol && rk <= 1 ? '사석대에서 살아남은 공이 쌓여' : (cu.wins || 0) >= 2 ? '싸움마다 살아 돌아와' : '공이 쌓여';
  const text = `${f.n}에서 자리는 내려 주는 것이 아니라 빼앗는 것이다. ${why} ${seat} ${n.name}에게 도전할 수 있게 되었다. 지면 그 자리는 한동안 멀어지고, 이기면 그의 띠가 내 것이 된다. 교도들이 연무장 둘레에 모여들었다. 누가 이기든 상관없다는 얼굴들이었다.`;
  const c = yield { ask: next === 4 ? '대주 시험' : '강자존', text: next === 4 ? `대주 시험은 지금 대주와의 비무다. ${text}` : text, who: n, options: [['도전한다', '자리를 건 결투'], ['아직 때가 아니다', '']] };
  if (rpOwn(P, ['도전한다', '아직 때가 아니다'], c)) return;
  i.say(P, text, 'act', P.month);
  if (c !== 0) { i.say(P, pk(P, [`${J(n.name, '은는')} 연무장을 떠나는 나를 끝까지 보지 않았다. 둘레에 모였던 교도들이 하품을 하며 흩어졌다.`, `칼자루에서 손을 뗐다. 누군가 "겁먹었군" 하고 웃었다. ${n.name}의 띠는 오늘도 그의 허리에 있다.`, '아직 그 띠를 풀 손이 아니었다. 돌아서는 등 뒤로 교도들의 낮은 웃음이 따라왔다.']), 'muted', P.month); return; } // 물러서는 길에 한 줄도 없었다(4차 검수 p14)
  i.meet(P, n, '아는 사람');
  (V.duelR = V.duelR || []).push(P.realm + ':' + n.realm);
  const res = yield* i.fightAsk(P, n, '자리를 건 결투', { forced: true, why: '강자존' }); if (!P.alive) return;
  cu.wins = 0;
  if (res && res.win) {
    V.duel.win++; if (cu.vol) V.up++;
    const dead = P.R() < 0.3;
    i.say(P, dead ? `${J(n.name, '은는')} 일어나지 못했다. 그의 띠를 풀어 내 허리에 맸다. 아무도 그의 이름을 다시 부르지 않았다.` : `${J(n.name, '이가')} 무릎을 꿇었다. 그의 띠를 풀어 내 허리에 맸다. 그는 내일부터 내 아래다. 그 눈빛을 보니 등을 보이지 말아야겠다.`, 'big', P.month);
    if (dead) { n.alive = false; n.died = P.year; } else { n.bond = -40; }
    i.promote(P, true);
    if (!P.member) return;
    if (cu.sasuk && (P.member.rank || 0) >= 1) { cu.sasuk = 0; i.say(P, '사석대를 벗어났다. 이제 내가 앞줄을 세우는 쪽이다.', 'big', P.month); }
    if (P.R() < 0.25) yield* mentor(P, f, '자리를 건 결투');
  } else { V.duel.lose++; P.merit = Math.max(0, P.merit - 10); i.say(P, `${J(n.name, '은는')} 쓰러진 나를 내려다보고 침을 뱉었다. "${cu.vol ? '거름이 꽃이 되려 하는군.' : '띠는 목숨 걸고 지키는 거다. 다음엔 목을 가져가마.'}"`, 'ng', P.month); }
}
// 아래에서 올라오는 칼: 내 띠를 노리는 자는 거절할 수 없다. 지면 띠를 잃는다
function* challenged(P, f) {
  const i = I(), J = i.J, cu = P.cult, rk = P.member.rank || 0;
  cu.chY = P.year;
  // 아랫자리에서 올라오는 칼은 내가 그 자리의 폭 안에 있을 때만 온다. 화경에게 하급 무사의 띠를 걸자는 자는 없다(2026-12-10 로그 감사)
  { const b = LIFE.seatBand && LIFE.seatBand(P, `${f.n}의 ${SEAT[rk - 1]}`, { fac: f }); if (P.realm >= (b ? b[1] : rk) + 2) return; }
  const n = i.makeNpc(P, `${f.n}의 ${SEAT[rk - 1]}`, [0, 1], { fac: f }); n.org = f.n; n.fid = f.id; n.age = Math.max(16, P.age - 3 - Math.floor(P.R() * 6));
  const text = `${SEAT[rk - 1]} ${J(n.name, '이가')} 연무장 한가운데서 내 이름을 불렀다. 내 ${SEAT[rk]} 띠를 걸고 겨루자는 것이다. 교에서 도전을 받고 물러서는 자는 띠를 내놓는다.`;
  const c = yield { ask: '강자존: 도전받다', text, who: n, options: [['도전을 받는다', '지면 띠를 잃는다'], ['물러서고 띠를 내놓는다', '자리를 잃고 웃음거리가 된다']] };
  if (rpOwn(P, ['도전을 받는다', '물러서고 띠를 내놓는다'], c)) return;
  i.say(P, text, 'act', P.month);
  CU.stats.vol.chal = CU.stats.vol.chal || { win: 0, lose: 0, yield: 0 };
  const drop = () => { if (!P.member) return; P.member.rank = Math.max(0, rk - 1); P.member.rankY = P.year; i.meet(P, n, '원수'); n.bond = -30; };
  if (c !== 0) { CU.stats.vol.chal.yield++; drop(); P.merit = Math.max(0, P.merit - 15); i.say(P, `띠를 풀어 ${n.name} 발 앞에 던졌다. 그날부터 아랫것들이 내 밥그릇을 먼저 걷어 갔다.`, 'ng', P.month); return; }
  i.meet(P, n, '아는 사람');
  const res = yield* i.fightAsk(P, n, '띠를 건 결투', { forced: true, why: '강자존' }); if (!P.alive) return;
  if (res && res.win) { CU.stats.vol.chal.win++; P.merit += 5; n.bond = -40; i.say(P, pk(P, [`${J(n.name, '은는')} 팔이 부러진 채 연무장 밖으로 끌려 나갔다. 다음 달 그를 잡역 명부에서 보았다.`, `${J(n.name, '이가')} 피를 토하고 엎어졌다. 교도들은 흩어졌다. 구경거리가 끝났을 뿐이다.`]), 'ok', P.month); }
  else { CU.stats.vol.chal.lose++; drop(); i.say(P, `${J(n.name, '이가')} 내 허리의 띠를 풀어 갔다. 어제까지 내게 고개를 숙이던 자들이 그의 뒤에 줄을 섰다.`, 'ng', P.month); }
}
// 천거: 단주 위로는 꺾어서 앉는 자리가 아니다. 공이 쌓이고, 경지가 그 자리 폭에 닿고, 사부나 교주의 눈이 있어야 오른다
CU.raiseOk = function (P) { const cu = P.cult, rk = (P.member && P.member.rank) || 0, f = cultOf(P); return !!cu && !!f && rk >= 5 && rk <= 7 && P.realm >= seatNeed(P, f, rk + 1) && P.merit >= 40 + rk * 10 && !(cu.raiseY > P.year - 3); };
function* raise(P, f) {
  const i = I(), J = i.J, cu = P.cult, rk = P.member.rank || 0, seat = SEAT[rk + 1];
  cu.raiseY = P.year; CU.stats.raise = CU.stats.raise || { up: 0, no: 0 };
  const ma = cu.master > 0 && P.bonds.find(b => b.id === cu.master && b.alive !== false && (b.bond || 0) >= 10);
  const by = ma ? `사부 ${J(ma.name, '이가')} 장로원에서 내 이름을 꺼냈다` : (cu.wins || 0) >= 2 ? '싸움마다 목을 들고 돌아온 것이 교주의 귀에 들어갔다' : null;
  if (!by && P.R() < 0.6) { CU.stats.raise.no++; return; }
  const text = `${by || '쌓인 공이 명부에서 눈에 띄었다'}. ${seat}의 자리가 하나 비었다. 그 자리를 노리는 자가 나 말고도 둘이다. 앉는 날 밤부터 그들이 내 등을 볼 것이다.`;
  CU.stats.raise.up++;
  i.say(P, text, 'act', P.month);
  i.promote(P, true);
  const r = i.makeNpc(P, `${f.n}의 ${SEAT[rk]}`, [0, 1], { fac: f }); r.org = f.n; r.fid = f.id; i.meet(P, r, '원수'); r.bond = -40;
  i.say(P, `${seat} 자리를 놓친 ${J(r.name, '이가')} 축하 자리에서 잔을 들지 않았다.`, 'ng', P.month);
}
// 강한 자가 먼저 갖는다: 밥·약·무공 구결·끌려온 사람. 약한 자는 버려진다
function* mightTakes(P, f) {
  const i = I(), J = i.J, cu = P.cult, rk = P.member.rank || 0;
  cu.mtY = P.year; CU.stats.might = CU.stats.might || {};
  // 자리보다 훨씬 강한 자에게서는 아무도 빼앗지 못한다. 윗자리라도 나보다 약하면 강자존은 거꾸로 선다
  if (P.realm >= seatNeed(P, f, Math.min(SEAT.length - 1, rk + 1)) + 2) return;
  const mk = cu.mtK || (cu.mtK = {}), cool = k => !(mk[k] > P.year - 8); /* 다섯 해마다 같은 강자존 장면이 돌아왔다(2026-12-16 정독: 「끌려온 사람들」 네 번) */
  const big = i.makeNpc(P, `${f.n}의 ${SEAT[rk + 1]}`, [0, 1], { fac: f }); big.org = f.n; big.fid = f.id;
  // 다친 몸: 교는 낫는 데 쓸 약을 약한 자에게 쓰지 않는다
  if ((P.hurt || 0) >= 2 && !(cu.castY > P.year - 5)) {
    cu.castY = P.year; bump(CU.stats.might, 'cast');
    const text = (cu.castN = (cu.castN || 0) + 1) === 1 ? `다친 교도에게는 약을 주지 않는다. 대주가 명부를 넘기다 내 이름에서 손을 멈췄다. "누워 있는 자는 밥만 축낸다. 잡역으로 돌려라."` : pk(P, [`또 다쳤다. 대주는 이번엔 명부를 들여다보지도 않았다. "누운 놈 자리는 서 있는 놈이 채운다."`, `상처가 아물기도 전에 내 띠를 노리는 눈들이 늘었다. 대주가 지나가며 말했다. "일어나든지, 내려놓든지."`]); /* 다칠 때마다 같은 글이 되풀이됐다(2026-12-16 정독) */
    const c = yield { ask: '강자존: 버려지는 자', text, options: [['다친 몸으로 연무장에 선다', '의지. 버티면 남는다'], ['잡역을 받아들인다', '띠를 내려놓고 몸을 추스른다']] };
    if (rpOwn(P, ['다친 몸으로 연무장에 선다', '잡역을 받아들인다'], c)) return;
    i.say(P, text, 'act', P.month);
    if (c === 0) { const r = i.check(P, '의지', 55, P.realm * 6); if (r.ok) i.say(P, '피가 배어 나오는 붕대를 감고 날마다 연무장에 섰다. 대주는 더 말하지 않았다.', 'ok', P.month); else { i.hurtMe(P, 1, { kind: '외상', why: '다친 몸으로 연무장에 서다' }); if (rk > 0) { P.member.rank = rk - 1; P.member.rankY = P.year; } i.say(P, '사흘째 연무장에서 쓰러졌다. 깨어 보니 띠가 없었다.', 'ng', P.month); } }
    else { if (rk > 0) { P.member.rank = rk - 1; P.member.rankY = P.year; } i.say(P, '띠를 풀고 마구간 일을 받았다. 상처는 나았지만, 띠를 다시 찾으려면 누군가에게서 빼앗아야 한다.', 'ng', P.month); }
    return;
  }
  // 같은 일이 해마다 되풀이되지 않게: 갈래마다 다섯 해에 한 번(2026-12-10 로그 감사: 구결 강탈 13번)
  const ks = ['food', 'art', 'captive'].filter(cool); if (!ks.length) return;
  const k = pk(P, ks); mk[k] = P.year; bump(CU.stats.might, k);
  if (k === 'food') {
    P.month = 11 + Math.floor(P.R() * 2); // 겨울 보급이다
    const text = `겨울 보급이 반만 왔다. ${big.role.replace(f.n + '의 ', '')} ${J(big.name, '이가')} 아랫사람들의 몫을 먼저 걷었다. "강한 자가 먼저 먹는다. 그게 교리다." 내 차례다.`;
    const c = yield { ask: '강자존: 먼저 먹는 자', text, who: big, options: [['내준다', '겨울을 굶는다'], ['내 몫을 지킨다', `${J(big.name, '과와')} 맞선다`], ['나보다 약한 자의 몫을 걷는다', '나도 겨울은 난다']] };
    if (rpOwn(P, ['내준다', '내 몫을 지킨다', '나보다 약한 자의 몫을 걷는다'], c)) return;
    i.say(P, text, 'act', P.month);
    if (c === 0) { P.cnt = P.cnt || {}; i.say(P, `내 몫을 내밀었다. ${J(big.name, '은는')} 쳐다보지도 않고 받았다.`, 'ng', P.month); i.hurtMe(P, 1, { kind: '내상', why: '겨울 내내 굶주려' }); }
    else if (c === 1) { i.meet(P, big, '아는 사람'); const res = yield* i.fightAsk(P, big, '보급을 두고', { forced: true, why: '강자존' }); if (!P.alive) return; if (res && res.win) { P.merit += 5; big.bond = -40; i.say(P, `${J(big.name, '이가')} 무릎을 꿇었다. 그의 몫까지 내 것이 되었다. 그날부터 아랫것들이 내 눈치를 보았다.`, 'ok', P.month); } else { i.say(P, '두들겨 맞고 내 몫까지 빼앗겼다. 누구도 거들지 않았다.', 'ng', P.month); } }
    else { P.align = Math.max(-100, P.align - 4); const w = i.makeNpc(P, `${f.n}의 교도`, [-1, 0], { fac: f }); w.org = f.n; w.fid = f.id; i.meet(P, w, '원수'); w.bond = -50; i.say(P, `잡역으로 떨어진 ${w.name}의 마른 떡을 빼앗았다. 그는 아무 말도 하지 않았다. 봄에 그가 살아 있을지는 내 알 바가 아니다.`, 'ng', P.month); }
    return;
  }
  if (k === 'art') {
    const text = `공을 세워 받은 마공 구결 한 장을 ${J(big.name, '이가')} 내놓으라 한다. "네 손에 있으면 썩는다. 강한 자가 익혀야 교에 득이다."`;
    const c = yield { ask: '강자존: 빼앗기는 구결', text, who: big, options: [['내준다', '공이 날아간다'], ['외워 두고 내준다', '수읽기. 들키면 경을 친다'], ['거절하고 맞선다', '싸움']] };
    if (rpOwn(P, ['내준다', '외워 두고 내준다', '거절하고 맞선다'], c)) return;
    i.say(P, text, 'act', P.month);
    if (c === 0) { P.merit = Math.max(0, P.merit - 8); i.say(P, pk(P, ['구결을 내밀었다. 그는 내 앞에서 읽고, 내 앞에서 불에 태웠다.', `구결을 내밀었다. ${J(big.name, '이가')} 그것을 제 품에 넣고 내 어깨를 두드렸다. "잘 생각했다."`, '구결을 내주었다. 공 세운 날 받은 것이 한나절 만에 남의 것이 되었다.']), 'ng', P.month); }
    else if (c === 1) { const r = i.check(P, '수읽기', 55); if (r.ok) { P.merit += 2; i.say(P, '밤새 외우고 아침에 내주었다. 그는 내가 외운 줄 모른다.', 'ok', P.month); } else { i.say(P, `${J(big.name, '이가')} 내 손가락을 하나씩 꺾으며 물었다. "몇 줄이나 외웠느냐."`, 'ng', P.month); i.hurtMe(P, 1, { kind: '외상', part: '손', why: '구결을 외운 것이 들켜' }); } }
    else { i.meet(P, big, '아는 사람'); const res = yield* i.fightAsk(P, big, '구결을 두고', { forced: true, why: '강자존' }); if (!P.alive) return; if (res && res.win) { P.merit += 8; big.bond = -50; i.say(P, '구결은 내 손에 남았다. 강한 자의 것이라면, 이제 내 것이다.', 'ok', P.month); } else i.say(P, '구결도 빼앗기고 갈비도 부러졌다. 교도들은 당연하다는 얼굴이었다.', 'ng', P.month); }
    return;
  }
  // 끌려온 사람들: 강한 자가 먼저 고른다. 나는 그 줄에 서지 않는다(고를 수 있는 것은 눈을 돌리느냐, 빼내느냐)
  const pplN = cu.pplN = (cu.pplN || 0) + 1;
  const text = (pplN > 1 ? pk(P, ['또 한 무리가 끌려왔다. 이번엔 강 건너 마을이라 한다. ', '정벌대가 돌아온 날이다. 밧줄에 묶인 줄이 지난번보다 길다. ']) : '') + `정벌에서 끌려온 마을 사람들이 마당에 꿇어앉았다. 대주가 공 세운 순서대로 데려갈 사람을 고르게 했다. 강한 자가 먼저 고르고, 남은 사람은 성화 제단의 노역에 끌려간다. 노역에서 돌아온 사람은 없다.`;
  const c = yield { ask: '강자존: 끌려온 사람들', text, options: [['못 본 척 고개를 돌린다', ''], ['내 차례에 아이 하나를 데려가 산 아래로 내보낸다', '정교. 들키면 형당']] };
  if (rpOwn(P, ['못 본 척 고개를 돌린다', '내 차례에 아이 하나를 데려가 산 아래로 내보낸다'], c)) return;
  i.say(P, text, 'act', P.month);
  if (c === 0) i.say(P, '고개를 돌렸다. 마당이 빌 때까지 울음소리가 들렸다.', 'muted', P.month);
  else { const r = i.check(P, '정교', 55); if (r.ok) { P.align = Math.min(100, P.align + 5); i.say(P, '밤에 아이를 산 아래 길목까지 데려가 등을 떠밀었다. 돌아보지 말라고 했다.', 'ok', P.month); } else { P.merit = Math.max(0, P.merit - 15); i.say(P, '길목에서 순찰 교도에게 들켰다. 아이는 그 자리에서 끌려갔다. 나는 형당에서 등가죽이 벗겨지도록 맞았다.', 'ng', P.month); i.hurtMe(P, 2, { kind: '외상', part: '등', why: '형당에서 매를 맞아' }); } }
}
// 장로의 눈: 성적·결투·전공으로 눈에 들면 개인 제자로 거둔다. 진짜 무공과 비호가 오고, 그 장로의 적이 내 적이 된다
function* mentor(P, f, why) {
  const i = I(), J = i.J, cu = P.cult;
  if (!cu || cu.master || !P.member || (P.member.rank || 0) >= 7) return;
  const e = i.makeNpc(P, `${f.n}의 장로`, [1, 2], { fac: f, band: [4, 5] }); e.org = f.n; e.fid = f.id; e.age = 55 + Math.floor(P.R() * 20);
  const foe = i.makeNpc(P, `${f.n}의 장로`, [1, 2], { fac: f, band: [4, 5] }); foe.org = f.n; foe.fid = f.id; foe.age = 50 + Math.floor(P.R() * 20);
  const text = `${J(why, '을를')} 지켜본 장로 ${J(e.name, '이가')} 나를 불렀다. "내 밑으로 와라. 내 제자가 되면 내 무공을 받고, 내 그늘에서 산다. 대신 내 적이 네 적이 된다. 장로 ${foe.name} 같은 자들 말이다."`;
  const c = yield { ask: '장로의 눈', text, who: e, options: [['장로를 사부로 받아들인다', '진짜 마공과 비호. 장로의 적이 생긴다'], ['제자가 되지 않고 홀로 간다', '']] };
  if (rpOwn(P, ['장로를 사부로 받아들인다', '제자가 되지 않고 홀로 간다'], c)) { cu.master = -1; return; } // 대응 층의 수로 물러섰다
  i.say(P, text, 'act', P.month);
  CU.stats.mentor = CU.stats.mentor || { offer: 0, take: 0, art: {} }; CU.stats.mentor.offer++;
  if (c !== 0) { cu.master = -1; i.say(P, `${J(e.name, '은는')} 대꾸하지 않고 돌아섰다. 두 번 부르는 장로는 없다.`, 'muted', P.month); return; }
  CU.stats.mentor.take++;
  cu.master = e.id; cu.masterFoe = foe.id;
  i.meet(P, e, '스승'); if (i.relHook) i.relHook(P, e, '스승'); e.bond = 25;
  i.meet(P, foe, '원수'); foe.bond = -40;
  P.merit += 10;
  // 장로가 제 손으로 가르치는 것이라 자리(artSeat)를 따지지 않는다. 상승 마공 심법을 먼저, 없으면 그 아래
  const own = (LIFE.ARTS_BY_F[f.id] || []).filter(x => !P.arts.some(y => y.def.n === x.n) && (x.roles || [x.role]).includes('심법') && i.gIdx(x.g) <= 3 && (!x.req || !x.req.realm || i.REALMS.indexOf(x.req.realm) <= P.realm + 1));
  const topG = own.length ? Math.max(...own.map(x => i.gIdx(x.g))) : -1;
  const a = (topG >= 2 && pk(P, own.filter(x => i.gIdx(x.g) === topG))) || i.factionArt(P, f.id, 3, '심법') || i.factionArt(P, f.id, 3);
  if (a) { i.learn(P, a, `장로 ${e.name}에게서 직접 받았다`); bump(CU.stats.mentor.art, a.g); }
  i.say(P, `${J(e.name, '을를')} 사부로 모셨다. 첫날 사부는 내 단전에 손을 얹고 말했다. "지금까지 익힌 것은 거름 주는 법이다. 이제 꽃 피우는 법을 배운다." 그날 밤 장로 ${foe.name}의 제자들이 내 방 앞을 지나며 침을 뱉었다.`, 'big', P.month);
  P.events.push(`${P.age}세에 ${f.n}의 장로 ${J(e.name, '을를')} 사부로 모셨다`);
}
// 사부의 적: 그 장로의 제자가 걸어오는 싸움
function* masterFoe(P, f) {
  const i = I(), J = i.J, cu = P.cult, foe = P.bonds.find(b => b.id === cu.masterFoe), ma = P.bonds.find(b => b.id === cu.master);
  if (!foe || foe.alive === false) { cu.masterFoe = null; return; }
  cu.mfY = P.year;
  const d = i.makeNpc(P, `장로 ${foe.name}의 제자`, [0, 1], { fac: f }); d.org = f.n; d.fid = f.id;
  const text = `장로 ${foe.name}의 제자 ${J(d.name, '이가')} 연무장에서 내 앞을 막았다. "${ma && ma.alive !== false ? `${ma.name} 늙은이의 강아지` : '사부 잃은 강아지'}가 감히 이 마당을 지나가느냐." 구경꾼들이 둘러섰다.`;
  const c = yield { ask: '사부의 적', text, who: d, options: [['칼을 뽑는다', '사부의 이름이 걸렸다'], ['길을 비켜 준다', '사부의 낯을 깎는다']] };
  if (rpOwn(P, ['칼을 뽑는다', '길을 비켜 준다'], c)) return;
  i.say(P, text, 'act', P.month);
  if (c !== 0) { if (ma) ma.bond -= 15; i.say(P, '길을 비켰다. 그날 저녁 사부는 나를 쳐다보지 않았다.', 'ng', P.month); return; }
  i.meet(P, d, '원수');
  const res = yield* i.fightAsk(P, d, '사부의 적', { forced: true, why: '사부의 원수' }); if (!P.alive) return;
  if (res && res.win) { P.merit += 8; if (ma) ma.bond += 10; i.say(P, `${J(d.name, '이가')} 피를 토하고 물러났다. 사부는 말없이 고개를 끄덕였다. 장로 ${foe.name}의 눈빛은 더 차가워졌다.`, 'ok', P.month); }
  else if (ma && ma.alive !== false) i.say(P, `쓰러진 나를 사부의 사람들이 끌고 갔다. 사부가 말했다. "내 이름을 걸고 졌다. 한 번은 넘어가마."`, 'ng', P.month);
}
// 교가 약속한 칼: 원수를 치는 일은 교가 허락할 때만(국지전·전면전)
function* foeTurn(P, f, st) {
  const i = I(), J = i.J, v = P.cult.vol, foe = P.bonds.find(b => b.id === v.foe);
  if (!foe || foe.alive === false || foe.gone) { v.foe = null; return; }
  v.foeY = P.year;
  const text = `${st.k === 'war' ? '전면전' : '접경의 칼부림'}이 벌어지자 대주가 나를 불렀다. "${J(foe.name, '이가')} 나오는 곳을 알아냈다. 교가 약속한 칼이다. 가서 받아 와라." 사석대 다섯이 함께 간다.`;
  const c = yield { ask: '교가 준 칼', text, who: foe, options: [['원수를 치러 간다', '목숨을 건 싸움'], ['아직 그를 이길 수 없다', '교의 약속은 다시 오지 않을 수 있다']] };
  if (rpOwn(P, ['원수를 치러 간다', '아직 그를 이길 수 없다'], c)) { v.foe = null; return; }
  i.say(P, text, 'act', P.month);
  if (c !== 0) { v.foe = null; i.say(P, '대주가 코웃음을 쳤다. "교의 칼을 거절한 놈에게 두 번은 없다."', 'muted', P.month); return; }
  const res = yield* i.fightAsk(P, foe, '원수', { lethal: true, forced: true, why: '원수' }); if (!P.alive) return;
  v.foe = null;
  if (res && res.win) { CU.stats.vol.foe.win++; P.merit += 15; P.cult.wins = (P.cult.wins || 0) + 1; if (P.R() < 0.3) yield* mentor(P, f, '원수를 벤 일'); i.say(P, `${J(foe.name, '이가')} 쓰러졌다. 오래 바란 일이었다. 돌아오는 길에 사석대 다섯 가운데 둘이 없었다. 교가 준 칼이었고, 이제 그 값이 남았다.`, 'big', P.month); }
  else { CU.stats.vol.foe.lose++; i.say(P, '원수의 칼끝이 나를 지나 함께 간 교도들을 베었다. 살아 돌아온 것은 나 하나였다.', 'ng', P.month); }
}
function* volYear(P, f, st) {
  const v = P.cult.vol, rk = P.member.rank || 0, V = CU.stats.vol;
  volMates(P, f, true);
  if (v.foe && st.k !== 'standoff' && !(v.foeY > P.year - 3) && P.R() < 0.4) { bump(V.duty, 'foe'); yield* foeTurn(P, f, st); return true; }
  if (rk > 1 || (P.hurt || 0) >= 2 || !(P.R() < 0.75)) return false;
  if (st.k === 'war') { bump(V.duty, 'war'); yield* sasuk(P, f, st); if (P.alive) { if (P.R() < 0.5) P.cult.wins = (P.cult.wins || 0) + 1; volMates(P, f); } return true; }
  if (st.k === 'skirmish' || v.front === P.year - 1) { bump(V.duty, 'bait'); yield* bait(P, f, st); if (P.alive) volMates(P, f); return true; }
  if (!(P.flags.cuSpyY > P.year - 3) && P.R() < 0.5) { bump(V.duty, 'spy'); yield* spyHunt(P, f); if (P.alive) volMates(P, f); return true; }
  bump(V.duty, 'drill'); yield* drill(P, f); if (P.alive) volMates(P, f); return true;
}

// ---------- 해마다(1월에 life.js가 부른다) ----------
CU.year = function* (P) {
  yield* yearMain(P);
  // 한 해의 두 번째 일: 강한 자가 먼저 갖는 교의 일상(밥·약·구결·끌려온 사람). 교도~상급 무사에게 해마다 한 번 꼴
  const f = P.alive && !P.captivity && !P.jail && cultOf(P), cu = P.cult;
  if (f && cu && P.age >= 16 && !P.closed && P.plan !== '폐관' && !CU.inGwan(P) && CU.atBase(P, f) && (P.member.rank || 0) <= 4 && cu.mtY !== P.year && P.R() < 0.35) { P.month = 9 + Math.floor(P.R() * 3); yield* mightTakes(P, f); }
  // 교의 어두운 일(data/sapabook_dark.js src '마교'): 혈제·고발 강요·본보기 마을·숙청 명단·마공 폭주·정파 추살대. 마도관을 나온 교도에게 해마다 한 번 꼴보다 드물게
  if (P.alive && f && cu && P.member && P.age >= 15 && !P.closed && P.plan !== '폐관' && !CU.inGwan(P) && CU.atBase(P, f) && P.R() < 0.3) { const i = I(), t = i.pickTpl(P, '마교'); if (t) { P.month = 5 + Math.floor(P.R() * 4); yield* i.runTpl(P, t, P.month); } }
  P.month = 1;
};
function* yearMain(P) {
  const i = I(); if (!P.alive || P.captivity || P.jail) return;
  const f = cultOf(P); if (!f) return;
  if (P.member.born && !P.flags.cultHome) P.flags.cultHome = f.id; // 나고 자란 교(정복 상대에서 거른다: life.js)
  const cu = P.cult || (P.cult = { camp: null, gwan: { pts: 0 }, peers: [] });
  if (!cu.gwan) cu.gwan = { pts: 0 };
  const st = CU.stance(P); bump(CU.stats.stance, st.k);
  // 정세가 바뀌면 교가 무엇을 허락하는지 들린다
  if (P.age >= 12 && P.flags.cuSt !== st.k) { const prev = P.flags.cuSt; P.flags.cuSt = st.k; if (prev) { P.month = 2 + Math.floor(P.R() * 3); stanceNews(P, f, st, prev); } }
  // 독충 시험에서 손을 뺀 아이: 「다시는 없다」는 말대로 명부에서 지워지고 노역 반으로 간다. 한 해를 버티면 마도관 문턱에 다시 설 수 있다(2026-12-16 송진 생 QA: 떨어졌는데 아무 일도 없었다)
  if (P.member.born && P.flags.trialFail && !P.flags.trialFail.done && P.age < 15) {
    P.flags.trialFail.done = P.year; P.month = 3; P.merit = Math.max(0, (P.merit || 0) - 15);
    i.say(P, '지난겨울 독항아리 앞에서 손을 뺀 일은 잊히지 않았다. 해가 바뀌자 내 이름은 수련 아이들의 앞줄 명부에서 지워지고 광산 노역 반에 올랐다. 해 뜨기 전에 갱도로 내려가 광석을 지고 올라왔다. 칼은 해가 진 뒤에야 잡을 수 있었다.', 'ng', P.month); /* 한 해 뒤에 오는 일이라 「이튿날」이 아니다. 수련이 이어지는 것과 맞게 밤에만 칼을 잡는다(2026-12-16 정독) */
    i.say(P, '노역 반 감독이 말했다. "열다섯까지 숨이 붙어 있으면 마도관 문턱에는 세워 준다. 거기서도 떨어지면 그땐 정말 끝이다."', 'muted', P.month);
    P.month = 1; return;
  }
  P.month = 3 + Math.floor(P.R() * 6);
  // 마도관: 교도의 집이나 교의 마을에서 난 아이
  if (P.member.born && P.age >= 15 && !cu.gwan.out && !(P.flags.cuGwanSkip)) { if (!cu.gwan.in && P.realm >= 4) P.flags.cuGwanSkip = 1; else if (cu.gwan.in || P.age <= 16) { yield* gwanYear(P, f); P.month = 1; return; } }
  if (P.age < 16 || P.plan === '폐관' || P.closed || !CU.atBase(P, f)) { P.month = 1; return; }
  // 강자존: 윗자리에 도전한다(교도~상급 무사의 자리는 이렇게만 바뀐다)
  if (CU.climbOk(P) && P.R() < 0.5) { yield* duel(P, f); P.month = 1; return; }
  if (CU.raiseOk(P) && P.R() < 0.5) { yield* raise(P, f); P.month = 1; return; }
  // 바깥에서 온 지원자: 사석대의 일·교가 약속한 칼
  if (cu.vol && (yield* volYear(P, f, st))) { P.month = 1; return; }
  // 사부의 적, 아래에서 올라오는 도전, 강한 자가 먼저 갖는 일
  if (cu.master > 0 && cu.masterFoe && !(cu.mfY > P.year - 3) && P.R() < 0.25) { yield* masterFoe(P, f); P.month = 1; return; }
  const rk = P.member.rank || 0;
  if (rk >= 1 && rk <= 5 && (P.hurt || 0) < 2 && !(cu.chY > P.year - 3) && P.R() < 0.3) { yield* challenged(P, f); P.month = 1; return; }
  if (rk <= 4 && !(cu.mtY > P.year - 1) && P.R() < 0.4) { yield* mightTakes(P, f); P.month = 1; return; }
  // 전면전의 사석대
  const low = (P.member.rank || 0) <= 1 || cu.sasuk;
  if (st.k === 'war' && low && (P.hurt || 0) < 2 && P.R() < (cu.sasuk ? 0.6 : 0.35)) { yield* sasuk(P, f, st); P.month = 1; return; }
  // 파벌
  if (!cu.camp && (P.member.rank || 0) >= 1 && P.age >= 17 && P.R() < 0.5) { yield* campAsk(P, f); P.month = 1; return; }
  // 고른 줄의 대주가 한두 해 안에 일을 맡긴다(원장 L-I134, data/act_after.js px_cult_line)
  if ((cu.camp === 'elder' || cu.camp === 'blood') && !cu.lineDone && cu.campY != null && P.year - cu.campY >= 1 && (P.year - cu.campY >= 2 || P.R() < 0.5) && LIFE.ACT && LIFE.ACT.def('px_cult_line')) {
    cu.lineDone = P.year; const boss = (P.bonds || []).find(x => x.id === cu.boss && x.alive !== false);
    if (boss) { const sus = cu.camp === 'elder' ? Object.assign(i.makeNpc(P, `${f.n} 혈마전의 향주`, [0, 1], { fac: f }), { org: f.n, fid: f.id }) : null; yield* LIFE.ACT.run(P, { id: 'px_cult_line', n: '교 안의 줄', arg: { boss, sus, f, camp: cu.camp } }, P.month); P.month = 1; return; }
  }
  if (cu.heir && cu.heir.due <= P.year) { yield* heirEnd(P, f); P.month = 1; return; }
  if (!cu.heir && !cu.heirDone && (P.member.rank || 0) >= 2 && P.age >= 20 && P.R() < 0.08) { yield* heirAsk(P, f); P.month = 1; return; }
  // 대치·국지전의 허락 없는 칼
  if (st.k !== 'war' && (P.member.rank || 0) >= 1 && (P.member.rank || 0) <= 4 && !(P.flags.cuHotY > P.year - 4) && P.R() < (cu.camp === 'blood' ? 0.3 : 0.15)) { P.flags.cuHotY = P.year; yield* hothead(P, f, st); P.month = 1; return; }
  P.month = 1;
}
})();
