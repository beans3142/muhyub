// 시드 배치 층 2판(docs/v3-world-story.md): 사람이 일을 만든다.
// 2026-12-16 사용자: 큰 줄기는 그대로, 샌드박스 월드 젠처럼 영물·세력 따위를 시드로 배치하고 세력이 움직이며 서로 영향받게. 1차원 말고 깊게.
//  - 자리의 사람: 땅을 쥔 세력마다 수장(세계 모의의 수장)·장로·후계를 둔다. 성품·몸·피의 빚을 가진다
//  - 사정: 사람의 상태가 바람을 만든다(마지막 벽·목숨·이름·피값). 세력의 상태가 갈등을 만든다(곡간·경계·후계·울타리)
//  - 배치물: 지형에 맞게 숨는다. 본 사람이 있어야 소문이 나고, 바라는 사람이 있어야 쟁탈이 난다. 쓰인 사람의 삶이 바뀐다
//  - 갈등: 불씨 → 시비 → 피 → 결판(땅이 움직인다), 어느 단계에서든 화해. 단계는 두 사람의 성품과 지방의 긴장이 올린다
//  - 겉과 속: 장면마다 강호에 도는 말(t)과 실제(tr)를 따로 적는다. 속을 모르면 앙갚음이 엉뚱한 곳으로 간다
//  - 박자: 지방마다 긴장, 결판 뒤 쉼, 한 해 단계 상승 한도. 플레이어 둘레는 worldlife.js가 WG.kindle로 챙긴다
// 규칙: 난수는 세계 시드로 만든 제 난수만 쓴다(ctx.R을 쓰지 않는다). 큰 세력(위상 2 이상)의 근거지는 넘어가지 않고 멸문도 없다.
// 정해진 인물(v2 인물·네임드 수장)의 생사·경지는 바꾸지 않는다. 글은 data/worldstory.js, 숫자는 쓰지 않는다.
(function (G) {
const WS = G.WORLDSIM; if (!WS) return;
const _ = WS._;
const WG = {};
const FROM = 1440;
const T = () => G.WORLDSTORY;

// 배치물. for: 이것을 바라는 사정
const KINDS = [
  { k: '눈 붉은 백호', c: '영물', rumor: '영물', t: ['산'], reg: ['하북', '산서', '요동', '섬서', '감숙', '하남', '호북'], take: '잡아 내단을 거두었다', for: ['마지막 벽'] },
  { k: '은빛 여우', c: '영물', rumor: '영물', t: ['산'], reg: null, take: '잡아 내단을 거두었다', for: ['마지막 벽'] },
  { k: '흰 사슴', c: '영물', rumor: '영물', t: ['산', '물'], reg: null, take: '잡아 녹혈을 받았다', for: ['목숨'] },
  { k: '외뿔 산양', c: '영물', rumor: '영물', t: ['산'], reg: ['서장', '감숙', '섬서', '사천', '서역', '운남'], take: '잡아 뿔을 거두었다', for: ['목숨'] },
  { k: '만년설삼', c: '영초', rumor: '천년 영초', t: ['산'], reg: ['요동', '북해', '서장', '감숙', '섬서', '산서', '하북'], take: '캐 갔다', for: ['목숨', '마지막 벽'] },
  { k: '천년하수오', c: '영초', rumor: '천년 영초', t: ['산'], reg: null, take: '캐 갔다', for: ['목숨'] },
  { k: '공청석유', c: '영초', rumor: '천년 영초', t: ['산', '특수'], reg: null, take: '받아 갔다', for: ['마지막 벽'] },
  { k: '주과', c: '영초', rumor: '천년 영초', t: ['산'], reg: ['사천', '운남', '호남', '광동', '복건', '남만', '강남'], take: '따 갔다', for: ['목숨'] },
  { k: '바위에 꽂힌 옛 칼', c: '병기', rumor: '신병이기', t: ['산'], reg: null, take: '뽑아 갔다', for: ['이름'] },
  { k: '옛 고수의 무덤', c: '기연', rumor: '전설 고수의 무덤', t: ['산', '특수'], reg: null, take: '열고 유품을 거두었다', for: ['이름', '마지막 벽'] },
];
const WANT = { 영물: 3, 영초: 4, 병기: 1, 기연: 2 };
const ARC_CAP = 22, UP_BUDGET = 4;
const NO_PLAY = new Set(['관부', '생업']);
const NOT_WILD = new Set(['heidian']); // 흑점은 저잣거리라 영물·무덤이 숨을 곳이 아니다

// ---------- 작은 도구 ----------
const JJ = (w, p) => {
  w = String(w); const c = w.charCodeAt(w.length - 1), j = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : 0;
  if (p === '으로') return w + (j === 0 || j === 8 ? '로' : '으로');
  if (p === '이라') return w + (j === 0 ? '라' : '이라');
  if (p === '이었') return w + (j === 0 ? '였' : '이었');
  return _.J(w, p);
};
const pn = id => (_.P(id) || {}).n || '어딘가';
const sideOf = f => f.t || '중';
const big = f => (f.prestige || 1) >= 2;
const minor = f => !f.bang && (f.cat === '군소' || f.cat === '신생' || f.generated) && (f.prestige || 1) <= 1;
const live = (ctx, f) => !!f && f.alive && !f.bang && f.state !== '잠적' && f.state !== '멸문';
const landless = f => f.mode !== 'full' || f.id === 'gaibang' || f.cat === '연합';
// ver 2 게임(v2/engine/v2.js V2WS.step)은 v2가 굴리는 세력을 ctx.list에서 잠깐 빼고 세계 모의를 돌린다.
// 층은 그 세력들의 사람·갈등도 굴려야 하므로 목록이 아니라 세력 사전 전체를 본다(2026-12-16: 소림·무당 사람이 늙지 않고 갈등에서 빠지던 것을 고침)
const every = ctx => Object.values(ctx.F);
const actors = ctx => every(ctx).filter(f => f.alive && !f.bang && f.state !== '잠적').filter(f => !NO_PLAY.has(f.cat) && f.t !== '관' && f.cat !== '연합' && f.home && _.P(f.home));
const pick = (R, a) => a[Math.floor(R() * a.length)];
const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
const regionOf = id => (_.P(id) || {}).r || '?';
const isHome = (ctx, id) => (ctx.homeOf[id] || []).some(g => g.alive); // 살아 있는 세력의 근거지(아직 서지 않은 세력의 자리는 그 세력이 설 때 되찾는다)

// 죽은 사람은 물러나거나 걸어 내려가지 않는다: 상처 낱말과 뒤의 동사를 맞춘다
const fixDeath = t => t && t.replace(/목숨을 잃고 (물러났다|물러갔다|내려갔다|내려왔다|쓰러졌다)/g, '그 자리에서 숨이 끊어졌다').replace(/목숨을 잃고 업혀 (갔다|돌아왔다)/g, '싸늘하게 식은 몸으로 업혀 $1');
function lore(ctx, y, k, t, o = {}) {
  if (o.tr) o.tr = fixDeath(o.tr);
  const e = Object.assign({ id: 'e' + (ctx.wg.next++), y, k, t: fixDeath(t) || null, lay: true }, o);
  ctx.wg.lore.push(e);
  if (e.t) ctx.ev.push(e);
  return e;
}
// 장면 글 고르기(docs/v3-world-story.md 8장 남은 것): 글은 함수이거나 { t, tr, dark, nat, when }이다.
//  nat: 주인공(c._p)의 성정이 이 가운데 하나일 때만 쓴다. 몰래 손쓰는 글(dark)은 따로 적지 않으면 유아·반골만 쓴다
//  when(c): 그 사람의 지난 일(c.P·c.Q)이나 장면 사정이 맞을 때만 쓴다
// 조건이 맞는 글을 먼저 고르고(열에 일곱), 이 세계에서 최근에 쓴 글은 피한다. 같은 시드는 같은 글을 고른다
// 최근에 쓴 글의 번호는 세계(W.used)에 적는다. 이어하기(ui/resume.js)로 세계를 담았다 되살려도 같은 글을 고르게(2026-12-22)
// 글 묶음마다 이름표를 붙인다: 길이와 첫 글의 앞부분. 묶음 객체는 되살리면 바뀌어도 이름표는 같다
const ARRK = new WeakMap();
const arrKey = arr => { let k = ARRK.get(arr); if (!k) { const h = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); }; const a0 = arr[0], s0 = typeof a0 === 'function' ? String(a0) : a0 && a0.t ? String(a0.t) : String(a0); k = arr.length + ':' + h(s0) + ':' + h(String(arr[arr.length - 1] && (arr[arr.length - 1].t || arr[arr.length - 1]))); ARRK.set(arr, k); } return k; };
// 글 틀의 뼈: 끼워 넣는 자리(${…})를 빼고 한글만 남긴다(원장 L-A014)
const GIST = new WeakMap();
const tplGist = x => { const f = typeof x === 'function' ? x : x && x.t; if (typeof f !== 'function') return ''; let g = GIST.get(f); if (g == null) { g = String(f).replace(/\$\{[^}]*\}/g, ' ').replace(/[^가-힣]/g, ''); GIST.set(f, g); } return g; };
function choose(arr, c) {
  const R = G.__wgR, W = G.__wgW, p = c && c._p;
  const ok = x => { if (typeof x === 'function') return true; const nats = x.nat || (x.dark ? ['유아', '반골'] : null); return (!nats || (p && nats.includes(p.nat))) && (!x.when || !!x.when(c)); };
  let pool = arr.map((x, i) => [x, i]).filter(([x]) => ok(x));
  if (!pool.length) pool = arr.map((x, i) => [x, i]).filter(([x]) => typeof x === 'function' || (!x.nat && !x.when && !x.dark));
  if (!pool.length) pool = arr.map((x, i) => [x, i]);
  let m = null, u = [];
  const ak = W ? arrKey(arr) : null;
  if (W) { m = W.used || (W.used = {}); u = m[ak] || []; }
  // 다른 묶음에 거의 같은 글(정월 하례·허물 꺼내기)이 있어 묶음별 기록만으로는 거듭됐다: 최근 쓴 글과 열 글자 넘게 겹치는 글도 피한다(원장 L-A014)
  const rf = W ? (W.usedF || (W.usedF = [])) : [], stale = x => { const s = tplGist(x); return rf.some(r => { for (let k = 0; k + 10 <= s.length; k += 2) if (r.includes(s.slice(k, k + 10))) return true; return false; }); };
  const fresh0 = pool.filter(([, i]) => !u.includes(i)), fresh1 = fresh0.filter(([x]) => !stale(x)), fresh = fresh1.length ? fresh1 : fresh0, base = fresh.length ? fresh : pool;
  const spec = base.filter(([x]) => typeof x !== 'function' && (x.nat || x.when));
  const [x, i] = pick(R, spec.length && R() < 0.7 ? spec : base);
  if (m) m[ak] = u.concat(i).slice(-Math.max(1, Math.floor(arr.length / 2)));
  if (W) { const g = tplGist(x); if (g.length >= 10) { rf.push(g); if (rf.length > 16) rf.shift(); } }
  return x;
}
const render = (x, c) => typeof x === 'function' ? { t: x(c), tr: null, dark: false } : { t: x.t(c), tr: x.tr ? x.tr(c) : null, dark: !!x.dark };
const say = (v, c) => Array.isArray(v) ? render(choose(v, c), c) : render(v, c);
// 사람의 지난 일: 다쳤다·이겼다·벽을 넘었다·물러섰다·빚을 갚았다. 장면 글이 이것을 읽는다(숫자 없이 「몇 해 전」으로)
const agoWord = (ctx, y) => { const d = ctx.year - y; return d <= 1 ? '지난해' : d <= 4 ? '몇 해 전' : d <= 10 ? '여러 해 전' : '오래전'; };
function rec(p, e) { if (!p) return; (p.past = p.past || []).push(e); if (p.past.length > 8) p.past.shift(); }
function facts(ctx, p) {
  if (!p) return { nat: '중용', walls: 0 };
  const past = (p.past || []).slice().reverse(), last = k => past.find(x => k.includes(x.k));
  const h = last(['다침', '중독']), w = last(['이김']), yd = last(['양보']);
  return { nat: p.nat, age: ctx.year - p.born, old: ctx.year - p.born >= 62, young: ctx.year - p.born < 35, ep: p.ep || null,
    hurt: h ? { by: h.by, F: h.F, why: h.why, how: h.k, ago: agoWord(ctx, h.y) } : null,
    win: w ? { over: w.over, F: w.F, why: w.why, ago: agoWord(ctx, w.y) } : null,
    yielded: yd ? { to: yd.to, th: yd.th, ago: agoWord(ctx, yd.y) } : null,
    walls: past.filter(x => x.k === '벽').length, paid: !!last(['갚음']) };
}

