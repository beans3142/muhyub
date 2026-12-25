// 지역과 영향 범위(2026-12-25 사용자: 지역마다 사람과 세력을 심어 두고, 문명처럼 서로의 영향력이 맞닿을 때 자연스럽게 만난다).
// 세상 사람과 세력은 저마다 자리(place)와 영향 범위(지도 거리)를 갖는다. 범위는 경지·직책·이름값이 오를수록 넓어진다.
// 내 범위와 저쪽 범위가 맞닿으면 서로 만날 수 있다. 닿지 않으면 소문이나 서신으로만 안다.
// 쓰는 곳: 주연 사건(v2/engine/leadev.js), 사이드 스토리(v2/engine/side.js). 설계는 docs/side-stories.md.
// 지도 거리의 어림: 화산에서 낙양 23, 숭산 41, 무당 59, 무창 100, 성도 122, 천산 290.
(function (G) {
'use strict';
const LIFE = G.LIFE, V2 = G.V2, I = () => LIFE._in; if (!LIFE || !V2) return;
const R = LIFE.REACH = {};
const PERSON = {}; for (const p of (G.V2_PEOPLE || []).concat(G.V2_PEERS || [])) if (!PERSON[p.id]) PERSON[p.id] = p;
const PEER = new Set((G.V2_PEERS || []).map(p => p.id));
const place = id => (G.PLACES2 || {})[id] || null;
R.dist = (a, b) => { const p = place(a), q = place(b); return p && q ? Math.hypot(p.x - q.x, p.y - q.y) : Infinity; };

// ---------- 자리 ----------
// 사람은 집에 산다. 다른 고을에 머무는 때는 까닭이 있을 때뿐이다(docs/side-stories.md 1절). 까닭은 여섯이고 위에서부터 본다.
//   혼사  나와 혼인했거나 내 밑에 든 사람은 나와 함께 산다
//   글    인물 문서에 적힌 자취(G.REACH_TRACE, v2/data/contact.js)
//   승진  맹주와 련주에 오른 사람은 그 본전에서 산다(세계의 수장 기록)
//   전쟁  큰 사건이 열어 놓은 전선. 나이와 솜씨가 되는 사람 가운데 일부가 나간다
//   치료  성장 기록에 크게 다쳤다고 적힌 해. 약왕곡에 눕는다
//   수행  성장 기록이나 설계에서 큰 벽 앞에 선 두 해. 집에서 떨어진 산에 든다
//   일거리 소속 없는 낭인은 다툼이 붙은 고을에서 삯을 받는다
const SEAT = { pr_bang_soyeon: 'luoyang', pr_heo_insu: 'luoyang', pr_wang_daegu: 'luoyang', pr_mun_sohye: 'luoyang', pr_jeon_bosan: 'luoyang', pr_so_okran: 'wuchang' }; // 문파의 자리와 다른 곳에 사는 사람
const homeOf = id => { const p = PERSON[id], f = p && p.fid && LIFE.facDef(p.fid); return !p ? null : SEAT[id] || p.home || (f && f.at) || p.at || null; };
R.home = homeOf;
const on = (F, a, ...ends) => F[a] != null && !ends.some(e => F[e] != null);
const NORTH = ['shaolin', 'huashan', 'zhongnan', 'gaibang', 'taishanp', 'peng', 'v2_tiejian', 'v2_shenquan', 'kunlun', 'kongtong', 'diancang', 'qingcheng', 'v2_jincheng'], SOUTH = ['wudang', 'namgung', 'emei', 'v2_qingyun', 'hengshanS'], RIVER = ['sado', 'heishui', 'tiexue', 'heisha'];
// 그해 그 세력의 전선. 없으면 null
function frontOf(X, fid, y) {
  const F = X.firedSet || {}, demon = fid === 'demon';
  if (on(F, 'war1', 'tianshan_raid', 'luoyang_truce') && (demon || NORTH.includes(fid)) && F.war1 <= y) {
    if (demon) return F.tongguan_fall == null ? 'lanzhou' : F.counter_1526 != null && F.tongguan_lost == null ? 'changan' : 'tongguan';
    return F.tongguan_fall == null ? 'changan' : F.counter_1526 != null && F.tongguan_lost == null ? 'tongguan' : 'hangu';
  }
  if (on(F, 'sado_war', 'sado_truce')) { if (RIVER.includes(fid) || SOUTH.includes(fid)) return 'wuchang'; if (['tang', 'v2_xuelang'].includes(fid)) return 'chongqing'; }
  if (demon && on(F, 'yeolsa_war', 'yeolsa_surrender')) return 'turfan';
  if (demon && on(F, 'potala_war', 'potala_fall')) return 'xizang';
  if (demon && on(F, 'bingung_war', 'war1', 'saeoe_leave')) return 'beihai';
  if (on(F, 'war2', 'beimang_truce')) { if (demon) return 'hangu'; if (NORTH.includes(fid) || SOUTH.includes(fid)) return F.league_18 != null ? 'jingzhou' : 'luoyang'; }
  return null;
}
R.front = (P, fid) => { const X = P.world && P.world.v2; return X ? frontOf(X, fid, P.year) : null; };
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const realmY = (id, p, y) => (PEER.has(id) ? V2.peerRealm(p, y) : V2.realmAt(p, y)) || 0;
// 수행에 드는 산: 집에서 너무 가깝지도 멀지도 않고, 어느 문파의 본산도 아닌 곳
let HOMES = null;
const PEAK = {};
function peaks(from) {
  if (PEAK[from]) return PEAK[from]; if (!HOMES) HOMES = new Set((G.FACTIONS || []).map(f => f.at));
  const l = Object.keys(G.PLACES2).filter(k => place(k).t === '산' && !HOMES.has(k)).map(k => [R.dist(from, k), k]).filter(x => x[0] >= 22 && x[0] <= 130).sort((a, b) => a[0] - b[0]);
  return PEAK[from] = l.slice(0, 4).map(x => x[1]);
}
const GREAT = /장문|방장|가주|교주|궁주|방주|맹주|총표파자|총채주|련주|문주|채주|장주|곡주/;
const seatWord = (p, y) => String(V2.seatAt ? V2.seatAt(p, y, '') : p.seat || '').split(/[.,(]/)[0];
R.isTop = (p, y) => { const w = seatWord(p, y); return GREAT.test(w) && !/소가주|소방주|소교주|소문주|태상|전대|부방주|부문주|의 (?:딸|아들|제자|손|동생|아우)/.test(w); };
function stayOf(P, X, id, y) {
  const p = PERSON[id], age = y - p.born, F = X.firedSet || {}, home = homeOf(id), n = (P.bonds || []).find(b => b.v2id === id);
  if (n && n.alive !== false && ((n.rels || []).includes('배우자') || (n.rels || []).includes('수하') && P.force)) return { at: P.place, k: '함께' };
  for (const [who, a, b, at, k, need] of G.REACH_TRACE || []) if (who === id && y >= a && y <= b && (!need || F[need] != null)) return at === home ? null : { at, k };
  const S = X.seat || {}; for (const [f, at] of [['league', 'luoyang'], ['sado', 'yuezhou']]) if (S[f] && (S[f].pid === id || S[f].peer === id)) return at === home ? null : { at, k: '승진' };
  if (age < 17) return null;
  const top = R.isTop(p, y), old = /태상|대장로|원로/.test(seatWord(p, y)) || age > 66, r = realmY(id, p, y), g = ((X.people || {})[id] || {}).gr || {}, f = p.fid && LIFE.facDef(p.fid);
  const fr = p.fid && frontOf(X, p.fid, y); if (fr && fr !== home && !top && !old && r >= 1 && hash(`${X.seed}|${id}|출정`) < 0.6) return { at: fr, k: '전쟁' };
  if (fr || !home && f) return null;
  if (g.hurt >= 2 && !top && f && !['마', '관'].includes(f.t) && p.fid !== 'tang' && home !== 'shennong' && R.dist(home, 'shennong') < 130) return { at: 'shennong', k: '치료' };
  if (!home) return wander(P, X, id, y, age);
  // 벽 앞의 두 해. 설계된 사람은 이태 안에 큰 경지를 넘는 해, 규칙으로 자라는 또래는 절정 위에서 네 해째 멈춘 해
  if (!top && age < 64 && r >= 3 && !(f && f.t === '관') && peaks(home).length) { // 관에 매인 몸은 자리를 비우지 못한다
    const wall = PEER.has(id) && g.c != null ? g.c >= 11 && g.c % 3 === 2 && g.up != null && [4, 5].includes((y - g.up) % 9) : realmY(id, p, y + 2) > r;
    if (wall) { const l = peaks(home); return { at: l[Math.floor(hash(`${X.seed}|${id}|${r}|산`) * l.length)], k: '수행' }; }
  }
  return null;
}
// 낭인은 다툼이 붙은 고을 가운데 지난번 있던 곳에서 가까운 데로 옮긴다. 다툼이 가라앉을 때까지 거기 산다. 늙으면 산에 든다
function wander(P, X, id, y, age) {
  const W = X.way = X.way || {}, w = W[id];
  if (age > 66) { const from = w ? w.at : 'luoyang'; if (!w || w.k !== '은거') W[id] = { at: peaks(from)[0] || from, k: '은거', y }; return { at: W[id].at, k: '은거' }; }
  const live = ((P.world.wg || {}).arcs || []).filter(a => !a.done && a.b).map(a => a.pl || ((P.world.F[a.a] || {}).home)).filter(k => place(k) && (G.REGIONS[place(k).r] || {}).zone === '중원');
  if (w && w.k === '일거리' && (live.includes(w.at) || y - w.y < 2)) return { at: w.at, k: '일거리' };
  const from = w ? w.at : ['luoyang', 'wuchang', 'hangzhou', 'taiyuan', 'changsha'][Math.floor(hash(`${X.seed}|${id}|첫길`) * 5)];
  const go = live.sort((a, b) => R.dist(from, a) - R.dist(from, b) || (a < b ? -1 : 1))[0] || from; W[id] = { at: go, k: '일거리', y }; return { at: go, k: '일거리' };
}
// 한 해에 한 번만 셈한다. 인연과 전선이 바뀌어도 그해의 자리는 그대로 두되, 함께 사는 사람은 바로 따른다
function yearBook(P) { const X = P && P.world && P.world.v2; if (!X) return null; if (!X.reach || X.reach.y !== P.year) X.reach = { y: P.year, stay: {}, fac: {} }; return X.reach; }
R.stay = function (P, id) { // 집을 떠나 있으면 { at, k }, 집에 있으면 null
  const B = PERSON[id] && yearBook(P); if (!B) return null;
  if (B.stay[id] === undefined) B.stay[id] = stayOf(P, P.world.v2, id, P.year); return B.stay[id];
};
R.seat = function (id, y, P = LIFE._curP) {
  if (!PERSON[id]) return null; const s = P && P.v2 && P.year === y ? R.stay(P, id) : null; return s ? s.at : homeOf(id);
};

// ---------- 범위 ----------
const TOP = GREAT, HIGH = /태상|장로|원로|당주|각주|호법|좌사|우사/;
const base = realm => 10 + 7 * (realm || 0); // 경지 한 칸마다 이웃 고을 하나쯤
R.of = function (id, y) {
  const p = PERSON[id]; if (!p) return 0; const age = y - p.born; if (age < 12) return 8;
  const realm = (PEER.has(id) ? V2.peerRealm(p, y) : V2.realmAt(p, y)) || 0, seat = age >= 30 ? String(p.seat || '').split('.')[0] : '';
  return base(realm) + (TOP.test(seat) ? 15 : HIGH.test(seat) ? 8 : 0);
};
R.mine = function (P) {
  if (P.age < 12) return 8;
  const m = P.member, st = LIFE.stageOf ? LIFE.stageOf(Math.max(P.fame || 0, P.infamy || 0)) : 0;
  return base(P.realm) + (m ? 3 * Math.min(5, m.rank || 0) : 0) + 5 * Math.min(6, st || 0) + (P.force || (I().isHead && I().isHead(P)) ? 15 : 0) + (P.force ? 4 * Math.min(4, P.force.tier || 0) : 0);
};
// 세력의 범위. 명망이 큰 문파일수록 먼 곳 일에도 사람을 보낸다. 거기에 해마다 바뀌는 넷을 곱한다: 세계 모의가 이미 굴리는 힘(pow)과 처지(state), 수장의 경지, 화경 고수의 수, 지난 전쟁의 승패
// [큰 사건, 넓어지는 쪽, 줄어드는 쪽]. 열다섯 해에 걸쳐 옅어진다
const RESULT = [['yeolsa_surrender', ['demon'], ['v2_yeolsa']], ['potala_fall', ['demon'], ['potala']], ['tongguan_fall', ['demon'], ['huashan', 'zhongnan']], ['sado_truce', SOUTH.concat('tang'), RIVER.concat('v2_xuelang')], ['luoyang_truce', ['league', 'shaolin', 'huashan', 'gaibang'], ['demon']],
  ['sado_split', ['heishui', 'tiexue', 'v2_xuelang'], ['sado']], ['warring_peak', ['heishui'], ['sado', 'tiexue']], ['sapae', ['sado', 'tiexue'], ['heishui']], ['beimang_truce', ['league', 'huashan', 'wudang'], ['demon']]];
const STATE = { 몰락: 0.6, 봉문: 0.4, 멸문: 0, 잠적: 0.3 };
function facMul(P, f) {
  const w = P.world, X = w.v2, x = w.F && w.F[f.id], y = P.year; if (!x) return 1; if (!x.alive) return 0;
  let m = STATE[x.state] == null ? 1 : STATE[x.state]; if ((X.state || {})[f.id] === '굴복') m *= 0.6;
  let sum = 0, k = 0; for (const id in w.F) { const g = w.F[id]; if (g.alive && !g.bang && g.target > 0 && (g.prestige || 1) >= 2) { sum += g.pow / g.target; k++; } }
  if (x.target > 0 && sum) m *= clamp(0.55 + 0.45 * (x.pow / x.target) / (sum / k), 0.7, 1.2);
  if ((f.prestige || 1) >= 2) {
    const s = (X.seat || {})[f.id], hid = s && (s.pid || s.peer), c = hid && LIFE.GROW ? LIFE.GROW.cellAt(X, hid, y) : null; if (c != null) m *= c >= 21 ? 1.12 : c >= 18 ? 1 : 0.9; // 이름 없는 수장은 견줄 것이 없어 그대로 둔다
    let h = 0; for (const id in PERSON) if (PERSON[id].fid === f.id) { const q = (X.people || {})[id]; if (q && q.diedY == null && PERSON[id].born <= y - 20 && (LIFE.GROW ? LIFE.GROW.cellAt(X, id, y) : 0) >= 18) h++; }
    for (const e of ((w.wg || {}).cast || {})[f.id] || []) { const q = typeof e === 'object' ? e : w.wg.people[e]; if (q && !q.dead && !q.gone && q.realm >= 6) h++; }
    m *= clamp(0.88 + 0.04 * h, 0.88, 1.2);
  }
  for (const [ev, up, down] of RESULT) { const t = (X.firedSet || {})[ev]; if (t == null || y - t > 15 || y < t) continue; const v = 0.18 * (1 - (y - t) / 16); if (up.includes(f.id)) m *= 1 + v; else if (down.includes(f.id)) m *= 1 - v; }
  for (const a of (w.wg || {}).arcs || []) if (a.done && a.winF && y - a.done <= 8 && (a.a === f.id || a.b === f.id)) m *= a.winF === f.id ? 1.08 : 0.92; // 고을 하나를 두고 벌인 다툼의 결판
  return clamp(m, 0, 1.6);
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
R.fac = function (f, P = LIFE._curP) {
  if (!f) return 0; const r0 = 20 + 25 * (f.prestige || 0), B = P && P.v2 && yearBook(P); if (!B) return r0;
  if (B.fac[f.id] == null) B.fac[f.id] = r0 * facMul(P, f); return B.fac[f.id];
};

// ---------- 고을의 주인 ----------
// 그 고을에 손이 닿는 세력. 힘이 센 차례로 준다. 관과 연합, 저잣거리의 패거리는 땅을 다투지 않는다
const ROOTLESS = new Set(['haomun', 'heidian', 'gaibang', 'escortunion', 'merchants', 'smithunion', 'yaowang']);
R.powers = function (P, at) {
  const B = yearBook(P); if (!B || !place(at)) return []; const M = B.hold = B.hold || {}; if (M[at]) return M[at].map(x => Object.assign({ f: LIFE.facDef(x.id) || P.world.F[x.id].def }, x));
  const l = []; for (const id in P.world.F) { const x = P.world.F[id]; if (!x.alive || x.bang || x.t === '관' || x.cat === '연합' && id !== 'sado' || ROOTLESS.has(id) || x.state === '잠적' || !x.home || !place(x.home)) continue;
    const d = R.dist(x.home, at), r = R.fac(LIFE.facDef(id) || x.def, P); if (d < r * 0.8) l.push({ id, t: x.t, pull: r * (1 - d / r) }); }
  M[at] = l.sort((a, b) => b.pull - a.pull || (a.id < b.id ? -1 : 1)).slice(0, 4); return R.powers(P, at);
};
const UNION = ['sado', 'heishui', 'tiexue', 'heisha', 'v2_xuelang'];
function hostile(P, a, b) {
  if (((P.world.wg || {}).arcs || []).some(x => !x.done && x.b && ['경계', '피값', '원한', '곳간'].includes(x.k) && (x.a === a.id && x.b === b.id || x.a === b.id && x.b === a.id))) return true;
  const s = [a.t, b.t].sort().join(''); if (s === '마정' || s === '사정') return true;
  return s === '사사' && !(UNION.includes(a.id) && UNION.includes(b.id) && (P.world.v2.firedSet || {}).sado_split == null);
}
// 두 세력이 함께 노리는 고을이면 { a, b }(센 쪽이 a), 아니면 null
R.contest = function (P, at) {
  const l = R.powers(P, at); if (!l.length) return null;
  const b = l.slice(1).find(x => x.pull >= l[0].pull * 0.5 && hostile(P, l[0], x)); return b ? { a: l[0], b } : null;
};

// ---------- 닿는가 ----------
R.touch = (P, id) => R.dist(P.place, R.seat(id, P.year, P)) <= R.mine(P) + R.of(id, P.year);
// 내가(또는 내 문파가) 그 땅의 일에 불려 갈 만한가
R.covers = function (P, at) {
  if (R.dist(P.place, at) <= 15 + R.mine(P)) return true;
  const f = P.member && !P.flags.ronin && LIFE.facDef(P.member.fid); return !!(f && f.at && R.dist(f.at, at) <= R.fac(f, P));
};
// 그 땅에 이름이 닿아 있는 사람들. 사이드 스토리에서 누가 올지 고를 때 쓴다
R.at = function (P, at) {
  const X = P.world && P.world.v2, out = [];
  for (const id in PERSON) { const p = PERSON[id], q = X && X.people && X.people[id]; if (p.born > P.year - 15 || (q && q.diedY != null) || (p.died && p.died < P.year)) continue;
    const d = R.dist(R.seat(id, P.year, P), at), r = R.of(id, P.year); if (d <= r) out.push({ id, p, d, r }); }
  return out.sort((a, b) => b.r - a.r);
};

// ---------- 먼 길 ----------
// 범위가 닿지 않는 벗을 만나러 내가 나선다. 스물 남짓한 정이 있거나, 떠돌며 사는 몸이거나, 이 자리의 사람에게만 쓴 대본일 때다
const LOOSE = P => P.plan === '강호 유람' || !!P.flags.ronin || !P.member && !P.force;
const FAC_CASE = /소속:|시작:/;
const awayHome = (P, id) => { const s = R.stay(P, id); return !!s && s.k !== '함께' && s.at !== P.place; };
R.leadMode = function (P, id, e, n, kase) { // 'near' | 'trip' | null
  if (e.at === 'home' && awayHome(P, id)) return null; // 집을 떠나 있는 사람을 집에서 만나지 못한다. 돌아온 해에 온다
  if (['home', 'front', 'letter'].includes(e.at) || e.yb || e.dead || e.reg) return 'near';
  if (P.chain && P.chain.id === 'war') return 'near';
  const same = P.member && PERSON[id] && PERSON[id].fid === P.member.fid, away = R.stay(P, id);
  if (same && !(away && away.k !== '전쟁' && !R.touch(P, id)) || n && ((n.rels || []).some(r => ['배우자', '수하'].includes(r)) || n.home === P.place) || R.touch(P, id)) return 'near';
  if (P.age < 15) return null;
  const T = P.v2.trip = P.v2.trip || { last: -99, by: {} };
  if (P.year - T.last < 2 || P.year - (T.by[id] == null ? -99 : T.by[id]) < 4) return null;
  if (kase && FAC_CASE.test(kase.if || '')) return 'trip';
  if (e.first) return LOOSE(P) && P.age >= 17 ? 'trip' : null;
  return n && (n.bond || 0) >= 25 ? 'trip' : null;
};
R.noteTrip = (P, id) => { const T = P.v2.trip = P.v2.trip || { last: -99, by: {} }; T.last = P.year; T.by[id] = P.year; };
const LINES = {
  sect: ['사문의 서신을 전하러 {to}까지 갔다. 심부름은 사흘 만에 끝났고, 돌아갈 날까지 며칠이 남았다.', '{to}에서 물건을 받아 오라는 명이 있었다. 물건이 늦어져 그곳에 며칠 묵게 되었다.', '윗사람에게 말미를 얻어 {to}까지 갔다. 보고 싶은 사람이 있다고 하니 더 묻지 않았다.'],
  loose: ['떠돌던 길이 {to}에 닿았다. 며칠 쉬어 가기로 했다.', '일거리를 따라 {to}까지 왔다. 일이 끝나고도 바로 떠나지 않았다.', '{to}로 가는 장사꾼 무리에 끼어 보름을 걸었다.'],
  work: ['거래할 일이 있어 {to}까지 갔다. 흥정이 일찍 끝나 하루가 비었다.', '{to}에 볼일이 생겨 집을 비웠다. 온 김에 아는 얼굴을 찾아보기로 했다.'],
};
R.tripLine = function (P, id) {
  const p = place(R.seat(id, P.year, P)), to = p ? `${p.r} ${p.n}` : '먼 고을', k = P.member && !P.flags.ronin ? 'sect' : P.career || P.force ? 'work' : 'loose', l = LINES[k];
  return l[Math.floor(P.R() * l.length)].replace(/\{to\}(으로|로)?/g, (m, j) => j ? I().J(to, '으로') : to);
};
})(typeof window !== 'undefined' ? window : globalThis);
