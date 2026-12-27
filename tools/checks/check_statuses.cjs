const assert = require("assert/strict"),
  fs = require("fs"),
  vm = require("vm"),
  BOUT = require("../../v2/combat/engine/bout.js"),
  C = BOUT.conditions;
let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
  console.log("pass:", name);
};
const form = (el, fx = []) => ({
  n: "검산초식",
  weapon: "권",
  element: el,
  fx,
  pow: 0.5,
  t: "공",
});
const fighter = (ext = {}) => ({
  realm: 5,
  stage: 1,
  sty: "유",
  exp: 0.7,
  base: [1, 1, 1, 1],
  forms: [form(null)],
  myos: { 평: 0, 유: 2, 쾌: 2, 강: 2 },
  ...ext,
});
const bout = (me = {}, foe = {}, extra = {}) =>
  BOUT.create({
    seed: 731,
    maxTurns: 80,
    canFlee: true,
    allies: [],
    me: fighter(me),
    foes: [{ ...fighter(foe), id: "f1", n: "검산상대" }],
    ...extra,
  });
const apply = (B, f, el, fx = [], dmg = 0.2) =>
  C.impact(
    B,
    B.fighters.me,
    f,
    form(el, fx),
    { dmg, k: "hit", aim: "왼팔" },
    [],
  );
test("상태 45개와 독물 16종은 고유 ID·증상·계통·회복일을 가진다", () => {
  assert.equal(Object.keys(C.catalog).length, 45);
  assert.equal(new Set(C.poisons.map((p) => p.id)).size, 16);
  for (const d of Object.values(C.catalog))
    assert(d.symptom && d.family && d.days > 0);
});
test("독물 계통은 피해·봉기·혼미·고독·심문 등을 구별한다", () =>
  assert(new Set(C.poisons.map((p) => p.state)).size >= 10));
