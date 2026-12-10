// 시안 6 · 전국 — 왼쪽 대기 인물을 전장의 자리로 끌어 놓고 「국면」을 누르면 동시에 해결, 고수가 만나면 카메라가 그 자리로 들어가 결투. 판정 없음(대본).
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const Q = new URLSearchParams(location.search);
const IMG = n => `../img/${n}.webp`;
const P = {
  me: { n: '연호', imgs: ['P_m2_2_huashan'], pow: 3 },
  sh: { n: '설향', imgs: ['P_f2_2_sect'], pow: 2 },
  hg: { n: '혜공', imgs: ['C23'], pow: 2.5 },
  hw: { n: '화산 제자들', imgs: ['P_m2_2_sect', 'P_f2_2_huashan', 'C28_2'], pow: 2, unit: true },
  em: { n: '혈마', imgs: ['C11m'], pow: 4, en: 'eC' },
  hp: { n: '흑풍도', imgs: ['C14m'], pow: 2, en: 'eR' },
  hr: { n: '혈랑대', imgs: ['C13', 'C13_2', 'C13_3'], pow: 2, unit: true, en: 'eL' },
};
const MINE = ['me', 'sh', 'hg', 'hw'];
const LANE = { L: 'eL', C: 'eC', R: 'eR' };
const at = {}, el = {};
let busy = false;
const mob = () => innerWidth <= 760;

const figHTML = id => `<span class="fig">${P[id].imgs.map(i => `<img src="${IMG(i)}" alt="">`).join('')}</span>`;
function slotXY(s) { const z = $(`.slot[data-s="${s}"]`); const cs = getComputedStyle(z); return { x: parseFloat(cs.getPropertyValue('--x')), y: parseFloat(cs.getPropertyValue('--y')) }; }
// 멀수록 작게: 땅 높이에 따라 키
const heightAt = y => mob() ? 12 + (y - 54) / 24 * 12 : 20 + (y - 60) / 37 * 26;
function standAt(node, s) { const { x, y } = slotXY(s); node.style.setProperty('--x', x + '%'); node.style.setProperty('--y', y + '%'); node.style.setProperty('--h', heightAt(y) + 'vh'); node.style.zIndex = Math.round(y); }
function makePiece(id) {
  const d = document.createElement('div'); d.className = 'piece ' + (P[id].en ? 'en' : 'my') + (P[id].unit ? ' unit' : ''); d.dataset.id = id;
  d.innerHTML = figHTML(id) + '<span class="flagp"><i></i></span><span class="say"></span>';
  $('#pieces').appendChild(d); el[id] = d; return d;
}
function layout() { for (const s in at) standAt(el[at[s]], s); }
function slotOf(id) { return Object.keys(at).find(s => at[s] === id); }
function refresh() {
  $$('.slot').forEach(s => s.classList.toggle('full', !!at[s.dataset.s]));
  $$('#rosterList li').forEach(li => li.classList.toggle('used', !!slotOf(li.dataset.id)));
  const ready = MINE.some(slotOf); $('#turnbtn').disabled = !ready || busy; $('#turnbtn').classList.toggle('ready', ready && !busy);
}
function line(html) { const l = $('#line'); l.classList.add('swap'); setTimeout(() => { l.innerHTML = html; l.classList.remove('swap'); }, 200); }

// 대기 인물
$('#rosterList').innerHTML = MINE.map(id => `<li data-id="${id}" class="${P[id].unit ? 'unit' : ''}">${figHTML(id)}<span>${P[id].n}</span></li>`).join('');
for (const id in P) if (P[id].en) { at[P[id].en] = id; makePiece(id); }

// 끌어 놓기
let drag = null;
function nearest(px, py) {
  let best = null, bd = mob() ? 80 : 150;
  for (const s of ['L', 'C', 'R', 'B']) { const { x, y } = slotXY(s), d = Math.hypot(px - x / 100 * innerWidth, py - y / 100 * innerHeight); if (d < bd) { bd = d; best = s; } }
  return best;
}
function startDrag(id, e) {
  if (busy) return;
  const from = slotOf(id); if (from) delete at[from];
  const node = el[id] || makePiece(id); node.classList.add('lift'); node.classList.remove('land');
  drag = { id, node }; document.body.classList.add('dragging'); moveDrag(e); refresh();
}
function moveDrag(e) {
  if (!drag) return;
  const yp = (e.clientY + 30) / innerHeight * 100;
  drag.node.style.setProperty('--x', e.clientX / innerWidth * 100 + '%'); drag.node.style.setProperty('--y', yp + '%'); drag.node.style.setProperty('--h', heightAt(Math.max(62, Math.min(97, yp))) + 'vh'); drag.node.style.zIndex = 200;
  const s = nearest(e.clientX, e.clientY + 30); $$('.slot').forEach(x => x.classList.toggle('hot', x.dataset.s === s)); drag.hot = s;
}
function endDrag() {
  if (!drag) return;
  const { id, node, hot } = drag; drag = null; document.body.classList.remove('dragging'); $$('.slot').forEach(x => x.classList.remove('hot'));
  node.classList.remove('lift');
  if (hot) {
    const other = at[hot]; if (other) { el[other].parentNode.removeChild(el[other]); delete el[other]; }
    at[hot] = id; standAt(node, hot); void node.offsetWidth; node.classList.add('land');
  } else { node.parentNode.removeChild(node); delete el[id]; }
  refresh();
}
$$('#rosterList li').forEach(li => li.addEventListener('pointerdown', e => { e.preventDefault(); startDrag(li.dataset.id, e); }));
$('#pieces').addEventListener('pointerdown', e => { const p = e.target.closest('.piece.my'); if (p) { e.preventDefault(); startDrag(p.dataset.id, e); } });
addEventListener('pointermove', moveDrag); addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);

