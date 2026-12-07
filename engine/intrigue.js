// 37단계 숨은 신분·간자·배신(docs/p37-intrigue.md). LIFE.INT
// 사용자: 「상대 배후에 ~가 있었다 <- 이 이후로 연계 이벤트도 없는 것 같음. 사실 마교의 간자였다 가 나오는듯 사라지고…
//        처음에 숨긴채로 접근 배신 등 이런것들이 구현이 안된것같음. 또한 너무 고정적임 무작위성이 하나도 없는듯」
// 진단(120생): 「마교의 끄나풀이다」(G.NPC_SECRET)는 해마다 8%로 아무 깔기 없이 털어놓고, 넘기면 「다시는 볼 수 없었다」로 끝났다.
//   「음모」 실(G.EVENT_THREADS)은 「「음모」의 일로 배후를 알아냈다」 한 줄뿐, 배후의 이름도 다음 일도 없었다.
// 이 파일:
//  1. 씨앗: 성인이 된 뒤 어느 해, 진실을 숨긴 사람이 다가온다(새 얼굴) 또는 요 몇 해 사귄 사람이 처음부터 그런 사람이었다(옛 얼굴).
//     진실 아홉(마교 간자·경쟁 세력 밀정·관부 밀정·사파 끄나풀·청부 살수·복수하러 온 자·멸문가의 생존자·신분을 숨긴 세가 자제/황족·사파 출신)
//     × 겉모습 여섯(동료·은인·제자·수하·연인·사형제). 누가·언제·무엇을·낌새 몇 개는 생마다 굴린다.
//  2. 낌새: 해마다 어긋난 말·빈 자리·타다 남은 서찰·다른 무공의 버릇·전서구·내가 길을 바꾼 날의 매복… 모른 척·뒤를 밟기·떠보기·따지기.
//     사이에 정이 드는 날도 온다. 내가 그 사람을 어떻게 대했는지가 그 사람의 마음(h)을 바꾼다.
//  3. 드러남: 마음이 돌아섰으면 털어놓는다, 증거를 모았으면 내가 잡는다, 아니면 가장 아픈 때(폐관·세력전·쟁탈)에 등을 찌른다.
//     마음이 반쯤이면 칼을 들었다가 망설인다. 낌새는 간자 같았는데 실은 세가 자제·생존자·사파 출신이었던 오해도 있다.
//     고를 것: 곁에 둔다·거꾸로 쓴다(이중첩자)·설득해 돌려세운다·내쫓는다·벤다·넘긴다·함께 달아난다·인질을 구한다.
//  4. 뒷일: 부린 쪽의 추살조, 이중첩자 노릇과 들통, 몇 해 뒤 다시 만남(은혜·적·몰락·소식), 벤 자의 핏줄의 복수, 함께 달아난 길의 추격,
//     생존자의 복수전, 세가의 사례. 부린 세력의 보복은 life.js P.threats(뒷배의 보복)로 넘긴다.
// 연결: life.js 1월(npcYear 앞)에서 INT.year, giveStory/secretEvent의 「끄나풀」은 이리로, 「음모」 실은 INT.plot이 이름을 붙인다.
//       세력전 W.campaign·영물 쟁탈 BEAST.contest는 처음 부를 때 감싸서 그 판에 배신이 끼어든다. 연인이면 LIFE.ROM.setSecret/revealSecret.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const INT = LIFE.INT = {};
const I = () => LIFE._in;
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const J = (w, p) => I().J(w, p);
const say = (P, t, k) => I().say(P, t, k || 'bond', P.month);
const ok = (P, k, dc, b) => I().check(P, k, dc, b || 0).ok;
const bump = (n, d) => { if (n) n.bond = Math.max(-100, Math.min(100, (n.bond || 0) + d)); };
const alive = n => n && n.alive !== false;
const ESS = w => I().ESS ? I().ESS(w) : w + '였다';
function* ask(P, title, text, n, opts) {
  const l = opts.filter(o => !o.need || o.need(P));
  const ch = yield { ask: title, text, month: P.month, who: n, options: l.map(o => [o.t, typeof o.h === 'function' ? o.h(P) : (o.h || '')]) };
  const c = Number.isInteger(ch) && l[ch] ? ch : 0;
  say(P, text, 'bond'); say(P, `▸ ${l[c].t}`, 'pick');
  return l[c];
}
const agJ = (P, l) => J(pk(P, l), '을를');
const S = P => P.intr || (P.intr = { arcs: [], c: {}, seq: 0 });
const cnt = (P, k) => { const c = S(P).c; c[k] = (c[k] || 0) + 1; };
const W_ = INT.stats = { tie: {}, seed: 0, arcs: 0, paths: {}, truth: {}, cover: {}, reveal: {}, pick: {}, fu: {}, lives: 0 };
const tally = (o, k) => { o[k] = (o[k] || 0) + 1; };
const host = (P, a) => (P.bonds || []).find(b => b.id === a.nid) || null;
const fac = id => { try { return id ? I().facDef(id) : null; } catch (e) { return null; } };
const facN = a => (fac(a.fid) || {}).n || '그쪽';
const COVER_REL = { comp: '동료', savior: '은인', disc: '제자', men: '수하', love: '마음에 둔 사람', sect: '사형제', old: null };
const PEERISH = ['동료', '벗', '은인', '제자', '수하', '마음에 둔 사람', '정인', '혼약', '사형제', '사형', '사제', '사저', '사매', '의형제', '배우자', '측실'];

// ---------- 진실(무엇을 숨겼나) ----------
// bad: 나를 해칠 뜻을 품고 왔다. 아니면 숨긴 것뿐이다(오해로 드러날 수 있다)
const TRUTH = {
  cult: { n: '마교의 간자', bad: true, w: 16, ag: ['사문의 구결', '내 동태', '때가 오면 내 등'], pool: f => f.t === '마' || (f.t === '암' && f.lad === 'shadow') },
  rival: { n: '다른 세력의 밀정', bad: true, w: 13, ag: ['비급과 장부', '내 무리의 길', '사문의 속사정'], pool: f => (f.t === '정' || f.t === '중') && ['sect', 'clan', 'info', 'escort'].includes(f.lad), need: P => !!(P.member || P.force || (P.fame || 0) > 3000) },
  gov: { n: '관부의 밀정', bad: true, w: 7, ag: ['내 무리의 명부', '강호와 닿은 줄', '내 뒷돈'], pool: f => f.t === '관', need: P => !!(P.force || (P.shade || 0) > 0 || (P.fame || 0) > 20000) },
  sa: { n: '사파의 끄나풀', bad: true, w: 12, ag: ['내 돈궤', '표행 날짜', '고을 장사 길'], pool: f => f.t === '사' && (f.lad === 'info' || f.lad === 'bandit') },
  assassin: { n: '청부를 받은 살수', bad: true, w: 6, ag: ['내 목숨'], pool: f => f.lad === 'assassin' || f.t === '암', need: P => (P.fame || 0) > 2000 || (P.bonds || []).some(b => alive(b) && (b.rels || []).includes('원수')) },
  avenger: { n: '복수하러 온 자', bad: true, w: 9, ag: ['내 목숨'], need: P => (P.kills || 0) > 0 || !!P.member },
  survivor: { n: '멸문가의 생존자', bad: false, w: 10, pool: f => f.t !== '관' && ['sect', 'clan', 'bandit', 'demon', 'shadow'].includes(f.lad) },
  noble: { n: '신분을 숨긴 귀한 집 자식', bad: false, w: 9 },
  exsa: { n: '사파 출신', bad: false, w: 10 },
  grudge: { n: '원한을 숨긴 사람', bad: true, w: 0, ag: ['내 약점'], pool: f => f.t === '사' || f.t === '마' || f.t === '관' || f.lad === 'info' },
};
const TKEYS = Object.keys(TRUTH).filter(k => TRUTH[k].w > 0);
INT.TRUTH = TRUTH;

// 증거가 되는 표식(낌새에서 한 번 보고, 드러날 때 다시 짚는다)
function markOf(P, a) {
  const f = fac(a.fid);
  if (a.k === 'noble') return a.royal ? '용 무늬를 새긴 옥패' : '금실로 봉한 집안 서찰';
  if (a.k === 'survivor') return '불탄 족보 한 귀퉁이';
  if (a.k === 'exsa') return '팔뚝의 녹림 문신';
  if (a.k === 'avenger') return '피로 이름을 쓴 위패';
  if (!f) return '알아볼 수 없는 인장';
  if (f.t === '마') return '검붉은 불꽃 인장';
  if (f.t === '관') return `${f.n}의 요패`;
  if (f.lad === 'info') return '쥐 꼬리를 그린 표식';
  if (f.lad === 'bandit') return '녹림 철패';
  if (f.t === '암') return '검은 깃털 표식';
  return `${f.n}의 문장`;
}

// ---------- 씨앗 ----------
function seedP(P) {
  if (P.age < 17 || P.age > 62) return 0;
  const s = S(P); if (s.arcs.some(a => a.st !== 'done' && a.st !== 'gone')) return 0;
  if (s.arcs.length >= 2) return 0;
  if (s.endY && P.year - s.endY < 8) return 0;
  let p = 0.015;
  if (P.member) p += 0.004;
  if (P.force || (P.men || 0) > 0) p += 0.005;
  if ((P.fame || 0) > 5000) p += 0.003;
  if (s.arcs.length) p *= 0.5;
  return p;
}
function pickTruth(P) {
  const l = TKEYS.filter(k => !TRUTH[k].need || TRUTH[k].need(P));
  return I().wpick(P, l, k => TRUTH[k].w);
}
function pickHandler(P, k) {
  const T = TRUTH[k]; if (!T.pool) return null;
  const i = I(), mine = P.member && P.member.fid;
  const l = (G.FACTIONS || []).filter(f => T.pool(f) && f.id !== mine && i.factionAlive(P, f.id));
  return l.length ? i.wpick(P, l, f => (f.prestige || 1)) : null;
}
// 옛 얼굴: 요 몇 해 사귄 사람(가족·스승·이미 숨은 사정이 드러난 사람은 빼고)
function oldCands(P) {
  return (P.bonds || []).filter(b => alive(b) && !b.family && !b.captive && !b.intr && !b.beast && b.since != null && P.year - b.since <= 4 && P.year - b.since >= 1
    && (b.rels || []).some(r => PEERISH.includes(r)) && !(b.rels || []).some(r => ['스승', '사부', '아버지', '어머니', '형제자매', '자식', '원수'].includes(r))
    && !(b.secret && b.secret.shown) && (b.age || 30) >= 15);
}
function coverOk(P, c) {
  if (c === 'disc') return P.realm >= 3 && P.age >= 26;
  if (c === 'men') return !!(P.force || (P.men || 0) > 0 || P.wealth >= 60);
  if (c === 'love') return P.age <= 42 && !(P.spouse && alive(P.spouse));
  if (c === 'sect') return !!(P.member && !['객경', '속가'].includes(P.member.kind));
  return true;
}
INT.seed = function* (P, force) {
  const i = I(), s = S(P);
  let k = (force && force.k) || pickTruth(P);
  const a = { id: ++s.seq, k, y0: P.year, a0: P.age, st: 'clue', cl: 0, warm: 0, sus: 0, ev: [], fu: [], path: [], need: 1 + Math.floor(P.R() * 4) };
  a.fid = pickHandler(P, k); if (a.fid) a.fid = a.fid.id;
  if (TRUTH[k].pool && !a.fid && k !== 'survivor') { k = a.k = P.R() < 0.5 ? 'exsa' : 'noble'; }
  if (k === 'noble') a.royal = P.R() < 0.2;
  if (k === 'avenger') a.tgt = avengerWhy(P);
  if (k === 'assassin') { const foe = (P.bonds || []).filter(b => alive(b) && (b.rels || []).includes('원수')); a.client = foe.length ? pk(P, foe).name : null; }
  a.h = TRUTH[k].bad ? 10 + Math.floor(P.R() * 30) : 40 + Math.floor(P.R() * 30);
  // 옛 얼굴이냐 새 얼굴이냐
  const olds = force && force.n ? [force.n] : oldCands(P);
  let n;
  if (olds.length && (force && force.n || P.R() < 0.3)) {
    n = pk(P, olds); a.cover = 'old'; a.rel = (n.rels || []).find(r => PEERISH.includes(r)) || '벗'; a.h = Math.min(80, a.h + Math.round((n.bond || 0) / 5));
  } else {
    const covers = ['comp', 'savior', 'disc', 'men', 'love', 'sect'].filter(c => coverOk(P, c));
    const wt = { comp: 3, savior: 2, disc: 1.5, men: 1.5, love: 3, sect: 2 };
    a.cover = i.wpick(P, covers, c => wt[c] * (k === 'noble' && c === 'love' ? 2 : 1) * (k === 'assassin' && c === 'disc' ? 0.3 : 1));
    a.rel = COVER_REL[a.cover];
  }
  s.arcs.push(a); W_.seed++; tally(W_.truth, k); tally(W_.cover, a.cover);
  a.path.push(k, a.cover);
  if (a.cover === 'old') { n.intr = a.id; a.nid = n.id; cnt(P, 'old'); if (n.secret && !n.secret.shown) n.secret = null; romSet(P, n, a); return a; }
  return yield* approach(P, a);
};
function avengerWhy(P) {
  const dead = (P.bonds || []).filter(b => b.alive === false && b.died && (b.rels || []).some(r => ['원수', '습격자', '추격자', '맞수'].includes(r)));
  if (dead.length) { const d = pk(P, dead); return { who: d.name, t: `${P.year - d.died > 1 ? `${P.year - d.died}년 전` : '지난해'} 내 앞에서 쓰러진 ${d.name}`, rel: pk(P, ['아들', '딸', '막내', '제자', '조카']) }; }
  if (P.member) { const f = fac(P.member.fid); return { who: null, t: `${f ? f.n : '내 사문'}${f ? J(f.n, '이가').slice(-1) : '이'} 스무 해 전 쓸어버린 집안`, rel: '마지막 핏줄', sect: true }; }
  return { who: null, t: '언젠가 내 칼에 쓰러진 사람', rel: pk(P, ['아들', '딸']) };
}
function romSet(P, n, a) {
  if (!LIFE.ROM || !LIFE.ROM.setSecret || !(n.rels || []).some(r => ['마음에 둔 사람', '정인', '혼약', '배우자', '측실'].includes(r))) return;
  try { LIFE.ROM.setSecret(P, n, { k: a.k === 'noble' || a.k === 'survivor' || a.k === 'exsa' ? a.k : 'spy', t: truthLine(P, a, n) }); a.rom = 1; } catch (e) {}
}

