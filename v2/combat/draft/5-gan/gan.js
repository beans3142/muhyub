// 시안 5 · 간 — 찰나의 빛. 상대가 움직이는 찰나 시간이 멎고, 상대 몸 곳곳에 빛이 맺힌다.
// 빛 하나가 선택지 하나다(셋, 많아도 넷). 하나를 짚으면 정적 뒤 섬광과 함께 그 수가 풀린다. 시간 제한 없음. 판정 없음.
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const Q = new URLSearchParams(location.search);
// 빛 자리(상대 그림 기준 %)
const AT = {
  blade: { x: 82, y: 52 }, wrist: { x: 87, y: 41 }, face: { x: 53, y: 10 }, neck: { x: 49, y: 19 },
  torso: { x: 57, y: 33 }, flank: { x: 32, y: 46 }, legs: { x: 46, y: 78 },
};
// 수순. 빛마다 이름·대가 한 줄·결과. 결과: kind = guard(받아냄) | hurt(내가 다침, side) | hit(상대를 벰) | end
const STEPS = [
  { lead: '흑의 검객이 칼을 뽑으며 한 걸음 들어온다.', lights: [
    { at: 'blade', name: '칼끝을 흘린다', sub: '안전하다. 얻는 것도 적다.', kind: 'guard', out: '칼끝이 소매를 스치고 지나갔다.' },
    { at: 'torso', name: '가슴으로 파고든다', sub: '먼저 닿으면 크다. 늦으면 베인다.', kind: 'hurt', side: 'l', out: '칼이 먼저 왔다. 왼팔이 저리다.' },
    { at: 'legs', name: '반 걸음 물러선다', sub: '숨을 고른다.', kind: 'guard', out: '칼바람이 앞섶을 스친다. 숨이 돌아온다.' },
  ] },
  { lead: '검객이 칼을 높이 든다. 내려칠 기세다.', lights: [
    { at: 'wrist', name: '칼을 맞받아 막는다', sub: '내공 소모 큼.', kind: 'guard', out: '손목이 울린다. 단전이 반쯤 비었다.', breath: 2 },
    { at: 'flank', name: '옆구리를 친다', art: '매화직도', sub: '빠르다. 얕다.', kind: 'hit', out: '매화직도. 옆구리를 갈랐다.' },
    { at: 'legs', name: '발목을 쓸어 넘긴다', art: '매화단천', sub: '느리다. 맞으면 무너진다.', kind: 'hit', out: '매화단천. 검객의 무릎이 흔들린다.', stagger: true },
  ] },
  { lead: '검객의 숨이 흐트러졌다. 마지막 수다.', lights: [
    { at: 'neck', name: '목을 노린다', art: '매화천망', sub: '끝낸다. 빗나가면 내가 위험하다.', kind: 'end', out: '매화천망. 검객이 무릎을 꿇는다.' },
    { at: 'wrist', name: '칼 쥔 손목만 벤다', sub: '살려 둔다. 원한이 남을 수 있다.', kind: 'end', out: '칼이 땅에 떨어졌다. 검객이 손목을 움켜쥔다.' },
    { at: 'face', name: '칼을 거두고 말을 건다', sub: '싸움을 멈춘다. 받아들일지는 모른다.', kind: 'end', out: '검객이 숨을 고르며 칼끝을 내린다.', calm: true },
  ] },
];
const BREATH = ['숨이 고르다.', '피 냄새가 난다. 숨은 아직 고르다.', '숨이 거칠다. 단전이 비어 간다.', '눈앞이 붉다. 단전이 바닥이다.'];
const bleed = { l: 0, r: 0, b: 0 };
let step = 0, wounds = 0, busy = false, paused = false;

