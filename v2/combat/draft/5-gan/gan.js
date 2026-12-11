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

// ---------- 상황 장면(?sc=): 맞상대 하나만 빛 안에, 나머지 대표는 어둠 속에, 무리는 뒤쪽 그림자로. 동료는 화면 가장자리 앞쪽 ----------
// 시안 5는 일대일 전용: 다른 상황으로 들어오면 일대일 비무로 돌린다
if (window.CAST && CAST.cur && CAST.key !== 'duel') { location.replace(location.pathname + '?sc=duel'); return; }
const C = window.CAST && CAST.cur;
if (C) {
  document.body.classList.add('sc');
  Object.assign(AT, { m1: { x: 22, y: 42 }, m2: { x: 50, y: 30 }, m3: { x: 78, y: 46 } });
  const M = {}; [...C.ally, ...C.foe].forEach(m => M[m.id] = m);
  const isFoe = id => C.foe.some(m => m.id === id) || C.beats.some(b => b.foe && b.foe.id === id);
  let cur = null;
  const imgs = m => m.mob ? m.mob.map((n, i) => `<img src="${CAST.img(n)}" alt="" style="--i:${i}">`).join('') : `<img src="${CAST.img(m.img)}" alt="${m.n}">`;
  // 빛 안의 맞상대를 바꾼다
  async function face(id) {
    if (cur === id) return; const f = $('#foe'); f.classList.add('swap'); await wait(380);
    cur = id; const m = M[id];
    [...f.querySelectorAll('img')].forEach(i => i.parentNode.removeChild(i));
    f.insertAdjacentHTML('afterbegin', imgs(m)); f.classList.toggle('mob', !!m.mob); f.className = f.className.replace(/\b(kneel|lower|stagger)\b/g, '');
    $('#wound').classList.toggle('on', false); layout(); f.classList.toggle('swap', false);
  }
  // 어둠 속 자리: 맞상대가 아닌 상대 대표는 양옆 뒤, 무리는 가운데 뒤, 동료는 앞쪽 가장자리
  function layout() {
    const box = $('#stage'); const named = C.foe.filter(m => !m.mob && m.id !== cur), mob = C.foe.find(m => m.mob && m.id !== cur);
    const want = {}; named.forEach((m, i) => want[m.id] = ['dark l', 'dark r', 'dark l2'][i]); if (mob) want[mob.id] = 'dark crowd';
    C.ally.filter(m => m.id !== 'me').forEach((m, i) => want[m.id] = m.mob ? 'near crowd-a' : ['near a1', 'near a2'][i]);
    $$('.shade').forEach(s => { if (!want[s.dataset.id]) s.parentNode.removeChild(s); });
    for (const id in want) {
      let s = $(`.shade[data-id="${id}"]`);
      if (!s) { s = document.createElement('figure'); s.dataset.id = id; s.innerHTML = imgs(M[id]); box.insertBefore(s, $('#foe')); s.classList.add('arrive'); }
      s.className = 'shade ' + want[id] + (M[id].mob ? ' mob' : '') + (s.classList.contains('arrive') ? ' arrive' : '');
    }
  }
  const shade = id => $(`.shade[data-id="${id}"]`);
  const glow = (id, on) => { const s = shade(id); if (s) s.classList.toggle('lit', on); };
  // 내 차례마다 찰나 하나: 빛 셋
  function stepOf(b) {
    if (b.k === 'hurt' && b.to === 'me') { const n = M[b.who] ? M[b.who].n : '상대', art = b.art || '칼';
      return { def: 1, lead: `${n}의 ${art}이 들어온다.`, lights: [
        { at: 'blade', name: '칼끝을 받는다', sub: '막는다. 팔이 저릴 수 있다.', kind: 'hurt', side: 'l', out: b.s },
        { at: 'wrist', name: '손목을 흘린다', sub: '흘린다. 빗나가면 깊게 베인다.', kind: 'guard', out: `${art}을 흘려 냈다. 칼끝이 옷깃만 스쳤다.` },
        { at: 'legs', name: '왼쪽으로 비킨다', sub: '피한다. 숨이 가빠진다.', kind: 'guard', breath: 1, out: '왼쪽으로 몸을 비켰다. 숨이 가빠진다.' } ] }; }
    const t = M[b.to];
    if (b.k === 'flee') return { lead: '뒤가 비었다. 빠질 틈이 보인다.', lights: [
      { at: 'legs', name: '숲으로 꺾는다', sub: '길을 잃을 수 있다.', kind: 'guard', out: b.s },
      { at: 'blade', name: '돌아서서 막는다', sub: '동료가 먼저 빠진다.', kind: 'guard', out: '돌아서서 칼을 받았다. ' + b.s },
      { at: 'face', name: '숨어서 지나보낸다', sub: '들키면 끝이다.', kind: 'guard', out: '숨을 죽였다. ' + b.s } ] };
    if (t && t.mob) return { lead: `${t.n}가 에워싼다. 한꺼번에 들어온다.`, lights: [
      { at: 'm2', name: '앞줄을 쓸어낸다', art: b.art || '매화횡소', sub: '여럿을 얕게.', kind: 'hit', out: b.s, fxb: b },
      { at: 'm1', name: '가장 앞선 자만 벤다', sub: '하나를 깊게. 나머지가 남는다.', kind: 'hit', out: b.s, fxb: Object.assign({}, b, { fx: 'slash' }) },
      { at: 'm3', name: '벽을 등진다', sub: '에워싸이지 않는다. 얻는 것은 적다.', kind: 'guard', out: '벽을 등지고 섰다. 무리가 한꺼번에 들지 못한다.' } ] };
    const end = b.k === 'fall';
    return { lead: `${t ? t.n : '상대'}의 숨이 바뀐다. 빈틈이 보인다.`, lights: [
      { at: end ? 'neck' : 'flank', name: end ? '끝을 낸다' : '빈 곳을 친다', art: b.art, sub: end ? '끝낸다. 빗나가면 위험하다.' : '빠르다. 얕다.', kind: 'hit', out: b.s, stagger: !end && b.fx !== 'split', fxb: b },
      { at: 'blade', name: '칼끝을 흘린다', sub: '안전하다. 얻는 것도 적다.', kind: 'guard', out: '칼끝을 흘렸다. 아직 끝나지 않았다.' },
      { at: 'legs', name: '반 걸음 물러선다', sub: '숨을 고른다.', kind: 'guard', out: '반 걸음 물러섰다. 숨이 돌아온다.', breath: 0 } ] };
  }
  const plan = []; let pend = [];
  // 내 수(공격)와 나를 노리는 수(방어) 모두 찰나가 된다
  const isMine = b => (b.who === 'me' && ['hit', 'fall', 'flee'].includes(b.k)) || (b.k === 'hurt' && b.to === 'me');
  C.beats.forEach(b => { if (isMine(b)) { plan.push({ pre: pend, b }); pend = []; } else pend.push(b); });
  const tail = pend;
  STEPS.length = 0; plan.forEach(p => STEPS.push(stepOf(p.b)));
  // 찰나와 찰나 사이: 다른 사람들의 수
  async function ev(b) {
    if (b.k === 'join') { if (!C.ally.includes(b.ally)) C.ally.push(b.ally); M[b.ally.id] = b.ally; layout(); lead(b.s); await wait(2400); return; }
    if (b.k === 'cut') { if (!C.foe.includes(b.foe)) C.foe.push(b.foe); M[b.foe.id] = b.foe; flash('soft', innerWidth * .8, innerHeight * .3); layout(); lead(b.s); await wait(2400); return; }
    if (b.k === 'swap') { if (isFoe(b.who)) await face(b.who); else { glow(b.who, true); } lead(b.s); await wait(2400); glow(b.who, false); return; }
    if (b.k === 'grow') { flash('soft', innerWidth / 2, innerHeight * .4); lead('간파. ' + b.s); $('#lead').classList.add('gold'); await wait(2800); $('#lead').classList.toggle('gold', false); return; }
    if (b.k === 'flee') { const s = shade(b.who); if (cur === b.who) { $('#foe').classList.add('lower'); } else if (s) s.classList.add('gone'); lead(b.s); await wait(2200); return; }
    if (b.k === 'war') {
      if (b.who && b.to) { glow(b.who, true); const s = shade(b.to); if (s) s.classList.add('lit'); }
      if (b.who && !b.to) { $$('.shade.lit').forEach(s => s.classList.toggle('lit', false)); const s = shade('f2'); if (s) s.classList.add('gone'); }
      $$('.shade.crowd, .shade.crowd-a').forEach(s => { s.classList.toggle('pulse', false); void s.offsetWidth; s.classList.add('pulse'); });
      lead(b.s); await wait(2600); return;
    }
    // 누군가 친다
    if (isFoe(b.who)) {
      await face(b.who); $('#foe').classList.add('near'); lead(`${M[b.who].n}${b.art ? ' — ' + b.art : ''}`); await wait(700);
      if (b.to === 'me') { const side = Math.random() < .5 ? 'l' : 'b'; bleed[side] = Math.min(.85, bleed[side] + .4); const el = $(`#bleed .${side}`); el.style.setProperty('--o', bleed[side]); el.classList.toggle('pulse', false); void el.offsetWidth; el.classList.add('pulse'); wounds++; breathSet(wounds); flash('red', innerWidth / 2, innerHeight * .55); }
      else { const s = shade(b.to); if (s) { if (b.fx && window.FX) { s.classList.add('lit'); FX.beat(b, s); setTimeout(() => s.classList.toggle('lit', false), 2200); } else { s.classList.add('hurt'); setTimeout(() => s.classList.toggle('hurt', false), 900); } } flash('red', innerWidth * .15, innerHeight * .7); }
      lead(b.s); $('#foe').classList.toggle('near', false); await wait(2300); return;
    }
    glow(b.who, true); await wait(500); if (cur === b.to || !shade(b.to)) { await face(b.to); jolt(); } else shade(b.to).classList.add('hurt');
    flash('soft', innerWidth / 2, innerHeight * .4); lead(b.s); await wait(2300); glow(b.who, false);
  }
  let si = 0;
  moment = (orig => async function () {
    busy = true; $('#glints').innerHTML = ''; $('#labels').innerHTML = '';
    if (si >= plan.length) { for (const b of tail) await ev(b); lead('판이 끝났다. 처음부터 다시 본다.'); await wait(2400); location.reload(); return; }
    document.body.classList.toggle('defend', false);
    for (const b of plan[si].pre) await ev(b);
    const b = plan[si].b, opp = b.k === 'hurt' && b.to === 'me' ? b.who : b.to; if (opp) await face(opp);
    step = si; si++;
    document.body.classList.toggle('defend', !!STEPS[step].def);
    await orig();
    const k = STEPS[step].def ? 1 : 0;
    window.NEXT = ['wait:500', `hover:.glint >> nth=${2 - k}`, 'wait:700', `hover:.glint >> nth=${k}`, 'wait:900', `click:.glint >> nth=${k}`];
  })(moment);
  // 처음: 첫 상대를 빛 안에
  const first = C.foe.find(m => !m.mob) || C.foe[0];
  face(first.id).then(() => { breathSet(0); lead(C.line); setTimeout(() => moment(), 2200); });
} else {
// 시안 확인용: ?step=n (n번째 찰나부터), ?pick=i (그 찰나에서 i번 빛을 짚음)
breathSet(0);
step = Math.min(STEPS.length - 1, +Q.get('step') || 0);
moment().then(() => { if (Q.get('pick') != null) setTimeout(() => $$('.glint')[+Q.get('pick')].click(), 800); });
}
})();
