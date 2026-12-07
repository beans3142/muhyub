// 세계·사회·인연 보강(2026-12-06, docs/설계-구현-대조-2026-12-06.md B·C·D·E 절에서 「미구현」으로 남았던 것).
// life.js·fit.js·ties.js는 LIFE.SOC의 함수를 짧은 연결 지점에서 부른다. 새 규칙은 모두 이 파일에 있다.
//  1. 무림공적에서 벗어나는 길(속죄 사슬): 큰 공을 세운다 / 무림맹에 스스로 걸어 들어간다 / 누명이면 진범을 잡는다 / 산에 들어가 세월에 맡긴다.
//  2. 지역: 생업 배율(REGIONS.career)을 생업 수입·출신 굴림에, 특산(sp·goods)을 교역·약재 값에(본고장 0.7배, 다른 곳 1.3배).
//  3. 신분(p5 7장): 사(士) 관부 판정 +10, 관원 +25, 천민 속량, 매관, 관원 탄핵.
//  4. 평판(p6 7장): 파문·배신한 사문 평판 상한 −50, 동맹·숙적으로 30% 번짐, 입문 +20, 숙적 −30에서 시작.
//  5. 인연(p26-bonds): 어떻게 만났나(n.howMet), 제자 여섯 단계(직전제자 지정), 사별 뒤 재혼 3년.
//  6. 재능(p19): 의원의 맥진(치료 때 30%로 숨은 체질이 드러남).
//  7. 그 밖: 역병 마을 자리는 역병 해에만, 시작 화면 연대기·「천만 분의 N번째 삶」·엔딩의 세계 흐름에 쓰는 값.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const SOC = LIFE.SOC = {};
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const ask = function* (P, title, text, opts, who) {
  if (P.auto) { const ch = Math.floor(P.R() * opts.length); return ch; }
  return yield { ask: title, text, who, month: P.month, options: opts };
};
const C = P => P.soc || (P.soc = { n: {} });
const cnt = (P, k) => { const c = C(P).n; c[k] = (c[k] || 0) + 1; };

