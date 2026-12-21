// 「묵은 앙금」(engine/act.js 형식, 2026-12-21).
// 전에는 누가 무슨 일로 와도 「그때 일을 사과한다 · 보상을 내민다 · 모른 척한다」였고, 사과가 안 먹히면 역할(정보원·왈패…)에 따라 한 줄 벌이 왔다.
// 여기서는 찾아온 사람의 속을 먼저 정한다(engine/depth.js seedReturn이 부른다).
//  wound    상처: 그때 일이 아직 아프다. 사과 한마디를 듣고 싶다 — 외면당한 아이·노인·거지였던 사람이 많다
//  revenge  앙갚음: 그때 내게 당한 일을 갚으러 왔다 — 내게 혼난 왈패·도련님이었던 사람이 많다
//  leverage 약점: 그때 일을 쥐고 무언가를 뜯으려 한다 — 관아·하오문·전장에 자리 잡은 사람
//  test     떠보기: 이미 반쯤 털었다. 내가 달라졌는지 보러 왔다 — 오래 지난 일일수록
// 눈 밝은 사람(me.sharp)만 속이 단서로 보인다. 선택지는 나에게서 나온다(자존심·성미·말재주·경지).
(function (G) {
'use strict';
const I = () => G.LIFE._in, A = () => G.LIFE.ACT;
const GANG = /졸개|왈패|흑도|건달|산채/;

G.ACTS = G.ACTS || {};
G.ACTS.px_grudge = {
  gap: 0, max: null,
  ctx: (P, t) => {
    const a = t.arg; if (!a) return null;
    const n = a.n;
    return { a, n, cast: { n }, label: { n: n.name, who: a.who, why: a.why, ago: a.ago },
      bully: /왈패|골목대장|건달|부잣집|도련님|탐관|흑도/.test(a.was || ''), lever: /정보원|포두|관아|집사|하오문/.test(n.role || ''), gang: GANG.test(n.role || ''), grudge: a.grudge };
  },
  happen: [{ id: 'back', again: true, title: '묵은 앙금', main: 'n', w: () => 1,
    mo: {
      wound: c => (c.bully ? 0.5 : 3) * (/다정|수줍|속이 깊/.test(c.n.temper || '') ? 1.5 : 1),
      revenge: c => (c.bully ? 3 : 0.8) * (/고집|차갑|욕심/.test(c.n.temper || '') ? 1.5 : 1),
      leverage: c => (c.lever ? 3.5 : 0.3),
      test: c => (c.a.years >= 8 ? 2.5 : 0.6),
    },
    open: c => {
      const b = [['nar', '{ago} {why}. {who|이가} 그 일을 기억하고 있었다.']];
      b.push(['n', c.mo === 'revenge' ? '오늘은 내 앞을 막아섰다.' : '오늘은 먼저 말을 걸어왔다.',
        c.mo === 'wound' ? '나를 모르시겠소? 그날 일, 나는 하루도 안 잊었소.'
        : c.mo === 'revenge' ? '그때 내게 한 일, 오늘 그대로 돌려주러 왔소.'
        : c.mo === 'leverage' ? '그때 일을 아는 사람이 이 고을에 나 말고도 있을까 싶소.'
        : '오래간만이오. 그 사이 사람이 좀 달라졌는지 보고 싶었소.']);
      if (c.me.sharp || c.grudge) b.push(['nar', c.mo === 'wound' ? '목소리가 떨린다. 따지러 온 게 아니라 한마디를 듣고 싶어 온 사람이다.'
        : c.mo === 'revenge' ? '골목 끝에 낯선 사내 둘이 서성인다. 혼자 온 게 아니다.'
        : c.mo === 'leverage' ? '말끝마다 관아 이야기를 흘린다. 원하는 건 사과가 아니라 값이다.'
        : '눈빛에 날이 없다. 지난 일은 반쯤 털고 온 얼굴이다.']);
      else b.push(['nar', '눈빛이 곱지 않다.']);
      return b;
    },
    opts: c => {
      const me = c.me, P = c.P, i = I(), out = [];
      out.push({ id: 'sorry', t: me.proud ? '고개는 숙이지 않되 그때 일이 잘못이었다고 말한다' : '그때 일을 사과한다', c: '성품', dc: c.mo === 'wound' ? 35 : c.mo === 'test' ? 40 : 60, mod: () => (c.grudge ? 10 : 0) - (me.proud ? 5 : 0), res: (c, ok) => c.mo === 'leverage'
        ? { beats: [['me', '', me.proud ? '그때 일은 내가 틀렸소.' : '그때 일은 내가 잘못했소.'], ['n', '{n|이가} 웃었다.', '사과는 됐소. 사과로는 배가 안 부르니까.']], next: LEVER }
        : c.mo === 'revenge' && !ok ? { beats: [['me', '', '그때 일은 내가 잘못했소.'], ['n', '', '이제 와서? 그 말 들으려고 여기까지 온 줄 아시오?']], next: REVENGE }
        : ok ? { beats: [['me', '', me.proud ? '그때 일은 내가 틀렸소. 그건 인정하오.' : '그때 일은 내가 잘못했소. 미안하오.'], ['n', '{n|이가} 한참 말이 없다가 고개를 끄덕였다.', c.mo === 'test' ? '…그 말이면 됐소. 사람이 달라지긴 했구려.' : '…그때는 나도 어렸소.']], fx: ['bond+25'], go: function* () { i.addAch(P, '앙금을 풀다'); } }
        : { beats: [['me', '', '그때 일은 미안하게 됐소.'], ['n', '{n|이가} 고개를 돌렸다.', '말로는 누군들 못 하겠소.']], go: function* (c) { yield* fallout(c); } } });
      if (P.wealth >= 20) out.push({ id: 'pay', t: '보상을 내민다', hint: '스무 냥', res: () => c.mo === 'revenge'
        ? { beats: [['nar', '전대를 내밀었다.'], ['n', '{n|이가} 전대를 쳐서 떨어뜨렸다.', '돈으로 될 일이었으면 진작 잊었소.']], next: REVENGE }
        : c.mo === 'leverage' ? { beats: [['nar', '전대를 내밀었다. {n|이가} 무게를 가늠해 보더니 품에 넣었다.'], ['n', '', '시작치고는 나쁘지 않구려.']], fx: ['wealth-20'], next: LEVER }
        : { beats: [['nar', '전대를 내밀었다. {n|이가} 받아 넣었다.'], ['nar', c.mo === 'test' ? '받기는 했지만 눈빛이 식었다. 돈으로 덮을 줄은 알았다는 얼굴이었다.' : '얼굴은 풀리지 않았지만 더 따지지 않았다.']], fx: c.mo === 'test' ? ['wealth-20', 'bond+3'] : ['wealth-20', 'bond+10'], cls: 'muted' } });
      // 말재주·다정: 자리를 옮겨 술 한잔
      if (me.tongue || me.fair || /다정|쾌활/.test(Object.values(me).join(' '))) out.push({ id: 'drink', t: '객잔에서 술이나 한잔하자고 청한다', c: '지략', dc: c.mo === 'revenge' ? 75 : 45, res: (c, ok) => c.mo === 'leverage'
        ? { beats: [['nar', '술잔이 몇 순배 돌았다. {n|은는} 잔을 비울 때마다 「그때 일」을 꺼냈다.']], next: LEVER }
        : ok ? { beats: [['nar', '객잔 구석에 마주 앉았다. 첫 잔은 말없이 비웠다.'], ['n', '셋째 잔에서 {n|이가} 먼저 입을 열었다.', c.mo === 'revenge' ? '…그때 나도 잘한 건 없었소. 오늘은 술값이나 내시오.' : '그날 이후로 그 길을 못 지나다녔소. 이제는 지나다닐 수 있겠구려.']], fx: ['bond+20'] }
        : { beats: [['nar', '{n|은는} 내 말을 듣는 둥 마는 둥 하다가 돌아섰다.']], go: function* (c) { yield* fallout(c); } } });
      // 눈 밝은 사람: 무엇을 노리는지 짚는다
      if (me.sharp && (c.mo === 'leverage' || c.mo === 'revenge')) out.push({ id: 'call', t: c.mo === 'leverage' ? '무엇을 쥐고 왔는지 먼저 짚는다' : '골목 끝의 사내들을 턱짓으로 가리킨다', res: () => c.mo === 'leverage'
        ? { beats: [['me', '', '관아에 흘릴 거면 진작 흘렸겠지. 그 말을 들고 여기 온 건 값을 받고 싶어서 아니오?'], ['n', '{n}의 입꼬리가 굳었다.', '…눈치는 여전하구려.'], ['nar', '{n|은는} 더 말하지 않고 물러갔다. 그 뒤로 그 이야기는 고을에 돌지 않았다.']], fx: ['bond-5'] }
        : { beats: [['me', '', '저 둘까지 셋이오? 판을 벌일 거면 저 둘도 부르시오.'], ['n', '{n|이가} 이를 갈았다.', '…오늘은 운이 좋았소.']], fx: ['bond-5'] } });
      // 성미 급하거나 경지가 높은 사람: 받아친다
      if (me.hot || me.proud || (P.realm || 0) >= (c.n.realm || 0) + 2) out.push({ id: 'face', t: (P.realm || 0) >= (c.n.realm || 0) + 2 ? '칼자루에 손을 얹고 말없이 내려다본다' : '그래서 어쩌자는 거냐고 받아친다', res: () => (P.realm || 0) >= (c.n.realm || 0) + 2
        ? { beats: [['nar', '칼자루에 손을 얹었다. {n}의 눈이 내 손으로 내려갔다가 다시 올라왔다.'], ['n', '', c.mo === 'test' ? '…사람은 안 변했구려.' : '…오늘은 이만 가겠소.']], go: function* (c) { if (c.mo !== 'test') { c.n.bond = Math.min(c.n.bond || 0, -20); if (!c.n.rels.includes('원수')) c.n.rels.push('원수'); } else c.n.bond = (c.n.bond || 0) - 10; } }
        : c.mo === 'revenge' ? { beats: [['me', '', '그래서 어쩌자는 거요.'], ['n', '', '어쩌긴. 그때 맞은 만큼 맞아 보라는 거지.']], next: REVENGE }
        : { beats: [['me', '', '그래서 어쩌자는 거요.'], ['n', '{n|이가} 쓴웃음을 지었다.', '…그 말 한마디 들으러 왔는데. 됐소.']], go: function* (c) { yield* fallout(c); } } });
      out.push({ id: 'pass', t: me.cold ? '모르는 사람처럼 지나간다' : '모른 척한다', hint: '앙금이 남는다', res: () => c.mo === 'test'
        ? { beats: [['nar', '못 본 척 지나쳤다. 등 뒤에서 {n|이가} 혀를 찼다.']], fx: ['bond-8'], cls: 'muted' }
        : c.mo === 'revenge' ? { beats: [['nar', '못 본 척 지나치려는데 {n|이가} 앞을 막았다.']], next: REVENGE }
        : { beats: [['nar', '못 본 척 지나쳤다.']], go: function* (c) { yield* fallout(c); } } });
      return out;
    } }],
};
// 앙갚음: 판이 벌어진다
const REVENGE = c => ({ title: '앙갚음', open: [['nar', c.gang ? '골목 끝에서 {n}의 패거리가 몰려왔다.' : '{n|이가} 소매를 걷어붙였다.']], opts: c => [
  { id: 'fight', t: '맞선다', res: () => ({ go: function* (c) {
    const i = I(), P = c.P;
    if (c.gang && P.realm <= 3) { const e = i.makeNpc(P, '흑도 두목', [0, 1]); yield* i.fightAsk(P, e, '묵은 앙금', { lethal: P.realm >= 2, pMul: c.grudge ? 1.15 : 1 }); }
    else yield* i.fightAsk(P, c.n, '묵은 앙금', { pMul: c.grudge ? 1.15 : 1 });
    if (!c.n.rels.includes('원수')) c.n.rels.push('원수'); c.n.bond = Math.min(c.n.bond || 0, -20);
  } }) },
  { id: 'take', t: '한 대는 맞아 준다', c: '강골', dc: 45, res: (c, ok) => ok
    ? { beats: [['nar', '피하지 않았다. {n}의 주먹이 광대뼈에 꽂혔다. 비틀했지만 쓰러지지 않았다.'], ['n', '{n|이가} 주먹을 털며 한참 나를 보았다.', '…이걸로 그때 일은 셈 친 거요.']], fx: ['bond+15'] }
    : { beats: [['nar', '피하지 않았다. 주먹 한 대에 무릎이 꺾였다. {n|은는} 쓰러진 나를 내려다보다 침을 뱉고 갔다.']], fx: ['hurt:경상:얼굴', 'bond+5'] } },
  { id: 'run', t: '자리를 피한다', c: '순발', dc: 45, res: (c, ok) => ({ beats: ok ? [['nar', '골목을 꺾어 빠져나왔다. 등 뒤에서 {n}의 고함이 한참 따라왔다.']] : [['nar', '골목 끝이 막혀 있었다. 몇 대 맞고서야 빠져나왔다.']], fx: ok ? ['fame-30'] : ['hurt:경상:등', 'fame-30'], go: function* (c) { if (!c.n.rels.includes('원수')) c.n.rels.push('원수'); } }) },
] });
// 약점: 값을 부른다
const LEVER = c => ({ title: '약점', open: [['n', '{n|이가} 목소리를 낮췄다.', '석 달에 한 번, 쉰 냥이면 입을 다물겠소.']], opts: c => [
  c.P.wealth >= 50 && { id: 'pay', t: '값을 치른다', hint: '한 번으로 안 끝날 것 같다', res: () => ({ beats: [['nar', '쉰 냥을 건넸다. {n|은는} 세어 보지도 않고 품에 넣었다.']], fx: ['wealth-50'], go: function* (c) { (c.P.flags.leverY = c.P.year); } }) },
  { id: 'dare', t: '마음대로 하라고 한다', res: () => ({ go: function* (c) { yield* fallout(c, true); } }) },
  (c.me.sly || c.me.tongue || c.me.sharp) && { id: 'turn', t: '그쪽 약점을 되짚는다', c: '수읽기', dc: 55, res: (c, ok) => ok
    ? { beats: [['me', '', '관아 장부에서 빈 돈이 어디로 갔는지 나도 조금 아는데.'], ['nar', '{n}의 얼굴에서 핏기가 가셨다. 그는 아무 말 없이 돌아섰다.']], fx: ['bond-10'] }
    : { beats: [['me', '', '그쪽도 털어서 먼지 안 나는 몸은 아닐 텐데.'], ['n', '{n|이가} 코웃음을 쳤다.', '털어 보시오. 나는 관아 사람이오.']], go: function* (c) { yield* fallout(c, true); } } },
].filter(Boolean) });
// 앙금이 남았을 때: 찾아온 사람의 자리에 따라
function* fallout(c, lever) {
  const P = c.P, i = I(), n = c.n;
  // 뒤탈은 그 사람이 온 까닭을 따른다: 한마디를 들으러 온 사람은 관아에 고하지 않는다(2026-12-21 1배 QA)
  if (c.mo === 'wound' && !lever) { n.bond = Math.min(n.bond || 0, -10); i.say(P, `그 뒤로 ${i.J(n.name, '은는')} 길에서 나를 보면 먼저 길을 건너갔다.`, 'muted'); return; }
  if (!n.rels.includes('원수')) n.rels.push('원수'); n.bond = Math.min(n.bond || 0, -20);
  if (lever || c.mo === 'leverage') { const loss = Math.round(P.wealth * 0.15); P.wealth -= loss; i.say(P, `${i.J(n.name, '이가')} 내 뒤를 캐 관아에 흘렸다. 벌금과 뇌물로 ${i.money(loss)}이 샜다.`, 'ng'); }
  else if (c.mo === 'revenge' && c.gang && P.realm <= 3) { const e = i.makeNpc(P, '흑도 두목', [0, 1]); i.say(P, `며칠 뒤 ${i.J(n.name, '이가')} 패거리를 끌고 왔다.`, 'ng'); yield* i.fightAsk(P, e, '묵은 앙금', { lethal: P.realm >= 2, pMul: c.grudge ? 1.15 : 1 }); }
  else { i.say(P, `${i.J(n.name, '이가')} 가는 곳마다 내 험담을 퍼뜨렸다.`, 'ng'); i.addFame(P, -60); }
}
})(typeof window !== 'undefined' ? window : globalThis);
