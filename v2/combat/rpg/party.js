"use strict";
// Engine 3: party command queue, catalog pagination, consumable inventory and round resolution.
const RANKS_R = [
  "삼류",
  "이류",
  "일류",
  "절정",
  "초절정",
  "화경",
  "현경",
  "생사경",
];
const R = (id) => document.getElementById(id);
for (const id of ["r-rank", "r-rival"]) {
  R(id).innerHTML = RANKS_R.map(
    (n, i) => `<option value="${i}">${n}</option>`,
  ).join("");
  R(id).value = "2";
}
const ARTS_R = [
  ["매화일검", "검법", 7, 27, "cut", "쾌 · 짧은 선제 검격"],
  ["태산압정", "검법", 16, 43, "heavy", "중 · 방어를 무너뜨림"],
  ["회풍낙엽", "검법", 14, 25, "area", "주변 적을 함께 견제"],
  ["유운천회", "검법", 10, 30, "pierce", "변 · 방어의 옆을 찌름"],
  ["독고일선", "검법", 18, 40, "sure", "명중이 흔들리지 않는 검로"],
  ["태극검세", "검법", 13, 22, "counter", "수 · 검격 후 방어"],
  ["현음검", "검법", 12, 28, "slow", "한기 · 적의 순서를 늦춤"],
  ["장강연환검", "검법", 20, 19, "double", "쾌 · 두 번의 검격"],
  ["나한권", "권장", 6, 25, "cut", "짧은 권격"],
  ["금강장", "권장", 15, 39, "heavy", "중 · 호신을 누름"],
  ["백보신권", "권장", 17, 34, "range", "멀리 있는 적에게 닿음"],
  ["항마수", "권장", 13, 30, "demon", "마기의 호신에 강함"],
  ["분근착골수", "권장", 11, 23, "bind", "상대의 다음 공격 약화"],
  ["낙영장", "권장", 15, 24, "area", "여러 적의 공격선을 흔듦"],
  ["독사출동", "권장", 10, 19, "poison", "독을 남기는 지법"],
  ["탄지신통", "권장", 9, 27, "sure", "먼 곳을 정확히 겨눔"],
  ["유영보", "신법", 6, 0, "evade", "회피하고 거리를 바꿈"],
  ["천마군림보", "신법", 16, 0, "haste", "속도·회피 강화"],
  ["능파미보", "신법", 13, 0, "evade2", "협공을 끊는 회피"],
  ["천리추풍", "신법", 12, 0, "chase", "추격·도주 거리 크게 변화"],
  ["허상잔영", "신법", 18, 0, "doublebody", "다음 공격을 받는 잔영"],
  ["이형환위", "신법", 10, 0, "cover", "동료를 대신 엄호"],
  ["철판교", "신법", 7, 0, "economy", "기력을 아끼는 회피"],
  ["답설무흔", "신법", 11, 0, "quiet", "흔적을 지우며 퇴로 확보"],
  ["사력환보", "심법", 0, 0, "recover", "상대 병기를 흘리며 기력만 추스른다"],
  ["금강불괴", "심법", 15, 0, "guard", "세 합 동안 방어 강화"],
  ["심안관조", "심법", 9, 0, "read", "빈틈을 읽어 다음 초식 강화"],
  ["청심결", "심법", 8, 0, "cleanse", "한기·봉혈·독을 완화"],
  ["회천기공", "심법", 20, 0, "heal", "가벼운 외상 완화, 절단 복구 불가"],
  ["항마호신", "심법", 12, 0, "antidemon", "마공의 피해와 독기 억제"],
  ["혈기역행", "심법", 10, 0, "risk", "몸을 담보로 두 합 위력 강화"],
  [
    "응수절환",
    "심법",
    0,
    0,
    "deepbreath",
    "간격을 벌려 기력을 추스른다. 추격에 취약",
  ],
  ["집중돌격", "진법", 12, 30, "order", "아군 일행의 다음 초식 강화"],
  ["측면유인", "진법", 14, 24, "lure", "지형을 이용해 방어를 우회"],
  ["방진엄호", "진법", 10, 0, "partyguard", "아군 전체 방어"],
  ["급전기습", "진법", 16, 29, "raid", "예비 병력의 기습으로 사기 압박"],
].map((a, i) => ({
  id: i,
  name: a[0],
  school: a[1],
  cost: a[2],
  power: a[3],
  effect: a[4],
  description: a[5],
}));
const ITEMS_R = [
  { id: "qi", name: "소환단", text: "내공을 보충한다", count: 3 },
  {
    id: "wound",
    name: "금창약",
    text: "외상을 완화한다. 잃은 팔다리는 돌아오지 않는다",
    count: 2,
  },
  {
    id: "poison",
    name: "해독단",
    text: "중독을 풀고 독기를 억제한다",
    count: 2,
  },
  {
    id: "smoke",
    name: "연막탄",
    text: "적의 시야를 가려 퇴로를 연다",
    count: 2,
  },
  { id: "bleed", name: "지혈산", text: "출혈을 멈춘다", count: 2 },
  {
    id: "stamina",
    name: "회기환",
    text: "지친 몸의 기력을 보충한다",
    count: 2,
  },
  { id: "calm", name: "청심환", text: "봉혈·한기를 풀어낸다", count: 1 },
  { id: "guard", name: "호신부", text: "한 합 동료를 보호한다", count: 1 },
];
let expedition,
  activeR = 0,
  viewR = "root",
  pageR = 0,
  chosenR = null,
  ordersR = new Map(),
  busyR = false;
