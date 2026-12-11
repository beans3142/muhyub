// 시안 1 · 일합 — 움직이는 시안(판정 없음). 패 → 부채꼴 → 상대 → 명중 연출 → 반격 → 다시 패.
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const Q = new URLSearchParams(location.search);
const scene = $('#scene'), call = $('#call');
const BEATS = { 快: '剛', 剛: '幻', 幻: '柔', 柔: '快' };   // 앞이 뒤를 이긴다
const KO = { 快: '쾌', 剛: '강', 幻: '환', 柔: '유' };
const CLS = { 快: 's-q', 剛: 's-g', 幻: 's-h', 柔: 's-y' };
const FORMS = {
  atk: [
    { n: '매화분광', my: '幻', dt: '환의 묘리 · 꽃잎처럼 여러 갈래 · 내공 소모 큼' },
    { n: '매화직도', my: '快', dt: '쾌의 묘리 · 곧게 한 번에 · 내공 소모 적음' },
    { n: '매화관일', my: '柔', dt: '유의 묘리 · 받아 흘리며 찌름 · 내공 소모 보통' },
    { n: '매화횡소', my: '快', dt: '쾌의 묘리 · 둘을 함께 쓸어 냄 · 내공 소모 보통' },
    { n: '매화단천', my: '幻', dt: '환의 묘리 · 허초 끝에 실초 · 내공 소모 보통' },
    { n: '매화천망', my: '剛', dt: '절초 · 내공이 모자라다', no: 1 },
  ],
  def: [
    { n: '검을 세워 막는다', my: '剛', dt: '정면으로 받는다 · 팔이 저릴 수 있다' },
    { n: '매화관일로 흘린다', my: '柔', dt: '받아 흘리며 빈틈을 본다 · 내공 소모 보통' },
    { n: '동료를 감싼다', my: '剛', dt: '곁의 동료 앞을 막아선다 · 내가 대신 맞는다' },
  ],
  eva: [
    { n: '암향비연', my: '柔', dt: '몸을 띄워 다음 수를 피한다 · 내공 소모 적음' },
    { n: '옆으로 비킨다', my: '快', dt: '반 걸음 비켜 흘려보낸다 · 내공이 들지 않는다' },
    { n: '물러선다', my: '柔', dt: '거리를 벌린다 · 길이 열려 있으면 빠져나간다', flee: 1 },
  ],
  bag: [
    { n: '금창약', my: '柔', dt: '상처를 싸맨다 · 넉넉히 있다' },
    { n: '해독단', my: '柔', dt: '독을 몰아낸다 · 하나 남았다' },
    { n: '진천뢰', my: '剛', dt: '터뜨려 여럿을 흩는다 · 마지막' },
  ],
};
const ST = { me: 1, sh: 1, hs: 1, bs: 1 };
const WORD = v => v > .85 ? '멀쩡하다' : v > .6 ? '숨이 조금 거칠다' : v > .35 ? '피를 흘린다' : v > .15 ? '비틀거린다' : '쓰러지기 직전';
let busy = false, picked = null, fanAsk = '', marked = null;
// 상대를 눌러 노릴 대상을 먼저 정한다. 정해 두면 공격 초식을 고르는 즉시 그 상대를 친다.
const nameOf = id => { const p = document.querySelector(`.plate[data-id="${id}"] b`); return p ? p.textContent : ''; };
function mark(id) {
  marked = marked === id ? null : id;
  document.querySelectorAll('.fig.foe').forEach(f => f.classList.toggle('marked', f.dataset.id === marked));
  document.querySelectorAll('.plates-foe .plate').forEach(p => p.classList.toggle('marked', p.dataset.id === marked));
  if (!busy && !fanAsk) say(marked ? `<em>${nameOf(marked)}</em>을 노린다 · 공격을 고르면 바로 친다` : '노릴 상대를 누르거나 할 일을 고른다');
  else if (fanAsk && marked) { fanAsk = `<em>${nameOf(marked)}</em>에게 어느 초식을 쓸까`; say(fanAsk); }
}
document.addEventListener('click', e => {
  if (busy || document.querySelector('.scene.aiming')) return;
  const el = e.target.closest('.fig.foe, .plates-foe .plate'); if (el) mark(el.dataset.id);
});

