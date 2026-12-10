"use strict";
// Engine 4: priority calendar. Every action changes a participant's next timestamp.
const Tdoc = (id) => document.getElementById(id);
const T_REALMS = [
  "삼류",
  "이류",
  "일류",
  "절정",
  "초절정",
  "화경",
  "현경",
  "생사경",
];
for (const id of ["t-realm", "t-enemy"]) {
  Tdoc(id).innerHTML = T_REALMS.map(
    (n, i) => `<option value="${i}">${n}</option>`,
  ).join("");
  Tdoc(id).value = "2";
}
const T_FORMS = [
  {
    key: "breeze",
    name: "청풍검",
    power: 25,
    cost: 6,
    recovery: 8,
    nature: "쾌",
  },
  {
    key: "mountain",
    name: "태산압정",
    power: 41,
    cost: 14,
    recovery: 11,
    nature: "중",
  },
  {
    key: "heaven",
    name: "천마군림보",
    power: 0,
    cost: 14,
    recovery: 9,
    nature: "변",
  },
  {
    key: "return",
    name: "일검견제",
    power: 11,
    cost: 0,
    recovery: 9,
    nature: "변",
  },
];
const T_STYLES = {
  agile: { label: "속공", power: 0.72, time: 0.52, qi: 1.6 },
  normal: { label: "평상", power: 1, time: 1, qi: 1 },
  strong: { label: "강공", power: 1.6, time: 1.65, qi: 1.6 },
};
let timelineT,
  sectionT = "root",
  editingT = null,
  lastT = { form: "breeze", style: "normal" },
  targetT = 0,
  lockedT = false;