// 다가오는 장면: 누가 왜 오는지 먼저
const ROLE_OF = { comp: ['떠돌이 낭인', '길동무'], savior: ['은인', '은인'], disc: ['제자 지망생', '제자'], men: ['떠돌이 무사', '수하'], love: ['마음에 둔 사람', '마음에 둔 사람'], sect: ['새로 든 사제', '사제'] };
function* approach(P, a) {
  const i = I(), sex = a.cover === 'love' ? (P.sex === 'f' ? 'm' : 'f') : (P.R() < 0.7 ? 'm' : 'f');
  const lo = a.k === 'assassin' || a.k === 'avenger' ? 0 : -1;
  const n = i.makeNpc(P, a.cover === 'sect' ? (sex === 'f' ? '사매' : '사제') : ROLE_OF[a.cover][1], [lo, 1], { martial: true, sex });
  if (a.cover === 'disc') n.age = 15 + Math.floor(P.R() * 6);
  n.t = pk(P, ['정', '중', '중']); n.hideK = a.k;
  const at = i.atText(P);
  const why = {
    comp: `${at} 객잔에서 ${J(n.name, '이가')} 내 탁자에 술병을 내려놓았다. 같은 길을 간다며 길동무를 하자고 한다. ${pk(P, ['"혼자 다니기엔 산길이 험하오."', '"노자는 반씩 냅시다."', '"내 칼도 쓸 만하오. 손해는 안 볼 거요."'])}`,
    savior: `${at} 외진 길에서 복면인 넷에게 둘러싸였다. 칼을 뽑기도 전에 ${J(n.name, '이가')} 나무 위에서 뛰어내렸다. 복면인들은 몇 합 만에 흩어졌다. 그가 웃었다. "${pk(P, ['지나가던 길이오.', '빚질 것 없소. 칼이 근질거렸을 뿐이오.', '이 길은 밤에 다니는 길이 아니오.'])}"`,
    disc: `${J(n.name, '이가')} 사흘째 문 앞에 꿇어앉아 있다. 제자로 받아 달라고 한다. ${pk(P, ['고향이 수해로 쓸려 갔다고 했다.', '내 이름을 듣고 천 리를 걸어왔다고 했다.', '부모가 없다고 했다. 무릎이 다 해져 있었다.'])}`,
    men: `${J(n.name, '이가')} 칼 한 자루만 들고 찾아왔다. 품삯만 주면 무엇이든 하겠다고 한다. ${pk(P, ['전에 있던 표국이 망했다고 했다.', '손바닥의 굳은살이 칼 쥔 세월을 말해 준다.', '말수가 적고 눈이 밝다.'])}`,
    love: `${at} 장터에서 ${J(n.name, '과와')} 세 번을 마주쳤다. 세 번째에는 그쪽이 먼저 웃었다. ${pk(P, ['"우연이 세 번이면 인연이라던데요."', '"또 뵙네요. 이 고을엔 무슨 일로 오셨어요?"', '찻값을 대신 내고 사라졌다. 다음 날 같은 찻집에 또 있었다.'])}`,
    sect: `사문에 ${J(n.name, '이가')} 새로 들었다. ${pk(P, ['다른 고을 속가에서 올려 보냈다고 했다.', '나이가 많아 늦게 든 제자라 했다.', '장로 한 분의 먼 친척이라 했다.'])} 첫날부터 내 곁을 따랐다.`,
  }[a.cover];
  const r = yield* ask(P, '다가온 사람', why, n, [
    { t: { comp: '길동무를 한다', savior: '은혜를 갚겠다며 곁에 둔다', disc: '제자로 받는다', men: '수하로 받는다', love: '마음을 연다', sect: '사형 노릇을 한다' }[a.cover], k: 'yes' },
    { t: '받되 지켜본다', h: '처음부터 마음 한쪽을 닫는다', k: 'watch' },
    { t: '거절한다', h: '이 인연은 여기서 끝난다', k: 'no', need: () => a.cover !== 'sect' },
  ]);
  if (r.k === 'no') {
    a.st = 'gone'; a.path.push('거절'); S(P).endY = P.year; tally(W_.reveal, '거절');
    say(P, `${J(n.name, '은는')} 순순히 물러갔다. 돌아서는 얼굴에 웃음기가 없었다.`, 'muted');
    if (TRUTH[a.k].bad && P.R() < 0.35) { S(P).endY = P.year - 6; S(P).retry = { k: a.k, y: P.year + 1 + Math.floor(P.R() * 2) }; } // 다른 얼굴로 다시 온다
    return a;
  }
  i.meet(P, n, a.rel); n.intr = a.id; a.nid = n.id; n.bond = Math.max(n.bond || 0, a.cover === 'savior' ? 25 : 12);
  if (a.cover === 'comp' || a.cover === 'savior') P.comp = n.id;
  if (r.k === 'watch') { a.sus += 1; a.h -= 5; a.path.push('경계'); say(P, `${J(n.name, '을를')} 곁에 두었다. 다만 등은 보이지 않기로 했다.`, 'muted'); }
  else say(P, `${J(n.name, '이가')} ${a.cover === 'disc' ? '세 번 절했다' : '고개를 숙였다'}. ${pk(P, ['그날부터 곁에 사람이 하나 늘었다.', '낯선 얼굴이 금세 익숙해졌다.'])}`, 'bond');
  if (S(P).retry && S(P).retry.k === a.k) { a.sus += 1; a.retry = 1; S(P).retry = null; }
  romSet(P, n, a);
  note(P, n, '처음 곁에 온 날');
  return a;
}
function note(P, n, t) { if (LIFE.RP && LIFE.RP.note) try { LIFE.RP.note(P, n, 'event', { t }); } catch (e) {} }

