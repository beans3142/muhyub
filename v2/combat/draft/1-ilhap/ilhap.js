// 시안 1 · 일합 — 움직이는 시안(판정 없음). 패 → 부채꼴 → 상대 → 명중 연출 → 반격 → 다시 패.
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms / (window.BOUT_SPEED || 1))); // 배속(auto.js)
const Q = new URLSearchParams(location.search);
if (!Q.has('sc') && !Q.has('live')) { location.replace(location.pathname + '?sc=duel'); return; }
const scene = $('#scene'), call = $('#call');
const BEATS = { 柔: '剛', 剛: '幻', 幻: '快', 快: '柔' };   // 앞이 뒤를 이긴다(게임과 같은 순환: 유>강>변>쾌>유)
const KO = { 快: '쾌', 剛: '강', 幻: '환', 柔: '유' };
const CLS = { 快: 's-q', 剛: 's-g', 幻: 's-h', 柔: 's-y', 重: 's-g', 變: 's-h', 平: 's-p' };
// 2026-12-24 사용자: 싸움 선택지가 뭐가 뭔지 모르겠다. 한자 인장(快·剛…)과 「묘리」라는 말을 화면에서 걷고 우리말로 적는다(안쪽 열쇠는 그대로)
const SW = { 快: '빠름', 剛: '힘', 幻: '잔상', 柔: '흐름', 重: '무게', 變: '허초', 平: '보통' };
const MYW = { 평: '고르게', 쾌: '빠르게', 강: '힘으로', 중: '무게를 실어', 유: '흘리며', 변: '허초로', 환: '잔상으로' };
const MYT = { 평: '크게 얻지도 잃지도 않는다', 쾌: '얕지만 내 차례가 빨리 돌아온다', 강: '막혀도 상대의 숨을 깎는다 · 다음 차례가 늦다', 중: '맞으면 상대가 굳는다 · 다음 차례가 늦다', 유: '얕다 · 치고 나면 흘려 내기 좋은 자세가 된다', 변: '상대가 막거나 흘려 내기 어렵다', 환: '얕다 · 맞으면 상대의 다음 수가 빗나가기 쉽다' };
const FAM_G = { 쾌: '快', 강: '剛', 유: '柔', 변: '幻' };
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

// 2026-12-15 사용자: 여럿이 싸우는 화면은 위 한 줄이 0.5~2초마다 갈려 누가 누구에게 무엇을 했는지 읽을 수 없었다.
// → 결과 줄은 위 가운데 기록 칸에 「누가 → 누구」 머리표를 달아 쌓는다(새 줄 밝게, 지난 두 줄 흐리게). 머무는 시간은 글 길이를 따른다
const readMs = t => Math.max(1500, Math.min(4200, 600 + 70 * String(t || '').replace(/<[^>]*>/g, '').length));
function who(id) { return id === 'me' ? '나' : nm(id); }
function sideOf(id) { return id === 'me' ? 'me' : MEM[id] && MEM[id].side === 'ally' ? 'ally' : 'foe'; }
function logLine(e, text, cls) {
  if (!text) return;
  let g = $('#ilog'); if (!g) { g = document.createElement('div'); g.id = 'ilog'; document.body.appendChild(g); }
  const tag = e && e.who && B.fighters[e.who] ? `<b class="${sideOf(e.who)}">${who(e.who)}</b>${e.to && e.to !== e.who && B.fighters[e.to] ? ` → <b class="${sideOf(e.to)}">${who(e.to)}</b>` : ''}` : '';
  const p = document.createElement('p'); p.className = 'il ' + (cls || ''); p.innerHTML = `${tag ? `<span class="tg">${tag}</span>` : ''}<span class="tx">${text}</span>`; g.appendChild(p);
  while (g.children.length > 3) g.removeChild(g.firstChild);
  [...g.children].forEach((c, i, a) => c.classList.toggle('old', i < a.length - 1));
}
window.BOUT_LOG = [];
function say(html) { { const t = String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); if (t && window.BOUT_LOG[window.BOUT_LOG.length - 1] !== t) window.BOUT_LOG.push(t); } call.classList.add('swap'); setTimeout(() => { call.innerHTML = html; call.classList.remove('swap'); }, 180); }
const fig = id => $(`.fig[data-id="${id}"]`), plate = id => $(`.plate[data-id="${id}"]`);
function setHp(id, v) {
  ST[id] = Math.max(.05, v); const p = plate(id); if (!p) return;
  const i = p.querySelector('.ln i'); i.style.setProperty('--v', ST[id]); i.classList.toggle('low', ST[id] <= .35);
  const st = p.querySelector('.st'); st.textContent = WORD(ST[id]); st.classList.toggle('bad', ST[id] <= .6);
}
function setSeal(id, my, cls) { const p = plate(id); if (!p) return; const s = p.querySelector('.seal'); s.textContent = SW[my] || my; s.dataset.g = my; s.className = 'seal ' + (cls || CLS[my] || 's-p'); }
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function flash(kind) { const f = $('#flash'); f.className = 'flash'; void f.offsetWidth; f.classList.add(kind); }
// 치는 몸이 맞을 몸 앞까지 뛰어든다. 멀리서 던지고 쏘는 무공과 무리는 제자리에서 낸다
function clash(a, t, st) {
  const A = FIGFIT.body(a.querySelector('img')), T = FIGFIT.body(t.querySelector('img')), dx = T.x - A.x, f = Math.sign(dx) || 1, reach = st.w === 'far' || st.w === 'palm' || a.classList.contains('mob') ? 34 : Math.max(40, Math.abs(dx) - (A.h + T.h) * .19), ty = T.y(.36), S = T.h, slope = Math.atan2(ty - A.y(.36), Math.abs(dx)) * .5;
  return { f, S, x: T.x - f * T.w * .12, y: ty, dir: f > 0 ? slope : Math.PI - slope, dx: f * Math.min(reach, innerWidth * .46), dy: (T.r.bottom - A.r.bottom) * .55 };
}
async function splash(t) { $('#splashText').textContent = t; replay($('#splash'), 'on'); await sleep(900); }

