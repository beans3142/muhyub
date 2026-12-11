// 연의 재생기: yeon-core 의 컷 목록을 세 가지 판으로 보여 준다.
//  page  — 만화 한 쪽에 컷이 하나씩 붙고(격자가 늘어난다), 셋이 차면 쪽을 넘긴다. 타격 컷은 쪽 전체가 흔들린다.
//  scroll — 세로 웹툰. 컷이 아래로 이어 붙고 화면이 따라 내려간다. 효과음이 칸 밖으로 튀어나온다.
//  one   — 한 컷이 화면을 가득 채운 뒤 아래 필름 띠로 줄어든다.
(() => {
if (!window.YEON) { location.replace(location.pathname + '?sc=duel'); return; }
const Y = window.YEON, MODE = window.YEON_MODE || 'page';
const $ = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms));
let pace = 1;
document.body.classList.add('m-' + MODE);

// ---------- 위 막대: 방침 · 넘김 · 전체 보기 · 기록 ----------
const POL = ['몰아친다', '버틴다', '흘린다'];
const bar = document.createElement('nav'); bar.className = 'ybar';
bar.innerHTML = `<a class="yb back" href="../../">여섯 전투</a><span class="ytitle">${Y.C.place || ''}</span><span class="sp"></span>
  <button class="yb pol" id="pol"><i>방침</i>${POL[0]}</button><button class="yb" id="pace">넘김 보통</button><button class="yb" id="all">전체 보기</button><button class="yb" id="rec">기록</button>`;
document.body.appendChild(bar);
$('#pol').onclick = e => { const b = e.currentTarget, n = POL[(POL.indexOf(b.lastChild.textContent) + 1) % 3]; b.lastChild.textContent = n; b.classList.toggle('flip', false); void b.offsetWidth; b.classList.toggle('flip', true); };
$('#pace').onclick = e => { pace = pace === 1 ? 1.7 : 1; e.currentTarget.textContent = pace === 1 ? '넘김 보통' : '넘김 천천히'; };
$('#all').onclick = () => Y.openLog('now');
$('#rec').onclick = () => Y.openLog(Y.log.all().length ? '0' : 'now');

// ---------- 컷 하나를 칸으로 ----------
function make(c) {
  const d = document.createElement('div');
  d.className = 'panel' + (c.speed ? ' speed' : '') + (c.dash ? ' dash' : '') + (c.halt ? ' halting' : '') + (c.impact ? ' impact' : '') + (c.wide ? ' wide' : '');
  if (c.speed) { d.style.setProperty('--sx', c.speed[0] + '%'); d.style.setProperty('--sy', c.speed[1] + '%'); }
  if (c.clip && MODE === 'page') d.style.setProperty('--clip', c.clip);
  d.innerHTML = (c.bg ? `<i class="bgart" style="--bg:url(${Y.BG(c.bg)})"></i>` : '') + c.html +
    (c.choices ? `<div class="choices">${c.choices.map((x, i) => `<button class="choice" style="--i:${i}" data-cat="${x.cat}"><i class="cat">${x.cat}</i>${x.t}<small>${x.s}</small></button>`).join('')}</div>` : '');
  return d;
}
// 타격: 칸이 하얗게 번쩍, 화면이 한 번 흔들리고, 묘사 연출(뚫림·갈림·검흔)이 뒤따른다
async function strike(d, c) {
  if (!c.impact) return;
  await sleep(380 * pace); d.classList.add('hitflash'); document.body.classList.toggle('shake', false); void document.body.offsetWidth; document.body.classList.add('shake');
  setTimeout(() => d.classList.toggle('hitflash', false), 260);
  if (window.FX && c.b) await Promise.race([FX.beat(c.b, d.querySelector('.fxt'), c.b.art, d), sleep(1500)]);
}
async function ask(d) {
  window.NEXT = ['wait:900', 'hover:.halting:not(.decided) .choice >> nth=1', 'wait:600', 'hover:.halting:not(.decided) .choice >> nth=2', 'wait:600', 'click:.halting:not(.decided) .choice >> nth=0'];
  return new Promise(r => d.querySelectorAll('.choice').forEach(b => b.onclick = () => { d.querySelectorAll('.choice').forEach(x => x.classList.toggle('picked', x === b)); r(b.dataset.cat); }));
}

