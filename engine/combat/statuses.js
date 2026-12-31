// 독학·수집·처치와 전투 상태를 잇는다. 전투 호흡 시각과 본편 회복일은 혼용하지 않는다.
(function (G) {
  "use strict";
  const L = G.LIFE,
    C = G.BOUT_CONDITIONS;
  if (!L || !C) return;
  const S = (L.STA = {}),
    I = () => L._in,
    clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  G.POISONS = C.poisons.map((p) => ({ ...p, effect: C.catalog[p.state].n }));
  S.immune = (P) => {
    const traits = [
      ...(P.traits || []),
      ...(Array.isArray(P.body?.traits) ? P.body.traits : []),
    ];
    if (
      P.poisonImmune ||
      P.body?.poisonImmune ||
      traits.some(
        (t) =>
          ["만독불침", "독 면역"].includes(typeof t === "string" ? t : t.n) ||
          [t?.fx?.special].flat().includes("독 면역"),
      )
    )
      return true;
    return !!(P.st && I().fxAll(P, "special").flat().includes("독 면역"));
  };
  S.owns = (P, n) =>
    n.captorId ? n.captorId === "player:" + P.seed : n.captor === P.name;
  S.ensure = (P) => {
    P.statuses = P.statuses || {};
    const t = (P.toxicology = P.toxicology || {});
    t.stock = t.stock || {};
    t.materials = Object.assign({ herb: 0, venom: 0, mineral: 0 }, t.materials);
    t.identified = t.identified || [];
    t.recipes = t.recipes || [];
    if (P.member?.fid === "tang" && P.age >= 12 && !t.basicTaught) {
      if (!t.recipes.includes("paralytic")) t.recipes.push("paralytic");
      t.basicTaught = true;
    }
    t.research = t.research || {};
    t.samples = t.samples || [];
    t.skill = t.skill || 0;
    t.work = t.work || {};
    t.mastery = Object.assign(
      { identify: 0, brew: 0, medicine: 0, delivery: 0, control: 0 },
      t.mastery,
    );
    return t;
  };
  S.skill = (P, domain = "general") => {
    const t = S.ensure(P);
    let v =
      (P.member?.fid === "tang" ? 12 : 0) +
      (P.career === "doctor" && domain === "medicine"
        ? 15
        : P.career === "doctor"
          ? 8
          : 0);
    for (const a of P.arts || []) {
      if (
        !a.def ||
        a.lock ||
        !/독|해독|의술|제독|암기/.test(a.def.n + " " + a.def.k)
      )
        continue;
      let weight = 1;
      if (domain === "medicine" && !/해독|의술|의공/.test(a.def.n))
        weight = 0.3;
      if (domain === "brew" && a.def.k === "암기") weight = 0.25;
      if (
        domain === "delivery" &&
        !/독공|암기|독지|독장/.test(a.def.n + " " + a.def.k)
      )
        weight = 0.3;
      v += Math.min(12, (L.s12 ? L.s12(a) : a.sung || 0) * 1.5) * weight;
    }
    const practical =
      domain === "general"
        ? Object.values(t.mastery).reduce((a, b) => a + b, 0) / 5
        : t.mastery[domain] || 0;
    return clamp(v + t.skill * 0.7 + practical * 0.3, 0, 100);
  };
  const advanceMastery = (P, key, value) => {
    const t = S.ensure(P);
    t.mastery[key] = Math.min(100, (t.mastery[key] || 0) + value);
  };
  const proxy = (P) => ({
    realm: P.realm || 0,
    conditions: P.statuses || {},
    statusClock: 0,
    qi: 1,
    hp: 1,
    sta: 1,
    alive: true,
    resist: {
      poison: P._statusPoisonResist || 50,
      mind: clamp(P.apt?.심성 || 50, 0, 100),
    },
    missing: [],
  });
  S.trainingMul = (P) => {
    if (!P.statuses || !Object.keys(P.statuses).length) return 1;
    const f = proxy(P);
    return clamp(
      (C.mod(f, "speed") + C.mod(f, "power") + C.mod(f, "accuracy")) / 3,
      0.25,
      1,
    );
  };
  S.legacyMul = (P) => {
    if (!P.statuses || !Object.keys(P.statuses).length) return 1;
    const f = proxy(P);
    return Math.min(C.mod(f, "speed"), C.mod(f, "accuracy"));
  };
  S.qiMul = (P) => {
    if (!P.statuses || !Object.keys(P.statuses).length) return 1;
    return C.mod(proxy(P), "qi");
  };
  S.sync = (P) => {
    P.poison = Object.keys(P.statuses || {}).some(
      (k) => C.catalog[k]?.family === "toxin" || k === "poison" || k === "gu",
    )
      ? 1
      : 0;
  };
  S.expose = function (P, id, power = 1, source = {}) {
    S.ensure(P);
    const alias = {
      산공독: "sangong",
      미혼향: "mihun",
      미혼약: "mihun",
      자백제: "confession",
      금잠고: "jincan",
      화골산: "huagu",
      학정홍: "heding",
      무형지독: "wuxing",
    };
    id = alias[id] || id;
    const pi = C.byPoison[id],
      key = pi ? "toxin_" + id : C.catalog[id] ? id : "poison";
    // 천독지체(2026-12-15 특성 감사: 설명만 있고 구현이 없었다): 독에 당하면 독이 몸에 머물지 않고 내공으로 녹는다
    if (pi && Array.isArray(P.traits) && (I().fxAll(P, "special") || []).flat().includes("독을 내공으로")) {
      const g = Math.max(1, (P.capa || 10) * 0.08);
      P.qi = Math.min(Math.max(P.capa || 0, P.qi || 0), (P.qi || 0) + g);
      if (source.say !== false) I().say(P, "독기가 핏줄로 번지다 단전에서 멎었다. 몸이 독을 삼켜 내공으로 바꾸었다.", "muted");
      return null;
    }
    if (L.CF && Array.isArray(P.traits) && L.CF.poison(P, pi || key === "poison", source)) return null; // 독을 아는 동행이 먼저 알아챘다(v2/engine/activities/compfx.js)
    const already = !!P.statuses[key];
    const f = proxy(P);
    f.poisonImmune = S.immune(P);
    const b = { clock: 0, R: P.R || Math.random };
    const events = [];
    const applied = C.add(b, f, key, power, 1e9, source.part || null, events, {
      known: source.known ?? false,
      identified: source.identified ?? false,
      sourceRealm: source.realm ?? P.realm,
      source: source.name || "알 수 없는 기운",
      onset: pi?.onset || 0,
    });
    const v = applied ? f.conditions[key] : null;
    if (v) {
      if (
        !source.migrate &&
        !already &&
        (C.catalog[key].family === "toxin" || C.baseKey(key) === "gu")
      ) {
        P.cnt = P.cnt || {};
        P.cnt.중독 = (P.cnt.중독 || 0) + 1;
      }
      v.days = Math.max(v.days || 0, source.days || C.catalog[key].days);
      if (pi?.trigger) {
        v.trigger = pi.trigger;
        v.triggered = false;
      }
      v.onsetDays = pi?.onset ? Math.max(1, Math.round(pi.onset / 20)) : 0;
      delete v.until;
      delete v.onset;
      S.sync(P);
      if (source.say !== false) I().say(P, C.catalog[key].symptom + ".", "ng");
    }
    return v || null;
  };
  S.forBout = function (P) {
    S.ensure(P);
    if (
      P.poison &&
      !Object.keys(P.statuses).some(
        (k) => C.catalog[k]?.family === "toxin" || C.baseKey(k) === "gu",
      )
    )
      S.expose(P, "poison", 0.5, { say: false, migrate: true });
    const out = {};
    for (const [k, s] of Object.entries(P.statuses)) {
      if (!C.catalog[k] || s.power <= 0.01) continue;
      const control = ["control", "nerve", "seal", "mind"].includes(
        C.catalog[k].family,
      );
      out[k] = {
        ...s,
        until: control ? Math.min(90, Math.max(4, (s.days || 1) * 12)) : 1e9,
        onset: (s.onsetDays || 0) * 12,
      };
    }
    return out;
  };
  S.afterBout = function (P, n, r, spec = {}) {
    const t = S.ensure(P);
    t.coating = r.coating || null;
    for (const [id, count] of Object.entries(r.usedToxins || {}))
      advanceMastery(
        P,
        id.startsWith("antidote_") ? "medicine" : "delivery",
        Math.min(2, count * 0.2),
      );
    if (r.subdued && r.subdued !== "me") advanceMastery(P, "control", 0.8);
    for (const [id, count] of Object.entries(r.usedToxins || {}))
      t.stock[id] = Math.max(0, (t.stock[id] || 0) - count);
    const convert = (conditions, old) => {
      const out = {};
      for (const [k, s] of Object.entries(conditions || {})) {
        const d = C.catalog[k];
        if (!d || s.power <= 0.01) continue;
        const remaining = Math.max(0, (s.until || 0) - (r.clock || 0));
        if (!remaining) continue;
        const days = old?.[k]?.days ?? d.days;
        out[k] = {
          ...s,
          days,
          onsetDays: Math.max(
            0,
            Math.round(((s.onset || 0) - (r.clock || 0)) / 12),
          ),
        };
      }
      deleteKeys(out);
      return out;
    };
    function deleteKeys(obj) {
      for (const s of Object.values(obj)) {
        delete s.until;
        delete s.onset;
        delete s.parts;
        delete s.controlEnd;
      }
    }
    const previous = new Set(Object.keys(P.statuses));
    P.statuses = convert(r.conditions, P.statuses);
    const newPoison = Object.keys(P.statuses).filter(
      (k) =>
        !previous.has(k) &&
        (C.catalog[k]?.family === "toxin" || C.baseKey(k) === "gu"),
    );
    if (newPoison.length) {
      P.cnt = P.cnt || {};
      P.cnt.중독 = (P.cnt.중독 || 0) + newPoison.length;
    }
    S.sync(P);
    for (const a of r.allies || []) {
      const ally = (spec.allies || []).find((x) => x.id === a.id)?.npc;
      if (ally) {
        ally.statuses = convert(a.conditions, ally.statuses);
        S.sync(ally);
      }
    }
    if (n) {
      n.statuses = convert(r.foeConditions, n.statuses);
      if (r.foeToxinStock) S.ensure(n).stock = { ...r.foeToxinStock };
      S.sync(n);
      if (r.subdued && r.subdued !== "me") {
        n.captive = true;
        n.captor = P.name;
        n.captorId = "player:" + P.seed;
        n.captivePlace = P.place;
        n.subduedAt = P.year;
        if (L.REL) L.REL.see(P, n);
        n.bond = Math.min(n.bond || 0, -10);
        I().say(P, n.name + "의 움직임을 묶었다. 숨은 붙어 있다.", "act");
      }
    }
    if (r.subdued === "me")
      I().say(P, "상대에게 제압당했다. 무공을 다시 펼칠 틈이 없었다.", "ng");
  };
  S.canWork = (P) => {
    const t = S.ensure(P),
      key = P.year + ":" + P.month;
    return !t.work[key] && P.age >= 8 && !P.captivity && !P.jail;
  };
  const DID = { collect: "독초를 거두느라", research: "거둔 것을 살피느라", brew: "독과 약을 빚느라" }, spent = (P) => (DID[S.ensure(P).workDid] || "독을 다루느라") + " 이번 달을 다 썼다. 다음 달에 다시 할 수 있다.";
  const spendWork = (P, did) => {
    if (!S.canWork(P)) return false;
    const t = S.ensure(P);
    t.work[P.year + ":" + P.month] = true; t.workDid = did;
    for (const k of Object.keys(t.work))
      if (+k.split(":")[0] < P.year - 1) delete t.work[k];
    return true;
  };
  S.collect = function (P) {
    const t = S.ensure(P);
    if (!spendWork(P, "collect"))
      return { ok: false, text: spent(P) };
    const skill = S.skill(P, "identify"),
      rng = P.R || Math.random;
    const place = (G.PLACES2?.[P.place]?.n || "") + " " + (P.region || "");
    const habitat =
      /산|곡|남만|사천|쓰촨|동굴|운남|sichuan|yunnan|nanman/i.test(place);
    t.materials.herb += 1 + Math.floor(rng() * 2);
    if (habitat || P.member?.fid === "tang") t.materials.venom += 1;
    if (skill >= 25 && rng() < 0.35) t.materials.mineral += 1;
    const pool = C.poisons.filter(
      (p) => p.tier <= Math.floor(skill / 25) && p.id !== "confession",
    );
    const weighted = pool.flatMap((p) =>
      Array(Math.max(1, 12 - p.tier * 4)).fill(p),
    );
    const sample = weighted[Math.floor(rng() * weighted.length)];
    if (
      sample &&
      t.samples.length < 20 &&
      !t.samples.some((s) => s.id === sample.id && s.where === P.place)
    ) {
      t.samples.push({
        id: sample.id,
        where: P.place,
        year: P.year,
        identified: false,
      });
    }
    t.skill = Math.min(70, t.skill + 0.5);
    advanceMastery(P, "identify", 0.5);
    return {
      ok: true,
      text: habitat
        ? "독초와 독충의 흔적을 살펴 재료를 거두었다. 따로 봉한 표본은 아직 감별하지 않았다."
        : "주변에서 쓸 만한 약재를 거두었다. 독충은 찾지 못했다.",
    };
  };
  S.research = function (P, id) {
    const t = S.ensure(P);
    const p =
      C.byPoison[id] ||
      C.byPoison[t.samples.find((s) => !s.identified)?.id] ||
      C.byPoison.mihun;
    if (t.materials.herb < 1)
      return { ok: false, text: "감별할 약재가 부족하다." };
    if (!spendWork(P, "research")) return { ok: false, text: spent(P) };
    t.materials.herb--;
    const skill = S.skill(P, "identify");
    if (skill + 15 < p.tier * 25)
      return {
        ok: false,
        text: "이 독의 성질은 지금 아는 수법으로 가릴 수 없다. 독공 고수의 가르침이 필요하다.",
      };
    t.research[p.id] = (t.research[p.id] || 0) + 1;
    t.skill = Math.min(80, t.skill + 1.5);
    advanceMastery(P, "identify", 1);
    if (!t.identified.includes(p.id)) t.identified.push(p.id);
    for (const s of t.samples) if (s.id === p.id) s.identified = true;
    if (t.research[p.id] >= 1 + p.tier && !t.recipes.includes(p.id)) {
      t.recipes.push(p.id);
      P.real = (P.real || 0) + 5 + p.tier * 10;
      P.trigger = Math.max(P.trigger || 0, 1);
      S.practice(P, 1 + p.tier * 0.2);
    }
    return {
      ok: true,
      text:
        p.n +
        "의 성질을 살폈다. " +
        (t.recipes.includes(p.id)
          ? "재료와 취급법을 정리했다."
          : "아직 처방을 완성하지 못했다."),
    };
  };
  S.brew = function (P, id) {
    const t = S.ensure(P),
      antidote = id.startsWith("antidote_"),
      key = antidote ? id.slice(9) : id,
      p = C.byPoison[key];
    if (!p || !t.recipes.includes(key) || S.skill(P, "brew") + 10 < p.tier * 25)
      return { ok: false, text: "아직 이 처방을 다룰 수 없다." };
    if ((t.stock[id] || 0) >= 8)
      return { ok: false, text: "안전하게 보관할 수 있는 양을 채웠다." };
    const cost = antidote ? { herb: 2, venom: 0, mineral: 1 } : p.materials;
    for (const [k, v] of Object.entries(cost))
      if (t.materials[k] < v)
        return { ok: false, text: "조제할 재료가 부족하다." };
    if (!spendWork(P, "brew"))
      return { ok: false, text: spent(P) };
    for (const [k, v] of Object.entries(cost)) t.materials[k] -= v;
    t.stock[id] = (t.stock[id] || 0) + 1;
    t.skill = Math.min(80, t.skill + 0.8);
    advanceMastery(P, "brew", 1);
    return {
      ok: true,
      text:
        (antidote ? p.n + "의 해약" : p.n) +
        " 한 회분을 봉했다. 함부로 섞지 않고 표기를 남겼다.",
    };
  };
  S.diagnose = function (P, target = P) {
    const skill = S.skill(P, "identify"),
      out = [];
    for (const [k, s] of Object.entries(target.statuses || {})) {
      const def = C.catalog[k];
      if (!def) continue;
      const p = C.byPoison[def.poison];
      if (
        skill >= 15 + (p?.tier || 0) * 20 &&
        ((target.realm || 0) <= P.realm + 1 || skill >= 75)
      ) {
        s.identified = true;
        out.push(def.n);
        if (def.poison && !S.ensure(P).identified.includes(def.poison))
          P.toxicology.identified.push(def.poison);
      }
    }
    return out;
  };
  S.treat = function (P, method, id, expert = null) {
    S.ensure(P);
    const f = proxy(P),
      skill = expert
        ? Math.max(S.skill(P, "medicine"), expert.skill || 0)
        : S.skill(P, "medicine"),
      options = {
        skill,
        expert: !!expert,
        practitionerRealm: expert?.realm ?? P.realm,
        specific: false,
      };
    let amount = 0.35 + skill / 80;
    if (id) {
      const t = P.toxicology,
        antidote = id.startsWith("antidote_");
      if (!(t.stock[id] > 0)) return { ok: false, text: "쓸 약이 없다." };
      if (antidote) {
        const key = "toxin_" + id.slice(9),
          state = P.statuses[key];
        if (!state)
          return { ok: false, text: "이 해약이 맞는 증상이 확인되지 않았다." };
        t.stock[id]--;
        state.power = Math.max(0, state.power - 1.5);
        if (state.power <= 0.01) delete P.statuses[key];
        S.sync(P);
        return { ok: true, text: "맞는 해약을 써서 독기를 걷어 냈다." };
      }
    }
    const hadInside = !!P.statuses.internal;
    const q = C.treat(f, method, amount, options);
    if (hadInside && !P.statuses.internal) {
      if (P.body) {
        delete P.body.internal;
        delete P.body.internalAt;
      }
      // 싸움에서 받은 내상만 걷힌다. 주화입마·영약 운기로 상한 속은 이 치료로 낫지 않는다(2026-12-15)
      const fightInside = (w) => w.k === "내상" && /싸움|장력|겨루|수를 받/.test(w.why || "");
      if ((P.wounds || []).some(fightInside)) {
        P.wounds = P.wounds.filter((w) => !fightInside(w));
        P.hurt = Math.max(0, ...P.wounds.map((w) => w.lv || 0));
      }
    }

    if (q > 0) advanceMastery(P, "medicine", expert ? 0.1 : 0.4);
    S.sync(P);
    return {
      ok: q > 0,
      text:
        q > 0
          ? "처치 뒤 증상이 누그러졌다. 남은 증상은 계속 살펴야 한다."
          : "지금의 수법으로는 풀리지 않는다. 다른 처치나 전문가가 필요하다.",
    };
  };
  S.interrogate = function (P, n, method = "대화") {
    const t = S.ensure(P),
      key = P.year + ":" + P.month;
    if (
      !n?.captive ||
      !S.owns(P, n) ||
      (n.captivePlace && n.captivePlace !== P.place)
    )
      return { ok: false, text: "제압하여 붙잡은 상대가 아니다." };
    if (n.lastInterrogation === key)
      return { ok: false, text: "같은 질문을 거듭해도 새 답은 나오지 않았다." };
    if (method === "자백제" && !(t.stock.confession > 0))
      return { ok: false, text: "쓸 자백제가 없다." };
    n.lastInterrogation = key;
    if (method === "자백제") {
      t.stock.confession--;
      const effect = S.expose(n, "confession", 0.8, {
        realm: P.realm,
        say: false,
      });
      if (effect) {
        effect.onsetDays = 0;
        effect.known = true;
      }
      if (L.REL)
        L.REL.record(
          P,
          n,
          "coercion",
          { trust: -15, resentment: 15 },
          "약물로 진술을 요구했다.",
        );
      P.infamy = (P.infamy || 0) + 15;
    }
    const trust = L.REL ? L.REL.state(P, n).trust : n.bond || 0,
      pressure = clamp(C.level(proxy(n), "confession") * 0.18, 0, 0.3),
      will = (n.will || n.apt?.심성 || 60) / 100,
      odds = clamp(
        0.25 + trust / 200 + pressure - 0.2 * will + 0.04 * (P.realm - n.realm),
        0.06,
        0.8,
      ),
      roll = (P.R || Math.random)();
    const text =
      roll < odds
        ? n.testimony ||
          n.claim ||
          (n.org
            ? "자신이 일했던 곳이 " +
              n.org +
              "였다고 말했다. 소속 기록을 확인해 볼 수 있다."
            : "마지막으로 머무른 고을과 지나온 길에 관해 말했다. 그곳에서 다른 사람의 말을 들어야 한다.")
        : roll < odds + 0.25
          ? "이름과 날짜가 앞뒤로 엇갈렸다. 다른 기억을 섞어 말하는 것 같다."
          : "입을 다물거나 모른다는 말만 되풀이했다.";
    P.leads = P.leads || [];
    P.leads.push({ who: n.name, text, verified: false, year: P.year, method });
    return {
      ok: true,
      text: n.name + ": " + text + " 진술의 사실 여부는 아직 알 수 없다.",
    };
  };
  S.searchCaptive = function (P, n) {
    if (
      !n?.captive ||
      n.captor !== P.name ||
      (n.captivePlace && n.captivePlace !== P.place)
    )
      return { ok: false, text: "여기에서 붙잡아 둔 상대가 아니다." };
    const dst = S.ensure(P),
      src = S.ensure(n);
    let taken = 0;
    for (const [id, count] of Object.entries(src.stock)) {
      if (!C.byPoison[id] || count <= 0) continue;
      const amount = Math.min(count, Math.max(0, 8 - (dst.stock[id] || 0)));
      dst.stock[id] = (dst.stock[id] || 0) + amount;
      src.stock[id] -= amount;
      taken += amount;
    }
    if (taken) {
      if (L.REL)
        L.REL.record(
          P,
          n,
          "seizedPoison",
          { resentment: 5 },
          "독낭을 거두었다.",
        );
      return {
        ok: true,
        text: "봉한 독물을 거두어 따로 보관했다. 이름을 모르는 것은 감별해야 한다.",
      };
    }
    return {
      ok: false,
      text: "더 거둘 독물이 없거나 안전하게 보관할 자리가 없다.",
    };
  };
  S.advance = function (P, days = 30, care = false, activity = "") {
    S.ensure(P);
    for (const [k, s] of Object.entries(P.statuses)) {
      const def = C.catalog[k];
      if (!def) continue;
      if (s.trigger && !s.triggered) {
        const act = activity || P.plan || "";
        if (
          (s.trigger === "qi" && /운기|폐관|수련/.test(act)) ||
          (s.trigger === "exertion" && /유람|수련|의뢰|협행/.test(act))
        ) {
          s.triggered = true;
          s.known = true;
          s.onsetDays = 0;
        } else {
          s.days = Math.max(0, (s.days || def.days) - days);
          if (!s.days) delete P.statuses[k];
          continue;
        }
      }
      if ((s.onsetDays || 0) > 0) {
        s.onsetDays = Math.max(0, s.onsetDays - days);
        if (s.onsetDays > 0) continue;
        s.known = true;
      }
      const active = Math.min(days, s.days || def.days),
        bk = C.baseKey(k);
      if (care) {
        const methods = [
          "지혈",
          "해독",
          "운기",
          "냉각",
          "보온",
          "진정",
          "휴식",
        ];
        for (const m of methods) S.treat(P, m);
      }
      if (
        s.power > 0.6 &&
        ["poison", "burn", "gu", "corrosion", "bleed"].includes(bk) &&
        active >= 3
      ) {
        I().hurtMe(P, Math.min(2, Math.ceil(s.power / 1.5)), {
          kind: ["burn", "corrosion", "bleed"].includes(bk) ? "외상" : "내상",
          why: def.symptom,
        });
      }
      if (["qiSeal", "qiDeviation", "demonic"].includes(bk))
        P.qi = Math.max(
          0,
          P.qi - Math.min(P.qi * 0.2, s.power * active * 0.15),
        );
      s.days = Math.max(0, (s.days || def.days) - days);
      if (s.days <= 0) {
        if (["gu", "curse", "demonic", "heartDemon", "meridian"].includes(bk)) {
          s.power = Math.max(0.05, s.power * (care ? 0.8 : 0.97));
          s.days = def.days;
        } else delete P.statuses[k];
      }
    }
    S.sync(P);
  };
  S.month = function* (P, activity) {
    S.ensure(P);
    const stamp = P.year + ":" + P.month;
    if (P._statusMonth === stamp) return;
    P._statusMonth = stamp;
    const care = /요양|휴식|운기/.test(activity || P.plan || "");
    S.advance(P, 30, care, activity);
    if (!P.alive) return;
    const e = P.environment || {},
      place = (G.PLACES2?.[P.place]?.n || "") + " " + (P.region || "");
    const hazards = {
      tianshan: [{ id: "cold", power: 0.25, realm: 2, months: [11, 12, 1, 2] }],
      beihai: [{ id: "cold", power: 0.3, realm: 3 }],
      xueshan: [{ id: "cold", power: 0.35, realm: 3 }],
      duogu: [{ id: "poison", power: 0.25, realm: 2 }],
      mobei: [{ id: "exhaustion", power: 0.22, realm: 1, months: [6, 7, 8] }],
      liusha: [{ id: "exhaustion", power: 0.25, realm: 1, months: [6, 7, 8] }],
    };
    const exposures =
      e.exposures ||
      (hazards[P.place] || []).filter(
        (x) => !x.months || x.months.includes(P.month),
      );
    for (const x of exposures)
      S.expose(P, x.id, x.power, {
        realm: x.realm || 0,
        say: false,
        days: x.days || 7,
      });
    const ma = L.qiText?.(P)?.ma || 0;
    if (ma >= 30 && !P.flags?.talma) {
      const h = I().heartArt(P),
        g = h ? Math.max(0, L.GRADES.indexOf(h.def.g)) : 0;
      S.expose(
        P,
        "demonic",
        (0.08 + (ma - 30) / 300) * (g >= 4 ? 0.25 : g >= 2 ? 0.6 : 1),
        { say: false, realm: P.realm },
      );
    }
    if (ma >= 60 && (P.apt?.심성 || 50) < 75 && P.R() < 0.08)
      S.expose(P, "heartDemon", 0.3, { say: false, realm: P.realm });
    for (const n of P.bonds || []) if (n.statuses) S.advanceNPC(n);
    if (
      P.age >= 10 &&
      P.member?.fid === "tang" &&
      /수련|사문/.test(activity || P.plan || "") &&
      P.R() < 0.1 &&
      S.canWork(P)
    ) {
      const r = S.collect(P);
      if (r.ok) {
        I().say(P, "약당의 일과로 " + r.text, "act");
        const t = S.ensure(P);
        t.skill = Math.min(80, t.skill + 0.5);
        S.practice(P, 0.5);
      }
    }
    yield* S.fieldScene(P);
  };
  S.practice = function (P, strength = 1) {
    for (const a of P.arts || []) {
      if (a.lock || !/독|해독|의술|제독/.test(a.def.n + " " + a.def.k))
        continue;
      const max = I().artMax(a.def),
        cap = (I().sungCap(P, a) / 12) * max;
      a.sung = Math.max(a.sung, Math.min(cap, a.sung + 0.04 * strength));
      a.prof = Math.min(100, (a.prof || 0) + 0.3 * strength);
    }
    I().grow(P, "학식", 0.015 * strength);
    I().grow(P, "정교", 0.01 * strength);
  };
  S.advanceNPC = function (n, days = 30) {
    for (const [k, s] of Object.entries(n.statuses || {})) {
      const d = C.catalog[k];
      if (!d) continue;
      s.onsetDays = Math.max(0, (s.onsetDays || 0) - days);
      s.days = Math.max(0, (s.days || d.days) - days);
      if (s.days <= 0) {
        if (
          ["gu", "curse", "demonic", "heartDemon", "meridian"].includes(
            C.baseKey(k),
          )
        ) {
          s.days = d.days;
          s.power *= 0.98;
        } else delete n.statuses[k];
      }
    }
    S.sync(n);
  };
  S.fieldScene = function* (P) {
    const t = S.ensure(P);
    t.events = t.events || {};
    if (
      P.age < 12 ||
      S.skill(P) < 15 ||
      P.R() >= 0.025 ||
      t.sceneYear === P.year
    )
      return;
    const teacher = (P.bonds || []).find(
      (n) => n.alive && n.rels?.some((r) => /스승|사부/.test(r)),
    );
    const key =
      !t.events.lesson && teacher
        ? "lesson"
        : !t.events.patient
          ? "patient"
          : !t.events.offer && P.age >= 15 && Object.values(t.stock).some((n) => n > 0) /* 독을 파는 흥정은 어른 일(2026-12-22 재검수) */
            ? "offer"
            : null;
    if (!key) return;
    t.events[key] = P.year;
    t.sceneYear = P.year;
    if (key === "lesson") {
      const ch = yield {
        ask: "약당의 새벽",
        who: teacher,
        text:
          I().J(teacher.name, "이가") +
          " 봉한 독낭을 내 앞에 놓았다. “이름보다 먼저 성질을 살펴라. 같은 처방도 사람에 따라 다르게 듣는다.”",
        options: [
          ["독기를 조금씩 나누어 감별한다", "독학과 해독 수련"],
          ["사부에게 기혈을 지켜 달라 청한다", "호법 아래 취급법을 익힌다"],
          ["이번에는 밀봉해 둔다", "무리해서 열지 않는다"],
        ],
      };
      if (ch === 0) {
        t.materials.herb += 2;
        S.practice(P, 3);
        t.skill = Math.min(80, t.skill + 2);
        I().say(
          P,
          "맛이나 색에 기대지 않고 반응과 기운을 살폈다. 헷갈리던 대목 하나가 풀렸다.",
          "ok",
        );
      } else if (ch === 1) {
        S.practice(P, 2);
        t.materials.venom++;
        if (L.REL)
          L.REL.record(
            P,
            teacher,
            "poisonLesson",
            { trust: 2, respect: 2 },
            "새벽에 호법을 받으며 독기를 거두는 법을 배웠다.",
          );
        I().say(
          P,
          teacher.name + "의 손바닥이 등에 닿아 있는 동안 독기가 손끝에서 더 올라오지 못했다. 거두는 법을 몸으로 익혔다.",
          "ok",
        );
      } else
        I().say(
          P,
          "독낭을 다시 봉했다. " + I().J(teacher.name, "은는") + " 말없이 고개를 끄덕였다. \"모르는 것을 열지 않는 것도 공부다.\"",
          "muted",
        );
      return;
    }
    if (key === "patient") {
      const n = I().makeNpc(P, "마을 사람", [0, 0], { martial: false });
      I().meet(P, n, "아는 사람");
      S.expose(n, "sangong", 0.8, { realm: 2, say: false });
      const ch = yield {
        ask: "힘이 풀린 사람",
        who: n,
        text:
          I().J(n.name, "이가") +
          " 문턱에 주저앉았다. 상처는 보이지 않는데 힘을 모으려 할수록 얼굴이 하얘진다. 무엇이 원인인지는 아직 모른다.",
        options: [
          ["기혈과 남은 약기를 살핀다", "감별할 수 있는 수법으로 진찰한다"],
          ["내력을 보태 억지로 밀어낸다", "원인에 따라 악화될 수 있다"],
          ["의원에게 데려가 호법을 선다", "전문가와 함께 돌본다"],
        ],
      };
      if (ch === 0) {
        const found = S.diagnose(P, n);
        if (found.length) {
          S.practice(P, 2);
          t.skill = Math.min(80, t.skill + 2);
          I().say(
            P,
            "기운이 흩어진 것이 아니라 막힌 자리였다. 함부로 밀지 않고 의원에게 살핀 것을 전했다.",
            "ok",
          );
        } else
          I().say(
            P,
            "맥만으로는 확신할 수 없었다. 봉한 찌꺼기를 챙겨 의원에게 데려갔다.",
            "act",
          );
      } else if (ch === 1 && (P.realm || 0) < 1) /* 내력이 없는 몸이 「내력을 보태」 막힌 기운을 거스르던 것(2026-12-22 재검수) */
        I().say(
          P,
          "등을 두드리고 팔다리를 주물렀지만 막힌 기운은 꿈쩍도 하지 않았다. 숨만 더 가빠져 의원을 불렀다.",
          "ng",
        );
      else if (ch === 1) {
        S.expose(n, "internal", 0.5, { realm: P.realm, say: false });
        I().say(
          P,
          "밀어 넣은 기운이 막힌 자리를 거슬렀다. 손을 거두고 의원을 불렀다.",
          "ng",
        );
      } else {
        if (L.REL)
          L.REL.record(
            P,
            n,
            "medicalAid",
            { trust: 4, affection: 2 },
            "곁에서 호법을 서 주었다.",
          );
        I().say(P, "의원이 약기를 살피는 동안 숨과 맥을 지켜 주었다.", "act");
      }
      P.merit = (P.merit || 0) + 2;
      return;
    }
    const id = Object.keys(t.stock).find(
      (k) => t.stock[k] > 0 && !k.startsWith("antidote_"),
    );
    const d = C.byPoison[id];
    if (!d) return;
    const ch = yield {
      ask: "봉한 독을 찾는 손님",
      text: "행상이 봉한 약물 한 회분을 사겠다고 했다. 어디에 쓸지는 밝히지 않았다. 돈은 좋지만 독이 어디로 갈지는 알 수 없다.",
      options: [
        ["용도를 물어보고 거래를 정한다", "학식과 경험으로 말을 가늠한다"],
        ["해약을 함께 내는 조건으로 판다", "독과 해약의 재고가 모두 필요하다"],
        ["팔지 않는다", "독을 그대로 보관한다"],
      ],
    };
    if (ch === 0) {
      if (S.skill(P) + (P.real || 0) / 30 >= 45) {
        t.stock[id]--;
        P.wealth += 3 * (d.tier + 1);
        I().say(
          P,
          P.R() < 0.5
            ? "행상은 약재상 심부름이라며 주문서를 내밀었다. 도장과 글씨가 맞았다. 취급과 보관만 일러 주고 넘겼다. 남을 해칠 방법은 묻지도 않았고 말하지도 않았다."
            : "쥐가 곳간을 다 갉는다고 했다. 말끝이 흔들리지 않았고 손에 흙이 배어 있었다. 쓸 만큼만 덜어 주고 거래한 날과 사람을 적어 두었다.",
          "act",
        );
      } else I().say(P, "손님의 말을 가릴 수 없어 거래를 접었다.", "muted");
    } else if (ch === 1) {
      const aid = "antidote_" + id;
      if (t.stock[aid] > 0) {
        t.stock[id]--;
        t.stock[aid]--;
        P.wealth += 4 * (d.tier + 1);
        I().say(P, "해약과 취급 주의서를 함께 봉했다.", "act");
      } else
        I().say(
          P,
          "맞는 해약이 없어 약속한 조건으로 거래하지 않았다.",
          "muted",
        );
    } else
      I().say(
        P,
        "고개를 저었다. 행상은 아쉬운 듯 입맛을 다시고 다음 집으로 갔다. 그 독이 다른 데서 팔리지 않으리라는 법은 없었다.",
        "muted",
      );
  };
  S.manage = function* (P, id = "toxicology") {
    S.ensure(P);
    const actions = [
      ["collect", "독초와 독충을 찾아본다", "이번 달의 재료 수집"],
      ["research", "봉한 표본을 감별한다", "성질을 익혀 처방을 연구한다"],
      ["diagnose", "몸의 증상을 살핀다", "아는 수법으로 감별한다"],
      ["treat", "증상에 맞춰 처치한다", "출혈·독·한기·기혈을 나누어 돌본다"],
      [
        "expert",
        "의원이나 아는 고수에게 처치를 청한다",
        "비용과 처치할 수 있는 수법·경지를 본다",
      ],
    ];
    const t = P.toxicology;
    if(t.materials.herb<1)actions.splice(actions.findIndex(a=>a[0]==='research'),1);
    if(!Object.keys(P.statuses||{}).length&&!P.hurt){for(const id of ['treat','expert']){const k=actions.findIndex(a=>a[0]===id);if(k>=0)actions.splice(k,1);}}
    for (const key of t.recipes) {
      const d = C.byPoison[key];
      if (d)
        actions.push(
          ["brew:" + key, I().J(d.n, "을를") + " 조제한다", "재료와 이번 달의 시간이 든다"],
          [
            "brew:antidote_" + key,
            d.n + "의 해약을 조제한다",
            "독에 맞는 해약을 마련한다",
          ],
        );
    }
    for (const [id, count] of Object.entries(t.stock))
      if (id.startsWith("antidote_") && count > 0)
        actions.push([
          "antidote:" + id,
          (C.byPoison[id.slice(9)]?.n || "독") + " 해약을 쓴다",
          count > 1 ? "몇 번 더 쓸 수 있다" : "한 번 남았다",
        ]);
    for (const n of P.bonds || [])
      if (
        n.captive &&
        S.owns(P, n) &&
        (!n.captivePlace || n.captivePlace === P.place)
      ) {
        actions.push([
          "search:" + n.id,
          n.name + "의 독낭을 살핀다",
          "남은 독물을 거두고 미확인 표본으로 보관한다",
        ]);
        actions.push([
          "release:" + n.id,
          I().J(n.name, "을를") + " 풀어 준다",
          "목숨을 빼앗지 않고 관계의 후일을 남긴다",
        ]);
        actions.push([
          "ask:" + n.id,
          n.name + "에게 경위를 묻는다",
          "신뢰·의지·처지에 따라 진술이 달라진다",
        ]);
        if (t.stock.confession > 0)
          actions.push([
            "drug:" + n.id,
            n.name + "에게 심문약을 쓴다",
            "진실을 보장하지 않는다. 관계와 평판에 대가가 남는다",
          ]);
      }
    actions.push(["exit", "독낭을 닫는다", ""]);
    let chosen = id.includes(":") ? id.slice(id.indexOf(":") + 1) : null;
    if (!chosen) {
      const ch = yield {
        ask: "독학과 처치",
        _menu: 1, // 할 일 고르기다. 대응 층의 수를 붙이지 않는다
        text: "봉한 약재와 독낭, 몸에 남은 증상을 살핀다. 무엇에 시간을 쓸까."+(t.materials.herb<1?" 감별할 약재가 없어 먼저 재료를 구해야 한다.":""),
        options: actions.map((x) => x.slice(1)),
      };
      chosen = actions[ch]?.[0] || "exit";
    }
    let r;
    if (chosen === "collect") r = S.collect(P);
    else if (chosen === "research") r = S.research(P);
    else if (chosen.startsWith("brew:")) r = S.brew(P, chosen.slice(5));
    else if (chosen === "diagnose") {
      const found = S.diagnose(P);
      r = {
        text: found.length
          ? "알아본 증상: " + found.join(" · ")
          : "아직 정확한 원인을 가리지 못했다.",
      };
    } else if (chosen === "treat") {
      const groups = [
        ["상처와 열·한기를 돌본다", ["지혈", "냉각", "보온", "세척", "휴식"]],
        ["기혈과 막힌 혈맥을 살핀다", ["운기", "해혈", "속맥"]],
        ["독과 정신의 이상을 다스린다", ["해독", "해고", "진정", "정화"]],
      ];
      const g = yield {
        ask: "어디부터 처치할까",
        _menu: 1,
        text: "증상과 원인을 가려 처치한다. 모르는 상태라면 감별을 먼저 받을 수 있다.",
        options: groups.map((x) => [
          x[0],
          "맞지 않는 처치는 증상을 없애지 못한다",
        ]),
      };
      const methods = (groups[g] || groups[0])[1];
      const m = yield {
        ask: "처치할 수법",
        _menu: 1,
        text: "내가 아는 수법으로 시도한다. 격상의 금제와 고독은 함부로 풀 수 없다.",
        options: methods.map((m) => [m, "숙련·경지·원인에 따라 효과가 다르다"]),
      };
      r = S.treat(P, methods[m] || methods[0]);
    } else if (chosen === "expert") {
      const healer = (P.bonds || [])
        .filter(
          (n) =>
            n.alive &&
            n.home === P.place &&
            (n.career === "doctor" || /의원|신의|해독|약당/.test(n.role || "")),
        )
        .sort((a, b) => (b.realm || 0) - (a.realm || 0))[0] || {
        realm: 1,
        skill: 55,
      };
      if ((P.wealth || 0) < 5) r = { ok: false, text: "진료비가 부족하다." };
      else {
        let count = 0;
        for (const method of [
          "지혈",
          "해독",
          "해혈",
          "해고",
          "속맥",
          "운기",
          "정화",
          "냉각",
          "보온",
          "진정",
          "휴식",
        ])
          if (
            S.treat(P, method, null, {
              ...healer,
              skill:
                healer.toxicology?.skill ||
                (/신의/.test(healer.role || "")
                  ? 95
                  : healer.career === "doctor"
                    ? Math.min(90, 50 + (healer.realm || 0) * 7)
                    : healer.skill || 55),
            }).ok
          )
            count++;
        if (count) {
          P.wealth -= 5;
          r = {
            ok: true,
            text: "처치할 수 있는 증상을 다스렸다. 고수의 금제나 남은 후유증은 따로 살펴야 한다.",
          };
        } else
          r = {
            ok: false,
            text: "이곳에서 아는 수법으로는 풀 수 없다. 해당 수법을 아는 고수가 필요하다.",
          };
      }
    } else if (chosen.startsWith("antidote:"))
      r = S.treat(P, "해독", chosen.slice(9));
    else if (/^(search|release):/.test(chosen)) {
      const [kind, nid] = chosen.split(":");
      const n = (P.bonds || []).find((n) => String(n.id) === nid);
      if (kind === "search") r = S.searchCaptive(P, n);
      else if (n?.captive && S.owns(P, n)) {
        n.captive = false;
        n.captor = null;
        if (L.REL)
          L.REL.record(
            P,
            n,
            "release",
            { resentment: -5, respect: 2 },
            "제압 뒤 목숨을 살려 돌려보냈다.",
          );
        r = {
          ok: true,
          text:
            n.name +
            "의 결박을 풀었다. 원한과 감사가 어떻게 남을지는 아직 모른다.",
        };
      }
    } else if (/^(ask|drug):/.test(chosen)) {
      const [kind, nid] = chosen.split(":");
      const n = (P.bonds || []).find((n) => String(n.id) === nid);
      r = S.interrogate(P, n, kind === "drug" ? "자백제" : "대화");
    }
    if (r) I().say(P, r.text, r.ok === false ? "muted" : "act");
  };
  const oldActions = L.actions;
  L.actions = function (P) {
    const a = oldActions(P);
    // 독을 다룰 까닭이 있는 사람에게만 보인다(2026-12-15 정독: 열 살 짐꾼 아이에게 해마다 「독낭과 몸의 증상을 살핀다」가 떴다).
    // 당가·의원, 독공을 배운 사람, 독을 모으거나 연구한 적이 있는 사람, 지금 독·상처의 증상이 있는 사람, 내가 붙잡은 사람이 있을 때
    const t = P.toxicology || {}, stocked = Object.values(t.stock || {}).some((v) => v > 0) || Object.values(t.materials || {}).some((v) => v > 0) || (t.recipes || []).length || (t.identified || []).length;
    const sick = Object.keys(P.statuses || {}).length > 0, captive = (P.bonds || []).some((n) => n.captive && S.owns(P, n));
    const poisonArt = (P.arts || []).some((x) => /독|암기|산공/.test((x.def && (x.def.n + " " + (x.def.k || "") + " " + (x.def.tag || ""))) || ""));
    const why = P.member?.fid === "tang" || P.career === "doctor" || poisonArt || stocked || sick || captive;
    if (!P.captivity && P.age >= 12 && why)
      a.push({
        id: "toxicology",
        n: captive ? "붙잡은 자의 독낭을 살핀다" : sick && !stocked && !poisonArt ? "몸의 증상을 살핀다" : "독초와 몸의 증상을 살핀다",
        ok: true,
        ready: true,
        desc: "수집·감별·조제·처치·심문",
        why: "",
      });
    return a;
  };
})(typeof window !== "undefined" ? window : globalThis);
