// 시안 1 · 일합 — 움직이는 시안(판정 없음). 패 → 부채꼴 → 상대 → 명중 연출 → 반격 → 다시 패.
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const Q = new URLSearchParams(location.search);
if (!Q.has('sc') && !Q.has('live')) { location.replace(location.pathname + '?sc=duel'); return; }
const scene = $('#scene'), call = $('#call');
const BEATS = { 柔: '剛', 剛: '幻', 幻: '快', 快: '柔' };   // 앞이 뒤를 이긴다(게임과 같은 순환: 유>강>변>쾌>유)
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
  if (k !== 'atk') return run(f, null);
  if (marked) return weigh(f, marked);
  scene.classList.add('aiming');
  say(`<em>「${f.n}」</em> 누구를 노릴까`);
  $$('.fig.foe').forEach(el => el.onclick = () => { scene.classList.remove('aiming'); $$('.fig.foe').forEach(x => x.onclick = null); weigh(f, el.dataset.id); });
}

// ---------- 무게: 속공·보통·강공. 판정기가 앞으로의 일곱 차례를 미리 보여 준다 ----------
const WT = [{ k: '속공', cls: 'light' }, { k: '보통', cls: '' }, { k: '강공', cls: 'heavy' }];
const MYO_NOTE = {
  쾌: { 속공: '쾌의 결 · 더 빨리 돌아온다', 강공: '쾌의 결과 맞지 않는다 · 크게 늦는다' },
  강: { 속공: '강의 결과 맞지 않는다 · 덜 빨라진다', 강공: '강의 결 · 막기를 부순다' },
  유: { 강공: '유의 결 · 무게를 실어도 덜 늦다' },
  변: { 속공: '환의 결 · 허초가 막는 손을 비켜 든다' },
};
function weigh(f, tgt) {
  const box = $('#weights'); box.innerHTML = ''; box.hidden = false; busy = true; $('#cancel').hidden = true;
  say(`<em>「${f.n}」</em> → <em>${nameOf(tgt)}</em> · 얼마나 실을까`);
  WT.forEach((w, i) => {
    const b = document.createElement('button'); b.className = 'wt ' + w.cls; b.style.setProperty('--i', i);
    const q = BOUT.peek(B, f.src, w.k), lead = q.findIndex(id => id !== 'me');
    const tell = lead > 1 ? `상대보다 먼저 ${['', '', '두', '세', '네'][lead] || '여러'} 번 더` : lead === 1 ? '곧바로 한 번 더' : `상대가 ${q.indexOf('me') > 1 ? '두 번' : '한 번'} 움직인 뒤에`;
    const note = (MYO_NOTE[f.src.sty] || {})[w.k] || '';
    b.innerHTML = `<b>${w.k}</b><span class="mq">${q.slice(0, 6).map(id => `<i class="${id === 'me' ? 'me' : 'foe'}"></i>`).join('')}</span><small>${w.k === '속공' ? '얕다' : w.k === '강공' ? '깊다 · 막기를 깬다' : '고르다'} · ${tell}</small>${note ? `<em>${note}</em>` : ''}`;
    b.onmouseenter = () => ctShow(q); b.onmouseleave = () => ctShow(null);
    b.onclick = () => { box.classList.add('done'); ctShow(null); setTimeout(() => { box.hidden = true; box.classList.toggle('done', false); }, 300); mine({ kind: 'atk', form: f.src, weight: w.k, target: tgt }, f); };
    box.appendChild(b);
  });
  requestAnimationFrame(() => box.classList.add('open'));
}
function run(f) { // 방어·회피·품속
  if (f.guard) return mine(f.guard === '비키기' ? { kind: 'evade' } : { kind: 'guard', guard: f.guard }, f);
  if (f.flee) return mine({ kind: 'flee' }, f);
  if (f.item) return mine({ kind: 'item', item: f.item }, f);
}

