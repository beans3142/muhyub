// 별호는 획득 당시 알려진 행적과 무공을 기록한다. 경지·나이만으로 명예를 만들지 않는다.
(function (G) {
  const L = G.LIFE,
    E = L && L.EP;
  if (!E) return;
  const I = () => L._in;
  const data = (P) =>
    P.epEvidence ||
    (P.epEvidence = {
      events: [],
      wins: [],
      arts: {},
      chivalry: 0,
      fire: {},
      service: 0,
    });
  const live = (e) => !e.gone && !e.lost && !e.unverified;
  const weapon = (P) => {
    const d = I().mainArt(P)?.def;
    return (
      {
        검: "검",
        도: "도",
        권: "권",
        장: "장",
        조: "조",
        지: "지",
        각: "각",
        퇴: "퇴",
        교: "교",
        편: "편",
        창: "창",
        봉: "봉",
        부: "부",
        암기: "비",
        음공: "음",
        독공: "독",
        진법: "진",
      }[d?.k] || "객"
    );
  };
  const side = (P) => I().sideOf(P) || "중";
  const merits = (P) =>
    Math.max(data(P).chivalry, (P.deeds?.협행 || 0) + (P.deeds?.구휼 || 0));
  const dragon = (P) =>
    !!P.flags.yongbong16 ||
    P.ach?.has("용봉지회 입상") ||
    P.ach?.has("용봉지회 우승") ||
    Object.values(P.tournaments || {}).some(
      (t) => t.kind === "용봉" && t.matches?.some((m) => m.round <= 16),
    );
  const role = (P) => {
    const f = P.member && I().facDef(P.member.fid),
      lad = f && (G.LADDER_OF ? G.LADDER_OF(f) : G.LADDERS?.[f.lad]);
    return (
      (P.force ? "세력 수장 " : "") +
      (lad?.[Math.min(P.member?.rank || 0, (lad?.length || 1) - 1)] || "")
    );
  };
  E.role = role;
  E.dragonQualified = dragon;
  E.honor = function (P) {
    const r = P.realm,
      f = Math.max(P.fame || 0, P.infamy || 0),
      seat = role(P),
      wins = data(P).wins.filter((x) => x.realm >= 5).length,
      head = /장문|가주|교주|맹주|련주|수장/.test(seat),
      elder = head || /장로|호법|당주|원로/.test(seat);
    if (r >= 7 && f >= 1e7 && (head || wins >= 8)) return "제";
    if (r >= 6 && P.fame >= 5e6 && merits(P) >= 20 && wins >= 5) return "성";
    if (
      r >= 6 &&
      P.fame >= 3e6 &&
      E.cleric(P) === "도" &&
      P.pur >= 95 &&
      merits(P) >= 10
    )
      return "선";
    if (r >= 6 && f >= 3e6 && (head || wins >= 5)) return "존";
    if (r >= 5 && f >= 5e5 && (elder || wins >= 3)) return "왕";
    return "";
  };
  E.regionalBenchmark = function (P, region) {
    const seen = new Map();
    let ceiling = 4;
    const major = G.FACTIONS.filter(
      (f) => G.PLACES2[f.at]?.r === region && (f.prestige || 0) >= 2,
    );
    if (major.length)
      ceiling = Math.max(
        ceiling,
        ...major.map((f) => (f.prestige >= 3 ? 6 : 5)),
      );
    for (const n of P.bonds || [])
      if (
        n.alive !== false &&
        G.PLACES2[I().facDef(n.fid)?.at || n.place]?.r === region &&
        n.realm >= 5
      ) {
        const v = I().npcWuwei(n);
        if (Number.isFinite(v))
          seen.set(n.v2id || n.id || n.name, {
            id: n.v2id || n.id || n.name,
            realm: n.realm,
            power: v,
          });
        ceiling = Math.max(ceiling, n.realm);
      }
    for (const p of G.V2_PEOPLE || [])
      if (
        G.PLACES2[I().facDef(p.fid)?.at]?.r === region &&
        P.world?.v2?.people?.[p.id]?.diedY == null
      ) {
        const r = G.V2?.realmAt(p, P.year) || 0;
        if (p.born > P.year || r < 5) continue;
        ceiling = Math.max(ceiling, r);
        const v = I().npcWuwei({
          realm: r,
          stage: G.V2?.stageAt(p, P.year) || 1,
          g: I().COMMON_GRADE[r],
          sung: 10,
          qiK: 1.2,
          real: 600,
        });
        if (Number.isFinite(v) && !seen.has(p.id))
          seen.set(p.id, { id: p.id, realm: r, power: v });
      }
    return {
      realm: ceiling,
      power: Math.max(
        L.BASEV[ceiling] * 2,
        ...[...seen.values()].map((x) => x.power),
      ),
      rivals: [...seen.values()],
    };
  };
  E.canRegional = function (P, region = P.region) {
    const b = E.regionalBenchmark(P, region),
      wins = data(P).wins;
    return (
      P.realm >= 5 &&
      L.wuwei(P) >= b.power &&
      wins.some((w) => w.region === region && w.realm >= b.realm)
    );
  };
  E.validate = function (P, e) {
    if (/랑$/.test(e.n) && !["사", "암"].includes(e.acquired?.side || side(P)))
      return false;
    if (
      /호$/.test(e.n) &&
      (e.acquired?.lad || I().ladOf?.(P)) !== "bandit" &&
      !e.civic
    )
      return false;
    if (
      (/(룡|용)$/.test(e.n) || (/봉$/.test(e.n) && weapon(P) !== "봉")) &&
      !dragon(P) &&
      !e.evidence?.tournament
    )
      return false;
    if (/제일(인|검|도|권|장|창|고수)$/.test(e.n) && !e.evidence?.regional)
      return false;
    if (/[왕제존선성]$/.test(e.n) && !e.civic) {
      const wanted = e.n.slice(-1),
        allowed = e.acquired?.honor || E.honor(P),
        rank = { 왕: 1, 존: 2, 선: 2, 성: 3, 제: 4 };
      if (!allowed || rank[allowed] < rank[wanted]) return false;
    }
    if (
      /협$|협[검도권장조지창봉편교]$/.test(e.n) &&
      (e.acquired?.chivalry ?? merits(P)) < 5
    )
      return false;
    if (
      /마$|마[왕존제]$/.test(e.n) &&
      ((e.acquired?.side || side(P)) !== "마" ||
        (e.acquired?.infamy ?? P.infamy) < 50000)
    )
      return false;
    return true;
  };
  const signature = (a) =>
    !!a &&
    (a.secret ||
      a.refined ||
      a.personal ||
      a.def.f === "own" ||
      a.def.own ||
      a.def.custom ||
      a.def.exclusive);
  const artStem = (P) => {
    const d = I().mainArt(P)?.def;
    if (!d) return "무명";
    if (signature(I().mainArt(P))) {
      return (
        (d.n || "")
          .replace(/[장권검도창봉편교]?(법|공|술|결|경)$/, "")
          .slice(0, 3) || "독문"
      );
    }
    return E.artInfo(P).S1 || "청";
  };
  const distinct = (P, stem, W, suffix = "") => {
    const names = new Set([
        ...(P.epithets || []).filter(live).map((e) => e.n),
        ...(P.bonds || [])
          .filter((n) => n.alive !== false)
          .map((n) => n.epithet),
      ]),
      base = stem + W + suffix;
    if (!names.has(base)) return base;
    const d = I().mainArt(P)?.def,
      my =
        (d?.my || []).find((x) =>
          ["쾌", "중", "강", "유", "변", "환"].includes(x),
        ) || "쾌";
    const candidate = stem + my + W + suffix;
    return names.has(candidate) ? null : candidate;
  };
  E.compose = function (P, o = {}) {
    const d = data(P),
      W = weapon(P),
      s = side(P),
      h = E.honor(P);
    let stem = o.stem || artStem(P);
    const f = P.member && I().facDef(P.member.fid),
      mark = f && (L.sectMark ? L.sectMark(f)[0] : f.n.slice(0, 1));
    if (o.faction && mark && d.service >= 3) {
      const my = I().mainArt(P)?.def.my || [];
      return (
        mark.slice(0, 1) +
        (my.includes("중") ? "중" : merits(P) >= 5 ? "협" : "정") +
        W
      );
    }
    if (dragon(P) && P.age < 30 && !o.noDragon)
      return stem + W + (P.sex === "f" ? "봉" : "룡");
    if (h) return stem + W + h;
    let suffix =
      merits(P) >= 5 && P.fame >= 5000
        ? "협"
        : s === "마" && P.infamy >= 50000
          ? "마"
          : I().ladOf?.(P) === "bandit"
            ? "호"
            : s === "사" || s === "암"
              ? (P.sex === "f" ? "녀" : "랑") /* 여자에게 사내 별호 「랑」을 붙이지 않는다(원장 L-A058) */
              : "객";
    return o.distinct
      ? distinct(P, stem, W, suffix === "객" ? "" : suffix)
      : stem + W + suffix;
  };
  E.stamp = (P, e) => {
    e.acquired = {
      realm: P.realm,
      honor: E.honor(P),
      side: side(P),
      infamy: P.infamy,
      chivalry: merits(P),
      art: I().mainArt(P)?.def.n,
      role: role(P),
      lad: I().ladOf?.(P),
      place: P.place,
    };
  };
  E.score = (e) =>
    (e.fame || 0) +
    ({ 제: 40, 성: 32, 존: 26, 선: 26, 왕: 20 }[e.n.slice(-1)] || 0) +
    (e.title ? 12 : 0) +
    (e.side === "all" ? 4 : 0);
  const previousNameFor = E.nameFor;
  E.nameFor = function (P, side) {
    E.list(P);
    E.sync(P);
    return previousNameFor(P, side);
  };
  const originalView = E.view;
  E.view = function (P) {
    E.list(P);
    E.sync(P);
    const ordered = originalView(P)
      .filter((e) => !e.dim)
      .sort((a, b) => {
        const aa = (P.epithets || []).find((x) => x.n === a.n),
          bb = (P.epithets || []).find((x) => x.n === b.n);
        return E.score(bb) - E.score(aa) || a.n.localeCompare(b.n);
      });
    return ordered.slice(0, 3);
  };
  E.onTournament = function (P, round) {
    if (round > 16) return;
    P.flags.yongbong16 = P.year;
    if ((P.epithets || []).some((e) => e.evidence?.tournament)) return;
    const n = E.compose(P);
    if (n)
      E.add(
        P,
        {
          n,
          from: "사건",
          side: "all",
          fame: 45,
          why: `용봉지회 ${round}강에 올라 후기지수로 이름을 알렸다`,
          evidence: { tournament: true, round, year: P.year },
          art: I().mainArt(P)?.def.n,
        },
        { replace: false },
      );
  };
  E.onEvent = function (P, event) {
    if (!event.success) return;
    const d = data(P),
      key = `${P.year}:${P.place}:${event.id}`;
    if (d.events.some((x) => x.key === key)) return;
    const text = String(event.summary || "").replace(/<[^>]*>/g, ""),
      fire = /불길|불탄|화재|불을/.test(event.name + " " + text),
      rescue = /구했|구해|구출|살렸|살려|지켰|지켜|구휼/.test(text),
      restore = /수복|복구|재건|다시 세웠|집을 고쳤/.test(text);
    const row = {
      key,
      id: event.id,
      year: P.year,
      place: P.place,
      summary: text.slice(0, 200),
      art: I().mainArt(P)?.def.n,
      fame: event.fame,
      infamy: event.infamy,
    };
    d.events.push(row);
    if (rescue) d.chivalry += /마을|수십|백성|사람들/.test(text) ? 5 : 2;
    if (event.fame > 0 && P.member) d.service++;
    let stem = null;
    if (fire && (rescue || restore)) {
      const incident = event.locationKey || event.chainId || key;
      const f = d.fire[incident] || (d.fire[incident] = {});
      if (rescue) f.rescue = key;
      if (restore) f.restore = key;
      if (f.rescue && f.restore) stem = "화극";
      else if (rescue) stem = "화수";
    } else if (rescue && /홍수|물난리|범람/.test(event.name + " " + text))
      stem = "진하";
    if (Math.max(P.fame || 0, P.infamy || 0) < 5000) return;
    if (stem) {
      const n = E.compose(P, { stem, noDragon: true, distinct: true });
      if (n)
        E.add(
          P,
          {
            n,
            from: "사건",
            side: "all",
            fame: 30 + Math.min(30, event.fame / 1000),
            why: `${event.name}: 직접 겪은 일로 알려진 이름`,
            evidence: { events: [key] },
            art: row.art,
          },
          { replace: false },
        );
    } else if (P.member && d.service >= 3) {
      const n = E.compose(P, { faction: true });
      if (n)
        E.add(
          P,
          {
            n,
            from: "사건",
            side: "all",
            fame: 35,
            why: "이 고을 저 고을을 다니며 여러 번 공을 세웠다",
            evidence: { events: d.events.slice(-3).map((x) => x.key) },
            art: row.art,
          },
          { replace: false },
        );
    }
  };
  const priorBeat = E.onBeat;
  E.onBeat = function (P, n, opts = {}, killed) {
    if (!n || !P.alive) return;
    const d = data(P),
      publicFight =
        opts.tournament ||
        opts.forced ||
        (!opts.quiet &&
          !(n.rels || []).some((r) =>
            ["스승", "사형제", "가족", "의형제"].includes(r),
          ));
    if (!publicFight) return;
    const key = `${P.year}:${n.v2id || n.id || n.name}`,
      A = I().mainArt(P)?.def;
    if (!d.wins.some((w) => w.key === key)) {
      d.wins.push({
        key,
        year: P.year,
        id: n.v2id || n.id || n.name,
        realm: n.realm,
        region: G.PLACES2[I().facDef(n.fid)?.at || n.place]?.r || P.region,
        art: A?.n,
        opponent: n.epithet,
      });
      if (A) d.arts[A.n] = (d.arts[A.n] || 0) + 1;
    }
    if (
      A &&
      signature(I().mainArt(P)) &&
      d.arts[A.n] >= 3 &&
      Math.max(P.fame, P.infamy) >= 5000
    ) {
      const name = artStem(P) + weapon(P);
      E.add(
        P,
        {
          n: name,
          from: "사건",
          side: "all",
          fame: 40,
          why: `「${A.n}」의 독문 무공으로 여러 싸움에서 이름을 알렸다`,
          evidence: { art: A.n, wins: d.arts[A.n] },
          art: A.n,
        },
        { replace: false },
      );
    }
    if (
      n.realm >= 5 &&
      n.epithet &&
      !(d.fragments || {})[n.v2id || n.id || n.name] &&
      (n.intel || n.fame >= 500000 || n.named || n.epithetSeen) &&
      !P._epFight
    ) {
      const stem =
        n.epithet
          .replace(/(마왕|마존|왕|제|존|선|성|신|협|마|랑|호|객)$/, "")
          .replace(/[검도권장창봉편교]$/, "")
          .slice(0, 2) || E.artInfo(P).S1;
      const name = distinct(P, stem, weapon(P));
      if (name) {
        (d.fragments || (d.fragments = {}))[n.v2id || n.id || n.name] = P.year;
        E.add(
          P,
          {
            n: name,
            from: "계승",
            side: "all",
            who: n.name,
            fame: 50,
            why: `초절정 이상 「${n.epithet}」를 꺾고 이름의 일부가 내 무공과 함께 불렸다`,
            evidence: {
              opponent: n.v2id || n.id || n.name,
              realm: n.realm,
              fragment: n.epithet,
            },
            art: A?.n,
          },
          { replace: false },
        );
      }
    }
    if (n.realm >= 5 && E.canRegional(P)) {
      const name = P.region + "제일" + (weapon(P) === "객" ? "인" : weapon(P));
      const granted = E.add(
        P,
        {
          n: name,
          from: "사건",
          side: "all",
          fame: 45,
          title: P.region + "|" + weapon(P),
          why: "지역의 대문파 윗줄과 비교되는 실력을 갖추고 그 급의 고수를 실제로 꺾었다",
          evidence: {
            regional: true,
            region: P.region,
            benchmark: E.regionalBenchmark(P, P.region),
          },
          art: A?.n,
        },
        { replace: false },
      );
      if (granted) {
        const key = P.region + "|" + weapon(P);
        (P.epReg || (P.epReg = {}))[key] = {
          key,
          t: name,
          k: [A?.k],
          grand: false,
          region: P.region,
          holder: "P",
          since: P.year,
          prev: [],
        };
      }
    }
    // 완전한 왕·존 칭호와 지역 제일은 별도의 공인 도전에서만 계승한다.
    if (P._epFight && n.realm >= 5) priorBeat(P, n, opts, killed);
  };
})(typeof window !== "undefined" ? window : globalThis);