// ---------- 패 ----------
$$('.tab').forEach(b => b.addEventListener('click', () => {
  if (busy || !B || B.over) return; const k = b.dataset.k; // 판이 서기 전이나 끝난 뒤에 눌러도 아무 일 없다
  if (k === 'atk' || k === 'bag') return openFan(k, b);
  if (k === 'stance') return mine({ kind: 'stance', special: ((BOUT.specialMoves ? BOUT.specialMoves(B) : []).find(x => x.stance || x.id === 'calm') || {}).id });
  if (k === 'flee') return mine({ kind: 'flee' });
}));
$$('.tab').forEach(b => { b.addEventListener('mouseenter', () => { if (!busy && B && b.dataset.k === 'stance') ctShow(BOUT.peekX(B, 'stance', marked), '숨을 고르면'); }); b.addEventListener('mouseleave', () => { if (!busy && B) ctShow(BOUT.peekX(B, selMyo, marked), selMyo ? `${MYW[selMyo]} 치면` : ''); }); });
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
  const step = Math.min(mobile ? 9 : 10, (mobile ? 45 : 50) / Math.max(1, n - 1)), R = mobile ? 430 : 700; // 나만의 수가 붙어 패가 일곱 장을 넘으면 부채 폭을 그대로 두고 간격을 좁힌다
  fan.style.setProperty('--cx', mobile ? '50%' : '65.5%');
  list.forEach((f, i) => {
    const b = document.createElement('button'); b.className = 'form' + (f.no ? ' no' : '');
    b.innerHTML = `<span class="sl ${CLS[f.my]}">${SW[f.my] || f.my}</span><b>${f.n}</b>`;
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
    const id = el.dataset.id, sl = el.querySelector('.seal'); if (!sl) continue; const my = sl.dataset.g || sl.textContent;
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
  const go = tg => mine({ kind: 'atk', form: f.src, myo: f.sp ? f.spMyo : selMyo, target: tg, aim: aimOf(tg), special: f.sp }, f);
  const live = BOUT.options(B).targets;
  if (marked && BOUT.alive(B, marked)) return go(marked);
  if (live.length === 1) return go(live[0]);
  scene.classList.add('aiming');
  say(`<em>「${f.n}」</em> 누구를 노릴까`);
  $$('.fig.foe').forEach(el => el.onclick = () => { scene.classList.remove('aiming'); $$('.fig.foe').forEach(x => x.onclick = null); go(el.dataset.id); });
}
// 약한 곳을 알면 거기를 노린다(확정된 것만)
function aimOf(id) { const s=BOUT.seenOf(B,id);return BOUT.PART.find(p=>(s.sure||[]).some(t=>t.startsWith(p+' ')))||null; }
function run(f) { // 품속
  if (f.item) return mine({ kind: 'item', item: f.item }, f);
}

// ---------- 묘리 줄: 먼저 고른다. 가리키면 순서 띠가 그 묘리로 바뀐다 ----------
let selMyo = null;
const famCls = k => CLS[(BOUT.MYO[k] || {}).g] || 's-p';
function myoRow() {
  const o = BOUT.options(B), box = $('#myos'), me = B.fighters.me;
  if (!selMyo || !o.myos.some(m => m.k === selMyo)) selMyo = bestMyo();
  box.innerHTML = '<span class="lab">어떻게</span>' + o.myos.map(m => `<button class="my-b${m.k === selMyo ? ' on' : ''}" data-k="${m.k}" aria-label="${MYW[m.k]} · ${MYT[m.k]}"><b>${MYW[m.k] || m.k}</b><span class="pip">${'<i></i>'.repeat(Math.min(5, m.lv))}</span></button>`).join('')
    + `<span class="breath">숨 ${me.sta > .7 ? '고르다' : me.sta > .4 ? '거칠다' : me.sta > .2 ? '턱에 찼다' : '바닥났다'}</span>`;
  box.hidden = false; box.classList.remove('gone');
  box.querySelectorAll('.my-b').forEach(b => {
    const m = o.myos.find(x => x.k === b.dataset.k);
    b.onmouseenter = () => { if (busy) return; ctShow(BOUT.peekX(B, m.k, marked), `${MYW[m.k]} 치면`); say(`<em>${MYW[m.k]}</em> — ${MYT[m.k]}`); hintMyo(m.k); };
    b.onmouseleave = () => { if (busy) return; ctShow(BOUT.peekX(B, selMyo, marked), `${MYW[selMyo]} 치면`); hintMyo(selMyo); };
    b.onclick = () => { if (busy) return; selMyo = m.k; refreshForms(); box.querySelectorAll('.my-b').forEach(x => x.classList.toggle('on', x === b)); ctShow(BOUT.peekX(B, selMyo, marked), `${MYW[m.k]} 치면`); setSeal('me', m.g, famCls(m.k)); say(`<em>${MYW[m.k]}</em> 친다 · 공격을 고르면 이렇게 친다`); };
  });
  hintMyo(selMyo);
}
// 지금 아는 만큼 상성이 맞는 묘리(아는 결이 틀렸을 수도 있다)
function bestMyo() {
  const o = BOUT.options(B), tg = marked || B.main, s = BOUT.seenOf(B, tg), me = B.fighters.me;
  let best = o.myos[0].k, bv = -1;
  for (const m of o.myos) { const M = BOUT.MYO[m.k]; let v = M.pow * (M.fam ? BOUT.styleMul(M.fam, s.sty) : 1) * (1 + 0.05 * m.lv); if (me.recent.slice(-2).every(x => x === m.k) && me.recent.length >= 2) v *= 0.7; if (v > bv) { bv = v; best = m.k; } }
  return best;
}
function hintMyo(k) {
  const fam = (BOUT.MYO[k] || {}).fam;
  for (const el of $$('.plates-foe .plate')) { const id = el.dataset.id, good = false; /* 결이 맞는 상대를 미리 밝히지 않는다(2026-12-14) */ fig(id) && fig(id).classList.toggle('weak', !!good); el.classList.toggle('on', !!good); }
}

// ---------- 받기: 상대가 들어올 때 기척을 보고 받는 법을 고른다 ----------
const GNOTE = { 막기: '가장 무난하다 · 막아도 조금은 다친다', 흘리기: '잘 흘리면 틈이 생긴다 · 놓치면 더 깊이 맞는다', 피하기: '잘 피하면 다치지 않는다 · 놓치면 그대로 맞는다', 되받아치기: '잘 되면 내 수가 먼저 닿는다 · 놓치면 가장 깊이 맞는다' };
// 이름 있는 상대마다 하나씩: 내 눈높이에 맞춘 설명과 떠오르는 수(5-gan/say.js, docs/phases/p35-duel-sight.md). 무리는 예전 방식 그대로다
const EYES = {};
const eyeOf = id => { const f = B && B.fighters[id]; if (!f || f.mob || f.side !== 'foe' || !window.DUELSAY || !window.MOVES) return null; return EYES[id] || (EYES[id] = DUELSAY.make(B, id, MOVES.mem(B, id))); };
const lineOfEvent = e => { const o = e.who === 'me' ? e.to : e.to === 'me' ? e.who : null, eye = o && eyeOf(o); return (eye && eye.event(e)) || BOUT.say(B, e); };
// 이 수를 받고 나서 내가 움직이기 전에 들어올 다른 상대. 눈이 트인 사람만 알아챈다
function nextFoe(plan) {
  const eye = eyeOf(plan.who); if (!eye || eye.sight() < 2) return '';
  const q = BOUT.queueX(B, 6).map(x => x.id), at = q.indexOf('me'), id = q.slice(0, at < 0 ? q.length : at).find(x => x !== plan.who && B.fighters[x] && B.fighters[x].side === 'foe');
  return id ? ` 그 뒤에서 ${nm(id)}${MOVES.J(nm(id), '이', '가').slice(nm(id).length)} 틈을 노린다.` : '';
}
function askGuard(plan) {
  return new Promise(res => {
    const box = $('#weights'); box.innerHTML = ''; box.hidden = false; box.classList.remove('done', 'open');
    const eye = eyeOf(plan.who), seen = eye && plan.line && eye.guards(plan);
    if (seen && seen.length) {
      box.classList.add('seen');
      box.innerHTML = `<p class="wlead${plan.seenFake ? ' sawit' : ''}">${eye.foeLine(plan)}${nextFoe(plan)}</p>`;
      seen.forEach((L, i) => {
        const r = L.react, b = document.createElement('button');
        b.className = `wt g ${r.guard === '내주기' || r.trap ? 'risk' : 'def'}${L.feel ? ' ' + L.feel : ''}`; b.style.setProperty('--i', i); b.dataset.g = r.guard;
        b.innerHTML = `<b>${L.name}</b><em>${L.sub}</em>`;
        b.onclick = () => { if (box.classList.contains('done')) return; box.classList.add('done'); setTimeout(() => { box.hidden = true; box.classList.remove('done', 'seen'); }, 300); res(r); };
        box.appendChild(b);
      });
      requestAnimationFrame(() => box.classList.add('open'));
      const k = Math.max(0, seen.findIndex(L => L.feel === 'lean'));
      window.NEXT = ['wait:1600', `hover:.wt.g >> nth=${k}`, 'wait:700', `click:.wt.g >> nth=${k}`];
      return;
    }
    box.classList.remove('seen');
    const o = BOUT.options(B);
    let bi = 0, bp = -1;
    o.guards.forEach((g, i) => {
      const c = BOUT.chance(B, plan, g); if (c.no) return;
      if (c.p > bp) { bp = c.p; bi = i; }
      const b = document.createElement('button'); b.className = 'wt g'; b.style.setProperty('--i', i); b.dataset.g = g;
      b.innerHTML = `<b>${g}</b><em>${GNOTE[g]}</em>`; /* 2026-12-14 사용자: 미래를 알면 안 된다. 될 듯한 정도(반반이다·어렵다)를 미리 적지 않는다 */
      b.onclick = () => { box.classList.add('done'); setTimeout(() => { box.hidden = true; box.classList.remove('done'); }, 300); res(g); };
      box.appendChild(b);
    });
    requestAnimationFrame(() => box.classList.add('open'));
    window.NEXT = ['wait:900', `hover:.wt.g >> nth=0`, 'wait:500', `hover:.wt.g >> nth=${bi}`, 'wait:700', `click:.wt.g >> nth=${bi}`];
  });
}

// ---------- 판: 상황 장면(?sc=) 또는 게임이 보낸 싸움(?live) ----------
const C = window.CAST && CAST.cur, LIVE = Q.has('live');
const MEM = {};
let B = null, ended = false;
const MOBW = c => c >= 4 ? '두텁다' : c >= 3 ? '얇아졌다' : c >= 1 ? '흩어진다' : '무너졌다';
const imgOf = n => /[/.]/.test(n) ? n : CAST.img(n);
function figHTML(m, side, s) {
  const imgs = m.mob ? m.mob.map((n, i) => `<img src="${imgOf(n)}" alt="" style="--i:${i}">`).join('') : `<img src="${imgOf(m.src || m.img)}" alt="${m.n}">`;
  return `<figure class="fig ${side}${m.mob ? ' mob' : ''}${m.id === 'me' ? ' me' : ''}" data-id="${m.id}" style="--d:${4 + Math.random()}s;z-index:${Math.round(s.y)}">${imgs}</figure>`;
}
function plateHTML(m, side, s, seal) {
  const me = m.id === 'me';
  return `<div class="plate${me ? ' me' : ''}" data-id="${m.id}"${side === 'foe' ? ` style="--px:${s.x}%"` : ''}><div class="nm"><b>${m.n}</b><i class="seal ${CLS[seal]}" data-g="${seal}">${SW[seal] || seal}</i></div><span class="rk">${m.rk || ''}${m.rk ? ' · ' : ''}<span class="st">${m.mob ? '두텁다' : '멀쩡하다'}</span></span>${me ? '<span class="qi">내공 넉넉</span>' : side === 'ally' ? `<button class="pol" title="방침 바꾸기">${m.mob ? '방진을 지킨다' : '나를 지킨다'}</button>` : ''}<span class="ln"><i style="--v:1"></i></span></div>`;
}
function slots(side, list) {
  const named = list.filter(m => !m.mob && m.id !== 'me'), mob = list.find(m => m.mob), out = {};
  if (side === 'ally') {
    // 2026-12-24 사용자(1920×911 화면): 내 인물이 화면 밖으로 벗어난다. 예전엔 키 112vh·발끝 118%로 다리와 왼쪽을 잘라 냈다.
    // 이제 온몸이 화면 안에 들게 한다: 발끝은 바닥 위, 머리는 위 띠 아래, 왼쪽 끝은 이름판(왼쪽 위 약 260px)을 피해 머리가 그 오른쪽에 온다
    { const h = 86, wpx = 0.47 * h / 100 * innerHeight; out.me = { h, x: Math.max(15, (Math.max(wpx / 2 + 12, 260 + wpx * 0.16)) / innerWidth * 100), y: 97 }; }
    const A = named.length === 1 ? [{ h: 64, x: 31, y: 79 }] : [{ h: 60, x: 29, y: 80 }, { h: 52, x: 41, y: 74 }];
    named.forEach((m, i) => out[m.id] = A[i]);
    if (mob) out[mob.id] = { h: 44, x: named.length ? 46 : 37, y: 74 };
  } else {
    // 앞사람이 오른쪽 앞에, 뒷사람일수록 가운데로 물러나 작아진다. 머리가 이름판 띠(위 190px) 아래에서 시작하게 키를 맞춘다
    const F = named.length <= 1 ? (mob ? [{ h: 60, x: 76, y: 86 }] : [{ h: 63, x: 72, y: 86 }])
      : named.length === 2 ? [{ h: 60, x: 81, y: 86 }, { h: 52, x: 65, y: 80 }]
      : [{ h: 58, x: 83, y: 86 }, { h: 52, x: 69, y: 80 }, { h: 46, x: 58, y: 75 }];
    named.forEach((m, i) => out[m.id] = F[i]);
    if (mob) { const last = F[Math.max(0, named.length - 1)]; out[mob.id] = named.length ? { h: named.length > 2 ? 38 : 46, x: last.x - 15, y: last.y - 7 } : { h: 54, x: 68, y: 86 }; }
  }
  if(innerWidth<=760){
    if(side==='ally'){
      out.me={h:54,x:18,y:80};named.forEach((m,i)=>out[m.id]={h:34-i*4,x:39+i*17,y:66-i*5});
      if(mob)out[mob.id]={h:25,x:named.length?48:37,y:58};
    }else{
      named.forEach((m,i)=>out[m.id]={h:42-i*5,x:named.length===1?72:60+i*17,y:71-i*4});
      if(mob)out[mob.id]={h:28,x:50,y:56};
    }
  }
  return out;
}
// 자리표(slots)의 h는 캔버스가 아니라 몸 키다. 그림마다 다른 폭·머리 자리·머리 위로 든 병기를 재서(figfit.js) 실제 칸을 정한다.
// 지킬 것: 몸은 이름판에 가리지 않는다 · 그림 끝이 화면 밖으로 나가지 않는다 · 옆 사람 몸을 덮지 않는다
function settle() {
  const W = innerWidth, H = innerHeight, phone = W <= 760, plateW = phone ? 0 : 252, roof = phone ? 50 : 62;
  for (const side of ['ally', 'foe']) {
    const list = Object.values(MEM).filter(x => x.side === side).map(x => x.m), sl = slots(side, list), sg = side === 'foe' ? -1 : 1;
    let prev = null;
    for (const m of list.filter(m => !m.mob).sort((a, b) => (b.id === 'me') - (a.id === 'me'))) {
      const f = fig(m.id), img = f && f.querySelector('img'), s = sl[m.id]; if (!img) continue;
      const fit = FIGFIT.of(m), feet = s.y / 100 * H, mid = FIGFIT.mid(fit); img._fit = fit;
      let z = FIGFIT.size(img, s.h / 100 * H * (m.hs || 1), fit, feet - roof);
      const most = phone ? W * 1.25 : W * .46; if (z.w > most) { const k = Math.max(.8, most / z.w); z = { w: z.w * k, h: z.h * k, body: z.body * k }; }
      const half = z.body * .15, core = Math.min(z.w, z.body * .6);
      let X = s.x / 100 * W;
      if (prev) { const gap = (core + prev.core) * .42; X = sg > 0 ? Math.max(X, prev.X + gap) : Math.min(X, prev.X - gap); }
      const lo = Math.max(plateW + half, phone ? 0 : 4 + z.w * mid), hi = W - Math.max(plateW + half, phone ? 0 : 4 + z.w * (1 - mid));
      X = lo > hi ? W * (sg > 0 ? .3 : .7) : side === 'ally' ? Math.min(hi, Math.max(lo, X)) : Math.max(lo, Math.min(hi, X));
      f.style.cssText += `;left:${(X + z.w * (.5 - mid)).toFixed(1)}px;top:${feet.toFixed(1)}px;width:${z.w.toFixed(1)}px;height:${z.h.toFixed(1)}px;z-index:${Math.round(s.y)};--sx:${(mid * 100).toFixed(1)}%;--sw:${(z.body * .42).toFixed(0)}px`;
      prev = { X, core };
    }
    for (const m of list.filter(m => m.mob)) {
      const f = fig(m.id), s = sl[m.id]; if (!f) continue; const body = s.h / 100 * H, w = body * (phone ? 1.1 : 1.5), half = w / 2;
      let X = s.x / 100 * W; if (prev && !phone) X = sg > 0 ? Math.max(X, prev.X + body * .5) : Math.min(X, prev.X - body * .5);
      X = Math.min(W - half - (sg < 0 ? plateW * .4 : 0), Math.max(half + (sg > 0 ? plateW : 0), X));
      f.style.cssText += `;left:${X.toFixed(1)}px;top:${(s.y / 100 * H).toFixed(1)}px;width:${w.toFixed(1)}px;height:${body.toFixed(1)}px;z-index:${Math.round(s.y)};--sx:50%;--sw:${(w * .9).toFixed(0)}px`;
      // 앞줄 셋, 뒷줄 둘. 자리 = [가로, 키, 발끝 높이]
      const ROW = [[.16, .95, 0], [.5, 1, -.02], [.84, .93, 0], [.33, .84, .1], [.67, .83, .1]];
      f.querySelectorAll('img').forEach((img, i) => { const r = ROW[i % 5], fit = FIGFIT.of({ fit: (m.fits || [])[i] }), z = FIGFIT.size(img, body * r[1], fit), mid = FIGFIT.mid(fit); img._fit = fit; img.style.cssText += `;width:${z.w.toFixed(1)}px;height:${z.h.toFixed(1)}px;left:${(w * r[0] - z.w * mid).toFixed(1)}px;bottom:${(body * r[2]).toFixed(1)}px`; });
    }
  }
}
let settleT = 0; addEventListener('resize', () => { clearTimeout(settleT); settleT = setTimeout(() => { if (B) { settle(); spreadFoePlates(); } }, 120); });
function spreadFoePlates() {
  const ps = $$('.plates-foe .plate').map(p => ({ p, x: parseFloat(fig(p.dataset.id).style.left) / innerWidth * 100 })).sort((a, b) => a.x - b.x);
  for (let i = 1; i < ps.length; i++) if (ps[i].x - ps[i - 1].x < 15.5) ps[i].x = ps[i - 1].x + 15.5;
  const over = ps.length ? ps[ps.length - 1].x - 91 : 0; if (over > 0) ps.forEach(o => o.x -= over);
  if(innerWidth<=760)ps.forEach((o,i)=>o.x=(i+.5)*100/ps.length);
  ps.forEach(o => o.p.style.setProperty('--px', o.x + '%'));
}
function layout(side, list) {
  const sl = slots(side, list), flashEl = $('#flash');
  list.forEach(m => {
    MEM[m.id] = { m, side };
    const seal = BOUT.GLYPH[(B && B.fighters[m.id] && B.fighters[m.id].sty) || m.sty || '강'];
    if (!fig(m.id)) { flashEl.insertAdjacentHTML('beforebegin', figHTML(m, side, sl[m.id])); fig(m.id).querySelectorAll('img').forEach(i => { if (!i.complete) FIGFIT.ready(i).then(settle); }); }
    if (!plate(m.id)) {
      const html = plateHTML(m, side, sl[m.id], seal);
      if (side === 'foe') $('#platesFoe').insertAdjacentHTML('beforeend', html);
      else $('#platesAlly').insertAdjacentHTML(m.id === 'me' ? 'afterbegin' : 'beforeend', html);
    } else if (side === 'foe') plate(m.id).style.setProperty('--px', sl[m.id].x + '%');
    if (ST[m.id] == null) ST[m.id] = 1;
  });
  settle();
  if (side === 'foe') spreadFoePlates();
}
const nm = id => MEM[id] ? MEM[id].m.n : '';
// 화면의 막대·상태말을 판정기 값에 맞춘다
function sync() {
  for (const id in B.fighters) {
    const f = B.fighters[id], p = plate(id); if (!p) continue;
    if (f.mob) { ST[id] = f.count / 5; p.querySelector('.st').textContent = MOBW(f.count); const i = p.querySelector('.ln i'); i.style.setProperty('--v', Math.max(.05, ST[id])); }
    else {setHp(id, f.hp);if(f.hp>.75 && BOUT.statusOf(B,id).length)p.querySelector('.st').textContent='기색이 좋지 않다';}
    if (f.side === 'foe' && f.info) { const sv = BOUT.seenOf(B, id), g = BOUT.GLYPH[sv.sty]; const sl = p.querySelector('.seal'); sl.textContent = SW[g] || g; sl.dataset.g = g; sl.className = 'seal ' + CLS[g] + (sv.styK ? '' : ' guess'); sl.title = sv.styK ? '이렇게 싸우는 사람이다' : '그런 것 같다(아직 모른다)';
      let kn = p.querySelector('.kn'); if (!kn) { kn = document.createElement('span'); kn.className = 'kn'; p.querySelector('.rk').after(kn); }
      const visible = [...BOUT.statusOf(B,id), ...sv.sure.filter(t=>!BOUT.statusOf(B,id).includes(t))];
      kn.title = visible.concat(sv.guess).join(' · '); kn.innerHTML = [...visible.slice(0,2).map(t => `<i>${t}</i>`), ...sv.guess.slice(0,1).map(t => `<i class="q">${t}</i>`)].join(''); }
    else if (id === 'me') { /* 내 인장은 고른 묘리 */ }
    else { p.querySelector('.seal').textContent = SW[BOUT.GLYPH[f.sty]] || BOUT.GLYPH[f.sty]; p.querySelector('.seal').dataset.g = BOUT.GLYPH[f.sty]; p.querySelector('.seal').className = 'seal ' + CLS[BOUT.GLYPH[f.sty]]; }
    // 상처: 나와 동료는 부위·단계를 다 안다(얕은 상처 · 상처 · 깊은 상처). 상대는 본 것만 이름판의 앎 줄에
    if (f.side !== 'foe' && !f.mob) { let wd = p.querySelector('.wd'); const hs = BOUT.PART.filter(pt => f.hurt[pt]); if (!wd) { wd = document.createElement('span'); wd.className = 'wd'; p.querySelector('.ln').before(wd); } wd.title = hs.map(pt=>BOUT.hurtTxt(pt,f.hurt[pt])).concat(BOUT.statusOf(B,id)).join(' · '); wd.innerHTML = hs.slice(0,2).map(pt => `<i class="w${f.hurt[pt]}" title="${BOUT.WNAME[f.hurt[pt]]}">${BOUT.hurtTxt(pt, f.hurt[pt])}</i>`).join('') + BOUT.statusOf(B,id).slice(0,2).map(t=>`<span>${t}</span>`).join(' · '); }
    if (id === 'me') { const q = p.querySelector('.qi'); if (q) q.textContent = f.qi > .7 ? '내공 넉넉' : f.qi > .4 ? '내공 절반' : f.qi > .15 ? '내공 바닥이 보인다' : '내공이 말랐다'; }
    if (!f.alive) { fig(id) && fig(id).classList.add(f.mob ? 'leave' : 'down', ...(B.spec.spar ? ['spar'] : [])); p.classList.add('gone'); if (!f.mob) p.querySelector('.st').textContent = B.spec.spar ? '물러섰다' : '쓰러졌다'; }
  }
}
// ---------- 순서 띠 ----------
function ctShow(q, label) {
  const o = $('#order'); o.hidden = false; o.classList.toggle('peek', !!label); o.dataset.label = label || '';
  q = q || BOUT.queueX(B, 6);
  if (label && BOUT.waiting(B) === 'me') q = [{ id: 'me', sure: true, now: true }, ...q.slice(0, 5)]; // 지금의 나, 그 뒤 다섯 차례
  o.querySelector('.track').innerHTML = q.map((x, i) => { const id = x.id, m = MEM[id] ? MEM[id].m : { n: '?' }, side = id === 'me' ? 'me' : MEM[id] && MEM[id].side === 'ally' ? 'ally' : 'foe'; return `<i class="of ${side}${i === 0 ? ' act' : ''}${x.sure ? '' : ' guess'}${x.maybe ? ' maybe' : ''}" style="--i:${i}" title="${x.sure ? '' : '빠르기를 아직 모른다 · 어림'}${x.maybe ? ' 맞으면 늦어진다' : ''}">${id === 'me' ? '나' : m.mob ? m.n.split(' ')[0].slice(0, 2) : m.n.split(' ').pop().slice(0, 2)}${x.sure ? '' : '?'}</i>`; }).join('');
}
// ---------- 사건 연출 ----------
const SPLIT_ART = /횡소|직도|일도|개산|양단|베기/;
async function show(e, opt = {}) {
  const line = lineOfEvent(e);
  if (['hit', 'break', 'slip', 'block', 'parry', 'evade', 'counter', 'miss'].includes(e.k)) {
    const a = fig(e.who), t = fig(e.to), hit = ['hit', 'break', 'slip'].includes(e.k); if (!a || !t) return;
    const A = B.fighters[e.who], D = B.fighters[e.to], spar = B.spec.spar, st = STRIKE.read(e, A), c = clash(a, t, st), mineHurt = sideOf(e.to) !== 'foe', S = c.S;
    if (D && D.mob && hit) st.power = Math.min(1, .3 + .25 * (e.kill || 0));
    say(`${e.who === 'me' ? '' : `<em>${nm(e.who)}</em> — `}「${e.art}」${hit && e.weight && e.weight !== '보통' ? ` · ${e.weight}` : ''}`);
    const dead = hit && D && D.dead === true && !spar, big = hit && (e.dmg >= 0.2 || e.kill >= 2 || e.k === 'break');
    if (e.who === 'me' && big) replay($('#call'), 'big'); // 큰 수는 위의 초식 이름이 크게 울린다. 사람 얼굴 위에 글자를 덮지 않는다
    await STRIKE.dash(a, c.dx, c.dy, 1.04);
    if (hit) {
      STRIKE.paint(Object.assign(st, { x: c.x, y: c.y, S, dir: c.dir, spar, side: 1 }));
      STRIKE.recoil(t, c.f * S * (.03 + .1 * st.power), 0, c.f * (1 + 4 * st.power)); replay(t, 'hit');
      STRIKE.shake(scene, 3 + 15 * st.power, c.dir); if (mineHurt) flash('red');
      // 숨을 끊는 수와 무리를 쓸어 낸 수만 몸이 갈리거나 뚫린다
      if (window.FX && (dead || e.fx === 'split' && D && D.mob && e.kill >= 2)) { const kind = D.mob ? 'split' : e.fx || (st.w === 'palm' || st.w === 'fist' ? 'hole' : 'split'); await sleep(120); await Promise.race([FX.beat({ fx: kind, kill: dead ? 1 : 0 }, t, e.art), sleep(1300)]); }
    } else if (e.k === 'evade' || e.k === 'miss') STRIKE.dodge(t, c.f * S * .2), STRIKE.paint(Object.assign(st, { x: c.x, y: c.y, S, dir: c.dir, spar: true, power: 0, elem: '', miss: true, side: 1 }));
    else {
      const bare = ['fist', 'palm'].includes(st.w) || ['fist', 'palm'].includes(STRIKE.read({}, D).w);
      STRIKE.guard({ x: c.x - c.f * S * .06, y: c.y, S, dir: c.dir, how: e.k === 'block' ? 'block' : 'parry', bare, side: 1, lv: st.lv, way: st.way }); STRIKE.recoil(t, c.f * S * (e.k === 'block' ? .05 : .02), 0, c.f); if (e.k === 'block') STRIKE.shake(scene, 5, c.dir);
      if (e.k === 'counter') { await sleep(170); const s2 = STRIKE.read({ art: '되받아치기', dmg: e.dmg }, D), K = FIGFIT.body(a.querySelector('img')); STRIKE.paint(Object.assign(s2, { x: K.x, y: K.y(.36), S: K.h, dir: c.dir + Math.PI, spar, side: 1 })); STRIKE.recoil(a, -c.f * S * .08, 0, -c.f * 3); replay(a, 'hit'); }
    }
    sync(); await sleep(hit ? 460 : 380); logLine(e, line, hit ? (mineHurt ? 'hurt' : 'gap') : ''); await sleep(readMs(line)); return;
  }
  if (e.k === 'fall' || e.k === 'rout') { sync(); logLine({ who: e.who }, line, 'fall'); await sleep(Math.max(2200, readMs(line))); return; }
  if (e.k === 'stance') { const f = fig(e.who); f && replay(f, 'settle'); logLine({ who: e.who }, line); await sleep(readMs(line)); return; }
  if (e.k === 'learn' || e.k === 'readMe') { logLine(null, `<span class="kno">${e.k === 'learn' ? '알아챘다' : '읽혔다'}</span> ${line}`); sync(); await sleep(readMs(line) + 300); return; }
  if (e.k === 'insight' || e.k === 'dono') { const p = plate('me'); p && replay(p, 'grow'); if (window.WAKE) await window.WAKE(e); else await splash(e.k === 'dono' ? '돈오' : '깨달음'); logLine({ who: 'me' }, line, 'insight'); await sleep(Math.max(3400, readMs(line) + 800)); if (B.over == null) myoRow(); return; }
  if (e.k === 'grasp') { logLine({ who: 'me' }, line, 'grasp'); await sleep(readMs(line) + 600); return; } // 작은 이해: 조용히 한 줄
  if (e.k === 'foeInsight' || e.k === 'teach') { logLine({ who: e.who }, line, e.k === 'foeInsight' ? 'insight' : ''); await sleep(Math.max(2200, readMs(line))); return; }
  if (e.k === 'item') { sync(); logLine({ who: e.who }, line); await sleep(readMs(line)); return; }
  if (e.k === 'join' || e.k === 'cut') return;
  if (e.k === 'end') return;
  if (line) { logLine(e.who ? { who: e.who, to: e.to } : null, line); await sleep(readMs(line)); }
}
async function play(evs) { for (const e of evs) await show(e); sync(); ctShow(null); }

// ---------- 내 차례 ----------
const handNote = f => { const eye = eyeOf(marked) || eyeOf(B.main) || eyeOf(Object.keys(B.fighters).find(id => eyeOf(id))), t = eye ? eye.handSay(f).replace(/\.$/, '') : ''; return t ? ' · ' + t : ''; };
function forms() {
  const o = BOUT.options(B);
  const base = o.forms.map(f => ({ n: f.n, my: (BOUT.MYO[selMyo] || {}).g || BOUT.GLYPH[f.sty], cls: famCls(selMyo), src: f, dt: `${MYW[selMyo] || ''} 친다 · ${f.pow >= 0.6 ? '깊게 든다' : f.pow >= 0.48 ? '고르게 든다' : '가볍다'}${f.t === '살' ? ' · 절초 · 내공 소모 큼' : ''}${handNote(f)}` }));
  // 나만의 수(특성·경지, bout.js SPECIAL): 가장 센 초식으로 낸다. 숨 고르기(calm)와 달아나기(flee)는 아래 단추가 맡는다
  const strong = o.forms.filter(f => !f.no).slice().sort((a, b) => b.pow - a.pow)[0];
  const sps = strong && BOUT.specialMoves ? BOUT.specialMoves(B, marked || B.main).filter(x => x.id !== 'calm' && !x.flee && !x.stance) : [];
  return base.concat(sps.map(sp => ({ n: BOUT.specialName(sp.id, strong, true), my: (BOUT.MYO[sp.myo] || BOUT.MYO.평).g, cls: famCls(sp.myo || '평'), src: strong, sp: sp.id, spMyo: sp.myo, dt: sp.tip })))
}
function refreshForms() {
  FORMS.atk = forms();
  FORMS.bag = BOUT.options(B).items.map(item=>({n:item,item,my:item==='금창약'?'柔':'剛',dt:({금창약:'상처를 싸매 출혈을 줄인다',해독단:'독기를 누른다 · 강한 독은 남을 수 있다',호심단:'흐트러진 내력을 가다듬는다',진천뢰:'터뜨려 무리를 흩는다'})[item]}));
  const bag=$('.tab[data-k=bag]'); if(bag)bag.hidden=!FORMS.bag.length;
  const fl = $('.tab[data-k="flee"]'); if (fl) fl.hidden = !BOUT.options(B).canFlee;
}
let myResolve = null;
async function mine(choice, f) {
  window.BOUT_COMMAND=null;
  busy = true; $('#cancel').hidden = true; $('#tablets').classList.add('gone'); $('#myos').classList.add('gone');
  if (choice.kind === 'atk') { const M = BOUT.MYO[choice.myo] || BOUT.MYO.평; setSeal('me', M.g, famCls(choice.myo)); }
  const evs = BOUT.act(B, choice); await play(evs);
  if (myResolve) { const r = myResolve; myResolve = null; r(); }
}
function prompt() {
  window.BOUT_COMMAND=c=>{if(!busy&&BOUT.waiting(B)==='me')mine(c);};
  if (marked && !BOUT.alive(B, marked)) mark(marked);
  busy = false; $('#tablets').classList.remove('gone');
  selMyo = bestMyo(); myoRow(); refreshForms(); ctShow(BOUT.peekX(B, selMyo, marked), `${MYW[selMyo]} 치면`);
  const q = BOUT.queue(B, 3), again = q[0] === 'me' && B.lastWho === 'me';
  say(again ? `<em>한 번 더</em> — 상대보다 먼저 움직인다 · 어떻게 칠지 고르고 할 일을 고른다` : marked ? `<em>${nameOf(marked)}</em>을 노린다 · 어떻게 칠지 고르고 할 일을 고른다` : '어떻게 칠지 고르고 할 일을 고른다');
  // 녹화 도구가 따라 누를 순서: 묘리 몇 개를 가리켜 순서 띠를 보고, 고른 묘리로 초식을 펼친다. 숨이 바닥이면 숨을 고른다
  const tg = marked || B.main && BOUT.alive(B, B.main) && B.main || BOUT.options(B).targets[0];
  const ms = BOUT.options(B).myos, si = Math.max(0, ms.findIndex(m => m.k === selMyo));
  window.NEXT = [];
  if (B.fighters.me.sta < 0.2) { window.NEXT.push('hover:.tab[data-k=stance]', 'wait:900', 'click:.tab[data-k=stance]'); return new Promise(r => myResolve = r); }
  if (marked !== tg && BOUT.options(B).targets.length > 1) window.NEXT.push(`hover:.plates-foe .plate[data-id=${tg}]`, 'wait:500', `click:.plates-foe .plate[data-id=${tg}]`, 'wait:700');
  ms.slice(0, 3).forEach((m, i) => window.NEXT.push(`hover:.my-b >> nth=${i}`, 'wait:650'));
  window.NEXT.push(`hover:.my-b >> nth=${si}`, 'wait:500', `click:.my-b >> nth=${si}`, 'wait:700', 'hover:.tab[data-k=atk]', 'wait:400', 'click:.tab[data-k=atk]', 'wait:1000', `hover:.form >> nth=${FORMS.atk.length - 1}`, 'wait:800', `click:.form >> nth=${FORMS.atk.length - 1}`);
  return new Promise(r => myResolve = r);
}
// ---------- 흐름 ----------
window.BOUT_AUTO_NOW = () => { if (B && !B.over && window.BOUT_COMMAND && BOUT.waiting(B) === 'me') window.BOUT_COMMAND(BOUT.autoChoice(B)); };
// 한 합에서 예외가 나면 그 합을 건너뛰고 잇는다. 같은 자리에서 계속 막히면 그 판을 끝내 본편으로 돌려보낸다(2026-12-22 사용자: 자동 전투가 자꾸 멈춘다)
async function loop(joins) {
  let fails = 0;
  while (!B.over) {
    try { await round(joins); fails = 0; }
    catch (err) { console.error('싸움 한 합이 멈췄다', err); busy = false; if (++fails >= 6) { B.over = true; break; } await sleep(300); }
    if (B._noWait) break;
  }
  await finale();
}
async function round(joins) {
  {
    const j = joins.find(x => !x.done && B.turn >= x.at); if (j) { j.done = 1; await enter(j); return; }
    const id = BOUT.waiting(B); if (!id) { B._noWait = true; return; }
    if (id === 'me' && (window.BOUT_AUTO && window.BOUT_AUTO.on)) { await sleep(600); await mine(BOUT.autoChoice(B)); B.lastWho = 'me'; return; }
    if (id === 'me') { await prompt(); B.lastWho = 'me'; return; }
    B.lastWho = id;
    const plan = BOUT.intent(B);
    // 나를 치는 이름 있는 상대: 기척을 보이고 받는 법을 묻는다. 무리·동료 쪽 수는 그대로 흐른다
    if (plan && plan.to === 'me' && !plan.stance && !(B.fighters[plan.who] || {}).mob && !(window.BOUT_AUTO && window.BOUT_AUTO.on)) {
      $('#myos').classList.add('gone');
      setSeal(plan.who, plan.my, famCls(plan.shown));
      say(eyeOf(plan.who) && plan.line ? `<em>${nm(plan.who)}</em>${MOVES.J(nm(plan.who), '이', '가').slice(nm(plan.who).length)} 내게 온다` : `<em>${nm(plan.who)}</em> — ${plan.tell}`); ctShow(null); replay(fig(plan.who), 'tense');
      await sleep(700);
      const g = await askGuard(plan);
      await play(BOUT.step(B, () => g));
    } else await play(BOUT.step(B));
  }
}
async function enter(j) {
  const side = j.side, m = j.m; BOUT.join(B, Object.assign({}, m, { mob: m.mob ? 5 : 0, count: m.mob ? 5 : undefined }), side);
  B.fighters[m.id].mob = !!m.mob;
  const list = Object.values(MEM).filter(x => x.side === side).map(x => x.m).concat([m]);
  await FIGFIT.load([].concat(m.mob || m.src || m.img).map(imgOf));
  layout(side, list); const f = fig(m.id); f.classList.add('enter', side === 'ally' ? 'from-l' : 'from-r'); plate(m.id).classList.add('enter');
  say(j.s || BOUT.say(B, { k: side === 'foe' ? 'cut' : 'join', who: m.id })); sync(); ctShow(null); await sleep(1900);
}
async function finale() {
  const r = BOUT.result(B), word = r.mutual ? '함께 쓰러졌다' : r.dead ? '죽었다' : { 대승: '크게 이겼다', 승: '이겼다', 신승: '간신히 이겼다', 패: '졌다', 대패: '크게 졌다', 무승부: '승부를 가르지 못했다' }[r.stage] || '';
  const lost9 = /패$/.test(r.stage) && !r.fled, w9 = r.wound || {}; say(`싸움이 끝났다 — <em>${word}</em>${lost9 ? B.fighters.me.sta < .25 ? '. 숨이 바닥나 더는 받을 수 없었다.' : w9.lv >= 2 ? `. 다친 ${w9.part}${(w9.part.charCodeAt(w9.part.length - 1) - 0xac00) % 28 ? '이' : '가'} 말을 듣지 않았다.` : '' : ''}`); $('#tablets').classList.add('gone'); $('#myos').classList.add('gone'); $('#order').hidden = true;
  const card = document.createElement('div'); card.className = 'endcard';
  const gain = (r.insights || []).map(x => x.myo === 'read' ? '수읽기가 깊어졌다' : `${({ 평: '고르게 치는 법', 쾌: '빠르게 치는 법', 강: '힘으로 치는 법', 중: '무게를 싣는 법', 유: '흘리며 치는 법', 변: '허초를 쓰는 법', 환: '잔상을 남기는 법' })[x.myo] || '싸우는 법'}을 ${x.unlock ? '깨쳤다' : '더 깊이 알았다'}`).concat(r.dono ? ['돈오'] : []);
  card.innerHTML = `<b>${word}</b><small>${r.mutual ? '서로의 마지막 수가 함께 닿았다' : r.dead ? '상대의 칼이 숨통을 끊었다' : r.hurt.length ? r.hurt.join('·') + '을 다쳤다' : r.conditions.poison?'독이 몸에 남아 있다':r.conditions.internal?'내상이 남아 있다':r.hp > .7 ? '몸은 멀쩡하다' : '숨이 가쁘다'}</small>${gain.length ? `<small class="gain">${gain.join(' · ')}</small>` : ''}<button id="endGo">${LIVE ? '돌아간다' : '처음부터 다시'}</button>`;
  document.body.appendChild(card); requestAnimationFrame(() => card.classList.add('in'));
  window.DONE = true; window.NEXT = null;
  // 자동 전투 중이면 끝 카드를 잠시 보여 주고 본편으로 돌아간다(간 화면과 같게). 단추를 기다리면 자동 전투가 멈춘 것처럼 보였다(2026-12-23 배포본 시험)
  await new Promise(res => { $('#endGo').onclick = res; if (!LIVE || (window.BOUT_AUTO && window.BOUT_AUTO.on)) setTimeout(res, 3200 / (window.BOUT_SPEED || 1)); });
  if (LIVE) parent.postMessage({ type: 'bout-result', result: Object.assign({}, r, { log: window.BOUT_LOG.slice() }) }, '*'); else location.reload();
}
// ---------- 시작 ----------
async function start(spec, joins, bg) {
  B = BOUT.create(spec);
  for (const f of Object.values(B.fighters)) if (f.mob && f.mobImgs) f.mobImgs = f.mobImgs;
  $$('.fig').forEach(f => f.parentNode.removeChild(f)); $('#platesFoe').innerHTML = ''; $('#platesAlly').innerHTML = '';
  for (const id in ST) delete ST[id]; for (const id in EYES) delete EYES[id];
  if (bg) $('.bg').style.backgroundImage = `url(${bg})`;
  const asM = f => Object.assign({}, f, { mob: f.mobImgs || (f.mob ? f.srcs : null) });
  const srcsOf = f => [].concat(f.mobImgs || (f.mob ? f.srcs || [] : f.src || f.img || [])).map(imgOf);
  await FIGFIT.load(Object.values(B.fighters).flatMap(srcsOf));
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
