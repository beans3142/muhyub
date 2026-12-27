// 무공 대결 — 포켓몬식 동시 선택 턴, 묘리 상성과 효과. 설계 docs/archive/history/combat-v3-design.md 5-1. 판정은 ../core/hab.js(선후수와 공유).
(function () {
const K = window.KH, H = window.HAB, J = H.J;
const $ = s => document.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ROOT = '../../../';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- 설정(허브가 주소로 넘긴다) ----------
const Q = new URLSearchParams(location.search);
const rs = (v, d) => { if (!v) return d; const [r, s] = v.split('.').map(Number); return { realm: Math.max(1, Math.min(8, r | 0)), stage: Math.max(0, Math.min(2, s | 0)) }; };
const cfg = { s: K.SCENES[Q.get('s')] ? Q.get('s') : 'death', role: Q.get('role') || '무인', sex: Q.get('sex') === 'f' ? 'f' : 'm', me: rs(Q.get('me'), { realm: 3, stage: 1 }), foe: rs(Q.get('foe'), null), prep: (Q.get('prep') || '').split(',').filter(p => K.PREPS[p] && p !== '없음'), seed: +Q.get('seed') || 0, fast: Q.get('fast') === '1' };
if (!K.ROLES[cfg.role] || !K.ROLES[cfg.role].scenes.includes(cfg.s)) cfg.role = '무인';
if (cfg.seed) H.seed(cfg.seed);
const SC = K.SCENES[cfg.s];
const NUMW = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째', '열한째', '열두째'];
const roundWord = n => (NUMW[n] || `${n}번째`) + ' 합';

// ---------- 판 짜기 ----------
const S = { round: 0, allies: [], foes: [], waitA: [], waitF: [], war: null, dist: SC.distance || 0, goal: SC.goal || 0, items: {}, busy: false, over: false, kills: 0, hero: null, ploy: null, cooldown: {}, log: [] };
for (const [k, v] of Object.entries(K.ITEMS)) S.items[k] = v.n;
const foeRealm = () => cfg.foe || { realm: Math.max(1, Math.min(8, cfg.me.realm + (SC.foeRel || 0))), stage: null };
function person(id, side) {
  if (id === 'sis') id = cfg.sex === 'f' ? 'sisM' : 'sisF';
  if (id.startsWith('mob:')) { const [, kind, n] = id.split(':'); const m = K.MOBS[kind]; const top = side === 'foe' ? foeRealm().realm : cfg.me.realm; return H.mob(kind, +n, { side, realm: Math.min(m.realm, top) }); }
  const c = K.CAST[id];
  if (side === 'foe') { const fr = foeRealm(); return H.make(id, { side, realm: c.named ? c.realm : fr.realm, stage: c.named ? c.stage : (fr.stage != null ? fr.stage : c.stage) }); }
  return H.make(id, { side, realm: c.named ? c.realm : Math.max(1, cfg.me.realm - (id === 'tang' ? -1 : 0)), stage: c.named ? c.stage : Math.max(0, cfg.me.stage - 1) });
}
function unitOf(id, side) { // 지휘관·군사 판: 사람을 부대로
  const mk = (n, men, realm, img) => H.unit(n, men, realm, side, img);
  if (id === 'sis') return mk('화산 이대제자 조', 12, cfg.me.realm, cfg.sex === 'f' ? 'P_m2_2_sect' : 'P_f2_2_sect');
  if (id.startsWith('mob:')) { const [, kind, n] = id.split(':'); const m = K.MOBS[kind]; return mk(m.name + ' 무리', +n * 8, m.realm, m.img[0]); }
  const c = K.CAST[id]; return mk(`${c.ep || c.name}의 부대`, 40, c.realm, c.img);
}
function build() {
  const hero = H.make(cfg.sex === 'f' ? 'heroF' : 'heroM', cfg.me); S.hero = hero;
  const sideMake = cfg.role === '지휘관' || cfg.role === '군사' ? unitOf : person;
  if (cfg.role === '지휘관') { const u = H.unit('화산·연합 검진대', 60, cfg.me.realm, 'ally', 'C08'); u.cmd = 1; S.allies.push(u); S.ctrl = u; }
  else if (cfg.role === '군사') { const u = H.unit('정파 연합 본대', 70, Math.max(2, cfg.me.realm - 1), 'ally', 'C07'); S.allies.push(u); S.ctrl = u; S.ploy = 1; }
  else {
    if (cfg.role === '병사') { hero.realm = Math.min(hero.realm, 2); hero.stage = Math.min(hero.stage, 1); H.calc(hero); hero.hp = hero.hpMax; hero.soldier = 1; }
    S.allies.push(hero); S.ctrl = hero;
    if (cfg.role === '병사') { const sq = H.mob('leaguer', 4, { side: 'ally', realm: 2 }); sq.name = '같은 오(伍)의 동료'; S.squad = sq; S.allies.push(sq); }
  }
  for (const id of SC.ally) place(sideMake(id, 'ally'), 'ally');
  for (const id of SC.foe) place(sideMake(id, 'foe'), 'foe');
  if (SC.armies) S.war = H.war(SC);
}
const MAXA = 3, MAXF = 3;
function place(f, side) {
  const act = side === 'ally' ? S.allies : S.foes, wait = side === 'ally' ? S.waitA : S.waitF;
  if (act.filter(H.alive).length < (side === 'ally' ? MAXA : MAXF)) { const i = act.findIndex(x => !H.alive(x)); if (i >= 0) act[i] = f; else act.push(f); return true; }
  wait.push(f); return false;
}

// ---------- 그리기 ----------
// 이름은 글자로만 얹는다. 상태는 칩이 아니라 말 한 줄
const stWord = (k, v) => `${H.ST_NAME[k]}${v > 0 ? (v > 1 ? '이 크게 올랐다' : '이 올랐다') : (v < -1 ? '이 크게 꺾였다' : '이 꺾였다')}`.replace(/([가-힣])이 /, (m, c) => (c.charCodeAt(0) - 0xac00) % 28 ? m : c + '가 ');
const plateHTML = f => {
  const up = Object.entries(f.st).filter(([, v]) => v).map(([k, v]) => `<span class="${v > 0 ? 'up' : 'dn'}">${stWord(k, v)}</span>`);
  const bad = [['bleed', '출혈'], ['poison', '중독'], ['stun', '마비'], ['slow', '둔화'], ['awe', '위압'], ['internal', '내상'], ['tired', '탈진'], ['confuse', '혼란'], ['burst', '회광반조']].filter(([k]) => f.status[k] || (k === 'burst' && f.burst)).map(([, n]) => `<span class="dn">${n}</span>`);
  const wd = Object.entries(f.wounds).filter(([, v]) => v).map(([p, v]) => `<span class="dn">${p} ${H.SEV[v]}</span>`);
  const tags = [...wd, ...bad, ...up];
  const fr = H.frac(f);
  const sub = f.mob || f.unit ? `${K.REALMS[f.realm]}` : `${H.realmName(f)}${H.qiName(f) ? ` · ${H.qiName(f)}` : ''}`;
  return `${f.ep ? `<em class="ep">${esc(f.ep)}</em>` : ''}<b class="nm">${esc(f.name)}</b><span class="sub">${sub}</span>
  <i class="ln${fr <= 0.3 ? ' low' : ''}"><i style="width:${(fr * 100).toFixed(1)}%"></i></i>
  <span class="word${fr <= 0.3 ? ' low' : ''}">${H.hpWord(f)}${f.mob || f.unit ? '' : `<small>내공 ${H.qiWord(f.qi)}</small>`}</span>
  ${tags.length ? `<span class="tags">${tags.slice(0, 3).join('')}${tags.length > 3 ? `<span>외 ${H.count(tags.length - 3)}</span>` : ''}</span>` : ''}`;
};
function spriteHTML(f) {
  if (f.mob || f.unit) { const im = (f.imgs || [f.img, f.img, f.img]).slice(0, 3); while (im.length < 3) im.push(im[0]); return `<div class="crowd">${im.map((s, i) => `<img src="${ROOT + s}" alt="" class="c${i}">`).join('')}</div><em class="count">${H.count(f.n)}</em>`; }
  return `<img src="${ROOT + f.img}" alt="${esc(f.name)}">`;
}
function render() {
  $('#round').textContent = S.round ? roundWord(S.round) : '';
  for (const [row, list, side] of [['#foeRow', S.foes, 'foe'], ['#allyRow', S.allies, 'ally']]) {
    const box = $(row); box.innerHTML = '';
    list.forEach((f, i) => {
      const w = el('div', `unit ${side} n${list.length} s${i}${H.alive(f) ? '' : ' down'}${f === S.ctrl ? ' me' : ''}`); w.dataset.uid = f.uid;
      w.innerHTML = `<div class="sprite">${spriteHTML(f)}</div><div class="plate">${plateHTML(f)}</div>`;
      box.appendChild(w);
    });
  }
  if (S.war) {
    const w = S.war, a = w.ally.n * (0.6 + w.ally.morale / 100), b = w.foe.n * (0.6 + w.foe.morale / 100) * 1.25, x = a / (a + b);
    const d = w.duel, mA = K.CAST.mengsang, mF = K.CAST.ucheonak;
    $('#war').hidden = false;
    $('#war').innerHTML = `<div class="side a">${w.ally.name}<small>사기 ${moraleWord(w.ally.morale)}</small></div>
      <div class="tug"><b>${H.warWord(w)}</b><span class="bar2"><i style="width:${(x * 100).toFixed(1)}%"></i></span><small>${H.count(w.ally.n)} 대 ${H.count(w.foe.n)}</small></div>
      <div class="side f">${w.foe.name}<small>사기 ${moraleWord(w.foe.morale)}</small></div>
      <div class="duel" title="명숙의 결투"><img src="${ROOT + K.IMG + mA.img}.webp" alt=""><span class="needle"><i style="left:${(d.a * 100).toFixed(0)}%"></i></span><img src="${ROOT + K.IMG + mF.img}.webp" alt=""><small>${d.done ? (d.done === 'ally' ? '맹상이 이겼다' : '우천악이 이겼다') : d.a > 0.6 ? '맹상이 민다' : d.a < 0.4 ? '우천악이 민다' : '명숙의 결투'}</small></div>`;
  }
  if (S.goal) $('#round').textContent = `${S.round ? roundWord(S.round) + ' · ' : ''}${distWord()}`;
}
const moraleWord = m => m >= 75 ? '드높음' : m >= 50 ? '굳건' : m >= 30 ? '흔들림' : '무너짐';
const distWord = () => { const g = S.goal, d = S.dist; return d >= g ? '나루에 닿았다' : d <= 0 ? '등 뒤에 붙었다' : d === 1 ? '한 걸음 뒤' : d >= g - 1 ? '나루가 보인다' : '거리를 벌리는 중'; };
const unitEl = f => document.querySelector(`.unit[data-uid="${f.uid}"]`);
const byUid = uid => S.allies.concat(S.foes).find(f => f.uid === uid);

// ---------- 대사창 ----------
let skip = null;
async function say(t, ms = 900) {
  const p = $('#sayText'); p.innerHTML = t; $('#more').hidden = false;
  if (cfg.fast) return;
  await Promise.race([sleep(ms), new Promise(r => { skip = r; })]); skip = null;
}
document.addEventListener('click', e => { if (skip && !e.target.closest('.cmds,.deck,.result,.bar')) skip(); });
document.addEventListener('keydown', e => { if (skip && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); skip(); } });

// ---------- 연출 ----------
function stamp(f, txt, cls) { const u = unitEl(f); if (!u) return; const s = el('div', `stamp ${cls || ''}`, txt); u.querySelector('.sprite').appendChild(s); setTimeout(() => s.remove(), 1300); }
function lunge(f) { const u = unitEl(f); if (!u) return; u.classList.remove('lunge'); void u.offsetWidth; u.classList.add('lunge'); }
function shake(f, big) { const u = unitEl(f); if (!u) return; u.classList.remove('hit', 'hitbig'); void u.offsetWidth; u.classList.add(big ? 'hitbig' : 'hit'); }
function slash(f, my) { const u = unitEl(f); if (!u) return; const s = el('div', `slash my-${my || '강'}`); u.querySelector('.sprite').appendChild(s); setTimeout(() => s.remove(), 700); }
function flash(cls) { const fx = $('#fx'); fx.className = 'fx ' + cls; void fx.offsetWidth; fx.classList.add('on'); setTimeout(() => fx.classList.remove('on'), 500); }
const MYK = { 쾌: 'q', 강: 'g', 환: 'h', 유: 'y' };
async function play(evs, actor, pick) {
  for (const e of evs) {
    const who = e.who ? byUid(e.who) : null, tgt = e.tgt ? byUid(e.tgt) : null;
    if (e.k === 'my') { if (e.good) { flash('good'); if (tgt || who) stamp(tgt || who, K.MY_GLYPH[pick.f.my], 'myst m' + MYK[pick.f.my]); } await say(e.t, 850); continue; }
    if (e.k === 'hit') { if (tgt) { shake(tgt, e.frac > 0.25 || e.killed > 1); slash(tgt, pick && pick.f.my); } render(); await say(e.t, 1000); continue; }
    if (e.k === 'miss') { if (tgt) stamp(tgt, '빗나감', 'miss'); await say(e.t, 800); continue; }
    if (e.k === 'stat') { if (who) stamp(who, stWord(e.stat, e.d), e.d > 0 ? 'up' : 'dn'); render(); await say(e.t, 750); continue; }
    if (e.k === 'wound') { if (who) { shake(who, 1); if (e.sev >= 3) flash('cut'); } render(); await say(`<b class="wd">${e.t}</b>`, e.sev >= 3 ? 1500 : 1000); continue; }
    if (e.k === 'grow') { if (who) stamp(who, e.big ? '깨달음' : '간파', 'grow'); flash('wake'); render(); await say(`<b class="gw">${e.t}</b>`, e.big ? 1600 : 1100); continue; }
    if (e.k === 'burst') { flash('burst'); render(); await say(`<b class="bs">${e.t}</b>`, 1500); continue; }
    if (e.k === 'gang') { flash('gang'); await say(`<b class="gg">${e.t}</b>`, 900); continue; }
    if (e.k === 'war') { render(); await say(`<span class="wr">${e.t}</span>`, e.big ? 1600 : 1000); continue; }
    if (e.k === 'down') { render(); await say(e.t, 900); continue; }
    render(); await say(e.t, e.k === 'dot' ? 650 : 850);
  }
}

// ---------- 명령 ----------
const ROLE_CMD = {
  무인: [['초식', 'atk', '배운 초식을 펼친다'], ['신법·심법', 'mov', '몸을 바꾸고 기를 다룬다'], ['소지품', 'bag', '약과 암기'], ['물러서기', 'run', '']],
  병사: [['싸운다', 'atk', '대열 속에서 찌른다'], ['숨 고르기', 'mov', '기력을 추스른다'], ['소지품', 'bag', '금창약'], ['대열 이탈', 'run', '살길을 찾는다']],
  지휘관: [['명령', 'atk', '부대를 움직인다'], ['깃발', 'mov', '북을 울려 사기를 올린다'], ['전령', 'bag', '후방에 지원을 청한다'], ['퇴각', 'run', '전군을 물린다']],
  군사: [['계책', 'atk', '판을 바꾸는 수'], ['관망', 'mov', '적의 다음 수를 읽는다'], ['전령', 'bag', '후방에 지원을 청한다'], ['퇴각', 'run', '전군을 물린다']],
};
function showCmds() {
  const box = $('#cmds'); box.innerHTML = ''; box.classList.remove('off');
  const runLine = cfg.s === 'spar' ? '패배를 인정한다' : S.goal ? '숲 끝으로 달아난다' : '싸움에서 빠져나간다';
  for (const [n, k, line] of ROLE_CMD[cfg.role]) {
    const b = el('button', `cmd c-${k}`, `<b>${n}</b><small>${k === 'run' && cfg.role === '무인' ? runLine : line}</small>`); b.dataset.k = k;
    if (k === 'bag' && cfg.role !== '지휘관' && cfg.role !== '군사' && !Object.values(S.items).some(v => v > 0)) b.disabled = true;
    if (k === 'bag' && (cfg.role === '지휘관' || cfg.role === '군사') && S.called) b.disabled = true;
    b.onclick = () => onCmd(k, b);
    box.appendChild(b);
  }
  const hint = stanceHint();
  say(`${cfg.role === '무인' || cfg.role === '병사' ? `${J(S.hero.name, '은')}` : '당신은'} 어떻게 할까?${hint}`, 0);
}
function stanceHint() {
  const f = liveFoes().find(x => !x.mob && !x.unit) || liveFoes()[0]; if (!f) return '';
  if (f.read) return ` <span class="hint">첩보 — ${f.name}${f.plan ? `이 「${f.plan}」을 노린다` : '의 다음 수가 보인다'}.</span>`;
  const st = H.stance(f); return ` <span class="hint">${f.name}의 자세는 <b class="m${MYK[st]}">${K.MY_GLYPH[st]}</b>.</span>`;
}
const liveFoes = () => S.foes.filter(H.alive);
const liveAllies = () => S.allies.filter(H.alive);
async function onCmd(k, btn) {
  if (S.busy || S.over) return;
  if (k === 'atk') return openDeck(btn, deckForms());
  if (k === 'mov') {
    if (cfg.role === '무인') return openDeck(btn, movForms(), '신법·심법');
    if (cfg.role === '병사') return commit({ pick: { f: H.BREATH, art: null, tier: 0 } });
    if (cfg.role === '지휘관') return commit({ special: 'banner' });
    if (cfg.role === '군사') return commit({ special: 'scout' });
  }
  if (k === 'bag') { if (cfg.role === '지휘관' || cfg.role === '군사') return commit({ special: 'call' }); return openDeck(btn, bagCards(), '소지품'); }
  if (k === 'run') return commit({ special: 'run' });
}
function deckForms() {
  const c = S.ctrl;
  if (cfg.role === '지휘관') return H.forms(c).map(x => ({ x, title: x.f.n, sub: x.f.desc, my: x.f.my }));
  if (cfg.role === '군사') return H.ploys().map(f => ({ x: { f, art: null, tier: 0, ok: true }, title: f.n, sub: f.desc + (f.ploy.prep ? ` <i>준비 ${H.count(f.ploy.prep)} 합</i>` : ''), my: f.my, ready: S.ctrl.plan && S.ctrl.plan[f.n] }));
  if (cfg.role === '병사') { const low = H.forms(c).filter(x => x.art.n === '매화검법').slice(0, 2); return H.soldier().map(f => ({ x: { f, art: null, tier: 0, ok: true }, title: f.n, sub: f.desc, my: f.my })).concat(low.map(x => ({ x, title: x.f.n, sub: x.f.word || x.f.desc.split('. ').slice(1, 2).join(''), my: x.f.my }))); }
  const lo = H.loadout(c, 6);
  const out = lo.map(x => ({ x, title: x.f.n, sub: formSub(x), how: howOf(x), my: x.f.my, art: x.art.n }));
  if (!lo.some(x => x.ok)) out.push({ x: { f: H.BASIC, art: null, tier: 0, ok: true }, title: H.BASIC.n, sub: H.BASIC.desc, my: H.BASIC.my });
  return out;
}
const howOf = x => (x.f.desc || '').split('. ')[1] || '';
const KINDW = { 공: '공세', 변: '변초', 수: '수비', 살: '절초' };
function formSub(x) {
  const f = x.f, h = f.hits[x.tier] || 0, bits = [];
  bits.push(KINDW[f.t] + (h > 1 ? ` · ${H.count(h)} 갈래` : ''));
  if (f.area) bits.push('여럿을 휩쓴다');
  if (f.q && S.ctrl.realm >= 4) bits.push(S.ctrl.realm >= 5 ? '강기' : '검기');
  if (f.word) bits.push(f.word);
  if (f.self) bits.push(Object.entries(f.self).filter(([, v]) => v).map(([k, v]) => stWord(k, v)).join(', '));
  return bits.join(' · ');
}
function movForms() {
  const c = S.ctrl, out = [];
  const mv = H.forms(c).filter(x => x.art.role === '경신').sort((a, b) => b.f.i - a.f.i).slice(0, 3);
  for (const x of mv) out.push({ x, title: x.f.n, art: x.art.n, how: howOf(x), sub: formSub(x) + (S.goal ? ' · 거리를 벌린다' : ''), my: x.f.my });
  if (c.heart) out.push({ special: 'heart', title: `${c.heart.a.n} 운용`, sub: '내력을 끌어올린다. 힘과 방비가 오른다. 내공 소모 보통', my: '유', cost: 0.5, ok: c.qi >= 0.5 && !(S.cooldown.heart > S.round) });
  out.push({ x: { f: H.BREATH, art: null, tier: 0, ok: true }, title: '숨 고르기', sub: H.BREATH.desc, my: '유' });
  if (SC.lethal && !c.spent && !c.burst) out.push({ special: 'burst', title: '목숨을 건다', sub: '회광반조. 세 합 동안 경지를 넘어선 힘. 끝나면 무너지고, 두 계절을 앓는다.', my: '강', ok: c.hp < c.hpMax * 0.4, lock: '아직 그럴 때가 아니다' });
  return out;
}
function bagCards() {
  return Object.entries(S.items).filter(([k, n]) => n > 0 && (cfg.role !== '병사' || k === '금창약')).map(([k, n]) => ({ special: 'item', item: k, title: `${k} <i>${H.count(n)}</i>`, sub: K.ITEMS[k].line, img: K.ITEMS[k].img, my: null }));
}
// 초식 버튼이 여섯 조각으로 갈라져 패가 된다
function openDeck(btn, cards, label) {
  const deck = $('#deck'); deck.innerHTML = ''; deck.hidden = false; deck.className = 'deck';
  const r = btn.getBoundingClientRect(), dr = $('.dock').getBoundingClientRect();
  const long = cards.some(c => c.how); const lift = long ? Math.min(110, dr.top * 0.3) : 0; // 패는 아래 띠보다 조금 위로 올라와 넉넉하게 편다
  deck.style.left = dr.left + 'px'; deck.style.top = (dr.top - lift) + 'px'; deck.style.width = dr.width + 'px'; deck.style.height = (dr.height + lift) + 'px';
  const head = el('div', 'dhead', `<b>${label || (cfg.role === '지휘관' ? '명령' : cfg.role === '군사' ? '계책' : '초식')}</b><span>${label ? '' : stanceHint()}</span><button class="x" aria-label="닫기">돌아가기 · Esc</button>`);
  deck.appendChild(head); head.querySelector('.x').onclick = closeDeck;
  const grid = el('div', `grid g${Math.min(cards.length, 6)}`); deck.appendChild(grid);
  cards.slice(0, 6).forEach((c, i) => {
    const ok = c.special ? c.ok !== false : c.x.ok !== false;
    const cost = c.x && c.x.f ? H.costOf(S.ctrl, c.x.f) : c.cost || 0;
    const card = el('button', `card ${c.my ? 'm' + MYK[c.my] : 'item'}${ok ? '' : ' no'}`);
    card.innerHTML = `${c.img ? `<img class="itm" src="${ROOT + c.img}" alt="">` : c.my ? `<span class="seal">${K.MY_GLYPH[c.my]}</span>` : ''}<span class="tt">${c.title}${c.art ? `<i>${c.art}</i>` : ''}</span>${c.how ? `<span class="how">${c.how}.</span>` : ''}<span class="sb">${c.sub || ''}</span><span class="ft">${!ok ? `<em>${c.x && c.x.note || c.lock || '쓸 수 없다'}</em>` : cost ? `내공 소모 ${H.costWord(cost)}` : c.ready ? '<em class="rd">준비 중</em>' : ''}</span>`;
    // 조각이 버튼 자리에서 날아온다
    const tr = card.style; tr.setProperty('--fx', `${r.left - dr.left + r.width / 2}px`); tr.setProperty('--fy', `${r.top - dr.top + lift + r.height / 2 - 40}px`); tr.setProperty('--d', `${i * 45}ms`);
    card.disabled = !ok;
    card.onclick = () => { if (!ok) return; pickCard(c); };
    card.dataset.key = i + 1;
    grid.appendChild(card);
  });
  requestAnimationFrame(() => deck.classList.add('open'));
  btn.classList.add('shatter');
}
function closeDeck() { const d = $('#deck'); d.classList.remove('open'); d.hidden = true; document.querySelectorAll('.cmd.shatter').forEach(b => b.classList.remove('shatter')); }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (S.picking) cancelPick(); else closeDeck(); }
  if (!$('#deck').hidden && /^[1-6]$/.test(e.key)) { const c = $(`#deck .card[data-key="${e.key}"]`); if (c && !c.disabled) c.click(); }
  else if ($('#deck').hidden && !S.busy && !S.over && /^[1-4]$/.test(e.key)) { const b = $('#cmds').children[+e.key - 1]; if (b && !b.disabled) b.click(); }
});
function pickCard(c) {
  closeDeck();
  if (c.special === 'item') { const it = c.item; if (K.ITEMS[it].fx === 'bomb') return commit({ item: it }); return commit({ item: it }); }
  if (c.special) return commit({ special: c.special });
  const pick = c.x;
  const fs = liveFoes();
  const needT = (pick.f.pow[pick.tier] > 0 || pick.f.order || (pick.f.ploy && (pick.f.ploy.pow || pick.f.ploy.stun || pick.f.ploy.slow || pick.f.ploy.read))) && fs.length > 1 && !(pick.f.self && !pick.f.hits[pick.tier]);
  if (!needT) return commit({ pick, tgt: fs[0] });
  // 대상 고르기
  S.picking = pick;
  say(`「${pick.f.n}」 — 누구를 노릴까? <span class="hint">상대를 누른다</span>`, 0);
  $('#cmds').classList.add('off');
  document.querySelectorAll('.unit.foe').forEach(u => { const f = byUid(+u.dataset.uid); if (!H.alive(f)) return; u.classList.add('pickable'); u.onclick = () => { cancelPick(true); commit({ pick, tgt: f }); }; });
  const ally = S.allies.find(a => a !== S.ctrl && H.alive(a) && a.intent); if (ally) { const t = unitEl(ally.intent); t && t.classList.add('ally-mark'); }
}
function cancelPick(keep) { S.picking = null; document.querySelectorAll('.unit').forEach(u => { u.classList.remove('pickable', 'ally-mark'); u.onclick = null; }); if (!keep) showCmds(); }

