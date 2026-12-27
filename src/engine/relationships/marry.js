// 26단계 집안 일(docs/phases/p26-orgs.md 7장). LIFE.HOUSE
// 혼인이 한 번의 혼례로 끝나지 않게 한다. 어떻게 맺어졌는지(데릴사위·정혼·빚·사문의 명·권세가의 압박)가
// 그 뒤 여러 해의 일을 정하고, 식구가 생기면 "지킬 것"이 생겨 몸가짐이 달라진다.
//  1. 관계가 남기는 특성: 지킬 것이 있는 몸 / 데릴사위 / 정 없는 혼인 / 집안의 기둥 / 효성 / 불효의 한 / 집안을 이은 사위
//  2. 데릴사위: 아들 없는 집이 사위를 들인다. 처가 체면(face 0~100)이 쌓이고 깎이며, 아이의 성, 처가살이 눈칫밥,
//     장인의 시험, 처가를 나올지, 장인의 임종과 승계 다툼으로 이어진다. 여자 주인공은 제 집에 사위를 들인다.
//  3. 원치 않은 혼인: 부모의 정혼, 빚 대신 혼인, 사문의 정략혼, 권세가가 정인을 탐냄. 따르거나 버티거나 달아나거나
//     맞서며, 버티면 다음 해에 결판이 온다. 맞서서 생긴 원한은 다음 해 앙갚음으로 돌아온다.
//  4. 정 없이 시작한 혼인은 각방·상대의 옛사람·아이를 거쳐 정이 들거나 끝내 남남이 된다.
//  5. 친척·부모의 늙음: 외가·친가 어른의 부고와 유산 다툼, 돈을 꾸러 온 친척, 앓는 부모를 모실지.
// 모든 일에는 까닭이 앞선다. 무작위로 원수가 생기지 않고, 앙금(grudge)은 엔진의 grudgeGate를 따른다.
(function () {
const H = LIFE.HOUSE = {};
const W = typeof window !== 'undefined' ? window : globalThis;
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'bond', P.month);
const ok = (P, k, dc, b, label) => I().check(P, k, dc, b || 0, label || '').ok;
// 처가 일 판정에는 라벨을 붙인다: 데릴사위·집안을 이은 사위의 check{처가}가 여기서만 읽힌다(2026-12-23 감사: 라벨이 없어 한 번도 걸리지 않던 것)
const okH = (P, k, dc, b) => ok(P, k, dc, b, '처가 일');
const bump = (n, d) => { if (n) n.bond = Math.max(-100, Math.min(Math.max(100, n.bond || 0), (n.bond || 0) + d)); };
const has = (n, r) => (n.rels || []).includes(r);
const alive = n => n && n.alive !== false && !n.missing && !n.captive;
const hasT = (P, n) => P.traits.some(t => t.n === n);
const kin = (P, n) => (LIFE.kinWord ? LIFE.kinWord(P, n) : '');
const st = P => P.hh || (P.hh = {});
const spouseOf = P => (P.spouse && alive(P.spouse) && has(P.spouse, '배우자')) ? P.spouse : null;
const lovers = P => P.bonds.filter(b => alive(b) && (has(b, '정인') || has(b, '혼약')));
const parents = P => P.bonds.filter(b => (has(b, '아버지') || has(b, '어머니')) && has(b, '가족'));
const father = P => parents(P).find(b => has(b, '아버지') && alive(b));
const mother = P => parents(P).find(b => has(b, '어머니') && alive(b));
const byId = (P, id) => id == null ? null : P.bonds.find(b => b.id === id);
const monk = P => LIFE.ordained(P); // 출가 여부는 한 곳(life.js LIFE.ordained)에서 본다. 불문 소속만 보던 것(원장 L-A238)
// 혼인을 금하는 사문(객경은 예외): 새 혼담을 들이지 않는다. 사문에 매인 몸에게 부모가 정혼을 들이밀지 않는다
const noWed = P => { if (LIFE.palaceBody(P)) return true; const m = P.member; if (!m || m.kind === '객경') return false; const f = I().facDef(m.fid); return !!(f && (f.rules || []).some(r => r === '혼인 금지' || (/^혼인 금지\(출가/.test(r) && LIFE.ordained(P)))); }; // 「혼인 금지(출가자)」 규칙도 읽는다(원장 L-A238)
const dot = w => (w && !/[.!?]$/.test(w) ? w + '.' : w);
const gain = (P, n, w) => I().gainTrait(P, n, dot(w));
const lose = (P, n, w) => I().loseTrait(P, n, dot(w));
// 손으로 짠 장면(src/data/scenes/act_kin.js). 이름에 「처가 일」을 넣어 데릴사위 특성의 check{처가}가 그대로 걸리게 한다
// 이 자리에 온 해는 H.year가 이미 한 해 예산을 물어 고른 해다. 장면을 열 때 한 번 더 추첨하면 정혼을 적어 놓고 장면은 열리지 않아 정혼자가 평생 정혼자로 남았다(2026-12-27 배포 뒤 검수)
function* scene(P, id, title, n, arg) { const k = P._keep; P._keep = 1; try { yield* LIFE.BE.act(P, id, title, n, arg, /^kin_(scorn|trial)$/.test(id) ? `처가 일 · ${title}` : title); } finally { if (k) P._keep = k; else delete P._keep; } }
// 처지(2026-12-09 사용자 불만: 천하제일인·명문 직계에게 집안이 한참 아래 사람을 짝으로 들이민다). src/engine/relationships/romance.js LOVE.stand·fitMate·pow
const LV = () => LIFE.LOVE;
const hiHouse = P => { const L = LV(); return L && L.high(P) ? L.house(P) : null; };
const powOf = P => (LV() ? LV().pow(P) : { top: false, high: false });
function npc(P, role, sex, o = {}) { const n = I().makeNpc(P, role, o.band || [-2, 0], Object.assign({ sex, martial: false }, o)); n.sex = sex; if (o.age != null) n.age = o.age; n.role = role; if (!(n.realm >= 0)) n.realm = 0; return n; } // 경지 띠가 내 아래로 잡히면 -1이 나와 카드에 undefined가 뜬다
function* marry(P, n, how) {
  const i = I();
  if (i.wed) yield* i.wed(P, n); else i.meet(P, n, '배우자');
  if (P.spouse !== n) return false;
  n.how = how; return true;
}

// ---------- 1. 관계가 남기는 특성 ----------
const T = (id, n, e, fx, how, lose) => ({ id, n, e, fx, how, lose, tier: '후천', c: '후천' });
(W.TRAITS_LIFE = W.TRAITS_LIFE || []).push(
  T('h_guard', '지킬 것이 있는 몸', '식구를 지키는 판정 +15, 결단 +5. 목숨을 거는 자리에서 물러설 길이 하나 더 보인다', { check: { 지킨다: 15, 막아선: 15, 식구: 15, 피신: 10 }, resolve: 5 }, '배우자나 열다섯 아래 자식이 있음', '식구를 모두 잃거나 떠나보냄'),
  T('h_uxori', '데릴사위', '처가 일 판정 +10. 처가에서 내 말은 가볍다', { check: { 처가: 10, 장사: 5 } }, '데릴사위로 처가에 들어감', '처가를 나오거나 처가를 물려받음'),
  T('h_loveless', '정 없는 혼인', '결단 −5. 마음이 집 밖을 떠돈다', { resolve: -5 }, '원치 않은 혼인', '배우자와 정이 듦(호감 50)'),
  T('h_pillar', '집안의 기둥', '생업 판정 +10, 흥정 +5, 결단 +5', { check: { 생업: 10, 흥정: 5 }, resolve: 5 }, '아버지를 여의고 남은 식구를 맡음', '-'),
  T('h_filial', '효성', '처음 만나는 사람의 호감 +3, 설득 +5', { check: { 설득: 5 }, bond: { start: 3 } }, '앓는 부모를 곁에서 모심', '-'),
  T('h_regret', '불효의 한', '결단 +5, 수련 ×0.97', { resolve: 5, train: { mul: 0.97 } }, '앓는 부모를 두고 떠났는데 그사이 부모가 세상을 떠남', '-'),
  T('h_heir', '집안을 이은 사위', '처가 판정 +15, 생업 판정 +10', { check: { 처가: 15, 생업: 10 } }, '데릴사위로 들어가 처가를 물려받음', '-'),
);
function upkeep(P) {
  const i = I(), sp = spouseOf(P);
  const small = P.bonds.some(b => alive(b) && has(b, '자식') && (b.age || 0) < 15);
  if ((sp || small) && !hasT(P, '지킬 것이 있는 몸')) gain(P, '지킬 것이 있는 몸', sp ? `${J(sp.name, '이가')} 곁에 있다` : '어린 자식이 있다');
  else if (!sp && !small && hasT(P, '지킬 것이 있는 몸')) lose(P, '지킬 것이 있는 몸', '곁에 지킬 식구가 없어졌다');
  if (hasT(P, '정 없는 혼인') && (!sp || (sp.bond || 0) >= 50)) { lose(P, '정 없는 혼인', sp ? '어느새 정이 들었다' : '혼인이 끝났다'); if (sp) { sp.forced = false; say(P, `언제부터였는지 모른다. ${J(sp.name, '이가')} 늦으면 문간을 내다보게 되었다.`, 'love'); } }
  if (hasT(P, '데릴사위') && (!sp || !st(P).ux)) lose(P, '데릴사위', '처가를 나왔다');
  // 부모를 여읜 해: 모셨는지, 두고 떠났는지가 남는다. 아버지를 여의면 남은 식구를 맡는다
  for (const p of parents(P).filter(b => b.alive === false && !b.mourned && b.died)) {
    p.mourned = true;
    if (p.careY && P.year - p.careY <= 4) gain(P, '효성', `${kin(P, p)}의 마지막 몇 해를 곁에서 모셨다`);
    else if (p.leftY && P.year - p.leftY <= 3) gain(P, '불효의 한', `앓는 ${kin(P, p)}을 두고 떠났는데, 그사이 ${kin(P, p)}께서 눈을 감으셨다`.replace(/버지을/, '버지를').replace(/머니을/, '머니를'));
    if (has(p, '아버지') && P.age >= 15 && (mother(P) || P.bonds.some(b => alive(b) && has(b, '형제자매') && (b.age || 0) < P.age))) gain(P, '집안의 기둥', '아버지가 떠나고 남은 식구가 나를 보았다');
  }
}

// ---------- 2. 데릴사위 ----------
// 아들 없는 집이 사위를 들인다. 처가 체면 face가 처가살이 내내 오르내린다
H.kidSurname = function (P, def) {
  const h = P.hh;
  if (h && h.inMate) return P.surname; // 여자 주인공이 제 집에 들인 사위: 아이는 내 성
  if (h && h.ux && h.ux.clause && !h.ux.sonDone) return h.ux.sur; // 약조: 첫아들은 처가 성
  return def;
};
function uxOffer(P) {
  const i = I(), rich = P.realm >= 2 || i.stageOf(P.fame) >= 1;
  const near = rich && W.FACTIONS ? W.FACTIONS.filter(x => x.cat === '세가' && (x.sur || x.n[0]) !== P.surname && !(P.member && P.member.fid === x.id) /* 내 집안이 나를 사위로 찾지 않는다 */ && (!P.v2 || !LIFE.LAND || LIFE.LAND.why(P, x.id))) : [], f = near.length ? pk(P, near) : null; // 이 고을을 아는 세가만 사위를 찾는다. 없으면 고을 부잣집이다
  const sur = f ? (f.sur || f.n[0]) : pk(P, ['진', '왕', '조', '심', '육', '하', '방', '두'].filter(x => x !== P.surname));
  const house = f ? f.n : `${sur}씨 댁`;
  const fa = npc(P, '장인', 'm', { surname: sur, age: 52 + Math.floor(P.R() * 10) });
  const bride = npc(P, `${house}의 외동딸`, 'f', { surname: sur, age: Math.max(16, P.age - 2 - Math.floor(P.R() * 4)) });
  if (f) { fa.org = bride.org = f.n; fa.fid = bride.fid = f.id; }
  return { f, sur, house, fa, bride, why: f ? `${f.n}의 방계 어른 가운데 아들 없이 딸 하나만 둔 집이 있다` : pk(P, [`고을에서 손꼽히는 ${sur}씨 댁은 논이 백 마지기인데 아들이 없다`, `객잔과 포목점을 가진 ${sur}씨 댁 어른이 늦도록 아들을 보지 못했다`, `${sur}씨 댁은 대대로 약방을 했는데 대를 이을 아들이 없다`]) };
}
function* uxAsk(P) {
  const h = st(P), i = I(), o = uxOffer(P), lv = lovers(P)[0], fa = father(P);
  h.uxAsked = P.year;
  // 장면은 src/data/scenes/act_kin.js의 kin_ux
  const enter = function* (P, clause) {
    i.meet(P, o.fa, '장인어른'); o.fa.bond = clause ? 20 : 10;
    if (!(yield* marry(P, o.bride, '데릴사위'))) return false;
    if (clause) { o.bride.bond = Math.max(o.bride.bond || 0, 25); o.bride.uxHome = true; }
    h.ux = { y: P.year, sur: o.sur, house: o.house, fid: o.f ? o.f.id : null, fa: o.fa.id, face: clause ? 30 : 20, clause };
    P.wealth += clause ? 3 : 2; if (clause && o.f) i.repAdd(P, o.f.id, 10);
    gain(P, '데릴사위', `${o.house}에 데릴사위로 들어갔다`);
    return true;
  };
  yield* scene(P, 'kin_ux', '데릴사위 혼담', o.bride, { sur: o.sur, big: !!o.f, cast: { fa: o.fa }, label: Object.assign({ fa: o.fa.name }, lv && { lv: lv.name }, fa && { mine: kin(P, fa) }), go: {
    yes: function* () {
      if (lv) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -40); }
      if (!(yield* enter(P, true))) return false;
      if (fa) bump(fa, -10);
      return true;
    },
    ask: function* () { yield* enter(P, false); },
    no: function* () { if (fa) bump(fa, 3); },
  } });
}
// 여자 주인공: 아들 없는 내 집이 사위를 들이려 한다
function* inMateAsk(P) {
  const h = st(P), i = I(), fa = father(P), lv = lovers(P).find(b => b.sex === 'm');
  h.uxAsked = P.year;
  const hf = hiHouse(P), pw = powOf(P), fit = hf && LV().fitMate(P);
  if (fit && /공자|소가주/.test(fit.role)) fit.role = `${fit.org}의 셋째 공자`;
  const cand = fit || npc(P, pk(P, ['가난한 서생', '떠돌이 무인', '이웃 고을 소작인의 셋째 아들']), 'm', { age: P.age + 1 + Math.floor(P.R() * 5), band: [-1, 0] });
  const quit = d => { if (lv) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, d); } };
  // 장면은 src/data/scenes/act_vow.js의 vow_uxin
  yield* scene(P, 'vow_uxin', '집에 들일 사위', cand, { fit: !!fit, lv: !!lv, self: !!hf && pw.high, top: pw.top, fb: (fa.bond || 0) / 8, why: fit ? fit.matchWhy : '', cast: Object.assign({ fa }, lv && { lv }), label: Object.assign({ fa: kin(P, fa), role: cand.role, org: cand.org || '', house: hf ? hf.n : '우리 집' }, lv && { lv: lv.name }), go: {
    yes: function* () {
      quit(-30);
      if (!(yield* marry(P, cand, '집에 들인 사위'))) return false;
      h.inMate = true; bump(fa, 12); cand.bond = 15;
      if (lv || P.R() < 0.4) { cand.forced = true; gain(P, '정 없는 혼인', '아버지가 고른 사람과 혼인했다'); }
      return true;
    },
    lover: function* () { if (!(yield* marry(P, lv, '집에 들인 사위'))) return false; h.inMate = true; bump(fa, 2); return true; },
    lost: function* () { bump(fa, -10); h.inMateRetry = P.year + 1; },
    self: function* (c, P2, win) { if (win) { h.inMate = true; P.flags.heirSelf = P.year; bump(fa, 4); if (cand.fid) i.repAdd(P, cand.fid, -4); } else { bump(fa, -8); h.inMateRetry = P.year + 1; } },
    no: function* () { bump(fa, -6); cand.alive = false; P.bonds = P.bonds.filter(b => b !== cand); },
  } });
}
// 처가살이 해마다
const UX_EV = [
  { t: '처가의 눈칫밥', act: 'kin_scorn', need: (P, h) => P.year - h.y <= 4, arg: (P, sp, h) => {
    const b = npc(P, pk(P, ['처남', '처가의 사촌 처남', '처가 종친 어른']), 'm', { band: [-1, 1] });
    return { cast: { b }, label: { b: b.name, br: b.role }, k: P.realm >= 2 ? '무공' : '생업', go: {
      laugh: function* () { bump(sp, 6); h.face -= 2; },
      show: function* (win) { if (win) { h.face += 15; bump(sp, 8); } else h.face -= 8; },
      hit: function* () { I().meet(P, b, '처가 사람'); b.grudge = (b.grudge || 0) + 1; bump(sp, -4); h.face -= 4; },
    } };
  } },
  { t: '장인의 시험', act: 'kin_trial', need: (P, h) => !!byId(P, h.fa) && alive(byId(P, h.fa)), arg: (P, sp, h) => {
    const fa = byId(P, h.fa);
    return { cast: { fa }, label: { fa: fa.name }, go: {
      fair: function* (win) { if (win) { h.face += 12; bump(fa, 10); } else h.face -= 6; },
      squeeze: function* (win) { yield* I().applyFx(P, ['align-5']); if (win) { h.face += 16; P.wealth += 2; } else h.face -= 10; },
      kind: function* () { yield* I().applyFx(P, ['align+4']); h.face += 3; bump(sp, 5); },
    } };
  } },
  { t: '처가를 나올까', act: 'vow_leave', need: (P, h) => h.face < 20 && P.year - h.y >= 3, arg: (P, sp, h) => {
    const out = d => { const f = byId(P, h.fa); bump(sp, 12); if (f) bump(f, d); P.wealth = Math.max(0, P.wealth - 2); st(P).ux = null; sp.uxHome = false; };
    return { near: (sp.bond || 0) >= 45, go: { out: function* () { out(-20); }, told: function* () { out(-5); }, stuck: function* () { h.face += 2; }, stay: function* () { bump(sp, -3); h.face += 3; } } };
  } },
];
function* uxYear(P) {
  const h = st(P), ux = h.ux, sp = spouseOf(P);
  if (!ux) return false;
  if (!sp || (sp.how !== '데릴사위')) { h.ux = null; return false; }
  ux.face = Math.max(0, Math.min(100, ux.face));
  // 첫아들의 성: 약조가 있으면 처가 성을 잇는다. 아이가 태어난 해에 결판
  const son = P.bonds.find(b => has(b, '자식') && b.sex === 'm' && (b.since || 0) >= ux.y && !b.uxChecked);
  if (son && ux.clause && !ux.sonDone) {
    son.uxChecked = true; const fa = byId(P, ux.fa), my = father(P);
    const newn = window.NAMER.resur(P.R, ux.sur, son.name, son.surname, { sex: 'm' });
    const keep = f => { ux.sonDone = true; son.surname = ux.sur; if (f) son.name = newn; ux.face += 15; if (fa) bump(fa, 15); if (my) bump(my, -8); };
    yield* scene(P, 'vow_name', '아이의 성', son, { fa: !!(fa && alive(fa)), my: !!my, cast: { sp }, label: Object.assign({ sur: ux.sur, newn, sp: sp.name }, my && { my: kin(P, my) }), go: {
      keep: function* () { keep(true); }, mix: function* () { keep(true); if (my) bump(my, 8); },
      mine: function* () { ux.sonDone = true; ux.face -= 20; if (fa) bump(fa, -25); bump(sp, -8); if (my) bump(my, 10); },
    } });
    return true;
  }
  // 장인의 임종과 승계
  const fa = byId(P, ux.fa);
  if (fa && alive(fa) && ((fa.age || 60) >= 70 || P.year - ux.y >= 10) && P.R() < 0.3) {
    fa.alive = false; fa.died = P.year;
    const rival = npc(P, pk(P, ['처가 종친의 조카', '처숙부']), 'm', { surname: ux.sur, band: [-1, 1] });
    if (ux.face >= 60) {
      ux.done = true; h.ux = null; P.wealth += 15; lose(P, '데릴사위', '처가를 물려받았다'); gain(P, '집안을 이은 사위', `장인이 눈을 감으며 ${J(ux.house, '을를')} 내게 맡겼다`);
      say(P, `장인 ${J(fa.name, '이가')} 세상을 떠났다. 임종 자리에서 종친들을 불러 놓고 내 손을 잡았다. "이 사람이 이 집 주인이다." 아무도 토를 달지 않았다.`, 'big');
      return true;
    }
    const foe = () => { I().meet(P, rival, '처가 사람'); rival.grudge = 1; };
    yield* scene(P, 'vow_heir', '장인의 임종', rival, { face: (ux.face - 40) / 3 + (hasT(P, '데릴사위') ? 10 : 0), near: (sp.bond || 0) >= 55, cast: { sp }, label: { sur: ux.sur, rr: rival.role, sp: sp.name }, go: {
      win: function* () { h.ux = null; P.wealth += 12; gain(P, '집안을 이은 사위', '종친들 앞에서 처가를 지켜 냈다'); foe(); },
      bust: function* () { h.ux = null; P.wealth += 1; bump(sp, -5); foe(); },
      wife: function* (c, P2, w) { h.ux = null; P.wealth += w ? 9 : 3; if (w) bump(sp, 10); },
      part: function* () { h.ux = null; P.wealth += 4; bump(sp, 4); },
    } });
    return true;
  }
  if (P.R() >= 0.45) return false;
  const sy = ux.evY = ux.evY || {}, l = UX_EV.filter(e => (!e.need || e.need(P, ux)) && !(P.year - (sy[e.t] ?? -99) < 4)); if (!l.length) return false;
  const e = pk(P, l); sy[e.t] = P.year; /* 장인의 시험이 해마다 같은 글로 오지 않게 */
  if (e.act) { yield* scene(P, e.act, e.t, sp, e.arg(P, sp, ux)); ux.face = Math.max(0, Math.min(100, ux.face)); return true; }
  return false;
}

