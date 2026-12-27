// 살면서 붙는 무협 클리셰 특성(src/data/cultivation/traits_k50.js G.GROWTH_K50). 해마다 조건을 보고, 채운 해에 정해진 확률로 붙는다.
// 붙을 때는 그 까닭(why)을 한 줄로 남긴다. 「떨어지는 길」이 있는 것(무림공적·후기지수의 이름)은 조건이 풀리면 떨어진다.
// 조건 글(rule)은 이 저장소의 데이터다(바깥 입력이 아니다). 처음 한 번만 함수로 만들어 둔다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const GK = LIFE.GK = {};
let compiled = null;
function compile() {
  compiled = (G.GROWTH_K50 || []).map(g => {
    let f = null;
    try { f = new Function('P', 'c', 'T', 'relPeople', 'mainArt', 'isHead', 'sideOf', 'LIFE', `return (${g.rule});`); } catch (e) { f = null; }
    return Object.assign({ f }, g);
  }).filter(g => g.f);
}
// 떨어지는 길: 무림공적은 추살령이 거두어지면, 후기지수의 이름은 마흔이 넘으면
const LOSE = { g_k13: P => !P.flags.gongjeok, g_k38: P => P.age > 40 };
GK.year = function (P) {
  if (!P.alive || P.age < 14 || !P.traits) return;
  if (!compiled) compile();
  const X = I(), c = P.cnt || (P.cnt = {}), names = new Set(P.traits.map(t => t.n));
  const T = n => names.has(n) || (X.hasTrait ? X.hasTrait(P, n) : false);
  if (!P.deeds) P.deeds = {};
  for (const g of compiled) {
    if (names.has(g.n)) {
      if (LOSE[g.id] && LOSE[g.id](P)) { if (X.loseTrait) X.loseTrait(P, g.n, g.id === 'g_k38' ? '세월이 흘러 더는 후기지수라 불리지 않았다' : '추살령이 거두어졌다'); }
      continue;
    }
    let ok = false;
    try { ok = !!g.f(P, c, T, X.relPeople, LIFE.mainArt, X.isHead || LIFE.isHead, X.sideOf, LIFE); } catch (e) { ok = false; }
    if (ok && P.R() < g.p) { if (X.gainTrait(P, g.n, g.why)) names.add(g.n); }
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