// 전선: 칸마다 높이(작을수록 적 쪽으로 밀고 나감)
const Y = { push: 400, hold: 432, back: 470, broke: 500 };
const front = { L: 432, C: 432, R: 432 };
function drawFront() { $('#front').style.d = `path("M -20 ${front.L} C 180 ${front.L}, 330 ${front.C}, 500 ${front.C} S 820 ${front.R}, 1020 ${front.R}")`; }
function say(id, text, cls) { const s = el[id].querySelector('.say'); s.className = 'say ' + (cls || ''); s.textContent = text; void s.offsetWidth; s.classList.add('on'); }
function tilt(id, deg) { el[id].querySelector('.flagp').style.setProperty('--tilt', deg + 'deg'); }

async function resolve() {
  busy = true; refresh(); line('북이 울린다. 양쪽이 동시에 움직인다.');
  const back = at.B; if (back) say(back, '뒤를 받친다', 'good');
  const res = {};
  for (const ln of ['L', 'R', 'C']) {
    const mine = at[ln], foe = at[LANE[ln]];
    if (ln === 'C' && mine === 'me') { res.C = 'duel'; continue; }
    if (!mine) { res[ln] = 'broke'; continue; }
    const d = P[mine].pow + (back && ln !== 'C' ? .5 : 0) - P[foe].pow;
    res[ln] = d > .4 ? 'push' : d < -.4 ? 'back' : 'hold';
  }
  const WORD = { push: ['민다', '밀린다'], hold: ['버틴다', '버틴다'], back: ['밀린다', '민다'], broke: ['', '뚫고 들어온다'] };
  await sleep(500);
  for (const ln of ['L', 'R', 'C']) {
    const r = res[ln]; if (r === 'duel') continue;
    const mine = at[ln], foe = at[LANE[ln]];
    if (mine) { say(mine, WORD[r][0], r === 'push' ? 'good' : r === 'hold' ? '' : 'bad'); tilt(mine, r === 'push' ? 0 : r === 'hold' ? -8 : -26); }
    say(foe, WORD[r][1], r === 'push' ? 'good' : r === 'hold' ? '' : 'bad'); tilt(foe, r === 'push' ? 26 : r === 'hold' ? 8 : 0);
    front[ln] = Y[r]; drawFront(); await sleep(900);
  }
  if (res.C === 'duel') { await sleep(500); await duel(); }
  else line(res.C === 'broke' ? '<em>혈마</em>가 빈 중앙으로 걸어 들어온다.' : '중앙이 맞붙었다.');
  await sleep(3400); reset();
}
async function duel() {
  const me = el.me, em = el.em, B = document.body;
  $$('.say').forEach(s => s.classList.remove('on'));
  for (const id in el) if (id !== 'me' && id !== 'em') el[id].classList.add('dimmed');
  me.classList.add('duelist'); em.classList.add('duelist');
  const H = mob() ? 30 : 34;
  me.style.setProperty('--x', mob() ? '32%' : '43%'); me.style.setProperty('--y', '76%'); me.style.setProperty('--h', H + 'vh');
  em.style.setProperty('--x', mob() ? '70%' : '57%'); em.style.setProperty('--y', '75%'); em.style.setProperty('--h', H + 2 + 'vh');
  $('#world').style.setProperty('--z', mob() ? 1.45 : 2); B.classList.add('duel');
  line('<strong>연호</strong>와 <em>혈마</em>가 중앙에서 마주쳤다.'); await sleep(1800);
  line('혈마의 장력이 땅을 가르며 밀려온다.'); await sleep(1500);
  me.style.setProperty('--x', mob() ? '42%' : '48%'); em.style.setProperty('--x', mob() ? '60%' : '53%'); await sleep(300);
  const f = document.createElement('i'); f.className = 'flashline'; B.appendChild(f); setTimeout(() => f.parentNode && f.parentNode.removeChild(f), 700);
  line('<strong>매화단천</strong>. 칼끝이 장력을 꿰뚫었다.'); await sleep(500);
  me.style.setProperty('--x', mob() ? '32%' : '44%'); em.style.setProperty('--x', mob() ? '72%' : '59%'); em.classList.add('fall'); await sleep(1300);
  line('<em>혈마</em>가 물러선다. 중앙이 밀고 나간다.'); await sleep(1400);
  B.classList.remove('duel'); me.classList.remove('duelist'); em.classList.remove('duelist');
  for (const id in el) el[id].classList.remove('dimmed');
  standAt(me, 'C'); standAt(em, 'eC'); await sleep(900);
  front.C = Y.push; drawFront(); say('me', '중앙을 뚫었다', 'good'); say('em', '물러선다', 'bad'); tilt('em', 30);
}
function reset() {
  for (const s of ['L', 'C', 'R', 'B']) if (at[s]) { const id = at[s]; el[id].parentNode.removeChild(el[id]); delete el[id]; delete at[s]; }
  for (const id in el) { tilt(id, 0); el[id].querySelector('.say').classList.remove('on'); el[id].classList.remove('fall'); }
  Object.assign(front, { L: 432, C: 432, R: 432 }); drawFront(); busy = false; refresh(); line('관문 앞. 혈교가 성문을 등지고 섰다.');
}
$('#turnbtn').onclick = () => { if (!busy) resolve(); };

layout(); drawFront(); refresh();
if (Q.get('auto')) { for (const [s, id] of [['C', 'me'], ['L', 'hw'], ['R', 'hg'], ['B', 'sh']]) { at[s] = id; makePiece(id); } layout(); refresh(); }
if (Q.get('go')) setTimeout(resolve, 300);
})();
