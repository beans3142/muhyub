// 사마외도의 생태(2026-12-09 사용자: 「사마외도에 대해 좀 더 학습하고 적합한 이벤트와 생태 구축」, 「사파도 훈련·무사 지원은 있되 사람을 아끼지 않고 갈아 넣는 느낌」).
// 장르 공통 구조(docs/research/무협-클리셰-사전.md 9-0·9-3·9-4·9-6·13-6, 둘 이상 작품에서 되풀이되는 것만):
//  - 사파는 강자 밑에 잠시 모인 자유로운 무리다. 련(흑도맹·사파련·사도련)은 강한 련주가 있을 때만 서고 련주가 쓰러지면 흩어진다(src/engine/world.js spUnions).
//  - 돈은 아래에서 위로 흐른다(상납 피라미드). 졸개는 행인과 마을을, 두목은 졸개를, 채주는 두목을 빤다. 못 바치면 처단당한다.
//  - 오르는 길은 셋: 실적(털이·싸움), 뒷배(윗사람에게 줄을 섬), 배신(윗사람을 팔거나 꺾음). 배신한 자는 배신을 당한다.
//  - 사람을 아끼지 않는다: 굶는 유민·빚진 자·투항자를 받아 앞줄에 세우고, 단련은 둘이 들어가 하나가 나오는 식이다.
//  - 바깥 사람에게 사파는 통행세·보호비·고리대·인신매매·정보 장사의 얼굴로 온다. 매수·협박·거래가 통한다.
// 여기서는 해마다 1) 사파 소속이면 상납 장부를 셈하고(모자라면 「상납이 모자라다」), 2) 사파 칸(src '사파')을 하나 잡고,
// 3) 사파 바깥 사람에게는 사파와 마주치는 칸(src '흑도')을 잡고, 4) 련이 서거나 흩어진 소식을 전한다. 사건 글은 src/data/events/sapabook.js.
// 사건 글의 {fac}(내 세력) {boss}(바로 윗자리) {top}(우두머리 자리) {union}(지금의 사파 련) {rfac}(가까운 사파 세력) {rival}(다투는 사파 세력)은 onTpl에서 채운다.
(function () {
const LIFE = window.LIFE; if (!LIFE || !LIFE.D) return;
const D = LIFE.D, I = () => LIFE._in, G = window;
const R12 = P => 1 + Math.floor(P.R() * 12);
const SP = LIFE.SAPA = {};
const fdef = id => I().facDef(id);
const isUnionDef = f => !!f && f.cat === '연합' && f.t === '사';
const st = P => (P.sp = P.sp || { spent: 0, recruits: 0, squeeze: 0, soft: 0, betray: 0, owe: 0, wev: 0, paid: 0 });
// 사파 안의 사람: 사파 성향 산채·흑도 방회(산적·수적·하오문·흑점·련)에 든 사람. 오독문·소뢰음사 같은 사파 문파와 사마세가는 문파·세가의 일을 받는다
const SP_LADS = ['bandit', 'info', 'gang']; // 산채·수채, 하오문·흑점, 강소 방(cat '방')
function inSapa(P) { const m = P.member, f = m && fdef(m.fid); return !!f && f.t === '사' && SP_LADS.includes(f.lad) && m.kind !== '객경' && !P.captivity; }
SP.inSapa = inSapa;
const ladN = f => ((G.LADDER_OF ? G.LADDER_OF(f) : (G.LADDERS || {})[f.lad]) || []);
function unionDef(P) {
  const us = G.FACTIONS.filter(isUnionDef);
  if (P.world && P.world.F) return us.find(f => P.world.F[f.id] && P.world.F[f.id].alive) || null;
  const y = P.year; return us.find(f => (f.union && y >= f.union[0] && y <= f.union[1]) || (f.from && !f.revive && y >= f.from[0] && y <= (f.union ? f.union[1] : 9999))) || null;
}
SP.unionDef = unionDef;
const memberOfUnion = (P, u) => !!u && !!P.member && (P.member.fid === u.id || ((((G.ALLIANCE_MEMBERS || {})[u.id] || []).includes(P.member.fid) || (fdef(P.member.fid) || {}).cat === '방') && !(G.UNION_LEFT && G.UNION_LEFT(P, P.member.fid)))); // 강소 방은 그 시대의 련에 몫을 바친다. 련을 떠난 방(ver 2의 1535년 분열)은 뺀다
// 내 고을에서 힘을 쓰는 사파 세력(영역을 쥐었거나 근거지가 같은 지역)
function sapaNear(P) {
  const alive = id => I().factionAlive(P, id);
  const fs = G.FACTIONS.filter(f => f.t === '사' && SP_LADS.includes(f.lad) && !isUnionDef(f) && alive(f.id));
  const reg = P.region, home = f => (G.PLACES2[f.at] || {}).r;
  const own = P.world && P.world.owner ? f => Object.keys(P.world.owner).some(pid => P.world.owner[pid] === f.id && (G.PLACES2[pid] || {}).r === reg) : () => false;
  const near = fs.filter(f => home(f) === reg || own(f));
  // 이웃 지역: 지역 중심끼리 100 안쪽(호남-호북-광동, 하남-산서-섬서처럼 길이 닿는 곳). 내 지역이나 이웃 지역에 근거지·영역이 있으면 adj
  const ar = adjRegions(reg), inAdj = r => !!r && ar.has(r);
  const ownAdj = P.world && P.world.owner ? f => Object.keys(P.world.owner).some(pid => P.world.owner[pid] === f.id && inAdj((G.PLACES2[pid] || {}).r)) : () => false;
  const adj = fs.filter(f => inAdj(home(f)) || ownAdj(f));
  return { near, adj, all: fs };
}
let CEN = null;
function adjRegions(reg) {
  if (!CEN) { CEN = {}; const acc = {}; for (const k in G.PLACES2) { const q = G.PLACES2[k]; if (q.x == null || !q.r) continue; const a = acc[q.r] = acc[q.r] || [0, 0, 0]; a[0] += q.x; a[1] += q.y; a[2]++; } for (const r in acc) CEN[r] = [acc[r][0] / acc[r][2], acc[r][1] / acc[r][2]]; }
  const out = new Set([reg]), c = CEN[reg]; if (!c) return out;
  for (const r in CEN) if (Math.hypot(CEN[r][0] - c[0], CEN[r][1] - c[1]) <= 100) out.add(r);
  return out;
}
SP.sapaNear = sapaNear;
// 상납 장부: 자리가 오를수록 위로 바치는 몫도, 아래에서 올라오는 몫도 커진다. 아래에서 올라오는 몫이 늘 더 크다(그래서 다들 오르려 한다)
const DUE = r => Math.round(3 * Math.pow(1.9, r));
const INCOME = (r, n) => r >= n - 1 ? Math.round(DUE(r - 1) * 4) : r >= 2 ? Math.round(DUE(r) * (1.2 + 0.25 * r)) : 0;
function ledger(P) {
  const s = st(P), m = P.member, f = fdef(m.fid), lad = ladN(f), n = lad.length, r = m.rank || 0;
  if (P.age < 15 || r === 0) return null; // 졸개는 털어 온 것을 통째로 바친다. 따로 셈할 몫이 없다
  const top = r >= n - 1, due = top ? 0 : DUE(r), soft = s.soft > s.squeeze ? 0.6 : 1, inc = Math.round(INCOME(r, n) * soft * (0.8 + P.R() * 0.4));
  P.wealth += inc;
  const need = due + (s.owe || 0);
  const tell = s.logRank !== r + ':' + m.fid; s.logRank = r + ':' + m.fid; /* 같은 자리에서 해마다 같은 줄을 남기지 않는다. 자리가 바뀐 해와 밀린 몫을 턴 해만 적는다 */
  // 상납 날 마당에서 보이는 것(2026-12-14 사용자: 사파가 너무 착하다. 숫자 대신 말로, 수탈은 아래로 흐른다)
  // 정보 조직(하오문)은 몫을 반씩 나눌 뿐 방회식 매질·손가락·딸 상납 마당이 없다(원장 L-A431)
  const yard = f.lad === 'info' ? '' : [' 모자란다는 말을 꺼낸 앞사람은 손등에 칼집을 맞았다.', ' 두 번 밀린 졸개 하나는 새끼손가락을 두고 갔다.', ' 아래에서 걷어 온 집 하나는 돈 대신 딸을 내놓았다고 했다. 장부에는 딸 이름 대신 값이 적혔다.', ' 몫을 맞추느라 아래를 한 번 더 짰다. 걷힌 골목은 그 겨울 굴뚝 연기가 줄었다.'][Math.floor(P.R() * 4)];
  if (!need) { if (inc && tell) I().say(P, `상납 날. 아래에서 걷어 올린 돈이 내 궤짝으로 들어왔다. ${f.n}에서 내 위로 바칠 곳은 없다.${yard}`, 'muted'); return null; }
  if (P.wealth >= need) { P.wealth -= need; s.paid += need; const was = s.owe; s.owe = 0; if (tell || was) I().say(P, `상납 날. ${inc ? '아래에서 걷어 올린 돈을 받아 ' : ''}${lad[Math.min(n - 1, r + 1)]}에게 정해진 몫을 올렸다.${was ? ' 밀린 몫까지 털었다.' : ''}${yard}`, 'muted'); return null; }
  s.short = need; return need;
}
const J = (w, p) => I().J(w, p);
// 군소 방회(src/data/world/localbook.js 방회: 한 고을, 수십 명, 방주는 이류~일류)와 그 위의 강소 방. 군소 방회는 이웃 지역의 강소 방에, 없으면 련에 몫을 바친다
function gunsoOf(P, region) { const ls = LIFE.localsOf ? LIFE.localsOf(P, region || P.region) : []; return ls.find(L => L.alive && L.kind === '방회') || null; }
const bangHome = f => (G.PLACES2[f.at] || {}).r;
function overOf(P, L) {
  const ok = id => id && I().factionAlive(P, id) && (fdef(id) || {}).cat === '방';
  if (ok(L.over)) return fdef(L.over);
  const ar = adjRegions(L.region), c = G.PLACES2[L.at] || {};
  const bs = G.FACTIONS.filter(f => f.cat === '방' && !f.town && ar.has(bangHome(f)) && I().factionAlive(P, f.id)).map(f => [f, Math.hypot((G.PLACES2[f.at].x - c.x) || 0, (G.PLACES2[f.at].y - c.y) || 0)]).sort((a, b) => a[1] - b[1]);
  L.over = bs.length ? bs[0][0].id : null; return bs.length ? bs[0][0] : null;
}
SP.gunsoOf = gunsoOf; SP.overOf = overOf;
// 사건 글 채우기: 원문은 처음 볼 때 _spRaw에 담아 두고, 뽑힐 때마다 지금 처지로 다시 채운다
const TOK = /\{(fac|boss|top|union|rfac|rival|owe|gunso|over|by|chae|chaeju|turf)\}/;
function names(P) {
  const m = P.member, f = m && fdef(m.fid), lad = f ? ladN(f) : [], r = m ? m.rank || 0 : 0, u = unionDef(P), s = st(P);
  const near = sapaNear(P), other = near.all.filter(x => !m || x.id !== m.fid);
  const notMine = x => !m || x.id !== m.fid; // 「가까운 사파 세력」에 내 방·내 산채를 남처럼 세우지 않는다(원장 L-A405)
  const rf = s.offerFid && (!m || s.offerFid !== m.fid) && fdef(s.offerFid) || near.near.filter(notMine)[0] || near.all.filter(notMine)[0];
  const rv = s.rivalFid && fdef(s.rivalFid) && I().factionAlive(P, s.rivalFid) ? fdef(s.rivalFid) : null;
  const gs = gunsoOf(P), ov = gs ? overOf(P, gs) : null, by = s.myFell && s.myFell.by && fdef(s.myFell.by);
  return { gunso: gs ? gs.n : '이 고을 방회', over: ov ? ov.n : (u ? u.n : '고을 토호'), by: by ? by.n : '더 큰 방', fac: f ? f.n : (rf ? rf.n : '흑도'), boss: f ? lad[Math.min(lad.length - 1, r + 1)] : '두목', top: f ? lad[lad.length - 1] : '총채주', union: u ? u.n : '사파 련', rfac: rf ? rf.n : '흑도 방회', rival: rv ? rv.n : (other[0] ? other[0].n : '이웃 산채'), owe: (LIFE.moneyWord || I().money)(s.short || DUE(Math.max(1, r))), chae: !f || f.lad === 'bandit' ? '채' : '방', chaeju: !f || f.lad === 'bandit' ? '채주' : '방주', turf: !f || f.lad === 'bandit' ? '길목' : '구역' };
}
function sub(x, nm) { return typeof x === 'string' ? x.replace(/\{(fac|boss|top|union|rfac|rival|owe|gunso|over|by|chae|chaeju|turf)\}(?:(이|가|은|는|을|를|과|와|으로|로|에게)(?![가-힣]))?/g, (_, k, p) => p === '에게' ? nm[k] + '에게' : p ? J(nm[k], { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 을: '을를', 를: '을를', 과: '과와', 와: '과와', 으로: '으로', 로: '으로', 에게: '에게' }[p]) : nm[k]) : Array.isArray(x) ? x.map(y => sub(y, nm)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, sub(v, nm)])) : x; }
const prevOnTpl = LIFE.onTpl;
LIFE.onTpl = function (P, t) {
  if (prevOnTpl) prevOnTpl.call(this, P, t);
  if (!t || t._spNo) return;
  if (!t._spRaw) { const raw = { n: t.n, s: t.s, who: t.who, ch: t.ch, facts: t.facts, variants: t.variants }; /* 2026-12-15: 사실 문단·장면 변형에 남던 {boss}도 함께 */ if (!TOK.test(JSON.stringify(raw))) { t._spNo = true; return; } t._spRaw = JSON.parse(JSON.stringify(raw)); }
  // 고른 세력은 이 사건이 끝날 때까지 같다(모병·영역 다툼의 상대)
  const s = st(P);
  if (/\{rival\}/.test(JSON.stringify(t._spRaw)) && !(s.rivalFid && I().factionAlive(P, s.rivalFid))) { const o = sapaNear(P).all.filter(x => !P.member || x.id !== P.member.fid); s.rivalFid = o.length ? I().pk(P, o).id : null; }
  if (/\{rfac\}/.test(JSON.stringify(t._spRaw)) && (t.src !== '후속' || !(s.offerFid && I().factionAlive(P, s.offerFid)))) { /* 이어지는 일은 처음 일의 세력 그대로 */ const nr0 = sapaNear(P), mine = f => !P.member || f.id !== P.member.fid, nr = { near: nr0.near.filter(mine), adj: nr0.adj.filter(mine), all: nr0.all.filter(mine) }; /* 내 세력은 뺀다(원장 L-A405) */ const pool = t.spPool === 'bang' ? nr.adj.filter(f => f.cat === '방') : t.spPool === 'adjinfo' ? nr.adj.filter(f => f.lad === 'info') : t.spPool === 'adj' ? nr.adj : nr.near.length ? nr.near : nr.all; /* 근처에 실제로 있는 세력만 사건을 일으킨다 */ s.offerFid = pool.length ? I().pk(P, pool).id : null; }
  if (t.spKeep) { s.keep = s.keep || {}; if (t.src === '후속' && s.keep[t.spKeep] && I().factionAlive(P, s.keep[t.spKeep])) s.offerFid = s.keep[t.spKeep]; else if (t.src !== '후속' && s.offerFid) s.keep[t.spKeep] = s.offerFid; }
  const nm = names(P), x = sub(t._spRaw, nm);
  t.n = x.n; t.s = x.s; t.who = x.who; t.ch = x.ch; if (x.facts) t.facts = x.facts; if (x.variants) t.variants = x.variants;
};
// 수채 사람에게는 산채 말이 아니라 물의 말로 보인다(2026-12-14: 산채·수채 공통 사건이 수채 졸개에게 「산채」·「목책」으로 뜨던 것)
const WATER_RE = /수로채|수채|수적|수로/;
const toWater = v => typeof v === 'string' ? v.replace(/산채/g, '수채').replace(/목책/g, '물목 말뚝').replace(/산길/g, '물길').replace(/고갯길/g, '뱃길') : Array.isArray(v) ? v.map(toWater) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, y]) => [k, k === 'need' || k === 'cond' || k === 'id' ? y : toWater(y)])) : v;
const prevOnTpl2 = LIFE.onTpl;
LIFE.onTpl = function (P, t) {
  if (prevOnTpl2) prevOnTpl2.call(this, P, t);
  if (!t || t.src !== '사파' && t.src !== '후속' || !P.member) return;
  const f = fdef(P.member.fid), wet = !!f && (f.id === 'river' || WATER_RE.test(f.n || ''));
  if (!wet) { if (t._spWet) { const L = t._spLand; t.at = L.at; if (!t._spRaw) { t.n = L.n; t.s = L.s; t.who = L.who; t.ch = L.ch; } t._spWet = false; } return; }
  if (!t._spLand) { if (!/산채|목책|산길|고갯길/.test(JSON.stringify([t.n, t.s, t.at, t.who, t.ch]))) return; t._spLand = { n: t.n, s: t.s, at: t.at, who: t.who, ch: t.ch }; }
  // 바꾸기는 여러 번 해도 같다(수채·물목 말뚝·물길·뱃길에는 바꿀 말이 없다). 이름이 든 사건은 앞 단계가 해마다 땅의 말로 다시 채우므로 지금 값을 바꾼다
  t.n = toWater(t.n); t.s = toWater(t.s); t.at = toWater(t.at); t.who = toWater(t.who); t.ch = toWater(t.ch); t._spWet = true;
};
// 조건: sp 사파 안 / spb 산채·수채 / spi 하오문·흑점 / sp:short 상납이 모자람 / sp:patron 뒷배가 살아 있음 / sp:betray>=N / sp:spent>=N / sp:squeeze>=N / sp:soft>=N
// union 지금 사파 련이 있음 / unionM 내 세력이 련에 듦 / spnear 내 고을에 사파 세력이 있음 / sp:fled 사파에서 도망쳤음 / jsland 강시문이 살아 있고 호남·호북·사천에 있음
const oCond = D.cond;
D.cond = function (P, tok, npc) {
  let m;
  if (tok === 'sp') return inSapa(P);
  if (tok === 'spb') return inSapa(P) && fdef(P.member.fid).lad === 'bandit';
  if (tok === 'spg') return inSapa(P) && fdef(P.member.fid).lad === 'gang';
  if (tok === 'bghome') { const f = P.member && fdef(P.member.fid); return !!f && f.cat === '방' && adjRegions(bangHome(f)).has(P.region); } // 내 방의 구역(근거지 지역과 그 이웃)에 있을 때
  if (tok === 'gunso') return !!gunsoOf(P);
  if (tok === 'gunsoOver') { const g = gunsoOf(P); return !!g && !!overOf(P, g); }
  if (tok === 'bangnear') return sapaNear(P).adj.some(f => f.cat === '방');
  if (tok === 'bg:fell') return !!(P.sp && P.sp.myFell && !P.sp.myFell.done);
  if (tok === 'spi') return inSapa(P) && fdef(P.member.fid).lad === 'info';
  if (tok === 'sp:lead') return inSapa(P) && (P.member.rank || 0) >= 2; /* 사파 사다리의 셋째 칸(조장)부터 아래를 둔다. 행동대원에게 「아래를 한 번 더 짠다」가 붙었다 */ // 밑에 졸개를 둔 자리(2026-12-15 정독: 갓 든 열여섯 졸개에게 「내 밑의 졸개 하나를 넘긴다」)
  if (tok === 'sp:short') return !!(P.sp && P.sp.short);
  if (tok === 'sp:patron') return !!patronOf(P);
  if (tok === 'sp:shop') return P.career === 'merchant' || (P.biz || 0) >= 1;
  if (tok === 'sp:canpay') return !!(P.sp && P.sp.short) && P.wealth >= P.sp.short;
  if (tok === 'sp:owed') return !!(P.sp && P.sp.owe);
  if (tok === 'sp:fled') return !!(P.sp && P.sp.fled);
  if ((m = /^sp:(betray|spent|squeeze|soft|recruits)>=(\d+)$/.exec(tok))) return ((P.sp || {})[m[1]] || 0) >= +m[2];
  if (tok === 'union') return !!unionDef(P);
  if (tok === 'unionM') return memberOfUnion(P, unionDef(P));
  if (tok === 'spnear') return sapaNear(P).near.length > 0;
  if (tok === 'unionnear') { const u = unionDef(P); return !!u && sapaNear(P).adj.some(f => ((G.ALLIANCE_MEMBERS || {})[u.id] || []).includes(f.id) || f.cat === '방'); } // 련에 든 방이 가까이 있을 때(련의 세리는 련의 방이 쥔 곳에 선다)
  if (tok === 'spadj') return sapaNear(P).adj.length > 0;
  if (tok === 'spadjinfo') return sapaNear(P).adj.some(f => f.lad === 'info');
  if (tok === 'jsland') return I().factionAlive(P, 'jiangshi') && ['호남', '호북', '사천', '광동'].includes(P.region);
  return oCond.call(this, P, tok, npc);
};
function patronOf(P) { return (P.bonds || []).find(b => b.alive && !b.captive && (b.rels || []).includes('뒷배')); }
SP.patronOf = patronOf;
// 효과: sp:pay 밀린 상납을 내 돈으로 / sp:squeeze 영역을 더 짠다 / sp:soft 봐준다 / sp:owe 못 내고 미룬다 / sp:betray / sp:spent:N 사람을 갈아 넣었다 / sp:recruit:N
// sp:demote 한 자리 내려앉는다 / sp:join 사파 세력에 든다 / sp:flee 사파를 떠나 쫓긴다 / sp:unpatron 뒷배와의 줄이 끊긴다 / sp:rival 영역 다툼 상대와의 원한
const oFx = D.fx;
D.fx = function (P, e, npc, t) {
  let m; const s = st(P), i = I();
  if (e === 'sp:pay') { const v = s.short || 0; P.wealth = Math.max(0, P.wealth - v); s.paid += v; s.owe = 0; s.short = 0; return true; }
  if (e === 'sp:squeeze') { const need = s.short || DUE(2), v = Math.round(need * (1.1 + P.R() * 0.5)); /* 모자란 몫보다 조금 더 짜낸다. 위로 올리고 남는 것은 내 몫이다 */ P.wealth += v - (s.short || 0); s.paid += s.short || 0; s.squeeze++; s.owe = 0; s.short = 0; i.addFame(P, 20 + v, 'infamy'); P.align = Math.max(-100, P.align - 3); return true; }
  if (e === 'sp:soft') { s.soft++; return true; }
  if (e === 'sp:owe') { s.owe = (s.owe || 0) + (s.short || 0); s.short = 0; s.oweY = P.year; return true; }
  if (e === 'sp:clear') { s.short = 0; s.owe = 0; return true; }
  if (e === 'sp:betray') { s.betray++; s.betrayY = P.year; return true; }
  if ((m = /^sp:spent:(\d+)$/.exec(e))) { s.spent += +m[1]; return true; }
  if ((m = /^sp:recruit:(\d+)$/.exec(e))) { s.recruits += +m[1]; return true; }
  if (e === 'sp:demote') { const mm = P.member; if (mm && mm.rank > 0) { mm.rank--; mm.rankY = P.year; const f = fdef(mm.fid); i.say(P, `${f.n}에서 <b>${ladN(f)[mm.rank]}</b> 자리로 내려앉았다.`, 'ng'); } return true; }
  if (e === 'sp:join') { const fid = s.offerFid; if (fid && !P.member) { i.join(P, fid, '칼 한 자루 들고 '); s.joinedY = P.year; } return true; }
  if (e === 'sp:flee') { const mm = P.member; if (mm) { const f = fdef(mm.fid); P.member = null; s.fled = { fid: f.id, y: P.year }; P.flags.fledFrom = { fid: f.id, y: P.year }; i.repAdd(P, f.id, -50); i.say(P, `${J(f.n, '을를')} 등지고 달아났다. ${f.t === '마' ? '교를 등진 자는 교가 끝까지 쫓는다.' : '사파에서 등진 자는 그냥 두지 않는다.'}`, 'big'); P.events.push(`${P.age}세에 ${J(f.n, '을를')} 등지고 달아났다`); const h = i.makeNpc(P, `${f.n}의 추격대장`, [0, 1], { fac: f }); h.org = f.n; h.fid = f.id; LIFE.addHook(P, { k: '사문의 추격', n: h, due: P.year + 1 + Math.floor(P.R() * 2), why: `${J(f.n, '을를')} 등진 일`, u: { fid: f.id } }); } return true; }
  if (e === 'sp:npcdie') { if (npc && !npc.family) { npc.alive = false; npc.died = P.year; } return true; }
  if (e === 'bg:hitgunso') { const g = gunsoOf(P); if (g) { g.power -= 2; if (g.power <= 0) { g.alive = false; g.closedY = P.year; g.absorbed = true; i.say(P, `${J(g.n, '이가')} 간판을 내렸다.`, 'ok'); } } return true; }
  if (e === 'bg:joinby') { const by = s.myFell && s.myFell.by; if (by && i.factionAlive(P, by)) { P.member = null; i.join(P, by, '꺾인 방의 사람으로 '); s.joinedY = P.year; } return true; }
  if (e === 'bg:leave') { if (P.member && !i.factionAlive(P, P.member.fid)) { const f = fdef(P.member.fid); P.member = null; i.say(P, `${J(f.n, '은는')} 이제 없다. 몸 하나만 남았다.`, 'ng'); } return true; }
  if (e === 'sp:unpatron') { const p = patronOf(P); if (p) p.rels = p.rels.filter(r => r !== '뒷배'); return true; }
  return oFx.call(this, P, e, npc, t);
};
// 해마다
const oPlan = D.plan, oSlot = D.slot;
D.plan = function (P, put, closed, sch) {
  oPlan.call(this, P, put, closed, sch);
  const s = st(P);
  news(P);
  gunsoYear(P);
  if (s.myFell && !s.myFell.done && !P.jail) { s.myFell.done = 1; put(R12(P), 'd:bgf'); }
  if (!closed && !P.jail && !P.captivity && inSapa(P) && LIFE.roughTeacher) LIFE.roughTeacher(P); // 방에서 자란 아이에게도 열한 살이면 형님 스승과 기초 권각(src/engine/life.js)
  if (closed || P.jail || P.captivity || (P.flags && P.flags.hidden) || P.age < 14) return;
  if (inSapa(P)) {
    if (s.succ && s.succ.y >= P.year - 1 && !s.succ.done && (P.member.rank || 0) >= 1) { s.succ.done = 1; put(R12(P), 'd:bgs'); }
    if (ledger(P) != null && P.age >= 16) put(R12(P), 'd:spt');
    if (s.unionBroke && s.unionBroke.y >= P.year - 1 && !s.unionBroke.done) { s.unionBroke.done = 1; put(R12(P), 'd:spu'); }
    if (P.R() < 0.5) put(R12(P), 'd:sp');
    return;
  }
  if (P.age < 15) return;
  // 사파 바깥: 가까이 사파 세력이 있거나, 가난하거나, 악명·장사로 사파와 얽힐 까닭이 있을 때 더 자주
  const nr = sapaNear(P);
  const p = 0.08 + (nr.near.length ? 0.08 : 0) + (P.wealth < 10 ? 0.04 : 0) + (P.biz || P.career === 'merchant' ? 0.04 : 0) + (s.fled ? 0.1 : 0);
  if (nr.all.length && P.R() < Math.min(0.3, p)) put(R12(P), 'd:hd');
};
// 군소 방회가 이웃의 강소 방에 삼켜진다(해마다 1.5%). 들른 적 있는 지역만 센다
function gunsoYear(P) {
  for (const [rg, ls] of Object.entries(P.locals || {})) for (const L of ls) {
    if (!L.alive || L.kind !== '방회' || P.R() >= 0.015) continue;
    const ov = overOf(P, L); if (!ov) continue;
    L.alive = false; L.closedY = P.year; L.absorbed = true; L.into = ov.id; (st(P).gunsoEaten = (st(P).gunsoEaten || 0) + 1);
    if (L.seen) I().say(P, `${rg === P.region ? '' : '소식: '}${J(L.n, '이가')} 간판을 내리고 ${ov.n}의 향(香) 하나가 되었다. 이제 그 ${/물/.test((G.PLACES2[L.at] || {}).t || '') ? '나루' : '거리'}의 몫은 ${J(ov.n, '으로')} 올라간다.`, 'muted');
  }
}
function news(P) {
  const w = P.world, s = st(P); if (!w || !w.ev) return;
  const evs = w.ev.slice(s.wev || 0); s.wev = w.ev.length;
  if (P.age < 10) return;
  const me = P.member && P.member.fid, ar = adjRegions(P.region);
  for (const e of evs) {
    const f = e.f && fdef(e.f);
    if (f && me && e.f === me && f.t === '사' && ['해체', '소탕', '흡수'].includes(e.k) && inSapaF(P)) s.myFell = { fid: me, k: e.k, by: e.by || null, y: e.y }; // 멸문은 life.js worldYear가 맡는다
    if (f && f.cat === '방' && me === f.id && e.k === '후계분쟁') s.succ = { y: e.y };
    if (f && f.cat === '방' && (me === f.id || ar.has(bangHome(f))) && ['개파', '해체', '소탕', '흡수', '후계분쟁'].includes(e.k)) { I().say(P, `${ar.has(bangHome(f)) && me !== f.id ? '' : '소식: '}${e.t}`, 'world'); continue; }
    if (!isUnionDef(f) || !['개파', '해체'].includes(e.k)) continue;
    I().say(P, `세상: ${e.t}`, 'world');
    if (e.k === '해체' && inSapa(P) && memberOfUnion(P, f) && !/흡수/.test(e.t)) s.unionBroke = { n: f.n, y: e.y };
  }
}
function inSapaF(P) { const m = P.member, f = m && fdef(m.fid); return !!f && f.t === '사' && SP_LADS.concat(['league']).includes(f.lad) && m.kind !== '객경'; }
function* runId(P, id, mo) { const i = I(), t = LIFE.TPL.find(x => x.id === id); if (!t) return false; if (P.usedYear) delete P.usedYear[id]; /* 상납 날·련의 해체는 해마다 올 수 있다 */ if (!i.tplOk(P, t)) return false; yield* i.runTpl(P, t, mo); return true; }
D.slot = function* (P, k, mo) {
  if (k === 'spt') { if (!P.sp || !P.sp.short) return; const ok = yield* runId(P, 'sp_tribute_short', mo); if (!ok && P.sp.short) { D.fx(P, 'sp:owe'); } return; }
  if (k === 'spu') { yield* runId(P, 'sp_union_breaks', mo); return; }
  if (k === 'bgf') { const s = st(P), x = s.myFell; if (x) { const id = x.k === '흡수' && x.by ? 'bg_swallowed' : x.k === '소탕' ? 'bg_crushed' : 'bg_scattered'; yield* runId(P, id, mo); } D.fx(P, 'bg:leave'); return; }
  if (k === 'bgs') { yield* runId(P, 'bg_succession', mo); return; }
  if (k === 'sp' || k === 'hd') {
    const i = I(), t = i.pickTpl(P, k === 'sp' ? '사파' : '흑도'); if (!t) return;
    P.spN = (P.spN || 0) + 1; (st(P).seen = st(P).seen || {})[t.id] = (st(P).seen[t.id] || 0) + 1;
    yield* i.runTpl(P, t, mo); return;
  }
  yield* oSlot.call(this, P, k, mo);
};
})();
