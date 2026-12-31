// 연의 재생기: yeon-core 의 컷 목록을 세 가지 판으로 보여 준다.
//  page  — 만화 한 쪽에 컷이 하나씩 붙고(격자가 늘어난다), 셋이 차면 쪽을 넘긴다. 타격 컷은 쪽 전체가 흔들린다.
//  scroll — 세로 웹툰. 컷이 아래로 이어 붙고 화면이 따라 내려간다. 효과음이 칸 밖으로 튀어나온다.
//  one   — 한 컷이 화면을 가득 채운 뒤 아래 필름 띠로 줄어든다.
(() => {
const LIVE = new URLSearchParams(location.search).has('live');
if (!window.YEON && !LIVE) { location.replace(location.pathname + '?sc=duel'); return; }
if (LIVE) {   // 게임이 명세를 보내 줄 때까지 기다린다
  addEventListener('message', e => { const d = e.data || {}; if (d.type === 'bout-spec' && !window.YEON) { window.YEON = YEON_MAKE(liveCast(d.spec)); main(d.spec, []); } });
  parent.postMessage({ type: 'bout-ready' }, '*');
} else { const { spec, joins } = BOUT_CAST(YEON.C, CAST.key); main(spec, joins); }
// 명세를 연의가 읽는 장면 모양으로
function liveCast(s) {
  const m = f => ({ id: f.id || 'me', n: f.n, img: f.src || f.img, rk: f.rk, hs: f.hs, mob: f.mob ? f.mobImgs || [f.src || f.img, f.src || f.img, f.src || f.img] : null });
  return { place: s.place || '', line: s.line || '', bg: s.bg || '', ally: [m(Object.assign({ id: 'me' }, s.me)), ...(s.allies || []).map(m)], foe: s.foes.map(m), beats: [] };
}
function main(spec, joins) {
const Y = window.YEON, MODE = window.YEON_MODE || 'page';
const $ = s => document.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms / (window.BOUT_SPEED || 1))); // 배속(auto.js)
let pace = 1;
document.body.classList.add('m-' + MODE);

// ---------- 위 막대: 방침 · 넘김 · 전체 보기 · 기록 ----------
const POL = ['몰아친다', '버틴다', '흘린다'];
const bar = document.createElement('nav'); bar.className = 'ybar';
bar.innerHTML = `<a class="yb back" href="../../">여섯 전투</a><span class="ytitle">${Y.C.place || ''}</span><span class="sp"></span>
  <button class="yb pol" id="pol"><i>방침</i>${POL[0]}</button><button class="yb" id="pace">넘김 보통</button><button class="yb" id="all">전체 보기</button><button class="yb" id="rec">기록</button>`;
// 자동·빠르기·초식 단추(auto.js)를 같은 줄에 세운다. 따로 떠 있을 때는 이 막대의 단추를 덮었다(2026-12-31)
if (window.BOUT_TOOLS) bar.insertBefore(window.BOUT_TOOLS, bar.querySelector('#pol'));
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
  return new Promise(r => {window.BOUT_COMMAND=c=>{window.BOUT_COMMAND=null;r({statusChoice:c});}; d.querySelectorAll('.choice').forEach(b => b.onclick = () => {window.BOUT_COMMAND=null;d.querySelectorAll('.choice').forEach(x => x.classList.toggle('picked', x === b)); r(b.dataset.cat); });});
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

// ---------- 흐름: 판정기가 정한 차례대로 컷을 낸다 ----------
const B = BOUT.create(spec); const MV = window.MOVES ? MOVES.mem(B, B.main) : null;
async function showCut(c) {
  const d = make(c); await place[MODE](d, c);
  requestAnimationFrame(() => d.classList.add('in'));
  Y.log.add(c);
  await strike(d, c);
  return d;
}
// 판정기 사건을 연의 컷의 사건 모양으로
function beat(e) {
  const s = (MV && MV.say(e)) || BOUT.say(B, e);
  if (['hit', 'break', 'slip'].includes(e.k)) { const toMe = e.to === 'me' || (B.fighters[e.to] && B.fighters[e.to].side !== 'foe'); return { k: e.maim ? 'maim' : toMe ? 'hurt' : 'hit', who: e.who, to: e.to, art: e.art, s, fx: e.dmg >= .2 || e.kill >= 2 ? e.fx || null : null }; }
  if (['block', 'parry', 'evade'].includes(e.k)) { const toMe = B.fighters[e.to] && B.fighters[e.to].side !== 'foe'; return { k: toMe ? 'hurt' : 'hit', soft: e.k, who: e.who, to: e.to, art: e.art, s }; }
  if (e.k === 'fall' || e.k === 'rout') return { k: 'fall', who: e.by || lastBy, to: e.who, art: e.art, s };
  if (['condition','conditionEnd','drain','insight','foeInsight'].includes(e.k)) { const w = e.who || 'me'; return { k: 'swap', who: w, to: e.to && e.to !== w ? e.to : w === 'me' ? B.main : 'me', s }; } // 상대에게 생긴 상태를 그릴 때 같은 사람이 둘로 섰다(2026-12-31)
  if (e.k === 'flee') return { k: 'flee', who: 'me', s };
  return null;
}
let lastBy = 'me';
const POLW = { 몰아친다: '강공', 버틴다: '보통', 흘린다: '속공' }, POLR = { 몰아친다: null, 버틴다: '막기', 흘린다: '흘리기' };
const pol = () => $('#pol').lastChild.textContent;
// 내 차례의 고비: 공격·방어·회피. 공격은 판정 예고 없이 어디를 어떤 수법으로 왜 치는지 적는다(2026-12-14, draft/moves.js)
function haltCut() {
  const me = B.fighters.me, tg = B.fighters[B.main] && B.fighters[B.main].alive ? B.fighters[B.main] : BOUT.options(B).targets.map(id => B.fighters[id])[0];
  const fs = BOUT.options(B).forms, seen = BOUT.seenOf(B, tg.id).sty, good = fs.find(f => seen && BOUT.styleMul(f.sty, seen) > 1) || fs[0];
  const w = POLW[pol()], end = tg.hp < .3 || (tg.mob && tg.count <= 1);
  const h = Y.halt({ k: end ? 'fall' : 'hit', who: 'me', to: tg.id, art: good.n });
  const J = n => n + ((n.charCodeAt(n.length - 1) - 0xac00) % 28 ? '이' : '가');
  const body = BOUT.statusOf(B,'me').slice(0,2).join(' · ');
  const line = end ? `${J(tg.n)} 비틀거린다. 끝낼 틈이다.` : me.hp < .35 ? '숨이 턱에 찬다. 어떻게 할까.' : B.lastHit === 'me' ? `${J(tg.n)} 칼을 되돌리기 전이다. 어떻게 할까.` : BOUT.queue(B, 2)[1] === 'me' ? '내 칼이 먼저 돈다. 한 번 더 들어갈 틈이 있다.' : `${J(tg.n)} 자세를 고쳐 잡는다. 어떻게 할까.`;
  h.html = h.html.replace(/<p class="nar">[\s\S]*?<\/p>/, `<p class="nar">${body ? body+'. ' : ''}${line}</p>`);
  const mk0 = BOUT.W2M[w] || '평', mk = BOUT.owned(me, mk0) ? mk0 : '평', mv = MV && !tg.mob ? (MV.begin(), MV.line(good, mk, MV.pickAt(MOVES.GRP[mk], new Set(), end), end ? { intent: '단번에 끝을 낸다' } : {})) : null;
  if (MV && MV.thought) h.html = h.html.replace(/<p class="nar">/, `<p class="nar">${MV.thought} `);
  h.choices = [{ cat: '공격', t: mv ? mv.name : `「${good.n}」로 ${tg.n} 무리를 친다`, s: mv ? mv.sub : `${w}` },
    { cat: '방어', t: '칼을 세워 받는다', s: '크게 줄인다 · 무거운 수엔 깨진다' },
    { cat: '회피', t: me.hp < .3 && spec.canFlee ? '틈을 보아 빠진다' : '옆으로 비킨다', s: me.hp < .3 && spec.canFlee ? '싸움은 진 것이 된다' : '빠르기 싸움 · 차례가 빨리 돌아온다' }];
  const re = mv && !end ? MV.reopens(k => BOUT.owned(me, k), good, good, new Set([mv.at]))[0] : null;
  if (re) h.choices.splice(1, 0, { cat: '다시', t: re.name, s: re.sub });
  const item=BOUT.aidFor(B);if(item)h.choices.push({cat:'용약',t:item+'을 쓴다',s:'품속의 약을 쓴다. 그사이 상대가 움직인다.'});
  return { h, tg, good, w, item, mv, mk, re };
}
window.BOUT_AUTO_NOW = () => { if (B && !B.over && window.BOUT_COMMAND && BOUT.waiting(B) === 'me') window.BOUT_COMMAND(BOUT.autoChoice(B)); };
async function run() {
  for (const c of Y.opening()) { await showCut(c); await sleep(1900 * pace); }
  let ji = 0;
  while (!B.over) {
    const j = joins[ji]; if (j && B.turn >= j.at) { ji++; BOUT.join(B, Object.assign({}, j.m, { mob: j.m.mob ? 5 : 0, count: j.m.mob ? 5 : undefined }), j.side); B.fighters[j.m.id].mob = !!j.m.mob; Y.M[j.m.id] = j.m; (j.side === 'foe' ? Y.C.foe : Y.C.ally).push(j.m); await showCut(Y.cut({ k: j.side === 'foe' ? 'cut' : 'join', [j.side === 'foe' ? 'foe' : 'ally']: j.m, s: j.s })); await sleep(1900 * pace); continue; }
    const id = BOUT.waiting(B); if (!id) break;
    let evs, cat = null;
    if (id === 'me' && (window.BOUT_AUTO && window.BOUT_AUTO.on)) { await sleep(500 * pace); const c = BOUT.autoChoice(B); cat = c.kind === 'atk' ? '공격' : null; evs = BOUT.act(B, c); }
    else if (id === 'me') {
      const H = haltCut(), d = await showCut(H.h); cat = await ask(d); window.NEXT = null; await sleep(420); d.classList.add('decided');
      const flee = cat === '회피' && B.fighters.me.hp < .3 && spec.canFlee;
      if (cat === '다시') { cat = '공격'; H.mv = H.re; H.good = H.re.form; H.mk = H.re.myo; }
      if (cat === '공격' && MV) MV.aim(H.mv);
      evs = BOUT.act(B, cat?.statusChoice?cat.statusChoice:cat==='용약'?{kind:'item',item:H.item}:cat === '공격' ? { kind: 'atk', form: H.good, weight: H.w, myo: H.mk, target: H.tg.id, spot: H.mv && H.mv.part || undefined } : cat === '방어' ? { kind: 'guard', guard: '막기' } : flee ? { kind: 'flee' } : { kind: 'evade' });
      if (cat === '공격' && MV && H.mv) MV.record({ kind: 'atk', form: H.good, myo: H.mk }, H.mv, evs);
    } else evs = (window.BOUT_AUTO && window.BOUT_AUTO.on) ? BOUT.step(B) : BOUT.step(B, () => POLR[pol()]);
    let first = true;
    for (const e of evs) {
      if (e.k === 'hit' || e.k === 'break' || e.k === 'slip') { lastBy = e.who; B.lastHit = e.who; }
      const b = beat(e); if (!b) { if (e.k === 'stance') { const c = Y.cut({ k: 'swap', who: 'me', to: B.main, s: BOUT.say(B, e) }); await showCut(c); await sleep(1500 * pace); } continue; }
      const c = first && cat ? Y.result(b, cat === '공격' ? '' : cat) : Y.cut(b); first = false;
      if (MODE === 'page' && cat && c === undefined) continue;
      await showCut(c); await sleep((c.impact ? 2300 : 1800) * pace);
    }
  }
  Y.log.save();
  const r = BOUT.result(B), word = r.dead ? '죽었다' : { 대승: '크게 이겼다', 승: '이겼다', 신승: '간신히 이겼다', 패: '졌다', 대패: '크게 졌다', 무승부: '승부를 가르지 못했다' }[r.stage] || '판이 끝났다';
  const end = document.createElement('div'); end.className = 'yend';
  end.innerHTML = `<b>${word}</b><button class="yb" id="endAll">전체 보기</button><button class="yb" id="again">${LIVE ? '돌아간다' : '처음부터'}</button>`;
  document.body.appendChild(end); document.body.classList.add('ended'); requestAnimationFrame(() => end.classList.add('in'));
  window.DONE = true; window.NEXT = null;
  $('#endAll').onclick = () => Y.openLog('now');
  const blog = Y.log.cur.map(c => String(c.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() + (c.choices ? ` [고를 수 있던 수: ${c.choices.map(x => x.t).join(' · ')}]` : '')).filter(Boolean);
  $('#again').onclick = () => LIVE ? parent.postMessage({ type: 'bout-result', result: Object.assign({}, r, { log: blog }) }, '*') : location.reload();
  if (navigator.webdriver && !LIVE) { await sleep(1800); Y.openLog('now'); const s = $('.ylog-strip'); for (let i = 0; i < 14; i++) { await sleep(260); s.scrollBy({ top: 260, behavior: 'smooth' }); } await sleep(1200); location.reload(); }
}
run();
}
})();