// ---------- 자리의 사람 ----------
const NAT = ['강직', '인선', '중용', '반골', '유아'];
function natOf(f) {
  if (f.rel === '불') return '인선';
  if (f.t === '마') return '유아';
  if (f.t === '암') return '유아';
  if (f.t === '사') return f.n.slice(-1) === '채' ? '반골' : '중용';
  if (f.cat === '세가') return '중용';
  if (f.t === '정') return '강직';
  return '중용';
}
const HOT = { 유아: 1.7, 반골: 1.4, 강직: 1.1, 중용: 0.8, 인선: 0.6 };
const SOFT = { 유아: 0.5, 반골: 0.7, 강직: 0.9, 중용: 1.4, 인선: 1.6 };
// 자리 낱말: 수장, 장로, 맏 후계, 둘째 후계
function words(f) {
  const last = (f.n || '').slice(-1);
  if (f.id === 'gaibang') return ['방주', '장로', '후개', '대제자'];
  if (f.cat === '세가') return ['가주', '원로', '소가주', '둘째 공자'];
  if (f.rel === '불') return ['방장', '장로', '수석제자', '차석제자'];
  if (f.t === '마') return ['교주', '장로', '소교주', '부교주'];
  if (f.t === '사' || f.t === '암') {
    if (last === '채' || /마적|산적|수적|녹림|채$|적단/.test(f.n)) return ['채주', '두령', '소채주', '부채주']; // 산채·마적·수적은 채주와 두령
    if ('방련회'.includes(last)) return ['방주', '당주', '소방주', '부방주'];
    if (last === '문') return ['문주', '장로', '소문주', '부문주'];
    if (last === '곡' || last === '장') return [last === '곡' ? '곡주' : '장주', '장로', '소' + (last === '곡' ? '곡주' : '장주'), '부' + (last === '곡' ? '곡주' : '장주')];
    return ['두목', '두령', '소두목', '부두목'];
  }
  if (last === '방') return ['방주', '장로', '소방주', '부방주'];
  if (last === '궁') return ['궁주', '장로', '소궁주', '부궁주'];
  if ('문곡장'.includes(last)) return ['문주', '장로', '소문주', '부문주'];
  return ['장문인', '장로', '수석제자', '차석제자'];
}
const SEAT_I = { 수장: 0, 장로: 1, 후계: 2 };
// 경지(REALMS 번호: 2 이류, 3 일류, 4 절정, 5 초절정, 6 화경). 세력 위상과 자리가 정한다(메모리: 적 경지는 세력·직책으로)
const BAND = { 3: { 수장: [5, 6], 장로: [5, 5], 후계: [4, 4] }, 2: { 수장: [4, 5], 장로: [4, 5], 후계: [3, 4] }, 1: { 수장: [3, 4], 장로: [3, 3], 후계: [2, 3] } };
// 대문파(2026-12-24 사용자): 장문인은 최소 화경, 장로는 60~80%가 초절정이고 나머지는 화경. 값은 [경지, 장로가 화경일 비율]이고 자리표(data/seat_realms.js)와 같다
const GREAT = { nineTop: 0.4, nine: 0.3, clan5: 0.3, big: 0.2, demon: 0.38 };
const greatOf = f => (G.SEAT_REALMS && GREAT[G.SEAT_REALMS.tierOf(f.def || f)]) || 0;
const band = (f, seat) => { const b = BAND[Math.min(3, Math.max(1, f.prestige || 1))][seat]; return greatOf(f) && seat !== '후계' ? (seat === '수장' ? [6, 6] : [5, 6]) : b; };
// 세가 성씨(남궁·모용·하후…)는 그 세가 사람에게만 붙인다. 세력 없는 이름 짓기에서는 뺀 성씨 목록을 쓴다(원장 L-A277)
const plainSurs = k => { const c = (G.LIFE && G.LIFE.CLAN_SUR) || new Set((G.FACTIONS || []).filter(f => f.sur).map(f => f.sur)), a = G[k] || []; const o = a.filter(s => !c.has(s)); return o.length ? o : a; };
function makeName(R, f, sur) {
  const NS = G.NAME_STYLE, pk = a => a[Math.floor(R() * a.length)];
  if (!NS) return '무명';
  const two = (a, b) => { const x = pk(a); let y = pk(b); for (let i = 0; i < 6 && y === x; i++) y = pk(b); return x + y; };
  if (f.rel === '불') return two(NS.monk.dharma, NS.monk.second) + (f.entry && f.entry.sex === 'f' ? ' 사태' : ' 대사'); // 비구니 문파 어른은 「사태」(원장 L-A053)
  if (f.rel === '도') return two(NS.taoist.dao, NS.taoist.second) + pk(NS.taoist.suf);
  const s = sur || f.sur || (R() < 0.15 ? pk(plainSurs('SURNAME_RARE')) : pk(plainSurs('SURNAME_COMMON')));
  const m = NS.martial.m;
  return s + (R() < 0.4 ? pk(m[0]) : pk(m[1]) + pk(m[2]));
}
function addPerson(ctx, f, seat, o = {}) {
  const W = ctx.wg, R = W.R, y = ctx.year, b = band(f, seat);
  const age = o.age != null ? o.age : seat === '장로' ? 50 + Math.floor(R() * 18) : seat === '후계' ? 24 + Math.floor(R() * 14) : 40 + Math.floor(R() * 20);
  const nat0 = natOf(f), nat = o.nat || (R() < 0.6 ? nat0 : pick(R, NAT));
  // 지어낸 이름은 살아 있는 사람과 겹치지 않게 다시 뽑는다(정해진 인물의 이름은 그대로)
  let nm = o.n; if (!nm) { const live = new Set(Object.values(W.people).filter(q => !q.dead && !q.gone).map(q => q.n)); for (let k = 0; k < 8; k++) { nm = makeName(R, f, f.cat === '세가' ? f.sur : null); if (!live.has(nm)) break; } }
  const p = { id: 'p' + (W.next++), n: nm, fid: f.id, seat, born: o.born != null ? o.born : y - age,
    realm: o.realm != null ? o.realm : b[0] + (R() < (seat === '장로' && greatOf(f) || 0.35) ? b[1] - b[0] : 0), nat, body: '멀쩡', debt: null, want: null, dead: null, gone: null, fixed: !!o.fixed, stuck: 0, ep: null, since: y };
  W.people[p.id] = p; (W.cast[f.id] = W.cast[f.id] || []).push(p.id);
  return p;
}
const ppl = (ctx, f) => (ctx.wg.cast[f.id] || []).map(id => ctx.wg.people[id]).filter(p => p && !p.dead && !p.gone);
const seatP = (ctx, f, seat) => ppl(ctx, f).filter(p => p.seat === seat);
const age = (ctx, p) => ctx.year - p.born;
const heirOrder = (ctx, f) => seatP(ctx, f, '후계').sort((a, b) => (b.crown || 0) - (a.crown || 0) || a.born - b.born || (a.id < b.id ? -1 : 1));
const disp = (ctx, p) => {
  const f = ctx.F[p.fid]; if (!f) return p.n;
  const w = words(f);
  if (p.seat === '후계') {
    // 지명받은 후계(자리 다툼에서 이긴 쪽)가 맏자리, 나머지는 나이순. 지명에서 밀린 손위 세가 자제는 장공자
    const hs = heirOrder(ctx, f), cr = hs[0];
    if (hs.indexOf(p) <= 0) return `${w[2]} ${p.n}`;
    return `${f.cat === '세가' && cr.crown && p.born < cr.born ? '장공자' : w[3]} ${p.n}`;
  }
  return `${w[SEAT_I[p.seat]] || ''} ${p.n}`.trim();
};
// 정해진 사람들(v2 인물)이 있는 세력: 그 세력의 후계·수장 자리는 층이 건드리지 않는다
const fixedCast = f => (f.prestige || 1) >= 3 || (G.V2_PEOPLE || []).some(p => p.fid === f.id);
// 장로 자리를 제자 가운데서 채우는 문파: 수장이 정해진 이름난 문파 가운데 후계를 수석·차석제자로 부르는 곳
const seatSect = f => fixedCast(f) && words(f)[2] === '수석제자';
function kill(ctx, p, y) { if (!p || p.dead) return; p.dead = y; }

// 수장: 세계 모의의 수장을 비춘다. 정해지지 않은 수장 자리가 비면 후계가 잇는다
function syncHead(ctx, f, y) {
  const W = ctx.wg, L = f.leader; if (!L || !L.name) return;
  const cur = seatP(ctx, f, '수장')[0];
  if (cur && cur.n === L.name) return;
  // 세계 모의에서 수장이 바뀌는 것은 죽음이다. 자리를 지키던 어른이 살아서 넘겼으면 장로로 물러앉는다(v2/engine/v2.js seats)
  if (cur) { if (ctx.v2 && ctx.v2.handed && ctx.v2.handed[f.id] === y) cur.seat = '장로'; else cur.dead = y; }
  const own = ppl(ctx, f).find(p => p.n === L.name && !p.dead); if (own && (!greatOf(f) || own.realm >= 6)) { own.seat = '수장'; return; }
  const heirs = seatP(ctx, f, '후계');
  const arc = W.arcs.find(a => !a.done && a.k === '후계' && !a.seat && a.a === f.id);
  if (L.dies == null && heirs.length && !fixedCast(f)) {
    // 후계 다툼이 살아 있으면 앞선 쪽이, 아니면 나이 많은 쪽이 잇는다
    let h = arc && arc.lead && W.people[arc.lead] && !W.people[arc.lead].dead ? W.people[arc.lead] : heirs.slice().sort((a, b) => a.born - b.born)[0];
    // 대문파의 장문은 화경이라야 앉는다. 후계가 아직이면 화경인 장로가 자리를 맡고, 그런 장로도 없으면 물러나 있던 어른이 나온다
    if (greatOf(f) && h.realm < 6) h = seatP(ctx, f, '장로').find(p => p.realm >= 6) || null;
    if (h) {
    if (arc && h.seat === '후계') finishSucc(ctx, arc, h, y, true); else if (arc) { arc.done = y; arc.how = '흐지부지'; }
    const old = L.name;
    h.seat = '수장'; L.name = h.n; L.age = y - h.born;
    const ls = ctx.leaders[f.id]; if (ls && ls.length) ls[ls.length - 1].name = h.n;
    // 세계 모의가 그해 새 수장 이름으로 남긴 글을 실제로 이은 사람으로 고친다
    for (const e of ctx.ev) if (e.y === y && e.f === f.id && e.t && e.t.includes(old)) e.t = e.t.split(old).join(h.n);
    return;
    }
  }
  const b = band(f, '수장');
  addPerson(ctx, f, '수장', { n: L.name, born: y - (L.age || 50), fixed: L.dies != null, realm: b[1] });
  if (arc) { arc.done = y; arc.how = '흐지부지'; }
}
function fixedElders(f, y) {
  return (G.V2_PEOPLE || []).filter(p => p.fid === f.id && y >= p.born + 40 && y < p.died && /장로|원로|태상|당주/.test(p.seat || ''));
}
function syncCast(ctx, y) {
  const W = ctx.wg, R = W.R;
  // 무너진 세력의 사람은 흩어진다(명부에 남아 백 살을 넘기던 것을 고침)
  for (const fid in W.cast) { const f = ctx.F[fid]; if (f && !f.alive) for (const p of ppl(ctx, f)) p.gone = y; }
  for (const f of actors(ctx)) {
    if (landless(f) && f.mode === 'none') continue;
    syncHead(ctx, f, y);
    for (const p of ppl(ctx, f)) {
      if (p.fixed) { const v = (G.V2_PEOPLE || []).find(x => x.name === p.n && x.fid === f.id); if (v && y >= v.died) p.dead = y; continue; }
      const a = age(ctx, p);
      if (p.seat !== '수장' && a > 70 && R() < 0.06 + (a - 70) * 0.01) { p.dead = y; continue; }
      if (p.body === '중독' && R() < 0.08) { p.dead = y; continue; }
      if (p.body === '다침' && R() < 0.15) p.body = '멀쩡';
      // 예순이 넘도록 자리를 잇지 못한 후계는 장로로 물러앉는다(다툼 중이면 끝날 때까지 둔다)
      if (p.seat === '후계' && a >= 60 && !W.arcs.some(x => !x.done && x.k === '후계' && (x.pa === p.id || x.pb === p.id))) { p.seat = '장로'; continue; }
      if (p.seat === '후계' && G.LIFE && G.LIFE.GROW && G.LIFE.GROW.cast(ctx, f, p, y, band(f, '후계')[1] + 1)) p.stuck = 0; else p.stuck++; // 후계도 규칙으로 자란다(v2/engine/growth.js)
    }
    const el = seatP(ctx, f, '장로'), he = seatP(ctx, f, '후계');
    const wantEl = big(f) ? 2 : 1, wantHe = big(f) ? 2 : (W.R() < 0.5 ? 2 : 1);
    if (el.length < wantEl) {
      const fx = fixedElders(f, y).find(v => !ppl(ctx, f).some(p => p.n === v.name));
      if (fx && !el.some(p => p.fixed)) addPerson(ctx, f, '장로', { n: fx.name, born: fx.born, realm: Math.min(fx.realm, 6), fixed: true, nat: natOf(f) });
      // 수석·차석제자가 있는 이름난 문파의 빈 장로 자리는 바깥 사람이 아니라 제자 가운데서 찬다(아래 장로 자리 다툼)
      else if (!(W.placed && seatSect(f) && he.filter(h => !h.fixed).length >= 2) && (!W.placed || R() < 0.35)) addPerson(ctx, f, '장로');
    }
    if (he.length < wantHe && (!W.placed || R() < 0.3)) addPerson(ctx, f, '후계');
  }
}