// ---------- 한 합 ----------
async function commit(me) {
  if (S.busy || S.over) return; S.busy = true; $('#cmds').classList.add('off');
  S.round++; render();
  const acts = [];
  const C = S.ctrl, fs = liveFoes();
  // 내 수
  acts.push({ who: C, me: 1, ...me, tgt: me.tgt || fs.find(f => !f.mob && !f.unit) || fs[0] });
  // 동료: 내가 노린 적을 같이 노리면 합격
  for (const a of liveAllies()) {
    if (a === C) continue;
    if (cfg.role === '군사' && a === S.ctrl) continue;
    const th = H.think(a, fs, S.allies, { lethal: SC.lethal }); if (!th) continue;
    if (me.tgt && H.alive(me.tgt) && Math.random() < 0.6 && !(th.pick && th.pick.f.area && fs.some(f => f.mob))) th.tgt = me.tgt;
    acts.push({ who: a, ...th });
  }
  if (cfg.role === '군사') { const th = H.think(S.ctrl, fs, S.allies, {}); if (th) acts.push({ who: S.ctrl, ...th, auto: 1 }); }
  // 상대
  for (const f of fs) { const th = H.think(f, liveAllies(), S.foes, { lethal: SC.lethal }); if (th) acts.push({ who: f, ...th }); }
  // 자세(상성)는 이번 합에 고른 수로 정한다(동시 선택)
  for (const a of acts) if (a.pick) a.who.cur = a.pick;
  // 순서: 소지품·특수 먼저, 그다음 선수, 그다음 빠르기
  const pri = a => (a.item || a.special ? 10 : 0) + (a.pick && a.pick.f.prio ? 1 : 0);
  acts.forEach(a => { a.sp = H.speed(a.who) * (0.9 + Math.random() * 0.2); });
  acts.sort((x, y) => pri(y) - pri(x) || y.sp - x.sp);
  // 합격 수: 같은 대상을 노린 같은 편
  const gangOf = a => a.tgt ? acts.filter(b => b.tgt === a.tgt && b.who.side === a.who.side && b.pick && b.pick.f.pow && b.pick.f.pow[b.pick.tier] > 0).length : 1;
  let gangSaid = new Set();
  const ambushOn = cfg.prep.includes('암습') && S.round === 1;
  if (S.round === 1 && cfg.prep.includes('지형') && cfg.role === '무인') { const o = []; for (const f of fs) { H.shift(f, 'acc', -1, o); H.shift(f, 'spd', -1, o); } H.shift(C, 'eva', 1, o); await play([{ k: 'line', t: '미리 살펴 둔 땅이다. 상대가 발 디딜 곳을 고르는 사이 나는 이미 자리를 잡았다.' }, ...o]); }
  for (const a of acts) {
    if (S.over) break;
    const w = a.who; if (!H.alive(w)) continue;
    let t = a.tgt; const foesOf = w.side === 'ally' ? liveFoes() : liveAllies();
    if (!t || !H.alive(t)) t = foesOf.find(f => !f.mob && !f.unit) || foesOf[0];
    if (a.me && a.special) { await special(a.special, w, t); continue; }
    if (a.me && a.item) { await useItem(a.item, w); continue; }
    if (a.burst) { const o = []; H.burst(w, o); await play(o); continue; }
    if (!a.pick) continue;
    // 추격: 거리가 멀면 닿지 않는다
    if (S.goal && t && w.side === 'foe' && S.dist >= 2 && a.pick.f.pow[a.pick.tier] > 0) { S.dist = Math.max(0, S.dist - 1); render(); await say(`${J(w.name, '이')} 거리를 좁혀 온다.`, 750); continue; }
    if (S.goal && w === C && S.dist >= 2 && a.pick.f.pow[a.pick.tier] > 0 && !(a.pick.art && /지|암기/.test(a.pick.art.k) && w.realm >= 4)) { await say(`${J(w.name, '은')} 너무 멀어 닿지 않는다. 지풍이나 암기라면 모를까.`, 900); continue; }
    if (!t) continue;
    const g = gangOf({ who: w, tgt: t });
    lunge(w);
    if (a.pick.f.n && !a.pick.f.order && !a.pick.f.ploy && !a.pick.f.sol && !a.pick.f.breath) await say(`${w.ep ? `「${w.ep}」 ` : ''}${J(w.name, '이')} 「${a.pick.f.n}」${a.pick.art ? `<span class="art">${a.pick.art.n}</span>` : ''}`, 650);
    if (g > 1 && !gangSaid.has(t.uid + w.side)) { gangSaid.add(t.uid + w.side); flash('gang'); await say(`<b class="gg">합격!</b> ${H.count(g)}이 한꺼번에 ${J(t.name, '을')} 노린다.`, 800); }
    const out = H.strike(w, t, a.pick, { lethal: SC.lethal, gang: g, poison: cfg.prep.includes('독') && w === S.hero, ambush: ambushOn && w === C && cfg.role === '무인', war: S.war, squad: S.squad });
    if (S.goal && a.pick.f.move && w === C) { S.dist++; out.push({ k: 'line', t: `${J(w.name, '이')} 몸을 날려 거리를 벌렸다.` }); }
    if (S.goal && a.pick.f.move && w.side === 'foe') { S.dist = Math.max(0, S.dist - 1); out.push({ k: 'line', t: `${J(w.name, '이')} 신법으로 거리를 지웠다.` }); }
    await play(out, w, a.pick);
    if (w === C && out.some(e => e.k === 'my' && e.good) && a.pick.f.t === '살') { const o = []; if (H.insight(C, o, 'feat')) await play(o); }
    if (await checkEnd()) return;
  }
  await endRound();
}
async function special(k, w, t) {
  const o = [];
  if (k === 'heart') { w.qi = Math.max(0, w.qi - 0.5); S.cooldown.heart = S.round + 3; o.push({ k: 'line', t: `${J(w.name, '이')} ${w.heart.a.n}을 끌어올렸다. ${w.heart.a.line}` }); H.shift(w, 'atk', 1, o); H.shift(w, 'def', 1, o); }
  if (k === 'burst') H.burst(w, o);
  if (k === 'run') {
    if (cfg.s === 'spar') { S.yield = 1; o.push({ k: 'line', t: `${J(w.name, '이')} 검을 거두고 포권했다. 「졌소.」` }); await play(o); return finish(false); }
    if (S.goal) { S.dist++; o.push({ k: 'line', t: `${J(w.name, '이')} 등을 돌려 숲 사이로 내달렸다.` }); }
    else if (cfg.role === '지휘관' || cfg.role === '군사') { o.push({ k: 'line', t: '퇴각의 징이 울렸다. 대열을 지키며 고개를 내려간다.' }); await play(o); return finish(false, '퇴각'); }
    else { const fast = Math.max(...liveFoes().map(f => H.speed(f))); if (H.speed(w) * (0.7 + Math.random() * 0.6) > fast) { o.push({ k: 'line', t: `${J(w.name, '은')} 틈을 보아 싸움판을 빠져나갔다.` }); await play(o); return finish(false, '도주'); } o.push({ k: 'line', t: '빠져나갈 틈이 없다. 길이 막혔다.' }); }
  }
  if (k === 'banner') { if (S.cooldown.banner > S.round) { o.push({ k: 'line', t: '북을 너무 자주 치면 힘이 빠진다. 병사들이 지쳐 있다.' }); } else { S.cooldown.banner = S.round + 3; H.shift(w, 'atk', 1, o); H.shift(w, 'def', 1, o); if (S.war) S.war.ally.morale = Math.min(100, S.war.ally.morale + 8); o.push({ k: 'line', t: '북이 울리고 화산의 매화기가 올랐다. 병사들의 함성이 고개를 덮는다.' }); } }
  if (k === 'scout') { const f = liveFoes()[0]; if (f) { f.read = 2; H.shift(w, 'acc', 1, o); o.push({ k: 'line', t: `적진을 살폈다. ${f.name}의 움직임이 읽힌다. 다음 합에는 적의 자세를 미리 안다.` }); } }
  if (k === 'call') { S.called = S.round + 2; o.push({ k: 'line', t: '전령이 후방으로 달렸다. 두 합 뒤 지원이 온다.' }); }
  await play(o);
}
async function useItem(it, w) {
  S.items[it]--; const o = [];
  H.useItem(w, it, liveFoes(), o);
  if (K.ITEMS[it].fx === 'smoke' && S.goal) { S.dist += 2; o.push({ k: 'line', t: '연기 속으로 몸을 숨겨 두 걸음을 벌었다.' }); }
  await play(o);
}
async function endRound() {
  const o = [];
  for (const f of S.allies.concat(S.foes)) { const was = H.alive(f); H.tick(f, o); if (was && !H.alive(f) && !o.some(e => e.k === 'down' && e.who === f.uid)) o.push({ k: 'down', who: f.uid, t: `${J(f.name, '이')} 쓰러졌다.` }); }
  // 위기를 넘기면 깨달음
  const h = S.hero; if (H.alive(h) && h.hp < h.hpMax * 0.35 && !h.crisisSeen) { h.crisisSeen = 1; H.insight(h, o, 'crisis'); }
  await play(o);
  if (await checkEnd()) return;
  // 합류·난입
  for (const j of SC.join) if (j.round === S.round) {
    const who = cfg.role === '지휘관' || cfg.role === '군사' ? unitOf(j.who, j.side) : person(j.who, j.side);
    const on = place(who, j.side); render();
    if (on) { const u = unitEl(who); u && u.classList.add('enter'); }
    await say(`<b class="jn">${j.side === 'ally' ? '지원' : '난입'}</b> ${j.line}${on ? '' : ' 자리가 차 뒤에서 기다린다.'}`, 1400);
    if (who.line && j.side === 'foe') await say(`${who.name} — ${who.line}`, 1100);
  }
  if (S.called && S.called === S.round) { const u = cfg.role === '지휘관' || cfg.role === '군사' ? H.unit('후방 지원대', 30, 2, 'ally', 'C07') : null; if (u) { place(u, 'ally'); render(); await say('<b class="jn">지원</b> 후방의 지원대 서른이 달려왔다.', 1200); } }
  // 빈자리 채우기
  for (const [act, wait] of [[S.allies, S.waitA], [S.foes, S.waitF]]) while (wait.length && act.filter(H.alive).length < 3) { const f = wait.shift(); const i = act.findIndex(x => !H.alive(x)); if (i >= 0) act[i] = f; else act.push(f); render(); await say(`${J(f.name, '이')} 앞으로 나섰다.`, 900); }
  // 전황
  if (S.war) {
    const kills = S.foes.reduce((s, f) => s + (f.mob || f.unit ? (f.n0 - f.n) : H.alive(f) ? 0 : 6), 0);
    const mods = { allyMorale: kills > S.kills ? 1 : 0, duel: S.war.duelBoost || 0 };
    S.war.duelBoost = 0; S.kills = kills;
    const capt = S.foes.find(f => f.id === 'captain'); if (capt && !H.alive(capt) && !S.captDown) { S.captDown = 1; S.war.foe.morale = Math.max(0, S.war.foe.morale - 22); mods.duel = (mods.duel || 0) + 0.12; await say('<span class="wr">흑혈대주가 쓰러졌다는 외침이 고개를 타고 번졌다. 마교 선봉이 흔들린다. 흑풍노마의 눈길이 흐트러졌다.</span>', 1500); }
    const ev = H.warTick(S.war, mods); render(); await play(ev);
    // 전황이 내 앞에 영향을 준다: 사기가 무너진 쪽 무리는 흩어진다
    if (S.war.foe.morale < 25) for (const f of liveFoes()) if (f.mob || f.unit) { const k = Math.ceil(f.n * 0.3); f.n -= k; await say(`사기가 꺾인 ${f.name} ${H.count(k)}이 등을 보이고 달아났다.`, 900); }
    // 전장 증원: 적이 지면 다음 무리가 오지 않는다
    if (S.round % 4 === 0 && S.war.foe.morale > 40 && liveFoes().length < 2) { const m = cfg.role === '지휘관' || cfg.role === '군사' ? unitOf('mob:cultist:5', 'foe') : person('mob:cultist:5', 'foe'); place(m, 'foe'); render(); await say('<b class="jn">난입</b> 고개 아래에서 마교 교도 다섯이 또 올라왔다.', 1100); }
    if (await checkEnd()) return;
  }
  // 추격: 상대가 빠르면 거리가 줄어든다
  if (S.goal) {
    const h2 = S.ctrl, ch = liveFoes().filter(f => !f.mob).sort((a, b) => H.speed(b) - H.speed(a))[0];
    if (ch && H.speed(ch) > H.speed(h2) * (0.9 + Math.random() * 0.3) && S.dist > 0) { S.dist--; render(); await say(`${J(ch.name, '이')} 바짝 따라붙는다.`, 800); }
    if (await checkEnd()) return;
  }
  for (const f of S.foes) if (f.read) f.read--;
  S.busy = false; render(); showCmds();
}
async function checkEnd() {
  const C = S.ctrl;
  if (cfg.s === 'spar') { for (const f of S.foes) if (f.hp < f.hpMax * 0.3) { f.out = 1; render(); await say(`${J(f.name, '이')} 비틀거리며 검을 내렸다. 「내가 졌소.」`, 1300); return finish(true); } if (C.hp < C.hpMax * 0.3) { render(); await say(`${J(C.name, '이')} 무릎을 꿇었다. 승부가 났다.`, 1200); return finish(false); } }
  if (S.goal && S.dist >= S.goal) { await say('숲이 끝나고 나루의 등불이 보였다. 추격의 발소리가 멀어진다.', 1400); return finish(true, '도주 성공'); }
  if (!H.alive(C) || (C.unit && C.n <= C.n0 * 0.12)) { render(); return finish(false); }
  if (cfg.s === 'melee') { const ch = S.foes.find(f => f.id === 'chief' || /흑웅채주/.test(f.name)); if (ch && !H.alive(ch) && liveFoes().length && !S.broke) { S.broke = 1; await say('채주가 쓰러지자 졸개들이 도끼를 버리고 흩어졌다.', 1300); for (const f of liveFoes()) f.n = 0; S.waitF.length = 0; render(); } }
  if (S.war) { const e = H.warEnd(S.war); if (e) { await say(e === 'ally' ? '마교의 깃발이 고개 아래로 물러난다. 정파 연합의 함성.' : '연합의 진이 무너졌다. 퇴각의 징이 울린다.', 1500); return finish(e === 'ally'); } }
  if (!liveFoes().length && !S.waitF.length) { if (S.war) { await say('눈앞의 적은 흩어졌지만 고개 아래 싸움은 이어진다. 다음 무리가 올라온다.', 1100); place(cfg.role === '지휘관' || cfg.role === '군사' ? unitOf('mob:cultist:6', 'foe') : person('mob:cultist:6', 'foe'), 'foe'); render(); return false; } return finish(true); }
  return false;
}
function finish(won, how) {
  if (S.over) return true; S.over = true; S.busy = false;
  const h = S.hero;
  const r = H.result(h, won, { how: how || (won ? '승리' : '패배'), scene: SC.n, role: cfg.role, rounds: S.round, war: S.war ? { ally: S.war.ally.n, foe: S.war.foe.n, duel: S.war.duel.done } : null });
  const box = $('#result'); box.hidden = false;
  const title = cfg.s === 'spar' ? (won ? '비무에서 이겼다' : '비무에서 졌다') : how === '도주 성공' ? '서찰을 지켜 냈다' : how === '퇴각' ? '전군을 물렸다' : how === '도주' ? '살아서 빠져나왔다' : won ? '이겼다' : (cfg.role === '지휘관' || cfg.role === '군사') ? '부대가 무너졌다' : '쓰러졌다';
  const lines = [];
  lines.push(`<li><b>싸운 합</b>${H.count(S.round)}</li>`);
  if (cfg.role === '무인' || cfg.role === '병사') {
    lines.push(`<li><b>몸</b>${r.wounds.length ? r.wounds.join(', ') : '큰 상처 없음'}</li>`);
    lines.push(`<li><b>내공</b>${H.qiWord(h.qi)}${r.qiLoss ? ` · ${r.qiLoss}` : ''}</li>`);
    if (r.growth.length) lines.push(`<li><b>얻은 것</b>${r.growth.join(', ')}</li>`);
  }
  if (S.war) lines.push(`<li><b>전장</b>${S.war.ally.name} ${H.warWord(S.war)} · 명숙의 결투 ${S.war.duel.done ? (S.war.duel.done === 'ally' ? '맹상이 이겼다' : '우천악이 이겼다') : '끝나지 않았다'}</li>`);
  lines.push(`<li><b>다음 계절</b>${r.seasons ? `${H.count(r.seasons)} 계절을 앓아누워야 한다${r.cut ? '. 잃은 팔은 돌아오지 않는다' : ''}` : '곧 다시 움직일 수 있다'}</li>`);
  box.innerHTML = `<div class="card-r ${won ? 'win' : 'lose'}"><img src="${ROOT + h.img}" alt=""><div><h2>${title}</h2><p>${SC.n} · ${SC.sub}</p><ul>${lines.join('')}</ul><div class="btns"><a class="b" href="${location.search ? location.pathname + location.search : location.pathname}">다시</a><a class="b ghost" href="../">여섯 전투로</a></div></div></div>`;
  return true;
}

// ---------- 시작 ----------
async function start() {
  build();
  $('#bg').style.backgroundImage = `url(${ROOT + SC.bg})`;
  $('#sceneName').textContent = `${SC.n} · ${SC.sub}${cfg.role !== '무인' ? ` · ${cfg.role}` : ''}`;
  document.title = `무공 대결 · ${SC.n}`;
  render();
  S.busy = true;
  await say(SC.open, 1600);
  const lead = S.foes.find(f => f.line); if (lead) await say(`${lead.ep ? `「${lead.ep}」 ` : ''}${lead.name} — ${lead.line}`, 1500);
  if (cfg.prep.length && cfg.role === '무인') await say(`준비 — ${cfg.prep.map(p => K.PREPS[p]).join(' ')}`, 1300);
  await say(`<span class="hint">${SC.end}</span>`, 1100);
  S.busy = false; showCmds();
}
window.__duel = { S, cfg, commit, H };
start();
})();
