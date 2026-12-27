// 강호 공방 — V1 「대치 → 교전 → 전환 → 결착」을 합 단위 형세 싸움으로 고도화하고, 방침에 따른 자동 진행과 중요한 순간의 정지를 더했다.
// 설계 docs/archive/history/combat-v3-design.md 5-2. 이 엔진은 공유 코어를 쓰지 않는다: 판정은 형세(밧줄)와 「그 자리의 맞음」(V1 engine/cultivation/forms.js F.chance의 상황 읽기)이다.
(function () {
const K = window.KH;
const $ = s => document.querySelector(s);
const ROOT = '../../../';
const wait = ms => new Promise(r => setTimeout(r, ms));
// ---------- 말 ----------
const lastCode = w => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 : -1; };
const ga = w => w + (lastCode(w) > 0 ? '이' : '가'), eun = w => w + (lastCode(w) > 0 ? '은' : '는'), eul = w => w + (lastCode(w) > 0 ? '을' : '를'), wa = w => w + (lastCode(w) > 0 ? '과' : '와');
const q = n => `「${n}」`;
const qga = n => q(n) + (lastCode(n) > 0 ? '이' : '가'), qeul = n => q(n) + (lastCode(n) > 0 ? '을' : '를'), qro = n => q(n) + (lastCode(n) > 0 && lastCode(n) !== 8 ? '으로' : '로');
const NUM = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const TEN = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const say_n = n => n <= 10 ? (NUM[n] || '없음') : n < 100 ? TEN[Math.floor(n / 10)] + (NUM[n % 10] || '') : n < 1000 ? `${['', '', '이', '삼', '사', '오', '육', '칠', '팔', '구'][Math.floor(n / 100)]}백여` : `${['', '', '이', '삼', '사', '오', '육', '칠', '팔', '구'][Math.floor(n / 1000)]}천여`;
const ORD = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째', '열한째', '열두째', '열셋째', '열넷째', '열다섯째'];
let seed = 0;
const rnd = () => { if (!seed) return Math.random(); seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pick = l => l[Math.floor(rnd() * l.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// 같은 갈래의 글은 다 돌기 전에 되풀이하지 않는다
const used = {};
const fresh = (key, list) => { const u = used[key] || (used[key] = []); const ok = list.filter(x => !u.includes(x)); const x = pick(ok.length ? ok : list); u.push(x); if (u.length > list.length * 0.6) u.shift(); return x; };

// ---------- 설정 ----------
const QS = new URLSearchParams(location.search);
const rsP = v => { if (!v) return null; const [r, s] = v.split('.').map(Number); return { r: clamp(r | 0, 1, 8), s: clamp(s | 0, 0, 2) }; };
const C = { s: K.SCENES[QS.get('s')] ? QS.get('s') : 'death', role: QS.get('role') || '무인', sex: QS.get('sex') === 'f' ? 'f' : 'm', me: rsP(QS.get('me')) || { r: 3, s: 1 }, foe: rsP(QS.get('foe')), prep: (QS.get('prep') || '').split(',').filter(p => p && p !== '없음' && K.PREPS[p]), fast: QS.get('fast') === '1' };
if (!K.ROLES[C.role] || !K.ROLES[C.role].scenes.includes(C.s)) C.role = '무인';
seed = +QS.get('seed') || 0;
const SC = K.SCENES[C.s];

// ---------- 무인 ----------
// 무위 = 경지 배율 × 단계. 같은 무위라도 성미(style)가 다르다: 무공 묘리에서 강·쾌·환·유
const ww = (r, s) => K.MULT[r] * K.STAGE_MUL[s];
let nid = 0;
// 경지에 따라 무공을 어디까지 열었나: 초입은 절반을 조금 넘고, 경지가 오를수록 끝까지
const openTo = (art, r, s) => Math.max(1, Math.min(art.max, Math.round(art.max * clamp(0.18 + r * 0.1 + s * 0.04, 0.2, 1))));
function man(id, side, r, s) {
  if (id === 'sis') id = C.sex === 'f' ? 'sisM' : 'sisF';
  const c = K.CAST[id];
  const o = { id: ++nid, key: id, name: c.name, ep: c.ep || '', title: c.title, img: ROOT + K.IMG + c.img + '.webp', side, r, s, named: !!c.named, weapon: c.weapon, sex: c.sex, line: c.line || '' };
  o.ww = ww(r, s); o.forms = [];
  for (const [n] of c.arts) { const a = K.ARTS[n]; const top = openTo(a, r, s); for (const f of a.forms || []) if (f.at <= top) o.forms.push({ ...f, art: a.n, k: a.k, mv: a.role === '경신' }); }
  o.heart = c.heart ? K.ARTS[c.heart[0]] : null;
  const myCount = {}; for (const f of o.forms) myCount[f.my] = (myCount[f.my] || 0) + 1;
  o.style = Object.entries(myCount).sort((a, b) => b[1] - a[1])[0][0];
  o.wounds = { 머리: 0, 몸통: 0, 왼팔: 0, 오른팔: 0, 다리: 0 }; o.qi = 10; o.breath = 100; o.mom = 0; o.seen = {}; o.read = {}; o.fx = {}; o.down = false; o.grow = [];
  return o;
}
function crowd(kind, n, side, rTop) {
  const m = K.MOBS[kind]; const r = Math.min(m.realm, rTop || 8);
  return { id: ++nid, key: 'mob:' + kind, mob: true, name: m.name, img: ROOT + K.IMG + m.img[0] + '.webp', imgs: m.img.map(i => ROOT + K.IMG + i + '.webp'), side, r, s: m.stage, ww: ww(r, m.stage) * 0.8, n, n0: n, down: false };
}
const alive = f => f && !f.down && (!f.mob || f.n > 0);
const nameOf = f => f.mob ? f.name : f.name;

// ---------- 판 ----------
const G = { round: 0, phase: '대치', allies: [], foes: [], eng: null, s: 0, auto: !C.fast ? 1 : 3, policy: null, stop: null, over: false, log: [], dist: SC.distance || 0, goal: SC.goal || 0, war: null, cover: 0, target: null, joinSeen: {}, choice: null, hurtSeen: {}, focus: null };
const ROLE_POL = {
  무인: [['몰아친다', '기세가 오르면 쉬지 않고 공세와 절초를 잇는다'], ['살피며 싸운다', '상대의 수를 읽고 맞는 초식을 고른다'], ['버틴다', '수비 초식으로 받으며 내력을 아낀다'], ['동료를 지킨다', '동료 쪽으로 오는 칼을 대신 받는다']],
  병사: [['대열을 지킨다', '방패를 맞대고 자리를 지킨다'], ['함께 찌른다', '옆 동료와 같은 적을 노린다'], ['앞으로 나선다', '대열 앞으로 뛰쳐나간다'], ['살길을 찾는다', '틈이 보이면 뒤로 빠진다']],
  지휘관: [['추행진', '송곳처럼 한 점을 뚫는다. 빠르지만 잃는 것이 많다'], ['학익진', '날개를 펼쳐 감싼다. 적이 깊이 들어오면 강하다'], ['방원진', '둥글게 지킨다. 무너지지 않지만 밀어내지 못한다'], ['어린진', '비늘처럼 겹쳐 차례로 민다. 고르게 강하다']],
  군사: [['때를 기다린다', '바람과 땅이 맞을 때까지 계책을 아낀다'], ['먼저 친다', '준비가 되는 대로 계책을 쓴다'], ['아군을 살린다', '무너지는 곳에 계책을 쓴다'], ['적장을 노린다', '적의 우두머리를 겨냥한다']],
};
G.policy = ROLE_POL[C.role][C.role === '무인' ? 1 : C.role === '지휘관' ? 3 : 0][0];
const LEAD = () => C.role === '지휘관' || C.role === '군사';
function setup() {
  const me = C.me, fr = C.foe || { r: clamp(me.r + (SC.foeRel || 0), 1, 8), s: null };
  const heroId = C.sex === 'f' ? 'heroF' : 'heroM';
  const hr = C.role === '병사' ? Math.min(me.r, 2) : me.r;
  G.hero = man(heroId, 'ally', hr, C.role === '병사' ? Math.min(me.s, 1) : me.s);
  G.allies.push(G.hero);
  const mk = (id, side) => {
    if (id.startsWith('mob:')) { const [, k, n] = id.split(':'); return crowd(k, +n, side, side === 'foe' ? fr.r : me.r); }
    const c = K.CAST[id === 'sis' ? 'sisM' : id];
    if (side === 'foe') return man(id, side, c.named ? c.realm : fr.r, c.named ? c.stage : fr.s != null ? fr.s : c.stage);
    return man(id, side, c.named ? c.realm : (id === 'tang' ? Math.min(8, me.r + 1) : me.r), c.named ? c.stage : Math.max(0, me.s - 1));
  };
  for (const id of SC.ally) G.allies.push(mk(id, 'ally'));
  for (const id of SC.foe) G.foes.push(mk(id, 'foe'));
  if (C.role === '병사') G.allies.push(crowd('leaguer', 4, 'ally', 2));
  // 전장: 세력전, 그리고 난전을 부대로 치르는 지휘관·군사
  const army = SC.armies ? { ...SC.armies, duel: ['mengsang', 'ucheonak'], place: '고개 위' } : C.s === 'melee' && LEAD() ? { ally: { name: '장가촌 수비대', n: 60, morale: 60, q: 1.6 }, foe: { name: '흑웅채', n: 90, morale: 65, q: 1 }, duel: ['guard', 'chief'], place: '마을 한가운데' } : null;
  if (army) { G.armies = army; G.war = { a: army.ally.n, f: army.foe.n, a0: army.ally.n, f0: army.foe.n, am: army.ally.morale, fm: army.foe.morale, duel: 0, duelDone: null, ploy: {}, wind: 0, A: K.CAST[army.duel[0]], F: K.CAST[army.duel[1]], qa: army.ally.q || 1, qf: army.foe.q || 1.4, mode: '대치' }; }
  G.mk = mk;
}
// ---------- 판단(상대와 나의 수 고르기) ----------
const KIND = { 공: '공세', 변: '변초', 수: '수비', 살: '절초' };
// 그 자리에서 이 수가 얼마나 맞나(V1 F.chance의 상황 읽기를 형세 싸움으로): 기세·상대의 수·성미·숨·이미 보인 초식
function fit(f, me, foe, foeT, sNow) {
  let v = 0; const why = [];
  if (f.t === '공') { if (me.mom > 0) { v += 5; } if (foe.mom <= -2) { v += 6; why.push('open'); } if (foeT === '수') { v -= 14; why.push('guard'); } if (G.dist >= 2) v -= 20; }
  if (f.t === '변') { if (foe.style === '강') { v += 12; why.push('dull'); } if (foe.style === '환') { v -= 10; why.push('sly'); } if (foeT === '수') { v += 7; why.push('feint'); } }
  if (f.t === '수') { if (foeT === '공' || foeT === '살') { v += 14; why.push('press'); } if (foeT === '변') { v -= 9; why.push('fooled'); } }
  if (f.t === '살') { if (foe.breath < 35 || sNow >= 40) { v += 18; why.push('tired'); } else { v -= 16; why.push('rash'); } }
  const seen = foe.seen[f.n] || 0; if (seen) { v -= 9 * seen; why.push('seen'); }
  const read = me.read[foeT + ':' + (foe.lastF || '')]; if (read) v += 10;
  if (me.wounds.오른팔 >= 2 && /검|도|부|창|봉|편/.test(f.k)) v -= me.wounds.오른팔 >= 3 ? 30 : 10;
  if (f.q && me.r >= 5) { v += foe.r >= 5 ? 4 : 12; why.push('gang'); } else if (f.q && me.r === 4) { v += 5; why.push('sword'); }
  return { v, why };
}
function choose(me, foe, policy, foeHint) {
  const can = me.forms.filter(f => !f.mv && f.cost <= me.qi + 1e-9 && !(me.wounds.오른팔 >= 3 && /검|도|부|창|봉|편/.test(f.k)));
  if (!can.length) return { n: '기본기', t: '공', my: me.style, cost: 0, desc: '배운 대로 곧게 친다.', basic: 1, k: me.weapon };
  const sNow = me.side === 'ally' ? G.s : -G.s;
  let best = null, bv = -1e9;
  for (const f of can) {
    let v = fit(f, me, foe, foeHint, sNow).v + rnd() * 10;
    if (policy === '몰아친다') v += f.t === '공' ? 8 : f.t === '살' ? 6 : f.t === '수' ? -8 : 0;
    if (policy === '버틴다') v += f.t === '수' ? 12 : f.t === '살' ? -12 : 0, v -= f.cost * 4;
    if (policy === '살피며 싸운다') v -= f.cost * 2;
    v += (f.i || 0) * 0.6; // 높은 초식일수록 위력
    if (v > bv) { bv = v; best = f; }
  }
  return best;
}
// 상대는 지난 합에 내가 쓴 수를 보고 대응한다(상대의 「읽기」), 성미대로 기운다
function foeChoose(foe, me) {
  const hint = me.lastT || '공';
  const pol = foe.breath < 30 ? '버틴다' : foe.mom >= 2 ? '몰아친다' : foe.style === '강' ? '몰아친다' : '살피며 싸운다';
  return choose(foe, me, pol, rnd() < 0.55 ? hint : pick(['공', '변', '수']));
}

// ---------- 한 합(내 교전) ----------
const PARTS = [['몸통', 34], ['오른팔', 20], ['왼팔', 14], ['다리', 20], ['머리', 12]];
const SEVN = ['', '경상', '중상', '절단'];
function hurt(f, lvl, edged, lethal) {
  let x = rnd() * 100, part = '몸통'; for (const [p, w] of PARTS) { if ((x -= w) < 0) { part = p; break; } }
  const cur = f.wounds[part];
  let nv = Math.max(cur + (cur && lvl >= cur ? 1 : 0), lvl);
  if (/팔/.test(part) && nv >= 3 && !(edged && lethal)) nv = 2;
  if (!/팔/.test(part)) nv = Math.min(nv, 2);
  if (nv <= cur) return null;
  f.wounds[part] = nv;
  return { part, sev: nv };
}
const HURT_LINE = {
  1: { 몸통: '옆구리가 베였다', 오른팔: '오른팔이 찢겼다', 왼팔: '왼팔에 칼자국이 났다', 다리: '허벅지가 갈라졌다', 머리: '이마가 찢겨 피가 눈으로 흐른다' },
  2: { 몸통: '갈비뼈가 나갔다. 숨을 쉴 때마다 옆구리가 결린다', 오른팔: '오른팔 힘줄이 상했다. 병기 끝이 떨린다', 왼팔: '왼팔이 축 늘어졌다', 다리: '다리를 깊이 다쳐 발을 끈다', 머리: '머리를 맞아 눈앞이 하얗다' },
  3: { 오른팔: '오른팔이 어깨 아래에서 떨어져 나갔다', 왼팔: '왼팔이 떨어져 나갔다' },
};
const sevSum = f => Object.values(f.wounds).reduce((a, b) => a + b, 0);
const OK = {
  공: ['{a}의 {f}! {b}의 막는 손이 반 박자 늦었다. 그대로 들어가 꽂혔다.', '{a}의 {f}. 곧게 뻗은 수가 {b}의 팔을 밀어내고 어깨를 때렸다.', '{f} — {b}가 받으려 했지만 몸이 통째로 밀렸다.', '{a}가 {f}로 파고들었다. {b}의 발이 두 걸음 미끄러졌다.'],
  변: ['{f}. 허초에 {b}의 눈이 따라오는 순간 실초가 옆구리로 들어갔다.', '{a}가 위를 노리는 척 몸을 띄웠다가 아래로 떨어졌다. {f}. {b}는 엉뚱한 데를 막고 있었다.', '{f}. 같은 첫 수에서 끝이 둘로 갈렸다. {b}가 고른 쪽은 빈 쪽이었다.'],
  수: ['{f}. 들어오는 힘을 받아 흘리자 {b}의 자세가 무너졌다.', '{a}의 {f} — 받는 손이 그대로 되치는 손이 되었다.', '{f}. 반 자만 움직여 받았다. 빗나간 힘에 끌려 {b}의 등이 반쯤 열렸다.'],
  살: ['절초 {f}! 모든 기운을 실은 한 수가 {b}의 방어를 꿰뚫었다.', '절초 {f}. {b}가 막으려 든 병기째 몸이 뒤로 날아갔다.'],
};
const NG = {
  공: ['{a}의 {f}. {b}는 읽고 있었다. 반 걸음 비켜선 자리로 칼끝만 지나갔다.', '{f} — 들어가는 길을 {b}가 먼저 막았다. 손목이 저렸다.'],
  변: ['{f}의 허초가 먹히지 않았다. {b}는 눈 하나 깜빡이지 않았다.', '{a}가 허초를 내는 사이 {b}는 이미 실초가 올 자리에 와 있었다.'],
  수: ['{f}로 받으려 했지만 힘에 밀려 손목이 꺾였다.', '{a}의 {f}. 흘리려던 수가 생각보다 무거웠다. 가슴께가 비었다.'],
  살: ['절초 {f}가 허공을 갈랐다. 크게 열린 몸으로 {b}의 반격이 들어왔다.', '절초 {f}. 기운을 다 싣기 전에 {b}가 거리를 지웠다. 실리지 못한 기운이 손끝에서 흩어졌다.'],
};
const WHY = { press: '몰아치던 기세가 그대로 제게 돌아갔다.', dull: '우직한 수일수록 허초에 걸린다.', tired: '지친 몸은 그 한 수를 피하지 못했다.', open: '무너진 자세로는 받을 수 없었다.', feint: '단단히 막는 손일수록 허초에 끌려 나온다.', gang: '강기다. 막는 병기도 호신기도 소용이 없었다.', sword: '칼끝에서 뻗은 검기가 막는 병기를 갈랐다.', seen: '이미 보여 준 초식이었다. 상대가 그 끝을 기억하고 있었다.', sly: '허초를 쓰는 상대에게 허초는 잘 먹히지 않는다.', guard: '단단히 막는 상대에게 정면 공세는 닿기 전에 읽힌다.', rash: '때가 아닌 절초는 몸만 연다.', fooled: '허초에 수비가 끌려 나갔다.' };
const fill = (t, a, b, f) => t.replace(/\{a\}가/g, ga(a)).replace(/\{b\}가/g, ga(b)).replace(/\{b\}는/g, eun(b)).replace(/\{a\}/g, a).replace(/\{b\}/g, b).replace(/\{f\}가/g, qga(f)).replace(/\{f\}로/g, qro(f)).replace(/\{f\}/g, q(f));
// 내 교전 한 합: a(내 편)와 b(상대), 내가 고른 수 fa
function exchange(a, b, fa, extra = {}) {
  const lines = [], ev = [];
  const fb = foeChoose(b, a);
  b.lastF = fb.n; a.lastT = fa.t; b.lastT = fb.t; a.lastF = fa.n;
  const A = fit(fa, a, b, fb.t, G.s), B = fit(fb, b, a, fa.t, -G.s);
  const gap = 20 * Math.log2(a.ww / b.ww);
  let d = gap + 0.35 * clamp(A.v - B.v, -36, 36) + (rnd() - 0.5) * 80 - (extra.press || 0) + (extra.bonus || 0);
  if (a.burst) d += 40; if (b.burst) d -= 40;
  // 틈: 싸움은 가끔 한순간에 기운다. 약한 쪽에게도 온다
  if (rnd() < 0.12) { const sgn = rnd() < 0.5 ? 1 : -1; d += sgn * 45; }
  (G.dd || (G.dd = [])).push([gap, A.v - B.v, fa.t, fb.t]);
  if (b.fx.stun) { d += 18; b.fx.stun = 0; lines.push(`${eun(b.name)} 굳은 손발을 풀지 못했다.`); }
  // 내공·숨
  a.qi = Math.max(0, +(a.qi - (fa.cost || 0)).toFixed(1)); b.qi = Math.max(0, +(b.qi - (fb.cost || 0)).toFixed(1));
  const tire = t => ({ 공: 7, 변: 8, 수: 4, 살: 15 }[t] || 6);
  a.breath = Math.max(0, a.breath - tire(fa.t) * (a.r >= 6 ? 0.5 : 1) - (a.wounds.몸통 >= 2 ? 3 : 0)); b.breath = Math.max(0, b.breath - tire(fb.t) * (b.r >= 6 ? 0.5 : 1));
  if (a.breath < 15) d -= 12; if (b.breath < 15) d += 12;
  // 처음 쓰는 초식은 몸놀림을 그린다
  const desc = f => (f.desc || '').split('. ').slice(1, 2).join('');
  if (!a.seen['_' + fa.n] && !fa.basic) { a.seen['_' + fa.n] = 1; lines.push(`<span class="how">${q(fa.art || '')} ${(fa.title || fa.n).replace(/ .*/, '')} ${q(fa.n)} — ${desc(fa)}.</span>`); }
  const win = d > 0, mag = Math.abs(d);
  const [w, l, fw, fl, why] = win ? [a, b, fa, fb, A.why] : [b, a, fb, fa, B.why];
  // 크게 기운 합은 이긴 쪽의 수를, 아슬한 합은 진 쪽의 실수를 그린다
  if (mag >= 12) lines.push(fill(fresh('ok' + fw.t, OK[fw.t]), w.name, l.name, fw.n) + (mag > 22 && why.length && WHY[why[0]] ? ' ' + WHY[pick(why.filter(k => WHY[k]))] : ''));
  else lines.push(fill(fresh('ng' + fl.t, NG[fl.t]), l.name, w.name, fl.n));
  // 이미 보인 초식은 다음에 읽힌다
  b.seen[fa.n] = (b.seen[fa.n] || 0) + 1; a.seen[fb.n] = (a.seen[fb.n] || 0) + 1;
  // 간파: 같은 수에 두 번 당하면 그 수를 읽는다
  if (!win) { const key = fb.t + ':' + fb.n; a.hit = a.hit || {}; a.hit[key] = (a.hit[key] || 0) + 1; if (a.hit[key] === 2 && !a.read[key] && Object.keys(a.read).length < 2) { a.read[key] = 1; a.grow.push(`간파 ${q(fb.n)}`); ev.push('read'); lines.push(`<b class="grow">간파</b> ${eun(a.name)} ${q(fb.n)}의 길을 읽었다. 같은 수는 다시 통하지 않는다.`); } }
  // 형세
  const push = clamp(d * 0.95, -60, 60); G.s = clamp(G.s + push, -100, 100);
  w.mom = clamp(w.mom + 1, -3, 3); l.mom = clamp(l.mom - 1, -3, 3);
  // 효과(초식의 fx)
  if (win && fw.fx) { const fx = fw.fx; if (fx === 'bleed') { l.fx.bleed = 3; lines.push(`${l.name}의 상처에서 피가 멎지 않는다.`); } if (fx === 'stun' && rnd() < 0.4) { l.fx.stun = 1; lines.push(`혈이 짚혔다. ${eun(l.name)} 손발이 굳었다.`); } if (fx === 'awe') { l.mom = clamp(l.mom - 1, -3, 3); lines.push(`${eun(l.name)} 기세에 눌려 한 걸음 물러섰다.`); } if (fx === 'poison' || (w === G.hero && C.prep.includes('독'))) { if (l.r >= 6) lines.push(`독이 스몄지만 ${eun(l.name)} 만독불침이다.`); else if (!l.fx.poison) { l.fx.poison = 1; lines.push(`칼에 묻은 독이 ${l.name}의 상처로 스몄다.`); } } if (fx === 'drain') { const x = Math.min(l.qi, 0.6); l.qi -= x; w.qi = Math.min(10, w.qi + x); } }
  // 상처: 크게 밀린 쪽이 다친다. 경지가 높은 손은 더 깊이 벤다
  const edged = /검|도|부/.test(fw.k || w.weapon || '');
  const deep = mag * (w.ww >= l.ww ? Math.sqrt(w.ww / l.ww) : 1);
  if (deep > 30 && !l.mob) { const h = hurt(l, deep > 52 ? 2 : 1, edged, SC.lethal && deep > 62); if (h) { lines.push(`<b class="hurt">${l.name} — ${HURT_LINE[h.sev][h.part]}.</b>`); ev.push({ hurt: l, ...h }); } }
  return { lines, ev, win, d, fb };
}
// 합이 끝날 때의 출혈·독
function bleedTick(f, lines) {
  if (!alive(f) || f.mob) return;
  if (f.fx.bleed) { f.fx.bleed--; f.breath = Math.max(0, f.breath - 6); if (f === G.hero) G.s -= 4; else G.s += 4; lines.push(`${eun(f.name)} 피를 흘린다.`); }
  if (f.fx.poison) { f.breath = Math.max(0, f.breath - 6); if (f === G.hero) G.s -= 3; else if (f === G.eng) G.s += 3; f.poisonT = (f.poisonT || 0) + 1; if (f.poisonT % 2) lines.push(`독기가 ${f.name}의 맥을 타고 돈다.`); if (f.poisonT >= 7 && f.breath < 20 && !f.mob && f.wounds.몸통 < 2) { f.wounds.몸통 = 2; lines.push(`<b class="hurt">${f.name}의 입가에 검은 피가 맺혔다. 독이 심맥에 닿았다.</b>`); } }
}

// ---------- 둘레(내 교전 밖의 싸움) ----------
// 동료와 남은 적은 맞붙어 서로를 깎는다. 남는 적은 내 등 뒤로 와서 협공한다
function aroundTick(lines) {
  const A = G.allies.filter(x => alive(x) && x !== G.hero), F = G.foes.filter(x => alive(x) && x !== G.eng);
  const pairs = [];
  const fq = F.slice();
  const free = [];
  for (const a of A) { const f = fq.shift(); if (f) pairs.push([a, f]); else free.push(a); }
  let press = 0;
  // 남는 동료는 내 상대를 함께 친다(협공)
  G.help = 0;
  if (G.eng && free.length) { for (const a of free) G.help += (a.mob ? Math.min(a.n, 4) * 1.5 : 7) * Math.sqrt(a.ww / G.eng.ww); if (G.help > 3) G.helpLine = `${free.map(a => a.name).join('·')}${free.length > 1 || lastCode(free[0].name) > 0 ? '이' : '가'} 옆에서 ${G.eng.name}의 빈틈을 함께 친다.`; }
  for (const f of fq) press += f.mob ? Math.min(f.n, 4) * 3 * Math.sqrt(f.ww / G.hero.ww) : 12 * Math.sqrt(f.ww / G.hero.ww);
  if (G.policy === '동료를 지킨다') press *= 1.3;
  const notes = [];
  for (const [a, f] of pairs) {
    const ra = (a.mob ? Math.min(a.n, 6) * 0.4 : 1) * a.ww, rf = (f.mob ? Math.min(f.n, 6) * 0.4 : 1) * f.ww;
    const p = ra / (ra + rf) + (G.policy === '동료를 지킨다' ? 0.08 : 0);
    const hitF = rnd() < p;
    const [w, l] = hitF ? [a, f] : [f, a];
    if (l.mob) { const k = Math.max(1, Math.round((w.mob ? Math.min(w.n, 6) * 0.25 : 1) * Math.sqrt(w.ww / l.ww) * (0.6 + rnd()))); l.n = Math.max(0, l.n - k); notes.push(`${eun(w.name)} ${l.name} ${eul(say_n(k))} 쓰러뜨렸다`); if (l.n <= 0) l.down = true; }
    else { l.hp = (l.hp == null ? 100 : l.hp) - (w.mob ? Math.min(w.n, 4) * 6 : 22) * Math.sqrt(w.ww / l.ww) * (0.6 + rnd() * 0.8); if (l.hp <= 0) { l.down = true; notes.push(`<b>${ga(l.name)} 쓰러졌다</b>`); } else if (l.hp < 35 && !l.cried) { l.cried = 1; notes.push(`${ga(l.name)} 피투성이가 되어 밀린다`); if (l.side === 'ally') G.stopAsk = G.stopAsk || { k: 'ally', who: l }; } }
  }
  if (notes.length) lines.push(`<span class="around">둘레 — ${notes.join(' · ')}.</span>`);
  if (press > 0 && G.eng) lines.push(`<span class="around">${fresh('press', ['남은 적이 등 뒤로 돈다.', '옆에서 칼날이 번뜩인다. 둘을 함께 막아야 한다.', '에워싸는 원이 좁혀 온다.', '등 뒤의 발소리가 가깝다.'])}</span>`);
  return press;
}

// ---------- 무리를 베어 나간다 ----------
function cleave(a, m, lines) {
  const ratio = a.ww / m.ww, f = choose(a, { style: '강', seen: {}, breath: 50, mom: 0 }, G.policy, '공');
  const area = /천망|천라|횡소|회선|분광|만천|폭우|천군/.test(f.n) || f.t === '살' ? 2.2 : 1;
  a.qi = Math.max(0, +(a.qi - (f.cost || 0) * 0.6).toFixed(1)); a.breath = Math.max(0, a.breath - 5 * (a.r >= 6 ? 0.4 : 1));
  let k = Math.round(clamp(Math.pow(ratio, 0.9) * 0.55 * area * (0.6 + rnd() * 0.8), 0, 12)); if (ratio > 1.4 && k < 1) k = 1;
  k = Math.min(k, m.n); m.n -= k; if (m.n <= 0) m.down = true;
  const back = Math.min(m.n, 4) * 5 * Math.pow(m.ww / a.ww, 1.1) * (0.5 + rnd());
  lines.push(k ? `${q(f.n)} — ${ga(a.name)} ${m.name} 사이를 베고 지나갔다. ${ga(say_n(k))}${k > 2 ? ' 한꺼번에' : ''} 쓰러졌다.` : `${q(f.n)}. ${m.name}의 칼날이 겹겹이 막아섰다. 뚫지 못했다.`);
  if (back > 15) { const h = hurt(a, back > 28 ? 2 : 1, true, SC.lethal); if (h) lines.push(`<b class="hurt">${a.name} — ${HURT_LINE[h.sev][h.part]}.</b>`); }
  return back;
}

// ---------- 전장 ----------
// 적의 움직임과 진형의 맞음: 돌격은 둥글게 받고, 포위는 뚫고, 머뭇거림은 찌른다
const MODE = { 돌격: { 방원진: 1.3, 학익진: 1.12, 어린진: 1, 추행진: 0.8, line: '적이 함성을 지르며 돌격해 온다' }, 포위: { 추행진: 1.25, 어린진: 1.12, 방원진: 0.92, 학익진: 0.82, line: '적이 좌우로 날개를 펴 감싸 온다' }, 대치: { 추행진: 1.25, 어린진: 1.08, 학익진: 1, 방원진: 0.82, line: '적이 진을 굳히고 머뭇거린다' } };
const FORM = { 추행진: { atk: 1.3, def: 0.75 }, 학익진: { atk: 1.0, def: 1.0, deep: 1 }, 방원진: { atk: 0.7, def: 1.35 }, 어린진: { atk: 1, def: 1 } };
function warTick(lines, mods = {}) {
  const w = G.war; if (!w) return;
  const fm = C.role === '지휘관' ? FORM[G.policy] || FORM.어린진 : { atk: 1, def: 1 };
  const fit2 = C.role === '지휘관' ? MODE[w.mode][G.policy] || 1 : 1;
  const pa = w.a * w.qa * (0.6 + w.am / 100) * fm.atk * fit2 * (mods.a || 1), pf = w.f * w.qf * (0.6 + w.fm / 100) * (mods.f || 1);
  if (fit2 >= 1.2 && rnd() < 0.5) lines.push(`<span class="war">${G.policy}이 ${w.mode}해 오는 적을 맞받았다. 적의 앞줄이 무너진다.</span>`); else if (fit2 < 0.85 && rnd() < 0.5) lines.push(`<span class="war">${G.policy}이 적의 ${w.mode}에 맞지 않는다. 우리 쪽이 밀린다.</span>`);
  let la = Math.round(pf * (0.022 + rnd() * 0.02) / fm.def), lf = Math.round(pa * (0.022 + rnd() * 0.02));
  if (fm.deep && G.round >= 5) lf = Math.round(lf * 1.3);
  w.a = Math.max(0, w.a - la); w.f = Math.max(0, w.f - lf);
  w.am = clamp(w.am + (lf > la ? 2 : -2) + (mods.am || 0), 0, 100); w.fm = clamp(w.fm + (la > lf ? 2 : -2) + (mods.fm || 0), 0, 100);
  if (!w.duelDone) {
    w.duel = clamp(w.duel + (rnd() - 0.5) * 0.36 + (mods.duel || 0), -1, 1);
    if (Math.abs(w.duel) >= 0.86) { w.duelDone = w.duel > 0 ? 'a' : 'f'; const P = G.armies.place, A = w.A.name, F = w.F.name; if (w.duelDone === 'a') { w.fm = clamp(w.fm - 30, 0, 100); w.am = clamp(w.am + 15, 0, 100); lines.push(`<b class="war">${P} — ${A}의 ${w.A.weapon}이 ${F}의 어깨를 꿰뚫었다. ${G.armies.foe.name} 쪽이 술렁인다.</b>`); } else { w.am = clamp(w.am - 30, 0, 100); w.fm = clamp(w.fm + 15, 0, 100); lines.push(`<b class="war">${P} — ${F}의 일격에 ${ga(A)} 피를 토하며 물러났다. ${G.armies.ally.name}의 깃발이 흔들린다.</b>`); } G.stopAsk = G.stopAsk || { k: 'duel' }; }
    else if (G.round % 3 === 0) lines.push(`<span class="war">${G.armies.place} 고수의 싸움 — ${w.duel > 0.3 ? `${ga(w.A.name)} ${eul(w.F.name)} 밀어낸다` : w.duel < -0.3 ? `${ga(w.F.name)} ${eul(w.A.name)} 짓누른다` : '아직 어느 쪽으로도 기울지 않았다'}.</span>`);
  }
  lines.push(`<span class="war">전장 — ${G.armies.ally.name} ${say_n(w.a)}, ${G.armies.foe.name} ${say_n(w.f)}. ${warWord()}.</span>`);
}
const warPow = () => { const w = G.war; return (w.a * w.qa * (0.6 + w.am / 100)) / Math.max(1, w.f * w.qf * (0.6 + w.fm / 100)); };
const warWord = () => { const r = warPow(), a = G.armies.ally.name; return r > 1.5 ? `${ga(a)} 크게 밀어붙인다` : r > 1.12 ? `${ga(a)} 조금씩 민다` : r > 0.88 ? '전선이 팽팽하다' : r > 0.6 ? `${ga(a)} 밀린다` : `${a}의 전선이 무너진다`; };
const warEnd = () => { const w = G.war; return w.fm <= 8 || w.f <= w.f0 * 0.35 ? 'a' : w.am <= 8 || w.a <= w.a0 * 0.35 ? 'f' : null; };

// ---------- 화면 ----------
function bodySVG(f) {
  const c = v => ['#d9cdb5', '#e0a85a', '#b8412c', '#5a1d14'][v || 0];
  const w = f.wounds;
  return `<svg viewBox="0 0 60 120" class="body" aria-label="몸 상태"><circle cx="30" cy="13" r="10" fill="${c(w.머리)}"/><rect x="18" y="26" width="24" height="40" rx="7" fill="${c(w.몸통)}"/><rect x="5" y="28" width="10" height="38" rx="5" fill="${c(w.오른팔)}" ${w.오른팔 >= 3 ? 'opacity=".25" stroke="#5a1d14" stroke-dasharray="3 2"' : ''}/><rect x="45" y="28" width="10" height="38" rx="5" fill="${c(w.왼팔)}" ${w.왼팔 >= 3 ? 'opacity=".25" stroke="#5a1d14" stroke-dasharray="3 2"' : ''}/><rect x="19" y="68" width="10" height="46" rx="5" fill="${c(w.다리)}"/><rect x="31" y="68" width="10" height="46" rx="5" fill="${c(w.다리)}"/></svg>`;
}
const qiWord = q => q >= 8.5 ? '단전이 가득하다' : q >= 6 ? '넉넉하다' : q >= 3.5 ? '절반쯤 남았다' : q >= 1 ? '바닥이 보인다' : '말랐다';
const costWord = c => c < 0.5 ? '가볍다' : c < 0.9 ? '보통이다' : c < 2 ? '크게 든다' : '모두 쏟는다';
const breathWord = b => b > 75 ? '숨이 고르다' : b > 50 ? '숨이 조금 가쁘다' : b > 25 ? '숨이 턱에 찬다' : '탈진 직전';
function drawMe() {
  const h = G.hero;
  const wl = Object.entries(h.wounds).filter(([, v]) => v).map(([p, v]) => `<li class="s${v}">${p} ${SEVN[v]}</li>`).join('') || '<li class="s0">다친 데 없음</li>';
  $('#me').innerHTML = `<div class="face"><img src="${h.img}" alt=""></div><div class="who"><b>${h.name}</b><span>${h.title}${C.role !== '무인' ? ` · ${C.role}` : ''}</span><em>${K.REALMS[h.r]} ${K.STAGES[h.s]}</em></div>
  <div class="vit">${bodySVG(h)}<div><ul class="wl">${wl}</ul><div class="qi"><span>내공</span><b>${qiWord(h.qi)}</b></div><div class="br">${breathWord(h.breath)}${h.burst ? ' · <b>회광반조</b>' : ''}</div>${h.grow.length ? `<div class="gr">${h.grow.slice(-3).join(' · ')}</div>` : ''}</div></div>`;
}
function drawPolicy() {
  const box = $('#policy'); box.innerHTML = '';
  for (const [n, line] of ROLE_POL[C.role]) { const b = document.createElement('button'); b.className = 'pbtn' + (G.policy === n ? ' on' : ''); b.innerHTML = `<b>${n}</b><small>${line}</small>`; b.onclick = () => { G.policy = n; drawPolicy(); note(`방침을 바꿨다 — ${n}.`); }; box.appendChild(b); }
}
const SPEEDS = [['멈춤', 0], ['1배', 1], ['3배', 3], ['10배', 10]];
function drawSpeed() {
  const box = $('#speed'); box.innerHTML = '';
  for (const [n, v] of SPEEDS) { const b = document.createElement('button'); b.textContent = n; b.className = G.auto === v ? 'on' : ''; b.dataset.v = v; b.onclick = () => { G.auto = v; drawSpeed(); if (v && !G.stop && !G.over) loop(); else if (!v && !G.stop) offerManual(); }; box.appendChild(b); }
}
function drawScene() {
  const cast = $('#cast'); cast.innerHTML = '';
  const show = [];
  show.push([G.hero, 'L0']);
  const al = G.allies.filter(x => x !== G.hero && alive(x)).slice(0, 1); al.forEach(x => show.push([x, 'L1']));
  if (G.eng) show.push([G.eng, 'R0']);
  const fs = G.foes.filter(x => alive(x) && x !== G.eng).sort((a, b) => (b === G.focus) - (a === G.focus)).slice(0, G.eng ? 1 : 2); fs.forEach((x, i) => show.push([x, G.eng ? 'R1' : 'R' + i]));
  for (const [f, pos] of show) {
    const d = document.createElement('div'); d.className = `fig ${pos}${alive(f) ? '' : ' down'}${f.mob ? ' mob' : ''}`;
    d.innerHTML = f.mob ? `${f.imgs.slice(0, 3).map((s, i) => `<img src="${s}" alt="" class="m${i}">`).join('')}<span class="tag">${f.name} ${say_n(f.n)}</span>` : `<img src="${f.img}" alt="${f.name}"><span class="tag">${f.ep ? `<em>${f.ep}</em>` : ''}${f.name}<small>${K.REALMS[f.r]} ${K.STAGES[f.s]}</small></span>`;
    cast.appendChild(d);
  }
  $('#phase').textContent = G.phase; $('#round').textContent = G.round ? `${ORD[G.round] || G.round + '째'} 합` : '';
  // 형세 밧줄
  const x = (G.s + 100) / 200;
  const label = G.eng ? (G.s > 60 ? '거의 잡았다' : G.s > 25 ? '내가 민다' : G.s > -25 ? '팽팽하다' : G.s > -60 ? '밀린다' : '벼랑 끝') : G.goal ? distWord() : G.war ? warWord() : '';
  $('#rope').innerHTML = G.eng || G.goal || G.war ? `<span class="l">${G.hero.name}</span><div class="line"><i class="knot" style="left:${(G.goal && !G.eng ? G.dist / G.goal : G.war && !G.eng ? clamp(warPow() / 2, 0, 1) : x) * 100}%"></i></div><span class="r">${G.eng ? G.eng.name : G.goal ? '나루' : G.armies.foe.name}</span><b>${label}</b>` : '';
  drawMe();
  if (G.war) { const w = G.war; $('#warbox').hidden = false; $('#warbox').innerHTML = `<h3>전황</h3><div class="wl2"><span>${G.armies.ally.name}</span><b>${say_n(w.a)}</b><small>사기 ${mw(w.am)}</small></div><div class="wl2 f"><span>${G.armies.foe.name}</span><b>${say_n(w.f)}</b><small>사기 ${mw(w.fm)}</small></div><div class="duel"><img src="${ROOT + K.IMG + w.A.img}.webp" alt=""><i style="--x:${((w.duel + 1) / 2 * 100).toFixed(0)}%"></i><img src="${ROOT + K.IMG + w.F.img}.webp" alt=""></div><small class="dl">${w.A.ep ? w.A.ep + ' ' : ''}${w.A.name} · ${w.F.ep ? w.F.ep + ' ' : ''}${w.F.name}${w.duelDone ? ` — ${ga(w.duelDone === 'a' ? w.A.name : w.F.name)} 이겼다` : ''}</small>`; }
}
const mw = m => m >= 75 ? '드높음' : m >= 50 ? '굳건' : m >= 30 ? '흔들림' : '무너짐';
const distWord = () => G.dist >= G.goal ? '나루에 닿았다' : G.dist <= 0 ? '등 뒤에 붙었다' : G.dist === 1 ? '한 걸음 뒤' : G.dist >= G.goal - 1 ? '나루가 보인다' : '거리를 벌리는 중';
let stanza = null;
function newStanza(head) { stanza = document.createElement('div'); stanza.className = 'st'; if (head) stanza.innerHTML = `<h4>${head}</h4>`; $('#log').appendChild(stanza); }
function write(t, cls) { if (!stanza) newStanza(); const p = document.createElement('p'); if (cls) p.className = cls; p.innerHTML = t; stanza.appendChild(p); const L = $('#log'); L.scrollTop = L.scrollHeight; while (L.children.length > 40) L.removeChild(L.firstChild); }
function note(t) { write(t, 'note'); }
function banner(t) { const b = $('#banner'); b.innerHTML = t; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }

// ---------- 묻기(멈춤) ----------
function ask(prompt, opts) {
  G.stop = { prompt, opts };
  const box = $('#ask'); box.innerHTML = `<p class="q">${prompt}</p>`;
  const row = document.createElement('div'); row.className = 'opts';
  opts.slice(0, 4).forEach((o, i) => { const b = document.createElement('button'); b.className = 'opt' + (o.hot ? ' hot' : ''); b.innerHTML = `<b>${o.t}</b>${o.sub ? `<small>${o.sub}</small>` : ''}`; b.dataset.k = i + 1; b.onclick = () => { if (!G.stop) return; G.stop = null; box.innerHTML = ''; o.go(); }; row.appendChild(b); });
  box.appendChild(row); box.classList.add('on');
}
document.addEventListener('keydown', e => { if (G.stop && /^[1-4]$/.test(e.key)) { const b = document.querySelector(`#ask .opt[data-k="${e.key}"]`); b && b.click(); } if (e.key === ' ' && !G.stop) { e.preventDefault(); G.auto = G.auto ? 0 : 1; drawSpeed(); if (G.auto) loop(); else offerManual(); } });
// 멈춤 속도에서는 한 합마다 네 갈래를 고른다
function offerManual() {
  if (G.over || G.stop || G.busy) return;
  if (C.role === '지휘관' || C.role === '군사' || (C.role === '병사')) return ask(roleQ(), roleOpts());
  if (G.goal && !G.eng) return ask('어떻게 달아날까?', chaseOpts());
  if (!G.eng && G.focus && G.focus.mob) return ask(`${G.focus.name} ${say_n(G.focus.n)}이 앞을 막는다.`, mobOpts());
  const h = G.hero, foe = G.eng; if (!foe) return;
  const can = h.forms.filter(f => !f.mv && f.cost <= h.qi + 1e-9);
  const by = t => can.filter(f => f.t === t).sort((a, b) => b.i - a.i)[0];
  const opts = [];
  for (const t of ['공', '변', '수', '살']) { const f = by(t); if (f) { const hint = fit(f, h, foe, h.lastSeenT || '공', G.s); opts.push({ t: `${qro(f.n)} ${({ 공: '파고든다', 변: '속인다', 수: '받아 흘린다', 살: '끝을 본다' })[t]}`, sub: `${KIND[t]} · ${f.word || (f.desc || '').split('. ')[1] || ''}${f.cost >= 0.9 ? ` · 내공이 ${costWord(f.cost)}` : ''}${hint.why.includes('seen') ? ' · 이미 보여 준 수' : ''}`, hot: t === '살' && (foe.breath < 35 || G.s >= 40), go: () => step({ form: f }) }); } }
  if (opts.length < 4 && SC.lethal && h.wounds && sevSum(h) >= 3 && !h.spent) opts.push({ t: '목숨을 건다', sub: '회광반조. 세 합 동안 경지를 넘어선다. 끝나면 무너진다', go: () => { burst(h); step({}); } });
  if (opts.length < 4) opts.push({ t: C.s === 'spar' ? '검을 거두고 패배를 인정한다' : '틈을 보아 물러난다', sub: '', go: () => flee() });
  ask(`${foe.name}의 ${foe.lastF ? `${q(foe.lastF)} 뒤` : '첫 수'}. ${foeTell(foe)}`, opts);
}
function foeTell(f) { const t = f.lastT; return t === '공' ? '정면으로 밀고 들어오는 손이다.' : t === '변' ? '허초가 섞인 손이다.' : t === '수' ? '단단히 막고 틈을 노린다.' : t === '살' ? '모든 것을 실은 절초를 썼다. 몸이 열려 있다.' : `${f.style === '강' ? '무거운 칼을 쓰는 자다.' : f.style === '쾌' ? '빠른 손을 쓰는 자다.' : f.style === '환' ? '허초가 많은 자다.' : '흘려 받는 자다.'}`; }
function chaseOpts() {
  const h = G.hero, mv = h.forms.filter(f => f.mv).sort((a, b) => b.i - a.i)[0];
  return [
    { t: mv ? `${qro(mv.n)} 내달린다` : '전력으로 내달린다', sub: '거리를 벌린다. 숨이 찬다', go: () => step({ run: 1 }) },
    { t: '숲길을 꺾어 흔적을 지운다', sub: '느리지만 쫓는 눈을 속인다', go: () => step({ run: 2 }) },
    { t: '돌아서서 맞선다', sub: '혈영대주와 칼을 섞는다', go: () => { engage(G.foes.find(f => !f.mob && alive(f))); step({}); } },
    { t: '연막을 터뜨린다', sub: G.smoke ? '이미 썼다' : '단 한 번. 두 걸음을 번다', go: () => step({ run: G.smoke ? 1 : 3 }) },
  ];
}
function mobOpts() {
  const lead = G.foes.find(f => !f.mob && alive(f));
  const o = [{ t: '졸개부터 베어 낸다', sub: '휩쓰는 초식으로 머릿수를 줄인다', go: () => step({ cleave: 1 }) }];
  if (lead) o.push({ t: `곧장 ${ga(lead.name)} 있는 데로 뚫고 간다`, sub: '우두머리를 꺾으면 무리가 흩어진다. 등이 비는 것을 각오한다', go: () => { engage(lead); step({}); } });
  const ally = G.allies.find(a => a !== G.hero && alive(a) && !a.mob);
  if (ally) o.push({ t: `${wa(ally.name)} 등을 맞댄다`, sub: '협공을 막고 함께 버틴다', go: () => { G.policy = '동료를 지킨다'; drawPolicy(); step({ cleave: 1, back: 1 }); } });
  if (C.s === 'melee') o.push({ t: '마을 사람들을 뒤로 빼낸다', sub: '싸움은 늦어지지만 사람을 살린다', go: () => { G.saved = (G.saved || 0) + 1; step({ cleave: 0.5 }); } });
  return o;
}
function roleQ() { const m = G.war ? MODE[G.war.mode].line + '. ' : ''; return m + (C.role === '지휘관' ? '부대에 무엇을 명할까?' : C.role === '군사' ? '어떤 계책을 쓸까?' : '대열 속에서 어떻게 할까?'); }
function roleOpts() {
  if (C.role === '지휘관') return [
    { t: '진형을 바꾼다', sub: `지금 ${G.policy}`, go: () => ask(`${MODE[G.war.mode].line}. 어떤 진으로 맞설까?`, ROLE_POL.지휘관.map(([n, line]) => ({ t: n, sub: line, go: () => { G.policy = n; drawPolicy(); note(`북이 세 번 울렸다. 깃발이 ${n}으로 바뀐다.`); step({}); } }))) },
    { t: '예비대를 투입한다', sub: G.reserve ? '이미 투입했다' : '단 한 번. 아껴 둔 정예', go: () => { if (!G.reserve) { G.reserve = 1; G.war.a += Math.round(G.war.a0 * 0.14); G.war.am = clamp(G.war.am + 6, 0, 100); note('아껴 둔 예비대가 함성과 함께 전열에 섰다.'); } step({}); } },
    { t: '북을 울려 사기를 올린다', sub: '사기를 올린다. 자주 치면 무뎌진다', go: () => { const k = G.drum && G.round - G.drum < 3 ? 2 : 8; G.drum = G.round; G.war.am = clamp(G.war.am + k, 0, 100); note(k > 2 ? '북이 울리고 깃발이 올랐다. 함성이 높아진다.' : '북을 너무 자주 쳤다. 병사들이 지쳐 있다.'); step({}); } },
    { t: '고수의 싸움에 사람을 보낸다', sub: `${eul(G.war.A.name)} 돕지만 전열이 얇아진다`, go: () => { G.war.a -= Math.round(G.war.a0 / 60); step({ duel: 0.22 }); } },
  ];
  if (C.role === '군사') { const P = K.PLOYS; const ready = n => G.war.ploy[n] == null; return [
    { t: `「화공」 ${G.war.wind ? '— 바람이 등 뒤로 분다' : '— 바람이 맞지 않는다'}`, sub: ready('화공') ? P[0].line : '이미 썼다', go: () => step({ ploy: '화공' }) },
    { t: '「매복」을 깨운다', sub: ready('매복') ? P[1].line + ' 돌격해 오는 적에게 가장 아프다' : '이미 썼다', go: () => step({ ploy: '매복' }) },
    { t: '「이간」의 서찰을 흘린다', sub: ready('이간') ? P[2].line + ' 머뭇거리는 적에게 잘 먹힌다' : '이미 썼다', go: () => step({ ploy: '이간' }) },
    { t: '기다리며 적을 읽는다', sub: '계책을 아끼고 다음 때를 본다', go: () => step({ ploy: null }) },
  ]; }
  return ROLE_POL.병사.map(([n, line]) => ({ t: n, sub: line, go: () => { G.policy = n; drawPolicy(); step({}); } }));
}

// ---------- 한 걸음 ----------
function engage(f) { if (!f || !alive(f)) return; if (G.eng !== f) { G.eng = f; G.s = 0; G.phase = '대치'; G.engRound = 0; newStanza(`${f.ep ? `「${f.ep}」 ` : ''}${f.name}와 마주 서다`); write(fresh('face', [`${eun(f.name)} 자세를 낮추고 ${G.hero.name}의 발끝을 본다.`, `${wa(f.name)} 사이에 세 걸음. 바람 소리만 남았다.`, `둘레의 소리가 멀어진다. ${f.name}의 숨소리만 들린다.`])); if (f.line) write(`${f.name} — ${f.line}`, 'line'); } }
function burst(h) { h.burst = 3; h.spent = 1; h.qi = 10; h.breath = 100; h.grow.push('회광반조'); write(`<b class="hurt">${ga(h.name)} 목숨을 걸었다. 회광반조 — 꺼져 가던 기운이 마지막으로 타오른다.</b>`); banner('회광반조'); }
function flee() {
  if (C.s === 'spar') { write(`${ga(G.hero.name)} 검을 거두고 포권했다. 「졌소.」`); return end(false, '패배 인정'); }
  const sp = G.hero.ww * (1 - 0.2 * G.hero.wounds.다리), f = Math.max(...G.foes.filter(alive).map(x => x.ww));
  if (sp * (0.6 + rnd() * 0.8) > f * 0.8) { write(`${eun(G.hero.name)} 틈을 보아 싸움판을 빠져나갔다.`); return end(false, '도주'); }
  write('빠져나갈 틈이 없다. 길이 막혔다.'); G.s -= 15; after();
}
let busy = false;
async function step(act) {
  if (G.over || busy) return; busy = true; G.busy = true;
  G.round++; const L = [];
  newStanza(`${ORD[G.round] || G.round + '째'} 합`);
  const h = G.hero;
  // 준비: 지형
  if (G.round === 1 && C.prep.includes('지형') && C.role === '무인') L.push('미리 살펴 둔 땅이다. 상대가 디딜 곳을 고르는 사이 나는 이미 자리를 잡았다.');
  let press = LEAD() ? 0 : aroundTick(L);
  if (act.back) press *= 0.5;
  // 역할별
  if (C.role === '지휘관' || C.role === '군사') {
    roleTick(act, L);
  } else if (G.goal && !G.eng) {
    chaseTick(act, L);
  } else if (G.eng && alive(G.eng)) {
    const f = act.form || choose(h, G.eng, G.policy, G.eng.lastT || '공');
    G.engRound = (G.engRound || 0) + 1;
    const bonus = (G.help || 0) + (G.round === 1 && C.prep.includes('암습') ? 45 : 0) + (G.round <= 3 && C.prep.includes('지형') ? 8 : 0) + (C.role === '병사' && G.policy === '함께 찌른다' ? 10 : 0);
    if (G.helpLine) { if (G.round % 2) L.push(`<span class="around">${G.helpLine}</span>`); G.helpLine = ''; }
    if (bonus >= 45) L.push(`숨어 있던 칼이었다. ${eun(G.eng.name)} 돌아볼 틈도 없었다.`);
    const r = exchange(h, G.eng, f, { press: press * (C.role === '병사' && G.policy === '대열을 지킨다' ? 0.4 : 1), bonus });
    L.push(...r.lines);
    if (bonus >= 45 && !G.eng.mob) { const x = hurt(G.eng, 2, true, SC.lethal); x && L.push(`<b class="hurt">${G.eng.name} — ${HURT_LINE[x.sev][x.part]}.</b>`); }
    if (press > 8 && rnd() < press / 60) { const x = hurt(h, press > 30 ? 2 : 1, true, SC.lethal); if (x) L.push(`<b class="hurt">등 뒤에서 칼이 들어왔다. ${h.name} — ${HURT_LINE[x.sev][x.part]}.</b>`); }
    // 단계: 대치 → 교전 → 전환 → 결착
    const ph = G.engRound <= 1 ? '대치' : Math.abs(G.s) >= 70 ? '결착' : (G.prevS != null && Math.sign(G.prevS) !== Math.sign(G.s) && Math.abs(G.s - G.prevS) > 25) ? '전환' : '교전';
    if (ph !== G.phase) { G.phase = ph; if (ph === '전환') L.push(`<span class="phase-l">형세가 뒤집혔다.</span>`); if (ph === '결착') L.push(`<span class="phase-l">${G.s > 0 ? '끝이 보인다.' : '벼랑 끝이다.'}</span>`); }
    G.prevS = G.s;
  } else if (G.focus && alive(G.focus) && G.focus.mob) {
    const back = cleave(h, G.focus, L) * (act.back ? 0.5 : 1) * (act.cleave === 0.5 ? 1.3 : 1);
    if (back > 0) G.hurtBack = back;
  }
  for (const f of G.allies.concat(G.foes)) bleedTick(f, L);
  if (h.burst) { h.burst--; if (!h.burst) { L.push(`<b class="hurt">회광반조가 꺼졌다. ${eun(h.name)} 무릎이 꺾였다. 단전이 텅 비었다.</b>`); h.qi = 0; h.breath = 5; G.s = Math.min(G.s, -40); } }
  if (G.war) warTick(L, { duel: act.duel || 0 });
  // 결착
  if (G.eng && alive(G.eng)) {
    if (G.s >= 100 || sevSum(G.eng) >= 7 || G.eng.wounds.몸통 >= 2 && G.s >= 70) settle(true, L);
    else if (G.s <= -100 || sevSum(h) >= 7) settle(false, L);
  }
  if (sevSum(h) >= 8) h.down = true;
  for (const t of L) write(t);
  drawScene();
  busy = false; G.busy = false;
  after();
}
function settle(meWin, L) {
  const h = G.hero, f = G.eng;
  if (meWin) {
    const fm = choose(h, f, '몰아친다', '수');
    if (C.s === 'spar') { L.push(`${q(fm.n)}. 칼끝이 ${f.name}의 목 앞 한 치에서 멈췄다. ${ga(f.name)} 검을 내렸다. 「내가 졌소.」`); f.down = true; }
    else {
      const cut = SC.lethal && rnd() < 0.25 && f.wounds.오른팔 >= 2;
      if (cut) { f.wounds.오른팔 = 3; L.push(`${q(fm.n)} — 칼끝이 ${f.name}의 오른팔을 어깨 아래에서 잘라 냈다. ${eun(f.name)} 비명과 함께 무너졌다.`); }
      else L.push(fresh('kill', [`${q(fm.n)}. 마지막 한 수가 ${f.name}의 가슴을 꿰뚫었다. ${eun(f.name)} 무릎을 꿇었다.`, `${q(fm.n)} — ${ga(f.name)} 받아 낼 힘이 남아 있지 않았다. 병기가 손에서 떨어졌다.`, `${f.name}의 숨이 끊기기 직전, ${q(fm.n)}의 끝이 멈췄다. 더 볼 것은 없었다.`]));
      f.down = true;
    }
    G.eng = null; G.s = 0; G.phase = '대치';
    if (f.key === 'captain' && G.war) { G.war.fm = clamp(G.war.fm - 22, 0, 100); G.war.duel = clamp(G.war.duel + 0.18, -1, 1); L.push('<b class="war">흑혈대주가 쓰러졌다는 외침이 고개를 타고 번졌다. 흑풍노마의 눈길이 흐트러졌다.</b>'); }
    if (C.s === 'melee' && f.key === 'chief') { for (const m of G.foes) if (m.mob) { m.n = 0; m.down = true; } L.push('채주가 쓰러지자 졸개들이 도끼를 버리고 흩어졌다.'); }
    h.xp = (h.xp || 0) + 3;
  } else {
    if (C.s === 'spar') { L.push(`${ga(f.name)} 칼끝을 ${h.name}의 목 앞에 멈췄다. 승부가 났다.`); h.down = true; return; }
    if (SC.lethal && h.wounds.오른팔 >= 2 && rnd() < 0.3 && /검|도|부/.test(f.weapon)) { h.wounds.오른팔 = 3; L.push(`<b class="hurt">${f.name}의 칼이 ${h.name}의 오른팔을 잘라 냈다.</b>`); G.s = -60; G.cut = 1; return; }
    L.push(`<b class="hurt">${f.name}의 수가 ${h.name}의 가슴을 깊이 갈랐다. 눈앞이 어두워진다.</b>`); h.wounds.몸통 = 2; h.down = true;
  }
}
function chaseTick(act, L) {
  const h = G.hero, hunter = G.foes.find(f => !f.mob && alive(f));
  const mv = h.forms.filter(f => f.mv).sort((a, b) => b.i - a.i)[0];
  // 발: 경지, 다리 상처, 숨, 경신법. 쫓는 쪽이 경지가 높아도 경신법과 숲길과 연막으로 벌릴 수 있다
  const hs = h.ww * (1 - 0.25 * h.wounds.다리) * (h.breath > 25 ? 1 : 0.75) * (mv && h.qi >= mv.cost ? 1.3 : 1), fs = hunter ? hunter.ww : 1;
  const edge = Math.log2(hs / fs);
  let d = 0;
  if (act.run === 3 && !G.smoke) { G.smoke = 1; d = 2; L.push('연막이 터졌다. 뿌연 연기 속으로 몸을 숨겨 두 걸음을 벌었다.'); }
  else if (act.run === 2) { d = rnd() < 0.55 ? 1 : 0; G.hid = d ? 2 : 0; L.push(d ? '숲길을 두 번 꺾고 개울을 건넜다. 발자국이 물에 지워진다.' : '숲길을 꺾었지만 혈영대주는 흔적을 놓치지 않았다.'); }
  else { d = rnd() < clamp(0.5 + edge, 0.2, 0.9) ? 1 : 0; if (mv && h.qi >= mv.cost) h.qi = Math.max(0, +(h.qi - mv.cost * 0.5).toFixed(1)); h.breath = Math.max(0, h.breath - 9); L.push(mv ? `${qro(mv.n)} 몸을 띄웠다. ${d ? '나뭇가지를 밟고 거리를 벌렸다.' : '하지만 혈영대주의 천마군림보가 더 빨랐다.'}` : (d ? '숨이 턱에 차도록 달렸다.' : '달렸지만 거리가 줄지 않는다.')); }
  h.breath = Math.min(100, h.breath + 3);
  // 쫓는 쪽
  const close = hunter && !G.hid && rnd() < clamp(0.42 - edge * 0.6, 0.1, 0.85) ? 1 : 0; if (G.hid) G.hid--;
  G.dist = clamp(G.dist + d - close, 0, G.goal);
  if (close) L.push(`${ga(hunter.name)} ${fresh('chase', ['나무 사이를 그림자처럼 건너온다.', '바짝 따라붙는다. 등 뒤의 기척이 가깝다.', '천마군림보로 땅을 박차며 거리를 지운다.'])}`);
  const cult = G.foes.find(f => f.mob && alive(f)); if (cult && rnd() < 0.3) { cult.n = Math.max(0, cult.n - 1); L.push('뒤따르던 교도 하나가 숲에서 길을 잃었다.'); if (!cult.n) cult.down = true; }
  if (G.dist <= 0 && hunter) { L.push(`<b class="hurt">${ga(hunter.name)} 앞을 막아섰다. 더는 달아날 수 없다.</b>`); engage(hunter); G.s = -10; }
}
function roleTick(act, L) {
  const w = G.war, F = G.armies.foe.name, war = !!SC.armies;
  if (C.role !== '군사') return;
  if (G.round === 2 || G.round === 7) { w.wind = 1; L.push(`<span class="war">바람이 바뀌었다. ${war ? '북서풍이 고개 아래로 분다' : '마을 뒤 산에서 마른 바람이 내려온다'}.</span>`); G.stopAsk = G.stopAsk || { k: 'wind' }; } else if (G.round === 4 || G.round === 9) w.wind = 0;
  const p = act.ploy;
  if (p && w.ploy[p] == null) {
    w.ploy[p] = G.round;
    if (p === '화공') { const k = Math.round(w.f0 * (w.wind ? 0.09 : 0.02)); w.f = Math.max(0, w.f - k); w.fm = clamp(w.fm - (w.wind ? 10 : 2), 0, 100); L.push(w.wind ? `<b class="war">화공 — 바람을 탄 불길이 ${F}의 진을 삼켰다. 깃발이 불타 쓰러진다.</b>` : '<span class="war">화공 — 바람이 맞지 않아 불길이 금세 사그라졌다.</span>'); }
    if (p === '매복') { const k = Math.round(w.f0 * (w.read ? 0.07 : 0.04) * (w.mode === '돌격' ? 1.6 : 1)); w.f = Math.max(0, w.f - k); w.fm = clamp(w.fm - 8, 0, 100); L.push(`<span class="war">매복 — ${war ? '고개 숲' : '대숲'}의 궁수들이 일어섰다. ${F}의 앞줄이 화살비에 꺾였다${w.read ? '. 올 때를 알고 기다린 화살이었다' : ''}.</span>`); }
    if (p === '이간') { w.fm = clamp(w.fm - (w.mode === '대치' ? 24 : 12), 0, 100); w.duel = clamp(w.duel + 0.12, -1, 1); L.push(`<span class="war">이간 — ${war ? '「흑풍노마가 교주의 자리를 노린다」는 서찰이 돌았다. 마교 장수들이 서로를 흘겨본다' : '「채주가 재물을 챙겨 먼저 달아났다!」 거짓 외침이 졸개들 사이에 번졌다'}.</span>`); }
  } else if (p && w.ploy[p] != null) L.push('이미 쓴 계책이다. 적이 같은 수에 두 번 걸리지 않는다.');
  else if (!p) { w.read = 1; L.push(`${F}의 움직임을 지켜보았다. 다음 물결이 언제 오는지 보인다.`); }
}

// ---------- 다음 무엇을 ----------
function nextTarget() {
  if (G.eng && alive(G.eng)) return;
  G.eng = null;
  if (C.role === '지휘관' || C.role === '군사') return;
  if (G.goal && G.dist > 0) return;
  const named = G.foes.filter(f => alive(f) && !f.mob);
  const mobs = G.foes.filter(f => alive(f) && f.mob);
  if (named.length && (!mobs.length || G.policy === '몰아친다' || C.s === 'gang' || C.s === 'death' || C.s === 'spar' || C.s === 'chase')) { engage(named[0]); return; }
  if (mobs.length) { G.focus = mobs[0]; if (!G.mobSaid) { G.mobSaid = 1; G.stopAsk = G.stopAsk || { k: 'mob' }; } return; }
  if (named.length) engage(named[0]);
}
function joins(L) {
  for (const j of SC.join) if (j.round === G.round && !G.joinSeen[j.round + j.who]) {
    G.joinSeen[j.round + j.who] = 1;
    if (C.role === '지휘관' || C.role === '군사') { if (G.war) { if (j.side === 'ally') { G.war.a += Math.round(G.war.a0 / 30); G.war.am = clamp(G.war.am + 5, 0, 100); } else { G.war.f += Math.round(G.war.f0 / 15); } } L.push(`<b class="join">${j.side === 'ally' ? '지원' : '난입'}</b> ${j.line}`); G.stopAsk = G.stopAsk || { k: 'join', j }; continue; }
    const who = G.mk(j.who, j.side);
    (j.side === 'ally' ? G.allies : G.foes).push(who);
    L.push(`<b class="join">${j.side === 'ally' ? '지원' : '난입'}</b> ${j.line}`);
    if (who.line && j.side === 'foe') L.push(`${who.name} — ${who.line}`);
    G.stopAsk = G.stopAsk || { k: 'join', j, who };
    if (G.war && j.side === 'foe' && !who.mob) G.stopAsk = { k: 'named', who };
  }
  if (G.war && G.round % 4 === 0 && G.war.fm > 40 && C.role !== '지휘관' && C.role !== '군사' && G.foes.filter(alive).length < 2) { G.foes.push(G.mk('mob:cultist:5', 'foe')); L.push('<b class="join">난입</b> 고개 아래에서 마교 교도 다섯이 또 올라왔다.'); }
}
function after() {
  if (G.over) return;
  const L = [];
  joins(L);
  // 깨달음: 벼랑 끝을 넘겼을 때
  const h = G.hero;
  if (!h.woke && G.eng && G.round >= 3 && G.s <= -55 && alive(h) && rnd() < 0.35) { h.woke = 1; G.stopAsk = { k: 'wake' }; }
  for (const t of L) write(t);
  if (checkEnd()) return;
  nextTarget();
  drawScene();
  // 멈춰야 할 때
  if (G.war && G.round % 3 === 0 && G.modeAt !== G.round) { G.modeAt = G.round; const ms = Object.keys(MODE).filter(m => m !== G.war.mode); G.war.mode = pick(ms); }
  if (!G.stopAsk && (LEAD() || C.role === '병사') && G.round && G.round % 3 === 0 && G.turnAsked !== G.round) { G.turnAsked = G.round; G.stopAsk = { k: 'turn' }; }
  const st = G.stopAsk; G.stopAsk = null;
  if (!st && h.wounds && !G.hurtStop && Object.values(h.wounds).some(v => v >= 2)) { G.hurtStop = 1; return stopFor({ k: 'hurt' }); }
  if (!st && G.cut && !G.cutAsked) { G.cutAsked = 1; return stopFor({ k: 'cut' }); }
  if (!st && G.eng && G.s <= -78 && SC.lethal && !h.spent && !G.cliffAsked) { G.cliffAsked = 1; return stopFor({ k: 'cliff' }); }
  if (!st && G.eng && G.s >= 72 && !G.finAsked && C.s !== 'spar') { G.finAsked = G.eng.id; return stopFor({ k: 'finish' }); }
  if (G.finAsked && (!G.eng || G.finAsked !== G.eng.id)) G.finAsked = 0;
  if (st) return stopFor(st);
  if (G.auto) loop(); else offerManual();
}
function stopFor(st) {
  const h = G.hero;
  banner(({ hurt: '중상', cut: '절단', cliff: '벼랑 끝', finish: '결착', wake: '깨달음', join: st.j && st.j.side === 'ally' ? '지원' : '난입', named: '적장 등장', ally: '동료 위기', mob: '난전', duel: '고수의 싸움', wind: '바람', turn: '고비' })[st.k] || '');
  const go = (fn) => () => { fn && fn(); G.auto ? loop() : offerManual(); };
  if (st.k === 'turn' || ((st.k === 'join' || st.k === 'duel') && LEAD())) return ask(`${st.j ? st.j.line + ' ' : ''}${roleQ()}`, roleOpts());
  if (st.k === 'wake') { return ask('막혔던 것이 풀린다. 무엇을 붙잡을까?', [
    { t: '막힌 초식의 다음 길을 붙잡는다', sub: '주무공의 다음 초식이 열린다', go: go(() => { const c = K.CAST[h.key], a = K.ARTS[c.arts[0][0]]; const nx = (a.forms || []).find(f => !h.forms.some(x => x.n === f.n)); if (nx) { h.forms.push({ ...nx, art: a.n, k: a.k }); h.grow.push(`깨달음 ${q(nx.n)}`); write(`<b class="grow">깨달음</b> ${a.n} ${nx.title}! 막혀 있던 길이 열렸다.`); } else { G.s += 30; write('<b class="grow">깨달음</b> 이미 아는 초식의 이음매가 보인다. 손이 가벼워졌다.'); } }) },
    { t: '마음을 비우고 벽을 넘는다', sub: '경지 안의 단계가 오른다', go: go(() => { if (h.s < 2) { h.s++; h.ww = ww(h.r, h.s); h.grow.push(`${K.REALMS[h.r]} ${K.STAGES[h.s]}`); write(`<b class="grow">깨달음</b> 벽 하나가 무너졌다. ${K.REALMS[h.r]} ${K.STAGES[h.s]}.`); } else { G.s += 30; write('<b class="grow">깨달음</b> 몸이 먼저 길을 찾았다.'); } G.s = Math.max(G.s, -20); }) },
  ]); }
  if (st.k === 'hurt') { const part = Object.entries(h.wounds).find(([, v]) => v >= 2)[0]; return ask(`${part}에 중상을 입었다. 이대로 싸울까?`, [
    { t: '이를 악물고 계속 싸운다', sub: '방침대로', go: go() },
    { t: '금창약으로 피를 멎게 한다', sub: G.potion ? '이미 썼다' : '한 합을 쓴다', go: go(() => { if (!G.potion) { G.potion = 1; for (const k in h.fx) h.fx[k] = 0; h.breath = Math.min(100, h.breath + 25); G.s -= 10; write('금창약을 발라 피를 멎게 했다. 숨이 조금 돌아온다.'); } }) },
    { t: '방침을 「버틴다」로 바꾼다', sub: '수비 초식으로 받으며 내력을 아낀다', go: go(() => { if (C.role === '무인') { G.policy = '버틴다'; drawPolicy(); } }) },
    { t: C.s === 'spar' ? '패배를 인정한다' : '물러난다', sub: '', go: () => flee() },
  ]); }
  if (st.k === 'cut') return ask('오른팔을 잃었다.', [
    { t: '왼손으로 검을 바꿔 쥔다', sub: '위력은 반이지만 검법을 쓸 수 있다', go: go(() => { h.wounds.오른팔 = 2; h.ww *= 0.75; write(`${ga(h.name)} 떨어진 검을 왼손으로 주워 들었다.`); }) },
    { t: '지법과 장법으로 싸운다', sub: '병기 없이 남은 손으로', go: go(() => { h.forms = h.forms.filter(f => !/검|도/.test(f.k)); if (!h.forms.length) h.forms.push({ n: '맨손', t: '공', my: '강', cost: 0, k: '권', desc: '. 남은 손으로 친다' }); }) },
    { t: '목숨을 건다', sub: h.spent ? '이미 썼다' : '회광반조', go: go(() => { if (!h.spent) burst(h); }) },
    { t: '물러난다', sub: '', go: () => flee() },
  ]);
  if (st.k === 'cliff') return ask('벼랑 끝이다. 다음 한 수에 쓰러질 수 있다.', [
    { t: '목숨을 건다', sub: '회광반조. 세 합 동안 경지를 넘어선다. 끝나면 두 계절을 앓는다', hot: 1, go: go(() => burst(h)) },
    { t: '수비 초식으로 버틴다', sub: '형세를 되돌릴 틈을 기다린다', go: go(() => { G.policy = '버틴다'; drawPolicy(); }) },
    { t: '물러난다', sub: '살아야 다음이 있다', go: () => flee() },
  ]);
  if (st.k === 'finish') { const f = G.eng; return ask(`${ga(f.name)} 무너지고 있다. 끝을 어떻게 볼까?`, [
    { t: '절초로 끝을 본다', sub: '마지막 한 수', hot: 1, go: go(() => { G.s = Math.min(100, G.s + 25); }) },
    { t: '병기만 쳐 낸다', sub: '목숨은 거두지 않는다', go: go(() => { f.down = true; f.spared = 1; write(`${f.name}의 병기를 쳐 냈다. ${eun(f.name)} 피 묻은 손으로 땅을 짚었다.`); G.eng = null; G.s = 0; if (C.s === 'melee' && f.key === 'chief') { for (const m of G.foes) if (m.mob) { m.n = 0; m.down = true; } write('채주가 무릎을 꿇자 졸개들이 흩어졌다.'); } if (f.key === 'captain' && G.war) { G.war.fm = clamp(G.war.fm - 18, 0, 100); } }) },
    { t: '서두르지 않고 몰아간다', sub: '방침대로', go: go() },
  ]); }
  if (st.k === 'mob' && C.role === '무인') return ask(`${G.focus.name} ${say_n(G.focus.n)}이 앞을 막는다.`, mobOpts().map(o => ({ ...o, go: () => { G.stop = null; o.go(); } })));
  if (st.k === 'join' || st.k === 'named') { const w = st.who; const opts = [{ t: '하던 대로 싸운다', sub: '방침대로', go: go() }];
    if (w && st.j && st.j.side === 'foe' && !w.mob && C.role === '무인') opts.unshift({ t: `${eul(w.name)} 맞으러 간다`, sub: '지금 상대를 두고 새로 온 자를 막는다', go: go(() => engage(w)) });
    if (w && st.j && st.j.side === 'ally' && C.role === '무인') opts.unshift({ t: `${wa(w.name)} 합격한다`, sub: '둘이 한 적을 노린다', go: go(() => { G.s += 15; write(`${wa(w.name)} 눈빛을 나눴다. 두 칼이 한 적을 노린다.`); }) });
    return ask(st.j ? st.j.line : '새 상대가 나섰다.', opts); }
  if (st.k === 'ally') { const a = st.who; return ask(`${ga(a.name)} 위태롭다.`, [
    { t: `${eul(a.name)} 감싸러 간다`, sub: '내 앞의 적에게 등을 보인다', hot: 1, go: go(() => { a.hp = Math.max(a.hp, 50); G.s -= 20; write(`${ga(G.hero.name)} ${a.name} 앞을 막아섰다. 등 뒤가 서늘하다.`); }) },
    { t: '내 앞의 적을 먼저 꺾는다', sub: '빨리 끝내야 돕는다', go: go(() => { G.policy = '몰아친다'; drawPolicy(); }) },
    { t: '하던 대로', sub: '', go: go() },
  ]); }
  if (st.k === 'duel') return ask('고개 위 명숙의 결투가 끝났다.', [{ t: '전열을 다잡는다', sub: '', go: go() }, { t: '기세를 몰아 밀어붙인다', sub: '', go: go(() => { G.war.am = clamp(G.war.am + 5, 0, 100); }) }]);
  if (st.k === 'wind') return ask('바람이 바뀌었다. 화공을 쓸 때다.', roleOpts());
  if (G.auto) loop(); else offerManual();
}
function checkEnd() {
  const h = G.hero;
  if (C.role === '지휘관' || C.role === '군사') {
    if (G.war) { const e = warEnd(); if (e) { write(e === 'a' ? `${G.armies.foe.name}의 깃발이 물러난다. ${G.armies.ally.name}의 함성.` : `${G.armies.ally.name}의 진이 무너졌다. 퇴각의 징이 울린다.`); end(e === 'a'); return true; } if (G.round >= 16) { write('해가 졌다. 양군이 진을 물린다.'); end(warPow() > 1); return true; } }
    else { const m = G.melee; if (m && (m.f <= 10 || m.fm <= 10)) { write('흑웅채 졸개들이 산으로 흩어졌다. 마을을 지켜 냈다.'); end(true); return true; } if (m && m.a <= 10) { write('우리 쪽이 무너졌다. 마을이 불탄다.'); end(false); return true; } }
    return false;
  }
  if (!alive(h)) { end(false); return true; }
  if (G.goal && G.dist >= G.goal) { write('숲이 끝나고 나루의 등불이 보였다. 추격의 발소리가 멀어진다.'); end(true, '도주 성공'); return true; }
  if (G.war) { const e = warEnd(); if (e) { write(e === 'a' ? `${G.armies.foe.name}의 깃발이 물러난다. ${G.armies.ally.name}의 함성.` : `${G.armies.ally.name}의 진이 무너졌다. 퇴각의 징이 울린다.`); end(e === 'a'); return true; } }
  if (!G.foes.some(alive)) { if (G.war) { G.foes.push(G.mk('mob:cultist:6', 'foe')); write('<b class="join">난입</b> 눈앞의 적은 흩어졌지만 고개 아래에서 다음 무리가 올라온다.'); return false; } end(true); return true; }
  if (G.round >= 40) { write('해가 졌다. 서로 물러섰다.'); end(false, '무승부'); return true; }
  return false;
}
async function loop() {
  if (G.looping) return; G.looping = true;
  while (G.auto && !G.stop && !G.over) {
    await wait(C.fast ? 0 : ({ 1: 1500, 3: 520, 10: 140 })[G.auto] || 600);
    if (!G.auto || G.stop || G.over || busy) break;
    let act = {};
    if (C.role === '군사' && G.war) act = { ploy: G.policy === '먼저 친다' ? ['화공', '매복', '이간'].find(p => G.war.ploy[p] == null) : (G.war.wind && G.war.ploy.화공 == null ? '화공' : G.round >= 8 && G.war.ploy.매복 == null ? '매복' : null) };
    if (G.goal && !G.eng && C.role === '무인') act = { run: G.policy === '몰아친다' ? 0 : 1 };
    if (G.focus && G.focus.mob && !G.eng) act = { cleave: 1 };
    G.looping = false;
    await step(act);
    return;
  }
  G.looping = false;
}
function end(won, how) {
  if (G.over) return; G.over = true; G.auto = 0; drawSpeed();
  const h = G.hero, parts = Object.entries(h.wounds).filter(([, v]) => v).map(([p, v]) => `${p} ${SEVN[v]}`);
  let seasons = 0; for (const v of Object.values(h.wounds)) seasons = Math.max(seasons, v >= 3 ? 2 : v >= 2 ? 1 : 0); if (h.spent) seasons = Math.max(seasons, 2);
  const r = { won, how: how || (won ? '승리' : '패배'), wounds: parts, qiLeft: h.qi, growth: h.grow, seasons, role: C.role, scene: SC.n, rounds: G.round };
  window.KH_RESULT = r;
  const title = how === '도주 성공' ? '서찰을 지켜 냈다' : how === '도주' ? '살아서 빠져나왔다' : how === '패배 인정' ? '비무에서 졌다' : C.s === 'spar' ? (won ? '비무에서 이겼다' : '비무에서 졌다') : won ? '이겼다' : C.role === '지휘관' || C.role === '군사' ? '전열이 무너졌다' : '쓰러졌다';
  const lines = [`싸운 합 ${say_n(G.round)}`];
  if (C.role === '무인' || C.role === '병사') { lines.push(`몸 — ${parts.length ? parts.join(', ') : '큰 상처 없음'}`); lines.push(`내공 — ${qiWord(h.qi)}${h.spent ? '. 회광반조로 단전이 상해 쌓은 내공 일부를 잃는다' : ''}`); if (h.grow.length) lines.push(`얻은 것 — ${h.grow.join(', ')}`); }
  if (G.war) lines.push(`전장 — ${warWord()}. 고수의 싸움은 ${G.war.duelDone ? ga(G.war.duelDone === 'a' ? G.war.A.name : G.war.F.name) + ' 이겼다' : '끝나지 않았다'}`);
  if (G.saved) lines.push('마을 사람들을 뒤로 빼냈다. 장가촌이 이 일을 기억할 것이다');
  lines.push(`다음 계절 — ${seasons ? `${say_n(seasons)} 계절을 앓아누워야 한다${h.wounds.오른팔 >= 3 ? '. 잃은 팔은 돌아오지 않는다' : ''}` : '곧 다시 움직일 수 있다'}`);
  const box = $('#result'); box.hidden = false;
  box.innerHTML = `<div class="rc ${won ? 'win' : 'lose'}"><div class="rh"><small>${SC.n} · ${SC.sub}</small><h2>${title}</h2></div><img src="${h.img}" alt=""><ol>${lines.map(l => `<li>${l}</li>`).join('')}</ol><div class="rb"><a href="${location.pathname}${location.search}">다시</a><a href="../" class="g">여섯 전투로</a></div></div>`;
}

// ---------- 시작 ----------
function start() {
  setup();
  $('#bgimg').style.backgroundImage = `url(${ROOT + SC.bg})`;
  $('#title').textContent = `${SC.n}`; $('#sub').textContent = ` · ${SC.sub}${C.role !== '무인' ? ` · ${C.role}` : ''}`;
  document.title = `강호 공방 · ${SC.n}`;
  drawSpeed(); drawPolicy();
  newStanza(SC.time);
  write(SC.open);
  if (C.prep.length && C.role === '무인') write(`준비 — ${C.prep.map(p => K.PREPS[p]).join(' ')}`, 'note');
  write(SC.end, 'note');
  if (C.role === '지휘관' || C.role === '군사') write(C.role === '지휘관' ? `${eun(G.hero.name)} 부대를 이끈다. 방침이 곧 진형이다. 고비마다 명을 내린다.` : `${eun(G.hero.name)} 본진에서 판을 읽는다. 바람과 땅이 맞을 때 계책을 쓴다.`, 'note');
  nextTarget();
  drawScene();
  if (C.fast) { G.auto = 10; drawSpeed(); }
  if (G.stopAsk) { const st = G.stopAsk; G.stopAsk = null; stopFor(st); }
  else if (G.auto) loop(); else offerManual();
}
window.__chron = { G, C, step };
start();
})();
