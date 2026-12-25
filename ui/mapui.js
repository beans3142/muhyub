// 지도 탭과 큰 지도 창(v3 세력 지도). 그림은 ui/worldmap.js(WMAP), 자료는 LIFE.mapData가 맡는다.
// v2/index.html과 index.html이 같이 쓴다. 이 파일의 함수는 쪽 스크립트의 P_·L·esc·$·mapSel·mapAll·pane·tabs·PLACE_T를 부를 때 쓴다.
// 설계: docs/v3-world-map-design.md 7~10장
/* global P_, L, esc, $, mapSel, mapAll, pane, tabs, PLACE_T, WMAP */
const SIDE_NAME = { 정: '정파', 사: '사파', 마: '마도', 관: '관부', 중: '중립', 암: '암중' };
const VIEW_NAME = { fac: '세력', side: '정사마', rel: '내 처지', name: '이름 닿는 곳' };
const viewsOf = M => Object.entries(VIEW_NAME).filter(([k]) => k !== 'name' || (M.infl || []).length); // 이름 닿는 곳은 ver 2에서 열두 살부터
const Jx = (w, p) => (L._in && L._in.J ? L._in.J(w, p) : w);
// 고을마다 쥔 세력으로 범례 목록을 만든다(땅이 넓은 순, 내 소속이 먼저)
function mapFacList(M, owners) {
  const land = {}; for (const p of M.places) { const f = owners ? owners[p.id] : p.own; if (f) land[f] = (land[f] || 0) + 1; }
  const out = Object.keys(land).map(id => Object.assign({ land: land[id] }, M.facs[id] || L.mapFacInfo(P_(), id))).filter(f => f && f.n);
  for (const id of M.mine || []) if (M.facs[id] && !out.some(f => f.id === id)) out.push(Object.assign({ land: 0 }, M.facs[id]));
  return out.sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || b.land - a.land);
}
function mapView(P, o = {}) {
  const M = L.mapData(P), here = M.places.find(p => p.id === M.here), sel = o.sel ? M.places.find(p => p.id === o.sel) : null;
  const dist = p => here ? Math.hypot(p.x - here.x, p.y - here.y) : 0;
  const marked = M.places.filter(p => p.mark && p.id !== M.here).sort((a, b) => dist(a) - dist(b));
  M.marked = marked;
  const box = o.box || WMAP.fitBox(M, !!o.all, o.aspect || 1.45);
  const facs = mapFacList(M).map(f => Object.assign({ color: WMAP.color(f, o.view || 'fac') }, f));
  return { M, here, sel, facs, marked, svg: WMAP.render(M, { box, view: o.view || 'fac', sel: o.sel }) };
}
// 나와 얽힌 일 한 줄: 내 소속이 지금 하려는 일, 맹약, 원한
function myFacLine(P, V) {
  const me = V.facs.find(f => f.mine), wv = L.WGL && L.WGL.view(P); if (!me || !wv) return '';
  return `<div class="fgoal"><b>${esc(me.n)}</b>${wv.goal ? ' — ' + esc(wv.goal) : ''}${wv.pacts.length ? ` · 맹약 ${esc(wv.pacts.join('·'))}` : ''}${wv.debts.length ? ` · ${esc(wv.debts.map(d => `${Jx(d.o, '과와')} ${d.k === '혈채' ? '피의 빚' : d.k === '혼약' ? '혼약' : '경계 시비'}`).join(' · '))}` : ''}</div>${wv.ties && wv.ties.length ? `<div class="fgoal"><b>은원</b> ${esc(wv.ties.map(t => `${t.n}(${t.l})`).join(' · '))}</div>` : ''}`;
}
const facTip = f => [f.goal, f.war ? `${Jx(f.war, '과와')} 싸우는 중` : '', f.pacts && f.pacts.length ? `맹약 ${f.pacts.join('·')}` : ''].filter(Boolean).join(' · ');
const facChip = f => `<span class="fl${f.mine ? ' me' : ''}" data-f="${esc(f.id)}" data-tip="${esc(facTip(f))}"><i style="background:${f.color.fill};border-color:${f.color.edge}"></i>${esc(f.n)}${f.mine ? ' · 내 소속' : ''}</span>`;
// 이름 닿는 곳: 만날 수 있는 사람과 소문만 들은 사람
function inflList(V) {
  const l = (V.M.infl || []).map((f, i) => ({ f, i })).filter(x => !x.f.me), row = x => `<div class="mrow" data-inf="${x.i}"><div><b>${esc(x.f.n)}</b> <span class="mut">${esc(x.f.at || '')}</span></div></div>`;
  const near = l.filter(x => WMAP.inflNear(V.M, x.f)), far = l.filter(x => !near.includes(x));
  return `<div class="flg"><span class="fl me"><i style="background:#c0392b33;border-color:#a52a1c;border-radius:50%"></i>내 이름이 닿는 곳</span></div><div class="fgoal">경지와 직책이 오르고 이름이 나면 넓어진다.</div>
    ${near.length ? `<div class="h5">오가다 만날 만한 사람</div>${near.map(row).join('')}` : ''}${far.length ? `<div class="h5">소문으로만 아는 사람</div>${far.map(row).join('')}` : ''}${l.length ? '' : '<span class="mut">둘레에 이름을 아는 사람이 없다.</span>'}`;
}
const bindInfl = (root, host) => root.querySelectorAll('[data-inf]').forEach(r => { r.onmouseenter = () => WMAP.showInfl(host, r.dataset.inf); r.onmouseleave = () => WMAP.showInfl(host, null); });
// 범례: 보기에 따라 다르다. 세력 보기는 성향별로 묶은 세력 칩, 정사마·내 처지 보기는 색 뜻
function mapLegend(P, V, all, view = 'fac') {
  if (view === 'name') return inflList(V);
  if (view === 'side') return `<div class="flg">${['정', '사', '마', '관', '중'].map(t => { const c = WMAP.color({ id: t, t }, 'side'); return `<span class="fl"><i style="background:${c.fill};border-color:${c.edge}"></i>${SIDE_NAME[t]}</span>`; }).join('')}${V.facs.some(f => f.mine) ? `<span class="fl me"><i style="background:#d9553a;border-color:#8e1f14"></i>내 소속</span>` : ''}<span class="fl"><i class="rg"></i>내 활동 범위</span></div>${myFacLine(P, V)}`;
  if (view === 'rel') return `<div class="flg"><span class="fl me"><i style="background:#d9553a;border-color:#8e1f14"></i>내 소속</span><span class="fl"><i style="background:#5c9e5f;border-color:#245a2a"></i>맹약</span><span class="fl"><i style="background:#b0453a;border-color:#5e1611"></i>원한·싸움</span><span class="fl"><i style="background:#b4aa98;border-color:#6d6555"></i>그 밖</span><span class="fl"><i class="rg"></i>내 활동 범위</span></div>${myFacLine(P, V)}`;
  if (!V.facs.length) return '';
  const fs = V.facs.slice(0, all ? 999 : 14), me = fs.find(f => f.mine);
  const grp = Object.keys(SIDE_NAME).map(t => [t, fs.filter(f => !f.mine && f.t === t)]).filter(x => x[1].length);
  return `<div class="flg">${me ? facChip(me) : ''}${grp.map(([t, l]) => `<span class="fs">${SIDE_NAME[t]}</span>${l.map(facChip).join('')}`).join('')}<span class="fl"><i class="rg"></i>내 활동 범위</span></div>${myFacLine(P, V)}`;
}
// 소문 난 곳, 이 천하에서 있었던 일
function mapSites(V) {
  const ss = V.M.sites || [], P = P_(); if (!ss.length && !(L.WGL && L.WGL.on(P))) return '';
  const ch = L.WGL ? L.WGL.chronicle(P, 30) : [], name = L.WGL ? L.WGL.worldName(P) : null;
  const rows = ss.map(s => { const p = window.PLACES2[s.place]; return `<div class="mrow" data-p="${s.place}"><div><b>${esc(p.n)}</b> <span class="mut">${esc(p.r)}</span><small>${esc(s.k)} 소문${s.want.length ? ` · ${esc(s.want.join('·'))} 쪽이 노린다` : ''}</small></div></div>`; }).join('');
  // 다툼이 있는 곳(세계 층의 살아 있는 갈등, 시비 이상): 지도의 엇갈린 칼 표지와 같은 것
  const ARK = { 경계: '경계 다툼', 수탈: '수탈', 후계: '후계 다툼', 피값: '피의 빚' }, AST = ['', '시비', '피를 봄', '결판'];
  const fights = (V.M.arcs || []).map(a => { const p = window.PLACES2[a.place]; return `<div class="mrow" data-p="${a.place}"><div><b>${esc(p.n)}</b> <span class="mut">${esc([a.an, a.bn].filter(Boolean).join('·'))}</span><small>${esc(ARK[a.k] || a.k)} · ${esc(AST[a.st] || '')}${a.tr ? ` — ${esc(a.tr)}` : ''}</small></div></div>`; }).join('');
  return `${fights ? `<div class="h5">다툼이 있는 곳</div>${fights}` : ''}${rows ? `<div class="h5">소문 난 곳</div>${rows}` : ''}${ch.length ? `<details class="h5d"><summary class="h5">이 천하에서 있었던 일${name ? ` · 「${esc(name)}」` : ''}</summary><div class="kv">${ch.map(e => `<span>${esc(L.whenWord(P, e.y))}</span><b>${esc(e.t)}${e.tr ? `<small class="mut"> 속: ${esc(e.tr)}</small>` : ''}</b>`).join('')}</div></details>` : ''}`;
}
let tabView = 'fac';
function tMap() {
  if (tabView === 'name' && !(L.mapData(P_()).infl || []).length) tabView = 'fac';
  const P = P_(), V = mapView(P, { all: mapAll, sel: mapSel, aspect: 1.6, view: tabView }), M = V.M, sel = V.sel;
  const bw = L.boundWhy && L.boundWhy(P);
  const goBtn = p => p.reach && !bw ? `<button class="mini" data-go="${p.id}">떠난다 · ${L.money(L.travelCost(P, p.id))}</button>` : `<span class="mut" style="font-size:12px">${P.age < 12 ? '열두 살부터' : bw && p.reach ? bw : '범위 밖'}</span>`;
  const own = sel && sel.own && M.facs[sel.own];
  return `<div class="mp-bar"><b>지금 ${esc(L.atText(P))}</b><span class="mut">· 활동 범위 ${M.range}</span><span style="margin-left:auto"></span><button class="mini ${mapAll ? 'ghost' : ''}" data-all="0">범위</button><button class="mini ${mapAll ? '' : 'ghost'}" data-all="1">천하</button><button class="mini ghost" id="bigMapBtn" title="지도를 화면 가득 연다">크게</button></div>
    <div class="mp-views">${viewsOf(M).map(([k, n]) => `<button class="${tabView === k ? 'on' : ''}" data-tv="${k}">${n}</button>`).join('')}</div>
    <div class="mp">${V.svg}</div>${mapLegend(P, V, false, tabView)}${M.pending ? `<div class="pend">다음 달 <b>${esc(L.atText({ place: M.pending }))}</b>으로 떠난다 <button class="mini ghost" id="cancelGo">취소</button></div>` : ''}
    ${sel && sel.id !== M.here ? `<div class="pend" style="background:#fff;border-color:var(--line)"><b>${esc(sel.n)}</b> <span class="mut">${esc(sel.r)} · ${PLACE_T[sel.t] || ''}</span>${own ? `<div>· ${esc(own.n)}의 땅${own.goal ? ` — ${esc(own.goal)}` : ''}</div>` : '<div class="mut">· 쥔 세력이 없다</div>'}${(sel.mark || []).map(m => `<div>· ${esc(m.k)} — ${esc(m.t)}</div>`).join('')}<div style="margin-top:6px">${goBtn(sel)}</div></div>` : ''}
    ${mapSites(V)}<div class="h5">볼일 있는 곳</div>${V.marked.map(p => `<div class="mrow" data-p="${p.id}"><div><b>${esc(p.n)}</b> <span class="mut">${esc(p.r)}</span><small>${p.mark.map(m => `${esc(m.k)}: ${esc(m.t)}`).join(' · ')}</small></div>${goBtn(p)}</div>`).join('') || '<span class="mut">없다.</span>'}`;
}
// 지도 탭을 그린 뒤: 글자 크기·겹침 정리, 보기 바꾸기, 범례 칩에 올리면 그 세력만 밝힌다
function mapTabMounted() {
  const host = $('pane').querySelector('.mp'); if (!host || !window.WMAP) return;
  WMAP.mount(host); bindInfl($('pane'), host);
  $('pane').querySelectorAll('[data-tv]').forEach(b => b.onclick = () => { tabView = b.dataset.tv; pane(); });
  $('pane').querySelectorAll('.flg .fl[data-f]').forEach(c => { c.onmouseenter = () => WMAP.highlight(host, c.dataset.f); c.onmouseleave = () => WMAP.highlight(host, null); });
}

