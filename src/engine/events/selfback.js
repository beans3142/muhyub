// 저절로 지나간 일의 뒤(2026-12-27 사용자: 짧은 일은 성격대로 지나가고 결과만 얻는다). 결과만 받은 일도 사람에게는 남는다.
//  - 함께 수련한 또래와는 저절로 조금 가까워진다(src/engine/events/selfact.js SELF.together)
//  - 내가 도와준 사람, 서운하게 한 사람은 몇 해 뒤 그 일을 들고 다시 나타난다. 이때는 화면에서 직접 고른다
// 무엇을 기억하는지는 그 사람의 n.self({ y, k: 사건, o: 고른 길, d: 달라진 정, m: 그 일의 이름 })에 있다
(function (G) {
'use strict';
const L = G.LIFE, S = L && L.SELF, A = G.ACTS; if (!S || !A || !L.RP) return;
const { U, M } = G.ACTU || {}; if (!U) return;
const hash = s => { let x = 7; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
const SKIP = /^(배우자|정인|혼약|마음에 둔 사람|원수|자식|아버지|어머니)$/;
A.self_back = { gap: 0, max: null,
  ctx: (P, t) => { const a = t.arg; return a && a.n ? { a, cast: { n: a.n }, label: { n: a.n.name, deed: a.e.m }, home: L.gateIn && L.gateIn(P) } : null; },
  happen: [
    { id: 'thanks', again: true, title: '잊지 않은 사람', main: 'n', w: c => c.a.e.d > 0 ? 1 : 0, gist: '{n|이가} 예전에 신세 진 일을 갚고 싶다며 찾아왔다.',
      open: c => [
        ['nar', c.home ? '저녁 수련을 마치고 돌아오니 {n|이가} 내 방 앞에서 기다리고 있었다. 손에는 떡 꾸러미가 들려 있었다.' : '밥을 먹고 있는데 {n|이가} 떡 꾸러미를 들고 나를 찾아왔다.'],
        ['n', '', U(c, '그때 {deed}, 나는 아직 기억하오. 고맙다는 말도 제대로 못 했소.', '그때 {deed}, 나 아직 기억해. 고맙다는 말도 제대로 못 했잖아.', '그때 {deed}, 아직 기억하고 있습니다. 고맙다는 말씀도 제대로 못 드렸지요.')],
        ['n', '{n|이가} 떡을 내밀었다.', U(c, '이번에는 내가 돕고 싶소. 필요한 일이 있으면 말해 보시오.', '이번엔 내가 도울게. 필요한 거 있으면 말해.', '이번에는 제가 돕고 싶습니다. 필요한 일이 있으면 말씀해 주십시오.')]],
      opts: c => [
        { id: 'eat', t: M(c, '"떡이면 됐소. 앉아서 같이 먹읍시다."', '"떡이면 됐어. 앉아. 같이 먹자."', '"떡이면 충분합니다. 앉으십시오. 같이 드시지요."'), res: c => ({ beats: [
          ['nar', '우리는 떡을 나눠 먹으며 그동안 있었던 일을 이야기했다. {n|은는} 별일도 아닌 이야기에 여러 번 웃었다.'],
          ['n', '', U(c, '다음에는 일이 없어도 오겠소.', '다음엔 일 없어도 올게.', '다음에는 일이 없어도 오겠습니다.')]], fx: ['bond+10'] }) },
        c.P.hurt >= 1 ? { id: 'heal', t: M(c, '"그럼 다친 데 바를 약을 좀 구해 주시오."', '"그럼 다친 데 바를 약 좀 구해 줘."', '"그럼 다친 데 바를 약을 좀 구해 주십시오."'), res: c => ({ beats: [
          ['nar', '{n|은는} 그날 밤으로 약방에 다녀왔다. 다친 데에 약을 발라 주고, 남은 약은 머리맡에 두고 갔다. 아픈 것이 한결 덜했다.']], fx: ['treat:1', 'bond+5'] }) } : null,
        (c.P.wealth || 0) < 8 ? { id: 'money', t: M(c, '"실은 돈이 좀 급하오."', '"실은 돈이 좀 급해."', '"실은 돈이 좀 급합니다."'), res: c => ({ beats: [
          ['nar', '{n|은는} 놀라지도 않고 품에서 돈을 꺼내 주었다. 세어 보지도 않았다.'],
          ['n', '', U(c, '갚지 않아도 되오. 이걸로 빚은 없는 거요.', '안 갚아도 돼. 이걸로 우리 빚은 없는 거다.', '갚지 않으셔도 됩니다. 저도 이제 마음이 가볍습니다.')]], fx: ['wealth+6', 'bond+2'] }) } : null,
        { id: 'train', t: M(c, '"그럼 내 수련을 한번 봐 주시오."', '"그럼 내 수련 좀 봐 줘."', '"그럼 제 수련을 한번 봐 주십시오."'), res: c => ({ beats: [
          ['nar', '{n|은는} 해가 질 때까지 내 상대가 되어 주었다. 혼자서는 몰랐던 나쁜 버릇 하나를 찾아 주었다.']], fx: ['grow:정교', 'grow:반응', 'bond+5'] }) },
        { id: 'fine', t: M(c, '"당연한 일을 했을 뿐이오." 떡만 받고 돌려보낸다', '"당연한 일을 했을 뿐이야." 떡만 받고 돌려보낸다', '"당연한 일을 했을 뿐입니다." 떡만 받고 돌려보낸다'), res: c => ({ beats: [
          ['nar', '{n|은는} 몇 번이나 고맙다고 하고 돌아갔다. 며칠 뒤, 그때 일을 여기저기 이야기하고 다닌다는 말을 들었다.']], fx: ['bond+3', 'fame+3'] }) },
      ].filter(Boolean) },
    { id: 'sore', again: true, title: '아직 서운한 사람', main: 'n', w: c => c.a.e.d < 0 ? 1 : 0, gist: '{n|이가} 예전 일로 아직 서운해한다.',
      open: c => [
        ['nar', '길에서 {n|을를} 만나 먼저 인사했다. 그런데 {n|은는} 못 본 척하고 지나가려 했다. 내가 앞을 막고 까닭을 물었다.'],
        ['n', '', U(c, '그때 {deed}, 나는 아직 서운하오.', '그때 {deed}, 나 아직 서운해.', '그때 {deed}, 저는 아직 서운합니다.')]],
      opts: c => [
        { id: 'sorry', t: M(c, '"그 일은 내가 미안하오."', '"그 일은 내가 미안해."', '"그 일은 제가 잘못했습니다."'), res: c => ({ beats: [
          ['nar', '{n|은는} 한참 나를 보다가 고개를 끄덕였다.'], ['n', '', U(c, '그 말을 듣고 싶었소. 이제 됐소.', '그 말이 듣고 싶었어. 이제 됐어.', '그 말씀이 듣고 싶었습니다. 이제 괜찮습니다.')]], fx: ['bond+12'] }) },
        { id: 'why', t: M(c, '"나도 그럴 만한 까닭이 있었소." 그때 사정을 말한다', '"나도 그럴 만한 까닭이 있었어." 그때 사정을 말한다', '"저도 그럴 만한 까닭이 있었습니다." 그때 사정을 말한다'), c: '성품', dc: 45, res: (c, ok) => ok
          ? { beats: [['nar', '{n|은는} 끝까지 듣고 나서야 얼굴이 조금 풀렸다. 다음에는 그 자리에서 말해 달라고 했다.']], fx: ['bond+8'] }
          : { beats: [['nar', '{n|은는} 변명은 듣고 싶지 않다며 말을 잘랐다. 말을 꺼내기 전보다 더 어색해졌다.']], fx: ['bond-4'] } },
        (c.P.wealth || 0) >= 3 ? { id: 'meal', t: '말없이 가까운 객잔으로 데려가 밥을 산다', res: c => ({ beats: [
          ['nar', '{n|은는} 처음에는 젓가락도 들지 않았다. 고기가 나오자 조금씩 먹기 시작했다. 다 먹고 나서는 다음에 자기가 사겠다고 했다.']], fx: ['wealth-1', 'bond+9'] }) } : null,
        { id: 'go', t: '더 말하지 않고 길을 비켜 준다', res: c => ({ cls: 'muted', beats: [['nar', '{n|은는} 그대로 지나갔다. 그 뒤로는 멀리서 나를 보면 다른 길로 돌아갔다.']], fx: ['bond-4'] }) },
      ].filter(Boolean) },
  ] };
// 언제 오는가: 그 일이 있고 두 해에서 여덟 해 뒤, 한 사람에게 한 번, 세 해에 한 번을 넘지 않게. 난수를 쓰지 않는다
S.dueBack = function (P) {
  if (!P.alive || P.age < 10 || P.captivity || P.jail || P.closed || P.plan === '폐관' || P.road || P.chain && !P.chain.paused || P.year - (P.selfBackY || 0) < 3) return null;
  const l = (P.bonds || []).filter(n => n.name && n.alive !== false && !n.gone && !n.selfBack && !n.v2id && !(n.rels || []).some(r => SKIP.test(r)) && (!L.CONT || L.CONT.contact(P, n) === 'visit')).map(n => [n, (n.self || []).filter(e => e.m && Math.abs(e.d) >= 3 && P.year - e.y >= 2 && P.year - e.y <= 8).slice(-1)[0]]).filter(x => x[1] && Math.sign(x[1].d) === (Math.sign(x[0].bond || 0) || 1));
  if (!l.length || hash(`${P.name}뒤${P.year}`) % 5 > 2) return null;
  l.sort((a, b) => Math.abs(b[1].d) - Math.abs(a[1].d) || hash(a[0].name) - hash(b[0].name)); return { n: l[0][0], e: l[0][1] };
};
const y0 = L.RP.year;
L.RP.year = function* (P) {
  S.together(P); const d = S.dueBack(P);
  if (d) { P.selfBackY = P.year; const k = (P.actMem && P.actMem.self_back || []).length; yield* L.ACT.run(P, { id: 'self_back', n: d.e.d > 0 ? '잊지 않은 사람' : '아직 서운한 사람', arg: d }, P.month); if ((P.actMem && P.actMem.self_back || []).length > k) d.n.selfBack = P.year; if (!P.alive) return; }
  yield* y0(P);
};
})(typeof window !== 'undefined' ? window : globalThis);
