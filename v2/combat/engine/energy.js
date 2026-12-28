// 기운(ENERGY): 정순도와 내공의 깊이, 갈래마다 다른 흐름, 기를 밖으로 내는 수, 공력대결(docs/phases/p37-energy.md).
// 판정기(bout.js)가 부른다. 화면은 없다. 기운에 대해 아무것도 적히지 않은 싸움꾼은 모든 값이 보통이라 예전과 똑같이 싸운다.
(function (root) {
  "use strict";
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
    lg = (x) => Math.log2(Math.max(1e-6, x));
  const PUR = 88; // 세상 무인의 보통 정순도. 여기서 벗어난 만큼만 셈한다
  // 극마: 화경에 든 마공은 마기를 다스려 탁함이 흠이 되지 않는다
  const pur = (f) => (f.pur == null ? PUR : f.way === "마공" && (f.realm | 0) >= 6 ? Math.max(PUR, f.pur) : f.pur),
    deep = (f) => f.deep || 1;

  // ---------- 정순도와 깊이 ----------
  // 같은 수에 드는 내력: 맑으면 덜, 탁하면 더. 깊으면 천천히 준다. 도가와 불가의 심법은 오래간다
  const cost = (f) => clamp(1 + (PUR - pur(f)) / 70, 0.85, 1.6) / Math.pow(deep(f), 0.6) * (f.way === "정종" ? 0.85 : 1);
  // 숨을 고를 때 돌아오는 내력
  const refill = (f) => (f.qiLv > 0 ? 0.05 * clamp(pur(f) / PUR, 0.6, 1.15) * Math.pow(deep(f), 0.4) : 0);
  // 위력. 몸 안에서만 도는 기운이면 덜 드러난다
  const purMul = (f) => 1 + clamp((pur(f) - PUR) / 100, -0.35, 0.12) * (f.qiLv >= 3 ? 0.45 : f.qiLv >= 1 ? 0.2 : 0);

  // ---------- 갈래의 흐름 ----------
  // 경지마다 다른 갈래의 힘(p38 3-3). 마공은 일류까지 사납고, 절정부터 마성이 발목을 잡고, 화경에서 비슷해진다. 사공은 낮은 데서 실전과 눈속임으로 앞선다
  const CURVE = {
    마공: [1, 1.37, 1.33, 1.42, 1.09, 1.08, 1.06, 1.03, 1.03],
    사공: [1, 1.06, 1.08, 1.1, 1.02, 1.03, 1.04, 1.02, 1.02], // 나머지는 겪은 싸움이 채운다(adept.js)
  };
  const curve = (f) => (CURVE[f.way] ? CURVE[f.way][clamp(f.realm | 0, 0, 8)] : 1);
  // 마성: 절정과 초절정의 마공은 싸움이 길어지거나 크게 다치면 이지가 흐려진다. 그 한 수는 사납지만 제 몸을 비운다
  const raving = (B, a) =>
    a.way === "마공" && !B.spec.spar && (a.realm === 4 || a.realm === 5) && (a.acts || 0) >= 3 && B.R() < 0.08 + 0.14 * (1 - a.hp);
  // n: 이 판에서 그 사람이 낸 수
  function flow(f, d) {
    const n = f.acts || 0;
    let v = 1;
    v *= curve(f);
    if (f.way === "마공") v *= (f.realm | 0) >= 6 ? 1 : 1 + clamp(0.07 - 0.035 * n, -0.1, 0.07);
    else if (f.way === "정종") v *= 1 + clamp(-0.02 + 0.015 * n, -0.02, 0.05);
    else if (f.way === "사공") v *= n === 0 ? 1.15 : d && (d.staggered || d.blur > 0 || d.open) ? 1.1 : 0.985;
    if (f.late) v *= 1 + clamp(-0.06 + 0.045 * n, -0.06, 0.06 + 0.1 * f.late);
    return v;
  }
  const power = (f, d) => purMul(f) * (f.qiLv >= 3 ? 1 + 0.05 * lg(deep(f)) : 1) * flow(f, d);

  // ---------- 기를 밖으로 내는 단계 ----------
  // 0 없음 · 1 검기상인(일류 극) · 2~4 절정 · 5~7 초절정 · 8~10 화경 · 11~13 현경 · 14 생사경
  const emitOf = (realm, stage) => (realm < 3 ? 0 : realm === 3 ? (stage >= 2 ? 1 : 0) : realm >= 8 ? 14 : 2 + (realm - 4) * 3 + clamp(stage | 0, 0, 2));
  // tier 1 기, 2 강, 3 받을 것이 보이지 않는다. guards: 그 받는 법을 더 어렵게 한다
  const EMIT = [
    { id: "mind", at: 14, tier: 3, dmg: 1.6, qi: 0.24, guards: { 막기: 0.3, 흘리기: 0.3, 피하기: 0.25, 되받아치기: 0.3 }, tip: "뜻이 먼저 가서 벤다. 받을 것이 보이지 않는다." },
    { id: "fly", at: 11, tier: 2, dmg: 1.55, qi: 0.24, far: 1, guards: { 되받아치기: 0.35, 흘리기: 0.15, 피하기: 0.1 }, tip: "손이 닿지 않는 데서 친다. 내 몸은 드러나지 않는다." },
    { id: "ring", at: 9, tier: 2, dmg: 1.5, qi: 0.24, guards: { 피하기: 0.3, 되받아치기: 0.15 }, tip: "사방을 덮어 피하기 어렵다. 내력이 크게 준다." },
    { id: "shot", at: 7, tier: 2, dmg: 1.4, qi: 0.24, far: 1, guards: { 되받아치기: 0.3 }, tip: "멀리서도 닿는다. 내력이 크게 준다." },
    { id: "gang", at: 5, tier: 2, dmg: 1.45, qi: 0.24, guards: {}, tip: "막는 병기째 끊는다. 몇 번 쓰면 내력이 바닥난다." },
    { id: "silk", at: 4, tier: 1, dmg: 1.4, qi: 0.13, guards: { 흘리기: 0.15 }, tip: "가늘게 뽑은 기운이라 흘려 내기 어렵다." },
    { id: "qiblade", at: 2, tier: 1, dmg: 1.35, qi: 0.12, guards: {}, tip: "기를 두르지 못한 병기로는 막지 못한다. 내력이 든다." },
  ];
  const EMIT_BY = Object.fromEntries(EMIT.map((x) => [x.id, x]));
  const emitCost = (f, e) => e.qi * ((f.emit || 0) === e.at ? 1.25 : (f.emit || 0) >= e.at + 3 ? 0.7 : 1) * clamp(cost(f), 0.6, 1.5);
  // 지금 떠오르는 기의 수 하나. 멀면 멀리 닿는 수, 내력이 적으면 싼 수
  function emitPick(f, d, gap) {
    if (!(f.emit >= 2) || !d || d.mob) return null;
    const can = EMIT.filter((e) => f.emit >= e.at && f.qi >= emitCost(f, e) + 0.05);
    if (!can.length) return null;
    if (gap === 2) { const far = can.find((e) => e.far); if (far) return as(f, far); }
    const guards = (d.guards || []).slice(-3),
      most = ["피하기", "흘리기", "되받아치기"].find((g) => guards.filter((x) => x === g).length >= 2),
      fit = most && can.find((e) => e.guards[most] >= 0.15);
    if (fit) return as(f, fit);
    return as(f, f.qi > 0.45 ? can[0] : can.find((e) => e.tier === 1) || can[can.length - 1]);
  }
  const as = (f, e) => Object.assign({ k: 1, myo: e.tier > 1 ? "강" : "평", emit: true }, e, { qi: +emitCost(f, e).toFixed(3) });
  // 받는 쪽이 지금 두를 수 있는 기의 급
  const tierOf = (f) => ((f.emit || 0) >= 5 && f.qi > 0.12 ? 2 : (f.emit || 0) >= 2 && f.qi > 0.06 ? 1 : 0);
  // 기의 수를 이 받는 법으로 받을 때 깎이는 몫
  function guardLoss(sp, d, guard) {
    if (!sp || !sp.emit) return 0;
    let v = (sp.guards && sp.guards[guard]) || 0;
    if (guard === "막기" && sp.tier > tierOf(d)) v += 0.3 * (sp.tier - tierOf(d));
    return v;
  }
  // 막은 병기가 버티는가
  const breaks = (B, sp, d, bare) =>
    !!(sp && sp.emit && sp.tier >= 2 && !B.spec.spar && !bare && !d.broken && (d.blade | 0) < 3 && sp.tier > tierOf(d)) && B.R() < 0.6;
  // 두르지 않아도 몸에 도는 기운: 내력이 남은 동안 강기가 아닌 수를 조금 덜어 낸다
  function shield(d, sp) {
    if (!((d.emit || 0) >= 6) || d.qi < 0.25 || (sp && sp.tier >= 2)) return 1;
    d.qi = clamp(d.qi - 0.015 * cost(d), 0, 1);
    return 0.9;
  }
  // 호신강기: 고르는 받는 수(p38 7장). 강기가 아닌 수는 거의 막고, 강기에는 금이 간다. 강기를 몸에 두르는 일이라 화경부터다. 한 번 두르면 세 수 동안 다시 두르지 못한다
  const canShell = (d) => (d.realm || 0) >= 6 && (d.emit || 0) >= 6 && d.qi >= 0.22 && !(d.shellAt != null && (d.acts || 0) - d.shellAt < 3);
  const shellP = (d, sp) => (sp && sp.tier >= 3 ? 0.08 : sp && sp.tier >= 2 ? clamp(0.3 + 0.05 * ((d.emit || 0) - 8), 0.15, 0.6) : sp && sp.emit ? 0.82 : 0.93);
  function shell(d, sp) {
    const v = { p: shellP(d, sp), hold: d.way === "정종" ? 0.04 : 0.08, crack: 0.6 };
    d.qi = clamp(d.qi - (sp && sp.tier >= 2 ? 0.2 : 0.12) * clamp(cost(d), 0.6, 1.5), 0, 1);
    d.shellAt = d.acts || 0;
    return v;
  }

  // ---------- 공력대결 ----------
  const WAYS = ["push", "hold", "turn"],
    BEATS = { push: "hold", hold: "turn", turn: "push" };
  const solo = (B) => {
    const l = Object.values(B.fighters).filter((f) => f.alive && !f.gone);
    return l.length === 2 && l.every((f) => !f.mob);
  };
  function canClash(B, a, d) {
    return !B.over && !B.clash && !B.guide && !B.teach && solo(B) && a.qiLv >= 3 && d.qiLv >= 3 && a.qi > 0.2 && d.qi > 0.2 &&
      Math.abs((a.realm | 0) - (d.realm | 0)) <= 1 && (B.clashes || 0) < 2;
  }
  function clashOdds(a, d, mk, sp, palms) {
    return 0.07 + (palms ? 0.09 : 0) + (mk === "강" || mk === "중" ? 0.05 : 0) + (sp && sp.emit ? 0.2 : 0);
  }
  // 바탕의 차이. 경지 한 칸이 정순도와 깊이를 다 합친 것보다 크다
  function edge(a, b) {
    const Q = root.LIFE && root.LIFE.QN,
      cl = Q && a.qiNature && b.qiNature ? Q.clash(a.qiNature, b.qiNature) - 1 : 0;
    return 1.1 * ((a.realm | 0) - (b.realm | 0)) + 0.18 * ((a.stage | 0) - (b.stage | 0)) + 0.45 * lg(deep(a) / deep(b)) +
      (pur(a) - pur(b)) / 60 + 0.25 * lg(Math.max(0.1, a.qi) / Math.max(0.1, b.qi)) + 2 * cl;
  }
  function foeWay(B, f, me, press) {
    const w = { push: 1, hold: 1, turn: 0.8 };
    if (f.way === "마공" || f.sty === "강") w.push += 0.9;
    if (f.way === "정종") w.hold += 0.7;
    if (f.sty === "유") w.turn += 1;
    if (f.qi < 0.3) { w.push *= 0.4; w.turn += 0.4; }
    if (press > 0.4) w.push += 0.5; // 밀리면 조급해진다
    const last = B.clash && B.clash.mine;
    if (last && f.exp > 0.4) w[WAYS.find((k) => BEATS[k] === last)] += 0.8 * f.exp; // 방금 내가 한 것을 이기는 쪽
    let r = B.R() * (w.push + w.hold + w.turn);
    for (const k of WAYS) if ((r -= w[k]) <= 0) return k;
    return "hold";
  }
  // 붙은 병기로 전해지는 상대의 뜻. 눈높이가 낮으면 잘못 느낀다
  function feel(B, sight) {
    const C = B.clash, p = [0.45, 0.62, 0.78, 0.9][clamp(sight | 0, 0, 3)];
    C.felt = B.R() < p ? C.his : WAYS.filter((k) => k !== C.his)[(B.R() * 2) | 0];
  }
  function openClash(B, me, foe, palms, sight, ev) {
    B.clashes = (B.clashes || 0) + 1;
    B.clash = { foe: foe.id, round: 0, press: 0, palms: !!palms, mine: null, his: null, felt: null };
    B.clash.his = foeWay(B, foe, me, 0);
    feel(B, sight);
    ev.push({ k: "clash", step: "open", who: "me", to: foe.id, palms: !!palms });
  }
  // 한 번 숨을 겨룬다. way: push · hold · turn · off
  function clashRound(B, me, foe, way, sight, ev, hurt) {
    const C = B.clash;
    C.round++;
    if (way === "off") return endClash(B, me, foe, C.press < -0.25 ? "slipBad" : "slip", ev, hurt);
    if (!WAYS.includes(way)) way = "hold";
    const his = C.his,
      spend = (f, w) => (f.qi = clamp(f.qi - (w === "push" ? 0.12 : w === "hold" ? 0.07 : 0.05) * clamp(cost(f), 0.6, 1.6), 0, 1));
    spend(me, way);
    spend(foe, his);
    const rps = BEATS[way] === his ? 1 : BEATS[his] === way ? -1 : 0,
      surge = (f) => (f.way === "마공" ? [0.25, 0, -0.25][C.round - 1] || 0 : 0) + (f.late ? [-0.12, 0, 0.18][C.round - 1] || 0 : 0),
      gain = 0.42 * edge(me, foe) + 0.42 * rps + 0.5 * (surge(me) - surge(foe)) + (B.R() - 0.5) * 0.3;
    C.press = clamp(C.press + gain, -1.2, 1.2);
    C.mine = way;
    ev.push({ k: "clash", step: "round", who: "me", to: foe.id, way, his, rps, press: C.press, round: C.round });
    if (C.press >= 0.75 || me.qi <= 0.02 || foe.qi <= 0.02 || C.press <= -0.75 || C.round >= 3)
      return endClash(B, me, foe, C.press > 0.2 ? "win" : C.press < -0.2 ? "lose" : "even", ev, hurt);
    C.his = foeWay(B, foe, me, C.press);
    feel(B, sight);
  }
  function endClash(B, me, foe, how, ev, hurt) {
    const C = B.clash, m = Math.abs(C.press), spar = !!B.spec.spar;
    B.clash = null;
    const lose = how === "win" ? foe : /lose|slipBad/.test(how) ? me : null,
      e = { k: "clash", step: "end", who: "me", to: foe.id, how, press: C.press };
    ev.push(e);
    if (lose) {
      const back = pur(lose) < 72 && (lose === me ? C.mine : C.his) === "push";
      let dmg = (how === "slipBad" ? 0.05 : 0.09 + 0.12 * m) * (spar ? 0.5 : 1) * (back ? 1.25 : 1);
      lose.hp = clamp(lose.hp - dmg, spar ? 0.05 : 0, 1);
      lose.sta = clamp(lose.sta - 0.15, 0, 1);
      e.dmg = dmg;
      e.back = back;
      e.loser = lose.id;
      if (!spar) hurt(lose, lose === me ? foe : me, (how === "slipBad" ? 0.35 : 0.5 + 0.5 * m) * (back ? 1.3 : 1));
      if (lose.hp <= 0) {
        lose.alive = false;
        ev.push({ k: "fall", who: lose.id, by: lose === me ? foe.id : "me", art: "내력" });
      }
    }
    // 맞댄 손으로 상대의 기운이 넘어온다. 이긴 쪽도 찬 기운과 뜨거운 기운, 독과 마기에서는 온전하지 못하다
    if (!spar && how !== "slip" && hurt.leave) for (const [f, o] of [[me, foe], [foe, me]]) hurt.leave(f, o, lose === f ? 0.7 : 0.3, ev);
    // 이긴 쪽이 먼저 움직인다
    me.t = B.clock + (lose === me ? 6 : 2);
    foe.t = B.clock + (lose === foe ? 6 : how === "slip" ? 2.5 : 3);
  }
  // 판정기에 맡길 때: 느낀 것을 이기는 쪽을 고르되, 밀리고 바탕도 모자라면 손을 뗀다
  function clashAuto(B, me, foe) {
    const C = B.clash;
    if (C.press < -0.35 && edge(me, foe) < -0.2) return "off";
    return B.R() < 0.75 ? WAYS.find((k) => BEATS[k] === C.felt) : WAYS[(B.R() * 3) | 0];
  }

  // ---------- 게임의 사람에서 읽기 ----------
  const TAO = /도기|불기/; // way는 기운의 갈래, road는 걸어온 길이다. 도가와 불가가 아닌 정파(세가와 검문)는 기운은 보통이고 길만 정공이다
  const wayOf = (nat, t, demon) => (demon || /마기|혈기/.test(nat || "") ? "마공" : TAO.test(nat || "") ? "정종" : t === "사" ? "사공" : null);
  // 대기만성의 몫 0~1: 나이가 들수록 뚜렷하다
  const lateOf = (traits, age) => (traits || []).some((t) => /^(대기만성|늦게 핀 꽃)$/.test(typeof t === "string" ? t : (t && t.n) || "")) ? clamp(((age || 20) - 18) / 27, 0.15, 1) : 0;
  function ofP(L, P, nat) {
    const I = L._in || {}, h = I.heartArt ? I.heartArt(P) : null, dan = !L.FOUNDATION || L.FOUNDATION.hasDan(P),
      need = (I.REQQI || [])[P.realm] || 0, have = I.effQi ? I.effQi(P) : 0,
      fac = P.member && I.facDef ? I.facDef(P.member.fid) : null,
      lv = L.QC && L.QC.lv ? L.QC.lv(P) : 0;
    return {
      pur: dan && h ? clamp(P.pur == null ? PUR : P.pur, 30, 100) : PUR,
      deep: dan && need > 0 && P.realm >= 3 ? clamp(have / need, 0.5, 2.2) : 1,
      way: wayOf(nat && nat.nat, fac && fac.t, h && (h.def.tg || []).includes("마공")),
      road: wayOf(nat && nat.nat, fac && fac.t, h && (h.def.tg || []).includes("마공")) || (fac && fac.t === "정" ? "정공" : null),
      emit: lv > 0 ? emitOf(P.realm | 0, P.stage | 0) : 0,
      late: lateOf(P.traits, P.age),
    };
  }
  const NPC_PUR = { 도기: 95, 불기: 95, 정기: 91, 마기: 70, 혈기: 64 };
  const seed = (s) => { let h = 7; for (const c of String(s || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000; };
  function ofN(L, n, nat, grade) {
    const u = seed(n.v2id || n.id || n.name), r = n.realm | 0, age = n.age || 35,
      fac = n.fid && L._in && L._in.facDef ? L._in.facDef(n.fid) : null, t = n.t || (fac && fac.t);
    if (n.beast) return {};
    return {
      pur: clamp((NPC_PUR[nat && nat.nat] || (t === "사" ? 78 : 86)) + (u - 0.5) * 10, 50, 98),
      deep: r >= 3 ? clamp((n.qiK || 0.88 + 0.24 * u) * (1 + clamp((age - 42) / 150, -0.1, 0.2)), 0.6, 1.8) : 1,
      way: wayOf(nat && nat.nat, t, false),
      road: wayOf(nat && nat.nat, t, false) || (t === "정" && r > 0 ? "정공" : null),
      emit: grade == null || grade >= 3 ? emitOf(r, n.stage | 0) : 0,
      late: lateOf(n.traits, age),
    };
  }

  const api = { PUR, cost, refill, power, flow, emitOf, EMIT, EMIT_BY, emitPick, tierOf, guardLoss, breaks, shield, canShell, shellP, shell, canClash, clashOdds, openClash, clashRound, clashAuto, edge, raving, BEATS, ofP, ofN, lateOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.BOUT_ENERGY = api;
})(typeof window !== "undefined" ? window : globalThis);
