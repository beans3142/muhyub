// 「은혜 갚음」 — 스승 자리를 소개받는 갈래(src/engine/events/act.js 형식, 2026-12-21).
// 전에는 누구에게나 「소개를 받아 찾아간다 · 마음만 받는다」 둘이었고, 판정 한 번으로 스승이 생기거나 돌려보내졌다.
// 여기서는 소개받는 고수가 왜 이제 제자를 찾는지 먼저 정한다(src/engine/life.js 보은 갈래가 부른다).
//  plain   그냥 늦게 사람을 찾는다
//  dying   몸이 다했다. 가진 것을 넘길 사람을 서둘러 찾는다
//  hunted  쫓기는 몸이다. 제자를 받으면 그 뒤를 쫓는 자들도 함께 온다
// 눈 밝은 사람은 단서로 속을 읽고, 묻는 길이 열린다. 사문의 사람은 사문을 두고 다른 스승을 모시는 일을 저울질하고,
// 셈 밝은 사람은 소개 대신 다른 것을 청할 수 있다.
(function (G) {
'use strict';
const I = () => G.LIFE._in;
const chaser = P => I().makeNpc(P, '스승을 쫓는 자', [2 - P.realm, 3 - P.realm], { band: [2, 3] }); // 이류에서 일류. 전에는 내 경지에 내 경지를 더해 만들었다

G.ACTS = G.ACTS || {};
G.ACTS.px_repay = {
  gap: 0, max: null,
  ctx: (P, t) => { const a = t.arg; if (!a) return null; return { a, cast: { n: a.n, m: a.m }, label: { n: a.n.name, m: a.m.name, role: a.m.role } }; },
  happen: [{ id: 'teacher', again: true, title: '은혜 갚음', main: 'n', w: () => 1,
    mo: { plain: 3, dying: c => (c.a.m.age >= 70 ? 3 : 1.5), hunted: 1.5 },
    open: c => {
      const b = [['nar', c.a.lead], ['n', '', '제가 아는 분 가운데 제자를 찾는 분이 계십니다. 제 이름을 대면 문은 열어 줄 겁니다.'], ['nar', c.a.per.includes(c.a.m.name) ? `그분은 ${c.a.per} 어른이라고 했다.` : `그분은 ${c.a.per} {m} 어른이라고 했다.`]];
      if (c.me.sharp) b.push(['nar', c.mo === 'dying' ? '{n|이가} 그분 이야기를 할 때마다 「아직은」이라는 말을 붙인다. 오래 기다릴 수 없는 사람인 모양이다.'
        : c.mo === 'hunted' ? '{n|이가} 그분이 사는 곳을 말하다 말고 목소리를 낮췄다. 아무에게나 알려서는 안 되는 곳이다.'
        : '{n}의 말에 군더더기가 없다. 은혜를 갚으러 온 사람의 얼굴이다.']);
      return b;
    },
    opts: c => {
      const me = c.me, P = c.P, out = [];
      out.push({ id: 'go', t: '소개를 받아 찾아간다', hint: '시험이 있다', res: () => ({ next: VISIT }) });
      if (me.sharp || me.cold) out.push({ me: 1, id: 'why', t: '그분이 왜 이제 와서 제자를 찾는지 묻는다', res: () => ({ next: WHY }) });
      if (P.member && (me.loyal || me.jeong)) out.push({ me: 1, id: 'sect', t: '사문을 두고 다른 스승을 모실 수는 없다고 한다', res: () => ({ beats: [['me', '', '사문이 있는 몸이오. 마음만 받겠소.'], ['n', '{n|이가} 고개를 깊이 숙였다.', '그 말씀을 들으니 그날 일이 더 고맙습니다.']], go: function* (c) { c.a.n.bond = (c.a.n.bond || 0) + 10; } }) });
      if ((me.sly || me.sapa) && P.wealth < 200) out.push({ me: 1, id: 'trade', t: '스승 대신 살림에 보탬이 될 길을 청한다', res: () => ({ beats: [['me', '', '배움은 혼자서도 하겠소. 그보다 요즘 먹고살 길이 막막하오.'], ['nar', '{n|이가} 잠시 눈을 끔벅이더니 웃었다. 이레 뒤 그가 아는 상단의 호위 일이 내 몫으로 들어왔다.']], go: function* (c) { c.P.wealth += 25 + Math.floor(c.P.R() * 25); } }) });
      // 4차 재검수(2026-12-22): 은혜를 받는 쪽의 처지(지금 모시는 스승·아랫사람·살림·몸·이름)에 따라 길이 더 열린다
      const i = I(), myM = (i.relPeople(P, ['스승']) || []).find(b => b.alive !== false), low = (i.relPeople(P, ['제자', '사제', '사매']) || []).find(b => b.alive !== false && (b.age || 30) < P.age);
      if (myM) out.push({ me: 1, id: 'ask_m', t: '지금 모시는 스승께 먼저 여쭙는다', hint: '스승의 뜻을 따른다', res: () => ({ beats: [['nar', `${myM.name}에게 그 고수의 이름을 꺼냈다. 스승은 한참 찻잔만 돌렸다.`], ['nar', (myM.bond || 0) < 30 ? '"나한테서 다 못 배운 것을 남에게서 찾느냐." 그 말을 끝으로 스승은 돌아앉았다. 그 고수를 찾아가는 일은 접었다. 그날 밤 스승의 방에서 늦게까지 불이 꺼지지 않았다.' : '"내가 가르칠 수 있는 데까지는 왔다. 가 보거라. 다만 내 제자였다는 것은 잊지 말고." 스승이 먼저 등을 떠밀었다.']], go: function* (c) { if ((myM.bond || 0) < 30) { myM.bond = (myM.bond || 0) + 5; return null; } myM.bond = (myM.bond || 0) + 5; return VISIT; } }) });
      if (low) out.push({ me: 1, id: 'pass', t: `나 대신 ${i.J(low.name, '을를')} 보내 달라 청한다`, hint: '아랫사람에게 길을 연다', res: () => ({ beats: [['me', '', '나보다 그 아이가 더 급하오. 아직 제 길을 못 찾았소.'], ['nar', `{n|은는} ${i.J(low.name, '을를')} 한참 살피더니 고개를 끄덕였다. 한 달 뒤 ${i.J(low.name, '이가')} 짐을 싸서 산으로 들어갔다. 떠나는 날 내게 세 번 절했다.`]], go: function* (c) { low.bond = (low.bond || 0) + 20; c.a.n.bond = (c.a.n.bond || 0) + 5; } }) });
      if (P.age >= 18) out.push({ id: 'drink', t: '빚은 없다며 술상부터 차린다', hint: '은혜 대신 벗으로', res: () => ({ beats: [['me', '', '살려 보낸 것은 내 마음이 편하자고 한 일이오. 갚을 것 없소. 술이나 한잔 하시오.'], ['nar', '{n|은는} 처음엔 잔을 사양하다 세 순배 뒤에 그날 이야기를 했다. 쓰러져서 올려다본 내 얼굴이 꿈에 나왔다고 했다. 새벽에 일어나 보니 {n|은는} 탁자에 엎드려 자고 있었다.']], go: function* (c) { c.a.n.bond = (c.a.n.bond || 0) + 15; if (!(c.a.n.rels || []).includes('벗') && c.a.n.bond >= 40) c.a.n.rels.push('벗'); } }) });
      if (P.wealth >= 20) out.push({ id: 'gift', t: '빈손으로는 못 간다며 예물부터 갖춘다', hint: '살림이 든다', res: () => ({ beats: [['nar', c.mo === 'dying' ? '장터를 돌아 묵은 인삼 한 뿌리와 좋은 차를 샀다. 앓는 어른께 드릴 것이었다.' : '장터를 돌아 좋은 차와 비단 한 필을 샀다. {n|이가} "그분은 그런 거 안 보십니다" 하면서도 보자기를 고쳐 싸 주었다.']], go: function* (c) { c.P.wealth = Math.max(0, c.P.wealth - 10); c.a.easy = (c.a.easy || 0) + 6; return VISIT; } }) });
      if (P.realm >= 3 || i.stageOf(P.fame) >= 2) out.push({ me: 1, id: 'proud', t: '이름 없는 고수에게 굽힐 수는 없다 한다', hint: '내 자리를 지킨다', res: () => ({ beats: [['me', '', '내 이름으로 걸어온 길이오. 이제 와 모르는 어른 문 앞에 무릎 꿇기는 어렵소.'], ['nar', '{n|은는} 입을 다물었다. 돌아서는 등에 실망이 묻어 있었다. 그 고수가 내 경지를 알면 무어라 했을지, 그날 밤 잠깐 궁금했다.']], go: function* (c) { c.a.n.bond = (c.a.n.bond || 0) - 5; } }) });
      if (c.mo === 'dying' && ((P.pills || []).length || ((P.skill || {}).doctor || 0) >= 150)) out.push({ me: 1, id: 'cure', t: (P.pills || []).length ? '품속의 영약을 챙겨 찾아간다' : '약재를 달여 들고 찾아간다', hint: '앓는 어른을 먼저 돌본다', res: () => ({ beats: [['nar', '병자에게 줄 것부터 챙겼다. {n|이가} 그것을 보고 한참 말이 없었다.'], ['n', '', '그분께 그런 걸 들고 가는 사람은 처음일 겁니다.']], go: function* (c) { if ((c.P.pills || []).length) c.P.pills.shift(); c.a.easy = (c.a.easy || 0) + 10; c.a.cured = true; return VISIT; } }) });
      out.push({ id: 'no', t: '마음만 받는다', res: () => ({ beats: [['nar', '{n|은는} 서운한 기색을 감추고 돌아갔다. 그 고수의 이름은 마음 한쪽에 남았다.']] }) });
      // 넷까지만 세운다(docs/rules/choices.md O2). 앓는 어른을 돌보는 길은 먼저 남기고, 나머지는 해마다 돌아가며 둘을 고른다
      const roll = o => (o.id === 'cure' ? -1 : [...o.id].reduce((a, x) => (a * 31 + x.charCodeAt(0) + P.year * 7) % 997, 7));
      if (out.length > 4) { const mid = out.slice(1, -1).sort((a, b) => roll(a) - roll(b)).slice(0, 2); return [out[0], ...mid, out[out.length - 1]]; }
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
    c.mo === 'dying' && { id: 'rush', t: '그 길로 밤을 도와 달려간다', hint: '시간이 없다', res: () => ({ beats: [['nar', '짐도 제대로 꾸리지 않고 길을 나섰다. {n|이가} 앞장서 산길을 잡았다. 새벽 안개 속에 초가 한 채가 보였다.']], go: function* (c) { c.a.easy = (c.a.easy || 0) + 5; return VISIT; } }) },
    c.mo === 'hunted' && { id: 'scout', t: '쫓는 자들이 누구인지 먼저 알아본다', c: '수읽기', dc: 50, hint: '수읽기', res: (c, ok) => ({ beats: ok ? [['nar', '객잔과 나루를 돌며 사흘을 물었다. 그 고수를 찾는 자들은 셋이고, 한 사람은 왼손이 없으며, 늘 그믐밤에 움직인다고 했다.']] : [['nar', '사흘을 물었지만 다들 그 이야기만 나오면 입을 닫았다. 아는 것 없이 산으로 들었다.']], go: function* (c) { if (ok) c.a.known = true; return VISIT; } }) },
    c.mo === 'plain' && { id: 'kind', t: '그분이 어떤 사람을 찾는지 캐묻는다', res: () => ({ beats: [['n', '', '말 많은 사람을 싫어하십니다. 그리고 차를 따를 때 손이 떨리지 않는 사람이요.'], ['nar', '그날 밤 찻잔 가득 물을 따라 들고 마당을 열 바퀴 돌았다. 몇 번은 엎질렀다.']], go: function* (c) { c.a.easy = (c.a.easy || 0) + 4; return VISIT; } }) },
    { id: 'with', t: '{n}에게 함께 가 달라 청한다', hint: '소개한 이가 곁에 선다', res: () => ({ beats: [['n', '{n|이가} 잠깐 놀라더니 웃었다.', '제가 따라가면 그분이 저까지 내쫓으실지도 모릅니다. 그래도 가지요.']], go: function* (c) { c.a.n.bond = (c.a.n.bond || 0) + 8; c.a.easy = (c.a.easy || 0) + 3; return VISIT; } }) },
    { id: 'no', t: '물러난다', res: () => ({ beats: [['nar', c.mo === 'hunted' ? '남의 원수까지 물려받을 수는 없었다. {n|은는} 고개를 끄덕였다. "그 말씀이 옳습니다."' : '{n|은는} 서운한 기색을 감추고 돌아갔다.']] }) },
  ].filter(Boolean) });
// 찾아간다: 시험. 속에 따라 시험과 그 뒤가 다르다
const VISIT = c => ({ title: '{m}의 문', open: [['nar', c.mo === 'dying' ? '{m|은는} 누운 채로 나를 맞았다. 기침 끝에 피가 섞였다. 그래도 눈빛만은 칼날 같았다.' : c.mo === 'hunted' ? '{m}의 거처는 산속 깊은 곳에 있었다. 문 앞 나무에 오래된 칼자국이 여럿 나 있었다.' : '{m|은는} 문을 열어 놓고 차를 끓이고 있었다. 내가 들어서도 고개를 들지 않았다.']],
  go: function* (c) {
    const i = I(), P = c.P, m = c.a.m;
    const ok = i.check(P, P.R() < 0.5 ? '성품' : '이해', (c.mo === 'dying' ? 38 : 45) - (c.a.easy || 0)).ok;
    if (!ok) { i.say(P, c.mo === 'dying' ? `${i.J(m.name, '은는')} 기침을 한참 하고 나서야 말했다. "네 손으로는 내 것을 못 받는다. 억지로 부으면 넘친다." 그러고는 눈을 감았다.` : c.mo === 'hunted' ? `${i.J(m.name, '은는')} 문틈으로 나를 한 번 보고 빗장을 질렀다. "내 일에 남의 집 자식을 끌어들일 수는 없다. 돌아가라."` : `${i.J(m.name, '은는')} 내가 따른 차를 한 모금 마시고 내려놓았다. "아직 때가 아니다." 찻잔에는 내가 흘린 물자국이 남아 있었다.`, 'ng'); return; }
    if (c.a.cured) i.say(P, `가져간 약을 달여 올렸다. ${i.J(m.name, '은는')} 쓴맛에 얼굴을 찌푸리면서도 사발을 비웠다.`, 'bond');
    i.meet(P, m, '스승'); i.relHook(P, m, '스승'); m.bond = 20;
    i.say(P, `${c.a.n.name}의 소개로 ${i.J(m.name, '을를')} 스승으로 모셨다.`, 'big');
    if (c.mo === 'dying') { m.age = Math.max(m.age, 72); i.say(P, `"시간이 없다. 한 번 보여 줄 때 다 가져가거라." 스승은 그날 밤부터 쉬지 않고 가르쳤다.`, 'bond'); }
    if (c.mo === 'hunted') return HUNT;
  } });
// 쫓는 자들: 제자가 된 지 얼마 안 되어 그들이 온다
const HUNT = c => ({ title: '스승을 쫓는 자들', open: [['nar', '석 달째 되던 밤, 거처 아래 숲에서 횃불 셋이 올라왔다. 스승은 말없이 벽에 걸린 검을 내렸다.']],
  opts: c => [
    { id: 'front', t: '스승 앞을 막아선다', res: () => ({ beats: [['nar', '횃불 앞으로 걸어 나갔다. 스승의 숨소리가 등 뒤에서 거칠었다.']], pre: '검을 뽑는다', go: function* (c) {
      const i = I(), P = c.P, e = chaser(P);
      const r = yield* i.fightAsk(P, e, '스승을 쫓는 자', { lethal: P.realm >= 2 });
      if (!P.alive) return;
      if (r && r.win) { c.a.m.bond = (c.a.m.bond || 0) + 25; i.say(P, '횃불이 하나씩 숲으로 물러갔다. 스승은 한참 내 등을 보다가 말했다. "그놈들이 다시 오면, 그때는 네 원수이기도 하다."', 'ok'); }
      else { i.say(P, '스승이 내 앞으로 나서서야 그들이 물러갔다. 스승은 그 일로 한 철을 앓았다.', 'ng'); }
    } }) },
    c.a.known && { id: 'ambush', t: '그믐 산길에 먼저 숨어 기다린다', c: '은신', dc: 45, hint: '알아 둔 것을 쓴다', res: (c, ok) => ({ beats: ok ? [['nar', '알아 둔 대로 그믐밤이었다. 바위 뒤에 엎드려 있다가 맨 앞 횃불을 쳐서 떨어뜨렸다. 왼손 없는 사내가 소리를 지르자 나머지가 어둠 속으로 흩어졌다. 한동안은 오지 못할 것이다.']] : [['nar', '숨을 죽이고 기다렸지만 저들이 먼저 냄새를 맡았다. 횃불이 내가 숨은 바위 쪽으로 몰려왔다.']], go: function* (c) {
      if (ok) { c.a.m.bond = (c.a.m.bond || 0) + 20; return; }
      const i = I(), P = c.P, e = chaser(P); const r = yield* i.fightAsk(P, e, '스승을 쫓는 자', { lethal: P.realm >= 2 });
      if (P.alive && r && !r.win) i.say(P, '스승이 뒤늦게 내려와서야 그들이 물러갔다. 스승은 내 상처를 싸매며 한마디도 하지 않았다.', 'ng');
    } }) },
    (c.P.member || (I().relPeople(c.P, ['벗', '의형제']) || []).some(b => b.alive !== false)) && { id: 'call', t: c.P.member ? '사문에 급히 사람을 보낸다' : '벗에게 급히 기별을 띄운다', hint: '홀로 막지 않는다', res: () => ({ beats: [['nar', '산 아래 마을 아이에게 은자를 쥐여 서찰을 들려 보냈다. 스승과 둘이 문을 걸고 밤을 버텼다.'], ['nar', c.P.member ? '새벽에 사문 사람들이 산길을 올라왔다. 횃불은 이미 물러가고 없었다. 스승은 남의 문파 제자들에게 고개를 숙였다. 그 모습이 오래 마음에 걸렸다.' : '날이 밝을 무렵 벗이 말을 몰아 올라왔다. 숲에는 꺼진 횃불 자루만 남아 있었다. "다음엔 좀 일찍 부르게."']], go: function* (c) { c.a.m.bond = (c.a.m.bond || 0) + 5; } }) },
    { id: 'talk', t: '횃불 앞에 홀로 나가 까닭부터 묻는다', c: '언변', dc: 55, hint: '언변', res: (c, ok) => ({ beats: ok ? [['nar', '횃불 앞에 빈손으로 섰다. 맨 앞의 사내가 한참 나를 보다 말했다. "스무 해 전 그 늙은이가 우리 형님을 벴다. 너는 모르는 일이다." 그들은 그날 물러갔다. 다시 오겠다는 말을 남겼다.']] : [['nar', '말을 꺼내기도 전에 칼이 먼저 날아왔다. 저들은 들을 생각이 없었다.']], go: function* (c) {
      if (ok) return;
      const i = I(), P = c.P, e = chaser(P); const r = yield* i.fightAsk(P, e, '스승을 쫓는 자', { lethal: P.realm >= 2 });
      if (P.alive && r && r.win) c.a.m.bond = (c.a.m.bond || 0) + 15;
    } }) },
    { id: 'move', t: '스승을 모시고 밤길로 거처를 옮긴다', c: '반응', dc: 45, res: (c, ok) => ({ beats: ok ? [['nar', '스승을 업고 뒷길로 내려왔다. 새벽녘 돌아보니 거처 쪽 하늘이 붉었다. 그들은 빈집을 태웠다.']] : [['nar', '뒷길에서 발을 헛디뎠다. 쫓는 자들의 횃불이 가까워졌을 때 스승이 내 손을 뿌리치고 돌아섰다. 그날 스승은 팔 하나를 잃었다.']], go: function* (c) { if (ok) c.a.m.bond = (c.a.m.bond || 0) + 15; else { c.a.m.realm = Math.max(0, (c.a.m.realm || 0) - 1); c.a.m.onearm = true; } } }) },
  ].filter(Boolean) });
})(typeof window !== 'undefined' ? window : globalThis);