function noteT(t) {
  timelineT.nowText.push(t);
  const li = document.createElement("li");
  li.innerHTML = `<small>제${timelineT.playerActions + 1}합 · 호흡 ${timelineT.clock.toFixed(1)}</small>`;
  li.append(document.createTextNode(t));
  Tdoc("t-log").prepend(li);
}
function randomT() {
  timelineT.seed = (timelineT.seed * 48271) % 2147483647;
  return timelineT.seed / 2147483647;
}
function martialT(id, name, realm, side, at) {
  return {
    id,
    name,
    realm,
    side,
    qiDepth: [1, 10, 20, 40, 60, 110, 160, 260][realm],
    life: 100,
    qi: 100,
    stamina: 100,
    arm: 0,
    leg: false,
    at,
    guard: 0,
    evasion: 0,
    haste: 0,
    poison: 0,
    last: "",
    streak: 0,
    experience: 0,
  };
}
function beginT() {
  const f = Object.fromEntries(new FormData(Tdoc("t-form"))),
    rank = +f.realm,
    enemy = +f.enemy;
  timelineT = {
    ...f,
    seed: +f.seed || 1490,
    clock: 0,
    playerActions: 0,
    ended: false,
    joined: false,
    observed: new Set(),
    awakened: false,
    distance: f.mode === "chase" ? 4 : f.mode === "escape" ? 1 : 0,
    escapeWork: 0,
    army: [1200, 1200],
    morale: [80, 80],
    reportAt: 6,
    nowText: [],
    actors: [
      martialT("you", "당신", rank, 1, 0),
      martialT("chief", "흑풍도객", enemy, 0, 6),
    ],
  };
  if (["group", "melee", "war"].includes(f.mode))
    timelineT.actors.push(
      martialT("spear", "측면 창수", Math.max(0, enemy - 1), 0, 8),
      martialT("sword", "흑의검객", Math.max(0, enemy - 1), 0, 10),
    );
  if (["melee", "war"].includes(f.mode))
    timelineT.actors.push(martialT("friend", "서하림", rank, 1, 7));
  const p = timelineT.actors[0];
  if (f.body === "spent") {
    p.qi = 4;
    p.stamina = 7;
  }
  if (f.body === "arm") {
    p.arm = 1;
    p.life = 75;
  }
  if (f.body === "lost") {
    p.arm = 2;
    p.life = 70;
  }
  if (f.body === "leg") p.leg = true;
  sectionT = "root";
  editingT = null;
  lastT = { form: "breeze", style: "normal" };
  targetT = 1;
  lockedT = false;
  Tdoc("t-log").replaceChildren();
  Tdoc("t-ending").hidden = true;
  noteT(
    "상대의 호흡을 읽는다. 첫 수의 운용부터 다음에 움직일 순서가 달라진다.",
  );
  paintT();
}
function speedT(a) {
  return (
    (1 + a.realm * 0.055) *
    (a.haste ? 1.5 : 1) *
    (a.leg ? 0.7 : 1) *
    (timelineT.awakened && a.id === "you" ? 1.15 : 1)
  );
}
function delayT(a, form, style) {
  const repeat = a.last === form.key ? Math.min(3, a.streak) * 1.3 : 0;
  return (form.recovery * T_STYLES[style].time + repeat) / speedT(a);
}
function previewT(form, style) {
  const s = timelineT,
    p = s.actors[0],
    queue = s.actors
      .filter((a) => a.life > 0)
      .map((a) => ({
        name: a.name,
        side: a.side,
        id: a.id,
        at: a === p ? s.clock + delayT(p, form, style) : a.at,
        delay: a === p ? delayT(p, form, style) : 9 / speedT(a),
      })),
    out = [];
  for (let i = 0; i < 6 && queue.length; i++) {
    queue.sort((a, b) => a.at - b.at || (a.id === "you" ? -1 : 1));
    const a = queue[0];
    out.push({ name: a.name, side: a.side });
    a.at += a.delay;
  }
  return out;
}
function currentOrderT() {
  return timelineT.actors
    .filter((a) => a.life > 0)
    .sort((a, b) => a.at - b.at || (a.id === "you" ? -1 : 1))
    .map((a) => ({ name: a.name, side: a.side }));
}
function stateT(a) {
  return a.life <= 0
    ? "쓰러짐"
    : a.life < 25
      ? "서 있기조차 위태롭다"
      : a.life < 50
        ? "깊은 상처와 거친 숨"
        : a.life < 100
          ? "옷자락에 검흔"
          : "자세가 온전하다";
}
function woundT(a, b, power, style) {
  let damage =
    power *
    Math.pow(4.5 + Math.max(a.realm, b.realm) * 0.4, a.realm - b.realm) *
    Math.pow(a.qiDepth / b.qiDepth, 0.12) *
    (a.id === "you" ? 1 + Number(timelineT.stage) * 0.13 : 1) *
    (a.arm === 2 ? 0.43 : a.arm ? 0.75 : 1) *
    (a.stamina < 8 ? 0.45 : 1);
  if (b.guard) damage *= style === "strong" ? 0.65 : 0.3;
  if (a === timelineT.actors[0]) {
    if (timelineT.awakened) damage *= 1.3;
    if (timelineT.vow === "risk") damage *= 1.4;
    if (timelineT.vow === "mutual") damage *= 2;
    if (timelineT.vow === "flare") damage *= timelineT.clock < 30 ? 2.7 : 0.5;
    if (timelineT.setup === "ambush" && !timelineT.ambushed) {
      damage *= 5;
      timelineT.ambushed = true;
      b.at += 4;
      noteT("숨겨 둔 첫 수가 상대의 대응을 늦췄다.");
    }
  }
  if (b.evasion && randomT() < 0.65) {
    b.evasion = 0;
    noteT(`${b.name}이 공격선에서 비켜섰다.`);
    return;
  }
  damage = Math.min(105, Math.max(0, damage - 5));
  if (damage < 1) {
    noteT(`${b.name}의 호신을 뚫지 못했다. 경지의 벽이 남는다.`);
    return;
  }
  b.life = Math.max(0, b.life - damage);
  a.experience += 4;
  noteT(
    `${a.name}의 ${style === "strong" ? "무겁게 실은" : style === "agile" ? "빠르게 거둔" : "흐트러짐 없는"} 초식이 ${b.name}에게 닿았다.`,
  );
  if (timelineT.mode !== "spar" && b.exposed && damage > 21) {
    if (!b.arm) {
      b.arm = 1;
      noteT(
        `${b.name}의 오른팔이 깊게 베였다. 강공으로 또 노출하면 절단 위험.`,
      );
    } else if (b.arm === 1) {
      b.arm = 2;
      noteT(`${b.name}의 오른팔이 끊겼다. 왼손 검법으로 바꾼다.`);
    }
  }
  if (a.id === "you" && timelineT.setup === "toxin") {
    b.poison = 4;
    noteT("상처에 독이 퍼져 다음 호흡을 흐트러뜨린다.");
  }
  if (a.id === "you" && timelineT.vow === "mutual") {
    a.life = Math.max(0, a.life - 7);
    noteT("동귀어진의 내상이 자신의 몸에도 쌓인다.");
  }
  if (b.life <= 0) {
    noteT(`${b.name}이 더는 다음 수를 잇지 못한다.`);
    if (timelineT.mode === "war" && !b.casualtyRecorded) {
      b.casualtyRecorded = true;
      const side = b.side ? 0 : 1;
      timelineT.morale[side] = Math.max(0, timelineT.morale[side] - 30);
      timelineT.army[side] = Math.max(0, timelineT.army[side] - 100);
      noteT("고수의 패배가 전해졌다. 해당 선봉의 사기가 크게 꺾인다.");
    }
  }
}
function executeT(form, style) {
  if (timelineT.ended || lockedT) return;
  const p = timelineT.actors[0],
    cost = Math.ceil(form.cost * T_STYLES[style].qi);
  if (
    p.qi < cost ||
    p.stamina < 6 ||
    (p.arm === 2 && form.key === "mountain")
  ) {
    Tdoc("t-advice").textContent =
      "내공·기력이나 다친 팔이 이 운용을 허락하지 않는다.";
    return;
  }
  lockedT = true;
  timelineT.nowText = [];
  p.guard = 0;
  p.evasion = 0;
  p.qi -= cost;
  p.stamina = Math.max(0, p.stamina - 6);
  p.exposed = style === "strong";
  const delay = delayT(p, form, style);
  p.streak = p.last === form.key ? p.streak + 1 : 1;
  p.last = form.key;
  lastT = { form: form.key, style };
  timelineT.observed.add(form.nature);
  if (form.key === "return") {
    p.stamina = Math.min(100, p.stamina + 12);
    p.guard = 1;
    noteT("내력을 싣지 않은 검끝으로 접근을 막았다. 기력만 조금 추스른다.");
    const rival = timelineT.actors.find((a) => !a.side && a.life > 0);
    if (rival && !(timelineT.mode === "chase" && timelineT.distance > 1))
      woundT(p, rival, form.power * T_STYLES[style].power, style);
  } else if (form.key === "heaven") {
    p.haste = 3;
    p.evasion = 2;
    if (timelineT.mode === "chase")
      timelineT.distance = Math.max(0, timelineT.distance - (p.leg ? 1 : 2));
    if (timelineT.mode === "escape") timelineT.distance += p.leg ? 1 : 2;
    noteT(
      "천마군림보의 자취가 흐려진다. 다음 수가 빨라지고 공격선에서 비켜선다.",
    );
  } else {
    const target =
      timelineT.actors[targetT]?.life > 0
        ? timelineT.actors[targetT]
        : timelineT.actors.find((a) => !a.side && a.life > 0);
    if (target) {
      if (timelineT.mode === "chase" && timelineT.distance > 1)
        noteT(
          "아직 거리가 멀어 초식이 닿지 않는다. 보법으로 먼저 접근해야 한다.",
        );
      else {
        woundT(p, target, form.power * T_STYLES[style].power, style);
        if (p.realm >= 4 && form.key === "mountain")
          timelineT.actors
            .filter(
              (a) =>
                !a.side && a !== target && a.life > 0 && a.realm <= p.realm - 2,
            )
            .forEach((a) =>
              woundT(p, a, form.power * T_STYLES[style].power, style),
            );
      }
    }
  }
  if (p.streak > 1)
    noteT(
      `같은 초식을 연속 운용했다. 익숙해진 검로를 거두는 데 호흡이 더 든다.`,
    );
  p.at = timelineT.clock + delay;
  timelineT.playerActions++;
  afterPlayerT();
}
function defenseT(kind) {
  if (timelineT.ended || lockedT) return;
  lockedT = true;
  const s = timelineT,
    p = s.actors[0];
  s.nowText = [];
  p.exposed = false;
  if (kind === "guard") {
    p.guard = 2;
    p.stamina = Math.min(100, p.stamina + 15);
    p.at = s.clock + 7 / speedT(p);
    s.observed.add("수");
    noteT(
      "검을 세워 받아내며 호흡을 고른다. 다음 수를 지나치게 늦추지 않는다.",
    );
    if (s.mode === "war" && s.role === "leader") {
      s.morale[0] = Math.min(100, s.morale[0] + 5);
      noteT("엄호 명령이 선봉에 전해졌다.");
    }
  }
  if (kind === "evade") {
    if (p.stamina >= 10) {
      p.stamina -= 10;
      p.evasion = 2;
      if (s.mode === "chase")
        s.distance = Math.max(0, s.distance - (p.leg ? 1 : 2));
      if (s.mode === "escape") s.distance += p.leg ? 1 : 2;
      s.escapeWork += p.leg ? 1 : 2;
      noteT("공격선에서 비켜나 다음 수를 준비한다.");
    } else noteT("다리에 힘이 풀려 충분히 비켜서지 못했다.");
    p.at = s.clock + 5 / speedT(p);
    s.observed.add("보");
    if (s.mode === "war" && s.role === "sage") {
      s.morale[1] = Math.max(0, s.morale[1] - 5);
      noteT("유인책에 따라 적 선봉이 늘어졌다.");
    }
  }
  if (kind === "flee") {
    if (s.mode === "spar") {
      endT("비무를 그만두었다", "검을 거두고 예를 갖추었다.");
      lockedT = false;
      paintT();
      return;
    }
    s.escapeWork += p.leg ? 1 : 2;
    if (s.escapeWork >= 4 || s.setup === "pass") {
      endT("도주 성공", "다음 공격이 닿기 전에 확보한 퇴로로 벗어났다.");
      lockedT = false;
      paintT();
      return;
    }
    p.evasion = 1;
    p.at = s.clock + 6 / speedT(p);
    noteT("퇴로로 몸을 옮겼지만 아직 적의 기척이 따라온다.");
  }
  s.playerActions++;
  afterPlayerT();
}
function afterPlayerT() {
  const s = timelineT;
  checkT();
  let safety = 0;
  while (!s.ended && safety++ < 100) {
    const next = s.actors
      .filter((a) => a.life > 0)
      .sort((a, b) => a.at - b.at || (a.id === "you" ? -1 : 1))[0];
    if (!next) break;
    s.clock = next.at;
    if (next.id === "you") break;
    if (
      !next.side &&
      s.setup === "pass" &&
      s.actors.find((a) => !a.side && a.life > 0) !== next
    ) {
      next.at += 4 / speedT(next);
      noteT(`${next.name}의 협공은 좁은 길목에 막혔다.`);
      continue;
    }
    if (next.poison) {
      next.life = Math.max(0, next.life - 6);
      next.qi = Math.max(0, next.qi - 7);
      next.poison--;
      noteT(`${next.name}의 독기가 호흡을 흔든다.`);
      if (next.life <= 0) {
        checkT();
        continue;
      }
    }
    if (next.stamina < 7) {
      next.stamina = Math.min(100, next.stamina + 20);
      next.guard = 1;
      next.at += 10 / speedT(next);
      noteT(`${next.name}이 큰 초식을 거두고 병기로 접근을 막는다.`);
    } else if (
      !next.side &&
      next.id === "chief" &&
      s.mode === "chase" &&
      s.distance > 1
    ) {
      s.distance++;
      next.at += 8 / speedT(next);
      noteT(`${next.name}이 담을 넘어 거리를 벌린다.`);
    } else if (!next.side && s.mode === "escape" && s.distance > 3) {
      s.distance--;
      next.at += 8 / speedT(next);
      noteT("추격자가 공격 대신 경공으로 따라붙는다.");
    } else {
      const targets = s.actors.filter(
        (a) => a.side !== next.side && a.life > 0,
      );
      const target = next.side
        ? targets[0]
        : s.role === "soldier" &&
            s.actors.some((a) => a.side && a.id !== "you" && a.life > 0)
          ? s.actors.find((a) => a.side && a.id !== "you" && a.life > 0)
          : s.actors[0];
      const strong = Math.floor(s.clock / 8) % 3 === 2;
      next.qi = Math.max(0, next.qi - 8);
      next.stamina -= 7;
      if (target)
        woundT(next, target, strong ? 33 : 24, strong ? "strong" : "normal");
      next.at += (strong ? 13 : 9) / speedT(next);
    }
    checkT();
    arrivalsT();
  }
  if (!s.ended) {
    arrivalsT();
    const p = s.actors[0];
    if (p.haste) p.haste--;
    if (p.guard) p.guard--;
    if (p.evasion) p.evasion--;
    if (p.poison) {
      p.life = Math.max(0, p.life - 6);
      p.poison--;
      noteT("독기가 당신의 호흡을 끊는다.");
    }
    if (s.vow === "flare" && s.clock > 30) {
      p.life = Math.max(0, p.life - 12);
      noteT("회광반조가 기맥을 태운다.");
    }
    if (!s.awakened && s.clock >= 20 && s.observed.size >= 3 && p.life < 80) {
      s.awakened = true;
      p.experience += 20;
      noteT(
        "빠르고 무거운 수 사이의 틈이 보인다. 선후의 깨달음으로 다음 움직임이 빨라졌다. 상처는 남는다.",
      );
    }
    checkT();
    if (s.playerActions > 24)
      endT("교전 종료", "긴 대치 끝에 서로 병기를 거두었다.");
  }
  sectionT = "root";
  lockedT = false;
  paintT();
}
function arrivalsT() {
  const s = timelineT;
  if (
    !s.joined &&
    s.clock >= 18 &&
    ["group", "melee", "war", "chase", "escape"].includes(s.mode)
  ) {
    s.joined = true;
    s.actors.push(
      martialT("arrival", "난입한 혈도객", s.actors[1].realm, 0, s.clock + 5),
      martialT("help", "백의검수", s.actors[0].realm, 1, s.clock + 6),
    );
    noteT(
      "혈도객이 퇴로에 난입하고 백의검수가 합류했다. 다음 행동 순서에 새 인물이 들어온다.",
    );
  }
  if (s.mode === "war" && s.clock >= s.reportAt) {
    s.reportAt = s.clock + 6;
    s.army = s.army.map((n) => Math.max(0, n - 20));
    noteT(`전령: 원거리 교전 지속. 아군 ${s.army[0]}명, 적군 ${s.army[1]}명.`);
  }
}
function checkT() {
  const s = timelineT,
    p = s.actors[0];
  if (s.mode === "war")
    for (const a of s.actors)
      if (a.life <= 0 && !a.casualtyRecorded) {
        a.casualtyRecorded = true;
        const side = a.side ? 0 : 1;
        s.morale[side] = Math.max(0, s.morale[side] - 30);
        s.army[side] = Math.max(0, s.army[side] - 100);
        noteT(`${a.name}의 쓰러짐이 전해져 그쪽 선봉의 사기가 꺾였다.`);
      }
  if (p.life <= 0)
    return endT(
      s.mode === "spar" ? "패 · 제압" : "대패",
      "몸이 적의 다음 수를 견디지 못했다.",
    );
  if (s.mode === "escape" && s.distance >= 6)
    return endT("도주 성공", "경공으로 적의 기척을 끊었다.");
  if (s.mode === "chase" && s.actors[1].life <= 0)
    return endT("추격 성공", "도망자가 퇴로에 닿기 전에 제압했다.");
  if (s.mode === "chase" && s.distance >= 8)
    return endT("추격 실패", "도망자가 시야 밖으로 사라졌다.");
  if (
    s.mode === "escape" &&
    s.actors.filter((a) => !a.side).every((a) => a.life <= 0)
  )
    return endT("도주 성공", "추격자들이 쓰러져 퇴로가 완전히 열렸다.");
  if (s.actors.filter((a) => !a.side).every((a) => a.life <= 0))
    return endT(
      p.life > 65 ? "대승" : p.life > 30 ? "승" : "신승",
      "적들이 다음 수를 잇지 못했다.",
    );
  if (s.mode === "war") {
    if (s.morale[1] <= 0)
      endT("전장 승리", "고수의 패배가 적 선봉의 붕괴로 번졌다.");
    else if (s.morale[0] <= 0)
      endT("전장 패배", "당신 주변 밖에서 아군 전선이 먼저 무너졌다.");
  }
}
function endT(title, why) {
  if (timelineT.ended) return;
  timelineT.ended = true;
  const p = timelineT.actors[0];
  if (timelineT.vow === "flare" && p.life > 0) {
    p.qi = Math.floor(p.qi / 2);
    p.stamina = Math.max(0, p.stamina - 30);
    p.life = Math.max(1, p.life - 20);
  }
  Tdoc("t-ending").hidden = false;
  Tdoc("t-ending").innerHTML =
    `<h2>${title}</h2><p>${why}</p>${timelineT.vow === "flare" ? "<p>회광반조의 대가로 기맥과 내공이 손상됐다. 두 계절 요양이 필요하다.</p>" : ""}<p>경험 ${p.experience} · ${timelineT.awakened ? "선후의 깨달음" : "서로의 선후수를 기억"} · ${p.arm === 2 ? "오른팔 상실 지속" : p.arm ? "오른팔 부상 지속" : "양팔 온전"}</p><p>다음 계절: ${p.life <= 0 ? (timelineT.mode === "spar" ? "휴식 후 수련" : "전사 / 생애 종료") : p.arm === 2 ? "두 계절 요양과 왼손 수련" : p.arm || p.leg ? "한 계절 요양" : "소모를 회복하고 다음 일정"}.</p><button id="t-again">같은 처지로 다시</button>`;
  Tdoc("t-again").onclick = beginT;
}
function paintT() {
  document.body.dataset.tempo = timelineT.mode;
  const s = timelineT,
    p = s.actors[0],
    foe =
      s.actors[targetT]?.life > 0 && !s.actors[targetT].side
        ? s.actors[targetT]
        : s.actors.find((a) => !a.side && a.life > 0) || s.actors[1];
  Tdoc("t-self").innerHTML =
    `<div class="identity"><img src="../../../art/chars/P_m2_2_sect.png" alt="무인"><div><h2>당신</h2><p>${T_REALMS[p.realm]} ${["초입", "완숙", "극"][+s.stage]}</p><p>${{ hero: "무인", soldier: "병사", leader: "지휘관", sage: "군사" }[s.role]}</p></div></div><div class="resources"><p class="${p.life < 30 ? "attention" : ""}">${stateT(p)}</p><p>단전 ${p.qiDepth}년 · 내공 ${Math.round(p.qi)}%<br>기력 ${Math.round(p.stamina)}%</p><p>${p.arm === 2 ? "오른팔 상실" : p.arm ? "오른팔 부상" : "양팔 온전"} · ${p.leg ? "다리 부상" : "보법 안정"}</p><p>${p.haste ? "신법 가속 중" : p.last ? `같은 초식 ${p.streak}회 연속` : "호흡 안정"}</p></div><div class="bonds">${s.actors
      .filter((a) => a.side && a !== p)
      .map((a) => `<p>${a.name} · ${stateT(a)}</p>`)
      .join(
        "",
      )}</div>${s.mode === "war" ? `<div class="far">원거리 전령<br>아군 ${s.army[0]} · 사기 ${s.morale[0]}<br>적군 ${s.army[1]} · 사기 ${s.morale[1]}</div>` : ["chase", "escape"].includes(s.mode) ? `<div class="far">거리: ${s.distance <= 1 ? "칼이 닿는 거리" : s.distance < 4 ? "몇 걸음 밖" : "기척이 멀어지는 거리"}</div>` : ""}<p class="note">같은 초식도 속공·강공에 따라 다음 순서가 달라집니다. 연속 사용은 호흡 부담을 늘립니다.</p>`;
  Tdoc("t-location").textContent =
    s.mode === "war"
      ? "동관 전선 · 주변 교전"
      : s.mode === "spar"
        ? "화산 산문 · 비무"
        : "섬서 산길";
  Tdoc("t-round").textContent = s.ended
    ? "대결 종료"
    : `제${s.playerActions + 1}합`;
  Tdoc("t-foe").innerHTML =
    `<img src="../../../art/chars/${s.actors.filter((a) => !a.side).indexOf(foe) === 0 ? "C14" : s.actors.filter((a) => !a.side).indexOf(foe) === 1 ? "N08" : "C04"}.png" alt="상대"><div><h2>${foe.name}</h2><p>${T_REALMS[foe.realm]} · ${stateT(foe)}</p><p>${foe.arm === 2 ? "오른팔 상실" : foe.arm ? "오른팔 부상" : "칼끝을 낮추고 다음 수를 기다린다"}</p></div>`;
  Tdoc("t-targets").innerHTML =
    s.actors.filter((a) => !a.side).length > 1
      ? s.actors
          .map((a, i) =>
            !a.side
              ? `<button data-target="${i}" class="${i === targetT ? "on" : ""}" ${a.life <= 0 || s.ended ? "disabled" : ""}>${a.name}${a.life <= 0 ? " · 쓰러짐" : ""}</button>`
              : "",
          )
          .join("")
      : "";
  const forecast =
    sectionT === "style" && editingT
      ? previewT(editingT, "normal")
      : currentOrderT();
  Tdoc("t-order").innerHTML = forecast
    .slice(0, 6)
    .map(
      (a, i) =>
        `<span class="${a.side ? "" : "hostile"}">${i + 1} ${a.name}</span>`,
    )
    .join("");
  Tdoc("t-narrative").replaceChildren();
  s.nowText.slice(-3).forEach((t) => {
    const n = document.createElement("p");
    n.textContent = t;
    Tdoc("t-narrative").append(n);
  });
  Tdoc("t-warning").textContent = s.ended
    ? ""
    : p.life < 25
      ? "다음 큰 일격을 버티기 어렵다. 강공의 빈틈을 감당할 수 있을까?"
      : p.realm + 2 <= foe.realm
        ? "두 경지의 벽. 순서를 앞당겨도 호신을 뚫기는 어렵다."
        : !s.joined &&
            s.clock >= 12 &&
            ["group", "melee", "war", "chase", "escape"].includes(s.mode)
          ? "산길 양쪽에서 발소리. 곧 새로운 인물이 닿는다."
          : "";
  Tdoc("t-back").hidden = sectionT === "root" || s.ended;
  Tdoc("t-prompt").textContent =
    sectionT === "arts"
      ? "어떤 초식을 펼칠까?"
      : sectionT === "style"
        ? "어떤 호흡으로 운용할까?"
        : sectionT === "defense"
          ? "어떻게 몸을 지킬까?"
          : "이번 수를 어떻게 낼까?";
  let choices = [];
  if (sectionT === "root") {
    const last = T_FORMS.find((f) => f.key === lastT.form),
      cost = Math.ceil(last.cost * T_STYLES[lastT.style].qi);
    choices = [
      {
        id: "repeat",
        name: `${last.name} · ${T_STYLES[lastT.style].label}`,
        text: "같은 운용으로 바로 한 수",
        disabled:
          p.qi < cost ||
          p.stamina < 6 ||
          (p.arm === 2 && last.key === "mountain"),
      },
      {
        id: "arts",
        name: "초식·속강 바꾸기",
        text: "다른 초식과 호흡을 고른다",
      },
      { id: "defense", name: "방어·회피", text: "받거나 비켜서 호흡을 고른다" },
      {
        id: "flee",
        name: "도망",
        text:
          s.mode === "spar" ? "비무를 그만둔다" : "선후의 틈으로 퇴로를 찾는다",
      },
    ];
  }
  if (sectionT === "arts")
    choices = T_FORMS.map((f) => ({
      id: "form-" + f.key,
      name: f.name,
      text:
        f.key === "return"
          ? "내력을 아끼는 기본 검격 · 기력만 추스름"
          : f.key === "heaven"
            ? "가속과 회피 · 추격/도주 거리 변화"
            : f.nature + "의 초식 · 속공/강공 운용",
      disabled: p.arm === 2 && f.key === "mountain",
    }));
  if (sectionT === "style")
    choices = Object.entries(T_STYLES).map(([key, st]) => ({
      id: "style-" + key,
      name: st.label,
      text: `내공 ${Math.ceil(editingT.cost * st.qi)}% · ${key === "agile" ? "가볍게 치고 빨리 돌아옴" : key === "strong" ? "무겁게 치고 늦게 돌아옴" : "위력과 호흡의 균형"}`,
      forecast: previewT(editingT, key)
        .slice(0, 4)
        .map((a) => a.name)
        .join(" → "),
      disabled: p.qi < Math.ceil(editingT.cost * st.qi) || p.stamina < 6,
    }));
  if (sectionT === "defense")
    choices = [
      { id: "guard", name: "받아내기", text: "기력만 추스르는 방어 태세" },
      {
        id: "evade",
        name: "비켜서기",
        text: "기력을 써 공격선과 협공에서 벗어남",
      },
      {
        id: "rest",
        name: "일검견제 · 평상",
        text: "내력 없이 칼끝으로 접근을 막는다",
      },
      { id: "back", name: "초식으로 돌아가기", text: "운용을 다시 살핀다" },
    ];
  Tdoc("t-actions").innerHTML = choices
    .map(
      (c) =>
        `<button data-action="${c.id}" ${s.ended || lockedT || c.disabled ? "disabled" : ""}><strong>${c.name}</strong><small>${c.text}</small>${c.forecast ? `<span class="preview">${c.forecast}</span>` : ""}</button>`,
    )
    .join("");
  Tdoc("t-advice").textContent = s.ended
    ? "결과가 아래에 남았습니다."
    : sectionT === "style"
      ? "각 운용 아래의 다음 순서를 보고 고르세요. 연속 사용 부담도 반영되어 있습니다."
      : "마지막 초식은 한 번에 다시 쓸 수 있습니다. 상황이 바뀌면 운용을 바꾸세요.";
}
Tdoc("t-actions").onclick = (e) => {
  const b = e.target.closest("[data-action]");
  if (!b || b.disabled || timelineT.ended || lockedT) return;
  const key = b.dataset.action;
  if (["arts", "defense"].includes(key)) {
    sectionT = key;
    paintT();
    return;
  }
  if (key === "repeat") {
    executeT(
      T_FORMS.find((f) => f.key === lastT.form),
      lastT.style,
    );
    return;
  }
  if (key.startsWith("form-")) {
    editingT = T_FORMS.find((f) => f.key === key.slice(5));
    sectionT = "style";
    paintT();
    return;
  }
  if (key.startsWith("style-")) {
    executeT(editingT, key.slice(6));
    return;
  }
  if (key === "back") {
    sectionT = "root";
    paintT();
    return;
  }
  if (key === "rest") {
    executeT(T_FORMS[3], "normal");
    return;
  }
  defenseT(key);
};
Tdoc("t-back").onclick = () => {
  sectionT = "root";
  paintT();
};
Tdoc("t-targets").onclick = (e) => {
  const b = e.target.closest("[data-target]");
  if (b && !b.disabled) {
    targetT = +b.dataset.target;
    paintT();
  }
};
Tdoc("t-open").onclick = () => Tdoc("t-settings").showModal();
Tdoc("t-cancel").onclick = () => Tdoc("t-settings").close();
Tdoc("t-form").onsubmit = (e) => {
  e.preventDefault();
  beginT();
  Tdoc("t-settings").close();
};
document.addEventListener("keydown", (e) => {
  if (
    Tdoc("t-settings").open ||
    /SELECT|INPUT/.test(e.target.tagName) ||
    e.repeat
  )
    return;
  if (e.key === "Escape") {
    sectionT = "root";
    paintT();
  }
  if (/^[1-4]$/.test(e.key))
    Tdoc("t-actions").querySelectorAll("button")[+e.key - 1]?.click();
});
beginT();
