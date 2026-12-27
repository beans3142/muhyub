// 33단계(docs/phases/p33-endings.md): 결말 시나리오. 큰 결말(대문파의 주인, 개파조사, 천하일통, 천하제일)은 주사위 한 번이 아니라 단계를 밟아 닿는다.
// 시나리오 하나 = 계기(open) + 단계(stages: 까닭 cause·act와 장면 chain) + 결말(endOf). 장면은 연계 이야기(src/engine/events/chain.js, src/data/events/arcbook.js·arcbook2.js)를 그대로 쓴다.
// 장면은 문턱이 아니라 까닭이 있을 때만 온다(9장, 2026-12-20 사용자: 엔딩에 가깝게가 아니라 자연스럽게. 동기도, 일도). 까닭은 셋이다.
//   world: 세계 연표의 사건(대회, 전쟁, 멸문, 무림맹의 회의, 수장이 늙음)
//   foe:   상대가 제 사정으로 움직이는 일(이름을 듣고 찾아온 칼, 뒤를 캐는 줄 안 원수, 자라난 원수의 자식)
//   me:    내가 먼저 시작한 일(상시 행동: 비무행, 도전장, 수소문, 찾아감). LIFE.ARC.offers가 이번 달 할 일 판에 올린다
// 경지와 명성은 장면을 띄우지 않는다. 고를 수 있는 길(행동이 판에 오르는가, 선택지가 열리는가)과 결과만 가른다.
// 까닭이 처음 드러난 해에는 기척 한 줄(cue)만 남고 장면은 이듬해에 온다. 기척은 앞일이 아니라 지금 보이는 일이다.
// 상태: P.arcs[id] = { st(넘은 마지막 단계, -1은 열리기만 함), since, v(값), cue({st, y}: 기척을 남긴 단계와 해), failY, fails, end(닫힌 까닭) }
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const A = LIFE.ARC = { defs: [], stats: { open: {}, start: {}, pass: {}, fail: {}, end: {} } };
const cnt = (o, k) => { o[k] = (o[k] || 0) + 1; };
const grades = ['범품', '하품', '중품', '상품', '극품', '천품'];
A.gradeRank = g => grades.indexOf(g);

// ---------- 공용 ----------
const SAPA_LAD = new Set(['bandit', 'info', 'assassin', 'gang', 'shadow']);
const SEAT_LAD = new Set(['sect', 'clan', 'beggar', 'escort', 'bandit', 'info', 'assassin', 'gang', 'shadow']);
const TOP_WORD = { sect: '장문인', clan: '가주', beggar: '방주', escort: '국주', bandit: '채주', info: '문주', assassin: '막주', gang: '방주', shadow: '수뇌' };
A.topWord = f => TOP_WORD[f.lad] || '수장';
A.sideOf = f => f.lad === 'clan' ? 'clan' : SAPA_LAD.has(f.lad) || f.t === '사' ? 'sa' : 'jeong';
const ratio = P => { const m = P.member; if (!m) return 0; const f = LIFE.facDef(m.fid), lad = I().ladderOf(f); return lad.length > 1 ? (m.rank || 0) / (lad.length - 1) : 0; };
const topRule = f => (LIFE.LADDER_RULE && LIFE.LADDER_RULE[f.lad] || [])[I().ladderOf(f).length - 1] || [45, 4];
const blood = P => P.member && P.member.kind === '직계' && P.origin && P.origin.f === P.member.fid;
const alive = n => n && n.alive !== false && !n.gone;
const roll = (P, p) => P.R() < p;

// ---------- 세계(ver 2 연표와 인물) ----------
// 상대는 될 수 있으면 세계의 고정 인물이다. 그해의 나이·경지·자리·칭호를 그대로 쓴다(src/engine/v2.js)
const W2 = P => P.world && P.world.v2;
const PEOPLE2 = () => G.V2_PEOPLE || [];
const V = () => G.V2;
const aliveV = (P, p) => { const X = W2(P), q = X && X.people && X.people[p.id]; return !!q && q.diedY == null && p.born <= P.year; };
const rAt = (P, p) => V() && V().realmAt ? V().realmAt(p, P.year) : (p.realm || 0);
const titleOf = (P, p) => { const X = W2(P); return X && X.titles ? X.titles[p.id] || null : null; };
const tRank = t => !t ? 0 : /존$/.test(t) ? 2 : 1;
const facT = fid => { const f = fid && LIFE.facDef(fid); return f ? f.t : null; };
let BIGID = null;
const bigOf = id => { if (!BIGID) { BIGID = {}; for (const b of (V() && V().W && V().W.BIG) || []) BIGID[b.id] = b; } return BIGID[id]; };
const myFid = P => P.member ? P.member.fid : P.origin && P.origin.f || null;
// 이름난 고수: 그해 살아 있고 경지가 min 이상인 사람. 경지, 칭호(존>왕), 화경에 먼저 든 순
// 칭호를 받기 전이라도 오존십왕(src/data/world/world.js W.TITLES_1538)에 오를 사람들은 그 세대에서 먼저 꼽힌다
const fameRank = p => { const l = (V() && V().W && V().W.TITLES_1538) || []; const k = l.findIndex(x => x[1] === p.name); return k < 0 ? 99 : k; };
A.greats = (P, o = {}) => PEOPLE2().filter(p => aliveV(P, p) && rAt(P, p) >= (o.min || 6) && P.year - p.born <= (o.maxAge || 85)
  && ['정', '사', '마', '중'].includes(facT(p.fid)) /* 관아·금의위 사람은 강호의 천하제일을 다투지 않는다 */ && !(o.fid && p.fid !== o.fid) && !(o.notFid && p.fid === o.notFid) && !(o.jeong && facT(p.fid) !== '정') && !(o.noMa && facT(p.fid) === '마'))
  .sort((a, b) => rAt(P, b) - rAt(P, a) || tRank(titleOf(P, b)) - tRank(titleOf(P, a)) || fameRank(a) - fameRank(b) || (a.hwa || 9999) - (b.hwa || 9999));
const noMa = P => I().sideOf(P) !== '마'; // 교 밖의 사람에게 교의 고수가 지나는 길에 들르거나 도전장에 답하지는 않는다
// 당대 천하제일로 꼽히는 사람: 현경이 살아 있으면 그 사람, 아니면 존의 칭호, 아니면 가장 먼저 화경에 든 고수
A.top = P => A.greats(P, { min: 6 })[0] || null;
// 세계 인물을 이 생의 사람으로 들인다. 부르는 이름(champL)은 칭호나 별호가 있으면 「별호」 이름, 없으면 소속의 이름
A.npcOf = (P, p, rel) => {
  if (!p || !V() || !V().meetV2) return null;
  const n = V().meetV2(P, p, rel); if (!n) return null;
  const t = titleOf(P, p); if (t) n.epithet = t;
  return n;
};
A.label = (P, n) => !n ? '' : n.epithet ? `「${n.epithet}」 ${n.name}` : n.org ? `${n.org} ${n.name}` : n.name; // 「화산파 맹상의 칼」처럼 뒤에 조사가 붙어도 의가 겹치지 않게
const byId = (P, id) => id == null ? null : (P.bonds || []).find(b => b.id === id);
// 무림공적 선포(src/engine/life.js shadeYear와 같은 뒷일). 시나리오가 무림맹의 회의를 장면으로 열 때 쓴다
A.declare = function (P, why) {
  if (P.flags.gongjeok) return;
  const i = I(); P.flags.gongjeok = P.year;
  if (LIFE.SOC && LIFE.SOC.onOutlaw) LIFE.SOC.onOutlaw(P, why || 'infamy');
  P.events.push(`${P.age}세에 무림공적이 되었다`);
  for (const f of G.FACTIONS || []) if (f.t === '정') i.repAdd(P, f.id, -40);
  if (i.outlawFallout) i.outlawFallout(P);
};

