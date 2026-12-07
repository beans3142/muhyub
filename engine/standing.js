// 처지별로 생기는 일(2026-12-07, 점검표 T12·H3·T7·T8·T11, docs/p22-events.md 6장). 데이터: data/standbook.js(G.STANDBOOK).
// 처지를 일곱(아이·무명 무인·고을의 고수·지역 명숙·문파 중진·세력 수장·천하 고수)으로 나누고, 표 한 장으로
//   ① 이야기 규모(마을~천하)의 아래 문턱  ② 처지에 안 맞는 제안·잔일(낱말)  ③ 사건 갈래 가중  ④ 실패의 모양  ⑤ 찾아오는 사람과 장면
// 을 정한다. life.js는 짧은 연결만 둔다: fitsStanding(ST.ok), tplWeight(ST.w·ST.alignMul), commonBeatFix(ST.beatBy·failLine), 한 해 흐름(ST.year).
// 또 p7(docs/p7-events.md): 소속 성향이 정이면 협행, 사·마면 의뢰가 ×1.5(ST.alignMul, 달의 칸 확률에 곱한다).
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const ST = LIFE.ST = {};
const B = () => G.STANDBOOK || { order: [], tiers: {}, offers: {}, scenes: [] };

// ---------- 처지 판정 ----------
const SECTISH = new Set(['sect', 'clan', 'demon', 'league']);
const TESTS = {
  kid: P => P.age < 15,
  head: P => I().isHead(P),
  supreme: P => P.realm >= 6 || I().stageOf(P.fame || 0) >= 4,
  elder: P => { const m = P.member, f = m && I().facDef(m.fid); return !!(f && SECTISH.has(f.lad) && !['객경', '고용'].includes(m.kind) && (m.rank || 0) >= 3); },
  regional: P => { const fs = I().stageOf(P.fame || 0); return P.realm >= 4 || fs >= 3 || (fs >= 2 && P.realm >= 2); },
  local: P => P.realm >= 2 || I().stageOf(P.fame || 0) >= 1,
  nobody: () => true,
};
ST.TESTS = TESTS;
function key(P) { const m = P.member; return `${P.age < 15 ? 1 : 0}${P.realm}${I().stageOf(P.fame || 0)}${m ? m.fid + (m.rank || 0) + m.kind : '-'}${P.force ? 'F' : ''}${P.flags.leader || ''}`; }
// 지금 맞는 처지 전부(위의 것이 먼저). 막는 낱말은 맞는 처지 모두의 것을 합친다(천하 고수이면서 세력 수장이면 둘 다)
ST.matched = function (P) {
  const k = key(P); if (P._stK === k && P._stM) return P._stM;
  const bk = B(), out = [];
  for (const id of bk.order) { const T = bk.tiers[id]; if (!T) continue; if ((TESTS[T.test] || TESTS.nobody)(P)) { out.push(id); if (id === 'kid') break; } }
  P._stK = k; P._stM = out; P._stRe = null;
  return out;
};
ST.tier = P => ST.matched(P)[0] || 'nobody';
ST.def = P => B().tiers[ST.tier(P)] || {};
ST.name = P => ST.def(P).n || '';
function denyRe(P) {
  ST.matched(P);
  if (P._stRe !== null && P._stRe !== undefined) return P._stRe;
  const parts = ST.matched(P).map(id => (B().tiers[id] || {}).deny).filter(Boolean).map(r => r.source);
  return (P._stRe = parts.length ? new RegExp(parts.join('|')) : false);
}

