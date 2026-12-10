// 시안 5 · 간 — 실시간(멈출 수 있음). 기척이 뜬 부위를 때맞춰 짚으면 받아내고, 빈틈이 뜬 부위를 짚으면 친다. 판정 없음.
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const Q = new URLSearchParams(location.search);
const PART = { head: '목덜미', torso: '가슴', rarm: '오른팔', larm: '왼팔', legs: '다리' };
// 기척: 상대가 오는 곳. 놓치면 내 몸 어느 쪽이 다치는지(가장자리)
const TELLS = [
  { p: 'larm', s: '칼자루를 쥔 왼손에 힘이 들어간다.', side: 'r', hurt: '오른 옆구리가 뜨겁다.' },
  { p: 'rarm', s: '오른소매 끝이 바람도 없이 흔들린다.', side: 'l', hurt: '왼팔이 저리다.' },
  { p: 'legs', s: '앞발이 반 치 미끄러져 들어온다.', side: 'b', hurt: '무릎이 꺾일 뻔했다.' },
  { p: 'torso', s: '가슴이 크게 부푼다. 장력이 온다.', side: 'b', hurt: '숨이 막힌다.' },
];
const GAPS = [
  { p: 'head', s: '목덜미가 비었다.' },
  { p: 'torso', s: '가슴이 열렸다.' },
  { p: 'rarm', s: '오른팔이 늦게 돌아온다.' },
];
const BREATH = ['숨이 고르다.', '피 냄새가 난다. 숨은 아직 고르다.', '피가 손을 적신다. 숨이 거칠다.', '눈앞이 붉다. 단전이 비어 간다.'];
const RIPE = [1050, 1650], RING = 1300, GAPRING = [1500, 2600];

let clock = 0, last = performance.now(), paused = false, slow = 1;
const S = { phase: 'calm', t0: 0, dur: 1400, cur: null, parries: 0, strikes: 0, wounds: 0, ti: 0, gi: 0, resolved: false, next: 'calm' };
const bleed = { l: 0, r: 0, b: 0 };

function setPhase(ph, dur) { S.phase = ph; S.t0 = clock; S.dur = dur || 0; S.resolved = false; }
function partEl(p) { return $(`.part[data-p="${p}"]`); }
function showTell(text, p, cls) {
  const t = $('#tell'), r = partEl(p).getBoundingClientRect(), mob = innerWidth <= 760;
  t.className = 'tell'; t.innerHTML = text; void t.offsetWidth;
  if (mob) {
    t.classList.add('mid'); t.style.setProperty('--tx', Math.max(innerWidth * .5, Math.min(innerWidth * .5, r.left + r.width / 2)) + 'px');
    t.style.setProperty('--ty', Math.max(56, r.top - 44) + 'px');
  } else {
    const left = p === 'rarm';
    t.classList.add(left ? 'left' : 'right');
    t.style.setProperty('--tx', (left ? r.left - 64 : r.right + 64) + 'px');
    t.style.setProperty('--ty', (r.top + r.height / 2 - 16) + 'px');
  }
  if (cls) t.classList.add(cls);
  t.classList.add('on');
}
function hideTell() { $('#tell').classList.toggle('on', false); }
function ringAt(p, gap) {
  const z = partEl(p), ring = $('#ring');
  ring.style.setProperty('--x', z.style.getPropertyValue('--x')); ring.style.setProperty('--y', z.style.getPropertyValue('--y'));
  const r = z.getBoundingClientRect(); ring.style.setProperty('--rs', Math.max(r.width, r.height) * .9 + 'px');
  ring.className = 'ring on' + (gap ? ' gap' : '');
}
function ringOff() { $('#ring').className = 'ring'; }
function breath() { const b = $('#breath'); b.textContent = BREATH[Math.min(3, S.wounds)]; b.classList.toggle('bad', S.wounds >= 2); }
function flash(cls, x, y) { const f = $('#flash'); f.className = 'flash'; if (x != null) { f.style.setProperty('--fx', x + 'px'); f.style.setProperty('--fy', y + 'px'); } void f.offsetWidth; f.className = 'flash go ' + (cls || ''); }
function jolt() { const foe = $('#foe'); foe.classList.toggle('hit', false); void foe.offsetWidth; foe.classList.add('hit'); }