// ---------- 판: 상황 장면(?sc=) 또는 게임이 보낸 싸움(?live) ----------
const C = window.CAST && CAST.cur, LIVE = Q.has('live');
const MEM = {};
let B = null, ended = false;
const MOBW = c => c >= 4 ? '두텁다' : c >= 3 ? '얇아졌다' : c >= 1 ? '흩어진다' : '무너졌다';
const imgOf = n => /[/.]/.test(n) ? n : CAST.img(n);
function figHTML(m, side, s) {
  const imgs = m.mob ? m.mob.map((n, i) => `<img src="${imgOf(n)}" alt="" style="--i:${i}">`).join('') : `<img src="${imgOf(m.src || m.img)}" alt="${m.n}">`;
  return `<figure class="fig ${side}${m.mob ? ' mob' : ''}${m.id === 'me' ? ' me' : ''}" data-id="${m.id}" style="--h:${s.h}vh;--x:${s.x}%;--y:${s.y}%;--d:${4 + Math.random()}s;z-index:${Math.round(s.y)}">${imgs}</figure>`;
}
function plateHTML(m, side, s, seal) {
  const me = m.id === 'me';
  return `<div class="plate${me ? ' me' : ''}" data-id="${m.id}"${side === 'foe' ? ` style="--px:${s.x}%"` : ''}><div class="nm"><b>${m.n}</b><i class="seal ${CLS[seal]}">${seal}</i></div><span class="rk">${m.rk || ''}${m.rk ? ' · ' : ''}<span class="st">${m.mob ? '두텁다' : '멀쩡하다'}</span></span>${me ? '<span class="qi">내공 넉넉</span>' : side === 'ally' ? `<button class="pol" title="방침 바꾸기">${m.mob ? '방진을 지킨다' : '나를 지킨다'}</button>` : ''}<span class="ln"><i style="--v:1"></i></span></div>`;
}
function slots(side, list) {
  const named = list.filter(m => !m.mob && m.id !== 'me'), mob = list.find(m => m.mob), out = {};
  if (side === 'ally') {
    out.me = { h: 112, x: 12, y: 118 };
    const A = named.length === 1 ? [{ h: 64, x: 31, y: 79 }] : [{ h: 60, x: 29, y: 80 }, { h: 52, x: 41, y: 74 }];
    named.forEach((m, i) => out[m.id] = A[i]);
    if (mob) out[mob.id] = { h: 34, x: named.length ? 43 : 32, y: 66 };
  } else {
    // 앞사람이 오른쪽 앞에, 뒷사람일수록 가운데로 물러나 작아진다. 머리가 이름판 띠(위 190px) 아래에서 시작하게 키를 맞춘다
    const F = named.length <= 1 ? (mob ? [{ h: 60, x: 76, y: 86 }] : [{ h: 63, x: 72, y: 86 }])
      : named.length === 2 ? [{ h: 60, x: 81, y: 86 }, { h: 52, x: 65, y: 80 }]
      : [{ h: 58, x: 83, y: 86 }, { h: 52, x: 69, y: 80 }, { h: 46, x: 58, y: 75 }];
    named.forEach((m, i) => out[m.id] = F[i]);
    if (mob) { const last = F[Math.max(0, named.length - 1)]; out[mob.id] = named.length ? { h: 34, x: last.x - 9, y: last.y - 12 } : { h: 46, x: 66, y: 84 }; }
  }
  return out;
}
function spreadFoePlates() {
  const ps = $$('.plates-foe .plate').map(p => ({ p, x: parseFloat(fig(p.dataset.id).style.getPropertyValue('--x')) })).sort((a, b) => a.x - b.x);
  for (let i = 1; i < ps.length; i++) if (ps[i].x - ps[i - 1].x < 15.5) ps[i].x = ps[i - 1].x + 15.5;
  const over = ps.length ? ps[ps.length - 1].x - 91 : 0; if (over > 0) ps.forEach(o => o.x -= over);
  ps.forEach(o => o.p.style.setProperty('--px', o.x + '%'));
}
function layout(side, list) {
  const sl = slots(side, list), flashEl = $('#flash');
  list.forEach(m => {
    MEM[m.id] = { m, side };
    const seal = BOUT.GLYPH[(B && B.fighters[m.id] && B.fighters[m.id].sty) || m.sty || '강'];
    if (!fig(m.id)) flashEl.insertAdjacentHTML('beforebegin', figHTML(m, side, sl[m.id]));
    else { const f = fig(m.id); f.style.setProperty('--h', sl[m.id].h + 'vh'); f.style.setProperty('--x', sl[m.id].x + '%'); f.style.setProperty('--y', sl[m.id].y + '%'); }
    if (!plate(m.id)) {
      const html = plateHTML(m, side, sl[m.id], seal);
      if (side === 'foe') $('#platesFoe').insertAdjacentHTML('beforeend', html);
      else $('#platesAlly').insertAdjacentHTML(m.id === 'me' ? 'afterbegin' : 'beforeend', html);
    } else if (side === 'foe') plate(m.id).style.setProperty('--px', sl[m.id].x + '%');
    if (ST[m.id] == null) ST[m.id] = 1;
  });
  if (side === 'foe') spreadFoePlates();
}
const nm = id => MEM[id] ? MEM[id].m.n : '';
// 화면의 막대·상태말을 판정기 값에 맞춘다
function sync() {
  for (const id in B.fighters) {
    const f = B.fighters[id], p = plate(id); if (!p) continue;
    if (f.mob) { ST[id] = f.count / 5; p.querySelector('.st').textContent = MOBW(f.count); const i = p.querySelector('.ln i'); i.style.setProperty('--v', Math.max(.05, ST[id])); }
    else setHp(id, f.hp);
    p.querySelector('.seal').textContent = BOUT.GLYPH[f.sty]; p.querySelector('.seal').className = 'seal ' + CLS[BOUT.GLYPH[f.sty]];
    const hurt = Object.keys(f.hurt || {}); if (hurt.length && !f.mob && f.hp > 0) { const st = p.querySelector('.st'); st.textContent = `${hurt.join('·')}을 다쳤다`.replace(/([가-힣])을 다쳤다$/, (s, c) => c + ((c.charCodeAt(0) - 0xac00) % 28 ? '을' : '를') + ' 다쳤다'); st.classList.add('bad'); }
    if (id === 'me') { const q = p.querySelector('.qi'); if (q) q.textContent = f.qi > .7 ? '내공 넉넉' : f.qi > .4 ? '내공 절반' : f.qi > .15 ? '내공 바닥이 보인다' : '내공이 말랐다'; }
    if (!f.alive) { fig(id) && fig(id).classList.add(f.mob ? 'leave' : 'down'); p.classList.add('gone'); if (!f.mob) p.querySelector('.st').textContent = B.spec.spar ? '물러섰다' : '쓰러졌다'; }
  }
}
// ---------- 순서 띠 ----------
function ctShow(q) {
  const o = $('#order'); o.hidden = false; o.classList.toggle('peek', !!q); q = q || BOUT.queue(B);
  o.querySelector('.track').innerHTML = q.map((id, i) => { const m = MEM[id] ? MEM[id].m : { n: '?' }; return `<i class="of ${id === 'me' ? 'me' : 'foe'}${i === 0 ? ' act' : ''}" style="--i:${i}">${id === 'me' ? '나' : m.mob ? m.n.split(' ')[0].slice(0, 2) : m.n.split(' ').pop().slice(0, 2)}</i>`; }).join('');
}
// ---------- 사건 연출 ----------
const SPLIT_ART = /횡소|직도|일도|개산|양단|베기/;
async function show(e, opt = {}) {
  const line = BOUT.say(B, e);
  if (['hit', 'break', 'slip'].includes(e.k)) {
    const a = fig(e.who), t = fig(e.to); if (!a || !t) return;
    say(`${e.who === 'me' ? '' : `<em>${nm(e.who)}</em> — `}「${e.art}」${e.weight && e.weight !== '보통' ? ` · ${e.weight}` : ''}`);
    replay(a, 'lunge'); await sleep(260); flash(e.to === 'me' || MEM[e.to] && MEM[e.to].side === 'ally' ? 'red' : 'white');
    if (e.who === 'me') await splash(e.art);
    replay(t, 'hit'); if (e.my) stamp(e.to, e.my);
    // 타격 연출: 크게 들어간 수만. 권·장·지·풍은 뚫림·충격, 검은 갈림·검흔
    const big = e.dmg >= 0.2 || e.kill >= 2 || e.k === 'break', spar = B.spec.spar, dead = B.fighters[e.to] && B.fighters[e.to].hp <= 0 && !spar;
    if (window.FX && big) { const kind = e.fx || (/[권장지풍]$/.test(e.art) ? (dead ? 'hole' : 'fist') : SPLIT_ART.test(e.art) && (dead || B.fighters[e.to] && B.fighters[e.to].mob) ? 'split' : 'marks'); await Promise.race([FX.beat({ fx: spar ? 'marks' : kind, kill: dead ? 1 : 0 }, t, e.art), sleep(1300)]); }
    sync(); await sleep(500); say(line); await sleep(opt.fast ? 900 : 1500);
    return;
  }
  if (['block', 'parry', 'evade'].includes(e.k)) {
    const a = fig(e.who), t = fig(e.to);
    say(`${e.who === 'me' ? '' : `<em>${nm(e.who)}</em> — `}「${e.art}」`); a && replay(a, 'lunge'); await sleep(300);
    t && replay(t, e.k === 'evade' ? 'dodge' : 'guard'); flash('white'); sync(); await sleep(400); say(line); await sleep(1300); return;
  }
  if (e.k === 'fall' || e.k === 'rout') { sync(); say(line); await sleep(1300); return; }
  if (e.k === 'stance') { replay(fig('me'), 'guard'); say(line); await sleep(1000); return; }
  if (e.k === 'item') { sync(); say(line); await sleep(1100); return; }
  if (e.k === 'join' || e.k === 'cut') return;
  if (e.k === 'end') return;
  if (line) { say(line); await sleep(1100); }
}
async function play(evs) { for (const e of evs) await show(e); sync(); ctShow(null); }