// ---------- 낌새 ----------
// 다 진실을 가리킨다. 오해할 진실(세가·생존자·사파 출신)의 낌새도 겉으로는 간자처럼 보이게 쓴다
const CLUES = [
  { k: 'story', t: '엇갈린 말', s: (P, n, a) => `${J(n.name, '이가')} 고향 이야기를 했다. 지난봄에는 ${J(pk(P, ['강남', '산동', '사천']), '이라')}더니 오늘은 ${J(pk(P, ['하북', '섬서', '호광']), '이라')} 한다. 내가 고개를 갸웃하자 ${J(n.name, '은는')} 웃으며 말을 돌렸다.`, ev: '엇갈린 고향 이야기' },
  { k: 'night', t: '빈 자리', s: (P, n, a) => `삼경에 깨어 보니 ${n.name}의 자리가 비어 있었다. 새벽녘에야 이슬에 젖은 신발로 돌아왔다. ${pk(P, ['"뒷간에 다녀왔소."', '"잠이 안 와 좀 걸었소."', '아무 말도 하지 않았다.'])}`, ev: '밤마다 비는 자리' },
  { k: 'letter', t: '타다 남은 서찰', s: (P, n, a) => `${J(n.name, '이가')} 화롯불에 서찰을 넣고 있었다. 내가 들어서자 부지깽이로 재를 헤집었다. 재 속에 ${markOf(P, a)}의 귀퉁이가 남아 있었다.`, ev: m => m, mark: 1 },
  { k: 'style', t: '다른 손버릇', s: (P, n, a) => `대련 중에 ${n.name}의 손이 한 번 엇나갔다. ${a.k === 'cult' ? '손끝에 검붉은 기운이 스쳤다가 사라졌다.' : a.k === 'gov' ? '관군 창술처럼 허리를 낮추는 버릇이 튀어나왔다.' : a.k === 'exsa' || a.k === 'assassin' ? '목을 노리는 짧은 수였다. 대련에서 쓰는 수가 아니었다.' : a.k === 'survivor' ? '처음 보는 가전 무공의 한 수였다. 지금은 아무도 쓰지 않는 수다.' : '우리 쪽 무공이 아니었다.'} ${J(n.name, '은는')} 얼른 칼을 거두었다.`, ev: '대련 때 튀어나온 낯선 수' },
  { k: 'eye', t: '머무는 눈길', s: (P, n, a) => a.k === 'noble' ? `${J(n.name, '이가')} 거친 밥을 먹다 젓가락을 멈췄다. 손이 너무 고왔다. 굳은살 하나 없는 손으로 칼을 쥐고 있었다.` : `요즘 ${n.name}의 눈이 자꾸 ${pk(P, [P.arts.length ? '내 비급함' : '내 돈궤', '내 서안의 장부', '내가 적어 둔 길 지도'])}에 머문다. 내가 보면 먼저 눈을 돌린다.`, ev: '자꾸 머무는 눈길' },
  { k: 'pigeon', t: '새벽 비둘기', s: (P, n, a) => `새벽 지붕에서 비둘기 한 마리가 날아올랐다. ${n.name}의 창 쪽이었다. 그 집에서 비둘기를 기른다는 말은 들어 본 적이 없다.`, ev: '새벽에 날아오른 전서구', bad: 1 },
  { k: 'ambush', t: '먼저 와 있던 매복', s: (P, n, a) => `이번 달에만 두 번, 내가 길을 바꾼 날마다 매복이 먼저 와 있었다. 바뀐 길을 안 사람은 손에 꼽는다. 그 가운데 ${J(n.name, '이가')} 있다.`, ev: '내가 길을 바꾼 날의 매복', bad: 1 },
  { k: 'stranger', t: '장터의 귓속말', s: (P, n, a) => a.k === 'noble' ? `장터에서 비단옷 입은 사내 둘이 ${n.name}의 생김새를 묻고 다녔다. ${J(n.name, '은는')} 그날 하루 방에서 나오지 않았다.` : a.k === 'exsa' ? `장터에서 얼굴에 칼자국 난 사내가 ${n.name}의 어깨를 쳤다. "오랜만이다, 형제." ${J(n.name, '이가')} 그 손을 뿌리쳤다.` : `장터 구석에서 ${J(n.name, '이가')} 낯선 사내와 귓속말을 나누었다. 돈주머니 하나가 오갔다. 나를 보자 사내는 사람들 틈으로 사라졌다.`, ev: '장터에서 본 낯선 사내' },
  { k: 'mark', t: '옷깃 속 표식', s: (P, n, a) => `${J(n.name, '이가')} 다쳐 상처를 싸매 줄 때였다. 옷깃 안쪽에 ${markOf(P, a)}${J(markOf(P, a), '이가').slice(-1)} 꿰매져 있었다. ${J(n.name, '은는')} 얼른 옷을 여몄다.`, ev: m => m, mark: 1 },
  { k: 'question', t: '지나친 물음', s: (P, n, a) => a.k === 'survivor' ? `${J(n.name, '이가')} ${facN(a)} 이야기만 나오면 귀를 세운다. 그 세력 고수들이 어디 묵는지, 몇 명이 다니는지 캐묻는다.` : `${J(n.name, '이가')} 지나가는 말처럼 물었다. ${pk(P, ['"사부님은 요즘 어디 계시오?"', '"사문의 비전은 몇 권이오?"', '"다음 표행은 언제 떠나오?"', '"그 돈은 어디 두시오?"'])} 묻는 눈이 너무 진지했다.`, ev: '지나치게 캐묻던 일' },
  { k: 'rite', t: '밤의 향', s: (P, n, a) => `${n.name}의 방에서 밤마다 향 냄새가 난다. 문틈으로 보니 이름 없는 위패 앞에 절하고 있었다. 내가 기척을 내자 위패를 품에 숨겼다.`, ev: '이름 없는 위패', soft: 1 },
  { k: 'drug', t: '약봉지', s: (P, n, a) => `${n.name}의 봇짐에서 약봉지 하나가 떨어졌다. 냄새가 달고 비렸다. ${J(n.name, '이가')} 얼른 주워 담았다. "속이 안 좋아 먹는 약이오."`, ev: '달고 비린 약봉지', kill: 1 },
];
function clueFor(P, a) {
  const used = new Set(a.used || []);
  const l = CLUES.filter(c => !used.has(c.k) && !(c.bad && !TRUTH[a.k].bad) && !(c.soft && !['survivor', 'avenger'].includes(a.k)) && !(c.kill && !['assassin', 'avenger', 'cult'].includes(a.k)) && !(a.k === 'grudge' && ['style', 'story', 'mark'].includes(c.k)));
  return l.length ? pk(P, l) : null;
}
function* clueBeat(P, a, n) {
  const c = clueFor(P, a); if (!c) { a.cl = a.need; return; }
  (a.used = a.used || []).push(c.k); a.cl++; cnt(P, 'clue'); cnt(P, 'clue_' + c.k);
  const ev = typeof c.ev === 'function' ? c.ev(markOf(P, a)) : c.ev;
  const canFace = a.sus >= 1 || a.cl >= 2;
  const r = yield* ask(P, c.t, c.s(P, n, a), n, [
    { t: '모른 척한다', h: '믿어 준다', k: 'pass' },
    { t: '몰래 뒤를 밟는다', h: '수읽기. 들키면 사이가 상한다', k: 'tail' },
    { t: '넌지시 떠본다', h: '언변', k: 'probe' },
    { t: '정면으로 따진다', h: '지금 털어놓게 한다', k: 'face', need: () => canFace },
  ]);
  if (r.k === 'pass') { if (TRUTH[a.k].bad) a.h += 4; a.path.push('묵인'); say(P, '못 본 것으로 했다. 그날 저녁 밥상은 여느 때와 같았다.', 'muted'); return; }
  if (r.k === 'tail') {
    if (ok(P, '수읽기', 50 + (a.wary ? 12 : 0))) { a.sus += 2; a.ev.push(ev); say(P, tailText(P, a, n), 'act'); a.path.push('미행'); }
    else { a.wary = 1; bump(n, -6); say(P, `골목 모퉁이에서 ${J(n.name, '이가')} 뒤를 돌아보았다. 눈이 마주쳤다. ${J(n.name, '은는')} 아무 말 없이 웃었다. 그 웃음이 오래 마음에 걸렸다.`, 'ng'); a.path.push('들킴'); }
    return;
  }
  if (r.k === 'probe') {
    if (ok(P, '언변', 50)) { a.sus += 1; a.ev.push(ev); say(P, `에둘러 물었다. ${J(n.name, '은는')} 막힘없이 대답했다. 너무 막힘이 없었다. 미리 지어 둔 말 같았다.`, 'muted'); }
    else say(P, `에둘러 물었지만 ${J(n.name, '은는')} 농담으로 받아넘겼다. 오히려 내가 무안해졌다.`, 'muted');
    return;
  }
  a.ev.push(ev); a.face = 1; a.path.push('추궁'); a.st = 'ready'; a.readyY = P.year;
  yield* reveal(P, a, n, 'face');
}
function tailText(P, a, n) {
  const m = markOf(P, a);
  if (a.k === 'noble') return `${J(n.name, '은는')} 성 밖 별채에서 비단옷 입은 노인을 만났다. 노인이 허리를 깊이 숙였다. 손에 ${J(m, '이가')} 들려 있었다.`;
  if (a.k === 'survivor') return `${J(n.name, '은는')} 버려진 사당에서 ${J(m, '을를')} 펼쳐 놓고 이름 하나하나를 손으로 짚었다. 입술이 떨렸다.`;
  if (a.k === 'exsa') return `${J(n.name, '은는')} 산자락 움막에서 옛 동료들과 마주 앉았다. 술잔은 들지 않았다. "그 일에서 발 뺐다고 몇 번을 말하나."`;
  if (a.k === 'avenger') return `${J(n.name, '은는')} 강가에서 ${J(m, '을를')} 꺼내 놓고 절했다. 위패의 이름이 눈에 들어왔다. ${a.tgt && a.tgt.who ? a.tgt.who : '처음 보는 이름'}.`;
  return `${J(n.name, '은는')} 버려진 물방앗간에서 복면 쓴 자에게 서찰을 건넸다. 서찰 끝에 ${J(m, '이가')} 찍혀 있었다. 나는 숨을 죽이고 물러났다.`;
}
// 정이 드는 날: 내가 어떻게 대하느냐가 그 사람 마음을 바꾼다
const WARM = [
  (P, n) => `${J(n.name, '이가')} 열병으로 쓰러졌다. 사흘 밤 곁을 지켰다. 나흘째 눈을 뜬 ${J(n.name, '이가')} 한참 나를 보았다. "…왜 이렇게까지 하시오."`,
  (P, n) => `길에서 산적 떼를 만나 둘이 등을 맞대고 싸웠다. 끝나고 보니 ${J(n.name, '이가')} 내 쪽으로 오는 칼을 두 번이나 대신 받았다. 왜 그랬는지 묻자 대답을 못 했다.`,
  (P, n) => `명절 밤, ${J(n.name, '이가')} 술에 취해 말했다. "나는 이런 밥상에 앉아 본 적이 없소. 식구들 틈에서 먹는 밥 말이오." 그러고는 울었다.`,
  (P, n) => `${J(n.name, '이가')} 내 생일을 어떻게 알았는지 국수 한 그릇을 내밀었다. "그냥… 그런 날이라기에."`,
  (P, n) => `비 오는 밤 처마 밑에서 ${J(n.name, '이가')} 물었다. "만약 내가 나쁜 놈이면 어쩌겠소?" 농담처럼 말했지만 눈은 웃지 않았다.`,
  (P, n) => `${J(n.name, '이가')} 내 상처를 싸매다 말고 손을 멈췄다. "이 흉터는 언제 생긴 거요?" 내 지난 이야기를 끝까지 들었다.`,
];
function* warmBeat(P, a, n) {
  a.warm++; cnt(P, 'warm');
  const t = pk(P, WARM)(P, n);
  const r = yield* ask(P, '곁에 선 날', t, n, [
    { t: '마음을 연다', h: '사이가 깊어진다', k: 'open' },
    { t: '웃어넘기고 선을 긋는다', h: '', k: 'line' },
  ]);
  if (r.k === 'open') { bump(n, 10); a.h += 12; say(P, `그날 ${n.name}에게 내 속을 조금 보였다. ${J(n.name, '은는')} 오래 말이 없었다.`, 'bond'); note(P, n, '속을 터놓은 밤'); }
  else { bump(n, 3); a.h += 3; say(P, '가볍게 웃어넘겼다. 그 사람도 따라 웃었다.', 'muted'); }
}

