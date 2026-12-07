// 특수 병장과 전력(2026-12-07 사용자: 「무장 상태 보유한 특수(독 철 탄 기관(방어시) 진법 이런거 구현도 해줘」). LIFE.WAR.A. docs/p33-talent.md 2장
//  세력이 지니는 다섯 가지: 독(독 무기·독 연기·우물 독, 해독약 재고가 막는다), 철갑(정면·수성에 강하고 행군이 느리다),
//  화탄(숯과 화약: 벽력탄·화공·야습, 비·눈에 약하다), 기관(지킬 때만: 함정·노궁·기관진, 짓는 데 철·은자·기관 장인),
//  진법(진형 보정, 양쪽이 다 펼치면 진법 파훼 대결). 상대 세력도 제 내력만큼 지닌다(당가·오독문은 독, 제갈세가는 진법·기관, 관부는 철갑·화기).
//  얻는 길: 장터·장인·인재(engine/recruit.js). 효과는 war.js tacMul(수마다 배율)·결전 합(round)에 붙는다. 세력 탭에 보유 상태를 보인다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE || !LIFE.WAR) return;
const W = LIFE.WAR, I = () => LIFE._in;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const J = (w, p) => I().J(w, p);
const A = W.A = { stats: { bomb: 0, poisonUse: 0, poisonHit: 0, antidote: 0, trap: 0, formDuel: 0, formWin: 0, well: 0, built: {}, foeHas: {} } };
const KEYS = ['독', '철갑', '화탄', '기관', '진법'];
const MAX = { 독: 3, 철갑: 2, 화탄: 99, 기관: 3, 진법: 2 };
const LVN = ['없다', '조금', '갖췄다', '이름났다'];

// 세력의 내력(상대 세력·내 사문이 처음부터 지닌 것)
const INNATE = {
  tang: { 독: 3, 기관: 2, 화탄: 1, 해독: 0.9 }, wudu: { 독: 3, 해독: 0.8 }, zhuge: { 진법: 2, 기관: 3 }, yaowang: { 해독: 1, 독: 1 }, shenyi: { 해독: 0.8 },
  demon: { 독: 1, 철갑: 1, 진법: 1 }, riyue: { 독: 1, 철갑: 1, 진법: 1 }, mingjiao: { 화탄: 1, 진법: 1 }, blood: { 독: 2 }, jiangshi: { 독: 2 }, baijiao: { 독: 1 },
  jinyiwei: { 철갑: 1, 화탄: 1 }, dongchang: { 철갑: 2, 화탄: 1 }, xichang: { 철갑: 2, 화탄: 1 }, jinjun: { 철갑: 2, 화탄: 2 }, liushan: { 철갑: 1 },
  smithunion: { 철갑: 2 }, shaolin: { 진법: 2, 기관: 1 }, wudang: { 진법: 2 }, quanzhen: { 진법: 2 }, kuangfeng: { 철갑: 1 }, river: { 화탄: 1 }, haisha: { 화탄: 1 }, dongting18: { 화탄: 1 },
  salmun: { 독: 2 }, anlong: { 독: 1, 기관: 1 }, yinzhe: { 기관: 2, 진법: 1 }, peng: { 철갑: 1 }, namgung: { 진법: 1 }, murong: { 진법: 1 },
};
function innate(fid) {
  const f = fid && I().facDef(fid); if (!f) return {};
  const o = Object.assign({}, INNATE[fid] || {});
  if (f.lad === 'sect' && (f.prestige || 1) >= 2) o.진법 = Math.max(o.진법 || 0, 1);
  if (f.lad === 'clan') o.기관 = Math.max(o.기관 || 0, 1); // 세가의 장원에는 대개 기관이 있다
  if ((f.prestige || 1) >= 3) { o.철갑 = Math.max(o.철갑 || 0, 1); o.기관 = Math.max(o.기관 || 0, 2); }
  return o;
}
A.innate = innate;
// 내 세력이 지닌 것: 세력 상태(h.ars) + 내 사문의 내력(맹주·수장이 문파 사람이면)
function arsOf(P) { const h = W.host(P); h.ars = h.ars || { 독: 0, 철갑: 0, 화탄: 0, 기관: 0, 진법: 0 }; if (h.antidote == null) h.antidote = 0; return h.ars; }
A.arsOf = arsOf;
function mine(P) {
  const a = Object.assign({}, arsOf(P)), inn = innate(P.member && P.member.fid);
  for (const k of ['독', '철갑', '기관', '진법']) a[k] = Math.max(a[k] || 0, inn[k] || 0);
  a.해독 = inn.해독 || 0; a.bomb = a.화탄; a.화탄 = 0; return a;
}
const bombLv = (stock, men) => stock >= Math.ceil(men / 30) ? 2 : stock >= Math.ceil(men / 60) ? 1 : 0;

