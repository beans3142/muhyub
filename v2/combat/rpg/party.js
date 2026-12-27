// 협객 일행 — RPG 메이커식 정면 일행 전투. 일행 넷의 명령을 차례로 넣고, 한 라운드를 빠르기 순으로 푼다.
// 설계 docs/archive/history/combat-v3-design.md 5-3. 공유 코어를 쓰지 않는다: 이 엔진의 판정은 「공격·방어·빠르기·명중」 수치와 대상 범위(하나·한 줄·모두)다.
(function () {
const K = window.KH;
const $ = s => document.querySelector(s);
const ROOT = '../../../';
const wait = ms => new Promise(r => setTimeout(r, FAST ? 0 : ms));
// ---------- 말 ----------
const jong = w => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 : 0; };
const P = (w, a, b) => w + (jong(w) ? a : b);
const ga = w => P(w, '이', '가'), eul = w => P(w, '을', '를'), eun = w => P(w, '은', '는'), ro = w => w + (jong(w) && jong(w) !== 8 ? '으로' : '로');
const q = n => `「${n}」`, qeul = n => q(n) + (jong(n) ? '을' : '를');
const NUM = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const word = n => n <= 10 ? NUM[n] || '없음' : n < 100 ? TENS[Math.floor(n / 10)] + (NUM[n % 10] || '') : n < 1000 ? `${'일이삼사오육칠팔구'[Math.floor(n / 100) - 1].replace('일', '')}백여` : `${'일이삼사오육칠팔구'[Math.floor(n / 1000) - 1].replace('일', '')}천여`;
const TAG = '갑을병정무기경신임계';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let seed = 0;
const rnd = () => { if (!seed) return Math.random(); seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return ((seed >>> 0) % 100000) / 100000; };
const pick = l => l[Math.floor(rnd() * l.length)];

// ---------- 설정 ----------
const QS = new URLSearchParams(location.search);
const rs = v => { if (!v) return null; const [r, s] = v.split('.').map(Number); return { r: clamp(r | 0, 1, 8), s: clamp(s | 0, 0, 2) }; };
const C = { s: K.SCENES[QS.get('s')] ? QS.get('s') : 'gang', role: QS.get('role') || '무인', sex: QS.get('sex') === 'f' ? 'f' : 'm', me: rs(QS.get('me')) || { r: 3, s: 1 }, foe: rs(QS.get('foe')), prep: (QS.get('prep') || '').split(',').filter(p => K.PREPS[p] && p !== '없음') };
if (!K.ROLES[C.role] || !K.ROLES[C.role].scenes.includes(C.s)) C.role = '무인';
const FAST = QS.get('fast') === '1';
seed = (+QS.get('seed') || 0) * 2654435761 >>> 0;
const SC = K.SCENES[C.s];

// ---------- 무인 ----------
// 무공 갈래: 창의 탭. 병기·권각·신법·심법
const TAB = k => /검|도|부|창|봉|편|조|암기/.test(k) ? '병기' : /권|장|지|각|수/.test(k) ? '권각' : '신법';
const TABS = ['병기', '권각', '신법', '심법'];
const ww = (r, s) => K.MULT[r] * K.STAGE_MUL[s];
let uid = 0;
// 경지에 따라 어디까지 열렸나(나머지 초식은 목록에 잠긴 채 보인다)
const reach = (art, r, s) => Math.max(1, Math.round(art.max * clamp(0.16 + r * 0.1 + s * 0.04, 0.2, 1)));
function fighter(id, side, r, s, extra = {}) {
  if (id === 'sis') id = C.sex === 'f' ? 'sisM' : 'sisF';
  const c = K.CAST[id], t = c.tilt || {};
  const pw = ww(r, s);
  const f = { uid: ++uid, id, side, name: extra.name || c.name, ep: c.ep || '', title: c.title, img: ROOT + K.IMG + c.img + '.webp', r, s, pw, weapon: c.weapon, named: !!c.named,
    hpMax: Math.round(100 * Math.sqrt(pw) * (t.골 || 1)), atk: pw * (t.힘 || 1), def: pw * (t.골 || 1), spd: Math.sqrt(pw) * (t.속 || 1), skill: (t.교 || 1),
    qi: 10, sta: 100, st: {}, wound: { 머리: 0, 몸통: 0, 왼팔: 0, 오른팔: 0, 다리: 0 }, xp: 0, seen: {}, read: {}, learned: [], arts: [] };
  f.hp = f.hpMax;
  for (const [n] of c.arts) {
    const a = K.ARTS[n]; const top = reach(a, r, s);
    const tab = a.role === '경신' ? '신법' : TAB(a.k);
    f.arts.push({ n: a.n, k: a.k, tab, forms: (a.forms || []).map(x => ({ ...x, art: a.n, k: a.k, tab, mv: a.role === '경신', open: x.at <= top })) });
  }
  if (c.heart) { const h = K.ARTS[c.heart[0]]; f.heart = h.n; f.arts.push({ n: h.n, tab: '심법', forms: [
    { n: '운기조식', t: '수', tab: '심법', art: h.n, desc: `${q(h.n)}으로 기를 한 바퀴 돌린다. 한 합을 쉬고 내공을 조금 되찾는다.`, cost: 0, heal: 'qi', open: true },
    { n: '기를 끌어올린다', t: '변', tab: '심법', art: h.n, desc: `${q(h.n)}의 기운을 끌어올려 세 합 동안 손이 무거워진다.`, cost: 1, buff: 'atk', open: r >= 3 },
  ] }); }
  return f;
}
function mook(kind, i, side, rTop) {
  const m = K.MOBS[kind], r = Math.min(m.realm, rTop || 8), pw = ww(r, m.stage) * 0.8;
  const a = K.ARTS[m.art[0]];
  return { uid: ++uid, mob: kind, side, name: `${m.name} ${TAG[i % 10]}`, img: ROOT + K.IMG + m.img[i % m.img.length] + '.webp', r, s: m.stage, pw, weapon: m.weapon,
    hpMax: Math.round(100 * Math.sqrt(pw) * 0.45), atk: pw * 0.85, def: pw * 0.8, spd: Math.sqrt(pw) * (0.9 + rnd() * 0.2), skill: 0.9, qi: 10, sta: 100, st: {}, wound: { 머리: 0, 몸통: 0, 왼팔: 0, 오른팔: 0, 다리: 0 }, seen: {}, read: {},
    arts: [{ n: a.n, tab: TAB(a.k), forms: (a.forms || []).filter(x => x.at <= reach(a, r, m.stage)).map(x => ({ ...x, art: a.n, k: a.k, open: true })) }], get hp() { return this._hp == null ? this.hpMax : this._hp; }, set hp(v) { this._hp = v; } };
}
// 부대(지휘관·군사): 사람 수가 곧 기혈
function unit(name, men, r, side, img, kind) { const pw = ww(r, 0); return { uid: ++uid, unit: kind || '보병', side, name, img: ROOT + K.IMG + img + '.webp', r, s: 0, pw, men, men0: men, hpMax: men, hp: men, atk: pw, def: pw, spd: Math.sqrt(pw) * (kind === '기마' ? 1.4 : kind === '궁수' ? 1.1 : 1), skill: 1, qi: 10, sta: 100, st: {}, wound: {}, seen: {}, read: {}, arts: [] }; }
const alive = f => f && f.hp > 0;
const allForms = f => f.arts.flatMap(a => a.forms);
const usable = (f, x) => x.open && (x.cost || 0) <= f.qi + 1e-9 && !(x.tab === '병기' && f.wound.오른팔 >= 3);

// ---------- 판 ----------
const G = { round: 0, party: [], foes: [], bench: [], queue: [], items: {}, over: false, tide: 0, wave: 0, log: [], cmdIdx: 0, sel: 0, mode: 'party' };
for (const [n, it] of Object.entries(K.ITEMS)) G.items[n] = it.n;
function build() {
  const me = C.me, fr = C.foe || { r: clamp(me.r + (SC.foeRel || 0), 1, 8), s: null };
  const heroId = C.sex === 'f' ? 'heroF' : 'heroM';
  const foeOf = id => { if (id.startsWith('mob:')) { const [, k, n] = id.split(':'); return Array.from({ length: +n }, (_, i) => mook(k, (G.tag[k] = (G.tag[k] || 0) + 1) - 1, 'foe', fr.r)); } const c = K.CAST[id]; return [fighter(id, 'foe', c.named ? c.realm : fr.r, c.named ? c.stage : fr.s != null ? fr.s : c.stage)]; };
  const allyOf = id => { if (id.startsWith('mob:')) { const [, k, n] = id.split(':'); return Array.from({ length: Math.min(+n, 3) }, (_, i) => { const m = mook(k, (G.tag[k] = (G.tag[k] || 0) + 1) - 1, 'ally', me.r); m.hp = m.hpMax = Math.round(m.hpMax * 1.6); return m; }); } const c = K.CAST[id === 'sis' ? 'sisM' : id]; return [fighter(id, 'ally', c.named ? c.realm : id === 'tang' ? Math.min(8, me.r + 1) : me.r, c.named ? c.stage : Math.max(0, me.s - 1))]; };
  G.tag = {}; G.foeOf = foeOf; G.allyOf = allyOf;
  if (C.role === '지휘관' || C.role === '군사') {
    const melee = C.s === 'melee';
    const our = melee ? [['화산 제자', 12, 2, 'P_m2_2_sect', '보병'], ['마을 장정', 30, 1, 'C28_2', '창병'], ['연합 궁수', 10, 2, 'C07f', '궁수']] : [['화산 검진대', 120, 3, 'P_m2_2_sect', '보병'], ['연합 창병대', 300, 2, 'C07', '창병'], ['당가 암기대', 80, 3, 'C16f', '궁수'], ['남궁 기마대', 100, 3, 'C04', '기마']];
    G.party = our.map(([n, m, r, img, k]) => unit(n, m, r, 'ally', img, k));
    if (C.role === '군사') G.party = [fighter(heroId, 'ally', me.r, me.s), ...G.party.slice(0, 3)];
    const their = melee ? [['흑웅채 졸개 무리', 40, 1, 'C13', '보병'], ['흑웅채 도끼잡이', 25, 1, 'C13_2', '보병'], ['흑웅채 활잡이', 15, 1, 'C13_3', '궁수']] : [['마교 선봉대', 300, 2, 'C10', '보병'], ['혈교 궁수대', 150, 2, 'C10f', '궁수'], ['천마 기마대', 120, 3, 'C11m', '기마']];
    G.foes = their.map(([n, m, r, img, k]) => unit(n, m, r, 'foe', img, k));
    G.chief = melee ? fighter('chief', 'foe', 3, 2) : fighter('captain', 'foe', 4, 1);
    G.chiefAt = melee ? 4 : 5;
  } else {
    G.party.push(fighter(heroId, 'ally', C.role === '병사' ? Math.min(me.r, 2) : me.r, C.role === '병사' ? Math.min(me.s, 1) : me.s));
    if (C.role === '병사') { for (let i = 0; i < 3; i++) { const m = mook('leaguer', i, 'ally', 2); m.name = `같은 오의 ${['장삼', '이사', '왕오'][i]}`; m.hp = m.hpMax = Math.round(m.hpMax * 1.6); G.party.push(m); } }
    for (const id of SC.ally) G.party.push(...allyOf(id));
    for (const id of SC.foe) G.foes.push(...foeOf(id));
    if (G.party.length > 4) G.bench.push(...G.party.splice(4));
  }
  if (SC.armies) G.war = { a: SC.armies.ally.n, f: SC.armies.foe.n, duel: 0, done: null };
  if (C.s === 'chase') { G.dist = SC.distance; G.goal = SC.goal; }
  G.hero = G.party[0];
}

// ---------- 판정 ----------
// 피해는 상대 기혈 기준의 몫: 같은 무위라면 평타 일곱 번 안팎에 쓰러진다. 무위 차가 크면 몫이 급히 커진다
const powOf = (f, x) => { if (!x.pow) return 1; const lv = clamp(Math.floor((f.r - 1) / 2), 0, 3); return x.pow[lv] * (x.hits ? x.hits[lv] : 1) / 1.6; };
function damage(a, d, x, ctx = {}) {
  const ratio = a.pw / d.pw;
  let m = Math.pow(ratio, ratio >= 1 ? 1.15 : 1.35) * powOf(a, x) * (a.atk / a.pw) / (d.def / d.pw);
  if (a.st.atk) m *= 1.3; if (d.st.guard) m *= 0.45; if (a.st.burst) m *= 2.2; if (d.st.awe) m *= 1.1; if (a.st.awe) m *= 0.8;
  if (a.sta < 20) m *= 0.7; // 탈진
  if (a.wound.오른팔 >= 2 && x.tab === '병기') m *= a.wound.오른팔 >= 3 ? 0.55 : 0.75;
  // 강기: 초절정부터. 막는 쪽에 강기가 없으면 방어를 꿰뚫는다
  const gang = x.q && a.r >= 5; if (gang && d.r < 5) m *= 1.45;
  if (d.read && x.n && d.read[x.n]) m *= 0.5;
  if (a.unit && d.unit) m = (a.hp / Math.max(1, a.hpMax)) * 0.5 + 0.5;
  const crit = ctx.crit || rnd() < 0.06 + (a.skill - 1) * 0.2;
  let v = (d.unit ? d.hpMax * 0.07 * (a.unit ? (a.men / Math.max(10, d.men0)) * 2.2 * a.pw / d.pw : Math.sqrt(a.pw / d.pw) * 0.5) : d.hpMax / 7) * m * (0.8 + rnd() * 0.4) * (crit ? 1.8 : 1) * (ctx.mul || 1);
  if (a.unit && d.unit) v *= powOf(a, x) || 1;
  return { v: Math.max(1, Math.round(v)), crit, gang };
}
const hitChance = (a, d, x) => clamp(0.9 + (a.r - d.r) * 0.04 + (a.skill - d.skill) * 0.3 - (d.st.eva ? 0.25 : 0) - (d.wound.다리 >= 2 ? -0.08 : 0) + (C.prep.includes('지형') && G.round <= 3 && a.side === 'ally' ? 0.08 : 0) - (a.wound.머리 >= 2 ? 0.1 : 0), 0.3, 0.99);
const PARTS = [['몸통', 32], ['오른팔', 20], ['왼팔', 14], ['다리', 20], ['머리', 14]];
function wound(d, big, edged) {
  if (d.mob || d.unit) return null;
  let x = rnd() * 100, part = '몸통'; for (const [p, w] of PARTS) if ((x -= w) < 0) { part = p; break; }
  const cur = d.wound[part]; let nv = cur + 1;
  if (nv >= 3 && !(/팔/.test(part) && edged && big && SC.lethal && rnd() < 0.5)) nv = 2;
  if (nv === cur) return null; d.wound[part] = nv;
  if (part === '다리' && nv >= 2) d.spd *= 0.7;
  return { part, nv };
}
const WL = { 1: '다침', 2: '중상', 3: '잘려 나감' };
const sayW = (d, w) => w.nv >= 3 ? `${d.name}의 ${w.part}${w.part.endsWith('팔') ? '이' : '가'} 잘려 나갔다!` : `${d.name}의 ${w.part}에 ${w.nv >= 2 ? '깊은 상처' : '상처'}.`;
const hurtWord = (v, d, crit) => crit ? '치명' : v >= d.hpMax * 0.26 ? '깊이 베임' : v >= d.hpMax * 0.12 ? '베임' : '스침';

// ---------- 화면 ----------
// 기혈은 게이지가 아니라 말과 가는 선 하나. 위태로울 때만 붉어진다
const STATE = f => { const x = f.hp / f.hpMax; return f.hp <= 0 ? '쓰러졌다' : x > 0.85 ? '멀쩡하다' : x > 0.6 ? '다쳤다' : x > 0.3 ? '비틀거린다' : '위태롭다'; };
function line(f) { const x = clamp(f.hp / f.hpMax, 0, 1); return `<i class="ln${x <= 0.3 ? ' low' : ''}"><b style="width:${(x * 100).toFixed(1)}%"></b></i>`; }
const QIW = q => q >= 8.5 ? '가득' : q >= 6 ? '넉넉' : q >= 3.5 ? '절반' : q >= 1 ? '부족' : '고갈';
const COSTW = c => c <= 0 ? '' : c < 0.5 ? '적음' : c < 0.9 ? '보통' : c < 2 ? '큼' : '매우 큼';
const ICON = { bleed: ['血', '출혈'], poison: ['毒', '중독'], stun: ['點', '혈도가 막힘'], eva: ['影', '몸이 가벼움'], guard: ['守', '막는 중'], atk: ['氣', '기를 끌어올림'], awe: ['威', '기세에 눌림'], burst: ['命', '회광반조'], read: ['眼', '간파'], tired: ['疲', '탈진'], prep: ['策', '계책 준비'] };
const icons = f => Object.keys(f.st).filter(k => f.st[k] && ICON[k]).concat(f.sta < 20 ? ['tired'] : []).concat(Object.keys(f.read || {}).length ? ['read'] : []).map(k => `<em title="${ICON[k][1]}">${ICON[k][0]}</em>`).join('');
const woundLine = f => Object.entries(f.wound || {}).filter(([, v]) => v).map(([p, v]) => `<span class="w${v}">${p}${v >= 3 ? ' 잃음' : v >= 2 ? ' 중상' : ''}</span>`).join('');
function drawParty() {
  $('#party').innerHTML = G.party.map((f, i) => `<div class="pm${alive(f) ? '' : ' ko'}${G.mode !== 'busy' && i === G.cmdIdx && G.mode !== 'party' ? ' cur' : ''}" data-u="${f.uid}">
    <img src="${f.img}" alt=""><div class="pi"><div class="nm"><b>${f.name}</b><small>${f.unit ? `${word(f.hp)} 명` : `${K.REALMS[f.r]} ${K.STAGES[f.s]}`}</small></div><div class="hpw"><span class="${f.hp <= f.hpMax * 0.3 ? 'low' : ''}">${STATE(f)}</span>${line(f)}</div>${f.unit ? '<div></div>' : `<div class="qi"><span>내공</span><b class="q${QIW(f.qi) === '부족' || QIW(f.qi) === '고갈' ? ' low' : ''}">${QIW(f.qi)}</b></div>`}<div class="ic">${icons(f)}${woundLine(f)}</div></div></div>`).join('');
}
function drawFoes() {
  const box = $('#foes'); const vis = G.foes.filter(alive).slice(0, 6);
  const more = G.foes.filter(alive).length - vis.length;
  box.innerHTML = vis.map((f, i) => `<div class="foe${f.named || f.ep ? ' boss' : ''}${f.mob ? ' mook' : ''}${G.pickFoe && G.sel === i ? ' sel' : ''}" data-u="${f.uid}" data-i="${i}"><img src="${f.img}" alt=""><div class="fn">${f.ep ? `<em>${f.ep}</em>` : ''}${f.name}<small class="${f.hp <= f.hpMax * 0.3 ? 'low' : ''}">${f.unit ? `${word(f.hp)} 명 · ` : ''}${STATE(f)}</small></div><div class="ic">${icons(f)}</div></div>`).join('') + (more > 0 ? `<div class="more">뒤에 ${word(more)}</div>` : '');
  box.querySelectorAll('.foe').forEach(el => el.onclick = () => { if (G.pickFoe) { G.sel = +el.dataset.i; G.pickFoe(vis[G.sel]); } });
}
function drawTide() {
  const t = $('#tide');
  if (G.war) { t.hidden = false; const w = G.war; t.innerHTML = `<span>${SC.armies.ally.name} ${word(w.a)}</span><i><b style="width:${clamp(50 + G.tide / 2, 0, 100)}%"></b></i><span>${SC.armies.foe.name} ${word(w.f)}</span><small>${['선봉', '둘째 물결', '적장'][Math.min(G.wave, 2)]} · 고개 위 맹상과 흑풍노마 — ${w.done ? (w.done === 'a' ? '맹상이 이겼다' : '맹상이 밀려났다') : w.duel > 0.3 ? '맹상이 앞선다' : w.duel < -0.3 ? '흑풍노마가 앞선다' : '팽팽하다'}</small>`; }
  else if (G.goal) { t.hidden = false; t.innerHTML = `<span>추격자</span><i class="road"><b style="left:${G.dist / G.goal * 100}%"></b></i><span>나루</span><small>${G.dist >= G.goal - 1 ? '나루가 보인다' : G.dist <= 1 ? '숨소리가 등 뒤에서 들린다' : '숲길을 달린다'}</small>`; }
  else t.hidden = true;
}
function draw() { drawParty(); drawFoes(); drawTide(); }
function msg(t) { $('#msg').innerHTML = t; G.log.push(t.replace(/<[^>]+>/g, '')); }
function pop(f, text, cls) {
  const el = document.querySelector(`[data-u="${f.uid}"]`); if (!el) return;
  const r = el.getBoundingClientRect(), s = $('#stage').getBoundingClientRect();
  const p = document.createElement('div'); p.className = 'pop ' + (cls || ''); p.textContent = text;
  p.style.left = (r.left - s.left + r.width / 2) + 'px'; p.style.top = (r.top - s.top + (f.side === 'foe' ? r.height * 0.35 : 0)) + 'px';
  $('#pops').appendChild(p); setTimeout(() => p.remove(), 1100);
  el.classList.remove('hit'); void el.offsetWidth; if (cls !== 'heal' && cls !== 'miss') el.classList.add('hit');
}
function flash(el) { if (!el) return; el.classList.remove('act'); void el.offsetWidth; el.classList.add('act'); }

// ---------- 명령 ----------
const isLead = () => C.role === '지휘관' || C.role === '군사';
function cmdList(f) {
  if (f.unit) return [['명령', 'order'], ['막아 선다', 'guard']];
  const fourth = C.role === '병사' && f === G.hero ? ['대열', 'rank'] : SC.lethal && f.hp < f.hpMax * 0.3 && !f.spent ? ['목숨을 건다', 'burst'] : ['막는다', 'guard'];
  return [['싸운다', 'attack'], [C.role === '군사' && f === G.hero ? '계책' : '무공', 'skill'], ['소지품', 'item'], fourth];
}
function openParty() {
  G.mode = 'party'; G.sel = 0; draw();
  const opts = G.goal && G.dist > 0 && !G.caught ? [['달린다', 'run'], ['맞선다', 'fight']] : [['싸운다', 'fight'], [C.s === 'spar' ? '패배를 인정한다' : '달아난다', 'flee'], ...(FAST ? [] : [[G.auto ? '맡기기 끄기' : '일행에게 맡긴다', 'auto']])];
  menu(opts.map(([t, k]) => ({ t, k })), o => {
    if (o.k === 'fight') { if (G.goal && G.dist > 0) { G.caught = 1; } G.acts = []; G.cmdIdx = -1; return nextActor(); }
    if (o.k === 'run') { G.acts = [{ f: G.hero, kind: 'run' }]; return resolve(); }
    if (o.k === 'flee') return tryFlee();
    if (o.k === 'auto') { G.auto = !G.auto; return openParty(); }
  });
}
function nextActor() {
  do { G.cmdIdx++; } while (G.cmdIdx < G.party.length && (!alive(G.party[G.cmdIdx]) || G.party[G.cmdIdx].st.stun));
  if (G.cmdIdx >= G.party.length) return resolve();
  const f = G.party[G.cmdIdx];
  if (G.auto && f !== G.hero) { G.acts.push(aiAct(f, G.foes, G.party)); return nextActor(); }
  G.mode = 'actor'; draw();
  menu(cmdList(f).map(([t, k]) => ({ t, k })), o => {
    if (o.k === 'attack') return pickFoe(t => { G.acts.push({ f, kind: 'form', x: BASIC, t }); nextActor(); });
    if (o.k === 'guard') { G.acts.push({ f, kind: 'guard' }); return nextActor(); }
    if (o.k === 'burst') { G.acts.push({ f, kind: 'burst' }); return nextActor(); }
    if (o.k === 'skill') return f === G.hero && C.role === '군사' ? openPloys(f) : openSkills(f);
    if (o.k === 'order') return openOrders(f);
    if (o.k === 'item') return openItems(f);
    if (o.k === 'rank') return menu(K.SOLDIER.map((s, i) => ({ t: s.n, sub: s.line, k: i })), s => { G.acts.push({ f, kind: 'rank', i: s.k }); nextActor(); }, () => nextActor0());
  }, G.cmdIdx > 0 ? () => { G.acts.pop(); G.cmdIdx -= 2; if (G.cmdIdx < -1) G.cmdIdx = -1; nextActor(); } : () => openParty());
}
const nextActor0 = () => { G.cmdIdx--; nextActor(); };
const BASIC = { n: '기본 초식', t: '공', tab: '병기', cost: 0, basic: 1 };
// 일반 메뉴(명령창). 방향키와 Enter·Esc
function menu(opts, onPick, onBack) {
  G.menu = { opts, onPick, onBack, i: 0 };
  const box = $('#cmd');
  box.innerHTML = opts.map((o, i) => `<button class="mi${i === 0 ? ' on' : ''}${o.off ? ' off' : ''}" data-i="${i}">${o.t}${o.sub ? `<small>${o.sub}</small>` : ''}</button>`).join('');
  box.querySelectorAll('.mi').forEach(b => { b.onclick = () => { const o = opts[+b.dataset.i]; if (o.off) return; G.menu = null; onPick(o); }; b.onmouseenter = () => setMenuI(+b.dataset.i); });
  const f = G.party[G.cmdIdx]; box.dataset.who = G.mode === 'actor' && f ? f.name : '';
}
function setMenuI(i) { if (!G.menu) return; G.menu.i = i; $('#cmd').querySelectorAll('.mi').forEach((b, j) => b.classList.toggle('on', j === i)); }
function pickFoe(cb, area) {
  const vis = G.foes.filter(alive).slice(0, 6); if (!vis.length) return;
  if (area === 'all' || vis.length === 1) return cb(vis[0]);
  G.sel = Math.min(G.sel, vis.length - 1);
  G.pickFoe = t => { G.pickFoe = null; drawFoes(); cb(t); }; G.pickBack = () => { G.pickFoe = null; drawFoes(); G.cmdIdx--; nextActor(); };
  msg(`누구를 노릴까? ${area === 'row' ? '— 고른 자와 그 양옆을 함께 친다' : ''}`);
  drawFoes();
}
// 무공 창: 갈래 탭 + 두 줄 목록 + 설명줄
function openSkills(f) {
  const tabs = TABS.filter(t => f.arts.some(a => a.tab === t));
  let tab = G.lastTab && tabs.includes(G.lastTab) ? G.lastTab : tabs[0], i = 0;
  const W = $('#skill'); W.hidden = false;
  const list = () => f.arts.filter(a => a.tab === tab).flatMap(a => a.forms);
  const descOf = x => { if (!x) return ''; if (!x.open) return '아직 닿지 못한 초식이다. 경지가 오르거나 싸움 속에서 깨달아야 열린다.'; return `${x.desc || ''}${x.area ? ' 여럿을 함께 친다.' : ''}${x.q && f.r >= 5 ? ' 강기가 실린다.' : x.q && f.r === 4 ? ' 검기가 실린다.' : ''}${x.tab === '병기' && f.wound.오른팔 >= 3 ? ' — 오른팔을 잃어 쓸 수 없다.' : ''}`; };
  const render = () => {
    const L = list();
    W.innerHTML = `<div class="tabs">${tabs.map(t => `<button class="${t === tab ? 'on' : ''}" data-t="${t}">${t}</button>`).join('')}<span class="who">${f.name} · 내공 ${QIW(f.qi)}</span></div>
    <div class="list">${L.map((x, j) => `${j === 0 || L[j - 1].art !== x.art ? `<div class="ah">${x.art}</div>` : ''}<button class="sk${j === i ? ' on' : ''}${usable(f, x) ? '' : ' off'}${(f.learned || []).includes(x.n) ? ' new' : ''}" data-j="${j}"><span class="g g${x.t}">${{ 공: '攻', 변: '變', 수: '守', 살: '殺' }[x.t] || '氣'}</span><b>${x.open ? x.n : '· · ·'}</b><small>${x.open ? COSTW(x.cost || 0) : '아직'}</small></button>`).join('')}</div>
    <div class="desc">${descOf(L[i])}</div>`;
    W.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { tab = b.dataset.t; i = 0; render(); });
    W.querySelectorAll('.sk').forEach(b => { b.onclick = () => { i = +b.dataset.j; choose(); }; b.onmouseenter = () => { i = +b.dataset.j; W.querySelectorAll('.sk').forEach(e => e.classList.toggle('on', e === b)); W.querySelector('.desc').innerHTML = descOf(list()[i]); }; });
  };
  const choose = () => { const x = list()[i]; if (!x || !usable(f, x)) return; G.lastTab = tab; close(); if (x.self || x.mv || x.heal || x.buff) { G.acts.push({ f, kind: 'form', x, t: f }); return nextActor(); } pickFoe(t => { G.acts.push({ f, kind: 'form', x, t }); nextActor(); }, x.area ? (x.area >= 3 ? 'all' : 'row') : null); };
  const close = () => { W.hidden = true; G.skillKeys = null; };
  G.skillKeys = e => { const L = list(); if (e.key === 'ArrowRight') i = Math.min(L.length - 1, i + 1); else if (e.key === 'ArrowLeft') i = Math.max(0, i - 1); else if (e.key === 'ArrowDown') i = Math.min(L.length - 1, i + 2); else if (e.key === 'ArrowUp') i = Math.max(0, i - 2); else if (e.key === 'q' || e.key === 'PageUp') { tab = tabs[(tabs.indexOf(tab) + tabs.length - 1) % tabs.length]; i = 0; } else if (e.key === 'w' || e.key === 'PageDown' || e.key === 'Tab') { e.preventDefault(); tab = tabs[(tabs.indexOf(tab) + 1) % tabs.length]; i = 0; } else if (e.key === 'Enter' || e.key === 'z') return choose(); else if (e.key === 'Escape' || e.key === 'x') { close(); G.cmdIdx--; return nextActor(); } render(); };
  menu([{ t: '돌아간다', k: 'back' }], () => { close(); G.cmdIdx--; nextActor(); });
  render();
}
function openItems(f) {
  const L = Object.entries(K.ITEMS).map(([n, it]) => ({ t: `<img src="${ROOT + it.img}" alt="">${n} <span class="cnt">${word(G.items[n]) || '없음'}</span>`, sub: it.line, k: n, off: !G.items[n] }));
  menu(L.slice(0, 5), o => { const it = K.ITEMS[o.k]; if (it.fx === 'bomb') return pickFoe(t => { G.acts.push({ f, kind: 'item', n: o.k, t }); nextActor(); }, 'all'); G.acts.push({ f, kind: 'item', n: o.k, t: f }); nextActor(); }, () => { G.cmdIdx--; nextActor(); });
}
function openOrders(f) { menu(K.ORDERS.slice(0, 4).map((o, i) => ({ t: o.n, sub: o.line, k: i })), o => { const od = K.ORDERS[o.k]; if (od.pow === 0 || od.guard) { G.acts.push({ f, kind: 'order', od, t: f }); return nextActor(); } pickFoe(t => { G.acts.push({ f, kind: 'order', od, t }); nextActor(); }); }, () => { G.cmdIdx--; nextActor(); }); }
function openPloys(f) { G.ploys = G.ploys || {}; menu(K.PLOYS.slice(0, 4).map((p, i) => ({ t: p.n, sub: G.ploys[p.n] ? '이미 썼다' : `${p.line}${p.prep ? ` 준비에 ${word(p.prep)} 합` : ''}`, k: i, off: !!G.ploys[p.n] })), o => { G.acts.push({ f, kind: 'ploy', p: K.PLOYS[o.k] }); nextActor(); }, () => { G.cmdIdx--; nextActor(); }); }

