// 무인의 길, 단전 형성, 영약의 원기와 실제 내공을 분리한다.
(function (G) {
  const L = G.LIFE;
  if (!L) return;
  const I = () => L._in,
    F = (L.FOUNDATION = {});
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  F.state = (P) =>
    P.cultivation ||
    (P.cultivation = {
      formed: !!(
        I().heartArt(P) &&
        I().s12(I().heartArt(P)) > 0 &&
        (P.flow || 0) > 0 &&
        P.realm > 0 &&
        !P.flags.crippled
      ),
      intent: P.realm > 0,
      history: [],
    });
  F.hasDan = (P) => !P.flags.crippled && F.state(P).formed;
  F.intent = function (P, why) {
    const s = F.state(P);
    if (P.age < 8 || P.flags.crippled) return false;
    s.intent = true;
    s.intentWhy = why || "무인의 길을 택했다";
    if (P.realm === 0) {
      P.realm = 1;
      P.stage = 0;
      P.peak = Math.max(P.peak || 0, 1);
      I().say(
        P,
        "무에 뜻을 두고 배운 수를 붙들었다. 아직 내공은 없지만 강호의 말로는 삼류 무인이다.",
        "path",
      );
      return true;
    }
    return false;
  };
  F.onLearn = function (P, a) {
    if (
      (a.def.roles || [a.def.role]).some((r) =>
        ["공격", "심법", "경신", "방어"].includes(r),
      )
    )
      F.intent(P, `「${a.def.n}」에 뜻을 두었다`);
  };
  F.ensure = function (P) {
    const s = F.state(P);
    if (!s.formed && P.qi > 0) {
      P.pqi = (P.pqi || 0) + P.qi;
      P.qi = 0;
      s.history.push({ year: P.year, kind: "legacy-pending" });
    }
    return s;
  };
  F.train = function (P, cnt) {
    const s = F.ensure(P),
      h = I().heartArt(P),
      work = (cnt.운기 || 0) + (cnt.폐관 || 0) + (cnt.수련 || 0);
    if (P.arts.length && work) F.intent(P, "수련을 이어갔다");
    if (s.formed || P.flags.crippled || P.age < 8 || !h || !work) return false;
    s.formed = true;
    s.formedYear = P.year;
    s.method = h.def.n;
    s.history.push({ year: P.year, kind: "formation", method: h.def.n });
    I().say(
      P,
      `「${h.def.n}」의 호흡을 따라 처음으로 기운을 아랫배에 모았다. 비로소 단전에 기운을 붙들 길이 열렸다.`,
      "big",
    );
    return true;
  };
  F.profile = function (P, nat) {
    const h = I().heartArt(P),
      grade = h ? I().gIdx(h.def.g) : 0,
      prof = h ? I().s12(h) : 0,
      apt = P.apt || {},
      dan = F.hasDan(P);
    const body = clamp(((apt.근골 ?? 50) + (apt.심성 ?? 50)) / 200, 0.1, 1),
      fit = L.TF && nat ? Math.max(0.3, L.TF.pillMul(P, nat)) : 1; // 2026-12-24: 1.35에서 잘라 약기를 잘 받는 몸 극이 상과 같았다. 흡수율의 천장(0.93)이 이미 끝을 막는다
    const absorbK = L.T && L.T.pillAbsorb ? L.T.pillAbsorb(P) : 1; // 천무지체: 약기를 남김없이 붙든다
    const retention = clamp(
      absorbK * (0.18 +
        body * 0.25 +
        grade * 0.035 +
        prof * 0.008 +
        clamp(P.flow || 0, 0, 100) * 0.0015 -
        Math.min(3, P.hurt || 0) * 0.05) *
        fit,
      0.08,
      dan ? 0.93 : 0.35,
    );
    return {
      formed: dan,
      retention,
      conversion: dan
        ? clamp(
            Math.sqrt(absorbK) * (0.35 +
              body * 0.16 +
              grade * 0.045 +
              prof * 0.012 +
              (P.flow || 0) * 0.0015 -
              (P.hurt || 0) * 0.07),
            0.15,
            0.96,
          )
        : 0,
      grade,
      prof,
      fit,
      body,
    };
  };
  // 영약 흡수(2026-12-14 사용자 확정): 고정 비율을 곱하지 않는다.
  // 한 번에 붙들 수 있는 양은 그릇(근골·경지·단전 크기·몸 상태·체질, 스승이 열어 준 길)이 정하고,
  // 그 안을 얼마나 채우느냐는 다루는 힘(심법·성취·깨달음·오성·심성)이 정한다.
  // 받는 양 = 남은 자리 × (1 − e^(−약력 × 다루는 힘 ÷ 남은 자리)). 작은 약은 거의 다 받고 큰 약일수록 그릇에 막힌다.
  // 단전이 이미 찬 사람, 덜 녹인 약 기운을 품은 사람은 남은 자리가 좁다.
  F.K = { base: 0.25, body: 0.25, realm: 0.02, master: 0.4, place: 0.1, greedy: 0.3, hurt: 0.12, fill: 1, floor: 0.1,
    s0: 0.15, sGrade: 0.05, sProf: 0.01, sEnl: 0.03, sMaster: 0.15, sPlace: 0.05 };
  F.vessel = function (P, o = {}) {
    const K = F.K,
      p = F.profile(P, o.nat),
      apt = P.apt || {},
      absorbK = L.T && L.T.pillAbsorb ? L.T.pillAbsorb(P) : 1,
      capa = Math.max(10, P.capa || 10);
    if (!p.formed) {
      const v = 5 + p.body * 15;
      return { vessel: v, room: Math.max(0, v - (P.pqi || 0)), skill: 0.3, p };
    }
    const vk =
      (K.base +
        clamp((apt.근골 ?? 50) / 100, 0, 1.5) * K.body +
        P.realm * K.realm +
        (o.master ? K.master : 0) +
        (o.place ? K.place : 0) +
        (o.greedy ? K.greedy : 0)) *
      absorbK *
      (1 - Math.min(3, P.hurt || 0) * K.hurt);
    const vessel = capa * vk,
      fill = clamp((P.qi || 0) / capa, 0, 1),
      room = Math.max(vessel * K.floor, vessel * (1 - K.fill * fill) - (P.pqi || 0));
    const skill =
      ((K.s0 +
        p.grade * K.sGrade +
        p.prof * K.sProf +
        clamp(P.enl || 0, 0, 10) * K.sEnl +
        clamp(((apt.오성 ?? 50) + (apt.심성 ?? 50)) / 2000, 0, 0.15) +
        (o.master ? K.sMaster : 0) +
        (o.place ? K.sPlace : 0)) *
        p.fit *
        Math.sqrt(absorbK) *
        (o.disturbed ? 0.5 : 1)) /
      (1 + (P.pqi || 0) / Math.max(1, vessel));
    return { vessel, room, skill, p };
  };
  F.absorb = function (P, potency, capaK = 0, nat, o = {}) {
    F.ensure(P);
    const v = F.vessel(P, { ...o, nat }),
      p = v.p,
      raw = Math.max(0, Number(potency) || 0);
    const retained = v.room > 0 ? v.room * (1 - Math.exp((-raw * v.skill) / v.room)) : 0,
      direct = p.formed
        ? Math.min(retained * 0.35 * p.conversion, Math.max(0, P.capa - P.qi))
        : 0;
    if (p.formed)
      P.capa = Math.max(
        P.capa || 10,
        Math.min(
          L.CAPA ? L.CAPA[P.realm] * 3 : 1e9,
          (P.capa || 10) + retained * Math.max(0, capaK),
        ),
      );
    // 잡박: 약 기운은 제 심법으로 쌓은 기운보다 탁하다. 섞인 만큼 정순도가 내려가고, 심법으로 해마다 다시 걸러 낸다
    const pur = clamp(Number(o.pur) || 80, 30, 100),
      q0 = Math.max(0, P.qi || 0),
      pq0 = Math.max(0, P.pqi || 0),
      pend = retained - direct;
    if (direct > 0) P.pur = ((P.pur ?? 100) * q0 + pur * direct) / (q0 + direct);
    if (pend > 0) P.pqiPur = ((P.pqiPur ?? pur) * pq0 + pur * pend) / (pq0 + pend);
    P.qi = q0 + direct;
    P.pqi = pq0 + pend;
    P.pillYear = P.year;
    const row = {
      year: P.year,
      age: P.age,
      potency: raw,
      retained,
      direct,
      pending: pend,
      dispersed: raw - retained,
      ratio: raw ? retained / raw : 0,
      vessel: v.vessel,
      room: v.room,
      skill: v.skill,
      help: [o.master && "스승", o.guard && "호법", o.place && "자리", o.greedy && "욕심", o.disturbed && "방해"].filter(Boolean),
      formed: p.formed,
      heart: I().heartArt(P)?.def.n || null,
    };
    (P.medicineLedger || (P.medicineLedger = [])).push(row);
    P.lastAbsorption = row;
    return row;
  };
  F.refine = function (P, effort = 0) {
    F.ensure(P);
    if (!P.pqi) return { processed: 0, gained: 0, lost: 0 };
    const p = F.profile(P);
    if (!p.formed) {
      const loss = P.pqi * 0.4;
      P.pqi -= loss;
      return { processed: 0, gained: 0, lost: loss };
    }
    if (!I().heartArt(P) || effort <= 0)
      return { processed: 0, gained: 0, lost: 0 };
    const processed = Math.max(
        0,
        Math.min(
          P.pqi,
          (2 + p.grade * 3 + p.prof * 0.35) * effort,
          Math.max(0, P.capa - P.qi) / Math.max(0.01, p.conversion),
        ),
      ),
      gained = processed * p.conversion;
    P.pqi -= processed;
    if (gained > 0) P.pur = ((P.pur ?? 100) * Math.max(0, P.qi) + (P.pqiPur ?? 85) * gained) / (Math.max(0, P.qi) + gained);
    P.qi += gained;
    return { processed, gained, lost: processed - gained };
  };
  F.describe = (P) =>
    !F.hasDan(P) ? "단전 미형성 · 아직 쌓은 내공이 없다" : null;
})(typeof window !== "undefined" ? window : globalThis);
