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
const T = LIFE.TOURNAMENT;
let passed = 0;
const test = (n, fn) => {
  fn();
  console.log("pass:", n);
  passed++;
};
function hero(realm = 4) {
  const P = V2.create({ seed: 731, start: "jeong" });
  LIFE.run(P).next();
  Object.assign(P, {
    age: 24,
    year: 1514,
    month: 8,
    realm,
    stage: 1,
    real: 800,
    qi: 200,
    capa: 220,
    hurt: 0,
    auto: true,
    alive: true,
    poison: 0,
  });
  P.statuses = {};
  P.wounds = [];
  P.member = { fid: "huashan", rank: 1 };
  P.apt.근골 = 90;
  P.apt.오성 = 90;
  return P;
}
function finish(g, win = true) {
  let r = g.next(),
    guard = 0;
  while (!r.done && guard++ < 3000) {
    if (r.value?.combat)
      r = g.next({
        stage: win ? "승" : "패",
        win,
        turns: 3,
        hp: 1,
        conditions: {},
        foeConditions: {},
      });
    else r = g.next(0);
  }
  assert(r.done, "generator terminates");
  return r.value;
}
function simulated(P, key, results = []) {
  const fight = LIFE._in.fight;
  let calls = 0;
  try {
    LIFE._in.fight = function* (p, n, o) {
      assert(o.spar && o.noGap);
      const win = results[calls] ?? true;
      calls++;
      return { win, stage: win ? "승" : "패" };
    };
    const r = finish(T.run(P, key));
    return { r, calls };
  } finally {
    LIFE._in.fight = fight;
  }
}
test("삼류·이류는 명성·실전·초청 여부와 관계없이 접수 불가", () => {
  for (const realm of [0, 1, 2]) {
    const P = hero(realm);
    P.fame = 1e12;
    P.real = 1e9;
    assert(!T.eligibility(P, "용봉").ok);
    const { r, calls } = simulated(P, "용봉");
    assert.equal(r.result, "접수 불가");
    assert.equal(calls, 0);
    assert(!r.enteredMain);
  }
});
test("보통 일류는 예선 접수만 가능하고 본선 심사에는 미달", () => {
  const P = hero(3);
  P.arts = [];
  assert(T.eligibility(P, "용봉").ok);
  assert(!T.eligibility(P, "용봉", "main").ok);
  const { r, calls } = simulated(P, "용봉");
  assert.equal(calls, 2);
  assert.equal(r.result, "자격 미달");
  assert(!r.enteredMain);
});
test("일류 예외 자격은 실제 무위의 절정 경계에서 판정", () => {
  const P = hero(3),
    old = T.power;
  try {
    T.power = () => LIFE.BASEV[4] - 0.01;
    assert(!T.eligibility(P, "용봉", "main").ok);
    T.power = () => LIFE.BASEV[4];
    assert(T.eligibility(P, "용봉", "main").ok);
    assert(T.eligibility(P, "천하").ok);
    assert(!T.eligibility(P, "천하", "main").ok);
  } finally {
    T.power = old;
  }
});
test("절정은 용봉 본선 자격, 천하 본선은 초절정 기준", () => {
  assert(T.eligibility(hero(4), "용봉", "main").ok);
  assert(!T.eligibility(hero(4), "천하", "main").ok);
  assert(T.eligibility(hero(5), "천하", "main").ok);
});
test("용봉 연령은 15~29세, 천하는 고령 고수도 출전", () => {
  for (const [age, ok] of [
    [14, false],
    [15, true],
    [29, true],
    [30, false],
  ]) {
    const P = hero();
    P.age = age;
    assert.equal(T.eligibility(P, "용봉").ok, ok);
  }
  const P = hero(6);
  P.age = 85;
  assert(T.eligibility(P, "천하").ok);
});
test("중상·구금·포로·공적·은거는 접수 및 본선 재심사에 반영", () => {
  for (const change of [
    { hurt: 2 },
    { jail: {} },
    { captivity: {} },
    { flags: { gongjeok: true } },
    { flags: { quiet: true } },
  ]) {
    const P = hero();
    Object.assign(P, change);
    assert(!T.eligibility(P, "용봉").ok);
  }
});
test("접수 사양·본선 기권은 구분, 예선 판마다 되묻지 않음", () => {
  const P = hero();
  P.auto = false;
  let g = T.run(P, "용봉"),
    r = g.next();
  assert(r.value.ask.includes("출전 접수"));
  r = g.next(1);
  assert(r.done && r.value.result === "불참");
  const Q = hero();
  Q.auto = false;
  // 접수하고 나면 예선과 앞쪽 판에서는 다시 묻지 않고, 결승(또는 아는 얼굴과의 판)에서만 묻는다(2026-12-24)
  const old = LIFE._in.fight;
  try {
    LIFE._in.fight = function* () {
      return { win: true };
    };
    g = T.run(Q, "용봉");
    g.next();
    r = g.next(0);
    assert(!r.done && r.value.ask.includes("결승"), r.value && r.value.ask);
    assert(!/선발전|예선/.test(r.value.ask));
    r = g.next(1);
    assert(r.done && r.value.result === "본선 기권");
    assert.equal(r.value.qualifiers.length, 4);
  } finally {
    LIFE._in.fight = old;
  }
});
test("예선 한 번 패배하면 즉시 탈락하고 본선 기록·보상 없음", () => {
  const P = hero(),
    money = P.wealth;
  const { r, calls } = simulated(P, "용봉", [true, false]);
  assert.equal(calls, 2);
  assert.equal(r.result, "예선 탈락");
  assert.equal(r.qualifiers.length, 2);
  assert(!r.enteredMain);
  assert.equal(P.wealth, money);
  assert(!P.ach.has("용봉지회 우승"));
});
test("네 단계 예선+32·16·8·4·2강 다섯 판을 실제 판정에 전달", () => {
  const P = hero(),
    { r, calls } = simulated(P, "용봉");
  assert.equal(calls, 9);
  assert.equal(r.qualifiers.length, 4);
  assert.deepEqual(
    r.matches.map((x) => x.round),
    [32, 16, 8, 4, 2],
  );
  assert.equal(r.result, "우승");
  assert.equal(r.place, 1);
  assert(P.ach.has("용봉지회 우승"));
  assert.equal(r.field.length, 31);
  for (const m of r.matches) assert(r.field.some((n) => n.name === m.opponent));
  assert.equal(new Set(r.matches.map((m) => m.opponent)).size, 5);
});
test("초청도 예선을 건너뛰지 않고 재접수로 보상을 중복 지급하지 않음", () => {
  const P = hero();
  const old = LIFE._in.fight;
  let calls = 0;
  try {
    LIFE._in.fight = function* () {
      calls++;
      return { win: true };
    };
    const r = finish(T.run(P, "용봉", { invited: true }));
    assert.equal(r.qualifiers.length, 4);
    const wealth = P.wealth;
    finish(T.run(P, "용봉"));
    assert.equal(calls, 9);
    assert.equal(P.wealth, wealth);
  } finally {
    LIFE._in.fight = old;
  }
});
test("NPC도 같은 본선 자격을 따르고 무명 31명은 절정 이상이거나 절정에 맞서는 일류 극 넷까지", () => {
  const P = hero(),
    bad = { id: "weak", name: "삼류", realm: 1, age: 24, alive: true };
  assert(!T.npcEligible(bad, "용봉"));
  const field = T.field(P, "용봉", [bad]);
  assert.equal(field.length, 31);
  assert(!field.includes(bad));
  for (const n of field) {
    assert(n.realm >= 4 || (n.realm === 3 && n.stage === 2)); // docs/design/world/v2-scale.md 4절
    assert(n.age >= 15 && n.age <= 29);
  }
  assert(field.filter((n) => n.realm === 3).length <= 4);
  assert(!field.some((n) => (n.realm || 0) > 5));
});
test("천하 무명 출전자를 임의의 현경으로 생성하지 않음", () => {
  const field = T.field(hero(6), "천하");
  assert(field.every((n) => n.realm >= 5 && n.realm <= 6));
});
test("부상이 깊어지면 다음 경기 전 출전을 멈추고 미출전 승리를 주지 않음", () => {
  const P = hero(),
    old = LIFE._in.fight;
  try {
    LIFE._in.fight = function* (p) {
      p.hurt = 2;
      return { win: true };
    };
    const r = finish(T.run(P, "용봉"));
    assert.equal(r.qualifiers.length, 1);
    assert.equal(r.result, "자격 미달");
    assert(!r.enteredMain);
  } finally {
    LIFE._in.fight = old;
  }
});
test("기존 v2 진입점도 삼류의 32강 진입을 차단", () => {
  const P = hero(1);
  const r = finish(V2.tournaments.yongbong(P, 8));
  assert.equal(r.result, "접수 불가");
  assert(!r.enteredMain);
});
test("v2 천하 출전은 실제 공통 예선으로 연결", () => {
  const P = hero(6),
    old = LIFE._in.fight;
  try {
    LIFE._in.fight = function* () {
      return { win: false };
    };
    const r = finish(V2.tournaments.tianxia(P, 8));
    assert.equal(r.result, "예선 탈락");
    assert.equal(r.qualifiers[0].stage, "지역 자격전");
  } finally {
    LIFE._in.fight = old;
  }
});
test('절정 기준만큼 강한 일류는 예외 자격을 얻고, 모자라면 못 얻는다',()=>{
 // 경지 한 칸의 격차를 키운 뒤로 무공 숙련만으로는 이 기준에 조금 못 미친다. 규칙의 경계만 본다
 const P=hero(3),old=T.power;try{T.power=()=>LIFE.BASEV[4];assert(T.eligibility(P,'용봉','main').ok);T.power=()=>LIFE.BASEV[4]-1;assert(!T.eligibility(P,'용봉','main').ok)}finally{T.power=old}
});
test('비무 살인은 우승과 입상 보상 없이 실격된다',()=>{const P=hero(),old=LIFE._in.fight;try{LIFE._in.fight=function*(p){p.deeds.비무살인=(p.deeds.비무살인||0)+1;return{win:true}};const r=finish(T.run(P,'용봉'));assert.equal(r.result,'실격');assert(!r.enteredMain);assert(!P.ach.has('용봉지회 우승'))}finally{LIFE._in.fight=old}});
test('1538년 실제 연간 계획이 천하 출전으로 연결되고 중복·전년도 이월을 막는다',()=>{
 const P=hero(6);P.year=1538;P.age=48;P.v2.setup=true;P.v2.planY=null;P.world.v2.fired.push({id:'tourney_1538',y:1538,s:2});
 LIFE.D.plan(P,()=>{},false,{cnt:{}});assert.equal(P.v2.queue.filter(q=>q.k==='tianxia').length,1);
 LIFE.D.plan(P,()=>{},false,{cnt:{}});assert.equal(P.v2.queue.filter(q=>q.k==='tianxia').length,1);
 P.year=1539;P.v2.planY=null;LIFE.D.plan(P,()=>{},false,{cnt:{}});assert(!P.v2.queue.some(q=>q.k==='tianxia'&&q.y===1538));
});
test('NPC도 진영·연령·포로 조건을 충족해야 본선 후보가 된다',()=>{
 const n={name:'검사',realm:5,age:24,alive:true,t:'중'};
 assert(T.npcEligible(n,'용봉'));assert(!T.npcEligible({...n,t:'사'},'용봉'));assert(T.npcEligible({...n,t:'사'},'천하'));
 assert(!T.npcEligible({...n,age:15},'천하'));assert(!T.npcEligible({...n,captive:{}},'용봉'));
});
test('v2의 이미 아는 포로를 건강한 새 선수로 복제하지 않는다',()=>{
 const P=hero(5),r=T.rules['천하'];let person,n; // 나이와 경지가 맞고 자리에 묶이지 않은 사람 하나를 만난다
 for(const p of V2_PEOPLE){const age=P.year-p.born;if(age<r.minAge||age>60||(p.died&&p.died<=P.year)||V2.realmAt(p,P.year)<5||FACTIONS.find(f=>f.id===p.fid)?.t!=='정')continue;const x=V2.meetV2(P,p,'아는 사람');if(T.npcEligible(x,'천하')){person=p;n=x;break}}
 assert(person);assert(V2.tournaments.pool(P,'천하').some(x=>x===n));n.captive={};
 assert(!V2.tournaments.pool(P,'천하').some(x=>x.v2id===person.id));
});

console.log("tournaments:", passed, "checks passed");
