// 33단계 둘째 묶음(docs/p33-endings.md 8장): 천하제일·복수·마두·은거 시나리오의 단계 장면. 형식은 data/arcbook.js와 같다.
// 장면이 끝나면 engine/endarcs.js의 LIFE.ARC.stageDone이 S.v.arcOk·arcEnd·arcStop·arcFinal을 읽는다. 숫자는 쓰지 않는다. 앞일을 알려 주지 않는다.
(function (G) {
const CH = G.CHAINS = G.CHAINS || {};
const LIFE = () => G.LIFE;
const ARC = () => G.LIFE.ARC;
const pick = (P, l) => l[Math.floor(P.R() * l.length)];
const live = n => n && n.alive !== false && !n.gone;
const done = { arc: true, noQuit: true, noHome: true, onEnd(P, S) { ARC().stageDone(P, S); } };
const kill = (P, n) => { if (live(n)) { n.alive = false; n.died = P.year; n.killedBy = 'me'; } };
const unfoe = n => { if (n) n.rels = (n.rels || []).filter(r => r !== '원수'); };

// ---------- 천하제일 ----------
// 당대 천하제일인: 처음 마주친 사람을 결전까지 쓴다. 그 사이 세상을 떠났으면 그 이름을 이은 사람이 선다
function champ(P, S, i) {
  const s = P.arcs.peak; let n = ARC().champOf(P, s);
  if (!live(n)) {
    S.v.newChamp = s.v.champId != null ? 1 : 0;
    n = i.makeNpc(P, '천하제일인', [0, 1], { band: [6, 7], keep: true });
    n.realm = Math.max(7, n.realm); n.stage = Math.max(1, n.stage || 0); n.g = Math.max(n.g || 0, 4); n.sung = 12; n.real = Math.max(n.real || 0, 800);
    if (!n.epithet) n.epithet = pick(P, ['무적', '검성', '권왕', '도존', '천외']) + pick(P, ['신군', '대협', '노조', '존자']);
    i.meet(P, n); n.intel = true;
  }
  S.n.champ = n; S.v.champId = n.id; S.v.champ = n.name; S.v.champEp = n.epithet;
  return n;
}
CH.arc_peak_named = Object.assign({
  n: '손꼽히는 이름', first: 'start',
  init(P, S, i) { const n = i.makeNpc(P, '이름을 노리는 젊은 검객', [-1, 0]); n.age = 22 + Math.floor(P.R() * 6); S.n.ch = n; },
  steps: {
    start: {
      s: ['객잔 아래층에서 설서인이 강호의 고수를 손꼽고 있었다. 이야기가 끝나 갈 무렵 내 이름이 나왔다. 술잔을 들던 손님들이 하나둘 나를 돌아보았다. 열흘 뒤, {ch:이} 내 거처 앞에 섰다. 허리의 칼이 새것이었다. "손꼽히는 고수라는 이름이 참말인지 보러 왔소."',
        '하오문의 소식지가 고을마다 돌았다. 강호의 고수를 꼽은 줄에 내 이름이 들어 있었다. 그달부터 내 거처 앞에 낯선 발걸음이 잦아졌다. 어느 아침 {ch:이} 문을 두드렸다. "이름을 얻으러 왔습니다. 한 수 청합니다."'],
      read: ['저 사람은 이름을 얻으러 왔다. 목숨을 걸 생각은 없다.', '{ch}의 발놀림은 한 사문에서 오래 닦은 것이다. 뒤에 사문이 있다.', '{ch:은} 진 적이 없는 얼굴이다. 오늘 지면 칼을 꺾을 수도 있다.'],
      ch: [
        { t: '받아 준다', fight: { use: 'ch', spar: true }, h: ['이기면 이름이 더 멀리 갈 것 같다', '지면 그 이야기가 내 이름보다 빨리 퍼진다'],
          ok: { t: '{ch:이} 떨어진 칼을 주워 들고 한참 서 있었다. 그러다 깊이 고개를 숙였다. 그 이야기가 퍼지자 내 이름은 더 멀리 갔다.', set: { arcOk: 1 }, fx: ['fame+20000'] },
          bad: { t: '{ch}의 칼이 내 소매를 갈랐다. {ch:은} 웃으며 돌아갔고, 그 이야기는 내 이름보다 빨리 퍼졌다.' } },
        { t: '칼을 뽑지 않고 한 수 일러 준다', c: '풍모', dc: 58, h: ['고수다운 처신으로 보일 것 같다', ''],
          ok: { t: '칼을 뽑지 않고 {ch}의 초식 하나를 짚어 주었다. {ch:은} 그 자리에서 몇 번 칼을 휘둘러 보더니 말없이 절을 하고 갔다. 고수다운 처신이라는 말이 돌았다.', set: { arcOk: 1 }, fx: ['fame+15000', 'align+3'] },
          bad: { t: '말이 길어지자 {ch:은} 나를 겁쟁이라 비웃고 돌아갔다. 몇 사람은 그 말을 믿었다. 그래도 내 이름이 손꼽히는 줄에서 빠지지는 않았다.', set: { arcOk: 1 } } },
        { t: '문을 열지 않는다', h: ['소문이 오래가지는 않을 것 같다', ''],
          ok: { t: '문을 열지 않았다. {ch:은} 한나절 문 앞에 서 있다가 돌아갔다. 내 이름을 두고 이런저런 말이 돌았지만, 오래가지 않았다.', set: { arcOk: 1 } } },
      ] },
  },
}, done);

CH.arc_peak_wall = Object.assign({
  n: '천하제일의 벽', first: 'start',
  init(P, S, i) { champ(P, S, i); S.v.wallY = P.year; },
  steps: {
    start: {
      s: ['「{champEp}」 {champ:이} 이 고을을 지나간다는 말이 돌았다. 당대 천하제일인이라 불리는 사람이다. 그날 저녁 객잔 이층에 그 사람이 앉아 있었다. 차를 따르던 손이 멈추더니, 나를 보고 맞은편 자리를 가리켰다.',
        '산사에 머물 때였다. 새벽 안개 속에서 누군가 검을 펼치고 있었다. 소리도 바람도 일지 않는 검이었다. 검을 거둔 사람이 돌아보았다. 「{champEp}」 {champ}. 당대 천하제일인이라 불리는 사람이다.'],
      read: ['저 사람의 기척은 바다 같다. 끝이 보이지 않는다.', '그래도 저 사람의 칼에도 버릇이 하나 있다. 칼을 거둘 때 오른 어깨가 먼저 열린다.', '저 사람은 나를 보러 온 것이다. 제 앞에 설 사람인지를 보러.'],
      ch: [
        { t: '한 수를 청한다', fight: { use: 'champ', spar: true }, h: ['그 칼이 어디까지인지 알게 될 것 같다', '지는 것도 배움이 된다'],
          ok: { t: '몇 합이 지나도 그 사람의 칼은 한 번도 서두르지 않았다. 마지막에 그 사람이 먼저 칼을 거두었다. "좋은 칼이다. 다음에는 끝까지 보자."', set: { arcOk: 1 }, fx: ['fame+100000', 'enlight'] },
          bad: { t: '몇 합 만에 내 칼이 손을 떠났다. 그 사람은 떨어진 칼을 주워 내게 건넸다. "칼이 마음보다 앞서는구나." 그 말이 오래 귀에 남았다.', set: { arcOk: 1 }, fx: ['enlight'] } },
        { t: '말없이 그 칼을 지켜본다', h: ['보는 것만으로 얻는 것이 있을 것 같다', ''],
          ok: { t: '그 사람이 검을 거둘 때까지 숨도 크게 쉬지 않고 보았다. 돌아와서 사흘 동안 잠을 이루지 못했다. 내가 닿은 곳이 어디까지인지 처음으로 알았다.', set: { arcOk: 1 }, fx: ['enlight'] } },
        { t: '차 한 잔을 나누고 헤어진다', h: ['칼 없이 사람을 보게 될 것 같다', ''],
          ok: { t: '무공 이야기는 한마디도 하지 않았다. 고향과 술과 지나간 사람들 이야기만 했다. 헤어질 때 그 사람이 말했다. "칼을 들고 오면 그때는 칼로 이야기하세."', set: { arcOk: 1 }, run(P, S) { if (S.n.champ) S.n.champ.bond = (S.n.champ.bond || 0) + 10; } } },
      ] },
  },
}, done);

CH.arc_peak_duel = Object.assign({
  n: '천하제일 결투', first: 'start',
  init(P, S, i) { champ(P, S, i); },
  steps: {
    start: {
      s: (P, S) => (S.v.newChamp ? '그 사람이 세상을 떠난 뒤, 천하제일의 이름은 「{champEp}」 {champ}에게 넘어가 있었다. ' : '') + '결투장을 보냈다. 받는 이는 「{champEp}」 {champ}. 자리는 높은 산의 꼭대기로 정했다. 소문이 먼저 강호를 돌았다. 그날 아침 산 아래 고을마다 객잔이 넘쳤고, 산길에는 구경꾼이 줄을 이었다. 꼭대기에 오르니 그 사람이 먼저 와서 바위에 앉아 있었다.',
      read: ['오늘 저 사람은 나를 시험하러 온 게 아니다. 끝을 보러 왔다.', '저 사람은 첫 초식을 늘 아낀다. 처음 몇 합은 떠보는 칼이다.', '저 사람도 늙었다. 오래 끌면 숨이 먼저 거칠어지는 쪽은 저쪽이다.'],
      ch: [
        { t: '정면으로 겨룬다', fight: { use: 'champ' }, h: ['그동안 쌓은 것을 다 보이게 될 것 같다', ''],
          ok: { t: '마지막 합이 끝났다. 그 사람이 한 걸음 물러섰다.', go: 'won', wait: 0 },
          bad: { t: '무릎이 꺾였다. 그 사람의 칼끝이 내 이마 앞에서 멈추었다.', go: 'lost', wait: 0 } },
        { t: '목숨을 걸고 겨룬다', fight: { use: 'champ', lethal: true }, h: ['물러설 곳을 두지 않으면 칼이 더 깊어질 것 같다', '지면 살아 내려오지 못할 수 있다'],
          ok: { t: '마지막 합이 끝났다. 그 사람이 무릎을 꿇었다.', go: 'won', wait: 0 },
          bad: { t: '무릎이 꺾였다. 그 사람의 칼끝이 내 이마 앞에서 멈추었다.', go: 'lost', wait: 0 } },
      ] },
    won: {
      s: (P, S) => live(S.n.champ) ? '바람이 멎었다. 그 사람이 칼을 거두고 오래 나를 보았다. 산 아래에서 함성이 밀려 올라왔다.' : '그 사람은 다시 일어나지 못했다. 한참 뒤에야 산 아래에서 함성이 밀려 올라왔다.',
      ch: [{ t: '칼을 거둔다',
        ok: { t: (P, S) => live(S.n.champ) ? '「{champEp}」 {champ:이} 고개를 숙였다. "오늘부터 천하제일은 자네 이름일세."' : '그 사람의 칼을 거두어 바위 위에 눕혔다. 천하제일이라는 이름이 내게 왔다.',
          set: (P, S) => ({ arcOk: 1, winY: P.year }),
          run(P, S, i) { P.flags.tianxiaWin = true; P.flags.champY = P.year; i.addFame(P, 5000000); i.addAch(P, '천하제일인'); P.events.push(`${P.age}세에 ${S.v.champ}${i.J(S.v.champ, '을를').slice(-1)} 꺾고 천하제일이라는 이름을 얻었다`); } } }] },
    lost: {
      s: '그 사람이 칼을 거두었다. 산 아래는 조용했다.',
      ch: [{ t: '받아들인다', ok: { t: '"칼을 더 갈아서 오게." 그 사람이 먼저 산을 내려갔다. 나는 해가 질 때까지 꼭대기에 앉아 있었다.', fx: ['fame-50000'], run(P) { P.flags.champY = P.year; } } }] },
  },
}, done);

CH.arc_peak_heir = Object.assign({
  n: '젊은 도전자', first: 'start',
  init(P, S, i) { const n = i.makeNpc(P, '천하제일에 도전하는 젊은 고수', [0, 1], { band: [5, 6] }); n.age = Math.min(P.age - 15, 26 + Math.floor(P.R() * 10)); S.n.young = n; },
  steps: {
    start: {
      s: '결투장이 왔다. 보낸 이는 {young}. 처음 듣는 이름이다. 산 꼭대기의 바위에 먼저 올라가 앉아 기다렸다. 산길을 오르는 그 사람의 발걸음을 보는데, 오래전 그 바위 앞에 서던 내가 떠올랐다.',
      read: ['저 칼은 아직 거칠다. 그러나 거친 만큼 무겁다.', '{young:은} 오랜 세월 내 칼만 연구했다. 내 버릇을 알고 있다.', '{young}의 눈에는 이름 말고 다른 것이 있다. 보여 주고 싶은 사람이 있다.'],
      ch: [
        { t: '온 힘으로 받는다', fight: { use: 'young' }, h: ['천하제일의 이름을 걸고 겨루게 된다', ''],
          ok: { t: '{young:이} 무릎을 꿇었다가 일어나 깊이 절했다. 산 아래로 내려가는 뒷모습이 오래 보였다. 천하제일의 이름은 내게 남았다.', set: { arcOk: 1, arcFinal: 'keep' }, fx: ['fame+200000'] },
          bad: { t: '{young}의 칼이 내 칼을 넘었다. 그 사람의 얼굴에 기쁨보다 놀람이 먼저 떠올랐다. 나는 웃으며 칼을 거두었다. "이제 자네 이름일세."', set: { arcOk: 1, arcFinal: 'pass' } } },
        { t: '겨루기 전에 칼을 거두고 길을 일러 준다', c: '풍모', dc: 55, h: ['이름보다 칼이 남을 것 같다', '받아들이지 않으면 결국 칼을 섞게 된다'],
          ok: { t: '"자네 칼에는 한 가지가 빠져 있네." 해가 질 때까지 둘이 바위에 앉아 칼 이야기를 했다. {young:은} 칼을 뽑지 않고 내려갔다. 그날 뒤로 그 사람은 나를 스승처럼 대했다.', set: { arcOk: 1, arcFinal: 'teach' }, run(P, S, i) { if (S.n.young) { i.meet(P, S.n.young); S.n.young.bond = (S.n.young.bond || 0) + 25; } } },
          bad: { t: '{young:은} 끝까지 칼을 거두지 않았다. "가르침은 겨룬 뒤에 듣겠습니다."', go: 'duel', wait: 0 } },
      ] },
    duel: {
      title: '젊은 도전자',
      s: '{young:이} 칼을 뽑아 예를 올렸다.',
      ch: [{ t: '겨룬다', fight: { use: 'young' },
        ok: { t: '{young:이} 무릎을 꿇었다. 일어나 절을 하고는, 이번에는 먼저 내 이야기를 청했다.', set: { arcOk: 1, arcFinal: 'keep' }, fx: ['fame+200000'] },
        bad: { t: '{young}의 칼이 내 칼을 넘었다. 나는 웃으며 칼을 거두었다. "이제 자네 이름일세."', set: { arcOk: 1, arcFinal: 'pass' } } }] },
  },
}, done);

// ---------- 복수 ----------
function feudInit(P, S, i) {
  const s = P.arcs.feud, n = ARC().foeOf(P, s);
  S.v.foe = s.v.foe; S.v.why = s.v.why; S.v.rush = s.v.rush || 0;
  if (n) { S.n.foe = n; S.v.foeAt = n.org || ''; S.v.old = (n.age || 40) >= 62 ? 1 : 0; S.v.big = (n.realm || 0) >= P.realm + 2 ? 1 : 0; }
  return n;
}
CH.arc_feud_trail = Object.assign({
  n: '원수의 행방', first: 'start',
  init(P, S, i) { feudInit(P, S, i); S.v.hard = i.hasTrait(P, '복수귀') ? 1 : 0; },
  steps: {
    start: {
      s: (P, S) => ({ family: '식구를 앗아 간 그 밤의 얼굴을 잊은 적이 없다. 장터에서 들려온 말이 그 얼굴에 다시 이름을 붙였다. {foe}.', heir: '앞사람이 남긴 원한은 이제 내 몫이다. 객잔에서 그 원한의 이름을 들었다. {foe}.', grudge: '잠들기 전마다 떠오르는 얼굴이 있다. 오늘 객잔에서 그 이름을 들었다. {foe}.' }[S.v.why] || '{foe}의 이름을 들었다.')
        + (S.v.foeAt ? ' 요즘은 {foeAt}에 몸담고 있다고 했다.' : ' 요즘은 이 고을 저 고을을 떠돈다고 했다.')
        + (S.v.big ? ' 곁에 사람이 많고, 칼은 그날보다 더 깊어졌다고 한다.' : S.v.old ? ' 이제는 칼보다 지팡이를 더 자주 짚는다는 말도 있었다.' : ' 아직 칼을 놓지 않았다고 한다.'),
      read: ['{foe:은} 내가 살아 있다는 것을 안다.', '{foe:은} 그날 일을 입에 올린 적이 없다. 숨기고 싶은 일이다.', '{foe}의 곁에도 그 사람을 미워하는 이가 있다. 그날 일을 아는 사람이다.'],
      ch: [
        { t: '곧장 찾아 나선다', h: ['빨리 닿겠지만 저쪽도 낌새를 챌 것 같다', ''],
          ok: { t: '그날 밤 짐을 꾸렸다. 칼을 닦으며 그 얼굴을 다시 떠올렸다.', set: { arcOk: 1, rush: 1 } } },
        { t: '칼을 더 갈며 때를 기다린다', h: ['서두르지 않으면 그날 밤을 다시 겪지 않을 것 같다', ''],
          ok: { t: '칼을 갈았다. 서두르면 그날 밤을 한 번 더 겪게 될 뿐이다.', set: { arcOk: 1 } } },
        { t: '원한을 내려놓는다', c: '의지', dc: (P, S) => S.v.hard ? 72 : 58, h: ['그 얼굴 없이 아침을 맞을 수 있을 것 같다', '복수귀가 된 몸에는 쉽지 않다'],
          ok: { t: '그 얼굴을 떠올리고도 손이 칼자루로 가지 않을 때까지, 오래 앉아 있었다. 다음 날 아침 처음으로 그 이름 없이 눈을 떴다.', set: { arcEnd: 'forgive' }, fx: ['align+5'], run(P, S) { unfoe(S.n.foe); } },
          bad: { t: '내려놓으려 했다. 눈을 감으면 그 밤이 먼저 떠올랐다. 이튿날 칼을 갈기 시작했다.', set: { arcOk: 1 } } },
      ] },
  },
}, done);

CH.arc_feud_shadow = Object.assign({
  n: '원수의 그림자', first: 'start',
  init(P, S, i) { const n = feudInit(P, S, i); const m = i.makeNpc(P, `${S.v.foe}의 수하`, [-1, 0]); if (n && n.org) m.org = n.org; S.n.man = m; },
  steps: {
    start: {
      s: (P, S) => S.v.rush ? '{foe:을} 쫓는 길이 길어지자 저쪽도 낌새를 챘다. 묵던 객잔의 주인이 밤늦게 문을 두드렸다. "손님을 찾는 사람들이 아래층에 와 있소." 계단을 오르는 발소리가 들렸다. 앞장선 것은 {man}이었다.'
        : '칼을 갈며 지내던 어느 밤, 담장 위에서 기와가 미끄러지는 소리가 났다. 마당에 내려선 자들 가운데 {man:이} 앞으로 나섰다. "{foe} 어른께서 안부를 전하라 하셨다." 저쪽이 먼저 나를 찾아온 것이다.',
      read: ['온 것은 {man:과} 그 패거리다. {foe} 본인은 오지 않았다.', '{man:은} 돈을 받고 온 칼이다. 몰리면 입을 연다.', '{man:은} {foe}의 지금 거처와 드나드는 길을 안다.'],
      ch: [
        { t: '맞서 베어 낸다', fight: { use: 'man', lethal: true }, h: ['저쪽에 내 칼을 보여 주게 될 것 같다', '지면 거처를 버리고 달아나야 한다'],
          ok: { t: '마지막 하나가 쓰러지자 거처가 조용해졌다. {man}의 품에서 {foe}의 인장이 찍힌 서찰이 나왔다.', set: { arcOk: 1 } },
          bad: { t: '몸을 빼 겨우 빠져나왔다. {foe:은} 이제 내가 어디 있는지 안다.' } },
        { t: '{man:을} 사로잡아 캐묻는다', fight: { use: 'man' }, h: ['원수에게 닿는 길을 알아낼 수 있을 것 같다', ''],
          ok: { t: '{man:을} 쓰러뜨려 묶어 앉혔다.', go: 'ask', wait: 0 },
          bad: { t: '{man:을} 붙잡으려다 놓쳤다. 저쪽은 내 칼을 보고 돌아갔다.' } },
        { t: '거처를 옮겨 숨는다', c: '순발', dc: 55, h: ['저쪽이 나를 놓칠 것 같다', ''],
          ok: { t: '뒷문으로 빠져나왔다. 그날 밤 내 거처에 불이 났다. 저쪽은 내가 죽은 줄 알 것이다.', set: { arcOk: 1 } },
          bad: { t: '뒷문에도 사람이 있었다. 뒷골목까지 쫓겨 칼을 섞고서야 빠져나왔다.', fx: ['hurt:경상'] } },
      ] },
    ask: {
      s: '{man:은} 입을 다물고 나를 노려보았다.',
      ch: [{ t: '캐묻는다', c: '지략', dc: 55,
        ok: { t: '{man:이} 끝내 입을 열었다. {foe}의 거처와 드나드는 길, 곁에 두는 사람까지 털어놓았다.', set: { arcOk: 1 } },
        bad: { t: '{man:은} 끝내 입을 열지 않았다. 날이 밝자 풀어 주었다. 그래도 {foe:이} 나를 두려워한다는 것만은 알았다.', set: { arcOk: 1 } } }] },
  },
}, done);

CH.arc_feud_end = Object.assign({
  n: '원수와 마주 서다', first: 'start',
  init(P, S, i) {
    feudInit(P, S, i);
    if (P.R() < 0.5) { const k = i.makeNpc(P, `${S.v.foe}의 자식`, [-9, -9]); k.realm = 0; k.age = 8 + Math.floor(P.R() * 6); if (S.n.foe && S.n.foe.org) k.org = S.n.foe.org; S.n.kid = k; S.v.kid = 1; }
  },
  steps: {
    start: {
      s: (P, S) => '{foe}의 거처에 닿았다. 문을 지키던 사람들은 이미 흩어지고 없었다.'
        + (S.v.old ? ' 마당에 앉아 있던 늙은이가 천천히 고개를 들었다. 그날 밤의 얼굴이 주름 속에 그대로 남아 있었다. "올 줄 알았다."' : ' 마당 한가운데 {foe:이} 칼을 쥐고 서 있었다. 기다리고 있었다는 얼굴이었다. "올 줄 알았다."')
        + (S.v.kid ? ' 문간에서 아이 하나가 이쪽을 보고 있었다. {foe}의 자식이다.' : ''),
      read: ['{foe}의 칼은 그날보다 느리다.', '{foe:은} 오늘 달아날 생각이 없다.', '{foe:은} 그날 일을 잊은 적이 없다. 밤마다 그 일로 깨었다.'],
      ch: [
        { t: '벤다', fight: { use: 'foe', lethal: true }, h: ['오래 품은 것을 오늘 끝내게 될 것 같다', '지면 살아 돌아가지 못할 수 있다'],
          ok: { t: '긴 싸움이 끝났다. {foe:이} 무릎을 꿇었다.', go: (P, S) => S.v.kid ? 'after' : 'done', wait: 0 },
          bad: { t: '{foe}의 칼이 먼저 닿았다. 피를 쏟으며 물러섰다. {foe:은} 쫓아오지 않았다.', set: { arcEnd: 'beaten' } } },
        { t: '무공을 거두고 목숨은 남긴다', fight: { use: 'foe' }, h: ['죽이지 않고도 끝낼 수 있을 것 같다', ''],
          ok: { t: '{foe:을} 쓰러뜨린 뒤 단전을 짚었다. 평생 쌓은 내공이 손끝에서 흩어졌다. {foe:은} 소리 내어 울지도 못했다.', set: { arcOk: 1, arcStop: 1, arcFinal: 'cripple' }, run(P, S) { if (S.n.foe) { S.n.foe.realm = 0; S.n.foe.crippled = P.year; } } },
          bad: { t: '{foe}의 칼이 먼저 닿았다. 피를 쏟으며 물러섰다. {foe:은} 쫓아오지 않았다.', set: { arcEnd: 'beaten' } } },
        { t: '칼을 거둔다', h: ['그 밤은 칼로도 돌아오지 않는다', ''],
          ok: { t: '칼끝을 내렸다. "그날 밤은 칼로도 돌아오지 않는다." {foe:은} 한참 동안 고개를 들지 못했다. 돌아서는 등 뒤로 아무도 따라오지 않았다.', set: { arcOk: 1, arcStop: 1, arcFinal: 'spare' }, fx: ['align+8'], run(P, S) { unfoe(S.n.foe); } } },
      ] },
    done: {
      s: '{foe}의 몸이 식어 갔다. 오래 품은 것이 빠져나간 자리가 휑했다.',
      ch: [{ t: '돌아선다', ok: { t: '칼을 닦고 그 거처를 나섰다. 돌아오는 길에 처음으로 하늘을 올려다보았다.', set: { arcOk: 1, arcStop: 1, arcFinal: 'slay' }, run(P, S, i) { kill(P, S.n.foe); i.addAch(P, '원수를 갚다'); P.events.push(`${P.age}세에 ${S.v.foe}에게 원수를 갚았다`); } } }] },
    after: {
      s: '{foe}의 몸이 식어 갔다. 문간의 아이는 울지 않았다. 내 얼굴을 오래 보았다. 그날 밤의 나도 저런 눈이었을 것이다.',
      ch: [
        { t: '아이를 두고 돌아선다', ok: { t: '아이를 두고 돌아섰다. 등 뒤에서 아이의 눈길이 오래 따라왔다.', set: (P, S) => ({ arcOk: 1, res: 'slay', endY: P.year, childId: S.n.kid ? S.n.kid.id : null }),
          run(P, S, i) { kill(P, S.n.foe); i.addAch(P, '원수를 갚다'); P.events.push(`${P.age}세에 ${S.v.foe}에게 원수를 갚았다`); if (S.n.kid) { i.meet(P, S.n.kid, '원수'); S.n.kid.feudChild = P.year; } } } },
        { t: '아이를 거두어 키운다', h: ['원수의 자식을 내 손으로 키우게 된다', '아이는 언젠가 그날 일을 알게 된다'],
          ok: { t: '아이의 손을 잡았다. 아이는 뿌리치지 않았다. 손이 차가웠다.', set: (P, S) => ({ arcOk: 1, res: 'slay', foster: 1, endY: P.year, childId: S.n.kid ? S.n.kid.id : null }),
            run(P, S, i) { kill(P, S.n.foe); i.addAch(P, '원수를 갚다'); P.events.push(`${P.age}세에 ${S.v.foe}에게 원수를 갚고 그 자식을 거두었다`); if (S.n.kid) { i.meet(P, S.n.kid, '제자'); S.n.kid.feudChild = P.year; } } } },
      ] },
  },
}, done);

CH.arc_feud_cycle = Object.assign({
  n: '원한의 대물림', first: 'start',
  init(P, S, i) {
    const s = P.arcs.feud; S.v.foe = s.v.foe; S.v.foster = s.v.foster || 0;
    const c = (P.bonds || []).find(b => b.id === s.v.childId);
    if (c) { c.age = Math.max(c.age || 0, 20); c.realm = Math.max(c.realm || 0, Math.max(1, P.realm - 1)); S.n.child = c; }
  },
  steps: {
    start: {
      s: (P, S) => S.v.foster ? '내가 키운 {child:이} 어느 밤 내 방에 들어섰다. 손에 칼이 들려 있었다. "제 부모를 벤 사람이 누구인지 들었습니다." 목소리가 떨리지 않았다.'
        : '{child:이} 찾아왔다. 그날 문간에서 나를 보던 아이다. 이제는 허리에 칼을 찼다. "그날 일을 갚으러 왔소."',
      read: ['{child}의 칼에는 망설임이 섞여 있다.', '{child:은} 그날 밤의 일을 반쪽만 들었다.', '{child:은} 이기든 지든 이 일을 끝내고 싶어 한다.'],
      ch: [
        { t: '칼을 받아 준다', fight: { use: 'child' }, h: ['칼로 끝을 보게 될 것 같다', ''],
          ok: { t: '{child:이} 무릎을 꿇고 고개를 숙였다. 목을 내놓은 자세였다.', go: 'end', wait: 0 },
          bad: { t: '{child}의 칼이 내 칼을 넘었다. 쓰러진 나를 한참 내려다보다가 칼을 거두었다. "이것으로 끝이오."', set: { arcOk: 1, arcFinal: 'break' } } },
        { t: '그날 밤 이야기를 처음부터 들려준다', c: '풍모', dc: 60, h: ['칼 대신 말로 끝낼 수 있을 것 같다', '말이 통하지 않으면 칼을 섞게 된다'],
          ok: { t: '그날 밤 일을 처음부터 끝까지 말했다. 그 사람이 내게서 앗아 간 것과 내가 그 사람에게서 앗은 것을. {child:은} 칼을 쥔 채 오래 서 있다가, 칼집에 넣었다.', set: { arcOk: 1, arcFinal: 'break' }, run(P, S) { unfoe(S.n.child); } },
          bad: { t: '말이 끝나기도 전에 {child:이} 칼을 뽑았다.', go: 'fight', wait: 0 } },
        { t: '칼을 내려놓고 목을 내민다', h: ['원한이 여기서 끝날 것 같다', '목숨을 맡기는 일이다'],
          ok: { t: '{child}의 칼끝이 목에 닿았다가 떨렸다. 피가 한 줄기 흘렀다. 한참 뒤 칼이 땅에 떨어졌다. {child:은} 소리 내어 울었다.', set: { arcOk: 1, arcFinal: 'break' }, fx: ['hurt:경상'], run(P, S) { unfoe(S.n.child); } } },
      ] },
    fight: {
      title: '원한의 대물림',
      s: '{child:이} 칼을 겨누었다.',
      ch: [{ t: '막는다', fight: { use: 'child' },
        ok: { t: '{child:이} 무릎을 꿇고 고개를 숙였다. 목을 내놓은 자세였다.', go: 'end', wait: 0 },
        bad: { t: '{child}의 칼이 내 칼을 넘었다. 쓰러진 나를 한참 내려다보다가 칼을 거두었다. "이것으로 끝이오."', set: { arcOk: 1, arcFinal: 'break' } } }] },
    end: {
      s: '{child:이} 고개를 숙이고 기다렸다.',
      ch: [
        { t: '벤다', ok: { t: '칼을 내렸다. 그날 밤과 같은 소리가 났다.', set: { arcOk: 1, arcFinal: 'chain' }, fx: ['align-10'], run(P, S) { kill(P, S.n.child); } } },
        { t: '칼을 거둔다', ok: { t: '칼을 거두었다. "돌아가라. 이 일은 여기서 끝이다." {child:은} 일어나 오래 나를 보다가 돌아섰다.', set: { arcOk: 1, arcFinal: 'break' }, fx: ['align+8'], run(P, S) { unfoe(S.n.child); } } },
      ] },
  },
}, done);

// ---------- 마두 ----------
CH.arc_demon_name = Object.assign({
  n: '마두의 별호', first: 'start',
  init(P, S, i) { const n = i.makeNpc(P, '정파의 젊은 협객', [-1, 0]); n.t = '정'; S.n.hero = n; S.v.ep = P.epithet || ''; },
  steps: {
    start: {
      s: (P, S) => (S.v.ep ? '객잔에서 누가 「{ep}」 이야기를 하고 있었다. 내 이야기였다. 말하는 사람의 목소리가 떨렸다.' : '고을 어귀에서 아이를 부르던 어미가 내 얼굴을 보고 아이를 끌어안았다. 이 고을에서 내 이름은 이제 겁을 주는 말이다.')
        + ' 이튿날 {hero:이} 길을 막아섰다. 정파 문파의 옷을 입은 젊은이였다. "네가 그 마두냐. 강호를 위해 너를 벤다."',
      read: ['저 젊은이는 이름을 얻으러 왔다. 뒤에 아무도 없다.', '{hero}의 사문은 이 일을 모른다. 혼자 몰래 나왔다.', '{hero:을} 베면 그 사문이 나를 쫓는다. 살려 보내면 그 사문이 나를 다르게 본다.'],
      ch: [
        { t: '벤다', fight: { use: 'hero', lethal: true }, h: ['내 이름이 더 무거워질 것 같다', '정파의 원한을 하나 더 산다'],
          ok: { t: '{hero:이} 무릎을 꿇었다. 그 이야기가 돌자 내 이름 앞에서 문을 거는 고을이 늘었다.', set: { arcOk: 1 }, fx: ['infamy+30000', 'align-5'] },
          bad: { t: '{hero}의 칼에 밀려 물러났다. 젊은 협객이 마두를 쫓아냈다는 이야기가 돌았다.' } },
        { t: '꺾고 살려 보낸다', fight: { use: 'hero' }, h: ['살려 보낸 이야기도 내 이름에 붙을 것 같다', ''],
          ok: { t: '{hero}의 칼을 부러뜨리고 등을 떠밀었다. "가서 네 사문에 전해라." 살려 보낸 이야기까지 내 별호에 붙어 다녔다.', set: { arcOk: 1, mercy: 1 }, fx: ['infamy+10000'] },
          bad: { t: '{hero}의 칼에 밀려 물러났다. 젊은 협객이 마두를 쫓아냈다는 이야기가 돌았다.' } },
        { t: '칼을 내려놓겠다고 한다', c: '의지', dc: 60, h: ['이 길에서 내려설 수 있을 것 같다', '지은 죄는 그대로 남는다'],
          ok: { t: '칼을 {hero}의 발 앞에 던졌다. "이제 이 칼로 사람을 베지 않겠다." {hero:은} 믿지 않는 얼굴이었지만 칼을 거두었다. 그 말을 지키는 데 남은 생이 걸렸다.', set: { arcEnd: 'repent' }, fx: ['align+15'], run(P) { P.flags.repentY = P.year; } },
          bad: { t: '말이 목에서 걸렸다. 손이 먼저 칼을 쥐었다.', go: 'forced', wait: 0 } },
      ] },
    forced: {
      title: '마두의 별호',
      s: '{hero:이} 먼저 칼을 뽑았다.',
      ch: [{ t: '맞선다', fight: { use: 'hero', lethal: true },
        ok: { t: '{hero:이} 무릎을 꿇었다. 칼을 내려놓겠다던 말은 아무도 듣지 못했다.', set: { arcOk: 1 }, fx: ['infamy+30000', 'align-5'] },
        bad: { t: '{hero}의 칼에 밀려 물러났다.' } }] },
  },
}, done);

CH.arc_demon_hunt = Object.assign({
  n: '추살령', first: 'start',
  init(P, S, i) { const n = i.makeNpc(P, '무림맹 추살대주', [0, 1]); n.org = '무림맹'; n.t = '정'; S.n.lead = n; },
  steps: {
    start: {
      s: '무림맹의 추살령이 내린 지 몇 달, 첫 추살대가 닿았다. 객잔 문을 열고 들어선 무인들이 자리마다 앉았다. 앞장선 {lead:이} 탁자 위에 방문 한 장을 펼쳤다. 내 얼굴이었다. "순순히 가겠소, 아니면 여기서 끝내겠소?"',
      read: ['추살대 말고도 객잔 밖에 사람이 더 있다.', '{lead:은} 공을 세우러 왔다. 몰리면 무리하게 들어온다.', '추살대 가운데 몇은 억지로 끌려 나온 얼굴이다. 기세에서 밀리면 먼저 칼을 내릴 사람들이다.'],
      ch: [
        { t: '여기서 끝낸다', fight: { use: 'lead', lethal: true }, h: ['추살대를 꺾으면 한동안 아무도 오지 않을 것 같다', '추살령에 내 이름이 더 무겁게 적힌다'],
          ok: { t: '{lead:이} 무릎을 꿇었다. 남은 자들이 칼을 버리고 달아났다. 객잔 바닥이 붉었다.', set: { arcOk: 1 }, fx: ['infamy+100000'] },
          bad: { t: '몸을 빼 창으로 뛰어내렸다. 등에 칼자국이 남았다.' } },
        { t: '뒷문으로 빠져나간다', c: '순발', dc: 60, h: ['싸우지 않고 빠질 수 있을 것 같다', '그 뒤로는 한 고을에 오래 머물 수 없다'],
          ok: { t: '탁자를 엎고 뒷문으로 빠졌다. 그날 뒤로 한 고을에 오래 머물지 않았다.', set: { arcOk: 1 } },
          bad: { t: '뒷문 밖에도 칼이 기다리고 있었다.', go: 'cornered', wait: 0 } },
        { t: '칼을 풀어 탁자에 올려놓는다', h: ['무림맹의 판결을 받게 될 것 같다', '벌은 무겁다'],
          ok: { t: '칼을 풀어 탁자에 올려놓았다. {lead}의 얼굴에 놀람이 스쳤다. 무림맹으로 끌려가 판결을 받았고, 무거운 벌을 다 치르고서야 추살령이 거두어졌다.', set: { arcEnd: 'surrender' }, fx: ['hurt:중상'], run(P) { if (LIFE().SOC && LIFE().SOC.pardon) LIFE().SOC.pardon(P, 'surrender'); } } },
      ] },
    cornered: {
      title: '추살령',
      s: '골목이 막혔다. {lead:이} 뒤따라 들어섰다.',
      ch: [{ t: '칼을 뽑는다', fight: { use: 'lead', lethal: true },
        ok: { t: '{lead:이} 무릎을 꿇었다. 골목을 빠져나와 그 고을을 떠났다.', set: { arcOk: 1 }, fx: ['infamy+100000'] },
        bad: { t: '피를 흘리며 담을 넘었다. 추살대의 함성이 오래 따라왔다.' } }] },
  },
}, done);

CH.arc_demon_siege = Object.assign({
  n: '토벌', first: 'start',
  init(P, S, i) {
    const n = i.makeNpc(P, '무림맹 장로', [0, 1]); n.org = '무림맹'; n.t = '정'; S.n.elder = n;
    P.arcs.demon.v.siegeY = P.year; // 이 밤에 쓰러지면 「토벌대에 쓰러진 마두」(장면이 끝나기 전에 생이 끝나도 남게 바로 적는다)
    S.v.fname = P.force ? P.force.name : '';
  },
  steps: {
    start: {
      s: (P, S) => '밤이 깊어 개 짖는 소리가 한꺼번에 멎었다. 창을 여니 사방의 산등성이에 횃불이 늘어서 있었다. 무림맹의 토벌대다. 깃발 아래 {elder:이} 말을 타고 나와 섰다. "오늘 밤으로 강호의 근심 하나를 덜겠다."' + (S.v.fname ? ' {fname}의 사람들이 칼을 들고 내 뒤로 모였다.' : ''),
      read: ['포위가 두터운 곳은 정문 쪽이다. 뒷산 계곡 쪽은 얇다.', '토벌대를 이끄는 것은 {elder} 하나다. 그가 쓰러지면 포위가 흔들린다.', '토벌대 안에도 이 싸움을 원하지 않는 문파가 있다. 피가 많이 흐르면 그쪽부터 물러난다.'],
      ch: [
        { t: '{elder:을} 향해 곧장 뚫고 들어간다', fight: { use: 'elder', lethal: true }, h: ['깃발을 꺾으면 포위가 무너질 것 같다', '지면 살아 나가지 못할 수 있다'],
          ok: { t: '{elder:이} 무릎을 꿇었다. 깃발이 넘어지자 횃불들이 하나둘 산 아래로 물러갔다.', set: { arcOk: 1, arcFinal: 'unbowed' }, fx: ['infamy+1000000'] },
          bad: { t: '포위를 뚫지 못했다. 피투성이로 계곡에 몸을 던졌다. 물살이 나를 산 밖으로 실어 갔다.', set: { arcOk: 1, arcFinal: 'flee' } } },
        { t: '계곡 쪽 포위를 뚫고 달아난다', c: '순발', dc: 62, h: ['얇은 쪽으로 빠질 수 있을 것 같다', ''],
          ok: { t: '횃불이 드문 계곡으로 내달렸다. 밤새 산을 넘었다. 날이 밝았을 때 뒤를 쫓는 횃불은 없었다.', set: { arcOk: 1, arcFinal: 'flee' } },
          bad: { t: '계곡 어귀에서 {elder:이} 길을 막았다.', go: 'cornered', wait: 0 } },
        { t: '칼을 버리고 걸어 나간다', h: ['무림맹의 벌을 받게 될 것 같다', ''],
          ok: { t: '칼을 문 앞에 꽂아 두고 횃불 쪽으로 걸어 나갔다. 아무도 먼저 칼을 들지 않았다. {elder:이} 말에서 내려 내 손을 묶었다.', set: { arcOk: 1, arcFinal: 'surrender' }, fx: ['hurt:중상'], run(P) { if (LIFE().SOC && LIFE().SOC.pardon) LIFE().SOC.pardon(P, 'surrender'); } } },
      ] },
    cornered: {
      title: '토벌',
      s: '{elder:이} 칼을 뽑았다.',
      ch: [{ t: '맞선다', fight: { use: 'elder', lethal: true },
        ok: { t: '{elder:이} 무릎을 꿇었다. 깃발이 넘어지자 포위가 흩어졌다.', set: { arcOk: 1, arcFinal: 'unbowed' }, fx: ['infamy+1000000'] },
        bad: { t: '피투성이로 계곡에 몸을 던졌다. 물살이 나를 산 밖으로 실어 갔다.', set: { arcOk: 1, arcFinal: 'flee' } } }] },
  },
}, done);

// ---------- 은거 ----------
CH.arc_hermit_visit = Object.assign({
  n: '찾아온 사람', first: 'start',
  init(P, S, i) {
    const old = (P.bonds || []).filter(b => live(b) && (b.rels || []).some(r => ['제자', '벗', '의형제', '사형', '사제', '사저', '사매'].includes(r)) && !(b.rels || []).includes('원수'));
    if (old.length) { S.n.vis = pick(P, old); S.v.old = 1; }
    else { const n = i.makeNpc(P, '이름을 듣고 찾아온 젊은 무인', [-2, -1]); n.age = 18 + Math.floor(P.R() * 6); S.n.vis = n; S.v.old = 0; }
    S.v.me = P.name;
  },
  steps: {
    start: {
      s: (P, S) => S.v.old ? '칼을 걸어 둔 뒤로 처음 맞는 손님이었다. {vis:이} 술 한 병을 들고 문간에 서 있었다. 얼굴이 많이 늙었다. "강호가 시끄럽소. 다들 당신 이야기를 하오."'
        : '어느 아침 낯선 젊은이가 문 앞에 무릎을 꿇고 있었다. 밤새 이슬을 맞은 얼굴이었다. "{me} 어르신이시지요. 가르침을 청하러 왔습니다."',
      read: ['저 사람은 쉽게 돌아가지 않을 얼굴이다.', '저 사람이 정말 바라는 것은 무공이 아니다. 기댈 사람이다.', '저 사람 뒤에서 누군가 내 거처를 알아보라고 시켰다.'],
      ch: [
        { t: '문을 닫는다', h: ['걸어 둔 칼은 그대로 둘 수 있을 것 같다', ''],
          ok: { t: '문을 닫았다. 문 너머에서 한참 기척이 있다가 사라졌다. 그날 저녁 걸어 둔 칼을 오래 바라보았다.', set: { arcOk: 1 } } },
        { t: '하룻밤 묵게 하고 이야기만 나눈다', h: ['칼 이야기만 피하면 될 것 같다', ''],
          ok: { t: '밤늦도록 이야기를 나누었다. 강호 이야기는 내가 먼저 끊었다. 이튿날 아침, {vis:은} 빈손으로 돌아가면서도 웃고 있었다.', set: { arcOk: 1 }, run(P, S, i) { if (S.n.vis) { i.meet(P, S.n.vis); S.n.vis.bond = (S.n.vis.bond || 0) + 10; } } } },
        { t: '따라 나선다', h: ['다시 강호로 나서게 될 것 같다', '걸어 둔 칼을 내리면 이 길은 끝난다'],
          ok: { t: '걸어 둔 칼을 내렸다. 칼집에 앉은 먼지가 손에 묻었다. 그날로 {vis:과} 함께 길을 나섰다.', set: { arcEnd: 'return' }, run(P) { if (LIFE().W && P.flags.quiet && LIFE().W.leaveQuiet) LIFE().W.leaveQuiet(P); P.flags.retired = false; P.flags.hidden = false; P.events.push(`${P.age}세에 걸어 둔 칼을 다시 내렸다`); } } },
      ] },
  },
}, done);

CH.arc_hermit_call = Object.assign({
  n: '걸어 둔 칼', first: 'start',
  init(P, S, i) {
    const near = (i.nearFactions(P, f => ['bandit', 'shadow', 'gang'].includes(f.lad) && i.factionAlive(P, f.id) && !(P.member && P.member.fid === f.id), 300) || []);
    S.v.rf = near.length ? pick(P, near).n : '산적 떼';
    const n = i.makeNpc(P, near.length ? `${S.v.rf}의 두목` : '산적 두목', [0, 1]); n.org = S.v.rf; n.t = '사'; S.n.boss = n;
  },
  steps: {
    start: {
      s: '{rf}의 무리가 고을을 덮쳤다. 이웃집 지붕에서 불길이 올랐다. 사람들이 내 집 앞을 지나 산으로 달아났다. 벽에 걸어 둔 칼이 눈에 들어왔다.',
      read: ['저 무리를 이끄는 것은 {boss} 하나다. 그가 쓰러지면 나머지는 흩어진다.', '{boss:은} 이 고을에 칼을 걸어 둔 사람이 있다는 것을 모른다.', '고을 장정들이 창고 뒤에 모여 있다. 누가 앞장서기만 하면 따라나설 사람들이다.'],
      ch: [
        { t: '칼을 내린다', fight: { use: 'boss', lethal: true }, h: ['오래 쉰 칼이 아직 무디지 않을 것 같다', '지면 고을도 나도 성치 못하다'],
          ok: { t: '{boss:이} 무릎을 꿇자 무리가 흩어졌다. 불은 새벽녘에야 꺼졌다. 이웃들은 그제야 내 벽에 왜 칼이 걸려 있었는지 알았다.', set: { arcOk: 1, drew: 1 }, fx: ['fame+20000'] },
          bad: { t: '오래 쉰 칼이 무디었다. 무리는 고을을 털고 물러갔다. 나는 피투성이로 마당에 누워 있었다.', set: { arcOk: 1, drew: 1 } } },
        { t: '장정들을 모아 앞장세운다', c: '지략', dc: 55, h: ['칼을 뽑지 않고도 막을 수 있을 것 같다', ''],
          ok: { t: '칼을 뽑지 않고 장정들을 모아 길목을 막았다. 무리는 허탕을 치고 물러갔다. 누가 길목을 일러 주었는지 아는 사람은 몇 없었다.', set: { arcOk: 1, drew: 0 }, fx: ['align+3'] },
          bad: { t: '장정들은 겁을 먹고 흩어졌다. 결국 칼을 들고 나섰다.', go: 'fight', wait: 0 } },
        { t: '문을 걸고 기다린다', h: ['걸어 둔 칼은 그대로 남을 것 같다', '이웃들이 그 밤을 기억할 것이다'],
          ok: { t: '문을 걸었다. 밤새 바깥이 시끄러웠다. 아침에 나가 보니 이웃집 몇이 잿더미가 되어 있었다. 걸어 둔 칼은 그대로 벽에 있었다.', set: { arcOk: 1, drew: 0 }, fx: ['align-5'] } },
      ] },
    fight: {
      title: '걸어 둔 칼',
      s: '{boss:이} 횃불을 들고 고을 길 한가운데 서 있었다.',
      ch: [{ t: '칼을 뽑는다', fight: { use: 'boss', lethal: true },
        ok: { t: '{boss:이} 무릎을 꿇자 무리가 흩어졌다. 장정들이 뒤늦게 함성을 질렀다.', set: { arcOk: 1, drew: 1 }, fx: ['fame+20000'] },
        bad: { t: '오래 쉰 칼이 무디었다. 무리는 고을을 털고 물러갔다.', set: { arcOk: 1, drew: 1 } } }] },
  },
}, done);

CH.arc_hermit_heir = Object.assign({
  n: '전인', first: 'start',
  init(P, S, i) { const k = i.makeNpc(P, '인연이 닿은 아이', [-9, -9]); k.realm = 0; k.age = 9 + Math.floor(P.R() * 5); if (i.fleshOut) i.fleshOut(P, k); k.realm = 0; S.n.kid = k; },
  steps: {
    start: {
      s: ['나물을 캐러 산에 들었다가 골짜기에서 다리를 다친 {kid:을} 만났다. 업어 내려오는 동안 아이는 한 번도 울지 않았다. 다리가 다 나을 때까지 아이는 날마다 내 마당을 쓸었다.',
        '이웃 고을에서 부모를 잃은 {kid:이} 흘러들었다. 아이는 날마다 담장 밖에서 내가 마당에서 몸을 푸는 것을 훔쳐보았다. 쫓아도 다음 날이면 다시 와 있었다.'],
      read: ['저 아이는 뼈가 곧다. 가르치면 받을 그릇이다.', '아이의 눈에 원한 같은 것이 있다. 무공을 쥐여 주면 그것부터 갚으러 갈지 모른다.', '아이는 무공보다 곁에 있을 사람을 바란다.'],
      ch: [
        { t: '{kid:을} 전인으로 삼는다', h: ['평생의 무공이 이어질 것 같다', ''],
          ok: { t: '아이를 마당에 세우고 첫 초식을 가르쳤다. 평생 걸려 닦은 것을 남은 날 동안 하나씩 넘겨주었다.', set: { arcOk: 1, arcFinal: 'heir' }, run(P, S, i) { if (S.n.kid) { i.meet(P, S.n.kid, '제자'); S.n.kid.heirOf = P.year; } P.events.push(`${P.age}세에 ${S.n.kid ? S.n.kid.name : '아이'}${i.J(S.n.kid ? S.n.kid.name : '아이', '을를').slice(-1)} 전인으로 삼았다`); } } },
        { t: '비급을 적어 아무도 모르는 곳에 남긴다', h: ['언젠가 인연 있는 사람이 찾을 것 같다', ''],
          ok: { t: '밤마다 등불 아래서 평생 익힌 것을 적었다. 다 적은 책을 기름종이에 싸서 아무도 모르는 동굴 깊숙이 넣었다. 아이에게는 산이 깊으니 함부로 들지 말라는 말만 했다.', set: { arcOk: 1, arcFinal: 'cave' } } },
        { t: '아무것도 남기지 않는다', h: ['칼 쓰는 일은 내 대에서 끝날 것 같다', ''],
          ok: { t: '아이에게는 글자와 셈만 가르쳤다. 칼 쓰는 일은 내 대에서 끝나도 된다.', set: { arcOk: 1, arcFinal: 'none' } } },
      ] },
  },
}, done);
})(typeof window !== 'undefined' ? window : globalThis);
