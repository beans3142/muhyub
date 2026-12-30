// 난 마을과 행동 반경(2026-12-26 사용자: 출신 마을을 정하고, 초기는 마을 근처로 묶고, 행동 반경을 만든다). 자료 v2/data/village.js와 v2/data/village/*.js, 설계 docs/design/world/village.md.
//  - 난 마을은 생의 씨앗이 정하고 P.v2.vil에 남는다. 마을마다 이름 있는 여섯 사람이 인연으로 들어와 나와 함께 늙는다
//  - 갈 수 있는 거리(행동 반경)와 이름이 닿는 거리(영향, v2/engine/world/reach.js R.mine)는 다른 자다. 앞의 것은 나이와 처지가, 뒤의 것은 경지와 이름과 자리가 정한다
//  - 얼굴을 보는 일은 반경 안에서만 난다. 밖의 일은 소문이나 편지로 오거나, 길을 나섰다는 한 줄을 달고 온다
//  - 마을을 떠나는 날, 떠난 뒤의 소식, 돌아온 날이 한 벌이다. 집이 말없이 옮겨지지 않는다
(function (G) {
'use strict';
const LIFE = G.LIFE, A = LIFE && LIFE.LAND, R = LIFE && LIFE.REACH, LV = LIFE && LIFE.LEV, D = G.VILLAGE; if (!A || !R || !LV || !D) return;
const V = LIFE.VIL = {}, I = () => LIFE._in, place = id => G.PLACES2[id], J = (a, b) => I().J(a, b), hash = A.hash, has = (n, r) => ((n && n.rels) || []).includes(r);
const town = v => (A.map().vil[v] || {}).town || null, vname = v => (A.map().vil[v] || {}).n || '';
let BORN = null; // 지금 보고 있는 생이 난 마을. 이름난 사람이 없는 마을도 난 곳이면 G.VILLAGE_BORN의 이웃이 산다
const st = V.st = P => { const s = P.v2 && P.v2.vil || null; BORN = s && s.born; return s; };
const pick = (l, u) => l[Math.floor(u * l.length) % l.length], roll = (P, k) => hash(`${P.seed}|${P.year}|${k}`);
const SLOT = ['촌장', '일', '말', '또래', '다툼', '곤란'];

// ---------- 난 마을 ----------
V.setup = function (P) {
  if (!P.v2 || P.v2.vil !== undefined) return st(P); const h = P.birthHome || P.home, T = h && A.town(h), of = P.v2.sp ? [P.v2.sp.vil] : (G.VILLAGE_OF || {})[P.v2.start];
  const l = T ? (of ? of.filter(v => T.vil.includes(v)) : T.vil) : []; if (!l.length) { P.v2.vil = { born: null }; return P.v2.vil; }
  const born = l[Math.floor(hash(`${P.seed}|난 마을`) * l.length)], fresh = P.age < 7 && P.place === h;
  return P.v2.vil = { born, at: fresh ? born : null, since: P.year, tie: pick(['밭', '품', '물꼬'], hash(`${P.seed}|이웃`)), left: null, late: !fresh, day: {}, heard: {}, news: -9, back: [] };
};
V.start = function (P) { const s = V.setup(P), d = s && s.born && D[s.born]; if (d) I().say(P, txt(P, d.home), 'world'); }; // 태어난 날의 한 줄(v2.js startSetup)
V.born = P => { const s = st(P); return s && s.born ? A.map().vil[s.born] : null; };
V.here = P => { const s = st(P); return s && s.at && town(s.at) === P.place ? s.at : null; }; // 지금 사는 마을. 산문이나 객지에 있으면 null
const house = P => { const f = (P.bonds || []).find(b => has(b, '아버지')) || (P.bonds || []).find(b => has(b, '어머니')); if (!f || !f.name) return P.name; const g = f.surname && f.name.startsWith(f.surname) ? f.name.slice(f.surname.length) : f.name.length > 2 ? f.name.slice(-2) : f.name; return J(g, '이가').endsWith('이') ? g + '이네' : g + '네'; };
const txt = (P, t, n, x) => LV.fill({ P, fem: P.sex === 'f', vars: Object.assign({ n: n ? n.name : '', h: house(P), v: vname((st(P) || {}).at || (st(P) || {}).born), town: (place(P.place) || {}).n || '' }, x) }, t);
V.text = txt;

// ---------- 여섯 사람 ----------
const hasFirst = id => Object.keys(G.VILLAGE_LEAD || {}).some(k => k.split(':')[0] === id);
const OWN = {}, own = v => OWN[v] || (OWN[v] = SLOT.map(k => { const B = (G.VILLAGE_BORN || {})[k]; if (!B) return Object.assign({ k, any: true }, G.VILLAGE_ANY[k]); const l = Array.isArray(B) ? B : [B[(A.map().vil[v] || {}).work] || B.논밭]; return Object.assign({ k, own: true }, l[Math.floor(hash(v + k) * l.length)]); })); // 마을마다 늘 같은 이웃이 산다
const rowsOf = v => D[v] ? D[v].folk : v === BORN && G.VILLAGE_BORN ? own(v) : SLOT.map(k => Object.assign({ k, any: true }, G.VILLAGE_ANY[k]));
const bondOf = (P, v, k) => (P.bonds || []).find(b => b.vil === v && b.folk === k) || null;
V.row = n => n && n.vil ? rowsOf(n.vil).find(r => r.k === n.folk) : null;
V.folk = (P, v) => (P.bonds || []).filter(b => b.folk && (!v || b.vil === v));
const NM = { m: ['돌쇠', '만복', '칠성', '대근', '춘삼', '막동'], f: ['순금', '점순', '옥분', '간난', '복녀', '분이'] };
V.meet = function (P, v, k) { // 한 사람을 인연에 들인다. 주연과 또래 인물은 제 장면에서 만난다
  const old = bondOf(P, v, k); if (old) return old; const r = rowsOf(v).find(x => x.k === k); if (!r) return null; const X = A.vil(P, v), s = `${P.seed}|${v}|${k}`;
  if (r.lead) { let b = (P.bonds || []).find(x => x.v2id === r.lead); const q = LV.PERSON[r.lead]; // 첫 장면이 따로 있는 주연은 그 장면에서, 나머지는 이웃으로 만난다
    if (!b && q && G.V2.meetPeer && P.age >= 6 && P.year - q.born >= 4 && !hasFirst(r.lead)) { b = G.V2.meetPeer(P, q, '이웃'); if (b) b.bond = Math.max(b.bond || 0, 12); }
    if (b && !b.vil) { b.vil = v; b.folk = k; } return b || null; }
  const kid = k === '또래' || k === '다툼', sex = r.s || 'm', name = r.n || (k === '촌장' ? X.head.n : k === '일' ? X.man.n : kid ? pick(NM[sex], hash(s)) : r.r || pick(G.LAND.SUR, hash(s)) + '씨');
  const age = Math.max(1, kid ? P.age + (r.o || 0) : (r.o || 40) + P.age), role = r.any ? `${vname(v)} ${k === '일' ? X.man.k : r.r || '이웃'}` : r.r;
  const n = I().makeNpc(P, '마을 사람', [0, 0], { name, sex, age, martial: false, band: [0, 0], _reg: 1 });
  Object.assign(n, { name, sex, age, born: P.year - age, role, realm: 0, martial: false, fid: null, org: null, title: null, home: town(v), vil: v, folk: k, ageY: P.year }); I().meet(P, n, '이웃'); n.bond = Math.max(n.bond || 0, k === '다툼' ? 2 : 10); n.rels = ['이웃']; n.log.push(`${P.age}세 · ${vname(v)}의 이웃`); return n;
};
// 어린 날의 사건이 새 사람을 세울 때 마을 사람을 먼저 세운다(engine/life.js makeNpc). 자리와 나이와 성별이 맞을 때만
const CAST = [[/^(?:이웃|동네|옆집|마을|윗집|아랫집) ?(?:사내)?아이$|^(?:동네|이웃) 꼬마$|^어릴 적 동무$/, ['다툼', '또래'], 'm'], [/^(?:이웃|동네|옆집|마을) 계집아이$/, ['또래', '다툼'], 'f'], [/^(?:이웃|동네|마을) (?:할머니|할멈|노파)$/, ['말', '일'], 'f'], [/^(?:이웃|동네|마을) (?:노인|할아버지|영감)$|^마을 노인$/, ['말', '촌장'], 'm'], [/^(?:마을 )?(?:촌장|이장)$/, ['촌장'], 'm'], [/^이웃(?: 어른| 아저씨| 농부| 사내)?$|^마을 사람$/, ['일'], null], [/^이웃 (?:아낙|아주머니)$|^마을 아낙$/, ['곤란', '일'], 'f']];
V.stand = function (P, role, o = {}) {
  const v = P.v2 && P.age >= 6 && P.age < 16 && !P.member && !P.captivity && !P.jail && !o.fac && !o.surname && V.here(P); if (!v || !role) return null;
  const c = CAST.find(x => x[0].test(role)); if (!c) return null; const s = st(P);
  for (const k of c[1]) { const r = rowsOf(v).find(x => x.k === k); if (!r || r.lead || c[2] && (r.s || 'm') !== c[2] || o.sex && (r.s || 'm') !== o.sex) continue; const n = V.meet(P, v, k); if (!n || n.alive === false || s.cast && s.cast[k] === P.year) continue; (s.cast = s.cast || {})[k] = P.year; return n; }
  return null;
};

// ---------- 행동 반경 ----------
// 0 집 · 1 마을 · 2 고을 · 3 이웃 고을 · 4 길. 경지는 어디에도 없다
const NAME = ['집', '마을', '고을', '이웃 고을', '길'], NEXT = 20;
V.scale = function (P) {
  let k = P.age < 6 ? 0 : P.age < 10 ? 1 : P.age < 15 ? 2 : 4, why = P.age < 15 ? '나이' : '';
  const v = V.here(P), w = v && A.map().vil[v].work; if (k === 2 && ['길목', '고기잡이', '갯마을'].includes(w)) { k = 3; why = '집안의 일'; } // 뱃길과 길목의 아이는 이웃 고을까지 따라다닌다
  const cut = (n, t) => { if (k > n) { k = n; why = t; } };
  if (LIFE.indoors && LIFE.indoors(P)) cut(2, '산문'); if (P.hurt >= 2) cut(0, '다친 몸'); if (V.mourning && V.mourning(P)) cut(1, '상중'); if (P.closed || P.plan === '폐관') cut(0, '폐관'); if (P.jail || P.captivity) cut(0, '갇힌 몸');
  return { k, n: NAME[k], why };
};
V.far = P => [0, 0, 0, NEXT, NEXT][V.scale(P).k]; // 말없이 얼굴을 볼 수 있는 지도 거리. 이보다 멀면 길을 나선 까닭이 있어야 한다
V.sees = (P, at) => at === P.place || R.dist(at, P.place) <= V.far(P); // 눈앞에서 겪을 수 있는 자리인가
V.town = v => town(v);

// ---------- 어린 날의 주연 ----------
// 토박이는 그 마을에서만, 지나는 손님은 그 길목에서만 온다. 그 밖의 마을 아이는 소문으로 이름만 듣는다
V.leadOk = function (P, id, e) {
  const L = (G.VILLAGE_LEAD || {})[`${id}:${e.id}`]; if (!L || !L.at) return true; const s = st(P); if (!s || !s.born || P.age >= 16 || P.member || town(L.at) !== P.place) return true; // 어린 날 그 고을에 살 때만 마을을 가린다
  if (s.at === L.at && town(L.at) === P.place) return true;
  return !!(L.half && V.here(P) && town(L.at) === P.place && hash(`${P.seed}|${id}|장날`) < 0.5);
};

// 다른 마을에 사는 주연인가(또래 소개에서 뺀다)
V.other = (P, id) => { const s = st(P); if (!s || !s.born) return false; for (const k in G.VILLAGE_LEAD) { const L = G.VILLAGE_LEAD[k]; if (L.at && k.split(':')[0] === id) return true; } return Object.keys(D).some(v => D[v].folk && D[v].folk.some(r => r.lead === id)); };
// 같은 메밀밭이라도 이웃이 무엇으로 엮였는지에 따라 첫 줄이 다르다
V.leadLine = function (P, id, e) { const s = st(P), l = ((G.VILLAGE_TIE || {})[`${id}:${e.id}`] || {}), t = s && (s.at === ((G.VILLAGE_LEAD || {})[`${id}:${e.id}`] || {}).at ? l[s.tie] : l.장날); return t ? txt(P, t) : null; };
// 강호로 나서는 해에는 정말로 고을을 떠난다. 가까운 고을부터
V.near = P => { const l = Object.keys(A.map().at).filter(k => k !== P.place && place(k).v > 0 && ['성', '진', '관문'].includes(place(k).t) && R.dist(k, P.place) <= 60).sort((a, b) => R.dist(a, P.place) - R.dist(b, P.place)).slice(0, 3); return l.length ? pick(l, P.R()) : null; };
V.out = function (P) { const w = P.home === P.place && V.near(P); if (w) I().moveTo(P, w); };

// ---------- 해마다 ----------
const say = (P, t, c, mo) => { if (mo && mo > (P.month || 1) && LIFE.INNER) (P.v2.lineQ = P.v2.lineQ || []).push({ y: P.year, mo, t, c: c || 'bond' }); else I().say(P, t, c || 'bond', mo || P.month || 1); }; // 앞달의 줄은 그 달이 올 때 적는다(LIFE.INNER.month). 한 해 기록의 달이 거꾸로 가지 않게
const free = P => !P.jail && !P.captivity && !P.closed && P.plan !== '폐관' && !(P.chain && !P.chain.paused);
V.year = function (P) {
  const s = V.setup(P); if (!s || !s.born || !P.alive) return;
  // 집을 옮겼는데 장면이 없었으면(산문에 들었거나, 팔려 갔거나, 다른 사건이 데려갔거나) 떠난 날을 한 줄로라도 적는다
  if (s.at && (town(s.at) !== P.place || LIFE.indoors && LIFE.indoors(P) && P.member && P.member.kind === '정식')) quietLeave(P);
  const v = V.here(P); if (v && P.age >= 6 && P.age < 16 && free(P)) child(P, s, v);
  if (P.age >= 7) deaths(P, s);
  if (s.left && P.age >= 8 && !P.jail && !P.captivity) { news(P, s); back(P, s); }
};
function child(P, s, v) {
  const rows = rowsOf(v), first = P.age - (s.moved && s.at !== s.born ? P.age - (P.year - s.moved) : 6); let told = 0;
  const mo0 = 2 + Math.floor(roll(P, '첫달') * 4); // 처음 알아 가는 차례와 달은 생마다 다르다
  const order = rows.slice().sort((a, b) => hash(`${P.seed}|${v}|${a.k}`) - hash(`${P.seed}|${v}|${b.k}`)), room = roll(P, '몇') < 0.45 ? 2 : P.age < 10 ? 1 : 2;
  for (const r of order) { if (told >= room || bondOf(P, v, r.k) || r.lead && hasFirst(r.lead)) continue; const n = V.meet(P, v, r.k), l = [].concat(r.see || []); if (n && l.length) { say(P, txt(P, l[0], n), 'bond', mo0 + told * 5); told++; } } // 한 해에 둘씩 알아 간다
  for (const r of rows) if (r.lead) V.meet(P, v, r.k);
  const d = D[v]; if (d && d.hear) for (const id in d.hear) { const k = '들음' + id; if (s.day[k] || P.age < 8 || told || (P.bonds || []).some(b => b.v2id === id) /* 이미 만난 아이를 모르는 아이처럼 전하지 않는다 */ || roll(P, k) > 0.45) continue; s.day[k] = P.year; say(P, txt(P, d.hear[id]), 'world', 9); told++; break; }
  if (told) return; const l = []; rows.forEach(r => (r.day || []).forEach((x, i) => { const n = bondOf(P, v, r.k), k = v + r.k + i; if (n && n.alive !== false && !s.day[k] && P.age >= x[0] && P.age <= x[1]) l.push([k, x[2], n]); }));
  if (l.length && roll(P, '하루') < 0.8) { const x = pick(l, roll(P, '무엇')); s.day[x[0]] = P.year; x[2].bond = (x[2].bond || 0) + 2; say(P, txt(P, x[1], x[2]), 'bond', 3 + Math.floor(roll(P, '달') * 8)); }
}
// 부고. 마을에 살면 그 자리에서, 떠나 있으면 거리만큼 늦게 듣는다
const late = (P, v) => { const d = R.dist(P.place, town(v)); return d <= NEXT ? 0 : d <= 70 ? 1 : 2; };
function deaths(P, s) {
  for (const n of V.folk(P)) if (n.alive === false && n.vil && !n._vg) { const r = V.row(n); if (!r || !r.gone) { n._vg = P.year; continue; } const y = n.died || P.year; n.died = y; if (V.here(P) === n.vil) { n._vg = P.year; say(P, txt(P, r.gone, n), 'bond'); } else if (P.year - y >= late(P, n.vil) && !(P.closed || P.plan === '폐관')) { n._vg = P.year; if (P.year - s.news < 1) { n._vg = 0; continue; } s.news = P.year; say(P, carry(P, txt(P, r.gone, n), P.year - y), 'bond'); } }
}
const CARRY = {
  산문: ['산에 땔감을 대는 사내가 고향 소식을 전했다.', '산 아래 심부름을 다녀온 사제가 고향 사람을 만났다고 했다.', '집에서 온 편지에 고향 소식이 끼어 있었다.', '참배객 가운데 고향 말씨를 쓰는 사람이 있었다.', '고향에서 올린 시주 짐을 따라온 사람과 문간에서 물을 나누어 마셨다.', '장을 보러 내려간 길에 고향 쪽 사람 옆에 앉았다.'],
  뒷골목: ['고향에서 올라온 짐꾼이 술을 얻어 마시며 말했다.', '소식을 파는 아이가 돈은 됐다며 고향 이야기를 했다.', '고향 쪽 길을 맡은 사람이 지나는 말로 전했다.', '노름판에 고향 말씨를 쓰는 사람이 끼어 있었다.', '고향 마을에서 빚을 지고 달아난 사내가 내 이름을 대며 찾아왔다.'],
  관: ['고향에서 온 문서 사이에 아는 이름이 있었다. 아전에게 물었다.', '고향 고을의 역졸이 물을 마시며 말했다.', '송사를 하러 온 사람이 고향 마을 사람이었다.', '부역 명부를 보다가 아는 이름에서 손이 멈추었다. 데려온 사람에게 물었다.'],
  길: ['객잔에서 고향 쪽으로 다니는 표사를 만났다.', '고향 말씨를 쓰는 장사꾼이 있어 옆에 앉았다.', '나루에서 고향 사람을 만났다. 그쪽이 먼저 알아보았다.', '비를 피한 처마 밑에 고향 쪽에서 온 봇짐장수가 있었다.', '주막 벽에 기대 자던 짐꾼이 잠꼬대로 고향 마을 이름을 불렀다. 깨기를 기다려 물었다.'],
  집: ['장에서 고향 쪽 사람을 만났다.', '봇짐장수가 고향 마을을 지나왔다고 했다.', '고향에서 인편으로 말이 왔다.', '친척 집 잔치에서 고향 소식을 들었다.', '고향 사람이 볼일을 보러 왔다가 우리 집 툇마루에서 쉬어 갔다.', '소금 장수가 도는 길에 고향이 끼어 있었다.'],
};
V.lot = P => { const f = P.member && !P.flags.ronin && LIFE.facDef(P.member.fid); return f && LIFE.indoors && LIFE.indoors(P) ? '산문' : f && (f.t === '관') || P.career === 'official' || P.career === 'military' ? '관' : f && ['info', 'gang', 'bandit', 'beggar', 'assassin'].includes(f.lad) ? '뒷골목' : P.plan === '강호 유람' ? '길' : '집'; };
const LAG = ['', '지난해 일이라고 했다. ', '벌써 이태 전 일이라고 했다. ', '여러 해가 지난 일이라고 했다. '];
function carry(P, t, lag) { const s = st(P), l = CARRY[V.lot(P)], k = (s.cn = (s.cn || 0) + 1); return `${l[(k + Math.floor(hash(P.seed + '소식') * 9)) % l.length]} ${LAG[Math.min(3, Math.max(0, lag))]}${t}`; }
function news(P, s) {
  if (P.closed || P.plan === '폐관' || P.year - s.left.y < 2 || P.year - s.news < 4 || roll(P, '고향소식') > 0.35) return;
  const l = [], T = P.v2.hear; if (T && T.home == null && P.age >= 13 && LIFE.HEAR) { const h = LIFE.HEAR.home && LIFE.HEAR.home(P); if (h && h.miss) l.push(['놓침', h.miss, null, h]); } // 마을에 있었으면 겪었을 일을 뒤늦게 듣는다
  for (const n of V.folk(P, s.born)) { const r = V.row(n); if (n.alive === false || !r) continue; (r.news || []).forEach((t, i) => { const k = '소식' + n.folk + i; if (!s.heard[k] && !(i === 1 && !s.heard['소식' + n.folk + 0])) l.push([k, t, n]); }); }
  if (!l.length) return; const x = l[0][0] === '놓침' ? l[0] : pick(l, roll(P, '어느소식')); s.heard[x[0]] = P.year; s.news = P.year; if (x[3]) T.home = P.year; say(P, carry(P, txt(P, x[1], x[2], x[3] ? { man: x[3].name || '' } : null), 0), 'bond', 2 + Math.floor(roll(P, '소식달') * 10));
}

// ---------- 떠나는 날 ----------
const giveable = (P, v) => V.folk(P, v).filter(n => n.alive !== false && (V.row(n) || {}).give);
function depart(P, why, item, open) { const s = st(P); s.left = { y: P.year, age: P.age, from: s.at, why, item: item || null, shut: open ? 0 : 1 }; s.at = null; }
function quietLeave(P) { // 묻지 않고 떠나게 된 날
  const s = st(P), v = s.at, l = giveable(P, v), n = l.length && pick(l, roll(P, '배웅')), r = n && V.row(n), f = P.member && LIFE.facDef(P.member.fid), own = P.flags.wasSold || P.captivity;
  if (P.age >= 6 && v === s.born && r && !own) { say(P, `${f && P.member.kind === '정식' ? '산에 드는 날' : `${vname(v)}을 떠나던 날`.replace(/^(.*?)을 /, (m, a) => J(a, '을를') + ' ')}이었다. ${txt(P, r.bye, n)}`, 'bond'); depart(P, f ? '입문' : '떠남', [n.folk, r.give[0], txt(P, r.give[1], n)], n.folk === '다툼'); }
  else depart(P, own ? '끌려감' : '떠남');
  if (!own && !f && P.age >= 12 && town(v) !== P.place && place(P.place)) say(P, pick([`${place(P.place).n}에서는 장터 뒤에 방을 하나 얻었다. 문을 열면 남의 집 빨래가 보였다.`, `${place(P.place).n}에 닿은 것은 저녁이었다. 첫날은 다리 밑에서 자고 이튿날 헛간을 하나 빌렸다.`, `${place(P.place).n}의 골목은 고향보다 좁고 소리가 많았다. 며칠은 남의 집 문을 우리 집 문으로 알고 돌아보았다.`], roll(P, '새방')), 'bond');
}
// 집을 나서는 날의 장면. 들를 수 있는 집은 하나다. 고른 사람이 물건을 주고, 들르지 못한 사람이 돌아올 까닭이 된다
V.leave = function* (P, why, to) {
  const s = V.setup(P); if (!s || !s.at || P.age < 6) return; const v = s.at, l = ['말', '일', '또래', '곤란', '촌장'].map(k => bondOf(P, v, k)).filter(n => n && n.alive !== false && (V.row(n) || {}).bye), foe = bondOf(P, v, '다툼'), F = foe && foe.alive !== false && V.row(foe);
  if (l.length < 2) { depart(P, why); return; } const a = l.sort((x, y) => (y.bond || 0) - (x.bond || 0)).slice(0, 2), J2 = (n, j) => J(n.name, j);
  const o = a.map(n => [`${J2(n, '을를')} 보러 간다`, '']); if (F) o.push([`${foe.name}네 문을 두드린다`, '']); o.push(['아무도 깨우지 않고 새벽에 나선다', '']);
  const i = yield { step: true /* 떠나겠다고 고른 일에 이어지는 물음이다 */, ask: '떠나기 전날', text: `${to ? `내일이면 ${J(to, '으로')} 간다.` : '내일이면 집을 나선다.'} 짐은 저녁에 다 쌌다. 해가 지기까지 한 집은 들를 수 있다.`, major: true, noVar: true, options: o }; say(P, `▸ ${o[i][0]}`, 'pick');
  let item = null, open = false; if (i < a.length) { const n = a[i], r = V.row(n); say(P, txt(P, r.bye, n) + (F ? ' ' + txt(P, F.bye, foe) : ''), 'bond'); item = r.give ? [n.folk, r.give[0], txt(P, r.give[1], n)] : null; /* 건넬 물건을 정해 두지 않은 이웃도 있다 */ n.bond = (n.bond || 0) + 8; }
  else if (F && i === a.length) { say(P, txt(P, F.open, foe), 'bond'); foe.bond = Math.max(15, (foe.bond || 0) + 15); item = F.give ? [foe.folk, F.give[0], txt(P, F.give[1], foe)] : null; open = true; }
  else say(P, `대문을 소리 나지 않게 닫았다. ${a[0].name}네 굴뚝에서는 아직 연기가 나지 않았다. ${vname(v)}이 뒤로 작아질 때까지 아무도 부르지 않았다.`.replace(vname(v) + '이', J(vname(v), '이가')), 'bond');
  if (item) say(P, `짐 속에 「${item[1]}」이 하나 늘었다.`.replace(`「${item[1]}」이`, `「${item[1]}」${J(item[1], '이가').slice(item[1].length)}`), 'muted'); depart(P, why, item, open);
};

// ---------- 집을 옮길 때 ----------
// 물난리나 불로 집을 잃으면 가까운 데부터 찾는다: 같은 고을의 다른 마을, 이웃 고을, 그래도 없으면 친척이나 일감이 있는 먼 고을
V.whither = function (P) {
  const s = V.setup(P), at = P.place, T = A.town(at), v = s && s.at && town(s.at) === at ? s.at : null, others = T ? T.vil.filter(x => x !== v) : [], u = P.R();
  if (v && others.length && u < 0.5) return { at, vil: pick(others, P.R()), how: '같은 고을' };
  const near = Object.keys(A.map().at).filter(k => k !== at && place(k).v > 0 && ['성', '진', '관문', '산', '물'].includes(place(k).t) && R.dist(k, at) <= 30 && G.REGIONS[place(k).r].zone === G.REGIONS[place(at).r].zone).sort((a, b) => R.dist(a, at) - R.dist(b, at)).slice(0, 4);
  const kin = (P.bonds || []).find(b => b.kinOf && b.alive !== false && b.home && place(b.home) && b.home !== at && R.dist(b.home, at) <= 90);
  if (kin && (u < 0.7 || !near.length)) return { at: kin.home, vil: pick(A.town(kin.home).vil, P.R()), how: '친척', kin };
  if (near.length) { const k = pick(near, P.R()); return { at: k, vil: pick(A.town(k).vil, P.R()), how: '이웃 고을' }; }
  return others.length ? { at, vil: pick(others, P.R()), how: '같은 고을' } : null;
};
const LOST = { flood: '물이 빠진 자리에 벽이 둘만 남았다. 밭에는 돌이 앉았다.', fire: '재를 쓸어 내고 보니 남은 것은 솥 하나였다.', move: '' };
V.move = function* (P, kind) { // 집을 잃고 옮긴다(engine/life.js localCrisis). 어디로, 왜, 누가 남고 무엇을 두고 가는지를 쓴다
  if (kind === 'fire' && LIFE.RUIN && st(P).at) LIFE.RUIN.hit(P, st(P).at); // 불난 마을은 지도에 탄 자리로 남는다
  const w = V.whither(P); if (!w) return false; const s = st(P), from = s.at, kid = P.age < 15, home = from && from === s.born, V1 = A.map().vil[w.vil], p1 = place(w.at), dad = (P.bonds || []).find(b => has(b, '아버지') && b.alive !== false && !b.apart && !b.missing), mom = (P.bonds || []).find(b => has(b, '어머니') && b.alive !== false && !b.apart && !b.missing), who = dad ? '아버지' : mom ? '어머니' : null;
  const why = w.how === '친척' ? `${p1.n}에 ${w.kin.role}${J(w.kin.role, '이가').slice(w.kin.role.length)} 산다. 헛간이라도 비워 주겠다는 말이 왔다.` : w.how === '같은 고을' ? `같은 고을 ${V1.n}에 빈집이 하나 있다고 했다.` : `${p1.n}의 ${V1.n}에서 부칠 땅을 내준다는 사람이 있었다.`;
  if (w.at === P.place) { // 고을 안에서 옮기면 떠난 것이 아니다. 옛 이웃을 장에서 본다
    say(P, `${LOST[kind] || ''} ${why} 식구들이 솥과 이불을 지고 ${J(V1.n, '으로')} 옮겼다. ${home ? `${J(vname(from), '은는')} 장날이면 볼 수 있는 데에 있다.` : ''}`.trim(), 'big'); if (s.at) { s.at = w.vil; s.moved = P.year; } return true; }
  const dead = (P.bonds || []).find(b => b.alive === false && (has(b, '형제자매') || has(b, '아버지') || has(b, '어머니')) && (b.home == null || b.home === P.place || b.home === P.home)), last = giveable(P, from), g = last.length && pick(last, P.R());
  if (kid && home && who) {
    const o = [['볍씨 자루를 진다', ''], ['솥을 진다', '']]; if (dead) o.push([`${J(dead.name, '이가')} 쓰던 것을 챙긴다`, '']); if (g) o.push([`${g.name}에게 인사하고 온다`, '짐은 하나 덜 진다']);
    const i = yield { ask: '집을 옮기는 날', text: `${LOST[kind] || ''} ${why} ${who}는 날이 밝으면 떠난다고 했다. 식구마다 질 수 있는 것은 하나씩이다.`.trim(), major: true, noVar: true, options: o }, t = o[i][0]; say(P, `▸ ${t}`, 'pick');
    let item = null, open = false; if (g && i === o.length - 1) { const r = V.row(g); say(P, txt(P, r.bye, g), 'bond'); item = [g.folk, r.give[0], txt(P, r.give[1], g)]; g.bond = (g.bond || 0) + 8; open = g.folk === '다툼'; }
    else if (dead && i === 2) { item = ['식구', `${dead.name}의 물건`, '무엇에 쓰던 것인지 나만 안다.']; say(P, `${J(dead.name, '이가')} 쓰던 것을 보자기에 쌌다. ${who}가 보고도 아무 말을 하지 않았다. 나서는 길에 무덤에 들러 풀을 뽑았다. 뽑을 것이 없는데 또 뽑았다.`, 'bond'); }
    else if (i === 0) { item = ['집', '볍씨 자루', '떠나던 날 내가 진 자루다. 새 땅에 뿌리고 한 줌을 남겨 두었다.']; say(P, `볍씨 자루는 생각보다 무거웠다. 쉬자는 말을 하지 않으려고 걸음을 셌다.`, 'bond'); }
    else { item = ['집', '그을린 솥', '떠나던 날 내가 진 솥이다. 등에 검댕이 묻어 한 달을 갔다.']; say(P, '솥을 지고 걸으니 걸을 때마다 등에서 소리가 났다. 어머니가 그 소리를 듣고 내가 따라오는지 알았다고 했다.'.replace('어머니가', mom ? '어머니가' : '식구들이'), 'bond'); }
    say(P, `${J(vname(from), '이가')} 안 보일 때까지 몇 번을 돌아보았다. 며칠을 걸어 ${p1.n} ${V1.n}에 닿았다.`, 'big'); depart(P, kind === 'fire' ? '큰불' : '물난리', item, open);
  } else { say(P, `${LOST[kind] || ''} ${why} 식구들이 남은 살림을 지고 ${p1.n}까지 걸었다.`.trim(), 'big'); if (s.at) { if (home) depart(P, kind === 'fire' ? '큰불' : '물난리'); s.at = null; } }
  const from0 = P.place; for (const b of P.bonds || []) if (b.alive !== false && !b.apart && !b.missing && !b.captive && ['아버지', '어머니', '형제자매', '할아버지', '할머니'].some(r => has(b, r)) && (b.home == null || b.home === from0) && !(b.fid && !b.family)) b.home = w.at; // 식구가 함께 옮긴다. 집도 새 고을에 있다
  I().relocate(P, w.at); if (P.home === from0) P.home = w.at; s.at = w.vil; s.moved = P.year; return true;
};

// ---------- 돌아온 날 ----------
const BIG = P => (P.fame || 0) >= 2000 || P.realm >= 5;
function back(P, s) {
  if (P.age < 11 || !P.member && P.place === town(s.born) /* 이미 고향에 와 산다 */ || !free(P) || P.hurt >= 2 || P.v2.queue.some(q => q.k === 'vil') || s.back.length >= 4) return; const last = s.back.length ? s.back[s.back.length - 1] : s.left.y, gap = P.year - last; if (gap < (s.back.length ? 8 : 4)) return;
  const d = R.dist(P.place, town(s.born)), inn = LIFE.indoors && LIFE.indoors(P); if (P.age < 15 && (d > 60 || !(P.bonds || []).some(b => (has(b, '아버지') || has(b, '어머니')) && b.alive !== false && b.home === P.place))) return;
  const p = d <= NEXT ? 0.4 : d <= 70 ? 0.2 : 0.1; if (P.R() >= p * (inn ? 0.6 : 1) * (P.age < 15 ? 0.6 : 1) + (gap > 14 ? 0.1 : 0)) return;
  P.v2.queue.push({ k: 'vil', y: P.year, mo: 3 + Math.floor(P.R() * 8) });
}
const ROAD = P => { const s = st(P), v = vname(s.born), p = place(town(s.born)).n, l = P.age < 15 ? [V.lot(P) === '산문' ? `집안 제사가 있다고 하니 윗사람이 며칠 말미를 주었다. 데리러 온 부모를 따라 ${p} ${J(v, '으로')} 갔다.` : `집안 제사가 있어 부모를 따라 ${p} ${J(v, '으로')} 갔다.`] : { 산문: [`집안에 일이 있다고 하니 윗사람이 열흘 말미를 주었다. ${p} ${J(v, '으로')} 갔다.`, `산 아래 심부름이 ${p} 쪽이었다. 하루를 더 걸어 ${J(v, '으로')} 갔다.`], 뒷골목: [`${p} 쪽에 볼일이 생겼다. 일을 마치고 ${J(v, '으로')} 발을 돌렸다.`], 관: [`공무로 ${p}에 갔다가 관복을 벗어 놓고 ${J(v, '으로')} 갔다.`], 길: [`떠돌던 길이 ${p}에 닿았다. 모르는 척 지나려다 ${J(v, '으로')} 꺾었다.`], 집: [`장사꾼 무리에 끼어 ${p}까지 갔다. ${v} 가는 길은 묻지 않아도 되었다.`, `꿈에 ${J(v, '이가')} 보였다. 며칠 뒤 짐을 꾸려 ${J(p, '으로')} 갔다.`] }[V.lot(P)]; return pick(l, roll(P, '귀향길')); };
V.scene = function* (P, q, mo) {
  const s = st(P); if (!s || !s.left || !P.alive || !free(P)) return; P.month = mo; const nth = s.back.length, v = s.born, live = V.folk(P, v).filter(n => n.alive !== false), dead = V.folk(P, v).filter(n => n.alive === false && !n._vs), row = n => V.row(n), X = A.vil(P, v), old = live.filter(n => (row(n) || {}).back);
  const talk = old.find(n => n.folk === '말') || old.find(n => n.folk === '일') || old[0], foe = live.find(n => n.folk === '다툼' && row(n).open), other = old.filter(n => n !== talk && n !== foe); s.back.push(P.year);
  const look = s.left.why === '물난리' && !nth ? '우리 집이 있던 자리에는 남의 밭이 있었다.' : s.left.why === '큰불' && !nth ? '우리 집 자리에는 새 기둥이 서 있었다. 불에 그을린 주춧돌만 그대로였다.' : X.mood >= 2 ? '못 보던 지붕이 서넛 늘어 있었다.' : X.mood <= 0 ? '빈집이 여럿이었다. 마당마다 풀이 무릎까지 자라 있었다.' : ['길이 생각보다 좁았다. 내가 큰 것이었다.', '어귀의 나무가 베이고 그루터기만 남아 있었다.', '아는 개는 하나도 없었다.'][nth % 3];
  const L = [ROAD(P), look]; if (talk) L.push(txt(P, row(talk).back, talk)); if (BIG(P) && talk) L.push(`${J(talk.name, '은는')} 내 이름이 밖에서 어떻게 불리는지 몰랐다. 나도 말하지 않았다.`);
  for (const n of dead.slice(0, 1)) { n._vs = P.year; n._vg = n._vg || P.year; L.push(`${n.name}의 자리는 비어 있었다. ${n.died && P.year - n.died <= 1 ? '지난겨울이었다고 했다.' : '벌써 몇 해가 되었다고 했다.'}`); }
  const kinDead = (P.bonds || []).find(b => b.alive === false && ['형제자매', '아버지', '어머니'].some(r => has(b, r)) && (b.home == null || b.home === town(v)) && !b._vm);
  const o = [], act = []; if (foe && s.left.shut) { o.push([`${foe.name}네 문을 두드린다`, '']); act.push(['문', foe]); } if (kinDead) { o.push([`${kinDead.name}의 무덤에 들른다`, '']); act.push(['무덤', kinDead]); } if (other.length) { const n = other[nth % other.length]; o.push([`${J(n.name, '을를')} 찾아간다`, '']); act.push(['사람', n]); }
  if ((P.wealth || 0) >= 30 && X.mood <= 1 && P.age >= 18) { o.push(['촌장에게 은자를 맡긴다', '마을 사람들 몫으로']); act.push(['돈', null]); } o.push(['하룻밤 자고 새벽에 나선다', '']); act.push(['잠', null]);
  const cut = o.length > 4 ? 4 : o.length; if (o.length > 4) { o.splice(3, o.length - 4); act.splice(3, act.length - 4); }
  const text = L.join(' '), i = yield { ask: nth ? '다시 찾은 고향' : '돌아온 고향', text, major: true, noVar: true, month: mo, options: o.slice(0, cut) }; say(P, text, 'bond', mo); say(P, `▸ ${o[i][0]}`, 'pick', mo); const [k, n] = act[i];
  if (k === '문') { s.left.shut = 0; n.bond = Math.max(20, (n.bond || 0) + 20); say(P, txt(P, row(n).open, n), 'bond', mo); }
  else if (k === '무덤') { n._vm = P.year; say(P, `${n.name}의 무덤에 풀이 자라 있었다. 뽑고 나서 옆에 한참 앉아 있었다. ${P.arts && P.arts.length && P.realm >= 1 ? '일어서기 전에 그 앞에서 한 번 움직여 보였다. 보여 줄 것이 그것밖에 없었다.' : '할 말을 길에서 다 정해 왔는데 하나도 하지 못했다.'}`, 'bond', mo); }
  else if (k === '사람') { n.bond = (n.bond || 0) + 10; say(P, txt(P, row(n).back, n), 'bond', mo); if (s.left.item && s.left.item[0] === n.folk) say(P, `「${s.left.item[1]}」${J(s.left.item[1], '을를').slice(s.left.item[1].length)} 꺼내 보이자 ${J(n.name, '은는')} 여태 갖고 있느냐며 손으로 쓸어 보았다.`, 'bond', mo); }
  else if (k === '돈') { P.wealth -= 25; A.change(P, v, { mood: 1 }); P.align = (P.align || 0) + 3; s.gave = P.year; const h = live.find(x => x.folk === '촌장'); say(P, `${h ? J(h.name, '은는') : '촌장은'} 받지 않겠다고 두 번을 말하고 세 번째에 받았다. 누가 냈다고 적어야 하느냐고 물어서 적지 말라고 했다.`, 'bond', mo); }
  else say(P, `남의 집 헛간에서 잤다. 새벽에 눈이 떠졌는데 어릴 때 듣던 소리가 그대로 났다.`, 'bond', mo);
};
})(typeof window !== 'undefined' ? window : globalThis);
