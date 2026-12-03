// 경지 != 강함 (2026-12-03 사용자): 같은 경지 안에서도, 때로는 한 경지 아래에서도 승부를 뒤집는 것들.
// 극한의 외공(칼이 박히지 않는 몸), 경지의 바닥을 한참 넘은 내공, 무술의 경지(신검합일), 신공(재능이 모자라도 전수받으면 격이 달라진다).
// 무위(wuwei·npcWuwei)에 배율로 실리고, 싸움 뒤에는 무엇이 승부를 갈랐는지 글로 남긴다.
// 신공을 얻는 길: 사문이 명문의 자제에게 몰아주거나(engine/talent.js T.isHeir), 늙은 스승이 평생의 무공과 공력을 넘겨준다.
// 맞수: 재능은 없고 오만한 장로의 손자가 할아버지 덕에 신공을 받아 경지가 아래인데도 덤빈다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const EG = LIFE.EG = {};
const REQQI = [1, 1, 10, 20, 40, 60, 90, 120, 200];
const EDGE = { 외공: 1.8, 내공: 1.45, 합일: 1.7, 신공: 1.5 };
const HAP = { 검: '신검합일(身劍合一)', 도: '신도합일(身刀合一)', 창: '창인합일(槍人合一)', 권: '권의일체(拳意一體)', 장: '권의일체(拳意一體)', 지: '권의일체(拳意一體)' };
const hapName = k => HAP[k] || '심신합일(心身合一)';
const isSg = d => d && (d.g === '신공' || d.g === '절세');
const gWord = g => g === '신공' ? '신공' : '절학';
const ps = (w, p) => I().J(String(w), p).slice(String(w).length);
const myoriSum = P => Object.values(P.myori || {}).reduce((a, v) => a + v, 0);

// ---------- 무엇이 나를 강하게 하나 ----------
EG.edgesP = function (P) {
  const out = []; if (!P || P.realm < 1 || !P.arts) return out;
  const i = I();
  const oe = P.arts.find(a => !a.lock && a.def.k === '외공' && i.s12(a) >= 11);
  if (oe) out.push({ k: '외공', art: oe.def.n });
  if (P.realm >= 2 && P.qi * (P.pur || 100) / 100 >= REQQI[P.realm] * 3) out.push({ k: '내공' });
  const m = i.mainArt(P);
  if (P.realm >= 3 && m && !m.lock && i.s12(m) >= 12 && (P.real >= 700 || myoriSum(P) >= 4)) out.push({ k: '합일', art: m.def.n, kind: m.def.k });
  const sg = [m, i.heartArt(P)].find(a => a && !a.lock && isSg(a.def) && i.s12(a) >= 3);
  if (sg) out.push({ k: '신공', art: sg.def.n, g: sg.def.g });
  return out;
};
const mulOfList = l => Math.min(2.2, (l || []).reduce((x, e) => x * (EDGE[e.k] || 1), 1));
EG.mulP = P => mulOfList(EG.edgesP(P));
EG.mulN = n => (n && n.edge && n.edge.length ? mulOfList(n.edge) : 1);

// 길에서 만나는 상대도 열에 하나는 경지 밖의 무언가를 지녔다. 처음 칼을 섞을 때 정해진다
function tagNpc(P, n) {
  if (!n || n.edge !== undefined) return;
  n.edge = [];
  if (!n.realm || n.realm < 2 || n.legend) return;
  const role = (n.role || '') + (n.org || ''), r = P.R();
  if (r < (/소림|승|금강|철|역사|장사|권사|산적|녹림/.test(role) ? 0.1 : 0.04)) n.edge.push({ k: '외공' });
  else if (r < 0.09) n.edge.push({ k: '내공' });
  else if (n.realm >= 3 && r < 0.12) n.edge.push({ k: '합일', kind: /검/.test(role) ? '검' : /도/.test(role) ? '도' : '' });
}
const prevOnFight = LIFE.onFight;
LIFE.onFight = function (P, n, opts) { if (prevOnFight) prevOnFight(P, n, opts); tagNpc(P, n); };

// ---------- 싸움 중의 낌새(장면 싸움) ----------
EG.hint = function (P, n) {
  const e = n && n.edge && n.edge[0]; if (!e || P.R() > 0.7) return '';
  const t = {
    외공: '상대의 팔뚝이 쇠처럼 검붉다. 칼을 맨살로 받아 낸다.',
    내공: '상대의 숨이 고요하고 길다. 경지에 비해 내공이 깊어 보인다.',
    합일: `상대가 칼을 쥔 손에 힘이 하나도 들어가 있지 않다. 칼이 몸의 일부처럼 움직인다.`,
    신공: `기척은 ${n.realm < P.realm ? '나보다 얕은데' : '흔한 고수와 다를 바 없는데'}, 칼끝에서 묘하게 무거운 기운이 흘러나온다. 초식의 격이 다르다.`,
  }[e.k];
  return t ? ' ' + t : '';
};

