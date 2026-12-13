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
      fit = L.TF && nat ? clamp(L.TF.pillMul(P, nat), 0.5, 1.35) : 1;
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
  F.absorb = function (P, potency, capaK = 0, nat) {
    F.ensure(P);
    const p = F.profile(P, nat),
      raw = Math.max(0, Number(potency) || 0);
    const reservoir = p.formed
      ? Math.max(20, (P.capa || 10) * 2)
      : 5 + p.body * 15;
    const retained = Math.max(
        0,
        Math.min(raw * p.retention, reservoir - (P.pqi || 0)),
      ),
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
    P.qi = (P.qi || 0) + direct;
    P.pqi = (P.pqi || 0) + retained - direct;
    P.pillYear = P.year;
    const row = {
      year: P.year,
      age: P.age,
      potency: raw,
      retained,
      direct,
      pending: retained - direct,
      dispersed: raw - retained,
      ratio: p.retention,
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
    P.qi += gained;
    return { processed, gained, lost: processed - gained };
  };
  F.describe = (P) =>
    !F.hasDan(P) ? "단전 미형성 · 아직 쌓은 내공이 없다" : null;
})(typeof window !== "undefined" ? window : globalThis);