// ================= 1. 무림공적에서 벗어나는 길 =================
// 공적이 된 까닭을 남긴다(누명이 낄 자리가 있는가). 비무 살인·악행이 드러남·악명
SOC.onOutlaw = function (P, why) {
  const f = P.flags; f.gjWhy = why || f.gjWhy || 'infamy';
  // 악행이 드러나 몰렸지만 성향이 아직 정에 가깝거나, 남몰래 한 일이 드러난 끝이면 남이 한 일까지 내 이름에 얹혔을 수 있다
  if (f.gjFramed == null) f.gjFramed = (why !== 'duel' && (P.align >= -10 || (f.bigExposed && P.align >= -30)) && P.R() < 0.6) ? 1 : 0;
};
const PARDON_WHY = { deed: '세운 공', surrender: '스스로 받은 벌', culprit: '잡아 온 진범', hermit: '흘러간 세월' };
function pardon(P, k) {
  const i = I(), f = P.flags; if (!f.gongjeok) return;
  f.gjPast = f.gongjeok; f.gongjeok = null; f.pardoned = P.year; f.pardonK = k; f.redeem = null;
  P.infamy = Math.round(P.infamy * 0.6); P.align = Math.min(100, P.align + 10);
  for (const x of G.FACTIONS) if (x.t === '정') i.repAdd(P, x.id, 20, true);
  i.say(P, `무림맹이 추살령을 거두었다. ${PARDON_WHY[k] || '지난 일'}을 보고 내린 결정이라 했다. 관문마다 붙었던 내 얼굴이 하나둘 떼어졌다. 사람들이 나를 보는 눈은 아직 다 풀리지 않았다.`, 'big');
  P.events.push(`${P.age}세에 무림공적의 이름을 벗었다`);
  i.addAch(P, '공적의 이름을 벗다'); cnt(P, 'pardon_' + k);
}
SOC.pardon = pardon;
// 속죄를 권하는 사람: 믿어 준 옛사람이 있으면 그 사람, 없으면 지나가는 개방 거지
function adviser(P) {
  const t = P.bonds.find(b => b.alive !== false && b.cut && b.cut.m === 'trust');
  return t || null;
}
function* redeemOffer(P) {
  const i = I(), J = i.J, f = P.flags, yrs = P.year - f.gongjeok;
  const who = adviser(P);
  const lead = who ? `${J(who.name, '이가')} 밤에 몰래 찾아왔다. "언제까지 쫓기며 살 텐가. 길이 아주 없지는 않네."` : `객잔 구석에서 늙은 개방 거지가 내 앞에 앉았다. 방에 그려진 얼굴과 나를 번갈아 보더니 웃었다. "공적도 벗을 길은 있소. 다들 그 길이 무서워서 안 갈 뿐이지."`;
  const text = `${lead} 무림공적이 된 지 ${yrs}년이다. 무림맹은 큰 공을 세운 자, 스스로 걸어와 벌을 받은 자, 누명을 벗긴 자의 이름은 지운다. 세상을 버리고 산에 든 자를 오래 쫓지도 않는다.`;
  const opts = [['큰 공을 세워 이름을 씻는다', '마교·흑도가 정파를 칠 때 앞에 선다. 두 번은 목숨을 걸어야 한다'], ['무림맹에 스스로 걸어 들어간다', '벌을 받는다. 단전을 내주거나 옥에 갇힌다']];
  if (f.gjFramed) opts.push(['누명의 진범을 쫓는다', '내 이름에 얹힌 남의 죄. 단서를 모아 진범을 잡는다']);
  if (P.age >= 40) opts.push(['산에 들어가 세월에 맡긴다', '십 년 남짓 은거하면 방이 바래 떨어진다']);
  opts.push(['이대로 산다', '쫓기는 삶을 그대로 견딘다']);
  const ch = yield* ask(P, '속죄의 길', text, opts, who);
  const k = opts[ch][0];
  i.say(P, text, 'act'); i.say(P, `▸ ${k}`, 'pick'); cnt(P, 'offer');
  if (/큰 공/.test(k)) { f.redeem = { k: 'deed', n: 0, y: P.year }; i.say(P, '정파가 피를 흘리는 곳을 찾아가기로 했다. 공적의 칼이 정파를 지키면 사람들이 무어라 할지는 모른다.', 'muted'); }
  else if (/무림맹/.test(k)) { yield* surrender(P); }
  else if (/진범/.test(k)) { f.redeem = { k: 'culprit', n: 0, y: P.year }; i.say(P, '내가 하지 않은 일부터 적어 보았다. 그날 그 자리에 누가 있었는지, 누가 이득을 보았는지.', 'muted'); }
  else if (/세월/.test(k)) { f.redeem = { k: 'hermit', y: P.year, inf: P.infamy }; f.hidden = true; P.plan = '폐관'; i.say(P, '이름을 버리고 깊은 산에 들었다. 칼은 땅에 묻었다.', 'muted'); i.addAch(P, '은거'); }
  else { f.redeemNo = P.year; i.say(P, '고개를 저었다. 내 일은 내가 진다.', 'muted'); }
}
// 자수: 무림맹 앞에 선다. 맹의 장로들이 벌을 정한다(단전을 내주거나, 옥에 갇히거나). 거절당하면 칼부림이 난다
function* surrender(P) {
  const i = I(), J = i.J, f = P.flags;
  const elder = i.makeNpc(P, '무림맹 집법장로', [0, 2], { band: [Math.max(2, P.realm - 1), Math.min(7, P.realm + 1)] }); elder.t = '정'; elder.org = '무림맹';
  i.say(P, `무림맹 총단 앞에서 칼을 풀어 내려놓았다. 문지기들이 칼을 겨눈 채 나를 에워쌌다. 한나절 뒤 ${J(elder.role, '이가')} 나왔다.`, 'act');
  const r = i.check(P, '성품', 55, (P.align + 20) / 4 - (P.kills || 0) * 2, '자수');
  if (!r.ok && P.R() < 0.5) {
    i.say(P, `"공적이 제 발로 왔다고 죄가 가벼워지지는 않는다." ${J(elder.role, '이가')} 손을 들자 사방에서 칼이 들어왔다.`, 'ng');
    const x = yield* i.fightAsk(P, elder, '무림맹 총단', { lethal: true, forced: true }); if (!P.alive) return;
    if (x && x.win) { i.addFame(P, 300, 'infamy'); i.say(P, '포위를 뚫고 달아났다. 이제 맹은 나를 더 미워할 것이다.', 'ng'); }
    f.redeemNo = P.year; return;
  }
  const opts = [['단전의 절반을 내준다', '내공이 반으로 준다. 그 자리에서 사면'], ['삼 년 옥살이를 받는다', '무림맹 지하 뇌옥. 나오면 사면']];
  const ch = yield* ask(P, '무림맹의 벌', `${J(elder.role, '이가')} 명부를 덮었다. "죄를 비는 자에게는 벌이 먼저다. 둘 중 하나를 골라라."`, opts, elder);
  i.say(P, `▸ ${opts[ch][0]}`, 'pick'); cnt(P, 'surrender');
  if (ch === 0) { P.qi = Math.round(P.qi * 0.5 * 10) / 10; i.hurtMe(P, 2, { kind: '내상', why: '무림맹에 단전의 절반을 내주어' }); i.say(P, `${J(elder.role, '이가')} 내 단전에 손바닥을 댔다. 쌓아 온 기운의 절반이 빠져나갔다. 무릎이 꺾였지만 끝까지 소리를 내지 않았다.`, 'ng'); pardon(P, 'surrender'); }
  else { f.redeem = { k: 'surrender', until: P.year + 3, y: P.year }; yield* i.applyFx(P, ['jail:3']); }
}
// 큰 공: 정파가 사·마에게 밀리는 자리에 공적이 끼어든다
function* deedStep(P) {
  const i = I(), J = i.J, f = P.flags, rd = f.redeem;
  const foeR = pk(P, ['마교의 마두', '흑도 두목', '혈교의 사자', '사파의 고수']);
  const where = i.atText(P);
  const text = pk(P, [`${where} 근처의 정파 장원을 ${foeR} 무리가 에워쌌다. 무림맹의 원군은 사흘 뒤에야 닿는다.`, `${where} 어귀에서 정파 제자들이 ${foeR}에게 쫓겨 오고 있다. 뒤에 아이들이 있다.`, `${foeR} 무리가 ${where}의 표국을 털고 정파 무인을 인질로 잡았다.`]);
  const opts = [['앞에 나선다', '목숨을 건 싸움. 이기면 공이 된다'], ['이번은 지나친다', '']];
  const ch = yield* ask(P, '공을 세울 자리', text, opts);
  i.say(P, text, 'act'); i.say(P, `▸ ${opts[ch][0]}`, 'pick');
  if (ch === 1) return;
  const n = i.makeNpc(P, foeR, [0, 1], { band: [Math.max(1, P.realm - 1), Math.min(7, P.realm + 1)] }); n.t = /마교|혈교/.test(foeR) ? '마' : '사'; n.men = 5 + Math.floor(P.R() * 15);
  const x = yield* i.fightAsk(P, n, '공적의 칼', { lethal: true }); if (!P.alive) return;
  if (x && x.win) { rd.n++; i.addFame(P, 400); i.say(P, `${J(n.role, '을를')} 꺾었다. 정파 사람들이 칼을 든 채 나를 멀거니 보았다. 누군가 "공적이 우리를 살렸다"고 중얼거렸다.`, 'ok'); cnt(P, 'deed'); }
  else i.say(P, '막아서지 못했다. 살아 나온 것만도 다행이었다.', 'ng');
}
// 공이 둘(대승 하나면 하나 더 적게) 쌓이면 맹의 청문
function* hearing(P) {
  const i = I(), J = i.J, f = P.flags, rd = f.redeem;
  const trust = P.bonds.filter(b => b.alive !== false && b.cut && b.cut.m === 'trust').length;
  const text = `무림맹이 사람을 보냈다. 내가 세운 공 ${rd.n}가지를 두고 장로들이 다툰다 한다. 맹으로 와서 직접 말하라는 전갈이다.`;
  const opts = [['맹으로 간다', '풍모. 믿어 주는 옛사람이 많을수록 낫다'], ['가지 않는다', '공은 공대로 둔다']];
  const ch = yield* ask(P, '무림맹의 청문', text, opts);
  i.say(P, text, 'act'); i.say(P, `▸ ${opts[ch][0]}`, 'pick');
  if (ch === 1) { rd.wait = P.year; return; }
  const r = i.check(P, '풍모', 60, rd.n * 6 + trust * 5 + (P.align + 20) / 5, '청문');
  if (r.ok) { i.say(P, `장로 하나가 "그날 그 장원에 있던 아이가 내 손자요"라고 했다. 그 말 뒤로 아무도 반대하지 않았다.`, 'ok'); pardon(P, 'deed'); }
  else { i.say(P, '"공은 공이고 죄는 죄다." 장로들은 끝내 고개를 젓지 않았다. 공 하나가 더 필요하다.', 'ng'); rd.n = Math.max(0, rd.n - 1); }
}
// 누명: 단서 둘을 모아 진범과 맞선다
function* culpritStep(P) {
  const i = I(), J = i.J, f = P.flags, rd = f.redeem;
  if (rd.n < 2) {
    const text = pk(P, ['그날 밤 객잔에 묵었던 행상을 찾아냈다. 무언가 본 눈치다.', '현상 방에 적힌 죄목 하나가 내가 그 고을에 없던 날의 일이었다. 그날의 장부를 뒤졌다.', '내 이름으로 돈을 받은 자가 있다는 소문을 들었다. 그 돈이 흘러간 곳을 따라갔다.']);
    const r = i.check(P, pk(P, ['수읽기', '지략']), 55, rd.n * 5, '진범 단서');
    i.say(P, text, 'act');
    if (r.ok) { rd.n++; i.say(P, rd.n >= 2 ? '흩어진 이야기가 한 사람을 가리켰다. 내 이름을 뒤집어씌운 자가 누구인지 알았다.' : '단서 하나를 손에 넣었다. 아직 한 사람을 가리키지는 않는다.', 'ok'); }
    else i.say(P, '헛걸음이었다. 입을 열 사람이 겁을 먹고 달아났다.', 'muted');
    return;
  }
  const n = i.makeNpc(P, pk(P, ['내 이름을 판 흑도 두목', '내 칼을 흉내 낸 살수', '죄를 덮어씌운 정파의 위선자']), [0, 1], { band: [Math.max(1, P.realm - 1), Math.min(7, P.realm + 1)] });
  const text = `${J(n.role, '이가')} 머무는 곳을 찾았다. 그를 산 채로 무림맹에 데려가야 내 이름이 선다. 죽이면 또 하나의 살인일 뿐이다.`;
  const opts = [['산 채로 사로잡는다', '싸움. 이기면 맹 앞에 세운다'], ['증인부터 데려간다', '지략. 진범이 달아날 수 있다']];
  const ch = yield* ask(P, '진범', text, opts, n);
  i.say(P, text, 'act'); i.say(P, `▸ ${opts[ch][0]}`, 'pick');
  if (ch === 0) {
    const x = yield* i.fightAsk(P, n, '진범', { lethal: false }); if (!P.alive) return;
    if (x && x.win) { i.say(P, `${J(n.name, '을를')} 묶어 무림맹 총단 앞에 꿇렸다. 자백이 나왔다.`, 'ok'); i.addFame(P, 800); cnt(P, 'culprit'); pardon(P, 'culprit'); }
    else { rd.n = 1; i.say(P, `${J(n.name, '이가')} 달아났다. 남은 단서도 하나 끊겼다.`, 'ng'); }
  } else {
    if (i.check(P, '지략', 60, 10, '증인').ok) { i.say(P, '증인 둘이 맹 앞에서 입을 열었다. 맹이 직접 사람을 보내 진범을 잡아 왔다.', 'ok'); cnt(P, 'culprit'); pardon(P, 'culprit'); }
    else { rd.n = 0; i.say(P, '증인이 맹 문 앞에서 말을 바꾸었다. 누군가 먼저 손을 썼다. 처음부터 다시다.', 'ng'); }
  }
}
function* redeemYear(P) {
  const f = P.flags; if (!f.gongjeok || P.age < 16 || P.jail || P.captivity) return;
  const rd = f.redeem, yrs = P.year - f.gongjeok;
  if (!rd) {
    if (yrs >= 1 && !(f.redeemOfferY > P.year - 4) && !(f.redeemNo > P.year - 6) && P.R() < 0.35) { f.redeemOfferY = P.year; yield* redeemOffer(P); }
    return;
  }
  if (rd.k === 'deed') { if (rd.n >= 2 && !(rd.wait > P.year - 2)) yield* hearing(P); else if (P.R() < 0.5) yield* deedStep(P); }
  else if (rd.k === 'culprit') { if (P.R() < 0.55) yield* culpritStep(P); }
}
// 해마다(일정과 무관하게): 옥살이를 마친 자수자, 세월에 맡긴 은거자
SOC.tick = function (P) {
  const i = I(), f = P.flags;
  if (f.gongjeok && f.redeem) {
    const rd = f.redeem;
    if (rd.k === 'surrender' && !P.jail && P.year >= rd.until) { i.say(P, '무림맹 뇌옥의 문이 열렸다. 삼 년 만에 본 하늘이었다.', 'big'); pardon(P, 'surrender'); }
    else if (rd.k === 'hermit') {
      if (!f.hidden || P.infamy > rd.inf * 1.2 + 500) { f.redeem = null; i.say(P, '산을 내려왔다. 은거로 지운 세월이 다시 처음으로 돌아갔다.', 'muted'); }
      else if (P.year - rd.y >= 10 && P.R() < 0.4) { i.say(P, '산 아래에서 소식이 올라왔다. 맹주가 바뀌었고, 새 맹주는 옛 추살령 몇 장을 거두었다 한다. 그 가운데 내 이름도 있었다.', 'muted'); pardon(P, 'hermit'); }
    }
  }
  plagueRoll(P);
  if (P.flags.wedWait && P.year > P.flags.wedWait) P.flags.wedWait = null;
};

