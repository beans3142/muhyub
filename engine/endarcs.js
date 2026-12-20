// 33단계(docs/p33-endings.md): 결말 시나리오. 큰 결말(대문파의 주인, 개파조사, 천하일통)은 주사위 한 번이 아니라 단계를 밟아 닿는다.
// 시나리오 하나 = 계기(open) + 단계(stages: 문턱 near와 장면 chain) + 결말(endOf). 장면은 연계 이야기(engine/chain.js, data/arcbook.js)를 그대로 쓴다.
// 해마다 구월에 한 번 훑는다. 문턱이 다 찬 단계는 찬 해가 길수록 장면이 뜰 확률이 오르고, 반쯤 찬 단계는 지금 들리는 기척만 한 줄 남긴다(앞일을 알려 주지 않는다).
// 상태: P.arcs[id] = { st(넘은 마지막 단계, -1은 열리기만 함), ripe(문턱이 찬 해 수), failY, fails, end(닫힌 까닭), v(값), hint(기척을 남긴 단계) }
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const A = LIFE.ARC = { defs: [], stats: { open: {}, start: {}, pass: {}, fail: {}, end: {} } };
const cnt = (o, k) => { o[k] = (o[k] || 0) + 1; };
const clamp01 = v => Math.max(0, Math.min(1, v));
const avg = a => a.reduce((s, x) => s + clamp01(x), 0) / a.length;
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

