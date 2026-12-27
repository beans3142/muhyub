require("../../v2/combat/engine/conditions.js");
const fs = require("fs"),
  vm = require("vm"),
  assert = require("assert/strict");
global.window = global;
for (const [, f] of fs
  .readFileSync("v2/index.html", "utf8")
  .matchAll(/<script src="([^"?]+)/g))
  if (/^(data|engine|v2\/data|v2\/engine)\//.test(f))
    vm.runInThisContext(fs.readFileSync(f, "utf8"), { filename: f });
LIFE.init();
const E = LIFE.EP,
  F = LIFE.FOUNDATION;
let count = 0;
const test = (n, f) => {
  f();
  count++;
  console.log("pass:", n);
};
const heart = () =>
  ARTS.find((d) => (d.roles || [d.role]).includes("심법") && d.g === "일류");
const sword = () =>
  ARTS.find(
    (d) =>
      d.k === "검" && d.g === "신공" && (d.roles || [d.role]).includes("공격"),
  );
function hero(r = 3) {
  const P = V2.create({ seed: 731, start: "jeong" });
  LIFE.run(P).next();
  Object.assign(P, {
    age: 24,
    year: 1514,
    month: 5,
    realm: r,
    stage: 1,
    real: 900,
    hurt: 0,
    qi: 0,
    pqi: 0,
    capa: 200,
    pur: 95,
    flow: 0,
    fame: 100000,
    infamy: 0,
    alive: true,
    auto: true,
  });
  P.arts = [{ def: sword(), sung: 8 }];
  P.epithets = [];
  P.epithet = null;
  P.cultivation = { formed: false, intent: r > 0, history: [] };
  P.statuses = {};
  P.wounds = [];
  P.deeds = {};
  P.apt.근골 = P.apt.심성 = 50;
  return P;
}
function cultivate(P) {
  P.arts.push({ def: heart(), sung: 10 });
  P.cultivation.formed = true;
  P.qi = 100;
  P.flow = 90;
  return P;
}
const finish = (g) => {
  let r = g.next(),
    guard = 0;
  while (!r.done && guard++ < 2000) r = g.next(0);
  assert(r.done);
  return r.value;
};
test("무공을 붙들면 내공 없이 삼류, 어린 놀이와 폐공은 자동 승격하지 않음", () => {
  const P = hero(0);
  assert(F.intent(P, "들개권 수련"));
  assert.equal(P.realm, 1);
  assert.equal(P.qi, 0);
  assert(!F.hasDan(P));
  const Q = hero(0);
  Q.age = 6;
  assert(!F.intent(Q));
  Q.age = 20;
  Q.flags.crippled = true;
  assert(!F.intent(Q));
});
test("실제 독학 입문 경로도 삼류로 연결", () => {
  const P = hero(0);
  P.arts = [];
  LIFE._in.learn(P, sword(), "스스로 무인의 길을 택했다");
  assert.equal(P.realm, 1);
  assert(!F.hasDan(P));
});
test("단전 없는 30년 원기는 내공과 그릇을 늘리지 않는다", () => {
  const P = hero(0),
    cap = P.capa,
    r = F.absorb(P, 30, 0.5);
  assert.equal(P.qi, 0);
  assert.equal(P.capa, cap);
  assert.equal(r.direct, 0);
  assert(P.pqi > 0 && P.pqi < 30);
  assert(Math.abs(r.retained + r.dispersed - 30) < 1e-9);
});
test("같은 원기라도 체질·심법·운기·부상에 따라 흡수율이 다름", () => {
  const novice = hero(1),
    expert = cultivate(hero(3));
  expert.apt.근골 = expert.apt.심성 = 100;
  const a = F.absorb(novice, 30, 0.25),
    b = F.absorb(expert, 30, 0.25);
  assert(b.retained > a.retained);
  const hurt = cultivate(hero(3));
  hurt.hurt = 3;
  assert(F.profile(hurt).conversion < F.profile(expert).conversion);
});
test("운기와 심법 없이 남은 약기가 내공으로 바뀌지 않음", () => {
  const P = hero(1);
  P.pqi = 20;
  const r = F.refine(P, 2);
  assert.equal(P.qi, 0);
  assert(r.lost > 0);
  assert(P.pqi < 20);
});
test("심법으로 실제 수련한 때 단전 형성을 기록", () => {
  const P = hero(1);
  P.arts.push({ def: heart(), sung: 1 });
  assert(!F.train(P, {}));
  assert(F.train(P, { 운기: 2 }));
  assert(F.hasDan(P));
  assert.equal(P.cultivation.method, heart().n);
  assert(!F.train(P, { 운기: 2 }));
});
test("연화는 수련량과 효율을 쓰고 원기를 복제하지 않음", () => {
  const P = cultivate(hero(3));
  P.pqi = 30;
  const qi = P.qi;
  const r = F.refine(P, 1);
  assert(r.processed > 0 && r.gained > 0);
  assert(Math.abs(P.qi - qi - r.gained) < 1e-9);
  assert(Math.abs(r.processed - r.gained - r.lost) < 1e-9);
  assert.equal(F.refine(P, 0).gained, 0);
});
test("옛 약물 내공은 단전 미형성 상태에서 사용 불가·미연화로 이관", () => {
  const P = hero(0);
  P.qi = 8;
  assert.equal(LIFE._in.effQi(P), 0);
  F.ensure(P);
  assert.equal(P.qi, 0);
  assert.equal(P.pqi, 8);
  assert.equal(LIFE.QC.lv(P), 0);
});
test("실제 자동 영약 섭취도 단전 없이 내공을 지급하지 않음", () => {
  const P = hero(0);
  P.age = 6;
  LIFE._in.givePill(P, "중품", null, null, { name: "검산영단" });
  assert.equal(P.qi, 0);
  assert(P.lastAbsorption && !P.lastAbsorption.formed);
});
test("보상 약물은 단전이 없으면 자동으로 삼키지 않고 보관", () => {
  const P = hero(0);
  finish(LIFE._in.applyFx(P, ["pill:하품"]));
  assert.equal(P.qi, 0);
  assert.equal(P.pills.length, 1);
});
test("폐공은 단전 형성·내공 발현을 허용하지 않음", () => {
  const P = cultivate(hero(3));
  P.flags.crippled = true;
  assert(!F.hasDan(P));
  assert.equal(LIFE.QC.lv(P), 0);
  F.train(P, { 운기: 5 });
  assert.equal(LIFE._in.effQi(P), 0);
});
test("나이·명성·경지로 용봉 명예를 만들지 않음", () => {
  const P = hero(5);
  for (let i = 0; i < 30; i++) assert(!/[룡용봉]$/.test(E.young(P, false)));
  assert.equal(E.add(P, { n: "뇌검룡", fame: 80 }), null);
});
test("용봉 32강은 불가, 16강 진입부터 용·봉 별호를 획득", () => {
  const P = hero(4);
  E.onTournament(P, 32);
  assert(!E.dragonQualified(P));
  E.onTournament(P, 16);
  assert(E.dragonQualified(P));
  assert(E.active(P).some((e) => /[룡봉]$/.test(e.n)));
  const Q = hero(4);
  Q.sex = "f";
  E.onTournament(Q, 16);
  assert(E.active(Q).some((e) => /봉$/.test(e.n)));
});
test("협은 행적 누적, 마는 마교 소속과 악명을 함께 요구", () => {
  const P = hero(3);
  P.align = 100;
  assert(!/협$/.test(E.compose(P)));
  P.deeds.협행 = 6;
  assert(/협$/.test(E.compose(P)));
  P.deeds = {};
  P.infamy = 100000;
  assert(!/마$/.test(E.compose(P)));
  P.member = { fid: "demon", rank: 1 };
  assert(/마$/.test(E.compose(P)));
});
test("사파 랑과 산채 호를 구별하고 주무공의 장·조·편을 보존", () => {
  const P = hero(3);
  P.member = { fid: "heishui", rank: 1 };
  assert(/랑$/.test(E.compose(P)));
  P.member = { fid: "nokrim", rank: 1 };
  assert(/호$/.test(E.compose(P)));
  for (const k of ["장", "조", "편", "교"]) {
    P.arts = [{ def: { ...sword(), k }, sung: 8 }];
    assert(E.compose(P).includes(k));
  }
});
test("불탄 마을의 보호와 수복이 같은 장소의 근거로 합쳐짐", () => {
  const P = hero(3);
  E.onEvent(P, {
    id: "fire1",
    locationKey: "same-village",
    name: "불탄 마을",
    success: true,
    summary: "불길에서 백성들을 구해 마을을 지켰다.",
    fame: 5000,
  });
  E.onEvent(P, {
    id: "fire2",
    locationKey: "same-village",
    name: "마을 수복",
    success: true,
    summary: "불탄 마을을 수복하고 집을 다시 세웠다.",
    fame: 5000,
  });
  assert(E.active(P).some((e) => e.n === "화극검협"));
  const e = E.active(P).find((e) => e.n === "화극검협");
  assert(e.evidence.events.length && e.acquired.art);
});
test("실패나 보지 않은 선택지의 결과로 공적을 만들지 않음", () => {
  const P = hero(3);
  E.onEvent(P, {
    id: "fire",
    name: "불탄 마을",
    success: false,
    summary: "백성을 구했다",
    fame: 5000,
  });
  assert.equal(P.epEvidence?.events.length || 0, 0);
  assert.equal(E.view(P).length, 0);
});
test("같은 사건을 반복해 협행과 별호를 무한 증식하지 않음", () => {
  const P = hero(3),
    event = {
      id: "fire",
      name: "화재",
      summary: "불길에서 백성들을 구해 지켰다.",
      success: true,
      fame: 5000,
    };
  E.onEvent(P, event);
  const c = P.epEvidence.chivalry;
  E.onEvent(P, event);
  assert.equal(P.epEvidence.chivalry, c);
});
test("독문 섬광장법의 실제 승리가 쌓이면 섬광장으로 알려짐", () => {
  const P = hero(3);
  P.arts = [
    { def: { ...sword(), n: "섬광장법", k: "장", f: "own" }, sung: 10 },
  ];
  for (let i = 0; i < 3; i++)
    E.onBeat(
      P,
      { id: "foe" + i, name: "상대" + i, realm: 3, rels: [] },
      { tournament: true },
    );
  assert(E.active(P).some((e) => e.n === "섬광장"));
});
test("화산 제자의 공적과 무거운 검이 매중검에 남음", () => {
  const P = hero(3);
  P.member = { fid: "huashan", rank: 2 };
  P.arts = [{ def: { ...sword(), my: ["중"] }, sung: 10 }];
  for (let i = 0; i < 3; i++)
    E.onEvent(P, {
      id: "service" + i,
      name: "호위",
      summary: "사람들을 무사히 지켰다.",
      fame: 1000,
      success: true,
    });
  assert(E.active(P).some((e) => e.n === "매중검"));
});
test("초절정 뇌마 격퇴는 이름 일부만 계승하고 무공은 얻지 않음", () => {
  const P = hero(4),
    n = {
      id: "thunder",
      name: "뇌마",
      epithet: "뇌마",
      realm: 5,
      intel: true,
      rels: [],
    };
  const before = P.arts.length;
  E.onBeat(P, n, { forced: true });
  assert(E.active(P).some((e) => e.n === "뇌검"));
  assert.equal(P.arts.length, before);
  const count = P.epithets.length;
  E.onBeat(P, n, { forced: true });
  assert.equal(P.epithets.length, count);
});
test("이미 존재하는 뇌검과 겹치면 뇌쾌검으로 구별", () => {
  const P = hero(4);
  P.arts = [{ def: { ...sword(), my: ["쾌"] }, sung: 10 }];
  P.bonds.push({ name: "다른 뇌검", epithet: "뇌검", alive: true });
  E.onBeat(
    P,
    {
      id: "thunder",
      name: "뇌마",
      epithet: "뇌마",
      realm: 5,
      intel: true,
      rels: [],
    },
    { forced: true },
  );
  assert(E.active(P).some((e) => e.n === "뇌쾌검"));
});
test("낮은 경지 또는 비공개 겨룸으로 고수 이름을 계승하지 않음", () => {
  const P = hero(4);
  E.onBeat(
    P,
    {
      id: "low",
      name: "뇌마",
      epithet: "뇌마",
      realm: 4,
      intel: true,
      rels: [],
    },
    { forced: true },
  );
  E.onBeat(
    P,
    {
      id: "hidden",
      name: "뇌마",
      epithet: "뇌마",
      realm: 5,
      intel: true,
      rels: [],
    },
    { quiet: true },
  );
  assert(!E.active(P).some((e) => e.from === "계승"));
});
test("왕·존·선·성·제는 높은 경지와 명성·역할·공적을 요구", () => {
  const P = hero(3);
  P.fame = 1e9;
  assert.equal(E.honor(P), "");
  assert.equal(E.add(P, { n: "청운검왕" }), null);
  P.realm = 5;
  P.member = { fid: "huashan", rank: LADDERS.sect.indexOf("장로") };
  P.epEvidence = {
    events: [],
    wins: [],
    arts: {},
    chivalry: 0,
    fire: {},
    service: 0,
  };
  assert.equal(E.honor(P), "왕");
  P.realm = 7;
  P.member.rank = LADDERS.sect.indexOf("장문인");
  assert.equal(E.honor(P), "제");
});
test("섬서 제일은 삼류가 한 지역 도전자를 꺾은 것만으로 획득 불가", () => {
  const P = hero(3);
  P.fame = 1e9;
  assert(E.regionalBenchmark(P, "섬서").realm >= 6);
  assert(!E.canRegional(P, "섬서"));
  assert.equal(E.add(P, { n: "섬서제일인" }), null);
});
test("대표 별호는 유명도와 위상 순으로 세 개만 표시", () => {
  const P = hero(3);
  for (let i = 0; i < 5; i++)
    E.add(
      P,
      {
        n: ["청운검", "유성검", "섬광장", "추풍도", "무영편"][i],
        fame: 10 + i * 10,
      },
      { quiet: true, replace: false },
    );
  const v = E.view(P);
  assert.equal(v.length, 3);
  assert.deepEqual(
    v.map((x) => x.n),
    ["무영편", "추풍도", "섬광장"],
  );
  assert.equal(P.epithets.length, 5);
});
test("획득 당시의 행적·무공을 저장해 나중에 무기를 바꿔도 내력을 왜곡하지 않음", () => {
  const P = hero(3);
  P.deeds.협행 = 6;
  const e = E.add(P, { n: "청운검협", fame: 40 });
  assert(e.acquired.art);
  P.arts = [{ def: { ...sword(), n: "후일의 장법", k: "장" }, sung: 6 }];
  assert.equal(e.acquired.art, sword().n);
  assert(E.view(P).some((x) => x.n === "청운검협"));
});
test("화경의 존·선·성과 현경의 제를 서로 다른 공적 조건으로 구별", () => {
  const P = hero(6);
  P.member = { fid: "huashan", rank: LADDERS.sect.indexOf("장문인") };
  P.fame = 3e6;
  assert.equal(E.honor(P), "존");
  P.deeds.협행 = 10;
  P.pur = 100;
  assert.equal(E.honor(P), "선");
  P.fame = 5e6;
  P.deeds.협행 = 20;
  P.epEvidence.wins = Array.from({ length: 5 }, (_, i) => ({
    realm: 5,
    id: i,
  }));
  assert.equal(E.honor(P), "성");
  P.realm = 7;
  P.fame = 1e7;
  assert.equal(E.honor(P), "제");
});
test("지역 제일의 실력·격퇴 근거를 갖추면 칭호 명부에 등록", () => {
  const P = cultivate(hero(8)),
    b = E.regionalBenchmark(P, P.region);
  P.qi = 1000;
  const n = {
    id: "regional-head",
    name: "지역의 윗줄",
    realm: b.realm,
    fid: "huashan",
    g: LIFE._in.COMMON_GRADE[b.realm],
    stage: 1,
    sung: 10,
    qiK: 1.2,
    real: 600,
    rels: [],
    alive: true,
  };
  E.onBeat(P, n, { forced: true });
  assert(E.canRegional(P));
  assert(E.active(P).some((e) => /제일검$/.test(e.n)));
  assert(Object.values(P.epReg).some((t) => t.holder === "P"));
});
test("표시도 내공 없는 삼류 입문을 범인으로 되돌리지 않음", () => {
  const P = hero(0);
  F.intent(P);
  assert.equal(LIFE.GA.tile(P), "삼류");
  assert.equal(LIFE.QC.lv(P), 0);
});
test("이웃에게 파는 귀한 약초 사건은 뜬금없는 환약을 지급하지 않음", () => {
  const P = hero(0);
  P.age = 6;
  for (const k of Object.keys(P.st)) P.st[k] = 10000;
  P.auto = false;
  finish(
    LIFE._in.runTpl(
      P,
      LIFE.TPL.find((t) => t.id === "k_herb"),
      5,
    ),
  );
  assert.equal(P.qi, 0);
  assert(!(P.pills || []).length);
});
test("실제 공양 선택은 실패로 취소되지 않고 관찰한 결과가 행적에 남음", () => {
  const P = hero(0);
  P.age = 7;
  P.auto = false;
  P.apt.심성 = 1;
  const align = P.align;
  finish(
    LIFE._in.runTpl(
      P,
      LIFE.TPL.find((t) => t.id === "k_monk"),
      5,
    ),
  );
  assert(P.align >= align + 2);
  assert(P.epEvidence.events.some((e) => e.id === "k_monk"));
});
test("주인의 면제 석방을 몸값 상환으로 기록하지 않음", () => {
  const P = hero(1);
  P.age = 17;
  P.wealth = 0;
  P.captivity = {
    kind: "sold",
    where: "객잔",
    since: P.year - 1,
    debt: 69,
    backPlan: "생업",
  };
  P.R = () => 0.99;
  finish(LIFE.H.soldYear(P));
  assert(!P.captivity);
  assert.equal(P.captivityHistory.at(-1).mode, "released");
  assert(P.captivityHistory.at(-1).remainingDebt > 0);
});
test("쌓인 내공이 비어도 이미 익힌 심법·운기의 단전은 사라지지 않음", () => {
  const P = hero(3);
  delete P.cultivation;
  P.arts.push({ def: heart(), sung: 10 });
  P.flow = 90;
  P.qi = 0;
  assert(F.hasDan(P));
});
test("같은 성의 서로 다른 마을 사건을 임의로 이어 공적을 만들지 않음", () => {
  const P = hero(3);
  E.onEvent(P, {
    id: "village-a",
    name: "불탄 마을",
    success: true,
    summary: "불길에서 백성들을 구해 지켰다.",
    fame: 5000,
  });
  E.onEvent(P, {
    id: "village-b",
    name: "수복",
    success: true,
    summary: "불탄 마을을 수복하고 집을 다시 세웠다.",
    fame: 5000,
  });
  assert(!E.active(P).some((e) => e.n === "화극검협"));
});
console.log("life and titles:", count, "checks passed");
