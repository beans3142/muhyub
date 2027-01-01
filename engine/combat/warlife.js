// 진중의 일(2026-12-07 사용자: 연승하면 상대의 주목도가 올라가고 고수가 오거나 습격·기습의 위험이 커진다. 전략가의 존재,
//  상부의 지시(부당할 수도 있음) — 화경의 무인 상대로 시간끌기 → 거부 → 항명죄 → 탈주 → 수배. 이런 다채로운 선택지). docs/phases/p30-war.md 10장
//  1. 주목도(P.warHeat): 원정·소집 전쟁에서 이기고 적장을 벨수록 오른다. 해마다 식는다. 오르면 적이 고수·자객·야습·보급 습격으로 나를 노린다.
//     강호의 노림(engine/events/peril.js)과는 따로 돈다. 다만 주목도가 아주 높으면 peril의 노림에 1을 얹는다(전쟁이 끝나도 나를 기억하는 자가 있다).
//  2. 군사(軍師): 인연 가운데 하나를 군사로 앉히거나 원정 길에서 책사를 만난다. 지략이 높으면 내가 군사 노릇을 한다.
//     척후에 계책 하나가 늘고, 적의 계책을 더 잘 읽고, 적 군사의 함정을 알아챈다. 적에게도 군사가 있으면 함정·이간을 건다.
//  3. 상부의 지시: 소집 전쟁에서 내가 우두머리가 아니면 윗선이 명을 내린다. 따른다 / 꾀를 내어 바꿔 해낸다 / 거부한다.
//     거부하면 항명죄(근신·곤장·공로 삭감·군옥·사형 선고) → 받아들인다 / 변명·구명 / 탈주. 탈주하면 파문·추격·수배, 그리고 사파·낭인·숨는 길.
//  4. 그 밖의 진중의 일: 적의 투항 권유, 동료의 밀고, 포로 처분, 공 다툼, 적장과의 은원.
(function (G) {
const LIFE = G.LIFE; if (!LIFE || !LIFE.WAR) return;
const W = LIFE.WAR, I = () => LIFE._in;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const J = (w, p) => I().J(w, p);
const WL = W.L = { stats: { heatEv: {}, strat: 0, stratMet: 0, foeStrat: 0, trap: 0, trapSeen: 0, edict: 0, unjust: 0, follow: 0, trick: 0, refuse: 0, punish: {}, plead: 0, desert: 0, turn: {} } };

// ---------- 1. 주목도 ----------
// 해마다 0.6배로 식는다(따로 해마다 부르지 않고 읽을 때 지난 해만큼 식힌다)
WL.heat = function (P) {
  const y = P.flags.warHeatY ?? P.year, h = P.warHeat || 0;
  if (P.year > y && h) { P.warHeat = Math.round(h * Math.pow(0.6, P.year - y)); }
  P.flags.warHeatY = P.year; return P.warHeat || 0;
};
WL.heatAdd = function (P, v) { WL.heat(P); P.warHeat = clamp(Math.round((P.warHeat || 0) + v), 0, 100); return P.warHeat; };
const heatWord = h => h >= 70 ? '저쪽에서는 내 목에 값을 매겼다' : h >= 45 ? '저쪽 장수들이 내 이름을 입에 올린다' : h >= 25 ? '저쪽이 내 깃발을 눈여겨본다' : '';
WL.heatWord = P => heatWord(WL.heat(P));
// 주목도가 노림(peril.js heatOf)에 얹는 몫
WL.perilAdd = P => WL.heat(P) >= 60 ? 1 : 0;

// ---------- 2. 군사 ----------
const STRAT_ROLE = /책사|서생|모사|군사|선비|훈장|학사|도사|총관|사숙|사부/;
const STRAT_REL = ['수하', '제자', '의형제', '벗', '호법', '동료', '사형', '사제', '사저', '사매', '책사', '군사'];
function zhiOf(P, b) { if (b.zhi == null) b.zhi = Math.round(45 + P.R() * 35 + (STRAT_ROLE.test(b.role || '') ? 10 : 0)); return b.zhi; }
function stratCands(P) { return (P.bonds || []).filter(b => b.alive !== false && !b.captive && !b.family && (b.bond || 0) >= 20 && ((b.rels || []).some(r => STRAT_REL.includes(r)) || STRAT_ROLE.test(b.role || ''))); }
// 지금 내 군사: 앉힌 인연 → 없으면 지략 높은 나 자신
WL.stratOf = function (P) {
  const id = P.flags.stratId;
  if (id != null) { const b = (P.bonds || []).find(x => x.id === id); if (b && b.alive !== false && !b.captive) return { n: b, name: b.name, zhi: zhiOf(P, b), self: false }; P.flags.stratId = null; }
  const z = I().baseOf ? I().baseOf(P, '지략') : 50;
  return z >= 60 ? { n: null, name: P.name, zhi: z, self: true } : null;
};
// 세력 탭·한 해 고를 일: 군사를 앉힌다
const baseOffers = W.offers;
W.offers = function (P) {
  const out = baseOffers(P), i = I(), C = i.commandOf && i.commandOf(P);
  if (!C || P.flags.stratId != null || P.year - (P.flags.stratAskY ?? -9) < 3) return out;
  const c = stratCands(P).sort((a, b) => zhiOf(P, b) - zhiOf(P, a))[0]; if (!c) return out;
  out.push({ n: `${J(c.name, '을를')} 군사(軍師)로 앉힌다`, hint: `${c.zhi >= 70 ? '꾀가 깊은 사람이다' : c.zhi >= 55 ? '셈이 밝은 사람이다' : '꾀는 보통이다'}. 원정에서 척후에 계책이 하나 늘고 적의 수를 더 잘 읽는다`, go: function* () {
    P.flags.stratAskY = P.year; P.flags.stratId = c.id; c.bond = Math.min(Math.max(100, c.bond || 0), (c.bond || 0) + 6); if (!(c.rels || []).includes('군사')) (c.rels = c.rels || []).push('군사');
    WL.stats.strat++; i.say(P, `${J(c.name, '을를')} 불러 ${C.name}의 군사로 앉혔다. ${J(c.name, '은는')} 한참 말이 없다가 지도를 펴 달라고 했다.`, 'ok', P.month);
  } });
  return out;
};

// ---------- 원정 장면에 끼는 일(engine/combat/war.js campaign이 부른다) ----------
WL.begin = function (P, X) {
  X.strat = WL.stratOf(P); X.heat = WL.heat(P);
  const big = (X.o.prestige || 1) >= 2 || X.o.kind === 'dread' || X.o.coal;
  X.foe.strat = !X.o.short && (big || X.L.realm >= 5) && P.R() < 0.35;
  if (X.foe.strat) WL.stats.foeStrat++;
};
// 행군 뒤: 길에서 책사를 만나거나, 나를 노리는 적이 길목에서 움직인다
WL.march = function* (P, X) {
  const i = I();
  if (!X.strat && X.o.attack && !X.o.short && X.B.asks < 2 && P.R() < 0.18) {
    const n = i.makeNpc(P, pk(P, ['떠돌이 책사', '낙방한 서생', '은거하던 모사']), [-3, -1], { band: [0, 2] }); n.zhi = Math.round(65 + P.R() * 25);
    const fee = Math.round(20 + X.o.men / 10);
    const ch = yield* X.ask('길에서 만난 책사', `행군 사흘째 밤, 진 앞에 ${J(n.role, '이가')} 찾아왔다. 이름은 ${n.name}. "${X.o.foe}의 진은 머리가 둘인 뱀입니다. 머리 하나를 먼저 치십시오." 쓸 만한 말인지 허풍인지 알 수 없다.`,
      [['군사로 맞아들인다', `은자 ${i.money(fee)}를 쥐여 주고 진에 둔다. 계책이 하나 늘고 적의 수를 더 잘 읽는다`], ['말만 듣고 돌려보낸다', '공짜로 들은 말은 반만 믿는다']], P.wealth + ((P.force || {}).treasury || 0) >= fee * 2 ? 0 : 1);
    if (ch === 0) { const paid = Math.min(fee, P.wealth); P.wealth -= paid; i.meet(P, n, '책사'); n.bond = Math.max(n.bond || 0, 30); P.flags.stratId = n.id; X.strat = { n, name: n.name, zhi: n.zhi, self: false }; WL.stats.stratMet++; X.log(`${J(n.name, '을를')} 진에 두었다. 그날 밤부터 막사의 등불이 늦게까지 꺼지지 않았다.`, 'ok'); }
    else { X.B.read = Math.max(X.B.read, 1); X.log(`${J(n.name, '은는')} 웃으며 돌아갔다. 남긴 말은 기억해 두었다.`, 'muted'); }
  }
  // 나를 노리는 적: 보급 습격·야습은 행군 길에서 온다
  if (X.heat >= 25 && P.R() < X.heat / 160) {
    const k = pk(P, ['supply', 'night']); WL.stats.heatEv[k] = (WL.stats.heatEv[k] || 0) + 1; X.heatEv = 1;
    const seen = X.strat && P.R() < X.strat.zhi / 120;
    if (k === 'supply') {
      if (seen) X.log(`${X.strat.self ? '' : J(X.strat.name, '이가') + ' '}군량 수레를 둘로 나누자고 했다. 빈 수레를 덮친 저쪽 기병이 허탕을 치고 돌아갔다. 저쪽은 나를 노리고 있었다.`, 'ok');
      else { const lost = Math.round(X.s.식 * 0.4); X.s.식 -= lost; X.me.mor -= 6; X.log(`내 깃발을 노린 ${X.o.foe}의 기병이 군량 수레를 덮쳤다. 군량 ${lost}섬이 불탔다. ${heatWord(X.heat)}.`, 'ng'); }
    } else {
      if (seen) { X.B.mom += 10; X.log(`${X.strat.self ? '저쪽이 밤에 올 것을 읽었다.' : `${J(X.strat.name, '이가')} 오늘 밤 저쪽이 온다고 했다.`} 횃불을 끄고 기다렸다. 야습하러 온 저쪽이 도리어 쫓겨 갔다.`, 'ok'); }
      else { const d = Math.max(1, Math.round(X.me.men * 0.04)); X.me.men -= d; X.me.lost += d; X.B.mom -= 12; X.me.mor -= 6; X.log(`한밤에 저쪽 정예가 내 막사를 노리고 들이쳤다. ${LIFE.menWord(d)}이 쓰러졌다. ${heatWord(X.heat)}.`, 'ng'); }
    }
  }
};
// 척후에 군사의 계책을 하나 더한다(묻는 횟수는 늘지 않는다)
WL.scoutOpts = function (P, X, opts) {
  if (!X.strat) return;
  opts.push([`${X.strat.self ? '내가 직접 계책을 짠다' : `군사 ${X.strat.name}의 계책을 쓴다`}: 거짓으로 물러나 끌어낸다`, `지략 ${X.strat.zhi >= 75 ? '깊다' : X.strat.zhi >= 60 ? '밝다' : '보통'}. 걸려들면 기세가 오르고 저쪽 장수가 수를 바꾸지 못한다`, 'feint']);
  if (X.strat.zhi >= 65 && P.R() < 0.5) X.stratAuto = opts.length - 1;
};
WL.scoutDo = function (P, X, k) {
  if (k !== 'feint') return false;
  const ok = P.R() < clamp(0.25 + X.strat.zhi / 150 - (X.foe.strat ? 0.15 : 0), 0.15, 0.85);
  if (ok) { X.B.mom += 15; X.foe.mor -= 6; X.foe.cunning = false; X.foe.strat = false; X.log(`진 하나를 비우고 물러나는 척했다. ${J(X.L.name, '이가')} 쫓아 들어왔다가 양옆에서 일어난 깃발에 놀라 물러갔다. 저쪽 장수들이 서로 탓을 한다.`, 'ok'); }
  else { X.B.mom -= 5; X.log(X.foe.strat ? '저쪽 군사가 미끼를 알아보았다. 비운 진만 내주고 말았다.' : '물러나는 척했지만 저쪽은 따라오지 않았다. 하루를 허비했다.', 'ng'); }
  return true;
};
// 척후 뒤: 적 군사의 함정, 주목도가 부른 자객·고수
WL.afterScout = function* (P, X) {
  const i = I();
  if (X.foe.strat) {
    WL.stats.trap++;
    const seen = X.strat ? P.R() < 0.3 + X.strat.zhi / 160 : P.R() < 0.25;
    if (seen) { WL.stats.trapSeen++; X.B.mom += 5; X.log(`${X.strat && !X.strat.self ? `${J(X.strat.name, '이가')} 지도를 짚었다.` : '길이 너무 순했다.'} 골짜기 위에 저쪽이 쌓아 둔 바위와 섶이 보였다. 저쪽 군사의 함정이었다. 길을 돌았다.`, 'ok'); }
    else if (P.R() < 0.5) { const d = Math.max(1, Math.round(X.me.men * 0.05)); X.me.men -= d; X.me.lost += d; X.me.mor -= 8; X.B.mom -= 10; X.log(`좁은 길에서 위로부터 바위가 굴러왔다. 저쪽 군사가 파 둔 함정이었다. ${LIFE.menWord(d)}이 깔렸다.`, 'ng'); }
    else { X.me.mor -= 7; X.log('우리 진에 소문이 돌았다. 장수 하나가 저쪽과 내통한다는 말이다. 저쪽 군사의 이간이었다. 다들 서로를 흘끔거린다.', 'ng'); }
  }
  if (X.heat >= 30 && !X.heatEv && P.R() < X.heat / 130) {
    const k = X.o.short ? 'assassin' : pk(P, ['assassin', 'champ', 'champ']); WL.stats.heatEv[k] = (WL.stats.heatEv[k] || 0) + 1;
    if (k === 'champ') {
      // 저쪽이 나를 노려 고수를 불렀다: 진 앞의 겨룸에 더 센 자가 나온다
      const c = i.makeNpc(P, `${X.o.foe}이 부른 고수`, [0, 1], { fac: X.o.fid ? i.facDef(X.o.fid) : undefined }); c.org = X.o.foe; if (X.o.fid) c.fid = X.o.fid;
      X.champ = c; X.foe.champs = [X.L, c]; X.log(`저쪽 진에 낯선 깃발이 하나 더 섰다. 내 이름을 듣고 ${X.o.foe}이 따로 불러온 ${J(c.name, '이다')}. 나를 노리고 왔다.`, 'ng');
    } else {
      const r = i.check(P, '수읽기', 50 + X.heat / 4, (X.strat ? 8 : 0) + (P.real || 0) / 80, '자객');
      const n = i.makeNpc(P, '자객', [-1, 0], {});
      if (r.ok) {
        X.log('삼경에 막사 휘장이 소리 없이 갈라졌다. 깨어 있었다. 칼을 쥐고 일어났다.', 'ng');
        const f = yield* i.fight(P, n, { title: '진중의 자객', noGap: true });
        if (!P.alive) return;
        if (f.win) { X.me.mor += 4; X.log(`자객의 품에서 ${X.o.foe}의 패가 나왔다. 날이 밝자 그 패를 진 앞에 내걸었다.`, 'ok'); } else { i.hurtMe(P, 1, { why: '진중의 자객에게' }); X.me.mor -= 5; X.log('자객은 피를 흘리며 어둠 속으로 사라졌다.', 'ng'); }
      } else { i.hurtMe(P, 2, { why: '진중의 자객에게' }); X.me.mor -= 10; X.B.mom -= 10; X.log(`삼경에 막사로 스며든 자객의 칼이 옆구리를 갈랐다. 호위가 달려왔을 때 자객은 이미 없었다. ${heatWord(X.heat)}.`, 'ng'); }
    }
  }
};
// 원정 끝: 주목도. 적장을 베면 크게 오른다. 별호는 engine/world/epithet.js(LIFE.EP)가 생기면 그쪽이 맡는다
WL.end = function (P, X, win) {
  const v = win ? 8 + (X.B.leaderDown ? 14 : 0) + (X.foe.mor < 20 ? 4 : 0) + ((X.o.prestige || 1) - 1) * 3 : -6;
  WL.heatAdd(P, v);
  if (win && X.B.leaderDown && LIFE.EP && LIFE.EP.warKill) LIFE.EP.warKill(P, X.L, X.o.foe);
};

// ---------- 소집 전쟁(data/chainbook3.js war): 진중의 일 세 갈래 ----------
const now = P => P.year * 12 + (P.month || 1);
function* ask(P, title, text, opts, auto, mo) {
  let ch = auto;
  if (!LIFE.AUTO.delegated(P)) { ch = yield { ask: title, text, month: mo, options: opts.map(o => [o[0], o[1] || '', 'fore']) }; if (!Number.isInteger(ch) || !opts[ch]) ch = 0; }
  I().say(P, text, 'path', mo); I().say(P, `▸ ${opts[ch][0]}`, 'pick', mo); return ch;
}
const say = (P, t, c, mo) => I().say(P, t, c || 'act', mo);
const good = P => (P.align || 0) >= 0;
const zhi = P => I().baseOf ? I().baseOf(P, '지략') : 50;
const pung = P => (P.apt && P.apt.풍모) || 50;
function boss(P, S) {
  if (S.n.boss && S.n.boss.alive !== false) return S.n.boss;
  // 본진 윗사람은 내가 아는 내 세력 어른을 먼저 세운다. 처음 보는 이름만 나오던 것을 막는다(원장 L-I088)
  const kn = S.v.sworn && (P.bonds || []).find(n => n.alive !== false && !n.captive && (S.v.fid != null ? n.fid === S.v.fid : n.org === S.v.hq) && /장로|총군사|부맹주|도독|당주|호법|사백|사숙/.test(n.role || '') && (n.realm || 0) > (P.realm || 0));
  if (kn) return (S.n.boss = kn);
  const i = I(), b = i.makeNpc(P, S.v.sworn ? `${S.v.hq}의 ${pk(P, ['총군사', '장로', '전군 도독'])}` : `${S.v.hq}의 ${pk(P, ['총군사', '부맹주', '전군 도독'])}`, [1, 2], {}); /* 본진의 윗사람은 그 세력의 자리 폭(2026-12-09) */
  b.org = S.v.hq; return (S.n.boss = b);
}
// 다음 걸음을 고를 때 끼는 몫(chainbook3 next가 부른다)
WL.chainPool = function (P, S, pool, el) {
  const i = I(), head = i.isHead && i.isHead(P);
  if (!head && S.v.tier < 3 && (S.v.edicts || 0) < 2 && el >= 2) pool.push(['edict', 1.6]);
  const h = WL.heat(P); if (h >= 25 && (S.v.marked || 0) < 2) pool.push(['marked', h / 25]);
  if ((S.v.turns || 0) < 2 && el >= 3) pool.push(['turn', 1.2]);
};

// 3. 상부의 지시
const ORDERS = [
  { k: 'scout', just: true, sev: 0, t: '{boss:이} 불렀다. "오늘 밤 저쪽 진의 뒤를 돌아 보급로를 살펴 오라."', c: '은신', dc: 50, alt: '단원 둘에게 장사치 옷을 입혀 보낸다', altC: '지략', altDc: 45 },
  { k: 'hold', just: true, sev: 1, t: '{boss:이} 군령을 내렸다. "{front}의 둑을 사흘만 지켜라. 본대가 돌아 들어간다."', c: '없음', alt: '둑 아래에 물길을 터 저쪽 발을 묶는다', altC: '지략', altDc: 50 },
  { k: 'stall', just: false, sev: 3, t: '{boss:이} 지도를 짚었다. "저쪽 {enemy}{enemyR}가 이 길로 온다. 너희 단이 반 시진만 붙잡아 두어라. 본대가 빠질 때까지." 화경의 무인을 단 하나로 막으라는 말이다. 사석(捨石)이 되라는 것이다.', alt: '골짜기에 불을 놓아 길을 막고 단원을 살린다', altC: '지략', altDc: 60 },
  { k: 'burn', just: false, sev: 2, t: '{boss:이} 말했다. "저 마을이 저쪽에 군량을 댄다. 오늘 밤 불태워라. 남는 집이 없게."', alt: '빈 곳간만 태우고 연기를 크게 피워 보고한다', altC: '지략', altDc: 50 },
  { k: 'kill', just: false, sev: 2, t: '{boss:이} 사로잡은 저쪽 무사 {cap}명을 가리켰다. "먹일 군량이 없다. 날이 밝기 전에 베어라."', alt: '포로를 노역에 돌리자고 설득한다', altC: '풍모', altDc: 55 },
  { k: 'leave', just: false, sev: 2, t: '전령이 왔다. {ally}의 단이 저쪽에 에워싸였다. {boss:이} 내린 명은 하나다. "구하지 말고 물러나라. 미끼로 쓴다."', alt: '물러나는 척 길을 돌아 {ally}의 단을 빼낸다', altC: '지략', altDc: 55 },
];
const PUN = ['근신', '곤장', '공로 삭감', '군옥', '사형 선고'];
const PUN_V = ['근신 열흘', '곤장 스무 대', '공을 지우고 단을 반으로 줄이는 벌', '석 달 군옥', '참수'];
const PUN_T = {
  0: '군막 밖 출입을 막는 근신 열흘이 내려졌다.',
  1: '진 앞에서 곤장 스무 대를 맞았다. 단원들이 고개를 돌렸다.',
  2: '그동안 세운 공을 장부에서 지웠다. 맡았던 단도 반을 떼어 갔다.',
  3: '군옥에 갇혔다. 석 달 동안 해를 보지 못했다.',
  4: '군령을 어긴 죄로 참수형이 내려졌다.',
};
WL.edict = function* (P, S, mo) {
  const i = I(), st = WL.stats, v = S.v; v.edicts = (v.edicts || 0) + 1; st.edict++;
  const B = boss(P, S), odL = ORDERS.filter(o => !(v.orderSeen || []).includes(o.k) && !(o.k === 'leave' && (v.fallen || !v.ally))), od = odL.length ? pk(P, odL) : null; // 옆 단주가 이미 죽어 그 단을 거뒀거나 잃었으면 그 단이 또 에워싸이지 않는다(원장 L-A413)
  if (!od) return null;
  (v.orderSeen = v.orderSeen || []).push(od.k); if (!od.just) st.unjust++;
  v.boss = B.name; v.cap = Math.max(3, Math.round((v.unit || 10) * 0.4)); v.enemy = i.makeNpc(P, `${v.foe}의 고수`, [0, 0], { band: [6, 6] }).name; v.enemyR = '(화경)';
  const fill = t => LIFE.C.fill(P, S, t);
  const text = fill(od.t);
  const opts = [['명을 따른다', od.just ? '군령이다' : '따르면 몸은 무사할지 모르나 이름과 마음에 남는다'], [fill(od.alt), `${od.altC}. 해내면 명도 지키고 사람도 지킨다. 못 해내면 명을 어긴 셈이 된다`], ['거부한다', od.just ? '군령을 어기면 벌을 받는다' : '부당한 명이다. 대신 항명죄를 물을 것이다']];
  if (P.walks) opts.splice(2, 0, od.just ? ['사람을 더 붙여 달라고 한 뒤 명을 따른다', '풍모. 받아들여지면 단원이 는다'] : ['명을 글로 적어 도장을 찍어 달라고 한다', '풍모. 부당한 명이면 적기를 꺼릴 것이다']); // 넷째 길(v4: 선택지는 둘 아니면 넷)
  const z = od.altC === '풍모' ? pung(P) : zhi(P);
  const auto = od.just ? 0 : z >= 60 ? 1 : good(P) && P.R() < 0.45 ? 2 : 0;
  let ch = yield* ask(P, `${S.v.hq}의 군령`, text, opts, auto, mo);
  if (P.walks && ch >= 2) { if (ch === 3) ch = 2; else {
    const r = i.check(P, '풍모', 55, 0, '군령'); st.follow++;
    if (od.just) { if (r.ok) { v.unit = (v.unit || 0) + 4; say(P, `${J(B.name, '이가')} 잠시 생각하더니 창잡이 넷을 내 단에 붙여 주었다.`, 'ok', mo); } else say(P, `"붙여 줄 사람이 있으면 진작 보냈다." ${J(B.name, '은는')} 고개를 저었다. 있는 사람으로 나섰다.`, 'muted', mo); return yield* obey(P, S, od, mo); }
    if (r.ok) { st.follow--; P.merit = Math.max(0, (P.merit || 0) - 5); say(P, `${J(B.name, '은는')} 붓을 들었다가 도로 내려놓았다. "이 명은 없던 것으로 하지." 그 뒤로 ${J(B.name, '은는')} 나를 볼 때마다 인상을 썼다.`, 'ok', mo); return { ok: true }; }
    say(P, `${J(B.name, '이가')} 그 자리에서 명을 적고 도장을 찍었다. "이제 됐나? 가라." 더 버틸 핑계가 없어 명을 따랐다.`, 'ng', mo); return yield* obey(P, S, od, mo);
  } }
  if (ch === 1) {
    st.trick++;
    const r = i.check(P, od.altC, od.altDc, 0, '군령');
    if (r.ok) { v.score += 1; P.merit = (P.merit || 0) + 8; say(P, od.k === 'stall' ? '골짜기 어귀에 섶을 쌓고 불을 놓았다. 화경의 무인도 불길은 넘지 못했다. 단원 하나 잃지 않고 반 시진을 벌었다.' : od.k === 'burn' ? '빈 곳간 세 채에 불을 질렀다. 연기가 하늘을 덮었다. 마을 사람들은 밤사이 산으로 피했다.' : od.k === 'kill' ? `포로 ${LIFE.menWord(v.cap)}을 목책 세우는 데 돌리자고 했다. ${J(B.name, '은는')} 마지못해 고개를 끄덕였다.` : od.k === 'leave' ? `물러나는 척 산길을 돌아 ${v.ally}의 단을 빼냈다. ${J(v.ally, '이가')} 내 손을 잡고 놓지 않았다.` : '꾀가 먹혔다. 명은 지켜졌다.', 'ok', mo); return { ok: true }; }
    say(P, '꾀가 들통났다. 명을 어긴 것과 다름없게 되었다.', 'ng', mo);
    return yield* punish(P, S, od, mo, Math.max(0, od.sev - 1));
  }
  if (ch === 2) { st.refuse++; say(P, `${J(B.name, '이가')} 얼굴을 붉혔다. "군령을 어긴 자는 군법으로 다스린다."`, 'ng', mo); return yield* punish(P, S, od, mo, od.sev); }
  st.follow++;
  return yield* obey(P, S, od, mo);
};
function* obey(P, S, od, mo) {
  const i = I(), v = S.v;
  if (od.k === 'scout' || od.k === 'hold') {
    const r = od.c && od.c !== '없음' ? i.check(P, od.c, od.dc, 0, '군령') : { ok: P.R() < 0.6 };
    v.score += r.ok ? 1 : -1; if (r.ok) P.merit = (P.merit || 0) + 5;
    say(P, r.ok ? (od.k === 'scout' ? '저쪽 보급로의 길목 셋을 알아 왔다.' : '사흘을 버텼다. 본대가 저쪽 옆구리를 쳤다.') : (od.k === 'scout' ? '저쪽 순찰에 들켜 쫓겨 왔다.' : '둑이 이틀 만에 뚫렸다.'), r.ok ? 'ok' : 'ng', mo);
    if (!r.ok && od.k === 'hold') v.unit = Math.max(0, (v.unit || 0) - Math.max(1, Math.round((v.unit || 0) * 0.15)));
    return { ok: r.ok };
  }
  if (od.k === 'stall') {
    const n = i.makeNpc(P, `${v.foe}의 고수`, [0, 0], { band: [6, 6] }); n.name = v.enemy; n.org = v.foe;
    const lost = Math.round((v.unit || 0) * (0.3 + P.R() * 0.3)); v.unit = Math.max(0, (v.unit || 0) - lost);
    say(P, `단원들을 길목에 세웠다. 화경의 무인이 걸어왔다. 칼 한 번에 셋이 쓰러졌다. ${LIFE.menWord(lost)}이 돌아오지 못했다.`, 'ng', mo);
    const r = yield* i.fightAsk(P, n, '사석', { lethal: true });
    if (!P.alive) return { ok: false };
    v.score += 1; P.merit = (P.merit || 0) + 15;
    say(P, r && r.win ? `믿기지 않게도 ${J(n.name, '이가')} 먼저 물러났다. 반 시진이 아니라 한나절을 벌었다.` : '반 시진을 버티고 피투성이로 빠져나왔다. 본대는 무사히 빠졌다. 아무도 고맙다고 하지 않았다.', r && r.win ? 'big' : 'ng', mo);
    for (const b of (P.bonds || []).filter(b => b.alive !== false && (b.rels || []).some(r => ['수하', '제자'].includes(r)))) b.bond = Math.max(0, (b.bond || 0) - 3);
    return { ok: true };
  }
  // 부당한 명을 따른 값: 성향·악명·인연
  v.score += 1; P.merit = (P.merit || 0) + 6;
  P._byOrder = 1; i.addFame(P, 300 + (P.realm || 0) * 200, 'infamy'); P._byOrder = 0; // 위에서 내린 명을 따른 악명은 내 가문 명예를 어긴 일로 치지 않는다(원장 L-A425)
  if (good(P)) P.align = clamp((P.align || 0) - (od.k === 'leave' ? 6 : 10), -100, 100);
  for (const b of (P.bonds || []).filter(b => b.alive !== false && !b.family && (b.align == null || b.align >= 0))) b.bond = Math.max(0, (b.bond || 0) - 4);
  if (od.k === 'burn') say(P, '마을에 불을 놓았다. 아이 우는 소리가 새벽까지 들렸다. 단원들은 그날 밤 서로 눈을 마주치지 않았다.', 'ng', mo);
  else if (od.k === 'kill') { P.kills = (P.kills || 0) + v.cap; say(P, `날이 밝기 전에 ${LIFE.menWord(v.cap)}을 베었다. 마지막 하나가 내 얼굴을 똑바로 보았다.`, 'ng', mo); }
  else { v.fallen = 1; say(P, `물러났다. 다음 날 ${v.ally}의 단이 하나도 돌아오지 못했다는 말을 들었다.`, 'ng', mo); }
  if (I().gainTrait && P.R() < 0.25) I().gainTrait(P, '죄책감', '군령이라는 말 뒤에 숨었던 밤을 잊지 못한다.');
  return { ok: true };
}
// 항명죄: 벌이 정해지면 받아들인다 / 변명·구명 / 탈주
function* punish(P, S, od, mo, sev) {
  const i = I(), st = WL.stats, v = S.v;
  sev = clamp(sev + (P.R() < 0.3 ? 1 : 0), 0, 4); if (od.just) sev = Math.min(sev, 2);
  const B = boss(P, S);
  const pal = (P.bonds || []).filter(b => b.alive !== false && !b.captive && (b.bond || 0) >= 50 && (b.realm || 0) >= 4 && !b.family).sort((a, b) => (b.realm || 0) - (a.realm || 0))[0];
  const opts = [['벌을 받아들인다', PUN[sev]], [pal ? `${pal.name}에게 구명을 청한다` : '변명한다', `풍모${pal ? `. ${J(pal.name, '이가')} 나서 준다면 벌이 가벼워진다` : '. 말이 통하면 벌이 가벼워진다'}`], ['밤을 틈타 진을 빠져나간다', '탈주. 사문과 맹에서 쫓기는 몸이 된다']];
  if (P.walks) opts.splice(2, 0, ['단원들은 빼고 나 혼자 벌을 받겠다고 한다', '내 몸은 더 상하지만 단은 그대로 남는다']);
  const auto = sev >= 4 ? (pung(P) >= 55 || pal ? 1 : 2) : sev >= 3 ? 1 : 0;
  let ch = yield* ask(P, '항명죄', `군막에 끌려갔다. ${J(B.name, '이가')} 판결을 읽었다. "군령을 어겼으니 ${PUN_V[sev]}에 처한다."`, opts, auto, mo);
  if (P.walks && ch >= 2) { if (ch === 3) ch = 2; else if (sev >= 4) { say(P, `"어차피 벨 목은 네 목 하나다." ${J(B.name, '은는')} 판결을 바꾸지 않았다.`, 'ng', mo); ch = 0; } else {
    P.merit = Math.max(0, (P.merit || 0) - 20); i.hurtMe(P, sev >= 2 ? 2 : 1, { why: '단원들 몫까지 곤장을 맞고' }); for (const b of (P.bonds || []).filter(b => b.alive !== false && (b.rels || []).some(r => ['수하', '제자'].includes(r)))) b.bond = Math.min(100, (b.bond || 0) + 6);
    st.punish[PUN[1]] = (st.punish[PUN[1]] || 0) + 1; say(P, '단원들 몫까지 곤장을 맞았다. 일어나지 못해 업혀 나왔다. 단원들이 밤새 돌아가며 찬물에 적신 수건을 갈아 주었다. 단은 그대로 남았다.', 'ng', mo); return { ok: false };
  } }
  if (ch === 2) return yield* desert(P, S, mo);
  if (ch === 1) {
    st.plead++;
    const r = i.check(P, '풍모', 50 + sev * 6, pal ? 12 : 0, '구명');
    if (r.ok) { sev = Math.max(0, sev - 2); say(P, pal ? `${J(pal.name, '이가')} 군막에 들어와 ${J(B.name, '과와')} 한참을 이야기했다. 벌이 ${J(PUN[sev], '으로')} 줄었다.` : `명이 부당했음을 조목조목 짚었다. 둘러선 장수들 사이에서 수군거림이 일었다. 벌이 ${J(PUN[sev], '으로')} 줄었다.`, 'ok', mo); }
    else {
      say(P, pal ? `${J(pal.name, '이가')} 나섰지만 ${J(B.name, '은는')} 고개를 저었다.` : '변명은 통하지 않았다.', 'ng', mo);
      if (sev >= 3) { const c2 = yield* ask(P, '항명죄', `${PUN[sev]}. 이대로 받아들일 것인가.`, [['받아들인다', PUN[sev]], ['밤을 틈타 달아난다', '탈주']], sev >= 4 ? 1 : 0, mo); if (c2 === 1) return yield* desert(P, S, mo); }
    }
  }
  st.punish[PUN[sev]] = (st.punish[PUN[sev]] || 0) + 1;
  say(P, PUN_T[sev], 'ng', mo);
  if (sev === 0) { P.merit = Math.max(0, (P.merit || 0) - 10); }
  else if (sev === 1) { P.merit = Math.max(0, (P.merit || 0) - 15); i.hurtMe(P, 1, { why: '곤장을 맞고' }); }
  else if (sev === 2) { P.merit = Math.max(0, (P.merit || 0) - 30); const u0 = v.unit || 0; v.unit = Math.round(u0 * 0.5); v.score -= 1; if (u0 - v.unit) say(P, `단원 ${LIFE.menWord(u0 - v.unit)}이 다른 단으로 옮겨졌다. 남은 이는 ${LIFE.menWord(v.unit)}이다.`, 'muted', mo); }
  else if (sev === 3) { P.merit = Math.max(0, (P.merit || 0) - 40); const u0 = v.unit || 0; v.unit = Math.round(u0 * 0.4); S.at = now(P) + 3; v.score -= 1; if (u0 - v.unit) say(P, `갇힌 사이 단원 ${LIFE.menWord(u0 - v.unit)}이 다른 단으로 옮겨졌다. 남은 이는 ${LIFE.menWord(v.unit)}이다.`, 'muted', mo); }
  else {
    // 형장: 마지막 순간 감형이 오기도 한다
    if (P.R() < 0.55) { say(P, '형장에 무릎을 꿇었다. 칼이 올라가는 순간 전령이 말을 달려왔다. "멈춰라!" 맹의 어른들이 감형을 내렸다. 군옥 석 달로 바뀌었다.', 'big', mo); P.merit = Math.max(0, (P.merit || 0) - 50); v.unit = Math.round((v.unit || 0) * 0.3); S.at = now(P) + 3; }
    else { i.die(P, `${S.v.hq}의 군령을 어긴 죄로 ${S.v.front}의 진 앞에서 참수되었다`, 'execution'); return { ok: false }; }
  }
  if (od.just === false && sev <= 2) i.addFame(P, 200 + (P.realm || 0) * 100, 'fame'); // 부당한 명을 거부한 일은 소문이 난다
  return { ok: false };
}
// 탈주: 파문·수배·추격. 그리고 길을 고른다
function* desert(P, S, mo) {
  const i = I(), st = WL.stats, v = S.v; st.desert++;
  const fid = P.member && P.member.fid, side = i.sideOf(P);
  say(P, `삼경에 막사 뒤 목책을 넘었다. ${v.front}의 횃불이 멀어졌다.`, 'ng', mo);
  P.flags.deserter = { y: P.year, hq: v.hq, fid };
  if (P.member && LIFE.expel) LIFE.expel(P, '군령을 어기고 진을 버렸다.');
  if (fid) i.repAdd(P, fid, -100);
  for (const f of (G.FACTIONS || []).filter(f => f.t === (side === '마' ? '마' : '정') && f.id !== fid)) i.repAdd(P, f.id, -15);
  i.addFame(P, 1000 + (P.realm || 0) * 500, 'infamy');
  const bounty = Math.round(50 + Math.pow(3, Math.min(7, P.realm || 1)) * 5);
  say(P, `보름 뒤 저잣거리마다 방이 붙었다. 「${v.hq}의 탈영자 ${P.name}. 목을 가져오는 자에게 ${(LIFE.moneyWord || i.money)(bounty)}.」`, 'ng', mo);
  if (i.addHook && fid) { const n = i.makeNpc(P, `${i.facDef(fid).n}의 추격자`, [0, 1], { fac: i.facDef(fid) }); n.org = i.facDef(fid).n; n.fid = fid; i.addHook(P, { k: '사문의 추격', n, due: P.year + 1 + Math.floor(P.R() * 2), why: '진을 버리고 달아난 일', u: { fid } }); }
  // 다른 길
  const sa = (G.FACTIONS || []).filter(f => f.t === '사' && ['sect', 'shadow', 'gang', 'fort'].includes(f.lad) && i.factionAlive(P, f.id) && !(P.flags.shut || []).includes(f.id));
  const opts = [];
  if (sa.length) opts.push([`${pk(P, sa).n}에 몸을 의탁한다`, '사파는 쫓기는 자를 묻지 않는다. 대신 정파와는 등진다', 'sa']);
  opts.push(['낭인으로 떠돈다', '어디에도 매이지 않는다. 추격은 이어진다', 'ronin'], ['이름을 바꾸고 숨는다', '추격과 노림이 한동안 덜하다. 이름을 떨칠 수 없다', 'hide']);
  const ch = yield* ask(P, '쫓기는 몸', '이제 어디로 갈 것인가.', opts, good(P) ? opts.length - 1 : 0, mo);
  const k = opts[ch][2];
  if (k === 'sa') { const f = sa.find(x => opts[ch][0].startsWith(x.n)) || sa[0]; P._betray = true; i.join(P, f.id, '쫓기는 몸을 받아 준 곳은 사파였다. ', 0); P._betray = false; }
  else if (k === 'ronin') { P.flags.ronin = true; say(P, '칼 한 자루와 보따리 하나. 낭인이 되었다.', 'muted', mo); }
  else { P.flags.alias = { y: P.year, until: P.year + 6 }; say(P, '수염을 기르고 이름을 바꿨다. 아는 얼굴을 만나면 고개를 숙이고 지나간다.', 'muted', mo); }
  P.events.push(`${P.age}세에 ${v.front}의 진에서 탈주했다`);
  if (i.addAch) i.addAch(P, '탈영');
  return { end: { quit: true, keepUnit: false } };
}
// 숨은 이름은 노림을 덜 받는다(peril.js heatOf가 곱한다)
WL.perilMul = P => P.flags.alias && P.year < P.flags.alias.until ? 0.6 : 1;

// 1'. 소집 전쟁에서 주목도가 부른 일
WL.marked = function* (P, S, mo) {
  const i = I(), v = S.v, h = WL.heat(P); v.marked = (v.marked || 0) + 1;
  const k = pk(P, ['assassin', 'champ', 'ambush']); WL.stats.heatEv['c_' + k] = (WL.stats.heatEv['c_' + k] || 0) + 1;
  if (k === 'champ') {
    const n = i.makeNpc(P, `${v.foe}의 고수`, [0, 1], { fac: v.foeFid ? i.facDef(v.foeFid) : undefined }); n.org = v.foe; /* 저쪽 고수는 저쪽 세력의 자리 폭(2026-12-09) */
    const ch = yield* ask(P, '나를 찾는 칼', `${v.foe} 쪽에서 ${J(n.name, '이가')} 홀로 진 앞에 나왔다. "${P.name}! 네 이름을 듣고 왔다. 나와라." ${heatWord(h)}.`, [['나간다', '이기면 진의 기세가 오른다'], ['응하지 않는다', '진의 사기가 꺾인다']], 0, mo);
    if (ch === 1) { v.mor = Math.max(0, (v.mor ?? 60) - 8); say(P, `진문을 닫았다. ${J(n.name, '이가')} 해 질 때까지 내 이름을 부르며 비웃었다.`, 'muted', mo); return { ok: false }; }
    const r = yield* i.fightAsk(P, n, '나를 찾는 칼', { lethal: true });
    if (!P.alive) return { ok: false };
    if (r && r.win) { v.score += 1; WL.heatAdd(P, 6); say(P, `${J(n.name, '이가')} 쓰러졌다. 우리 진에서 함성이 터졌다. 저쪽은 내 이름을 더 깊이 새겼다.`, 'big', mo); return { ok: true, big: true }; }
    return { ok: false };
  }
  if (k === 'assassin') {
    const r = i.check(P, '수읽기', 50 + h / 4, (P.real || 0) / 80, '자객');
    if (r.ok) { const n = i.makeNpc(P, '자객', [-1, 0], {}); say(P, '밤중에 막사 휘장이 소리 없이 갈렸다. 깨어 있었다.', 'ng', mo); const f = yield* i.fight(P, n, { title: '진중의 자객', noGap: true }); if (!P.alive) return { ok: false }; say(P, f.win ? `자객의 품에서 ${v.foe}의 패가 나왔다.` : '자객은 어둠 속으로 사라졌다.', f.win ? 'ok' : 'ng', mo); if (!f.win) i.hurtMe(P, 1, { why: '진중의 자객에게' }); return { ok: !!f.win }; }
    say(P, `밤중에 스며든 자객의 칼이 어깨를 갈랐다. ${heatWord(h)}.`, 'ng', mo); i.hurtMe(P, 2, { why: '진중의 자객에게' }); return { ok: false };
  }
  // 매복: 순찰 길에서 나를 노린 무리
  const g = i.foeGroup(P, `${v.foe}의 매복조`, null, Math.max(4, Math.round((v.unit || 8) * 0.7)));
  say(P, `순찰 길 갈대밭에서 화살이 날아왔다. 내 깃발을 노린 ${v.foe}의 매복이다. ${heatWord(h)}.`, 'ng', mo);
  P._squadAvg = v.unitAvg != null ? v.unitAvg : null; let r; try { r = yield* i.squadFight(P, Math.max(1, v.unit || 1), g); } finally { P._squadAvg = null; }
  if (!P.alive) return { ok: false };
  const ok = !!(r && r.win); if (v.unit) v.unit = Math.max(0, v.unit - Math.round(v.unit * (ok ? 0.08 : 0.25)));
  say(P, ok ? '매복을 뚫고 나왔다.' : '매복에 걸려 단원 여럿을 잃고 겨우 빠져나왔다.', ok ? 'ok' : 'ng', mo); v.score += ok ? 1 : -1;
  return { ok };
};

// 4. 그 밖의 진중의 일
WL.turn = function* (P, S, mo) {
  const i = I(), v = S.v; v.turns = (v.turns || 0) + 1;
  const w4 = (l, x) => P.walks ? l.concat([x]) : l; // 넷째 길(v4: 선택지는 둘 아니면 넷)
  const ks = ['defect', 'snitch', 'captive', 'credit'].filter(k => !(v.turnSeen || []).includes(k));
  // 적장이 「그대 이름을 들었다」며 겨룸을 청하는 것은 이름이 났거나 이 싸움에서 공을 세운 사람에게만(원장 L-A390)
  const named = v.mercy || v.hero || (i.stageOf && i.stageOf(Math.max(P.fame || 0, P.infamy || 0)) >= 2);
  if (named && S.n.cmdr && S.n.cmdr.alive !== false && !(v.turnSeen || []).includes('feud')) ks.push('feud');
  const k = pk(P, ks); (v.turnSeen = v.turnSeen || []).push(k); WL.stats.turn[k] = (WL.stats.turn[k] || 0) + 1;
  if (k === 'defect') {
    const ch = yield* ask(P, '밀사', `밤에 ${v.foe}의 밀사가 찾아왔다. "그대 같은 무인이 남의 사석 노릇이나 하다 죽기엔 아깝소. 우리 쪽으로 오면 단 하나를 통째로 맡기겠소."`, w4([['밀사를 내쫓는다', '의리'], ['받아들이는 척하며 저쪽 사정을 캔다', '지략. 들키면 내 쪽에서 의심받는다'], ['넘어간다', '배신. 지금 진을 버리고 저쪽에 선다']], ['무엇이 불안해서 나를 부르는지 묻는다', '대답에서 저쪽 사정을 짐작한다']), zhi(P) >= 60 ? 1 : 0, mo);
    if (ch === 3) { v.score += 1; say(P, `밀사는 웃기만 하다가, 저쪽에 앞장설 무인이 얼마 남지 않았다는 말을 흘렸다. 그러고는 답을 기다리겠다며 돌아갔다. 이튿날 그 말을 군막에 전했다.`, 'muted', mo); return { ok: true }; }
    if (ch === 0) { P.merit = (P.merit || 0) + 3; say(P, '밀사를 묶어 군막에 넘겼다.', 'ok', mo); return { ok: true }; }
    if (ch === 1) { const r = i.check(P, '지략', 55, 0, '밀사'); if (r.ok) { v.score += 2; say(P, '사흘 밤을 밀사와 술을 마셨다. 저쪽 진의 약한 곳 둘을 알아냈다.', 'ok', mo); return { ok: true }; } say(P, '밀사와 만나는 것을 누군가 보았다. 군막에 불려 갔다.', 'ng', mo); return yield* punish(P, S, { just: true, sev: 1 }, mo, 1); }
    // 넘어간다
    const fid = v.foeFid; WL.stats.desert++; P.flags.deserter = { y: P.year, hq: v.hq, fid: P.member && P.member.fid, turned: v.foe };
    say(P, `단원 몇을 데리고 ${v.foe}의 진으로 넘어갔다. 뒤에서 누군가 내 이름을 부르며 욕을 했다.`, 'big', mo);
    if (fid && i.factionAlive(P, fid) && !(P.flags.shut || []).includes(fid)) { P._betray = true; i.join(P, fid, `${v.foe}의 깃발 아래 섰다. `, 1); P._betray = false; }
    else { if (P.member && LIFE.expel) LIFE.expel(P, '전장에서 적에게 넘어갔다.'); P.flags.ronin = true; }
    i.addFame(P, 1500 + (P.realm || 0) * 500, 'infamy'); P.events.push(`${P.age}세에 ${v.front}에서 ${v.foe} 쪽으로 넘어갔다`);
    return { end: { quit: true } };
  }
  if (k === 'snitch') {
    const who = i.makeNpc(P, '단원', [-2, -1]);
    const r = i.check(P, '수읽기', 55, 0, '밀고');
    if (!r.ok) { v.score -= 1; v.unit = Math.max(0, (v.unit || 0) - Math.max(1, Math.round((v.unit || 0) * 0.15))); say(P, `저쪽이 우리 길을 알고 기다리고 있었다. 나중에야 단원 ${J(who.name, '이가')} 저쪽에 길을 팔았다는 것을 알았다. 그는 이미 사라진 뒤였다.`, 'ng', mo); return { ok: false }; }
    const ch = yield* ask(P, '밀고', `단원 ${J(who.name, '이가')} 밤마다 진 밖으로 나간다. 뒤를 밟아 보니 ${v.foe} 쪽 사람과 만났다.`, w4([['그 자리에서 잡아 군막에 넘긴다', '공이 된다'], ['모른 척 거짓 길을 흘린다', '지략. 저쪽을 함정으로 끌어들인다'], ['불러서 까닭을 묻는다', '사람을 얻을 수도, 놓칠 수도 있다']], ['진 밖으로 나가는 길을 막아 둔다', '더는 새어 나가지 않는다. 그 사람은 그대로 남는다']), zhi(P) >= 60 ? 1 : 0, mo);
    if (ch === 3) { v.unit = Math.max(0, (v.unit || 0) - 1); say(P, `밤번을 두 배로 늘리고 진 뒤의 샛길을 막았다. ${J(who.name, '은는')} 며칠을 서성이다가 고향에 가겠다며 단을 떠났다. 저쪽으로 새는 말은 없어졌다.`, 'muted', mo); return { ok: true }; }
    if (ch === 0) { P.merit = (P.merit || 0) + 5; say(P, `${J(who.name, '을를')} 묶어 군막에 넘겼다. 다음 날 아침 진 앞에 그의 목이 걸렸다.`, 'muted', mo); return { ok: true }; }
    if (ch === 1) { const r2 = i.check(P, '지략', 55, 0, '역이용'); v.score += r2.ok ? 2 : -1; say(P, r2.ok ? '거짓 길을 흘렸다. 저쪽 한 무리가 빈 골짜기로 들어갔다가 우리 화살 아래 쓰러졌다.' : `${J(who.name, '이가')} 눈치를 채고 달아났다. 거짓 길은 쓸모가 없어졌다.`, r2.ok ? 'ok' : 'ng', mo); return { ok: r2.ok }; }
    const r3 = i.check(P, '풍모', 50, 0, '설득');
    if (r3.ok) { i.meet(P, who, '수하'); who.bond = Math.max(who.bond || 0, 40); v.score += 1; say(P, `${J(who.name, '은는')} 고향의 노모가 저쪽에 잡혀 있다고 털어놓았다. 거꾸로 저쪽에 거짓을 흘려 주겠다고 했다.`, 'ok', mo); return { ok: true }; }
    say(P, `${J(who.name, '은는')} 입을 다물었다가 그날 밤 달아났다.`, 'ng', mo); return { ok: false };
  }
  if (k === 'captive') {
    const n = Math.max(2, Math.round((v.unit || 8) * 0.3)); const fee = Math.round(n * (3 + (P.realm || 1)));
    const ch = yield* ask(P, '포로', `싸움 끝에 ${v.foe}의 무사 ${LIFE.menWord(n)}을 사로잡았다. 다친 이도 있다. 어떻게 할 것인가.`, [['풀어 준다', '이름이 맑아진다. 저쪽 사기가 흔들린다'], ['벤다', '악명. 저쪽이 이를 간다'], ['몸값을 받고 돌려보낸다', `약 ${i.money(fee)}`], ['내 단에 거둔다', '풍모. 따르는 이가 는다']], good(P) ? 0 : 2, mo);
    if (ch === 0) { i.addFame(P, 200 + (P.realm || 0) * 100, 'fame'); v.mor = Math.min(100, (v.mor ?? 60) + 2); v.mercy = 1; say(P, '포로들을 풀어 주었다. 하나가 돌아서서 깊이 고개를 숙였다.', 'ok', mo); }
    else if (ch === 1) { P.kills = (P.kills || 0) + n; i.addFame(P, 400 + (P.realm || 0) * 200, 'infamy'); WL.heatAdd(P, 6); if (good(P)) P.align = clamp((P.align || 0) - 6, -100, 100); say(P, `${LIFE.menWord(n)}을 베었다. 저쪽 진에서 밤새 곡소리가 났다.`, 'ng', mo); }
    else if (ch === 2) { P.wealth += fee; say(P, `몸값 ${i.money(fee)}을 받고 돌려보냈다.`, 'muted', mo); }
    else { const r = i.check(P, '풍모', 55, 0, '포로'); if (r.ok) { v.unit = (v.unit || 0) + Math.ceil(n / 2); say(P, `${LIFE.menWord(Math.ceil(n / 2))}이 내 단에 남겠다고 했다.`, 'ok', mo); } else say(P, '거둔 포로들이 밤사이 달아났다.', 'ng', mo); }
    return { ok: true };
  }
  if (k === 'credit') {
    const B = boss(P, S);
    const ch = yield* ask(P, '공 다툼', `지난 싸움의 공이 장부에 오르는 날이다. ${J(B.name, '이가')} 내 단이 세운 공을 자기 휘하의 공으로 올렸다.`, [['참는다', '공은 잃지만 윗선과 척지지 않는다'], ['따진다', '풍모. 지면 윗선과 척진다'], ['단원들 몫만은 챙겨 달라 한다', '내 공은 놓고 단원들의 마음을 얻는다']], 2, mo);
    if (ch === 0) { P.merit = Math.max(0, (P.merit || 0) - 8); say(P, '입을 다물었다. 단원들이 나를 보는 눈이 조금 식었다.', 'muted', mo); return { ok: true }; }
    if (ch === 1) { const r = i.check(P, '풍모', 58, 0, '공 다툼'); if (r.ok) { P.merit = (P.merit || 0) + 10; say(P, '단원들과 증인을 세워 따졌다. 공은 내 단의 것으로 바로잡혔다.', 'ok', mo); return { ok: true }; } i.meet(P, B, '원수'); B.bond = Math.min(B.bond || 0, -20); say(P, `따졌지만 장부는 바뀌지 않았다. ${J(B.name, '은는')} 그날 이후 나를 보지 않는다.`, 'ng', mo); return { ok: false }; }
    P.merit = Math.max(0, (P.merit || 0) - 5); v.unitAvg = (v.unitAvg || 1) + 0.05; v.mor = Math.min(100, (v.mor ?? 60) + 6); say(P, '내 몫을 단원들에게 나눠 달라 했다. 단원들이 술잔을 들고 내 막사로 왔다.', 'ok', mo); return { ok: true };
  }
  // 적장과의 은원
  const c = S.n.cmdr;
  const ch = yield* ask(P, '적장', `${v.foe}의 ${J(c.name, '이가')} 사람을 보내왔다. "${v.mercy ? '그대가 내 사람들을 살려 보냈다고 들었다. 빚은 갚는다.' : '그대 이름을 들었다. 졸개들 피를 그만 흘리고 둘이서 끝을 보자.'}"`, v.mercy ? [['답례를 받는다', '저쪽이 한 번 길을 비켜 준다'], ['전장에서 은혜는 없다며 돌려보낸다', '저쪽이 이를 악문다']] : [['홀로 나간다', '생사결이 아닌 겨룸. 이기면 진의 기세가 오른다'], ['응하지 않는다', '저쪽이 겁쟁이라 부른다']], 0, mo);
  if (v.mercy) { if (ch === 0) { v.score += 1; i.meet(P, c, '은인'); say(P, `그 달 ${c.name}의 무리는 우리 단 앞을 비켜 갔다.`, 'ok', mo); return { ok: true }; } say(P, '사자를 돌려보냈다.', 'muted', mo); return { ok: true }; }
  if (ch === 1) { v.mor = Math.max(0, (v.mor ?? 60) - 5); say(P, `${J(c.name, '은는')} 진 앞에서 나를 겁쟁이라 불렀다.`, 'muted', mo); return { ok: false }; }
  const r = yield* i.fightAsk(P, c, '적장과의 겨룸', { spar: true });
  if (!P.alive) return { ok: false };
  if (r && r.win) { v.score += 2; WL.heatAdd(P, 8); i.meet(P, c, '숙적'); say(P, `${J(c.name, '이가')} 칼을 거두고 고개를 숙였다. "다음엔 이렇게 끝나지 않을 것이다."`, 'big', mo); return { ok: true, big: true }; }
  i.meet(P, c, '숙적'); say(P, `${J(c.name, '이가')} 칼끝을 내 목에 댔다가 거두었다. "아직이다."`, 'ng', mo); return { ok: false };
};
})(typeof window !== 'undefined' ? window : globalThis);
