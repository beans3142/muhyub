// 출신·소속에서 자라나는 여러 해의 줄기(src/engine/events/act.js 형식, 2026-12-25 원장 둘째 묶음, 사용자가 줄거리를 보고 승인).
// 한 줄기는 세 막이다. 막마다 고르는 길은 넷까지이고, 앞 막에서 고른 것·출신·스탯·성품·인연이 다음 막의 처지와 길을 바꾼다.
// 줄기마다 끝이 넷에서 여섯이다. 같은 사람이 막을 이어 나온다(P.bonds에 남기고 id로 다시 찾는다).
//  ln_jail    A. 옥의 무인        관아·금의위 군호 집 아이(원장 L-A139)
//  ln_lair    B. 산채로 돌아온 아이  녹림 출신(원장 L-I124·L-I125)
//  ln_caravan C. 상단과 전쟁       상인·장터 가게 집 출신, 정마대전(원장 L-I090)
//  ln_ward    D. 방회 조장의 구역   방회 소속(원장 L-I145)
//  ln_jade    E. 다리 밑의 옥패     거지 출신, 또는 장터·비단 거리 집안에서 주워 온 아이(원장 L-A331·L-I123)
// 진행: src/engine/relationships/ties.js TI.year가 해마다 G.ACT_LINES.year를 부른다. 한 해에 한 막만 연다. 상태는 P.flags.lines[줄기].
(function (G) {
'use strict';
const I = () => G.LIFE._in, A = () => G.LIFE.ACT;
const say = (c, beats, cls) => I().say(c.P, A().render(c, beats), cls || 'muted', c.P.month);
const W = (c, low, hao) => (c.P.age < 20 ? low : hao);
G.ACTS = G.ACTS || {};
const LS = P => (P.flags.lines = P.flags.lines || {});
const oid = P => (P.origin && P.origin.id) || '';
// 줄기의 사람: 처음 부를 때 만들어 인연에 남기고, 다음 막에서는 id로 다시 찾는다
function who(c, key, role, d, o = {}) {
  const P = c.P, st = c.st;
  let n = st[key] != null ? (P.bonds || []).find(b => b.id === st[key]) : null;
  if (!n) { n = I().makeNpc(P, role, d || [0, 0], o.fac ? { fac: o.fac, sex: o.sex } : (o.sex ? { sex: o.sex } : {})); if (o.age != null) n.age = o.age; if (o.org !== undefined) { n.org = o.org; n.fid = o.fid || null; } I().meet(P, n, o.rel || '아는 사람'); st[key] = n.id; }
  c.cast[key] = n; c.label[key] = n.name;
  return n;
}
const step = (c, yrs) => { c.st.a++; c.st.next = c.P.year + yrs; };
function finish(c, end, ev, ach) {
  const P = c.P; c.st.a = 9; c.st.end = end; c.st.endY = P.year;
  if (ev) P.events.push(`${P.age}세에 ${ev}`);
  if (ach) I().addAch(P, ach);
}
const alive = n => n && n.alive !== false;
const kill = (n, c) => { if (n) { n.alive = false; n.died = n.died || c.P.year; } };

// ───────── 줄기 고르기와 진행 ─────────
const LINES = [];
G.ACT_LINES = {
  add: L => LINES.push(L),
  *year(P) {
    if (!P.alive || P.jail || P.captivity || !G.LIFE.ACT || P.plan === '폐관') return;
    const S = LS(P);
    for (const L of LINES) { // 이어 가는 줄기가 먼저다
      const st = S[L.id]; if (!st || st.a >= 9 || st.a < 1 || P.year < (st.next || 0)) continue;
      if (L.hold && L.hold(P, st)) continue;
      if (L.home && away(P)) continue;
      yield* G.LIFE.ACT.run(P, { id: L.id, n: L.n, arg: { line: L.id } }, P.month || 3); return;
    }
    for (const L of LINES) {
      if (S[L.id] || (L.home && away(P)) || !L.start(P) || P.R() >= (L.p || 0.4)) continue;
      S[L.id] = { a: 0, y: P.year };
      yield* G.LIFE.ACT.run(P, { id: L.id, n: L.n, arg: { line: L.id } }, P.month || 3);
      if (S[L.id] && !S[L.id].a) delete S[L.id]; // 감독이 올해 자리를 주지 않아 막이 열리지 않았으면 다음 해에 다시 본다
      return;
    }
  },
};
// home: 고향 고을의 가게·골목에서 벌어지는 줄기는 객지에 나가 있는 동안 열지 않는다(2026-12-26 QA: 호남 설봉산 객지에서 「흑수방에서 내게 맡긴 골목」이 열렸다)
const away = P => !!(P.home && P.place && P.place !== P.home);
const ctxOf = id => (P, t) => { const st = LS(P)[id]; if (!st) return null; return { P, st, cast: {}, label: {} }; };

// =====================================================================
// A. 옥의 무인 — 관아 집 아이
// =====================================================================
const JAIL_HOME = ['clerk', 'officer', 'jailer', 'om_clerkhouse', 'jinyiwei_201']; // jinyiwei_201: v2 게임의 금의위 군호 시작(src/data/world/world.js STARTS.guan)
const armyHome = P => ['officer', 'jinyiwei_201'].includes(oid(P));
G.ACT_LINES.add({ id: 'ln_jail', n: '옥의 무인', p: 0.5,
  start: P => JAIL_HOME.includes(oid(P)) && P.age >= 9 && P.age <= 12 && (P.bonds || []).some(b => alive(b) && (b.rels || []).includes('아버지')) });
function jailCast(c) {
  const P = c.P, st = c.st;
  const dad = (P.bonds || []).find(b => b.id === st.dad) || (P.bonds || []).find(b => alive(b) && (b.rels || []).includes('아버지'));
  if (dad) { st.dad = dad.id; c.cast.dad = dad; c.label.dad = '아버지'; }
  who(c, 'wu', '옥에 갇힌 무인', [1, 2], { sex: 'm', age: 38, org: null });
  if (c.cast.wu && !c.cast.wu.qtool) c.cast.wu.qtool = '도'; // 칼 한 자루를 메고 다니는 칼잡이다. 가르치는 무공도 도법
  { const R2 = { freed: '옥에서 풀려난 무인', escaped: '옥을 빠져나간 무인' }[st.r2]; if (R2 && c.cast.wu) c.cast.wu.role = R2; }
  if (c.cast.wu) c.cast.wu.jail = st.r2 ? 0 : P.year + 1; // 옥에 있는 동안은 장면에 몸을 세우지 않는다(창살 너머 사람이 술잔 들고 거리에 선 그림으로 나왔다, 2026-12-26 QA). src/engine/world/v3core.js가 다른 장면에서도 뺀다 // 옥을 나온 뒤에도 머리에 「옥에 갇힌 무인」이 붙던 것
  who(c, 'boss', armyHome(P) ? '위소의 천호' : '고을 현령', [0, 0], { sex: 'm', age: 52, org: null });
  if (st.gi != null || st.giMet) who(c, 'gi', '무인의 딸', [0, 0], { sex: 'f', age: P.age, org: null });
  c.nat = dad && G.LIFE.BOARD ? G.LIFE.BOARD.nature(dad) : '중용';
  c.label.bossT = armyHome(P) ? '천호' : '현령';
  if (c.cast.boss) c.label.boss = `${c.label.bossT} ${c.cast.boss.name}`; // 아이 눈에 그 사람은 이름보다 자리다
}
G.ACTS.ln_jail = {
  gap: 0, max: null, ctx: (P, t) => { const c = ctxOf('ln_jail')(P, t); if (!c) return null; jailCast(c); return c; },
  happen: [
    // 1막: 열 살 무렵, 옥 담 밑의 아이
    { id: 'a1', again: true, title: '옥 담 밑의 아이', main: 'wu', w: c => (c.st.a === 0 ? 1 : 0),
      open: c => {
        const b = [['nar', '관아 창고에서 은자 상자가 없어졌다. 그날 밤 창고 앞에서 떠돌이 무인 하나가 붙잡혔다. 아버지가 지키는 옥에 그 무인이 들어왔다. 아버지 말로는 이름이 {wu|이라} 했다.'],
          ['nar', '저녁마다 옥 담 밑에 계집아이 하나가 와서 무릎을 안고 앉아 있었다. 무인의 딸이라고 했다. 해가 지면 옥졸이 쫓아냈고, 이튿날 저녁이면 또 와 있었다.']];
        if (c.me.sharp) { c.st.clue = 1; b.push(['nar', '물 길으러 옥 앞을 지나다 창살 사이로 무인의 손을 보았다. 손바닥에 칼 굳은살만 두껍고 손끝은 멀쩡했다. 자물쇠를 따는 손이 아니었다. 창고 열쇠는 {bossT} 나리 허리춤에만 있다고 아버지가 말한 적이 있었다.']); }
        return b;
      },
      opts: c => [
        { id: 'feed', t: '부엌의 찬밥을 몰래 옥에 넣어 준다', hint: '옥졸에게 들키면 아버지 얼굴에 먹칠이다', c: '순발', dc: 40, res: (c, ok) => ok
          ? { beats: [['nar', '저녁상을 물린 뒤 주먹밥 둘을 소매에 넣고 옥 뒤 창살로 갔다. 무인이 손을 뻗어 받았다. 하나는 먹지 않고 품에 넣었다.'], ['wu', '', '하나는 담 밑의 그 아이에게 전해 다오. 그리고 아이야, 나는 그 상자에 손대지 않았다. 열쇠도 없는 사람이 어떻게 문을 열겠느냐.']],
              go: function* (c) { c.st.p1 = 'feed'; c.st.clue = 1; c.cast.wu.bond = (c.cast.wu.bond || 0) + 25; step(c, 2 + Math.floor(c.P.R() * 2)); } }
          : { cls: 'ng', beats: [['nar', '창살 앞에서 옥졸에게 뒷덜미를 잡혔다. 옥졸은 나를 아버지 앞에 끌고 갔다.'], ['dad', '아버지는 아무 말 없이 회초리를 꺾었다. 종아리를 치고 나서야 입을 열었다.', '옥은 아비의 밥줄이다. 다시는 그 앞에 얼씬도 하지 마라.']],
              go: function* (c) { c.st.p1 = 'caught'; step(c, 2 + Math.floor(c.P.R() * 2)); } } },
        { id: 'tell', t: '아버지께 그 무인은 도둑이 아닌 것 같다고 말씀드린다', hint: '아버지가 어떤 사람인지에 달렸다', res: () => {
            const n = c.nat;
            if (n === '강직' || n === '인선') return { beats: [['dad', '아버지는 젓가락을 내려놓고 한참 나를 보았다.', '…그 말, 밖에 나가서는 아무에게도 하지 마라. 아비도 생각하는 게 있다.'], ['nar', '그 뒤로 아버지는 밤늦게까지 옥사 문서를 뒤적였다.']], go: function* (c) { c.st.p1 = 'tell'; c.st.dadKnows = 1; step(c, 2 + Math.floor(c.P.R() * 2)); } };
            if (n === '유아' || n === '반골') return { cls: 'ng', beats: [['dad', '아버지가 밥상을 밀었다.', '관아 일에 애가 무슨 참견이냐. 그 입 때문에 아비가 쫓겨나면 네가 먹여 살릴 테냐.']], go: function* (c) { c.st.p1 = 'scold'; step(c, 2 + Math.floor(c.P.R() * 2)); } };
            return { beats: [['dad', '아버지는 한숨을 쉬었다.', '옳고 그른 걸 가리는 건 위에 계신 분들 몫이다. 우리는 문을 지키는 사람이다.'], ['nar', '그 말이 그날 밤 내내 귀에 남았다.']], go: function* (c) { c.st.p1 = 'hush'; step(c, 2 + Math.floor(c.P.R() * 2)); } };
          } },
        { id: 'away', t: '담 밑의 아이를 못 본 척 지나간다', hint: '', res: () => ({ beats: [['nar', '옥 담을 끼고 돌아가는 길을 버리고 장터 쪽으로 돌아다녔다. 그래도 저녁 무렵이면 담 밑에 앉은 등이 떠올랐다.']], go: function* (c) { c.st.p1 = 'away'; step(c, 2 + Math.floor(c.P.R() * 2)); } }) },
        { id: 'let', t: '옥졸 아저씨에게 엿값을 쥐여 주고 딸을 들여보낸다', hint: '모아 둔 엽전이 다 나간다', c: '언변', dc: 35, res: (c, ok) => (ok && who(c, 'gi', '무인의 딸', [0, 0], { sex: 'f', age: c.P.age, org: null }), ok)
          ? { beats: [['nar', '옥졸은 엽전을 세어 보고 열쇠 꾸러미를 흔들었다. "향 한 대 탈 동안이다." 아이가 옥 안으로 뛰어 들어갔다.'], ['nar', '나오는 길에 아이가 내 앞에 멈춰 섰다. 눈이 붓도록 울었는데 목소리는 또렷했다.'], ['gi', '', '내 이름은 {gi}. 우리 아버지는 그 상자 안 훔쳤어. 언젠가 꼭 갚을게.']],
              go: function* (c) { c.st.giMet = 1; who(c, 'gi', '무인의 딸', [0, 0], { sex: 'f', age: c.P.age, org: null }); c.cast.gi.bond = (c.cast.gi.bond || 0) + 30; c.st.p1 = 'let'; c.st.clue = 1; c.P.wealth = Math.max(0, (c.P.wealth || 0) - 1); step(c, 2 + Math.floor(c.P.R() * 2)); } }
          : { cls: 'ng', beats: [['nar', '옥졸은 엽전만 챙기고 문을 열어 주지 않았다. "꼬마야, 이건 못 본 걸로 해 주마." 담 밑의 아이가 그 모습을 다 보았다.']], go: function* (c) { c.st.p1 = 'cheated'; c.P.wealth = Math.max(0, (c.P.wealth || 0) - 1); step(c, 2 + Math.floor(c.P.R() * 2)); } } },
      ] },
    // 2막: 열셋~열여섯, 처형 방이 붙다
    { id: 'a2', again: true, title: '처형 방', main: 'wu', w: c => (c.st.a === 1 ? 1 : 0),
      open: c => {
        const b = [['nar', '옥사가 끝났다. 관아 앞에 방이 붙었다. 은자 상자를 훔친 무인 {wu|을를} 그믐날 저잣거리에서 목 벤다고 적혀 있었다.']];
        if (c.st.clue) b.push(['nar', '그사이 {boss}의 장원에 새 곳간이 올라갔다. 곳간 문에 관아 창고와 똑같은 쇠 자물쇠가 달려 있었다. 그 열쇠를 가진 사람은 하나뿐이었다.']);
        if (c.st.dadKnows) b.push(['dad', '아버지가 밤에 나를 불렀다. 등잔불이 흔들렸다.', '그 상자, {bossT} 나리가 가져갔다. 아비는 알지만 증거가 없다. 섣불리 입을 열면 우리 집이 먼저 끝난다.']);
        if (c.st.giMet) b.push(['gi', '{gi|이가} 담 밑이 아니라 우리 집 뒷문에 와 있었다.', '방 봤어? 너는 알잖아. 너밖에 없어.']);
        return b;
      },
      opts: c => [
        { id: 'cover', t: '입을 다물고 집안을 지킨다', hint: '{wu|은는} 그믐날 죽는다', res: () => ({ cls: 'ng', beats: [['nar', '그믐날 저잣거리에 가지 않았다. 집에서 창을 닫고 있었다. 정오쯤 큰 소리가 한 번 나고 조용해졌다.'], ['nar', c.st.giMet ? '그날 밤 뒷문에 {gi|이가} 오지 않았다. 그 뒤로 다시는 오지 않았다.' : '그날 뒤로 옥 담 밑에 앉아 있던 아이는 보이지 않았다.']],
            go: function* (c) { kill(c.cast.wu, c); c.st.r2 = 'dead'; step(c, 4 + Math.floor(c.P.R() * 3)); } }) },
        { id: 'accuse', t: '윗 관아에 {boss}의 곳간을 고하는 투서를 쓴다', hint: '고하면 아버지도 문책을 피하기 어렵다', if: c => !!c.st.clue, c: '학식', dc: 50, mod: c => (c.st.dadKnows ? 15 : 0), res: (c, ok) => ok
          ? { beats: [['nar', '밤새 투서를 썼다. 곳간의 자물쇠, 무인의 손, 열쇠를 가진 사람. 윗 관아에서 사람이 내려와 {boss}의 곳간을 열었다. 관아 창고의 인이 찍힌 은자 상자가 나왔다.'], ['nar', '{boss|은는} 파직되어 끌려갔다. {wu|은는} 옥에서 나왔다. 옥을 지키던 아버지도 감독을 못 한 죄로 자리를 잃었다. 집에 쌀독이 가벼워졌다.']],
              go: function* (c) { c.st.r2 = 'freed'; c.st.dadFell = 1; kill(c.cast.boss, c); c.P.wealth = Math.floor((c.P.wealth || 0) * 0.6); c.cast.wu.bond = (c.cast.wu.bond || 0) + 40; if (c.cast.dad) c.cast.dad.bond = (c.cast.dad.bond || 0) + (c.st.dadKnows ? 10 : -10); step(c, 3 + Math.floor(c.P.R() * 3)); } }
          : { cls: 'ng', beats: [['nar', '투서는 윗 관아에 닿기 전에 {boss}의 책상 위에 놓였다. 이튿날 아버지가 불려 갔다. 돌아온 아버지 옷에 매 자국이 있었다.'], ['dad', '', '…누가 썼는지 묻더라. 아비가 썼다고 했다.'], ['nar', '아버지는 옥을 지키는 자리에서 쫓겨났다. 그믐날 {wu|은는} 저잣거리에서 죽었다.']],
              go: function* (c) { c.st.r2 = 'dead'; c.st.dadFell = 1; kill(c.cast.wu, c); c.P.wealth = Math.floor((c.P.wealth || 0) * 0.5); step(c, 4 + Math.floor(c.P.R() * 3)); } } },
        { id: 'break', t: '그믐날 전날 밤, 옥문 열쇠를 훔쳐 무인을 빼낸다', hint: '성공해도 나는 쫓기는 몸이 된다', c: '순발', dc: 55, res: (c, ok) => (ok && c.st.fleeTo == null && (c.st.fleeTo = I().nearPlace(c.P, 300)), ok)
          ? { beats: [['nar', '아버지가 잠든 사이 허리춤의 열쇠 꾸러미를 풀었다. 옥문이 열렸다. {wu|이가} 나를 한 번 보고, 아무 말 없이 내 어깨를 짚었다.'], ['nar', c.st.giMet ? '뒷담 밖에서 {gi|이가} 말 한 마리를 잡고 기다리고 있었다. 둘은 북쪽 길로 사라졌다.' : '무인은 담을 넘어 북쪽 길로 사라졌다.'], ['nar', '날이 밝자 관아가 뒤집혔다. 옥졸 하나가 내가 열쇠를 들고 가는 것을 보았다고 했다. 그날로 나는 집을 떠나야 했다.'], ['nar', `아버지는 해 지기를 기다려 나를 ${I().placeName(c.st.fleeTo)} 쪽으로 가는 짐수레에 태웠다. 그곳에 아버지와 군역을 같이 선 사람이 산다고 했다.`]], // 어디로 왜 갔는지 말한다(2026-12-26 QA: 열한 살이 까닭 없이 태행산에 머물게 되었다)
              go: function* (c) { c.st.r2 = 'escaped'; c.P.wanted = c.P.year + 4; (c.P.crimes || (c.P.crimes = [])).push({ y: c.P.year, n: '옥을 깬 일' }); { const P = c.P, m = P.member, f = m && G.LIFE.facDef(m.fid); if (f && (f.id === 'jinyiwei' || f.cat === '관부' || f.lad === 'gov')) { P.flags.leftSect = m.fid; P.member = null; (P.flags.shut = P.flags.shut || []).push(m.fid); } } /* 옥의 죄인을 빼돌린 수배자는 군적에서 지워진다(2026-12-26 QA: 쫓기는 열두 살이 「금의위 · 소기」 그대로였다) */ c.cast.wu.bond = (c.cast.wu.bond || 0) + 50; c.cast.wu.rels = (c.cast.wu.rels || []).filter(r => r !== '아는 사람').concat('은혜 입은 이'); I().relocate(c.P, c.st.fleeTo != null ? c.st.fleeTo : I().nearPlace(c.P, 300)); step(c, 1 + Math.floor(c.P.R() * 2)); } }
          : { cls: 'ng', beats: [['nar', '열쇠 꾸러미가 짤랑거렸다. 아버지가 눈을 떴다. 아버지는 내 손에서 열쇠를 빼앗아 다시 허리에 찼다.'], ['dad', '아버지 목소리가 떨렸다.', '네가 오늘 문을 열었으면, 내일 저잣거리에 목이 둘 걸린다. 너하고 아비 것.'], ['nar', '그믐날 {wu|은는} 죽었다. 아버지는 그해 겨울 내내 나와 눈을 맞추지 않았다.']],
              go: function* (c) { c.st.r2 = 'dead'; kill(c.cast.wu, c); if (c.cast.dad) c.cast.dad.bond = (c.cast.dad.bond || 0) - 15; step(c, 4 + Math.floor(c.P.R() * 3)); } } },
        { id: 'proof', t: '{gi|과와} 함께 {boss}의 곳간에서 증거를 꺼내 온다', hint: '들키면 둘 다 끝이다', if: c => !!c.st.giMet, c: '지략', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '{gi|이가} 담을 넘고 나는 망을 보았다. 곳간 안 상자에 관아 창고의 인이 찍혀 있었다. 둘이 상자 뚜껑 하나를 떼어 왔다.'], ['nar', '뚜껑을 들고 윗 관아 앞에서 북을 쳤다. ' + (c.st.dadKnows ? '아버지가 옥사 문서를 들고 뒤따라와 곁에 섰다. ' : '') + '{boss|은는} 끌려갔다. 그믐날 저잣거리에서 목이 걸린 사람은 무인이 아니라 {boss|이었}다.']],
              go: function* (c) { c.st.r2 = 'freed'; kill(c.cast.boss, c); c.cast.wu.bond = (c.cast.wu.bond || 0) + 50; c.cast.gi.bond = (c.cast.gi.bond || 0) + 40; c.st.dadFell = c.st.dadKnows ? 0 : 1; if (!c.st.dadKnows) c.P.wealth = Math.floor((c.P.wealth || 0) * 0.7); I().addFame(c.P, 40); step(c, 3 + Math.floor(c.P.R() * 3)); } }
          : { cls: 'ng', beats: [['nar', '곳간 개가 짖었다. 횃불이 몰려왔다. 나는 담을 넘어 달아났고 {gi|은는} 붙잡혔다.'], ['nar', '이튿날 {gi|은는} 관아로 끌려가지 않았다. 어디로 갔는지 아무도 말하지 않았다. 그믐날 {wu|은는} 죽었다.']],
              go: function* (c) { c.st.r2 = 'dead'; c.st.giLost = 1; kill(c.cast.wu, c); step(c, 4 + Math.floor(c.P.R() * 3)); } } },
      ] },
    // 3막: 몇 해 뒤 — 살린 무인이 오거나, 죽은 무인의 딸이 온다
    { id: 'a3free', again: true, title: '칼 한 자루', main: 'wu', w: c => (c.st.a === 2 && c.st.r2 === 'freed' && alive(c.cast.wu) ? 1 : 0),
      open: c => [['nar', '몇 해가 지나 {wu|이가} 다시 고을에 왔다. 옥에 있을 때보다 살이 붙었고, 등에 낡은 칼 한 자루를 메고 있었다.' + (c.cast.gi ? ' 곁에 {gi|이가} 있었다. 키가 나만큼 자라 있었다.' : '')],
        ['wu', '', W(c, '목숨 빚을 갚으러 왔다. 내가 가진 건 칼 쓰는 법 하나다. 배우겠느냐? 관아 집 아이가 칼을 잡으면 집에서 좋아하지는 않을 거다.', '목숨 빚을 갚으러 왔소. 내가 가진 건 칼 쓰는 법 하나요. 배우겠소? 관아 집 사람이 칼을 잡으면 집에서 좋아하지는 않을 거요.')]],
      opts: c => [
        { id: 'learn', t: '무릎을 꿇고 제자가 되겠다고 한다', hint: '관아 집을 떠나 무인의 길로 든다', res: () => ({ beats: [['nar', '그 자리에서 절을 올렸다. {wu|은는} 나를 일으켜 세우고 손바닥을 펴 보라 했다. ' + ((c.P.realm || 0) >= 1 ? '굳은살은 박였어도 칼자루가 닿을 자리는 비어 있었다.' : '굳은살 하나 없는 손이었다.')], ['wu', '', '여기서부터다. 이 손이 내 손처럼 될 때까지.'], ['nar', '그해 겨울부터 새벽마다 고을 뒷산에서 칼을 휘둘렀다.']],
            fx: ['art:삼류', 'grow:근력:0.03'], go: function* (c) { const w = c.cast.wu; w.rels = (w.rels || []).filter(r => !['아는 사람', '은혜 입은 이'].includes(r)).concat('스승'); w.bond = Math.max(w.bond || 0, 60); finish(c, 'master', '옥에서 살린 무인의 제자가 되었다', '옥에서 얻은 스승'); } }) },
        { id: 'robe', t: c.st.dadFell ? '관아에 남아 아버지가 잃은 자리를 되찾겠다고 한다' : '아버지의 뒤를 이어 관아에 남겠다고 한다', hint: '칼 대신 관복이다', res: () => ({ beats: [['nar', '고개를 저었다. 관아에 남아 옥 같은 일이 다시 없게 하겠다고 했다.'], ['wu', '{wu|은는} 잠시 말이 없더니 등의 칼을 풀어 내 손에 쥐여 주었다.', '그럼 이건 걸어 두기만 해라. 관복 입은 사람이 이걸 꺼낼 날이 오면, 그때는 나를 부르고.'], ['nar', c.st.dadFell ? '아버지가 잃은 자리를 되찾는 데 몇 해가 걸렸다. 그 칼은 관아 내 방 벽에 걸렸다.' : '그 칼은 관아 내 방 벽에 걸렸다.']],
            fx: ['fame+30'], go: function* (c) { P_flag(c.P, 'robeSword'); finish(c, 'robe', '관아에 남아 칼 한 자루를 벽에 걸었다', '관복 입은 협객'); } }) },
        { id: 'road', t: '{gi|과와} 함께 강호로 나선다', hint: '{gi|이가} 따라나설지는 그 아이 마음이다', if: c => !!c.cast.gi && alive(c.cast.gi), c: '풍모', dc: 40, mod: c => Math.min(20, Math.floor(((c.cast.gi && c.cast.gi.bond) || 0) / 3)), res: (c, ok) => ok
          ? { beats: [['gi', '{gi|이가} 웃었다. 옥 담 밑에서 무릎을 안고 있던 얼굴이 아니었다.', '갚을게, 그랬잖아. 같이 가면서 갚을게.'], ['nar', '{wu|은는} 둘을 번갈아 보다가 고개를 끄덕였다. 셋이 함께 고을을 떠났다.']],
              go: function* (c) { const g = c.cast.gi; g.rels = (g.rels || []).concat('동행'); g.bond = (g.bond || 0) + 20; c.P.comp = c.P.comp || g; finish(c, 'road', '옥 담 밑의 아이와 함께 강호로 나섰다', '옥 담 밑에서 맺은 연'); } }
          : { beats: [['gi', '{gi|은는} 고개를 저었다.', '나는 아버지 곁에 있을래. 너는 너의 길이 있잖아. 언젠가 길에서 만나.'], ['nar', '둘이 북쪽 길로 사라지는 것을 고을 어귀에서 오래 보았다.']], go: function* (c) { finish(c, 'part', '옥에서 살린 부녀를 떠나보냈다'); } } },
        { id: 'no', t: '빚은 이미 갚았다며 돌려보낸다', hint: '', res: () => ({ beats: [['wu', '', W(c, '그래, 그것도 네 뜻이다. 다만 이건 알아 둬라. 너는 이 고을에서 제일 먼저 옳은 말을 한 사람이었다.', '그래요, 그것도 당신 뜻이오. 다만 이건 알아 두시오. 당신은 이 고을에서 제일 먼저 옳은 말을 한 사람이었소.')], ['nar', '{wu|은는} 고을을 떠났다. 강호에 그의 이름이 들려오기 시작한 것은 그로부터 몇 해 뒤였다.']],
            go: function* (c) { c.cast.wu.bond = (c.cast.wu.bond || 0) + 10; finish(c, 'part', '옥에서 살린 무인을 돌려보냈다'); } }) },
      ] },
    { id: 'a3run', again: true, title: '쫓기는 몸', main: 'wu', w: c => (c.st.a === 2 && c.st.r2 === 'escaped' ? 1 : 0),
      open: c => [['nar', '집을 떠난 뒤로 고을마다 내 얼굴을 그린 방이 붙었다. 관아 집 자식이 죄인을 빼돌렸다고 적혀 있었다.'], ['nar', '산길 객잔에서 누가 내 맞은편에 앉았다. 옥에서 빼낸 {wu|이었}다.'],
        ['wu', '그가 목소리를 낮췄다.', c.st.giMet ? W(c, '{gi|이가} 너를 찾아 데려오라고 사흘을 졸랐다. 네 아비는 너 대신 문책을 받고 옥을 지키는 자리에서 쫓겨났다고 들었다. 어떻게 하겠느냐.', '{gi|이가} 당신을 찾아 데려오라고 사흘을 졸랐소. 당신 아비는 당신 대신 문책을 받고 자리에서 쫓겨났다 들었소. 어찌하겠소.') : W(c, '네 아비는 너 대신 문책을 받고 옥을 지키는 자리에서 쫓겨났다고 들었다. 어떻게 하겠느냐.', '당신 아비는 당신 대신 문책을 받고 자리에서 쫓겨났다 들었소. 어찌하겠소.')]],
      opts: c => [
        { id: 'follow', t: '그를 따라 산으로 들어가 무공을 배운다', hint: '관과는 끝이다', res: () => ({ beats: [['nar', '{wu|은는} 깊은 산 오두막에 살고 있었다. 그날부터 나뭇짐을 지고 산을 오르내렸다. 관아에서 붙인 방은 비에 젖어 떨어졌다.']], fx: ['art:삼류', 'grow:체력:0.03'],
            go: function* (c) { const w = c.cast.wu; w.rels = (w.rels || []).filter(r => !['아는 사람', '은혜 입은 이'].includes(r)).concat('스승'); w.bond = Math.max(w.bond || 0, 60); finish(c, 'hill', '관아를 버리고 옥에서 빼낸 무인의 제자가 되었다', '옥에서 얻은 스승'); } }) },
        { id: 'surrender', t: '고을로 돌아가 자수하고 아버지를 풀어 달라고 한다', hint: '옥에 갇힌다', res: () => ({ cls: 'ng', beats: [['nar', '관아 앞에서 무릎을 꿇었다. 새로 온 현령은 내 얼굴을 오래 보다가 말했다. "아비가 지키던 옥에 자식이 들어가는구나."'], ['nar', '아버지는 풀려났다. 나는 옥 안에서 한 해를 보냈다. 저녁마다 담 밑에 아버지가 와서 앉아 있었다.']],
            go: function* (c) { c.P.wanted = 0; c.P.jail = 1; if (c.cast.dad) c.cast.dad.bond = (c.cast.dad.bond || 0) + 30; finish(c, 'jail', '아버지 대신 옥에 들었다', '아비가 지키던 옥'); } }) },
        { id: 'alone', t: '아무도 따라가지 않고 혼자 떠돈다', hint: '', res: () => ({ beats: [['nar', '{wu|은는} 붙잡지 않았다. 객잔을 나서며 등 뒤로 한마디를 던졌다.'], ['wu', '', W(c, '쫓기는 건 혼자가 편하지. 그래도 길이 막히면 북쪽 산에 와라.', '쫓기는 건 혼자가 편하지요. 그래도 길이 막히면 북쪽 산으로 오시오.')]],
            go: function* (c) { finish(c, 'wander', '쫓기는 몸으로 혼자 떠돌기 시작했다'); } }) },
      ] },
    { id: 'a3grudge', again: true, title: '그날 담 위의 아이', main: 'gi', w: c => (c.st.a === 2 && c.st.r2 === 'dead' ? 1 : 0),
      prep: c => { if (!c.cast.gi) { const f = (G.FACTIONS || []).find(x => x.t === '정' && (x.prestige || 0) >= 2 && x.lad === 'sect'); who(c, 'gi', f ? `${f.n}의 여제자` : '떠돌이 여검객', [1, 2], { sex: 'f', age: c.P.age, fac: f, org: f ? f.n : null, fid: f ? f.id : null }); c.cast.gi.rels = (c.cast.gi.rels || []).filter(r => r !== '아는 사람'); } else c.cast.gi.realm = Math.max(c.cast.gi.realm || 0, (c.P.realm || 0) + 1); },
      open: c => [['nar', '몇 해 뒤 고을 객잔에 검을 찬 여인이 들어왔다. 나를 똑바로 보고 걸어와 맞은편에 앉았다.'],
        ['gi', c.st.giMet || c.st.giLost ? '' : '여인이 말했다.', c.st.giMet || c.st.giLost ? W(c, '나 알아보겠어? {gi}. 그날 곳간 개가 짖었을 때 너는 담을 넘었고 나는 붙잡혔지. 그 뒤로 어디에 팔려 갔는지 궁금하지도 않았어?', '나 알아보겠소? {gi|이라} 하오. 그날 개가 짖었을 때 당신은 담을 넘었고 나는 붙잡혔지. 그 뒤로 내가 어디로 팔려 갔는지 궁금하지도 않았소?') : W(c, '옥 담 밑에 앉아 있던 아이, 기억해? 너는 매일 저녁 그 담 옆을 지나갔어. 한 번도 안 쳐다보고. 그 아이가 나야. 이름은 {gi}.', '옥 담 밑에 앉아 있던 아이, 기억하오? 당신은 매일 저녁 그 담 옆을 지나갔소. 한 번도 쳐다보지 않고. 그 아이가 나요. {gi|이라} 하오.')],
        ['nar', '{gi}의 손이 탁자 아래 검 자루 위에 얹혀 있었다.']],
      opts: c => [
        { id: 'sorry', t: '변명하지 않고 머리를 숙인다', hint: '받아 줄지는 그쪽 마음이다', c: '성품', dc: 55, res: (c, ok) => ok
          ? { beats: [['nar', '머리를 숙였다. 한참 아무 소리도 없었다. 검 자루에서 손이 떨어지는 소리가 났다.'], ['gi', '', W(c, '…열 살짜리한테 뭘 바라겠어. 나도 알아. 그래도 한 번은 이렇게 들어야 했어.', '…열 살짜리한테 뭘 바라겠소. 나도 아오. 그래도 한 번은 이렇게 들어야 했소.')]], go: function* (c) { c.cast.gi.bond = (c.cast.gi.bond || 0) + 25; finish(c, 'forgiven', '옥 담 밑의 아이에게 머리를 숙였다'); } }
          : { cls: 'ng', beats: [['gi', '{gi|이가} 일어섰다.', '머리 숙이는 건 쉽지. 우리 아버지는 그 목을 저잣거리에 내놨어.'], ['nar', '그 뒤로 강호에서 {gi}의 이름이 들릴 때마다, 그 이름 곁에 내 이름이 원수로 붙어 다녔다.']], go: function* (c) { c.cast.gi.rels = (c.cast.gi.rels || []).concat('원수'); c.cast.gi.bond = Math.min(c.cast.gi.bond || 0, -30); finish(c, 'foe', '옥 담 밑의 아이가 원수로 돌아왔다'); } } },
        { id: 'truth', t: '진범이 {boss|이었}다는 것을 털어놓고 함께 갚자고 한다', hint: '{boss|은는} 아직 그 자리에 있다', if: c => !!c.st.clue && alive(c.cast.boss), res: () => ({ beats: [['nar', '곳간의 자물쇠와 열쇠 이야기를 했다. {gi}의 얼굴에서 핏기가 빠졌다.'], ['gi', '', W(c, '알고 있었어? 그때도?', '알고 있었소? 그때도?')], ['nar', '대답하지 못했다. {gi|이가} 검을 쥐고 일어섰다. 나도 따라 일어섰다.']],
            next: { title: '현령의 장원', main: 'boss', open: [['nar', '그믐밤, {boss}의 장원 담을 함께 넘었다. 늙은 {boss|이가} 침상에서 일어나 앉았다.']], opts: () => [
              { id: 'kill', t: '{gi}의 칼이 내려가게 둔다', res: () => ({ cls: 'big', beats: [['nar', '{boss|은는} 소리도 내지 못했다. {gi|이가} 칼을 닦으며 처음으로 울었다.']], fx: ['infamy+30'], go: function* (c) { kill(c.cast.boss, c); c.cast.gi.bond = (c.cast.gi.bond || 0) + 40; c.P.wanted = c.P.year + 3; finish(c, 'avenged', '옥 담 밑의 아이와 함께 그날의 진범을 베었다', '늦은 판결'); } }) },
              { id: 'law', t: '칼을 거두게 하고 곳간 장부를 들고 나온다', hint: '관아의 판결로 갚는다', c: '학식', dc: 50, res: (c, ok) => ok
                ? { beats: [['nar', '{gi}의 팔을 붙들었다. 곳간 장부를 품에 넣고 나왔다. 장부는 윗 관아로 갔다. {boss|은는} 늙은 몸으로 저잣거리에 섰다.'], ['gi', '', W(c, '…이게 맞는 거겠지. 우리 아버지가 바라던 것도.', '…이게 맞는 거겠지요. 우리 아버지가 바라던 것도.')]], go: function* (c) { kill(c.cast.boss, c); c.cast.gi.bond = (c.cast.gi.bond || 0) + 30; I().addFame(c.P, 60); finish(c, 'judged', '옥에 갇혔던 무인의 누명을 장부로 벗겼다', '늦은 판결'); } }
                : { cls: 'ng', beats: [['nar', '장부를 들고 나오다 장원 무사들에게 막혔다. {gi|이가} 나를 밀어 담 밖으로 넘기고 돌아섰다. 그날 밤 {gi}의 소식은 끊겼다.']], go: function* (c) { c.st.giLost = 1; finish(c, 'lost', '옥 담 밑의 아이를 두 번 잃었다'); } } },
            ] } }) },
        { id: 'duel', t: '그 칼을 받겠다고 한다', hint: '비무로 끝낼지 목숨을 걸지는 그쪽이 정한다', res: () => ({ beats: [['nar', '객잔 뒤 공터로 나갔다. {gi|이가} 검을 뽑았다.']], pre: '맞선다', go: function* (c) {
            const P = c.P, r = yield* I().fightAsk(P, c.cast.gi, '옥 담 밑의 아이', { lethal: false, forced: true, noAfter: true }); if (!P.alive) return null;
            if (r && r.win) say(c, [['gi', '{gi|이가} 땅에 무릎을 꿇은 채 웃었다.', W(c, '이기기까지 하네. …됐어. 이제 미워할 기운도 없어.', '이기기까지 하는구려. …됐소. 이제 미워할 기운도 없소.')]]);
            else say(c, [['gi', '{gi}의 검끝이 내 목에 닿았다가 떨어졌다.', W(c, '이걸로 끝이야. 우리 아버지 몫까지.', '이걸로 끝이오. 우리 아버지 몫까지.')]], 'ng');
            finish(c, 'duel', '옥 담 밑의 아이와 칼을 겨누고 그날 일을 끝냈다'); return null;
          } }) },
        { id: 'leave', t: '모른 척 자리에서 일어난다', hint: '', res: () => ({ cls: 'ng', beats: [['nar', '대답하지 않고 일어섰다. 등 뒤에서 탁자가 엎어지는 소리가 났다.'], ['nar', '그 뒤로 {gi}의 이름은 내 원수 명단 맨 위에 있었다.']], go: function* (c) { c.cast.gi.rels = (c.cast.gi.rels || []).concat('원수'); c.cast.gi.bond = -40; finish(c, 'foe', '옥 담 밑의 아이가 원수로 돌아왔다'); } }) },
      ] },
  ],
};
function P_flag(P, k) { P.flags[k] = true; }