// ---------- 판마다 칸을 놓는 법 ----------
const stage = document.createElement('main'); stage.className = 'ystage'; document.body.appendChild(stage);
const GRID = { 1: ['1fr', '1fr', '"a"'], 2: ['1.15fr 1fr', '1fr', '"a b"'], 3: ['1fr 1fr', '1.15fr 1fr', '"a a" "b c"'] };
let page = null, n = 0;
const place = {
  async page(d, c) {
    if (!page || n === 3 || c.newPage) {
      if (page) { const old = page; old.classList.add('turn'); await sleep(520); old.parentNode && old.parentNode.removeChild(old); }
      page = document.createElement('section'); page.className = 'page'; stage.appendChild(page); n = 0;
    }
    n++; d.style.gridArea = 'abc'[n - 1]; const g = GRID[n];
    page.style.gridTemplateColumns = g[0]; page.style.gridTemplateRows = g[1]; page.style.gridTemplateAreas = g[2];
    page.appendChild(d);
  },
  async scroll(d, c) {
    d.style.setProperty('--h', (c.halt ? 560 : c.impact ? 620 : c.wide ? 420 : 470) + 'px');
    d.style.setProperty('--tilt', c.impact ? (Math.random() < .5 ? -1.2 : 1.2) + 'deg' : '0deg');
    stage.appendChild(d);
    const y = d.offsetTop - Math.max(60, (innerHeight - d.offsetHeight) / 2);
    stage.scrollTo({ top: y, behavior: 'smooth' });
  },
  async one(d, c) {
    let film = $('.film'); if (!film) { film = document.createElement('div'); film.className = 'film'; document.body.appendChild(film); }
    const cur = stage.querySelector('.panel.full');
    if (cur) {
      // 지난 컷이 필름 칸 자리로 날아가 줄어든다
      const slot = document.createElement('div'); slot.className = 'fslot'; film.appendChild(slot); film.scrollLeft = film.scrollWidth;
      const a = cur.getBoundingClientRect(), b = slot.getBoundingClientRect();
      cur.style.transformOrigin = '0 0'; cur.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width}, ${b.height / a.height})`; cur.classList.add('fly');
      await sleep(560);
      const th = cur.cloneNode(true); th.className = 'panel in thumb'; th.removeAttribute('style'); th.querySelectorAll('.choices,.fx-layer').forEach(x => x.parentNode.removeChild(x)); slot.appendChild(th);
      slot.onclick = () => Y.openLog('now');
      cur.parentNode.removeChild(cur);
    }
    d.classList.add('full'); stage.appendChild(d);
  },
};

// ---------- 흐름 ----------
const S = Y.script();
async function showCut(c) {
  const d = make(c); await place[MODE](d, c);
  requestAnimationFrame(() => d.classList.add('in'));
  Y.log.add(c);
  await strike(d, c);
  return d;
}
async function run() {
  for (const it of S) {
    if (it.c) { await showCut(it.c); await sleep((it.c.impact ? 2300 : 1900) * pace); continue; }
    const d = await showCut(it.halt); const cat = await ask(d); window.NEXT = null; await sleep(420);
    d.classList.add('decided');
    const r = Y.result(it.b, cat); if (MODE === 'page') r.newPage = true;
    await showCut(r); await sleep(2400 * pace);
  }
  Y.log.save();
  const end = document.createElement('div'); end.className = 'yend';
  end.innerHTML = `<b>판이 끝났다</b><button class="yb" id="endAll">전체 보기</button><button class="yb" id="again">처음부터</button>`;
  document.body.appendChild(end); document.body.classList.add('ended'); requestAnimationFrame(() => end.classList.add('in'));
  $('#endAll').onclick = () => Y.openLog('now'); $('#again').onclick = () => location.reload();
  // 녹화용: 끝나면 전체 보기를 잠깐 펼쳐 보이고 다시 시작한다
  if (navigator.webdriver) { await sleep(1800); Y.openLog('now'); const s = $('.ylog-strip'); for (let i = 0; i < 14; i++) { await sleep(260); s.scrollBy({ top: 260, behavior: 'smooth' }); } await sleep(1200); location.reload(); }
}
run();
})();