function say(html) { call.classList.add('swap'); setTimeout(() => { call.innerHTML = html; call.classList.remove('swap'); }, 180); }
const fig = id => $(`.fig[data-id="${id}"]`), plate = id => $(`.plate[data-id="${id}"]`);
function setHp(id, v) {
  ST[id] = Math.max(.05, v); const p = plate(id); if (!p) return;
  const i = p.querySelector('.ln i'); i.style.setProperty('--v', ST[id]); i.classList.toggle('low', ST[id] <= .35);
  const st = p.querySelector('.st'); st.textContent = WORD(ST[id]); st.classList.toggle('bad', ST[id] <= .6);
}
function setSeal(id, my) { const s = plate(id).querySelector('.seal'); s.textContent = my; s.className = 'seal ' + CLS[my]; }
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function flash(kind) { const f = $('#flash'); f.className = 'flash'; void f.offsetWidth; f.classList.add(kind); }
function stamp(id, my) { const r = fig(id).getBoundingClientRect(), s = document.createElement('div'); s.className = 'stamp ' + CLS[my]; s.textContent = my; s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height * .3) + 'px'; scene.appendChild(s); setTimeout(() => s.remove(), 1300); }
async function splash(t) { $('#splashText').textContent = t; replay($('#splash'), 'on'); await sleep(900); }

// ---------- 패 ----------
$$('.tab').forEach(b => b.addEventListener('click', () => openFan(b.dataset.k, b)));
$('#cancel').addEventListener('click', closeAll);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

function burst(btn) {
  const r = btn.getBoundingClientRect(), box = $('#shards'); box.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const s = document.createElement('i'); s.className = 'shard';
    s.style.left = (r.left + i * (r.width / 6)) + 'px'; s.style.top = r.top + 'px';
    s.style.setProperty('--tx', `${-120 - (5 - i) * 34}px`); s.style.setProperty('--ty', `${-90 - Math.abs(i - 2.5) * 18}px`); s.style.setProperty('--r', `${(i - 2.5) * 16}deg`);
    box.appendChild(s);
  }
  setTimeout(() => box.innerHTML = '', 450);
}
function openFan(k, btn) {
  if (busy) return;
  burst(btn); $('#tablets').classList.add('gone');
  const fan = $('#fan'); fan.innerHTML = ''; fan.hidden = false; fan.classList.remove('open', 'pick');
  const list = FORMS[k], mobile = innerWidth <= 760, n = list.length;
  // 아래 축을 중심으로 부채처럼 편다. 패 수가 적으면 간격을 좁힌다.
  const step = mobile ? 9 : 10, R = mobile ? 430 : 700;
  fan.style.setProperty('--cx', mobile ? '50%' : '65.5%');
  list.forEach((f, i) => {
    const b = document.createElement('button'); b.className = 'form' + (f.no ? ' no' : '');
    b.innerHTML = `<span class="sl ${CLS[f.my]}">${f.my}</span><b>${f.n}</b>`;
    b.setAttribute('aria-label', `${f.n} · ${f.dt}`);
    const a = (i - (n - 1) / 2) * step;
    b.style.setProperty('--a', a + 'deg'); b.style.setProperty('--a0', (a * .2) + 'deg'); b.style.setProperty('--R', R + 'px');
    b.style.setProperty('--dl', `${60 + Math.abs(i - (n - 1) / 2) * 50}ms`);
    b.addEventListener('mouseenter', () => hint(f)); b.addEventListener('focus', () => hint(f));
    b.addEventListener('mouseleave', () => hint(null));
    b.addEventListener('click', () => { if (f.no) { say('내공이 모자라 절초를 펼칠 수 없다'); replay(b, 'nope'); return; } choose(f, b, k); });
    fan.appendChild(b);
  });
  scene.classList.add('fanning');
  requestAnimationFrame(() => requestAnimationFrame(() => fan.classList.add('open')));
  $('#cancel').hidden = false;
  fanAsk = k === 'atk' ? (marked ? `<em>${nameOf(marked)}</em>에게 어느 초식을 쓸까` : '어느 초식으로 칠까') : k === 'def' ? '어떻게 받아 낼까' : k === 'eva' ? '어디로 몸을 뺄까' : '품속에서 무엇을 꺼낼까'; say(fanAsk);
}
// 초식을 가리키면 상성이 맞는 상대가 붉게 깜박인다
function hint(f) {
  if (fanAsk) say(f ? `<em>${f.n}</em> — ${f.dt}` : fanAsk);
  for (const el of $$('.plates-foe .plate')) {
    const id = el.dataset.id, sl = el.querySelector('.seal'); if (!sl) continue; const my = sl.textContent;
    fig(id).classList.toggle('weak', !!f && BEATS[f.my] === my);
    plate(id).classList.toggle('on', !!f && BEATS[f.my] === my);
  }
}
function closeAll() {
  if (busy) return; fanAsk = '';
  const fan = $('#fan'); fan.classList.remove('open'); setTimeout(() => { fan.hidden = true; fan.innerHTML = ''; }, 300);
  $('#tablets').classList.remove('gone'); $('#cancel').hidden = true; scene.classList.remove('aiming', 'fanning'); hint(null);
  $$('.fig.foe').forEach(f => f.onclick = null);
  say(window.CAST && CAST.cur ? CAST.cur.line : '혈영쌍살이 길을 막았다');
}
function choose(f, btn, k) {
  fanAsk = ''; picked = f; hint(null); scene.classList.remove('fanning');
  const fan = $('#fan'); btn.classList.add('chosen'); fan.classList.add('pick');
  setTimeout(() => { fan.hidden = true; fan.innerHTML = ''; }, 460);
  if (f.flee && !(window.CAST && CAST.cur)) { say('물러설 틈이 없다. 쌍살이 앞뒤를 막고 있다'); busy = false; setTimeout(closeAll, 900); return; }
  if (k !== 'atk') return run(f, null);
  if (marked) return weigh(f, marked);
  scene.classList.add('aiming');
  say(`<em>「${f.n}」</em> 누구를 노릴까`);
  $$('.fig.foe').forEach(el => el.onclick = () => { scene.classList.remove('aiming'); $$('.fig.foe').forEach(x => x.onclick = null); weigh(f, el.dataset.id); });
}