// ---------- 원정 시작: 양쪽 병장 ----------
A.begin = function (P, X) {
  const i = I(), st = A.stats, h = W.host(P);
  X.myArs = mine(P);
  const fo = innate(X.o.fid); const pr = X.o.prestige || 1;
  if (X.o.coal) { fo.진법 = Math.max(fo.진법 || 0, 1); fo.철갑 = Math.max(fo.철갑 || 0, 1); }
  fo.bomb = fo.화탄 ? Math.ceil(X.foe.men / (fo.화탄 >= 2 ? 25 : 50)) : 0; fo.화탄 = 0;
  // 지키는 쪽만 제 본거지의 기관을 쓴다
  if (X.o.attack) { X.myArs.기관 = 0; } else fo.기관 = 0;
  X.foe.ars = fo; X.ab = { log: {} };
  for (const k of KEYS) if (fo[k] || (k === '화탄' && fo.bomb)) st.foeHas[k] = (st.foeHas[k] || 0) + 1;
  // 철갑은 무겁다: 치러 가는 길이 하루 더 걸린다
  if (X.o.attack && X.myArs.철갑 >= 1) { const extra = Math.ceil(X.me.men / 25); X.s.식 = Math.max(0, X.s.식 - extra); X.B.mom -= 4 * X.myArs.철갑; X.log(`철갑을 실은 수레가 무거워 길이 하루 늦었다. 군량 ${extra}섬이 더 들었다.`, 'muted'); }
  // 이름난 군사의 병참: 수레를 줄이고 길을 줄였다
  if (X.strat && X.strat.spec === '병참') { const back = Math.ceil(X.me.men / 25); X.s.식 += back; X.B.mom += 4; X.log(`${X.strat.self ? '' : `군사 ${X.strat.name}의 `}병참 셈이 밝았다. 수레를 줄이고 지름길을 잡아 군량 ${back}섬을 아꼈다.`, 'ok'); }
  // 상대의 병장을 미리 알면(척후·수읽기) 상태 줄에 보인다
  void i; void h;
};
// 저쪽 병장 한 줄(장면 글)
A.foeLine = function (X) { const f = X.foe.ars || {}, l = []; if (f.독) l.push('독'); if (f.철갑) l.push('철갑'); if (f.bomb) l.push('화탄'); if (f.기관) l.push('기관'); if (f.진법) l.push('진법'); return l.length ? `저쪽이 지닌 것: ${l.join('·')}` : ''; };

// ---------- 수마다 배율(war.js tacMul이 부른다. 힌트·자동 선택에도 그대로 들어간다) ----------
function cover(X, mineSide) {
  // 상대 독을 막는 몫: 내 쪽은 해독약 재고, 저쪽은 내력(해독)과 위상
  if (mineSide) { const need = Math.max(1, Math.ceil(X.me.men / 20)); return clamp((X.h.antidote || 0) / need + (X.myArs.해독 || 0), 0, 1); }
  return clamp((X.foe.ars.해독 || 0) + 0.15 * (X.o.prestige || 1), 0, 1);
}
A.tacK = function (X, t, mineSide, sky) {
  const a = mineSide ? X.myArs : X.foe.ars, o = mineSide ? X.foe.ars : X.myArs; if (!a || !o) return 1;
  const side = mineSide ? X.me : X.foe, def = mineSide ? !X.o.attack : X.o.attack;
  let k = 1;
  if (a.독 && ['기습', '매복'].includes(t)) k *= 1 + 0.08 * a.독 * (1 - cover(X, !mineSide));
  if (a.독 && t === '화공') k *= 1 + 0.05 * a.독 * (1 - cover(X, !mineSide));
  if (a.철갑 && ['정면', '수성'].includes(t)) k *= 1 + 0.1 * a.철갑;
  if (a.철갑 && ['기습', '매복'].includes(t)) k *= 1 - 0.05 * a.철갑;
  const bl = bombLv(a.bomb || 0, side.men);
  if (bl && t === '화공') k *= (sky === '비' || sky === '눈') ? 1 : 1 + 0.15 * bl;
  if (bl && t === '기습') k *= (sky === '비' || sky === '눈') ? 0.95 : 1 + 0.06 * bl;
  if (a.기관 && def && t === '수성') k *= 1 + 0.12 * a.기관;
  if (a.기관 && def && t === '매복') k *= 1 + 0.06 * a.기관;
  if (o.기관 && !def && ['정면', '포위', '기습'].includes(t)) k *= 1 - 0.05 * o.기관;
  if (a.진법 && t === '진법') k *= 1 + 0.1 * a.진법;
  // 이름난 군사의 장기
  const sp = mineSide ? X.strat && X.strat.spec : X.foe.sage && X.foe.sage.spec;
  if (sp) {
    if (sp === '화공' && t === '화공') k *= 1.2;
    if (sp === '수공' && (t === '포위' || t === '수성')) k *= sky === '비' ? 1.25 : 1.1;
    if (sp === '이간' && t === '이간') k *= 1.25;
    if (sp === '진법' && t === '진법') k *= 1.2;
    if (sp === '기관' && (t === '매복' || (def && t === '수성'))) k *= 1.12;
    if (sp === '병참' && t === '포위') k *= 1.1;
  }
  return k;
};
// 쓸 수 있는 수가 는다: 진법을 갖췄거나 진법 군사가 있으면 진법, 수공 군사가 있으면 비 오는 날에도 포위
A.avail = function (X, l) {
  if (!l.includes('진법') && ((X.myArs.진법 || 0) >= 1 || (X.strat && X.strat.spec === '진법'))) l.push('진법');
  if (!l.includes('이간') && X.strat && X.strat.spec === '이간' && !X.me.used.이간) l.push('이간');
};