// ---------- 사정 ----------
function wantOf(ctx, p, f) {
  if (p.fixed || p.dead || p.gone) return null;
  if (p.debt && ctx.wg.people[p.debt.who] && live(ctx, ctx.F[ctx.wg.people[p.debt.who].fid])) return { k: '피값' };
  if (p.body !== '멀쩡') return null;
  const a = age(ctx, p), b = band(f, p.seat === '수장' ? '수장' : p.seat);
  if (p.seat === '장로' && a >= 55 && p.realm < Math.min(6, b[1] + 1) && p.stuck >= 6) return { k: '마지막 벽' };
  if (p.seat === '후계' && (p.nat === '유아' || p.nat === '반골') && a < 42) return { k: '이름' };
  return null;
}
function wants(ctx) {
  const W = ctx.wg;
  for (const f of actors(ctx)) for (const p of ppl(ctx, f)) p.want = wantOf(ctx, p, f);
  // 곡간: 사파의 돈주머니는 해마다 빈다(수탈·장물로 채운다)
  for (const f of actors(ctx)) if (sideOf(f) === '사' || sideOf(f) === '마') { W.purse[f.id] = Math.max(0, (W.purse[f.id] ?? 0.8) - (0.02 + W.R() * 0.03)); }
}
const sick = (ctx, f) => ppl(ctx, f).find(p => p.body === '다침' || p.body === '중독');
// 바라는 사람(배치물 하나에 대해): 그 배치물이 채우는 사정을 가진 사람, 또는 아픈 사람을 대신해 나서는 사람
function seekersFor(ctx, s, reach) {
  const W = ctx.wg, K = KINDS.find(k => k.k === s.k) || { for: [] }, out = [];
  for (const f of actors(ctx)) {
    if (f.state !== '정상' || _.dist(f.home, s.place) > reach) continue;
    const ps = ppl(ctx, f);
    let x = ps.find(p => p.want && K.for.includes(p.want.k));
    if (x) { out.push({ pid: x.id, fid: f.id, want: x.want.k }); continue; }
    const pt = K.for.includes('목숨') && sick(ctx, f);
    // 아픈 사람을 대신해 나서는 사람: 그와 후계를 다투는 사람은 나서지 않는다
    const rival = pt && ctx.wg.arcs.find(a => !a.done && a.k === '후계' && (a.pa === pt.id || a.pb === pt.id));
    if (pt) { const go = ps.find(p => p !== pt && p.body === '멀쩡' && p.seat !== '수장' && !(rival && (rival.pa === p.id || rival.pb === p.id))); if (go) { out.push({ pid: go.id, fid: f.id, want: '목숨', sick: pt.id }); continue; } }
    if ((W.purse[f.id] ?? 1) < 0.35 && s.c !== '기연') { const go = ps.find(p => p.seat !== '수장' && p.body === '멀쩡'); if (go) out.push({ pid: go.id, fid: f.id, want: '곡간' }); }
  }
  return out.sort((a, b) => _.dist(ctx.F[a.fid].home, s.place) - _.dist(ctx.F[b.fid].home, s.place)).slice(0, 3);
}

// ---------- 배치물 ----------
function spawnSite(ctx, kind) {
  const W = ctx.wg, R = W.R, used = new Set(W.sites.filter(s => s.state === 'hidden' || s.state === 'rumor').map(s => s.place));
  const cand = Object.keys(G.PLACES2).filter(id => { const p = G.PLACES2[id]; return kind.t.includes(p.t) && !NOT_WILD.has(id) && (!kind.reg || kind.reg.includes(p.r)) && !used.has(id); });
  if (!cand.length) return null;
  const s = { id: 's' + (W.next++), k: kind.k, c: kind.c, rumor: kind.rumor, place: pick(R, cand), state: 'hidden', y: ctx.year, seek: [] };
  W.sites.push(s); return s;
}
function fillSites(ctx, all) {
  const W = ctx.wg;
  for (const [c, n] of Object.entries(WANT)) {
    const have = W.sites.filter(s => s.c === c && (s.state === 'hidden' || s.state === 'rumor')).length;
    for (let i = have; i < n; i++) { if (!all && W.R() > 0.15) continue; spawnSite(ctx, pick(W.R, KINDS.filter(k => k.c === c))); }
  }
}
// 사람이 오가는 고을 둘레일수록 눈에 띈다
const traffic = id => { let n = 0; for (const q in G.PLACES2) { const t = G.PLACES2[q].t; if ((t === '성' || t === '진') && _.dist(id, q) <= 40) n++; } return Math.min(3, n); };
function scn(ctx, o) {
  const j = (w, p) => JJ(w, p);
  return Object.assign({ j }, o);
}
function pc(ctx, p) { const f = ctx.F[p.fid]; return { A: f.n, pa: disp(ctx, p), _p: p, P: facts(ctx, p) }; }
function applyUse(ctx, s, sk, y) {
  const W = ctx.wg, R = W.R, p = W.people[sk.pid], f = ctx.F[sk.fid]; if (!p || !f) return;
  const K = KINDS.find(k => k.k === s.k) || {};
  let want = sk.want, e = null;
  if (s.c === '기연' && want !== '마지막 벽') want = '무덤';
  if (want === '마지막 벽') { WG.wall(p, y); p.stuck = 0; f.pow *= 1.02; }
  else if (want === '목숨') { const pt = W.people[sk.sick]; if (pt) { pt.body = '멀쩡'; if (pt.seat === '수장' && f.leader && f.leader.dies == null) pt.born += 4; } }
  else if (want === '이름') { p.ep = pick(R, T().ep); f.fame += 10; }
  else if (want === '곡간') { W.purse[f.id] = Math.min(1, (W.purse[f.id] || 0) + 0.6); }
  else if (want === '무덤') { f.pow *= 1.02; const hs = seatP(ctx, f, '후계'); if (hs.length >= 2) { const a = W.arcs.find(x => !x.done && x.k === '후계' && x.a === f.id); if (a) a.heat = (a.heat || 0) + 1; } }
  const pt = sk.sick && W.people[sk.sick];
  const c = scn(ctx, Object.assign(pc(ctx, want === '목숨' && pt ? pt : p), { th: s.k, ep: p.ep || '', pl: pn(s.place) }));
  const tx = T().after[want]; if (tx) e = lore(ctx, y, want === '마지막 벽' ? '벽' : want === '목숨' ? '소생' : want === '이름' ? '별호' : '쟁탈', say(tx, c).t, { place: s.place, f: f.id, ppl: [p.id] });
  if (want === '마지막 벽') rec(p, { k: '벽', y });
  return e;
}
function hurtRoll(ctx, p, dark) {
  const R = ctx.wg.R;
  if (dark && R() < 0.5) return '중독';
  if (!p.fixed && R() < 0.14) return '죽음';
  if (!p.fixed && R() < 0.06) return '폐인';
  return '다침';
}
// ---------- 은원·인연(세계 사람 사이) ----------
// 은·원은 방향이 있다(a가 b에게 진 은혜, a가 b에게 품은 원한). 인연(의형제·혼인·연모·맹우)은 양쪽이 같다.
// 갈등이 사람을 묶고, 묶인 사람이 다음 갈등을 바꾼다: 인연이 있으면 칼끝이 무디고 화해가 쉽다, 원한이 있으면 불이 빨리 붙는다
const SYM = new Set(['의형제', '혼인', '연모', '맹우']);
function tie(ctx, a, b, k, why, o = {}) {
  const W = ctx.wg; if (!a || !b || a === b) return null;
  const sym = SYM.has(k), hit = W.ties.find(t => t.k === k && ((t.a === a && t.b === b) || (sym && t.a === b && t.b === a)));
  if (hit) { hit.y = ctx.year; if (why) hit.why = why; return hit; }
  const t = Object.assign({ id: 't' + (W.next++), a, b, k, y: ctx.year, y0: ctx.year, why: why || '', from: null, hidden: false }, o);
  W.ties.push(t); return t;
}
const tiesOf = (ctx, pid, k) => ctx.wg.ties.filter(t => (t.a === pid || t.b === pid) && (!k || (Array.isArray(k) ? k.includes(t.k) : t.k === k)));
// 두 세력 사이에 걸친 인연: 앞장선 두 사람이 아니어도 양쪽 사람끼리 맺은 인연이면 다툼을 누그러뜨린다
const crossTie = (ctx, A, B, ks) => { if (!A || !B) return null; const W = ctx.wg;
  return W.ties.find(t => ks.includes(t.k) && (() => { const p = W.people[t.a], q = W.people[t.b]; if (!p || !q || p.dead || q.dead || p.gone || q.gone) return false; return (p.fid === A.id && q.fid === B.id) || (p.fid === B.id && q.fid === A.id); })()) || null; };