// ---------- 드러남 ----------
function truthLine(P, a, n) {
  const f = facN(a);
  switch (a.k) {
    case 'cult': return `${f}에서 보낸 간자였다. 내 곁에서 ${agJ(P, TRUTH.cult.ag)} 노렸다`;
    case 'rival': return `${f}에서 심은 밀정이었다. ${agJ(P, TRUTH.rival.ag)} 빼내려 했다`;
    case 'gov': return `${f}의 밀정이었다. ${agJ(P, TRUTH.gov.ag)} 캤다`;
    case 'sa': return `${f}의 끄나풀이었다. ${agJ(P, TRUTH.sa.ag)} 흘렸다`;
    case 'assassin': return `${f}에서 보낸 살수였다. ${a.client ? `의뢰인은 ${ESS(a.client)}` : '의뢰인은 이름을 대지 않았다'}`;
    case 'avenger': return `${a.tgt.t}의 ${ESS(a.tgt.rel)}. 복수하러 곁에 왔다`;
    case 'survivor': return `${f}${J(f, '이가').slice(-1)} 멸한 집안의 유일한 생존자였다. 원수를 찾고 있었다`;
    case 'noble': return a.royal ? '황실의 먼 핏줄이었다. 궁을 빠져나와 이름을 숨기고 살았다' : '이름난 세가의 자식이었다. 집을 나와 이름을 숨기고 살았다';
    case 'grudge': return `${a.why ? `「${a.why}」` : '그날'} 일을 잊지 않고 웃는 얼굴로 곁에 남아 있었다. ${fac(a.fid) ? `내 약점을 ${facN(a)}에 팔고 있었다` : '기회만 보고 있었다'}`;
    case 'exsa': return `${pk(P, ['녹림', '흑도', '살수 조직'])}에 몸담았던 사람이었다. 그 일에서 발을 빼고 숨어 살았다`;
  }
  return '숨긴 것이 있었다';
}
const SAD = [
  n => `"나도 당신 곁에서 ${n.since != null ? '몇 해를' : '한동안'} 살았소. 그 밥이 다 거짓은 아니었소."`,
  n => '"처음엔 일이었소. 언제부턴가 일이 아니게 됐소."',
  n => '"나한테도 고를 길이 있었다면 이 길은 안 골랐을 거요."',
  n => '"미안하다는 말은 안 하겠소. 그 말은 너무 싸니까."',
];
const HOSTAGE = ['늙은 어미', '어린 누이', '다섯 살 난 아들', '병든 아비'];
function* reveal(P, a, n, how) {
  const i = I(); a.st = 'done'; S(P).endY = P.year; cnt(P, 'reveal');
  const bad = TRUTH[a.k].bad, truth = truthLine(P, a, n), m = markOf(P, a);
  n.secret = { k: '정체', t: truth + '.', shown: P.year }; a.endY = P.year;
  if (a.rom && LIFE.ROM && LIFE.ROM.revealSecret) try { LIFE.ROM.revealSecret(P, n); } catch (e) {}
  i.know(P, n, 2);
  if (!bad) return yield* revealSoft(P, a, n, how);
  // 마음 따라 드러나는 길이 다르다
  let kind = how === 'face' ? (a.h >= 55 ? 'confess' : 'caught') : how === 'torn' ? 'torn' : a.h >= 60 ? 'confess' : 'caught';
  a.reveal = kind; tally(W_.reveal, kind); a.path.push(kind);
  if (a.k !== 'avenger' && a.k !== 'assassin' && P.R() < 0.3) a.hostage = pk(P, HOSTAGE);
  const evT = a.ev.length ? ` 그동안 모은 것이 한자리에 맞춰졌다. ${a.ev.slice(0, 3).map(x => '「' + x + '」').join(', ')}.` : '';
  const head = {
    caught: how === 'face' ? `${J(n.name, '을를')} 불러 앉히고 모아 둔 것을 하나씩 늘어놓았다.${evT} ${J(n.name, '은는')} 한참 말이 없다가 웃었다. "언제부터 알았소?"`
      : `밤에 ${J(n.name, '이가')} 나간 뒤를 밟았다. 성 밖 폐사에서 그가 ${facN(a)} 사람에게 무릎을 꿇는 것을 보았다. 손에는 ${J(m, '이가')} 들려 있었다.${evT}`,
    confess: `${J(n.name, '이가')} 먼저 찾아와 무릎을 꿇었다. ${a.ev.length ? '내가 무엇을 보았는지 알고 있었다. ' : ''}"말해야 할 것이 있소. ${a.k === 'grudge' ? `${a.why ? `「${a.why}」` : '그날'} 일을 한 번도 잊은 적이 없소. 웃으면서 기다렸소` : `나는 처음부터 ${a.k === 'avenger' ? '당신을 죽이러 온' : J(facN(a), '이가') + ' 보낸'} 사람이오`}. 그런데 더는 못 하겠소."`,
    torn: `${J(n.name, '이가')} 칼을 반쯤 뽑은 채 멈춰 있었다. 손이 떨렸다. "…피하시오. 오늘 밤 저들이 오오."`,
  }[kind];
  const line = ` ${J(n.name, '은는')} ${truth}. ${pk(P, SAD)(n)}${a.hostage ? ` 그러고는 덧붙였다. "${a.hostage}${J(a.hostage, '이가').slice(-1)} 저들 손에 있소."` : ''}`;
  note(P, n, '정체가 드러난 날');
  const ally = (n.rels || []).some(r => ['마음에 둔 사람', '정인', '혼약', '배우자', '측실', '동료', '벗', '의형제'].includes(r));
  const opts = [
    { t: '곁에 둔다', h: '지난 일은 묻는다', k: 'forgive' },
    { t: '거꾸로 쓴다', h: '지략. 이중첩자로 저쪽에 거짓을 흘린다', k: 'double', need: () => !!a.fid && a.k !== 'avenger' },
    { t: '설득해 돌려세운다', h: '언변. 저쪽과 끊고 내 사람이 되게 한다', k: 'turn', need: () => a.k !== 'avenger' },
    { t: '그날의 사정을 털어놓는다', h: '풍모. 원한을 풀 수도 있다', k: 'truth', need: () => a.k === 'avenger' },
    { t: '내쫓는다', h: '다시는 내 앞에 서지 말라 한다', k: 'exile' },
    { t: '벤다', h: '싸움', k: 'kill' },
    { t: '넘긴다', h: '관아나 무림맹에. 이름이 오른다', k: 'hand', need: () => a.k !== 'gov' },
    { t: '함께 달아난다', h: '저쪽이 둘을 쫓는다', k: 'flee', need: () => a.h >= 45 && ally },
    { t: '인질부터 구하러 간다', h: '싸움. 구하면 저쪽과 끊는다', k: 'rescue', need: () => !!a.hostage },
  ];
  const r = yield* ask(P, '드러난 정체', head + line, n, opts);
  tally(W_.pick, r.k); a.pick = r.k; a.path.push(r.k);
  yield* OUT[r.k](P, a, n);
  if ((n.bond || 0) >= 30 && ['exile', 'kill', 'hand'].includes(r.k)) i.gainTrait(P, '배신의 상처', `믿었던 ${J(n.name, '이가')} ${facN(a)}의 사람이었다.`);
}
const dropRel = (n, to) => { n.rels = (n.rels || []).filter(r => !PEERISH.includes(r)); if (to && !n.rels.includes(to)) n.rels.push(to); if (!n.rels.length) n.rels.push('아는 사람'); };
const fu = (P, a, k, y0, y1, o) => a.fu.push(Object.assign({ k, y: P.year + y0 + Math.floor(P.R() * (y1 - y0 + 1)) }, o || {}));
const powW = (P, fid, m) => { const w = P.world && P.world.F && P.world.F[fid]; if (w && w.pow) w.pow *= m; };
const OUT = {
  *forgive(P, a, n) {
    bump(n, 12); a.h += 20;
    say(P, `"지난 일은 지난 일이다." ${J(n.name, '은는')} 고개를 들지 못했다. 그날 밤 저쪽과 주고받던 표식을 내 앞에서 태웠다.`, 'ok');
    fu(P, a, 'punish', 1, 2);
  },
  *double(P, a, n) {
    if (ok(P, '지략', 52, a.h / 10)) { a.dbl = 0; bump(n, 6); say(P, `${J(n.name, '은는')} 그날부터 ${facN(a)}에 내가 써 준 말을 날랐다. 저쪽 눈이 거꾸로 내 눈이 되었다.`, 'ok'); fu(P, a, 'double', 1, 1); }
    else { say(P, `${J(n.name, '이가')} 고개를 끄덕였지만 눈이 흔들렸다. 사흘 뒤 그는 아무 말 없이 사라졌다.`, 'ng'); n.missing = true; dropRel(n, '옛 동료'); fu(P, a, 'remeet', 2, 6); }
  },
  *turn(P, a, n) {
    if (ok(P, '언변', 62 - a.h / 2, (n.bond || 0) / 10)) {
      bump(n, 15); a.h += 25; a.turned = 1; const f = fac(a.fid);
      say(P, `밤새 이야기했다. 새벽에 ${J(n.name, '이가')} 아는 것을 다 털어놓았다. ${f ? `${f.n}의 연락책 셋, 돈이 오가는 전장, 다음에 노릴 곳까지.` : ''} "이제 나는 갈 데가 없소. 당신 말고는."`, 'ok');
      if (f) { (P.knownBackers = P.knownBackers || []).includes(f.id) || P.knownBackers.push(f.id); I().repAdd(P, f.id, -10); powW(P, f.id, 0.98); }
      I().addFame(P, 60); fu(P, a, 'punish', 1, 3);
    } else { say(P, `${J(n.name, '은는')} 끝내 고개를 저었다. "돌아서면 저들이 내 식구를 가만두지 않소." 날이 밝자 그는 떠나고 없었다.`, 'ng'); n.missing = true; dropRel(n, '옛 동료'); fu(P, a, 'remeet', 2, 7); }
  },
  *truth(P, a, n) {
    if (ok(P, '풍모', 60, (n.bond || 0) / 8 + a.h / 10)) {
      bump(n, 10); a.h += 20; dropRel(n, '아는 사람');
      say(P, `그날의 일을 숨김없이 말했다. ${a.tgt.who ? `${a.tgt.who}${J(a.tgt.who, '이가').slice(-1)} 먼저 칼을 뽑았다는 것도` : '그때의 사정도'}, 내가 그 뒤로 어떻게 지냈는지도. ${J(n.name, '은는')} 위패를 끌어안고 오래 울었다. "…원수를 갚으러 왔는데, 갚을 사람이 없구려." 이튿날 그는 떠났다.`, 'ok');
      fu(P, a, 'remeet', 3, 8, { warm: 1 });
    } else { say(P, `말을 다 듣기도 전에 ${J(n.name, '이가')} 칼을 뽑았다. "변명은 저승에서 하시오!"`, 'ng'); yield* duel(P, a, n); }
  },
  *exile(P, a, n) {
    dropRel(n, '옛 동료'); n.missing = true; bump(n, -20); if (P.comp === n.id) P.comp = null;
    say(P, `"오늘부터 너를 모른다. 다시 내 앞에 서지 마라." ${J(n.name, '은는')} 문간에서 세 번 절하고 떠났다.`, 'muted');
    fu(P, a, 'remeet', 2, 8); if (a.fid && P.R() < 0.5) (P.threats = P.threats || []).push({ fid: a.fid, y: P.year + 1 + Math.floor(P.R() * 2), who: n.name });
  },
  *kill(P, a, n) { yield* duel(P, a, n); },
  *hand(P, a, n) {
    const i = I(); dropRel(n, '원수'); n.missing = true; n.jailed = true; if (P.comp === n.id) P.comp = null;
    i.addFame(P, 200); if (a.fid) { i.repAdd(P, a.fid, -15); powW(P, a.fid, 0.98); (P.threats = P.threats || []).push({ fid: a.fid, y: P.year + 1 + Math.floor(P.R() * 3), who: n.name }); }
    say(P, `${J(n.name, '을를')} ${a.k === 'cult' ? '무림맹' : '관아'}에 넘겼다. 끌려가며 ${J(n.name, '이가')} 한 번 돌아보았다. 사람들은 내 눈이 밝다고 했다.`, 'muted');
    epi(P, 'catch');
    fu(P, a, 'remeet', 4, 10, { jail: 1 });
  },
  *flee(P, a, n) {
    const i = I(); bump(n, 20); a.h += 20; a.fled = 1;
    say(P, `그날 밤 짐을 꾸렸다. 둘이 성문이 닫히기 전에 빠져나왔다. 뒤를 돌아보니 ${facN(a)}의 횃불이 고을 쪽에서 흔들렸다.`, 'big');
    i.moveTo(P, i.nearPlace(P, 200)); if (a.fid) i.repAdd(P, a.fid, -20);
    fu(P, a, 'pursuit', 0, 1, { n: 2 });
  },
  *rescue(P, a, n) {
    const i = I(), f = fac(a.fid), g = i.makeNpc(P, `${f ? f.n : '그쪽'}의 인질 감시자`, [0, 1], { martial: true }); g.men = 3 + Math.floor(P.R() * 6); if (f) { g.org = f.n; g.fid = f.id; g.t = f.t; }
    say(P, `${J(n.name, '이가')} 그린 약도를 따라 ${a.hostage}${J(a.hostage, '이가').slice(-1)} 갇힌 곳을 찾아갔다.`, 'act');
    const r = yield* i.fightAsk(P, g, '인질 구출', { lethal: true }); if (!P.alive) return;
    if (r && r.win) { bump(n, 30); a.h = 100; a.turned = 1; dropRel(n, '의형제'); say(P, `${J(a.hostage, '을를')} 안고 나온 ${J(n.name, '이가')} 땅에 이마를 찧었다. "이 목숨은 이제 당신 것이오." 그날로 ${facN(a)}${J(facN(a), '과와').slice(-1)}의 끈은 끊겼다.`, 'big'); if (f) { i.repAdd(P, f.id, -15); powW(P, f.id, 0.98); } note(P, n, '인질을 함께 구한 날'); fu(P, a, 'punish', 2, 4); }
    else { say(P, `구하지 못했다. ${J(n.name, '은는')} 그날 밤 혼자 다시 갔다. 돌아오지 않았다.`, 'ng'); n.missing = true; dropRel(n); fu(P, a, 'fate', 1, 2, { dead: P.R() < 0.6 }); }
  },
};
function* duel(P, a, n) {
  const i = I(); dropRel(n, '원수'); if (P.comp === n.id) P.comp = null; n.hostile = true;
  const r = yield* i.fightAsk(P, n, '배신자와의 칼', { lethal: true, forced: true }); if (!P.alive) return;
  if (r && r.win) {
    n.alive = false; n.died = P.year; a.fate = 'dead';
    say(P, `${J(n.name, '이가')} 쓰러졌다. 품에서 ${J(markOf(P, a), '이가')} 굴러 나왔다. ${(n.bond || 0) > 20 ? '그 곁에 내가 준 물건도 있었다.' : ''}`, 'ng');
    if (a.fid) { I().repAdd(P, a.fid, -10); (P.threats = P.threats || []).push({ fid: a.fid, y: P.year + 1 + Math.floor(P.R() * 3), who: n.name }); }
    epi(P, 'catch');
    if (P.R() < 0.55) fu(P, a, 'kin', 4, 12);
  } else { n.missing = true; a.fate = 'fled'; say(P, `${J(n.name, '이가')} 피를 흘리며 담을 넘었다. 쫓지 못했다.`, 'ng'); fu(P, a, 'remeet', 2, 7, { foe: 1 }); }
}
function epi(P, k) {
  if (!LIFE.EP || !LIFE.EP.add) return; const c = S(P).c; c['ep_' + k] = (c['ep_' + k] || 0) + 1;
  if (k === 'catch' && c.ep_catch === 1 && P.R() < 0.5) LIFE.EP.add(P, { n: pk(P, ['밝은 눈', '간자 잡는 매', '철안']), from: '소문', why: '곁에 숨어든 간자를 가려냈다' }, { replace: false });
  if (k === 'double' && !c.epD) { c.epD = 1; LIFE.EP.add(P, { n: pk(P, ['반간객', '거꾸로 쓰는 손', '역간']), from: '소문', why: '적의 간자를 거꾸로 부렸다는 말이 돌았다' }, { replace: false }); }
}

