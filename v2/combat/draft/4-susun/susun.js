// 시안 4 · 수순 — 누르는 길이 = 이번 수의 무게 + 다음 차례 자리. 판정 없음, 연출 한 바퀴.
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const Q = new URLSearchParams(location.search);
// 띠 위 자리: 0 = 지금, 1 = 나중
const pos = { me: 0, boss: .42, mook: .74 };
const hurt = { boss: 0, me: 0 };
const NAME = { boss: '흑풍도', mook: '졸개', me: '연호' };
let lastWasMe = false, busy = false, holdT0 = 0, raf = 0, holding = null;

function place() { for (const k in pos) { const f = $(`.flag[data-id="${k}"]`); if (f) f.style.setProperty('--p', Math.max(0, Math.min(1, pos[k]))); } }
function say(html) { const l = $('#line'); l.classList.add('swap'); setTimeout(() => { l.innerHTML = html; l.classList.remove('swap'); }, 180); }
function setAct(id) { $$('.flag').forEach(f => f.classList.toggle('act', f.dataset.id === id)); $$('.fig').forEach(f => f.classList.toggle('dim', !!id && f.dataset.id === 'mook' && id !== 'mook')); }

// 누르는 길이 → 속·평·강. 빠를수록 다음 차례가 일찍 온다.
const TIERS = [
  { max: .3, k: '속', p: .24, word: '가볍게 빠르게', cls: 'light' },
  { max: .75, k: '평', p: .48, word: '고르게', cls: '' },
  { max: 9, k: '강', p: .8, word: '무겁게 늦게', cls: 'heavy' },
];
const tierOf = s => TIERS.find(t => s <= t.max);
const WIND = ['바람이 멎는다.', '칼끝에 무게가 실린다.', '숨을 끝까지 끌어 올린다.'];

function startHold(btn) {
  if (busy || holding) return;
  document.body.classList.toggle('peek', false); holding = btn; holdT0 = performance.now(); btn.classList.add('press'); document.body.classList.add('holding');
  const g = $('#ghost'); g.style.setProperty('--p', .1);
  let lastTier = null;
  const tick = () => {
    const s = (performance.now() - holdT0) / 1000, q = Math.min(1, s / 1.3), t = tierOf(s);
    // 실제 자리는 누르는 동안 연속으로 미끄러진다
    const p = .14 + q * .72; g.style.setProperty('--p', p); g.classList.toggle('flip', p > (innerWidth <= 760 ? .4 : .62)); btn.style.setProperty('--q', q);
    if (t !== lastTier) {
      lastTier = t; const ahead = p < pos.boss;
      $('#tier').innerHTML = `${t.k} · ${t.word}<small>${ahead ? '흑풍도보다 먼저 다시 움직인다' : '흑풍도가 먼저 움직인다'}</small>`;
      $('#tier').classList.toggle('ahead', ahead);
      say(`<strong>${btn.dataset.n}</strong> — ${WIND[TIERS.indexOf(t)]}`);
    } else {
      const ahead = p < pos.boss, sm = $('#tier small');
      if (sm && sm.dataset.a !== String(ahead)) { sm.dataset.a = ahead; sm.textContent = ahead ? '흑풍도보다 먼저 다시 움직인다' : '흑풍도가 먼저 움직인다'; $('#tier').classList.toggle('ahead', ahead); }
    }
    raf = requestAnimationFrame(tick);
  };
  tick();
}
async function endHold() {
  if (!holding) return;
  const btn = holding; holding = null; cancelAnimationFrame(raf);
  const s = (performance.now() - holdT0) / 1000, t = tierOf(s), p = .14 + Math.min(1, s / 1.3) * .72;
  btn.classList.remove('press'); btn.style.removeProperty('--q'); document.body.classList.remove('holding');
  busy = true; lastWasMe = true; $('#arts').classList.add('off'); document.body.classList.toggle('peek', false);
  await strike('me', 'boss', btn.dataset.n, t);
  pos.me = p; place(); await sleep(650);
  await advance();
}

