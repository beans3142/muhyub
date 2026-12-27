// 18단계 삶의 흐름(docs/phases/p18-flow.md). life.js가 LIFE.F의 함수를 연결 지점에서 부른다.
// 데이터: src/data/events/flowbook.js(FLOW_GATES 사건 문턱, FLOW_SYS 행사 문턱, CROSSROADS 갈림목, FLOWBOOK 뒷이야기)
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const F = LIFE.F = {};
const st = P => P.p18 || (P.p18 = { fired: {}, shown: 0, picks: {}, joins: 0, blocked: {}, realm: 0, realmY: 0, wander: 0, maims: null });
LIFE.flowStat = st;

// ---------- 1. 문턱 ----------
F.init = function (TPL) {
  for (const t of TPL) { const g = (G.FLOW_GATES || {})[t.id]; if (g && !(t.need && t.need.side)) t.need = Object.assign({}, t.need, { side: g }); }
};
const outlaw = P => !!P.flags.gongjeok || (I().stageOf(P.infamy) >= 2 && P.infamy > P.fame * 2);
F.outlaw = outlaw;
// 판에 박힌 행사(용봉지회·천하제일 비무·지역 대회·마교 습격)가 이 사람에게 와도 되는가
F.ok = function (P, key) {
  const g = (G.FLOW_SYS || {})[key]; if (!g) return true;
  let ok = true;
  if (g.side && !g.side.includes(I().sideOf(P))) ok = false;
  if (g.outlaw === false && outlaw(P)) ok = false;
  if (!ok) { const b = st(P).blocked; b[key] = (b[key] || 0) + 1; }
  return ok;
};
F.raidOk = function (P, kind) {
  if (kind === 'demon') return F.ok(P, '마교습격');
  if (kind === 'bandit' && I().ladOf && I().ladOf(P) === 'bandit') { const b = st(P).blocked; b.산적습격 = (b.산적습격 || 0) + 1; return false; }
  return true;
};
// 세력 딱지가 역할과 맞는가: 산적·녹림·흑도 졸개는 도적·뒷골목 세력만, 길에서 만난 떠돌이·노인은 딱지를 달지 않는다
F.orgFits = function (f, role) {
  role = role || '';
  if (/떠돌이|늙은|길에서|노인|지나가던|행인|술 취한|취객/.test(role)) return false;
  const rough = /산채|산적|녹림|수적|수로채|수채|마적|채주|흑도|졸개|왈패|건달|방회/.test(role);
  if (rough) return ['bandit', 'info'].includes(f.lad);
  if (['bandit', 'info'].includes(f.lad)) return /두목|졸개|무리|자객|살수|복면/.test(role);
  return true;
};
// 정마대전 같은 싸움에서 내 앞에 서는 적: 내 편의 반대쪽
F.foeRole = function (P) { const s = I().sideOf(P); return s === '마' ? ['정파 무사', '무림맹 고수', '정파의 검수'] : s === '사' || s === '암' ? ['무림맹 고수', '정파 무사', '마교 무사'] : ['마교 무사', '적의 고수', '적의 무사']; };