// ---------- 3. 원치 않은 혼인 ----------
// 부모의 정혼: 까닭이 먼저 선다(목숨 빚·집안끼리의 오랜 약조·빚)
function* betrothAsk(P, again) {
  const h = st(P), i = I(), fa = father(P) || mother(P), lv = lovers(P)[0];
  if (!again && LIFE.CN && !LIFE.CN.open(P)) return; // 혼인할 뜻이 없다고 여러 번 물리친 사람에게는 집에서도 한동안 꺼내지 않는다
  if (!fa) { if (again) h.betroth = null; return; } // 혼처를 정해 줄 부모가 없다(고아·제물로 바쳐진 아이 등)
  let b = again ? byId(P, h.betroth.id) : null;
  const hf = hiHouse(P), pw = powOf(P);
  if (!b && hf) { // 명문 직계의 정혼은 집안의 정치다(2026-12-09)
    const fit = LV().fitMate(P);
    if (fit) { b = fit; i.meet(P, b, '정혼자'); b.rels = b.rels.filter(r => r !== '아는 사람'); b.bond = 8; b.why = '맹약'; h.betroth = { id: b.id, y: P.year, why: `${b.matchWhy}. 두 집안이 손을 잡는 혼사라고 한다`, k: '맹약', fid: b.fid }; }
  }
  if (!b) {
    const why = hasT(P, '어려서 맺은 정혼') ? ['오랜 약조', '어려서 두 집안이 맺어 둔 정혼이다. 이제 혼례를 올릴 나이가 되었다고 한다'] /* 타고난 정혼이 이 혼처다(원장 L-A361) */ : pk(P, [['목숨', '젊어서 목숨을 빚진 벗과 아이들을 맺어 주자고 약조했다고 한다'], ['오랜 약조', '두 집안이 할아버지 대부터 정해 둔 혼처라고 한다'], ['빚', '그 집에 진 빚이 있는데, 혼인하면 빚을 덮어 주겠다고 했다고 한다']]);
    b = npc(P, '정혼자', P.sex === 'm' ? 'f' : 'm', { age: Math.max(20, P.age + (P.sex === 'm' ? -2 : 3) + Math.floor(P.R() * 3)), band: [-1, 0] });
    i.meet(P, b, '정혼자'); b.rels = b.rels.filter(r => r !== '아는 사람'); b.bond = 5; b.why = why[0];
    h.betroth = { id: b.id, y: P.year, why: why[1], k: why[0] };
  }
  const B = h.betroth, mf = P.member && i.facDef(P.member.fid), inSect = !!(mf && mf.lad === 'sect' && P.member.kind === '정식' && P.member.disc !== '속가제자' && !P.flags.ronin);
  /* 집을 떠나 떠도는 몸에게는 부모가 앉혀 놓고 말할 수 없다. 서신으로 온다(2026-12-16 정독: 강호를 떠도는데 「아버지가 나를 불러 앉혔다」, 이미 떠나 있는데 「집을 나간다」) */
  const away = !inSect && (P.place !== P.home || !!P.flags.leftHome || !!P.flags.ronin || P.plan === '강호 유람'), sm = inSect ? '산문으로' : '머무는 곳으로', dn = inSect ? '내려와' : '돌아와';
  const far = inSect || away, unbind = () => { h.betroth = null; b.rels = (b.rels || []).filter(r => r !== '정혼자'); if (!b.rels.length) b.rels.push('아는 사람'); };
  // 장면은 src/data/scenes/act_vow.js의 vow_match
  yield* scene(P, 'vow_match', again ? '정혼의 결판' : '정혼', b, { k: B.k, again: !!again, rice: !!B.rice, away: far, lv: !!lv, pact: B.k === '맹약' && pw.high, top: pw.top, meF: P.sex === 'f', dad: has(fa, '아버지'), fm: ((fa.bond || 0) - 50) / 6 - (B.k === '목숨' ? 10 : 0), why: B.why, mate: B.k === '맹약' ? LV().mateLine(b) : '',
    cast: Object.assign({ fa }, lv && { lv }), label: Object.assign({ fa: kin(P, fa), org: b.org || '그 집안', age: LIFE.ageWord(b.age), at: inSect ? '산문으로' : '머무는 곳으로' }, lv && { lv: lv.name }), go: {
      yes: function* () {
        if (lv) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -35); }
        b.rels = b.rels.filter(r => r !== '정혼자');
        if (!(yield* marry(P, b, '정혼'))) return false;
        if (B.k === '맹약') b.allyWed = b.fid || true; // 두 집이 맹약으로 맺은 혼인(원장 L-A362)
        h.betroth = null; bump(fa, 10); if (B.k === '빚' && P.house) P.house.w += 5;
        if (lv || P.R() < 0.5) { b.forced = true; b.bond = Math.min(b.bond, 15); gain(P, '정 없는 혼인', '부모가 정한 사람과 혼인했다'); }
        return true;
      },
      free: function* () { h.betroth = null; b.rels = ['아는 사람']; bump(fa, -6); bump(lv, 10); },
      rage: function* () { bump(fa, -12); B.until = P.year + 1; },
      elope: function* () { yield* elope(P, lv, fa, b); },
      hold: function* () { B.until = P.year + 1; },
      pact: function* (c, P2, w) { if (w) { h.betroth = null; b.rels = ['아는 사람']; if (B.fid) i.repAdd(P, B.fid, 10); bump(fa, 2); } else { B.until = P.year + 1; bump(fa, -5); } },
      no: function* () { unbind(); bump(fa, -10); if (B.k === '맹약' && B.fid) i.repAdd(P, B.fid, pw.top ? -8 : 0); if (LIFE.CN) LIFE.CN.shut(P, b); },
      wait: function* () { B.until = P.year + 1; B.rice = !far; bump(fa, -3); bump(b, 3); },
      out: function* () { if (!far) { yield* elope(P, null, fa, b); return; } unbind(); b.grudge = (b.grudge || 0) + 1; for (const p of parents(P).filter(alive)) bump(p, -20); },
    } });
}
function* elope(P, lv, fa, b) {
  const h = st(P), i = I();
  h.betroth = null; if (b) { b.rels = (b.rels || []).filter(r => r !== '정혼자').concat('아는 사람'); b.grudge = (b.grudge || 0) + 1; }
  for (const p of parents(P).filter(alive)) bump(p, -25);
  h.leftHome = P.year; P.flags.awayTil = P.year + 3; // 집을 나온 두 해는 문파로도 돌아가지 않는다(life.js sectReturn)
  const to = i.nearPlace(P, 160); if (to) i.moveTo(P, to);
  if (lv) { yield* marry(P, lv, '도피'); say(P, `${i.placeName ? i.placeName(P.place) : '낯선 고을'}에서 빌린 방은 문이 잘 닫히지 않았다. ${J(lv.name, '이가')} 문고리를 끈으로 묶었다. 아침에 풀 때는 둘이 같이 매달려야 했다.`, 'love'); }
  else say(P, `해가 뜰 무렵 ${i.placeName ? i.placeName(P.place) : '낯선 고을'} 어귀에 닿았다. 보따리를 풀어 보니 언제 넣었는지 모르는 주먹밥이 셋 들어 있었다.`, 'big');
  if (fa) h.reconcile = { id: fa.id, y: P.year };
}
// 집을 나간 뒤 몇 해: 부모와의 화해
function* reconcile(P) {
  const h = st(P), fa = byId(P, h.reconcile.id);
  if (!fa || !alive(fa)) { h.reconcile = null; return false; }
  if (P.year - h.reconcile.y < 3 || P.R() >= 0.3) return false;
  h.reconcile = null;
  const kid = P.bonds.find(b => alive(b) && has(b, '자식') && (b.age || 0) < 10);
  yield* scene(P, 'vow_home', '고향에서 온 기별', fa, { kid: !!kid, can: !(P.flags.jinsan > P.year), cast: Object.assign({ fa }, kid && { kid }), label: Object.assign({ fa: kin(P, fa), yrs: LIFE.yearsWord(P.year - (h.leftHome || P.year - 3)) }, kid && { kid: kid.name }), go: {
    home: function* () { bump(fa, 30); if (kid) bump(kid, 3); fa.careY = P.year; }, letter: function* () { bump(fa, 8); }, no: function* () { fa.leftY = P.year; },
  } });
  return true;
}
// 빚 대신 혼인: 가난한 집의 딸(나 또는 누이)을 고을 토호가 빚 대신 데려가려 한다
function* debtAsk(P) {
  const h = st(P), i = I();
  const sis = P.bonds.find(b => alive(b) && has(b, '형제자매') && b.sex === 'f' && (b.age || 0) >= 15 && (b.age || 0) <= 22 && !b.married);
  const me = P.sex === 'f' && P.age >= 15 && P.age <= 22 && !spouseOf(P);
  if (!me && !sis) return false;
  /* 집안 빚은 부모가 곁에 있는 집의 일이다(2026-12-09 감사: 신단에 바쳐진 고아에게 「부모님은 고개를 들지 못했다」). 산문·교단에 사는 몸에게도 오지 않는다 */
  if (!P.bonds.some(b => alive(b) && !b.apart && !b.missing && (has(b, '아버지') || has(b, '어머니'))) || (P.member && !['고용', '객경'].includes(P.member.kind))) return false;
  const who = me ? null : sis, lord = npc(P, '고을 토호', 'm', { age: 40 + Math.floor(P.R() * 15), band: [0, 1] });
  lord.men = 4 + Math.floor(P.R() * 5); i.meet(P, lord, '아는 사람'); h.debt = { lord: lord.id, y: P.year, who: who ? who.id : 'me' };
  yield* scene(P, 'vow_debt', '빚 문서', lord, { me: !who, rich: P.wealth >= 8, price: i.money(8), blade: P.realm >= 2, mom: !!mother(P), dad: !!father(P), cast: who ? { tg: who } : {}, label: { tg: who ? `${kin(P, who)} ${who.name}` : '나' }, go: {
    pay: function* () { P.wealth -= 8; h.debt = null; for (const p of parents(P)) bump(p, 15); if (who) bump(who, 25); },
    year: function* () { h.debt.due = P.year + 1; },
    talk: function* (c, P2, w) { h.debt.due = P.year + (w ? 2 : 1); if (!w) lord.grudge = (lord.grudge || 0) + 1; },
    raid: function* () { const r = yield* i.fightAsk(P, lord, '토호의 장원'); if (!P.alive) return false;
      if (r && r.win) { h.debt = null; lord.grudge = 3; if (who) bump(who, 30); for (const p of parents(P)) bump(p, 5); i.addFame(P, 8); P.flags.lordFoe = { id: lord.id, y: P.year, why: 'raid' }; return true; }
      h.debt.due = P.year; return false; },
    fall: function* () { yield* debtFall(P); },
  } });
  return true;
}
function* debtFall(P) {
  const h = st(P), i = I(), d = h.debt; if (!d) return;
  const lord = byId(P, d.lord); h.debt = null; if (P.house) P.house.w += 3;
  if (d.who === 'me') { if (lord) { lord.rels = lord.rels.filter(r => r !== '아는 사람'); if (yield* marry(P, lord, '빚')) { lord.forced = true; lord.bond = -10; gain(P, '정 없는 혼인', '빚 대신 토호의 첩이 되었다'); } } say(P, `가마에 오르는데 ${mother(P) ? '어머니가' : '아버지가'} 내 신을 품에 안고 놓지 않았다. 맨발로 탔다.`, 'ng'); }
  else { const s = byId(P, d.who); if (s) { s.married = P.year; s.home = lord ? lord.home : s.home; bump(s, -10); s.sold = P.year; say(P, `${J(s.name, '이가')} 토호 집 가마에 올랐다. 떠나기 전에 부엌 어디에 소금이 있는지 나에게 일러 주었다. 자기만 알던 자리였다.`, 'ng'); } }
}
function* debtDue(P) {
  const h = st(P), d = h.debt, lord = byId(P, d.lord);
  if (!lord || !alive(lord)) { h.debt = null; return false; }
  if (P.year < d.due) return false;
  if (P.wealth >= 8) { P.wealth -= 8; h.debt = null; for (const p of parents(P)) bump(p, 15); const s = d.who !== 'me' && byId(P, d.who); if (s) bump(s, 25); say(P, `약조한 날 ${lord.name}의 대문 앞에 돈을 내려놓았다. 문서를 받아 그 집 등불에 대고 태웠다. 재는 그 집 마당에 떨어졌다.`, 'big'); return true; }
  say(P, '약조한 날 아침에 모은 돈을 다시 세었다. 어젯밤에 센 것과 같았다. 고개 너머에서 가마가 오고 있었다.', 'ng'); yield* debtFall(P); return true;
}
// 토호와 맞선 뒤: 관아에 손을 써 앙갚음한다
function* lordRevenge(P) {
  const lf = P.flags.lordFoe, lord = lf && byId(P, lf.id); const i = I();
  if (!lord || !alive(lord)) { P.flags.lordFoe = null; return false; }
  if (P.year - lf.y < 1 || P.R() >= 0.5) return false;
  P.flags.lordFoe = null;
  { const hf = P.member && i.facDef(P.member.fid); if (hf && hf.lad === 'clan' && ['직계', '방계'].includes(P.member.kind)) return false; } // 고을 토호가 세가의 핏줄(직계·방계)에게 누명을 씌워 식구를 끌고 가지 못한다. 세가가 가만있지 않는다(원장 L-A416)
  yield* scene(P, 'vow_lord', '토호의 앙갚음', lord, { raid: lf.why === 'raid' || !lf.why, rich: P.wealth >= 6, price: i.money(6), blade: P.realm >= 3, label: { who: father(P) ? kin(P, father(P)) : mother(P) ? kin(P, mother(P)) : '식구' }, go: {
    stand: function* (c, P2, w) { if (w) { lord.alive = false; lord.died = P.year; i.addFame(P, 10); } else P.wealth = Math.max(0, P.wealth - 5); },
    coin: function* () { P.wealth -= 6; lord.grudge = (lord.grudge || 0) + 1; },
    night: function* () { yield* i.applyFx(P, ['align-10']); lord.alive = false; lord.died = P.year; },
  } });
  return true;
}
// 사문의 정략혼: 동맹을 굳히려 어른들이 혼인을 정한다
function* sectMatch(P) {
  const i = I(), m = P.member, f = m && i.facDef(m.fid); if (!f) return false;
  const near = i.nearFactions ? i.nearFactions(P, x => x.id !== f.id && (x.cat === '세가' || x.t === '정' || x.lad === 'clan')) : [];
  const o = near && near.length ? pk(P, near) : null; if (!o) return false;
  const pw = powOf(P), fit = LV() && LV().high(P) ? LV().fitMate(P, { fid: o.id }) : null; // 처지가 높으면 그쪽에서도 이름 있는 자제를 내놓는다(2026-12-09)
  const mate = fit || npc(P, `${o.n}의 ${P.sex === 'm' ? '규수' : '공자'}`, P.sex === 'm' ? 'f' : 'm', { age: Math.max(17, P.age + Math.floor(P.R() * 6) - 3) }); mate.org = o.n; mate.fid = o.id;
  const lv = lovers(P)[0];
  st(P).smAsked = P.year;
  const so = (d, w) => { if (LIFE.ORG) LIFE.ORG.st(P, d, w); }, sm = m.st ?? 30, NO = '사문이 정한 혼인을 마다했다';
  // 장면은 src/data/scenes/act_vow.js의 vow_sect
  yield* scene(P, 'vow_sect', '사문이 정한 혼인', mate, { lv: !!lv, high: pw.high, top: pw.top, sure: sm >= 60, sm: (sm - 50) / 4, mate: fit ? LV().mateLine(mate) : `상대는 ${o.n} 사람 ${J(mate.name, '이라').replace(/이라$|라$/, '')}`, cast: lv ? { lv } : {}, label: Object.assign({ sect: f.n, org: o.n, elder: '어른' }, lv && { lv: lv.name }), go: {
    yes: function* () {
      if (lv) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -40); }
      if (!(yield* marry(P, mate, '정략'))) return false;
      mate.allyWed = o.id; // 두 문이 손잡은 징표로 맺은 혼인(원장 L-A362: 뒤에 「다른 편의 사람」 갈림이 이 짝에게 붙었다)
      i.repAdd(P, o.id, 15); so(10, '사문이 정한 혼인을 받아들였다');
      if (lv || P.R() < 0.5) { mate.forced = true; mate.bond = Math.min(mate.bond || 0, 12); gain(P, '정 없는 혼인', '사문이 정한 혼인을 했다'); }
      return true;
    },
    lover: function* (c, P2, w) { if (w) bump(lv, 12); else so(-8, NO); },
    pact: function* (c, P2, w) { if (w) { i.repAdd(P, o.id, 10); so(4, '혼인 대신 맹약을 세웠다'); } else so(-6, NO); },
    no: function* () { so(pw.top ? -4 : -12, NO); i.repAdd(P, o.id, -5); },
  } });
  return true;
}
// 권세가가 정인을 탐낸다
function* covet(P) {
  const i = I(), lv = lovers(P)[0]; if (!lv || spouseOf(P)) return false;
  const lord = npc(P, pk(P, ['현령의 아들', '고을 토호의 아들', '세도가의 조카']), lv.sex === 'f' ? 'm' : 'f', { age: 22 + Math.floor(P.R() * 10), band: [0, 1] }); lord.men = 3 + Math.floor(P.R() * 4);
  st(P).covetY = P.year;
  const foe = why => { i.meet(P, lord, '아는 사람'); lord.grudge = (lord.grudge || 0) + 1; P.flags.lordFoe = { id: lord.id, y: P.year, why }; };
  yield* scene(P, 'vow_covet', '탐내는 자', lv, { k: P.realm >= 2 ? '위협' : '언변', cast: { lord }, label: { lr: lord.role, lord: lord.name }, go: {
    wed: function* () { if (!(yield* marry(P, lv, '정인'))) return false; foe('wed'); return true; },
    warn: function* (c, P2, w) { if (w) bump(lv, 15); else foe('warn'); },
    run: function* () { const to = i.nearPlace(P, 160); if (to) i.moveTo(P, to); const w = yield* marry(P, lv, '도피'); bump(lv, 10); return w; },
    back: function* () { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -50); gain(P, '그리움', '지키지 못한 사람이 있다'); },
  } });
  return true;
}

