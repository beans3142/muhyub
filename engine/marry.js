// 26단계 집안 일(docs/p26-orgs.md 7장). LIFE.HOUSE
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
const bump = (n, d) => { if (n) n.bond = Math.max(-100, Math.min(100, (n.bond || 0) + d)); };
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
const monk = P => { const f = P.member && I().facDef(P.member.fid); return !!(f && f.rel === '불'); };
// 혼인을 금하는 사문(객경은 예외): 새 혼담을 들이지 않는다. 사문에 매인 몸에게 부모가 정혼을 들이밀지 않는다
const noWed = P => { const m = P.member; if (!m || m.kind === '객경') return false; const f = I().facDef(m.fid); return !!(f && (f.rules || []).includes('혼인 금지')); };
const dot = w => (w && !/[.!?]$/.test(w) ? w + '.' : w);
const gain = (P, n, w) => I().gainTrait(P, n, dot(w));
const lose = (P, n, w) => I().loseTrait(P, n, dot(w));
function* ask(P, title, text, n, opts) {
  const l = opts.filter(o => !o.need || o.need(P, n)); if (!l.length) return;
  const ch = P.auto ? LIFE.autoPick(P, l) : yield { ask: title, text, month: P.month, who: n, npc: /^정혼/.test(title) ? n : undefined /* 그 자리에 없는 사람이다. 곁말을 붙이지 않는다 */, options: l.map(o => [o.t, typeof o.h === 'function' ? o.h(P) : (o.h || '')]) };
  say(P, text); say(P, `▸ ${l[ch].t}`, 'pick');
  if (n) (n.log = n.log || []).push(`${P.age}세 · ${title}`);
  yield* l[ch].go(P, n);
}
// 처지(2026-12-09 사용자 불만: 천하제일인·명문 직계에게 집안이 한참 아래 사람을 짝으로 들이민다). engine/romance.js LOVE.stand·fitMate·pow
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
  if (hasT(P, '정 없는 혼인') && (!sp || (sp.bond || 0) >= 50)) { lose(P, '정 없는 혼인', sp ? '어느새 정이 들었다' : '그 혼인은 끝났다'); if (sp) { sp.forced = false; say(P, `언제부터였는지 모른다. ${J(sp.name, '이가')} 늦으면 문간을 내다보게 되었다.`, 'love'); } }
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
  const f = rich && W.FACTIONS ? pk(P, W.FACTIONS.filter(x => x.cat === '세가')) : null;
  const sur = f ? (f.sur || f.n[0]) : pk(P, ['진', '왕', '조', '심', '육', '하', '방', '두']);
  const house = f ? f.n : `${sur}씨 댁`;
  const fa = npc(P, '장인', 'm', { surname: sur, age: 52 + Math.floor(P.R() * 10) });
  const bride = npc(P, `${house}의 외동딸`, 'f', { surname: sur, age: Math.max(16, P.age - 2 - Math.floor(P.R() * 4)) });
  if (f) { fa.org = bride.org = f.n; fa.fid = bride.fid = f.id; }
  return { f, sur, house, fa, bride, why: f ? `${f.n}의 방계 어른 가운데 아들 없이 딸 하나만 둔 집이 있다` : pk(P, [`고을에서 손꼽히는 ${sur}씨 댁은 논이 백 마지기인데 아들이 없다`, `객잔과 포목점을 가진 ${sur}씨 댁 어른이 늦도록 아들을 보지 못했다`, `${sur}씨 댁은 대대로 약방을 했는데 대를 이을 아들이 없다`]) };
}
function* uxAsk(P) {
  const h = st(P), i = I(), o = uxOffer(P), lv = lovers(P)[0], fa = father(P);
  h.uxAsked = P.year;
  const text = `${o.why}. 그 집 어른 ${J(o.fa.name, '이가')} 중매인을 보내왔다. 외동딸 ${o.bride.name}(${o.bride.age}살)의 짝으로 나를 데릴사위로 들이고 싶다 한다. 처가에 들어가 살고, 첫아들은 처가의 성을 잇는다는 조건이다.${lv ? ` 내게는 ${J(lv.name, '이가')} 있다.` : ''}${fa ? ` ${J(kin(P, fa), '은는')} 아직 모르신다.` : ''}`;
  yield* ask(P, '데릴사위 혼담', text, o.bride, [
    { t: '받아들인다', h: '처가에 들어가 산다. 살림은 넉넉해지지만 처가에서 내 말은 가볍다', go: function* (P) {
      if (lv) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -40); say(P, `${J(lv.name, '은는')} 그 소식을 남에게서 들었다. 다시는 찾아오지 않았다.`, 'ng'); }
      i.meet(P, o.fa, '장인어른'); o.fa.bond = 20;
      if (!(yield* marry(P, o.bride, '데릴사위'))) return;
      o.bride.bond = Math.max(o.bride.bond || 0, 25); o.bride.uxHome = true;
      h.ux = { y: P.year, sur: o.sur, house: o.house, fid: o.f ? o.f.id : null, fa: o.fa.id, face: 30, clause: true };
      P.wealth += 3; if (o.f) i.repAdd(P, o.f.id, 10);
      gain(P, '데릴사위', `${o.house}에 데릴사위로 들어갔다`);
      if (fa) { bump(fa, -10); say(P, `${J(kin(P, fa), '은는')} 혼례 내내 말이 없었다. 돌아가는 길에 "제 성도 못 물려줄 자식을 키웠구나" 한마디를 남겼다.`, 'muted'); }
    } },
    { t: '첫아들은 내 성을 잇게 해 달라고 청한다', h: '언변. 붙으면 약조 없이 들어간다. 지면 혼담이 깨진다', go: function* (P) {
      if (ok(P, '언변', 55, o.f ? -5 : 0)) {
        i.meet(P, o.fa, '장인어른'); o.fa.bond = 10;
        if (!(yield* marry(P, o.bride, '데릴사위'))) return;
        h.ux = { y: P.year, sur: o.sur, house: o.house, fid: o.f ? o.f.id : null, fa: o.fa.id, face: 20, clause: false };
        P.wealth += 2; gain(P, '데릴사위', `${o.house}에 데릴사위로 들어갔다`);
        say(P, `${J(o.fa.name, '이가')} 한참 수염을 쓸다가 고개를 끄덕였다. "배짱은 있구먼." 처가 사람들은 그 말을 오래 곱씹었다.`, 'ok');
      } else say(P, `${J(o.fa.name, '이가')} 중매인을 불러들였다. "사위가 조건을 다는 집은 없네." 혼담은 거기서 끝났다.`, 'muted');
    } },
    { t: '거절한다', go: function* (P) { if (fa) bump(fa, 3); say(P, pk(P, ['사내가 처가살이를 할 수는 없다고 했다. 중매인은 혀를 차며 돌아갔다.', '좋은 자리라는 것은 알았다. 그래도 내 이름으로 살고 싶었다.']), 'muted'); } },
  ]);
}
// 여자 주인공: 아들 없는 내 집이 사위를 들이려 한다
function* inMateAsk(P) {
  const h = st(P), i = I(), fa = father(P), lv = lovers(P).find(b => b.sex === 'm');
  h.uxAsked = P.year;
  const hf = hiHouse(P), pw = powOf(P), fit = hf && LV().fitMate(P);
  if (fit && /공자|소가주/.test(fit.role)) fit.role = `${fit.org}의 셋째 공자`;
  const cand = fit || npc(P, pk(P, ['가난한 서생', '떠돌이 무인', '이웃 고을 소작인의 셋째 아들']), 'm', { age: P.age + 1 + Math.floor(P.R() * 5), band: [-1, 0] });
  const text = fit
    ? `${hf.n}에 대를 이을 아들이 없다. ${J(kin(P, fa), '이가')} 사위를 들여 대를 잇겠다며 ${fit.org}에 사람을 보냈고, 그쪽에서 ${J(fit.name, '을를')} 내주겠다는 답이 왔다. ${LV().mateLine(fit)}. ${fit.matchWhy}. 아들을 남의 집에 들이는 일이니 두 집안의 약조나 다름없다.${lv ? ` 그런데 내 마음에는 ${J(lv.name, '이가')} 있다.` : ''}`
    : `집에 아들이 없다. ${J(kin(P, fa), '이가')} 대를 이을 데릴사위를 들이겠다며 ${cand.role} ${J(cand.name, '을를')} 집에 들였다. 성실하다는 말은 들었다.${lv ? ` 그런데 내 마음에는 ${J(lv.name, '이가')} 있다.` : ''}`;
  yield* ask(P, '집에 들일 사위', text, cand, [
    { t: '아버지 뜻을 따른다', go: function* (P) {
      if (lv) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -30); }
      if (!(yield* marry(P, cand, '집에 들인 사위'))) return;
      h.inMate = true; bump(fa, 12); cand.bond = 15;
      if (lv || P.R() < 0.4) { cand.forced = true; gain(P, '정 없는 혼인', '아버지가 고른 사람과 혼인했다'); }
      say(P, '혼례는 우리 집 마당에서 치렀다. 신랑이 처음으로 우리 집 문지방을 넘으며 고개를 숙였다.', 'love');
    } },
    { t: `${lv ? J(lv.name, '을를') : '마음에 둔 사람을'} 사위로 들여 달라고 한다`, need: () => !!lv, h: '의지. 아버지가 받아들이면 그 사람이 집에 들어온다', go: function* (P) {
      if (ok(P, '의지', 55, (fa.bond || 0) / 8)) { if (!(yield* marry(P, lv, '집에 들인 사위'))) return; h.inMate = true; bump(fa, 2); say(P, `${J(kin(P, fa), '이가')} 사흘을 버티다 마침내 ${J(lv.name, '을를')} 불러 앉혔다. "우리 집 대를 이을 수 있겠나." ${J(lv.name, '이가')} 큰절로 대답했다.`, 'ok'); }
      else { bump(fa, -10); say(P, `${J(kin(P, fa), '이가')} 끝내 고개를 저었다. "근본 모를 놈에게 대를 맡길 수는 없다." 한 해만 더 기다려 보기로 했다.`, 'ng'); h.inMateRetry = P.year + 1; }
    } },
    { t: `${hf ? hf.n : '집안'}은 내가 잇겠다고 한다`, need: () => !!hf && pw.high, h: pw.top ? '사위 없이 내가 가문을 잇는다. 천하제일인의 말을 누를 어른은 없다' : '의지. 사위 없이 내가 가문을 잇는다. 내 경지와 이름이 무게를 더한다', go: function* (P) {
      if (pw.top || ok(P, '의지', 55, 15)) { h.inMate = true; P.flags.heirSelf = P.year; bump(fa, 4); if (cand.fid) I().repAdd(P, cand.fid, -4); say(P, `가문 회의에서 일어섰다. "사위로 대를 잇지 않아도 됩니다. ${hf.n}의 이름은 제가 잇겠습니다. 제 아이가 ${hf.n}의 성을 이을 것입니다." ${J(kin(P, fa), '은는')} 한참 나를 보다가 웃었다. "네가 아들보다 낫다는 말을 이제야 하는구나." ${cand.org} 쪽에는 정중한 사과의 글이 갔다.`, 'big'); }
      else { bump(fa, -8); h.inMateRetry = P.year + 1; say(P, `어른들은 고개를 저었다. "가주의 자리는 칼만으로 앉는 자리가 아니다." 한 해 뒤에 다시 이야기하기로 했다.`, 'ng'); }
    } },
    { t: '아직 혼인할 마음이 없다고 버틴다', go: function* (P) { bump(fa, -6); cand.alive = false; P.bonds = P.bonds.filter(b => b !== cand); say(P, `${J(cand.name, '은는')} 보름 만에 짐을 쌌다. ${J(kin(P, fa), '이가')} 그날 밤 혼자 술을 마셨다.`, 'muted'); } },
  ]);
}
// 처가살이 해마다
const UX_EV = [
  { t: '처가의 눈칫밥', need: (P, h) => P.year - h.y <= 4, pre: P => ({ c: npc(P, pk(P, ['처남', '처가의 사촌 처남', '처가 종친 어른']), 'm', { band: [-1, 1] }) }),
    s: (P, sp, c, h) => `${h.house}의 잔칫날. ${c.c.role} ${J(c.c.name, '이가')} 술잔을 들고 모두 들으라는 듯 말했다. "밥값은 하시는가, 우리 집 데릴사위께서는." 몇이 웃었다. ${J(sp.name, '이가')} 고개를 숙였다.`,
    o: [{ t: '웃어넘긴다', go: function* (P, sp, c, h) { bump(sp, 6); h.face -= 2; say(P, '웃으며 술잔을 받았다. 그날 밤 아내가 내 손을 오래 잡고 있었다.', 'muted'); } },
      { t: '솜씨로 대답한다', h: '생업·무공 판정. 붙으면 처가 체면이 크게 오른다', go: function* (P, sp, c, h) { const k = P.realm >= 2 ? '무공' : '생업'; if (okH(P, k, 55)) { h.face += 15; bump(sp, 8); say(P, k === '무공' ? '마당에 나가 잔칫상 촛불을 손바람으로 하나씩 껐다. 웃음소리가 뚝 그쳤다.' : '그해 처가 장부를 맡아 빠진 돈을 찾아냈다. 잔칫날 웃던 이들이 이듬해에는 먼저 인사를 했다.', 'ok'); } else { h.face -= 8; say(P, '보여 주려다 망신만 샀다. 웃음소리가 더 커졌다.', 'ng'); } } },
      { t: '맞받아친다', go: function* (P, sp, c, h) { I().meet(P, c.c, '처가 사람'); c.c.grudge = (c.c.grudge || 0) + 1; bump(sp, -4); h.face -= 4; say(P, `"그 밥, 처남 몫까지 내가 벌었소." ${J(c.c.name, '이가')} 얼굴이 붉어져 자리를 떴다. 처가에서는 버릇없다는 말이 돌았다.`, 'muted'); } }] },
  { t: '장인의 시험', need: (P, h) => !!byId(P, h.fa) && alive(byId(P, h.fa)), pre: P => ({ job: pk(P, ['소작료를 떼먹은 마름', '물건값을 미루는 거래처', '처가 땅의 경계를 넘보는 이웃']) }),
    s: (P, sp, c, h) => `장인 ${J(byId(P, h.fa).name, '이가')} 나를 불렀다. "${c.job} 일을 자네가 맡아 보게." 처가 사람들이 지켜보고 있다.`,
    o: [{ t: '셈을 따져 바르게 처리한다', h: '지략', go: function* (P, sp, c, h) { const fa = byId(P, h.fa); if (okH(P, '지략', 50)) { h.face += 12; bump(fa, 10); say(P, '장부를 맞추고 증인을 세웠다. 장인이 처음으로 "됐네" 하고 말했다.', 'ok'); } else { h.face -= 6; say(P, '서툴렀다. 일은 끝났지만 처가 몫이 줄었다.', 'ng'); } } },
      { t: '처가 몫을 늘리려 수를 쓴다', h: '성향이 기운다', go: function* (P, sp, c, h) { yield* I().applyFx(P, ['align-5']); if (okH(P, '눈치', 50)) { h.face += 16; P.wealth += 2; say(P, '상대를 몰아붙여 받을 것보다 더 받아 냈다. 장인은 흡족해했고, 고을에는 처가 사위가 독하다는 말이 났다.', 'ok'); } else { h.face -= 10; say(P, '수가 들통났다. 처가 이름에 먹칠을 했다.', 'ng'); } } },
      { t: '사정을 들어 보고 너그럽게 마무리한다', go: function* (P, sp, c, h) { yield* I().applyFx(P, ['align+4']); h.face += 3; bump(sp, 5); say(P, '상대 사정을 듣고 나눠 갚게 했다. 장인은 혀를 찼지만, 아내는 잘했다고 했다.', 'muted'); } }] },
  { t: '처가를 나올까', need: (P, h) => h.face < 20 && P.year - h.y >= 3,
    s: (P, sp, c, h) => `처가에서 지낸 지 ${P.year - h.y}년. 밥상머리에서도 마당에서도 내 자리는 늘 끝이다. ${J(sp.name, '이가')} 먼저 말을 꺼냈다. "우리, 나가서 살까요."`,
    o: [{ t: '아내와 함께 처가를 나온다', h: '살림은 줄고 처가와 멀어진다', go: function* (P, sp, c, h) { const fa = byId(P, h.fa); if ((sp.bond || 0) >= 45) { bump(sp, 12); if (fa) bump(fa, -20); P.wealth = Math.max(0, P.wealth - 2); h.ux = null; sp.uxHome = false; say(P, '보따리 둘을 지고 처가 대문을 나섰다. 아내는 한 번도 돌아보지 않았다. 셋방이었지만 처음으로 내 집이었다.', 'big'); } else { say(P, `${J(sp.name, '이가')} 문턱에서 걸음을 멈췄다. "…부모님을 두고는 못 가겠어요." 결국 둘 다 남았다.`, 'muted'); h.face += 2; } } },
      { t: '조금만 더 견디자고 한다', go: function* (P, sp, c, h) { bump(sp, -3); h.face += 3; say(P, '견디기로 했다. 견디는 것도 일이었다.', 'muted'); } }] },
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
    yield* ask(P, '아이의 성', `첫아들이 태어났다. 약조대로라면 이 아이는 ${ux.sur}씨다. ${fa && alive(fa) ? `장인이 벌써 족보 붓을 들고 기다린다.` : ''}${my ? ` ${J(kin(P, my), '이가')} 손주를 보러 오겠다는 기별을 보냈다.` : ''}`, son, [
      { t: '약조를 지킨다', go: function* (P) { ux.sonDone = true; son.surname = ux.sur; son.name = ux.sur + son.name.slice(1); ux.face += 15; if (fa) bump(fa, 15); if (my) bump(my, -8); say(P, `아이 이름은 ${son.name}. 장인이 아이를 안고 사당에 절했다.${my ? ` ${J(kin(P, my), '은는')} 아이를 한 번 안아 보고 말없이 돌아갔다.` : ''}`, 'muted'); } },
      { t: '내 성을 고집한다', go: function* (P) { ux.sonDone = true; ux.face -= 20; if (fa) bump(fa, -25); bump(sp, -8); if (my) bump(my, 10); say(P, '장인 앞에 엎드려 아이만은 내 성을 주겠다고 했다. 장인은 족보 붓을 내던졌다. 그날부터 처가 사람들은 나를 보지 않았다.', 'ng'); } },
    ]);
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
    yield* ask(P, '장인의 임종', `장인 ${J(fa.name, '이가')} 세상을 떠났다. 상을 치르자마자 ${rival.role} ${J(rival.name, '이가')} 종친들을 끌고 와 말했다. "데릴사위가 무슨 상속인가. 이 집은 ${ux.sur}씨 핏줄이 잇는다."`, rival, [
      { t: '아내 몫만 받고 물러난다', go: function* (P) { h.ux = null; P.wealth += 4; bump(sp, 4); say(P, '아내 몫의 논 몇 마지기와 패물을 받아 처가를 나왔다. 처가살이가 그렇게 끝났다.', 'muted'); } },
      { t: '종친들 앞에서 따진다', h: '언변. 처가 체면이 높을수록 유리하다', go: function* (P) { if (okH(P, '언변', 60, (ux.face - 40) / 3)) { h.ux = null; P.wealth += 12; gain(P, '집안을 이은 사위', '종친들 앞에서 처가를 지켜 냈다'); say(P, `그동안 처가 살림을 일으킨 장부를 펼쳐 보였다. 종친 어른 하나가 "장인이 사람은 제대로 봤군" 하고 일어섰다. ${J(rival.name, '은는')} 말없이 나갔다.`, 'ok'); I().meet(P, rival, '처가 사람'); rival.grudge = 1; } else { h.ux = null; P.wealth += 1; bump(sp, -5); I().meet(P, rival, '처가 사람'); rival.grudge = 1; say(P, '말이 통하지 않았다. 종친들은 등을 돌렸고, 빈손이나 다름없이 처가를 나왔다.', 'ng'); } } },
      { t: '아내에게 맡긴다', go: function* (P) { if ((sp.bond || 0) >= 55) { h.ux = null; P.wealth += 9; bump(sp, 10); say(P, `${J(sp.name, '이가')} 상복 차림으로 종친들 앞에 섰다. "아버지 뜻은 제가 압니다." 그 말에 아무도 대들지 못했다.`, 'ok'); } else { h.ux = null; P.wealth += 3; say(P, `${J(sp.name, '은는')} 종친들 앞에서 말을 잇지 못했다. 몫은 반으로 줄었다.`, 'muted'); } } },
    ]);
    return true;
  }
  if (P.R() >= 0.45) return false;
  const sy = ux.evY = ux.evY || {}, l = UX_EV.filter(e => (!e.need || e.need(P, ux)) && !(P.year - (sy[e.t] ?? -99) < 4)); if (!l.length) return false;
  const e = pk(P, l), c = e.pre ? e.pre(P) : {}; sy[e.t] = P.year; /* 장인의 시험이 해마다 같은 글로 오지 않게 */
  yield* ask(P, e.t, e.s(P, sp, c, ux), sp, e.o.map(o => Object.assign({}, o, { go: function* (P2) { yield* o.go(P2, sp, c, ux); ux.face = Math.max(0, Math.min(100, ux.face)); } })));
  return true;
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
    const why = pk(P, [['목숨', '젊어서 목숨을 빚진 벗과 아이들을 맺어 주자고 약조했다고 한다'], ['오랜 약조', '두 집안이 할아버지 대부터 정해 둔 혼처라고 한다'], ['빚', '그 집에 진 빚이 있는데, 혼인하면 빚을 덮어 주겠다고 했다고 한다']]);
    b = npc(P, '정혼자', P.sex === 'm' ? 'f' : 'm', { age: P.age + (P.sex === 'm' ? -2 : 3) + Math.floor(P.R() * 3), band: [-1, 0] });
    i.meet(P, b, '정혼자'); b.rels = b.rels.filter(r => r !== '아는 사람'); b.bond = 5; b.why = why[0];
    h.betroth = { id: b.id, y: P.year, why: why[1], k: why[0] };
  }
  const B = h.betroth, mf = P.member && i.facDef(P.member.fid), inSect = !!(mf && mf.lad === 'sect' && P.member.kind === '정식' && P.member.disc !== '속가제자' && !P.flags.ronin);
  /* 집을 떠나 떠도는 몸에게는 부모가 앉혀 놓고 말할 수 없다. 서신으로 온다(2026-12-16 정독: 강호를 떠도는데 「아버지가 나를 불러 앉혔다」, 이미 떠나 있는데 「집을 나간다」) */
  const away = !inSect && (P.place !== P.home || !!P.flags.leftHome || !!P.flags.ronin || P.plan === '강호 유람'), sm = inSect ? '산문으로' : '머무는 곳으로', dn = inSect ? '내려와' : '돌아와';
  const text = (inSect || away) ? (again ? `한 해를 미뤘다. ${kin(P, fa)}의 서신이 다시 ${sm} 왔다. "${b.name}네 집에서 날을 받자고 한다. 이번에는 ${dn}서 대답해라."${lv ? ` ${J(lv.name, '은는')} 아무것도 묻지 않고 기다리고 있다.` : ''}`
      : `${kin(P, fa)}의 서신이 ${sm} 왔다. 혼처를 정해 두었으니 ${dn} 날을 받자 한다. 상대는 ${B.k === '맹약' ? LV().mateLine(b) : `${b.name}, ${LIFE.ageWord(b.age)}`}. ${B.why}.${lv ? ` 내 마음에는 이미 ${J(lv.name, '이가')} 있다.` : ' 얼굴 한 번 본 적 없는 사람이다.'}`)
    : again
    ? `한 해를 미뤘다. ${J(kin(P, fa), '이가')} 다시 나를 앉혔다. "${b.name}네 집에서 날을 받자고 한다. 이번에는 대답을 들어야겠다."${lv ? ` ${J(lv.name, '은는')} 아무것도 묻지 않고 기다리고 있다.` : ''}`
    : B.k === '맹약' ? `${J(kin(P, fa), '이가')} 나를 불러 앉혔다. 혼처를 정해 두었다 한다. 상대는 ${LV().mateLine(b)}. ${B.why}.${lv ? ` 내 마음에는 이미 ${J(lv.name, '이가')} 있다.` : ' 이름은 들었지만 마주 앉아 본 적은 없는 사람이다.'}`
    : `${J(kin(P, fa), '이가')} 나를 불러 앉혔다. 혼처를 정해 두었다 한다. 상대는 ${b.name}, ${LIFE.ageWord(b.age)}. ${B.why}.${lv ? ` 내 마음에는 이미 ${J(lv.name, '이가')} 있다.` : ' 얼굴 한 번 본 적 없는 사람이다.'}`;
  const opts = [
    { t: '부모 뜻을 따른다', go: function* (P) {
      if (lv) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -35); say(P, `${lv.name}에게 마지막으로 찾아가 말했다. ${J(lv.name, '은는')} 끝까지 울지 않았다.`, 'ng'); }
      b.rels = b.rels.filter(r => r !== '정혼자');
      if (!(yield* marry(P, b, '정혼'))) return;
      h.betroth = null; bump(fa, 10); if (B.k === '빚' && P.house) P.house.w += 5;
      if (lv || P.R() < 0.5) { b.forced = true; b.bond = Math.min(b.bond, 15); gain(P, '정 없는 혼인', '부모가 정한 사람과 혼인했다'); }
    } },
    { t: '혼인할 뜻이 없다고 버틴다', h: '집에는 남는다. 부모가 크게 서운해한다', go: function* (P) { h.betroth = null; b.rels = (b.rels || []).filter(r => r !== '정혼자'); if (!b.rels.length) b.rels.push('아는 사람'); bump(fa, -10); if (LIFE.CN) LIFE.CN.shut(P, b); say(P, `"못 하겠습니다. 싫은 것이 아니라, 제 일이 아닙니다." ${J(kin(P, fa), '이가')} ${inSect || away ? '보낸 답장은 석 줄이었다. 두 줄은 꾸지람이었고 마지막 줄은 밥은 먹느냐는 말이었다' : '한 시진을 꾸짖었다. 나는 한 시진을 꿇어앉아 있었다. 날이 저물 무렵 먼저 일어선 것은 그쪽이었다'}. 혼서는 되돌아갔다.`, 'ng'); } },
    ...(again ? [] : [{ t: '한 해만 말미를 달라고 한다', go: function* (P) { B.until = P.year + 1; bump(fa, -3); bump(b, 3); say(P, `${J(kin(P, fa), '이가')} 한숨을 쉬었다. "한 해다." 그사이 ${J(b.name, '이가')} 명절에 인사를 왔다. 수줍게 웃는 얼굴이었다.`, 'muted'); } }]),
    { t: '정인이 있다고 털어놓는다', need: () => !!lv, h: '의지. 부모가 받아들이면 정혼이 깨진다', go: function* (P) {
      if (ok(P, '의지', 55 + (B.k === '목숨' ? 10 : 0), ((fa.bond || 0) - 50) / 6)) { h.betroth = null; b.rels = ['아는 사람']; bump(fa, -6); bump(lv, 10); say(P, `${J(kin(P, fa), '은는')} 오래 말이 없다가 일어섰다. "그 집에는 내가 가서 엎드리마." 이튿날 ${kin(P, fa)}의 이마에 멍이 들어 있었다.`, 'ok'); }
      else { bump(fa, -12); if (again) { yield* elope(P, lv, fa, b); return; } B.until = P.year + 1; say(P, `${J(kin(P, fa), '이가')} 상을 엎었다. "그런 소리는 두 번 다시 꺼내지 마라." 혼례는 한 해 뒤로 밀렸다.`, 'ng'); }
    } },
    { t: '혼인 대신 내가 두 집안의 맹약을 서겠다고 한다', need: () => B.k === '맹약' && pw.high, h: '두 집안이 바라는 것은 손을 잡는 일이다. 언변에 내 이름이 무게를 더한다. 붙으면 정혼이 깨지고 맹약이 선다', go: function* (P) {
      if (ok(P, '언변', 50, pw.top ? 25 : 10)) { h.betroth = null; b.rels = ['아는 사람']; if (B.fid) i.repAdd(P, B.fid, 10); bump(fa, 2); say(P, `${b.org || '그 집안'}의 어른을 찾아가 마주 앉았다. "두 집안이 손을 잡는 데 혼서가 꼭 있어야 합니까. 귀 가문에 일이 생기면 제가 칼을 들고 가겠습니다." 어른이 웃었다. "그 약조가 혼서보다 무겁소." 정혼은 맹약의 술잔으로 바뀌었다. ${J(b.name, '은는')} 돌아가는 길에 한 번 나를 돌아보았다.`, 'ok'); }
      else { B.until = P.year + 1; bump(fa, -5); say(P, `${b.org || '그 집안'} 쪽은 혼인 없는 약조를 믿지 않았다. "말은 바람이고 혼서는 돌이오." 혼례는 한 해 뒤로 밀렸다.`, 'ng'); }
    } },
    { t: '내 혼인은 내가 정한다고 못 박는다', need: () => pw.top, h: '누구도 천하제일인의 혼사를 대신 정하지 못한다. 부모와 그 집안이 서운해한다', go: function* (P) { h.betroth = null; b.rels = ['아는 사람']; bump(fa, -10); if (B.fid || b.fid) i.repAdd(P, B.fid || b.fid, -8); say(P, `"제 짝은 제가 고릅니다. 이 일로 집안에 화가 미치면 그것도 제가 막겠습니다." ${J(kin(P, fa), '은는')} 더 말하지 않았다. 이튿날 정혼을 물리는 글이 ${b.org || '그 집'}으로 갔다.`, 'muted'); } },
    (inSect || away) ? { t: inSect ? '사문의 수련을 핑계로 내려가지 않는다' : '돌아가지 않는다', h: '부모와 크게 틀어진다', go: function* (P) { h.betroth = null; b.rels = (b.rels || []).filter(r => r !== '정혼자').concat('아는 사람'); b.grudge = (b.grudge || 0) + 1; for (const p of parents(P).filter(alive)) bump(p, -20); say(P, `답장에 ${inSect ? '수련이 고비라 산문을 비울 수 없다고만' : '아직 돌아갈 때가 아니라고만'} 적었다. 몇 달 뒤 ${J(b.name, '이가')} 다른 집과 혼례를 올렸다는 말이 들렸다. ${kin(P, fa)}의 서신은 그 뒤로 짧아졌다.`, 'ng'); } }
    : { t: lv ? `${J(lv.name, '과와')} 함께 집을 나간다` : '집을 나간다', h: '부모와 크게 틀어진다', go: function* (P) { yield* elope(P, lv, fa, b); } },
  ];
  yield* ask(P, again ? '정혼의 결판' : '정혼', text, b, opts);
}
function* elope(P, lv, fa, b) {
  const h = st(P), i = I();
  h.betroth = null; if (b) { b.rels = (b.rels || []).filter(r => r !== '정혼자').concat('아는 사람'); b.grudge = (b.grudge || 0) + 1; }
  for (const p of parents(P).filter(alive)) bump(p, -25);
  h.leftHome = P.year;
  const to = i.nearPlace(P, 160); if (to) i.moveTo(P, to);
  if (lv) { say(P, `달 없는 밤에 ${J(lv.name, '과와')} 고을을 빠져나왔다. ${i.placeName ? i.placeName(P.place) : '낯선 고을'}에서 둘이서 혼례를 올렸다. 부모의 축복은 없었다.`, 'big'); yield* marry(P, lv, '도피'); }
  else say(P, '보따리 하나를 메고 새벽에 집을 나왔다. 대문을 닫는 소리가 생각보다 컸다.', 'big');
  if (fa) h.reconcile = { id: fa.id, y: P.year };
}
// 집을 나간 뒤 몇 해: 부모와의 화해
function* reconcile(P) {
  const h = st(P), fa = byId(P, h.reconcile.id);
  if (!fa || !alive(fa)) { h.reconcile = null; return false; }
  if (P.year - h.reconcile.y < 3 || P.R() >= 0.3) return false;
  h.reconcile = null;
  const kid = P.bonds.find(b => alive(b) && has(b, '자식') && (b.age || 0) < 10);
  yield* ask(P, '고향에서 온 기별', `집을 나온 지 ${P.year - h.leftHome}년. 고향 사람 편에 ${J(kin(P, fa), '이가')} 앓아누웠다는 말을 들었다.${kid ? ` ${J(kid.name, '은는')} 아직 할아버지 얼굴을 모른다.` : ''}`, fa, [
    { t: '찾아가 엎드린다', need: () => !(P.flags.jinsan > P.year), go: function* (P) { bump(fa, 30); if (kid) bump(kid, 3); fa.careY = P.year; say(P, `${kin(P, fa)}의 방 앞에 무릎을 꿇었다. 한참 뒤 문이 열렸다. "${kid ? '애는 데려왔느냐.' : '밥은 먹었느냐.'}" 그 한마디로 끝났다.`, 'big'); } },
    { t: '편지만 보낸다', go: function* (P) { bump(fa, 8); say(P, '밤새 편지를 썼다. 답장은 오지 않았지만, 돌려보내지도 않았다.', 'muted'); } },
    { t: '가지 않는다', go: function* (P) { fa.leftY = P.year; say(P, '가지 않았다. 갈 수 없었다고 스스로에게 말했다.', 'muted'); } },
  ]);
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
  const tgt = who ? `${kin(P, who)} ${who.name}` : '나';
  yield* ask(P, '빚 문서', `흉년 끝에 집안 빚이 불었다. 고을 토호 ${J(lord.name, '이가')} 빚 문서를 들고 와 ${J(tgt, '을를')} 첩으로 들이면 빚을 없던 일로 하겠다고 했다. 부모님은 고개를 들지 못했다.`, lord, [
    { t: '빚을 대신 갚을 길을 찾는다', h: P => `${i.money(8)}. 없으면 한 해 안에 마련해야 한다`, go: function* (P) { if (P.wealth >= 8) { P.wealth -= 8; h.debt = null; for (const p of parents(P)) bump(p, 15); if (who) bump(who, 25); say(P, `모아 둔 돈을 털어 ${lord.name}의 앞에 내려놓았다. 빚 문서를 받아 아궁이에 넣었다.`, 'big'); } else { h.debt.due = P.year + 1; say(P, '한 해의 말미를 받아 냈다. 그 안에 갚지 못하면 끝이다.', 'muted'); } } },
    { t: '토호를 찾아가 담판한다', h: '언변', go: function* (P) { if (ok(P, '언변', 60)) { h.debt.due = P.year + 2; say(P, `${J(lord.name, '이가')} 피식 웃었다. "말은 잘하는군. 두 해를 주지." 이자는 붙었지만 시간은 벌었다.`, 'ok'); } else { h.debt.due = P.year + 1; lord.grudge = (lord.grudge || 0) + 1; say(P, '말이 끝나기도 전에 문밖으로 내쫓겼다.', 'ng'); } } },
    { t: '칼로 끝낸다', need: P => P.realm >= 2, h: '토호의 수하들과 싸운다. 이기면 빚 문서를 빼앗지만 관아의 눈에 든다', go: function* (P) { const r = yield* i.fightAsk(P, lord, '토호의 장원'); if (r && r.win) { h.debt = null; lord.grudge = 3; if (who) bump(who, 30); for (const p of parents(P)) bump(p, 5); i.addFame(P, 8); P.flags.lordFoe = { id: lord.id, y: P.year, why: 'raid' }; say(P, '빚 문서를 빼앗아 불태웠다. 고을 사람들은 속이 시원하다고 수군댔고, 토호는 관아로 사람을 보냈다.', 'big'); } else { h.debt.due = P.year; say(P, '이기지 못했다. 토호의 수하들이 대문을 부수고 들어왔다.', 'ng'); yield* debtFall(P); } } },
    { t: '받아들인다', go: function* (P) { yield* debtFall(P); } },
  ]);
  return true;
}
function* debtFall(P) {
  const h = st(P), i = I(), d = h.debt; if (!d) return;
  const lord = byId(P, d.lord); h.debt = null; if (P.house) P.house.w += 3;
  if (d.who === 'me') { if (lord) { lord.rels = lord.rels.filter(r => r !== '아는 사람'); if (yield* marry(P, lord, '빚')) { lord.forced = true; lord.bond = -10; gain(P, '정 없는 혼인', '빚 대신 토호의 첩이 되었다'); } } say(P, '가마가 왔다. 어머니는 끝내 문밖에 나오지 못했다.', 'ng'); }
  else { const s = byId(P, d.who); if (s) { s.married = P.year; s.home = lord ? lord.home : s.home; bump(s, -10); s.sold = P.year; say(P, `${J(s.name, '이가')} 토호 집 가마에 올랐다. 떠나기 전 내게만 작게 말했다. "잘 살아."`, 'ng'); } }
}
function* debtDue(P) {
  const h = st(P), d = h.debt, lord = byId(P, d.lord);
  if (!lord || !alive(lord)) { h.debt = null; return false; }
  if (P.year < d.due) return false;
  if (P.wealth >= 8) { P.wealth -= 8; h.debt = null; for (const p of parents(P)) bump(p, 15); const s = d.who !== 'me' && byId(P, d.who); if (s) bump(s, 25); say(P, `약조한 날, ${lord.name}의 대문 앞에 빚을 갚을 돈을 내려놓았다. 토호는 문서를 던지듯 돌려주었다.`, 'big'); return true; }
  say(P, '약조한 날이 왔다. 돈은 모이지 않았다.', 'ng'); yield* debtFall(P); return true;
}
// 토호와 맞선 뒤: 관아에 손을 써 앙갚음한다
function* lordRevenge(P) {
  const lf = P.flags.lordFoe, lord = lf && byId(P, lf.id); const i = I();
  if (!lord || !alive(lord)) { P.flags.lordFoe = null; return false; }
  if (P.year - lf.y < 1 || P.R() >= 0.5) return false;
  P.flags.lordFoe = null;
  yield* ask(P, '토호의 앙갚음', `${J(lord.name, '이가')} 관아에 손을 썼다. 포졸들이 우리 집에 와서 ${J(father(P) ? kin(P, father(P)) : '식구', '을를')} 끌고 갔다. ${lf.why === 'raid' || !lf.why ? '장원을 습격한 죄를 대신 물린다는 것이다.' : '도적을 숨겨 주었다는 누명이었다. 혼사를 가로막힌 앙갚음이라는 것은 고을 사람 모두가 알았다.'}`, lord, [
    { t: '관아에 나가 내 죄라고 밝힌다', h: '옥살이를 각오한다. 언변이 좋으면 토호의 죄도 드러낸다', go: function* (P) { if (ok(P, '언변', 60)) { lord.alive = false; lord.died = P.year; i.addFame(P, 10); say(P, lf.why === 'raid' || !lf.why ? '현령 앞에서 빚 문서의 이자를 하나하나 따졌다. 고을 사람들이 증인으로 나섰다. 토호는 곤장을 맞고 그해 겨울을 넘기지 못했다.' : '현령 앞에서 누명의 앞뒤를 하나하나 따졌다. 혼사에 앙심을 품고 꾸민 일이라고 고을 사람들이 증인으로 나섰다. 토호는 곤장을 맞고 그해 겨울을 넘기지 못했다.', 'big'); } else { P.wealth = Math.max(0, P.wealth - 5); say(P, '식구는 풀려났다. 대신 속전을 물고 석 달을 옥에서 났다.', 'ng'); } } },
    { t: '돈으로 덮는다', h: P => i.money(6), need: P => P.wealth >= 6, go: function* (P) { P.wealth -= 6; say(P, '관아 아전의 소매에 돈을 넣었다. 식구는 그날 저녁 돌아왔다. 토호와의 일은 끝나지 않았다는 것을 둘 다 알았다.', 'muted'); lord.grudge = (lord.grudge || 0) + 1; } },
    { t: '밤에 토호를 찾아가 끝장을 본다', need: P => P.realm >= 3, h: '살업이 쌓인다', go: function* (P) { yield* i.applyFx(P, ['align-10']); lord.alive = false; lord.died = P.year; say(P, '그 밤 토호의 장원에 불이 꺼지지 않았다. 이튿날 식구가 풀려났다. 아무도 까닭을 묻지 않았다.', 'big'); } },
  ]);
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
  const text = `${f.n}의 어른들이 ${o.n}${J(o.n, '과와').slice(o.n.length)} 손을 잡기로 했다. 그 징표로 혼인을 맺자는 말이 오갔고, 그 자리에 내 이름이 올랐다. 상대는 ${fit ? LV().mateLine(mate) : mate.name}.${lv ? ` 어른들은 ${J(lv.name, '을를')} 모른다.` : ''}`;
  yield* ask(P, '사문이 정한 혼인', text, mate, [
    { t: '사문의 뜻을 따른다', h: '사문 평판이 오른다', go: function* (P) { if (lv) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -40); } if (!(yield* marry(P, mate, '정략'))) return; i.repAdd(P, o.id, 15); if (LIFE.ORG) LIFE.ORG.st(P, 10, '사문이 정한 혼인을 받아들였다'); if (lv || P.R() < 0.5) { mate.forced = true; mate.bond = Math.min(mate.bond || 0, 12); gain(P, '정 없는 혼인', '사문이 정한 혼인을 했다'); } } },
    { t: '정인이 있다고 아뢴다', need: () => !!lv, h: '사문 평판이 높으면 어른들이 물러선다', go: function* (P) { const s = (m.st ?? 30); if (s >= 60 || ok(P, '언변', 65, (s - 50) / 4)) { bump(lv, 12); say(P, `어른들이 한참 의논한 끝에 다른 사람을 세웠다. "대신 ${lv.name}${J(lv.name, '과와').slice(lv.name.length)}의 혼례에는 사문이 상을 차리겠다."`, 'ok'); } else { if (LIFE.ORG) LIFE.ORG.st(P, -8, '사문이 정한 혼인을 마다했다'); say(P, '어른들의 낯빛이 굳었다. "사사로운 정으로 사문 일을 그르치려는가." 혼담은 다른 사람에게 갔지만, 내 이름에는 금이 갔다.', 'ng'); } } },
    { t: '혼인 대신 내가 맹약의 보증이 되겠다고 한다', need: () => pw.high, h: '두 문이 바라는 것은 손을 잡는 일이다. 언변에 내 이름이 무게를 더한다', go: function* (P) { if (ok(P, '언변', 50, pw.top ? 25 : 10)) { i.repAdd(P, o.id, 10); if (LIFE.ORG) LIFE.ORG.st(P, 4, '혼인 대신 맹약을 세웠다'); say(P, `${o.n}에 직접 가서 말했다. "귀 문에 일이 생기면 제가 가겠습니다. 혼서보다 그 편이 든든하지 않겠습니까." 장로들이 서로 눈을 맞추더니 고개를 끄덕였다. 혼담은 맹약의 술잔으로 끝났다.`, 'ok'); } else { if (LIFE.ORG) LIFE.ORG.st(P, -6, '사문이 정한 혼인을 마다했다'); say(P, `${o.n} 쪽은 혼인 없는 약조를 가볍게 여겼다. 혼담은 다른 사람에게 갔고, 어른들은 내게 서운한 기색을 감추지 않았다.`, 'ng'); } } },
    { t: '정중히 거절한다', h: '사문 평판이 깎인다', go: function* (P) { if (LIFE.ORG) LIFE.ORG.st(P, pw.top ? -4 : -12, '사문이 정한 혼인을 마다했다'); i.repAdd(P, o.id, -5); say(P, pw.top ? '어른들이 서로 얼굴만 보았다. 천하제일인의 혼사를 억지로 정할 수는 없었다. 혼담은 조용히 거두어졌다.' : '어른들이 말없이 나를 내려다보았다. 그해 내 몫의 일은 줄었다.', 'ng'); } },
  ]);
  return true;
}
// 권세가가 정인을 탐낸다
function* covet(P) {
  const i = I(), lv = lovers(P)[0]; if (!lv || spouseOf(P)) return false;
  const lord = npc(P, pk(P, ['현령의 아들', '고을 토호의 아들', '세도가의 조카']), lv.sex === 'f' ? 'm' : 'f', { age: 22 + Math.floor(P.R() * 10), band: [0, 1] }); lord.men = 3 + Math.floor(P.R() * 4);
  st(P).covetY = P.year;
  yield* ask(P, '탐내는 자', `${lord.role} ${J(lord.name, '이가')} 장터에서 ${J(lv.name, '을를')} 보고 넋을 놓았다고 한다. 이튿날 ${lv.name}의 집에 예물 상자가 들어갔다. ${lv.name}의 부모는 겁에 질려 거절하지 못하고 있다.`, lv, [
    { t: '혼례를 서두른다', h: '그쪽의 앙금이 남는다', go: function* (P) { if (!(yield* marry(P, lv, '정인'))) return; i.meet(P, lord, '아는 사람'); lord.grudge = (lord.grudge || 0) + 1; P.flags.lordFoe = { id: lord.id, y: P.year, why: 'wed' }; say(P, '보름 만에 혼례를 올렸다. 혼례날 담장 밖에서 말 탄 사내 몇이 오래 서 있다가 돌아갔다.', 'big'); } },
    { t: '찾아가 물러서라고 한다', h: P => P.realm >= 2 ? '위협' : '언변', go: function* (P) { const k = P.realm >= 2 ? '위협' : '언변'; if (ok(P, k, 60)) { bump(lv, 15); say(P, k === '위협' ? `${lord.name}의 앞에서 찻잔을 손가락 하나로 쪼갰다. 이튿날 예물 상자가 돌아갔다.` : '세도에도 체면이 있다는 것을 짚었다. 그는 혀를 차며 물러섰다.', 'ok'); } else { i.meet(P, lord, '아는 사람'); lord.grudge = (lord.grudge || 0) + 1; P.flags.lordFoe = { id: lord.id, y: P.year, why: 'warn' }; say(P, '문전박대를 당했다. 돌아오는 길에 누군가 뒤를 밟았다.', 'ng'); } } },
    { t: `${J(lv.name, '과와')} 고을을 떠난다`, go: function* (P) { const to = i.nearPlace(P, 160); if (to) i.moveTo(P, to); yield* marry(P, lv, '도피'); bump(lv, 10); say(P, '짐을 싣고 밤길을 나섰다. 새 고을에서는 아무도 우리를 몰랐다.', 'big'); } },
    { t: '물러선다', go: function* (P) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -50); say(P, `${J(lv.name, '은는')} 가마에 오르기 전 한 번 나를 돌아보았다. 그 눈을 오래 잊지 못했다.`, 'ng'); gain(P, '그리움', '지키지 못한 사람이 있다'); } },
  ]);
  return true;
}