// ---------- 결전 합 하나: 소모와 한 번 뜨는 장면 ----------
A.round = function (P, X, r, t, ft) {
  const st = A.stats, my = X.myArs, fo = X.foe.ars, lg = X.ab.log, out = { my: 1, fo: 1 };
  const rain = X.B.sky === '비' || X.B.sky === '눈';
  // 화탄: 쓰면 준다. 비·눈이면 젖어 안 터진다
  const useBomb = (side, a, tac, mineSide) => {
    if (!a.bomb || !['화공', '기습'].includes(tac)) return;
    const need = Math.max(1, Math.ceil(side.men / 60));
    if (rain) { if (!lg['wet' + mineSide]) { lg['wet' + mineSide] = 1; X.log(mineSide ? '비에 젖은 화탄 심지가 타들어 가다 꺼졌다. 화탄 상자가 짐만 되었다.' : '저쪽이 던진 화탄이 빗속에서 연기만 내고 꺼졌다.', 'muted'); } return; }
    a.bomb = Math.max(0, a.bomb - need); if (mineSide) arsOf(P).화탄 = Math.max(0, (arsOf(P).화탄 || 0) - need);
    st.bomb++;
    if (!lg['bomb' + mineSide]) { lg['bomb' + mineSide] = 1;
      if (mineSide) { X.foe.mor -= 5; X.log(pk(P, ['벽력탄 수십 개가 저쪽 진 한가운데서 한꺼번에 터졌다. 말이 날뛰고 깃발이 쓰러졌다.', '화약 단지에 불을 붙여 투석기로 날렸다. 천둥 같은 소리에 저쪽 앞줄이 주저앉았다.']), 'ok'); }
      else { X.me.mor -= 5; X.log('저쪽 진에서 시커먼 쇠공이 날아와 터졌다. 벽력탄이다. 우리 쪽 귀가 먹먹해졌다.', 'ng'); } }
  };
  useBomb(X.me, my, t, true); useBomb(X.foe, fo, ft, false);
  // 독: 저쪽 독에 해독약이 모자라면 쓰러지는 자가 나온다
  if (fo.독 && ['기습', '매복', '화공'].includes(ft)) {
    st.poisonHit++;
    const need = Math.max(1, Math.ceil(X.me.men / 20)), have = X.h.antidote || 0, use = Math.min(have, need);
    X.h.antidote = have - use; if (use) st.antidote++;
    if (use >= need || (X.myArs.해독 || 0) >= 0.8) { if (!lg.anti) { lg.anti = 1; X.log(`저쪽 칼끝과 연기에 독이 묻어 있었다. ${use ? `미리 들인 해독약 ${use}첩을 나눠 물렸다` : '사문의 해독법으로 버텼다'}. 쓰러진 이는 많지 않았다.`, 'ok'); } }
    else { const d = Math.max(1, Math.round(X.me.men * 0.02 * fo.독)); X.me.men -= d; X.me.lost += d; X.me.mor -= 4; if (!lg.pois) { lg.pois = 1; X.log(`저쪽 ${fo.독 >= 3 ? '독문의 ' : ''}독 연기가 바람을 타고 넘어왔다. 해독약이 모자랐다. ${d}명이 입에 거품을 물고 쓰러졌다.`, 'ng'); } }
  }
  if (my.독 && ['기습', '매복', '화공'].includes(t)) { st.poisonUse++; if (!lg.mypois) { lg.mypois = 1; X.log('칼날과 화살촉에 독을 먹였다. 스치기만 해도 저쪽이 비틀거렸다.', 'muted'); if ((P.align || 0) > 30) P.align -= 1; } }
  // 기관: 지키는 쪽 본거지로 들어오는 수는 함정·노궁에 사람을 잃는다
  const trap = (def, atk, lv, tac, mineDef) => {
    if (!lv || !['정면', '포위', '기습'].includes(tac)) return;
    const d = Math.max(1, Math.round(atk.men * 0.015 * lv)); atk.men -= d; if (!mineDef) X.me.lost += d; st.trap++;
    if (!lg['trap' + mineDef]) { lg['trap' + mineDef] = 1; X.log(mineDef ? pk(P, [`목책 아래 땅이 꺼지며 저쪽 앞줄이 구덩이로 떨어졌다. 담 위의 노궁이 한꺼번에 울렸다. 저쪽 ${d}명이 쓰러졌다.`, `저쪽이 산문 앞 돌계단에 발을 딛자 기관이 돌았다. 쇠살이 쏟아졌다. 저쪽 ${d}명이 쓰러졌다.`]) : `저쪽 장원의 기관이 돌았다. 숨은 노궁과 구덩이에 우리 쪽 ${d}명이 쓰러졌다.`, mineDef ? 'ok' : 'ng'); }
  };
  trap(X.me, X.foe, my.기관, ft, true); trap(X.foe, X.me, fo.기관, t, false);
  // 진법 파훼: 양쪽이 다 진을 펼치면 진을 읽는 쪽이 이긴다
  if (t === '진법' && (ft === '진법' || fo.진법 >= 2)) {
    st.formDuel++;
    const mz = (X.strat ? X.strat.zhi : X.B.zhi) + (my.진법 || 0) * 10 + (X.strat && X.strat.spec === '진법' ? 12 : 0);
    const fz = 55 + (fo.진법 || 0) * 10 + (X.foe.sage ? X.foe.sage.zhi - 55 + (X.foe.sage.spec === '진법' ? 12 : 0) : 0);
    const win = P.R() < clamp(0.5 + (mz - fz) / 60, 0.1, 0.9);
    if (win) { st.formWin++; out.my = 1.25; X.log(`저쪽도 진을 펼쳤다. 깃발 신호를 셋 읽고 나니 생문(生門)이 보였다. 그쪽으로 찔러 들어가 진의 눈을 깼다. 진법 파훼였다.`, 'ok'); }
    else { out.fo = 1.25; X.log('저쪽 진은 돌고 또 돌았다. 들어간 이들이 같은 자리를 맴돌다 갇혔다. 진을 읽지 못했다.', 'ng'); }
  }
  return out;
};

