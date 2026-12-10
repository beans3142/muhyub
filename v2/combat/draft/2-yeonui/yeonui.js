// 시안 2 · 연의 — 싸움이 만화 한 쪽씩 저절로 그려지고, 고비에서만 멈춘다(판정 없음).
(() => {
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const Q = new URLSearchParams(location.search);
const IMG = n => `../img/${n}.webp`, BG = n => `../../../../art/bg/${n}.webp`;
let pace = 1; // 1 보통, 1.8 천천히

// 그림 한 장: 칸 안에서의 자리(왼쪽·위·높이, 칸 대비 %)와 뒤집기
const MOB = innerWidth <= 760;
const art = (n, x, y, h, o = {}) => { if (MOB && o.m) [x, y, h] = o.m; return _art(n, x, y, h, o); };
const _art = (n, x, y, h, o = {}) => (o.ghost ? `<img class="art ghost" src="${IMG(n)}" alt="" style="left:${x - o.ghost}%;top:${y}%;height:${h}%;${o.flip ? 'scale:-1 1;' : ''}${o.rot ? `rotate:${o.rot}deg;` : ''}"><img class="art ghost" src="${IMG(n)}" alt="" style="left:${x - o.ghost / 2}%;top:${y}%;height:${h}%;opacity:.4;${o.flip ? 'scale:-1 1;' : ''}${o.rot ? `rotate:${o.rot}deg;` : ''}">` : '') + `<img class="art" src="${IMG(n)}" alt="" style="left:${x}%;top:${y}%;height:${h}%;--s0:${o.s || 1};${o.flip ? 'scale:-1 1;' : ''}${o.rot ? `rotate:${o.rot}deg;` : ''}">`;
const nar = t => `<p class="nar">${t}</p>`;
const bub = (t, x, y, o = {}) => `<p class="bub${o.shout ? ' shout' : ''}" style="--x:${x}%;--y:${y}%;--tx:${o.tx || 30}%">${t}</p>`;
const sfx = (t, x, y, r = -8, red, m) => { if (MOB && m) [x, y] = m; return _sfx(t, x, y, r, red); };
const _sfx = (t, x, y, r = -8, red) => `<b class="sfx${red ? ' red' : ''}" style="--x:${x}%;--y:${y}%;--r:${r}deg">${t}</b>`;
const blood = (x, y, w = 240, rot = -12) => `<i class="blood" style="--bx:${x}%;--by:${y}%;--bw:${w}px;--br:${rot}deg"></i>`;

const PAGES = {
  open: {
    cols: '1.35fr 1fr .85fr', rows: '1fr 1.1fr', areas: '"w w k" "h s k"',
    panels: [
      { a: 'w', bg: 'village_war', tone: '0deg', html: art('C13', 50, 30, 120) + art('C13_2', 70, 22, 115) + art('C13_3', 34, 34, 108) + nar('장가촌 어귀. 흑웅채 졸개들이 도끼를 치켜들었다.') + sfx('와아아—', 6, 62, -6, 0, [4, 56]) },
      { a: 'k', bg: 'village_war', clip: 'polygon(8% 0, 100% 0, 100% 100%, 0 100%)', html: art('C15', -38, 6, 108, { m: [40, -6, 190] }) + bub('다 쓸어 버려라!', 14, 8, { shout: 1 }) },
      { a: 'h', speed: [62, 40], html: art('P_m2_2_huashan', 18, -14, 330) + bub('물러서지 마시오.', 4, 64, { tx: 70 }) },
      { a: 's', bg: 'village_war', clip: 'polygon(0 0, 100% 0, 92% 100%, 0 100%)', html: art('C07', 8, 8, 112) + art('P_f2_2_sect', 52, 10, 108, { flip: 1 }) + nar('하진과 설향이 등을 맞댔다.') },
    ],
    next: 'clash',
  },
  clash: {
    cols: '1fr 1fr', rows: '1.2fr 1fr', areas: '"m m" "f d"',
    panels: [
      { a: 'm', bg: 'village_war', dash: 1, html: art('P_m2_2_huashan', 24, 4, 140, { rot: -10, ghost: 14 }) + art('C13_2', 60, 22, 118, { rot: 24 }) + art('C13_3', 78, 30, 110, { rot: 38 }) + '<i class="qi" style="--qa:150deg;-webkit-mask:linear-gradient(90deg,transparent 42%,#000 52%);mask:linear-gradient(90deg,transparent 42%,#000 52%)"></i>' + blood(60, 26, 320, -18) + blood(80, 46, 200, 20) + sfx('쉭!', 36, 10, -12, 0, [70, 8]) + '<p class="move">매화횡소<small>쾌의 묘리 · 둘을 함께</small></p>' },
      { a: 'f', bg: 'village_war', clip: 'polygon(0 0, 100% 0, 94% 100%, 0 100%)', speed: [70, 30], html: art('C15', -6, -4, 170, { m: [30, -10, 230] }) + sfx('쿵!', 58, 54, 10, 1, [8, 56]) + nar('곽패의 도끼가 설향을 노린다.') },
      { a: 'd', clip: 'polygon(0 0, 100% 0, 100% 100%, 4% 100%)', halt: 1, html: art('P_f2_2_sect', 50, -2, 200, { m: [62, -4, 230] }) + nar('어떻게 할까.') + '<b class="halt">고비</b>' +
        `<div class="choices"><button class="choice" style="--i:0" data-c="block">막아선다<small>내공 소모 큼</small></button><button class="choice" style="--i:1" data-c="strike">곽패를 친다<small>설향이 다칠 수 있다</small></button><button class="choice" style="--i:2" data-c="trust">설향을 믿는다<small>내 손이 빈다</small></button></div>` },
    ],
  },
  block: {
    cols: '1.2fr 1fr', rows: '1.15fr 1fr', areas: '"r r" "q e"',
    panels: [
      { a: 'r', bg: 'village_war', speed: [52, 40], html: art('C15', 40, 4, 122, { flip: 1 }) + art('P_m2_2_huashan', 14, 2, 128) + sfx('까앙!', 40, 8, -6) + '<i class="qi" style="--qa:200deg"></i>' + '<p class="move">매화관일<small>유의 묘리 · 받아 흘림</small></p>' + nar('도끼날을 칼등으로 흘렸다. 손아귀가 찢어졌다.') },
      { a: 'q', clip: 'polygon(0 0, 100% 0, 96% 100%, 0 100%)', html: art('C15', -10, -12, 260, { m: [20, -20, 330] }) + blood(10, 40, 180) + bub('이놈이…!', 52, 56, { tx: 20 }) },
      { a: 'e', bg: 'village_war', tone: '0deg', html: art('C13', 22, 30, 110) + art('C13_3', 56, 34, 104) + nar('채주의 기세가 꺾였다. 졸개들이 머뭇거린다.') },
    ],
    next: 'open',
  },
  strike: {
    cols: '1fr 1.2fr', rows: '1fr 1fr', areas: '"r e" "q e"',
    panels: [
      { a: 'r', bg: 'village_war', dash: 1, html: art('P_m2_2_huashan', 30, 4, 140, { rot: -10, ghost: 16 }) + sfx('푹!', 58, 30, 8, 1) + blood(50, 40, 260) + '<p class="move">매화직도<small>쾌의 묘리</small></p>' },
      { a: 'q', clip: 'polygon(0 0, 100% 0, 100% 100%, 4% 100%)', html: art('P_f2_2_sect', 20, -10, 220, { m: [40, -10, 300] }) + blood(40, 50, 200) + nar('설향의 왼팔이 베였다.') },
      { a: 'e', bg: 'village_war', html: art('C15', 6, 6, 116) + blood(30, 30, 300) + nar('대신 칼끝이 곽패의 옆구리를 꿰었다.') + bub('크윽…!', 58, 18, { tx: 20 }) },
    ],
    next: 'open',
  },
  trust: {
    cols: '1fr 1fr', rows: '1fr', areas: '"r q"',
    panels: [
      { a: 'r', bg: 'village_war', speed: [50, 50], html: art('P_f2_2_sect', 24, 2, 124) + sfx('스윽', 54, 18, -4) + '<p class="move">암향비연<small>유의 묘리</small></p>' + nar('설향이 바람처럼 비켜섰다.') },
      { a: 'q', bg: 'village_war', html: art('C15', 8, 4, 118) + art('P_m2_2_huashan', 54, 0, 124, { flip: 1 }) + nar('빈 도끼가 땅을 찍는 사이, 둘이 한꺼번에 파고들었다. 합격.') + sfx('합!', 60, 58, -10, 1) },
    ],
    next: 'open',
  },
};

let current = null, wait = null;
async function show(key) {
  const P = PAGES[key], page = $('#page');
  // 앞 쪽이 깨지며 넘어간다
  const old = [...page.children];
  old.forEach((p, i) => { p.style.setProperty('--ox', `${(i % 2 ? 1 : -1) * (40 + i * 20)}px`); p.style.setProperty('--or', `${(i % 2 ? 3 : -3)}deg`); p.classList.add('out'); });
  if (old.length) await sleep(520);
  page.innerHTML = ''; current = key;
  const mobile = innerWidth <= 760;
  page.style.gridTemplateColumns = P.cols; page.style.gridTemplateRows = P.rows; page.style.gridTemplateAreas = P.areas;
  const els = P.panels.map(p => {
    const d = document.createElement('div'); d.className = 'panel' + (p.speed ? ' speed' : '') + (p.dash ? ' dash' : '') + (p.halt ? ' halting' : '');
    d.style.gridArea = p.a; if (p.clip && !mobile) d.style.setProperty('--clip', p.clip);
    if (p.speed) { d.style.setProperty('--sx', p.speed[0] + '%'); d.style.setProperty('--sy', p.speed[1] + '%'); }
    if (p.tone) d.style.setProperty('--tone-dir', p.tone);
    d.innerHTML = (p.bg ? `<i class="bgart" style="--bg:url(${BG(p.bg)})"></i>` : '') + p.html;
    page.appendChild(d); return { d, p };
  });
  for (const { d, p } of els) {
    d.classList.add('in');
    await sleep((p.halt ? 400 : 1300) * pace);
    if (p.halt) {
      const c = await new Promise(r => { wait = r; d.querySelectorAll('.choice').forEach(b => b.onclick = () => r(b.dataset.c)); if (Q.get('hold')) return; });
      wait = null; return show(c);
    }
  }
  await sleep(1800 * pace);
  if (P.next && !Q.get('hold')) show(P.next);
}

// 방침 인장: 몰아친다 → 버틴다 → 흘린다
const POL = [['攻', '몰아친다'], ['守', '버틴다'], ['流', '흘린다']];
let pi = 0;
const turnPolicy = () => {
  const s = $('#seal'); s.classList.add('turn');
  setTimeout(() => { pi = (pi + 1) % POL.length; $('#glyph').textContent = POL[pi][0]; $('#polWord').textContent = POL[pi][1]; const w = $('#polWord'); w.classList.remove('flip'); void w.offsetWidth; w.classList.add('flip'); s.classList.remove('turn'); }, 220);
};
$('#seal').addEventListener('click', turnPolicy); $('#polWord').addEventListener('click', turnPolicy);
$('#speed').addEventListener('click', e => { pace = pace === 1 ? 1.8 : 1; e.target.textContent = pace === 1 ? '넘김 천천히' : '넘김 보통'; });

show(Q.get('page') || 'open');
})();