// ---------- 4. 정 없이 시작한 혼인 ----------
// 장면은 src/data/scenes/act_vow.js의 vow_cold
const COLD = [
  { t: '각방', k: 'rooms', need: (P, sp) => !sp.kidWarm && !P.bonds.some(b => (b.rels || []).includes('자식') && b.alive !== false) }, /* 아이를 낳고도 「아직 따로 잔다」(2026-12-16 정독) */
  { t: '상대의 옛사람', k: 'past', need: (P, sp) => !sp.pastSeen, pre: (P, sp) => { sp.pastSeen = true; return { x: npc(P, pk(P, ['옛 정인', '어릴 적 정혼자']), sp.sex === 'f' ? 'm' : 'f', { age: sp.age || 25 }) }; } },
  { t: '끝내 남남', k: 'end', need: (P, sp) => P.year - (P.married || P.year) >= 8 && (sp.bond || 0) < 20 },
];
const splitUp = (P, sp) => { sp.rels = sp.rels.filter(r => r !== '배우자' && r !== '가족').concat('옛 배우자'); sp.family = false; P.spouse = null; lose(P, '정 없는 혼인', '혼인을 풀었다'); };
function* coldYear(P, sp) {
  if (!sp.forced) return false;
  const kidNew = P.bonds.find(b => has(b, '자식') && b.since === P.year);
  if (kidNew && !sp.kidWarm) { sp.kidWarm = true; bump(sp, 12); say(P, `아이가 태어났다. 아이를 안은 ${J(sp.name, '이가')} 처음으로 나를 보고 웃었다.`, 'love'); return true; }
  /* 정 없이 시작한 혼인에도 끝이 있다. 정이 들면 풀리고, 여러 해 그대로면 그대로 굳는다(2026-12-16 정독: 「각방」이 일곱 번) */
  if (sp.coldDone) return false;
  if ((sp.bond || 0) >= 45) { sp.coldDone = 'warm'; say(P, `${J(sp.name, '이가')} 생선 가시를 발라 내 밥그릇에 얹었다. 그러고는 저도 놀란 얼굴을 했다. 둘 다 아무 말 하지 않고 먹었다.`, 'love'); return true; }
  if ((sp.coldN || 0) >= 4) { sp.coldDone = 'settled'; say(P, `${J(sp.name, '과와')} 나는 올해도 겸상을 하지 않았다. 다만 내가 늦는 날이면 밥그릇이 아랫목에 묻혀 있었다. 누가 묻었는지는 서로 말하지 않는다.`, 'muted'); return true; }
  if (P.R() >= 0.4) return false;
  const used = sp.coldEv || (sp.coldEv = {});
  const l = COLD.filter(e => (!e.need || e.need(P, sp)) && !(used[e.t] > P.year - 5)); if (!l.length) return false;
  const e = pk(P, l), c = e.pre ? e.pre(P, sp) : {}; used[e.t] = P.year; sp.coldN = (sp.coldN || 0) + 1;
  yield* scene(P, 'vow_cold', e.t, sp, { k: e.k, cast: c.x ? { x: c.x } : {}, label: Object.assign({ yrs: LIFE.yearsWord(Math.max(1, P.year - (P.married || P.year - 1))) }, c.x && { x: c.x.name, xr: c.x.role }), go: {
    up: function* (c2, P2, d) { bump(sp, d); }, drift: function* () { bump(sp, -6); P.flags.tempY = 0; },
    free: function* () { bump(sp, 20); splitUp(P, sp); }, part: function* () { splitUp(P, sp); },
  } });
  return true;
}