const tieBetween = (ctx, p, q, ks) => p && q ? ctx.wg.ties.find(t => ((t.a === p.id && t.b === q.id) || (t.a === q.id && t.b === p.id)) && (!ks || ks.includes(t.k))) : null;
function wound(ctx, p, h, y, byP, why, o = {}) {
  if (p.fixed) h = '다침';
  if (h === '죽음') kill(ctx, p, y); else p.body = h;
  const pf = ctx.F[p.fid], bf = byP && ctx.F[byP.fid];
  rec(p, { k: h, y, by: byP ? disp(ctx, byP) : null, F: bf ? bf.n : null, why });
  if (byP) rec(byP, { k: '이김', y, over: disp(ctx, p), F: pf ? pf.n : null, why });
  if (byP && h !== '죽음' && !o.blind) tie(ctx, p.id, byP.id, '원', why, { from: o.arc || null });
  // 피의 빚: 죽거나 폐인이 되면 가족·제자 몫으로, 다치면 본인 몫으로. 속이 가려졌으면 누구에게 갚을지 모른다(blind)
  if (!byP || byP.fixed || o.noDebt) return;
  const f = ctx.F[p.fid]; if (!f) return;
  const heir = (h === '죽음' || h === '폐인') ? (seatP(ctx, f, '후계').find(x => x !== p) || seatP(ctx, f, '장로').find(x => x !== p)) : p;
  if (heir && !heir.debt && !heir.fixed) heir.debt = { who: byP.id, victim: p.id, how: h, why, y, gen: o.gen || 0, blind: !!o.blind, from: o.arc || null };
}
function stepSites(ctx, y) {
  const W = ctx.wg, R = W.R;
  for (const s of W.sites) {
    if (s.state === 'hidden') {
      // 조용히 찾아냄: 바라는 사람이 가까이 산다
      const near = seekersFor(ctx, s, 70).filter(x => x.want !== '곡간');
      if (near.length && R() < 0.05) {
        const sk = near[0], p = W.people[sk.pid];
        s.state = 'taken'; s.holder = sk.fid; s.byP = sk.pid; s.ty = y;
        lore(ctx, y, '쟁탈', null, { tr: say(T().quiet, scn(ctx, Object.assign(pc(ctx, p), { th: s.k, pl: pn(s.place) }))).t, place: s.place, site: s.id, f: sk.fid, ppl: [p.id], veil: 'ear' });
        applyUse(ctx, s, sk, y); continue;
      }
      if (R() < 0.02 + traffic(s.place) * 0.015) {
        s.state = 'rumor'; s.ry = y;
        lore(ctx, y, '소문', say(T().seen[s.c], scn(ctx, { th: s.k, pl: pn(s.place) })).t, { place: s.place, site: s.id });
      }
      continue;
    }
    if (s.state !== 'rumor') continue;
    if (s.ry === y) { s.seek = seekersFor(ctx, s, _.zoneOf(s.place) === '새외' ? 130 : 160); continue; }
    if (s.chase && y - s.chase <= 1) continue; // 주인공이 쫓는 동안은 두 해까지 기다린다
    s.seek = (s.seek || []).filter(x => W.people[x.pid] && !W.people[x.pid].dead && live(ctx, ctx.F[x.fid]));
    if (!s.seek.length) {
      if (y - s.ry >= 2) s.seek = seekersFor(ctx, s, 160); // 새로 바라는 사람이 생겼을 수 있다
      if (!s.seek.length && y - s.ry >= 4) { s.state = 'gone'; s.gy = y; lore(ctx, y, '사라짐', say(R() < 0.3 ? T().stranger : T().fade, scn(ctx, { th: s.k, pl: pn(s.place) })).t, { place: s.place, site: s.id }); }
      continue;
    }
    const K = KINDS.find(k => k.k === s.k) || { take: '거두었다' };
    if (s.seek.length === 1) {
      const sk = s.seek[0], p = W.people[sk.pid], f = ctx.F[sk.fid];
      // 영물은 사람을 다치게 한다. 다친 사람은 새 사정(목숨)이 된다
      if (s.c === '영물' && R() < 0.3) { p.body = '다침'; lore(ctx, y, '쟁탈', `${f.n}의 ${JJ(disp(ctx, p), '이가')} ${pn(s.place)}에서 ${JJ(s.k, '과와')} 맞섰다가 크게 다쳐 내려왔다. 짐승은 아직 산에 있다.`, { place: s.place, site: s.id, f: f.id, ppl: [p.id] }); s.seek = []; s.ry = y; continue; }
      const sick0 = sk.sick && W.people[sk.sick];
      const lead = say(T().wantLead[sk.want], scn(ctx, Object.assign(pc(ctx, p), { sick: sick0 ? disp(ctx, sick0) : '' }))).t;
      s.state = 'taken'; s.holder = f.id; s.byP = p.id; s.ty = y;
      lore(ctx, y, '쟁탈', say(T().takeAlone, scn(ctx, Object.assign(pc(ctx, p), { lead, th: s.k, pl: pn(s.place), take: K.take }))).t, { place: s.place, site: s.id, f: f.id, ppl: [p.id] });
      applyUse(ctx, s, sk, y); continue;
    }
    // 둘 이상이 맞닥뜨린다
    const roll = s.seek.map(x => { const p = W.people[x.pid], f = ctx.F[x.fid]; return [x, (p.realm + 1) * (0.6 + R() * 0.8) * (1 + Math.min(0.3, _.power(ctx, f) / 4000)) * (1 + ((s.help || {})[x.fid] || 0))]; }).sort((a, b) => b[1] - a[1]);
    const wk = roll[0][0], lk = roll[1][0], wp = W.people[wk.pid], lp = W.people[lk.pid], wf = ctx.F[wk.fid], lf = ctx.F[lk.fid];
    if (sideOf(wf) === '정' && sideOf(lf) === '정' && R() < 0.7) {
      s.state = 'taken'; s.holder = wf.id; s.byP = wp.id; s.ty = y;
      lore(ctx, y, '쟁탈', say(T().takeYield, scn(ctx, { th: s.k, pl: pn(s.place), take: K.take, WI: wf.n, LO: lf.n, wi: disp(ctx, wp), lo: disp(ctx, lp), _p: lp, P: facts(ctx, lp), Q: facts(ctx, wp) })).t, { place: s.place, site: s.id, f: wf.id, fs: [lf.id], ppl: [wp.id, lp.id] });
      rec(lp, { k: '양보', y, to: wf.n, th: s.k }); applyUse(ctx, s, wk, y); continue;
    }
    const dark = ((wp.nat === '유아' || wp.nat === '반골') && ['사', '마', '암'].includes(sideOf(wf)) && R() < 0.6) || (wp.nat === '유아' && R() < 0.25);
    const h = hurtRoll(ctx, lp, dark);
    const c = scn(ctx, { th: s.k, pl: pn(s.place), take: K.take, WI: wf.n, LO: lf.n, wi: disp(ctx, wp), lo: disp(ctx, lp), hurtWord: T().hurt[h], _p: wp, P: facts(ctx, wp), Q: facts(ctx, lp) });
    const ln = dark ? say(T().takeDark, c) : say(T().takeOpen, c);
    s.state = 'taken'; s.holder = wf.id; s.byP = wp.id; s.ty = y;
    const e = lore(ctx, y, '쟁탈', ln.t, { tr: ln.tr || null, place: s.place, site: s.id, f: wf.id, fs: s.seek.slice(1).map(x => x.fid), ppl: [wp.id, lp.id], veil: ln.tr ? 'eye' : null });
    // 피를 봤으면 빚이 남고, 이듬해 피값 갈등이 선다(spawnArcs). 정파끼리 칼만 섞고 끝났으면 빚은 남지 않는다
    wound(ctx, lp, h, y, wp, s.k, { blind: dark, noDebt: h === '다침' && !dark && sideOf(wf) === '정' && sideOf(lf) === '정' });
    for (const x of s.seek.slice(1)) _.setRel(wf, ctx.F[x.fid], _.rel(ctx, wf, ctx.F[x.fid]) - 15);
    applyUse(ctx, s, wk, y);
  }
}

