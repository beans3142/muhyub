// 찾아가기와 길의 화면(2026-12-26 사용자: 찾아가기가 너무 힘들다, 지도로 옮기는 것도 길을 따라 몇 달 동안). 규칙은 v2/engine/journey.js(LIFE.GO)가 맡고 여기서는 묻고 보인다.
//  WAY.act(P, n)    사람 줄 끝의 단추 하나. 같은 고을이면 바로 찾아가고, 멀면 길 고르기를 편다. 안 되면 까닭을 적는다
//  WAY.plan(P, to)  길 고르기: 어디를 지나 몇 달, 걸어서와 말로
//  WAY.strip(P)     지금 걸린 일: 곧 찾아갈 사람, 곧 떠날 길, 걷고 있는 길. 물리거나 되돌아간다
//  WAY.stage(P)     걷는 동안 이야기 자리에 펴는 지도. 달마다 한 걸음씩 길을 따라 움직인다. 시간을 붙들지 않는다
/* global P_, L, Game, esc, $, pane, tabs, story, cur, portrait, imgTag, PLACES2, WMAP, ageText, moWord, bar, isMobile, setTab, tab, STORY_TAB */
(function (G) {
'use strict';
const W = G.WAY = {}, GO = () => L.GO, nm = id => (PLACES2[id] || {}).n || '', J = (w, j) => L._in.J(w, j);
let open = null; // 길 고르기를 편 사람이나 고을: 'n:번호' | 'p:고을'
W.at = () => { if (!open) return null; if (open[0] === 'p') return open.slice(2); const P = P_(), n = P.bonds.find(b => 'n:' + b.id === open), v = n && L.GO.visit(P, n); return v ? v.at || null : null; }; // 길을 펴 둔 고을
W.opened = k => open === k; W.reset = () => { open = null; };
const left = P => L.RP.visitsLeft(P), cnt = n => ['', '한', '두', '세', '네'][n] || L.nativeN(n);

// ---------- 단추 ----------
W.act = function (P, n) {
  if (P.rpWant === n.id || P.pendingTravel && P.pendingHow && P.pendingHow.visit === n.id) return `<button type="button" class="wy-b on" data-way="cancel">그만둔다<small>${P.rpWant === n.id ? '곧 찾아간다' : '곧 떠난다'}</small></button>`;
  if (P.road) return P.road.visit === n.id && !P.road.back ? '<span class="wy-no">만나러 가는 길이다</span>' : ''; const v = GO().visit(P, n); if (!v.ok) return v.why && v.why !== GO().hold(P) ? `<span class="wy-no">${esc(v.why)}</span>` : '';
  const word = v.foe ? '마주한다' : '찾아간다'; if (v.kind === 'near') return `<button type="button" class="wy-b" data-way="visit" data-n="${n.id}">${word}</button>`;
  const pl = GO().plan(P, v.at, { round: true }), k = 'n:' + n.id; return `<button type="button" class="wy-b far${open === k ? ' on' : ''}" data-way="open" data-k="${k}" aria-expanded="${open === k}">${word}<small>${pl.mo < 1 ? '며칠 길' : `가는 데 ${pl.word}`}</small></button>`;
};
W.plan = function (P, to, n) { // 걸어서와 말로. 돌아오는 길까지 든다고 적는다
  const why = GO().why(P, to); if (why) return `<div class="wy-plan"><p class="wy-no">${esc(why)}</p></div>`;
  const pl = GO().plan(P, to, { round: !!n }), via = pl.via, many = via.length > 4 ? [via[0], via[1], via[via.length - 1]] : via, mo = m => n ? (m < 1 ? '며칠이면 다녀온다' : `오가는 데 ${GO().word(m * 2)}`) : m < 1 ? '며칠이면 닿는다' : `${GO().word(m)} 걸린다`, a = ` data-to="${to}"${n ? ` data-n="${n.id}"` : ''}`;
  return `<div class="wy-plan"><p>${esc(nm(P.place))}에서 ${esc(nm(to))}까지${many.length ? `. ${esc(many.join(', '))}${via.length > 4 ? ' 들을' : J(many[many.length - 1], '을를').slice(many[many.length - 1].length)} 지난다` : ''}.${n && pl.mo ? ' 만나고 나면 온 길로 돌아온다.' : ''}</p>
    <div class="wy-go"><button type="button" class="wy-b" data-way="go"${a}>걸어간다<small>${mo(pl.mo)}${pl.cost ? ` · ${esc(L.money(Math.round(pl.cost)))}` : ''}</small></button>${pl.horse ? P.wealth >= pl.horse.cost ? `<button type="button" class="wy-b" data-way="go" data-horse="1"${a}>말을 빌린다<small>${mo(pl.horse.mo)} · ${esc(L.money(Math.round(pl.horse.cost)))}</small></button>` : `<span class="wy-no">말을 빌리기에는 ${esc(L.money(Math.ceil(pl.horse.cost - P.wealth)))} 모자란다</span>` : ''}</div></div>`;
};
W.placeBtn = function (P, to) { // 지도의 고을 카드
  if (to === P.place && !P.road) return '<span class="wy-no">지금 있는 곳</span>'; if (P.pendingTravel === to && !(P.pendingHow || {}).visit) return `<button type="button" class="wy-b on" data-way="cancel">그만둔다<small>곧 떠난다</small></button>`;
  const why = GO().why(P, to); if (why) return `<span class="wy-no">${esc(why)}</span>`; const pl = GO().plan(P, to), k = 'p:' + to; return `<button type="button" class="wy-b far${open === k ? ' on' : ''}" data-way="open" data-k="${k}" aria-expanded="${open === k}">떠난다<small>${pl.mo < 1 ? '며칠 길' : pl.word}</small></button>`;
};
const when = W.when = (v = '간다') => Game.paused ? `시간이 멈춰 있다. <button type="button" class="wy-l" data-way="run">흐르게 한다</button>` : cur ? `지금 일을 마치면 ${v}.` : `이달 안에 ${v}.`;
W.strip = function (P, o = {}) {
  const V = GO().view(P); if (V) return `<div class="wy-strip road"><b>${V.back ? `${esc(J(nm(V.to), '으로'))} 돌아가는 길` : V.who ? `${esc(J(V.who.name, '을를'))} 만나러 가는 길` : `${esc(J(nm(V.to), '으로'))} 가는 길`}</b><span>지금 ${esc(nm(V.place))}. 닿기까지 ${V.word}.</span>${W.turns(V)}</div>`;
  const n = P.bonds.find(b => b.id === (P.rpWant || P.pendingTravel && (P.pendingHow || {}).visit));
  if (P.rpWant && n) return `<div class="wy-strip"><b>${esc(J(n.name, '을를'))} 찾아가기로 했다</b><span>${when()}</span><button type="button" class="wy-l" data-way="cancel">그만둔다</button></div>`;
  if (P.pendingTravel) { const pl = GO().plan(P, P.pendingTravel), mo = P.pendingHow && P.pendingHow.horse && pl.horse ? pl.horse.mo : pl.mo; return `<div class="wy-strip"><b>${n ? `${esc(J(n.name, '을를'))} 만나러 ` : ''}${esc(J(nm(P.pendingTravel), '으로'))} 떠나기로 했다</b><span>${mo < 1 ? '며칠 길이다' : `가는 데 ${GO().word(mo)}`}. ${when()}</span><button type="button" class="wy-l" data-way="cancel">그만둔다</button></div>`; }
  const hold = P.age >= 10 && GO().hold(P); if (hold) return `<div class="wy-strip"><b>먼 길은 나서지 못한다</b><span>${esc(hold)}.${GO().visit && !P.jail && !P.captivity && !P.closed && left(P) ? ' 같은 고을 사람은 만날 수 있다.' : ''}</span></div>`; if (o.quiet || P.age < 10) return ''; const k = left(P); return `<div class="wy-strip calm"><span>${k ? `올해 ${cnt(k)} 번 더 찾아갈 수 있다` : '올해는 더 찾아갈 틈이 없다'}</span></div>`;
};
W.turns = V => `<span class="wy-t">${V.back ? '' : `<button type="button" class="wy-l${V.turn === 'back' ? ' on' : ''}" data-way="back">${V.turn === 'back' ? '계속 간다' : '되돌아간다'}</button>`}<button type="button" class="wy-l${V.turn === 'stay' ? ' on' : ''}" data-way="stay">${V.turn === 'stay' ? '계속 간다' : `${esc(nm(V.place))}에 머문다`}</button></span>`;
W.after = w => bigAfter(w); // 큰 지도(ui/mapui.js)
W.gone = () => redraw('visit'); // 다른 화면에서 찾아가기로 했을 때(ui/bagui.js)
const redraw = w => { if ((w === 'go' || w === 'visit') && isMobile() && tab !== STORY_TAB) { if (W.after) W.after(w); return setTab(STORY_TAB); }
  if (document.activeElement && document.activeElement.blur && /INPUT/.test(document.activeElement.tagName)) document.activeElement.blur(); pane(); tabs(); if (!cur) story(); if (W.after) W.after(w);
  if (w === 'open' && open) document.querySelectorAll('#pane .wy-plan, #bigmap .wy-plan').forEach(x => x.scrollIntoView({ block: 'nearest' })); }; // 맨 아래 줄에서 펴도 길 고르기가 보인다
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-way]'); if (!b || typeof Game === 'undefined' || !Game.P) return; e.preventDefault(); e.stopPropagation();
  const P = Game.P, w = b.dataset.way, id = b.dataset.n;
  if (w === 'open') open = open === b.dataset.k ? null : b.dataset.k;
  else if (w === 'visit') { L.RP.want(P, id); open = null; }
  else if (w === 'go') { if (id) L.RP.want(P, id, { horse: !!b.dataset.horse }); else GO().set(P, b.dataset.to, { horse: !!b.dataset.horse }); open = null; }
  else if (w === 'cancel') GO().cancel(P);
  else if (w === 'back' || w === 'stay') GO().turn(P, w);
  else if (w === 'skip') Game.roadSkip = true;
  else if (w === 'run') { Game.paused = false; bar(); if (isMobile() && tab !== STORY_TAB) return setTab(STORY_TAB); }
  redraw(w);
}, true);