// ---------- 시나리오 1: 장문(남의 문파를 잇는다) ----------
A.defs.push({
  id: 'seat', n: '장문', fam: 'seat', goal: 2, covers: s => s.st >= 2,
  open(P) {
    const m = P.member; if (!m || ['속가', '객경'].includes(m.kind) || m.disc === '속가제자' || P.flags.leader) return null;
    const f = LIFE.facDef(m.fid); if (!f || !SEAT_LAD.has(f.lad) || (LIFE.CULT && LIFE.CULT.cultOf && LIFE.CULT.cultOf(P))) return null;
    if (f.lad === 'clan' && !blood(P)) return null; // 세가의 가주는 그 집 성을 이은 직계만
    if (P.age < 28 || ratio(P) < 0.5) return null;
    return { fid: f.id, fac: f.n, top: A.topWord(f), side: A.sideOf(f), pres: f.prestige || 0 };
  },
  // 소속을 잃으면(떠남·파문) 이 길은 닫힌다
  watch(P, s) { if (s.st < 2 && (!P.member || P.member.fid !== s.v.fid)) return 'left'; return null; },
  stages: [
    { k: '물망', chain: 'arc_seat_call',
      near(P, s) { const f = LIFE.facDef(s.v.fid), [age, realm] = topRule(f); return [ratio(P) / 0.6, P.age / Math.max(30, age - 5), (P.realm + 1) / Math.max(1, realm), (P.merit || 0) / 60 + I().stageOf(P.fame) / 3]; },
      hint: ['장로들 사이에서 내 이름이 오르내린다는 말이 들린다.', '아랫사람들이 요즘 나를 대하는 태도가 조금 달라졌다. 사문 안에서 내 말에 무게가 실린다.', '{fac}의 {top}께서 부쩍 늙으셨다. 다음 대를 두고 수군거리는 소리가 들린다.'] },
    { k: '다툼', chain: 'arc_seat_rival', near: () => [1] },
    { k: '계승', chain: 'arc_seat_rite', near: () => [1] },
    { k: '지킴', chain: 'arc_seat_keep', near(P, s) { return [P.flags.leader === s.v.fid ? 1 : 0, (P.year - (s.v.seatY || P.year)) / 4]; },
      hint: ['자리에 앉은 지 몇 해, 장로들 가운데 내 방식을 못마땅해하는 이들이 생겼다.', '산문 밖에서 {fac}의 새 {top}을 시험해 보려는 눈길이 느껴진다.'] },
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
const forceWord = P => (P.force && P.force.kind) || '문파';
A.defs.push({
  id: 'found', n: '개파', fam: 'force', covers: () => true,
  open(P) { if (!P.force || P.force.heirOf || P.force.kind === '상단') return null; return { name: P.force.name, kind: forceWord(P), since: P.force.since || P.year }; },
  watch() { return null; },
  stages: [
    { k: '터를 잡다', chain: 'arc_found_ground', near(P) { return [P.force ? (P.force.men || 0) / 10 : 0]; },
      hint: ['현판을 건 뒤로 고을 사람들이 우리 문 앞을 기웃거린다. 이웃 무리들도 소문을 들었을 것이다.'] },
    { k: '이름이 서다', chain: 'arc_found_name', near(P) { return P.force ? [(P.force.men || 0) / 100, I().stageOf(Math.max(P.fame, P.infamy)) / 3] : [0]; },
      hint: ['우리 {kind}의 이름이 이웃 고을까지 퍼졌다는 말이 들린다.', '큰 세력들이 우리 {kind}을 두고 이야기를 나눈다는 소문이 돌았다.'] },
    { k: '대를 잇다', chain: 'arc_found_heir', near(P) { const h = P.force && P.force.heir != null && (P.bonds || []).find(b => b.id === P.force.heir); return [alive(h) ? 1 : 0, P.age / 50]; },
      hint: ['내 뒤를 누가 이을지 문도들이 조심스레 묻기 시작했다.'] },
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
A.defs.push({
  id: 'unify', n: '일통', fam: 'unify', covers: (s, P) => s.st >= 2 || !!P.flags.unified,
  open(P) { const U = P.unify; if (!U || !(U.won || []).length && !(U.allied || []).length || !I().commandOf(P)) return null; return { flag: I().commandOf(P).name }; },
  watch() { return null; },
  stages: [
    { k: '뜻을 밝히다', chain: 'arc_unify_will', near(P) { return [(LIFE.unifyPts ? LIFE.unifyPts(P) : 0) / 3]; },
      hint: ['거둔 세력의 수장들이 내가 어디까지 가려는지 서로 묻는다고 한다.'] },
    { k: '결전 앞', chain: 'arc_unify_eve', near(P) { const U = P.unify || {}; return [U.coal ? 1 : (LIFE.unifyPts ? LIFE.unifyPts(P) : 0) / 6]; },
      hint: ['남은 큰 세력들이 사람을 주고받는다는 기별이 왔다. 내 깃발을 두고 의논하는 것이다.'] },
    { k: '선포', chain: 'arc_unify_crown', near(P) { return [P.flags.unified ? 1 : 0]; } },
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
// 천하제일인은 현경이다(사용자 규칙). 화경으로 이긴 생은 「천하제일인을 꺾은 사람」으로 남는다
const fameSt = P => I().stageOf(Math.max(P.fame || 0, P.infamy || 0));
A.champOf = (P, s) => s && s.v.champId != null ? (P.bonds || []).find(b => b.id === s.v.champId) : null;
A.defs.push({
  id: 'peak', n: '천하제일', fam: 'tianxia', goal: 2, covers: s => s.st >= 2,
  open(P) { if ((P.realm || 0) < 5 || fameSt(P) < 2) return null; return {}; },
  watch() { return null; },
  stages: [
    { k: '손꼽히다', chain: 'arc_peak_named', near(P) { return [P.realm / 5, fameSt(P) / 2]; } },
    { k: '벽', chain: 'arc_peak_wall', near(P) { return [P.realm / 6, fameSt(P) / 3]; },
      hint: ['강호의 이야기 자리에서 천하제일을 두고 내 이름이 함께 오르내린다고 한다.', '내 칼을 보고 간 사람들이 저 위의 사람과 나를 견준다는 말이 들린다.'] },
    { k: '결전', chain: 'arc_peak_duel', near(P, s) { return [P.realm / 6, fameSt(P) / 3, (P.hurt || 0) < 2 ? 1 : 0, (P.year - (s.v.wallY || P.year)) / 2]; },
      hint: ['그 사람의 검을 본 날이 자꾸 떠오른다. 그때 보지 못한 것이 조금씩 보인다.'] },
    { k: '후인', chain: 'arc_peak_heir', near(P, s) { return [P.flags.tianxiaWin ? 1 : 0, (P.year - (s.v.winY || P.year)) / 5]; },
      hint: ['천하제일이라는 이름을 달고 몇 해, 나를 찾아오는 젊은 눈들이 늘었다.'] },
  ],
  missOf(P, s) { return s.st >= 2 ? null : '천하제일인'; },
  endOf(P, s) {
    const top = (P.peak || 0) >= 7, k = s.end || s.v.res;
    const E = {
      keep: top ? ['천품', '천하제일 전설', '천하제일인이 되고, 뒤를 쫓아온 젊은 칼까지 꺾었다. 그 이름은 끝내 내려오지 않았다.'] : ['극품', '꺾이지 않은 고수', '천하제일인을 꺾고, 뒤를 쫓아온 젊은 칼까지 꺾었다.'],
      pass: ['극품', '천하제일을 물려준 사람', '천하제일인이 되었고, 훗날 찾아온 젊은 칼에게 그 이름을 넘겼다.'],
      teach: ['극품', '후인에게 길을 연 천하제일인', '천하제일인이 되었고, 훗날 찾아온 젊은 칼에게 겨루는 대신 길을 일러 주었다.'],
    };
    if (s.st >= 3 && E[k]) return E[k];
    if (s.st >= 2) return top ? ['극품', '천하제일인', `${s.v.champ ? `「${s.v.champEp}」 ${I().J(s.v.champ, '을를')}` : '당대의 천하제일인을'} 꺾고 천하제일인이 되었다.`] : ['극품', '천하제일인을 꺾은 사람', `${s.v.champ ? `「${s.v.champEp}」 ${I().J(s.v.champ, '을를')}` : '당대의 천하제일인을'} 꺾었다. 강호는 그날의 결투를 오래 이야기했다.`];
    if (s.st >= 1 && s.fails) return ['상품', '천하제일에 도전한 사람', `${s.v.champ ? `「${s.v.champEp}」 ${s.v.champ}` : '당대의 천하제일인'}에게 결투를 청했으나 넘지 못했다.`];
    if (s.st >= 1) return ['상품', '천하제일의 벽을 본 사람', `${s.v.champ ? `「${s.v.champEp}」 ${s.v.champ}` : '당대의 천하제일인'}의 칼을 가까이서 보았다. 그 벽 앞에서 생이 끝났다.`];
    if (s.st >= 0) return ['상품', '강호의 고수로 손꼽힌 사람', '강호가 손꼽는 고수의 반열에 이름이 올랐다.'];
    return null;
  },
});

// ---------- 시나리오 5: 복수(피로 진 빚) ----------
// 사문 안의 앙금으로 생긴 원수는 열지 않는다. 식구를 앗아 간 자, 앞사람이 물려준 원수, 「복수귀」가 된 사람의 원수만
const isFoe = b => b && b.alive !== false && !b.gone && (b.rels || []).includes('원수');
A.foeOf = (P, s) => s ? (P.bonds || []).find(b => b.id === s.v.foeId) : null;
A.defs.push({
  id: 'feud', n: '복수', fam: 'feud', goal: 2, covers: () => true,
  open(P) {
    if (P.age < 16) return null;
    const B = P.bonds || []; let n = null, why = null;
    if (P.flags.familyFoe != null) { n = B.find(b => b.id === P.flags.familyFoe); why = 'family'; }
    if (!isFoe(n)) { n = B.find(b => isFoe(b) && b.heirFoe); why = 'heir'; }
    if (!isFoe(n) && I().hasTrait(P, '복수귀')) { n = B.filter(isFoe).sort((a, b) => (a.bond || 0) - (b.bond || 0))[0]; why = 'grudge'; }
    if (!isFoe(n)) return null;
    return { foeId: n.id, foe: n.name, why };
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
    { k: '행방', chain: 'arc_feud_trail', near(P) { return [P.age / 18, (P.realm + 1) / 3]; },
      hint: ['{foe}의 이름이 들리면 손이 먼저 칼자루로 간다.'] },
    { k: '그림자', chain: 'arc_feud_shadow', near(P, s) { const n = A.foeOf(P, s); return [(P.realm + 1) / Math.max(1, n ? n.realm || 0 : 1)]; },
      hint: ['{foe}의 사람들이 요즘 내 뒤를 캐고 다닌다는 말이 들린다.'] },
    { k: '결착', chain: 'arc_feud_end', near(P, s) { const n = A.foeOf(P, s); return [P.realm / Math.max(1, n ? n.realm || 0 : 1), (P.hurt || 0) < 2 ? 1 : 0]; },
      hint: ['{foe}의 거처와 드나드는 길을 이제 손금 보듯 안다.'] },
    { k: '대물림', chain: 'arc_feud_cycle', near(P, s) { const c = s.v.childId != null && (P.bonds || []).find(b => b.id === s.v.childId); return [alive(c) ? 1 : 0, (P.year - (s.v.endY || P.year)) / 6]; } },
  ],
  missOf(P, s) { return s.st >= 2 || ['forgive', 'healed'].includes(s.end) ? null : '원수를 갚은 사람'; },
  endOf(P, s) {
    const n = s.v.foe, J = I().J, k = s.end || s.v.res;
    const E = {
      forgive: [s.st >= 1 ? '상품' : '중품', '원한을 내려놓은 사람', `${n}에게 향하던 칼을 스스로 거두었다.`],
      healed: ['중품', '원한을 내려놓은 사람', `${J(n, '과와')}의 원한이 다른 길로 풀렸다.`],
      gone: ['중품', '원수를 잃은 사람', `${n}에게 갚을 날을 기다렸으나 그가 먼저 세상을 떠났다.`],
      slain: ['중품', '원수를 갚은 사람', `${J(n, '을를')} 끝내 내 손으로 베었다.`],
      beaten: ['하품', '원수에게 진 사람', `${J(n, '과와')} 마주 섰으나 끝내 넘지 못했다.`],
      slay: ['중품', '원수를 갚은 사람', `${J(n, '을를')} 베어 오래 품은 원한을 갚았다.`],
      cripple: ['상품', '원수의 무공을 거둔 사람', `${n}의 무공을 거두고 목숨은 남겨 두었다.`],
      spare: ['상품', '원수를 살려 보낸 사람', `${J(n, '을를')} 꺾고도 칼을 거두었다.`],
      break: ['상품', '원한의 사슬을 끊은 사람', `${J(n, '을를')} 벤 뒤 그 자식이 칼을 들고 찾아왔다. 그날 그 원한을 내 대에서 끝냈다.`],
      chain: ['중품', '피로 피를 씻은 사람', `${J(n, '을를')} 베고, 훗날 찾아온 그 자식까지 베었다.`],
    };
    if (k && E[k]) return E[k];
    if (s.st >= 0) return ['하품', '원한을 품고 간 사람', `${J(n, '을를')} 끝내 마주하지 못하고 생을 마쳤다.`];
    return null;
  },
});

// ---------- 시나리오 6: 마두(강호가 두려워한 이름) ----------
// 마교 교도는 교의 길(engine/cult.js)을 따른다. 무림공적 선포는 기존 조건(engine/life.js shadeYear)이 정하고, 시나리오는 그 뒤의 추살과 토벌을 장면으로 만든다
A.defs.push({
  id: 'demon', n: '마두', fam: 'infamy', goal: 2, covers: s => s.st >= 0,
  open(P) {
    if (LIFE.CULT && LIFE.CULT.cultOf && LIFE.CULT.cultOf(P)) return null;
    if (I().stageOf(P.infamyMax || 0) < 2 || (P.align > -20 && !P.flags.gwangma && !P.flags.gongjeok)) return null;
    return {};
  },
  watch(P, s) { return s.st >= 1 && s.st < 2 && !P.flags.gongjeok && P.flags.pardoned ? 'pardoned' : null; },
  stages: [
    { k: '별호', chain: 'arc_demon_name', near(P) { return [I().stageOf(P.infamy || 0) / 2]; } },
    { k: '추살령', chain: 'arc_demon_hunt', near(P) { return [P.flags.gongjeok ? 1 : 0]; },
      hint: ['길에서 마주친 정파 사람들이 비켜 가지 않고 멈춰 서서 나를 본다.', '무림맹에서 내 일을 두고 회의가 열렸다는 말이 들린다.'] },
    { k: '토벌', chain: 'arc_demon_siege', near(P) { return [P.flags.gongjeok ? 1 : 0, (P.year - (P.flags.gongjeok || P.year)) / 3]; },
      hint: ['고을마다 내 얼굴이 그려진 방이 붙었다. 낯선 무인들이 근처 객잔에 모여든다.'] },
  ],
  missOf() { return null; },
  endOf(P, s) {
    const k = s.end || s.v.res;
    const E = {
      repent: ['상품', '칼을 내려놓은 마두', '악명이 가장 높던 때 스스로 칼을 꺾었다. 남은 날은 지은 죄를 갚으며 살았다.'],
      surrender: ['상품', '스스로 벌을 받은 마두', '토벌대 앞에 칼을 내려놓고 무림맹의 벌을 받았다.'],
      pardoned: ['상품', '공적의 이름을 벗은 사람', '무림공적이 되었으나 끝내 그 이름을 벗었다.'],
      unbowed: ['극품', '토벌대를 꺾은 마두', '무림맹의 토벌대가 에워싼 밤, 그 포위를 칼로 무너뜨렸다. 그 뒤로 나를 치러 오는 깃발은 없었다.'],
      flee: ['상품', '끝내 잡히지 않은 마두', '무림맹의 토벌대가 에워쌌으나 포위를 뚫고 사라졌다. 추살령은 끝내 나를 잡지 못했다.'],
    };
    if (k && E[k]) return E[k];
    if (s.st >= 1 && s.v.siegeY === P.year && ['combat', 'poison'].includes(P.causeKind)) return ['상품', '토벌대에 쓰러진 마두', '무림맹의 토벌대가 에워싼 밤에 쓰러졌다.'];
    if (s.st >= 1) return ['상품', '무림공적', '무림맹이 추살령을 내린 이름으로 살았다.'];
    if (s.st >= 0) return ['중품', '마두라 불린 사람', P.epithet ? `별호 「${P.epithet}」만 들어도 사람들이 문을 걸어 잠갔다.` : '내 이름만 들어도 사람들이 문을 걸어 잠갔다.'];
    return null;
  },
});

// ---------- 시나리오 7: 은거(칼을 걸어 둔 뒤) ----------
// 금분세수했거나 강호와 연을 끊은 고수. 다시 강호로 나서면 닫힌다
const hermitNow = P => !!(P.flags.retired || P.flags.quiet || P.flags.hidden);
A.defs.push({
  id: 'hermit', n: '은거', fam: 'hermit', covers: () => true,
  open(P) { if (!hermitNow(P) || (P.peak || 0) < 3 || P.age < 40) return null; return { since: P.year }; },
  watch(P) { return hermitNow(P) ? null : 'return'; },
  stages: [
    { k: '찾아온 사람', chain: 'arc_hermit_visit', near(P, s) { return [(P.year - s.v.since) / 2]; } },
    { k: '다시 칼을', chain: 'arc_hermit_call', near(P, s) { return [(P.year - s.v.since) / 5]; },
      hint: ['요즘 고을 어귀에 낯선 칼잡이들이 자주 보인다고 이웃들이 수군거린다.'] },
    { k: '전인', chain: 'arc_hermit_heir', near(P, s) { return [Math.max(P.age / 60, (P.year - s.v.since) / 8)]; } },
  ],
  missOf() { return null; },
  endOf(P, s) {
    const k = s.end || s.v.res;
    const E = {
      heir: ['상품', '전인을 남긴 고수', '칼을 걸어 둔 뒤 만난 아이에게 평생의 무공을 물려주었다.'],
      cave: ['상품', '비급을 남긴 고수', '평생의 무공을 글로 적어 아무도 모르는 곳에 남겼다. 언젠가 인연 있는 사람이 찾을 것이다.'],
      none: ['중품', '흔적 없이 사라진 고수', '평생 익힌 무공을 아무에게도 남기지 않고 떠났다.'],
      return: ['중품', '다시 강호로 나선 사람', '한때 칼을 걸어 두었으나 다시 강호로 나섰다.'],
    };
    if (k && E[k]) return E[k];
    if (s.st >= 1) return s.v.drew ? ['상품', '다시 칼을 든 은자', '칼을 걸어 둔 몸으로 고을의 난리에 다시 칼을 들었다.'] : ['중품', '끝내 칼을 들지 않은 사람', '칼을 걸어 둔 뒤로는 어떤 난리에도 다시 칼을 들지 않았다.'];
    if (s.st >= 0) return ['중품', '강호를 떠난 고수', '칼을 걸어 두고 강호의 일에서 물러났다. 찾아온 옛사람도 그 뜻을 꺾지 못했다.'];
    return null;
  },
});
A.byId = id => A.defs.find(d => d.id === id);

// ---------- 해마다 ----------
function fill(P, s, t) { return String(t).replace(/\{(\w+)\}/g, (m, k) => s.v[k] != null ? s.v[k] : m); }
A.year = function* (P) {
  if (P.chain || P.closed || P.jail || P.captivity || P.age < 16 || !LIFE.C) return;
  const i = I(), R = P.arcs || (P.arcs = {});
  for (const d of A.defs) if (!R[d.id] || R[d.id].void) { const v = d.open(P); if (v) { R[d.id] = { st: -1, ripe: 0, since: P.year, v, hint: {} }; cnt(A.stats.open, d.id); } }
  const cand = [];
  for (const d of A.defs) {
    const s = R[d.id]; if (!s || s.end || s.done) continue;
    const w = d.watch(P, s); if (w) { A.close(P, d.id, w); continue; }
    if (s.fin) { s.done = true; continue; }
    const stg = d.stages[s.st + 1]; if (!stg) { s.done = true; continue; }
    const parts = stg.near(P, s), near = avg(parts), full = parts.every(x => x >= 1);
    if (full) { s.ripe++; if (s.failY != null && P.year - s.failY < 3) continue; cand.push({ d, s, stg, p: Math.min(0.85, 0.35 + 0.5 * s.ripe / 3) }); }
    else { s.ripe = 0; if (near >= 0.5 && stg.hint && !s.hint[s.st + 1] && P.R() < 0.5) { s.hint[s.st + 1] = P.year; i.say(P, fill(P, s, i.pk(P, stg.hint)), 'muted', P.month); } }
  }
  cand.sort((a, b) => b.p - a.p);
  for (const c of cand) {
    if (P.R() >= c.p) continue;
    if (LIFE.C.start(P, c.stg.chain, { arcId: c.d.id, arcSt: c.s.st + 1 })) cnt(A.stats.start, c.d.id + ':' + c.stg.k); // 장면은 이 달의 연계 이야기 차례에 돈다
    break; // 한 해에 시나리오 장면은 하나까지
  }
};
// 장면이 끝날 때(engine/chain.js D.onEnd): S.v.arcOk면 단계를 넘고, S.v.arcEnd면 그 까닭으로 닫고, 아니면 실패로 적어 몇 해 뒤 다시 온다
A.stageDone = function (P, S) {
  const id = S.v.arcId, s = P.arcs && P.arcs[id], d = A.byId(id); if (!s || !d) return;
  for (const k of ['style', 'ready', 'loyal', 'will', 'rush', 'drew', 'mercy', 'res', 'champId', 'champ', 'champEp', 'wallY', 'winY', 'childId', 'endY', 'siegeY', 'foster']) if (S.v[k] != null) s.v[k] = S.v[k]; // 다음 단계 장면과 결말이 읽는 값
  if (S.n && S.n.rival) s.v.rival = S.n.rival;
  s.at = { age: P.age, place: P.place, fid: P.member ? P.member.fid : null, kind: P.member ? P.member.kind : null, wealth: P.wealth }; // 회상 웹툰(v2/recap.js)이 이 시나리오의 마지막 장면을 그때의 나이·곳으로 그린다
  if (S.v.arcEnd) { A.close(P, id, S.v.arcEnd, true); return; }
  if (S.v.arcOk) {
    s.st = Math.max(s.st, S.v.arcSt); s.ripe = 0; s.failY = null; cnt(A.stats.pass, id + ':' + d.stages[s.st].k);
    if (s.st >= d.stages.length - 1 || S.v.arcStop) { s.done = true; s.fin = true; if (S.v.arcFinal) s.end = S.v.arcFinal; } // arcStop: 이 단계에서 길이 끝난다(살려 보낸 원수에게는 대물림이 없다)
    return;
  }
  s.fails = (s.fails || 0) + 1; s.failY = P.year; s.ripe = 0; cnt(A.stats.fail, id + ':' + d.stages[s.st + 1].k);
  if (s.fails >= 3) s.done = true; // 같은 문턱에서 세 번 넘어지면 그 자리에서 멈춘다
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
// 장문 시나리오가 그 문파의 꼭대기 자리를 맡는가(engine/life.js promote가 해마다 굴리던 4% 길을 막는다)
A.ownsTop = function (P, f) { return !!f && SEAT_LAD.has(f.lad) && !(f.lad === 'clan' && !blood(P)); };
})(typeof window !== 'undefined' ? window : globalThis);
