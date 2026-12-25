// 하사와 재산(T45, 2026-12-08). 조정이나 내 소속이 공을 갚을 때 주루·점포·땅·가신을 내린다.
//  1. 까닭: 소속에서 높은 자리(당주·총관·단주 등)에 올랐을 때, 조정의 생업(무관·환관·학자관료)에서 높은 단에 올랐을 때,
//     소집 전쟁에서 이기고 공을 받았을 때(적장을 베었거나 공이 컸다). 엔진의 promote·rungUp·WAR.chainEnd가 ES.due로 알린다.
//     아이·무림공적·관아에 쫓기는 몸·옥에 갇힌 몸·녹림(산채)에는 내리지 않는다. 받을지 사양할지는 내가 고른다.
//  2. 재산 목록 P.estate = [{ id, k, n, src, from, why, y0, inc, up, men, mgr, st }]
//     k: land(땅) / tavern(주루) / shop(점포) / men(가신). inc 한 해 수입, up 한 해 유지비. 한 해 장부(economyYear)에 들어간다.
//  3. 재산마다 작은 후속 사건: 장궤가 빼돌린다(조용히 시작해 이듬해 장부에서 드러난다), 왈패가 자릿세를 달라 한다,
//     이웃 지주가 경계를 다툰다, 흉년에 소작인이 감면을 청한다, 가신이 부탁을 한다(거절이 쌓이면 떠난다).
//  4. 거두어 감: 소속의 하사는 그 소속을 떠나면 거둔다. 조정의 하사는 공적·수배·녹림이 되면 몰수한다.
(function () {
const I = () => LIFE._in;
const ES = LIFE.ES = { stats: { due: 0, grant: 0, decline: 0, skipped: {}, reclaim: {}, ev: {} } };
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const KN = { land: '땅', tavern: '주루', shop: '점포', men: '가신' };
ES.KN = KN;

// 소속별: 하사를 내리는 자리 [첫째, 둘째](사다리 단계). 없는 소속(녹림·개방·살막·그림자 조직)은 하사가 없다
const SEAT = { sect: [5, 8], clan: [4, 6], league: [3, 6], demon: [4, 7], escort: [3, 5], info: [3, 6], guard: [2, 4] };
// 자리가 오르지 않아도 공적(P.merit)이 이만큼 쌓이면 소속이 한 번 갚는다(사다리 셋째 단 이상)
const MERIT_AT = 120;
// 조정의 생업: 그 단에 오르면 조정이 내린다
const RUNG = { military: [3, 5], eunuch: [3, 5], scholar: [4, 5] };

// 받을 수 없는 사람
function barred(P) {
  const f = P.flags || {};
  if (!P.alive || P.age < 18 || P.jail || P.captivity) return '몸';
  if (f.gongjeok) return '공적';
  if ((P.wanted || 0) > P.year) return '수배';
  const i = I(), m = P.member, fd = m && i.facDef(m.fid);
  if (fd && fd.lad === 'bandit') return '녹림';
  return null;
}
ES.barred = barred;

// 엔진이 알린다: 공을 세웠다. 해가 바뀌는 첫 달에 하사가 내려온다
ES.due = function (P, d) {
  if (!P || !d) return;
  ES.stats.due++;
  const q = P.esDue || (P.esDue = []);
  if (q.length >= 2) return;
  const got = P.flags.esGot || (P.flags.esGot = {});
  if (got[d.key] || q.some(x => x.key === d.key)) return;
  got[d.key] = P.year;
  q.push(Object.assign({ y: P.year }, d));
};
// 소속에서 자리가 올랐다(life.js promote)
ES.onRank = function (P, f, rank, nm) {
  const s = SEAT[f.lad]; if (!s) return;
  const lv = rank === s[1] ? 2 : rank === s[0] ? 1 : 0; if (!lv) return;
  ES.due(P, { key: `fac:${f.id}:${lv}`, src: 'fac', fid: f.id, lv, why: `${nm}에 오른 것` });
};
// 조정의 생업에서 단이 올랐다(life.js rungUp)
ES.onRung = function (P, c, rung) {
  const s = RUNG[c.id]; if (!s) return;
  const lv = rung === s[1] ? 2 : rung === s[0] ? 1 : 0; if (!lv) return;
  ES.due(P, { key: `court:${c.id}:${lv}`, src: 'court', career: c.id, lv, why: `${c.lad[rung]}에 오른 것` });
};
// 소집 전쟁에서 이기고 공을 받았다(war.js chainEnd)
ES.onWar = function (P, S) {
  const v = S.v || {}, i = I();
  if (v.endK !== 'won' || !v.tookCredit || !(v.hero || (v.score || 0) >= 6)) return;
  const m = P.member, f = m && i.facDef(m.fid);
  const why = v.hero ? '전쟁에서 적장을 벤 공' : '전쟁에서 세운 큰 공';
  if (f && SEAT[f.lad]) ES.due(P, { key: `war:${P.year}`, src: 'fac', fid: f.id, lv: 2, why, war: true });
  else if (P.career === 'military') ES.due(P, { key: `war:${P.year}`, src: 'court', career: 'military', lv: 2, why, war: true });
};

// ---------- 무엇을 내리는가 ----------
// 사문(절)·도문은 전답의 소출을 맡긴다. 세가는 점포, 무림맹·하오문은 주루, 마교·관군은 가신, 표국은 분국의 몫
function offerOf(P, d) {
  const i = I(), at = placeOf(P);
  if (d.src === 'court') {
    const lv = d.lv;
    if (d.career === 'eunuch') return lv >= 2 ? { k: 'shop', n: `${at} 저잣거리의 비단 점포`, inc: 90, mgr: '장궤' } : { k: 'shop', n: `${at} 성안의 약재 점포`, inc: 45, mgr: '장궤' };
    if (d.career === 'scholar') return lv >= 2 ? { k: 'men', n: '가노와 집사 네 사람', men: 4, up: 10, mgr: '집사' } : { k: 'land', n: `${at} 근교의 전답 마흔 마지기`, inc: 40, mgr: '마름' };
    return lv >= 2 ? (d.war ? { k: 'land', n: `${at} 근교의 둔전 일흔 마지기`, inc: 70, mgr: '마름' } : { k: 'men', n: '친병 다섯', men: 5, up: 14, mgr: '친병 대장' }) : { k: 'land', n: `${at} 근교의 둔전 서른 마지기`, inc: 32, mgr: '마름' };
  }
  const f = i.facDef(d.fid), lad = f.lad, big = d.lv >= 2, pres = 0.6 + (f.prestige || 1) * 0.3;
  const g = o => Object.assign(o, { inc: Math.round((o.inc || 0) * pres), up: Math.round((o.up || 0) * pres) });
  if (lad === 'sect') return g(big ? { k: 'land', n: `${f.n} 산문 아래 장원 하나와 전답`, inc: 60, mgr: '마름' } : { k: 'land', n: `${f.n} 소유 전답 서른 마지기의 소출`, inc: 28, mgr: '마름' });
  if (lad === 'clan') return g(big ? { k: 'tavern', n: `${at} 큰길가의 주루`, inc: 70, mgr: '장궤' } : { k: 'shop', n: `${f.n} 소유 포목 점포 하나`, inc: 38, mgr: '장궤' });
  if (lad === 'league') return g(big ? { k: 'land', n: `${at} 근교의 전답 예순 마지기`, inc: 55, mgr: '마름' } : { k: 'tavern', n: `${at} 맹의 연락처를 겸하는 주루`, inc: 35, mgr: '장궤' });
  if (lad === 'demon') return g(big ? { k: 'men', n: '교도 출신 가신 여섯', men: 6, up: 14, mgr: '가신 우두머리' } : { k: 'men', n: '교도 출신 가신 셋', men: 3, up: 7, mgr: '가신 우두머리' });
  if (lad === 'escort') return g(big ? { k: 'shop', n: `${at} 분국의 지분 셋에 하나`, inc: 75, mgr: '분국 장궤' } : { k: 'shop', n: `${at} 분국의 지분 열에 하나`, inc: 30, mgr: '분국 장궤' });
  if (lad === 'info') return g(big ? { k: 'tavern', n: `${at} 나루터 앞 객잔`, inc: 60, mgr: '장궤' } : { k: 'tavern', n: `${at} 뒷골목 찻집`, inc: 28, mgr: '장궤' });
  if (lad === 'guard') return g(big ? { k: 'men', n: '친병 다섯', men: 5, up: 12, mgr: '친병 대장' } : { k: 'land', n: `${at} 근교의 둔전 서른 마지기`, inc: 30, mgr: '마름' });
  return null;
}
function placeOf(P) {
  const id = P.place || P.home; const p = (window.PLACES2 || {})[id];
  return (p && p.n) || '고을';
}
const fromOf = (P, d) => d.src === 'court' ? '조정' : (I().facDef(d.fid) || {}).n || '소속';

// ---------- 하사 ----------
function* ask(P, title, text, options, who) {
  const i = I();
  const ch = yield { ask: title, text, month: P.month, who, npc: who, options };
  const o = options[ch] || options[0];
  i.say(P, text, 'act', P.month); i.say(P, `▸ ${o[0]}`, 'pick', P.month);
  return options.indexOf(o);
}

function* grant(P, d) {
  const i = I(), J = i.J;
  const no = barred(P);
  const sk = w => { ES.stats.skipped[w] = (ES.stats.skipped[w] || 0) + 1; };
  if (no) { sk(no); return; }
  if (d.src === 'fac' && !(P.member && P.member.fid === d.fid && !P.flags.expelled)) { sk('소속'); return; }
  if (d.src === 'court' && P.career !== d.career) { sk('생업'); return; }
  const o = offerOf(P, d); if (!o) return;
  const from = fromOf(P, d);
  const same = (P.estate || []).find(x => !x.lost && x.n === o.n); // 같은 것을 또 내리면 몫을 늘린다
  const envoy = i.makeNpc(P, d.src === 'court' ? '조정의 사신' : `${from}의 집사`, [-2, 0]);
  if (d.src === 'fac') { envoy.org = from; envoy.fid = d.fid; }
  // 이미 거느린 무리에 더 붙일 때는 문서에 새 머릿수를 적지 않는다. 「가신 여섯」이라 하고 셋만 오던 것(원장 L-A287)
  const kindLine = o.k === 'men' ? (same && same.men ? `이미 거느린 ${short(same)}에 사람을 더 붙인다. 먹이고 입히는 값은 내가 진다.` : `${J(o.n, '이가')} 내 밑으로 온다. 먹이고 입히는 값은 내가 진다.`) : o.k === 'land' ? `${o.n}. 마름이 소작을 거두어 해마다 몫을 보낸다.` : `${o.n}. 장궤가 가게를 꾸리고 해마다 이문을 보낸다.`;
  const head = d.src === 'court'
    ? `${J(d.why, '을를')} 조정이 기억했다. 사신이 교지를 펴 들고 읽었다. "그 공을 가상히 여겨 내린다." ${kindLine}`
    : `${J(from, '은는')} 내가 ${J(d.why, '을를')} 그냥 넘기지 않았다. 집사가 문서 한 장을 내밀었다. ${kindLine}`;
  const ch = yield* ask(P, d.src === 'court' ? '조정의 하사' : `${from}의 하사`, head, [
    ['받는다', o.k === 'men' ? `내 사람이 는다. 해마다 ${i.money(o.up)}쯤 든다` : `해마다 ${i.money(o.inc)} 안팎이 들어올 것 같다`],
    ['사양한다', d.src === 'court' ? '청렴하다는 이름이 남을 것 같다' : '윗사람들이 나를 달리 볼 것 같다'],
  ], envoy);
  if (!P.alive) return;
  if (ch === 1) {
    ES.stats.decline++;
    if (d.src === 'fac') i.repAdd(P, d.fid, 12);
    i.addFame(P, d.lv >= 2 ? 60 : 30);
    i.say(P, d.src === 'court' ? '공은 나라의 것이라 하고 문서를 돌려보냈다. 사신은 놀란 얼굴로 돌아갔다. 그 말이 조정에 돌았다고 한다.' : `문서를 돌려보냈다. "자리를 받은 것만으로 넉넉합니다." ${from}의 윗사람들 사이에 그 말이 돌았다.`, 'ok', P.month);
    P.events.push(`${P.age}세에 ${J(from, '이가')} 내린 ${J(KN[o.k], '을를')} 사양했다`);
    return;
  }
  ES.stats.grant++;
  if (d.merit) P.merit = Math.max(0, (P.merit || 0) - 60); // 쌓인 공을 재산으로 갚았다
  if (same) {
    same.inc = Math.round(same.inc * 1.5); same.up = Math.round(same.up * 1.5);
    if (same.men) { const add = Math.max(1, Math.round(same.men * 0.5)); same.men += add; i.gainMen(P, add, `${from}에서 더 보낸`); }
    same.why += ` · ${d.why}`;
    i.addFame(P, 20);
    i.say(P, same.k === 'men' ? `이미 거느린 ${short(same)}에 사람을 더 붙여 주었다.` : `이미 맡은 ${short(same)}에 몫을 더 얹어 주었다. 들어올 돈이 반쯤 늘었다.`, 'ok', P.month);
    P.events.push(`${P.age}세에 ${J(d.why, '으로')} ${J(from, '이가')} ${J(short(same), '을를')} 늘려 주었다`);
    return;
  }
  const mgr = i.makeNpc(P, o.mgr, [-3, -1]);
  const it = { id: (P.esSeq = (P.esSeq || 0) + 1), k: o.k, n: o.n, src: d.src, fid: d.fid || null, career: d.career || null, from, why: d.why, y0: P.year, inc: o.inc || 0, up: o.up || 0, men: o.men || 0, mgr: { name: mgr.name, role: o.mgr, sex: mgr.sex }, st: { loyal: 1 } };
  (P.estate || (P.estate = [])).push(it);
  if (it.men) i.gainMen(P, it.men, `${from}에서 보낸`);
  i.addAch(P, '하사를 받다');
  i.addFame(P, d.lv >= 2 ? 40 : 20);
  i.say(P, o.k === 'men' ? `${J(it.mgr.name, '이가')} 사람들을 이끌고 와 절을 올렸다. 오늘부터 내 사람들이다.` : `${o.mgr} ${J(it.mgr.name, '이가')} 찾아와 장부를 보였다. 오늘부터 이것은 내 것이다.`, 'big', P.month);
  P.events.push(`${P.age}세에 ${J(d.why, '으로')} ${J(from, '이가')} ${J(KN[o.k], '을를')} 내렸다`);
}

// 거두어 감: 장부를 셀 때와 해마다의 일 앞에서 따진다
function reclaim(P) {
  for (const it of P.estate || []) {
    if (it.lost) continue;
    // 소속의 하사: 쫓겨나거나 떠나면 거둔다. 다른 곳에 들 때가 아니라 떠난 날 거둔다(원장 L-A270). 물러나 쉬는 것과 소속이 무너진 것은 거두지 않는다
    const leftFac = it.src === 'fac' && (P.member ? P.member.fid !== it.fid : !P.flags.retired && I().factionAlive(P, it.fid));
    if (it.src === 'fac' && (P.flags.expelled === it.fid || leftFac)) { lose(P, it, P.flags.expelled === it.fid ? `${J(it.from, '이가')} 나를 내치며 ${short(it)}도 거두어 갔다. 문서는 사람을 보내 받아 갔다.` : `${J(it.from, '을를')} 떠나${P.member ? ' 다른 곳에 몸을 두' : ''}자 ${short(it)}도 ${J(it.from, '으로')} 돌아갔다. 받은 것은 그곳 사람에게 준 것이었다.`); continue; }
    if (it.src === 'court' && barred(P) && barred(P) !== '몸') { lose(P, it, `관아에서 사람이 나와 ${short(it)}의 문서를 거두어 갔다. 쫓기는 몸에게 조정이 내린 것을 둘 수는 없다고 했다.`); continue; }
  }
}

// ---------- 한 해 장부(life.js economyYear가 부른다) ----------
ES.ledger = function (P, gain, spend) {
  reclaim(P);
  for (const it of P.estate || []) {
    if (it.lost) continue;
    const s = it.st || (it.st = {});
    let mul = 0.8 + P.R() * 0.4;
    if (s.skim) mul *= 0.45; // 장궤가 빼돌리는 해
    if (s.cut) mul *= s.cut; // 경계를 잃었거나 소작인이 떠났다
    if (s.famine === P.year) mul *= s.relief ? 0 : 0.5;
    if ((it.k === 'shop' || it.k === 'tavern') && LIFE.ECON) mul *= LIFE.ECON.trade(P, it.r); // 물길이 막히면 점포에 놓을 것이 없다
    if (it.inc) gain(it.inc * mul, `${KN[it.k]}(${short(it)}) 수입`);
    if (s.fee) spend(s.fee, `${KN[it.k]} 자릿세`);
    if (it.k === 'men' && it.up && (P.wealth || 0) < it.up) { s.unfed = P.year; s.loyal = (s.loyal || 0) - 1; } // 먹일 돈이 모자란 해는 가신의 마음이 돌아선다. 전에는 돈이 잘려도 뒤탈이 없었다(원장 L-I135)
    if (it.up) spend(it.up, `${KN[it.k]} 먹이고 입히는 값`);
  }
};
// 재산을 짧게 부르는 이름: 주루·객잔·찻집·점포·분국 지분·장원·둔전·전답·가신·친병
const short = it => { const m = it.n.match(/주루|객잔|찻집|분국|장원|둔전|전답|친병|가노|가신|점포/); return !m ? KN[it.k] : m[0] === '분국' ? '분국 지분' : m[0] === '가노' ? '가노들' : m[0]; };

// ---------- 해마다: 하사가 내려오고, 재산마다 일이 생긴다 ----------
ES.year = function* (P) {
  if (!P.alive) return;
  const i = I();
  reclaim(P);
  // 공적이 쌓였다: 자리 밖의 하사
  { const m = P.member, f = m && i.facDef(m.fid);
    if (f && SEAT[f.lad] && m.kind !== '속가' && m.kind !== '객경' && m.rank >= 2 && (P.merit || 0) >= MERIT_AT && !(P.flags.esMerit || {})[f.id]) { (P.flags.esMerit || (P.flags.esMerit = {}))[f.id] = P.year; ES.due(P, { key: `fac:${f.id}:1`, src: 'fac', fid: f.id, lv: 1, why: '그동안 세운 공', merit: true }); } }
  // 2. 하사
  if (P.esDue && P.esDue.length) {
    const d = P.esDue[0];
    if (barred(P) === '몸' && P.year - d.y <= 4) {} // 갇힌 몸이면 풀려날 때까지 기다린다
    else if (P.esDue.shift() && (P.year - d.y <= 4 || (ES.stats.skipped['늦음'] = (ES.stats.skipped['늦음'] || 0) + 1, false))) { P.month = 2 + Math.floor(P.R() * 3); yield* grant(P, d); P.month = 1; if (!P.alive) return; }
  }
  // 3. 재산마다 일: 한 해에 하나까지
  const live = (P.estate || []).filter(it => !it.lost && P.year - it.y0 >= 1 && P.year - (it.st.evY || it.y0) >= 2);
  if (!live.length || P.captivity || P.jail) return;
  // 조용히 시작하는 일: 장궤의 손이 장부에 닿는다
  for (const it of live) if ((it.k === 'tavern' || it.k === 'shop') && !it.st.skim && !it.st.skimSeen && P.R() < 0.07) { it.st.skim = P.year; }
  const it = pk(P, live);
  if (P.R() >= 0.22) return;
  P.month = 3 + Math.floor(P.R() * 7);
  yield* follow(P, it);
  P.month = 1;
};
const J = (w, p) => I().J(w, p);

function lose(P, it, line) {
  const i = I();
  it.lost = P.year; const w = P.flags.expelled === it.fid ? '파문' : it.src === 'court' ? '몰수' : '이적'; ES.stats.reclaim[w] = (ES.stats.reclaim[w] || 0) + 1;
  if (it.men) i.loseMen(P, it.men);
  i.say(P, line, 'ng');
  const ev = `${P.age}세에 ${it.from}에서 받은 ${J(KN[it.k], '을를')} 잃었다`; if (!P.events.includes(ev)) P.events.push(ev);
}

function* follow(P, it) {
  const i = I(), s = it.st, kinds = [];
  if ((it.k === 'tavern' || it.k === 'shop') && s.skim && P.year > s.skim) kinds.push('skim', 'skim');
  if (it.k === 'tavern' && !s.fee && !s.thugDone) kinds.push('thug');
  if (it.k === 'shop' && !s.rival) kinds.push('rival');
  if (it.k === 'land' && !s.border) kinds.push('border');
  if (it.k === 'land') kinds.push('famine');
  if (it.k === 'men' && it.men > 0) kinds.push('favor', 'favor');
  if (it.k === 'men' && s.loyal <= -1 && it.men > 0) kinds.push('leave', 'leave');
  if (!kinds.length) return;
  const k = pk(P, kinds);
  s.evY = P.year; ES.stats.ev[k] = (ES.stats.ev[k] || 0) + 1;
  const mgr = i.makeNpc(P, it.mgr.role, [-3, -1]); mgr.name = it.mgr.name; if (it.mgr.sex) mgr.sex = it.mgr.sex;
  const nm = short(it);
  if (k === 'skim') {
    const ch = yield* ask(P, `${nm}의 장부`, `${nm}에서 올라온 돈이 지난해 반 토막이 났다. 장궤 ${J(it.mgr.name, '은는')} 손님이 줄었다고 했다. 그런데 장날마다 가게 앞에 줄이 선다는 말이 들린다.`, [
      ['장부를 가져오게 해 직접 맞춰 본다', '숫자를 읽을 줄 알면 드러날 것 같다'],
      ['장궤를 불러 다그친다', '겁을 먹으면 털어놓을 것 같다. 달아날 수도 있다'],
      ['모른 척 둔다', '한 사람 먹고살 몫이라 여긴다'],
    ], mgr);
    if (!P.alive) return;
    if (ch === 2) { s.skimSeen = 1; i.say(P, '모른 척했다. 가게에서 오는 돈은 그 뒤로도 늘 반이었다. 장궤는 명절마다 술 한 병을 보냈다.', 'muted', P.month); return; }
    const r = ch === 0 ? i.check(P, '수읽기', 55, 0, '장부 대조') : i.check(P, '풍모', 55, 0, '장궤 다그치기');
    if (r.ok) {
      const back = Math.round(it.inc * 0.4);
      s.skim = 0; s.skimSeen = 1; P.wealth += back;
      const nw = i.makeNpc(P, it.mgr.role, [-3, -1]); const old = it.mgr.name; it.mgr = { name: nw.name, role: it.mgr.role, sex: nw.sex };
      i.say(P, ch === 0 ? `밤새 장부를 넘겼다. 쌀값을 두 번 적은 줄이 열 군데 넘게 나왔다. ${J(old, '은는')} 무릎을 꿇었다. 빼돌린 돈 ${i.money(back)}을 받아 내고 내보냈다. 새 장궤로 ${J(nw.name, '을를')} 앉혔다.` : `${J(old, '은는')} 내 눈을 마주 보지 못했다. 한 식경 만에 다 털어놓았다. 빼돌린 돈 ${i.money(back)}을 받아 내고 내보냈다. 새 장궤로 ${J(nw.name, '을를')} 앉혔다.`, 'ok', P.month);
    } else if (ch === 1) {
      s.skim = 0; s.skimSeen = 1; s.gone = P.year;
      const nw = i.makeNpc(P, it.mgr.role, [-3, -1]); const old = it.mgr.name; it.mgr = { name: nw.name, role: it.mgr.role, sex: nw.sex };
      P.wealth = Math.max(0, P.wealth - Math.round(it.inc * 0.5));
      i.say(P, `${J(old, '은는')} 고개를 숙이고 돌아갔다. 이튿날 가게 돈궤가 비어 있었다. 그날 밤 달아난 것이다. 남은 빚을 메우고 ${J(nw.name, '을를')} 새 장궤로 앉혔다.`, 'ng', P.month);
    } else i.say(P, '장부를 넘겨 봐도 숫자는 맞았다. 맞춘 장부였다. 증거가 없으니 더 따질 수 없었다.', 'muted', P.month);
    return;
  }
  if (k === 'thug') {
    s.thugDone = 1;
    const boss = i.makeNpc(P, '왈패 두목', [-1, 0]);
    const ch = yield* ask(P, `${nm}의 자릿세`, `${nm}의 주인이 바뀌었다는 말이 거리에 돌았다. 그 거리를 쥔 왈패들이 장궤 ${J(it.mgr.name, '을를')} 찾아왔다. 다달이 자릿세를 내라고 한다. 안 내면 손님 상을 엎겠다고 한다.`, [
      ['찾아가 손을 봐 준다', '칼을 쓸 일이 생길 것 같다'],
      ['자릿세를 준다', '조용히 넘어간다. 해마다 돈이 나간다'],
    ], boss);
    if (!P.alive) return;
    if (ch === 1) { s.fee = Math.max(3, Math.round(it.inc * 0.2)); i.say(P, `자릿세를 주기로 했다. 해마다 ${i.money(s.fee)}이 나간다. 가게는 조용해졌다.`, 'muted', P.month); return; }
    const r = yield* i.fightAsk(P, boss, '왈패', { why: '자릿세' });
    if (!P.alive) return;
    if (r && r.win) i.say(P, `${J(boss.name, '은는')} 팔을 감싸 쥐고 물러갔다. 그 거리에서 ${nm}에 손대는 자는 없어졌다.`, 'ok', P.month);
    else { s.fee = Math.max(3, Math.round(it.inc * 0.25)); i.say(P, `밀렸다. 왈패들이 가게 상을 엎고 갔다. 결국 자릿세 ${i.money(s.fee)}을 해마다 내게 되었다.`, 'ng', P.month); }
    return;
  }
  if (k === 'rival') {
    s.rival = 1;
    const rv = i.makeNpc(P, '건너편 점포 주인', [-3, -1]);
    const ch = yield* ask(P, `${nm}의 맞은편`, `${nm} 맞은편에 같은 물건을 파는 점포가 새로 열렸다. 값을 한 푼씩 낮게 부른다. 장궤 ${J(it.mgr.name, '은는')} 우리도 값을 내리자고 한다.`, [
      ['값을 맞춰 내린다', '한동안 이문이 준다'],
      ['물건을 더 좋은 것으로 들인다', '눈썰미가 있어야 한다'],
      ['그냥 둔다', '단골은 남을 것 같다'],
    ], rv);
    if (!P.alive) return;
    if (ch === 0) { s.cut = 0.8; i.say(P, '값을 맞춰 내렸다. 손님은 지켰지만 남는 것이 줄었다.', 'muted', P.month); return; }
    if (ch === 1) { const r = i.check(P, '수읽기', 55, 0, '물건 고르기'); if (r.ok) { it.inc = Math.round(it.inc * 1.15); i.say(P, '좋은 물건을 골라 들였다. 값이 조금 비싸도 손님들이 우리 가게로 왔다. 맞은편은 반년 만에 문을 닫았다.', 'ok', P.month); } else { s.cut = 0.75; i.say(P, '들인 물건이 팔리지 않았다. 창고에 쌓였다.', 'ng', P.month); } return; }
    if (P.R() < 0.5) i.say(P, '그냥 두었다. 맞은편은 한 해를 버티지 못하고 문을 닫았다.', 'muted', P.month); else { s.cut = 0.7; i.say(P, '그냥 두었다. 손님이 맞은편으로 많이 넘어갔다.', 'ng', P.month); }
    return;
  }
  if (k === 'border') {
    s.border = 1;
    const nb = i.makeNpc(P, '이웃 지주', [-3, -1]);
    const ch = yield* ask(P, `${nm}의 경계`, `마름 ${J(it.mgr.name, '이가')} 헐레벌떡 왔다. 이웃 지주 ${J(nb.name, '이가')} 밤사이 경계 돌을 옮겨 논 두 다랑이를 제 것이라 한다. 그 집 머슴들이 벌써 모를 내고 있다.`, [
      ['관아에 송사를 낸다', '문서가 내 편이면 이긴다. 시간이 걸린다'],
      ['직접 찾아가 담판을 짓는다', '말이 통하면 끝난다'],
      ['두 다랑이쯤은 내준다', '다툼은 피한다'],
    ], nb);
    if (!P.alive) return;
    if (ch === 2) { s.cut = 0.85; i.say(P, '두 다랑이를 내주었다. 마름은 아까워했다. 이웃 지주는 그 뒤로 길에서 마주치면 먼저 고개를 숙였다.', 'muted', P.month); return; }
    const r = ch === 0 ? i.check(P, '학식', 50, it.src === 'court' ? 15 : 0, '송사') : i.check(P, '풍모', 55, P.realm * 3, '담판');
    if (r.ok) i.say(P, ch === 0 ? `관아가 하사 문서를 보고 경계를 바로잡았다. ${J(nb.name, '은는')} 곤장을 맞고 돌을 제자리에 돌려놓았다.` : `${nb.name}의 집 마당에 섰다. 몇 마디 하지 않았다. 이튿날 경계 돌이 제자리에 와 있었다.`, 'ok', P.month);
    else { s.cut = 0.8; i.meet(P, nb, '악연'); i.say(P, ch === 0 ? '송사는 일 년을 끌다 흐지부지되었다. 그사이 두 다랑이는 그 집 것이 되었다.' : `${J(nb.name, '은는')} 대문을 닫고 나오지 않았다. 두 다랑이는 끝내 돌아오지 않았다. 그 집과는 원수가 되었다.`, 'ng', P.month); }
    return;
  }
  if (k === 'famine') {
    // 고향 땅이면 어릴 적 동무가 대표로 올 수 있고, 소작 집에서 자란 나는 그 손을 알아본다(원장 L-I069)
    const kid = P.place === P.home && P.bonds.find(b => b.alive !== false && !b.martial && !b.fid && (b.rels || []).some(r => /벗|동무/.test(r)) && b.home === P.home && (b.since == null || b.since <= P.year - P.age + 14));
    const ten = kid || i.makeNpc(P, '소작인 대표', [-3, -1]);
    const tenant = /소작|빈농/.test((P.origin || {}).n || '');
    const meetL = kid ? ` 엎드린 사람이 고개를 들었을 때에야 알았다. ${kid.name}${J(kid.name, '이가').endsWith('이') ? '이었다' : '였다'}. 어릴 적 같이 개울에서 가재를 잡던 아이가 소작인들을 대신해 내 앞에 엎드려 있었다. "...이렇게 뵐 줄은 몰랐소."` : tenant ? ' 대표의 손을 보았다. 마디가 굵고 손톱 밑이 까맸다. 어릴 적 우리 아버지 손이 꼭 저랬다.' : '';
    const ch = yield* ask(P, `${nm}의 흉년`, `올해 ${nm}에 가뭄이 들었다. 소작인 대표가 마름 ${J(it.mgr.name, '과와')} 함께 와서 엎드렸다. 소작료를 올해만 면해 달라고 한다. 이대로 다 내면 겨울을 못 넘긴다고 한다.${meetL}`, [
      ['올해 소작료를 면해 준다', '올해 이 땅에서 들어오는 돈은 없다'],
      ['반만 받는다', ''],
      ['정한 대로 받는다', '소작인들이 떠날지도 모른다'],
    ], ten);
    if (!P.alive) return;
    s.famine = P.year;
    if (ch === 0) { s.relief = 1; i.addFame(P, 30); P.align = Math.min(100, (P.align || 0) + 2); s.reliefN = (s.reliefN || 0) + 1; i.say(P, ['소작료를 면해 주었다. 이듬해 봄, 소작인들이 첫 햇보리를 한 말씩 들고 왔다.', '이번에도 소작료를 면해 주었다. 마름이 장부를 덮으며 한숨을 쉬었지만 말리지는 않았다.', `또 면해 주었다. 이제 ${nm} 사람들은 흉년이 들면 먼저 내 집 쪽을 본다.`][Math.min(2, s.reliefN - 1)], 'ok', P.month); /* 같은 글이 세 번(2026-12-16 정독) */ }
    else if (ch === 1) { s.relief = 0; i.say(P, '반만 받기로 했다. 소작인들은 말없이 돌아갔다.', 'muted', P.month); }
    else { s.relief = 0; s.famine = 0; P.align = Math.max(-100, (P.align || 0) - 2); if (P.R() < 0.5) { s.cut = Math.min(s.cut || 1, 0.7); i.say(P, '정한 대로 받았다. 그해 겨울 소작인 세 집이 야반도주했다. 그 논은 이듬해 묵었다.', 'ng', P.month); } else i.say(P, '정한 대로 받았다. 소작인들이 등 뒤에서 수군거렸다.', 'muted', P.month); }
    return;
  }
  if (k === 'favor') {
    const need = pk(P, [['아들 혼사', '아들 혼삿날이 잡혔는데 예물 살 돈이 없다고 한다'], ['노모의 약값', '고향의 노모가 쓰러졌는데 약값이 없다고 한다'], ['노름빚', '노름빚에 몰려 빚쟁이들이 집에 들이닥쳤다고 한다']]);
    const cost = Math.max(5, Math.round((it.up || 5) * (need[0] === '노름빚' ? 2 : 1.2)));
    const ch = yield* ask(P, `${it.mgr.name}의 부탁`, `가신 ${J(it.mgr.name, '이가')} 무릎을 꿇었다. ${need[1]}. ${i.money(cost)}만 빌려 달라 한다.`, [
      ['들어준다', `${i.money(cost)}이 나간다`],
      ['거절한다', need[0] === '노름빚' ? '버릇을 잡는다' : '정이 식을 것 같다'],
    ], mgr);
    if (!P.alive) return;
    if (ch === 0) {
      if (P.wealth < cost) { i.say(P, `들어주고 싶었지만 내 주머니에도 ${i.money(cost)}이 없었다. 있는 만큼 쥐여 보냈다.`, 'muted', P.month); P.wealth = 0; return; }
      P.wealth -= cost; s.loyal = Math.min(3, (s.loyal || 0) + 1);
      i.say(P, need[0] === '노름빚' ? `빚을 갚아 주었다. "다시는 패를 잡지 않겠습니다." ${J(it.mgr.name, '은는')} 이마를 땅에 찧었다.` : `돈을 내주었다. ${J(it.mgr.name, '은는')} 그날 밤 내 방 앞에 오래 서 있다가 갔다.`, 'ok', P.month);
    } else {
      s.loyal = (s.loyal || 0) - (need[0] === '노름빚' ? 0 : 1);
      i.say(P, need[0] === '노름빚' ? `거절했다. "버릇은 네가 고쳐라." ${J(it.mgr.name, '은는')} 얼굴이 붉어진 채 물러났다.` : `거절했다. ${J(it.mgr.name, '은는')} 아무 말 없이 물러났다. 그 뒤로 눈을 덜 마주친다.`, 'muted', P.month);
    }
    return;
  }
  if (k === 'leave') {
    const n = Math.min(it.men, 1 + Math.floor(P.R() * 2));
    it.men -= n; i.loseMen(P, n); s.loyal = 0;
    i.say(P, `어느 아침 가신 ${n === 1 ? '하나' : '둘'}의 자리가 비어 있었다. ${s.unfed >= P.year - 1 ? '먹이고 입히는 값이 밀린 해를 견디지 못했다고 한다' : '부탁을 거절당한 일을 두고두고 곱씹었다고 한다'}. 남은 이들은 말이 없었다.`, 'ng', P.month);
    if (it.men <= 0) { it.lost = P.year; i.say(P, '그렇게 받은 가신이 모두 떠났다.', 'muted', P.month); }
  }
}

// ---------- 화면: 인물 탭의 재산 ----------
ES.view = function (P) {
  return (P.estate || []).map(it => {
    const s = it.st || {}, bits = [];
    bits.push(`${J(it.from, '이가')} ${LIFE.whenWord(P, it.y0)} 내림(${it.why})`);
    if (it.lost) bits.push(`${LIFE.whenWord(P, it.lost)} 잃음`);
    else {
      if (it.inc) bits.push(`한 해 ${I().money(it.inc)} 안팎`);
      if (it.up) bits.push(`한 해 ${I().money(it.up)} 듦`);
      if (it.men) bits.push(LIFE.menWord(it.men));
      bits.push(`${it.mgr.role} ${it.mgr.name}`);
      if (s.skim && s.skimSeen) bits.push('장궤가 빼돌림(눈감음)');
      if (s.fee) bits.push(`자릿세 ${I().money(s.fee)}`);
      if (s.cut && s.cut < 1) bits.push('예전만 못함');
      if (it.k === 'men' && s.loyal <= -1) bits.push('정이 식음');
    }
    return { k: KN[it.k], n: it.n, line: bits.join(' · '), lost: !!it.lost };
  });
};
})();