// ---------- 시나리오 1: 장문(남의 문파를 잇는다) ----------
// 까닭: 지금 수장이 늙거나 세상을 떠난다(세계). 그때 내가 물망에 오를 만한지(지위·경지·나이)는 결과만 가른다: 모자라면 그 대의 물망에서 빠진다
function headOf(P, s) {
  const X = W2(P), seat = X && X.seat && X.seat[s.v.fid], p = seat && V() && V().BY_ID ? V().BY_ID[seat.pid] : null;
  if (p) { const q = X.people[p.id]; return { pid: p.id, age: P.year - p.born, dead: !!(q && q.diedY != null) }; }
  return { pid: 'gen' + (s.v.gen || 0), age: (s.v.hAge || 60) + P.year - s.since, dead: false }; // 세계 문서에 없는 문파: 열릴 때 정한 수장의 나이가 해마다 든다
}
const seatReady = (P, s) => { const f = LIFE.facDef(s.v.fid), [age, realm] = topRule(f); return ratio(P) >= (LIFE.HEIR && LIFE.HEIR.is(P) ? 0.35 : 0.6) /* 대제자·소가주는 먼저 물망에 오른다 */ && P.age >= Math.max(30, age - 5) && P.realm + 1 >= realm; };
A.defs.push({
  id: 'seat', n: '장문', fam: 'seat', goal: 2, covers: s => s.st >= 2,
  open(P) {
    const m = P.member; if (!m || ['속가', '객경'].includes(m.kind) || m.disc === '속가제자' || P.flags.leader) return null;
    const f = LIFE.facDef(m.fid); if (!f || !SEAT_LAD.has(f.lad) || (LIFE.CULT && LIFE.CULT.cultOf && LIFE.CULT.cultOf(P))) return null;
    if (f.lad === 'clan' && !blood(P)) return null; // 세가의 가주는 그 집 성을 이은 직계만
    if (P.age < 28 || ratio(P) < 0.5) return null;
    return { fid: f.id, fac: f.n, top: A.topWord(f), side: A.sideOf(f), pres: f.prestige || 0, hAge: 50 + Math.floor(P.R() * 16) };
  },
  // 소속을 잃으면(떠남·파문) 이 길은 닫힌다
  watch(P, s) { if (s.st < 2 && (!P.member || P.member.fid !== s.v.fid)) return 'left'; return null; },
  stages: [
    { k: '물망', chain: 'arc_seat_call',
      cause(P, s) {
        const h = headOf(P, s); if (!(h.dead || h.age >= 68)) return null;
        if (s.v.skip === h.pid) return null;
        if (!seatReady(P, s)) { // 이번 대의 물망에는 오르지 못했다. 수장이 바뀌면 다음 대를 다시 본다
          s.v.skip = h.pid; if (h.pid.startsWith('gen')) { s.v.gen = (s.v.gen || 0) + 1; s.v.hAge = 48 + Math.floor(P.R() * 10) - (P.year - s.since); }
          I().say(P, `${s.v.fac}의 다음 ${s.v.top} 이야기가 오갔다. 오르내린 이름 가운데 내 이름은 없었다.`, 'muted', P.month); return null;
        }
        return { k: 'world', cue: h.dead ? null : I().pk(P, ['{fac}의 {top}께서 부쩍 늙으셨다. 다음 대를 두고 수군거리는 소리가 들린다.', '{fac}의 {top}께서 요즘 기침을 달고 사신다. 아랫사람들이 다음 대를 입에 올리기 시작했다.']) };
      } },
    { k: '다툼', chain: 'arc_seat_rival', cause: () => ({ k: 'world' }) },
    { k: '계승', chain: 'arc_seat_rite', cause: () => ({ k: 'world' }) },
    { k: '지킴', chain: 'arc_seat_keep',
      // 밀려난 맞수가 사람을 모아 돌아오거나, 산문 밖에서 새 수장을 시험하러 온다. 자리에 앉고 몇 해 뒤 저쪽의 때에
      cause(P, s) { if (P.flags.leader !== s.v.fid) return null; const y = P.year - (s.v.seatY || P.year); return y >= 2 && roll(P, alive(s.v.rival) ? 0.4 : 0.25) ? { k: 'foe' } : null; } },
  ],
  missOf(P, s) { const f = LIFE.facDef(s.v.fid) || { n: s.v.fac }; return `${f.n}의 ${s.v.top}`; },
  endOf(P, s) {
    const f = LIFE.facDef(s.v.fid) || { n: s.v.fac, prestige: s.v.pres }, top = s.v.top, big = (f.prestige || 0) >= 3, mid = (f.prestige || 0) >= 2, J = I().J;
    const home = s.v.side === 'clan' ? '집안' : s.v.side === 'sa' ? '무리' : '사문';
    const E = {
      decline: ['중품', '자리를 마다한 사람', `${f.n}의 ${top} 자리를 권하는 말에 고개를 저었다. 그 뒤로도 아랫자리에서 ${J(home, '을를')} 지켰다.`],
      yield: ['중품', '후계 다툼에서 물러난 사람', `${f.n}의 ${top} 자리를 두고 다투다 스스로 물러났다.`],
      lost: ['중품', '후계 다툼에서 밀려난 사람', `${f.n}의 ${top} 자리를 두고 다투었으나 밀려났다.`],
      left: ['하품', '떠나간 후계 물망', `${f.n}의 다음 ${J(top, '으로')} 이름이 오르던 무렵 ${J(home, '을를')} 떠났다.`],
      ousted: ['상품', `자리에서 밀려난 ${top}`, `${f.n}의 ${J(top, '이가')} 되었으나 끝내 그 자리에서 밀려났다.`],
      keep: [big ? '극품' : '상품', `${f.n}의 중흥조`, `${f.n}의 ${J(top, '이가')} 되어 흔들리던 ${J(home, '을를')} 다시 세웠다.`],
    };
    if (s.end && E[s.end]) return E[s.end];
    if (s.st >= 2) return [big ? '극품' : mid ? '상품' : '중품', `${f.n}의 ${top}`, `${f.n}의 ${top} 자리에 올랐다.`];
    if (s.st >= 0) return ['중품', '후계 물망에 오른 사람', `${f.n}의 다음 ${J(top, '으로')} 이름이 올랐으나 그날을 보지 못했다.`];
    return null;
  },
});

// ---------- 시나리오 2: 개파(제 문파를 세운다) ----------
// 까닭: 이웃 무리가 새 현판을 시험하러 온다, 큰 세력이 자라는 이웃을 보러 사람을 보낸다, 후계가 제 그릇을 보이거나 내 몸이 기운다
const forceWord = P => (P.force && P.force.kind) || '문파';
A.defs.push({
  id: 'found', n: '개파', fam: 'force', covers: () => true,
  open(P) { if (!P.force || P.force.heirOf || P.force.kind === '상단') return null; return { name: P.force.name, kind: forceWord(P), since: P.force.since || P.year }; },
  watch() { return null; },
  stages: [
    { k: '터를 잡다', chain: 'arc_found_ground', cause(P, s) { return P.force && P.year > s.v.since && roll(P, 0.6) ? { k: 'foe' } : null; } },
    { k: '이름이 서다', chain: 'arc_found_name',
      cause(P) { return P.force && ((P.force.men || 0) >= 30 || I().stageOf(Math.max(P.fame, P.infamy)) >= 2) ? { k: 'foe', cue: '큰 세력들 사이에서 우리 {kind} 이야기가 오간다는 소문이 돌았다.' } : null; } },
    { k: '대를 잇다', chain: 'arc_found_heir',
      cause(P) { const h = P.force && P.force.heir != null && byId(P, P.force.heir); return alive(h) && (P.age >= 58 || (P.hurt || 0) >= 2 || (h.age || 0) >= 30) ? { k: 'foe', cue: '내 뒤를 누가 이을지 문도들이 조심스레 묻기 시작했다.' } : null; } },
  ],
  missOf(P, s) { return s.v.kind === '문파' ? `${s.v.name}의 개파조사` : `${s.v.name}의 시조`; },
  endOf(P, s) {
    const nm = s.v.name, kind = s.v.kind, J = I().J, obj = J(nm, '을를');
    if (s.st >= 2) return ['극품', kind === '문파' ? `${nm}의 개파조사` : `${nm}의 시조`, `${obj} 세우고, 그 현판을 다음 대에 넘겼다.`];
    if (s.st >= 1) return ['상품', `${obj} 세운 사람`, `${nm}의 이름이 강호에 섰다.`];
    if (s.st >= 0) return ['중품', `${nm}의 ${{ 문파: '문주', 산채: '채주', 방회: '방주', 살막: '막주', 교단: '교주' }[kind] || '두령'}`, `${nm}의 터를 잡았다. 이름이 크게 서기 전에 생이 끝났다.`];
    if (!P.force) return ['하품', '흩어진 깃발의 주인', `${obj} 세웠으나 오래가지 못하고 흩어졌다.`];
    return ['하품', '홀로 현판을 건 사람', `${nm}의 현판을 걸었으나 따르는 이가 많지 않았다.`];
  },
});