// ---------- 내 차례 ----------
function forms() {
  const o = BOUT.options(B);
  return o.forms.map(f => ({ n: f.n, my: BOUT.GLYPH[f.sty], src: f, dt: `${KO[BOUT.GLYPH[f.sty]]}의 묘리 · ${f.pow >= 0.6 ? '깊게 든다' : f.pow >= 0.48 ? '고르게 든다' : '가볍다'}${f.t === '살' ? ' · 절초 · 내공 소모 큼' : ''}` }));
}
function refreshForms() {
  FORMS.atk = forms();
  FORMS.def = [{ n: '칼을 세워 막는다', my: '剛', guard: '막기', dt: '크게 줄인다 · 무게를 실은 수에는 깨진다' }, { n: '흘려 낸다', my: '柔', guard: '흘리기', dt: '맞으면 하나도 안 들고, 놓치면 더 아프다' }];
  FORMS.eva = [{ n: '옆으로 비킨다', my: '快', guard: '비키기', dt: '빠르기 싸움 · 내 차례가 빨리 돌아온다' }, ...(BOUT.options(B).canFlee ? [{ n: '물러선다', my: '柔', flee: 1, dt: '틈이 나면 빠져나간다 · 싸움은 진 것이 된다' }] : [])];
  FORMS.bag = [{ n: '금창약', my: '柔', item: '금창약', dt: '상처를 싸맨다' }, ...(Object.values(B.fighters).some(f => f.mob && f.alive && f.side === 'foe') ? [{ n: '진천뢰', my: '剛', item: '진천뢰', dt: '터뜨려 무리를 흩는다' }] : [])];
}
let myResolve = null;
async function mine(choice, f) {
  busy = true; $('#cancel').hidden = true; $('#tablets').classList.add('gone');
  if (choice.kind === 'atk') setSeal('me', BOUT.GLYPH[choice.form.sty]);
  const evs = BOUT.act(B, choice); await play(evs);
  if (myResolve) { const r = myResolve; myResolve = null; r(); }
}
function prompt() {
  refreshForms(); ctShow(null);
  if (marked && !BOUT.alive(B, marked)) mark(marked);
  busy = false; $('#tablets').classList.remove('gone');
  const q = BOUT.queue(B, 3), again = q[0] === 'me' && B.lastWho === 'me';
  say(again ? `<em>한 번 더</em> — 상대보다 먼저 움직인다` : marked ? `<em>${nameOf(marked)}</em>을 노린다 · 할 일을 고른다` : '노릴 상대를 누르거나 할 일을 고른다');
  // 녹화 도구가 따라 누를 순서: 결이 맞는 초식을 골라 맞상대를 노리고, 차례를 보며 무게를 고른다
  const tg = marked || B.main && BOUT.alive(B, B.main) && B.main || BOUT.options(B).targets[0], tf = B.fighters[tg], fs = FORMS.atk;
  let fi = fs.findIndex(f => tf && BOUT.styleMul(f.src.sty, tf.sty) > 1); if (fi < 0) fi = fs.length - 1;
  const lead = BOUT.peek(B, fs[fi].src, '속공')[0] === 'me', wi = tf && tf.guard === '막기' ? 2 : lead ? 0 : 1;
  const low = B.fighters.me.hp < .3 && Math.random() < .4;
  window.NEXT = [];
  if (low) { window.NEXT.push('hover:.tab[data-k=eva]', 'wait:400', 'click:.tab[data-k=eva]', 'wait:900', 'hover:.form >> nth=0', 'wait:700', 'click:.form >> nth=0'); return new Promise(r => myResolve = r); }
  if (marked !== tg) window.NEXT.push(`hover:.plates-foe .plate[data-id=${tg}]`, 'wait:500', `click:.plates-foe .plate[data-id=${tg}]`, 'wait:900');
  window.NEXT.push('hover:.tab[data-k=atk]', 'wait:400', 'click:.tab[data-k=atk]', 'wait:1000', 'hover:.form >> nth=0', 'wait:500', `hover:.form >> nth=${fi}`, 'wait:900', `click:.form >> nth=${fi}`, 'wait:900', 'hover:.wt >> nth=0', 'wait:600', 'hover:.wt >> nth=2', 'wait:700', `hover:.wt >> nth=${wi}`, 'wait:500', `click:.wt >> nth=${wi}`);
  return new Promise(r => myResolve = r);
}
// ---------- 흐름 ----------
async function loop(joins) {
  while (!B.over) {
    const j = joins.find(x => !x.done && B.turn >= x.at); if (j) { j.done = 1; await enter(j); continue; }
    const id = BOUT.waiting(B); if (!id) break;
    if (id === 'me') { await prompt(); B.lastWho = 'me'; }
    else { B.lastWho = id; await play(BOUT.step(B)); }
  }
  await finale();
}
async function enter(j) {
  const side = j.side, m = j.m; BOUT.join(B, Object.assign({}, m, { mob: m.mob ? 5 : 0, count: m.mob ? 5 : undefined }), side);
  B.fighters[m.id].mob = !!m.mob;
  const list = Object.values(MEM).filter(x => x.side === side).map(x => x.m).concat([m]);
  layout(side, list); const f = fig(m.id); f.classList.add('enter', side === 'ally' ? 'from-l' : 'from-r'); plate(m.id).classList.add('enter');
  say(j.s || BOUT.say(B, { k: side === 'foe' ? 'cut' : 'join', who: m.id })); sync(); ctShow(null); await sleep(1900);
}
async function finale() {
  const r = BOUT.result(B), word = { 대승: '크게 이겼다', 승: '이겼다', 신승: '간신히 이겼다', 패: '졌다', 대패: '크게 졌다', 무승부: '승부를 가르지 못했다' }[r.stage] || '';
  say(`싸움이 끝났다 — <em>${word}</em>`); $('#tablets').classList.add('gone'); $('#order').hidden = true;
  const card = document.createElement('div'); card.className = 'endcard';
  card.innerHTML = `<b>${word}</b><small>${r.hurt.length ? r.hurt.join('·') + '을 다쳤다' : r.hp > .7 ? '몸은 멀쩡하다' : '숨이 가쁘다'}</small><button id="endGo">${LIVE ? '돌아간다' : '처음부터 다시'}</button>`;
  document.body.appendChild(card); requestAnimationFrame(() => card.classList.add('in'));
  window.DONE = true; window.NEXT = null;
  await new Promise(res => { $('#endGo').onclick = res; if (!LIVE) setTimeout(res, 3200); });
  if (LIVE) parent.postMessage({ type: 'bout-result', result: r }, '*'); else location.reload();
}
// ---------- 시작 ----------
function start(spec, joins, bg) {
  B = BOUT.create(spec);
  for (const f of Object.values(B.fighters)) if (f.mob && f.mobImgs) f.mobImgs = f.mobImgs;
  $$('.fig').forEach(f => f.parentNode.removeChild(f)); $('#platesFoe').innerHTML = ''; $('#platesAlly').innerHTML = '';
  for (const id in ST) delete ST[id];
  if (bg) $('.bg').style.backgroundImage = `url(${bg})`;
  const asM = f => Object.assign({}, f, { mob: f.mobImgs || (f.mob ? f.srcs : null) });
  layout('ally', [B.fighters.me, ...spec.allies.map(a => B.fighters[a.id])].map(asM));
  layout('foe', spec.foes.map(a => B.fighters[a.id]).map(asM));
  document.body.classList.add('sc'); sync(); ctShow(null); say(spec.line || (C && C.line) || `${nameOf(spec.foes[0].id)}와 맞섰다`);
  busy = true; setTimeout(() => loop(joins || []), 1500);
}
if (LIVE) {
  window.addEventListener('message', e => { const d = e.data || {}; if (d.type === 'bout-spec' && !B) start(d.spec, [], d.spec.bg); });
  parent.postMessage({ type: 'bout-ready' }, '*');
} else if (C) { const { spec, joins } = BOUT_CAST(C, CAST.key); spec.line = C.line; start(spec, joins, CAST.bg(C.bg)); }

// 스크린샷용: ?state=fan | aim | hint
if (Q.get('state')) setTimeout(() => {
  const st = Q.get('state');
  openFan('atk', $('.tab[data-k="atk"]'));
  if (st === 'hint') setTimeout(() => { const b = $$('.form')[0]; b.classList.add('hov'); b.focus(); }, 700);
}, 2200);
})();
