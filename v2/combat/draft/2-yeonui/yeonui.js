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
  // 오른쪽 아래 방침 인장과 겹치는 칸은 초식 이름표를 인장 왼쪽으로 비킨다
  const sr = $('#policy').getBoundingClientRect();
  els.forEach(({ d }) => { const r = d.getBoundingClientRect(); const hit = r.right > sr.left && r.bottom > sr.top; d.classList.toggle('corner', hit); if (hit) d.style.setProperty('--cr', (r.right - sr.left + 44) + 'px'); });
  for (const { d, p } of els) {
    d.classList.add('in');
    if (p.fx && window.FX) { await sleep(450 * pace); await Promise.race([FX.beat(p.fx, d.querySelector('.fxt'), null, d), sleep(1400)]); }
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

// ---------- 상황 장면(?sc=): 대본의 사건을 만화 쪽으로 엮는다. 한쪽은 대표 셋까지 + 무리 하나 ----------
const C = window.CAST && CAST.cur;
if (C) {
  const M = {}; [...C.ally, ...C.foe].forEach(m => M[m.id] = m);
  C.beats.forEach(b => { if (b.ally) M[b.ally.id] = b.ally; if (b.foe) M[b.foe.id] = b.foe; });
  const bg = C.bg;
  // 사람 하나 또는 무리(다섯을 겹쳐 세운 군중)
  const who = (id, x, y, h, o = {}) => {
    const m = M[id]; if (!m) return '';
    if (!m.mob) return art(m.img, x, y, h, o);
    const off = [[0, 6, .9], [16, 0, 1], [32, 8, .88], [8, -6, .74], [24, -8, .72]];
    return m.mob.map((n, i) => art(n, x + off[i][0] * h / 100, y + off[i][1], h * off[i][2], { flip: i % 2 ? 0 : o.flip })).reverse().join('');
  };
  const named = side => (side === 'ally' ? C.ally : C.foe).filter(m => !m.mob);
  const isFoe = id => C.foe.some(m => m.id === id) || C.beats.some(b => b.foe && b.foe.id === id);
  const crowd = side => (side === 'ally' ? C.ally : C.foe).find(m => m.mob);
  const SFX = { hit: '쉭!', hurt: '쾅!', maim: '우득!', cut: '쿵!', join: '타앗!', flee: '휙—', swap: '!', war: '둥—', fall: '털썩', grow: '…!' };
  // 사건 한 칸
  function panel(b, a) {
    const x = b.who && M[b.who] && M[b.who].mob, art2 = b.art ? `<p class="move">${b.art}<small>${M[b.who] ? M[b.who].n : ''}</small></p>` : '';
    if (b.k === 'hit' || b.k === 'hurt' || b.k === 'maim' || b.k === 'fall') {
      const red = b.k !== 'hit';
      return { a, bg, fx: b, dash: b.k === 'hit' ? 1 : 0, speed: b.k === 'hurt' ? [60, 40] : null,
        // 상대는 늘 오른쪽, 우리는 왼쪽: 누가 치든 자리는 바꾸지 않는다
        html: (isFoe(b.who)
          ? `<span class="fxt">${who(b.to, 4, 18, 112, { rot: -14 })}</span>` + who(b.who, x ? 40 : 42, x ? 18 : 2, x ? 90 : 140, { flip: 1, rot: 8, ghost: x ? 0 : -12 }) + blood(16, 30, 260, 14)
          : who(b.who, x ? 0 : 6, x ? 18 : 2, x ? 90 : 140, { rot: -8, ghost: x ? 0 : 12 }) + `<span class="fxt">${who(b.to, 60, 20, M[b.to] && M[b.to].mob ? 84 : 112, { flip: 1, rot: 14 })}</span>` + blood(62, 30, 260, -14))
          + sfx(SFX[b.k], 40, 8, -10, red) + art2 + nar(b.s) };
    }
    if (b.k === 'join' || b.k === 'cut') { const id = (b.ally || b.foe).id;
      return { a, bg, speed: [50, 50], html: who(id, 18, 0, M[id].mob ? 96 : 150, { flip: b.k === 'cut' ? 1 : 0, ghost: M[id].mob ? 0 : 16 }) + sfx(SFX[b.k], 58, 12, -8, b.k === 'cut') + nar(b.s) }; }
    if (b.k === 'swap') return { a, bg, clip: 'polygon(0 0, 100% 0, 100% 100%, 6% 100%)', html: who(b.who, 4, 4, 120) + who(b.to, 56, 6, 116, { flip: 1 }) + sfx('!', 46, 6, 0, 1) + nar(b.s) };
    if (b.k === 'grow') return { a, speed: [40, 38], html: art('P_m2_2_huashan', 8, -22, 320) + '<p class="move">간파<small>깨달음</small></p>' + nar(b.s) };
    if (b.k === 'flee') return { a, bg, speed: [10, 50], html: who(b.who === 'me' ? 'me' : b.who, 30, 14, 110, { ghost: 18 }) + (b.who === 'me' && M.sh ? who('sh', 52, 18, 104, { ghost: 14 }) : '') + sfx(SFX.flee, 6, 10, -4) + nar(b.s) };
    // war: 멀리 양군 무리와 고수
    return { a, bg, tone: '0deg', html: (crowd('ally') ? who(crowd('ally').id, 0, 34, 70) : '') + (crowd('foe') ? who(crowd('foe').id, 56, 34, 70, { flip: 1 }) : '') + (b.who ? who(b.who, 22, 4, 96) : '') + (b.to ? who(b.to, 58, 4, 96, { flip: 1 }) : '') + sfx(SFX.war, 40, 6, -6) + nar(b.s) };
  }
  // 고비 칸: 내 차례. 방침이 아니라 결단이므로 셋까지만
  function halt(b, a) {
    const tgt = M[b.to] ? M[b.to].n : '';
    const ch = b.k === 'flee' ? [['run', '숲으로 꺾는다', '길을 잃을 수 있다'], ['stand', '돌아서서 막는다', '설향이 먼저 빠진다'], ['hide', '숨어서 지나보낸다', '들키면 끝이다']]
      : [['go', `${b.art || '칼'}로 ${tgt}을 친다`.replace(/([가-힣])을/, (s, c) => c + ((c.charCodeAt(0) - 0xac00) % 28 ? '을' : '를')), '내공 소모 보통'], ['hold', '한 수 받고 기다린다', '내 손이 빈다'], ['all', '목숨을 건다', '내공을 쏟는다']];
    return { a, halt: 1, html: art('P_m2_2_huashan', 46, -4, 210) + nar('어떻게 할까.') + '<b class="halt">고비</b>' +
      `<div class="choices">${ch.map((c, i) => `<button class="choice" style="--i:${i}" data-c="${c[0]}">${c[1]}<small>${c[2]}</small></button>`).join('')}</div>` };
  }
  // 첫 칸들: 넓은 원경(상대와 그 무리) + 내 곁 사람들(있으면)
  function opening() {
    const fn = named('foe'), fm = crowd('foe'), an = named('ally').filter(m => m.id !== 'me'), am = crowd('ally');
    let w = fn.map((m, i) => who(m.id, (fn.length === 1 ? 40 : 30) + i * 22, 10 + (i % 2) * 6, fn.length === 1 ? 140 : 112, { flip: 1 })).join('');
    if (fm) w = who(fm.id, 52, 30, 74, { flip: 1 }) + w;
    const ps = [a => ({ a, bg, tone: '0deg', html: art('P_m2_2_huashan', 2, 14, 100) + w + nar(C.line) + sfx(fn.length + (fm ? 1 : 0) > 1 ? '와아아—' : '…', 4, 64, -6) })];
    if (an.length || am) ps.push(a => ({ a, bg, html: (am ? who(am.id, 2, 30, 74) : '') + an.map((m, i) => who(m.id, 10 + i * 40, 8, 108, { flip: i % 2 })).join('') + nar(an.map(m => m.n).concat(am ? [am.n] : []).join(', ') + ' — 곁에 선 사람들.') }));
    return ps;
  }
  const GRID = { 1: ['1fr', '1fr', '"a"'], 2: ['1.15fr 1fr', '1fr', '"a b"'], 3: ['1fr 1fr', '1.15fr 1fr', '"a a" "b c"'] };
  // 대본을 쪽으로 자른다: 고비 칸이 있는 쪽은 거기서 멈춘다
  const book = []; let cur = opening();
  const flush = () => { if (!cur.length) return; const g = GRID[cur.length], ab = 'abc'; book.push({ cols: g[0], rows: g[1], areas: g[2], panels: cur.map((f, i) => f(ab[i])) }); cur = []; };
  C.beats.forEach(b => {
    const mine = b.who === 'me' && ['hit', 'fall', 'flee'].includes(b.k);
    if (mine) { if (cur.length === 3) { const last = cur.pop(); flush(); cur.push(last); } cur.push(a => halt(b, a)); flush(); cur.push(a => panel(b, a)); }
    else { cur.push(a => panel(b, a)); if (cur.length === 3) flush(); }
  });
  flush();
  book.forEach((pg, i) => { PAGES['s' + i] = pg; pg.next = i + 1 < book.length ? 's' + (i + 1) : 's0'; });
  // 고비에서 무엇을 골라도 다음 쪽(그 결단의 결과 칸부터)으로 간다
  book.forEach((pg, i) => pg.panels.forEach(p => { if (p.halt) p.html = p.html.replace(/data-c="[a-z]+"/g, `data-c="s${i + 1}"`); }));
  const obs = new MutationObserver(() => { const d = document.querySelector('.panel.halting.in:not(.out)'); if (d && !d.dataset.asked) { d.dataset.asked = 1; window.NEXT = ['wait:900', 'hover:.choice >> nth=0', 'wait:600', 'hover:.choice >> nth=2', 'wait:600', 'click:.choice >> nth=0']; } });
  obs.observe($('#page'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  show('s0');
} else show(Q.get('page') || 'open');
})();
