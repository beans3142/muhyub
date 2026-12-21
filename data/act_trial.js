// 「산문의 제자 시험」(engine/act.js 형식, 2026-12-21).
// 전에는 「입문을 청한다 · 집에 남는다」 둘, 그리고 근골 판정 한 번으로 붙거나 떨어졌다. 몸이 약하면 길이 없었다.
// 여기서는 시험장의 속을 먼저 정한다(engine/life.js earlyYear가 부른다).
//  plain  적힌 대로 사흘 물지게를 버티는 시험
//  eye    정자에 앉은 노인이 버티는 힘보다 아이들의 됨됨이와 눈을 본다
// 몸이 큰 아이는 물지게를 둘 지고, 눈 밝은 아이는 남들이 왜 쓰러지는지부터 보고, 마음 약한 아이는 쓰러진 아이를 거든다.
// 떨어지면 산문 앞에 무릎 꿇고 기다리는 길이 있다(여러 무협의 입문 장면에 두루 나오는 구조).
(function (G) {
'use strict';
const I = () => G.LIFE._in;

const pass = (c, how) => ({ go: function* (c) {
  const i = I(), P = c.P, a = c.a;
  i.say(P, `${how} 이름이 불렸다. 그해 ${i.SEASON(P.month || 3)}, ${a.f.n}의 산문을 넘었다.`, 'big');
  i.join(P, a.sa.fid, '', a.sa.rank, null, '정식');
} });

G.ACTS = G.ACTS || {};
G.ACTS.px_trial = {
  gap: 0, max: null,
  ctx: (P, t) => { const a = t.arg; if (!a) return null; return { a, cast: {}, label: { fac: a.f.n } }; },
  happen: [{ id: 'gate', again: true, title: '산문의 제자 시험', main: null, w: () => 1,
    mo: { plain: 3, eye: 1.5 },
    open: c => {
      const b = [['nar', '{fac}에서 입문할 아이들을 받는다는 소식이 왔다.']], P = c.P, i = I();
      const fam = i.familyOf ? i.familyOf(P) : [], dad = fam.find(n => n.alive && n.rels.includes('아버지')), mom = fam.find(n => n.alive && n.rels.includes('어머니'));
      if (P.origin.wealth === 0 && dad) b.push(['nar', '아버지는 일손이 하나 준다며 한숨부터 쉬었다. 그래도 가지 말라고는 하지 않았다.']);
      else if (P.origin.wealth >= 3 && mom) b.push(['nar', '어머니는 벌써 산에 입고 갈 새 옷을 지어 두었다.']);
      else b.push(['nar', '산문을 넘을지는 내 몫이다.']);
      return b;
    },
    opts: c => [
      { id: 'go', t: '입문을 청한다', hint: '문하에서 무공을 배운다', res: () => ({ next: TEST }) },
      { id: 'home', t: '집에 남는다', hint: '입문하지 않는다', res: () => ({ beats: [['nar', '{fac}의 입문 길을 사양하고 집에 남았다.']], cls: 'path' }) },
    ] }],
};
// 시험장: 사흘 물지게. 나에게서 나오는 길이 더 있다
const TEST = c => ({ title: '사흘의 물지게', open: [['nar', '산 아래 아이들이 마당에 줄지어 섰다. 사흘 동안 물지게를 지고 계곡과 산문 사이를 오르내리면 된다고 했다.'],
  c.me.sharp ? ['nar', c.mo === 'eye' ? '마당 위 정자에 노인 하나가 앉아 있다. 물동이가 아니라 아이들 얼굴을 보고 있다.' : '앞서 오른 아이들은 물을 넘치게 채웠다. 셋째 고개쯤에서 다들 어깨가 무너진다.'] : null].filter(Boolean),
  opts: c => {
    const me = c.me, out = [];
    out.push({ id: 'bear', t: '물지게를 지고 끝까지 버틴다', c: '자질:근골', dc: 45, mod: c2 => c2.a.mod, res: (c, ok) => ok ? pass(c, '사흘을 물지게를 지고 버틴 끝에') : { beats: [['nar', '사흘째 오르막에서 물지게를 놓쳤다. 쏟아진 물이 돌계단을 타고 흘러내렸다.']], next: FAIL } });
    if (me.big || me.strong) out.push({ id: 'two', t: '물지게를 두 개 진다', hint: '눈에 띄지만 무너질 수 있다', c: '자질:근골', dc: 58, mod: c2 => c2.a.mod, res: (c, ok) => ok ? pass(c, '물지게 두 개를 지고 오르내리는 나를 사형들이 혀를 내두르며 보았다. 사흘째 저녁') : { beats: [['nar', '둘째 날 어깨가 먼저 꺼졌다. 물동이 두 개가 한꺼번에 굴렀다. 마당에 웃음소리가 번졌다.']], next: FAIL } });
    if (me.sharp) out.push({ id: 'see', t: '다른 아이들이 왜 쓰러지는지부터 본다', hint: '이해', c: '이해', dc: c.mo === 'eye' ? 38 : 48, res: (c, ok) => ok ? pass(c, c.mo === 'eye' ? '물을 반만 채우고 걸음을 숨에 맞췄다. 사흘째 저녁 정자의 노인이 나를 손짓해 불렀다. 그 자리에서' : '물을 반만 채우고 걸음을 숨에 맞췄다. 남들보다 여러 번 오르내렸지만 끝까지 쓰러지지 않았다. 사흘째 저녁') : { beats: [['nar', '반만 채운 물동이를 본 사형이 혀를 찼다. "시험을 꾀로 치르려 드느냐." 그 길로 줄 밖으로 밀려났다.']], next: FAIL } });
    if (me.loyal || me.jeong || me.timid) out.push({ id: 'help', t: '쓰러진 아이의 물지게를 대신 받쳐 준다', hint: c.mo === 'eye' ? '누가 보고 있을지 모른다' : '내 몫이 버거워진다', c: c.mo === 'eye' ? null : '자질:근골', dc: 55, mod: c2 => c2.a.mod, res: (c, ok) => (c.mo === 'eye' || ok) ? pass(c, c.mo === 'eye' ? '쓰러진 아이의 물지게를 받쳐 산문까지 함께 올랐다. 정자의 노인이 내려와 내 어깨를 짚었다. "물은 다른 아이가 지면 된다." 그 자리에서' : '쓰러진 아이의 물지게까지 받쳐 사흘을 버텼다. 마지막 날 다리가 떨려 계단을 기다시피 올랐다. 그래도') : { beats: [['nar', '남의 물지게를 받치다 내 물동이를 엎었다. 쓰러졌던 아이는 이름이 불렸고, 나는 불리지 않았다.']], next: FAIL } });
    return out;
  } });
// 떨어졌다: 산문 앞에 무릎 꿇고 기다리는 길
const FAIL = c => ({ title: '닫힌 산문', open: [['nar', '해가 지자 산문이 닫혔다. 이름이 불리지 않은 아이들이 하나둘 산을 내려갔다.']],
  opts: c => [
    { id: 'kneel', t: '산문 앞에 무릎 꿇고 기다린다', hint: '의지', c: '의지', dc: 50, res: (c, ok) => ok
      ? { beats: [['nar', '사흘 밤을 산문 앞 돌바닥에 무릎 꿇고 있었다. 넷째 날 새벽, 빗자루를 든 사형이 문을 열고 한참 나를 내려다보았다.'], ['nar', '"정식 제자는 안 된다. 속가로라도 들겠느냐." 고개를 끄덕였다.']], go: function* (c) { I().join(c.P, c.a.sa.fid, '', 0, null, '속가'); } }
      : { beats: [['nar', '이틀째 밤 비가 내렸다. 새벽에 집에서 사람이 올라와 아무 말 없이 나를 업고 내려갔다. 그해 산문은 다시 열리지 않았다.']], cls: 'ng' } },
    { id: 'down', t: '산을 내려간다', res: () => ({ beats: [['nar', '그날은 산문을 넘지 못했다. 내려가는 길에 돌아보니 산문 등불이 하나씩 꺼지고 있었다.']], cls: 'ng' }) },
  ] });
// 「성인식」 머리글: 누가 머리를 올려 주고 무슨 말을 남기는지로, 집안이 내게 거는 기대를 글 속에서 먼저 보여 준다(engine/life.js 성인식이 부른다).
// 길 고르기(남는다·가업·생업·과거·출가…)는 엔진 그대로다. 전에는 누구에게나 「열다섯, 성인식을 치렀다」 한 줄이었다.
G.ACTS_TEXT = G.ACTS_TEXT || {};
G.ACTS_TEXT.comingOfAge = P => {
  const i = I(), girl = P.sex === '여', fam = i.familyOf ? i.familyOf(P) : [];
  const alive = r => fam.find(n => n.alive && (n.rels || []).includes(r));
  const dad = alive('아버지'), mom = alive('어머니'), tea = (i.relPeople(P, ['스승']) || []).find(b => b.alive);
  const f = P.member && i.facDef(P.member.fid), home = P.flags.homeCareer && (G.CAREERS || []).find(c => c.id === P.flags.homeCareer);
  const tie = girl ? '머리를 올려 비녀를 꽂아 주었다' : '상투를 틀어 주었다';
  const bk = G.LIFE.ACT && G.LIFE.ACT.bucket ? G.LIFE.ACT.bucket(P) : '';
  const crowd = f && f.t === '마' ? '교도들이' : '사형제들이';
  let who;
  if (bk === 'monk') who = `${tea ? i.J(tea.name, '이가') : '사문의 큰스님 한 분이'} 깎은 머리를 손바닥으로 한 번 쓸어 주었다. "이제부터 네가 짓는 업은 네가 진다."`;
  else if (bk === 'clan' && (dad || mom)) who = `사당 앞에서 ${i.J((dad || mom).name, '이가')} ${tie}. 집안 어른들이 둘러서서 보았다. "이제 네 이름 뒤에 가문이 따라 붙는다."`;
  else if (bk === 'clan') who = `사당 앞에서 ${f.n}의 어른 한 분이 ${tie}. 아무도 내 부모 이야기는 꺼내지 않았다.`;
  else if (f && tea) who = `${i.J(tea.name, '이가')} ${tie}. "이제부터 네 칼끝이 닿는 곳은 네가 책임진다."`;
  else if (f) who = `${f.n}의 어른 한 분이 ${tie}. ${crowd} 마당에 둘러서서 보았다.`;
  else if (home && dad) who = `${i.J(dad.name, '이가')} ${tie}. 그러고는 한참 ${home.n} 일 이야기를 했다. 잇기를 바라는 눈치였다.`;
  else if (home && mom) who = `${i.J(mom.name, '이가')} ${tie}. "네 아버지가 하던 일, 손에 익은 게 그것뿐이니."`;
  else if (dad || mom) who = `${i.J((dad || mom).name, '이가')} ${tie}. 잔칫상은 조촐했다.`;
  else who = girl ? '머리를 올려 줄 사람이 없었다. 혼자 개울물에 머리를 감고 비녀를 꽂았다.' : '상투를 틀어 줄 사람이 없었다. 혼자 개울물에 머리를 감고 묶었다.';
  const book = !f && i.baseOf(P, '학식') > 10 && !i.hasTrait(P, '문맹') ? ' 서당 훈장은 지나가는 길에 과거 이야기를 꺼냈다.' : '';
  return `성인식 날이었다. ${who}${book} 이제 어떤 길을 갈지 정해야 한다.`;
};
})(typeof window !== 'undefined' ? window : globalThis);