// ---------- 갈등 ----------
function addArc(ctx, k, a, b, pa, pb, o = {}) {
  const W = ctx.wg;
  if (W.arcs.filter(x => !x.done).length >= ARC_CAP) return null;
  if (W.arcs.some(x => !x.done && x.k === k && ((x.a === a && x.b === b) || (x.a === b && x.b === a)))) return null;
  // 같은 두 세력이 스물다섯 해 안에 결판을 본 일이 있으면 그 일이 이번 일의 뿌리다
  if (!o.from && b) { const pv = W.arcs.filter(x => x.done && x.how === '결판' && ctx.year - x.done <= 25 && ((x.a === a && x.b === b) || (x.a === b && x.b === a))).pop(); if (pv) o.from = pv.id; }
  const arc = Object.assign({ id: 'a' + (W.next++), k, a, b: b || null, pa: pa || null, pb: pb || null, st: 0, y: ctx.year, ly: ctx.year, done: null, how: null, beats: [], gen: 0, help: {}, nudge: 0 }, o);
  W.arcs.push(arc);
  return arc;
}
function mediator(ctx, a, b) {
  if (b && sideOf(a) === '정' && sideOf(b) === '정') { const m = ctx.F.wulinmeng || every(ctx).find(f => f.alive && f.cat === '연합' && f.t === '정' && f.alive); if (m && m.alive) return m.n; }
  if (b) { const pa = pactsOf(ctx, a).find(x => pactsOf(ctx, b).includes(x)); if (pa) return pa.n; }
  return null;
}
function pactsOf(ctx, f) { const W = ctx.wg, out = []; for (const [k, p] of Object.entries(W.pacts)) { if (p.until < ctx.year) continue; const [a, b] = k.split('|'); const o = a === f.id ? b : b === f.id ? a : null; if (o && live(ctx, ctx.F[o])) out.push(ctx.F[o]); } return out; }
function might(ctx, f, arc) { let p = _.power(ctx, f); for (const o of pactsOf(ctx, f)) if (!o.war) p += _.power(ctx, o) * 0.3; return p * (1 + ((arc && arc.help && arc.help[f.id]) || 0)); }
function standIn(ctx, arc) {
  const W = ctx.wg;
  for (const [k, fid] of [['pa', arc.a], ['pb', arc.b]]) {
    const p = W.people[arc[k]], f = fid && ctx.F[fid];
    if (!f || (p && !p.dead && !p.gone && p.fid === fid)) continue;
    const n = seatP(ctx, f, '장로')[0] || seatP(ctx, f, '후계')[0]; if (n) arc[k] = n.id;
  }
}
function arcCtx(ctx, arc) {
  if (arc.k === '경계' || arc.k === '수탈') standIn(ctx, arc);
  const W = ctx.wg, A = ctx.F[arc.a], B = arc.b ? ctx.F[arc.b] : null, pa = W.people[arc.pa], pb = W.people[arc.pb];
  const hd = seatP(ctx, A, '수장')[0];
  const lead = arc.k === '후계' && arc.st === 0 ? hd : pa; // 후계의 불씨는 수장의 일이다
  // 같은 두 세력이 같은 일로 다시 부딪치면 지난번을 기억한다
  const prev = arc.b ? W.arcs.filter(x => x !== arc && x.done && x.k === arc.k && ((x.a === arc.a && x.b === arc.b) || (x.a === arc.b && x.b === arc.a)) && x.done <= ctx.year).pop() : null;
  const again = prev ? { how: prev.how, ago: agoWord(ctx, prev.done), wonA: prev.how === '결판' ? (prev.winF ? prev.winF === arc.a : null) : null } : null;
  return scn(ctx, { _p: lead, P: facts(ctx, lead), Q: facts(ctx, pb), H: facts(ctx, hd), backer: null, winA: null, moved: null, again, A: A.n, B: B ? B.n : '', pa: pa ? disp(ctx, pa) : A.n, pb: pb ? disp(ctx, pb) : (B ? B.n : ''), pl: arc.pl ? pn(arc.pl) : pn(A.home), why: arc.whyT || '', th: arc.why || '',
    HW: words(A)[0], SW: arc.seat === '장로' ? words(A)[1] : arc.seat === '후계' ? words(A)[2] : words(A)[0], vac: arc.vac || '', hd: hd ? hd.n : '수장', hdWhy: arc.hdWhy || '늙어 기력이 쇠했다', victim: arc.victim && W.people[arc.victim] ? `${ctx.F[W.people[arc.victim].fid] ? ctx.F[W.people[arc.victim].fid].n + '의 ' : ''}${disp(ctx, W.people[arc.victim])}` : '그 사람', self: arc.victim && arc.victim === arc.pa, foe: arc.foe ? (ctx.F[arc.foe] || {}).n || '이웃' : '이웃' });
}
function beat(ctx, arc, y, ln, o = {}) {
  const mo = arc.motive;
  if (mo && !ln.tr && (mo.k === '밀고' ? arc.st === 1 : arc.st <= 1) && !arc.moTold && T().motive[mo.k]) { /* 밀고는 다가가는 마디에서만 */ const c = arcCtx(ctx, arc), mp = ctx.wg.people[mo.pid], mt = mo.who && ctx.wg.people[mo.who];
    if (mp) { Object.assign(c, { _p: mp, P: facts(ctx, mp), mv: `${(ctx.F[mp.fid] || {}).n || ''}의 ${disp(ctx, mp)}`, MT: mt ? `${(ctx.F[mt.fid] || {}).n || ''}의 ${disp(ctx, mt)}`.trim() : '', MAgo: mo.y ? agoWord(ctx, mo.y) : '' }); ln = Object.assign({}, ln, { tr: say(T().motive[mo.k], c).t }); arc.moTold = 1; } }
  const e = lore(ctx, y, arc.k === '혼약' ? '혼약' : arc.k, ln.t, Object.assign({ tr: ln.tr || null, place: arc.pl || ctx.F[arc.a].home, f: arc.a, fs: arc.b ? [arc.b] : [], arc: arc.id, st: arc.st, veil: ln.tr ? (ln.dark ? 'member' : 'ear') : null }, o));
  arc.beats.push(e); arc.ly = y;
  const r = regionOf(e.place); ctx.wg.ten[r] = (ctx.wg.ten[r] || 0) + 1;
  return e;
}
// 피 단계: 한쪽 사람이 다친다
function bleed(ctx, arc, y, list) {
  const W = ctx.wg, R = W.R, A = ctx.F[arc.a], B = arc.b ? ctx.F[arc.b] : null;
  let wSide, lSide;
  if (arc.k === '후계') { const pa = W.people[arc.pa], pb = W.people[arc.pb]; const sa = (pa.realm + 1) * (0.6 + R() * 0.8) * (1 + (arc.backA || 0)), sb = (pb.realm + 1) * (0.6 + R() * 0.8) * (1 + (arc.backB || 0)); [wSide, lSide] = sa >= sb ? [pa, pb] : [pb, pa]; arc.lead = wSide.id; }
  else {
    const ma = might(ctx, A, arc) * (0.5 + R()), mb = might(ctx, B, arc) * (0.5 + R());
    const pa = W.people[arc.pa] || seatP(ctx, A, '장로')[0] || seatP(ctx, A, '후계')[0], pb = W.people[arc.pb] || seatP(ctx, B, '장로')[0] || seatP(ctx, B, '후계')[0];
    if (!pa || !pb) return null;
    [wSide, lSide] = ma >= mb ? [pa, pb] : [pb, pa]; arc.lead = wSide.id; arc.winF = wSide.fid;
  }
  const c = Object.assign(arcCtx(ctx, arc), { WI: ctx.F[wSide.fid].n, LO: ctx.F[lSide.fid].n, wi: disp(ctx, wSide), lo: disp(ctx, lSide), _p: wSide, P: facts(ctx, wSide), Q: facts(ctx, lSide) });
  const x = choose(list, c);
  const h = tieBetween(ctx, wSide, lSide, ['의형제', '혼인', '연모']) ? '다침' : hurtRoll(ctx, lSide, !!x.dark);
  c.hurtWord = T().hurt[h];
  const ln = render(x, c);
  const e = beat(ctx, arc, y, ln, { ppl: [wSide.id, lSide.id] });
  wound(ctx, lSide, h, y, wSide, arc.whyT || arc.why || arc.k, { noDebt: !(h === '죽음' || h === '폐인') || arc.k === '피값', gen: (arc.gen || 0) + 1, blind: !!(ln.tr && x.dark), arc: arc.id });
  // 빚을 갚으려고 일으킨 다툼에서 원수를 꺾었다
  const mo = arc.motive; if (mo && mo.k === '피값' && wSide.id === mo.pid && lSide.id === mo.who && (h === '죽음' || h === '폐인')) { wSide.debt = null; rec(wSide, { k: '갚음', y }); }
  if (h === '죽음' || h === '폐인') arc.blood = (arc.blood || 0) + 1;
  return e;
}
function finishSucc(ctx, arc, h, y, natural) {
  const W = ctx.wg, A = ctx.F[arc.a], other = W.people[h.id === arc.pa ? arc.pb : arc.pa];
  arc.st = 3; arc.done = y; arc.how = '결판';
  const c = Object.assign(arcCtx(ctx, arc), { wi: disp(ctx, h), lo: other ? disp(ctx, other) : '다른 후계' });
  const backer = arc.backer && ctx.F[arc.backer] && live(ctx, ctx.F[arc.backer]) && other && other.id !== h.id ? ctx.F[arc.backer] : null;
  if (backer) c.B = backer.n;
  c.backer = backer ? backer.n : null; c._p = h; c.P = facts(ctx, h); c.Q = facts(ctx, other);
  c.keep = h.id === arc.pa;
  c.stay = !!(arc.seat && other && !other.dead && !backer && !(other.nat === '유아' || other.nat === '반골'));
  const ln = say(T().arc[arc.seat === '장로' ? '자리' : arc.seat === '후계' ? '지명' : '후계'][3], c).t;
  beat(ctx, arc, y, { t: ln }, { ppl: [h.id].concat(other ? [other.id] : []) });
  // 장로 자리: 이긴 쪽이 장로가 되고, 진 쪽은 성정에 따라 남아 삭이거나 떠난다
  if (arc.seat) { if (arc.seat === '장로') h.seat = '장로'; else h.crown = y; if (other && !other.dead) tie(ctx, other.id, h.id, '원', `${c.SW} 자리`); if (c.stay) return; }
  if (other && !other.dead) { other.gone = y; if (backer) { other.fid = backer.id; other.seat = '장로'; other.gone = null; (W.cast[backer.id] = W.cast[backer.id] || []).push(other.id); W.cast[A.id] = (W.cast[A.id] || []).filter(id => id !== other.id); _.setRel(A, backer, _.rel(ctx, A, backer) - 30); other.debt = other.debt || null; const bh = seatP(ctx, backer, '수장')[0]; if (bh) tie(ctx, other.id, bh.id, '은', '받아 준 일'); tie(ctx, other.id, h.id, '원', '자리'); } }
}
// 진 쪽의 근거지 아닌 고을 가운데 이긴 쪽 땅에 가장 가까운 것(맞닿은 고을부터)
function edgeOf(ctx, winF, loF, prefer) {
  if (winF.mode !== 'full') return null;
  for (const id of prefer || []) if (id && ctx.owner[id] === loF.id && !isHome(ctx, id)) return id;
  let best = null;
  for (const id of loF.places) { if (isHome(ctx, id)) continue; let d = 999; for (const x of winF.places) d = Math.min(d, _.dist(id, x)); if (d <= 45 && (!best || d < best[0])) best = [d, id]; }
  return best ? best[1] : null;
}
function resolve(ctx, arc, y) {
  const W = ctx.wg, R = W.R, A = ctx.F[arc.a], B = arc.b ? ctx.F[arc.b] : null;
  const c = arcCtx(ctx, arc);
  arc.done = y; arc.how = '결판';
  const winF = arc.winF ? ctx.F[arc.winF] : (might(ctx, A, arc) * (0.5 + R()) >= might(ctx, B, arc) * (0.5 + R()) ? A : B);
  const loF = winF === A ? B : A;
  arc.winF = winF.id;
  const wp = W.people[winF === A ? arc.pa : arc.pb], lp = W.people[winF === A ? arc.pb : arc.pa];
  Object.assign(c, { WI: winF.n, LO: loF.n, wi: wp ? disp(ctx, wp) : winF.n, lo: lp ? disp(ctx, lp) : loF.n, winA: winF === A, _p: wp || c._p, P: facts(ctx, wp), Q: facts(ctx, lp) });
  if (arc.k === '경계') {
    const pid = arc.pl;
    // 노린 쪽이 지면 제 쪽의 맞닿은 고을을 내준다
    const gid = edgeOf(ctx, winF, loF, [pid, arc.pl2]);
    if (gid) { c.pl = pn(gid); _.claim(ctx, winF, gid); c.moved = true; beat(ctx, arc, y, { t: say(T().arc.경계[3], c).t }, { moved: gid, to: winF.id, place: gid }); }
    else beat(ctx, arc, y, { t: say(T().arc.경계.noland, c).t });
    loF.pow *= gid ? 0.97 : 0.93; // 내줄 땅이 없으면 힘이 더 꺾인다(작은 세력은 흡수로 이어진다)
  } else if (arc.k === '수탈') {
    const pid = arc.pl;
    if (winF === A && pid && ctx.owner[pid] === B.id && !isHome(ctx, pid) && A.mode === 'full') { _.claim(ctx, A, pid); W.purse[A.id] = 1; c.moved = true; beat(ctx, arc, y, { t: say(T().arc.수탈[3], c).t }, { moved: pid, to: A.id }); }
    else {
      const back = winF === B ? edgeOf(ctx, B, A) : null;
      if (back) { c.pl = pn(back); c.moved = true; _.claim(ctx, B, back); beat(ctx, arc, y, { t: say(T().arc.수탈[3], c).t }, { moved: back, to: B.id }); }
      else beat(ctx, arc, y, { t: say(T().arc.수탈[3], c).t });
      if (winF === A) W.purse[A.id] = Math.min(1, (W.purse[A.id] || 0) + 0.5);
    }
  } else if (arc.k === '피값') {
    const av = W.people[arc.pa], tg = W.people[arc.pb];
    if (!av || !tg) return;
    if (winF === A) { if (!tg.fixed) kill(ctx, tg, y); else tg.body = '다침'; beat(ctx, arc, y, { t: say(T().arc.피값[3], c).t }, { ppl: [av.id, tg.id] }); av.debt = null; rec(av, { k: '갚음', y });
      // 죽은 사람의 가족이 다시 빚을 진다(한 번 더 넘어가면 잊힌다)
      if (!tg.fixed && (arc.gen || 0) < 1) { const tf = ctx.F[tg.fid]; const kin = tf && (seatP(ctx, tf, '후계')[0] || seatP(ctx, tf, '장로')[0]); if (kin && !kin.fixed && !kin.debt) kin.debt = { who: av.id, victim: tg.id, how: '죽음', why: arc.why, y, gen: (arc.gen || 0) + 1, from: arc.id }; }
    } else { if (!av.fixed) kill(ctx, av, y); beat(ctx, arc, y, { t: say(T().arc.피값.fail, c).t }, { ppl: [av.id, tg.id] }); }
  }
  W.rest[regionOf(arc.pl || A.home)] = y + 4;
  if (B) W.cool[key(A.id, B.id)] = y + 8;
  if (arc.k === '수탈') { W.cool[A.id] = y + 10; W.purse[A.id] = Math.max(W.purse[A.id] || 0, 0.6); }
}
// 피값의 한쪽이 갚기 전에 죽었다. 원수가 먼저 갔으면 그 문하로 빚을 돌리기도 하고(유아·반골), 놓기도 한다.
// 갚으려던 쪽이 먼저 갔으면 가족·제자가 유언으로 잇기도 한다(효를 중히 여기는 강직도). 넘어간 빚은 한 번뿐이다
function lateBlood(ctx, arc, y, pa, pb) {
  const W = ctx.wg, R = W.R; arc.done = y; arc.how = '사라짐';
  const aLive = pa && !pa.dead && !pa.gone, bLive = pb && !pb.dead && !pb.gone;
  if (!pa || !pb || (!aLive && !bLive) || arc.blind) return;
  const c = arcCtx(ctx, arc), L = T().arc.피값;
  const kinOf = (p, f) => f && live(ctx, f) ? (seatP(ctx, f, '후계').find(x => x !== p && !x.fixed) || seatP(ctx, f, '장로').find(x => x !== p && !x.fixed)) : null;
  const pass = (arc.gen || 0) < 1;
  if (aLive) {
    const go = pass && (pa.nat === '유아' || pa.nat === '반골' || (pa.nat === '중용' && R() < 0.3));
    const kin = go ? kinOf(pb, ctx.F[pb.fid]) : null;
    c._p = pa; c.P = facts(ctx, pa);
    if (kin) { c.heir = disp(ctx, kin); pa.debt = { who: kin.id, victim: arc.victim, how: '죽음', why: arc.why, y, gen: (arc.gen || 0) + 1, from: arc.id, heirOf: pb.id }; beat(ctx, arc, y, say(L.lateOn, c), { ppl: [pa.id, kin.id] }); }
    else { pa.debt = null; if (arc.st >= 1 || R() < 0.5) beat(ctx, arc, y, say(L.lateOff, c), { ppl: [pa.id] }); }
    arc.how = '원수 죽음';
  } else {
    const victim = W.people[arc.victim], killed = victim && victim.dead && victim.id !== pa.id;
    const kin = pass && killed ? kinOf(pa, ctx.F[pa.fid]) : null;
    const take = kin && (kin.nat === '유아' || kin.nat === '반골' || kin.nat === '강직' || R() < 0.3);
    c._p = kin || pa; c.P = facts(ctx, kin || pa);
    if (take) { c.heir = disp(ctx, kin); kin.debt = { who: pb.id, victim: arc.victim, how: '죽음', why: arc.why, y, gen: (arc.gen || 0) + 1, from: arc.id }; beat(ctx, arc, y, say(L.will, c), { ppl: [kin.id, pb.id] }); }
    else if (arc.st >= 1) beat(ctx, arc, y, say(L.willOff, c), { ppl: [pb.id] });
    arc.how = '갚을 이 죽음';
  }
}
function calm(ctx, arc, y, M, bond) {
  const W = ctx.wg, R = W.R, A = ctx.F[arc.a], B = arc.b ? ctx.F[arc.b] : null;
  arc.done = y; arc.how = '화해';
  const c = Object.assign(arcCtx(ctx, arc), { M: M || '', giver: B && might(ctx, A, arc) < might(ctx, B, arc) ? A.n : (B ? B.n : A.n), bondK: bond ? bond.k : null });
  if (bond && T().calmTie && T().calmTie[bond.k]) {
    // 인연을 맺은 두 사람을 A쪽·B쪽 순서로 세운다
    const p1 = W.people[bond.a], p2 = W.people[bond.b], [qa, qb] = p1 && p1.fid === arc.a ? [p1, p2] : [p2, p1];
    if (qa && qb) { c.pa = disp(ctx, qa); c.pb = disp(ctx, qb); }
    const x = say(T().calmTie[bond.k], c); beat(ctx, arc, y, x, { ppl: [qa ? qa.id : arc.pa, qb ? qb.id : arc.pb] }); if (bond.hidden && x.tr) bond.hidden = false; }
  else beat(ctx, arc, y, { t: say(M ? T().calm : T().calmSelf, c).t });
  if (B) { _.setRel(A, B, _.rel(ctx, A, B) + 15); W.cool[key(A.id, B.id)] = y + 8; }
  if (arc.k === '수탈') { W.cool[A.id] = y + 10; W.purse[A.id] = Math.max(W.purse[A.id] || 0, 0.5); }
}
const BASE = { 경계: [0.1, 0.12, 0.1], 수탈: [0.3, 0.18, 0.15], 후계: [0.15, 0.12, 0.12], 피값: [0.22, 0.16, 0.16] };
function stepArcs(ctx, y) {
  const W = ctx.wg, R = W.R;
  let budget = UP_BUDGET;
  for (const arc of W.arcs) {
    if (arc.done) continue;
    const A = ctx.F[arc.a], B = arc.b ? ctx.F[arc.b] : null;
    if (!live(ctx, A) || (arc.b && !live(ctx, B))) { arc.done = y; arc.how = '사라짐'; continue; }
    const pa = W.people[arc.pa], pb = W.people[arc.pb];
    if (arc.k === '피값' && (!pa || pa.dead || pa.gone || !pb || pb.dead || pb.gone)) { lateBlood(ctx, arc, y, pa, pb); continue; }
    if (arc.k === '후계' && (!pa || pa.dead || pa.gone || !pb || pb.dead || pb.gone)) { arc.done = y; arc.how = '사라짐'; continue; }
    if (y - arc.ly > 12) { arc.done = y; arc.how = '흐지부지'; continue; }
    // 가려진 피값: 누가 했는지 모르면 움직이지 못한다. 해마다 조금씩 말이 샌다
    if (arc.blind) { if (R() < 0.06) { arc.blind = false; const c = arcCtx(ctx, arc); beat(ctx, arc, y, { t: `${c.victim}의 일은 짐승 짓이 아니었다는 말이 ${A.n}에 들어갔다. 손을 쓴 것은 ${B.n}의 ${c.pb}였다고 한다.` }); } continue; }
    const r = regionOf(arc.pl || A.home); if ((W.rest[r] || 0) > y) continue;
    const M = arc.k === '경계' || arc.k === '수탈' ? mediator(ctx, A, B) : null;
    const soft = (SOFT[pa ? pa.nat : '중용'] || 1) * Math.sqrt(SOFT[pb ? pb.nat : '중용'] || 1);
    const bond = arc.k !== '후계' && arc.k !== '피값' ? (tieBetween(ctx, pa, pb, ['의형제', '혼인', '연모', '맹우']) || crossTie(ctx, A, B, ['의형제', '혼인', '연모', '맹우'])) : null;
    const pCalm = (M ? 0.12 : 0.03) * soft * (arc.nudge < 0 ? 3 : 1) * (arc.blood ? 0.4 : 1) * (bond ? 3 : 1);
    if (arc.st >= 1 && arc.k !== '후계' && R() < pCalm) { calm(ctx, arc, y, M, bond); continue; }
    if (budget <= 0) continue;
    // 원수가 늙었으면 서두른다(늦으면 갚을 사람이 없다)
    const rush = (arc.k === '피값' && pb && age(ctx, pb) >= 68 ? 1.6 : 1) * (tieBetween(ctx, pa, pb, ['원']) ? 1.25 : 1);
    const hot = rush * (HOT[pa ? pa.nat : '중용'] || 1) * Math.sqrt(HOT[pb ? pb.nat : '중용'] || 1) * (1 + Math.min(1, (W.ten[r] || 0) * 0.1)) * (arc.nudge > 0 ? 2 : 1) * (1 + (arc.heat || 0) * 0.5);
    // 후계 다툼의 결판은 수장 자리가 비어야 난다(syncHead). 그 전에는 피까지만
    if (arc.k === '후계' && arc.st >= 2) {
      if (arc.seat && y > arc.ly && R() < 0.35) { const h = W.people[arc.lead] && !W.people[arc.lead].dead ? W.people[arc.lead] : pa; finishSucc(ctx, arc, h, y, false); }
      continue;
    }
    // 자리 다툼(장로·지명)은 한 세력 안의 일이라 몇 해 안에 판이 난다
    if (R() >= BASE[arc.k][arc.st] * hot * (arc.seat ? 2 : 1)) continue;
    budget--; arc.st++; arc.nudge = 0;
    const L = T().arc[arc.seat === '장로' ? '자리' : arc.seat === '후계' ? '지명' : arc.k];
    const Lst = arc.k === '피값' && arc.victim === arc.pa ? Object.assign({}, L, { 0: L.self0, 1: L.self1 }) : L;
    if (arc.st === 1) {
      // 바깥 세력이 진 쪽을 받쳐 주는 것은 수장 자리 다툼에서, 결이 같거나 중립인 이웃 가운데 가깝지 않은 곳만. 절과 의원 골짜기는 남의 집 자리 싸움에 사람과 돈을 대지 않는다(정파 후계가 녹림에 몸을 맡기지는 않는다)
      if (arc.k === '후계' && !arc.seat && !arc.backer) { const nb = actors(ctx).filter(g => g !== A && ((g.t || '정') === (A.t || '정') || g.t === '중') && g.rel !== '불' && g.id !== 'yaowang' && _.dist(g.home, A.home) <= 120 && _.rel(ctx, g, A) < 10 && g.state === '정상').sort((u, v) => _.rel(ctx, u, A) - _.rel(ctx, v, A))[0]; if (nb) { arc.backer = nb.id; arc.backB = 0.3; } }
      beat(ctx, arc, y, say(Lst[1], arcCtx(ctx, arc)), { ppl: [arc.pa, arc.pb].filter(Boolean) });
      if (B) _.setRel(A, B, _.rel(ctx, A, B) - 8);
    } else if (arc.st === 2) {
      bleed(ctx, arc, y, L[2]);
      if (arc.k === '후계' && arc.backer) { const nb = ctx.F[arc.backer]; const c = Object.assign(arcCtx(ctx, arc), { B: nb.n, lo: disp(ctx, W.people[arc.lead === arc.pa ? arc.pb : arc.pa]) }); beat(ctx, arc, y, say(L.meddle, c)); }
    } else resolve(ctx, arc, y);
  }
}
// 갈등이 서는 자리: 상태에서 나온다
function driverOf(ctx, f, o) {
  const W = ctx.wg;
  const BOLD = p => p.nat === '유아' || p.nat === '반골' || p.nat === '중용';
  for (const p of ppl(ctx, f)) {
    if (p.fixed || p.body !== '멀쩡' || !BOLD(p)) continue;
    if (W.arcs.some(x => !x.done && (x.pa === p.id || (x.motive && x.motive.pid === p.id)))) continue;
    if (p.debt && !p.debt.blind) { const t = W.people[p.debt.who]; if (t && !t.dead && !t.gone && t.fid === o.id && !t.fixed) return { k: '피값', p }; }
  }
  const w = ppl(ctx, f).find(p => p.want && BOLD(p) && !p.fixed && (p.want.k === '이름' || (p.want.k === '마지막 벽' && p.nat !== '중용')) && !W.arcs.some(x => !x.done && (x.pa === p.id || (x.motive && x.motive.pid === p.id))));
  return w ? { k: w.want.k, p: w } : null;
}
function frontier(ctx) {
  const A = actors(ctx).filter(f => f.mode === 'full' && !landless(f) && f.state === '정상' && f.places.length), out = [];
  for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
    const a = A[i], b = A[j]; if (_.dist(a.home, b.home) > 160) continue;
    let best = null;
    for (const x of a.places) for (const z of b.places) { const d = _.dist(x, z); if (d <= 28 && (!best || d < best[0])) best = [d, x, z]; }
    if (best) out.push([a, b, best[1], best[2]]);
  }
  return out;
}
function spawnArcs(ctx, y) {
  const W = ctx.wg, R = W.R;
  // 경계: 땅이 맞닿은 두 세력. 사이가 나쁠수록, 한쪽 수장이 거칠수록 잘 붙는다
  const FR = W._front = frontier(ctx);
  for (const [a, b, xa, xb] of FR) {
    if (big(a) && big(b) && sideOf(a) === sideOf(b)) continue;
    const r = regionOf(xb); if ((W.rest[r] || 0) > y) continue;
    const rel = _.rel(ctx, a, b); if (rel > 10 || (W.cool[key(a.id, b.id)] || 0) > y) continue;
    const ha = seatP(ctx, a, '수장')[0], hb = seatP(ctx, b, '수장')[0];
    // 판을 벌이고 싶은 사람: 상대 세력에 빚이 있는 사람, 이름을 세우려는 후계, 영약 값이 필요한 늙은 장로
    const drv = driverOf(ctx, a, b) || driverOf(ctx, b, a);
    const p = 0.011 * (1 + Math.max(0, -rel) / 40) * (HOT[ha ? ha.nat : '중용'] || 1) * (drv ? (drv.k === '피값' ? 2.5 : 1.5) : 1);
    if (R() >= p) continue;
    // 노리는 쪽(앞)은 판을 벌이려는 사람이 있는 쪽, 없으면 더 센 쪽. 다투는 고을은 상대의 근거지 아닌 맞닿은 고을
    const [P1, P2, pl] = drv ? (drv.p.fid === a.id ? [a, b, xb] : [b, a, xa]) : might(ctx, a) >= might(ctx, b) ? [a, b, xb] : [b, a, xa];
    const tgt = isHome(ctx, pl) ? (P1 === a ? xa : xb) : pl;
    const t = (_.P(tgt) || {}).t, wf = T().why[t] || T().why.특수;
    const e1 = drv ? drv.p : seatP(ctx, P1, '장로')[0] || seatP(ctx, P1, '후계')[0], e2 = drv && drv.k === '피값' ? W.people[drv.p.debt.who] : seatP(ctx, P2, '장로')[0] || seatP(ctx, P2, '후계')[0];
    if (!e1 || !e2) continue;
    const arc = addArc(ctx, '경계', P1.id, P2.id, e1.id, e2.id, { pl: tgt, pl2: tgt === pl ? (P1 === a ? xa : xb) : null, whyT: wf(pn(tgt)), motive: drv ? { k: drv.k, pid: drv.p.id, who: drv.k === '피값' ? drv.p.debt.who : null, y: drv.k === '피값' ? drv.p.debt.y : null } : null, from: drv && drv.k === '피값' ? drv.p.debt.from || null : null });
    if (arc) beat(ctx, arc, y, { t: say(T().arc.경계[0], arcCtx(ctx, arc)).t });
  }
  // 수탈: 곡간이 빈 사파가 가까운 부유한 고을에 손을 뻗친다
  for (const f of actors(ctx)) {
    if (!(sideOf(f) === '사') || f.mode !== 'full' || (W.purse[f.id] ?? 1) >= 0.3 || f.state !== '정상') continue;
    if (W.arcs.some(x => !x.done && x.k === '수탈' && x.a === f.id) || (W.cool[f.id] || 0) > y) continue;
    let best = null;
    // 같은 이웃에게 두 번 지면 그쪽은 단념한다(예순 해 안). 졸개들도 맞은 데를 기억한다
    const burnt = new Set(); { const lost = {}; for (const x of W.arcs) if (x.k === '수탈' && x.a === f.id && x.how === '결판' && x.winF && x.winF !== f.id && y - x.done < 60) { lost[x.b] = (lost[x.b] || 0) + 1; if (lost[x.b] >= 2) burnt.add(x.b); } }
    for (const id in ctx.owner) { const o = ctx.F[ctx.owner[id]]; if (!o || o === f || isHome(ctx, id) || o.t === '관' || landless(o) || burnt.has(o.id)) continue; const P0 = _.P(id); if (!P0 || (P0.t !== '성' && P0.t !== '진')) continue; const d = _.dist(f.home, id); if (d > 90) continue; const v = P0.v / (1 + d / 40); if (!best || v > best[0]) best = [v, id, o]; }
    if (!best || W.R() > 0.25) continue;
    const pa = seatP(ctx, f, '장로')[0] || seatP(ctx, f, '후계')[0], pb = seatP(ctx, best[2], '장로')[0] || seatP(ctx, best[2], '후계')[0];
    if (!pa || !pb) continue;
    const arc = addArc(ctx, '수탈', f.id, best[2].id, pa.id, pb.id, { pl: best[1] });
    if (arc) beat(ctx, arc, y, { t: say(T().arc.수탈[0], arcCtx(ctx, arc)).t });
  }
  // 후계: 수장이 늙거나 다쳤고 후계가 둘이며 둘의 결이 다르다
  for (const f of actors(ctx)) {
    const hd = seatP(ctx, f, '수장')[0], hs = seatP(ctx, f, '후계');
    if (!hd || hd.fixed || fixedCast(f) || hs.length < 2 || hs[0].nat === hs[1].nat || !hs.some(h => h.nat === '유아' || h.nat === '반골')) continue;
    const old = age(ctx, hd) >= 64, hurt = hd.body !== '멀쩡';
    if (!old && !hurt) continue;
    if (W.arcs.some(x => !x.done && x.k === '후계' && x.a === f.id) || (W.cool[f.id] || 0) > y || R() > 0.05) continue;
    const arc = addArc(ctx, '후계', f.id, null, hs[0].id, hs[1].id, { hdWhy: hurt ? '크게 다쳐 자리에 누웠다' : pick(R, ['늙어 기력이 쇠했다', '해가 갈수록 기침이 잦아졌다', '근래 들어 검을 드는 날이 줄었다', '나이를 이기지 못하고 자주 앓았다', '겨울을 날 때마다 눈에 띄게 야위었다']) });
    if (arc) beat(ctx, arc, y, { t: say(T().arc.후계[0], arcCtx(ctx, arc)).t });
  }
  // 장로 자리: 수장이 정해진 이름난 문파에서 장로 자리가 비면 제자 가운데서 찬다.
  // 결이 다른 후계 둘이 같은 자리를 넘보면 다툼이 되고, 아니면 윗사람들이 나이 든 쪽을 조용히 올린다
  for (const f of actors(ctx)) {
    if (!seatSect(f) || W.arcs.some(x => !x.done && x.k === '후계' && x.a === f.id)) continue;
    const el = seatP(ctx, f, '장로'), hs = seatP(ctx, f, '후계').filter(h => !h.fixed && h.body === '멀쩡').sort((a, b) => a.born - b.born);
    if (el.length >= (big(f) ? 2 : 1) || hs.length < 2) continue;
    const gone = (W.cast[f.id] || []).map(id => W.people[id]).filter(q => q && q.seat === '장로' && q.dead && q.dead >= y - 4 && q.dead <= y).sort((a, b) => b.dead - a.dead)[0];
    const pair = hs.flatMap((h, i) => hs.slice(i + 1).map(k => [h, k])).find(([u, v]) => u.nat !== v.nat && [u, v].some(q => q.nat === '유아' || q.nat === '반골'));
    if (gone && pair && (W.cool[f.id] || 0) <= y && R() < 0.6) {
      const arc = addArc(ctx, '후계', f.id, null, pair[0].id, pair[1].id, { seat: '장로', vac: gone.n });
      if (arc) { beat(ctx, arc, y, { t: say(T().arc.자리[0], arcCtx(ctx, arc)).t }); continue; }
    }
    if (R() < 0.35) hs[0].seat = '장로';
  }
  // 지명: 수장이 정해진 이름난 세력(문파 제외)에서 수장이 늙거나 다치면, 다음을 이을 맏후계 자리(소가주·소교주·후개…)를 두고
  // 결이 다른 후계 둘이 다툰다. 정해진 후계가 있는 세력은 건드리지 않는다
  for (const f of actors(ctx)) {
    if (!fixedCast(f) || seatSect(f) || W.arcs.some(x => !x.done && x.k === '후계' && x.a === f.id) || (W.cool[f.id] || 0) > y) continue;
    const all = seatP(ctx, f, '후계'); if (all.some(h => h.fixed || h.crown)) continue;
    const hd = seatP(ctx, f, '수장')[0], hs = all.filter(h => h.body === '멀쩡').sort((a, b) => a.born - b.born);
    if (!hd || hs.length < 2 || (age(ctx, hd) < 55 && hd.body === '멀쩡')) continue;
    const pair = hs.flatMap((h, i) => hs.slice(i + 1).map(k => [h, k])).find(([u, v]) => u.nat !== v.nat && [u, v].some(q => q.nat === '유아' || q.nat === '반골'));
    if (!pair || R() > 0.12) continue;
    const arc = addArc(ctx, '후계', f.id, null, pair[0].id, pair[1].id, { seat: '후계', hdWhy: hd.body !== '멀쩡' ? '크게 다쳐 자리에 누웠다' : pick(R, ['뒤를 정할 때가 되었다고 말했다', '해가 갈수록 기침이 잦아졌다', '근래 들어 연무장에 나오는 날이 줄었다']) });
    if (arc) beat(ctx, arc, y, { t: say(T().arc.지명[0], arcCtx(ctx, arc)).t });
  }
  // 피값: 빚을 진 사람이 갈등을 세운다(쟁탈·경계에서 생긴 빚)
  // 끝난 피값 갈등(화해·흐지부지·사라짐 포함)의 빚은 거둔다. 그러지 않으면 같은 원한이 해마다 처음부터 다시 선다
  for (const a of W.arcs) if (a.k === '피값' && a.done && !a.cleared) { a.cleared = 1; const p = W.people[a.pa]; if (p && p.debt && p.debt.who === a.pb) p.debt = null; }
  for (const p of Object.values(W.people)) {
    if (!p.debt || p.dead || p.gone || p.fixed) continue;
    const tg = W.people[p.debt.who]; if (!tg || tg.dead || tg.gone) { p.debt = null; continue; }
    if (tg.fid === p.fid || W.arcs.some(x => !x.done && ((x.k === '피값' && x.pa === p.id) || (x.motive && x.motive.pid === p.id)))) continue;
    if ((p.debt.gen || 0) > 1) { p.debt = null; continue; } // 두 번 넘어간 빚은 잊힌다
    const arc = addArc(ctx, '피값', p.fid, tg.fid, p.id, tg.id, { why: p.debt.why, victim: p.debt.victim, pl: (ctx.F[tg.fid] || {}).home, gen: p.debt.gen || 0, blind: !!p.debt.blind, from: p.debt.from || null, heirOf: p.debt.heirOf || null });
    // 원수의 같은 편 가운데 그가 없어지면 득을 보는 사람(같은 자리를 다투는 사람)이 길목을 흘린다
    if (arc && !arc.blind) { const tf = ctx.F[tg.fid]; const q = tf && ppl(ctx, tf).find(x => x !== tg && !x.fixed && (x.nat === '유아' || x.nat === '반골') && (x.seat === tg.seat || (x.seat === '후계' && tg.seat === '장로'))); if (q && R() < 0.6) arc.motive = { k: '밀고', pid: q.id }; }
    if (arc) beat(ctx, arc, y, { t: say(arc.victim === arc.pa ? T().arc.피값.self0 : T().arc.피값[0], arcCtx(ctx, arc)).t });
  }
  // 울타리: 세가·작은 문파가 적대하는 센 이웃과 맞닿으면 같은 편 센 집과 혼약한다
  for (const [a, b] of FR) for (const [me, foe] of [[a, b], [b, a]]) {
    if (!(me.cat === '세가' || (sideOf(me) === '정' && !big(me)))) continue;
    if (_.rel(ctx, me, foe) > -20 || might(ctx, foe) < might(ctx, me) * 1.2 || pactsOf(ctx, me).length || R() > 0.1) continue;
    const wed = me.cat === '세가';
    const mate = actors(ctx).filter(g => g !== me && g !== foe && sideOf(g) === sideOf(me) && big(g) && !landless(g) && (wed ? g.cat === '세가' : g.rel !== '불') && _.dist(g.home, me.home) <= 220 && _.rel(ctx, g, me) >= 0)[0];
    if (!mate) continue;
    W.pacts[key(me.id, mate.id)] = { y, until: y + 25 };
    _.setRel(me, mate, Math.max(_.rel(ctx, me, mate), 30)); _.setRel(mate, foe, _.rel(ctx, mate, foe) - 10);
    const pk = key(me.id, mate.id), again = W.pactSeen && W.pactSeen[pk] ? agoWord(ctx, W.pactSeen[pk]) : null; (W.pactSeen = W.pactSeen || {})[pk] = y;
    const h1 = seatP(ctx, me, '후계')[0], h2 = seatP(ctx, mate, '후계')[0], c1 = seatP(ctx, me, '수장')[0], c2 = seatP(ctx, mate, '수장')[0];
    if (wed && h1 && h2) tie(ctx, h1.id, h2.id, '혼인', '혼약'); else if (c1 && c2) tie(ctx, c1.id, c2.id, '맹우', '맹약');
    lore(ctx, y, wed ? '혼약' : '맹약', say(wed ? T().pact : T().ally, scn(ctx, { A: me.n, B: mate.n, foe: foe.n, HW: words(me)[0], again })).t, { f: me.id, fs: [mate.id, foe.id], place: me.home, ppl: wed && h1 && h2 ? [h1.id, h2.id] : [] });
  }
}
function stepBonds(ctx, y) {
  const W = ctx.wg, R = W.R;
  for (const k of Object.keys(W.pacts)) {
    if (R() > 0.04) continue;
    const [a, b] = k.split('|').map(id => ctx.F[id]); if (!live(ctx, a) || !live(ctx, b)) continue;
    const x = seatP(ctx, a, '후계')[0], z = seatP(ctx, b, '후계')[0];
    if (!x || !z || tieBetween(ctx, x, z) || x.body !== '멀쩡' || z.body !== '멀쩡') continue;
    tie(ctx, x.id, z.id, '의형제', '맹약');
    lore(ctx, y, '의형제', say(T().sworn, scn(ctx, { A: a.n, B: b.n, pa: disp(ctx, x), pb: disp(ctx, z), _p: x, P: facts(ctx, x), Q: facts(ctx, z) })).t, { f: a.id, fs: [b.id], place: a.home, ppl: [x.id, z.id] });
  }
  for (const arc of W.arcs) {
    if (arc.done || !arc.b || (arc.k !== '경계' && arc.k !== '피값' && arc.k !== '수탈') || arc.st < 1 || R() > 0.06) continue;
    const A = ctx.F[arc.a], B = ctx.F[arc.b];
    const x = seatP(ctx, A, '후계').find(p => age(ctx, p) < 40), z = seatP(ctx, B, '후계').find(p => age(ctx, p) < 40);
    if (!x || !z || tieBetween(ctx, x, z)) continue;
    tie(ctx, x.id, z.id, '연모', arc.whyT || arc.why || arc.k, { hidden: true, from: arc.id });
    lore(ctx, y, '연모', null, { tr: say(T().secretLove, scn(ctx, { A: A.n, B: B.n, pa: disp(ctx, x), pb: disp(ctx, z), _p: x, P: facts(ctx, x), Q: facts(ctx, z) })).t, veil: 'member', f: A.id, fs: [B.id], place: arc.pl || A.home, ppl: [x.id, z.id] });
  }
}
function stepPacts(ctx, y) {
  const W = ctx.wg;
  for (const [k, p] of Object.entries(W.pacts)) {
    if (p.until < y) { delete W.pacts[k]; continue; }
    const [a, b] = k.split('|').map(id => ctx.F[id]);
    if (a && b && _.rel(ctx, a, b) < -10) { delete W.pacts[k]; lore(ctx, y, '파혼', say(T().breakPact, scn(ctx, { A: a.n, B: b.n })).t, { f: a.id, fs: [b.id], place: a.home }); }
  }
}
function stepAbsorb(ctx, y) {
  const W = ctx.wg, R = W.R, A = actors(ctx);
  for (const m of A.filter(f => minor(f) && !landless(f))) {
    if (m.pow >= m.target * 0.35 || R() >= 0.05) continue;
    const by = A.filter(f => f !== m && !minor(f) && f.state === '정상' && f.mode === 'full' && _.dist(f.home, m.home) <= 80 && (sideOf(f) === sideOf(m) || sideOf(f) === '사' || sideOf(f) === '마')).sort((a, b) => _.dist(a.home, m.home) - _.dist(b.home, m.home))[0];
    if (!by) continue;
    for (const id of [...m.places]) if (_.dist(by.home, id) <= 120) _.claim(ctx, by, id);
    by.pow += m.pow * 0.5;
    lore(ctx, y, '흡수', `힘이 다한 ${JJ(m.n, '이가')} 간판을 내리고 ${by.n}의 한 갈래로 들어갔다.`, { place: m.home, f: by.id, fs: [m.id] });
    for (const p of ppl(ctx, m)) p.gone = y;
    _.kill(ctx, m, y, `${by.n}에 흡수되었다`, '흡수');
  }
}

