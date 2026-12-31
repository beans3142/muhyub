"use strict";
// Engine 6: separately written event dispatcher; ranks, recovery, inventory and policy share one state.
const hybridMount = document.getElementById("hybrid");
const H_REALM = [
  "삼류",
  "이류",
  "일류",
  "절정",
  "초절정",
  "화경",
  "현경",
  "생사경",
];
const H_MOVES = {
  wind: {
    name: "청풍검결",
    kind: "외공",
    tag: "쾌",
    force: 19,
    inner: 0,
    windup: 7,
    rest: 4,
    detail: "짧게 닿는 선제 검격",
  },
  heaven: {
    name: "천마군림보",
    kind: "마기",
    tag: "변",
    force: 0,
    inner: 16,
    windup: 8,
    rest: 13,
    detail: "회피·속도 2랭크 상승",
  },
  exorcism: {
    name: "항마진언",
    kind: "정기",
    tag: "묘",
    force: 27,
    inner: 12,
    windup: 8,
    rest: 6,
    detail: "항마 상성과 마공 봉쇄",
  },
  mountain: {
    name: "태산압정",
    kind: "강양",
    tag: "중",
    force: 41,
    inner: 15,
    windup: 10,
    rest: 7,
    detail: "방어를 누르는 무거운 일격",
  },
  phantom: {
    name: "허상분신",
    kind: "외공",
    tag: "변",
    force: 0,
    inner: 18,
    windup: 9,
    rest: 14,
    detail: "몸의 기운으로 대타 허상 생성",
  },
  golden: {
    name: "금강호신",
    kind: "강양",
    tag: "수",
    force: 0,
    inner: 12,
    windup: 8,
    rest: 10,
    detail: "방어 2랭크 상승",
  },
  venom: {
    name: "독사출동",
    kind: "독성",
    tag: "묘",
    force: 18,
    inner: 10,
    windup: 8,
    rest: 6,
    detail: "검흔을 타고 중독",
  },
  return: {
    name: "함흉발배",
    kind: "정기",
    tag: "식",
    force: 0,
    inner: 0,
    windup: 10,
    rest: 8,
    detail: "힘을 흘려 기력만 추스른다",
  },
};
const H_METHOD = {
  swift: { name: "속공", force: 0.7, delay: 0.55, cost: 1.5 },
  plain: { name: "평상", force: 1, delay: 1, cost: 1 },
  strong: { name: "강공", force: 1.6, delay: 1.6, cost: 1.5 },
};
let hybridState,
  hybridScreen = "main",
  hybridForm = null,
  hybridTarget = 1,
  hybridAuto = false,
  hybridTimer = null,
  hybridVersion = 0,
  hybridPointerStop = false;
