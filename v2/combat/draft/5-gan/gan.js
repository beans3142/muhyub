// 시안 5 · 간 — 찰나의 빛. 상대가 움직이는 찰나 시간이 멎고, 상대 몸 곳곳에 빛이 맺힌다.
// 세 선택에서 시작한다. 직접 겪은 실패와 관찰로 대응·공격이 늘어나며 최대 일곱 자리를 쓴다. 시간 제한은 없다.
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

// 창을 내려도(알트탭) 싸움은 흐른다(2026-12-16 사용자: 알탭을 누르니 멈춤). requestAnimationFrame은 가려진 창에서 서므로 타이머로 잰다. 멈춤 단추(paused)만 시간을 세운다
const wait = ms => new Promise(r => { let acc = 0, last = performance.now(); (function tick() { const now = performance.now(); if (!paused) acc += (now - last) * (window.BOUT_SPEED || 1); last = now; acc >= ms ? r() : setTimeout(tick, 30); })(); });
function place(el, at) { el.style.left = AT[at].x + '%'; el.style.top = AT[at].y + '%'; }
function spot(at) { const g = $('#foe').getBoundingClientRect(); return [g.left + g.width * AT[at].x / 100, g.top + g.height * AT[at].y / 100]; }
function breathSet(n) { const b = $('#breath'); b.textContent = BREATH[Math.min(3, n)]; b.classList.toggle('bad', n >= 2); }
function flash(cls, x, y) { const f = $('#flash'); f.className = 'flash'; if (x != null) { f.style.setProperty('--fx', x + 'px'); f.style.setProperty('--fy', y + 'px'); } void f.offsetWidth; f.className = 'flash go ' + (cls || ''); }
// 상대를 세운다: 원본 비율 그대로, 머리끝이 화면 안에, 얼굴이 가운데에. 빛 자리(AT)도 그 그림의 몸에 맞춰 다시 잡는다(figfit.js)
let FIT = null, HS = 1;
function stand() {
  const foe = $('#foe'), img = foe.querySelector('img'); if (!FIT || !img.naturalWidth) return;
  const W = innerWidth, H = innerHeight, phone = W <= 760, up = (phone ? .14 : .07) * H, z = FIGFIT.size(img, (phone ? .74 : .9) * H * HS, FIT, H - up - (phone ? 58 : 12)), mid = FIGFIT.mid(FIT);
  img._fit = FIT; foe.style.width = z.w + 'px'; foe.style.height = z.h + 'px'; foe.style.left = W / 2 + z.w * (.5 - mid) + 'px';
  foe.style.setProperty('--ox', FIT.hx * 100 + '%'); foe.style.setProperty('--wr', z.body * .22 + 'px'); foe.style.setProperty('--mask', `url("${img.src}")`);
  Object.assign(AT, FIGFIT.spots(img, FIT));
  if (!phone) { const r = foe.getBoundingClientRect(), low = ($('#words').getBoundingClientRect().top - 34 - r.top) / r.height * 100; if (AT.legs.y > low) AT.legs.y = low; } // 다리의 빛이 아래 판에 묻히지 않게
  if (STEPS[step] && $('.glint')) signSet(STEPS[step], true); if ($('#labels').children.length && STEPS[step]) layoutBoxes(STEPS[step]);
}
let standT = 0; addEventListener('resize', () => { clearTimeout(standT); standT = setTimeout(stand, 120); });
// 상대가 내 앞으로 들이친다. 얼굴을 축으로 커져서 머리가 화면 위로 나가지 않는다
const rush = () => STRIKE.dash($('#foe'), innerWidth * .012, innerHeight * .035, 1.13);
function jolt() { const foe = $('#foe'); foe.classList.toggle('hit', false); void foe.offsetWidth; foe.classList.add('hit'); }
// 기록 내려받기에 싸움 한 판의 글을 남긴다(2026-12-16 사용자: 선택지·대화 내역이 전부 기록에 나와야 한다)
window.BOUT_LOG = [];
const boutLog = x => { const t = String(x || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); if (t && window.BOUT_LOG[window.BOUT_LOG.length - 1] !== t) window.BOUT_LOG.push(t); };
function lead(text) { boutLog(text); const l = $('#lead'); l.classList.toggle('on', false); void l.offsetWidth; l.textContent = text; if (text) l.classList.add('on'); }

// 싸움 글은 아래 판 한곳에 쌓인다(대개편 5-3): 지난 줄은 흐리게(#told), 방금 일은 또렷이(#tell), 지금 형세(#lead), 내 몸(#breath). 머무는 시간은 글 길이를 따른다
const readMs = t => Math.max(1500, Math.min(4200, 600 + 70 * String(t || '').length));
function say(text, at, cls) {
  boutLog(text);
  const t = $('#tell'); $('#told').textContent = t.textContent;
  t.className = 'tell'; t.textContent = text; void t.offsetWidth;
  if (cls) t.classList.add(cls);
  t.classList.add('on');
}
const hush = () => $('#tell').classList.toggle('on', false);
// 첫 싸움에 한 번만 뜨는 안내. 첫 수를 고르면 사라진다
const GUIDE_KEY = 'muhyub.boutGuide';
function guideShow() { let seen = false; try { seen = localStorage.getItem(GUIDE_KEY) === '1'; } catch (e) { } if (seen || $('.guide')) return;
  const p = document.createElement('p'); p.className = 'guide'; p.textContent = innerWidth > 760 ? '허공에 그어진 획이 내가 둘 수 있는 수다. 획이나 획에 이어진 글을 누르면 그 수로 움직인다. 밝은 점이 맺힌 획은 몸이 먼저 기우는 수다.' : '아래에 적힌 수 가운데 하나를 누르면 그 수로 움직인다.'; $('#words').insertBefore(p, $('#labels')); }
function guideDone() { const p = $('.guide'); if (!p) return; p.remove(); try { localStorage.setItem(GUIDE_KEY, '1'); } catch (e) { } }

// 설명은 짧으면 한 줄, 길면 앞 문장과 덧붙는 말로 나눈다
const subLines = s => { const t = String(s || '').trim(), p = t.split(/(?<=\.)\s+/).filter(Boolean); return t.length <= 24 || p.length < 2 ? [t].filter(Boolean) : [p.slice(0, -1).join(' '), p[p.length - 1]]; };
// 선택지의 결: 치는 수, 받는 수, 몸을 거는 수, 숨을 돌리는 수. 상자 옆 먹선의 빛깔로만 가른다
const kindOf = L => { if (L.tone) return L.tone; const c = L.choice, r = L.react; return (r && (r.guard === '내주기' || r.trap)) || /목숨|내주고/.test(L.name) ? 'risk' : c && c.kind === 'atk' ? 'atk' : r ? 'def' : 'rest'; };