function startTell() {
  const T = TELLS[S.ti++ % TELLS.length]; S.cur = T; setPhase('tell', RIPE[1]);
  $('#foe').classList.add('near'); ringAt(T.p); showTell(T.s, T.p);
}
function parry() {
  S.resolved = true; S.parries++; ringOff(); flash(); jolt();
  showTell('받아냈다.', S.cur.p, 'done');
  setPhase('after', 900); S.next = S.parries % 2 === 0 ? 'gap' : 'calm';
}
function missed(why) {
  S.resolved = true; ringOff(); S.wounds++; const side = S.cur.side; bleed[side] = Math.min(.85, bleed[side] + .38);
  const el = $(`#bleed .${side}`); el.style.setProperty('--o', bleed[side]); el.classList.toggle('pulse', false); void el.offsetWidth; el.classList.add('pulse');
  showTell(why === 'early' ? '먼저 움직였다. ' + S.cur.hurt : why === 'wrong' ? '엉뚱한 곳을 짚었다. ' + S.cur.hurt : S.cur.hurt, S.cur.p, 'done');
  breath(); setPhase('after', 1100); S.next = 'calm';
}
function startGap() {
  const G = GAPS[S.gi++ % GAPS.length]; S.cur = G; setPhase('gap', GAPRING[1]);
  $('#foe').classList.add('stagger'); ringAt(G.p, true); showTell(G.s, G.p, 'gap');
}
let chosenArt = '매화직도';
function strike(art) {
  S.resolved = true; chosenArt = art; ringOff(); hideTell(); document.body.classList.add('still'); setPhase('still', 380);
}
function land() {
  document.body.classList.toggle('still', false);
  const p = S.cur.p, z = partEl(p), r = z.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  flash('red', x, y);
  const sl = document.createElement('i'); sl.className = 'slash'; sl.style.left = x + 'px'; sl.style.top = y + 'px'; sl.style.setProperty('--r', (-24 + Math.random() * 18) + 'deg'); document.body.appendChild(sl); setTimeout(() => sl.parentNode && sl.parentNode.removeChild(sl), 600);
  const foe = $('#foe'), w = $('#wound');
  foe.classList.toggle('stagger', false); jolt();
  S.strikes++; w.style.setProperty('--wx', z.style.getPropertyValue('--x')); w.style.setProperty('--wy', z.style.getPropertyValue('--y')); w.style.setProperty('--ws', 18 + S.strikes * 14 + '%'); w.classList.add('on');
  if (S.strikes >= 2) { foe.classList.add('kneel'); showTell(`${chosenArt}. 검객이 무릎을 꿇는다.`, 'torso', 'done'); setPhase('end', 3600); return; }
  const w0 = PART[p], jong = (w0.charCodeAt(w0.length - 1) - 0xac00) % 28 > 0;
  showTell(`${chosenArt}. ${w0}${jong ? '을' : '를'} 갈랐다.`, p, 'done'); setPhase('after', 1200); S.next = 'calm';
}
function reset() {
  Object.assign(S, { parries: 0, strikes: 0, wounds: 0, ti: 0, gi: 0 });
  for (const k in bleed) { bleed[k] = 0; $(`#bleed .${k}`).style.setProperty('--o', 0); }
  $('#foe').className = 'foe'; $('#wound').classList.toggle('on', false); breath(); hideTell(); setPhase('calm', 1400);
}

function update() {
  const el = clock - S.t0;
  if (S.phase === 'calm' && el > S.dur) startTell();
  else if (S.phase === 'tell') {
    $('#ring').style.setProperty('--k', 1 + 2 * Math.max(0, 1 - el / RING));
    $('#ring').classList.toggle('ripe', el >= RIPE[0]);
    if (el > RIPE[1] && !S.resolved) missed('late');
  } else if (S.phase === 'gap') {
    $('#ring').style.setProperty('--k', 1 + 2 * Math.max(0, 1 - el / GAPRING[0]));
    $('#ring').classList.toggle('ripe', el >= GAPRING[0] * .75);
    if (el > GAPRING[1] && !S.resolved) { if (choosing) { choosing = false; slow = 1; $('#arts').classList.toggle('on', false); } ringOff(); $('#foe').classList.toggle('stagger', false); showTell('빈틈이 닫혔다.', S.cur.p, 'done'); setPhase('after', 900); S.next = 'calm'; }
  } else if (S.phase === 'still' && el > S.dur) land();
  else if (S.phase === 'after' && el > S.dur) { hideTell(); $('#foe').classList.toggle('near', false); if (S.next === 'gap') startGap(); else setPhase('calm', 900 + Math.random() * 900); }
  else if (S.phase === 'end' && el > S.dur) reset();
}
function frame(now) { const dt = Math.min(64, now - last); last = now; if (!paused) { clock += dt * slow; update(); } requestAnimationFrame(frame); }

// 짚기
let pressTimer = 0, choosing = false;
function onDown(e) {
  const p = e.currentTarget.dataset.p; e.preventDefault();
  if (paused) return;
  if (S.phase === 'tell' && !S.resolved) {
    const el = clock - S.t0;
    if (p !== S.cur.p) return missed('wrong');
    return el < RIPE[0] ? missed('early') : parry();
  }
  if (S.phase === 'gap' && !S.resolved && p === S.cur.p) {
    e.currentTarget.setPointerCapture(e.pointerId);
    pressTimer = setTimeout(() => { choosing = true; slow = .25; $('#arts').classList.add('on'); }, 320);
  }
}
function onMove(e) {
  if (!choosing) return;
  let best = null, bd = 1e9;
  $$('#arts li').forEach(li => { const r = li.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)) + Math.abs(e.clientY - (r.top + r.height / 2)) * .5; if (d < bd) { bd = d; best = li; } });
  $$('#arts li').forEach(li => li.classList.toggle('hot', li === best && bd < 160));
}
function onUp() {
  clearTimeout(pressTimer);
  if (S.phase !== 'gap' || S.resolved) return;
  if (choosing) {
    const hot = $('#arts li.hot'); choosing = false; slow = 1; $('#arts').classList.toggle('on', false); $$('#arts li').forEach(li => li.classList.toggle('hot', false));
    if (hot) strike(hot.dataset.a);
    return;
  }
  strike('매화직도');
}
$$('.part').forEach(z => { z.addEventListener('pointerdown', onDown); z.addEventListener('pointermove', onMove); z.addEventListener('pointerup', onUp); z.addEventListener('pointercancel', onUp); });
function togglePause() { paused = !paused; document.body.classList.toggle('paused', paused); $('#pause').textContent = paused ? '이어서' : '멈춤'; }
$('#pause').onclick = togglePause;
addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Escape') { e.preventDefault(); togglePause(); } });

// 시안 확인용: ?at=tell|gap|hurt
breath(); requestAnimationFrame(frame);
if (Q.get('at') === 'tell') { S.ti = +Q.get('i') || 0; startTell(); S.t0 = clock - 1100; }
if (Q.get('at') === 'gap') { startGap(); }
if (Q.get('at') === 'hurt') { S.cur = TELLS[0]; missed('late'); S.cur = TELLS[1]; missed('late'); }
if (Q.get('freeze')) setTimeout(() => { paused = true; }, +Q.get('freeze'));
})();
