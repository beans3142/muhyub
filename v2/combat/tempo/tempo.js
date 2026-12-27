// 선후수 — 아르세우스식 행동 시각표. 같은 초식도 가볍게(속) 치면 다음 차례가 빨리 오고, 무겁게(강) 치면 깊이 들어가는 대신 늦다.
// 설계 docs/archive/history/combat-v3-design.md 5-4. 피해·상성·부상은 ../core/hab.js(무공 대결과 공유), 시간과 차례·화면은 여기서만.
(function () {
const K = window.KH, H = window.HAB, J = H.J, R = H.R;
const $ = s => document.querySelector(s);
const ROOT = '../../../';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- 주소로 받은 설정 ----------
const Q = new URLSearchParams(location.search);
const realmOf = v => { if (!v) return null; const [r, s] = v.split('.').map(Number); return { realm: clamp(r | 0, 1, 8), stage: clamp(s | 0, 0, 2) }; };
const C = {
  s: K.SCENES[Q.get('s')] ? Q.get('s') : 'death', role: Q.get('role') || '무인', sex: Q.get('sex') === 'f' ? 'f' : 'm',
  me: realmOf(Q.get('me')) || { realm: 3, stage: 1 }, foe: realmOf(Q.get('foe')),
  prep: (Q.get('prep') || '').split(',').filter(p => K.PREPS[p] && p !== '없음'), fast: Q.get('fast') === '1',
};
if (!K.ROLES[C.role] || !K.ROLES[C.role].scenes.includes(C.s)) C.role = '무인';
if (+Q.get('seed')) H.seed(+Q.get('seed'));
const SC = K.SCENES[C.s];
const LEAD = C.role === '지휘관' || C.role === '군사';
const wait = ms => new Promise(r => setTimeout(r, C.fast ? 0 : ms));

// ---------- 시간 ----------
// 다음 차례까지의 간격. 빠르기 비의 0.4제곱이라 경지가 높을수록 자주 움직이되 한없이 끼어들지는 못한다
const STYLE = {
  fast: { w: 0.62, n: '속', why: '가볍게 친다. 덜 아프지만 다음 차례가 빨리 온다.' },
  norm: { w: 1, n: '평', why: '배운 대로 친다.' },
  strong: { w: 1.5, n: '강', why: '무겁게 친다. 깊이 파고들어 자세를 무너뜨리지만 다음 차례가 늦다.' },
};
const WIN = 230; // 시각표에 보이는 앞날
let BASE = 1;
const gapOf = (f, style = 'norm', fm) => 100 * Math.pow(BASE / Math.max(0.05, H.speed(f)), 0.4) * STYLE[style].w * (f.unit ? 1.1 : 1) * (fm && fm.t === '살' ? 1.15 : 1);
// 속·강은 초식을 어느 정도 익혀야(중성부터) 쓸 수 있다. 기본 수는 누구나
const canStyle = x => !x || !x.f || x.f.basic || x.f.order || x.f.ploy || x.f.sol || (x.tier || 0) >= 1;

// ---------- 판 ----------
const S = { clock: 0, round: 1, act: { ally: [], foe: [] }, wait: { ally: [], foe: [] }, items: {}, log: [], over: false, tgt: null, ctrl: null, hero: null, war: null, dist: SC.distance || 0, goal: SC.goal || 0, hits: {}, kills: 0, style: 'norm', page: 0, first: true, called: 0 };
for (const [k, v] of Object.entries(K.ITEMS)) S.items[k] = v.n;
const foeRS = () => C.foe || { realm: clamp(C.me.realm + (SC.foeRel || 0), 1, 8), stage: null };
function person(id, side) {
  if (id === 'sis') id = C.sex === 'f' ? 'sisM' : 'sisF';
  if (id.startsWith('mob:')) { const [, kind, n] = id.split(':'); const top = side === 'foe' ? foeRS().realm : C.me.realm; return H.mob(kind, +n, { side, realm: Math.min(K.MOBS[kind].realm, top) }); }
  const c = K.CAST[id];
  if (c.named) return H.make(id, { side });
  // 쌍살은 하나하나는 한 단계 아래, 둘이 붙어야 무섭다
  if (side === 'foe') { const r = foeRS(); const st = r.stage != null ? r.stage : c.stage; return H.make(id, { side, realm: r.realm, stage: /^twin/.test(id) ? Math.max(0, st - 1) : st }); }
  return H.make(id, { side, realm: id === 'tang' ? Math.min(8, C.me.realm + 1) : C.me.realm, stage: Math.max(0, C.me.stage - 1) });
}
// 지휘관·군사: 장면의 사람들이 부대가 된다
const ARMY = {
  melee: { ally: [['장가촌 수비대', 36, 2, 'C28_2'], ['화산 제자들', 14, 3, 'P_m2_2_sect']], foe: [['흑웅채 졸개 무리', 40, 1, 'C13'], ['흑웅채 도끼잡이', 16, 2, 'C13_2']], boss: 'chief', bossAt: 4, rival: 'sis', late: ['담을 넘은 졸개', 10, 1, 'C13_3'], help: ['화산 삼대제자', 8, 3, 'P_m2_2_sect'] },
  war: { rival: 'namgung', ally: [['화산 검진대', 120, 3, 'P_m2_2_sect'], ['연합 창병대', 300, 2, 'C07'], ['당가 암기대', 80, 3, 'C16f']], foe: [['마교 선봉대', 300, 2, 'C10'], ['혈교 궁수대', 150, 2, 'C10f'], ['천마 기마대', 120, 3, 'C11m']], boss: 'captain', bossAt: 5, late: ['마교 둘째 물결', 250, 2, 'C10'], help: ['남궁 기마대', 100, 3, 'C04'] },
};
// 부대 하나하나의 사람은 고수의 한 수에 쓰러질 만큼 약하다
const troop = (n, m, r, side, img) => { const u = H.unit(n, m, r, side, img); u.hpOne = u.hpMax * 0.12; u.hp = u.hpOne; return u; };
function build() {
  const hero = H.make(C.sex === 'f' ? 'heroF' : 'heroM', C.me); S.hero = hero;
  if (LEAD) {
    const A = ARMY[C.s];
    for (const [n, m, r, img] of A.ally) enter(troop(n, m, r, 'ally', img), 'ally', true);
    for (const [n, m, r, img] of A.foe) enter(troop(n, m, r, 'foe', img), 'foe', true);
    S.ctrl = S.act.ally[0];
    // 군사는 진 뒤의 막하에서 계책을 낸다. 적이 직접 칠 수 없다
    if (C.role === '군사') { const m = H.unit(hero.name, 18, C.me.realm, 'ally', hero.img.replace(K.IMG, '').replace('.webp', '')); m.img = hero.img; m.back = 1; m.ploy = 1; m.ep = '군사'; S.act.ally.unshift(m); S.ctrl = m; }
  } else {
    if (C.role === '병사') { hero.realm = Math.min(hero.realm, 2); hero.stage = Math.min(hero.stage, 1); H.calc(hero); hero.hp = hero.hpMax; }
    enter(hero, 'ally', true); S.ctrl = hero;
    if (C.role === '병사') { const sq = H.mob('leaguer', 4, { side: 'ally', realm: 2 }); sq.name = '같은 오(伍)의 동료'; S.squad = sq; enter(sq, 'ally', true); }
    for (const id of SC.ally) enter(person(id, 'ally'), 'ally', true);
    for (const id of SC.foe) { const f = person(id, 'foe'); if (C.role === '병사' && f.mob) { f.n = Math.ceil(f.n / 2); f.n0 = f.n; } enter(f, 'foe', true); }
  }
  for (const f of all().concat(S.wait.ally, S.wait.foe)) shorten(f);
  if (SC.armies) S.war = H.war(SC);
  BASE = H.speed(S.ctrl);
  for (const f of all()) f.t = gapOf(f) * (0.25 + R() * 0.55);
  S.ctrl.t = Math.min(S.ctrl.t, Math.min(...live('foe').map(f => f.t)) + 4);
  if (C.prep.includes('암습')) S.ctrl.t = 0;
  if (C.prep.includes('지형')) { for (const f of S.act.foe) f.t += 35; H.shift(S.ctrl, 'eva', 1, []); }
  S.tgt = pickTarget();
}
// 한 합에 여러 차례가 오가므로 사람의 기혈을 줄여 한 판의 길이를 맞춘다(무리·부대는 머릿수 그대로)
const shorten = f => { if (f.mob || f.unit || f.short) return; f.short = 1; f.hpRef = f.hpMax; f.hpMax *= 0.6; f.hp = Math.min(f.hp, f.hpMax); };
const MAX = { ally: LEAD ? 4 : 3, foe: 4 };
function enter(f, side, init) {
  const a = S.act[side];
  shorten(f);
  if (a.filter(H.alive).length < MAX[side]) { const i = a.findIndex(x => !H.alive(x)); if (i >= 0) a[i] = f; else a.push(f); if (!init) f.t = S.clock + gapOf(f) * (0.3 + R() * 0.4); return true; }
  S.wait[side].push(f); return false;
}
const all = () => S.act.ally.concat(S.act.foe);
const live = side => (side ? S.act[side] : all()).filter(H.alive);
const front = side => live(side).filter(f => !f.back);
const enemy = f => f.side === 'ally' ? 'foe' : 'ally';
const byUid = uid => all().find(f => f.uid === uid);
function pickTarget() { const L = live('foe'); return L.find(f => !f.mob && !f.unit) || L[0] || null; }

// ---------- 말 ----------
const ROUNDW = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째', '열한째', '열두째', '열셋째', '열넷째', '열다섯째', '열여섯째', '열일곱째', '열여덟째', '열아홉째', '스무째'];
const roundWord = n => (ROUNDW[n] || '여러') + ' 합';
const KINDW = { 공: '공세', 변: '변초', 수: '수비', 살: '절초' };
const moraleW = m => m >= 75 ? '드높다' : m >= 50 ? '굳건하다' : m >= 30 ? '흔들린다' : '무너진다';
const stateWords = f => {
  const w = [];
  for (const [p, v] of Object.entries(f.wounds || {})) if (v) w.push(`${p} ${H.SEV[v]}`);
  const st = [['poison', '중독'], ['bleed', '출혈'], ['stun', '마비'], ['slow', '둔화'], ['internal', '내상'], ['tired', '탈진'], ['confuse', '혼란']].filter(([k]) => f.status && f.status[k]).map(([, n]) => n);
  if (f.burst) st.push('회광반조');
  return w.concat(st);
};

// ---------- 그리기 ----------
function figHTML(f, cls) {
  if (!f) return '';
  if (f.back) return `<div class="img"><img src="${ROOT + f.img}" alt=""></div><div class="cap"><em>군사</em><h2>${esc(f.name)}</h2><p class="sub">진 뒤 막하에서 판을 읽는다</p><p class="meta">${live('ally').filter(x => !x.back).map(x => `${esc(x.name)} ${H.count(x.n || 1)}`).join(' · ')}</p></div>`;
  const sub = f.mob || f.unit ? (f.unit ? '부대' : K.REALMS[f.realm]) : `${H.realmName(f)}${H.qiName(f) ? ` · ${H.qiName(f)}` : ''}`;
  const fr = H.frac(f), sw = stateWords(f);
  const st = !f.mob ? `<span class="stance">자세 <b>${K.MY_GLYPH[H.stance(f)]}</b></span>` : '';
  return `<div class="img"><img src="${ROOT + f.img}" alt=""></div>
  <div class="cap">${f.ep ? `<em>${esc(f.ep)}</em>` : ''}<h2>${esc(f.name)}</h2><p class="sub">${sub}</p>
  <p class="hp${fr <= 0.3 ? ' low' : ''}"><span>${H.hpWord(f)}</span><i><i style="width:${(fr * 100).toFixed(1)}%"></i></i></p>
  <p class="meta">${f.mob || f.unit ? '' : `내공 ${H.qiWord(f.qi)}`}${st}</p>
  ${sw.length ? `<p class="wd">${sw.join(' · ')}</p>` : ''}</div>`;
}
function draw() {
  $('#round').textContent = roundWord(S.round);
  $('#me').innerHTML = figHTML(S.ctrl); $('#me').classList.toggle('down', !H.alive(S.ctrl));
  const t = S.tgt && H.alive(S.tgt) ? S.tgt : pickTarget(); S.tgt = t;
  $('#tgt').innerHTML = figHTML(t);
  // 곁의 동료와 다른 적: 이름과 상태 한 줄. 적 이름을 누르면 노릴 대상이 바뀐다
  const mates = live('ally').filter(f => f !== S.ctrl);
  $('#mates').innerHTML = mates.length ? `<h3>곁</h3>${mates.map(f => `<li>${esc(f.name)}<span>${H.hpWord(f)}</span></li>`).join('')}` : '';
  const others = live('foe').filter(f => f !== t);
  const more = S.wait.foe.length;
  $('#others').innerHTML = others.length || more ? `<h3>그 밖의 적</h3>${others.map(f => `<li><button data-uid="${f.uid}">${esc(f.name)}</button><span>${H.hpWord(f)}</span></li>`).join('')}${more ? `<li class="more">뒤에 ${H.count(S.wait.foe.reduce((n, f) => n + (f.n || 1), 0))} 더</li>` : ''}` : '';
  $('#others').querySelectorAll('button').forEach(b => b.onclick = () => { if (S.turn) { S.tgt = byUid(+b.dataset.uid); draw(); cards(); } });
  drawWar(); drawLine();
}
function drawWar() {
  const w = S.war, box = $('#war');
  let h = '';
  if (w) {
    const d = w.duel;
    h = `<span>${w.ally.name} ${H.count(w.ally.n)} · 사기가 ${moraleW(w.ally.morale)}</span><b>${H.warWord(w)}</b><span>${w.foe.name} ${H.count(w.foe.n)} · 사기가 ${moraleW(w.foe.morale)}</span>
      <span class="duel">고개 위 맹상과 흑풍노마 <i><i style="left:${(d.a * 100).toFixed(0)}%"></i></i> ${d.done ? (d.done === 'ally' ? '맹상이 이겼다' : '맹상이 밀려났다') : d.a > 0.6 ? '맹상이 앞선다' : d.a < 0.4 ? '흑풍노마가 앞선다' : '팽팽하다'}</span>`;
  } else if (S.goal) {
    const d = S.dist;
    h = `<span>등 뒤의 추격</span><span class="run"><i><i style="left:${(d / S.goal * 100).toFixed(0)}%"></i></i></span><b>${d >= S.goal ? '나루에 닿았다' : d <= 0 ? '등 뒤에 붙었다' : d <= 1 ? '손이 닿을 거리' : d >= S.goal - 1 ? '나루가 보인다' : '거리를 벌리는 중'}</b><span>숲 끝 나루</span>`;
  }
  box.hidden = !h; box.innerHTML = h;
}
// 시각표: 가로선 위(우리)와 아래(적)에 얼굴 점. 다음다음 차례는 흐리게. 내 차례에는 고른 박자의 다음 자리가 미리 뜬다
const toks = new Map();
function drawLine() {
  const box = $('#line .lane');
  const ents = [];
  for (const f of live()) {
    const g = gapOf(f);
    ents.push({ k: f.uid + 'a', f, t: f.t });
    if (f !== S.ctrl || !S.turn) ents.push({ k: f.uid + 'b', f, t: f.t + g, ghost: 1 });
  }
  if (S.turn) ents.push({ k: 'pre', f: S.ctrl, t: S.clock + gapOf(S.ctrl, S.style, S.hover && S.hover.f), pre: 1 });
  const seen = new Set();
  for (const e of ents) {
    const dt = e.t - S.clock; if (dt > WIN) continue;
    let el = toks.get(e.k);
    if (!el) { el = document.createElement('div'); el.innerHTML = `<i style="background-image:url('${ROOT + e.f.img}')"></i>`; box.appendChild(el); toks.set(e.k, el); el.title = e.f.name; }
    el.className = `tok ${e.f.side}${e.f === S.ctrl ? ' me' : ''}${e.ghost ? ' ghost' : ''}${e.pre ? ' pre' : ''}${e.f === S.tgt ? ' tg' : ''}${e.f.mob || e.f.unit ? ' crowd' : ''}`;
    el.style.left = `${clamp(dt / WIN, 0, 1) * 100}%`;
    seen.add(e.k);
  }
  for (const [k, el] of toks) if (!seen.has(k)) { el.remove(); toks.delete(k); }
}
// 이야기 줄: 새 줄이 크게, 지난 두 줄이 흐리게
function say(t, cls) {
  S.log.push(t);
  const box = $('#story');
  const p = document.createElement('p'); p.className = 'ln' + (cls ? ' ' + cls : ''); p.innerHTML = t;
  box.prepend(p);
  [...box.children].forEach((c, i) => { c.dataset.age = Math.min(i, 3); if (i > 3) c.remove(); });
}

// ---------- 연출 ----------
function jolt(f, big) { const el = f === S.ctrl ? $('#me') : f === S.tgt ? $('#tgt') : null; if (!el) return; el.classList.remove('hit', 'hitbig'); void el.offsetWidth; el.classList.add(big ? 'hitbig' : 'hit'); }
function cut(f, strong) { const el = f === S.ctrl ? $('#me .img') : f === S.tgt ? $('#tgt .img') : null; if (!el) return; const s = document.createElement('b'); s.className = 'cut' + (strong ? ' strong' : ''); el.appendChild(s); setTimeout(() => s.remove(), 700); }
function flash(k) { const fx = $('#fx'); fx.className = 'fx ' + k; void fx.offsetWidth; fx.classList.add('on'); }
async function play(evs, att, style) {
  for (const e of evs) {
    const who = e.who ? byUid(e.who) : null, tgt = e.tgt ? byUid(e.tgt) : null;
    if (e.k === 'hit') { if (tgt) { if (!tgt.mob && !tgt.unit && tgt !== S.tgt && tgt !== S.ctrl && att === S.ctrl) S.tgt = tgt; jolt(tgt, e.frac > 0.25 || e.killed > 1); cut(tgt, style === 'strong'); } draw(); say(e.t); await wait(820); continue; }
    if (e.k === 'my') { say(e.t, e.good ? 'good' : 'bad'); await wait(560); continue; }
    if (e.k === 'gang') { flash('gang'); say(e.t, 'em'); await wait(700); continue; }
    if (e.k === 'wound') { if (who) jolt(who, 1); if (e.sev >= 3) flash('cut'); draw(); say(e.t, 'wd'); await wait(e.sev >= 3 ? 1400 : 900); continue; }
    if (e.k === 'grow') { flash('grow'); draw(); say(e.t, 'grow'); await wait(e.big ? 1400 : 950); continue; }
    if (e.k === 'burst') { flash('burst'); draw(); say(e.t, 'em'); await wait(1300); continue; }
    if (e.k === 'war') { draw(); say(e.t, 'war'); await wait(e.big ? 1300 : 800); continue; }
    if (e.k === 'miss') { say(e.t, 'mute'); await wait(620); continue; }
    draw(); say(e.t, e.k === 'dot' ? 'mute' : ''); await wait(e.k === 'dot' ? 420 : 640);
  }
}

// ---------- 패: 한 번에 넷 ----------
const howOf = x => { const f = x.f, h = f.hits ? f.hits[x.tier || 0] || 0 : 0, b = []; if (f.t) b.push(KINDW[f.t] + (h > 1 ? ` · ${H.count(h)} 갈래` : '')); if (f.area) b.push('여럿을 휩쓴다'); if (f.q && S.ctrl.realm >= 4) b.push(S.ctrl.realm >= 5 ? '강기' : '검기'); if (f.self) b.push(Object.entries(f.self).filter(([, v]) => v).map(([k, v]) => `${H.ST_NAME[k]} ${v > 0 ? '오름' : '꺾음'}`).join(', ')); return b.join(' · '); };
const lineOf = x => { const p = (x.f.desc || '').split('. ').slice(1).join('. ').replace(/\.$/, ''); return p ? p + '.' : (x.f.word || ''); };
function deck() {
  const c = S.ctrl, out = [];
  if (S.page === 0) {
    if (C.role === '지휘관') return H.forms(c).slice(0, 4).map(x => ({ x, n: x.f.n, sub: x.f.desc, my: x.f.my }));
    if (C.role === '군사') return [0, 1, 3, 4].map(i => H.ploys()[i]).map(f => ({ x: { f, art: null, tier: 0, ok: true }, n: f.n, sub: f.ploy.line + (f.ploy.prep ? ' 준비가 길어 다음 차례가 늦다.' : ''), my: f.my }));
    if (C.role === '병사') return H.soldier().map(f => ({ x: { f, art: null, tier: 0, ok: true }, n: f.n, sub: f.desc, my: f.my }));
    const lo = H.loadout(c, 4);
    for (const x of lo) out.push({ x, n: x.f.n, art: x.art.n, sub: lineOf(x), kind: howOf(x), my: x.f.my, tier: x.tier });
    if (!lo.some(x => x.ok)) out[out.length ? out.length - 1 : 0] = { x: { f: H.BASIC, art: null, tier: 0, ok: true }, n: H.BASIC.n, sub: H.BASIC.desc, my: H.BASIC.my };
    return out;
  }
  // 둘째 장: 숨·약·비상수·물러섬
  if (C.role === '지휘관') return [
    { x: { f: H.forms(c)[4].f, art: null, tier: 0, ok: true }, n: '버티기', sub: H.forms(c)[4].f.desc, my: '유' },
    { sp: 'drum', n: '북을 울린다', sub: '부대의 사기가 오르고 손이 무거워진다.', my: '강' },
    { sp: 'call', n: '전령을 보낸다', sub: S.called ? '이미 지원을 청했다.' : '후방의 부대를 부른다. 한 번뿐.', my: '환', off: S.called },
    { sp: 'run', n: '퇴각', sub: '전군을 물린다. 진다.', my: '유' }];
  if (C.role === '군사') { const P = H.ploys(); return [
    { x: { f: P[S.war ? 2 : 5], art: null, tier: 0, ok: true }, n: P[S.war ? 2 : 5].n, sub: P[S.war ? 2 : 5].ploy.line, my: '환' },
    { sp: 'drum', n: '북을 울린다', sub: '부대의 사기가 오르고 손이 무거워진다.', my: '강' },
    { sp: 'call', n: '전령을 보낸다', sub: S.called ? '이미 지원을 청했다.' : '후방의 부대를 부른다. 한 번뿐.', my: '환', off: S.called },
    { sp: 'run', n: '퇴각', sub: '전군을 물린다. 진다.', my: '유' }]; }
  out.push({ x: { f: H.BREATH, art: null, tier: 0, ok: true }, n: '숨 고르기', sub: '기력을 추스른다. 내공은 돌아오지 않는다.', my: '유' });
  const bag = Object.entries(S.items).filter(([, n]) => n > 0);
  out.push({ sp: 'bag', n: '소지품', sub: bag.length ? bag.map(([k]) => k).join(' · ') : '남은 것이 없다.', my: '환', off: !bag.length });
  if (SC.lethal && !c.spent && !c.burst && C.role === '무인') out.push({ sp: 'burst', n: '목숨을 건다', sub: c.hp < c.hpMax * 0.4 ? '회광반조. 잠시 경지를 넘는다. 끝나면 무너지고 두 계절을 앓는다.' : '아직은 때가 아니다. 크게 다쳐야 열린다.', my: '강', off: c.hp >= c.hpMax * 0.4 });
  else if (c.heart) out.push({ sp: 'heart', n: `${c.heart.a.n} 운용`, sub: '내력을 끌어올려 힘과 방비를 세운다. 내공 소모 보통.', my: '유', off: c.qi < 0.5 });
  out.push({ sp: 'run', n: C.s === 'spar' ? '패배를 인정한다' : S.goal ? '숲으로 몸을 던진다' : '물러선다', sub: C.s === 'spar' ? '검을 거두고 포권한다.' : '빈틈을 보아 싸움판을 빠져나간다.', my: '유' });
  return out.slice(0, 4);
}
function bagDeck() { return Object.entries(S.items).filter(([, n]) => n > 0).slice(0, 4).map(([k, n]) => ({ sp: 'item', item: k, n: k, sub: `${K.ITEMS[k].line} 남은 것 ${H.count(n)}.`, my: '환', img: K.ITEMS[k].img })); }
function cards(list) {
  const c = S.ctrl, L = list || deck();
  S.deck = L;
  const tst = S.tgt && !S.tgt.mob ? H.stance(S.tgt) : null;
  const far = S.goal && S.dist >= 2;
  $('#cards').innerHTML = L.map((d, i) => {
    const x = d.x, fm = x && x.f, cost = fm && !fm.order && !fm.ploy && !fm.sol ? H.costOf(c, fm) : 0;
    let off = d.off || (x && x.ok === false), note = x && x.note ? x.note : '';
    if (fm && far && fm.hits && fm.hits[x.tier || 0] && !fm.self) { off = true; note = '멀어서 닿지 않는다'; }
    const good = tst && fm && fm.my && H.myVs(fm.my, tst) > 1, bad = tst && fm && fm.my && H.myVs(fm.my, tst) < 1;
    const plain = x && !canStyle(x);
    const reread = fm && c.last === fm.n && !fm.basic && !fm.order && !fm.ploy;
    return `<button class="card${off ? ' off' : ''}${good ? ' good' : ''}" data-i="${i}">
      <span class="no">${i + 1}</span><span class="gl">${d.img ? `<img src="${ROOT + d.img}" alt="">` : K.MY_GLYPH[d.my] || ''}</span>
      <b>${esc(d.n)}</b>${d.art ? `<small class="art">${esc(d.art)}</small>` : ''}
      <span class="sub">${d.sub || ''}</span>
      <span class="ft">${note ? `<em>${note}</em>` : [d.kind || '', cost ? `내공 소모 ${H.costWord(cost)}` : '', good ? '<em class="acc">상성이 맞다</em>' : bad ? '상성이 어긋난다' : '', plain ? '속·강은 아직' : '', reread ? '방금 쓴 수 — 읽히기 쉽다' : ''].filter(Boolean).join(' · ')}</span></button>`;
  }).join('');
  $('#cards').querySelectorAll('.card').forEach(b => {
    const d = L[+b.dataset.i];
    b.onclick = () => pickCard(d);
    b.onmouseenter = () => { S.hover = d.x || null; drawLine(); };
    b.onmouseleave = () => { S.hover = null; drawLine(); };
  });
  $('#page').textContent = list ? '← 돌아간다' : S.page ? '← 초식' : (LEAD ? '다른 명령 →' : '다른 수 →');
  $('#page').onclick = () => { if (list) return cards(); S.page = 1 - S.page; cards(); };
  modeBar();
}
function modeBar() {
  for (const b of document.querySelectorAll('#mode button')) b.classList.toggle('on', b.dataset.s === S.style);
  $('#why').textContent = STYLE[S.style].why;
}
document.querySelectorAll('#mode button').forEach(b => b.onclick = () => { S.style = b.dataset.s; modeBar(); drawLine(); });
function pickCard(d) {
  if (!S.turn || !d || d.off || (d.x && d.x.ok === false)) return;
  if (d.sp === 'bag') return cards(bagDeck());
  const x = d.x, fm = x && x.f;
  if (fm && S.goal && S.dist >= 2 && fm.hits && fm.hits[x.tier || 0] && !fm.self) return;
  const style = x && !canStyle(x) ? 'norm' : S.style;
  S.turn = false; $('#act').classList.add('wait');
  S.resolve({ d, x, style });
}
document.addEventListener('keydown', e => {
  if (S.over) return;
  if (e.key === 'q' || e.key === 'Q') { S.style = 'fast'; modeBar(); drawLine(); }
  else if (e.key === 'w' || e.key === 'W') { S.style = 'norm'; modeBar(); drawLine(); }
  else if (e.key === 'e' || e.key === 'E') { S.style = 'strong'; modeBar(); drawLine(); }
  else if (/^[1-4]$/.test(e.key) && S.deck) pickCard(S.deck[+e.key - 1]);
  else if (e.key === 'Tab') { e.preventDefault(); if (S.turn) $('#page').click(); }
});
function playerTurn() {
  return new Promise(res => { S.turn = true; S.page = 0; S.hover = null; S.resolve = res; $('#act').classList.remove('wait'); draw(); cards(); });
}

// ---------- 한 차례 ----------
const ctxOf = (f, style, tgt) => {
  const ctx = { style: style === 'norm' ? null : style, lethal: SC.lethal, war: S.war, squad: S.squad, massMul: LEAD ? (f.back ? 1.5 : 2.6) : 1 };
  if (f === S.hero && C.prep.includes('독')) ctx.poison = 1;
  if (f === S.ctrl && S.first && C.prep.includes('암습')) ctx.ambush = 1;
  // 협공: 같은 편 다른 사람이 막 친 상대를 이어 치면 막을 손이 모자란다
  const h = tgt && S.hits[tgt.uid];
  if (h && h.side === f.side && h.who !== f.uid && S.clock - h.t < 40) ctx.gang = 2;
  return ctx;
};
async function strike(f, x, tgt, style) {
  const fm = x.f, out = [];
  if (fm.ploy && fm.ploy.prep) { f.plan = f.plan || {}; f.plan[fm.n] = 1; } // 준비 시간은 대기값으로 치른다
  const ctx = ctxOf(f, style, tgt);
  if (f.last === fm.n && !fm.basic && !fm.order && !fm.ploy && !fm.sol) ctx.accMul = 0.85;
  if (ctx.gang) out.push({ k: 'gang', t: `협공 — ${J(tgt.name, '은')} 두 사람의 칼을 한꺼번에 받아야 했다.` });
  const mv = x.art && x.art.role === '경신';
  const keep = tgt && tgt.hpRef; if (ctx.ambush && tgt && !tgt.mob) tgt.hpRef = tgt.hpMax * 0.6;
  const ev = H.strike(f, mv && !fm.hits[x.tier || 0] ? null : tgt, x, ctx);
  if (ctx.ambush && tgt && !tgt.mob) tgt.hpRef = keep;
  out.push(...ev);
  if (mv && S.goal && f === S.ctrl) {
    // 거리는 발의 차이로 벌린다. 쫓는 자가 빠를수록, 가볍게 서두를수록 헛걸음이 는다
    const best = Math.max(...live('foe').filter(x => !x.mob).map(x => H.speed(x)).concat([0.01]));
    const p = clamp(0.5 + 0.55 * Math.log2(H.speed(f) / best), 0.22, 0.88) * (style === 'fast' ? 0.72 : 1);
    f.sta = Math.max(0, f.sta - 7);
    if (R() < p) { const g = style === 'strong' ? 2 : 1; S.dist = Math.min(S.goal, S.dist + g); out.push({ k: 'line', t: `「${fm.n}」 — 나무 사이로 몸을 날렸다. 추격과의 거리가 ${g > 1 ? '크게 ' : ''}벌어진다.` }); }
    else out.push({ k: 'line', t: `「${fm.n}」 — 뿌리에 발이 걸렸다. 거리를 벌리지 못했다.` });
  }
  const landed = ev.find(e => e.k === 'hit');
  if (landed && tgt) S.hits[tgt.uid] = { t: S.clock, side: f.side, who: f.uid };
  // 강: 들어가면 상대 자세가 무너져 차례가 밀린다
  if (landed && style === 'strong' && tgt && H.alive(tgt) && !tgt.mob && !tgt.unit) { tgt.t += 24; out.push({ k: 'line', who: tgt.uid, t: `무거운 수에 ${tgt.name}의 자세가 무너졌다. 다음 차례가 밀린다.` }); }
  if (fm.ploy && fm.ploy.named && !S.war) { const A = ARMY[C.s]; const v = live('ally').find(x => x.id && x.id.startsWith('sis')); if (v) { H.shift(v, 'atk', 1, out); H.shift(v, 'spd', 1, out); } else if (!S.rivalIn) { S.rivalIn = 1; const n = person(A.rival, 'ally'); enter(n, 'ally'); out.push({ k: 'line', t: `아껴 둔 ${J(n.name, '이')} 싸움판에 뛰어들었다.` }); } }
  if (landed && tgt && !tgt.mob && !tgt.unit && H.alive(tgt) && tgt.hp < tgt.hpMax * 0.3 && !tgt.crisis) { tgt.crisis = 1; H.insight(tgt, out, 'crisis'); }
  if (landed && ev.some(e => e.k === 'my' && e.good) && f === S.ctrl) H.insight(f, out);
  if (landed && tgt && !H.alive(tgt)) {
    S.kills++; out.push({ k: 'down', t: `${J(tgt.name, '이')} 쓰러졌다.` });
    // 짝을 이룬 자(쌍살)는 하나가 쓰러지면 합격이 깨진다
    const pair = /^twin/.test(tgt.id) && live(tgt.side).find(x => /^twin/.test(x.id));
    if (pair) { H.shift(pair, 'atk', -1, out); H.shift(pair, 'spd', -1, out); out.push({ k: 'line', t: `짝을 잃은 ${pair.name}의 합격이 깨졌다. 칼끝이 흔들린다.` }); }
  }
  // 같은 박자를 거듭하면 몸이 따라오지 못한다
  if (fm.my) f.cur = x; // 마지막에 펼친 수가 곧 지금의 자세(상대가 읽고 상성을 노린다)
  f.run = f.lastStyle === style ? (f.run || 1) + 1 : 1; f.lastStyle = style; f.last = fm.n;
  if (f.run >= 3 && style !== 'norm' && !f.unit) { f.sta = Math.max(0, f.sta - 12); if (f === S.ctrl) out.push({ k: 'line', t: style === 'fast' ? '가벼운 수만 거듭하자 숨이 가빠진다.' : '무거운 수를 거듭하자 어깨가 굳는다.' }); }
  f.t = S.clock + gapOf(f, style, fm) * (fm.ploy && fm.ploy.prep ? 1 + 0.45 * fm.ploy.prep : 1);
  if (f === S.ctrl) S.first = false;
  return out;
}
async function special(f, d) {
  const out = [];
  if (d.sp === 'item') { const tg = live('foe'); H.useItem(f, d.item, tg, out); S.items[d.item]--; if (K.ITEMS[d.item].fx === 'smoke' && S.goal) { S.dist = Math.min(S.goal, S.dist + 1); } f.t = S.clock + gapOf(f) * 0.8; return out; }
  if (d.sp === 'burst') { H.burst(f, out); f.t = S.clock + gapOf(f, 'fast'); return out; }
  if (d.sp === 'heart') { f.qi = Math.max(0, f.qi - 0.6); H.shift(f, 'atk', 1, out); H.shift(f, 'def', 1, out); out.unshift({ k: 'line', t: `${J(f.name, '이')} ${f.heart.a.n}의 기운을 끌어올렸다.` }); f.t = S.clock + gapOf(f); return out; }
  if (d.sp === 'drum') { for (const u of live('ally')) H.shift(u, 'atk', 1, out); if (S.war) S.war.ally.morale = clamp(S.war.ally.morale + 6, 0, 100); out.unshift({ k: 'line', t: '북소리가 울렸다. 대열이 함성을 질렀다.' }); f.t = S.clock + gapOf(f); return out; }
  if (d.sp === 'call') { S.called = 1; const [n, m, r, img] = ARMY[C.s].help; S.pendingHelp = { at: S.round + 2, u: troop(n, m, r, 'ally', img) }; out.push({ k: 'line', t: `전령이 말을 달렸다. ${J(n, '이')} 두 합 뒤에 닿는다.` }); f.t = S.clock + gapOf(f); return out; }
  if (d.sp === 'run') return flee(f);
  return out;
}
function flee(f) {
  if (C.s === 'spar') { say(`${J(f.name, '은')} 검을 거두고 포권했다. 「졌소.」`); end(false, '패배를 인정했다'); return []; }
  if (LEAD) { say('징이 울렸다. 전군이 물러난다.'); end(false, '퇴각'); return []; }
  const best = Math.max(...live('foe').map(x => H.speed(x)));
  const p = clamp(0.3 + 0.35 * Math.log2(H.speed(f) / best) + (f.status.phantom ? 0.3 : 0) + (S.goal ? 0.1 : 0), 0.08, 0.85);
  if (R() < p) { say('틈을 보아 싸움판을 빠져나갔다.'); end(false, '빠져나왔다'); return []; }
  f.t = S.clock + gapOf(f);
  return [{ k: 'line', t: '빠져나갈 틈이 없다. 적이 길을 막았다.' }];
}
// 상대와 동료의 박자: 익힌 초식이면 상대가 무너졌을 때 무겁게, 쫓길 때는 가볍게
function aiStyle(f, x, tgt) {
  if (!canStyle(x) || f.mob) return 'norm';
  if (tgt && H.frac(tgt) < 0.35 && R() < 0.55) return 'strong';
  const r = R(); return r < 0.25 ? 'fast' : r < 0.45 ? 'strong' : 'norm';
}
async function aiTurn(f) {
  const foes = front(enemy(f)), mine = live(f.side);
  if (!foes.length) { f.t = S.clock + gapOf(f); return; }
  // 추격: 멀면 쫓는 자는 거리를 좁힌다. 무리는 뒤처진다
  if (S.goal && f.side === 'foe' && S.dist >= 2) {
    if (!f.mob) { S.dist--; say(`${J(f.name, '이')} 나뭇가지를 밟고 날아왔다. 거리가 좁혀진다.`, 'mute'); }
    f.t = S.clock + gapOf(f) * (f.mob ? 1.4 : 1); drawWar(); await wait(420); return;
  }
  const d = H.think(f, foes, mine, { lethal: SC.lethal });
  if (!d) { f.t = S.clock + gapOf(f); return; }
  if (d.burst) { const out = []; H.burst(f, out); f.t = S.clock + gapOf(f, 'fast'); await play(out, f); return; }
  let tgt = d.tgt;
  if (f.side === 'foe' && !d.pick.f.area && R() < 0.45) { const L = foes.filter(x => !x.mob && !x.unit); if (L.length > 1) tgt = L[Math.floor(R() * L.length)]; } // 적도 한 사람만 노리지는 않는다
  if (f.side === 'ally' && S.tgt && H.alive(S.tgt) && R() < 0.75 && !(d.pick.f.area && !S.tgt.mob)) tgt = S.tgt; // 동료는 내가 노리는 상대를 함께 친다
  const style = aiStyle(f, d.pick, tgt);
  const out = await strike(f, d.pick, tgt, style);
  await play(out, f, style);
}

// ---------- 합의 경계: 상처·전황·합류 ----------
async function advance(t) {
  while (t >= S.round * 100 && !S.over) {
    S.round++;
    const out = [];
    for (const f of all()) H.tick(f, out);
    if (out.length) await play(out.filter(e => e.k !== 'dot' || R() < 0.5));
    for (const side of ['ally', 'foe']) for (let i = 0; i < S.act[side].length; i++) if (!H.alive(S.act[side][i]) && S.wait[side].length && S.act[side][i] !== S.ctrl) { const n = S.wait[side].shift(); S.act[side][i] = n; n.t = S.clock + gapOf(n) * 0.5; say(`${J(n.name, '이')} 빈자리로 들어섰다.`, 'mute'); }
    if (!LEAD) for (const j of SC.join) if (j.round === S.round) {
      if (C.role === '병사' && j.side === 'foe' && !j.who.startsWith('mob:')) { say(`멀리서 ${K.CAST[j.who].name}의 깃발이 다른 쪽 대열을 찢고 들어갔다. 우리 오(伍) 앞은 아니다.`, 'mute'); if (S.war) S.war.ally.morale = clamp(S.war.ally.morale - 6, 0, 100); continue; } say(`<b>${j.side === 'ally' ? '지원' : '난입'}</b> — ${j.line}`, j.side === 'ally' ? 'good' : 'em'); enter(person(j.who, j.side), j.side); flash(j.side === 'ally' ? 'grow' : 'gang'); draw(); await wait(900); if (j.who === 'tang' && S.goal) { for (const f of live('foe')) f.t += 60; say('비침에 발이 묶인 추격자들이 멈칫했다.', 'mute'); } }
    if (LEAD) {
      const A = ARMY[C.s];
      if (S.round === 3) { const [n, m, r, img] = A.late; enter(troop(n, m, r, 'foe', img), 'foe'); say(`<b>난입</b> — ${J(n, '이')} 몰려왔다.`, 'em'); await wait(800); }
      if (S.round === A.bossAt) { const b = H.make(A.boss, { side: 'foe' }); S.boss = b; enter(b, 'foe'); say(`<b>적장</b> — ${b.ep ? `「${b.ep}」 ` : ''}${J(b.name, '이')} 직접 나섰다.`, 'em'); flash('gang'); await wait(900);
        if (!S.rivalIn) { S.rivalIn = 1; const v = person(A.rival, 'ally'); enter(v, 'ally'); say(`<b>맞수</b> — ${J(v.name, '이')} 검을 뽑아 ${b.name}의 앞을 막아섰다. 두 고수의 싸움이 전열을 가른다.`, 'good'); await wait(900); } }
      if (S.pendingHelp && S.round >= S.pendingHelp.at) { const u = S.pendingHelp.u; S.pendingHelp = null; enter(u, 'ally'); say(`<b>지원</b> — ${J(u.name, '이')} 달려왔다.`, 'good'); await wait(800); }
    }
    if (S.war) {
      const ours = live('foe').length, theirs = live('ally').length;
      const ev = H.warTick(S.war, { ally: 1 + Math.min(0.3, S.kills * 0.03), foe: (LEAD ? 1.1 : 1) + (ours > theirs ? 0.08 : 0), duel: S.war.duelBoost ? 0.05 : 0 });
      if (ev.length) await play(ev);
    }
    draw();
    if (checkEnd()) return;
  }
}

// ---------- 끝 ----------
function checkEnd() {
  if (S.over) return true;
  const h = S.ctrl, hero = S.hero;
  if (S.goal && S.dist >= S.goal) { say('숲이 끝나고 나루의 등불이 보였다. 추격의 발소리가 멀어진다.', 'good'); return end(true, '살아서 빠져나왔다'); }
  if (C.s === 'spar') { const f = S.act.foe[0]; if (f.hp < f.hpMax * 0.3) { say(`${J(f.name, '이')} 검을 내렸다. 「내가 졌소.」`); return end(true, '비무에서 이겼다'); } if (hero.hp < hero.hpMax * 0.3) { say(`${J(f.name, '이')} 칼끝을 ${hero.name}의 목 앞에 멈췄다.`); return end(false, '비무에서 졌다'); } }
  if (!LEAD && !H.alive(hero)) return end(false, '쓰러졌다');
  if (LEAD && !front('ally').length) return end(false, '부대가 무너졌다');
  if (LEAD && !H.alive(S.ctrl)) { const n = front('ally').find(f => f.unit); if (!n) return end(false, '부대가 무너졌다'); S.ctrl = n; say(`${J(n.name, '이')} 깃발을 이어받았다.`, 'mute'); }
  if (S.war) { const w = H.warEnd(S.war); if (w) return end(w === 'ally', w === 'ally' ? '마교가 물러났다' : '연합이 무너졌다'); }
  if (C.s === 'melee' && !LEAD && !live('foe').some(f => f.id === 'chief')) { for (const f of live('foe')) if (f.mob) f.n = 0; say('채주가 쓰러지자 졸개들이 도끼를 버리고 흩어졌다.', 'good'); return end(true, '채주를 꺾었다'); }
  if (LEAD && S.boss && !H.alive(S.boss)) { say(`${J(S.boss.name, '이')} 쓰러지자 적의 대열이 무너졌다.`, 'good'); return end(true, '적장을 꺾었다'); }
  if (!live('foe').length && !S.wait.foe.length) return end(true, S.war ? '눈앞의 적을 쓸어냈다' : live('foe').length ? '버텨 냈다' : '상대가 쓰러졌다');
  if (S.round > 24) { const won = S.war ? /우세/.test(H.warWord(S.war)) : H.frac(hero) > Math.max(...live('foe').map(H.frac)); say('해가 기울었다. 서로 물러섰다.'); return end(won, won ? '버텨 냈다' : '물러섰다'); }
  return false;
}
function end(won, how) {
  if (S.over) return true;
  S.over = true; S.turn = false; draw();
  const r = H.result(S.hero, won, { how, scene: SC.n, role: C.role, rounds: S.round, engine: 'tempo' });
  const box = $('#result');
  const rows = [['상처', r.wounds.length ? r.wounds.join(', ') : '없다'], ['내공', H.qiWord(S.hero.qi)], ['얻은 것', r.growth.length ? r.growth.join(', ') : '없다'], ['요양', r.seasons ? `${['', '한', '두'][r.seasons] || '여러'} 계절` : '필요 없다']];
  if (r.qiLoss) rows.push(['대가', r.qiLoss]);
  box.innerHTML = `<div class="in"><p class="k">${esc(SC.n)} · ${roundWord(S.round)}</p><h2>${won ? '이겼다' : '졌다'}</h2><p class="how">${esc(how)}</p>
  <dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
  <p class="go"><a href="${location.search ? location.pathname + location.search.replace(/([?&])seed=\d+&?/, '$1') : location.pathname}">다시</a><a href="../">여섯 전투</a></p></div>`;
  box.hidden = false;
  return true;
}

// ---------- 시작 ----------
async function main() {
  build();
  document.title = `선후수 · ${SC.n}`;
  $('#scene').textContent = `${SC.n} — ${SC.sub}`;
  $('#kick').textContent = `${SC.time} · ${SC.sub.split(' · ')[0]}`;
  $('#role').textContent = C.role === '무인' ? '' : C.role;
  draw();
  say(SC.open);
  if (C.prep.length) say(`준비 — ${C.prep.map(p => K.PREPS[p]).join(' ')}`, 'mute');
  await wait(900);
  while (!S.over) {
    const L = live(); if (!L.length) break;
    const f = L.reduce((a, b) => (b.t < a.t ? b : a));
    await advance(f.t);
    if (S.over) break;
    S.clock = Math.max(S.clock, f.t);
    if (!H.alive(f)) continue;
    if (f === S.ctrl) {
      const { d, x, style } = await playerTurn();
      let out;
      if (d.sp) out = await special(f, d);
      else { const tgt = S.tgt && H.alive(S.tgt) ? S.tgt : pickTarget(); out = await strike(f, x, x.f.area && live('foe').find(m => m.mob || m.unit) && !tgt.mob ? live('foe').find(m => m.mob || m.unit) : tgt, style); }
      if (S.over) break;
      await play(out, f, style);
    } else await aiTurn(f);
    draw();
    if (checkEnd()) break;
  }
}
window.__tempo = { S, C };
main();
})();