// ---------- 2. 갈림목 ----------
const MY_SIDE_T = { 정: '정파', 사: '사파', 마: '마도', 암: '암중', 관: '관부', 중: '중립' };
function maimNames() { return new Set(Object.values(I().MAIM_BY || {}).flat().filter(x => (x[1] || 0) >= 2).map(x => x[0])) /* 칼자국·찬 기운 같은 가벼운 흔적으로 「예전처럼 싸우지 못한다」 갈림목이 서지 않게(2026-12-16 정독: 대제자에 오른 해에 제자를 기르러 물러났다) */; }
function memberF(P) { const m = P.member; return m && !['객경', '속가'].includes(m.kind) ? I().facDef(m.fid) : null; }
function lover(P) { return P.bonds.find(b => b.alive && (b.rels.includes('배우자') || b.rels.includes('정인'))); }
// 처지가 바뀐 순간을 찾는다. [한 번만 서게 하는 열쇠, 자리 채움]을 돌려준다. 열쇠는 그 갈림목을 실제로 물었을 때만 표시한다
const fired = (P, k) => !!st(P).fired[k];
const TRIGGER = {
  expelled: P => { const id = P.flags.expelled; if (!id || P.member || fired(P, 'ex' + id)) return null; return ['ex' + id, { sect: (I().facDef(id) || {}).n || '사문' }]; },
  maimed: P => {
    /* 타고난 흠을 새로 다친 듯 알리지 않는다(2026-12-22 QA 10c: 타고난 절름발이가 열여섯에 「예전처럼 싸우지 못한다」). 갈림목을 처음 보는 해(열네 살)에 지닌 흠은 몸에 익은 것으로 본다 */
    const s0 = st(P); if (!s0.young) s0.young = P.traits.map(t => t.n);
    if (P.age < 16 || P.realm < 1) return null;
    if (fired(P, 'maimed')) return null;
    const names = maimNames(), n = P.traits.find(t => names.has(t.n) && !s0.young.includes(t.n)); if (!n) return null;
    st(P).maimName = n.n;
    return ['maimed', { maim: `「${n.n}」${n.d ? ' — ' + String(n.d).replace(/\.$/, '') : ''}` }];
  },
  firstChild: P => { if (P.kids < 1 || fired(P, 'child') || (LIFE.orgBound && LIFE.orgBound(P)) || P.age > 45 || P.age < 18) return null; const k = P.bonds.find(b => b.rels.includes('자식') && b.alive && (b.age || 0) <= 2); if (!k) return null; return ['child', { kid: I().J(`자식 ${k.name}`, '이가') }]; },
  plateau: P => { const s = st(P); if (P.realm !== s.realm) { s.realm = P.realm; s.realmY = P.year; } if (P.realm < 1 || P.age < 28 || P.year - s.realmY < 8 || fired(P, 'pl' + P.realm)) return null; return ['pl' + P.realm, { realm: I().REALMS[P.realm], years: LIFE.yearsWord(P.year - s.realmY) }]; },
  outlaw: P => (!outlaw(P) || fired(P, 'outlaw') || P.age < 18) ? null : ['outlaw', {}],
  unmasked: P => (!P.flags.unmasked || P.year - P.flags.unmasked > 2 || fired(P, 'um' + P.flags.unmasked)) ? null : ['um' + P.flags.unmasked, {}],
  masterDied: P => { const m = P.bonds.find(b => b.rels.includes('스승') && b.died != null && P.year - b.died <= 2 && !b.saga && !fired(P, 'ms' + b.id)); return !m || P.age < 14 ? null : ['ms' + m.id, { master: `스승 ${m.name}` }]; },
  loveAcross: P => {
    const n = lover(P), f = memberF(P); if (!n || !f || fired(P, 'love')) return null;
    if (I().hasTrait(P, '데릴사위')) return null;
    if (n.allyWed) return null; // 사문끼리 손잡은 징표로 맺은 짝은 「다른 편의 사람」이 아니다(원장 L-A362) // 처가에 들어가 사는 데릴사위에게 「둘이 강호를 떠난다」 갈림목을 같이 걸지 않는다(원장 L-A265)
    const nt = (n.t && n.t !== '중' ? n.t : null) || (n.fid && (I().facDef(n.fid) || {}).t) || (/정파|명문/.test(n.role || '') ? '정' : /마교/.test(n.role || '') ? '마' : null); if (!nt) return null;
    const me = f.t, cross = (me === '정' && ['사', '마'].includes(nt)) || (['사', '마'].includes(me) && nt === '정'); if (!cross) return null;
    st(P).loverT = nt; return ['love', { lover: n.name, loverSide: MY_SIDE_T[nt] || '다른 편' }];
  },
  wanderer: P => { const s = st(P); if (s.wanderY !== P.year) { s.wanderY = P.year; if (!P.member && !P.force && P.realm >= 1 && P.age >= 18 && P.age <= 35 && !(P.career && /생업/.test(P.plan))) s.wander++; else s.wander = 0; } return s.wander < 4 || fired(P, 'wander') ? null : ["wander", { years: LIFE.yearsWord(s.wander) }]; },
  sectDecade: P => { const f = memberF(P), m = P.member; return !f || f.lad !== 'sect' || P.year - m.since < 10 || P.age < 25 || P.age > 45 || fired(P, 'dec' + m.fid) ? null : ['dec' + m.fid, { sect: f.n, years: LIFE.yearsWord(P.year - m.since) }]; },
  // 부모를 여읜 해: 가업·고향·유품
  parentDied: P => { const p = P.bonds.find(b => (b.rels.includes('아버지') || b.rels.includes('어머니')) && b.died != null && P.year - b.died <= 1 && !fired(P, 'pd' + b.id)); if (!p || P.age < 16 || P.age > 50 || fired(P, 'pdAny') || (LIFE.AB && !LIFE.AB.roomEmpty(P, p))) return null; /* 남은 부모가 그 집에 살면 안방은 비지 않는다 */ st(P).parentId = p.id; return ['pdAny', { parentGa: I().J(`${p.rels.includes('아버지') ? '아버지' : '어머니'} ${p.name}`, '이가'), home: (G.PLACES2[p.home] || G.PLACES2[P.home] || {}).n || '고향' }]; }, /* 부모가 살던 집이다. 내가 옮겨 산 고을이 아니다(2026-12-16 1배 QA: 화산 아버지가 죽자 「성도의 집」) */
  // 처음 큰 대회에서 우승한 다음 해: 이름이 났을 때 무엇을 할 것인가
  firstWin: P => { const w = ['무림대회 우승', '용봉지회 우승', '천하제일 비무대회 우승'].find(a => P.ach.has(a)); if (!w || fired(P, 'win') || P.age < 16) return null; return ['win', { win: w.replace(/ 우승$/, '') }]; },
  driftDark: P => { const f = memberF(P); return !f || f.t !== '정' || P.align > -20 || fired(P, 'dark') ? null : ['dark', { sect: f.n }]; },
  driftLight: P => { const f = memberF(P); return !f || !['사', '마', '암'].includes(f.t) || P.align < 20 || fired(P, 'light') ? null : ['light', { sect: f.n, deed: deedLine(P) }]; },
};
const FX_P = { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 을: '을를', 를: '을를', 과: '과와', 와: '과와', 으로: '으로', 로: '으로' };
// 흑도에 몸담은 내가 실제로 한 궂은일 한 줄(src/engine/organizations/orgs.js가 「시키는 대로」를 고른 해에 적는다). 없으면 지어내지 않는다(원장 L-I137)
const DEED = [[/아낙과 아이/, '상단을 털던 날 수레 밑에 숨어 있던 아이의 눈이 아직도 떠오른다. '], [/약재/, '역병 도는 고을로 가던 약재 수레를 털던 날, 마부가 땅에 이마를 찧으며 빌던 소리가 아직 들린다. '], [/혼수/, '혼수 행렬을 털던 날, 늙은 부부가 딸의 비녀 하나만은 두고 가 달라고 빌었다. 나는 그 비녀까지 자루에 넣었다. '],
  [/은비녀/, '병든 신도가 마지막 은비녀를 내밀던 손이 떠오른다. 나는 그것을 받았다. '], [/밥을 판 엽전/, '제 밥을 판 엽전을 내밀던 아이의 떨리는 손이 떠오른다. 나는 그것을 받았다. '], [/장례/, '아들 장례 치를 돈을 내놓던 늙은 신도의 얼굴이 떠오른다. 나는 그 주머니를 받았다. ']];