// ---------- 큰 지도 ----------
let bigView = 'fac', bigYear = null;
function closeBigMap() { const el = document.getElementById('bigmap'); if (el) el.remove(); pane(); }
function openBigMap() {
  let el = document.getElementById('bigmap');
  if (!el) { el = document.createElement('div'); el.id = 'bigmap'; document.body.append(el); }
  if (!openBigMap.keys) { openBigMap.keys = true; document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('bigmap')) { e.stopPropagation(); closeBigMap(); } }, true); }
  const P = P_(); if (!mapSel) mapSel = P.place; if (bigView === 'name' && !(L.mapData(P).infl || []).length) bigView = 'fac';
  el.innerHTML = `<div class="bm-box"><div class="bm-map"><div class="bm-svg"></div>
    <div class="bm-views">${viewsOf(L.mapData(P)).map(([k, n]) => `<button class="${bigView === k ? 'on' : ''}" data-bv="${k}">${n}</button>`).join('')}</div>
    <div class="bm-zoom"><button data-z="in" title="가까이">＋</button><button data-z="out" title="멀리">－</button><button data-z="all" title="천하 전체">全</button><button data-z="me" title="내가 있는 곳">我</button></div>
    <div class="bm-time"></div><div class="bm-hint">휠로 멀고 가깝게, 끌어서 옮긴다</div></div><div class="bm-side"></div></div>`;
  el.querySelectorAll('[data-bv]').forEach(b => b.onclick = () => { bigView = b.dataset.bv; el.querySelectorAll('[data-bv]').forEach(x => x.classList.toggle('on', x === b)); bigDraw(); bigSide(); });
  el.querySelector('[data-z="in"]').onclick = () => WMAP.zoomBy(1 / 1.5);
  el.querySelector('[data-z="out"]').onclick = () => WMAP.zoomBy(1.5);
  el.querySelector('[data-z="all"]').onclick = () => bigDraw('all');
  el.querySelector('[data-z="me"]').onclick = () => bigDraw('me');
  el.onclick = e => { if (e.target === el) closeBigMap(); };
  bigDraw('all'); bigTime(); bigSide();
}
// fit: 'all' 천하 전체, 'me' 내 범위, 없으면 지금 보는 범위를 그대로 둔다
function bigDraw(fit) {
  const el = document.getElementById('bigmap'); if (!el) return;
  const P = P_(), host = el.querySelector('.bm-svg'), r = host.getBoundingClientRect(), old = host.querySelector('svg.wm'), M = L.mapData(P);
  M.marked = M.places.filter(p => p.mark && p.id !== M.here);
  let box; if (fit || !old) box = WMAP.fitBox(M, fit !== 'me', r.width / r.height); else { const v = old.viewBox.baseVal; box = { x0: v.x, y0: v.y, W: v.width, H: v.height }; }
  let owners = null;
  if (bigYear != null) { owners = L.mapOwnersAt(P, bigYear) || null; if (owners) for (const id of new Set(Object.values(owners))) if (!M.facs[id]) { const f = L.mapFacInfo(P, id); if (f) M.facs[id] = f; } }
  host.innerHTML = WMAP.render(M, { box, view: bigView, sel: mapSel, owners });
  WMAP.mount(host, { zoom: true, onPick: id => { mapSel = id; bigDraw(); bigSide(); } });
  bigDraw.owners = owners; bigDraw.M = M;
}
// 연대 막대: 다섯 해마다 남긴 판도
function bigTime() {
  const el = document.getElementById('bigmap'), P = P_(), M = L.mapData(P), ys = (M.hist || []).concat([P.year]).filter((y, i, a) => a.indexOf(y) === i);
  const box = el.querySelector('.bm-time'); if (ys.length < 2) { box.style.display = 'none'; return; }
  const i = bigYear == null ? ys.length - 1 : Math.max(0, ys.indexOf(bigYear));
  box.innerHTML = `<span class="bm-y">${bigYear == null ? '올해' : L.whenWord(P, bigYear)} 판도</span><input type="range" min="0" max="${ys.length - 1}" value="${i}" step="1"><span class="bm-ends">${L.whenWord(P, ys[0])} · 올해</span>`;
  const inp = box.querySelector('input');
  inp.oninput = () => { const y = ys[+inp.value]; bigYear = +inp.value === ys.length - 1 ? null : y; box.querySelector('.bm-y').textContent = `${bigYear == null ? '올해' : L.whenWord(P, y)} 판도`; bigDraw(); bigSide(); };
}
function bigSide() {
  const el = document.getElementById('bigmap'); if (!el) return;
  const P = P_(), M = bigDraw.M || L.mapData(P), owners = bigDraw.owners, side = el.querySelector('.bm-side'), bw = L.boundWhy && L.boundWhy(P);
  const facs = mapFacList(M, owners).map(f => Object.assign({ color: WMAP.color(f, bigView) }, f)), V = { M, facs };
  const sel = M.places.find(p => p.id === mapSel) || M.places.find(p => p.id === M.here);
  const ownId = sel && (owners ? owners[sel.id] : sel.own), own = ownId && (M.facs[ownId] || L.mapFacInfo(P, ownId));
  const go = p => p.reach && !bw && p.id !== M.here ? `<button class="mini" data-bgo="${p.id}">떠난다 · ${L.money(L.travelCost(P, p.id))}</button>` : p.id === M.here ? '<span class="mut" style="font-size:12px">지금 있는 곳</span>' : `<span class="mut" style="font-size:12px">${P.age < 12 ? '열두 살부터' : bw && p.reach ? bw : '범위 밖'}</span>`;
  const rumor = sel ? (M.sites || []).filter(s => s.place === sel.id) : [];
  const card = sel ? `<div class="bm-card"><div class="bm-cn"><b>${esc(sel.n)}</b><span class="mut">${esc(sel.r)} · ${PLACE_T[sel.t] || ''}</span></div>
    ${own ? `<div class="bm-own"><i style="background:${WMAP.color(own, bigView).fill};border-color:${WMAP.color(own, bigView).edge}"></i><span><b>${esc(own.n)}</b>의 땅${own.mine ? ' · 내 소속' : ''}${!owners && own.goal ? `<small>${esc(own.goal)}</small>` : ''}</span></div>` : '<div class="mut" style="margin:4px 0">쥔 세력이 없는 땅이다.</div>'}
    ${(sel.mark || []).map(m => `<div class="bm-mk">· ${esc(m.k)} — ${esc(m.t)}</div>`).join('')}${rumor.map(s => `<div class="bm-mk">· ${esc(s.k)} 소문${s.want.length ? ` — ${esc(s.want.join('·'))} 쪽이 노린다` : ''}</div>`).join('')}
    <div style="margin-top:8px">${go(sel)}</div></div>` : '';
  const legend = bigView === 'fac' ? `<div class="h5">${owners ? `${L.whenWord(P, bigYear)}의 세력` : '천하의 세력'}</div>${mapLegend(P, V, true, 'fac')}` : `<div class="h5">${VIEW_NAME[bigView]} 보기</div>${mapLegend(P, V, true, bigView)}`;
  side.innerHTML = `<div class="bm-head"><b>지금 ${esc(L.atText(P))}</b><span style="margin-left:auto"></span><button class="mini ghost" id="bmClose">닫기</button></div>${card}${legend}${owners ? '' : mapSites(V)}`;
  side.querySelector('#bmClose').onclick = closeBigMap;
  side.querySelectorAll('[data-bgo]').forEach(b => b.onclick = () => { L.travelTo(P, b.dataset.bgo); mapSel = null; closeBigMap(); tabs(); });
  side.querySelectorAll('.mrow[data-p]').forEach(b => b.onclick = () => { mapSel = b.dataset.p; bigDraw(); bigSide(); });
  const host = el.querySelector('.bm-svg'); bindInfl(side, host);
  side.querySelectorAll('.flg .fl[data-f]').forEach(c => {
    c.onmouseenter = () => WMAP.highlight(host, c.dataset.f); c.onmouseleave = () => WMAP.highlight(host, null);
    c.onclick = () => { const f = M.facs[c.dataset.f] || L.mapFacInfo(P, c.dataset.f); if (f && f.home && window.PLACES2[f.home]) { mapSel = f.home; bigDraw(); bigSide(); } };
  });
}
