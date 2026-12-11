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
let rival = () => ({ n: '흑풍도', p: pos.boss });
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
      lastTier = t; const R = rival(), ahead = p < R.p;
      $('#tier').innerHTML = `${t.k} · ${t.word}<small>${ahead ? R.n + '보다 먼저 다시 움직인다' : R.n + (R.j ? '이' : '가') + ' 먼저 움직인다'}</small>`;
      $('#tier').classList.toggle('ahead', ahead);
      say(`<strong>${btn.dataset.n}</strong> — ${WIND[TIERS.indexOf(t)]}`);
    } else {
      const R = rival(), ahead = p < R.p, sm = $('#tier small');
      if (sm && sm.dataset.a !== String(ahead)) { sm.dataset.a = ahead; sm.textContent = ahead ? R.n + '보다 먼저 다시 움직인다' : R.n + (R.j ? '이' : '가') + ' 먼저 움직인다'; $('#tier').classList.toggle('ahead', ahead); }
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
  b.addEventListener('pointerup', () => endHold()); b.addEventListener('pointercancel', () => endHold());
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startHold(b); } });
  b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') endHold(); });
});
// ---------- 상황 장면(?sc=): 모두의 차례가 한 띠 위에. 한쪽은 대표 셋까지 + 무리 하나(깃발도 하나) ----------
const C = window.CAST && CAST.cur;
if (C) {
  document.body.classList.add('sc');
  const M = {}, P = {};
  const isFoe = id => C.foe.some(m => m.id === id) || C.beats.some(b => b.foe && b.foe.id === id);
  const short = m => m.id === 'me' ? '연호' : m.mob ? m.n.split(' ')[0] : m.n.split(' ').pop().slice(0, 3);
  // 자리: 나는 왼쪽 앞, 동료는 내 뒤, 상대 대표는 오른쪽, 무리는 그 뒤에 뭉쳐 선다
  function spot(m, list, foe) {
    const named = list.filter(x => !x.mob && x.id !== 'me'), i = named.indexOf(m);
    if (m.id === 'me') return { side: 'left', at: 16, h: 86, b: 4 };
    if (!foe) return m.mob ? { side: 'left', at: 27, h: 46, b: 15, back: 1 } : [{ side: 'left', at: 3, h: 74, b: 8 }, { side: 'left', at: 9, h: 62, b: 13, back: 1 }][i];
    if (m.mob) return named.length > 1 ? { side: 'right', at: 24, h: 50, b: 14, back: 1 } : { side: 'right', at: 33, h: 58, b: 11, back: 1 };
    return named.length === 1 ? { side: 'right', at: 15, h: 90, b: 4 } : [{ side: 'right', at: 13, h: 88, b: 4 }, { side: 'right', at: 31, h: 66, b: 9 }, { side: 'right', at: 2, h: 66, b: 10, back: 1 }][i];
  }
  function put(list, foe) {
    list.forEach(m => {
      M[m.id] = m; const s = spot(m, list, foe); let f = $(`.fig[data-id="${m.id}"]`);
      if (!f) {
        f = document.createElement('figure'); f.dataset.id = m.id;
        f.className = 'fig ' + (m.id === 'me' ? 'me' : foe ? 'foe sfoe' : 'ally') + (m.mob ? ' mob' : '');
        f.innerHTML = m.mob ? m.mob.map((n, i) => `<img src="${CAST.img(n)}" alt="" style="--i:${i}">`).join('') : `<img src="${CAST.img(m.img)}" alt="${m.n}">`;
        $('#stroke').before(f);
      }
      f.style.left = f.style.right = ''; f.style[s.side] = s.at + '%'; f.style.height = s.h + '%'; f.style.bottom = s.b + '%';
      f.classList.toggle('back', !!s.back);
      if (!$(`.flag[data-id="${m.id}"]`)) {
        const g = document.createElement('div'); g.className = 'flag ' + (m.id === 'me' ? 'me' : foe ? 'foe' : 'me ally'); g.dataset.id = m.id; g.innerHTML = `<b>${short(m)}</b>`;
        $('#ghost').before(g); if (P[m.id] == null) P[m.id] = 1;
      }
    });
  }
  $$('.fig').forEach(f => f.parentNode.removeChild(f)); $$('.flag:not(.ghost)').forEach(f => f.parentNode.removeChild(f));
  for (const k in pos) delete pos[k];
  $('.bg').style.backgroundImage = `url(${CAST.bg(C.bg)})`; $('.place').textContent = C.place;
  put(C.ally, false); put(C.foe, true);
  // 처음 띠: 나 맨 앞, 나머지는 고르게
  const ids = Object.keys(M); ids.forEach((id, i) => P[id] = id === 'me' ? 0 : .2 + (i / ids.length) * .7);
  const flagPlace = () => { for (const k in P) { const f = $(`.flag[data-id="${k}"]`); if (f) f.style.setProperty('--p', Math.max(0, Math.min(1, P[k]))); } };
  flagPlace();
  const act = id => { $$('.flag').forEach(f => f.classList.toggle('act', f.dataset.id === id)); $$('.fig').forEach(f => f.classList.toggle('hot', f.dataset.id === id)); };
  // 다음에 움직일 사람을 띠 맨 앞으로 감는다
  async function bring(id) {
    if (P[id] == null) return; const d = P[id], late = [];
    for (const k in P) { P[k] -= d; if (P[k] < 0 && k !== id) late.push(k); }
    late.sort((a, b) => P[a] - P[b]).forEach((k, i) => P[k] = .62 + i * .09);   // 앞질러 간 사람들은 띠 뒤쪽으로
    P[id] = 0; flagPlace(); act(id); await sleep(650);
  }
  async function hit(a, t, tier, b, art) {
    const f = $(`.fig[data-id="${a}"]`), T = $(`.fig[data-id="${t}"]`); if (!f || !T) return;
    const fr = f.getBoundingClientRect(), tr = T.getBoundingClientRect(), left = fr.left < tr.left;
    f.style.setProperty('--dx', (left ? tr.left - fr.right + tr.width * .25 : tr.right - fr.left - tr.width * .25) + 'px'); f.classList.add('dash'); await sleep(240);
    if (a === 'me' || !isFoe(a)) { const st = $('#stroke'); const cls = tier ? tier.cls : ''; st.className.baseVal = 'stroke ' + cls; void st.getBoundingClientRect(); st.className.baseVal = 'stroke go ' + cls; }
    spatter(tr, tier && tier.cls === 'heavy' ? 22 : 10); T.classList.toggle('hit', false); void T.offsetWidth; T.classList.add('hit');
    if (b && window.FX) { const k = FX.kindOf(b, art), p = FX.beat(b, T, art); if (k === 'split' || k === 'hole') { await p; if (k === 'split' && !(M[t] && M[t].mob)) { T.classList.add('down'); const fl = $(`.flag[data-id="${t}"]`); if (fl) fl.classList.add('gone'); delete P[t]; } } }
    const fl = $(`.flag[data-id="${t}"]`); if (fl) fl.classList.add('inked');
    await sleep(300); f.classList.toggle('dash', false); await sleep(380);
  }
  const nm = id => M[id] ? M[id].n : '';
  let bi = 0;
  const mine = b => b.who === 'me' && ['hit', 'fall', 'flee'].includes(b.k);
  async function ev(b) {
    if (b.k === 'join' || b.k === 'cut') {
      const m = b.ally || b.foe, foe = b.k === 'cut', list = foe ? C.foe : C.ally; if (!list.includes(m)) list.push(m);
      P[m.id] = 1; put(list, foe); flagPlace(); const f = $(`.fig[data-id="${m.id}"]`); f.classList.add('enter', foe ? 'from-r' : 'from-l');
      await sleep(60); P[m.id] = .3; flagPlace(); say(b.s); await sleep(2200); return;
    }
    if (b.k === 'swap') { await bring(b.who); $(`.fig[data-id="${b.to}"]`).classList.add('hot'); say(b.s); await sleep(2200); return; }
    if (b.k === 'grow') { act('me'); $('.flag[data-id="me"]').classList.add('grow'); say(`<strong>간파</strong> — ${b.s}`); await sleep(2600); return; }
    if (b.k === 'flee') { await bring(b.who); $(`.fig[data-id="${b.who}"]`).classList.add('flee'); const fl = $(`.flag[data-id="${b.who}"]`); if (fl) fl.classList.add('gone'); delete P[b.who]; say(b.s); await sleep(2000); return; }
    if (b.k === 'war') {
      if (b.who) await bring(b.who);
      if (b.to) $(`.fig[data-id="${b.to}"]`).classList.add('hot');
      if (b.who && !b.to) { const f = $('.fig[data-id="f2"]'); f.classList.add('flee'); $('.flag[data-id="f2"]').classList.add('gone'); delete P.f2; }
      say(b.s); await sleep(2500); return;
    }
    await bring(b.who); say(`<em>${nm(b.who)}</em>${b.art ? ` — ${b.art}` : ''}`);
    await hit(b.who, b.to, null, b); if (b.k === 'maim') $(`.fig[data-id="${b.to}"]`).classList.add('sway');
    say(b.s); P[b.who] = .45 + Math.random() * .3; flagPlace(); await sleep(1800);
  }
  async function flow() {
    busy = true; $('#arts').classList.add('off');
    while (bi < C.beats.length && !mine(C.beats[bi])) { await ev(C.beats[bi]); bi++; }
    if (bi >= C.beats.length) { say('판이 끝났다. 처음부터 다시 본다'); await sleep(2200); location.reload(); return; }
    await bring('me'); busy = false; $('#arts').classList.toggle('off', false);
    const b = C.beats[bi]; say(b.k === 'flee' ? '물러설 틈을 본다. 가볍게 끊으면 먼저 빠진다.' : `${b.to ? `<em>${nm(b.to)}</em> ` : ''}빈틈이 보인다.`);
    const k = b.k === 'flee' ? 0 : b.k === 'fall' ? 2 : 1, ms = b.k === 'flee' ? 260 : b.k === 'fall' ? 1500 : 800;
    window.NEXT = ['wait:600', `hover:#arts li:nth-child(${k + 1}) button`, 'wait:900', `down:#arts li:nth-child(${k + 1}) button`, `wait:${ms}`, 'up'];
  }
  // 내 수: 누른 길이 → 무게와 다음 차례
  endHold = async function () {
    if (!holding) return;
    const btn = holding; holding = null; cancelAnimationFrame(raf);
    const s = (performance.now() - holdT0) / 1000, t = tierOf(s), p = .14 + Math.min(1, s / 1.3) * .72;
    btn.classList.toggle('press', false); btn.style.removeProperty('--q'); document.body.classList.toggle('holding', false); document.body.classList.toggle('peek', false);
    busy = true; $('#arts').classList.add('off');
    const b = C.beats[bi];
    if (b.k === 'flee') { const f = $('.fig[data-id="me"]'); f.style.setProperty('--dx', '-6vw'); f.classList.add('dash'); await sleep(500); f.classList.toggle('dash', false); }
    else { await hit('me', b.to, t, b, btn.dataset.n); if (b.k === 'fall') $(`.fig[data-id="${b.to}"]`).classList.add('kneel'); }
    say(b.art ? b.s.split(b.art).join(btn.dataset.n) : b.s);
    P.me = p; flagPlace(); await sleep(1900); bi++; flow();
  };
  // 누르는 동안 비교할 상대: 띠 위에서 가장 앞선 상대
  rival = () => { let best = null; for (const k in P) if (isFoe(k) && (!best || P[k] < P[best])) best = k; if (!best) return { n: '상대', p: 1 }; const n = M[best].n.split(' ').pop(); const j = (n.charCodeAt(n.length - 1) - 0xac00) % 28; return { n, p: P[best] + .02, j }; };
  say(C.line); setTimeout(flow, 1800);
} else { place(); setAct('me'); }
if (Q.get('hold')) { const b = $$('#arts button')[+Q.get('hold') || 0]; startHold(b); }
})();