async function strike(who, tgt, art, t) {
  const f = $(`.fig[data-id="${who}"]`), T = $(`.fig[data-id="${tgt}"]`);
  const fr = f.getBoundingClientRect(), tr = T.getBoundingClientRect();
  const dx = who === 'me' ? tr.left - fr.right + tr.width * .25 : tr.right - fr.left - tr.width * .25;
  f.style.setProperty('--dx', dx + 'px'); f.classList.add('dash');
  await sleep(240);
  if (who === 'me') {
    const st = $('#stroke'); st.className.baseVal = 'stroke ' + (t ? t.cls : ''); void st.getBoundingClientRect(); st.className.baseVal = 'stroke go ' + (t ? t.cls : '');
    spatter(tr, t && t.cls === 'heavy' ? 22 : t && t.cls === 'light' ? 6 : 12);
    hurt.boss += t.k === '강' ? 2 : 1;
    T.classList.remove('hit'); void T.offsetWidth; T.classList.add('hit');
    T.classList.toggle('sway', hurt.boss === 1); T.classList.toggle('kneel', hurt.boss === 2 || hurt.boss === 3); T.classList.toggle('down', hurt.boss >= 4); $('.mook').classList.toggle('flee', hurt.boss >= 4);
    if (hurt.boss >= 2) $('.flag[data-id="boss"]').classList.add('inked');
    const R = { 속: `칼끝이 <em>흑풍도</em>의 손목을 스쳤다.`, 평: `<em>흑풍도</em>의 어깨가 갈라졌다.`, 강: `칼이 깊이 박혔다. <em>흑풍도</em>가 무릎이 꺾인다.` };
    say(hurt.boss >= 4 ? `<em>흑풍도</em>가 쓰러졌다. 졸개가 달아난다.` : `<strong>${art}</strong> — ${R[t.k]}`);
  } else {
    T.classList.remove('hit'); void T.offsetWidth; T.classList.add('hit');
    hurt.me++; T.classList.toggle('sway', hurt.me >= 2); if (hurt.me >= 2) $('.flag[data-id="me"]').classList.add('inked');
    say(who === 'boss' ? `<em>흑풍도</em>의 만도가 옆구리를 훑고 지나간다.` : `<em>졸개</em>가 뒤에서 몽둥이를 휘두른다. 팔로 받았다.`);
  }
  await sleep(300); f.classList.remove('dash'); await sleep(380);
}
function spatter(tr, n) {
  const box = $('#spatter'), sr = $('#scene').getBoundingClientRect(), cx = tr.left + tr.width * .45 - sr.left, cy = tr.top + tr.height * .35 - sr.top;
  for (let i = 0; i < n; i++) { const d = document.createElement('i'); d.style.left = cx + 'px'; d.style.top = cy + 'px'; d.style.setProperty('--s', 4 + Math.random() * 10 + 'px');
    d.style.setProperty('--tx', (Math.random() * 260 + 20) + 'px'); d.style.setProperty('--ty', (Math.random() - .6) * 200 + 'px'); box.appendChild(d); setTimeout(() => d.remove(), 800); }
}

// 띠를 앞으로 감아 다음 차례를 맨 앞으로
async function advance() {
  if (hurt.boss >= 4) { await sleep(2200); return reset(); }
  const order = Object.keys(pos).sort((a, b) => pos[a] - pos[b]), next = order[0], d = pos[next];
  for (const k in pos) pos[k] -= d; place(); setAct(next); await sleep(480);
  if (next === 'me') return myTurn();
  lastWasMe = false; await strike(next, 'me'); pos[next] = next === 'boss' ? .5 : .62; place(); await sleep(380);
  return advance();
}
function myTurn() {
  busy = false; setAct('me'); $('#arts').classList.remove('off');
  say(lastWasMe ? `<strong>연호</strong>가 먼저 다시 움직인다. 연수(連手).` : `<em>흑풍도</em>가 숨을 고른다. 빈틈이 보인다.`);
}
function reset() {
  Object.assign(pos, { me: 0, boss: .42, mook: .74 }); hurt.boss = 0; hurt.me = 0; lastWasMe = false;
  $$('.fig').forEach(f => f.classList.remove('sway', 'kneel', 'down', 'hit', 'flee')); $$('.flag').forEach(f => f.classList.remove('inked'));
  place(); myTurn(); say('흑풍도가 만도를 고쳐 쥔다.');
}
$$('#arts button').forEach(b => {
  b.addEventListener('pointerenter', () => { if (busy || holding) return; document.body.classList.toggle('peek', true); $('#ghost').style.setProperty('--p', .24); $('#tier').classList.toggle('ahead', true); $('#tier').innerHTML = `속 · 가볍게 빠르게<small>길게 누를수록 무겁고 늦다</small>`; });
  b.addEventListener('pointerleave', () => document.body.classList.toggle('peek', false));
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); startHold(b); });
  b.addEventListener('pointerup', endHold); b.addEventListener('pointercancel', endHold);
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startHold(b); } });
  b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') endHold(); });
});
place(); setAct('me');
if (Q.get('hold')) { const b = $$('#arts button')[+Q.get('hold') || 0]; startHold(b); }
})();