// ---------- 무게: 속공·보통·강공 (시안 4의 누르는 길이를 버튼 셋으로) ----------
const WT = [
  { k: '속공', sub: '얕다 · 내 차례가 빨리 돌아온다', p: .24, cls: 'light' },
  { k: '보통', sub: '고르다', p: .5, cls: '' },
  { k: '강공', sub: '깊다 · 막기를 깬다 · 늦게 다시 움직인다', p: .82, cls: 'heavy' },
];
let weight = WT[1];
function weigh(f, tgt) {
  const box = $('#weights'); box.innerHTML = ''; box.hidden = false; busy = true; $('#cancel').hidden = true;
  say(`<em>「${f.n}」</em> → <em>${nameOf(tgt)}</em> · 얼마나 실을까`);
  WT.forEach((w, i) => {
    const b = document.createElement('button'); b.className = 'wt ' + w.cls; b.style.setProperty('--i', i);
    b.innerHTML = `<b>${w.k}</b><small>${w.sub}</small>`;
    b.onmouseenter = () => window.orderPeek && orderPeek(w.p); b.onmouseleave = () => window.orderPeek && orderPeek(null);
    b.onclick = () => { weight = w; box.classList.add('done'); window.orderPeek && orderPeek(null); setTimeout(() => { box.hidden = true; box.classList.toggle('done', false); }, 300); busy = false; run(f, tgt); };
    box.appendChild(b);
  });
  requestAnimationFrame(() => box.classList.add('open'));
}
// ---------- 한 합 연출 ----------
async function run(f, tgt) {
  if (window.CAST && CAST.cur) return scRun(f, tgt);
  busy = true; $('#cancel').hidden = true;
  const me = fig('me');
  if (!tgt) { // 신법·품속
    say(`연호 — <em>「${f.n}」</em>`); replay(me, 'lunge'); await splash(f.n);
    if (f.n === '금창약') setHp('me', ST.me + .2);
    setSeal('me', f.my); await sleep(500);
  } else {
    const my = plate(tgt).querySelector('.seal').textContent, good = BEATS[f.my] === my;
    say(`연호 — <em>「${f.n}」</em>`); setSeal('me', f.my);
    replay(me, 'lunge'); await sleep(260); flash('white');
    await splash(f.n);
    replay(fig(tgt), 'hit'); stamp(tgt, f.my);
    setHp(tgt, ST[tgt] - (good ? .34 : .16));
    await sleep(700);
    say(good ? `${KO[f.my]}의 묘리가 ${KO[my]}를 꺾었다 — ${tgt === 'hs' ? '흑살' : '백살'}의 자세가 흩어진다` : `${tgt === 'hs' ? '흑살' : '백살'}이 받아 냈지만 옷자락이 갈라졌다`);
    await sleep(1200);
  }
  // 상대의 반격
  const foe = ST.hs > .1 ? 'hs' : 'bs', nm = foe === 'hs' ? '흑살' : '백살';
  say(`${nm} — <em>「혈영난무」</em>`); setSeal(foe, '快');
  replay(fig(foe), 'lunge'); await sleep(300); flash('red'); replay(me, 'hit');
  setHp('me', ST.me - .18); await sleep(1000);
  // 동료가 같은 상대를 친다: 합격
  say('설향 — <em>「매화낙화」</em> · 합격'); replay(fig('sh'), 'lunge'); await sleep(300);
  replay(fig(foe), 'hit'); stamp(foe, '幻'); setHp(foe, ST[foe] - .12); await sleep(1100);
  if (ST.hs < .2 && ST.bs < .2) { say('쌍살이 물러선다. 판을 처음부터 다시 본다'); await sleep(1600); for (const id in ST) setHp(id, 1); }
  setSeal('bs', '柔'); setSeal('hs', ST.hs > .5 ? '快' : '剛');
  busy = false; $('#tablets').classList.remove('gone'); say('다음 수를 고른다');
}