const deedLine = P => { const d = P.flags.dirtyDeed; if (!d || P.year - d.y > 6) return ''; const m = DEED.find(([re]) => re.test(d.t || '')); return m ? m[1] : '시키는 대로 다 털어 온 날들이 떠오른다. '; };
const fillX = (s, v) => s.replace(/\{(\w+)\}(으로|로|이|가|은|는|을|를|과|와)?(?![가-힣])/g, (_, k, p) => { const w = v[k] != null ? String(v[k]) : k; return p ? I().J(w, FX_P[p]) : w; }).replace(/\{(\w+)\}/g, (_, k) => v[k] != null ? v[k] : k); // '{lover}는'도 받침에 맞춘다
const LIFE_MARK = new Set(['wanderer', 'sectDecade']);
// 해마다 1월: 선 갈림목 가운데 하나만 묻는다. 나머지는 다음 해에 다시 선다
F.year = function* (P) {
  if (P.age < 14 || P.captivity || P.lot) return;
  let pick = null;
  for (const x of G.CROSSROADS || []) { const fn = TRIGGER[x.when]; if (!fn || (LIFE_MARK.has(x.when) && !LIFE.DIR.markFree(P))) continue; /* 앞날을 묻는 갈림목은 삶의 마디 하나로 센다(src/engine/events/director.js) */ const r = fn(P); if (r && !pick) pick = [x, r]; }
  if (!pick || P.R() > 0.7) return;
  const [x, [key, v]] = pick; st(P).fired[key] = 1; if (LIFE_MARK.has(x.when)) LIFE.DIR.marked(P);
  yield* crossroad(P, x, v);
};
function* crossroad(P, x, v) {
  const { say, cond } = I();
  const chs = x.ch.filter(c => !c.need || (typeof c.need === 'function' ? c.need(P) : cond(P, c.need))); // need는 조건 글이나 함수(원장 L-A276)
  let text = fillX(x.s, v);
  if(x.when==='masterDied'){const other=P.bonds.find(n=>n.alive!==false&&n.rels.includes('스승')&&v.master!==`스승 ${n.name}`);if(other)text=text.replace('이제 누가 내 칼을 고쳐 줄 것인가.',`${other.name}에게 아직 배울 수 있어도, 떠난 이가 짚어 주던 자리는 그대로 비어 있었다.`).replace('이제 누가 내 주먹을 고쳐 줄 것인가.',`${other.name}에게 아직 배울 수 있어도, 떠난 이가 짚어 주던 자리는 그대로 비어 있었다.`);}
  // 22단계: 이미 혼인한 사람에게 '사위로 삼겠다'는 손님은 오지 않는다
  if (P.sex === 'f') text = text.replace(/사위로 삼겠다는/, '며느리로 들이겠다는'); // 여자 주인공에게 「사위」(2026-12-24 방소 기록)
  if (P.spouse && P.spouse.alive) text = text.replace(/, 사위로 삼겠다는 사람까지 온다\./, '까지 온다.').replace(/사람, 겨뤄 보자는 사람까지/, '사람과 겨뤄 보자는 사람까지');
  st(P).shown++;
  const ch = yield { ask: x.n, text, major: true, month: P.month, options: chs.map(c => [fillX(c.t, v), c.hint]) };
  const c = chs[Number.isInteger(ch) && chs[ch] ? ch : 0];
  say(P, text, 'path', P.month); say(P, `▸ ${fillX(c.t, v)}`, 'pick', P.month);
  say(P, fillX(c.out, v), 'path', P.month);
  st(P).picks[x.id + ':' + c.t] = (st(P).picks[x.id + ':' + c.t] || 0) + 1;
  P.events.push(`${P.age}세에 갈림길에서 「${fillX(c.t, v)}」 길을 골랐다`);
  P.curPick=fillX(c.t,v);
  P.fxWhy = `${I().J('「' + fillX(c.t, v) + '」', '을를')} 택해서`;
  yield* I().applyFx(P, c.fx, null, { n: x.n });
  P.fxWhy = null;
}
// ---------- 3. 갈림목 효과 ----------
const LADS_OK = ['sect', 'clan', 'bandit', 'demon', 'info', 'assassin', 'beggar', 'escort', 'guard', 'shadow'];
// 2026-12-08 아무 데나 고르지 않는다: 가려는 쪽에 아는 사람(정인·벗·옛 동문…)이 있으면 그 사람이 있는 곳으로, 그 사람의 소개로 간다. 없으면 가까운 곳의 문을 직접 두드린다
function seek(P, side, prefer) {
  if (P.force) return; // 내 세력을 이끄는 사람은 남의 문하에 객으로 들지 않는다
  const { facDef, say, check, hasTrait, join, guestRealm, ladderOf, pk } = I();
  const me = G.PLACES2[P.place];
  const pool = LIFE.nearOnly(P, G.FACTIONS.filter(f => LIFE.facDef && G.PLACES2[f.at] && (side === '표국' ? f.lad === 'escort' : f.t === side && LADS_OK.includes(f.lad) && f.lad !== 'escort') && !(P.member && P.member.fid === f.id) && (!P.world || (P.world.F[f.id] && P.world.F[f.id].alive)) && (!f.from || f.from[0] <= P.year) && (!f.entry || !f.entry.sex || f.entry.sex === P.sex)));
  if (!pool.length) { say(P, '문을 열어 줄 곳이 마땅치 않았다.', 'muted', P.month); return; }
  const near = pool.map(f => [f, me ? Math.hypot(G.PLACES2[f.at].x - me.x, G.PLACES2[f.at].y - me.y) : 0]).sort((a, b) => a[1] - b[1]).slice(0, 4);
  const knows = f => (P.bonds || []).filter(b => b.alive !== false && !b.apart && (b.fid === f.id || b.org === f.n) && !(b.rels || []).some(r => ['원수', '맞수'].includes(r))).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
  const viaPrefer = prefer && prefer.fid && pool.find(f => f.id === prefer.fid);
  const linked = viaPrefer ? [viaPrefer, prefer] : (() => { for (const f of pool) { const k = knows(f); if (k) return [f, k]; } return null; })();
  const f = linked ? linked[0] : pk(P, near)[0], via = linked ? linked[1] : null;
  // 정파는 낙인·악명을 본다. 문이 열렸다고 적은 뒤에 「열리지 않았다」가 오지 않게 먼저 가린다(2026-12-17 정독)
  const refused = side === '정' && (hasTrait(P, '낙인') || outlaw(P) || P.infamy > P.fame) && !check(P, '풍모', 60).ok;
  if (via) say(P, refused ? `${I().J(via.name, '이가')} 있는 ${I().J(f.n, '으로')} 갔다. ${I().J(via.name, '이가')} 말을 넣어 주었지만 산문은 열리지 않았다. 지난 일이 먼저 와 있었다.` : `${I().J(via.name, '이가')} 있는 ${I().J(f.n, '으로')} 갔다. ${via.name}의 말 한마디에 문이 열렸다.`, refused ? 'ng' : 'path', P.month);
  else say(P, `아는 얼굴 하나 없는 ${f.n}의 문 앞에 섰다.`, 'path', P.month);
  if (refused) { if (!via) say(P, `${f.n}의 산문은 열리지 않았다. 지난 일이 먼저 와 있었다.`, 'ng', P.month); return false; }
  const guest = ['sect', 'clan'].includes(f.lad) && P.realm >= guestRealm(f);
  st(P).joins++;
  if (guest) join(P, f.id, '객경으로 ', Math.min(3, ladderOf(f).length - 2), null, '객경');
  else join(P, f.id, '문을 두드려 ', 0);
}
function bestCareer(P) {
  const { baseOf } = I();
  const l = (G.CAREERS || []).filter(c => !['scholar', 'eunuch'].includes(c.id) && c.st);
  return l.sort((a, b) => (baseOf(P, b.st[0]) + baseOf(P, b.st[1])) - (baseOf(P, a.st[0]) + baseOf(P, a.st[1])))[0];
}
F.fx = function (P, e, npc, t) {
  const In = I(); let m;
  if ((m = e.match(/^plan:(.+)$/))) { if (LIFE.planSet) LIFE.planSet(P, m[1]); else P.plan = m[1]; return true; }
  if ((m = e.match(/^roam:(\d+)$/))) { P.flags.roamUntil = P.year + +m[1]; return true; }
  if (e === 'leave') { const mm = P.member; if (mm) { const f = In.facDef(mm.fid); const bound = !['속가', '고용', '객경'].includes(mm.kind) && ['sect', 'clan', 'demon', 'league', 'shadow', 'assassin'].includes(f.lad); /* 2026-12-08 매인 몸이 사문을 버리면 배신자로 남는다(join의 등짐과 같게) */ if (bound) { P.flags.apostate = { fid: f.id, y: P.year }; In.repAdd(P, f.id, -60); In.say(P, `${In.J(f.n, '을를')} 등졌다. 사문의 옷을 벗어 산문 앞에 개어 두고 내려왔다. 이제 ${f.n}에서는 나를 배신자라 부른다.`, 'ng'); } else In.say(P, `${In.J(f.n, '을를')} 떠났다.`, 'path'); P.member = null; P.flags.ronin = true; } return true; }
  if ((m = e.match(/^seek:(.+)$/))) { seek(P, m[1]); return true; }
  if (e === 'career:home') { if (!P.career) { const h = P.flags.homeCareer && (G.CAREERS || []).find(c => c.id === P.flags.homeCareer); if (h) In.setCareer(P, h.id, '가업을 이어 '); else { const c = bestCareer(P); if (c) In.setCareer(P, c.id, ''); } } return true; }
  if (e === 'career:auto') { if (!P.career) { const c = bestCareer(P); if (c) In.setCareer(P, c.id, ''); } return true; }
  if (e === 'parentHome') { const p = P.bonds.find(b => b.id === st(P).parentId), to = p && G.PLACES2[p.home] ? p.home : P.home; P.home = to; if (to && to !== P.place) (In.relocate || In.moveTo)(P, to); return true; } // 부모 집을 물려받으면 그 고을이 내 집이다
  if (e === 'home') { if (P.home && P.home !== P.place) (In.relocate || In.moveTo)(P, P.home); return true; } // 고향에 자리를 잡으면 아내와 아이도 함께 간다
  if (e === 'far') { In.moveTo(P, In.nearPlace(P, 300)); return true; }
  if ((m = e.match(/^infamy-(\d+)%$/))) { const k = 1 - +m[1] / 100; P.infamy *= k; P.infamyMax *= k; return true; }
  if (e === 'pupil') { const n = In.makeNpc(P, '제자', [-9, -9], { band: [0, 0], martial: false }); In.fleshOut(P, n); n.age = 10 + Math.floor(P.R() * 6); In.meet(P, n, '제자'); In.relHook(P, n, '제자'); n.bond = 20; In.say(P, `${I().J(n.name, '을를')} 제자로 들였다.`, 'bond'); return true; }
  if ((m = e.match(/^spouseBond([+-])(\d+)$/))) { const n = lover(P); if (n) n.bond += (m[1] === '-' ? -1 : 1) * +m[2]; return true; }
  if (e === 'loverGo') { const nt = st(P).loverT, lv = lover(P), old = P.member; const got = seek(P, nt === '정' ? '정' : nt === '마' ? '마' : '사', lv);
    /* 옷을 벗고 나왔는데 저쪽 문이 닫혔다고 옛 문에 그대로 남아 있었다(2026-12-17 정독: 그 달에 하오문 윗선에 아이를 알림) */
    if (got === false && old && P.member === old) { const f = In.facDef(old.fid), bound = !['속가', '고용', '객경'].includes(old.kind) && ['sect', 'clan', 'demon', 'league', 'shadow', 'assassin'].includes(f.lad); if (bound) { P.flags.apostate = { fid: f.id, y: P.year }; In.repAdd(P, f.id, -60); } P.member = null; P.flags.ronin = true; In.say(P, `돌아갈 ${f.n}의 문도 이미 등 뒤에서 닫혔다. 이제 어느 문에도 속하지 않는다.`, 'muted'); } const n = lover(P); if (n) n.bond += 20; return true; }
  if (e === 'loverLeave') { const n = lover(P); if (n) { n.rels = n.rels.filter(r => r !== '정인' && r !== '배우자').concat('아는 사람'); n.bond -= 30; if (P.spouse === n) P.spouse = null; } return true; }
  if (e === 'maimHeal') { const s = st(P), nm = s.maimName || [...maimNames()].find(x => P.traits.some(t => t.n === x)); if (nm && P.traits.some(t => t.n === nm)) { if (LIFE.MK) LIFE.MK.adapt(P, nm, `세 해를 버틴 끝에 「${nm}」의 몸으로 싸우는 법을 익혔다. 다친 자리가 더는 발목을 잡지 않는다.`); else In.loseTrait(P, nm, '세 해를 버틴 끝에 다친 자리가 더는 발목을 잡지 않았다.'); } return true; }
  return false;
};
})(typeof window !== 'undefined' ? window : globalThis);
