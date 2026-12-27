// 「뒷배의 보복」(src/engine/events/act.js 형식, 2026-12-20).
// 전에는 누가 와도 「맞서 싸운다 · 배상금을 낸다 · 자리를 피한다」 셋이었고, 이기면 「보복을 물리쳤다」 한 줄이었다.
// 여기서는 보복하러 온 쪽의 속을 먼저 정한다(src/engine/life.js threatYear가 부른다. 판정·싸움은 엔진 함수 그대로).
//  face  체면: 뒷배는 동네 사람들 앞에서 체면만 서면 된다. 대장이 자꾸 구경꾼 쪽을 본다
//  blood 피값: 내게 맞은 자가 대장의 아우·의형제다. 돈으로는 안 끝난다
//  money 뜯기: 보복은 핑계고 돈을 뜯으러 왔다. 부르는 값이 터무니없다
//  test  떠보기: 내가 세면 아예 끌어들이려 한다(내 경지가 대장보다 높을 때만)
// 선택지는 나에게서 나온다: 말재주가 있으면 체면을 세워 주거나 값을 깎고, 자존심이 세거나 경지가 높으면 대장과 일대일로 끝내자 하고,
// 정파 사문 사람은 사문에 알리고, 사파·마교 사람은 내 뒤의 이름을 댄다. 이기면 무릎 꿇은 대장을 어떻게 할지 한 번 더 고른다.
(function (G) {
'use strict';
const I = () => G.LIFE._in, A = () => G.LIFE.ACT;
// 대장의 말씨: 나이 어린 나에게는 해라, 어른에게는 하오
const W = (c, low, hao) => (c.P.age < 20 ? low : hao);

G.ACTS = G.ACTS || {};
G.ACTS.px_threat = {
  gap: 0, max: null,
  ctx: (P, t) => {
    const a = t.arg; if (!a) return null;
    const i = I(), f = a.f, g = a.g, ld = g.leader;
    const c = { a, f, g, cast: { ld }, label: { ld: ld.name, fac: f.n, who: a.t.who, men: i.menWord(g.men) } };
    c.cost = 100 + (f.prestige || 1) * 100;
    c.costW = i.money(c.cost); c.cost2W = i.money(c.cost * 3);
    c.gap = (P.realm || 0) - (ld.realm || 0);
    const mine = P.member && i.facDef(P.member.fid);
    c.myFac = mine && (mine.prestige || 0) >= (f.prestige || 1) ? mine : null;
    return c;
  },
  happen: [{ id: 'come', again: true, title: '뒷배의 보복', main: 'ld', w: () => 1,
    mo: { face: 3, blood: 2, money: c => (c.f.t === '사' || c.f.lad === 'bandit' ? 3 : 1), test: c => (c.gap >= 1 ? 2.5 : 0) },
    open: c => {
      const b = [['nar', '{who}의 일로 {fac}에서 사람을 보냈다. {men}이 문 앞에 섰다.']];
      if (c.mo === 'blood') b.push(['ld', '맨 앞의 {ld|이가} 칼자루를 쥔 채 말했다.', W(c, '네가 내 아우를 그 꼴로 만들었느냐.', '당신이 내 아우를 그 꼴로 만들었소?')]);
      else if (c.mo === 'money') b.push(['ld', '맨 앞의 {ld|이가} 손가락을 펴 보였다.', W(c, `약값에 체면값까지 ${c.cost2W}. 오늘 안에 내놔라.`, `약값에 체면값까지 ${c.cost2W}. 오늘 안에 내시오.`)]);
      else if (c.mo === 'test') b.push(['ld', '맨 앞의 {ld|이가} 나를 아래위로 훑었다.', W(c, '{who|을를} 눕힌 게 너라고? 어디 한번 보자.', '{who|을를} 눕힌 게 당신이오? 어디 한번 봅시다.')]);
      else b.push(['ld', '맨 앞의 {ld|이가} 목소리를 높였다.', W(c, '{fac}의 사람을 건드리고 무사할 줄 알았느냐.', '{fac}의 사람을 건드리고 무사할 줄 알았소?')]);
      // 눈 밝은 사람만 속을 읽는다
      if (c.me.sharp || c.gap >= 2) b.push(['nar', c.mo === 'face' ? '말은 거친데 {ld}의 눈이 자꾸 구경꾼 쪽으로 간다. 이 사람에게 필요한 건 피가 아니라 체면이다.'
        : c.mo === 'blood' ? '눈가가 붉다. 이 사람은 돈 이야기를 들으러 온 게 아니다.'
        : c.mo === 'money' ? '부르는 값이 약값의 몇 곱절이다. 보복은 핑계고 돈을 뜯으러 왔다.'
        : '칼을 뽑을 기색이 없다. 싸우러 온 게 아니라 나를 재러 왔다.']);
      else b.push(['nar', '골목에 구경꾼들이 모여들었다.']);
      return b;
    },
    opts: c => {
      const me = c.me, P = c.P, i = I(), out = [];
      out.push({ id: 'fight', t: me.hot ? '먼저 칼을 뽑는다' : '맞서 싸운다', hint: '무리 싸움', res: () => ({ go: function* (c) { return yield* brawl(c, false); } }) });
      if (me.proud || c.gap >= 1 || me.hot) out.push({ me: 1, id: 'duel', t: '대장과 일대일로 끝내자고 한다', hint: '이기면 졸개들은 물러날 것 같다', res: () => ({ beats: [['me', '', c.P.age < 20 ? '졸개들은 물려라. 너하고 나하고 끝내자.' : '졸개들은 물리시오. 당신과 나, 둘이서 끝냅시다.'], ['ld', '{ld|이가} 입꼬리를 올렸다.', c.mo === 'money' ? W(c, '…좋다. 대신 지면 값은 두 배다.', '…좋소. 대신 지면 값은 두 배요.') : W(c, '좋다.', '좋소.')]], pre: '칼을 뽑는다', go: function* (c) { return yield* brawl(c, true); } }) });
      if (P.wealth >= c.cost) out.push({ id: 'pay', t: c.mo === 'money' ? '부르는 값을 다 낸다' : '배상금을 낸다', hint: c.mo === 'money' ? c.cost2W : c.costW, res: () => ({ go: function* (c) {
        const amt = Math.min(P.wealth, c.mo === 'money' ? c.cost * 3 : c.cost); P.wealth -= amt;
        if (c.mo === 'blood') { i.say(P, A().render(c, [['nar', '전대를 내밀었다.'], ['ld', '{ld|이가} 전대를 받아 바닥에 내던졌다.', W(c, '내 아우 다리가 돈으로 붙느냐.', '내 아우 다리가 돈으로 붙소?')], ['nar', '돈은 돈대로 받아 가고, 돌아서는 눈빛은 그대로였다.']]), 'ng'); (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 2, who: c.a.t.who }); return; }
        i.repAdd(P, c.f.id, 10); i.addAch(P, '배상금');
        i.say(P, A().render(c, c.mo === 'money' ? [['nar', `${i.money(amt)}을 내주었다. {ld|은는} 전대를 흔들어 보며 웃었다.`], ['nar', '골목을 나서던 졸개 하나가 뒤돌아 말했다. 다음 달에 또 오겠다고.']] : [['nar', `${i.money(amt)}을 물어 주었다. {ld|이가} 구경꾼들 들으라고 큰 소리로 셈을 했다.`], ['nar', '그걸로 일은 덮였다.']]), 'muted');
        if (c.mo === 'money' && P.R() < 0.5) (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 1, who: c.a.t.who });
      } }) });
      // 말재주: 체면을 세워 준다 · 값을 깎는다
      if (me.tongue || me.sly || me.fair) out.push({ me: 1, id: 'talk', t: c.mo === 'money' ? '부르는 값을 따져 깎는다' : '구경꾼들 앞에서 체면을 세워 준다', c: '지략', dc: c.mo === 'blood' ? 80 : c.mo === 'face' ? 40 : 55, res: (c, ok) => ({ go: function* (c) {
        if (ok && c.mo !== 'blood') {
          const amt = Math.min(P.wealth, Math.round(c.cost / 3)); P.wealth -= amt; i.repAdd(P, c.f.id, 8);
          i.say(P, A().render(c, c.mo === 'money' ? [['me', '', c.P.age < 20 ? '그 값이면 의원을 열 번 부르고 남는다. 약값만 받아 가라.' : '그 값이면 의원을 열 번 부르고 남소. 약값만 받아 가시오.'], ['nar', '구경꾼들 사이에서 웃음이 터졌다. {ld|이가} 얼굴을 붉히며 약값만 챙겨 돌아갔다.']]
            : [['nar', '구경꾼들이 다 보는 앞에서 {ld}에게 먼저 포권했다.'], ['me', '', c.P.age < 20 ? '{fac}의 이름을 몰라뵈었습니다. 약값은 제가 물겠습니다.' : '{fac}의 이름을 몰라봤소. 약값은 내가 물겠소.'], ['ld', '{ld|이가} 헛기침을 했다.', W(c, '…알면 됐다. 다음부턴 눈 똑바로 뜨고 다녀라.', '…알면 됐소. 다음부턴 조심하시오.')], ['nar', '{ld|은는} 구경꾼들을 한 번 둘러보고 졸개들을 물렸다.']]), 'ok');
          return;
        }
        return { open: c.mo === 'blood' ? [['nar', '말을 꺼내기도 전에 {ld|이가} 칼을 뽑았다.']] : [['nar', '말이 길어지자 {ld|이가} 손을 들었다. 졸개들이 담을 넘어 들어왔다.']], pre: '맞선다', go: function* (c) { return yield* brawl(c, false); } };
      } }) });
      // 정파 사문 사람: 사문에 알린다
      if (me.jeong && P.member && P.member.kind !== '고용') out.push({ me: 1, id: 'sect', t: '사문에 알려 어른들께 맡긴다', hint: '보복은 막겠지만 사문에 빚이 남는다', res: () => ({ go: function* (c) {
        const m = P.member; m.merit = (m.merit || 0) - 3; i.repAdd(P, c.f.id, -5);
        i.say(P, A().render(c, [['nar', '그날 밤 사문에 서찰을 띄웠다. 사흘 뒤 사문의 어른 한 분이 제자 몇을 데리고 내려왔다.'], ['nar', '어른이 {fac}에 무슨 말을 전했는지는 모른다. {ld}의 무리는 그 뒤로 고을에 나타나지 않았다.'], ['nar', '돌아가는 길에 어른이 한마디 했다. 바깥에서 일을 벌였으면 끝맺음까지 생각하라고.']]), 'muted');
      } }) });
      // 사파·마교 사람: 내 뒤의 이름을 댄다
      if ((me.sapa || me.ma) && c.myFac) out.push({ me: 1, id: 'name', t: `내 뒤에 ${c.myFac.n}${I().J(c.myFac.n, '이가').slice(-1)} 있다고 말한다`, hint: '물러날 것 같다. 위에 빚을 진다', res: () => ({ go: function* (c) {
        i.say(P, A().render(c, [['me', '', `나는 ${c.myFac.n}의 사람이다. {fac}에서 그걸 알고 왔나?`], ['nar', '{ld}의 얼굴이 굳었다. 졸개 하나가 그의 귀에 무어라 속삭였다.'], ['ld', '', W(c, '…오늘은 이만 간다.', '…오늘은 이만 가겠소.')], ['nar', `며칠 뒤 ${c.myFac.n}의 윗사람이 나를 불러 말했다. 이름을 빌렸으면 값을 하라고.`]]), 'muted');
        if (P.member) P.member.merit = (P.member.merit || 0) - 2;
      } }) });
      // 떠보러 온 자: 끌어들이는 말에 귀를 연다
      if (c.mo === 'test' && !P.member) out.push({ me: 1, id: 'hear', t: '무슨 속셈으로 왔는지 묻는다', res: () => ({ beats: [['ld', '{ld|이가} 칼자루에서 손을 뗐다.', W(c, '{fac}에선 쓸 만한 놈을 버리지 않는다. {who} 일은 덮어 줄 테니 우리 쪽으로 와라.', '{fac}에선 쓸 만한 사람을 버리지 않소. {who} 일은 덮어 줄 테니 우리 쪽으로 오시오.')]], next: { title: '뒷배의 손', open: [], opts: c => [
        { id: 'no', t: '거절한다', res: () => ({ beats: [['ld', '{ld|이가} 어깨를 으쓱했다.', W(c, '아쉽군. 다음에 볼 땐 이렇게 웃으며 못 본다.', '아쉽구려. 다음엔 이렇게 웃으며 못 볼 거요.')]], go: function* (c) { (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 2, who: c.a.t.who }); } }) },
        { id: 'what', t: '들어가면 무슨 일을 하게 되는지 묻는다', res: () => ({ beats: [['ld', '{ld|이가} 손가락을 하나씩 꼽았다.', W(c, '짐 지키고, 빚 받고, 가끔 오늘 같은 심부름. 남들보다 세 배는 받는다.', '짐 지키고, 빚 받고, 가끔 오늘 같은 심부름이오. 남들보다 세 배는 받소.')], ['nar', '오늘 같은 심부름이라는 말에 졸개 하나가 고개를 숙였다. 며칠 생각하겠다고 하자 {ld|은는} 재촉하지 않고 돌아갔다.']], go: function* (c) { i.repAdd(P, c.f.id, 5); } }) },
        { id: 'hurtman', t: '{who}에게 약값이나 전해 달라며 돈을 쥐여 준다', hint: '빚은 갚되 들어가지는 않는다', res: () => ({ beats: [['ld', '{ld|이가} 돈을 받아 들고 나를 다시 보았다.', W(c, '이상한 놈이군. 전해는 주마.', '이상한 사람이구려. 전해는 주겠소.')]], go: function* (c) { P.wealth = Math.max(0, P.wealth - Math.min(P.wealth, 10)); i.repAdd(P, c.f.id, 8); } }) },
        { id: 'spar', t: '나를 데려가려면 먼저 이겨 보라고 한다', hint: '떠보러 온 자를 떠본다', res: () => ({ beats: [['ld', '{ld|이가} 겉옷을 졸개에게 던졌다.', W(c, '그 말을 기다렸다.', '그 말을 기다렸소.')]], pre: '맞선다', go: function* (c) { return yield* brawl(c, true); } }) },
        { id: 'chief', t: '심부름꾼 말고 윗사람이 직접 오라고 한다', hint: '값을 올리는 말', c: '위압', dc: 45, res: (c, ok) => ok
          ? { beats: [['nar', '{ld|이가} 웃음을 거두었다. 졸개들이 서로의 눈치를 보았다.'], ['ld', '', W(c, '…그대로 전하마. 후회는 마라.', '…그대로 전하겠소. 후회는 마시오.')]], go: function* (c) { i.repAdd(P, c.f.id, 6); i.addFame(P, 20); } }
          : { beats: [['ld', '{ld|이가} 코웃음을 쳤다.', W(c, '네 이름값이 거기까지는 아니다.', '당신 이름값이 거기까지는 아니오.')], ['nar', '졸개들의 웃음소리가 골목을 돌아 나갔다.']] } },
        { id: 'friend', t: '무리에는 안 들어가도 술은 함께하자고 한다', res: () => ({ beats: [['nar', '{ld|은는} 졸개들을 먼저 보내고 문턱에 걸터앉았다. 한 병을 다 비우도록 들어오라는 말은 다시 하지 않았다.'], ['ld', '일어서며 {ld|이가} 말했다.', W(c, '이 문은 다른 놈이 두드려도 열어 주지 마라.', '이 문은 다른 놈이 두드려도 열어 주지 마시오.')]], go: function* (c) { i.repAdd(P, c.f.id, 7); } }) },
        { id: 'past', t: '당신은 왜 거기 들어갔느냐고 되묻는다', res: () => ({ beats: [['ld', '{ld|이가} 한참 골목 끝을 보았다.', W(c, '…배가 고팠다. 그뿐이다.', '…배가 고팠소. 그뿐이오.')], ['nar', '그 뒤로 말이 끊겼다. {ld|은는} 문간에 표식을 두고 가려다 도로 집어넣었다.']], go: function* (c) { i.repAdd(P, c.f.id, 3); } }) },
        { id: 'later', t: '생각해 보겠다며 돌려보낸다', res: () => ({ beats: [['nar', '{ld|은는} 졸개들을 물리고 돌아갔다. 문간에 {fac}의 표식이 새겨진 동전 한 닢이 놓여 있었다.']], go: function* (c) { i.repAdd(P, c.f.id, 10); } }) },
      ] } }) });
      // 누구에게나 열리는 길(4차 재검수 p25): 대응 층이 붙지 않는 장면이라 여기에 직접 둔다
      const clash = (beats) => ({ beats, pre: '맞선다', go: function* (c) { return yield* brawl(c, false); } }); // 말이 틀어져 싸움으로
      const calm = (rep, beats, again) => ({ beats, go: function* (c) { if (rep) i.repAdd(P, c.f.id, rep); if (again && P.R() < again) (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 2, who: c.a.t.who }); } }); // 이번은 물러간다
      out.push({ id: 'why', t: '그날 있었던 일을 처음부터 말한다', hint: '누가 먼저였는지', c: '언변', dc: c.mo === 'blood' ? 55 : c.mo === 'money' ? 75 : 50, res: (c, ok) => ok
        ? calm(3, [['nar', '먼저 손을 댄 쪽이 누구였는지, 무슨 말이 오갔는지 빠짐없이 말했다. 구경꾼 하나가 저도 보았다고 거들었다.'], ['ld', '{ld|이가} 졸개들을 돌아보았다.', W(c, '…들은 이야기와 다르군. 돌아가서 물어보마.', '…들은 이야기와 다르구려. 돌아가서 물어보겠소.')]], 0.25)
        : clash([['ld', '{ld|이가} 말을 잘랐다.', W(c, '핑계는 저승에서 대라.', '핑계는 저승에서 대시오.')]]) });
      out.push({ id: 'sorry', t: '때린 것은 지나쳤다고 먼저 사과한다', hint: c.mo === 'face' ? '이 사람에겐 이 말이 필요할지도' : '낯은 깎인다', c: '성품', dc: c.mo === 'face' ? 35 : c.mo === 'blood' ? 60 : 65, res: (c, ok) => ok
        ? { beats: [['nar', '구경꾼들 앞에서 허리를 굽혔다. 골목이 조용해졌다.'], ['ld', '{ld|이가} 칼자루에서 손을 뗐다.', c.mo === 'blood' ? W(c, '…내 아우에게도 그리 말해라. 일어나 앉거든.', '…내 아우에게도 그리 말하시오. 일어나 앉거든.') : W(c, '그 말이 먼저 나왔어야지.', '그 말이 먼저 나왔어야 했소.')]], go: function* (c) { i.repAdd(P, c.f.id, 6); i.addFame(P, -10); } }
        : clash([['nar', '굽힌 허리 위로 웃음소리가 떨어졌다. 졸개 하나가 등을 밀쳤다.']]) });
      out.push({ id: 'gate', t: '문을 등지고 서서 들어오지 못하게 막는다', hint: '좁은 데서 하나씩', res: () => clash([['nar', '문틀에 등을 붙이고 섰다. 한꺼번에 들어올 수 있는 건 둘까지였다. 뒤에 선 졸개들이 발돋움을 했다.'], ['ld', '{ld|이가} 혀를 찼다.', W(c, '머리는 쓰는구나.', '머리는 쓰는구려.')]]) });
      out.push({ id: 'glare', t: '칼을 뽑지 않고 한 사람씩 눈을 맞춘다', hint: '겁먹는 쪽이 진다', c: '위압', dc: Math.max(30, 60 - c.gap * 12), res: (c, ok) => ok
        ? calm(0, [['nar', '맨 뒤의 졸개부터 눈을 내렸다. 눈길이 앞줄로 옮겨 올 때마다 발소리가 한 걸음씩 물러났다.'], ['ld', '마지막에 {ld|이가} 침을 삼켰다.', W(c, '…오늘은 전갈만 하러 왔다.', '…오늘은 전갈만 하러 왔소.')]], 0.4)
        : clash([['nar', '눈을 맞추던 졸개 하나가 겁에 질려 먼저 칼을 뽑았다. 하나가 뽑자 모두 뽑았다.']]) });
      out.push({ id: 'gov', t: '아이를 시켜 포쾌를 불러오게 한다', hint: '올 때까지 버텨야 한다', c: '지략', dc: c.f.t === '사' || c.f.lad === 'bandit' ? 50 : 65, res: (c, ok) => ok
        ? calm(-5, [['nar', '말을 길게 끌었다. 약값을 묻고, 다친 데를 묻고, 의원 이름까지 물었다. 골목 끝에서 방망이 소리가 났다.'], ['ld', '{ld|이가} 나를 노려보며 돌아섰다.', W(c, '포졸 뒤에 숨는 건 오늘뿐이다.', '포졸 뒤에 숨는 건 오늘뿐이오.')]], 0.5)
        : clash([['nar', '아이가 골목을 빠져나가기도 전에 졸개에게 잡혀 왔다. 아이의 울음이 그치기 전에 칼이 뽑혔다.']]) });
      out.push({ id: 'crowd', t: '구경꾼들에게 증인이 되어 달라고 외친다', hint: '보는 눈이 많으면 말이 달라진다', c: '풍모', dc: c.mo === 'face' ? 40 : 60, res: (c, ok) => ok
        ? calm(0, [['nar', '떡 장수가 먼저 앞으로 나왔다. 뒤이어 하나둘 걸음을 옮겼다. 스물 남짓한 사람이 두 무리 사이에 섰다.'], ['nar', '{ld|은는} 사람들의 얼굴을 훑어보고 졸개들에게 턱짓을 했다. 이 고을에서 계속 장사를 해야 하는 건 저쪽도 마찬가지였다.']], 0.35)
        : clash([['nar', '구경꾼들이 눈을 피하며 한 걸음씩 물러났다. 골목이 갑자기 넓어졌다.']]) });
      out.push({ id: 'wine', t: '안으로 들여 술상부터 차린다', hint: '칼은 문간에 두고', c: '성품', dc: c.mo === 'test' ? 35 : c.mo === 'face' ? 45 : c.mo === 'money' ? 50 : 70, res: (c, ok) => ok
        ? calm(6, [['nar', '졸개들은 마당에 앉히고 {ld|과와} 마주 앉았다. 첫 잔은 서로 마시지 않았고, 셋째 잔부터는 말이 나왔다.'], ['ld', '{ld|이가} 잔을 비우고 일어섰다.', W(c, '맞은 놈한테는 내가 말해 두지.', '맞은 놈한테는 내가 말해 두겠소.')]], 0.2)
        : clash([['nar', '{ld|이가} 술상을 발로 밀었다. 잔이 마루를 구르는 소리에 졸개들이 일어섰다.']]) });
      if (P.age >= 15) out.push({ id: 'lure', t: '뒷문으로 빠져 좁은 골목으로 끌어들인다', hint: '무리를 길게 늘어뜨린다', res: () => clash([['nar', '골목을 세 번 꺾자 발소리가 길게 늘어졌다. 맨 앞에 따라온 것은 {ld} 하나와 졸개 둘뿐이었다. 거기서 돌아섰다.']]) });
      out.push({ id: 'flee', t: me.timid ? '밤을 틈타 고을을 빠져나간다' : '자리를 피해 다른 고을로 간다', res: () => ({ go: function* (c) { i.relocate(P, i.nearPlace(P, 140)); i.say(P, A().render(c, [['nar', `그날 밤 짐을 꾸려 ${i.J(i.atText(P), '으로')} 몸을 피했다.`]]), 'muted'); } }) });
      return out;
    } }],
};
// 싸움, 이기면 무릎 꿇은 대장을 어떻게 할지
function* brawl(c, duel) {
  const P = c.P, i = I(), g = c.g;
  const many = !duel && (P.men || 0) + (P.force ? P.force.men : 0) > 0;
  const r = many ? yield* i.groupFight(P, g) : yield* i.fight(P, g.leader, { lethal: !duel });
  if (!P.alive) return null;
  if (!r.win) {
    if (duel && c.mo === 'money') { const amt = Math.min(P.wealth, c.cost * 2); P.wealth -= amt; i.say(P, A().render(c, [['nar', `졌다. 약속대로 ${i.money(amt)}을 내주었다.`]]), 'ng'); }
    else if (duel) i.say(P, A().render(c, [['nar', '졌다. {ld|이가} 칼을 거두며 졸개들을 데리고 돌아갔다. 일은 그걸로 끝났다고 했다.']]), 'ng');
    return null;
  }
  i.addFame(P, 150); i.addAch(P, '뒷배를 꺾다');
  return { title: '무릎 꿇은 대장', open: [['nar', duel ? '{ld|이가} 칼을 떨어뜨리고 무릎을 꿇었다. 졸개들이 슬금슬금 뒤로 물러났다.' : '졸개들이 흩어졌다. {ld|이가} 피 묻은 손으로 땅을 짚고 나를 올려다보았다.']], opts: c => [
    { id: 'spare', t: '돌려보낸다', res: () => ({ beats: [['me', '', c.P.age < 20 ? '가서 {fac}에 전해라. 다시 오면 그땐 안 봐준다고.' : '가서 {fac}에 전하시오. 다시 오면 그땐 안 봐준다고.'], ['nar', '{ld|은는} 말없이 일어나 절뚝이며 골목을 나갔다.']], go: function* (c) { i.repAdd(P, c.f.id, 5); if (c.mo === 'blood' && P.R() < 0.4) (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 3, who: c.a.t.who }); } }) },
    { id: 'ask', t: '누가 보냈는지 캐묻는다', c: '지략', dc: 45, res: (c, ok) => ok
      ? { beats: [['ld', '{ld|이가} 한참 버티다 입을 열었다.', W(c, '…{fac}의 장부를 맡은 자가 시켰다. 소굴은 나루 뒤 창고다.', '…{fac}의 장부를 맡은 자가 시켰소. 소굴은 나루 뒤 창고요.')]], go: function* (c) { P.lair = { fid: c.f.id, y: P.year, who: c.label.ld, at: P.place }; (P.knownBackers = P.knownBackers || []).push(c.f.id); } }
      : { beats: [['nar', '{ld|은는} 끝내 입을 열지 않았다. 침을 뱉고 고개를 돌렸다.']] } },
    { id: 'heal', t: '상처를 싸매 주고 보낸다', hint: '원한의 매듭을 느슨하게', res: () => ({ beats: [['nar', '옷자락을 찢어 {ld}의 팔을 묶었다. {ld|은는} 묶는 손만 내려다보았다.'], ['ld', '골목을 나서다 {ld|이가} 돌아보지 않고 말했다.', W(c, '…다음에 와도 나는 안 온다.', '…다음에 와도 나는 안 오겠소.')]], go: function* (c) { i.repAdd(P, c.f.id, 8); P.align = Math.min(100, P.align + 2); } }) },
    { id: 'blade', t: '칼만 빼앗고 보낸다', hint: '돌아가서 설명할 거리를 준다', res: () => ({ beats: [['nar', '{ld}의 칼을 집어 문설주에 걸었다. 졸개들이 그 칼을 보고, 빈 칼집을 찬 대장을 보았다.'], ['nar', '며칠 동안 지나는 사람마다 문설주를 올려다보았다.']], go: function* (c) { i.addFame(P, 30); i.repAdd(P, c.f.id, -3); if (P.R() < 0.3) (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 3, who: c.label.ld }); } }) },
    { id: 'oath', t: '다시는 이 고을에 오지 않겠다는 맹세를 받는다', c: '위압', dc: 45, res: (c, ok) => ok
      ? { beats: [['ld', '{ld|이가} 이를 악물고 손가락을 깨물었다.', W(c, '…이 고을 땅은 밟지 않겠다.', '…이 고을 땅은 밟지 않겠소.')], ['nar', '피로 찍은 손도장이 문설주에 남았다. 구경꾼들이 그것을 돌아가며 들여다보았다.']], go: function* (c) { i.addFame(P, 20); } }
      : { beats: [['ld', '{ld|이가} 피 섞인 침을 뱉었다.', W(c, '맹세는 이긴 놈이나 믿는 거다.', '맹세는 이긴 쪽이나 믿는 거요.')], ['nar', '{ld|은는} 절뚝이며 제 발로 골목을 나갔다.']], go: function* (c) { if (P.R() < 0.4) (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 2, who: c.a.t.who }); } } },
    { id: 'pay', t: '부순 문과 살림값을 물리게 한다', hint: '셈은 셈대로', res: () => ({ beats: [['nar', '졸개들의 주머니까지 뒤집어 문값과 그릇값을 맞추었다. 구경하던 목수가 문값은 그보다 비싸다고 거들었다.'], ['nar', '{ld|은는} 빈 주머니를 뒤집은 채로 골목을 나갔다.']], go: function* (c) { P.wealth = (P.wealth || 0) + 20; i.repAdd(P, c.f.id, -3); } }) },
    { id: 'join', t: '차라리 내 밑에서 일하라고 한다', hint: '쉽게 고개를 끄덕일 사람은 아니다', res: () => ({ beats: [['ld', '{ld|이가} 어이없다는 듯 웃다가 옆구리를 움켜쥐었다.', c.mo === 'blood' ? W(c, '내 아우를 때린 손 밑에서? 죽어도 싫다.', '내 아우를 때린 손 밑에서? 죽어도 싫소.') : W(c, '그 말, 십 년만 일찍 듣지 그랬나.', '그 말, 십 년만 일찍 들었으면 좋았을 거요.')], ['nar', '그래도 일어서는 얼굴에서 독기는 조금 빠져 있었다.']], go: function* (c) { i.repAdd(P, c.f.id, 5); } }) },
    { id: 'why', t: '왜 이런 심부름을 하느냐고 묻는다', res: () => ({ beats: [['ld', '{ld|이가} 땅을 보고 말했다.', W(c, '안 하면 다음 차례가 나니까.', '안 하면 다음 차례가 나니까 그러오.')], ['nar', '그 말을 하고 나서 {ld|은는} 졸개들 쪽을 살폈다. 들은 사람이 없는지 보는 눈이었다.']], go: function* (c) { i.repAdd(P, c.f.id, 4); } }) },
    { id: 'gov', t: '묶어서 관아에 넘긴다', hint: '법대로. 저쪽은 잊지 않는다', res: () => ({ beats: [['nar', '포쾌가 {ld}의 얼굴을 보고 반가워했다. 벽에 붙은 방 가운데 하나를 떼어 냈다.'], ['ld', '끌려가던 {ld|이가} 고개를 돌렸다.', W(c, '옥은 언젠가 나오는 데다.', '옥은 언젠가 나오는 데요.')]], go: function* (c) { i.addFame(P, 30); i.repAdd(P, c.f.id, -10); if (P.R() < 0.4) (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 3, who: c.label.ld }); } }) },
    { id: 'send', t: '{fac}에 전할 글을 써서 품에 넣어 준다', hint: '여기서 끝내자는 글', c: '학식', dc: 45, res: (c, ok) => ok
      ? { beats: [['nar', '탓하는 말은 한 줄도 쓰지 않았다. 다친 사람 수를 양쪽 다 적고, 여기서 셈을 닫자고 썼다. {ld|은는} 글을 품에 넣고 소매로 눌렀다.'], ['nar', '한 달쯤 지나 답 대신 약재 한 첩이 왔다.']], go: function* (c) { i.repAdd(P, c.f.id, 10); } }
      : { beats: [['nar', '쓰다 보니 화난 대목이 자꾸 섞였다. 세 번 고쳐 쓴 글을 {ld|이가} 받아 갔다. 답은 오지 않았다.']] } },
    (c.me.ma || c.me.sapa || c.me.cold) && { id: 'kill', t: '뒤탈이 없게 끝을 낸다', hint: '이름이 더러워진다. 원한은 깊어진다', res: () => ({ beats: [['nar', '칼을 내리그었다. 구경꾼들이 비명을 지르며 흩어졌다.']], go: function* (c) { i.addFame(P, 80, 'infamy'); P.align = Math.max(-100, P.align - 6); i.repAdd(P, c.f.id, -20); if (P.R() < 0.6) (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 2, who: c.label.ld }); } }) },
  ].filter(Boolean) };
}
})(typeof window !== 'undefined' ? window : globalThis);
