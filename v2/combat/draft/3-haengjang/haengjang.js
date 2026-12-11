// 시안 3 · 행장 — 일행 넷에게 차례로 명령, 서책에서 많은 초식·보따리를 고른다(판정 없음).
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const Q = new URLSearchParams(location.search);
const IT = n => `../../../../art/items/${n}.webp`;
const MYW = { 쾌: '쾌', 강: '강', 환: '환', 유: '유' };
// 사람마다 서책: 무공별 쪽, 한 쪽에 넷
const BOOKS = {
  me: [
    { t: '이십사수매화검법', rows: [['매화분광', '환 · 내공 소모 큼', '꽃잎처럼 갈라지는 칼끝이 여럿을 한꺼번에 덮는다'], ['매화직도', '쾌 · 내공 소모 적음', '곧은 길로 한 번에 파고든다'], ['매화관일', '유 · 내공 소모 보통', '받아 흘리며 그대로 찌른다'], ['매화횡소', '쾌 · 내공 소모 보통', '옆으로 쓸어 둘을 함께 벤다'], ['매화단천', '환 · 내공 소모 보통', '허초 끝에 실초를 숨긴다'], ['매화유성', '유 · 내공 소모 적음', '떨어지는 별처럼 한 점을 노린다'], ['매화귀원', '쾌 · 내공 소모 보통', '물러나는 척 되돌아 찌른다'], ['매화천망', '절초 · 내공 소모 매우 큼', '하늘을 덮는 그물 같은 검막', 1]] },
    { t: '매화지', rows: [['매화점성', '쾌 · 내공 소모 적음', '손끝으로 혈을 찍는다'], ['매화연주', '유 · 내공 소모 보통', '구슬을 꿰듯 잇달아 찍는다'], ['매화파심', '환 · 내공 소모 큼', '가슴을 노리는 척 단전을 찍는다']] },
    { t: '암향표', rows: [['암향비연', '유 · 내공 소모 적음', '제비처럼 몸을 띄운다'], ['암향초상', '환 · 내공 소모 보통', '잔상을 남긴다'], ['암향답설', '환 · 내공 소모 보통', '눈 위를 걷듯 자취 없이 돈다']] },
    { t: '보따리', items: [['금창약', 'pill_1', '넉넉히', '상처를 싸매 피를 멎게 한다'], ['소환단', 'pill_2', '조금', '단전에 기운이 돌아온다'], ['해독단', 'bidu', '하나', '독을 몰아낸다'], ['진천뢰', 'zhentianlei', '마지막', '터뜨려 무리를 흩는다'], ['연막탄', 'kongqing', '조금', '연기로 몸을 감춘다']] },
  ],
  sh: [
    { t: '매화검법', rows: [['매화일섬', '쾌 · 내공 소모 적음', '번개처럼 한 번 긋는다'], ['매화낙화', '유 · 내공 소모 보통', '지는 꽃잎처럼 내려 벤다'], ['매화회류', '환 · 내공 소모 보통', '물살처럼 감아 돌린다'], ['매화단천', '쾌 · 내공 소모 큼', '절초. 한 점을 꿰뚫는다']] },
    { t: '보따리', items: [['금창약', 'pill_1', '조금', '상처를 싸매 피를 멎게 한다']] },
  ],
};
const ORDER = ['me', 'sh', 'hg', 'hj'];
const NAMES = { me: '연호', sh: '설향', hg: '혜공', hj: '하진' };
let turn = 0, bookOf = null, tab = 0, page = 0, busy = false;

