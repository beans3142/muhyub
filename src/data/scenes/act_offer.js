// 「함께 일하자는 제안」(src/engine/events/act.js 형식, 2026-12-20).
// 전에는 누가 무슨 속으로 와도 「받아들인다 · 일과 행선지를 묻는다 · 거절한다」 셋이 늘 같았고(24생 24번 모두 같은 묶음),
// 일을 마치면 「약속한 일을 마쳤다. 얼마를 받았다.」 한 줄로 끝났다.
// 여기서는 제안하는 사람의 속(offer.motive: 일손·호위·영입·떠보기·구결·가짜 비급·밀수·매복·사로잡기)을 글보다 먼저 두고,
//  - 시작: 그 사람에게서 보이는 것(손의 굳은살, 창을 가린 마차, 먹물 밴 손끝). 눈 밝은 사람만 뜻을 읽는다
//  - 선택지: 나에게서 나온다. 꾀 많은 사람은 선금부터, 성미 센 사람은 한 수 겨루자, 의리 있는 문파 사람은 사형제와 함께
//  - 결과: 속에 따라 갈려 다음 대목으로 잇는다. 일은 한 줄이 아니라 길 위의 장면으로 끝난다
// 엔진의 흐름(엔진 proposalYear)이 만든 제안(offer)을 t.arg로 받는다. 싸움·입문·사로잡힘은 엔진 함수를 그대로 부른다.
(function (G) {
'use strict';
const I = () => G.LIFE._in;
const A = () => G.LIFE.ACT;
// 말씨: 제안하는 사람이 나를 어떻게 보느냐(standing)로 한 사람의 말씨가 정해진다. senior 나를 윗사람으로(합쇼), peer 하오, junior 나를 아랫사람으로(해라)
const W = (c, senior, peer, junior) => (c.st === 'senior' ? senior : c.st === 'peer' ? peer : junior);
// 내 말씨: 상대가 나를 윗사람으로 보면 하게, 대등하면 하오, 나를 아래로 보면 합쇼
const M = (c, down, even, up) => (c.st === 'senior' ? down : c.st === 'peer' ? even : up);
const HOSTILE = ['ambush', 'capture', 'smuggle', 'fakebook'];
// 속마다 그 사람에게서 보이는 것. 눈이 밝으면 뜻까지 읽힌다
const TELL = {
  work:     ['손등에 짐 끈 자국이 나 있다.', '정말 일손이 급한 사람이다.'],
  protect:  ['말하는 내내 창밖을 살핀다. 왼팔을 소매 속에 감추고 있다.', '쫓기는 사람이다. 다친 팔을 숨기고 있다.'],
  recruit:  ['허리춤에 술 달린 신표가 언뜻 비친다.', '일손보다 사람을 보러 온 눈이다.'],
  probe:    ['손바닥 굳은살이 칼자루 모양이다. 말하는 동안 눈이 내 손목에 머문다.', '일 이야기는 핑계다. 내 실력을 재 보려 한다.'],
  manual:   ['손끝에 먹물이 배어 있다.', '무인이라기엔 글을 오래 만진 손이다. 칼보다 책 이야기를 하러 온 사람이다.'],
  fakebook: ['보따리 속 책 모서리가 지나치게 반듯하다.', '낡은 척한 새 책이다. 팔 물건부터 들고 온 사람이다.'],
  smuggle:  ['옷자락에서 짠 내가 난다.', '소금 짐을 다루는 사람이다. 관의 허가 없는 소금이라면 이야기가 다르다.'],
  ambush:   ['자리를 문간에 잡았다. 말끝마다 만날 장소 이야기로 돌아간다.', '장소를 정해 두고 나를 거기로 데려가려 한다. 문밖에 기척이 둘 있다.'],
  capture:  ['객잔 밖에 창을 가린 마차가 서 있다. 말이 쉬지도 않은 채다.', '저 마차는 짐을 싣는 마차가 아니다. 사람을 싣는 마차다.'],
};

// 말을 걸어오는 자리. 한 생에 여러 번 오는 일이라 차례로 돌린다. 같은 말로 다시 다가오지 않는다
const COME = [
  c => W(c, ['who', '{who|이가} 예를 갖추고 다가왔다.', '선배님께 힘을 빌리고 싶습니다. 사례는 {pay}을 준비했습니다. 잠시 말씀을 올려도 되겠습니까?'],
    ['who', '{who|이가} 맞은편에 앉으며 말을 걸었다.', '서로 힘을 합칠 만한 일이 있소. 몫은 {pay}. 이야기나 들어 보겠소?'],
    ['who', '{who|이가} 눈길로 내 몸가짐을 훑었다.', '일손을 찾고 있다. 해내면 {pay}을 주마. 이야기해 보겠느냐?']),
  c => W(c, ['who', '밥값을 치르려는데 주인이 손을 저었다. 이미 낸 사람이 있다고 했다. 구석에서 {who|이가} 일어나 고개를 숙였다.', '밥값으로 말을 사려는 것은 아닙니다. {pay}짜리 일이 있는데, 선배님이 아니면 맡길 분이 없습니다.'],
    ['who', '밥값을 치르려는데 주인이 손을 저었다. 이미 낸 사람이 있다고 했다. 구석에서 {who|이가} 손을 들어 보였다.', '국수 한 그릇에 말 한마디 값은 되겠지. {pay}짜리 일이 있소.'],
    ['who', '밥값을 치르려는데 주인이 손을 저었다. {who|이가} 이쑤시개를 문 채 턱으로 제 앞자리를 가리켰다.', '앉아라. 밥은 내가 샀으니 귀는 네가 빌려줘야지. {pay}짜리 일이다.']),
  c => W(c, ['who', '길모퉁이에서 {who|이가} 숨을 고르며 따라붙었다. 앞 고을에서부터 따라왔다고 했다.', '두 번이나 놓쳤습니다. {pay}을 드리겠습니다. 듣고 나서 싫으시면 그냥 가셔도 됩니다.'],
    ['who', '길모퉁이에서 {who|이가} 숨을 고르며 따라붙었다. 앞 고을에서부터 따라왔다고 했다.', '걸음이 빠르시구려. {pay}이 걸린 일이오. 걸으면서 들어도 되오.'],
    ['who', '길모퉁이에 {who|이가} 먼저 와 서 있었다. 이 길을 지날 줄 안 모양이었다.', '걸음은 쓸 만하구나. {pay} 받고 한 번 써 볼 테냐.']),
  c => W(c, ['who', '다른 사람과 이야기하던 {who|이가} 나를 보더니 하던 말을 끊었다. 상대는 머쓱하게 일어나 나갔다.', '방금 저 사람에게 맡기려던 일입니다. 선배님이 계신 줄 알았으면 말도 꺼내지 않았을 겁니다. 사례는 {pay}입니다.'],
    ['who', '다른 사람과 이야기하던 {who|이가} 나를 보더니 하던 말을 끊었다. 상대는 머쓱하게 일어나 나갔다.', '저 사람은 값만 묻고 일은 안 묻더군. 당신은 어떨지 모르겠소. {pay}이오.'],
    ['who', '{who|이가} 앞사람을 손짓으로 내보내고 나를 불렀다.', '저놈은 무릎이 떨리더라. 너는 어떠냐. {pay}을 걸었다.']),
];
function come(c) { const f = c.P.flags, k = f.offerCome ?? Math.floor(c.P.R() * COME.length); f.offerCome = k + 1; c.come = k % COME.length; return COME[k % COME.length](c); }

function ctxOf(P, t) {
  const o = t.arg && t.arg.offer; if (!o) return null;
  const i = I(), n = o.n, me = A().me(P);
  const gap = (P.realm || 0) - (n.realm || 0);
  const c = { o, st: o.standing, mo2: o.motive, me, gap, eng: t.arg, cast: { who: n }, label: {} };
  // 보는 눈: 사람 속을 읽는 눈(me.sharp)이거나 경지가 둘 넘게 높으면 단서의 뜻까지 읽힌다
  c.see = me.sharp || gap >= 2;
  c.label = { who: n.name, fac: o.f.n, pay: i.money(o.pay), half: i.money(Math.max(1, Math.round(o.pay / 2))) };
  return c;
}
function finish(c) { const P = c.P; (P.encounters = P.encounters || []).push({ year: P.year, person: c.o.n.id, kind: c.o.motive }); }
function reveal(c) { const o = c.o; o.n.disguise = false; o.n.fid = o.f.id; o.n.org = o.f.n; }

// ── 받아들인 뒤: 속에 따라 갈린다 ──
function accepted(c) {
  const o = c.o, mo = o.motive, P = c.P;
  if (mo === 'work') return { open: [], go: function* (c) {
    const i = I(); reveal(c);
    const ok = i.check(P, '의지', 45, P.realm * 4 + (c.me.strong ? 5 : 0)).ok;
    const paid = c.acc.half ? Math.round(o.pay / 2) : o.pay;
    if (ok) { P.wealth += paid; o.n.bond += 12; i.meet(P, o.n, '벗'); }
    else i.hurtMe(P, 1);
    i.say(P, A().render(c, ok ? [['nar', '짐수레 두 대를 끌고 사흘 길을 걸었다. {who|은는} 밤마다 짐 끈을 다시 맸다.'], ['nar', '마지막 날 객잔에서 셈을 치렀다.'], ['who', '', W(c, '덕분에 무사히 왔습니다. 다음에도 일이 있으면 선배님부터 찾겠습니다.', '덕분에 무사히 왔소. 다음에도 일이 있으면 당신부터 찾겠소.', '고생했다. 다음에도 일이 있으면 너부터 부르마.')]]
      : [['nar', '둘째 날 벼랑길에서 짐수레 바퀴가 빠졌다. 짐을 붙잡다 어깨가 꺾였다.'], ['who', '{who|이가} 고개를 숙였다.', W(c, '짐 값을 물어 주고 나니 드릴 것이 없습니다. 면목이 없습니다.', '짐 값을 물고 나니 줄 것이 없소. 미안하오.', '짐 값을 물고 나니 줄 게 없다. 미안하다.')]]), ok ? 'ok' : 'ng');
    finish(c);
  } };
  if (mo === 'protect') return { open: [], go: function* (c) {
    const i = I(); reveal(c);
    const ok = i.check(P, '반응', 60, P.realm * 4 + (c.me.quick ? 5 : 0)).ok;
    const paid = c.acc.half ? Math.round(o.pay / 2) : o.pay;
    if (ok) { P.wealth += paid; o.n.bond += 15; i.meet(P, o.n, '벗'); } else i.hurtMe(P, 1);
    i.say(P, A().render(c, ok ? [['nar', '사흘째 밤, 객잔 마당에 그림자 셋이 넘어왔다. 하나를 쓰러뜨리자 나머지는 담을 넘어 물러났다.'], ['nar', '{who|이가} 그제야 소매를 걷었다. 왼팔이 붕대로 칭칭 감겨 있었다.'], ['who', '', W(c, '처음부터 말씀드렸어야 했습니다. 같이 가던 이들이 다 이렇게 됐습니다.', '처음부터 말했어야 했소. 같이 가던 이들이 다 이렇게 됐소.', '처음부터 말했어야 했다. 같이 가던 놈들이 다 이렇게 됐다.')]]
      : [['nar', '밤에 넘어온 자들이 생각보다 빨랐다. 막는 사이 옆구리를 베였다.'], ['nar', '{who|은는} 무사히 떠났지만 나는 한동안 누워 지냈다. 보수는 약값으로 사라졌다.']]), ok ? 'ok' : 'ng');
    finish(c);
  } };
  if (mo === 'recruit') return { title: `${o.f.n}의 영입 제안`, open: [['who', '{who|이가} 품에서 {fac}의 신표를 꺼냈다.', W(c, '선배님을 객경으로 모시고 싶습니다. 잡일을 맡기려는 뜻은 아닙니다.', '우리와 뜻을 함께하지 않겠소? 자리와 역할은 실력으로 정할 수 있소.', '우리 문하에서 시작해 보아라. 처음엔 말단 일부터 해야 한다.')], P.member ? ['nar', '받으면 지금 몸담은 곳을 떠나야 한다.'] : null].filter(Boolean),
    opts: c => [
      { id: 'join', t: c.st === 'senior' ? '객경 자리를 논의한다' : '입문을 청한다', res: () => ({ go: function* (c) {
        const i = I(), f = o.f; reveal(c);
        if (f.entry && f.entry.sex && f.entry.sex !== P.sex) i.say(P, '사문의 입문 규율에 맞지 않아 정식 입문은 허락되지 않았다.', 'muted');
        else if (c.st === 'senior') { P._betray = true; i.join(P, f.id, '예우를 받아 ', Math.min(i.ladderOf(f).length - 2, Math.max(1, P.realm)), undefined, '객경'); }
        else if (i.check(P, '자질:근골', 55, Math.round(((P.apt && P.apt.오성) || 50) - 50) / 4).ok) { P._betray = true; i.join(P, f.id, '제안을 받아 '); }
        else i.say(P, '입문 시험을 넘지 못했다. 더 준비하고 다시 찾아오라 한다.', 'muted');
        finish(c);
      } }) },
      { id: 'decline', t: '신표를 돌려준다', res: () => ({ beats: [['nar', '{who|이가} 내민 신표를 돌려주었다.'], ['who', '{who|은는} 아쉬운 얼굴로 일어섰다.', W(c, '마음이 바뀌시면 언제든 찾아 주십시오.', '마음이 바뀌면 찾아오시오.', '마음이 바뀌면 찾아오너라.')]], cls: 'muted', go: function* (c) { reveal(c); finish(c); } }) },
      // 2026-12-22 p23
      { id: 'later', t: '신표는 받아 두고 답은 미룬다', hint: '문은 열어 두되 지금은 아니다', res: () => ({ beats: [['me', '', M(c, '신표는 받아 두겠네. 답은 때가 되면 주지.', '신표는 받아 두겠소. 답은 때가 되면 주겠소.', '신표는 받아 두겠습니다. 답은 때가 되면 드리겠습니다.')], ['nar', '{who|은는} 고개를 끄덕이고 떠났다. 품속의 신표가 생각보다 무거웠다.']], cls: 'muted', go: function* (c) { reveal(c); I().meet(P, o.n, '아는 사람'); finish(c); } }) },
      P.member && { id: 'consult', t: '지금 몸담은 곳의 어른께 먼저 여쭙겠다 한다', hint: '의리는 지키지만 제안은 식는다', res: () => ({ beats: [['who', '{who|이가} 쓴웃음을 지었다.', W(c, '그런 분이시니 모시고 싶었던 겁니다.', '그런 사람이라 데려가고 싶었던 거요.', '그러니 데려가고 싶었던 거다.')], ['nar', '{who|은는} 신표를 거두어 품에 넣고 일어섰다.']], cls: 'ok', go: function* (c) { reveal(c); o.n.bond += 5; finish(c); } }) },
    ].filter(Boolean) };
  if (mo === 'probe') return { open: [['nar', '일 이야기는 금세 사라졌다. {who}의 손이 갑자기 내 손목을 노렸다.']], pre: '손을 맞받는다', go: function* (c) {
    const i = I(), n = o.n;
    const r = yield* i.fight(P, n, { spar: true, draw: true });
    if (!P.alive) return;
    i.meet(P, n, r.draw ? '맞수' : '아는 사람'); n.intel = true; reveal(c);
    if (r.win) { n.bond += 10; i.addFame(P, 80); }
    i.say(P, A().render(c, r.win ? [['who', '{who|이가} 손을 거두고 포권했다.', W(c, '무례를 용서하십시오. {fac}에서 왔습니다. 소문이 맞는지 보고 싶었습니다.', '무례했소. {fac}에서 왔소. 소문이 맞는지 보고 싶었소.', '제법이구나. {fac}에서 왔다. 소문이 맞는지 보고 싶었다.')]] : r.draw ? [['nar', '서로 세 수를 주고받고 물러섰다.'], ['who', '', W(c, '오늘은 여기까지 하지요. 다시 뵙겠습니다.', '오늘은 여기까지 합시다. 또 봅시다.', '오늘은 여기까지. 또 보자.')]] : [['who', '{who|이가} 내 손목을 놓고 웃었다.', W(c, '소문보다는 덜하시군요.', '소문만 못하구려.', '소문만 못하구나.')], ['nar', '{who|은는} 끝내 어디 사람인지 말하지 않고 떠났다.']]), r.win ? 'ok' : 'ng');
    finish(c);
  } };
  if (mo === 'manual') return { open: [['nar', '{who|이가} 부탁한 것은 낡은 구결 한 권을 함께 풀어 보는 일이었다. 사흘 밤을 등잔 아래서 보냈다.']], go: function* (c) { c.eng.stashBook(P, o.def, 55, `${o.n.name}의 의뢰`); o.n.bond += 10; reveal(c); finish(c); } };
  if (mo === 'fakebook') return { open: [['nar', '{who|이가} 보따리를 풀었다. 「전대 고수가 남긴 구결」이라며 책 한 권을 내밀었다. 값은 {pay}이라 했다.']], go: function* (c) {
    const i = I(), ok = i.check(P, '학식', 55, P.realm * 3 + (c.see ? 10 : 0)).ok;
    if (ok) i.say(P, A().render(c, [['nar', '셋째 장에서 기를 거꾸로 돌리라는 대목이 나왔다. 그대로 돌리면 단전이 상한다. 그 대목을 손톱으로 눌러 {who}의 코앞에 돌려놓았다.'], ['nar', '{who|은는} 읽지도 않고 책을 낚아채 보따리에 넣더니 뒤도 안 보고 나갔다.']]), 'ok');
    else { const cost = Math.min(P.wealth, o.pay); P.wealth -= cost; i.say(P, A().render(c, [['nar', `책값으로 ${i.money(cost)}을 치렀다.`], ['nar', '석 달 뒤 셋째 장의 대목을 돌리다 단전이 저려 왔다. 그제야 종이를 다시 보았다. 일부러 낡게 만든 종이였다.']]), 'ng'); }
    reveal(c); finish(c);
  } };
  if (mo === 'smuggle') return { title: '약속과 다른 화물', open: [['nar', '이틀째 밤, 짐 하나가 터졌다. 쏟아진 것은 관염과 날 선 병기였다.'], ['who', '{who|이가} 짐을 덮으며 낮게 말했다.', W(c, '여기까지 오셨으면 한배입니다. 끝까지 가시면 몫을 세 배로 쳐 드리지요.', '여기까지 왔으면 한배요. 끝까지 가면 몫을 세 배로 치겠소.', '여기까지 왔으면 한배다. 끝까지 가면 몫을 세 배로 쳐 주마.')]],
    opts: c => [
      { id: 'quit', t: '지금이라도 손을 뗀다', c: '지략', dc: 55, res: (c, ok) => ok ? { beats: [['nar', '다음 나루에서 짐꾼 무리에 섞여 내렸다. 뒤쫓는 기척은 강 건너에서 끊겼다.']], go: function* (c) { reveal(c); finish(c); } } : { beats: [['nar', '내리려는 걸 {who}의 사람들이 막았다. 뱃전에서 몸싸움이 벌어졌고, 물에 뛰어들어서야 빠져나왔다.']], go: function* (c) { I().hurtMe(P, 1); reveal(c); finish(c); } } },
      { id: 'carry', t: '끝까지 운반한다', hint: '보수는 크지만 이름이 더러워진다', res: () => ({ beats: [['nar', '관문 셋을 밤에 넘었다. 마지막 창고에서 {who|이가} 묵직한 전대를 내밀었다.']], cls: 'ng', go: function* (c) { const i = I(); P.wealth += o.pay * 3; i.addFame(P, 80, 'infamy'); P.align = Math.max(-100, P.align - 8); reveal(c); finish(c); } }) },
      (c.me.sapa || c.me.sly) && { id: 'skim', t: '끝까지 가되 짐 하나를 빼돌린다', c: '정교', dc: 55, res: (c, ok) => ok ? { beats: [['nar', '창고에 닿기 전 날 밤, 병기 궤짝 하나를 물가 갈대밭에 묻었다. 셈할 때 {who|은는} 짐 수를 세지 않았다.']], cls: 'ng', go: function* (c) { const i = I(); P.wealth += o.pay * 4; i.addFame(P, 80, 'infamy'); P.align = Math.max(-100, P.align - 10); reveal(c); finish(c); } } : { beats: [['nar', '갈대밭에서 궤짝을 묻다 {who}의 사람에게 들켰다.'], ['who', '', W(c, '한배라더니 손이 기십니다.', '한배라더니 손이 기구려.', '한배라더니 손이 길구나.')]], go: function* (c) { const i = I(); i.hurtMe(P, 1); o.n.bond -= 20; i.meet(P, o.n, '원수'); reveal(c); finish(c); } } },
      // 2026-12-22 p23: 관에 알리는 길, 짐을 버리는 길
      { id: 'report', t: '다음 관문에서 관병에게 귀띔한다', hint: '이름은 남지만 원한을 산다', c: '지략', dc: 55, res: (c, ok) => ok ? { beats: [['nar', '관문 앞에서 짐을 내리는 척하다 관병 하나에게 짧게 일렀다. 그날 밤 창고에 관병이 들이닥쳤다.'], ['nar', '{who|은는} 담을 넘어 달아나며 내 쪽을 한 번 돌아보았다.']], cls: 'ok', go: function* (c) { const i = I(); i.addFame(P, 60); o.n.bond -= 25; i.meet(P, o.n, '원수'); reveal(c); finish(c); } } : { beats: [['nar', '관병에게 다가가는 걸 {who}의 사람이 먼저 보았다. 그날 밤 뱃전에서 칼이 날아왔다.']], go: function* (c) { const i = I(); i.hurtMe(P, 1); i.meet(P, o.n, '원수'); reveal(c); finish(c); } } },
      { id: 'dump', t: '밤에 소금 짐을 강물에 쏟아 버린다', hint: '배 위에서 들키면 끝이다', c: '정교', dc: 55, res: (c, ok) => ok ? { beats: [['nar', '자정 무렵 짐 끈을 풀어 소금 자루를 하나씩 강에 밀어 넣었다. 날이 밝자 배가 한결 가벼웠다.'], ['who', '{who|이가} 빈자리를 보고 이를 갈았다.', W(c, '이 빚은 잊지 않겠습니다.', '이 빚은 잊지 않겠소.', '이 빚은 잊지 않겠다.')]], cls: 'ok', go: function* (c) { const i = I(); P.align = Math.min(100, P.align + 4); o.n.bond -= 30; i.meet(P, o.n, '원수'); reveal(c); finish(c); } } : { beats: [['nar', '자루 하나를 밀어 넣는 소리에 뱃사람이 깼다. 몽둥이를 피해 물로 뛰어들었다.']], go: function* (c) { const i = I(); i.hurtMe(P, 1); i.meet(P, o.n, '원수'); reveal(c); finish(c); } } },
    ].filter(Boolean) };
  // 매복·사로잡기
  return { title: mo === 'capture' ? '마차 안의 족쇄' : '약속 장소의 매복', open: c.acc.guarded ? [['nar', '약속 장소에 닿기 전에 뒤따르던 사람이 달려와 귀띔했다. {fac}의 무리가 문 뒤에 숨어 있다.']] : [['nar', mo === 'capture' ? '마차에 오르자 문이 밖에서 잠겼다. 발치에 족쇄가 굴러다녔다.' : '약속한 장원 문을 넘자 뒤에서 대문이 닫혔다. 담 위에 {fac}의 무리가 올라섰다.']],
    opts: c => c.acc.guarded ? [] : [
      { id: 'run', t: mo === 'capture' ? '마차 문짝을 부수고 뛰어내린다' : '포위를 뚫고 달아난다', hint: '실패하면 붙잡히거나 죽는다', c: '순발', dc: 65, mod: c => P.realm * 3 + (c.me.quick ? 10 : 0) + (mo === 'capture' && c.me.strong ? 5 : 0), res: (c, ok) => ({ beats: mo === 'capture' ? (ok ? [['nar', '어깨로 문짝을 세 번 들이받았다. 경첩이 튀어 나갔다. 달리는 마차에서 굴러떨어져 갈대밭으로 기었다.']] : [['nar', '문짝이 꿈쩍도 하지 않았다. 마부석 쪽 창이 열리더니 몽둥이가 들어왔다.']]) : (ok ? [['nar', '담 모퉁이로 몸을 날렸다. 등 뒤에서 그물이 떨어졌다. 한 뼘 차이였다.']] : [['nar', '담을 넘기 직전 발목에 밧줄이 감겼다.']]), go: function* (c) { yield* trapped(c, ok); } }) },
      { id: 'fight', t: '맞서 싸운다', hint: '생사결', res: () => ({ go: function* (c) { const r = yield* I().fight(P, o.n, { lethal: true }); if (!P.alive) return; yield* trapped(c, r.win); } }) },
      // 2026-12-22 p23: 몸·꾀·말·돈으로 빠져나가는 길
      ...trapOpts(c, mo),
    ],
    go: c.acc.guarded ? function* (c) { reveal(c); I().meet(P, o.n, '원수'); I().say(P, '길을 돌려 빠져나왔다. 그 얼굴은 잊지 않을 것이다.', 'ok'); finish(c); } : null };
}
// 매복·사로잡기에서 빠져나가는 길(2026-12-22 p23). 모두 trapped로 끝나 붙잡힘·죽음의 셈은 기존 흐름을 그대로 쓴다
function trapOpts(c, mo) {
  const P = c.P, o = c.o, cap = mo === 'capture';
  const T = (id, t, hint, stat, dc, okL, ngL, extra) => Object.assign({ id, t, hint, c: stat, dc, mod: c => P.realm * 3, res: (c, ok) => ({ beats: [['nar', ok ? okL : ngL]], go: function* (c) { if (extra) extra(ok); yield* trapped(c, ok); } }) }, {});
  return [
    cap ? T('tip', '몸을 한쪽으로 던져 마차를 뒤집는다', '달리는 마차다', '근력', 65, '마차가 기울며 길가 도랑에 처박혔다. 부서진 문틈으로 기어 나와 숲으로 달렸다.', '마차가 휘청했다가 다시 바로 섰다. 마부가 채찍을 내 쪽으로 휘둘렀다.')
        : T('pillar', '처마 기둥을 걷어차 지붕을 무너뜨린다', '무너지는 틈을 탄다', '근력', 65, '썩은 기둥이 꺾이며 처마가 내려앉았다. 흙먼지 속에서 담을 넘었다.', '기둥은 꿈쩍도 하지 않았다. 발목만 저렸다.'),
    T('haggle', '우두머리에게 몸값을 흥정한다', '돈으로 길을 산다', '언변', 60, '"나를 넘겨 받을 돈보다 더 주겠소." 우두머리가 눈을 굴리더니 손짓으로 길을 열었다. 전대가 텅 비었다.', '우두머리가 웃었다. "네 몸값은 이미 받았다."', ok => { if (ok) P.wealth = Math.max(0, (P.wealth || 0) - Math.max(5, Math.round(o.pay))); }),
    (P.wealth || 0) >= 5 && T('coins', '전대를 풀어 은자를 흩뿌린다', '눈이 돈으로 쏠린다', '지략', 50, '은자를 한 줌 허공에 뿌렸다. 졸개들이 엎드려 줍는 사이 틈으로 빠졌다.', '은자가 흩어졌지만 아무도 허리를 굽히지 않았다. 잘 다듬어진 자들이었다.', () => { P.wealth = Math.max(0, P.wealth - 5); }),
    cap ? T('river', '다리를 건널 때 강으로 뛰어든다', '물이 깊어야 산다', '체력', 55, '바퀴 소리가 나무다리 소리로 바뀌는 순간 몸을 날렸다. 찬물이 온몸을 때렸다. 하류에서 기어 나왔다.', '뛰어내리려는 순간 족쇄 사슬이 발목을 당겼다.')
        : T('well', '뒤뜰 담 너머 개울로 몸을 던진다', '물살을 탄다', '체력', 55, '뒤뜰 담을 넘어 개울에 몸을 던졌다. 물살이 등을 밀어 장원에서 멀어졌다.', '개울은 무릎까지밖에 오지 않았다. 둑 위에서 그물이 내려왔다.'),
    T('hostage', '우두머리를 붙잡아 방패로 삼는다', '한 사람만 잡으면 된다', '순발', 70, '우두머리 목에 팔을 감았다. 둘러선 자들이 칼을 내렸다. 그를 끌고 고을 어귀까지 걸었다.', '손이 닿기 전에 우두머리가 물러섰다. 뒤에서 몽둥이가 날아왔다.'),
    P.member && T('name', '내 사문 이름을 대며 건드리면 대가를 치른다고 경고한다', '이름의 무게', '풍모', 65, '사문 이름이 나오자 졸개 몇이 서로 얼굴을 보았다. 우두머리가 혀를 차며 길을 비켰다.', '"그 이름이 여기까지 오려면 한참 걸리지." 우두머리가 비웃었다.'),
    T('shout', cap ? '창밖으로 소리쳐 지나는 사람을 부른다' : '크게 소리쳐 이웃을 부른다', '사람 눈이 칼을 늦춘다', '의지', 55, cap ? '고함에 길 가던 장꾼들이 멈춰 섰다. 마부가 당황해 고삐를 놓쳤다. 그 틈에 문을 밀고 나왔다.' : '고함에 이웃 집 개들이 짖고 불이 켜졌다. 담 위 무리가 머뭇거리는 사이 대문을 밀었다.', cap ? '외딴 길이었다. 아무도 듣지 못했다.' : '외딴 장원이었다. 고함은 담을 넘지 못했다.'),
    T('fire', cap ? '마차 안 등잔으로 휘장에 불을 붙인다' : '등잔을 엎어 불을 놓는다', '불이 길을 낸다', '지략', 55, cap ? '휘장에 불이 붙자 말이 놀라 날뛰었다. 마부가 고삐와 씨름하는 사이 문을 걷어찼다.' : '등잔 기름이 마루를 타고 번졌다. 연기 속에서 무리가 우왕좌왕하는 사이 빠져나왔다.', '불길이 생각보다 빨리 꺼졌다. 연기만 매캐했다.'),
    T('lock', cap ? '족쇄 고리를 칼끝으로 딴다' : '닫힌 대문 빗장을 몰래 푼다', '손끝에 걸었다', '정교', 60, cap ? '칼끝을 고리 틈에 넣고 돌렸다. 딸깍 소리와 함께 고리가 풀렸다. 마차가 멈출 때 뛰어내렸다.' : '등 뒤로 손을 돌려 빗장을 밀었다. 문이 열리는 소리가 나기 전에 몸이 먼저 빠져나갔다.', cap ? '칼끝이 부러졌다. 고리는 그대로였다.' : '빗장이 삐걱했다. 담 위의 눈들이 일제히 문 쪽으로 쏠렸다.'),
    T('beg', '무릎을 꿇고 목숨만 살려 달라 빈다', '자존심을 버린다', '언변', 70, '무릎을 꿇고 빌었다. 우두머리가 혀를 차더니 침을 뱉고 돌아섰다. "이런 걸 데려가 뭐 하나." 살았다.', '우두머리가 웃었다. "그렇게 빌면 데려가기가 더 쉽지."'),
  ].filter(Boolean);
}
function* trapped(c, escaped) {
  const P = c.P, o = c.o, i = I(); reveal(c);
  if (escaped) { i.say(P, '포위망을 벗어났다. 다음에는 이 얼굴을 잊지 않을 것이다.', 'ok'); i.meet(P, o.n, '원수'); }
  else if (P.R() < 0.12) i.die(P, `${o.f.n}의 매복에서 목숨을 잃었다`, 'combat');
  else yield* c.eng.capture(P, o.f, o.n);
  finish(c);
}
// 거절한 뒤: 매복·사로잡기를 노린 자는 그냥 보내지 않을 수 있다
function* refused(c, line) {
  const P = c.P, o = c.o, i = I();
  if (['ambush', 'capture'].includes(o.motive) && !c.acc.disc && P.R() < 0.2) {
    i.say(P, A().render(c, [['nar', line], ['nar', '객잔을 나서 골목을 도는데 뒤에서 발소리가 붙었다.']]), 'ng');
    if (!i.check(P, '순발', 55, 0, '도주').ok) { reveal(c); yield* c.eng.capture(P, o.f, o.n); }
    else i.say(P, '골목을 빠져나와 추격을 떨쳤다.', 'ok');
  } else i.say(P, A().render(c, [['nar', line]]), 'muted');
  finish(c);
}

// 어디서 무엇을 하다 만났는지. 처음 두어 줄이 늘 「눈길로 내 몸가짐을 훑었다」로 열리던 것을 가른다(2026-12-24). 최근에 쓴 자리는 건너뛴다
const SPOT = [
  c => '객잔이 붐벼서 모르는 사람과 상을 같이 썼다. 국수를 반쯤 먹었을 때 맞은편의 {who|이가} 젓가락을 내려놓았다. 제 그릇에는 손도 대지 않았다.',
  c => '비를 피해 다릿목 정자에 들었다. 먼저 와 있던 {who|이가} 옷자락의 물을 짜다가 나를 보고 자리를 내주었다. 비가 그쳤는데도 일어나지 않았다.',
  c => (c.me.realm >= 1 ? '칼을 갈려고 대장간에 들렀다.' : '낫을 고치려고 대장간에 들렀다.') + ' 차례를 기다리는데 뒤에 선 {who|이가} 내 손의 굳은살을 보고 있었다. 눈이 마주쳐도 돌리지 않았다.',
  c => '나루에서 배를 기다렸다. 배가 닿아 사람들이 우르르 타는데 {who|은는} 타지 않았다. 내가 타지 않는 것을 보고서야 옆에 와 섰다.',
  c => '장날이라 길이 막혔다. 약장수 구경을 하다 돌아서니 {who|이가} 길을 비켜 주지 않고 서 있었다. 아까 떡전 앞에서도 본 얼굴이었다.',
];
const spotOf = c => { const u = c.P._offerSpot || (c.P._offerSpot = []), l = SPOT.map((x, i) => i).filter(i => !u.includes(i)); const k = l[Math.floor(c.P.R() * l.length)]; u.push(k); if (u.length > 3) u.shift(); c.spot = k; return SPOT[k](c); };

G.ACTS = G.ACTS || {};
G.ACTS.px_offer = {
  gap: 0, max: null,
  ctx: ctxOf,
  happen: [{ id: 'offer', again: true, title: '함께 일하자는 제안', main: 'who', w: () => 1, prep: c => I().meet(c.P, c.o.n, '제안자'),
    open: c => {
      const o = c.o, mo = o.motive, tl = TELL[mo] || TELL.work;
      const b = (c.P.flags.offerTurn = (c.P.flags.offerTurn || 0) + 1) % 2 ? [come(c)] : [['nar', spotOf(c)], W(c, ['who', '', '선배님께 힘을 빌리고 싶습니다. 사례로 {pay}을 준비했습니다. 잠시 말씀을 올려도 되겠습니까?'],
        ['who', '', '서로 힘을 합칠 만한 일이 있소. 몫은 {pay}. 이야기나 들어 보겠소?'],
        ['who', '', '일손을 찾고 있다. 해내면 {pay}을 주마. 이야기해 보겠느냐?'])];
      // 보이는 것은 누구에게나, 뜻은 눈 밝은 사람에게만
      b.push(['nar', c.see ? `${tl[0]} ${tl[1]}` : tl[0]]);
      if (!c.see && HOSTILE.includes(mo)) b.push(['nar', '웃는 얼굴만으로는 무슨 생각인지 알 수 없다.']);
      return b;
    },
    opts: c => {
      const o = c.o, mo = o.motive, me = c.me, P = c.P, out = [];
      out.push({ id: 'take', t: '그 자리에서 손을 잡는다', hint: '상대의 사정에 따라 일이 달라진다', res: () => ({ next: accepted(c) }) });
      out.push({ core: 1, id: 'ask', t: '무슨 일이고 어디로 가는지 묻는다', hint: '눈썰미·말재주로 살핀다', res: () => ({ go: function* (c) {
        const i = I(), n = o.n;
        const disc = i.check(P, '지략', 45 + n.cunning / 3, Math.min(20, P.real / 40) + Math.max(0, c.gap) * 5 + (me.sharp ? 10 : 0) + (me.tongue ? 5 : 0)).ok;
        c.acc.disc = disc; if (disc) reveal(c);
        const clue = c.eng.proposalClue(P, o, disc);
        return { title: '제안의 속사정', open: [['nar', clue]], opts: c => [
          { id: 'go', t: '계속 함께 간다', res: () => ({ next: accepted(c) }) },
          { id: 'back', t: M(c, '"내 일은 아닌 듯하네." 자리에서 일어난다', '"내 일은 아닌 듯하오." 자리에서 일어난다', '"제 일은 아닌 듯합니다." 자리에서 일어난다'), res: () => ({ go: function* (c) { yield* refused(c, '{who|은는} 붙잡지 않았다. 모퉁이를 돌며 보니 벌써 다른 사람에게 말을 걸고 있었다.'); } }) },
          disc && { id: 'flip', t: '알아낸 것을 들이밀고 판을 뒤집는다', hint: '상대가 물러설 것 같다. 원한을 살 수 있다', c: '지략', dc: 40 + n.cunning / 4, res: (c, ok) => ok
            ? { beats: [['nar', '알아낸 것을 하나씩 짚었다. {who}의 얼굴이 하얘지더니 말없이 물러났다.'], ['nar', '그 일은 객잔에서 객잔으로 소문이 났다.']], fx: ['fame+8', 'bond-10'], go: function* (c) { finish(c); } }
            : { beats: [['nar', '짚어 나가는데 {who|이가} 먼저 웃었다.'], ['who', '', W(c, '거기까지 아셨으면 몸조심하셔야겠습니다.', '거기까지 알았으면 몸조심하시오.', '거기까지 알았으면 몸조심해라.')]], fx: ['bond-15'], go: function* (c) { I().meet(P, n, '원수'); finish(c); } } },
          disc && HOSTILE.includes(mo) && { id: 'gov', t: '알아낸 것을 관아에 알린다', hint: '이름은 오르지만 원한이 남는다', res: () => ({ beats: [['nar', '그날 저녁 관아에 들러 들은 것을 일렀다. 이튿날 객잔에 포졸들이 들이닥쳤을 때 {who|은는} 이미 떠난 뒤였다.']], fx: ['fame+5'], go: function* (c) { I().meet(P, n, '원수'); finish(c); } }) },
          { id: 'pal', t: '벗 하나를 데리고 함께 간다', hint: '몫은 나뉘지만 등 뒤가 든든하다', res: () => ({ beats: [['nar', '객잔에서 알고 지내던 무인 하나에게 사정을 말했다. 그가 칼을 챙겨 멀찍이 따라왔다.']], mark: { guarded: true, half: true }, next: c2 => accepted(c2) }) },
          { id: 'wait', t: '하루 생각할 말미를 청한다', res: () => HOSTILE.includes(mo) ? { beats: [['nar', '하루만 생각하겠다고 했다. 이튿날 {who|은는} 오지 않았다. 객잔 주인 말로는 밤사이 마차 한 대가 급히 떠났다고 했다.']], cls: 'ok', go: function* (c) { finish(c); } } : { beats: [['nar', '하루를 생각했다. 이튿날 {who|이가} 다시 찾아왔다. 말이 어제와 같았다.']], next: c2 => accepted(c2) } },
          !disc && (P.wealth || 0) >= 10 && P.age >= 18 && { id: 'tail', t: '함께 가되 뒤에 사람을 붙여 둔다', hint: '돈이 든다. 일이 틀어져도 빠져나올 수 있을 것 같다', res: () => ({ beats: [['nar', '객잔 사환에게 은자 몇 닢을 쥐여 주고 멀찍이 따라오게 했다.']], mark: { guarded: true }, go: function* (c) { P.wealth = Math.max(0, P.wealth - 3); return accepted(c); } }) },
        ].filter(Boolean) };
      } }) });
      // 꾀 많은 사람·사파·가난한 사람: 선금부터
      if (me.sly || me.sapa || me.tongue || (P.wealth || 0) < 20) out.push({ me: 1, id: 'advance', t: '선금부터 달라고 한다', res: () => mo === 'fakebook'
        ? { beats: [['me', '', M(c, '선금부터 내게.', '선금부터 내시오.', '선금부터 주십시오.')], ['nar', '{who|은는} 선금 이야기에 눈을 굴리더니 책 보따리를 도로 여몄다. 이튿날 객잔에 그는 없었다.']], cls: 'ok', go: function* (c) { finish(c); } }
        : HOSTILE.includes(mo) ? { beats: [['nar', '선금 이야기를 꺼내자 {who|이가} 선뜻 은자를 몇 냥 내놓았다.'], ['nar', c.see ? '일 값치고 너무 쉽게 내준다. 미끼다.' : '생각보다 시원시원한 사람이었다.']], fx: ['wealth+5'], next: c.see ? { title: '쉽게 나온 선금', open: [], opts: c => [
            { id: 'bite', t: '받고 따라간다', res: () => ({ next: accepted(c) }) },
            { id: 'pocket', t: '받은 돈만 챙기고 다음 날 자리를 비운다', res: () => ({ beats: [['nar', '새벽에 객잔을 나와 다른 길로 고을을 떠났다.']], cls: 'ok', go: function* (c) { o.n.bond -= 15; I().meet(P, o.n, '원수'); finish(c); } }) },
            { id: 'giveback', t: '은자를 도로 밀어 주고 거절한다', res: () => ({ beats: [['nar', '은자를 탁자 위로 도로 밀었다. {who|이가} 웃음을 거두었다.']], fx: ['wealth-5'], go: function* (c) { yield* refused(c, '{who|은는} 은자를 쓸어 담고 말없이 일어섰다.'); } }) },
            { id: 'myroad', t: '받되 가는 길은 내가 고르겠다고 한다', hint: '저쪽이 마련한 자리를 비켜 간다', res: () => ({ beats: [['me', '', M(c, '길은 내가 고르겠네.', '길은 내가 고르겠소.', '길은 제가 고르겠습니다.')], ['nar', '{who}의 얼굴에 셈이 틀어진 기색이 스쳤다.']], mark: { guarded: true }, next: c2 => accepted(c2) }) },
          ] } : accepted(c) }
        : { beats: [['me', '', M(c, '선금부터 내게.', '선금부터 내시오.', '선금부터 주십시오.')], ['who', '{who|이가} 웃으며 전대를 풀었다.', W(c, '당연한 말씀입니다. 절반은 먼저 드리지요.', '그럴 만하오. 절반은 먼저 주겠소.', '셈은 밝구나. 절반은 먼저 주마.')]], fx: ['wealth+' + Math.max(1, Math.round(o.pay / 2))], mark: { half: true }, next: c2 => accepted(c2) } });
      // 성미 세거나 내가 높은 사람: 한 수 겨뤄 보고 정하자
      if (me.hot || me.proud || c.gap >= 1) out.push({ me: 1, id: 'test', t: '먼저 한 수 겨뤄 보자고 한다', res: () => ['ambush', 'capture'].includes(mo)
        ? { beats: [['me', '', M(c, '같이 일할 사람이면 손부터 보세.', '같이 일할 사람이면 손부터 봅시다.', '같이 일할 분이면 손부터 뵙겠습니다.')], ['nar', '{who|은는} 손을 내젓고 일어섰다. 문밖에 서 있던 사내 몇이 함께 사라졌다.'], c.see ? ['nar', '처음부터 싸우러 온 자들이 아니었다. 데려가려던 자들이었다.'] : null].filter(Boolean), cls: 'ok', go: function* (c) { finish(c); } }
        : { beats: [['me', '', M(c, '같이 일할 사람이면 손부터 보세.', '같이 일할 사람이면 손부터 봅시다.', '같이 일할 분이면 손부터 뵙겠습니다.')], ['who', '', mo === 'probe' ? W(c, '바라던 바입니다.', '바라던 바요.', '바라던 바다.') : W(c, '일손을 구하러 왔는데… 좋습니다. 한 수만.', '일손 구하러 왔는데… 좋소. 한 수만.', '일손 구하러 왔는데… 좋다. 한 수만.')]], pre: '자세를 잡는다', go: function* (c) {
            const i = I(), r = yield* i.fight(P, o.n, { spar: true, draw: true }); if (!P.alive) return;
            i.meet(P, o.n, r.draw ? '맞수' : '아는 사람'); o.n.intel = true;
            if (mo === 'probe') { reveal(c); if (r.win) { o.n.bond += 10; i.addFame(P, 80); } i.say(P, A().render(c, [['who', '{who|이가} 손을 거두고 웃었다.', W(c, '{fac}에서 왔습니다. 실은 이걸 보러 왔습니다.', '{fac}에서 왔소. 실은 이걸 보러 왔소.', '{fac}에서 왔다. 실은 이걸 보러 왔다.')]]), 'ok'); finish(c); return null; }
            if (!r.win) { i.say(P, A().render(c, [['who', '', W(c, '이 정도면 일을 맡기기 어렵겠습니다.', '이 정도면 일을 맡기기 어렵겠소.', '이 정도면 일을 맡기기 어렵겠다.')], ['nar', '{who|은는} 다른 사람을 찾아 떠났다.']]), 'muted'); finish(c); return null; }
            o.n.bond += 6; return accepted(c);
          } } });
      // 의리 있는 정파 사람: 혼자 받지 않고 사형제와 함께 간다
      if (me.loyal && me.jeong && P.member) out.push({ me: 1, id: 'peers', t: '사형제에게 알리고 함께 간다', hint: '몫은 나뉘지만 혼자보다 안전하다', res: () => ({ beats: [['nar', '사형제 둘에게 일을 알리고 함께 길을 나섰다.']], mark: { guarded: true, half: true }, next: c2 => accepted(c2) }) });
      // 2026-12-22 p23: 손을 잡기 전에 살피는 길. 속이 검은 제안이면 살핀 만큼 드러난다
      const after = (title, line) => ({ title, open: line ? [['nar', line]] : [], opts: c => [
        { id: 'go', t: '그래도 함께 간다', res: () => ({ next: accepted(c) }) },
        { id: 'back', t: M(c, '"다른 사람을 찾아보게."', '"다른 사람을 찾아보시오."', '"다른 사람을 찾아보십시오."'), res: () => ({ go: function* (c) { yield* refused(c, '{who|은는} 어깨를 한 번 으쓱하고 짐을 멨다. 가는 방향이 오던 방향과 같았다.'); } }) },
      ] });
      const tl = TELL[mo] || TELL.work;
      out.push({ id: 'look', t: '상대의 손과 신발부터 살핀다', hint: '말보다 몸이 먼저 말한다', c: '수읽기', dc: 50, res: (c, ok) => ({ beats: ok ? [['nar', `신발 굽이 한쪽으로 닳아 있었다. ${tl[1]}`]] : [['nar', '눈에 띄는 것이 없었다. 겉으로는 흔한 길손이었다.']], next: after('살펴본 뒤', ok ? '내 눈이 신발에 머문 것을 {who|이가} 알아챘다. 발을 의자 밑으로 당기고 대답을 기다렸다.' : '{who|이가} 말을 멈추고 내 대답을 기다렸다.') }) });
      out.push({ id: 'place', t: '만날 곳은 내가 정하겠다고 한다', hint: '남의 마당에 들지 않는다', res: () => ['ambush', 'capture'].includes(mo)
        ? { beats: [['me', '', M(c, '자리는 내가 정하겠네.', '자리는 내가 정하겠소.', '자리는 제가 정하겠습니다.')], ['nar', '{who|이가} 잠깐 말을 잃었다. 그러고는 다른 날 다시 오겠다며 일어섰다. 다시 오지 않았다.'], c.see ? ['nar', '정해 둔 자리가 있었던 것이다.'] : null].filter(Boolean), cls: 'ok', go: function* (c) { finish(c); } }
        : { beats: [['me', '', M(c, '자리는 내가 정하겠네.', '자리는 내가 정하겠소.', '자리는 제가 정하겠습니다.')], ['who', '', W(c, '그러시지요.', '그럽시다.', '그러려무나.')]], next: c2 => accepted(c2) } });
      out.push({ id: 'raise', t: '몫을 더 올려 달라고 흥정한다', c: '언변', dc: 50, res: (c, ok) => ({ beats: ok ? [['me', '', M(c, '그 값이면 사람 구하기 어려울 걸세.', '그 값이면 사람 구하기 어려울 거요.', '그 값으로는 사람 구하기 어려우실 겁니다.')], ['nar', HOSTILE.includes(mo) && c.see ? '{who|이가} 선뜻 값을 올렸다. 너무 선뜻이었다.' : '{who|이가} 한참 셈하더니 값을 조금 올렸다.']] : [['nar', '{who|은는} 고개를 저었다. 값은 그대로였다.']], go: function* (c) { if (ok) o.pay = Math.round(o.pay * 1.3); return accepted(c); } }) });
      out.push({ id: 'whose', t: '어느 문하 사람인지 먼저 밝히라 한다', hint: '이름을 걸게 한다', c: '풍모', dc: 50, res: (c, ok) => ok ? { beats: [['who', '{who|이가} 잠시 망설이다 입을 열었다.', W(c, '{fac}에서 왔습니다.', '{fac} 사람이오.', '{fac}에서 왔다.')]], go: function* (c) { reveal(c); return after('이름을 밝힌 뒤', '이름을 댄 뒤로 {who|은는} 목소리를 낮추었다. 더 숨길 것은 없다는 듯 두 손을 상 위에 올려놓았다.'); } } : { beats: [['nar', '{who|은는} 웃기만 하고 이름을 대지 않았다.']], next: after('이름을 듣지 못한 채', '이름은 일을 맡은 뒤에 알려 주겠다고 했다. {who|은는} 문 쪽을 한 번 보았다.') } });
      out.push({ id: 'ask_inn', t: '객잔 사람들에게 그 사람 평판부터 묻는다', hint: '하루가 걸린다', c: '지략', dc: 45, res: (c, ok) => ({ beats: ok ? (HOSTILE.includes(mo) ? [['nar', '객잔 주인도, 장터 사람도 그를 몰랐다. 사흘 전 다른 고을 객잔에서 같은 얼굴이 사람을 찾더라는 말만 들렸다.']] : [['nar', '장터 사람들이 그를 알았다. 셈은 깐깐해도 떼먹는 사람은 아니라 했다.']]) : [['nar', '물어볼 만한 사람이 다들 바빴다. 들은 것이 없었다.']], next: after('하루 뒤', '이튿날 같은 자리에 {who|이가} 먼저 와 있었다. 찻잔 둘 가운데 하나는 이미 식어 있었다.') }) });
      out.push({ out: 1, id: 'refer', t: '내 대신 일할 사람을 소개해 준다', hint: '나는 빠지고 길은 열어 준다', res: () => ({ beats: HOSTILE.includes(mo) ? [['nar', '아는 떠돌이 무인 하나를 소개하겠다고 했다. {who|은는} 그 사람은 필요 없다며 일어섰다.']] : [['nar', '일거리를 찾던 아는 무인 하나를 불러 소개했다. {who|이가} 고맙다며 술 한 잔을 따랐다.']], cls: 'muted', go: function* (c) { finish(c); } }) });
      out.push({ id: 'no', t: me.proud ? '이름도 밝히지 않는 사람과는 일하지 않는다' : me.timid ? '"내일… 내일 다시 이야기하지요." 얼버무리고 자리를 뜬다' : M(c, '"손이 비지 않네." 고개를 젓는다', '"손이 비지 않소." 고개를 젓는다', '"손이 비지 않습니다." 고개를 젓는다'), res: () => ({ go: function* (c) {
        if (me.proud) { reveal(c); yield* refused(c, `{who|은는} 잠시 굳더니 「${o.f.n}의 사람」이라고만 밝히고 물러났다.`); }
        else yield* refused(c, me.timid ? '내일 다시 보자고 하고 방으로 올라왔다. 다음 날 그는 오지 않았다.' : '{who|은는} 더 권하지 않았다. 동전 몇 닢을 놓고 일어섰다. 내 몫의 값까지였다.');
      } }) });
      return out;
    } }],
};
})(typeof window !== 'undefined' ? window : globalThis);
