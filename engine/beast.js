// 영물과 세력 단위 쟁탈(2026-12-07, docs/p35-beast.md). LIFE.BEAST
// 사용자: 「영물도 그렇고 사실상 원패턴이던데 이것도 고쳐야할듯 세력단위 참가도 그렇고」.
// 예전: 「영물」 소문은 늘 같은 연계(data/chainbook.js beast: 산으로 → 먼저 온 사냥꾼 → 흰 짐승, 선택지 셋)였고 「천년 영초」도 한 갈래였다.
// 이제:
//  1. 도감(data/beastbook.js G.BEASTS): 영수·영조·독물·영초·영천 18종. 나오는 곳·철·성질·얻는 것·위험·지키는 쪽.
//  2. 갈래 흐름 B.hunt: 발단(소문·마을의 부탁·사문 심부름·의원의 청·사냥꾼 제안·길에서) → 조사(여덟 방법 가운데 셋)
//     → 수호자(은거 고수·부족·사문의 금지) → 경쟁자(여섯 패, 먼저/나중) → 접근(매복·덫·미끼·교감·독·불·정면, 영초는 따로)
//     → 대면(싸움 또는 교감, 영물 성질에 따라) → 윤리(죽인다·길들인다·놓아준다·새끼를 거둔다) → 얻은 것 쓰기.
//  3. 세력 쟁탈 B.contest: 큰 영물·유적·신병·영과·운철 출현에 세력 셋~넷이 사람을 보낸다. 내 처지(수장·사문 원정대·혼자)에 따라
//     관부 금령·임시 동맹·야습·배신·기관·영물의 난동·첩자·협상 가운데 둘, 그리고 결전(고수 대결·난전·어부지리). 세계 시뮬 세력 힘·평판에 남는다.
//  4. 영수 동반자 P.pal: 싸움(B.fightMul)·추적(조사 +12)·경계(해마다)·자람·늙음·죽음. 소지품 탭에 보인다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const B = LIFE.BEAST = { stats: { hunt: 0, sp: {}, src: {}, how: {}, guard: {}, rival: {}, way: {}, face: {}, end: {}, sig: {}, contest: 0, cPrize: {}, cMode: {}, cEv: {}, cEnd: {}, pal: 0, palDie: 0, palFight: 0, freed: 0, repay: 0, seed: 0, lives: 0 } };
if (LIFE.ACHS) for (const a of ['영물을 만나다', '영수와 함께', '산의 답례', '쟁탈의 승자']) if (!LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);
const S_ = (k, v) => { const s = B.stats; if (v === undefined) s[k] = (s[k] || 0) + 1; else s[k][v] = (s[k][v] || 0) + 1; };
const R = P => P.R();
const pk = (P, l) => l[Math.floor(R(P) * l.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wpick = (P, items, w) => { const ws = items.map(w); let t = R(P) * ws.reduce((a, b) => a + b, 0); for (let k = 0; k < items.length; k++) if ((t -= ws[k]) <= 0) return items[k]; return items[items.length - 1]; };
const JP = { 이: '이가', 가: '이가', 을: '을를', 를: '을를', 은: '은는', 는: '은는', 과: '과와', 와: '과와', 으로: '으로', 로: '으로', 이다: '이다' };
// {b}·{s}·{p}·{who}·{f}·{pal} 뒤에 붙은 조사를 받침에 맞춘다
function fill(P, x, c) {
  if (x == null) return '';
  if (Array.isArray(x)) x = pk(P, x);
  return String(x).replace(/\{(\w+)\}(으로|이다|이|가|을|를|은|는|과|와|로)?/g, (m, k, j) => { const v = c[k]; if (v == null) return m; return j ? I().J(String(v), JP[j]) : String(v); });
}
const say = (P, t, cls) => I().say(P, t, cls || 'act', P.month);
const odds = (P, st, dc) => LIFE.V && st ? LIFE.V.oddsWord(LIFE.V.odds(P, st, dc)) : '';
const hint = (P, st, dc, h) => [odds(P, st, dc), h].filter(Boolean).join('. ');
// 묻고, 본문과 고른 것을 기록에 남긴다
function* ask(P, title, text, opts, cls, major) {
  const ch = yield { ask: title, text, month: P.month, major: !!major, options: opts.map(o => [o[0], o[1] || '']) };
  const k = Number.isInteger(ch) && opts[ch] ? ch : 0;
  say(P, text, cls || 'path'); say(P, `▸ ${opts[k][0]}`, 'pick');
  return k;
}
const ck = (P, st, dc, lab) => I().check(P, st, dc, 0, lab || '');
const SEA = m => m <= 2 || m === 12 ? '겨울' : m <= 5 ? '봄' : m <= 8 ? '여름' : '가을';
const placeT = (P, id) => I().atText({ place: id });

// ---------- 도감에서 고르기 ----------
function placesFor(P, sp, wide) {
  const all = Object.entries(G.PLACES2 || {}).filter(([, p]) => sp.t.includes(p.t) && (!sp.r || sp.r.includes(p.r)));
  if (!all.length) return [];
  const i = I();
  if (i.placesInRange) { const near = i.placesInRange(P, sp.t, wide || 1).filter(([, p]) => p && (!sp.r || sp.r.includes(p.r))); if (near.length) return near; }
  return all;
}
function pickSp(P, o) {
  const ids = Object.keys(G.BEASTS || {}).filter(id => { const sp = G.BEASTS[id]; return (!o.cls || o.cls.includes(sp.cls)) && (!o.not || !o.not.includes(sp.cls)); });
  if (!ids.length) return null;
  const sea = SEA(P.month || 1), done = (P.flags.bSeen || {});
  return wpick(P, ids, id => { const sp = G.BEASTS[id]; return (sp.sea.includes(sea) ? 2.5 : 1) / (1 + (done[id] || 0) * 1.5) * (placesFor(P, sp, 1).length ? 1 : 0.3); });
}

// ---------- 조사 ----------
const HOW = [
  { k: 'track', t: '흔적을 쫓는다', c: '수읽기', dc: 55, cls: '수조독', ok: ['꺾인 가지와 눌린 풀을 따라 사흘을 올랐다. {s}의 길이 보였다.', '바위의 긁힌 자국과 물가의 발자국을 맞추어 보니 {s}이 다니는 길이 하나로 모였다.'], bad: ['흔적을 놓치고 산에서 사흘을 헤맸다. 발목을 접질렸다.', '같은 골짜기를 두 번 돌았다. 흔적은 바람에 지워졌다.'], hurt: 1 },
  { k: 'guide', t: '심마니를 찾아 길을 묻는다', c: '성품', dc: 50, cls: '초천수조독', ok: ['산자락 움막의 늙은 심마니가 술 한 병에 입을 열었다. "그건 해 질 녘에 보러 가야 하오."', '심마니가 손가락으로 산등성이를 짚었다. "저 셋째 골. 나는 못 가오. 아들을 거기서 잃었소."'], bad: ['심마니는 문을 닫았다. "산의 것은 산에 두시오."', '물어 간 심마니는 엉뚱한 골짜기를 일러 주었다. 남이 먼저 갈까 봐서였다.'] },
  { k: 'books', t: '본초서와 옛 지지(地誌)를 뒤진다', c: '학식', dc: 55, cls: '초독천', ok: ['고을 서원에서 묵은 지지를 빌렸다. 백 년 전에도 같은 산에 같은 것이 났다는 기록이 있었다.', '본초서 귀퉁이에 누군가 붉은 먹으로 적어 둔 줄이 있었다. 캐는 법과 꺼리는 것이 적혀 있었다.'], bad: ['책을 사흘 뒤졌지만 글이 서로 어긋났다.', '찾던 장이 찢겨 나가 있었다.'] },
  { k: 'terrain', t: '물길과 바람을 읽는다', c: '지략', dc: 55, cls: '수조독초천', ok: ['물이 모이는 골, 바람이 머무는 굽이를 짚어 나갔다. 그런 것은 늘 기운이 고이는 데 있다.', '산의 생김을 그려 보니 해가 늦게 드는 북쪽 턱 하나가 눈에 걸렸다.'], bad: ['산이 생각보다 깊었다. 짐작한 골짜기는 마른 바위뿐이었다.', '안개가 끼어 이틀을 움막에서 보냈다.'] },
  { k: 'elder', t: '마을 노인의 옛이야기를 듣는다', c: '성품', dc: 45, cls: '수조독초천', ok: ['마을 노인이 담뱃대를 털며 말했다. "내 할아비 때도 나왔지. 그때 사람들은 그걸 이렇게 했어…"', '노인은 옛이야기 끝에 덧붙였다. "그것은 사람을 먼저 해치지 않아. 사람이 먼저 칼을 들지."'], bad: ['노인은 귀신 이야기만 늘어놓았다. 쓸 만한 말은 없었다.', '노인들이 서로 말이 달랐다. 누구 말이 맞는지 알 수 없었다.'] },
  { k: 'watch', t: '밤새 숨어 지켜본다', c: '의지', dc: 55, cls: '수조독', ok: ['바위틈에서 이틀 밤을 새웠다. 새벽녘 {s}이 물을 마시러 내려왔다. 다니는 때를 알았다.', '모기에 뜯기며 사흘 밤을 지켰다. {s}이 무엇을 꺼리는지 보았다.'], bad: ['졸다가 깨어 보니 바로 옆에 커다란 자국이 나 있었다. 등골이 서늘했다.', '밤이슬에 몸이 굳었다. 아무것도 보지 못했다.'], hurt: 1 },
  { k: 'pay', t: '길잡이를 돈으로 산다', c: null, cls: '수조독초천', ok: ['사냥꾼 하나에게 은자를 쥐여 주었다. 그는 말없이 짐승 길을 앞장섰다.', '약초꾼 아이에게 은자를 주었다. 아이는 원숭이처럼 벼랑을 타며 길을 일러 주었다.'] },
  { k: 'pal', t: '{pal}을 앞세운다', c: '수읽기', dc: 35, cls: '수조독초천', ok: ['{pal}이 코를 땅에 박고 앞장섰다. 반나절 만에 자취를 찾았다.', '{pal}이 귀를 세우고 한 방향을 노려보았다. 그쪽이었다.'], bad: ['{pal}이 낯선 냄새에 겁을 먹고 내 뒤로 숨었다.', '{pal}이 엉뚱한 토끼를 쫓아 달아났다가 저녁에야 돌아왔다.'] },
];
// ---------- 접근(짐승) ----------
const WAY = [
  { k: 'ambush', t: '다니는 목을 지키고 매복한다', c: '반응', dc: sp => 45 + sp.wit / 5, need: (P, S) => S.info >= 1, ok: '숨을 죽이고 반나절을 기다렸다. {s}이 바로 앞을 지나는 순간 몸을 날렸다.', bad: '{s}이 바람결에 내 냄새를 맡았다. 매복은 들켰다.', mul: [1.35, 0.85] },
  { k: 'trap', t: '덫과 그물을 놓는다', c: '정교', dc: sp => 40 + sp.wit / 3, need: (P, S) => !S.sp.pack, ok: '굵은 밧줄로 엮은 그물이 떨어졌다. {s}이 몸부림치는 사이 다가섰다.', bad: '{s}은 덫을 피해 돌아갔다. 덫 위에 보란 듯이 흙을 끼얹어 두었다.', mul: [1.45, 0.9] },
  { k: 'bait', t: '미끼로 꾀어낸다', c: '지략', dc: sp => 65 - sp.fierce / 4 + sp.wit / 6, ok: '피 냄새 나는 고깃덩이를 벼랑 끝에 매달았다. {s}이 넓은 곳으로 나왔다.', bad: '{s}은 미끼만 채어 사라졌다.', mul: [1.3, 0.95] },
  { k: 'fire', t: '불과 연기로 몬다', c: '지략', dc: () => 55, need: (P, S) => /snake|spider|wolf|toad|ape/.test(S.id), ok: '마른 쑥에 불을 놓아 연기를 굴 안으로 밀어 넣었다. 견디다 못한 {s}이 뛰쳐나왔다. 기세가 반은 꺾였다.', bad: '바람이 바뀌어 연기가 내 쪽으로 왔다. 눈물 콧물을 쏟았다.', mul: [1.4, 0.9] },
  { k: 'poison', t: '칼날과 화살에 독을 바른다', c: '정교', dc: () => 50, need: (P, S) => S.sp.cls !== '독', ok: '독 묻은 화살이 {s}의 옆구리에 박혔다. 움직임이 눈에 띄게 굼떠졌다.', bad: '독은 {s}의 두꺼운 가죽에 막혔다.', mul: [1.55, 1], dark: true },
  { k: 'bond', t: '칼을 내려놓고 다가간다', c: null, need: (P, S) => S.sp.bond >= 30 || I().hasTrait(P, '짐승의 말') || I().hasTrait(P, '짐승을 다룸'), commune: true },
  { k: 'head', t: '정면으로 맞선다', c: null, ok: '숨을 고르고 {s} 앞에 섰다.', mul: [1, 1] },
];
// ---------- 접근(영초·영천) ----------
const HWAY = [
  { k: 'wait', t: '알맞은 때를 기다린다', c: '의지', dc: 50, ok: '움막을 짓고 때를 기다렸다. {s}의 기운이 가장 짙은 날이 왔다.', bad: '기다리다 지쳐 산을 오르내렸다. 그사이 남의 발자국이 늘었다.', mul: [12, -6] },
  { k: 'decoy', t: '지키는 짐승을 따돌린다', c: '지략', dc: 55, need: (P, S) => !!S.sp.keeper, ok: '고깃덩이를 반대쪽 골짜기에 던져 두었다. 지키는 짐승이 그쪽으로 갔다.', bad: '지키는 짐승은 미끼를 거들떠보지 않았다.', skipKeeper: true, mul: [6, 0] },
  { k: 'sneak', t: '해 뜨기 전에 몰래 캔다', c: '순발', dc: 55, ok: '새벽 어스름에 숨을 멈추고 다가갔다.', bad: '돌이 굴렀다. 산이 깨어났다.', mul: [8, -8] },
  { k: 'craft', t: sp => ({ heshou: '사슴뿔로 흙을 헤친다', bloodginseng: '붉은 실로 꽃대를 묶는다', snowlotus: '옥함에 담아 온기를 막는다', zhuguo: '벼랑에 밧줄을 걸고 내려간다', coldspring: '물길을 따라 들어간다', warmjade: '옥 맥을 따라 쪼아 낸다' })[sp.id] || '옛 방법대로 한다', c: sp => ({ heshou: '학식', bloodginseng: '학식', snowlotus: '정교', zhuguo: '순발', coldspring: '지략', warmjade: '정교' })[sp.id] || '정교', dc: 52, need: (P, S) => S.info >= 1, ok: '{temper} 들은 대로 했다.', bad: '손이 서툴렀다. 그래도 아주 망치지는 않았다.', mul: [16, -4] },
  { k: 'grab', t: '그냥 손을 뻗는다', c: null, ok: '거칠게 손을 뻗었다.', mul: [0, 0] },
];

// ---------- 동반 영수 ----------
const NICK = ['백설', '먹쇠', '바람이', '달이', '은비', '번개', '솔이', '구름이', '불똥이', '눈송이', '돌이', '서리'];
function makePal(P, sp, cub, how) {
  const nick = pk(P, NICK);
  P.pal = { sp: sp.id, n: `${sp.palN || sp.s} 「${nick}」`, nick, cls: sp.cls, born: P.year, lv: cub ? 0 : 1, bond: cub ? 40 : 25, alive: true, how, life: sp.id === 'turtle' ? 200 : sp.cls === '조' ? 14 + Math.floor(R(P) * 6) : sp.cls === '독' ? 10 + Math.floor(R(P) * 5) : 16 + Math.floor(R(P) * 8) };
  S_('pal'); I().addAch(P, '영수와 함께');
  P.events.push(`${P.age}세에 ${sp.palN || sp.s}을 ${cub ? '새끼로 거두었다' : '길들였다'}`);
  return P.pal;
}
const palOn = P => P.pal && P.pal.alive && P.pal.lv >= 1;
B.palName = P => P.pal && P.pal.alive ? P.pal.nick : null;
// 싸움에 곁드는 힘(engine/life.js fight). 맹수 갈래 최대 +12%, 영조·독물은 조금 덜
B.fightMul = function (P, n, opts) {
  if (!palOn(P) || (opts && (opts.spar || opts.quiet)) || P.age < 12) return 1;
  const p = P.pal, k = (p.cls === '수' ? 0.04 : p.cls === '독' ? 0.035 : 0.03) * p.lv;
  if ((P.flags.palFY || 0) !== P.year && R(P) < 0.5) { P.flags.palFY = P.year; S_('palFight'); const nk = I().J(p.nick, '이가'), foe = n && n.name && !n.beast ? I().J(n.name, '을를') : '상대를'; say(P, pk(P, [`${nk} ${foe} 노리고 옆에서 뛰어들었다. 상대의 걸음이 흐트러졌다.`, `${nk} 날카롭게 울며 상대의 눈을 어지럽혔다.`, `싸움이 붙자 ${nk} 뒤로 돌아 상대의 퇴로를 막았다.`]), 'muted'); }
  return 1 + k;
};
B.inv = function (P) {
  const p = P.pal; if (!p || !p.alive) return [];
  const st = ['어린 것', '다 자람', '한창', '영기가 오름'][p.lv] || '';
  return [{ k: '영수', n: p.n, d: `${P.year - p.born}해째 함께 · ${st} · ${p.bond >= 70 ? '눈빛만으로 통한다' : p.bond >= 40 ? '부르면 온다' : '아직 거리를 둔다'}` }];
};

// ---------- 얻은 것 ----------
const GOLD = { 내단: 300, 피: 60, 뼈: 120, 가죽: 150, 깃: 120, 비늘: 140, 독낭: 90, 실: 160, 등딱지: 130, 원숭이술: 50, 씨앗: 20, 영천: 0, 온옥: 400 };
const RELIC_OF = { 가죽: ['보의', 2], 비늘: ['호심경', 2], 실: ['보의', 3], 등딱지: ['호심경', 2], 온옥: ['옥', 3], 독낭: ['구슬', 2] };
function* useGain(P, S, kind) {
  const i = I(), sp = S.sp, c = S.c, nm = `${sp.s}의 ${kind === '원숭이술' ? '술' : kind}`;
  S_('way', 'gain:' + kind);
  if (kind.startsWith('영약:')) {
    const g = kind.slice(3);
    const opts = [['그 자리에서 먹는다', '바로 공력이 된다'], ['품에 간직한다', '나중에 먹거나 남에게 줄 수 있다'], ['팔아서 돈을 만든다', `${i.money(g === '극품' ? 800 : 300)} 남짓`]];
    if (S.healer) opts.push(['의원에게 가져다준다', '앓는 아이를 살린다']);
    const k = yield* ask(P, sp.s, `손안의 ${sp.s}에서 짙은 향이 올라온다. 숨을 들이켜기만 해도 단전이 따뜻해진다.`, opts, 'big');
    const t = opts[k][0];
    if (/먹는다/.test(t)) yield* i.eatPill(P, g, { name: sp.n });
    else if (/간직/.test(t)) { (P.pills = P.pills || []).push({ g, from: `${placeT(P, S.place)}의 산`, y: P.year, n: sp.n }); say(P, `${sp.s}을 기름종이와 이끼로 싸서 품에 넣었다.`.replace(`${sp.s}을`, i.J(sp.s, '을를')), 'ok'); }
    else if (/팔아서/.test(t)) { const v = g === '극품' ? 700 + Math.floor(R(P) * 300) : 250 + Math.floor(R(P) * 120); P.wealth += v; say(P, `큰 약방 주인이 두 손으로 받아 들었다. ${i.money(v)}을 받았다.`, 'ok'); }
    else { S.healer.bond = (S.healer.bond || 0) + 30; P.align = Math.min(100, P.align + 5); i.addFame(P, 200); say(P, `${i.J(S.healer.name, '이가')} 약을 달여 아이에게 먹였다. 이레 뒤 아이가 일어나 죽을 먹었다. ${S.healer.name}이 땅에 이마를 댔다.`.replace(`${S.healer.name}이 땅`, `${i.J(S.healer.name, '이가')} 땅`), 'ok'); }
    return;
  }
  if (kind === '내단') {
    const name = S.poisoned ? `독에 탁해진 ${sp.s}의 내단` : `${sp.s}의 내단`;
    const opts = [['삼키고 운기한다', '사나운 기운이 들 것 같다'], ['품에 간직한다', '천천히 쓸 수 있다'], ['팔아 넘긴다', `${i.money(400)} 넘게 받을 것 같다`]];
    if (S.healer) opts.push(['의원에게 준다', '앓는 사람을 살린다']);
    const k = yield* ask(P, '내단', `${S.poisoned ? '독이 스며 탁해진 구슬이다. 그래도 기운은 남았다. ' : ''}${pk(P, ['주먹만 한 구슬이 손바닥에서 맥박처럼 뛴다.', '구슬 속에서 안개 같은 빛이 돈다. 뜨겁고도 차다.'])}`, opts, 'big');
    const t = opts[k][0];
    if (/삼키/.test(t)) { if (S.poisoned) yield* i.eatPill(P, '중품', { name }); else yield* i.eatPill(P, '내단', { name }); if (sp.id === 'toad' && R(P) < 0.5) yield* i.applyFx(P, ['trait:독 내성']); }
    else if (/간직/.test(t)) { (P.pills = P.pills || []).push({ g: S.poisoned ? '중품' : '내단', from: `${sp.s}의 몸`, y: P.year, n: name }); say(P, '내단을 기름종이에 싸서 품 깊이 넣었다.', 'ok'); }
    else if (/팔아/.test(t)) { const v = 350 + Math.floor(R(P) * 250); P.wealth += v; say(P, `흑시의 약상이 눈을 빛내며 값을 쳤다. ${i.money(v)}.`, 'ok'); }
    else { S.healer.bond = (S.healer.bond || 0) + 30; P.align = Math.min(100, P.align + 5); i.addFame(P, 200); say(P, `내단을 갈아 만든 약으로 ${i.J(S.healer.name, '이가')} 돌림병 앓는 마을 하나를 살렸다.`, 'ok'); }
    return;
  }
  if (kind === '피') {
    const k = yield* ask(P, nm, `${sp.s}의 피가 아직 따뜻하다. 옛말에 영물의 피는 사람의 몸을 바꾼다고 했다. 비린내에 속이 뒤집힌다.`, [['마신다', '몸이 바뀌거나 탈이 날 것 같다'], ['그냥 둔다', '']]);
    if (k === 0) { const r = ck(P, '체력', 50); if (r.ok) { P.apt.근골 = Math.min(100, P.apt.근골 + 3); say(P, '사흘을 열에 들떠 앓았다. 일어나니 뼈마디가 단단해졌다.', 'ok'); if (sp.id === 'snake' && R(P) < 0.6) yield* i.applyFx(P, ['trait:독에 익은 몸']); } else { i.hurtMe(P, 1, { kind: '내상', why: '영물의 피를 마시고 열에 들떠' }); say(P, '피가 몸 안에서 끓었다. 사흘을 토하고 앓았다. 얻은 것은 없었다.', 'ng'); } }
    return;
  }
  if (kind === '뼈') { const k = yield* ask(P, nm, `${sp.s}의 뼈는 약술로 담그면 근골을 돋운다고 한다. 약방에서도 비싸게 친다.`, [['약술을 담근다', '해를 두고 몸에 좋다'], ['약방에 판다', `${i.money(GOLD.뼈)} 남짓`]]); if (k === 0) { yield* i.applyFx(P, ['qi+8']); P.apt.근골 = Math.min(100, P.apt.근골 + 1); say(P, '독 항아리에 뼈를 넣고 봉했다. 해마다 한 잔씩 마셨다.', 'ok'); } else { P.wealth += GOLD.뼈; say(P, `약방에서 ${i.money(GOLD.뼈)}을 받았다.`, 'ok'); } return; }
  if (kind === '원숭이술') { say(P, '바위 웅덩이에 고인 술을 호리병에 담았다. 한 모금에 온갖 과일 향이 났다. 몸 안의 묵은 피로가 녹았다.', 'ok'); yield* i.applyFx(P, ['qi+12']); if (P.hurt) i.treatWound(P, 0.3, '술기운이 상처를 덥혔다.'); return; }
  if (kind === '씨앗') { P.flags.bSeed = { sp: sp.id, y: P.year + 3 + Math.floor(R(P) * 3), n: sp.s }; S_('seed'); say(P, `${i.J(sp.s, '이가')} 떨군 씨 몇 알을 주머니에 넣었다. 맞는 땅에 심으면 몇 해 뒤 다시 거둘 수 있을지 모른다.`, 'ok'); return; }
  if (kind === '영천') { say(P, '얼음 같은 물에 몸을 담그고 운기했다. 탁한 기운이 땀으로 빠졌다. 한 달을 그 못가에서 지냈다.', 'big'); i.surge(P, { prog: 30 }); yield* i.applyFx(P, ['qi+15']); return; }
  // 가죽·깃·비늘·독낭·실·등딱지·온옥: 보물로 짓거나 판다
  const rel = RELIC_OF[kind];
  const opts = [['간직한다', rel ? '장인에게 맡기면 쓸 만한 물건이 된다' : '값진 재료다'], ['판다', `${i.money(GOLD[kind] || 100)} 남짓`]];
  const k = yield* ask(P, nm, `${nm}. ${(G.BEAST_GIVES[kind] || {}).d || ''}.`, opts);
  if (k === 1) { P.wealth += GOLD[kind] || 100; say(P, `${i.money(GOLD[kind] || 100)}을 받고 넘겼다.`, 'ok'); return; }
  if (rel && LIFE.RELIC && LIFE.RELIC.make && LIFE.RELIC.give) {
    const it = LIFE.RELIC.make(rel[1], rel[0], P, { plain: true }); it.n = `${sp.s} ${kind}의 ${rel[0]}`; it.from = `${sp.s}에게서`;
    LIFE.RELIC.give(P, it, `${sp.s}에게서 얻은 ${kind}로`); say(P, `장인이 석 달을 매달려 ${i.J(it.n, '을를')} 지어 주었다.`, 'ok');
  } else { (P.treasures = P.treasures || []).push(nm); say(P, `${i.J(nm, '을를')} 잘 말려 짐에 넣었다.`, 'ok'); }
  if (kind === '온옥') P.flags.warmJade = 1;
}
function gainsOf(P, sp, n) { const out = []; const pool = sp.gives.slice(); for (let k = 0; k < n && pool.length; k++) { const g = wpick(P, pool, x => x[1]); out.push(g[0]); pool.splice(pool.indexOf(g), 1); } return out; }

// ---------- 갈래: 사냥 ----------
// o: { src, sp(id), place, rumor }
B.hunt = function* (P, o = {}) {
  const i = I(); if (!G.BEASTS) return;
  const src = o.src || 'chance', srcD = (G.BEAST_SRC || {})[src];
  const id = o.sp || pickSp(P, { cls: o.cls || (srcD && srcD.cls) }); if (!id) return;
  const sp = Object.assign({ id }, G.BEASTS[id]);
  let place = o.place;
  if (!place || !sp.t.includes((G.PLACES2[place] || {}).t)) { const pl = placesFor(P, sp, 1); place = pl.length ? pk(P, pl)[0] : P.place; }
  const S = { id, sp, src, place, info: 0, mul: 1, bondK: 0, path: [src], c: { b: sp.n, s: sp.s, p: placeT(P, place), pal: B.palName(P) } };
  P.flags.bSeen = P.flags.bSeen || {}; P.flags.bSeen[id] = (P.flags.bSeen[id] || 0) + 1;
  S_('hunt'); S_('sp', id); S_('src', src);
  // 1. 발단
  if (src !== 'rumor') {
    let who = null;
    if (src === 'healer') { who = i.makeNpc(P, '의원', [0, 0], { band: [0, 1], martial: false }); S.healer = who; }
    if (src === 'hunter') who = i.makeNpc(P, '사냥꾼', [-1, 0], { band: [0, 2] });
    S.c.who = who ? who.name : '';
    const text = fill(P, srcD.s, S.c);
    const opts = [['나선다', `${sp.cls === '초' || sp.cls === '천' ? '험한 산을 올라야' : '목숨을 걸어야'} 할 것 같다`], [src === 'errand' ? '다른 일을 핑계로 미룬다' : '사양한다', src === 'errand' ? '사문의 눈 밖에 날 것 같다' : '']];
    const k = yield* ask(P, srcD.n, text, opts, 'act');
    if (k === 1) { if (src === 'errand' && P.member) P.merit = Math.max(0, (P.merit || 0) - 5); if (src === 'plea') say(P, `몇 달 뒤 ${S.c.p}에서 사람이 또 다쳤다는 말을 들었다.`, 'muted'); S_('end', '사양'); return; }
    if (src === 'hunter' && who) { S.partner = who; i.meet(P, who, '아는 사람'); }
  }
  if (place !== P.place && i.moveTo) { i.moveTo(P, place); say(P, `${i.J(S.c.p, '으로')} 길을 잡았다.`, 'muted'); }
  // 2. 조사
  const pool = HOW.filter(h => h.cls.includes(sp.cls) && (h.k !== 'pal' || palOn(P)) && (h.k !== 'pay' || P.wealth >= 10));
  const pal = pool.find(h => h.k === 'pal'), rest = pool.filter(h => h !== pal);
  const opts3 = []; while (opts3.length < (pal ? 2 : 3) && rest.length) opts3.push(rest.splice(Math.floor(R(P) * rest.length), 1)[0]); if (pal) opts3.unshift(pal);
  const sign = fill(P, sp.sign, S.c);
  const k2 = yield* ask(P, `${sp.s}의 자취`, `${fill(P, sp.rumor, S.c).replace(/소문이 돈다\.$/, '소문이었다.')} ${sign}`, opts3.map(h => [fill(P, h.t, S.c), h.c ? hint(P, h.c, h.dc, '알아내면 다가가는 길이 넓어진다') : `${i.money(8)}을 쓰면 확실하다`]), 'path');
  const H = opts3[k2]; S.path.push(H.k); S_('how', H.k);
  if (H.c) { const r = ck(P, H.c, H.dc - (palOn(P) && H.k === 'track' ? 12 : 0) - (i.hasTrait(P, '길눈') && H.k === 'track' ? 10 : 0) - (i.hasTrait(P, '약초 눈썰미') && sp.cls === '초' ? 10 : 0), '추적 짐승');
    if (r.ok) { S.info = r.crit ? 2 : 1; say(P, fill(P, H.ok, S.c), 'ok'); } else { S.late = 1; say(P, fill(P, H.bad, S.c), 'ng'); if (H.hurt && R(P) < 0.35) i.hurtMe(P, 1, { kind: '외상', why: '산을 헤매다' }); } }
  else { P.wealth -= 8; S.info = 1; say(P, fill(P, H.ok, S.c), 'ok'); }
  if (S.info) say(P, `알아낸 것: ${fill(P, sp.temper, S.c)}`, 'sense');
  S.c.temper = sp.temper;
  if (!P.alive) return;
  // 3. 수호자
  if (sp.guard && R(P) < 0.4) { const r = yield* guardScene(P, S); if (r === 'end' || !P.alive) return; }
  // 4. 경쟁자: 먼저 온 자
  const rivalP = (S.late ? 0.65 : 0.4) + (src === 'rumor' ? 0.1 : 0);
  if (!S.partner && R(P) < rivalP) { S.rivalAt = R(P) < 0.6 ? 'before' : 'after'; S.rv = pickRival(P, S); }
  if (S.rivalAt === 'before') { const r = yield* rivalScene(P, S); if (r === 'end' || !P.alive) return; }
  // 5~6. 접근과 대면
  let res;
  if (sp.cls === '초' || sp.cls === '천') res = yield* herbFace(P, S);
  else res = yield* beastFace(P, S);
  if (!P.alive) return;
  // 7. 뒤에 오는 경쟁자(얻은 뒤)
  if (S.rivalAt === 'after' && res && res.got && !S.rvGone) yield* rivalAfter(P, S);
  if (S.partner && res && res.got && !S.partnerDone) yield* partnerSplit(P, S);
  if (!P.alive) return;
  S.path.push(res ? res.end : '?'); S_('end', res ? res.end : '?');
  B.stats.sig[S.path.join('/')] = (B.stats.sig[S.path.join('/')] || 0) + 1;
  if (res && res.got) { i.addAch(P, '영물을 만나다'); P.events.push(`${P.age}세에 ${S.c.p}에서 ${sp.n}${res.end === '놓아줌' ? '을 만나고 놓아주었다' : res.end === '교감' || res.end === '길들임' ? '과 마음이 통했다' : '을 얻었다'}`.replace(/(\S+)(을|과) /, (m, w, j) => `${i.J(w, j === '을' ? '을를' : '과와')} `)); }
};

function pickRival(P, S) {
  const l = (G.BEAST_RIVALS || []).filter(r => !(r.k === 'gov' && /새외/.test((G.PLACES2[S.place] || {}).t)));
  const r = Object.assign({}, pk(P, l)); r.npc = I().makeNpc(P, r.role, r.d); S.c.who = r.npc.name; S_('rival', r.k); return r;
}
function* guardScene(P, S) {
  const i = I(), sp = S.sp; let type = pk(P, sp.guard), f = null;
  if (type === '사문') { const near = i.nearFactions ? i.nearFactions(P, x => ['정', '중', '사', '마'].includes(x.t) && (x.prestige || 0) >= 1, 400) : []; if (near.length) f = pk(P, near); else type = '은거'; }
  if (type === '사문' && P.member && f && P.member.fid === f.id) type = '은거'; // 내 사문 금지면 들어갈 까닭이 없다
  const g = pk(P, G.BEAST_GUARDS[type]); S.c.f = f ? f.n : ''; S_('guard', type); S.path.push('g:' + type);
  const gn = i.makeNpc(P, fill(P, g.who, S.c), type === '부족' ? [0, 1] : [1, 2], type === '은거' ? { band: [Math.min(6, P.realm + 1), Math.min(6, P.realm + 2)] } : {});
  if (f) Object.assign(gn, { org: f.n, fid: f.id });
  const opts = [];
  if (type === '은거' && /바둑/.test(g.want)) opts.push(['바둑 한 판을 청한다', hint(P, '지략', 58, '이기면 길을 내줄 것 같다'), 'go', '지략', 58]);
  else if (type === '부족') opts.push(['제물을 바치고 예를 갖춘다', `${i.money(15)}. ${odds(P, '성품', 45)}`, 'gift', '성품', 45]);
  else opts.push(['예를 갖춰 까닭을 말하고 허락을 구한다', hint(P, '성품', 55 - (P.align >= 30 ? 10 : 0), '해치지 않겠다는 약속을 해야 할 것 같다'), 'ask', '성품', 55 - (P.align >= 30 ? 10 : 0)]);
  opts.push(['밤을 틈타 몰래 돌아 들어간다', hint(P, '순발', 60, '들키면 싸움이 된다'), 'sneak', '순발', 60]);
  opts.push([type === '사문' ? `${f.n}의 사람과 칼로 따진다` : '힘으로 지나간다', type === '사문' ? `그 문파와 원한이 질 것 같다` : '지키는 이와 겨뤄야 한다', 'fight']);
  opts.push(['물러난다', '', 'back']);
  const k = yield* ask(P, `${sp.s}을 지키는 이`.replace(`${sp.s}을`, i.J(sp.s, '을를')), fill(P, g.s, S.c), opts.map(o => [o[0], o[1]]), 'path');
  const o = opts[k]; S.path.push('gw:' + o[2]);
  if (o[2] === 'back') { say(P, '고개를 숙이고 산을 내려왔다.', 'muted'); S_('end', '물러남'); return 'end'; }
  if (o[2] === 'go' || o[2] === 'ask' || o[2] === 'gift') {
    if (o[2] === 'gift') P.wealth = Math.max(0, P.wealth - 15);
    const r = ck(P, o[3], o[4]);
    if (r.ok) { S.promise = true; S.bondK += 15; S.guardN = gn; i.meet(P, gn, '아는 사람'); gn.bond = (gn.bond || 0) + 10;
      say(P, o[2] === 'go' ? `백여 수 끝에 반 집을 이겼다. ${i.J(gn.name, '이가')} 돌을 쓸어 담으며 웃었다. "가 보게. 다만 그 아이를 해치면 내가 자네를 찾아가네."` : o[2] === 'gift' ? `${i.J(gn.name, '이가')} 제물을 받고 연기 속에서 한참 주문을 외웠다. "산이 허락했다. 다만 산의 아이를 죽이지는 마라."` : `${i.J(gn.name, '이가')} 한참 나를 보더니 길을 비켰다. "약속을 지키게. 해치지 말게."`, 'ok'); return; }
    say(P, `${i.J(gn.name, '이가')} 고개를 저었다. "돌아가게."`, 'ng');
    const k2 = yield* ask(P, '거절', '길이 막혔다. 어찌할까.', [['몰래 돌아 들어간다', hint(P, '순발', 65, '')], ['물러난다', '']]);
    if (k2 === 1) { say(P, '산을 내려왔다.', 'muted'); S_('end', '물러남'); return 'end'; }
    if (ck(P, '순발', 65).ok) { say(P, '새벽 안개를 타고 골짜기 옆 벼랑으로 돌아 들어갔다.', 'ok'); S.trespass = true; return; }
    say(P, '반쯤 갔을 때 등 뒤에서 기척이 났다.', 'ng');
  } else if (o[2] === 'sneak') {
    if (ck(P, '순발', 60).ok) { say(P, '달이 구름에 든 틈에 바위 그늘을 타고 지나갔다.', 'ok'); S.trespass = true; return; }
    say(P, '마른 가지가 발밑에서 부러졌다. 지키는 이가 앞을 막아섰다.', 'ng');
  }
  const fr = yield* i.fight(P, gn, { lethal: false, noScene: true });
  if (!P.alive) return 'end';
  if (f) i.repAdd(P, f.id, -8);
  if (fr.win) { S.trespass = true; say(P, `${i.J(gn.name, '이가')} 물러났다. "기억해 두겠다."`, 'ok'); if (type === '은거') { gn.rels = gn.rels || []; } return; }
  say(P, `${(gn.name) + '에게'} 밀려 산 아래로 굴렀다.`.replace('에게', '에게'), 'ng'); S_('end', '수호자에 막힘'); return 'end';
}
function* rivalScene(P, S) {
  const i = I(), rv = S.rv, sp = S.sp; S.path.push('r:' + rv.k);
  const opts = [['먼저 쫓아낸다', `${rv.npc.name}의 패와 칼을 섞는다`, 'fight'], ['손을 잡고 나누자 한다', hint(P, '성품', rv.k === 'noble' || rv.k === 'gov' ? 65 : 50, '쉽겠지만 나눠야 하고 등을 맡겨야 한다'), 'deal'], ['꾀를 내어 딴 골로 보낸다', hint(P, '지략', 55, ''), 'trick']];
  if (rv.k === 'gov') opts.splice(2, 0, ['금령을 따르는 척하다 밤에 든다', hint(P, '순발', 55, '관부 눈 밖에 날 수 있다'), 'night']);
  opts.push(['물러난다', '', 'back']);
  const k = yield* ask(P, '먼저 온 자', fill(P, rv.s, S.c), opts.map(o => [o[0], o[1]]), 'path');
  const o = opts[k]; S_('way', 'rv:' + o[2]); S.path.push('rw:' + o[2]);
  if (o[2] === 'back') { say(P, `${(rv.npc.name) + '에게'} 산을 내주었다. 몇 달 뒤 ${i.J(sp.s, '이가')} 그들 손에 들었다는 말을 들었다.`.replace('에게', '에게'), 'muted'); S_('end', '양보'); return 'end'; }
  if (o[2] === 'fight') { const r = yield* i.fight(P, rv.npc, { noScene: true }); if (!P.alive) return 'end'; if (r.win) { S.rvGone = true; say(P, `${i.J(rv.npc.name, '이가')} 무리를 거두어 산을 내려갔다.`, 'ok'); } else { S.rivalFirst = true; say(P, `${(rv.npc.name) + '에게'} 밀렸다. 그들이 먼저 산으로 들었다.`.replace('에게', '에게'), 'ng'); } return; }
  if (o[2] === 'deal') { if (ck(P, '성품', rv.k === 'noble' || rv.k === 'gov' ? 65 : 50).ok) { S.partner = rv.npc; S.partnerK = rv.k; S.mul *= 1.2; S.rvGone = true; i.meet(P, rv.npc, '아는 사람'); say(P, `${i.J(rv.npc.name, '과와')} 손을 잡았다. "얻으면 반씩이오."`, 'ok'); } else { S.rivalFirst = true; say(P, `${i.J(rv.npc.name, '이가')} 코웃음을 치고 먼저 산으로 들었다.`, 'ng'); } return; }
  if (o[2] === 'trick' || o[2] === 'night') { if (ck(P, o[2] === 'trick' ? '지략' : '순발', 55).ok) { S.rvGone = true; say(P, o[2] === 'trick' ? `객잔에서 일부러 엉뚱한 골짜기 이야기를 흘렸다. 이튿날 ${i.J(rv.npc.name, '이가')} 그쪽으로 떠났다.` : '관병의 횃불이 꺼진 새벽, 개울을 따라 산으로 들었다.', 'ok'); if (o[2] === 'night') S.defyGov = true; } else { S.rivalFirst = true; say(P, o[2] === 'trick' ? `${i.J(rv.npc.name, '은는')} 속지 않았다. 오히려 내 뒤를 밟았다.` : '관병의 개가 짖었다. 쫓겨 하루를 숨어 지냈다. 그사이 관부 사냥꾼들이 먼저 들었다.', 'ng'); } }
}
function* rivalAfter(P, S) {
  const i = I(), rv = S.rv; S.path.push('ra:' + rv.k);
  const k = yield* ask(P, '산 아래의 길목', `산을 내려오는데 길목에 ${i.J(rv.npc.name, '이가')} 기다리고 있었다. ${rv.k === 'gov' ? '"진상품을 사사로이 가져갈 수는 없다."' : rv.k === 'noble' ? '"값은 넉넉히 치르겠소. 그것을 넘기시오."' : '"수고했소. 이제 그건 우리 것이오."'}`, [['칼로 지킨다', '지면 얻은 것을 빼앗긴다'], [rv.k === 'noble' ? '값을 받고 넘긴다' : '조금 떼어 주고 지나간다', '얻은 것을 잃지만 다치지 않는다'], ['샛길로 달아난다', hint(P, '순발', 55, '')]], 'path');
  if (k === 0) { const r = yield* i.fight(P, rv.npc, { noScene: true }); if (!P.alive) return; if (r.win) { say(P, `${i.J(rv.npc.name, '이가')} 피를 닦으며 물러섰다. 강호에 그 이야기가 퍼졌다.`, 'ok'); i.addFame(P, 80); } else { say(P, '빼앗겼다. 산에서 얻은 것은 피멍뿐이었다.', 'ng'); P.wealth = Math.max(0, P.wealth - 30); } }
  else if (k === 1) { if (rv.k === 'noble') { P.wealth += 200; say(P, `${i.money(200)}을 받았다. 세가 공자는 웃으며 떠났다.`, 'ok'); } else { P.wealth = Math.max(0, P.wealth - 40); say(P, '몫을 떼어 주고 길을 지나왔다.', 'muted'); } }
  else { if (ck(P, '순발', 55).ok) say(P, '산짐승 길로 빠져 그들을 따돌렸다.', 'ok'); else { i.hurtMe(P, 1, { kind: '외상', why: '쫓기다 벼랑에서 굴러' }); say(P, '쫓기다 벼랑에서 굴렀다. 그래도 품의 것은 지켰다.', 'ng'); } }
}
function* partnerSplit(P, S) {
  const i = I(), n = S.partner; S.partnerDone = true;
  if (R(P) < 0.3) { S.path.push('betray'); S_('way', 'betray'); say(P, `그날 밤 ${i.J(n.name, '이가')} 몰래 칼을 뽑았다. 나눌 생각이 처음부터 없었다.`, 'ng'); const r = yield* i.fight(P, n, { noScene: true, lethal: true }); if (!P.alive) return; if (r.win) { say(P, `${i.J(n.name, '은는')} 숲으로 달아났다.`, 'ok'); n.rels = (n.rels || []).concat(['원수']); } else { say(P, `${i.J(n.name, '이가')} 몫을 챙겨 사라졌다.`, 'ng'); P.wealth = Math.max(0, P.wealth - 50); } return; }
  say(P, `${i.J(n.name, '과와')} 약속대로 나누었다. 헤어질 때 그가 술병을 내밀었다. "또 만납시다."`, 'bond'); n.bond = (n.bond || 0) + 12; P.wealth += 60;
}

// 대면(짐승·새·독물)
function* beastFace(P, S) {
  const i = I(), sp = S.sp;
  const ways = WAY.filter(w => !w.need || w.need(P, S));
  const pick = [ways.find(w => w.k === 'head')]; const rest = ways.filter(w => w.k !== 'head'); while (pick.length < 4 && rest.length) pick.unshift(rest.splice(Math.floor(R(P) * rest.length), 1)[0]);
  const look = fill(P, sp.look, S.c).replace(/^!\s*/, '');
  const pre = S.rivalFirst ? `${S.rv ? i.J(S.rv.npc.name, '이가') : '누군가'} 먼저 손을 댔다. ${i.J(sp.s, '이가')} 피를 흘리며 사납게 날뛴다. ` : '';
  const k = yield* ask(P, sp.s, pre + look + (S.info >= 2 ? `<div class="sense">${fill(P, sp.temper, S.c)}</div>` : ''), pick.map(w => [fill(P, w.t, S.c), w.commune ? '마음이 통하면 해치지 않고 얻는다. 사나운 짐승이면 위험하다' : w.c ? hint(P, w.c, w.dc(sp), w.dark ? '독을 쓰면 얻는 것이 탁해진다' : '') : '있는 힘대로 겨룬다']), 'big', true);
  const W = pick[k]; S.path.push('w:' + W.k); S_('way', W.k);
  if (W.commune) return yield* commune(P, S);
  if (W.c) { const r = ck(P, W.c, W.dc(sp)); S.mul *= r.ok ? W.mul[0] : W.mul[1]; say(P, fill(P, r.ok ? W.ok : W.bad, S.c), r.ok ? 'ok' : 'ng'); } else say(P, fill(P, W.ok, S.c), 'act');
  if (W.dark) { S.poisoned = true; P.align = Math.max(-100, P.align - 2); }
  if (S.rivalFirst) S.mul *= 1.15; // 남이 먼저 상처를 냈다
  if (sp.pack && R(P) < 0.6) { S.mul *= 0.85; say(P, `${i.J(sp.s, '이가')} 길게 울자 무리가 사방에서 달려들었다.`, 'ng'); }
  if (S.partner) S.mul *= 1.1;
  return yield* fightBeast(P, S);
}
function beastNpc(P, sp) {
  const i = I(), lo = sp.lv[0], hi = sp.lv[1];
  const n = i.makeNpc(P, '영물', [0, 1], { band: [lo, hi], keep: true, legendary: false });
  Object.assign(n, { name: sp.n, t: '사', org: null, fid: null, beast: true, role: '영물', martial: true });
  return n;
}
function* fightBeast(P, S) {
  const i = I(), sp = S.sp, n = beastNpc(P, sp);
  const r = yield* i.fight(P, n, { lethal: sp.fierce >= 60, noGap: true, noScene: true, pMul: clamp(S.mul, 0.6, 1.8) });
  if (!P.alive) return { end: '죽음' };
  if (!r.win) {
    const how = sp.risk.includes('독') ? '독기가 팔을 타고 올라왔다' : sp.risk.includes('불') ? '불길에 소매가 타고 살이 익었다' : sp.risk.includes('조임') ? '몸통에 감겨 갈비뼈가 울었다' : sp.risk.includes('무리') ? '사방에서 이빨이 박혔다' : '발톱이 어깨를 갈랐다';
    say(P, `${how}. ${i.J(sp.s, '은는')} 산 깊이 사라졌다.`, 'ng');
    if (sp.risk.includes('독') && i.applyFx) yield* i.applyFx(P, ['poison:' + (sp.id === 'silkworm' ? '고독' : '독')]);
    if (P.alive && P.hurt < 1) i.hurtMe(P, 1, { kind: '외상', why: `${sp.s}에게 당해` });
    // 뜻밖의 인연: 약속을 지킨 수호자가 거두어 준다
    if (P.alive && S.guardN && S.promise && R(P) < 0.6) { S.guardN.bond = (S.guardN.bond || 0) + 15; say(P, `정신을 차리니 ${(S.guardN.name) + '의'} 움막이었다. "죽이려 들지 않았으니 살려 준 걸세." 그가 약을 갈아 상처에 발라 주었다.`.replace(/의$/, '의'), 'bond'); i.treatWound(P, 0.3, '상처가 빠르게 아물었다.'); S_('way', 'guardSave'); return { end: '부상·인연' }; }
    return { end: '놓침' };
  }
  // 이겼다: 윤리 선택
  const opts = [['숨을 끊고 얻는다', `${sp.gives.map(g => g[0]).filter(x => !/영약/.test(x)).slice(0, 3).join('·')}을 얻는다${S.promise ? '. 지키던 이와의 약속을 어긴다' : ''}`, 'kill']];
  if (sp.tame && !(P.pal && P.pal.alive)) opts.push(['기운이 꺾인 틈에 길들인다', hint(P, '성품', 62 - sp.bond / 2 - S.bondK, '데리고 다닐 수 있다'), 'tame']);
  opts.push(['놓아준다', '아무것도 얻지 못하지만 산에 빚을 남긴다', 'free']);
  const k = yield* ask(P, `쓰러진 ${sp.s}`, `${i.J(sp.s, '이가')} 거친 숨을 몰아쉬며 나를 본다. ${pk(P, ['눈빛이 사람 같다.', '더 덤빌 힘은 없어 보인다.', '피가 흙을 적신다.'])}`, opts.map(o => [o[0], o[1]]), 'big');
  const o = opts[k]; S.path.push('e:' + o[2]); S_('face', o[2]);
  if (o[2] === 'kill') {
    say(P, fill(P, sp.kill, S.c), 'big'); P.align = Math.max(-100, P.align - (sp.bond >= 50 ? 3 : 1)); i.addFame(P, 150 + sp.lv[1] * 40);
    if (S.promise && S.guardN) { S.guardN.bond = (S.guardN.bond || 0) - 40; S.guardN.rels = (S.guardN.rels || []).concat(['원수']); say(P, `산을 내려오는 길, 등 뒤에서 ${(S.guardN.name) + '의'} 목소리가 바람에 실려 왔다. "약속을 어겼구나."`.replace(/의$/, '의'), 'ng'); if (S.guardN.fid) i.repAdd(P, S.guardN.fid, -10); }
    if (S.trespass && S.c.f) { const f = (G.FACTIONS || []).find(x => x.n === S.c.f); if (f) i.repAdd(P, f.id, -6); }
    for (const g of gainsOf(P, sp, R(P) < 0.4 ? 2 : 1)) { yield* useGain(P, S, g); if (!P.alive) return { end: '죽음' }; }
    if (sp.cub && !(P.pal && P.pal.alive) && R(P) < 0.6) yield* cubScene(P, S, true);
    return { got: true, end: '획득' };
  }
  if (o[2] === 'tame') {
    const r = ck(P, '성품', 62 - sp.bond / 2 - S.bondK, '영물 길들이기 짐승');
    if (r.ok) { makePal(P, sp, false, '길들임'); say(P, `손을 내밀었다. ${i.J(sp.s, '이가')} 한참을 망설이다 이마를 내 손바닥에 댔다. 그날부터 ${i.J(P.pal.nick, '이가')} 내 뒤를 따랐다.`, 'big'); P.align = Math.min(100, P.align + 2); return { got: true, end: '길들임' }; }
    say(P, `손을 뻗자 ${i.J(sp.s, '이가')} 마지막 힘으로 몸을 비틀어 달아났다.`, 'ng'); return { end: '놓침' };
  }
  say(P, fill(P, sp.free, S.c), 'ok'); P.align = Math.min(100, P.align + 3); S_('freed');
  (P.flags.bFreed = P.flags.bFreed || []).push({ sp: sp.id, y: P.year, done: false });
  if (S.guardN) { S.guardN.bond = (S.guardN.bond || 0) + 20; }
  if (sp.cub && !(P.pal && P.pal.alive) && R(P) < 0.35) yield* cubScene(P, S, false);
  return { got: true, end: '놓아줌' };
}
function* cubScene(P, S, killed) {
  const i = I(), sp = S.sp;
  const k = yield* ask(P, '굴 안의 울음', killed ? `굴 안쪽에서 가는 울음이 들렸다. 손바닥만 한 ${sp.s} 새끼가 어미 냄새를 찾아 기어 나왔다.` : `${i.J(sp.s, '이가')} 떠난 자리에 새끼 하나가 남아 낑낑댔다. 어미가 두고 간 것인지 놓친 것인지 모르겠다.`, [['품에 안아 거둔다', '키우면 따를 것 같다'], ['산에 두고 간다', ''], ...(killed ? [['약재상에 판다', `${i.money(80)}쯤. 마음이 편치 않을 것 같다`]] : [])]);
  if (k === 0) { makePal(P, sp, true, '새끼를 거둠'); say(P, `새끼를 품에 넣었다. 가는 숨이 가슴에 닿았다. 이름을 ${i.J(P.pal.nick, '이라')} 지었다.`.replace('이라', '이라'), 'bond'); S.path.push('cub'); S_('face', 'cub'); }
  else if (k === 2) { P.wealth += 80; P.align = Math.max(-100, P.align - 4); say(P, '새끼를 바구니에 넣어 약재상에 넘겼다. 우는 소리가 오래 귀에 남았다.', 'ng'); }
  else say(P, '새끼를 바위 그늘에 두고 돌아섰다.', 'muted');
}
function* commune(P, S) {
  const i = I(), sp = S.sp, dc = 75 - sp.bond / 2 - S.bondK - (i.hasTrait(P, '짐승의 말') ? 15 : 0) - (S.info ? 5 : 0);
  const r = ck(P, '성품', dc, '영물 길들이기 짐승');
  if (!r.ok) {
    if (sp.fierce >= 50) { say(P, `${i.J(sp.s, '이가')} 털을 곤두세우고 덤벼들었다. 칼을 다시 쥘 수밖에 없었다.`, 'ng'); S.mul *= 0.8; return yield* fightBeast(P, S); }
    say(P, `${i.J(sp.s, '은는')} 끝내 마음을 열지 않고 사라졌다.`, 'ng'); return { end: '놓침' };
  }
  const opts = [['곁에서 그 기운을 나눠 받는다', '맑은 기운이 몸에 든다'], ['그냥 보낸다', '산에 빚을 남긴다']];
  if (sp.tame && !(P.pal && P.pal.alive)) opts.unshift(['함께 가자 한다', '따라오면 영수 동반자가 된다']);
  const k = yield* ask(P, `${sp.s}과 마주 앉아`.replace(`${sp.s}과`, i.J(sp.s, '과와')), `${i.J(sp.s, '이가')} 경계를 풀었다. ${pk(P, ['코끝으로 내 손을 건드린다.', '내 곁에 앉아 같은 쪽을 본다.', '머리를 낮추고 숨을 고른다.'])} 칼을 내려놓은 손이 떨렸다.`, opts, 'big');
  const t = opts[k][0]; S.path.push('c:' + k); S_('face', 'commune');
  if (/함께/.test(t)) { if (ck(P, '성품', 50 - S.bondK, '영물 길들이기 짐승').ok) { makePal(P, sp, false, '교감'); say(P, `일어서 걷자 ${i.J(sp.s, '이가')} 따라왔다. 돌아보면 멈추고, 걸으면 따라왔다.`, 'big'); return { got: true, end: '길들임' }; } say(P, `${i.J(sp.s, '은는')} 산의 경계에서 멈춰 섰다. 더는 따라오지 않았다.`, 'muted'); return { got: true, end: '교감' }; }
  if (/나눠/.test(t)) { yield* i.applyFx(P, ['qi+15']); if (!i.hasTrait(P, '짐승이 따름') && R(P) < 0.5) yield* i.applyFx(P, ['trait:짐승이 따름']); say(P, '그 숨결에서 맑은 기운이 흘러들었다. 산을 내려오는 발이 가벼웠다.', 'ok'); P.align = Math.min(100, P.align + 2); return { got: true, end: '교감' }; }
  P.align = Math.min(100, P.align + 3); (P.flags.bFreed = P.flags.bFreed || []).push({ sp: sp.id, y: P.year, done: false }); S_('freed'); say(P, fill(P, sp.free, S.c), 'ok'); return { got: true, end: '놓아줌' };
}
// 영초·영천
function* herbFace(P, S) {
  const i = I(), sp = S.sp, sea = SEA(P.month || 1), inSea = sp.sea.includes(sea);
  const ways = HWAY.filter(w => !w.need || w.need(P, S));
  const look = fill(P, sp.look, S.c);
  const pre = S.rivalFirst ? `발자국이 어지럽다. ${S.rv ? (S.rv.npc.name) + '의' : '남의'} 패가 먼저 다녀간 흔적이다. ` : '';
  const k = yield* ask(P, sp.s, pre + look + (inSea ? '' : ' 아직 제철이 아니다. 기운이 덜 찼다.'), ways.map(w => { const c = typeof w.c === 'function' ? w.c(sp) : w.c; return [typeof w.t === 'function' ? w.t(sp) : w.t, c ? hint(P, c, w.dc, '') : '서두르면 약기가 상할 것 같다']; }), 'big', true);
  const W = ways[k]; S.path.push('h:' + W.k); S_('way', 'h:' + W.k);
  let q = (inSea ? 0 : -10) + S.info * 5;
  const c = typeof W.c === 'function' ? W.c(sp) : W.c;
  if (c) { const r = ck(P, c, W.dc); q += r.ok ? W.mul[0] : W.mul[1]; say(P, fill(P, r.ok ? W.ok : W.bad, S.c), r.ok ? 'ok' : 'ng'); } else say(P, W.ok, 'act');
  if (W.k === 'wait' && !inSea) q += 8;
  // 지키는 짐승
  if (sp.keeper && !W.skipKeeper && R(P) < 0.5 && G.BEASTS[sp.keeper]) {
    const ks = Object.assign({ id: sp.keeper }, G.BEASTS[sp.keeper]);
    S.path.push('keeper:' + ks.id); S_('way', 'keeper');
    const kk = yield* ask(P, `${ks.s}이 지킨다`.replace(`${ks.s}이`, i.J(ks.s, '이가')), `${fill(P, ks.look, { s: ks.s, b: ks.n }).replace(/^!\s*/, '')} ${i.J(sp.s, '은는')} 그 등 뒤에 있다.`, [['맞서 물리친다', '목숨이 걸릴 수 있다'], ['반만 캐고 물러난다', '약기는 덜하지만 다치지 않는다'], ['물러난다', '']], 'big');
    if (kk === 2) { say(P, `${i.J(ks.s, '이가')} 지키는 것을 두고 물러났다.`, 'muted'); return { end: '물러남' }; }
    if (kk === 1) { q -= 15; say(P, `손을 뻗어 닿는 데까지만 거두고 물러났다. ${i.J(ks.s, '은는')} 쫓아오지 않았다.`, 'muted'); }
    else { const S2 = Object.assign({}, S, { sp: ks, id: ks.id, mul: S.mul }); const n = beastNpc(P, ks); const r = yield* i.fight(P, n, { lethal: ks.fierce >= 60, noGap: true, noScene: true, pMul: S.mul }); if (!P.alive) return { end: '죽음' }; void S2; if (!r.win) { say(P, `${(ks.s) + '에게'} 밀려 벼랑 아래로 굴렀다. ${i.J(sp.s, '은는')} 끝내 손에 넣지 못했다.`.replace('에게', '에게'), 'ng'); if (P.hurt < 1) i.hurtMe(P, 1, { kind: '외상', why: `${ks.s}에게 밀려 굴러` }); return { end: '놓침' }; } say(P, `${i.J(ks.s, '이가')} 피를 흘리며 물러났다.`, 'ok'); i.addFame(P, 100); }
  }
  if (S.rivalFirst && R(P) < 0.5) { say(P, `남이 먼저 거둬 가고 남은 것은 부스러기뿐이었다.`, 'ng'); q -= 20; }
  if (q <= -18) { say(P, pk(P, ['뿌리가 손안에서 부스러졌다. 약기가 다 빠져나갔다.', '꽃잎이 손의 온기에 시들어 물이 되었다.', '발을 헛디뎌 쥐었던 것을 벼랑 아래로 놓쳤다.']), 'ng'); return { end: '망침' }; }
  let gives = sp.gives.map(g => g[0]);
  if (q < 0) gives = gives.map(g => g === '영약:극품' ? '영약:상품' : g === '영약:상품' ? '영약:중품' : g);
  const main = wpick(P, gives.filter(g => g !== '씨앗'), g => (sp.gives.find(x => x[0] === g) || [0, 3])[1]) || gives[0];
  yield* useGain(P, S, main);
  if (gives.includes('씨앗') && !P.flags.bSeed && R(P) < 0.5) yield* useGain(P, S, '씨앗');
  i.addFame(P, 60);
  return { got: true, end: q >= 10 ? '온전히 얻음' : '얻음' };
}

// ---------- 해마다 ----------
B.year = function* (P) {
  const i = I(); if (!G.BEASTS) return;
  if (!P.flags.bLife) { P.flags.bLife = 1; S_('lives'); }
  if (P.pal && P.pal.alive) { yield* palYear(P); if (!P.alive) return; }
  // 놓아준 영물의 보은
  const fr = (P.flags.bFreed || []).find(x => !x.done && P.year - x.y >= 2);
  if (fr && R(P) < 0.15 && P.age >= 15) { fr.done = true; yield* repay(P, fr); if (!P.alive) return; }
  // 심어 둔 씨앗
  if (P.flags.bSeed && P.year >= P.flags.bSeed.y) { const s = P.flags.bSeed; P.flags.bSeed = null; const ok = R(P) < 0.6; if (ok) { (P.pills = P.pills || []).push({ g: '중품', from: `몇 해 전 심은 ${s.n}`, y: P.year, n: `손수 기른 ${s.n}` }); say(P, `몇 해 전 응달에 묻어 둔 ${s.n} 씨에서 싹이 올라 제법 굵어졌다. 한 뿌리를 거두어 말렸다.`, 'ok'); } else say(P, `몇 해 전 묻어 둔 ${s.n} 씨는 끝내 싹을 틔우지 못했다. 맞는 땅이 아니었다.`, 'muted'); }
  if (P.flags.warmJade && R(P) < 0.5) yield* i.applyFx(P, ['qi+3']);
  if (P.age < 15 || P.captivity || P.jail || P.closed || P.flags.quiet || (P.chain && !P.chain.paused)) return;
  // 세력 쟁탈
  const lastC = P.flags.bContY ?? -99;
  if (P.age >= 18 && P.year - lastC >= 6) {
    const C = i.commandOf && i.commandOf(P), mem = P.member && !['객경', '속가'].includes(P.member.kind);
    const p = (C ? 0.07 : mem ? 0.05 : 0.03) * (1 + 0.15 * (i.stageOf ? i.stageOf(P.fame) : 0));
    if (R(P) < p) { P.flags.bContY = P.year; yield* B.contest(P, {}); return; }
  }
  // 개인 사냥
  const lastH = P.flags.bHuntY ?? -99; if (P.year - lastH < 2) return;
  const bound = i.orgBound && i.orgBound(P);
  let p = 0.05; if (P.plan === '강호 유람') p *= 1.8; if (P.career === 'herb' || P.career === 'hunter' || P.career === 'doctor') p *= 1.8; if (i.isHead && i.isHead(P)) p *= 0.4;
  if (R(P) >= p) return;
  const src = wpick(P, Object.keys(G.BEAST_SRC), k => k === 'errand' ? (P.member && !['객경'].includes(P.member.kind) && P.member.rank <= 3 && P.realm < 4 && !(i.isHead && i.isHead(P)) ? 3 : 0) /* 2026-12-07: 절정 이상·수장에게 사문의 심부름은 오지 않는다(check_fit_events) */ : bound ? 0 : k === 'plea' ? (P.realm >= 1 ? 2 : 0.3) : k === 'healer' ? 1.2 : k === 'hunter' ? 1.2 : 1.5);
  if (bound && src !== 'errand') return;
  P.flags.bHuntY = P.year;
  yield* B.hunt(P, { src });
};
B.rumor = function* (P, r) { // engine/life.js rumorHear: 영물·천년 영초 소문
  P.flags.bHuntY = P.year;
  yield* B.hunt(P, { src: 'rumor', place: r.place, cls: r.kind === '천년 영초' ? ['초', '천'] : ['수', '조', '독'] });
};
function* repay(P, fr) {
  const i = I(), sp = G.BEASTS[fr.sp]; if (!sp) return; S_('repay');
  const kind = pk(P, ['save', 'herb', 'guide']);
  if (kind === 'save') { say(P, `${placeT(P, P.place)}의 밤길에서 복면인들에게 둘러싸였다. 칼이 막 들어오려는 순간 숲에서 무언가 뛰쳐나왔다. ${P.year - fr.y}년 전 놓아준 ${sp.s}이었다. 복면인들이 비명을 지르며 흩어졌다. ${i.J(sp.s, '은는')} 나를 한 번 돌아보고 어둠 속으로 사라졌다.`, 'big'); i.addFame(P, 50); }
  else if (kind === 'herb') { say(P, `새벽에 문을 여니 문턱에 흙 묻은 뿌리 하나가 놓여 있었다. 마당에 ${sp.cls === '조' ? '흰 깃' : '커다란 발자국'}이 찍혀 있었다. 예전에 놓아준 ${sp.s}의 것이었다.`, 'big'); (P.pills = P.pills || []).push({ g: '상품', from: `${sp.s}이 두고 간 것`, y: P.year, n: '산의 답례' }); }
  else { say(P, `산길에서 길을 잃은 날, ${i.J(sp.s, '이가')} 앞에 나타나 걸음을 맞췄다. 따라가니 맑은 샘이 솟는 바위 굴이었다. 그곳에서 사흘을 운기했다.`, 'big'); i.surge(P, { prog: 25 }); yield* i.applyFx(P, ['qi+10']); }
  P.events.push(`${P.age}세에 예전에 놓아준 ${sp.s}에게 은혜를 입었다`); i.addAch(P, '산의 답례');
}
function* palYear(P) {
  const i = I(), p = P.pal, age = P.year - p.born;
  p.bond = Math.min(100, p.bond + 4 + (P.R() < 0.3 ? 4 : 0));
  // 자람
  const nextAt = [2, 4, 9][p.lv]; if (p.lv < 3 && age >= nextAt && (p.lv < 2 || p.bond >= 60)) { p.lv++; say(P, [`${i.J(p.nick, '이가')} 다 자랐다. 이제 먹이를 스스로 잡는다.`, `${i.J(p.nick, '이가')} 한창때다. 낯선 기척을 나보다 먼저 안다.`, `${p.nick}의 눈빛이 달라졌다. 영기가 오른 짐승은 사람 말을 알아듣는 것 같다.`][p.lv - 1], 'bond'); }
  // 늙음
  if (age >= p.life) { p.alive = false; p.died = P.year; S_('palDie'); say(P, `${i.J(p.nick, '이가')} 늙었다. 어느 겨울 아침, 늘 자던 자리에서 일어나지 않았다. 양지바른 언덕에 묻어 주었다.`, 'ng'); P.events.push(`${P.age}세에 ${p.n}을 묻었다`.replace(`${p.n}을`, i.J(p.n, '을를'))); return; }
  // 싸움 많은 해에 다침·죽음
  if (P.fightY === P.year && P.R() < 0.04 && p.lv >= 1) {
    const k = yield* ask(P, p.nick, `싸움 끝에 돌아보니 ${i.J(p.nick, '이가')} 피를 흘리며 쓰러져 있었다. 나를 막아서다 칼을 받은 것이다. 숨이 가늘다.`, [['밤새 상처를 꿰매고 지킨다', hint(P, '정교', 50, '')], ['의원을 찾아 업고 달린다', `${i.money(30)}`], ['편히 보내 준다', '']], 'ng');
    const ok = k === 0 ? ck(P, '정교', 50).ok : k === 1 ? (P.wealth >= 30 ? (P.wealth -= 30, P.R() < 0.75) : P.R() < 0.4) : false;
    if (ok) { p.bond = Math.min(100, p.bond + 15); say(P, `사흘 뒤 ${i.J(p.nick, '이가')} 눈을 떴다. 내 손을 핥았다.`, 'ok'); }
    else { p.alive = false; p.died = P.year; S_('palDie'); say(P, `${i.J(p.nick, '은는')} 새벽에 숨을 거두었다. 나를 지키다 간 목숨이었다. 그 자리에 돌을 쌓아 주었다.`, 'ng'); P.events.push(`${P.age}세에 나를 지키다 죽은 ${p.n}을 묻었다`.replace(`${p.n}을`, i.J(p.n, '을를'))); }
    return;
  }
  // 경계·추적·작은 일
  if (p.lv >= 1 && P.R() < 0.35) {
    const ev = pk(P, ['warn', 'hunt', 'odd']);
    if (ev === 'warn') { say(P, pk(P, [`한밤중 ${i.J(p.nick, '이가')} 낮게 으르렁거렸다. 창밖에 그림자 둘이 서 있다가 물러갔다.`, `객잔 마당에서 ${i.J(p.nick, '이가')} 낯선 사내의 소매를 물고 늘어졌다. 소매 속에서 독침 통이 떨어졌다.`]), 'ok'); i.addFame(P, 10); }
    else if (ev === 'hunt') { const v = 5 + Math.floor(P.R() * 15); P.wealth += v; say(P, `${i.J(p.nick, '이가')} 산에서 ${p.cls === '조' ? '꿩을 채어' : '노루를 몰아'} 왔다. 장에 내다 팔아 ${i.money(v)}을 벌었다.`, 'muted'); }
    else say(P, pk(P, [`장터 아이들이 ${i.J(p.nick, '을를')} 구경하러 몰려들었다. 한 아이가 겁도 없이 쓰다듬었다.`, `${i.J(p.nick, '이가')} 며칠 사라졌다가 돌아왔다. 털에 도꼬마리가 잔뜩 붙어 있었다.`, `관아 포졸이 ${i.J(p.nick, '을를')} 보고 기겁했다. 사람을 해치지 않는다고 한참을 일러야 했다.`]), 'muted');
  }
}

// ---------- 세력 쟁탈 ----------
const FT = { 정: '정파', 사: '사파', 마: '마교', 관: '관부', 중: '중립', 암: '암흑가' };
function powOf(P, f) { const w = P.world && P.world.F && P.world.F[f.id]; const k = w && w.target ? clamp(w.pow / Math.max(1, w.target), 0.5, 1.6) : 1; return (0.6 + (f.prestige || 1) * 0.5) * k * (0.85 + R(P) * 0.3); }
B.contest = function* (P, o = {}) {
  const i = I(); if (!G.BEAST_PRIZES) return;
  const prize = Object.assign({}, pk(P, G.BEAST_PRIZES));
  const pl = Object.entries(G.PLACES2).filter(([, p]) => ['산', '특수'].includes(p.t)); const near = i.placesInRange ? i.placesInRange(P, ['산', '특수'], 2) : [];
  const place = (near.length ? pk(P, near) : pk(P, pl))[0];
  const c = { p: placeT(P, place) };
  const C = i.commandOf && i.commandOf(P), mem = P.member && !['객경', '속가'].includes(P.member.kind) ? P.member : null;
  const mode = C ? 'head' : mem ? 'member' : 'solo';
  // 참가 세력
  const alive = (G.FACTIONS || []).filter(f => i.factionAlive(P, f.id) && (f.prestige || 0) >= 1 && f.t !== '관' && (!C || f.id !== C.wid) && (!mem || f.id !== mem.fid));
  if (alive.length < 3) return;
  const fs = []; const want = ['정', R(P) < 0.5 ? '사' : '마'];
  for (const t of want) { const l = alive.filter(f => f.t === t && !fs.includes(f)); if (l.length) fs.push(wpick(P, l, f => f.prestige || 1)); }
  while (fs.length < 3 + (R(P) < 0.4 ? 1 : 0)) { const l = alive.filter(f => !fs.includes(f)); if (!l.length) break; fs.push(wpick(P, l, f => (f.prestige || 1) ** 1.5)); }
  const gov = R(P) < 0.4 ? ((G.FACTIONS || []).find(f => f.t === '관' && i.factionAlive(P, f.id)) || null) : null;
  const T = { prize, place, mode, c, side: [], foes: fs.map(f => ({ f, s: powOf(P, f), out: false, ally: false })), me: 1, gov, log: [] };
  const myName = C ? C.name : mem ? i.facDef(mem.fid).n : '나';
  T.me = mode === 'head' ? 1 + (C.tier || 1) * 0.35 + P.realm * 0.2 : mode === 'member' ? powOf(P, i.facDef(mem.fid)) + (mem.rank || 0) * 0.05 + P.realm * 0.05 : 0.25 + P.realm * 0.2;
  S_('contest'); S_('cPrize', prize.k); S_('cMode', mode);
  const banner = fs.map(x => `${x.n}(${FT[x.t] || x.t})`).join(', ');
  const intro = `${fill(P, prize.s, c)} 소식이 퍼진 지 한 달 만에 ${banner}${mem || C ? `, 그리고 ${myName}` : ''}에서 사람을 보냈다는 말이 돌았다.${gov ? ` ${gov.n}도 군관을 보내 산을 봉하겠다고 했다.` : ''}`;
  let elder = null, opts;
  if (mode === 'head') opts = [['정예 고수들을 이끌고 직접 간다', '머릿수는 적어도 빠르다'], ['대(隊)를 크게 꾸려 보낸다', `군량과 은자가 든다(약 ${i.money(60)}). 힘으로 누른다`], ['이번에는 손대지 않는다', '']];
  else if (mode === 'member') { elder = i.makeNpc(P, '장로', [1, 2], { band: [Math.min(6, Math.max(3, P.realm + 1)), Math.min(6, Math.max(4, P.realm + 2))] }); Object.assign(elder, { org: myName, fid: mem.fid }); opts = [['원정대에 자원해 앞장선다', '공을 세울 기회다. 위험도 앞에 선다'], ['맡기는 일만 한다', '짐과 척후를 맡는다'], ['몸이 성치 않다 핑계로 빠진다', '사문의 눈이 곱지 않을 것 같다']]; }
  else opts = [['혼자 끼어든다', '세력 틈바구니에서 줍는다. 위험하다'], ['한 세력에 품을 판다', '삯을 받고 그들 편에서 싸운다'], ['흘려듣는다', '']];
  const k0 = yield* ask(P, `${prize.n} — 강호가 들썩이다`, intro + (elder ? ` 사문은 ${i.J(elder.name, '을를')} 원정대장으로 정했다.` : ''), opts, 'big', true);
  if (k0 === 2) { say(P, '이번 일에서 비켜섰다. 몇 달 뒤 결과가 들려왔다.', 'muted'); if (mode === 'member') P.merit = Math.max(0, (P.merit || 0) - 8); T.me = 0; resolveFar(P, T); S_('cEnd', '불참'); return; }
  let hire = null;
  if (mode === 'head') { if (k0 === 1) { const cost = Math.min(i.WAR ? 60 : 60, P.wealth + ((P.force && P.force.treasury) || 0)); if (LIFE.WAR && LIFE.WAR.pay) LIFE.WAR.pay(P, cost); else P.wealth = Math.max(0, P.wealth - cost); if (LIFE.WAR && LIFE.WAR.store) { const s = LIFE.WAR.store(P); s.식 = Math.max(0, s.식 - 20); } T.me *= 1.35; T.big = true; say(P, `수하 수십에 군량 수레를 붙여 보냈다. ${i.money(cost)}이 나갔다.`, 'act'); } else { T.me *= 1.1; T.elite = true; say(P, '가장 믿는 고수 몇만 데리고 밤길을 달렸다.', 'act'); } }
  else if (mode === 'member') { if (k0 === 0) { T.front = true; T.me *= 1.1; } }
  else if (k0 === 1) { hire = wpick(P, T.foes, x => x.s); hire.ally = true; T.hire = hire; T.me = hire.s * 0.5 + P.realm * 0.1; say(P, `${(hire.f.n) + '의'} 사람에게 이름을 대고 삯을 정했다. 일이 끝나면 은자 백 냥, 공을 세우면 몫을 더 준다고 했다.`.replace(/의$/, '의'), 'act'); }
  if (place !== P.place && i.moveTo) i.moveTo(P, place);
  // 1막: 산 아래
  const flags = fs.map(f => `「${f.n}」`).join(' ');
  if (gov) yield* govScene(P, T); if (!P.alive || T.quit) { yield* finish(P, T); return; }
  // 2막: 둘을 고른다
  const POOL = [['ally', 2], ['ambush', 2], ['trap', T.prize.k === 'ruin' || T.prize.k === 'weapon' ? 3 : 0.5], ['rampage', T.prize.k === 'beast' || T.prize.k === 'herb' ? 3 : 0.4], ['spy', mode === 'solo' ? 0.3 : 1.2], ['talk', 1.2], ['rival', 1.5]];
  const evs = []; while (evs.length < 2) { const e = wpick(P, POOL.filter(x => !evs.includes(x[0])), x => x[1])[0]; evs.push(e); }
  if (T.ally && !evs.includes('betray') && R(P) < 0.5) evs.push('betray');
  say(P, `${c.p} 아래 객잔마다 깃발이 꽂혔다. ${flags}. 서로 눈을 피하지 않았다.`, 'path');
  for (const e of evs) { S_('cEv', e); T.log.push(e); yield* EVS[e](P, T); if (!P.alive || T.quit || T.done) break; if (e === 'ally' && T.ally && !evs.includes('betray') && R(P) < 0.45) { evs.push('betray'); } }
  if (!P.alive) { yield* finish(P, T); return; }
  if (!T.done && !T.quit) yield* finale(P, T);
  { yield* finish(P, T); return; }
};
function* govScene(P, T) {
  const i = I(), g = T.gov;
  const k = yield* ask(P, '관부의 금령', `산 어귀에 관병이 목책을 세웠다. 방이 붙었다. 「${T.prize.n}은 나라의 것이다. 사사로이 산에 드는 자는 목을 벤다.」 ${(g.n) + '의'} 군관이 말 위에서 내려다보았다.`.replace(/의$/, '의').replace(`${T.prize.n}은`, i.J(T.prize.n, '은는')), [['군관에게 예물을 바친다', `${i.money(40)}. 눈감아 줄 것 같다`], ['밤에 목책을 넘는다', hint(P, '순발', 55, '들키면 관부와 척진다')], ['관부와 손잡고 나눈다', hint(P, '성품', 55, '관부가 큰 몫을 가져간다')], ['금령을 따르고 물러난다', '관부의 신임을 얻는다']], 'path');
  T.log.push('gov:' + k); S_('cEv', 'gov' + k);
  if (k === 0) { P.wealth = Math.max(0, P.wealth - 40); say(P, '군관이 은자 주머니를 소매에 넣고 고개를 돌렸다.', 'ok'); }
  else if (k === 1) { if (ck(P, '순발', 55).ok) say(P, '횃불이 바뀌는 틈에 목책을 넘었다.', 'ok'); else { say(P, '관병에게 들켰다. 칼을 뽑고 뚫고 지나갔다. 관부 문서에 내 이름이 올랐다.', 'ng'); i.repAdd(P, g.id, -12); i.hurtMe(P, 1, { kind: '외상', why: '관병의 창에 찔려' }); } }
  else if (k === 2) { if (ck(P, '성품', 55).ok) { T.govAlly = true; T.me *= 1.25; say(P, '군관이 손을 내밀었다. "얻으면 셋에 둘은 나라에 바친다. 대신 관병이 길을 터 주지."', 'ok'); i.repAdd(P, g.id, 6); } else say(P, '군관은 코웃음을 쳤다. "백성 주제에."', 'ng'); }
  else { i.repAdd(P, g.id, 8); say(P, '물러났다. 군관이 고개를 끄덕였다. 다른 세력들은 목책을 넘어 산으로 들었다.', 'muted'); T.quit = true; T.result = 'quit'; }
}
const EVS = {
  *ally(P, T) {
    const i = I(), live = T.foes.filter(x => !x.out && !x.ally); if (!live.length) return;
    const f = wpick(P, live, x => (i.sideOk && i.sideOk(P, x.f) ? 3 : 1) * x.s);
    const k = yield* ask(P, '임시 동맹', `${(f.f.n) + '의'} 사자가 밤에 찾아왔다. "저들끼리 다 먹게 둘 수는 없지 않소. 끝날 때까지만 손을 잡읍시다. 얻은 것은 공을 따져 나눕시다."`.replace(/의$/, '의'), [['손을 잡는다', '힘이 붙지만 등을 맡긴다'], ['받는 척하고 때를 본다', hint(P, '지략', 55, '마지막에 저들 몫까지 노린다')], ['거절한다', '']], 'path');
    if (k === 2) { say(P, '사자를 돌려보냈다.', 'muted'); return; }
    f.ally = true; T.ally = f; T.me += f.s * 0.5; if (k === 1) T.feign = true;
    say(P, k === 1 ? `잔을 부딪쳤다. 속으로는 마지막 날을 셈하고 있었다.` : `${i.J(f.f.n, '과와')} 손을 잡았다.`, 'ok');
  },
  *betray(P, T) {
    const i = I(), f = T.ally; if (!f || f.out) return;
    if (T.feign) { const k = yield* ask(P, '마지막 날 밤', `${(f.f.n) + '의'} 사람들이 술에 취해 잠들었다. 지금 치면 저들 몫까지 내 것이 된다.`.replace(/의$/, '의'), [['친다', '강호에 배신자라는 말이 돈다'], ['약속대로 간다', '']], 'ng');
      if (k === 0) { f.out = true; f.ally = false; T.me += f.s * 0.3; P.align = Math.max(-100, P.align - 6); i.repAdd(P, f.f.id, -20); say(P, `새벽에 ${(f.f.n) + '의'} 진을 덮쳤다. 그들은 칼을 쥐기도 전에 흩어졌다.`.replace(/의 진/, '의 진'), 'ng'); T.log.push('iBetray'); }
      else { T.feign = false; say(P, '칼을 거두었다. 동맹은 동맹이었다.', 'muted'); }
      return; }
    const r = ck(P, '수읽기', 58, '배신 간파');
    if (r.ok) { say(P, `${(f.f.n) + '의'} 사람들이 밤중에 칼을 갈았다. 미리 알아채고 진을 옮겼다. 새벽에 텅 빈 막사를 친 그들이 오히려 다른 세력의 매복에 걸렸다.`.replace(/의 사람/, '의 사람'), 'ok'); f.out = true; f.ally = false; T.me -= f.s * 0.2; i.repAdd(P, f.f.id, -10); }
    else { say(P, `동맹이라던 ${i.J(f.f.n, '이가')} 새벽에 등 뒤를 쳤다. 사람이 상하고 짐이 불탔다.`, 'ng'); f.ally = false; T.me = Math.max(0.2, T.me - f.s * 0.8); if (T.mode !== 'solo' || R(P) < 0.5) i.hurtMe(P, 1, { kind: '외상', why: '동맹의 배신에' }); i.repAdd(P, f.f.id, -15); }
  },
  *ambush(P, T) {
    const i = I(), live = T.foes.filter(x => !x.out && !x.ally); if (!live.length) return;
    const f = pk(P, live), r = ck(P, '수읽기', 55 - (palOn(P) ? 12 : 0), '기습 간파');
    const pre = r.ok ? (palOn(P) ? `${i.J(P.pal.nick, '이가')} 낮게 으르렁거렸다. ` : '') + `숲이 너무 조용하다. ${(f.f.n) + '의'} 사람들이 길목에 숨어 있다.`.replace(/의 사람/, '의 사람') : `밤중에 화살이 막사를 뚫었다. ${(f.f.n) + '의'} 야습이다.`.replace(/의 야습/, '의 야습');
    const opts = r.ok ? [['거꾸로 덮친다', '먼저 알았으니 기세가 우리 쪽이다'], ['돌아간다', '싸움을 피하고 시간을 잃는다']] : [['맞서 싸운다', '어둠 속 난전이다'], ['물러나 피해를 줄인다', '힘이 꺾인다']];
    const k = yield* ask(P, '야습', pre, opts, 'ng');
    if (k === 1) { T.me *= r.ok ? 0.95 : 0.8; say(P, r.ok ? '먼 길로 돌았다. 하루를 잃었다.' : '어둠 속에서 짐을 버리고 물러났다.', 'muted'); return; }
    const n = i.makeNpc(P, `${f.f.n}의 고수`, [0, 1]); Object.assign(n, { org: f.f.n, fid: f.f.id });
    const fr = yield* i.fight(P, n, { noScene: true, pMul: r.ok ? 1.3 : 0.9 }); if (!P.alive) return;
    if (fr.win) { f.s *= 0.6; T.me *= 1.1; say(P, `${i.J(n.name, '이가')} 쓰러지자 ${(f.f.n) + '의'} 사람들이 흩어졌다.`.replace(/의 사람/, '의 사람'), 'ok'); i.repAdd(P, f.f.id, -5); i.addFame(P, 60); if (f.s < 0.5) f.out = true; }
    else { T.me *= 0.75; say(P, `${(n.name) + '의'} 칼에 밀렸다. 사람이 상했다.`.replace(/의 칼/, '의 칼'), 'ng'); }
  },
  *trap(P, T) {
    const i = I(), ruin = T.prize.k === 'ruin';
    const k = yield* ask(P, ruin ? '돌문의 기관' : '골짜기의 진', ruin ? '돌문 안 복도 바닥에 팔괘가 새겨져 있다. 앞서 들어간 자들의 해골이 세 칸마다 누워 있다.' : '골짜기 입구에 돌무더기가 아홉 개 서 있다. 들어간 사람이 같은 자리로 되돌아 나온다. 진법이다.', [['옛 글과 괘를 읽고 푼다', hint(P, '학식', 58, '')], ['남이 먼저 밟게 두고 뒤따른다', hint(P, '지략', 50, '늦어진다')], ['힘으로 부수고 들어간다', '다칠 것 같다']], 'path');
    if (k === 0) { if (ck(P, '학식', 58).ok) { T.me *= 1.35; say(P, '괘의 순서대로 디뎠다. 바닥 밑에서 쇠 굴러가는 소리가 났지만 아무 일도 없었다. 가장 먼저 안쪽에 닿았다.', 'ok'); } else { i.hurtMe(P, 1, { kind: '외상', why: '기관의 쇠살에 맞아' }); T.me *= 0.85; say(P, '셋째 칸에서 벽이 열리며 쇠살이 쏟아졌다.', 'ng'); } }
    else if (k === 1) { if (ck(P, '지략', 50).ok) { T.me *= 1.1; const f = T.foes.find(x => !x.out && !x.ally); if (f) { f.s *= 0.7; say(P, `${(f.f.n) + '의'} 사람들이 먼저 들어가 기관을 다 밟아 주었다. 그 뒤를 따랐다.`.replace(/의 사람/, '의 사람'), 'ok'); } } else { T.me *= 0.9; say(P, '기다리는 사이 남들이 길을 다 찾아 들어갔다.', 'ng'); } }
    else { if (P.realm >= 4 || P.R() < 0.4) { T.me *= 1.15; say(P, '돌문을 장력으로 부수었다. 먼지가 가라앉기 전에 들어섰다.', 'ok'); } else { i.hurtMe(P, 1, { kind: '내상', why: '진의 반동에' }); T.me *= 0.85; say(P, '진의 반동이 가슴을 쳤다. 피를 한 모금 토했다.', 'ng'); } }
  },
  *rampage(P, T) {
    const i = I(), id = T.prize.k === 'beast' ? 'qilin' : pk(P, ['ape', 'snake']), sp = Object.assign({ id }, G.BEASTS[id]);
    const k = yield* ask(P, `${sp.s}의 난동`, `${fill(P, sp.look, { s: sp.s, b: sp.n }).replace(/^!\s*/, '')} 앞서 다가간 세력의 무사 넷이 한꺼번에 나가떨어졌다. 모두가 물러섰다.`, [['나서서 막는다', '이름이 나고 판이 내 쪽으로 기운다. 목숨이 걸린다'], ['저 짐승을 다른 진 쪽으로 몬다', hint(P, '지략', 58, '남이 다친다')], ['숨어서 지켜본다', '']], 'big');
    if (k === 0) { const r = yield* i.fight(P, beastNpc(P, sp), { lethal: true, noGap: true, noScene: true }); if (!P.alive) return; if (r.win) { T.me *= 1.5; i.addFame(P, 300); say(P, `${i.J(sp.s, '이가')} 물러섰다. 모든 깃발 아래에서 내 이름이 오르내렸다.`, 'big'); if (T.prize.k === 'beast') { T.done = true; T.result = 'me'; } } else { T.me *= 0.7; say(P, `${(sp.s) + '에게'} 튕겨 나갔다. 일어나지 못했다.`.replace('에게', '에게'), 'ng'); if (P.hurt < 1) i.hurtMe(P, 1, { kind: '외상', why: `${sp.s}에게` }); } }
    else if (k === 1) { if (ck(P, '지략', 58).ok) { const f = T.foes.find(x => !x.out && !x.ally); if (f) { f.s *= 0.5; say(P, `불붙은 수레를 굴려 ${i.J(sp.s, '을를')} ${(f.f.n) + '의'} 진 쪽으로 몰았다. 그쪽에서 비명이 올랐다.`.replace(/의 진/, '의 진'), 'ok'); P.align = Math.max(-100, P.align - 2); } } else { T.me *= 0.85; say(P, `${i.J(sp.s, '이가')} 오히려 이쪽으로 달려왔다.`, 'ng'); } }
    else { say(P, '바위 뒤에서 숨을 죽였다. 센 세력들이 먼저 짐승과 부딪혀 힘을 뺐다.', 'muted'); for (const f of T.foes) f.s *= 0.85; }
  },
  *spy(P, T) {
    const i = I();
    const k = yield* ask(P, '진 안의 첩자', '우리 쪽 움직임이 번번이 새어 나간다. 짐꾼 하나가 밤마다 자리를 비운다는 말이 들렸다.', [['몰래 뒤를 밟는다', hint(P, '수읽기', 55, '')], ['거짓 계획을 흘린다', hint(P, '지략', 60, '저쪽을 거꾸로 속인다')], ['못 들은 척한다', '']], 'path');
    if (k === 2) { T.me *= 0.9; say(P, '덮어 두었다. 다음 날 길목마다 남의 사람이 먼저 서 있었다.', 'ng'); return; }
    const r = ck(P, k === 0 ? '수읽기' : '지략', k === 0 ? 55 : 60);
    if (r.ok) { T.me *= k === 1 ? 1.3 : 1.15; const f = T.foes.find(x => !x.out && !x.ally); if (k === 1 && f) f.s *= 0.75; say(P, k === 0 ? '짐꾼이 숲에서 남의 깃발을 단 자에게 쪽지를 건네는 것을 잡았다.' : `거짓 계획을 흘렸다. ${f ? i.J(f.f.n, '이가') : '저쪽이'} 엉뚱한 골짜기에 사람을 깔았다.`, 'ok'); }
    else say(P, '첩자는 눈치채고 달아났다.', 'ng');
  },
  *talk(P, T) {
    const i = I(), live = T.foes.filter(x => !x.out); if (live.length < 1) return;
    const k = yield* ask(P, '나눠 갖자는 자리', `${i.J(pk(P, live).f.n, '이가')} 각 세력의 우두머리를 산마루 정자로 불렀다. "칼부림으로 다 죽느니, 나눕시다." 정자에 탁자가 놓였다.`, [['몫을 따져 흥정한다', hint(P, '지략', 60, '판을 끝낼 수 있다')], ['한 세력과 따로 짠다', hint(P, '성품', 55, '')], ['자리를 박차고 나간다', '칼로 정한다']], 'path');
    if (k === 2) { say(P, '탁자를 엎고 나왔다. 정자 아래에서 다들 칼자루를 쥐었다.', 'muted'); T.me *= 1.05; return; }
    if (k === 0) { if (ck(P, '지략', 60).ok) { T.done = true; T.result = 'share'; say(P, '밤새 몫을 따졌다. 셈이 맞지 않는 자를 하나씩 설득했다. 새벽에 붓을 들어 나눠 갖는 문서에 이름을 적었다.', 'ok'); } else say(P, '흥정은 서로의 욕심만 확인하고 끝났다.', 'ng'); return; }
    if (ck(P, '성품', 55).ok) { const f = pk(P, live); f.ally = true; T.ally = T.ally || f; T.me += f.s * 0.4; say(P, `${(f.f.n) + '의'} 우두머리와 정자 뒤에서 따로 손을 맞잡았다.`.replace(/의 우두머리/, '의 우두머리'), 'ok'); } else say(P, '따로 짜자는 말에 상대가 눈살을 찌푸렸다.', 'ng');
  },
  *rival(P, T) {
    const i = I(), live = T.foes.filter(x => !x.out && !x.ally); if (!live.length) return;
    const f = wpick(P, live, x => x.s), n = i.makeNpc(P, `${f.f.n}의 젊은 고수`, [0, 1]); Object.assign(n, { org: f.f.n, fid: f.f.id });
    const k = yield* ask(P, '길을 막는 자', `산길 외나무다리에서 ${(f.f.n) + '의'} ${i.J(n.name, '이가')} 칼을 뽑아 들었다. "여기서부터는 우리 길이다. 지나가려면 이름을 걸어라."`.replace(/의 /, '의 '), [['비무로 길을 연다', '이기면 이름이 나고 저쪽이 주춤한다'], ['다른 길로 돌아간다', '늦어진다']], 'path');
    if (k === 1) { T.me *= 0.92; say(P, '하루를 돌아갔다.', 'muted'); return; }
    const r = yield* i.fight(P, n, { noScene: true }); if (!P.alive) return;
    if (r.win) { f.s *= 0.8; T.me *= 1.12; i.addFame(P, 80); say(P, `${i.J(n.name, '이가')} 다리 아래 개울로 떨어졌다.`, 'ok'); i.meet && n && (n.rels = (n.rels || []).concat(['맞수'])); }
    else { T.me *= 0.88; say(P, '다리 위에서 밀려났다.', 'ng'); }
  },
};
function* finale(P, T) {
  const i = I(), live = T.foes.filter(x => !x.out && !x.ally);
  if (!live.length) { T.result = 'me'; return; }
  const top = live.reduce((a, b) => (b.s > a.s ? b : a));
  const champ = i.makeNpc(P, `${top.f.n}의 고수`, [0, 1], { band: [Math.min(6, 2 + (top.f.prestige || 1)), Math.min(7, 3 + (top.f.prestige || 1))] }); Object.assign(champ, { org: top.f.n, fid: top.f.id });
  const opts = [['고수 대결로 판을 가르자고 한다', `${i.J(champ.name, '과와')} 겨룬다. 이긴 쪽이 차지한다`, 'duel']];
  if (T.mode === 'head' || T.mode === 'member') opts.push(['모두 이끌고 난전에 뛰어든다', '머릿수와 기세로 밀어붙인다', 'melee']);
  else opts.push(['난전 틈으로 뛰어들어 보물만 노린다', hint(P, '순발', 62, ''), 'snatch']);
  opts.push(['남들이 지칠 때까지 기다린다', hint(P, '지략', 60, '어부지리를 노린다'), 'wait'], ['물러선다', '', 'back']);
  const k = yield* ask(P, `${T.prize.n} — 마지막 날`, `${T.c.p} 꼭대기에 남은 세력들이 마주 섰다. ${live.map(x => `「${x.f.n}」`).join(' ')}의 깃발이 바람에 찢어질 듯 펄럭인다. ${i.J(champ.name, '이가')} 앞으로 나섰다.`, opts.map(o => [o[0], o[1]]), 'big', true);
  const o = opts[k]; T.log.push('f:' + o[2]); S_('cEv', 'f:' + o[2]);
  if (o[2] === 'back') { T.result = 'quit'; say(P, '물러섰다. 등 뒤에서 칼 소리가 밤새 이어졌다.', 'muted'); return; }
  if (o[2] === 'duel') {
    let me = true; if (T.mode === 'member' && !T.front && T.elder) me = false;
    const r = yield* i.fight(P, champ, { lethal: false, noScene: true }); if (!P.alive) return;
    if (r.win) { top.out = true; T.me *= 2.2; i.addFame(P, 250); say(P, `${i.J(champ.name, '이가')} 칼을 떨어뜨렸다. 산마루의 깃발들이 일제히 내 쪽을 보았다.`, 'big'); } else { T.me *= 0.4; say(P, `${(champ.name) + '의'} 칼끝이 목에 닿았다. 졌다.`.replace(/의 칼/, '의 칼'), 'ng'); }
    void me;
  } else if (o[2] === 'melee') {
    if (T.mode === 'head' && i.squadFight && i.foeGroup) { const men = Math.max(8, Math.round(i.myMen(P) * (T.big ? 0.5 : 0.2))); const en = i.foeGroup(P, `${top.f.n}의 무사`, [Math.max(0, P.realm - 2), Math.max(1, P.realm)], Math.round(men * (0.8 + top.s * 0.3))); const r = yield* i.squadFight(P, men, en); if (!P.alive) return; T.me *= r.win ? 1.8 : 0.5; say(P, r.win ? '피와 먼지 속에서 우리 깃발이 마지막까지 섰다.' : '우리 쪽이 먼저 무너졌다.', r.win ? 'ok' : 'ng'); }
    else { const r = yield* i.fight(P, champ, { noScene: true, pMul: T.me > top.s ? 1.2 : 0.9 }); if (!P.alive) return; T.me *= r.win ? 1.7 : 0.55; say(P, r.win ? '난전 한가운데서 길을 열었다. 원정대가 그 뒤를 밀고 들었다.' : '난전에 휩쓸려 원정대가 흩어졌다.', r.win ? 'ok' : 'ng'); }
  } else if (o[2] === 'snatch') {
    if (ck(P, '순발', 62).ok) { T.done = true; T.result = 'me'; say(P, '모두가 칼을 섞는 사이 바위를 타고 돌아 들어갔다. 손이 먼저 닿았다.', 'big'); } else { T.me *= 0.5; say(P, '손이 닿기 직전 세 방향에서 칼이 날아왔다. 물러날 수밖에 없었다.', 'ng'); i.hurtMe(P, 1, { kind: '외상', why: '보물에 손을 뻗다' }); }
  } else {
    if (ck(P, '지략', 60).ok) { for (const f of live) f.s *= 0.55; T.me *= 1.2; say(P, '사흘을 기다렸다. 센 세력 둘이 서로 피를 흘리고 지쳐 쓰러졌다.', 'ok'); } else { T.me *= 0.7; say(P, '기다리는 사이 판이 끝나 버렸다.', 'ng'); }
  }
}
// 승자 굴림과 뒤처리
function roll(P, T) {
  if (T.result) return T.result;
  const cands = T.foes.filter(x => !x.out && !x.ally).map(x => ({ who: x, w: x.s ** 1.5 }));
  cands.push({ who: 'me', w: Math.max(0.01, T.me) ** 1.5 });
  if (R(P) < 0.12) return 'none';
  const t = wpick(P, cands, x => x.w); return t.who === 'me' ? 'me' : t.who;
}
function resolveFar(P, T) {
  const i = I(), w = wpick(P, T.foes, x => x.s ** 1.5);
  say(P, `「${T.prize.n}」은 ${i.J(w.f.n, '이가')} 차지했다는 소식이 들렸다.`.replace(`」은`, `」${i.J(T.prize.n, '은는').slice(-1)}`), 'world');
  worldFx(P, w.f, T.foes.map(x => x.f));
}
function worldFx(P, win, all) {
  const W = P.world && P.world.F; if (!W) return;
  for (const f of all) { const x = W[f.id]; if (!x) continue; if (win && f.id === win.id) { x.pow *= 1.05; x.fame = (x.fame || 0) + 5; } else x.pow *= 0.985; }
}
function* finish(P, T) {
  const i = I();
  if (!P.alive) { S_('cEnd', '죽음'); return; }
  if (T.result === 'quit') { S_('cEnd', '물러남'); const w = wpick(P, T.foes, x => x.s); say(P, `얼마 뒤 「${T.prize.n}」이 ${(w.f.n) + '의'} 손에 들었다는 말이 돌았다.`.replace(/」이/, `」${i.J(T.prize.n, '이가').slice(-1)}`).replace(/의 손/, '의 손'), 'world'); worldFx(P, w.f, T.foes.map(x => x.f)); return; }
  const res = roll(P, T);
  const myFid = T.mode === 'head' ? (P.force ? null : (i.commandOf(P) || {}).wid) : T.mode === 'member' ? P.member.fid : null;
  if (res === 'none') {
    S_('cEnd', '아무도'); say(P, pk(P, [`싸움이 끝나 갈 무렵 산이 무너졌다. ${i.J(T.prize.n, '은는')} 돌더미 아래 묻혔다. 모두가 빈손으로 내려왔다.`, `동이 트자 ${i.J(T.prize.n, '은는')} 간데없었다. 누가 가져갔는지 아무도 몰랐다. 이듬해 서역 상인의 수레에서 비슷한 것을 봤다는 말만 돌았다.`]), 'muted');
    worldFx(P, null, T.foes.map(x => x.f)); return;
  }
  if (res === 'share') {
    S_('cEnd', '나눔'); say(P, `문서대로 나누었다. ${i.J(T.prize.n, '은는')} 쪼개지고, 몫마다 칼 대신 붓이 오갔다. 강호는 이번 일을 「정자의 약조」라 불렀다.`, 'ok');
    i.addFame(P, 200); if (myFid) i.repAdd(P, myFid, 6); for (const f of T.foes) i.repAdd(P, f.f.id, 3);
    yield* prizeGain(P, T, 0.5); worldFx(P, null, []); return;
  }
  if (res === 'me') {
    S_('cEnd', T.hire ? '고용주 승' : '내 쪽 승');
    const all = T.foes.map(x => x.f);
    if (T.hire) { say(P, `${i.J(T.hire.f.n, '이가')} 「${T.prize.n}」을 차지했다. 약속한 삯 백 냥에 공의 몫이 더해졌다.`.replace(/」을/, `」${i.J(T.prize.n, '을를').slice(-1)}`), 'ok'); P.wealth += 160; i.repAdd(P, T.hire.f.id, 12); worldFx(P, T.hire.f, all); i.addFame(P, 150); return; }
    if (T.govAlly) say(P, '셋에 둘은 관부에 바쳤다. 군관이 공을 장계에 올렸다.', 'muted');
    if (T.mode === 'member') { const f = i.facDef(P.member.fid); P.merit = (P.merit || 0) + (T.front ? 40 : 20); i.repAdd(P, f.id, 10); say(P, `${i.J(f.n, '이가')} 「${T.prize.n}」을 거두었다. 원정대가 돌아가자 장문인이 산문 앞까지 나와 맞았다. ${T.front ? '앞장선 공으로 몫을 내려 받았다.' : '내 몫으로 작은 상이 내려졌다.'}`.replace(/」을/, `」${i.J(T.prize.n, '을를').slice(-1)}`), 'big'); if (P.world && P.world.F && P.world.F[f.id]) { P.world.F[f.id].pow *= 1.05; P.world.F[f.id].fame = (P.world.F[f.id].fame || 0) + 5; } for (const x of all) if (P.world && P.world.F && P.world.F[x.id]) P.world.F[x.id].pow *= 0.985; i.addFame(P, T.front ? 300 : 120); yield* prizeGain(P, T, T.front ? 0.6 : 0.3); }
    else { say(P, `「${T.prize.n}」이 내 손에 들었다. ${T.mode === 'head' ? `${(i.commandOf(P) || {}).name || '우리'}의 깃발이 산마루에 꽂혔다.` : '세력들 틈에서 혼자 건져 낸 것이다. 강호가 내 이름을 다시 물었다.'}`.replace(/」이/, `」${i.J(T.prize.n, '이가').slice(-1)}`), 'big'); i.addFame(P, T.mode === 'head' ? 500 : 400); for (const x of T.foes) i.repAdd(P, x.f.id, -4); if (T.mode === 'head' && P.force) { P.force.fame = (P.force.fame || 0) + 10; } worldFx(P, null, all); yield* prizeGain(P, T, T.govAlly ? 0.4 : 1); }
    i.addAch(P, '쟁탈의 승자'); P.events.push(`${P.age}세에 ${T.c.p}의 「${T.prize.n}」 쟁탈에서 이겼다`); return;
  }
  // 남이 차지
  S_('cEnd', '남이 차지'); const w = res;
  say(P, `끝내 「${T.prize.n}」은 ${i.J(w.f.n, '이가')} 가져갔다. ${T.ally === w ? '동맹이라 몫을 조금 나눠 받았다.' : '빈손으로 산을 내려왔다.'}`.replace(/」은/, `」${i.J(T.prize.n, '은는').slice(-1)}`), T.ally === w ? 'muted' : 'ng');
  if (T.ally === w) P.wealth += 50;
  if (T.mode === 'member') P.merit = (P.merit || 0) + 5;
  worldFx(P, w.f, T.foes.map(x => x.f).concat(myFid ? [i.facDef(myFid)] : []));
}
function* prizeGain(P, T, share) {
  const i = I(), k = T.prize.k, RL = LIFE.RELIC;
  if (k === 'beast') { if (share >= 0.6) yield* i.eatPill(P, '내단', { name: T.prize.got }); else (P.pills = P.pills || []).push({ g: '상품', from: T.prize.n, y: P.year, n: `${T.prize.got} 한 조각` }); return; }
  if (k === 'herb') { const g = share >= 0.6 ? '극품' : '상품'; yield* i.eatPill(P, g, { name: '주과' }); return; }
  const grade = share >= 0.9 ? 3 : share >= 0.5 ? 2 : 1;
  if (RL && RL.make && RL.give) {
    const kind = k === 'ruin' ? pk(P, ['비급', '유물', '보물']) : k === 'weapon' ? '병기' : k === 'star' ? '병기' : '보물';
    const it = RL.make(k === 'weapon' && share >= 0.9 ? 4 : grade, kind, P, {}); RL.give(P, it, `${T.c.p}의 「${T.prize.n}」에서`);
    say(P, `${i.J(it.n, '을를')} 손에 넣었다.`, 'big'); return;
  }
  if (k === 'ruin') yield* i.applyFx(P, [share >= 0.5 ? 'manual:상승' : 'wealth+200']);
  else yield* i.applyFx(P, [share >= 0.9 ? 'weapon:보검' : 'weapon:명병']);
}
B.nearPal = palOn;
})(typeof window !== 'undefined' ? window : globalThis);