// ================= 2. 지역 =================
SOC.careerMul = (P, cid, region) => { const r = G.REGIONS[region || P.region] || {}; return ((r.career || {})[cid || P.career]) || 1; };
// 특산 약재 값: 그 지역 특산이면 0.7배, 다른 지역의 특산을 여기서 사면 1.3배
const SP_HOME = (() => { const m = {}; for (const [rn, r] of Object.entries(G.REGIONS || {})) for (const id of r.sp || []) (m[id] = m[id] || []).push(rn); return m; })();
SOC.spMul = (P, id) => { if (!id || !SP_HOME[id]) return 1; return SP_HOME[id].includes(P.region) ? 0.7 : 1.3; };
SOC.spHome = id => SP_HOME[id] || [];
// 교역: 이 고장 상품을 사서 그 상품이 나지 않는 곳에 판다(0.7 → 1.3). 같은 상품이 나는 곳으로 가면 이문이 거의 없다
SOC.tradeGood = function (P, to) {
  const here = G.REGIONS[P.region] || {}, tr = G.PLACES2[to] && G.PLACES2[to].r, there = G.REGIONS[tr] || {};
  const goods = here.goods || [];
  if (!goods.length) return { good: null, k: 1 };
  const g = pk(P, goods), native = (there.goods || []).includes(g);
  return { good: g, k: native ? 1 : 1.3 / 0.7, native, to: tr };
};

