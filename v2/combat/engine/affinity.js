// 상성(docs/phases/p38-art-worth.md 6장): 기운끼리의 이김과 짐을 한곳에서 셈한다. 결(쾌·강·유·변)의 고리는 bout.js가 셈하고, 여기서 둘을 만나게 한다.
// 기운과 결이 함께 이기면 압도하고, 하나는 이기고 하나는 지면 서로 지운다. 유한 물이 강한 불을 누르는 것이 앞의 것이다.
// 상성은 경지의 벽을 넘지 못한다. 기운이 몸 밖에 드러나지 않는 이류 아래에서는 옅다.
(function (root) {
  "use strict";
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const KO = { fire: "화", water: "수", cold: "빙", lightning: "뇌", wood: "목", earth: "토", metal: "금", toxin: "독" };
  // 누가 누구를 이기는가. 오행의 상극에 얼음, 벼락, 독을 더했다
  const OVER = { 수: "화", 화: "금빙독", 금: "목", 목: "토", 토: "수뇌독", 빙: "수목독", 뇌: "수금", 독: "목금" };
  // 눈에 보이는 까닭 [내가 이길 때, 상대가 이길 때]
  const WHY = {
    수화: ["물길 같은 기운이 불길을 덮었다. 상대의 열기가 김으로 흩어졌다.", "내 열기가 물길 같은 기운에 덮여 김으로 흩어졌다."],
    화금: ["뜨거운 기운에 상대의 날카로움이 무뎌졌다.", "뜨거운 기운에 닿자 내 날카로움이 무뎌졌다."],
    화빙: ["얼어붙던 기운이 불길 앞에서 녹아내렸다.", "내 한기가 불길 앞에서 녹아내렸다."],
    화독: ["독기가 불에 타 매캐한 냄새만 남았다.", "내 독기가 불에 타 버렸다. 매캐한 냄새만 남았다."],
    금목: ["날카로운 기운이 질긴 기운을 마디마다 끊었다.", "질기게 잇던 내 기운이 마디마다 끊겼다."],
    목토: ["뿌리가 파고들듯 굳은 기운에 금이 갔다.", "굳게 다진 내 기운에 뿌리가 파고들었다."],
    토수: ["흐르던 기운이 둑에 막혀 갈 데를 잃었다.", "흐르던 내 기운이 둑에 막힌 듯 갈 데를 잃었다."],
    토뇌: ["벼락이 땅으로 꺼지듯 사라졌다.", "내 벼락이 땅으로 꺼지듯 사라졌다."],
    토독: ["독기가 흙에 스며 힘을 잃었다.", "내 독기가 흙에 스미듯 힘을 잃었다."],
    빙수: ["흐르던 기운이 흐르던 모양 그대로 얼었다.", "흐르던 내 기운이 그 모양 그대로 얼어붙었다."],
    빙목: ["서리 맞은 풀처럼 상대의 기운이 풀이 죽었다.", "서리를 맞은 듯 내 기운이 풀이 죽었다."],
    빙독: ["얼어붙은 살로는 독이 퍼지지 못했다.", "한기에 막혀 내 독이 퍼지지 못했다."],
    뇌수: ["벼락이 물길을 타고 끝까지 번졌다.", "벼락이 내 물길을 거슬러 단전까지 번졌다."],
    뇌금: ["쇠붙이 같은 기운이 벼락을 제 쪽으로 끌어들였다.", "쇠붙이 같은 내 기운이 벼락을 끌어들이고 말았다."],
    독목: ["물기를 머금은 기운일수록 독이 빨리 스몄다.", "물기를 머금은 내 기운으로 독이 빨리 스몄다."],
    독금: ["독기가 날카로운 기운의 끝을 삭였다.", "독기에 내 기운의 끝이 삭았다."],
  };
  const BOTH = [" 손의 결까지 맞아 상대가 버티지 못한다.", " 손의 결까지 밀린다. 이대로는 버티지 못한다."];
  // 기운마다 받는 법이 다르다. 값은 받을 확률에 더한다
  const GUARD = {
    화: { 막기: -0.05, 흘리기: 0.02, 피하기: 0.06 }, 빙: { 막기: -0.07, 흘리기: 0.05, 피하기: 0.02 }, 뇌: { 막기: 0.03, 흘리기: -0.09, 피하기: 0.04 }, 독: { 막기: -0.02, 흘리기: -0.05, 피하기: 0.06 },
    수: { 막기: 0.06, 흘리기: 0.02, 피하기: -0.08 }, 목: { 막기: 0.04, 흘리기: -0.07, 피하기: 0.02 }, 토: { 막기: -0.08, 흘리기: 0.05, 피하기: 0.04 }, 금: { 막기: -0.05, 흘리기: 0.06, 피하기: 0 },
  };
  const NOTE = {
    화: { 막기: "막아도 열기는 넘어온다.", 피하기: "불은 비키면 그만이다." }, 빙: { 막기: "맞대고 있으면 얼어붙는다.", 흘리기: "스치듯 보내면 한기가 머물 틈이 없다." },
    뇌: { 흘리기: "손을 대고 있으면 타고 올라온다.", 피하기: "닿지만 않으면 된다." }, 독: { 흘리기: "흘려도 손에 묻는다.", 피하기: "닿지 않는 것이 제일이다." },
    수: { 막기: "벽을 만난 물은 흩어진다.", 피하기: "피하는 쪽으로 물길이 따라온다." }, 목: { 막기: "버티면 휘감지 못한다.", 흘리기: "흘리는 손을 감아 온다." },
    토: { 막기: "무너져 오는 흙을 버티는 셈이다.", 흘리기: "무거운 만큼 옆으로 잘 쏠린다." }, 금: { 막기: "막은 자리를 파고든다.", 흘리기: "곧은 날은 옆으로 비켜 보내기 좋다." },
  };
  const elOf = (form, CON) => (form && KO[CON.element(form)]) || null;
  // 그 사람이 두르고 있는 기운: 주로 쓰는 무공, 없으면 몸에 밴 기운
  const own = (f, CON) => elOf((f.forms || [])[0], CON) || (f.qiNature && ({ 풍: null }[f.qiNature.el] !== undefined ? null : f.qiNature.el || f.qiNature.wx)) || null;
  const plain = (f) => (f.inner || []).some((x) => x.calm); // 상극을 타지 않는 심법
  const depth = (a, form) => (form && form.piece ? form.piece.s : 1) * (0.7 + 0.3 * (a.qi == null ? 1 : a.qi)) * (1 + 0.25 * ((a.realm || 0) - 3));
  function rel(a, d, form, CON) {
    const x = elOf(form, CON) || own(a, CON), y = own(d, CON);
    if (!x || !y || x === y) return { v: 0, x, y };
    return { v: (OVER[x] || "").includes(y) ? 1 : (OVER[y] || "").includes(x) ? -1 : 0, x, y };
  }
  // style: 결의 고리에서 이기면 1, 지면 -1. 돌려주는 값: x 피해 배율, g 받을 확률, keep 결의 몫을 얼마나 남기는가
  function of(a, d, form, style, CON, env) {
    let x = 1, g = 0, keep = 1, both = false;
    const r = rel(a, d, form, CON), loud = Math.min(a.realm || 0, d.realm || 0) >= 3 ? 1 : 0.5, five = r.v > 0 ? d.qiNature && d.qiNature.five : r.v < 0 && a.qiNature && a.qiNature.five;
    let v = five || (r.v > 0 ? plain(d) : r.v < 0 && plain(a)) ? 0 : r.v;
    if (v && depth(v > 0 ? a : d, form) < 0.6 * depth(v > 0 ? d : a, null)) v *= 0.4; // 잔에 든 물로는 불난 집을 끄지 못한다
    if (v) {
      if (style && Math.sign(v) === style) { both = true; x += 0.28 * v * loud; g -= 0.07 * v * loud; }
      else if (style) { keep = 0.25; }
      else { x += 0.14 * v * loud; g -= 0.03 * v * loud; }
    }
    // 철에 따라 힘을 얻는 기운이 있다
    if (env && r.x) { if (env.se === "겨울") x *= r.x === "빙" ? 1.06 : r.x === "화" ? 0.96 : 1; if (env.se === "여름") x *= r.x === "화" ? 1.05 : r.x === "빙" ? 0.94 : 1; if (env.se === "봄" && r.x === "목") x *= 1.05; if (env.se === "가을" && r.x === "금") x *= 1.05; }
    // 도기·불기와 마기, 음양의 부딪침. 갈래의 이야기이고 기운의 상극과 겹치지 않는다
    const Q = root.LIFE && root.LIFE.QN; if (Q && a.qiNature && d.qiNature && loud === 1) x *= Q.clash(a.qiNature, d.qiNature, true);
    const up = (d.realm || 0) - (a.realm || 0); if (up > 0 && x > 1) { x = 1 + (x - 1) * Math.pow(0.5, up); if (g < 0) g *= Math.pow(0.5, up); }
    return { x: clamp(x, 0.66, 1.45), g, keep, v, both, el: r.x, foe: r.y };
  }
  const guard = (form, g, a, CON) => { const e = (a.realm || 0) >= 3 && elOf(form, CON); return (e && GUARD[e] && GUARD[e][g]) || 0; };
  const note = (form, g, a, CON) => { const e = (a.realm || 0) >= 3 && elOf(form, CON); return (e && NOTE[e] && NOTE[e][g]) || ""; };
  function say(e) { const w = e.v > 0 ? e.el + e.foe : e.foe + e.el, mine = (e.who === "me") === e.v > 0 ? 0 : 1, l = WHY[w]; return l ? l[mine] + (e.both ? BOTH[mine] : "") : ""; }
  const api = { of, rel, guard, note, say, elOf, own, OVER, GUARD, WHY, NOTE, KO };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.BOUT_AFFINITY = api;
})(typeof window !== "undefined" ? window : globalThis);