// ---------- 4. 정 없이 시작한 혼인 ----------
const COLD = [
  { t: '각방', need: (P, sp) => !sp.kidWarm && !P.bonds.some(b => (b.rels || []).includes('자식') && b.alive !== false), /* 아이를 낳고도 「아직 따로 잔다」(2026-12-16 정독) */ s: (P, sp) => `혼례를 치른 지 ${P.year - (P.married || P.year)}년. ${J(sp.name, '과와')} 나는 아직 따로 잔다. 밥상에서도 수저 소리만 난다.`,
    o: [{ t: '먼저 마음을 연다', h: '풍모', go: function* (P, sp) { if (ok(P, '풍모', 45)) { bump(sp, 12); say(P, `${J(sp.name, '이가')} 좋아하는 것을 물어보았다. 처음으로 긴 이야기를 나눴다.`, 'love'); } else { bump(sp, 4); say(P, '말을 걸었지만 대답은 짧았다. 그래도 문을 닫지는 않았다.', 'muted'); } } },
      { t: '서로 선을 지킨다', go: function* (P, sp) { bump(sp, 2); say(P, '서로 묻지 않았다. 묻지 않는 것도 예의였다.', 'muted'); } },
      { t: '밖으로 돈다', go: function* (P, sp) { bump(sp, -6); P.flags.tempY = 0; say(P, '집에 들어가는 날이 줄었다.', 'muted'); } }] },
  { t: '상대의 옛사람', need: (P, sp) => !sp.pastSeen, pre: (P, sp) => { sp.pastSeen = true; return { x: npc(P, pk(P, ['옛 정인', '어릴 적 정혼자']), sp.sex === 'f' ? 'm' : 'f', { age: sp.age || 25 }) }; },
    s: (P, sp, c) => `${J(sp.name, '이가')} 밤마다 꺼내 보는 낡은 정표가 있다. 알고 보니 ${sp.name}에게도 혼인 전 마음을 준 ${c.x.role} ${J(c.x.name, '이가')} 있었다. 그 사람이 요즘 이 고을에 와 있다.`,
    o: [{ t: '모른 척한다', go: function* (P, sp) { bump(sp, 2); say(P, '모른 척했다. 정표는 어느 날 보이지 않게 되었다.', 'muted'); } },
      { t: '터놓고 이야기한다', h: '언변', go: function* (P, sp) { if (ok(P, '언변', 45)) { bump(sp, 16); say(P, `"우리 둘 다 고른 혼인이 아니었소." ${J(sp.name, '이가')} 처음으로 내 앞에서 울었다. 그 밤 이후로 조금 달라졌다.`, 'love'); } else { bump(sp, -6); say(P, '말이 엇나갔다. 따지는 소리로 들렸다.', 'ng'); } } },
      { t: '그 사람에게 보내 준다', h: '혼인이 끝난다', go: function* (P, sp, c) { bump(sp, 20); sp.rels = sp.rels.filter(r => r !== '배우자' && r !== '가족').concat('옛 배우자'); sp.family = false; P.spouse = null; lose(P, '정 없는 혼인', '혼인을 풀었다'); say(P, `혼서를 돌려주었다. ${J(sp.name, '은는')} 대문 앞에서 오래 고개를 숙였다. 몇 해 뒤 ${J(c.x.name, '과와')} 잘 산다는 소식이 들려왔다.`, 'big'); } }] },
  { t: '끝내 남남', need: (P, sp) => P.year - (P.married || P.year) >= 8 && (sp.bond || 0) < 20,
    s: (P, sp) => `혼인한 지 ${P.year - P.married}년. 남들 보기에는 부부지만, ${J(sp.name, '과와')} 나는 끝내 남남이다.`,
    o: [{ t: '갈라선다', go: function* (P, sp) { sp.rels = sp.rels.filter(r => r !== '배우자' && r !== '가족').concat('옛 배우자'); sp.family = false; P.spouse = null; lose(P, '정 없는 혼인', '혼인을 풀었다'); say(P, '서로 탓하지 않고 갈라섰다. 둘 다 조금 홀가분했다.', 'muted'); } },
      { t: '이대로 산다', go: function* (P, sp) { bump(sp, 3); say(P, '그래도 함께 늙어 가기로 했다. 정은 없어도 의리는 있었다.', 'muted'); } }] },
];
function* coldYear(P, sp) {
  if (!sp.forced) return false;
  const kidNew = P.bonds.find(b => has(b, '자식') && b.since === P.year);
  if (kidNew && !sp.kidWarm) { sp.kidWarm = true; bump(sp, 12); say(P, `아이가 태어났다. 아이를 안은 ${J(sp.name, '이가')} 처음으로 나를 보고 웃었다.`, 'love'); return true; }
  /* 정 없이 시작한 혼인에도 끝이 있다. 정이 들면 풀리고, 여러 해 그대로면 그대로 굳는다(2026-12-16 정독: 「각방」이 일곱 번) */
  if (sp.coldDone) return false;
  if ((sp.bond || 0) >= 45) { sp.coldDone = 'warm'; say(P, `언제부터였는지 모른다. ${J(sp.name, '이가')} 내 밥그릇에 먼저 반찬을 올려 두기 시작했다. 정 없이 시작한 혼인이었다는 말을 이제 아무도 하지 않는다.`, 'love'); return true; }
  if ((sp.coldN || 0) >= 4) { sp.coldDone = 'settled'; say(P, `${J(sp.name, '과와')} 나는 끝내 가까워지지 못했다. 그래도 한집에서 늙어 간다. 서로의 자리를 침범하지 않는 것, 그것이 우리 집의 법이 되었다.`, 'muted'); return true; }
  if (P.R() >= 0.4) return false;
  const used = sp.coldEv || (sp.coldEv = {});
  const l = COLD.filter(e => (!e.need || e.need(P, sp)) && !(used[e.t] > P.year - 5)); if (!l.length) return false;
  const e = pk(P, l), c = e.pre ? e.pre(P, sp) : {}; used[e.t] = P.year; sp.coldN = (sp.coldN || 0) + 1;
  yield* ask(P, e.t, e.s(P, sp, c), sp, e.o.map(o => Object.assign({}, o, { go: function* (P2) { yield* o.go(P2, sp, c); } })));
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
    if (old.heard || P.age < 12) { say(P, `${old.kinOf === '어머니' ? '외가' : '친가'}에서 부고가 왔다. ${old.role} ${J(old.name, '이가')} 세상을 떠났다.${old.heard ? ' 끝내 얼굴을 뵙지 못했다.' : ''}${side ? ` ${J(kin(P, side), '은는')} 사흘을 앓았다.` : ''}`, 'muted'); return false; }
    yield* ask(P, '부고', `${old.kinOf === '어머니' ? '외가' : '친가'}에서 부고가 왔다. ${old.role} ${J(old.name, '이가')} 세상을 떠났다.`, old, [
      { t: '달려가 상을 치른다', need: P => !P.captivity&&!P.jail&&P.hurt<2&&!(P.career==='military'&&P.military?.onDuty), go: function* (P) { if (side) bump(side, 8); P.wealth = Math.max(0, P.wealth - 1); say(P, `상복을 입고 사흘 밤을 새웠다. 처음 보는 친척들이 내 손을 잡고 "${old.kinOf === '어머니' ? '네 어미' : '네 아비'} 어릴 적을 쏙 빼닮았다"고 했다.`, 'bond'); if (old.role === '할아버지' && rel.some(b => b.role === '큰아버지' && alive(b)) && father(P)) st(P).estate = P.year; } },
      { t: '부조만 보낸다', h: P => i.money(1), go: function* (P) { P.wealth = Math.max(0, P.wealth - 1); if (side) bump(side, -2); say(P, '부조와 함께 짧은 글월을 보냈다.', 'muted'); } },
      { t: '갈 수 없다', go: function* (P) { if (side) bump(side, -6); say(P, '갈 수 없었다. 그해 제삿날에야 향을 피웠다.', 'muted'); } },
    ]);
    return true;
  }
  // 할아버지가 남긴 땅: 큰아버지와 아버지
  if (st(P).estate && P.year - st(P).estate <= 2 && P.R() < 0.5) {
    st(P).estate = null; const un = rel.find(b => b.role === '큰아버지' && alive(b)), fa = father(P); if (!un || !fa) return false;
    yield* ask(P, '할아버지가 남긴 땅', `할아버지가 남긴 논밭을 두고 ${J(un.name, '이가')} 장자 몫이라며 다 가져가겠다고 했다. ${J(kin(P, fa), '은는')} 할아버지 병수발을 든 것이 우리 집이었다며 맞섰다. 두 형제가 서로 말을 끊었다.`, un, [
      { t: '아버지 편에 선다', go: function* (P) { bump(fa, 10); bump(un, -15); if (P.house) P.house.w += 3; say(P, '병수발 장부를 들고 종친들 앞에 섰다. 땅은 반씩 나뉘었고, 큰집과는 몇 해 왕래가 끊겼다.', 'muted'); } },
      { t: '큰아버지를 찾아가 달랜다', h: '언변', go: function* (P) { if (ok(P, '언변', 50)) { bump(un, 12); bump(fa, 5); say(P, `큰아버지와 술을 마셨다. "네 아비가 고생한 거 나도 안다." 이튿날 큰아버지가 먼저 우리 집에 왔다.`, 'ok'); } else { bump(un, -5); say(P, '말이 통하지 않았다. 어린 것이 어른 일에 낀다는 소리만 들었다.', 'ng'); } } },
      { t: '끼지 않는다', go: function* (P) { bump(fa, -4); say(P, '어른들 일이라며 물러섰다. 땅은 큰집으로 넘어갔다.', 'muted'); } },
    ]);
    return true;
  }
  // 돈을 꾸러 온 친척
  const poor = rel.find(b => alive(b) && !b.heard && !b.loanY && !/할/.test(b.role));
  if (poor && P.age >= 22 && P.wealth >= 6 && P.R() < 0.12) {
    poor.loanY = P.year;
    yield* ask(P, '찾아온 친척', `${poor.role} ${J(poor.name, '이가')} 해 질 녘에 찾아왔다. ${pk(P, ['장사가 망해 빚쟁이에게 쫓긴다', '아들이 관아에 잡혀 속전이 필요하다', '흉년에 씨앗 살 돈이 없다'])}며 말끝을 흐렸다.`, poor, [
      { t: '꾸어 준다', h: P => i.money(4), go: function* (P) { P.wealth -= 4; bump(poor, 15); poor.owe = P.year; say(P, '돈을 쥐여 주었다. 친척은 몇 번이고 고개를 숙였다.', 'bond'); } },
      { t: '조금만 보탠다', h: P => i.money(1), go: function* (P) { P.wealth -= 1; bump(poor, 3); say(P, '가진 만큼만 보탰다. 친척은 웃었지만 눈은 웃지 않았다.', 'muted'); } },
      { t: '거절한다', go: function* (P) { bump(poor, -12); const s = parents(P).find(p => has(p, poor.kinOf) && alive(p)); if (s) bump(s, -3); say(P, '돌려보냈다. 그 일은 금세 친척들 사이에 퍼졌다.', 'muted'); } },
    ]);
    return true;
  }
  // 꾸어 준 돈: 몇 해 뒤 갚거나 끝내 갚지 못한다
  const debtor = rel.find(b => b.owe && P.year - b.owe >= 3);
  if (debtor) { debtor.owe = null; if (alive(debtor) && (debtor.bond || 0) >= 30 && P.R() < 0.6) { P.wealth += 5; bump(debtor, 8); say(P, `${debtor.role} ${J(debtor.name, '이가')} 꾸어 간 돈에 쌀 두 섬을 얹어 보내왔다. "그때 네가 아니었으면."`, 'bond'); } else say(P, `${debtor.role} ${J(debtor.name, '이가')} 꾸어 간 돈은 끝내 돌아오지 않았다. 따지지 않기로 했다.`, 'muted'); return false; }
  // 앓는 부모
  const sick = parents(P).find(p => alive(p) && (p.age || 0) >= 58 && !p.sickY && P.age >= 18 && p.contact !== 'lost'); /* 28단계: 소식이 끊긴 집의 병은 들려오지 않는다 */
  if (sick && P.R() < 0.15) {
    sick.sickY = P.year; const away = P.place !== sick.home;
    yield* ask(P, '앓는 부모', `${away ? '고향에서 기별이 왔다. ' : ''}${J(kin(P, sick), '이가')} 자리에 누운 지 한 달째다. 의원은 겨울을 넘기기 어렵다고 했다.${P.member ? ' 사문의 일이 밀려 있다.' : ''}`, sick, [
      { t: '곁에 머물며 모신다', h: '한 해 동안 수련과 일이 밀린다', go: function* (P) { sick.careY = P.year; bump(sick, 15); P.flags.careYear = P.year; if (P.member && LIFE.ORG) LIFE.ORG.st(P, -3, '부모를 모시느라 사문을 비웠다'); say(P, `${away ? '짐을 싸서 고향으로 내려갔다. ' : ''}밤마다 약을 달였다. ${J(kin(P, sick), '이가')} 어느 밤 내 손을 잡고 내 어릴 적 이야기를 오래 했다.`, 'bond'); if (P.R() < 0.4) { sick.alive = false; sick.died = P.year; say(P, `그해 겨울 ${J(kin(P, sick), '이가')} 내 품에서 눈을 감았다.`, 'big'); } } },
      { t: '약값을 보낸다', h: P => i.money(3), need: P => P.wealth >= 3, go: function* (P) { P.wealth -= 3; bump(sick, 5); say(P, '좋은 약재를 사서 보냈다. 몸은 가지 못했다.', 'muted'); } },
      { t: '갈 수 없다', go: function* (P) { sick.leftY = P.year; bump(sick, -8); say(P, '갈 수 없었다. 할 일이 있다고 스스로를 달랬다.', 'muted'); if (P.R() < 0.35) { sick.alive = false; sick.died = P.year; say(P, `석 달 뒤 부고가 왔다. ${J(kin(P, sick), '은는')} 끝까지 내 이름을 불렀다고 한다.`, 'ng'); } } },
    ]);
    return true;
  }
  return false;
}

