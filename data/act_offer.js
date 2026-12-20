// 「함께 일하자는 제안」(engine/act.js 형식, 2026-12-20).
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
    ] };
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
    if (ok) i.say(P, A().render(c, [['nar', '셋째 장에서 기를 거꾸로 돌리라는 대목이 나왔다. 그대로 돌리면 단전이 상한다.'], ['me', '', M(c, '이 대목대로 돌리면 사람이 죽네.', '이 대목대로 돌리면 사람이 죽소.', '이 대목대로 돌리면 사람이 죽습니다.')], ['nar', '{who|은는} 책을 낚아채 보따리에 넣더니 뒤도 안 보고 나갔다.']]), 'ok');
    else { const cost = Math.min(P.wealth, o.pay); P.wealth -= cost; i.say(P, A().render(c, [['nar', `책값으로 ${i.money(cost)}을 치렀다.`], ['nar', '석 달 뒤 셋째 장의 대목을 돌리다 단전이 저려 왔다. 그제야 종이를 다시 보았다. 일부러 낡게 만든 종이였다.']]), 'ng'); }
    reveal(c); finish(c);
  } };
  if (mo === 'smuggle') return { title: '약속과 다른 화물', open: [['nar', '이틀째 밤, 짐 하나가 터졌다. 쏟아진 것은 관염과 날 선 병기였다.'], ['who', '{who|이가} 짐을 덮으며 낮게 말했다.', W(c, '여기까지 오셨으면 한배입니다. 끝까지 가시면 몫을 셋으로 쳐 드리지요.', '여기까지 왔으면 한배요. 끝까지 가면 몫을 세 배로 치겠소.', '여기까지 왔으면 한배다. 끝까지 가면 몫을 세 배로 쳐 주마.')]],
    opts: c => [
      { id: 'quit', t: '지금이라도 손을 뗀다', c: '지략', dc: 55, res: (c, ok) => ok ? { beats: [['nar', '다음 나루에서 짐꾼 무리에 섞여 내렸다. 뒤쫓는 기척은 강 건너에서 끊겼다.']], go: function* (c) { reveal(c); finish(c); } } : { beats: [['nar', '내리려는 걸 {who}의 사람들이 막았다. 뱃전에서 몸싸움이 벌어졌고, 물에 뛰어들어서야 빠져나왔다.']], go: function* (c) { I().hurtMe(P, 1); reveal(c); finish(c); } } },
      { id: 'carry', t: '끝까지 운반한다', hint: '보수는 크지만 이름이 더러워진다', res: () => ({ beats: [['nar', '관문 셋을 밤에 넘었다. 마지막 창고에서 {who|이가} 묵직한 전대를 내밀었다.']], cls: 'ng', go: function* (c) { const i = I(); P.wealth += o.pay * 3; i.addFame(P, 80, 'infamy'); P.align = Math.max(-100, P.align - 8); reveal(c); finish(c); } }) },
      (c.me.sapa || c.me.sly) && { id: 'skim', t: '끝까지 가되 짐 하나를 빼돌린다', c: '정교', dc: 55, res: (c, ok) => ok ? { beats: [['nar', '창고에 닿기 전 날 밤, 병기 궤짝 하나를 물가 갈대밭에 묻었다. 셈할 때 {who|은는} 짐 수를 세지 않았다.']], cls: 'ng', go: function* (c) { const i = I(); P.wealth += o.pay * 4; i.addFame(P, 80, 'infamy'); P.align = Math.max(-100, P.align - 10); reveal(c); finish(c); } } : { beats: [['nar', '갈대밭에서 궤짝을 묻다 {who}의 사람에게 들켰다.'], ['who', '', W(c, '한배라더니 손이 기십니다.', '한배라더니 손이 기구려.', '한배라더니 손이 길구나.')]], go: function* (c) { const i = I(); i.hurtMe(P, 1); o.n.bond -= 20; i.meet(P, o.n, '원수'); reveal(c); finish(c); } } },
    ].filter(Boolean) };
  // 매복·사로잡기
  return { title: mo === 'capture' ? '마차 안의 족쇄' : '약속 장소의 매복', open: c.acc.guarded ? [['nar', '약속 장소에 닿기 전에 뒤따르던 사람이 달려와 귀띔했다. {fac}의 무리가 문 뒤에 숨어 있다.']] : [['nar', mo === 'capture' ? '마차에 오르자 문이 밖에서 잠겼다. 발치에 족쇄가 굴러다녔다.' : '약속한 장원 문을 넘자 뒤에서 대문이 닫혔다. 담 위에 {fac}의 무리가 올라섰다.']],
    opts: c => c.acc.guarded ? [] : [
      { id: 'run', t: mo === 'capture' ? '마차 문짝을 부수고 뛰어내린다' : '포위를 뚫고 달아난다', hint: '실패하면 붙잡히거나 죽는다', c: '순발', dc: 65, mod: c => P.realm * 3 + (c.me.quick ? 10 : 0) + (mo === 'capture' && c.me.strong ? 5 : 0), res: (c, ok) => ({ beats: mo === 'capture' ? (ok ? [['nar', '어깨로 문짝을 세 번 들이받았다. 경첩이 튀어 나갔다. 달리는 마차에서 굴러떨어져 갈대밭으로 기었다.']] : [['nar', '문짝이 꿈쩍도 하지 않았다. 마부석 쪽 창이 열리더니 몽둥이가 들어왔다.']]) : (ok ? [['nar', '담 모퉁이로 몸을 날렸다. 등 뒤에서 그물이 떨어졌다. 한 뼘 차이였다.']] : [['nar', '담을 넘기 직전 발목에 밧줄이 감겼다.']]), go: function* (c) { yield* trapped(c, ok); } }) },
      { id: 'fight', t: '맞서 싸운다', hint: '생사결', res: () => ({ go: function* (c) { const r = yield* I().fight(P, o.n, { lethal: true }); if (!P.alive) return; yield* trapped(c, r.win); } }) },
    ],
    go: c.acc.guarded ? function* (c) { reveal(c); I().meet(P, o.n, '원수'); I().say(P, '길을 돌려 빠져나왔다. 그 얼굴은 잊지 않을 것이다.', 'ok'); finish(c); } : null };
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