// ---------- 무엇이 승부를 갈랐나 ----------
function npcLine(P, n, e, win) {
  const i = I(), nm = n.name, gap = P.realm - n.realm, J = i.J;
  const pre = gap > 0 ? '경지는 내가 위인데, ' : gap === 0 ? '경지는 같은데, ' : '';
  const sj = e.heart ? `「${e.art}」로 쌓은 기운` : `펼친 「${e.art || gWord(e.g)}」의 기세`;
  if (!win) return {
    외공: `${pre}칼이 ${nm}의 어깨에 닿고도 박히지 않았다. 외공이 극에 달한 몸이었다. 베지 못하는 상대를 무엇으로 이기나.`,
    내공: `${pre}${nm}의 장력에 실린 내공이 경지의 바닥을 한참 넘어 있었다. 맞부딪칠 때마다 내 기운이 밀려났다.`,
    합일: `${pre}${nm}의 칼과 몸이 하나로 움직였다. ${hapName(e.kind)} — 초식과 초식 사이에 틈이 없었다.`,
    신공: `${pre}${nm}${ps(nm, '이가')} ${sj}${ps(sj, gap > 0 ? '이가' : '은는')} ${gap > 0 ? '경지의 차이를 덮었다' : '격이 달랐다'}. 같은 초식을 받아도 손목이 저렸다. ${e.half ? '반쯤 익힌 것이 이 정도다.' : ''}`.trim(),
  }[e.k];
  return {
    외공: `외공으로 굳힌 몸에도 혈도는 있었다. 칼끝을 한 점에 모아 ${nm}의 옆구리를 뚫었다.`,
    내공: `${nm}의 내공은 깊었지만 초식이 따라가지 못했다. 힘이 실리기 전에 끊었다.`,
    합일: `${nm}의 칼은 몸과 하나였지만, 그 하나를 통째로 흘려 보냈다.`,
    신공: e.half ? `${nm}의 「${e.art || gWord(e.g)}」${ps(e.art || gWord(e.g), '은는')} 무서웠지만 반쯤 익힌 것이라 이음새에 틈이 있었다. 몸이 그 틈을 먼저 알았다.` : `${nm}의 「${e.art || gWord(e.g)}」${ps(e.art || gWord(e.g), '을를')} 끝까지 받아 냈다. 격이 다른 무공도 쓰는 사람이 먼저 지친다.`,
  }[e.k];
}
function myLine(P, n, e) {
  const gap = n.realm - P.realm, pre = gap > 0 ? '경지는 아래였지만, ' : '';
  return {
    외공: `${pre}${n.name}의 칼이 내 몸에 닿고도 박히지 않았다. 외공이 극에 달해 있었다. ${n.name}의 눈이 흔들렸다.`,
    내공: `${pre}경지의 바닥을 한참 넘어 쌓은 내공이 손바닥에 실렸다. 맞부딪칠 때마다 ${n.name}의 몸이 밀려났다.`,
    합일: `${pre}칼과 몸이 하나로 움직였다. ${hapName(e.kind)} — 생각보다 칼이 먼저 갔다.`,
    신공: `${pre}「${e.art}」의 기세가 ${n.name}${ps(n.name, '을를')} 눌렀다. ${gap > 0 ? gWord(e.g) + '의 격은 경지 하나쯤은 덮는다.' : '같은 경지라면 무공의 격이 먼저 드러난다.'}`,
  }[e.k];
}
EG.after = function (P, n, win, opts) {
  if (!n || (opts && opts.quiet) || P.realm < 1) return;
  const i = I(), ne = n.edge || [], ep = EG.edgesP(P);
  if (ne.length) {
    const e = ne[0];
    if (!win) { i.say(P, npcLine(P, n, e, false), 'ng'); n.edgeSeen = true; return; }
    if (n.realm >= P.realm || P.R() < 0.5) { i.say(P, npcLine(P, n, e, true), 'ok'); n.edgeSeen = true; return; }
  }
  if (win && ep.length && n.realm >= P.realm && P.R() < 0.6) {
    const e = ep.find(x => x.k === '신공') || ep[Math.floor(P.R() * ep.length)];
    i.say(P, myLine(P, n, e), 'ok');
  }
};