// ---------- 층 ----------
WS.layers.push({
  init(ctx) {
    const seed = (ctx.opts.wseed != null ? ctx.opts.wseed : ctx.opts.seed) >>> 0;
    ctx.wg = { seed, R: _.rng(seed ^ 0x2c1b3c6d), from: ctx.opts.wgFrom || FROM, sites: [], arcs: [], pacts: {}, people: {}, cast: {}, purse: {}, ten: {}, rest: {}, cool: {}, lore: [], next: 1, placed: false, hist: [], last: {}, ties: [] };
  },
  step(ctx, y) {
    const W = ctx.wg; if (!W || y < W.from) return;
    G.__wgR = W.R; G.__wgW = W;
    syncCast(ctx, y);
    if (!W.placed) { W.placed = true; fillSites(ctx, true); }
    for (const r in W.ten) W.ten[r] *= 0.8;
    wants(ctx);
    stepSites(ctx, y);
    stepArcs(ctx, y);
    spawnArcs(ctx, y);
    stepPacts(ctx, y);
    stepBonds(ctx, y);
    stepAbsorb(ctx, y);
    fillSites(ctx, false);
    if ((y - W.from) % HIST_EVERY === 0) record(ctx, y);
  },
});

// ---------- 판도 기록 ----------
const HIST_EVERY = 5;
function record(ctx, y) {
  const W = ctx.wg;
  const now = {}, ch = {};
  for (const pid in ctx.owner) { const f = ctx.F[ctx.owner[pid]]; if (f && f.alive && !f.bang) now[pid] = f.id; }
  for (const pid in now) if (W.last[pid] !== now[pid]) ch[pid] = now[pid];
  for (const pid in W.last) if (!(pid in now)) ch[pid] = '';
  W.hist.push({ y, ch });
  W.last = now;
}
WG.ownersAt = function (ctx, y) {
  const W = ctx && ctx.wg; if (!W || !W.hist || !W.hist.length) return null;
  const own = {}; for (const h of W.hist) { if (h.y > y) break; for (const pid in h.ch) { if (h.ch[pid]) own[pid] = h.ch[pid]; else delete own[pid]; } }
  return own;
};
WG.histYears = ctx => ctx && ctx.wg && ctx.wg.hist ? ctx.wg.hist.map(h => h.y) : [];