// ---------- 시나리오 3: 일통(천하를 한 깃발 아래) ----------
// 까닭: 새로 거둔 세력의 수장들이 모인다, 남은 큰 세력들이 연합을 꾸린다, 선포
const wonN = P => { const U = P.unify || {}; return (U.won || []).length + (U.allied || []).length; };
A.defs.push({
  id: 'unify', n: '일통', fam: 'unify', covers: (s, P) => s.st >= 2 || !!P.flags.unified,
  open(P) { const U = P.unify; if (!U || !(U.won || []).length && !(U.allied || []).length || !I().commandOf(P)) return null; return { flag: I().commandOf(P).name, seen: wonN(P) }; },
  watch() { return null; },
  stages: [
    { k: '뜻을 밝히다', chain: 'arc_unify_will',
      cause(P, s) { const n = wonN(P), fresh = n > (s.v.seen || 0); s.v.seen = n; return fresh && (LIFE.unifyPts ? LIFE.unifyPts(P) : 0) >= 3 ? { k: 'world' } : null; } },
    { k: '결전 앞', chain: 'arc_unify_eve',
      cause(P) { const U = P.unify || {}; if (U.coal) return { k: 'foe' }; return (LIFE.unifyPts ? LIFE.unifyPts(P) : 0) >= 6 ? { k: 'foe', cue: '남은 큰 세력들이 사람을 주고받는다는 기별이 왔다. 내 깃발을 두고 의논하는 것이다.' } : null; } },
    { k: '선포', chain: 'arc_unify_crown', cause(P) { return P.flags.unified ? { k: 'world' } : null; } },
  ],
  missOf() { return '무림일통의 맹주'; },
  endOf(P, s) {
    if (s.st >= 2 || P.flags.unified) return P.flags.unified === '천하패업' ? ['천품', '천하를 발아래 둔 자', '천하의 문파와 세가가 내 깃발 앞에 머리를 숙였다.'] : ['천품', '무림일통의 맹주', '강호의 큰 문파들이 모두 한 깃발 아래 섰다.'];
    if (s.st >= 1) return ['극품', '천하의 절반을 쥔 사람', '천하의 절반이 내 깃발을 따랐다. 나머지 절반은 끝내 고개를 숙이지 않았다.'];
    if (s.st >= 0) return ['상품', '패업을 꿈꾼 사람', '천하를 한 깃발 아래 두겠다고 말했다. 그 말은 강호에 오래 남았다.'];
    return null;
  },
});

