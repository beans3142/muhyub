// 호흡 사이 — 정적 텍스트 게임의 시간 전투. 상대의 기척(예고)이 차오르는 동안 흘리고, 피하고, 끊는다.
// 설계 docs/archive/history/combat-v3-design.md 5-5. 근거는 A Dark Room의 구조(버튼마다 재사용 시간, 적은 자기 주기로 친다). 판정·시계·화면 모두 이 파일 하나.
(function () {
const K = window.KH;
const $ = s => document.querySelector(s);
const ROOT = '../../../';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- 설정 ----------
const Q = new URLSearchParams(location.search);
const rs = v => { if (!v) return null; const [r, s] = v.split('.').map(Number); return { realm: clamp(r | 0, 1, 8), stage: clamp(s | 0, 0, 2) }; };
const C = { s: K.SCENES[Q.get('s')] ? Q.get('s') : 'death', role: Q.get('role') || '무인', sex: Q.get('sex') === 'f' ? 'f' : 'm', me: rs(Q.get('me')) || { realm: 3, stage: 1 }, foe: rs(Q.get('foe')), prep: (Q.get('prep') || '').split(',').filter(p => K.PREPS[p] && p !== '없음'), fast: Q.get('fast') === '1' };
if (!K.ROLES[C.role] || !K.ROLES[C.role].scenes.includes(C.s)) C.role = '무인';
const SC = K.SCENES[C.s];
const LEAD = C.role === '지휘관' || C.role === '군사';
let seed = (+Q.get('seed') >>> 0) || ((Math.random() * 1e9) >>> 0) || 1;
const R = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
const pick = l => l[Math.floor(R() * l.length)];

// ---------- 조사 ----------
const bat = w => { const c = String(w).charCodeAt(String(w).length - 1); if (c < 0xac00 || c > 0xd7a3) return 0; return (c - 0xac00) % 28; };
const ga = w => w + (bat(w) ? '이' : '가'), eun = w => w + (bat(w) ? '은' : '는'), eul = w => w + (bat(w) ? '을' : '를');
const NUM = ['없음', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘', '열셋', '열넷', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스물'];
const many = n => n <= 20 ? NUM[n] : n < 100 ? `${['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'][Math.floor(n / 10)]}${n % 10 ? NUM[n % 10] : ''}` : n < 1000 ? `${Math.round(n / 100)}백여` : `${Math.round(n / 1000)}천여`;

// ---------- 사람 ----------
// 무위: 경지 배율 × 단계. 기혈은 무위의 제곱근, 피해는 무위 비의 0.55제곱 — 경지가 높을수록 같은 한 걸음이 더 멀다
const ww = (r, s) => K.MULT[r] * K.STAGE_MUL[s];
const FR = [0.08, 0.2, 0.34, 0.5, 0.64, 0.78, 0.92, 1, 1];
const open = (a, r, b = 0) => (a.forms || []).filter(f => f.at <= Math.max(1, Math.round(a.max * FR[r])) + b);
const WEAPON = /검|도|부|창|봉|편|암기/;
function person(id, side, realm, stage) {
  if (id === 'sis') id = C.sex === 'f' ? 'sisM' : 'sisF';
  const c = K.CAST[id], w = ww(realm, stage);
  const arts = c.arts.map(([n]) => K.ARTS[n]);
  const f = { kind: 'p', id, side, name: c.name, ep: c.ep || '', img: ROOT + K.IMG + c.img + '.webp', realm, stage, w, hpMax: 100 * Math.sqrt(w) * ((c.tilt && c.tilt.골) || 1), qi: 10, sta: 100, wounds: { 머리: 0, 몸통: 0, 왼팔: 0, 오른팔: 0, 다리: 0 }, st: {}, seen: {}, read: {}, xp: 0, grow: [], cd: {}, spd: (c.tilt && c.tilt.속) || 1, arts };
  f.hp = f.hpMax;
  f.main = arts.find(a => a.role !== '경신') || arts[0];
  f.move = arts.find(a => a.role === '경신');
  f.heart = c.heart && K.ARTS[c.heart[0]];
  return f;
}
function crowd(kind, n, side, realmTop) {
  const m = K.MOBS[kind], realm = Math.min(m.realm, realmTop), w = ww(realm, m.stage) * 0.8;
  return { kind: 'mob', id: 'mob:' + kind, side, name: m.name, img: ROOT + K.IMG + m.img[0] + '.webp', realm, stage: m.stage, w, n, n0: n, one: 100 * Math.sqrt(w) * 0.32, hp: 1, hpMax: 1, qi: 10, sta: 100, wounds: {}, st: {}, seen: {}, read: {}, cd: {}, spd: 1, main: K.ARTS[m.art[0]], arts: [K.ARTS[m.art[0]]] };
}
function troop(name, n, realm, side, img) { const w = ww(realm, 1); return { kind: 'unit', side, name, img: ROOT + K.IMG + img + '.webp', realm, stage: 1, w, n, n0: n, hp: 1, hpMax: 1, wounds: {}, st: {}, seen: {}, read: {}, cd: {}, spd: 1, qi: 10, sta: 100 }; }
const alive = f => f && (f.kind === 'p' ? f.hp > 0 && !f.out : f.n > 0);
const frac = f => f.kind === 'p' ? clamp(f.hp / f.hpMax, 0, 1) : f.n / f.n0;

// ---------- 판 ----------
const S = { t: 0, round: 0, foes: [], allies: [], wait: { ally: [], foe: [] }, items: {}, log: [], over: false, paused: false, focus: null, hero: null, ctrl: null, war: null, dist: SC.distance || 0, goal: SC.goal || 0, kills: 0, first: true, wind: 0, called: 0 };
for (const [k, v] of Object.entries(K.ITEMS)) S.items[k] = v.n;
const foeRS = () => C.foe || { realm: clamp(C.me.realm + (SC.foeRel || 0), 1, 8), stage: null };
function make(id, side) {
  if (id.startsWith('mob:')) { const [, k, n] = id.split(':'); return crowd(k, +n * (C.role === '병사' && side === 'foe' ? 0.5 : 1) | 0 || 1, side, side === 'foe' ? foeRS().realm : C.me.realm); }
  const c = K.CAST[id === 'sis' ? 'sisM' : id];
  if (c.named) return person(id, side, c.realm, c.stage);
  if (side === 'foe') { const r = foeRS(); return person(id, side, r.realm, r.stage != null ? r.stage : c.stage); }
  return person(id, side, id === 'tang' ? Math.min(8, C.me.realm + 1) : C.me.realm, Math.max(0, C.me.stage - 1));
}
const LEADSET = {
  melee: { ally: [['장가촌 수비대', 34, 2, 'C28_2'], ['화산 제자들', 12, 3, 'P_m2_2_sect']], foe: [['흑웅채 졸개 무리', 40, 1, 'C13'], ['흑웅채 도끼잡이', 16, 2, 'C13_2']], boss: 'chief', rival: 'sis', bossAt: 4 },
  war: { ally: [['화산 검진대', 120, 3, 'P_m2_2_sect'], ['연합 창병대', 300, 2, 'C07']], foe: [['마교 선봉대', 300, 2, 'C10'], ['천마 기마대', 120, 3, 'C11m']], boss: 'captain', rival: 'namgung', bossAt: 5 },
};
function build() {
  const hero = person(C.sex === 'f' ? 'heroF' : 'heroM', 'ally', C.role === '병사' ? Math.min(2, C.me.realm) : C.me.realm, C.role === '병사' ? Math.min(1, C.me.stage) : C.me.stage);
  S.hero = hero;
  if (LEAD) {
    const L = LEADSET[C.s];
    for (const [n, m, r, img] of L.ally) S.allies.push(troop(n, m, r, 'ally', img));
    for (const [n, m, r, img] of L.foe) S.foes.push(troop(n, m, r, 'foe', img));
    hero.back = 1; S.ctrl = hero;
  } else {
    S.allies.push(hero); S.ctrl = hero;
    if (C.role === '병사') { const sq = crowd('leaguer', 4, 'ally', 2); sq.name = '같은 오(伍)의 동료'; S.allies.push(sq); S.squad = sq; }
    for (const id of SC.ally) join(make(id, 'ally'), 'ally', true);
    for (const id of SC.foe) join(make(id, 'foe'), 'foe', true);
  }
  if (SC.armies) S.war = { a: SC.armies.ally.n, f: SC.armies.foe.n, a0: SC.armies.ally.n, f0: SC.armies.foe.n, ma: SC.armies.ally.morale, mf: SC.armies.foe.morale, duel: 0, done: 0 };
  for (const f of S.foes) f.next = 900 + R() * 1600 + (C.prep.includes('지형') ? 1200 : 0);
  for (const f of S.allies) f.next = 1500 + R() * 1500;
  S.focus = S.foes.find(alive);
}
const CAP = { ally: 3, foe: 4 };
function join(f, side, init) {
  const L = side === 'ally' ? S.allies : S.foes;
  if (L.filter(alive).length < CAP[side] + (side === 'ally' && f === S.hero ? 1 : 0) || f === S.hero) { L.push(f); if (!init) f.next = S.t + 800 + R() * 1200; return true; }
  S.wait[side].push(f); return false;
}
const liveFoes = () => S.foes.filter(alive);
const liveAllies = () => S.allies.filter(alive);

// ---------- 내 손: 버튼 넷 ----------
// 초식 성질이 곧 쓰임새: 공(벤다) · 변·살(크게 친다) · 수(흘린다) · 경신(몸을 뺀다)
const BASE_CD = { 공: 2300, 변: 2900, 살: 7500, 수: 3200, 경: 2800 };
function slots() {
  const c = S.ctrl;
  if (C.role === '지휘관') return [
    { k: 'charge', n: '돌격', v: '모든 부대가 한꺼번에 친다', cd: 6500 },
    { k: 'wall', n: '방진', v: '적의 돌진을 받아낸다', cd: 4200, guard: 1300 },
    { k: 'arrow', n: '궁시', v: '한 무리의 발을 묶는다', cd: 5000 },
    { k: 'drum', n: '북', v: '사기와 손을 북돋운다', cd: 12000 }];
  if (C.role === '군사') return [
    { k: 'ambush', n: '매복', v: '숨은 궁수가 한 무리를 묶는다', cd: 14000 },
    { k: 'fire', n: '화공', v: S.wind ? '바람이 등을 민다 — 지금이다' : '불을 놓는다. 바람을 기다리면 크다', cd: 20000 },
    { k: 'spy', n: '첩보', v: '적의 돌진을 미리 읽는다', cd: 10000 },
    { k: 'master', n: '고수 투입', v: S.called ? '이미 보냈다' : '아껴 둔 고수를 보낸다', cd: 999999, once: 1 }];
  if (C.role === '병사') return [
    { k: 'f', n: '찌른다', v: '대열 사이로 창을 내지른다', cd: 1800, pow: 0.8, t: '공' },
    { k: 'g', n: '대열', v: '방패를 맞대 칼을 받는다', cd: 3000, guard: 1000, t: '수' },
    { k: 'h', n: '동료를 돕는다', v: '쓰러진 동료를 끌어낸다', cd: 9000 },
    { k: 'f2', n: '함께 돌격', v: '오(伍)가 한 사람처럼 덮친다', cd: 6000, pow: 1.8, t: '살' }];
  const cut = c.wounds.오른팔 >= 3;
  const forms = open(c.main, c.realm, c.bonus).filter(f => !(cut && WEAPON.test(c.main.k)));
  const best = t => forms.filter(f => f.t === t).sort((a, b) => b.at - a.at)[0];
  const hand = cut ? { n: '왼손 장법', t: '공', pow: [0.7, 0.7, 0.7, 0.7], hits: [1, 1, 1, 1], cost: 0, desc: '남은 손으로 친다.' } : null;
  const s1 = best('공') || hand || forms[0], s2 = best('살') || best('변') || forms[1] || s1, s3 = best('수');
  const mv = c.move && open(c.move, c.realm).sort((a, b) => b.at - a.at)[0];
  const lv = clamp(Math.floor((c.realm - 1) / 2), 0, 3);
  const mk = (f, t, guard) => f && { k: 'form', f, n: f.n, t, v: t === '수' ? '흘린다' : t === '경' ? (S.goal ? '거리를 벌린다' : '몸을 뺀다') : t === '살' ? '크게 친다' : t === '변' ? '허초로 끊는다' : '벤다', cd: BASE_CD[t], cost: f.cost || 0, pow: f.pow ? f.pow[lv] * (f.hits ? f.hits[lv] : 1) : 1, area: f.area || 0, guard, fx: f.fx };
  return [mk(s1, '공'), mk(s2, s2.t === '살' ? '살' : '변'), s3 ? mk(s3, '수', 900) : { k: 'block', n: '막는다', t: '수', v: '병기로 받는다', cd: 3000, guard: 700 }, mv ? mk(mv, '경', 650) : { k: 'step', n: '물러선다', t: '경', v: '반 걸음 뺀다', cd: 3000, guard: 500 }].filter(Boolean);
}
// 재사용 시간: 경지가 높을수록 조금 빠르고, 팔·다리 부상과 탈진이 늦춘다
function cdOf(c, sl) {
  let m = Math.pow(ww(C.me.realm, C.me.stage) / c.w, 0.12) / Math.pow(c.spd, 0.3);
  if (sl.t !== '경' && sl.t !== '수' && c.wounds.오른팔 >= 2) m *= 1.3;
  if (sl.t === '경' && c.wounds.다리 >= 2) m *= 1.5;
  if (c.sta < 25) m *= 1.4;
  if (c.burst) m *= 0.5;
  return sl.cd * m;
}

// ---------- 판정 ----------
const dmgOf = (a, d, pow) => 3.4 * pow * Math.sqrt(a.w) * Math.pow(a.w / d.w, 0.55) * (0.85 + R() * 0.3) * (a.burst ? 2 : 1) * (a.sta < 25 ? 0.8 : 1) * (a.kind === 'mob' ? Math.min(a.n, 3) * 0.55 : 1) * (a.st.open && a.st.open > S.t ? 1.5 : 1);
const PARTS = [['몸통', 35], ['오른팔', 20], ['왼팔', 13], ['다리', 20], ['머리', 12]];
const WL = { 1: { 몸통: '옆구리가 베였다', 오른팔: '오른팔이 찢겼다', 왼팔: '왼팔에 상처가 났다', 다리: '허벅지가 베였다', 머리: '이마가 찢겨 피가 눈으로 흐른다' }, 2: { 몸통: '갈비뼈가 나갔다. 숨 쉴 때마다 결린다', 오른팔: '오른팔 힘줄이 상했다. 칼이 늦다', 왼팔: '왼팔이 축 늘어졌다', 다리: '다리를 깊이 다쳤다. 발이 무겁다', 머리: '머리를 맞아 눈앞이 흐리다. 기척이 늦게 보인다' }, 3: { 오른팔: '오른팔이 떨어져 나갔다', 왼팔: '왼팔이 떨어져 나갔다' } };
function hurt(d, v, a, edged) {
  if (d.kind === 'mob' || d.kind === 'unit') { const k = Math.min(d.n, Math.max(v >= d.one * 0.6 ? 1 : 0, Math.floor(v / d.one))); d.n -= k; return { k }; }
  d.hp -= v; const fr = v / d.hpMax;
  if (fr >= 0.13 && d.hp > 0) {
    let r = R() * 100, part = '몸통'; for (const [p, w] of PARTS) if ((r -= w) < 0) { part = p; break; }
    let sev = fr >= 0.24 ? 2 : 1; const cur = d.wounds[part];
    if ((part === '오른팔' || part === '왼팔') && cur >= 2 && edged && SC.lethal && fr >= 0.18 && R() < 0.45) sev = 3;
    if (part !== '오른팔' && part !== '왼팔') sev = Math.min(sev, 2);
    const nv = Math.max(cur, sev === cur && sev < 2 ? sev + 1 : sev);
    if (nv > cur) { d.wounds[part] = nv; return { wound: `${d.name} — ${WL[nv][part]}.`, sev: nv }; }
  }
  return {};
}
// 상대의 기척: 고른 초식의 이름이 먼저 읽힌다. 경지 차이가 클수록 짧다
function foeForm(f) { if (f.kind === 'unit') return { n: pick(['돌진', '창끝을 세운 돌격', '화살비']), pow: 1.1 }; const L = open(f.main, f.realm); const x = pick(L.length ? L : [{ n: '일격', pow: [1, 1, 1, 1], hits: [1, 1, 1, 1] }]); const lv = clamp(Math.floor((f.realm - 1) / 2), 0, 3); return { n: x.n, pow: (x.pow ? x.pow[lv] : 1) * (x.hits ? Math.min(2, x.hits[lv]) : 1), t: x.t }; }
function teleLen(f, tgt) { const g = Math.pow((tgt || S.ctrl).w / f.w, 0.25); let T = 1700 * g / Math.pow(f.spd, 0.4); if (f.kind === 'mob') T = 1900; if (f.kind === 'unit') T = 2600; if (C.prep.includes('지형') && S.t < 15000) T *= 1.3; if (f.st.slow > S.t) T *= 1.4; if (S.spyUntil > S.t) T *= 1.6; return clamp(T, 650, 3200); }
const TELE = { p: ['칼끝이 올라간다', '어깨가 낮아진다', '숨을 들이켠다', '발끝이 미끄러진다'], mob: ['졸개들이 한꺼번에 덤빈다', '칼날이 여럿 번뜩인다'], unit: ['말머리가 이쪽을 향한다', '깃발이 앞으로 기운다'] };
function startTele(f) {
  const targets = (f.side === 'foe' ? liveAllies() : liveFoes()).filter(x => !x.back);
  if (!targets.length) { f.next = S.t + 1000; return; }
  let tgt = f.side === 'foe' ? (R() < 0.6 && targets.includes(S.ctrl) ? S.ctrl : pick(targets)) : (S.focus && alive(S.focus) ? S.focus : pick(targets));
  if (S.goal && f.side === 'foe' && S.dist >= 2) { f.tele = { chase: 1, start: S.t, end: S.t + teleLen(f) * 1.1, n: '따라붙는다', tgt }; return; }
  const fm = foeForm(f);
  f.tele = { fm, n: fm.n, start: S.t, end: S.t + teleLen(f, tgt), tgt, line: pick(TELE[f.kind]) };
}
function land(f) {
  const T = f.tele; f.tele = null; f.next = S.t + 300 + R() * 800;
  if (T.chase) { if (f.kind === 'p') { S.dist = Math.max(0, S.dist - 1); note(`${ga(f.name)} 나뭇가지를 밟고 날아왔다. 거리가 좁혀진다.`, 'mute'); } else f.next += 1500; return; }
  const d = T.tgt; if (!alive(d)) return;
  // 흘리기·피하기·방진: 막 펼친 자세 안에 떨어지면 칼이 빗나간다
  if (d.guard && d.guard.until >= S.t) {
    const g = d.guard; d.guard = null;
    const key = f.name + T.n; d.seen[key] = (d.seen[key] || 0) + 1;
    if (g.t === '수') { f.next += 1000; const v = dmgOf(d, f, 0.4); const r = hurt(f, v, d, true); note(d === S.ctrl ? `<b>흘렸다.</b> 「${T.n}」의 힘이 비껴 나가고, 되받은 칼이 ${f.name}에게 닿았다.` : `${eun(d.name)} 「${T.n}」${bat(T.n) ? '을' : '를'} 흘려 냈다.`, d === S.ctrl ? 'good' : 'mute'); if (r.wound) note(r.wound, 'wd'); if (r.k) note(`${f.name} ${ga(many(r.k))} 쓰러졌다.`); }
    else { d.st.open = S.t + 1200; note(d === S.ctrl ? `<b>피했다.</b> ${f.name}의 빈틈이 보인다 — 지금 치면 깊다.` : `${eun(d.name)} 몸을 빼 피했다.`, d === S.ctrl ? 'good' : 'mute'); }
    if (d === S.ctrl) { d.xp += 2; if (d.seen[key] === 2) { d.read[key] = 1; d.grow.push(`간파 「${T.n}」`); note(`${eun(d.name)} 「${T.n}」의 길을 간파했다. 다음에는 기척이 더 일찍 보인다.`, 'grow'); } if (d.hp < d.hpMax * 0.3) insight(d, 'crisis'); }
    return;
  }
  if (d.guard && d.guard.until < S.t) d.guard = null;
  let v = dmgOf(f, d, T.fm.pow);
  if (d.kind === 'unit' && f.kind === 'unit') { const k = Math.min(d.n, Math.round(Math.min(f.n, 40) * 0.07 * T.fm.pow * Math.pow(f.w / d.w, 0.5) * (0.7 + R() * 0.6) * (S.wallUntil > S.t && d.side === 'ally' ? 0.4 : 1))); d.n -= k; note(`${f.name}의 ${T.n} — ${d.name} ${ga(many(k))} 쓰러졌다.`, d.side === 'ally' ? '' : 'mute'); return; }
  const r = hurt(d, v, f, f.kind === 'p' && /검|도|부/.test(f.main.k));
  if (d === S.ctrl) { flash('hurt'); shake(); note(`${f.name}의 「${T.n}」 — ${v / d.hpMax > 0.18 ? '깊이 들어왔다' : v / d.hpMax > 0.08 ? '베였다' : '스쳤다'}.`); }
  else if (d.kind === 'p') note(`${f.name}의 「${T.n}」이 ${d.name}에게 닿았다.`, 'mute');
  else if (r.k) note(`${f.name}의 「${T.n}」 — ${d.name} ${ga(many(r.k))} 쓰러졌다.`, 'mute');
  if (r.wound) note(r.wound, 'wd');
  if (d.kind === 'p' && d.hp <= 0) down(d);
}
function down(d) {
  note(`${ga(d.name)} 쓰러졌다.`, d.side === 'ally' ? 'wd' : 'good');
  if (d.side === 'foe') { S.kills++; if (/^twin/.test(d.id)) { const p = liveFoes().find(x => /^twin/.test(x.id)); if (p) { p.w *= 0.85; note(`짝을 잃은 ${p.name}의 합격이 깨졌다.`, 'mute'); } } }
}
// 내 수
function act(i) {
  if (S.over || S.paused) return;
  const L = slots(), sl = L[i]; if (!sl) return;
  const c = S.ctrl, key = sl.k + (sl.f ? sl.f.n : '');
  if ((c.cd[key] || 0) > S.t || (sl.cost || 0) > c.qi + 1e-9 || (sl.once && S.called)) return;
  c.cd[key] = S.t + cdOf(c, sl);
  c.qi = Math.max(0, c.qi - (sl.cost || 0) * (sl.t === '살' ? 1 : 0.6)); c.sta = Math.max(0, c.sta - ({ 공: 9, 변: 10, 살: 18, 수: 6, 경: 9 }[sl.t] || 6));
  pulse(i);
  if (sl.guard) {
    c.guard = { until: S.t + sl.guard * (c.wounds.다리 >= 2 && sl.t === '경' ? 0.7 : 1), t: sl.t === '경' ? '경' : '수' };
    if (sl.t === '경' && S.goal) { const best = Math.max(...liveFoes().filter(f => f.kind === 'p').map(f => f.w * f.spd).concat([0.01])); const p = clamp(0.55 + 0.5 * Math.log2(c.w * c.spd * (c.wounds.다리 >= 2 ? 0.6 : 1) / best), 0.25, 0.9); c.guard = null; if (R() < p) { S.dist = Math.min(S.goal, S.dist + 1); for (const f of liveFoes()) if (f.tele && !f.tele.chase) { f.tele = null; f.next = S.t + 700; } note(`「${sl.n}」 — 나무 사이로 몸을 날렸다. 거리가 벌어진다.`); } else note(`「${sl.n}」 — 뿌리에 발이 걸렸다.`, 'mute'); }
    else if (sl.k === 'wall') { S.wallUntil = S.t + sl.guard; note('방패를 세웠다. 대열이 단단해진다.', 'mute'); }
    else note(sl.t === '수' ? `「${sl.n}」의 자세로 칼을 세웠다.` : `「${sl.n}」 — 발끝에 힘을 모았다.`, 'mute');
    return;
  }
  if (sl.k === 'drum') { S.drumUntil = S.t + 6000; if (S.war) S.war.ma = clamp(S.war.ma + 8, 0, 100); note('북소리가 울렸다. 대열이 함성을 질렀다.', 'good'); return; }
  if (sl.k === 'spy') { S.spyUntil = S.t + 9000; note('첩자의 전갈 — 적의 돌진이 한참 전에 보인다.', 'good'); return; }
  if (sl.k === 'master') { S.called = 1; if (S.war) { S.war.duel = clamp(S.war.duel + 0.35, -1, 1); note('아껴 둔 고수들이 고개 위 명숙의 싸움으로 달려갔다.', 'good'); } else rival(); return; }
  if (sl.k === 'h') { if (S.squad && S.squad.n < S.squad.n0) { S.squad.n++; note('쓰러진 동료를 뒤로 끌어냈다. 오(伍)가 다시 한 사람을 얻었다.', 'good'); } else note('끌어낼 동료가 없다. 대열 뒤를 지켰다.', 'mute'); return; }
  const tgt = S.focus && alive(S.focus) ? S.focus : liveFoes().filter(f => !f.back)[0]; if (!tgt) return;
  if (S.goal && S.dist >= 2) { note('멀어서 닿지 않는다.', 'mute'); return; }
  if (LEAD) return order(sl, tgt);
  strikeBy(c, tgt, sl);
}
function strikeBy(a, tgt, sl) {
  const amb = a === S.ctrl && S.first && C.prep.includes('암습'); if (a === S.ctrl) S.first = false;
  let pow = sl.pow || 1;
  if (amb) pow *= 3;
  if (a.st.open > S.t) a.st.open = 0;
  const hits = sl.area && (tgt.kind === 'mob') ? liveFoes().filter(f => f.kind === 'mob').slice(0, 1 + sl.area) : [tgt];
  for (const d of hits) {
    const open2 = a.st.open > S.t || (d.tele && S.t - d.tele.start > 200);
    const miss = !amb && d.kind === 'p' && R() < clamp((open2 ? 0.08 : 0.3) + (d.realm - a.realm) * 0.07 + (a.wounds.머리 >= 2 ? 0.1 : 0) - (d.sta < 25 ? 0.1 : 0), 0.03, 0.6);
    if (miss) { note(open2 ? `「${sl.n}」 — ${ga(d.name)} 반 걸음 비켜섰다.` : `「${sl.n}」 — ${ga(d.name)} 칼을 세워 받아 냈다. 수를 내는 순간이 빈틈이다.`, 'mute'); continue; }
    const v = dmgOf(a, d, pow * (sl.area && d.kind === 'mob' ? 1.6 : 1) * (S.drumUntil > S.t ? 1.2 : 1));
    const r = hurt(d, v, a, /검|도|부/.test((a.main || {}).k || ''));
    if (a === S.ctrl) ink(d);
    const fr = d.kind === 'p' ? v / d.hpMax : 0;
    note(amb ? `숨어 있던 칼이다. 「${sl.n}」이 ${d.name}의 빈틈에 꽂혔다.` : d.kind === 'p' ? `${a === S.ctrl ? '' : a.name + '의 '}「${sl.n}」 — ${fr > 0.18 ? '깊이 파고들었다' : fr > 0.08 ? '제대로 들어갔다' : '닿았다'}.` : `「${sl.n}」 — ${d.name} ${r.k ? ga(many(r.k)) + ' 쓰러졌다' : '사이를 휩쓸었지만 쓰러뜨리지 못했다'}.`, a === S.ctrl ? '' : 'mute');
    if (r.wound) note(r.wound, 'wd');
    // 끊기: 기척이 차오르는 중에 크게 맞으면 수가 흩어진다
    if (d.tele && !d.tele.chase && (sl.t === '변' || sl.t === '살' || fr > 0.12) && R() < (sl.t === '변' ? 0.55 : 0.35)) { d.tele = null; d.next = S.t + 900; note(`${d.name}의 기세가 끊겼다.`, a === S.ctrl ? 'good' : 'mute'); }
    if (sl.fx === 'bleed' && d.kind === 'p') d.st.bleed = S.t + 6000;
    if (sl.fx === 'slow' || sl.fx === 'stun') d.st.slow = S.t + 5000;
    if (a === S.ctrl && C.prep.includes('독') && d.kind === 'p' && d.realm < 6) d.st.poison = 1;
    if (d.kind === 'p' && d.hp <= 0) down(d); else if (r.k) S.kills += r.k;
    if (a === S.ctrl) a.xp += 1;
  }
  if (a === S.ctrl && a.xp >= 14 + (a.woke || 0) * 12) insight(a);
}
// 부대 명령(지휘관·군사)
function order(sl, tgt) {
  const ours = liveAllies().filter(x => x.kind === 'unit');
  const mass = (u, d, pow) => { const k = Math.min(d.n, Math.round(Math.min(u.n, 40) * 0.08 * pow * Math.pow(u.w / d.w, 0.5) * (0.7 + R() * 0.6) * (S.drumUntil > S.t ? 1.25 : 1))); if (d.kind === 'p') { d.hp -= d.hpMax * Math.min(0.12, k * 0.012); if (d.hp <= 0) down(d); return 0; } d.n -= k; return k; };
  if (sl.k === 'charge') { let t = 0; for (const u of ours) t += mass(u, tgt, 1.3); for (const u of ours) u.n -= Math.round(u.n * 0.03 * R()); note(`모든 부대가 ${eul(tgt.name)} 덮쳤다! ${tgt.kind === 'p' ? `${ga(tgt.name)} 휘청인다` : `${ga(many(t))} 쓰러졌다`}.`); ink(tgt); return; }
  if (sl.k === 'arrow') { const u = ours.find(x => /궁|암기|창병/.test(x.name)) || ours[0]; const k = u ? mass(u, tgt, 0.9) : 0; tgt.st.slow = S.t + 6000; note(`화살비가 쏟아졌다. ${tgt.name}의 발이 묶였다${k ? ` — ${ga(many(k))} 쓰러졌다` : ''}.`); ink(tgt); return; }
  if (sl.k === 'ambush') { const k = mass({ n: 30, w: ww(3, 1) }, tgt, 1.4); if (tgt.tele) tgt.tele = null; tgt.next = S.t + 4000; note(`숲에서 화살이 날았다. ${tgt.name}의 걸음이 멈췄다${k ? ` — ${ga(many(k))} 쓰러졌다` : ''}.`, 'good'); ink(tgt); return; }
  if (sl.k === 'fire') { let t = 0; for (const d of liveFoes()) t += mass({ n: 40, w: ww(3, 1) }, d, S.wind ? 2.4 : 0.8); note(S.wind ? `바람을 등진 불길이 적진을 삼켰다. ${ga(many(t))} 쓰러졌다.` : `불길이 일었지만 바람이 없다. ${ga(many(t))} 쓰러졌을 뿐이다.`, S.wind ? 'good' : ''); S.wind = 0; return; }
}
function rival() { if (S.rivalIn) return; S.rivalIn = 1; const v = make(LEADSET[C.s] ? LEADSET[C.s].rival : 'sis', 'ally'); S.allies.push(v); v.next = S.t + 600; note(`<b>맞수</b> — ${ga(v.name)} 검을 뽑아 싸움판에 뛰어들었다.`, 'good'); }
// 동료·부대의 저절로 치는 손
function autoAct(a) {
  a.next = S.t + (a.kind === 'unit' ? 3000 : 2400 / Math.pow(a.spd, 0.4)) * (S.drumUntil > S.t ? 0.75 : 1) * (0.85 + R() * 0.3);
  const L = liveFoes(); if (!L.length) return;
  const tgt = S.focus && alive(S.focus) && R() < 0.6 ? S.focus : pick(L);
  if (a.kind === 'unit') { const k = Math.min(tgt.n || 0, Math.round(Math.min(a.n, 40) * 0.06 * Math.pow(a.w / tgt.w, 0.5) * (0.7 + R() * 0.6) * (S.drumUntil > S.t ? 1.25 : 1))); if (tgt.kind === 'p') { tgt.hp -= tgt.hpMax * Math.min(0.08, Math.min(a.n, 40) * 0.002); if (tgt.hp <= 0) down(tgt); } else tgt.n -= k; return; }
  const f = open(a.main, a.realm);
  const x = pick(f.length ? f : [{ n: '일격', pow: [1, 1, 1, 1] }]); const lv = clamp(Math.floor((a.realm - 1) / 2), 0, 3);
  strikeBy(a, tgt, { n: x.n, pow: (x.pow ? x.pow[lv] : 1) * 0.9, t: x.t, area: x.area });
}
function insight(c, why) {
  if ((c.woke || 0) >= 2 || (why === 'crisis' && c.crisis)) return; if (why === 'crisis') c.crisis = 1;
  c.woke = (c.woke || 0) + 1; c.xp = 0;
  const have = open(c.main, c.realm, c.bonus), nx = open(c.main, c.realm, (c.bonus || 0) + 1).find(f => !have.includes(f));
  if (nx && R() < 0.6) { c.bonus = (c.bonus || 0) + 1; c.grow.push(`깨달음 「${nx.n}」`); note(`<b>깨달음</b> — ${why === 'crisis' ? '죽음의 문턱에서' : '싸움 속에서'} 막혀 있던 길이 열렸다. 「${nx.n}」!`, 'grow'); }
  else if (c.stage < 2) { c.stage++; c.w = ww(c.realm, c.stage); c.grow.push(`경지 ${K.STAGES[c.stage]}`); note(`<b>깨달음</b> — 벽 하나가 무너졌다. ${K.REALMS[c.realm]} ${K.STAGES[c.stage]}.`, 'grow'); }
  else { c.grow.push('견식'); note('<b>깨달음</b> — 몸이 먼저 움직인다. 칼이 한결 빨라졌다.', 'grow'); c.spd *= 1.1; }
  flash('grow');
}

// ---------- 시계 ----------
let last = 0;
function tick(now) {
  if (S.over) return;
  const real = Math.min(250, now - (last || now)); last = now;
  if (!S.paused) step(real * (C.fast ? 4 : 1));
  draw();
  requestAnimationFrame(tick);
}
function step(dt) {
  S.t += dt;
  // 합(다섯 호흡)마다: 합류·전황·바람
  while (S.t >= (S.round + 1) * 5000) { S.round++; roundTick(); if (S.over) return; }
  for (const f of liveFoes()) { if (!f.tele && S.t >= (f.next || 0)) startTele(f); else if (f.tele && S.t >= f.tele.end) land(f); }
  for (const a of liveAllies()) if (a !== S.ctrl && !a.back && S.t >= (a.next || 0)) autoAct(a);
  // 몸: 기력은 돌아오고 독·피는 빠진다
  for (const f of S.allies.concat(S.foes)) {
    if (f.kind !== 'p' || !alive(f)) continue;
    f.sta = Math.min(100, f.sta + dt / 1000 * (f.wounds.몸통 >= 2 ? 3 : 6));
    if (f.st.poison) { f.hp -= f.hpMax * 0.012 * dt / 1000; if (f.hp <= 0) down(f); }
    if (f.st.bleed > S.t) { f.hp -= f.hpMax * 0.01 * dt / 1000; if (f.hp <= 0) down(f); }
    if (f.burst && S.t > f.burst) { f.burst = 0; f.spent = 1; f.hp = Math.min(f.hp, f.hpMax * 0.08); f.qi = 0; note(`회광반조가 꺼졌다. ${eun(f.name)} 무릎이 꺾였다.`, 'wd'); }
  }
  if (S.ctrl.sta < 25 && !S.tiredSaid) { S.tiredSaid = 1; note('숨이 턱에 닿는다. 손이 늦어진다.', 'wd'); } if (S.ctrl.sta > 50) S.tiredSaid = 0;
  checkEnd();
}
function roundTick() {
  // 빈자리 채우기
  for (const side of ['ally', 'foe']) { const L = side === 'ally' ? S.allies : S.foes; while (S.wait[side].length && L.filter(alive).length < CAP[side]) { const n = S.wait[side].shift(); L.push(n); n.next = S.t + 800; note(`${ga(n.name)} 빈자리로 들어섰다.`, 'mute'); } }
  if (!LEAD) for (const j of SC.join) if (j.round === S.round) {
    if (C.role === '병사' && j.side === 'foe' && !j.who.startsWith('mob:')) { note(`멀리서 ${K.CAST[j.who].name}의 깃발이 다른 대열을 찢고 들어갔다.`, 'mute'); continue; }
    const f = make(j.who, j.side); join(f, j.side); note(`<b>${j.side === 'ally' ? '지원' : '난입'}</b> — ${j.line}`, j.side === 'ally' ? 'good' : 'wd'); flash(j.side === 'ally' ? 'grow' : 'hurt');
    if (j.who === 'tang' && S.goal) for (const x of liveFoes()) { x.tele = null; x.next = S.t + 3000; }
  }
  if (LEAD) { const L = LEADSET[C.s]; if (S.round === L.bossAt) { const b = make(L.boss, 'foe'); b.next = S.t + 1500; S.foes.push(b); S.boss = b; note(`<b>적장</b> — ${b.ep ? `「${b.ep}」 ` : ''}${ga(b.name)} 직접 나섰다.`, 'wd'); rival(); } }
  if (C.role === '군사' && !S.wind && R() < 0.3) { S.wind = 1; note('바람이 바뀌었다. 등 뒤에서 분다.', 'good'); }
  if (S.war) {
    const w = S.war, pa = w.a * (0.6 + w.ma / 100), pf = w.f * (0.6 + w.mf / 100) * 1.2 / (1 + Math.min(0.3, S.kills * 0.02));
    const la = Math.round(pf * (0.03 + R() * 0.02)), lf = Math.round(pa * (0.03 + R() * 0.02));
    w.a = Math.max(0, w.a - la); w.f = Math.max(0, w.f - lf); w.ma = clamp(w.ma + (lf > la ? 2 : -2), 0, 100); w.mf = clamp(w.mf + (la > lf ? 2 : -2), 0, 100);
    if (!w.done) { w.duel = clamp(w.duel + (R() - 0.5) * 0.36, -1, 1); if (Math.abs(w.duel) >= 0.9) { w.done = w.duel > 0 ? 1 : -1; if (w.done > 0) { w.mf -= 25; note('<b>고개 위</b> — 맹상의 검이 흑풍노마의 어깨를 꿰뚫었다. 마교가 술렁인다.', 'good'); } else { w.ma -= 25; note('<b>고개 위</b> — 흑풍노마의 장력에 맹상이 밀려났다. 연합의 깃발이 흔들린다.', 'wd'); } } }
  }
}

// ---------- 그리기 ----------
const hpWord = f => { if (f.kind !== 'p') return `${many(f.n)} 남음`; const x = frac(f); return x > 0.85 ? '멀쩡하다' : x > 0.6 ? '숨이 조금 거칠다' : x > 0.35 ? '피를 흘린다' : x > 0.15 ? '비틀거린다' : x > 0 ? '쓰러지기 직전' : '쓰러졌다'; };
const qiWord = q => q >= 8.5 ? '가득' : q >= 6 ? '넉넉' : q >= 3.5 ? '절반' : q >= 1 ? '부족' : '고갈';
const staWord = s => s > 70 ? '숨이 고르다' : s > 40 ? '숨이 가쁘다' : s > 20 ? '숨이 턱에 닿는다' : '팔이 올라가지 않는다';
function note(t, cls) {
  S.log.push(t);
  const box = $('#flow'); if (!box) return;
  const p = document.createElement('p'); p.innerHTML = t; if (cls) p.className = cls; box.prepend(p);
  while (box.children.length > 7) box.lastChild.remove();
}
function buildButtons() {
  const L = slots();
  $('#hands').innerHTML = L.map((s, i) => `<button class="sk" data-i="${i}"><small>${i + 1}</small><b>${esc(s.n)}</b><span>${esc(s.v)}</span><i><i></i></i></button>`).join('');
  $('#hands').querySelectorAll('.sk').forEach(b => b.onclick = () => act(+b.dataset.i));
  S.btnKey = L.map(s => s.n).join();
}
function draw() {
  const L = slots();
  if (S.btnKey !== L.map(s => s.n).join()) buildButtons();
  const c = S.ctrl;
  $('#hands').querySelectorAll('.sk').forEach((b, i) => {
    const s = L[i]; const key = s.k + (s.f ? s.f.n : ''), until = c.cd[key] || 0, full = cdOf(c, s);
    const left = Math.max(0, until - S.t);
    b.querySelector('i i').style.width = `${(1 - left / full) * 100}%`;
    b.classList.toggle('cd', left > 0 || (s.cost || 0) > c.qi + 1e-9 || !!(s.once && S.called));
    b.querySelector('span').textContent = s.v;
  });
  // 기척: 가장 먼저 떨어질 수가 크게, 나머지는 작은 줄로
  const F = liveFoes();
  const tel = F.filter(f => f.tele).sort((a, b) => a.tele.end - b.tele.end);
  const head = tel[0];
  const late = c.wounds.머리 >= 2 ? 0.3 : 0;
  const seen = f => f.tele && (S.t - f.tele.start) / (f.tele.end - f.tele.start) >= (c.read[f.name + f.tele.n] ? 0 : late);
  $('#omen').innerHTML = head && seen(head) ? `${head.tele.chase ? `${ga(head.name)} 따라붙는다.` : `${head.name} — ${head.tele.line}. <em>「${esc(head.tele.n)}」</em>${head.tele.tgt && head.tele.tgt !== c && head.tele.tgt.kind === 'p' ? ` <small>${eul(head.tele.tgt.name)} 노린다</small>` : ''}`}` : F.length ? '<span class="calm">숨을 고른다. 아직 기척이 없다.</span>' : '';
  $('#lines').innerHTML = F.slice(0, 5).map(f => { const T = f.tele, x = T ? clamp((S.t - T.start) / (T.end - T.start), 0, 1) : 0; return `<li class="${f === S.focus ? 'on' : ''}${T && x > 0.75 ? ' near' : ''}" data-n="${S.foes.indexOf(f)}"><button>${esc(f.name)}</button><span>${hpWord(f)}</span><i><i style="width:${T && seen(f) ? (x * 100).toFixed(1) : 0}%"></i></i></li>`; }).join('') + (S.wait.foe.length ? `<li class="more">뒤에 ${many(S.wait.foe.reduce((n, f) => n + (f.n || 1), 0))} 더</li>` : '');
  $('#lines').querySelectorAll('li[data-n]').forEach(li => li.onclick = () => { S.focus = S.foes[+li.dataset.n]; });
  // 상대 그림: 초점의 적. 기척이 차오르면 먹이 짙어진다
  const fo = S.focus && alive(S.focus) ? S.focus : F[0]; S.focus = fo;
  const img = $('#foeImg'); if (fo && img.dataset.src !== fo.img) { img.src = fo.img; img.dataset.src = fo.img; }
  $('#ink').classList.toggle('near', !!(fo && fo.tele && (S.t - fo.tele.start) / (fo.tele.end - fo.tele.start) > 0.7));
  $('#ink').classList.toggle('none', !fo);
  // 나
  const wd = c.kind === 'p' ? Object.entries(c.wounds).filter(([, v]) => v).map(([p, v]) => `${p} ${['', '경상', '중상', '절단'][v]}`) : [];
  $('#me').innerHTML = LEAD ? `<b>${esc(c.name)}</b> <span>${liveAllies().filter(x => x.kind === 'unit' || x.kind === 'p').filter(x => !x.back).map(x => `${esc(x.name)} ${hpWord(x)}`).join(' · ')}</span>`
    : `<b>${esc(c.name)}</b> <span>${hpWord(c)} · 내공 ${qiWord(c.qi)} · ${staWord(c.sta)}${c.burst ? ' · 회광반조' : ''}</span>${wd.length ? `<em>${wd.join(' · ')}</em>` : ''}`;
  const mates = liveAllies().filter(x => x !== c && !x.back && !LEAD);
  $('#mates').textContent = mates.length ? '곁 — ' + mates.map(x => `${x.name} ${hpWord(x)}`).join(' · ') : '';
  // 위 한 줄: 전황·거리·합
  let top = '';
  if (S.war) { const w = S.war, r = (w.a * (0.6 + w.ma / 100)) / Math.max(1, w.f * (0.6 + w.mf / 100) * 1.2); top = `${SC.armies.ally.name} ${many(w.a)} · ${SC.armies.foe.name} ${many(w.f)} — ${r > 1.4 ? '크게 우세' : r > 1.1 ? '우세' : r > 0.9 ? '팽팽' : r > 0.65 ? '열세' : '크게 열세'}. 고개 위 맹상과 흑풍노마는 ${w.done ? (w.done > 0 ? '맹상이 이겼다' : '맹상이 밀려났다') : w.duel > 0.3 ? '맹상이 앞선다' : w.duel < -0.3 ? '흑풍노마가 앞선다' : '팽팽하다'}.`; }
  else if (S.goal) top = `나루까지 — ${S.dist >= S.goal ? '닿았다' : S.dist <= 0 ? '등 뒤에 붙었다' : S.dist <= 1 ? '손이 닿는 거리' : S.dist >= S.goal - 1 ? '나루가 보인다' : '숲 한가운데'}`;
  if (C.role === '군사') top += `${top ? ' · ' : ''}${S.wind ? '바람이 등 뒤에서 분다' : '바람이 없다'}`;
  $('#state').textContent = top;
  $('#round').textContent = `${['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][S.round] || '여러'} 번째 호흡`;
  // 아래 작은 줄: 소지품·비상수
  const extra = [];
  if (!LEAD) for (const [k, n] of Object.entries(S.items)) if (n > 0 && ['금창약', '소환단', '해독단', '연막탄'].includes(k)) extra.push(`<button data-it="${k}">${k} ${many(n)}</button>`);
  if (!LEAD && SC.lethal && !c.spent && !c.burst && c.hp < c.hpMax * 0.35 && C.role === '무인') extra.push('<button data-b="1" class="hot">목숨을 건다</button>');
  extra.push(`<button data-r="1">${C.s === 'spar' ? '패배를 인정한다' : LEAD ? '퇴각' : '물러선다'}</button>`);
  extra.push(`<button data-p="1">${S.paused ? '이어 간다' : '멈춤'}</button>`);
  const ek = extra.join('');
  if (S.extraKey !== ek) { S.extraKey = ek; $('#extra').innerHTML = ek; $('#extra').querySelectorAll('button').forEach(b => b.onclick = () => extraAct(b.dataset)); }
}
function extraAct(d) {
  if (S.over) return;
  if (d.p) { S.paused = !S.paused; document.body.classList.toggle('paused', S.paused); return; }
  if (S.paused) return;
  const c = S.ctrl;
  if (d.it) { S.items[d.it]--; const fx = K.ITEMS[d.it].fx; if (fx === 'stanch') { c.st.bleed = 0; c.hp = Math.min(c.hpMax, c.hp + c.hpMax * 0.12); note('금창약을 발랐다. 피가 멎었다.', 'good'); } if (fx === 'qi') { c.qi = Math.min(10, c.qi + 2.5); note('소환단을 삼켰다. 단전에 기운이 돈다.', 'good'); } if (fx === 'cure') { c.st.poison = 0; note('해독단을 삼켰다.', 'good'); } if (fx === 'smoke') { c.guard = { until: S.t + 2500, t: '경' }; if (S.goal) S.dist = Math.min(S.goal, S.dist + 1); note('연막이 퍼졌다. 사방이 뿌옇다.', 'good'); } return; }
  if (d.b) { c.burst = S.t + 10000; c.qi = 10; c.sta = 100; c.burstUsed = 1; note('<b>목숨을 걸었다.</b> 회광반조 — 꺼져 가던 기운이 마지막으로 타오른다.', 'grow'); flash('grow'); return; }
  if (d.r) {
    if (C.s === 'spar') return end(false, '패배를 인정했다');
    if (LEAD) return end(false, '전군을 물렸다');
    const best = Math.max(...liveFoes().map(f => f.w * f.spd));
    if (R() < clamp(0.35 + 0.4 * Math.log2(c.w * c.spd / best), 0.08, 0.85)) return end(false, '빠져나왔다');
    note('빠져나갈 틈이 없다.', 'mute');
  }
}
document.addEventListener('keydown', e => {
  if (S.over) return;
  if (/^[1-4]$/.test(e.key)) act(+e.key - 1);
  else if (e.key === ' ') { e.preventDefault(); extraAct({ p: 1 }); }
  else if (e.key === 'Tab') { e.preventDefault(); const F = liveFoes(); if (F.length) S.focus = F[(F.indexOf(S.focus) + 1) % F.length]; }
});
// 연출
function flash(k) { const f = $('#fx'); f.className = 'fx ' + k; void f.offsetWidth; f.classList.add('on'); }
function shake() { const a = $('#app'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); }
function ink(d) { if (d !== S.focus) return; const b = document.createElement('i'); b.className = 'blot'; b.style.left = `${30 + R() * 40}%`; b.style.top = `${18 + R() * 40}%`; $('#ink').appendChild(b); setTimeout(() => b.remove(), 1200); }
function pulse(i) { const b = $('#hands').children[i]; if (!b) return; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); }

// ---------- 끝 ----------
function checkEnd() {
  if (S.over) return;
  const h = S.hero;
  if (S.goal && S.dist >= S.goal) return end(true, '나루에 닿았다');
  if (C.s === 'spar') { const f = S.foes[0]; if (f.hp < f.hpMax * 0.3) { note(`${ga(f.name)} 검을 내렸다. 「내가 졌소.」`, 'good'); return end(true, '비무에서 이겼다'); } if (h.hp < h.hpMax * 0.3) return end(false, '비무에서 졌다'); }
  if (!LEAD && !alive(h)) return end(false, '쓰러졌다');
  if (LEAD && !liveAllies().filter(x => !x.back).length) return end(false, '부대가 무너졌다');
  if (S.war) { const w = S.war; if (w.mf <= 10 || w.f <= w.f0 * 0.35) return end(true, '마교가 물러났다'); if (w.ma <= 10 || w.a <= w.a0 * 0.35) return end(false, '연합이 무너졌다'); }
  if (C.s === 'melee' && !LEAD && !liveFoes().some(f => f.id === 'chief')) return end(true, '채주가 쓰러지자 졸개들이 흩어졌다');
  if (LEAD && S.boss && !alive(S.boss)) return end(true, '적장이 쓰러지자 대열이 무너졌다');
  if (!liveFoes().length && !S.wait.foe.length && !(S.war && S.round < 3)) return end(true, '눈앞의 적이 모두 쓰러졌다');
  if (S.round >= 30) return end(S.war ? S.war.a * (0.6 + S.war.ma / 100) > S.war.f * (0.6 + S.war.mf / 100) : frac(h) > Math.max(...liveFoes().map(frac)), '해가 졌다. 서로 물러섰다');
}
function end(won, how) {
  if (S.over) return; S.over = true; draw();
  const h = S.hero, w = h.wounds, parts = Object.entries(w).filter(([, v]) => v).map(([p, v]) => `${p} ${['', '경상', '중상', '절단'][v]}`);
  let seasons = 0; for (const v of Object.values(w)) seasons = Math.max(seasons, v >= 3 ? 2 : v >= 2 ? 1 : 0); if (h.burstUsed) seasons = Math.max(seasons, 2);
  window.KH_RESULT = { won, how, wounds: parts, qiLeft: h.qi, growth: h.grow.slice(), seasons, cut: w.오른팔 >= 3 || w.왼팔 >= 3, rounds: S.round, scene: SC.n, role: C.role, engine: 'cooldown' };
  $('#result').innerHTML = `<div class="in"><h2>${won ? '이겼다' : '졌다'}</h2><p class="how">${esc(how)}.</p>
  <p class="rows">${[parts.length ? `상처 — ${parts.join(', ')}` : '상처 없음', `내공 ${qiWord(h.qi)}`, h.grow.length ? `얻은 것 — ${h.grow.join(', ')}` : '', seasons ? `${['', '한', '두'][seasons]} 계절 요양` : '요양 필요 없음', h.burstUsed ? '단전이 상해 내공 두 해치를 잃는다' : ''].filter(Boolean).map(esc).join('<br>')}</p>
  <p class="go"><a href="${location.pathname}${location.search.replace(/([?&])seed=\d+&?/, '$1')}">다시</a> <a href="../">여섯 전투</a></p></div>`;
  $('#result').hidden = false;
}

// ---------- 시작 ----------
build();
document.title = `호흡 사이 · ${SC.n}`;
$('#scene').textContent = `${SC.n} · ${SC.sub}`;
note(SC.open);
if (C.prep.length) note(`준비 — ${C.prep.map(p => K.PREPS[p]).join(' ')}`, 'mute');
note(LEAD ? (C.role === '군사' ? '진 뒤 막하. 계책은 오래 걸리고, 때를 맞추면 크다.' : '깃발 아래. 적의 돌진이 보이면 방진을 세워라.') : '기척이 차오르면 흘리거나 몸을 빼라. 숫자 1~4, 멈춤은 띄어쓰기.', 'mute');
window.__breath = { S, C, step, act };
requestAnimationFrame(tick);
})();