const wait = ms => new Promise(r => { let acc = 0, last = performance.now(); (function tick(now) { if (!paused) acc += now - last; last = now; acc >= ms ? r() : requestAnimationFrame(tick); })(last); });
function place(el, at) { el.style.left = AT[at].x + '%'; el.style.top = AT[at].y + '%'; }
function spot(at) { const g = $('#foe').getBoundingClientRect(); return [g.left + g.width * AT[at].x / 100, g.top + g.height * AT[at].y / 100]; }
function breathSet(n) { const b = $('#breath'); b.textContent = BREATH[Math.min(3, n)]; b.classList.toggle('bad', n >= 2); }
function flash(cls, x, y) { const f = $('#flash'); f.className = 'flash'; if (x != null) { f.style.setProperty('--fx', x + 'px'); f.style.setProperty('--fy', y + 'px'); } void f.offsetWidth; f.className = 'flash go ' + (cls || ''); }
function jolt() { const foe = $('#foe'); foe.classList.toggle('hit', false); void foe.offsetWidth; foe.classList.add('hit'); }
function lead(text) { const l = $('#lead'); l.classList.toggle('on', false); void l.offsetWidth; l.textContent = text; if (text) l.classList.add('on'); }

// 결과 문장: 그 빛이 있던 자리 곁
function say(text, at, cls) {
  const t = $('#tell'), [x, y] = spot(at), mob = innerWidth <= 760;
  t.className = 'tell'; t.textContent = text; void t.offsetWidth;
  if (mob) { t.classList.add('mid'); t.style.setProperty('--ty', Math.max(64, Math.min(innerHeight - 140, y - 54)) + 'px'); }
  else { const left = AT[at].x < 50; t.classList.add(left ? 'left' : 'right'); t.style.setProperty('--tx', (left ? x - 64 : x + 64) + 'px'); t.style.setProperty('--ty', (y - 16) + 'px'); }
  if (cls) t.classList.add(cls);
  t.classList.add('on');
}
const hush = () => $('#tell').classList.toggle('on', false);

// 찰나: 시간이 멎고 빛이 하나씩 맺힌다
async function moment() {
  const S = STEPS[step]; busy = true;
  lead(S.lead); $('#foe').classList.add('near');
  await wait(1300);
  document.body.classList.add('frozen');
  const box = $('#glints'), labels = $('#labels'); box.innerHTML = ''; labels.innerHTML = '';
  S.lights.forEach((L, i) => {
    const b = document.createElement('button'); b.className = 'glint'; b.style.setProperty('--d', i * 160 + 'ms'); place(b, L.at);
    b.setAttribute('aria-label', L.name);
    const lab = document.createElement('div'); lab.className = 'label'; lab.style.setProperty('--d', i * 160 + 120 + 'ms');
    lab.innerHTML = (L.art ? `<em>${L.art}</em>` : '') + `<b>${L.name}</b><small>${L.sub}</small>`;
    const [x, y] = spot(L.at), left = innerWidth <= 760 ? x > innerWidth * .55 || (AT[L.at].x < 50 && x > innerWidth * .4) : AT[L.at].x < 50, gap = innerWidth <= 760 ? 20 : 30;
    lab.classList.add(left ? 'to-l' : 'to-r'); lab.style.top = (y - 14) + 'px';
    if (left) lab.style.right = (innerWidth - x + gap) + 'px'; else lab.style.left = (x + gap) + 'px';
    const hot = on => { if (busy) return; b.classList.toggle('hot', on); lab.classList.toggle('hot', on); box.classList.toggle('aim', on); labels.classList.toggle('aim', on); };
    for (const el of [b, lab]) { el.addEventListener('mouseenter', () => hot(true)); el.addEventListener('mouseleave', () => hot(false)); el.addEventListener('click', () => pick(L, b, lab)); }
    b.addEventListener('focus', () => hot(true)); b.addEventListener('blur', () => hot(false));
    box.appendChild(b); labels.appendChild(lab);
    if (innerWidth <= 760) {                         // 폰: 화면 밖으로 나가지 않게 밀어 넣는다
      let r = lab.getBoundingClientRect();
      if (r.right > innerWidth - 10 && lab.classList.contains('to-r')) { lab.classList.replace('to-r', 'to-l'); lab.style.left = ''; lab.style.right = (innerWidth - x + gap) + 'px'; r = lab.getBoundingClientRect(); }
      else if (r.left < 10 && lab.classList.contains('to-l')) { lab.classList.replace('to-l', 'to-r'); lab.style.right = ''; lab.style.left = (x + gap) + 'px'; r = lab.getBoundingClientRect(); }
      const shift = r.left < 10 ? 10 - r.left : r.right > innerWidth - 10 ? innerWidth - 10 - r.right : 0;
      if (shift) { lab.style.right = ''; lab.style.left = (r.left + shift) + 'px'; lab.classList.add('pushed'); }
    }
  });
  busy = false;
}