// =====================================================================
// B. 산채로 돌아온 아이 — 녹림 출신
// =====================================================================
const LAIR_HOME = ['bandit', 'nokrim_192', 'nokrim_193', 'st_bandithideout', 'om_banditcook', 'oh_nokrim_0', 'oh_nokrim_1', 'oh_nokrim_2', 'oh_nokrim_3'];
G.ACT_LINES.add({ id: 'ln_lair', n: '산채의 신참', p: 0.45,
  start: P => LAIR_HOME.includes(oid(P)) && P.age >= 15 && P.age <= 22 && (!P.member || /nokrim|bandit/.test(P.member.fid || '')) });
// 토벌전의 끝은 글로만 남지 않는다. 산채가 불타거나 관군에 팔았거나 사람들을 이끌고 빠져나왔으면 산채 사람이 아니다(2026-12-26 QA: 산채가 탄 두 달 뒤에 털어 온 짐을 나누는 날이 왔다).
// 두령 자리에 앉았으면 두목으로 오른다. 마을 쪽에 선 끝은 이미 산채를 떠난 사람이다
function lairEnd(c, end, ev, ach) {
  const P = c.P, m = P.member, f = m && G.LIFE.facDef && G.LIFE.facDef(m.fid), camp = !!(f && f.lad === 'bandit');
  if (camp && end === 'chief') m.rank = Math.max(m.rank || 0, 4);
  else if (camp && ['burned', 'exodus', 'army', 'guard'].includes(end)) {
    P.flags.leftSect = m.fid; P.member = null; P.flags.ronin = true;
    if (end === 'army') (P.flags.shut = P.flags.shut || []).push(f.id); // 산채를 판 사람은 녹림에 다시 못 든다
  }
  finish(c, end, ev, ach);
}
function lairCast(c) {
  const P = c.P, f = G.LIFE.facDef && G.LIFE.facDef('nokrim');
  who(c, 'dong', '채주의 오른팔', [0, 1], { sex: 'm', age: P.age + 3, org: f ? f.n : null, fid: f ? f.id : null });
  who(c, 'boss', '산채의 채주', [1, 2], { sex: 'm', age: 56, org: f ? f.n : null, fid: f ? f.id : null });
  who(c, 'old', '고향 마을의 촌장', [-3, -2], { sex: 'm', age: 64, org: null });
  if (c.cast.dong && c.st.side === 'dong') c.cast.dong.role = '산채의 채주'; // 채주를 밀어내고 큰 바위에 앉은 뒤로는 오른팔이 아니다
  if (c.cast.dong && !c.st.dongKnown) { c.st.dongKnown = 1; c.cast.dong.bond = Math.max(c.cast.dong.bond || 0, 20); } // 어릴 적 같이 물동이를 지던 형이다. 처음 보는 사람이 아니다
  c.label.boss = '채주'; c.label.old = '촌장'; // 둘 다 이름보다 자리로 불리는 사람
  c.village = oid(P) === 'nokrim_193';
  c.label.home = c.village ? '내가 난 마을' : '산 아래 고향 마을';
}
G.ACTS.ln_lair = {
  gap: 0, max: null, ctx: (P, t) => { const c = ctxOf('ln_lair')(P, t); if (!c) return null; lairCast(c); return c; },
  happen: [
    { id: 'a1', again: true, title: '신참의 통행세', main: 'dong', w: c => (c.st.a === 0 ? 1 : 0),
      open: c => [['nar', '열다섯이 넘자 산채가 나를 정식 졸개로 올리겠다고 했다. 먼저 시험이 있다고 했다. 시험을 내는 사람은 {dong|이었}다. 어릴 적 같이 물동이를 지던 형이다. 지금은 채주의 오른팔이다.'],
        ['dong', '', '어려운 건 없어. {home}에 가서 올가을 통행세를 걷어 와. 촌장이 버티면 버티는 대로 받아 오는 게 시험이다.'],
        ['nar', c.village ? '그 마을 우물가에서 나는 자랐다. 촌장은 내가 아이였을 때 엿을 쥐여 주던 사람이다.' : '산 아래 그 마을에는 어머니 쪽 친척들이 산다. 촌장은 나를 안다.']],
      opts: c => [
        { id: 'take', t: '내려가서 정해진 몫을 다 걷어 온다', hint: '산채는 인정하지만 마을은 기억한다', res: () => ({ beats: [['nar', '마을에 내려가 집집이 문을 두드렸다. 촌장은 아무 말 없이 곡식 자루를 내놓았다. 끝까지 내 눈을 보지 않았다.'], ['dong', '{dong|이가} 자루를 세어 보고 내 등을 쳤다.', '됐다. 오늘부터 너는 우리 사람이다.']],
            fx: ['merit+4', 'bent:cold+1'], go: function* (c) { c.st.p1 = 'take'; c.cast.old.bond = (c.cast.old.bond || 0) - 30; c.cast.dong.bond = (c.cast.dong.bond || 0) + 15; step(c, 1 + Math.floor(c.P.R() * 3)); } }) },
        { id: 'pay', t: '모아 둔 돈으로 몫을 메워 산채에 바친다', hint: '마을은 손대지 않는다. 돈이 나간다', res: () => ({ beats: [['nar', '마을 어귀까지만 내려갔다가 돌아왔다. 품에 모아 두었던 은자를 자루에 넣어 {dong}에게 내밀었다.'], ['dong', '{dong|이가} 자루를 들어 보더니 눈을 가늘게 떴다.', '…곡식 자루가 왜 이렇게 가벼우냐. 됐다. 이번만이다.']],
            go: function* (c) { c.st.p1 = 'pay'; c.P.wealth = Math.floor((c.P.wealth || 0) * 0.5); c.cast.old.bond = (c.cast.old.bond || 0) + 20; c.st.villageOwes = 1; step(c, 1 + Math.floor(c.P.R() * 3)); } }) },
        { id: 'argue', t: '{dong}에게 왜 하필 그 마을이냐고 따진다', hint: '형이 무슨 뜻으로 시켰는지 알게 된다', c: '언변', dc: 45, res: (c, ok) => ok
          ? { beats: [['dong', '{dong|이가} 한참 웃다가 진지한 얼굴이 되었다.', '채주가 시킨 거다. 네가 정말 산채 사람인지 보겠다고. 나도 너만 할 때 우리 외삼촌 집에서 걷었다. …눈 질끈 감으면 하루면 끝나.'], ['nar', '형도 같은 시험을 치렀다. 그 말을 듣고 나니 무엇을 고르든 쉽지 않았다.']],
              next: { title: '신참의 통행세', main: 'dong', open: [], opts: () => [
                { id: 'take2', t: '눈 질끈 감고 걷어 온다', res: () => ({ beats: [['nar', '하루 만에 걷어 왔다. {dong|이가} 술을 한 잔 따라 주었다. 아무 말도 하지 않았다.']], fx: ['merit+3'], go: function* (c) { c.st.p1 = 'take'; c.cast.old.bond = (c.cast.old.bond || 0) - 20; c.cast.dong.bond = (c.cast.dong.bond || 0) + 20; step(c, 1 + Math.floor(c.P.R() * 3)); } }) },
                { id: 'half', t: '절반만 걷고 나머지는 형이 눈감아 달라고 한다', res: () => ({ beats: [['dong', '', '…반은 내가 채워 넣으마. 대신 너는 나한테 하나 빚진 거다.']], go: function* (c) { c.st.p1 = 'half'; c.st.owesDong = 1; c.cast.dong.bond = (c.cast.dong.bond || 0) + 25; step(c, 1 + Math.floor(c.P.R() * 3)); } }) },
              ] } }
          : { cls: 'ng', beats: [['dong', '{dong}의 얼굴이 굳었다.', '시험 내는 사람한테 시험을 따지냐. 걷어 오기 싫으면 산을 내려가.']], go: function* (c) { c.st.p1 = 'argued'; c.cast.dong.bond = (c.cast.dong.bond || 0) - 15; step(c, 1 + Math.floor(c.P.R() * 3)); } } },
        { id: 'duel', t: '채주 앞에 나가 시험 대신 겨루기를 청한다', hint: '산채는 강한 자를 쓴다', res: () => ({ beats: [['nar', '채주가 앉은 큰 바위 앞에 나가 고개를 들었다. 마을 대신 내 칼로 시험을 치르겠다고 했다.'], ['boss', '채주가 수염을 쓸었다.', '배짱은 있구나. 내려와라.']], pre: '바위 아래로 내려선다', go: function* (c) {
            const P = c.P, r = yield* I().fightAsk(P, c.cast.boss, '채주와의 겨루기', { lethal: false, forced: true, noAfter: true }); if (!P.alive) return null;
            if (r && r.win) { say(c, [['boss', '채주가 흙을 털며 웃었다.', '마을은 그냥 둬라. 저놈이 마을 몫이다.'], ['nar', '졸개들이 나를 보는 눈이 그날부터 달라졌다.']]); c.st.p1 = 'won'; c.st.men = (c.st.men || 0) + 2; c.cast.boss.bond = (c.cast.boss.bond || 0) + 20; }
            else { say(c, [['boss', '채주가 나를 내려다보았다.', '지고도 눈을 안 까는 놈은 처음이다. 마을은 반만 걷어라.']]); c.st.p1 = 'lost'; c.st.men = (c.st.men || 0) + 1; }
            step(c, 1 + Math.floor(P.R() * 3)); return null;
          } }) },
      ] },
    { id: 'a2', again: true, title: '토벌 소문', main: 'dong', w: c => (c.st.a === 1 ? 1 : 0),
      open: c => [['nar', '산 아래 고을에 관군이 모인다는 소문이 돌았다. 올해는 산채를 쓸어버리겠다고 했다.'],
        ['dong', '그날 밤 {dong|이가} 나를 산채 뒤 바위틈으로 불렀다. 횃불도 없이 목소리만 낮게 들렸다.', '채주는 늙었다. 버티면 다 죽어. 관군이 오기 전에 산채를 내가 쥐어야 한다. 사흘 뒤 밤이다. 너는 내 편이지?'],
        ['nar', c.st.p1 === 'take' ? '촌장은 그 뒤로 관아에 산채의 길목을 고하러 다닌다는 말이 있었다.' : c.st.villageOwes ? '촌장이 몰래 사람을 보내왔다. 관군이 오면 마을이 산채 사람 하나쯤은 숨겨 줄 수 있다고 했다.' : '산 아래 마을은 조용했다. 관군이 오면 마을이 어느 쪽에 설지 아무도 몰랐다.']],
      opts: c => [
        { id: 'boss', t: '채주에게 가서 {dong}의 뜻을 알린다', hint: '형을 판다', res: () => ({ beats: [['nar', '날이 밝기 전에 채주를 찾아갔다. 채주는 끝까지 듣고 눈을 감았다.'], ['boss', '', '…그놈이 나를 칠 줄은 알았다. 네가 먼저 올 줄은 몰랐다.'], ['nar', '사흘 뒤 밤, 바위틈에 모인 것은 {dong}의 사람들이 아니라 채주의 사람들이었다.']],
            go: function* (c) { c.st.side = 'boss'; c.cast.boss.bond = (c.cast.boss.bond || 0) + 30; c.cast.dong.bond = -40; c.cast.dong.rels = (c.cast.dong.rels || []).concat('원수'); step(c, 1); } }) },
        { id: 'dong', t: '{dong}의 손을 잡는다', hint: '채주를 친다', res: () => ({ beats: [['nar', '사흘 뒤 밤, 채주의 처소를 에워쌌다. 늙은 채주는 칼을 뽑았다가 우리 얼굴을 보고 내려놓았다.'], ['boss', '', '…그래, 이게 산채다. 강한 놈이 앉는다.'], ['nar', '그날 밤 늙은 채주는 산채 뒤 벼랑길로 끌려갔다. 다시 올라오지 않았다.'], ['nar', '{dong|이가} 큰 바위에 앉았다. 나는 그 오른쪽에 섰다.']],
            go: function* (c) { c.st.side = 'dong'; kill(c.cast.boss, c); c.cast.dong.bond = (c.cast.dong.bond || 0) + 30; c.P.merit = (c.P.merit || 0) + 8; step(c, 1); } }) },
        { id: 'sell', t: '산을 내려가 관군에 길목을 알려 주고 사면을 받는다', hint: '산채를 통째로 판다', c: '지략', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '밤에 산을 내려가 관군 진영을 찾았다. 군관은 내가 그린 산길 그림을 오래 보았다.'], ['nar', '"사면장은 산채가 무너진 날 준다. 그날 너는 앞에서 길을 잡아라."']], go: function* (c) { c.st.side = 'army'; step(c, 1); } }
          : { cls: 'ng', beats: [['nar', '관군 진영 앞에서 붙잡혔다. 군관은 내 말을 반도 듣지 않고 매를 쳤다. 이튿날 풀려나 산으로 돌아왔다. 등에 매 자국이 남았다.']], fx: ['hurt:경상'], go: function* (c) { c.st.side = 'none'; step(c, 1); } } },
        { id: 'home', t: '산채를 떠나 {home|을를} 지키러 내려간다', hint: '관군도 산채도 마을을 방패로 쓸 것이다', c: '풍모', dc: 40, mod: c => (c.st.villageOwes ? 25 : c.st.p1 === 'take' ? -20 : 0), res: (c, ok) => ok
          ? { beats: [['nar', '짐을 꾸려 마을로 내려갔다. 촌장이 마을 어귀에서 나를 맞았다.'], ['old', '', '산에서 내려온 사람을 받아 주는 건 처음이다. 네가 그 곡식 자루를 어떻게 했는지 마을이 다 안다.']], go: function* (c) { c.st.side = 'village'; c.cast.old.bond = (c.cast.old.bond || 0) + 25; const m = c.P.member, f = m && G.LIFE.facDef && G.LIFE.facDef(m.fid); if (f && f.lad === 'bandit') { c.P.flags.leftSect = m.fid; c.P.member = null; c.P.flags.ronin = true; } step(c, 1); } }
          : { cls: 'ng', beats: [['nar', '마을 어귀에서 장정들이 몽둥이를 들고 막아섰다.'], ['old', '', '네가 걷어 간 곡식으로 올겨울 아이 둘이 굶었다. 산 사람은 산으로 가라.'], ['nar', '산으로도 마을로도 가지 못하고 그 사이 숲에서 밤을 새웠다.']], go: function* (c) { c.st.side = 'none'; step(c, 1); } } },
      ] },
    { id: 'a3', again: true, title: '토벌전', main: 'dong', w: c => (c.st.a === 2 ? 1 : 0),
      open: c => {
        const s = c.st.side;
        if (s === 'boss') return [['nar', '관군이 산을 오르기 시작한 날, 산채 뒷문이 열렸다. 바위틈에서 쫓겨났던 {dong|이가} 관군 깃발을 앞세우고 나타났다.']];
        if (s === 'dong') return [['nar', '관군이 산을 올라왔다. {dong|이가} 큰 바위 위에서 졸개들을 둘러보았다. 채주 때보다 사람이 적었다.'], ['dong', '', '앞문은 내가 막는다. 너는 어떻게 할래.']];
        if (s === 'army') return [['nar', '관군 맨 앞에서 산길을 잡았다. 첫 목책 뒤에서 {dong}의 얼굴이 보였다. 어릴 적 물동이를 같이 지던 얼굴이었다.']];
        return [['nar', '관군이 산을 오르는 동안 산채 졸개들이 마을로 숨어들었다. 관군 군관도 마을로 사람을 보냈다. 졸개를 숨긴 집은 불태우겠다고 했다. {dong|이가} 다친 졸개 셋을 데리고 촌장 집 뒷문에 와 있었다.']];
      },
      opts: c => {
        const s = c.st.side, P = c.P;
        if (s === 'boss' || s === 'dong') return [
          { id: 'hold', t: s === 'boss' ? '{dong|을를} 막아서서 목숨을 건다' : '앞문 곁에 서서 관군을 막는다', hint: '목숨을 건 싸움', res: () => ({ beats: [['nar', '목책이 무너졌다. 앞에 선 칼이 나를 향했다.']], pre: '맞선다', go: function* (c) {
              const foe = s === 'boss' ? c.cast.dong : Object.assign(I().makeNpc(P, '토벌대 군관', [0, 1]), { org: null }), r = yield* I().fightAsk(P, foe, '토벌전', { lethal: true, forced: true, noAfter: true, fated: s === 'boss' }); if (!P.alive) return null;
              if (r && r.win) { if (s === 'boss') { kill(c.cast.dong, c); say(c, [['nar', '{dong|은는} 내 칼을 맞고 무릎을 꿇었다. 마지막으로 웃었다. "…시험은 합격이다."']], 'big'); lairEnd(c, 'killdong', '산채의 토벌전에서 어릴 적 형을 베었다', '산채의 칼'); }
                else { say(c, [['nar', '관군이 물러갔다. 그해 겨울 {dong|이가} 큰 바위 바로 옆자리에 나를 앉혔다. "앞문을 지킨 놈이 거기 앉는 거다." 그날부터 산채 사람들이 나를 두목이라 불렀다.']], 'big'); lairEnd(c, 'chief', '산채의 두령 자리에 앉았다', '녹림의 두령'); } }
              else { say(c, [['nar', '정신을 차렸을 때 산채는 불타고 있었다. 졸개 몇이 나를 업고 뒷산으로 빠졌다.']], 'ng'); lairEnd(c, 'burned', '산채가 불타고 떠돌이가 되었다'); }
              return null;
            } }) },
          { id: 'spare', t: s === 'boss' ? '{dong}에게 길을 열어 주고 달아나게 한다' : '{dong|을를} 관군에 넘기고 나머지를 살린다', hint: s === 'boss' ? '형은 살고 산채는 버틴다' : '형을 판다', res: () => s === 'boss'
            ? { beats: [['nar', '뒷문 쪽으로 몰린 {dong}에게 비켜섰다. 형은 나를 오래 보다가 숲으로 사라졌다. 관군은 길잡이를 잃고 산을 내려갔다.']], go: function* (c) { c.cast.dong.rels = (c.cast.dong.rels || []).filter(r => r !== '원수'); c.cast.dong.bond = 0; lairEnd(c, 'chief', '산채를 지켜 내고 형을 살려 보냈다', '녹림의 두령'); } }
            : { cls: 'ng', beats: [['nar', '밤에 {dong}의 처소 문을 열어 관군을 들였다. 형은 저항하지 않았다. 산채의 나머지는 사면장을 받고 흩어졌다.']], fx: ['infamy+30'], go: function* (c) { c.cast.dong.alive = false; lairEnd(c, 'army', '산채의 두령을 관군에 넘기고 사면을 받았다', '관군의 길잡이'); } } },
          { id: 'trail', t: '산채에서 배운 길눈으로 관군 매복을 피해 사람들을 빼낸다', hint: '산채는 버리고 사람은 살린다', c: '지략', dc: 50, res: (c, ok) => ok
            ? { beats: [['nar', '물소리 나는 쪽 바위 아래 숨은 길로 졸개들과 아낙들을 이끌었다. 관군 횃불이 등 뒤 능선을 따라 지나갔다.'], ['nar', '새벽에 산 하나를 넘었다. 뒤돌아보니 산채 쪽 하늘이 붉었다. 따라온 사람이 서른이 넘었다.']], go: function* (c) { lairEnd(c, 'exodus', '불타는 산채에서 사람들을 이끌고 빠져나왔다', '산길의 길잡이'); } }
            : { cls: 'ng', beats: [['nar', '숨은 길 끝에 관군이 먼저 와 있었다. 사람들이 흩어졌다. 나는 혼자 살아남았다.']], fx: ['hurt:중상'], go: function* (c) { lairEnd(c, 'burned', '산채가 불타고 떠돌이가 되었다'); } } },
        ];
        if (s === 'army') return [
          { id: 'lead', t: '앞장서서 목책을 넘는다', hint: '산채는 무너지고 사면장을 받는다', res: () => ({ cls: 'ng', beats: [['nar', '목책을 넘었다. {dong|이가} 나를 보고 칼을 내렸다. 관군이 그를 묶었다.'], ['dong', '', '…산채 사람답다. 강한 쪽에 붙는 거.'], ['nar', '사면장은 산채가 다 탄 뒤에 나왔다. 군관은 나를 길잡이로 남겼다.']], fx: ['infamy+40'], go: function* (c) { kill(c.cast.dong, c); lairEnd(c, 'army', '산채를 관군에 팔고 관의 길잡이가 되었다', '관군의 길잡이'); } }) },
          { id: 'gap', t: '뒷길 하나는 관군에 알리지 않고 열어 둔다', hint: '아는 얼굴들이 달아날 길이다', c: '지략', dc: 45, res: (c, ok) => ok
            ? { beats: [['nar', '관군이 앞문으로 몰리는 동안 뒷길에서 횃불이 하나씩 꺼졌다. 산채가 무너졌을 때 잡힌 사람은 생각보다 적었다.'], ['nar', '{dong|이가} 숲 가장자리에서 한 번 돌아보았다. 나를 본 것 같았다.']], go: function* (c) { lairEnd(c, 'army', '산채를 관군에 팔았지만 뒷길 하나를 열어 두었다', '관군의 길잡이'); } }
            : { cls: 'ng', beats: [['nar', '군관이 뒷길을 알아챘다. "길잡이가 길을 하나 빼먹었구나." 사면장은 찢겼다.']], go: function* (c) { c.P.wanted = c.P.year + 3; lairEnd(c, 'burned', '산채도 관군도 나를 버렸다'); } } },
          { id: 'turn', t: '목책 앞에서 돌아서서 관군을 친다', hint: '되돌아서는 것이다. 목숨을 건다', res: () => ({ beats: [['nar', '관군 깃발을 꺾어 던지고 목책 쪽으로 뛰었다. {dong|이가} 소리를 질렀다. "문 열어라!"']], pre: '돌아선다', go: function* (c) {
              const r = yield* I().fightAsk(P, Object.assign(I().makeNpc(P, '토벌대 군관', [0, 1]), { org: null }), '되돌아선 칼', { lethal: true, forced: true, noAfter: true }); if (!P.alive) return null;
              if (r && r.win) { say(c, [['dong', '관군이 물러간 밤, {dong|이가} 내 앞에 술을 놓았다.', '한 번 판 놈이 두 번 돌아오는 건 처음 본다. 마셔라. 오늘부터 너는 내 옆이다.']], 'big'); lairEnd(c, 'chief', '관군에 붙었다가 돌아서서 산채를 지켰다', '녹림의 두령'); }
              else { say(c, [['nar', '산채는 불탔다. 관군도 산채도 나를 찾았다.']], 'ng'); c.P.wanted = c.P.year + 4; lairEnd(c, 'burned', '양쪽에 다 쫓기는 몸이 되었다'); }
              return null;
            } }) },
        ];
        return [ // 마을 쪽
          { id: 'shut', t: '마을 문을 닫고 산채 사람은 하나도 들이지 않는다', hint: '마을은 산다. 형은 쫓긴다', res: () => ({ beats: [['nar', '촌장 집 뒷문을 닫았다. 문틈으로 {dong}의 눈을 보았다. 형은 다친 졸개들을 업고 다시 산으로 올라갔다.'], ['nar', '관군은 마을을 건드리지 않고 지나갔다. 그해 겨울 산채는 다 탔다.']], go: function* (c) { c.cast.old.bond = (c.cast.old.bond || 0) + 20; lairEnd(c, 'guard', '고향 마을을 지키고 산채와 연을 끊었다', '마을의 울타리'); } }) },
          { id: 'hide', t: '다친 졸개들을 곳간 밑에 숨긴다', hint: '들키면 마을이 탄다', c: '은신', dc: 45, res: (c, ok) => ok
            ? { beats: [['nar', '곳간 바닥을 들어 졸개 셋과 {dong|을를} 내렸다. 관군 군관이 곳간 문을 열고 들여다보았다. 쥐 한 마리가 뛰어나갔다. 군관은 침을 뱉고 돌아섰다.'], ['dong', '사흘 뒤 밤, {dong|이가} 떠나며 말했다.', '이 마을에는 다시는 통행세 없다. 내가 살아 있는 동안은.']], go: function* (c) { c.cast.dong.bond = (c.cast.dong.bond || 0) + 40; lairEnd(c, 'guard', '산채 사람을 숨겨 주고 마을의 통행세를 끊었다', '마을의 울타리'); } }
            : { cls: 'ng', beats: [['nar', '숨긴 자리를 관군 개가 찾았다. 곳간이 탔다. 졸개들은 끌려가고 마을 사람들이 나를 보았다.'], ['old', '', '…나가거라. 네가 지키러 왔다던 마을이 너 때문에 탔다.']], go: function* (c) { c.cast.old.bond = -30; lairEnd(c, 'burned', '고향 마을에서도 쫓겨났다'); } } },
          { id: 'deal', t: '관군에 산길을 안내하는 대가로 마을의 부역을 면제받는다', hint: '형은 모른 척한다', c: '언변', dc: 45, res: (c, ok) => ok
            ? { beats: [['nar', '군관 앞에서 산길을 그려 주었다. 그 값으로 마을 부역이 세 해 면제되었다는 문서를 받았다. 촌장이 그 문서를 사당에 걸었다.'], ['nar', '그날 밤 {dong|은는} 졸개들을 데리고 다른 산으로 떠났다. 떠나는 등을 보지 않았다.']], go: function* (c) { c.cast.dong.bond = -20; lairEnd(c, 'guard', '산길을 넘겨주고 고향 마을의 부역을 면제받았다', '마을의 울타리'); } }
            : { cls: 'ng', beats: [['nar', '군관은 산길만 받고 문서는 주지 않았다. 산채는 탔고 마을 부역도 그대로였다.']], go: function* (c) { lairEnd(c, 'burned', '산채도 마을도 지키지 못했다'); } } },
        ];
      } },
  ],
};