// ================= 3. 신분 =================
SOC.status = function (P) {
  const f = P.flags.status; if (f) return f;
  const o = (P.origin && P.origin.status) || '양민';
  if (['관원', '황족'].includes(o)) return o;
  if (P.career === 'scholar' && (P.rung || 0) >= 3) return '관원';
  if (P.career === 'scholar' && (P.rung || 0) >= 1 && o !== '천민') return '사(士)';
  return o;
};
const GOV_RE = /관아|관부|관청|포졸|포쾌|포두|현령|지현|지부|사또|아전|관리|관군|수령|벼슬|조정|어사|순무|형방/;
const GOV_CK = { '사(士)': 10, 관원: 25, 황족: 25 };
// 사건을 열 때: 관부와 얽힌 일이면 신분 보정(판정에 더함), 그리고 만난 경위에 쓸 사건 이름
const prevOnTpl = LIFE.onTpl;
LIFE.onTpl = function (P, t) {
  if (prevOnTpl) prevOnTpl(P, t);
  P._evN = t.n; P._evY = P.year;
  const s = SOC.status(P), gov = ['관아', '관아 앞'].includes(t.at) || GOV_RE.test(`${t.n || ''} ${(t.who && t.who.r) || ''} ${String(t.s || '').slice(0, 80)}`);
  P._govCk = gov ? (GOV_CK[s] || 0) : 0;
  if (P._govCk) cnt(P, 'govCk');
  if (t.id === 'st_betrayal') { I().addAch(P, '배신당하다'); cnt(P, 'betrayed'); }
};
function* statusYear(P) {
  const i = I(), J = i.J, f = P.flags, s = SOC.status(P);
  if (P.age < 16 || P.captivity || P.jail) return;
  // 속량: 천민이 돈(100냥)이나 큰 이름으로 양민이 된다
  if (s === '천민' && !(f.freeY > P.year - 3) && P.R() < 0.35) {
    const famed = i.stageOf(P.fame) >= 2;
    if (P.wealth >= 100 || famed) {
      f.freeY = P.year;
      const fee = famed ? 0 : 100;
      const text = famed ? `옛 주인집 사람이 문서를 들고 찾아왔다. "이름이 이만큼 났는데 아직 노비 문서에 묶여 있다는 게 말이 되나. 주인어른이 풀어 주라 하셨소."` : `천적(賤籍)에 묶인 몸이다. 과거도, 관부의 일도, 혼처도 이 이름 하나에 막힌다. 관아에 속량금 100냥을 내면 양민의 호적에 오를 수 있다.`;
      const opts = famed ? [['문서를 받는다', '양민이 된다'], ['사양한다', '']] : [['속량금을 낸다', '100냥. 양민이 된다'], ['아직은 아니다', '']];
      const ch = yield* ask(P, '속량', text, opts);
      i.say(P, text, 'act'); i.say(P, `▸ ${opts[ch][0]}`, 'pick');
      if (ch === 0) { P.wealth -= fee; f.status = '양민'; i.say(P, '호적의 이름 옆에 붙었던 「천」 자가 지워졌다. 이제 양민이다.', 'big'); P.events.push(`${P.age}세에 속량되어 양민이 되었다`); i.addAch(P, '속량'); cnt(P, 'free'); }
      return;
    }
  }
  // 매관: 재산 4단(1만 냥) 이상, 관원이 아닌 양민·사(士). 돈으로 산 벼슬은 명성 대신 악명이 조금 붙는다
  if ((s === '양민' || s === '사(士)') && P.wealth >= 10000 && P.age >= 25 && P.age <= 60 && !(f.buyY > P.year - 6) && !f.gongjeok && P.R() < 0.2) {
    f.buyY = P.year;
    const cost = Math.round(3000 * ((G.REGIONS[P.region] || {}).price || 1));
    const text = `현의 아전이 넌지시 말을 꺼냈다. "${i.money(cost)}이면 동지(同知) 자리 하나가 빈다 하오. 이름만 걸어 두어도 관부 일이 한결 수월해질 게요."`;
    const opts = [['벼슬을 산다', `${i.money(cost)}. 관원이 된다. 관부 판정 +25, 악명이 조금 붙는다`], ['사양한다', '']];
    const ch = yield* ask(P, '매관', text, opts);
    i.say(P, text, 'act'); i.say(P, `▸ ${opts[ch][0]}`, 'pick');
    if (ch === 0) { P.wealth -= cost; f.status = '관원'; f.office = { k: '매관', y: P.year }; i.addFame(P, 300, 'infamy'); i.say(P, '관복 한 벌과 인장이 왔다. 고을 사람들이 나를 나리라 부르기 시작했다. 뒤에서는 돈으로 산 벼슬이라 수군댔다.', 'big'); P.events.push(`${P.age}세에 벼슬을 샀다`); i.addAch(P, '매관'); cnt(P, 'buy'); }
    return;
  }
  // 탄핵: 관원이 무림 일에 드러나게 끼면(무림 세력 소속, 이름난 무인, 공적) 어사가 탄핵한다
  if (s === '관원' && !(f.impY > P.year - 4)) {
    const m = P.member && i.facDef(P.member.fid);
    const murim = (m && !['gov', 'guard', 'military'].includes(m.lad)) || f.gongjeok || i.stageOf(P.infamy) >= 2 || (P.realm >= 3 && i.stageOf(P.fame) >= 2);
    if (murim && P.R() < 0.25) {
      f.impY = P.year;
      const why = f.gongjeok ? '무림공적과 같은 얼굴의 관원' : m ? `${m.n}에 몸담은 관원` : '칼부림으로 이름난 관원';
      const text = `순안어사가 상소를 올렸다. 「${LIFE._in.J(why, '이가')} 녹을 먹는다」는 내용이다. 조정이 해명을 요구한다.`;
      const bribe = Math.round(200 + P.wealth * 0.1);
      const opts = [['해명 상소를 올린다', '학식'], ['뇌물로 덮는다', `${i.money(bribe)}`], ['관복을 벗는다', '관원 신분을 내려놓는다']];
      const ch = yield* ask(P, '탄핵', text, opts);
      i.say(P, text, 'act'); i.say(P, `▸ ${opts[ch][0]}`, 'pick'); cnt(P, 'impeach');
      const lose = () => { f.status = '양민'; f.office = null; if (P.career === 'scholar' && P.rung >= 3) P.rung = 2; P.events.push(`${P.age}세에 탄핵으로 벼슬을 잃었다`); };
      if (ch === 0) { if (i.check(P, '학식', 60, 0, '탄핵 해명').ok) i.say(P, '상소가 받아들여졌다. 어사는 다음 사람을 찾아 떠났다.', 'ok'); else { lose(); i.say(P, '해명은 읽히지도 않았다. 파직의 교지가 내려왔다.', 'ng'); } }
      else if (ch === 1) { if (P.wealth >= bribe && P.R() < 0.7) { P.wealth -= bribe; i.say(P, '어사의 집사에게 은자를 보냈다. 상소는 다른 상소 밑에 깔렸다.', 'muted'); } else { lose(); i.say(P, '뇌물이 들통났다. 파직에 더해 장 스무 대를 맞았다.', 'ng'); i.hurtMe(P, 1, { why: '장형을 맞아' }); } }
      else { lose(); i.say(P, '관복을 개어 관아에 돌려보냈다. 홀가분했다.', 'muted'); }
    }
  }
}