// ---------- 시나리오 4: 천하제일(당대 최강자의 자리를 다툰다) ----------
// 계기: 사람들 앞에서 이름을 얻은 일(용봉지회·천하제일무림대회 입상, 이름난 문파의 문 앞에서 이긴 비무)
// 단계: 이름(찾아온 칼, 또는 내가 떠난 비무행) → 벽(천하제일무림대회 본선, 체면을 잃은 문파의 고수, 또는 내가 보낸 도전장)
//      → 결전(천하제일로 꼽히는 사람이 나를 부르거나, 내가 결투장을 보낸다) → 후인(내가 꺾은 이의 뒤를 이은 젊은 칼)
// 천하제일인은 현경이다(사용자 규칙). 화경으로 이긴 생은 「천하제일인을 꺾은 사람」으로 남는다
A.champOf = (P, s) => s && s.v.champId != null ? byId(P, s.v.champId) : null;
const champL = s => s.v.champL || '당대의 천하제일인';
// 비무행의 상대: 내 소속이 아닌 이름난 문파의 고수 가운데 나와 겨룰 만한 사람(내 경지에서 한 칸 위까지)
function roadFoe(P) {
  const mine = myFid(P), lo = Math.max(3, P.realm), hi = Math.min(6, P.realm + 1);
  const l = PEOPLE2().filter(p => aliveV(P, p) && p.fid && p.fid !== mine && rAt(P, p) >= lo && rAt(P, p) <= hi && P.year - p.born <= 75 && P.year - p.born >= 20 && ['정', '사'].includes(facT(p.fid)));
  return l.length ? l[Math.floor(P.R() * l.length)] : null;
}
A.defs.push({
  id: 'peak', n: '천하제일', fam: 'tianxia', goal: 2, covers: s => s.st >= 2,
  open(P) {
    const t = Object.values(P.tournaments || {}).filter(x => x.result === '우승' || (x.enteredMain && x.place && x.place <= (x.kind === '천하' ? 32 : 4))).sort((a, b) => b.year - a.year)[0];
    if (t) return { via: 'tour', tk: t.kind, tname: t.name, newsY: t.year, tres: t.result === '우승' ? 1 : 0 };
    const d = P.flags.bigDojo; if (d) return { via: 'dojo', host: d.n, shamed: d.fid, newsY: d.y };
    return null;
  },
  watch() { return null; },
  stages: [
    { k: '이름', chain: 'arc_peak_named',
      cause(P, s) { const d = P.year - s.v.newsY; return d >= 1 && d <= 6 && roll(P, 0.45) ? { k: 'foe' } : null; },
      act(P) { if (P.age < 17 || P.age > 60 || P.flags.leader || P.realm < 3) return null; const p = roadFoe(P); return p ? { n: '비무행을 떠난다', hint: '이름난 문파를 돌며 고수에게 한 수를 청한다', chain: 'arc_peak_road', v: { who: p.id } } : null; } },
    { k: '벽', chain: 'arc_peak_wall',
      // 천하제일무림대회 본선은 이 단계를 대신한다(A.onTour). 그 밖에는 체면을 잃은 문파의 고수가 찾아오거나, 이름을 들은 고수가 지나는 길에 들르거나, 내가 도전장을 보낸다
      cause(P, s) {
        if (s.v.shamed && P.year - (s.v.shameY || s.v.newsY) >= 1 && P.year - (s.v.shameY || s.v.newsY) <= 4) { const p = A.greats(P, { min: 5, fid: s.v.shamed })[0]; if (p) return { k: 'foe', v: { who: p.id, wallWhy: 'shamed' } }; }
        const y = P.year - (s.v.passY || s.since); if (y < 2 || !roll(P, 0.3)) return null;
        const p = A.greats(P, { min: 6, notFid: myFid(P), noMa: noMa(P) }).slice(0, 6); return p.length ? { k: 'foe', v: { who: p[Math.floor(P.R() * p.length)].id, wallWhy: 'heard' } } : null;
      },
      act(P) { if (P.realm < 5) return null; const l = A.greats(P, { min: 6, notFid: myFid(P), noMa: noMa(P) }).slice(0, 6); if (!l.length) return null; const p = l[Math.floor(P.R() * l.length)], t = titleOf(P, p) || p.ep; return { n: `${t ? `「${t}」 ` : ''}${p.name}에게 도전장을 보낸다`, hint: '그 칼이 어디까지인지 보러 간다', v: { who: p.id, wallWhy: 'me' } }; } },
    { k: '결전', chain: 'arc_peak_duel',
      // 대회에서 끝까지 올랐거나 벽 앞에서 이긴 사람을 천하제일로 꼽히는 이가 먼저 부른다. 아니면 내가 결투장을 보낸다
      // 벽 앞에서 졌더라도, 훗날 내가 그 사람과 같은 경지에 올랐다는 말이 돌면 그쪽이 먼저 칼을 보자고 한다
      cause(P, s) {
        if (P.flags.tianxiaWin) return null; const p = A.top(P); if (!p) return null;
        if (s.v.wallWin || s.v.tourTop) return { k: 'foe', cue: '이름난 고수의 사람이 고을마다 내 거처를 묻고 다닌다는 말이 들렸다.', v: { who: p.id, duelWhy: 'called' } };
        if (s.v.brkY == null) { if (P.realm >= Math.max(6, rAt(P, p))) s.v.brkY = P.year; return null; }
        return P.year > s.v.brkY && roll(P, 0.5) ? { k: 'foe', cue: '내가 벽을 넘었다는 말이 강호에 돌았다.', v: { who: p.id, duelWhy: 'called', brk: 1 } } : null; },
      act(P) { if (P.realm < 6 || P.flags.tianxiaWin) return null; const p = A.top(P), t = p && (titleOf(P, p) || p.ep); return { n: p ? `${t ? `「${t}」 ` : ''}${p.name}에게 결투장을 보낸다` : '당대의 천하제일인에게 결투장을 보낸다', hint: '천하제일의 이름을 두고 겨룬다', v: { who: p ? p.id : null, duelWhy: 'me' } }; } },
    { k: '후인', chain: 'arc_peak_heir',
      cause(P, s) { return P.flags.tianxiaWin && P.year - (s.v.winY || P.year) >= 6 && roll(P, 0.35) ? { k: 'foe' } : null; } },
  ],
  missOf(P, s) { return s.st >= 2 ? null : '천하제일인'; },
  endOf(P, s) {
    const top = (P.peak || 0) >= 7, k = s.end || s.v.res, J = I().J;
    // 결말 글은 그 생이 밟은 길을 말한다: 이름을 얻은 자리, 꺾은 사람, 훗날 찾아온 젊은 칼
    const from = s.v.via === 'tour' && s.v.tname ? `${s.v.tname}에서 처음 이름을 얻었다. ` : s.v.via === 'dojo' && s.v.host ? `${s.v.host}의 문 앞에서 처음 이름을 얻었다. ` : '';
    const won = s.v.champL ? `${J(s.v.champL, '을를')} 꺾고 천하제일인이 되었다.` : '천하제일인이 되었다.';
    const yg = s.v.nm_young ? `젊은 칼 ${s.v.nm_young}` : '젊은 칼';
    const E = {
      keep: top ? ['천품', '천하제일 전설', `${from}${won} 훗날 찾아온 ${yg}까지 꺾었다. 그 이름은 끝내 내려오지 않았다.`] : ['극품', '꺾이지 않은 고수', `${from}${won} 훗날 찾아온 ${yg}까지 꺾었다.`],
      pass: ['극품', '천하제일을 물려준 사람', `${from}${won} 훗날 찾아온 ${yg}에게 그 이름을 넘겼다.`],
      teach: ['극품', '후인에게 길을 연 천하제일인', `${from}${won} 훗날 찾아온 ${yg}에게 겨루는 대신 길을 일러 주었다.`],
    };
    if (s.st >= 3 && E[k]) return E[k];
    if (s.st >= 2) return top ? ['극품', '천하제일인', `${from}${won}`] : ['극품', '천하제일인을 꺾은 사람', `${from}${J(champL(s), '을를')} 꺾었다. 강호는 그날의 결투를 오래 이야기했다.`];
    if (s.st >= 1 && s.fails) return ['상품', '천하제일에 도전한 사람', `${from}${champL(s)}에게 결투를 청했으나 넘지 못했다.`];
    if (s.st >= 1 && s.v.tourY && !s.v.champId) return ['상품', '천하제일의 벽을 본 사람', `${s.v.tname || '천하제일무림대회'} 본선에서 천하의 고수들과 칼을 섞었다. 그 위의 자리에는 끝내 오르지 못했다.`];
    if (s.st >= 1) return ['상품', '천하제일의 벽을 본 사람', `${from}${champL(s)}의 칼을 가까이서 보았다. 그 벽은 끝내 넘지 못했다.`];
    if (s.st >= 0) return ['상품', '강호의 고수로 손꼽힌 사람', `${from}강호가 손꼽는 고수의 반열에 이름이 올랐다.`];
    return null;
  },
});
// 대회가 끝날 때(src/engine/combat/tournaments.js): 천하제일무림대회 본선은 이 시나리오의 「벽」이 된다. 계기가 아직 없던 생은 여기서 연다
A.onTour = function (P, t) {
  if (!t || !t.enteredMain || t.kind !== '천하' || !P.alive) return;
  const R = P.arcs || (P.arcs = {}); let s = R.peak;
  if (!s || s.void) { s = R.peak = { st: -1, since: P.year, v: { via: 'tour', tk: t.kind, tname: t.name, newsY: t.year, tres: t.result === '우승' ? 1 : 0 }, cue: null }; cnt(A.stats.open, 'peak'); }
  if (s.end || s.done || s.st >= 1) return;
  s.st = 1; s.v.tourY = P.year; s.v.tname = t.name; s.v.passY = P.year; s.v.tourTop = t.result === '우승' || (t.place && t.place <= 2) ? 1 : 0; s.failY = null; s.cue = null;
  s.at = { age: P.age, place: P.place, fid: P.member ? P.member.fid : null, kind: P.member ? P.member.kind : null, wealth: P.wealth };
  cnt(A.stats.pass, 'peak:벽:tour');
};