document.addEventListener('keydown', e => {
  if (G.over) return;
  if (G.skillKeys && !$('#skill').hidden) return G.skillKeys(e);
  if (G.pickFoe) { const vis = G.foes.filter(alive).slice(0, 6); if (e.key === 'ArrowRight') G.sel = (G.sel + 1) % vis.length; else if (e.key === 'ArrowLeft') G.sel = (G.sel + vis.length - 1) % vis.length; else if (e.key === 'Enter' || e.key === 'z') return G.pickFoe(vis[G.sel]); else if (e.key === 'Escape' || e.key === 'x') return G.pickBack(); drawFoes(); return; }
  if (!G.menu) return;
  const n = G.menu.opts.length;
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') setMenuI((G.menu.i + 1) % n);
  else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') setMenuI((G.menu.i + n - 1) % n);
  else if (e.key === 'Enter' || e.key === 'z' || e.key === ' ') { e.preventDefault(); const o = G.menu.opts[G.menu.i]; if (!o.off) { const m = G.menu; G.menu = null; m.onPick(o); } }
  else if ((e.key === 'Escape' || e.key === 'x') && G.menu.onBack) { const m = G.menu; G.menu = null; m.onBack(); }
});

// ---------- 적의 생각 ----------
function aiAct(f, enemies, friends) {
  const targets = enemies.filter(alive).slice(0, 6); if (!targets.length) return { f, kind: 'guard' };
  if (f.unit) { const od = f.hp < f.hpMax * 0.3 ? K.ORDERS[1] : pick([K.ORDERS[0], K.ORDERS[2], K.ORDERS[3]]); return { f, kind: 'order', od, t: pick(targets) }; }
  const L = allForms(f).filter(x => usable(f, x) && !x.mv && !x.heal && !x.buff);
  if (f.hp < f.hpMax * 0.3 && rnd() < 0.25) return { f, kind: 'guard' };
  // 약한 자, 다친 자를 먼저 노린다
  const t = targets.slice().sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax + (rnd() - 0.5) * 0.8)[0];
  const x = L.length && rnd() < 0.75 ? L.sort((a, b) => (b.i || 0) - (a.i || 0) + (rnd() - 0.5) * 6)[0] : BASIC;
  return { f, kind: 'form', x, t };
}

