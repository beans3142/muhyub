// 작은 일은 묻지 않고 넘긴다(docs/rules/events.md E3, 2026-12-25 사용자: 의미 없는 일은 인물 성격에 맞게 자동으로).
// 여기 적은 물음은 화면을 세우지 않는다. 지금 몸 상태, 성격 특성, 주머니 차례로 하나를 고르고 왜 그랬는지를 기록에 한 줄 남긴다.
// 갈래마다 [선택지에서 찾을 말, 조건, 까닭]을 위에서부터 보고, 맞는 것이 없으면 마지막 줄을 쓴다. 고를 말이 선택지에 없으면 평소처럼 묻는다.
(function (G) {
  'use strict';
  const LIFE = G.LIFE; if (!LIFE) return;
  const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/[\u2060\u2063]/g, ''), lab = o => plain(Array.isArray(o) ? o[0] : o && (o.t || o.n) || o);
  const has = (P, re) => (P.traits || []).some(t => re.test(t.n));
  const SHY = /낯가림|낯을 가림|과묵|사귐이 느림|냉정|무뚝뚝/, WARM = /정이 많|은혜|의리|온후|넉살|쾌활|잘 웃/, WARY = /의심|신중|꼼꼼|눈치/, RASH = /성급|성미가 급|호승심|겁 없/, hurt = P => (P.hurt || 0) >= 2;
  const T = LIFE.SMALL = [
    { ask: /^은인에게 안부$/, pick: [
      [/서신을 보낸다/, hurt, '몸이 성치 않아 은인에게는 편지로 안부를 전했다.'],
      [/선물을 들고/, P => has(P, WARM) && (P.wealth || 0) >= 30, '받은 은혜를 잊는 성격이 아니라, 선물을 사 들고 은인을 찾아갔다.'],
      [/먼저 알아본다/, P => has(P, WARY), '찾아가기 전에 은인이 요즘 어떻게 지내는지부터 알아보았다.'],
      [/서신을 보낸다/, P => has(P, SHY), '얼굴을 보고 고맙다고 말하는 것이 서툴러 은인에게 편지를 보냈다.'],
      [/빈손이라도|직접 찾아가/, null, '은인을 찾아가 인사를 했다.']] },
    { ask: /^올해 찾아갈 사람$/, if: (P, q) => q.options.length <= 2 && !(P.bonds || []).some(b => b.v2id && lab(q.options[0]).includes(b.name)), pick: [
      [/혼자 지낸다/, hurt, '몸을 추스르느라 올해는 아무도 찾아가지 않았다.'],
      [/혼자 지낸다/, P => has(P, SHY) && !has(P, WARM), '사람을 찾아다니는 성격이 아니라 올해도 혼자 지냈다.'],
      [/찾아가/, null, '한동안 못 본 얼굴이 떠올라 찾아갔다.']] },
    { ask: /보낼 서신$/, pick: [
      [/직접 돕는다/, P => has(P, WARM), '사정을 듣고 가만히 있지 못해, 내가 도울 수 있는 만큼 도왔다.'],
      [/길게 쓰지/, P => has(P, SHY), '긴 말을 쓰지 못해 짧게 적어 보냈다.'],
      [/서두르지 않고/, null, '섣불리 판단하지 않고 사정을 더 물었다.']] },
    { ask: /^(하급|중급) 영약$/, pick: [
      [/상처/, P => (P.hurt || 0) >= 1, '다친 데가 있어 약 기운을 상처 쪽으로 돌렸다.'],
      [/정좌|한밤/, P => has(P, WARY), '서두르지 않고 몸부터 가라앉힌 뒤에 먹었다.'],
      [/받아들인다/, null, '약을 먹고 기운이 다 퍼질 때까지 운기했다.']] },
  ];
  LIFE.smallPick = function (P, q) {
    if (!q || !q.ask || !q.options || q.major || q.input) return null;
    const r = T.find(x => x.ask.test(plain(q.fam || q.ask)) && (!x.if || x.if(P, q))); if (!r) return null;
    for (const [re, c, why] of r.pick) { const i = q.options.findIndex(o => re.test(lab(o))); if (i >= 0 && (!c || c(P))) return { i, why }; }
    return null;
  };
  const run0 = LIFE.run;
  LIFE.run = function* (P) {
    const g = run0.apply(this, arguments); let r = g.next();
    while (!r.done) {
      const s = LIFE.smallPick(P, r.value);
      if (s) { LIFE._in.say(P, s.why, 'muted', P.month); P.smallN = (P.smallN || 0) + 1; r = g.next(s.i); continue; }
      const a = yield r.value; r = g.next(a);
    }
    return r.value;
  };
})(typeof window !== 'undefined' ? window : globalThis);