// ---------- 시나리오 5: 복수(피로 진 빚) ----------
// 계기: 식구를 앗아 간 밤, 앞사람이 물려준 원수, 「복수귀」가 된 사람의 원수, 사문을 무너뜨린 싸움, 스승을 앗아 간 싸움
// 단계: 단서(내가 수소문하거나, 원수의 이름이 세상 소식에 오른다) → 그림자(뒤를 캐는 줄 안 원수 쪽이 먼저 온다, 또는 내가 뒤를 밟는다)
//      → 결착(내가 찾아가거나, 늙은 원수가 먼저 매듭을 짓자고 부른다) → 대물림(그날 문간의 아이가 자라서 온다)
const isFoe = b => b && b.alive !== false && !b.gone && (b.rels || []).includes('원수');
A.foeOf = (P, s) => s ? byId(P, s.v.foeId) : null;
// 올해나 지난해 세계 사건이 내 소속을 무너뜨렸으면 그 싸움을 이끈 쪽이 원수다. 스승이 그 싸움에서 죽었어도 같다
function warFoe(P) {
  const X = W2(P); if (!X || !X.fired) return null;
  const fid = myFid(P), mas = (I().relPeople(P, ['스승']) || []).find(b => b.v2id && X.people[b.v2id] && X.people[b.v2id].diedY >= P.year - 1);
  for (const f of X.fired) {
    if (f.y < P.year - 1) continue; const e = bigOf(f.id); if (!e) continue;
    const hitSect = fid && e.state && ['멸문', '준멸문'].includes(e.state[fid]);
    const hitMas = mas && X.people[mas.v2id].cause === e.id;
    if (!hitSect && !hitMas) continue;
    const side = hitSect ? fid : mas.fid;
    const enemy = e.war ? (e.war[0] === side ? e.war[1] : e.war[0]) : Object.values(e.owner || {}).find(x => x !== side);
    if (!enemy) continue;
    return { why: hitSect ? 'sect' : 'master', ev: e.id, enemy, mas: hitMas ? mas.name : null };
  }
  return null;
}
function foeFromWar(P, w) {
  const i = I(), X = W2(P), seat = X.seat && X.seat[w.enemy], hp = seat && V().BY_ID ? V().BY_ID[seat.pid] : null;
  const p = A.greats(P, { min: 4, fid: w.enemy, maxAge: 80 }).find(q => q !== hp) || (hp && aliveV(P, hp) ? hp : null);
  let n = p ? A.npcOf(P, p, '원수') : null;
  if (!n) { const f = LIFE.facDef(w.enemy); n = i.makeNpc(P, `${f ? f.n : '적진'}의 원정대장`, [1, 2]); if (f) { n.org = f.n; n.fid = f.id; } i.meet(P, n, '원수'); }
  n.bond = Math.min(n.bond || 0, -40);
  return n;
}
A.defs.push({
  id: 'feud', n: '복수', fam: 'feud', goal: 2, covers: () => true,
  open(P) {
    if (P.age < 16) return null;
    const B = P.bonds || []; let n = null, why = null, v = {};
    if (P.flags.familyFoe != null) { n = B.find(b => b.id === P.flags.familyFoe); why = 'family'; }
    if (!isFoe(n)) { n = B.find(b => isFoe(b) && b.heirFoe); why = 'heir'; }
    if (!isFoe(n)) { const w = warFoe(P); if (w) { n = foeFromWar(P, w); why = w.why; v = { ev: w.ev, mas: w.mas, enemy: (LIFE.facDef(w.enemy) || {}).n || '' }; } }
    if (!isFoe(n) && I().hasTrait(P, '복수귀')) { n = B.filter(isFoe).sort((a, b) => (a.bond || 0) - (b.bond || 0))[0]; why = 'grudge'; }
    if (!isFoe(n)) return null;
    return Object.assign({ foeId: n.id, foe: n.name, why, named: n.v2id ? 1 : 0 }, v);
  },
  // 원수가 장면 전에 죽거나(내 손이면 갚은 것), 원수 사이가 풀리면 닫힌다
  watch(P, s) {
    if (s.st >= 2) return null;
    const n = A.foeOf(P, s);
    if (!n || n.alive === false || n.gone) return n && n.killedBy === 'me' ? 'slain' : 'gone';
    if (!(n.rels || []).includes('원수')) return 'healed';
    return null;
  },
  stages: [
    { k: '단서', chain: 'arc_feud_trail',
      cause(P, s) { if (P.year <= s.since) return null; if (s.v.named) return roll(P, 0.3) ? { k: 'world' } : null; return P.year - s.since >= 2 && roll(P, 0.15) ? { k: 'world', v: { met: 1 } } : null; }, // 이름난 원수는 세상 소식에 이름이 오르고, 이름 없는 원수는 길에서 그 얼굴을 다시 본다
      act(P, s) { const cost = 20; if (P.wealth < cost) return null; return { n: `${s.v.foe}의 행방을 수소문한다`, hint: '하오문과 개방에 은자를 쥐여 준다', pay(P2, s2) { P2.wealth -= cost; s2.v.askY = P2.year; } }; } },
    { k: '그림자', chain: 'arc_feud_shadow',
      cause(P, s) { // 수소문한 은자는 저쪽 귀에도 닿는다. 그냥 알게 된 일이라도 몇 해 안에 저쪽이 먼저 나를 찾는다
        if (s.v.askY != null) return P.year > s.v.askY ? { k: 'foe', cue: '하오문 사람이 귀띔했다. {foe} 쪽에서도 누가 제 뒤를 캐는지 캐묻고 다닌다고.' } : null;
        return P.year > (s.v.passY || s.since) && roll(P, 0.4) ? { k: 'foe', cue: '{foe} 쪽 사람이 내 이름을 묻고 다닌다는 말이 들렸다.' } : null; },
      act(P, s) { return { n: `${s.v.foe}의 뒤를 밟는다`, hint: '드나드는 길과 곁에 둔 사람을 알아낸다', v: { rush: 1 } }; } },
    { k: '결착', chain: 'arc_feud_end',
      cause(P, s) { // 늙은 원수는 제 손으로 매듭짓고 가려 하고, 뒤를 밟힌 원수는 결투장을 보낸다
        const n = A.foeOf(P, s); if (n && (n.age || 40) >= 66) return { k: 'foe', cue: '{foe}의 사람이 내 거처를 다녀갔다는 말을 들었다. 칼을 들고 온 것은 아니라고 했다.', v: { called: 1 } };
        return n && P.year - (s.v.passY || s.since) >= 2 && roll(P, 0.35) ? { k: 'foe', cue: '{foe}의 사람이 내 거처 근처를 맴돈다는 말이 들렸다.', v: { called: 2 } } : null; },
      act(P, s) { return (P.hurt || 0) < 2 ? { n: `${s.v.foe}의 거처로 찾아간다`, hint: '오래 품은 일을 끝내러 간다' } : null; } },
    { k: '대물림', chain: 'arc_feud_cycle',
      cause(P, s) { const c = byId(P, s.v.childId); return alive(c) && (s.v.kidAge || 10) + P.year - (s.v.endY || P.year) >= 18 && roll(P, 0.4) ? { k: 'foe' } : null; } },
  ],
  missOf(P, s) { return s.st >= 2 || ['forgive', 'healed', 'slain', 'slay'].includes(s.end) ? null : '원수를 갚은 사람'; },
  endOf(P, s) {
    const n = s.v.foe, J = I().J, k = s.end || s.v.res;
    // 원수를 그 까닭과 함께 부른다(식구를 앗아 간 아무개). 결말 글만 읽어도 무슨 원한이었는지 알 수 있게
    const fo = { family: `식구를 앗아 간 ${n}`, heir: `윗대에서 물려받은 원수 ${n}`, sect: `사문을 무너뜨린 싸움을 이끈 ${n}`, master: `${s.v.mas ? s.v.mas + ' 사부' : '사부'}를 죽게 한 싸움을 이끈 ${n}` }[s.v.why] || n;
    const ch = s.v.nm_child || '그 자식';
    const E = {
      forgive: [s.st >= 1 ? '상품' : '중품', '원한을 내려놓은 사람', `${fo}에게 향하던 칼을 스스로 거두었다.`],
      healed: ['중품', '원한을 내려놓은 사람', `${J(fo, '과와')}의 원한이 다른 길로 풀렸다.`],
      gone: ['중품', '원수를 잃은 사람', `${fo}에게 갚을 날을 기다렸으나 그가 먼저 세상을 떠났다.`],
      slain: ['중품', '원수를 갚은 사람', `${J(fo, '을를')} 끝내 내 손으로 베었다.`],
      beaten: ['하품', '원수에게 진 사람', `${J(fo, '과와')} 마주 섰으나 끝내 넘지 못했다.`],
      slay: ['중품', '원수를 갚은 사람', `${J(fo, '을를')} 베어 오래 품은 원한을 갚았다.${s.v.kid ? ' 그날 문간에서 지켜보던 아이의 눈은 오래 잊히지 않았다.' : ''}`],
      massacre: ['중품', '피로 원한을 씻은 사람', `${J(fo, '을를')} 베고 그 집안의 칼까지 모두 꺾었다. 원한은 갚았으나 사람들은 그날 일을 다르게 기억했다.`],
      cripple: ['상품', '원수의 무공을 거둔 사람', `${fo}의 무공을 거두고 목숨은 남겨 두었다.`],
      spare: ['상품', '원수를 살려 보낸 사람', `${J(fo, '을를')} 꺾고도 칼을 거두었다.`],
      break: ['상품', '원한의 사슬을 끊은 사람', `${J(fo, '을를')} 벤 뒤, 자라서 칼을 들고 찾아온 ${J(ch, '과와')} 마주 섰다. 그날 그 원한을 내 대에서 끝냈다.`],
      chain: ['중품', '피로 피를 씻은 사람', `${J(fo, '을를')} 베고, 훗날 찾아온 ${ch}까지 베었다.`],
    };
    if (k && E[k]) return E[k];
    if (s.st >= 0) return ['하품', '원한을 품고 간 사람', `${J(fo, '을를')} 끝내 마주하지 못하고 생을 마쳤다.`];
    return null;
  },
});