// ---------- 상황 장면(?sc=): 한쪽은 대표 셋까지 + 무리 하나 ----------
const C = window.CAST && CAST.cur;
let beatI = 0;
const MEM = {};
const MOBW = v => v > .7 ? '두텁다' : v > .45 ? '얇아졌다' : v > .2 ? '흩어진다' : '무너졌다';
const isPlayer = b => b.who === 'me' && ['hit', 'fall', 'flee'].includes(b.k);
function figHTML(m, side, s) {
  const imgs = m.mob ? m.mob.map((n, i) => `<img src="${CAST.img(n)}" alt="" style="--i:${i}">`).join('') : `<img src="${CAST.img(m.img)}" alt="${m.n}">`;
  return `<figure class="fig ${side}${m.mob ? ' mob' : ''}${m.id === 'me' ? ' me' : ''}" data-id="${m.id}" style="--h:${s.h}vh;--x:${s.x}%;--y:${s.y}%;--d:${4 + Math.random()}s;z-index:${Math.round(s.y)}">${imgs}</figure>`;
}
function plateHTML(m, side, s, seal) {
  const me = m.id === 'me';
  return `<div class="plate${me ? ' me' : ''}" data-id="${m.id}"${side === 'foe' ? ` style="--px:${s.x}%"` : ''}><div class="nm"><b>${m.n}</b><i class="seal ${CLS[seal]}">${seal}</i></div><span class="rk">${m.rk} · <span class="st">${m.mob ? '두텁다' : '멀쩡하다'}</span></span>${me ? '<span class="qi">내공 넉넉</span>' : side === 'ally' ? `<button class="pol" title="방침 바꾸기">${m.mob ? '방진을 지킨다' : '나를 지킨다'}</button>` : ''}<span class="ln"><i style="--v:1"></i></span></div>`;
}
function slots(side, list) {
  // 앞줄은 이름 있는 대표, 무리는 뒤쪽 가운데로 물려 두 무리가 멀리서 맞닿게 한다.
  const named = list.filter(m => !m.mob && m.id !== 'me'), mob = list.find(m => m.mob), out = {};
  if (side === 'ally') {
    out.me = { h: 112, x: 12, y: 118 };
    const A = named.length === 1 ? [{ h: 64, x: 31, y: 79 }] : [{ h: 60, x: 29, y: 80 }, { h: 52, x: 41, y: 74 }];
    named.forEach((m, i) => out[m.id] = A[i]);
    if (mob) out[mob.id] = { h: 34, x: named.length ? 43 : 32, y: 66 };
  } else {
    // 우리 편과 같은 결: 앞사람이 오른쪽 앞에 크게, 뒷사람일수록 가운데 안쪽으로 물러나 작아진다. 무리는 맨 끝사람 뒤.
    const F = named.length === 1 ? (mob ? [{ h: 64, x: 76, y: 86 }] : [{ h: 70, x: 72, y: 86 }])
      : named.length === 2 ? [{ h: 62, x: 81, y: 86 }, { h: 54, x: 65, y: 80 }]
      : [{ h: 60, x: 83, y: 86 }, { h: 54, x: 69, y: 80 }, { h: 48, x: 58, y: 75 }];
    named.forEach((m, i) => out[m.id] = F[i]);
    if (mob) { const last = F[named.length - 1]; out[mob.id] = { h: 36, x: last.x - 9, y: last.y - 12 }; }
  }
  return out;
}
// 상대 이름판은 머리 위에 두되, 겹치면 좌우로 벌린다.
function spreadFoePlates() {
  const ps = $$('.plates-foe .plate').map(p => ({ p, x: parseFloat(fig(p.dataset.id).style.getPropertyValue('--x')) })).sort((a, b) => a.x - b.x);
  const gap = 15.5;
  for (let i = 1; i < ps.length; i++) if (ps[i].x - ps[i - 1].x < gap) ps[i].x = ps[i - 1].x + gap;
  const over = ps.length ? ps[ps.length - 1].x - 91 : 0;
  if (over > 0) ps.forEach(o => o.x -= over);
  ps.forEach(o => o.p.style.setProperty('--px', o.x + '%'));
}
const SEALS = ['快', '柔', '剛', '幻'];
function build() {
  $$('.fig').forEach(f => f.parentNode.removeChild(f)); $('#platesFoe').innerHTML = ''; $('#platesAlly').innerHTML = '';
  for (const id in ST) delete ST[id];
  const sc = $('.scene'), bg = $('.bg'); bg.style.backgroundImage = `url(${CAST.bg(C.bg)})`;
  layout('ally', C.ally); layout('foe', C.foe);
  if (C === CAST.S.war) { const fr = document.createElement('div'); fr.className = 'front'; fr.innerHTML = '<span>무림맹</span><i id="frontMark"></i><span>혈교</span>'; document.body.appendChild(fr); }
}
function layout(side, list) {
  const sl = slots(side, list), wrapFig = $('.scene'), flash = $('#flash');
  list.forEach((m, i) => {
    MEM[m.id] = { m, side };
    if (!$(`.fig[data-id="${m.id}"]`)) flash.insertAdjacentHTML('beforebegin', figHTML(m, side, sl[m.id]));
    else { const f = fig(m.id); f.style.setProperty('--h', sl[m.id].h + 'vh'); f.style.setProperty('--x', sl[m.id].x + '%'); f.style.setProperty('--y', sl[m.id].y + '%'); }
    if (!plate(m.id)) {
      const html = plateHTML(m, side, sl[m.id], m.id === 'me' ? '剛' : SEALS[i % 4]);
      if (side === 'foe') $('#platesFoe').insertAdjacentHTML('beforeend', html);
      else $('#platesAlly').insertAdjacentHTML(m.id === 'me' ? 'afterbegin' : 'beforeend', html);
    } else if (side === 'foe') plate(m.id).style.setProperty('--px', sl[m.id].x + '%');
    if (ST[m.id] == null) ST[m.id] = 1;
  });
  if (side === 'foe') spreadFoePlates();
  $('#platesAlly').classList.toggle('many', $$('.plates-ally .plate').length > 2);
}
function hp(id, d) { setHp(id, ST[id] - d); if (MEM[id] && MEM[id].m.mob) plate(id).querySelector('.st').textContent = MOBW(ST[id]); }
const nm = id => MEM[id] ? MEM[id].m.n : '';
async function ev(b) {
  if (b.who && OP[b.who] != null && ['hit', 'hurt', 'maim', 'swap'].includes(b.k)) await orderBring(b.who);
  if (b.k === 'join' || b.k === 'cut') {
    const side = b.k === 'join' ? 'ally' : 'foe', m = b.ally || b.foe, list = side === 'ally' ? C.ally : C.foe;
    if (!list.includes(m)) list.push(m);
    layout(side, list); OP[m.id] = .3; orderBuild(); const f = fig(m.id); f.classList.add('enter', side === 'ally' ? 'from-l' : 'from-r'); plate(m.id).classList.add('enter');
    say(b.s); await sleep(2000); return;
  }
  if (b.k === 'swap') { fig(b.who).classList.add('pair'); fig(b.to).classList.add('pair'); say(b.s); await sleep(2200); $$('.fig.pair').forEach(f => f.classList.toggle('pair', false)); return; }
  if (b.k === 'grow') { plate('me').classList.add('grow'); say(`<em>간파</em> — ${b.s}`); await sleep(2600); return; }
  if (b.k === 'flee') { fig(b.who).classList.add('leave'); plate(b.who).classList.add('gone'); say(b.s); await sleep(1800); return; }
  if (b.k === 'war') {
    if (b.to) { fig(b.who).classList.add('pair'); fig(b.to).classList.add('pair'); }
    else if (b.who) { $$('.fig.pair').forEach(f => f.classList.toggle('pair', false)); fig('f2').classList.add('leave'); plate('f2').classList.add('gone'); }
    const mk = $('#frontMark'); if (mk && b.who && !b.to) mk.parentNode.style.setProperty('--fm', '68%');
    say(b.s); await sleep(2400); return;
  }
  const a = fig(b.who), t = fig(b.to);
  const pol = MEM[b.who] && MEM[b.who].side === 'ally' && plate(b.who) && plate(b.who).querySelector('.pol');
  say(`${nm(b.who)}${pol ? ` · 방침대로(${pol.textContent})` : ''}${b.art ? ` — <em>「${b.art}」</em>` : ''}`); replay(a, 'lunge'); await sleep(320);
  flash(b.k === 'hit' ? 'white' : 'red'); replay(t, 'hit'); if (b.k === 'hit') stamp(b.to, '幻'); window.FX && FX.beat(b, t);
  hp(b.to, b.k === 'maim' ? .34 : .2);
  if (b.k === 'maim') { const st = plate(b.to).querySelector('.st'); st.textContent = '왼팔을 못 쓴다'; st.classList.add('bad'); }
  await sleep(800); say(b.s); orderAfter(b.who, .45 + Math.random() * .3); await sleep(1700);
}
async function scRun(f, tgt) {
  busy = true; $('#cancel').hidden = true;
  const b = C.beats[beatI], me = fig('me');
  const w = b.k === 'flee' ? null : weight; weight = WT[1];
  say(`연호 — <em>「${f.n}」</em>${w ? ` · ${w.k}` : ''}`); setSeal('me', f.my);
  if (b.k === 'flee') { replay(me, 'lunge'); await splash(f.n); say(b.s); await sleep(1800); }
  else {
    const to = tgt || b.to; replay(me, 'lunge'); await sleep(260); flash('white'); await splash(f.n);
    replay(fig(to), 'hit'); stamp(to, f.my); hp(to, (b.k === 'fall' ? .7 : .34) * (w && w.cls === 'heavy' ? 1.3 : w && w.cls === 'light' ? .6 : 1));
    const fx = window.FX ? FX.beat(!b.fx && w && w.cls === 'heavy' ? Object.assign({}, b, { fx: 'marks' }) : b, fig(to), f.n) : null;
    if (window.FX && FX.kindOf(b, f.n) === 'split') { await fx; if (!fig(to).classList.contains('mob')) { fig(to).classList.add('down'); plate(to).classList.add('gone'); } }
    if (b.k === 'fall') fig(to).classList.add('down');
    await sleep(700); say(b.art ? b.s.split(b.art).join(f.n) : b.s); await sleep(1800);
  }
  if (marked && (!fig(marked) || fig(marked).classList.contains('down') || fig(marked).classList.contains('leave'))) mark(marked);
  orderAfter('me', w ? w.p : .5);
  beatI++; flow();
}
// ---------- 순서 띠: 누가 다음에 움직이나 (시안 4의 두루마리를 위쪽 얇은 띠로) ----------
const OP = {};
function orderBuild() {
  const o = $('#order'); o.hidden = false; o.querySelectorAll('.of').forEach(x => x.parentNode.removeChild(x));
  const ids = Object.keys(MEM).filter(id => fig(id) && !fig(id).classList.contains('leave') && !fig(id).classList.contains('down'));
  ids.forEach((id, i) => { if (OP[id] == null) OP[id] = id === 'me' ? 0 : .18 + (i / ids.length) * .74;
    const m = MEM[id].m, f = document.createElement('i'); f.className = 'of ' + (MEM[id].side === 'foe' ? 'foe' : id === 'me' ? 'me' : 'ally'); f.dataset.id = id;
    f.textContent = id === 'me' ? '나' : m.mob ? m.n.split(' ')[0].slice(0, 2) : m.n.split(' ').pop().slice(0, 2); o.appendChild(f); });
  const g = document.createElement('i'); g.className = 'of ghost'; g.textContent = '내 다음 차례'; o.appendChild(g);
  orderPlace();
}
function orderPlace() {
  for (const id in OP) { const f = $(`.of[data-id="${id}"]`); if (!f) continue; const gone = !fig(id) || fig(id).classList.contains('leave') || fig(id).classList.contains('down'); f.classList.toggle('gone', gone); f.style.left = (OP[id] * 100) + '%'; }
}
async function orderBring(id) {
  if (OP[id] == null) return; const d = OP[id], late = [];
  for (const k in OP) { OP[k] -= d; if (OP[k] < 0 && k !== id) late.push(k); }
  late.sort((a, b) => OP[a] - OP[b]).forEach((k, i) => OP[k] = .62 + i * .08);
  OP[id] = 0; orderPlace(); $$('.of').forEach(f => f.classList.toggle('act', f.dataset.id === id)); await sleep(420);
}
function orderAfter(id, p) { if (OP[id] != null) { OP[id] = p; orderPlace(); } }
window.orderPeek = p => { const g = $('.of.ghost'); if (!g) return; g.classList.toggle('on', p != null); if (p != null) g.style.left = (p * 100) + '%'; };
const POLS = ['나를 지킨다', '몰아친다', '물러선다'];
document.addEventListener('click', e => { const b = e.target.closest('.plates-ally .pol'); if (!b || b.textContent === '방진을 지킨다') return; b.textContent = POLS[(POLS.indexOf(b.textContent) + 1) % 3]; replay(b, 'flip'); });
async function flow() {
  busy = true;
  while (beatI < C.beats.length && !isPlayer(C.beats[beatI])) { await ev(C.beats[beatI]); beatI++; }
  if (beatI >= C.beats.length) { say('판이 끝났다. 처음부터 다시 본다'); window.NEXT = null; await sleep(2200); location.reload(); return; }
  const nb = C.beats[beatI];
  await orderBring('me'); orderPlace();
  busy = false; $('#tablets').classList.remove('gone');
  say(nb.k === 'flee' ? '물러설 길을 찾는다' : '노릴 상대를 누르거나 할 일을 고른다');
  const n = nb.k === 'flee' ? { tab: 'eva', form: 2 } : nb.art === '진천뢰' ? { tab: 'bag', form: 2 } : { tab: 'atk', form: nb.k === 'fall' ? 4 : 1, target: nb.to };
  // 녹화 도구가 따라 누를 순서: 상대를 먼저 눌러 노리고 → 패 → 초식
  window.NEXT = [];
  if (n.target) window.NEXT.push(`hover:.fig[data-id=${n.target}]`, 'wait:500', `click:.fig[data-id=${n.target}]`, 'wait:1100');
  window.NEXT.push(`hover:.tab[data-k=${n.tab}]`, 'wait:400', `click:.tab[data-k=${n.tab}]`, 'wait:1000', `hover:.form >> nth=0`, 'wait:500', `hover:.form >> nth=${n.form}`, 'wait:900', `click:.form >> nth=${n.form}`);
  if (n.tab === 'atk') window.NEXT.push('wait:900', 'hover:.wt >> nth=0', 'wait:600', 'hover:.wt >> nth=2', 'wait:700', `hover:.wt >> nth=${nb.k === 'fall' ? 2 : 1}`, 'wait:400', `click:.wt >> nth=${nb.k === 'fall' ? 2 : 1}`);
}
if (C) { document.body.classList.add('sc'); build(); orderBuild(); say(C.line); busy = true; setTimeout(flow, 1600); }

// 스크린샷용: ?state=fan | aim | hint
if (Q.get('state')) setTimeout(() => {
  const st = Q.get('state');
  openFan('atk', $('.tab[data-k="atk"]'));
  if (st === 'hint') setTimeout(() => { const b = $$('.form')[0]; b.classList.add('hov'); b.focus(); }, 700);
  if (st === 'aim') setTimeout(() => $$('.form')[0].click(), 700);
}, 900);
})();