// ---------- 사건 거르기(T7·T8·H3) ----------
// 식구·벗·스승·생업처럼 처지와 상관없이 오는 갈래는 거르지 않는다(life.js LOW_OK_SRC와 같은 생각)
const FREE_SRC = new Set(['가족', '가족2', '벗', '연애', '스승', '제자', '나이', '생애', '특성', '요양', '세계', '큰', '기연', '후속', '세력', '생업', '생업관문', '쉼', '관문']);
ST.ok = function (P, t) {
  if (!t || FREE_SRC.has(t.src)) return true;
  const re = denyRe(P), x = (t.s || '') + ' ' + (t.n || '');
  if (re && re.test(x)) { ST.stat.deny++; return false; }
  // 이야기의 규모: 지역 명숙·문파 중진·수장·천하 고수는 마을·고을의 판(도장 깨기·고을 대회·동네 일)에 서지 않는다. 고을의 고수는 마을 일에 서지 않는다
  const T = ST.def(P), sc = I().tplScale ? I().tplScale(t) : null, nd = t.need || {};
  if (T.scale && sc != null && !(nd.member || nd.fid || nd.lad || nd.fcat)) {
    const floor = T.scale[0] - (T.scale[0] >= 3 ? 1 : 0);
    if (sc < floor) { ST.stat.scale++; return false; }
  }
  return true;
};
ST.stat = { deny: 0, scale: 0, scene: {}, tier: {} };
// 갈래 가중: 처지마다 덜 오고 더 오는 갈래(천하 고수에게 품삯 일 0, 지역 명숙에게 무대 ×1.3)
ST.w = function (P, t) { const m = (ST.def(P).src || {})[t.src]; return m == null ? 1 : m; };
// p7: 소속 성향 정 → 협행 ×1.5, 사·마 → 의뢰 ×1.5(EVENT_RULES.sideMul로 고칠 수 있다)
ST.alignMul = function (P, src) {
  if (!P.member) return 1;
  const f = I().facDef(P.member.fid); if (!f) return 1;
  const k = (G.EVENT_RULES && G.EVENT_RULES.sideMul) || 1.5;
  if (f.t === '정' && src === '협행') return k;
  if ((f.t === '사' || f.t === '마') && src === '의뢰') return k;
  return 1;
};
// 제안의 종류(T7): 객경 초빙 guest, 영입 recruit, 품삯 잔일 smallJob, 용봉지회 초청 dragon
ST.offerOk = function (P, kind) { const l = (B().offers || {})[kind]; if (!l) return true; const ok = l.includes(ST.tier(P)); if (!ok) ST.stat['offer_' + kind] = (ST.stat['offer_' + kind] || 0) + 1; return ok; };

// ---------- 실패의 모양(T11) ----------
const BEATEN = /(맞았|몽둥이|두들|매를|얻어|맞고|나동그라|짓밟|밀려 넘어)/;
ST.beatBy = function (P, txt) { const re = (ST.def(P).fail || {}).beat; if (!re || !txt) return false; const s = String(txt); return s.split(/[.!?]/).some(x => re.test(x) && BEATEN.test(x)); };
ST.failLine = function (P) { const l = (ST.def(P).fail || {}).lines || []; return l.length ? l[Math.floor(P.R() * l.length)] : ''; };