// ---------- 걷는 동안의 지도 ----------
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = null, raf = 0;
W.off = () => { const h = document.getElementById('wayStage'), st = document.getElementById('stage'); if (h) h.remove(); if (st) st.classList.remove('onroad'); S = null; cancelAnimationFrame(raf); };
function at(track, d) { // 길 위의 거리 d에 있는 점
  const { pts, seg } = track; let k = 0; while (k < seg.length - 2 && seg[k + 1] <= d) k++; const t = seg[k + 1] > seg[k] ? Math.min(1, (d - seg[k]) / (seg[k + 1] - seg[k])) : 1, l = pts[k], x = t * (l.length - 1), i = Math.min(l.length - 2, Math.floor(x)), u = x - i;
  return [l[i][0] + (l[i + 1][0] - l[i][0]) * u, l[i][1] + (l[i + 1][1] - l[i][1]) * u, k, t];
}
function mark(d) { const [x, y, k, t] = at(S.track, d); S.me.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`); const done = S.track.pts.slice(0, k).flat().concat(S.track.pts[k].slice(0, Math.floor(t * (S.track.pts[k].length - 1)) + 1), [[x, y]]); S.trod.setAttribute('d', 'M' + done.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')); }
W.stage = function (P) { // story()가 부른다. 길 위이고 떠 있는 일이 없을 때만 편다
  const V = GO() && GO().view(P), st = document.getElementById('stage'); if (!V || cur || !st || st.classList.contains('history-open')) { W.off(); return false; }
  const key = V.ids.join() + V.back, host0 = document.getElementById('wayStage');
  if (!S || S.key !== key || !host0) {
    W.off(); const h = document.createElement('div'); h.id = 'wayStage'; h.setAttribute('role', 'img'); st.prepend(h); st.classList.add('onroad'); const r = h.getBoundingClientRect(), as = Math.max(0.7, (r.width || 800) / (r.height || 420)), M = L.mapData(P), pts = V.ids.map(id => PLACES2[id]);
    if (M.sight) for (const p of pts) M.sight.push({ x: p.x, y: p.y, r: 22 }); M.marked = M.places.filter(p => V.ids.includes(p.id)); M.road = null; M.pending = null; M.people = (M.people || []).filter(x => x.at === V.to && V.who && x.n.id === V.who.id);
    const pad = 24, x0 = Math.min(...pts.map(p => p.x)) - pad, x1 = Math.max(...pts.map(p => p.x)) + pad, y0 = Math.min(...pts.map(p => p.y)) - pad, y1 = Math.max(...pts.map(p => p.y)) + pad; let w = Math.max(90, x1 - x0), H = Math.max(70, y1 - y0); if (w / H < as) w = H * as; else H = w / as;
    h.innerHTML = WMAP.render(M, { box: { x0: (x0 + x1) / 2 - w / 2, y0: (y0 + y1) / 2 - H / 2, W: w, H }, view: 'land', quiet: true }); const svg = WMAP.mount(h, {}); if (!svg) return false;
    const track = { pts: WMAP.roadPts(V.ids), seg: V.cum }, all = track.pts.flat();
    svg.insertAdjacentHTML('beforeend', `<g class="wy-over"><path class="wy-r0" d="M${all.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}" vector-effect="non-scaling-stroke"/><path class="wy-r1" vector-effect="non-scaling-stroke"/><g class="wy-me"><g class="sc"><path d="M0 0L-7 -10H7Z" fill="#c4261a"/><circle cy="-27" r="21" fill="#c4261a"/><foreignObject x="-18" y="-45" width="36" height="36"><div xmlns="http://www.w3.org/1999/xhtml" class="wm-face">${imgTag(portrait(P), '', true)}</div></foreignObject></g></g></g>`);
    S = { key, track, me: svg.querySelector('.wy-me'), trod: svg.querySelector('.wy-r1'), d: Math.max(0, V.at - (V.d / 60)) }; mark(S.d);
  }
  document.getElementById('wayStage').setAttribute('aria-label', `${nm(V.ids[0])}에서 ${nm(V.to)}까지 가는 길. 지금 ${nm(V.place)}`);
  if (S.to !== V.at) { S.to = V.at; const from = S.d, to = V.at, t0 = performance.now(), ms = calm() ? 0 : Math.min(1200, W.month * (Game.auto ? 0.5 : 1) / Math.max(1, Game.speed || 1)); cancelAnimationFrame(raf); if (ms < 60) { S.d = to; mark(to); } else { const step = t => { if (!S) return; const u = Math.min(1, (t - t0) / ms); S.d = from + (to - from) * u; mark(S.d); if (u < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); } }
  return true;
};
W.month = 1200; // 길 위의 한 달(한 배에서). ui/core.js 진행기가 이만큼 쉰다. 빠르기를 올리면 그만큼 줄고 「건너뛰기」면 쉬지 않는다
W.line = function (P) { // 대화 자리에 적는 지금 형편
  const V = GO().view(P); if (!V) return ''; const X = V.ids.slice(V.k + 1, -1).map(nm), who = V.who && !V.back;
  return `<div class="scene-kicker">${ageText(P.age)} · ${esc(moWord(P.month))} · ${esc(nm(V.place))}</div><div class="scene-line">${V.back ? `${esc(J(nm(V.to), '으로'))} 돌아가는 길이다.` : who ? `${esc(J(V.who.name, '을를'))} 만나러 ${esc(J(nm(V.to), '으로'))} 가는 길이다.` : `${esc(J(nm(V.to), '으로'))} 가는 길이다.`} 닿기까지 ${V.word}${X.length ? `. 앞으로 ${esc(X.slice(0, 3).join(', '))}${X.length > 3 ? ' 들을' : J(X[X.length - 1], '을를').slice(X[X.length - 1].length)} 지난다` : ''}.</div><div class="wy-ctl">${Game.roadSkip ? '' : '<button type="button" class="wy-l" data-way="skip">건너뛰기</button>'}${W.turns(V)}</div>`;
};
const css = document.createElement('style'); css.textContent = `
.wy-b{appearance:none;border:0;border-radius:4px;background:#8f2a1d;color:#fff8ea;font:700 13.5px/1.25 "Noto Sans KR",sans-serif;padding:8px 13px;min-height:40px;cursor:pointer;white-space:nowrap;text-align:center}.wy-b small{display:block;margin-top:2px;font:500 11.5px/1.2 "Noto Sans KR",sans-serif;color:#f1d9c0}
.wy-b.far{background:#3a3126}.wy-b.far small{color:#d9c9a6}.wy-b.on{background:#f3e6c8;color:#5a2a1a;box-shadow:inset 0 0 0 1px #b99565}.wy-b.on small{color:#7a5a3a}.wy-b:not(.on):hover{filter:brightness(1.12)}.wy-b:focus-visible,.wy-l:focus-visible{outline:2px solid #c8961e;outline-offset:2px}
.wy-no{font:500 12.5px/1.45 "Noto Sans KR",sans-serif;color:#7b6c56;word-break:keep-all;text-align:right}
.wy-l{appearance:none;border:1px solid #b9a37c;border-radius:4px;background:#fffaf0;color:#4a3a26;font:600 12.5px/1.2 "Noto Sans KR",sans-serif;padding:7px 11px;min-height:34px;cursor:pointer;white-space:nowrap}.wy-l.on{background:#8f2a1d;border-color:#8f2a1d;color:#fff8ea}
.wy-plan{margin:2px 0 10px;padding:10px 12px;background:#fff8e8;border:1px solid #e0cc9e;border-radius:6px}.wy-plan p{margin:0 0 8px;font:14px/1.6 "Noto Sans KR",sans-serif;color:#4a3d2c;word-break:keep-all;text-align:left}.wy-plan p.wy-no{margin:0}.wy-go{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.wy-go .wy-b{flex:1 1 130px}
.wy-strip{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:0 0 10px;padding:9px 12px;background:#fff3d8;border:1px solid #e0c480;border-radius:6px;font:13.5px/1.5 "Noto Sans KR",sans-serif;color:#4a3d2c;word-break:keep-all}.wy-strip b{color:#7a2a1a;flex:1 1 auto}.wy-strip>span{flex:1 1 100%;order:2}.wy-strip>.wy-t{order:3}.wy-strip.calm{background:none;border:0;padding:0 0 4px;margin:0;color:#6d5f4a}
.wy-t{display:flex;gap:6px;flex-wrap:wrap}
#stage.onroad>#sceneArt{display:none}#wayStage{position:absolute;inset:0;z-index:0;overflow:hidden;background:#d8cba6}#wayStage svg.wm{width:100%;height:100%;display:block}
svg.wm .wy-r0{fill:none;stroke:#8e1f14;stroke-width:3;stroke-dasharray:2 8;stroke-linecap:round;opacity:.75}svg.wm .wy-r1{fill:none;stroke:#b8321f;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
.mp-go{margin:8px 0 4px}.wrow .wr-a{margin-left:auto;flex:none;max-width:120px;text-align:right}
.wy-ctl{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
@media(max-width:700px){.wy-b{min-height:44px;padding:8px 12px}.wy-l{min-height:42px}}`; document.head.append(css);
})(window);