// ---------- 신공을 얻는 길과 장로의 손자 ----------
const lowTal = P => ((P.apt.근골 ?? 50) + (P.apt.오성 ?? 50)) / 2 < 60;
function sgPool(fid, prefer) {
  // 싸움에 실리는 것(공격 무공·심법)만. 잡술·경공 비급은 몰아줘도 칼끝의 격이 달라지지 않는다
  const all = G.ARTS.filter(d => isSg(d) && !(d.tg || []).includes('마공') && ((d.roles || [d.role]).includes('공격') || d.k === '심법'));
  let l = all.filter(d => d.f === fid);
  if (!l.length) l = all.filter(d => d.f === 'free');
  const pick = l.filter(d => (prefer || []).includes(d.k));
  return pick.length ? pick : l;
}
function homeFid(P) { const o = P.origin || {}; return (o.join || [])[0] || o.f; }
function canHeir(P) {
  if (P.flags.sgGift || !LIFE.T || !LIFE.T.isHeir(P) || !P.member || P.member.fid !== homeFid(P)) return false;
  return lowTal(P) && P.age >= 13 && P.age <= 24 && P.realm >= 1 && sgPool(P.member.fid).some(d => !P.arts.some(a => a.def.n === d.n));
}
function canMaster(P) {
  const t = P.teacher;
  return !P.flags.sgGift && t && t.alive !== false && (t.realm || 0) >= 5 && (t.bond || 0) >= 30 && (t.age || 60) >= 55 && lowTal(P) && P.age >= 16 && P.age <= 45 && P.realm >= 1;
}
function canRival(P) {
  return !P.flags.sgRival && P.member && !(LIFE.T && LIFE.T.isHeir(P)) && P.age >= 15 && P.age <= 35 && P.realm >= 2 && P.realm <= 6 && I().facDef(P.member.fid) && I().facDef(P.member.fid).lad !== 'clan';
}
EG.plan = function (P, put) {
  if (P.age < 13 || P.captivity || P.jail) return;
  if ((canHeir(P) && P.R() < 0.35) || (canMaster(P) && P.R() < 0.2) || (canRival(P) && P.R() < 0.025)) put(1 + Math.floor(P.R() * 12), 'edge');
};
EG.year = function* (P) {
  if (canHeir(P)) return yield* heirGift(P);
  if (canMaster(P)) return yield* masterGift(P);
  if (canRival(P)) return yield* elderGrandson(P);
};

// 사문의 몰아주기: 재능은 모자라도 핏줄이 장로 회의를 이긴다
function* heirGift(P) {
  const i = I(), f = i.facDef(P.member.fid), o = P.origin || {};
  const clan = f.lad === 'clan', hall = clan ? '가문 어른들의 회의' : '장로 회의', peer = clan ? '사촌' : '사형';
  const who = /손주|손녀|조부/.test(o.n || '') ? '할아버지' : /가주|소가주|문주|장문인|교주/.test(o.n || '') ? '아버지' : '집안 어른';
  const own = new Set(P.arts.map(a => a.def.n)), def = sgPool(f.id, ['심법', '검', '도', '장', '권', '봉', '창']).find(d => !own.has(d.n));
  if (!def) return;
  P.flags.sgGift = 'pending';
  const g = gWord(def.g);
  i.say(P, `${f.n}의 ${hall}가 사흘째 이어졌다. 연무장에서는 ${who}${ps(who, '이가')} ${g} 「${def.n}」의 비급을 내게 내리려 한다는 말이 돌았다.`, 'path');
  i.say(P, `"그 아이 근골로 ${g}을 익히면 비급만 썩힙니다." 회의실 문틈으로 새어 나온 목소리였다. ${who}의 목소리가 그 위를 덮었다. "썩히든 말든 내 피붙이다. 영약으로 맥을 넓히면 된다."`, 'act');
  const ch = yield { ask: '몰아주기', text: `그날 밤 ${who}${ps(who, '이가')} 나를 불렀다. 탁자 위에 낡은 비급 한 권과 옥함 셋이 놓여 있었다. "${peer}들이 뭐라 하든 듣지 마라. 이건 네 것이다."`, options: [['받는다', `${peer}들의 눈총은 감수해야 할 것 같다`], ['사양한다', '이름은 지키겠지만 다시 오지 않을 기회 같다']] };
  if (ch === 1) {
    P.flags.sgGift = 'declined';
    i.say(P, `▸ 사양한다`, 'pick');
    i.say(P, `"제 손으로 오르겠습니다." ${who}${ps(who, '은는')} 한참 말이 없다가 비급을 거두었다. 이튿날부터 ${peer}들이 내 이름을 조금 다르게 불렀다.`, 'ok');
    i.addFame(P, 80); P.align = Math.min(100, P.align + 3);
    return;
  }
  i.say(P, `▸ 받는다`, 'pick');
  P.flags.sgGift = 'heir';
  i.say(P, `옥함 셋을 하나씩 비웠다. 사흘 밤을 열에 들떠 앓았고, 깨어났을 때 막혔던 맥 몇 곳이 뚫려 있었다.`, 'muted');
  P.qi = Math.min(P.capa || P.qi + 99, P.qi + REQQI[Math.min(8, P.realm + 1)] * 0.6);
  i.learn(P, def, `${who}의 고집으로 전수받았다`);
  P.events.push(`${P.age}세에 ${who}의 고집으로 ${g} 「${def.n}」${ps(def.n, '을를')} 받았다`);
  const rv = i.makeNpc(P, peer, [0, 1], { sex: 'm' }); rv.org = f.n; rv.fid = f.id;
  i.say(P, `연무장 공기가 달라졌다. ${rv.name} ${peer}${ps(peer, '이가')} 내 앞을 지나며 들으라는 듯 말했다. "좋겠다. 우리는 십 년을 굴러도 구경도 못 하는 걸 핏줄 하나로 받으니."`, 'ng');
  i.meet(P, rv, '맞수');
}