test("화공은 화상을 남기고 경과 시간에 따라 피해를 준다", () => {
  const B = bout(),
    d = B.fighters.f1;
  apply(B, d, "fire");
  const hp = d.hp;
  C.advance(B, 15);
  assert(d.hp < hp);
  assert(d.conditions.burn);
});
test("빙공은 냉기 누적과 젖음에 따라 관절을 얼린다", () => {
  const B = bout(),
    d = B.fighters.f1;
  C.add(B, d, "wet", 1, 80, null, []);
  apply(B, d, "cold");
  assert(d.conditions.freeze);
  assert(C.mod(d, "speed") < 1);
});
test("뇌공은 젖은 상대에게 더 강한 감전을 준다", () => {
  const a = bout(),
    b = bout();
  C.add(b, b.fighters.f1, "wet", 1, 80, null, []);
  apply(a, a.fighters.f1, "lightning");
  apply(b, b.fighters.f1, "lightning");
  assert(C.level(b.fighters.f1, "shock") > C.level(a.fighters.f1, "shock"));
});
test("수공은 젖음과 구속으로 움직임을 바꾼다", () => {
  const B = bout(),
    d = B.fighters.f1;
  apply(B, d, "water");
  assert(d.conditions.wet && d.conditions.bind);
  assert(C.mod(d, "speed") < 1);
});
test("목·토·금도 구속·탈진·출혈로 작동한다", () => {
  for (const [el, state] of [
    ["wood", "bind"],
    ["earth", "exhaustion"],
    ["metal", "bleed"],
  ]) {
    const B = bout();
    apply(B, B.fighters.f1, el);
    assert(B.fighters.f1.conditions[state]);
  }
});
test("젖음은 불길을 줄이고 화기는 냉기를 약화한다", () => {
  const a = bout(),
    b = bout(),
    d = b.fighters.f1;
  C.add(b, d, "wet", 1, 80, null, []);
  C.add(b, d, "cold", 1, 80, null, []);
  apply(a, a.fighters.f1, "fire");
  apply(b, d, "fire");
  assert(C.level(d, "burn") < C.level(a.fighters.f1, "burn"));
  assert(C.level(d, "cold") < 1);
});
test("음양 궁합은 위력에 반영되지만 음속성만으로 빙결하지 않는다", () => {
  const B = bout(),
    a = B.fighters.me,
    d = B.fighters.f1;
  a.qiNature = { yy: -60 };
  const f = { ...form(null), yy: "음" };
  const same = C.damageMul(a, d, f);
  a.qiNature.yy = 60;
  assert(C.damageMul(a, d, f) < same);
  apply(B, d, null);
  assert(!d.conditions.freeze);
});
test("수혈은 처음 맞은 뒤 잠들고 다음 유효 타격에 깬다", () => {
  const B = bout(),
    d = B.fighters.f1;
  apply(B, d, null, ["수혈"]);
  assert(d.conditions.sleep);
  apply(B, d, null, []);
  assert(!d.conditions.sleep);
});
test("자기보다 다섯 경지 높은 고수를 점혈 한 번으로 묶지 못한다", () => {
  const B = bout({ realm: 2 }, { realm: 7 }),
    d = B.fighters.f1;
  C.add(B, d, "acupoint", 2, 80, "오른팔", [], { sourceRealm: 2 });
  assert(C.controlScore(d) < 0.3);
  assert(d.conditions.acupoint.until <= 24);
  assert(!C.restricted(d));
});
test("같은 제어의 반복은 무한 연장이 되지 않고 해제 뒤 저항 틈이 생긴다", () => {
  const B = bout(),
    d = B.fighters.f1;
  C.add(B, d, "bind", 1, 20, null, [], { sourceRealm: 5 });
  const end = d.conditions.bind.until;
  for (let i = 0; i < 5; i++) {
    B.clock++;
    C.add(B, d, "bind", 1, 20, null, [], { sourceRealm: 5 });
  }
  assert(d.conditions.bind.until <= end);
  C.advance(B, 21);
  assert(!d.conditions.bind);
  assert.equal(C.add(B, d, "bind", 1, 20, null, [], { sourceRealm: 5 }), false);
});
test("지혈과 해독은 서로의 원인을 지우지 않는다", () => {
  const B = bout(),
    d = B.fighters.me;
  C.add(B, d, "bleed", 1, 80, null, []);
  C.add(B, d, "poison", 1, 80, null, []);
  C.treat(d, "지혈", 2);
  assert(!d.conditions.bleed && d.conditions.poison);
  C.add(B, d, "bleed", 1, 80, null, []);
  C.treat(d, "해독", 2, { skill: 50 });
  assert(!d.conditions.poison && d.conditions.bleed);
});
test("고독은 일반 해독으로 낫지 않고 높은 해고 숙련을 요구한다", () => {
  const B = bout(),
    d = B.fighters.me;
  C.toxin(B, B.fighters.f1, d, "jincan", 1, []);
  C.treat(d, "해독", 3, { skill: 100 });
  assert(d.conditions.toxin_jincan);
  C.treat(d, "해고", 3, { skill: 20 });
  assert(d.conditions.toxin_jincan);
  C.treat(d, "해고", 3, { skill: 90, practitionerRealm: 5 });
  assert(!d.conditions.toxin_jincan);
});
test("격상의 금제는 낮은 경지의 의원이 전문가라는 이유만으로 풀지 못한다", () => {
  const B = bout(),
    d = B.fighters.me;
  C.add(B, d, "curse", 1, 30, null, [], { sourceRealm: 8 });
  C.treat(d, "해혈", 3, { expert: true, skill: 100, practitionerRealm: 2 });
  assert(d.conditions.curse);
});
test("중독 지속 피해는 시간을 나누어 계산해도 같다", () => {
  const a = bout(),
    b = bout();
  for (const B of [a, b]) C.add(B, B.fighters.me, "poison", 1, 100, null, []);
  C.advance(a, 20);
  C.advance(b, 8);
  C.advance(b, 20);
  assert(Math.abs(a.fighters.me.hp - b.fighters.me.hp) < 1e-9);
  const hp = b.fighters.me.hp;
  C.advance(b, 20);
  assert.equal(b.fighters.me.hp, hp);
});
test("잠복독은 발현 전 피해나 이름을 공개하지 않는다", () => {
  const B = bout(),
    d = B.fighters.me;
  C.toxin(B, B.fighters.f1, d, "wuxing", 1, []);
  const hp = d.hp;
  C.advance(B, 20);
  assert.equal(d.hp, hp);
  assert(!C.status(d, true).join().includes("무형지독"));
  C.advance(B, 45);
  assert(d.hp < hp);
  assert(C.status(d, true).some((s) => s.includes("식은땀")));
});
test("독 면역은 독물 침투를 막지만 자연 화상과 출혈을 지우지 않는다", () => {
  const B = bout({}, { poisonImmune: true }),
    d = B.fighters.f1;
  assert(!C.toxin(B, B.fighters.me, d, "sangong", 1, []));
  apply(B, d, "fire", ["출혈"]);
  assert(d.conditions.burn && d.conditions.bleed);
});
test("산공독은 내공 운용을 낮추고 단전의 영구 파괴와 구별된다", () => {
  const B = bout(),
    d = B.fighters.me;
  C.toxin(B, B.fighters.f1, d, "sangong", 1, []);
  assert(C.mod(d, "qi") < 1);
  assert(!d.crippled);
  C.treat(d, "산공해약", 3);
  assert.equal(C.mod(d, "qi"), 1);
});
test("상태 스냅샷은 종류·부위·잠복·세기를 보존한다", () => {
  const B = bout(),
    d = B.fighters.me;
  C.toxin(B, B.fighters.f1, d, "slow", 1, []);
  C.add(B, d, "burn", 0.7, 90, "왼팔", []);
  const x = C.snapshot(d);
  assert.equal(x.toxin_slow.poison, "slow");
  assert(x.toxin_slow.onset > 0);
  assert.equal(x.burn.part, "왼팔");
  assert.equal(x.burn.power, d.conditions.burn.power);
});
test("재고 없는 독과 존재하지 않는 처치는 차례나 재고를 쓰지 않는다", () => {
  const B = bout();
  const t = B.turn;
  assert.deepEqual(
    BOUT.act(B, {
      kind: "status",
      action: "toxin",
      toxin: "heding",
      target: "f1",
    }),
    [],
  );
  assert.equal(B.turn, t);
  assert.deepEqual(
    BOUT.act(B, { kind: "status", action: "treat", method: "아무거나" }),
    [],
  );
});
test("독 사용 시도에는 한 회분이 들고 결과에 사용량을 기록한다", () => {
  const B = bout(
    { toxinSkill: 1 },
    {},
    { toxinStock: { heding: 2 }, allowPoison: true },
  );
  BOUT.act(B, {
    kind: "status",
    action: "toxin",
    toxin: "heding",
    target: "f1",
  });
  assert.equal(B.toxinStock.heding, 1);
  assert.equal(BOUT.result(B).usedToxins.heding, 1);
  assert(B.turn > 0);
});
test("서로 다른 계통의 초식은 해당 운용 선택지만 제공한다", () => {
  const B = bout({ forms: [form("fire")] });
  const list = BOUT.specialChoices(B).filter(
    (x) => x.choice.action === "element",
  );
  assert(list.some((x) => x.choice.element === "fire"));
  assert(!list.some((x) => x.choice.element === "water"));
  const t = B.turn;
  BOUT.act(B, {
    kind: "status",
    action: "element",
    element: "water",
    target: "f1",
  });
  assert.equal(B.turn, t);
});
test("정당한 속성 운용은 내력과 시간을 소비한다", () => {
  const B = bout({ forms: [form("water")] });
  const q = B.fighters.me.qi;
  BOUT.act(B, {
    kind: "status",
    action: "element",
    element: "water",
    target: "f1",
  });
  assert(B.fighters.me.qi < q);
  assert(B.turn === 1 && B.clock >= 0);
});
test("제압은 한 번의 클릭으로 끝나지 않고 상대의 생존을 보존한다", () => {
  const B = bout(
    { controlSkill: 1 },
    {
      hp: 0.45,
      conditions: { acupoint: { power: 2, until: 100, known: true } },
    },
  );
  B.R = () => 0;
  const choice = { kind: "status", action: "subdue", target: "f1" };
  BOUT.act(B, choice);
  assert(!B.over);
  BOUT.act(B, choice);
  assert(B.over?.subdued === "f1");
  assert(B.fighters.f1.alive && B.fighters.f1.hp > 0);
  assert.equal(BOUT.result(B).subdued, "f1");
});
// Load the actual life engine and v2 extension, with the shared module already installed above.
global.window = global;
global.BOUT_CONDITIONS = C;
for (const [, f] of fs
  .readFileSync("v2/index.html", "utf8")
  .matchAll(/<script src="([^"?]+)/g))
  if (/^(data|engine|v2\/data|v2\/engine)\//.test(f))
    vm.runInThisContext(fs.readFileSync(f, "utf8"), { filename: f });
LIFE.init();
const S = LIFE.STA;
const hero = () => {
  const P = V2.create({
    seed: 731,
    start: "tang",
    custom: { apt: { 근골: 85, 오성: 85, 심성: 85 } },
  });
  LIFE.run(P).next();
  Object.assign(P, {
    age: 28,
    year: 1518,
    month: 3,
    realm: 5,
    stage: 1,
    qi: 160,
    capa: 200,
    pur: 100,
    wealth: 50,
  });
  P.cultivation={formed:true,intent:true,history:[]}; // 고정 초절정 검사 인물의 기존 단전
  P.toxicology = {
    skill: 60,
    materials: { herb: 20, venom: 20, mineral: 20 },
    recipes: ["mihun", "sangong", "confession"],
    identified: ["mihun", "sangong", "confession"],
    stock: { sangong: 3, confession: 2 },
  };
  return P;
};
test("새 상태가 실제 본편에 로드된다", () =>
  assert(S && typeof S.month === "function"));
test("같은 달 수집을 반복해 재료를 무한히 얻을 수 없다", () => {
  const P = hero();
  assert(S.collect(P).ok);
  const x = JSON.stringify(P.toxicology.materials);
  assert(!S.collect(P).ok);
  assert.equal(JSON.stringify(P.toxicology.materials), x);
});
test("처방을 모르는 희귀 독을 재료만으로 조제하지 못한다", () => {
  const P = hero();
  assert(!S.brew(P, "wuxing").ok);
  assert(!P.toxicology.stock.wuxing);
});
test("조제는 실제 재료와 한 달 작업을 소비한다", () => {
  const P = hero(),
    m = P.toxicology.materials.herb;
  assert(S.brew(P, "sangong").ok);
  assert(P.toxicology.materials.herb < m);
  assert.equal(P.toxicology.stock.sangong, 4);
  assert(!S.brew(P, "sangong").ok);
});
test("연구는 실제 무공 숙련과 실전 이해에 연결된다", () => {
  const P = hero();
  const d = ARTS.find((d) => d.k === "독공" && d.g === "일류");
  P.arts = [{ def: d, sung: 1, prof: 0 }];
  P.toxicology.research = { sangong: 1 };
  P.toxicology.recipes = ["mihun"];
  const r = P.real || 0;
  assert(S.research(P, "sangong").ok);
  assert(P.arts[0].sung > 1 && P.real > r);
});
test("본편의 산공독도 원래 내공과 경지를 삭제하지 않는다", () => {
  const P = hero(),
    q = P.qi;
  S.expose(P, "산공독", 1, { realm: 5, say: false });
  assert.equal(P.qi, q);
  assert.equal(P.realm, 5);
  assert(!P.flags.crippled);
  assert(LIFE.effQi(P) < q);
  S.treat(P, "산공해약");
  assert(LIFE.effQi(P) > q * 0.5);
});
test("감별 전 독 이름을 상태에 확정하지 않는다", () => {
  const P = hero();
  S.expose(P, "sangong", 0.8, { say: false });
  assert.equal(P.statuses.toxin_sangong.identified, false);
  assert(S.diagnose(P).includes("산공독"));
  assert(P.statuses.toxin_sangong.identified);
});
test("전투 후 독 종류와 부위·세기 및 소비 재고를 본편에 남긴다", () => {
  const P = hero(),
    n = { name: "검산상대", realm: 5 };
  S.afterBout(P, n, {
    usedToxins: { sangong: 1 },
    clock: 20,
    conditions: {
      toxin_sangong: {
        power: 0.6,
        until: 150,
        poison: "sangong",
        known: false,
        sourceRealm: 5,
      },
      burn: { power: 0.5, until: 60, part: "왼팔", known: true },
    },
    foeConditions: {},
    subdued: null,
  });
  assert.equal(P.toxicology.stock.sangong, 2);
  assert.equal(P.statuses.toxin_sangong.power, 0.6);
  assert.equal(P.statuses.burn.part, "왼팔");
  assert.equal(S.forBout(P).toxin_sangong.poison, "sangong");
});
test("다른 독의 해약은 맞지 않는 중독을 지우지 않는다", () => {
  const P = hero();
  S.expose(P, "heding", 1, { say: false });
  P.toxicology.stock.antidote_sangong = 1;
  assert(!S.treat(P, "해독", "antidote_sangong").ok);
  assert(P.statuses.toxin_heding);
  assert.equal(P.toxicology.stock.antidote_sangong, 1);
});
test("맞는 해약은 재고를 차감하며 해당 독만 처치한다", () => {
  const P = hero();
  S.expose(P, "sangong", 0.5, { say: false });
  S.expose(P, "burn", 0.5, { say: false });
  P.toxicology.stock.antidote_sangong = 1;
  assert(S.treat(P, "해독", "antidote_sangong").ok);
  assert(!P.statuses.toxin_sangong);
  assert(P.statuses.burn);
  assert.equal(P.toxicology.stock.antidote_sangong, 0);
});
test("자백제는 재고·관계 대가를 남기며 사실 확정 플래그를 만들지 않는다", () => {
  const P = hero();
  const n = LIFE._in.makeNpc(P, "포로", [0, 0], { martial: true });
  Object.assign(n, {
    captive: true,
    captor: P.name,
    realm: 3,
    testimony: "어젯밤 동문 밖에서 짐을 받았다.",
  });
  LIFE._in.meet(P, n, "원수");
  const stock = P.toxicology.stock.confession;
  assert(S.interrogate(P, n, "자백제").ok);
  assert.equal(P.toxicology.stock.confession, stock - 1);
  assert(P.leads.every((x) => x.verified === false));
  assert(!S.interrogate(P, n, "자백제").ok);
});
test("급성 상태는 경과일에 따라 풀리고 만성 금제는 단순 시간 경과로 지워지지 않는다", () => {
  const P = hero();
  S.expose(P, "freeze", 0.3, { realm: 5, days: 1, say: false });
  S.expose(P, "curse", 0.5, { realm: 5, days: 1, say: false });
  S.advance(P, 2);
  assert(!P.statuses.freeze);
  assert(P.statuses.curse);
});
test("자연지기 노출도 동일한 경지·증상 규칙을 사용한다", () => {
  const P = hero();
  S.expose(P, "cold", 0.8, { realm: 2, say: false });
  const low = P.statuses.cold.power;
  const Q = hero();
  Q.realm = 1;
  S.expose(Q, "cold", 0.8, { realm: 2, say: false });
  assert(Q.statuses.cold.power > low);
});

test("흡입형 독은 잠시 숨을 멈추면 피할 수 있지만 침으로 스민 독은 막지 못한다", () => {
  const B = bout(),
    a = B.fighters.me,
    d = B.fighters.f1;
  d.holdBreathUntil = 20;
  assert(!C.toxin(B, a, d, "mihun", 1, [], { route: "inhaled" }));
  assert(C.toxin(B, a, d, "sangong", 1, [], { route: "needle" }));
  assert(!C.toxin(B, a, d, "confession", 1, [], { route: "needle" }));
});
test("독 도포는 실제 재고를 쓰고 접촉 공격에서만 남은 횟수가 줄어든다", () => {
  const B = bout(
    { forms: [{ ...form(null), weapon: "암기" }] },
    {},
    { toxinStock: { sangong: 1 } },
  );
  BOUT.act(B, { kind: "status", action: "coat", toxin: "sangong" });
  assert.equal(B.toxinStock.sangong, 0);
  assert.equal(B.fighters.me.coating.charges, 3);
  const d = B.fighters.f1,
    a = B.fighters.me;
  C.impact(
    B,
    a,
    d,
    { ...form(null), weapon: "암기" },
    { dmg: 0.1, k: "block" },
    [],
  );
  assert.equal(a.coating.charges, 3);
  C.impact(
    B,
    a,
    d,
    { ...form(null), weapon: "암기" },
    { dmg: 0.1, k: "hit" },
    [],
  );
  assert.equal(a.coating.charges, 2);
  assert(d.conditions.toxin_sangong);
  assert.equal(BOUT.result(B).coating.charges, 2);
});
test("중첩 출혈과 상처의 피해는 경과 시간을 나누어도 같고 같은 손상을 중복 청구하지 않는다", () => {
  const a = bout(),
    b = bout();
  for (const B of [a, b]) {
    const f = B.fighters.me;
    f.hurt.왼팔 = 3;
    C.add(B, f, "bleed", 1, 10, null, []);
    C.toxin(B, B.fighters.f1, f, "blood", 0.8, []);
  }
  C.advance(a, 30);
  C.advance(b, 8);
  C.advance(b, 15);
  C.advance(b, 30);
  assert(Math.abs(a.fighters.me.hp - b.fighters.me.hp) < 1e-9);
});
test("아혈이 막히면 음공 초식을 내지 못하고 청각 차단은 관찰을 늦춘다", () => {
  const B = bout({
    forms: [{ ...form(null), weapon: "음공" }],
    conditions: {
      silence: { power: 1, until: 100, known: true },
      deaf: { power: 1, until: 100, known: true },
    },
  });
  assert(C.mod(B.fighters.me, "read") < 1);
  const ev = BOUT.act(B, {
    kind: "atk",
    form: B.fighters.me.forms[0],
    myo: "평",
    target: "f1",
  });
  assert(ev.some((e) => e.k === "statusAction" && e.text.includes("아혈")));
  assert(
    !ev.some((e) => e.who === "me" && ["hit", "slip", "break"].includes(e.k)),
  );
});
test("이미 익힌 무공의 숙련은 연구 때문에 낮아지지 않는다", () => {
  const P = hero();
  const d =
    ARTS.find((d) => d.k === "독공" && d.g === "신공") ||
    ARTS.find((d) => d.k === "독공");
  P.arts = [{ def: d, sung: 10, prof: 50 }];
  P.realm = 1;
  S.practice(P, 1);
  assert(P.arts[0].sung >= 10);
});
test("고독 상태를 전투로 옮길 때 일반 중독을 덧붙이지 않는다", () => {
  const P = hero();
  S.expose(P, "gu", 0.5, { say: false });
  assert(P.poison);
  const c = S.forBout(P);
  assert(c.gu);
  assert(!c.poison);
});
test("실제 독곡 환경과 한겨울 천산에서 경지에 따른 노출이 발생한다", () => {
  const P = hero();
  P.realm = 1;
  P.place = "duogu";
  P.month = 4;
  P.R = () => 0.99;
  const g = S.month(P, "유람");
  let r = g.next();
  while (!r.done) r = g.next(0);
  assert(P.statuses.poison);
  const Q = hero();
  Q.realm = 1;
  Q.place = "tianshan";
  Q.month = 12;
  Q.R = () => 0.99;
  const h = S.month(Q, "유람");
  r = h.next();
  while (!r.done) r = h.next(0);
  assert(Q.statuses.cold);
});
test("상태가 수련과 본편 자동 판정에도 영향을 준다", () => {
  const P = hero();
  const original = LIFE.wuwei(P);
  S.expose(P, "blind", 2, { say: false });
  S.expose(P, "cold", 1.5, { say: false });
  assert(S.trainingMul(P) < 1);
  assert(LIFE.wuwei(P) < original);
});
for (const key of Object.keys(C.catalog).filter((k) => !C.catalog[k].poison))
  test("상태 기능 검사: " + key, () => {
    const B = bout(),
      f = B.fighters.me;
    f.conditions[key] = { power: 2, until: 100, known: true };
    const modifies = [
      "speed",
      "power",
      "qi",
      "accuracy",
      "guard",
      "qiCost",
      "read",
    ].some((k) => Math.abs(C.mod(f, k) - 1) > 0.001);
    const controls =
      C.restricted(f) || C.restricted(f, "voice") || C.controlScore(f) > 0;
    const hp = f.hp,
      q = f.qi,
      sta = f.sta;
    C.advance(B, 10);
    assert(
      modifies || controls || f.hp < hp || f.qi < q || f.sta < sta,
      key + " must have a mechanical effect",
    );
  });

test("역혈독은 시간이 흐르기만 해서는 발현하지 않고 운기할 때 발작한다", () => {
  const B = bout(),
    a = B.fighters.me,
    d = B.fighters.f1;
  C.toxin(B, a, d, "heart", 1, []);
  const q = d.qi;
  C.advance(B, 30);
  assert.equal(d.qi, q);
  assert.equal(C.trigger(B, d, "qi", []), 1);
  C.advance(B, 50);
  assert(d.qi < q);
  assert(C.level(d, "qiDeviation") > 0);
});
test("금잠고는 명령할 수 있는 시전자만 발작시킬 수 있다", () => {
  const B = bout(),
    a = B.fighters.me,
    d = B.fighters.f1;
  C.toxin(B, a, d, "jincan", 1, []);
  C.advance(B, 50);
  assert.equal(d.hp, 1);
  assert.equal(C.trigger(B, d, "pulse", [], "다른 사람"), 0);
  assert.equal(C.trigger(B, d, "pulse", [], a.uid || a.id), 1);
  C.advance(B, 70);
  assert(d.hp < 1);
});
test("구속 독은 움직임 조건이 충족될 때 발현한다", () => {
  const B = bout(),
    a = B.fighters.me,
    d = B.fighters.f1;
  C.toxin(B, a, d, "tendon", 1, []);
  assert.equal(C.level(d, "bind"), 0);
  C.trigger(B, d, "exertion", []);
  assert(C.level(d, "bind") > 0);
});
test("본편에서도 휴식은 잠복 역혈독을 깨우지 않고 운기는 발현시킨다", () => {
  const P = hero();
  S.expose(P, "heart", 0.6, { say: false, days: 60 });
  S.advance(P, 1, false, "휴식");
  assert(!P.statuses.toxin_heart.triggered);
  S.advance(P, 1, false, "운기");
  assert(P.statuses.toxin_heart.triggered);
});
test("제압한 상대의 독낭은 실제 남은 재고만 거둘 수 있고 원격으로 거두지 못한다", () => {
  const P = hero(),
    n = {
      name: "검산상대",
      realm: 4,
      captive: true,
      captor: P.name,
      captivePlace: P.place,
      toxicology: { stock: { sangong: 2 } },
    };
  assert(S.searchCaptive(P, n).ok);
  assert.equal(n.toxicology.stock.sangong, 0);
  assert(!S.searchCaptive(P, n).ok);
  n.captivePlace = "far-away";
  n.toxicology.stock.sangong = 1;
  assert(!S.searchCaptive(P, n).ok);
});

test("같은 독이 남아 있는 동안 재노출로 중독 횟수를 중복 지급하지 않는다", () => {
  const P = hero();
  S.expose(P, "sangong", 0.3, { say: false });
  const count = P.cnt.중독;
  S.expose(P, "sangong", 0.3, { say: false });
  assert.equal(P.cnt.중독, count);
});
test("독 전문 상대의 재고가 전투 후 보존되고 다시 만나도 재생성되지 않는다", () => {
  const P = hero();
  const n = LIFE._in.makeNpc(P, "당가 무사", [0, 0], { martial: true });
  Object.assign(n, {
    realm: 5,
    stage: 1,
    fid: "tang",
    arts: [
      { def: ARTS.find((a) => a.k === "독공" && a.g === "일류"), sung: 8 },
    ],
  });
  const spec = BOUT.specFromGame(LIFE, P, n, { lethal: true }, 0.5);
  const stock = n.toxicology.stock.paralytic;
  assert.equal(stock, 2);
  const B = BOUT.create(spec);
  B.R = () => 0.1;
  B.fighters.me.t = 100;
  B.fighters.f1.t = 0;
  BOUT.step(B, () => "막기");
  const r = BOUT.result(B);
  assert.equal(r.foeToxinStock.paralytic, stock - 1);
  S.afterBout(P, n, r, spec);
  BOUT.specFromGame(LIFE, P, n, { lethal: true }, 0.5);
  assert.equal(n.toxicology.stock.paralytic, stock - 1);
});

test("실제 본편 전투 명세에서도 개별 중독에 일반 중독이 중복으로 붙지 않는다", () => {
  const P = hero();
  S.expose(P, "sangong", 0.5, { say: false });
  const n = LIFE._in.makeNpc(P, "검산상대", [0, 0], { martial: true });
  const spec = BOUT.specFromGame(LIFE, P, n, {}, 0.5);
  assert(spec.me.conditions.toxin_sangong);
  assert(!spec.me.conditions.poison);
});
test("내상 처치는 남은 외상을 함께 없애지 않는다", () => {
  const P = hero();
  P.wounds = [
    // 싸움에서 받은 내상만 운기 처치로 걷힌다(engine/combat/statuses.js S.treat). 주화입마로 상한 속은 남는다
    { k: "내상", lv: 1, left: 2, why: "싸움에서 장력을 받았다" },
    { k: "내상", lv: 1, left: 3, why: "주화입마" },
    { k: "외상", lv: 2, left: 4 },
  ];
  P.hurt = 2;
  S.expose(P, "internal", 0.2, { say: false });
  assert(S.treat(P, "운기").ok);
  assert(!P.wounds.some((w) => w.k === "내상" && /싸움/.test(w.why)));
  assert(P.wounds.some((w) => w.k === "내상" && w.why === "주화입마"));
  assert(P.wounds.some((w) => w.k === "외상"));
  assert.equal(P.hurt, 2);
});

test("기존 중독을 새 상태로 옮길 때 중독 횟수를 다시 지급하지 않는다", () => {
  const P = hero();
  P.statuses = {};
  P.poison = 1;
  P.cnt = { 중독: 5 };
  S.forBout(P);
  assert.equal(P.cnt.중독, 5);
});
test("본편 결과 적용은 공유 내상을 옛 내상 부상으로 중복 청구하지 않는다", () => {
  const P = hero(),
    n = LIFE._in.makeNpc(P, "검산상대", [0, 0], { martial: true }),
    old = LIFE._in.hurtMe;
  BOUT.npcBody(LIFE, P, n);
  let count = 0;
  LIFE._in.hurtMe = () => count++;
  try {
    const r = {
      stage: "승",
      clock: 20,
      conditions: { internal: { power: 0.7, until: 80, known: true } },
      conditionChanges: { internal: { power: 0.7, until: 80 } },
      foeConditions: { internal: { power: 0.8, until: 80, known: true } },
      foeConditionChanges: { internal: { power: 0.8, until: 80 } },
      foeWounds: {},
      foeWoundChanges: {},
      woundChanges: {},
      allies: [],
    };
    BOUT.applyResult(LIFE, P, n, r, { allies: [] });
    assert.equal(count, 0);
    assert(P.statuses.internal);
    assert(n.statuses.internal);
    assert(n.body);
    assert(!n.body.internal);
  } finally {
    LIFE._in.hurtMe = old;
  }
});

test("전투 중 전용 해약은 자기 재고를 쓰고 해당 독만 제거한다", () => {
  const B = bout(
    {
      conditions: {
        toxin_sangong: {
          power: 0.7,
          until: 150,
          poison: "sangong",
          known: true,
        },
        burn: { power: 0.5, until: 100, known: true },
      },
    },
    {},
    { toxinStock: { antidote_sangong: 1 } },
  );
  BOUT.act(B, { kind: "status", action: "antidote", toxin: "sangong" });
  assert.equal(B.toxinStock.antidote_sangong, 0);
  assert(!B.fighters.me.conditions.toxin_sangong);
  assert(B.fighters.me.conditions.burn);
  assert.equal(BOUT.result(B).usedToxins.antidote_sangong, 1);
});
test("맞지 않는 전용 해약도 소비하지만 다른 중독을 지우지 않는다", () => {
  const B = bout(
    {
      conditions: {
        toxin_heding: { power: 0.7, until: 150, poison: "heding", known: true },
      },
    },
    {},
    { toxinStock: { antidote_sangong: 1 } },
  );
  BOUT.act(B, { kind: "status", action: "antidote", toxin: "sangong" });
  assert(B.fighters.me.conditions.toxin_heding);
  assert.equal(B.toxinStock.antidote_sangong, 0);
});

test("본편의 제압은 실제 싸움을 비무로 바꾸거나 상대를 죽이지 않는다", () => {
  const P = hero(),
    n = LIFE._in.makeNpc(P, "검산상대", [0, 0], { martial: true });
  // 한쪽으로 크게 기운 싸움은 전투 화면 없이 굴림으로 넘긴다(engine/life.js fight). 맞수를 세운다
  Object.assign(n, { realm: 4, stage: 1, alive: true }); // 초절정 검사 인물과 한 경지 아래: 승산이 가운데쯤이라 전투 화면이 열린다
  P.auto = false;
  P.R = () => 0.9;
  const old = LIFE.BOUT,
    enabled = LIFE.BOUT_ON;
  LIFE.BOUT = BOUT;
  LIFE.BOUT_ON = true;
  try {
    const opts = { lethal: true, noScene: true, noGap: true, res: "평상" },
      g = LIFE._in.fight(P, n, opts);
    let r = g.next(),
      guard = 0,
      seen = false;
    while (!r.done && guard++ < 200) {
      if (r.value?.combat) {
        seen = true;
        r = g.next({
          stage: "승",
          hp: 0.8,
          hurt: [],
          turns: 3,
          subdued: "f1",
          conditions: {},
          foeConditions: {},
          usedToxins: {},
        });
      } else r = g.next(0);
    }
    assert(seen && r.done);
    assert(n.alive);
    assert(n.captive);
    assert(!opts.spar);
    assert(opts.subdued);
    assert((P.cnt.생사결 || 0) >= 1);
  } finally {
    LIFE.BOUT = old;
    LIFE.BOUT_ON = enabled;
  }
});
test("깊은 수면은 체력 손상 없이도 제압 시도를 열지만 약한 점혈은 그렇지 않다", () => {
 const B=bout({}, {conditions:{sleep:{power:1.8,until:80,known:true}}});
 assert.equal(B.fighters.f1.hp,1);
 assert(BOUT.specialChoices(B).some(x=>x.choice.action==='subdue'));
 const weak=bout({}, {conditions:{acupoint:{power:.8,until:20,known:true}}});
 assert(!BOUT.specialChoices(weak).some(x=>x.choice.action==='subdue'));
});
console.log("status system:", passed, "checks passed");
