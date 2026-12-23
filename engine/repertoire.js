// 대응 층(2026-12-21 사용자: 「이벤트 당 평균 열다섯 개의 선택지. 자가복제 금지, 같은 전개 금지, 같은 뉘앙스는 셋까지(직책·경지로 갈리는 것만)」
//  「적은 것 여섯, 많은 것 서른」「막장·재미 선택지, 단서·키워드, 가진 물건을 넘기기, 특별한 무공·무공의 성질 같은 특수 조건은 special로 따로, 평균에서 뺀다」
//  「이벤트 넷 중 하나 이상은 특수 선택지를 하나 이상」「적합한 선택지 위주로 어떻게 띄울지」).
//
// 하는 일: 모든 갈림길이 지나는 engine/choice.js 바깥 고리에서 물음 하나를 받아
//  1. 장면 갈래(kind)를 정한다: 시비·부탁·제안·윗사람의 일·털어놓기·겨루기·연정·피붙이·사문·관아·거래·구휼·탐색·소문·전장·가르침·상(喪)·잔치·유혹·길·범죄·아이 시절·그 밖
//  2. 그 갈래의 수(data/rp_*.js, G.RP_DATA[kind])와 어느 갈래에나 맞는 수(G.RP_DATA.any) 가운데 지금 처지에 맞는 것만 고른다(when)
//  3. 뉘앙스(fam)마다 셋까지. 바탕 선택지도 손(engine/choice.js handOf)으로 뉘앙스를 매겨 함께 센다
//  4. 적합도(fit) 순으로 줄 세운 후보에서 화면에는 넷만 세운다(아래 5, RP.four). 더 보기는 없다
//  5. 고르면 그 수의 장면(내 한마디, 판정, 결과 글, 값)을 치르고 바탕 사건의 맞는 길(route)로 잇는다. 장면이 결말이면(route 'own') 바탕 길이 찍는 줄은 걷는다
// 수 하나의 꼴(data 파일 작성 규칙):
//  { id, fam, label, hint?, when?(c), fit?(c)|숫자, say?{pl,hao,pol}|fn, check?[능력치, 난이도|fn], ok, no?, fx?, nofx?, route, special? }
//  label·hint·ok·no는 글 또는 fn(c). 글 안의 {n} {n|이가} {n|을를} {n|은는} {n|과와} {n|으로}(받침 따라) {n|의} {n|도} {n|에게}(그대로) {fac} 는 채워진다. 숫자 글자 금지
//  route: 'own'(이 장면이 결말, 바탕은 가장 덜 엮이는 길로 닫고 그 줄은 걷는다) · 'accept'(받아들이는 길로 잇는다) · 'fight'(싸우는 길로) · 'exit'(물러서는 길로, 바탕 줄 걷음) · 'talk'(말로 푸는 바탕 길로)
//  fx: { bond, fame, infamy, money(+받음/-냄, 살림 비례), rep(상대 소속 평판), hurt(1~2), foe(원수로), friend(벗으로), hook:'연'|'앙금', p(뒷일 확률), qi, enl(깨달음 조각), give:'pill'|'book'|'treasure'|'weapon'(가진 것 첫째를 넘김) }
//  next(c, ok): 장면 뒤에 더 할 일(함수 또는 제너레이터). 값으로 안 되는 것만
(function (G) {
const LIFE = G.LIFE; if (!LIFE || LIFE.RPT) return;
const RP = LIFE.RPT = {};
const I = () => LIFE._in;
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
const labOf = o => plain(Array.isArray(o) ? o[0] : o && (o.t || o.label || ''));
const hash = s => { let x = 7; for (const ch of String(s || '')) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };

// ---------- 1. 장면 갈래 ----------
// 메뉴·싸움 방식·가게·이름 짓기 같은 물음은 건드리지 않는다
const SKIP = /이름을 짓|태어|유언|임종|이번 달 할 일|앞으로 몇 해|올해 찾아갈|세력의 체제|상점|장터$|경매|^싸움$|쓰러진 상대|대치|추격|난전|결전|방어전|약방|대장간|헌책방|^가게|가게$|흑점|맡은 일을 바꾼다|무공을 다시 세운다|입문할 곳|어디로|무엇을 배울|어느 무공|고른다$|^무공$|^수련$|성인식/;
const FIGHT_OPT = /^(단기결전으로|힘을 아끼며 장기전|수하를 불러 함께 친다|먼저 친다$|먼저 피하며 수를 읽는다|정면으로 맞선다$|단숨에 파고든다)|펼친다$|내력으로 맞선다|흘려 비낀다|숨을 고른다$/;
const KINDS = [
  ['war', /전쟁|전장|진 앞|야습|소탕|토벌|공세|정찰|척후|보급|논공|소강|출진|진영|군막|포위|성벽/],
  ['contest', /비무|겨루|겨뤄|대련|한 수 (가르침|청|부탁)|도전장|도전해|승부를|대회|무림대회|시험 삼아 손/],
  ['mourning', /장례|부고|문상|상여|빈소|무덤(?!까지)|제사|기일|죽었다는 기별|돌아오지 않/],
  ['romance', /연정|정인|혼담|혼례|청혼|연서|마음에 둔|얼굴이 붉|눈이 마주|사모|짝사랑|데릴사위|정혼/],
  ['official', /관아|포청|포쾌|포두|현령|지현|관원|어사|금의위|동창|세금|부역|관병|순검|공당/],
  ['teach', /제자를|제자가|가르치|첫 초식|하산|입문을 청|문하에 들/],
  ['festival', /잔치|연회|축하|생일|수연|명절|등불|단오|추석|정월|축제|술자리|경사/],
  ['crime', /도둑|훔치|소매치기|강도|납치|인신매매|살인|시체|밀수|노름판|도박|사기|위조|청부|암살/],
  ['temptation', /비급|보물|금괴|은자 상자|주인 없는|떨어진|숨겨 둔|유혹|기녀|기루|미녀|홀리|뇌물/],
  ['search', /영초|영약|기연|동굴|폐허|탐문|현상금|찾아 나|뒤진다|흔적|단서|행방|지도/],
  ['rumor', /(?<!수)소문(?!주)|풍문|들리는 말|떠도는 말|뒷말이 돈|말이 돈다/],
  ['care', /고아|다친|쓰러진|앓|병든|굶|피난|유민|역병|버려진|떠돌이 아이|구해 달/],
  ['travel', /길을 가|산길|나루|객잔|노숙|여정|길목|비가 쏟|길을 잃|배를 타|관도|고갯길/],
  ['trade', /거래|흥정|값을|사겠|팔겠|빚|외상|장부|이문|품삯|은자를 빌|돈을 꾸|상단|표국/],
  ['kin', /아버지|어머니|형님|누님|동생|아우|자식|아들|딸|손주|처가|시댁|집안|가문|문중|족보|가주/],
  ['sect', /사문|사형|사제|사저|사매|장로|장문인|사부|스승|동문|산문|배분|항렬|문규|당주|교주|방주|채주/],
  ['hostile', /시비|모욕|비웃|코웃음|이죽거|깔보|협박|윽박|행패|트집|덤비|대들|희롱|건방|무례|겁박|헐뜯|이간|손가락질|침을 뱉|밀쳤|길을 막|원수|앙갚음|복수/],
  ['plea', /부탁|도와 ?달|도와주|빌려 ?달|사정했|매달|애원|살려 ?달|돌봐 ?달|맡아 주/],
  ['offer', /제안|함께 (하자|가자|일하)|같이 (하자|가자)|초빙|자리를 (내|권)|들어오(라|지)|손을 잡자|보수|삯을/],
  ['order', /심부름|다녀오너라|맡아라|명했|명을 내|분부|지령|시켰|일렀다|불러 세웠/],
  ['confide', /털어놓|고백|속내|속마음|밤늦게|술 한|찾아왔다|한참 머뭇|보고 싶었|이야기를 나누|담소|마주 앉/],
];
function kindOf(P, q, n) {
  const ask = plain(q.ask), t = `${ask} ${plain(typeof q.text === 'string' ? q.text : '')}`;
  if (P.age < 15) return 'kid';
  // 상대가 있으면 속내 층(engine/motive.js)의 판 가르기를 먼저 믿는다: 시비·부탁·제안·윗사람의 일·털어놓기·겨루기
  if (n && LIFE.MV && LIFE.MV.classOf && LIFE.SO) { try { const so = LIFE.SO.read(P, q); const k = so && so.n ? LIFE.MV.classOf(P, q, so) : null; if (k) return k; } catch (e) { /* 판을 못 가르면 아래 낱말로 */ } }
  // 제목이 먼저, 그다음 글
  for (const [k, re] of KINDS) if (re.test(ask)) return k;
  for (const [k, re] of KINDS) if (re.test(t)) return k;
  return n ? 'meet' : 'solo';
}

// ---------- 2. 뉘앙스 ----------
// 바탕 선택지의 손(engine/choice.js handOf) → 뉘앙스
const HAND_FAM = { 칼: '맞섬', 죽임: '죽임', 모질게: '위압', 챙김: '이익', 베풂: '베풂', 말: '설득', 꾀: '꾀', 살핌: '캐묻기', 윗선: '윗선', 물러남: '물러섬', 받아들임: '수락', 참음: '물러섬', 수련: '수련' };
// 뉘앙스 → 화면 묶음
const FAM_GRP = {
  맞섬: '힘으로', 죽임: '힘으로', 위압: '힘으로', 겨룸: '힘으로', 몸: '힘으로',
  설득: '말로', 농: '말로', 따짐: '말로', 진심: '말로', 회상: '말로', 묻기: '말로', 캐묻기: '말로', 가르침: '말로',
  꾀: '꾀를 써서', 속임: '꾀를 써서', 뒷조사: '꾀를 써서', 함정: '꾀를 써서', 관망: '꾀를 써서',
  윗선: '사람을 움직여', 동료: '사람을 움직여', 소문: '사람을 움직여', 관: '사람을 움직여',
  이익: '값을 치르거나 받고', 거래: '값을 치르거나 받고', 베풂: '값을 치르거나 받고', 선물: '값을 치르거나 받고',
  위로: '마음을 써서', 곁: '마음을 써서', 정: '마음을 써서', 공경: '마음을 써서',
  수락: '받아들이거나 물러서서', 조건: '받아들이거나 물러서서', 미룸: '받아들이거나 물러서서', 물러섬: '받아들이거나 물러서서', 거절: '받아들이거나 물러서서', 몸낮춤: '받아들이거나 물러서서',
  수련: '무공으로', 깨달음: '무공으로', 시범: '무공으로',
};
const GRP_ORDER = ['말로', '힘으로', '꾀를 써서', '사람을 움직여', '값을 치르거나 받고', '마음을 써서', '무공으로', '받아들이거나 물러서서'];
const GRP_LABEL = { 말로: '말로 푼다', 힘으로: '힘을 쓴다', '꾀를 써서': '꾀를 쓴다', '사람을 움직여': '사람을 움직인다', '값을 치르거나 받고': '값을 주고받는다', '마음을 써서': '마음을 쓴다', 무공으로: '무공으로 답한다', '받아들이거나 물러서서': '받아들이거나 물러선다' };
RP.FAM_GRP = FAM_GRP; RP.GRP_LABEL = GRP_LABEL; RP.HAND_FAM = HAND_FAM;

// ---------- 3. 처지 ----------
const JP = { 이가: '이가', 을를: '을를', 은는: '은는', 과와: '과와', 으로: '으로' };
function ctxOf(P, q) {
  const i = I(), so = LIFE.SO ? LIFE.SO.read(P, q) : null;
  const n0 = so && so.n ? so.n : q.who && q.who.name ? q.who : null;
  const n = n0 && n0.name && n0.alive !== false && !n0.beast ? n0 : null;
  const me = LIFE.ACT && LIFE.ACT.me ? LIFE.ACT.me(P) : { tr: new Set((P.traits || []).map(t => t.n)) };
  const SP = LIFE.SP, rel = n && SP ? (() => { try { return SP.rel(P, n); } catch (e) { return null; } })() : null;
  const regMe = n && SP && SP.relMe ? (() => { try { return SP.relMe(P, n).reg; } catch (e) { return 'hao'; } })() : P.age < 20 ? 'hae' : 'hao';
  const reg = /^(hae|haera)$/.test(regMe) ? 'pl' : /^(haeyo|hapsyo)$/.test(regMe) ? 'pol' : 'hao';
  const f = P.member && i.facDef ? i.facDef(P.member.fid) : null;
  const txt = `${plain(q.ask)} ${plain(typeof q.text === 'string' ? q.text : '')}`;
  const stage = x => i.stageOf ? i.stageOf(x || 0) : 0;
  const lead = n && G.V2_LEADS ? (G.V2_LEADS[n.v2id] || G.V2_LEADS[n.name] || null) : null;
  const rels = n ? (n.rels || []) : [];
  const c = {
    P, q, n, so, me, rel: rel ? rel.kind : '', reg, lead, rels, txt, ask: plain(q.ask),
    nm: n ? (['아버지', '어머니'].find(r => rels.includes(r)) || n.name) : '', fac: f ? f.n : null, f,
    gap: so && so.gap != null ? so.gap : n && typeof n.realm === 'number' ? Math.max(-2, Math.min(2, P.realm - n.realm)) : null,
    eyes: so ? so.eyes : 1, stake: so ? so.stake : 0, tie: so ? so.tie : 0,
    bond: n ? n.bond || 0 : 0, nRealm: n ? n.realm || 0 : 0, nAge: n ? n.age || 30 : 0, nfem: n ? n.sex === 'f' : false,
    age: P.age, realm: P.realm || 0, fem: P.sex === 'f', fame: stage(P.fame), infamy: stage(P.infamy), wealth: P.wealth || 0,
    head: !!(i.isHead && i.isHead(P)), member: !!P.member, rank: P.member ? P.member.rank || 0 : 0,
    kid: P.age < 15, old: P.age >= 55, hurt: P.hurt || 0, married: (P.bonds || []).some(b => b.alive && (b.rels || []).includes('배우자')),
    kw: re => re.test(txt), has: (...l) => l.some(x => me.tr && me.tr.has(x)), rel1: (...l) => l.some(x => rels.includes(x)),
    J: (w, p) => i.J(w, p), pk: l => l[hash(`${txt}|${P.year}`) % l.length],
  };
  c.side = c.me.ma ? '마' : c.me.sapa ? '사' : c.me.jeong ? '정' : '중';
  c.master = !!n && (c.rel === 'master' || c.rel1('스승', '사부'));
  c.surpassed = c.master && P.realm > c.nRealm; // 스승보다 높아졌다
  c.peerTop = P.realm >= 7 || (P.realm >= 6 && c.fame >= 3); // 천하에 이름난 고수(현경, 또는 이름 높은 화경)
  c.diff = n && typeof n.realm === 'number' ? (P.realm || 0) - n.realm : null; // 경지 차(날것)
  c.weaker = c.gap != null && c.gap >= 1; c.stronger = c.gap != null && c.gap <= -1;
  c.lover = c.rel1('정인', '배우자', '혼약', '마음에 둔 사람'); c.foe = c.rel1('원수', '원한', '맞수', '추격자'); c.kin = c.rel1('아버지', '어머니', '자식', '형제자매', '손주', '배우자');
  // 아는 사이(스승·식구·연인·원수, 관계 이름이 붙었거나 정이 쌓임)와 쓰러진 상대: 낯선 무인 대하는 수·앉아 나누는 수를 막는 데 쓴다(4차 검수 p01 보고)
  c.known = !!n && (c.master || c.lover || c.foe || c.kin || rels.length > 0 || Math.abs(c.bond) >= 15 || !!(P.member && n.fid != null && n.fid === P.member.fid)); // 같은 사문 사람에게 이름·출신을 묻지 않는다(4차 검수 p13·p15)
  c.down = !!n && /쓰러[진져졌]|정신을 잃|혼절|의식이 없|숨이 가늘|앓아누|누워 있|사경을|피를 토하고 쓰러|기운이 다 빠져/.test(txt);
  c.W = (pl, hao, pol) => c.reg === 'pl' ? pl : c.reg === 'pol' ? (pol || hao) : (hao || pl);
  c.arts = P.arts || []; c.artHas = re => c.arts.some(a => re.test(`${a.def.n} ${a.def.k || ''} ${a.def.role || ''} ${(a.def.roles || []).join(' ')} ${a.def.el || ''} ${a.def.tag || ''}`));
  // 가진 물건: 이름 목록. pills[{g 등급, n 이름}] · books[{def}] 비급 · treasures[이름] · weapon 병기 등급(0 보통, 1 명병, 2 보검, 3 신병이기) · forged 내가 벼린 병기
  c.pills = P.pills || []; c.books = (P.books || []).map(b => b.def && b.def.n).filter(Boolean); c.treasures = (P.treasures || []).map(x => typeof x === 'string' ? x : x && x.n).filter(Boolean);
  c.weapon = P.weapon || 0; c.items = c.pills.map(x => x.n).concat(c.books, c.treasures, P.forged || []);
  return c;
}
RP.ctxOf = ctxOf; RP.fill = (s, c) => fill(s, c); RP.kindOf = kindOf; RP.KINDS = KINDS;
// 이름 뒤에 굳혀 쓴 조사({n}을, {n}과는, {n}이라)도 받침에 맞춘다
const JOSA = [['은', '는'], ['이', '가'], ['을', '를'], ['과', '와']];
function josa(nm, j) {
  const k = nm.charCodeAt(nm.length - 1), jong = k >= 0xAC00 && k <= 0xD7A3 ? (k - 0xAC00) % 28 : 0;
  if (j === '으로' || j === '로') return nm + (jong && jong !== 8 ? '으로' : '로');
  if (j === '이라' || j === '라') return nm + (jong ? '이라' : '라');
  if (j === '이나' || j === '나') return nm + (jong ? '이나' : '나');
  const p = JOSA.find(x => x.includes(j)); return p ? nm + (jong ? p[0] : p[1]) : nm + j;
}
const JX = '(으로|로|이라|이나|은|는|을|를|과|와|이|가)(?=[\\s,.!?"\'”’」』)…·]|$|는[\\s,]|의 |도 |만 |서 |써 |고 )';
const JN = new RegExp('\\{n\\}' + JX, 'g'), JF = new RegExp('\\{fac\\}' + JX, 'g');
function fill(s, c) {
  const nm = c.nm || (c.n && c.n.name) || '그 사람', fc = c.fac || '사문';
  return String(s == null ? '' : s).replace(JN, (_, j) => josa(nm, j)).replace(JF, (_, j) => josa(fc, j))
    .replace(/\{n(?:\|([^}]+))?\}/g, (_, j) => !j ? nm : JP[j] ? I().J(nm, JP[j]) : nm + j).replace(/\{fac\}/g, fc); // {n|의} {n|도} {n|에게}는 그대로 붙인다
}
RP.josa = josa; RP.fill = fill;
const val = (x, c) => typeof x === 'function' ? x(c) : x;

// ---------- 4. 고르기 ----------
const REG_CAP = 30, FAM_CAP = 3;
// 사건마다 일반 선택지의 목표 수(2026-12-21 사용자: 평균 열다섯, 적으면 여섯, 많으면 서른). 갈래의 무게 + 걸린 것 + 사람(주연·원수·정인) + 해마다 흔들림
const KIND_T = { kid: 12, solo: 12, meet: 14, travel: 14, rumor: 13, search: 14, care: 14, trade: 13, festival: 13, mourning: 15, official: 15, temptation: 14, crime: 15, kin: 15, sect: 15, teach: 15, war: 16, plea: 16, offer: 16, order: 15, hostile: 17, confide: 18, romance: 18, contest: 18 };
function targetOf(c, q) {
  let t = (KIND_T[c.kind] || 13) + 0.6;
  t += Math.min(4, (c.stake || 0)) * 1.2;
  if (c.lead) t += 3;
  if (c.foe || c.lover || c.master) t += 2;
  if (q.major || q.stake === '!') t += 4;
  t += (hash(`${plain(q.ask)}|${c.P.year}`) % 7) - 3;
  return Math.max(6, Math.min(REG_CAP, Math.round(t)));
}
function routeIdx(q, route, sExit) {
  const ls = q.options.map(labOf), H = LIFE.CHX && LIFE.CHX.handOf ? l => LIFE.CHX.handOf({ t: l }) : () => null;
  const byHand = hs => { for (let k = 0; k < ls.length; k++) if (hs.includes(H(ls[k]))) return k; return -1; };
  const FIGHTL = /맞선다|맞서 싸운다|싸운다|겨룬다|덤빈다|칼을 뽑는다|막아선다|(?<!숨을 )죽인다|벤다$/; // 손 이름이 안 잡히는 싸움 선택지(싸움 문턱 「맞선다 / 틈을 봐 달아난다」, 4차 검수 p06)
  if (route instanceof RegExp) return ls.findIndex(l => route.test(l)); // 사건 전용 수가 바탕 선택지를 글로 직접 가리킨다(4차 검수 p09)
  if (route === 'fight') { let k = byHand(['칼', '죽임', '모질게']); if (k < 0) k = ls.findIndex(l => FIGHTL.test(l)); return k; }
  if (route === 'accept') { const k = byHand(['받아들임', '베풂', '챙김']); if (k >= 0) return k; return ls.findIndex(l => !FIGHTL.test(l) && !/달아난다|도망|빠져나간다|떠난다/.test(l)); } // 받아들이는 길: 싸움·도망이 아닌 첫 선택지(4차 검수 p04)
  if (route === 'talk') { const k = byHand(['말', '살핌', '꾀']); return k >= 0 ? k : sExit; }
  return sExit;
}
const acceptIdx = q => { const H = LIFE.CHX && LIFE.CHX.handOf; return !!H && q.options.map(labOf).some(l => ['받아들임', '베풂', '챙김'].includes(H({ t: l }))); };
function exitOf(q) {
  // 공통 수(route 'own')가 이어질 바탕 길: 조용히 물러서는 선택지. 없으면 해가 없는 마지막 선택지. 그것도 없으면 -1(공통 수를 내지 않는다)
  // 4차 검수 p07: 물러설 길이 없는 사건에서 맨 끝 선택지(약점으로 쥔다·털어놓는다·못 들은 척·벗을 넘긴다)로 이어져 차 한 잔 권한 것이 갈취·자백·배신이 되던 것
  const ls = q.options.map(labOf), EXIT = /지나친다|물러|나간다|그대로|응하지 않|사양|거절|피한|남의 일|그만둔|손을 떼|돌아선|모른 척|내버려|흘려|웃어넘긴|웃어 넘긴|두고 본다|지켜본다|미룬/;
  const HARM = /칼을 뽑|탈영|진을 빠져|진영을 빠져|군영을 빠져|달아난다|도망친다|도망간다|쥔다|약점|갈취|털어놓|(?<!웃어 ?)넘긴다|넘겨|뺏|빼앗|훔친|팔아|판다$|고발|밀고|고한다|일러바|버린다|떠난다|못 들은 척|배신|협박|(?<!숨을 )죽(?!을? )|벤다|숨통|끝을 본다|싸운다|맞선다|덤빈다|(?<![바내나르])친다$|불태|부순|끊는다|파문|내쫓/;
  for (let k = ls.length - 1; k >= 0; k--) if (EXIT.test(ls[k]) && !HARM.test(ls[k])) return { i: k, quiet: false };
  // 물러설 길이 없으면 해가 없는 마지막 선택지. 다만 공통 수는 그것이 가벼운 일(살핀다·기다린다·듣는다 …)일 때만 그리로 잇는다:
  // 공통 수를 고르면 그 바탕 길이 몰래 치러지는데, 「스승께 한 수 청한다」 「몰래 베낀다」 같은 일이 숨어서 벌어지던 것(4차 검수 p10)
  const SOFT = /살핀다|기다린다|두고 본다|듣는다|들어 준다|묻는다|여쭌다|생각한다|돌아본다|지켜본다|쉰다|넘어간다|웃는다|달랜다|말을 건넨다|인사한다|고개를 끄덕|그대로 둔다|따른다|받아들인다|남는다|버틴다|미룬다/;
  for (let k = ls.length - 1; k >= 0; k--) if (!HARM.test(ls[k])) return { i: k, quiet: true, soft: SOFT.test(ls[k]) };
  return { i: -1, quiet: true };
}
RP.exitOf = labs => exitOf({ options: labs.map(l => [l, '']) }); RP.exitIdx = labs => RP.exitOf(labs).i; /* 글자 그대로 넘기면 labOf가 빈 글로 읽어 늘 맨 끝 선택지를 답했다(2026-12-24) */ // engine/bondev.js rpOwn 등이 같은 기준을 쓰도록
// 제목이 같은 다른 사건(연계의 「결승」과 대회의 「결승」, 문파 주인의 「두 제자」와 숙명 장의 「두 제자」 …): 지금 뜬 바탕 선택지와 vary·길(정규식)이 맞는 묶음의 항목만 쓴다.
// 예전엔 모두 합쳐서 한쪽의 only·deny가 다른 쪽 사건을 비웠다(4차 검수 측정: 선택지 하나둘만 남은 사건들)
const partHit = (p, ls) => { const bare = ls.map(l => l.replace(/^\([^)]*\)\s*/, '')); if (p.fill) return bare.includes(p.fill); /* 후보를 더 얹는 묶음(data/rp_ev_f*.js): fill에 적은 바탕 선택지가 있는 사건에만 */ return Object.keys(p.vary || {}).some(k => bare.includes(k)) || (p.add || []).some(x => x.route instanceof RegExp && ls.some(l => x.route.test(l))); };
function pickEV(E, ls) {
  if (!E || !E.parts || E.parts.length < 2) return E;
  const hit = E.parts.filter(p => partHit(p, ls)); if (!hit.length || hit.length === E.parts.length) return E;
  return hit.length === 1 || !G.RP_EV_MERGE ? hit[0] : hit.reduce((a, b) => G.RP_EV_MERGE(a, b));
}
RP.open = function (P, q, taken) {
  RP.last = { q, kind: null, base: q && q.options ? q.options.length + (taken || []).length : 0, reg: 0, sp: 0, skip: true }; // 측정용(tools/rp_stat.js)
  if (!P || P.auto || !q || q.input || q.sub || q.noVar || q._menu || !Array.isArray(q.options) || !q.options.length || !P.alive || P.captivity) return [];
  // 등록된 사건(LIFE.TPL)의 물음이면 제목에 「약방」「가게」가 있어도 상점 메뉴가 아니다. 외길 사건도 수를 붙인다(수를 치른 뒤 그 길을 간다)
  const tplQ = !!(P._scene && P._tplName && plain(q.ask).replace(/^.*· /, '').split(/[:：]/)[0].trim() === P._tplName.replace(/^.*· /, ''));
  if (q.options.length < 2 && !tplQ) { const a1 = plain(q.ask), E1 = G.RP_EV || {}; if (!(E1[a1] || E1[a1.replace(/^.*· /, '').trim()])) return []; } // 선택지가 하나뿐인 사건은 그 사건 전용 항목이 있을 때만 수를 붙인다(4차 검수 p03·p08)
  if (q.options.some(o => /정면으로 맞선다$/.test(labOf(o))) && q.options.some(o => /(먼저 피하며 수를 읽는다|단기결전으로 몰아붙인다|힘을 아끼며 장기전으로 끈다|수하를 불러 함께 친다)$/.test(labOf(o)))) return []; // 이미 칼을 맞댄 자리다. 그 사건의 다른 수(흥정·짐 숨기기)는 앞 물음에서 끝났다
  const ask = plain(q.ask);
  const EVq = (G.RP_EV || {})[ask] || (G.RP_EV || {})[ask.replace(/^.*· /, '').trim()];
  if ((SKIP.test(ask) && !tplQ && !(EVq && (EVq.add || []).length)) || !(tplQ && EVq && (EVq.add || []).length) && q.options.some(o => FIGHT_OPT.test(labOf(o)))) return []; // 등록 사건의 「숨을 고른다」「먼저 친다」는 싸움 손이 아니다
  const ls = q.options.map(labOf);
  if (!(tplQ && EVq && (EVq.add || []).length) && ls.filter(l => /^["“]|다[.!]?$|다\s*\(|다 …$/.test(l)).length < Math.ceil(ls.length / 2)) return []; // 이름 고르기 같은 목록 물음
  const EVK = ask.replace(/^.*· /, '').trim(), EV = pickEV((G.RP_EV || {})[ask] || (G.RP_EV || {})[EVK] || null, ls); // 사건 하나하나에 맞춘 것(아래 pool 설명)
  const D = G.RP_DATA || {}, c = ctxOf(P, q), kind = EV && EV.kind || kindOf(P, q, c.n); c.kind = kind; c.all = `${c.txt} ${ls.join(' ')}`; // kind: 그 사건의 갈래를 바로잡음
  if (kind === 'solo' && !(EV && (EV.add || []).length) && /이치|벽|깨달|몇 해|심사|한 줄|바탕|주석|공부|길을 정|갈래/.test(ask + ' ' + ls.join(' '))) return []; // 내 안의 길 고르기: 장면이 아니다
  RP.last = { q, kind, base: ls.length + (taken || []).length, reg: 0, sp: 0, skip: false };
  const SOLO = new Set(!c.n && !c.kid ? D.anySolo || [] : []); // 홀로 공통 수는 사건마다 둘까지(장면과 상관없는 딴짓이 메우지 않게)
  // 사건 하나하나에 맞춘 것(data/rp_ev_*.js, G.RP_EV['사건 제목'] = { kind, add: [수], deny: ['id', /정규식/], only: true }): kind는 갈래를 바로잡고, add는 그 사건 전용 수, deny는 그 사건에서 빼는 수, only면 갈래 공통 수를 쓰지 않는다
  const mineX = new Set(EV && EV.add || []); // deny는 공통 수를 빼는 것이다. /./로 다 막은 사건에서 그 사건을 보고 쓴 수까지 사라지던 것(2026-12-23)
  const denied = x => EV && EV.deny && !mineX.has(x) && EV.deny.some(d => d instanceof RegExp ? d.test(x.id) : d === x.id);
  const pool = [].concat(EV && EV.add ? EV.add : [], EV && EV.only ? [] : D[kind] || [], c.n && !c.kid ? D.any || [] : [], [...SOLO], c.lead ? D.leads || [] : [], D.special || []); // leads: 주연마다의 수(data/rp_leads.js), 상대가 그 주연일 때만
  if (!pool.length) return [];
  const H = LIFE.CHX && LIFE.CHX.handOf ? l => LIFE.CHX.handOf({ t: l }) : () => null;
  const famN = {}, have = new Set(ls.concat((taken || []).map(x => x.label)));
  for (const l of ls) { const f = HAND_FAM[H(l)]; if (f) famN[f] = (famN[f] || 0) + 1; }
  for (const x of taken || []) { const f = HAND_FAM[x.hand] || x.fam; if (f) famN[f] = (famN[f] || 0) + 1; }
  const ex = exitOf(q), seen = P.flags.rpSeen || (P.flags.rpSeen = {});
  const cand = [];
  const scan = list => { for (let x of list) {
    if (x.kinds && !x.kinds.includes(kind)) continue;
    if (denied(x)) continue;
    if (x.needN && !c.n) continue;
    if (x.stranger && c.known) continue; // 낯선 사람에게만(이름·출신 묻기, 스승 안부, 굳은살 살피기 …)
    if (c.down && !x.downOk && !/^(ca_|k_bind|ev_)/.test(x.id) && /^(묻기|소문|설득|미룸|몸낮춤|공경|윗선|베풂|정|진심|관망|뒷조사|농|흥정|떠보기)$/.test(x.fam || '')) continue; // 쓰러진 상대와 차 마시고 소문 나누는 수는 열지 않는다
    if (x.scene && !x.scene.test(c.all)) continue; // 그 장면일 때만 말이 되는 수: 사건 글·선택지에 그 낱말이 있어야
    if (x.notScene && x.notScene.test(c.all)) continue;
    let ok = false; try { ok = !x.when || !!x.when(c); } catch (e) { ok = false; }
    if (!ok) continue;
    let label; try { label = fill(val(x.label, c), c); } catch (e) { continue; }
    if (!label || have.has(label)) continue;
    if (c.known && /^(mt|mtx|mk|mf|md|mo|mg|ms)_/.test(x.id) && !x.knownOk) continue; // 처음 만난 사람에게 하는 수(4차 검수 p10)
    if (c.lover && /^ro_(askheart|later|rival|rumor|u_)/.test(x.id)) continue; // 이미 맺은 사이에 고백 전 수
    // 공통 수의 「받아들이는 길」은 바탕에 정말 받아들이는 선택지가 있을 때만 그리로 잇는다. 예전엔 싸움이 아닌 첫 길로 이어져, 묻기만 했는데 혼례가 치러졌다(2026-12-24)
    let x1 = x; if (x.route === 'accept' && !/^ev_/.test(x.id) && !acceptIdx(q)) x1 = Object.assign({}, x, { route: 'own' });
    let base = x1.route === 'own' || x1.route === 'exit' ? ex.i : routeIdx(q, x1.route || 'own', ex.i);
    if (base < 0 && tplQ && /^ev_/.test(x.id) && (x.route || 'own') === 'own') base = ls.length - 1; // 바탕 길이 다 거칠어도 그 사건을 보고 쓴 수는 선다. 바탕 값은 치르지 않는다(_dpOwn)
    if (base < 0) continue; if (x1 !== x) { if (SOLO.has(x)) SOLO.add(x1); x = x1; }
    let fit = 1; try { fit = Number(val(x.fit, c)) || 1; } catch (e) { fit = 1; } if (/^ev_/.test(x.id)) fit += 0.6; // 그 사건을 보고 쓴 수가 갈래 공통 수(scene 가점)에 밀리지 않게(4차 검수 p20)
    // 최근에 본 수는 조금 뒤로(같은 수가 해마다 같은 자리에 서지 않게)
    const age = P.year - (seen[x.id] || -99); if (age < 3) fit -= 0.6;
    fit += (hash(`${x.id}|${P.year}|${P.month || 0}`) % 100) / 400; // 같은 적합도끼리는 해마다 다르게
    cand.push({ x, label, base, fit });
  } };
  scan(pool);
  // 전용 수만(only)이라 했는데 이 처지에서 거의 열리지 않으면 갈래 공통 수로 메운다(deny는 그대로). 제목만 같은 사건이거나 조건이 좁은 때다
  if (EV && EV.only && ls.length + cand.filter(k => !k.x.special).length < 8) { const got = new Set(pool); scan((D[kind] || []).filter(x => !got.has(x))); }
  cand.sort((a, b) => b.fit - a.fit);
  const T = targetOf(c, q);
  // 특수 수는 드물어야 특별하다: 사건 절반 남짓에만, 많아야 둘(사용자 하한: 넷 중 하나)
  const spRoll = hash(`${ask}|${P.year}|${P.month || 0}|sp`) % 100, spCap = spRoll < 50 ? 2 : spRoll < 58 ? 1 : 0;
  const out = [], spOut = []; let soloN = 0;
  for (const k of cand) {
    if (SOLO.has(k.x)) { if (soloN >= 2) continue; }
    if (k.x.special) { if (spOut.length < spCap) spOut.push(k); continue; }
    const f = k.x.fam || '설득'; if ((famN[f] || 0) >= FAM_CAP) continue;
    if (out.length + ls.length + (taken || []).length >= T) continue; // 일반 수는 목표에서 멈추고 특수 수는 끝까지 본다
    famN[f] = (famN[f] || 0) + 1; out.push(k); if (SOLO.has(k.x)) soloN++;
  }
  RP.last = { q, kind, base: ls.length + (taken || []).length, reg: out.length, sp: spOut.length, skip: false, fams: famN };
  // reask: 물러설 길도 가벼운 길도 없는 사건에서 공통 수(own)를 고르면, 그 장면을 치른 뒤 바탕 선택지를 다시 묻는다.
  // 예전엔 해가 없는 마지막 선택지(「스승께 한 수 청한다」 「몰래 베낀다」)가 몰래 치러졌다(4차 검수 p10). 사건 전용 수(ev_)는 그 길을 알고 썼으니 그대로
  // 숙명 장(q.story)과 외길 사건은 바탕의 결말이 곧 이야기라 걷지 않는다: 외길은 수를 치른 뒤 그 결말이 이어지고, 숙명 장은 결말을 내가 다시 고른다(4차 검수 p09)
  const keep = !!q.story || q.options.length === 1;
  // 등록 사건에서 물러설 길이 없는데 캐묻기만 했거나, 바탕 길이 다음 이야기·자리·무공을 정하는 사건이면 그 일을 치른 뒤 바탕을 다시 묻는다.
  // 나머지는 고른 수로 끝낸다. 예전엔 해가 없어 보이는 바탕 길의 판정·돈·상처·관계가 글도 없이 치러졌다(2026-12-24, engine/life.js _dpOwn)
  const TP = tplQ && P._scene ? (LIFE.TPL || []).find(t => t.id === P._scene.id) : null, hinge = !!TP && ex.quiet && hingeOf(TP), ASKF = /^(묻기|캐묻기|떠보기|뒷조사)$/;
  // 고른 수와 바탕 길은 다른 일이다(2026-12-24 사용자 기록: 살림을 따져 봤을 뿐인데 혼례를 올렸고, 책을 맡아 두었는데 도로 넣었다).
  // 바탕 길을 글로 가리킨 수(정규식·accept·talk)라도 같은 손(받아들임-받아들임, 말-말)일 때만 그 길의 결과로 잇는다.
  // 다르면: 등록 사건은 고른 수로 끝내고, 알아보기만 했거나 다음 이야기가 걸린 물음이면 바탕을 다시 묻는다. 싸움으로 잇는 길은 그대로
  const HO = LIFE.CHX && LIFE.CHX.handOf ? l => LIFE.CHX.handOf({ t: String(l).replace(/^◆\s*|^\([^)]*\)\s*/g, '') }) : () => null, INFO = /(묻는다|물어본다|캐묻는다|여쭙는다|여쭌다|알아본다|살핀다|살펴본다|엿본다|떠본다|지켜본다|들여다본다|따져 본다|뜯어본다|듣는다|들어 본다|본다|편지를 보낸다|기다린다)$/;
  const off = k => { const rt = k.x.route || 'own'; if (rt === 'own' || rt === 'exit' || rt === 'fight' || q.options.length < 2) return 0; const a = HO(k.label), b = HO(ls[k.base]), info = INFO.test(k.label); if (!info && (a ? a === b : k.label === ls[k.base])) return 0; if (/^싸움|맞선다|싸운다|겨룬다/.test(ls[k.base]) && /맞|싸|칼|검|주먹|겨루|친다|덤/.test(k.label)) return 0; return info || !TP || hingeOf(TP) || keep ? 2 : 1; };
  return out.concat(spOut).map(k => { const of = off(k); if (of) { const m = mk(c, k.x, k.label, k.base, k.fit, true); if (of === 2) m.reask = true; m.own = true; return m; } const own = (k.x.route || 'own') === 'own' || k.x.route === 'exit', m = mk(c, k.x, k.label, k.base, k.fit, keep ? false : own ? true : ex.quiet && k.base === ex.i); if (own && q.options.length > 1 && (q.story || ex.quiet && !ex.soft && !/^ev_/.test(k.x.id))) m.reask = true; if (own && q.options.length > 1 && !TP && !q._own && ex.quiet) m.reask = true; /* 물러설 길이 없는 물음에서 묻기만 했다면 아직 정한 것이 아니다: 바탕을 다시 묻는다 */ if (own && !keep) { if (TP && ex.quiet && (hinge || ASKF.test(k.x.fam || ''))) m.reask = true; m.own = true; } return m; });
};
const HINGE = /^(next|hook|rungup|rungdown|rung|rank|bg|move|art|manual|title|jail|trait|death):?/;
function hingeOf(t) { // 바탕 선택지 가운데 하나라도 다음 이야기·자리·무공을 정하는가
  if (t._hinge === undefined) t._hinge = (t.ch || []).some(c => { const all = [].concat(c.ok || [], c.crit || []); if (c.r && typeof c.r === 'object') for (const r of Object.values(c.r)) for (const x of [].concat(r || [])) if (x && typeof x === 'object') all.push(...[].concat(x.fx || [], x.plus || [])); return all.some(e => typeof e === 'string' && HINGE.test(e)); });
  return t._hinge;
}
function mk(c, x, label, base, fit, tidyAll) {
  const { P, n } = c;
  let hint = ''; try { hint = fill(val(x.hint, c) || '', c); } catch (e) { hint = ''; }
  return {
    id: 'rp_' + x.id, rp: true, _x: x, _c: c, special: !!x.special, fam: x.fam, grp: x.special ? '특별한 수' : FAM_GRP[x.fam] || '말로', fit,
    label: (x.special ? '◆ ' : '') + label, hint, base, s: { n, quiet: tidyAll },
    go: function* () {
      const i = I(); (P.flags.rpSeen || (P.flags.rpSeen = {}))[x.id] = P.year;
      // 내 한마디
      if (x.say) { let s = val(x.say, c); if (s && typeof s === 'object') s = s[c.reg] || s.hao || s.pl; if (s) say1(P, `<i class="say-by" data-by="나"></i>"${fill(s, c)}"`, 'act'); } // 내 한마디: 대화창이 화자를 상대로 잘못 짚지 않게(ui/core.js say-by)
      let good = true;
      if (x.check) { const [st, dc] = x.check; good = i.check(P, st, Number(val(dc, c)) || 50, 0, label).ok; }
      const body = val(good ? x.ok : (x.no || x.ok), c);
      for (const t of [].concat(body || [])) if (t) say1(P, fill(t, c), good ? 'act' : 'ng');
      apply(c, good ? x.fx : (x.nofx || null), label);
      if (x.next) { try { const r = x.next(c, good); if (r && typeof r.next === 'function') yield* r; } catch (e) { /* 이어지는 장면이 없으면 넘어간다 */ } }
    },
  };
}
const say1 = (P, t, cls) => { const i = I(); i.say(P, t, cls || '', P.month); const L = P.log[P.log.length - 1], ln = L && L.lines[L.lines.length - 1]; if (ln) ln.full = true; };
function apply(c, fx, label) {
  if (typeof fx === 'function') { try { fx = fx(c); } catch (e) { fx = null; } } // 값도 처지에 따라(fx: c => ({...}))
  if (!fx) return; const { P, n, q } = c, i = I();
  if (n && fx.bond) n.bond = Math.max(-100, Math.min(100, (n.bond || 0) + fx.bond));
  if (fx.fame && i.addFame) i.addFame(P, fx.fame, 'fame');
  if (fx.infamy && i.addFame) i.addFame(P, fx.infamy, 'infamy');
  if (fx.money) {
    const amt = Math.max(0.3, Math.min(40, Math.round((P.wealth || 0) * 0.05 * 10) / 10 || 0.3)) * Math.abs(fx.money);
    if (fx.money < 0) { if ((P.wealth || 0) >= amt) { P.wealth -= amt; say1(P, `${i.money(amt)}이 나갔다.`, 'muted'); } }
    else { P.wealth = (P.wealth || 0) + amt; say1(P, `${i.money(amt)}이 들어왔다.`, 'muted'); }
  }
  if (n && fx.rep && n.fid != null && i.repAdd) i.repAdd(P, n.fid, fx.rep);
  if (fx.hurt && i.hurtMe) { try { i.hurtMe(P, fx.hurt, { why: label }); } catch (e) { P.hurt = Math.min(3, (P.hurt || 0) + fx.hurt); } }
  if (n && fx.foe && !(n.rels || []).includes('원수')) { (n.rels || (n.rels = [])).push('원수'); n.bond = Math.min(n.bond || 0, -40); }
  if (n && fx.friend && !(n.rels || []).includes('벗') && !c.kin) { (n.rels || (n.rels = [])).push('벗'); n.bond = Math.max(n.bond || 0, 30); if (i.meet && !(P.bonds || []).includes(n)) { try { i.meet(P, n, '벗'); } catch (e) {} } }
  // 가진 물건을 넘긴다: give 'pill' | 'book' | 'treasure' | 'weapon'(병기 등급 한 칸 내려감). 넘긴 것은 결과 글이 이름으로 부른 첫째 것
  if (fx.give === 'pill' && (P.pills || []).length) P.pills.shift();
  if (fx.give === 'book' && (P.books || []).length) P.books.shift();
  if (fx.give === 'treasure' && (P.treasures || []).length) P.treasures.shift();
  if (fx.give === 'weapon' && (P.weapon || 0) > 0) P.weapon -= 1;
  if (fx.qi) P.qi = (P.qi || 0) + fx.qi;
  if (fx.enl) P.flags.enlBit = (P.flags.enlBit || 0) + fx.enl;
  if (n && fx.hook && P.R() < (fx.p || 0.3) && !n.family && i.addHook && (P.hooks || []).filter(h => h.k === fx.hook).length < 3) {
    i.addHook(P, { k: fx.hook, n, due: P.year + 2 + Math.floor(P.R() * 5), why: `「${plain(q.ask)}」 때 ${fx.hook === '연' ? '내가 보인 모습' : '맞선 일'}` });
  }
}

// ---------- 5. 화면: 사건은 넷만 ----------
// 2026-12-23 사용자: 「선택지는 최대 네 개만. 여러 해 계획이나 상점 같은 곳만 다른 항목 보기·되돌아가기」.
// 그래서 열린 수(열다섯 안팎)는 후보이고, 화면에는 이 처지에 맞는 넷만 선다. 더 보기는 없다. engine/choice.js menu가 부른다.
//  - 바탕 길 둘: 물러서는 길이 있으면 그것 하나와, 나머지 가운데 하나(해마다·생마다 다르게). 숙명 장·큰 갈림(story·major)과 덧붙은 수가 없는 물음은 바탕 길을 셋까지
//  - 남는 자리: 특수 수 하나, 나다운 길(engine/motive.js), 가장 맞는 수. 이미 선 것과 뉘앙스 묶음이 겹치지 않게
//  - 요즘 보인 수는 뒤로 물린다(P.flags.rpShown): 같은 수가 사건마다 서지 않게
// 목록 물음: 여러 해·한 달 계획, 상점, 사람·곳·무공을 고르는 자리. 상점 낱말은 이름이 그것뿐일 때만(「사문 약방의 장부」 같은 이야기는 사건이다)
const LIST_ASK = /^(이번 달 할 일|앞으로 몇 해|올해 찾아갈|맡은 일을 바꾼다|무공을 다시 세운다|입문할 곳|일할 곳|성인식)|세력의 체제|무엇을 배울|어느 무공|고른다$|^(무공|수련|장터|상점|경매|약방|대장간|헌책방|큰 가게|골동품점|흑점|가게)$/;
RP.LISTY = q => { const ask = plain(q.ask), ls = (q.options || []).map(labOf); return LIST_ASK.test(ask) || ls.filter(l => /다[.!?"”]*$|다\s*\(|다 …$/.test(l)).length < Math.ceil(ls.length / 2); };
RP.four = function (P, q, items, isExit0) {
  // 물러서는 길은 앞에 붙은 꼴(「(미안하지만) 거절한다」)과 상관없이 알아보고, 마음·혼인을 묻는 자리에서는 싫다고 할 길이 늘 넷 안에 선다(2026-12-24)
  const love = LIFE.CN && LIFE.CN.isLoveAsk(q.ask), isExit = l0 => { const l = l0.replace(/^\([^)]*\)\s*/, ''); return isExit0(l) || (love && (LIFE.CN.isNo(l) || /집을 나간다|돌아가지 않는다|내려가지 않는다/.test(l))); };
  const MAXV = 4; if (items.length <= MAXV) return items;
  const meta = q._rp || {}, bn = q._bn == null ? items.length : q._bn, H = LIFE.CHX && LIFE.CHX.handOf ? l => LIFE.CHX.handOf({ t: l }) : () => null;
  const grp = x => (meta[x.label] || {}).grp || FAM_GRP[HAND_FAM[H(x.label)]] || x.label, roll = x => hash(`${plain(q.ask)}|${x.i}|${P.year}|${P.name || ''}|${String(q.text || '').slice(-24)}`) % 1000 / 1000;
  const orig = items.filter(x => x.i < bn), extra = items.filter(x => x.i >= bn), out = orig.filter(x => isExit(x.label)), exitOne = out.length ? out[out.length - 1] : null;
  const shown = P.flags.rpShown || (P.flags.rpShown = {});
  // 장면을 위해 쓴 수(전용 수 ev_, 나다운 길)가 둘 이상이면 바탕 길은 둘, 모자라면 그만큼 바탕 길이 더 선다. 어디에나 붙는 공통 수가 바탕 길을 밀어내지 않게(채주 자리 다툼에 「스승 안부를 묻는다」가 서던 것)
  const mine = x => x.label === q._lead || /^rp_ev_/.test((meta[x.label] || {}).id || ''), nMine = Math.min(2, extra.filter(mine).length);
  const nb = orig.length <= 2 ? orig.length : Math.max(q.story || q.major ? 3 : 2, MAXV - Math.max(1, nMine), MAXV - extra.length);
  const main = orig.filter(x => x !== exitOne);
  const base = main.length + (exitOne ? 1 : 0) <= nb ? main : q.story || q.major ? main.slice(0, nb - (exitOne ? 1 : 0)) : main.slice().sort((a, b) => roll(b) - roll(a)).slice(0, nb - (exitOne ? 1 : 0)).sort((a, b) => a.i - b.i);
  const score = x => { const m = meta[x.label]; let f = m ? m.fit + (m.special ? 1 : 0) : x.label === q._lead ? 2.6 : 2; const id = m && m.id; if (id && P.year - (shown[id] == null ? -99 : shown[id]) < 4) f -= 0.8; if (!mine(x)) f -= 1.2; return f + roll(x) * 0.9; };
  const ranked = extra.filter(x => !(exitOne && isExit(x.label))).sort((a, b) => score(b) - score(a)), add = [], used = new Set(base.map(grp));
  let sp = 0; const room = MAXV - base.length - (exitOne ? 1 : 0);
  for (const pass of [1, 2]) for (const x of ranked) {
    if (add.length >= room) break; if (add.includes(x)) continue;
    if ((meta[x.label] || {}).special && sp >= 1) continue;
    if (!mine(x) && add.some(y => !mine(y)) && base.length + add.length + (exitOne ? 1 : 0) >= 3) continue; // 공통 수는 하나까지. 넷을 억지로 채우지 않는다
    if (pass === 1 && used.has(grp(x))) continue;
    add.push(x); used.add(grp(x)); if ((meta[x.label] || {}).special) sp++;
  }
  for (const x of add) { const id = (meta[x.label] || {}).id; if (id) shown[id] = P.year; }
  { const ks = Object.keys(shown); if (ks.length > 160) for (const k of ks) if (P.year - shown[k] >= 4) delete shown[k]; }
  return base.concat(add, exitOne ? [exitOne] : []);
};
})(typeof window !== 'undefined' ? window : globalThis);