// ---------- 5. 친척과 늙은 부모 ----------
function* kinYear(P) {
  const i = I(), rel = P.bonds.filter(b => b.kinOf);
  // 친척 어른의 부고
  const old = rel.find(b => alive(b) && (b.age || 0) >= 68 && P.R() < ((b.age || 0) - 62) * 0.02);
  if (old) {
    old.alive = false; old.died = P.year;
    const side = parents(P).find(p => has(p, old.kinOf) && alive(p));
    if (old.heard || P.age < 12) { say(P, `${old.kinOf === '어머니' ? '외가' : '친가'}에서 부고가 왔다. ${old.role} ${J(old.name, '이가')} 세상을 떠났다.${old.heard && old.lastPhysical == null /* 장면에서 한 번이라도 마주쳤으면 「뵙지 못했다」가 아니다(원장 L-A365) */ ? ' 끝내 얼굴을 뵙지 못했다.' : ''}${side ? ` ${J(kin(P, side), '은는')} 사흘을 앓았다.` : ''}`, 'muted'); return false; }
    yield* scene(P, 'kin_death', '부고', old, { mater: old.kinOf === '어머니', can: !P.captivity && !P.jail && P.hurt < 2 && !(P.career === 'military' && P.military?.onDuty), label: Object.assign({ old: old.role }, side && { side: kin(P, side) }), go: {
      go: function* () { if (side) bump(side, 8); P.wealth = Math.max(0, P.wealth - 1); if (old.role === '할아버지' && rel.some(b => b.role === '큰아버지' && alive(b)) && father(P)) st(P).estate = P.year; },
      money: function* () { P.wealth = Math.max(0, P.wealth - 1); if (side) bump(side, -2); },
      no: function* () { if (side) bump(side, -6); },
    } });
    return true;
  }
  // 할아버지가 남긴 땅: 큰아버지와 아버지
  if (st(P).estate && P.year - st(P).estate <= 2 && P.R() < 0.5) {
    st(P).estate = null; const un = rel.find(b => b.role === '큰아버지' && alive(b)), fa = father(P); if (!un || !fa) return false;
    yield* scene(P, 'vow_land', '할아버지가 남긴 땅', un, { cast: { fa }, label: { fa: kin(P, fa) }, go: {
      side: function* () { bump(fa, 10); bump(un, -15); if (P.house) P.house.w += 3; },
      calm: function* (c, P2, w) { if (w) { bump(un, 12); bump(fa, 5); } else bump(un, -5); }, none: function* () { bump(fa, -4); },
    } });
    return true;
  }
  // 돈을 꾸러 온 친척
  const poor = rel.find(b => alive(b) && !b.heard && !b.loanY && !/할/.test(b.role));
  if (poor && P.age >= 22 && P.wealth >= 6 && P.R() < 0.12) {
    poor.loanY = P.year;
    yield* scene(P, 'kin_loan', '찾아온 친척', poor, { label: { role: poor.role }, go: {
      lend: function* () { P.wealth -= 4; bump(poor, 15); poor.owe = P.year; },
      bit: function* () { P.wealth -= 1; bump(poor, 3); },
      no: function* () { bump(poor, -12); const s = parents(P).find(p => has(p, poor.kinOf) && alive(p)); if (s) bump(s, -3); },
    } });
    return true;
  }
  // 꾸어 준 돈: 몇 해 뒤 갚거나 끝내 갚지 못한다
  const debtor = rel.find(b => b.owe && P.year - b.owe >= 3);
  if (debtor) { debtor.owe = null; if (alive(debtor) && (debtor.bond || 0) >= 30 && P.R() < 0.6) { P.wealth += 5; bump(debtor, 8); say(P, `${debtor.role} ${J(debtor.name, '이가')} 꾸어 간 돈에 쌀 두 섬을 얹어 보내왔다. "그때 네가 아니었으면."`, 'bond'); } else say(P, `${debtor.role} ${J(debtor.name, '이가')} 꾸어 간 돈은 끝내 돌아오지 않았다. 따지지 않기로 했다.`, 'muted'); return false; }
  // 앓는 부모
  const sick = parents(P).find(p => alive(p) && (p.age || 0) >= 58 && !p.sickY && P.age >= 18 && p.contact !== 'lost'); /* 28단계: 소식이 끊긴 집의 병은 들려오지 않는다 */
  if (sick && P.R() < 0.15) {
    sick.sickY = P.year; const away = P.place !== sick.home;
    yield* scene(P, 'kin_sick', '앓는 부모', sick, { away, member: !!P.member, label: { k: kin(P, sick) }, go: {
      care: function* () { sick.careY = P.year; bump(sick, 15); P.flags.careYear = P.year; if (P.member && LIFE.ORG) LIFE.ORG.st(P, -3, '부모를 모시느라 사문을 비웠다'); },
      money: function* () { P.wealth -= 3; bump(sick, 5); },
      month: function* () { sick.careY = P.year; bump(sick, 9); },
      left: function* () { sick.leftY = P.year; bump(sick, -8); },
      die: function* () { sick.alive = false; sick.died = P.year; },
    } });
    return true;
  }
  return false;
}

