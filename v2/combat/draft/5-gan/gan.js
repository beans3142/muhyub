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

// 시안 확인용: ?step=n (n번째 찰나부터), ?pick=i (그 찰나에서 i번 빛을 짚음)
breathSet(0);
step = Math.min(STEPS.length - 1, +Q.get('step') || 0);
moment().then(() => { if (Q.get('pick') != null) setTimeout(() => $$('.glint')[+Q.get('pick')].click(), 800); });
})();
