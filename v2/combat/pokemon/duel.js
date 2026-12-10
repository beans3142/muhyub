"use strict";
// Engine 1. Independent rank/effect turn combat; no imports from another combat engine.
class Disciple {
  constructor(key, name, realm, stage, side, aura = "외공") {
    Object.assign(this, {
      key,
      name,
      realm,
      stage,
      side,
      aura,
      years: [1, 10, 20, 40, 60, 110, 160, 260][realm],
      life: 100,
      inner: 100,
      vigor: 100,
      arm: 0,
      leg: false,
      ranks: { 공격: 0, 방어: 0, 속도: 0, 명중: 0, 회피: 0 },
      effects: {},
      double: 0,
      exp: 0,
      insight: 0,
    });
  }
  change(stat, n) {
    this.ranks[stat] = Math.max(-6, Math.min(6, this.ranks[stat] + n));
  }
  rankScale(stat) {
    const n = this.ranks[stat],
      base = ["명중", "회피"].includes(stat) ? 3 : 2;
    return n >= 0 ? (base + n) / base : base / (base - n);
  }
  get alive() {
    return this.life > 0;
  }
  get state() {
    return this.life < 24
      ? "서 있기조차 위태롭다"
      : this.life < 48
        ? "상처가 깊고 호흡이 거칠다"
        : this.life < 100
          ? "옷자락에 피가 번졌다"
          : "자세가 흐트러지지 않았다";
  }
}
class MartialDuel {
  constructor(root) {
    this.root = root;
    this.realms = [
      "삼류",
      "이류",
      "일류",
      "절정",
      "초절정",
      "화경",
      "현경",
      "생사경",
    ];
    this.menu = "main";
    this.target = 0;
    this.lock = false;
    this.techniques = [
      {
        id: "swift",
        name: "청풍검결",
        nature: "쾌",
        type: "외공",
        power: 18,
        qi: 0,
        st: 7,
        speed: 1,
        text: "내력을 아끼는 짧은 검. 힘은 약하지만 먼저 닿는다",
      },
      {
        id: "heavy",
        name: "태산압정",
        nature: "중",
        type: "강양",
        power: 41,
        qi: 15,
        st: 14,
        speed: -1,
        text: "방어를 눌러 뚫는다. 빈틈이 크다",
      },
      {
        id: "heaven",
        name: "천마군림보",
        nature: "변",
        type: "마기",
        power: 0,
        qi: 16,
        st: 9,
        speed: 0,
        text: "회피·속도 각각 2랭크 상승",
      },
      {
        id: "exorcism",
        name: "항마진언",
        nature: "묘",
        type: "정기",
        power: 25,
        qi: 12,
        st: 8,
        speed: 0,
        text: "마기에 강함. 명중하면 마공 봉쇄",
      },
      {
        id: "guard",
        name: "금강호신",
        nature: "수",
        type: "강양",
        power: 0,
        qi: 14,
        st: 4,
        speed: 0,
        text: "방어 2랭크 상승 · 출혈 완화",
      },
      {
        id: "double",
        name: "허상분신",
        nature: "변",
        type: "외공",
        power: 0,
        qi: 18,
        st: 5,
        speed: 0,
        text: "몸의 기운을 내주어 공격을 받는 허상 생성",
      },
      {
        id: "frost",
        name: "현음장",
        nature: "중",
        type: "음한",
        power: 29,
        qi: 12,
        st: 10,
        speed: 0,
        text: "속도 1랭크 하락 · 한기 3합",
      },
      {
        id: "venom",
        name: "독사출동",
        nature: "묘",
        type: "독성",
        power: 16,
        qi: 10,
        st: 7,
        speed: 0,
        text: "칼끝의 상처에 독을 남긴다",
      },
      {
        id: "turn",
        name: "유운천회",
        nature: "변",
        type: "정기",
        power: 22,
        qi: 8,
        st: 8,
        speed: 0,
        text: "상대의 방어와 직전 검로를 비껴간다",
      },
      {
        id: "read",
        name: "심안관조",
        nature: "묘",
        type: "정기",
        power: 0,
        qi: 9,
        st: 3,
        speed: 1,
        text: "명중 2랭크 상승 · 상대 회피 1랭크 하락",
      },
    ];
    this.root.innerHTML = `<header><a href="../">← 여섯 전투</a><h1>무공 대결</h1><button id="p-settings">대결 설정</button></header><main class="scene"><section class="arena"><div class="scene-top"><span id="p-place"></span><span id="p-turn"></span></div><aside id="p-self"></aside><section id="p-foe"></section><div id="p-targets" class="targets"></div><div id="p-allies" class="companions"></div><div id="p-war" class="war" hidden></div></section><section class="command-deck"><div class="narrative" id="p-story" aria-live="polite"></div><div class="move-deck"><div class="command-head"><span id="p-question"></span><button id="p-back" hidden>← 돌아가기</button></div><div id="p-actions" class="commands"></div></div><div id="p-feedback" class="feedback"></div></section><section class="result" id="p-result" hidden></section><details class="history"><summary>지난 공방</summary><ol id="p-record"></ol></details><div class="bottom"><span>1–4 선택 · Esc 돌아가기</span><button id="p-help">무공과 상성</button></div></main><dialog id="p-config"><h2>싸움을 시작할 처지</h2><div class="settings"><label>전투<select id="p-mode">${[
      ["spar", "비무"],
      ["death", "생사결"],
      ["group", "협공"],
      ["melee", "난전"],
      ["war", "무림대전 · 1200 대 1200"],
      ["chase", "추격"],
      ["escape", "도주"],
    ]
      .map(([v, t]) => `<option value="${v}">${t}</option>`)
      .join(
        "",
      )}</select></label><label>역할<select id="p-role"><option value="hero">무인</option><option value="soldier">병사</option><option value="leader">지휘관</option><option value="strategist">군사</option></select></label><label>내 경지<select id="p-realm">${this.realmOptions()}</select></label><label>단계<select id="p-stage"><option value="0">초입</option><option value="1" selected>완숙</option><option value="2">극</option></select></label><label>적 경지<select id="p-enemy">${this.realmOptions()}</select></label><label>상대 호신<select id="p-aura"><option>마기</option><option>정기</option><option>강양</option><option>음한</option><option>외공</option></select></label><label>결단<select id="p-vow"><option value="normal">평상</option><option value="careful">신중</option><option value="risk">사생결단</option><option value="mutual">동귀어진</option><option value="flare">회광반조</option></select></label><label>준비<select id="p-prep"><option value="none">정면 대치</option><option value="ambush">암습 준비</option><option value="poison">독을 바른 칼</option><option value="pass">좁은 길목</option></select></label><label>몸 상태<select id="p-body"><option value="well">온전함</option><option value="spent">내공·기력 소진</option><option value="wound">오른팔 부상</option><option value="lost">오른팔 상실</option><option value="leg">다리 부상</option></select></label><label>대결 순서<input id="p-seed" type="number" value="1490" min="1" max="999999"></label></div><h3>익혀 둔 무공 네 가지</h3><div class="loadout">${[0, 1, 2, 3].map((v, i) => `<label>${i + 1}번째 무공<select id="p-slot${i}">${this.techniques.map((t, j) => `<option value="${t.id}" ${j === v ? "selected" : ""}>${t.name} · ${t.type} · ${t.text}</option>`).join("")}</select></label>`).join("")}</div><div class="dialog-buttons"><button id="p-start" class="primary">이 처지로 시작</button><button id="p-cancel">돌아가기</button></div></dialog><dialog id="p-guide"><h2>효과가 남는 무공</h2><p>공격에서 익힌 무공 하나를 고르면 한 합이 진행됩니다. 천마군림보는 회피·속도 두 랭크, 금강호신은 방어 두 랭크를 올립니다. 랭크는 -6부터 +6까지이며 다음 선택에도 실제로 반영됩니다.</p><p>항마진언은 마기에 강하고 마공을 두 합 봉쇄합니다. 강양과 음한은 서로의 약점을 찌릅니다. 정기 호신은 마기와 독에 저항합니다. 상성만으로 경지의 벽을 없애지는 못합니다.</p><p>허상분신은 몸의 기운을 내주어 대신 공격받는 허상을 만듭니다. 교전 중 방어는 기력만 추스릅니다. 내공은 저절로 채워지지 않습니다. 여러 적과 아군은 같은 합에 움직입니다. 추격은 회피/보법으로 거리를 좁혀야 합니다.</p><p>대결 설정에서 익힌 무공 네 개를 바꿀 수 있습니다. 체력과 피해 숫자는 숨기지만 위험은 상태와 문장으로 알립니다.</p><button id="p-guide-close">알겠다</button></dialog>`;
    this.q("p-realm").value = "2";
    this.q("p-enemy").value = "2";
    this.bind();
    this.start();
  }
  realmOptions() {
    return this.realms
      .map((r, i) => `<option value="${i}">${r}</option>`)
      .join("");
  }
  q(id) {
    return document.getElementById(id);
  }
  random() {
    this.seed = (Math.imul(this.seed, 1103515245) + 12345) >>> 0;
    return this.seed / 4294967296;
  }
  bind() {
    this.q("p-settings").onclick = () => this.q("p-config").showModal();
    this.q("p-cancel").onclick = () => this.q("p-config").close();
    this.q("p-start").onclick = () => {
      this.start();
      this.q("p-config").close();
    };
    this.q("p-help").onclick = () => this.q("p-guide").showModal();
    this.q("p-guide-close").onclick = () => this.q("p-guide").close();
    this.q("p-back").onclick = () => {
      this.menu = "main";
      this.paint();
    };
    this.q("p-actions").onclick = (e) => {
      const b = e.target.closest("[data-command]");
      if (b && !b.disabled) this.command(b.dataset.command);
    };
    this.q("p-targets").onclick = (e) => {
      const b = e.target.closest("[data-target]");
      if (b && !b.disabled) {
        this.target = +b.dataset.target;
        this.paint();
      }
    };
    document.addEventListener("keydown", (e) => {
      if (
        this.q("p-config").open ||
        this.q("p-guide").open ||
        /INPUT|SELECT/.test(e.target.tagName)
      )
        return;
      if (e.key === "Escape") {
        this.menu = "main";
        this.paint();
      }
      if (/^[1-4]$/.test(e.key) && !e.repeat)
        this.q("p-actions").querySelectorAll("button")[+e.key - 1]?.click();
    });
  }
  start() {
    this.mode = this.q("p-mode").value;
    this.role = this.q("p-role").value;
    this.prep = this.q("p-prep").value;
    this.vow = this.q("p-vow").value;
    this.seed = +this.q("p-seed").value || 1490;
    this.round = 1;
    this.done = false;
    this.lock = false;
    this.menu = "main";
    this.target = 0;
    this.joined = false;
    this.distance = this.mode === "chase" ? 4 : this.mode === "escape" ? 1 : 0;
    this.armies = [1200, 1200];
    this.morale = [80, 80];
    this.ambushUsed = false;
    this.observed = new Set();
    this.growth = false;
    this.lines = [];
    this.me = new Disciple(
      "you",
      "당신",
      +this.q("p-realm").value,
      +this.q("p-stage").value,
      1,
      "정기",
    );
    const er = +this.q("p-enemy").value,
      aura = this.q("p-aura").value;
    this.enemies = [new Disciple("chief", "흑풍도객", er, 1, 0, aura)];
    if (["group", "melee", "war"].includes(this.mode))
      this.enemies.push(
        new Disciple("spear", "갈고리 창수", Math.max(0, er - 1), 1, 0, "외공"),
        new Disciple("blade", "흑의검수", Math.max(0, er - 1), 0, 0, "음한"),
      );
    this.allies = ["melee", "war"].includes(this.mode)
      ? [new Disciple("friend", "서하림", this.me.realm, 0, 1, "강양")]
      : [];
    const prior = this.q("p-body").value;
    if (prior === "spent") {
      this.me.inner = 4;
      this.me.vigor = 8;
    }
    if (prior === "wound") {
      this.me.arm = 1;
      this.me.life = 76;
    }
    if (prior === "lost") {
      this.me.arm = 2;
      this.me.life = 70;
    }
    if (prior === "leg") this.me.leg = true;
    this.slots = [0, 1, 2, 3].map((i) =>
      this.techniques.find((t) => t.id === this.q("p-slot" + i).value),
    );
    this.q("p-record").replaceChildren();
    this.q("p-result").hidden = true;
    this.say(
      this.mode === "spar"
        ? "산문 앞. 상대가 검을 세우고 한 걸음 물러났다. “배운 것을 보여 주시오.”"
        : this.mode === "war"
          ? "멀리서 진군 북이 울린다. 적 선봉장이 당신의 앞을 막아섰다."
          : this.mode === "chase"
            ? "도망자의 옷자락이 대숲 너머로 스친다. 먼저 거리를 좁혀야 한다."
            : this.mode === "escape"
              ? "등 뒤에서 칼이 뽑힌다. 퇴로를 확보하며 거리를 벌려야 한다."
              : "상대가 칼끝을 낮췄다. 서로의 숨소리까지 들리는 거리다.",
    );
    this.paint();
  }
  say(text) {
    this.lines.push(text);
    const li = document.createElement("li");
    li.innerHTML = `<small>제${this.round}합</small>`;
    li.append(document.createTextNode(text));
    this.q("p-record").prepend(li);
  }
  typeRatio(move, def) {
    if (move.type === "정기" && def.aura === "마기") return 1.8;
    if (move.type === "마기" && def.aura === "정기") return 0.55;
    if (move.type === "독성" && def.aura === "정기") return 0.6;
    if (
      (move.type === "강양" && def.aura === "음한") ||
      (move.type === "음한" && def.aura === "강양")
    )
      return 1.5;
    return 1;
  }
  realmRatio(a, b) {
    const delta = a.realm - b.realm;
    return (
      ((Math.pow(3.8 + Math.max(a.realm, b.realm) * 0.42, delta) *
        (1 + a.stage * 0.12)) /
        (1 + b.stage * 0.12)) *
      Math.pow(a.years / b.years, 0.12)
    );
  }
  speed(a, move) {
    return (
      (12 + a.realm * 2 + (move?.speed || 0) * 7) *
      a.rankScale("속도") *
      (a.leg ? 0.6 : 1) *
      (a.effects.한기 ? 0.75 : 1)
    );
  }
  command(cmd) {
    if (this.done || this.lock) return;
    if (cmd === "attack") {
      this.menu = "arts";
      this.paint();
      return;
    }
    const technique = cmd.startsWith("cast:")
      ? this.techniques.find((t) => t.id === cmd.slice(5))
      : null;
    if (
      technique &&
      (this.me.inner < technique.qi || this.me.vigor < technique.st)
    ) {
      this.q("p-feedback").textContent =
        "이 초식을 펼칠 힘이 부족하다. 방어하며 호흡을 고를 수 있다.";
      return;
    }
    if (cmd === "run" && this.mode === "spar") {
      this.finish("비무를 그만두었다", "검을 거두고 예를 갖추었다.");
      this.paint();
      return;
    }
    this.resolveTurn(
      technique ? { kind: "art", move: technique } : { kind: cmd },
    );
  }
  chooseEnemy(e, index) {
    if (e.vigor < 10) return { kind: "guard" };
    if (e.inner < 12) return { kind: "art", move: this.techniques[0] };
    if (this.mode === "chase" && e.key === "chief" && this.distance > 1)
      return { kind: "withdraw" };
    if (e.effects.봉마 && e.aura === "마기")
      return { kind: "art", move: this.techniques[0] };
    const choices = this.me.ranks.회피 >= 2 ? [7, 3, 1, 0] : [0, 1, 8, 0];
    return {
      kind: "art",
      move: this.techniques[choices[(this.round + index - 1) % choices.length]],
    };
  }
  resolveTurn(action) {
    this.lock = true;
    this.menu = "main";
    this.lines = [];
    this.me.guard = action.kind === "guard";
    this.me.evade = action.kind === "evade" || action.kind === "run";
    this.me.open = action.kind === "art" && action.move.nature === "중";
    if (action.kind === "guard") {
      this.me.vigor = Math.min(100, this.me.vigor + 17);
      this.say("검을 세워 받아낼 자리를 좁히고, 끊어진 호흡을 잇는다.");
    }
    if (this.me.evade) {
      const able = this.me.vigor >= 10;
      this.me.vigor = Math.max(0, this.me.vigor - 10);
      this.me.evade = able;
      this.say(
        able
          ? this.me.leg
            ? "다친 다리를 끌며 공격선에서 벗어나려 한다."
            : "상대의 칼이 닿을 자리를 비워 낸다."
          : "다리에 힘이 풀렸다. 생각만큼 몸이 따라오지 않는다.",
      );
      if (able) {
        if (this.mode === "chase")
          this.distance = Math.max(0, this.distance - (this.me.leg ? 1 : 2));
        if (this.mode === "escape" || action.kind === "run")
          this.distance += this.me.leg ? 1 : 2;
      }
    }
    if (
      action.kind === "run" &&
      this.mode !== "escape" &&
      this.mode !== "chase"
    ) {
      if (
        this.distance >= 4 ||
        (this.prep === "pass" && this.distance >= 2) ||
        this.me.realm >= this.enemies[0].realm + 1
      ) {
        this.finish("도주 성공", "칼이 닿는 거리 밖으로 벗어나 추적을 끊었다.");
        this.lock = false;
        this.paint();
        return;
      }
    }
    const available = this.enemies.filter((a) => a.alive);
    const foes =
      this.prep === "pass" ? available.slice(0, 1) : available.slice(0, 3);
    let events = foes.map((a, i) => ({
      actor: a,
      action: this.chooseEnemy(a, i),
    }));
    events.push({ actor: this.me, action });
    this.allies
      .filter((a) => a.alive)
      .forEach((a) =>
        events.push({
          actor: a,
          action:
            a.inner >= 8
              ? { kind: "art", move: this.techniques[0] }
              : { kind: "guard" },
        }),
      );
    events.sort(
      (x, y) =>
        this.speed(y.actor, y.action.move) +
        (this.prep === "ambush" && y.actor === this.me && !this.ambushUsed
          ? 500
          : 0) -
        this.speed(x.actor, x.action.move) -
        (this.prep === "ambush" && x.actor === this.me && !this.ambushUsed
          ? 500
          : 0),
    );
    for (const event of events) {
      const a = event.actor;
      if (!a.alive || this.done) continue;
      if (a.stagger) {
        a.stagger = false;
        this.say(`${a.name}의 다음 수가 끊겼다.`);
        continue;
      }
      if (event.action.kind === "withdraw") {
        this.distance++;
        this.say("도망자가 낮은 담을 넘으며 거리를 벌린다.");
        continue;
      }
      if (event.action.kind === "guard") {
        if (a !== this.me) {
          a.guard = true;
          a.vigor = Math.min(100, a.vigor + 14);
          this.say(`${a.name}도 검을 세우고 호흡을 추스른다.`);
        }
        continue;
      }
      if (event.action.kind !== "art") continue;
      if (
        a.side === 0 &&
        this.mode === "escape" &&
        this.distance >= (a.realm >= 3 ? 5 : 3)
      ) {
        this.say(`${a.name}의 공격이 벌어진 거리 밖으로 지나갔다.`);
        continue;
      }
      const mv = event.action.move;
      a.inner = Math.max(0, a.inner - mv.qi);
      a.vigor = Math.max(0, a.vigor - mv.st);
      a.open = mv.nature === "중";
      if (
        a === this.me &&
        this.mode === "chase" &&
        this.distance > 1 &&
        mv.power
      ) {
        this.say("초식이 닿기에는 아직 멀다. 보법으로 접근해야 한다.");
        continue;
      }
      const target = a.side
        ? this.enemies[this.target]?.alive
          ? this.enemies[this.target]
          : this.enemies.find((e) => e.alive)
        : this.role === "soldier" &&
            this.allies.some((e) => e.alive) &&
            this.round % 2 === 0
          ? this.allies.find((e) => e.alive)
          : this.me;
      if (!target) continue;
      this.use(a, target, mv);
      if (a === this.me && this.me.realm >= 4 && mv.id === "heavy") {
        this.enemies
          .filter(
            (e) => e !== target && e.alive && e.realm <= this.me.realm - 2,
          )
          .forEach((e) => this.hit(a, e, mv, true));
      }
    }
    [this.me, ...this.enemies, ...this.allies].forEach((a) => {
      if (!a.alive) return;
      if (a.effects.중독) {
        a.life = Math.max(0, a.life - 6);
        a.inner = Math.max(0, a.inner - 7);
        this.say(`${a.name}의 상처에 독이 번져 호흡이 흔들린다.`);
      }
      for (const k of Object.keys(a.effects)) {
        a.effects[k]--;
        if (a.effects[k] <= 0) delete a.effects[k];
      }
      a.guard = false;
      a.evade = false;
    });
    if (this.vow === "flare" && this.round > 4) {
      this.me.life = Math.max(0, this.me.life - 12);
      this.say("회광반조의 불꽃이 기맥을 태운다. 몸이 급격히 무너진다.");
    }
    if (this.mode === "escape") this.distance = Math.max(0, this.distance - 1);
    if (this.mode === "war") {
      this.armies = this.armies.map((n) => Math.max(0, n - 18));
      if (this.role === "leader" && action.kind === "guard") {
        this.morale[0] = Math.min(100, this.morale[0] + 4);
        this.say("엄호 명령이 전해졌다. 아군 선봉이 대열을 추슬렀다.");
      }
      if (this.role === "strategist" && action.kind === "evade") {
        this.morale[1] = Math.max(0, this.morale[1] - 6);
        this.say(
          "거짓 퇴각에 적 선봉이 길게 늘어졌다. 아군 복병이 측면을 찔렀다.",
        );
      }
    }
    this.learn(action);
    this.checkEnd();
    if (!this.done) {
      this.round++;
      if (
        this.round === 3 &&
        !this.joined &&
        ["group", "melee", "war", "chase", "escape"].includes(this.mode)
      ) {
        this.joined = true;
        this.enemies.push(
          new Disciple(
            "arrival",
            "혈도객",
            this.enemies[0].realm,
            0,
            0,
            "마기",
          ),
        );
        this.allies.push(
          new Disciple("rescuer", "백의검수", this.me.realm, 0, 1, "정기"),
        );
        this.say(
          "혈도객이 퇴로를 막으며 난입했다. 백의검수가 담을 넘어 당신 곁에 합류한다.",
        );
      }
      if (this.round > 22)
        this.finish("교전 종료", "서로 지친 몸을 거두어 물러났다.");
    }
    this.lock = false;
    this.paint();
  }
  use(a, b, mv) {
    if (mv.id === "heaven") {
      a.change("회피", 2);
      a.change("속도", 2);
      a.aura = "마기";
      this.say(
        `${a.name}의 천마군림보. 회피와 속도가 각각 두 랭크 올랐다. 발 디딜 자취가 흐려진다.`,
      );
      return;
    }
    if (mv.id === "guard") {
      a.change("방어", 2);
      delete a.effects.출혈;
      this.say(
        `${a.name}의 금강호신. 방어가 두 랭크 올랐다. 상처는 남아 있다.`,
      );
      return;
    }
    if (mv.id === "double") {
      if (a.double) {
        this.say("이미 앞에 허상이 남아 있다.");
        return;
      }
      if (a.life <= 30) {
        this.say("몸의 기운이 모자라 허상을 만들지 못했다.");
        return;
      }
      a.life -= 25;
      a.double = 30;
      this.say(
        `${a.name}이 몸의 기운을 떼어 허상을 만들었다. 다음 공격은 허상이 먼저 받는다.`,
      );
      return;
    }
    if (mv.id === "read") {
      a.change("명중", 2);
      b.change("회피", -1);
      this.say(
        `${a.name}의 심안관조. 명중 두 랭크 상승, 상대의 회피 한 랭크 하락.`,
      );
      return;
    }
    this.hit(a, b, mv, false);
  }
  hit(a, b, mv, sweep) {
    const accuracy = Math.max(
      0.22,
      Math.min(
        0.98,
        ((0.9 * a.rankScale("명중")) / b.rankScale("회피")) *
          (b.evade ? (b.leg ? 0.8 : 0.5) : 1),
      ),
    );
    if (this.random() > accuracy) {
      this.say(
        `${b.name}이 ${mv.name}의 끝을 비껴냈다.${b.evade ? " 공격선에서 벗어난 보법이 통했다." : ""}`,
      );
      return;
    }
    let power =
      ((mv.power * this.realmRatio(a, b) * a.rankScale("공격")) /
        b.rankScale("방어")) *
      this.typeRatio(mv, b) *
      (a.arm === 2 ? 0.4 : a.arm ? 0.75 : 1) *
      (a.vigor < 5 ? 0.45 : 1);
    if (b.guard)
      power *= mv.nature === "중" ? 0.72 : mv.nature === "변" ? 0.62 : 0.28;
    if (a === this.me) {
      if (this.growth) power *= 1.35;
      if (this.vow === "risk") power *= 1.4;
      if (this.vow === "mutual") power *= 2;
      if (this.vow === "flare") power *= this.round <= 4 ? 2.5 : 0.5;
      if (this.prep === "ambush" && !this.ambushUsed) {
        power *= 4;
        this.ambushUsed = true;
        b.stagger = true;
        this.say("기척을 숨긴 첫 수. 상대의 호신이 여물기 전에 파고들었다.");
      }
    }
    power = Math.max(0, Math.min(110, power - 4));
    if (power < 1) {
      this.say(
        `${mv.name}의 칼끝이 ${b.name}의 호신을 뚫지 못했다. 경지의 벽이 선명하다.`,
      );
      return;
    }
    if (b.double) {
      b.double = Math.max(0, b.double - power);
      this.say(
        b.double
          ? "허상이 검격을 받아냈다. 몸에는 닿지 않았다."
          : "검격을 받아낸 허상이 흩어졌다.",
      );
      return;
    }
    b.life = Math.max(0, b.life - power);
    a.exp += 4;
    this.observed.add(mv.nature);
    const why =
      this.typeRatio(mv, b) > 1
        ? " 상성이 맞아 호신의 약점을 파고들었다."
        : this.typeRatio(mv, b) < 1
          ? " 상대의 호신이 기운을 억눌렀다."
          : "";
    this.say(
      `${sweep ? "넓게 번진 검기가 " : ""}${mv.name}${b.guard ? "이 받아내는 병기를 밀어냈다." : `의 끝이 ${b.name}의 몸에 닿았다.`}${why}`,
    );
    if (mv.id === "exorcism" && b.aura === "마기") {
      b.effects.봉마 = 3;
      b.change("공격", -1);
      this.say(
        `${b.name}의 마공이 두 합 동안 봉쇄되고 공격이 한 랭크 낮아졌다.`,
      );
    }
    if (mv.id === "frost") {
      b.change("속도", -1);
      b.effects.한기 = 4;
      this.say("한기가 기맥을 파고들었다. 속도가 한 랭크 낮아졌다.");
    }
    if (mv.id === "venom" || (a === this.me && this.prep === "poison")) {
      b.effects.중독 = 4;
      this.say("칼끝의 독이 상처에 스며들었다.");
    }
    if (this.mode !== "spar" && b.open && power > 20 && this.random() < 0.7) {
      if (!b.arm) {
        b.arm = 1;
        this.say(
          `${b.name}의 오른팔에 깊은 상처. 큰 초식으로 다시 노출하면 팔을 잃을 위험이 있다.`,
        );
      } else if (b.arm === 1) {
        b.arm = 2;
        this.say(`${b.name}의 오른팔이 끊겼다. 남은 왼손으로 검을 고쳐 쥔다.`);
      }
    }
    if (this.mode !== "spar" && power > 28 && mv.id === "frost") {
      b.leg = true;
      this.say("다리가 굳어 보법이 둔해졌다.");
    }
    if (a === this.me && this.vow === "mutual") {
      a.life = Math.max(0, a.life - 8);
      this.say("동귀어진의 대가로 자신의 몸에도 내상이 쌓인다.");
    }
    if (!b.alive) {
      this.say(
        this.mode === "spar"
          ? `${b.name}이 검을 내리고 패배를 인정했다.`
          : `${b.name}이 더는 일어서지 못한다.`,
      );
      if (this.mode === "war" && !b.casualtyRecorded) {
        b.casualtyRecorded = true;
        const side = b.side ? 0 : 1;
        this.morale[side] = Math.max(0, this.morale[side] - 32);
        this.armies[side] = Math.max(0, this.armies[side] - 100);
        this.say(
          `고수의 패배가 전선에 전해졌다. ${b.side ? "아군" : "적군"} 선봉의 사기가 크게 꺾였다.`,
        );
      }
    }
  }
  learn(action) {
    if (action.kind === "guard" || action.kind === "evade") this.me.insight++;
    if (
      !this.growth &&
      this.round >= 4 &&
      this.observed.size >= 2 &&
      this.me.insight >= 2 &&
      (this.me.life < 75 || this.enemies[0].realm >= this.me.realm)
    ) {
      this.growth = true;
      this.me.exp += 20;
      this.say(
        "받아낸 칼과 비껴낸 검로가 하나로 이어졌다. 간파의 깨달음이 왔다. 초식은 깊어졌지만 상처와 소모는 그대로다.",
      );
    }
  }
  checkEnd() {
    if (this.mode === "war")
      for (const a of [this.me, ...this.enemies, ...this.allies])
        if (!a.alive && !a.casualtyRecorded) {
          a.casualtyRecorded = true;
          const side = a.side ? 0 : 1;
          this.morale[side] = Math.max(0, this.morale[side] - 32);
          this.armies[side] = Math.max(0, this.armies[side] - 100);
          this.say(`${a.name}의 쓰러짐이 전해져 그쪽 선봉의 사기가 꺾였다.`);
        }
    if (!this.me.alive) {
      this.finish(
        this.mode === "spar" ? "패 · 제압당했다" : "대패 · 쓰러졌다",
        this.mode === "spar"
          ? "상대가 마지막 칼을 거두었다."
          : "더는 적의 공세를 버틸 수 없었다.",
      );
      return;
    }
    if (this.mode === "escape" && this.distance >= 6) {
      this.finish("도주 성공", "대숲 너머로 몸을 감추고 추적을 끊었다.");
      return;
    }
    if (this.mode === "chase" && !this.enemies[0].alive) {
      this.finish("추격 성공", "도망자가 길을 빠져나가기 전에 제압했다.");
      return;
    }
    if (this.mode === "chase" && this.distance >= 8) {
      this.finish("추격 실패", "도망자의 기척이 사라졌다.");
      return;
    }
    if (this.mode === "escape" && this.enemies.every((a) => !a.alive)) {
      this.finish("도주 성공", "추격자들이 쓰러져 퇴로가 완전히 열렸다.");
      return;
    }
    if (this.enemies.every((a) => !a.alive)) {
      this.finish(
        this.me.life > 65 ? "대승" : this.me.life > 30 ? "승" : "신승",
        "주변의 적이 모두 싸울 힘을 잃었다.",
      );
      return;
    }
    if (this.mode === "war") {
      if (this.morale[1] <= 0)
        this.finish(
          "전장 승리",
          "고수들의 패배가 적 전체의 사기 붕괴로 번졌다.",
        );
      else if (this.morale[0] <= 0)
        this.finish("전장 패배", "당신 주변 밖에서 아군 전선이 먼저 무너졌다.");
    }
  }
  finish(title, reason) {
    if (this.done) return;
    this.done = true;
    const m = this.me;
    if (this.vow === "flare" && m.alive) {
      m.inner = Math.floor(m.inner / 2);
      m.vigor = Math.max(0, m.vigor - 30);
      m.life = Math.max(1, m.life - 20);
    }
    this.q("p-result").hidden = false;
    this.q("p-result").innerHTML =
      `<h2>${title}</h2><p>${reason}</p>${this.vow === "flare" ? "<p>회광반조의 대가: 기맥 손상과 내공 손실. 두 계절 동안 요양이 필요하다.</p>" : ""}<p>경험 ${m.exp} · ${this.growth ? "간파의 깨달음" : "마주한 검로를 수련에 반영"} · ${m.arm >= 2 ? "오른팔 상실 지속" : m.arm ? "오른팔 부상 지속" : "양팔 온전"}</p><p>다음 계절: ${!m.alive ? (this.mode === "spar" ? "휴식 후 다시 수련" : "전사 / 생애 종료") : m.arm >= 2 ? "두 계절 요양과 왼손 무공 수련" : m.arm || m.leg ? "한 계절 요양" : "소모를 회복하고 다음 일정 진행"}.</p><button id="p-again">같은 처지로 다시</button>`;
    this.q("p-again").onclick = () => this.start();
  }
  paint() {
    document.body.dataset.battle = this.mode;
    const m = this.me,
      e = this.enemies[this.target]?.alive
        ? this.enemies[this.target]
        : this.enemies.find((a) => a.alive) || this.enemies[0];
    this.q("p-self").innerHTML =
      `<div class="person"><img src="../../../art/chars/P_m2_2_sect.png" alt="무인 초상"><div><h2>당신</h2><p>${{ hero: "무인", soldier: "병사", leader: "지휘관", strategist: "군사" }[this.role]}</p><b>${this.realms[m.realm]} ${["초입", "완숙", "극"][m.stage]}</b><span class="tag">${m.aura} 호신</span></div></div><div class="state"><p class="${m.life < 30 ? "danger" : ""}">${m.state}</p><p>단전 ${m.years}년 · 내공 ${Math.round(m.inner)}%<br>기력 ${Math.round(m.vigor)}%</p><p>${m.arm >= 2 ? "오른팔 상실 · 왼손 검법" : m.arm ? "오른팔 깊은 상처" : "양팔 온전"} · ${m.leg ? "다리 부상" : "보법 안정"}</p></div><div class="ranks">${Object.entries(
        m.ranks,
      )
        .map(
          ([k, v]) =>
            `<div><span>${k}</span><b>${v > 0 ? "+" : ""}${v} 랭크</b></div>`,
        )
        .join("")}</div><div class="statuslist">${Object.entries(m.effects)
        .map(([k, v]) => `${k} ${v}합`)
        .join(
          " · ",
        )}${m.double ? " · 허상 유지" : ""}${this.growth ? " · 간파의 깨달음" : ""}</div><p class="hint">무공의 효과와 랭크는 다음 합에도 남습니다. 상성과 부상을 읽으세요.</p>`;
    this.q("p-place").textContent =
      this.mode === "war"
        ? "동관 전선 · 주변 교전"
        : this.mode === "spar"
          ? "화산 산문 · 늦은 봄"
          : "섬서 산길 · 해 질 무렵";
    this.q("p-turn").textContent = this.done
      ? "대결 종료"
      : `제${this.round}합 · ${{ spar: "비무", death: "생사결", group: "협공", melee: "난전", war: "무림대전", chase: "추격", escape: "도주" }[this.mode]}`;
    this.q("p-foe").innerHTML =
      `<div class="foe"><img src="../../../art/chars/${this.enemies.indexOf(e) === 0 ? "C14" : this.enemies.indexOf(e) === 1 ? "N08" : "C04"}.png" alt="상대 초상"><div><h2>${e.name}</h2><p>${this.realms[e.realm]} ${["초입", "완숙", "극"][e.stage]} · ${e.aura} 호신</p><p class="vitals">${e.alive ? e.state : "전투 불능"}${e.arm >= 2 ? " · 오른팔 상실" : e.arm ? " · 오른팔 부상" : ""}</p><p>${Object.entries(
        e.ranks,
      )
        .filter(([, v]) => v)
        .map(([k, v]) => `${k} ${v > 0 ? "+" : ""}${v}`)
        .join(" · ")} ${Object.keys(e.effects).join(" · ")}</p></div></div>`;
    this.q("p-targets").innerHTML =
      this.enemies.length > 1
        ? this.enemies
            .map(
              (a, i) =>
                `<button data-target="${i}" class="${i === this.target ? "selected" : ""} ${a.alive ? "" : "down"}" ${!a.alive || this.done ? "disabled" : ""}>${a.name}${a.alive ? "" : " · 전투 불능"}</button>`,
            )
            .join("")
        : "";
    this.q("p-allies").textContent = this.allies.length
      ? "곁의 동료: " +
        this.allies
          .map((a) => a.name + " · " + (a.alive ? a.state : "쓰러짐"))
          .join(" / ")
      : "";
    this.q("p-war").hidden =
      this.mode !== "war" && !["chase", "escape"].includes(this.mode);
    this.q("p-war").textContent =
      this.mode === "war"
        ? `원거리 전령 | 아군 ${this.armies[0]} · 사기 ${this.morale[0]} / 적군 ${this.armies[1]} · 사기 ${this.morale[1]}`
        : `${this.mode === "chase" ? "도망자와" : "추격자와"}의 거리: ${this.distance <= 1 ? "칼이 닿는 거리" : this.distance < 4 ? "몇 걸음 밖" : "기척이 멀어지는 거리"}`;
    const recent = this.lines.slice(-4);
    this.q("p-story").replaceChildren();
    recent.slice(0, 3).forEach((t) => {
      const p = document.createElement("p");
      p.textContent = t;
      this.q("p-story").append(p);
    });
    const notice = document.createElement("p");
    notice.className = "notice";
    notice.textContent = this.done
      ? ""
      : m.life < 25
        ? "다음 일격을 받으면 살아남기 어렵다."
        : e.realm >= m.realm + 2
          ? "두 경지의 벽. 정면 공방으로는 버티기 어렵다."
          : this.round === 2 &&
              ["group", "melee", "war", "chase", "escape"].includes(this.mode)
            ? "산길 양쪽에서 발소리. 다음 합에 누군가 닿는다."
            : e.inner < 12
              ? "상대가 운기할 자리를 찾는다."
              : this.round % 4 === 2
                ? "상대가 검을 높이 든다. 무거운 일격이 올 듯하다."
                : "상대의 발과 호흡을 살핀다.";
    this.q("p-story").append(notice);
    this.q("p-question").textContent =
      this.menu === "arts" ? "어떤 초식을 펼칠까?" : "어떻게 나설까?";
    this.q("p-back").hidden = this.menu !== "arts" || this.done;
    const buttons =
      this.menu === "arts"
        ? this.slots.map((t) => ({
            id: "cast:" + t.id,
            name: t.name,
            tag: t.nature + " · " + t.type,
            text: t.text + ` · 내공 ${t.qi}%`,
            disabled:
              m.inner < t.qi ||
              m.vigor < t.st ||
              (t.id === "double" && (m.life <= 30 || m.double > 0)),
          }))
        : [
            { id: "attack", name: "공격", text: "배운 무공을 펼친다" },
            { id: "guard", name: "방어", text: "받아 버티며 호흡을 고른다" },
            {
              id: "evade",
              name: "회피",
              text:
                this.mode === "chase"
                  ? "보법으로 거리를 좁힌다"
                  : "공격선과 협공에서 벗어난다",
            },
            {
              id: "run",
              name: "도망",
              text:
                this.mode === "spar"
                  ? "검을 거두고 비무를 그만둔다"
                  : "퇴로를 찾고 추적을 끊는다",
            },
          ];
    this.q("p-actions").innerHTML = buttons
      .map(
        (b, i) =>
          `<button data-command="${b.id}" ${this.done || this.lock || b.disabled ? "disabled" : ""}><kbd>${i + 1}</kbd><strong>${b.name}${b.tag ? `<em>${b.tag}</em>` : ""}</strong><small>${b.text}</small></button>`,
      )
      .join("");
    this.q("p-feedback").textContent = this.done
      ? "이 싸움의 결과가 아래에 남았습니다."
      : this.menu === "arts"
        ? "랭크는 -6~+6. 무공의 효과와 내공 소모를 함께 살피세요."
        : "방어와 회피는 다릅니다. 체력은 보이지 않아도 상처와 위험은 드러납니다.";
  }
}
new MartialDuel(document.getElementById("app"));