// ---------- 해마다 ----------
// 정혼은 혼인이나 헤어짐이나 죽음으로 끝난다. 결판이 나지 못한 채 남은 정혼을 거둔다. 예전 저장본에 남은 것도 여기서 풀린다
function settle(P) {
  const h = st(P), sp = spouseOf(P), l = P.bonds.filter(b => (b.rels || []).includes('정혼자')); if (!l.length && !h.betroth) return;
  const B = h.betroth, old = father(P) || mother(P);
  if (B) { const b = byId(P, B.id); if (!b || !alive(b) || sp || !old || P.age > 40) h.betroth = null; else if (!B.until && P.year - (B.y || 0) >= 1) B.until = P.year; }
  for (const b of l) {
    if (h.betroth && h.betroth.id === b.id || !alive(b)) continue; b.rels = b.rels.filter(r => r !== '정혼자'); if (!b.rels.length) b.rels.push('아는 사람'); if (sp === b) continue;
    say(P, sp ? `${b.name}네 집에서 사주단자를 돌려보냈다. 그 집과 맺은 정혼은 없던 일이 되었다.` : `${b.name}네 집과 오가던 말이 끊겼다. 보관하던 사주단자는 인편에 돌려보냈다.`, 'bond');
  }
}
H.year = function* (P) {
  if(P.alive&&(P.captivity||P.jail)&&LIFE.CONT)yield*LIFE.CONT.mournKnown(P);
  if (!P.alive || P.captivity||P.jail) return;
  upkeep(P); settle(P);
  if (P.age < 14 || !LIFE.DIR.room(P, 3)) return;
  const h = st(P), sp = spouseOf(P);
  // 걸려 있는 결판부터
  if (h.debt && h.debt.due && (yield* debtDue(P))) return upkeep(P);
  if (h.betroth && h.betroth.until && P.year >= h.betroth.until) { const b = byId(P, h.betroth.id); if (!b || !alive(b) || sp || !(father(P) || mother(P))) h.betroth = null; else { yield* betrothAsk(P, true); return upkeep(P); } }
  if (P.flags.lordFoe && (yield* lordRevenge(P))) return;
  if (h.reconcile && (yield* reconcile(P))) return;
  if (h.ux && (yield* uxYear(P))) return upkeep(P);
  if (sp && sp.forced && (yield* coldYear(P, sp))) return upkeep(P);
  if (yield* kinYear(P)) return upkeep(P);
  if (sp || monk(P) || noWed(P)) return;
  // 새로 들어오는 혼사: 처지마다 까닭이 있는 것만
  const r = P.R() * (P.v2 ? 0.42 : 1) /* 이 자리까지 오는 해가 줄어서(src/engine/events/director.js) 혼담의 수를 맞춘다 */, fa = father(P), poorHouse = P.house && P.house.lv === 0;
  const noSon = !P.bonds.some(b => alive(b) && has(b, '형제자매') && b.sex === 'm');
  // 「어려서 맺은 정혼」을 타고났으면 그 정혼이 먼저 온다. 정혼이 걸려 있는 동안 데릴사위·사문의 혼담은 들이지 않는다(원장 L-A361)
  const kidVow = hasT(P, '어려서 맺은 정혼');
  if (kidVow && (fa || mother(P)) && P.age >= 20 && P.age <= 26 && !h.betroth && !h.betrothDone && r < 0.35) { h.betrothDone = true; yield* betrothAsk(P, false); return upkeep(P); }
  if (h.betroth && (h.betroth.until || P.year - (h.betroth.y || 0) <= 3)) return;
  if (P.sex === 'f' && fa && noSon && P.age >= 16 && P.age <= 24 && !h.uxAsked && r < 0.08) { yield* inMateAsk(P); return upkeep(P); }
  if (P.sex === 'm' && P.age >= 18 && P.age <= 32 && !h.uxAsked && (P.wealth <= 3 || I().stageOf(P.fame) <= 1) && r < 0.05) { yield* uxAsk(P); return upkeep(P); }
  if ((fa || mother(P)) && P.age >= 20 && P.age <= 26 && !h.betroth && !h.betrothDone && r < 0.07) { h.betrothDone = true; yield* betrothAsk(P, false); return upkeep(P); }
  if (poorHouse && !h.debt && !h.debtDone && r < 0.06) { h.debtDone = true; if (yield* debtAsk(P)) return upkeep(P); }
  if (P.member && P.member.rank >= 1 && P.age >= 18 && P.age <= 35 && !h.smAsked && r < 0.05) { if (yield* sectMatch(P)) return upkeep(P); }
  if (lovers(P).length && !h.covetY && P.R() < 0.05 && I().stageOf(P.fame) <= 1) { yield* covet(P); upkeep(P); }
};
// 시험 도구(tests/checks/check_house.js)가 갈래마다 직접 돌려 본다
H._t = { uxAsk, inMateAsk, betrothAsk, debtAsk, sectMatch, covet, uxYear, coldYear, kinYear, lordRevenge, reconcile, debtDue };
H.status = function (P) {
  const h = P.hh || {}, sp = spouseOf(P), out = [];
  if (h.ux) out.push(`${h.ux.house}의 데릴사위 · ${h.ux.face >= 60 ? '처가에서 낯이 선다' : h.ux.face >= 30 ? '처가의 눈치를 본다' : '처가에서 낯을 들기 어렵다'}${h.ux.clause && !h.ux.sonDone ? ' · 첫아들은 처가 성을 잇기로 했다' : ''}`);
  if (h.inMate) out.push('집에 사위를 들였다 · 아이는 내 성을 잇는다');
  if (sp && sp.forced) out.push(`${J(sp.name, '과와')} 정 없이 시작한 혼인 · ${(sp.bond || 0) >= 50 ? '이제는 정이 들었다' : (sp.bond || 0) >= 25 ? '정이 조금씩 붙는다' : (sp.bond || 0) >= 0 ? '아직 서먹하다' : '한 상에 앉아도 말이 없다'}`);
  if (h.betroth) { const b = byId(P, h.betroth.id); if (b) out.push(`정혼자 ${b.name}${h.betroth.until ? ` · ${LIFE.whenWord(P, h.betroth.until)} 결판` : ''}`); }
  if (h.debt) out.push(`집안 빚 문서${h.debt.due ? ` · ${LIFE.whenWord(P, h.debt.due)}까지 ${I().money(8)}` : ''}`);
  { const pg = LV() && LV().pregStatus(P); if (pg) out.push(pg); } // 잉태가 보인다(2026-12-09)
  return out;
};
})();
