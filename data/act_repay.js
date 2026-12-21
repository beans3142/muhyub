// 「은혜 갚음」 — 스승 자리를 소개받는 갈래(engine/act.js 형식, 2026-12-21).
// 전에는 누구에게나 「소개를 받아 찾아간다 · 마음만 받는다」 둘이었고, 판정 한 번으로 스승이 생기거나 돌려보내졌다.
// 여기서는 소개받는 고수가 왜 이제 제자를 찾는지 먼저 정한다(engine/life.js 보은 갈래가 부른다).
//  plain   그냥 늦게 사람을 찾는다
//  dying   몸이 다했다. 가진 것을 넘길 사람을 서둘러 찾는다
//  hunted  쫓기는 몸이다. 제자를 받으면 그 뒤를 쫓는 자들도 함께 온다
// 눈 밝은 사람은 단서로 속을 읽고, 묻는 길이 열린다. 사문의 사람은 사문을 두고 다른 스승을 모시는 일을 저울질하고,
// 셈 밝은 사람은 소개 대신 다른 것을 청할 수 있다.
(function (G) {
'use strict';
const I = () => G.LIFE._in;

G.ACTS = G.ACTS || {};
G.ACTS.px_repay = {
  gap: 0, max: null,
  ctx: (P, t) => { const a = t.arg; if (!a) return null; return { a, cast: { n: a.n, m: a.m }, label: { n: a.n.name, m: a.m.name, role: a.m.role } }; },
  happen: [{ id: 'teacher', again: true, title: '은혜 갚음', main: 'n', w: () => 1,
    mo: { plain: 3, dying: c => (c.a.m.age >= 70 ? 3 : 1.5), hunted: 1.5 },
    open: c => {
      const b = [['nar', c.a.lead], ['n', '', '제가 아는 분 가운데 제자를 찾는 분이 계십니다. 제 이름을 대면 문은 열어 줄 겁니다.'], ['nar', c.a.per.includes(c.a.m.name) ? `${c.a.per}.` : `{m}, ${c.a.per}.`]];
      if (c.me.sharp) b.push(['nar', c.mo === 'dying' ? '{n|이가} 그분 이야기를 할 때마다 「아직은」이라는 말을 붙인다. 오래 기다릴 수 없는 사람인 모양이다.'
        : c.mo === 'hunted' ? '{n|이가} 그분이 사는 곳을 말하다 말고 목소리를 낮췄다. 아무에게나 알려서는 안 되는 곳이다.'
        : '{n}의 말에 군더더기가 없다. 은혜를 갚으러 온 사람의 얼굴이다.']);
      return b;
    },
    opts: c => {
      const me = c.me, P = c.P, out = [];
      out.push({ id: 'go', t: '소개를 받아 찾아간다', hint: '시험이 있다', res: () => ({ next: VISIT }) });
      if (me.sharp || me.cold) out.push({ id: 'why', t: '그분이 왜 이제 와서 제자를 찾는지 묻는다', res: () => ({ next: WHY }) });
      if (P.member && (me.loyal || me.jeong)) out.push({ id: 'sect', t: '사문을 두고 다른 스승을 모실 수는 없다고 한다', res: () => ({ beats: [['me', '', '사문이 있는 몸이오. 마음만 받겠소.'], ['n', '{n|이가} 고개를 깊이 숙였다.', '그 말씀을 들으니 그날 일이 더 고맙습니다.']], go: function* (c) { c.a.n.bond = (c.a.n.bond || 0) + 10; } }) });
      if ((me.sly || me.sapa) && P.wealth < 200) out.push({ id: 'trade', t: '스승 대신 살림에 보탬이 될 길을 청한다', res: () => ({ beats: [['me', '', '배움은 혼자서도 하겠소. 그보다 요즘 먹고살 길이 막막하오.'], ['nar', '{n|이가} 잠시 눈을 끔벅이더니 웃었다. 이레 뒤 그가 아는 상단의 호위 일이 내 몫으로 들어왔다.']], go: function* (c) { c.P.wealth += 25 + Math.floor(c.P.R() * 25); } }) });
      out.push({ id: 'no', t: '마음만 받는다', res: () => ({ beats: [['nar', '{n|은는} 서운한 기색을 감추고 돌아갔다. 그 고수의 이름은 마음 한쪽에 남았다.']] }) });
      return out;
    } }],
};
// 묻는다: 속이 드러나고, 그 위에서 다시 고른다
const WHY = c => ({ title: '제자를 찾는 까닭', open: c.mo === 'dying'
  ? [['n', '{n|이가} 한참 망설이다 털어놓았다.', '그분은 올겨울을 넘기기 어렵습니다. 평생 익힌 것을 땅에 묻고 가실까 봐 제가 다 조급합니다.']]
  : c.mo === 'hunted'
  ? [['n', '{n|이가} 문밖을 한 번 살폈다.', '그분을 쫓는 자들이 있습니다. 젊은 날의 원수라 들었습니다. 제자를 받으면 그 일도 함께 물려받게 될지 모릅니다.']]
  : [['n', '', '사람을 가리시는 분입니다. 여태 마음에 드는 아이를 못 만나셨을 뿐입니다.']],
  opts: c => [
    { id: 'go', t: c.mo === 'hunted' ? '그래도 찾아간다' : '찾아간다', hint: '시험이 있다', res: () => ({ next: VISIT }) },
    { id: 'no', t: '물러난다', res: () => ({ beats: [['nar', c.mo === 'hunted' ? '남의 원수까지 물려받을 수는 없었다. {n|은는} 고개를 끄덕였다. "그 말씀이 옳습니다."' : '{n|은는} 서운한 기색을 감추고 돌아갔다.']] }) },
  ] });
// 찾아간다: 시험. 속에 따라 시험과 그 뒤가 다르다
const VISIT = c => ({ title: '{m}의 문', open: [['nar', c.mo === 'dying' ? '{m|은는} 누운 채로 나를 맞았다. 기침 끝에 피가 섞였다. 그래도 눈빛만은 칼날 같았다.' : c.mo === 'hunted' ? '{m}의 거처는 산속 깊은 곳에 있었다. 문 앞 나무에 오래된 칼자국이 여럿 나 있었다.' : '{m|은는} 문을 열어 놓고 차를 끓이고 있었다. 내가 들어서도 고개를 들지 않았다.']],
  go: function* (c) {
    const i = I(), P = c.P, m = c.a.m;
    const ok = i.check(P, P.R() < 0.5 ? '성품' : '이해', c.mo === 'dying' ? 38 : 45).ok;
    if (!ok) { i.say(P, `${i.J(m.name, '이가')} 한참 보더니 "아직 때가 아니다" 하고 돌려보냈다.`, 'ng'); return; }
    i.meet(P, m, '스승'); i.relHook(P, m, '스승'); m.bond = 20;
    i.say(P, `${c.a.n.name}의 소개로 ${i.J(m.name, '을를')} 스승으로 모셨다.`, 'big');
    if (c.mo === 'dying') { m.age = Math.max(m.age, 72); i.say(P, `"시간이 없다. 한 번 보여 줄 때 다 가져가거라." 스승은 그날 밤부터 쉬지 않고 가르쳤다.`, 'bond'); }
    if (c.mo === 'hunted') return HUNT;
  } });
// 쫓는 자들: 제자가 된 지 얼마 안 되어 그들이 온다
const HUNT = c => ({ title: '스승을 쫓는 자들', open: [['nar', '석 달째 되던 밤, 거처 아래 숲에서 횃불 셋이 올라왔다. 스승은 말없이 벽에 걸린 검을 내렸다.']],
  opts: c => [
    { id: 'front', t: '스승 앞을 막아선다', res: () => ({ beats: [['nar', '횃불 앞으로 걸어 나갔다. 스승의 숨소리가 등 뒤에서 거칠었다.']], pre: '검을 뽑는다', go: function* (c) {
      const i = I(), P = c.P, e = i.makeNpc(P, '스승을 쫓는 자', [Math.max(0, P.realm - 1), P.realm]);
      const r = yield* i.fightAsk(P, e, '스승을 쫓는 자', { lethal: P.realm >= 2 });
      if (!P.alive) return;
      if (r && r.win) { c.a.m.bond = (c.a.m.bond || 0) + 25; i.say(P, '횃불이 하나씩 숲으로 물러갔다. 스승은 한참 내 등을 보다가 말했다. "그놈들이 다시 오면, 그때는 네 원수이기도 하다."', 'ok'); }
      else { i.say(P, '스승이 내 앞으로 나서서야 그들이 물러갔다. 스승은 그 일로 한 철을 앓았다.', 'ng'); }
    } }) },
    { id: 'move', t: '스승을 모시고 밤길로 거처를 옮긴다', c: '반응', dc: 45, res: (c, ok) => ({ beats: ok ? [['nar', '스승을 업고 뒷길로 내려왔다. 새벽녘 돌아보니 거처 쪽 하늘이 붉었다. 그들은 빈집을 태웠다.']] : [['nar', '뒷길에서 발을 헛디뎠다. 쫓는 자들의 횃불이 가까워졌을 때 스승이 내 손을 뿌리치고 돌아섰다. 그날 스승은 팔 하나를 잃었다.']], go: function* (c) { if (ok) c.a.m.bond = (c.a.m.bond || 0) + 15; else { c.a.m.realm = Math.max(0, (c.a.m.realm || 0) - 1); c.a.m.onearm = true; } } }) },
  ] });
})(typeof window !== 'undefined' ? window : globalThis);