// ================= 4. 평판 =================
// 파문당하거나 등진 사문은 평판이 −50을 넘지 않는다(사면이나 복귀로 풀린다)
SOC.repCap = function (P, fid) {
  const f = P.flags;
  if (f.expelled === fid || (f.apostate && f.apostate.fid === fid)) return -50;
  return 100;
};
function partners(P, fid) {
  const al = new Set(), rv = new Set();
  for (const [a, b] of G.ALLIES || []) { if (a === fid) al.add(b); if (b === fid) al.add(a); }
  for (const [a, b] of G.RIVALS || []) { if (a === fid) rv.add(b); if (b === fid) rv.add(a); }
  const W = P.world && P.world.F && P.world.F[fid];
  if (W && W.rels) for (const [id, v] of Object.entries(W.rels)) { const o = P.world.F[id]; if (!o || o.alive === false) continue; if (v >= 50) al.add(id); else if (v <= -60) rv.add(id); }
  al.delete(fid); rv.delete(fid); for (const x of al) rv.delete(x);
  return { al: [...al], rv: [...rv] };
}
SOC.partners = partners;
// 동맹에 30% 같이, 숙적에 30% 반대로(한 번만 번진다)
SOC.repSpread = function (P, fid, v) {
  const d = Math.round(v * 0.3); if (!d) return;
  const { al, rv } = partners(P, fid), add = I().repAdd;
  for (const x of al) add(P, x, d, true);
  for (const x of rv) add(P, x, -d, true);
  cnt(P, 'spread');
};
// 입문: 그 세력 +20(번짐 포함), 숙적은 −30에서 시작
SOC.joinRep = function (P, fid) {
  I().repAdd(P, fid, 20);
  for (const x of partners(P, fid).rv) P.rep[x] = Math.min(P.rep[x] || 0, -30);
};

