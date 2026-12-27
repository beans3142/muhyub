// 33단계(docs/phases/p33-endings.md): 결말 시나리오의 단계 장면. 형식은 연계 이야기(src/data/events/chainbook.js)와 같다.
// 장면이 끝나면 src/engine/world/endarcs.js의 LIFE.ARC.stageDone이 S.v.arcOk(단계를 넘음)·S.v.arcEnd(그 까닭으로 닫음)를 읽는다. 둘 다 없으면 실패로 적고 몇 해 뒤 다시 온다.
// 진영마다 결이 다르다: 정파 문파는 장로회의 추대와 비무로, 세가는 원로회와 혈통으로, 사파 무리는 칼로 자리를 빼앗는다. 숫자는 쓰지 않는다.
(function (G) {
const CH = G.CHAINS = G.CHAINS || {};
const LIFE = () => G.LIFE;
const ARC = () => G.LIFE.ARC;
const st = P => (id => P.arcs && P.arcs[id]);
const pick = (P, l) => l[Math.floor(P.R() * l.length)];
const live = n => n && n.alive !== false && !n.gone;
const done = { arc: true, noQuit: true, noHome: true, onEnd(P, S) { ARC().stageDone(P, S); } };
const by = side => (P, S) => S.v.side === side;
const notSa = (P, S) => S.v.side !== 'sa';
const sees = (P, k) => LIFE().V ? LIFE().V.insight(P, k) >= 70 : false;

// 장문 시나리오의 공용 값
function seatInit(P, S, i) {
  const s = P.arcs.seat, f = LIFE().facDef(s.v.fid), lad = i.ladderOf(f);
  S.v.fid = f.id; S.v.fac = f.n; S.v.top = s.v.top; S.v.side = s.v.side;
  S.v.house = s.v.side === 'clan' ? '가문' : s.v.side === 'sa' ? '무리' : '문파';
  S.v.elders = s.v.side === 'clan' ? '원로' : s.v.side === 'sa' ? '형제' : '장로';
  S.v.rivalRole = f.lad === 'sect' ? '장로' : f.lad === 'clan' ? '원로' : String(lad[lad.length - 2]).split('·')[0].replace(/\(.*\)/, '');
  if (s.v.rival && live(s.v.rival)) S.n.rival = s.v.rival;
  return s;
}
function seatTake(P, S, i) {
  const m = P.member; if (!m || m.fid !== S.v.fid) return;
  const f = LIFE().facDef(m.fid), lad = i.ladderOf(f);
  if ((m.rank || 0) < lad.length - 2) m.rank = lad.length - 2;
  i.promote(P, true);
  if (P.flags.leader === f.id) P.arcs.seat.v.seatY = P.year;
}
function seatLose(P, S, i) {
  const m = P.member, f = LIFE().facDef(S.v.fid);
  if (P.flags.leader === S.v.fid) P.flags.leader = null;
  if (m && m.fid === S.v.fid) m.rank = Math.max(0, i.ladderOf(f).length - 2);
  P.events.push(`${P.age}세에 ${f.n}의 ${S.v.top} 자리에서 물러났다`);
}

// ---------- 장문 1 · 물망 ----------
CH.arc_seat_call = Object.assign({
  n: '다음 대', first: 'start',
  init(P, S, i) { seatInit(P, S, i); },
  steps: {
    start: {
      s: (P, S) => S.v.side === 'clan' ? ['가문 회의가 끝나고 다들 물러간 뒤, 가주께서 나만 남으라 하셨다. 사당의 향이 거의 다 타 있었다. "가문을 이을 사람을 정해야 한다. 원로들 입에서 네 이름이 나왔다."', '가주께서 오래 앓으셨다. 병문안을 마치고 나서려는데 가주께서 내 소매를 잡으셨다. "{fac}의 내일을 생각해야 할 때다. 너는 이 집을 어떻게 보느냐."']
        : S.v.side === 'sa' ? ['{fac}의 {top:이} 요즘 기침을 달고 산다. 술자리에서 형제 하나가 잔을 내 쪽으로 밀며 낮게 말했다. "다음 자리는 당신이오. 다들 그렇게 알고 있소."', '{top:이} 앓아누운 지 달포가 넘었다. 밤마다 형제들이 하나둘 내 방을 찾아와 술을 따랐다. 누구도 대놓고 말하지 않았지만, 모두가 같은 것을 묻고 있었다.']
        : ['{top}께서 저녁 강론이 끝난 뒤 나를 따로 남게 하셨다. 찻물이 식을 때까지 말이 없으시다가, 창밖 연무장을 내다보며 입을 여셨다. "나도 이제 다음 대를 생각할 나이가 되었구나. 장로회에서 네 이름이 나왔다."', '{fac}의 {top}께서 나를 거처로 부르셨다. 오래 앓으신 뒤라 목소리가 가늘었다. "{fac:을} 맡길 사람을 찾고 있다. 너는 이 자리를 어떻게 생각하느냐."'],
      read: ['{elders} 몇이 요즘 나를 보는 눈이 달라졌다.', '오른 이름이 하나가 아니다. 다른 이름을 미는 {elders}도 있다.', '오른 이름은 둘이다. 다른 쪽을 미는 {elders:이} 절반이다. 자리를 받겠다고 하면 다툼이 시작된다.'],
      ch: [
        { t: '"맡기신다면 피하지 않겠습니다."', need: notSa, h: ['후계 다툼에 이름을 올리게 될 것 같다', '받겠다고 하면 다른 후보와 겨루게 된다. 사양하면 지금 자리에 남는다'],
          ok: { t: '{top}께서 천천히 고개를 끄덕이셨다. "그렇다면 {elders}들 앞에서 그 말을 다시 해야 할 게다. 쉽지는 않을 거다."', set: { arcOk: 1 } } },
        { t: '"저는 아직 그 그릇이 못 됩니다."', need: notSa, h: ['다시 권하지는 않을 것 같다', '사양하면 후계 다툼에서 빠진다'],
          ok: { t: '{top}께서 한참 나를 보시다가 웃으셨다. "그 말을 할 줄 아는 사람이 드물지." 그 뒤로 후계 이야기는 다른 이름을 두고 오갔다.', set: { arcEnd: 'decline' } } },
        { t: '"아직 {top:이} 살아 있다."', need: by('sa'), h: ['형제들이 기다려 줄 것 같다', '때를 기다리면 다툼이 조금 늦게 온다. 그사이 내 편이 굳는다'],
          ok: { t: '술잔을 엎어 두고 일어났다. 형제는 더 말하지 않았다. 다음 날부터 형제들 사이에서 내 이름이 더 자주 오르내렸다. 기다릴 줄 아는 사람이라는 말과 함께.', set: { arcOk: 1, loyal: 1 } } },
        { t: '"그럼 그날을 준비해 두자."', need: by('sa'), h: ['형제들이 움직이기 시작할 것 같다', '내 편을 미리 모으면 다툼에서 앞선다. 다만 {top}의 귀에 들어갈 수 있다'],
          ok: { t: '형제와 잔을 부딪쳤다. 그날 밤부터 칼을 갈아 두라는 말이 내 사람들 사이로 조용히 돌았다.', set: { arcOk: 1, ready: 1 }, fx: ['align-3'] } },
        { t: '"나는 그 자리에 뜻이 없다."', need: by('sa'), h: ['다툼에서 빠질 것 같다', ''],
          ok: { t: '형제가 어깨를 으쓱하고 잔을 비웠다. 그날 뒤로 다음 자리를 두고 내 이름은 오르지 않았다.', set: { arcEnd: 'decline' } } },
      ] },
  },
}, done);

// ---------- 장문 2 · 다툼 ----------
CH.arc_seat_rival = Object.assign({
  n: '후계 다툼', first: 'start',
  init(P, S, i) {
    seatInit(P, S, i);
    const n = i.makeNpc(P, `${S.v.fac}의 ${S.v.rivalRole}`, [-1, 1]); n.org = S.v.fac; n.fid = S.v.fid; if (n.age < P.age) n.age = P.age + 1 + Math.floor(P.R() * 6);
    S.n.rival = n; S.v.call = S.v.side === 'jeong' ? (n.sex === 'f' ? '사저' : '사형') : S.v.side === 'clan' ? '사촌' : '';
    S.v.votes = P.arcs.seat.v.ready ? 1 : 0;
  },
  steps: {
    start: {
      s: (P, S) => S.v.side === 'clan' ? '원로회가 열렸다. 다음 가주로 오른 이름은 둘이었다. 나, 그리고 사촌 {rival}. 원로들의 절반이 {rival}의 뒤에 섰다. 사당 앞마당에 가솔들이 숨을 죽이고 모여 있었다.'
        : S.v.side === 'sa' ? '{top:이} 끝내 자리에서 일어나지 못했다. 그날 밤 마당에 횃불이 섰다. 한쪽에는 내 형제들이, 다른 한쪽에는 {rival}의 무리가 있었다. 다음 자리는 오늘 밤 정해진다.'
        : '장로회가 열렸다. 후계로 오른 이름은 둘이었다. 내 이름, 그리고 {call} {rival}. {rival:은} 나보다 먼저 산문에 든 사람이다. 장로들의 절반이 그쪽 자리에 앉아 있었다.',
      read: ['{rival}의 무공은 나와 엇비슷해 보인다.', '{rival:을} 미는 쪽은 살림과 돈줄을 쥔 사람들이다.', '{rival:은} 맡은 곳간에서 은자를 빼돌린 일이 있다. 아는 사람은 몇 안 된다.'],
      ch: [
        { t: '{elders}들을 한 사람씩 찾아간다', c: '풍모', dc: 60, h: ['마음을 얻으면 다툼에서 힘이 될 것 같다', '편을 모아 두면 겨루어 져도 뒤집을 수 있다'],
          ok: { t: '밤마다 {elders}들의 거처를 돌았다. 모두가 고개를 끄덕이지는 않았지만, 몇은 다음에 내 쪽에 서겠다고 했다.', set: (P, S) => ({ votes: S.v.votes + 2 }), go: (P, S) => S.v.side === 'sa' ? 'duel_sa' : 'duel', wait: 1 },
          bad: { t: '{elders}들은 차를 내주었을 뿐 속을 보이지 않았다. 한 사람은 대놓고 {rival}의 편이라고 했다.', go: (P, S) => S.v.side === 'sa' ? 'duel_sa' : 'duel', wait: 1 } },
        { t: '{rival}의 허물을 모두 앞에 내놓는다', need: (P, S) => sees(P, '수읽기'), c: '지략', dc: 58, h: ['드러나면 상대가 크게 흔들릴 것 같다', '증거가 모자라면 내가 남을 모함한 사람이 된다'],
          ok: { t: '곳간 장부의 빈 자리를 탁자에 펼쳤다. {rival}의 얼굴이 하얗게 질렸다. 그날 회의는 거기서 끝났다.', set: (P, S) => ({ votes: S.v.votes + 4 }), go: (P, S) => S.v.side === 'sa' ? 'duel_sa' : 'duel', wait: 1 },
          bad: { t: '장부만으로는 모자랐다. {rival:이} 하나하나 해명하자 {elders}들의 눈이 오히려 나를 향했다. 남의 허물을 캐는 사람이라는 말이 돌았다.', set: (P, S) => ({ votes: S.v.votes - 2 }), go: (P, S) => S.v.side === 'sa' ? 'duel_sa' : 'duel', wait: 1 } },
        { t: '겨루어서 가리자고 청한다', h: ['말보다 칼이 빠를 것 같다', '이기면 그대로 정해진다. 지면 편을 얼마나 모았는지가 남는다'],
          ok: { t: '"말은 필요 없습니다. 칼로 가리지요." {elders}들이 서로 눈을 마주쳤다. {rival:이} 천천히 고개를 끄덕였다.', go: (P, S) => S.v.side === 'sa' ? 'duel_sa' : 'duel', wait: 0 } },
        { t: '{rival}에게 자리를 넘긴다', h: ['다툼은 끝나지만 자리도 없을 것 같다', ''],
          ok: { t: '모두 앞에서 물러나겠다고 말했다. {rival:이} 나를 오래 보았다. 고맙다는 눈인지 원망하는 눈인지 알 수 없었다.', set: { arcEnd: 'yield' } } },
      ] },
    duel: {
      title: '후계 비무',
      s: (P, S) => S.v.side === 'clan' ? '사당 앞마당에 비무 자리가 마련되었다. 가솔들이 담장 위까지 올라섰다. {rival:이} 검을 뽑으며 말했다. "가문의 일이다. 사사로운 정은 접어 두자."'
        : ['연무장 둘레에 문도들이 빽빽이 섰다. 단 위에 {top}께서 앉으셨다. {rival:이} 먼저 예를 올렸다. "봐주지 않겠네."', '비무 날 아침, 연무장 바닥에 밤새 내린 서리가 하얗게 남아 있었다. 문도들이 숨을 죽였다. {rival:이} 검을 들어 예를 표했다.'],
      ch: [{ t: '겨룬다', fight: { use: 'rival', spar: true },
        ok: { t: '{rival:이} 검을 거두고 한 걸음 물러섰다. 둘레에서 낮은 웅성거림이 일었다가 가라앉았다.', go: 'won', wait: 0 },
        bad: { t: '{rival}의 검끝이 내 목 앞에서 멈추었다. 둘레가 조용해졌다.', go: (P, S) => S.v.votes >= 2 ? 'saved' : 'lost', wait: 0 } }] },
    duel_sa: {
      title: '횃불 아래',
      s: ['횃불이 둥글게 섰다. 형제들이 숨을 죽였다. {rival:이} 칼을 바닥에 한 번 끌었다. "둘 중 하나만 내일 아침을 본다."', '마당 한가운데 술동이가 깨져 있었다. {rival:이} 웃통을 벗어 던지고 칼을 고쳐 쥐었다. "형제들이 보고 있다. 비겁하게 굴지 마라."'],
      ch: [{ t: '칼을 뽑는다', fight: { use: 'rival', lethal: true },
        ok: { t: '{rival}의 무리가 칼끝을 하나둘 땅으로 내렸다.', go: 'won', wait: 0 },
        bad: { t: '무릎이 꺾였다. 횃불 너머에서 {rival}의 무리가 함성을 질렀다.', go: (P, S) => S.v.votes >= 3 ? 'saved' : 'lost', wait: 0 } }] },
    won: {
      s: (P, S) => S.v.side === 'sa' ? '날이 밝기 전에 형제들이 하나둘 내 앞에 와서 섰다.' : S.v.side === 'clan' ? '원로들이 사당 안으로 들어가 오래 의논했다. 해가 질 무렵 문이 열렸다.' : '{top}께서 천천히 일어나셨다. 장로들이 그 뒤를 따라 대청으로 들어갔다.',
      ch: [{ t: '기다린다', ok: { t: (P, S) => S.v.side === 'sa' ? '다음 {top:은} 나다. 아무도 그 말에 토를 달지 않았다.' : '다음 {top:로} 내 이름이 올랐다.', set: { arcOk: 1 } } }] },
    saved: {
      s: (P, S) => S.v.side === 'sa' ? '쓰러진 나를 형제들이 둘러쌌다. {rival}의 무리보다 내 쪽 사람이 많았다. 칼을 든 손들이 서로를 겨누었다가, 한참 만에 {rival}의 무리가 먼저 물러섰다.' : '겨루기에서는 밀렸다. 그러나 {elders}회가 다시 열렸을 때, 내 쪽에 앉은 사람이 더 많았다. "무공만으로 {house:을} 이끌지는 않소."',
      ch: [{ t: '고개를 숙인다', ok: { t: '다음 {top:로} 내 이름이 올랐다. {rival:은} 끝내 나를 보지 않았다.', set: { arcOk: 1 } } }] },
    lost: {
      s: (P, S) => S.v.side === 'sa' ? '새 {top:이} 된 {rival:은} 나를 죽이지 않았다. 형제들 앞에서 무릎을 꿇게 했을 뿐이다.' : '{rival:이} 다음 {top:로} 정해졌다. 회의가 끝나고 {rival:이} 내 거처에 찾아왔다. "자네 자리는 그대로 두겠네." 위로인지 경고인지 알 수 없었다.',
      ch: [{ t: '받아들인다', ok: { t: '그날 뒤로 다음 자리를 두고 내 이름은 다시 오르지 않았다.', set: { arcEnd: 'lost' } } }] },
  },
}, done);

// ---------- 장문 3 · 계승 ----------
CH.arc_seat_rite = Object.assign({
  n: '자리를 잇는 날', first: 'start',
  init(P, S, i) { seatInit(P, S, i); S.v.hasRival = S.n.rival && live(S.n.rival) ? 1 : 0; },
  steps: {
    start: {
      s: (P, S) => S.v.side === 'clan' ? '가주의 자리를 잇는 날이 왔다. 사당의 위패 앞에서 원로들이 가문의 인장을 건넸다. 가솔들이 마당에 줄지어 섰다. 모두가 새 가주의 첫마디를 기다렸다.'
        : S.v.side === 'sa' ? '{fac}의 대청 의자는 생각보다 낡았다. 형제들이 줄지어 술잔을 올렸다. 새 {top:이} 무슨 말을 할지 다들 귀를 세웠다.'
        : '{top}의 자리를 잇는 날이 왔다. 사당에 조사들의 위패가 줄지어 섰다. 물러나는 {top}께서 신표를 내 손에 쥐여 주셨다. 문도들이 마당 가득 엎드렸다. 첫마디를 기다리는 침묵이 길었다.',
      ch: [
        { t: '선대의 뜻을 그대로 잇겠다고 한다', h: ['오래된 사람들이 안심할 것 같다', ''], ok: { t: '"선대께서 걸어오신 길을 그대로 가겠다." 늙은 {elders}들의 어깨가 조금 풀렸다.', set: { arcOk: 1, style: 'keep' }, run(P, S, i) { seatTake(P, S, i); } } },
        { t: '{house:을} 새로 다지겠다고 한다', h: ['젊은 사람들이 반길 것 같다', '바꾸려 하면 늙은 사람들 가운데 등을 돌리는 이가 생긴다'], ok: { t: '"고칠 것은 고치겠다." 젊은 사람들의 눈이 빛났다. 늙은 {elders} 몇은 고개를 돌렸다.', set: { arcOk: 1, style: 'change' }, run(P, S, i) { seatTake(P, S, i); } } },
        { t: '{rival:을} 불러 곁에 앉힌다', need: (P, S) => S.v.hasRival, h: ['다툼의 앙금이 가라앉을 것 같다', ''], ok: { t: '{rival:을} 불러 내 곁 자리에 앉혔다. "함께 이 {house:을} 지킵시다." 마당의 웅성거림이 잦아들었다.', set: { arcOk: 1, style: 'embrace' }, run(P, S, i) { seatTake(P, S, i); if (S.n.rival) S.n.rival.bond = (S.n.rival.bond || 0) + 15; } } },
        { t: '{rival:을} 먼 곳으로 보낸다', need: (P, S) => S.v.hasRival, h: ['눈앞의 걸림돌이 사라질 것 같다', '내친 사람은 언젠가 돌아온다'], ok: { t: '첫 명으로 {rival:을} 먼 분타로 보냈다. 아무도 말하지 않았지만 모두가 그 뜻을 알았다.', set: { arcOk: 1, style: 'exile' }, run(P, S, i) { seatTake(P, S, i); if (S.n.rival) S.n.rival.bond = (S.n.rival.bond || 0) - 25; } } },
      ] },
  },
}, done);

// ---------- 장문 4 · 지킴 ----------
CH.arc_seat_keep = Object.assign({
  n: '자리를 지키는 일',
  init(P, S, i) {
    const s = seatInit(P, S, i); S.v.style = s.v.style || 'keep';
    if (S.n.rival && ['change', 'exile'].includes(S.v.style)) { S.v.kind = 'revolt'; S.step = 'revolt'; return; }
    const near = (i.nearFactions(P, f => f.id !== S.v.fid && (f.prestige || 0) >= 1 && f.t !== '관' && i.factionAlive(P, f.id), 400) || []);
    S.v.foe = near.length ? pick(P, near).n : '산 아래 토호'; S.n.foeHead = i.makeNpc(P, `${S.v.foe}의 장로`, [0, 1]); S.n.foeHead.org = S.v.foe; S.v.kind = 'press';
  },
  first: 'press',
  steps: {
    revolt: {
      s: (P, S) => S.v.style === 'exile' ? '먼 곳으로 보냈던 {rival:이} 돌아왔다. 혼자가 아니었다. {elders} 몇과 젊은 사람들이 그 뒤에 줄지어 섰다. "{top}의 방식으로는 이 {house:이} 오래 못 갑니다. 자리를 내려놓으십시오."' : '{rival:이} {elders} 몇과 함께 대청에 들어섰다. 그 뒤로 젊은 사람들이 줄지어 섰다. "바꾸겠다던 것들이 {house:을} 흔들고 있습니다. 자리를 내려놓으십시오."',
      read: ['{rival}의 뒤에 선 사람이 생각보다 많다.', '{elders} 가운데 둘은 억지로 끌려온 얼굴이다.', '{rival:을} 민 것은 바깥의 돈이다. 이웃 세력이 뒤를 대고 있다.'],
      ch: [
        { t: '{elders}회를 열어 정면으로 맞선다', c: '풍모', dc: 62, h: ['지난 몇 해의 일로 사람들을 설득할 수 있을 것 같다', '지면 자리를 내놓아야 한다'],
          ok: { t: '지난 몇 해의 장부와 사람 수를 하나하나 짚었다. {elders}들이 하나둘 내 쪽으로 돌아앉았다. {rival:은} 말없이 대청을 나갔다.', set: { arcOk: 1, arcFinal: 'keep' } },
          bad: { t: '말이 끝나기도 전에 {elders}들이 고개를 돌렸다. 그날 저녁 {rival:이} 내 자리에 앉았다.', set: { arcEnd: 'ousted' }, run(P, S, i) { seatLose(P, S, i); } } },
        { t: '{rival:과} 단둘이 마주 앉는다', c: '지략', dc: 60, h: ['서로 원하는 것을 알면 길이 보일 것 같다', '뒤에 선 바깥 세력을 짚으면 상대가 물러설 수 있다'],
          ok: { t: '밤새 {rival:과} 술잔을 사이에 두고 앉았다. 날이 밝을 무렵 {rival:이} 먼저 일어났다. "이번만은 물러서지요." 다음 날 {elders}들은 저마다 제 거처로 돌아갔다.', set: { arcOk: 1, arcFinal: 'keep' } },
          bad: { t: '말이 길어질수록 둘 사이가 멀어졌다. 다음 날 {rival:이} 사람들을 모았다. 나는 자리를 내려놓았다.', set: { arcEnd: 'ousted' }, run(P, S, i) { seatLose(P, S, i); } } },
        { t: '칼로 누른다', fight: { use: 'rival' }, h: ['힘으로는 누를 수 있을 것 같다', '이기면 자리는 지키지만 두려워하는 눈이 는다'],
          ok: { t: '{rival:이} 무릎을 꿇었다. 뒤에 섰던 사람들이 칼을 내려놓았다. 다만 그날 뒤로 나를 두려워하는 눈이 늘었다.', set: { arcOk: 1, arcFinal: 'keep' }, fx: ['align-5'] },
          bad: { t: '{rival}의 칼끝 앞에서 내가 먼저 무릎을 꿇었다. 뒤에 섰던 사람들이 그 모습을 보았다. 칼로 지키려던 자리는 칼로 잃었다. 그날로 자리를 내놓았다.', set: { arcEnd: 'ousted' }, run(P, S, i) { seatLose(P, S, i); } } },
      ] },
    press: {
      s: '{foe}의 사람들이 문 앞에 왔다. 앞장선 {foeHead:이} 문서 한 장을 내밀었다. 산 아래 땅과 길목을 내놓으라는 요구였다. "새 {top:이} 얼마나 단단한지 보러 왔소."',
      read: ['저들은 요구가 통할지 떠보러 왔다.', '{foe}도 속사정이 넉넉하지 않다. 오래 버티면 먼저 지칠 쪽은 저쪽이다.', '{foeHead}의 뒤에서 {foe}의 수장은 이 일을 모른 척하고 있다. 일이 틀어지면 {foeHead} 혼자 책임을 진다.'],
      ch: [
        { t: '사람들을 이끌고 맞선다', fight: { use: 'foeHead' }, h: ['물리치면 이웃들이 다시 볼 것 같다', '지면 땅을 내주게 된다'],
          ok: { t: '{foeHead:이} 물러가자 문 앞에서 함성이 터졌다. 그해 들어오겠다는 사람이 부쩍 늘었다.', set: { arcOk: 1, arcFinal: 'keep' }, fx: ['fame+30000'] },
          bad: { t: '{foeHead}에게 밀렸다. 산 아래 땅 몇 뙈기가 넘어갔다. 자리는 지켰지만 {house}의 기세가 한풀 꺾였다.' } },
        { t: '잔치를 열고 말로 푼다', c: '풍모', dc: 64, h: ['칼을 뽑지 않고도 끝낼 수 있을 것 같다', ''],
          ok: { t: '사흘 동안 잔치를 열었다. {foe}의 사람들은 취해서 돌아갔고, 요구는 다시 오지 않았다. 이웃들이 새 {top:을} 다시 보았다.', set: { arcOk: 1, arcFinal: 'keep' } },
          bad: { t: '잔치는 길었지만 요구는 줄지 않았다. 길목 하나를 내주고서야 저들이 물러갔다.' } },
        { t: '{foe}의 수장에게 직접 서신을 보낸다', c: '지략', dc: 60, need: (P, S) => sees(P, '지략'), h: ['위에서 내려오는 말이면 아래가 따를 것 같다', '{foeHead:이} 제멋대로 움직인 것을 짚으면 저쪽 수장이 거둔다'],
          ok: { t: '서신이 닿고 열흘 뒤, {foeHead:이} 다시 왔다. 이번에는 사죄의 예물을 들고 왔다.', set: { arcOk: 1, arcFinal: 'keep' } },
          bad: { t: '답장은 오지 않았다. {foeHead}의 사람들은 그 뒤로도 몇 달 동안 산 아래를 어슬렁거렸다.' } },
      ] },
  },
}, done);

// ---------- 개파 1 · 터를 잡다 ----------
CH.arc_found_ground = Object.assign({
  n: '새 현판', first: 'start',
  init(P, S, i) {
    const s = P.arcs.found; S.v.name = s.v.name; S.v.kind = s.v.kind;
    const near = (i.nearFactions(P, f => (f.prestige || 0) >= 1 && f.t !== '관' && i.factionAlive(P, f.id), 300) || []);
    S.v.nb = near.length ? pick(P, near).n : '고을 토호';
    S.n.nbm = i.makeNpc(P, `${S.v.nb}의 교두`, [-1, 0]); S.n.nbm.org = S.v.nb;
  },
  steps: {
    start: {
      s: ['{name}의 현판을 건 지 얼마 되지 않아 손님이 왔다. 이웃 {nb}의 사람들이었다. 앞장선 {nbm:이} 현판을 올려다보며 웃었다. "이 고을에서 문을 열려면 먼저 우리에게 인사를 와야지."', '아침에 나가 보니 {name}의 현판 아래 흙탕물이 튀어 있었다. 낮이 되자 {nb}의 {nbm:이} 사람 몇을 데리고 왔다. "새로 온 사람들이 인사도 없길래 와 봤소."'],
      read: ['저들은 우리를 시험하러 왔다. 큰 싸움을 하러 온 것은 아니다.', '저들 뒤에는 고을 관아가 있다. 관아는 새 무리를 반기지 않는다.', '{nb}도 요즘 사람이 빠져나가 속이 비었다. 기세에서 밀리면 먼저 물러날 사람들이다.'],
      ch: [
        { t: '"인사는 칼로 하지요."', fight: { use: 'nbm', spar: true }, h: ['이기면 이 고을에서 자리를 잡을 것 같다', '지면 따르던 사람 몇이 떠날 것이다'],
          ok: { t: '{nbm:이} 떨어진 칼을 주워 들고 짧게 웃었다. "이 고을에 사람이 하나 늘었군." 그 뒤로 {nb}의 사람들은 우리 문 앞을 함부로 기웃거리지 않았다.', set: { arcOk: 1 }, fx: ['fame+5000'] },
          bad: { t: '{nbm}에게 밀렸다. 저들은 웃으며 돌아갔다. 그날 밤 따르던 사람 몇이 짐을 쌌다.', run(P) { if (P.force) P.force.men = Math.max(1, Math.round(P.force.men * 0.85)); } } },
        { t: '관아와 이웃에 예물을 돌린다', need: P => (P.wealth || 0) >= 300, h: ['돈으로 조용히 끝낼 수 있을 것 같다', '주머니는 가벼워지지만 싸울 일은 없다'],
          ok: { t: '관아 문지기부터 {nb}의 어른들까지 예물을 돌렸다. 주머니는 가벼워졌지만, 새 현판을 두고 말하는 사람은 없어졌다.', set: { arcOk: 1 }, run(P) { P.wealth = Math.max(0, P.wealth - Math.max(200, Math.round(P.wealth * 0.15))); } } },
        { t: '문을 닫고 수련에만 힘쓴다', h: ['지금은 부딪치지 않는 게 나을 것 같다', '고을에는 우리가 겁을 먹었다는 말이 돌 것이다'],
          ok: { t: '대꾸하지 않고 문을 닫았다. 저들은 한동안 문 앞에서 떠들다 돌아갔다. 고을에는 새로 선 {kind:이} 겁을 먹었다는 말이 돌았다.' } },
      ] },
  },
}, done);

// ---------- 개파 2 · 이름이 서다 ----------
CH.arc_found_name = Object.assign({
  n: '강호의 인정', first: 'start',
  init(P, S, i) {
    const s = P.arcs.found; S.v.name = s.v.name; S.v.kind = s.v.kind;
    const dark = s.v.kind !== '문파' || P.align < -20;
    const pool = window.LIFE.nearOnly(P, G.FACTIONS.filter(f => i.factionAlive(P, f.id) && f.t !== '관' && (dark ? f.t === '사' && (f.prestige || 0) >= 2 : f.t === '정' && (f.prestige || 0) >= 2)));
    const near = pool.length ? pool.slice().sort((a, b) => (b.prestige || 0) - (a.prestige || 0))[Math.floor(P.R() * Math.min(4, pool.length))] : null;
    S.v.big = near ? near.n : (dark ? '흑도의 큰 무리' : '이름난 문파'); S.v.bigId = near ? near.id : null;
    S.n.envoy = i.makeNpc(P, `${S.v.big}의 장로`, [0, 1]); S.n.envoy.org = S.v.big;
  },
  steps: {
    start: {
      s: '{big}에서 {envoy:이} 찾아왔다. 대청에 앉자마자 단도직입으로 물었다. "새로 선 {kind:이} 제법 이름을 얻었다기에 와 보았소. 무엇을 가르치는 곳인지 보여 주시겠소?"',
      read: ['손님은 예의를 갖추었지만 눈빛은 시험하는 사람의 것이다.', '{big}에서는 우리를 받아들일지 누를지를 아직 정하지 못했다.', '{envoy}의 말 한마디가 {big}의 뜻이 된다. 무공보다 사람을 보러 온 것이다.'],
      ch: [
        { t: '제자들의 시범을 보인다', c: '풍모', dc: 60, h: ['가르친 솜씨를 보여 줄 수 있을 것 같다', ''],
          ok: { t: '제자들이 마당에서 투로를 펼쳤다. 동작이 한 몸처럼 맞았다. {envoy:이} 처음으로 찻잔을 내려놓았다. "가르친 사람이 누군지 보이는군."', set: { arcOk: 1 }, fx: ['fame+50000'], run(P, S, i) { if (S.v.bigId) i.repAdd(P, S.v.bigId, 10); } },
          bad: { t: '제자 하나가 투로 중간에 발을 헛디뎠다. {envoy:은} 아무 말도 하지 않고 차만 마셨다. 돌아가는 뒷모습이 차가웠다.' } },
        { t: '{envoy:과} 직접 손을 나눈다', fight: { use: 'envoy', spar: true }, h: ['직접 보여 주는 게 빠를 것 같다', '지면 강호에 한 수 배웠다는 말이 돈다'],
          ok: { t: '몇 합 만에 {envoy:이} 손을 거두었다. "{name}의 이름이 헛소문이 아니었군." 그해 가을, {big}에서 축하의 예물이 왔다.', set: { arcOk: 1 }, fx: ['fame+80000'], run(P, S, i) { if (S.v.bigId) i.repAdd(P, S.v.bigId, 15); } },
          bad: { t: '{envoy}의 손끝에 밀려 마당에 무릎을 꿇었다. {envoy:은} 정중하게 돌아갔다. 강호에는 {name}의 주인이 {big}에게 한 수 배웠다는 말이 돌았다.' } },
        { t: '예를 갖추되 무공은 감춘다', h: ['속을 보이지 않는 게 나을 것 같다', '{big}에서는 우리를 속을 알 수 없는 곳으로 볼 것이다'],
          ok: { t: '차와 술을 대접하고 무공 이야기는 피했다. {envoy:은} 웃으며 돌아갔지만, {big}에서는 우리를 두고 속을 알 수 없는 곳이라고 했다.' } },
      ] },
  },
}, done);

// ---------- 개파 3 · 대를 잇다 ----------
CH.arc_found_heir = Object.assign({
  n: '현판을 넘기는 날', first: 'start',
  init(P, S) { const s = P.arcs.found; S.v.name = s.v.name; S.v.kind = s.v.kind; const h = P.force && (P.bonds || []).find(b => b.id === P.force.heir); if (h) S.n.heir = h; },
  steps: {
    start: {
      s: '{name}의 현판 아래로 사람들이 모였다. 처음 현판을 걸던 날 함께한 얼굴은 몇 남지 않았다. 대신 그 자리를 처음 보는 젊은 얼굴들이 메웠다. 맨 앞줄에 {heir:이} 서 있었다.',
      ch: [
        { t: '오늘 {heir}에게 자리를 넘긴다', h: ['내 손으로 다음 대를 세우게 될 것 같다', ''],
          ok: { t: '현판 아래서 신표를 {heir}의 손에 쥐여 주었다. {heir:이} 무릎을 꿇었다가 일어섰다. 사람들이 새 주인에게 절을 올렸다. 나는 뒤뜰의 작은 거처로 물러났다.', set: { arcOk: 1 }, run(P) { if (P.force) P.force.passed = P.year; P.events.push(`${P.age}세에 ${P.arcs.found.v.name}의 자리를 다음 대에 넘겼다`); } } },
        { t: '자리는 지키되 {heir:을} 모두 앞에 세운다', h: ['떠날 날까지 곁에서 지켜볼 수 있을 것 같다', ''],
          ok: { t: '{heir:을} 내 옆에 세우고, 내가 가고 나면 이 사람이 {name}의 주인이라고 말했다. 사람들이 고개를 숙였다. 그날 밤 처음으로 마음 놓고 잠들었다.', set: { arcOk: 1 }, run(P) { P.events.push(`${P.age}세에 ${P.arcs.found.v.name}의 다음 대를 모두 앞에 세웠다`); } } },
      ] },
  },
}, done);

// ---------- 일통 1 · 뜻을 밝히다 ----------
CH.arc_unify_will = Object.assign({
  n: '깃발의 뜻', first: 'start',
  init(P, S) { S.v.flag = P.arcs.unify.v.flag; },
  steps: {
    start: {
      s: '거둔 세력의 수장들이 {flag}의 대청에 모였다. 처음 보는 얼굴과 원수였던 얼굴이 한 탁자에 앉았다. 술잔이 한 바퀴 돌자 다들 말을 멈추고 나를 보았다. 무엇을 위해 싸우느냐고 묻는 눈이었다.',
      read: ['몇은 진심으로 따르고, 몇은 눈치를 보고 있다.', '눈치를 보는 쪽은 내가 협을 말하면 안심하고, 힘을 말하면 겁을 먹을 것이다.', '탁자 끝의 수장 하나는 벌써 다른 세력과 서신을 주고받고 있다. 오늘의 말이 그 서신에 그대로 실릴 것이다.'],
      ch: [
        { t: '"강호의 피를 멈추기 위해서다."', h: ['두려워하던 곳들이 마음을 열 것 같다', ''],
          ok: { t: '몇 사람이 잔을 들었다. 그 말은 금세 강호로 퍼졌다. 내 깃발을 두려워하던 곳 가운데 몇이 문을 조금 열었다.', set: { arcOk: 1, will: 'hyeop' }, fx: ['align+6'], run(P) { const U = P.unify; if (U && U.noCause) U.noCause = Math.max(0, U.noCause - 1); } } },
        { t: '"강한 자가 다스리는 것이 강호의 이치다."', h: ['따르는 자들이 더 바짝 엎드릴 것 같다', '남은 세력들이 서로 손을 잡으려 할 것이다'],
          ok: { t: '탁자가 조용해졌다. 고개를 숙인 수장들의 손이 떨렸다. 그 말도 강호로 퍼졌고, 남은 세력들은 서로 사람을 보내기 시작했다.', set: { arcOk: 1, will: 'pae' }, fx: ['align-6', 'infamy+100000'] } },
        { t: '말 대신 칼을 탁자에 꽂는다', h: ['저마다 제 뜻대로 읽을 것 같다', ''],
          ok: { t: '아무 말 없이 칼을 뽑아 탁자 한가운데 꽂았다. 한참 뒤 누군가 먼저 술잔을 들었다. 다들 따라 들었다. 그 뜻을 저마다 다르게 읽었을 것이다.', set: { arcOk: 1, will: 'silent' } } },
      ] },
  },
}, done);

// ---------- 일통 2 · 결전 앞 ----------
CH.arc_unify_eve = Object.assign({
  n: '결전 앞', first: 'start',
  init(P, S, i) {
    S.v.flag = P.arcs.unify.v.flag; const U = P.unify || { won: [], allied: [] }, C = i.commandOf(P);
    const ids = U.coal && U.coal.ids && U.coal.ids.length ? U.coal.ids : G.FACTIONS.filter(f => (f.prestige || 0) >= 3 && f.t !== '관' && i.factionAlive(P, f.id) && !(U.won || []).includes(f.id) && !(U.allied || []).includes(f.id) && (!C || f.id !== C.wid)).map(f => f.id);
    const f = ids.map(id => LIFE().facDef(id)).filter(Boolean).sort((a, b) => (b.prestige || 0) - (a.prestige || 0) || (b.size || 0) - (a.size || 0))[0];
    S.v.foe = f ? f.n : '남은 큰 세력들'; S.v.foeId = f ? f.id : null; S.v.coal = U.coal ? 1 : 0;
    S.n.lead = i.makeNpc(P, f ? `${f.n}의 ${ARC().topWord(f)}` : '연합의 맹주', [0, 1]); S.n.lead.org = S.v.foe;
  },
  steps: {
    start: {
      s: '{foe}의 {lead:이} 호위 하나 없이 내 진에 찾아왔다. 막사에 들어서자마자 갓을 벗었다. "싸우기 전에 얼굴을 한번 보고 싶었소. 천하를 쥐겠다는 사람이 어떤 얼굴인지."',
      read: ['혼자 온 것은 배짱이다. 밖에 숨겨 둔 사람은 없다.', '저쪽에서도 {lead}의 말이 가장 무겁다. 이 사람이 흔들리면 남은 세력들이 흔들린다.', '{lead:은} 함께 선 다른 수장들을 믿지 않는다. 오늘 온 것도 그 때문이다.'],
      ch: [
        { t: '저쪽의 틈을 짚는다', c: '지략', dc: 66, h: ['함께 선 자들 사이를 벌릴 수 있을 것 같다', '말이 통하지 않으면 저쪽이 더 단단해진다'],
          ok: { t: '함께 선 수장들이 뒤로 무엇을 주고받는지 하나씩 짚었다. {lead}의 얼굴이 굳었다. 그달이 가기 전에 그쪽 깃발 몇이 내려갔다.', set: { arcOk: 1 }, run(P, S, i) { const U = P.unify; if (U && U.coal) { U.coal = null; i.say(P, '나를 막겠다고 모였던 연합이 흩어졌다.', 'big', P.month); } } },
          bad: { t: '{lead:은} 끝까지 표정이 흔들리지 않았다. "그런 말로 흩어질 사이였으면 애초에 모이지도 않았소."', set: { arcOk: 1 } } },
        { t: '손을 잡자고 청한다', c: '풍모', dc: 70, need: (P, S) => !!S.v.foeId, h: ['싸우지 않고 거둘 수 있을 것 같다', '저쪽은 제 문을 스스로 지키겠다는 약조를 원할 것이다'],
          ok: { t: '긴 이야기 끝에 {lead:이} 술잔을 들었다. "천하를 쥐더라도 우리 문은 우리가 지키겠소. 그 약조면 되오." {foe:이} 맹약으로 내 깃발 아래 들어왔다.', set: { arcOk: 1 }, run(P, S, i) { const U = P.unify; if (U && S.v.foeId && !U.allied.includes(S.v.foeId)) { U.allied.push(S.v.foeId); if (U.coal) U.coal.ids = U.coal.ids.filter(x => x !== S.v.foeId); P.events.push(`${P.age}세에 ${S.v.foe}${i.J(S.v.foe, '을를').slice(-1)} 맹약으로 거두었다`); } } },
          bad: { t: '"싸움터에서 봅시다." {lead:이} 갓을 다시 쓰고 나갔다.', set: { arcOk: 1 } } },
        { t: '돌려보낸다. 결판은 싸움터에서', h: ['내 쪽 사람들의 기세가 오를 것 같다', ''],
          ok: { t: '"얼굴은 보았으니 됐소. 다음에는 칼로 봅시다." {lead:이} 웃으며 나갔다. 그 이야기를 들은 내 쪽 사람들의 기세가 올랐다.', set: { arcOk: 1 }, fx: ['fame+100000'] } },
      ] },
  },
}, done);

// ---------- 일통 3 · 선포 ----------
CH.arc_unify_crown = Object.assign({
  n: '선포의 날', first: 'start',
  init(P, S) { S.v.flag = P.arcs.unify.v.flag; },
  steps: {
    start: {
      s: '선포의 날, {flag}의 깃발 아래로 천하의 문파와 세가가 사람을 보냈다. 단 아래로 깃발이 끝없이 늘어섰다. 처음 칼을 들던 날이 아득했다. 모두가 내가 무엇을 말할지 기다렸다.',
      ch: [
        { t: '천하에 하나의 법을 세운다', h: ['강호가 하나의 규율 아래 놓일 것 같다', ''],
          ok: { t: '"오늘부터 강호의 일은 이 깃발 아래서 판가름한다." 단 아래가 한참 조용하다가, 누군가 먼저 무릎을 꿇었다. 물결처럼 모두가 따랐다.', set: { arcOk: 1 } } },
        { t: '문파마다 제 문을 지키게 하고 맹약만 남긴다', h: ['저마다 제 땅을 지키며 한 깃발을 따를 것 같다', ''],
          ok: { t: '"각자의 문은 각자가 지킨다. 다만 서로 칼을 겨누는 날은 오늘로 끝이다." 단 아래에서 늙은 장문인 하나가 눈을 감고 고개를 끄덕였다.', set: { arcOk: 1 } } },
      ] },
  },
}, done);
})(typeof window !== 'undefined' ? window : globalThis);