// ---------- 바깥에서 쓰는 함수 ----------
const NA = ['청', '운', '백', '홍', '현', '적', '묵', '설', '풍', '월', '송', '하', '금', '은', '천', '령'], NB = ['해', '산', '하', '림', '원', '강', '봉', '곡', '성', '야', '운', '류'];
WG.name = seed => { const s = (seed >>> 0) ^ 0x9e37; return NA[s % NA.length] + NB[Math.floor(s / NA.length) % NB.length]; };
WG.KINDS = KINDS;
WG.words = words;
WG.site = (ctx, id) => ctx && ctx.wg ? ctx.wg.sites.find(s => s.id === id) || null : null;
WG.sitesAt = (ctx, pid) => ctx && ctx.wg ? ctx.wg.sites.filter(s => s.place === pid) : [];
// 사건이 누군가의 벽을 넘겨 준다. 성장 기록이 있으면 거기에 남기고(v2/engine/growth.js castWall), 없는 ver 1에서는 한 경지만 올린다. 어느 쪽도 현경은 주지 않는다
WG.wall = (p, y) => { const g = G.LIFE && G.LIFE.GROW; if (g) return g.castWall(p, y); if (!p || p.fixed || (p.realm || 0) >= 6) return false; p.realm = (p.realm || 0) + 1; return true; };
// 가르침이나 큰일로 자란 몫을 성장 기록에 쌓는다. 경지가 올랐으면 true. ver 1에는 기록이 없어 odds의 확률로 한 경지를 올린다
WG.nurture = (P, n, amt, src, odds = 0.5) => { const g = G.LIFE && G.LIFE.GROW; if (!n || n.alive === false) return false; return g ? g.teach(P, n, amt, src) : P.R() < odds && WG.wall(n, P.year); };
// 처음 무공에 든다(범인에서 삼류로). 그 위로 오를 때는 쓰지 않는다
WG.enter = (P, n) => (n.realm || 0) < 1 && WG.wall(n, P.year);
WG.ties = (ctx, pid, k) => ctx && ctx.wg ? (pid ? tiesOf(ctx, pid, k) : ctx.wg.ties.slice()) : [];
// 두 사람 사이의 인연·원한을 끊는다(파혼, 의형제의 결별). 끊은 수를 돌려준다
WG.cutTie = (ctx, a, b, k) => { const L = ctx && ctx.wg && ctx.wg.ties; if (!L) return 0; let n = 0;
  for (let i = L.length - 1; i >= 0; i--) { const t = L[i]; if ((!k || t.k === k) && ((t.a === a && t.b === b) || (t.a === b && t.b === a))) { L.splice(i, 1); n++; } } return n; };
