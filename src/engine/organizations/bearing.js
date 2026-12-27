// 풍모(풍채) 칸(2026-12-09 사용자: 「풍모 높으면 칭호·흥정·고백·시기하는 맞수·이름을 노리는 습격 같은 이야기가 열려야 하는데 너무 작다」).
// 잰 값(scripts/audits/audit_pungmo.js, 400생): 고친 전에는 풍모 상(72+)인 생이 한 생에 풍모 사건을 0.46번 겪었다. 생김새 사건(src/data/characters/looksbook*.js)이
// 다른 강호 사건 수백 가지 사이에 묻혀 있었고, 풍채가 이름과 만나는 일(칭호·흥정·시기·사칭)은 없었다.
// 고친 뒤(600생, 자동 진행): 풍모 상 생이 한 생에 1.6번, 새 풍모 사건만 1.1종. 풍모 중은 0.1번, 하는 그대로다.
// 여기서는 해마다 풍모와 이름에 비례하는 확률로 「풍모」 칸을 하나 잡고, src/data/events/bearingbook.js의 src '풍모' 사건 가운데 조건이 맞는 것을 고른다.
//  - 풍모 64 미만은 오지 않는다. 64에서 한 해 6%, 풍모가 오를수록, 이름(명성 단계)이 클수록 늘어 30%에서 멈춘다.
//  - 사건 하나는 한 생에 한 번(max 1), 이어지는 일은 next:로만 온다. 같은 해에 다른 갈림길이 많았으면 엔진이 곁가지를 건너뛴다.
// 조건 문법에 pm>=N(타고난 풍모 수치)을 더한다. 풍모는 능력치(P.st)가 아니라 자질(P.apt)이라 st:풍모>=N으로는 읽히지 않는다.
(function () {
const LIFE = window.LIFE; if (!LIFE || !LIFE.D) return;
const D = LIFE.D, I = () => LIFE._in;
const R12 = P => 1 + Math.floor(P.R() * 12);
LIFE.PM = {};
const rate = P => {
  const pm = (P.apt && P.apt.풍모) || 0; if (pm < 64) return 0;
  return Math.min(0.3, 0.06 + (pm - 64) / 150 + 0.03 * I().stageOf(Math.max(P.fame || 0, 0)));
};
LIFE.PM.rate = rate;
const oCond = D.cond, oPlan = D.plan, oSlot = D.slot;
D.cond = function (P, tok, npc) {
  const m = /^pm(>=|<)(\d+)$/.exec(tok);
  if (m) { const v = (P.apt && P.apt.풍모) || 0; return m[1] === '>=' ? v >= +m[2] : v < +m[2]; }
  return oCond.call(this, P, tok, npc);
};
D.plan = function (P, put, closed, sch) {
  oPlan.call(this, P, put, closed, sch);
  if (closed || P.jail || P.captivity || (P.flags && P.flags.hidden) || P.age < 16) return;
  if (P.R() < rate(P)) put(R12(P), 'd:pm');
};
D.slot = function* (P, k, mo) {
  if (k !== 'pm') { yield* oSlot.call(this, P, k, mo); return; }
  const i = I(), t = i.pickTpl(P, '풍모'); if (!t) return;
  P.pmN = (P.pmN || 0) + 1;
  yield* i.runTpl(P, t, mo);
};
})();
