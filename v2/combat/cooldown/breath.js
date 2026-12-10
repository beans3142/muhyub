"use strict";
// Engine 5. A text-only cooldown reactor inspired by researched timing, written independently.
const Breathe = {
  el(id) {
    return document.getElementById(id);
  },
  names: ["삼류", "이류", "일류", "절정", "초절정", "화경", "현경", "생사경"],
  state: null,
  menu: false,
  flowing: false,
  previous: 0,
  renderAt: 0,
  focus: 0,
  create(name, tier, side, next) {
    return {
      name,
      tier,
      side,
      next,
      depth: [1, 10, 20, 40, 60, 110, 160, 260][tier],
      life: 100,
      inner: 100,
      breath: 100,
      arm: 0,
      leg: 0,
      poison: 0,
      attacks: 0,
    };
  },
  log(text) {
    const s = this.state;
    s.latest.push(text);
    const p = document.createElement("p");
    const small = document.createElement("small");
    small.textContent = `호흡 ${s.time.toFixed(1)} · 제${Math.max(1, Math.ceil(s.time / 3))}합`;
    p.append(small, document.createTextNode(text));
    this.el("b-record").prepend(p);
  },
  random() {
    this.state.seed = (Math.imul(this.state.seed, 22695477) + 1) >>> 0;
    return this.state.seed / 4294967296;
  },
  init() {
    for (const id of ["b-rank", "b-rival"]) {
      this.el(id).innerHTML = this.names
        .map((n, i) => `<option value="${i}">${n}</option>`)
        .join("");
      this.el(id).value = "2";
    }
    this.el("b-configure").onclick = () => {
      this.flowing = false;
      this.draw();
      this.el("b-settings").showModal();
    };
    this.el("b-cancel").onclick = () => this.el("b-settings").close();
    this.el("b-form").onsubmit = (e) => {
      e.preventDefault();
      this.reset();
      this.el("b-settings").close();
    };
    this.el("b-flow").onclick = () => {
      if (this.state.finished) return;
      this.flowing = !this.flowing;
      this.previous = performance.now();
      this.draw();
    };
    this.el("b-back").onclick = () => {
      this.menu = false;
      this.draw();
    };
    this.el("b-actions").onclick = (e) => {
      const b = e.target.closest("[data-breath]");
      if (b && !b.disabled) this.act(b.dataset.breath);
    };
    this.el("b-enemies").onclick = (e) => {
      const b = e.target.closest("[data-enemy]");
      if (b && !b.disabled) {
        this.focus = +b.dataset.enemy;
        this.draw();
      }
    };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.flowing) {
        this.flowing = false;
        this.log(
          "잠시 시선을 돌렸다. 싸움의 시간을 멈추고 현재 공방을 보전했다.",
        );
        this.draw();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (
        this.el("b-settings").open ||
        /INPUT|SELECT/.test(e.target.tagName) ||
        e.repeat
      )
        return;
      if (e.key === "Escape") {
        this.menu = false;
        this.draw();
      }
      if (/^[1-4]$/.test(e.key))
        this.el("b-actions").querySelectorAll("button")[+e.key - 1]?.click();
    });
    this.reset();
    requestAnimationFrame((t) => this.frame(t));
  },
  reset() {
    const c = Object.fromEntries(new FormData(this.el("b-form"))),
      r = +c.rank,
      e = +c.enemy;
    this.state = {
      ...c,
      seed: +c.seed || 1490,
      time: 0,
      finished: false,
      latest: [],
      cool: { sword: 0, seal: 0, meditate: 0, guard: 0, evade: 0, run: 0 },
      guardUntil: 0,
      evadeUntil: 0,
      exposedUntil: 0,
      observed: new Set(),
      awakening: false,
      insight: 0,
      experience: 0,
      joined: false,
      distance: c.mode === "chase" ? 4 : c.mode === "escape" ? 1 : 0,
      escape: 0,
      nextReport: 6,
      nextPoison: 3,
      army: [1200, 1200],
      spirit: [80, 80],
      you: this.create("당신", r, 1, 0),
      enemies: [this.create("흑풍도객", e, 0, 3)],
      friends: [],
    };
    if (["group", "melee", "war"].includes(c.mode))
      this.state.enemies.push(
        this.create("측면 창수", Math.max(0, e - 1), 0, 4),
        this.create("흑의검객", Math.max(0, e - 1), 0, 5),
      );
    if (["melee", "war"].includes(c.mode))
      this.state.friends.push(this.create("서하림", r, 1, 3.5));
    const p = this.state.you;
    if (c.body === "exhausted") {
      p.inner = 4;
      p.breath = 7;
    }
    if (c.body === "arm") {
      p.arm = 1;
      p.life = 75;
    }
    if (c.body === "lost") {
      p.arm = 2;
      p.life = 70;
    }
    if (c.body === "leg") p.leg = 1;
    this.menu = false;
    this.flowing = false;
    this.focus = 0;
    this.el("b-result").hidden = true;
    this.el("b-record").replaceChildren();
    this.log(
      "검을 거둔 뒤의 짧은 숨. 다음 초식을 쓸 수 있는 때와 적이 닿을 때를 함께 읽는다.",
    );
    this.draw();
  },
  ready(key) {
    return this.state.cool[key] <= this.state.time;
  },
  act(key) {
    const s = this.state,
      p = s.you;
    if (s.finished) return;
    if (key === "maneuver") {
      this.menu = true;
      this.draw();
      return;
    }
    if (key === "back") {
      this.menu = false;
      this.draw();
      return;
    }
    if (!this.ready(key) && key !== "meditate") return;
    s.latest = [];
    if (key === "meditate") {
      if (this.ready(key)) {
        p.breath = Math.min(100, p.breath + 23);
        s.cool.meditate = s.time + 4;
        s.exposedUntil = s.time + 1.5;
        this.log(
          "병기를 흘리며 한 걸음 간격을 벌렸다. 기력만 추스른다. 내력은 돌아오지 않는다.",
        );
      } else
        this.log("초식을 다시 쓸 호흡이 돌아오기를 기다리며 자세를 다잡는다.");
    }
    if (key === "sword" || key === "seal") {
      const qi = key === "sword" ? 0 : 12,
        st = key === "sword" ? 6 : 9;
      if (p.inner < qi || p.breath < st) {
        this.el("b-feedback").textContent =
          "내공이나 기력이 부족하다. 내력이 모자라면 기본 검격으로, 기력이 모자라면 간격을 벌려야 한다.";
        return;
      }
      p.inner -= qi;
      p.breath -= st;
      s.cool[key] =
        s.time + (key === "sword" ? 1.8 : 4.2) * (p.arm === 2 ? 1.4 : 1);
      s.exposedUntil = key === "seal" ? s.time + 1.2 : 0;
      s.observed.add(key);
      const target =
        s.enemies[this.focus]?.life > 0
          ? s.enemies[this.focus]
          : s.enemies.find((e) => e.life > 0);
      if (target) {
        if (s.mode === "chase" && s.distance > 1)
          this.log("검이 닿기에는 멀다. 보법으로 먼저 거리를 좁혀야 한다.");
        else {
          const contact = this.strike(
            p,
            target,
            key === "sword" ? 25 : 34,
            key === "seal",
          );
          if (
            contact &&
            key === "seal" &&
            target.life > 0 &&
            p.tier >= target.tier - 1
          ) {
            target.next += 1.6;
            this.log("봉혈지가 다음 초식을 늦췄다. 적의 호흡에 틈이 생겼다.");
          }
          if (p.tier >= 4 && key === "sword" && p.inner >= 15) {
            p.inner -= 15;
            this.log("검에 내력을 넓게 실어 붙어든 하수들을 함께 밀어냈다.");
            s.enemies
              .filter((e) => e !== target && e.life > 0 && e.tier <= p.tier - 2)
              .forEach((e) => this.strike(p, e, 30, false));
          }
        }
      }
    }
    if (key === "guard") {
      s.cool.guard = s.time + 3;
      s.guardUntil = s.time + 2;
      p.breath = Math.min(100, p.breath + 10);
      s.insight++;
      s.observed.add("guard");
      this.log("호신을 좁게 세워 다음 공격을 받을 자리를 지켰다.");
      if (s.mode === "war" && s.role === "commander") {
        s.spirit[0] = Math.min(100, s.spirit[0] + 5);
        this.log("엄호 명령을 받은 선봉이 대열을 바로잡는다.");
      }
    }
    if (key === "evade") {
      s.cool.evade = s.time + 3;
      if (p.breath >= 9) {
        p.breath -= 9;
        s.evadeUntil = s.time + (p.leg ? 0.7 : 1.7);
        s.insight++;
        s.escape += p.leg ? 1 : 2;
        s.distance += s.mode === "chase" ? (p.leg ? -1 : -2) : p.leg ? 1 : 2;
        s.distance = Math.max(0, s.distance);
        this.log(
          p.leg
            ? "다친 다리를 끌며 칼끝을 비켰다."
            : "보법으로 공격선과 협공에서 벗어났다.",
        );
        if (s.mode === "war" && s.role === "strategist") {
          s.spirit[1] = Math.max(0, s.spirit[1] - 5);
          this.log("유인된 적 선봉의 옆구리를 복병이 찔렀다.");
        }
      } else this.log("다리에 힘이 없어 비켜서지 못했다.");
    }
    if (key === "run") {
      if (s.mode === "spar") {
        this.end("비무를 그만두었다", "검을 거두고 예를 갖추었다.");
        this.draw();
        return;
      }
      s.cool.run = s.time + 3;
      s.escape += p.leg ? 1 : 2;
      if (
        s.escape >= 4 ||
        s.prepared === "narrow" ||
        p.tier >= s.enemies[0].tier + 1
      ) {
        this.end("도주 성공", "적의 초식이 돌아오기 전 퇴로로 빠져나갔다.");
        this.draw();
        return;
      }
      this.log("몸을 빼려 했지만 아직 적의 검로 안이다. 다음 틈을 준비한다.");
    }
    this.menu = false;
    this.check();
    if (!this.flowing && !s.finished) this.advance(1);
    this.draw();
  },
  strike(a, b, power, heavy) {
    const s = this.state;
    let hurt =
      power *
      Math.pow(4.4 + Math.max(a.tier, b.tier) * 0.45, a.tier - b.tier) *
      Math.pow(a.depth / b.depth, 0.12) *
      (a.arm === 2 ? 0.42 : a.arm ? 0.74 : 1) *
      (a.breath < 7 ? 0.45 : 1);
    if (a === s.you) {
      hurt *= 1 + Number(s.stage) * 0.13;
      if (s.awakening) hurt *= 1.35;
      if (s.prepared === "hidden" && !s.usedAmbush) {
        hurt *= 5;
        s.usedAmbush = true;
        b.next += 2;
        this.log("숨긴 첫 수가 호신의 틈을 찔러 적의 대응을 늦췄다.");
      }
      if (s.resolve === "desperate") hurt *= 1.4;
      if (s.resolve === "mutual") hurt *= 2;
      if (s.resolve === "flare") hurt *= s.time < 15 ? 2.8 : 0.5;
    }
    if (b === s.you && s.guardUntil > s.time) hurt *= heavy ? 0.6 : 0.28;
    if (
      b === s.you &&
      s.evadeUntil > s.time &&
      this.random() < (b.leg ? 0.25 : 0.7)
    ) {
      this.log("적의 검이 방금 비워 낸 자리를 지나갔다.");
      return false;
    }
    hurt = Math.min(105, Math.max(0, hurt - 5));
    if (hurt < 1) {
      this.log(`${b.name}의 호신을 뚫지 못했다. 경지의 벽이 남는다.`);
      return false;
    }
    b.life = Math.max(0, b.life - hurt);
    if (a === s.you) s.experience += 4;
    this.log(
      `${a.name}의 ${heavy ? "무거운 일격" : "짧은 초식"}이 ${b.name}에게 닿았다.`,
    );
    if (
      s.mode !== "spar" &&
      hurt > 22 &&
      ((b === s.you && s.exposedUntil > s.time) || b.attacks % 3 === 2)
    ) {
      if (b.arm === 0) {
        b.arm = 1;
        this.log(`${b.name}의 오른팔에 깊은 상처. 다시 노출하면 절단 위험.`);
      } else if (b.arm === 1) {
        b.arm = 2;
        this.log(`${b.name}의 오른팔이 끊겼다. 남은 왼손으로 초식을 잇는다.`);
      }
    }
    if (a === s.you && s.prepared === "poison") {
      b.poison = 4;
      this.log("독기가 상처를 타고 퍼진다.");
    }
    if (a === s.you && s.resolve === "mutual") {
      a.life = Math.max(0, a.life - 7);
      this.log("동귀어진의 대가로 내상이 쌓인다.");
    }
    if (b.life <= 0) {
      this.log(`${b.name}이 더는 초식을 잇지 못한다.`);
      if (s.mode === "war" && !b.casualtyRecorded) {
        b.casualtyRecorded = true;
        const side = b.side ? 0 : 1;
        s.spirit[side] = Math.max(0, s.spirit[side] - 30);
        s.army[side] = Math.max(0, s.army[side] - 100);
        this.log("고수의 패배가 전해졌다. 그쪽 선봉의 사기가 크게 꺾였다.");
      }
    }
    return true;
  },
  advance(dt) {
    const s = this.state;
    if (s.finished) return;
    const end = s.time + dt;
    // Resolve scheduled contacts in timestamp order; no frame-rate-dependent damage.
    while (!s.finished) {
      let event = null;
      for (const a of [...s.enemies, ...s.friends])
        if (a.life > 0 && a.next <= end && (!event || a.next < event.next))
          event = a;
      if (!event) break;
      s.time = event.next;
      if (
        s.prepared === "narrow" &&
        event.side === 0 &&
        s.enemies.find((e) => e.life > 0) !== event
      ) {
        event.next += 2;
        this.log("좁은 길목에 막혀 측면의 적은 접근하지 못했다.");
        continue;
      }
      if (event.breath < 7) {
        event.breath = Math.min(100, event.breath + 18);
        event.next += 3.2;
        this.log(`${event.name}도 큰 초식을 거두고 병기로 접근을 막는다.`);
        continue;
      }
      if (
        !event.side &&
        event.name === "흑풍도객" &&
        s.mode === "chase" &&
        s.distance > 1
      ) {
        s.distance++;
        event.next += 3;
        this.log("도망자가 경공으로 거리를 벌렸다.");
        this.check();
        continue;
      }
      if (!event.side && s.mode === "escape" && s.distance > 3) {
        s.distance--;
        event.next += 3;
        this.log("추격자가 공격 대신 빠르게 따라붙는다.");
        continue;
      }
      event.attacks++;
      event.inner = Math.max(0, event.inner - 8);
      event.breath -= 7;
      const targets = event.side
        ? s.enemies.filter((e) => e.life > 0)
        : s.role === "soldier" &&
            s.friends.some((f) => f.life > 0) &&
            event.attacks % 2 === 0
          ? s.friends.filter((f) => f.life > 0)
          : [s.you];
      const target = targets[0];
      if (target)
        this.strike(
          event,
          target,
          event.attacks % 3 === 0 ? 34 : 24,
          event.attacks % 3 === 0,
        );
      event.next += event.side ? 3.4 : 3;
      this.check();
    }
    if (s.finished) return;
    s.time = end;
    if (s.time >= s.nextPoison) {
      s.nextPoison = s.time + 3;
      for (const a of [s.you, ...s.enemies, ...s.friends])
        if (a.life > 0 && a.poison) {
          a.life = Math.max(0, a.life - 6);
          a.inner = Math.max(0, a.inner - 7);
          a.poison--;
          this.log(`${a.name}의 독기가 호흡을 흔든다.`);
        }
    }
    if (
      !s.joined &&
      s.time >= 8 &&
      ["group", "melee", "war", "chase", "escape"].includes(s.mode)
    ) {
      s.joined = true;
      s.enemies.push(
        this.create("난입한 혈도객", s.enemies[0].tier, 0, s.time + 2),
      );
      s.friends.push(this.create("백의검수", s.you.tier, 1, s.time + 2.5));
      this.log("혈도객이 퇴로에 난입했다. 백의검수가 합류해 검을 뽑는다.");
      if (this.flowing) {
        this.flowing = false;
        this.log(
          "새 인물이 전투에 들어와 시간을 멈췄다. 달라진 공격 시점을 확인한다.",
        );
      }
    }
    if (s.mode === "war" && s.time >= s.nextReport) {
      s.nextReport = s.time + 6;
      s.army = s.army.map((n) => Math.max(0, n - 20));
      this.log(
        `원거리 전령: 아군 ${s.army[0]}명, 적군 ${s.army[1]}명. 주변 밖에서도 전투가 이어진다.`,
      );
    }
    if (
      s.resolve === "flare" &&
      s.time > 15 &&
      Math.floor(s.time) !== s.lastBurn
    ) {
      s.lastBurn = Math.floor(s.time);
      s.you.life = Math.max(0, s.you.life - 4);
      this.log("회광반조의 불꽃이 기맥을 태운다.");
    }
    if (
      !s.awakening &&
      s.time >= 10 &&
      s.observed.size >= 3 &&
      s.insight >= 2 &&
      s.you.life < 80
    ) {
      s.awakening = true;
      s.experience += 20;
      this.log(
        "공격과 회복 사이의 틈이 보인다. 호흡의 깨달음으로 초식이 깊어졌다. 상처는 남는다.",
      );
    }
    if (s.you.life < 30 && !s.stoppedDanger && this.flowing) {
      s.stoppedDanger = true;
      this.flowing = false;
      this.log(
        "몸이 위태로워 시간을 멈췄다. 다음 일격을 버틸지 직접 판단해야 한다.",
      );
    }
    this.check();
    if (s.time >= 100 && !s.finished)
      this.end("대치 끝에 철수", "양측이 지친 병력을 거두었다.");
  },
  check() {
    const s = this.state;
    if (s.finished) return;
    if (s.mode === "war")
      for (const a of [s.you, ...s.enemies, ...s.friends])
        if (a.life <= 0 && !a.casualtyRecorded) {
          a.casualtyRecorded = true;
          const side = a.side ? 0 : 1;
          s.spirit[side] = Math.max(0, s.spirit[side] - 30);
          s.army[side] = Math.max(0, s.army[side] - 100);
          this.log(`${a.name}의 쓰러짐이 전해져 그쪽 선봉의 사기가 꺾였다.`);
        }
    if (s.you.life <= 0)
      return this.end(
        s.mode === "spar" ? "패 · 제압" : "대패",
        "몸이 적의 초식을 버티지 못했다.",
      );
    if (s.mode === "escape" && s.distance >= 6)
      return this.end("도주 성공", "보법으로 적의 기척 밖에 닿았다.");
    if (s.mode === "chase" && s.enemies[0].life <= 0)
      return this.end("추격 성공", "도망자가 퇴로를 넘기 전에 붙잡았다.");
    if (s.mode === "chase" && s.distance >= 8)
      return this.end("추격 실패", "도망자의 흔적이 사라졌다.");
    if (s.mode === "escape" && s.enemies.every((e) => e.life <= 0))
      return this.end("도주 성공", "추격자들이 쓰러져 퇴로가 완전히 열렸다.");
    if (s.enemies.every((e) => e.life <= 0))
      return this.end(
        s.you.life > 65 ? "대승" : s.you.life > 30 ? "승" : "신승",
        "적이 모두 초식을 거두었다.",
      );
    if (s.mode === "war") {
      if (s.spirit[1] <= 0)
        this.end("전장 승리", "고수의 패배가 적 전선의 붕괴로 번졌다.");
      else if (s.spirit[0] <= 0)
        this.end("전장 패배", "당신 주변 밖에서 아군 전선이 무너졌다.");
    }
  },
  end(title, why) {
    if (this.state.finished) return;
    this.state.finished = true;
    this.flowing = false;
    const s = this.state,
      p = s.you;
    if (s.resolve === "flare" && p.life > 0) {
      p.inner = Math.floor(p.inner / 2);
      p.breath = Math.max(0, p.breath - 30);
      p.life = Math.max(1, p.life - 20);
    }
    this.el("b-result").hidden = false;
    this.el("b-result").innerHTML =
      `<h2>${title}</h2><p>${why}</p>${s.resolve === "flare" ? "<p>회광반조의 대가로 기맥과 내공이 손상됐다. 두 계절 요양이 필요하다.</p>" : ""}<p>경험 ${s.experience} · ${s.awakening ? "호흡의 깨달음" : "마주한 검로를 기억"} · ${p.arm === 2 ? "오른팔 상실 지속" : p.arm ? "오른팔 부상 지속" : "양팔 온전"}</p><p>다음 계절: ${p.life <= 0 ? (s.mode === "spar" ? "휴식 후 수련" : "전사 / 생애 종료") : p.arm === 2 ? "두 계절 요양과 왼손 수련" : p.arm || p.leg ? "한 계절 요양" : "소모 회복 후 다음 일정"}.</p><button id="b-again">같은 처지로 다시</button>`;
    this.el("b-again").onclick = () => this.reset();
  },
  stateText(a) {
    return a.life <= 0
      ? "쓰러짐"
      : a.life < 25
        ? "몸이 위태롭다"
        : a.life < 50
          ? "깊은 상처·거친 숨"
          : a.life < 100
            ? "옷자락에 검흔"
            : "자세가 온전하다";
  },
  draw() {
    document.body.dataset.breathScene = this.state.mode;
    const s = this.state,
      p = s.you;
    this.el("b-person").innerHTML =
      `<div class="portrait"><img src="../../../art/chars/P_m2_2_sect.png" alt="무인"><div><h2>당신</h2><p>${this.names[p.tier]} ${["초입", "완숙", "극"][+s.stage]}</p><p>${{ martial: "무인", soldier: "병사", commander: "지휘관", strategist: "군사" }[s.role]}</p></div></div><div class="body-state"><p class="${p.life < 30 ? "danger" : ""}">${this.stateText(p)}</p><p>단전 ${p.depth}년 · 내공 ${Math.round(p.inner)}%<br>기력 ${Math.round(p.breath)}%</p><p>${p.arm === 2 ? "오른팔 상실" : p.arm ? "오른팔 부상" : "양팔 온전"} · ${p.leg ? "다리 부상" : "보법 안정"}</p><p>${s.awakening ? "호흡의 깨달음" : s.guardUntil > s.time ? "호신 유지" : s.evadeUntil > s.time ? "공격선 밖" : "다음 초식을 준비"}</p></div><div class="companions">${s.friends.map((f) => `<p>${f.name} · ${this.stateText(f)}</p>`).join("")}</div>${s.mode === "war" ? `<div class="faraway">원거리 전령<br>아군 ${s.army[0]} · 사기 ${s.spirit[0]}<br>적군 ${s.army[1]} · 사기 ${s.spirit[1]}</div>` : ["chase", "escape"].includes(s.mode) ? `<div class="faraway">거리: ${s.distance <= 1 ? "칼이 닿는다" : s.distance < 4 ? "몇 걸음 밖" : "기척이 멀어진다"}</div>` : ""}<p class="instruction">적도 별도의 호흡으로 움직입니다. 쓸 수 있는 초식과 적이 닿을 때를 함께 읽으세요.</p>`;
    this.el("b-place").textContent =
      s.mode === "war"
        ? "동관 전선 · 주변 교전"
        : s.mode === "spar"
          ? "화산 산문 · 비무"
          : "섬서 산길";
    this.el("b-clock").textContent = s.finished
      ? "대결 종료"
      : `${s.time.toFixed(1)} 호흡 · 제${Math.max(1, Math.ceil(s.time / 3))}합`;
    const enemiesRoot = this.el("b-enemies");
    if (enemiesRoot.children.length !== s.enemies.length) {
      enemiesRoot.replaceChildren();
      s.enemies.forEach((e, i) => {
        const button = document.createElement("button");
        button.dataset.enemy = i;
        button.innerHTML = `<img src="../../../art/chars/${i === 0 ? "C14" : i === 1 ? "N08" : "C04"}.png" alt=""><span><h2></h2><small></small><small></small></span>`;
        enemiesRoot.append(button);
      });
    }
    s.enemies.forEach((e, i) => {
      const button = enemiesRoot.children[i];
      button.classList.toggle("chosen", i === this.focus);
      button.disabled = e.life <= 0 || s.finished;
      const title = button.querySelector("h2");
      if (title.textContent !== e.name) title.textContent = e.name;
      const labels = button.querySelectorAll("small");
      labels[0].textContent = `${this.names[e.tier]} · ${this.stateText(e)}`;
      labels[1].textContent = e.poison
        ? "독기 침투"
        : e.arm === 2
          ? "오른팔 상실"
          : "다음 수를 준비";
    });
    const nearest = s.enemies
      .filter((e) => e.life > 0)
      .sort((a, b) => a.next - b.next)[0];
    this.el("b-pressure").textContent = s.finished
      ? "공방이 끝났습니다."
      : nearest
        ? `${nearest.name}의 다음 접근까지 ${Math.max(0, nearest.next - s.time).toFixed(1)} 호흡${!s.joined && s.time >= 5 && ["group", "melee", "war", "chase", "escape"].includes(s.mode) ? " · 먼 발소리가 가까워진다" : ""}`
        : "검을 거둔다";
    this.el("b-text").replaceChildren();
    s.latest.slice(-3).forEach((t) => {
      const p = document.createElement("p");
      p.textContent = t;
      this.el("b-text").append(p);
    });
    this.el("b-danger").textContent = s.finished
      ? ""
      : p.life < 25
        ? "다음 큰 초식은 버티기 어렵다."
        : p.tier + 2 <= s.enemies[0].tier
          ? "두 경지의 벽. 공격 횟수만 늘려서는 호신을 뚫기 어렵다."
          : "";
    this.el("b-flow").disabled = s.finished;
    this.el("b-flow").textContent = this.flowing
      ? "시간 멈추기"
      : "시간을 흐르게";
    this.el("b-time-note").textContent = this.flowing
      ? "시간이 흐릅니다 · 탭을 떠나면 멈춥니다"
      : "한 호흡씩 진행 중 · 행동을 고르면 시간이 흐릅니다";
    this.el("b-back").hidden = !this.menu || s.finished;
    const buttons = this.menu
      ? [
          ["guard", "호신 세우기", "다음 공격을 받아내며 호흡 회복"],
          ["evade", "보법으로 비키기", "협공·추격·도주 거리 조절"],
          [
            "run",
            "도망",
            s.mode === "spar"
              ? "검을 거두고 비무를 그만둔다"
              : "적의 초식이 돌아오기 전 퇴로로",
          ],
          ["back", "초식으로 돌아가기", "운용을 다시 살핀다"],
        ]
      : [
          ["sword", "기본 검격", "내력을 아끼는 검격 · 내공 소모 없음"],
          ["seal", "봉혈지", "상대의 다음 초식을 늦춤 · 내공 12%"],
          [
            "meditate",
            this.ready("meditate") ? "간격 유지" : "틈을 기다린다",
            "기력만 추스른다 · 적의 접근은 계속된다",
          ],
          ["maneuver", "방어·회피·도망", "공격선과 퇴로를 운용한다"],
        ];
    const actionRoot = this.el("b-actions"),
      signature = buttons.map((row) => row[0]).join("|");
    if (actionRoot.dataset.signature !== signature) {
      actionRoot.dataset.signature = signature;
      actionRoot.replaceChildren();
      for (const [key] of buttons) {
        const button = document.createElement("button");
        button.dataset.breath = key;
        button.innerHTML = '<b></b><small></small><span class="cool"></span>';
        actionRoot.append(button);
      }
    }
    buttons.forEach(([key, name, text], index) => {
      const button = actionRoot.children[index],
        cd = Math.max(0, (s.cool[key] || 0) - s.time),
        ready = cd <= 0,
        cost = key === "sword" ? 0 : key === "seal" ? 12 : 0;
      button.classList.toggle("ready", ready);
      button.disabled =
        s.finished || (!ready && key !== "meditate") || p.inner < cost;
      button.querySelector("b").textContent = name;
      button.querySelector("small").textContent = text;
      button.querySelector(".cool").textContent = ["back", "maneuver"].includes(
        key,
      )
        ? "운용 선택"
        : ready
          ? "펼칠 수 있다"
          : `${cd.toFixed(1)} 호흡 뒤 다시 가능`;
    });
    this.el("b-feedback").textContent = s.finished
      ? "전투의 결과가 아래에 남았습니다."
      : "초식별로 다시 쓸 수 있는 때가 다릅니다. 재사용을 기다리는 동안 다른 수를 고르세요.";
  },
  frame(now) {
    const wasFlowing = this.flowing;
    const dt = this.previous ? Math.min(0.1, (now - this.previous) / 1000) : 0;
    this.previous = now;
    if (this.flowing && !this.state.finished) this.advance(dt);
    if ((wasFlowing || this.flowing) && now - this.renderAt > 120) {
      this.renderAt = now;
      this.draw();
    }
    requestAnimationFrame((t) => this.frame(t));
  },
};
Breathe.init();