function setTurn(i) {
  turn = i; $$('.card').forEach(c => c.classList.toggle('turn', c.dataset.id === ORDER[i]));
  $$('.fig.pc').forEach(f => f.classList.toggle('turn', f.dataset.id === ORDER[i]));
  openBook(ORDER[i]);
}
function openBook(id) {
  const B = BOOKS[id] || BOOKS.sh; bookOf = B; tab = 0; page = 0;
  const card = $(`.card[data-id="${id}"]`).getBoundingClientRect(), book = $('#book');
  book.hidden = false; book.style.animation = 'none'; void book.offsetWidth; book.style.animation = '';
  if (innerWidth > 760) book.style.left = Math.min(innerWidth - 740, Math.max(20, document.body.classList.contains('sc') ? card.right + 16 : card.left)) + 'px';
  $('#spine').innerHTML = B.map((b, i) => `<button data-i="${i}">${b.t}</button>`).join('');
  $$('#spine button').forEach(b => b.onclick = () => { tab = +b.dataset.i; page = 0; drawLeaf(); });
  drawLeaf();
}
function drawLeaf() {
  const b = bookOf[tab], leaf = $('.leaf');
  $$('#spine button').forEach((x, i) => x.classList.toggle('on', i === tab));
  $('#leafTitle').textContent = NAMES[ORDER[turn]] + '의 서책';
  const rows = $('#rows'); rows.className = 'rows' + (b.items ? ' items' : '');
  const list = b.items || b.rows, per = b.items ? 5 : 4, pages = Math.ceil(list.length / per);
  page = Math.min(page, pages - 1);
  rows.innerHTML = list.slice(page * per, page * per + per).map((r, i) => b.items
    ? `<li><button data-i="${i}"><img src="${IT(r[1])}" alt=""><b>${r[0]}</b><span>${r[2]}</span></button></li>`
    : `<li><button data-i="${i}" class="${r[3] ? 'no' : ''}"><b>${r[0]}</b><span>${r[1]}</span></button></li>`).join('');
  $('#prev').disabled = page <= 0; $('#next').disabled = page >= pages - 1;
  leaf.classList.remove('flip'); void leaf.offsetWidth; leaf.classList.add('flip');
  $('#desc').textContent = '';
  $$('#rows button').forEach((btn, i) => {
    const r = list[page * per + i];
    btn.onmouseenter = btn.onfocus = () => $('#desc').textContent = b.items ? r[3] : r[2] + (r[3] ? ' — 내공이 모자라다' : '');
    btn.onclick = () => { if (r[3] === 1) return; pick(r[0], !!b.items); };
  });
}
$('#prev').onclick = () => { page--; drawLeaf(); };
$('#next').onclick = () => { page++; drawLeaf(); };

function banner(html) { $('#bannerText').innerHTML = html; const b = $('#banner'); b.classList.add('on'); }
function unbanner() { $('#banner').classList.remove('on'); }
function pick(name, item) {
  if (busy) return;
  $('#book').hidden = true;
  const who = ORDER[turn];
  if (item) return decided(who, name, null);
  $('#stage').classList.add('aim');
  banner(`<em>${name}</em> — 누구를 노릴까`);
  $$('.fig.foe').forEach(f => f.onclick = () => { $('#stage').classList.remove('aim'); $$('.fig.foe').forEach(x => x.onclick = null); decided(who, name, f.dataset.id); });
}
const plan = [];
function decided(who, name, tgt) {
  plan.push({ who, name, tgt }); unbanner();
  $(`.card[data-id="${who}"]`).classList.add('done');
  if (turn < 1) return setTurn(turn + 1); // 시안: 두 사람만 고르고 나머지는 맡긴다
  plan.push({ who: 'hg', name: '나한권', tgt: 'boss' }, { who: 'hj', name: '숨 고르기', tgt: null });
  execute();
}
async function execute() {
  busy = true; $$('.card').forEach(c => c.classList.remove('turn')); $$('.fig.pc').forEach(f => f.classList.remove('turn'));
  for (const p of plan) {
    banner(`${NAMES[p.who]} — <em>${p.name}</em>`);
    const f = $(`.fig.pc[data-id="${p.who}"]`);
    if (p.tgt) {
      const t = $(`.fig.foe[data-id="${p.tgt}"]`), fr = f.getBoundingClientRect(), tr = t.getBoundingClientRect();
      f.style.setProperty('--dx', `calc(-50% - ${fr.left - tr.right + 40}px)`); f.classList.add('dash');
      await sleep(330); strikeFx(tr); t.classList.remove('hurt'); void t.offsetWidth; t.classList.add('hurt');
      const word = p.name === '매화분광' ? '여러 군데가 베였다' : p.tgt === 'boss' ? '휘청한다' : '나가떨어졌다';
      { const sr = $('#stage').getBoundingClientRect(), pop = document.createElement('span'); pop.className = 'pop on'; pop.textContent = word; $('#fx').appendChild(pop);
        const w = pop.getBoundingClientRect().width, cx = Math.max(w / 2 + 16, Math.min(sr.width - w / 2 - 16, tr.left + tr.width / 2 - sr.left));
        pop.style.left = cx + 'px'; pop.style.top = (tr.top - sr.top + tr.height * .1) + 'px'; setTimeout(() => pop.remove(), 1400); }
      await sleep(380); f.classList.remove('dash'); await sleep(700);
    } else { await sleep(900); }
  }
  banner('곽패 — <em>파산부</em>'); const boss = $('.fig.foe.boss'); boss.style.setProperty('--dx', '30%'); boss.classList.add('dash');
  await sleep(330); $('.card[data-id="sh"]').classList.add('hit'); $('.card[data-id="sh"] .st').textContent = '피를 흘린다'; $('.card[data-id="sh"] .st').classList.add('bad');
  await sleep(400); boss.classList.remove('dash'); await sleep(900);
  unbanner(); plan.length = 0; $$('.card').forEach(c => c.classList.remove('done', 'hit')); busy = false; setTurn(0);
}
function strikeFx(tr) {
  const fx = $('#fx'), sr = $('#stage').getBoundingClientRect(), cx = tr.left + tr.width / 2 - sr.left, cy = tr.top + tr.height * .4 - sr.top;
  for (let i = 0; i < 3; i++) { const s = document.createElement('i'); s.className = 'slash'; s.style.left = (cx - 170) + 'px'; s.style.top = (cy - 60 + i * 50) + 'px'; s.style.setProperty('--r', `${-18 + i * 16}deg`); s.style.animationDelay = i * 70 + 'ms'; fx.appendChild(s); setTimeout(() => s.remove(), 700); }
  for (let i = 0; i < 14; i++) { const p = document.createElement('i'); p.className = 'petal'; p.style.left = cx + 'px'; p.style.top = cy + 'px'; p.style.setProperty('--px', `${(Math.random() - .5) * 320}px`); p.style.setProperty('--py', `${(Math.random() - .3) * 260}px`); fx.appendChild(p); setTimeout(() => p.remove(), 1200); }
}