const hGet = (id) => document.getElementById(id);
function hStructure() {
  hybridMount.innerHTML = `<header class="h-header"><a href="../">← 여섯 전투</a><h1>강호 통합</h1><button id="h-prepare">대결 설정</button></header><div class="h-layout"><aside class="h-sheet" id="h-self"></aside><main class="h-scene"><div class="h-scene-art" aria-hidden="true"></div><div class="h-place"><span id="h-place"></span><span id="h-turn"></span></div><section id="h-enemy" class="h-enemy"></section><div id="h-targets" class="h-targets"></div><div class="h-order" id="h-order"></div><article id="h-text" class="h-text" aria-live="polite"></article><div id="h-notice" class="h-notice" hidden></div><div class="h-command-head"><span id="h-prompt"></span><button id="h-back" hidden>← 돌아가기</button></div><section id="h-options" class="h-actions"></section><p id="h-feedback" class="h-feedback"></p><section id="h-ending" class="h-ending" hidden></section><details class="h-record"><summary>강호의 공방</summary><ol id="h-log"></ol></details></main></div><dialog id="h-settings"><h2>싸움을 시작할 처지</h2><form id="h-form"><div class="h-settings"><label>전투<select name="mode">${[
    ["spar", "비무"],
    ["death", "생사결"],
    ["group", "협공"],
    ["melee", "난전"],
    ["war", "세력전 · 양군 1200"],
    ["chase", "추격"],
    ["escape", "도주"],
  ]
    .map(([v, t]) => `<option value="${v}">${t}</option>`)
    .join(
      "",
    )}</select></label><label>역할<select name="role"><option value="hero">무인</option><option value="soldier">병사</option><option value="leader">지휘관</option><option value="strategist">군사</option></select></label><label>내 경지<select name="realm">${H_REALM.map((r, i) => `<option value="${i}" ${i === 2 ? "selected" : ""}>${r}</option>`).join("")}</select></label><label>단계<select name="stage"><option value="0">초입</option><option value="1" selected>완숙</option><option value="2">극</option></select></label><label>적 경지<select name="enemy">${H_REALM.map((r, i) => `<option value="${i}" ${i === 2 ? "selected" : ""}>${r}</option>`).join("")}</select></label><label>상대 호신<select name="aura"><option>마기</option><option>정기</option><option>강양</option><option>음한</option><option>외공</option></select></label><label>결단<select name="vow"><option value="normal">평상</option><option value="careful">신중</option><option value="risk">사생결단</option><option value="mutual">동귀어진</option><option value="flare">회광반조</option></select></label><label>준비<select name="prepared"><option value="none">정면</option><option value="ambush">암습</option><option value="poison">독</option><option value="pass">좁은 지형</option></select></label><label>몸 상태<select name="body"><option value="healthy">온전함</option><option value="empty">내공·기력 소진</option><option value="arm">오른팔 부상</option><option value="lost">오른팔 상실</option><option value="leg">다리 부상</option></select></label><label>대결 순서<input name="seed" type="number" min="1" value="1490"></label></div><h3>실전에 들고 갈 초식 네 가지</h3><div class="h-loadout">${[
    "wind",
    "heaven",
    "exorcism",
    "mountain",
  ]
    .map(
      (v, i) =>
        `<label>${i + 1}번째 초식<select name="slot${i}">${Object.entries(
          H_MOVES,
        )
          .map(
            ([id, m]) =>
              `<option value="${id}" ${id === v ? "selected" : ""}>${m.name} · ${m.detail}</option>`,
          )
          .join("")}</select></label>`,
    )
    .join(
      "",
    )}</div><div class="h-buttons"><button type="submit">이 처지로 시작</button><button type="button" id="h-cancel">돌아가기</button></div></form><p>초식의 효과·속강·회복 시점을 함께 운용합니다. 직접 조작하거나 방침에 맡길 수 있으며, 중요한 변화에는 자동이 멈춥니다.</p></dialog>`;
}
function hEntity(id, name, realm, team, time, aura) {
  return {
    id,
    name,
    realm,
    team,
    time,
    aura,
    qiDepth: [1, 10, 20, 40, 60, 110, 160, 260][realm],
    health: 100,
    qi: 100,
    energy: 100,
    arm: 0,
    leg: false,
    attack: 0,
    defense: 0,
    speed: 0,
    evasion: 0,
    sealed: 0,
    poison: 0,
    guard: false,
    dodge: 0,
    dummy: 0,
    cooldowns: {},
    last: "",
    chain: 0,
    experience: 0,
  };
}
function hRecord(t) {
  const s = hybridState;
  s.current.push(t);
  const li = document.createElement("li");
  const small = document.createElement("small");
  small.textContent = `제${s.turn + 1}합 · 호흡 ${s.clock.toFixed(1)}`;
  li.append(small, document.createTextNode(t));
  hGet("h-log").prepend(li);
}
function hRandom() {
  hybridState.seed = (hybridState.seed + 0x6d2b79f5) | 0;
  let z = hybridState.seed;
  z = Math.imul(z ^ (z >>> 15), z | 1);
  z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
  return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
}
function hStart() {
  clearTimeout(hybridTimer);
  hybridVersion++;
  hybridAuto = false;
  hybridScreen = "main";
  hybridForm = null;
  hybridTarget = 1;
  const c = Object.fromEntries(new FormData(hGet("h-form"))),
    r = +c.realm,
    e = +c.enemy;
  hybridState = {
    ...c,
    seed: +c.seed || 1490,
    clock: 0,
    turn: 0,
    done: false,
    joined: false,
    current: [],
    notice: "",
    warned: new Set(),
    observed: new Set(),
    insight: 0,
    awakened: false,
    policy: "balanced",
    gap: c.mode === "chase" ? 4 : c.mode === "escape" ? 1 : 0,
    retreat: 0,
    army: [1200, 1200],
    morale: [80, 80],
    nextReport: 6,
    actors: [
      hEntity("you", "당신", r, 1, 0, "정기"),
      hEntity("enemy", "흑풍도객", e, 0, 6, c.aura),
    ],
    bag: [
      { id: "qi", name: "소환단", count: 3, help: "내공을 보충한다" },
      {
        id: "wound",
        name: "금창약",
        count: 2,
        help: "외상을 완화한다. 절단은 복구하지 못한다",
      },
      { id: "poison", name: "해독단", count: 2, help: "중독을 푼다" },
      {
        id: "smoke",
        name: "연막탄",
        count: 2,
        help: "시야를 가리고 퇴로를 연다",
      },
    ],
    slots: [0, 1, 2, 3].map((i) => c["slot" + i]),
  };
  const s = hybridState,
    p = s.actors[0];
  if (["group", "melee", "war"].includes(c.mode))
    s.actors.push(
      hEntity("spear", "갈고리 창수", Math.max(0, e - 1), 0, 8, "외공"),
      hEntity("blade", "흑의검객", Math.max(0, e - 1), 0, 10, "음한"),
    );
  if (["melee", "war"].includes(c.mode))
    s.actors.push(hEntity("friend", "서하림", r, 1, 7, "강양"));
  if (c.body === "empty") {
    p.qi = 4;
    p.energy = 7;
  }
  if (c.body === "arm") {
    p.arm = 1;
    p.health = 75;
  }
  if (c.body === "lost") {
    p.arm = 2;
    p.health = 70;
  }
  if (c.body === "leg") p.leg = true;
  hGet("h-log").replaceChildren();
  hGet("h-ending").hidden = true;
  hRecord(
    c.mode === "spar"
      ? "산문 앞에서 예를 갖추었다. 서로의 호흡과 배운 무공을 살핀다."
      : c.mode === "war"
        ? "적 고수가 진 앞에 섰다. 당신 곁의 싸움과 멀리 있는 부대의 싸움이 함께 시작된다."
        : "산길에서 검이 길을 막았다. 배운 무공과 남은 약, 퇴로를 함께 살핀다.",
  );
  hPaint();
}
function hRank(n) {
  return n >= 0 ? (2 + n) / 2 : 2 / (2 - n);
}
function hSpeed(a) {
  return (
    (1 + a.realm * 0.055) *
    hRank(a.speed) *
    (a.leg ? 0.68 : 1) *
    (hybridState.awakened && a.id === "you" ? 1.1 : 1)
  );
}
function hDelay(move, method) {
  const p = hybridState.actors[0],
    repeated = p.last === move ? Math.min(3, p.chain) : 0;
  return (H_MOVES[move].windup * H_METHOD[method].delay + repeated) / hSpeed(p);
}
function hPreview(move, method) {
  const s = hybridState,
    p = s.actors[0],
    q = s.actors
      .filter((a) => a.health > 0)
      .map((a) => ({
        name: a.name,
        team: a.team,
        t: a === p ? s.clock + hDelay(move, method) : a.time,
        d: a === p ? hDelay(move, method) : 9 / hSpeed(a),
      })),
    out = [];
  for (let i = 0; i < 5 && q.length; i++) {
    q.sort((a, b) => a.t - b.t);
    out.push(q[0].name);
    q[0].t += q[0].d;
  }
  return out.join(" → ");
}
function hStop(id, text) {
  const s = hybridState;
  if (!hybridAuto || s.warned.has(id)) return;
  s.warned.add(id);
  hybridAuto = false;
  clearTimeout(hybridTimer);
  s.notice = text;
}
function hDamage(a, b, power, type, method = "plain") {
  const s = hybridState;
  let value =
    ((power *
      Math.pow(4.7 + Math.max(a.realm, b.realm) * 0.38, a.realm - b.realm) *
      Math.pow(a.qiDepth / b.qiDepth, 0.12) *
      hRank(a.attack)) /
      hRank(b.defense)) *
    (a.id === "you" ? 1 + Number(s.stage) * 0.13 : 1);
  value *= a.arm === 2 ? 0.43 : a.arm ? 0.75 : 1;
  value *= a.energy < 7 ? 0.45 : 1;
  if (b.guard) value *= method === "strong" ? 0.65 : 0.3;
  if (type === "정기" && b.aura === "마기") {
    value *= 1.8;
    hRecord("항마의 기운이 마기의 호신을 파고들었다.");
  }
  if (type === "마기" && b.aura === "정기") value *= 0.55;
  if (a.id === "you") {
    if (s.awakened) value *= 1.3;
    if (s.vow === "risk") value *= 1.4;
    if (s.vow === "mutual") value *= 2;
    if (s.vow === "flare") value *= s.clock <= 25 ? 2.6 : 0.5;
    if (s.prepared === "ambush" && !s.firstStrike) {
      s.firstStrike = true;
      value *= 4.5;
      b.time += 3;
      hRecord("암습으로 첫 대응을 늦췄다.");
    }
  }
  const chance = Math.max(
    0.25,
    Math.min(0.98, (0.92 / (1 + b.evasion * 0.18)) * (b.dodge ? 0.52 : 1)),
  );
  if (hRandom() > chance) {
    b.dodge = 0;
    hRecord(`${b.name}이 공격의 끝을 비껴냈다.`);
    return false;
  }
  value = Math.min(105, Math.max(0, value - 5));
  if (value < 1) {
    hRecord(`${b.name}의 호신을 뚫지 못했다. 경지의 벽이 선명하다.`);
    return false;
  }
  if (b.dummy) {
    b.dummy = Math.max(0, b.dummy - value);
    hRecord(
      b.dummy ? "허상이 검격을 대신 받았다." : "검격을 받아낸 허상이 흩어졌다.",
    );
    return false;
  }
  b.health = Math.max(0, b.health - value);
  a.experience += 4;
  hRecord(`${a.name}의 ${H_METHOD[method].name} 초식이 ${b.name}에게 닿았다.`);
  if (s.mode !== "spar" && b.exposed && value > 21) {
    if (!b.arm) {
      b.arm = 1;
      hRecord(`${b.name}의 오른팔 깊은 상처. 같은 자세로 받으면 절단 위험.`);
    } else if (b.arm === 1) {
      b.arm = 2;
      hRecord(`${b.name}의 오른팔 절단. 왼손으로 병기를 고쳐 쥔다.`);
    }
  }
  if (a.id === "you" && s.prepared === "poison") {
    b.poison = 4;
    hRecord("독기가 검흔을 타고 침투했다.");
  }
  if (a.id === "you" && s.vow === "mutual") {
    a.health = Math.max(0, a.health - 7);
    hRecord("동귀어진의 대가로 자신의 몸에도 내상이 쌓인다.");
  }
  if (b.health <= 0) {
    hRecord(`${b.name}이 더는 초식을 잇지 못한다.`);
    if (s.mode === "war" && !b.casualtyRecorded) {
      b.casualtyRecorded = true;
      const side = b.team ? 0 : 1;
      s.morale[side] = Math.max(0, s.morale[side] - 30);
      s.army[side] = Math.max(0, s.army[side] - 100);
      hRecord("고수의 패배가 전해졌다. 그쪽 선봉의 사기가 꺾였다.");
    }
  }
  return true;
}
function hCast(id, method) {
  const s = hybridState,
    p = s.actors[0],
    m = H_MOVES[id],
    mode = H_METHOD[method];
  if (s.done) return;
  const cost = Math.ceil(m.inner * mode.cost);
  if (
    (p.cooldowns[id] || 0) > s.clock ||
    p.qi < cost ||
    p.energy < 6 ||
    (p.arm === 2 && id === "mountain")
  ) {
    hGet("h-feedback").textContent =
      "초식을 거둘 호흡이 돌아오지 않았거나 몸과 내공이 부족하다.";
    return;
  }
  s.current = [];
  s.notice = "";
  const delay = hDelay(id, method);
  p.qi -= cost;
  p.energy = Math.max(0, p.energy - 6);
  p.guard = false;
  p.dodge = 0;
  p.exposed = method === "strong";
  p.cooldowns[id] = s.clock + m.rest;
  p.chain = p.last === id ? p.chain + 1 : 1;
  p.last = id;
  s.observed.add(m.tag);
  const foe =
    s.actors[hybridTarget]?.health > 0
      ? s.actors[hybridTarget]
      : s.actors.find((a) => !a.team && a.health > 0);
  if (id === "heaven") {
    p.evasion = Math.min(6, p.evasion + 2);
    p.speed = Math.min(6, p.speed + 2);
    p.aura = "마기";
    if (s.mode === "chase") s.gap = Math.max(0, s.gap - (p.leg ? 1 : 2));
    if (s.mode === "escape") s.gap += p.leg ? 1 : 2;
    hRecord("천마군림보. 회피·속도 두 랭크 상승, 다음 공격선이 흐려진다.");
  } else if (id === "golden") {
    p.defense = Math.min(6, p.defense + 2);
    hRecord("금강호신. 방어가 두 랭크 올랐다.");
  } else if (id === "phantom") {
    if (p.health > 30 && !p.dummy) {
      p.health -= 25;
      p.dummy = 30;
      hRecord("몸의 기운을 떼어 허상을 만들었다. 다음 검격은 허상이 받는다.");
    } else hRecord("허상을 만들 몸의 여유가 없거나 이미 허상이 남아 있다.");
  } else if (id === "return") {
    p.energy = Math.min(100, p.energy + 24);
    hRecord("힘을 흘리고 간격을 벌려 기력만 추스른다. 내력과 상처는 그대로다.");
  } else if (foe) {
    if (s.mode === "chase" && s.gap > 1)
      hRecord(
        "아직 거리가 멀어 검이 닿지 않는다. 먼저 보법으로 접근해야 한다.",
      );
    else {
      const hit = hDamage(p, foe, m.force * mode.force, m.kind, method);
      if (hit && id === "exorcism" && foe.aura === "마기") {
        foe.sealed = 2;
        foe.attack = Math.max(-6, foe.attack - 1);
        hRecord("항마의 기운에 마공 두 수가 봉쇄되고 공격이 한 랭크 낮아졌다.");
      }
      if (hit && id === "venom") foe.poison = 4;
      if (p.realm >= 4 && id === "mountain")
        s.actors
          .filter(
            (a) =>
              !a.team && a !== foe && a.health > 0 && a.realm <= p.realm - 2,
          )
          .forEach((a) => hDamage(p, a, m.force * mode.force, m.kind, method));
    }
  }
  p.time = s.clock + delay;
  s.turn++;
  hybridScreen = "main";
  hFlush();
}
function hManeuver(kind) {
  const s = hybridState,
    p = s.actors[0];
  if (s.done) return;
  s.current = [];
  s.notice = "";
  p.exposed = false;
  if (kind === "guard" || kind === "cover") {
    p.guard = true;
    p.energy = Math.min(100, p.energy + 17);
    p.time = s.clock + 7 / hSpeed(p);
    s.insight++;
    s.observed.add("수");
    hRecord(
      kind === "cover"
        ? "동료의 옆을 덮으며 호흡을 맞췄다."
        : "검을 세워 받아내며 기력만 추스른다. 소모한 내력은 돌아오지 않는다.",
    );
    if (kind === "cover")
      s.actors
        .filter((a) => a.team && a !== p)
        .forEach((a) => (a.guard = true));
    if (s.mode === "war" && s.role === "leader") {
      s.morale[0] = Math.min(100, s.morale[0] + 5);
      hRecord("엄호 명령이 전선의 대열을 지켰다.");
    }
  }
  if (kind === "evade") {
    if (p.energy >= 10) {
      p.energy -= 10;
      p.dodge = 1;
      s.retreat += p.leg ? 1 : 2;
      if (s.mode === "chase") s.gap = Math.max(0, s.gap - (p.leg ? 1 : 2));
      if (s.mode === "escape") s.gap += p.leg ? 1 : 2;
      hRecord(
        p.leg
          ? "다친 다리를 끌며 칼끝을 비켰다."
          : "공격선을 비우고 협공의 바깥을 잡았다.",
      );
      s.insight++;
      s.observed.add("보");
      if (s.mode === "war" && s.role === "strategist") {
        s.morale[1] = Math.max(0, s.morale[1] - 5);
        hRecord("유인책을 따라 나온 적 선봉이 늘어졌다.");
      }
    } else hRecord("다리에 힘이 풀려 충분히 벗어나지 못했다.");
    p.time = s.clock + 5 / hSpeed(p);
  }
  if (kind === "flee") {
    if (s.mode === "spar") {
      hEnd("비무를 그만두었다", "검을 거두고 예를 갖추었다.");
      hPaint();
      return;
    }
    s.retreat += p.leg ? 1 : 2;
    if (
      s.retreat >= 4 ||
      s.prepared === "pass" ||
      p.realm > s.actors[1].realm
    ) {
      hEnd("도주 성공", "적의 다음 초식 전에 열린 퇴로로 몸을 뺐다.");
      hPaint();
      return;
    }
    p.dodge = 1;
    p.time = s.clock + 6 / hSpeed(p);
    hRecord(
      "퇴로를 찾았지만 아직 칼이 닿는 거리다. 한 수 더 틈을 만들어야 한다.",
    );
    hStop("blocked", "퇴로가 막혔습니다. 직접 다음 수를 결정하세요.");
  }
  s.turn++;
  hybridScreen = "main";
  hFlush();
}
function hItem(id) {
  const s = hybridState,
    p = s.actors[0],
    item = s.bag.find((x) => x.id === id);
  if (s.done || !item?.count) return;
  item.count--;
  s.current = [];
  s.notice = "";
  p.exposed = false;
  if (id === "qi") p.qi = Math.min(100, p.qi + 38);
  if (id === "wound") p.health = Math.min(100, p.health + 23);
  if (id === "poison") p.poison = 0;
  if (id === "smoke") {
    s.retreat += 3;
    p.dodge = 1;
    if (s.mode === "escape") s.gap += 2;
    hRecord("연막에 퇴로가 열렸다. 잔향을 남기고 몸을 옮길 수 있다.");
  }
  hRecord(`${item.name}을 썼다. ${item.help}.`);
  p.time = s.clock + 6 / hSpeed(p);
  s.turn++;
  hybridScreen = "main";
  hFlush();
}
function hArrival() {
  const s = hybridState;
  if (
    !s.joined &&
    s.clock >= 18 &&
    ["group", "melee", "war", "chase", "escape"].includes(s.mode)
  ) {
    s.joined = true;
    s.actors.push(
      hEntity(
        "intruder",
        "난입한 혈도객",
        s.actors[1].realm,
        0,
        s.clock + 5,
        "마기",
      ),
      hEntity("ally", "백의검수", s.actors[0].realm, 1, s.clock + 6, "정기"),
    );
    hRecord(
      "혈도객이 퇴로에 난입했다. 백의검수가 합류해 다음 공방에 참가한다.",
    );
    hStop(
      "arrival",
      "적과 아군이 새로 도착했습니다. 순서와 표적을 다시 살피세요.",
    );
  }
  if (s.mode === "war" && s.clock >= s.nextReport) {
    s.nextReport = s.clock + 6;
    s.army = s.army.map((n) => Math.max(0, n - 20));
    hRecord(
      `원거리 전령: 아군 ${s.army[0]}명, 적군 ${s.army[1]}명. 주변 밖의 교전도 이어진다.`,
    );
  }
}
function hFlush() {
  const s = hybridState,
    p = s.actors[0];
  hJudge();
  let loops = 0;
  while (!s.done && loops++ < 100) {
    const a = s.actors
      .filter((x) => x.health > 0)
      .sort((x, y) => x.time - y.time || (x.id === "you" ? -1 : 1))[0];
    if (!a) break;
    s.clock = a.time;
    if (a.id === "you") break;
    if (
      !a.team &&
      s.prepared === "pass" &&
      s.actors.find((x) => !x.team && x.health > 0) !== a
    ) {
      a.time += 4 / hSpeed(a);
      hRecord(`${a.name}은 좁은 길목 때문에 동시에 접근하지 못한다.`);
      continue;
    }
    if (a.poison) {
      a.health = Math.max(0, a.health - 6);
      a.qi = Math.max(0, a.qi - 7);
      a.poison--;
      hRecord(`${a.name}의 독기가 호흡을 끊는다.`);
      if (a.health <= 0) {
        hJudge();
        continue;
      }
    }
    if (a.energy < 7) {
      a.energy = Math.min(100, a.energy + 18);
      a.guard = true;
      a.time += 10 / hSpeed(a);
      hRecord(`${a.name}도 검을 세우고 호흡을 고른다.`);
    } else if (!a.team && a.id === "enemy" && s.mode === "chase" && s.gap > 1) {
      s.gap++;
      a.time += 8 / hSpeed(a);
      hRecord("도망자가 담을 넘어 달아난다.");
    } else if (!a.team && s.mode === "escape" && s.gap > 3) {
      s.gap--;
      a.time += 8 / hSpeed(a);
      hRecord("추격자가 공격 대신 경공으로 따라붙는다.");
    } else {
      a.guard = false;
      const candidates = s.actors.filter(
        (b) => b.team !== a.team && b.health > 0,
      );
      let b = a.team ? candidates[0] : p;
      if (
        !a.team &&
        s.role === "soldier" &&
        s.actors.some((x) => x.team && x !== p && x.health > 0)
      )
        b = s.actors.find((x) => x.team && x !== p && x.health > 0);
      if (b) {
        a.qi = Math.max(0, a.qi - 8);
        a.energy -= 7;
        const method = Math.floor(s.clock / 7) % 3 === 2 ? "strong" : "plain";
        a.exposed = method === "strong";
        hDamage(
          a,
          b,
          method === "strong" ? 34 : 24,
          a.sealed ? "외공" : a.aura,
          method,
        );
      }
      if (a.sealed) a.sealed--;
      a.time += 9 / hSpeed(a);
    }
    hJudge();
    hArrival();
  }
  if (!s.done) {
    hArrival();
    if (p.poison) {
      p.health = Math.max(0, p.health - 6);
      p.poison--;
      hRecord("독기가 당신의 호흡을 흔든다.");
    }
    if (s.vow === "flare" && s.clock > 25) {
      p.health = Math.max(0, p.health - 12);
      hRecord("회광반조의 불꽃이 기맥을 태운다.");
    }
    if (
      !s.awakened &&
      s.clock >= 20 &&
      s.insight >= 2 &&
      s.observed.size >= 3 &&
      p.health < 80
    ) {
      s.awakened = true;
      p.experience += 20;
      hRecord(
        "배운 초식과 선후의 틈이 이어졌다. 무공의 깨달음이 왔다. 상처와 소모는 그대로다.",
      );
      hStop("awakening", "깨달음이 왔습니다. 달라진 몸과 초식을 확인하세요.");
    }
    if (p.health < 35)
      hStop("wound", "몸이 위태롭습니다. 다음 수를 직접 고르세요.");
    for (const a of s.actors)
      if (a.team && a !== p && a.health > 0 && a.health < 30)
        hStop("ally-" + a.id, `${a.name}이 위태롭습니다. 엄호가 필요합니다.`);
    hJudge();
    if (s.turn >= 24) hEnd("교전 종료", "긴 대치 끝에 양측이 싸움을 거두었다.");
  }
  hPaint();
  if (hybridAuto && !s.done) hSchedule();
}
function hJudge() {
  const s = hybridState,
    p = s.actors[0];
  if (s.done) return;
  if (s.mode === "war")
    for (const a of s.actors)
      if (a.health <= 0 && !a.casualtyRecorded) {
        a.casualtyRecorded = true;
        const side = a.team ? 0 : 1;
        s.morale[side] = Math.max(0, s.morale[side] - 30);
        s.army[side] = Math.max(0, s.army[side] - 100);
        hRecord(`${a.name}의 쓰러짐이 전해져 그쪽 선봉의 사기가 꺾였다.`);
      }
  if (p.health <= 0)
    return hEnd(
      s.mode === "spar" ? "패 · 제압" : "대패",
      "당신의 몸이 적의 공세를 견디지 못했다.",
    );
  if (s.mode === "escape" && s.gap >= 6)
    return hEnd("도주 성공", "경공으로 적의 기척을 끊었다.");
  if (s.mode === "chase" && s.actors[1].health <= 0)
    return hEnd("추격 성공", "퇴로에 닿기 전에 도망자를 제압했다.");
  if (s.mode === "chase" && s.gap >= 8)
    return hEnd("추격 실패", "도망자의 흔적을 놓쳤다.");
  if (
    s.mode === "escape" &&
    s.actors.filter((a) => !a.team).every((a) => a.health <= 0)
  )
    return hEnd("도주 성공", "추격자들이 쓰러져 퇴로가 완전히 열렸다.");
  if (s.actors.filter((a) => !a.team).every((a) => a.health <= 0))
    return hEnd(
      p.health > 65 ? "대승" : p.health > 30 ? "승" : "신승",
      "교전하던 적이 모두 병기를 거두었다.",
    );
  if (s.mode === "war") {
    if (s.morale[1] <= 0)
      hEnd("전장 승리", "고수들의 패배가 적 전선의 붕괴로 이어졌다.");
    else if (s.morale[0] <= 0)
      hEnd("전장 패배", "당신 주변 밖의 아군 전선이 먼저 무너졌다.");
  }
}
function hEnd(title, why) {
  const s = hybridState;
  if (s.done) return;
  s.done = true;
  hybridAuto = false;
  clearTimeout(hybridTimer);
  const p = s.actors[0];
  if (s.vow === "flare" && p.health > 0) {
    p.qi = Math.floor(p.qi / 2);
    p.energy = Math.max(0, p.energy - 30);
    p.health = Math.max(1, p.health - 20);
  }
  hGet("h-ending").hidden = false;
  hGet("h-ending").innerHTML =
    `<h2>${title}</h2><p>${why}</p>${s.vow === "flare" ? "<p>회광반조의 대가로 기맥과 내공이 손상됐다. 두 계절 요양이 필요하다.</p>" : ""}<p>경험 ${p.experience} · ${s.awakened ? "무공의 깨달음" : "마주한 초식과 운용을 기억"} · ${p.arm === 2 ? "오른팔 상실 지속" : p.arm ? "오른팔 부상 지속" : "양팔 온전"}</p><p>다음 계절: ${p.health <= 0 ? (s.mode === "spar" ? "휴식 후 수련" : "전사 / 생애 종료") : p.arm === 2 ? "두 계절 요양과 왼손 수련" : p.arm || p.leg ? "한 계절 요양" : "소모 회복과 다음 일정"}.</p><button id="h-again">같은 처지로 다시</button>`;
  hGet("h-again").onclick = hStart;
}
function hPolicy() {
  if (document.activeElement?.id === "h-policy") {
    hSchedule();
    return;
  }
  const s = hybridState,
    p = s.actors[0];
  if (p.health < 35 && !s.warned.has("wound")) {
    hStop("wound", "몸이 위태롭습니다. 직접 다음 수를 결정하세요.");
    hPaint();
    return;
  }
  if (p.qi < 15) {
    const pill = s.bag.find((x) => x.id === "qi");
    if (pill.count) {
      hItem("qi");
      return;
    }
    hManeuver("guard");
    return;
  }
  if (s.mode === "escape") {
    hManeuver("evade");
    return;
  }
  if (s.mode === "chase" && s.gap > 1) {
    hManeuver("evade");
    return;
  }
  if (
    s.policy === "cover" &&
    s.actors.some((a) => a.team && a !== p && a.health > 0 && a.health < 65)
  ) {
    hManeuver("cover");
    return;
  }
  const ready = s.slots.filter(
    (id) =>
      (p.cooldowns[id] || 0) <= s.clock &&
      p.qi >= H_MOVES[id].inner &&
      p.energy >= 6 &&
      !(p.arm === 2 && id === "mountain"),
  );
  if (s.policy === "balanced" && p.evasion < 2 && ready.includes("heaven")) {
    hCast("heaven", "plain");
    return;
  }
  const attacks = ready.filter((id) => H_MOVES[id].force);
  if (attacks.length) {
    const target = s.actors.find((a) => !a.team && a.health > 0);
    let selected =
      target?.aura === "마기" && attacks.includes("exorcism")
        ? "exorcism"
        : attacks.includes("wind")
          ? "wind"
          : attacks[0];
    hCast(
      selected,
      s.policy === "press" && p.qi >= Math.ceil(H_MOVES[selected].inner * 1.5)
        ? "strong"
        : "plain",
    );
    return;
  }
  hManeuver("guard");
}
function hSchedule() {
  clearTimeout(hybridTimer);
  const token = hybridVersion;
  hybridTimer = setTimeout(() => {
    if (hybridAuto && token === hybridVersion && !hybridState.done) hPolicy();
  }, 650);
}
function hState(a) {
  return a.health <= 0
    ? "쓰러짐"
    : a.health < 25
      ? "몸이 위태롭다"
      : a.health < 50
        ? "깊은 상처와 거친 숨"
        : a.health < 100
          ? "옷자락에 검흔"
          : "자세가 온전하다";
}
function hPaint() {
  document.body.dataset.hybridScene = hybridState.mode;
  const s = hybridState,
    p = s.actors[0],
    e =
      s.actors[hybridTarget]?.health > 0 && !s.actors[hybridTarget].team
        ? s.actors[hybridTarget]
        : s.actors.find((a) => !a.team && a.health > 0) || s.actors[1];
  const oldPolicy = hGet("h-policy")?.value || s.policy;
  hGet("h-self").innerHTML =
    `<div class="h-hero"><img src="../../../art/chars/P_m2_2_sect.webp" alt="무인"><div><h2>당신</h2><p>${H_REALM[p.realm]} ${["초입", "완숙", "극"][+s.stage]}</p><p>${{ hero: "무인", soldier: "병사", leader: "지휘관", strategist: "군사" }[s.role]}</p></div></div><div class="h-body"><p class="${p.health < 35 ? "danger" : ""}">${hState(p)}</p><p>단전 ${p.qiDepth}년 · 내공 ${Math.round(p.qi)}%<br>기력 ${Math.round(p.energy)}%</p><p>${p.arm === 2 ? "오른팔 상실" : p.arm ? "오른팔 부상" : "양팔 온전"} · ${p.leg ? "다리 부상" : "보법 안정"}</p><p>${p.poison ? "중독 " : ""}${p.dummy ? "허상 유지 " : ""}${p.sealed ? "마공 봉쇄 " : ""}${s.awakened ? "무공의 깨달음" : ""}</p></div><div class="h-ranks"><span>공격 ${p.attack >= 0 ? "+" : ""}${p.attack}</span><span>방어 ${p.defense >= 0 ? "+" : ""}${p.defense}</span><span>속도 +${p.speed}</span><span>회피 +${p.evasion}</span></div><h3>자동 운용 방침</h3><select id="h-policy"><option value="balanced">형세에 맞게 운용</option><option value="press">기회를 잡아 몰아침</option><option value="survive">몸과 약을 보전</option><option value="cover">동료를 먼저 엄호</option></select><div class="h-auto"><button id="h-auto" ${s.done ? "disabled" : ""}>${s.done ? "전투 종료" : hybridAuto ? "직접 개입" : s.notice ? "확인하고 다시 맡기기" : "방침대로 맡기기"}</button></div><p class="h-status">${s.notice || (hybridAuto ? "난입·중상·동료 위기·깨달음에는 멈춥니다." : "직접 초식과 운용을 고릅니다.")}</p><div class="h-allies">${s.actors
      .filter((a) => a.team && a !== p)
      .map((a) => `<p>${a.name} · ${hState(a)}</p>`)
      .join(
        "",
      )}</div>${s.mode === "war" ? `<div class="h-remote">원거리 전령<br>아군 ${s.army[0]} · 사기 ${s.morale[0]}<br>적군 ${s.army[1]} · 사기 ${s.morale[1]}</div>` : ["chase", "escape"].includes(s.mode) ? `<div class="h-remote">거리: ${s.gap <= 1 ? "칼이 닿는다" : s.gap < 4 ? "몇 걸음 밖" : "기척이 멀어진다"}</div>` : ""}<p class="h-note">초식의 효과는 남고, 다시 쓸 호흡은 따로 돌아옵니다. 속강과 소모를 함께 살피세요.</p>`;
  hGet("h-policy").value = oldPolicy;
  hGet("h-policy").onchange = (e) => {
    s.policy = e.target.value;
    e.target.blur();
    hPaint();
  };
  hGet("h-auto").onclick = () => {
    if (s.done) return;
    if (hybridPointerStop) {
      hybridPointerStop = false;
      hybridAuto = false;
    } else hybridAuto = !hybridAuto;
    s.notice = "";
    hybridScreen = "main";
    hPaint();
    if (hybridAuto) hSchedule();
    else clearTimeout(hybridTimer);
  };
  hGet("h-place").textContent =
    s.mode === "war"
      ? "동관 전선 · 주변 교전"
      : s.mode === "spar"
        ? "화산 산문 · 비무"
        : "섬서 산길";
  hGet("h-turn").textContent = s.done ? "대결 종료" : `제${s.turn + 1}합`;
  hGet("h-enemy").innerHTML =
    `<img src="../../../art/chars/${s.actors.filter((a) => !a.team).indexOf(e) === 0 ? "C14" : s.actors.filter((a) => !a.team).indexOf(e) === 1 ? "N08" : "C04"}.webp" alt="상대"><div><h2>${e.name}</h2><p>${H_REALM[e.realm]} · ${e.aura} 호신</p><p>${hState(e)}${e.sealed ? " · 마공 봉쇄" : ""}${e.poison ? " · 독기 침투" : ""}${e.arm === 2 ? " · 오른팔 상실" : ""}</p></div>`;
  hGet("h-targets").innerHTML =
    s.actors.filter((a) => !a.team).length > 1
      ? s.actors
          .map((a, i) =>
            !a.team
              ? `<button data-h-target="${i}" class="${i === hybridTarget ? "on" : ""}" ${s.done || a.health <= 0 ? "disabled" : ""}>${a.name}${a.health <= 0 ? " · 쓰러짐" : ""}</button>`
              : "",
          )
          .join("")
      : "";
  hGet("h-order").innerHTML = s.actors
    .filter((a) => a.health > 0)
    .sort((a, b) => a.time - b.time)
    .slice(0, 6)
    .map(
      (a, i) =>
        `<span class="${a.team ? "" : "enemy"}">${i + 1} ${a.name}</span>`,
    )
    .join("");
  hGet("h-text").replaceChildren();
  s.current.slice(-3).forEach((t) => {
    const n = document.createElement("p");
    n.textContent = t;
    hGet("h-text").append(n);
  });
  const danger = s.done
    ? ""
    : s.notice ||
      (p.health < 25
        ? "다음 큰 초식을 버티기 어렵다."
        : p.realm + 2 <= e.realm
          ? "두 경지의 벽. 속공과 상성만으로 정면 승부를 뒤집기는 어렵다."
          : !s.joined &&
              s.clock >= 12 &&
              ["group", "melee", "war", "chase", "escape"].includes(s.mode)
            ? "먼 길의 발소리가 가까워진다."
            : "");
  hGet("h-notice").hidden = !danger;
  hGet("h-notice").textContent = danger;
  hGet("h-back").hidden = hybridScreen === "main" || s.done;
  hGet("h-prompt").textContent = {
    main: "이번 공방에서 무엇을 할까?",
    arts: "익혀 둔 네 초식",
    method: "어떤 호흡으로 펼칠까?",
    defense: "받거나 비켜선다",
    bag: "남은 소지품",
  }[hybridScreen];
  let options = [];
  if (hybridScreen === "main")
    options = [
      { id: "arts", name: "초식", text: "상성과 효과, 남은 호흡을 살핀다" },
      { id: "defense", name: "수비", text: "방어·회피·아군 엄호" },
      { id: "bag", name: "소지품", text: "유한한 약과 연막" },
      {
        id: "flee",
        name: "도망",
        text: s.mode === "spar" ? "비무를 그만둔다" : "퇴로를 열어 물러난다",
      },
    ];
  if (hybridScreen === "arts")
    options = s.slots.map((id) => {
      const m = H_MOVES[id],
        remaining = Math.max(0, (p.cooldowns[id] || 0) - s.clock);
      return {
        id: "move-" + id,
        name: m.name,
        text: `${m.tag} · ${m.kind} · ${m.detail}`,
        extra: remaining
          ? `${remaining.toFixed(1)} 호흡 뒤 가능`
          : `내공 ${m.inner}% · 운용 선택`,
        disabled:
          remaining > 0 ||
          p.qi < m.inner ||
          p.energy < 6 ||
          (p.arm === 2 && id === "mountain") ||
          (id === "phantom" && (p.health <= 30 || p.dummy > 0)),
      };
    });
  if (hybridScreen === "method")
    options = Object.entries(H_METHOD).map(([id, m]) => ({
      id: "method-" + id,
      name: m.name,
      text: `내공 ${Math.ceil(H_MOVES[hybridForm].inner * m.cost)}% · ${id === "swift" ? "가볍고 빠르게 돌아옴" : id === "strong" ? "무겁고 늦게 돌아옴" : "기운과 호흡의 균형"}`,
      extra: hPreview(hybridForm, id),
      disabled:
        p.qi < Math.ceil(H_MOVES[hybridForm].inner * m.cost) || p.energy < 6,
    }));
  if (hybridScreen === "defense")
    options = [
      { id: "guard", name: "방어·응수", text: "받아내며 기력만 추스른다" },
      { id: "evade", name: "회피·보법", text: "공격선과 협공에서 벗어남" },
      {
        id: "cover",
        name: "동료 엄호",
        text: s.actors.some((a) => a.team && a !== p && a.health > 0)
          ? "동료를 함께 지킨다"
          : "곁에 엄호할 동료가 없다",
        disabled: !s.actors.some((a) => a.team && a !== p && a.health > 0),
      },
      { id: "back", name: "초식으로 돌아가기", text: "운용을 다시 살핀다" },
    ];
  if (hybridScreen === "bag")
    options = s.bag.map((i) => ({
      id: "item-" + i.id,
      name: i.name + " ×" + i.count,
      text: i.help,
      disabled: i.count <= 0,
    }));
  hGet("h-options").innerHTML = options
    .map(
      (o) =>
        `<button data-h-action="${o.id}" ${s.done || o.disabled ? "disabled" : ""}><strong>${o.name}</strong><small>${o.text}</small>${o.extra ? `<span class="preview">${o.extra}</span>` : ""}</button>`,
    )
    .join("");
  hGet("h-feedback").textContent = s.done
    ? "전투의 결과가 아래에 남았습니다."
    : hybridScreen === "method"
      ? "다음 순서와 내공 소모를 보고 고르세요. 초식의 재사용 호흡은 별도로 남습니다."
      : "초식·효과·속강·도구를 한 공방에서 운용하거나 방침에 맡길 수 있습니다.";
}
hStructure();
hGet("h-prepare").onclick = () => {
  hybridAuto = false;
  clearTimeout(hybridTimer);
  hPaint();
  hGet("h-settings").showModal();
};
hGet("h-cancel").onclick = () => hGet("h-settings").close();
hGet("h-form").onsubmit = (e) => {
  e.preventDefault();
  hStart();
  hGet("h-settings").close();
};
hGet("h-back").onclick = () => {
  hybridScreen = "main";
  hPaint();
};
hGet("h-options").onclick = (e) => {
  const b = e.target.closest("[data-h-action]");
  if (!b || b.disabled || hybridState.done) return;
  hybridAuto = false;
  clearTimeout(hybridTimer);
  const id = b.dataset.hAction;
  if (["arts", "defense", "bag"].includes(id)) {
    hybridScreen = id;
    hPaint();
    return;
  }
  if (id === "back") {
    hybridScreen = "main";
    hPaint();
    return;
  }
  if (id.startsWith("move-")) {
    hybridForm = id.slice(5);
    hybridScreen = "method";
    hPaint();
    return;
  }
  if (id.startsWith("method-")) {
    hCast(hybridForm, id.slice(7));
    return;
  }
  if (id.startsWith("item-")) {
    hItem(id.slice(5));
    return;
  }
  hManeuver(id);
};
hGet("h-targets").onclick = (e) => {
  const b = e.target.closest("[data-h-target]");
  if (b && !b.disabled) {
    hybridTarget = +b.dataset.hTarget;
    hPaint();
  }
};
document.addEventListener("keydown", (e) => {
  if (
    hGet("h-settings").open ||
    /INPUT|SELECT/.test(e.target.tagName) ||
    e.repeat
  )
    return;
  if (e.key === "Escape") {
    hybridScreen = "main";
    hPaint();
  }
  if (/^[1-4]$/.test(e.key))
    hGet("h-options").querySelectorAll("button")[+e.key - 1]?.click();
});
document.addEventListener(
  "pointerdown",
  (event) => {
    if (!hybridAuto) return;
    hybridAuto = false;
    clearTimeout(hybridTimer);
    hybridPointerStop = !!event.target.closest("#h-auto");
    hybridState.notice = "직접 조작하여 자동 운용을 멈췄습니다.";
    hGet("h-auto").textContent = "방침대로 맡기기";
    hGet("h-self").querySelector(".h-status").textContent = hybridState.notice;
  },
  true,
);
document.addEventListener(
  "pointerup",
  () =>
    setTimeout(() => {
      hybridPointerStop = false;
    }, 0),
  true,
);
document.addEventListener(
  "pointercancel",
  () => {
    hybridPointerStop = false;
  },
  true,
);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && hybridAuto) {
    hybridAuto = false;
    clearTimeout(hybridTimer);
    hybridState.notice = "화면을 떠나 자동 진행을 멈췄습니다.";
    hPaint();
  }
});
hStart();