// ---------- 누가 찾아와 무슨 일이 생기는가(T12 장면) ----------
function fillTxt(P, s, npc) {
  const i = I(), m = P.member && i.facDef(P.member.fid);
  return String(s).replace(/\{(who|name|place|fac|force|dead)\}(이|가|은|는|을|를|과|와)?/g, (_, k, j) => {
    const v = k === 'who' ? (npc ? `${npc.role} ${npc.name}` : '') : k === 'name' ? (npc ? npc.name : '') : k === 'dead' ? (P._stDead ? P._stDead.name : '그 사람') : k === 'place' ? i.atText(P) : k === 'fac' ? (m ? m.n : '사문') : (P.force ? P.force.name : '우리');
    return j ? i.J(v, { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 을: '을를', 를: '을를', 과: '과와', 와: '과와' }[j]) : v;
  });
}
function hintOf(P, c, npc) {
  const i = I(), RD = LIFE.READ, V = LIFE.V, parts = [];
  if (c.c === '싸움') { if (npc && i.guessOdds) parts.push(i.guessOdds(P, npc, i.perceive(P, npc))); }
  if (RD && V) {
    const L = RD.lens(P), st = c.c === '싸움' || c.c === '없음' ? null : c.c, k = RD.clarity(P, st, L); L._used = new Set();
    if (st) parts.push(RD.chance(P, V.odds(P, st, c.dc || 50), k, L));
    if (c.h) parts.push(RD.authored(P, c.h, k, L));
  } else if (c.h && V) { const lv = (v => v >= 95 ? 3 : v >= 70 ? 2 : 0)(V.insight(P, c.c === '싸움' || c.c === '없음' ? null : c.c)); if (lv >= 3 && c.h[1]) parts.push(c.h[1]); else if (lv >= 2 && c.h[0]) parts.push(c.h[0]); }
  return parts.filter(Boolean).join('. ').replace(/([?!])\./g, '$1').replace(/\.\./g, '.');
}
// 해마다 한 번 굴린다: 처지에 맞는 장면 가운데 아직 안 본 것 하나. 같은 장면은 한 생에 한 번
ST.year = function* (P) {
  const i = I();
  if (!P.alive || P.age < 7 || P.captivity || P.jail || (P.chain && !P.chain.paused)) return;
  if (P._askN && P._askN.y === P.year && P._askN.n >= 7) return;
  const tier = ST.tier(P), p = tier === 'kid' ? 0.22 : tier === 'nobody' ? 0.16 : 0.2;
  if (P.R() >= p) return;
  const seen = P.stSeen || (P.stSeen = {});
  // 처지 장면 + 지금 안고 있는 실(원수·정인·배우자·은인·의형제·제자·스승·재산·빚·수하)에서 나오는 장면(tier 'any', when·bond 조건). 실 장면은 ×3
  const pool = (B().scenes || []).filter(s => (s.tier === tier || (s.tier === 'any' && tier !== 'kid')) && !seen[s.id] && (s.tier !== 'head' || P.force || P.flags.leader) && (!s.when || s.when(P)) && (!s.bond || ST.bondOf(P, s.bond)));
  if (!pool.length) return;
  const sc = i.wpick(P, pool, s => (LIFE.TONE ? LIFE.TONE.mulTone(P, s.tone) : 1) * (s.tier === 'any' ? 3 : 1));
  seen[sc.id] = P.year;
  yield* runScene(P, sc);
};
// 실 장면의 상대: 살아 있는(또는 dead:true면 죽은) 그 관계의 인물 하나
ST.bondOf = function (P, b) {
  const rel = typeof b === 'string' ? b : b.rel, dead = typeof b === 'object' && b.dead;
  const l = (P.bonds || []).filter(n => n.rels && n.rels.includes(rel) && (dead ? !n.alive : n.alive !== false));
  return l.length ? l[Math.floor(P.R() * l.length)] : null;
};
function* runScene(P, sc) {
  const i = I(), mo = P.month || 1;
  const npc = (sc.bond && ST.bondOf(P, sc.bond)) || i.makeNpc(P, sc.who.r, sc.who.d || [0, 0]);
  if (sc.bond && typeof sc.bond === 'object' && sc.bond.dead) { const heir = i.makeNpc(P, sc.who.r, sc.who.d || [0, 0]); heir.kinOf = npc.name; P._stDead = npc; yield* runSceneWith(P, sc, heir); P._stDead = null; return; }
  yield* runSceneWith(P, sc, npc);
}
function* runSceneWith(P, sc, npc) {
  const i = I(), mo = P.month || 1;
  if (/아낙|어미|아내|아이 손|과부/.test(sc.who.r)) npc.sex = 'f';
  const text = fillTxt(P, sc.s, npc).replace(/^!\s*/, '');
  const chs = sc.ch.map(c => Object.assign({}, c, { t: fillTxt(P, c.t, npc) }));
  const q = { ask: sc.n, text, month: mo, who: npc, major: /^!/.test(sc.s), options: chs.map(c => [c.t, hintOf(P, c, npc), 'fore']) };
  let idx = P.auto ? Math.floor(P.R() * chs.length) : yield q;
  if (!Number.isInteger(idx) || !chs[idx]) idx = 0;
  const c = chs[idx];
  i.say(P, text, 'path', mo); i.say(P, `▸ ${c.t}`, 'pick', mo);
  P.curPick = c.t;
  if (LIFE.OM && LIFE.OM.declined && /사양|거절|돌려보낸|지나친|물러난|않는다|않겠다|끼지 않/.test(c.t)) LIFE.OM.declined(P, sc, c, npc); // 사양한 청의 뒤끝(T6)
  ST.stat.scene[sc.id] = (ST.stat.scene[sc.id] || 0) + 1; ST.stat.tier[sc.tier] = (ST.stat.tier[sc.tier] || 0) + 1;
  if (LIFE.TONE) LIFE.TONE.note(P, sc.tone);
  let ok = true;
  if (c.c === '싸움') { const r = yield* i.fightAsk(P, npc, sc.n, { spar: true }); if (!P.alive) return; if (r && r.retreat) { i.say(P, '칼을 거두고 물러섰다.', 'muted', mo); return; } ok = !!(r && r.win); }
  else if (c.c && c.c !== '없음') ok = i.check(P, c.c, c.dc || 50, 0, `${sc.n} ${c.t}`).ok;
  const t = ok ? c.okT : c.badT;
  if (t) i.say(P, fillTxt(P, t, npc), ok ? 'ok' : 'ng', mo);
  if (!ok && P.R() < 0.5) { const fl = ST.failLine(P); if (fl && c.c !== '싸움') i.say(P, fl, 'muted', mo); }
  P.fxWhy = `「${sc.n}」에서`;
  const tpl = { n: sc.n, id: 'st_' + sc.id, src: '처지' };
  for (const e of (ok ? c.ok : c.bad) || []) { if (!P.alive) break; yield* i.applyFx(P, [e], npc, tpl); }
  P.fxWhy = null;
}
ST.runScene = runScene;
})(typeof window !== 'undefined' ? window : globalThis);