async function pick(L, b, lab) {
  if (busy || paused) return; busy = true;
  b.classList.add('chosen'); lab.classList.add('chosen');
  $('#glints').classList.add('gone'); $('#labels').classList.add('gone'); lead('');
  const [x, y] = spot(L.at);
  await wait(420);                                   // 정적
  document.body.classList.toggle('frozen', false);
  $('#glints').innerHTML = ''; $('#labels').innerHTML = ''; $('#glints').classList.toggle('gone', false); $('#labels').classList.toggle('gone', false);
  if (L.kind === 'guard') { flash('soft', x, y); jolt(); say(L.out, L.at, 'done'); if (L.breath) breathSet(L.breath); }
  else if (L.kind === 'hurt') {
    wounds++; bleed[L.side] = Math.min(.85, bleed[L.side] + .45);
    const el = $(`#bleed .${L.side}`); el.style.setProperty('--o', bleed[L.side]); el.classList.toggle('pulse', false); void el.offsetWidth; el.classList.add('pulse');
    flash('red', x, y); breathSet(wounds); say(L.out, L.at, 'hurt');
  } else {
    if (!L.calm) {
      flash('red', x, y);
      const sl = document.createElement('i'); sl.className = 'slash'; sl.style.left = x + 'px'; sl.style.top = y + 'px'; sl.style.setProperty('--r', (-24 + Math.random() * 18) + 'deg'); document.body.appendChild(sl); setTimeout(() => sl.parentNode && sl.parentNode.removeChild(sl), 600);
      const w = $('#wound'); w.style.setProperty('--wx', AT[L.at].x + '%'); w.style.setProperty('--wy', AT[L.at].y + '%'); w.style.setProperty('--ws', (step + 1) * 16 + '%'); w.classList.add('on');
      jolt();
    } else flash('soft', x, y);
    if (L.fxb && window.FX) FX.beat(L.fxb, $('#foe'), L.art);
    if (L.stagger) $('#foe').classList.add('stagger');
    if (L.kind === 'end') { $('#foe').classList.toggle('stagger', false); $('#foe').classList.add(L.calm ? 'lower' : 'kneel'); }
    say(L.out, L.at, L.kind === 'end' ? 'done' : 'gap');
  }
  $('#foe').classList.toggle('near', false);
  await wait(L.kind === 'end' ? 3600 : 2000);
  hush();
  if (L.kind === 'end') return reset();
  step++; await wait(500); moment();
}

function reset() {
  step = 0; wounds = 0; for (const k in bleed) { bleed[k] = 0; $(`#bleed .${k}`).style.setProperty('--o', 0); }
  $('#foe').className = 'foe'; $('#wound').classList.toggle('on', false); breathSet(0); hush(); setTimeout(moment, 900);
}
function togglePause() { paused = !paused; document.body.classList.toggle('paused', paused); $('#pause').textContent = paused ? '이어서' : '멈춤'; }
$('#pause').onclick = togglePause;
addEventListener('keydown', e => {
  if (e.key === ' ' || e.key === 'Escape') { e.preventDefault(); togglePause(); }
  const n = +e.key; if (n >= 1 && n <= 4 && !busy) { const g = $$('.glint')[n - 1]; g && g.click(); }
});