// 수마다 제 궤적을 가진다(2026-12-28 사용자: 선택지가 늘 신체 부위에 나온다). 내 공격은 상대 앞을 지나갈 초식의 길, 받는 수는 내 앞에서 할 몸짓, 호신강기는 나를 두른 원이다
let SIGN_OF = null, drawn = null; // drawn: 방금 고른 내 획. 실제 타격도 같은 길로 지나간다
const POSE = { 세워막기: [0, .54], 비껴막기: [0, .54], 물러막기: [0, .56], 흘려빼기: [.13, .44], 파고들기: [.19, .60], 옆돌기: [-.22, .46], 낮추기: [-.15, .67], 뛰기: [-.18, .36], 빠지기: [-.21, .62], 먼저치기: [.10, .30], 내주기: [.13, .32], shell: [0, .86], rest: [0, .66], out: [-.18, .60] };
function signSet(S, keep) {
  const H = innerHeight, W = innerWidth, u = Math.min(H, W * 1.2), foe = $('#foe'), body = FIGFIT.body(foe.querySelector('img')), r = foe.getBoundingClientRect(), taken = [], list = [];
  S.lights.forEach((L, i) => {
    const s = SIGN_OF ? SIGN_OF(L) : { kind: L.kind === 'guard' ? 'rest' : 'atk', st: { shape: 'swift', w: 'sword' } };
    let [x, y] = s.kind === 'atk' ? spot(L.at) : [0, 0];
    if (s.kind === 'atk') { s.S = (body.h || u * .8) * .8; s.f = x < W / 2 ? 1 : -1; x = W / 2 + (x - W / 2) * .8; if (s.wave) { x = W / 2; y = H * .40; } } // 상대의 몸이 아니라 상대 앞의 허공을 지난다
    else { const p = POSE[s.kind] || POSE.rest; x = W / 2 + p[0] * u; y = p[1] * H; s.S = u * (s.kind === 'shell' ? .60 : .52); }
    if (s.kind === 'atk') { y = Math.max(H * .24, Math.min(H * .56, y)); const twin = list.find(t => t.kind === 'atk' && t.st.shape === s.st.shape && t.f === s.f); if (twin) { s.f = -s.f; x = W / 2 - s.f * u * .06; } } // 같은 꼴의 두 수는 양쪽에서 들어간다
    if (s.kind !== 'shell') for (let k = 0; k < 6; k++) { const hit = taken.find(t => Math.hypot(t[0] - x, t[1] - y) < u * .13); if (!hit) break; if (s.kind === 'atk') y += (y < H * .4 ? 1 : -1) * u * .14; else y += (y > H * .5 ? -1 : 1) * u * .15; }
    if (s.kind === 'shell') { L._p = [x + s.S * .7, y - s.S * .714]; } else { taken.push([x, y]); L._p = [x, y]; }
    s.x = x; s.y = y; s.wait = i * 160; list.push(s); L._s = s;
    const b = document.querySelectorAll('.glint')[i]; if (b) { b.style.left = (L._p[0] - r.left) / r.width * 100 + '%'; b.style.top = (L._p[1] - r.top) / r.height * 100 + '%'; }
  });
  if (S.threat) { const w = S.threat, h = { 0: .70, 1: .56, 2: .40 }[w.h] || .56; list.push({ kind: 'threat', w: w.way, x: W / 2 + u * .03, y: H * h, x0: body.x || W / 2, y0: r.top + r.height * .34, S: u * .62, wait: 0 }); }
  if (window.BLADE) BLADE.signs.set(list, keep);
}
// 찰나: 시간이 멎고 수가 하나씩 떠오른다
async function moment() {
  const S = STEPS[step]; busy = true;
  lead(S.lead); $('#foe').classList.add('near');
  await wait(1300);
  document.body.classList.add('frozen');
  const box = $('#glints'), labels = $('#labels'); box.innerHTML = ''; labels.innerHTML = ''; box.classList.remove('aim'); labels.classList.remove('aim'); /* 앞 찰나에서 짚은 채 남은 흐림을 지운다 */
  S.lights.forEach((L, i) => {
    const b = document.createElement('button'); b.className = 'glint' + (L.feel ? ' ' + L.feel : ''); b.style.setProperty('--d', i * 160 + 'ms'); place(b, L.at);
    b.setAttribute('aria-label', L.name);
    const lab = document.createElement('div'); lab.className = 'label ' + kindOf(L); lab.style.setProperty('--d', i * 160 + 120 + 'ms');
    lab.innerHTML = (L.art && L.choice && L.choice.special ? `<em>${L.art}</em><b>${String(L.name).replace(/\.$/, '')}</b>` : L.art ? `<b>${L.art}</b><i>${String(L.name).replace(/\.$/, '')}</i>` : `<b>${String(L.name).replace(/\.$/, '')}</b>`) + subLines(L.sub).map((t, k) => `<small${k ? ' class="more"' : ''}>${t}</small>`).join('');
    lab.dataset.i = i;
    const hot = on => { if (busy) return; if (window.BLADE) BLADE.signs.hot(i, on); b.classList.toggle('hot', on); lab.classList.toggle('hot', on); box.classList.toggle('aim', on); labels.classList.toggle('aim', on); const ln = document.querySelector(`#leads path[data-i="${i}"]`); if (ln) { ln.classList.toggle('hot', on); $('#leads').classList.toggle('aim', on); } };
    for (const el of [b, lab]) { el.addEventListener('mouseenter', () => hot(true)); el.addEventListener('mouseleave', () => hot(false)); el.addEventListener('click', () => pick(L, b, lab)); }
    b.addEventListener('focus', () => hot(true)); b.addEventListener('blur', () => hot(false));
    box.appendChild(b); labels.appendChild(lab);
  });
  signSet(S); guideShow(); layoutBoxes(S);
  busy = false;
}
// 선택지 상자(2026-12-14 사용자 스케치): 빛은 몸 위에 그대로 두고, 글은 양옆 칸의 상자에 모아 빛과 선으로 잇는다. 폰에서는 아래 판 안에 줄로 놓이므로(gan.css) 자리를 재지 않는다
function layoutBoxes(S) {
  if (innerWidth <= 760) return;
  const W = innerWidth, H = innerHeight, labs = [...$('#labels').children];
  // 상대의 몸 바로 곁에 둔다. 멀리 벽에 붙이면 눈이 오가야 한다
  const colW = Math.min(370, Math.floor(W * .27)), away = Math.max(Math.min(W * .185, 380), 190), colX = { l: Math.max(16, Math.round(W / 2 - away - colW)), r: Math.min(W - colW - 16, Math.round(W / 2 + away)) };
  const roof = 76, floor = $('#words').getBoundingClientRect().top - 14;
  const items = labs.map((lab, k) => { const L = S.lights[k], [x, y] = L._p || spot(L.at); return { lab, x, y, side: x < W / 2 - 1 || (Math.abs(x - W / 2) <= 1 && k % 2) ? 'l' : 'r' }; });
  // 한쪽에 너무 몰리면 가운데에 가까운 것부터 건너편으로 옮긴다
  for (let g = 0; g < 8; g++) {
    const nl = items.filter(t => t.side === 'l').length, nr = items.length - nl; if (Math.abs(nl - nr) <= 1) break;
    const from = nl > nr ? 'l' : 'r', mv = items.filter(t => t.side === from).sort((a, b) => Math.abs(a.x - W / 2) - Math.abs(b.x - W / 2))[0]; mv.side = from === 'l' ? 'r' : 'l';
  }
  for (const side of ['l', 'r']) {
    const col = items.filter(t => t.side === side).sort((a, b) => a.y - b.y);
    let bottom = roof - 10;
    for (const t of col) { t.lab.classList.add(side); t.lab.style.left = colX[side] + 'px'; t.lab.style.width = colW + 'px'; const top = Math.max(t.y - 26, bottom + 10); t.lab.style.top = top + 'px'; bottom = top + t.lab.offsetHeight; }
    // 아래 판에 닿으면 밑에서부터 위로 밀어 올린다
    let lim = floor; for (const t of col.slice().reverse()) { const top = Math.max(roof, Math.min(parseFloat(t.lab.style.top), lim - t.lab.offsetHeight)); t.lab.style.top = top + 'px'; lim = top - 10; }
  }
  // 빛에서 상자로 잇는 선
  let svg = $('#leads'); if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'leads'; document.body.appendChild(svg); }
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.classList.toggle('aim', false);
  svg.innerHTML = items.map((t, k) => { const lx = parseFloat(t.lab.style.left), ly = parseFloat(t.lab.style.top), r = { left: lx, right: lx + t.lab.offsetWidth, top: ly }, ex = t.side === 'l' ? r.right : r.left, ey = r.top + 16, el = t.side === 'l' ? ex + 14 : ex - 14; return `<path data-i="${k}" style="--d:${k * 160 + 120}ms" d="M${t.x.toFixed(1)} ${t.y.toFixed(1)} L${el.toFixed(1)} ${ey.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}"/>`; }).join('');
}