// 늙은 스승의 전수: 평생의 무공과, 원하면 남은 공력까지
function* masterGift(P) {
  const i = I(), t = P.teacher;
  const fid = t.fid || (P.member && P.member.fid);
  const own = new Set(P.arts.map(a => a.def.n)), def = sgPool(fid, ['심법', '검', '도', '장', '권']).find(d => !own.has(d.n));
  if (!def) { P.flags.sgGift = 'none'; return; }
  P.flags.sgGift = 'master';
  const g = gWord(def.g), up = i.REALMS[Math.min(8, P.realm + 1)];
  i.say(P, `요즘 사부 ${t.name}의 기침이 잦다. 손수건에 묻은 것을 서둘러 감추는 것을 두 번 보았다.`, 'muted');
  i.say(P, `그믐날 밤, 사부가 나를 처소로 불렀다. "네 자질로는 평생을 굴러도 ${up}${ps(up, '이가')} 고작일 게다. 탓하는 게 아니다. 너는 내 제자 가운데 가장 성실했다."`, 'act');
  const ch = yield { ask: '전수', text: `사부가 품에서 비급 한 권을 꺼냈다. 「${def.n}」. "${g}이다. 네 그릇에 다 담기지는 않겠지. 반만 담아도 남들 한평생 공부보다 낫다. 그리고 남은 공력을 네 단전에 밀어 넣어 주마."`, who: t, options: [['무릎을 꿇고 받는다', '사부의 공력이 줄어들 것 같다'], ['공력만은 사양한다', '비급만 받고 사부의 몸을 지킨다']] };
  i.learn(P, def, `사부 ${t.name}에게 평생의 무공으로 전수받았다`);
  P.events.push(`${P.age}세에 사부 ${t.name}에게 ${g} 「${def.n}」${ps(def.n, '을를')} 전수받았다`);
  if (ch === 1) {
    i.say(P, `▸ 공력만은 사양한다`, 'pick');
    t.bond = (t.bond || 0) + 10;
    i.say(P, `"고집도 나를 닮았구나." 사부가 웃다가 다시 기침을 했다.`, 'bond');
    return;
  }
  i.say(P, `▸ 무릎을 꿇고 받는다`, 'pick');
  P.qi = Math.min(P.capa || P.qi + 99, P.qi + REQQI[Math.min(8, P.realm + 1)] * 0.8);
  t.realm = Math.max(1, t.realm - 1); t.bond = (t.bond || 0) + 20;
  i.say(P, `사부의 손바닥이 등에 닿자 뜨거운 기운이 쏟아져 들어왔다. 날이 밝을 무렵 사부의 머리가 하얗게 세어 있었다. "됐다. 이제 나는 그냥 늙은이다."`, 'big');
}