// 숨긴 것뿐인 사람: 낌새는 간자 같았는데 아니었다
function* revealSoft(P, a, n, how) {
  const i = I(), mis = a.sus >= 2 || how === 'face';
  a.reveal = mis ? 'misread' : 'soft'; tally(W_.reveal, a.reveal); a.path.push(a.reveal);
  const pre = mis ? `모아 둔 낌새로 ${J(n.name, '을를')} 어느 세력의 간자라 여겼다. ${how === 'face' ? '불러 앉혀 따졌다. ' : ''}그런데 아니었다. ` : '';
  let head, opts;
  if (a.k === 'noble') {
    head = `${pre}${a.royal ? `${i.atText(P)}에 금의위 차림의 사내 여섯이 들이닥쳐 ${n.name} 앞에 무릎을 꿇었다.` : `${i.atText(P)}에 비단옷 입은 노집사와 호위 열이 찾아와 ${n.name} 앞에 엎드렸다.`} "${pk(P, ['이제 그만 돌아가셔야 합니다.', '어르신께서 위중하십니다.', '혼담이 정해졌습니다. 돌아가셔야 합니다.'])}" ${J(n.name, '은는')} ${truthLine(P, a, n)}.`;
    opts = [{ t: '돌려보낸다', h: '그 집안이 은혜를 기억한다', k: 'send' }, { t: '붙잡는다', h: '그 집안과 척을 진다', k: 'keep' }, { t: '함께 그 집에 간다', h: '풍모', k: 'visit' }];
  } else if (a.k === 'survivor') {
    head = `${pre}${J(n.name, '이가')} 위패를 꺼내 놓았다. "우리 집안은 ${facN(a)}의 손에 하룻밤에 끝났소. 살아남은 건 나 하나요. 원수를 찾아 이름을 바꾸고 다녔소." ${J(n.name, '이가')} 나를 보았다. "도와 달라고는 안 하겠소. 말리지만 마시오."`;
    opts = [{ t: '복수를 돕는다', h: `${facN(a)}${J(facN(a), '과와').slice(-1)} 척을 진다`, k: 'help' }, { t: '말린다', h: '언변', k: 'stop' }, { t: '제 길을 가게 둔다', h: '', k: 'let' }];
  } else {
    head = `${pre}${i.atText(P)}에 얼굴에 칼자국 난 사내 셋이 ${J(n.name, '을를')} 찾아왔다. ${J(n.name, '은는')} ${truthLine(P, a, n)}. 사내들이 문 앞에서 소리쳤다. "형제, 한 번만 더 같이 가자. 안 오면 네 지난 일을 이 고을에 다 풀겠다."`;
    opts = [{ t: '함께 맞선다', h: '싸움', k: 'stand' }, { t: '빚을 대신 갚아 끊어 준다', h: '돈', k: 'pay', need: P => P.wealth >= 20 }, { t: '관아에 넘긴다', h: '지난 죄를 묻는다', k: 'hand' }];
  }
  if (mis) { bump(n, -5); a.path.push('오해'); }
  note(P, n, '숨긴 것을 털어놓은 날');
  const r = yield* ask(P, mis ? '간자가 아니었다' : '숨겨 온 이름', head, n, opts);
  tally(W_.pick, r.k); a.pick = r.k; a.path.push(r.k);
  if (r.k === 'send') { P.wealth += 60; bump(n, 10); dropRel(n, '은인'); n.home = i.nearPlace(P, 200); say(P, `${J(n.name, '은는')} 가마에 오르며 말했다. "이 빚은 꼭 갚겠소." 얼마 뒤 사례 ${i.money(60)}이 왔다.`, 'ok'); fu(P, a, 'repay', 2, 6); }
  else if (r.k === 'keep') { bump(n, 20); const cl = (G.FACTIONS || []).find(f => f.lad === 'clan' && i.factionAlive(P, f.id)); if (cl) { a.fid = cl.id; i.repAdd(P, cl.id, -15); } say(P, `호위들을 돌려보냈다. ${J(n.name, '이가')} 내 소매를 잡았다. 그 집안은 이 일을 잊지 않을 것이다.`, 'muted'); fu(P, a, 'clan', 1, 3); }
  else if (r.k === 'visit') { if (ok(P, '풍모', 55)) { bump(n, 15); i.addFame(P, 300); say(P, `${J(n.name, '과와')} 함께 그 집 대문을 넘었다. 집안 어른이 나를 오래 보더니 상석을 내주었다. 그 뒤로 그 집안과 왕래가 생겼다.`, 'ok'); } else { bump(n, 5); say(P, '집안 어른은 나를 문간에서 돌려보냈다. 그래도 그 사람은 내 손을 놓지 않았다.', 'muted'); } }
  else if (r.k === 'help') { bump(n, 15); if (a.fid) i.repAdd(P, a.fid, -10); say(P, `${J(n.name, '과와')} 함께 ${facN(a)}의 일을 캐기 시작했다. 원수의 이름 셋이 나왔다.`, 'act'); fu(P, a, 'vendetta', 1, 2); }
  else if (r.k === 'stop') { if (ok(P, '언변', 58, (n.bond || 0) / 10)) { bump(n, 10); say(P, `${J(n.name, '은는')} 위패를 오래 보다가 품에 넣었다. "…살아남은 이유를 좀 더 찾아보겠소."`, 'ok'); } else { n.missing = true; dropRel(n, '벗'); say(P, `${J(n.name, '은는')} 대답 대신 짐을 쌌다. 혼자 원수를 찾아 떠났다.`, 'muted'); fu(P, a, 'fate', 2, 5, { dead: P.R() < 0.5, ven: 1 }); } }
  else if (r.k === 'let') { n.missing = true; say(P, `${J(n.name, '은는')} 새벽에 떠났다. 문간에 내가 준 옷을 개어 두고 갔다.`, 'muted'); fu(P, a, 'fate', 2, 6, { dead: P.R() < 0.5, ven: 1 }); }
  else if (r.k === 'stand') { const g = i.makeNpc(P, '옛 패거리 두목', [0, 1], { martial: true }); g.men = 3 + Math.floor(P.R() * 5); const x = yield* i.fightAsk(P, g, '옛 패거리', {}); if (!P.alive) return; if (x && x.win) { bump(n, 20); dropRel(n, '의형제'); say(P, `패거리가 흩어졌다. ${J(n.name, '이가')} 피 묻은 손으로 내 손을 잡았다. "이제야 발을 뺐소."`, 'ok'); note(P, n, '옛 패거리를 함께 쫓은 날'); } else { bump(n, 8); say(P, '둘 다 피를 흘리고 물러났다. 패거리는 다음을 기약했다.', 'ng'); fu(P, a, 'pursuit', 1, 2, { n: 1, gang: 1 }); } }
  else if (r.k === 'pay') { const c = Math.min(P.wealth, 20 + Math.floor(P.R() * 40)); P.wealth -= c; bump(n, 18); say(P, `${i.money(c)}을 내 옛 빚을 끊어 주었다. ${J(n.name, '은는')} 아무 말 못 했다.`, 'ok'); }
  else { dropRel(n, '원수'); n.missing = true; n.jailed = true; i.addFame(P, 80); say(P, `${J(n.name, '을를')} 관아에 넘겼다. 옛 죄가 다 드러났다. ${J(n.name, '은는')} 나를 보지 않았다.`, 'ng'); fu(P, a, 'remeet', 5, 10, { jail: 1 }); }
}

// ---------- 배신: 가장 아픈 때 ----------
// kind: seclude(폐관) / war(세력전) / contest(쟁탈) / plain. 돌려주는 값: { leak } 또는 { warn }
function* betray(P, a, n, kind, ctx) {
  const i = I();
  if (a.h >= 35) { cnt(P, 'torn'); a.path.push('망설임:' + kind); a.st = 'ready'; yield* reveal(P, a, n, 'torn'); return { warn: true }; }
  a.st = 'done'; S(P).endY = P.year; a.endY = P.year; a.reveal = 'betray'; tally(W_.reveal, 'betray'); a.path.push('배신:' + kind); cnt(P, 'betray'); cnt(P, 'betray_' + kind);
  const f = fac(a.fid), m = markOf(P, a), killer = a.k === 'assassin' || a.k === 'avenger';
  n.secret = { k: '정체', t: truthLine(P, a, n) + '.', shown: P.year }; if (a.rom && LIFE.ROM && LIFE.ROM.revealSecret) try { LIFE.ROM.revealSecret(P, n); } catch (e) {}
  dropRel(n, '원수'); n.hostile = true; if (P.comp === n.id) P.comp = null; bump(n, -60); note(P, n, '등을 찌른 날');
  let res = { leak: true };
  if (killer) {
    say(P, kind === 'seclude' ? `폐관 석 달째, 호법을 서던 ${J(n.name, '이가')} 밤에 석실 문을 열었다. 손에 칼이 들려 있었다. "${a.k === 'avenger' ? `${a.tgt.t}의 ${J(a.tgt.rel, '이다')}.` : '받은 값만큼은 해야겠소.'}"`
      : kind === 'war' || kind === 'contest' ? `${kind === 'war' ? '진이 맞부딪친 난전' : '쟁탈 판의 난전'} 한가운데서 등 뒤로 칼바람이 들어왔다. ${J(n.name, '이가')} 칼을 거두지 않고 말했다. "${a.k === 'avenger' ? `${J(a.tgt.t, '을를')} 기억하시오?` : '이 판이면 아무도 누가 벤 줄 모를 거요.'}"`
      : `잠결에 서늘한 기운이 목에 닿았다. ${J(n.name, '이가')} 내 머리맡에 서 있었다. "${a.k === 'avenger' ? `${J(a.tgt.t, '을를')} 기억하시오?` : '사사로운 원한은 없소.'}"`, 'big');
    const r = yield* i.fightAsk(P, n, '머리맡의 칼', { lethal: true, forced: true }); if (!P.alive) return res;
    if (r && r.win) { n.alive = false; n.died = P.year; a.fate = 'dead'; say(P, `${J(n.name, '이가')} 쓰러졌다. 그 품에서 ${J(m, '이가')} 나왔다. ${a.ev.length ? `「${a.ev[0]}」. 그때 이미 알았어야 했다.` : ''}`, 'ng'); if (P.R() < 0.5) fu(P, a, 'kin', 4, 12); }
    else { n.missing = true; a.fate = 'fled'; say(P, `${J(n.name, '은는')} 칼 한 번을 더 넣지 못하고 창으로 뛰어 사라졌다.`, 'ng'); fu(P, a, 'remeet', 2, 6, { foe: 1 }); }
    tally(W_.pick, '맞섬'); a.pick = 'fight'; a.path.push('맞섬');
    if (P.alive) i.gainTrait(P, '배신의 상처', `믿었던 ${J(n.name, '이가')} 등에 칼을 댔다.`);
    return res;
  }
  // 훔치고 흘리고 사라진다
  const loss = kind === 'seclude' ? `폐관 석 달째, 호법을 서던 ${J(n.name, '이가')} 들여보낸 죽에서 단내가 났다. 산공독이었다.` : kind === 'war' ? `결전 전날 밤 ${J(n.name, '이가')} 사라졌다. 이튿날 ${ctx && ctx.foe ? ctx.foe : '저쪽'}은 우리 길목과 숫자를 다 알고 기다렸다.` : kind === 'contest' ? `쟁탈 판 한가운데서 ${J(n.name, '이가')} 저쪽 깃발 아래로 걸어갔다. 우리 쪽 길과 숫자는 이미 다 넘어가 있었다.`
    : `아침에 ${n.name}의 방이 비어 있었다. ${pk(P, [P.arts.length ? '내 비급의 구결이 몇 장 베껴져 있었다.' : '내 돈궤가 비어 있었다.', '장부 한 권이 사라졌다.', '고을에 둔 내 사람들 이름이 적힌 명부가 없어졌다.'])}`;
  say(P, loss, 'big');
  if (kind === 'seclude') { if (ok(P, '정신력', 55)) say(P, '한 모금에 알아채고 기를 거꾸로 돌려 독을 밀어냈다. 석실 문을 열었을 때 그는 이미 없었다.', 'ng'); else { i.hurtMe(P, 2, { kind: '내상' }); P.qi = Math.max(0, (P.qi || 0) * 0.85); say(P, '독이 단전까지 스몄다. 폐관은 거기서 끝났다. 석 달 공부가 독에 녹았다.', 'ng'); } }
  if (kind === 'plain') P.wealth = Math.max(0, Math.round(P.wealth * (0.7 + P.R() * 0.15)));
  // 그가 묵던 방: 앞서 본 낌새가 여기서 맞춰진다
  const room = `그가 묵던 방을 뒤졌다. 마룻장 밑에서 ${J(m, '이가')} 찍힌 서찰 뭉치가 나왔다. ${a.ev.length ? `그동안 본 「${a.ev[a.ev.length - 1]}」, 그게 다 이것이었다.` : '날짜가 몇 해 전부터 이어져 있었다.'} ${J(n.name, '은는')} ${truthLine(P, a, n)}.`;
  const r = yield* ask(P, '빈 방', room, n, [
    { t: '당장 뒤를 쫓는다', h: '순발. 붙잡으면 칼로 묻는다', k: 'chase' },
    { t: `${f ? f.n : '그쪽'}의 다음 수를 막는다`, h: '지략. 흘러간 것을 무른다', k: 'mend' },
    { t: '이를 갈며 훗날을 기약한다', h: '언젠가 다시 만난다', k: 'wait' },
  ]);
  tally(W_.pick, r.k); a.pick = r.k; a.path.push(r.k);
  i.gainTrait(P, '배신의 상처', `믿었던 ${J(n.name, '이가')} 등을 찔렀다.`);
  if (r.k === 'chase') {
    if (ok(P, '순발', 52)) { say(P, `사흘 만에 나루에서 ${J(n.name, '을를')} 따라잡았다. ${J(n.name, '이가')} 칼을 뽑았다. "${pk(P, ['쫓아올 줄 알았소.', '당신은 늘 한 발 늦었지.', '이러지 않기를 바랐소.'])}"`, 'act'); yield* duel(P, a, n); }
    else { n.missing = true; say(P, '나루에서 마지막 배가 떠난 뒤였다. 강 건너에서 누군가 손을 흔들었다.', 'ng'); fu(P, a, 'remeet', 2, 7, { foe: 1 }); }
  } else if (r.k === 'mend') {
    if (ok(P, '지략', 55)) { res = { leak: false }; say(P, '흘러간 길과 이름을 모두 바꾸었다. 저쪽이 쥔 것은 하루아침에 낡은 종이가 되었다.', 'ok'); if (f) i.repAdd(P, f.id, -5); }
    else say(P, '바꿀 수 있는 것은 바꿨지만, 이미 넘어간 것은 돌아오지 않았다.', 'muted');
    n.missing = true; fu(P, a, 'remeet', 3, 8);
  } else { n.missing = true; fu(P, a, 'remeet', 2, 8, { foe: P.R() < 0.6 ? 1 : 0 }); }
  if (f) (P.threats = P.threats || []).push({ fid: f.id, y: P.year + 1 + Math.floor(P.R() * 2), who: n.name });
  return res;
}