WG.tieBetween = (ctx, a, b, ks) => ctx && ctx.wg ? tieBetween(ctx, ctx.wg.people[a], ctx.wg.people[b], ks) : null;
WG.addTie = (ctx, a, b, k, why, o) => ctx && ctx.wg ? tie(ctx, a, b, k, why, o) : null;
WG.calmArc = function (ctx, id, y, how) { const a = WG.arc(ctx, id); if (!a || a.done) return false; const W = ctx.wg; G.__wgR = W.R; G.__wgW = W; calm(ctx, a, y, null, null); if (how) a.how = how; return true; };
WG.facts = (ctx, pid) => ctx && ctx.wg && ctx.wg.people[pid] ? facts(ctx, ctx.wg.people[pid]) : null;
WG.person = (ctx, id) => ctx && ctx.wg ? ctx.wg.people[id] || null : null;
WG.disp = (ctx, p) => disp(ctx, p);
WG.people = (ctx, fid) => ctx && ctx.wg && ctx.F[fid] ? ppl(ctx, ctx.F[fid]) : [];
WG.arc = (ctx, id) => ctx && ctx.wg ? ctx.wg.arcs.find(a => a.id === id) || null : null;
WG.liveArcs = (ctx, fid) => ctx && ctx.wg ? ctx.wg.arcs.filter(a => !a.done && (!fid || a.a === fid || a.b === fid)) : [];
WG.arcsNear = (ctx, place, d = 120) => ctx && ctx.wg ? ctx.wg.arcs.filter(a => !a.done && _.P(a.pl || (ctx.F[a.a] || {}).home) && _.dist(a.pl || ctx.F[a.a].home, place) <= d) : [];
WG.pacts = (ctx, fid) => ctx && ctx.wg && ctx.F[fid] ? pactsOf(ctx, ctx.F[fid]).map(f => f.id) : [];
WG.purse = (ctx, fid) => ctx && ctx.wg ? (ctx.wg.purse[fid] ?? 1) : 1;
WG.goalText = function (ctx, fid) {
  const W = ctx && ctx.wg, f = W && ctx.F[fid]; if (!f) return null;
  const nm = id => (ctx.F[id] || {}).n || '누군가';
  if (f.war) return `${JJ(nm(f.war.with), '과와')} 싸우고 있다`;
  const arc = W.arcs.find(a => !a.done && !a.blind && a.st >= 1 && (a.a === fid || a.b === fid)) || W.arcs.find(a => !a.done && !a.blind && (a.a === fid || a.b === fid));
  if (arc) {
    const other = arc.a === fid ? arc.b : arc.a;
    if (arc.k === '경계') return `${JJ(nm(other), '과와')} ${JJ(arc.whyT || '땅 경계', '을를')} 두고 다툰다`;
    if (arc.k === '수탈') return arc.a === fid ? `${pn(arc.pl)} 장터에 손을 뻗친다` : `${nm(arc.a)}의 손길에서 ${JJ(pn(arc.pl), '을를')} 지키려 한다`;
    if (arc.k === '후계') return arc.seat === '장로' ? `빈 ${words(f)[1]} 자리를 두고 안이 갈렸다` : arc.seat === '후계' ? `${words(f)[2]} 자리를 두고 안이 갈렸다` : `다음 ${words(f)[0]} 자리를 두고 안이 갈렸다`;
    if (arc.k === '피값') return arc.a === fid ? `${nm(arc.b)}에게 피값을 받으려 한다` : `${nm(arc.a)}의 앙갚음을 경계한다`;
  }
  const s = W.sites.find(x => x.state === 'rumor' && (x.seek || []).some(k => k.fid === fid));
  if (s) return `${pn(s.place)}의 ${JJ(s.k, '을를')} 노린다`;
  if ((W.purse[fid] ?? 1) < 0.3) return '곡간이 비어 돈줄을 찾는다';
  if (f.pow < f.target * 0.5) return '힘을 잃어 문을 지키는 데 매달린다';
  return '제자를 기르며 힘을 모은다';
};
// 주인공이 소문을 쫓기 시작했다 / 끝냈다
WG.chase = function (ctx, id, y) { const s = WG.site(ctx, id); if (s && s.state === 'rumor') s.chase = y; };
WG.playerResult = function (ctx, id, y, got, who) {
  const s = WG.site(ctx, id); if (!s || s.state !== 'rumor') return null;
  s.chase = null;
  if (!got) return null;
  s.state = 'taken'; s.holder = 'player'; s.by = who; s.ty = y;
  const losers = (s.seek || []).map(x => ctx.F[x.fid]).filter(f => live(ctx, f));
  lore(ctx, y, '쟁탈', `${pn(s.place)}의 ${JJ(s.k, '을를')} ${JJ(who || '이름 없는 무인', '이가')} 먼저 거두었다.${losers.length ? ` 노리던 ${JJ(losers.map(f => f.n).join('·'), '이가')} 빈손으로 돌아갔다.` : ''}`, { place: s.place, site: s.id, fs: losers.map(f => f.id), byPlayer: true });
  return losers;
};
// 주인공이 갈등에 손을 댔다: 한쪽을 거들었다(help), 화해 쪽·피 쪽으로 기울였다(nudge), 속을 알렸다(reveal)
WG.help = function (ctx, id, fid, v) { const s = WG.site(ctx, id) || WG.arc(ctx, id); if (!s) return; s.help = s.help || {}; s.help[fid] = Math.min(0.6, (s.help[fid] || 0) + v); };
WG.nudge = function (ctx, id, dir) { const a = WG.arc(ctx, id); if (a) a.nudge = dir; };
// 가려진 피의 빚: 이 사람들이 얽힌 일 가운데 아직 아무도 손 쓴 사람을 모르는 것(갈등이 섰으면 갈등, 아니면 빚)
WG.secretOf = function (ctx, ppl) {
  const W = ctx && ctx.wg; if (!W || !ppl || !ppl.length) return null;
  const a = W.arcs.find(x => !x.done && x.blind && x.victim && ppl.includes(x.victim));
  if (a) return { id: a.id, a: a.a, b: a.b, who: a.pb, victim: a.victim };
  for (const p of Object.values(W.people)) if (p.debt && p.debt.blind && !p.dead && ppl.includes(p.debt.victim)) { const w = W.people[p.debt.who]; return { id: 'd:' + p.id, a: p.fid, b: w && w.fid, who: p.debt.who, victim: p.debt.victim }; }
  return null;
};
WG.reveal = function (ctx, id, y, by) {
  if (String(id).startsWith('d:')) {
    const p = ctx.wg.people[id.slice(2)]; if (!p || !p.debt || !p.debt.blind) return false;
    p.debt.blind = false; const v = ctx.wg.people[p.debt.victim], w = ctx.wg.people[p.debt.who], wf = w && ctx.F[w.fid];
    lore(ctx, y, '피값', `${v ? disp(ctx, v) : '그 사람'}의 일은 짐승 짓이 아니었다. ${by ? JJ(by, '이가') + ' 본 것을 전했다. ' : ''}${JJ(ctx.F[p.fid].n, '은는')} 이제 ${wf ? wf.n + '의 ' : ''}${w ? disp(ctx, w) : '그 사람'}의 이름을 안다.`, { f: p.fid, fs: wf ? [wf.id] : [], ppl: [p.id].concat(w ? [w.id] : []), byPlayer: !!by });
    return true;
  }
  const a = WG.arc(ctx, id); if (!a || !a.blind) return false;
  a.blind = false; const c = arcCtx(ctx, a);
  beat(ctx, a, y, { t: `${c.victim}의 일은 짐승 짓이 아니었다. ${by ? JJ(by, '이가') + ' 본 것을 전했다. ' : ''}${JJ(ctx.F[a.a].n, '은는')} 이제 ${c.pb}의 이름을 안다.` }, { byPlayer: !!by });
  return true;
};
// 박자: 플레이어 둘레에 살아 있는 일이 없을 때, 이미 있는 까닭 하나에 불을 붙인다(새 까닭을 지어내지 않는다)
WG.kindle = function (ctx, place, y) {
  const W = ctx && ctx.wg; if (!W) return null;
  const near = id => _.P(id) && _.dist(id, place) <= 130;
  const a0 = W.arcs.find(a => !a.done && !a.blind && a.st === 0 && near(a.pl || ctx.F[a.a].home));
  if (a0) { a0.nudge = 1; return a0; }
  for (const [a, b, xa, xb] of frontier(ctx)) {
    if (!near(xa) && !near(xb)) continue;
    if (big(a) && big(b) && sideOf(a) === sideOf(b)) continue;
    if (_.rel(ctx, a, b) > 10) continue;
    const [P1, P2, pl] = might(ctx, a) >= might(ctx, b) ? [a, b, xb] : [b, a, xa];
    const tgt = isHome(ctx, pl) ? (P1 === a ? xa : xb) : pl;
    const e1 = seatP(ctx, P1, '장로')[0] || seatP(ctx, P1, '후계')[0], e2 = seatP(ctx, P2, '장로')[0] || seatP(ctx, P2, '후계')[0];
    if (!e1 || !e2) continue;
    const t = (_.P(tgt) || {}).t, arc = addArc(ctx, '경계', P1.id, P2.id, e1.id, e2.id, { pl: tgt, whyT: (T().why[t] || T().why.특수)(pn(tgt)), nudge: 1 });
    if (arc) { G.__wgR = W.R; G.__wgW = W; beat(ctx, arc, y, { t: say(T().arc.경계[0], arcCtx(ctx, arc)).t }); return arc; }
  }
  const s = W.sites.find(x => x.state === 'hidden' && near(x.place));
  if (s) { G.__wgR = W.R; G.__wgW = W; s.state = 'rumor'; s.ry = y; lore(ctx, y, '소문', say(T().seen[s.c], scn(ctx, { th: s.k, pl: pn(s.place) })).t, { place: s.place, site: s.id }); return s; }
  return null;
};
WG.arcText = function (ctx, arc) { const e = arc.beats[arc.beats.length - 1]; return e ? (e.t || e.tr) : null; };
G.WORLDGEN = WG;
})(typeof window !== 'undefined' ? window : globalThis);
