// 강호의 경제(LIFE.ECON): 물길과 시세, 가게마다 다른 일, 사람이 남기는 기억. 설계와 근거: docs/design/systems/v2-economy.md. 자료: v2/data/goods.js, 이야기 대본: v2/data/econ_story.js
// 화면에는 { market: 상태 }를 내고 고른 행동 { a, i, … }을 돌려받는다(ui/core.js drive → v2/market.js). 화면이 없거나 자동 진행이면(답이 null) 형편에 맞게 엔진이 고른다.
// 값 = 바탕 값 × 지방 물가 × 산지까지의 거리 × 물길의 형편 × 가게의 이문 × 사이. 되팔 때는 시세의 절반이 안 되게 쳐 준다. 그래서 같은 고을에서 사고팔아 남는 돈이 없다.
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE || !G.GOODS) return;
const ECON = LIFE.ECON = {}, I = () => LIFE._in, B = LIFE.BAG, GD = G.GOODS, LN = G.ECON_LANES;
const J = (w, p) => I().J(w, p), money = n => LIFE.money(n);
const hash = s => { let x = 2166136261; for (const c of String(s)) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
const rngOf = s => { let a = hash(s); return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, l) => l[Math.floor(r() * l.length)];
const some = (r, l, n) => l.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
const st = P => P.econ = P.econ || { keep: {}, got: {}, sold: {}, due: [], order: [], work: [], back: [], hot: [], mods: [], lane: {}, gift: {}, tale: null };
ECON.st = st;
const say = (P, t, k) => I().say(P, t, k || 'act', P.month);
const facOf = P => P.member ? I().facDef(P.member.fid) : null;
const isMonk = P => { const f = facOf(P); return !!(f && f.rel === '불' && P.member.kind !== '속가'); };

// ---------- 물길 ----------
function lctx(P, r) {
  const X = P.world && P.world.v2, F = (P.world && P.world.F) || {}, on = (y, from) => y >= P.year - 1 && y <= P.year;
  return { r, year: P.year, month: P.month || 5, fired: id => !!(X && X.firedSet && X.firedSet[id] != null), since: id => X && X.firedSet && X.firedSet[id] != null ? P.year - X.firedSet[id] : 999,
    war: f => !!(F[f] && F[f].alive !== false && F[f].war), alive: f => !F[f] || F[f].alive !== false && !['멸문', '준멸문'].includes(F[f].state),
    haz: (reg, k) => ((P.world && P.world.hz) || []).some(h => on(h[0]) && h[1] === reg && h[2] === k), mod: l => st(P).mods.find(m => m.l === l && m.until >= P.year) || null };
}
const DIST = [0.7, 1, 1.25, 1.5, 1.8], TIGHT = { home: [1, 0.95, 0.8], away: [1, 1.35, 1.9] };
const stepOf = (l, r) => { if (l === 'local') return 1; const k = LN[l].run.findIndex(x => x.includes(r)); return k < 0 ? 4 : k; };
ECON.lane = function (P, l, r) { r = r || P.region; const [s, k] = LN[l].state(lctx(P, r)), step = stepOf(l, r); return { s, k, step, home: step === 0, text: (LN[l].say[k] || LN[l].say[''])[step === 0 ? 0 : 1] }; };
// 시세(가게 이문과 사이를 넣기 전)
// 고장: 비단은 비단 고장에서 싸고, 사다 쓰는 고장에서 비싸다(자료 v2/data/where.js, v2/data/settle.js L.BELT)
const belt = (P, g) => { const F = G.LAND_FIT, S = LIFE.SETTLE, k = F && S && P.place && G.PLACES2[P.place] && S.belt(P.place), b = k && G.LAND.BELT[k]; if (!b) return 1; const is = n => F.GOODS[n] && F.GOODS[n].test(g.n); return is(b.good) ? F.PRICE.home : b.buy.some(x => is(x[0])) ? F.PRICE.buy : 1; };
ECON.market = function (P, id, r) {
  const g = GD[id]; r = r || P.region; const la = ECON.lane(P, g.lane, r), m = st(P).mods.find(x => x.l === g.lane && x.until >= P.year);
  let v = g.p * ((G.REGIONS[r] || {}).price || 1.1) * DIST[la.step];
  if (m && m.mul) v *= m.k === 'shared' ? (g.tags.includes('영약') ? m.mul : m.heal) : m.mul; else v *= (la.home ? TIGHT.home : TIGHT.away)[la.s];
  if (r === P.region) v *= belt(P, g); return v;
};
const holds = (P, l) => !!(P.member && (LN[l].who || []).includes(P.member.fid));
// 상인 일과 점포의 한 해 벌이(engine/life.js economyYear, engine/organizations/estate.js): 가까운 물길 둘이 막히면 줄고, 순하면 조금 는다
ECON.trade = function (P, r) { r = r || P.region; const l = Object.keys(LN).filter(k => k !== 'local' && stepOf(k, r) <= 1); if (!l.length) return 1; return l.reduce((x, k) => x + [1.08, 0.88, 0.7][ECON.lane(P, k, r).s], 0) / l.length; };

// ---------- 어디서 사는가 ----------
// 산문이나 산채에는 가게가 없다. 산 아래 가장 가까운 고을로 내려간다
const TOWNS = ['성', '진', '관문'];
ECON.town = function (P) {
  const p = G.PLACES2[P.place]; if (!p) return null; if (TOWNS.includes(p.t)) return P.place;
  let best = null, bd = 1e9; for (const [id, q] of Object.entries(G.PLACES2)) { if (!TOWNS.includes(q.t) || q.r !== p.r) continue; const d = Math.hypot((q.x || 0) - (p.x || 0), (q.y || 0) - (p.y || 0)) * (q.t === '성' ? 0.7 : 1); if (d < bd) { bd = d; best = id; } } return best;
};
const SUR = ['왕', '이', '장', '유', '진', '조', '황', '주', '오', '서', '손', '호', '고', '임', '하', '곽', '송', '허', '등', '팽', '정', '채', '범', '방', '석', '요', '담', '육', '심', '엽'];
const ROLE = { 장터: ['좌판 할멈', '떠돌이 잡화상', '난전 주인'], 약방: ['약방 의원'], 철방: ['대장장이'], 상회: ['상회 행수'], 헌책방: ['헌책방 주인'], 골동품점: ['골동품점 주인'], 흑점: ['흑점 주인'], 경매: ['경매의 주관자'], 창고: ['창고지기'] };
ECON.keeper = function (P, place, k, o = {}) {
  const e = st(P), key = place + ':' + k; let x = e.keep[key];
  if (x && x.died && x.died <= P.year) x = null;
  if (!x) { const r = rngOf(P.seed + key + ((e.keep[key] || {}).no || 0)), role = pick(r, ROLE[k] || ['가게 주인']), sex = o.sex || /할멈/.test(role) ? o.sex || 'f' : k === '흑점' || k === '철방' ? (r() < 0.12 ? 'f' : 'm') : r() < 0.35 ? 'f' : 'm', old = e.keep[key];
    const age = /할멈/.test(role) ? 62 : 32 + Math.floor(r() * 24); let name = G.NAMER.person(r, { sex, surname: q => pick(q, SUR), style: 'keeper' });
    const h = k === '창고' && facOf(P); if (h && h.rel === '불') name = G.NAMER.dharma(r, '불');
    if (o.who) name = o.who[0];
    x = e.keep[key] = { name, sex: o.who ? o.who[1] : h && h.rel === '불' ? 'm' : sex, fid: h ? h.id : null, role: k === '흑점' ? (LIFE.contactOf ? LIFE.contactOf(P, 'black').name : role) : h ? ({ 불: '약왕원 승려', 도: '단방 도사' }[h.rel] || (h.lad === 'clan' ? '가문 총관' : role)) : role, born: P.year - (o.who ? o.who[2] : age), deal: 0, trust: old ? Math.min(1, old.trust) : 0, no: old ? old.no + 1 : 0, heir: !!old, died: P.year + 30 + Math.floor(r() * 14) - (o.who ? 10 : 0) - (age > 55 ? 14 : 0) }; }
  return x;
};
const known = P => Math.max(LIFE._in.stageOf(P.fame), 0), bad = P => LIFE._in.stageOf(P.infamy) > LIFE._in.stageOf(P.fame) ? LIFE._in.stageOf(P.infamy) : 0;
const side = P => G.V2 && G.V2.mySide ? G.V2.mySide(P) : P.member ? (facOf(P) || {}).t : null;
const inland = r => (G.REGIONS[r] || {}).zone !== '새외';
ECON.house = r => G.ECON_HOUSES.find(h => h.r.includes(r)) || null;
// 안채 물건을 볼 수 있는가: 앞선 거래, 이름, 자리
function inner(P, sh) { const i = I(); return sh.who.trust >= 2 || !bad(P) && known(P) >= 2 || !!(P.member && (P.member.rank || 0) >= 4) || i.isHead(P) || (sh.house && sh.house.lanes.some(l => holds(P, l))); }
ECON.inner = inner;

const FAC_STORE = { sect: f => f.rel === '불' ? '약왕원과 병기고' : f.rel === '도' ? '단방과 병기고' : '약당과 병기고', clan: () => '가문의 창고', demon: () => '교의 내고', gang: () => '방의 창고', bandit: () => '산채 곳간', escort: () => '표국 창고', guard: () => '군기고', league: () => '맹의 군수고', assassin: () => '막의 곳간', info: () => '분타 뒷방' };
// 흑점의 자리(v4). 간판이 없으므로 말을 듣고 찾아간 사람만 안다. 뒷일을 하는 세력에 몸담았거나 흑점과 오래 거래해 이름이 통하면 어느 고을에서든 안다
const DARK = ['bandit', 'info', 'assassin', 'gang', 'demon'];
ECON.den = {
  at: P => ((st(P).den = st(P).den || {})), learn: (P, at) => { const d = ECON.den.at(P); if (at && d[at] !== 1) d[at] = 1; }, shut: (P, at) => { ECON.den.at(P)[at] = 0; },
  knows: (P, at, lad) => { const d = (P.econ || {}).den || {}; return d[at] === 0 ? false : d[at] === 1 || DARK.includes(lad) || !!(P.econ && P.econ.black && LIFE.contactOf && LIFE.contactOf(P, 'black').t >= 2); },
};
function shops(P) {
  const e = st(P), i = I(), at = ECON.town(P), out = [], f = facOf(P), lad = f && f.lad;
  if (f && FAC_STORE[lad] && !['객경', '고용'].includes(P.member.kind) && !(P.flags.expelled === f.id)) out.push({ k: '창고', n: FAC_STORE[lad](f), key: 'fac:' + f.id, who: ECON.keeper(P, 'fac:' + f.id, '창고'), sign: '값 대신 공적 장부를 편다.', open: true });
  if (!at || ECON.inHouse(P)) return { at: null, r: P.region, list: out };
  const p = G.PLACES2[at], r = p.r, rr = rngOf(P.seed + ':' + at + ':' + P.year), add = (k, n, sign, o = {}) => out.push(Object.assign({ k, n, sign, key: at + ':' + k, open: true }, o, { who: ECON.keeper(P, at, k, o) }));
  add('장터', p.t === '관문' ? '관문 앞 난전' : `${p.n} 장터`, '볕이 드는 쪽부터 좌판이 깔렸다.');
  if (p.t !== '관문') add('약방', `${pick(rr, SUR)}가 약방`, '약 달이는 김이 문틈으로 샌다.');
  const sm = G.ECON_SMITHS[at]; const hasSmith = p.t === '성' || rr() < 0.55; if (sm) add('철방', sm.n, sm.sign, { who: sm.who, smith: sm }); else if (hasSmith) add('철방', `${p.n} 대장간`, '망치 소리가 골목 끝까지 들린다.', { smith: { lv: p.t === '성' ? 2 : 1, good: 'myeong' } });
  const h = ECON.house(r); if (h && p.t === '성') { add('상회', h.n, h.sign, { house: h, who: h.id === G.ECON_HOUSES[0].id && at === 'wuchang' && !(e.tale && e.tale.out) ? ['전만석', 'm', P.age + 22] : null });
    const s = out[out.length - 1]; if (side(P) === '마' && inland(r) && !P.flags.hidden && s.who.trust < 1) { s.open = false; s.why = '점원이 소매 안쪽의 무늬를 보더니 문을 반만 열고 섰다. 오늘은 장사를 하지 않는다고 했다.'; }
    if ((e.ban || {})[h.id] >= P.year) { s.open = false; s.why = '내 이름을 듣고 점원이 장부를 폈다. 갚지 않은 돈이 있는 사람에게는 문을 열지 말라고 적혀 있었다.'; } }
  if (p.t === '성' && rr() < 0.6) add('헌책방', '헌책방', '책보다 먼지가 먼저 나온다.');
  if (p.t === '성' && rr() < 0.35) add('골동품점', '골동품점', '진열장 유리마다 손자국 하나 없다.'.replace('유리', '칸'));
  if (p.t === '성' && P.age >= 15 && !['guard', 'league'].includes(lad) && (P.walks ? ECON.den.knows(P, at, lad) : DARK.includes(lad) || P.align <= -20 || known(P) >= 2 || bad(P) >= 1 || (P.knownBackers || []).length || e.black)) add('흑점', '간판 없는 집', '골목 끝 두부 가게 뒷문이다. 두부는 팔지 않는다.');
  if (LIFE.BIG && LIFE.BIG.has(at) && (known(P) >= 3 || P.wealth >= 15000) && rr() < 0.5) add('경매', '가을 경매', '초대장을 내밀자 문지기가 등불을 들어 얼굴을 비춘다.');
  return { at, r, list: out };
}
ECON.shops = shops;
ECON.inHouse = P => !!(LIFE.boundWhy && LIFE.boundWhy(P)); // 산문을 못 나서는 동안에는 문파 안의 창고만 연다
ECON.names = P => shops(P).list.map(s => s.k === '창고' ? s.n : s.k);

// ---------- 진열 ----------
const MARGIN = { 장터: 1, 약방: 1.1, 철방: 1, 상회: 1, 헌책방: 1, 골동품점: 1.2, 흑점: 1.25, 경매: 1.1 };
const gotKey = (P, sh, g) => `${P.year}|${sh.key}|${g}`;
function price(P, sh, r, id, o = {}) {
  const g = GD[id], j = 0.94 + rngOf(P.seed + sh.key + id + P.year)() * 0.12;
  let v = ECON.market(P, id, r) * MARGIN[sh.k] * j * (o.mul || 1);
  if (o.hot) v *= 0.6; // 임자가 찾는 물건은 제값을 못 받는다
  else { if (holds(P, g.lane)) v *= 0.88; if (sh.who.trust >= 3) v *= 0.93; }
  if (sh.k === '상회' && side(P) === '마' && inland(r)) v *= 1.25;
  return v;
}
function stock(P, V, sh) {
  const e = st(P), r = V.r, R = rngOf([P.seed, sh.key, P.year, Math.ceil((P.month || 1) / 6)].join(':')), out = [], ids = Object.keys(GD), sells = k => ids.filter(id => GD[id].at.includes(k));
  const put = (id, o = {}) => { const g = GD[id]; if (isMonk(P) && g.tags.includes('술')) return; const la = ECON.lane(P, g.lane, r);
    const thin = la.s === 2 && !la.home, gone = thin && !o.sure && R() < 0.6;
    out.push(Object.assign({ g: id, qty: thin ? 1 : g.tags.includes('흔함') ? 3 : g.p > 50 ? 1 : 2, price: price(P, sh, r, id, o), empty: gone }, o)); };
  const arm = B.arm(P);
  if (sh.k === '장터') { some(R, sells('장터').filter(id => id !== 'makkal'), 7).forEach(id => put(id)); if (R() < 0.4) put('makkal'); if (R() < 0.45) { const id = pick(R, sells('상회').filter(x => GD[x].p < 45 && !out.some(y => y.g === x))); put(id, { sure: 1, stray: 1, fake: R() < 0.3, mul: 0.92 }); } }
  if (sh.k === '약방') { ['geumchang', 'hosim', 'haedok', 'danggui'].forEach(id => put(id, { sure: 1 })); some(R, ['hasuo', 'yeongji', 'sam'], 2).forEach(id => put(id)); if (R() < 0.4) put('dongchung'); if (bad(P) < 2) put('choo', { sure: 1, note: '장부에 이름을 적는다' }); }
  if (sh.k === '철방') { ['makkal', 'jesik', 'sutdol', 'dando'].forEach(id => put(id, { sure: id === 'makkal' })); put('gajuk', { sure: 1 }); if (sh.smith.lv >= 2) { put(sh.smith.good, { mul: sh.smith.lv >= 3 ? 1 : 1.05 }); put('swaeja'); } if (sh.smith.lv >= 2) put(R() < 0.6 ? 'mukcheol' : 'bincheol'); }
  if (sh.k === '상회') { const own = sells('상회').filter(id => sh.house.lanes.includes(GD[id].lane)), far = sells('상회').filter(id => !sh.house.lanes.includes(GD[id].lane)); some(R, own, 6).forEach(id => put(id)); some(R, far, 3).forEach(id => put(id));
    if (inner(P, sh)) { const a = sells('안채'), o = a.filter(id => sh.house.lanes.includes(GD[id].lane)); some(R, o.length ? o : a, 2).concat(some(R, a.filter(x => !o.includes(x)), 1)).forEach(id => put(id, { room: 1 })); } }
  if (sh.k === '헌책방') { some(R, ['byeongseo', 'sijip', 'gibo', 'uiseo', 'hwimuk'], 4).forEach(id => put(id)); if (P.realm <= 2) { out.push({ book: 0, n: '기초 무공 필사본', d: '앞장이 떨어져 나가 어느 집 것인지 모른다.', tags: ['책'], art: 'book_basic', qty: 1, price: 5 * (0.8 + R() * 0.4), fake: R() < 0.1 }); if (R() < 0.15) out.push({ book: 1, n: '좀먹은 권보', d: '사람 그림의 팔이 셋으로 보인다. 덧그린 것인지 움직임인지 모르겠다.', tags: ['책'], art: 'book_torn', qty: 1, price: 45, fake: R() < 0.5 }); } }
  if (sh.k === '골동품점') { put('bichwi', { sure: 1, fake: R() < 0.3 }); if (R() < 0.6) put('yamyeong', { sure: 1, fake: R() < 0.4, mul: 0.85 }); out.push({ g: 'bogeom', qty: 1, price: price(P, sh, r, 'bogeom', { mul: 0.75 }), fake: R() < 0.55, n: `옛 이름이 새겨진 ${arm}` }); }
  if (sh.k === '흑점') { const t = LIFE.contactOf ? LIFE.contactOf(P, 'black').t : 0; some(R, ['dansa', 'dokchung', 'choo', 'noe', 'inpi'], 3).forEach(id => put(id, { sure: 1 })); if (t >= 1) some(R, ['seolsam', 'seolryeon', 'bogeom', 'yamyeong'], t >= 2 ? 3 : 2).forEach(id => put(id, { sure: 1, hot: 1, fake: R() < 0.25 })); if (t >= 3) put('pidok', { sure: 1 }); }
  if (sh.k === '경매') some(R, sells('경매').filter(id => !(GD[id].lv != null && GD[id].lv <= (P.weapon || 0))), 3).forEach(id => put(id, { sure: 1 }));
  if (sh.k === '창고') return factory(P, sh);
  return out.map((x, i) => Object.assign(x, { i, left: x.qty - (e.got[gotKey(P, sh, x.g || x.n)] || 0) })).filter(x => x.empty || x.left > 0);
}
ECON.stock = stock;
// 문파의 창고: 돈이 아니라 공적으로 내린다. 한 해에 하나(높은 자리는 둘)
const COST = { geumchang: 2, hosim: 3, haedok: 3, jesik: 4, gajuk: 8 };
function factory(P, sh) {
  const e = st(P), m = P.member, f = facOf(P), out = [], n = e.got[P.year + '|fac'] || 0, cap = (m.rank || 0) >= 4 ? 2 : 1;
  for (const id of Object.keys(COST)) if (!(id === 'gajuk' && (m.rank || 0) < 2)) out.push({ g: id, qty: 1, merit: COST[id] });
  const sp = G.SECT_PILL[f.id]; if (m.rank >= 3 || m.disc === '진산제자' || m.disc === '내문제자') { if (sp) out.push({ sectPill: sp, n: sp[0], d: `${f.n} 안에서만 도는 단약이다. 밖에 내다 팔면 벌을 받는다.`, tags: ['영약', '단약', '귀함'], art: f.id === 'tang' ? 'pill_dok' : 'pill_2', qty: 1, merit: 28 }); out.push({ g: 'myeong', qty: 1, merit: 45 }); }
  return out.map((x, i) => Object.assign(x, { i, left: n >= cap ? 0 : 1, room: x.merit >= 20 ? 1 : 0 }));
}
// 받아 가고 남은 공. 창고지기가 말로 일러 준다(2026-12-31 플레이 피드백: 얼마나 남았는지 알 수 없었다)
const leftWord = P => { const v = P.merit || 0; return v < 1 ? '"이제 자네 이름 밑에는 아무것도 없네. 다시 쌓고 오게."' : `"자네 이름 밑에 ${meritWord(v)}${v <= 3 ? '가' : '이'} 아직 남았네."`; };
const meritWord = v => v <= 3 ? '작은 공 하나' : v <= 10 ? '한 철 품을 판 공' : v <= 30 ? '이름이 불릴 만한 공' : '여러 해 쌓은 큰 공';

// ---------- 되팔기 ----------
const TAKES = { 상회: x => !x.hot && !x.sect && x.q !== undefined && !x.broken && x.d.p >= 3 && !x.tags.includes('독약재'), 약방: x => !x.hot && !x.sect && x.tags.includes('약재') && x.d.p < 60, 철방: x => !x.hot && !x.sect && (x.tags.includes('병기') || x.tags.includes('갑옷')) && x.g !== 'noe', 골동품점: x => !x.hot && x.tags.includes('장신구') && x.tags.includes('귀함'), 흑점: x => x.d.p >= 3, 장터: x => !x.hot && !x.sect && !x.tags.includes('귀함') && !x.broken };
const RATE = { 상회: 0.42, 약방: 0.4, 철방: 0.38, 골동품점: 0.4, 흑점: 0.28, 장터: 0.35 };
const sectMade = (P, it) => it.sect || !!(it.pill && (G.FACTIONS || []).some(f => f.n === it.from));
ECON.offer = function (P, V, sh, it) {
  if (!TAKES[sh.k] || it.worn || it.job) return null; const d = B.def(it), x = Object.assign({ d }, it, { sect: sectMade(P, it) });
  if (!TAKES[sh.k](x) || (st(P).sold[gotKey(P, sh, it.g + it.n)] || 0) >= 2) return null;
  if (it.fake && sh.k !== '장터') return { v: 0, no: { 골동품점: '이건 유리에 물을 들인 겁니다. 어디 가서 내밀지는 마십시오.', 철방: '겉만 갈아 놓은 거네. 고철 값도 안 나와.', 흑점: '남의 집 장난감을 가져왔군.' }[sh.k] || '이 물건은 받을 수가 없습니다. 속을 아시면 손님도 언짢으실 겁니다.' };
  let v = (GD[it.g] ? ECON.market(P, it.g, V.r) : d.p) * RATE[sh.k] * (it.broken ? 0.2 : 1); if (it.paid) v = Math.min(v, it.paid * 1.2); /* 먼 데서 사 온 것은 남지만 주인도 산지 값을 안다 */ return { v: Math.round(v * 100) / 100 };
};

// 소지품 화면(ui/bagui.js)이 묻는 것: 지금 여기서 어디에 얼마에 넘길 수 있나, 못 팔면 왜인가
ECON.takers = function (P, it) {
  if (it.worn) return { why: '몸에 지닌 것은 벗어 두어야 판다' }; if (it.job) return { why: '맡은 짐이라 팔 수 없다' }; const c = ECON.closed(P); if (c) return { why: c };
  const V = shops(P), l = V.list.filter(s => s.open).map(sh => ({ sh, o: ECON.offer(P, V, sh, it) })).filter(x => x.o && x.o.v > 0).sort((a, b) => b.o.v - a.o.v)[0]; return l ? { key: l.sh.key, n: l.sh.n, v: l.o.v } : { why: '이 고을에는 받아 줄 가게가 없다' };
};
ECON.closed = P => P.age < 10 ? '아직 어려 가게에 혼자 가지 못한다' : P.jail ? '옥에 갇혀 있다' : P.captivity ? '붙잡힌 몸이다' : P.road ? '길 위에 있다' : !shops(P).list.length ? '이 근처에는 가게가 없다' : ''; // 가게에 못 가는 까닭
// 지금 쓰는 것과 견준 한마디. 병기와 속갑만
ECON.versus = function (P, g, lv, own) {
  if (g.use === 'arm') { const w = B.list(P).find(x => x.worn && x.lv != null && x.id !== own), a = lv != null ? lv : g.lv; return !w ? '지금은 손에 든 병기가 없다' : a > w.lv ? `지금 지닌 ${w.n}보다 낫다` : a === w.lv ? `지금 지닌 ${J(w.n, '과와')} 비슷하다` : `지금 지닌 ${w.n}만 못하다`; }
  if (g.use === 'mail') { const w = B.list(P).find(x => x.worn && B.def(x).use === 'mail' && x.id !== own), a = g.k || 0.4, b = w ? B.def(w).k || 0.4 : 0; return !w ? '지금은 속에 받쳐 입은 것이 없다' : a < b ? `지금 입은 ${w.n}보다 낫다` : a === b ? `지금 입은 ${J(w.n, '과와')} 비슷하다` : `지금 입은 ${w.n}만 못하다`; }
  return '';
};

// ---------- 말 ----------
// 가게마다 말하는 사람이 다르다. 상회는 상회의 말투(tone)를 따른다
const VOICE = {
  장터: { hi: ['"구경은 공짜야. 만지면 반은 산 거고."', '"아까 그 사람이 세 번 들었다 놓은 거야. 금방 나가."', '"거기 서 있지 말고 그늘로 들어와요."'], again: ['"또 왔네. 저번 것은 잘 썼고?"', '"자네 오는 날은 장사가 돼."'], poor: ['"주머니 뒤집어 봐야 먼지만 나오겠구먼. 구경이나 하고 가."'],
    sold: ['"덤이야, 이거." 손에 대추 두 알을 쥐여 주었다.', '새끼줄로 두 번 묶어 건넸다.', '"무르기 없기야."'], yes: ['"아이고, 이 사람. 오늘 첫 손님이라 봐준다."', '"그래, 그래. 그 값에 가져가. 대신 소문내지 말고."'], no: ['"그 값이면 내가 내 걸 사겠다."', '"깎는 건 저쪽 가서 해."'], out: ['"다음 장날에도 여기 있어."'], bag: ['"어디 봐. 이런 건 우리도 못 팔아서 그래."'] },
  약방: { hi: ['"어디가 아픈지부터 말하시오. 약은 그다음이오."', '"문 닫고 들어오시오. 찬바람 들면 약재가 눅눅해지오."'], again: ['"걸음은 지난번보다 낫구려."', '"또 다쳤소, 아니면 약을 사러 왔소."'], poor: ['"돈 얘기는 나중에 하고 앉아 보시오. 맥은 짚어 드리리다."'],
    sold: ['종이에 달이는 법을 적어 함께 싸 주었다.', '"빈속에는 먹지 마시오. 다들 그 말을 안 듣소."'], yes: ['"약값을 깎는 사람은 많아도 병을 깎는 사람은 못 봤소. 그 값에 가져가시오."'], no: ['"깎아 주면 무엇을 덜 넣었는지 의심할 것 아니오. 그대로 내시오."'], out: ['"안 아플 때 또 오시오."'], bag: ['"말리기를 잘 말렸으면 받겠소. 어디 냄새를 좀 봅시다."'] },
  철방: { hi: ['"문 열어 둬. 더워 죽겠으니까."', '"칼 찾나, 고치러 왔나. 구경이면 저쪽에 서고."'], again: ['"그 칼 아직 안 부러졌지? 그럼 됐어."', '"왔나. 저기 앉아. 이것만 마저 치고."'], poor: ['"쇳값은 외상이 없어. 풀무라도 밟을 텐가."'],
    sold: ['기름 먹인 천으로 한 번 닦아 내밀었다.', '"물 묻으면 바로 닦아. 그것만 지키면 돼."'], yes: ['"쯧. 쇳값만 받겠네."', '"말이 많군. 가져가."'], no: ['"이 값에 못 사겠으면 나뭇가지를 쓰게."', '대꾸 없이 망치를 다시 들었다.'], out: ['"문 닫지 말고 가."'], bag: ['"들어 보자. …쇠는 거짓말을 안 하지."'] },
  soft: { hi: ['"먼 길 오셨지요. 차부터 드시고 천천히 보십시오."', '"찾으시는 것이 있으십니까. 없는 것은 저희가 찾아 드립니다."'], again: ['"안 그래도 손님 생각이 나서 하나 빼 두었습니다."', '"저번 물건은 마음에 드셨습니까."'], poor: ['"오늘은 눈으로만 담아 가셔도 됩니다."'],
    sold: ['비단 보자기에 싸서 두 손으로 건넸다.', '"모서리가 상하지 않게 짚을 넣었습니다."'], yes: ['"이러시면 제가 장궤께 혼납니다. …그 값에 드리지요."'], no: ['"그 값에는 저희도 못 들여옵니다. 장부를 보여 드릴 수도 없고요."'], out: ['"살펴 가십시오. 문턱이 높습니다."'], bag: ['"저희에게 파시겠습니까. 어디 밝은 데서 보지요."'] },
  dry: { hi: ['"무엇을, 몇이나."', '"값은 패에 적힌 그대로입니다."'], again: ['장부를 넘겨 내 이름을 찾더니 고개를 끄덕였다.', '"지난 거래는 끝났습니다. 새 장을 펴지요."'], poor: ['"사실 때 말씀하십시오. 진열은 저녁까지 둡니다."'],
    sold: ['저울에 한 번 더 달아 보이고 나서 쌌다.', '"셈 끝났습니다."'], yes: ['주판알을 하나 내렸다. "여기까지입니다."'], no: ['주판알에 손도 대지 않았다. "안 됩니다."'], out: ['"문은 해 지면 닫습니다."'], bag: ['"내려놓으십시오. 달아 보겠습니다."'] },
  polite: { hi: ['"귀한 걸음 하셨습니다. 저기 걸린 글씨부터 보시겠습니까."', '"저희 집은 물건을 앞에 두고 값을 말하지 않습니다. 패를 보십시오."'], again: ['"안색이 좋아지셨습니다. 저번 차가 맞으신 모양입니다."'], poor: ['"급히 사실 것 없습니다. 좋은 물건은 임자를 기다립니다."'],
    sold: ['흰 종이로 싸고 이름을 써 붙였다. 글씨가 물건보다 좋았다.', '"선물하실 것이면 끈을 붉은 것으로 바꾸어 드리지요."'], yes: ['"글 아시는 분께는 못 당하겠습니다. 그리하시지요."'], no: ['"송구합니다. 이 값에는 까닭이 있습니다." 까닭은 말해 주지 않았다.'], out: ['"또 들러 주십시오."'], bag: ['"이런 것을 지니고 계셨습니까. 잠시 보겠습니다."'] },
  blunt: { hi: ['"살 거면 만져 보시오. 만져야 알지."', '"추운데 들어와서 술부터 한 모금 하시오."'], again: ['"살아 있었구먼!" 등을 세게 쳤다.', '"또 왔군. 값은 저번보다 올랐소. 내 탓 아니오."'], poor: ['"돈이 없으면 짐이라도 부리든가. 저녁은 먹여 주겠소."'],
    sold: ['포대에 툭 던져 넣고 어깨에 메어 주었다.', '"속았다 싶으면 도로 가져오시오. 안 바꿔 주겠지만."'], yes: ['"독한 사람이네. 가져가시오, 가져가."'], no: ['"낙타한테 가서 깎아 보시오. 그놈이 지고 왔으니까."', '"안 되오. 이건 사람이 얼어 가며 지고 온 거요."'], out: ['"길 조심하시오. 농담 아니오."'], bag: ['"꺼내 보시오. 좋으면 좋다고 하겠소."'] },
  헌책방: { hi: ['"찾는 책이 있으면 말하지 마시오. 말하면 값이 오르니까."', '주인은 읽던 데를 손가락으로 짚은 채 고개만 들었다.'], again: ['"저번 책은 다 읽었소? 그럼 도로 파시오."'], poor: ['"서서 읽는 것까지는 안 말리오. 침만 바르지 마시오."'], sold: ['책장을 후 불어 먼지를 털고 건넸다.', '"아까워서 못 팔겠는데." 그러면서도 손을 놓았다.'], yes: ['"그 장을 알아봤으니 깎아 주지."'], no: ['"글값은 안 깎소."'], out: ['주인은 벌써 다음 장을 읽고 있었다.'], bag: ['"책만 받소."'] },
  골동품점: { hi: ['"진품만 있습니다. 그 말씀은 늘 드립니다."', '"만지실 때는 이 장갑을 끼시지요."'], again: ['"안목 있으신 분이 또 오셨군요."'], poor: ['"보는 것도 공부입니다."'], sold: ['함에 넣으며 내 얼굴을 한 번 더 살폈다.'], yes: ['"안목값으로 치지요."'], no: ['"세월을 깎을 수는 없습니다."'], out: ['등 뒤에서 자물쇠 잠그는 소리가 났다.'], bag: ['"내력이 있는 물건입니까. 없으면 만들어야 하고, 그것도 값입니다."'] },
  흑점: { hi: ['"어디서 났는지 묻지 마시오. 나도 묻지 않을 테니."', '"뒤에 붙은 사람은 없소? …좋소. 앉으시오."'], again: ['"발소리만 듣고도 알았소."'], poor: ['"여기는 구경하는 데가 아니오."'], sold: ['기름종이에 싸서 두부 밑에 넣어 주었다.', '"나는 오늘 두부를 판 거요."'], yes: ['"그 배짱값으로 깎아 드리리다."'], no: ['"값을 깎다가 손가락이 깎인 사람도 있소."'], out: ['"뒷문으로 나가시오. 앞문에는 눈이 있소."'], bag: ['"임자가 찾는 것이면 반의반이오. 싫으면 관아에 가져가든지."'] },
  경매: { hi: ['징이 한 번 울리고 사람들이 앉았다. 앞줄에는 얼굴을 가린 이가 셋이었다.'], again: ['주관자가 나를 알아보고 앞줄 자리를 비워 주었다.'], poor: ['내 옆자리 사람이 부른 첫 값에 손이 저절로 무릎으로 내려갔다.'], sold: ['징이 울렸다. 뒤에서 혀 차는 소리가 들렸다.'], yes: [], no: [], out: ['나올 때는 들어온 문과 다른 문으로 내보냈다.'], bag: [] },
  창고: { hi: ['"이름과 배분을 대게. 장부부터 보지."', '창고지기는 열쇠 꾸러미를 든 채 내 손부터 보았다.'], again: ['"올해 몫은 남아 있네. 무엇이 필요한가."'], poor: ['"공적이 이것뿐인가. 더 쌓고 오게."'], sold: ['장부에 먹으로 한 줄을 그어 지웠다.', '"내다 팔면 내가 먼저 아네." 물건을 내주며 한 말은 그것뿐이었다.'], yes: [], no: [], out: ['열쇠가 뒤에서 두 번 돌았다.'], bag: [] },
};
const voice = sh => VOICE[sh.k === '상회' ? sh.house.tone : sh.k] || VOICE.장터;
function talk(P, sh, k) { const v = voice(sh)[k] || []; if (!v.length) return ''; const n = sh.who.say = sh.who.say || {}; n[k] = ((n[k] == null ? hash(sh.key + k) : n[k] + 1)) % v.length; return v[n[k]]; }
// 물길의 형편(G.ECON_LANES say)은 합니다체 한 벌로 적혀 있다. 말하는 사람에 맞춰 끝을 바꾼다: 의원·책방·흑점·북쪽 상회는 하오, 대장장이와 장터는 반말
const TONE = { 약방: 1, 헌책방: 1, 흑점: 1, blunt: 1, 장터: 2, 철방: 2 };
const JONG = c => (c.charCodeAt(0) - 0xAC00) % 28, CUT = c => String.fromCharCode(c.charCodeAt(0) - JONG(c)), VOW = c => Math.floor((c.charCodeAt(0) - 0xAC00) % 588 / 28), SETV = (c, v) => String.fromCharCode(c.charCodeAt(0) + (v - VOW(c)) * 28);
function speech(t, lv) {
  if (!lv) return t; const ban = lv === 2;
  return t.replace(/저희/g, '우리').replace(/([가-힣])습니까/g, (m, a) => a + (ban ? '어' : '소')).replace(/([가-힣 ])([가-힣])니다(?=[.,?]|$)/g, (m, a, b) => {
    if (b === '습') { if (!ban) return a + '소'; if (a === '싣') return '실어'; const v = VOW(a); return a + (JONG(a) !== 20 && (v === 0 || v === 8) ? '아' : '어'); }
    if (JONG(b) !== 17) return m; const s = CUT(b); if (b === '깁') return a + (ban ? '길어' : '길소'); if (b === '겁') return a + (ban ? '거야' : '거요');
    if (!ban) return a + (b === '입' && !JONG(a) ? '요' : s + '오'); if (b === '입' && !'직쌓'.includes(a)) return a + (JONG(a) ? '이야' : '야'); if (b === '답') return a + '대'; if (b === '랍') return a + '래'; if (b === '릅') return CUT(a) === '다' ? '달라' : a + '러'; if (b === '합') return a + '해';
    return a + ({ 20: SETV(s, 6), 8: SETV(s, 9), 18: SETV(s, 4), 11: SETV(s, 10) }[VOW(s)] || s); }).replace(ban ? /(지|군|고|데|게)요(?=[.,?]|$)/g : /$^/, '$1');
}
ECON.speech = speech; const lineOf = (P, sh, l, r) => speech(ECON.lane(P, l, r).text, TONE[sh.k === '상회' ? sh.house.tone : sh.k]);
const unq = s => { const m = String(s).match(/^"([^"]*)"$/); return m ? m[1] : s; };
// 물건을 집어 들었을 때: 물길의 형편이 주인의 입에서 나온다
const HOT_SAY = { seolsam: '임자가 급히 떠나면서 두고 갔소. 다시 오지는 않을 거요.', seolryeon: '꽃이 시들기 전에 팔아야 하오. 그래서 이 값이오.', bogeom: '칼집의 문장은 긁어냈소. 긁은 자국은 못 본 걸로 하시오.', yamyeong: '밤에 꺼내지 마시오. 알아보는 사람이 있을지도 모르니.' };
function why(P, V, sh, x) {
  if (x.merit != null) return x.left <= 0 ? '올해 몫은 벌써 받아 가지 않았나. 해가 바뀌면 오게.' : x.merit > (P.merit || 0) ? `그건 ${meritWord(x.merit)}${x.merit <= 3 ? '가' : '이'} 있어야 내주네. ${(P.merit || 0) < 1 ? '자네 이름 밑에는 아직 아무것도 없어.' : `자네는 이제 ${meritWord(P.merit)}뿐이야.`}` : `${meritWord(x.merit)}을 지우고 내주네. 그래도 되겠나.`;
  if (x.hot) return HOT_SAY[x.g];
  if (x.stray) return '이거? 배에서 내린 사람이 급하다고 넘긴 거야. 어디 것인지는 나도 몰라.';
  if (x.book != null) return '주인도 어디 것인지 모르오. 그러니 이 값이지.';
  if (sh.k === '골동품점' && x.fake != null) return x.g === 'bogeom' ? '전 왕조의 장군이 차던 것입니다. 이름은 닳았지만 첫 글자는 보이시지요.' : '바다 건너 왕가에서 나왔다고 합니다. 그렇게 들었습니다.';
  const g = GD[x.g]; if (g.smith && sh.smith && sh.smith.lv >= 3) return '우리 화로에서 나온 거야. 부러지면 가져와. 부러진 걸 본 적은 없지만.';
  return lineOf(P, sh, g.lane, V.r);
}
const priceNote = (P, V, x) => { if (!x.g || x.merit != null || x.hot || x.fake != null && x.stray) return ''; const la = ECON.lane(P, GD[x.g].lane, V.r), m = lctx(P, V.r).mod(GD[x.g].lane); if (GD[x.g].lane === 'local') return ''; if (m && m.k === 'free' || la.home && la.s) return '산지에 쌓여 헐하다'; if (la.home) return '산지 값'; if (la.s === 2) return '길이 끊겨 귀하다'; if (la.s === 1) return '요즘 올랐다'; return la.step >= 3 ? '먼 길을 왔다' : ''; };

// ---------- 가게 안에서 하는 일 ----------
const WLV = ['막쇠', '명병', '보검', '신병이기'];
function services(P, V, sh) {
  const e = st(P), i = I(), k = (G.REGIONS[V.r] || {}).price || 1, out = [], add = (id, n, d, cost, o = {}) => out.push(Object.assign({ id, n, d, cost, tag: cost ? money(cost) : '', can: (cost || 0) <= P.wealth }, o));
  if (sh.k === '약방') { if (e.pulse !== P.year) add('pulse', '맥을 짚어 달라고 한다', '몸이 어떤지 듣는다', 0.3 * k); if ((P.wounds || []).length) add('dress', '약첩을 짓고 상처를 다시 맨다', '낫는 날이 당겨진다', 2.2 * k); if (P.poison > 0) add('detox', '해독 탕약을 달인다', '하룻밤 걸린다', 4 * k); }
  if (sh.k === '철방') {
    if (P.weapon >= 1 && P.flags.sharp !== P.year) add('hone', '차고 있는 것을 맡겨 날을 세운다', '반나절 기다린다', 2.5 * k);
    for (const it of B.list(P, x => x.broken)) { const mail = B.def(it).use === 'mail', lv = it.lv || 0; if (!mail && lv > sh.smith.lv - (sh.smith.lv >= 3 ? 0 : 1)) { out.push({ id: 'none:' + it.id, n: `부러진 ${it.n}`, d: '이 집 화로로는 잇지 못한다고 한다', cost: 0, tag: '', can: false }); continue; } add('fix:' + it.id, mail ? `해진 ${J(it.n, '을를')} 깁는다` : `부러진 ${J(it.n, '을를')} 다시 잇는다`, mail ? '사흘 뒤에 찾는다' : '이은 자리에는 표가 남는다', (mail ? (it.g === 'gajuk' ? 3 : 22) : [1, 6, 320, 3000][lv]) * k); }
    if (sh.smith.lv >= 2 && !e.work.length) for (const it of B.list(P, x => GD[x.g] && GD[x.g].ore && !x.hot)) { const o = GD[it.g].ore; if (o === 2 && sh.smith.lv < 3) out.push({ id: 'none:' + it.id, n: `${J(it.n, '으로')} 맞춘다`, d: '이런 쇠는 불을 못 먹인다며 손을 내젓는다', cost: 0, tag: '', can: false }); else if (!out.some(x => x.ore === it.g)) add('forge:' + it.id, `${J(it.n, '으로')} ${J(B.arm(P), '을를')} 맞춘다`, '이듬해에 찾는다', (o === 2 ? 420 : 26) * k, { ore: it.g }); } }
  // 내 생업이 이 가게와 닿으면 대어 준다(2026-12-27 사용자: 생업과 가게가 이어지게). 한 해에 한 번, 단과 솜씨만큼 값을 받는다
  if (SUPPLY[sh.k] && e.supY !== P.year && P.age >= 13) {
    const C = LIFE.CALL, has = x => C && C.ids.includes(x), id = SUPPLY[sh.k].find(x => has(x) ? C.now(P, x) >= 0 || C.skill(P, x) >= 150 : P.career === x);
    if (id) { const mine = has(id), rung = Math.max(0, mine ? C.rung(P, id) : (P.career === id ? P.rung || 0 : 0)), sk = mine ? C.skill(P, id) : (P.skill || {})[id] || 0;
      add('supply', SUPPLY_N[id] || '내가 다룬 것을 이 집에 댄다', '한 해에 한 번, 쌓아 둔 것을 넘긴다', 0, { v: Math.round((1.2 + rung * 2.2) * k * (0.6 + Math.min(1.4, sk / 400)) * 10) / 10, cid: id });
      out[out.length - 1].tag = money(out[out.length - 1].v); } }
  if (sh.k === '상회') { const d = e.due.find(x => x.h === sh.house.id); if (d) add('pay', '달아 둔 외상을 갚는다', '장부의 줄을 지운다', d.v, {}); const job = B.list(P).find(x => x.job && x.job.r === V.r && x.job.h === sh.house.id); if (job) add('hand:' + job.id, `${job.job.fromN}에서 맡은 짐을 내놓는다`, '봉인을 보여 준다', 0);
    else if (!B.list(P).some(x => x.job) && e.jobY !== P.year && P.age >= 15 && sh.who.trust >= 0 && rngOf(P.seed + sh.key + P.year + 'job')() < 0.5) { const to = jobTo(P, V, sh); if (to) add('job', `${G.PLACES2[to.at].n}까지 짐 하나를 맡는다`, '삯은 거기서 받는다', 0, { to }); } }
  return out;
}
// 가게 갈래마다 받아 주는 생업
const SUPPLY = { 약방: ['herb', 'doctor'], 상회: ['merchant', 'herb'], 장터: ['farm', 'fisher', 'herb', 'cook'], 철방: ['smith'] };
const SUPPLY_N = { herb: '캐 온 약재를 넘긴다', doctor: '지어 둔 약을 넘긴다', merchant: '들여온 물건을 넘긴다', farm: '거둔 것을 넘긴다', fisher: '잡아 온 것을 넘긴다', cook: '담근 것과 말린 것을 넘긴다', smith: '벼린 것을 넘긴다' };
function jobTo(P, V, sh) { const r = rngOf(P.seed + sh.key + P.year + 'to'), l = Object.entries(G.PLACES2).filter(([id, p]) => p.t === '성' && p.r !== V.r && ECON.house(p.r) && (LN[sh.house.lanes[0]].run.slice(0, 3).some(x => x.includes(p.r)))); if (!l.length) return null; const [at, p] = pick(r, l); return { at, r: p.r, h: ECON.house(p.r).id, hn: ECON.house(p.r).n }; }

function pulse(P) {
  const w = (P.wounds || []).slice().sort((a, b) => b.lv - a.lv)[0], q = P.qn || {}, out = [];
  if (w) out.push(`${w.part ? w.part + ' 상처가' : '속에 든 멍이'} ${w.left > 6 ? '깊소. 해를 넘길 각오를 하시오.' : w.left > 2 ? '아물고는 있소. 두어 달은 무거운 것을 들지 마시오.' : '거의 닫혔소.'}`);
  if (P.poison > 0) out.push('맥 끝이 떨리오. 독이 남았소. 오늘 탕약을 드시오.');
  if (P.flags.crippled) out.push('단전에 손을 대도 울림이 없소. …내 약으로는 안 되오. 헛된 돈 쓰지 마시오.');
  else if ((q.ma || 0) >= 40) out.push('기운이 자꾸 위로 치받소. 요즘 화를 자주 내지 않소.');
  if (!out.length) out.push(P.age >= 60 ? '나이에 비하면 맥이 젊소. 겨울에 발만 따뜻하게 하시오.' : P.age < 16 ? '아픈 데는 없소. 더 자고 더 먹으시오.' : '탈 난 데가 없소. 이런 날은 내가 밑지는 날이오.');
  return out.join(' ');
}
const FORGE_N = ['한천', '낙성', '추수', '묵린', '청명', '설앵', '고운', '잔월', '유하', '백로'];

// 산 물건을 가방에 넣는다
function gain(P, sh, x, o = {}) {
  const from = sh.k === '창고' ? facOf(P).n : sh.k === '장터' ? '장터' : sh.n;
  if (x.sectPill) return B.add(P, null, from, { pillG: x.sectPill[1], n: x.sectPill[0], sect: 1 });
  const v = { paid: Math.round((o.v || 0) * 100) / 100 }; if (x.hot) v.hot = P.year; if (x.fake) v.fake = 1; if (x.merit != null) v.sect = 1; if (x.n && x.g) v.n = x.n;
  const it = B.add(P, x.g, from, v); if (x.hot) st(P).hot.push({ id: it.id, y: P.year }); return it;
}
function buyBook(P, sh, x) { const i = I(), dc = 45 + x.book * 8; if (x.fake) { if (LIFE.D) LIFE.D.fakeBook(P, [x.n, x.book, x.price], sh.n); return; } const def = i.pickArtDef(P, x.book); if (def && !i.artReq(P, def) && i.check(P, '학식', dc).ok) i.learn(P, def, '산 책으로 익히기 시작했다'); else if (def) LIFE.stashBook(P, def, dc, sh.n); }

// 화면에 줄 것. 순수한 자료만 넣는다
const whoOf = (P, w) => ({ name: w.name, role: w.role, sex: w.sex, age: P.year - w.born, rels: [], keeper: true, fid: w.fid || undefined });
function view(P, V, sh, stk, line, sel) {
  const e = st(P), hk = P.year + '|' + sh.key;
  return { view: 'shop', solo: V.list.length === 1, k: sh.k, n: sh.n, sign: sh.sign, who: whoOf(P, sh.who), line, sel: sel == null ? null : sel, purse: money(P.wealth), town: G.PLACES2[V.at] ? G.PLACES2[V.at].n : '', lane: V.r, inner: sh.k === '상회' ? inner(P, sh) : null, mad: e.mad === hk, creditOk: sh.k === '상회' && creditMax(P, sh) > 0,
    items: stk.map(x => { const g = x.g ? GD[x.g] : x, n = x.n || B.name(P, g); return { i: x.i, n, p: x.merit != null ? 0 : x.price, d: x.d || g.d, ...(x.art ? { art: x.art, ch: null } : B.pic(n, g)), tag: x.merit != null ? meritWord(x.merit) : money(x.price), can: x.merit != null ? x.left > 0 && x.merit <= (P.merit || 0) : x.price <= P.wealth, credit: sh.k === '상회' && x.price > P.wealth && x.price <= creditMax(P, sh), empty: !!x.empty, room: !!x.room, hag: !!x.hag, cut: !!x.cut, looked: x.looked || '', note: x.note || priceNote(P, V, x), merit: x.merit != null, tags: (g.tags || []).slice(0, 2), use: useWord(P, g), short: x.merit != null || x.empty || x.price <= P.wealth ? '' : `${money(Math.max(0.01, x.price - P.wealth))} 모자란다`, order: sh.k === '상회' && x.empty && !e.order.length }; }),
    svc: services(P, V, sh).map(s => ({ id: s.id, n: s.n, d: s.d, tag: s.tag, can: s.can })),
    bag: !TAKES[sh.k] ? [] : B.list(P).map(it => ({ it, o: ECON.offer(P, V, sh, it) })).sort((a, b) => (b.o ? b.o.v : -1) - (a.o ? a.o.v : -1)).map(({ it, o }) => ({ id: it.id, n: it.n, d: B.def(it).d || '', ...B.pic(it.n, B.def(it)), tag: o && o.v > 0 ? money(o.v) : it.worn ? '몸에 지녔다' : it.job ? '맡은 짐이다' : '받지 않는다', can: !!(o && o.v > 0), why: o && o.no || '' })) };
}
const useWord = (P, g) => ({ pill: '간직했다가 먹는다', heal: '다쳤을 때 쓴다', cure: '독에 당했을 때 쓴다', mend: '몸을 추스를 때 달인다', arm: ECON.versus(P, g), mail: `칼을 덜 깊이 맞는다. ${ECON.versus(P, g)}`, read: '읽을 거리다', hone: '병기의 날을 세운다', side: '늙음을 늦춘다고 한다' }[g.use] || (g.ore ? '좋은 철방에 맡길 쇠다' : '남에게 건네기 좋다'));
function creditMax(P, sh) { const e = st(P); if (e.due.length || P.age < 16) return 0; const m = P.member; return sh.who.trust * 60 + (m ? 20 + (m.rank || 0) * 40 : 0) + known(P) * 120 - bad(P) * 80; }

// ---------- 들른다 ----------
ECON.visit = function* (P, sell) { // sell: 소지품에서 팔기로 고른 물건. 가장 값을 쳐주는 집으로 바로 들어가 그 물건을 상에 올린다
  const V = shops(P), e = st(P), p = G.PLACES2[V.at]; let l = V.list;
  if (!l.length) { say(P, '이 근처에는 가게가 없다.', 'muted'); return; }
  const walk = V.at && V.at !== P.place; if (walk) say(P, `${LIFE.settledIn && LIFE.settledIn(P) || P.member && LIFE.indoors && LIFE.indoors(P) ? '하루 말미를 얻어 산을 내려갔다' : '장을 보러 길을 나섰다'}. ${J(p.n, '은는')} 장이 서는 날이었다.`);
  let cur = null, line = '', res = null, first = true, guard = 0, spent = 0;
  for (const k of Object.keys(e.got)) if (+k.split('|')[0] < P.year - 1) delete e.got[k]; for (const k of Object.keys(e.sold)) if (+k.split('|')[0] < P.year - 1) delete e.sold[k];
  { const it = sell && !P.auto && B.get(P, sell), t = it && ECON.takers(P, it), s = t && t.key && l.find(x => x.key === t.key); if (s) { first = false; cur = { sh: s, stk: stock(P, V, s), sel: null, pick: it.id }; line = talk(P, s, 'bag'); say(P, `${s.n}에 들렀다.`, 'muted'); } }
  while (guard++ < 200 && P.alive) {
    if (!cur) {
      if (!P.auto && l.length === 1 && l[0].open) { if (!first) return; res = { a: 'go', i: 0 }; } // 갈 곳이 하나면 거리를 거치지 않는다
      else if (!LIFE.AUTO.delegated(P)) res = yield { market: { view: 'street', town: p ? p.n : '', r: V.r, purse: money(P.wealth), first, note: line, list: l.map((s, i) => ({ i, k: s.k, n: s.n, sign: s.sign, open: s.open, why: s.why || '', known: s.who.deal > 0 })) } };
      if (P.auto || !res) { if (first) yield* auto(P, V, l); return; }
      first = false; line = '';
      if (res.a !== 'go') return;
      const s = l[res.i]; if (!s) continue; if (!s.open) { line = s.why; continue; }
      cur = { sh: s, stk: stock(P, V, s), sel: null }; const w = s.who, gone = w.name !== '전만석' && V.at === 'wuchang' && s.k === '상회' && w.heir && !w.deal; if (s.k === '흑점') e.black = 1;
      line = P.wealth < 0.5 && s.k !== '창고' ? talk(P, s, 'poor') : gone ? '"전 행수께서는 고향으로 내려가셨습니다. 이제 제가 장부를 봅니다."' : w.heir && !w.deal ? '"전 주인은 돌아가셨소. 이제 내가 봅니다."' : talk(P, s, w.deal > 0 ? 'again' : 'hi'); say(P, `${s.n}에 들렀다.`, 'muted'); continue;
    }
    const { sh, stk } = cur; res = yield { market: Object.assign(view(P, V, sh, stk, line, cur.sel), cur.pick ? { pick: cur.pick } : null) }; cur.pick = null; if (!res) return;
    if (res.a === 'leave') { line = talk(P, sh, 'out'); return; } if (res.a === 'back') { cur = null; line = ''; continue; }
    const x = stk.find(q => q.i === res.i);
    if (res.a === 'look' && x) { cur.sel = x.i; line = x.empty ? `"${lineOf(P, sh, GD[x.g].lane, V.r)}"` : `"${why(P, V, sh, x)}"`; continue; }
    line = (yield* act(P, V, sh, stk, x, res, cur)) || line;
    if (!P.alive) return;
  }
};
const drop = (stk, x) => { x.left--; if (x.left <= 0) stk.splice(stk.indexOf(x), 1); };
// 한 번의 행동. 화면과 자동 진행이 함께 쓴다. 주인의 대꾸를 돌려준다
const act = ECON.act = function* (P, V, sh, stk, x, res, cur = {}) {
  const e = st(P), i = I(), w = sh.who, hk = P.year + '|' + sh.key;
  const deal = v => { w.deal++; if (w.lastY !== P.year && v >= 2) { w.lastY = P.year; w.trust = Math.min(5, w.trust + 1); } e.lastY = P.year; };
  if (res.a === 'eye' && x) { // 가짜를 살핀다. 못 알아보면 못 알아본 채로 산다
    if (x.looked) return ''; const g = x.g ? GD[x.g] : { p: 10 }, dc = 45 + Math.min(35, Math.log10(1 + g.p) * 12); const st2 = (P.st.수읽기 || 0) >= (P.st.학식 || 0) ? '수읽기' : '학식', ok = i.check(P, st2, dc, P.realm * 3 + (P.career === 'merchant' ? 20 : 0), '물건을 살핀다').ok;
    x.looked = !ok ? '뒤집어 보고 냄새도 맡았지만 이상한 데를 찾지 못했다.' : x.fake ? (g.use === 'pill' ? '뿌리의 갈라진 틈에 아교가 말라붙어 있다. 두 토막을 이어 붙인 것이다.' : g.lv != null ? '녹이 고르다. 하루에 들인 녹이다.' : '손톱으로 긁자 물빛이 묻어났다.') : x.hot ? '물건은 진짜다. 묶은 끈 안쪽에 남의 집 도장이 반쯤 남아 있다.' : '흠잡을 데가 없다.';
    return x.fake && ok ? `주인이 내 손끝을 보다가 슬그머니 물건을 뒤로 물렸다.` : ''; }
  if (res.a === 'haggle' && res.cut != null && x && !x.hag && x.merit == null) { x.hag = 1; x.price *= res.cut; if (res.cut < 1) x.cut = 1; if (res.mad) e.mad = hk; return res.line || ''; } // v4에서는 주인과 몇 마디 주고받은 뒤 정해진 값이 온다(v4/haggle.js)
  if (res.a === 'haggle' && x && !x.hag && x.merit == null) {
    if (e.mad === hk) return talk(P, sh, 'no'); x.hag = 1;
    if (i.check(P, '지략', 48 - w.trust * 4 + (sh.k === '흑점' ? 10 : 0), known(P) * 3, '흥정').ok) { x.price *= 0.86; x.cut = 1; return talk(P, sh, 'yes') || '값이 조금 내려갔다.'; }
    if (P.R() < 0.4) e.mad = hk; return talk(P, sh, 'no'); }
  if (res.a === 'buy' && x && !x.empty) {
    if (x.merit != null) { if (x.left <= 0 || x.merit > (P.merit || 0)) return `"${why(P, V, sh, x)}"`; P.merit -= x.merit; e.got[P.year + '|fac'] = (e.got[P.year + '|fac'] || 0) + 1; const it = gain(P, sh, x); say(P, `${sh.n}에서 ${J(it.n, '을를')} 받았다. 공적 장부에서 ${J(meritWord(x.merit), '이가')} 지워졌다.`); for (const y of stk) y.left = (e.got[P.year + '|fac'] < ((P.member.rank || 0) >= 4 ? 2 : 1)) ? 1 : 0; w.deal++; cur.sel = null; return `${talk(P, sh, 'sold')} ${leftWord(P)}`; }
    const cr = res.credit && sh.k === '상회' && x.price <= creditMax(P, sh);
    if (x.price > P.wealth && !cr) return talk(P, sh, 'poor');
    if (cr) e.due.push({ h: sh.house.id, hn: sh.n, key: sh.key, v: Math.round(x.price * 110) / 100, y: P.year + 1, g: x.n || B.name(P, GD[x.g]) }); else P.wealth -= x.price;
    const gk = gotKey(P, sh, x.g || x.n); e.got[gk] = (e.got[gk] || 0) + 1; deal(x.price); drop(stk, x); if (x.left <= 0) cur.sel = null;
    if (x.book != null) { say(P, `${sh.n}에서 『${x.n}』을 ${money(x.price)}에 샀다.`); buyBook(P, sh, x); return talk(P, sh, 'sold'); }
    const it = gain(P, sh, x, { v: x.price }); say(P, cr ? `${sh.n}에서 ${J(it.n, '을를')} 외상으로 가져왔다. 장부에 내 이름과 이듬해 가을이라는 날짜가 적혔다.` : `${sh.n}에서 ${J(it.n, '을를')} ${money(x.price)}에 샀다.`);
    if (x.g === 'choo' && sh.k === '약방') { P.flags.chooBook = P.year; }
    return cr ? '"이름 옆에 손도장을 찍으시지요. 붓보다 이게 오래갑니다."' : talk(P, sh, 'sold'); }
  if (res.a === 'order' && x && x.empty && !e.order.length) { const v = x.price * 1.15, a = v / 3; if (a > P.wealth) return talk(P, sh, 'poor'); P.wealth -= a; const la = ECON.lane(P, GD[x.g].lane, V.r); e.order.push({ g: x.g, h: sh.house.id, hn: sh.n, key: sh.key, rest: v - a, a, y: P.year + 1, tries: 0, r: V.r }); deal(a); stk.splice(stk.indexOf(x), 1); cur.sel = null; say(P, `${sh.n}에 ${J(B.name(P, x.g), '을를')} 구해 달라 맡기고 먼저 ${J(money(a), '을를')} 치렀다.`); return `"${la.k === 'corner' ? '회합의 눈치를 봐야 하는 물건입니다. 그래도 해 보겠습니다.' : '길이 뚫리는 대로 사람을 보내겠습니다. 기다리는 것도 값에 든 셈 치십시오.'}"`; }
  if (res.a === 'sell') { const it = B.get(P, res.id), o = it && ECON.offer(P, V, sh, it); if (!o) return ''; if (!(o.v > 0)) return `"${o.no}"`; const n = it.n, sec = sectMade(P, it); B.take(P, res.id); P.wealth += o.v; const gk = gotKey(P, sh, it.g + it.n); e.sold[gk] = (e.sold[gk] || 0) + 1; say(P, `${sh.n}에 ${J(n, '을를')} 넘기고 ${J(money(o.v), '을를')} 받았다.`); if (sec && P.member) { e.leak = P.year; } return { 흑점: '"나는 이 물건을 못 봤소."', 철방: '"화로에 넣으면 다 같은 쇠야."' }[sh.k] || '값을 세어 상 위에 올려놓았다.'; }
  if (res.a === 'svc') return yield* serve(P, V, sh, res.id, deal);
  return '';
};
function* serve(P, V, sh, id, deal) {
  const e = st(P), i = I(), s = services(P, V, sh).find(z => z.id === id); if (!s) return ''; if (!s.can) return s.cost ? talk(P, sh, 'poor') : s.d + '.'; const w = sh.who;
  if (id !== 'pay') P.wealth -= s.cost || 0; const [k, ref] = id.split(':');
  if (k === 'pulse') { e.pulse = P.year; const t = pulse(P); say(P, `${sh.n}에서 맥을 짚었다. "${t}"`); return `"${t}"`; }
  if (k === 'dress') { i.treatWound(P, 0.6); deal(s.cost); say(P, `${sh.n}에서 상처를 다시 매고 약첩을 지어 왔다.`, 'ok'); return '"이레 동안은 칼도 술도 안 되오. 둘 중 하나를 고르라면 술을 끊으시오."'; }
  if (k === 'detox') { P.poison = 0; deal(s.cost); say(P, `${sh.n} 뒷방에서 탕약을 마시고 밤새 토했다. 새벽에야 손끝이 따뜻해졌다.`, 'ok'); return '"다 토했으니 산 거요. 죽 끓여 놨소."'; }
  if (k === 'hone') { P.flags.sharp = P.year; deal(s.cost); say(P, '맡긴 것을 해 질 녘에 찾았다. 날이 새로 서서 손에 착 붙었다.'); return '"엄지로 확인하지 마. 그러다 꿰맨 놈이 셋이야."'; }
  if (k === 'fix') { const it = B.get(P, ref); it.broken = 0; it.mended = (it.mended || 0) + 1; deal(s.cost); B.wear(P, it); if (it.lv != null) P.flags.sharp = P.year; say(P, B.def(it).use === 'mail' ? `${J(it.n, '을를')} 기워 다시 받쳐 입었다.` : `부러졌던 ${J(it.n, '을를')} 이어 받았다. 이은 자리에 머리카락 같은 금이 남았다.`, 'ok'); return it.lv != null ? '"또 부러지면 그 자리는 아닐 거야. 거기는 이제 제일 단단하니까."' : '"꿰맨 데를 또 찔리지는 마. 그건 솜씨가 아니라 운이니까."'; }
  if (k === 'forge') { const it = B.take(P, ref), o = GD[it.g].ore; e.work.push({ lv: o, ore: it.n, key: sh.key, sn: sh.n, smith: w.name, y: P.year + 1, at: V.at, w: B.arm(P) }); deal(s.cost); say(P, `${sh.n}에 ${J(it.n, '을를')} 맡겼다. ${J(w.name, '은는')} 내 손을 잡아 뒤집어 보고 굳은살 자리를 실로 쟀다.`, 'ok'); return '"이듬해 봄에 보내 주지. 재촉하면 늦어져."'; }
  if (k === 'supply') { e.supY = P.year; P.wealth += s.v; w.trust = Math.min(5, w.trust + 1); const C = LIFE.CALL;
    { const key = ((G.CALLING || {})[s.cid] || {}).sk, sk = key ? key[0] : s.cid; if (sk) P.skill[sk] = Math.min(1000, (P.skill[sk] || 0) + 6); }
    say(P, `${sh.n}에 내 것을 넘기고 셈을 받았다. 다음에도 받아 주겠다고 했다.`, 'ok'); return '"물건은 늘 같은 데서 받는 게 편하지. 다음 철에도 들고 오시오."'; }
  if (k === 'pay') { const d = e.due.find(x => x.h === sh.house.id); if (d.v > P.wealth) return talk(P, sh, 'poor'); P.wealth -= d.v; e.due.splice(e.due.indexOf(d), 1); w.trust = Math.min(5, w.trust + 1); say(P, `${sh.n}의 외상을 갚았다. 행수가 장부의 내 이름 위에 붉은 줄을 그었다.`, 'ok'); return '"날짜보다 먼저 오셨군요. 적어 두겠습니다."'; }
  if (k === 'job') { const to = s.to, it = B.add(P, { g: 'job', n: '봉인한 궤짝', tags: [], q: '하품' }, sh.n, { job: { at: to.at, toN: G.PLACES2[to.at].n, r: to.r, h: to.h, shop: to.hn, fromN: sh.n, key: sh.key, by: P.year + 3, pay: 6 + rngOf(P.seed + sh.key + P.year)() * 10 } }); e.jobY = P.year; say(P, `${sh.n}에서 ${G.PLACES2[to.at].n} ${to.hn}에 전할 궤짝 하나를 맡았다. 붉은 밀랍에 배 모양 도장이 찍혀 있었다.`); return '"흔들면 소리가 날 겁니다. 무슨 소리인지는 궁금해하지 마시고요. 세 해 안에만 닿으면 됩니다."'; }
  if (k === 'hand') { const it = B.take(P, ref), j = it.job; P.wealth += j.pay; w.trust = Math.min(5, w.trust + 1); const kp = e.keep[j.key]; if (kp) kp.trust = Math.min(5, kp.trust + 2); say(P, `${j.fromN}에서 맡은 궤짝을 ${sh.n}에 내놓았다. 행수가 봉인을 등불에 비추어 보고 삯으로 ${J(money(j.pay), '을를')} 내주었다.`, 'ok'); return '"봉인이 그대로군요. 열어 보고 싶으셨을 텐데요."'; }
  return '';
}

// ---------- 화면 없이 고를 때 ----------
function* auto(P, V, l) {
  const e = st(P), at = k => l.find(s => s.k === k && s.open), run = function* (sh, f) { if (!sh) return; const stk = stock(P, V, sh); yield* f(sh, stk); }, purse = P.wealth, cap = () => P.wealth - purse * 0.62;
  const buy = function* (sh, stk, f) { const x = stk.find(y => !y.empty && !y.fake && y.g && y.price <= cap() && f(GD[y.g], y)); if (x) yield* act(P, V, sh, stk, x, { a: 'buy' }); return x; };
  yield* run(at('약방'), function* (sh, stk) { for (const id of ['detox', 'dress']) if (services(P, V, sh).some(s => s.id === id && s.can)) yield* serve(P, V, sh, id, () => { sh.who.deal++; }); if (P.realm >= 1 && !B.has(P, 'geumchang')) yield* buy(sh, stk, g => g.id === 'geumchang'); });
  yield* run(at('철방'), function* (sh, stk) { const fix = services(P, V, sh).find(s => s.id.startsWith('fix') && s.can); if (fix) yield* serve(P, V, sh, fix.id, () => { sh.who.deal++; }); if (P.realm >= 1) { const x = yield* buy(sh, stk, g => g.lv > (P.weapon || 0)); if (x) { const it = B.list(P, z => z.g === x.g).pop(); if (it) yield* B.use(P, it.id); } if (!P.flags.armor) { const y = yield* buy(sh, stk, g => g.use === 'mail'); if (y) { const it = B.list(P, z => z.g === y.g).pop(); if (it && !it.worn) yield* B.use(P, it.id); } } } });
  yield* run(at('상회'), function* (sh, stk) { const d = services(P, V, sh).find(s => s.id.startsWith('hand')); if (d) yield* serve(P, V, sh, d.id, () => {}); if (P.realm >= 1 && P.arts.length) { const x = yield* buy(sh, stk, (g, y) => g.use === 'pill' && !(P.pillAte || {})[g.n] && LIFE.pillOver(P.realm, g.g) <= 0); if (x) { const it = B.list(P, z => z.g === x.g).pop(); if (it) yield* B.use(P, it.id); } }
    const dear = (P.bonds || []).find(n => n.alive !== false && (n.rels || []).some(r => ['배우자', '정인'].includes(r))); if (dear && P.R() < 0.5) yield* buy(sh, stk, g => g.tags.includes('장신구') || g.tags.includes('옷감')); });
}

// 거래 장부: 맡기고 기다리는 것, 갚을 것, 낯이 익은 집. 소지품 화면(ui/bagui.js)이 읽는다. 여기서 새 사람을 만들거나 난수를 쓰지 않는다
ECON.book = function (P) {
  const e = st(P), late = (P.month || 1) > 3, spring = y => y <= P.year && late ? '이듬해 봄' : when(y, '봄'), when = (y, s) => (y <= P.year ? '올해 ' : y === P.year + 1 ? '이듬해 ' : '몇 해 뒤 ') + s, town = key => (G.PLACES2[String(key).split(':')[0]] || {}).n || '', out = [];
  for (const d of e.due) out.push({ k: 'due', n: `${d.hn}에 달아 둔 외상`, d: `${d.g} 값이다. ${when(d.y, '가을')}에 점원이 받으러 온다. 그 전에 가게에서 갚을 수 있다`, tag: money(d.v), hot: d.y <= P.year });
  for (const o of e.order) out.push({ k: 'order', n: `${J(B.name(P, o.g), '을를')} 구해 달라고 했다`, d: `${o.hn}에서 ${spring(o.y)}에 들고 온다. 그때 남은 값을 못 치르면 먼저 낸 돈도 돌려받지 못한다`, tag: money(o.rest) });
  for (const w of e.work) out.push({ k: 'work', n: `${J(w.ore, '으로')} ${J(w.w, '을를')} 맞췄다`, d: `${w.sn}에 맡겼다. ${spring(w.y)}에 다 된다`, tag: '값은 치렀다' });
  const ban = Object.entries(e.ban || {}).filter(([, y]) => y >= P.year).map(([h]) => (G.ECON_HOUSES.find(x => x.id === h) || {}).n).filter(Boolean);
  for (const n of ban) out.push({ k: 'ban', n: `${n}의 문은 닫혔다`, d: '떼어먹은 외상을 아직 기억한다' });
  const kp = Object.entries(e.keep).filter(([, x]) => x && x.trust >= 2 && !(x.died && x.died <= P.year)).sort((a, b) => b[1].trust - a[1].trust).slice(0, 4);
  for (const [key, x] of kp) { const k = key.split(':').pop(); if (k === '창고') continue; out.push({ k: 'keep', n: `${town(key)} ${k}의 ${x.name}`, d: [k === '상회' ? '안채까지 들여보내 준다' : '', x.trust >= 3 ? '나에게는 값을 조금 덜 부른다' : k === '상회' ? '' : '흥정이 전보다 잘 통한다'].filter(Boolean).join('. '), tag: k === '상회' && creditMax(P, { who: x }) > 0 ? '외상이 된다' : '' }); }
  return out;
};
// 생업이 닿는 가게와 올해 댔는지. { shop: ['약방'], done }
ECON.supplyAt = P => {
  const C = LIFE.CALL, mine = x => C && C.ids.includes(x) ? C.now(P, x) >= 0 || C.skill(P, x) >= 150 : P.career === x, l = Object.keys(SUPPLY).filter(k => SUPPLY[k].some(mine)); if (!l.length || P.age < 13) return null;
  const e = st(P), keep = Object.assign({}, e.keep), at = shops(P).list.filter(x => x.open).map(x => x.k); e.keep = keep; // 어느 가게가 있는지만 본다. 이때 생긴 주인은 남기지 않는다
  return { shop: l.filter(k => at.includes(k)), far: l, done: e.supY === P.year };
};

// ---------- 들를 까닭 ----------
// 기회 추첨(engine/life.js opportunity)이 묻는다: 지금 가게에 갈 까닭이 있는가
ECON.wants = function (P) {
  const e = st(P); if (P.wealth < 0.6 && !(P.merit >= 4)) return false; if (e.lastY === P.year) return false;
  if ((P.wounds || []).length || P.poison > 0 || B.list(P).some(x => x.broken || x.job && x.job.r === P.region) || e.due.length) return true; return P.R() < 0.5;
};
ECON.whyGo = function (P) { const e = st(P), l = B.list(P), b = l.find(x => x.broken), j = l.find(x => x.job && x.job.r === P.region); return j ? `${j.job.shop}에 전할 궤짝이 있다` : b ? `${B.def(b).use === 'mail' ? '해진' : '부러진'} ${J(b.n, '을를')} 고쳐야 한다` : P.poison > 0 ? '독을 풀 약이 필요하다' : (P.wounds || []).length ? '상처에 쓸 약이 떨어졌다' : e.due.length ? `${e.due[0].hn}의 외상이 남아 있다` : ECON.names(P).join(' · '); };

// ---------- 해마다 ----------
const BACK = { 강직: ['"받은 채로 두면 잠이 안 온다." 쪽지에는 그 한 줄뿐이었다.', '"셈은 맞춰야 한다"는 말과 함께였다.'], 인선: ['"지난번 것을 볼 때마다 생각이 났습니다."', '"별것 아닙니다. 따뜻할 때 쓰십시오."'], 중용: ['"마침 하나가 더 있어서 보냅니다."'], 반골: ['"공짜 아니다. 다음에 술 사라."', '포장도 없이 새끼줄로 묶어 보냈다.'], 유아: ['"내 것이 더 좋은 것일 거다"라고 적혀 있었다.'] };
ECON.month = function* (P, mo) {
  if (!P.alive || P.jail || P.captivity || P.age < 8) return; const e = st(P), i = I();
  if (mo === 1) { e.mods = e.mods.filter(m => m.until >= P.year); wear(P); }
  if (mo === 3) { yield* arrive(P); }
  if (mo === 6 && e.hot.length) yield* owner(P);
  if (mo === 8) news(P);
  if (mo === 10 && e.due.length) yield* due(P);
  if (ECON.tale && P.alive) yield* ECON.tale(P, mo);
};
// 싸움으로 상한 해에는 속갑도 상한다
function wear(P) { const it = B.sync(P).items.find(x => x.worn && B.def(x).use === 'mail'); if (!it || it.n === '천잠보의') return; const hit = (P.wounds || []).some(w => w.y >= P.year - 1 && w.k !== '내상'); if (hit && P.R() < (it.g === 'gajuk' ? 0.4 : 0.15)) { B.off(P, it); it.broken = P.year; say(P, `벗어 보니 ${it.n}의 옆구리가 길게 터져 있었다. 철방에 맡기기 전에는 입을 수 없다.`, 'muted'); } }
function* arrive(P) {
  const e = st(P), i = I();
  for (const o of e.order.slice()) { if (o.y > P.year) continue; const la = ECON.lane(P, GD[o.g].lane, o.r), n = B.name(P, o.g), kp = e.keep[o.key];
    if (la.s === 2 && !la.home && o.tries < 1) { o.tries++; o.y = P.year + 1; say(P, `${o.hn}에서 서신이 왔다. "길이 아직 막혀 있습니다. 한 해만 더 기다려 주십시오."`, 'muted'); continue; }
    e.order.splice(e.order.indexOf(o), 1);
    if (la.s === 2 && !la.home) { P.wealth += o.a; say(P, `${o.hn}에서 사람이 와서 맡긴 돈을 그대로 돌려주었다. ${J(n, '을를')} 실은 짐은 끝내 오지 않았다고 했다.`, 'muted'); continue; }
    if (P.wealth < o.rest) { say(P, `${o.hn}의 점원이 ${J(n, '을를')} 들고 왔다. 남은 값을 치를 돈이 없었다. 점원은 보자기를 도로 묶었고, 먼저 낸 돈은 돌아오지 않았다.`, 'ng'); if (kp) kp.trust = Math.max(0, kp.trust - 1); continue; }
    P.wealth -= o.rest; B.add(P, o.g, o.hn, { paid: o.a + o.rest }); if (kp) kp.trust = Math.min(5, kp.trust + 1); say(P, `구해 달라던 ${J(n, '을를')} 싸 들고 ${o.hn}의 점원이 찾아왔다. 문 앞에서 내 이름을 두 번 확인했다. 남은 값 ${J(money(o.rest), '을를')} 치르고 받았다.`, 'ok'); }
  for (const w of e.work.slice()) { if (w.y > P.year) continue; e.work.splice(e.work.indexOf(w), 1);
    const nm = FORGE_N[hash(P.seed + w.sn + w.y) % FORGE_N.length], lv = w.lv === 2 ? 2 : 1, it = B.add(P, lv === 2 ? 'bogeom' : 'myeong', w.sn, { n: `${w.ore} ${w.w} 「${nm}」`, made: w.smith });
    say(P, `${w.sn}에서 맡긴 것이 다 되었다. ${J(w.smith, '이가')} 천을 걷고 나서 한동안 손을 떼지 않았다. 날 뿌리에 「${nm}」 두 글자가 작게 새겨져 있었다. "이름은 내가 붙였어. 싫으면 갈아 없애."`, 'big'); if (lv > (P.weapon || 0)) yield* B.use(P, it.id); }
  for (const b of e.back.slice()) { if (b.y > P.year) continue; e.back.splice(e.back.indexOf(b), 1); const n = (P.bonds || []).find(x => x.id === b.id); if (!n || n.alive === false) continue; const nat = LIFE.BOARD ? LIFE.BOARD.nature(n) : '중용', it = B.add(P, b.g, n.name), l = BACK[nat] || BACK.중용; say(P, `${J(n.name, '이가')} 보낸 꾸러미가 왔다. 안에 ${J(it.n, '이가')} 들어 있었다. ${l[(n.backN = (n.backN || 0) + 1) % l.length]}`, 'bond'); }
  for (const it of B.list(P, x => x.job && x.job.by < P.year)) { const j = it.job, kp = e.keep[j.key]; B.take(P, it.id); if (kp) kp.trust = Math.max(-1, kp.trust - 2); say(P, `${j.fromN} 사람이 찾아와 전하지 못한 궤짝을 도로 가져갔다. 봉인을 살펴보고는 "기다리던 쪽에서 문을 닫았습니다"라고만 했다.`, 'ng'); }
  if (e.leak && P.member && P.year - e.leak <= 1) { const f = facOf(P); if (P.R() < 0.35) { e.leak = 0; P.merit = Math.max(0, (P.merit || 0) - 20); say(P, `${f.n}의 도장이 찍힌 물건이 시중에서 나왔다. 어른이 나를 불러 그 물건을 상 위에 놓고 아무 말도 하지 않았다. 한 식경 뒤에 나가 보라고 했다. 공적 장부의 내 줄이 짧아졌다.`, 'ng'); } }
}
// 외상 갚을 날
function* due(P) {
  const e = st(P), i = I(), d = e.due.find(x => x.y <= P.year); if (!d) return; const kp = e.keep[d.key], can = P.wealth >= d.v, h = d.h;
  const o = [can ? [`${J(money(d.v), '을를')} 세어 상 위에 놓는다`, '', 'pay'] : [`가진 것을 다 내놓고 나머지는 이듬해 가을까지 달라고 한다`, '', 'part'], d.late ? null : ['「올해는 작황이 나빴소. 한 해만 미룹시다.」', '이자가 붙는다', 'late'], ['「그런 돈을 쓴 기억이 없소.」', '이 상회와는 끝이다', 'deny']].filter(Boolean);
  const text = `해 질 녘에 ${d.hn}의 점원이 문 앞에 섰다. 옆구리에 낀 장부를 펴서 손도장이 찍힌 자리를 보여 주었다. ${d.g} 값이었다. "${d.late ? '작년에도 저였습니다. 올해는 받아 오라 하십니다.' : '약속하신 가을입니다.'}"`;
  let c = 0; if (!LIFE.AUTO.delegated(P)) c = yield { ask: '외상 갚을 날', text, month: P.month, options: o.map(x => [x[0], x[1]]) }; const k = (o[c] || o[0])[2]; say(P, text); say(P, `▸ ${(o[c] || o[0])[0]}`, 'pick'); e.due.splice(e.due.indexOf(d), 1);
  if (k === 'pay') { P.wealth -= d.v; if (kp) kp.trust = Math.min(5, kp.trust + 1); say(P, '점원은 두 번 세고 나서 붓에 붉은 먹을 찍었다. "행수께서 안부 전하라 하셨습니다. 갚으신 분께만 전하라고요."', 'ok'); }
  else if (k === 'part') { const v = P.wealth * 0.8; P.wealth -= v; d.v = (d.v - v) * 1.1; d.y = P.year + 1; d.late = 1; e.due.push(d); say(P, '점원은 동전까지 세었다. "이만큼은 받은 걸로 적겠습니다. 저도 돌아가서 할 말이 있어야 하니까요."', 'muted'); }
  else if (k === 'late') { d.v *= 1.2; d.y = P.year + 1; d.late = 1; e.due.push(d); if (kp) kp.trust = Math.max(0, kp.trust - 1); say(P, '점원은 적으면서 한 번도 나를 보지 않았다. 돌아가는 뒷모습이 골목 끝에서 한 번 멈추었다가 다시 갔다.', 'muted'); }
  else { if (kp) kp.trust = -2; (e.ban = e.ban || {})[h] = P.year + 12; i.addFame(P, 12, 'infamy'); P.align = Math.max(-100, (P.align || 0) - 2); say(P, '점원이 장부의 손도장과 내 손을 번갈아 보았다. "알겠습니다. 그렇게 적겠습니다." 그해 겨울부터 그 상회의 문은 내 앞에서 열리지 않았다.', 'ng'); }
}
// 흑점에서 산 물건의 임자가 찾아온다
function* owner(P) {
  const e = st(P), i = I(); e.hot = e.hot.filter(h => P.year - h.y <= 6 && B.get(P, h.id)); const h = e.hot.find(x => x.y < P.year); if (!h || P.R() > 0.22) return; const it = B.get(P, h.id); e.hot.splice(e.hot.indexOf(h), 1); const n = i.makeNpc(P, it.lv != null ? '칼을 잃은 집안의 가신' : '약재를 잃은 상단의 호위', null, { age: 41 }), v = Math.max(20, B.def(it).p * 0.35);
  const text = `객잔에서 저녁을 먹는데 맞은편에 ${J(n.name, '이가')} 앉았다. 허락을 구하지는 않았다. ${n.sex === 'f' ? '그 여자는' : '그는'} 내 짐을 턱으로 가리켰다. "${it.lv != null ? '칼집에 긁은 자국이 있을 겁니다. 그 밑에 우리 주인어른 성이 있소.' : '그 함 바닥에 불에 탄 자리가 있을 겁니다. 내 아우가 그 짐을 지키다 죽었소.'}"`;
  const o = [[`함을 열어 ${J(it.n, '을를')} 돌려준다`, '', 'give'], P.wealth >= v ? [`「나도 돈을 치렀소. ${J(money(v), '을를')} 더 낼 테니 이걸로 끝냅시다.」`, '', 'pay'] : null, ['「잘못 보셨소. 이건 내가 산 물건이오.」', '', 'lie'], ['젓가락을 놓고 일어선다', '비무', 'fight']].filter(Boolean);
  let c = 0; if (!LIFE.AUTO.delegated(P)) c = yield { ask: '물건의 임자', text, month: P.month, who: n, npc: n, options: o.map(x => [x[0], x[1]]) }; else c = o.findIndex(x => x[2] === (P.align >= 0 ? 'give' : 'lie')); const k = (o[c] || o[0])[2]; say(P, text); say(P, `▸ ${(o[c] || o[0])[0]}`, 'pick');
  if (k === 'give') { B.take(P, it.id); i.addFame(P, 12); P.align = Math.min(100, (P.align || 0) + 3); i.meet(P, n, '아는 사람'); n.bond = Math.max(n.bond || 0, 12); say(P, `${J(n.name, '은는')} 함을 받아 바닥을 쓸어 보았다. 그러고는 내 밥값을 치르고 나갔다. 문 앞에서 허리를 깊이 숙였다.`, 'ok'); }
  else if (k === 'pay') { P.wealth -= v; it.hot = 0; if (it.pill) it.pill.hot = 0; say(P, `${J(n.name, '은는')} 은자를 세지 않고 소매에 넣었다. "주인어른께는 못 찾았다고 하겠소. 나도 이 짓이 지겹소."`, 'act'); }
  else if (k === 'lie') { if (i.check(P, '지략', 55, 0, '시치미').ok) say(P, `${J(n.name, '은는')} 내 눈을 오래 들여다보다가 일어났다. 찻잔은 입도 대지 않은 채였다.`, 'muted'); else { i.addFame(P, 25, 'infamy'); say(P, `"그럼 열어 보시오." 나는 열지 않았다. ${J(n.name, '은는')} 고개를 끄덕이고 나갔다. 이튿날 객잔 주인이 방을 비워 달라고 했다. 내 이름이 그 상단의 장부에 올랐다는 말도 들었다.`, 'ng'); } }
  else { const r = yield* i.fight(P, n, { lethal: false }); if (!P.alive) return; if (r && r.win) { i.addFame(P, 20, 'infamy'); say(P, `${J(n.name, '은는')} 팔을 감싸 쥐고 계단을 내려갔다. 물건은 남았다. 저녁은 다 식어 있었다.`, 'muted'); } else { B.take(P, it.id); say(P, `${J(n.name, '은는')} 쓰러진 나를 넘어가 짐을 풀고 제 물건만 꺼내 갔다. 다른 것에는 손도 대지 않았다.`, 'ng'); } }
}
// 물길이 바뀐 해: 장에서 들은 말 한 줄. 상관있는 사람에게만, 몇 해에 한 번
const HEARD = { nopa: 1, massacre: 1, fall: 1, taken: 1, flood: 1, war: 1, wa: 1, corner: 1, robbed: 1, ill: 1 };
function news(P) {
  const e = st(P), r = P.region; let told = false; const care = P.career === 'merchant' || P.biz || (P.estate || []).length || facOf(P) && ['escort', 'gang', 'bandit'].includes(facOf(P).lad) || Object.values(e.keep).some(k => k.deal > 0);
  for (const l of Object.keys(LN)) { if (l === 'local') continue; const la = ECON.lane(P, l, r), was = e.lane[l]; e.lane[l] = la.s; if (told || was == null || la.s <= was || !HEARD[la.k] || !care || la.step > 3 || P.year - (e.newsY || -9) < 3) continue; told = true; e.newsY = P.year;
    const g = Object.values(GD).filter(x => x.lane === l && x.tags.includes('귀함')).sort((a, b) => a.p - b.p)[0]; const w = Object.entries(e.keep).find(([k, v]) => v.deal > 0 && k.startsWith(P.place + ':') && !/창고$/.test(k)); say(P, `${w ? `${w[1].role} ${J(w[1].name, '이가')} 나를 보더니 고개부터 저었다.` : '장터에서 짐꾼 둘이 빈 지게를 지고 앉아 있었다.'} "${speech(la.text, w ? TONE[w[0].split(':')[1]] : 2)}"${g && !la.home ? ` ${B.name(P, g)} 값패를 새로 써 붙이고 있었다.` : ''}`, 'world'); }
}

// ---------- 선물 ----------
// 돈으로 정을 사는 셈이 되지 않게: 값이 아니라 그 사람에게 맞는지로 정이 움직인다. 한 해에 두 번은 듣지 않고, 사이에 넘치는 물건은 도리어 멀어지게 한다
const SCHOLAR = /학자|서생|훈장|문사|선비|서기/, MEDIC = /의원|약방|약초|의녀/, POISON = /당가|오독|만독/;
ECON.giftFit = function (P, n, it) {
  const d = B.def(it), t = it.tags || [], a = n.age || 30, has = (...l) => (n.rels || []).some(r => l.includes(r)), who = (n.role || '') + (n.org || '') + (n.career || ''); let s = 0, k = 'plain';
  if (LIFE.npcInfo && !n.likes) { try { LIFE.npcInfo(P, n); } catch (x) { /* 아직 살펴지지 않은 사람 */ } }
  if (n.likes && (d.likes || []).includes(n.likes)) { s = 3; k = 'like'; }
  else if (a < 13) { s = t.includes('장난감') || t.includes('먹을것') ? 3 : t.includes('책') ? 0 : -1; k = s > 0 ? 'child' : 'plain'; }
  else if (SCHOLAR.test(who) && t.includes('책') || MEDIC.test(who) && t.includes('약재') || POISON.test(who) && t.includes('독약재')) { s = 2; k = 'trade'; }
  else if (has('배우자', '정인', '혼약', '마음에 둔 사람') && (t.includes('장신구') || t.includes('옷감'))) { s = 2; k = 'heart'; }
  else if ((n.realm || 0) >= 1 && t.includes('병기') && !it.broken) { s = 2; k = 'arm'; }
  else if ((n.realm || 0) >= 1 && t.includes('갑옷')) { s = 2; k = 'arm'; }
  else if (a >= 50 && (t.includes('차') || t.includes('약재'))) { s = 2; k = 'elder'; }
  else if (t.includes('술') || t.includes('차') || t.includes('먹을것')) { s = 1; k = 'share'; }
  else if (t.includes('독약재') || t.includes('장난감') || it.broken) { s = -1; k = 'odd'; }
  if (it.broken) { s = -1; k = 'odd'; }
  const heavy = d.p >= 30 && (n.bond || 0) < 35 && !has('스승', '사부', '아버지', '어머니', '배우자', '자식', '제자'); return { s, k, heavy, d };
};
const said = (P, n, a) => a[(n.giftN = (n.giftN || 0) + 1) % a.length];
const LINES = {
  like: { 강직: ['{n|은는} 받아 들고 한참 말이 없었다. "…이건 어떻게 알았나."', '"쓸데없는 데 돈을 쓰는군." 그러면서 제일 안쪽 선반에 올려놓았다.'], 인선: ['{n|의} 얼굴이 먼저 웃었다. "이걸 기억하고 계셨어요?"', '{n|은는} 풀자마자 옆 사람을 불러 보여 주었다.'], 중용: ['"마침 떨어진 참이었는데." {n|은는} 바로 풀어 보았다.', '{n|은는} 두 손으로 받았다. "이건 사양 못 하겠군."'], 반골: ['"뭐냐, 이거. 진짜 주는 거냐?" 대답도 하기 전에 품에 넣었다.', '{n|은는} 휘파람을 불었다. "너 나 좀 아는구나."'], 유아: ['"내 취향을 아는 놈이 하나는 있군."', '{n|은는} 돌려 보며 흠을 찾다가 끝내 못 찾았다.'] },
  trade: { x: ['{n|은는} 냄새를 맡고 빛에 비추어 보더니 갑자기 말이 빨라졌다. 나는 절반도 못 알아들었다.', '"이건 어디 것인가. 아니, 말하지 말게. 맞혀 보겠네."'] },
  heart: { x: ['{n|은는} 바로 해 보지 않고 도로 쌌다. 저녁에 다시 보니 하고 있었다.', '"이런 걸 고르는 데 얼마나 서 있었어요?" 나는 잠깐이라고 했다.', '{n|은는} 빛에 대 보다가 등을 돌렸다. "거기, 좀 매어 줘요."'] },
  arm: { x: ['{n|은는} 무게부터 가늠했다. 두어 번 휘둘러 보고 나서야 고맙다고 했다.', '"네가 쓸 것은 있고?" 있다고 하자 그제야 받았다.'] },
  child: { x: ['받자마자 뛰어나갔다. 담 너머에서 다른 아이를 부르는 소리가 났다.', '{n|은는} 하나를 꺼내 나에게 먼저 주었다.', '고맙다는 말은 어미가 등을 밀고 나서야 나왔다.'] },
  elder: { x: ['"늙은이한테 돈 쓰지 말라니까." 말은 그렇게 하면서 물부터 올렸다.', '{n|은는} 봉지 냄새를 맡고 눈을 감았다. 옛날에 같은 것을 준 사람이 있었다고 했다.'] },
  share: { x: ['받은 자리에서 풀었다. 해가 질 때까지 둘이 비웠다.', '"혼자 먹으라고 준 건 아니지?" {n|은는} 잔을 하나 더 꺼내 왔다.'] },
  plain: { 강직: ['"고맙네." {n|은는} 상 한쪽에 가지런히 놓아두었다.'], 인선: ['{n|은는} 잘 쓰겠다고 두 번 말했다.'], 중용: ['{n|은는} 웃으며 받아 옆에 두었다. 이야기는 곧 다른 데로 갔다.'], 반골: ['"이걸 어디에 쓰라고." 그래도 받기는 받았다.'], 유아: ['{n|은는} 한 번 보고 아랫사람에게 넘겼다.'] },
  odd: { x: ['{n|은는} 물건과 나를 번갈아 보았다. "…나한테 주는 거 맞소?"', '받기는 했다. 어디 두어야 할지 몰라 한참 들고 있었다.'] },
};
const REFUSE = { 강직: ['{n|은는} 보자기를 풀지도 않고 밀어 놓았다. "이런 걸 받으면 다음에 자네한테 바른말을 못 하네."', '"도로 넣게. 받을 까닭이 없는 물건이야."'], 인선: ['"이건 너무 무거워요. 마음만 받을게요." 두 손으로 돌려주었다.'], 중용: ['{n|은는} 값을 짐작하는 눈이었다. "내가 자네한테 해 줄 것이 있나 보군. 먼저 말해 보게." 없다고 하자 고개를 저으며 돌려주었다.'], 반골: ['"뭘 시키려고?" {n|은는} 물건을 도로 내 품에 찔러 넣었다. "술이나 사."'], 유아: null };
const fillN = (n, t) => t.replace(/\{n\|([가-힣]+)\}/g, (m, p) => p === '의' ? n.name + '의' : J(n.name, p));
const giftLine = (P, n, k, nat) => { const L = LINES[k], a = L[nat] || L.x || L.중용; return fillN(n, said(P, n, a)); };
// 가는 길에 살 수 있는 것: 그 고을 장터와 상회의 앞줄
function onTheWay(P) { const V = shops(P), out = []; for (const sh of V.list) if (['장터', '상회'].includes(sh.k) && sh.open) for (const x of stock(P, V, sh)) if (x.g && !x.empty && !x.room && GD[x.g].use !== 'heal' && x.price <= P.wealth && !['sutdol', 'mukcheol', 'bincheol', 'dansa'].includes(x.g)) out.push({ V, sh, x }); return out.sort((a, b) => a.x.price - b.x.price); }
ECON.canGift = (P, hand) => !hand && P.wealth >= 0.3 || B.list(P, x => !x.job && !x.worn).length > 0;
ECON.gift = function* (P, n, open = '', extra = null) { // extra: 병장기·땅·돈·영약·무공(v2/engine/systems/giving.js). 같은 창에 함께 놓고, 그것을 고르면 그쪽으로 넘긴다
  const e = st(P), i = I(), nat = LIFE.BOARD ? LIFE.BOARD.nature(n) : '중용', mine = B.list(P, x => !x.job && !x.worn), way = P._hand9 ? [] /* 얼굴을 맞댄 자리에서는 가진 것만 건넨다(v4/bond.js) */ : onTheWay(P), pre = P._givePick; let c = null; P._givePick = null;
  const seen = new Set(), road = way.filter(w => !seen.has(w.x.g) && seen.add(w.x.g)).filter((w, k, a) => k < 4 || k >= a.length - 4);
  if (extra) for (const x of extra.bag) { const k = mine.findIndex(y => x.src === y.id); if (k >= 0) mine.splice(k, 1); }
  if (!mine.length && !road.length && !extra) { say(P, `${open}빈손으로 온 것이 마음에 걸렸지만 줄 만한 것이 없었다.`, 'muted'); return; }
  if (!LIFE.AUTO.delegated(P)) c = yield { _mt: extra ? 'gv_pick' : undefined, market: { view: 'gift', pick: pre ? 'b' + ((extra && extra.bag.find(x => x.src === pre) || {}).id || pre) : null, title: extra ? '무엇을 줄까' : undefined, say: extra ? extra.say : undefined, who: n, purse: money(P.wealth), hint: ((LIFE.knowOf ? LIFE.knowOf(P, n) : n.know || 1) >= 3 || n.lk9) && n.likes ? n.likes : null, bag: (extra ? extra.bag : []).concat(mine.map(it => { const d = B.def(it); return { id: it.id, n: it.n, d: d.d || '', ...B.pic(it.n, d), tag: it.from && it.from !== '전에 얻은 것' ? it.from : '', lab: extra ? '가벼운 선물' : undefined }; })), road: road.map((w, k) => { const g = GD[w.x.g]; return { i: k, n: B.name(P, g), d: g.d, ...B.pic(B.name(P, g), g), tag: money(w.x.price), from: w.sh.n }; }) } };
  if (c && c.a === 'leave') { say(P, P._hand9 ? '꺼내려던 것을 도로 짐에 넣었다.' : `${open}선물은 도로 짐에 넣고 안부만 묻고 왔다.`, 'bond'); return; }
  if (extra && c && c.a === 'bag' && extra.pick[c.id]) return extra.pick[c.id];
  let it = null;
  if (c && c.a === 'bag') it = B.get(P, c.id); else if (c && c.a === 'road' && road[c.i]) it = yield* wayBuy(P, road[c.i]);
  if (!it) { const best = mine.filter(x => B.def(x).p < 40 || (n.bond || 0) >= 60).map(x => ({ it: x, s: ECON.giftFit(P, n, x).s + 0.2 })).concat(road.filter(w => w.x.price <= Math.max(1, P.wealth * 0.08)).map(w => ({ w, s: ECON.giftFit(P, n, { g: w.x.g, tags: GD[w.x.g].tags }).s }))).sort((a, b) => b.s - a.s)[0]; if (!best) { say(P, `${open}마땅한 것을 고르지 못해 안부만 묻고 왔다.`, 'bond'); return; } it = best.it || (yield* wayBuy(P, best.w)); }
  if (!it) return;
  // 주연이면 그 사람의 대본이 먼저다(v2/engine/activities/leadev.js). 대본이 없으면 null이 온다
  const item = { id: it.id, g: it.g, n: it.n, tags: it.tags, q: it.q, y: it.y, from: it.from };
  if (LIFE.LEV && LIFE.LEV.gift) { say(P, `${open}${J(it.n, '을를')} 꺼냈다.`, 'bond'); let r = LIFE.LEV.gift(P, n, item); if (r && r.next) r = yield* r; if (r) { if (r !== '거절') { B.take(P, it.id); note(P, n, it); } return r !== '거절'; } open = ''; }
  const f = ECON.giftFit(P, n, it), V9 = P.walks && G.V4 && G.V4.gift /* 걸어서 사는 판은 어울림에 값어치를 곱한다(v4/gift.js) */, last = e.gift[n.id], again = last && last.y === P.year, same = last && last.g === it.g && P.year - last.y <= 3; const give = t => say(P, `${open}${J(it.n, '을를')} 건넸다. ${t}`, 'bond');
  if (V9 ? (REFUSE[nat] || V9.fit(P, n, it, f).r > 150 /* 평생 벌 값을 넘는 물건은 누구도 덥석 받지 않는다 */) && V9.heavy(P, n, it, f) : f.heavy && REFUSE[nat] && f.k !== 'like') { n.bond = Math.max(-100, (n.bond || 0) - (nat === '강직' ? 1 : 0)); e.gift[n.id] = { y: P.year, g: it.g }; say(P, `${open}${J(it.n, '을를')} 내밀었다. ${V9 && (P._hand9 || !REFUSE[nat]) ? V9.word(P, n, 'heavy', it) : fillN(n, said(P, n, REFUSE[nat]))}`, 'muted'); return; }
  B.take(P, it.id); note(P, n, it); const hot = it.hot && (n.realm || 0) >= 1 && nat === '강직';
  if (hot) { n.bond = (n.bond || 0) - 6; give(`${J(n.name, '은는')} 끈 안쪽의 도장을 찾아냈다. "이거, 임자 있는 물건이군." 그날은 차도 나오지 않았다.`); e.gift[n.id] = { y: P.year, g: it.g }; return; }
  if (it.fake && (f.s >= 2 || MEDIC.test(n.role || ''))) { give(`${J(n.name, '은는')} 손톱으로 한 번 긁어 보더니 나를 보았다. "속았구먼. 자네가 말고, 자네한테 판 놈이 나쁜 거지." 웃어 주었지만 얼굴이 뜨거웠다.`); e.gift[n.id] = { y: P.year, g: it.g }; i.applyFx && (yield* i.applyFx(P, ['bond+1'], n)); return; }
  const u9 = V9 && V9.up(P, n, it, f, { again, same }), up = u9 ? u9.v : again ? 0 : [0, 0, 2, 4, 8][f.s + 1] - (same ? 2 : 0), tail = u9 && !again && !same ? V9.tail(P, n, u9, f.k) : '';
  give(P._hand9 && V9 ? (again || same ? V9.word(P, n, again ? 'again' : 'same', it) : u9 && u9.hate ? tail : V9.word(P, n, f.k, it) + (tail ? ' ' + tail : '')) : again ? fillN(n, '"올해만 두 번째요. 이러면 내가 문을 못 열어 주지." {n|은는} 웃었지만 손은 천천히 나왔다.') : same ? fillN(n, `"이거, 저번 것도 아직 있는데." {n|은는} 나란히 놓아 보였다. 정말로 똑같았다.`) : u9 && u9.hate ? tail : giftLine(P, n, f.k, nat) + (tail ? ' ' + tail : ''));
  if (up > 0) yield* i.applyFx(P, ['bond+' + up], n); else if (up < 0) n.bond = Math.max(-100, (n.bond || 0) + up); if (f.k === 'like' && !again && i.know) i.know(P, n); if (u9 && f.k === 'like') n.lk9 = 1; if (u9 && u9.hate) n.ht9 = 1;
  e.gift[n.id] = { y: P.year, g: it.g };
  // 제자가 받은 영약은 그 사람의 몸에 쓰인다
  if (it.pill && (n.rels || []).includes('제자') && LIFE.pillOver(n.realm || 0, it.q) <= 0 && !it.fake && ['중품', '상품', '극품'].includes(it.q) && !n.pillGot && (n.realm || 0) < Math.min(5, P.realm)) { n.pillGot = 1; n.realm = (n.realm || 0) + 1; say(P, `이듬해 봄, ${n.name}의 숨소리가 달라졌다. 문을 두드리지 않아도 마당에 와 있는 줄 알게 되었다.`, 'ok'); }
  // 받은 만큼 돌려주는 사람들
  if (!again && f.d.p >= 2 && (n.age || 30) >= 16 && !(n.rels || []).includes('제자') && P.R() < ({ 강직: 0.6, 인선: 0.5, 중용: 0.4, 반골: 0.25, 유아: 0.1 }[nat] || 0.3)) { const cheap = f.d.p < 8 ? ['gotgam', 'danggui', 'baekju', 'sijip', 'hyangnang', 'geumchang'] : ['yongjeong', 'boi', 'bidan', 'dando', 'hwimuk', 'byeongseo']; e.back.push({ id: n.id, y: P.year + 1 + Math.floor(P.R() * 2), g: cheap[Math.floor(P.R() * cheap.length)] }); }
  return true;
};
function* wayBuy(P, w) { const b4 = new Set(B.list(P).map(x => x.id)); yield* act(P, w.V, w.sh, [w.x], w.x, { a: 'buy' }); return B.list(P).find(x => !b4.has(x.id)) || null; }
const note = (P, n, it) => { if (LIFE.RP && LIFE.RP.note) LIFE.RP.note(P, n, 'gift', { item: it.n }); };
})(typeof window !== 'undefined' ? window : globalThis);