// ================= 5. 인연 =================
const KIN_R = ['아버지', '어머니', '형제자매', '자식', '손주'];
SOC.howMet = function (P, n, rel) {
  if (n.howMet) return;
  const i = I();
  const ev = KIN_R.includes(rel) && P.age <= 1 ? '태어날 때부터' : P._evY === P.year && P._evN ? P._evN : null;
  n.howMet = { age: P.age, y: P.year, place: i.atText(P), ev, rel: rel || null };
};
SOC.howText = function (P, n) {
  const h = n.howMet; if (!h) return '';
  if (h.ev === '태어날 때부터') return '태어날 때부터 곁에 있던 사람이다';
  return `${h.age}살 때 ${h.place}에서 ${h.ev ? `「${h.ev}」 일로 ` : ''}처음 만났다`;
};
// 사건이 끝난 뒤 그 사람의 연대기에 결과 한 마디
const STAGE_W = { 대성공: '크게 해냈다', 성공: '해냈다', 실패: '그르쳤다', 대실패: '크게 그르쳤다' };
SOC.logLine = function (P, t, c, stage, passed) {
  const pick = String((c && c.t) || '').replace(/<[^>]+>/g, '').replace(/[.!?]/g, '').trim();
  const p2 = pick.length > 14 ? pick.slice(0, 13) + '…' : pick;
  const w = passed ? '지나쳤다' : STAGE_W[stage] || '';
  return `${P.age}세 · ${t.n}${p2 || w ? ` — ${[p2, w].filter(Boolean).join(', ')}` : ''}`;
};
// 사별 뒤 재혼은 3년 뒤부터
SOC.mourning = function (P) {
  const sp = P.spouse;
  if (sp && sp.alive === false && sp.died != null && P.year - sp.died < 3) return sp;
  const dead = P.bonds.find(b => b.alive === false && (b.rels || []).includes('배우자') && b.died != null && P.year - b.died < 3);
  return dead || null;
};
// 제자 여섯 단계: 입문 → 첫 초식 → 첫 싸움 → 하산 또는 곁에 → 직전제자 지정 → 청출어람 또는 배신
const DS_GAP = [0, 1, 2, 2, 1, 3];
const TEACH = ['기초', '전수', '실전'];
function* discYear(P) {
  const i = I(), J = i.J;
  const L = P.bonds.filter(b => b.alive !== false && !b.captive && !b.gone && (b.rels || []).includes('제자') && !(b.rels || []).includes('원수') && !(b.rels || []).includes('자식'));
  if (!L.length || P.age < 20) return;
  for (const n of L) if (!n.ds) n.ds = { st: 1, y: P.year, y0: P.year };
  // 장면을 갖는 제자는 직전제자와 먼저 든 둘까지. 나머지는 몇 해에 한 번 묶어서 소식으로
  const named = L.filter(n => n.ds.heir).concat(L.filter(n => !n.ds.heir).sort((a, b) => (a.ds.y0 ?? a.ds.y) - (b.ds.y0 ?? b.ds.y) || (a.id || 0) - (b.id || 0))).slice(0, 3);
  const rest = L.filter(n => !named.includes(n));
  if (rest.length >= 2 && !(P.flags.discNewsY > P.year - 3) && P.R() < 0.4) { P.flags.discNewsY = P.year; i.say(P, `다른 제자 ${rest.length}명은 저마다 수련을 이어 간다. ${J(rest[0].name, '이가')} 요즘 가장 부지런하다고 한다.`, 'muted'); }
  if (P.flags.discY === P.year) return;
  const due = named.filter(n => n.ds.st < 6 && P.year - n.ds.y >= DS_GAP[n.ds.st]);
  if (!due.length || P.R() >= 0.6) return;
  const n = due[0], st = n.ds.st; P.flags.discY = P.year;
  const tal = n.tal || 0.7, good = tal >= 1 || P.R() < 0.4;
  if (st === 1) {
    const text = `${J(n.name, '이가')} 문하에 든 지 한 해다. 이제 무엇을 먼저 가르칠지 정해야 한다. ${tal >= 1 ? '눈이 빠르고 손이 먼저 따라오는 아이다.' : '느리지만 한번 붙은 것은 놓지 않는 아이다.'}`;
    const opts = [['기초를 다진다', '느리지만 탈이 없다'], ['내 무공을 전수한다', '빠르다. 내 성취가 높아야 한다'], ['실전에 내보낸다', '실전이 붙는다. 다칠 수 있다']];
    const ch = yield* ask(P, '제자의 첫 초식', text, opts, n);
    n.teach = TEACH[ch]; i.say(P, text, 'act'); i.say(P, `▸ ${opts[ch][0]}`, 'pick');
    const m = i.mainArt(P), deep = m && i.s12(m) >= 8;
    if (ch === 0) i.say(P, `해가 바뀌도록 마보와 호흡만 시켰다. ${J(n.name, '이가')} 불평 한마디 없이 버텼다. 다리가 바위처럼 굳어 갔다.`, 'bond');
    else if (ch === 1) { if (deep && good) { n.realm = Math.max(n.realm || 0, 1); i.say(P, `${m ? '「' + m.def.n + '」의 ' : ''}첫 초식을 손에 쥐여 주었다. 사흘 만에 흉내를 냈고, 한 달 만에 바람 소리가 났다.`, 'ok'); } else i.say(P, '내 초식을 그대로 옮겨 주려 했지만 아이 손에서 자꾸 흩어졌다. 가르치는 나부터 덜 익었다는 것을 알았다.', 'muted'); }
    else { n.real = (n.real || 0) + 20; i.say(P, `${J(n.name, '을를')} 표행 길에 딸려 보냈다. 돌아온 얼굴에 생채기와 함께 눈빛이 섰다.`, 'bond'); }
    n.bond = (n.bond || 0) + 5;
  } else if (st === 2) {
    const p = n.teach === '실전' ? 0.65 : n.teach === '전수' ? 0.55 : 0.45;
    const win = P.R() < p * (tal >= 1 ? 1.2 : 1);
    const foe = pk(P, ['장터 왈패', '다른 무관의 제자', '산길의 좀도둑', '시비 거는 낭인']);
    i.say(P, `${J(n.name, '이가')} 처음으로 칼을 섞었다. 상대는 ${LIFE._in.ESS(foe)}.`, 'act');
    if (win) { n.realm = Math.max(n.realm || 0, 1); n.real = (n.real || 0) + 15; n.bond = (n.bond || 0) + 8; i.say(P, `${J(n.name, '이가')} 이겼다. 돌아와서는 내 앞에서 몇 번이고 그 합을 다시 펼쳐 보였다. ${n.teach === '기초' ? '다져 둔 하체가 끝까지 버텼다.' : ''}`, 'ok'); }
    else { n.bond = (n.bond || 0) + 3; i.say(P, `${J(n.name, '이가')} 졌다. 팔에 붕대를 감고 돌아와 고개를 들지 못했다. ${n.teach === '실전' ? '너무 일찍 내보냈나 싶었다.' : '그날 밤 혼자 연무장에 나가 있었다.'}`, 'ng'); }
  } else if (st === 3) {
    const text = `${J(n.name, '이가')} 이제 제법 한 사람 몫을 한다. 밖에서 부르는 곳도 생겼다. 산을 내려보낼지, 곁에 더 둘지 정해야 한다.`;
    const opts = [['하산시킨다', '제 길을 가게 한다. 인연은 이어진다'], ['곁에 더 둔다', '더 가르친다. 아이가 답답해할 수도 있다']];
    const ch = yield* ask(P, '제자의 하산', text, opts, n);
    i.say(P, text, 'act'); i.say(P, `▸ ${opts[ch][0]}`, 'pick');
    if (ch === 0) { n.sentDown = true; n.bond = (n.bond || 0) + 10; i.say(P, `${J(n.name, '이가')} 큰절을 세 번 올리고 산을 내려갔다. 돌아보지 말라 했는데 두 번 돌아보았다.`, 'bond'); }
    else { const ok = P.R() < 0.6; n.bond = (n.bond || 0) + (ok ? 6 : -8); i.say(P, ok ? `${J(n.name, '이가')} 고개를 숙였다. "아직 배울 것이 많습니다." 그 말이 진심인 듯했다.` : `${J(n.name, '이가')} 대답은 했지만 눈은 산 아래를 보고 있었다.`, ok ? 'bond' : 'cold'); }
  } else if (st === 4) {
    const pool = L.filter(x => x.ds && x.ds.st >= 4 && !x.ds.heir);
    if (!L.some(x => x.ds.heir)) {
      if (pool.length >= 2) {
        const c3 = pool.slice(0, 3);
        const text = `제자가 여럿이다. 내 무공의 끝을 잇는 직전제자는 하나뿐이다. ${c3.map(x => `${x.name}(${i.REALMS[x.realm || 0]})`).join(', ')} 가운데 누구에게 맡길까.`;
        const opts = c3.map(x => [`${J(x.name, '을를')} 직전제자로 정한다`, `${x.teach ? x.teach + '로 길렀다' : ''}`]);
        const ch = yield* ask(P, '직전제자', text, opts, c3[0]);
        const h = c3[ch]; h.ds.heir = true; h.bond = (h.bond || 0) + 15; h.title = h.title || '직전제자';
        i.say(P, text, 'act'); i.say(P, `▸ ${opts[ch][0]}`, 'pick');
        i.say(P, `${J(h.name, '이가')} 무릎을 꿇고 차를 올렸다. 다른 제자들은 말이 없었다.`, 'bond');
        for (const x of c3) if (x !== h) { x.bond = (x.bond || 0) - 15; x.passed = P.year; if (x.bond < 10 && P.R() < 0.35) { x.sentDown = true; x.gone = true; i.say(P, `얼마 뒤 ${J(x.name, '이가')} 인사도 없이 산을 내려갔다.`, 'cold'); } }
        cnt(P, 'heir');
      } else { n.ds.heir = true; n.title = n.title || '직전제자'; i.say(P, `${J(n.name, '을를')} 직전제자로 삼았다. 따로 정할 것도 없었다. 내 무공을 이을 아이는 처음부터 이 아이였다.`, 'bond'); cnt(P, 'heir'); }
    }
  } else if (st === 5) {
    if ((n.realm || 0) >= P.realm && P.realm >= 2) { i.say(P, `${J(n.name, '이가')} 나를 넘어섰다. 대련에서 내 칼이 처음으로 밀렸다. 이상하게 기뻤다.`, 'big'); i.addAch(P, '청출어람(제자)'); i.addFame(P, 2000); n.ds.end = '청출어람'; }
    else if (((n.bond || 0) < 20 && !n.ds.heir) || (n.passed && P.R() < 0.3)) {
      const m = i.mainArt(P);
      i.say(P, `${J(n.name, '이가')} 밤사이 사라졌다. ${m ? `「${m.def.n}」의 구결을 적은 책도 함께 없어졌다.` : '내 방의 궤짝이 비어 있었다.'} 가르친 손으로 등을 찔린 기분이었다.`, 'ng');
      n.rels = n.rels.filter(r => r !== '제자').concat('원수'); n.bond = -40; n.ds.end = '배신';
      i.addAch(P, '배신당하다'); cnt(P, 'betrayed');
      i.addHook(P, { k: '복수', n, due: P.year + 3 + Math.floor(P.R() * 5), why: '무공을 들고 달아난 제자' });
      P.events.push(`${P.age}세에 제자 ${J(n.name, '이가')} 무공을 들고 떠났다`);
    } else { if (P.year - n.ds.y < 8) return; n.ds.end = '곁에'; i.say(P, `${J(n.name, '이가')} 내 곁에서 제 몫을 한다. 큰 이름은 없어도 내 무공을 가장 바르게 쓰는 아이다.`, 'bond'); }
  }
  n.ds.st = st + 1; n.ds.y = P.year; cnt(P, 'disc' + st);
  (n.log = n.log || []).push(`${P.age}세 · ${['', '첫 초식', '첫 싸움', '하산의 갈림길', '직전제자', '사제의 끝'][st]}`);
}
SOC.discText = n => { if (!n.ds) return ''; const nm = ['', '입문', '첫 초식', '첫 싸움을 치름', '하산·곁에 둠을 정함', '직전제자를 정함', n.ds.end || '끝'][n.ds.st] || ''; return `${n.ds.heir ? '직전제자 · ' : ''}${nm}${n.teach ? ` · 가르침: ${n.teach}` : ''}`; };