// 우물 독: 척후에서 고르는 길(독을 지녔을 때). 저쪽이 크게 무너지지만 악명이 크다
A.scoutOpts = function (P, X, opts) {
  if ((X.myArs.독 || 0) >= 2 && !X.o.short) opts.push(['저쪽 진의 우물과 물길에 독을 푼다', '독. 저쪽 사기와 머릿수가 크게 꺾인다. 소문이 나면 악명이 크다', 'well']);
};
A.scoutDo = function (P, X, k) {
  if (k !== 'well') return false;
  const i = I(); A.stats.well++;
  const d = Math.round(X.foe.men * 0.08); X.foe.men -= d; X.foe.mor -= 15; X.foe.sup = Math.min(X.foe.sup, 0.7);
  i.addFame(P, 2000 * (X.o.prestige || 1), 'infamy'); if ((P.align || 0) > -100) P.align = clamp((P.align || 0) - 12, -100, 100);
  X.log(`밤에 날랜 이들이 저쪽 진 위쪽 물길에 독 자루를 풀었다. 이틀 뒤 저쪽 진에서 곡소리가 났다. ${d}명이 물을 마시고 쓰러졌다. 강호는 이 일을 오래 기억할 것이다.`, 'ng');
  return true;
};

// ---------- 얻는 길: 장터·장인·인재 ----------
// recruit.js의 인재(장인·진법 고수)와 이름난 군사가 있으면 짓는 길이 열린다
const crafts = P => { const l = (P.rc && P.rc.staff || []).filter(s => { const b = (P.bonds || []).find(x => x.id === s.id); return b && b.alive !== false && !b.captive; }); return new Set(l.map(s => s.craft).filter(Boolean)); };
A.offers = function (P) {
  const i = I(), C = i.commandOf && i.commandOf(P); if (!C || P.age < 20) return [];
  const h = W.host(P), a = arsOf(P), s = W.store(P), men = Math.max(10, i.myMen(P)), cr = crafts(P), money = W.purse(P);
  if (P.year - (h.arsY ?? -9) < 1) return [];
  const out = [], strat = LIFE.WAR.L && LIFE.WAR.L.stratOf(P), sp = strat && strat.spec;
  const go = (k, f) => function* () { h.arsY = P.year; A.stats.built[k] = (A.stats.built[k] || 0) + 1; yield* f(); };
  // 독: 독술사가 있거나 당가·오독문과 사이가 좋으면
  const poisonSrc = cr.has('독') ? '독술사' : ((P.rep || {}).tang || 0) >= 40 ? '사천당가' : ((P.rep || {}).wudu || 0) >= 30 ? '오독문' : null;
  if (a.독 < MAX.독 && poisonSrc) { const c = Math.round((40 + men * 0.6) * (a.독 + 1)); if (money >= c) out.push({ n: poisonSrc === '독술사' ? '독술사에게 독 무기를 맡긴다' : `${poisonSrc}에서 독 무기를 들인다`, hint: `독 ${LVN[a.독]}→${LVN[a.독 + 1]}. 야습·매복·화공에 독이 묻는다. ${i.money(c)}. 정파의 눈총을 산다`, go: go('독', function* () {
    W.pay(P, c); a.독++; if (P.member && i.facDef(P.member.fid).t === '정') i.addFame(P, 300, 'infamy');
    i.say(P, poisonSrc === '독술사' ? '독술사가 뒤뜰에 솥을 걸었다. 사흘 밤 매캐한 연기가 났다. 칼집마다 검은 기름이 발렸다.' : `${poisonSrc}의 사람이 나무 상자를 내려놓았다. 뚜껑을 열지 말라고 몇 번이나 일렀다.`, 'ok', P.month); }) }); }
  // 해독약
  { const need = Math.ceil(men / 20) * 2; if (h.antidote < need && money >= need * 3) out.push({ n: '해독약을 쟁여 둔다', hint: `독을 쓰는 상대를 만나면 쓰러지는 이가 준다. ${need - h.antidote}첩, ${i.money((need - h.antidote) * 3)}. 지금 ${h.antidote}첩`, go: go('해독', function* () { const n = need - h.antidote; W.pay(P, n * 3); h.antidote = need; i.say(P, `의원에게 해독약 ${n}첩을 지어 오게 했다. 약방 뒤편이 쓴 냄새로 가득했다.`, 'ok', P.month); }) }); }
  // 철갑: 철과 은자
  if (a.철갑 < MAX.철갑) { const iron = Math.ceil(men / 6) * (a.철갑 + 1), c = Math.round(men * 1.5 * (a.철갑 + 1)); if (s.철 >= iron && money >= c && (a.철갑 === 0 || cr.has('무장') || cr.has('대장장이'))) out.push({ n: '철갑을 지어 입힌다', hint: `철갑 ${LVN[a.철갑]}→${LVN[a.철갑 + 1]}. 정면돌파·수성이 강해지고 야습·매복은 둔해진다. 치러 가는 길이 하루 늘어난다. 철 ${iron}짐·${i.money(c)}`, go: go('철갑', function* () { s.철 -= iron; W.pay(P, c); a.철갑++; i.say(P, '대장간 화덕이 보름 동안 꺼지지 않았다. 미늘을 엮은 갑주가 줄지어 걸렸다. 입어 본 이들이 무겁다고 투덜대면서도 웃었다.', 'ok', P.month); }) }); }
  // 화탄: 화약 장인이 있으면 숯으로 만들고, 없으면 비싸게 산다
  { const want = Math.ceil(men / 30) * 2; if (a.화탄 < want) { const n = want - a.화탄, coal = cr.has('화약') ? n * 2 : 0, c = cr.has('화약') ? n * 3 : n * 12;
    if (s.탄 >= coal && money >= c) out.push({ n: cr.has('화약') ? '화약 장인에게 화탄을 만들게 한다' : '흑시장에서 화탄을 사들인다', hint: `화탄 ${n}상자. 화공·야습에 벽력탄이 터진다. 비·눈에는 젖는다. ${coal ? `탄 ${coal}짐·` : ''}${i.money(c)}`, go: go('화탄', function* () { s.탄 -= coal; W.pay(P, c); a.화탄 += n; i.say(P, cr.has('화약') ? '화약 장인이 숯과 초석, 유황을 빻아 쇠공에 채웠다. 마당 끝에서 하나를 시험 삼아 터뜨리자 담장의 기와가 날아갔다.' : '흑시장 상인이 기름종이로 싼 쇠공 상자를 수레에 실어 왔다. 값은 비쌌다. 어디서 났는지는 묻지 않았다.', 'ok', P.month); }) }); } }
  // 기관: 기관 장인이나 기관에 밝은 군사가 있어야 짓는다. 본거지를 지킬 때만 쓴다
  if (a.기관 < MAX.기관 && (cr.has('기관') || sp === '기관')) { const iron = Math.ceil(men / 10) * (a.기관 + 1), c = Math.round((80 + men) * (a.기관 + 1)); if (s.철 >= iron && money >= c) out.push({ n: '본거지에 기관을 짓는다', hint: `기관 ${LVN[a.기관]}→${LVN[a.기관 + 1]}. 지킬 때 수성·매복이 강해지고 쳐들어온 쪽이 함정·노궁에 사람을 잃는다. 철 ${iron}짐·${i.money(c)}`, go: go('기관', function* () { s.철 -= iron; W.pay(P, c); a.기관++; i.say(P, `${cr.has('기관') ? '기관 장인이' : `군사 ${LIFE._in.J(strat.name, '이가')}`} 담장 아래를 파고 돌계단 밑에 쇠살을 묻었다. 망루마다 노궁을 걸었다. 어느 돌을 밟으면 안 되는지는 몇 사람만 안다.`, 'ok', P.month); }) }); }
  // 진법: 진법 고수·진법 군사·내 지략
  if (a.진법 < MAX.진법 && (cr.has('진법') || sp === '진법' || (i.baseOf && i.baseOf(P, '지략') >= 65))) out.push({ n: '진형을 조련한다', hint: `진법 ${LVN[a.진법]}→${LVN[a.진법 + 1]}. 진법이 강해지고, 저쪽도 진을 펼치면 파훼 대결에서 앞선다. 한 해 조련`, go: go('진법', function* () { a.진법++; i.say(P, `새벽마다 연무장에 깃발을 세웠다. ${cr.has('진법') ? '진법 고수' : sp === '진법' ? `군사 ${strat.name}` : '내'}가 북채를 들자 무리가 여덟 갈래로 갈라졌다가 하나로 모였다. 처음엔 서로 부딪쳤지만 달이 바뀔 무렵에는 발이 맞았다.`, 'ok', P.month); }) });
  return out;
};

