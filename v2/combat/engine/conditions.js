// 공통 상태 규칙: 전투·본편이 같은 정의를 사용한다. 전투 시각은 합의 호흡 단위, 본편은 별도 days로 환산한다.
(function (root) {
  "use strict";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    num = (v, d) => (Number.isFinite(v) ? v : d);
  const parts = ["왼팔", "오른팔", "왼다리", "오른다리", "몸통"];
  // name / 직접 느끼는 증상 / 계통 / 잔여 회복일. 진단되지 않은 원인은 이름을 공개하지 않는다.
  const rows = {
    bleed: ["출혈", "피가 멎지 않는다", "wound", 7],
    poison: ["중독", "속이 메스껍고 식은땀이 난다", "toxin", 14],
    numb: ["마비", "팔다리에 감각이 둔하다", "nerve", 3],
    internal: ["내상", "운기할 때 가슴이 욱신거린다", "qi", 21],
    cold: ["한기", "몸속에서 냉기가 올라온다", "cold", 7],
    burn: ["화상", "살갗이 뜨겁고 따갑다", "fire", 14],
    freeze: ["빙결", "얼어붙은 자리가 움직이지 않는다", "cold", 3],
    shock: ["감전", "근육이 뜻대로 움직이지 않는다", "lightning", 2],
    wet: ["젖음", "옷과 몸이 흠뻑 젖었다", "water", 1],
    bind: ["구속", "몸을 움직일 때 무언가 잡아당긴다", "control", 1],
    acupoint: ["점혈", "짚인 자리에서 기혈이 막혔다", "seal", 1],
    qiSeal: ["내공 봉쇄", "모은 내력이 밖으로 나오지 않는다", "qi", 7],
    qiDeviation: ["기혈 역류", "운기할수록 기운이 거슬러 오른다", "qi", 14],
    meridian: ["경맥 손상", "기운이 지나는 자리가 찢어지듯 아프다", "qi", 45],
    corrosion: ["부식상", "상처가 쉽게 아물지 않는다", "wound", 21],
    confusion: ["혼미", "보고 듣는 것이 흐릿하게 엇갈린다", "mind", 2],
    sleep: ["수면", "눈꺼풀이 무겁고 정신이 잠긴다", "mind", 1],
    faint: ["실신", "의식이 끊어졌다 돌아온다", "mind", 1],
    blind: ["시야 차단", "눈앞이 가려졌다", "sense", 1],
    deaf: ["청각 차단", "소리가 멀게 들린다", "sense", 1],
    silence: ["아혈 봉쇄", "소리가 목에서 나오지 않는다", "seal", 1],
    fear: ["위압", "손이 떨리고 호흡이 짧아진다", "mind", 2],
    exhaustion: ["탈진", "사지에 힘이 풀린다", "body", 7],
    breathless: ["호흡 곤란", "숨을 들이켜도 모자라다", "body", 3],
    demonic: ["마기 침식", "낯선 기운이 호흡을 따라 붙는다", "demon", 45],
    heartDemon: ["심마", "지나간 일이 운기할 때마다 떠오른다", "mind", 30],
    gu: ["고독", "몸속에서 무언가 꿈틀거린다", "gu", 90],
    curse: ["금제", "특정한 운공에서 기혈이 죄인다", "seal", 60],
    confession: ["심문약 영향", "생각과 말의 경계가 흐려진다", "mind", 2],
  };
  const catalog = Object.fromEntries(
    Object.entries(rows).map(([k, v]) => [
      k,
      { id: k, n: v[0], symptom: v[1], family: v[2], days: v[3] },
    ]),
  );
  const poisons = [
    ["sangong", "산공독", "중", "qiSeal", 0.9, 0, 80, "흑점·사파"],
    ["mihun", "미혼약", "하", "confusion", 0.8, 0, 45, "하오문·흑점"],
    ["huagu", "화골산", "상", "corrosion", 1.1, 0, 100, "흑점·당가"],
    ["heding", "학정홍", "상", "poison", 1.3, 0, 140, "궁중·흑점"],
    ["wuxing", "무형지독", "극", "poison", 1.15, 30, 180, "사천당가 비전"],
    ["jincan", "금잠고", "극", "gu", 1.0, 45, 240, "오독문·남만"],
    ["paralytic", "취근독", "중", "numb", 0.9, 0, 65, "당가·독곡"],
    ["blood", "혈응산", "중", "bleed", 1, 0, 70, "당가·흑점"],
    ["frost", "빙잠독", "상", "cold", 1, 0, 95, "설산·독곡"],
    ["ember", "화린독", "상", "burn", 1, 0, 95, "남방·독곡"],
    [
      "confession",
      "토진산(자백제)",
      "중",
      "confession",
      0.8,
      8,
      55,
      "의약·심문",
    ],
    ["slow", "삼경독", "상", "poison", 1.1, 60, 200, "사천당가"],
    ["tendon", "연근산", "중", "bind", 0.9, 0, 65, "당가·흑점"],
    ["breath", "폐식향", "중", "breathless", 1, 0, 65, "독곡·흑점"],
    ["heart", "역혈독", "상", "qiDeviation", 0.9, 10, 120, "사파·독곡"],
    ["sleeping", "몽진향", "하", "sleep", 0.7, 10, 35, "하오문·흑점"],
  ].map(([id, n, grade, state, potency, onset, duration, src], i) => ({
    id,
    n,
    grade,
    state,
    potency,
    onset,
    duration,
    src,
    tier: ["하", "중", "상", "극"].indexOf(grade),
    family: catalog[state].family,
    cost: 2 + (i % 3),
    materials: {
      herb: 1 + (i % 2),
      venom: i % 3 === 0 ? 2 : 1,
      mineral: ["huagu", "frost", "ember"].includes(id) ? 1 : 0,
    },
  }));
  const routes = {
    sangong: ["needle", "ingest"],
    mihun: ["inhaled", "ingest"],
    huagu: ["contact"],
    heding: ["needle", "ingest"],
    wuxing: ["needle", "inhaled"],
    jincan: ["ingest", "contact"],
    paralytic: ["needle", "contact"],
    blood: ["needle", "contact"],
    frost: ["needle"],
    ember: ["contact"],
    confession: ["ingest"],
    slow: ["needle", "ingest"],
    tendon: ["needle", "ingest"],
    breath: ["inhaled"],
    heart: ["needle"],
    sleeping: ["inhaled", "ingest"],
  };
  for (const p of poisons) {
    p.routes = routes[p.id] || ["contact"];
    p.trigger =
      { heart: "qi", tendon: "exertion", jincan: "pulse" }[p.id] || null;
  }
  const byPoison = Object.fromEntries(poisons.map((p) => [p.id, p]));
  for (const p of poisons)
    catalog["toxin_" + p.id] = {
      id: "toxin_" + p.id,
      n: p.n,
      family: "toxin",
      symptom: catalog[p.state].symptom,
      days: p.state === "gu" ? 90 : 14,
      poison: p.id,
    };
  const names = Object.fromEntries(
    Object.entries(catalog).map(([k, d]) => [k, d.n]),
  );
  Object.assign(names, {
    bleed: "피가 흐른다",
    poison: "독이 돌고 있다",
    numb: "저리다",
    internal: "내력이 흐트러졌다",
    cold: "한기에 몸이 굳는다",
  });
  const effects = (f) => [
    ...new Set(
      [f.fx, f.effects]
        .flatMap((v) =>
          Array.isArray(v)
            ? v
            : typeof v === "string"
              ? v.split(/[,·\s]+/)
              : [],
        )
        .filter(Boolean),
    ),
  ];
  const baseKey = (k) => byPoison[catalog[k]?.poison]?.state || k;
  const active = (s, t = Infinity) =>
    s &&
    s.power > 0 &&
    (!s.trigger || s.triggered) &&
    (s.onset == null || s.onset <= t);
  function level(f, k) {
    return Object.entries(f.conditions || {}).reduce(
      (a, [id, s]) =>
        baseKey(id) === k && active(s, f.statusClock ?? Infinity)
          ? a + s.power
          : a,
      0,
    );
  }
  function init(f) {
    f.resist = Object.assign(
      {
        cut: 50,
        bone: 50,
        balance: 50,
        organ: 50,
        poison: 50,
        cold: 50,
        fire: 50,
        lightning: 50,
        pain: 50,
        circulation: 50,
        bleed: 50,
        mind: 50,
        demon: 50,
      },
      f.resist,
    );
    f.conditions = Object.fromEntries(
      Object.entries(f.conditions || {})
        .filter(([k, v]) => catalog[k] && v && num(v.power, 0) > 0)
        .map(([k, v]) => [
          k,
          {
            ...v,
            identified:
              v.identified ?? (v.known === false ? false : !catalog[k].poison),
            power: clamp(v.power, 0, 3),
            until: v.until === Infinity ? 1e9 : num(v.until, 90),
            parts: v.parts ? JSON.parse(JSON.stringify(v.parts)) : undefined,
          },
        ]),
    );
    f.missing = (f.missing || []).filter((p) => parts.includes(p));
    if ((f.traits || []).includes("외팔") && !f.missing.length)
      f.missing.push((f.traits || []).includes("왼손잡이") ? "오른팔" : "왼팔");
    f.staggered = 0;
    f.controlDebt = {};
    f.controlGrace = {};
    f.statusClock = 0;
  }
  const resist = (f, k) => num(f.resist?.[k], 50),
    resistance = (f, k) => clamp(1 - (resist(f, k) - 50) / 160, 0.2, 1.35);
  function limb(f, p) {
    if ((f.missing || []).includes(p)) return 0;
    let n = 0;
    for (const [id, s] of Object.entries(f.conditions || {})) {
      if (!active(s, f.statusClock)) continue;
      const k = baseKey(id),
        at = s.parts?.[p] || (s.part === p ? s : null);
      if (at && ["numb", "acupoint", "freeze", "burn"].includes(k))
        n += at.power * (k === "burn" ? 0.12 : 0.24);
    }
    return clamp(1 - n, 0.15, 1);
  }
  function mod(f, k) {
    const n = level(f, "poison") + level(f, "gu") * 0.6,
      c = level(f, "cold"),
      i = level(f, "internal") + level(f, "meridian") * 0.6,
      seal = level(f, "qiSeal"),
      mind =
        level(f, "confusion") +
        level(f, "heartDemon") * 0.5 +
        level(f, "faint") * 0.4 +
        level(f, "sleep") * 0.3 +
        level(f, "confession") * 0.2,
      lock =
        level(f, "freeze") +
        level(f, "bind") * 0.7 +
        level(f, "acupoint") * 0.6 +
        level(f, "numb") * 0.5;
    if (k === "speed")
      return clamp(
        (1 -
          0.07 * n -
          0.09 * c -
          0.16 * lock -
          0.08 * level(f, "shock") -
          0.07 * level(f, "exhaustion") -
          0.02 * level(f, "wet")) *
          limb(f, "왼다리") *
          limb(f, "오른다리"),
        0.18,
        1,
      );
    if (k === "power")
      return clamp(
        1 -
          0.06 * n -
          0.09 * i -
          0.07 * level(f, "burn") -
          0.1 * level(f, "exhaustion") -
          0.13 * seal -
          0.08 * level(f, "numb"),
        0.2,
        1,
      );
    if (k === "qi")
      return clamp(
        1 -
          0.3 * seal -
          0.16 * level(f, "qiDeviation") -
          0.1 * level(f, "demonic") -
          0.15 * level(f, "curse"),
        0.08,
        1,
      );
    if (k === "accuracy")
      return clamp(
        1 - 0.16 * mind - 0.2 * level(f, "blind") - 0.12 * level(f, "fear"),
        0.25,
        1,
      );
    if (k === "read")
      return clamp(
        1 - 0.18 * level(f, "deaf") - 0.12 * level(f, "blind") - 0.1 * mind,
        0.2,
        1,
      );
    if (k === "qiCost")
      return 1 + 0.25 * i + 0.2 * level(f, "qiDeviation") + 0.15 * seal;
    if (k === "guard")
      return clamp(
        1 -
          0.12 * mind -
          0.12 * level(f, "shock") -
          0.1 * lock -
          0.1 * level(f, "blind") -
          0.06 * level(f, "deaf"),
        0.35,
        1,
      );
    return 1;
  }
  function kind(f) {
    if (f.kind) return f.kind;
    const k = f.weapon || f.k || "";
    return /검|도|부|겸|륜/.test(k)
      ? "slash"
      : /창|침|지|암기|비수/.test(k)
        ? "pierce"
        : "blunt";
  }
  const GEN = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
  function element(f) {
    const n = f.n || "",
      sp = f.sp || "";
    if (/빙|한|설/.test(sp) || /빙공|빙혼|한빙|현음|빙백/.test(n))
      return "cold";
    if (/뇌|전/.test(sp) || /뇌공|뇌정|벽력|섬전/.test(n)) return "lightning";
    if (sp === "독" || f.weapon === "독공") return "toxin";
    return (
      f.element || // 이름의 조각이 정한 기운. 빙공은 수행이어도 물이 아니라 얼음이다
      { 화: "fire", 수: "water", 목: "wood", 토: "earth", 금: "metal" }[f.wx] ||
      null
    );
  }
  function damageMul(a, d, f) {
    const fx = effects(f),
      k = kind(f),
      hard = (d.traits || []).includes("철골") ? 15 : 0,
      key =
        k === "slash" || k === "pierce"
          ? "cut"
          : k === "internal"
            ? "organ"
            : "bone",
      shield = clamp((resist(d, key) + hard - 50) / 350, -0.12, 0.25);
    let v =
      (1 - shield * (fx.includes("파갑") ? 0.4 : 1)) *
      (k === "internal" ? clamp(1 + (a.qiLv - d.qiLv) * 0.06, 0.7, 1.2) : 1);
    if (f.wx && GEN[a.qiNature?.wx] === f.wx) v *= 1.05; // 제 기운이 낳는 기운은 잘 실린다. 상대와의 이김과 짐은 affinity.js가 센다
    if (f.yy && a.qiNature?.yy != null) {
      const sign = f.yy === "음" ? -1 : f.yy === "양" ? 1 : 0;
      if (sign)
        v *=
          a.qiNature.yy * sign > 20
            ? 1.06
            : a.qiNature.yy * sign < -20
              ? 0.9
              : 1;
    }
    return v;
  }
  const controlKeys = new Set([
    "freeze",
    "bind",
    "acupoint",
    "sleep",
    "faint",
    "shock",
    "curse",
  ]);
  // 같은 제어를 반복하면 저항이 쌓인다. 경지 차이는 침투량과 지속 시간을 바꾼다.
  // 내력이 깊고 맑으면 독공의 독을 밀어낸다. 화경부터는 거의 듣지 않는다. 이름난 독은 따로 센다
  const ward = (f) =>
    (f.qiLv >= 6 ? 0.05 : f.qiLv >= 5 ? 0.18 : f.qiLv >= 3 ? 0.42 : 0.9) * (f.qiLv >= 3 ? clamp(1 - ((f.pur ?? 88) - 88) / 40, 0.7, 1.4) : 1);
  function add(B, f, k, power, duration, part, ev = [], meta = {}) {
    if (
      !catalog[k] ||
      !f.alive ||
      power <= 0 ||
      (part && f.missing?.includes(part))
    )
      return false;
    f.conditions = f.conditions || {};
    const old = f.conditions[k],
      bk = baseKey(k),
      sr = num(meta.sourceRealm, f.realm || 0),
      gap =
        sr -
        (f.realm || 0) +
        ((meta.sourceStage ?? f.stage ?? 0) - (f.stage || 0)) * 0.25,
      mental = ["mind", "seal"].includes(catalog[k].family);
    let p = power * clamp(Math.pow(1.55, gap), 0.08, 2);
    if (mental) p *= resistance(f, "mind");
    if (controlKeys.has(bk)) {
      if ((f.controlGrace?.[bk] || 0) > B.clock) return false;
      f.controlDebt = f.controlDebt || {};
      const debt = f.controlDebt[bk] || 0;
      p /= 1 + debt * 0.35;
      duration = clamp(
        (duration * Math.pow(1.3, gap)) / (1 + debt * 0.4),
        2,
        24,
      );
      f.controlDebt[bk] = Math.min(8, debt + 0.5);
    }
    if (f.mob && bk !== "poison") p *= 0.45;
    if (bk === "poison" || catalog[k].poison) {
      if (f.poisonImmune) return false;
      p *= resistance(f, "poison") * (catalog[k].poison ? 1 : ward(f));
    }
    if (p < 0.035) return false;
    const until = B.clock + duration,
      onset = B.clock + (meta.onset || 0);
    const next = {
      ...old,
      ...meta,
      power: clamp(Math.max(old?.power || 0, p) + (old ? p * 0.12 : 0), 0, 3),
      until: Math.max(old?.until || 0, until),
      part: part || old?.part,
      known: meta.known ?? true,
      identified: meta.identified ?? !catalog[k].poison,
      onset: old ? Math.min(old.onset ?? B.clock, onset) : onset,
      sourceRealm: sr,
    };
    if (controlKeys.has(bk)) {
      next.controlEnd = old?.controlEnd ?? until;
      next.until = Math.min(next.until, next.controlEnd);
    }
    if (bk === "numb" && part) {
      next.parts = { ...(old?.parts || {}) };
      next.parts[part] = {
        power: Math.max(next.parts[part]?.power || 0, p),
        until: next.until,
      };
      next.power = Math.max(...Object.values(next.parts).map((v) => v.power));
    }
    f.conditions[k] = next;
    if (!old || next.power - old.power > 0.2)
      ev.push({
        k: "condition",
        who: f.id,
        condition: k,
        part: part || null,
        identified: next.identified,
      });
    return true;
  }
  function toxin(B, a, d, id, power = 1, ev = [], opts = {}) {
    const p = byPoison[id];
    if (!p) return false;
    if (opts.route && !p.routes.includes(opts.route)) return false;
    if (opts.route === "inhaled" && (d.holdBreathUntil || 0) > B.clock)
      return false;
    const applied = add(
      B,
      d,
      "toxin_" + id,
      p.potency * power,
      p.duration,
      null,
      ev,
      {
        sourceRealm: a.realm || 0,
        sourceStage: a.stage || 0,
        route: opts.route || null,
        source: a.id,
        poison: id,
        onset: p.onset,
        known: opts.known ?? false,
        identified: opts.identified ?? false,
      },
    );
    if (applied && p.trigger) {
      const s = d.conditions["toxin_" + id];
      if (!s.triggered) {
        s.trigger = p.trigger;
        s.controller = a.uid || a.id;
        s.maturesAt = B.clock + p.onset;
        s.until = 1e9;
        s.onset = 1e9;
      }
    }
    return applied;
  }
  function trigger(B, f, event, ev = [], controller = null) {
    let count = 0;
    for (const [k, s] of Object.entries(f.conditions || {})) {
      if (
        s.trigger !== event ||
        s.triggered ||
        (s.maturesAt || 0) > B.clock ||
        (event === "pulse" && s.controller !== controller)
      )
        continue;
      const p = byPoison[s.poison];
      s.triggered = true;
      s.onset = B.clock;
      s.until = B.clock + (p?.duration || 60);
      s.known = true;
      ev.push({
        k: "condition",
        who: f.id,
        condition: k,
        identified: s.identified,
      });
      count++;
    }
    return count;
  }
  function impact(B, a, d, form, e, ev) {
    if (!(e.dmg > 0) || !d.alive || B.guide) return;
    const frozenBefore = !!d.conditions?.freeze;
    const sleepingBefore = Object.keys(d.conditions || {}).filter(
      (k) => baseKey(k) === "sleep",
    );
    const fx = effects(form),
      contact = !["block", "parry", "evade"].includes(e.k),
      pressure = e.k === "parry" ? 0.12 : e.k === "block" ? 0.3 : 1,
      ratio = clamp(
        Math.pow(
          (a.ax.tec + a.ax.str) / Math.max(1, d.ax.tough + d.ax.tec),
          0.35,
        ),
        0.35,
        1.7,
      ),
      part =
        e.aim ||
        parts.filter((p) => !d.missing.includes(p))[
          Math.floor(B.R() * parts.filter((p) => !d.missing.includes(p)).length)
        ] ||
        "몸통",
      strength = clamp(e.dmg * 4, 0.15, 1.2) * ratio;
    const set = (k, m = 1, t = 60, pt = null) =>
      (pt && (e.wpart = pt), /* 피가 흐르는 자리. 글이 이 자리를 말한다 */
      add(B, d, k, strength * m, t, pt, ev, {
        sourceRealm: a.realm,
        source: a.id,
        known: true,
      }));
    if (
      contact &&
      (fx.includes("중독") || fx.includes("中毒")) &&
      !d.poisonImmune
    )
      set("poison", resistance(d, "poison"), 150);
    if (contact && a.coating?.charges > 0 && a.coating.weapon === form.weapon) {
      toxin(B, a, d, a.coating.id, strength, ev, { route: "needle" });
      a.coating.charges--;
    }
    if (contact && form.toxin) toxin(B, a, d, form.toxin, strength, ev);
    if (
      contact &&
      (fx.includes("출혈") || (kind(form) === "slash" && e.dmg >= 0.16))
    )
      set("bleed", resistance(d, "bleed") * resistance(d, "cut"), 50, part);
    if (
      contact &&
      (fx.includes("마비") || fx.includes("점혈")) &&
      B.R() <
        clamp(
          0.45 + 0.2 * Math.log2(a.ax.tec / Math.max(1, d.ax.tec)),
          0.08,
          0.85,
        )
    )
      set(
        fx.includes("점혈") ? "acupoint" : "numb",
        resistance(d, "circulation"),
        24,
        part,
      );
    if (fx.includes("둔화") || fx.includes("동결"))
      set("cold", pressure * resistance(d, "cold"), 35);
    if (
      fx.includes("내상") ||
      kind(form) === "internal" ||
      (kind(form) === "blunt" &&
        a.qiLv >= 1 &&
        a.qi > 0.1 &&
        e.dmg >= 0.18 &&
        ["강", "중"].includes(e.myo) &&
        B.R() < 0.2)
    )
      set(
        "internal",
        pressure * resistance(d, "organ") * resistance(d, "circulation"),
        70,
      );
    if (contact && fx.includes("흡기")) {
      const q = Math.min(d.qi, 0.06 * strength);
      d.qi -= q;
      a.qi = clamp(a.qi + q * 0.5, 0, 1);
      ev.push({ k: "drain", who: a.id, to: d.id });
    }
    for (const [tag, k] of Object.entries({
      火傷: "burn",
      화상: "burn",
      탈혼: "confusion",
      위압: "fear",
      봉기: "qiSeal",
      아혈: "silence",
      수혈: "sleep",
      훈혈: "faint",
      금제: "curse",
      실명: "blind",
      소음: "deaf",
      구속: "bind",
      속박: "bind",
      질식: "breathless",
      기절: "faint",
    }))
      if (contact && fx.includes(tag))
        set(
          k,
          pressure,
          controlKeys.has(k) ? 14 : 50,
          ["burn", "numb", "acupoint", "bleed", "freeze", "corrosion"].includes(
            k,
          )
            ? part
            : null,
        );
    const el = element(form),
      wet = level(d, "wet");
    if (el === "fire") {
      if (contact && d.coating?.charges > 0) d.coating.charges--; // 불은 병기에 바른 독을 태운다
      if (wet) {
        delete d.conditions.wet;
        set("burn", 0.25 * pressure, 35, part);
      } else set("burn", pressure * resistance(d, "fire"), 70, part);
      if (d.conditions.cold)
        d.conditions.cold.power = Math.max(
          0,
          d.conditions.cold.power - strength * 0.5,
        );
      if (d.conditions.freeze)
        d.conditions.freeze.power = Math.max(
          0,
          d.conditions.freeze.power - strength * 0.6,
        );
    }
    if (el === "cold") {
      set("cold", pressure * resistance(d, "cold"), 60);
      if (contact && (level(d, "cold") >= 1 || wet))
        set("freeze", 0.7 * resistance(d, "cold"), 14, part);
    }
    if (el === "lightning" && contact)
      set(
        "shock",
        (1 + Math.min(1, wet)) * 0.65 * resistance(d, "lightning"),
        10,
        part,
      );
    if (el === "water") {
      set("wet", 0.8 * pressure, 80);
      if (contact) set("bind", 0.45, 14, part);
      if (form.t === "살" && contact) set("breathless", 0.6, 35);
    }
    if (el === "wood" && contact) set("bind", 0.55, 15, part);
    if (el === "earth" && contact) set("exhaustion", 0.5, 40);
    if (el === "metal" && contact) set("bleed", 0.45, 45, part);
    if (form.demonic || fx.includes("마기"))
      set("demonic", 0.35 * pressure * resistance(d, "demon"), 150);
    if (contact && e.dmg > 0.04) {
      for (const k of sleepingBefore) delete d.conditions[k];
      if (frozenBefore && d.conditions.freeze && kind(form) === "blunt")
        delete d.conditions.freeze;
    }
  }
  // 맞댄 손을 타고 넘어온 기운. 이긴 쪽에도 남는다. 돌려주는 값은 화면에 적을 기운의 이름
  function leave(B, f, o, k, ev) {
    const form = (o.forms || [])[0] || {}, el = element(form), dark = form.demonic || o.way === "마공",
      c = { fire: "burn", cold: "cold", lightning: "shock", water: "wet", toxin: "poison" }[el], wards = { burn: "fire", cold: "cold", shock: "lightning", poison: "poison" };
    if (!f.alive || (!c && !dark) || (c === "poison" && f.poisonImmune)) return null;
    const key = c || "demonic", m = { sourceRealm: o.realm, source: o.id, known: true };
    return add(B, f, key, k * (wards[c] ? resistance(f, wards[c]) : resistance(f, "demon")), key === "shock" ? 8 : 70, key === "burn" || key === "shock" ? "오른팔" : null, ev, m) ? c ? el : "demonic" : null;
  }
  function stagger(f, amount) {
    const remain = Math.max(0, 6 - (f.staggered || 0)),
      actual = Math.min(remain, Math.max(0, amount) * resistance(f, "balance"));
    f.t += actual;
    f.staggered = (f.staggered || 0) + actual;
    return actual;
  }
  function advance(B, to) {
    const dt = Math.max(0, to - B.clock),
      ev = [];
    if (!dt) return ev;
    for (const f of Object.values(B.fighters)) {
      if (!f.alive || f.gone) continue;
      const oldHp = f.hp,
        wound = Object.values(f.hurt || {}).filter((v) => v >= 3).length,
        base = 0.0012 * wound * resistance(f, "bleed") * (f.bandaged ? 0.3 : 1);
      let loss = base * dt;
      const bleeds = Object.entries(f.conditions || {})
        .filter(([k]) => baseKey(k) === "bleed")
        .map(([, v]) => v);
      const times = [
        ...new Set([
          B.clock,
          to,
          ...bleeds.flatMap((s) => [
            clamp(s.onset ?? B.clock, B.clock, to),
            clamp(s.until, B.clock, to),
          ]),
        ]),
      ].sort((a, b) => a - b);
      for (let j = 1; j < times.length; j++) {
        const from = times[j - 1],
          end = times[j];
        const rate = Math.max(
          base,
          ...bleeds
            .filter((s) => (s.onset ?? 0) <= from && s.until >= end)
            .map((s) => 0.0025 * s.power * (f.bandaged ? 0.3 : 1)),
        );
        loss += (rate - base) * (end - from);
      }

      f.statusClock = to;
      for (const [k, s] of Object.entries(f.conditions || {})) {
        const start = Math.max(B.clock, s.onset ?? B.clock),
          t = Math.max(0, Math.min(to, s.until) - start);
        if (!t) continue;
        const bk = baseKey(k),
          power = s.power;
        if (["poison", "burn", "corrosion", "gu"].includes(bk)) {
          loss +=
            { poison: 0.0025, burn: 0.0016, corrosion: 0.0021, gu: 0.0018 }[
              bk
            ] *
            power *
            t;
          if (bk === "poison") f.sta = clamp(f.sta - 0.0015 * power * t, 0, 1);
        }
        if (["qiSeal", "qiDeviation", "meridian", "demonic"].includes(bk))
          f.qi = clamp(f.qi - 0.003 * power * t, 0, 1);
        if (["breathless", "exhaustion", "cold"].includes(bk))
          f.sta = clamp(f.sta - 0.003 * power * t, 0, 1);
        if (!s.known && to >= (s.onset || 0)) {
          s.known = true;
          ev.push({
            k: "condition",
            who: f.id,
            condition: k,
            identified: false,
          });
        }
        if (s.parts) {
          for (const [p, v] of Object.entries(s.parts))
            if (v.until <= to) delete s.parts[p];
          if (Object.keys(s.parts).length) {
            s.power = Math.max(...Object.values(s.parts).map((v) => v.power));
            s.until = Math.max(...Object.values(s.parts).map((v) => v.until));
          }
        }
      }
      f.hp = clamp(f.hp - loss, 0, 1);
      for (const [k, s] of Object.entries(f.conditions || {}))
        if (s.until <= to || s.power <= 0.01) {
          delete f.conditions[k];
          if (controlKeys.has(baseKey(k))) {
            f.controlGrace = f.controlGrace || {};
            f.controlGrace[baseKey(k)] = s.until + 6;
          }
          if (s.known) ev.push({ k: "conditionEnd", who: f.id, condition: k });
        }
      for (const k in f.controlDebt)
        f.controlDebt[k] = Math.max(0, f.controlDebt[k] - dt * 0.008);
      if (f.hp <= 0 && oldHp > 0) {
        f.alive = false;
        ev.push({
          k: "fall",
          who: f.id,
          art: level(f, "poison") ? "독" : "상태 악화",
        });
      }
    }
    B.clock = to;
    return ev;
  }
  function status(f, own = false) {
    const out = [];
    for (const [k, s] of Object.entries(f.conditions || {})) {
      if (!active(s, f.statusClock) || (!own && !s.known)) continue;
      const def = catalog[k];
      if (!def) continue;
      const label = s.identified === false ? def.symptom : names[k] || def.n;
      if (baseKey(k) === "numb" && s.parts)
        out.push(...Object.keys(s.parts).map((p) => p + " 저림"));
      else out.push((s.part ? s.part + " · " : "") + label);
    }
    if (
      Object.values(f.hurt || {}).some((v) => v >= 3) &&
      !level(f, "bleed") &&
      (own || Object.keys(f.hurt).some((p) => f.info?.seen?.has("hurt:" + p)))
    )
      out.push(names.bleed);
    return [...new Set(out)];
  }
  function snapshot(f) {
    return JSON.parse(
      JSON.stringify(
        Object.fromEntries(
          Object.entries(f.conditions || {}).filter(
            ([k, s]) => catalog[k] && s.power > 0.01,
          ),
        ),
      ),
    );
  }
  function utility(a, d, form, known) {
    const fx = effects(form),
      el = element(form);
    let v = 0;
    if (fx.includes("중독") && !d.poisonImmune)
      v += (0.05 * resistance(d, "poison")) / (1 + level(d, "poison"));
    if (fx.includes("출혈")) v += 0.025 / (1 + level(d, "bleed"));
    if (fx.includes("마비") || fx.includes("점혈")) v += 0.03;
    if (fx.includes("내상")) v += 0.025;
    if (el) v += 0.035 / (1 + Object.keys(d.conditions || {}).length * 0.15);
    return known ? v : Math.min(v, 0.045);
  }
  const treatmentGroups = {
    지혈: ["bleed"],
    해독: ["poison", "toxin"],
    산공해약: ["qiSeal"],
    해고: ["gu"],
    해혈: ["acupoint", "silence", "curse"],
    속맥: ["meridian"],
    운기: ["internal", "qiDeviation", "qiSeal", "cold"],
    정화: ["demonic", "heartDemon", "confusion"],
    냉각: ["burn"],
    보온: ["cold", "freeze"],
    진정: ["confusion", "fear", "heartDemon", "sleep"],
    호흡: ["breathless"],
    세척: ["corrosion"],
    휴식: ["exhaustion", "shock", "wet", "bind", "faint", "blind", "deaf"],
  };
  function treat(f, method, power = 1, options = {}) {
    let changed = 0;
    for (const [k, s] of Object.entries(f.conditions || {})) {
      const bk = baseKey(k),
        def = catalog[k],
        group = treatmentGroups[method] || [];
      if (
        !group.includes(bk) &&
        !(group.includes("toxin") && def.poison && bk !== "gu")
      )
        continue;
      if (
        method === "속맥" &&
        (!options.expert ||
          (options.skill || 0) < 80 ||
          (options.practitionerRealm || 0) < (s.sourceRealm || 0) - 1)
      )
        continue;
      if (method === "해독" && def.poison) {
        const p = byPoison[def.poison];
        if (p.tier >= 2 && !options.specific && options.skill < 60) continue;
      }
      if (
        ["해혈", "해고"].includes(method) &&
        ((s.sourceRealm || 0) >
          (options.practitionerRealm ?? f.realm ?? 0) + 1 ||
          (method === "해고" && (options.skill || 0) < 75))
      )
        continue;
      const was = s.power;
      s.power = Math.max(0, s.power - power);
      changed += was - s.power;
      if (s.power <= 0.01) delete f.conditions[k];
    }
    return changed;
  }
  function controlScore(f) {
    return (
      0.6 * level(f, "numb") +
      ["freeze", "bind", "acupoint", "sleep", "faint", "curse"].reduce(
        (v, k) => v + level(f, k),
        0,
      )
    );
  }
  function restricted(f, kind = "attack") {
    if (kind === "voice" && level(f, "silence") > 0.6) return true;
    return (
      level(f, "sleep") > 0.7 || level(f, "faint") > 1 || controlScore(f) > 3.2
    );
  }
  const api = {
    catalog,
    poisons,
    byPoison,
    baseKey,
    level,
    init,
    effects,
    kind,
    limb,
    mod,
    resistance,
    damageMul,
    add,
    toxin,
    impact,
    leave,
    stagger,
    advance,
    status,
    snapshot,
    trigger,
    utility,
    names,
    element,
    treat,
    controlScore,
    restricted,
    GEN,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.BOUT_CONDITIONS = api;
})(typeof window !== "undefined" ? window : globalThis);