// ================= 6. 의원의 맥진 =================
// 치료할 때 의원이 맥을 짚다 숨은 체질·맥을 알아본다(동네 의원 30%, 큰 의원 60%)
SOC.pulse = function (P, docName, big) {
  if (!LIFE.T || P.R() >= (big ? 0.6 : 0.3)) return false;
  const order = ['천품', '극품', '상품', '중품', '하품', '범품'];
  const t = P.traits.filter(x => P.hidden.includes(x.id) && ['지체', '맥', '몸'].includes(x.c)).sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier))[0];
  if (!t) return false;
  cnt(P, 'pulse');
  return LIFE.T.reveal(P, t, `${I().J(docName, '이가')} 맥을 짚다가 손을 멈췄다. "상처는 둘째요. 이 맥은 처음 보오."`);
};

// ================= 7. 역병의 해 =================
// 「역병 마을」 자리는 그해(또는 지난해) 내 지역에 역병이 돌 때만 열린다. 세계 시뮬레이션이 꺼진 생은 지역 재해 확률로 따로 굴린다
function plagueRoll(P) {
  if (P.plagueChk === P.year) return; P.plagueChk = P.year;
  const w = P.world;
  if (w && w.hz) { if (w.hz.some(h => h[0] === P.year && h[1] === P.region && h[2] === '역병')) P.plagueY = P.year; return; }
  const hz = ((G.REGIONS[P.region] || {}).hz || []).find(h => h.k === '역병' && (!h.y || (P.year >= h.y[0] && P.year <= h.y[1])));
  if (P.R() * 100 < (hz ? hz.p : 1)) P.plagueY = P.year;
}
SOC.plague = P => { plagueRoll(P); return P.plagueY != null && P.year - P.plagueY <= 1 || (P.flags.lastCrisisK === 'plague' && P.year - P.flags.lastCrisis <= 1); };
SOC.tplOk = function (P, t) {
  if (t.at === '역병 마을' && t.id === 'xy_plague_help') return SOC.plague(P);
  if (t.src === '연애' && SOC.mourning(P)) return false;
  return true;
};

// ================= 8. 화면에 쓰는 값 =================
// 「천만 분의 N번째 삶」: 출생 주사위(d10,000,000)를 이 생의 seed에서 꺼낸다
SOC.lifeNo = P => ((P.seed >>> 0) % 10000000) + 1;
SOC.startTitle = P => (P.start && P.start.title) || '';
// 엔딩의 세계 흐름: 살아 있던 동안 갈린 세계의 갈래(routes)와 큰 닻 사건
SOC.worldFlow = function (P) {
  const w = P.world; if (!w || !P.start) return null;
  const a = P.start.y, b = P.start.y + P.age;
  const routes = (w.routes || []).filter(r => r.y <= b);
  const last = routes.length ? routes[routes.length - 1] : null;
  const ev = (w.ev || []).filter(e => e.k === '닻' && e.y >= a && e.y <= b).slice(-5).map(e => ({ y: e.y, t: e.t }));
  return { route: last ? last.route : '정본의 강호', routeY: last ? last.y : null, during: routes.filter(r => r.y >= a).map(r => r.route), ev };
};