async function pick(L, b, lab) {
  if (busy || paused) return; busy = true;
  guideDone(); b.classList.add('chosen'); lab.classList.add('chosen');
  $('#glints').classList.add('gone'); $('#labels').classList.add('gone'); $('#leads') && $('#leads').classList.add('gone'); lead('');
  if (window.BLADE) BLADE.signs.hot(STEPS[step].lights.indexOf(L), true);
  const [x, y] = spot(L.at);
  await wait(420);                                   // 정적
  document.body.classList.toggle('frozen', false); if (window.BLADE) BLADE.signs.clear();
  $('#glints').innerHTML = ''; $('#labels').innerHTML = ''; $('#leads') && ($('#leads').innerHTML = ''); $('#glints').classList.toggle('gone', false); $('#labels').classList.toggle('gone', false); $('#leads') && $('#leads').classList.toggle('gone', false);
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
  // 스페이스·Esc로 몰래 멈추면 싸움이 멈춘 줄 모른다(본편의 스페이스와 겹친다). 멈춤은 단추로만 하고, 멈추면 가운데에 크게 보인다
  const n = +e.key; if (n >= 1 && n <= 7 && !busy) { const g = $$('.glint')[n - 1]; g && g.click(); }
});

// ---------- 판정기로 돌리는 일대일(?sc=duel 또는 게임이 보낸 ?live) ----------
// 찰나는 두 가지다. 상대가 들어올 때(막는다·흘린다·비킨다)와 내 차례(초식 둘과 물러서기 하나).
if (window.CAST && CAST.cur && CAST.key !== 'duel') { location.replace(location.pathname + '?sc=duel'); return; }
const C = window.CAST && CAST.cur, LIVE = Q.has('live');
if (C || LIVE) {
  document.body.classList.add('sc');
  let B = null, foeId = 'f1', SAY = null;
  const nmOf = id => id === 'me' ? '나' : B.fighters[id].n;
  const SIDE = { 왼팔: 'l', 오른팔: 'r', 왼다리: 'b', 오른다리: 'b', 몸통: 'b' };
  function breathNow() { const me = B.fighters.me, n = me.hp > .75 && me.qi > .5 ? 0 : me.hp > .5 ? 1 : me.hp > .25 ? 2 : 3; breathSet(n); if (n <= 1 && me.qi <= .5) { $('#breath').textContent = (me.hp <= .75 ? '피 냄새가 난다. ' : '몸은 멀쩡하다. ') + (me.qi > .2 ? '단전이 반쯤 비었다.' : '단전이 바닥이다.'); $('#breath').classList.toggle('bad', me.qi <= .2); } /* 다치지 않았는데 내력만 모자라면 피 냄새가 아니라 단전을 말한다(앞선 싸움에서 이어진 내력, engine/cultivation/qi.js) */ const body=BOUT.statusOf(B,'me'); if(body.length) $('#breath').textContent += ' ' + body.slice(0,2).join(' · '); $('#breath').title=body.join(' · '); }
  function bleedAdd(side, v) { bleed[side] = Math.min(.85, bleed[side] + v); const el = $(`#bleed .${side}`); el.style.setProperty('--o', bleed[side]); el.classList.toggle('pulse', false); void el.offsetWidth; el.classList.add('pulse'); }
  const W = { 쾌: '빠른', 강: '무거운', 중: '온몸을 실은', 유: '부드러운', 변: '허초 섞인', 환: '잔상 남는', 평: '' };
  // 상대가 들어오는 찰나: 막기·흘리기·피하기(읽었으면 되받아치기).
  // 2026-12-24 사용자: 선택지가 뭐가 뭔지 모르겠다. 맨손인데 「칼등으로 버틴다」가 나왔고, 아랫줄이 상대 설명·지난 기록·체계 설명으로 제각각이었다.
  // 윗줄 = 내 병기로 무엇을 하는가, 아랫줄 = 그 받는 법의 얻는 것·잃는 것(판정기 strike의 실제 결과) + 지금 오는 수와의 상성(guardChance의 묘리 보정)
  const GOUT = {
    막기: '가장 무난하다. 막아도 조금은 다친다.',
    흘리기: '잘 흘리면 틈이 생긴다. 놓치면 더 깊이 맞는다.',
    피하기: '잘 피하면 다치지 않는다. 놓치면 그대로 맞는다.',
    되받아치기: '잘 되면 내 수가 먼저 닿는다. 놓치면 가장 깊이 맞는다.',
  };
  const FAST = ['쾌', '환'], HEAVY = ['강', '중'], TRICK = ['변', '환'];
  const SPNAME = new Proxy({}, { get: (o, id) => f => BOUT.specialName(id, f) });
  const fit = (g, sh) => g === '막기' ? (FAST.includes(sh) ? '빠른 수는 막기 좋다.' : HEAVY.includes(sh) ? '무거운 수라 막기 버겁다.' : '')
    : g === '흘리기' ? (HEAVY.includes(sh) ? '무거운 수라 흘려 내기 좋다.' : sh === '쾌' ? '빠른 수라 흘릴 틈이 좁다.' : TRICK.includes(sh) ? '허초에 손이 끌려가기 쉽다.' : '')
    : g === '피하기' ? (HEAVY.includes(sh) ? '느린 수라 피하기 좋다.' : TRICK.includes(sh) ? '어디로 올지 몰라 피하기 어렵다.' : '')
    : g === '되받아치기' ? (HEAVY.includes(sh) ? '크게 휘두르는 사이가 빈다.' : sh === '쾌' ? '빠른 수라 먼저 닿기 어렵다.' : '') : '';
  function guardName(g, sh) {
    const me = B.fighters.me, bare = MV ? MV.bare(me) : false, ro = MOVES.RO(MV ? MV.guardNoun(me) : '칼');
    if (g === '막기') return bare ? '팔을 세워 막는다' : `${ro} 막아 선다`;
    if (g === '흘리기') return bare ? '손바닥으로 흘려 낸다' : `${ro} 비껴 흘린다`;
    if (g === '피하기') return FAST.includes(sh) ? '한발 먼저 비킨다' : HEAVY.includes(sh) ? '크게 물러나 피한다' : sh === '변' ? '몸을 낮춰 빠진다' : sh === '유' ? '발을 바꿔 돈다' : '몸을 빼 피한다';
    return HEAVY.includes(sh) ? '휘두르는 틈에 먼저 친다' : '받지 않고 먼저 친다';
  }
  const GAT = { 막기: ['blade', 'wrist'], 흘리기: ['wrist', 'flank'], 피하기: ['legs', 'flank'], 되받아치기: ['face', 'torso'] };
  let lastAt = {};
  function defStep(plan) {
    // 노리는 곳이 있는 공격은 눈높이에 따라 떠오르는 수를 보인다(say.js). 무리의 난도와 물러나 숨을 고르는 상대는 예전 셋
    const seen = SAY && plan.line && SAY.guards(plan);
    if (seen && seen.length) { const l = SAY.foeLine(plan), ln = plan.shownLine || plan.line, clear = SAY.sight() >= 2 && !plan.seenFake && !(plan.sp && plan.sp.id); if ((plan.pre || []).some(e => e.k === 'gap')) toldGap = BOUT.gapOf(B, B.fighters.me, B.fighters[foeId]); return { def: 1, lead: [gapLead(), l].filter(Boolean).join(' '), lights: seen, threat: clear ? { way: ln.way, h: (BOUT.SPOTS[ln.at] || { h: 1 }).h } : null }; }
    const f = B.fighters[plan.who], sh = plan.shown || plan.myo, c = g => BOUT.chance(B, plan, g);
    const gs = ['막기', '흘리기', '피하기']; if (!c('되받아치기').no) gs.push('되받아치기');
    // 겪어서 고친 받는 법은 같은 갈래의 기본 받는 법 자리를 대신한다(선택지는 넷까지)
    const learned = BOUT.defenseChoices(B, plan), lg = g => learned.find(t => t.guard === g);
    const used = new Set(), L = gs.map(g => { const opts = GAT[g].filter(x => !used.has(x)), at = opts[(lastAt[g] === opts[0] && opts[1]) ? 1 : 0] || opts[0]; used.add(at); lastAt[g] = at;
      const t = lg(g), note = MV && MV.guardNote(sh, g);
      if (t) return { at, name: t.name, sub: `${t.tip} ${fit(g, sh)}`.trim(), react: { guard: t.guard, strategy: t.strategy } };
      return { at, name: guardName(g, sh), sub: [GOUT[g], fit(g, sh), note].filter(Boolean).join(' '), react: g }; });
    return { def: 1, lead: MV ? MV.foeLead(plan) : `${f.n} — ${plan.tell}. 「${plan.art}」`, lights: L };
  }
  // 내 찰나(2026-12-14 사용자: 미래를 알면 안 된다): 「결이 맞는다」 같은 예고 없이, 어디를 어떤 수법으로 왜 치는지 장면으로 적는다.
  // 막힌 길은 다음 두 수 동안 빠지고(「이건 통하기 힘들겠다」), 그 뒤엔 「아까는 막혔지만 이번엔 무겁게」로 다시 열린다(draft/moves.js)
  const PAT = { 왼팔: 'wrist', 오른팔: 'wrist', 왼다리: 'legs', 오른다리: 'legs', 몸통: 'flank' };
  let lastForm = null, MV = null, lastBeat = '';
  // 선택지 하나를 어떤 획으로 그리는가
  SIGN_OF = L => {
    const c = L.choice, r = L.react, me = B.fighters.me;
    if (r) { const g = typeof r === 'string' ? { guard: r } : r, bare = MV ? MV.bare(me) : false; if (g.mode === '두르기') return { kind: 'shell', way: me.way }; if (g.guard === '되받아치기') return { kind: 'atk', st: STRIKE.read({ art: (g.form && g.form.n) || '' }, me), way: me.way }; return { kind: BOUT.MODES && POSE[g.mode] ? g.mode : ({ 막기: '세워막기', 흘리기: '흘려빼기', 피하기: '옆돌기', 내주기: '내주기' })[g.guard] || 'rest', bare }; }
    if (c && c.kind === 'atk' && c.form) return { kind: 'atk', st: STRIKE.read({ art: c.form.n, myo: c.myo }, me), way: me.way, wave: BOUT.energy.EMIT_BY[c.special] ? c.special : '' };
    if (c && c.kind === 'clash') return { kind: { push: '파고들기', turn: '흘려빼기' }[c.way] || '세워막기' };
    return { kind: c && c.kind === 'flee' ? 'out' : /물러|벌려/.test(L.name) ? 'out' : 'rest' };
  };
  const beatOf = e => { if (e.to === 'me' && ['hit', 'break', 'slip'].includes(e.k)) lastBeat = 'hurtMe'; else if (e.to === 'me' && ['block', 'parry', 'evade'].includes(e.k)) lastBeat = 'guarded'; else if (e.who === 'me' && ['hit', 'break', 'slip'].includes(e.k)) lastBeat = 'hitFoe'; else if (e.who === 'me' && ['block', 'parry', 'evade', 'miss'].includes(e.k)) lastBeat = 'missed'; };
  // 거리가 말없이 바뀌었거나 처음부터 멀면 한 번 알린다
  let toldGap = 1;
  const gapLead = () => { const f = B.fighters[foeId], g = SAY && BOUT.gapOf ? BOUT.gapOf(B, B.fighters.me, f) : 1; if (g === toldGap) return ''; toldGap = g; return SAY.gapLine(g); };
  function atkStep() {
    const me = B.fighters.me, foe = B.fighters[foeId], o = BOUT.options(B), fs = o.forms, sv = BOUT.seenOf(B, foeId);
    const has = k => o.myos.some(m => m.k === k), sm = k => BOUT.MYO[k].fam ? BOUT.styleMul(BOUT.MYO[k].fam, sv.sty) : 1, M = k => BOUT.MYO[k];
    const rnd = a => a[Math.floor(Math.random() * a.length)], G = MOVES.GRP;
    const fastK = ['쾌', '환', '변', '유'].filter(has).sort((a, b) => sm(b) - sm(a));
    const heavyK = ['중', '강'].filter(has).sort((a, b) => sm(b) - sm(a));
    const fast = fastK[0] || '평', heavy = heavyK[0] || '평';
    const byPow = fs.slice().sort((a, b) => a.pow - b.pow), fresh = x => x.filter(y => y !== lastForm);
    const lightPool = byPow.slice(0, Math.max(1, Math.ceil(byPow.length / 2))), lp = fresh(lightPool), light = rnd(lp.length ? lp : lightPool);
    const deepPool = fresh(byPow.slice(Math.floor(byPow.length / 2))).filter(x => x !== light);
    const deep = deepPool.length ? rnd(deepPool) : byPow[byPow.length - 1];
    const end = foe.hp < .3, low = me.sta < .35, thought = MV.begin(), taken = new Set();
    const atk = (form, k, at, x = {}) => { const l = MV.line(form, k, at, x); taken.add(l.at); return { at: l.at, name: x.part ? l.name : (x.reopen || '') + MOVES.motion(STRIKE.read({ art: form.n, myo: k }, me), k), art: form.n, sub: l.sub, meta: l, choice: { kind: 'atk', form, myo: k, target: foeId, aim: x.aim || undefined, spot: l.part || undefined } }; };
    const L = [atk(light, fast, MV.pickAt(G[fast], taken))];
    L.push(atk(deep, heavy, MV.pickAt(G[heavy], taken, end)));
    // 셋째 자리 하나(선택지는 넷까지, 2026-12-24): 확인한 상처 > 막혔던 길을 다시 여는 수 > 겪어서 얻은 수 > 다른 묘리. 몸이 많이 상했으면 약이 먼저다
    const weak = (foe.info && [...foe.info.seen].filter(s => s.startsWith('hurt:')).map(s => s.slice(5)).filter(p => foe.hurt && foe.hurt[p]).sort((a, b) => foe.hurt[b] - foe.hurt[a])[0]) || null;
    const free = (want, g) => want && !taken.has(want) ? want : MV.pickAt(g, taken);
    const aid = BOUT.aidFor(B), aidOpt = aid && { at: 'wrist', name: MOVES.J(aid, '을', '를') + ' 쓴다', sub: `${({ 해독단: '독을 누른다.', 금창약: '상처를 싸맨다.', 호심단: '내상을 가라앉힌다.' })[aid] || '몸을 추스른다.'} 그사이 상대가 움직인다.`, choice: { kind: 'item', item: aid } };
    // 나만의 수(특성·경지, bout.js SPECIAL): 다급할 때 여는 수(상처·분노·도주)는 앞자리, 늘 쓰는 수는 한 수 걸러 한 번
    const sps = BOUT.specialMoves ? BOUT.specialMoves(B, foeId) : [], urgent = sps.filter(x => x.when && !x.emit && x.id !== 'aura'), doomSp = sps.find(x => x.id === 'doom'), usual = sps.filter(x => !urgent.includes(x) && x.id !== 'calm' && x !== doomSp);
    const spOpt = sp => {
      if (sp.stance) return { at: 'legs', name: SPNAME[sp.id]() + '.', sub: sp.tip, choice: { kind: 'stance', special: sp.id } };
      if (sp.flee) return { at: 'legs', name: SPNAME.flee() + '.', sub: sp.tip, choice: { kind: 'flee' } };
      const heavyMy = ['강', '중'].includes(sp.myo), form = heavyMy ? deep : light; const nm = (SPNAME[sp.id] || (() => sp.id))(form) + '.';
      return { at: MV.pickAt(heavyMy ? 'heavy' : 'fast', taken) || 'torso', name: nm, art: form.n, sub: sp.tip, choice: { kind: 'atk', form, myo: sp.myo, target: foeId, special: sp.id } };
    };
    let third = null;
    if (aidOpt && (me.hp < .45 || aid === '해독단')) third = aidOpt;
    else if (urgent.length) third = spOpt(urgent[0]);
    // 자리가 나쁘면 거리를 바꾸는 수가 셋째 자리에 온다(docs/phases/p36-duel-affinity.md 4절)
    if (!third && SAY && BOUT.moveFor) {
      const m = BOUT.moveFor(B, me, foe, light);
      if (m) { third = atk(light, fast, MV.pickAt(G[fast], taken), { reopen: m.move === 'out' ? '물러서면서 ' : m.to === 0 ? '품으로 파고들며 ' : '간격을 좁히며 ' }); third.sub = SAY.moveSub(m); third.choice.move = m.move; }
    }
    if (!third && usual.length && MV.turn % 2 === 1) third = spOpt(usual[Math.floor(MV.turn / 2) % usual.length]);
    else if (weak) { const f2 = rnd(fs.filter(x => x !== light && x !== deep).concat([light])); third = atk(f2, fast, free(PAT[weak], G[fast]), { part: weak, aim: weak, intent: '상처를 다시 벌린다' }); }
    if (!third) { const r = MV.reopens(has, light, deep, taken)[0]; if (r) { taken.add(r.at); third = { at: r.at, name: r.name, art: r.form.n, sub: r.sub, meta: r, choice: { kind: 'atk', form: r.form, myo: r.myo, target: foeId, spot: r.part || undefined } }; } }
    if (!third) { const t = BOUT.attackTactics(B, foeId)[0]; if (t) third = { at: 'wrist', name: t.name, art: t.form && t.form.n, sub: t.tip, choice: { kind: 'atk', form: t.form, myo: t.myo, target: foeId, aim: t.aim, tactic: t.tactic } }; }
    if (!third && BOUT.adaptation(me, foe).exchanges >= 2) {
      const trick = ['변', '환', '유'].find(k => has(k) && k !== fast), others = fs.filter(x => x !== light && x !== deep);
      if (trick) third = atk(others.length ? rnd(others) : rnd(fs), trick, MV.pickAt(G[trick], taken));
      else if (heavyK[1] && heavyK[1] !== heavy) third = atk(deep, heavyK[1], MV.pickAt(G[heavyK[1]], taken));
      else if (fastK[1] && fastK[1] !== fast) third = atk(light, fastK[1], MV.pickAt(G[fastK[1]], taken));
    }
    if (!third && aidOpt) third = aidOpt;
    if (third) L.push(third);
    if (doomSp) { const d = spOpt(doomSp); d.at = L[1].at; delete L[1].meta; L[1] = d; } // 몰렸을 때 한 번뿐인 수는 무거운 수의 자리를 대신한다
    const calm = sps.find(x => x.id === 'calm');
    if (calm) L.push({ at: 'legs', name: SPNAME.calm() + '.', sub: calm.tip, choice: { kind: 'stance', special: 'calm' } });
    else L.push({ at: 'legs', name: low ? '숨부터 고른다' : rnd(['반 걸음 물러선다', '거리를 벌려 숨을 고른다', '자세를 낮추고 숨을 고른다']), sub: `치지 않고 숨을 고른다. 다음 수를 받기가 쉬워진다.${low ? ' 숨이 턱에 찼다.' : ''}`, choice: { kind: 'stance' } });
    // 같은 자리에 빛이 겹치지 않게(장면으로 적은 수는 제자리, 나머지가 비킨다)
    const seen = new Set(L.filter(l => l.meta).map(l => l.at)), spots = ['flank', 'torso', 'face', 'wrist', 'legs', 'neck', 'blade'];
    for (const l of L) { if (l.meta) continue; if (seen.has(l.at)) l.at = spots.find(x => !seen.has(x)); seen.add(l.at); }
    const hisArm = MV.bare(foe) ? '공격' : MV.tipNoun(foe); // 상대가 내지른 것(창이면 창끝). 권법을 익힌 두목이 그림에서는 도끼를 들기도 해, 맨손 무공은 손이라 못 박지 않는다
    const after = { hurtMe: [`몸이 욱신거린다. 그래도 ${foe.n}의 ${hisArm}${josa(hisArm, '이', '가')} 돌아가는 사이가 보인다.`, `피가 배어난다. 이를 악물고 자세를 다시 잡는다.`], guarded: [`받아 낸 ${hisArm}${josa(hisArm, '이', '가')} 거두어지는 사이, 틈이 보인다.`, `${hisArm}${josa(hisArm, '이', '가')} 지나간 자리에 ${foe.n}의 빈 곳이 드러났다.`], hitFoe: [`${foe.n}의 발이 반 박자 늦다.`, `${foe.n}의 숨이 거칠어졌다.`], missed: [`${foe.n}이 다시 거리를 잰다.`, `헛손질 뒤로 숨을 고른다. ${foe.n}의 눈이 나를 좇는다.`] }[lastBeat];
    const base = end ? `${foe.n}의 숨이 흐트러졌다. 끝낼 틈이다.` : after && Math.random() < .7 ? rnd(after).replace(/([가-힣])이 다시/, (m, ch) => ch + ((ch.charCodeAt(0) - 0xac00) % 28 ? '이' : '가') + ' 다시') : rnd([`${foe.n}의 ${hisArm}${josa(hisArm, '이', '가')} 돌아온다. 그 사이가 보인다.`, `${foe.n}이 한 걸음 물러섰다. 앞이 비었다.`, `${foe.n}의 어깨가 내려갔다. 지금이다.`]).replace(/([가-힣])이 /, (m, ch) => ch + ((ch.charCodeAt(0) - 0xac00) % 28 ? '이 ' : '가 '));
    if (SAY) L.forEach(SAY.attack);
    const near = gapLead();
    return { lead: near ? `${near} ${thought}`.trim() : thought ? `${thought} ${base}` : base, lights: L };
  }
  // 기운의 빛깔: 갈래마다 다르다
  const auraOf = f => ({ 마공: '#8c0f16', 정종: '#c9a24a', 사공: '#5c6f3a' })[f.way] || '#5f93ad';
  // 공력대결과 부러지는 병기. 두 빛이 맞닿은 자리가 이기는 쪽에서 지는 쪽으로 밀려간다
  async function powerFx(e) {
    const foeEl = $('#foe'), me = B.fighters.me, f = B.fighters[foeId], x = innerWidth / 2;
    if (e.k === 'snap') { const [X, Y] = e.who === 'me' ? [x, innerHeight * .55] : spot('blade'); STRIKE.snap({ x: X, y: Y, S: innerHeight * .8 }); STRIKE.shake($('#stage'), 14, .4); return wait(420); }
    const press = Math.max(-1, Math.min(1, e.press || 0)), ty = spot('face')[1] + innerHeight * .04;
    document.body.classList.toggle('clash', e.step !== 'end');
    if (e.step === 'open') { await rush(); STRIKE.guard({ x, y: innerHeight * .5, S: innerHeight * .8, dir: Math.PI / 2, how: 'block', bare: e.palms }); STRIKE.shake($('#stage'), 9, 1.4); }
    STRIKE.clash({ x, top: ty, bottom: $('#words').getBoundingClientRect().top - 6, S: innerHeight * .8, press, mine: auraOf(me), his: auraOf(f), burst: e.step === 'end' && e.how !== 'slip' });
    STRIKE.shake($('#stage'), e.step === 'end' ? 16 : 5 + 4 * Math.abs(press), Math.PI / 2);
    if (e.step === 'end' && e.how === 'win') STRIKE.recoil(foeEl, 0, -innerHeight * .03, 2);
    if (e.step === 'end' && e.how === 'lose') { flash('red', x, innerHeight * .6); bleedAdd('b', .4); }
    await wait(e.step === 'end' ? 500 : 700);
  }
  // 사건을 화면에: 상대가 맞으면 상처와 흔들림, 내가 맞으면 가장자리가 붉게
  async function showEv(evs, at, quick) {
    for (const e of evs) { try { await showOne(e, at); } catch (err) { console.error('싸움 글 하나를 그리다 멈췄다', e && e.k, err); } } // 사건 하나에서 예외가 나도 싸움이 서지 않는다(2026-12-22 사용자: 자동 전투가 자꾸 멈춘다)
  }
  // 막은 수는 두 번에 한 번 몇 합을 주고받다 맞물린다. 한 경지 넘게 벌어진 사이에서는 주고받지 못하고 한 번에 멎는다
  let guardTurn = 0, lastHit = 0;
  const guardHow = e => { const a = B.fighters[e.who], d = B.fighters[e.to] || B.fighters[e.who === 'me' ? foeId : 'me'], t = e.k === 'block' && !e.emit && Math.abs((a.realm || 0) - (d.realm || 0)) <= 1 && guardTurn++ % 2 === 0; lastHit = t && window.BLADE && BLADE.ok() ? 380 : 0; return t ? 'trade' : e.k === 'block' ? 'block' : 'parry'; };
  async function showOne(e, at) {
    {
      const line = (SAY && SAY.event(e)) || (MV && MV.say(e)) || BOUT.say(B, e); if (e.k === 'gap' && (line || e.told)) toldGap = e.gap; if (!line || e.k === 'end') return;
      beatOf(e);
      const own = e.who === 'me' && at && drawn, [x, y] = own ? [drawn.x, drawn.y] : spot(at || 'torso'); if (e.who !== 'me') drawn = null;
      const face = own ? drawn.f : x < innerWidth / 2 ? 1 : -1;
      if (e.k === 'clash' || e.k === 'snap') await powerFx(e);
      if (e.emit && window.STRIKE.emit && ['hit', 'break', 'slip', 'block', 'parry', 'evade'].includes(e.k)) {
        const mine = e.who === 'me', f = B.fighters[e.who], X = innerWidth / 2, Y = innerHeight * .5;
        STRIKE.emit(e.emit, mine ? { x, y, S: FIGFIT.body($('#foe').querySelector('img')).h * .8, from: [X, innerHeight * .98], tint: auraOf(f), way: f.way } : { x: X, y: Y, S: innerHeight * .95, from: spot('torso'), tint: auraOf(f), way: f.way, mine: false });
        await wait(e.emit === 'mind' ? 520 : 260);
      }
      const HITS = ['hit', 'break', 'slip'], spar = B.spec.spar, foeEl = $('#foe'), F = FIGFIT.body(foeEl.querySelector('img'));
      if (e.shell && window.BLADE && BLADE.ok()) { // 호신강기: 온몸을 감싼 막이 받는다. 막아 냈으면 여기서 끝나고, 깨졌으면 이어서 맞는다
        const toMe = e.to === 'me', d = B.fighters[e.to], a = B.fighters[e.who], [hx, hy] = toMe ? [innerWidth * (.5 + (Math.random() - .5) * .16), innerHeight * .40] : [x, y], dir = toMe ? Math.PI / 2 + .5 : face > 0 ? -.35 : Math.PI + .35;
        if (toMe) await rush();
        const r = foeEl.getBoundingClientRect(); BLADE.shell(toMe ? { x: innerWidth / 2, y: innerHeight * .86, rx: Math.min(innerHeight, innerWidth * 1.2) * .60, ry: Math.min(innerHeight, innerWidth * 1.2) * .60, hx, hy, dir, back: -Math.PI / 2, way: d.way, by: a.way, mine: false, crack: e.crack } : { x: F.x || r.left + r.width / 2, y: (r.top + r.bottom) / 2, rx: F.h * .53, ry: F.h * .53, hx, hy, dir, back: dir + Math.PI, way: d.way, by: a.way, crack: e.crack });
        await wait(130); STRIKE.shake($('#stage'), e.crack ? 12 : 5, dir); if (e.crack) await wait(330);
      }
      const held = e.shell && !e.crack && window.BLADE && BLADE.ok();
      if (held) await wait(420);
      else if (e.to && e.to !== 'me' && HITS.includes(e.k)) {
        // 내 수가 닿는다: 아래쪽 내 자리에서 짚은 급소로
        const st = STRIKE.read(e, B.fighters.me), f = B.fighters[e.to], dir = face > 0 ? -.35 : Math.PI + .35, kill = f.dead === true && !spar;
        STRIKE.paint(Object.assign(st, { x, y, S: F.h * .8, dir, spar })); flash('hit', x, y); jolt();
        STRIKE.recoil(foeEl, Math.cos(dir) * F.h * (.012 + .05 * st.power), F.h * .012 * st.power, Math.cos(dir) * 3 * st.power); STRIKE.shake($('#stage'), 3 + 13 * st.power, dir);
        const w = $('#wound'); w.style.setProperty('--wx', AT[at || 'torso'].x + '%'); w.style.setProperty('--wy', AT[at || 'torso'].y + '%'); w.style.setProperty('--ws', Math.min(1, (1 - f.hp) * .85 + .2).toFixed(2)); if (!spar) w.classList.add('on');
        if (e.stag && f.hp > 0) foeEl.classList.add('stagger');
        if (window.FX && kill) { await wait(140); FX.beat({ fx: e.fx || (st.w === 'palm' || st.w === 'fist' ? 'hole' : 'split'), kill: 1 }, foeEl, e.art); }
      } else if (e.to === 'me' && [...HITS, 'block', 'parry', 'evade', 'counter'].includes(e.k)) {
        // 상대의 수가 내게 온다: 들이치는 몸 → 눈앞을 지나는 획
        const st = STRIKE.read(e, B.fighters[e.who]), X = innerWidth / 2, Y = innerHeight * .5, S = innerHeight * .95, dir = Math.PI / 2 + .5;
        await rush();
        if (HITS.includes(e.k)) { STRIKE.paint(Object.assign(st, { x: X, y: Y, S, dir, spar, mine: false })); bleedAdd(SIDE[e.maim] || (Math.random() < .5 ? 'l' : 'b'), Math.min(.6, e.dmg * 2.2)); flash('red', X, Y); STRIKE.shake($('#stage'), 7 + 18 * st.power, dir); wounds++; }
        else if (e.k === 'evade') STRIKE.paint(Object.assign(st, { x: X + (Math.random() < .5 ? -1 : 1) * innerWidth * .17, y: Y, S: S * .8, dir, spar: true, power: 0, elem: '', miss: true, mine: false }));
        else {
          STRIKE.guard({ x: X, y: Y * .92, S: S * .8, dir, how: guardHow(e), bare: ['fist', 'palm'].includes(st.w) || !!(MV && MV.bare(B.fighters.me)), mine: false, lv: st.lv, way: st.way, glv: B.fighters.me.realm, gway: B.fighters.me.way, shake: $('#stage') }); await wait(lastHit); STRIKE.shake($('#stage'), e.k === 'block' ? 8 : 3, dir);
          if (e.k === 'counter') { await wait(190); const [cx, cy] = spot('torso'); STRIKE.paint(Object.assign(STRIKE.read({ art: '되받아치기', dmg: e.dmg }, B.fighters.me), { x: cx, y: cy, S: F.h * .8, dir: -.35, spar, mine: true })); jolt(); STRIKE.recoil(foeEl, F.h * .04, 0, 3); }
        }
      } else if (e.who === 'me' && ['block', 'parry', 'evade', 'miss', 'counter'].includes(e.k)) {
        // 내 수가 막혔다: 상대가 비키면 빈 자리를 지나고, 막으면 부딪힌다
        const st = STRIKE.read(e, B.fighters.me), dir = x < innerWidth / 2 ? -.35 : Math.PI + .35;
        if (e.k === 'evade' || e.k === 'miss') { STRIKE.dodge(foeEl, Math.cos(dir) * F.h * .16); STRIKE.paint(Object.assign(st, { x, y, S: F.h * .7, dir, spar: true, power: 0, elem: '', miss: true })); }
        else { STRIKE.guard({ x, y, S: F.h * .75, dir, how: guardHow(e), bare: ['fist', 'palm'].includes(st.w) || !!(MV && MV.bare(B.fighters[foeId])), lv: st.lv, way: st.way, glv: B.fighters[foeId].realm, gway: B.fighters[foeId].way, shake: $('#stage') }); await wait(lastHit); STRIKE.recoil(foeEl, Math.cos(dir) * F.h * .015, 0); STRIKE.shake($('#stage'), e.k === 'block' ? 5 : 2, dir); }
        if (e.k === 'counter') { await rush(); STRIKE.paint(Object.assign(STRIKE.read({ art: '되받아치기', dmg: e.dmg }, B.fighters[foeId]), { x: innerWidth / 2, y: innerHeight * .5, S: innerHeight * .9, dir: Math.PI / 2, spar, mine: false })); flash('red', innerWidth / 2, innerHeight * .5); bleedAdd('b', Math.min(.6, e.dmg * 2.2)); }
      }
      if (e.k === 'fall') { $('#foe').classList.toggle('stagger', false); if (e.who !== 'me') $('#foe').classList.add(B.spec.spar ? 'lower' : 'kneel'); else bleedAdd('b', .5); }
      const ins = e.k === 'insight' || e.k === 'dono';
      if (ins && e.who === 'me' && window.WAKE) await Promise.race([window.WAKE(e), wait(7000)]); // 깨달음 연출(시간이 멎고 묘리 글자가 맺힌다). 연출이 끝을 알리지 못해도 싸움은 이어진다
      breathNow(); say(line, at || 'torso', ins ? 'insight' : e.k === 'grasp' ? 'grasp' : e.k === 'fall' ? 'done' : e.to === 'me' && ['hit', 'break', 'slip'].includes(e.k) ? 'hurt' : e.k === 'hit' ? 'gap' : 'done');
      // 자동 전투도 읽을 시간은 같다(배속 단추로만 빨라진다). 깨달음은 더 오래
      await wait(Math.max(readMs(line), e.k === 'fall' ? 2600 : 0, ins ? 3400 : 0)); hush(); await wait(200);
    }
  }
  // 찰나 하나: 빛을 짚을 때까지 기다린다
  function ask(S) {
    STEPS.length = 0; STEPS.push(S); step = 0;
    document.body.classList.toggle('defend', !!S.def);
    return new Promise(async res => {
      pickHook = res; await moment(); if (window.BOUT_AUTO && window.BOUT_AUTO.on) { autoResolve(); return; } window.BOUT_COMMAND=S.def?null:c=>{if(!pickHook||busy)return;busy=true;const r=pickHook;pickHook=null;drawn=null;if(window.BLADE)BLADE.signs.clear();document.body.classList.remove('frozen');document.querySelector('#foe').classList.remove('near');document.querySelector('#glints').innerHTML='';document.querySelector('#labels').innerHTML='';document.querySelector('#leads')&&(document.querySelector('#leads').innerHTML='');r({choice:c,at:'wrist'});};
      const k = S.def ? (B.fighters.me.hp < .4 ? 2 : 1) : (B.fighters[foeId].hp < .35 ? 1 : 0);
      window.NEXT = ['wait:500', `hover:.glint >> nth=${2 - k}`, 'wait:700', `hover:.glint >> nth=${k}`, 'wait:900', `click:.glint >> nth=${k}`];
    });
  }
  let pickHook = null;
  // 원래 pick()의 연출(정적·섬광)은 판정기 결과로 대신한다
  pick = async function (L, b, lab) {
    if (busy || paused || !pickHook) return; busy = true;
    guideDone(); b.classList.add('chosen'); lab.classList.add('chosen');
    $('#glints').classList.add('gone'); $('#labels').classList.add('gone'); $('#leads') && $('#leads').classList.add('gone'); lead('');
    // 고른 획이 한 번 빛나고 사라진다. 잠깐 비었다가 진짜 획이 같은 길로 지나간다
    drawn = L._s && L._s.kind === 'atk' && L.choice ? L._s : null; if (window.BLADE) BLADE.signs.hot(STEPS[0].lights.indexOf(L), true);
    await wait(170); if (window.BLADE) BLADE.signs.clear(); await wait(250);
    document.body.classList.toggle('frozen', false);
    $('#glints').innerHTML = ''; $('#labels').innerHTML = ''; $('#leads') && ($('#leads').innerHTML = ''); $('#glints').classList.toggle('gone', false); $('#labels').classList.toggle('gone', false); $('#leads') && $('#leads').classList.toggle('gone', false);
    $('#foe').classList.toggle('near', false);
    const r = pickHook; pickHook = null; window.BOUT_COMMAND=null; r(L);
  };
// 빛을 고르는 중에 자동 전투를 켜면 그 찰나도 판정기에 맡긴다(2026-12-14: 막기 차례에 자동을 켜면 싸움이 그대로 멈췄다)
function autoResolve() { if (!pickHook || busy || !B || B.over) return; guideDone(); busy = true; const r = pickHook; pickHook = null; drawn = null; window.BOUT_COMMAND = null; document.body.classList.remove('frozen', 'defend'); if (window.BLADE) BLADE.signs.clear(); $('#foe').classList.remove('near'); $('#glints').innerHTML = ''; $('#labels').innerHTML = ''; $('#leads') && ($('#leads').innerHTML = ''); lead(''); r({ auto: true, at: 'torso' }); }
window.BOUT_AUTO_NOW = autoResolve;
  const josa = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 ? a : b; };
  const autoMe = ['내가 먼저 파고든다.', '틈을 보고 먼저 친다.', '숨을 고르고 다시 들어간다.', '발을 바꿔 옆으로 돈다.'], autoFoe = ['들어온다.', '몸을 돌려 다시 온다.', '거리를 좁힌다.', '빈틈을 노린다.'];
  let autoN = 0;
  // 한 합에서 예외가 나면 그 합을 건너뛰고 잇는다. 같은 자리에서 계속 막히면 그 판을 거기서 끝내 본편으로 돌려보낸다(화면이 선 채로 남지 않게)
  async function loop() {
    let fails = 0;
    while (!B.over) {
      try { const r = await round(); if (r === 'end') break; fails = 0; }
      catch (err) { console.error('싸움 한 합이 멈췄다', err); busy = false; if (++fails >= 6) { B.over = true; break; } await wait(300); }
    }
    await finish();
  }
  async function round() {
    {
      const id = BOUT.waiting(B); if (!id) return 'end';
      // 자동 전투: 위 줄이 처음 그대로 멈춰 있으면 화면이 멈춘 것처럼 보인다(2026-12-14 사용자). 합마다 누가 들어가는지 위 줄을 바꾸고 기다림을 줄인다
      if ((window.BOUT_AUTO && window.BOUT_AUTO.on)) { busy = true; const fn = B.fighters[foeId].n; lead(B.clash ? '맞댄 자리에서 두 내력이 겨룬다.' : id === 'me' ? autoMe[autoN++ % autoMe.length] : `${fn}${josa(fn, '이', '가')} ${autoFoe[autoN++ % autoFoe.length]}`); await wait(450); await showEv(id === 'me' ? BOUT.act(B, BOUT.autoChoice(B)) : BOUT.step(B), null, true); return; }
      if (B.clash) {
        const L = await ask(SAY.clash()); busy = true;
        await showEv(BOUT.act(B, L.auto || !L.choice ? BOUT.autoChoice(B) : L.choice), L.at, !!L.auto);
        return;
      }
      if (id === 'me') {
        const L = await ask(atkStep());
        if (L.choice && L.choice.form) lastForm = L.choice.form;
        busy = true; $('#foe').classList.toggle('stagger', false);
        if (L.auto) { await showEv(BOUT.act(B, BOUT.autoChoice(B)), null, true); return; }
        MV.aim(L.meta); const evs = BOUT.act(B, L.choice); MV.record(L.choice, L.meta, evs);
        await showEv(evs, L.at);
      } else {
        const plan = BOUT.intent(B);
        document.body.classList.toggle('sawit', !!plan.seenFake);
        const L = await ask(defStep(plan));
        document.body.classList.remove('sawit');
        busy = true;
        await showEv(L.auto ? BOUT.step(B) : BOUT.step(B, () => L.react), L.at, !!L.auto);
      }
    }
  }
  async function finish() {
    const r = BOUT.result(B), word = r.mutual ? '함께 쓰러졌다' : r.dead ? '죽었다' : { 대승: '크게 이겼다', 승: '이겼다', 신승: '간신히 이겼다', 패: '졌다', 대패: '크게 졌다', 무승부: '승부를 가르지 못했다' }[r.stage];
    document.body.classList.toggle('defend', false); const why = SAY ? SAY.why(r) : ''; lead(`싸움이 끝났다. ${word}.${why ? ' ' + why : ''}`); $('#lead').classList.add('gold');
    window.DONE = true; window.NEXT = null;
    await wait(LIVE ? 2600 : 3200);
    if (LIVE) parent.postMessage({ type: 'bout-result', result: Object.assign({}, r, { log: window.BOUT_LOG.slice() }) }, '*'); else location.reload();
  }
  function start(spec) {
    B = BOUT.create(spec); foeId = spec.foes[0].id; MV = MOVES.mem(B, foeId); SAY = window.DUELSAY ? DUELSAY.make(B, foeId, MV) : null; window.DUEL = { B, SAY };
    const f = B.fighters[foeId], img = $('#foe img');
    img.src = spec.foes[0].src || (window.CAST ? CAST.img(spec.foes[0].img) : img.src); img.alt = f.n;
    // 게임이 보낸 키 비율: 상대가 나보다 작으면 작게, 크면 조금 크게 선다
    if (spec.foes[0].hs && spec.me.hs) HS = Math.max(.5, Math.min(1.06, spec.foes[0].hs / spec.me.hs));
    FIT = FIGFIT.of(spec.foes[0]); FIGFIT.ready(img).then(stand);
    if (spec.bg) document.body.style.setProperty('--bgimg', `url(${spec.bg})`);
    breathNow(); lead(spec.line || `${f.n}와 마주 섰다.`.replace(/([가-힣])와 마주/, (s, c) => c + ((c.charCodeAt(0) - 0xac00) % 28 ? '과' : '와') + ' 마주'));
    setTimeout(loop, Math.max(2200, 1000 + $('#lead').textContent.length * 65) / (window.BOUT_SPEED || 1));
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
// 자동 전투는 판정기가 도는 실제 대결에서만 된다. 시안 화면에서 켜 두었거나 켜면 실제 대결(?sc=duel)로 넘어간다(2026-12-15 사용자: 자동전투가 작동 안 한다)
const toDuel = () => location.replace(location.pathname + '?sc=duel');
if (window.BOUT_AUTO && window.BOUT_AUTO.on && !Q.has('step')) { toDuel(); return; }
window.BOUT_AUTO_NOW = toDuel;
breathSet(0);
step = Math.min(STEPS.length - 1, +Q.get('step') || 0);
moment().then(() => { if (Q.get('pick') != null) setTimeout(() => $$('.glint')[+Q.get('pick')].click(), 800); });
}
})();
