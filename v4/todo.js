// v4의 할 일 판. Space를 누르면 지금 여기서 벌어지는 일과 할 수 있는 일이 내 곁에 한 장으로 뜨고, 고르면 그 자리로 걸어가 바로 시작한다
// (2026-12-30 사용자: 「특정 키를 누르면 현재 주변에서 진행 가능한 이벤트나 행동방침을 띄우는건 어떰?」「운기조식 하기 며칠 혹은 몇달동안 수련하기 이런것들부터 소문이나 이벤트 처리를 그렇게 들어가는 느낌으로」)
// 시간을 보내는 일은 머물 만한 자리에서만 한다. 다른 데서 고르면 집이나 산문이나 객잔까지 걸어간 뒤에 시작한다. 어떤 일을 보여 주는지는 이 파일이 정하고, 걸어가고 시간을 넘기는 일은 v4/flow.js가 한다
(function (G) {
'use strict';
const V4 = G.V4, D = V4.todo = {}, plain = t => String(t || '').replace(/<[^>]+>/g, ''), I = () => LIFE._in;
const AT = { home: '집', sect: '산문', inn: '객잔' }, WAYTO = { home: '집으로 가서', sect: '산문으로 가서', inn: '객잔으로 가서' };
const nameAt = (k, K) => k === 'home' ? K.homeName || AT.home : AT[k], wayTo = (k, K) => k === 'home' ? J(nameAt(k, K), '으로') + ' 가서' : WAYTO[k];
const DUR = [['event', '일이 생길 때까지'], ['month', '한 달'], ['season', '석 달']];

// ---------- 수련에 매달리기 ----------
// 평소의 달은 하던 대로 흐른다. 매달리면 그 달은 고른 무공 하나만 붙들어 성취가 엔진의 「하던 대로 지낸다」(engine/life.js soloMonth) 한 달 몫만큼 더 오른다. 한 해에 석 달 몫까지만 는다. 며칠은 그 넷에 하나다
const YEAR = 3, FEW = .25, now = P => P.year * 12 + (P.month || 1), book = P => { const b = P.v4t = P.v4t || { y: P.year, n: 0, mo: -9 }; if (b.y !== P.year) { b.y = P.year; b.n = 0; } return b; };
const top = a => I().artMax(a.def), fit = P => P.arts.length && !P.flags.crippled && (P.hurt || 0) < 2, main = P => I().mainArt(P);
// 매달릴 수 있는 무공. 아직 오를 데가 남은 것만, 으뜸 무공이 먼저다. 심법은 운기조식의 몫이다
const arts = P => { if (!fit(P)) return []; const m = main(P); return P.arts.filter(a => a.def && !a.lock && !a.cmo && a.def.k !== '심법' && a.sung < top(a)).sort((a, b) => (b === m) - (a === m) || b.sung / top(b) - a.sung / top(a)).slice(0, 6); };
const art = (P, n) => { const l = arts(P); return n ? l.find(a => a.def.n === n) || null : l[0] || null; };
const limit = (P, a) => Math.max(0, Math.min(top(a), I().sungCap(P,a) / 12 * top(a)));
const blocked = (P, a) => { if (a.sung >= top(a) - 1e-6) return '끝까지 익혔다. 이 무공은 같은 수련으로 더 올릴 곳이 없다.'; if (book(P).n >= YEAR) return '올해는 이미 넉넉히 매달렸다. 추가로 붙드는 수련은 쉬고 다른 일을 살핀다.'; if (a.sung + 1e-6 < limit(P,a)) return ''; const gate = LIFE.AG && LIFE.AG.state(P,a), missing = gate && gate.rows.filter(r=>!r[2]); return missing && missing.length ? '지금은 문턱에 막혀 있다. ' + missing.map(r=>r[0] + ': ' + r[1]).join(' · ') : gate ? '문턱의 조건은 갖췄지만 아직 열리지 않았다. 평소 수련을 이어가며 변화를 살핀다.' : '현재 경지가 허락하는 데까지 익혔다. 같은 초식만 반복해서는 더 깊이 나아가지 못한다.'; };
// 한 달(또는 며칠)을 매달렸다. 는 만큼과 그 말을 돌려준다
D.drill = (P, n, few) => { const m = art(P, n); if (!m) return ''; const why = blocked(P,m); if (why) return why; const b = book(P), w = few ? FEW : 1, g = Math.max(0, Math.min(w, YEAR - b.n)), t = top(m), before = LIFE.artLvTxt(m), old = m.sung; b.n += g; if (few) b.mo = now(P); m.sung = Math.max(old, Math.min(limit(P,m), m.sung + t / 60 * g)); const after = LIFE.artLvTxt(m), wall = blocked(P,m), grew = m.sung > old; (P.trainingNotes || (P.trainingNotes=[])).push({ year:P.year,month:P.month,age:P.age,name:m.def.n,before,after,grew,wall }); const progress = !grew ? '이번에는 숙련이 더 오르지 않았다.' : before === after ? `숙련 단계는 ${after}에 머물렀지만 손에 조금 더 붙었다.` : `숙련이 ${before}에서 ${after}으로 나아갔다.`; return `「${m.def.n}」에 ${few ? '며칠' : '한 달'} 매달렸다. ${progress}${wall ? ' ' + wall : ''}`; };
D.canDrill = (P,n) => { const a = art(P,n); return a && !blocked(P,a) ? a : null; }; D.fewLeft = P => book(P).mo !== now(P);

// ---------- 목록 ----------
// K: flow.js가 건네는 손(머물 자리, 걸음, 가게와 사람). 줄은 { t 이름, s 덧말, f 할 일, to 다음 장 } 이고 { h }는 작은 제목이다
// 갈래마다 처지(나이, 소속, 무공, 가 본 고을)에 맞는 줄만 뜨고, 줄이 하나도 없는 갈래는 이름도 뜨지 않는다
const near = (me, x, y) => Math.hypot(x - me.x, y - me.y), HUN = ['', '백', '이백', '삼백', '사백', '오백', '육백', '칠백', '팔백', '구백'];
// 한 칸은 열 걸음이다
const steps = d => { const n = d * 10; return n < 60 ? '바로 곁' : n < 950 ? `${HUN[Math.max(1, Math.round(n / 100))]} 걸음` : n < 1600 ? '천 걸음 남짓' : n < 2600 ? '이천 걸음쯤' : '고을 저편'; };
const sib = (P, n) => { const f = n.sex === 'f', me = P.sex === 'f', old = (n.age || 0) >= P.age; return old ? f ? me ? '언니' : '누나' : me ? '오라버니' : '형' : f ? '누이동생' : '아우'; };
const tie = (P, n) => { const w = (n.rels || []).filter(x => !/^(아는|스친)/.test(x))[0]; return w === '형제자매' ? sib(P, n) : w || ''; };
const folk = P => (P.bonds || []).filter(n => n.alive !== false && (n.rels || []).length).map(n => ({ n, v: LIFE.GO.visit(P, n) })).filter(x => x.v.ok).sort((a, b) => (b.n.fav || 0) - (a.n.fav || 0));
const rumors = P => (P.rumorQueue || []).filter(r => r && !r.heard).length;
const lim = (l, n) => l.slice(0, n);

// 길. 가까운 고을은 이웃부터, 먼 데는 내 집과 산문과 걸어 본 고을을 보인다. 경공이 닿는 거리면 그 빠르기를 함께 적는다
const BY = { walk: '걸어서', horse: '말로', cart: '마차로', boat: '배로', cara: '상단과', camel: '낙타로', light: '경공으로' }, how = x => { const d = {}; for (const g of x.legs || []) d[g.m] = (d[g.m] || 0) + g.d; const k = Object.keys(d).sort((a, b) => d[b] - d[a]); return BY[k[0]] || BY.walk; };
const DAY = ['하루', '하루', '이틀', '사흘', '나흘', '닷새', '엿새', '이레', '여드레', '아흐레', '열흘'], days = x => { const n = x.mo < 1 ? Math.max(1, Math.round((x.T || 0) * 4)) /* 달을 쓰지 않는 이웃 고을은 하루에서 사흘 길이다 */ : Math.round((x.T || 0) * 30); return (x.mo >= 1 ? LIFE.GO.word(x.mo) : n <= 10 ? DAY[Math.max(1, n)] : n < 18 ? '보름' : n < 25 ? '스무 날' : '한 달') + ' 길'; };
let far9 = ['', null]; const roads = (P, K) => { const key = [P.seed, P.year, P.month, P.place, P.arts.length, P.realm, P.steed && P.steed.at, Math.round(P.wealth), P.hurt || 0, (P.qi || 0) > (P.capa || 1) * .25].join(); if (far9[0] === key) return far9[1];
  const G9 = LIFE.GO, all = Object.keys(G.PLACES2).filter(id => id !== P.place && !G9.why(P, id)).map(id => ({ id, d: G9.path(P.place, id).d })).sort((a, b) => a.d - b.d), mine = [P.member && K.seat, typeof P.home === 'string' && P.home, P.force && P.force.home].filter(Boolean);
  // 돈 들이지 않고 더 빨리 닿으면(내 경공, 내 말) 그 길을, 삯을 치러 달이 줄면 가진 돈이 넉넉할 때만 그 길을 권한다
  const cash = P.wealth || 0, tell = x => { const p = G9.plan(P, x.id), q = G9.plan(P, x.id, { k: 'fast' }), b = q && !q.none && q.T < p.T * .85 && ((q.cost || 0) <= (p.cost || 0) || q.mo < p.mo && q.cost < cash / 4) ? q : p; return { id: x.id, d: x.d, by: b === q ? 'fast' : null, seen: K.trod(x.id), s: b.none ? '' : `${days(b)}, ${how(b)}` }; };
  const pick = new Set(), take = l => l.filter(x => !pick.has(x.id) && pick.add(x.id)).map(tell), own = take(all.filter(x => mine.includes(x.id))), L9 = LIFE.WAYS.light(P), leap = L9 && !L9.why ? L9.range : 0, by = take(lim(all.filter(x => !pick.has(x.id)), leap ? 4 : own.length ? 5 : 6)), run = take(lim(leap ? all.filter(x => !pick.has(x.id) && x.d <= Math.min(leap, 110)).sort((a, b) => (G.PLACES2[b.id].v || 1) - (G.PLACES2[a.id].v || 1) || a.d - b.d) : [], 4)), been = take(lim(all.filter(x => !pick.has(x.id) && K.trod(x.id)), 3)); far9 = [key, { own, by, run, been }]; return far9[1]; };

const TABS = [['now', '지금'], ['art', '수련'], ['road', '길'], ['folk', '사람'], ['shop', '들를 곳'], ['news', '소식과 일']];
const build = (P, K) => { const r = K.rest, stay = r || K.lodge, den = stay === 'home' && P.lot && /^(산채|채주|양고당)$/.test(P.lot.k), dn = den && P.lot.k === '양고당' ? '굴' : '산채', to = r ? '' : den ? `${dn}로 가서` : stay ? wayTo(stay, K) : '', cell = r === 'cell', bound = cell || !!P.captivity, T = arts(P), me = K.me, out = {}, B = { now: [], art: [], road: [], folk: [], shop: [], news: [] }, put = (k, t, f, o) => B[k].push(Object.assign({ t, f }, o)), head = (k, h) => B[k].push({ h });
  // 지금
  if (K.scenes.length) { head('now', '눈앞의 일'); for (const g of K.scenes) put('now', g.b, g.f, { s: g.t, tall: 1 }); }
  { const d9 = !bound && !K.away && G.V4.nest && G.V4.nest.day(P); if (d9) { head('now', d9.h); put('now', d9.t, () => K.school(d9), { s: d9.s }); } }
  if (K.by.length) { head('now', '곁에서'); for (const x of K.by) put('now', x.t, x.f, { s: x.s }); }
  if (stay) { head('now', cell ? '갇힌 채' : r === 'camp' ? '불을 피우고' : r === 'any' ? '여기서' : `${den ? dn : nameAt(stay, K)}에서`); for (const [a, t] of stay === 'camp' ? DUR.filter(x => x[0] !== 'season') : DUR) put('now', `${t} 지낸다`, () => K.stay(a), { s: to, on: a === K.last }); }
  // 수련
  if (stay && K.breath) { head('art', '기운'); put('art', '운기조식을 한다', K.breath.why ? null : K.sit, { s: K.breath.why || to || '한나절', no: !!K.breath.why }); }
  if (stay && T.length) { head('art', '무공'); for (const a of T) put('art', `「${a.def.n}」에 매달린다`, null, { to: 'on:' + a.def.n, s: a === main(P) ? '으뜸으로 쓴다' : '' }); }
  if (!bound) { const l = []; if (K.range) l.push(['과녁을 쏘아 본다', K.range, '손끝과 눈']); if (K.foot) l.push([K.foot.on ? '지붕에서 내려선다' : '지붕을 타고 다닌다', K.foot.f, K.foot.s]); for (const x of K.things) if (x.k === '책') l.push(['책을 읽으러 간다', x.f, steps(x.d)]); if (K.ring) l.push(['비무대에 오른다', K.ring.f, steps(K.ring.d)]); if (l.length) { head('art', '몸과 눈'); for (const [t, f, w] of l) put('art', t, f, { s: w }); } }
  // 길
  if (!bound) { const L = K.lodges.filter(x => x.k !== r); if (L.length || K.fresh) { head('road', '고을 안'); for (const x of L) put('road', `${J(nameAt(x.k, K), '으로')} 간다`, x.f, { s: steps(x.d) }); if (K.fresh) put('road', '안 가 본 쪽을 둘러본다', K.fresh.f, { s: steps(K.fresh.d) }); }
    if (K.held) { head('road', '고을 밖'); put('road', '다른 고을로 떠난다', null, { s: K.held, no: 1 }); if (LIFE.AWOL.can(P)) put('road', '명을 어기고 뒷문으로 나선다', K.awol, { s: '돌아오면 벌을 받는다. 한 해가 넘으면 파문이다', tall: 1 }); } else if (!K.away) { const R = roads(P, K), row = x => put('road', J(K.town(x.id), '으로') + ' 떠난다', () => K.go(x.id, x.by), { s: x.s + (x.seen ? '' : ', 초행') }); if (R.own.length) { head('road', '내 자리'); R.own.forEach(row); } if (R.by.length) { head('road', '가까운 고을'); R.by.forEach(row); } if (R.run.length) { head('road', '경공이 닿는 고을'); R.run.forEach(row); } if (R.been.length) { head('road', '가 본 고을'); R.been.forEach(row); } }
    if (!K.away || K.lodges.length) put('road', '지도를 펴서 고른다', K.map, { s: '', cut: 1 }); }
  // 사람
  if (!bound) { const F = folk(P), a = F.filter(x => x.v.kind === 'near'), b = F.filter(x => x.v.kind !== 'near'); if (a.length) { head('folk', '이 고을에 사는 사람'); for (const x of lim(a, 7)) put('folk', `${J(K.name(x.n), '을를')} 찾아 나선다`, () => K.visit(P, x.n), { s: [tie(P, x.n), G.V4.seek ? G.V4.seek.guess(P, x.n).t : ''].filter(Boolean).join(', '), tall: 1 }); } if (b.length) { head('folk', '멀리 사는 사람'); for (const x of lim(b, a.length > 5 ? 3 : 5)) put('folk', K.name(x.n), () => K.visit(P, x.n), { s: [tie(P, x.n), `${K.town(x.v.at)}에 산다고 들었다`].filter(Boolean).join(', ') }); } }
  // 들를 곳. 갈래마다 가장 가까운 하나
  if (!bound) { const S = [], seen = new Set(); for (const x of K.trades()) if (!K.no(P, x)) S.push({ k: x.k, d: near(me, x.m.x, x.m.y), t: x.n, sly: K.sly && x.k !== '창고', f: () => K.trade(P, x) }); for (const x of K.spots(P)) S.push({ k: x.id, d: near(me, x.c[0], x.c[1]), t: x.s.n, sly: K.sly && K.sneak(P, x.id), f: () => K.enter(P, x.s) }); S.sort((a, b) => a.d - b.d); const one = S.filter(x => !seen.has(x.k) && seen.add(x.k));
    if (one.length) { head('shop', '가까운 곳부터'); for (const x of lim(one, 9)) put('shop', x.t, x.f, { s: (x.sly ? '몰래, ' : '') + steps(x.d) }); } const l = K.stops; if (l.length) { head('shop', '길가에서'); for (const x of lim(l, 3)) put('shop', x.t, x.why ? null : x.f, { s: x.why || steps(x.d), no: !!x.why }); } }
  // 소식과 일
  if (!bound) { const l = []; if (rumors(P) && K.inn) l.push(['객잔에 도는 소문을 듣는다', () => K.enter(P, K.inn), '객잔으로 가서']); for (const [c, t, w] of K.boards) l.push([t, () => K.board(c), w]); if (K.yb) l.push(['용봉지회로 떠난다', K.yb, '팔월, 낙양']); if (l.length) { head('news', '듣고 맡는다'); for (const [t, f, w] of l) put('news', t, f, { s: w }); }
    const h = []; if (K.house) h.push(['집을 돌본다', K.house, '']); for (const x of K.things) if (x.k !== '책') h.push([{ 텃밭: '텃밭을 보러 간다', 굴: `${J(x.n || '굴', '을를')} 살피러 간다`, 수레: '버려진 수레를 뒤져 본다' }[x.k], x.f, steps(x.d)]); if (K.sale) h.push(['내놓은 집을 보러 간다', K.sale.f, steps(K.sale.d)]); if (h.length) { head('news', '살림과 눈에 띈 것'); for (const [t, f, w] of h) put('news', t, f, { s: w }); } }
  for (const [k] of TABS) if (B[k].some(x => x.t)) out[k] = B[k]; return out; };
D.view = (P, K, tab, page) => { const B = build(P, K), tabs = TABS.filter(x => B[x[0]]), at = B[tab] ? tab : tabs.length ? tabs[0][0] : ''; let l = B[at] || [], t = K.idle;
  if (page) { const m = art(P, page.slice(3)); if (m) { const n = m.def.n, w = K.rest ? '' : K.lodge ? wayTo(K.lodge, K) : '', why = blocked(P,m), row = (t,f) => ({ t, f: why ? null : f, s: why || w, no: !!why }); t = '현재 숙련 · ' + LIFE.artLvTxt(m) + (why ? '. ' + why : '. 고른 기간 동안 이 무공에 매달린다.'); l = [{ h: `「${n}」에 매달린다` }]; if (D.fewLeft(P)) l.push(row('며칠', () => K.few(n))); l.push(row('한 달', () => K.stay('month', n))); if ((K.rest || K.lodge) !== 'camp') l.push(row('석 달', () => K.stay('season', n))); l.push({ t: '뒤로', to: '', cut: 1 }); } }
  else if (at === 'road' && K.light && !K.held) t = K.light; else if (at === 'shop' && B.shop.some(x => /^몰래/.test(x.s || ''))) t = '산문에 매인 몸이다. 몰래 들른 것이 들키면 벌을 받는다'; return { tabs, tab: at, t, l }; };
const J = (w, j) => I().J(w, j);
})(typeof window !== 'undefined' ? window : globalThis);
