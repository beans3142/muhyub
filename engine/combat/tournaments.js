// 대회의 초청·접수·예선·본선을 분리한다. 표시용 간이 점수 대신 실제 무위를 쓴다.
(function (G) {
  const L = G.LIFE;
  if (!L) return;
  const I = () => L._in,
    T = (L.TOURNAMENT = {});
  T.rules = {
    용봉: {
      name: "용봉지회",
      minAge: 15,
      maxAge: 29,
      entryRealm: 3,
      mainRealm: 4,
      qualifiers: [
        {
          name: "고을 선발전",
          band: [3, 3],
          text: "접수한 후기지수들이 고을별 비무대에서 겨룬다. 한 판을 이겨 성 예선에 오른다.",
        },
        {
          name: "성 예선",
          band: [3, 4],
          text: "각 고을의 선발자들이 모였다. 대진을 통과한 사람에게만 권역 결선의 목패를 준다.",
        },
        {
          name: "권역 결선",
          band: [4, 4],
          review: true,
          text: "성을 대표하는 후기지수들이다. 절정의 무위 또는 그에 맞서는 실력을 검증받아야 한다.",
        },
        {
          name: "본선 진출전",
          band: [4, 4],
          review: true,
          text: "여기서 이긴 사람만 낙양 본선의 서른두 자리 가운데 하나를 받는다.",
        },
      ],
      prize: 2000,
      fame: 3000,
    },
    천하: {
      name: "천하제일무림대회",
      minAge: 16,
      maxAge: Infinity,
      entryRealm: 4,
      mainRealm: 5,
      qualifiers: [
        {
          name: "지역 자격전",
          band: [4, 4],
          text: "이름난 고수라도 먼저 지역의 비무대에서 출전 실력을 증명한다.",
        },
        {
          name: "성 대표 선발전",
          band: [4, 5],
          text: "지역 자격전의 승자들이 성의 출전권을 두고 맞선다.",
        },
        {
          name: "권역 대표 결정전",
          band: [5, 5],
          review: true,
          text: "초절정의 무위에 맞설 수 있는 사람만 권역 대표 자리를 다툰다.",
        },
        {
          name: "낙양 최종 예선",
          band: [5, 5],
          review: true,
          text: "각 권역 대표와 초청 고수가 마지막 비무를 치른다. 초청장은 이 검증을 면제하지 않는다.",
        },
      ],
      prize: 20000,
      fame: 2000000,
    },
  };
  const norm = (k) =>
    k === "yongbong" ? "용봉" : k === "tianxia" ? "천하" : k;
  T.power = (P) => L.wuwei(P);
  T.equivalent = (person, realm, npc = false) =>
    person.realm >= realm ||
    (person.realm >= 3 &&
      (npc ? I().npcWuwei(person) : T.power(person)) >= L.BASEV[realm]);
  T.eligibility = function (P, key, stage = "entry") {
    const kind = norm(key),
      r = T.rules[kind];
    if (!r) return { ok: false, reason: "알 수 없는 대회다." };
    if (!P.alive) return { ok: false, reason: "현재 출전할 수 없다." };
    if (P.age < r.minAge || P.age > r.maxAge)
      return {
        ok: false,
        reason:
          kind === "용봉"
            ? "용봉지회는 열다섯부터 스물아홉까지의 후기지수만 출전한다."
            : "성인 무인만 출전할 수 있다.",
      };
    if (P.jail || P.captivity)
      return { ok: false, reason: "갇혀 있어 대회에 나설 수 없다." };
    if ((P.hurt || 0) >= 2 || P.flags?.crippled)
      return {
        ok: false,
        reason: "부상이 깊다. 출전 전에 몸을 추슬러야 한다.",
      };
    if (P.flags?.quiet || P.flags?.retired)
      return {
        ok: false,
        reason: "강호를 떠나 지내는 동안에는 출전하지 않는다.",
      };
    const f = P.member && I().facDef(P.member.fid),
      side = f?.t || I().sideOf(P),
      allowed = G.FLOW_SYS?.[kind]?.side || ["정", "중", "관", "사", "암"];
    // 사파는 초대받지 않아도 스스로 찾아온 손님으로 설 수 있다. 공적으로 몰린 사람과 마교는 서지 못한다
    if (!allowed.concat(G.FLOW_SYS?.[kind]?.guest || []).includes(side) || (L.F?.outlaw && L.F.outlaw(P)))
      return { ok: false, reason: "주최 측의 출전 규정에 맞지 않는다." };
    const realm = stage === "main" ? r.mainRealm : r.entryRealm;
    if (P.realm < 3 || !T.equivalent(P, realm))
      return {
        ok: false,
        reason:
          stage === "main"
            ? `${kind === "용봉" ? "절정" : "초절정"}의 무위에 맞설 실력이 확인되지 않았다. 초청이나 명성으로 본선 자격을 대신할 수 없다.`
            : kind === "용봉"
              ? "일류부터 예선에 접수할 수 있다. 삼류·이류는 고을과 지역 대회에서 실력을 쌓아야 한다."
              : "절정 또는 절정에 맞서는 일류의 실력이 있어야 지역 자격전에 나설 수 있다.",
      };
    return { ok: true, reason: "출전 조건을 갖췄다." };
  };
  T.npcEligible = (n, key) => {
    const kind = norm(key),
      r = T.rules[kind],
      f = n.fid && I().facDef(n.fid);
    const side = f?.t || n.t || "중",
      allowed = G.FLOW_SYS?.[kind]?.side || ["정", "중", "관", "사", "암"];
    return (
      n.alive !== false &&
      !n.captive &&
      !n.jail &&
      !(n.hurt >= 2) &&
      !n.flags?.gongjeok &&
      ![n.role, n.title].some((x) => /(장문인|장로|원로|가주|교주|맹주|련주|방장|방주|문주|호법)$/.test(x || "")) && // 자리에 앉은 어른은 대회에 직접 나서지 않는다(원장 L-A160)
      allowed.includes(side) &&
      n.age >= r.minAge &&
      n.age <= r.maxAge &&
      n.realm >= 3 &&
      T.equivalent(n, r.mainRealm, true)
    );
  };
  function draw(P, list) {
    for (let n = list.length - 1; n > 0; n--) {
      const j = Math.floor(P.R() * (n + 1));
      [list[n], list[j]] = [list[j], list[n]];
    }
    return list;
  }
  function generated(P, kind, band, role) {
    const n = I().makeNpc(P, role, [band[0] - P.realm, band[1] - P.realm], {
      band,
      keep: true,
      legendary: band[1] >= 7,
    });
    // 용봉지회의 나이는 열다섯~스물아홉이다. 내 나이를 따라가지 않는다. 본선에 오는 사람은 대개 이십대 중후반이다
    n.age =
      kind === "용봉"
        ? Math.min(29, Math.max(15, (band[0] >= 4 ? 21 : 16) + Math.floor(P.R() * (band[0] >= 4 ? 9 : 12))))
        : Math.max(25, n.age || 40);
    return n;
  }
  // 용봉지회 본선 서른두 자리(docs/design/world/v2-scale.md 4절): 대부분 절정, 몇은 절정에 맞서는 일류 극, 서른 전에 초절정에 닿은 사람은 한 세대에 한둘뿐이라 드물게 하나
  function youthSeat(P, i) {
    if (i < 4) return [3, 2];
    if (i === 30 && P.R() < 0.35) return [5, 0];
    const u = P.R();
    return [4, u < 0.55 ? 0 : u < 0.88 ? 1 : 2];
  }
  T.field = function (P, key, pool = []) {
    const kind = norm(key),
      r = T.rules[kind],
      seen = new Set(),
      out = [];
    for (const n of pool
      .slice()
      .sort((a, b) => I().npcWuwei(b) - I().npcWuwei(a)))
      if (n && T.npcEligible(n, kind) && !seen.has(n.v2id || n.id || n.name)) {
        seen.add(n.v2id || n.id || n.name);
        out.push(n);
      }
    while (out.length < 31) {
      if (kind === "용봉") {
        const [lv, sg] = youthSeat(P, out.length),
          n = generated(P, kind, [lv, lv], "본선 진출 후기지수");
        n.stage = sg;
        if (lv >= 5) n.prodigy = true; // 나이 끝(realmCap)을 넘는 한 세대의 천재
        out.push(n);
        continue;
      }
      const level = r.mainRealm + (out.length < 20 ? 0 : 1);
      out.push(generated(P, kind, [level, level], "본선 진출 고수"));
    }
    return draw(P, out.slice(0, 31));
  };
  // 본선 판 이름과 장면(플레이어 글에 숫자를 쓰지 않는다)
  T.roundName = (round) => ({ 32: "본선 첫 판", 16: "본선 둘째 판", 8: "본선 셋째 판", 4: "결승 문턱", 2: "결승" })[round] || "본선";
  const ROUND_WIN = {
    32: "명부의 이름이 반으로 줄었다.",
    16: "객잔 주인이 방값을 받지 않겠다고 했다.",
    8: "이제 이름이 남은 사람은 넷뿐이다.",
    4: "낙양의 술집마다 내일 결승에 설 두 이름을 두고 내기가 붙었다.",
  };
  function roundText(P, n, round) {
    const J = I().J, who = `${n.org ? n.org + "의 " : ""}${J(n.name, "이가")}`;
    return {
      32: `본선 첫날이다. 북이 울리고 ${who} 맞은편 대에 올랐다. 심판이 두 사람의 이름을 부른다.`,
      16: `어제 이긴 사람끼리 만났다. ${who} 소매를 걷으며 대에 오른다. 관중석에서 내 이름을 아는 목소리가 들린다.`,
      8: `남은 이름은 여덟이다. ${who} 어제까지 내 판을 앞줄에서 지켜보던 사람이다. 서로의 첫 수를 이미 안다.`,
      4: `이 판을 이기면 결승이다. ${who} 숨을 길게 고르고 대에 오른다. 관중석이 조용해졌다.`,
      2: `마지막 판이다. 해가 비무대 위로 똑바로 떴다. ${who} 먼저 올라 나를 기다리고 있다. 심판이 두 이름을 한 번씩, 천천히 부른다.`,
    }[round];
  }
  T.record = function (P, kind) {
    P.tournaments = P.tournaments || {};
    return P.tournaments[`${P.year}:${kind}`];
  };
  function log(P, s, text, cls = "path") {
    s.log.push(text);
    I().say(P, text, cls, P.month);
  }
  function* ask(P, s, title, text, yes, hint) {
    if (LIFE.AUTO.delegated(P)) return 0;
    return yield {
      ask: `${s.name} · ${title}`,
      text,
      month: P.month,
      keepTalk: true,
      options: [
        [yes, hint],
        ["이번에는 물러난다", "현재 단계에서 기권한다"],
      ],
    };
  }
  function* contestFight(P, n, s, brief) {
    const kills = P.deeds?.비무살인 || 0;
    const r = yield* I().fight(P, n, {
      spar: true,
      noGap: true,
      noBout: !!brief,
      tournament: s.kind,
    });
    if ((P.deeds?.비무살인 || 0) > kills || n.alive === false) {
      log(P, s, "대회 비무에서 사람이 죽었다. 심판이 실격을 선언했다.", "ng");
      return { ...r, win: false, disqualified: true };
    }
    return r;
  }
  // 대회가 끝나면 결말 시나리오에 알린다(천하제일무림대회 본선은 천하제일 시나리오의 「벽」 단계가 된다, engine/world/endarcs.js A.onTour)
  T.run = function* (P, key, opts = {}) {
    const s = yield* runCore(P, key, opts);
    if (L.ARC && L.ARC.onTour) L.ARC.onTour(P, s);
    return s;
  };
  const runCore = function* (P, key, opts = {}) {
    const kind = norm(key),
      r = T.rules[kind],
      gate = T.eligibility(P, kind),
      old = T.record(P, kind);
    if (old) {
      I().say(
        P,
        `올해 ${r.name}에는 이미 출전 여부를 정했다. 같은 대회에 다시 접수할 수 없다.`,
        "muted",
        P.month,
      );
      return old;
    }
    const s = {
      kind,
      name: r.name,
      year: P.year,
      phase: "접수",
      qualifiers: [],
      matches: [],
      log: [],
      enteredMain: false,
      place: null,
      result: "진행 중",
      invited: !!opts.invited,
    };
    P.tournaments = P.tournaments || {};
    P.tournaments[`${P.year}:${kind}`] = s;
    if (!gate.ok) {
      s.result = "접수 불가";
      s.reason = gate.reason;
      // 까닭만 한 줄로 찍으면 무슨 출전인지 모른다. 대회 이름을 앞에 둔다(원장 L-A445)
      log(P, s, `올해 ${r.name}에는 나서지 못했다. ${gate.reason}`, "muted");
      return s;
    }
    const mainRule =
      kind === "용봉"
        ? "본선은 절정 또는 실제 전투력이 절정에 닿은 일류만 진출한다."
        : "본선 서른두 자리는 초절정 또는 그에 맞서는 실력을 갖춘 고수가 겨룬다.";
    if (
      (yield* ask(
        P,
        s,
        "출전 접수",
        `${r.name}의 접수대에 섰다. ${kind === "용봉" ? "열다섯부터 스물아홉까지의 후기지수가 모였다." : "나이와 문파보다 고수로서의 실력을 가리는 자리다."} ${mainRule} ${s.invited ? "초청장을 내밀어도 예선을 건너뛰지는 못한다." : ""} ${r.qualifiers.map((x) => x.name).join(" → ")} → 서른두 자리 본선 순서다.`,
        "예선에 접수한다",
        "접수·신원 확인 뒤 네 단계의 비무를 치른다",
      )) !== 0
    ) {
      s.result = "불참";
      return s;
    }
    P.flags = P.flags || {}; const tN = P.flags['tEnt_' + r.name] = (P.flags['tEnt_' + r.name] || 0) + 1; /* 같은 대회에 네 번 나가도 같은 글이었다(2026-12-16 정독) */
    log(P, s, tN === 1 ? `${r.name}에 접수했다. 본선 명부는 아직 비어 있다.` : [`${r.name}에 다시 이름을 적었다. 접수하던 사람이 나를 알아보았다.`, `또 ${r.name}이다. 이번엔 예선 첫 판부터 낯익은 얼굴이 보였다.`, `${r.name} 접수처에 섰다. 지난번보다 줄이 길었다.`][tN % 3]);
    for (const q of r.qualifiers) {
      s.phase = q.name;
      const available = T.eligibility(P, kind, q.review ? "main" : "entry");
      if (!available.ok) {
        s.result = "자격 미달";
        s.reason = available.reason;
        log(
          P,
          s,
          `${q.name}에 앞선 실력 심사에서 멈췄다. ${available.reason}`,
          "muted",
        );
        return s;
      }
      // 접수할 때 나서기로 정했으니 예선 판마다 다시 묻지 않는다(2026-12-24 사용자: 한 사건에 열일곱 번을 눌렀다). 예선은 글로 지나가고 손으로 겨루는 판은 본선에서 연다
      if (q.text) log(P, s, q.text, "act");
      const n = generated(P, kind, q.band, `${q.name} 상대`);
      I().meet(P, n, "비무 상대");
      const bout = yield* contestFight(P, n, s, true);
      s.qualifiers.push({
        stage: q.name,
        opponent: n.name,
        realm: n.realm,
        win: !!bout?.win,
      });
      if (!bout?.win || !P.alive) {
        s.result = bout?.disqualified ? "실격" : "예선 탈락";
        log(
          P,
          s,
          `${I().pk(P, [`${I().J(n.name, '이가')} 마지막에 한 수를 더 숨기고 있었다. ${q.name}에서 졌다.`, `목패를 돌려주고 비무대를 내려왔다. ${q.name}에서 ${n.name}에게 졌다.`, `${q.name}에서 ${n.name}에게 졌다. 구경꾼들은 벌써 다음 판을 보고 있었다.`])} 본선 명부에 이름을 올리지 못했다.`,
          "ng",
        );
        return s;
      }
      log(
        P,
        s,
        `${q.name}에서 ${n.name}에게 이겼다. ${I().pk(P, ['심판이 다음 단계의 목패를 건넸다. 나무에서 새 옻 냄새가 났다.', '내려오는 길에 이름을 묻는 사람이 둘 있었다. 손에는 다음 단계의 목패가 쥐여 있었다.', `${I().J(n.name, '이가')} 포권하며 먼저 물러섰다. 다음 단계의 목패를 받아 허리에 찼다.`])}`,
        "ok",
      );
    }
    const review = T.eligibility(P, kind, "main");
    if (!review.ok) {
      s.result = "본선 자격 미달";
      s.reason = review.reason;
      log(P, s, review.reason, "muted");
      return s;
    }
    s.enteredMain = true;
    s.phase = "32강";
    log(
      P,
      s,
      "최종 심사를 통과했다. 본선 서른두 자리 명부에 내 이름이 올랐다.",
      "big",
    );
    let field = T.field(
      P,
      kind,
      typeof opts.pool === "function" ? opts.pool() : opts.pool || [],
    );
    s.field = field.map((n) => ({
      id: n.v2id || n.id,
      name: n.name,
      realm: n.realm,
      age: n.age,
    }));
    // 나와 상대 31명으로 시작한다. 각 회전에서 나머지 대진도 절반으로 줄여 다음 상대를 뽑는다.
    for (let round = 32, idx = 0; round >= 2; round /= 2, idx++) {
      s.phase = round === 2 ? "결승" : `${round}강`;
      if(kind==='용봉'&&round<=16&&L.EP?.onTournament)L.EP.onTournament(P,round);
      s.place = round;
      const health = T.eligibility(P, kind, "main");
      if (!health.ok) {
        s.result = "본선 중도 기권";
        s.reason = health.reason;
        log(P, s, `${T.roundName(round)}에 앞서 출전을 멈췄다. ${health.reason}`, "muted");
        return s;
      }
      // 추첨한 대진을 유지한다. 경기 도중 상대를 교체하거나 승격시키지 않는다.
      const opponent = field[0];
      // 부족한 고수는 본선 명부에 올리기 전에 생성하므로 경기 중 선수 교체는 하지 않는다.
      if (!opponent) throw Error("대회 대진에 상대가 없다");
      // 아는 얼굴과 만났거나 결승이면 묻고 손으로 겨룬다. 그 밖의 앞쪽 판은 이어서 치른다
      const known = (P.bonds || []).includes(opponent) && (opponent.rels || []).some((x) => !/^(비무 상대|맞수|아는 사람)$/.test(x));
      const stop = round === 2 || known;
      if (!stop) log(P, s, roundText(P, opponent, round), "act");
      else if (
        (yield* ask(
          P,
          s,
          T.roundName(round), // 화면 제목은 말로(플레이어 글에 숫자 금지). s.phase는 기록·도구가 쓰는 값이라 그대로 둔다
          roundText(P, opponent, round),
          "맞선다",
          "대회 규칙에 따라 비무한다",
        )) !== 0
      ) {
        s.result = "본선 기권";
        return s;
      }
      I().meet(P, opponent, "맞수");
      const bout = yield* contestFight(P, opponent, s, !stop && round > 8);
      s.matches.push({
        round,
        opponent: opponent.name,
        realm: opponent.realm,
        win: !!bout?.win,
      });
      if (!bout?.win || !P.alive) {
        s.result = bout?.disqualified ? "실격" : "본선 탈락";
        log(P, s, `${T.roundName(round)}에서 ${opponent.name}에게 졌다. ${round === 2 ? '한 걸음 앞에서 멈췄다. 함성은 맞은편으로 쏟아졌다.' : round <= 8 ? `${I().J(opponent.name, '이가')} 손을 내밀어 나를 일으켰다. 관중석에서 내 이름을 부르는 소리도 섞여 있었다.` : '명부에서 내 이름 위로 붉은 줄이 그어졌다.'}`, "ng");
        if (round <= 4 && !bout?.disqualified) {
          I().addAch(
            P,
            kind === "용봉" ? "용봉지회 입상" : "천하제일 비무대회 입상",
          );
          I().addFame(P, Math.round(r.fame / 10));
          P.wealth += Math.round(r.prize / 4);
        }
        return s;
      }
      log(P, s, `${T.roundName(round)}에서 ${I().J(opponent.name, '을를')} 꺾었다.${round > 2 ? ` ${ROUND_WIN[round]}` : ''}`, "ok");
      field = field.filter((n) => n !== opponent);
      const next = [];
      for (let a = 0; a + 1 < field.length; a += 2) {
        const x = field[a],
          y = field[a + 1];
        next.push(
          I().npcWuwei(x) * (0.9 + P.R() * 0.2) >=
            I().npcWuwei(y) * (0.9 + P.R() * 0.2)
            ? x
            : y,
        );
      }
      field = next;
    }
    s.result = "우승";
    s.place = 1;
    s.phase = "종료";
    I().addAch(P, kind === "용봉" ? "용봉지회 우승" : "천하제일 비무대회 우승");
    I().addFame(P, r.fame);
    P.wealth += r.prize;
    P.flags.bigWin = true;
    if (kind === "용봉" && P.v2) P.v2.yongbongWin = P.year;
    if (kind === "천하") {
      P.flags.tianxiaBout = P.year; // 대회 우승은 천하제일인과 다르다(천하제일인은 현경 결투로만, life.js champion)
      I().addAch(P, "천하제일 비무");
    }
    P.events.push(`${P.age}세에 ${r.name}에서 우승했다`);
    log(
      P,
      s,
      `${r.name}에서 우승했다. 상금 ${I().money(r.prize)}을 받았다.`,
      "big",
    );
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);