// ---------- 판정기로 돌리는 일대일(?sc=duel 또는 게임이 보낸 ?live) ----------
// 찰나는 두 가지다. 상대가 들어올 때(막는다·흘린다·비킨다)와 내 차례(초식 둘과 물러서기 하나).
if (window.CAST && CAST.cur && CAST.key !== 'duel') { location.replace(location.pathname + '?sc=duel'); return; }
const C = window.CAST && CAST.cur, LIVE = Q.has('live');
if (C || LIVE) {
  document.body.classList.add('sc');
  let B = null, foeId = 'f1';
  const nmOf = id => id === 'me' ? '나' : B.fighters[id].n;
  const SIDE = { 왼팔: 'l', 오른팔: 'r', 다리: 'b', 몸통: 'b' };
  function breathNow() { const me = B.fighters.me, n = me.hp > .75 && me.qi > .5 ? 0 : me.hp > .5 ? 1 : me.hp > .25 ? 2 : 3; breathSet(n); }
  function bleedAdd(side, v) { bleed[side] = Math.min(.85, bleed[side] + v); const el = $(`#bleed .${side}`); el.style.setProperty('--o', bleed[side]); el.classList.toggle('pulse', false); void el.offsetWidth; el.classList.add('pulse'); }
  const W = { 속공: '빠른', 보통: '', 강공: '무거운' };
  // 상대가 들어오는 찰나: 빛 셋이 곧 막기·흘리기·비키기
  function defStep(plan) {
    const f = B.fighters[plan.who], heavy = plan.weight === '강공', light = plan.weight === '속공';
    return { def: 1, lead: `${f.n}의 ${W[plan.weight] ? W[plan.weight] + ' ' : ''}「${plan.art}」가 들어온다.`.replace(/「([^」]+)」가/, (s, a) => `「${a}」${(a.charCodeAt(a.length - 1) - 0xac00) % 28 ? '이' : '가'}`), lights: [
      { at: 'blade', name: '칼끝을 받는다', sub: heavy ? '무거운 수다. 막는 칼이 깨질 수 있다.' : '크게 줄인다. 팔이 저릴 수 있다.', react: '막기' },
      { at: 'wrist', name: '손목을 흘린다', sub: f.sty === '변' ? '허초가 섞였다. 흘리기 어렵다.' : '맞으면 하나도 들지 않는다. 놓치면 깊다.', react: '흘리기' },
      { at: 'legs', name: '옆으로 비킨다', sub: light ? '빠른 수다. 비키기 어렵다.' : heavy ? '무거운 수는 비키기 쉽다.' : '빠르기 싸움이다.', react: '비키기' } ] };
  }
  // 내 찰나: 결이 맞는 초식은 빠르게, 가장 깊은 초식은 무겁게, 그리고 물러서서 받을 채비
  function atkStep() {
    const me = B.fighters.me, foe = B.fighters[foeId], fs = BOUT.options(B).forms;
    const good = fs.find(f => BOUT.styleMul(f.sty, foe.sty) > 1) || fs[0];
    const deep = fs.filter(f => f !== good).sort((a, b) => b.pow - a.pow)[0] || good;
    const end = foe.hp < .3;
    const qs = BOUT.peek(B, good, '속공')[0] === 'me';
    return { lead: end ? `${foe.n}의 숨이 흐트러졌다. 끝낼 틈이다.` : `${foe.n}의 칼이 돌아온다. 그 사이가 보인다.`, lights: [
      { at: 'flank', name: `「${good.n}」 빠르게`, art: BOUT.GLYPH[good.sty], sub: `${BOUT.styleMul(good.sty, foe.sty) > 1 ? '결이 맞는다. ' : ''}얕다. ${qs ? '한 번 더 움직일 틈이 난다.' : '빨리 돌아온다.'}`, choice: { kind: 'atk', form: good, weight: '속공', target: foeId } },
      { at: end ? 'neck' : 'torso', name: `「${deep.n}」 무겁게`, art: BOUT.GLYPH[deep.sty], sub: `${BOUT.styleMul(deep.sty, foe.sty) > 1 ? '결이 맞는다. ' : BOUT.styleMul(deep.sty, foe.sty) < 1 ? '결이 어긋난다. ' : ''}깊다. 막는 칼을 깬다. 늦게 돌아온다.`, choice: { kind: 'atk', form: deep, weight: '강공', target: foeId } },
      { at: 'legs', name: '반 걸음 물러선다', sub: '칼을 세우고 다음 수를 기다린다.', choice: { kind: 'guard', guard: '막기' } } ] };
  }
  // 사건을 화면에: 상대가 맞으면 상처와 흔들림, 내가 맞으면 가장자리가 붉게
  async function showEv(evs, at) {
    for (const e of evs) {
      const line = BOUT.say(B, e); if (!line || e.k === 'end') continue;
      const [x, y] = spot(at || 'torso');
      if (e.to && e.to !== 'me' && ['hit', 'break', 'slip'].includes(e.k)) {
        flash('red', x, y);
        if (e.dmg >= .12) { const sl = document.createElement('i'); sl.className = 'slash'; sl.style.left = x + 'px'; sl.style.top = y + 'px'; sl.style.setProperty('--r', (-24 + Math.random() * 18) + 'deg'); document.body.appendChild(sl); setTimeout(() => sl.parentNode && sl.parentNode.removeChild(sl), 600); }
        const w = $('#wound'), f = B.fighters[e.to]; w.style.setProperty('--wx', AT[at || 'torso'].x + '%'); w.style.setProperty('--wy', AT[at || 'torso'].y + '%'); w.style.setProperty('--ws', Math.round((1 - f.hp) * 48 + 10) + '%'); w.classList.add('on');
        jolt(); if (e.weight === '강공' && f.hp > 0) $('#foe').classList.add('stagger');
        const kill = f.hp <= 0 && !B.spec.spar; if (window.FX && (e.dmg >= .2 || kill)) FX.beat({ fx: kill ? (e.fx || 'split') : 'marks', kill: kill ? 1 : 0 }, $('#foe'), e.art);
      } else if (e.to === 'me' && ['hit', 'break', 'slip'].includes(e.k)) {
        bleedAdd(SIDE[e.maim] || (Math.random() < .5 ? 'l' : 'b'), Math.min(.6, e.dmg * 2.2)); flash('red', innerWidth / 2, innerHeight * .55); wounds++;
      } else if (['block', 'parry', 'evade'].includes(e.k)) { flash('soft', x, y); if (e.to !== 'me') jolt(); }
      if (e.k === 'fall') { $('#foe').classList.toggle('stagger', false); if (e.who !== 'me') $('#foe').classList.add(B.spec.spar ? 'lower' : 'kneel'); else bleedAdd('b', .5); }
      breathNow(); say(line, at || 'torso', e.k === 'fall' ? 'done' : e.to === 'me' && ['hit', 'break', 'slip'].includes(e.k) ? 'hurt' : e.k === 'hit' ? 'gap' : 'done');
      await wait(e.k === 'fall' ? 2600 : 1900); hush(); await wait(250);
    }
  }
  // 찰나 하나: 빛을 짚을 때까지 기다린다
  function ask(S) {
    STEPS.length = 0; STEPS.push(S); step = 0;
    document.body.classList.toggle('defend', !!S.def);
    return new Promise(async res => {
      pickHook = res; await moment();
      const k = S.def ? (B.fighters.me.hp < .4 ? 2 : 1) : (B.fighters[foeId].hp < .35 ? 1 : 0);
      window.NEXT = ['wait:500', `hover:.glint >> nth=${2 - k}`, 'wait:700', `hover:.glint >> nth=${k}`, 'wait:900', `click:.glint >> nth=${k}`];
    });
  }
  let pickHook = null;
  // 원래 pick()의 연출(정적·섬광)은 판정기 결과로 대신한다
  pick = async function (L, b, lab) {
    if (busy || paused || !pickHook) return; busy = true;
    b.classList.add('chosen'); lab.classList.add('chosen');
    $('#glints').classList.add('gone'); $('#labels').classList.add('gone'); lead('');
    await wait(420);
    document.body.classList.toggle('frozen', false);
    $('#glints').innerHTML = ''; $('#labels').innerHTML = ''; $('#glints').classList.toggle('gone', false); $('#labels').classList.toggle('gone', false);
    $('#foe').classList.toggle('near', false);
    const r = pickHook; pickHook = null; r(L);
  };
  async function loop() {
    while (!B.over) {
      const id = BOUT.waiting(B); if (!id) break;
      if (id === 'me') {
        const L = await ask(atkStep());
        busy = true; $('#foe').classList.toggle('stagger', false);
        await showEv(BOUT.act(B, L.choice), L.at);
      } else {
        const plan = BOUT.intent(B);
        const L = await ask(defStep(plan));
        busy = true;
        await showEv(BOUT.step(B, () => L.react), L.at);
      }
    }
    const r = BOUT.result(B), word = { 대승: '크게 이겼다', 승: '이겼다', 신승: '간신히 이겼다', 패: '졌다', 대패: '크게 졌다', 무승부: '승부를 가르지 못했다' }[r.stage];
    document.body.classList.toggle('defend', false); lead(`싸움이 끝났다. ${word}.`); $('#lead').classList.add('gold');
    window.DONE = true; window.NEXT = null;
    await wait(LIVE ? 2600 : 3200);
    if (LIVE) parent.postMessage({ type: 'bout-result', result: r }, '*'); else location.reload();
  }
  function start(spec) {
    B = BOUT.create(spec); foeId = spec.foes[0].id;
    const f = B.fighters[foeId], img = $('#foe img');
    img.src = spec.foes[0].src || (window.CAST ? CAST.img(spec.foes[0].img) : img.src); img.alt = f.n;
    if (spec.bg) document.body.style.setProperty('--bgimg', `url(${spec.bg})`);
    breathSet(0); lead(spec.line || `${f.n}와 마주 섰다.`.replace(/([가-힣])와 마주/, (s, c) => c + ((c.charCodeAt(0) - 0xac00) % 28 ? '과' : '와') + ' 마주'));
    setTimeout(loop, 2200);
  }
  if (LIVE) {
    addEventListener('message', e => { const d = e.data || {}; if (d.type === 'bout-spec' && !B) start(d.spec); });
    parent.postMessage({ type: 'bout-ready' }, '*');
  } else {
    const m = C.foe.find(x => !x.mob) || C.foe[0], me = C.ally.find(x => x.id === 'me');
    start({ p: .5, spar: true, line: C.line, seed: Date.now() % 1e6,
      me: { n: me.n, realm: 3, stage: 2, sty: '쾌', forms: [{ n: '매화직도', sty: '쾌', pow: .5 }, { n: '매화관일', sty: '유', pow: .46 }, { n: '매화분광', sty: '변', pow: .56 }, { n: '매화단천', sty: '변', pow: .62, t: '살' }] },
      foes: [{ id: m.id, n: m.n, img: m.img, realm: 3, stage: 1, sty: '강' }] });
  }
} else {
// 시안 확인용: ?step=n (n번째 찰나부터), ?pick=i (그 찰나에서 i번 빛을 짚음)
breathSet(0);
step = Math.min(STEPS.length - 1, +Q.get('step') || 0);
moment().then(() => { if (Q.get('pick') != null) setTimeout(() => $$('.glint')[+Q.get('pick')].click(), 800); });
}
})();