// ---------- 시나리오 6: 마두(강호가 두려워한 이름) ----------
// 계기는 악명의 문턱이 아니라 일이다: 진범이 따로 있는 누명, 복수 끝의 도륙, 이지를 잃고 날뛴 일(광마), 무림맹이 이미 내린 공적
// 단계: 별호(소문이 돈다) → 추살령(무림맹 장로 회의가 공적을 선포하고, 정파의 이름난 고수가 추살대를 이끈다)
//      → 결판(누명이면 진범을 쫓는다. 아니면 무림맹의 토벌대가 온다)
// 마교 교도는 교의 길(src/engine/cultivation/cult.js)을 따른다
A.defs.push({
  id: 'demon', n: '마두', fam: 'infamy', goal: 2, covers: s => s.st >= 0,
  open(P) {
    if (LIFE.CULT && LIFE.CULT.cultOf && LIFE.CULT.cultOf(P)) return null;
    const fr = P.flags.framed; if (fr && !fr.cleared) return { via: 'framed', culpritId: fr.id, culprit: fr.n, dead: fr.dead, y: fr.y };
    const m = P.flags.massacre; if (m) return { via: 'massacre', house: m.n, y: m.y };
    if (P.flags.gwangma) return { via: 'mad', y: P.year };
    if (P.flags.gongjeok) return { via: 'outlaw', y: P.flags.gongjeok };
    return null;
  },
  watch(P, s) {
    if (s.st >= 1 && s.st < 2 && !P.flags.gongjeok && P.flags.pardoned) return 'pardoned';
    if (s.v.via === 'framed' && P.flags.framed && P.flags.framed.cleared && s.st < 2) return 'cleared';
    return null;
  },
  stages: [
    { k: '별호', chain: 'arc_demon_name', cause(P, s) { return P.year > s.v.y ? { k: 'world' } : null; } },
    { k: '추살령', chain: 'arc_demon_hunt',
      cause(P, s) {
        if (P.flags.gongjeok) return P.year > P.flags.gongjeok || s.v.decl ? { k: 'world' } : null;
        if (P.year - (s.v.nameY || s.v.y) < 1) return null;
        const cue = { framed: '내 초식 자국이 찍힌 시신이 또 나왔다는 소문이 돌았다. 무림맹이 장로 회의를 연다고 했다.', massacre: '{house}의 남은 사람들이 무림맹에 피 묻은 탄원을 올렸다고 한다. 장로 회의가 열린다는 말이 돌았다.', mad: '그날 내 손에 쓰러진 사람들의 사문이 무림맹에 모였다고 한다. 장로 회의가 열린다는 말이 돌았다.' }[s.v.via] || '무림맹에서 장로 회의가 열린다는 말이 돌았다. 안건에 내 이름이 올랐다고 했다.';
        return { k: 'world', cue, v: { decl: 1 }, go(P2) { A.declare(P2, s.v.via === 'framed' ? 'exposed' : 'infamy'); if (s.v.via === 'framed') P2.flags.gjFramed = 0; /* 진범을 쫓는 길은 이 시나리오가 맡는다(src/engine/organizations/society.js의 일반 누명 길과 겹치지 않게) */ } };
      } },
    { k: '결판', chain: 'arc_demon_siege', alt: ['arc_demon_truth'],
      cause(P, s) {
        if (s.v.via === 'framed') { const c = byId(P, s.v.culpritId); return alive(c) && P.year - (s.v.huntY || P.year) >= 2 && roll(P, 0.4) ? { k: 'foe', chain: 'arc_demon_truth', v: { trail: 1 } } : null; } // 진범이 또 일을 저지르며 흔적을 남긴다
        return P.flags.gongjeok && P.year - (s.v.huntY || P.year) >= 1 ? { k: 'world', cue: '고을마다 내 얼굴이 그려진 방이 붙었다. 낯선 무인들이 근처 객잔에 모여든다.' } : null;
      },
      act(P, s) { if (s.v.via !== 'framed') return null; const c = byId(P, s.v.culpritId); return alive(c) ? { n: `진범 ${c.name}의 뒤를 쫓는다`, hint: '누명을 벗길 증좌를 찾는다', chain: 'arc_demon_truth' } : null; } },
  ],
  missOf() { return null; },
  endOf(P, s) {
    const k = s.end || s.v.res, J = I().J;
    // 무엇으로 마두가 되었는지, 누가 쫓아왔는지를 결말 글에 남긴다
    const from = { framed: s.v.dead ? `${s.v.dead}의 죽음을 뒤집어쓰고 ` : '누명을 쓰고 ', massacre: s.v.house ? `${J(s.v.house, '을를')} 피로 씻은 밤 뒤로 ` : '', mad: '이지를 잃고 날뛴 일 뒤로 ' }[s.v.via] || '';
    const elder = s.v.nm_elder ? `${J(s.v.nm_elder, '이가')} 이끈 ` : '무림맹의 ';
    const E = {
      repent: ['상품', '칼을 내려놓은 마두', '악명이 가장 높던 때 스스로 칼을 꺾었다. 남은 날은 지은 죄를 갚으며 살았다.'],
      surrender: ['상품', '스스로 벌을 받은 마두', `${from}무림공적이 되었다. ${s.v.nm_elder ? elder : ''}토벌대 앞에 칼을 내려놓고 무림맹의 벌을 받았다.`],
      pardoned: ['상품', '공적의 이름을 벗은 사람', `${from}무림공적이 되었으나 끝내 그 이름을 벗었다.`],
      cleared: ['상품', '누명을 벗은 사람', `${s.v.culprit || '진범'}의 죄를 뒤집어쓰고 무림공적이 되었으나, 진범을 무림맹 앞에 세워 그 이름을 벗었다.`],
      truthKill: ['중품', '진범을 벤 공적', `내게 누명을 씌운 ${J(s.v.culprit || '진범', '을를')} 베었다. 산 증인이 사라져 공적의 이름은 끝내 벗지 못했다.`],
      unbowed: ['극품', '토벌대를 꺾은 마두', `${from}무림공적이 되었다. ${elder}토벌대가 에워싼 밤, 그 포위를 칼로 무너뜨렸다. 그 뒤로 나를 치러 오는 깃발은 없었다.`],
      flee: ['상품', '끝내 잡히지 않은 마두', `${from}무림공적이 되었다. ${elder}토벌대가 에워쌌으나 포위를 뚫고 사라졌다. 추살령은 끝내 나를 잡지 못했다.`],
    };
    if (k && E[k]) return E[k];
    if (s.st >= 1 && s.v.siegeY === P.year && ['combat', 'poison'].includes(P.causeKind)) return ['상품', '토벌대에 쓰러진 마두', '무림맹의 토벌대가 에워싼 밤에 쓰러졌다.'];
    if (s.st >= 1 && s.v.via === 'framed') return ['상품', '누명을 쓴 공적', `${s.v.culprit || '진범'}의 죄를 뒤집어쓴 채 무림공적으로 살았다.`];
    if (s.st >= 1) return ['상품', '무림공적', `${from}무림맹이 추살령을 내린 이름으로 살았다.${s.v.nm_lead ? ` ${s.v.nm_lead}의 추살대도 그 이름을 거두지 못했다.` : ''}`];
    if (s.st >= 0) return ['중품', '마두라 불린 사람', P.epithet ? `별호 「${P.epithet}」만 들어도 사람들이 문을 걸어 잠갔다.` : '내 이름만 들어도 사람들이 문을 걸어 잠갔다.'];
    return null;
  },
});