// ================= 해마다(일정 안) =================
SOC.year = function* (P) {
  yield* redeemYear(P); if (!P.alive) return;
  yield* statusYear(P); if (!P.alive) return;
  yield* discYear(P);
};
SOC.stats = P => C(P).n;
})(typeof window !== 'undefined' ? window : globalThis);
// 2026-12-07 p16 보강(docs/p16-stories.md 끝 절): 숨은 사정 「원수 집안의 핏줄」, 정파 장로급 이상을 죽인 자는 무림공적의 문턱이 낮아진다
(function (G) {
const LIFE = G.LIFE; if (!LIFE || !LIFE.SOC) return;
const I = () => LIFE._in, SOC = LIFE.SOC;
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
// life.js giveStory: 내게 원수가 있으면 가까워진 사람의 18%가 그 집안 핏줄이다
SOC.foeBlood = function (P, n) {
  if (n.secret || P.R() >= 0.18) return false;
  const foe = (P.bonds || []).find(b => (b.rels || []).includes('원수') && b.id !== n.id && !b.family && !(b.rels || []).some(r => ['아버지', '어머니', '형제자매'].includes(r)));
  if (!foe) return false;
  n.secret = { k: '원수 핏줄', t: `${foe.name}의 ${pk(P, ['조카', '배다른 동생', '먼 친척', '외손'])}이다. 그 집안과 연을 끊고 성을 바꿔 살아왔다.`, foe: foe.id };
  SOC.p16 = (SOC.p16 || 0) + 1; return true;
};
SOC.foeBloodEvent = function* (P, n) {
  const i = I(), s = n.secret, foe = (P.bonds || []).find(b => b.id === s.foe), J = i.J;
  const opts = [['핏줄은 죄가 아니라며 감싼다', '사이가 깊어진다'], ['곁에서 내친다', '사이가 끝난다'], ['원수를 칠 길잡이로 삼는다', `남몰래 한 일. ${foe && foe.alive !== false ? '원수 앞에 선다' : '원수는 이미 없다'}`], ['둘 사이를 풀어 달라 부탁한다', '풍모. 되면 원한이 풀린다']];
  const text = `${J(n.name, '이가')} 무릎을 꿇었다. "말하지 못한 것이 있습니다. 저는 ${s.t.replace(/이다\. /, '입니다. ').replace(/살아왔다\.$/, '살아왔습니다.')}"`;
  let ch = (n.bond || 0) >= 50 ? 0 : P.align < -10 ? 2 : 3;
  if (!P.auto) { ch = yield { ask: '털어놓은 사정', text, who: n, month: P.month, options: opts.map(o => [o[0], o[1], 'fore']) }; if (!Number.isInteger(ch) || !opts[ch]) ch = 0; }
  i.say(P, text, 'bond', P.month); i.say(P, `▸ ${opts[ch][0]}`, 'pick', P.month);
  if (ch === 0) { n.bond = Math.min(100, (n.bond || 0) + 20); i.say(P, `${J(n.name, '은는')} 고개를 들지 못했다. 그날 밤 처음으로 제 본래 성을 말해 주었다.`, 'ok', P.month); return; }
  if (ch === 1) { n.bond = Math.max(-40, (n.bond || 0) - 40); n.rels = (n.rels || []).filter(r => !['벗', '의형제', '정인', '수하', '제자'].includes(r)); i.say(P, `${J(n.name, '은는')} 짐을 싸서 떠났다. 문간에서 한 번 돌아보았다.`, 'muted', P.month); return; }
  if (ch === 2) {
    P.shade = (P.shade || 0) + 10; n.bond = Math.max(0, (n.bond || 0) - 10);
    if (!foe || foe.alive === false) { i.say(P, '원수는 이미 세상에 없었다. 남은 것은 서먹해진 사이뿐이다.', 'muted', P.month); return; }
    i.say(P, `${J(n.name, '이가')} 그 집안 뒷문과 ${J(foe.name, '이가')} 혼자 드는 시각을 그려 주었다.`, 'muted', P.month);
    const r = yield* i.fightAsk(P, foe, '원수', { lethal: true }); if (P.alive && r.win) i.say(P, `${J(n.name, '은는')} 그 소식을 듣고 사흘을 방에서 나오지 않았다.`, 'muted', P.month);
    return;
  }
  const r = i.check(P, '풍모', 60, (n.bond || 0) / 10);
  if (r.ok && foe && foe.alive !== false) { foe.rels = (foe.rels || []).filter(x => x !== '원수'); if (!foe.rels.length) foe.rels.push('아는 사람'); foe.bond = Math.max(foe.bond || 0, 0); n.bond = Math.min(100, (n.bond || 0) + 25); i.say(P, `${J(n.name, '이가')} 제 집안을 찾아가 석 달을 머물렀다. 돌아올 때 ${foe.name}의 서찰을 들고 왔다. 「지난 일은 땅에 묻자.」`, 'big', P.month); i.addFame(P, 200); SOC.p16r = (SOC.p16r || 0) + 1; }
  else i.say(P, `${J(n.name, '이가')} 집안에 다녀왔지만 문은 열리지 않았다.`, 'muted', P.month);
};
// 정파 장로급 이상을 죽였다(life.js 살해 줄)
const ELDER = /장로|장문|가주|맹주|방주|태상|호법|당주|원로/;
SOC.onKill = function (P, n) {
  const i = I(), f = n.fid && i.facDef(n.fid);
  if (!((n.t === '정') || (f && f.t === '정')) || !ELDER.test(n.role || '') || (n.realm || 0) < 4) return;
  P.flags.killedElder = { y: P.year, n: n.name, org: n.org || (f && f.n) || '' };
  i.addFame(P, 1500 + (n.realm || 4) * 500, 'infamy');
  for (const x of G.FACTIONS || []) if (x.t === '정') i.repAdd(P, x.id, -10, true);
  i.say(P, `${n.org || (f && f.n) || '정파'}의 ${i.J(J0(n.role), '을를')} 벤 일이 무림맹에 들어갔다. 맹의 원로들이 모였다는 말이 돈다.`, 'ng');
  SOC.elderKill = (SOC.elderKill || 0) + 1;
};
const J0 = r => String(r || '어른').replace(/^.*의\s*/, '');
})(typeof window !== 'undefined' ? window : globalThis);
