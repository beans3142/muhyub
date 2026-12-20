// 「뒷배의 보복」(engine/act.js 형식, 2026-12-20).
// 전에는 누가 와도 「맞서 싸운다 · 배상금을 낸다 · 자리를 피한다」 셋이었고, 이기면 「보복을 물리쳤다」 한 줄이었다.
// 여기서는 보복하러 온 쪽의 속을 먼저 정한다(engine/life.js threatYear가 부른다. 판정·싸움은 엔진 함수 그대로).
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
      if (me.proud || c.gap >= 1 || me.hot) out.push({ id: 'duel', t: '대장과 일대일로 끝내자고 한다', hint: '이기면 졸개들은 물러날 것 같다', res: () => ({ beats: [['me', '', c.P.age < 20 ? '졸개들은 물려라. 너하고 나하고 끝내자.' : '졸개들은 물리시오. 당신과 나, 둘이서 끝냅시다.'], ['ld', '{ld|이가} 입꼬리를 올렸다.', c.mo === 'money' ? W(c, '…좋다. 대신 지면 값은 두 배다.', '…좋소. 대신 지면 값은 두 배요.') : W(c, '좋다.', '좋소.')]], pre: '칼을 뽑는다', go: function* (c) { return yield* brawl(c, true); } }) });
      if (P.wealth >= c.cost) out.push({ id: 'pay', t: c.mo === 'money' ? '부르는 값을 다 낸다' : '배상금을 낸다', hint: c.mo === 'money' ? c.cost2W : c.costW, res: () => ({ go: function* (c) {
        const amt = Math.min(P.wealth, c.mo === 'money' ? c.cost * 3 : c.cost); P.wealth -= amt;
        if (c.mo === 'blood') { i.say(P, A().render(c, [['nar', '전대를 내밀었다.'], ['ld', '{ld|이가} 전대를 받아 바닥에 내던졌다.', W(c, '내 아우 다리가 돈으로 붙느냐.', '내 아우 다리가 돈으로 붙소?')], ['nar', '돈은 돈대로 받아 가고, 돌아서는 눈빛은 그대로였다.']]), 'ng'); (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 2, who: c.a.t.who }); return; }
        i.repAdd(P, c.f.id, 10); i.addAch(P, '배상금');
        i.say(P, A().render(c, c.mo === 'money' ? [['nar', `${i.money(amt)}을 내주었다. {ld|은는} 전대를 흔들어 보며 웃었다.`], ['nar', '골목을 나서던 졸개 하나가 뒤돌아 말했다. 다음 달에 또 오겠다고.']] : [['nar', `${i.money(amt)}을 물어 주었다. {ld|이가} 구경꾼들 들으라고 큰 소리로 셈을 했다.`], ['nar', '그걸로 일은 덮였다.']]), 'muted');
        if (c.mo === 'money' && P.R() < 0.5) (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 1, who: c.a.t.who });
      } }) });
      // 말재주: 체면을 세워 준다 · 값을 깎는다
      if (me.tongue || me.sly || me.fair) out.push({ id: 'talk', t: c.mo === 'money' ? '부르는 값을 따져 깎는다' : '구경꾼들 앞에서 체면을 세워 준다', c: '지략', dc: c.mo === 'blood' ? 80 : c.mo === 'face' ? 40 : 55, res: (c, ok) => ({ go: function* (c) {
        if (ok && c.mo !== 'blood') {
          const amt = Math.min(P.wealth, Math.round(c.cost / 3)); P.wealth -= amt; i.repAdd(P, c.f.id, 8);
          i.say(P, A().render(c, c.mo === 'money' ? [['me', '', c.P.age < 20 ? '그 값이면 의원을 열 번 부르고 남는다. 약값만 받아 가라.' : '그 값이면 의원을 열 번 부르고 남소. 약값만 받아 가시오.'], ['nar', '구경꾼들 사이에서 웃음이 터졌다. {ld|이가} 얼굴을 붉히며 약값만 챙겨 돌아갔다.']]
            : [['nar', '구경꾼들이 다 보는 앞에서 {ld}에게 먼저 포권했다.'], ['me', '', c.P.age < 20 ? '{fac}의 이름을 몰라뵈었습니다. 약값은 제가 물겠습니다.' : '{fac}의 이름을 몰라봤소. 약값은 내가 물겠소.'], ['ld', '{ld|이가} 헛기침을 했다.', W(c, '…알면 됐다. 다음부턴 눈 똑바로 뜨고 다녀라.', '…알면 됐소. 다음부턴 조심하시오.')], ['nar', '{ld|은는} 구경꾼들을 한 번 둘러보고 졸개들을 물렸다.']]), 'ok');
          return;
        }
        return { open: c.mo === 'blood' ? [['nar', '말을 꺼내기도 전에 {ld|이가} 칼을 뽑았다.']] : [['nar', '말이 길어지자 {ld|이가} 손을 들었다. 졸개들이 담을 넘어 들어왔다.']], pre: '맞선다', go: function* (c) { return yield* brawl(c, false); } };
      } }) });
      // 정파 사문 사람: 사문에 알린다
      if (me.jeong && P.member && P.member.kind !== '고용') out.push({ id: 'sect', t: '사문에 알려 어른들께 맡긴다', hint: '보복은 막겠지만 사문에 빚이 남는다', res: () => ({ go: function* (c) {
        const m = P.member; m.merit = (m.merit || 0) - 3; i.repAdd(P, c.f.id, -5);
        i.say(P, A().render(c, [['nar', '그날 밤 사문에 서찰을 띄웠다. 사흘 뒤 사문의 어른 한 분이 제자 몇을 데리고 내려왔다.'], ['nar', '어른이 {fac}에 무슨 말을 전했는지는 모른다. {ld}의 무리는 그 뒤로 고을에 나타나지 않았다.'], ['nar', '돌아가는 길에 어른이 한마디 했다. 바깥에서 일을 벌였으면 끝맺음까지 생각하라고.']]), 'muted');
      } }) });
      // 사파·마교 사람: 내 뒤의 이름을 댄다
      if ((me.sapa || me.ma) && c.myFac) out.push({ id: 'name', t: `내 뒤에 ${c.myFac.n}${I().J(c.myFac.n, '이가').slice(-1)} 있다고 말한다`, hint: '물러날 것 같다. 위에 빚을 진다', res: () => ({ go: function* (c) {
        i.say(P, A().render(c, [['me', '', `나는 ${c.myFac.n}의 사람이다. {fac}에서 그걸 알고 왔나?`], ['nar', '{ld}의 얼굴이 굳었다. 졸개 하나가 그의 귀에 무어라 속삭였다.'], ['ld', '', W(c, '…오늘은 이만 간다.', '…오늘은 이만 가겠소.')], ['nar', `며칠 뒤 ${c.myFac.n}의 윗사람이 나를 불러 말했다. 이름을 빌렸으면 값을 하라고.`]]), 'muted');
        if (P.member) P.member.merit = (P.member.merit || 0) - 2;
      } }) });
      // 떠보러 온 자: 끌어들이는 말에 귀를 연다
      if (c.mo === 'test' && !P.member) out.push({ id: 'hear', t: '무슨 속셈으로 왔는지 묻는다', res: () => ({ beats: [['ld', '{ld|이가} 칼자루에서 손을 뗐다.', W(c, '{fac}에선 쓸 만한 놈을 버리지 않는다. {who} 일은 덮어 줄 테니 우리 쪽으로 와라.', '{fac}에선 쓸 만한 사람을 버리지 않소. {who} 일은 덮어 줄 테니 우리 쪽으로 오시오.')]], next: { title: '뒷배의 손', open: [], opts: c => [
        { id: 'no', t: '거절한다', res: () => ({ beats: [['ld', '{ld|이가} 어깨를 으쓱했다.', W(c, '아쉽군. 다음에 볼 땐 이렇게 웃으며 못 본다.', '아쉽구려. 다음엔 이렇게 웃으며 못 볼 거요.')]], go: function* (c) { (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 2, who: c.a.t.who }); } }) },
        { id: 'later', t: '생각해 보겠다며 돌려보낸다', res: () => ({ beats: [['nar', '{ld|은는} 졸개들을 물리고 돌아갔다. 문간에 {fac}의 표식이 새겨진 동전 한 닢이 놓여 있었다.']], go: function* (c) { i.repAdd(P, c.f.id, 10); } }) },
      ] } }) });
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
    (c.me.ma || c.me.sapa || c.me.cold) && { id: 'kill', t: '뒤탈이 없게 끝을 낸다', hint: '이름이 더러워진다. 원한은 깊어진다', res: () => ({ beats: [['nar', '칼을 내리그었다. 구경꾼들이 비명을 지르며 흩어졌다.']], go: function* (c) { i.addFame(P, 80, 'infamy'); P.align = Math.max(-100, P.align - 6); i.repAdd(P, c.f.id, -20); if (P.R() < 0.6) (P.threats = P.threats || []).push({ fid: c.f.id, y: P.year + 2, who: c.label.ld }); } }) },
  ].filter(Boolean) };
}
})(typeof window !== 'undefined' ? window : globalThis);