// ---------- 해마다 ----------
H.year = function* (P) {
  if(P.alive&&(P.captivity||P.jail)&&LIFE.CONT)yield*LIFE.CONT.mournKnown(P);
  if (!P.alive || P.captivity||P.jail) return;
  upkeep(P);
  if (P.age < 14 || (P._askN && P._askN.y === P.year && P._askN.n >= 8)) return;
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
  const r = P.R(), fa = father(P), poorHouse = P.house && P.house.lv === 0;
  const noSon = !P.bonds.some(b => alive(b) && has(b, '형제자매') && b.sex === 'm');
  if (P.sex === 'f' && fa && noSon && P.age >= 16 && P.age <= 24 && !h.uxAsked && r < 0.08) { yield* inMateAsk(P); return upkeep(P); }
  if (P.sex === 'm' && P.age >= 18 && P.age <= 32 && !h.uxAsked && (P.wealth <= 3 || I().stageOf(P.fame) <= 1) && r < 0.05) { yield* uxAsk(P); return upkeep(P); }
  if ((fa || mother(P)) && P.age >= 15 && P.age <= 20 && !h.betroth && !h.betrothDone && r < 0.07) { h.betrothDone = true; yield* betrothAsk(P, false); return upkeep(P); }
  if (poorHouse && !h.debt && !h.debtDone && r < 0.06) { h.debtDone = true; if (yield* debtAsk(P)) return upkeep(P); }
  if (P.member && P.member.rank >= 1 && P.age >= 18 && P.age <= 35 && !h.smAsked && r < 0.05) { if (yield* sectMatch(P)) return upkeep(P); }
  if (lovers(P).length && !h.covetY && P.R() < 0.05 && I().stageOf(P.fame) <= 1) { yield* covet(P); upkeep(P); }
};
// 시험 도구(tools/check_house.js)가 갈래마다 직접 돌려 본다
H._t = { uxAsk, inMateAsk, betrothAsk, debtAsk, sectMatch, covet, uxYear, coldYear, kinYear, lordRevenge, reconcile, debtDue };
H.status = function (P) {
  const h = P.hh || {}, sp = spouseOf(P), out = [];
  if (h.ux) out.push(`${h.ux.house}의 데릴사위 · 처가 체면 ${h.ux.face}${h.ux.clause && !h.ux.sonDone ? ' · 첫아들은 처가 성을 잇기로 했다' : ''}`);
  if (h.inMate) out.push('집에 사위를 들였다 · 아이는 내 성을 잇는다');
  if (sp && sp.forced) out.push(`${J(sp.name, '과와')} 정 없이 시작한 혼인 (호감 ${Math.round(sp.bond || 0)}, 50이면 정이 든다)`);
  if (h.betroth) { const b = byId(P, h.betroth.id); if (b) out.push(`정혼자 ${b.name}${h.betroth.until ? ` · ${h.betroth.until}년에 결판` : ''}`); }
  if (h.debt) out.push(`집안 빚 문서${h.debt.due ? ` · ${h.debt.due}년까지 ${I().money(8)}` : ''}`);
  { const pg = LV() && LV().pregStatus(P); if (pg) out.push(pg); } // 잉태가 보인다(2026-12-09)
  return out;
};
})();
