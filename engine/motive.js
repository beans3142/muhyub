// 속내 층(2026-12-21 사용자: 「단편이 아니고 국소적이지 않은 전체적으로」).
// 사건마다 손으로 고치는 대신, 모든 갈림길이 지나는 engine/choice.js 바깥 고리에서 한 번에 얹는다.
// 측정(수동 경로 36생, 세 생 이상 본 제목 477): 누가 해도 선택지가 똑같은 제목이 120(25%). 붙어 있던 층들은
// 특정 특성이 있어야 열리거나(성향의 답: 천살성·탐욕·오만…), 틀 사건에만 닿거나(성정 길), 돈·이름 접두어(처지 방법)였다.
//
// 이 층이 하는 일(상대가 있는 갈림길이면 어느 사건이든):
//  1. 판 가르기: 시비(hostile) · 부탁(plea) · 제안(offer) · 윗사람의 일(order) · 털어놓기(confide) · 겨루기(contest)
//  2. 속내: 같은 시비라도 깔봄·떠보기·누가 시킨 일·묵은 앙금·시샘처럼 상대가 왜 그러는지를 상대의 성정·사이·뒷배·나와의 힘 차로 정한다
//  3. 단서: 눈이 밝은 사람(수읽기가 내 능력치 위쪽, 의심의 눈, 냉정)에게는 속내가 몸짓으로 보이고, 아니면 겉모습만 보인다. 글로 밝히지 않는다
//  4. 나다운 길: 성정(engine/bent.js 값, 성정 특성)·몸·정사 가운데 짙은 것에서 그 판에 맞는 행동 하나. 누구에게나 하나는 열린다
//     눈이 밝아 속내를 읽었으면 그 속내를 겨냥한 길이 대신 열린다
//  5. 반응과 뒷일: 내 행동의 결(밀기·읽기·누그러뜨리기)이 속내와 맞았는지로 상대 반응·사이·이름이 달라지고, 몇은 몇 해 뒤 돌아온다(앙금·연, engine/depth.js seedReturn)
//     바탕 길을 골랐어도, 눈치채지 못한 속내는 며칠 뒤 다른 사람 입이나 장면으로 드러난다(가끔, 한 해 한 번)
// 고른 나다운 길은 바탕 사건을 조용히 물러서는 길로 닫거나(시비·부탁·털어놓기), 받아들이는 길로 잇는다(제안·윗사람의 일).
(function (G) {
const LIFE = G.LIFE; if (!LIFE || LIFE.MV) return;
const MV = LIFE.MV = {};
const I = () => LIFE._in;
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
const hash = s => { let x = 7; for (const ch of String(s || '')) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };

// ---------- 1. 판 ----------
const SKIP = /이름을 짓|태어|유언|임종|이번 달 할 일|앞으로 몇 해|올해 찾아갈|세력의 체제|상점|장터|경매|^싸움$|쓰러진 상대|대치|추격|난전|결전|방어전|척후|약방|대장간|헌책방|가게|흑점|폐관|수련|운기|혼례|장례|문상|비호|투항|밀서|귀순|합병|동맹|하위 세력|소집|야습|정찰|매복|청부/;
const FIGHT_OPT = /^(단기결전으로|힘을 아끼며 장기전|수하를 불러 함께 친다|먼저 친다$|먼저 피하며 수를 읽는다|정면으로 맞선다$)|펼친다$|내력으로 맞선다|흘려 비낀다|숨을 고른다$/;
const R_CONTEST = /비무|겨루|겨뤄|대련|한 수 (가르침|청|부탁)|도전장|대회|승부/;
const R_HOSTILE = /시비|모욕|비웃|코웃음|이죽거|깔보|협박|윽박|행패|트집|덤비|대들|희롱|건방|무례|겁박|헐뜯|뒷말|이간|손가락질|침을 뱉|밀쳤|어깨를 치|길을 막/;
const R_PLEA = /부탁|도와 ?달|도와주(시|오|세|십)|빌려 ?달|빌리러|돈을 꾸|사정했다|매달|애원|살려 ?달|구해 ?달|돌봐 ?달|돌봐 주(시|오|세)|손을 벌|빚에 몰렸|빚쟁이|맡아 주겠|맡아 줄|봐 달라 청/;
const R_HURT = /곤경|다쳐|앓|병이 깊|쫓겨날|처지가 되|쓰러져/; // 남이 곤경에 빠진 판은 시비가 아니다
const R_MONEY = /돈|은자|냥|빌려|약값|빚|품삯/;
const R_OFFER = /제안|함께 (하자|가자|일하)|같이 (하자|가자)|초빙|맡아 (달|주)|자리를 (내|권)|들어오(라|지)|손을 잡자|삯을|보수/;
const R_ORDER = /심부름|다녀오너라|오너라|가 보거라|맡아라|명했|명을 내|분부|지령|시켰|일렀다/;
const R_CONFIDE = /털어놓|고백|속내|속마음|마음을|밤늦게|술상|술 한|술자리|제 이야기|찾아왔다|한참 머뭇|남몰래 만났|보고 싶었/;
const UPPER = /장로|당주|향주|방주|부방주|채주|두목|대주|단주|호법|타주|분타주|부채주|집법|교두|문주|장문인|가주|사부|스승|사숙|사백|형님|교관|표두/;
const KIN = ['아버지', '어머니', '배우자', '자식', '형제자매', '손주', '가족', '친척'];
function classOf(P, q, so) {
  const n = so.n, t = so.txt;
  // 판마다 이어 붙일 바탕 길(받아들이는 길이나 물러서는 길)이 있어야 그 판으로 본다
  const ok = k => baseIdx(q, ROUTE[k], k) >= 0 ? k : null;
  if (R_CONTEST.test(t) && !/힘겨루기|맞붙었/.test(t)) return ok('contest');
  const kin = (n.rels || []).some(r => KIN.includes(r));
  const ls = q.options.map(labOf), hasExit = ls.some(l => EXIT.test(l));
  const mine = (n.rels || []).some(r => /스승|사부|사숙|사백|사조|윗사람/.test(r)) || (P.member && n.fid != null && n.fid === P.member.fid);
  // 내 윗사람이 불러 시키는 일은 시비 글자가 섞여도 윗사람의 일이다
  if ((R_ORDER.test(t) || /불렀다|불러 세웠|불러 모았/.test(t)) && mine && UPPER.test(`${n.role || ''} ${(n.rels || []).join(' ')}`) && !kin && ok('order')) return 'order';
  // 시비는 그 사람이 하는 짓이어야 한다(제목이 시비이거나, 글에서 그 사람 이름 바로 뒤에 시비가 붙을 때). 빚쟁이의 행패 같은 남의 짓은 아니다
  const near = n.name && new RegExp(`${n.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^.!?"]{0,40}(${R_HOSTILE.source})`).test(t);
  if ((R_HOSTILE.test(plain(q.ask)) || near) && !R_HURT.test(t) && !/빚쟁이|빚에 몰렸/.test(t) && so.tie <= 0 && hasExit) return 'hostile';
  // 부탁·제안은 들어주는 길과 거절하는 길이 같이 있어야 그 판이다(그림 같은 장면 사건에 끼어들지 않는다)
  if (R_PLEA.test(t) && hasExit) return ok('plea');
  if (R_OFFER.test(t) && !kin && hasExit) return ok('offer');
  if (R_CONFIDE.test(t) && so.tie >= 1) return ok('confide');
  return null;
}

// ---------- 2. 나: 성정·몸·정사, 눈 ----------
const TONE = { hot: 'push', proud: 'push', big: 'push', ma: 'push', loyal: 'push', zeal: 'push', cold: 'read', sly: 'read', quick: 'read', sapa: 'read', jeong: 'soft', timid: 'soft', grudge: 'soft' };
function keysOf(P, me) {
  const B = LIFE.BENT, v = B ? B.of(P).v : {};
  const tm = Object.keys(TONE).filter(k => ['hot', 'cold', 'sly', 'loyal', 'proud', 'zeal', 'timid', 'grudge'].includes(k))
    .map(k => [k, Math.max(v[k] || 0, me[k] ? 45 : 0)]).filter(x => x[1] >= 40).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const body = me.big || me.strong ? ['big'] : me.quick ? ['quick'] : [];
  const band = B ? B.band(P) : '중', bk = band === '정' ? ['jeong'] : band === '사' ? ['sapa'] : band === '마' ? ['ma'] : [];
  return tm.slice(0, 2).concat(body, bk, tm.slice(2));
}
function eyeOf(P, me, so) {
  const v = LIFE.BENT ? LIFE.BENT.of(P).v : {};
  return !!(me.sharp || (v.cold || 0) >= 60 || (so.gap != null && so.gap >= 2));
}

// ---------- 글 채우기 ----------
const JP = { 이가: '이가', 을를: '을를', 은는: '은는', 과와: '과와', 으로: '으로' };
function fill(s, c) {
  const nm = c.nm || c.n.name;
  return String(s).replace(/\{n(?:\|(이가|을를|은는|과와|으로))?\}/g, (_, j) => j ? I().J(nm, JP[j]) : nm)
    .replace(/\{fac\}/g, c.fac || '사문').replace(/\{me\}/g, c.meWord || '나');
}
const say1 = (P, t, cls) => { const i = I(); i.say(P, t, cls || '', P.month); const L = P.log[P.log.length - 1], ln = L && L.lines[L.lines.length - 1]; if (ln) ln.full = true; };
// 내가 하는 말의 말씨: 어린 나는 반말, 어른은 하오. 윗사람에게는 합쇼
const W = (c, low, hao, pol) => c.upper ? pol || hao : c.P.age < 20 ? low : hao;

// ---------- 3. 속내 표 ----------
// w: 무게, clue: 눈 밝은 사람에게 보이는 몸짓, late: 눈치채지 못했을 때 며칠 뒤 드러나는 장면(없으면 드러나지 않는다)
// re: 내 행동의 결(push·read·soft)에 대한 반응 [글, 효과]. 효과 { bond, fame, hook:'연'|'앙금', p(뒷일 확률), money }
// eye: 속내를 읽은 사람에게 열리는 길 [글, 장면, 효과]
const MOT = {
  hostile: [
    { id: 'scorn', w: c => 2 + (c.so.theyRead === '얕봄' ? 2 : 0),
      clue: ['{n}의 눈길이 내 손을 한 번 훑고 지나간다. 무서울 것 없다는 얼굴이다. 나를 얕보고 있다.', '{n|은는} 말하는 내내 나를 보지 않고 구경꾼들 쪽을 본다. 나 같은 건 상대도 안 된다는 투다.'],
      re: { push: ['{n}의 웃음이 굳었다. 잠시 뒤 헛기침을 하며 슬그머니 물러섰다.', { bond: -3, fame: 3 }], read: ['{n|이가} 먼저 눈을 피했다. 더 할 말이 없는 모양이었다.', { bond: -2, fame: 2 }], soft: ['등 뒤에서 {n}의 웃음소리가 오래 따라왔다.', { fame: -3 }, 'ng'] },
      eye: ['얕보는 김에 그대로 두고 버릇을 눈여겨 둔다', '일부러 어깨를 움츠렸다. {n|은는} 신이 나서 떠들었고, 그동안 나는 그가 칼을 어느 쪽에 차는지, 어느 발을 끄는지 다 보아 두었다.', { know: 1 }] },
    { id: 'test', w: c => 1 + (/중용|강직/.test(c.n.nat || '') ? 1 : 0) + ((c.n.realm || 0) > (c.P.realm || 0) ? 1.5 : 0) + (c.so.tie >= 0 ? 0.5 : -1),
      clue: ['말은 거친데 {n}의 발끝은 앞으로 나와 있지 않다. 싸우자는 게 아니라 내가 어떻게 나오는지 보려는 눈이다.', '{n|이가} 시비를 걸면서도 입가가 웃고 있다. 화가 난 사람의 얼굴이 아니다.'],
      late: ['얼마 뒤 {n|이가} 술자리에서 내 이야기를 하더라는 말을 들었다. 그날 그는 나를 떠본 것이었다.'],
      re: { push: ['{n}의 입꼬리가 올라갔다. "그래, 그 정도 배짱은 있어야지." 그가 먼저 손을 거뒀다.', { bond: 10, hook: '연', p: 0.25 }], read: ['{n|이가} 껄껄 웃었다. "겁은 없구나." 그 뒤로 그가 나를 보는 눈이 달라졌다.', { bond: 8 }], soft: ['{n|은는} 실망한 얼굴로 혀를 찼다. 그걸로 끝이었다.', { bond: -4 }, 'muted'] },
      eye: ['떠보는 거라면 한 수만 받아 주겠다고 한다', c => `"${W(c, '떠보려는 거면 한 수만 받아 줄게.', '떠보려는 거라면 한 수만 받아 드리리다.', '떠보시려는 거라면 한 수만 받겠습니다.')}" {n}의 눈이 커졌다가 이내 웃음으로 바뀌었다. 손끝만 한 번 맞대고 우리는 헤어졌다.`, { bond: 12, hook: '연', p: 0.35 }] },
    { id: 'sent', w: c => (c.so.back && c.so.back.lv >= 2 ? 1.4 : 0.5) + (c.n.fid != null || c.n.org ? 0.4 : -0.4),
      clue: ['{n|이가} 말끝마다 길 건너 처마 밑을 힐끔거린다. 거기 누가 서서 이쪽을 보고 있다.', '{n}의 시비에는 제 말이 없다. 누군가 일러 준 말을 외워 온 것처럼 매끄럽다.'],
      late: ['며칠 뒤 장터에서 {n|이가} 낯선 사내에게 은자를 받는 것을 보았다. 그날 일은 {n} 혼자 벌인 게 아니었다.'],
      re: { push: ['처마 밑에 있던 사내들이 하나둘 걸어 나왔다. 일이 커지기 전에 자리를 떴지만, 누가 판을 짰는지는 끝내 보지 못했다.', { bond: -5, fame: -2 }, 'ng'], read: ['말꼬리를 잡히자 {n}의 눈이 처마 밑으로 갔다. 거기 서 있던 사내가 황급히 몸을 돌렸다. 낯익은 옷자락이었다.', { bond: -2 }], soft: ['{n|은는} 할 말을 다 하고 돌아갔다. 그를 보낸 사람이 따로 있었다는 건 한참 뒤에야 들었다.', {}, 'muted'] },
      eye: ['처마 밑의 사람에게 직접 나오라고 한다', c => `"${W(c, '거기 숨은 사람, 할 말 있으면 직접 해.', '거기 서 있는 분, 할 말이 있으면 직접 하시오.', '거기 계신 분, 하실 말씀이 있으면 직접 하십시오.')}" 처마 밑의 그림자가 움찔하더니 골목으로 사라졌다. {n|은는} 멋쩍게 주위를 둘러보다 슬그머니 물러갔다.`, { fame: 4 }] },
    { id: 'old', w: c => c.so.tie <= -1 || c.n.grudge ? 3 : 0,
      clue: ['{n}의 목소리가 떨린다. 오늘 일 때문이 아니다. 오래 묵은 일이 아직 끝나지 않았다.'],
      re: { push: ['{n}의 눈에 핏발이 섰다. 이대로 끝날 일이 아니라는 얼굴이었다.', { bond: -8, hook: '앙금', p: 0.35 }, 'ng'], read: ['{n|은는} 한참 나를 노려보다 침을 뱉고 돌아섰다.', { bond: -3 }, 'muted'], soft: ['그날 일을 먼저 꺼내자 {n}의 어깨가 조금 내려갔다. 다 풀린 얼굴은 아니었지만, 손은 끝내 올라오지 않았다.', { bond: 6 }] },
      eye: ['그날 일을 먼저 꺼내 매듭짓자고 한다', c => `"${W(c, '그날 일 때문이면 따로 자리를 만들자.', '그날 일 때문이라면 따로 자리를 만듭시다.', '그날 일 때문이시라면 따로 자리를 만들겠습니다.')}" {n|은는} 대답하지 않았다. 그러나 쥔 주먹은 풀렸다.`, { bond: 10 }] },
    { id: 'envy', w: c => (I().stageOf(c.P.fame || 0) >= 1 ? 1.5 : 0.2) + (c.P.member && c.n.fid === c.P.member.fid ? 1.5 : 0),
      clue: ['{n}의 말끝마다 내 이름에 날이 서 있다. 요즘 내 이름이 오르내리는 게 못마땅한 얼굴이다.'],
      late: ['나중에 들으니 {n|은는} 내 이름이 오르내릴 때마다 술자리에서 내 흉을 보았다고 한다.'],
      re: { push: ['다음 날부터 내 성미가 사납다는 뒷말이 돌았다. 말을 낸 사람이 누군지는 짐작이 갔다.', { fame: -3 }, 'ng'], read: ['{n|은는} 더 할 말을 찾지 못하고 입을 다물었다.', { bond: -1 }], soft: ['{n}의 얼굴에 잠깐 부끄러운 빛이 스쳤다.', { bond: 3 }] },
      eye: ['그의 솜씨부터 먼저 추켜세워 준다', c => `"${W(c, '요즘 네 솜씨 늘었다는 말 들었어.', '요즘 솜씨가 늘었다는 말을 들었소.', '요즘 솜씨가 느셨다는 말씀을 들었습니다.')}" {n|은는} 말문이 막힌 얼굴로 나를 보다가 고개를 돌렸다. 날 선 말은 그걸로 그쳤다.`, { bond: 6 }] },
  ],
  plea: [
    { id: 'true', w: c => 3 + (c.n.nat === '인선' ? 2 : 0) + (c.so.tie >= 1 ? 1 : 0),
      clue: ['{n}의 소맷부리가 해져 있고 손이 떨린다. 꾸민 사정이 아니다.', '말하는 동안 {n|이가} 몇 번이나 입술을 깨문다. 여기까지 오기가 쉽지 않았던 얼굴이다.'],
      re: { soft: ['{n}의 어깨에서 힘이 빠졌다. 그제야 숨을 쉬는 얼굴이었다.', { bond: 12, hook: '연', p: 0.3 }], read: ['{n|은는} 머뭇거리다 고개를 끄덕였다. 정말로 급한 사람이었다.', { bond: 3 }, 'muted'], push: ['{n|은는} 고맙다고 했지만, 끝내 눈을 들지 못했다.', { bond: -2 }, 'muted'] },
      eye: ['사정을 다 듣고 꼭 필요한 만큼만 채워 준다', '끝까지 들었다. 그리고 꼭 필요한 만큼만 내밀었다. {n|은는} 그것을 두 손으로 받았다. 더도 덜도 아닌 것이 오히려 고마운 얼굴이었다.', { bond: 14, hook: '연', p: 0.35 }] },
    { id: 'con', w: c => (/반골|유아/.test(c.n.nat || '') ? 1.5 : 0.6) + (c.so.tie >= 1 ? -0.5 : 0) + (/기루|노름|도박|분 냄새|눈은 웃지 않/.test(c.so.txt) ? 3 : 0),
      clue: ['사정을 늘어놓는 동안 {n}의 눈이 한 번도 젖지 않는다. 같은 말을 여러 번 해 본 입이다.'],
      late: ['며칠 뒤 {n|이가} 같은 사정을 다른 집에서도 늘어놓더라는 말을 들었다.'],
      re: { soft: ['{n|은는} 고맙다는 말을 몇 번이나 되풀이했다. 말이 지나치게 매끄러웠다.', { fame: -1 }, 'muted'], read: ['따지듯 묻자 {n}의 말이 잠깐 꼬였다. 이내 다른 말로 둘러댔다.', {}], push: ['{n|은는} 고개를 조아렸다. 걸음이 지나치게 가벼웠다.', {}, 'muted'] },
      eye: ['그 사정을 아는 사람 이름을 대 보라고 한다', c => `"${W(c, '그 사정 아는 사람 누구야?', '그 사정을 아는 사람이 누구요?', '그 사정을 아는 분이 누구십니까?')}" {n|은는} 말을 더듬다가 다른 핑계를 대며 물러갔다.`, { fame: 1 }, 'exit'] },
    { id: 'trap', w: c => c.so.tie <= -1 ? 1.2 : c.so.back && c.so.back.lv >= 2 && (c.P.realm || 0) >= 2 ? 0.4 : 0,
      clue: ['{n|이가} 자꾸 같이 가 달라고 한다. 사정을 말하는 것보다 나를 데려가는 데 마음이 더 있다.'],
      late: ['얼마 뒤 {n|이가} 데려가려던 그 집 근처에서 사람이 털렸다는 말을 들었다.'],
      re: { soft: ['{n|이가} 자꾸 같이 가자고 재촉했다. 어딘가 서두르는 기색이었다.', { bond: -2 }, 'muted'], read: ['{n|이가} 말하는 동안 자꾸 문밖을 보았다. 마음에 걸렸다.', { bond: -3 }], push: ['{n|은는} 내 기세에 눌려 말끝을 흐렸다.', {}, 'muted'] },
      eye: ['따라가는 대신 그 사람을 이리 데려오라고 한다', c => `"${W(c, '그 사람을 이리 데려와.', '그분을 이리 모셔 오시오.', '그분을 이리 모셔 오십시오.')}" {n|은는} 낯빛이 변하더니 다시 오겠다며 돌아갔다. 다시 오지 않았다.`, { fame: 2 }, 'exit'] },
    { id: 'shame', w: c => c.n.nat === '유아' || c.n.nat === '강직' ? 1.6 : 0.6,
      clue: ['{n|이가} 말을 빙빙 돌린다. 정작 필요한 말은 끝내 입에 올리지 못한다. 체면이 걸린 사람이다.'],
      re: { soft: ['{n|은는} 끝내 고맙다는 말은 하지 않았다. 대신 몇 달 뒤, 내가 바쁠 때 말없이 와서 일을 거들고 갔다.', { bond: 8 }], read: ['따져 묻자 {n}의 얼굴이 붉어졌다. 그래도 고개는 숙였다.', { bond: -4 }, 'muted'], push: ['생색을 내자 {n}의 얼굴이 굳었다. 받기는 했지만 다시는 내게 손을 벌리지 않았다.', { bond: -5 }, 'muted'] },
      eye: ['묻지 않고 먼저 내민다', c => `"${W(c, '안 물을게.', '묻지 않겠소.', '여쭙지 않겠습니다.')}" 먼저 내밀었다. {n|은는} 한참 그것을 내려다보다 받았다.`, { bond: 14, hook: '연', p: 0.35 }] },
  ],
  offer: [
    { id: 'sincere', w: c => 2.5 + (c.n.nat === '인선' || c.n.nat === '강직' ? 1 : 0) + (c.so.tie >= 1 ? 1 : 0), go: 'accept',
      clue: ['{n|은는} 제 몫과 내 몫을 먼저 똑같이 나눠 말한다. 셈을 숨기지 않는 사람이다.'],
      re: { push: ['몫을 못 박자 {n|은는} 잠깐 웃었다. 처음부터 그럴 생각이었다는 얼굴이었다.', { bond: 2 }], read: ['알아본 대로였다. {n}의 말에 거짓은 없었다.', { bond: 4 }] },
      eye: ['군말 없이 그 자리에서 손을 잡는다', '더 따질 것이 없었다. 그 자리에서 손을 잡았다. {n|은는} 잡은 손에 힘을 주었다.', { bond: 10, hook: '연', p: 0.2 }] },
    { id: 'use', w: c => (c.n.nat === '반골' || c.n.nat === '유아' ? 2 : 0.8) + (c.so.tie <= -1 ? 1 : 0), go: 'exit',
      clue: ['{n|은는} 좋은 말만 길게 하고, 위험한 대목에서는 말이 빨라진다. 앞에 세울 사람을 찾고 있다.'],
      late: ['나중에야 알았다. {n|은는} 같은 일을 다른 사람 셋에게도 똑같이 권했다. 앞에 세울 사람이 필요했던 것이다.'],
      re: { push: ['몫을 따지자 {n}의 말이 짧아졌다. 결국 그 일은 다른 사람에게 갔고, 그 사람은 다쳐서 돌아왔다고 한다.', { bond: -3 }, 'muted'], read: ['뒤를 알아보니 그 일에 먼저 손댔던 사람 둘이 몸져누워 있었다. 그 길로 손을 뗐다.', { bond: -4, fame: 1 }] },
      eye: ['위험한 대목을 짚어 맨 앞은 그쪽이 서라고 한다', c => `"${W(c, '그렇게 좋은 일이면 맨 앞은 네가 서.', '그리 좋은 일이면 맨 앞은 그쪽이 서시오.', '그리 좋은 일이면 맨 앞은 그쪽이 서시지요.')}" {n|은는} 웃음을 거두고 다른 사람을 찾으러 갔다.`, { bond: -4, fame: 2 }] },
    { id: 'bind', w: c => 0.9 + (c.so.back && c.so.back.lv >= 2 ? 0.6 : 0), go: 'accept',
      clue: ['{n|은는} 일보다 먼저 선금을 내민다. 받는 순간부터 빚이 되는 돈이다.'],
      late: ['그 뒤로 {n|이가} 그때 일을 들먹이며 부탁을 해 왔다. 한 번 받은 것이 끈이 되었다.'],
      re: { push: ['선금은 마다하고 일이 끝난 뒤에 받겠다고 했다. {n}의 눈이 잠깐 가늘어졌다.', { bond: -2 }], read: ['선금은 받지 않았다. 일은 하되 빚은 지지 않기로 했다.', { bond: -1 }] },
      eye: ['선금은 물리고 일만 맡는다', '선금 주머니를 도로 밀어 보냈다. "일이 끝나면 받겠소." {n|은는} 주머니를 거두며 나를 다시 보았다.', { bond: 2, fame: 1 }] },
    { id: 'test', w: c => 0.8 + ((c.n.realm || 0) > (c.P.realm || 0) ? 0.8 : 0), go: 'accept',
      clue: ['{n|은는} 일 이야기를 하면서도 내 대답보다 내 얼굴을 더 오래 본다. 일보다 사람을 보러 온 눈이다.'],
      late: ['얼마 뒤 {n|이가} 더 큰 일을 들고 다시 찾아왔다. 지난번 일은 나를 재어 본 것이었다.'],
      re: { push: ['몫을 먼저 따지자 {n|은는} 고개를 끄덕였다. 셈이 분명한 사람을 찾던 눈치였다.', { bond: 4 }], read: ['되묻는 말마다 {n|이가} 막힘없이 답했다. 오히려 내가 재어지고 있었다.', { bond: 5, hook: '연', p: 0.2 }] },
      eye: ['재어 보는 거라면 마음껏 재어 보라고 한다', c => `"${W(c, '사람을 재는 거면 실컷 재 봐.', '사람을 재어 보는 거라면 마음껏 재어 보시오.', '저를 재어 보시는 거라면 마음껏 재어 보십시오.')}" {n|이가} 소리 내어 웃었다.`, { bond: 10, hook: '연', p: 0.3 }] },
  ],
  order: [
    { id: 'plain', w: () => 2.5, go: 'accept', clue: null,
      re: { push: ['{n|이가} 피식 웃었다. "이것부터 제대로 해 오너라."', {}, 'muted'], read: ['되물을 것도 없는, 말 그대로의 일이었다.', {}, 'muted'] } },
    { id: 'dump', w: c => 1.1 + (c.n.nat === '유아' ? 0.8 : 0), go: 'accept',
      clue: ['{n|이가} 일을 맡기면서 내 눈을 보지 않는다. 다른 사람들이 다 마다한 일이다.'],
      late: ['그 일은 아무도 맡으려 하지 않던 일이었다는 걸 나중에 들었다.'],
      re: { push: ['{n|은는} 잠깐 말이 없다가 고개를 끄덕였다. 다들 마다한 일에 더 큰 일까지 달라고 하니 할 말이 없는 얼굴이었다.', { fame: 2 }], read: ['되묻는 사이 일의 앞뒤가 보였다. 다들 마다한 일이었다.', {}] } },
    { id: 'trial', w: c => 1 + ((c.P.member && c.P.member.rank) || 0) * 0.3, go: 'accept',
      clue: ['{n}의 말투가 여느 때보다 무겁다. 일보다 내가 어떻게 해내는지를 보려는 자리다.'],
      late: ['얼마 뒤 윗자리 이야기가 나올 때 내 이름이 거론되었다고 한다. 그 일은 시험이었다.'],
      re: { push: ['{n}의 눈썹이 꿈틀했다. 큰일을 달라기 전에 이 일부터 보겠다는 눈이었다.', { bond: -1 }, 'muted'], read: ['하나하나 되묻는 동안 {n|이가} 나를 오래 보았다.', { bond: 5 }] },
      eye: ['군말 없이 받아 가장 어려운 쪽부터 손댄다', '말없이 받았다. 그리고 가장 어려운 대목부터 손을 댔다. {n|은는} 그 순서를 눈여겨보았다.', { bond: 8, fame: 2 }] },
    { id: 'check', w: c => c.so.tie <= -1 || c.n.nat === '반골' ? 2 : 0.3, go: 'accept',
      clue: ['{n|이가} 일을 맡기며 다른 장로들 쪽을 한 번 본다. 내가 이 일을 그르치기를 바라는 사람이 그 자리에 있다.'],
      late: ['나중에 들으니 그 일을 내게 맡기자고 한 사람이 따로 있었다. 내가 일을 그르치기를 바란 사람이었다.'],
      re: { push: ['몇몇 얼굴이 굳었다. 내가 이 일을 가볍게 여기기를 바란 사람이 그 자리에 있었다.', { bond: -2 }, 'muted'], read: ['하나하나 되묻자, 이 일을 내게 맡기자고 처음 말을 꺼낸 사람의 얼굴이 굳었다.', { fame: 2 }] },
      eye: ['여럿 앞에서 일을 받아 증인을 세운다', '일부러 여럿이 보는 앞에서 일을 받았다. 무엇을 어디까지 맡았는지 소리 내어 되물었다. 몇몇 얼굴이 굳었다.', { fame: 3 }] },
  ],
  confide: [
    { id: 'lean', w: () => 2.5, clue: ['{n|은는} 해결해 달라는 얼굴이 아니다. 누구든 들어 줄 사람이 필요했던 얼굴이다.'],
      re: { soft: ['{n|은는} 한참을 이야기하다 조용해졌다. 들어 준 것만으로 충분하다는 얼굴이었다.', { bond: 8 }], read: ['{n|은는} 고개를 끄덕이며 들었다. 고마워하는 눈치였다.', { bond: 4 }], push: ['{n|은는} 쓸쓸하게 웃었다. 해결해 달라는 게 아니었다.', { bond: -2 }, 'muted'] },
      eye: ['말을 보태지 않고 끝까지 들어만 준다', '한마디도 보태지 않았다. {n|은는} 밤이 깊도록 이야기했고, 마지막에는 웃었다.', { bond: 12, hook: '연', p: 0.15 }] },
    { id: 'hide', w: c => 1 + (c.n.nat === '강직' || c.n.nat === '유아' ? 0.6 : 0),
      clue: ['{n}의 이야기에 빈자리가 있다. 정작 하려던 말은 아직 꺼내지 않았다.'],
      late: ['얼마 뒤 {n}의 숨기던 사정이 드러났다. 그날 밤 그가 하려던 말이 그것이었다.'],
      re: { read: ['{n}의 말이 멎었다. 한참 뒤에야 숨기던 이야기를 꺼냈다.', { bond: 8 }], soft: ['{n|은는} 고맙다며 웃었다. 그 웃음 뒤에 무언가 남아 있는 듯했다.', { bond: 3 }, 'muted'], push: ['{n|은는} 말을 거두었다. 하려던 이야기는 끝내 나오지 않았다.', { bond: -3 }, 'muted'] },
      eye: ['빠진 이야기를 조용히 짚어 묻는다', c => `"${W(c, '아직 안 한 얘기 있지?', '아직 하지 않은 이야기가 있지 않소?', '아직 하지 않으신 말씀이 있으시지요?')}" {n|은는} 오래 말이 없다가, 숨기던 이야기를 꺼냈다.`, { bond: 12 }] },
    { id: 'test', w: c => (c.n.rels || []).some(r => /마음에 둔 사람|정인|혼약/.test(r)) ? 2 : 0.5,
      clue: ['{n|이가} 이야기하다 말고 내 얼굴을 살핀다. 이야기보다 내 대답을 듣고 싶어 하는 눈이다.'],
      re: { soft: ['{n|은는} 내 대답을 듣고 한참 말이 없다가 웃었다. 듣고 싶던 말이었다.', { bond: 10 }], read: ['{n|은는} 내 대답을 듣고 웃어넘겼다. 듣고 싶은 말이 따로 있었던 얼굴이다.', { bond: -1 }, 'muted'], push: ['{n|은는} 고개를 끄덕였지만 눈빛은 식었다.', { bond: -3 }, 'muted'] } },
  ],
  contest: [
    { id: 'sport', w: () => 2.5, clue: ['{n}의 눈이 반짝인다. 이기고 지는 것보다 겨루는 것 자체가 즐거운 얼굴이다.'],
      re: { push: ['{n|이가} 소리 내어 웃었다. "좋소, 그래야 재미가 있지."', { bond: 3 }], read: ['{n|은는} 기다리는 나를 보고 고개를 끄덕였다. 서두를 것 없다는 얼굴이었다.', { bond: 2 }], soft: ['{n|이가} 마주 포권했다. 서로 웃으며 자리를 잡았다.', { bond: 3 }] } },
    { id: 'fame', w: c => I().stageOf(c.P.fame || 0) >= 1 ? 1.8 : 0.4, clue: ['{n|이가} 자꾸 구경꾼 쪽을 본다. 나를 꺾어 이름을 얻으려는 속이다.'],
      late: ['나중에 들으니 {n|은는} 그날 겨룬 일을 제 이름 알리는 데 두고두고 썼다고 한다.'],
      re: { push: ['구경꾼들이 술렁였다. {n}의 얼굴이 굳었다. 이름을 얻으러 온 사람에게 그 소리는 반갑지 않았다.', { bond: -2 }], read: ['{n}의 눈이 구경꾼 쪽으로 자꾸 갔다. 내 손보다 보는 눈을 더 신경 쓰고 있었다.', {}], soft: ['{n|은는} 내 인사를 받는 둥 마는 둥 했다. 구경꾼들에게 손을 들어 보이느라 바빴다.', {}, 'muted'] },
      eye: ['구경꾼을 물리고 둘이서만 겨루자고 한다', c => `"${W(c, '구경꾼 없이 둘이서만 하자.', '구경꾼은 물리고 둘이서만 겨룹시다.', '구경꾼은 물리고 둘이서만 겨루시지요.')}" {n}의 얼굴에 낭패한 빛이 스쳤다. 그래도 물러서지는 못했다.`, { bond: -2 }] },
    { id: 'old', w: c => c.so.tie <= -1 ? 2.5 : 0, clue: ['{n}의 손끝이 떨린다. 겨루자는 게 아니라 갚자는 것이다.'],
      re: { push: ['{n}의 눈에 핏발이 섰다. 겨룸이 아니라 싸움이 될 판이었다.', { bond: -4, hook: '앙금', p: 0.2 }, 'ng'], read: ['{n}의 숨이 거칠다. 묵은 일을 오늘 여기서 갚으려는 숨이었다.', {}], soft: ['먼저 고개를 숙이자 {n}의 손끝이 잠깐 멈칫했다.', { bond: 4 }] } },
    { id: 'learn', w: c => (c.n.realm || 0) < (c.P.realm || 0) ? 1.2 : 0.2, clue: ['{n|이가} 내 손을 유심히 본다. 이기러 온 게 아니라 배우러 온 눈이다.'],
      re: { push: ['{n|은는} 기가 죽기는커녕 눈을 빛냈다. 배우러 온 사람이었다.', { bond: 3 }], read: ['{n|은는} 내가 무엇을 보는지 따라 보려 애썼다.', { bond: 2 }], soft: ['{n|이가} 깊이 허리를 숙였다. "한 수 배우겠습니다."', { bond: 5, hook: '연', p: 0.15 }] },
      eye: ['겨루기 전에 한 수씩 천천히 풀어 보이겠다고 한다', '처음 몇 합은 천천히 풀어 보였다. {n}의 눈이 내 손끝을 따라왔다.', { bond: 8, hook: '연', p: 0.25 }] },
  ],
};
// 겉으로 보이는 것(눈이 밝지 않은 사람): 속내를 가르지 않는 몸짓
const DULL = {
  hostile: ['{n|이가} 히죽 웃는다.', '{n}의 목소리가 쓸데없이 크다.', '{n|이가} 턱을 치켜든다.'],
  plea: ['{n|이가} 내 눈치를 살핀다.', '{n|이가} 두 손을 모아 쥐고 있다.'],
  offer: ['{n}의 말이 술술 나온다.', '{n|이가} 웃는 낯으로 다가앉는다.'],
  order: [], confide: ['{n|이가} 잔을 만지작거린다.'], contest: [],
};

// ---------- 4. 나다운 길: 판마다 성정·몸·정사의 행동 ----------
// [글, 장면]. 장면은 내가 한 일만 적고, 반응은 속내 표가 붙인다
const ACT = {
  hostile: {
    hot: ['그 자리에서 되받아친다', '참지 않았다. 목소리를 높여 그대로 되받아쳤다. 지나가던 사람들이 걸음을 멈췄다.'],
    proud: ['상대할 값도 없다는 듯 내려다본다', '대꾸 대신 {n|을를} 위아래로 한 번 훑어보았다. 그걸로 충분했다.'],
    big: ['말없이 한 걸음 다가선다', '말없이 한 걸음 다가섰다. 내 그림자가 {n}의 얼굴을 덮었다.'],
    ma: ['손바닥을 펴 기운을 한 번 내보인다', '손바닥을 펴 보였다. 손끝에서 서늘한 기운이 피어올랐다.', c => (c.P.realm || 0) >= 2],
    loyal: ['{fac}의 이름을 걸고 물러서지 않는다', c => `"${W(c, '{fac} 사람은 등 안 보여.', '{fac}의 사람은 등을 보이지 않소.', '{fac}의 사람은 등을 보이지 않습니다.')}" 그 자리에 버티고 섰다.`, c => !!c.fac],
    cold: ['대꾸 없이 눈만 마주친다', '아무 말도 하지 않았다. 눈을 떼지 않고 {n|을를} 바라보기만 했다.'],
    sly: ['웃어넘기며 말꼬리를 잡는다', '웃으며 맞장구를 쳐 주다가, 그 말끝을 슬쩍 되물었다.'],
    quick: ['뻗어 오는 손을 반 걸음 비켜 흘린다', '{n}의 손이 어깨로 뻗어 오는 것을 반 걸음 비켜 흘렸다. 허공을 짚은 손이 머쓱하게 멈췄다.'],
    sapa: ['뒤를 봐주는 사람이 누구냐고 대뜸 묻는다', c => `"${W(c, '뒤에 누가 있어?', '뒤에 누가 있소?', '뒤에 누가 계십니까?')}" 대뜸 그것부터 물었다.`],
    jeong: ['도리를 들어 조용히 타이른다', '목소리를 낮춰 도리를 들어 말했다. 이런 데서 다툴 일이 아니라고.'],
    timid: ['자리를 피해 어른께 알린다', '얼굴이 달아올랐다. 대꾸도 못 하고 자리를 떴다. 그길로 윗사람을 찾아갔다.'],
    grudge: ['그 얼굴을 눈에 새기고 물러난다', '그 얼굴을 눈에 새겼다. 오늘은 물러난다. 오늘만이다.'],
  },
  plea: {
    hot: ['사정을 다 듣기도 전에 하겠다고 한다', '사정을 끝까지 들을 것도 없었다. 하겠다고 했다.', null, 'soft'],
    loyal: ['내 일처럼 함께 뛰어 준다', '그날 하던 일을 접고 {n}의 일에 함께 나섰다.', null, 'soft'],
    jeong: ['도와주되 사정을 아는 이웃부터 불러 모은다', '혼자 떠안지 않았다. 사정을 아는 이웃을 불러 함께 방도를 찾았다.', null, 'soft'],
    big: ['내 손이 필요하면 쓰라고 한다', '가진 것은 적어도 손은 있었다. 며칠을 {n}의 일에 몸으로 거들었다.', null, 'soft'],
    cold: ['무엇이 얼마나 필요한지부터 따져 묻는다', '무엇이 언제까지 얼마나 필요한지부터 하나하나 물었다.', null, 'read'],
    sly: ['돕는 대신 다음에 부를 때 오라는 약속을 받는다', '돕겠다고 했다. 대신 다음에 내가 부르면 반드시 오라는 약속을 받아 두었다.', null, 'read'],
    sapa: ['이자를 쳐서 빌려준다', '빌려주었다. 이자는 장터 셈법대로 쳤다.', c => R_MONEY.test(c.so.txt), 'read'],
    quick: ['사정을 확인하러 그 집에 먼저 다녀온다', '대답하기 전에 그 집에 먼저 다녀왔다. 오가는 데 반나절이면 충분했다.', null, 'read'],
    proud: ['들어주되 다들 보는 앞에서 생색을 낸다', '들어주었다. 다들 보는 앞에서 큰 소리로.', null, 'push'],
    ma: ['쓸 만한 사람인지부터 재어 본다', '{n|을를} 위아래로 재어 보았다. 쓸 데가 있는 사람인지가 먼저였다.', null, 'push'],
    timid: ['어른과 의논해 보겠다며 미룬다', '혼자 정할 일이 아니었다. 윗사람과 의논해 보겠다며 날을 미뤘다.', null, 'read', null, 'exit'],
  },
  offer: {
    hot: ['몫부터 못 박고 받아들인다', '"내 몫은 얼마요?" 그것부터 못 박았다.', null, 'push'],
    proud: ['내가 앞에 선다는 조건으로 받아들인다', '받아들이겠다고 했다. 다만 앞에 서는 건 내가 하겠다고.', null, 'push'],
    big: ['몫부터 못 박고 받아들인다', '"내 몫은 얼마요?" 그것부터 못 박았다.', null, 'push'],
    ma: ['그쪽이 내 밑으로 들어오라고 되받는다', '함께하자는 말을 뒤집어 돌려주었다. 함께가 아니라 내 밑이라면 생각해 보겠다고.', null, 'push'],
    cold: ['뒤를 알아본 뒤에 답하겠다고 한다', '바로 답하지 않았다. 사흘 동안 그 일의 뒤를 알아보았다.', null, 'read'],
    sly: ['뒤를 알아본 뒤에 답하겠다고 한다', '웃으며 생각해 보겠다고 했다. 그리고 사흘 동안 그 일의 뒤를 알아보았다.', null, 'read'],
    sapa: ['누가 이 일에 돈을 대는지부터 캔다', '일보다 돈줄이 먼저였다. 누가 이 일에 돈을 대는지부터 알아보았다.', null, 'read'],
    quick: ['뒤를 알아본 뒤에 답하겠다고 한다', '바로 답하지 않았다. 그 일의 뒤를 알아보러 이틀을 돌아다녔다.', null, 'read'],
  },
  order: {
    hot: ['듣자마자 곧장 나선다', '말이 끝나기도 전에 몸이 먼저 나갔다.', null, 'push'],
    proud: ['이런 일 말고 더 큰 일을 달라고 한다', c => `"${W(c, '이런 거 말고 더 큰 일 줘.', '이런 일 말고 더 큰 일을 맡겨 주시오.', '이런 일 말고 더 큰 일을 맡겨 주십시오.')}"`, null, 'push'],
    ma: ['이런 일 말고 더 큰 일을 달라고 한다', c => `"${W(c, '이런 거 말고 더 큰 일 줘.', '이런 일 말고 더 큰 일을 맡겨 주시오.', '이런 일 말고 더 큰 일을 맡겨 주십시오.')}"`, null, 'push'],
    cold: ['받되 맡은 것을 하나하나 되묻는다', '받았다. 무엇을 어디까지 해 오면 되는지 하나하나 되물었다.', null, 'read'],
    sly: ['받되 맡은 것을 하나하나 되묻는다', '웃으며 받았다. 그리고 무엇을 어디까지 해 오면 되는지 하나하나 되물었다.', null, 'read'],
    sapa: ['받되 이 일로 덕 볼 사람이 누군지 캐 본다', '받았다. 그리고 이 일로 누가 덕을 보는지부터 알아보았다.', null, 'read'],
  },
  contest: {
    hot: ['먼저 나서서 손을 청한다', c => `"${W(c, '빨리 하자. 손이 근질거려.', '어서 합시다. 손이 근질거리오.', '어서 하시지요.')}" 먼저 나섰다.`, null, 'push'],
    proud: ['석 수를 먼저 양보하겠다고 한다', c => `"${W(c, '세 수 먼저 양보할게.', '세 수는 먼저 양보하리다.', '세 수는 먼저 양보하겠습니다.')}"`, null, 'push'],
    big: ['무기를 내려놓고 맨손으로 서겠다고 한다', '무기를 옆에 내려놓았다. 맨손으로 섰다.', null, 'push'],
    ma: ['손속에 사정을 두지 말자고 한다', c => `"${W(c, '봐주지 마. 나도 안 봐줘.', '서로 손속에 사정은 두지 맙시다.', '서로 손속에 사정은 두지 않겠습니다.')}"`, null, 'push'],
    cold: ['상대가 먼저 움직이기를 기다린다', '자세를 잡고 기다렸다. 먼저 움직일 생각이 없었다.', null, 'read'],
    sly: ['상대의 버릇부터 지켜본다', '바로 붙지 않았다. {n}의 발놀림부터 지켜보았다.', null, 'read'],
    quick: ['상대의 버릇부터 지켜본다', '바로 붙지 않았다. {n}의 발놀림부터 지켜보았다.', null, 'read'],
    jeong: ['예를 갖춰 포권하고 시작한다', '예를 갖춰 포권했다.', null, 'soft'],
    loyal: ['{fac}의 이름을 걸고 예를 갖춘다', '{fac}의 예법대로 포권했다.', c => !!c.fac, 'soft'],
    timid: ['예를 갖춰 포권하고 시작한다', '숨을 고르고 예를 갖춰 포권했다.', null, 'soft'],
  },
  confide: {
    hot: ['그 일은 내가 풀겠다고 나선다', c => `"${W(c, '그 일은 내가 풀게.', '그 일은 내가 풀겠소.', '그 일은 제가 풀겠습니다.')}" 듣다 말고 나섰다.`, null, 'push'],
    proud: ['그 일은 내가 풀겠다고 나선다', c => `"${W(c, '그 일은 내가 풀게.', '그 일은 내가 풀겠소.', '그 일은 제가 풀겠습니다.')}" 듣다 말고 나섰다.`, null, 'push'],
    big: ['말없이 어깨를 두드려 준다', '할 말이 떠오르지 않았다. 말없이 {n}의 어깨를 두드려 주었다.', null, 'soft'],
    loyal: ['무슨 일이든 곁에 있겠다고 한다', c => `"${W(c, '무슨 일이든 내가 옆에 있을게.', '무슨 일이든 내가 곁에 있겠소.', '무슨 일이든 제가 곁에 있겠습니다.')}"`, null, 'soft'],
    jeong: ['무슨 일이든 곁에 있겠다고 한다', c => `"${W(c, '무슨 일이든 내가 옆에 있을게.', '무슨 일이든 내가 곁에 있겠소.', '무슨 일이든 제가 곁에 있겠습니다.')}"`, null, 'soft'],
    timid: ['아무 말 못 하고 손만 잡아 준다', '무슨 말을 해야 할지 몰랐다. {n}의 손만 잡고 있었다.', null, 'soft'],
    cold: ['말 대신 잔을 채워 준다', '말을 보태지 않았다. 빈 잔을 채워 주었다.', null, 'read'],
    sly: ['이야기 사이에 빠진 대목을 슬쩍 짚는다', '맞장구를 치며 듣다가, 이야기 사이에 빠진 대목을 슬쩍 짚었다.', null, 'read'],
    quick: ['이야기 사이에 빠진 대목을 슬쩍 짚는다', '듣다가, 이야기 사이에 빠진 대목을 슬쩍 짚었다.', null, 'read'],
  },
};

// ---------- 바탕 길 고르기 ----------
const EXIT = /^(?:그냥 )?(?:물러난다|물러선다|피한다|지나친다|돌아선다|자리를 뜬다|자리를 피한다|거절한다|사양한다|모른 척한다|돌려보낸다|손을 뗀다|관여하지 않는다|무시한다|못 들은 척한다|응하지 않는다|나서지 않는다)|거절한다$|사양한다$|돌려보낸다$|못 본 척|모른 척|흘려듣|넘긴다$|웃어넘긴다$|해결하라 한다$|빠진다$|^이번에는 내 \S+ 한다$|거래는 하지 않는다$|^참는다$/;
// 받아들이는 길은 판마다 무난한 쪽부터 찾는다(부탁이면 「할 수 있는 만큼만」이 「내 일처럼」보다 앞)
const ACCEPT = {
  plea: [/만큼만 돕는다$|들어준다$|들어 준다$|빌려준다$|도와준다$|돕는다$|받아들인다$|서 준다$|함께 일해 갚자고 한다$/, /갚아 준다$|나선다$|간다$/],
  confide: [/들어 ?준다$|끝까지 듣는다$|곁을 지킨다$|곁에 있어 준다$|위로(만 )?한다$|말동무|잔을 채워 준다$|곁에 앉아 있는다$|앞날을 이야기한다$/],
  offer: [/받아들인다|응한다$|수락한다$|맡는다$|받는다$|손을 잡는다$|간다$|함께 한다$|몫을 나눈다$|앞장선다$/],
  order: [/받아들인다$|따른다$|맡는다$|받는다$|응한다$|다녀온다$|전하러 간다$|따라간다$|나선다$/],
  contest: [/겨룬다$|응한다$|받아 준다$|받아들인다$|상대해 준다$|상대한다$|맞선다$/],
};
const KILLISH = /벤다|베어|죽인|죽여|숨통|기습|습격|사생결단|생사결|칼을 뽑/;
const labOf = o => plain(Array.isArray(o) ? o[0] : (o && (o.t || o.label)) || o);
function baseIdx(q, kind, cls) {
  const ls = q.options.map(labOf);
  if (kind === 'exit') { for (let i = ls.length - 1; i >= 0; i--) if (EXIT.test(ls[i]) && !KILLISH.test(ls[i])) return i; return -1; }
  for (const re of ACCEPT[cls] || []) for (let i = 0; i < ls.length; i++) if (re.test(ls[i]) && !KILLISH.test(ls[i]) && !EXIT.test(ls[i])) return i;
  return -1;
}
// 판마다 나다운 길이 어디로 이어지는가: 시비·부탁·털어놓기는 바탕 사건을 조용히 닫고(내 장면이 결과), 제안·윗사람의 일은 받아들이는 길로 잇는다(속내가 이용이면 물러선다)
// 부탁은 돕는 길로 잇되, 미루거나 따져 물리는 길은 물러서는 길로 닫는다
const ROUTE = { hostile: 'exit', plea: 'accept', confide: 'accept', offer: 'accept', order: 'accept', contest: 'accept' };

// ---------- 5. 열기 ----------
MV.open = function (P, q) {
  if (!P || !q || q.input || q.sub || q.noVar || q.major || q.stake === '!' || !Array.isArray(q.options) || q.options.length < 2 || q.options.length > 4 || P.age < 12 || P.captivity || !P.alive) return null;
  if (SKIP.test(plain(q.ask)) || q.options.some(o => FIGHT_OPT.test(labOf(o)))) return null;
  const so = LIFE.SO ? LIFE.SO.read(P, q) : null; if (!so || !so.n || !so.n.name || so.n.alive === false || so.n.beast) return null;
  const cls = classOf(P, q, so); if (!cls) return null;
  const n = so.n, me = LIFE.ACT && LIFE.ACT.me ? LIFE.ACT.me(P) : {};
  const i = I(), f = P.member && i.facDef ? i.facDef(P.member.fid) : null;
  const upper = UPPER.test(`${n.role || ''} ${(n.rels || []).join(' ')}`) && (cls === 'order' || (n.rels || []).some(r => /스승|사부|윗사람|사문 어른/.test(r)) || (P.member && n.fid === P.member.fid && (n.age || 0) > P.age + 10));
  const c = { P, q, n, so, cls, me, upper, fac: f ? f.n : null };
  const kw = ['아버지', '어머니'].find(r => (n.rels || []).includes(r)); c.nm = kw || n.name; // 부모는 이름 대신 부르는 말로
  // 속내: 같은 사람 같은 물음이면 같은 속(한 해 안에서)
  const mem = n._mv || (n._mv = {}), mk = `${plain(q.ask).slice(0, 16)}|${P.year}`;
  const pool = MOT[cls].map(m => [m, Math.max(0, m.w(c))]).filter(x => x[1] > 0);
  if (!pool.length) return null;
  let mot = mem[mk] && MOT[cls].find(m => m.id === mem[mk]);
  if (!mot) { let r = P.R() * pool.reduce((a, x) => a + x[1], 0); for (const [m, w] of pool) if ((r -= w) <= 0) { mot = m; break; } mot = mot || pool[pool.length - 1][0]; mem[mk] = mot.id; }
  c.mot = mot;
  const eye = c.eye = eyeOf(P, me, so);
  const absent = /남에게 들었다|아무 말도 하지 않았다|기별이 왔다|서신|밀서/.test(so.txt); // 그 사람이 눈앞에 없으면 몸짓도 없다
  // 단서: 눈이 밝으면 속내의 몸짓, 아니면 겉모습(가끔). 같은 줄은 다섯 해 안에 다시 쓰지 않는다
  const seen = P.flags.mvClue || (P.flags.mvClue = {});
  const pickLine = l => { const ok = (l || []).filter(x => !(seen[x] > P.year - 5)); if (!ok.length) return null; const x = ok[hash(n.id + mk) % ok.length]; seen[x] = P.year; return x; };
  let clue = null;
  if (absent) clue = null;
  else if (eye && mot.clue && P.R() < 0.8) clue = pickLine(mot.clue);
  else if (!eye && P.R() < 0.3) clue = pickLine(DULL[cls]);
  c.clue = clue ? fill(clue, c) : null; c.clueSeen = !!(eye && clue);
  // 나다운 길
  c.opt = optOf(c);
  return c;
};
function optOf(c) {
  const { P, q, cls, mot } = c;
  const routeOf = r => r || (cls === 'offer' && mot.go === 'exit' ? 'exit' : ROUTE[cls]);
  // 같은 물음이 이미 같은 말을 갖고 있으면 붙이지 않는다
  const have = new Set(q.options.map(labOf));
  // 속을 읽었으면 그 속을 겨냥한 길
  if (c.clueSeen && mot.eye) {
    const [t, line, fx, r0] = mot.eye, label = fill(t, c), route = routeOf(r0), bi = baseIdx(q, route, cls);
    if (!have.has(label) && bi >= 0) return mk(c, { id: 'mv_' + mot.id, label, hint: '속을 읽었다', line, fx, cls: 'ok', route, bi });
  }
  const tab = ACT[cls]; if (!tab) return null;
  const keys = keysOf(P, c.me).filter(k => tab[k] && (!tab[k][2] || tab[k][2](c)));
  if (!keys.length) return null;
  const k = keys.length > 1 && hash(`${q.ask}|${P.year}`) % 3 === 0 ? keys[1] : keys[0];
  const row = tab[k], label = fill(row[0], c);
  if (have.has(label)) return null;
  const tone = row[3] || TONE[k] || 'read', route = routeOf(row[5]), bi = baseIdx(q, route, cls); if (bi < 0) return null;
  const r = mot.re && (mot.re[tone] || mot.re.read);
  return mk(c, { id: 'mv_' + k, key: k, label, hint: HINT[tone], line: row[1], react: r, extra: route === 'exit' ? row[4] : null, cls: r ? r[2] || 'ok' : 'ok', route, bi });
}
const HINT = { push: '내 성미대로 밀어붙인다', read: '먼저 속을 본다', soft: '내 성미대로 누그러뜨린다' };
const yr = (P, n) => P.year + n;
function mk(c, o) {
  const { P, n } = c;
  return {
    id: o.id, label: o.label, hint: o.hint, base: o.bi, s: { n, quiet: o.route === 'exit' }, mv: true,
    go: function* (P0) {
      const i = I();
      const line = typeof o.line === 'function' ? o.line(c) : o.line;
      let txt = fill(line, c), fx = o.fx || {};
      if (o.react) { txt += ' ' + fill(o.react[0], c); fx = Object.assign({}, o.react[1] || {}); }
      if (o.extra && o.extra.money) fx.money = (fx.money || 0) + o.extra.money;
      // 돈을 쥐여 주는 길: 살림의 한 줌(스무 냥까지)
      if (fx.money) { const cost = Math.max(0.5, Math.min(20, Math.round((P.wealth || 0) * 0.04 * 10) / 10)); if ((P.wealth || 0) >= cost) { P.wealth -= cost; txt += ` ${i.money(cost)}이 나갔다.`; } }
      // 묵은 원한을 새기는 성정: 그 사람을 원수로 적어 둔다(engine/choice.js ledgerAfter와 같은 길)
      if (o.key === 'grudge' && !(n.rels || []).includes('원수') && c.cls === 'hostile') { (n.rels || (n.rels = [])).push('원수'); n.myGrudge = P.year; n.bond = Math.min(n.bond || 0, -30); }
      say1(P, txt, o.cls);
      apply(c, fx);
      c.done = true;
    },
  };
}
function apply(c, fx) {
  const { P, n, q } = c, i = I();
  if (fx.bond) n.bond = (n.bond || 0) + fx.bond;
  if (fx.fame) P.fame = Math.max(0, (P.fame || 0) + fx.fame * (1 + i.stageOf(P.fame || 0)));
  if (fx.know) n.know = Math.max(n.know || 0, 2);
  if (fx.hook && P.R() < (fx.p || 0) && !n.family && (P.hooks || []).filter(h => h.k === '앙금' || h.k === '연').length < 3 && i.addHook) {
    i.addHook(P, { k: fx.hook, n, due: yr(P, 2 + Math.floor(P.R() * 5)), why: `「${plain(q.ask)}」 때 ${fx.hook === '연' ? '내가 보인 모습' : '맞선 일'}` });
  }
}
// ---------- 6. 바탕 길을 골랐을 때: 눈치채지 못한 속내가 며칠 뒤 드러난다 ----------
MV.after = function (P, c, picked) {
  if (!c || c.done || c.clueSeen || !c.mot || !c.mot.late || !P.alive) return;
  const n = c.n; if (!n || n.alive === false) return;
  if ((P.flags.mvLateY || -9) >= P.year || P.R() >= 0.3) return;
  P.flags.mvLateY = P.year;
  const l = c.mot.late, t = fill(l[hash(n.id + picked) % l.length], c);
  I().say(P, t, 'muted', P.month);
};
MV.MOT = MOT; MV.ACT = ACT; MV.classOf = classOf; // 측정·점검용(tools)
})(typeof window !== 'undefined' ? window : globalThis);
