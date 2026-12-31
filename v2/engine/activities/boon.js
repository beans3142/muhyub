// 산에서 나는 약과 짐승이 소문이 되고, 사람이 모이고, 임자가 정해지기까지(2026-12-26). 자료 v2/data/boon.js, 설계 docs/design/world/land.md 「영약과 영물」.
//  난다      험한 자리마다 등급에 따라 드물게 난다. 그 땅에서 나는 것만 난다. 캐 간 자리는 여러 해 빈다
//  퍼진다    본 사람, 약방과 객잔, 거간, 문파 차례로 건너간다. 건널 때마다 부풀고 멀리 간다. 내가 얼마나 멀리 있고 몇 해째인지가 누구에게 듣는지를 정한다
//  모인다    얻을 값 × 믿음 × 차지할 가망이 노자와 위험과 시비보다 큰 사람만 나선다. 센 쪽이 오면 약한 쪽은 빠지거나 길목을 지킨다
//  끝난다    누가 가져가거나 헛것으로 드러난다. 가져간 사람이 나면 그 일이 이듬해로 이어진다
(function (G) {
'use strict';
const LIFE = G.LIFE, D = G.BOON, LV = LIFE && LIFE.LEV, A = LIFE && LIFE.LAND, R = LIFE && LIFE.REACH, H = LIFE && LIFE.HEAR; if (!D || !LV || !A || !R || !H) return;
const I = () => LIFE._in, B = LIFE.BOON = {}, J = (a, b) => I().J(a, b), place = id => G.PLACES2[id], hash = A.hash, GR = D.GRADE;
const st = P => P.v2.boon = P.v2.boon || { no: 0, on: [], bare: {}, used: {}, hot: [], last: -99, log: [] };
const seed = P => (P.world.v2 && P.world.v2.seed) || P.seed, my = P => P.member && !P.flags.ronin ? P.member.fid : null, big = f => f && (f.prestige || 0) >= 2;
const seatOf = (P, id) => (A.seed(P).seats[id] || [])[0] || null, busy = P => !!(P.jail || P.captivity || P.closed || P.plan === '폐관' || P.hurt >= 2 || P.chain && !P.chain.paused);
B.st = st;

// ---------- 난다 ----------
const FALSE = [['숨김', 3], ['값올림', 2], ['덫', 2], ['착각', 3]];
const pickW = (l, r) => { r *= l.reduce((a, x) => a + x[1], 0); for (const x of l) if ((r -= x[1]) < 0) return x[0]; return l[0][0]; };
function spring(P, T) {
  const M = A.map(), dw = A.dwell(P), busyAt = new Set(T.on.map(r => r.w));
  for (const w in M.wild) {
    const W = M.wild[w], h = hash(`${seed(P)}|${w}|${P.year}|난다`); let g = 0, acc = 0; for (let k = 4; k >= 1; k--) { acc += GR[k].rate; if (h < acc) { g = k; break; } }
    if (!g || busyAt.has(w) || T.bare[w] > P.year) continue; const bio = A.biome(W.town), l = D.KIND.map((x, i) => [i, x]).filter(([, x]) => x.g === g && (!x.bio || x.bio.includes(bio) || x.bio.includes(G.LAND.BIOME[bio].up))); if (!l.length) continue;
    const [i, K] = l[Math.floor(hash(`${seed(P)}|${w}|${P.year}|무엇`) * l.length)], x = dw[w]; // 도적이 사는 자리면 덫일 수 있고, 상회가 있는 고을이면 값을 올리려는 말일 수 있다
    const lie = hash(`${seed(P)}|${w}|${P.year}|참`) < 0.3 + (x && x.k === '도적' ? 0.3 : 0), why = !lie ? null : pickW(FALSE.filter(f => K.k === '약초' || f[0] !== '값올림' || g >= 2).map(f => [f[0], f[0] === '덫' ? (x && x.harm >= 2 ? 12 : W.kind === '굴' ? 1 : 0.4) : f[0] === '값올림' ? (A.has(P, W.town, '약방') || A.isTown(W.town) ? 3 : 0.3) : f[1]]), hash(`${seed(P)}|${w}|${P.year}|까닭`));
    T.on.push({ id: ++T.no, w, town: W.town, i, g, y: P.year, lie: why, st: '소문' });
  }
}

// ---------- 퍼진다 ----------
// 이 소문이 지금 어디까지 갔나. 해가 갈수록 멀리 간다
const spread = (P, r) => GR[r.g].far * Math.min(1, (P.year - r.y + 1) / GR[r.g].life + 0.25);
// 내게 닿기까지 몇 사람을 건넜나. 0 본 사람, 1 약방과 객잔, 2 거간과 상회, 3 문파와 이야기꾼. 귀가 밝은 문파에 있으면 한 다리 덜 건넌다
B.hop = (P, r) => { const d = R.dist(r.town, P.place); if (d > spread(P, r)) return null; const ear = ['gaibang', 'haomun', 'heidian'].includes(my(P)) ? 1 : 0; return Math.max(0, Math.min(3, (d <= 6 ? 0 : d <= 20 ? 1 : d <= 45 ? 2 : 3) + (P.year - r.y) - ear)); };
// 한 다리 건널 때마다 부풀 수 있다. 부푼 이름으로 들린다
B.said = (P, r, hop) => { const K = D.KIND[r.i]; for (let k = 1; k <= hop; k++) if (hash(`${seed(P)}|${r.id}|${r.w}|부풀림${k}`) < 0.32) return K.up; return K.n; };

// ---------- 모인다 ----------
const NEED = { 돈: 1, 벽: 2, 목숨: 3 };
// 한쪽이 나설 만한 일인가. 남는 것이 없으면 0 이하다. 판 값(냥)으로 센다
B.net = function (P, r, who) {
  const G0 = GR[r.g], worth = G0.p * NEED[who.need], trust = who.hop === 0 ? 0.8 : who.hop === 1 ? 0.65 : 0.5, sure = (who.realm + 1) / ((who.realm + 1) + (who.top || who.realm + 1)), n = who.f ? 3 : 1;
  const W = A.map().wild[r.w], K = D.KIND[r.i], harm = r.g * (K.k === '짐승' ? 2 : 1) * (W.kind === '절벽' || W.kind === '눈봉우리' ? 1.5 : 1), own = seatOf(P, r.town); let quarrel = 0;
  if (own && big(own) && (!who.f || own.id !== who.f.id)) { if (who.f && who.f.t === '정') return -Infinity; quarrel = who.f ? G0.p * 0.5 : G0.p * 0.3; } // 정파는 남의 산에 사람을 보내지 않는다
  return worth * trust * sure - who.d * 0.25 * n - harm * (who.need === '목숨' ? 0.5 : 1) - quarrel;
};
// 누가 와 있나. 첫 자리가 가장 센 사람이고, 빠진 사람 가운데 거친 쪽은 길목으로 간다
B.seekers = function (P, r) {
  if (r.sk && r.sky === P.year) return r.sk; const G0 = GR[r.g], own = seatOf(P, r.town), rr = k => hash(`${seed(P)}|${r.id}|${r.w}|${k}`), far = spread(P, r), l = [], need = k => rr(k + '사정') < 0.5 ? '돈' : rr(k + '사정') < 0.75 ? '벽' : '목숨';
  const lv = k => G0.realm[0] + Math.round(rr(k + '경지') * (G0.realm[1] - G0.realm[0]));
  if (r.g <= 2 && D.KIND[r.i].k === '약초') l.push({ k: '약초꾼', need: '돈', realm: 0, d: 2, hop: 0 });
  l.push({ k: '낭인', need: need('낭'), realm: Math.max(1, lv('낭')), d: 4 + rr('낭길') * far * 0.5, hop: 1 });
  if (r.g >= 2 && (A.isTown(r.town) || A.town(r.town).road.some(A.isTown))) l.push({ k: '상회', need: '돈', realm: Math.max(1, lv('상') - 1), d: 3 + rr('상길') * 12, hop: 1 });
  if (r.g >= 3) for (const f of G.FACTIONS) { // 앉은 자리에서 소문이 들린 문파만. 장문과 가주는 이런 일에 몸소 오지 않는다
    if (!f.at || !place(f.at) || f.id === my(P) || f.t === '관' || ['league', 'escort', 'info', 'beggar', 'guard', 'shadow'].includes(f.lad) || !I().factionAlive(P, f.id)) continue; const d = R.dist(f.at, r.town); if (d > far || rr(f.id + '마음') < 0.45) continue;
    l.push({ k: f.t === '정' ? '정파' : f.t === '마' ? '숨은자' : '사파', f, need: need(f.id), realm: Math.min(5, lv(f.id) + ((f.prestige || 0) >= 2 ? 1 : 0)), d, hop: 2 }); }
  const top = l.reduce((a, x) => Math.max(a, x.realm + 1), 0), go = [], away = []; for (const x of l) { x.top = top; const v = B.net(P, r, x); if (v <= 0) continue; x.v = v; go.push(x); }
  go.sort((a, b) => b.realm - a.realm || b.v - a.v); const best = go[0]; const stay = go.filter(x => { if (!best || x === best || best.realm - x.realm < 2 || x.k === '약초꾼') return true; away.push(x); return false; });
  if (own && big(own) && own.id !== my(P)) stay.unshift({ k: '산문', f: own, need: '돈', realm: 2, d: 0, hop: 0, v: 1 });
  const name = x => x.k === '낭인' ? '떠돌이 무사' : x.k === '약초꾼' ? '늙은 약초꾼' : x.k === '상회' ? '약재 상인' : x.k === '숨은자' ? '나무꾼' : x.k === '산문' ? `${x.f.n} 제자` : x.f.t === '정' ? `${x.f.n} 제자` : `${x.f.n} 패거리의 두목`;
  const cut = x => ({ k: x.k, fid: x.f ? x.f.id : null, fn: x.f ? x.f.n : x.k === '상회' ? '근처 상회' : '떠돌이', n: name(x), need: x.need, realm: x.realm, v: Math.round(x.v) });
  r.sky = P.year; r.sk = { here: stay.slice(0, 3).map(cut), road: away.filter(x => x.k === '낭인' || x.k === '사파').slice(0, 1).map(cut) }; return r.sk;
};

// ---------- 끝난다 ----------
const kindOf = r => D.KIND[r.i], wild = r => A.map().wild[r.w];
function close(P, T, r, how, by) { r.st = how; r.by = by || null; T.on = T.on.filter(x => x !== r); if (how !== '헛것') T.bare[r.w] = P.year + GR[r.g].rest; T.log.push({ id: r.id, g: r.g, w: r.w, i: r.i, y0: r.y, y: P.year, how, by: by || null, lie: r.lie, heard: r.heard || null }); if (T.log.length > 60) T.log = T.log.filter(x => x.heard).slice(-40).concat(T.log.filter(x => !x.heard).slice(-15)); }
function endings(P, T) {
  for (const r of T.on.slice()) {
    if (P.year - r.y < GR[r.g].life) continue; const s = B.seekers(P, r).here[0], K = kindOf(r), w = `${place(r.town).n} ${wild(r).n}`.trim(); let t = null;
    if (r.lie) { if (r.heard) t = K.k === '짐승' ? `${w}에 산다던 ${J(K.n, '은는')} 아무도 다시 보지 못했다고 한다. 지어낸 말이었다는 사람이 많았다.` : { 숨김: `${w}의 ${K.n} 소문은 약초꾼이 제 자리를 감추려고 지어낸 말이었다고 한다.`, 값올림: `${w}에는 아무것도 없었다고 한다. 약재를 쌓아 두었던 상회만 돈을 벌었다.`, 착각: `${w}에서 캤다는 것을 약방에 가져가 보니 칡뿌리였다고 한다. 소문은 그날로 그쳤다.` }[r.lie]; if (r.lie === '덫' && r.heard) t = `${w}에 약초를 캐러 갔던 사람들이 돈을 털리고 돌아왔다고 한다. 소문을 낸 것이 도적들이었다.`; close(P, T, r, '헛것'); }
    else { if (r.heard || r.g >= 4 && H.tier(P) >= 2) t = !s ? `${w}의 ${J(K.n, '은는')} 끝내 아무도 찾지 못했다고 한다.` : s.k === '산문' ? `${w}의 ${J(K.n, '은는')} ${s.fn}의 약당으로 들어갔다고 한다.` : s.need === '목숨' ? `${w}의 ${J(K.n, '은는')} ${J(s.fid ? s.fn + ' 사람' : '한 떠돌이 무사', '이가')} 가져갔다고 한다. 앓는 사람을 살리는 데 썼다는 말이 뒤따랐다.` : s.need === '벽' ? `${w}의 ${J(K.n, '은는')} ${J(s.fid ? s.fn + ' 사람' : '한 떠돌이 무사', '이가')} 가져갔다고 한다. 그 뒤로 문을 닫고 나오지 않는다고 했다.` : `${w}의 ${J(K.n, '은는')} ${J(s.fid ? s.fn + ' 쪽' : s.k === '상회' ? '약재 상인' : s.k === '약초꾼' ? '마을 약초꾼들' : '한 떠돌이 무사', '이가')} 가져가 팔았다고 한다.`; close(P, T, r, s ? '임자' : '못찾음', s ? s.fn : null); }
    if (t && !(T.said === P.year) && (r.seen || !LIFE.DIR || !LIFE.DIR.far || LIFE.DIR.far(P, 0.5))) { T.said = P.year; I().say(P, t, 'world', P.month || 1); }
  }
}

// ---------- 내게 닿는다 ----------
const HELP = ['제자', '수하', '사제', '사매', '자식', '동생', '의동생', '동료', '벗', '의형제'];
const helper = P => (P.bonds || []).filter(b => b.alive !== false && !b.captive && !b.missing && !b.gone && (b.age || 0) >= 16 && (b.age || 0) <= 45 && (b.realm || 0) >= 1 && (b.bond || 0) >= 25 && (b.rels || []).some(r => HELP.includes(r))).sort((a, b) => (b.realm || 0) - (a.realm || 0))[0] || null;
const elder = P => { const b = (P.bonds || []).find(x => x.alive !== false && !x.gone && (x.rels || []).includes('스승')); return b ? b.name : '사문 어른'; };
const rankOf = P => P.member && (I().isHead(P) ? 6 : P.member.rank || 0) || 0;
const ordered = P => { const f = my(P) && LIFE.facDef(my(P)); return !!f && f.t === '정' && ['sect', 'clan'].includes(f.lad) && P.age >= 16 && P.realm >= 1 && rankOf(P) <= 3 && P.member.disc !== '속가제자' && P.place === f.at; };
B.cheap = (P, g) => g === 1 ? P.realm >= 2 || rankOf(P) >= 2 : g === 2 ? P.realm >= 4 || rankOf(P) >= 4 : g === 3 ? P.realm >= 6 : false; // 내 처지에 견주어 싼 물건
function mayGo(P, r) { // 나도 같은 셈을 한다. 정파 사람은 남의 산에 청 없이 가지 않고, 다닐 수 없는 먼 곳은 듣기만 한다
  const own = seatOf(P, r.town), f = my(P) && LIFE.facDef(my(P)); if (own && big(own) && own.id !== my(P) && f && f.t === '정') return false;
  return R.dist(r.town, P.place) <= Math.max((LIFE.WHEN ? LIFE.WHEN.reach(P, '기연') : R.mine(P)) * 1.4, LIFE.WHEN && LIFE.WHEN.doing(P) === '수련' ? 0 : r.g * 14) && P.realm >= [0, 0, 1, 2, 3][r.g] && P.age >= 15;
}
const K2 = r => D.KIND[r.i].k === '짐승'; // 사람을 해치는 짐승 이야기는 약초보다 드물다
const queued = P => P.v2.queue.some(q => ['boon', 'hear', 'contact', 'hall'].includes(q.k)) || P.v2.queue.length >= 4;
const put = (P, o) => P.v2.queue.push(Object.assign({ k: 'boon', y: P.year, mo: Math.min(10, Math.max(P.month || 1, 2) + Math.floor(P.R() * 7)) /* 섣달에는 미룰 달이 없어 다른 갈림길과 겹친다 */ }, o));
B.year = function (P) {
  if (!P.v2 || !P.alive || !P.world || !P.world.v2 || !place(P.place) || !A.map().at[P.place]) return; const T = st(P); if (T.y === P.year) return; T.y = P.year;
  endings(P, T); spring(P, T); if (P.age < 12) return;
  if (hot(P, T)) return;
  const inn = LIFE.indoors(P), l = []; for (const r of T.on) { if (r.heard) continue; const hop = B.hop(P, r); if (hop != null) l.push([r, hop]); } if (!l.length) return; l.sort((a, b) => b[0].g - a[0].g || a[1] - b[1]);
  // 싼 물건은 묻지 않는다. 아랫사람이 캐 오거나 한 줄로 지나간다
  const low = l.find(x => B.cheap(P, x[0].g) || x[0].g === 1); if (low && !inn && P.R() < 0.7 && P.year - (T.low || -99) >= 1) { const r = low[0], K = kindOf(r), h = helper(P), ok = h && K.good && !r.lie && P.R() < 0.45; r.heard = P.year; T.low = P.year;
    if (ok) { LIFE.BAG.add(P, K.good, `${J(h.name, '이가')} 캐 온 것`); I().say(P, `${J(h.name, '이가')} ${place(r.town).n}에 다녀오는 길에 ${J(K.n, '을를')} 캐 왔다. 나에게 쓰라며 두고 갔다.`, 'bond', P.month || 1); h.bond = Math.min(100, (h.bond || 0) + 2); close(P, T, r, '임자', h.name); }
    else if (P.year - (T.miss == null ? -99 : T.miss) >= 9 && (T.miss = P.year)) I().say(P, `${place(r.town).n} ${wild(r).n}에 ${J(B.said(P, r, low[1]), '이가')} 났다고 했다. ${K.k === '짐승' ? '사냥꾼들이' : '약초꾼들이'} 먼저 갔다기에 나는 듣고만 말았다.`, 'rumor', P.month || 1); }
  if (P.age < 15 || queued(P) || busy(P) || P.v2.hear && P.year - P.v2.hear.last < 1 || LIFE.DIR && LIFE.DIR.tale(P)) return;
  const can = l.filter(x => !x[0].heard && !B.cheap(P, x[0].g) && mayGo(P, x[0])); if (!can.length) return; const [r, hop] = can[can.length > 1 && P.R() < 0.5 ? can.length - 1 : 0]; // 큰 소문만 듣고 살지는 않는다
  if (r.g === 1 && P.R() > 0.35 || r.g <= 2 && P.year - T.last < 2 || r.g === 2 && (K2(r) && P.R() < 0.5 || P.R() > 0.85) || r.g === 3 && P.year - T.last < 1) return;
  if (inn) { if (ordered(P) && r.g >= 2 && R.dist(r.town, P.place) <= 20) put(P, { s: 'hear', id: r.id, hop: 0, order: 1 }); return; }
  put(P, { s: 'hear', id: r.id, hop });
};

// ---------- 장면 ----------
const NAMES = 'it say see w v town man sk sf strong own help up'.split(' '); B.NAMES = NAMES;
function vars(P, r, hop, s) {
  const K = kindOf(r), W = wild(r), M = A.map(), x = A.dwell(P)[r.w], v = x && x.vil || M.at[r.town].vil[0], own = seatOf(P, r.town), sk = B.seekers(P, r), top = sk.here.find(q => q.fid && q.k !== '숨은자' && q !== s), h = helper(P);
  return { it: K.n, say: B.said(P, r, hop), see: K.see, w: W.n, v: v ? A.vil(P, v).n : place(r.town).n, town: place(r.town).n, man: '약초꾼', sk: s ? s.n : '도적 두목', sf: s ? s.fn : (sk.here[0] || {}).fn || '떠돌이', strong: top ? top.fn : '이름난 문파', own: own ? own.n : '산문', help: h ? h.name : '', up: elder(P) };
}
function tagsOf(P, r, hop, s) {
  const K = kindOf(r), f = my(P) && LIFE.facDef(my(P)), t = [K.k]; if (r.lie) t.push('거짓', r.lie); if (hop === 1) t.push('건넘'); if (hop === 2) t.push('거간'); if (hop >= 3) t.push('문파');
  if (r.g >= 3) t.push('큰짐승'); if (s) t.push(s.need); if (helper(P)) t.push('맡길사람'); if (B.said(P, r, hop) !== K.n) t.push('부풀림'); if (B.seekers(P, r).road.length) t.push('센쪽'); if (f && f.t === '정') t.push('정파사람'); return t;
}
const npcOf = (P, name, realm, sex) => { const n = I().makeNpc(P, name, [0, 0], { name, sex: sex || 'm', age: 36, martial: realm > 0 }); return Object.assign(n, { name, realm, martial: realm > 0, fid: null, title: null }); };
const BG = { 약방: 'market', 객잔: 'inn' }, bgW = r => G.LAND.WILD[wild(r).kind].bg, own1 = {};
const E = (id, t, play, bg) => { const e = own1[id] || (own1[id] = { id: 'boon:' + id, play }); return Object.assign({}, e, { t, bg }); };
const ROUGH = ['m_사파', 'm_숨은자', 'f_덫', 'road']; // 연습이 아닌 싸움. 이기고 지는 것만 가리고 목숨까지는 걸지 않는다
const run = function* (P, id, t, play, bg, o) { return yield* LV.script(P, Object.assign(E(id, t, play, bg), o.beast ? { beast: o.beast } : null), ROUGH.includes(id) ? Object.assign({ fightOpt: { spar: false } }, o) : o); };
const pay = (P, v) => { v = Math.max(1, Math.round(v)); P.wealth = (P.wealth || 0) + v; I().say(P, `${J(I().money(v), '을를')} 손에 쥐었다.`, 'muted'); };
const take = (P, T, r, down) => { const K = kindOf(r), g = r.g; // 상한 것은 한 등급 아래의 값이다
  if (!K.good) { pay(P, GR[g].p * 1.5); return null; }
  const k = down ? (D.KIND.find(x => x.g === g - 1 && x.k === '약초' && x.good && (g === 2 || x.good.replace(/\d/, '') === K.good.replace(/\d/, ''))) || D.KIND.find(x => x.g === g - 1 && x.good && x.k === '약초')) : K; if (!k) return null;
  const it = LIFE.BAG.add(P, k.good, `${place(r.town).n} ${wild(r).n}에서 캔 것`); I().say(P, down ? `상한 것이라 약방에서는 ${k.n} 값으로 쳐 준다고 했다.` : `${J(k.n, '을를')} 얻었다.`, 'ok'); return { it, k }; };

B.scene = function* (P, q, mo) {
  const T = st(P); if (!P.alive) return; if (q.s === 'hold' || q.s === 'ate') { yield* later(P, T, q, mo); return; }
  const r = T.on.find(x => x.id === q.id); if (!r || r.heard || busy(P) || q.y !== P.year || LIFE.indoors(P) && !q.order || q.order && !my(P)) return; let hop = q.hop; const K = kindOf(r), W = wild(r);
  P.month = mo; r.heard = T.last = P.year; if (P.v2.hear) P.v2.hear.last = P.year;
  // 듣는다. 아직 안 쓴 대본부터
  const l = q.order ? D.HEAR.filter(x => x.id === 'order') : D.HEAR.filter(x => x.k === K.k && (K.k === '짐승' ? x.hop === Math.min(1, hop) : x.hop === hop)); l.sort((a, b) => (T.used[a.id] || 0) - (T.used[b.id] || 0)); const h = l[0]; if (P.walks && (!h || T.used[h.id])) return; /* 같은 약초꾼이 같은 말로 두 번 오지 않는다(2026-12-31 손 플레이) */ T.used[h.id] = P.year;
  const title = K.k === '짐승' ? '산을 비우게 한 짐승' : { 1: '산에서 온 약초꾼', 2: '약방에 도는 말', 3: '칼 찬 사람들이 가는 산', 4: '온 강호가 찾는 약초' }[r.g], V = vars(P, r, hop, null); V.man = h.man;
  const out = yield* run(P, h.id, title, h.play, q.order ? 'sect' : hop === 0 ? A.vil(P, A.map().at[r.town].vil[0]).bg || 'market' : 'market', { n: npcOf(P, h.man, 0, h.man === '산골 아이' ? 'f' : 'm'), vars: V, tags: tagsOf(P, r, hop, null) });
  const help = helper(P); if (!P.alive || !out || out === '흘림') return;
  if (out === '맡김') { sent(P, T, r, help); return; } if (out === '늦감') hop = Math.max(2, hop);
  yield* go(P, T, r, hop, q);
};
function sent(P, T, r, h) { // 아랫사람의 셈도 같다. 센 사람이 와 있으면 빈손으로 돌아온다
  const K = kindOf(r), s = B.seekers(P, r).here.reduce((a, x) => Math.max(a, x.realm), 0), n = `${place(r.town).n} ${wild(r).n}`; if (!h) return;
  if (r.lie) { I().say(P, `${n}에 다녀온 ${J(h.name, '은는')} 헛소문이었다고 했다. 신발 바닥이 다 닳아 있었다.`, 'bond'); close(P, T, r, '헛것'); return; }
  if ((h.realm || 0) >= s) { I().say(P, `${J(h.name, '이가')} ${n}에서 ${K.good ? J(K.n, '을를') + ' 캐서' : '일을 마치고'} 돌아왔다. 가는 길에 본 것을 밤늦게까지 이야기했다.`, 'bond'); if (K.good) { const g = take(P, T, r, false); if (g) mark(P, T, r, g, B.seekers(P, r).here[0]); } h.bond = Math.min(100, (h.bond || 0) + 3); close(P, T, r, '나', P.name); }
  else I().say(P, `${J(h.name, '은는')} ${n}에서 저보다 센 사람을 만나 그냥 내려왔다고 했다. 다친 데는 없었다.`, 'bond');
}
function* go(P, T, r, hop, q) {
  const K = kindOf(r), sk = B.seekers(P, r), bg = bgW(r);
  if (r.lie) { const fk = K.k === '짐승' && D.FAKE['짐승' + r.lie] ? '짐승' + r.lie : r.lie, s = r.lie === '덫' ? { n: '도적 두목', fn: '도적', need: '돈', realm: Math.min(3, r.g) } : null, V = vars(P, r, hop, s), out = yield* run(P, 'f_' + fk, '헛소문의 끝', D.FAKE[fk], bg, { n: npcOf(P, V.sk, s ? s.realm : 0), vars: V, tags: tagsOf(P, r, hop, s) }); close(P, T, r, '헛것'); if (out === '덫깨짐' && A.dwell(P)[r.w]) A.empty(P, r.w); return; }
  // 산문이 지키는 산이면 산문부터. 일찍 들었으면 아직 아무도 없을 수 있다
  const guard = sk.here.find(x => x.k === '산문'), come = sk.here.filter(x => x.k !== '산문'), s = q.order ? null : guard || (hop === 0 ? (come.find(x => x.k === '약초꾼' && hash(`${r.id}${r.w}마을`) < 0.4) || null) : come.length ? come[Math.floor(hash(`${seed(P)}|${r.id}|만남`) * Math.min(2, come.length))] : null);
  if (hop >= 3 && !guard && come.length && hash(`${seed(P)}|${r.id}|늦음`) < 0.35) { yield* run(P, 'f_빈자리', '먼저 다녀간 사람', D.FAKE.빈자리, bg, { n: null, vars: vars(P, r, hop, come[0]), tags: tagsOf(P, r, hop, come[0]) }); close(P, T, r, '임자', come[0].fn); return; }
  if (s) {
    const V = vars(P, r, hop, s), n = npcOf(P, s.n, s.realm), out = yield* run(P, 'm_' + s.k, s.k === '산문' ? '남의 산' : '먼저 온 사람', D.MEET[s.k], bg, { n, vars: V, tags: tagsOf(P, r, hop, s) }); if (!P.alive) return;
    if (out === '삼') { const v = GR[r.g].p * 0.8; if ((P.wealth || 0) >= v && K.good) { P.wealth -= v; const g = take(P, T, r, false); if (g) mark(P, T, r, g, null); close(P, T, r, '나', P.name); } else { I().say(P, '부르는 값을 다 치를 돈이 없었다. 빈손으로 산을 내려왔다.', 'muted'); close(P, T, r, '임자', s.fn); } return; }
    if (out === '나눔') { pay(P, GR[r.g].p * 0.45); close(P, T, r, '나눔', s.fn); return; } if (out === '품삯') { pay(P, Math.min(40, 2 + GR[r.g].p * 0.12)); close(P, T, r, '임자', s.fn); return; } if (out === '합의') { pay(P, GR[r.g].p * 0.3); close(P, T, r, '임자', s.fn); return; }
    if (out === '빼앗음') { const g = take(P, T, r, false); if (g) mark(P, T, r, g, s); close(P, T, r, '나', P.name); return; }
    if (out !== '앞섬') { close(P, T, r, '임자', s.fn); if (out === '살림' && s.need === '목숨') T.thank = { y: P.year + 2, t: `${place(r.town).n}에서 약을 양보받은 사람이 인편에 소식을 보냈다. 앓던 이가 마당을 걸어 다닌다고 했다.` }; return; }
  }
  const V = vars(P, r, hop, s), kind = K.k === '짐승' ? (r.g >= 3 ? '영물' : '범') : D.PLACE[wild(r).kind] || '숲', out = yield* run(P, 's_' + kind, K.k === '짐승' ? K.n : wild(r).n, D.SITE[kind], bg, { beast: K.k === '짐승' ? K.n : null, n: null, vars: V, tags: tagsOf(P, r, hop, s) }); if (!P.alive) return;
  if (out === '살림') { close(P, T, r, '살림', P.name); return; } if (out !== '얻음' && out !== '상함') { close(P, T, r, out === '놓침' && come[0] ? '임자' : '못찾음', come[0] ? come[0].fn : null); return; }
  // 사문이 시킨 일이면 물건은 사문의 것이다
  if (q.order) { const f = LIFE.facDef(my(P)); if (P.member) P.member.merit = (P.member.merit || 0) + r.g * 12; close(P, T, r, '나', f.n); if (!K.good) { I().say(P, `산 아래 사람들이 산문까지 올라와 인사를 하고 갔다. ${elder(P)}도 수고했다고 말했다.`, 'ok'); return; } I().say(P, `캔 것은 ${f.n}의 약당에 들였다. 장부에 내 이름이 적혔다.`, 'ok'); if (r.g >= 2) { const k = D.KIND.find(x => x.g === r.g - 1 && x.k === '약초'); LIFE.BAG.add(P, k.good, `${f.n} 약당에서 받은 것`); I().say(P, `약당에서 수고한 몫으로 ${J(k.n, '을를')} 내주었다.`, 'ok'); } return; }
  const road = r.g >= 3 && (sk.road[0] || (come.find(x => (x.k === '낭인' || x.k === '사파') && x !== s))); // 산 위에서 부딪치기 싫은 사람은 내려오는 길에서 기다린다
  if (road) { const V2 = vars(P, r, hop, road), o2 = yield* run(P, 'road', '고갯마루의 사람', D.ROAD, 'mountain', { n: npcOf(P, road.n, road.realm), vars: V2, tags: tagsOf(P, r, hop, road) }); if (!P.alive) return; if (o2 !== '지킴') { I().say(P, `산에서 얻은 것은 ${road.n}의 손에 넘어갔다.`, 'muted'); close(P, T, r, '임자', road.fn); return; } }
  const g = take(P, T, r, out === '상함'); if (g) mark(P, T, r, g, s && s.k !== '산문' ? s : come[0] || null); close(P, T, r, '나', P.name);
}

// ---------- 얻은 뒤. 먹고 팔고 주고 숨기는 것은 가방에서 내가 고른다 ----------
// 중품부터는 누가 가졌는지도 소문이 된다
function mark(P, T, r, g, s) { const p = g.it.pill; if (r.g < 3 || !p || !['중품', '상품', '극품'].includes(p.g)) return; p.boon = r.id; T.hot.push({ id: r.id, n: g.k.n, g: r.g, y: P.year, town: r.town, foe: s ? { n: s.n, need: s.need, realm: s.realm, k: s.k } : { n: '떠돌이 무사', need: '돈', realm: 2, k: '낭인' }, ate: (P.pillAte || {})[g.k.n] || 0, sold: soldN(P) }); I().say(P, `산을 내려오는 나를 본 사람이 여럿이었다. ${J(g.k.n, '을를')} 누가 가졌는지도 곧 소문이 될 것이었다.`, 'muted'); }
const soldN = P => { const e = LIFE.ECON && P.econ, s = e && e.sold || {}; return Object.values(s).reduce((a, b) => a + b, 0); };
function hot(P, T) {
  if (T.thank && T.thank.y <= P.year) { I().say(P, T.thank.t, 'world', P.month || 1); T.thank = null; }
  for (const h of T.hot.slice()) {
    if (P.year <= h.y) continue; const have = (P.pills || []).some(x => x.boon === h.id), drop = () => { T.hot = T.hot.filter(x => x !== h); };
    if (P.year - h.y > 6) { drop(); continue; } if (busy(P) || LIFE.indoors(P) || P.v2.queue.some(q => q.k === 'boon')) continue;
    if (have) { if (h.held && P.year - h.held < 3 || (h.held && h.g < 4)) continue; put(P, { s: 'hold', id: h.id }); return true; } // 숨기고 있으면 찾아온다
    if (((P.pillAte || {})[h.n] || 0) > h.ate) { if (['산문', '약초꾼', '상회'].includes(h.foe.k)) { drop(); continue; } put(P, { s: 'ate', id: h.id }); return true; } // 먹었으면 노리는 사람은 없고 원한이 남는다
    drop(); if (h.gone) continue; I().say(P, soldN(P) > h.sold ? `${J(h.n, '을를')} 사 간 상회에 밤손님이 들었다고 한다. 지키던 사람이 둘 다쳤다. 그날 뒤로 나를 따라다니던 눈은 없어졌다.` : `${J(h.n, '은는')} 이제 내 손에 없다. 소문을 듣고 온 사람들도 그 말을 확인하고는 하나씩 돌아갔다.`, 'world', P.month || 1);
  }
  return false;
}
function* later(P, T, q, mo) {
  const h = T.hot.find(x => x.id === q.id); if (!h || busy(P) || LIFE.indoors(P)) return; const have = (P.pills || []).findIndex(x => x.boon === h.id), f = h.foe; if ((q.s === 'hold') !== (have >= 0)) return; P.month = mo;
  const V = { it: h.n, say: h.n, see: '', w: '', v: '', town: place(h.town).n, man: f.n, sk: f.n, sf: '', strong: '', own: '', help: '', up: elder(P) }, n = npcOf(P, f.n, f.realm), out = yield* run(P, q.s, q.s === 'hold' ? '대문을 두드린 사람' : '약을 놓친 사람', q.s === 'hold' ? D.HOLD : D.ATE, 'manor', { n, vars: V, tags: [f.need] });
  if (!P.alive) return; if (q.s === 'ate') { T.hot = T.hot.filter(x => x !== h); return; } h.held = P.year;
  if (['팜', '줌', '빼앗김'].includes(out)) { P.pills.splice(have, 1); if (out === '팜') pay(P, GR[h.g].p * 1.1); h.gone = 1; T.hot = T.hot.filter(x => x !== h); }
}
})(typeof window !== 'undefined' ? window : globalThis);