// ---------- 뒷일 ----------
const FU = {
  // 부린 쪽이 돌아선 자를 치러 온다
  *punish(P, a, n) {
    if (!alive(n) || n.missing || n.captive) return;
    const i = I(), f = fac(a.fid); if (!f || !i.factionAlive(P, f.id)) return;
    const g = i.makeNpc(P, `${f.n}의 추살조장`, [0, 1], { martial: true }); g.men = 3 + Math.floor(P.R() * 6); g.org = f.n; g.fid = f.id; g.t = f.t;
    const r = yield* ask(P, '추살조', `${f.n}에서 사람이 왔다. 돌아선 ${J(n.name, '을를')} 데려가겠다 한다. "배신자는 우리 손으로 거둔다. 비켜서면 당신과는 셈이 없소."`, n, [
      { t: '막아선다', h: '싸움', k: 'fight' }, { t: '몰래 빼돌린다', h: '지략', k: 'hide' }, { t: '비켜선다', h: '그 사람의 일이다', k: 'step' }]);
    tally(W_.fu, 'punish_' + r.k); a.path.push('추살:' + r.k);
    if (r.k === 'fight') { const x = yield* i.fightAsk(P, g, '추살조', { lethal: true }); if (!P.alive) return; if (x && x.win) { bump(n, 20); i.repAdd(P, f.id, -10); say(P, `추살조가 물러갔다. ${J(n.name, '이가')} 내 등 뒤에서 말했다. "이제 정말 갈 데가 없구려. 당신 곁 말고는."`, 'ok'); note(P, n, '추살조를 함께 막은 날'); } else { n.alive = false; n.died = P.year; a.fate = 'dead'; say(P, `막지 못했다. ${J(n.name, '은는')} 끌려가지 않으려고 스스로 칼을 물었다.`, 'ng'); } }
    else if (r.k === 'hide') { if (ok(P, '지략', 52)) { bump(n, 12); n.home = i.nearPlace(P, 240); say(P, `${J(n.name, '을를')} 짐수레 밑에 숨겨 먼 고을로 보냈다. 몇 해 뒤 그곳에서 서찰이 왔다. "잘 살고 있소."`, 'ok'); } else { n.alive = false; n.died = P.year; a.fate = 'dead'; say(P, `빼돌리던 길목에서 들켰다. ${J(n.name, '은는')} 나를 먼저 도망치게 하고 남았다.`, 'ng'); } }
    else { n.alive = false; n.died = P.year; a.fate = 'dead'; bump(n, -30); say(P, `비켜섰다. ${J(n.name, '은는')} 나를 한 번 보고 따라갔다. 그 뒤 소식은 끊겼다.`, 'ng'); }
  },
  // 이중첩자 노릇: 해마다 한 번, 두세 해 뒤 들통 또는 세 겹의 속임
  *double(P, a, n) {
    if (!alive(n) || n.missing) return;
    const i = I(), f = fac(a.fid); a.dbl = (a.dbl || 0) + 1; tally(W_.fu, 'double');
    if (a.dbl <= 2 && P.R() < 0.7) {
      const g = 20 + Math.floor(P.R() * 50); P.wealth += g; S(P).edge = { fid: a.fid, y: P.year + 3 };
      say(P, `${J(n.name, '이가')} 흘린 거짓 소식에 ${f ? f.n : '저쪽'}의 ${pk(P, ['짐바리가 엉뚱한 길로 갔다', '매복이 빈 골짜기를 지켰다', '돈줄 하나가 끊겼다'])}. 그 틈에 ${i.money(g)}을 챙겼다.`, 'ok');
      if (a.dbl === 2) epi(P, 'double');
      fu(P, a, 'double', 1, 1); a.path.push('이중:' + a.dbl); return;
    }
    if (a.h < 45 && P.R() < 0.5) { a.path.push('삼중'); n.missing = true; dropRel(n, '원수'); P.wealth = Math.max(0, Math.round(P.wealth * 0.8)); say(P, `${J(n.name, '이가')} 사라졌다. 그가 흘린 거짓 소식 가운데 절반은 거꾸로 나를 속인 것이었다. 처음부터 두 쪽 모두에 줄을 대고 있었다.`, 'ng'); i.gainTrait(P, '배신의 상처', `${J(n.name, '이가')} 두 얼굴로 나를 속였다.`); fu(P, a, 'remeet', 3, 8, { foe: 1 }); return; }
    a.path.push('들통'); n.alive = false; n.died = P.year; a.fate = 'dead';
    say(P, `${f ? f.n : '저쪽'}도 끝내 눈치챘다. 강가에서 ${n.name}의 시신이 나왔다. 입에 ${J(markOf(P, a), '이가')} 물려 있었다.`, 'ng');
    if (P.R() < 0.5) fu(P, a, 'avenge', 0, 1);
  },
  // 이중첩자를 죽인 자에게 갚는다
  *avenge(P, a) {
    const i = I(), f = fac(a.fid); if (!f || !i.factionAlive(P, f.id)) return;
    const g = i.makeNpc(P, `${f.n}의 집법자`, [0, 1], { martial: true }); g.org = f.n; g.fid = f.id; g.t = f.t; const n = host(P, a);
    const r = yield* ask(P, '갚을 피', `${n ? n.name : '그 사람'}을 죽인 ${f.n}의 집법자가 ${i.atText(P)}에 묵는다는 말이 들렸다.`, g, [{ t: '찾아가 갚는다', h: '싸움', k: 'go' }, { t: '놓아 둔다', h: '', k: 'no' }]);
    tally(W_.fu, 'avenge_' + r.k); a.path.push('갚음:' + r.k);
    if (r.k === 'go') { const x = yield* i.fightAsk(P, g, '갚을 피', { lethal: true }); if (P.alive && x && x.win) { i.addFame(P, 150); say(P, `집법자를 베고 그 사람 무덤에 술 한 잔을 부었다.`, 'ok'); } }
    else say(P, '갚지 않았다. 해마다 그 강가를 지날 때면 걸음이 느려졌다.', 'muted');
  },
  // 몇 해 뒤 다시 만난다
  *remeet(P, a, n) {
    if (!n || n.alive === false) return;
    const i = I(); n.missing = false;
    const v = a.fuNow.jail ? 'jail' : a.fuNow.foe ? (P.R() < 0.75 ? 'foe' : 'fallen') : a.fuNow.warm || a.h >= 55 ? pk(P, ['rescue', 'rescue', 'redeemed', 'fallen']) : pk(P, ['foe', 'fallen', 'news', 'redeemed']);
    tally(W_.fu, 'remeet_' + v); a.path.push('재회:' + v); note(P, n, '다시 만난 날');
    const yrs = P.year - (a.endY || a.y0);
    if (v === 'rescue') {
      say(P, `${i.atText(P)}에서 칼 든 자들에게 몰렸을 때, 낯익은 그림자가 끼어들었다. ${J(n.name, '이가')} 칼을 거두며 말했다. "${yrs}년 전 그 밥값이오. 이제 셈은 끝났소." 그러고는 돌아섰다.`, 'big');
      bump(n, 20); if ((P.hurt || 0) > 0) P.hurt = Math.max(0, P.hurt - 1);
      const r = yield* ask(P, '셈을 끝낸 사람', `${J(n.name, '이가')} 멀어지고 있다.`, n, [{ t: '불러 세운다', h: '다시 곁에 둔다', k: 'call' }, { t: '말없이 보낸다', h: '', k: 'go' }]);
      if (r.k === 'call') { dropRel(n, '벗'); bump(n, 10); say(P, `${J(n.name, '이가')} 걸음을 멈췄다. 한참 뒤 돌아서서 웃었다. 그날 밤 둘이 오래 술을 마셨다.`, 'bond'); a.path.push('화해'); }
      else say(P, '이름을 부르지 않았다. 그 사람도 돌아보지 않았다.', 'muted');
      return;
    }
    if (v === 'foe') {
      const f = fac(a.fid); n.realm = Math.min(7, Math.max(n.realm || 0, P.realm) + (P.R() < 0.4 ? 1 : 0)); n.men = 4 + Math.floor(P.R() * 8); if (f) { n.org = f.n; n.fid = f.id; n.t = f.t; }
      say(P, `${i.atText(P)}에서 ${f ? f.n : '어느 무리'}의 무리를 이끄는 자가 앞을 막았다. ${ESS(n.name)}. ${yrs}년 사이 눈빛이 변해 있었다. "그날 당신이 나를 어떻게 했는지 잊지 않았소."`, 'big');
      const r = yield* i.fightAsk(P, n, '다시 만난 배신자', { lethal: true }); if (!P.alive) return;
      if (r && r.win) { n.alive = false; n.died = P.year; a.fate = 'dead'; say(P, `${J(n.name, '이가')} 무릎을 꿇었다. "…처음 만난 객잔 술은 맛있었소." 그 말이 마지막이었다.`, 'ng'); }
      else { n.missing = true; say(P, `${J(n.name, '은는')} 나를 베지 않았다. "이걸로 한 번 갚았소." 그렇게 떠났다.`, 'ng'); }
      return;
    }
    if (v === 'fallen') {
      const r = yield* ask(P, '길가의 옛 얼굴', `${i.atText(P)} 다리 밑에 거적을 쓴 사람이 있었다. ${ESS(n.name)}. 한쪽 팔이 없었다. ${a.fid ? `${facN(a)}에서 쓸모가 다해 버려졌다고 했다.` : '오래 떠돌았다고 했다.'}`, n, [
        { t: '데려와 거둔다', h: '', k: 'take' }, { t: '돈만 쥐여 준다', h: '', k: 'coin' }, { t: '지나친다', h: '', k: 'pass' }]);
      a.path.push('몰락:' + r.k);
      if (r.k === 'take') { dropRel(n, '식객'); bump(n, 25); n.home = P.place; say(P, `${J(n.name, '을를')} 집에 들였다. 남은 팔로 마당을 쓸었다. 가끔 먼 산을 보았다.`, 'bond'); }
      else if (r.k === 'coin') { P.wealth = Math.max(0, P.wealth - 5); bump(n, 5); say(P, `은자 몇 냥을 쥐여 주었다. ${J(n.name, '은는')} 고개를 숙인 채 받았다.`, 'muted'); }
      else { say(P, '못 본 척 지나쳤다. 등 뒤에서 그 사람이 내 이름을 부른 것 같았다.', 'muted'); }
      return;
    }
    if (v === 'jail') {
      const r = yield* ask(P, '옥문을 나온 사람', `${yrs}년 만에 ${J(n.name, '이가')} 옥에서 나왔다는 말이 들렸다. 며칠 뒤 그 사람이 내 집 대문 앞에 섰다. 수염이 하얗게 셌다.`, n, [
        { t: '들어오라 한다', h: '', k: 'in' }, { t: '문을 닫는다', h: '', k: 'shut' }]);
      n.jailed = false; a.path.push('출옥:' + r.k);
      if (r.k === 'in') { bump(n, 20); dropRel(n, '아는 사람'); say(P, `밥상을 차려 주었다. ${J(n.name, '은는')} 한 그릇을 다 비우고 말했다. "옥에서 매일 이 밥상을 생각했소. 원망하려고 그랬는데, 끝내는 그리워지더이다."`, 'bond'); }
      else { say(P, `문을 닫았다. 문 너머에서 오래 기척이 있다가 사라졌다.`, 'muted'); n.missing = true; }
      return;
    }
    if (v === 'redeemed') {
      say(P, `${i.atText(P)}의 의원 집에서 ${J(n.name, '을를')} 보았다. 이름을 바꾸고 가난한 사람들 상처를 꿰매며 산다고 했다. ${J(n.name, '이가')} 약 한 봉지를 내밀었다. "지난 일 값은 못 되오."`, 'bond');
      bump(n, 15); if (I().givePill) try { I().givePill(P, '하품'); } catch (e) {}
      return;
    }
    n.alive = false; n.died = P.year; a.fate = 'dead';
    say(P, `떠돌이 상인에게서 소식을 들었다. ${J(n.name, '이가')} ${pk(P, ['먼 변방에서 병으로 죽었다', `${facN(a)}의 일을 하다 죽었다`, '강을 건너다 물에 빠져 죽었다'])}고 한다. 마지막까지 내 이름은 입에 올리지 않았다고 했다.`, 'muted');
  },
  // 벤 자의 핏줄이 갚으러 온다
  *kin(P, a, n) {
    const i = I(), nm = n ? n.name : '그 사람';
    const k = i.makeNpc(P, `${nm}의 ${pk(P, ['동생', '아들', '제자'])}`, [0, 1], { martial: true });
    const r = yield* ask(P, '갚으러 온 핏줄', `${i.atText(P)}에서 젊은 무인이 길을 막았다. "${nm}${J(nm, '을를').slice(-1)} 기억하시오? 나는 그 사람의 ${k.role.split('의 ').pop()}이오." 눈이 ${nm}${J(nm, '과와').slice(-1)} 똑같았다.`, k, [
      { t: '칼을 받아 준다', h: '싸움', k: 'fight' }, { t: '그날의 일을 말해 준다', h: '언변. 그 사람이 무엇이었는지', k: 'talk' }, { t: '자리를 피한다', h: '', k: 'flee' }]);
    tally(W_.fu, 'kin_' + r.k); a.path.push('핏줄:' + r.k);
    i.meet(P, k, '원수');
    if (r.k === 'fight') { const x = yield* i.fightAsk(P, k, '갚으러 온 핏줄', {}); if (P.alive && x && x.win) say(P, `${J(k.name, '을를')} 베지 않고 칼만 쳐 냈다. "더 크면 다시 와라." 그가 이를 악물고 물러갔다.`, 'muted'); }
    else if (r.k === 'talk') { if (ok(P, '언변', 58)) { k.rels = ['아는 사람']; k.bond = 0; say(P, `${nm}${J(nm, '이가').slice(-1)} 누구의 사람이었고 무엇을 했는지 말해 주었다. ${J(k.name, '은는')} 한참 서 있다가 칼을 거두었다. "…형은 그런 말은 한 번도 안 했소."`, 'ok'); } else say(P, '말이 닿지 않았다. "변명이오." 그가 돌아섰다. 언젠가 또 올 것이다.', 'ng'); }
    else say(P, '자리를 피했다. 등 뒤에서 그가 외쳤다. "어디로 가든 찾아내겠소!"', 'muted');
  },
  // 함께 달아난 길의 추격
  *pursuit(P, a, n) {
    if (!alive(n)) return;
    const i = I(), f = fac(a.fid), g = i.makeNpc(P, a.fuNow.gang ? '옛 패거리 두목' : `${f ? f.n : '그쪽'}의 추격대장`, [0, 1], { martial: true }); g.men = 2 + Math.floor(P.R() * 5); if (f && !a.fuNow.gang) { g.org = f.n; g.fid = f.id; g.t = f.t; }
    say(P, `${i.atText(P)}까지 쫓아왔다. ${J(n.name, '이가')} 내 앞을 막아섰다. "이번엔 내가 앞에 서겠소."`, 'act');
    const r = yield* i.fightAsk(P, g, '쫓아온 자들', { lethal: true }); if (!P.alive) return; tally(W_.fu, 'pursuit_' + (r && r.win ? 'win' : 'lose')); a.path.push('추격:' + (r && r.win ? '승' : '패'));
    if (r && r.win) { bump(n, 10); note(P, n, '함께 추격대를 물리친 날'); if ((a.fuNow.n || 1) > 1 && P.R() < 0.5) fu(P, a, 'pursuit', 1, 2, { n: a.fuNow.n - 1 }); else { say(P, `추격이 끊겼다. ${J(n.name, '과와')} 낯선 고을에 짐을 풀었다. 이름을 바꿀 필요는 이제 없었다.`, 'bond'); a.path.push('정착'); } }
    else { if (P.R() < 0.5) { n.alive = false; n.died = P.year; a.fate = 'dead'; say(P, `${J(n.name, '이가')} 나를 밀쳐 내고 칼을 대신 받았다.`, 'ng'); } else { n.missing = true; n.jailed = true; say(P, `${J(n.name, '이가')} 끌려갔다. "찾으러 오지 마시오!" 마지막 말이었다.`, 'ng'); fu(P, a, 'remeet', 2, 6, { jail: 1 }); } }
  },
  // 생존자의 복수전
  *vendetta(P, a, n) {
    if (!alive(n)) return;
    const i = I(), f = fac(a.fid); if (!f || !i.factionAlive(P, f.id)) { say(P, `${n.name}의 원수 ${f ? f.n : ''}는 이미 무너진 뒤였다. ${J(n.name, '은는')} 허탈하게 웃었다.`, 'muted'); return; }
    const g = i.makeNpc(P, `${f.n}의 장로`, [0, 1], { martial: true, band: [Math.max(2, P.realm - 1), Math.min(7, P.realm + 1)] }); g.org = f.n; g.fid = f.id; g.t = f.t;
    say(P, `${J(n.name, '과와')} 함께 ${f.n}의 ${J(g.role.split('의 ').pop(), '을를')} 찾아갔다. 그날 밤 그 집안을 친 자다. ${J(g.name, '이가')} 위패를 보고 웃었다. "그 집 씨가 아직 남았더냐."`, 'big');
    const r = yield* i.fightAsk(P, g, '멸문의 원수', { lethal: true }); if (!P.alive) return; tally(W_.fu, 'vendetta_' + (r && r.win ? 'win' : 'lose')); a.path.push('복수전:' + (r && r.win ? '승' : '패'));
    if (r && r.win) { bump(n, 25); i.repAdd(P, f.id, -20); i.addFame(P, 400); dropRel(n, '의형제'); say(P, `${J(n.name, '이가')} 위패 앞에 원수의 칼을 놓고 절했다. "이제 이름을 돌려받겠소." 그날 처음으로 제 본래 성을 말해 주었다.`, 'big'); i.addAch(P, '원수를 갚다'); }
    else { bump(n, 10); say(P, '물러났다. 원수는 아직 살아 있다. 그래도 그 사람은 더는 혼자가 아니었다.', 'ng'); }
  },
  // 돌려보낸 세가·황실의 사례
  *repay(P, a, n) {
    const i = I(); tally(W_.fu, 'repay'); a.path.push('사례');
    if ((P.hurt || 0) >= 2 || P.jail) { P.hurt = Math.max(0, (P.hurt || 0) - 1); say(P, `${n ? n.name : '그 사람'}의 집안에서 이름난 의원을 보내왔다. "그때 받은 은혜요."`, 'ok'); return; }
    i.addFame(P, 200); P.wealth += 40; say(P, `${n ? n.name : '그 사람'}의 집안이 잔치에 나를 상객으로 불렀다. ${a.royal ? '궁에서 내려온 비단 한 필이 따라왔다.' : '그 자리에서 몇몇 세가 어른과 안면을 텄다.'}`, 'ok');
  },
  // 붙잡아 둔 세가 자제의 집안이 쳐들어온다
  *clan(P, a, n) {
    if (!alive(n)) return;
    const i = I(), g = i.makeNpc(P, '그 집안의 호위대장', [0, 1], { martial: true }); g.men = 5 + Math.floor(P.R() * 6);
    const r = yield* ask(P, '찾으러 온 집안', `${n.name}의 집안이 호위대를 보냈다. "데려가겠소. 막으면 칼로 하겠소."`, n, [{ t: '막는다', h: '싸움', k: 'f' }, { t: '그 사람에게 고르게 한다', h: '', k: 'c' }]);
    a.path.push('집안:' + r.k);
    if (r.k === 'f') { const x = yield* i.fightAsk(P, g, '찾으러 온 집안', {}); if (P.alive && x && x.win) { bump(n, 15); say(P, `호위대가 물러갔다. ${J(n.name, '은는')} 집안에 서찰을 보냈다. "찾지 마십시오."`, 'bond'); } }
    else if (P.R() < 0.5 + (n.bond || 0) / 200) { bump(n, 20); say(P, `${J(n.name, '은는')} 호위대장 앞에 섰다. "여기가 내 집이오." 호위대는 빈손으로 돌아갔다.`, 'bond'); }
    else { n.missing = true; dropRel(n, '아는 사람'); say(P, `${J(n.name, '은는')} 고개를 숙이고 가마에 올랐다. 돌아보지 않았다.`, 'muted'); }
  },
  // 홀로 떠난 사람의 끝
  *fate(P, a, n) {
    if (!n) return; a.path.push('끝:' + (a.fuNow.dead ? '죽음' : '삶'));
    if (a.fuNow.dead) { n.alive = false; n.died = P.year; a.fate = 'dead'; say(P, a.fuNow.ven ? `${J(n.name, '이가')} 혼자 원수를 찾아갔다가 돌아오지 못했다는 소식이 왔다. 위패 하나가 더 늘었다.` : `${J(n.name, '이가')} 끝내 돌아오지 못했다는 소식이 왔다.`, 'muted'); }
    else { n.missing = false; bump(n, 10); say(P, a.fuNow.ven ? `${J(n.name, '이가')} 원수의 목을 베었다는 소문이 들렸다. 몇 달 뒤 짧은 서찰이 왔다. "살아서 갚았소. 고맙소."` : `${J(n.name, '이가')} 살아 돌아왔다. 말은 없었지만 웃고 있었다.`, 'bond'); }
  },
};