// ---------- 상황 장면(?sc=): 나만 서책에서 고른다. 동료는 카드에 적힌 방침대로 알아서 움직인다 ----------
const C = window.CAST && CAST.cur;
if (C) {
  document.body.classList.add('sc');
  const M = {}, POL = ['나를 지킨다', '몰아친다', '물러선다'];
  const side = id => C.foe.some(m => m.id === id) || C.beats.some(b => b.foe && b.foe.id === id) ? 'foe' : 'ally';
  BOOKS.me[2].rows.unshift(['물러선다', '유 · 내공 소모 적음', '등을 보이지 않고 거리를 벌린다']);
  function slots(sd, list) {
    const named = list.filter(m => !m.mob && m.id !== 'me'), mob = list.find(m => m.mob), out = {};
    if (sd === 'ally') {
      out.me = { x: 61, y: 84, h: 46 };
      [{ x: 71.5, y: 80, h: 42 }, { x: 81.5, y: 82, h: 42 }].forEach((s, i) => named[i] && (out[named[i].id] = s));
      if (mob) out[mob.id] = { x: named.length > 1 ? 91 : 84, y: 75, h: 34 };
    } else {
      const F = named.length === 1 ? (mob ? [{ x: 18, y: 86, h: 52 }] : [{ x: 24, y: 90, h: 58 }]) : named.length === 2 ? [{ x: 11, y: 83, h: 46 }, { x: 33, y: 86, h: 48 }] : [{ x: 9, y: 80, h: 40 }, { x: 38, y: 82, h: 42 }, { x: 23.5, y: 90, h: 54 }];
      named.forEach((m, i) => out[m.id] = F[i]);
      if (mob) out[mob.id] = named.length === 1 ? { x: 38, y: 78, h: 38 } : { x: 23, y: 72, h: 32 };
    }
    return out;
  }
  const figHTML = (m, sd, s) => `<figure class="fig ${sd === 'foe' ? 'foe' : 'pc'}${m.mob ? ' mob' : ''}" data-id="${m.id}" style="--x:${s.x}%;--y:${s.y}%;--h:${s.h}vh">${m.mob ? m.mob.map((n, i) => `<img src="${CAST.img(n)}" alt="" style="--i:${i}">`).join('') : `<img src="${CAST.img(m.img)}" alt="${m.n}">`}<span class="pop"></span></figure>`;
  const cardHTML = m => `<article class="card${m.mob ? ' troop' : ''}" data-id="${m.id}"><div class="bust" style="--img:url(${CAST.img(m.mob ? m.mob[1] : m.img)});--bx:50%;--bs:${m.mob ? 260 : 300}%"></div><h3>${m.n}</h3><p class="st">${m.mob ? '두텁다' : '멀쩡하다'}</p>${m.id === 'me' ? '<p class="qi">내공 넉넉</p>' : `<button class="pol" title="방침 바꾸기">${m.mob ? '방진을 지킨다' : POL[0]}</button>`}</article>`;
  function place(sd, list) {
    const s = slots(sd, list), fx = $('#fx');
    list.forEach(m => {
      M[m.id] = m; let f = $(`.fig[data-id="${m.id}"]`);
      if (!f) { fx.insertAdjacentHTML('beforebegin', figHTML(m, sd, s[m.id])); f = $(`.fig[data-id="${m.id}"]`); f.style.zIndex = Math.round(s[m.id].y); }
      else { f.style.setProperty('--x', s[m.id].x + '%'); f.style.setProperty('--y', s[m.id].y + '%'); f.style.setProperty('--h', s[m.id].h + 'vh'); }
      if (sd === 'ally' && !$(`.card[data-id="${m.id}"]`)) {
        $('#party').insertAdjacentHTML(m.id === 'me' ? 'afterbegin' : 'beforeend', cardHTML(m));
        const pb = $(`.card[data-id="${m.id}"] .pol`); if (pb) pb.onclick = () => { if (m.mob) return; pb.textContent = POL[(POL.indexOf(pb.textContent) + 1) % 3]; pb.classList.add('flip'); setTimeout(() => pb.classList.toggle('flip', false), 300); };
      }
    });
  }
  $$('.fig').forEach(f => f.parentNode.removeChild(f)); $('#party').innerHTML = '';
  $('.bg').style.backgroundImage = `url(${CAST.bg(C.bg)})`;
  place('ally', C.ally); place('foe', C.foe);
  ORDER.length = 0; ORDER.push('me'); NAMES.me = '연호';
  let bi = 0;
  const mine = b => b.who === 'me' && ['hit', 'fall', 'flee'].includes(b.k);
  const card = id => $(`.card[data-id="${id}"]`), fg = id => $(`.fig[data-id="${id}"]`);
  const nmOf = id => M[id] ? M[id].n : '';
  function popAt(el, word) {
    const sr = $('#stage').getBoundingClientRect(), tr = el.getBoundingClientRect(), pop = document.createElement('span'); pop.className = 'pop on'; pop.textContent = word; $('#fx').appendChild(pop);
    const w = pop.getBoundingClientRect().width, cx = Math.max(w / 2 + 16, Math.min(sr.width - w / 2 - 16, tr.left + tr.width / 2 - sr.left));
    pop.style.left = cx + 'px'; pop.style.top = (tr.top - sr.top + tr.height * .1) + 'px'; setTimeout(() => pop.parentNode && pop.parentNode.removeChild(pop), 1500);
  }
  async function dash(a, t, word, b, art) {
    const f = fg(a), tg = fg(t), fr = f.getBoundingClientRect(), tr = tg.getBoundingClientRect();
    const dx = side(a) === 'foe' ? `calc(-50% + ${tr.left - fr.right + 40}px)` : `calc(-50% - ${fr.left - tr.right + 40}px)`;
    f.style.setProperty('--dx', dx); f.classList.add('dash'); await sleep(330);
    strikeFx(tr); tg.classList.toggle('hurt', false); void tg.offsetWidth; tg.classList.add('hurt'); if (word) popAt(tg, word);
    if (b && window.FX) { const k = FX.kindOf(b, art); const p = FX.beat(b, tg, art); if (k === 'split' || k === 'hole') { await p; if (k === 'split' && !(M[t] && M[t].mob)) tg.classList.add('down'); } }
    await sleep(380); f.classList.toggle('dash', false); await sleep(500);
  }
  function hurtCard(id, txt) { const c = card(id); if (!c) return; c.classList.toggle('hit', false); void c.offsetWidth; c.classList.add('hit'); const st = c.querySelector('.st'); st.textContent = txt; st.classList.add('bad'); }
  async function ev(b) {
    if (b.k === 'join' || b.k === 'cut') {
      const m = b.ally || b.foe, sd = b.k === 'join' ? 'ally' : 'foe', list = sd === 'ally' ? C.ally : C.foe; if (!list.includes(m)) list.push(m);
      place(sd, list); fg(m.id).classList.add('enter', sd === 'ally' ? 'from-r' : 'from-l'); if (card(m.id)) card(m.id).classList.add('enter');
      banner(b.s); await sleep(2200); return;
    }
    if (b.k === 'swap') { fg(b.who).classList.add('pair'); fg(b.to).classList.add('pair'); banner(b.s); await sleep(2300); $$('.fig.pair').forEach(f => f.classList.toggle('pair', false)); return; }
    if (b.k === 'grow') { card('me').classList.add('grow'); banner(`<em>간파</em> — ${b.s}`); await sleep(2600); return; }
    if (b.k === 'flee') { fg(b.who).classList.add('leave'); banner(b.s); await sleep(1900); return; }
    if (b.k === 'war') {
      if (b.to) { fg(b.who).classList.add('pair'); fg(b.to).classList.add('pair'); }
      else if (b.who) { $$('.fig.pair').forEach(f => f.classList.toggle('pair', false)); fg('f2').classList.add('leave'); }
      banner(b.s); await sleep(2500); return;
    }
    // 동료·상대의 수: 동료는 카드에 적힌 방침대로 움직인 것으로 보여 준다
    const pol = side(b.who) === 'ally' && card(b.who) && card(b.who).querySelector('.pol');
    banner(`${nmOf(b.who)}${pol ? ` · 방침대로` : ''}${b.art ? ` — <em>${b.art}</em>` : ''}`);
    await dash(b.who, b.to, b.fx === 'hole' ? '꿰뚫렸다' : b.k === 'hit' ? '휘청한다' : b.k === 'maim' ? '팔이 꺾였다' : '맞았다', b);
    if (side(b.to) === 'ally') hurtCard(b.to, b.k === 'maim' ? '왼팔을 못 쓴다' : '피를 흘린다');
    banner(b.s); await sleep(1900);
  }
  async function flow() {
    busy = true; $('#book').hidden = true;
    while (bi < C.beats.length && !mine(C.beats[bi])) { await ev(C.beats[bi]); bi++; }
    if (bi >= C.beats.length) { banner('판이 끝났다. 처음부터 다시 본다'); await sleep(2200); location.reload(); return; }
    busy = false; unbanner(); const b = C.beats[bi]; setTurn(0); card('me').classList.add('turn');
    const tab = b.k === 'flee' ? 2 : b.art === '진천뢰' ? 3 : 0, row = b.k === 'flee' ? 0 : b.art === '진천뢰' ? 3 : b.k === 'fall' ? 2 : 1;
    const nx = ['wait:700']; if (tab) nx.push(`click:#spine button >> nth=${tab}`, 'wait:700');
    nx.push(`hover:#rows li:nth-child(${row ? 1 : 2}) button`, 'wait:600', `hover:#rows li:nth-child(${row + 1}) button`, 'wait:800', `click:#rows li:nth-child(${row + 1}) button`);
    if (b.k !== 'flee') nx.push('wait:900', `click:.fig[data-id=${b.to}]`);
    window.NEXT = nx;
  }
  // 내 수: 고른 뒤(공격이면 상대까지) 바로 펼친다
  const _pick = pick;
  pick = (name, item) => {
    if (busy) return; const b = C.beats[bi];
    if (b.k === 'flee') { $('#book').hidden = true; return mineGo(name, null); }
    $('#book').hidden = true; $('#stage').classList.add('aim'); banner(`<em>${name}</em> — 누구를 노릴까`);
    $$('.fig.foe').forEach(f => f.onclick = () => { $('#stage').classList.toggle('aim', false); $$('.fig.foe').forEach(x => x.onclick = null); mineGo(name, f.dataset.id); });
  };
  async function mineGo(name, tgt) {
    busy = true; const b = C.beats[bi]; card('me').classList.toggle('turn', false); $$('.fig.pc').forEach(f => f.classList.toggle('turn', false));
    banner(`연호 — <em>${name}</em>`);
    if (tgt) { await dash('me', tgt, M[tgt] && M[tgt].mob ? '무리가 얇아졌다' : b.fx === 'split' ? '갈라졌다' : b.k === 'fall' ? '쓰러졌다' : '휘청한다', b, name); if (b.k === 'fall') fg(tgt).classList.add('down'); }
    else { fg('me').classList.add('leave-r'); await sleep(900); fg('me').classList.toggle('leave-r', false); }
    banner(b.art ? b.s.split(b.art).join(name) : b.s); await sleep(2000);
    bi++; flow();
  }
  // 서책이 펼쳐진 동안 동료 카드는 오른쪽에 좁게 접혀 방침 표만 남긴다(서책에 가려지지 않게)
  new MutationObserver(() => $('.party').classList.toggle('booking', !$('#book').hidden && innerWidth > 760)).observe($('#book'), { attributes: true, attributeFilter: ['hidden'] });
  banner(C.line); busy = true; setTimeout(flow, 1800);
} else setTurn(0);
if (Q.get('state') === 'items') setTimeout(() => $$('#spine button')[3].click(), 300);
if (Q.get('state') === 'hover') setTimeout(() => $$('#rows button')[0].dispatchEvent(new Event('mouseenter')), 300);
})();
