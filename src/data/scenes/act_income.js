// 세력의 밥줄 일 둘 — 「전답 소작」·「표국 지분」(src/engine/events/act.js 형식, 2026-12-21).
// 전에는 소작료를 걷으러 가면 누구든 「절반만 받고 미룬다 · 정해진 만큼 받는다」 둘이었고(24생 측정 8생 11번 같은 묶음),
// 표행에 따라가면 「성실히 한다 · 요령 있게 빨리 끝낸다 · 돈 셈을 따로 챙긴다」 셋이 한 줄로 끝났다.
// 여기서는 그 자리의 속을 먼저 정한다(src/engine/organizations/orgs.js incomeEvent가 부른다).
//  전답: 정말 흉년이다 · 쌀을 숨겼다 · 마을이 함께 버티기로 했다 · 소작료는 냈는데 마름이 떼먹었다
//  표행: 별일 없는 길 · 표국이 사문 이름을 방패로 수상한 짐을 실었다 · 길목에 산적이 노린다 · 관문 관리가 뒷돈을 바란다
// 눈 밝은 사람만 단서의 뜻을 읽는다. 선택지는 나에게서 나온다(성미·말재주·정사마·주머니).
(function (G) {
'use strict';
const I = () => G.LIFE._in, A = () => G.LIFE.ACT;
// 늙은 소작인·짐꾼이 나에게: 합쇼. 내가 그들에게: 어린 나이면 해요, 어른이면 하게
const M = (c, kid, adult) => (c.P.age < 20 ? kid : adult);

function base(P, t) {
  const a = t.arg; if (!a) return null;
  const c = { a, f: a.c.f, h: a.c.h, dark: a.dark, cast: { h: a.c.h }, label: { fac: a.c.f.n, h: a.c.h ? a.c.h.name : '윗사람' } };
  // 불가 제자는 봉을 쥔다(사문 생활 규칙)
  if (A().bucket(P) === 'monk') c.fix = t => t.replace(/칼(?=[을은이만 ])/g, '봉').replace(/칼로/g, '봉으로');
  return c;
}
const ST = (c, d) => c.a.st(c.P, d), MER = (c, d) => c.a.merit(c.P, d);

G.ACTS = G.ACTS || {};
// ───────── 전답 소작 ─────────
G.ACTS.px_farm = {
  gap: 0, max: null,
  ctx: (P, t) => { const c = base(P, t); if (!c) return null; const i = I(); const ten = i.makeNpc(P, '늙은 소작인', [0, 0], { sex: 'm' }); ten.age = 55 + Math.floor(P.R() * 15); c.cast.ten = ten; c.label.ten = ten.name; return c; },
  happen: [{ id: 'rent', again: true, title: '전답 소작', main: 'ten', w: () => 1,
    mo: { real: 3, hide: 2, stir: c => (c.dark ? 2.5 : 1.2), steal: 1.5 },
    open: c => {
      // 해마다 가는 길이라 차례로 돌린다
      // 처음 온 사람도 알아듣게: 누구 논인지, 왜 내가 왔는지, 올해 무슨 일이 있었는지를 먼저 말한다(docs/rules/events.md E6)
      const WHY = ['봄부터 비가 오지 않아', '여름 장마에 논둑이 터져서', '메뚜기 떼가 지나가서', '마을에 돌림병이 돌아 일할 사람이 모자라서'], gf = c.P.flags, gk = gf.farmGo ?? Math.floor(c.P.R() * WHY.length); gf.farmGo = gk + 1;
      const fn = I().J(c.f.n, '은는'), last = gf.farmLast; const b = [['nar', gf.farmN ? `올해도 소작료를 받으러 산 아래 마을에 갔다.${last === 'soft' ? ' 지난번에 절반을 미뤄 준 마을이다.' : last === 'hard' ? ' 지난번에 정한 대로 다 받아 온 마을이다. 사람들이 나를 보고도 인사를 하지 않았다.' : ''}` : `${fn} 산 아래 마을에 논을 빌려주고 해마다 쌀을 받는다. 올해는 윗사람이 그 일을 나에게 맡겼다.`]];
      gf.farmN = (gf.farmN || 0) + 1;
      if (c.mo === 'steal') { b.push(['ten', '{ten|이가} 품에서 종이를 꺼내 보였다.', '소작료는 지난달에 마름에게 다 냈습니다. 여기 받았다는 표도 있습니다.']); b.push(['nar', `마름은 ${c.f.n} 대신 소작료를 걷는 사람이다. 그런데 창고에는 이 마을에서 들어온 쌀이 없다.`]); }
      else if (c.mo === 'stir') b.push(['ten', `{ten|이가} ${WHY[gk % WHY.length]} 농사를 절반밖에 못 지었다고 했다.`, '올해는 못 냅니다. 마을 사람들이 다 같이 그러기로 했습니다.']);
      else b.push(['ten', `{ten|이가} ${WHY[gk % WHY.length]} 농사를 절반밖에 못 지었다고 했다.`, '정한 대로 다 내면 겨울에 굶는 집이 나옵니다. 올해만 절반으로 줄여 주십시오.']);
      b.push(['nar', c.me.sharp
        ? (c.mo === 'real' ? '쌀독이 비어 있고 아이들 얼굴이 부어 있었다. 거짓말은 아닌 것 같았다.'
          : c.mo === 'hide' ? '그런데 뒤뜰 짚단 아래에 흙을 새로 덮은 자국이 있었다. 쌀을 숨겨 둔 것 같았다.'
          : c.mo === 'stir' ? '옆집 마당에 사내들이 낫을 들고 모여 있었다. 억지로 걷으면 싸움이 날 것 같았다.'
          : `표에 찍힌 도장이 ${c.f.n}의 것이 아니었다. 마름이 따로 만든 도장 같았다.`)
        : (c.mo === 'steal' ? '표에는 붉은 도장이 찍혀 있었다. 맞는 도장인지는 알 수 없었다.' : '노인이 쌀독을 열어 보였다. 바닥이 보였다. 정말 없는지 다른 데 숨겼는지는 알 수 없었다.')]);
      return b;
    },
    opts: c => {
      const me = c.me, P = c.P, i = I(), out = [];
      if (c.mo === 'steal') {
        out.push({ id: 'trace', t: '표를 들고 마름을 찾아가 따진다', res: () => ({ next: STEWARD }) });
        out.push({ id: 'again', t: '마름 일은 모르겠고, 소작료는 다시 받는다', hint: '마음이 무겁다', res: () => ({ beats: [['nar', '노인은 한참 표를 쥐고 서 있다가 아들을 불러 마지막 남은 볍씨 자루를 내왔다.']], go: function* (c) { ST(c, 3); MER(c, 4); yield* i.applyFx(P, ['align-4']); } }) });
      } else {
        out.push({ id: 'soft', t: '절반만 받는다. 모자란 까닭은 내가 윗사람에게 말한다', hint: c.dark ? '위에서 좋게 보지 않는다' : '평판이 조금 깎일 수 있다', res: () => (P.flags.farmLast = 'soft', c.mo === 'hide')
          ? { beats: [['nar', '절반만 받고 돌아섰다. 마을 어귀에서 돌아보니 {ten|이가} 뒤뜰 짚단 쪽으로 가고 있었다.']], go: function* (c) { ST(c, c.dark ? -5 : -1); yield* i.applyFx(P, ['align+1']); } }
          : { beats: [['nar', '절반만 받아 돌아가서 모자란 까닭을 말했다. 나머지는 내년에 받기로 했다.'], ['nar', c.mo === 'stir' ? '옆집 마당에 모여 있던 사내들이 낫을 내려놓고 흩어졌다.' : '{ten|이가} 문밖까지 나와 몇 번이고 허리를 굽혔다.']], go: function* (c) { ST(c, c.dark ? -5 : -1); yield* i.applyFx(P, ['align+3']); } } });
        out.push({ id: 'hard', t: '정한 대로 다 받는다', hint: '굶는 집이 나올 수 있다', res: () => (P.flags.farmLast = 'hard', c.mo === 'stir')
          ? { beats: [['nar', '쌀을 내오라고 하자 옆집 마당에 있던 사내들이 낫과 쇠스랑을 들고 몰려왔다.']], next: MOB }
          : c.mo === 'hide' ? { beats: [['nar', '정해진 만큼 내라 하자 {ten|이가} 한참 버티다 뒤뜰 짚단을 걷었다. 쌀가마가 셋 나왔다.']], go: function* (c) { ST(c, 4); MER(c, 5); } }
          : { beats: [['nar', '정한 대로 다 받았다. {ten|이가} 내년에 심을 볍씨까지 내왔다.'], ['nar', '그해 겨울, 그 마을에서 굶어 죽은 사람이 나왔다는 말을 들었다.']], go: function* (c) { ST(c, 4); MER(c, 5); yield* i.applyFx(P, ['align-2']); } } });
        out.push({ id: 'ask', t: '아직 받지 않고 돌아가서 윗사람에게 먼저 묻는다', res: () => (P.flags.farmLast = 'ask', c.dark)
          ? { beats: [['nar', '돌아가서 본 대로 말했다. 윗사람은 다음부터는 묻지 말고 받아 오라고 했다. 다른 사람이 마을로 내려가 정한 대로 다 받아 왔다.']], go: function* (c) { MER(c, -2); } }
          : c.mo === 'hide' ? { beats: [['nar', '돌아가서 본 대로 말했다. 윗사람이 사람을 보내 마을을 살폈고, 뒤뜰에서 숨긴 쌀이 나왔다. 겨울에 먹을 것만 남기고 받기로 했다.']], go: function* (c) { ST(c, 2); MER(c, 3); } }
          : { beats: [['nar', '돌아가서 본 대로 말했다. 윗사람은 창고 장부를 보더니 올해는 절반만 받으라고 했다. 그 말을 전하자 {ten|이가} 몇 번이고 고개를 숙였다.']], go: function* (c) { ST(c, -1); MER(c, 1); yield* i.applyFx(P, ['align+2']); } } });
        if (me.sharp && c.mo === 'hide') out.push({ id: 'dig', t: '뒤뜰 짚단을 걷어 보라고 한다', res: () => ({ beats: [['me', '', M(c, '할아버지, 뒤뜰 짚단 좀 걷어 봐요.', '영감, 뒤뜰 짚단부터 걷어 보게.')], ['nar', '{ten}의 얼굴이 하얘졌다. 짚단 아래에서 쌀가마 셋이 나왔다.'], ['ten', '', '…손주 놈들 겨울 날 거였습니다요.']], next: { title: '짚단 아래', open: [['nar', '쌀가마 셋이 마당에 놓였다. {ten|은는} 땅만 보고 서 있다.']], opts: c => [
          { id: 'take', t: '다 걷어 간다', res: () => ({ beats: [['nar', '쌀가마 셋을 다 수레에 실었다. 손주 둘이 문간에서 울었다.']], go: function* (c) { ST(c, 6); MER(c, 6); yield* i.applyFx(P, ['align-3']); } }) },
          { id: 'one', t: '정해진 몫만 받고 한 가마는 둔다', res: () => ({ beats: [['me', '', M(c, '한 가마는 둘게요. 다음엔 숨기지 말아요.', '한 가마는 두겠네. 다음엔 숨기지 말게.')], ['nar', '{ten|이가} 땅에 이마를 댔다.']], go: function* (c) { ST(c, 3); MER(c, 3); yield* i.applyFx(P, ['align+2']); } }) },
        ] } }) });
        // 정파 사람·의리 있는 사람: 내 주머니로 메운다
        if (!c.dark && (me.loyal || me.jeong) && P.wealth >= 10 && c.mo === 'real') out.push({ id: 'cover', t: '모자란 몫을 내 주머니에서 메운다', hint: '돈이 든다', res: () => ({ beats: [['nar', '노인에게는 아무것도 받지 않았다. 위에 올릴 몫은 내 전대에서 꺼내 채웠다.'], ['nar', '그해 겨울, 장날마다 그 집 손주가 멀리서 꾸벅 인사를 했다.']], go: function* (c) { P.wealth = Math.max(0, P.wealth - 10); ST(c, 2); yield* i.applyFx(P, ['align+4', 'fame+20']); } }) });
        // 말재주: 볍씨를 대 주고 수확을 나누자
        if (me.tongue || me.sly) out.push({ id: 'deal', t: '내년 볍씨를 대 주고 수확을 나누자고 한다', c: '지략', dc: 50, res: (c, ok) => ok
          ? { beats: [['me', '', M(c, '볍씨는 문파에서 댈게요. 가을에 넉넉히 나누면 되잖아요.', '볍씨는 문파에서 대겠네. 가을에 넉넉히 나누세.')], ['nar', '{ten|이가} 눈을 끔벅이다 고개를 끄덕였다. 이듬해 가을 소작료는 예년보다 많이 올라왔다.']], go: function* (c) { ST(c, 6); MER(c, 6); } }
          : { beats: [['nar', '볍씨 이야기를 꺼냈지만 위에서 볍씨 값을 내주지 않았다. 약속만 남았다.']], go: function* (c) { ST(c, -2); } } });
        // 사파·마교·냉정: 본보기로 한 집을 친다
        if (c.dark && (me.cold || me.sapa || me.ma)) out.push({ id: 'example', t: '본보기로 이 집 세간을 다 끌어낸다', hint: '마을이 이를 갈 것이다', res: () => ({ beats: [['nar', '노인의 세간을 마당에 다 끌어냈다. 솥까지 수레에 실었다.'], ['nar', '그날 해가 지기 전에 마을의 다른 집들이 소작료를 들고 줄을 섰다.']], go: function* (c) { ST(c, 8); MER(c, 8); yield* i.applyFx(P, ['align-6', 'infamy+40']); } }) });
      }
      return out.length > 4 ? out.filter(x => x.id !== 'ask').slice(0, 4) : out;
    } }],
};
// 마름이 떼먹은 소작료
const STEWARD = c => ({ title: '마름의 장부', open: [['nar', '마름의 집은 마을에서 가장 컸다. 도장을 내밀자 마름의 손이 멈췄다.']], opts: c => [
  { id: 'report', t: '장부째 들고 가 윗사람에게 고한다', res: () => ({ beats: [['nar', '마름의 장부를 품에 넣고 돌아와 {h}에게 올렸다.'], ['h', '{h|이가} 장부를 한참 넘기더니 말했다.', '이 자가 몇 해를 이렇게 먹었구나. 잘 찾아냈다.']], go: function* (c) { ST(c, 8); MER(c, 10); yield* I().applyFx(c.P, ['align+3']); } }) },
  { id: 'press', t: '그 자리에서 토해 내게 한다', c: c.me.big || c.me.strong ? '근력' : '지략', dc: 45, res: (c, ok) => ok
    ? { beats: [['nar', '마름의 멱살을 잡고 장부를 펼쳤다. 마름은 떼먹은 쌀을 노인들 집에 도로 내주겠다고 빌었다.']], go: function* (c) { ST(c, 5); MER(c, 5); yield* I().applyFx(c.P, ['align+4', 'fame+20']); } }
    : { beats: [['nar', '마름은 끝까지 모른다고 버텼다. 하인들이 몽둥이를 들고 나왔다. 물러날 수밖에 없었다.']], go: function* (c) { ST(c, -2); } } },
  (c.me.sapa || c.me.sly) && { id: 'cut', t: '못 본 척하는 값으로 몫을 나눠 받는다', hint: '들키면 끝이다', res: () => ({ beats: [['nar', '마름이 은자 몇 냥을 소매에 넣어 주었다. 장부는 덮었다.']], go: function* (c) { c.P.wealth += 8; if (c.P.R() < 0.3) { ST(c, -15); I().say(c.P, '석 달 뒤 마름이 다른 일로 잡혀가며 내 이름을 불었다.', 'ng'); } } }) },
].filter(Boolean) });
// 마을이 함께 버틴다
const MOB = c => ({ title: '낫을 든 마을', open: [['ten', '{ten|이가} 사내들 앞에 섰다.', '올해만 넘겨 주십시오. 넘겨 주시면 낫은 다시 논으로 갑니다.']], opts: c => [
  { id: 'back', t: '한 발 물러나 올해는 넘긴다', res: () => ({ beats: [['nar', '수레를 돌렸다. 사내들이 낫을 내렸다.']], go: function* (c) { ST(c, c.dark ? -6 : -2); yield* I().applyFx(c.P, ['align+2']); } }) },
  { id: 'scare', t: c.P.realm >= 2 ? '경공으로 맨 앞 사내의 낫을 빼앗아 꺾는다' : '맨 앞 사내를 밀쳐 낸다', c: '반응', dc: c.P.realm >= 2 ? 35 : 55, res: (c, ok) => ok
    ? { beats: [['nar', '맨 앞 사내의 낫이 두 동강 나 땅에 떨어졌다. 아무도 다음 발을 떼지 못했다. 쌀가마가 하나씩 나왔다.']], go: function* (c) { ST(c, 6); MER(c, 6); yield* I().applyFx(c.P, ['align-3']); } }
    : { beats: [['nar', '밀쳐 내다 낫 끝에 팔뚝을 베였다. 사내들도 놀라 물러섰다. 그날은 빈손으로 돌아왔다.']], go: function* (c) { yield* I().applyFx(c.P, ['hurt:경상:팔']); ST(c, -3); } } },
  (c.me.tongue || c.me.fair) && { id: 'talk', t: '내년 소작료를 깎아 주는 대신 올해 반은 받는다', c: '지략', dc: 45, res: (c, ok) => ({ beats: ok ? [['nar', '사내들이 서로 얼굴을 보더니 낫을 내렸다. 반은 받았다.']] : [['nar', '말이 먹히지 않았다. 해가 질 때까지 마주 서 있다가 빈손으로 돌아왔다.']], go: function* (c) { ST(c, ok ? 3 : -3); } }) },
].filter(Boolean) });

// ───────── 표국 지분 ─────────
G.ACTS.px_escort = {
  gap: 0, max: null,
  ctx: (P, t) => { const c = base(P, t); if (!c) return null; const i = I(); const bd = i.makeNpc(P, '표국의 표두', [0, 1], { sex: 'm' }); c.cast.bd = bd; c.label.bd = bd.name; return c; },
  happen: [{ id: 'trip', again: true, title: '표국 지분', main: 'bd', w: () => 1,
    mo: { plain: 2, bait: 1.5, bandit: 2.5, toll: 1.5 },
    open: c => {
      const b = [['nar', '{fac}의 밥줄 하나는 표국 지분이다. 이번 표행에 {fac}의 이름으로 내가 따라붙었다.']];
      b.push(['bd', '{bd|이가} 짐수레를 가리켰다.', c.mo === 'bait' ? '비단 열 짐이오. 가볍게 다녀옵시다.' : c.mo === 'toll' ? '이번 길엔 관문이 둘이오. 둘째 관문이 까다롭소.' : '사흘 길이오. 고개 하나만 넘으면 되오.']);
      b.push(['nar', c.me.sharp
        ? (c.mo === 'bait' ? '비단 짐이라는데 바퀴 자국이 너무 깊다. 쇠붙이 무게다.'
          : c.mo === 'bandit' ? '고개 아래 주막의 사내가 수레 수를 세더니 산으로 올라갔다.'
          : c.mo === 'toll' ? '표두가 전대를 두 개 찼다. 하나는 관문 몫인 모양이다.'
          : '짐표와 짐이 맞는다. 표사들도 손에 익은 얼굴들이다.')
        : '짐수레 바퀴가 삐걱였다.']);
      return b;
    },
    opts: c => {
      const me = c.me, P = c.P, i = I(), out = [];
      out.push({ id: 'duty', t: '맡은 자리에서 끝까지 지킨다', res: () => ({ next: ROAD }) });
      out.push({ id: 'rear', t: '맨 뒤 수레에 붙어 따라오는 사람이 있는지 살핀다', res: () => ({ beats: [['nar', c.mo === 'bandit' ? '나무꾼 둘이 반나절째 같은 거리로 따라왔다. 지게는 비어 있었다. {bd}에게 말하자 표사들이 칼집의 끈을 풀었다.' : '따라오는 사람은 없었다. 먼지를 종일 뒤집어썼다. 뒤쪽 표사들과는 친해졌다.']], mark: { warned: c.mo === 'bandit' }, next: ROAD }) });
      if (me.sharp || me.cold) out.push({ id: 'check', t: '떠나기 전에 짐부터 풀어 본다', hint: '표두의 낯이 깎인다', res: () => c.mo === 'bait'
        ? { beats: [['nar', '비단 짐 맨 아래에서 날 선 창날 묶음이 나왔다. 관의 허가 없는 병기다.'], ['bd', '{bd|이가} 낮게 말했다.', '{fac}의 이름이 붙은 수레는 관문에서 안 뒤지오. 그래서 부탁한 거요.']], next: BAIT }
        : { beats: [['nar', '짐을 풀어 보니 짐표 그대로였다. {bd|이가} 언짢은 얼굴로 다시 묶었다.']], go: function* (c) { c.cast.bd.bond = (c.cast.bd.bond || 0) - 5; }, next: ROAD } });
      if (me.tongue || me.sapa) out.push({ id: 'scout', t: '길목 주막에 먼저 들러 소문을 산다', hint: '돈이 든다', res: () => ({ beats: [['nar', '주막 주인에게 술값을 넉넉히 치르고 고개 소식을 물었다.'], ['nar', c.mo === 'bandit' ? '주인이 목소리를 낮췄다. 요즘 고개 위 산채가 짐수레를 센다고.' : '고개는 요즘 조용하다고 했다.']], mark: { warned: c.mo === 'bandit' }, go: function* (c) { P.wealth = Math.max(0, P.wealth - 2); }, next: ROAD }) });
      if (me.ma || (me.sapa && c.dark)) out.push({ id: 'skim', t: '셈을 따로 챙긴다', hint: '들키면 끝이다', res: () => ({ go: function* (c) { if (P.R() < 0.35) { ST(c, -15); i.say(P, `${i.J(c.label.bd, '이가')} 셈이 맞지 않는 것을 알아챘다. ${c.label.fac}에 말이 들어갔다.`, 'ng'); } else { P.wealth += 3 + Math.floor(P.R() * 8); i.say(P, '몇 냥이 주머니에 남았다. 아무도 몰랐다. 아직은.', 'muted'); } } }) });
      return out;
    } }],
};
// 길 위: 속에 따라
const ROAD = c => c.mo === 'bandit'
  ? { title: '고개 위', open: [['nar', c.acc.warned ? '고개 마루에 닿기 전에 수레를 세웠다. 귀띔대로 바위 뒤에 사람 그림자가 보였다.' : '고개 마루에서 바위 뒤로 사내들이 쏟아져 나왔다.']], opts: c => [
      { id: 'fight', t: '앞장서 칼을 뽑는다', res: () => ({ go: function* (c) {
        const i = I(), P = c.P, e = i.makeNpc(P, '산채 두목', [Math.max(0, P.realm - 1), P.realm]);
        const r = yield* i.fight(P, e, { lethal: P.realm >= 2, pMul: c.acc.warned ? 1.15 : 1 });
        if (!P.alive) return;
        if (r && r.win) { ST(c, 6); MER(c, 8); i.addFame(P, 60); i.say(P, `두목이 쓰러지자 졸개들이 흩어졌다. 표두 ${i.J(c.label.bd, '이가')} 수레마다 ${c.label.fac}의 깃발을 높이 꽂았다.`, 'ok'); }
        else { ST(c, -4); i.say(P, '짐수레 둘을 빼앗기고 물러났다. 표국은 손해를 지분에서 떼어 갔다.', 'ng'); }
      } }) },
      (c.me.tongue || c.me.sapa || c.me.fair) && { id: 'name', t: '{fac}의 이름을 대고 길을 산다', c: '지략', dc: 50, res: (c, ok) => ok
        ? { beats: [['me', '', '{fac}의 표행이오. 오늘 지나가게 해 주면 다음에 이 고개 술값은 내가 내겠소.'], ['nar', '두목이 한참 나를 보다가 턱짓을 했다. 사내들이 바위 뒤로 물러났다.']], go: function* (c) { ST(c, 3); MER(c, 4); c.P.wealth = Math.max(0, c.P.wealth - 3); } }
        : { beats: [['nar', '두목은 {fac}의 이름을 듣고 웃었다. 칼이 먼저 나왔다.']], pre: '칼을 뽑는다', go: function* (c) { const i = I(), P = c.P, e = i.makeNpc(P, '산채 두목', [Math.max(0, P.realm - 1), P.realm]); const r = yield* i.fight(P, e, { lethal: P.realm >= 2 }); if (!P.alive) return; ST(c, r && r.win ? 5 : -4); } } },
      { id: 'back', t: '수레를 돌려 다른 길로 돈다', res: () => ({ beats: [['nar', '수레를 돌려 이틀을 돌아갔다. 표물은 늦게 닿았다. 표국은 삯을 깎였다고 투덜댔다.']], go: function* (c) { ST(c, -1); } }) },
    ].filter(Boolean) }
  : c.mo === 'toll'
  ? { title: '둘째 관문', open: [['nar', '둘째 관문에서 관리가 수레를 세웠다. 짐을 하나하나 다 풀라 한다. 표두가 내 옆구리를 찔렀다.']], opts: c => [
      { id: 'pay', t: '표두의 전대에서 뒷돈을 건네게 둔다', res: () => ({ beats: [['nar', '표두가 전대 하나를 관리 소매에 밀어 넣었다. 수레는 짐을 풀지 않고 지나갔다.']], go: function* (c) { ST(c, 2); yield* I().applyFx(c.P, ['align-1']); } }) },
      { id: 'law', t: '짐을 다 풀어 보여 준다', hint: '하루가 늦는다', res: () => ({ beats: [['nar', '짐을 다 풀어 보였다. 해가 졌다. 관리는 혀를 차며 도장을 찍었다.']], go: function* (c) { ST(c, 1); yield* I().applyFx(c.P, ['align+1']); } }) },
      (c.me.jeong || c.me.proud) && { id: 'nameL', t: '{fac}의 이름으로 그냥 지나가겠다고 한다', c: '의지', dc: 50, res: (c, ok) => ({ beats: ok ? [['nar', '관리가 {fac}의 패를 보더니 슬그머니 손을 저었다.']] : [['nar', '관리가 패를 보고도 코웃음을 쳤다. 이튿날 관문 앞에서 하루를 꼬박 묵었다.']], go: function* (c) { ST(c, ok ? 3 : -2); } }) },
    ].filter(Boolean) }
  : { open: [['nar', '사흘 길이 별일 없이 지났다. 표물을 넘기고 셈을 치렀다. 표두 {bd|이가} 다음 표행에도 와 달라고 했다.']], go: function* (c) { ST(c, 4); MER(c, 5); c.cast.bd.bond = (c.cast.bd.bond || 0) + 8; } };
// 수상한 짐
const BAIT = c => ({ title: '비단 밑의 창날', open: [['nar', '표사들이 서로 눈치를 본다. 수레는 아직 떠나지 않았다.']], opts: c => [
  { id: 'refuse', t: '이 짐은 못 지고 간다고 한다', res: () => ({ beats: [['nar', '창날 묶음을 내려놓게 하고서야 수레를 출발시켰다. {bd|은는} 길 내내 말이 없었다.']], go: function* (c) { ST(c, 2); c.cast.bd.bond = (c.cast.bd.bond || 0) - 15; yield* I().applyFx(c.P, ['align+2']); } }) },
  { id: 'tell', t: '돌아가 윗사람에게 알린다', res: () => ({ beats: [['h', '이야기를 들은 {h|이가} 한참 말이 없다가 입을 열었다.', '사문 이름을 방패로 쓴 표국이라. 지분을 다시 따져야겠구나.']], go: function* (c) { ST(c, 6); MER(c, 8); } }) },
  (c.me.sapa || c.me.ma || c.me.sly) && { id: 'cut', t: '눈감는 값으로 몫을 더 받는다', hint: '들키면 사문 이름까지 더럽힌다', res: () => ({ beats: [['nar', '표두가 웃으며 전대를 하나 더 내밀었다. 창날 묶음은 비단 밑으로 돌아갔다.']], go: function* (c) { c.P.wealth += 15; yield* I().applyFx(c.P, ['align-5']); if (c.P.R() < 0.3) { ST(c, -15); I().say(c.P, '관문에서 짐이 뒤집혔다. 수레에 꽂힌 깃발 때문에 사문까지 관아에 불려 갔다.', 'ng'); } } }) },
].filter(Boolean) });
})(typeof window !== 'undefined' ? window : globalThis);
