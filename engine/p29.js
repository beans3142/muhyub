// 29단계(2026-12-04 사용자 플레이 피드백, docs/p29-standing.md)
// 1. 명성의 갈래: 이름은 칼로만 나지 않는다. 무공·협행·외모·맛·재물·의술·학문·예능·악행. 어디로 이름이 났는지 쌓고, 사건이 그것을 본다
// 2. 명성·악명이 부르는 사건 75종(data/famebook.js)을 굴리는 틀
// 3. 풍모가 부르는 일: 추파·구애·질투의 습격·납치
// 4. 사문 안의 입지: 회의에서 정벌을 주장하고 이끌고 나간다, 사람을 모은다, 자리를 노린다, 독립한다
// 5. 마교·사파의 하루: 강자존의 하극상, 숙청 명령, 공물, 피의 수련
(function () {
const X = LIFE.P29 = {};
const G = typeof window !== 'undefined' ? window : globalThis;
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'act', P.month);

// ---------- 1. 명성의 갈래 ----------
const SRC = { 무: '무공', 협: '협행', 외모: '외모', 맛: '음식 솜씨', 재물: '재물', 의술: '의술', 학문: '학문', 예능: '재주', 악행: '악행', 공포: '공포' };
X.SRC = SRC;
const CAREER_SRC = { cook: '맛', merchant: '재물', doctor: '의술', herb: '의술', scholar: '학문', eunuch: '학문', geomancer: '학문', fangshi: '의술', mudang: '예능', artist: '예능', troupe: '예능', smith: '예능', craft: '예능', farm: '재물', fisher: '재물', hunter: '협', thief: '악행', military: '무' };
X.careerSrc = P => CAREER_SRC[P.career] || '재물';
X.srcOf = function (P, kind) {
  if (kind === 'infamy') return '악행';
  if (P._fameSrc) return P._fameSrc;
  if (P.realm >= 1) return '무';
  return CAREER_SRC[P.career] || '협';
};
X.note = function (P, kind, src, add) {
  if (!(add > 0)) return;
  const b = P.renownBy || (P.renownBy = {});
  b[src] = (b[src] || 0) + add;
};
// 무엇으로 알려졌나: 비중 순
X.known = function (P) {
  const b = P.renownBy || {}, tot = Object.values(b).reduce((a, v) => a + v, 0);
  if (!tot) return [];
  return Object.entries(b).filter(([, v]) => v / tot >= 0.08).sort((x, y) => y[1] - x[1]).map(([k, v]) => ({ k, n: SRC[k] || k, v: Math.round(v), pct: Math.round(v / tot * 100) }));
};
X.topSrc = P => (X.known(P)[0] || {}).k || null;
X.has = (P, src, min) => ((P.renownBy || {})[src] || 0) >= (min || 300);
// 칼을 들지 않은 사람의 이름: 생업의 자리·풍모가 해마다 조금씩 이름을 만든다
X.passive = function (P) {
  if (P.age < 15) return;
  const i = I(), src = CAREER_SRC[P.career];
  if (src && (P.rung || 0) >= 1) { P._fameSrc = src; i.addFame(P, 4 * (P.rung || 0) * (P.rung || 0)); P._fameSrc = null; }
  if ((P.apt.풍모 || 0) >= 72 && P.age <= 45) { P._fameSrc = '외모'; i.addFame(P, Math.round((P.apt.풍모 - 65) / 2)); P._fameSrc = null; }
  if ((P.dishes || []).length) { P._fameSrc = '맛'; i.addFame(P, 3 * P.dishes.length); P._fameSrc = null; }
};

// ---------- 2. 명성 사건 ----------
const fill = (P, s, n) => String(s || '').replace(/\{who\}(이|가|을|를|은|는|과|와)?/g, (_, p) => n ? (p ? J(n.name, { 이: '이가', 가: '이가', 을: '을를', 를: '을를', 은: '은는', 는: '은는', 과: '과와', 와: '과와' }[p]) : n.name) : '그')
  .replace(/\{me\}/g, P.name).replace(/\{ep\}/g, P.epithet ? `「${P.epithet}」` : P.name).replace(/\{place\}/g, I().atText(P)).replace(/\{fname\}/g, (I().fameNameOf ? I().fameNameOf(P) : ''));
function tplOk(P, t) {
  const fs = I().stageOf(P.fame), is = I().stageOf(P.infamy);
  if (t.k === 'fame' && (fs < (t.st || [1])[0] || fs > (t.st || [1, 4])[1] || is > fs + 1)) return false;
  if (t.k === 'infamy' && (is < (t.st || [1])[0] || is > (t.st || [1, 4])[1])) return false;
  if (t.k === 'any' && Math.max(fs, is) < (t.st || [1])[0]) return false;
  if (t.age && (P.age < t.age[0] || P.age > t.age[1])) return false;
  if (t.src && !t.src.some(s => X.has(P, s, t.srcMin || 150))) return false;
  if (t.side && !t.side.includes(I().mySide(P) || '중')) return false;
  if (t.realm && P.realm < t.realm) return false;
  if (t.noRealm && P.realm > t.noRealm) return false;
  if (t.need && !t.need(P)) return false;
  if (P.flags.quiet && /magistrate|righteous_call|sect_scout|bounty_plea|disciples_flock|recruit_dark|old_master/.test(t.id)) return false; // 칼을 놓은 사람을 강호 일로 부르지 않는다
  const u = (P.fameUsed || {})[t.id]; if (u && P.year - u < (t.cd || 12)) return false;
  return true;
}
function applyFx(P, fx, n) {
  if (!fx) return;
  const i = I();
  if (fx.fame) { P._fameSrc = fx.src || null; i.addFame(P, fx.fame); P._fameSrc = null; }
  if (fx.infamy) { P._fameSrc = fx.isrc || '악행'; i.addFame(P, fx.infamy, 'infamy'); P._fameSrc = null; }
  if (fx.wealth) P.wealth = Math.max(0, P.wealth + (fx.wealth > 0 && fx.wealth < 1 ? Math.round(P.wealth * fx.wealth) : fx.wealth < 0 && fx.wealth > -1 ? Math.round(P.wealth * fx.wealth) : fx.wealth));
  if (fx.align) P.align = Math.max(-100, Math.min(100, P.align + fx.align));
  if (fx.merit && P.member) P.merit += fx.merit;
  if (fx.men) i.gainMen(P, fx.men);
  if (fx.hurt) i.hurtMe(P, fx.hurt, { kind: '외상', why: fx.why || '싸움에서' });
  if (fx.rel && n) { i.meet(P, n, fx.rel); n.bond = Math.max(n.bond || 0, fx.bond || 20); }
  if (fx.bond && n && !fx.rel) n.bond = (n.bond || 0) + fx.bond;
  if (fx.ach) i.addAch(P, fx.ach);
  if (fx.trait) i.gainTrait(P, fx.trait, fx.why || '');
}
X.event = function* (P) {
  const book = G.FAMEBOOK || []; if (!book.length || P.captivity || P.jail) return;
  const cands = book.filter(t => tplOk(P, t)); if (!cands.length) return;
  // 무엇으로 이름이 났는지에 맞는 사건을 먼저 고른다
  const top = X.topSrc(P), fit = cands.filter(t => t.src && top && t.src.includes(top));
  const t = pk(P, fit.length && P.R() < 0.65 ? fit : cands);
  (P.fameUsed || (P.fameUsed = {}))[t.id] = P.year;
  const i = I();
  let n = null;
  if (t.who) { n = i.makeNpc(P, t.who.r, t.who.d || [-1, 0], t.who.band ? { band: t.who.band } : {}); if (t.who.age) n.age = t.who.age[0] + Math.floor(P.R() * (t.who.age[1] - t.who.age[0])); if (t.who.org) { const f = i.facDef(t.who.org) || G.FACTIONS.find(x => x.n === t.who.org); if (f) { n.org = f.n; n.fid = f.id; } } }
  const text = fill(P, typeof t.s === 'function' ? t.s(P, n) : t.s, n);
  const why = `<div class="sense">${t.k === 'infamy' ? '악명' : '명성'} ${t.k === 'infamy' ? i.INFAMY_NAME[i.stageOf(P.infamy)] : i.FAME_NAME[i.stageOf(P.fame)]}${top ? ` · ${SRC[top]}로 알려짐` : ''} — 이 이름이 부른 일이다</div>`;
  const chs = t.ch.filter(c => !c.need || c.need(P));
  const ch = P.auto ? Math.floor(P.R() * chs.length) : yield { ask: fill(P, t.n, n), text: text + why, who: n, month: P.month, options: chs.map(c => [c.t, c.h || '']) };
  const c = chs[ch] || chs[0];
  say(P, text, t.k === 'infamy' ? 'ng' : 'act');
  if (chs.length > 1) say(P, `▸ ${c.t}`, 'pick');
  let ok = true;
  if (c.c === '싸움' && n) { const r = yield* i.fightAsk(P, n, fill(P, t.n, n), { lethal: !!c.lethal }); if (!P.alive) return; ok = !!(r && r.win); }
  else if (c.c) ok = i.check(P, c.c, c.dc || 50).ok;
  const o = ok ? c.ok : (c.bad || c.ok);
  if (o) { if (o.s) say(P, fill(P, o.s, n), ok ? 'ok' : 'ng'); applyFx(P, o.fx, n); }
};

// ---------- 3. 풍모가 부르는 일 ----------
const SUITOR = { m: ['세가의 아가씨', '객잔 주인의 딸', '기루의 이름난 기녀', '상단 행수의 딸', '떠돌이 여검객'], f: ['세가의 공자', '부잣집 도령', '떠돌이 검객', '상단 행수의 아들', '관아 나리의 아들'] };
const SUITOR_DARK = { m: ['교단의 여 호법', '사파 방주의 딸', '요염한 살막 여인'], f: ['교단의 젊은 당주', '흑도 방주의 아들', '사파의 미남 검객'] };
X.allure = function* (P) {
  const i = I(), look = P.apt.풍모 || 50;
  if (P.age < 16 || P.age > 55 || look < 62 || P.captivity) return;
  if (P.R() > (look - 55) / 70) return;
  const dark = ['마', '사'].includes(i.mySide(P)), opp = P.sex === 'm' ? 'm' : 'f';
  const lover = P.bonds.find(b => b.alive && b.rels.some(r => ['정인', '배우자'].includes(r)));
  const roll = P.R();
  P._fameSrc = '외모';
  if (roll < 0.4) { // 추파
    const n = i.makeNpc(P, pk(P, (dark && P.R() < 0.6 ? SUITOR_DARK : SUITOR)[opp]), [-2, 0], { sex: opp === 'm' ? 'f' : 'm' }); n.age = Math.max(16, P.age - 6 + Math.floor(P.R() * 10));
    const text = pk(P, [`${J(n.name, '이가')} 지나가며 소매로 입을 가리고 웃었다. 일부러 손수건을 떨어뜨렸다.`, `객잔에서 ${J(n.name, '이가')} 내 탁자로 술병을 보내왔다. 눈이 마주치자 고개를 살짝 숙였다.`, `${J(n.name, '이가')} 길을 묻는 척 다가와서는 길보다 내 얼굴을 오래 보았다.`]) + (lover ? ` 곁에 있던 ${J(lover.name, '이가')} 눈을 가늘게 떴다.` : '');
    const ch = P.auto ? Math.floor(P.R() * 3) : yield { ask: '추파', text: `${text}<div class="sense">풍모 ${look} — 얼굴이 부른 일이다</div>`, who: n, month: P.month, options: [['웃으며 받아 준다', lover ? '정인이 서운해한다' : '인연이 될지도 모른다'], ['정중히 사양한다', ''], ['차갑게 돌아선다', '앙심을 품을 수 있다']] };
    say(P, text, 'love');
    if (ch === 0) { i.meet(P, n, '마음에 둔 사람'); n.bond = 25; i.addFame(P, 30); if (lover) { lover.bond -= 12; say(P, `그날 밤 ${J(lover.name, '은는')} 등을 돌리고 누웠다.`, 'ng'); } else say(P, `${J(n.name, '이가')} 이름을 알려 주고 갔다. 그 뒤로 길에서 자주 마주쳤다.`, 'love'); }
    else if (ch === 1) { say(P, '정중히 사양했다. 그래도 그 이야기는 사흘 만에 저잣거리에 퍼졌다.', 'muted'); i.addFame(P, 15); if (lover) lover.bond += 4; }
    else { say(P, `${J(n.name, '이가')} 얼굴이 하얗게 질려 돌아섰다.`, 'muted'); if (dark || P.R() < 0.3) { n.grudge = true; i.addHook(P, { k: '앙금', n, due: P.year + 1 + Math.floor(P.R() * 3), why: '추파를 차갑게 내친 일' }); } }
  } else if (roll < 0.65) { // 구애 공세와 질투
    const rival = i.makeNpc(P, pk(P, ['세가의 공자', '흑도 두목', '관아 나리의 아들', '떠돌이 검객']), [-1, 1], {}); rival.sex = P.sex === 'm' ? 'm' : rival.sex;
    const text = pk(P, [`${J(rival.name, '이가')} 칼을 뽑아 들고 길을 막았다. "네놈 얼굴 때문에 그 사람이 날 쳐다보지도 않는다!"`, `연서를 보낸 사람의 정혼자라는 ${J(rival.name, '이가')} 패거리를 끌고 왔다. "얼굴 반반한 놈이 남의 사람을 홀려?"`]);
    const ch = P.auto ? Math.floor(P.R() * 2) : yield { ask: '질투의 칼', text, who: rival, month: P.month, options: [['맞붙는다', ''], ['말로 달랜다', '지략·풍모']] };
    say(P, text, 'act');
    if (ch === 0) { const r = yield* i.fightAsk(P, rival, '질투의 칼', {}); if (!P.alive) return; if (r.win) { i.addFame(P, 40); say(P, '구경꾼들이 "얼굴만 반반한 줄 알았더니" 하고 수군거렸다.', 'ok'); } }
    else if (i.check(P, '풍모', 55).ok) { say(P, `"나는 그 사람에게 마음이 없소." ${J(rival.name, '이가')} 한참을 노려보다 칼을 거두었다.`, 'ok'); }
    else { say(P, '말이 통하지 않았다. 결국 칼이 오갔다.', 'ng'); const r = yield* i.fightAsk(P, rival, '질투의 칼', {}); if (!P.alive) return; }
  } else if (roll < 0.85 || P.realm >= 3) { // 혼담 쇄도
    const k = 2 + Math.floor(P.R() * 3);
    say(P, `${pk(P, ['매파들이', '중매쟁이 할멈들이'])} 문지방이 닳도록 드나들었다. 한 해에 들어온 혼담이 ${k}건이다. ${lover ? `${J(lover.name, '이가')} 매파를 볼 때마다 문을 쾅 닫았다.` : '어디 가나 수군거리는 소리가 따라왔다.'}`, 'love');
    i.addFame(P, 20 * k);
  } else { // 약한 미인은 노림을 받는다
    const n = i.makeNpc(P, dark ? '정파 탐화랑' : '흑도 인신매매꾼', [0, 1], {}); n.men = 3 + Math.floor(P.R() * 5);
    const text = `해가 진 골목에서 ${J(n.name, '이가')} 사내 몇과 함께 앞을 막았다. "얼굴값 한번 비싸게 받겠군."`;
    const ch = P.auto ? Math.floor(P.R() * 2) : yield { ask: '노리는 손', text, who: n, month: P.month, options: [['맞선다', ''], ['소리쳐 사람을 부르며 달아난다', '순발']] };
    say(P, text, 'ng');
    if (ch === 1 && i.check(P, '순발', 50).ok) say(P, '골목을 몇 번 꺾어 저잣거리로 뛰어들었다. 사람들 틈에서 그들은 손을 쓰지 못했다.', 'ok');
    else { const r = yield* i.fightAsk(P, n, '노리는 손', { lethal: true }); if (!P.alive) return; if (!r.win) { const t = Math.round(P.wealth * 0.3); P.wealth -= t; i.hurtMe(P, 1, { kind: '외상', why: '납치를 겨우 벗어나며' }); say(P, '끌려가다 수레에서 굴러떨어져 겨우 벗어났다. 품에 있던 것은 다 잃었다.', 'ng'); } }
  }
  P._fameSrc = null;
};

// ---------- 4. 사문 안의 입지 ----------
const BOUND = ['sect', 'clan', 'demon', 'league'];
X.standing = function (P) {
  const m = P.member; if (!m) return 0;
  const i = I();
  return Math.round((m.rank || 0) * 8 + P.realm * 6 + Math.max(i.stageOf(P.fame), i.stageOf(P.infamy)) * 6 + Math.min(30, (P.merit || 0) / 10) + P.bonds.filter(b => b.alive && b.rels.includes('수하')).length * 3 + (m.sway || 0));
};
function foesOf(P, f) {
  const i = I();
  return G.FACTIONS.filter(x => x.id !== f.id && i.factionAlive(P, x.id) && i.factionsClash(P, f.id, x.id)).sort((a, b) => (a.prestige || 1) - (b.prestige || 1));
}
X.council = function* (P) {
  const m = P.member, i = I(); if (!m || P.age < 20 || P.realm < 3 || P.captivity) return;
  const f = i.facDef(m.fid); if (!f || !BOUND.includes(f.lad) || ['속가', '객경'].includes(m.kind)) return;
  if (P.flags.councilY > P.year - 2 || P.R() > 0.55) return;
  P.flags.councilY = P.year;
  const st = X.standing(P), foes = foesOf(P, f), tgt = foes.length ? foes[Math.min(foes.length - 1, Math.floor(P.R() * Math.min(3, foes.length)))] : null;
  const demon = f.lad === 'demon', hall = demon ? '교단 대전' : f.lad === 'clan' ? '가문 회의' : '장로 회의';
  const lad = i.ladderOf(f), top = m.rank >= lad.length - 2;
  const opts = [];
  if (tgt) opts.push({ k: 'war', t: `${J(tgt.n, '을를')} 쳐야 한다고 주장한다`, h: `입지 ${st}. 받아들여지면 내가 선봉을 이끈다` });
  opts.push({ k: 'gather', t: '내 사람을 모은다', h: '수하가 는다. 윗사람이 경계할 수 있다' });
  if (!top) opts.push({ k: 'seat', t: '윗자리를 노린다', h: '입지·공적으로 한 단을 오른다' });
  if (st >= 55 && P.realm >= 5 && !top) opts.push({ k: 'indep', t: `${J(f.n, '을를')} 떠나 내 세력을 세운다`, h: demon || f.lad === 'sect' ? '배신자 낙인과 추격이 따른다' : '사문과 멀어진다' });
  opts.push({ k: 'quiet', t: '입을 다문다', h: '' });
  const text = `${hall}이 열렸다. ${demon ? '교주의 자리 아래 호법과 장로들이 늘어섰다. 약한 소리를 하는 자는 다음 해에 그 자리에 없다.' : '어른들이 둘러앉아 사문의 앞날을 논했다.'} ${tgt ? `요즘 ${J(tgt.n, '과와')}의 일로 말이 많다.` : ''} 지금 내 입지라면 한마디 보탤 수 있다.<div class="sense">사문 안 입지 ${st} (자리·경지·이름·공적·따르는 사람)</div>`;
  const ch = P.auto ? Math.floor(P.R() * opts.length) : yield { ask: hall, text, month: P.month, options: opts.map(o => [o.t, o.h]) };
  const o = opts[ch] || opts[opts.length - 1];
  say(P, `${hall}이 열렸다.`, 'act'); say(P, `▸ ${o.t}`, 'pick');
  if (o.k === 'war') yield* campaign(P, f, tgt, st);
  else if (o.k === 'gather') {
    const k = 1 + Math.floor(P.R() * 2);
    for (let j = 0; j < k; j++) { const n = i.makeNpc(P, demon ? '교도' : f.lad === 'clan' ? '가문 무사' : '사문의 후배', [-2, -1]); n.org = f.n; n.fid = f.id; n.age = 18 + Math.floor(P.R() * 12); i.meet(P, n, '수하'); n.bond = 30; }
    i.gainMen(P, 3 + k * 2); m.sway = (m.sway || 0) + 4;
    say(P, demon ? `힘을 보인 자 밑으로 사람이 모인다. 교도 ${k}명이 내 앞에 무릎을 꿇었다. 위에서 나를 보는 눈이 날카로워졌다.` : `${k}명이 따르겠다고 찾아왔다. 사문 안에 내 사람이 생겼다.`, 'ok');
  } else if (o.k === 'seat') {
    if (i.check(P, null, 40 + m.rank * 5, st / 2).ok) { i.promote(P, 'merit'); m.sway = (m.sway || 0) + 3; }
    else { say(P, demon ? '윗자리를 넘보았다는 말이 돌았다. 어느 밤 독이 든 술잔이 왔다. 마시지 않았다.' : '자리를 탐한다는 뒷말만 남았다.', 'ng'); m.sway = Math.max(0, (m.sway || 0) - 3); }
  } else if (o.k === 'indep') yield* independence(P, f);
  else say(P, '말을 아꼈다. 회의는 늘 그렇듯 목소리 큰 쪽으로 기울었다.', 'muted');
};
// 정벌: 선봉 → 적의 고수 → 적의 수괴. 수하가 있으면 앞의 싸움을 맡는다. 이기면 세계에서 그 세력이 꺾인다
function* campaign(P, f, tgt, st) {
  const i = I(), m = P.member, demon = f.lad === 'demon';
  const okDc = 60 - st / 2 - (tgt.prestige || 1) * -5;
  if (!i.check(P, '풍모', Math.max(20, okDc), st / 3).ok) { say(P, `${J(tgt.n, '을를')} 치자는 말에 어른들이 고개를 저었다. "아직 때가 아니다." 그래도 내 이름은 기억되었다.`, 'muted'); m.sway = (m.sway || 0) + 2; return; }
  const squad = Math.max(8, i.squadOf(P) * 2);
  say(P, `${demon ? '교주가 손을 들었다. "피로 갚아라."' : '회의가 뜻을 모았다.'} <b>${tgt.n} 정벌</b>. 선봉은 나다. ${demon ? '교도' : '제자'} ${squad}명이 내 뒤에 섰다.`, 'big');
  P.events.push(`${P.age}세에 ${J(tgt.n, '을를')} 치는 정벌의 선봉에 섰다`);
  // 선봉
  const subs = P.bonds.filter(b => b.alive && b.rels.includes('수하') && !b.captive);
  if (subs.length && P.R() < 0.7) { const s = pk(P, subs); s.bond += 4; say(P, `${tgt.n}의 외곽 초소는 ${J(s.name, '이가')} 맡았다. 동이 트기 전에 깃발이 내려갔다.`, 'ok'); }
  else { const g = i.foeGroup(P, `${tgt.n}의 외당 무사`, [Math.max(1, P.realm - 3), Math.max(1, P.realm - 2)], squad); const r = yield* i.squadFight(P, squad, g); if (!P.alive) return; if (!r.win) { say(P, '선봉이 무너졌다. 정벌은 다음을 기약했다.', 'ng'); m.sway = Math.max(0, (m.sway || 0) - 5); return; } }
  // 적의 고수
  const ace = i.makeNpc(P, `${tgt.n}의 장로`, [-1, 0], { band: [Math.max(2, P.realm - 2), P.realm] }); ace.org = tgt.n; ace.fid = tgt.id;
  const r2 = yield* i.fightAsk(P, ace, `${tgt.n} 정벌`, { lethal: true, forced: true }); if (!P.alive) return;
  if (!r2.win) { say(P, `${J(ace.name, '이가')} 버티는 사이 ${tgt.n}의 구원군이 닿았다. 물러설 수밖에 없었다.`, 'ng'); return; }
  // 수괴
  const boss = i.makeNpc(P, `${tgt.n}의 ${tgt.lad === 'clan' ? '가주' : tgt.lad === 'demon' ? '교주' : '장문인'}`, [-1, 1], { band: [Math.max(3, P.realm - 1), Math.min(7, P.realm + 1)] }); boss.org = tgt.n; boss.fid = tgt.id;
  const r3 = yield* i.fightAsk(P, boss, `${tgt.n}의 수괴`, { lethal: true, forced: true }); if (!P.alive) return;
  const w = P.world, wipe = r3.win && (tgt.prestige || 1) <= 2 && P.R() < 0.5;
  if (r3.win) {
    if (w && G.WORLDSIM.crush && w.F[tgt.id]) G.WORLDSIM.crush(w, tgt.id, f.id, P.year, wipe ? 'wipe' : 'ruin');
    say(P, wipe ? `${tgt.n}의 현판이 불길 속에 떨어졌다. <b>${tgt.n} 멸문</b>. ${demon ? '교단 대전에서 내 이름이 세 번 불렸다.' : '돌아오는 길, 사문의 제자들이 길가에 늘어섰다.'}` : `${J(tgt.n, '이가')} 산문을 닫았다. 크게 꺾여 봉문했다. 정벌은 끝났다.`, 'big');
    P.events.push(`${P.age}세에 ${J(tgt.n, '을를')} ${wipe ? '멸문시켰다' : '꺾어 봉문시켰다'}`);
    P._fameSrc = '무'; i.addFame(P, (tgt.prestige || 1) * 3000, demon || tgt.t === '정' && f.t !== '정' ? 'infamy' : 'fame'); P._fameSrc = null;
    P.merit += 60; m.sway = (m.sway || 0) + 10; i.repAdd(P, f.id, 15); i.repAdd(P, tgt.id, -60); i.promote(P, 'merit'); i.addAch(P, '정벌');
    if (LIFE.TCH && LIFE.TCH.link) try { LIFE.TCH.link(P, { k: wipe ? '멸문' : '봉문', t: `${f.n}의 ${tgt.n} 정벌` }); } catch (e) {}
  } else say(P, `${J(boss.name, '은는')} 넘을 수 없었다. 피를 흘리며 물러났다. 그래도 ${tgt.n}의 외곽은 우리 손에 남았다.`, 'ng');
}
// 독립: 따르는 사람을 데리고 나와 세력을 세운다. 매인 몸이면 배신자 낙인과 추격이 따른다
function* independence(P, f) {
  const i = I(), m = P.member, demon = f.lad === 'demon';
  const subs = P.bonds.filter(b => b.alive && b.rels.includes('수하') && !b.captive);
  const kind = demon ? '교단' : f.t === '사' ? '방회' : '문파';
  const names = i.forceName(P, kind), name = names[Math.floor(P.R() * names.length)];
  say(P, `${demon ? '교단의 피를 마시고 큰 몸이다. 그 피를 들고 나간다.' : '사문의 은혜는 잊지 않는다. 그러나 내 길은 따로 있다.'} 따르는 ${subs.length}명과 함께 ${J(f.n, '을를')} 나왔다.`, 'big');
  const men0 = P.men || 0; P.men = men0 + subs.length * 3 + 5;
  P.flags.apostate = { fid: f.id, y: P.year }; i.repAdd(P, f.id, -50);
  P.member = null;
  i.foundForce(P, kind, name);
  if (LIFE.TI && LIFE.TI.fallout) try { LIFE.TI.fallout(P, 'apostate', f.id); } catch (e) {}
  const hunter = i.makeNpc(P, `${f.n}의 추격자`, [0, 1], { band: [Math.max(1, P.realm - 1), Math.min(7, P.realm + 1)] }); hunter.org = f.n; hunter.fid = f.id;
  i.addHook(P, { k: '사문의 추격', n: hunter, due: P.year + 1 + Math.floor(P.R() * 2), why: `${J(f.n, '을를')} 등진 일`, u: { fid: f.id } });
  P.events.push(`${P.age}세에 ${J(f.n, '을를')} 나와 독립했다`); i.addAch(P, '독립');
  if (demon) say(P, '교단은 등진 자를 살려 두지 않는다. 등 뒤로 추살령이 내려졌다는 소문이 따라왔다.', 'ng');
}

// ---------- 5. 마교·사파의 하루 ----------
X.dark = function* (P) {
  const m = P.member, i = I(); if (!m || P.captivity || P.age < 14) return;
  const f = i.facDef(m.fid); if (!f || !(f.t === '마' || (f.t === '사' && P.R() < 0.6))) return;
  if (P.year - (P.flags.darkY || -99) < 2 || P.R() > 0.38) return; P.flags.darkY = P.year;
  const demon = f.t === '마', roll = P.R();
  if (roll < 0.3 && P.age >= 18 && P.year - (P.flags.hgY || -99) >= 5) { P.flags.hgY = P.year; // 하극상
    const n = i.makeNpc(P, demon ? '야심 많은 교도' : '이빨을 가는 졸개', [0, 0], { band: [Math.max(1, P.realm - 1), P.realm] }); n.org = f.n; n.fid = f.id; n.age = Math.max(18, P.age - 5 - Math.floor(P.R() * 8));
    const text = demon ? `연무장 한가운데서 ${J(n.name, '이가')} 침을 뱉었다. "강자존(強者尊)이다. 네 자리, 오늘 내가 가져가겠다." 교도들이 둥글게 둘러섰다. 말리는 자는 없다. 여기서는 원래 이렇게 오른다.` : `술자리에서 ${J(n.name, '이가')} 잔을 내던졌다. "형님 소리 하기도 지겹소. 칼로 정합시다."`;
    if (!P.auto) yield { ask: '하극상', text, who: n, month: P.month, options: [['받아 준다', '물러서면 자리를 잃는다']] };
    say(P, text, 'act');
    const r = yield* i.fightAsk(P, n, '하극상', { lethal: true, forced: true }); if (!P.alive) return;
    if (r.win) {
      const ch = P.auto ? Math.floor(P.R() * 3) : yield { ask: '쓰러진 도전자', text: `${J(n.name, '이가')} 피를 토하며 엎어졌다. 둘러선 눈들이 내 다음 손을 기다린다.`, who: n, month: P.month, options: [['목을 친다', '교단의 법이다. 악명'], ['팔 하나를 거두고 살려 둔다', '두려움이 남는다'], ['일으켜 세워 내 사람으로 쓴다', '수하가 된다. 언젠가 또 물 수도 있다']] };
      if (ch === 0) { n.alive = false; P._fameSrc = '공포'; i.addFame(P, 200, 'infamy'); P._fameSrc = null; say(P, '단칼이었다. 아무도 숨소리를 내지 않았다. 그날 밤부터 교도들이 내 앞에서 고개를 들지 않았다.', 'big'); }
      else if (ch === 1) { say(P, `${n.name}의 오른팔을 꺾었다. 다시는 칼을 쥐지 못할 것이다. "다음은 목이다."`, 'ok'); P._fameSrc = '공포'; i.addFame(P, 120, 'infamy'); P._fameSrc = null; }
      else { i.meet(P, n, '수하'); n.bond = 10; n.fang = true; say(P, `${J(n.name, '이가')} 피 묻은 이를 드러내고 웃었다. "…모시지요. 지금은."`, 'ok'); }
      m.sway = (m.sway || 0) + 5; P.merit += 10;
    } else if (!r.retreat) { m.rank = Math.max(0, m.rank - 1); say(P, '졌다. 내 자리는 그날로 그의 것이 되었다. 강자존이다. 누구도 나를 위로하지 않았다.', 'ng'); }
  } else if (roll < 0.5) { // 숙청 명령
    const n = P.bonds.find(b => b.alive && b.fid === f.id && !b.rels.some(r => ['스승', '정인', '배우자'].includes(r))) || i.makeNpc(P, demon ? '배신이 의심되는 교도' : '배신자로 몰린 형제', [-1, 0]);
    if (!n.fid) { n.org = f.n; n.fid = f.id; }
    const text = demon ? `${pk(P, ['호법', '장로'])}이 붉은 봉서를 내밀었다. 안에는 이름 하나. ${n.name}. "정파와 내통했다. 오늘 밤 안으로." 이유를 묻는 자는 다음 봉서에 이름이 오른다.` : `두목이 턱짓했다. "${J(n.name, '이가')} 관아에 우리 일을 흘렸다더군. 네가 처리해."`;
    const ch = P.auto ? Math.floor(P.R() * 3) : yield { ask: '붉은 봉서', text, who: n, month: P.month, options: [['명을 따른다', '공적·악명'], ['몰래 달아나게 해 준다', '들키면 내가 다음 차례다'], ['명을 거부한다', '사문 평판이 크게 깎인다']] };
    say(P, text, 'act');
    if (ch === 0) { n.alive = false; n.died = P.year; P.merit += 25; i.repAdd(P, f.id, 8); P._fameSrc = '공포'; i.addFame(P, 150, 'infamy'); P._fameSrc = null; P.align -= 6; say(P, `${J(n.name, '은는')} 끝까지 아니라고 했다. 진짜였는지는 모른다. 봉서를 태웠다.`, 'ng'); }
    else if (ch === 1) { if (i.check(P, '지략', 55).ok) { n.bond = (n.bond || 0) + 30; P.align += 4; say(P, `빈 시신 하나를 꾸며 보고했다. ${J(n.name, '은는')} 그 밤 사막 너머로 사라졌다. 언젠가 이 빚을 갚으러 올지도 모른다.`, 'ok'); i.addHook(P, { k: '보은', n, due: P.year + 3 + Math.floor(P.R() * 6), why: '숙청에서 살려 준 일' }); } else { i.repAdd(P, f.id, -25); i.hurtMe(P, 2, { kind: '내상', why: '형당에서 매를 맞아' }); say(P, '들켰다. 형당에서 사흘 밤낮을 매달렸다. 살아 나온 것이 기적이었다.', 'ng'); } }
    else { i.repAdd(P, f.id, -30); m.rank = Math.max(0, m.rank - 1); say(P, '봉서를 돌려보냈다. 그날 이후 내게 오는 일이 끊겼고, 등 뒤가 늘 서늘했다.', 'ng'); }
  } else if (roll < 0.7) { // 공물
    const text = demon ? '교단 영역 마을의 공물이 석 달째 밀렸다. 내가 거두러 가게 되었다. 촌장이 마른 손으로 빈 곳간 문을 열어 보였다.' : '구역 상인들의 상납이 줄었다. 형님이 나를 보냈다.';
    const ch = P.auto ? Math.floor(P.R() * 3) : yield { ask: '공물', text, month: P.month, options: [['본보기로 하나를 매단다', '악명·공적'], ['사정을 봐 반만 거둔다', '공적이 줄고 마을이 기억한다'], ['내 돈으로 메운다', '재산']] };
    say(P, text, 'act');
    if (ch === 0) { P.merit += 15; P._fameSrc = '공포'; i.addFame(P, 100, 'infamy'); P._fameSrc = null; P.align -= 5; say(P, '촌장의 아들을 장대에 매달았다. 이튿날 곳간이 찼다. 마을 아이들이 내 그림자만 보아도 울었다.', 'ng'); }
    else if (ch === 1) { P.merit += 3; P.align += 3; P._fameSrc = '협'; i.addFame(P, 40); P._fameSrc = null; say(P, '절반만 거두었다. 위에서는 무르다는 말이 나왔지만, 마을 노인 하나가 몰래 말린 대추를 쥐여 주었다.', 'muted'); }
    else { const t = Math.min(P.wealth, 200); P.wealth -= t; P.merit += 10; say(P, `내 돈 ${I().money(t)}로 채워 넣었다. 아무도 모르게.`, 'muted'); }
  } else if (roll < 0.85 && i.qn(P).ma < 90) { // 피의 수련
    const text = demon ? '혈지(血池)가 열렸다. 교단이 한 해에 한 번 공이 있는 자에게만 허락하는 곳이다. 짐승 피와 약재로 채운 못에 몸을 담그면 마기가 뼛속까지 스민다. 들어갔다 미쳐서 나온 자도 있다.' : '흑점에서 피를 먹여 키운 독충 한 쌍을 구해 왔다. 단전에 품으면 기운이 사나워진다고 한다.';
    const ch = P.auto ? Math.floor(P.R() * 2) : yield { ask: demon ? '혈지' : '독충', text, month: P.month, options: [['들어간다', '내공과 마기가 크게 는다. 정신력 판정'], ['사양한다', '']] };
    say(P, text, 'act');
    if (ch === 0) { const q = i.qn(P); q.ma = Math.min(100, q.ma + 18); P.qi = Math.min(P.capa, P.qi + P.capa * 0.25); if (i.check(P, '정신력', 55).ok) say(P, '피 냄새 속에서 이레를 버텼다. 나왔을 때 단전이 끓는 쇳물 같았다.', 'big'); else { i.hurtMe(P, 2, { kind: '내상', why: '마기에 먹혀' }); P.align -= 5; say(P, '닷새째 정신을 놓았다. 깨어 보니 손톱 밑에 누구 것인지 모를 살점이 끼어 있었다.', 'ng'); } }
    else say(P, '사양했다. 감독이 코웃음을 쳤다. "겁쟁이는 오래 살지. 오래만."', 'muted');
  } else if (roll >= 0.85 && P.year - (P.flags.spyY || -99) >= 6) { P.flags.spyY = P.year; // 정파 첩자
    const n = i.makeNpc(P, demon ? '정파의 첩자' : '관아의 끄나풀', [-1, 0]);
    const text = `${demon ? '새로 들어온 교도 하나' : '새로 붙은 졸개 하나'}의 손에서 굳은살이 엉뚱한 곳에 박혀 있었다. 정파 검수의 굳은살이다. 밤에 뒤를 밟자 ${J(n.name, '이가')} 비둘기를 날리고 있었다.`;
    if (!P.auto) yield { ask: '첩자', text, who: n, month: P.month, options: [['잡는다', '']] };
    say(P, text, 'act');
    const r = yield* i.fightAsk(P, n, '첩자', { lethal: true }); if (!P.alive) return;
    if (r.win) { P.merit += 20; i.repAdd(P, f.id, 10); say(P, demon ? '첩자의 혀는 사흘 만에 풀렸다. 정파가 노리던 분타의 이름이 나왔다. 교단 대전에서 내 이름이 불렸다.' : '끄나풀을 강물에 던졌다. 두목이 처음으로 내 잔에 술을 따랐다.', 'ok'); }
  }
};

// 사형제·교도의 말은 그 사문의 결을 따른다(2026-12-04 사용자: 마교·사파 사람들이 너무 점잖다). 대사 끝에 붙이는 거친 한 마디
X.roughTail = function (P, n) {
  const t = I().sideT(n); if (t !== '마' && t !== '사') return '';
  return pk(P, t === '마' ? [' 그가 이를 드러냈다.', ' 눈에 핏발이 서 있었다.', ' 침을 퉤 뱉었다.', ''] : [' 그가 킬킬 웃었다.', ' 칼등으로 탁자를 두드렸다.', '']);
};

// ---------- 6. 내 세력 운영(29단계: 세력이 저절로만 자라고 내가 할 일이 없다) ----------
// 두 해에 한 번쯤 세력의 일을 정한다: 구역을 넓힌다(대주에게 맡기거나 직접), 무사를 조련한다, 돈줄을 판다, 대주를 세운다, 맡겨 둔다
const RIVAL = { 산채: ['비호채', '흑풍채', '철골채', '독사채'], 방회: ['흑호방', '삼합회', '금전방', '혈랑방'], 상단: ['금마상단', '태평상회', '운하상단'], 문파: ['철검문', '청운관', '비룡무관', '광한문'], 교단: ['백련향당', '명왕사', '천불교'] };
function liegeOf(P, F) {
  return (F.posts || []).map(x => P.bonds.find(b => b.id === x.id && b.alive && !b.captive)).filter(Boolean).sort((a, b) => (b.realm - a.realm) || (b.bond - a.bond));
}
X.forceRun = function* (P) {
  const F = P.force, i = I(); if (!F || P.captivity || P.age < 18) return;
  if (P.year - (F.runY || F.since) < 2 || P.R() > 0.65) return; F.runY = P.year;
  const dark = F.kind === '산채' || F.kind === '방회' || F.kind === '교단' && P.align < 0;
  const lts = liegeOf(P, F), lt = lts[0] || null;
  const size = Math.max(6, Math.round(F.men * (0.4 + P.R() * 0.6)));
  const ravg = Math.max(1, Math.min(P.realm, Math.round(F.avg + (P.R() < 0.5 ? 0 : 1))));
  const pl = (G.PLACES2 || {})[P.place], rival = `${pl && pl.r && pl.t !== '특수' ? pl.r + ' ' : ''}${pk(P, RIVAL[F.kind] || RIVAL.방회)}`;
  const cost = Math.round(F.men * 3);
  const opts = [];
  opts.push({ k: 'expand', t: `${J(rival, '을를')} 쳐서 구역을 넓힌다`, h: `상대 ${size}명 남짓, ${i.REALMS[ravg]} 무리. ${lt ? `${J(lt.name, '이가')} 이끌거나 내가 나선다` : '내가 이끈다'}` });
  if ((F.treasury || 0) >= cost && F.avg < P.realm - 0.5) opts.push({ k: 'train', t: '무사들을 조련한다', h: `금고에서 ${cost}냥. 무리의 경지가 오른다` });
  opts.push({ k: 'earn', t: { 상단: '먼 길 교역에 행렬을 보낸다', 산채: '길목에 통행세를 걷는다', 방회: '도박장과 전장(錢莊)을 연다', 문파: '문을 열고 제자를 널리 받는다', 교단: '향회를 열어 시주를 거둔다' }[F.kind] || '돈줄을 판다', h: dark ? '금고가 찬다. 악명' : F.kind === '문파' ? '머릿수와 이름이 는다' : '금고가 찬다' });
  if (!lt || lts.length < 2) opts.push({ k: 'lt', t: '쓸 만한 자를 대주로 세운다', h: '내가 없어도 일을 맡길 사람' });
  opts.push({ k: 'rest', t: lt ? `${lt.name}에게 맡겨 둔다` : '그대로 둔다', h: lt ? '대주가 알아서 한다. 공도 탈도 그의 것' : '' });
  const text = `<b>${F.name}</b>(${I().REALMS[Math.round(F.avg)] || ''} 무리 ${F.men}명, 금고 ${Math.round(F.treasury || 0)}냥)의 한 해를 정한다. ${lt ? `대주 ${J(lt.name, '이가')} 명을 기다린다.` : '아직 일을 맡길 대주가 없다.'} 요즘 ${J(rival, '이가')} 우리 구역을 넘본다.`;
  const ch = P.auto ? Math.floor(P.R() * opts.length) : yield { ask: '세력의 한 해', text, month: P.month, options: opts.map(o => [o.t, o.h]) };
  const o = opts[ch] || opts[opts.length - 1];
  say(P, `${F.name}의 한 해를 정했다.`, 'act'); say(P, `▸ ${o.t}`, 'pick');
  const win = (n, how) => {
    const gain = Math.round(size * (0.3 + P.R() * 0.3)), coin = Math.round(size * (8 + ravg * 6));
    F.men += gain; F.treasury = (F.treasury || 0) + coin; F.turf = (F.turf || 0) + 1;
    say(P, `${how} ${rival}의 구역이 우리 것이 되었다. 항복한 ${gain}명을 받아들이고 곳간에서 ${coin}냥을 거두었다. 거느린 구역 ${F.turf}곳.`, 'big');
    P._fameSrc = '무'; i.addFame(P, 120 * ((F.tier || 0) + 1), dark ? 'infamy' : 'fame'); P._fameSrc = null;
    P.events.push(`${P.age}세에 ${J(rival, '을를')} 꺾고 구역을 넓혔다`);
    if (P.R() < 0.35) { const sv = i.makeNpc(P, `${rival}의 잔당 두목`, [-1, 0], { band: [Math.max(1, ravg), ravg + 1] }); sv.grudge = true; i.addHook(P, { k: '앙금', n: sv, due: P.year + 2 + Math.floor(P.R() * 3), why: `${J(rival, '을를')} 무너뜨린 일` }); }
  };
  if (o.k === 'expand') {
    const self = !lt || P.auto ? !lt || P.R() < 0.5 : (yield { ask: '누가 이끄나', text: `${J(rival, '을를')} 칠 사람을 정한다. ${J(lt.name, '은는')} ${i.REALMS[lt.realm] || ''}다.`, who: lt, month: P.month, options: [['내가 앞장선다', '무리 싸움'], [`${J(lt.name, '이가')} 이끈다`, '대주가 공을 세운다. 지면 그의 탓']] }) === 0;
    if (self) {
      const g = i.foeGroup(P, `${rival}의 두목`, [Math.max(1, ravg - 1), ravg], size);
      const r = yield* i.squadFight(P, Math.max(5, Math.round(F.men * 0.6)), g); if (!P.alive) return;
      F.men = Math.max(3, F.men - (r.lost || 0));
      if (r.win) win(lt, '앞장서 쳐들어갔다.'); else say(P, `${rival}의 반격에 밀려났다. ${r.lost || 0}명을 잃었다.`, 'ng');
    } else {
      const edge = (lt.realm || 0) - ravg + (lt.bond || 0) / 60 + (F.avg - ravg) * 0.5 + (P.R() - 0.45) * 2;
      if (edge > 0) { lt.bond = (lt.bond || 0) + 6; lt.merit = (lt.merit || 0) + 1; win(lt, `${J(lt.name, '이가')} 형제들을 이끌고 밤길을 달렸다. 새벽에 피 묻은 깃발을 들고 돌아왔다.`); if (P.R() < 0.25 && (lt.realm || 0) < P.realm - 1) { lt.realm++; say(P, `싸움 끝에 ${J(lt.name, '이가')} 한 단을 넘었다. 이제 ${i.REALMS[lt.realm]}다.`, 'ok'); } }
      else { const lost = Math.round(size * 0.3); F.men = Math.max(3, F.men - lost); lt.bond = (lt.bond || 0) - 4; say(P, `${J(lt.name, '이가')} 이끈 무리가 쫓겨 왔다. ${lost}명이 돌아오지 못했다. ${J(lt.name, '은는')} 고개를 들지 못했다.`, 'ng'); if (P.R() < 0.2) { lt.hurt = 2; say(P, `${J(lt.name, '은는')} 칼을 맞아 한동안 일어나지 못한다.`, 'ng'); } }
    }
  } else if (o.k === 'train') {
    F.treasury -= cost; F.avg = Math.min(P.realm - 0.5, F.avg + 0.3 + P.R() * 0.3);
    say(P, `${cost}냥을 들여 약과 쇠붙이를 사고, 새벽마다 연무장에서 무리를 굴렸다. ${F.name}의 칼끝이 한결 무거워졌다.`, 'ok');
    for (const b of lts.slice(0, 2)) if (P.R() < 0.2 && (b.realm || 0) < P.realm - 1) { b.realm++; say(P, `${J(b.name, '이가')} 조련 끝에 ${i.REALMS[b.realm]}에 올랐다.`, 'ok'); }
  } else if (o.k === 'earn') {
    const v = Math.round(F.men * (6 + P.R() * 8) * (1 + (F.tier || 0) * 0.3));
    if (F.kind === '문파') { const k = 3 + Math.floor(P.R() * 6); F.men += k; P._fameSrc = '무'; i.addFame(P, 100 + k * 20); P._fameSrc = null; F.treasury = (F.treasury || 0) + Math.round(v * 0.4); say(P, `산문을 열자 ${k}명이 입문했다. 예물로 ${Math.round(v * 0.4)}냥이 들어왔다.`, 'ok'); }
    else { F.treasury = (F.treasury || 0) + v; if (dark) { P._fameSrc = '공포'; i.addFame(P, 80, 'infamy'); P._fameSrc = null; } say(P, { 상단: `행렬이 석 달 만에 돌아왔다. ${v}냥이 남았다.`, 산채: `길목마다 통행세를 걷었다. 내지 않은 수레는 불탔다. ${v}냥이 모였다.`, 방회: `도박장이 밤새 불을 밝혔다. ${v}냥이 굴러 들어왔다. 빚을 못 갚은 자들의 손가락도.`, 교단: `향회에 사람이 몰렸다. ${v}냥의 시주가 쌓였다.` }[F.kind] || `${v}냥을 벌었다.`, dark ? 'act' : 'ok'); }
    if (P.R() < 0.2) { const lost = Math.round(v * 0.3); F.treasury -= lost; say(P, `${pk(P, ['관아의 포졸이', '이웃 세력이', '장부를 맡은 자가'])} 그중 ${lost}냥을 ${pk(P, ['뜯어 갔다', '빼돌렸다'])}.`, 'ng'); }
  } else if (o.k === 'lt') {
    const subs = P.bonds.filter(b => b.alive && !b.captive && b.rels.some(r => ['수하', '제자', '의형제'].includes(r)) && !(F.posts || []).some(x => x.id === b.id)).sort((a, b) => (b.realm - a.realm) || (b.bond - a.bond));
    let n = subs[0]; if (!n) { n = i.makeNpc(P, dark ? '칼 잘 쓰는 사내' : '찾아온 무인', [-2, -1]); i.meet(P, n, '수하'); n.bond = 30; }
    F.posts = F.posts || []; F.posts.push({ id: n.id, post: '대주' }); n.title = `${F.name}의 대주`;
    say(P, `${J(n.name, '을를')} 대주로 세웠다. ${dark ? `${J(n.name, '이가')} 무릎을 꿇고 손바닥을 그어 피를 떨어뜨렸다.` : `${J(n.name, '이가')} 깊이 읍했다.`} 이제 내가 없어도 일이 돌아간다.`, 'bond');
  } else {
    if (lt) {
      const r = P.R();
      if (r < 0.45) { const coin = Math.round(F.men * (3 + P.R() * 5)); F.treasury = (F.treasury || 0) + coin; F.men += 1 + Math.floor(P.R() * 3); lt.bond += 3; say(P, `${J(lt.name, '이가')} 한 해를 잘 꾸렸다. 시비 붙은 무리를 둘 꺾고 ${coin}냥을 더 거두었다.`, 'ok'); }
      else if (r < 0.75) say(P, `${J(lt.name, '이가')} 조용히 한 해를 넘겼다. 별일은 없었다.`, 'muted');
      else if (r < 0.9) { const lost = Math.round(F.men * 0.08); F.men = Math.max(3, F.men - lost); say(P, `${J(lt.name, '이가')} 제멋대로 이웃 무리와 칼을 섞었다. ${lost}명이 다쳐 떠났다.`, 'ng'); }
      else { lt.bond -= 10; say(P, `${J(lt.name, '이가')} 금고에 손을 댔다는 말이 들린다. ${dark ? '형제들의 눈이 내게 쏠렸다. 어떻게 할지 보고 있다.' : '아직 확인되지 않았다.'}`, 'ng'); if (dark) i.addHook(P, { k: '앙금', n: lt, due: P.year + 1 + Math.floor(P.R() * 3), why: '금고에 손을 댄 대주' }); }
    } else say(P, '별일 없이 한 해가 갔다.', 'muted');
  }
};

// ---------- 7. 무인의 길을 포기한다(29단계 이어서: 사용자 "무인의 길을 포기한다를 선택지에") ----------
// 누구든(사문 제자·세력의 주인·떠돌이) 칼을 놓고 생업으로 돌아갈 수 있다. 매인 몸이면 사문을 떠나야 하고, 마교·살막·암중 세력은 그것을 배교로 본다
const HARD_LAD = ['demon', 'assassin', 'shadow'];
X.giveUpHint = function (P) {
  const i = I(), f = P.member && i.facDef(P.member.fid), bits = [];
  if (f && HARD_LAD.includes(f.lad) && !['속가', '고용', '객경'].includes(P.member.kind)) bits.push(`${f.n}은 떠나는 자를 배신자로 쫓는다`);
  else if (f) bits.push(`${J(f.n, '을를')} 떠난다`);
  if (P.force) bits.push(`${J(P.force.name, '을를')} 넘긴다`);
  bits.push(P.career ? '생업에 몰두한다' : '생업을 고른다');
  bits.push('다섯 해 뒤 다시 칼을 잡을 수 있다');
  return bits.join('. ');
};
X.careerPicks = function (P) {
  const l = (G.CAREERS || []).filter(c => !['scholar', 'eunuch', 'military', 'thief'].includes(c.id));
  const home = P.flags.homeCareer && l.find(c => c.id === P.flags.homeCareer);
  const bs = I().baseOf, fit = l.filter(c => c.st).sort((a, b) => (bs(P, b.st[0]) + bs(P, b.st[1])) - (bs(P, a.st[0]) + bs(P, a.st[1])));
  const out = []; for (const c of [home, fit[0], fit[1], pk(P, l)]) if (c && !out.includes(c) && out.length < 3) out.push(c);
  return out;
};
X.giveUp = function (P, careerId) {
  const i = I(), m = P.member;
  if (m) {
    const f = i.facDef(m.fid), hard = f && HARD_LAD.includes(f.lad) && !['속가', '고용', '객경'].includes(m.kind);
    if (hard) {
      say(P, `${J(f.n, '을를')} 등지고 칼을 놓았다. ${f.lad === 'demon' ? '교단은 칼을 놓는 것도 배신으로 친다. 피로 들어온 곳은 피로만 나갈 수 있다.' : '이 바닥은 발을 빼는 자를 입막음하려 든다.'}`, 'big');
      P.flags.apostate = { fid: f.id, y: P.year }; i.repAdd(P, f.id, -50);
      const hunter = i.makeNpc(P, `${f.n}의 추격자`, [0, 1], { band: [Math.max(1, P.realm - 1), Math.min(7, P.realm + 1)] }); hunter.org = f.n; hunter.fid = f.id;
      i.addHook(P, { k: '사문의 추격', n: hunter, due: P.year + 1 + Math.floor(P.R() * 3), why: `${J(f.n, '을를')} 등지고 칼을 놓은 일`, u: { fid: f.id } });
    } else if (f) {
      const bound = ['sect', 'clan', 'league'].includes(f.lad) && !['속가', '고용', '객경'].includes(m.kind);
      say(P, bound ? `${f.n}의 어른들 앞에 무릎을 꿇고 칼을 내려놓겠다 청했다. 한참의 침묵 끝에 허락이 떨어졌다. "사문의 무공은 사문에 두고 가거라. 몸에 익은 것까지야 어쩌겠느냐."` : `${J(f.n, '을를')} 떠났다. 붙잡는 사람은 없었다.`, 'big');
      P.flags.leftSect = f.id; i.repAdd(P, f.id, bound ? -10 : -3);
    }
    P.member = null;
  }
  if (P.force) {
    const F = P.force, lt = liegeOf(P, F)[0];
    say(P, lt ? `${J(F.name, '을를')} ${lt.name}에게 넘겼다. ${J(lt.name, '이가')} 말없이 고개를 숙였다. 그날 밤 형제들이 술잔을 들고 찾아와 한 사람씩 절을 하고 갔다.` : `${J(F.name, '을를')} 흩었다. 따르던 이들은 저마다 제 갈 길로 갔다.`, 'big');
    P.events.push(`${P.age}세에 ${J(F.name, '을를')} ${lt ? '넘기고' : '흩고'} 물러났다`);
    P.force = null; P.men = 0;
  }
  if (!P.career) { const c = (careerId && (G.CAREERS || []).find(x => x.id === careerId)) || X.careerPicks(P)[0]; if (c) i.setCareer(P, c.id, '칼 대신 '); }
  P.flags.ronin = false; P.flags.gaveUp = P.year;
  if (LIFE.W) LIFE.W.goQuiet(P, pk(P, ['칼을 벽에 걸었다. 무인의 길은 여기까지다. 이제 내 일은 생업과 식구다.', '칼을 기름종이에 싸서 궤짝 깊이 넣었다. 다시 꺼낼 일이 없기를 바랐다.', '연무장에 나가지 않은 첫날 아침, 생각보다 마음이 가벼웠다. 무인의 길을 내려놓았다.']));
  P.plan = '생업'; P.flags.planUntil = P.year + 5;
  i.addAch(P, '칼을 놓다');
};

// ---------- 해마다 ----------
X.year = function* (P) {
  if (!P.alive || P.age < 14 || P.captivity || P.jail) return;
  X.passive(P);
  if (P.plan === '폐관' && P.closed) return;
  if (P.R() < 0.5) { yield* X.allure(P); if (!P.alive) return; }
  yield* X.dark(P); if (!P.alive) return;
  yield* X.council(P); if (!P.alive) return;
  yield* X.forceRun(P); if (!P.alive) return;
  const i = I(), st = Math.max(i.stageOf(P.fame), i.stageOf(P.infamy));
  if (st >= 1 && P.R() < 0.25 + st * 0.12) { yield* X.event(P); if (!P.alive) return; }
  if (st >= 3 && P.R() < 0.25) yield* X.event(P);
};
})();