// =====================================================================
// C. 상단과 전쟁 — 상인 집 출신, 정마대전(1512~1517)
// =====================================================================
G.ACT_LINES.add({ id: 'ln_caravan', n: '전쟁의 곡식', p: 0.5, home: true,
  start: P => (/^merchant_/.test(oid(P)) || ['saltlord', 'v2_luoyang_market'].includes(oid(P))) && P.year >= 1512 && P.year <= 1515 && P.age >= 15 && P.age <= 45,
  // 3막 「전쟁이 끝났다」는 전쟁이 실제로 끝난 뒤에 온다(2026-12-26 QA: 1차 대전 한가운데에 전후 장부 조사가 왔다). v2는 1517년 끝, 그 밖은 전쟁 연계가 닫힌 뒤
  hold: (P, st) => st.a === 2 && ((P.v2 && P.year < 1518) || !!(P.chain && P.chain.id === 'war')) });
function caravanCast(c) {
  const P = c.P, lg = G.LIFE.facDef && (G.LIFE.facDef('league') || G.LIFE.facDef('wulin'));
  who(c, 'qm', '무림맹 보급당주', [1, 2], { sex: 'm', age: 47, org: lg ? lg.n : '무림맹', fid: lg ? lg.id : null });
  who(c, 'agent', '낯선 객상', [0, 1], { sex: 'm', age: 40, org: null });
  who(c, 'gran', '피난민 노파', [-3, -3], { sex: 'f', age: 66, org: null });
  c.label.shop = oid(P) === 'v2_luoyang_market' ? '가게' : '상단'; // 낙양 장터 잡화점 집안은 상단이 아니라 가게다
  c.label.qm = '보급당주'; c.label.agent = '낯선 객상'; c.label.gran = '노파'; // 셋 다 끝까지 이름을 밝히지 않는다
  const par = (P.bonds || []).find(b => alive(b) && (b.rels || []).some(r => ['아버지', '어머니'].includes(r)));
  c.label.house = par ? `${par.rels.includes('아버지') ? '아버지' : '어머니'}의 ${c.label.shop}` : `우리 ${c.label.shop}`;
}
G.ACTS.ln_caravan = {
  gap: 0, max: null, ctx: (P, t) => { const c = ctxOf('ln_caravan')(P, t); if (!c) return null; caravanCast(c); return c; },
  happen: [
    { id: 'a1', again: true, title: '두 개의 값', main: 'qm', w: c => (c.st.a === 0 ? 1 : 0),
      open: c => [['nar', '마교가 동쪽으로 넘어왔다는 소식 뒤로 곡식 값이 하루에 한 번씩 뛰었다. {house} 곳간에는 가을에 사 둔 곡식이 가득했다.'],
        ['qm', '아침에 무림맹 깃발을 단 수레들이 곳간 앞에 섰다. {qm|이가} 장부를 내밀었다.', '맹의 군량으로 쓰겠소. 값은 지난봄 시세로 치르겠소. 정파 땅의 상인이라면 거절할 까닭이 없겠지요.'],
        ['agent', '그날 밤 {agent|이가} 뒷문을 두드렸다. 말씨가 서쪽 사람이었다.', '맹이 부른 값의 곱절을 내겠소. 수레도 우리가 끌고 가오. 어디로 가는지는 묻지 마시오.']],
      opts: c => [
        { id: 'league', t: '맹에 지난봄 시세로 넘긴다', hint: '손해다. 맹의 장부에 이름이 남는다', res: () => ({ beats: [['nar', '곳간 문을 열었다. 맹의 수레가 곡식을 싣고 떠났다. 장부를 덮으며 계산을 해 보니 한 해 벌이가 날아갔다.'], ['qm', '', '이 이름, 기억하겠소.']], go: function* (c) { c.st.p1 = 'league'; c.P.wealth = Math.floor((c.P.wealth || 0) * 0.8); c.cast.qm.bond = (c.cast.qm.bond || 0) + 25; step(c, 1); } }) },
        { id: 'ma', t: '곱절 값에 몰래 서쪽 객상에게 판다', hint: '드러나면 내통이다', res: () => ({ beats: [['nar', '그믐밤에 뒷문으로 수레가 들어왔다. 객상은 은자를 상자째 내려놓았다. 맹에는 곳간이 비었다고 했다.'], ['agent', '{agent|이가} 떠나며 웃었다.', '다음에도 좋은 거래를 합시다. 우리는 거래한 사람을 잊지 않소.']], fx: ['wealth+200', 'align-8'], go: function* (c) { c.st.p1 = 'ma'; c.cast.qm.bond = (c.cast.qm.bond || 0) - 10; step(c, 1); } }) },
        { id: 'poor', t: '곡식을 숨겨 두었다가 피난민에게 푼다', hint: '맹에도 객상에게도 팔지 않는다', c: '지략', dc: 45, res: (c, ok) => ok
          ? { beats: [['nar', '곳간을 비운 척하고 곡식을 사당 밑에 옮겼다. 겨울이 되자 서쪽에서 피난민이 밀려왔다. 사당 앞에서 죽을 쑤었다.'], ['gran', '{gran|이가} 그릇을 받아 들고 내 손을 잡았다.', '…이 죽 한 그릇이 우리 손자 목숨이오.']], go: function* (c) { c.st.p1 = 'poor'; c.cast.gran.bond = (c.cast.gran.bond || 0) + 40; c.P.wealth = Math.floor((c.P.wealth || 0) * 0.6); I().addFame(c.P, 40); step(c, 1); } }
          : { cls: 'ng', beats: [['nar', '곡식을 옮기다 맹의 순찰에게 들켰다. {qm|이가} 곳간을 통째로 실어 갔다. 값은 치르지 않았다.'], ['qm', '', '전시에 곡식을 숨기는 자는 적을 돕는 자요.']], go: function* (c) { c.st.p1 = 'seized'; c.P.wealth = Math.floor((c.P.wealth || 0) * 0.5); c.cast.qm.bond = (c.cast.qm.bond || 0) - 25; step(c, 1); } } },
        { id: 'both', t: '맹에 반, 객상에게 반을 판다', hint: '양쪽 다 속인다', c: '지략', dc: 55, res: (c, ok) => ok
          ? { beats: [['nar', '곳간을 둘로 나눴다. 낮에는 맹의 수레가, 밤에는 객상의 수레가 왔다. 장부도 둘이 되었다.']], fx: ['wealth+100', 'align-5'], go: function* (c) { c.st.p1 = 'both'; step(c, 1); } }
          : { cls: 'ng', beats: [['nar', '낮의 수레와 밤의 수레가 곳간 앞에서 마주쳤다. 객상은 은자를 들고 달아났고 맹의 순찰은 내 이름을 적어 갔다.']], go: function* (c) { c.st.p1 = 'both'; c.st.marked = 1; c.cast.qm.bond = (c.cast.qm.bond || 0) - 30; step(c, 1); } } },
      ] },
    { id: 'a2', again: true, title: '보급로의 수레', main: 'qm', w: c => (c.st.a === 1 ? 1 : 0),
      open: c => {
        const b = [['nar', '전선이 고향 가까이 내려왔다. 맹은 우리 {shop}의 수레를 보급로에 세웠다. 곡식을 싣고 강을 건너 진영까지 가는 길이었다. 맹의 호위가 열 붙었다.'],
          ['nar', '이틀째 되는 날, 길가에 피난민이 늘어섰다. 수레에 매달리는 손이 늘었다. ' + (c.st.p1 === 'poor' ? '그 가운데 사당 앞에서 죽을 받아 가던 노파의 얼굴도 있었다.' : '손자를 업은 노파 하나가 맨 앞 수레의 바퀴를 붙들었다.')]];
        if (c.st.p1 === 'ma' || c.st.p1 === 'both') b.push(['agent', '출발 전날 밤 {agent|이가} 다시 뒷문에 왔다.', '이번 수레가 어느 나루로 건너는지만 알려 주시오. 알려 주지 않으면, 지난번 거래를 맹이 알게 될 거요.']);
        return b;
      },
      opts: c => {
        const o = [
          { id: 'grain', t: '피난민을 떼어 내고 곡식을 지킨다', hint: '맹의 일은 끝까지 한다', res: () => ({ cls: 'muted', beats: [['nar', '호위들이 매달린 손을 떼어 냈다. {gran|이가} 길가에 주저앉았다. 수레는 제때 진영에 닿았다.'], ['qm', '', '제때 왔소. 이 곡식으로 사흘을 버티오.']], go: function* (c) { c.st.r2 = 'grain'; c.cast.qm.bond = (c.cast.qm.bond || 0) + 20; c.cast.gran.bond = (c.cast.gran.bond || 0) - 20; step(c, 1 + Math.floor(c.P.R() * 2)); } }) },
          { id: 'people', t: '곡식 반을 내리고 아이와 늙은이를 태운다', hint: '진영에 닿는 곡식이 줄어든다', res: () => ({ beats: [['nar', '곡식 자루를 길가에 쌓고 그 자리에 아이들을 태웠다. 호위대장이 칼자루를 쥐었다가 놓았다.'], ['qm', '진영에서 {qm|이가} 반쯤 빈 수레를 보았다.', '…싸우는 사람이 굶으면 지키는 사람도 없소. 다음엔 이러지 마시오.']], fx: ['align+8'], go: function* (c) { c.st.r2 = 'people'; c.cast.gran.bond = (c.cast.gran.bond || 0) + 30; c.cast.qm.bond = (c.cast.qm.bond || 0) - 10; step(c, 1 + Math.floor(c.P.R() * 2)); } }) },
          { id: 'route', t: '길을 바꿔 산길로 돌아간다', hint: '나루 쪽 길이 수상하다', c: '수읽기', dc: 50, res: (c, ok) => ok
            ? { beats: [['nar', '나루 쪽 갈대밭이 너무 조용했다. 수레를 돌려 산길로 들었다. 이튿날, 원래 건너려던 나루에서 연기가 올랐다는 말을 들었다.'], ['qm', '', '나루를 지키던 우리 사람 스물이 죽었소. 당신 수레가 거기 있었으면 곡식도 다 탔을 거요.']], go: function* (c) { c.st.r2 = 'saved'; c.cast.qm.bond = (c.cast.qm.bond || 0) + 35; I().addFame(c.P, 60); step(c, 1 + Math.floor(c.P.R() * 2)); } }
            : { cls: 'ng', beats: [['nar', '산길은 생각보다 험했다. 수레 둘이 벼랑으로 굴렀다. 진영에 닿은 것은 반이었다.']], go: function* (c) { c.st.r2 = 'lost'; c.cast.qm.bond = (c.cast.qm.bond || 0) - 10; step(c, 1 + Math.floor(c.P.R() * 2)); } } },
        ];
        if (c.st.p1 === 'ma' || c.st.p1 === 'both') o.push({ id: 'tell', t: '객상에게 나루를 알려 준다', hint: '맹의 수레를 마교에 판다', res: () => ({ cls: 'ng', beats: [['nar', '나루 이름 하나를 적은 종이를 뒷문 틈에 끼웠다. 이틀 뒤 그 나루에서 연기가 올랐다. 내 수레는 하루 늦게 출발하겠다고 핑계를 댔다.'], ['nar', '진영에서 돌아오는 호위 하나가 나를 오래 보았다.']], fx: ['align-20', 'wealth+150'], go: function* (c) { c.st.r2 = 'sold'; step(c, 1 + Math.floor(c.P.R() * 2)); } }) });
        else o.push({ id: 'talk', t: '호위대장과 담판해 피난민 행렬을 수레 뒤에 붙인다', hint: '느려지지만 둘 다 지킨다', c: '언변', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '호위대장은 한참 투덜대다가 행렬을 수레 뒤에 붙이라 했다. 하루 늦게 진영에 닿았다. 곡식도 사람도 다 왔다.']], fx: ['align+5'], go: function* (c) { c.st.r2 = 'both'; c.cast.gran.bond = (c.cast.gran.bond || 0) + 25; step(c, 1 + Math.floor(c.P.R() * 2)); } }
          : { cls: 'ng', beats: [['nar', '호위대장은 듣지 않았다. 행렬은 떼어졌고 나는 하루 내내 호위대장과 말을 섞지 않았다.']], go: function* (c) { c.st.r2 = 'grain'; step(c, 1 + Math.floor(c.P.R() * 2)); } } });
        return o;
      } },
    { id: 'a3', again: true, title: '전후의 장부', main: 'qm', w: c => (c.st.a === 2 ? 1 : 0),
      open: c => {
        const dirty = c.st.p1 === 'ma' || c.st.r2 === 'sold' || c.st.marked;
        return [['nar', '전쟁이 끝났다. 맹은 전쟁 동안 곡식을 다룬 상단들의 장부를 거두었다. {qm|이가} 집법당 사람 둘과 함께 {house}에 왔다.'],
          ['qm', '', dirty ? '서쪽 객상 하나가 붙잡혔소. 그자 품에서 나온 거래 장부에 당신 {shop} 이름이 있었소. 할 말이 있으면 지금 하시오.' : '맹을 도운 {shop|은는} 공을 받고, 맹을 속인 {shop|은는} 벌을 받소. 장부를 보여 주시오.']];
      },
      opts: c => {
        const P = c.P, dirty = c.st.p1 === 'ma' || c.st.r2 === 'sold' || c.st.marked, good = c.st.p1 === 'league' || c.st.r2 === 'saved', kind = c.st.p1 === 'poor' || c.st.r2 === 'people' || c.st.r2 === 'both';
        const o = [
          { id: 'open', t: '장부를 있는 그대로 다 내놓는다', hint: dirty ? '숨긴 것까지 드러난다' : '', res: () => dirty
            ? (c.st.r2 === 'sold'
              ? { cls: 'ng', beats: [['nar', '{qm|이가} 장부를 넘기다 나루 이름이 적힌 날짜에서 멈췄다. 집법당 사람이 내 팔을 묶었다.'], ['qm', '', '그 나루에서 우리 사람 스물이 죽었소.']], go: function* (c) { c.P.wealth = 0; c.P.jail = 3; I().addFame(c.P, -200); finish(c, 'traitor', '나루를 판 일이 드러나 재산을 몰수당하고 옥에 갇혔다'); } }
              : { cls: 'ng', beats: [['nar', '장부를 다 내놓았다. {qm|은는} 객상과의 거래를 오래 보았다.'], ['qm', '', '곡식을 판 건 죄요. 숨기지 않은 건 그나마 낫소.'], ['nar', '{shop} 재산 절반이 몰수되었다.']], go: function* (c) { c.P.wealth = Math.floor((c.P.wealth || 0) * 0.5); finish(c, 'fallen', '전쟁 때 서쪽에 곡식을 판 일로 {shop} 절반을 잃었다'); } })
            : { beats: [['nar', '장부를 다 내놓았다. {qm|이가} 맨 끝 장을 덮고 일어섰다.'], ['qm', '', good ? '맹은 이 {shop|을를} 잊지 않소. 다음 군량은 당신에게 맡기겠소.' : '깨끗하오. 그것으로 됐소.']], fx: good ? ['fame+80'] : [], go: function* (c) { if (good) { c.P.wealth = (c.P.wealth || 0) + 300; finish(c, 'tycoon', '전쟁 동안 맹을 도운 공으로 맹의 {shop|이가} 되었다', '전쟁의 거상'); } else finish(c, 'clean', '전쟁의 장부를 깨끗하게 넘겼다'); } } },
          { id: 'cook', t: '장부를 고쳐 쓴다', hint: '들키면 더 무겁다', c: '지략', dc: dirty ? 60 : 45, res: (c, ok) => ok
            ? { beats: [['nar', '사흘 밤을 새워 장부 한 권을 새로 썼다. 종이에 연기를 쐬고 귀퉁이를 접었다. {qm|은는} 장부를 넘기며 아무 말이 없었다.']], go: function* (c) { finish(c, 'slipped', '전쟁의 장부를 고쳐 쓰고 빠져나갔다'); } }
            : { cls: 'ng', beats: [['nar', '새로 쓴 장부의 먹이 덜 말라 있었다. 집법당 사람이 손가락으로 문질러 보였다.'], ['qm', '', '전쟁 중에 쓴 장부치고는 먹이 젊소.']], go: function* (c) { c.P.wealth = 0; if (c.st.r2 === 'sold') c.P.jail = 3; finish(c, 'fallen', '고친 장부가 들켜 {shop|을를} 다 잃었다'); } } },
          { id: 'run', t: '밤에 은자만 챙겨 고을을 뜬다', hint: '{shop|은는} 버린다', res: () => ({ cls: 'ng', beats: [['nar', '집법당 사람이 객잔에 든 사이 은자 상자 하나만 말에 싣고 고을을 떴다. 등 뒤에서 {shop} 곳간에 봉인이 붙었다는 말이 따라왔다.']], go: function* (c) { c.P.wealth = Math.floor((c.P.wealth || 0) * 0.3); c.P.wanted = c.P.year + 3; I().relocate(c.P, I().nearPlace(c.P, 500)); finish(c, 'fled', '전쟁의 장부를 버리고 달아난 상인이 되었다'); } }) },
        ];
        if (kind) o.splice(2, 0, { id: 'witness', t: '{gran|과와} 피난민들을 증인으로 부른다', hint: '그들이 와 줄지는 그때 내가 한 일에 달렸다', res: () => ({ beats: [['nar', '이튿날 {shop} 앞에 피난민 행렬이 섰다. 맨 앞에 {gran|이가} 손자의 손을 잡고 있었다.'], ['gran', '', '이 사람 아니었으면 우리 마을은 겨울을 못 넘겼소. 장부에 그건 안 적혀 있을 거요.'], ['nar', dirty ? '{qm|은는} 객상과의 거래를 덮지는 않았다. 다만 벌을 반으로 줄였다.' : '{qm|이가} 장부를 덮었다.']],
            go: function* (c) { if (dirty) c.P.wealth = Math.floor((c.P.wealth || 0) * 0.75); I().addFame(c.P, 120); c.cast.gran.bond = (c.cast.gran.bond || 0) + 20; finish(c, 'righteous', '피난민이 증인으로 서 준 의로운 상인이 되었다', '의상(義商)'); } }) });
        if (c.st.r2 === 'saved' && !dirty) o.splice(3, 0, { id: 'post', t: '{qm}의 보급당에 들어오라는 청을 받는다', hint: '상인이 맹의 사람이 된다', res: () => ({ beats: [['qm', '', '산길로 돌린 그 눈썰미, 보급당에 필요하오. {shop|은는} 아우에게 맡기고 맹으로 오시오.'], ['nar', '그해 봄 맹의 보급당에 이름을 올렸다.']], go: function* (c) { c.P.merit = (c.P.merit || 0) + 10; finish(c, 'quarter', '{shop|을를} 맡기고 무림맹 보급당에 들어갔다', '맹의 곳간지기'); } }) });
        return o.slice(0, 4);
      } },
  ],
};

