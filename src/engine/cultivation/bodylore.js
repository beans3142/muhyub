// 극품 체질의 세상 반응(2026-12-22 QA K18, 원장 L-I044). 천무지체는 src/engine/cultivation/talent.js prodigyYear가 쟁탈·공동전인·견제를 맡는다.
// 이 파일은 그 밖의 극품 몸 일곱(금강지체·만독지체·패왕지체·마왕지체·수행지체·태음지체·천기를 읽음)이 드러난 뒤 세상이 어떻게 움직이는지를 맡는다.
// 2026-12-09 사용자: 강한 재능의 대가는 몸의 약점이 아니라 세상의 반응(쟁탈·견제·후계 다툼)으로 온다. 공용 틀에 이름만 바꾸지 않는다.
// 체질마다 여러 무협에 공통으로 쓰이는 결만 쓴다.
//  · 금강지체: 외공·금강불괴. 소림과 서장 밀종이 「금강」의 뿌리를 두고 다툰다. 적은 금강불괴의 숨은 문(조문)을 찾는다
//  · 만독지체: 독에 이기는 피. 독문은 독공의 그릇으로, 의가는 해독약의 피로 탐낸다. 마두는 산 채로 독인(毒人) 단지에 넣으려 한다
//  · 패왕지체: 패도로만 크는 몸. 사파 거두들이 의자(義子)와 몫으로 다투고, 사파는 자라기 전에 팔을 꺾으려 하며 정파는 싹을 경계한다
//  · 마왕지체: 마공을 물처럼 마시는 몸. 교 안에서는 숭배와 파벌 다툼, 교주의 핏줄이 시기하고, 정파는 자라기 전에 거두려 한다
//  · 수행지체: 물이 밀어 올리는 몸. 강과 바다의 세력이 데려가려 하고, 수적은 사람이 못 내려가는 물속 일에 쓰려고 붙잡는다
//  · 태음지체: 찬 것으로만 크는 몸. 빙공·음공 문파가 다투고, 남의 음기를 뽑아 마공을 채우는 마두가 노린다. 시기하는 쪽은 불을 쓴다
//  · 천기를 읽음: 이듬해 일을 먼저 아는 눈. 책사 가문과 관부가 데려가려 하고, 꾸미던 일을 들킨 쪽은 입을 막으러 온다
// 차례: 알아봄(그 몸의 표가 드러나는 일과 본 사람) → 소문 → 쟁탈 · 시기 · 견제(드러난 뒤, 두 해에 하나)
// 이미 이름이 붙은 몸을 다시 처음 보는 듯 말하지 않는다: 본 사람(P.flags.seenBy, 드러난 기록)을 먼저 읽고, 은거기인 같은 사람의 평은 BL.boneLine이 소문을 읽는다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const BL = LIFE.BL = {};
const ORDER = ['마왕지체', '패왕지체', '금강지체', '만독지체', '태음지체', '수행지체', '천기를 읽음'];
BL.owns = t => !!t && ORDER.includes(t.n);
const bodyOf = P => ORDER.map(n => (P.traits || []).find(t => t.n === n)).find(Boolean) || null;
const st = P => P.flags.bl || (P.flags.bl = {});
BL.isSeen = P => !!st(P).seen;
BL.isPub = P => st(P).pub != null;
const bat = n => { const c = String(n).charCodeAt(String(n).length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 !== 0; };
const ra = n => bat(n) ? '이라' : '라', ga = n => bat(n) ? '이' : '가'; // 「천기를 읽음」처럼 받침으로 끝나는 이름에 붙는 조사
const nm = n => `${n.epithet ? '「' + n.epithet + '」 ' : ''}${n.name}`;
const AW = a => (LIFE.ageWord ? LIFE.ageWord(a) : '어린 나이');
const bound = P => !!(P.member && !['속가', '고용', '객경'].includes(P.member.kind));
const myF = P => (P.member && I().facDef(P.member.fid)) || null;
const live = (P, id) => { const X = I(), f = X.facDef(id); return f && (!X.factionAlive || X.factionAlive(P, f.id)) ? f : null; };
const lives = (P, ids) => ids.map(id => live(P, id)).filter(Boolean);
const side = P => (I().sideOf ? I().sideOf(P) : '정') || '정';
const darkSide = P => ['마', '암'].includes(side(P));
const intro = (P, n) => (LIFE.T && LIFE.T.introOf ? LIFE.T.introOf(P, n) : '');
function mk(P, role, f, band, age) {
  const X = I(), n = X.makeNpc(P, role, [0, 0], Object.assign({ keep: true }, f ? { fac: f } : {}, band ? { band } : {}));
  if (f) { n.fid = f.id; n.org = f.n; }
  if (age) n.age = Math.max(n.age || 0, age);
  X.fleshOut(P, n); return n;
}
const pickW = (P, w) => { let r = P.R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i; return 0; };
// 묻는다: 자동 진행은 무게로 고르고, 사람은 고른다. 사건 글이 고른 줄보다 먼저 남게 한다
function* ask(P, q, lead, who, opts, w) {
  const X = I();
  X.say(P, lead, 'big');
  if (!opts || opts.length < 2) return 0;
  return P.auto ? pickW(P, w || opts.map(() => 1)) : yield { ask: q, text: lead, who, major: true, options: opts };
}
// 이름을 붙여 준다. 이미 보이던 특성이면 그 이름의 뜻을 처음 들은 것으로 적는다
function nameBody(P, t, lead) {
  const X = I(), s = st(P);
  if (LIFE.T && LIFE.T.reveal && LIFE.T.reveal(P, t, lead)) return;
  X.say(P, `${lead} 「${t.n}」. 몸이 남다르다는 것은 알았지만 그 이름과 뜻을 남의 입으로 듣기는 처음이었다.`, 'big');
  s.named = P.year;
}
// 같은 소속 안의 사람(시기의 주인). 없으면 같은 소속의 또래를 세운다
function insider(P, rels) {
  const X = I(), f = myF(P);
  const l = X.relPeople(P, rels || ['사형', '사저', '사제', '사매', '형', '누나', '오빠', '언니']).filter(b => b.alive !== false && !b.captive && (!f || !b.fid || b.fid === f.id));
  if (l.length) return X.pk(P, l);
  if (!f) return null;
  const role = f.lad === 'sect' ? (P.R() < 0.5 ? '사형' : '사저') : f.lad === 'clan' ? '사촌' : f.lad === 'demon' ? '같은 해 든 교도' : '같은 패의 형님';
  const n = mk(P, role, f, [Math.max(1, P.realm - 1), Math.max(1, P.realm)], P.age + 1 + Math.floor(P.R() * 4));
  X.meet(P, n, f.lad === 'sect' ? '사형' : '아는 사람');
  return n;
}
const relWord = (P, n) => ((n.rels || []).find(r => /사형|사저|사제|사매|형|누나|오빠|언니|사촌/.test(r)) || '');
const who2 = (P, n) => { const r = relWord(P, n); return r ? `${r} ${n.name}` : n.role ? `${n.role} ${n.name}` : n.name; }; // 같은 소속 사람은 자리와 함께 부른다
// 소문이 난 까닭(처음 한 번만 앞에 붙인다)
function heardRef(P, t) {
  const s = st(P); if (s.told) return ''; s.told = 1;
  return s.seen && s.seen.by ? `${s.seen.by}의 입에서 「${t.n}」${ra(t.n)}는 말이 나온 뒤로 사람들이 나를 찾아오기 시작했다.` : `「${t.n}」${ra(t.n)}는 말이 내 이름 뒤에 붙어 다닌 지 오래였다.`;
}
// 맞선 편의 세력. 사파 몸을 노리는 것은 정파 대문파가 아니라 다른 사파·마교다(정파의 견제는 패왕지체처럼 말로 먼저 온다)
const FOE_IDS = { 정: ['demon', 'sado', 'v2_xuesha', 'xuefeng', 'dulong'], 중: ['demon', 'sado', 'dulong'], 관: ['demon', 'sado'], 사: ['v2_xuesha', 'xuefeng', 'dulong', 'demon'], 마: ['league', 'wudang', 'shaolin', 'huashan'], 암: ['league', 'wudang'] };
const foeF = (P, ids) => { const l = lives(P, ids || FOE_IDS[side(P)] || FOE_IDS.정).filter(f => !myF(P) || f.id !== myF(P).id); return l.length ? I().pk(P, l) : null; };

// ---------- 쟁탈의 뒷처리(고른 쪽에 들고, 사문이 있으면 사문이 끌어올리거나 기명 사부를 둔다) ----------
function goWith(P, f, m, how, kind) {
  const X = I();
  X.join(P, f.id, how, 0, null, kind);
  if (P.member && P.member.fid === f.id) {
    if (!X.relPeople(P, ['스승']).includes(m)) { X.meet(P, m, '스승'); X.relHook(P, m, '스승'); }
    m.bond = Math.max(m.bond || 0, 30);
    if (f.lad === 'sect' && !kind) { P.member.disc = '친전제자'; P.member.cls = '갑'; }
    return true;
  }
  return false;
}
function namedMaster(P, m, what) {
  const X = I();
  X.meet(P, m, '스승'); X.relHook(P, m, '스승'); m.bond = Math.max(m.bond || 0, 25);
  X.giveArt(P, X.GRADES[Math.min(3, Math.max(2, X.COMMON_GRADE[m.realm] || 2))], m, what || `${m.name}에게서 배웠다`);
}
function raise(P, f, line) {
  const X = I();
  X.say(P, line, 'ok');
  if (f.lad === 'sect' && P.member && !['친전제자', '진산제자'].includes(P.member.disc)) { P.member.disc = '친전제자'; P.member.cls = '갑'; }
  X.givePill(P, (f.prestige || 1) >= 3 ? '상품' : '중품', null, null, { fid: f.id }); X.repAdd(P, f.id, 10);
}

// =====================================================================
// 금강지체
// =====================================================================
const VAJRA = {
  sign: '"뼈를 두드리니 쇳소리가 나는구나. 이런 몸은 칼이 비켜 간다."',
  seenOk: P => P.age >= 7 && P.age <= 24,
  * seen(P, t) {
    const X = I(), f = myF(P), inSL = f && f.id === 'shaolin', sl = live(P, 'shaolin');
    const n = inSL ? mk(P, '나한당 수좌', f, [4, 5], 55 + Math.floor(P.R() * 15)) : mk(P, sl ? '탁발하던 노승' : '떠돌던 외공 고수', sl, [4, 5], 60 + Math.floor(P.R() * 20));
    const lead = inSL
      ? `나한당 목인항(木人巷) 시험 날이었다. 목인의 나무팔이 내 어깨를 정통으로 쳤는데 부러진 것은 목인의 팔이었다. 시험을 지켜보던 ${X.J(nm(n), '이가')} 자리에서 일어나 내 어깨뼈를 손가락으로 두드렸다. 쇠를 두드리는 소리가 났다. "…금강의 몸이로구나. 이 몸은 맞을수록 단단해진다."`
      : `${AW(P.age)} 되던 해 늦가을, 장작을 패다 도끼 자루가 부러지며 날이 내 정강이를 쳤다. 피는커녕 살갗에 하얀 줄 하나만 남았다. 지나던 ${X.J(nm(n), '이가')} 걸음을 멈추고 내 정강이를 손가락으로 두드렸다. 쇠를 두드리는 소리가 났다. ${intro(P, n)} "…금강의 몸이로구나. ${sl ? '숭산에서도' : '강호에서도'} 백 년에 하나 날까 하는 몸이다."`;
    const ch = yield* ask(P, '도끼날이 비켜 간 몸', lead, n, inSL ? null : [['스님께 몸 쓰는 법을 묻는다', '외공의 바탕을 배운다'], ['그냥 보내 드린다', '스님은 이 일을 오래 기억할 것이다']], [3, 1]);
    nameBody(P, t, `${X.J(n.name, '이가')} 내 몸을 이렇게 불렀다:`);
    X.meet(P, n, inSL ? '아는 사람' : ch === 0 ? '은인' : '아는 사람'); n.bond = Math.max(n.bond || 0, 25);
    if (!inSL && ch === 0) { X.say(P, `${X.J(n.name, '은는')} 사흘을 묵으며 숨을 들이쉴 때 근육을 조이고 내쉴 때 푸는 법을 가르쳤다. "맞을 때 숨을 멈추지 마라. 금강은 숨이 막히는 데서 깨진다."`, 'bond'); yield* X.applyFx(P, ['grow:체력']); }
    return { by: n.name, id: n.id, due: inSL ? 1 : 2 };
  },
  rumor: (P, t, s) => `${s.seen.by ? s.seen.by + '의 입에서 나온 ' : ''}말이 돌았다. "도끼날이 살을 못 가른 아이가 있다더라. 「${t.n}」${ra(t.n)}더라." 장터에서 내 정강이를 걷어 보자는 사람까지 생겼다.`,
  * vie(P, t) {
    const X = I(), f = myF(P), dark = darkSide(P) || side(P) === '사';
    const A = dark ? live(P, 'tiejia') : live(P, 'shaolin'), B = dark ? live(P, 'tiezhang') : live(P, 'potala');
    if (!A || !B) return false;
    const a = mk(P, dark ? '철갑방 부방주' : '계율원 노승', A, [4, 6], 58), b = mk(P, dark ? '철장방 방주' : '붉은 가사의 라마', B, [4, 6], 55);
    const inA = f && f.id === A.id, inB = f && f.id === B.id, bnd = bound(P) && (inA || inB || f);
    const lead = `${heardRef(P, t)} ` + (dark
      ? `같은 달에 ${A.n}의 ${X.J(nm(a), '과와')} ${B.n}의 ${X.J(nm(b), '이가')} 찾아왔다. ${X.J(a.name, '이가')} 먼저 말했다. "칼을 안 받는 몸이면 우리 방 맨 앞줄에 세운다. 맨 앞줄은 몫도 맨 앞이다." ${X.J(b.name, '이가')} 웃었다. "맨 앞줄은 맨 먼저 죽는 자리지. 우리 철장방은 그 몸에 쇠 손바닥을 얹어 주겠다. 앞줄이 아니라 방주 자리를 노리게."`
      : `같은 달에 ${A.n}의 ${X.J(nm(a), '과와')} 서장 ${B.n}의 ${X.J(nm(b), '이가')} 찾아왔다. 라마가 먼저 말했다. "금강의 법은 본디 밀교에서 나왔소. 이 몸은 대설산에서 기를 몸이오." 노승이 염주를 굴렸다. "금강은 몸이 아니라 마음이 단단해야 이루는 것이오. 그 마음은 숭산에서 기르겠소." 두 사람은 내 앞에서 경전 구절을 하나씩 들며 해가 질 때까지 다투었다.`);
    let opts;
    if (bnd && (inA || inB)) { const o = inA ? b : a, oF = inA ? B : A; opts = [[`${f.n}에 남는다`, '사문이 나를 끌어올린다'], [`${o.name}에게 한 철씩 배운다`, `사문의 허락을 받아 ${oF.n}의 것을 곁들인다`]]; }
    else if (bnd) opts = [[`${f.n}에 남는다`, '두 손님을 돌려보내고 사문이 나를 끌어올린다'], [`${X.J(a.name, '을를')} 기명 사부로 모신다`, '사문은 그대로'], [`${X.J(b.name, '을를')} 기명 사부로 모신다`, '사문은 그대로']];
    else opts = [[dark ? `${A.n}에 든다` : '숭산 소림의 속가 문하로 간다', dark ? '맨 앞줄에 선다' : '나한당에서 외공을 닦는다'], [dark ? `${B.n}에 든다` : '서장으로 간다', dark ? '방주 자리를 노리는 길이다' : '먼 땅이다. 밀종의 금강 수인을 배운다'], ['어느 쪽도 따르지 않는다', '두 쪽 다 서운해한다']];
    const ch = yield* ask(P, '금강의 뿌리를 두고', lead, a, opts, opts.length === 2 ? [3, 2] : [4, 3, 1]);
    if (bnd && (inA || inB)) {
      if (ch === 0) raise(P, f, `${X.J(f.n, '은는')} 손님을 정중히 돌려보내고 나를 ${f.rel === '불' ? '나한당 수좌 곁으로' : '어른들 곁으로'} 올렸다. 돌아가는 ${(inA ? b : a).name}의 뒷모습이 오래 남았다.`);
      else { const o = inA ? b : a; namedMaster(P, o, `${o.name}에게서 배웠다`); X.say(P, `사문의 허락을 받아 ${X.J(o.name, '을를')} 한 철씩 모시기로 했다. ${inA ? '라마는 돌아갈 때 대설산의 수인 하나를 내 손바닥에 그려 주었다.' : '노승은 염주 하나를 남겼다. "때리는 법보다 맞고도 화내지 않는 법이 어렵다."'}`, 'big'); }
      return true;
    }
    if (bnd) {
      if (ch === 0) raise(P, f, `${f.n}의 어른들이 나섰다. "이 아이는 이미 우리 사람이오." 두 손님은 빈손으로 돌아갔다. 그날로 사문은 나를 한 단 올렸다.`);
      else { const m = ch === 1 ? a : b; namedMaster(P, m); X.say(P, `${X.J(m.name, '을를')} 기명 사부로 모셨다. 다른 한 사람은 "그 몸이 엉뚱한 데서 크는구나" 하고 혀를 찼다.`, 'big'); }
      return true;
    }
    if (ch === 2) { X.say(P, `두 사람에게 고개를 숙였다. ${dark ? '둘은 "다른 놈이 채 가기 전에 마음 바꿔라"라는 말을 똑같이 남겼다.' : '노승은 합장했고 라마는 웃었다. "금강은 기다림도 견디오. 우리도 기다리겠소."'}`, 'muted'); X.repAdd(P, A.id, -5); X.repAdd(P, B.id, -5); return true; }
    const G2 = ch === 0 ? A : B, m = ch === 0 ? a : b, lost = ch === 0 ? B : A;
    const ok = goWith(P, G2, m, `${m.name}의 손에 이끌려 `, !dark && G2.id === 'shaolin' ? '속가' : undefined);
    if (ok) X.say(P, dark ? `${X.J(G2.n, '은는')} 나를 들인 날 술을 돌렸다. ${lost.n} 사람들은 그 술자리를 문밖에서 지켜보았다.` : G2.id === 'shaolin' ? '숭산의 나한당 마당에 섰다. 첫날 맡은 일은 물 긷기도 비질도 아닌, 사형들의 봉을 맞는 일이었다. "네 몸이 먼저 배워야 한다."' : '서장으로 가는 길은 석 달이 걸렸다. 대설산 아래 붉은 궁에서 라마들은 내 등에 쇠붙이 대신 손바닥을 얹었다. 손바닥이 쇠보다 무거웠다.', 'big');
    X.repAdd(P, lost.id, -10);
    return true;
  },
  * foe(P, t) {
    const X = I(), f = foeF(P); if (!f) return false;
    const n = mk(P, `${f.n}의 지공 고수`, f, [Math.max(3, Math.min(5, P.realm)), Math.min(6, P.realm + 1)]);
    const lead = `${f.n}에서 사람이 왔다. 정면으로 오지 않았다. 한 달 넘게 먼 데서 내 수련을 지켜보던 자였다. 어느 저녁 길목에서 그가 모습을 드러냈다. "금강불괴에도 문(門)이 하나 있다지. 어디로 숨을 쉬는지, 맞을 때 어디를 감싸는지, 한 달이면 다 보인다." 그가 손가락 끝을 갈고리처럼 세웠다. 외공의 숨은 문만 찌르는 지공이었다.`;
    const ch = yield* ask(P, '금강의 숨은 문', lead, n, [['문을 감추며 싸운다', '등을 보이지 않는 걸음으로 맞선다. 눈치가 받쳐 줘야 한다'], ['정면으로 받아 낸다', '몸을 믿는다. 문을 들키면 크게 다친다'], ['물러나 사문에 알린다', '싸우지 않는다. 그는 내 문이 어디인지 짐작하고 간다']], [3, 2, 1]);
    if (ch === 2) { st(P).door = 1; X.meet(P, n, '원수'); X.say(P, `발을 뺐다. ${X.J(n.name, '은는')} 쫓아오지 않았다. 등 뒤에서 웃음소리만 들렸다. "왼쪽 겨드랑이 아래로구나." 그 뒤로 왼팔을 내리고 걷는 버릇이 생겼다.`, 'muted'); return true; }
    const hid = ch === 0 && X.check(P, '지략', 50).ok;
    const h0 = P.hurt || 0, r = yield* X.fightAsk(P, n, '금강의 숨은 문', { lethal: true, forced: true, why: `금강불괴의 문을 찾으러 온 ${f.n}의 뜻` });
    if (!P.alive) return true;
    if (r && r.retreat) { st(P).door = 1; X.say(P, '등 뒤에서 그의 목소리가 들렸다. "왼쪽 겨드랑이 아래로구나." 그 뒤로 왼팔을 내리고 걷는 버릇이 생겼다.', 'muted'); return true; } // 숙이거나 달아났으면 싸움 뒤 글을 잇지 않는다
    if (r && r.cowed) { X.meet(P, n, '원수'); return true; } // 기세만으로 끝났으면 손을 섞은 글을 잇지 않는다
    const wounded = (P.hurt || 0) > h0; // 싸움에서 이미 다쳤으면 상처를 한 번 더 얹지 않는다
    if (r && !r.win && (r.how === 'fled' || r.how === 'ally' || r.how === 'merciless')) { X.meet(P, n, '원수'); return true; } // 지고도 몸을 뺐으면 붙잡히거나 쓰러진 글을 잇지 않는다
    X.meet(P, n, '원수');
    if (r && r.win) { X.addFame(P, 120); X.repAdd(P, f.id, -15); X.say(P, hid ? `${X.J(n.name, '은는')} 끝내 내 문을 찾지 못했다. 손가락이 세 번 내 몸에 닿았고 세 번 다 쇳소리가 났다. 그가 피 묻은 손가락을 쥐고 물러났다. "다음엔 한 달이 아니라 한 해를 보겠다."` : `손가락이 한 번 내 옆구리 깊숙이 들어왔다. 숨이 끊길 뻔했다. 그래도 먼저 쓰러진 것은 그였다. 그 뒤로 숨이 들어가는 자리를 감싸는 걸음을 따로 익혔다.`, 'ok'); }
    else { if (!wounded) X.hurtMe(P, hid ? 2 : 3, { kind: '내상', why: '금강의 숨은 문을 찔려' }); X.say(P, `그의 손가락이 내 숨이 드는 자리를 정확히 찔렀다. 쇠 같던 몸이 그 한 점에서 무너졌다. 피를 토하며 쓰러진 나를 두고 그가 말했다. "문은 찾았다. 다음엔 그 문으로 목숨을 가져가겠다."`, 'ng'); st(P).door = 1; }
    return true;
  },
  envyOk: P => !!myF(P),
  * envy(P, t) {
    const X = I(), f = myF(P), sb = insider(P); if (!sb) return false;
    const w = who2(P, sb);
    const lead = `${X.J(w, '은는')} 나보다 먼저 ${f.n}에서 외공을 닦았다. 내가 그를 한 철 만에 따라잡은 뒤로 그는 나와 눈을 맞추지 않았다. 어느 날 내 수련 동이의 약물에서 쇠 비린내가 났다. 외공 약물에 쇳가루를 섞으면 살갗이 타들어 간다. 내 살갗은 붉어지기만 하고 멀쩡했다. 이튿날 ${sb.name}의 손바닥이 쇳가루에 긁혀 붕대에 감겨 있었다.`;
    const ch = yield* ask(P, '쇳가루 섞인 약물', lead, sb, [['모른 척한다', '사형제 사이를 깨지 않는다. 그는 또 할지 모른다'], ['단둘이 불러 까닭을 묻는다', '그의 속을 듣는다'], ['어른께 고한다', '그는 벌을 받는다. 동문 사이에 말이 돈다']], [2, 3, 1]);
    if (ch === 0) { sb.bond = (sb.bond || 0) - 5; X.say(P, `아무 말도 하지 않았다. 약물 동이를 그 앞에서 한 번 더 들이켰을 뿐이다. ${X.J(sb.name, '은는')} 그날 밤 연무장에 나오지 않았다.`, 'muted'); }
    else if (ch === 1) { sb.bond = (sb.bond || 0) + 10; X.say(P, `${X.J(sb.name, '은는')} 한참을 버티다 털어놓았다. "십 년을 맞아서 얻은 걸 너는 타고났다. 그게 억울했다. 네가 아니라 내가." 그는 고개를 숙였고, 나는 그 붕대 감긴 손에 내 약물을 덜어 주었다.`, 'bond'); }
    else { sb.bond = (sb.bond || 0) - 25; X.meet(P, sb, '원수'); X.say(P, `어른들은 ${X.J(sb.name, '을를')} 사흘 동안 참회동에 가두었다. 나와서도 그는 나를 보지 않았다. 동문들은 내 편과 그의 편으로 갈렸다. 몸이 단단한 것과 사람 사이가 단단한 것은 다른 일이었다.`, 'ng'); }
    return true;
  },
};

// =====================================================================
// 만독지체
// =====================================================================
const POISON = {
  sign: '"독이 네 피를 피해 다니는구나. 이런 몸이 아직 있었나."',
  seenOk: P => P.age >= 7 && P.age <= 24,
  * seen(P, t) {
    const X = I(), f = myF(P), inTang = (f && f.id === 'tang') || ((LIFE.T && LIFE.T.houseOf && LIFE.T.houseOf(P)) || {}).id === 'tang', tg = live(P, 'tang'), yw = live(P, 'yaowang');
    const n = inTang ? mk(P, '독당의 노당주', tg, [4, 5], 65) : mk(P, yw ? '약을 팔러 다니는 늙은 의원' : '떠돌이 의원', yw, [2, 4], 60);
    const lead = inTang
      ? '당가 아이들은 철이 들면 독당에서 첫 독탕을 마신다. 나와 같이 마신 사촌 둘은 혀가 부어 실려 나갔다. 나는 입안이 조금 저렸을 뿐이었다. 독당의 노당주가 사발에 남은 독탕을 한 번 더 따라 주었다. 그것도 마셨다. 노당주의 얼굴이 굳었다. "…가주께만 아뢴다. 다른 데서는 입도 벙긋하지 마라."'
      : `약초를 캐다 바위틈의 살모사에게 손등을 물렸다. 같이 간 아이가 울며 마을로 뛰어간 사이, 나는 붓지도 않은 손등을 보고 있었다. 나를 문 뱀이 풀숲에서 뒤집혀 있었다. 지나던 ${X.J(nm(n), '이가')} 그 뱀과 내 손등을 번갈아 보더니 내 피 한 방울을 은침에 묻혀 혀끝에 대어 보았다. ${intro(P, n)} "독이 네 피를 이기지 못했구나."`;
    const ch = yield* ask(P, '뱀이 먼저 죽었다', lead, n, inTang ? null : [['그 몸이 무엇인지 묻는다', '알고 산다'], ['아무에게도 말하지 말아 달라고 한다', '소문이 늦게 돈다']], [3, 1]);
    nameBody(P, t, inTang ? `노당주 ${X.J(n.name, '이가')} 가주 앞에서 내 몸을 이렇게 불렀다:` : `${X.J(n.name, '이가')} 내 몸을 이렇게 불렀다:`); // 집안 어른은 자리와 함께 부른다
    X.meet(P, n, '아는 사람'); n.bond = Math.max(n.bond || 0, 20);
    if (!inTang && ch === 0) X.say(P, `${X.J(n.name, '은는')} 내 손바닥에 독초 이름 몇 개를 써 주었다. "이건 네게 약이 되고, 이건 네 곁 사람에게 독이 된다. 그것만은 꼭 가려라."`, 'bond');
    return { by: n.name, id: n.id, due: inTang ? 3 : ch === 1 ? 4 : 2, tang: inTang ? 1 : 0 };
  },
  rumor: (P, t, s) => s.seen.tang ? `가주 앞에서만 오가던 말이 사천당가의 담을 넘었다. "당가 독당에서 독탕을 두 사발 비운 아이가 있다더라. 「${t.n}」${ra(t.n)}더라." 독을 다루는 집들이 먼저 귀를 세웠다.` : `"독사가 물고 제가 죽었다는 아이가 있다더라." 처음엔 장터 허풍이었다. 그러다 ${s.seen.by ? s.seen.by + '의 입에서' : '어느 의원 입에서'} 「${t.n}」${ra(t.n)}는 말이 나왔다는 소문이 붙었다. 독을 다루는 집들이 먼저 귀를 세웠다.`,
  * vie(P, t) {
    const X = I(), f = myF(P), dark = darkSide(P) || side(P) === '사';
    const A = dark ? live(P, 'dulong') : live(P, 'tang'), B = dark ? live(P, 'beast') : live(P, 'yaowang');
    if (!A || !B) return false;
    const a = mk(P, dark ? '독룡방 독당주' : '독당 장로', A, [4, 6], 58), b = mk(P, dark ? '야수궁의 무녀' : '곡주의 수제자', B, [4, 5], 45);
    const inA = f && f.id === A.id; // 당가에서 난 아이를 당가가 데려가겠다고 하지 않는다
    const kinW = P.sex === 'f' ? '며느리든 수양딸이든' : '데릴사위든 양자든';
    const lead = `${heardRef(P, t)} ` + (dark
      ? `${A.n}의 ${X.J(nm(a), '과와')} 남만 ${B.n}의 ${X.J(nm(b), '이가')} 같은 달에 왔다. ${X.J(a.name, '이가')} 칸칸이 독충이 든 상자를 열어 보였다. "독룡방의 독은 강북 제일이다. 그 몸에 우리 독을 다 부어 주마." ${X.J(b.name, '은는')} 상자를 보지도 않았다. "독은 늪과 짐승에게서 배우는 것이다. 남만의 숲에 와라. 사람이 만든 독은 거기서 장난이다."`
      : `${A.n}의 ${X.J(nm(a), '과와')} ${B.n}의 ${X.J(nm(b), '이가')} 같은 달에 왔다. ${inA ? '당가 장로는 약왕곡 손님 앞에서 칸칸이 독충이 든 상자를 열어 보였다. "이 아이는 당가의 피다. 당가의 독공을 위해 난 몸이니 독당이 맡는다."' : `당가 장로는 칸칸이 독충이 든 상자를 열어 보였다. "이 몸은 당가의 독공을 위해 난 몸이다. 당가의 피가 아니어도 상관없다. ${kinW} 자리는 만든다."`} 약왕곡 사람은 다른 것을 원했다. "독에 이기는 피라면 그 피로 해독약을 지어 백 사람을 살린다. 곡에 와서 그 피를 의술에 보태 다오. 독을 쓰는 법이 아니라 독을 푸는 법을 가르치겠다."`);
    const bnd = bound(P);
    const opts = bnd ? [[`${f.n}에 남는다`, inA ? '가문이 나를 독당 어른 곁으로 올린다' : '사문이 나를 끌어올린다'], [`${B.n}에 해마다 피를 보낸다`, `허락을 받고 ${B.n}의 것을 배운다`]]
      : [[`${A.n}으로 간다`.replace('으로', /[가-힣]$/.test(A.n) && ((A.n.charCodeAt(A.n.length - 1) - 0xAC00) % 28 === 0 || (A.n.charCodeAt(A.n.length - 1) - 0xAC00) % 28 === 8) ? '로' : '으로'), dark ? '독을 붓는 몸이 된다' : '독공을 깊이 익힌다. 독을 쓰는 사람이 된다'], [`${B.n}으로 간다`.replace('으로', ((B.n.charCodeAt(B.n.length - 1) - 0xAC00) % 28 === 0 || (B.n.charCodeAt(B.n.length - 1) - 0xAC00) % 28 === 8) ? '로' : '으로'), dark ? '먼 숲이다. 짐승의 독을 배운다' : '해독과 의술을 배운다. 피를 내어 주는 일이 따른다'], ['피만 조금 나눠 주고 남는다', `${B.n} 사람은 고마워하고 ${X.J(A.n, '은는')} 빈손으로 돌아간다`]];
    const ch = yield* ask(P, '독을 쓰는 집과 독을 푸는 집', lead, a, opts, opts.length === 2 ? [3, 2] : [3, 3, 2]);
    if (bnd) {
      if (ch === 0) raise(P, f, `${f.n}의 어른들은 손님들을 돌려보내고 그날로 나를 ${inA ? '독당 노당주의 처소 곁으로' : '어른들 곁으로'} 옮겼다. ${X.J(b.name, '은는')} 떠나며 나직이 말했다. "그 피가 사람을 죽이는 데만 쓰이지 않기를 빈다."`);
      else { namedMaster(P, b, `${b.name}에게서 배웠다`); X.say(P, `해마다 봄이면 피 한 사발을 ${X.J(B.n, '으로')} 보내고, 그 철에는 ${X.J(b.name, '이가')} 와서 독을 푸는 침법을 일러 주었다. ${B.n}에서 그 피로 지은 해독환이 어느 고을의 돌림 독을 걷어 냈다는 말이 들렸다.`, 'big'); X.repAdd(P, B.id, 15); }
      return true;
    }
    if (ch === 2) { X.say(P, `팔뚝을 걷어 피를 한 사발 내주었다. ${X.J(b.name, '은는')} 두 손으로 받아 들고 고개를 숙였다. ${X.J(a.name, '은는')} 상자를 닫으며 웃었다. "피는 남에게 주고 몸은 썩히겠다는 거냐. 언젠가 독이 너를 부를 거다."`, 'muted'); X.repAdd(P, B.id, 15); X.repAdd(P, A.id, -10); return true; }
    const G2 = ch === 0 ? A : B, m = ch === 0 ? a : b, lost = ch === 0 ? B : A;
    if (goWith(P, G2, m, `${X.J(m.name, '을를')} 따라 `, G2.lad === 'clan' ? '객경' : undefined)) X.say(P, G2.id === 'tang' ? '당가의 독당은 해가 들지 않는 곳이었다. 첫날 받은 것은 무공이 아니라 독초 일흔 가지의 이름이었다. "몸이 독을 이긴다고 머리까지 이기는 건 아니다."' : G2.id === 'yaowang' ? '약왕곡의 첫 일은 내 팔에서 피를 뽑는 일이었다. 곡주의 제자들이 그 피를 약탕에 떨어뜨리고 숨을 죽였다. 검던 약탕이 맑아졌다.' : `${G2.n}의 사람이 되었다. 그날부터 내 밥에 섞이는 것이 무엇인지 아무도 말해 주지 않았다. 몸이 먼저 알았다.`, 'big');
    X.repAdd(P, lost.id, -10);
    return true;
  },
  * foe(P, t) {
    const X = I(), f = foeF(P, side(P) === '마' || side(P) === '암' ? ['league', 'tang'] : ['demon', 'dulong', 'beast', 'v2_xuesha']); if (!f) return false;
    const n = mk(P, `${f.n}의 독인술사`, f, [Math.max(3, Math.min(5, P.realm)), Math.min(6, P.realm + 1)]);
    const lead = `객잔에서 국을 뜨는데 단내가 났다. 미혼향이었다. 옆 탁자 사내들이 내가 고개를 떨구기를 기다리고 있었다. 내 몸은 그런 약에 잠들지 않는다. 그들은 그걸 모르는 것 같았다. 귀에 들어온 말은 이랬다. "산 채로 데려가라. ${f.n}의 독인(毒人) 단지에 넣을 몸이다. 독에 안 죽는 몸이면 백 가지 독을 다 부어도 된다."`;
    const ch = yield* ask(P, '독인 단지', lead, n, [['잠든 척 끌려가 소굴을 본다', '소굴을 알면 끝을 낼 수 있다. 들키면 혼자 적진이다'], ['그 자리에서 친다', '객잔이 난장판이 된다'], ['조용히 빠져나와 사람을 부른다', '싸우지 않는다. 그들은 다른 날 다시 온다']], [2, 3, 1]);
    if (ch === 2) { X.say(P, '국그릇을 내려놓고 뒷간 가는 척 담을 넘었다. 관아는 시큰둥했다. 그 뒤로 낯선 사람이 주는 음식은 냄새부터 맡았다.', 'muted'); st(P).hunted = P.year; return true; }
    const sly = ch === 0 && X.check(P, '정신력', 55).ok;
    if (ch === 0) X.say(P, sly ? '고개를 떨구었다. 자루에 담겨 반나절을 실려 갔다. 자루가 풀린 곳은 산속 동굴이었다. 사람 키만 한 단지가 줄지어 있었고, 단지마다 숨소리가 났다. 줄에 묶인 아이 둘이 나를 보고 울음을 삼켰다.' : '자루에 담겨 가다 숨을 고르는 소리를 들켰다. "이놈, 안 잤구나." 자루째 바닥에 내던져졌다.', sly ? 'big' : 'ng');
    const h0 = P.hurt || 0, r = yield* X.fightAsk(P, n, '독인 단지', { lethal: true, forced: true, why: `나를 독인 단지에 넣으려는 ${f.n}의 뜻` });
    if (!P.alive) return true;
    if (r && r.retreat) { st(P).hunted = P.year; X.say(P, '그들은 더 쫓아오지 않았다. 독인 단지가 어디 있는지는 끝내 알지 못했다.', 'muted'); return true; } // 숙이거나 달아났으면 싸움 뒤 글을 잇지 않는다
    if (r && r.cowed) { X.meet(P, n, '원수'); return true; } // 기세만으로 끝났으면 손을 섞은 글을 잇지 않는다
    const wounded = (P.hurt || 0) > h0; // 싸움에서 이미 다쳤으면 상처를 한 번 더 얹지 않는다
    if (r && !r.win && (r.how === 'fled' || r.how === 'ally' || r.how === 'merciless')) { X.meet(P, n, '원수'); return true; } // 지고도 몸을 뺐으면 붙잡히거나 쓰러진 글을 잇지 않는다
    X.meet(P, n, '원수');
    if (r && r.win) { X.addFame(P, sly ? 180 : 110); X.repAdd(P, f.id, -20); X.say(P, sly ? '우두머리가 쓰러지자 단지를 하나씩 깨뜨렸다. 살아 있는 사람이 셋이었다. 아이 둘을 업고 하나를 부축해 산을 내려왔다. 그 동굴 이야기가 고을마다 돌았다.' : `${X.J(n.name, '이가')} 쓰러지자 남은 자들이 달아났다. 객잔 주인이 깨진 탁자 값을 셈하다 내 얼굴을 보고는 손을 내저었다.`, 'ok'); }
    else { if (!wounded) X.hurtMe(P, 2, { kind: '외상', why: `${f.n}의 독인술사에게 붙잡혀` }); X.say(P, '정신을 차렸을 때는 단지 안이었다. 독은 나를 죽이지 못했지만 단지 뚜껑은 무거웠다. 사흘 뒤 단지를 지키던 자가 졸 때 뚜껑을 밀어 올리고 빠져나왔다. 그 동굴 자리를 잊지 않았다.', 'ng'); }
    return true;
  },
  envyOk: P => !!myF(P),
  * envy(P, t) {
    const X = I(), f = myF(P), sb = insider(P); if (!sb) return false;
    const w = who2(P, sb), tang = f.id === 'tang';
    const lead = `${tang ? '가주 어른이 식솔들 앞에서 내 이름만 부르기 시작한 해였다. ' : ''}${X.J(w, '이가')} 건넨 찻잔에서 비린 쇠 냄새가 났다. ${tang ? '당가 사람이 쓰는 칠보산(七步散)이었다. 일곱 걸음이면 쓰러진다는 독이다.' : '비상이었다.'} 나는 마셨다. ${tang ? '일곱 걸음은커녕 ' : ''}마당을 몇 바퀴 돌아도 아무 일이 없었다. ${sb.name}의 낯빛이 하얘졌다.`;
    const ch = yield* ask(P, '찻잔의 쇠 냄새', lead, sb, [['잔을 비우고 웃어 넘긴다', '그가 겁을 먹는다. 앙금은 남는다'], ['빈 잔을 그 앞에 돌려놓는다', '다시는 하지 말라는 뜻을 전한다'], ['어른께 고한다', '독을 쓴 사람은 쫓겨난다']], [2, 3, 1]);
    if (ch === 0) { sb.bond = (sb.bond || 0) - 5; X.say(P, `"차가 쓰네." 그 말만 했다. ${X.J(sb.name, '은는')} 그 뒤로 내 앞에서 찻주전자를 들지 않았다.`, 'muted'); }
    else if (ch === 1) { sb.bond = (sb.bond || 0) + 5; X.say(P, `빈 잔을 그의 앞에 엎어 놓았다. 그가 한참 그 잔을 보다 입을 열었다. "${tang ? '나는 십 년을 독당 바닥을 쓸었다. 너는 차 한 잔 마시고 장로 곁에 앉는구나.' : '나도 너처럼 될 수 있다고 믿었다. 그게 오늘 끝났다.'}" 그날 밤 그는 처음으로 내게 술을 따랐다. 술에는 아무것도 들어 있지 않았다.`, 'bond'); }
    else { sb.bond = (sb.bond || 0) - 30; X.meet(P, sb, '원수'); X.say(P, `${f.n}의 어른들은 그의 짐을 싸서 ${f.lad === 'clan' ? '대문' : '산문'} 밖으로 내보냈다. 떠나는 날 그가 나를 돌아보았다. "독에 안 죽는 몸이라고 다른 것에도 안 죽는 건 아니다."`, 'ng'); }
    return true;
  },
};

// =====================================================================
// 패왕지체
// =====================================================================
const TYRANT = {
  sign: '"뼈마디마다 패기가 들어찼구나. 이 몸은 숙이는 무공으로는 안 큰다."',
  seenOk: P => P.age >= 8 && P.age <= 24,
  * seen(P, t) {
    const X = I(), f = myF(P), sa = side(P) === '사', nk = live(P, 'nokrim');
    const n = sa && f ? mk(P, `${f.n}의 늙은 두목`, f, [4, 5], 62) : mk(P, '외팔의 늙은 산채 두목', nk, [4, 5], 64);
    const lead = `씨름판에서였다. 장정 셋이 한꺼번에 덤볐는데 셋이 한꺼번에 나가떨어졌다. 구경하던 ${X.J(nm(n), '이가')} 판 안으로 들어와 내 어깨를 움켜쥐었다. 손아귀가 쇠집게 같았는데 내 어깨는 밀리지 않았다. 늙은이가 껄껄 웃었다. ${intro(P, n)} "정파 늙은이들이 이 몸을 보면 먼저 심법부터 가르치려 들 게다. 그러면 이 몸은 안에서 터진다. 이 몸은 패도(霸道)로만 큰다."`;
    const ch = yield* ask(P, '씨름판의 늙은 두목', lead, n, [['패도의 첫 수를 청한다', '사파의 무공에 몸을 연다'], ['씨름판을 떠난다', '늙은이는 내 얼굴을 기억할 것이다']], [3, 1]);
    nameBody(P, t, `${X.J(n.name, '이가')} 내 몸을 이렇게 불렀다:`);
    X.meet(P, n, '아는 사람'); n.bond = Math.max(n.bond || 0, ch === 0 ? 30 : 10);
    if (ch === 0) { X.say(P, `늙은이는 주먹을 쥐는 법부터 다시 가르쳤다. "막지 마라. 막는 건 약한 놈이 하는 짓이다. 네가 먼저 쳐서 상대가 막게 해라." 그 말이 몸에 맞았다.`, 'bond'); yield* X.applyFx(P, ['grow:근력']); }
    return { by: n.name, id: n.id, due: 2 };
  },
  rumor: (P, t, s) => `"씨름판에서 장정 셋을 한 번에 던진 놈이 「${t.n}」${ra(t.n)}더라." 산채와 부두의 술자리마다 그 말이 안주가 되었다. ${side(P) === '사' ? '우두머리들이 내 이름을 술잔 너머로 묻기 시작했다.' : '마을 어른들은 그 말이 돌수록 내게서 눈을 돌렸다. 패도라는 말이 좋은 말은 아니었다.'}`,
  * vie(P, t) {
    const X = I(), f = myF(P);
    const pool = lives(P, ['nokrim', 'badao', 'heishui', 'tiexue', 'heilong']).filter(x => !f || x.id !== f.id);
    if (pool.length < 2) return false;
    const A = pool.find(x => x.id === 'nokrim') || pool[0], B = pool.find(x => x !== A && x.id === 'badao') || pool.find(x => x !== A);
    const a = mk(P, A.id === 'nokrim' ? '총채주가 보낸 늙은 채주' : `${A.n}의 당주`, A, [4, 5], 56), b = mk(P, `${B.n} 방주의 둘째 ${P.R() < 0.5 ? '아들' : '딸'}`, B, [3, 5], 30);
    const lead = `${heardRef(P, t)} ${a.role} ${X.J(nm(a), '과와')} ${b.role} ${X.J(nm(b), '이가')} 같은 날 왔다. ${X.J(a.name, '은는')} 술독을 내려놓았다. "${A.id === 'nokrim' ? '총채주께서 너를 의자(義子)로 삼겠다신다. 태행산 열여덟 채가 언젠가 네 것이 될 수도 있다.' : `우리 방주께서 너를 의자(義子)로 삼겠다신다. ${A.n}의 깃발이 언젠가 네 것이 될 수도 있다.`}" ${X.J(b.name, '은는')} 은자 상자를 열었다. "의자는 무슨. 우리 방주는 그런 말로 사람 안 묶는다. 와서 싸우고, 이기는 만큼 가져가라. ${B.n}의 법은 그거 하나다." 둘은 마당에서 술잔을 깨고 칼자루에 손을 얹었다.${side(P) === '정' ? ' 이웃들이 그 손님들을 보고 문을 닫아걸었다.' : ''}`;
    const bnd = bound(P) || (P.member && ['gang', 'bandit'].includes((f || {}).lad));
    const opts = bnd ? [['지금 자리에 남는다', `${f.n}의 우두머리가 내 몫을 늘린다`], [`${b.name}의 은자만 받고 돌려보낸다`, '언젠가 쓸 연줄이 된다. 우두머리가 눈치챈다']]
      : [[`${A.id === 'nokrim' ? '총채주' : A.n + ' 방주'}의 의자가 된다`, `${A.n}의 사람이 된다. 정파와는 멀어진다`], [`${B.n}으로 간다`.replace('으로', ((B.n.charCodeAt(B.n.length - 1) - 0xAC00) % 28 === 0 || (B.n.charCodeAt(B.n.length - 1) - 0xAC00) % 28 === 8) ? '로' : '으로'), '이긴 만큼 갖는다. 방 안 싸움이 거세다'], ['둘 다 마다한다', '둘 다 앙심을 품는다. 사파 땅에서 길이 좁아진다']];
    const ch = yield* ask(P, '의자와 몫', lead, a, opts, opts.length === 2 ? [3, 1] : [3, 3, 1]);
    if (bnd) {
      if (ch === 0) { X.repAdd(P, f.id, 10); P.wealth = (P.wealth || 0) + 10; X.say(P, `소문을 들은 ${f.n}의 우두머리가 그날 밤 나를 불러 술을 따랐다. "남의 집 술 냄새 맡고 다니지 마라. 네 몫은 내가 챙긴다." 이튿날 내 몫의 은자가 두 배가 되어 있었다.`, 'ok'); }
      else { P.wealth = (P.wealth || 0) + 15; X.meet(P, b, '아는 사람'); st(P).side = B.id; X.say(P, `은자를 받고 웃으며 돌려보냈다. "마음이 정해지면 찾아가겠소." ${X.J(b.name, '은는')} 어깨를 으쓱했다. 사흘 뒤 우두머리가 지나가듯 물었다. "그 은자, 어디다 썼냐."`, 'muted'); }
      return true;
    }
    if (ch === 2) { X.repAdd(P, A.id, -10); X.repAdd(P, B.id, -10); X.say(P, `둘 다 돌려보냈다. ${X.J(a.name, '은는')} 술독을 도로 들고 가며 말했다. "패왕지체가 밭이나 갈겠다고? 그 몸이 가만두지 않을 거다." ${X.J(b.name, '은는')} 아무 말 없이 은자 상자를 닫았다. 그 뒤로 산길에서 두 방 사람들이 번갈아 내 앞을 막아섰다.`, 'muted'); return true; }
    const G2 = ch === 0 ? A : B, m = ch === 0 ? a : b, lost = ch === 0 ? B : A;
    if (goWith(P, G2, m, `${X.J(m.name, '을를')} 따라 `)) X.say(P, ch === 0 ? `${A.n}의 산채에서 사흘 동안 잔치가 열렸다. 총채주의 의자라는 말에 고참들이 나를 형님이라 불렀다. 뒤에서 이를 가는 소리도 들렸다.` : `${B.n}에 든 첫날 방 안 고참 셋과 차례로 붙었다. 셋을 다 눕히자 그들의 몫이 내 몫이 되었다. ${X.J(B.n, '은는')} 그런 곳이었다.`, 'big');
    X.repAdd(P, lost.id, -15);
    return true;
  },
  * foe(P, t) {
    const X = I(), sa = side(P) === '사' || darkSide(P), f = sa ? foeF(P, ['league', 'huashan', 'wudang', 'shaolin']) : null;
    const rv = !sa ? null : lives(P, ['tiexue', 'heilong', 'heishui', 'badao', 'v2_xuelang']).filter(x => (!myF(P) || x.id !== myF(P).id) && x.id !== st(P).side);
    const useRival = sa && rv.length && P.R() < 0.6, F2 = useRival ? X.pk(P, rv) : f || foeF(P, ['league']);
    if (!F2) return false;
    const n = mk(P, useRival ? `${F2.n}의 행동대장` : `${F2.n}의 순찰 고수`, F2, [Math.max(3, Math.min(5, P.realm)), Math.min(6, P.realm + 1)]);
    if (useRival) {
      const lead = `${F2.n}의 사람들이 강가 창고에서 나를 둘러쌌다. 앞에 선 ${X.J(nm(n), '이가')} 쇠몽둥이로 바닥을 두드렸다. "네가 다 자라면 이 강줄기가 통째로 네 쪽 차지가 된다. 그 전에 팔 하나는 받아 가겠다. 원한은 없다. 장사다."`;
      const ch = yield* ask(P, '팔 하나를 받으러 온 자들', lead, n, [['맞붙는다', '패도로 정면을 깬다'], ['포위를 뚫고 달아난다', '오늘은 피한다. 겁먹었다는 말이 돈다'], ['우두머리 이름을 대며 버틴다', '내 편이 올지는 모른다']], [4, 1, 1]);
      if (ch === 1) { X.addFame(P, -20); X.say(P, '창고 지붕으로 뛰어올라 강으로 몸을 던졌다. 뒤에서 욕설이 쏟아졌다. 사흘 뒤 부두에 "패왕지체가 강물로 도망쳤다"는 말이 돌았다.', 'muted'); return true; }
      if (ch === 2 && myF(P) && P.R() < 0.4) { X.say(P, `내 소속의 이름을 대자 그들이 잠깐 머뭇거렸다. 그 틈에 ${myF(P).n}의 형님들이 몽둥이를 들고 창고 문을 박찼다. 피를 보지 않고 끝났다. 대신 두 방 사이의 장부에 빚이 하나 적혔다.`, 'ok'); X.meet(P, n, '원수'); return true; }
    } else {
      const lead = `${F2.n}의 ${X.J(nm(n), '이가')} 찾아왔다. 칼을 뽑지 않고 말했다. ${sa ? '"패왕지체가 사파의 손에서 다 자라면 훗날 정파의 피를 부른다.' : '"패도로만 크는 몸이라 들었다. 사파 거두들이 벌써 네 이름을 술잔 너머로 묻는다더군. 그 손에 들어가면 훗날 정파의 피를 부른다.'} 지금 무공을 거두고 산에 들어가 살겠다면 손대지 않겠다. 그게 싫으면 여기서 그 패도를 꺾고 가겠다."`; // 사파에 든 몸이냐, 아직 어디에도 안 든 몸이냐에 따라 까닭이 다르다
      const ch = yield* ask(P, '패도의 싹', lead, n, [['무공을 거두라는 말을 거절한다', '싸움이 된다'], [`${F2.n}의 감시를 받겠다고 한다`, `해마다 ${F2.n} 사람이 들른다.${sa ? ' 사파에서 비웃는다' : ''}`], ['밤을 틈타 달아난다', '그는 내 얼굴을 기억한다']], [4, 1, 1]);
      if (ch === 1) { X.repAdd(P, F2.id, 10); X.addFame(P, -10); X.say(P, `${X.J(n.name, '은는')} 내 이름을 장부에 적고 돌아갔다. 그 뒤로 해마다 ${F2.n} 사람이 와서 내 손을 보고 갔다. ${sa ? '같은 패 사람들은 "정파 개 목걸이"라며 웃었다.' : '동네 아이들은 내가 무슨 죄를 지었느냐고 수군거렸다.'}`, 'muted'); return true; }
      if (ch === 2) { X.meet(P, n, '원수'); X.say(P, '밤에 담을 넘었다. 등 뒤에서 그가 소리쳤다. "도망쳐도 그 몸은 숨지 못한다."', 'muted'); return true; }
    }
    const h0 = P.hurt || 0, r = yield* X.fightAsk(P, n, useRival ? '팔 하나를 받으러 온 자들' : '패도의 싹', { lethal: true, forced: true, why: useRival ? `자라기 전에 팔을 꺾겠다는 ${F2.n}의 셈` : `패도의 싹을 꺾겠다는 ${F2.n}의 뜻` });
    if (!P.alive) return true;
    if (r && r.retreat) { X.addFame(P, -10); X.say(P, '그들은 웃으며 몽둥이를 거두었다. "다 자라면 그때 다시 보자." 그날 일은 부두에서 오래 이야깃거리가 되었다.', 'muted'); return true; } // 숙이거나 달아났으면 싸움 뒤 글을 잇지 않는다
    if (r && r.cowed) { X.meet(P, n, '원수'); return true; } // 기세만으로 끝났으면 손을 섞은 글을 잇지 않는다
    const wounded = (P.hurt || 0) > h0; // 싸움에서 이미 다쳤으면 상처를 한 번 더 얹지 않는다
    if (r && !r.win && (r.how === 'fled' || r.how === 'ally' || r.how === 'merciless')) { X.meet(P, n, '원수'); return true; } // 지고도 몸을 뺐으면 붙잡히거나 쓰러진 글을 잇지 않는다
    X.meet(P, n, '원수');
    if (r && r.win) { X.addFame(P, 140); X.repAdd(P, F2.id, -20); X.say(P, useRival ? `쇠몽둥이가 내 주먹에 휘었다. ${X.J(n.name, '이가')} 무릎을 꿇자 둘러싼 자들이 하나둘 무기를 내려놓았다. 그날 강가 창고는 내 쪽 것이 되었다.` : `${X.J(n.name, '이가')} 칼을 놓쳤다. 그가 부러진 손목을 쥐고 말했다. "…이래서 싹일 때 꺾으라는 거다." 그 말이 칭찬처럼 들렸다.`, 'ok'); }
    else { if (!wounded) X.hurtMe(P, 3, { kind: '외상', why: `${F2.n}의 손에 팔을 꺾여` }); X.say(P, useRival ? '왼팔이 쇠몽둥이에 꺾였다. 그들은 약속대로 팔 하나만 가져갔다. 목숨은 남겨 두었다. 장사였으니까.' : `칼등이 내 팔꿈치를 부쉈다. ${X.J(n.name, '은는')} 목숨까지는 가져가지 않았다. "그 팔이 붙으면 그때 다시 보자."`, 'ng'); }
    return true;
  },
  envyOk: P => !!myF(P),
  * envy(P, t) {
    const X = I(), f = myF(P), sa = ['gang', 'bandit'].includes(f.lad);
    const sb = sa ? (X.relPeople(P, ['형님', '아는 사람']).find(b => b.alive !== false && b.fid === f.id) || insider(P)) : insider(P); if (!sb) return false;
    if (sa) {
      const lead = `${X.J(sb.name, '은는')} ${f.n} 우두머리의 조카였다. 우두머리가 술자리에서 내 등을 두드릴 때마다 그의 눈이 식었다. 그날은 털어 온 것을 나누는 날이었다. 내 몫이 그의 손을 거치며 반으로 줄어 있었다. 모두가 봤고 아무도 말하지 않았다.`;
      const ch = yield* ask(P, '반으로 준 몫', lead, sb, [['참는다', '몫보다 자리가 먼저다'], ['몫을 도로 찾아온다', '모두 앞에서 그를 꺾는다. 원한이 남는다'], ['우두머리에게 따진다', '우두머리가 누구 편을 드는지 본다']], [1, 3, 2]);
      if (ch === 0) { sb.bond = (sb.bond || 0) - 5; X.say(P, `반쪽 몫을 받아 들고 웃었다. 그날 밤 고참 하나가 내 잔에 술을 따르며 말했다. "참는 패왕도 있구나. 무섭다."`, 'muted'); }
      else if (ch === 1) { sb.bond = (sb.bond || 0) - 25; X.meet(P, sb, '원수'); X.addFame(P, 30); X.say(P, `그의 멱살을 잡아 한 손으로 들어 올렸다. 발이 허공에서 버둥거렸다. 내 몫을 다 꺼내 놓을 때까지 내려 주지 않았다. 그 뒤로 몫을 나누는 자리에서 그는 내 쪽을 보지 않았고, 대신 밤길에서 자주 뒤를 돌아보게 되었다.`, 'ng'); }
      else { const fair = P.R() < 0.5; X.say(P, fair ? `우두머리는 조카의 뺨을 쳤다. "피붙이라고 봐주면 방이 썩는다." 내 몫이 돌아왔다. 조카는 그날부터 나를 형님이라 불렀다. 눈은 웃지 않았다.` : `우두머리는 술잔만 돌렸다. "몫 가지고 시끄럽게 굴지 마라." 그 말이 대답이었다. 이 방의 다음 자리가 누구 것인지 그날 알았다.`, fair ? 'ok' : 'ng'); sb.bond = (sb.bond || 0) - 10; }
      return true;
    }
    const lead = `${X.J(f.n, '은는')} 정파였다. 동문들은 내 손속을 두고 수군댔다. "저건 사파의 주먹이다." 대련 날 ${X.J(who2(P, sb), '이가')} 어른들 앞에서 내 상대로 나서더니 일부러 내 주먹을 정면으로 받고 쓰러졌다. 피를 토하며 그가 말했다. "사형제끼리 이렇게까지 칠 줄은 몰랐습니다."`;
    const ch = yield* ask(P, '사파의 주먹이라는 말', lead, sb, [['고개를 숙여 사과한다', '어른들은 넘어간다. 그는 같은 수를 또 쓸 수 있다'], ['그가 받는 자세부터 일부러였다고 말한다', '눈 밝은 어른이라면 알아본다'], ['주먹을 줄여 다시 청한다', '패도를 누르면 몸이 답답해진다']], [2, 2, 1]);
    if (ch === 0) { X.say(P, '고개를 숙였다. 어른들은 혀를 차고 넘어갔다. 그 뒤로 대련 명단에서 내 이름 옆에 작은 점이 하나 찍혔다.', 'muted'); sb.bond = (sb.bond || 0) - 5; }
    else if (ch === 1) { const ok = X.check(P, '지략', 50).ok; X.say(P, ok ? `"막는 손을 내리고 가슴을 내밀었습니다. 받으려고 한 게 아니라 맞으려고 한 겁니다." 어른 하나가 그 자리를 다시 보자고 했다. ${X.J(sb.name, '은는')} 그날 밤 짐을 싸서 한 철 동안 산을 내려갔다.` : '내 말은 핑계로 들렸다. "몸이 사파면 혀도 사파냐." 그 말이 오래 따라다녔다.', ok ? 'ok' : 'ng'); sb.bond = (sb.bond || 0) - 20; if (!ok) X.addFame(P, -20); }
    else { yield* X.applyFx(P, ['grow:정교']); X.say(P, `주먹을 반만 쥐고 다시 붙었다. 이번엔 그가 이겼다. 가슴 속에서 무언가 답답하게 막혔다. ${X.J(sb.name, '은는')} 웃었고, 나는 그 웃음을 오래 기억했다.`, 'muted'); }
    return true;
  },
};

// =====================================================================
// 마왕지체
// =====================================================================
const DEMONB = {
  sign: '"마기(魔氣)가 너를 주인으로 아는구나."',
  seenOk: P => P.age >= 8 && P.age <= 24,
  * seen(P, t) {
    const X = I(), dm = darkSide(P), dmF = live(P, 'demon');
    const n = dm ? mk(P, '장로원의 노장로', dmF, [5, 6], 70) : mk(P, '숨어 살던 늙은 교도', dmF, [3, 5], 72);
    const lead = dm
      ? `교의 아이들은 철이 들면 첫 마공 구결을 받는다. 보통은 기운이 엉켜 사흘을 앓는다. 나는 그날 밤 구결을 다 돌리고도 배가 고팠다. 석실 밖에서 지켜보던 ${X.J(nm(n), '이가')} 문을 열고 들어와 내 이마에 손을 얹었다. 손이 뜨거웠다가 금방 식었다. 그가 무릎을 꿇었다. "…천마께서 내리신 몸이다." 교도들이 무릎 꿇는 것을 처음 보았다. 나를 향해서였다.`
      : `헛간 짚더미에서 주운 낡은 책자의 구결을 따라 해 보았다. 사람들이 피를 토한다는 마공 구결이 물처럼 넘어갔다. 그날 밤 마을 끝 오두막에 혼자 살던 노인이 우리 집 담 너머로 나를 불렀다. 그는 오래 교도였다고 했다. ${intro(P, n)} 노인이 내 눈을 들여다보았다. "눈이 붉게 빛났지? 그건 네가 마공을 삼켰다는 뜻이 아니다. 마공이 너를 알아봤다는 뜻이다."`;
    const ch = yield* ask(P, '마공이 알아본 몸', lead, n, dm ? null : [['노인에게 무엇인지 묻는다', '알고 감춘다'], ['책자를 불태운다', '몸은 그대로다. 노인은 아쉬워한다']], [2, 2]);
    nameBody(P, t, `${X.J(n.name, '이가')} 내 몸을 이렇게 불렀다:`);
    X.meet(P, n, '아는 사람'); n.bond = Math.max(n.bond || 0, 25);
    if (!dm && ch === 0) X.say(P, '"정파 땅에서 그 몸을 들키면 사람들이 너를 마두의 씨라 부를 거다. 정파 심법은 몸에 맞지 않을 테니 무리해서 배우지 마라. 그 대신 숨는 법을 먼저 배워라."', 'bond');
    if (!dm && ch === 1) X.say(P, '책자를 아궁이에 넣었다. 노인이 담 너머에서 오래 한숨을 쉬었다. "책은 태워도 몸은 못 태운다."', 'muted');
    return { by: n.name, id: n.id, due: dm ? 1 : 3 };
  },
  rumor: (P, t, s) => darkSide(P) ? `"교에 「${t.n}」${ga(t.n)} 났다." 그 말은 교 안에서는 축복이었고 교 밖에서는 흉조였다. 무림맹의 서신에 내 이름이 처음 오른 해였다.` : `"마두의 씨가 정파 땅에서 자란다더라." ${s.seen.by ? `${I().J(s.seen.by, '이가')} 술김에 흘린 말이라 했다. ` : ''}「${t.n}」${ra(t.n)}는 말이 붙자 사람들은 그 소문을 반쯤만 믿으면서도 나를 피했다.`,
  * vie(P, t) {
    const X = I(), dm = darkSide(P), dmF = live(P, 'demon'); if (!dmF) return false;
    if (dm) {
      const a = mk(P, '혈영대 부대주', dmF, [5, 6], 45), b = mk(P, '성화각 각주', dmF, [5, 6], 58);
      const lead = `${heardRef(P, t)} ${X.J(nm(a), '과와')} ${X.J(nm(b), '이가')} 한 주일 사이로 찾아왔다. ${X.J(a.name, '은는')} 피 묻은 칼을 내 앞 바닥에 꽂았다. "교의 칼은 혈영대가 기른다. 강한 자가 위에 선다. 너는 우리 밑에서 가장 빨리 위로 간다." ${X.J(b.name, '은는')} 등불 아래서 낮게 말했다. "혈영대에 가면 너는 칼 한 자루로 끝난다. 성화각에 오면 교를 움직이는 법을 배운다. 다음 교주를 누가 세우는지 아느냐."`;
      const ch = yield* ask(P, '혈영대와 성화각', lead, a, [['혈영대에 든다', '싸움으로 오른다. 성화각이 나를 잰다'], ['성화각에 든다', '교의 셈을 배운다. 혈영대가 나를 얕본다'], ['어느 줄에도 서지 않는다', '강자존이다. 힘으로만 증명한다. 두 쪽 다 시험하러 온다']], [3, 2, 2]);
      st(P).camp = ['혈영대', '성화각', '없음'][ch];
      if (ch === 0) { namedMaster(P, a, `${a.name}에게서 배웠다`); X.say(P, '혈영대 막사에서 첫날 밤을 보냈다. 피 냄새가 가시지 않았다. 아침에 부대주가 내 앞에 죄수 하나를 세웠다. "교의 법을 몸으로 배워라."', 'big'); }
      else if (ch === 1) { namedMaster(P, b, `${b.name}에게서 배웠다`); X.say(P, '성화각의 서고는 무공서보다 장부가 많았다. 각주가 손가락으로 교 안 이름 몇 개를 짚었다. "이 사람들이 다음 십 년을 정한다. 너는 그 위에 설 몸이다. 서두르지만 마라."', 'big'); }
      else { X.addFame(P, 60); X.say(P, `두 사람을 다 돌려보냈다. ${X.J(a.name, '은는')} 칼을 뽑아 가며 웃었다. "좋다. 그럼 비무장에서 보자." ${X.J(b.name, '은는')} 아무 말 없이 장부에 무언가를 적었다.`, 'muted'); }
      return true;
    }
    const f = myF(P), n = mk(P, '천마신교 호법', dmF, [5, 6], 50);
    const lead = `${heardRef(P, t)} 밤에 ${X.J(nm(n), '이가')} 담을 넘어왔다. 칼은 등에 멘 채였다. "그 몸으로 정파에서 무엇을 하겠느냐. 언젠가 그들이 네 몸을 알아보는 날, 너는 마두의 씨가 된다. 교에 오면 무릎 꿇는 사람이 생긴다. 여기서는 손가락질만 생긴다."`;
    const ch = yield* ask(P, '담을 넘은 호법', lead, n, [['따라간다', '천마신교의 교도가 된다. 지금의 모든 것을 버린다'], ['거절한다', '그는 다시 온다'], [f ? '사부에게 알린다' : '관아에 알린다', f ? '사문이 감싸 준다. 몸의 일이 사문에 알려진다' : '관아는 믿지 않는다']], [1, 3, 2]);
    if (ch === 0 && !bound(P)) { X.join(P, dmF.id, `${X.J(n.name, '을를')} 따라 `); X.meet(P, n, '스승'); X.say(P, '서쪽으로 스무 날을 걸었다. 천산의 성문 앞에서 호법이 뒤를 돌아보았다. "돌아갈 길은 이제 없다." 성문 안 사람들이 내게 머리를 숙였다.', 'big'); return true; }
    if (ch === 2 && f) { X.repAdd(P, f.id, 5); X.say(P, `사부에게 다 말했다. 사부는 오래 말이 없다가 내 어깨를 잡았다. "몸은 네가 고른 게 아니다. 길은 네가 고른다." 그날부터 사부는 나를 장로들 눈에서 감췄다.`, 'bond'); X.meet(P, n, '아는 사람'); return true; }
    X.meet(P, n, '아는 사람'); st(P).lure = P.year;
    X.say(P, ch === 0 ? `사문을 두고 갈 수는 없었다. ${X.J(n.name, '은는')} 웃었다. "사문이 너를 버리는 날 다시 오마."` : `${X.J(n.name, '은는')} 고개를 끄덕이고 담을 넘어갔다. "기다리지. 교는 늘 기다렸다."`, 'muted');
    return true;
  },
  * foe(P, t) {
    const X = I(), dm = darkSide(P), f = dm ? foeF(P, ['league', 'shaolin', 'wudang']) : myF(P) || foeF(P, ['league']);
    if (!f) return false;
    if (dm) {
      const n = mk(P, `${f.n}의 암행 고수`, f, [Math.max(4, Math.min(5, P.realm)), Math.min(6, P.realm + 1)]);
      const lead = `${X.J(f.n, '이가')} 마왕지체가 자라기 전에 거두겠다며 사람을 보냈다는 말이 교에 먼저 들어왔다. 교는 나를 지키지 않았다. "그 정도도 못 넘으면 천마께서 내리신 몸이 아니다." 강자존이었다. 국경 마을 객잔에서 그를 만났다. 술잔 두 개가 이미 놓여 있었다.`;
      const ch = yield* ask(P, '자라기 전에 거두러 온 자', lead, n, [['정면으로 맞선다', '교 사람들이 지켜본다'], ['객잔을 함정으로 바꾼다', '눈치와 꾀가 받쳐 줘야 한다'], ['교로 몸을 숨긴다', '교에서 겁쟁이 소리를 듣는다. 강자존에서 그건 칼보다 아프다']], [3, 2, 1]);
      if (ch === 2) { X.addFame(P, -40); X.say(P, '천산으로 돌아갔다. 성문을 지키던 교도가 나를 보고 고개를 숙이지 않았다. 그 일은 오래 따라다녔다.', 'ng'); return true; }
      const trap = ch === 1 && X.check(P, '지략', 55).ok;
      if (trap) X.say(P, '술에 손대지 않고 객잔 주인을 먼저 샀다. 그가 앉은 의자 다리를 미리 잘라 두었다. 첫 수에 그의 몸이 기울었다.', 'act');
      const h0 = P.hurt || 0, r = yield* X.fightAsk(P, n, '자라기 전에 거두러 온 자', { lethal: true, forced: true, why: `마왕지체를 자라기 전에 거두겠다는 ${f.n}의 뜻` });
      if (!P.alive) return true;
      if (r && r.retreat) { X.say(P, '등 뒤로 그의 말이 따라왔다. "오늘은 돌아간다. 자라기 전에 거두겠다는 말은 거둬 가지 않겠다."', 'muted'); return true; } // 숙이거나 달아났으면 싸움 뒤 글을 잇지 않는다
      if (r && r.cowed) { X.meet(P, n, '원수'); return true; } // 기세만으로 끝났으면 손을 섞은 글을 잇지 않는다
      const wounded = (P.hurt || 0) > h0; // 싸움에서 이미 다쳤으면 상처를 한 번 더 얹지 않는다
      if (r && !r.win && (r.how === 'fled' || r.how === 'ally' || r.how === 'merciless')) { X.meet(P, n, '원수'); return true; } // 지고도 몸을 뺐으면 붙잡히거나 쓰러진 글을 잇지 않는다
      X.meet(P, n, '원수');
      if (r && r.win) { X.addFame(P, 160); X.repAdd(P, f.id, -20); X.say(P, `${X.J(n.name, '이가')} 쓰러졌다. 그의 품에서 내 얼굴을 그린 화첩이 나왔다. 아래에 붉은 글씨로 「미성(未成)일 때」라고 적혀 있었다. 교로 돌아가자 교도들이 다시 고개를 숙였다. 이번엔 더 깊이.`, 'ok'); }
      else { if (!wounded) X.hurtMe(P, 3, { kind: '외상', why: `${f.n}의 암행 고수에게` }); X.say(P, '그의 검이 내 단전 위를 스쳤다. 한 치만 깊었으면 끝이었다. 그가 검을 거두며 말했다. "지금은 못 죽이겠다. 다음엔 더 커져 있겠지. 그게 두렵다."', 'ng'); }
      return true;
    }
    // 정파 땅에서: 사문 안의 의심과 감찰
    const n = mk(P, f.lad === 'sect' ? '계율원 장로' : `${f.n}의 감찰`, f, [4, 6], 62);
    const lead = `「마두의 씨」 소문이 ${f.n}의 문턱을 넘었다. ${X.J(nm(n), '이가')} 나를 불러 앉혔다. 앞에 놓인 것은 맥을 짚는 침과 마기를 가려낸다는 향로였다. "네 몸을 한 번만 보겠다. 마기가 나오면, 그때는 사문도 너를 감싸지 못한다."`;
    const ch = yield* ask(P, '마기를 가려내는 향로', lead, n, [['몸을 내보인다', '숨기지 않는다. 무엇이 나올지 모른다'], ['스승의 보증을 청한다', '스승의 이름에 기댄다'], ['밤에 사문을 떠난다', '도망친 것으로 남는다']], [2, 2, 1]);
    if (ch === 2) { X.addFame(P, -30); X.repAdd(P, f.id, -20); X.say(P, '그날 밤 산문을 넘었다. 이튿날 사문에는 「마두의 씨가 달아났다」는 말이 돌았다. 그 말이 이제 사실이 되었다.', 'ng'); return true; }
    const tch = X.relPeople(P, ['스승']).find(b => b.alive !== false && b.fid === f.id);
    if (ch === 1 && tch) { tch.bond = (tch.bond || 0) + 5; X.say(P, `${X.J(tch.name, '이가')} 계율원 문을 열고 들어왔다. "이 아이의 몸이 무엇이든, 그 손에 사람 피를 묻힌 적은 없소. 그건 내가 보았소." 향로가 치워졌다. 사부의 목소리가 그렇게 떨리는 것은 처음이었다.`, 'bond'); return true; }
    const ok = X.check(P, '정신력', 55).ok;
    X.say(P, ok ? '향이 타는 동안 숨을 고르고 마기를 단전 깊이 눌렀다. 향 연기는 곧게 올라갔다. 장로가 침을 거두었다. "…오늘은 아무것도 보지 못했다." 그 "오늘은"이 오래 마음에 걸렸다.' : '향 연기가 내 쪽으로 휘었다. 장로의 얼굴이 굳었다. 그날부터 내 처소 앞에 계율원 제자가 번을 섰다.', ok ? 'ok' : 'ng');
    if (!ok) X.repAdd(P, f.id, -10);
    return true;
  },
  envyOk: P => darkSide(P) && !!myF(P),
  * envy(P, t) {
    const X = I(), f = myF(P), sb = insider(P); if (!sb) return false;
    const lead = `같은 해 교에 든 ${X.J(sb.name, '은는')} 교주의 먼 핏줄이었다. 교주의 핏줄이 다음 자리를 바라보는 것은 교에서 이상한 일이 아니었다. 강자존의 비무 날 그가 내 상대로 나왔다. 칼날에 검푸른 기름이 발려 있었다. 교의 법은 비무에 독을 금하지 않는다.`;
    const ch = yield* ask(P, '핏줄의 칼', lead, sb, [['그대로 받아 준다', '강자존이다. 독 바른 칼도 칼이다'], ['비무 전에 칼날을 모두 앞에 들춰 보인다', '그가 망신을 당한다. 교주 쪽이 나를 잰다'], ['기권한다', '교에서 얕보인다']], [3, 2, 1]);
    if (ch === 2) { X.addFame(P, -30); X.say(P, `기권을 외쳤다. 비무장에 침 뱉는 소리가 났다. ${X.J(sb.name, '은는')} 칼을 거두며 웃었다.`, 'ng'); return true; }
    if (ch === 1) { sb.bond = (sb.bond || 0) - 25; X.meet(P, sb, '원수'); X.say(P, `"독이 묻었소." 칼날을 들어 모두에게 보였다. 교도들은 웃었다. 독이 웃긴 게 아니라, 그걸 들춰야 이길 수 있다고 여긴 내가 우스웠던 것이다. ${X.J(sb.name, '은는')} 칼을 닦고 다시 섰다. 그날 비무는 맨손으로 했다.`, 'muted'); }
    const h0 = P.hurt || 0, r = yield* X.fightAsk(P, sb, '핏줄의 칼', { spar: true, why: '강자존의 비무' });
    if (!P.alive) return true;
    if (r && r.retreat) { X.say(P, '비무장에서 먼저 물러섰다. 구경하던 교도들 사이에서 낮은 웃음이 번졌다.', 'muted'); return true; } // 숙이거나 달아났으면 싸움 뒤 글을 잇지 않는다
    if (r && r.cowed) { X.meet(P, sb, '원수'); return true; } // 기세만으로 끝났으면 손을 섞은 글을 잇지 않는다
    const wounded = (P.hurt || 0) > h0; // 싸움에서 이미 다쳤으면 상처를 한 번 더 얹지 않는다
    if (r && !r.win && (r.how === 'fled' || r.how === 'ally' || r.how === 'merciless')) { return true; } // 지고도 몸을 뺐으면 붙잡히거나 쓰러진 글을 잇지 않는다
    if (r && r.win) { X.addFame(P, 90); X.meet(P, sb, '원수'); X.say(P, `그를 비무장 바닥에 눕혔다. 교주 쪽 사람들이 서로 눈짓을 나눴다. 그날 이후 내 처소 근처에서 낯선 교도들이 자주 서성였다.`, 'ok'); }
    else { if (!wounded) X.hurtMe(P, 2, { kind: '내상', why: '독 바른 칼에 베여' }); X.say(P, '칼날이 팔뚝을 스쳤다. 독이 마기와 엉켜 사흘을 앓았다. 마왕지체가 아니었다면 그 사흘로 끝났을 것이다.', 'ng'); }
    return true;
  },
};

// =====================================================================
// 수행지체
// =====================================================================
const WATERB = {
  sign: '"맥이 물결처럼 고르게 뛰는구나. 강이 너를 제 새끼로 아는 몸이다."',
  seenOk: P => P.age >= 7 && P.age <= 24,
  * seen(P, t) {
    const X = I(), sa = side(P) === '사' || darkSide(P), wf = sa ? live(P, 'river') : live(P, 'hainan');
    const n = mk(P, sa ? '장강수로채의 늙은 뱃사공' : '해남파의 늙은 검객', wf, [3, 5], 66);
    const lead = `장마에 불어난 강에서 나룻배가 뒤집혔다. 다들 물살에 쓸려 갔는데 나는 물속에서 눈을 뜨고 있었다. 숨이 차지 않았다. 물이 나를 밀어 올렸다. 아이 둘의 뒷덜미를 잡고 걸어 나오듯 강기슭으로 헤엄쳐 나왔다. 기슭에서 그물을 깁던 ${X.J(nm(n), '이가')} 물에 젖은 내 손목을 잡았다. 손목이 차고 맥이 물결처럼 고르게 뛰었다. ${intro(P, n)} "강이 너를 제 새끼로 아는구나."`;
    const ch = yield* ask(P, '뒤집힌 나룻배', lead, n, [['물에서 숨 쉬는 법을 묻는다', '물의 몸을 쓰는 법을 배운다'], ['젖은 옷을 짜고 돌아간다', '그는 나를 오래 지켜볼 것이다']], [3, 1]);
    nameBody(P, t, `${X.J(n.name, '이가')} 내 몸을 이렇게 불렀다:`);
    X.meet(P, n, ch === 0 ? '은인' : '아는 사람'); n.bond = Math.max(n.bond || 0, 20);
    if (ch === 0) { X.say(P, `${X.J(n.name, '은는')} 나를 배에 태워 강 한가운데서 밀어 넣었다. "가라앉아 봐라. 물이 밀어 올리는 데서 숨을 쉬어라." 물 밑에서 처음으로 강 바닥의 돌들이 보였다.`, 'bond'); yield* X.applyFx(P, ['grow:지속']); }
    return { by: n.name, id: n.id, due: 2 };
  },
  rumor: (P, t, s) => `"뒤집힌 나룻배에서 아이 둘을 안고 걸어 나왔다는 놈이 「${t.n}」${ra(t.n)}더라." 물 위에서 먹고사는 사람들이 그 말을 좋아했다. 나루마다 그 이야기가 조금씩 길어졌다.`,
  * vie(P, t) {
    const X = I(), f = myF(P), sa = side(P) === '사' || darkSide(P);
    const A = sa ? live(P, 'river') : live(P, 'hainan'), B = sa ? live(P, 'haisha') : live(P, 'putuo');
    if (!A || !B) return false;
    const a = mk(P, sa ? '장강수로채 부채주' : '해남파 장로', A, [4, 6], 55), b = mk(P, sa ? '해사방 선주' : '보타문의 노승', B, [4, 6], 60);
    const lead = `${heardRef(P, t)} ` + (sa
      ? `${A.n}의 ${X.J(nm(a), '과와')} 바다 ${B.n}의 ${X.J(nm(b), '이가')} 같은 나루에 배를 댔다. ${X.J(a.name, '이가')} 말했다. "장강 열여덟 굽이를 너한테 맡길 날이 온다. 물길을 아는 놈이 수로채를 갖는다." ${X.J(b.name, '은는')} 웃었다. "강은 좁다. 바다로 와라. 바다는 끝이 없고, 바다에서는 관선도 우리 배다."`
      : `${A.n}의 ${X.J(nm(a), '과와')} ${B.n}의 ${X.J(nm(b), '이가')} 한 배를 타고 왔다. 둘은 사이가 나쁘지 않았다. 그래서 더 곤란했다. 장로가 말했다. "해남의 검은 파도에서 나왔다. 물의 몸이라면 해남에서 큰다." 노승이 웃었다. "파도를 베는 법보다 파도와 같이 숨 쉬는 법이 먼저요. 보타의 바닷가 동굴에서 물을 배우게 하시오."`);
    const bnd = bound(P);
    const opts = bnd ? [[`${f.n}에 남는다`, '사문이 나를 끌어올린다'], [`${X.J(a.name, '을를')} 한 철씩 따라 배를 탄다`, '허락을 받고 물의 무공을 곁들인다']]
      : [[sa ? '수로채에 든다' : '해남으로 간다', sa ? '장강의 물길을 맡는 길이다' : '파도의 검을 배운다'], [sa ? '바다로 간다' : '보타로 간다', sa ? '끝이 없지만 돌아올 땅도 없다' : '물과 숨을 고르는 법을 배운다'], ['물가 마을에 남는다', '두 쪽 다 서운해한다']];
    const ch = yield* ask(P, '강과 바다', lead, a, opts, opts.length === 2 ? [3, 2] : [3, 3, 1]);
    if (bnd) {
      if (ch === 0) raise(P, f, `${f.n}의 어른들이 손님들을 배웅했다. 배가 멀어지자 어른 하나가 내 어깨를 두드렸다. "물의 몸이라도 우리 땅에서 키운다."`);
      else { namedMaster(P, a, `${a.name}에게서 배웠다`); X.say(P, `한 철마다 ${a.name}의 배에 올랐다. 물 밑 바위 사이로 숨을 참고 걷는 법, 물결이 바뀌는 소리를 듣는 법을 배웠다.`, 'big'); }
      return true;
    }
    if (ch === 2) { X.say(P, '두 사람에게 고개를 숙였다. 배가 떠날 때 둘 다 뱃전에서 돌아보았다. 그 뒤로 우리 나루에 큰 배가 들르는 일이 잦아졌다.', 'muted'); X.repAdd(P, A.id, -5); X.repAdd(P, B.id, -5); return true; }
    const G2 = ch === 0 ? A : B, m = ch === 0 ? a : b, lost = ch === 0 ? B : A;
    if (goWith(P, G2, m, `${m.name}의 배를 타고 `)) X.say(P, sa ? (ch === 0 ? '수로채 배에 올랐다. 첫 일은 밤에 관선 밑으로 숨어들어 닻줄을 끊는 일이었다. 물속에서 나는 누구보다 오래 있었다.' : '바다는 강과 달랐다. 짰고, 깊었고, 끝이 없었다. 첫 달에 세 번 토했고, 넷째 달에는 상어 등을 밟고 섰다.') : (ch === 0 ? '해남도의 바닷가 바위에서 파도를 베는 연습을 했다. 파도는 매번 다르게 왔다. 그게 해남 검법의 첫 구결이었다.' : '보타의 바닷가 동굴에 밀물이 들면 물이 가슴까지 찼다. 노승은 그 안에서 앉아 있으라고 했다. 썰물이 나갈 때 처음으로 숨이 물결과 맞았다.'), 'big');
    X.repAdd(P, lost.id, -10);
    return true;
  },
  * foe(P, t) {
    const X = I(), sa = side(P) === '사' || darkSide(P), f = sa ? (live(P, 'dongyingro') || live(P, 'haisha')) : (live(P, 'river') || live(P, 'haisha'));
    if (!f || (myF(P) && f.id === myF(P).id)) return false;
    const n = mk(P, `${f.n}의 두목`, f, [Math.max(3, Math.min(5, P.realm)), Math.min(6, P.realm + 1)]);
    const fam = X.relPeople(P, ['아버지', '어머니', '형', '누나', '동생', '오빠', '언니', '남편', '아내']).find(b => b.alive !== false && !b.apart);
    const hostage = fam ? `${fam.rels[0]} ${fam.name}` : '마을 아이들';
    const lead = `${f.n}의 배가 나루를 막았다. 앞에 선 ${X.J(nm(n), '이가')} 말했다. "호수 바닥에 가라앉은 관은선(官銀船)이 있다. 사람이 숨을 못 쉬는 깊이다. 물의 몸이라는 놈, 너만 내려갈 수 있다. 건져 오는 동안 ${X.J(hostage, '은는')} 우리 배에서 기다린다."`;
    const ch = yield* ask(P, '관은선', lead, n, [['내려가 은을 건져 준다', `${X.J(hostage, '을를')} 돌려받는다. 그들은 다음에도 나를 찾는다`], ['물속에서 그들 배 밑을 뚫는다', `물속에서는 내가 이긴다. ${X.J(hostage, '이가')} 배 위에 있다`], ['관아로 달려가 알린다', `${X.J(hostage, '이가')} 위험하다`]], [2, 3, 1]);
    if (ch === 0) { st(P).owed = f.id; X.repAdd(P, f.id, 5); X.say(P, `물 밑은 캄캄했다. 가라앉은 배의 창고에 은 상자가 쌓여 있었다. 상자 열 개를 끌어 올리는 데 한나절이 걸렸다. ${X.J(n.name, '은는')} 약속대로 ${X.J(hostage, '을를')} 뭍에 내려 주었다. 떠나며 그가 말했다. "또 보자. 호수 바닥엔 가라앉은 게 많다."`, 'muted'); return true; }
    if (ch === 2) { const ok = P.R() < 0.5; X.say(P, ok ? `관아의 수군이 생각보다 빨랐다. 수적 배가 달아나며 ${X.J(hostage, '을를')} 물에 던졌다. 내가 뛰어들어 건져 냈다.` : `관아는 늦었다. 나루에 돌아왔을 때 배는 없었다. 사흘 뒤 ${X.J(hostage, '이가')} 강가에 맨발로 돌아왔다. 몸값을 치르고 풀려난 것이었다. 집에 남은 것이 없었다.`, ok ? 'ok' : 'ng'); if (!ok) P.wealth = Math.max(0, (P.wealth || 0) - 20); return true; }
    X.say(P, '물에 뛰어들었다. 숨을 한 번 들이쉬고 배 밑으로 들어갔다. 칼끝으로 뱃바닥 틈을 벌리자 물이 솟구쳤다. 배가 기울며 위에서 고함이 터졌다.', 'act');
    const h0 = P.hurt || 0, r = yield* X.fightAsk(P, n, '관은선', { lethal: true, forced: true, why: `${X.J(hostage, '을를')} 볼모로 잡은 ${f.n}` });
    if (!P.alive) return true;
    if (r && r.retreat) { X.say(P, `물 밖으로 몸을 뺐다. 수적들은 은을 못 건진 채 ${X.J(hostage, '을를')} 나루에 내던지고 물길을 거슬러 사라졌다. 그들의 눈이 오래 나를 따라왔다.`, 'muted'); return true; } // 숙이거나 달아났으면 싸움 뒤 글을 잇지 않는다
    if (r && r.cowed) { X.meet(P, n, '원수'); return true; } // 기세만으로 끝났으면 손을 섞은 글을 잇지 않는다
    const wounded = (P.hurt || 0) > h0; // 싸움에서 이미 다쳤으면 상처를 한 번 더 얹지 않는다
    if (r && !r.win && (r.how === 'fled' || r.how === 'ally' || r.how === 'merciless')) { X.meet(P, n, '원수'); return true; } // 지고도 몸을 뺐으면 붙잡히거나 쓰러진 글을 잇지 않는다
    X.meet(P, n, '원수');
    if (r && r.win) { X.addFame(P, 140); X.repAdd(P, f.id, -20); X.say(P, `가라앉는 배에서 ${X.J(hostage, '을를')} 끌어안고 물 위로 떠올랐다. 수적들은 헤엄쳐 달아났다. 나루 사람들이 그날 밤 나를 위해 술을 걸렀다.`, 'ok'); }
    else { if (!wounded) X.hurtMe(P, 2, { kind: '외상', why: `${f.n}의 수적에게` }); X.say(P, `물속에서 갈고리에 옆구리가 찢겼다. 피 냄새가 물에 퍼졌다. 그래도 ${X.J(hostage, '을를')} 끌고 나오는 데는 성공했다. 배는 달아났고, 그 두목의 얼굴은 남았다.`, 'ng'); }
    return true;
  },
  envyOk: P => !!myF(P),
  * envy(P, t) {
    const X = I(), f = myF(P), sb = insider(P); if (!sb) return false;
    const water = ['river', 'haisha', 'hainan', 'putuo', 'v2_nanhai'].includes(f.id);
    const lead = water
      ? `물질은 ${X.J(who2(P, sb), '이가')} 가장 잘했다. 내가 오고 나서 물속 일은 다 내 몫이 되었다. 그날도 물 밑 바위틈에서 일하는데, 허리에 맨 밧줄이 위에서 툭 끊겼다. 수행지체가 아니었다면 거기서 끝났을 것이다. 물 위로 올라왔을 때 ${X.J(sb.name, '이가')} 칼을 등 뒤로 감추고 있었다.`
      : `${f.n}의 수련 연못에서 숨 참기를 겨루는 날이었다. 늘 으뜸이던 ${X.J(who2(P, sb), '을를')} 내가 한참 넘겼다. 이튿날 연못에 들어가니 발목에 무언가 감겼다. 바닥에 누가 쇠사슬 고리를 박아 두었다. 고리를 풀고 올라왔을 때 ${X.J(sb.name, '이가')} 연못가에서 고개를 돌렸다.`;
    const ch = yield* ask(P, '물속에서 끊긴 것', lead, sb, [['못 본 척한다', '일을 키우지 않는다. 다음엔 더 깊은 데서 올지 모른다'], ['끊긴 끝을 그의 발 앞에 던진다', '알고 있다는 뜻을 보인다'], ['어른께 고한다', '그는 쫓겨난다. 나를 향한 앙심이 남는다']], [1, 3, 2]);
    if (ch === 0) { sb.bond = (sb.bond || 0) - 5; X.say(P, '아무 말도 하지 않았다. 다음 날부터는 밧줄을 내 손으로 매고, 끝을 내가 믿는 사람에게 쥐여 주었다.', 'muted'); }
    else if (ch === 1) { sb.bond = (sb.bond || 0) + 5; X.say(P, `${X.J(sb.name, '은는')} 발 앞의 끊긴 밧줄을 한참 보다 주저앉았다. "물이 나를 버린 것 같았다. 너만 받아 주고." 그날 저녁 그는 나에게 이 물의 가장 깊은 곳 지도를 그려 주었다. 그가 십 년 동안 혼자 그린 것이었다.`, 'bond'); }
    else { sb.bond = (sb.bond || 0) - 30; X.meet(P, sb, '원수'); X.say(P, `${X.J(sb.name, '은는')} 그날로 쫓겨났다. 떠나는 그를 아무도 배웅하지 않았다. 그가 돌아보며 한 말은 물소리에 묻혀 들리지 않았다.`, 'ng'); }
    return true;
  },
};

// =====================================================================
// 태음지체
// =====================================================================
const YINB = {
  sign: '"숨결에 서리가 맺히는구나. 이 몸은 찬 것으로만 큰다."',
  seenOk: P => P.age >= 6 && P.age <= 24,
  * seen(P, t) {
    const X = I(), f = myF(P), inB = f && f.id === 'bingung', bg = live(P, 'bingung'), em = live(P, 'emei');
    const wf = inB ? f : darkSide(P) ? bg : (P.sex === 'f' && em && P.R() < 0.5 ? em : bg);
    const n = mk(P, inB ? '한빙동을 지키는 장로' : wf && wf.id === 'emei' ? '탁발하던 아미의 여승' : '북해에서 왔다는 흰 옷의 노인', wf, [4, 5], 62);
    const lead = inB
      ? `궁의 한빙동 수련에서 남들은 한 식경을 못 버티는 얼음 위에서 나는 잠이 들었다. 동굴을 지키던 ${X.J(nm(n), '이가')} 나를 깨우다 손을 뗐다. 내 몸이 얼음보다 찼다. 장로가 내 숨결에 손바닥을 대자 손바닥에 서리가 앉았다. "…따뜻한 무공은 이 아이에게 독이다. 찬 것으로만 키워라."`
      : `한여름이었다. 우물가에서 물을 긷는데 두레박 물에 살얼음이 끼었다. 내 손이 닿은 자리부터였다. 지나던 ${X.J(nm(n), '이가')} 그것을 보았다. ${intro(P, n)} 내 숨결에 손바닥을 대어 보더니 손바닥에 서리가 앉았다. "이 몸은 따뜻한 무공을 배우면 안에서 얼어 죽는다. 찬 것으로만 큰다."`;
    const ch = yield* ask(P, '한여름의 살얼음', lead, n, inB ? null : [['찬 기운을 다루는 법을 묻는다', '몸을 다스린다'], ['두레박을 놓고 돌아간다', '그는 아쉬워한다']], [3, 1]);
    nameBody(P, t, `${X.J(n.name, '이가')} 내 몸을 이렇게 불렀다:`);
    X.meet(P, n, '아는 사람'); n.bond = Math.max(n.bond || 0, 25);
    if (!inB && ch === 0) X.say(P, `${X.J(n.name, '은는')} 손끝으로 내 가슴뼈 아래를 짚었다. "추운 날 숨을 여기 모아라. 더운 날엔 내쉬어라. 그리고 생강이나 녹용 같은 더운 약은 입에 대지 마라."`, 'bond');
    return { by: n.name, id: n.id, due: inB ? 1 : 2 };
  },
  rumor: (P, t, s) => `"한여름에 두레박을 얼린 아이가 「${t.n}」${ra(t.n)}더라." 소문은 음공을 쓰는 곳마다 빨리 돌았다. 남의 음기를 탐내는 자들의 귀에도 같이 들어갔다.`,
  * vie(P, t) {
    const X = I(), f = myF(P), inB = f && f.id === 'bingung', bg = live(P, 'bingung'); if (!bg) return false;
    if (inB) {
      const a = mk(P, '대장로', f, [5, 6], 72), b = mk(P, '이장로', f, [5, 6], 58);
      const lead = `${heardRef(P, t)} 궁 안에서 두 장로가 나를 두고 다퉜다. ${X.J(nm(a), '은는')} 빙백신공의 정통을 내세웠다. "이 몸에 정통을 넣으면 궁주 자리까지 간다. 서두를 일이 아니다." ${X.J(nm(b), '은는')} 고개를 저었다. "정통은 늙은이들 무공이다. 이 몸은 지금 얼음을 베는 법을 배워야 한다. 다음 대가 오기 전에." 두 장로가 같은 날 내 처소에 빙옥 한 조각씩을 보냈다.`;
      const ch = yield* ask(P, '두 장로의 빙옥', lead, a, [['대장로 문하로 간다', '느리지만 바닥이 깊다'], ['이장로 문하로 간다', '빠르게 오른다. 대장로가 섭섭해한다'], ['궁주께 맡긴다', '두 장로 다 서운해한다. 궁주가 나를 직접 본다']], [2, 2, 1]);
      if (ch === 2) { X.repAdd(P, f.id, 5); X.say(P, '두 빙옥을 다 돌려보내고 궁주께 아뢰었다. 궁주는 한참 나를 보더니 두 장로를 같은 자리에 불렀다. "한 철씩 번갈아 가르치시오. 누구 것이 맞는지 이 아이 몸이 말할 것이오." 두 장로 다 얼굴이 굳었다.', 'muted'); return true; }
      const m = ch === 0 ? a : b, o = ch === 0 ? b : a;
      namedMaster(P, m, `${m.name}에게서 배웠다`); o.bond = (o.bond || 0) - 15; X.meet(P, o, '아는 사람');
      X.say(P, `${m.name}의 문하가 되었다. ${X.J(o.name, '은는')} 그 뒤로 궁의 회의에서 내 이름이 나오면 입을 닫았다.`, 'big');
      return true;
    }
    const B = darkSide(P) ? live(P, 'demon') : live(P, 'emei'); if (!B) return false;
    const a = mk(P, '북해빙궁 장로', bg, [4, 6], 60), b = mk(P, darkSide(P) ? '음공을 쓰는 교의 호법' : '아미파의 사태', B, [4, 6], 55);
    const lead = `${heardRef(P, t)} 북해에서 온 ${X.J(nm(a), '과와')} ${B.n}의 ${X.J(nm(b), '이가')} 같은 달에 찾아왔다. ${X.J(a.name, '은는')} 품에서 얼음 한 조각을 꺼냈다. 한여름인데 녹지 않았다. "빙궁의 한빙동만이 이 몸을 담는다. 다른 데서는 이 몸이 저 스스로를 얼린다." ${X.J(b.name, '은는')} ${darkSide(P) ? '웃었다. "북해까지 가서 얼어 죽을 필요가 있나. 교의 음공은 그 몸을 무기로 만든다."' : '조용히 말했다. "찬 몸을 더 차게 하면 마음까지 언다. 아미에서 찬 몸과 따뜻한 마음을 같이 기르시오."'}`;
    const bnd = bound(P);
    const opts = bnd ? [[`${f.n}에 남는다`, '사문이 나를 끌어올린다'], [`${X.J(a.name, '을를')} 기명 사부로 모신다`, '해마다 겨울을 북해에서 난다']]
      : [['북해빙궁으로 간다', '찬 것으로만 큰다. 먼 땅이다'], [`${X.J(B.n, '으로')} 간다`, darkSide(P) ? '음공을 무기로 쓴다' : '찬 몸과 따뜻한 마음을 함께 기른다'], ['어디에도 가지 않는다', '두 쪽 다 서운해한다']];
    const ch = yield* ask(P, '녹지 않는 얼음', lead, a, opts, opts.length === 2 ? [3, 2] : [3, 2, 1]);
    if (bnd) {
      if (ch === 0) raise(P, f, `${f.n}에서는 나를 위해 볕 안 드는 북쪽 처소를 내주었다. 손님들은 얼음 조각만 남기고 떠났다.`);
      else { namedMaster(P, a, `${a.name}에게서 배웠다`); X.say(P, '겨울마다 북해로 갔다. 한빙동 얼음 위에서 처음으로 몸이 편안했다.', 'big'); }
      return true;
    }
    if (ch === 2) { X.say(P, '두 사람에게 고개를 숙였다. 북해의 장로가 남긴 얼음은 그해 여름 내내 녹지 않았다.', 'muted'); return true; }
    const G2 = ch === 0 ? bg : B, m = ch === 0 ? a : b, lost = ch === 0 ? B : bg;
    if (goWith(P, G2, m, `${X.J(m.name, '을를')} 따라 `)) X.say(P, ch === 0 ? '북해로 가는 길은 석 달이었다. 빙궁의 문이 열리자 찬 바람이 쏟아졌다. 다른 아이들은 몸을 웅크렸고 나는 처음으로 숨을 깊이 들이쉬었다.' : `${G2.n}에 들었다. 첫날 받은 일은 ${darkSide(P) ? '얼음 칼로 죄수의 손목을 긋는 일이었다. 상처가 피 대신 서리를 뿜었다.' : '불 지피기였다. 사태가 말했다. "네 몸이 차다고 남의 몸까지 차게 하지 마라."'}`, 'big');
    X.repAdd(P, lost.id, -10);
    return true;
  },
  * foe(P, t) {
    const X = I(), f = foeF(P, darkSide(P) ? ['league'] : ['demon', 'sado', 'v2_xuesha', 'xuefeng', 'heiyan']); if (!f) return false;
    const n = mk(P, `${f.n}의 늙은 마두`, f, [Math.max(4, Math.min(5, P.realm + 1)), Math.min(6, P.realm + 1)], 66);
    const lead = `남의 음기를 뽑아 제 마공을 채우는 자가 있었다. ${f.n}에서도 손가락질받는 늙은 마두였다. 그가 고을에 들었다는 말과 함께 젊은이 몇이 기운이 다 빠진 채 발견되었다. 그리고 그날 밤 내 방 창호지에 손가락 구멍이 났다. 구멍 너머에서 쉰 목소리가 들렸다. "태음의 몸이라더니, 문틈으로도 찬 기운이 새는구나."`;
    const sibs = X.relPeople(P, ['사형', '사저', '사제', '사매', '스승']).filter(b => b.alive !== false && !b.captive);
    const ch = yield* ask(P, '창호지의 손가락 구멍', lead, n, [[sibs.length ? '사형제에게 알리고 미끼가 된다' : '미끼가 되어 기다린다', '그가 다시 올 날을 고른다'], ['지금 문을 박차고 나간다', '혼자 맞선다'], ['고을을 떠난다', '그는 다른 사람을 노린다']], [3, 2, 1]);
    if (ch === 2) { X.say(P, '그 밤으로 고을을 떠났다. 한 달 뒤 그 고을에서 처녀 하나가 더 기운을 잃고 죽었다는 소식이 들렸다. 그 이름을 오래 잊지 못했다.', 'ng'); return true; }
    if (ch === 0 && sibs.length) { const s0 = X.pk(P, sibs); s0.bond = (s0.bond || 0) + 5; X.say(P, `${X.J(s0.name, '과와')} 다른 이들이 처마 밑에 숨었다. 사흘째 밤, 마두가 다시 왔다. 창호지에 손가락이 닿는 순간 처마에서 그물이 떨어졌다.`, 'act'); }
    const h0 = P.hurt || 0, r = yield* X.fightAsk(P, n, '창호지의 손가락 구멍', { lethal: true, forced: true, why: '내 음기를 뽑으러 온 마두' });
    if (!P.alive) return true;
    if (r && r.retreat) { X.say(P, '그날 밤은 그렇게 넘겼다. 창호지 너머로 낮은 웃음이 멀어졌다. 그 뒤로 밤마다 창호지를 살폈다.', 'muted'); return true; } // 숙이거나 달아났으면 싸움 뒤 글을 잇지 않는다
    if (r && r.cowed) { X.meet(P, n, '원수'); return true; } // 기세만으로 끝났으면 손을 섞은 글을 잇지 않는다
    const wounded = (P.hurt || 0) > h0; // 싸움에서 이미 다쳤으면 상처를 한 번 더 얹지 않는다
    if (r && !r.win && (r.how === 'fled' || r.how === 'ally' || r.how === 'merciless')) { X.meet(P, n, '원수'); return true; } // 지고도 몸을 뺐으면 붙잡히거나 쓰러진 글을 잇지 않는다
    X.meet(P, n, '원수');
    if (r && r.win) { X.addFame(P, 150); X.repAdd(P, f.id, -10); X.say(P, '마두의 손이 내 손목을 잡았다. 기운이 빨려 나가는 대신 그의 팔이 하얗게 얼어붙었다. 태음의 기운은 빼앗는 자를 먼저 얼렸다. 그가 비명을 지르며 쓰러졌다. 고을 사람들이 그 얼어붙은 팔을 보고 침을 뱉었다.', 'ok'); }
    else { if (!wounded) X.hurtMe(P, 2, { kind: '내상', why: '음기를 뽑혀' }); X.say(P, '그의 손이 내 등에 닿았다. 몸에서 찬 기운이 빠져나가는 것이 느껴졌다. 기절하기 직전 누군가 등불을 들고 달려왔고, 마두는 창밖으로 사라졌다. 한 철 동안 몸이 미지근했다. 처음 느끼는 미지근함이 무서웠다.', 'ng'); }
    return true;
  },
  envyOk: P => !!myF(P),
  * envy(P, t) {
    const X = I(), f = myF(P), sb = insider(P); if (!sb) return false;
    const inB = f.id === 'bingung';
    const lead = inB
      ? `한빙옥 침상은 궁에 하나뿐이었다. 그 자리를 여러 해 지켜 온 ${X.J(who2(P, sb), '이가')} 장로의 명으로 내게 비켜 주었다. 그 뒤로 내 수련 시간마다 한빙동 입구에 숯불 화로가 놓였다. 더운 기운이 동굴로 밀려들었다. 태음의 몸에는 독이었다.`
      : `누군가 내 약탕에 녹용과 부자를 넣었다. 따뜻한 약이 내 몸에서는 독이다. 사흘을 열에 들떠 앓았다. 약탕을 끓이는 당번은 ${who2(P, sb)}였다. 그는 내가 어른들 눈에 든 해부터 말수가 줄었다.`;
    const ch = yield* ask(P, inB ? '한빙동 입구의 화로' : '더운 약탕', lead, sb, [['말없이 치우고 수련을 이어 간다', '일을 키우지 않는다'], [inB ? '한빙옥 자리를 그에게 돌려준다' : '약탕을 내 손으로 끓이겠다고 한다', inB ? '앙금이 풀린다. 내 진척은 늦어진다' : '그에게 따지지 않고 길을 막는다'], ['어른께 고한다', '그는 벌을 받는다']], [2, 2, 1]);
    if (ch === 0) { sb.bond = (sb.bond || 0) - 5; X.say(P, '화로를 치우고 앉았다. 다음 날 또 화로가 놓였다. 그다음 날도. 그와 나 사이에 말 없는 겨울이 길어졌다.', 'muted'); }
    else if (ch === 1) { sb.bond = (sb.bond || 0) + 15; X.say(P, inB ? `한빙옥 침상을 그에게 돌려주었다. 그가 놀라 나를 보았다. "…왜." "나는 바닥 얼음으로도 충분하오." 그 뒤로 화로는 놓이지 않았다. 겨울 끝에 그가 처음으로 내 수련을 봐 주었다.` : '이튿날부터 약탕을 내가 끓였다. 그는 아무 말도 하지 않았지만 그 주 내내 내 처소 앞 눈을 쓸어 놓았다.', 'bond'); }
    else { sb.bond = (sb.bond || 0) - 30; X.meet(P, sb, '원수'); X.say(P, `${X.J(sb.name, '은는')} 한 철 동안 산 아래로 내려갔다. 돌아와서는 나를 보면 길을 돌아갔다.`, 'ng'); }
    return true;
  },
};

// =====================================================================
// 천기를 읽음
// =====================================================================
const OMEN = {
  sign: '"눈이 하늘을 향해 있구나. 사람 손금보다 별을 먼저 읽는 눈이다."',
  seenOk: P => P.age >= 9 && P.age <= 30,
  * seen(P, t) {
    const X = I(), zg = live(P, 'zhuge');
    const n = mk(P, zg && P.R() < 0.5 ? '제갈세가의 늙은 문객' : '장터에서 점괘를 봐 주던 눈먼 노인', zg && P.R() < 0.5 ? zg : null, [1, 3], 70);
    const fam = X.relPeople(P, ['아버지', '어머니', '조부모']).find(b => b.alive !== false);
    const lead = `정월에 ${fam ? fam.rels[0] + '에게' : '이웃들에게'} "올여름엔 강 아래쪽 둑이 터진다"고 했다. 꿈에서 본 것도 아니었다. 그냥 알았다. 칠월에 둑이 터졌다. 미리 세간을 옮긴 집은 우리뿐이었다. 그 일을 들은 ${X.J(nm(n), '이가')} 찾아왔다. ${intro(P, n)} 그가 내 손바닥을 오래 더듬다 손을 놓았다. "손금이 아니라 하늘을 읽는구나. 이런 눈은 평생 한 번 보면 많이 본 것이다."`;
    const ch = yield* ask(P, '둑이 터진다는 말', lead, n, [['노인에게 무엇이 보이는지 묻는다', '눈을 다루는 법을 배운다'], ['다시는 그런 말을 하지 않겠다고 한다', '소문이 늦게 돈다']], [3, 2]);
    nameBody(P, t, `${X.J(n.name, '이가')} 내 눈을 이렇게 불렀다:`);
    X.meet(P, n, '아는 사람'); n.bond = Math.max(n.bond || 0, 25);
    if (ch === 0) X.say(P, `${X.J(n.name, '은는')} 별자리 이름 몇 개를 일러 주고 한 가지를 당부했다. "본 것을 다 말하지 마라. 앞날을 아는 사람을 반기는 이는 그 앞날로 이득을 보는 사람뿐이다."`, 'bond');
    return { by: n.name, id: n.id, due: ch === 1 ? 4 : 2 };
  },
  rumor: (P, t, s) => `"올해 일을 작년에 말한 아이가 있다더라." 처음엔 점집 소문이었다. 그러다 ${s.seen.by ? I().J(s.seen.by, '이가') : '어느 노인이'} 「${t.n}」 눈이라 했다는 말이 붙었다. 관아 서리가 내 이름을 적어 갔다.`.replace(/([가-힣])가 「/, (m, c) => ((c.charCodeAt(0) - 0xAC00) % 28 ? c + '이 「' : c + '가 「')),
  * vie(P, t) {
    const X = I(), f = myF(P), sa = side(P) === '사' || darkSide(P);
    const A = sa ? live(P, 'haomun') : live(P, 'zhuge'), B = sa ? live(P, 'heidian') : (live(P, 'jinyiwei') || live(P, 'v2_court'));
    if (!A || !B) return false;
    const a = mk(P, sa ? '하오문의 문주 대리' : '제갈세가의 총관', A, [3, 5], 55), b = mk(P, sa ? '흑점의 장주' : '흠천감 일을 맡은 금의위 천호', B, [4, 5], 45);
    const lead = `${heardRef(P, t)} ` + (sa
      ? `${A.n}의 ${X.J(nm(a), '과와')} ${B.n}의 ${X.J(nm(b), '이가')} 같은 달에 문을 두드렸다. ${X.J(a.name, '은는')} 쪽지 뭉치를 내밀었다. "하오문은 천하의 귀를 갖고 있다. 너는 천하의 눈을 갖고 있고. 귀와 눈이 합치면 값이 열 배가 된다." ${X.J(b.name, '은는')} 쪽지를 밀어냈다. "흑점은 남의 일을 사고판다. 내년 일을 아는 놈이면 내년 시세를 쥐는 놈이다. 몫은 반으로 하자."`
      : `${A.n}의 총관 ${X.J(nm(a), '과와')} 황성에서 온 ${B.n} 천호 ${X.J(nm(b), '이가')} 같은 달에 문을 두드렸다. 제갈세가 총관은 바둑판을 가져왔다. "제갈가는 대대로 무림맹의 군사를 낸 집이다. 천기를 읽는 눈에 병법을 얹으면 맹의 군사가 된다." 금의위 천호는 바둑판을 밀어냈다. "흠천감에서 하늘을 읽을 사람을 찾는다. 황상의 일이다. 오라는 것이 아니다. 데리러 왔다."`);
    const bnd = bound(P);
    const opts = bnd ? [[`${f.n}에 남는다`, '소속이 나를 감싼다. 그만큼 내 눈을 쓴다'], [`${a.name}에게 해마다 본 것을 적어 보낸다`, '연줄이 된다. 소속이 눈치챈다']]
      : [[sa ? '하오문에 든다' : '제갈세가로 간다', sa ? '천하의 소문 한가운데 선다' : '무림의 책사가 된다'], [sa ? '흑점과 손잡는다' : '흠천감으로 간다', sa ? '돈이 된다. 적도 는다' : '관부 사람이 된다. 무림과 멀어진다'], ['둘 다 거절한다', sa ? '둘 다 내 값을 기억한다' : '금의위는 거절을 기억한다']];
    const ch = yield* ask(P, '하늘을 읽는 눈의 값', lead, a, opts, opts.length === 2 ? [3, 1] : [3, 2, 1]);
    if (bnd) {
      if (ch === 0) { X.repAdd(P, f.id, 10); X.say(P, `${f.n}의 어른들은 손님들을 정중히 돌려보냈다. 그날 밤 어른 하나가 나를 불렀다. "네 눈은 이제 우리 것이다. 본 것은 나에게만 말해라." 감싸 준다는 말과 가둔다는 말이 같은 말이었다.`, 'ok'); }
      else { X.meet(P, a, '아는 사람'); a.bond = 30; X.say(P, `해마다 정월이면 본 것을 몇 줄 적어 ${a.name}에게 보냈다. 답장에는 늘 고맙다는 말과 함께 다음 해에 물을 것이 적혀 있었다.`, 'muted'); }
      return true;
    }
    if (ch === 2) { st(P).spurn = B.id; X.repAdd(P, B.id, -15); X.say(P, sa ? '둘 다 돌려보냈다. 하오문 사람은 웃었고 흑점 장주는 웃지 않았다.' : `둘 다 돌려보냈다. 천호는 말없이 내 이름을 다시 장부에 적었다. "황상의 하늘을 거절한 자"라는 줄이 그 밑에 붙었을 것이다.`, 'muted'); return true; }
    const G2 = ch === 0 ? A : B, m = ch === 0 ? a : b, lost = ch === 0 ? B : A;
    if (goWith(P, G2, m, `${X.J(m.name, '을를')} 따라 `, G2.lad === 'clan' ? '객경' : undefined)) X.say(P, G2.id === 'zhuge' ? '제갈세가의 서재에는 별자리 그림과 지도가 나란히 걸려 있었다. 총관이 말했다. "하늘에서 본 것을 땅에 옮기는 법을 배워라. 그게 군사다."' : G2.id === 'jinyiwei' || G2.id === 'v2_court' ? '흠천감의 관대(觀臺)는 황성에서 가장 높았다. 밤마다 별을 보고 아침마다 본 것을 적어 올렸다. 적은 것이 어디로 가는지는 아무도 말해 주지 않았다.' : `${G2.n}의 사람이 되었다. 내 눈은 그날부터 값이 매겨졌다.`, 'big');
    X.repAdd(P, lost.id, -10);
    return true;
  },
  * foe(P, t) {
    const X = I(), sp = st(P).spurn && live(P, st(P).spurn), f = sp || foeF(P, ['demon', 'sado', 'v2_xuesha', 'xuefeng', 'dulong', 'heidian', 'haomun']); if (!f) return false; // 몰래 피바람을 꾸미고 복면을 보내는 쪽만 고른다
    const n = mk(P, sp ? `${f.n}의 밀정` : `${f.n}의 자객`, f, [Math.max(3, Math.min(5, P.realm)), Math.min(6, P.realm + 1)]);
    const pl = X.pk(P, ['강북', '강남', '서쪽 관도', '북쪽 변방', '남쪽 물길']);
    const lead = sp
      ? `흠천감을 거절한 지 몇 해가 지났다. 그 사이 내가 동무에게 "가을에 ${pl} 쪽에 피바람이 분다"고 한 말이 돌고 돌았다. 그 일은 ${X.J(f.n, '이가')} 몰래 꾸미던 일이었다. 밤에 복면 둘이 담을 넘었다. "무엇을 보았느냐. 누구에게 말했느냐."`
      : `내가 동무에게 "가을에 ${pl} 쪽에 피바람이 분다"고 한 말이 돌고 돌아 ${f.n}의 귀에 들어갔다. 그들이 꾸미던 일이 바로 그것이었다. 밤에 복면 둘이 담을 넘었다. "무엇을 보았느냐. 누구에게 말했느냐."`;
    const ch = yield* ask(P, '무엇을 보았느냐', lead, n, [['아무것도 모른다고 버틴다', '그들이 믿을지는 내 말솜씨에 달렸다'], ['본 것을 다 말하고 목숨을 청한다', '목숨은 건진다. 그들의 일을 막지 못한다'], ['싸운다', '둘이다']], [2, 1, 2]);
    if (ch === 0 && X.check(P, '지략', 55).ok) { X.say(P, '"점쟁이 아이 헛소리가 이렇게까지 퍼질 줄 몰랐소. 그날 나는 술에 취해 있었소." 복면 하나가 칼끝으로 내 턱을 들었다가 내렸다. 그들은 왔던 길로 돌아갔다. 그해 가을 정말 그쪽에 피바람이 불었다. 아무에게도 말하지 않았다.', 'muted'); X.meet(P, n, '아는 사람'); return true; }
    if (ch === 1) { X.say(P, `본 것을 다 말했다. 복면들은 서로 눈을 맞추더니 내 입에 재갈 대신 은자 한 덩이를 물렸다. "그 입, 계속 닫혀 있으면 계속 산다." 그해 가을 ${pl} 쪽에서 많은 사람이 죽었다. 내가 막을 수도 있었던 죽음이었다.`, 'ng'); P.wealth = (P.wealth || 0) + 10; P.align = (P.align || 0) - 5; return true; }
    if (ch === 0) X.say(P, '내 거짓말은 서툴렀다. 복면 하나가 칼을 뽑았다.', 'ng');
    const h0 = P.hurt || 0, r = yield* X.fightAsk(P, n, '무엇을 보았느냐', { lethal: true, forced: true, why: `앞날을 본 내 입을 막으려는 ${f.n}` });
    if (!P.alive) return true;
    if (r && r.retreat) { X.say(P, '복면들은 더 쫓지 않았다. 담 너머에서 한마디가 넘어왔다. "입을 닫고 있으면 산다."', 'muted'); return true; } // 숙이거나 달아났으면 싸움 뒤 글을 잇지 않는다
    if (r && r.cowed) { X.meet(P, n, '원수'); return true; } // 기세만으로 끝났으면 손을 섞은 글을 잇지 않는다
    const wounded = (P.hurt || 0) > h0; // 싸움에서 이미 다쳤으면 상처를 한 번 더 얹지 않는다
    if (r && !r.win && (r.how === 'fled' || r.how === 'ally' || r.how === 'merciless')) { X.meet(P, n, '원수'); return true; } // 지고도 몸을 뺐으면 붙잡히거나 쓰러진 글을 잇지 않는다
    X.meet(P, n, '원수');
    if (r && r.win) { X.addFame(P, 120); X.repAdd(P, f.id, -15); X.say(P, `복면을 벗기자 낯선 얼굴이었다. 품에서 ${f.n}의 패가 나왔다. 그 패를 맹의 사람에게 넘기자 그해 가을의 피바람이 반으로 줄었다는 말이 돌았다. 다 막지는 못했다.`, 'ok'); }
    else { if (!wounded) X.hurtMe(P, 2, { kind: '외상', why: `${f.n}의 자객에게` }); X.say(P, '칼이 어깨를 갈랐다. 이웃의 개가 짖고 등불이 켜지자 그들은 담을 넘어 사라졌다. 그해 가을, 내가 본 대로 피바람이 불었다.', 'ng'); }
    return true;
  },
  envyOk: P => !!myF(P),
  * envy(P, t) {
    const X = I(), f = myF(P), n0 = X.relPeople(P, ['아는 사람']).find(b => b.alive !== false && b.fid === f.id && b.id !== (st(P).seen || {}).id && /책사|군사|총관|문객/.test(b.role || '')); // 나를 알아본 사람은 시기하는 사람이 되지 않는다
    const sb = n0 || mk(P, `${f.n}의 책사`, f, [2, 4], 48); if (!n0) X.meet(P, sb, '아는 사람');
    const lead = `${X.J(nm(sb), '은는')} 여러 해 ${f.n} 어른 곁에서 계책을 냈다. 어른이 내게 먼저 묻기 시작하자 그가 나를 「요사한 술수를 쓰는 아이」라 불렀다. 어른 앞에 내가 맞힌 일과 틀린 일을 적은 두루마리가 올라갔다. 틀린 일만 적혀 있었다.`;
    const ch = yield* ask(P, '틀린 일만 적힌 두루마리', lead, sb, [['맞힌 일을 하나하나 들어 반박한다', '말솜씨가 받쳐 줘야 한다'], ['틀린 것은 틀렸다고 인정한다', '어른의 신임이 조금 준다. 그의 앙금도 준다'], ['그의 앞날을 하나 귀띔해 준다', '그가 겁을 먹는다. 겁은 앙심이 되기도 한다']], [2, 2, 1]);
    if (ch === 0) { const ok = X.check(P, '지략', 55).ok; X.say(P, ok ? `두루마리를 펼쳐 놓고 빈칸마다 맞힌 일을 채워 넣었다. 둑, 가뭄, 산적의 길. 어른이 끝까지 읽고 두루마리를 ${sb.name}에게 돌려주었다. "자네가 빠뜨린 게 많군." 그날 이후 그는 회의에서 내 쪽을 보지 않았다.` : '말이 꼬였다. 맞힌 일을 대면 댈수록 술수처럼 들렸다. 어른이 손을 들어 말을 막았다. "됐다." 한동안 어른은 내게 묻지 않았다.', ok ? 'ok' : 'ng'); sb.bond = (sb.bond || 0) - (ok ? 20 : 5); if (ok) X.meet(P, sb, '원수'); }
    else if (ch === 1) { sb.bond = (sb.bond || 0) + 15; X.repAdd(P, f.id, -5); X.say(P, `"틀린 것은 틀렸습니다. 하늘은 다 보여 주지 않습니다." ${X.J(sb.name, '은는')} 그 말에 놀란 얼굴이었다. 며칠 뒤 그가 찾아와 술을 따랐다. "나도 틀린 계책을 몇 번 냈지. 아무도 적어 두지 않았을 뿐이야."`, 'bond'); }
    else { sb.bond = (sb.bond || 0) - 10; X.say(P, `"내년 봄에 집안에 우환이 드실 겁니다. 약재를 미리 들이십시오." ${X.J(sb.name, '은는')} 웃어넘겼다. 봄에 그의 노모가 쓰러졌다. 그는 그 뒤로 나를 요사하다고 부르지 않았다. 대신 나를 무서워했다.`, 'muted'); }
    return true;
  },
};

const PROF = { 금강지체: VAJRA, 만독지체: POISON, 패왕지체: TYRANT, 마왕지체: DEMONB, 수행지체: WATERB, 태음지체: YINB, '천기를 읽음': OMEN };

// 앞서 다른 자리(depth.js seenSlot: 지나던 고수가 손목을 잡는 일, talent.js 스승의 눈)에서 이미 이름이 붙었으면 그 사람을 본 사람으로 삼는다
function seenSync(P, s, t) {
  if (s.seen) return;
  const X = I(), id = P.flags.seenBy;
  if (id && id > 0) { const n = (P.bonds || []).find(b => b.id === id); if (n) { s.seen = { y: P.year, by: n.name, id: n.id, due: 2, old: 1 }; return; } }
  const rv = (P.revealLog || []).find(r => r.n === t.n);
  if (rv) s.seen = { y: P.year, by: '', due: 3, old: 1 };
}

// 해마다(src/engine/cultivation/talent.js T.events에서 부른다)
BL.year = function* (P) {
  const t = bodyOf(P); if (!t || !P.alive || P.captivity || P.jail || P.closed) return;
  const X = I(), s = st(P), pf = PROF[t.n]; if (!pf) return;
  s.k = t.n;
  seenSync(P, s, t);
  // 알아봄
  if (!s.seen) {
    if (!pf.seenOk(P) || P.R() >= 0.3) return;
    if ((P.flags.prodY || -99) > P.year - 1) return;
    const r = yield* pf.seen(P, t); if (!P.alive) return;
    s.seen = Object.assign({ y: P.year }, r || {}); s.lastY = P.year; P.flags.prodY = P.year;
    return;
  }
  // 소문: 본 사람의 입에서, 또는 이름이 나면 더 일찍
  if (s.pub == null) {
    if (P.year < s.seen.y + (s.seen.due || 2) && !((P.fameMax || 0) >= 800 && P.year > s.seen.y)) return;
    s.pub = P.year; X.addFame(P, 80);
    X.say(P, pf.rumor(P, t, s), 'big');
    return;
  }
  // 드러난 뒤: 두 해에 하나
  if ((s.lastY || -99) > P.year - 2 || (P.flags.prodY || -99) > P.year - 2) return;
  const gate = LIFE.gateIn && LIFE.gateIn(P);
  const can = [];
  if (!s.vie && P.age >= 8 && P.age <= 28 && P.realm <= 4 && P.year - s.pub >= 1) can.push('vie');
  if (!s.envy && P.age >= 10 && P.age <= 45 && pf.envyOk(P) && P.year - s.seen.y >= 1) can.push('envy');
  if (!s.foe && P.age >= 12 && P.age <= 45 && P.year - s.pub >= 2 && !gate) can.push('foe'); // 산문 안에는 바깥 사람이 들어오지 않는다(2026-12-25 사용자)
  if (!can.length || P.R() >= 0.5) return;
  const k = can[0] === 'vie' && P.R() < 0.75 ? 'vie' : X.pk(P, can);
  const ok = yield* pf[k](P, t);
  if (!P.alive) return;
  s[k] = ok === false ? -1 : P.year; // 고를 세력이 없으면 그 줄은 접는다
  if (ok !== false) { s.lastY = P.year; P.flags.prodY = P.year; }
};

// 은거기인·지나던 고수가 내 몸을 평할 때: 소문난 몸이면 소문을 읽고, 아직 모르면 그 몸의 표를 짚는다(src/engine/events/depth.js). 극품·천품 몸이 없으면 null
BL.boneLine = function (P) {
  const t = bodyOf(P), s = st(P);
  if (t && PROF[t.n]) return s.pub != null ? `"「${t.n}」 소문이 산속까지 들렸다. 짚어 보니 소문이 모자랐구나."` : PROF[t.n].sign;
  const pt = (P.traits || []).filter(x => (x.fx || {}).prodigy).sort((a, b) => b.fx.prodigy - a.fx.prodigy)[0];
  if (pt) return P.flags.prodPub != null ? `"「${pt.n}」 소문이 산속까지 들렸다. 짚어 보니 소문이 모자랐구나."` : '"허, 이런 뼈가 이런 데서 굴러다니다니."';
  return null;
};
// 지나던 고수가 처음 손목을 잡을 때 그 몸의 표(src/engine/events/depth.js seenSlot)
BL.look = function (P, t) { const p = t && PROF[t.n]; return p ? p.sign : null; };
})(typeof window !== 'undefined' ? window : globalThis);