// ---------- 시나리오 7: 은거(칼을 걸어 둔 뒤) ----------
// 계기: 금분세수, 또는 제자나 자식을 잃고 산으로 든 일. 까닭 없이 숨은 생은 열지 않는다
// 단계: 찾아온 사람(금분세수 날의 옛 원수, 또는 옛사람) → 전인(산에서 만난 아이를 시험한다) → 다시 칼을(옛 사형제가 전쟁이나 사문의 난리를 들고 온다)
const hermitNow = P => !!(P.flags.retired || P.flags.quiet || P.flags.hidden);
function hermitTrouble(P, s) {
  const X = W2(P), F = P.world && P.world.F, fid = s.v.fid;
  const bad = st => ['멸문', '준멸문', '봉문'].includes(st), was = X && X.stateLog && X.stateLog[s.since] ? X.stateLog[s.since][fid] : '정상';
  if (fid && X && X.state && bad(X.state[fid]) && !bad(was)) return 'sect'; // 산에 든 뒤에 사문이 무너졌다
  if (fid && F && F[fid] && F[fid].war && F[fid].war.since >= s.since) return 'war';
  return null;
}
A.defs.push({
  id: 'hermit', n: '은거', fam: 'hermit', covers: () => true,
  open(P) {
    if (!hermitNow(P) || (P.peak || 0) < 3 || P.age < 40) return null;
    const fid = myFid(P);
    if (P.flags.retired) return { since: P.year, via: 'gold', fid };
    const lost = (P.bonds || []).find(b => b.alive === false && b.died != null && b.died >= P.year - 3 && (b.rels || []).some(r => r === '제자' || r === '자식'));
    return lost ? { since: P.year, via: 'loss', lost: lost.name, fid } : null;
  },
  watch(P) { return hermitNow(P) ? null : 'return'; },
  stages: [
    { k: '찾아온 사람', chain: 'arc_hermit_visit',
      // 금분세수 날 장면은 날만 받아 둔 생(src/engine/life.js goldWait)에만 연다. 사건 글이 이미 대야 의식을 치렀으면 그날을 다시 쓰지 않고 다음 단계로 넘어간다(원장 L-A259)
      cause(P, s) { if (s.v.via === 'gold' && !P.flags.goldWait) { s.st = 0; return null; } return s.v.via === 'gold' ? (P.year - s.v.since <= 2 ? { k: 'world' } : null) : P.year > s.v.since ? { k: 'foe' } : null; } },
    { k: '전인', chain: 'arc_hermit_heir', cause(P, s) { return P.year > (s.v.passY || s.v.since) && roll(P, 0.4) ? { k: 'world' } : null; } },
    { k: '다시 칼을', chain: 'arc_hermit_call', cause(P, s) { const t = hermitTrouble(P, s); return t ? { k: 'world', v: { trouble: t } } : null; } },
  ],
  missOf() { return null; },
  endOf(P, s) {
    const k = s.end || s.v.res, J = I().J;
    if (s.end === 'return') return ['중품', '다시 강호로 나선 사람', s.v.via === 'loss' && s.v.lost ? `${J(s.v.lost, '을를')} 잃고 칼을 걸었으나, 다시 강호로 나섰다.` : '사람들 앞에서 손을 씻었으나, 다시 강호로 나섰다.'];
    const kid = s.v.nm_kid ? `산에서 만난 아이 ${s.v.nm_kid}` : '산에서 만난 아이';
    const heir = { heir: `${kid}에게 평생의 무공을 물려주었다`, cave: '평생의 무공을 글로 적어 아무도 모르는 곳에 남겼다', none: '평생 익힌 무공은 아무에게도 남기지 않았다' }[s.v.res];
    if (s.st >= 2) return s.v.drew ? ['상품', '다시 칼을 든 은자', `칼을 걸어 둔 몸으로 ${s.v.trouble === 'war' ? '사문의 전쟁에' : '무너지는 사문을 위해'} 다시 칼을 들었다.${heir ? ' ' + heir + '.' : ''}`] : ['중품', '끝내 칼을 들지 않은 사람', `${s.v.nm_bro ? J('옛 사형제 ' + s.v.nm_bro, '이가') : '옛 사형제가'} 찾아와 사문의 난리를 전했으나 걸어 둔 칼을 내리지 않았다.${heir ? ' ' + heir + '.' : ''}`];
    if (s.st >= 1 && k === 'heir') return ['상품', '전인을 남긴 고수', `칼을 걸어 둔 뒤 만난 ${s.v.nm_kid ? '아이 ' + s.v.nm_kid : '아이'}에게 평생의 무공을 물려주었다.`];
    if (s.st >= 1 && k === 'cave') return ['상품', '비급을 남긴 고수', '평생의 무공을 글로 적어 아무도 모르는 곳에 남겼다. 언젠가 인연 있는 사람이 찾을 것이다.'];
    if (s.st >= 1) return ['중품', '흔적 없이 사라진 고수', '평생 익힌 무공을 아무에게도 남기지 않고 떠났다.'];
    if (s.st >= 0 && s.v.drewGold) return ['중품', '피로 손을 씻은 고수', `금분세수하는 날 찾아온 ${J(s.v.nm_vis ? '옛 원수 ' + s.v.nm_vis : '옛 원수', '을를')} 그 자리에서 베었다. 그날 손을 씻었다고 믿는 사람은 몇 없었다.`];
    if (s.st >= 0) return s.v.via === 'gold' ? ['중품', '금분세수한 고수', `사람들 앞에서 손을 씻고 칼을 걸었다. 그날 찾아온 ${s.v.nm_vis ? J(s.v.nm_vis, '이가') : '옛일이'} 그 뜻을 꺾지 못했다.`] : ['중품', '강호를 떠난 고수', `${s.v.lost ? J(s.v.lost, '을를') + ' 잃고 ' : ''}칼을 걸어 두었다. 찾아온 옛사람도 그 뜻을 꺾지 못했다.`];
    return null;
  },
});
A.byId = id => A.defs.find(d => d.id === id);