// =====================================================================
// D. 방회 조장의 구역 — 방회 소속
// =====================================================================
G.ACT_LINES.add({ id: 'ln_ward', n: '조장의 구역', p: 0.4, home: true,
  start: P => { if (!P.member || P.age < 18 || P.age > 45) return false; const f = G.LIFE.facDef && G.LIFE.facDef(P.member.fid); return !!f && f.lad === 'gang' && (P.member.rank || 0) >= 2; } }); // 골목을 맡는 조장은 방회 사다리의 셋째 칸이다(방도·행동대원·조장, 2026-12-26 QA: 행동대원에게 「조장이 무른 소리 하면」)
function wardCast(c) {
  const P = c.P, f = G.LIFE.facDef(P.member ? P.member.fid : c.st.fid) || {}; c.st.fid = c.st.fid || f.id; c.label.gang = f.n || '방';
  who(c, 'debt', '짚신 장수', [-3, -3], { sex: 'm', age: 46, org: null }); if (c.cast.debt) c.cast.debt.noFace = 1; // 맞는 그림이 없다(주판 든 웃는 상인뿐). 장면에 몸을 세우지 않고 말만 한다
  who(c, 'girl', '짚신 장수의 딸', [-3, -3], { sex: 'f', age: 16, org: null });
  who(c, 'hy', '구역을 맡긴 형님', [1, 1], { sex: 'm', age: 44, org: f.n || null, fid: f.id || null });
  who(c, 'rv', '옆 구역 조장', [0, 1], { sex: 'm', age: Math.max(24, P.age + 2), org: f.n || null, fid: f.id || null });
  who(c, 'pd', '고을 포두', [0, 1], { sex: 'm', age: 41, org: null });
}
G.ACTS.ln_ward = {
  gap: 0, max: null, ctx: (P, t) => { const c = ctxOf('ln_ward')(P, t); if (!c) return null; wardCast(c); return c; },
  hold: null,
  happen: [
    { id: 'a1', again: true, title: '빚 대신 딸', main: 'girl', /* 장면에 서는 사람은 빚 대신 끌려올 딸이다. 짚신 장수는 주판 든 웃는 상인 그림밖에 없어 무릎 꿇은 사내로 보이지 않았다(2026-12-26 QA) */ w: c => (c.st.a === 0 ? 1 : 0),
      open: c => [['nar', '{gang}에서 내게 맡긴 골목은 짚신 가게와 국숫집 몇이 전부였다. 짚신 장수 {debt|이가} 방 돈을 빌린 지 두 해째였다. 이자가 원금을 넘었다.'],
        ['debt', '오늘 {debt|이가} 딸을 데리고 내 앞에 무릎을 꿇었다.', '돈은 없습니다. 이 아이를 데려가십시오. 방에서 부리든 팔든, 빚 대신으로 쳐 주십시오.'],
        ['hy', '저녁에 {hy|이가} 들렀다가 그 말을 전해 들었다.', '받아. 장부는 장부다. 조장이 무른 소리 하면 골목 전체가 이자를 안 낸다.']],
      opts: c => [
        { id: 'take', t: '딸을 받는다', hint: '형님 말대로다', res: () => ({ cls: 'ng', beats: [['nar', '딸은 울지 않았다. 아비가 우는 동안 고개를 빳빳이 들고 있었다. 그날 밤 {hy|이가} 딸을 데리고 갔다.'], ['nar', '장부에서 짚신 가게의 빚이 지워졌다. 이튿날부터 짚신 가게는 문을 열지 않았다.']], fx: ['infamy+40', 'merit+3'], go: function* (c) { c.st.p1 = 'take'; c.cast.debt.bond = -50; c.cast.hy.bond = (c.cast.hy.bond || 0) + 15; step(c, 1 + Math.floor(c.P.R() * 2)); } }) },
        { id: 'pay', t: '빚을 내 돈으로 메운다', hint: '돈이 나간다. 형님은 무르다고 본다', res: () => ({ beats: [['nar', '내 몫에서 은자를 덜어 장부를 맞췄다. 짚신 장수는 딸의 손을 잡고 몇 번이나 절을 했다.'], ['hy', '{hy|이가} 장부를 보고 혀를 찼다.', '네 돈으로 막는 건 한 번이다. 골목에 소문 나면 다음 달엔 다섯 집이 딸을 데려온다.']], go: function* (c) { c.st.p1 = 'pay'; c.P.wealth = Math.floor((c.P.wealth || 0) * 0.7); c.cast.debt.bond = (c.cast.debt.bond || 0) + 40; c.cast.hy.bond = (c.cast.hy.bond || 0) - 10; step(c, 1 + Math.floor(c.P.R() * 2)); } }) },
        { id: 'hide', t: '위에는 받았다고 하고 딸을 다른 고을로 빼돌린다', hint: '들키면 방의 벌을 받는다', c: '지략', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '{hy}에게는 딸을 받았다고 했다. 그 밤에 딸을 소금 배에 태웠다. 먼 고을의 국숫집 주인에게 보내는 서찰을 쥐여 주었다.'], ['girl', '배에 오르기 전에 딸이 돌아보았다.', '…이름은 묻지 않을게요. 대신 얼굴은 기억할게요.'], ['nar', '이튿날 포두 {pd|이가} 골목 끝에서 담배를 피우며 나를 보고 있었다.']], go: function* (c) { c.st.p1 = 'hide'; c.st.pdKnows = 1; c.cast.girl.bond = (c.cast.girl.bond || 0) + 40; step(c, 1 + Math.floor(c.P.R() * 2)); } }
          : { cls: 'ng', beats: [['nar', '나루에서 {hy}의 사람에게 붙잡혔다. 딸은 끌려갔다. {hy|은는} 방 사람들 앞에 나를 꿇리고 내 왼손 새끼손가락을 잘랐다.']], fx: ['hurt:중상:손'], go: function* (c) { c.st.p1 = 'caught'; c.cast.hy.bond = -30; step(c, 1 + Math.floor(c.P.R() * 2)); } } },
        { id: 'stand', t: '빚을 탕감하고 형님에게 맞선다', hint: '골목 사람들은 내 편이 된다. 방은 아니다', c: '위압', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '장부의 짚신 가게 줄을 그 자리에서 그었다. {hy|이가} 일어섰다. 눈을 피하지 않았다.'], ['hy', '{hy|이가} 먼저 웃었다.', '배짱 좋다. 그 배짱으로 골목 이자를 다 받아 와라. 하나라도 비면 그땐 네 손가락이다.'], ['nar', '그날 밤 골목 국숫집들이 내 몫의 국수를 공짜로 말았다.']], go: function* (c) { c.st.p1 = 'stand'; c.st.street = 1; c.cast.debt.bond = (c.cast.debt.bond || 0) + 40; step(c, 1 + Math.floor(c.P.R() * 2)); } }
          : { cls: 'ng', beats: [['hy', '{hy|이가} 장부를 빼앗아 갔다.', '조장 자리 내놔.'], ['nar', '조장 자리를 잃고 행동대원으로 내려갔다. 짚신 장수의 딸은 결국 {hy|이가} 데려갔다.']], go: function* (c) { c.st.p1 = 'demoted'; if (c.P.member) c.P.member.rank = Math.max(0, (c.P.member.rank || 1) - 1); step(c, 1 + Math.floor(c.P.R() * 2)); } } },
      ] },
    { id: 'a2', again: true, title: '골목의 줄서기', main: 'hy', w: c => (c.st.a === 1 ? 1 : 0),
      open: c => {
        // 1막에서 조장 자리를 잃었으면 골목은 더 이상 내 것이 아니다(2026-12-26 QA: 졸개로 내려간 뒤에도 「내 골목」「골목 하나를 혼자 쥐고 있다는 놈」)
        const b = [['nar', c.st.p1 === 'demoted' ? '방 안이 시끄러워졌다. 내게서 거둔 골목은 {hy|이가} 직접 쥐고 있었다. 옆 구역 조장 {rv|이가} 그 골목을 넘본다는 말이 돌았다. {hy}의 자리를 노린다는 말도 같이 돌았다.' : '방 안이 시끄러워졌다. 옆 구역 조장 {rv|이가} 내 골목을 넘본다는 말이 돌았다. {hy}의 자리를 노린다는 말도 같이 돌았다.']];
        if (c.st.p1 === 'hide') b.push(['pd', '포두 {pd|이가} 국숫집 구석에서 내 맞은편에 앉았다.', '소금 배에 태운 아이, 나도 봤소. 방에 말할 생각은 없소. 다만 내가 부탁 하나 할 날이 올 거요.']);
        if (c.st.p1 === 'pay' || c.st.p1 === 'stand') b.push(['rv', '{rv|이가} 길에서 어깨를 부딪치고 지나갔다.', '골목 사람들한테 인기 좋더라. 그 인기로 방에서 오래 버텨 봐.']);
        if (c.st.p1 === 'take') b.push(['nar', '짚신 가게 자리에 국밥집이 들어섰다. 골목 사람들은 내가 지나가면 문을 닫았다.']);
        return b;
      },
      opts: c => {
        const o = [
          { id: 'loyal', t: '{hy|을를} 위해 옆 구역부터 친다', hint: '형님의 사람으로 확실히 선다', res: () => ({ beats: [['nar', '그믐밤 졸개들을 데리고 옆 구역 도박장을 뒤집었다. {rv}의 졸개 둘이 팔이 부러졌다.'], ['hy', '', '잘했다. 이제 방에서 네 이름을 모르는 사람이 없다.']], fx: ['infamy+20', 'merit+5'], go: function* (c) { c.st.side = 'hy'; c.cast.hy.bond = (c.cast.hy.bond || 0) + 25; c.cast.rv.bond = -40; step(c, 1); } }) },
          { id: 'rival', t: '{rv|과와} 손잡고 형님을 밀어낸다', hint: '형님 자리가 빈다', c: '지략', dc: 50, res: (c, ok) => ok
            ? { beats: [['nar', '{rv|과와} 술을 마셨다. 형님의 장부에서 빈 데를 짚어 방주에게 흘렸다. 한 달 뒤 {hy|이가} 불려 갔다.']], go: function* (c) { c.st.side = 'rv'; c.cast.rv.bond = (c.cast.rv.bond || 0) + 20; c.cast.hy.bond = -50; c.cast.hy.rels = (c.cast.hy.rels || []).concat('원수'); step(c, 1); } }
            : { cls: 'ng', beats: [['nar', '{rv|이가} 술자리 이야기를 형님에게 먼저 가져갔다. 형님은 나를 부르지도 않았다. 졸개들이 내 골목에서 하나씩 빠져나갔다.']], go: function* (c) { c.st.side = 'alone'; c.cast.hy.bond = -40; step(c, 1); } } },
          { id: 'street', t: '어느 줄에도 서지 않고 골목 사람들 편에 버틴다', hint: '방 안에서는 외톨이다', res: () => ({ beats: [['nar', c.st.p1 === 'demoted' ? '형님 술자리에도 {rv}의 도박장에도 가지 않았다. 졸개 자리에서도 골목 국숫집 문 앞을 떠나지 않았다. 내가 서 있는 동안은 다른 구역 사람들이 골목에 손대지 못했다.' : '형님 술자리에도 {rv}의 도박장에도 가지 않았다. 대신 골목 국숫집 문 앞에 졸개 둘을 세웠다. 다른 구역 사람들이 골목에 손대지 못했다.']], go: function* (c) { c.st.side = 'street'; c.st.street = (c.st.street || 0) + 1; step(c, 1); } }) },
        ];
        o.push(c.st.p1 === 'hide'
          ? { id: 'pd', t: '{pd}의 부탁을 들어 방의 밀수 날짜를 넘긴다', hint: '포두에게 쥔 약점이 사라진다. 방을 판다', res: () => ({ cls: 'ng', beats: [['pd', '{pd|이가} 원하는 건 날짜 하나였다. 방의 소금 배가 나루에 닿는 날이었다.', '이걸로 그 아이 일은 없던 거요.'], ['nar', '그날 나루에서 방 사람 여럿이 붙잡혔다. 방은 안에서 판 사람을 찾기 시작했다.']], go: function* (c) { c.st.side = 'pd'; c.st.pdKnows = 0; c.cast.pd.bond = (c.cast.pd.bond || 0) + 20; step(c, 1); } }) }
          : { id: 'pd2', t: '포두 {pd|을를} 찾아가 방을 칠 때 길잡이를 하겠다고 한다', hint: '방을 판다. 대신 관의 뒷배가 생긴다', c: '언변', dc: 50, res: (c, ok) => ok
            ? { beats: [['pd', '{pd|이가} 한참 나를 보았다.', '조장이 제 발로 오는 건 처음이오. 좋소. 때가 되면 부르겠소.']], go: function* (c) { c.st.side = 'pd'; c.cast.pd.bond = (c.cast.pd.bond || 0) + 20; step(c, 1); } }
            : { cls: 'ng', beats: [['pd', '', '방 사람 말을 어떻게 믿소. 돌아가시오.'], ['nar', '포두 관아를 나서는 걸 {rv}의 졸개가 보았다.']], go: function* (c) { c.st.side = 'alone'; c.st.seenPd = 1; step(c, 1); } } });
        return o;
      } },
    { id: 'a3', again: true, title: '방주의 심판', main: 'hy', w: c => (c.st.a === 2 ? 1 : 0),
      open: c => {
        const s = c.st.side;
        const b = [['nar', s === 'pd' ? '방 안에서 나루 일을 판 사람을 찾는다는 말이 돌던 밤, 방주가 조장들을 모두 불러 모았다.' : '구역 다툼이 패싸움으로 번졌다. 사흘째 되던 밤 방주가 조장들을 모두 불러 모았다.']];
        if (s === 'hy') b.push(['nar', '{hy|이가} 방주 곁에 서 있었다. 나를 보고 고개를 끄덕였다.']);
        if (s === 'rv') b.push(['nar', '{hy}의 자리에 {rv|이가} 앉아 있었다. 그 옆자리가 비어 있었다.']);
        if (s === 'pd' || c.st.seenPd) b.push(['nar', '방주 앞 탁자에 포두 관아의 인이 찍힌 쪽지 한 장이 놓여 있었다.']);
        if (s === 'street' || s === 'alone') b.push(['nar', c.st.p1 === 'demoted' ? '방주가 나를 가리켰다. "조장 자리에서 쫓겨나고도 골목을 떠나지 않는다는 놈이 너냐."' : '방주가 나를 가리켰다. "골목 하나를 혼자 쥐고 있다는 놈이 너냐."']);
        return b;
      },
      opts: c => {
        const s = c.st.side, P = c.P, o = [];
        if (s === 'hy' || s === 'rv') o.push({ id: 'rise', t: '방주 앞에서 이번 싸움의 공을 내 이름으로 받는다', hint: '방의 윗자리로 오른다', res: () => ({ beats: [['nar', '방주가 잔을 들어 내게 건넸다. 그날 밤 나는 골목 셋을 더 맡았다.'], ['nar', c.st.p1 === 'take' ? '방주가 덧붙였다. "짚신 가게 딸 일 들었다. 장부 앞에서 무르지 않은 놈이 위로 간다."' : '방주가 덧붙였다. "무른 소문이 있던데, 싸움은 무르지 않더구나."']], fx: ['merit+15', 'infamy+30'], go: function* (c) { if (P.member) P.member.rank = (P.member.rank || 1) + 1; finish(c, 'up', '방의 윗자리에 올랐다', '골목의 주인'); } }) });
        o.push({ id: 'out', t: '방주 앞에서 방의 표식을 내려놓고 나간다', hint: '방을 깨고 나간다. 쫓기는 몸이 된다', res: () => ({ cls: 'ng', beats: [['nar', '허리의 방 표식을 풀어 탁자에 놓았다. 아무도 막지 않았다. 문을 나서자 등 뒤에서 의자 끄는 소리가 났다.'], ['nar', '그 뒤로 고을마다 {gang} 사람들이 내 얼굴을 찾았다.']], go: function* (c) { const H = P.flags.heat = P.flags.heat || {}; if (c.st.fid) H[c.st.fid] = { lv: 2, y: P.year, how: 'ward' }; if (P.member) P.member = null; finish(c, 'left', '방회를 깨고 나왔다'); } }) });
        if (s === 'pd' || c.cast.pd.bond >= 20) o.push({ id: 'raid', t: '그날 밤 포두를 불러 방을 통째로 넘긴다', hint: '방이 무너진다. 나는 관의 뒷배를 얻는다', c: '지략', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '방주가 잔을 드는 순간 문이 부서졌다. 포졸들이 들이쳤다. {pd|이가} 나를 보고 고개를 끄덕였다.'], ['nar', '그해 고을의 방회는 문을 닫았다. 골목 사람들은 처음으로 이자 없는 봄을 보냈다.']], fx: ['fame+60'], go: function* (c) { if (P.member) P.member = null; finish(c, 'broke', '포두와 손잡고 방회를 무너뜨렸다', '방을 깬 조장'); } }
          : { cls: 'ng', beats: [['nar', '포졸들이 오기 전에 방주가 탁자 위 쪽지를 들어 보였다. "포두 관아 인이다. 누구 것이냐." 모두의 눈이 나에게 왔다.']], pre: '칼을 뽑는다', go: function* (c) { const r = yield* I().fightAsk(P, c.cast.hy, '방주의 심판', { lethal: true, forced: true, noAfter: true }); if (!P.alive) return null; if (r && r.win) { if (P.member) P.member = null; P.wanted = P.year + 3; finish(c, 'left', '방주 앞에서 칼을 뽑고 피를 보며 빠져나왔다'); } else finish(c, 'left', '방주 앞에서 끌려 나왔다'); return null; } } });
        if (c.st.p1 === 'hide') o.push({ id: 'girl', t: '먼 고을 국숫집으로 몸을 피한다', hint: '빼돌린 그 아이가 있는 곳이다', res: () => ({ beats: [['nar', '그 밤에 소금 배를 탔다. 먼 고을 국숫집 문을 열자 앞치마를 두른 여인이 국자를 떨어뜨렸다.'], ['girl', '', '…얼굴 기억한다고 했잖아요. 들어와요. 국수부터 말게요.'], ['nar', '그 고을에서 {gang}의 이름을 듣는 일은 없었다.']], go: function* (c) { if (P.member) P.member = null; c.cast.girl.bond = (c.cast.girl.bond || 0) + 30; I().relocate(P, I().nearPlace(P, 500)); finish(c, 'refuge', '빼돌린 짚신 장수의 딸이 사는 고을로 몸을 피했다', '국숫집의 은인'); } }) });
        if (o.length < 4 && (s === 'street' || s === 'alone' || s === 'hy' || s === 'rv')) o.push({ id: 'fight', t: '구역을 두고 {rv}에게 결판을 청한다', hint: '목숨을 건 싸움', res: () => ({ beats: [['nar', '방주 앞에서 {rv}에게 손가락을 들었다. 방주가 웃으며 마당을 비우라고 했다.']], pre: '마당으로 나선다', go: function* (c) {
            const r = yield* I().fightAsk(P, c.cast.rv, '구역의 결판', { lethal: true, forced: true, noAfter: true, fated: true }); if (!P.alive) { return null; }
            if (r && r.win) { kill(c.cast.rv, c); if (P.member) P.member.rank = (P.member.rank || 1) + 1; finish(c, 'up', '구역의 결판에서 이겨 방의 윗자리에 올랐다', '골목의 주인'); }
            else finish(c, 'lostward', '구역의 결판에서 지고 골목을 잃었다');
            return null;
          } }) });
        return o.slice(0, 4);
      } },
  ],
};