function logR(t) {
  const p = document.createElement("p");
  p.textContent = `제${expedition.round}합 · ${t}`;
  R("r-log").prepend(p);
  expedition.news.push(t);
}
function randomR() {
  expedition.random = (Math.imul(expedition.random, 214013) + 2531011) >>> 0;
  return ((expedition.random >>> 16) & 32767) / 32768;
}
function unitR(id, name, rank, side) {
  return {
    id,
    name,
    rank,
    side,
    reserveYears: [1, 10, 20, 40, 60, 110, 160, 260][rank],
    health: 100,
    qi: 100,
    st: 100,
    arm: 0,
    leg: false,
    speed: 20 + rank * 3,
    buffs: {},
    states: {},
    insight: 0,
    experience: 0,
  };
}
function freshR() {
  const cfg = Object.fromEntries(new FormData(R("r-config-form"))),
    rank = +cfg.rank,
    foe = +cfg.rival;
  expedition = {
    ...cfg,
    random: +cfg.seed || 1490,
    round: 1,
    finished: false,
    joined: false,
    news: [],
    target: 0,
    retreat: 0,
    distance: cfg.mission === "chase" ? 4 : cfg.mission === "escape" ? 1 : 0,
    forces: [1200, 1200],
    morale: [80, 80],
    awakened: false,
    party: [unitR("hero", "당신", rank, 1)],
    enemies: [unitR("chief", "흑풍도객", foe, 0)],
    inventory: ITEMS_R.map((x) => ({ ...x })),
  };
  if (["group", "melee", "war"].includes(cfg.mission))
    expedition.enemies.push(
      unitR("spear", "갈고리 창수", Math.max(0, foe - 1), 0),
      unitR("sword", "흑의검수", Math.max(0, foe - 1), 0),
    );
  if (["melee", "war"].includes(cfg.mission))
    expedition.party.push(
      unitR("friend", "서하림", rank, 1),
      unitR("healer", "약사 유연", Math.max(0, rank - 1), 1),
    );
  const p = expedition.party[0];
  if (cfg.body === "empty") {
    p.qi = 4;
    p.st = 8;
  }
  if (cfg.body === "arm") {
    p.arm = 1;
    p.health = 75;
  }
  if (cfg.body === "lost") {
    p.arm = 2;
    p.health = 70;
  }
  if (cfg.body === "leg") p.leg = true;
  activeR = 0;
  viewR = "root";
  pageR = 0;
  ordersR.clear();
  chosenR = null;
  busyR = false;
  R("r-log").replaceChildren();
  R("r-ending").hidden = true;
  R("r-search").value = "";
  R("r-category").innerHTML = [
    "전체",
    "검법",
    "권장",
    "신법",
    "심법",
    ...(["chief", "planner"].includes(cfg.role) &&
    ["melee", "war"].includes(cfg.mission)
      ? ["진법"]
      : []),
  ]
    .map((n) => `<option>${n}</option>`)
    .join("");
  logR(
    cfg.mission === "spar"
      ? "서로 예를 갖추었다. 일행은 곁에서 지켜보고 당신만 검을 든다."
      : cfg.mission === "war"
        ? "당신 곁의 일행이 진 앞에 섰다. 멀리서 양군의 북이 울린다."
        : "일행이 병기를 고쳐 쥐었다. 서로의 손이 닿을 자리를 살핀다.",
  );
  drawR();
}
function conditionR(u) {
  return u.health <= 0
    ? "쓰러짐"
    : u.health < 25
      ? "몸이 위태롭다"
      : u.health < 50
        ? "깊은 상처·거친 숨"
        : u.health < 100
          ? "옷자락에 검흔"
          : "자세가 온전하다";
}
function commandArtsR() {
  return (
    ["chief", "planner"].includes(expedition.role) &&
    ["melee", "war"].includes(expedition.mission)
  );
}
function libraryR() {
  const q = R("r-search").value.trim(),
    school = R("r-category").value;
  return ARTS_R.filter(
    (t) =>
      (t.school !== "진법" || commandArtsR()) &&
      (school === "전체" || school === t.school) &&
      (!q || t.name.includes(q) || t.description.includes(q)),
  );
}
function drawR() {
  document.body.dataset.mission = expedition.mission;
  const s = expedition,
    p = s.party[activeR] || s.party[0];
  if (s.enemies[s.target]?.health <= 0) {
    const next = s.enemies.findIndex((u) => u.health > 0);
    if (next >= 0) s.target = next;
  }
  R("r-location").textContent =
    s.mission === "war"
      ? "동관 전선 · 주변의 일행"
      : s.mission === "spar"
        ? "화산 산문 · 일대일 비무"
        : "섬서 산길";
  R("r-round").textContent = s.finished ? "전투 종료" : `제${s.round}합`;
  R("r-enemies").innerHTML = s.enemies
    .map(
      (u, i) =>
        `<button data-foe="${i}" class="${s.target === i ? "target" : ""}" ${u.health <= 0 || s.finished || busyR ? "disabled" : ""}><img src="../../../art/chars/${i === 0 ? "C14" : i === 1 ? "N08" : "C04"}.png" alt=""><span><strong>${u.name}</strong><small>${RANKS_R[u.rank]} · ${conditionR(u)}</small><small>${Object.keys(u.states).join(" · ")}${u.buffs.guard ? " · 방어 중" : ""}${u.buffs.evade ? " · 회피 태세" : ""}${u.arm === 2 ? " · 오른팔 상실" : ""}</small></span></button>`,
    )
    .join("");
  R("r-party").innerHTML = s.party
    .map(
      (u, i) =>
        `<button data-member="${i}" class="${i === activeR ? "active" : ""}" ${u.health <= 0 || s.finished || busyR ? "disabled" : ""}><img src="../../../art/chars/${i === 0 ? "P_m2_2_sect" : i === 1 ? "P_f1_2_sect" : "N04"}.png" alt=""><span><b>${u.name}</b><small>${RANKS_R[u.rank]} · ${conditionR(u)}</small><small>단전 ${u.reserveYears}년 · 내공 ${Math.round(u.qi)}% · 기력 ${Math.round(u.st)}%</small><small>${u.arm === 2 ? "오른팔 상실" : u.arm ? "오른팔 부상" : "양팔 온전"} · ${u.leg ? "다리 부상" : "보법 안정"}</small></span><span class="order">${ordersR.has(u.id) ? "명령: " + ordersR.get(u.id).name : i === activeR ? "명령을 기다림" : "대기"}</span></button>`,
    )
    .join("");
  R("r-front").hidden = !["war", "chase", "escape"].includes(s.mission);
  R("r-front").textContent =
    s.mission === "war"
      ? `원거리 전령 | 아군 ${s.forces[0]} · 사기 ${s.morale[0]} / 적군 ${s.forces[1]} · 사기 ${s.morale[1]}`
      : `${s.mission === "chase" ? "도망자" : "추격자"}와의 거리: ${s.distance <= 1 ? "검이 닿는다" : s.distance < 4 ? "몇 걸음 밖" : "기척이 멀어진다"}`;
  R("r-sentence").replaceChildren();
  s.news.slice(-3).forEach((t) => {
    const x = document.createElement("p");
    x.textContent = t;
    R("r-sentence").append(x);
  });
  R("r-warn").textContent = s.finished
    ? ""
    : s.party[0].health < 25
      ? "당신은 다음 큰 일격을 버티기 어렵다."
      : s.round === 2 &&
          ["group", "melee", "war", "chase", "escape"].includes(s.mission)
        ? "양쪽 산길에서 발소리가 가까워진다."
        : s.party[0].rank + 2 <= s.enemies[0].rank
          ? "두 경지의 벽. 정면 승부보다 퇴로를 살펴야 한다."
          : "";
  R("r-back").hidden = viewR === "root" || s.finished;
  R("r-catalog").hidden = !["arts", "bag"].includes(viewR);
  R("r-category").parentElement.hidden = viewR !== "arts";
  R("r-pagination").hidden = !["arts", "bag"].includes(viewR);
  R("r-prompt").textContent = s.finished
    ? "전투가 끝났습니다."
    : `${p.name} · ` +
      {
        root: "무엇을 할까?",
        arts: "초식을 고른다",
        bag: "물건을 고른다",
        stance: "몸을 지키거나 물러난다",
        target: "누구에게 쓸까?",
      }[viewR];
  let entries = [];
  if (viewR === "root")
    entries = [
      { key: "basic", name: "공격", text: "병기로 짧게 친다" },
      {
        key: "arts",
        name: "무공",
        text: `익힌 초식 ${ARTS_R.length - (commandArtsR() ? 0 : 4)}가지`,
      },
      { key: "bag", name: "소지품", text: "약·해독·지혈·연막" },
      { key: "stance", name: "방어·이탈", text: "받기·간격 확보·회피·도망" },
    ];
  if (viewR === "stance")
    entries = [
      { key: "guard", name: "방어", text: "받아 버티며 기력을 고른다" },
      {
        key: "breath",
        name: "간격 확보",
        text: "기력만 추스른다. 적에게 쫓길 위험",
      },
      { key: "evade", name: "회피", text: "협공과 공격선에서 벗어난다" },
      {
        key: "flee",
        name: "도망",
        text: s.mission === "spar" ? "비무를 그만둔다" : "일행의 퇴로를 찾는다",
      },
    ];
  if (viewR === "arts" || viewR === "bag") {
    const list =
      viewR === "arts"
        ? libraryR()
        : s.inventory.filter(
            (x) => !R("r-search").value || x.name.includes(R("r-search").value),
          );
    const pages = Math.max(1, Math.ceil(list.length / 4));
    pageR = Math.max(0, Math.min(pageR, pages - 1));
    entries = list
      .slice(pageR * 4, pageR * 4 + 4)
      .map((t) =>
        viewR === "arts"
          ? {
              key: "art-" + t.id,
              name: t.name,
              text: `${t.description} · 내공 ${t.cost}%`,
              disabled: p.qi < t.cost || (p.arm === 2 && t.effect === "heavy"),
            }
          : {
              key: "item-" + t.id,
              name: t.name + " ×" + t.count,
              text: t.text,
              disabled: t.count <= 0,
            },
      );
    R("r-page").textContent = `${pageR + 1} / ${pages} · ${list.length}가지`;
    R("r-prev").disabled = pageR === 0;
    R("r-next").disabled = pageR >= pages - 1;
  }
  if (viewR === "target") {
    const list = chosenR.side === "friend" ? s.party : s.enemies;
    entries = list.map((u, i) => ({
      key: "target-" + i,
      name: u.name,
      text: conditionR(u),
      disabled: u.health <= 0,
    }));
  }
  R("r-command").innerHTML = entries
    .map(
      (x) =>
        `<button data-act="${x.key}" ${s.finished || busyR || x.disabled ? "disabled" : ""}><b>${x.name}</b><small>${x.text}</small></button>`,
    )
    .join("");
  R("r-feedback").textContent = s.finished
    ? "전투의 결과가 아래에 남았습니다."
    : busyR
      ? "일행의 명령을 함께 실행합니다."
      : viewR === "arts"
        ? "이름을 찾거나 갈래를 고르세요. 오른팔을 잃은 몸으로 무거운 초식을 펼칠 수는 없습니다."
        : viewR === "bag"
          ? "물건 수량은 실제로 줄어듭니다. 금창약도 잃은 팔을 되돌리지 못합니다."
          : "각자의 명령을 정하면 일행이 한 합을 함께 움직입니다.";
}
function inputR(key) {
  if (expedition.finished || busyR) return;
  if (["arts", "bag", "stance"].includes(key)) {
    viewR = key;
    pageR = 0;
    R("r-search").value = "";
    drawR();
    return;
  }
  const actor = expedition.party[activeR];
  if (key === "basic") {
    chosenR = { kind: "basic", name: "기본 공격", side: "foe" };
    targetR();
    return;
  }
  if (key.startsWith("art-")) {
    const art = ARTS_R[+key.slice(4)];
    if (actor.qi < art.cost) return;
    chosenR = {
      kind: "art",
      art,
      name: art.name,
      side: art.power ? "foe" : "friend",
    };
    if (
      [
        "area",
        "recover",
        "guard",
        "read",
        "cleanse",
        "risk",
        "deepbreath",
        "evade",
        "evade2",
        "haste",
        "chase",
        "quiet",
        "economy",
        "doublebody",
        "antidemon",
        "partyguard",
        "order",
        "raid",
      ].includes(art.effect)
    ) {
      chosenR.target = activeR;
      assignR(chosenR);
    } else targetR();
    return;
  }
  if (key.startsWith("item-")) {
    const item = expedition.inventory.find((t) => t.id === key.slice(5));
    if (!item || item.count <= 0) return;
    chosenR = { kind: "item", item: item.id, name: item.name, side: "friend" };
    if (item.id === "smoke") {
      chosenR.target = activeR;
      assignR(chosenR);
    } else targetR();
    return;
  }
  if (key.startsWith("target-")) {
    chosenR.target = +key.slice(7);
    assignR(chosenR);
    return;
  }
  if (["guard", "breath", "evade", "flee"].includes(key))
    assignR({
      kind: key,
      name: { guard: "방어", breath: "간격 확보", evade: "회피", flee: "도망" }[
        key
      ],
      target: activeR,
    });
}
function targetR() {
  if (
    chosenR.side === "foe" &&
    expedition.enemies[expedition.target]?.health > 0
  ) {
    chosenR.target = expedition.target;
    assignR(chosenR);
    return;
  }
  const targets =
    chosenR.side === "friend" ? expedition.party : expedition.enemies;
  if (targets.filter((t) => t.health > 0).length === 1) {
    chosenR.target = targets.findIndex((t) => t.health > 0);
    assignR(chosenR);
  } else {
    viewR = "target";
    drawR();
  }
}
function assignR(order) {
  ordersR.set(expedition.party[activeR].id, { ...order });
  const next = expedition.party.findIndex(
    (u) => u.health > 0 && !ordersR.has(u.id),
  );
  if (next < 0) {
    roundR();
    return;
  }
  activeR = next;
  viewR = "root";
  chosenR = null;
  drawR();
}
function damageR(from, to, amount, effect) {
  const s = expedition;
  let value =
    amount *
    Math.pow(4.6 + Math.max(from.rank, to.rank) * 0.4, from.rank - to.rank) *
    Math.pow(from.reserveYears / to.reserveYears, 0.12) *
    (from.id === "hero" ? 1 + Number(s.step) * 0.12 : 1);
  value *= from.arm === 2 ? 0.45 : from.arm ? 0.75 : 1;
  value *= from.st < 8 ? 0.45 : 1;
  if (from.buffs.read) {
    value *= 1.5;
    from.buffs.read = 0;
  }
  if (from.buffs.risk) value *= 1.6;
  if (from.buffs.order) value *= 1.25;
  if (s.awakened && from.id === "hero") value *= 1.3;
  if (to.buffs.guard) value *= effect === "heavy" ? 0.7 : 0.32;
  if (to.states.bind) value *= 1.2;
  if (from.id === "hero") {
    if (s.opening === "secret" && s.round === 1) value *= 5;
    if (s.will === "risk") value *= 1.4;
    if (s.will === "mutual") value *= 2;
    if (s.will === "flare") value *= s.round <= 4 ? 2.6 : 0.5;
  }
  if (effect === "demon" && to.id === "chief") value *= 1.8;
  if (effect === "pierce" && to.buffs.guard) value *= 1.7;
  if (to.buffs.antidemon && from.side === 0) value *= 0.7;
  if (to.buffs.evade && effect !== "sure" && randomR() < 0.6) {
    logR(`${to.name}이 초식의 끝을 비껴냈다.`);
    return;
  }
  if (to.buffs.doublebody) {
    to.buffs.doublebody = 0;
    logR(`${to.name}의 잔영이 공격을 대신 받았다.`);
    return;
  }
  value = Math.min(105, Math.max(0, value - 5));
  if (value < 1) {
    logR(`${to.name}의 호신을 뚫지 못했다.`);
    return;
  }
  to.health = Math.max(0, to.health - value);
  if (
    from.id === "hero" &&
    s.opening === "secret" &&
    s.round === 1 &&
    !s.ambushed
  ) {
    s.ambushed = true;
    to.stagger = true;
    logR("숨겨 둔 첫 초식이 호신의 빈틈을 찔렀다.");
  }
  from.experience += 4;
  logR(
    `${from.name}의 초식이 ${to.name}에게 닿았다${to.buffs.guard ? " · 받아낸 병기가 밀렸다" : ""}.`,
  );
  if (effect === "poison" || (from.id === "hero" && s.opening === "poison")) {
    to.states.poison = 4;
    logR("독기가 상처를 타고 퍼진다.");
  }
  if (effect === "slow") to.states.chill = 3;
  if (effect === "bind") to.states.bind = 2;
  if (s.mission !== "spar" && to.exposed && value > 21) {
    if (!to.arm) {
      to.arm = 1;
      logR(`${to.name}의 오른팔 깊은 상처. 같은 자세로 받으면 절단 위험.`);
    } else if (to.arm === 1) {
      to.arm = 2;
      logR(`${to.name}의 오른팔 절단. 무거운 양손 초식을 쓸 수 없다.`);
    }
  }
  if (s.mission !== "spar" && effect === "slow" && value > 20) to.leg = true;
  if (to.health <= 0 && s.mission === "war" && !to.casualtyRecorded) {
    to.casualtyRecorded = true;
    const side = to.side ? 0 : 1;
    s.morale[side] = Math.max(0, s.morale[side] - 28);
    s.forces[side] = Math.max(0, s.forces[side] - 90);
    logR(`${to.name} 격파. ${to.side ? "아군" : "적군"} 선봉의 사기가 꺾였다.`);
  }
  if (from.id === "hero" && s.will === "mutual") {
    from.health = Math.max(0, from.health - 7);
    logR("동귀어진의 대가로 내상이 쌓인다.");
  }
}
function enactR(actor, order) {
  const s = expedition;
  if (actor.health <= 0 || s.finished) return;
  if (order.kind === "flee") {
    if (s.mission === "spar") {
      endR(
        "비무를 그만두었다",
        "일행이 보는 앞에서 예를 갖추고 검을 거두었다.",
      );
      return;
    }
    s.retreat += actor.leg ? 1 : 2;
    if (s.retreat >= 3 || s.opening === "pass") {
      endR("도주 성공", "일행의 엄호와 열린 퇴로로 몸을 뺐다.");
      return;
    }
    logR("퇴로를 찾았지만 아직 적의 검이 닿는다. 엄호나 연막이 필요하다.");
    return;
  }
  if (order.kind === "guard") {
    actor.buffs.guard = 2;
    actor.st = Math.min(100, actor.st + 16);
    actor.insight++;
    logR(`${actor.name}이 병기를 세워 몸을 지킨다.`);
    return;
  }
  if (order.kind === "breath") {
    actor.st = Math.min(100, actor.st + 18);
    actor.exposed = true;
    logR(
      `${actor.name}이 병기를 흘리며 간격을 벌린다. 기력만 추스르고 내력과 상처는 그대로 남는다.`,
    );
    return;
  }
  if (order.kind === "evade") {
    if (actor.st < 8) {
      logR(`${actor.name}의 다리에 힘이 없다.`);
      return;
    }
    actor.st -= 8;
    actor.buffs.evade = 2;
    actor.insight++;
    if (actor.side && s.mission === "chase")
      s.distance = Math.max(0, s.distance - (actor.leg ? 1 : 2));
    if (actor.side && s.mission === "escape") s.distance += actor.leg ? 1 : 2;
    logR(`${actor.name}이 공격선을 벗어났다.`);
    return;
  }
  if (order.kind === "item") {
    const item = s.inventory.find((i) => i.id === order.item),
      to = s.party[order.target];
    if (!item || !item.count || !to || to.health <= 0) {
      logR("물건이 없거나 사용할 대상이 더는 싸울 수 없다.");
      return;
    }
    item.count--;
    logR(`${actor.name}이 ${to.name}에게 ${item.name}을 썼다.`);
    if (item.id === "qi") to.qi = Math.min(100, to.qi + 38);
    if (item.id === "wound") to.health = Math.min(100, to.health + 23);
    if (item.id === "poison") delete to.states.poison;
    if (item.id === "smoke") {
      s.retreat += 3;
      s.distance += s.mission === "chase" ? -1 : 2;
      logR("연막이 시야를 가렸다. 퇴로가 열렸다.");
    }
    if (item.id === "stamina") to.st = Math.min(100, to.st + 45);
    if (item.id === "bleed") delete to.states.bleed;
    if (item.id === "calm") {
      delete to.states.chill;
      delete to.states.bind;
    }
    if (item.id === "guard") to.buffs.guard = 2;
    return;
  }
  const art =
    order.kind === "art"
      ? order.art
      : { name: "짧은 검격", cost: 3, power: 23, effect: "cut" };
  if (actor.qi < art.cost || (actor.arm === 2 && art.effect === "heavy")) {
    logR(`${actor.name}은 준비한 초식을 펼칠 수 없었다.`);
    return;
  }
  actor.qi -= art.cost;
  actor.st = Math.max(0, actor.st - (art.power ? 9 : 3));
  actor.exposed = art.effect === "heavy";
  const selfBuff = (key) => {
    actor.buffs[key] = 3;
    logR(
      `${actor.name}의 ${art.name}. ${art.description || "기운이 몸에 머문다"}.`,
    );
  };
  if (art.effect === "economy") {
    actor.buffs.evade = 2;
    actor.st = Math.min(100, actor.st + 15);
    logR(`${actor.name}이 철판교로 몸을 낮추며 기력을 아꼈다.`);
    return;
  }
  if (art.effect === "recover" || art.effect === "deepbreath") {
    actor.st = Math.min(100, actor.st + 23);
    actor.exposed = art.effect === "deepbreath";
    logR(`${actor.name}이 호흡을 되찾았다. 부상은 그대로다.`);
    return;
  }
  if (
    ["guard", "read", "risk", "antidemon", "doublebody"].includes(art.effect)
  ) {
    if (art.effect === "risk") actor.health = Math.max(1, actor.health - 10);
    selfBuff(art.effect);
    return;
  }
  if (["evade", "evade2", "haste", "chase", "quiet"].includes(art.effect)) {
    actor.buffs.evade = 3;
    if (art.effect === "evade2")
      s.party.filter((u) => u.health > 0).forEach((u) => (u.buffs.evade = 2));
    if (art.effect === "quiet") {
      s.retreat += 2;
      s.hiddenTrail = true;
    }
    if (art.effect === "haste") actor.buffs.haste = 3;
    const d = art.effect === "chase" ? 3 : 2;
    if (s.mission === "chase")
      s.distance = Math.max(0, s.distance - (actor.leg ? 1 : d));
    else if (s.mission === "escape") s.distance += actor.leg ? 1 : d;
    else s.retreat++;
    logR(
      `${actor.name}의 ${art.name}. 공격선이 어긋나고 움직일 자리가 생겼다.`,
    );
    return;
  }
  if (art.effect === "partyguard") {
    s.party.filter((u) => u.health > 0).forEach((u) => (u.buffs.guard = 3));
    s.morale[0] = Math.min(100, s.morale[0] + 6);
    logR("방진엄호가 일행과 선봉의 대열을 지켰다.");
    return;
  }
  if (art.effect === "cleanse") {
    delete actor.states.poison;
    delete actor.states.bind;
    delete actor.states.chill;
    logR("기맥을 고르게 돌려 독과 한기를 밀어냈다.");
    return;
  }
  if (art.effect === "heal" || art.effect === "cover") {
    const to = s.party[order.target];
    if (to?.health > 0) {
      if (art.effect === "heal") to.health = Math.min(100, to.health + 20);
      else to.buffs.guard = 3;
      logR(`${actor.name}이 ${to.name}을 돌본다. 잃은 팔은 돌아오지 않는다.`);
    }
    return;
  }
  if (
    s.mission === "chase" &&
    s.distance > 1 &&
    art.effect !== "range" &&
    art.effect !== "sure"
  ) {
    logR(`${art.name}이 닿기에는 아직 멀다.`);
    return;
  }
  let to =
    s.enemies[order.target]?.health > 0
      ? s.enemies[order.target]
      : s.enemies.find((u) => u.health > 0);
  if (!to) return;
  if (art.effect === "lure") {
    to.buffs.guard = 0;
    to.states.bind = 2;
    if (s.mission === "war" && s.role === "planner")
      s.morale[1] = Math.max(0, s.morale[1] - 5);
    logR("측면유인이 방어 태세를 벗겨 내고 진형의 옆을 열었다.");
  }
  if (art.effect === "order")
    s.party.filter((u) => u.health > 0).forEach((u) => (u.buffs.order = 3));
  if (art.effect === "raid" && s.mission === "war") {
    s.morale[1] = Math.max(0, s.morale[1] - 8);
    logR("예비대의 급전기습이 적의 뒤를 흔들었다.");
  }
  let victims =
    art.effect === "area" ? s.enemies.filter((u) => u.health > 0) : [to];
  victims.forEach((target) => damageR(actor, target, art.power, art.effect));
  if (art.effect === "double" && to.health > 0)
    damageR(actor, to, art.power * 0.8, art.effect);
  if (art.effect === "counter") actor.buffs.guard = 2;
}
async function roundR() {
  busyR = true;
  viewR = "root";
  drawR();
  await new Promise((r) => setTimeout(r, 120));
  const s = expedition;
  s.news = [];
  s.enemies.forEach((u) => (u.exposed = s.round % 3 === 0));
  const actions = s.party
    .filter((u) => u.health > 0)
    .map((u) => ({ actor: u, order: ordersR.get(u.id) }));
  const enemies =
    s.opening === "pass"
      ? s.enemies.filter((u) => u.health > 0).slice(0, 1)
      : s.enemies.filter((u) => u.health > 0).slice(0, 3);
  enemies.forEach((u, i) =>
    actions.push({
      actor: u,
      order: {
        kind:
          u.qi < 9
            ? "breath"
            : s.round % 4 === 2 && i === 0
              ? "guard"
              : s.round % 4 === 0 && i === 0
                ? "evade"
                : "enemy",
        name: "敵",
        target: i % Math.max(1, s.party.filter((p) => p.health > 0).length),
        power: s.round % 3 === 0 ? 33 : 24,
      },
    }),
  );
  actions.sort(
    (a, b) =>
      (s.opening === "secret" && s.round === 1 && b.actor.id === "hero"
        ? 1000
        : 0) +
      b.actor.speed *
        (b.actor.buffs.haste ? 1.6 : 1) *
        (b.actor.states.chill ? 0.6 : 1) -
      ((s.opening === "secret" && s.round === 1 && a.actor.id === "hero"
        ? 1000
        : 0) +
        a.actor.speed *
          (a.actor.buffs.haste ? 1.6 : 1) *
          (a.actor.states.chill ? 0.6 : 1)),
  );
  for (const x of actions) {
    if (s.finished || x.actor.health <= 0) continue;
    if (x.actor.stagger) {
      x.actor.stagger = false;
      logR(`${x.actor.name}의 첫 대응이 암습에 끊겼다.`);
      continue;
    }
    if (x.order?.kind === "enemy") {
      if (s.mission === "chase" && x.actor.id === "chief" && s.distance > 1) {
        if (s.hiddenTrail) {
          s.hiddenTrail = false;
          logR("답설무흔의 기척에 도망자가 다음 방향을 읽지 못했다.");
        } else s.distance++;
        logR(`${x.actor.name}이 달아나며 거리를 벌린다.`);
        continue;
      }
      if (s.mission === "escape" && s.distance > 3) {
        logR(`${x.actor.name}의 검격이 벌어진 거리 밖을 스쳤다.`);
        continue;
      }
      const live = s.party.filter((u) => u.health > 0);
      let t = live[x.order.target % live.length];
      if (
        s.role === "soldier" &&
        t?.id === "hero" &&
        live.length > 1 &&
        s.round % 2 === 0
      )
        t = live[1];
      if (t) {
        x.actor.qi = Math.max(0, x.actor.qi - 8);
        x.actor.st = Math.max(0, x.actor.st - 7);
        damageR(
          x.actor,
          t,
          x.order.power,
          x.order.power > 30 ? "heavy" : "cut",
        );
      }
    } else if (x.order) enactR(x.actor, x.order);
  }
  for (const u of [...s.party, ...s.enemies]) {
    if (u.health <= 0) continue;
    if (u.states.poison) {
      u.health = Math.max(0, u.health - 6);
      u.qi = Math.max(0, u.qi - 7);
      logR(`${u.name}의 독기가 호흡을 끊는다.`);
    }
    for (const map of [u.states, u.buffs])
      for (const key of Object.keys(map)) {
        map[key]--;
        if (map[key] <= 0) delete map[key];
      }
    u.exposed = false;
  }
  if (s.will === "flare" && s.round > 4) {
    s.party[0].health = Math.max(0, s.party[0].health - 12);
    logR("회광반조의 불꽃이 기맥을 태운다.");
  }
  if (s.mission === "escape") s.distance = Math.max(0, s.distance - 1);
  const hero = s.party[0];
  if (!s.awakened && s.round >= 4 && hero.insight >= 2 && hero.health < 80) {
    s.awakened = true;
    hero.experience += 20;
    logR(
      "받아낸 검과 비켜낸 발이 이어졌다. 간파의 깨달음으로 초식이 깊어졌다. 상처는 남는다.",
    );
  }
  finishCheckR();
  if (!s.finished) {
    s.round++;
    if (
      s.round === 3 &&
      !s.joined &&
      ["group", "melee", "war", "chase", "escape"].includes(s.mission)
    ) {
      s.joined = true;
      s.enemies.push(unitR("arrival", "난입한 혈도객", s.enemies[0].rank, 0));
      s.party.push(unitR("rescuer", "백의검수", hero.rank, 1));
      logR(
        "혈도객 난입. 백의검수가 합류했다. 다음 합부터 일행 명령에 참가한다.",
      );
    }
    if (s.mission === "war") {
      s.forces = s.forces.map((n) => Math.max(0, n - 21));
      logR(
        `원거리 전령: 아군 ${s.forces[0]}명, 적군 ${s.forces[1]}명. 당신 주변 밖에서도 교전 중이다.`,
      );
    }
    if (s.round > 22) endR("교전 종료", "긴 대치 끝에 양측이 병력을 거두었다.");
  }
  ordersR.clear();
  activeR = Math.max(
    0,
    s.party.findIndex((u) => u.health > 0),
  );
  busyR = false;
  drawR();
}
function finishCheckR() {
  const s = expedition,
    h = s.party[0];
  if (s.mission === "war")
    for (const unit of [...s.party, ...s.enemies])
      if (unit.health <= 0 && !unit.casualtyRecorded) {
        unit.casualtyRecorded = true;
        const side = unit.side ? 0 : 1;
        s.morale[side] = Math.max(0, s.morale[side] - 28);
        s.forces[side] = Math.max(0, s.forces[side] - 90);
        logR(`${unit.name}의 쓰러짐이 전해져 그쪽 선봉의 사기가 꺾였다.`);
      }
  if (h.health <= 0)
    return endR(
      s.mission === "spar" ? "패 · 제압" : "대패",
      "당신이 더는 전투를 이어갈 수 없었다.",
    );
  if (s.mission === "escape" && s.distance >= 6)
    return endR("도주 성공", "일행이 적의 기척 밖으로 벗어났다.");
  if (s.mission === "chase" && s.enemies[0].health <= 0)
    return endR("추격 성공", "도망자가 퇴로에 닿기 전에 제압했다.");
  if (s.mission === "chase" && s.distance >= 8)
    return endR("추격 실패", "도망자의 흔적을 놓쳤다.");
  if (s.mission === "escape" && s.enemies.every((u) => u.health <= 0))
    return endR("도주 성공", "추격자들이 쓰러져 일행의 퇴로가 완전히 열렸다.");
  if (s.enemies.every((u) => u.health <= 0))
    return endR(
      h.health > 65 ? "대승" : h.health > 30 ? "승" : "신승",
      "일행이 적의 전투 능력을 모두 꺾었다.",
    );
  if (s.mission === "war") {
    if (s.morale[1] <= 0)
      return endR("전장 승리", "고수 대결의 승리가 적 전선의 붕괴로 이어졌다.");
    if (s.morale[0] <= 0)
      return endR("전장 패배", "아군 전선이 먼저 무너졌다.");
  }
}
function endR(title, why) {
  if (expedition.finished) return;
  expedition.finished = true;
  const h = expedition.party[0];
  if (expedition.will === "flare" && h.health > 0) {
    h.qi = Math.floor(h.qi / 2);
    h.st = Math.max(0, h.st - 30);
    h.health = Math.max(1, h.health - 20);
  }
  R("r-ending").hidden = false;
  R("r-ending").innerHTML =
    `<h2>${title}</h2><p>${why}</p>${expedition.will === "flare" ? "<p>회광반조로 기맥과 내공이 손상됐다. 두 계절 요양이 필요하다.</p>" : ""}<p>경험 ${h.experience} · ${expedition.awakened ? "간파의 깨달음" : "일행의 공방을 기억"} · ${h.arm === 2 ? "오른팔 상실 지속" : h.arm ? "오른팔 부상 지속" : "양팔 온전"}</p><p>다음 계절: ${h.health <= 0 ? (expedition.mission === "spar" ? "휴식 후 수련" : "전사 / 생애 종료") : h.arm === 2 ? "두 계절 요양과 왼손 수련" : h.arm || h.leg ? "한 계절 요양" : "소모 회복과 다음 일정"}.</p><button id="r-again">같은 일행으로 다시</button>`;
  R("r-again").onclick = freshR;
}
R("r-command").onclick = (e) => {
  const b = e.target.closest("[data-act]");
  if (b && !b.disabled) inputR(b.dataset.act);
};
R("r-back").onclick = () => {
  viewR = "root";
  chosenR = null;
  drawR();
};
R("r-party").onclick = (e) => {
  const b = e.target.closest("[data-member]");
  if (b && !busyR && !expedition.finished) {
    activeR = +b.dataset.member;
    viewR = "root";
    drawR();
  }
};
R("r-enemies").onclick = (e) => {
  const b = e.target.closest("[data-foe]");
  if (b && !busyR && !expedition.finished) {
    expedition.target = +b.dataset.foe;
    drawR();
  }
};
R("r-category").onchange = () => {
  pageR = 0;
  drawR();
};
R("r-search").oninput = () => {
  pageR = 0;
  drawR();
};
R("r-prev").onclick = () => {
  pageR--;
  drawR();
};
R("r-next").onclick = () => {
  pageR++;
  drawR();
};
R("r-setup").onclick = () => {
  if (!busyR) R("r-config").showModal();
};
R("r-close").onclick = () => R("r-config").close();
R("r-config-form").onsubmit = (e) => {
  e.preventDefault();
  if (!busyR) {
    freshR();
    R("r-config").close();
  }
};
document.addEventListener("keydown", (e) => {
  if (R("r-config").open || /INPUT|SELECT/.test(e.target.tagName) || e.repeat)
    return;
  if (["ArrowUp", "ArrowDown"].includes(e.key)) {
    e.preventDefault();
    const available = [...R("r-command").querySelectorAll("button")].filter(button => !button.disabled);
    if (available.length) {
      const at = available.indexOf(document.activeElement);
      const step = e.key === "ArrowDown" ? 1 : -1;
      available[(at + step + available.length) % available.length].focus();
    }
    return;
  }
  if (e.key === "Escape") {
    viewR = "root";
    drawR();
  }
  if (/^[1-4]$/.test(e.key))
    R("r-command").querySelectorAll("button")[+e.key - 1]?.click();
});
freshR();
