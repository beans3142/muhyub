// 자리와 소속의 층(2026-12-24 사용자: 「소속에 따른 이벤트 침범 방지 및 인연(파문당했는데 제자는 유지라던가)」,
// 「플레이어가 오를 수 있는 직책이나 그런 정보도 줘야」, 「세력별·직책별 이벤트도 추가」).
//  1. 자리에 앉는 데 드는 강함은 그 자리에 앉은 사람들의 강함(src/data/characters/seat_realms.js, docs/design/world/v2-org-charts.md 0절)에서 온다.
//     전에는 화산파 장로 자리가 일류로 열렸다. 같은 자리의 NPC는 초절정 초입~화경 초입이다. 이제 장로는 장로만큼 세야 앉는다.
//  2. 오를 수 있는 자리와 그 자리에 드는 것을 보여 준다(SEATS.ladder, SEATS.ladderHTML).
//  3. 사건이 내 자리와 몸담은 햇수를 본다(SEATS.tplOk): need.post(자리 묶음), need.rankMax, 신참의 일.
//  4. 소속을 잃으면(떠남·파문·배교) 그 소속 사람과의 사제·동문 관계를 정리한다(SEATS.watch). 멸문은 그대로 둔다.
//     전에는 파문에만 사형제 호칭을 「전 사형」으로 고쳤고, 떠나거나 배교하면 사형·스승이 그대로 남았다.
//     내가 맡던 제자는 어느 경우에도 그대로 「제자」였다(scripts/audits/audit_standing.cjs: 서른여섯 생에 쉰두 건).
(function () {
const G = typeof window !== "undefined" ? window : globalThis;
const I = () => LIFE._in, SR = () => G.SEAT_REALMS;
const S = LIFE.SEATS = {};

// ---------- 사다리의 칸마다 그 자리에 앉은 사람의 자리(seat_realms의 칸) ----------
// null: 배분·입문처럼 나이로 오르는 칸(경지 문턱은 LADDER_RULE). '!'가 붙은 칸은 앞 칸의 문턱을 물려받지 않는다(세가의 소가주)
const RUNG_SEAT = {
  sect: [null, null, null, null, 'captain', 'unit', 'officer', 'officer', 'elder', 'retired', 'retired', 'head'],
  clan: [null, null, 'member', 'captain', 'unit', 'officer', 'elder', '!unit', 'head'],
  league: [null, 'member', 'captain', 'unit', 'officer', 'officer', 'elder', 'elder', 'head'],
  demon: [null, 'bottom', 'member', 'captain', 'unit', 'officer', 'officer', 'guard', 'elder', 'second', 'head'],
  bandit: [null, 'bottom', 'captain', 'unit', 'officer', 'elder', 'second', 'head'],
  beggar: [null, null, 'bottom', 'member', 'captain', 'unit', 'officer', 'elder', 'head'],
  info: [null, 'bottom', 'captain', 'unit', 'officer', 'officer', 'elder', 'head'],
  assassin: [null, 'member', 'member', 'captain', 'unit', 'second', 'head'],
  shadow: [null, 'member', 'captain', 'officer', 'elder', 'second', 'head'],
  guard: [null, 'member', 'captain', 'unit', 'officer', 'elder', 'head'],
  escort: [null, 'member', 'captain', 'unit', 'officer', 'elder', 'head'],
  gang: [null, 'member', 'captain', 'unit', 'officer', 'second', 'head'],
};
S.RUNG_SEAT = RUNG_SEAT;
// seat_realms의 칸 가운데 그 층 표에 없는 것은 가까운 칸으로 본다(seat_realms의 band와 같은 대응)
const SEAT_ALT = { second: 'elder', hall: 'officer', guard: 'elder', retired: 'elder', bottom: 'member', elite: 'unit' };
const rowOf = (f, seat) => { const sr = SR(); if (!sr || !seat) return null; const tb = sr.T[sr.tierOf(f)]; if (!tb) return null; return tb[seat] || tb[SEAT_ALT[seat]] || null; };
const seatAt = (f, k) => { const l = RUNG_SEAT[f.lad]; const s = l && l[k]; return s ? String(s).replace('!', '') : null; };
// k번째 칸에 앉는 데 드는 경지 단계(범인 0 … 삼류 초입 3 … 현경 초입 21). 앞 칸보다 낮아지지 않는다. 없으면 null
S.needStep = function (f, k) {
  const l = RUNG_SEAT[f && f.lad]; if (!l) return null;
  let need = null;
  for (let j = 1; j <= k && j < l.length; j++) {
    const s = l[j]; if (!s) continue;
    const r = rowOf(f, String(s).replace('!', '')); if (!r) continue;
    if (String(s).startsWith('!')) { if (j === k) return r.lo; continue; }
    need = need == null ? r.lo : Math.max(need, r.lo);
  }
  return need;
};
S.stepOf = P => (P.realm || 0) * 3 + (P.stage || 0);
S.strongEnough = (P, f, k) => { const n = S.needStep(f, k); return n == null || S.stepOf(P) >= n; };
// seatNeed(life.js)가 쓰는 경지(0 범인 … 7 현경)
S.needRealm = (f, k) => { const n = S.needStep(f, k); return n == null ? null : Math.floor(n / 3); };

// ---------- 내 자리 ----------
// 자리는 열 칸으로 본다. 사건은 need.post로 이 칸을 고른다. 묶음 이름(low·mid·high·top)도 받는다.
//   novice 갓 든 말단(맨 아래 칸, 몸담은 지 두 해 안)   rank 평단원·평제자·교도·졸개
//   core 배분 위의 제자(내문·진산제자, 세가 직계 자제)   captain 조장·집사·소기 같은 첫 지휘
//   unit 대주·부당주·향주처럼 한 무리를 맡음             officer 당주·각주·단주·분타주·총관
//   elder 장로·호법·군사                                   retired 원로·태상장로(물러난 어른)
//   second 부수장, heir 세가의 소가주                      head 수장(장문인·가주·교주·채주…)
// 세가 방계·남의 집 무사·속가 제자·객경은 그 칸과 별도로 kind로 가린다(need.kind).
const POST_OF_SEAT = { bottom: 'rank', member: 'rank', captain: 'captain', unit: 'unit', officer: 'officer', hall: 'officer', branch: 'officer', elder: 'elder', guard: 'elder', retired: 'retired', second: 'second', head: 'head' };
const POST_GROUP = { low: ['novice', 'rank', 'core'], mid: ['captain', 'unit'], high: ['officer'], top: ['elder', 'retired', 'second', 'heir'], head: ['head'] };
const POST_ORDER = ['novice', 'rank', 'core', 'captain', 'unit', 'officer', 'elder', 'retired', 'second', 'heir', 'head'];
S.POSTS = POST_ORDER;
S.post = function (P) {
  const m = P.member; if (!m) return null;
  if (I().isHead(P)) return 'head';
  const f = I().facDef(m.fid); if (!f) return null;
  if (m.kind === '객경') return 'elder'; // 객경은 손님이지만 대접은 어른의 자리다
  const k = m.rank || 0, raw = (RUNG_SEAT[f.lad] || [])[k];
  if (raw === '!unit') return 'heir';
  let p = raw ? POST_OF_SEAT[raw] || 'rank' : null;
  if (!p) p = (f.lad === 'sect' && k >= 2) || (f.lad === 'clan' && k === 1) ? 'core' : 'rank';
  if (p === 'rank' && k === 0 && m.kind !== '속가' && S.served(P) <= 2 && P.age >= 12) return 'novice';
  return p;
};
S.postAtLeast = (P, p) => { const q = S.post(P); return !!q && POST_ORDER.indexOf(q) >= POST_ORDER.indexOf(p); };
const postIn = (P, want) => { const q = S.post(P); if (!q) return false; return [].concat(want).some(w => w === q || (POST_GROUP[w] || []).includes(q)); };
S.postIn = postIn;
// 몸담은 햇수. 그 집에서 난 사람(세가 자제·교도의 아이·관 집안)은 열네 살부터 센다
S.served = function (P) {
  const m = P.member; if (!m) return 0;
  const born = P.year - (P.age || 0), since = m.since || P.year, native = m.born || since <= born + 1;
  return Math.max(0, P.year - (native ? Math.max(since, born + 14) : since));
};
// 자리에 견준 내 강함. 그 자리 사람들의 아래 끝보다 한 경지 넘게 위면 over, 아래 끝에 못 미치면 under
S.gap = function (P) {
  const m = P.member; if (!m) return null; const f = I().facDef(m.fid); if (!f) return null;
  const r = rowOf(f, seatAt(f, m.rank || 0) || (f.lad === 'sect' ? (m.rank >= 2 ? 'gen2' : 'gen3') : 'member')); if (!r) return null;
  const me = S.stepOf(P); return me >= r.hi + 3 ? 'over' : me < r.lo ? 'under' : 'fit';
};
// 늦게 든 사람의 첫 자리. 산채·방회·마교·관·표국은 데려온 손과 나이를 보고 자리를 준다. 문파·세가는 배분으로 받으니 그대로다
S.joinRank = function (P, f) {
  if (!f || ['sect', 'clan', 'beggar'].includes(f.lad) || P.age < 18) return 0;
  const lad = I().ladderOf(f), rule = (LIFE.LADDER_RULE || {})[f.lad] || [], l = RUNG_SEAT[f.lad] || [];
  let k = 0;
  for (let j = 1; j < lad.length - 2; j++) {
    const s = String(l[j] || ''); if (!/^(bottom|member|captain|unit)$/.test(s)) break; // 새로 든 사람에게 당주 위 자리는 주지 않는다
    const need = S.needStep(f, j); if (need == null || S.stepOf(P) < need + (s === 'unit' ? 3 : 0)) break;
    if (rule[j] && P.age < rule[j][0]) break;
    k = j;
  }
  return k;
};

// ---------- 사건이 내 자리·나이·강함을 본다 ----------
// need.post(자리 칸이나 묶음), need.rankMax, need.servedMin·servedMax(몸담은 햇수), need.gap('over'·'fit'·'under'), need.kind(정식·직계·방계·고용·속가)
// 글로 알아보는 것: 갓 든 사람의 일, 말단의 벌·당번, 남의 집 손님 장면, 내 소속을 바깥 소문처럼 듣는 장면
// 나를 갓 든 사람으로 그리는 글만 본다. 「되풀이되는 신고식」을 지켜보는 고참, 「갓 들어온 아이들」을 맡는 조장은 고참의 일이다
const ROOKIE = /새로 든 자는|새로 든 자들에게 맹세|나도 그 줄이었다|첫 청부|첫 표적|첫 당직|들어온 지 보름|막 들어온 졸개들을|신입인 나|나는 신참/;
const CHORE = /벌로 .{0,8}(?:청소|당번|물을 긷|장작)|장작 당번|물 긷는 당번|부엌 당번|빨래 당번|아궁이 당번/;
const BASIC = /기초 수련을 마친 아이|첫 초식을 받는다|기초반|말뚝 위에 서|입문 시험|기초 시험/;
const HEAR = /말이 돈다|말이 돌지만|말이 돌았다|말을 들었다|소문이 돈다|소문을 들었다|들어 본 적|이라는 곳|라는 곳이|있다는 말|있다고들 한다/;
const ALIAS = { gaibang: ['개방', '거지 소식망'], haomun: ['하오문'], demon: ['마교', '천마신교'], league: ['무림맹'], salmun: ['무영살문'], jinyiwei: ['금의위'], dongchang: ['동창'] };
const scoped = n => !!(n.member || n.lad || n.fid || n.fcat || n.post || n.rankMin != null);
const txtOf = t => { if (t._txt == null) t._txt = `${t.n || ''} ${typeof t.s === 'string' ? t.s : ''}`; return t._txt; };
S.tplOk = function (P, t) {
  const n = t.need || {}, m = P.member;
  if (n.post) { if (!m || !postIn(P, n.post)) return false; }
  if (n.kind && (!m || ![].concat(n.kind).includes(m.kind))) return false;
  if (n.rankMax != null && m && (m.rank || 0) > n.rankMax) return false;
  if (n.servedMin != null && (!m || S.served(P) < n.servedMin)) return false;
  if (n.servedMax != null && m && S.served(P) > n.servedMax) return false;
  if (n.gap && (!m || ![].concat(n.gap).includes(S.gap(P)))) return false;
  const s = txtOf(t);
  if (m) {
    const p = S.post(P);
    // 갓 든 사람의 일은 말단으로 몇 해 안 된 사람에게만. 일부러 윗사람용으로 쓴 사건(rankMin·post)은 빼고
    if (n.rankMin == null && !n.post && ROOKIE.test(s) && (!['novice', 'rank'].includes(p) || S.served(P) > 5)) return false;
    // 벌 청소·당번은 아랫사람의 일이다. 직책에 오른 사람, 마흔 넘은 사람에게는 오지 않는다
    if (CHORE.test(s) && (!['novice', 'rank', 'core'].includes(p) || P.age >= 40)) return false;
    // 내 소속의 이름이 바깥 소문처럼 나오는 사건은 소속 사람에게 오지 않는다(개방 제자가 거지 소식망을 처음 듣는 꼴)
    if (!scoped(n) && HEAR.test(s)) { const f = I().facDef(m.fid), names = [f && f.n].concat(ALIAS[m.fid] || []).filter(Boolean);
      if (s.split(/[.?!」]/).some(x => HEAR.test(x) && names.some(w => x.includes(w)))) return false; }
  }
  // 남을 「윗사람」으로 모시는 갈림길은 장로·수장 자리에 앉은 사람에게 오지 않는다(2026-12-22 QA 04c: 장로 대협에게 「윗사람의 말이니 따른다」)
  if (m && S.postAtLeast(P, 'elder') && (t._boss != null ? t._boss : (t._boss = (t.ch || []).some(c => /윗사람의 말|윗선의 명|상관의 명/.test(c && c.t || ''))))) return false;
  // 입문·기초 단계의 일은 아직 기초에 있는 사람에게만(경지가 이류에 닿았거나 배분 위에 오른 사람은 지났다)
  if (BASIC.test(s) && !n.rankMin && (P.realm >= 2 || (m && (m.rank || 0) >= 2) || P.age >= 25)) return false;
  return true;
};

// ---------- 소속을 잃은 뒤의 사제·동문 ----------
const SIB = ['사형', '사저', '사제', '사매'];
S.watch = function (P) {
  const cur = P.member ? P.member.fid : null, st = P._seatSt || (P._seatSt = { fid: cur });
  if (st.fid && st.fid !== cur) settle(P, st.fid);
  st.fid = cur;
};
// 옛 사문 사람을 이야기가 다시 사형제·스승·제자로 부르면(연계 이야기의 등장인물 칸) 「전 사형」「옛 스승」으로 둔다. 같은 소속에 다시 들었으면 그대로다
const OLD = { 사형: '전 사형', 사저: '전 사저', 사제: '전 사제', 사매: '전 사매', 스승: '옛 스승', 제자: '옛 제자', '사문 어른': '옛 사문 어른' };
S.relFix = function (P, n, rel) {
  const o = OLD[rel]; if (!o || !n || !(n.rels || []).includes(o)) return rel;
  if (P.member && n.fid && P.member.fid === n.fid) return rel;
  return o;
};
function howLost(P, fid) {
  if (P.flags.expelled === fid) return 'expel';
  if (P.flags.apostate && P.flags.apostate.fid === fid) return 'apostate';
  const i = I();
  if (P.flags.sectFell === P.year || (i.factionAlive && !i.factionAlive(P, fid))) return 'fell';
  return 'left';
}
function settle(P, fid) {
  const i = I(), f = i.facDef(fid); if (!f) return;
  const how = howLost(P, fid); if (how === 'fell') return; // 문파가 무너졌으면 살아남은 사람끼리의 사제는 그대로다
  const stay = [], follow = [], masters = [];
  for (const n of P.bonds || []) {
    if (!n || n.family) continue; // 세상을 떠난 사람도 호칭은 고친다. 따라 나오는 것만 산 사람의 일이다
    if (n.fid !== fid && n.org !== f.n) continue;
    if (n.followed) continue;
    const rels = n.rels || (n.rels = []);
    n.rels = rels.map(r => SIB.includes(r) ? '전 ' + r : r === '사문 어른' ? '옛 사문 어른' : r);
    if (n.rels.includes('스승')) { n.rels = n.rels.filter(r => r !== '스승'); if (!n.rels.includes('옛 스승')) n.rels.push('옛 스승'); if (how === 'left' && n.alive !== false) masters.push(n); }
    if (n.rels.includes('제자')) {
      const hostile = n.cut && n.cut.m === 'hostile', trust = !n.cut || n.cut.m === 'trust';
      const go = n.alive !== false && !hostile && trust && (n.age || 0) >= 16 && (n.bond || 0) >= (how === 'left' ? 60 : 70) && P.R() < (how === 'left' ? 0.45 : 0.3);
      if (go) { n.followed = P.year; n.fid = null; n.org = null; follow.push(n); }
      else { n.rels = n.rels.filter(r => r !== '제자'); if (!n.rels.includes('옛 제자')) n.rels.push('옛 제자'); if (n.mst === 'me') n.mst = null; if (n.alive !== false) stay.push(n); }
    }
  }
  const J = i.J, say = i.say, nm = l => l.map(n => n.name).join(', ');
  if (masters.length) say(P, `${J(f.n, '을를')} 떠나는 날, ${nm(masters)}에게 마지막 절을 올렸다. 사문을 떠난 제자는 더는 그 문하가 아니다. 이제 옛 스승이다.`, 'muted');
  if (stay.length) say(P, how === 'left'
    ? `내가 맡던 ${J(nm(stay), '은는')} ${f.n}에 남았다. 사문은 그 아이들을 다른 어른 밑으로 돌렸다. 길에서 만나면 고개는 숙이겠지만 사부라고 부르지는 않을 것이다.`
    : `${J(nm(stay), '은는')} ${f.n}에 남았다. ${how === 'expel' ? '파문당한 자의 제자로 남을 수는 없었다.' : '사문을 등진 자의 제자로 남을 수는 없었다.'} 사문은 그 아이들을 다른 어른 밑으로 돌렸고, 내 이름은 그들의 사승 계보에서 지워졌다.`, 'ng');
  if (follow.length) {
    say(P, `${J(nm(follow), '은는')} ${f.n}의 이름을 버리고 나를 따라 나왔다. 사문은 ${follow.length > 1 ? '그들을' : '그를'} 명부에서 지웠다. 이제 ${follow.length > 1 ? '그들은' : '그는'} 어느 문파의 제자도 아닌, 내 제자다.`, 'big');
    P.events.push(`${P.age}세에 ${J(nm(follow), '이가')} 사문을 버리고 나를 따랐다`);
    if (i.repAdd) i.repAdd(P, fid, -10);
  }
}

// ---------- 오를 수 있는 자리 ----------
const RN = ['범인', '삼류', '이류', '일류', '절정', '초절정', '화경', '현경', '생사경'], SN = ['초입', '완숙', '극'];
const stepWord = x => x == null ? '' : `${RN[Math.floor(x / 3)]}${Math.floor(x / 3) ? ' ' + SN[x % 3] : ''}`;
const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'], ONES = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
const ageWord = a => { const t = Math.floor(a / 10), o = a % 10; if (a === 20 && !o) return '스무'; return `${TENS[t]}${ONES[o]}`; };
S.ageWord = ageWord;
S.ladder = function (P) {
  const m = P.member; if (!m) return null;
  const i = I(), f = i.facDef(m.fid); if (!f) return null;
  const lad = i.ladderOf(f), rule = (LIFE.LADDER_RULE || {})[f.lad] || [], top = lad.length - 1, now = m.rank || 0;
  const blood = m.kind === '직계' && P.origin && P.origin.f === m.fid, cult = f.lad === 'demon';
  const note = m.kind === '속가' ? '속가 제자는 사문의 자리에 오르지 않는다. 배움은 받되 산문의 일은 맡지 않는다.'
    : m.kind === '객경' ? '객경은 손님이다. 자리를 받지 않고, 필요할 때 칼을 빌려준다.'
    : cult ? '교의 자리는 햇수로 오르지 않는다. 공을 세우거나, 자리에 앉은 자에게 도전해 이겨야 한다. 이겨도 그 자리 사람들만큼 세지 않으면 앉히지 않는다.'
    : '자리는 나이와 강함이 닿고, 지금 자리에서 몇 해를 지내며 공과 안의 평판을 쌓아야 오른다. 이름이 크게 나면 윗선이 먼저 자리를 내민다.';
  const rows = lad.map((n, k) => {
    const seat = seatAt(f, k), r = rowOf(f, seat), need = S.needStep(f, k), age = (rule[k] || [])[0];
    let state = k < now ? 'past' : k === now ? 'now' : k === now + 1 ? 'next' : 'later', why = '';
    if (k > now) {
      if (['속가', '객경'].includes(m.kind)) { state = 'shut'; why = '오르지 않는 신분이다'; }
      else if (f.lad === 'clan' && !blood && k === 1) { state = 'shut'; why = '직계는 피로 정해진다. 오른다고 되는 자리가 아니다'; }
      else if (f.lad === 'clan' && !blood && k >= top - 1) { state = 'shut'; why = '그 집 성을 이은 직계만 앉는다'; }
      else if (f.lad === 'clan' && m.kind === '고용' && k >= top - 2) { state = 'shut'; why = '외성 무사는 총관까지다'; }
    }
    const needs = [];
    if (k > now && state !== 'shut') {
      if (age) needs.push(`${ageWord(age)} 살부터`);
      const nr = need != null ? need : (rule[k] ? rule[k][1] * 3 : null);
      if (nr) needs.push(`${stepWord(nr)}${S.stepOf(P) >= nr ? '(닿았다)' : ''}`);
      if (k === top) needs.push('계승으로만 앉는다');
    }
    return { k, n: String(n), state, why, needs, holders: r ? `${stepWord(r.lo)}~${stepWord(r.hi)}` : '' };
  });
  return { f, note, rows };
};
S.ladderHTML = function (P, esc) {
  const L = S.ladder(P); if (!L) return '';
  const mark = { past: '지나온 자리', now: '지금 자리', next: '다음 자리', later: '', shut: '닫힘' };
  const rows = L.rows.map(r => `<span>${esc(r.n)}${mark[r.state] ? `<small style="display:block;color:var(--ink3)">${mark[r.state]}</small>` : ''}</span><b style="${r.state === 'now' ? '' : r.state === 'shut' || r.state === 'past' ? 'color:var(--ink3);font-weight:400' : 'font-weight:400'}">${r.holders ? `앉은 사람들 ${esc(r.holders)}` : r.state === 'shut' ? '' : '배분과 나이로 오른다'}${r.needs.length ? `<small style="display:block;color:var(--ink3)">드는 것: ${esc(r.needs.join(' · '))}</small>` : ''}${r.why ? `<small style="display:block;color:var(--ink3)">${esc(r.why)}</small>` : ''}</b>`).join('');
  return `<div class="h5">오를 수 있는 자리</div><div class="mut" style="font-size:12.5px;margin-bottom:4px">${esc(L.note)}</div><div class="kv">${rows}</div>`;
};
})();