// =====================================================================
// E. 다리 밑의 옥패 — 거지 출신, 또는 장터·비단 거리 집안이 주워 키운 아이
// =====================================================================
// v2 게임에는 거지 출신 시작이 없다. 장터·비단 거리 집안(STARTS.il·il_s)에서는 넷에 하나꼴로 「다리 밑에서 주워 온 아이」였다고 한 번 정해 둔다
const FOUND_HOME = ['v2_luoyang_market', 'v2_suzhou_silk'];
const foundling = P => { if (/^beggar_/.test(oid(P))) return true; if (!FOUND_HOME.includes(oid(P))) return false; if (P.flags.foundling == null) P.flags.foundling = P.R() < 0.25 ? 1 : 0; return !!P.flags.foundling; };
G.ACT_LINES.add({ id: 'ln_jade', n: '다리 밑의 옥패', p: 0.4,
  start: P => P.age >= 13 && P.age <= 22 && foundling(P) });
function jadeCast(c) {
  const P = c.P, st = c.st;
  if (!st.clan) { const fs = (G.FACTIONS || []).filter(f => f.lad === 'clan' && f.t === '정' && (f.prestige || 0) >= 2 && !(P.member && P.member.fid === f.id) /* 내가 섬기는 세가를 원수 집으로 뽑으면 글이 그 사실을 모른다(2026-12-26 QA: 청운장 외성 무사의 원수가 청운장) */ && (!G.LIFE.factionAlive || I().factionAlive(P, f.id))); const f = fs.length ? fs[Math.floor(P.R() * fs.length)] : null; st.clan = f ? f.id : null; { const hs = ['진', '위', '하', '방', '육', '곽'].filter(h => !String(P.name || '').startsWith(h)); st.house = hs[Math.floor(P.R() * hs.length)]; } /* 나를 주워 키운 집의 성과 잃은 친가의 성이 같으면 친가를 찾은 셈이 된다(2026-12-26 QA: 위덕우의 친가가 「위씨 가문」) */ }
  const f = st.clan && G.LIFE.facDef(st.clan); c.clan = f; c.label.clan = f ? f.n : '이름난 세가'; c.label.house = `${st.house}씨 가문`;
  c.beg = /^beggar_/.test(oid(P)); c.label.pa = c.beg ? '' : ((P.bonds || []).some(b => (b.rels || []).includes('어머니')) ? '어머니' : '아버지'); c.label.homeT = oid(P) === 'v2_suzhou_silk' ? '비단 거리' : '장터';
  c.gb = !!(P.member && P.member.fid === 'gaibang'); c.info = !!(P.member && G.LIFE.facDef(P.member.fid) && G.LIFE.facDef(P.member.fid).lad === 'info');
  who(c, 'nurse', '옛 유모', [-3, -3], { sex: 'f', age: 62, org: null });
  c.label.nurseN = c.cast.nurse.name; if (!st.nurseNamed) c.label.nurse = '노파'; // 이름은 노파가 밝힌 뒤에 쓴다
  { // 이름표와 인연 목록도 이름을 밝히기 전에는 「??? · 노파」다(src/engine/relationships/known.js의 _kn·_nm, 2026-12-26 QA: 첫 장면 머리에 「호연령 · 옛 유모」가 먼저 떴다)
    const nn = c.cast.nurse, kn = P._kn || (P._kn = {});
    if (!st.nurseNamed) { nn.role = '장터의 노파'; nn._nm = 2; if (!kn[nn.name]) kn[nn.name] = { a: '노파', o: '', r: nn.role, y: P.year }; }
    else { delete nn._nm; nn.role = '옛 유모'; if (kn[nn.name]) kn[nn.name].ok = 1; }
  }
  if (st.a >= 1 && st.head == null && f) { // 세가의 가주는 세계 문서에 정해진 사람이 있으면 그 사람이다
    const X = P.world && P.world.v2, seat = X && X.seat && X.seat[f.id], V = G.V2, p = seat && V && V.BY_ID ? V.BY_ID[seat.pid] : null;
    const q = p && X.people && X.people[p.id], n = p && q && q.diedY == null && G.LIFE.ARC && G.LIFE.ARC.npcOf ? G.LIFE.ARC.npcOf(P, p, '아는 사람') : null;
    if (n) { st.head = n.id; c.cast.head = n; c.label.head = n.name; }
  }
  if (st.a >= 1 && !c.cast.head) who(c, 'head', f ? `${f.n}의 가주` : '세가의 가주', [2, 3], { sex: 'm', age: 58, fac: f, org: f ? f.n : null, fid: f ? f.id : null });
  if (c.gb) who(c, 'old', '분타의 늙은 거지', [1, 1], { sex: 'm', age: 70, org: '개방', fid: 'gaibang' });
  c.cast.m1 = c.gb ? c.cast.old : c.info ? null : c.cast.nurse; // 첫 장면에서 옥패를 알아보는 사람(개방은 분타 거지, 소식 장수는 얼굴 없는 서생)
}
G.ACTS.ln_jade = {
  gap: 0, max: null, ctx: (P, t) => { const c = ctxOf('ln_jade')(P, t); if (!c) return null; jadeCast(c); return c; },
  happen: [
    { id: 'a1', again: true, title: '목에 건 옥패', main: 'm1', w: c => (c.st.a === 0 ? 1 : 0),
      open: c => {
        const b = [['nar', c.beg ? '어려서부터 목에 옥패 하나를 걸고 다녔다. 다리 밑에서 나를 거둔 늙은 거지가, 내가 강보에 싸여 있을 때부터 걸려 있던 것이라 했다. 팔면 한 달은 먹을 수 있었지만 한 번도 팔지 않았다.' : '열세 살 되던 해 {pa|이가} 궤짝 밑에서 옥패 하나를 꺼내 내 손에 쥐여 주었다. 나는 그 집에서 낳은 자식이 아니었다. 강보에 싸여 다리 밑에 버려져 있던 것을 주워 왔고, 그때 목에 이 옥패가 걸려 있었다고 했다. 그날부터 옥패를 목에 걸고 다녔다.']];
        if (c.gb) b.push(['old', '분타의 {old|이가} 그 옥패를 보더니 손을 내밀었다.', '그거, 아무 데서나 꺼내지 마라. 그 무늬 아는 사람이 아직 살아 있을 거다. 사흘만 다오. 거지들 귀에 물어보마.']);
        else if (c.info) b.push(['nar', '소식을 사고파는 일을 하면서 옥패의 무늬를 몇 번 그려 보였다. 어느 늙은 서생이 그 무늬에서 붓을 멈췄다. "망한 집 문장이오. 스무 해도 더 됐지."']);
        else b.push(['nar', '장터에서 옥패를 본 노파 하나가 내 팔을 붙잡았다. 손이 떨렸다. 무어라 말을 꺼내려다 장꾼들에 밀려 사라졌다.']);
        return b;
      },
      opts: c => [
        { id: 'dig', t: c.gb ? '{old}에게 옥패를 맡긴다' : '그 무늬를 끝까지 캐 본다', hint: c.gb ? '대가로 한 철 동냥 몫을 분타에 넘긴다' : '', c: c.gb ? '' : '수읽기', dc: 45, res: (c, ok) => (c.gb || ok)
          ? { beats: [['nar', c.gb ? '사흘 뒤 {old|이가} 다리 밑으로 나를 불렀다. 거지 아이 셋이 세 고을을 돌아 물어 온 이야기였다.' : '몇 달을 묻고 다녔다. 이야기는 한 사람에게로 모였다.'], ['nurse', c.gb ? '{old|이가} 데려온 노파 하나가 옥패를 두 손으로 받쳐 들고 울었다.' : c.info ? '늙은 서생이 일러 준 집에 노파 하나가 살고 있었다. 노파가 옥패를 두 손으로 받쳐 들고 울었다.' : '장터에서 보았던 노파가 옥패를 두 손으로 받쳐 들고 울었다.', '나는 {nurseN|이라} 하오. {house}의 유모였소. 이 옥패는 막내 아기씨 것이오. 그날 밤 불길 속에서 내가 안고 나왔소. 다리 밑에 두고 물 길으러 간 사이에… 아이가 없어졌소.']],
              go: function* (c) { c.st.p1 = 'found'; c.st.nurseNamed = 1; if (c.gb) { c.P.wealth = Math.max(0, (c.P.wealth || 0) - 5); c.cast.old.bond = (c.cast.old.bond || 0) + 15; } c.cast.nurse.bond = (c.cast.nurse.bond || 0) + 40; step(c, 1 + Math.floor(c.P.R() * 3)); } }
          : { cls: 'muted', beats: [['nar', '무늬를 아는 사람은 없었다. 옥패는 다시 옷 속으로 들어갔다. 그래도 장터에서 노파 하나가 나를 오래 보던 것이 마음에 걸렸다.']], go: function* (c) { c.st.p1 = 'faint'; step(c, 2 + Math.floor(c.P.R() * 3)); } } },
        { id: 'nurse', t: '장터를 뒤져 그 노파를 찾아 이야기를 듣는다', hint: '노파가 아는 것은 그날 밤까지다', if: c => !c.gb && !c.info, res: () => ({ beats: [['nurse', '사흘 만에 찾은 노파는 다리 밑 거적에 앉아 밤새 이야기했다.', '나는 {nurseN|이라} 하오. {house}의 유모였소. {house|은는} 큰 집이었소. 어느 날 밤 불이 났고, 이튿날 관아는 역모를 꾸민 집이라 했소. 그런데 불이 나기 전날, 다른 세가 사람들이 문을 두드렸소. 그 옷 색을 나는 아직도 기억하오.']],
            go: function* (c) { c.st.p1 = 'found'; c.st.nurseNamed = 1; c.st.color = 1; c.cast.nurse.bond = (c.cast.nurse.bond || 0) + 50; c.cast.nurse.rels = (c.cast.nurse.rels || []).concat('동행'); step(c, 1 + Math.floor(c.P.R() * 3)); } }) },
        { id: 'sell', t: '옥패를 판다', hint: '지난 일은 묻어 둔다', res: () => ({ beats: [['nar', '전당포 주인은 옥패를 불빛에 비춰 보고 생각보다 많은 은자를 내놓았다. 한 달 동안 배를 곯지 않았다.'], ['nar', '옥패가 걸려 있던 자리가 한동안 허전했다.']], fx: ['wealth+30'], go: function* (c) { finish(c, 'sold', '목에 걸던 옥패를 팔았다'); } }) },
        { id: 'forget', t: c.beg ? '거지에게 가문이 무슨 소용이냐며 덮어 둔다' : '나를 키운 집이 내 집이라며 덮어 둔다', hint: '', res: () => ({ beats: [['nar', c.beg ? '옥패를 옷 속에 넣었다. 다리 밑에서 나를 거둔 늙은 거지가 내 부모였다. 그걸로 됐다.' : '옥패를 옷 속에 넣었다. 다리 밑에서 나를 주워 키운 {homeT} 집이 내 집이었다. 그걸로 됐다.']], go: function* (c) { c.st.p1 = 'forget'; c.st.a = 9; c.st.end = 'beggar'; c.P.events.push(`${c.P.age}세에 옥패의 내력을 덮어 두었다`); } }) },
      ] },
    { id: 'a2', again: true, title: '그날 밤의 불', main: 'nurse', /* 세가 가주는 이름만 나온다. 그 자리에 선 사람은 이야기를 들려주는 유모다(2026-12-26 QA: 원수 집 장주가 유모 곁에 서 있었다) */ w: c => (c.st.a === 1 ? 1 : 0),
      open: c => [['nar', c.st.p1 === 'faint' ? (c.st.nurseNamed = 1, c.label.nurse = c.label.nurseN, '장터에서 나를 보던 노파가 다시 나타났다. 자신을 {nurseN|이라} 했다.')+'  옥패를 보자 울었다. {house}의 막내라고 했다.' : '{house|이가} 망한 밤의 이야기를 더 캐내자 한 이름이 나왔다.'],
        ['nar', '불이 나기 전날 {house}의 문을 두드린 사람들은 {clan}의 사람들이었다. 그 뒤 {house|이가} 쥐고 있던 나루와 염전은 모두 {clan|으로} 넘어갔다. 지금 {clan}의 가주는 {head|이었}다. 정파에서 이름 높은 사람이다.'],
        ['nurse', '', '아기씨, 그 집은 너무 크오. 살아 있는 것만도 하늘이 도운 거요.']],
      opts: c => [
        { id: 'name', t: '{clan|을를} 찾아가 이름을 밝힌다', hint: '{head|이가} 어떻게 받을지는 모른다', c: '풍모', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '{clan} 대문 앞에서 옥패를 내밀었다. 문지기가 웃다가 옥패를 보고 안으로 뛰어 들어갔다. 해가 질 때까지 기다렸다.'], ['head', '{head|이가} 직접 나왔다. 옥패를 오래 보았다.', W(c, '…살아 있었구나. 들어와라. 할 말이 많다.', '…살아 계셨구려. 들어오시오. 할 말이 많소.')]], go: function* (c) { c.st.r2 = 'named'; c.cast.head.bond = (c.cast.head.bond || 0) + 10; step(c, 1 + Math.floor(c.P.R() * 2)); } }
          : { cls: 'ng', beats: [['nar', '문지기가 옥패를 보지도 않고 나를 밀어냈다. 이튿날 거처 앞에 {clan}의 무사 둘이 서성였다.'], ['nurse', '', '…들켰소. 그 집이 아기씨가 살아 있는 걸 알았소.']], go: function* (c) { c.st.r2 = 'hunted'; step(c, 1); } } },
        { id: 'inside', t: '이름을 숨기고 {clan}의 하인으로 들어간다', hint: '안에서 그날의 일을 찾는다', c: '지략', dc: 45, res: (c, ok) => ok
          ? { beats: [['nar', (c.beg ? '거지 꼴을 씻고' : '{homeT} 옷을 벗고 낡은 무명옷으로 갈아입은 뒤') + ' {clan}의 마구간지기로 들어갔다. 말똥을 치우며 사랑채 쪽을 보았다. 사랑채 서고에 스무 해 묵은 장부들이 있다고 했다.']], go: function* (c) { c.st.r2 = 'inside'; step(c, 1 + Math.floor(c.P.R() * 2)); } }
          : { cls: 'ng', beats: [['nar', '마구간 일꾼으로 들어가려 했지만 집사가 내 목의 옥패 끈을 보았다. 그날 밤 쫓겨났다. 쫓겨나는 길에 등 뒤에서 누가 내 이름을 물었다.']], go: function* (c) { c.st.r2 = 'hunted'; step(c, 1); } } },
        { id: 'proof', t: c.gb ? '개방의 소식망으로 그날의 증거를 모은다' : '그날을 본 사람들을 하나씩 찾아다닌다', hint: '시간이 걸린다', res: () => ({ beats: [['nar', c.gb ? '{old|이가} 분타의 거지들을 풀었다. 스무 해 전 불을 끈 물지게꾼, 그날 밤 성문을 지킨 늙은 문지기, 염전 문서를 옮겨 쓴 서생.' : '두 해 동안 고을을 돌았다. 그날 밤 불을 끈 물지게꾼, 성문을 지킨 늙은 문지기, 염전 문서를 옮겨 쓴 서생.'], ['nar', '서생은 겁에 질려 있었지만 문서 한 장을 내놓았다. 역모 문서에 찍힌 인이 {clan}의 것이었다.']],
            go: function* (c) { c.st.r2 = 'proof'; c.st.paper = 1; if (c.gb) c.cast.old.bond = (c.cast.old.bond || 0) + 10; step(c, 2 + Math.floor(c.P.R() * 2)); } }) },
        { id: 'drop', t: '유모의 말대로 다 버리고 산다', hint: '', res: () => ({ beats: [['nar', '옥패를 유모의 손에 쥐여 주었다. {nurse|은는} 옥패를 품에 넣고 고개를 끄덕였다. 그 집 이야기는 그날로 끝났다.']], go: function* (c) { finish(c, 'buried', '몰락한 가문의 진실을 묻고 살기로 했다'); } }) },
      ] },
    { id: 'a3', again: true, title: '세가의 재판', main: 'head', w: c => (c.st.a === 2 ? 1 : 0),
      open: c => {
        const r = c.st.r2;
        if (r === 'named') return [['head', '{head|이가} 사랑채에서 차를 따랐다. 차가 식도록 말이 없다가 입을 열었다.', W(c, '{house}의 나루와 염전은 우리가 맡아 두었다. 돌려줄 수도 있다. 대신 네가 우리 집 ' + (c.P.sex === 'f' ? '양녀' : '양자') + '로 들어와 {house}의 이름은 묻어야 한다. 그게 모두가 사는 길이다.', '{house}의 나루와 염전은 우리가 맡아 두었소. 돌려줄 수도 있소. 대신 당신이 우리 집에 들어와 {house}의 이름은 묻어야 하오. 그게 모두가 사는 길이오.')]];
        if (r === 'inside') return [['nar', '마구간지기로 들어간 지 한 해. 사랑채 서고에서 스무 해 묵은 장부 한 권을 찾았다. 불이 나기 전날 날짜에 {house}의 나루를 넘겨받는다는 약조가 적혀 있었다. 그 장부를 품에 넣은 날 밤, 집사가 마구간 문을 열었다.']];
        if (r === 'hunted') return [['nar', '{clan}의 무사들이 고을마다 나를 찾았다. 어느 밤 객잔 방문이 열렸다. {head}의 맏아들이 칼을 들고 서 있었다.'], ['nar', '"아버지는 모르신다. 그날 밤 불을 지른 것도 아버지가 아니다. 하지만 네가 살아 있으면 우리 집이 끝난다."']];
        return [['nar', '증거가 다 모였다. 문서와 증인 셋. 무림맹 낙양 지부에 세가의 일을 고할 수 있었다. 그 소문이 먼저 {clan}에 닿았다. {head|이가} 사람을 보내 만나자고 했다.']];
      },
      opts: c => {
        const r = c.st.r2, P = c.P, o = [];
        if (r === 'named') o.push(
          { id: 'adopt', t: (c.P.sex === 'f' ? '양녀' : '양자') + '로 들어가고 {house}의 이름은 묻는다', hint: '부와 자리를 얻고 이름을 잃는다', res: () => ({ beats: [['nar', '{clan}의 족보에 내 이름이 올랐다. 나루와 염전의 수입이 내 몫으로 들어왔다. 유모는 그 집 대문을 한 번도 넘지 않았다.']], fx: ['wealth+300'], go: function* (c) { c.cast.nurse.bond = (c.cast.nurse.bond || 0) - 30; finish(c, 'adopted', '원수 집의 양자가 되어 가문의 이름을 묻었다'); } }) },
          { id: 'restore', t: '{house}의 이름으로 나루와 염전을 돌려받겠다고 한다', hint: '{head|이가} 웃음을 거둔다', c: '언변', dc: 60, mod: c => (c.st.paper ? 20 : 0), res: (c, ok) => ok
            ? { beats: [['head', '{head|이가} 찻잔을 내려놓았다.', W(c, '…그 눈은 네 아비와 똑같구나. 좋다. 나루는 돌려주마. 다만 이 집 문턱은 다시 넘지 마라.', '…그 눈은 당신 아비와 똑같구려. 좋소. 나루는 돌려주겠소. 다만 이 집 문턱은 다시 넘지 마시오.')], ['nar', '그해 가을 나루 어귀에 {house}의 깃발이 다시 올랐다. 유모가 그 아래서 울었다.']], fx: ['fame+100', 'wealth+150'], go: function* (c) { finish(c, 'restored', '몰락한 가문의 이름을 되찾았다', '다시 오른 깃발'); } }
            : { cls: 'ng', beats: [['head', '', W(c, (c.beg ? '거지' : '주워 온 아이') + '에게 나루를 주면 강이 웃는다. 나가라.', (c.beg ? '거지' : '주워 온 사람') + '에게 나루를 주면 강이 웃소. 나가시오.')], ['nar', '그날 밤부터 내 뒤를 따르는 발소리가 생겼다.']], go: function* (c) { c.cast.head.rels = (c.cast.head.rels || []).concat('원수'); finish(c, 'foe', '세가의 가주를 원수로 두게 되었다'); } } });
        if (r === 'inside') o.push(
          { id: 'run', t: '장부를 품고 담을 넘어 무림맹 지부로 달린다', hint: '쫓긴다', c: '순발', dc: 55, res: (c, ok) => ok
            ? { beats: [['nar', '마구간 뒷담을 넘었다. 새벽에 무림맹 지부 문을 두드렸다. 장부가 탁자 위에 놓였다.'], ['nar', '석 달 뒤 {head|이가} 맹의 심판대에 섰다. {clan|은는} 나루와 염전을 내놓았다. 정파에서 처음 있는 일이라고들 했다.']], fx: ['fame+150'], go: function* (c) { I().repAdd(P, c.st.clan, -40); finish(c, 'exposed', '세가 안에서 찾은 장부로 그날의 죄를 무림맹에 밝혔다', '마구간의 고발자'); } }
            : { cls: 'ng', beats: [['nar', '담 위에서 화살이 다리를 스쳤다. 장부를 떨어뜨렸다. 장부는 그 밤에 아궁이로 들어갔을 것이다.']], fx: ['hurt:중상:다리'], go: function* (c) { P.wanted = P.year + 3; finish(c, 'foe', '장부를 잃고 세가에 쫓기는 몸이 되었다'); } } },
          { id: 'face', t: '집사 앞에서 옥패를 꺼내 보인다', hint: '숨는 것을 그만둔다', res: () => ({ beats: [['nar', '집사가 옥패를 보고 들고 있던 등불을 떨어뜨렸다. 그 밤에 {head|이가} 마구간으로 내려왔다.'], ['head', '', W(c, '…그 장부, 네가 들고 있다는 거 안다. 무엇을 바라느냐.', '…그 장부, 당신이 들고 있다는 거 아오. 무엇을 바라오.')]],
            next: { title: '마구간의 담판', main: 'head', open: [], opts: () => [
              { id: 'land', t: '나루와 염전을 돌려받고 장부를 넘긴다', res: () => ({ beats: [['nar', '장부와 나루 문서를 맞바꿨다. 그날의 죄는 장부와 함께 불에 들어갔다.']], fx: ['wealth+200'], go: function* (c) { finish(c, 'restored', '장부와 맞바꿔 가문의 나루를 되찾았다', '다시 오른 깃발'); } }) },
              { id: 'all', t: '장부는 맹에 넘기겠다고 한다', res: () => ({ beats: [['head', '{head|이가} 등을 돌렸다.', W(c, '그럼 오늘 밤 이 마구간에서 나가지 못한다.', '그럼 오늘 밤 이 마구간에서 나가지 못하오.')]], pre: '맞선다', go: function* (c) { const r2 = yield* I().fightAsk(P, c.cast.head, '세가의 가주', { lethal: true, forced: true, noAfter: true, fated: true }); if (!P.alive) return null; if (r2 && r2.win) { kill(c.cast.head, c); finish(c, 'avenged', '그날의 원수인 세가의 가주를 베었다', '불 속에서 살아난 아이'); } else finish(c, 'foe', '세가의 가주에게 지고 쫓겨났다'); return null; } }) },
            ] } }) });
        if (r === 'hunted') o.push(
          { id: 'fight', t: '맏아들과 칼을 겨룬다', hint: '목숨을 건 싸움', res: () => ({ beats: [['nar', '방 안의 등잔이 꺼졌다.']], pre: '맞선다', go: function* (c) { const son = Object.assign(I().makeNpc(P, `${c.label.clan}의 맏아들`, [1, 2], { fac: c.clan }), { org: c.label.clan }); const r2 = yield* I().fightAsk(P, son, '세가의 맏아들', { lethal: true, forced: true, noAfter: true, fated: true }); if (!P.alive) return null; if (r2 && r2.win) { kill(son, c); P.wanted = P.year + 4; finish(c, 'avenged', '나를 죽이러 온 세가의 맏아들을 베었다', '불 속에서 살아난 아이'); } else finish(c, 'foe', '세가의 맏아들에게 쫓겨 고을을 떴다'); return null; } }) },
          { id: 'deal', t: '옥패를 넘기고 다시는 나타나지 않겠다고 한다', hint: '살아남는 길이다', res: () => ({ beats: [['nar', '옥패를 탁자에 놓았다. 맏아들은 옥패를 집어 들고 한참 보다가 칼을 거두었다.'], ['nar', c.beg ? '"…거지로 살아라. 그게 서로 좋다." 그 뒤로 나를 찾는 발소리는 없었다.' : '"…주운 집 자식으로 살아라. 그게 서로 좋다." 그 뒤로 나를 찾는 발소리는 없었다.']], go: function* (c) { finish(c, 'beggar', c.beg ? '옥패를 내주고 거지로 남기로 했다' : '옥패를 내주고 나를 키운 집의 자식으로 남기로 했다'); } }) },
          { id: 'flee', t: '창으로 뛰어내려 개방 분타로 숨는다', hint: '개방이 받아 줄지는 그간의 인연이다', if: c => c.gb, res: () => ({ beats: [['nar', '창을 깨고 뛰어내렸다. 다리 밑 분타로 숨어들었다. {old|이가} 거적을 들추고 나를 밀어 넣었다.'], ['old', '', '개방 다리 밑까지 칼 들고 들어오는 세가는 없다. 여기서는 네가 그냥 거지다.']], go: function* (c) { finish(c, 'beggar', '세가에 쫓겨 개방 다리 밑에 숨어 살았다'); } }) });
        if (r === 'proof') o.push(
          { id: 'court', t: '무림맹 지부에 증거를 들고 가 공개 심판을 청한다', hint: '정파가 정파를 심판할지는 모른다', c: '언변', dc: 55, res: (c, ok) => ok
            ? { beats: [['nar', '지부 대청에서 문서를 펼치고 증인 셋을 세웠다. 늙은 문지기는 떨면서도 끝까지 말했다.'], ['nar', '{head|은는} 가주 자리에서 물러났다. {clan|은는} 나루와 염전을 {house}에 돌려주었다. 그날 지부 마당에 거지들이 가득했다.']], fx: ['fame+200'], go: function* (c) { I().repAdd(P, c.st.clan, -50); finish(c, 'restored', '무림맹의 심판으로 몰락한 가문의 이름을 되찾았다', '다시 오른 깃발'); } }
            : { cls: 'ng', beats: [['nar', '지부의 장로들은 문서를 오래 보았다. 그리고 문서가 낡아 인을 가릴 수 없다고 했다. 증인 셋은 그 뒤로 하나씩 고을을 떠났다.']], go: function* (c) { c.cast.head.rels = (c.cast.head.rels || []).concat('원수'); finish(c, 'buried', '증거를 들고 갔지만 정파는 정파를 심판하지 않았다'); } } },
          { id: 'meet', t: '{head|이가} 청한 만남에 나간다', hint: '거래가 될지 칼이 될지', res: () => ({ beats: [['head', '{head|이가} 혼자 나와 있었다.', W(c, '그날 불을 지른 건 내 아우다. 아우는 이미 죽었다. 나는 그 뒤로 스무 해 동안 그 나루에서 나온 돈을 먹었다. …원하는 걸 말해라.', '그날 불을 지른 건 내 아우였소. 아우는 이미 죽었소. 나는 그 뒤로 스무 해 동안 그 나루에서 나온 돈을 먹었소. …원하는 걸 말하시오.')]],
            next: { title: '세가 가주와의 만남', main: 'head', open: [], opts: () => [
              { id: 'back', t: '나루와 염전, 그리고 {house}의 이름을 돌려 달라고 한다', res: () => ({ beats: [['nar', '{head|이가} 고개를 끄덕였다. 한 달 뒤 {house|이가} 역모가 아니었다는 글이 관아와 맹에 함께 올라갔다.']], fx: ['fame+120', 'wealth+150'], go: function* (c) { finish(c, 'restored', '세가 가주의 자백으로 가문의 이름을 되찾았다', '다시 오른 깃발'); } }) },
              { id: 'duel', t: '생사결을 청한다', hint: '목숨을 건 싸움', res: () => ({ beats: [['head', '{head|이가} 웃었다.', W(c, '그 말을 기다렸다.', '그 말을 기다렸소.')]], pre: '맞선다', go: function* (c) { const r2 = yield* I().fightAsk(P, c.cast.head, '세가의 가주', { lethal: true, forced: true, noAfter: true, fated: true }); if (!P.alive) return null; if (r2 && r2.win) { kill(c.cast.head, c); finish(c, 'avenged', '세가의 가주를 생사결로 베어 그날을 갚았다', '불 속에서 살아난 아이'); } else finish(c, 'foe', '세가의 가주에게 지고 물러났다'); return null; } }) },
              { id: 'keep', t: c.beg ? '아무것도 받지 않고 거지로 돌아간다' : '아무것도 받지 않고 나를 키운 집으로 돌아간다', res: () => ({ beats: [['nar', c.beg ? '아무것도 받지 않았다. 다리 밑으로 돌아왔다.' : '아무것도 받지 않았다. {homeT}의 그 집으로 돌아왔다.'], ['nar', '옥패는 여전히 목에 걸려 있었다. 이제 그 무게가 무엇인지 알았다.']], go: function* (c) { finish(c, 'beggar', c.beg ? '가문의 진실을 알고도 거지로 남기를 택했다' : '가문의 진실을 알고도 나를 키운 집으로 돌아갔다'); } }) },
            ] } }) });
        return o.slice(0, 4);
      } },
  ],
};
})(typeof window !== 'undefined' ? window : globalThis);