// ---------- 한 해 ----------
function hostile(a) { return TRUTH[a.k].bad; }
function activeArc(P) { return S(P).arcs.find(a => a.st === 'clue' || a.st === 'ready') || null; }
INT.active = activeArc;
INT.year = function* (P) {
  wrap();
  if (!P.alive || P.age < 16 || P.captivity || P.jail) return;
  const s = S(P);
  // 뒷일 하나
  for (const a of s.arcs) {
    const f = a.fu.find(x => !x.done && x.y <= P.year); if (!f) continue;
    f.done = 1; a.fuNow = f; tally(W_.fu, f.k); cnt(P, 'fu_' + f.k);
    yield* FU[f.k](P, a, host(P, a)); a.fuNow = null; if (!P.alive) return; break;
  }
  const a = activeArc(P);
  if (a) { yield* step(P, a); return; }
  if (s.retry && s.retry.y <= P.year) { const k = s.retry.k; s.retry = null; if (P.R() < 0.7) { yield* INT.seed(P, { k }); return; } }
  if (P.closed) return;
  if (P.R() < seedP(P)) yield* INT.seed(P);
};
function* step(P, a) {
  const n = host(P, a);
  if (!n || n.alive === false) {
    // 숨긴 것을 안고 죽었다: 남긴 짐에서 드러난다(낌새가 하나라도 있었으면)
    a.st = 'done'; S(P).endY = P.year; a.path.push('죽음'); tally(W_.reveal, 'dead');
    if (n && a.cl >= 1) { n.secret = { k: '정체', t: truthLine(P, a, n) + '.', shown: P.year }; say(P, `${n.name}의 유품을 정리하다 옷 솔기 속에서 ${J(markOf(P, a), '을를')} 찾았다. ${a.ev.length ? `「${a.ev[0]}」. 그제야 맞춰졌다. ` : ''}${J(n.name, '은는')} ${truthLine(P, a, n)}. 끝내 내게는 아무것도 하지 않았다.`, 'big'); }
    return;
  }
  if (n.missing || n.captive) return;
  if (P.plan === '폐관' && P.closed) {
    if (hostile(a) && a.cl >= 1 && P.R() < 0.45) yield* betray(P, a, n, 'seclude');
    return;
  }
  if (P.closed) return;
  if (a.st === 'clue') {
    if (P.year === a.y0 || P.R() < 0.3) return; // 어떤 해는 조용하다
    if (a.cl >= a.need) { a.st = 'ready'; a.readyY = P.year; }
    else { if (a.warm < a.cl && P.R() < 0.5) yield* warmBeat(P, a, n); else yield* clueBeat(P, a, n); return; }
  }
  if (a.st === 'ready') {
    if (!hostile(a)) { if (P.R() < 0.7) yield* reveal(P, a, n, 'soft'); return; }
    if (a.h >= 60) { yield* reveal(P, a, n, 'confess'); return; }
    if (a.sus >= 3) { yield* reveal(P, a, n, 'caught'); return; }
    if (P.year - a.readyY >= 1 || P.R() < 0.4) yield* betray(P, a, n, 'plain');
  }
}
// 가장 아픈 때: 세력전·쟁탈에 그 사람이 곁에 있으면
INT.critical = function* (P, kind, ctx) {
  const a = activeArc(P); if (!a || !hostile(a) || a.cl < 1) return null;
  const n = host(P, a); if (!alive(n) || n.missing || n.captive) return null;
  if (P.R() >= (a.st === 'ready' ? 0.8 : 0.3)) return null;
  return yield* betray(P, a, n, kind, ctx);
};
// 세력전·쟁탈을 처음 부를 때 감싼다(다른 파일을 고치지 않는다)
let wrapped = false;
function wrap() {
  if (wrapped) return; wrapped = true;
  const W = LIFE.WAR;
  if (W && W.campaign) {
    const oc = W.campaign;
    W.campaign = function* (P, o) {
      const e = S(P).edge;
      if (e && e.y >= P.year && o && o.fid && o.fid === e.fid) { o.men = Math.round((o.men || 0) * 0.85); I().say(P, `이중첩자로 흘려 둔 거짓 소식에 ${(fac(o.fid) || {}).n || '저쪽'}의 무리가 둘로 갈라져 왔다.`, 'ok', P.month); cnt(P, 'edge'); }
      const b = yield* INT.critical(P, 'war', { foe: o && o.foe });
      if (!P.alive) return { win: false, outcome: '실패', lost: 0 };
      if (b && b.leak && o) o.men = Math.round((o.men || 0) * 1.2);
      return yield* oc.call(this, P, o);
    };
  }
  const B = LIFE.BEAST;
  if (B && B.contest) {
    const ob = B.contest;
    B.contest = function* (P, o) { const r = yield* ob.call(this, P, o); if (P.alive) yield* INT.critical(P, 'contest', {}); return r; };
  }
}
INT.wrap = wrap;

