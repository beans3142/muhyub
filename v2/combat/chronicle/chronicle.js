"use strict";
// Engine 2: independent generator of evolving V1-style clashes and interruptible policies.
const C = document.getElementById.bind(document),
  C_REALMS = [
    "삼류",
    "이류",
    "일류",
    "절정",
    "초절정",
    "화경",
    "현경",
    "생사경",
  ];
C("c-rank-options").innerHTML = C_REALMS.map(
  (r, i) => `<option value="${i}">${r}</option>`,
).join("");
C("c-enemy-options").innerHTML = C("c-rank-options").innerHTML;
C("c-rank-options").value = "2";
C("c-enemy-options").value = "2";
let chronicle,
  iterator,
  decision,
  automatic = false,
  fast = false,
  autoTimer = null,
  notice = "",
  generation = 0,
  stoppedByPointerC = false;
function chronicler(text, kind = "") {
  const li = document.createElement("li");
  li.innerHTML = `<small>第${chronicle.turn}合 · ${chronicle.phase}</small>`;
  li.append(document.createTextNode(text));
  C("c-record").prepend(li);
  chronicle.paragraphs.push({ text, kind });
}
function rngC() {
  chronicle.seed ^= chronicle.seed << 13;
  chronicle.seed ^= chronicle.seed >>> 17;
  chronicle.seed ^= chronicle.seed << 5;
  return (chronicle.seed >>> 0) / 4294967296;
}
function combatantC(name, r, side) {
  return {
    name,
    r,
    side,
    qiYears: [1, 10, 20, 40, 60, 110, 160, 260][r],
    condition: 100,
    inner: 100,
    strength: 100,
    arm: 0,
    leg: 0,
    poison: 0,
    read: 0,
  };
}
const C_ARTS = [
  { name: "매화검법", form: "변", grade: 4, practice: 0.7, cost: 9 },
  { name: "태산검법", form: "중", grade: 3, practice: 0.9, cost: 12 },
  { name: "유운검법", form: "묘", grade: 3, practice: 0.85, cost: 8 },
  { name: "일자전광검", form: "쾌", grade: 4, practice: 0.65, cost: 7 },
];
function learnedC(known) {
  return (known.grade * (0.4 + 0.6 * known.practice)) / 3;
}
function readArtC() {
  const s = chronicle,
    foeForm = ["쾌", "중", "변", "묘"][(s.turn - 1) % 4],
    counter = { 쾌: "묘", 중: "쾌", 변: "중", 묘: "변" }[foeForm];
  return s.knowledge > 0 || s.turn >= 3
    ? C_ARTS.find((a) => a.form === counter)
    : C_ARTS[0];
}
function potentialC(a) {
  return (
    Math.pow(5 + a.r * 0.6, a.r) *
    Math.pow(a.qiYears, 0.1) *
    (a.inner * 0.006 + 0.4) *
    (a.strength * 0.004 + 0.6) *
    (a.arm === 2 ? 0.42 : a.arm ? 0.78 : 1) *
    (a.artStrength || 1) *
    (a.purity || 1) *
    (a.weapon || 1)
  );
}
function readyC() {
  clearTimeout(autoTimer);
  generation++;
  automatic = false;
  notice = "";
  C("c-auto-status").textContent = "직접 공방을 고릅니다.";
  const f = Object.fromEntries(new FormData(C("c-form"))),
    p = +f.realm,
    er = +f.enemy;
  chronicle = {
    ...f,
    seed: +f.seed || 1490,
    turn: 1,
    phase: "대치",
    edge: 0,
    finished: false,
    paragraphs: [],
    stopped: new Set(),
    joined: false,
    knowledge: 0,
    awakened: false,
    exp: 0,
    distance: f.scene === "chase" ? 4 : f.scene === "escape" ? 1 : 0,
    men: [1200, 1200],
    morale: [80, 80],
    player: combatantC("당신", p, 1),
    foes: [combatantC("흑풍도객", er, 0)],
    friends: [],
  };
  if (["group", "melee", "war"].includes(f.scene))
    chronicle.foes.push(
      combatantC("측면 창수", Math.max(0, er - 1), 0),
      combatantC("퇴로의 검객", Math.max(0, er - 1), 0),
    );
  if (["melee", "war"].includes(f.scene))
    chronicle.friends.push(combatantC("서하림", p, 1));
  const b = chronicle.player;
  b.artStrength = learnedC(C_ARTS[0]);
  b.purity = +f.purity || 1;
  b.weapon = +f.weapon || 1;
  b.usingArt = C_ARTS[0].name;
  chronicle.foes.forEach((a) => (a.artStrength = 1));
  if (f.body === "drained") {
    b.inner = 4;
    b.strength = 7;
  }
  if (f.body === "arm") {
    b.arm = 1;
    b.condition = 75;
  }
  if (f.body === "amputated") {
    b.arm = 2;
    b.condition = 70;
  }
  if (f.body === "leg") b.leg = 1;
  C("c-record").replaceChildren();
  C("c-result").hidden = true;
  chronicler(
    f.scene === "spar"
      ? "상대가 예를 갖추고 검을 세웠다. 배운 무공을 시험할 자리다."
      : f.scene === "war"
        ? "적 선봉장이 진 앞에서 칼을 뽑았다. 멀리서는 북과 쇠붙이 소리가 겹쳐 울린다."
        : "길이 좁아지는 곳에서 칼이 길을 막았다. 물러날 곳부터 살핀다.",
  );
  iterator = clashesC();
  decision = iterator.next().value;
  renderC();
}
function optionsC() {
  const s = chronicle,
    p = s.player;
  if (s.scene === "chase")
    return [
      {
        key: "move",
        title: "경공으로 거리를 좁힌다",
        hint: "다친 다리는 오래 달리지 못한다",
      },
      {
        key: "strike",
        title: "닿는 거리에서 초식을 낸다",
        hint: "멀면 검이 닿지 않는다",
      },
      {
        key: "breathe",
        title: "호흡을 되찾는다",
        hint: "도망자는 더 멀어진다",
      },
      {
        key: "leave",
        title: "추격을 거둔다",
        hint: "상처와 남은 힘을 보전한다",
      },
    ];
  if (s.scene === "escape")
    return [
      {
        key: "move",
        title: "공격선을 비켜 퇴로로 달린다",
        hint: "기력을 써 추적을 끊는다",
      },
      {
        key: "strike",
        title: "추격자를 쳐서 늦춘다",
        hint: "쓰러뜨리면 퇴로가 열린다",
      },
      {
        key: "breathe",
        title: "받아내며 숨을 고른다",
        hint: "거리보다 호흡을 지킨다",
      },
      {
        key: "leave",
        title: "동료 엄호 아래 이탈한다",
        hint: "엄호나 지형이 필요하다",
      },
    ];
  if (s.turn === 1 && s.foes.length === 1)
    return [
      {
        key: "strike",
        title:
          s.ready === "unseen"
            ? "숨긴 첫 수로 급습한다"
            : "정면으로 초식을 펼친다",
        hint: "기세와 경지로 맞선다",
      },
      {
        key: "read",
        title: "비껴서며 검로를 읽는다",
        hint: "다음 공방의 빈틈을 찾는다",
      },
      {
        key: "breathe",
        title: "검을 세워 받아낸다",
        hint: "호흡을 고르고 손상을 줄인다",
      },
      {
        key: "leave",
        title: s.scene === "spar" ? "예를 갖추어 그만둔다" : "물러날 틈을 본다",
        hint:
          s.scene === "spar"
            ? "승부를 양보한다"
            : "퇴로가 막혔으면 쉽게 벗어나지 못한다",
      },
    ];
  const alive = s.foes.filter((a) => a.condition > 0),
    ally = s.friends.find((a) => a.condition > 0);
  return [
    {
      key: "strike",
      title:
        s.edge >= 2
          ? "읽어낸 빈틈에 결착을 낸다"
          : s.turn % 2
            ? "낮춘 검끝을 바꾸어 찌른다"
            : "기운을 모아 병기를 눌러 간다",
      hint: "초식으로 기세를 빼앗는다",
    },
    {
      key: alive.length > 1 ? "move" : "read",
      title:
        alive.length > 1
          ? s.ready === "gate"
            ? "길목을 지켜 협공을 끊는다"
            : "측면으로 돌아 포위를 흔든다"
          : "받아 흘리며 다음 수를 읽는다",
      hint:
        alive.length > 1
          ? "동시에 붙는 적을 줄인다"
          : "같은 검로의 반복을 간파한다",
    },
    {
      key: ally ? "cover" : "breathe",
      title: ally
        ? `${ally.name}의 빈틈을 덮는다`
        : "병기를 짧게 잡고 숨을 고른다",
      hint: ally
        ? "동료가 숨을 고를 시간을 번다"
        : "큰 초식 없이 기력만 추스른다",
    },
    {
      key: "leave",
      title: s.scene === "spar" ? "비무를 그만둔다" : "퇴로를 열어 물러난다",
      hint: "이미 벌린 틈과 동료의 엄호를 이용한다",
    },
  ];
}
function* clashesC() {
  while (!chronicle.finished) {
    yield optionsC();
  }
}
function hurtC(person, amount, exposed) {
  if (amount <= 0) return;
  person.condition = Math.max(0, person.condition - amount);
  if (chronicle.scene !== "spar" && amount >= 24 && exposed) {
    if (person.arm === 0) {
      person.arm = 1;
      chronicler(
        `${person.name}의 팔에 깊은 검흔이 남았다. 같은 자리로 또 받으면 팔을 잃을 위험이 있다.`,
        "danger",
      );
    } else if (person.arm === 1) {
      person.arm = 2;
      chronicler(
        `${person.name}의 오른팔이 끊겼다. 왼손으로 병기를 고쳐 쥔다.`,
        "danger",
      );
    }
  }
  if (
    person.condition <= 0 &&
    chronicle.scene === "war" &&
    !person.casualtyRecorded
  ) {
    person.casualtyRecorded = true;
    const side = person.side ? 0 : 1;
    chronicle.morale[side] = Math.max(0, chronicle.morale[side] - 30);
    chronicle.men[side] = Math.max(0, chronicle.men[side] - 90);
    chronicler(
      `${person.name}의 패배가 전해졌다. ${person.side ? "아군" : "적군"}의 사기가 꺾이며 선봉이 밀려난다.`,
    );
  }
}
function resolveC(key) {
  const s = chronicle,
    p = s.player;
  if (s.finished) return;
  s.paragraphs = [];
  s.phase =
    s.turn === 1
      ? "대치"
      : s.edge >= 2
        ? "전환점"
        : p.condition < 35
          ? "마지막 한 수"
          : "교전";
  if (key === "leave") {
    if (s.scene === "spar") {
      endC("항복", "검을 내리고 예를 갖추었다.");
      return;
    }
    if (s.scene === "chase") {
      endC(
        "추격을 거두었다",
        "도망자의 행방을 놓쳤지만 무리해서 뒤쫓지 않았다.",
      );
      return;
    }
    if (
      s.distance >= 2 ||
      s.ready === "gate" ||
      s.friends.some((a) => a.condition > 0) ||
      p.r >= s.foes[0].r + 1
    ) {
      endC("도주 성공", "확보한 퇴로와 엄호를 이용해 몸을 뺐다.");
      return;
    }
    s.distance++;
    chronicler(
      "물러서려 했지만 적의 칼이 퇴로를 좁혔다. 한 번 더 틈을 만들어야 한다.",
      "danger",
    );
    interruptC("blocked", "퇴로가 막혔다. 직접 다음 수를 고르세요.");
  }
  let protectedTurn = false;
  if (key === "breathe" || key === "cover") {
    p.strength = Math.min(100, p.strength + 17);
    protectedTurn = true;
    chronicler(
      key === "cover"
        ? "동료의 옆을 막아 주며 호흡을 맞췄다. 병기를 거두는 틈이 생겼다."
        : "큰 초식을 거두고 검 한 자루로 받아냈다. 팔의 힘을 추스른다. 소모한 내력은 돌아오지 않는다.",
    );
    s.knowledge++;
  }
  if (key === "read") {
    p.strength = Math.max(0, p.strength - 4);
    s.edge = Math.min(5, s.edge + 0.8);
    s.knowledge++;
    protectedTurn = true;
    chronicler(
      "첫 수를 비껴 흘리고 어깨와 뒷발을 보았다. 검을 거둘 때마다 드러나는 틈이 있다.",
    );
  }
  if (key === "move") {
    if (p.strength < 8) {
      chronicler(
        "다리가 풀려 원하는 자리를 잡지 못했다. 먼저 호흡을 되찾아야 한다.",
        "danger",
      );
    } else {
      p.strength -= 8;
      s.edge = Math.min(5, s.edge + 0.5);
      protectedTurn = true;
      s.distance += s.scene === "chase" ? (p.leg ? -1 : -2) : p.leg ? 1 : 2;
      chronicler(
        p.leg
          ? "다친 다리를 끌며 반 걸음 비켜섰다."
          : "보법으로 옆을 잡았다. 겹쳐 오던 공격선이 서로 엇갈렸다.",
      );
    }
  }
  const target = s.foes.find((a) => a.condition > 0);
  if (key === "strike" && target) {
    if (s.scene === "chase" && s.distance > 1) {
      chronicler("검이 닿기에는 멀다. 경공으로 먼저 거리를 좁혀야 한다.");
      p.strength = Math.max(0, p.strength - 5);
    } else if (p.inner < readArtC().cost || p.strength < 8) {
      chronicler(
        "내공이 끊겨 큰 초식 대신 짧은 견제만 냈다. 내력을 아끼는 기본 병기술로 버텨야 한다.",
        "danger",
      );
      p.strength = Math.max(0, p.strength - 3);
      if (target && p.strength >= 3)
        hurtC(
          target,
          Math.max(0, Math.min(30, 9 * Math.pow(3, p.r - target.r))),
          false,
        );
    } else {
      const art = readArtC(),
        foeForm = ["쾌", "중", "변", "묘"][(s.turn - 1) % 4];
      p.artStrength = learnedC(art);
      if (p.usingArt !== art.name)
        chronicler(
          `상대의 ${foeForm} 검로를 읽고 「${p.usingArt}」에서 「${art.name}」으로 바꾸어 잡았다.`,
        );
      p.usingArt = art.name;
      p.inner = Math.max(0, p.inner - art.cost);
      p.strength -= 8;
      chronicler(
        `「${art.name}」의 ${art.form} 초식을 펼쳤다. 성취와 내공의 내실, 병기의 힘이 함께 실린다.`,
      );
      let mine =
          potentialC(p) *
          (1 + Number(s.stage) * 0.14) *
          (1 + s.edge * 0.18) *
          (s.knowledge > 0 || s.turn >= 3 ? 1.2 : 1),
        theirs = potentialC(target);
      if (s.ready === "unseen" && s.turn === 1) mine *= 5;
      if (s.ready === "venom" && target.poison) theirs *= 0.4;
      if (s.resolve === "desperate") mine *= 1.5;
      if (s.resolve === "mutual") mine *= 2;
      if (s.resolve === "flare") mine *= s.turn <= 4 ? 3 : 0.5;
      const slope = 2 + Math.max(p.r, target.r) * 0.4,
        odds = 1 / (1 + Math.pow(theirs / Math.max(0.01, mine), slope));
      const roll = rngC();
      if (p.r >= 4 && p.r >= target.r + 2) {
        s.foes
          .filter((a) => a.condition > 0 && a.r <= p.r - 2)
          .forEach((a) => hurtC(a, 110, true));
        chronicler(
          "검기가 길목을 가로질렀다. 하수들은 첫 수를 보지도 못한 채 병기를 놓쳤다.",
        );
        s.exp += 12;
      } else if (roll < odds) {
        const strong = roll < odds * 0.4;
        const surprise = s.ready === "unseen" && s.turn === 1;
        hurtC(
          target,
          surprise ? 50 : strong ? 35 : 27,
          strong && s.turn % 2 === 0,
        );
        if (surprise) {
          target.stagger = true;
          chronicler("기척을 숨긴 첫 초식이 상대의 첫 반격을 끊었다.");
        }
        s.edge = Math.min(5, s.edge + (surprise ? 1.5 : 0.5));
        chronicler(
          strong
            ? "읽어 둔 빈틈으로 초식이 깊게 들어갔다. 상대의 자세가 통째로 무너졌다."
            : "검을 맞댄 자리에서 힘을 모아 밀었다. 상대의 옷자락에 검흔이 남았다.",
        );
        s.exp += 5;
        if (s.ready === "venom") {
          target.poison++;
          chronicler("칼끝의 독이 상처를 타고 들어간다.");
        }
      } else {
        hurtC(target, odds > 0.15 ? 7 : 0, false);
        s.edge = Math.max(-3, s.edge - 0.4);
        chronicler(
          odds < 0.05
            ? "정면의 호신을 뚫지 못했다. 초식보다 경지의 벽이 먼저 닿는다."
            : "변화를 따라간 상대가 검끝을 흘려냈다. 무리한 다음 수는 거두었다.",
        );
      }
      if (s.resolve === "mutual") {
        hurtC(p, 7, false);
        chronicler("동귀어진으로 내던진 몸에 내상이 쌓였다.", "danger");
      }
    }
  }
  // Separate participants and local pressure replace mean power times headcount.
  const foes = s.foes.filter((a) => a.condition > 0);
  const press =
    s.ready === "gate" || key === "move" ? foes.slice(0, 1) : foes.slice(0, 3);
  press.forEach((enemy, i) => {
    if (enemy.stagger) {
      enemy.stagger = false;
      chronicler(`${enemy.name}이 기습에 밀려 반격할 호흡을 놓쳤다.`);
      return;
    }
    if (enemy.poison) {
      hurtC(enemy, enemy.poison * 4, false);
      enemy.inner = Math.max(0, enemy.inner - 10);
      if (enemy.condition <= 0) return;
    }
    if (enemy.strength < 8) {
      enemy.strength = Math.min(100, enemy.strength + 17);
      chronicler(`${enemy.name}도 숨이 달려 초식을 거두었다.`);
      return;
    }
    if (s.scene === "chase" && s.distance > 1) return;
    if (s.scene === "escape" && s.distance > 3) return;
    enemy.inner = Math.max(0, enemy.inner - 8);
    enemy.strength -= 6;
    let ratio = potentialC(enemy) / Math.max(0.01, potentialC(p)),
      amount =
        ratio > 8
          ? 36
          : ratio > 2
            ? 29
            : ratio > 0.65
              ? 19
              : ratio > 0.12
                ? 7
                : 0;
    if (protectedTurn) amount *= 0.34;
    if (s.resolve === "prudent") amount *= 0.8;
    if (s.office === "soldier" && s.friends.some((a) => a.condition > 0))
      amount *= 0.7;
    const ally = s.friends.find((a) => a.condition > 0);
    if (ally && i > 0 && key !== "cover") {
      hurtC(ally, amount * 1.2, !protectedTurn);
      chronicler(`${ally.name}이 ${enemy.name}의 측면 공격을 대신 받았다.`);
    } else {
      hurtC(p, amount, key === "strike");
      if (amount >= 12 || (i > 0 && amount > 0))
        chronicler(
          i
            ? "뒤따른 협공이 옆구리를 파고들었다."
            : "반격이 몸에 닿아 호흡이 흔들렸다.",
          "danger",
        );
    }
  });
  s.friends
    .filter((a) => a.condition > 0)
    .forEach((a) => {
      const foe = s.foes.find((b) => b.condition > 0);
      if (!foe) return;
      if (key === "cover") {
        a.strength = Math.min(100, a.strength + 10);
      } else if (a.inner >= 8) {
        const delta = a.r - foe.r;
        hurtC(
          foe,
          delta >= 2 ? 105 : delta >= 0 ? 16 : delta === -1 ? 5 : 0,
          false,
        );
        a.inner -= 8;
        chronicler(`${a.name}이 맞은편 검을 묶어 주었다.`);
      }
    });
  if (s.scene === "chase") s.distance++;
  if (s.scene === "escape")
    s.distance = Math.max(0, s.distance - (p.r < s.foes[0].r ? 2 : 1));
  if (s.scene === "war") {
    s.men = s.men.map((n) => Math.max(0, n - 22));
    if (s.office === "commander" && key === "cover") {
      s.morale[0] = Math.min(100, s.morale[0] + 5);
      chronicler("엄호 명령을 받은 부대가 대열을 추슬렀다.");
    }
    if (s.office === "advisor" && key === "move") {
      s.morale[1] = Math.max(0, s.morale[1] - 6);
      chronicler("거짓 퇴각을 따라 나온 적 선봉을 복병이 끊었다.");
    }
  }
  if (s.resolve === "flare" && s.turn > 4) {
    hurtC(p, 12, false);
    chronicler("회광반조가 기맥을 태웠다. 오래 버틸 수 없다.", "danger");
  }
  if (
    !s.awakened &&
    s.turn >= 4 &&
    s.knowledge >= 3 &&
    (p.condition < 75 || target?.r >= p.r) &&
    rngC() < 0.55
  ) {
    s.awakened = true;
    s.edge = Math.min(5, s.edge + 2);
    s.exp += 20;
    chronicler(
      "받아낸 검로의 끝이 보인다. 간파의 깨달음이 초식의 길을 열었다. 상처는 그대로다.",
    );
    interruptC(
      "insight",
      "싸움 속에서 깨달음이 왔습니다. 달라진 상황을 확인하세요.",
    );
  }
  if (p.condition < 40)
    interruptC("wound", "몸이 위태롭습니다. 자동 진행을 멈췄습니다.");
  for (const friend of s.friends)
    if (friend.condition > 0 && friend.condition < 35)
      interruptC(
        "friend-" + friend.name,
        `${friend.name}이 위험합니다. 엄호 여부를 직접 고르세요.`,
      );
  concludeC();
  if (!s.finished) {
    s.turn++;
    if (
      s.turn === 3 &&
      !s.joined &&
      ["group", "melee", "war", "chase", "escape"].includes(s.scene)
    ) {
      s.joined = true;
      s.foes.push(combatantC("난입한 혈도객", s.foes[0].r, 0));
      s.friends.push(combatantC("백의검수", p.r, 1));
      chronicler(
        "혈도객이 퇴로에 난입했다. 백의검수가 달려와 아군에 합류한다.",
        "danger",
      );
      interruptC(
        "arrival",
        "새 적과 아군이 도착했습니다. 전황을 다시 살피세요.",
      );
    }
    if (s.turn > 20)
      endC("대치 끝에 철수", "더는 이득을 보기 어려워 양측이 싸움을 거두었다.");
  }
}
function interruptC(id, text) {
  if (!automatic || chronicle.stopped.has(id)) return;
  chronicle.stopped.add(id);
  if (automatic) {
    automatic = false;
    clearTimeout(autoTimer);
    notice = text;
    C("c-auto-status").textContent = text;
  }
}
function concludeC() {
  const s = chronicle,
    p = s.player;
  if (s.scene === "war")
    for (const a of [p, ...s.foes, ...s.friends])
      if (a.condition <= 0 && !a.casualtyRecorded) {
        a.casualtyRecorded = true;
        const side = a.side ? 0 : 1;
        s.morale[side] = Math.max(0, s.morale[side] - 30);
        s.men[side] = Math.max(0, s.men[side] - 90);
        chronicler(`${a.name}의 쓰러짐이 전해져 그쪽 선봉의 사기가 꺾였다.`);
      }
  if (p.condition <= 0)
    return endC(
      s.scene === "spar" ? "패 · 제압" : "대패",
      s.scene === "spar"
        ? "상대가 칼을 거두었다."
        : "몸과 호흡이 적의 공세를 버티지 못했다.",
    );
  if (s.scene === "escape" && s.distance >= 6)
    return endC("도주 성공", "적의 기척 밖으로 벗어나 추격을 끊었다.");
  if (s.scene === "chase" && s.foes[0].condition <= 0)
    return endC("추격 성공", "도망자가 빠져나가기 전에 붙잡았다.");
  if (s.scene === "chase" && s.distance >= 8)
    return endC("추격 실패", "도망자가 대숲 너머로 사라졌다.");
  if (s.scene === "escape" && s.foes.every((a) => a.condition <= 0))
    return endC("도주 성공", "추격자들이 쓰러져 퇴로가 완전히 열렸다.");
  if (s.foes.every((a) => a.condition <= 0))
    return endC(
      p.condition > 65 ? "대승" : p.condition > 30 ? "승" : "신승",
      "교전하던 적이 모두 검을 놓았다.",
    );
  if (s.scene === "war") {
    if (s.morale[1] <= 0)
      endC("전장 승리", "고수들의 패배가 적 전선의 붕괴로 번졌다.");
    else if (s.morale[0] <= 0)
      endC("전장 패배", "주변의 싸움보다 먼저 아군 전선이 무너졌다.");
  }
}
function endC(title, reason) {
  if (chronicle.finished) return;
  chronicle.finished = true;
  automatic = false;
  clearTimeout(autoTimer);
  notice = "";
  const p = chronicle.player;
  if (chronicle.resolve === "flare" && p.condition > 0) {
    p.inner = Math.floor(p.inner / 2);
    p.strength = Math.max(0, p.strength - 30);
    p.condition = Math.max(1, p.condition - 20);
  }
  C("c-result").hidden = false;
  C("c-result").innerHTML =
    `<h2>${title}</h2><p>${reason}</p>${chronicle.resolve === "flare" ? "<p>회광반조의 대가로 기맥과 내공이 손상됐다. 두 계절 요양이 필요하다.</p>" : ""}<p>경험 ${chronicle.exp} · ${chronicle.awakened ? "간파의 깨달음" : "마주한 검로를 수련에 반영"} · ${p.arm === 2 ? "오른팔 상실 지속" : p.arm ? "오른팔 부상 지속" : "양팔 온전"}</p><p>다음 계절: ${p.condition <= 0 ? (chronicle.scene === "spar" ? "휴식 후 다시 수련" : "전사 / 생애 종료") : p.arm === 2 ? "두 계절 요양과 왼손 수련" : p.arm || p.leg ? "한 계절 요양" : "소모 회복 후 다음 일정"}.</p><button id="c-again">같은 처지로 다시</button>`;
  C("c-again").onclick = readyC;
}
function chooseC(key, fromAuto = false) {
  if (chronicle.finished) return;
  if (!fromAuto) {
    automatic = false;
    clearTimeout(autoTimer);
    notice = "";
  }
  resolveC(key);
  if (!chronicle.finished) decision = iterator.next().value;
  renderC();
  if (automatic) scheduleC();
}
function policyC() {
  const s = chronicle,
    p = s.player,
    choices = decision.map((c) => c.key),
    policy = C("c-policy").value;
  if (s.scene === "escape" && choices.includes("move")) return "move";
  if (s.scene === "chase" && s.distance > 1) return "move";
  if (p.strength < 14) return choices.includes("breathe") ? "breathe" : "cover";
  if (
    policy === "cover" &&
    s.friends.some((a) => a.condition < 70 && a.condition > 0) &&
    choices.includes("cover")
  )
    return "cover";
  if (policy === "survive" && p.condition < 45) return "leave";
  if (policy === "balanced" && s.edge < 1 && choices.includes("read"))
    return "read";
  return "strike";
}
function scheduleC() {
  clearTimeout(autoTimer);
  const token = generation;
  autoTimer = setTimeout(
    () => {
      if (token === generation && automatic && !chronicle.finished) {
        if (
          chronicle.player.condition < 40 &&
          !chronicle.stopped.has("wound")
        ) {
          interruptC("wound", "몸이 위태롭습니다. 다음 수를 직접 고르세요.");
          renderC();
          return;
        }
        chooseC(policyC(), true);
      }
    },
    fast ? 180 : 700,
  );
}
function describeC(a) {
  return a.condition <= 0
    ? "쓰러짐"
    : a.condition < 25
      ? "서 있기조차 위태롭다"
      : a.condition < 50
        ? "깊은 상처와 거친 숨"
        : a.condition < 100
          ? "옷자락에 검흔"
          : "자세가 온전하다";
}
function renderC() {
  document.body.dataset.chapter = chronicle.scene;
  const s = chronicle,
    p = s.player,
    e = s.foes.find((a) => a.condition > 0) || s.foes[0];
  C("c-realm").textContent =
    C_REALMS[p.r] + " " + ["초입", "완숙", "극"][+s.stage];
  C("c-role").textContent = {
    martial: "무인",
    soldier: "병사",
    commander: "지휘관",
    advisor: "군사",
  }[s.office];
  C("c-body").innerHTML =
    `<p class="${p.condition < 40 ? "warn" : ""}">${describeC(p)}</p><p>단전 ${p.qiYears}년 · 내공 ${Math.round(p.inner)}%<br>기력 ${Math.round(p.strength)}%</p><p>${p.arm === 2 ? "오른팔 상실 · 왼손 전환" : p.arm ? "오른팔 부상" : "양팔 온전"} · ${p.leg ? "다리 부상" : "보법 안정"}</p><small>주무공 ${p.usingArt} · ${p.purity > 1 ? "정순한 내공" : "보통의 내실"} · ${p.weapon > 1 ? "명품 병기" : "평범한 병기"}<br>${s.edge >= 2 ? "읽어낸 빈틈이 있다" : s.edge < 0 ? "기세를 빼앗겼다" : "호흡을 다투고 있다"}</small>`;
  C("c-phase").textContent = s.phase;
  C("c-count").textContent = s.finished ? "대결 종료" : `제${s.turn}합`;
  C("c-foe").innerHTML =
    `<img src="../../../art/chars/${s.foes.indexOf(e) === 0 ? "C14" : s.foes.indexOf(e) === 1 ? "N08" : "C04"}.png" alt="상대"><div><h2>${e.name}</h2><p>${C_REALMS[e.r]} · ${describeC(e)}</p><p>${s.foes.length > 1 ? `적 ${s.foes.filter((a) => a.condition > 0).length}명 교전 중 · 측면과 퇴로에서 압박` : s.scene === "spar" ? "외부 개입 없는 일대일 비무" : "당신 앞의 한 사람"}${s.ready === "gate" ? " · 좁은 길목" : ""}</p></div>`;
  C("c-company").innerHTML = s.friends.length
    ? "<b>곁의 동료</b>" +
      s.friends.map((a) => `<p>${a.name} · ${describeC(a)}</p>`).join("")
    : "";
  C("c-remote").hidden = !["war", "chase", "escape"].includes(s.scene);
  C("c-remote").textContent =
    s.scene === "war"
      ? `원거리 전령: 아군 ${s.men[0]} · 사기 ${s.morale[0]} / 적 ${s.men[1]} · 사기 ${s.morale[1]}`
      : `${s.scene === "chase" ? "도망자" : "추격자"}와의 거리: ${s.distance <= 1 ? "칼이 닿는다" : s.distance < 4 ? "몇 걸음 밖" : "기척이 멀어진다"}`;
  C("c-text").replaceChildren();
  s.paragraphs.slice(-3).forEach(({ text, kind }) => {
    const p = document.createElement("p");
    p.textContent = text;
    if (kind === "danger") p.className = "urgent";
    C("c-text").append(p);
  });
  if (notice) {
    const p = document.createElement("p");
    p.className = "urgent";
    p.textContent = notice;
    C("c-text").append(p);
  } else if (!s.finished && p.r + 2 <= e.r) {
    const p = document.createElement("p");
    p.className = "urgent";
    p.textContent = "두 경지의 벽. 정면에서 계속 맞서면 버티기 어렵다.";
    C("c-text").append(p);
  }
  C("c-choice-title").textContent = automatic
    ? "방침에 따라 다음 공방을 운용합니다. 행동을 누르면 직접 개입합니다."
    : "이번 공방에서 무엇을 할까?";
  C("c-choices").innerHTML = (decision || [])
    .map(
      (c, i) =>
        `<button data-key="${c.key}" ${s.finished ? "disabled" : ""}><b>${i + 1}. ${c.title}</b><small>${c.hint}</small></button>`,
    )
    .join("");
  C("c-auto").textContent = s.finished
    ? "공방 종료"
    : automatic
      ? "맡기기 중단"
      : notice
        ? "확인하고 다시 맡기기"
        : "방침대로 맡기기";
  C("c-auto").disabled = s.finished;
  C("c-auto-status").textContent = s.finished
    ? "전투의 결과가 남았습니다."
    : notice ||
      (automatic
        ? "안전 중단: 난입 · 중상 · 동료 위기 · 깨달음 · 퇴로 봉쇄"
        : "직접 공방을 고릅니다.");
}
C("c-choices").onclick = (e) => {
  const b = e.target.closest("[data-key]");
  if (b) chooseC(b.dataset.key);
};
C("c-auto").onclick = () => {
  if (chronicle.finished) return;
  if (stoppedByPointerC) {
    stoppedByPointerC = false;
    automatic = false;
  } else automatic = !automatic;
  notice = "";
  renderC();
  if (automatic) scheduleC();
  else clearTimeout(autoTimer);
};
C("c-pace").onclick = () => {
  fast = !fast;
  C("c-pace").textContent = "빠르기 · " + (fast ? "빠르게" : "차분히");
  if (automatic) scheduleC();
};
C("c-config-open").onclick = () => {
  automatic = false;
  clearTimeout(autoTimer);
  renderC();
  C("c-config").showModal();
};
C("c-cancel").onclick = () => C("c-config").close();
C("c-form").onsubmit = (e) => {
  e.preventDefault();
  readyC();
  C("c-config").close();
};
document.addEventListener("keydown", (e) => {
  if (C("c-config").open || /INPUT|SELECT/.test(e.target.tagName) || e.repeat)
    return;
  if (/^[1-4]$/.test(e.key)) {
    const key = decision?.[+e.key - 1]?.key;
    if (key) chooseC(key);
  }
});
document.addEventListener(
  "pointerdown",
  (e) => {
    if (!automatic) return;
    automatic = false;
    clearTimeout(autoTimer);
    stoppedByPointerC = !!e.target.closest("#c-auto");
    notice = "직접 조작하여 자동 진행을 멈췄습니다.";
    C("c-auto").textContent = "방침대로 맡기기";
    C("c-auto-status").textContent = notice;
    C("c-choice-title").textContent = "이번 공방에서 무엇을 할까?";
  },
  true,
);
document.addEventListener(
  "pointerup",
  () =>
    setTimeout(() => {
      stoppedByPointerC = false;
    }, 0),
  true,
);
document.addEventListener(
  "pointercancel",
  () => {
    stoppedByPointerC = false;
  },
  true,
);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && automatic) {
    automatic = false;
    clearTimeout(autoTimer);
    notice = "화면을 벗어나 자동 진행을 멈췄습니다.";
    renderC();
  }
});
readyC();