// 장로의 손자: 기초 시험에 두 번 떨어진 사람이 할아버지 덕에 신공을 받고, 내 자리를 넘본다
function* elderGrandson(P) {
  const i = I(), f = i.facDef(P.member.fid);
  P.flags.sgRival = P.year;
  const def = i.pk(P, sgPool(f.id, ['검', '도', '장', '권', '봉', '창', '심법']));
  if (!def) return;
  const g = gWord(def.g);
  const elder = i.makeNpc(P, '장로', [0, 0], { band: [4, 6], sex: 'm' }); elder.org = f.n; elder.fid = f.id;
  // 한 경지 아래에서 덤빈다. 경지가 담지 못하는 성까지 영약으로 억지로 열었다(같은 경지면 한 성만 더)
  const r = Math.max(2, P.realm - 1), gg = def.g === '신공' ? 5 : 4;
  const rv = i.makeNpc(P, '장로의 손자', [0, 0], { band: [r, r], surname: elder.surname, sex: 'm' });
  Object.assign(rv, { org: f.n, fid: f.id, g: gg, sung: 3, qiK: 1.6 + P.R() * 0.3, real: 120 + Math.floor(P.R() * 100), stage: 0, edge: [{ k: '신공', art: def.n, g: def.g, half: true, heart: def.k === '심법' }], elder: elder.name, sty: null });
  // 영약으로 억지로 연 맥이 어디까지 닿았나: 성을 맞춰 무위가 내 무위의 일곱~열 할 남짓이 되게(경지가 아래인데도 붙어 볼 만한 상대)
  { const goal = i.wuwei(P) * (0.7 + 0.35 * P.R()); let lo = 1, hi = 12; for (let k = 0; k < 12; k++) { const mid = (lo + hi) / 2; rv.sung = mid; if (i.npcWuwei(rv) < goal) lo = mid; else hi = mid; } rv.sung = Math.round(lo * 2) / 2; rv.edge[0].half = rv.sung <= 7; }
  i.say(P, `${f.n}에 소문이 돌았다. ${elder.name} 장로가 손자 ${rv.name}에게 ${g} 「${def.n}」${ps(def.n, '을를')} 내렸다고. ${rv.name}${ps(rv.name, '은는')} 기초 시험에 두 번 떨어진 사람이었다.`, 'path');
  i.say(P, `영약 상자가 장로 처소로 줄지어 들어갔다. 곁의 사형 하나가 침을 뱉었다. "저 약값이면 외문 제자 쉰 명이 한 해를 먹는다."`, 'muted');
  i.say(P, `몇 달 뒤, 사문 대표로 나갈 비무 자리 하나에 당주가 내 이름을 올렸다. 다음 날 명단에는 ${rv.name}의 이름이 나란히 적혀 있었다. "자리는 하나다. 겨뤄서 가리지." ${rv.name}${ps(rv.name, '이가')} 턱을 들었다. "너 따위와 겨루는 것만으로도 할아버님 체면이 깎이지만."`, 'act');
  const per = i.perceive(P, rv);
  const ch = yield { ask: '대표 선발', text: `${per.txt}. ${i.guessOdds(P, rv, per)}. 구경꾼들 틈에 ${elder.name} 장로가 팔짱을 끼고 서 있다.`, who: rv, options: [['겨룬다', '장로의 눈 밖에 날 것 같다'], ['자리를 내준다', '다투지 않으면 장로와 척지지는 않을 것 같다']] };
  if (ch === 1) {
    i.say(P, `▸ 자리를 내준다`, 'pick');
    i.say(P, `명단에서 내 이름을 지웠다. ${rv.name}${ps(rv.name, '이가')} 코웃음을 쳤다. "주제를 아는군." 당주가 말없이 내 어깨를 두드렸다.`, 'muted');
    i.meet(P, rv, '맞수');
    return;
  }
  i.say(P, `▸ 겨룬다`, 'pick');
  const res = yield* i.fight(P, rv, { spar: true, title: '대표 선발 비무', mustAsk: true });
  if (!P.alive) return;
  i.meet(P, rv, '맞수');
  if (res && res.win) {
    i.say(P, `"이럴 리가 없다… 할아버님이 ${g}이면 된다고…" ${rv.name}${ps(rv.name, '이가')} 바닥을 짚은 채 중얼거렸다. 구경하던 ${elder.name} 장로의 얼굴이 굳었다.`, 'ok');
    i.addFame(P, 150); P.merit = (P.merit || 0) + 10;
    P.events.push(`${P.age}세에 신공을 받은 장로의 손자 ${rv.name}${ps(rv.name, '을를')} 비무에서 꺾었다`);
  } else {
    i.say(P, `${rv.name}${ps(rv.name, '이가')} 칼을 거두며 내 귀에 대고 속삭였다. "재능? 그런 건 할아버님이 사 주시면 돼."`, 'ng');
    P.events.push(`${P.age}세에 신공을 받은 장로의 손자 ${rv.name}에게 비무에서 졌다`);
  }
}
})(typeof window !== 'undefined' ? window : globalThis);