// ---------- 화면: 세력 탭 ----------
const baseHtml = W.html;
W.html = function (P, esc) {
  const h0 = baseHtml(P, esc); if (!h0) return h0;
  const a = mine(P), h = W.host(P), men = Math.max(10, I().myMen(P));
  const row = (k, v, d) => `<span>${k}</span><b>${v}<small style="display:block;color:var(--ink3)">${d}</small></b>`;
  return h0 + `<div class="h5">특수 병장</div><div class="kv">${row('독', LVN[a.독 || 0], '야습·매복·화공에 독이 묻는다. 척후에서 우물 독(2단계부터, 악명)')}${row('해독약', `${h.antidote || 0}첩`, `상대 독을 막는다. 한 싸움에 ${Math.ceil(men / 20)}첩`)}${row('철갑', LVN[a.철갑 || 0], '정면돌파·수성 강, 야습·매복 둔함, 행군 하루 더')}${row('화탄', `${arsOf(P).화탄 || 0}상자`, `벽력탄. 화공·야습. 비·눈에 젖는다. 한 합에 ${Math.ceil(men / 60)}상자`)}${row('기관', LVN[a.기관 || 0], '지킬 때만: 수성·매복 강, 쳐들어온 쪽이 함정·노궁에 쓰러진다')}${row('진법', LVN[a.진법 || 0], '진법 강, 진법 파훼 대결')}</div>`;
};
})(typeof window !== 'undefined' ? window : globalThis);