// ---------- 해마다(구월) ----------
const fill = (P, s, t) => String(t).replace(/\{(\w+)\}/g, (m, k) => s.v[k] != null ? s.v[k] : m);
const PRI = { world: 0, foe: 1, me: 2 };
A.year = function* (P) {
  if (P.chain || P.closed || P.jail || P.captivity || P.age < 16 || !LIFE.C) return;
  const i = I(), R = P.arcs || (P.arcs = {});
  for (const d of A.defs) if (!R[d.id] || R[d.id].void) { const v = d.open(P); if (v) { R[d.id] = { st: -1, since: P.year, v, cue: null }; cnt(A.stats.open, d.id); } }
  const cand = [];
  for (const d of A.defs) {
    const s = R[d.id]; if (!s || s.end || s.done) continue;
    const w = d.watch(P, s); if (w) { A.close(P, d.id, w); continue; }
    if (s.fin) { s.done = true; continue; }
    const k = s.st + 1, stg = d.stages[k]; if (!stg) { s.done = true; continue; }
    if (s.failY != null && P.year - s.failY < 2) continue; // 넘어진 자리는 두 해 뒤에 다시 온다
    const c = stg.cause ? stg.cause(P, s) : null; if (!c) continue;
    if (c.cue && !(s.cue && s.cue.st === k && s.cue.y < P.year)) { // 까닭이 처음 보인 해: 기척 한 줄만
      if (!(s.cue && s.cue.st === k)) { s.cue = { st: k, y: P.year }; i.say(P, fill(P, s, c.cue), 'muted', P.month); }
      continue;
    }
    cand.push({ d, k, c });
  }
  cand.sort((a, b) => PRI[a.c.k] - PRI[b.c.k]);
  if (cand[0]) A.begin(P, cand[0].d.id, cand[0].k, cand[0].c); // 한 해에 시나리오 장면은 하나까지. 장면은 이 달의 연계 이야기 차례에 돈다
};
A.begin = function (P, id, k, c) {
  const d = A.byId(id), s = P.arcs && P.arcs[id], stg = d && d.stages[k]; if (!s || !stg) return false;
  if (!LIFE.C.start(P, c.chain || stg.chain, Object.assign({ arcId: id, arcSt: k, cause: c.k }, c.v || {}))) return false;
  if (c.go) c.go(P, s); // 장면이 열리며 세계에 남는 일(무림맹의 공적 선포 등)
  s.cue = null; cnt(A.stats.start, `${id}:${stg.k}:${c.k}`);
  return true;
};
// 내가 먼저 시작하는 일(상시 행동): 다음 단계에 act가 있는 시나리오마다 하나. 이번 달 할 일 판의 「나」 칸에 오른다(src/engine/life.js opportunity)
A.offers = function (P) {
  if (P.chain || P.captivity || P.jail || P.closed || !LIFE.C || (P.hurt || 0) >= 2 || P.age < 16) return [];
  const out = [], R = P.arcs || {};
  for (const d of A.defs) {
    const s = R[d.id]; if (!s || s.end || s.done || s.fin || s.void) continue;
    const k = s.st + 1, stg = d.stages[k]; if (!stg || !stg.act) continue;
    if (s.failY != null && P.year - s.failY < 2) continue;
    if ((P.actUsed || {})['arc_' + d.id] >= P.year - 1) continue; // 한 해 걸러 한 번
    if (d.watch(P, s)) continue;
    const a = stg.act(P, s); if (!a) continue;
    out.push({ n: fill(P, s, a.n), hint: fill(P, s, a.hint || ''), arc: d.id, go: function* () {
      (P.actUsed = P.actUsed || {})['arc_' + d.id] = P.year;
      if (a.pay) a.pay(P, s);
      A.begin(P, d.id, k, Object.assign({ k: 'me' }, a));
    } });
  }
  return out;
};
// 장면이 끝날 때(src/engine/events/chain.js D.onEnd): S.v.arcOk면 단계를 넘고, S.v.arcEnd면 그 까닭으로 닫고, 아니면 실패로 적어 두 해 뒤 다시 온다
A.stageDone = function (P, S) {
  const id = S.v.arcId, s = P.arcs && P.arcs[id], d = A.byId(id); if (!s || !d) return;
  for (const k of ['style', 'ready', 'loyal', 'will', 'rush', 'drew', 'mercy', 'res', 'champId', 'champ', 'champEp', 'champL', 'wallY', 'wallWin', 'winY', 'childId', 'kidAge', 'endY', 'siegeY', 'foster', 'huntY', 'nameY', 'trouble', 'kid', 'decl', 'shamed', 'shameY', 'drewGold', 'met']) if (S.v[k] != null) s.v[k] = S.v[k]; // 다음 단계 장면과 결말이 읽는 값
  if (S.n && S.n.rival) s.v.rival = S.n.rival;
  // 결말 글이 그 생의 이야기를 말하도록 장면에 나온 사람의 이름을 남긴다(찾아온 젊은 칼, 전인으로 삼은 아이, 추살대를 이끈 고수 …)
  for (const k of ['young', 'child', 'vis', 'lead', 'elder', 'bro', 'kid']) if (S.n && S.n[k] && S.n[k].name) s.v['nm_' + k] = ['lead', 'elder'].includes(k) ? A.label(P, S.n[k]) : S.n[k].name;
  s.at = { age: P.age, place: P.place, fid: P.member ? P.member.fid : null, kind: P.member ? P.member.kind : null, wealth: P.wealth }; // 회상 웹툰(src/ui/recap.js)이 이 시나리오의 마지막 장면을 그때의 나이·곳으로 그린다
  if (S.v.arcEnd) { A.close(P, id, S.v.arcEnd, true); return; }
  if (S.v.arcOk) {
    s.st = Math.max(s.st, S.v.arcSt); s.failY = null; s.passY = P.year; s.v.passY = P.year; cnt(A.stats.pass, id + ':' + d.stages[s.st].k);
    if (s.st >= d.stages.length - 1 || S.v.arcStop) { s.done = true; s.fin = true; if (S.v.arcFinal) s.end = S.v.arcFinal; } // arcStop: 이 단계에서 길이 끝난다(살려 보낸 원수에게는 대물림이 없다)
    return;
  }
  s.fails = (s.fails || 0) + 1; s.failY = P.year; cnt(A.stats.fail, id + ':' + d.stages[s.st + 1].k);
  if (s.fails >= 3) s.done = true; // 같은 자리에서 세 번 넘어지면 그 자리에서 멈춘다
};
A.close = function (P, id, why, scene) { const s = P.arcs && P.arcs[id]; if (!s || s.end) return; if (!scene && s.st < 0 && !s.fails) { s.void = true; s.done = true; return; } s.end = why; s.endY = P.year; s.done = true; cnt(A.stats.end, id + ':' + why); }; // 장면 한 번 없이 닫히는 길은 결말을 남기지 않는다

// ---------- 결말 ----------
// 열린 시나리오마다 결말 하나. reached: 마지막 단계까지 갔는가, near: 마지막 문턱 앞에서 멈췄는가
A.endings = function (P) {
  const out = [];
  for (const d of A.defs) {
    const s = P.arcs && P.arcs[d.id]; if (!s || s.void) continue;
    const e = d.endOf(P, s); if (!e) continue;
    const last = d.stages.length - 1, goal = d.goal != null ? d.goal : last, reached = s.st >= goal || !!s.fin || (d.id === 'unify' && !!P.flags.unified);
    out.push({ id: d.id, arc: d.n, g: e[0], n: e[1], t: LIFE.numFix ? LIFE.numFix(e[2]) : e[2], st: s.st, stage: s.end && !s.fin && s.st + 1 <= last ? d.stages[s.st + 1].k : s.st >= 0 ? d.stages[s.st].k : null, /* 닫힌 시나리오는 넘어진 단계, 아니면 마지막으로 넘은 단계 */ reached, near: !reached && s.st >= goal - 1, end: s.end || null, at: s.at || null, fam: d.fam, covers: !!(d.covers && d.covers(s, P)),
      miss: !reached && s.st >= 0 && !['decline', 'left'].includes(s.end) && d.missOf ? d.missOf(P, s) : null }); // 닿지 못한 결말: 끝내 앉지 못한 자리(생이 끝난 뒤에만 보인다)
  }
  return out;
};
// 시작할 때 이미 수장이거나 세력이 있는 생(대를 이어 사는 생)은 그 자리에서 연다
A.onFound = function (P) {
  const s = P.arcs && P.arcs.seat;
  if (s && !s.end && s.st < 2) A.close(P, 'seat', 'left');
};
// 장문 시나리오가 그 문파의 꼭대기 자리를 맡는가(src/engine/life.js promote가 해마다 굴리던 4% 길을 막는다)
A.ownsTop = function (P, f) { return !!f && SEAT_LAD.has(f.lad) && !(f.lad === 'clan' && !blood(P)); };
})(typeof window !== 'undefined' ? window : globalThis);
