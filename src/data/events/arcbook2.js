// 33단계 둘째 묶음(docs/phases/p33-endings.md 8장·9장): 천하제일·복수·마두·은거 시나리오의 단계 장면. 형식은 src/data/events/arcbook.js와 같다.
// 장면을 띄운 까닭(S.v.cause: world·foe·me)과 그 값(S.v.who 등)은 src/engine/world/endarcs.js A.begin이 넘긴다. 첫머리 글은 그 까닭을 말한다.
// 장면이 끝나면 src/engine/world/endarcs.js의 LIFE.ARC.stageDone이 S.v.arcOk·arcEnd·arcStop·arcFinal을 읽는다. 숫자는 쓰지 않는다. 앞일을 알려 주지 않는다.
(function (G) {
const CH = G.CHAINS = G.CHAINS || {};
const LIFE = () => G.LIFE;
const ARC = () => G.LIFE.ARC;
const pick = (P, l) => l[Math.floor(P.R() * l.length)];
const live = n => n && n.alive !== false && !n.gone;
const done = { arc: true, noQuit: true, noHome: true, onEnd(P, S) { ARC().stageDone(P, S); } };
const kill = (P, n) => { if (live(n)) { n.alive = false; n.died = P.year; n.killedBy = 'me'; } };
const unfoe = n => { if (n) n.rels = (n.rels || []).filter(r => r !== '원수'); };
const i0 = () => G.LIFE._in;

// ---------- 천하제일 ----------
// 상대는 세계의 고정 인물이다(src/engine/world/endarcs.js A.greats·A.top). 장면을 띄운 까닭(S.v.who)이 정한 사람을 쓰고, 없으면 당대 천하제일로 꼽히는 사람
// 세계에 그런 사람이 없을 때만(이름난 고수가 모두 세상을 떠난 해) 이름을 지어 세운다
function champ(P, S, i) {
  const s = P.arcs.peak, A = ARC(); let n = null;
  const p = S.v.who && G.V2 && G.V2.BY_ID ? G.V2.BY_ID[S.v.who] : null;
  if (p) n = A.npcOf(P, p);
  if (!live(n)) { const old = A.champOf(P, s); if (live(old) && S.v.who == null) n = old; }
  if (!live(n)) { const t = A.top(P); if (t) n = A.npcOf(P, t); }
  if (!live(n)) {
    n = i.makeNpc(P, '천하제일인', [0, 1], { band: [6, 7], keep: true });
    n.realm = P.v2 ? 6 : Math.max(7, n.realm); n.stage = P.v2 ? 2 : Math.max(1, n.stage || 0); n.g = Math.max(n.g || 0, 4); n.sung = 12; n.real = Math.max(n.real || 0, 800);
    if (!n.epithet) n.epithet = pick(P, ['무적', '검성', '권왕', '도존', '천외']) + pick(P, ['신군', '대협', '노조', '존자']);
    i.meet(P, n);
  }
  n.intel = true;
  S.n.champ = n; S.v.champId = n.id; S.v.champ = n.name; S.v.champEp = n.epithet || ''; S.v.champL = A.label(P, n);
  S.v.old = (n.age || 60) >= 75 ? 1 : 0;
  return n;
}
function peakV(P, S) { const v = P.arcs.peak.v; S.v.via = v.via; S.v.tname = v.tname || '용봉지회'; S.v.host = v.host || ''; S.v.tres = v.tres || 0; }
CH.arc_peak_named = Object.assign({
  n: '손꼽히는 이름', first: 'start',
  init(P, S, i) { peakV(P, S); const n = i.makeNpc(P, '이름을 노리는 젊은 검객', [-1, 0]); n.age = 22 + Math.floor(P.R() * 6); S.n.ch = n; },
  steps: {
    start: {
      s: (P, S) => (S.v.via === 'dojo' ? '{host}의 문 앞에서 이긴 이야기가 고을을 몇 번이나 건넜다. ' : S.v.tres ? '{tname}에서 우승한 뒤로 내 이름이 고을마다 돌았다. ' : '{tname}에서 끝까지 남은 몇 사람 가운데 내 이름이 있었다. ')
        + pick(P, ['객잔 아래층에서 설서인이 강호의 고수를 손꼽고 있었다. 이야기가 끝나 갈 무렵 내 이름이 나왔다. 술잔을 들던 손님들이 하나둘 나를 돌아보았다. 열흘 뒤, {ch:이} 내 거처 앞에 섰다. 허리의 칼이 새것이었다. "손꼽히는 고수라는 이름이 참말인지 보러 왔소."',
          '하오문의 소식지가 고을마다 돌았다. 강호의 고수를 꼽은 줄에 내 이름이 들어 있었다. 그달부터 내 거처 앞에 낯선 발걸음이 잦아졌다. 어느 아침 {ch:이} 문을 두드렸다. "이름을 얻으러 왔습니다. 한 수 청합니다."']),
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

// 비무행(내가 시작한 일): 이름난 문파를 찾아가 그 문의 고수에게 한 수를 청한다. 이기면 그 문의 체면이 상하고, 그 문의 윗사람이 나를 기억한다
CH.arc_peak_road = Object.assign({
  n: '비무행', first: 'start',
  init(P, S, i) {
    peakV(P, S);
    const p = S.v.who && G.V2 && G.V2.BY_ID ? G.V2.BY_ID[S.v.who] : null;
    let n = p ? ARC().npcOf(P, p) : null;
    if (!live(n)) { n = i.makeNpc(P, '이름난 문파의 당주', [0, 1]); }
    S.n.host = n; S.v.hostF = n.org || '그 문파'; S.v.hostFid = n.fid || null; S.v.hostL = ARC().label(P, n);
  },
  steps: {
    start: {
      s: ['봇짐 하나를 메고 길을 나섰다. 이름난 문파를 하나씩 찾아 한 수를 청할 생각이었다. 몇 고을을 지나 {hostF}의 산문 앞에 섰다. 문지기에게 이름을 대자 한참 뒤 {hostL:이} 직접 나왔다.',
        '{hostF}의 산문 앞에서 사흘을 기다렸다. 비무를 청하는 서찰에 답이 없다가, 나흘째 아침 문이 열렸다. 연무장 가운데 {hostL:이} 서 있었다. "멀리서 왔다니 한 수는 받아 주지."'],
      read: ['저 사람은 문하 제자들 앞에서 지는 것을 두려워한다.', '{host:은} 칼을 뽑기 전에 상대의 발부터 본다.', '{host}의 문하가 담장 위에 빼곡하다. 이기면 이 문의 체면이 깎인다.'],
      ch: [
        { t: '정식으로 비무한다', fight: { use: 'host', spar: true }, h: ['이기면 이 문의 체면을 깎게 된다', '지면 배움으로 남는다'],
          ok: { t: '{host:이} 한 걸음 물러나 칼을 거두었다. 담장 위가 조용해졌다. 그날 저녁 {hostF}의 윗사람들이 내 이름을 물었다고 한다.', set: (P, S) => ({ arcOk: 1, shamed: S.v.hostFid, shameY: P.year }), fx: ['fame+30000'], run(P, S, i) { i.addAch(P, '도장 깨기'); if (S.v.hostFid) i.repAdd(P, S.v.hostFid, -5); } },
          bad: { t: '{host}의 칼이 먼저 닿았다. "멀리 온 보람은 있었을 거요." 산을 내려오며 그 한 수를 몇 번이고 떠올렸다.', set: { arcOk: 1 }, fx: ['enlight'] } },
        { t: '이기되 체면은 세워 준다', fight: { use: 'host', spar: true }, h: ['이 문의 윗사람과 원한을 남기지 않을 것 같다', '칼을 아끼면 질 수도 있다'],
          ok: { t: '마지막 합에서 칼을 비껴 내렸다. 문하들 눈에는 비긴 싸움이었다. {host:은} 알았다. 산문까지 따라 나와 고개를 숙였다.', set: { arcOk: 1 }, fx: ['fame+15000'], run(P, S) { if (S.n.host) S.n.host.bond = (S.n.host.bond || 0) + 15; } },
          bad: { t: '칼을 아끼다 밀렸다. {host:은} 이긴 줄 알고 웃었다.', set: { arcOk: 1 } } },
      ] },
  },
}, done);

CH.arc_peak_wall = Object.assign({
  n: '천하제일의 벽', first: 'start',
  init(P, S, i) { peakV(P, S); champ(P, S, i); S.v.wallY = P.year; if (S.v.wallWhy === 'shamed') S.v.shamedF = (LIFE().facDef(P.arcs.peak.v.shamed) || {}).n || '그 문파'; },
  steps: {
    start: {
      s: (P, S) => S.v.wallWhy === 'shamed' ? '{shamedF}의 문 앞에서 이긴 일이 그 문의 윗사람 귀에 들어갔다. 어느 날 아침 {champL:이} 내 거처 앞에 서 있었다. 수행하는 사람도 없었다. "우리 아이들 앞에서 칼을 섞었다지. 나와도 한 번 섞어 보세."'
        : S.v.wallWhy === 'me' ? '도전장을 보낸 지 한 달, 답장이 왔다. 짧은 글이었다. "산 아래 객잔에서 보세." 약속한 날 객잔 이층에 {champL:이} 먼저 와 앉아 있었다. 차를 따르던 손이 멈추더니 맞은편 자리를 가리켰다.'
          : pick(P, ['{champL:이} 이 고을을 지나간다는 말이 돌았다. 강호에서 천하제일을 말할 때 먼저 오르는 이름이다. 그날 저녁 객잔 이층에 그 사람이 앉아 있었다. 차를 따르던 손이 멈추더니, 나를 보고 맞은편 자리를 가리켰다.',
            '산사에 머물 때였다. 새벽 안개 속에서 누군가 검을 펼치고 있었다. 소리도 바람도 일지 않는 검이었다. 검을 거둔 사람이 돌아보았다. {champL}. 강호에서 천하제일을 말할 때 먼저 오르는 이름이다. "자네 이야기를 들었네."']),
      read: ['저 사람의 기척은 바다 같다. 끝이 보이지 않는다.', '그래도 저 사람의 칼에도 버릇이 하나 있다. 칼을 거둘 때 오른 어깨가 먼저 열린다.', (P, S) => S.v.old ? '저 사람도 늙었다. 오래 끌면 숨이 먼저 거칠어지는 쪽은 저쪽이다.' : '저 사람은 나를 보러 온 것이다. 제 앞에 설 사람인지를 보러.'],
      ch: [
        { t: '한 수를 청한다', fight: { use: 'champ', spar: true }, h: ['그 칼이 어디까지인지 알게 될 것 같다', '지는 것도 배움이 된다'],
          ok: { t: '몇 합이 지나도 그 사람의 칼은 한 번도 서두르지 않았다. 마지막에 그 사람이 먼저 칼을 거두었다. "좋은 칼이다. 다음에는 끝까지 보자."', set: { arcOk: 1, wallWin: 1 }, fx: ['fame+100000', 'enlight'] },
          bad: { t: '몇 합 만에 내 칼이 손을 떠났다. 그 사람은 떨어진 칼을 주워 내게 건넸다. "칼이 마음보다 앞서는구나." 그 말이 오래 귀에 남았다.', set: { arcOk: 1 }, fx: ['enlight'] } },
        { t: '말없이 그 칼을 지켜본다', need: (P, S) => S.v.wallWhy !== 'shamed', h: ['보는 것만으로 얻는 것이 있을 것 같다', ''],
          ok: { t: '그 사람이 검을 거둘 때까지 숨도 크게 쉬지 않고 보았다. 돌아와서 사흘 동안 잠을 이루지 못했다. 내가 닿은 곳이 어디까지인지 처음으로 알았다.', set: { arcOk: 1 }, fx: ['enlight'] } },
        { t: '차 한 잔을 나누고 헤어진다', h: ['칼 없이 사람을 보게 될 것 같다', ''],
          ok: { t: '무공 이야기는 한마디도 하지 않았다. 고향과 술과 지나간 사람들 이야기만 했다. 헤어질 때 그 사람이 말했다. "칼을 들고 오면 그때는 칼로 이야기하세."', set: { arcOk: 1 }, run(P, S) { if (S.n.champ) S.n.champ.bond = (S.n.champ.bond || 0) + 10; } } },
      ] },
  },
}, done);

CH.arc_peak_duel = Object.assign({
  n: '천하제일 결투', first: 'start',
  init(P, S, i) { peakV(P, S); const was = P.arcs.peak.v.champId; champ(P, S, i); S.v.newChamp = was != null && was !== S.v.champId ? 1 : 0; },
  steps: {
    start: {
      s: (P, S) => (S.v.duelWhy === 'called' ? (S.v.brk ? '벽을 넘은 사람이 또 하나 나왔다는 말이 강호를 한 바퀴 돌았다. 그해 가을, ' : '') + '{champL}에게서 결투장이 왔다. "그 칼을 끝까지 보고 싶네. 자리는 높은 산의 꼭대기로 하세." 받은 사람보다 소문이 먼저 강호를 돌았다.'
        : (S.v.newChamp ? '전에 칼을 섞었던 사람은 이제 천하제일이 아니다. 지금 그 이름으로 꼽히는 사람은 {champL}. ' : '') + '결투장을 보냈다. 받는 이는 {champL}. 자리는 높은 산의 꼭대기로 정했다. 소문이 먼저 강호를 돌았다.')
        + ' 그날 아침 산 아래 고을마다 객잔이 넘쳤고, 산길에는 구경꾼이 줄을 이었다. 꼭대기에 오르니 그 사람이 먼저 와서 바위에 앉아 있었다.',
      read: ['오늘 저 사람은 나를 시험하러 온 게 아니다. 끝을 보러 왔다.', '저 사람은 첫 초식을 늘 아낀다. 처음 몇 합은 떠보는 칼이다.', (P, S) => S.v.old ? '저 사람도 늙었다. 오래 끌면 숨이 먼저 거칠어지는 쪽은 저쪽이다.' : '저 사람은 오늘을 오래 기다렸다. 지는 법을 잊은 칼이다.'],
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
        ok: { t: (P, S) => live(S.n.champ) ? '{champL:이} 고개를 숙였다. "오늘부터 천하제일은 자네 이름일세."' : '그 사람의 칼을 거두어 바위 위에 눕혔다. 천하제일이라는 이름이 내게 왔다.',
          set: (P, S) => ({ arcOk: 1, winY: P.year }),
          run(P, S, i) { P.flags.tianxiaWin = true; P.flags.champY = P.year; i.addFame(P, 5000000); i.addAch(P, '천하제일인'); P.events.push(`${P.age}세에 ${S.v.champ}${i.J(S.v.champ, '을를').slice(-1)} 꺾고 천하제일이라는 이름을 얻었다`); } } }] },
    lost: {
      s: '그 사람이 칼을 거두었다. 산 아래는 조용했다.',
      ch: [{ t: '받아들인다', ok: { t: '"칼을 더 갈아서 오게." 그 사람이 먼저 산을 내려갔다. 나는 해가 질 때까지 꼭대기에 앉아 있었다.', fx: ['fame-50000'], run(P) { P.flags.champY = P.year; } } }] },
  },
}, done);

// 후인: 내가 꺾은 사람의 제자가 그 칼을 이어 찾아온다(그 사람이 칼을 갈아 온 까닭)
CH.arc_peak_heir = Object.assign({
  n: '젊은 도전자', first: 'start',
  init(P, S, i) {
    const v = P.arcs.peak.v; S.v.champ = v.champ || ''; S.v.champL = v.champL || '';
    const n = i.makeNpc(P, S.v.champ ? `${S.v.champ}의 제자` : '천하제일에 도전하는 젊은 고수', [0, 1], { band: [5, 6] }); n.age = Math.min(P.age - 15, 26 + Math.floor(P.R() * 10)); S.n.young = n;
  },
  steps: {
    start: {
      s: (P, S) => '결투장이 왔다. 보낸 이는 {young}. ' + (S.v.champ ? '그날 산 위에서 내게 진 {champ}의 제자라 했다. 스승이 내려온 뒤로 그 칼만 보고 자랐다는 말이 따라왔다.' : '처음 듣는 이름이다.') + ' 산 꼭대기의 바위에 먼저 올라가 앉아 기다렸다. 산길을 오르는 그 사람의 발걸음을 보는데, 오래전 그 바위 앞에 서던 내가 떠올랐다.',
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
  for (const k of ['foe', 'why', 'enemy', 'mas', 'kid', 'kidAge']) if (s.v[k] != null) S.v[k] = s.v[k];
  S.v.rush = S.v.rush || s.v.rush || 0;
  if (n) { S.n.foe = n; S.v.foeAt = n.org || ''; S.v.old = (n.age || 40) >= 62 ? 1 : 0; S.v.big = (n.realm || 0) >= P.realm + 2 ? 1 : 0; }
  return n;
}
// 원한의 첫머리: 무엇을 잃었는가
const FEUD_WHY = {
  family: '식구를 앗아 간 그 밤의 얼굴을 잊은 적이 없다.',
  heir: '앞사람이 남긴 원한은 이제 내 몫이다.',
  grudge: '잠들기 전마다 떠오르는 얼굴이 있다.',
  sect: '사문이 무너지던 날의 깃발을 잊은 적이 없다. 그 싸움을 이끈 이름이 있었다.',
  master: '{mas} 사부가 돌아오지 못한 싸움을 잊은 적이 없다. 그 싸움을 이끈 이름이 있었다.',
};
CH.arc_feud_trail = Object.assign({
  late: '누워 지낸 사이 원수의 자취가 식었다. 길목에서 그를 보았다던 사람들도 떠나고 없었다.', // 두 해 넘게 앓으면 여기서 접고, 나중에 다시 찾는다(src/engine/events/chain.js)
  n: '원수의 행방', first: 'start',
  init(P, S, i) {
    const n = feudInit(P, S, i); S.v.hard = i.hasTrait(P, '복수귀') ? 1 : 0;
    // 그날 그 집에 아이가 있었는가는 여기서 정해진다. 결착하는 날 문간에 서는 아이는 이때 들은 그 아이다
    const s = P.arcs.feud; if (s.v.kid == null) { const a = n ? n.age || 40 : 40; s.v.kid = a >= 28 && a <= 60 && P.R() < 0.5 ? 1 : 0; s.v.kidAge = 4 + Math.floor(P.R() * 6); }
    S.v.kid = s.v.kid;
    S.v.clue = pick(P, ['face', 'mark']);
    S.v.metAt = pick(P, ['나루터에서 배를 기다리다', '객잔 아래층에서 국수를 먹다가', '장터 어귀를 지나다', '관도의 찻집에서 쉬다가']);
    // 원수는 이미 아는 사람이다. 얼굴을 본 원한(식구·내 원한)인지, 한집·한 세력 사람인지를 먼저 본다(원장 L-A309)
    S.v.face = ['family', 'grudge'].includes(S.v.why) ? 1 : 0;
    const myOrg = P.member && LIFE.facDef ? (LIFE.facDef(P.member.fid) || {}).n : null;
    S.v.same = n && ((n.fid && P.member && n.fid === P.member.fid) || (myOrg && n.org === myOrg) || n.family || (n.rels || []).some(r => /^(아버지|어머니|형제자매|배우자|자식|사촌|조부모)$/.test(r))) ? 1 : 0;
  },
  steps: {
    start: {
      s: (P, S) => (FEUD_WHY[S.v.why] || '{foe}의 이름을 잊은 적이 없다.') + ' '
        + (S.v.same ? '{foe:은} 멀리 있지 않다. 같은 지붕 아래에서 날마다 그 얼굴을 본다.'
          : S.v.cause === 'me' ? (!S.v.face ? '하오문 사람에게 은자를 쥐여 주고 {foe}의 행방을 물었다. 보름 뒤 쪽지 한 장이 왔다.' : S.v.clue === 'face' ? '하오문 사람에게 은자를 쥐여 주고 그날 본 얼굴을 그려 보였다. 보름 뒤 쪽지 한 장이 왔다. 그 얼굴을 닮은 사람이 {foe}라는 이름으로 산다고 했다.' : '개방 거지에게 그날 남은 칼자국을 일러 주었다. 그런 자국을 내는 초식을 쓰는 사람이 하나 있다고 했다. {foe}.')
          : S.v.met ? (S.v.face ? '{metAt} {foe}의 얼굴을 보았다. 세월이 지났어도 한눈에 알아보았다. 저쪽은 나를 알아보지 못했다. 몰래 뒤를 밟아 사는 곳을 알아냈다.' : '{metAt} 사람들이 {foe}의 이름을 부르는 것을 들었다. 몰래 뒤를 밟아 사는 곳을 알아냈다.')
          : '장터에서 들려온 말에 그 이름이 섞여 있었다. {foe}.')
        + (S.v.same ? '' : S.v.foeAt ? ' 요즘은 {foeAt}에 몸담고 있다고 했다.' : ' 요즘은 이 고을 저 고을을 떠돈다고 했다.')
        + (S.v.big ? ' 곁에 사람이 많고, 칼은 그날보다 더 깊어졌다고 한다.' : S.v.old ? ' 이제는 칼보다 지팡이를 더 자주 짚는다는 말도 있었다.' : ' 아직 칼을 놓지 않았다고 한다.'),
      read: ['{foe:은} 내가 살아 있다는 것을 안다.', (P, S) => S.v.kid ? '{foe}의 집에 어린 자식이 하나 있다고 했다. 늦게 본 아이라 한다.' : '{foe:은} 그날 일을 입에 올린 적이 없다. 숨기고 싶은 일이다.', '{foe}의 곁에도 그 사람을 미워하는 이가 있다. 그날 일을 아는 사람이다.'],
      ch: [
        { t: '곧장 찾아 나선다', need: (P, S) => !S.v.same /* 한 지붕 아래 원수는 찾아 나설 일이 없다(원장 L-A309) */, h: ['빨리 닿겠지만 저쪽도 낌새를 챌 것 같다', ''],
          ok: { t: (P, S) => S.v.face ? '그날 밤 짐을 꾸렸다. 칼을 닦으며 그 얼굴을 다시 떠올렸다.' : '그날 밤 짐을 꾸렸다. 칼을 닦으며 그 이름을 다시 되뇌었다.', set: { arcOk: 1, rush: 1 } } },
        { t: '칼을 더 갈며 때를 기다린다', h: ['서두르지 않으면 그날 밤을 다시 겪지 않을 것 같다', ''],
          ok: { t: '칼을 갈았다. 서두르면 그날 밤을 한 번 더 겪게 될 뿐이다.', set: { arcOk: 1 } } },
        { t: '원한을 내려놓는다', c: '의지', dc: (P, S) => S.v.hard ? 72 : 58, h: ['그 얼굴 없이 아침을 맞을 수 있을 것 같다', '복수귀가 된 몸에는 쉽지 않다'],
          ok: { t: (P, S) => (S.v.face ? '그 얼굴' : '그 이름') + '을 떠올리고도 손이 칼자루로 가지 않을 때까지, 오래 앉아 있었다. 다음 날 아침 처음으로 그 이름 없이 눈을 떴다.', set: { arcEnd: 'forgive' }, fx: ['align+5'], run(P, S) { unfoe(S.n.foe); } },
          bad: { t: '내려놓으려 했다. 눈을 감으면 그 밤이 먼저 떠올랐다. 이튿날 칼을 갈기 시작했다.', set: { arcOk: 1 } } },
      ] },
  },
}, done);

CH.arc_feud_shadow = Object.assign({
  n: '원수의 그림자', first: 'start',
  init(P, S, i) { const n = feudInit(P, S, i); const m = i.makeNpc(P, `${S.v.foe}의 수하`, [-1, 0]); if (n && n.org) m.org = n.org; S.n.man = m; },
  steps: {
    start: {
      s: (P, S) => S.v.rush ? '{foe}의 뒤를 밟는 길이 길어지자 저쪽도 낌새를 챘다. 묵던 객잔의 주인이 밤늦게 문을 두드렸다. "손님을 찾는 사람들이 아래층에 와 있소." 계단을 오르는 발소리가 들렸다. {man:이} 앞장서 있었다.'
        : (S.v.cause === 'foe' && !(P.arcs.feud && P.arcs.feud.v.askY) ? '내가 살아서 제 이름을 안다는 것을 저쪽도 알게 된 모양이었다. 어느 밤,' : '하오문에 쥐여 준 은자가 저쪽 귀에도 닿은 모양이었다. 어느 밤,') + ' 담장 위에서 기와가 미끄러지는 소리가 났다. 마당에 내려선 자들 가운데 {man:이} 앞으로 나섰다. "{foe} 어른께서 안부를 전하라 하셨다." 저쪽이 먼저 나를 찾아온 것이다.',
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

const avenged = (P, S, i, t) => { kill(P, S.n.foe); i.addAch(P, '원수를 갚다'); P.events.push(`${P.age}세에 ${S.v.foe}에게 ${t || '원수를 갚았다'}`); };
CH.arc_feud_end = Object.assign({
  n: '원수와 마주 서다', first: 'start',
  init(P, S, i) {
    feudInit(P, S, i);
    if (S.v.kid) { const k = i.makeNpc(P, `${S.v.foe}의 자식`, [-9, -9]); k.realm = 0; k.age = S.v.kidAge || 8; if (S.n.foe && S.n.foe.org) k.org = S.n.foe.org; S.n.kid = k; }
  },
  steps: {
    start: {
      s: (P, S) => (S.v.called === 2 ? '{foe}의 사람이 결투장 한 장을 두고 갔다. "내 뒤를 캐는 사람이 누구인지 안다. 그날 일은 그날 사람끼리 끝내자." 날과 곳이 적혀 있었다. 적힌 날 적힌 곳으로 갔다.' : S.v.called ? '{foe}의 사람이 서찰 한 장을 두고 갔다. "살날이 얼마 남지 않았다. 그날 일은 내 손으로 매듭짓고 가겠다." 적힌 곳으로 갔다. 문을 지키는 사람은 없었다.' : '{foe}의 거처에 닿았다. 문을 지키던 사람들은 이미 흩어지고 없었다.')
        + (S.v.old ? ' 마당에 앉아 있던 늙은이가 천천히 고개를 들었다. 그날 밤의 얼굴이 주름 속에 그대로 남아 있었다. "올 줄 알았다."' : ' 마당 한가운데 {foe:이} 칼을 쥐고 서 있었다. 기다리고 있었다는 얼굴이었다. "올 줄 알았다."')
        + (S.v.kid ? ' 문간에서 아이 하나가 이쪽을 보고 있었다. 그때 들은 {foe}의 자식이다.' : ''),
      read: ['{foe}의 칼은 그날보다 느리다.', '{foe:은} 오늘 달아날 생각이 없다.', (P, S) => S.v.why === 'sect' || S.v.why === 'master' ? '{foe:은} 그날 싸움을 제 사문의 일로 여겼다. 저쪽에도 그날 잃은 사람이 있다.' : '{foe:은} 그날 일을 잊은 적이 없다. 밤마다 그 일로 깨었다.'],
      ch: [
        { t: '벤다', fight: { use: 'foe', lethal: true }, h: ['오래 품은 것을 오늘 끝내게 될 것 같다', '지면 살아 돌아가지 못할 수 있다'],
          ok: { t: '긴 싸움이 끝났다. {foe:이} 무릎을 꿇었다.', go: (P, S) => S.v.kid ? 'after' : 'done', wait: 0 },
          bad: { t: '{foe}의 칼이 먼저 닿았다. 피를 쏟으며 물러섰다. {foe:은} 쫓아오지 않았다.', set: { arcEnd: 'beaten' } } },
        { t: '원수와 그 집안 무사까지 모두 벤다', need: (P, S) => P.align < 0 || i0().hasTrait(P, '복수귀'), fight: { use: 'foe', lethal: true }, h: ['그 핏줄에서 다시는 칼이 나오지 않을 것 같다', '사람들은 이 밤을 원수 갚은 일로 기억하지 않는다'],
          ok: { t: '{foe:이} 쓰러진 뒤에도 칼을 거두지 않았다. 그 집에서 칼을 든 사람은 모두 쓰러졌다. 새벽에 거처를 나설 때 등 뒤가 조용했다.', set: (P, S) => ({ arcOk: 1, arcStop: 1, arcFinal: 'massacre' }), fx: ['align-30', 'infamy+60000'],
            run(P, S, i) { avenged(P, S, i, '원수를 갚고 그 집안의 칼까지 모두 꺾었다'); P.flags.massacre = { y: P.year, n: S.v.foeAt || `${S.v.foe}의 집안` }; P.deeds.도륙 = (P.deeds.도륙 || 0) + 1; if (S.n.kid) { S.n.kid.alive = false; S.n.kid.died = P.year; } } },
          bad: { t: '{foe}의 칼이 먼저 닿았다. 피를 쏟으며 물러섰다.', set: { arcEnd: 'beaten' } } },
        { t: '무공을 거두고 목숨은 남긴다', fight: { use: 'foe' }, h: ['죽이지 않고도 끝낼 수 있을 것 같다', ''],
          ok: { t: '{foe:을} 쓰러뜨린 뒤 단전을 짚었다. 평생 쌓은 내공이 손끝에서 흩어졌다. {foe:은} 소리 내어 울지도 못했다.', set: { arcOk: 1, arcStop: 1, arcFinal: 'cripple' }, run(P, S) { if (S.n.foe) { S.n.foe.realm = 0; S.n.foe.crippled = P.year; } } },
          bad: { t: '{foe}의 칼이 먼저 닿았다. 피를 쏟으며 물러섰다. {foe:은} 쫓아오지 않았다.', set: { arcEnd: 'beaten' } } },
        { t: '원수를 갚지 않고 칼을 거둔다', h: ['그 밤은 칼로도 돌아오지 않는다', ''],
          ok: { t: '칼끝을 내렸다. "그날 밤은 칼로도 돌아오지 않는다." {foe:은} 한참 동안 고개를 들지 못했다. 돌아서는 등 뒤로 아무도 따라오지 않았다.', set: { arcOk: 1, arcStop: 1, arcFinal: 'spare' }, fx: ['align+8'], run(P, S) { unfoe(S.n.foe); } } },
      ] },
    done: {
      s: '{foe}의 몸이 식어 갔다. 오래 품은 것이 빠져나간 자리가 휑했다.',
      ch: [{ t: '돌아선다', ok: { t: '칼을 닦고 그 거처를 나섰다. 돌아오는 길에 처음으로 하늘을 올려다보았다.', set: { arcOk: 1, arcStop: 1, arcFinal: 'slay' }, run(P, S, i) { avenged(P, S, i); } } }] },
    after: {
      s: '{foe}의 몸이 식어 갔다. 문간의 아이는 울지 않았다. 내 얼굴을 오래 보았다. 그날 밤의 나도 저런 눈이었을 것이다.',
      ch: [
        { t: '아이를 두고 돌아선다', ok: { t: '아이를 두고 돌아섰다. 등 뒤에서 아이의 눈길이 오래 따라왔다.', set: (P, S) => ({ arcOk: 1, res: 'slay', endY: P.year, childId: S.n.kid ? S.n.kid.id : null, kidAge: S.n.kid ? S.n.kid.age : null }),
          run(P, S, i) { avenged(P, S, i); if (S.n.kid) { i.meet(P, S.n.kid, '원수'); S.n.kid.feudChild = P.year; } } } },
        { t: '아이를 거두어 키운다', h: ['원수의 자식을 내 손으로 키우게 된다', '아이는 언젠가 그날 일을 알게 된다'],
          ok: { t: '아이의 손을 잡았다. 아이는 뿌리치지 않았다. 손이 차가웠다.', set: (P, S) => ({ arcOk: 1, res: 'slay', foster: 1, endY: P.year, childId: S.n.kid ? S.n.kid.id : null, kidAge: S.n.kid ? S.n.kid.age : null }),
            run(P, S, i) { avenged(P, S, i, '원수를 갚고 그 자식을 거두었다'); if (S.n.kid) { i.meet(P, S.n.kid, '제자'); S.n.kid.feudChild = P.year; } } } },
      ] },
  },
}, done);

CH.arc_feud_cycle = Object.assign({
  n: '원한의 대물림', first: 'start',
  init(P, S, i) {
    const s = P.arcs.feud; S.v.foe = s.v.foe; S.v.foster = s.v.foster || 0;
    const c = (P.bonds || []).find(b => b.id === s.v.childId);
    if (c) { c.age = Math.max(c.age || 0, 18); const top = Math.min(4, Math.max(1, P.realm - 1)); /* 원한만 보고 자란 아이. 젊은 나이의 끝은 절정이다 */ while ((c.realm || 0) < top && G.WORLDGEN.wall(c, P.year)); S.n.child = c; }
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
// 쫓는 쪽은 정파의 이름난 고수다(세계 인물). 추살대는 내 경지에 닿는 사람이, 토벌대는 화경의 장로가 이끈다
function hunter(P, i, role, lo, hi) {
  const l = (G.V2_PEOPLE || []).filter(p => { const r = G.V2 && G.V2.realmAt ? G.V2.realmAt(p, P.year) : 0, f = p.fid && LIFE().facDef(p.fid); return f && f.t === '정' && r >= lo && r <= hi && P.year - p.born >= 25 && P.year - p.born <= 80 && ARC().greats(P, { min: lo, fid: p.fid, maxAge: 80 }).includes(p); });
  const p = l.length ? pick(P, l) : null, n = p ? ARC().npcOf(P, p) : null;
  if (live(n)) return n;
  const g = i.makeNpc(P, role, [0, 1]); g.org = '무림맹'; g.t = '정'; return g;
}
const DEMON_WHY = {
  framed: '{dead}의 가슴에 남은 내 초식 자국 이야기는 그 고을에서 끝나지 않았다. 진범은 잡히지 않았고, 소문은 나를 범인으로 적은 채 고을을 건넜다.',
  massacre: '{house}의 그 밤 이야기가 고을을 건너며 부풀었다. 원수를 갚았다는 말은 빠지고 피만 남았다.',
  mad: '이지를 잃고 날뛴 날의 이야기가 고을을 건넜다. 그날 쓰러진 사람들의 이름이 내 이름 뒤에 줄줄이 붙었다.',
  outlaw: '무림맹의 방이 붙은 뒤로 내 이름 뒤에는 늘 피가 따라다녔다.',
};
CH.arc_demon_name = Object.assign({
  n: '마두의 별호', first: 'start',
  init(P, S, i) { const v = P.arcs.demon.v; S.v.via = v.via; S.v.dead = v.dead || '죽은 이'; S.v.house = v.house || '그 집안'; const n = i.makeNpc(P, '정파의 젊은 협객', [-1, 0]); n.t = '정'; S.n.hero = n; S.v.ep = P.epithet || ''; S.v.nameY = P.year; },
  steps: {
    start: {
      s: (P, S) => (DEMON_WHY[S.v.via] || '') + ' ' + (S.v.ep ? '객잔에서 누가 「{ep}」 이야기를 하고 있었다. 내 이야기였다. 말하는 사람의 목소리가 떨렸다.' : '고을 어귀에서 아이를 부르던 어미가 내 얼굴을 보고 아이를 끌어안았다. 이 고을에서 내 이름은 이제 겁을 주는 말이다.')
        + ' 이튿날 {hero:이} 길을 막아섰다. 정파 문파의 옷을 입은 젊은이였다. "네가 그 마두냐. 강호를 위해 너를 벤다."',
      read: ['저 젊은이는 이름을 얻으러 왔다. 뒤에 아무도 없다.', '{hero}의 사문은 이 일을 모른다. 혼자 몰래 나왔다.', '{hero:을} 베면 그 사문이 나를 쫓는다. 살려 보내면 그 사문이 나를 다르게 본다.'],
      ch: [
        { t: '벤다', fight: { use: 'hero', lethal: true }, h: ['내 이름이 더 무거워질 것 같다', '정파의 원한을 하나 더 산다'],
          ok: { t: '{hero:이} 무릎을 꿇었다. 그 이야기가 돌자 내 이름 앞에서 문을 거는 고을이 늘었다.', set: { arcOk: 1 }, fx: ['infamy+30000', 'align-5'] },
          bad: { t: '{hero}의 칼에 밀려 물러났다. 젊은 협객이 마두를 쫓아냈다는 이야기가 돌았다.' } },
        { t: '꺾고 살려 보낸다', fight: { use: 'hero' }, h: ['살려 보낸 이야기도 내 이름에 붙을 것 같다', ''],
          ok: { t: '{hero}의 칼을 부러뜨리고 등을 떠밀었다. "가서 네 사문에 전해라." 살려 보낸 이야기까지 내 별호에 붙어 다녔다.', set: { arcOk: 1, mercy: 1 }, fx: ['infamy+10000'] },
          bad: { t: '{hero}의 칼에 밀려 물러났다. 젊은 협객이 마두를 쫓아냈다는 이야기가 돌았다.' } },
        { t: '"그 일은 내가 한 것이 아니다."', need: (P, S) => S.v.via === 'framed', c: '풍모', dc: 62, h: ['칼보다 말이 먼저 닿을 것 같다', '믿지 않으면 칼을 섞게 된다'],
          ok: { t: '{dead}의 상처와 내 손이 어디가 다른지 하나하나 짚었다. {hero:은} 한참 내 손을 보다가 칼을 거두었다. "진범이 따로 있다면 그자를 데려오시오." 소문은 멎지 않았지만, 그 사문만은 나를 다르게 보았다.', set: { arcOk: 1, mercy: 1 } },
          bad: { t: '{hero:은} 듣지 않았다. "마두는 다들 그렇게 말한다."', go: 'forced', wait: 0 } },
        { t: '칼을 내려놓겠다고 한다', need: (P, S) => S.v.via !== 'framed', c: '의지', dc: 60, h: ['이 길에서 내려설 수 있을 것 같다', '지은 죄는 그대로 남는다'],
          ok: { t: '칼을 {hero}의 발 앞에 던졌다. "이제 이 칼로 사람을 베지 않겠다." {hero:은} 믿지 않는 얼굴이었지만 칼을 거두었다. 그 말을 지키는 데 남은 생이 걸렸다.', set: { arcEnd: 'repent' }, fx: ['align+15'], run(P) { P.flags.repentY = P.year; } },
          bad: { t: '말이 목에서 걸렸다. 손이 먼저 칼을 쥐었다.', go: 'forced', wait: 0 } },
      ] },
    forced: {
      title: '마두의 별호',
      s: '{hero:이} 먼저 칼을 뽑았다.',
      ch: [{ t: '맞선다', fight: { use: 'hero', lethal: true },
        ok: { t: '{hero:이} 무릎을 꿇었다. 하려던 말은 아무도 듣지 못했다.', set: { arcOk: 1 }, fx: ['infamy+30000', 'align-5'] },
        bad: { t: '{hero}의 칼에 밀려 물러났다.' } }] },
  },
}, done);

CH.arc_demon_hunt = Object.assign({
  n: '추살령', first: 'start',
  init(P, S, i) { S.n.lead = hunter(P, i, '무림맹 추살대주', Math.max(3, P.realm - 1), Math.min(6, P.realm + 1)); S.v.leadL = ARC().label(P, S.n.lead); S.v.huntY = P.year; },
  steps: {
    start: {
      s: (P, S) => (S.v.decl ? '무림맹의 장로 회의는 길지 않았다고 한다. 회의가 끝난 날 고을마다 방이 붙었다. 나를 무림공적으로 선포하고 추살령을 내린다는 글이었다. ' : '')
        + '추살령이 내린 지 몇 달, 첫 추살대가 닿았다. 객잔 문을 열고 들어선 무인들이 자리마다 앉았다. 앞장선 사람은 {leadL}. 그가 탁자 위에 방문 한 장을 펼쳤다. 내 얼굴이었다. "순순히 가겠소, 아니면 여기서 끝내겠소?"',
      read: ['추살대 말고도 객잔 밖에 사람이 더 있다.', '{lead:은} 맹의 명으로 왔다. 제 사문의 이름을 걸고 왔으니 쉽게 물러서지 않는다.', '추살대 가운데 몇은 억지로 끌려 나온 얼굴이다. 기세에서 밀리면 먼저 칼을 내릴 사람들이다.'],
      ch: [
        { t: '추살대와 싸워 여기서 끝낸다', fight: { use: 'lead', lethal: true }, h: ['추살대를 꺾으면 한동안 아무도 오지 않을 것 같다', '추살령에 내 이름이 더 무겁게 적힌다'],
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
  n: '토벌', first: 'start', plain: true,
  init(P, S, i) {
    S.n.elder = hunter(P, i, '무림맹 장로', 6, 6); S.v.elderL = ARC().label(P, S.n.elder);
    P.arcs.demon.v.siegeY = P.year; // 이 밤에 쓰러지면 「토벌대에 쓰러진 마두」(장면이 끝나기 전에 생이 끝나도 남게 바로 적는다)
    S.v.fname = P.force ? P.force.name : '';
    // 토벌대 안의 아는 얼굴(2026-12-24, 카드 4절): 정파에 몸담은, 나와 정이 있는 사람. 없으면 갑옷이 큰 어린 무사
    const f = (P.bonds || []).filter(b => live(b) && b.fid && b.fid !== (P.member && P.member.fid) && (G.FACTIONS.find(x => x.id === b.fid) || {}).t === '정' && (b.bond || 0) >= 20 && !(b.rels || []).includes('원수') && !(b.rels || []).includes('배우자'));
    if (f.length) S.v.face = pick(P, f).name;
  },
  steps: {
    start: {
      s: (P, S) => '개 짖는 소리가 한꺼번에 멎었다. 창을 여니 산등성이마다 횃불이 늘어서 있었다. 무림맹이었다. 지난번 추살대가 돌아가지 못한 것을 갚으러 온 것이다. {elderL:이} 말에서 내려 두루마리를 폈다. 내가 죽였다는 사람의 이름을 하나씩 읽었다. 아는 이름도 있고 처음 듣는 이름도 있었다. 읽는 데 오래 걸렸다.'
        + (S.v.face ? ' 앞줄에 {face:이} 있었다. 횃불을 들고 있었는데, 나와 눈이 마주치자 불을 조금 낮추었다.' : ' 앞줄에 갑옷이 어깨보다 큰 어린 무사가 있었다. 이름이 하나 불릴 때 그가 고개를 숙였다.') + (S.v.fname ? ' {fname}의 사람들이 칼을 들고 내 뒤로 모였다. 신발을 못 신고 나온 사람도 있었다.' : ''),
      read: ['포위가 두터운 곳은 정문 쪽이다. 뒷산 계곡 쪽은 얇다.', '토벌대를 이끄는 것은 {elder} 하나다. 그가 쓰러지면 포위가 흔들린다.', '토벌대 안에도 이 싸움을 원하지 않는 문파가 있다. 피가 많이 흐르면 그쪽부터 물러난다.'],
      ch: [
        { t: '{elder:을} 향해 곧장 뚫고 들어간다', fight: { use: 'elder', lethal: true }, h: ['깃발을 꺾으면 포위가 무너질 것 같다', '지면 살아 나가지 못할 수 있다'],
          ok: { t: (P, S) => '{elder:이} 무릎을 꿇었다. 두루마리가 피에 젖어 펴진 채 굴러갔다. 횃불들이 하나둘 산 아래로 내려갔다.' + (S.v.face ? ' 맨 나중까지 남은 횃불이 하나 있었다. {face}의 것이었다. 그 불은 꺼지지도 다가오지도 않다가 새벽에 사라졌다.' : ' 어린 무사가 두루마리를 주우러 돌아왔다. 나를 보고도 끝까지 다 감아서 안고 갔다.'), set: { arcOk: 1, arcFinal: 'unbowed' }, fx: ['infamy+1000000'] },
          bad: { t: '깃발까지 열 걸음을 남기고 다리가 말을 듣지 않았다. 계곡으로 몸을 던졌다. 물속에서도 이름 읽는 소리가 들리는 것 같았다. 깨어나니 산 밖의 자갈밭이었다.', set: { arcOk: 1, arcFinal: 'flee' } } },
        { t: '계곡 쪽 포위를 뚫고 달아난다', c: '순발', dc: 62, h: ['얇은 쪽으로 빠질 수 있을 것 같다', ''],
          ok: { t: (P, S) => (S.v.face ? '계곡 어귀를 지키던 횃불이 옆으로 비켜섰다. {face}였다. 얼굴은 돌리고 있었다. "빨리 가." 스쳐 지나갈 때 그 말만 들었다. ' : '계곡 어귀에 횃불이 하나 있었다. 그 어린 무사였다. 칼을 뽑지도 비키지도 못하고 떨고 있었다. 나는 그 옆을 지나갔다. ') + '밤새 산을 넘었다. 날이 밝았을 때 뒤를 쫓는 불은 없었다.', set: { arcOk: 1, arcFinal: 'flee' } },
          bad: { t: '계곡 어귀는 비어 있었다. 너무 비어 있었다. 바위 뒤에서 {elder:이} 걸어 나왔다. 두루마리를 아직 들고 있었다.', go: 'cornered', wait: 0 } },
        { t: '칼을 문 앞에 꽂고 횃불 쪽으로 걸어 나간다', h: ['무림맹의 벌을 받게 될 것 같다', ''],
          ok: { t: (P, S) => '아무도 먼저 다가오지 않았다. 내가 걷는 만큼 횃불이 물러났다. 화살 하나가 다리에 와서 박혔다. 누가 쏘았는지 앞줄 사람들이 서로를 보았다. ' + (S.v.face ? '{face:이} 횃불을 옆 사람에게 맡기고 나와 내 손을 묶었다. 매듭이 헐거웠다. 조이지 않은 것인지 손이 떨린 것인지는 알 수 없었다.' : '{elder:이} 직접 내 손을 묶었다. 읽던 두루마리를 내 앞에 펴고, 틀린 이름이 있으면 짚으라고 했다. 셋을 짚었다. 그는 셋 다 줄을 긋지 않고 옆에 점만 찍었다.'), set: { arcOk: 1, arcFinal: 'surrender' }, fx: ['hurt:중상'], run(P) { if (LIFE().SOC && LIFE().SOC.pardon) LIFE().SOC.pardon(P, 'surrender'); } } },
      ] },
    cornered: {
      title: '토벌',
      s: '{elder:이} 두루마리를 품에 넣고 앞을 막아섰다. 물소리 때문에 그의 말은 반밖에 들리지 않았다. 마지막 이름은 읽지 않았다고 하는 것 같았다.',
      ch: [{ t: '물속에서 맞선다', fight: { use: 'elder', lethal: true },
        ok: { t: '{elder:이} 무릎을 꿇었다. 품에서 두루마리가 비어져 나왔다. 마지막 줄에 내 이름이 있었다. 산 위의 횃불이 갈 곳을 잃고 흩어졌다.', set: { arcOk: 1, arcFinal: 'unbowed' }, fx: ['infamy+1000000'] },
        bad: { t: '발밑의 돌이 무너졌다. 물살이 나를 산 밖으로 실어 갔다. 그가 쫓아오다가 물가에서 멈추는 것이 보였다.', set: { arcOk: 1, arcFinal: 'flee' } } }] },
  },
}, done);

// 누명의 끝: 진범이 따로 있다(src/data/events/chainbook4.js 누명에서 잡히지 않은 사람). 진범을 산 채로 무림맹 앞에 세워야 이름을 벗는다
CH.arc_demon_truth = Object.assign({
  n: '진범', first: 'start',
  init(P, S, i) {
    const v = P.arcs.demon.v; S.v.dead = v.dead || '죽은 이';
    let c = (P.bonds || []).find(b => b.id === v.culpritId);
    if (!live(c)) { c = i.makeNpc(P, '내 초식을 흉내 내는 무인', [0, 0]); i.meet(P, c, '원수'); v.culpritId = c.id; v.culprit = c.name; }
    S.n.cu = c; S.v.cu = c.name;
  },
  steps: {
    start: {
      s: (P, S) => S.v.trail ? '먼 고을에서 또 사람이 죽었다는 말이 들려왔다. 가슴에 찍힌 자국이 내 초식을 닮았다고 했다. 이번에는 죽은 이의 손에 찢긴 옷자락이 쥐여 있었다. 그 옷자락의 무늬를 아는 사람이 하나 있었다. {cu}.'
        : '공적의 이름을 달고 몇 해를 숨어 다녔다. 그동안 {dead}의 일을 잊은 적이 없다. 그날 왼손으로 내 초식을 흉내 낸 사람, {cu}의 행방을 하나씩 짚어 나갔다. 마침내 그 사람이 묵는 곳을 알았다.',
      read: ['{cu:은} 지금도 내 초식을 쓴다. 쓸 때마다 왼 어깨가 먼저 나온다.', '{cu:은} 그날 이후로 잠을 깊이 못 잔다. 들키는 날만 기다리며 산 사람이다.', '{cu}의 곁에 그날 일을 아는 하인이 하나 남아 있다. 그 하인이 입을 열면 증좌가 된다.'],
      ch: [
        { t: '사로잡아 무림맹 앞에 세운다', fight: { use: 'cu' }, h: ['산 증인이 있어야 누명이 벗겨질 것 같다', '지면 그가 다시 달아난다'],
          ok: { t: '{cu:을} 묶어 무림맹의 산문 앞에 꿇렸다. 장로들 앞에서 그가 내 초식을 펼쳤다. 왼 어깨가 먼저 나왔다. 장로 하나가 붓을 내려놓았다.', go: 'clear', wait: 0 },
          bad: { t: '{cu:이} 어둠 속으로 사라졌다. 남은 것은 찢긴 소매 한 조각이었다.' } },
        { t: '하인을 찾아 증언을 받는다', c: '지략', dc: 60, h: ['칼을 뽑지 않고도 증좌를 쥘 수 있을 것 같다', '들키면 그가 먼저 달아난다'],
          ok: { t: '늙은 하인은 오래 망설이다 입을 열었다. 그날 밤 {cu:이} 피 묻은 옷을 태우던 것을 보았다고 했다. 그 말을 적은 종이를 들고 무림맹으로 갔다.', go: 'clear', wait: 0 },
          bad: { t: '하인은 입을 열지 않았다. 이튿날 {cu}의 거처는 비어 있었다.' } },
        { t: '베어서 끝낸다', fight: { use: 'cu', lethal: true }, h: ['다시는 내 이름으로 사람을 죽이지 못할 것 같다', '산 증인이 사라진다'],
          ok: { t: '{cu:이} 쓰러졌다. 품에서 {dead}의 이름이 적힌 차용증이 나왔다. 그것만으로 무림맹을 움직이기에는 모자랐다.', set: { arcOk: 1, arcFinal: 'truthKill' }, run(P, S) { kill(P, S.n.cu); } },
          bad: { t: '{cu:이} 어둠 속으로 사라졌다.' } },
      ] },
    clear: {
      s: '무림맹의 장로 회의가 다시 열렸다. 이번에는 내가 회의장 한가운데 서 있었다.',
      ch: [{ t: '판결을 듣는다', ok: { t: '장로들이 한참 서로를 보다가 고개를 끄덕였다. {cu:은} 맹의 옥으로 끌려갔다. 그날 밤 몇 해 만에 처음으로 객잔 이층에서 창을 열고 잠들었다.', set: { arcOk: 1, arcFinal: 'cleared' },
        run(P, S, i) { if (P.flags.framed) P.flags.framed.cleared = P.year; if (LIFE().SOC && LIFE().SOC.pardon) LIFE().SOC.pardon(P, 'culprit'); else P.flags.gongjeok = null; if (S.n.cu) { S.n.cu.jail = P.year; unfoe(S.n.cu); } } } }] },
  },
}, done);

// ---------- 은거 ----------
const OLD_RELS = ['제자', '벗', '의형제', '사형', '사제', '사저', '사매'];
const leaveHermit = P => { if (LIFE().W && P.flags.quiet && LIFE().W.leaveQuiet) LIFE().W.leaveQuiet(P); P.flags.retired = false; P.flags.hidden = false; };
// 찾아온 사람: 금분세수 날이면 그 자리에 옛 원수가 끼어든다(금분세수의 클리셰). 잃은 사람을 묻고 산에 들었으면 옛사람이 찾아온다
CH.arc_hermit_visit = Object.assign({
  n: '찾아온 사람', first: 'start',
  init(P, S, i) {
    const v = P.arcs.hermit.v; S.v.gold = v.via === 'gold' ? 1 : 0; S.v.lost = v.lost || '';
    const foe = S.v.gold ? (P.bonds || []).filter(b => live(b) && (b.rels || []).some(r => r === '원수' || r === '맞수') && (b.realm || 0) >= 2).sort((a, b) => (a.bond || 0) - (b.bond || 0))[0] : null;
    const old = (P.bonds || []).filter(b => live(b) && (b.rels || []).some(r => OLD_RELS.includes(r)) && !(b.rels || []).includes('원수'));
    if (foe) { S.n.vis = foe; S.v.foeVis = 1; }
    else if (old.length) { S.n.vis = pick(P, old); S.v.old = 1; }
    else { const n = i.makeNpc(P, '이름을 듣고 찾아온 젊은 무인', [-2, -1]); n.age = 18 + Math.floor(P.R() * 6); S.n.vis = n; S.v.old = 0; }
    S.v.me = P.name;
  },
  steps: {
    start: {
      s: (P, S) => S.v.foeVis ? '금분세수하는 날이었다. 마당에 물 대야를 놓고, 찾아온 손님들 앞에서 손을 담그려는데 문간이 소란했다. {vis:이} 칼을 찬 채 들어섰다. 손님들이 웅성거렸다. "손을 씻기 전에 그날 빚부터 셈하시오."'
        : S.v.gold ? (S.v.old ? '금분세수하는 날, 마당에 손님이 모였다. 대야의 물에 손을 담그고 나니 맨 뒷줄에 선 {vis:이} 눈에 들어왔다. 얼굴이 많이 늙었다. 손님들이 돌아간 뒤에도 {vis:은} 가지 않았다. "강호가 시끄럽소. 다들 당신 이야기를 하오."'
          : '금분세수하는 날, 손님들이 돌아간 뒤였다. 낯선 젊은이 하나가 문 앞에 무릎을 꿇고 있었다. "{me} 어르신이시지요. 오늘 손을 씻으신다기에 마지막으로 가르침을 청하러 왔습니다."')
        : S.v.old ? '{lost:을} 묻고 산에 든 이듬해였다. {vis:이} 술 한 병을 들고 문간에 서 있었다. 얼굴이 많이 늙었다. "산에 들었다는 말을 듣고 왔소. 강호가 시끄럽소. 다들 당신 이야기를 하오."'
          : '{lost:을} 묻고 산에 든 이듬해였다. 어느 아침 낯선 젊은이가 문 앞에 무릎을 꿇고 있었다. 밤새 이슬을 맞은 얼굴이었다. "{me} 어르신이시지요. 가르침을 청하러 왔습니다."',
      read: (P, S) => S.v.foeVis ? ['{vis:은} 오늘을 골라서 왔다. 손님들 앞에서 내가 칼을 들지 않으리라는 것을 안다.', '{vis}의 칼은 그날보다 무디다. 오래 원한만 품고 칼은 갈지 않았다.', '{vis:은} 갚을 것을 받으러 온 게 아니다. 끝을 보러 왔다.']
        : ['저 사람은 쉽게 돌아가지 않을 얼굴이다.', '저 사람이 정말 바라는 것은 무공이 아니다. 기댈 사람이다.', '저 사람 뒤에서 누군가 내 거처를 알아보라고 시켰다.'],
      ch: [
        { t: '찾아온 사람과 싸우려고 대야를 물리고 칼을 든다', need: (P, S) => !!S.v.foeVis, fight: { use: 'vis', lethal: true }, h: ['오늘로 그 빚을 끝내게 될 것 같다', '손을 씻는 날에 피를 보면 그 칼은 다시 걸기 어렵다'],
          ok: { t: '{vis:이} 무릎을 꿇었다. 손님들 앞에서 칼을 닦아 다시 벽에 걸었다. 대야의 물이 붉었다. 그날 손을 씻었다고 믿는 사람은 몇 없었다.', set: { arcOk: 1, drewGold: 1 }, fx: ['fame+10000'], run(P, S) { kill(P, S.n.vis); } },
          bad: { t: '오래 쉰 칼이 무디었다. {vis:은} 내 어깨를 베고 돌아섰다. "이것으로 셈은 끝이오."', set: { arcOk: 1 }, fx: ['hurt:중상'], run(P, S) { unfoe(S.n.vis); } } },
        { t: '"빚이 있다면 내 목으로 갚겠소. 칼은 들지 않겠소."', need: (P, S) => !!S.v.foeVis, c: '풍모', dc: 60, h: ['칼 없이 끝낼 수 있을 것 같다', '믿지 않으면 칼이 먼저 온다'],
          ok: { t: '목을 내밀고 기다렸다. {vis}의 칼끝이 떨렸다. 손님들이 숨을 죽였다. 한참 뒤 {vis:은} 칼을 대야에 던져 넣고 돌아섰다. 그 칼을 건져 벽에 내 칼 옆에 걸었다.', set: { arcOk: 1 }, fx: ['align+8'], run(P, S) { unfoe(S.n.vis); } },
          bad: { t: '{vis:은} 믿지 않았다. 칼이 먼저 왔다. 손님들 가운데 몇이 나서서야 그 칼이 멈추었다.', set: { arcOk: 1 }, fx: ['hurt:경상'] } },
        { t: '만나지 않고 문을 닫는다', need: (P, S) => !S.v.foeVis, h: ['걸어 둔 칼은 그대로 둘 수 있을 것 같다', ''],
          ok: { t: '문을 닫았다. 문 너머에서 한참 기척이 있다가 사라졌다. 그날 저녁 걸어 둔 칼을 오래 바라보았다.', set: { arcOk: 1 } } },
        { t: '하룻밤 묵게 하고 이야기만 나눈다', need: (P, S) => !S.v.foeVis, h: ['칼 이야기만 피하면 될 것 같다', ''],
          ok: { t: '밤늦도록 이야기를 나누었다. 강호 이야기는 내가 먼저 끊었다. 이튿날 아침, {vis:은} 빈손으로 돌아가면서도 웃고 있었다.', set: { arcOk: 1 }, run(P, S, i) { if (S.n.vis) { i.meet(P, S.n.vis); S.n.vis.bond = (S.n.vis.bond || 0) + 10; } } } },
        { t: '칼을 다시 들고 그 사람을 따라나선다', need: (P, S) => !S.v.foeVis, h: ['다시 강호로 나서게 될 것 같다', '걸어 둔 칼을 내리면 이 길은 끝난다'],
          ok: { t: '걸어 둔 칼을 내렸다. 칼집에 앉은 먼지가 손에 묻었다. 그날로 {vis:과} 함께 길을 나섰다.', set: { arcEnd: 'return' }, run(P) { leaveHermit(P); P.events.push(`${P.age}세에 걸어 둔 칼을 다시 내렸다`); } } },
      ] },
  },
}, done);

// 전인: 산에서 만난 아이를 먼저 시험한다(내가 시험하는 쪽이다. 은거 고수의 시험을 받는 클리셰와 반대 자리)
CH.arc_hermit_heir = Object.assign({
  n: '전인', first: 'start',
  init(P, S, i) { const k = i.makeNpc(P, '인연이 닿은 아이', [-9, -9]); k.realm = 0; k.age = 9 + Math.floor(P.R() * 5); if (i.fleshOut) i.fleshOut(P, k); k.realm = 0; S.n.kid = k; S.v.grudge = P.R() < 0.35 ? 1 : 0; },
  steps: {
    start: {
      s: ['나물을 캐러 산에 들었다가 골짜기에서 다리를 다친 {kid:을} 만났다. 업어 내려오는 동안 아이는 한 번도 울지 않았다. 다리가 다 나을 때까지 아이는 날마다 내 마당을 쓸었다.',
        '이웃 고을에서 부모를 잃은 {kid:이} 흘러들었다. 아이는 날마다 담장 밖에서 내가 마당에서 몸을 푸는 것을 훔쳐보았다. 쫓아도 다음 날이면 다시 와 있었다.'],
      read: ['저 아이는 뼈가 곧다. 가르치면 받을 그릇이다.', (P, S) => S.v.grudge ? '아이의 눈에 원한 같은 것이 있다. 무공을 쥐여 주면 그것부터 갚으러 갈지 모른다.' : '아이는 무공보다 곁에 있을 사람을 바란다.', '아이는 내가 무엇을 걸어 두었는지 이미 안다. 벽의 칼을 볼 때마다 눈이 머문다.'],
      ch: [
        { t: '먼저 아이를 시험한다', h: ['그릇과 마음을 함께 볼 수 있을 것 같다', '시험이 길면 아이가 떠날 수도 있다'],
          ok: { t: '아이에게 물동이 둘을 지워 산길을 오르내리게 했다. 한 달이 지나도록 이유는 말해 주지 않았다.', go: 'test', wait: 1 } },
        { t: '{kid:을} 전인으로 삼는다', h: ['평생의 무공이 이어질 것 같다', ''],
          ok: { t: '아이를 마당에 세우고 첫 초식을 가르쳤다. 평생 걸려 닦은 것을 남은 날 동안 하나씩 넘겨주었다.', set: { arcOk: 1, res: 'heir' }, run(P, S, i) { heirTake(P, S, i); } } },
        { t: '무공은 가르치지 않고 아무것도 남기지 않는다', h: ['칼 쓰는 일은 내 대에서 끝날 것 같다', ''],
          ok: { t: '아이에게는 글자와 셈만 가르쳤다. 칼 쓰는 일은 내 대에서 끝나도 된다.', set: { arcOk: 1, res: 'none' } } },
      ] },
    test: {
      title: '전인',
      s: (P, S) => S.v.grudge ? '어느 밤 아이가 물동이를 내려놓고 물었다. "이걸 다 하면 사람을 벨 수 있게 됩니까." 누구를 베고 싶으냐고 묻자 아이는 대답하지 않았다.' : '한 달째 되던 날, 아이는 물동이를 내려놓고 내 마당의 장작부터 팼다. 시키지 않은 일이었다. 무엇을 배우러 왔느냐고 묻자 아이는 한참 생각하다 말했다. "어르신 곁에 있으려고요."',
      ch: [
        { t: '{kid:을} 전인으로 삼는다', h: ['평생의 무공이 이어질 것 같다', ''],
          ok: { t: (P, S) => S.v.grudge ? '칼보다 먼저 마음을 다스리는 법을 가르쳤다. 아이는 몇 번이나 화를 냈다. 그래도 떠나지 않았다.' : '아이를 마당에 세우고 첫 초식을 가르쳤다. 평생 걸려 닦은 것을 남은 날 동안 하나씩 넘겨주었다.', set: { arcOk: 1, res: 'heir' }, run(P, S, i) { heirTake(P, S, i); } } },
        { t: '비급을 적어 아무도 모르는 곳에 남긴다', h: ['언젠가 인연 있는 사람이 찾을 것 같다', ''],
          ok: { t: '밤마다 등불 아래서 평생 익힌 것을 적었다. 다 적은 책을 기름종이에 싸서 아무도 모르는 동굴 깊숙이 넣었다. 아이에게는 산이 깊으니 함부로 들지 말라는 말만 했다.', set: { arcOk: 1, res: 'cave' } } },
        { t: '아이를 고을로 돌려보낸다', h: ['칼 쓰는 일은 내 대에서 끝날 것 같다', ''],
          ok: { t: '아이에게 은자 몇 닢과 글 한 줄을 쥐여 고을의 서당으로 보냈다. 아이는 산길 모퉁이에서 오래 뒤를 돌아보았다.', set: { arcOk: 1, res: 'none' } } },
      ] },
  },
}, done);
function heirTake(P, S, i) { if (S.n.kid) { i.meet(P, S.n.kid, '제자'); S.n.kid.heirOf = P.year; } P.events.push(`${P.age}세에 ${S.n.kid ? S.n.kid.name : '아이'}${i.J(S.n.kid ? S.n.kid.name : '아이', '을를').slice(-1)} 전인으로 삼았다`); }

// 다시 칼을: 옛 사형제가 사문의 전쟁이나 무너지는 사문의 소식을 들고 온다. 따라나서면 그 싸움터에서 칼을 든다
CH.arc_hermit_call = Object.assign({
  n: '걸어 둔 칼', first: 'start',
  init(P, S, i) {
    const v = P.arcs.hermit.v, f = v.fid && LIFE().facDef(v.fid); S.v.fac = f ? f.n : '옛 사문';
    const bro = (P.bonds || []).filter(b => live(b) && (b.rels || []).some(r => ['사형', '사제', '사저', '사매', '의형제', '벗'].includes(r)) && !(b.rels || []).includes('원수'));
    S.n.bro = bro.length ? pick(P, bro) : Object.assign(i.makeNpc(P, '옛 사형', [-1, 0]), { org: S.v.fac });
    const F = P.world && P.world.F, w = f && F && F[f.id] && F[f.id].war, ef = w && LIFE().facDef(w.with);
    S.v.ef = ef ? ef.n : '적';
    const n = i.makeNpc(P, `${S.v.ef}의 선봉장`, [0, 1]); n.org = S.v.ef; S.n.boss = n;
  },
  steps: {
    start: {
      s: (P, S) => '산에 든 지 몇 해, {bro:이} 찾아왔다. 길에서 오래 굴렀는지 옷자락이 해져 있었다. '
        + (S.v.trouble === 'war' ? '"{fac:이} {ef:과} 칼을 맞대고 있소. 장로들이 하나둘 쓰러져 이제 산문을 지킬 칼이 모자라오."' : '"{fac:이} 무너졌소. 산문이 닫히고 남은 사람들은 흩어졌소. 다시 일으킬 사람이 없소."')
        + ' 벽에 걸어 둔 칼이 눈에 들어왔다.',
      read: ['{bro:은} 나를 데리러 온 게 아니다. 마지막으로 물어보러 왔다.', '{bro}의 소매 안에 감은 천에 피가 배어 있다. 오는 길에도 칼을 섞었다.', '{fac:을} 무너뜨린 쪽도 지쳐 있다. 이름 하나가 돌아오면 저쪽의 셈이 바뀐다.'],
      ch: [
        { t: '칼을 내리고 따라나선다', h: ['오래 쉰 칼이 아직 무디지 않을 것 같다', '지면 살아 돌아오지 못할 수 있다'],
          ok: { t: '칼을 내렸다. 칼집에 앉은 먼지를 털고 {bro:과} 함께 산을 내려갔다.', go: 'fight', wait: 1 } },
        { t: '싸울 길만 일러 보낸다', c: '지략', dc: 58, h: ['칼을 뽑지 않고도 도울 수 있을 것 같다', ''],
          ok: { t: '밤새 {bro:과} 마주 앉아 길목과 진을 짚었다. 새벽에 {bro:은} 그 종이를 품에 넣고 내려갔다. 몇 달 뒤 {fac:이} 한 고비를 넘겼다는 말이 산까지 올라왔다.', set: { arcOk: 1, drew: 0 }, fx: ['align+3'] },
          bad: { t: '내가 아는 길은 이미 막힌 길이었다. {bro:은} 고개를 끄덕이고 내려갔다. 그 뒤로 소식이 없었다.', set: { arcOk: 1, drew: 0 } } },
        { t: '문을 닫는다', h: ['걸어 둔 칼은 그대로 남을 것 같다', '그날을 두고두고 떠올리게 될 것이다'],
          ok: { t: '"나는 이미 손을 씻었네." {bro:은} 한참 서 있다가 절을 하고 내려갔다. 걸어 둔 칼은 그대로 벽에 있었다.', set: { arcOk: 1, drew: 0 }, fx: ['align-3'] } },
      ] },
    fight: {
      title: '걸어 둔 칼',
      s: (P, S) => S.v.trouble === 'war' ? '{fac}의 산문 아래에 {ef}의 깃발이 늘어서 있었다. 앞장선 {boss:이} 산문을 올려다보며 웃었다. 그 웃음이 멎은 것은 내가 산문 앞에 나섰을 때였다.' : '흩어진 {fac}의 사람들이 숨어 있는 골짜기에 {ef}의 무리가 닿았다. 앞장선 {boss:이} 횃불을 들고 서 있었다.',
      ch: [{ t: '칼을 뽑는다', fight: { use: 'boss', lethal: true },
        ok: { t: '{boss:이} 무릎을 꿇자 깃발이 흔들렸다. 그날 산문 앞에 섰던 사람이 누구였는지, {fac}의 젊은 제자들은 오래 이야기했다.', set: { arcOk: 1, drew: 1 }, fx: ['fame+30000'] },
        bad: { t: '오래 쉰 칼이 무디었다. 피투성이로 쓰러진 나를 {bro:이} 업고 물러났다. 그래도 그날 산문은 넘어가지 않았다.', set: { arcOk: 1, drew: 1 }, fx: ['hurt:중상'] } }] },
  },
}, done);
})(typeof window !== 'undefined' ? window : globalThis);