G.ACTS = G.ACTS || {};
G.ACTS.px_offer = {
  gap: 0, max: null,
  ctx: ctxOf,
  happen: [{ id: 'offer', again: true, title: '함께 일하자는 제안', main: 'who', w: () => 1, prep: c => I().meet(c.P, c.o.n, '제안자'),
    open: c => {
      const o = c.o, mo = o.motive, tl = TELL[mo] || TELL.work;
      const b = [W(c, ['who', '{who|이가} 예를 갖추고 다가왔다.', '선배님께 힘을 빌리고 싶습니다. 사례는 {pay}을 준비했습니다. 잠시 말씀을 올려도 되겠습니까?'],
        ['who', '{who|이가} 맞은편에 앉으며 말을 걸었다.', '서로 힘을 합칠 만한 일이 있소. 몫은 {pay}. 이야기나 들어 보겠소?'],
        ['who', '{who|이가} 눈길로 내 몸가짐을 훑었다.', '일손을 찾고 있다. 해내면 {pay}을 주마. 이야기해 보겠느냐?'])];
      // 보이는 것은 누구에게나, 뜻은 눈 밝은 사람에게만
      b.push(['nar', c.see ? `${tl[0]} ${tl[1]}` : tl[0]]);
      if (!c.see && HOSTILE.includes(mo)) b.push(['nar', '웃는 얼굴만으로는 무슨 생각인지 알 수 없다.']);
      return b;
    },
    opts: c => {
      const o = c.o, mo = o.motive, me = c.me, P = c.P, out = [];
      out.push({ id: 'take', t: '그 자리에서 손을 잡는다', hint: '상대의 사정에 따라 일이 달라진다', res: () => ({ next: accepted(c) }) });
      out.push({ id: 'ask', t: '무슨 일이고 어디로 가는지 묻는다', hint: '눈썰미·말재주로 살핀다', res: () => ({ go: function* (c) {
        const i = I(), n = o.n;
        const disc = i.check(P, '지략', 45 + n.cunning / 3, Math.min(20, P.real / 40) + Math.max(0, c.gap) * 5 + (me.sharp ? 10 : 0) + (me.tongue ? 5 : 0)).ok;
        c.acc.disc = disc; if (disc) reveal(c);
        const clue = c.eng.proposalClue(P, o, disc);
        return { title: '제안의 속사정', open: [['nar', clue]], opts: c => [
          { id: 'go', t: '계속 함께 간다', res: () => ({ next: accepted(c) }) },
          { id: 'back', t: '거절하고 물러난다', res: () => ({ go: function* (c) { yield* refused(c, '일어나 자리를 떴다. 상대는 다른 사람을 찾아 떠났다.'); } }) },
          disc && { id: 'flip', t: '알아낸 것을 들이밀고 판을 뒤집는다', hint: '상대가 물러설 것 같다. 원한을 살 수 있다', c: '지략', dc: 40 + n.cunning / 4, res: (c, ok) => ok
            ? { beats: [['nar', '알아낸 것을 하나씩 짚었다. {who}의 얼굴이 하얘지더니 말없이 물러났다.'], ['nar', '그 일은 객잔에서 객잔으로 소문이 났다.']], fx: ['fame+8', 'bond-10'], go: function* (c) { finish(c); } }
            : { beats: [['nar', '짚어 나가는데 {who|이가} 먼저 웃었다.'], ['who', '', W(c, '거기까지 아셨으면 몸조심하셔야겠습니다.', '거기까지 알았으면 몸조심하시오.', '거기까지 알았으면 몸조심해라.')]], fx: ['bond-15'], go: function* (c) { I().meet(P, n, '원수'); finish(c); } } },
          !disc && (P.wealth || 0) >= 10 && P.age >= 18 && { id: 'tail', t: '함께 가되 뒤에 사람을 붙여 둔다', hint: '돈이 든다. 일이 틀어져도 빠져나올 수 있을 것 같다', res: () => ({ beats: [['nar', '객잔 사환에게 은자 몇 닢을 쥐여 주고 멀찍이 따라오게 했다.']], mark: { guarded: true }, go: function* (c) { P.wealth = Math.max(0, P.wealth - 3); return accepted(c); } }) },
        ].filter(Boolean) };
      } }) });
      // 꾀 많은 사람·사파·가난한 사람: 선금부터
      if (me.sly || me.sapa || me.tongue || (P.wealth || 0) < 20) out.push({ id: 'advance', t: '선금부터 달라고 한다', res: () => mo === 'fakebook'
        ? { beats: [['me', '', M(c, '선금부터 내게.', '선금부터 내시오.', '선금부터 주십시오.')], ['nar', '{who|은는} 선금 이야기에 눈을 굴리더니 책 보따리를 도로 여몄다. 이튿날 객잔에 그는 없었다.']], cls: 'ok', go: function* (c) { finish(c); } }
        : HOSTILE.includes(mo) ? { beats: [['me', '', M(c, '선금부터 내게.', '선금부터 내시오.', '선금부터 주십시오.')], ['nar', '{who|이가} 선뜻 은자를 몇 냥 내놓았다.'], ['nar', c.see ? '일 값치고 너무 쉽게 내준다. 미끼다.' : '생각보다 시원시원한 사람이었다.']], fx: ['wealth+5'], next: c.see ? { title: '쉽게 나온 선금', open: [], opts: c => [
            { id: 'bite', t: '받고 따라간다', res: () => ({ next: accepted(c) }) },
            { id: 'pocket', t: '받은 돈만 챙기고 다음 날 자리를 비운다', res: () => ({ beats: [['nar', '새벽에 객잔을 나와 다른 길로 고을을 떠났다.']], cls: 'ok', go: function* (c) { o.n.bond -= 15; I().meet(P, o.n, '원수'); finish(c); } }) },
          ] } : accepted(c) }
        : { beats: [['me', '', M(c, '선금부터 내게.', '선금부터 내시오.', '선금부터 주십시오.')], ['who', '{who|이가} 웃으며 전대를 풀었다.', W(c, '당연한 말씀입니다. 절반은 먼저 드리지요.', '그럴 만하오. 절반은 먼저 주겠소.', '셈은 밝구나. 절반은 먼저 주마.')]], fx: ['wealth+' + Math.max(1, Math.round(o.pay / 2))], mark: { half: true }, next: c2 => accepted(c2) } });
      // 성미 세거나 내가 높은 사람: 한 수 겨뤄 보고 정하자
      if (me.hot || me.proud || c.gap >= 1) out.push({ id: 'test', t: '먼저 한 수 겨뤄 보자고 한다', res: () => ['ambush', 'capture'].includes(mo)
        ? { beats: [['me', '', M(c, '같이 일할 사람이면 손부터 보세.', '같이 일할 사람이면 손부터 봅시다.', '같이 일할 분이면 손부터 뵙겠습니다.')], ['nar', '{who|은는} 손을 내젓고 일어섰다. 문밖에 서 있던 사내 몇이 함께 사라졌다.'], c.see ? ['nar', '처음부터 싸우러 온 자들이 아니었다. 데려가려던 자들이었다.'] : null].filter(Boolean), cls: 'ok', go: function* (c) { finish(c); } }
        : { beats: [['me', '', M(c, '같이 일할 사람이면 손부터 보세.', '같이 일할 사람이면 손부터 봅시다.', '같이 일할 분이면 손부터 뵙겠습니다.')], ['who', '', mo === 'probe' ? W(c, '바라던 바입니다.', '바라던 바요.', '바라던 바다.') : W(c, '일손을 구하러 왔는데… 좋습니다. 한 수만.', '일손 구하러 왔는데… 좋소. 한 수만.', '일손 구하러 왔는데… 좋다. 한 수만.')]], pre: '자세를 잡는다', go: function* (c) {
            const i = I(), r = yield* i.fight(P, o.n, { spar: true, draw: true }); if (!P.alive) return;
            i.meet(P, o.n, r.draw ? '맞수' : '아는 사람'); o.n.intel = true;
            if (mo === 'probe') { reveal(c); if (r.win) { o.n.bond += 10; i.addFame(P, 80); } i.say(P, A().render(c, [['who', '{who|이가} 손을 거두고 웃었다.', W(c, '{fac}에서 왔습니다. 실은 이걸 보러 왔습니다.', '{fac}에서 왔소. 실은 이걸 보러 왔소.', '{fac}에서 왔다. 실은 이걸 보러 왔다.')]]), 'ok'); finish(c); return null; }
            if (!r.win) { i.say(P, A().render(c, [['who', '', W(c, '이 정도면 일을 맡기기 어렵겠습니다.', '이 정도면 일을 맡기기 어렵겠소.', '이 정도면 일을 맡기기 어렵겠다.')], ['nar', '{who|은는} 다른 사람을 찾아 떠났다.']]), 'muted'); finish(c); return null; }
            o.n.bond += 6; return accepted(c);
          } } });
      // 의리 있는 정파 사람: 혼자 받지 않고 사형제와 함께 간다
      if (me.loyal && me.jeong && P.member) out.push({ id: 'peers', t: '사형제에게 알리고 함께 간다', hint: '몫은 나뉘지만 혼자보다 안전하다', res: () => ({ beats: [['nar', '사형제 둘에게 일을 알리고 함께 길을 나섰다.']], mark: { guarded: true, half: true }, next: c2 => accepted(c2) }) });
      out.push({ id: 'no', t: me.proud ? '이름도 밝히지 않는 사람과는 일하지 않는다' : me.timid ? '생각해 보겠다며 자리를 뜬다' : '정중히 거절한다', res: () => ({ go: function* (c) {
        if (me.proud) { reveal(c); yield* refused(c, `{who|은는} 잠시 굳더니 「${o.f.n}의 사람」이라고만 밝히고 물러났다.`); }
        else yield* refused(c, me.timid ? '내일 다시 보자고 하고 방으로 올라왔다. 다음 날 그는 오지 않았다.' : '거절하자 상대는 다른 사람을 찾아 떠났다.');
      } }) });
      return out;
    } }],
};
})(typeof window !== 'undefined' ? window : globalThis);