// ---------- 옛 줄 잇기 ----------
// life.js secretEvent: 예전 판의 「마교의 끄나풀」 사정은 털어놓기 대신 낌새부터 시작하는 이야기로 바꾼다
INT.adopt = function (P, n) {
  if (!n || n.intr || activeArc(P)) return false;
  const s = S(P), fid = pickHandler(P, 'cult');
  const a = { id: ++s.seq, k: fid ? 'cult' : 'exsa', fid: fid && fid.id, y0: P.year, a0: P.age, st: 'clue', cl: 0, warm: 0, sus: 0, ev: [], fu: [], path: ['adopt'], need: 1 + Math.floor(P.R() * 3), cover: 'old', rel: (n.rels || [])[0] };
  a.h = 30 + Math.round((n.bond || 0) / 3);
  s.arcs.push(a); n.intr = a.id; a.nid = n.id; n.secret = null; tally(W_.truth, a.k); tally(W_.cover, 'old'); W_.seed++;
  return true;
};
// 「음모」 실(data/eventbook.js EVENT_THREADS): 배후에 이름을 붙이고, 내 곁의 간자와 잇는다
INT.plot = function (P, th, ok2, txt) {
  const i = I();
  if (!th.fid) { const a = activeArc(P); const f = a && a.fid && hostile(a) ? fac(a.fid) : pickHandler(P, pk(P, ['cult', 'sa', 'rival', 'gov'].filter(k => !TRUTH[k].need || TRUTH[k].need(P)))); th.fid = f ? f.id : null; th.arc = a && a.fid === th.fid ? a.id : null; }
  const f = fac(th.fid), fn = f ? f.n : '이름 없는 무리', m = f ? markOf(P, { k: 'cult', fid: f.id }) : '같은 문양';
  if (!ok2) return null;
  if (th.step === 0) return `「음모」의 실을 쫓았다. 고을 세 곳에서 같은 ${J(m, '을를')} 지닌 자들이 같은 날 움직였다. 돈은 한 전장에서 나왔다.`;
  if (th.step === 1) {
    const a = th.arc && S(P).arcs.find(x => x.id === th.arc);
    let t = `「음모」의 배후는 ${ESS(fn)}. 장부 끝에 그쪽 사람에게 소식을 대는 이름 몇이 적혀 있었다.`;
    if (a && a.st !== 'done' && a.st !== 'gone') { const n = host(P, a); if (n) { a.sus += 3; a.ev.push('음모 장부의 이름'); t += ` 그 가운데 낯익은 이름이 하나 있었다. ${n.name}.`; } }
    else if (!activeArc(P) && P.R() < 0.2) { const c = oldCands(P); if (c.length) { const n = pk(P, c); const s = S(P); const a2 = { id: ++s.seq, k: f && f.t === '관' ? 'gov' : f && f.t === '마' ? 'cult' : f && f.t === '사' ? 'sa' : 'rival', fid: th.fid, y0: P.year, a0: P.age, st: 'clue', cl: 1, warm: 0, sus: 2, ev: ['음모 장부의 이름'], fu: [], path: ['plot'], need: 2, cover: 'old', rel: (n.rels || [])[0], h: 20 + Math.round((n.bond || 0) / 4) }; if (!TRUTH[a2.k].pool(f || {})) a2.k = 'cult'; s.arcs.push(a2); n.intr = a2.id; a2.nid = n.id; W_.seed++; tally(W_.truth, a2.k); tally(W_.cover, 'plot'); t += ` 장부 귀퉁이에 ${n.name}의 이름과 닮은 글자가 있었다. 설마 싶었다.`; cnt(P, 'plotSeed'); } }
    return t;
  }
  if (th.step === 2) { if (f) { i.repAdd(P, f.id, -10); const w = P.world && P.world.F && P.world.F[f.id]; if (w && w.pow) w.pow *= 0.97; } return `「음모」를 꾸민 ${J(fn + '의 ' + pk(P, ['연락책', '전장 주인', '집사']), '과와')} 맞섰다. 장부는 불살랐다.`; }
  return null;
};
// 인연 창: 사이의 결과 드러나기 전의 낌새
INT.rows = function (P, n) {
  if (!n) return null; const out = [];
  const t = n.tie; if (t) { const b = []; if (t.은혜) b.push(`은혜 ${t.은혜}`); if (t.신뢰) b.push(`믿음 ${t.신뢰}`); if (t.원한) b.push(`앙금 ${t.원한}`); if (t.의심) b.push(`의심 ${t.의심}`); if (b.length) out.push(['사이의 결', b.join(' · ')]); }
  const a = n.intr && S(P).arcs.find(x => x.id === n.intr);
  if (a && a.st !== 'done' && a.st !== 'gone' && (a.ev.length || a.sus >= 1)) out.push(['낌새', a.ev.length ? a.ev.slice(-3).join(' · ') : '무언가 숨기는 것 같다']);
  return out.length ? out : null;
};
// ---------- 사건마다 달라지는 사이의 결(사용자 1번: 「이벤트 별 인연 체계의 변화」) ----------
// rapport.js noteEvent가 남긴 기억(helped·betray·gift·event)에 결을 하나 더 얹는다. 같은 도움도 은혜로 새기는 사람, 믿음으로 받는 사람,
// 빚진 것을 불편해하는 사람이 있다. 내가 등을 돌린 일은 앙금이나 의심으로 남는다. 결은 쌓이면 일이 된다:
//  은혜 2 → n.owe(빚을 꺼내는 길, rapport.js)  · 믿음 3 → 의심이 걷힌다  · 의심 2 → 나를 보는 눈이 달라진다(정 −5)
//  앙금 2 + 겉으로는 아직 웃는 사이 → 35%로 「원한을 숨긴 사람」 이야기가 시작된다(웃는 얼굴로 곁에 남아 기회를 본다)
const TIE_FAM = ['아버지', '어머니', '형제자매', '자식', '배우자', '스승', '사부', '가족', '손주'];
function tieShift(P, n, e, good) {
  if (!n || !e || !P.alive || n.alive === false || n.beast || (n.rels || []).some(r => TIE_FAM.includes(r))) return;
  const t = n.tie || (n.tie = {}), r = P.R(), k = e.k, add = (x, v) => { t[x] = (t[x] || 0) + v; return t[x]; };
  let x = null;
  if (k === 'helped') x = r < 0.55 ? '은혜' : r < 0.75 ? '신뢰' : r < 0.88 ? null : 'pride';
  else if (k === 'betray') x = r < 0.65 ? '원한' : r < 0.85 ? '의심' : null;
  else if (k === 'refused') x = r < 0.3 ? '원한' : r < 0.5 ? '의심' : null;
  else if (k === 'gift') x = r < 0.5 ? '신뢰' : null;
  else if (k === 'event') x = good === false ? (r < 0.2 ? '의심' : null) : good ? (r < 0.25 ? '신뢰' : r < 0.3 ? '은혜' : null) : null;
  if (!x) return; tally(W_.tie, x);
  const nm = n.name;
  if (x === 'pride') { bump(n, -3); if (P.R() < 0.3) say(P, `${J(nm, '은는')} 고맙다는 말을 끝내 하지 않았다. 남에게 빚지는 것을 못 견디는 사람이었다.`, 'muted'); return; }
  const v = add(x, 1);
  if (x === '은혜') { bump(n, 2); if (v === 2) { n.owe = (n.owe || 0) + 1; say(P, `${J(nm, '은는')} 내게 진 것을 손가락으로 꼽아 두는 사람이었다. "이건 꼭 갚겠소."`, 'bond'); } }
  if (x === '신뢰') { bump(n, 2); if (v >= 3 && t.의심) { t.의심 = 0; say(P, `${J(nm, '이가')} 나를 의심하던 눈을 거두었다.`, 'bond'); } }
  if (x === '의심') { if (v === 2) { bump(n, -5); say(P, `요즘 ${J(nm, '이가')} 나를 보는 눈이 달라졌다. 말끝마다 무언가를 재는 눈이다.`, 'muted'); } }
  if (x === '원한') { bump(n, -4); if ((v >= 2 || P.R() < 0.3) && !t.seeded && (n.bond || 0) > -10 && !n.intr && !activeArc(P) && P.age >= 17 && !n.family && P.R() < 0.35) { t.seeded = 1; grudgeSeed(P, n, e); } }
}
function grudgeSeed(P, n, e) {
  const s = S(P), f = pickHandler(P, 'grudge');
  const a = { id: ++s.seq, k: 'grudge', fid: f && f.id, y0: P.year, a0: P.age, st: 'clue', cl: 0, warm: 0, sus: 0, ev: [], fu: [], path: ['grudge', 'old'], need: 1 + Math.floor(P.R() * 3), cover: 'old', rel: (n.rels || [])[0], h: 15 + Math.floor(P.R() * 20), why: e && e.t };
  s.arcs.push(a); n.intr = a.id; a.nid = n.id; W_.seed++; tally(W_.truth, 'grudge'); tally(W_.cover, 'old'); cnt(P, 'grudgeSeed');
}
INT.tieShift = tieShift;
if (LIFE.RP && LIFE.RP.noteEvent) {
  const on = LIFE.RP.noteEvent;
  LIFE.RP.noteEvent = function (P, n, title, pick, good) { const e = on.apply(this, arguments); try { if (e && e.k === 'event') tieShift(P, n, e, good); } catch (x) {} return e; };
  const nt = LIFE.RP.note; // 도움·배신·뿌리침·선물 기억은 어디서 남든 결을 얹는다
  LIFE.RP.note = function (P, n, k, o) { const fresh = n && n.mem ? n.mem.length : 0; const e = nt.apply(this, arguments); try { if (e && ['helped', 'betray', 'refused', 'gift'].includes(k) && (!n.mem || n.mem.length > fresh)) tieShift(P, n, e); } catch (x) {} return e; };
}
INT.done = function (P) { // 생이 끝날 때 길을 센다
  const s = P.intr; W_.lives++; if (!s) return;
  for (const a of s.arcs) { W_.arcs++; tally(W_.paths, a.path.join('>')); }
};
})(typeof window !== 'undefined' ? window : globalThis);