// ---------- 라운드 ----------
async function resolve() {
  G.mode = 'busy'; G.menu = null; $('#cmd').innerHTML = ''; draw();
  G.round++;
  const acts = G.acts.slice();
  if (!(G.round === 1 && C.prep.includes('암습'))) for (const f of G.foes) if (alive(f) && !f.st.stun) acts.push(aiAct(f, G.party, G.foes));
  else if (G.round === 1) { msg('<b>기습!</b> 숨어 있던 일행이 먼저 덮쳤다. 적은 아직 병기를 뽑지도 못했다.'); await wait(900); }
  for (const f of G.party.concat(G.foes)) if (f.st.stun) { f.st.stun--; }
  // 빠르기 순. 막기·소지품은 먼저
  const sp = a => (a.kind === 'guard' || a.kind === 'item' ? 100 : 0) + (a.x && a.x.prio ? 50 : 0) + a.f.spd * (a.f.st.eva ? 1.3 : 1) * (a.f.st.burst ? 1.5 : 1) * (a.f.sta < 20 ? 0.7 : 1) * (0.85 + rnd() * 0.3) + (C.prep.includes('지형') && a.f.side === 'ally' && G.round === 1 ? 10 : 0);
  acts.sort((a, b) => sp(b) - sp(a));
  for (const a of acts) {
    if (G.over) return;
    if (!alive(a.f)) continue;
    await act(a);
    draw();
    if (checkEnd()) return;
  }
  await endRound();
  if (checkEnd()) return;
  if (FAST && G.auto2) return openParty();
  openParty();
}
async function act(a) {
  const f = a.f, foeSide = f.side === 'ally' ? G.foes : G.party;
  flash(document.querySelector(`[data-u="${f.uid}"]`));
  if (a.kind === 'guard') { f.st.guard = 1; f.sta = Math.min(100, f.sta + 22); msg(`${eun(f.name)} 자세를 낮추고 막는다.`); return wait(350); }
  if (a.kind === 'burst') { f.st.burst = 3; f.spent = 1; f.qi = 10; f.sta = 100; msg(`<b class="red">${ga(f.name)} 목숨을 걸었다. 회광반조 — 꺼져 가던 기운이 마지막으로 타오른다.</b>`); pop(f, '회광반조', 'grow'); return wait(900); }
  if (a.kind === 'run') return run(a);
  if (a.kind === 'rank') return rank(a);
  if (a.kind === 'item') return useItem(a);
  if (a.kind === 'ploy') return ploy(a);
  if (a.kind === 'order') return order(a);
  // 초식
  const x = a.x;
  if (x.heal === 'qi') { f.qi = Math.min(10, f.qi + 1); f.sta = Math.min(100, f.sta + 15); msg(`${eun(f.name)} ${q(f.heart)}으로 기를 한 바퀴 돌렸다. 단전이 조금 차오른다.`); pop(f, '단전이 차오름', 'heal'); return wait(500); }
  if (x.buff) { f.qi -= x.cost; f.st.atk = 3; msg(`${eun(f.name)} ${q(f.heart)}의 기운을 끌어올렸다. 병기 끝이 묵직해진다.`); pop(f, '기세', 'grow'); return wait(500); }
  if (x.mv || x.self) { f.qi = Math.max(0, f.qi - (x.cost || 0)); f.st.eva = 3; f.spd *= 1.08; msg(`${f.name}의 ${q(x.n)} — ${(x.desc || '').split('. ')[1] || '몸이 가벼워졌다'}.`); pop(f, '몸이 가벼움', 'grow'); return wait(500); }
  let t = a.t;
  if (!alive(t) || t.side === f.side) { const live = foeSide.filter(alive); if (!live.length) return; t = pick(live.slice(0, 6)); }
  f.qi = Math.max(0, +(f.qi - (x.cost || 0)).toFixed(1));
  f.sta = Math.max(0, f.sta - (x.t === '살' ? 18 : x.basic ? 6 : 10) * (f.r >= 6 ? 0.5 : 1));
  // 대상: 하나 · 한 줄(고른 자와 양옆) · 모두
  const vis = foeSide.filter(alive).slice(0, 6);
  let tg = [t];
  if (x.area && x.area >= 3) tg = vis; else if (x.area) { const k = vis.indexOf(t); tg = vis.slice(Math.max(0, k - 1), k + 2); }
  const head = `${f.name}의 ${x.basic ? '공격' : q(x.n)}${x.q && f.r >= 5 ? ' — 강기가 일었다' : x.q && f.r === 4 ? ' — 검기가 뻗었다' : ''}!`;
  msg(head); await wait(260);
  const outs = [];
  for (const d of tg) {
    if (rnd() > hitChance(f, d, x) || (d.read && d.read[x.n] && rnd() < 0.35)) { pop(d, '빗나감', 'miss'); outs.push(`${eun(d.name)} 피했다`); continue; }
    const r = damage(f, d, x, { crit: G.round === 1 && C.prep.includes('암습') && f.side === 'ally', mul: tg.length > 1 ? 0.7 : 1 });
    d.hp = Math.max(0, d.hp - r.v);
    const w = hurtWord(r.v, d, r.crit);
    pop(d, w, r.crit ? 'crit' : r.gang ? 'gang' : '');
    if (f.side === 'ally') f.xp = (f.xp || 0) + (r.crit ? 3 : 1) + (d.hp <= 0 ? 2 : 0) * (d.mob ? 0.5 : 2);
    // 간파: 같은 초식에 두 번 맞으면 그 수를 읽는다
    if (!x.basic && d.side === 'ally' && !d.mob && !d.unit) { d.seen[x.n] = (d.seen[x.n] || 0) + 1; if (d.seen[x.n] === 2 && Object.keys(d.read).length < 3) { d.read[x.n] = 1; outs.push(`<b class="gold">${eun(d.name)} ${qeul(x.n)} 간파했다</b>`); pop(d, '간파', 'grow'); } }
    // 상태
    if (x.fx === 'bleed' && rnd() < 0.5) d.st.bleed = 3;
    if (x.fx === 'stun' && rnd() < 0.3 && d.r <= f.r) { d.st.stun = 1; outs.push(`${d.name}의 혈도가 막혔다`); }
    if (x.fx === 'awe') d.st.awe = 2;
    if (f.side === 'ally' && f === G.hero && C.prep.includes('독') && d.r < 6 && !d.unit) d.st.poison = (d.st.poison || 0) + 1;
    if (x.fx === 'poison' && d.r < 6) d.st.poison = (d.st.poison || 0) + 1;
    // 상처: 크게 맞거나 치명이면
    if (!d.mob && (r.v >= d.hpMax * 0.2 || r.crit) && d.hp > 0) { const wd = wound(d, r.v >= d.hpMax * 0.25, /검|도|부/.test(x.k || f.weapon || '')); if (wd) { outs.push(`<b class="red">${sayW(d, wd)}</b>`); if (wd.nv >= 3 && d.side === 'ally') G.cut = d; } }
    if (d.hp <= 0) outs.push(d.mob ? `${ga(d.name)} 쓰러졌다` : `<b>${ga(d.name)} 쓰러졌다</b>`);
  }
  if (outs.length) msg(`${head} ${outs.join(' · ')}.`);
  await wait(tg.length > 1 ? 750 : 560);
}
async function useItem(a) {
  const f = a.f, n = a.n, it = K.ITEMS[n]; if (!G.items[n]) return; G.items[n]--;
  if (it.fx === 'stanch') { f.st.bleed = 0; f.hp = Math.min(f.hpMax, f.hp + Math.round(f.hpMax * 0.25)); msg(`${eun(f.name)} ${eul(n)} 발랐다. 피가 멎는다.`); pop(f, '피가 멎음', 'heal'); }
  if (it.fx === 'qi') { f.qi = Math.min(10, f.qi + 2); msg(`${eun(f.name)} ${eul(n)} 삼켰다. 단전에 온기가 돈다.`); pop(f, '내공 회복', 'heal'); }
  if (it.fx === 'cure') { f.st.poison = 0; msg(`${eun(f.name)} ${eul(n)} 삼켰다. 독기가 빠진다.`); pop(f, '해독', 'heal'); }
  if (it.fx === 'bomb') { const vis = G.foes.filter(alive).slice(0, 6); msg(`${ga(f.name)} ${eul(n)} 던졌다! 굉음과 함께 불꽃이 터졌다.`); for (const d of vis) { const v = d.mob || d.unit ? Math.round(d.hpMax * (d.unit ? 0.12 : 0.8)) : Math.round(d.hpMax * 0.15 / Math.sqrt(d.pw / 2)); d.hp = Math.max(0, d.hp - v); pop(d, d.hp <= 0 ? '쓰러짐' : '불길', 'crit'); } }
  if (it.fx === 'smoke') { G.smoke = 2; if (G.goal) G.dist = Math.min(G.goal, G.dist + 2); for (const p of G.party) p.st.eva = 2; msg(`연기가 터졌다. 뿌연 연기 속으로 일행의 모습이 사라진다.`); }
  await wait(650);
}
async function rank(a) {
  const f = a.f, s = K.SOLDIER[a.i];
  if (a.i === 0) { for (const p of G.party) if (alive(p)) p.st.guard = 1; msg('「대열을 지켜라!」 방패와 창이 맞물렸다. 오(伍)가 한 덩이가 된다.'); }
  if (a.i === 1) { G.together = 2; msg(`${eun(f.name)} 옆 동료와 눈을 맞췄다. 다음 창은 한 적을 함께 노린다.`); }
  if (a.i === 2) { const t = G.foes.filter(alive)[0]; if (t) { const r = damage(f, t, BASIC, { mul: 1.5 }); t.hp = Math.max(0, t.hp - r.v); pop(t, hurtWord(r.v, t, r.crit), 'crit'); msg(`${ga(f.name)} 대열 앞으로 뛰쳐나갔다! ${t.name}${t.hp <= 0 ? '이 쓰러졌다' : '을 꿰뚫었다'}. 등이 빈다.`); f.st.exposed = 1; f.xp = (f.xp || 0) + 3; } }
  if (a.i === 3) { const down = G.party.find(p => !alive(p)); if (down) { down.hp = Math.round(down.hpMax * 0.3); msg(`${ga(f.name)} 쓰러진 ${eul(down.name)} 대열 뒤로 끌어냈다. 숨이 붙어 있다.`); pop(down, '살아남', 'heal'); } else msg('쓰러진 동료가 없다. 대열을 지킨다.'); }
  await wait(600);
}
async function order(a) {
  const f = a.f, od = a.od;
  if (od.guard || od.hold) { f.st.guard = 1; msg(`${f.name} — ${od.n}. ${od.line}`); return wait(450); }
  if (od.retreat) { f.st.guard = 1; G.tide -= 4; msg(`${f.name} — 대열을 지키며 물러난다.`); return wait(450); }
  let t = a.t; const foeSide = f.side === 'ally' ? G.foes : G.party; if (!alive(t)) t = foeSide.filter(alive)[0]; if (!t) return;
  const mul = od.pow * (od.flank && t.unit === '궁수' ? 1.5 : 1) * (od.ranged && f.unit === '궁수' ? 1.4 : 1) * (t.unit === '창병' && f.unit === '기마' ? 0.6 : 1) * (f.unit === '창병' && t.unit === '기마' ? 1.5 : 1);
  const r = damage(f, t, { pow: null }, { mul }); t.hp = Math.max(0, t.hp - r.v);
  if (od.risk && rnd() < 0.4) { const back = Math.round(r.v * 0.4); f.hp = Math.max(0, f.hp - back); }
  pop(t, t.unit ? `${word(r.v)} 쓰러짐` : hurtWord(r.v, t, r.crit), r.crit ? 'crit' : '');
  msg(`${f.name} — ${od.n}! ${t.name}${t.unit ? ` ${word(r.v)}이 쓰러졌다` : P(t.name, '을', '를') + ' 쳤다'}${t.hp <= 0 ? `. ${ga(t.name)} 무너졌다` : ''}.`);
  if (f.side === 'ally') G.tide += r.v / Math.max(1, t.hpMax) * 30;
  await wait(560);
}
async function ploy(a) {
  const f = a.f, p = a.p; G.ploys[p.n] = 1;
  if (p.prep) { G.pending = { p, at: G.round + p.prep }; f.st.prep = p.prep; msg(`${ga(f.name)} ${q(p.n)}을 준비한다. ${p.line}`); return wait(600); }
  return firePloy(p);
}
async function firePloy(p) {
  const vis = G.foes.filter(alive);
  if (p.n === '화공') { const ok = G.round >= 3; for (const d of vis) { const v = Math.round(d.hpMax * (ok ? 0.28 : 0.08)); d.hp = Math.max(0, d.hp - v); pop(d, ok ? '불길' : '연기', ok ? 'crit' : ''); } msg(ok ? '<b>화공</b> — 바람을 탄 불길이 적진을 삼켰다!' : '<b>화공</b> — 바람이 맞지 않아 불이 금세 꺼졌다.'); G.tide += ok ? 20 : 2; }
  if (p.n === '매복') { for (const d of vis.slice(0, 2)) { d.hp = Math.max(0, d.hp - Math.round(d.hpMax * 0.2)); d.st.stun = 1; pop(d, '화살비', 'crit'); } msg('<b>매복</b> — 숲에서 궁수들이 일어섰다. 적의 앞줄이 화살비에 멈춰 섰다.'); G.tide += 10; }
  if (p.n === '이간') { for (const d of vis) d.st.awe = 3; msg('<b>이간</b> — 거짓 서찰이 돌았다. 적의 장수들이 서로를 흘겨본다.'); G.tide += 12; if (G.war) G.war.duel += 0.15; }
  if (p.n === '진법') { for (const d of vis) d.spd *= 0.8; msg('<b>진법</b> — 팔괘진이 적의 발을 꼬았다.'); G.tide += 6; }
  await wait(800);
}
async function run(a) {
  const h = G.hero, hunter = G.foes.find(x => !x.mob && alive(x));
  const mv = allForms(h).find(x => x.mv && x.open && h.qi >= (x.cost || 0));
  const edge = Math.log2(h.spd * (mv ? 1.3 : 1) * (h.sta > 20 ? 1 : 0.7) / (hunter ? hunter.spd : 1));
  if (mv) h.qi = Math.max(0, +(h.qi - (mv.cost || 0) * 0.5).toFixed(1));
  h.sta = Math.max(0, h.sta - 8);
  const gain = rnd() < clamp(0.55 + edge, 0.2, 0.9) ? 1 : 0, close = hunter && !G.smoke && rnd() < clamp(0.45 - edge * 0.6, 0.1, 0.85) ? 1 : 0;
  G.dist = clamp(G.dist + gain - close, 0, G.goal);
  msg(`${mv ? `${q(mv.n)} — ` : ''}${gain ? '나뭇가지를 밟고 거리를 벌렸다.' : '숨이 턱에 차도록 달렸다.'}${close ? ` ${ga(hunter.name)} 바짝 따라붙는다.` : ''}`);
  if (G.dist <= 0 && hunter) { G.caught = 1; msg(`<b class="red">${ga(hunter.name)} 앞을 막아섰다. 맞서야 한다.</b>`); }
  await wait(650);
}
async function endRound() {
  for (const f of G.party.concat(G.foes)) {
    if (!alive(f)) continue;
    f.st.guard = 0;
    if (f.st.bleed) { f.st.bleed--; f.hp = Math.max(1, f.hp - Math.round(f.hpMax * 0.04)); pop(f, '출혈', ''); }
    if (f.st.poison) { if (f.r >= 6) f.st.poison = 0; else { f.hp = Math.max(f.side === 'ally' ? 1 : 0, f.hp - Math.round(f.hpMax * (0.035 + 0.01 * Math.min(3, f.st.poison)))); pop(f, '독', 'poison'); } }
    for (const k of ['eva', 'atk', 'awe', 'prep']) if (f.st[k]) f.st[k]--;
    if (f.st.burst) { f.st.burst--; if (!f.st.burst) { f.hp = Math.max(1, Math.round(f.hpMax * 0.08)); f.qi = 0; f.sta = 5; msg(`<b class="red">회광반조가 꺼졌다. ${f.name}의 무릎이 꺾였다.</b>`); } }
    f.sta = Math.min(100, f.sta + 4);
  }
  if (G.smoke) G.smoke--;
  if (G.pending && G.round >= G.pending.at) { const p = G.pending.p; G.pending = null; await firePloy(p); }
  // 위기의 깨달음, 경험이 찬 깨달음
  const h = G.hero;
  if (h && alive(h) && !h.unit && ((h.xp || 0) >= 12 + (h.woke || 0) * 14 || (h.hp < h.hpMax * 0.3 && !h.crisis && rnd() < 0.3)) && (h.woke || 0) < 2) { if (h.hp < h.hpMax * 0.3) h.crisis = 1; await awaken(h); }
  // 합류·난입
  for (const j of SC.join) if (j.round === G.round && !isLead()) {
    msg(`<b class="${j.side === 'ally' ? 'gold' : 'red'}">${j.side === 'ally' ? '지원' : '난입'}</b> — ${j.line}`);
    if (j.side === 'foe') G.foes.push(...G.foeOf(j.who)); else { const n = G.allyOf(j.who); for (const m of n) (G.party.filter(alive).length < 4 ? G.party : G.bench).push(m); }
    draw(); document.querySelectorAll('.foe, .pm').forEach(el => { if (!el.dataset.seen) { el.dataset.seen = 1; el.classList.add('enter'); } });
    await wait(900);
  }
  // 쓰러진 자리를 대기자가 채운다
  for (let i = 0; i < G.party.length; i++) if (!alive(G.party[i]) && G.bench.length && G.party[i] !== G.hero) { const b = G.bench.shift(); msg(`${ga(b.name)} 빈자리로 들어섰다.`); G.party[i] = b; }
  if (isLead() && G.round === G.chiefAt) { G.foes.push(G.chief); msg(`<b class="red">적장 등장</b> — ${G.chief.ep ? `「${G.chief.ep}」 ` : ''}${ga(G.chief.name)} 직접 나섰다. ${G.chief.ep ? '' : ''}`); await wait(900); }
  if (isLead() && G.round === 3) { if (C.s === 'war') { G.foes.push(unit('마교 둘째 물결', 250, 2, 'foe', 'C10', '보병')); msg('<b class="red">난입</b> — 마교 둘째 물결이 고개를 올라온다.'); } else { G.foes.push(unit('담을 넘은 졸개', 12, 1, 'foe', 'C13', '보병')); msg('<b class="red">난입</b> — 마을 뒤편 담을 넘어 졸개들이 더 몰려왔다.'); } await wait(700); }
  if (isLead() && G.round === 6) { const u = C.s === 'war' ? unit('당가 암기수', 60, 3, 'ally', 'C16f', '궁수') : unit('화산 삼대제자', 8, 2, 'ally', 'P_m2_2_sect', '보병'); (G.party.length < 4 ? G.party : G.bench).push(u); if (G.party.length >= 4 && !G.party.includes(u)) { const k = G.party.findIndex(p => !alive(p)); if (k >= 0) G.party[k] = G.bench.pop(); } msg(`<b class="gold">지원</b> — ${u.name}이 달려왔다.`); await wait(700); }
  // 세력전
  if (G.war) {
    const w = G.war;
    w.duel = clamp(w.duel + (rnd() - 0.5) * 0.34, -1, 1);
    if (!w.done && Math.abs(w.duel) >= 0.85) { w.done = w.duel > 0 ? 'a' : 'f'; G.tide += w.done === 'a' ? 30 : -30; msg(w.done === 'a' ? '<b class="gold">고개 위</b> — 맹상의 매화가 흑풍노마의 어깨를 꿰뚫었다. 마교가 술렁인다.' : '<b class="red">고개 위</b> — 흑풍노마의 장력에 맹상이 밀려났다. 연합의 깃발이 흔들린다.'); await wait(900); }
    const drift = (rnd() - 0.55) * 8 + (w.done === 'a' ? 3 : w.done === 'f' ? -3 : 0);
    G.tide = clamp(G.tide + drift, -100, 100);
    w.a = Math.max(0, Math.round(w.a - 15 - rnd() * 20 - Math.max(0, -G.tide) * 0.6)); w.f = Math.max(0, Math.round(w.f - 15 - rnd() * 20 - Math.max(0, G.tide) * 0.6));
    if (!isLead() && G.foes.filter(alive).length <= 1 && G.wave < 2) { G.wave++; const nx = G.wave === 1 ? G.foeOf('mob:cultist:5') : G.foeOf('captain'); G.foes.push(...nx); msg(G.wave === 1 ? '<b class="red">둘째 물결</b> — 고개 아래에서 마교 교도들이 또 올라온다.' : '<b class="red">적장</b> — 흑혈대주 염소가 선봉을 뚫고 나왔다.'); await wait(800); }
  }
  // 무인의 난전: 둘레의 싸움(일행 밖)이 전체 형세를 민다
  if (C.s === 'melee' && !isLead()) G.tide = clamp(G.tide + (G.party.filter(alive).length - G.foes.filter(alive).length * 0.5) * 2, -100, 100);
  draw();
}
async function awaken(h) {
  h.woke = (h.woke || 0) + 1;
  const locked = allForms(h).filter(x => !x.open && !x.heal).slice(0, 3);
  $('#skill').hidden = true;
  if (!locked.length || FAST && !G.drive) { if (locked.length) { locked[0].open = true; h.learned.push(locked[0].n); msg(`<b class="gold">깨달음</b> — ${q(locked[0].art)} ${ga(locked[0].n)} 열렸다!`); } else { h.s = Math.min(2, h.s + 1); h.pw = ww(h.r, h.s); msg(`<b class="gold">깨달음</b> — 벽 하나가 무너졌다. ${K.REALMS[h.r]} ${K.STAGES[h.s]}.`); } return wait(900); }
  return new Promise(res => {
    msg(`<b class="gold">깨달음</b> — ${h.crisis && h.woke === 1 ? '죽음의 문턱에서' : '싸움 속에서'} 막혔던 것이 풀린다. 무엇을 붙잡을까?`);
    const opts = locked.map(x => ({ t: `${x.n}`, sub: `${q(x.art)} ${x.title ? x.title.replace(/ .*/, '') : ''}`, k: x }));
    if (h.s < 2) opts.push({ t: '벽을 넘는다', sub: `${K.REALMS[h.r]} ${K.STAGES[h.s + 1]}`, k: 'stage' });
    const save = G.mode; G.mode = 'awaken';
    menu(opts.slice(0, 4), o => { if (o.k === 'stage') { h.s++; h.pw = ww(h.r, h.s); h.atk = h.pw; h.def = h.pw; msg(`<b class="gold">깨달음</b> — 벽 하나가 무너졌다. ${K.REALMS[h.r]} ${K.STAGES[h.s]}.`); } else { o.k.open = true; h.learned.push(o.k.n); msg(`<b class="gold">깨달음</b> — ${q(o.k.art)} ${o.k.title || o.k.n}! 목록에 새 초식이 빛난다.`); } pop(h, '깨달음', 'grow'); G.mode = save; $('#cmd').innerHTML = ''; setTimeout(res, FAST ? 0 : 900); });
  });
}
function tryFlee() {
  if (C.s === 'spar') { msg(`${ga(G.hero.name)} 검을 거두고 포권했다. 「졌소.」`); return end(false, '패배 인정'); }
  const h = G.hero, best = Math.max(...G.foes.filter(alive).map(f => f.spd));
  if (G.smoke || h.spd * (0.7 + rnd() * 0.6) > best * 0.9) { msg('틈을 보아 싸움판을 빠져나갔다.'); return end(false, '도주'); }
  msg('빠져나갈 틈이 없다! 적이 길을 막았다.'); G.acts = []; resolve();
}
function checkEnd() {
  const h = G.hero;
  if (G.goal && G.dist >= G.goal) { msg('숲이 끝나고 나루의 등불이 보였다. 추격의 발소리가 멀어진다.'); end(true, '도주 성공'); return true; }
  if (C.s === 'spar') { const f = G.foes[0]; if (f.hp < f.hpMax * 0.3) { msg(`${ga(f.name)} 검을 내렸다. 「내가 졌소.」`); end(true); return true; } if (h.hp < h.hpMax * 0.3) { msg(`${ga(G.foes[0].name)} 칼끝을 ${h.name}의 목 앞에 멈췄다.`); end(false); return true; } }
  if (!alive(h) && !h.unit) { end(false); return true; }
  if (!G.party.some(alive)) { end(false); return true; }
  if (G.war && (G.tide >= 100 || G.tide <= -100)) { end(G.tide > 0); return true; }
  if (C.s === 'melee' && !isLead() && !G.foes.find(f => f.id === 'chief' && alive(f))) { const mobs = G.foes.filter(f => f.mob && alive(f)); if (mobs.length) { for (const m of mobs) m.hp = 0; msg('채주가 쓰러지자 졸개들이 도끼를 버리고 흩어졌다.'); } end(true); return true; }
  if (!G.foes.some(alive)) { if (G.war && !isLead() && G.wave < 2) return false; end(true); return true; }
  if (isLead() && G.chief && G.round > G.chiefAt && !alive(G.chief) && G.foes.filter(alive).length <= 1) { end(true); return true; }
  if (G.round >= 30) { msg('해가 졌다. 서로 물러섰다.'); end(G.tide > 0, G.tide > 0 ? '승리' : '무승부'); return true; }
  return false;
}
function end(won, how) {
  if (G.over) return; G.over = true; G.menu = null; G.pickFoe = null; $('#cmd').innerHTML = ''; $('#skill').hidden = true; draw();
  const h = G.hero, parts = Object.entries(h.wound || {}).filter(([, v]) => v).map(([p, v]) => `${p} ${WL[v]}`);
  let seasons = 0; for (const v of Object.values(h.wound || {})) seasons = Math.max(seasons, v >= 3 ? 2 : v >= 2 ? 1 : 0); if (h.spent) seasons = Math.max(seasons, 2);
  const grow = [...(h.learned || []).map(n => `깨달음 ${q(n)}`), ...Object.keys(h.read || {}).map(n => `간파 ${q(n)}`)];
  window.KH_RESULT = { won, how: how || (won ? '승리' : '패배'), wounds: parts, qiLeft: h.qi, growth: grow, seasons, role: C.role, scene: SC.n, rounds: G.round, items: { ...G.items } };
  const used = Object.entries(K.ITEMS).filter(([n, it]) => G.items[n] < it.n).map(([n, it]) => `${n} ${word(it.n - G.items[n])}`);
  const title = how === '도주 성공' ? '서찰을 지켜 냈다' : how === '도주' ? '빠져나왔다' : how === '패배 인정' ? '비무에서 졌다' : won ? (C.s === 'spar' ? '비무에서 이겼다' : '싸움에서 이겼다') : '일행이 쓰러졌다';
  const rows = [['싸운 합', word(G.round)], ['몸', parts.length ? parts.join(', ') : '큰 상처 없음'], ['내공', QIW(h.qi)], ['얻은 것', grow.length ? grow.join(', ') : '—'], ['쓴 소지품', used.length ? used.join(', ') : '—'], ['다음 계절', seasons ? `${word(seasons)} 계절을 앓는다${h.wound && h.wound.오른팔 >= 3 ? '. 잃은 팔은 돌아오지 않는다' : ''}` : '곧 다시 움직인다']];
  if (h.unit) rows.splice(1, 3);
  const R = $('#result'); R.hidden = false;
  R.innerHTML = `<div class="win rwin"><h2 class="${won ? '' : 'red'}">${title}</h2><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl><div class="rb"><a href="${location.pathname}${location.search}">다시 싸운다</a><a href="../">여섯 전투로</a></div></div>`;
}

// ---------- 시작 ----------
build();
$('#bg').style.backgroundImage = `url(${ROOT + SC.bg})`;
document.title = `협객 일행 · ${SC.n}`;
draw();
msg(`${SC.n} — ${SC.open}`);
if (C.prep.length && !isLead()) setTimeout(() => msg(`준비 — ${C.prep.map(p => K.PREPS[p]).join(' ')}`), FAST ? 0 : 1600);
setTimeout(openParty, FAST ? 0 : 1800);
window.__party = { G, C };
})();
