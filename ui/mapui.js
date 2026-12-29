// 지도 탭과 큰 지도 창(v3 세력 지도). 그림은 ui/worldmap.js(WMAP), 자료는 LIFE.mapData가 맡는다.
// v2/index.html과 index.html이 같이 쓴다. 이 파일의 함수는 쪽 스크립트의 P_·L·esc·$·mapSel·mapAll·pane·tabs·PLACE_T를 부를 때 쓴다.
// 설계: docs/design/world/v3-world-map-design.md 7~10장
/* global WAY, imgTag, portrait, npcFace, P_, L, esc, $, mapSel, mapAll, pane, tabs, PLACE_T, WMAP */
const SIDE_NAME = { 정: '정파', 사: '사파', 마: '마도', 관: '관부', 중: '중립', 암: '암중' };
const VIEW_NAME = { land: '땅', fac: '정·사·마', rel: '내 편과 적', bond: '인연', name: '이름 닿는 곳' };
const viewsOf = M => Object.entries(VIEW_NAME).filter(([k]) => k === 'bond' ? (M.people || []).length : k === 'rel' ? Object.values(M.facs || {}).some(f => f.rel && f.rel !== 'none') : k !== 'name' || (M.infl || []).length); // 편든 곳도 척진 곳도 없으면 「내 편과 적」은 온통 잿빛이라 두지 않는다. // 이름 닿는 곳은 ver 2에서 열두 살부터
const Jx = (w, p) => (L._in && L._in.J ? L._in.J(w, p) : w);
// 고을마다 쥔 세력으로 범례 목록을 만든다(땅이 넓은 순, 내 소속이 먼저)
function mapFacList(M, owners) {
  const land = {}; for (const p of M.places) { if (!WMAP.sees(M, p.x, p.y)) continue; // 아직 모르는 땅의 세력은 이름도 모른다
    const f = owners ? owners[p.id] : p.own; if (f) land[f] = (land[f] || 0) + 1; }
  const out = Object.keys(land).map(id => Object.assign({ land: land[id] }, M.facs[id] || L.mapFacInfo(P_(), id))).filter(f => f && f.n);
  for (const id of M.mine || []) if (M.facs[id] && !out.some(f => f.id === id)) out.push(Object.assign({ land: 0 }, M.facs[id]));
  return out.sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || b.land - a.land);
}
// ---------- 지도의 다섯 단계(2026-12-28 사용자) ----------
// 집 → 마을 → 고을 → 지역 → 천하. 어릴 때는 집이 가장 크게 보이고, 자라고 강해지면 넓은 단계로 열린다. 앞의 둘은 ui/homemap.js, 뒤의 셋은 ui/worldmap.js가 그린다
const STAGE = [['home', '집'], ['vil', '마을'], ['town', '고을'], ['reg', '지역'], ['all', '천하']];
function stageOpen(P, M) {
  const inn = !!(window.HMAP && window.HMAP.can(P)), s = M.sight, reg = !s || P.age >= 12 && s[0].r >= 28; // 천하는 아는 땅이 한 지역보다 넓을 때 연다
  return { home: inn, vil: inn, town: true, reg, all: !s || reg && WMAP.sightBox(M, 1.4).W > 210 };
}
// ---------- 칸 지도(2026-12-29 사용자: 「칸 베이스가 좋아보이는데」) ----------
// 집·마을·고을은 칸으로 지은 도시(ui/tilecity.js, ui/tileview.js) 하나를 당기고 미는 것이다. 지역과 천하는 ui/worldmap.js가 그대로 그린다. 길 위에 있거나 캔버스가 없으면 앞의 그림을 쓴다
const tileOf = id => !!(window.TILEVIEW && window.TILEVIEW.can() && L.LAND && L.LAND.map().at[id]), tileOn = P => !P.road && tileOf(P.place), CITY = { home: 1, vil: 1, town: 1 };
const tileOpen = (P, M, id) => { const p = window.PLACES2[id]; return tileOf(id) && (id === P.place ? !P.road : WMAP.sees(M, p.x, p.y) && !(L.CHART && P.v2 && L.CHART.hid(P).includes(id))); };
const tileNear = (P, M, x, y, W) => { let b = null; for (const p of M.places) { const d = Math.hypot(p.x - x, p.y - y); if (d < W * .42 && (!b || d < b[0]) && tileOpen(P, M, p.id)) b = [d, p.id]; } return b && b[1]; };
function tileMount(host, P, M, o) { // o: { id, stage, side 옆 판인가, onOut, onPick, onStage }
  const mine = o.id === P.place, D = mine && window.HMAP && window.HMAP.can(P) ? window.HMAP.data(P, M) : null, f = mapFace(P), nm = n => typeof unkName === 'function' && unkName(n.name) ? '???' : n.name;
  const faces = D ? D.faces.slice(0, 2).map(x => ({ n: nm(x.n), html: f(x.n) })).concat({ n: '나', me: 1, html: f({ me: true }) }, D.faces.slice(2, 4).map(x => ({ n: nm(x.n), html: f(x.n) }))) : null, near = D ? D.things.filter(t => t.who).map(t => t.n) : [];
  return window.TILEVIEW.mount(host, { P, id: o.id, at: o.stage, wheel: o.side ? 'side' : true, touch: !o.side, faces, near, onOut: o.onOut, onStage: o.onStage, onWay: o.onWay, onPick: o.onPick });
}
function stageOf(P, M) { // 처음 열 때의 단계
  const o = stageOpen(P, M), lv = L.rangeLevel ? L.rangeLevel(P) : 1, w = P.age < 10 ? 'home' : P.age < 13 ? 'vil' : lv >= 3 ? 'all' : lv >= 1 ? 'reg' : 'town'; let i = STAGE.findIndex(x => x[0] === w);
  if (!o[w]) { let j = i; while (j > 0 && !o[STAGE[j][0]]) j--; if (!o[STAGE[j][0]]) { j = i; while (j < 4 && !o[STAGE[j][0]]) j++; } i = j; } return STAGE[i][0];
}
const stageAt = (M, W, D) => D ? (W < D.R[0] * 1.5 ? 'home' : 'vil') : W < 78 ? 'town' : W < Math.min(330, (M.sight ? WMAP.sightBox(M, 1.4).W : 700) * 0.93) || !stageOpen(P_(), M).all ? 'reg' : 'all'; // 지금 보이는 넓이가 어느 단계인가
const stageBar = (P, M, on, cls) => { const o = stageOpen(P, M); return `<div class="${cls} stg" role="group" aria-label="보는 넓이">${STAGE.map(([k, n]) => `<button type="button" class="${k === on ? 'on' : ''}" data-st="${k}"${o[k] ? '' : ` disabled title="${k === 'home' || k === 'vil' ? '길 위에서는 볼 수 없다' : '아직 거기까지는 모른다. 자라고 강해지면 열린다'}"`}>${n}</button>`).join('')}</div>`; };
const homeAt = P => { if (!window.HMAP || !window.HMAP.can(P)) return null; const z = L.ZONE.home(P), v = L.ZONE.at(z, z.me), p = window.PLACES2[P.place]; return z.k === '마을' && v ? { id: v.id, x: v.x, y: v.y, n: z.stay ? v.n : '' } : { x: p.x, y: p.y }; };
// 지도에 서는 얼굴: 나와 아는 사람(LIFE.mapData의 people)
const mapFace = P => n => { try { return imgTag(n.me ? portrait(P) : npcFace(n, P)); } catch (e) { return ''; } };
function mapView(P, o = {}) {
  const M = L.mapData(P), here = M.places.find(p => p.id === M.here), sel = o.sel ? M.places.find(p => p.id === o.sel) : null;
  const dist = p => here ? Math.hypot(p.x - here.x, p.y - here.y) : 0;
  const marked = M.places.filter(p => p.mark && p.id !== M.here).sort((a, b) => dist(a) - dist(b));
  M.marked = marked;
  M.P = P; const as = o.aspect || 1.45, st = o.stage || stageOf(P, M), inn = st === 'home' || st === 'vil';
  if (CITY[st] && tileOn(P)) return { M, here, sel, facs: [], marked, stage: st, tile: P.place, svg: '' };
  if (inn) { const D = window.HMAP.data(P, M); return { M, D, here, sel, facs: [], marked, stage: st, svg: window.HMAP.render(D, { box: o.box || window.HMAP.box(D, st, as), face: mapFace(P) }) }; }
  const box = o.box || stageBox(M, as, st);
  const facs = mapFacList(M).map(f => Object.assign({ color: WMAP.color(f, o.view || 'land') }, f));
  return { M, here, sel, facs, marked, stage: st, svg: WMAP.render(M, { box, view: o.view || 'land', sel: o.sel, deep: true, face: mapFace(P), home: homeAt(P) }) };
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
const SIDES = ['정', '사', '마', '관', '중'];
const sideDots = V => SIDES.map(t => { const c = WMAP.color({ id: t, t }, 'side'); return `<span class="fl"><i style="background:${c.edge};border-color:#fffaf0"></i>${SIDE_NAME[t]}</span>`; }).join('') + (V.facs.some(f => f.mine) ? '<span class="fl me"><i style="background:#8e1f14;border-color:#fffaf0"></i>내 소속</span>' : '');
const placeDots = '<span class="fl"><i class="pf me"></i>나</span><span class="fl"><i class="pf ld1"></i>짝</span><span class="fl"><i class="pf bd"></i>인연</span><span class="fl"><i class="pf fo"></i>원수</span><span class="fl"><i class="dt no"></i>빈 그림은 지금 못 가는 곳</span><span class="fl"><i class="eg"></i>지방 경계</span>';
function mapLegend(P, V, all, view = 'land') {
  if (view === 'name') return inflList(V); if (view === 'bond') return `<div class="flg"><span class="fl me"><i class="pf me"></i>나</span><span class="fl"><i class="pf ld1"></i>짝</span><span class="fl"><i class="pf bd"></i>인연</span><span class="fl"><i class="pf fo"></i>원수는 끊긴 줄</span></div><div class="fgoal">줄이 굵으면 그 고을에 아는 사람이 여럿이다. 얼굴을 누르면 누구인지 보인다.</div>`;
  if (view === 'rel') return `<div class="flg"><span class="fl me"><i style="background:#d9553a;border-color:#8e1f14"></i>내 소속</span><span class="fl"><i style="background:#5c9e5f;border-color:#245a2a"></i>맹약</span><span class="fl"><i style="background:#b0453a;border-color:#5e1611"></i>원한·싸움</span><span class="fl"><i style="background:#b4aa98;border-color:#6d6555"></i>그 밖</span></div>${myFacLine(P, V)}`;
  const rum = (V.M.sites || []).length ? '<span class="fl"><i style="background:#a8640a;border-color:#a8640a"></i>소문 난 곳</span>' : '';
  if (view === 'land') return `<div class="flg lands">${Object.entries(WMAP.LANDS).map(([n, c]) => `<span class="fl"><i class="ld" style="background:${c}"></i>${n}</span>`).join('')}</div><div class="flg">${placeDots}${rum}</div><div class="flg"><span class="fs">문파와 세가</span>${sideDots(V)}</div><div class="flg"><span class="fl"><i class="ld" style="background:#d07f2e88;border:2px solid #d07f2e"></i>사파의 땅</span><span class="fl"><i class="ld" style="background:#8a4aa888;border:2px solid #8a4aa8"></i>마교의 땅</span></div><div class="flg"><span class="fl"><i style="background:none;border:2px solid #d1281a;box-shadow:0 0 0 2px #fffaf0,0 0 0 4px #d1281a66"></i>내가 있는 고을</span><span class="fl"><i style="background:none;border:1.5px solid #d1281a99"></i>내가 오가는 동네</span>${V.M.places.some(p => L.LAND && L.LAND.scarred && L.LAND.scarred(p.id)) ? '<span class="fl"><svg width="13" height="15" viewBox="-30 -32 34 68"><path d="M-34 -30L-22 -12L-28 -4L-12 10L-18 18L-4 34L-9 18L-3 10L-17 -4L-11 -12Z" fill="#3a2a20"/></svg>전쟁이 가른 땅</span>' : ''}</div><div class="fgoal">동그라미 속의 글자는 문파 이름의 첫 글자다. 가까이 가면 대문이 보인다.</div>`;
  const tell = sideTell(P, V); const list = V.facs.filter(f => f.t), grp = SIDES.map(t => [t, list.filter(f => !f.mine && f.t === t).sort((a, b) => (b.pr || 1) - (a.pr || 1) || b.land - a.land)]).filter(x => x[1].length), me = V.facs.find(f => f.mine);
  return `${tell}<div class="flg">${sideDots(V)}<span class="fl"><i class="x">✕</i>다툼</span>${rum}</div>${myFacLine(P, V)}${me ? `<div class="flg">${facChip(me)}</div>` : ''}${grp.map(([t, l]) => `<details class="fgrp"${all && l.length < 12 ? ' open' : ''}><summary>${SIDE_NAME[t]} <span class="mut">${esc(l.slice(0, 3).map(f => f.n).join(', '))}${l.length > 3 ? ' 밖에도 여럿' : ''}</span></summary><div class="flg">${l.map(facChip).join('')}</div></details>`).join('')}`;
}
// 세 편의 형세: 어디를 쥐었고 누가 이끄나. 수를 세지 않고 말로 적는다(v2/data/side.js)
const SIDE_WAY = { 정: ['정파', 'league', '산문과 무관으로 고을을 지킨다'], 사: ['사파', 'sado', '부두와 뱃길, 산채와 뒷골목을 쥔다'], 마: ['마교', 'demon', '교당을 세우고 마을마다 사람을 심는다'] };
function sideTell(P, V) {
  const by = {}; let all = 0; for (const p of V.M.places) { const f = p.own && V.M.facs[p.own]; if (!f || !SIDE_WAY[f.t] || !WMAP.sees(V.M, p.x, p.y)) continue; all++; const o = by[f.t] = by[f.t] || { n: 0, r: {} }; o.n++; o.r[p.r] = (o.r[p.r] || 0) + 1; } if (!all) return '';
  const size = n => n / all > 0.55 ? '천하의 절반을 넘게 쥐었다' : n / all > 0.3 ? '천하의 셋에 하나를 쥐었다' : n / all > 0.21 ? '천하의 넷에 하나쯤을 쥐었다' : n / all > 0.13 ? '천하의 여섯에 하나쯤을 쥐었다' : n / all > 0.06 ? '제 터를 단단히 쥐었다' : '좁은 땅만 쥐었다';
  return ['정', '사', '마'].map(t => { const o = by[t], W = SIDE_WAY[t], c = WMAP.color({ id: t, t }, 'side'), l = o ? Object.entries(o.r).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]) : []; return `<div class="sd-row"><i style="background:${c.fill};border-color:${c.edge}"></i><div><b>${W[0]}</b> <span class="mut">${o ? (V.M.sight ? '' : size(o.n)) : '내가 아는 땅에는 없다'}</span><small>${esc(o ? `${l.join(', ')} 쪽이다. ${W[2]}.` : W[2] + '.')}</small></div></div>`; }).join('');
}
// 이 고을을 누가 쥐었나. 마을을 나눠 쥔 편이 있으면 다투는 땅이다
const sideLine = (P, id) => { const s = L.LAND && L.LAND.side && L.LAND.side(P, id); if (!s) return ''; const N = { 정: '정파', 사: '사파', 마: '마교' }, a = N[s.k], b = N[s.vs]; return s.war ? '싸움터가 가깝다' : a && b ? `${Jx(a, '이가')} 쥐었지만 마을은 ${Jx(b, '과와')} 나눠 가졌다` : a ? `${a}의 땅이다` : b ? `쥔 쪽이 없고 ${Jx(b, '이가')} 마을에 힘을 쓴다` : ''; };
// 고을 카드: 어떤 땅이고 무엇이 나고 어떤 자리와 마을이 있나(v2/engine/world/site.js). 가 본 고을만 주인과 형편까지 안다
const rangeWhy = P => { const w = L.SPHERE && L.SPHERE.why(P); return w ? `, ${esc(w)}` : ''; };
const hush = (P, t) => L.CHART ? L.CHART.hush(P, t) : t;
function landCard(P, id) {
  const A = L.LAND; if (!A || !A.sitesOf || !window.LAND) return ''; const D = window.LAND, M = A.map(), T = M.at[id]; if (!T) return '';
  const HID = !!(L.CHART && P.v2 && L.CHART.hid(P).includes(id)), B = D.BIOME[A.biome(id)], known = A.known(P, id), sites = A.sitesOf(P, id).slice(), w = A.landWord(id), now = L.TOWN ? L.TOWN.now(P, id) : '';
  const scar = A.scarred ? A.scarred(id) : null;
  const SE = L.SETTLE, bn = A.biome(id), size = SE && SE.size(id), belt = SE && SE.belt(id), sl = HID ? '' : known || !P.v2 ? sideLine(P, id) : (s => s && s.n ? `${{ 정: '정파', 사: '사파', 마: '마교' }[s.k] || '새외'}의 땅이다` : '')(A.side && A.side(P, id));
  const tags = [B.n || bn, size || '', belt || ''].filter(Boolean), T2 = SE ? SE.town(P, id) : null;
  const head = `<div class="lc-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>${sl ? `<p class="lc-look">${esc(sl)}.</p>` : ''}${belt ? `<p class="lc-look">${esc(D.BELT[belt].say)}.</p>` : ''}<p class="lc-look">${scar ? `${esc(scar.look)}. ` : ''}${esc(B.look)}.${w ? ` ${esc(Jx(w, '으로'))} 이름났다.` : ''} ${esc(B.grow.join(', '))} 같은 것이 난다.</p>${now ? `<p class="lc-look"><b>요즘</b> ${esc(now)}.</p>` : ''}`;
  const st = s => `<div class="lc-s"><b>${esc(s.name)}</b>${s.name.includes(s.n) ? '' : `<span class="mut"> ${esc(s.n)}</span>`}${known && s.by ? `<span class="mut"> · 뒷배 ${esc(hush(P, s.by.n) || '이름 모를 무리')}</span>` : ''}<small>${esc(s.only)}</small></div>`;
  const dep = L.CHART && P.v2 ? L.CHART.town(P, id) : 9; // 고을 안도 산 햇수만큼 안다
  const vs = T.vil.slice(0, known ? 1 + dep : 99).map(v => { const V = A.vil(P, v); return `<div class="lc-s"><b>${esc(V.n)}</b>${known && dep > 1 ? `<span class="mut"> ${esc(V.hold ? Jx(hush(P, V.hold.n) || '이름 모를 무리', '이가') + ' 힘을 쓴다' : '아무도 힘을 쓰지 않는다')}</span><small>${esc(D.LIVE[V.work])}. ${esc(V.old)}.</small>` : ''}</div>`; }).join('');
  // 도시 안의 동네(v2/data/settle.js L.WARD). 갈래마다 한 줄
  const wd = T2 && T2.ward ? Object.entries(T2.ward.reduce((o, w) => { (o[w.k] = o[w.k] || []).push(w); return o; }, {})).filter((x, i) => i < 1 + dep * 2 || L.ZONE && P.place === id && (h => h && x[1].some(w => w.id === h.me))(L.ZONE.home(P))) : [], home = L.ZONE && P.place === id ? L.ZONE.home(P) : null;
  const wh = wd.length ? `<details class="lc-more"><summary>성 안의 동네</summary>${wd.map(([k, l]) => `<div class="lc-s"><b>${esc(k)}</b>${l[0].n === k ? '' : `<span class="mut"> ${esc(l.map(w => w.n).join(', '))}</span>`}${home && home.k === '동네' && l.some(w => w.id === home.me) ? '<span class="lc-me">내가 산다</span>' : ''}<small>${esc(Jx(l[0].live, '이가'))} 산다.</small></div>`).join('')}</details>` : '';
  const cp = known && dep > 2 && SE ? SE.lairs(P, id).map(c => `<div class="lc-s"><b>${esc(c.n)}</b><span class="mut"> ${esc(c.camp)}</span><small>${esc(D.LAIR[c.camp].look)}에 있다. ${esc(D.LAIR[c.camp].eat)}.</small></div>`).join('') : '';
  const ws = T.wild.map(x => `<div class="lc-s"><b>${esc(M.wild[x].n)}</b>${known && M.wild[x].why ? `<small>${esc(M.wild[x].why)}.</small>` : ''}</div>`).join('');
  const RU = !HID && L.RUIN && P.v2 ? [L.RUIN.say('나라', L.RUIN.realm(P, id)), L.RUIN.say('고을', L.RUIN.town(P, id)), ...(window.FACTIONS || []).filter(f => f.at === id && (f.lad === 'sect' || f.lad === 'clan')).map(f => (t => t && `${f.n} ${t}`)(L.RUIN.say('산문', L.RUIN.fac(P, f.id))))].filter(Boolean) : [], ruin = RU.length ? `<p class="lc-look"><b>난리의 자국</b> ${esc(RU.slice(0, 3).join('. '))}.</p>` : '';
  const all0 = sites.length; if (known && dep < 7) sites.splice(1 + dep * 2);
  const less = known && all0 > sites.length ? '<div class="mut lc-no">아직 이 고을을 다 돌아보지 못했다. 오래 머물수록 아는 데가 는다.</div>' : '', many = sites.length > 5; if (L.CHART && P.v2 && (HID || !L.CHART.open(P, id))) return `${head}${toldLine(P, id)}<div class="mut lc-no">${HID ? '이름만 들었다. 이 산을 제대로 그린 지도는 없다고 한다' : `이름만 들었다. 가 보거나 ${esc(window.PLACES2[id].r)} 지도를 구하면 안개가 걷힌다`}.</div>`;
  return `${head}${toldLine(P, id)}${ruin}${sites.length ? `<div class="h5">자리</div>${sites.slice(0, 5).map(st).join('')}${many ? `<details class="lc-more"><summary>나머지 자리</summary>${sites.slice(5).map(st).join('')}</details>` : ''}${less}` : ''}${wh}${vs ? `<div class="h5">큰 마을</div>${vs}${T2 && T2.vil.length > T.vil.length ? `<div class="mut lc-no">${size === '큰 도시' ? '성 둘레에 작은 마을이 빽빽하다' : size ? '둘레에 작은 마을이 여럿 있다' : '골마다 작은 마을이 흩어져 있다'}. 지도를 당기면 보인다.</div>` : ''}` : ''}${cp ? `<div class="h5">무리가 웅크린 곳</div>${cp}` : ''}${ws ? `<div class="h5">험한 자리</div>${ws}` : ''}${known ? '' : '<div class="mut lc-no">가 보지 않아 사정은 모른다.</div>'}`;
}
// ---------- 우리 동네 ----------
// 장 하나를 함께 보는 마을들의 작은 약도(v2/engine/world/settle.js LIFE.ZONE). 줄 셋은 모양으로 가른다: 사돈 마을은 두 줄, 다툼은 끊긴 붉은 줄, 대는 것은 가는 줄
let zoneSel = null;
function zoneCard(P) {
  const Z = L.ZONE, z = Z && Z.home(P); if (!z || !window.LAND) return ''; const D = window.LAND, W = 340, H = 236, ward = z.k === '동네', vil = z.vil, me = z.me;
  const xs = vil.map(v => v.x), ys = vil.map(v => v.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), q = {};
  for (const v of vil) q[v.id] = { x: 44 + (v.x - x0) / (x1 - x0 || 1) * (W - 88), y: 26 + (v.y - y0) / (y1 - y0 || 1) * (H - 66), w: Math.max(46, v.n.length * 13 + 8) };
  const K = Object.values(q); for (let t = 0; t < 90; t++) for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i], b = K[j], dx = (a.w + b.w) / 2 + 4 - Math.abs(a.x - b.x), dy = 46 - Math.abs(a.y - b.y); if (dx > 0 && dy > 0) { if (dx < dy * 1.4) { const s = (a.x < b.x ? -1 : 1) * dx / 4; a.x += s; b.x -= s; } else { const s = (a.y < b.y ? -1 : 1) * dy / 4; a.y += s; b.y -= s; } for (const p of [a, b]) { p.x = Math.max(p.w / 2 + 3, Math.min(W - p.w / 2 - 3, p.x)); p.y = Math.max(16, Math.min(H - 30, p.y)); } } } // 이름이 겹치면 밀어낸다
  const on = Z.at(z, zoneSel) ? zoneSel : me, hot = e => e.a === on || e.b === on, seg = (a, b, o = 0) => { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l * o, ny = dx / l * o, c = Math.min(14, l / 3) / l; return `M${(a.x + dx * c + nx).toFixed(1)} ${(a.y + dy * c + ny).toFixed(1)}L${(b.x - dx * c + nx).toFixed(1)} ${(b.y - dy * c + ny).toFixed(1)}`; };
  const seenZ = id => id === me || !L.CHART || L.CHART.near(P) >= .5 || !!(P.loc && P.loc.seen && P.loc.seen[(ward ? 'w:' : 'v:') + id]), pairs = new Set(), LN = { give: '', kin: '', feud: '' }; for (const e of z.line) { const a = q[e.a], b = q[e.b], k = [e.a, e.b].sort().join() + e.k; if (pairs.has(k) || !seenZ(e.a) && !seenZ(e.b)) continue; pairs.add(k); const c = hot(e) ? 'zl on' : 'zl'; LN[e.k] += e.k === 'kin' ? `<path class="${c} kin" d="${seg(a, b, 1.7)}${seg(a, b, -1.7)}"/>` : `<path class="${c} ${e.k}" d="${seg(a, b, e.k === 'give' ? 5 : 0)}"/>`; }
  const node = v => { const p = q[v.id], s = ward ? 7 : { '큰 마을': 9, 마을: 7, '작은 마을': 5 }[v.size], m = v.id === me && z.stay; return `<g class="zn${v.id === on ? ' on' : ''}" data-zv="${esc(v.id)}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><rect x="${-p.w / 2}" y="-14" width="${p.w}" height="40" fill="transparent"/>${v.id === on ? `<circle r="${s + 6}" class="zr"/>` : ''}<path d="M${-s * 0.75} 0h${s * 1.5}v${s * 0.8}h${-s * 1.5}Z" fill="#fffaf0" stroke="#5b3a22"/><path d="M${-s * 1.15} 0L0 ${-s}L${s * 1.15} 0Z" fill="${m ? '#c0392b' : '#8a5236'}" stroke="#4a2c18"/>${!ward && v.id === z.seat ? `<path d="M${s + 2} 5V-13l9 3.4l-9 3.4" fill="#d9a441" stroke="#6b4a12"/>` : ''}<text y="${s + 14}" text-anchor="middle"${m ? ' class="me"' : ''}>${esc(v.n)}</text></g>`; };
  const v = Z.at(z, on), mine = v.id === me, nm = id => Z.at(z, id).n, lk = Z.links(z, v.id), of = k => lk.filter(e => e.k === k), J2 = Jx, folk = ward ? [] : (P.bonds || []).filter(b => b.vil === v.id && b.alive !== false && b.name), X = !ward && L.LAND.vil(P, v.id), at = (v.attr || []).filter(a => D.ATTR[a]);
  const say = a => D.ATTR[a].say.replace(/\{good:이가\}/, J2(v.good || (X && X.good) || '', '이가')), rows = [];
  if (!ward) { if (at.length) rows.push(['여기에는', at.map(say).join('. ') + '.']); if (X) rows.push(['힘쓰는 쪽', X.hold ? `${X.hold.n}${X.hold.small ? '' : { 정: ' · 정파', 사: ' · 사파', 마: ' · 마교' }[X.hold.t] || ''}` : '아무도 힘을 쓰지 않는다']); }
  else rows.push(['사는 사람', v.live + '.']);
  const uniq = l => [...new Set(l)]; const kin = uniq(of('kin').map(e => nm(e.to))), get = of('give').filter(e => !e.out), put = of('give').filter(e => e.out);
  if (kin.length) rows.push([ward ? '가까운 동네' : '사돈 마을', kin.join(', ')]); for (const e of of('feud')) rows.push(['다툼', L.LOC && L.LOC.settled(P, e.a, e.b) ? `${J2(nm(e.to), '과와')} 벌이던 다툼은 내가 나선 뒤로 끝났다.` : `${J2(nm(e.to), '과와')} ${e.say}.`]);
  if (get.length) rows.push([ward ? '얻는 것' : '사 오는 것', get.map(e => `${J2(e.good, '을를')} ${nm(e.to)}에서`).join(', ')]); if (put.length) rows.push([ward ? '내놓는 것' : '대 주는 것', uniq(put.map(e => e.good)).map(g => `${J2(g, '을를')} ${put.filter(e => e.good === g).slice(0, 3).map(e => nm(e.to)).join(', ')}에`).join(' · ')]);
  if (!seenZ(v.id)) rows.splice(0, 99, ['아직', '가 보지 않아 사정은 모른다.']);
  if (folk.length) rows.push(['아는 사람', folk.slice(0, 5).map(b => b.name).join(', ')]);
  const W0 = window.WAY, here = L.LOC && L.LOC.spot(P, (ward ? 'w:' : 'v:') + v.id), fw = here ? L.LOC.famWord(P, here) : '', goHere = here && P.age >= 6 ? `${fw ? `<div class="zc-r"><span>나와는</span><div>${esc(fw)}.</div></div>` : ''}${W0.go(P, here)}` : '';
  return `<div class="zc"><div class="h5">${z.stay ? '우리 동네' : '가까운 동네'}</div><p class="zc-h">${ward ? `${esc(z.n)}에 산다. 맞닿은 동네끼리 일감과 품을 주고받는다.` : `${esc(z.n)}을 함께 보는 마을들이다. 장은 닷새 가운데 ${esc(D.MARKET_DAY[z.day])}에 선다.`}</p>
    <svg class="zc-s" viewBox="0 0 ${W} ${H}" role="img" aria-label="우리 동네 약도">${LN.give}${LN.kin}${LN.feud}${vil.map(node).join('')}</svg>
    <div class="zc-k"><span><i class="k-kin"></i>${ward ? '가까운 동네' : '사돈 마을'}</span><span><i class="k-feud"></i>다툼</span><span><i class="k-give"></i>대는 것</span>${ward ? '' : '<span><i class="k-seat"></i>장터</span>'}</div>
    <div class="zc-d"><b>${esc(v.n)}</b> <span class="mut">${esc(ward ? (v.k === v.n ? '성 안의 동네' : v.k) : `${v.size} · ${v.work}`)}${mine && z.stay ? ' · 내가 산다' : ''}</span>${rows.map(([a, b]) => `<div class="zc-r"><span>${esc(a)}</span><div>${esc(b)}</div></div>`).join('')}${goHere}</div></div>${W0 ? W0.spots(P, { skip: z.k }) : ''}`;
}
// 지도 파는 데(v2/engine/world/chart.js). 산 지방은 안개가 걷힌다
let chartSaid = '', askSaid = '';
const toldLine = (P, id) => { const l = L.CHART && P.v2 ? L.CHART.told(P, id) : []; return l.length ? `<p class="lc-look">${askSaid ? esc(askSaid) : `<b>숨은 세력</b> ${esc(Jx(l.map(f => f.n).join(', '), '이가'))} 여기에 있다고 하오문에서 들었다.`}</p>` : ''; };
function chartCard(P) {
  const l = L.CHART ? L.CHART.sale(P) : [], q = L.CHART ? L.CHART.asks(P) : []; if (!l.length && !q.length && !chartSaid) return ''; const said = chartSaid; chartSaid = '';
  return `<div class="h5">지도 파는 데</div>${said ? `<p class="lc-look">${esc(said)}</p>` : ''}${l.length ? `<div class="ch-l">${l.map(x => { const no = (P.wealth || 0) < x.cost; return `<button type="button" class="wy-b far" data-chart="${esc(x.r)}"${no ? ' disabled' : ''}>${esc(x.r)} 지도<small>${no ? '돈이 모자란다' : esc(L.money(x.cost))}</small></button>`; }).join('')}</div>` : ''}${q.length ? `<div class="h5">하오문에 묻는 것</div><div class="ch-l">${q.map(x => { const no = (P.wealth || 0) < x.cost; return `<button type="button" class="wy-b far" data-ask="${esc(x.fid)}"${no ? ' disabled' : ''}>숨은 세력 하나의 이름과 자리<small>${no ? '돈이 모자란다' : esc(L.money(x.cost))}</small></button>`; }).join('')}</div>` : ''}`;
}
const chartBind = root => { root.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => { const t = L.CHART.ask(P_(), b.dataset.ask); if (!t) return; mapSel = (window.FACTIONS.find(f => f.id === b.dataset.ask) || {}).at || mapSel; askSaid = t; bigTab = 'at'; bigDraw('sel'); bigSide(); askSaid = ''; }); return root.querySelectorAll('[data-chart]').forEach(b => b.onclick = () => { const t = L.CHART.buy(P_(), b.dataset.chart); if (!t) return; chartSaid = t; bigDraw(); bigSide(); }); };
const zoneBind = root => root.querySelectorAll('[data-zv]').forEach(g => g.onclick = () => { zoneSel = g.dataset.zv; const c = root.querySelector('.zc'); if (c) { const nx = c.nextElementSibling; if (nx && nx.classList.contains('wy-loc')) nx.remove(); c.outerHTML = zoneCard(P_()); zoneBind(root); } });
// 인연 한 사람: 얼굴, 이름, 「소속과 직책 · 관계」, 있는 곳
const whoRow = (P, M, x, at) => { const p = window.PLACES2[x.at], n = typeof unkName === 'function' && unkName(x.n.name) ? '???' : x.n.name, k = 'n:' + x.n.id, v = WAY.opened(k) && L.GO.visit(P, x.n); return `<div class="wrow ${x.k === '원수' ? 'fo' : x.k === '짝' ? 'lv' : ''}" data-who="${x.at}"><span class="wf">${mapFace(P)(x.n)}</span><div><b>${esc(n)}</b><small>${esc([x.job, x.rel].filter(Boolean).join(' · '))}</small>${at ? `<small class="mut">${x.at === M.here ? '같은 고을' : `${esc(p.r)} ${esc(p.n)}`}</small>` : ''}</div><span class="wr-a">${WAY.act(P, x.n)}</span></div>${v && v.ok && v.at ? WAY.plan(P, v.at, x.n) : ''}`; }; // 줄을 누르면 그 고을이, 단추를 누르면 찾아가는 길이 열린다
const goPlan = (P, id) => WAY.opened('p:' + id) ? WAY.plan(P, id) : ''; // 고른 고을까지의 길 고르기
const more = (l, n, word) => l.slice(0, n).join('') + (l.length > n ? `<details class="lc-more"><summary>${word}</summary>${l.slice(n).join('')}</details>` : '');
// 내 인연: 같은 고을 사람, 지도에 보이는 사람, 먼 데 사는 사람으로 나눈다
function whoList(P, M) {
  const l = M.people || [], sees = x => { const p = window.PLACES2[x.at]; return WMAP.sees(M, p.x, p.y); }, g = [['같은 고을', l.filter(x => x.at === M.here)], ['오갈 만한 곳', l.filter(x => x.at !== M.here && sees(x))], ['먼 곳', l.filter(x => x.at !== M.here && !sees(x))]].filter(x => x[1].length);
  return g.map(([t, a]) => `<div class="h5">${t}</div>${more(a.map(x => whoRow(P, M, x, t !== '같은 고을')), 8, '나머지 사람')}`).join('') || '<p class="mut">아직 인연을 맺은 사람이 없다.</p>';
}
// 그 고을에 사는 인연은 한 줄에 모은다(작은 지도). 큰 지도는 얼굴 줄로 보인다
function markLines(sel, big) {
  const m = sel.mark || [], who = m.filter(x => x.k === '인연').map(x => x.t.replace(/\((.*)\)$/, ' $1')), rest = m.filter(x => x.k !== '인연' && x.k !== '고향');
  return `${m.some(x => x.k === '고향') ? '<div class="bm-mk">· 내가 태어난 곳</div>' : ''}${rest.map(x => `<div class="bm-mk">· ${esc(x.k)} — ${esc(x.t)}</div>`).join('')}${who.length && !big ? `<div class="bm-mk">· 아는 사람 — ${esc(who.slice(0, 6).join(', '))}${who.length > 6 ? ' 들' : ''}</div>` : ''}`;
}
// 소문 난 곳, 이 천하에서 있었던 일
function mapSites(V) {
  const seen = x => { const p = window.PLACES2[x.place]; return p && WMAP.sees(V.M, p.x, p.y); }, ss = (V.M.sites || []).filter(seen), P = P_(); if (!ss.length && !(L.WGL && L.WGL.on(P))) return '';
  const ch = (L.WGL ? L.WGL.chronicle(P, 30) : []).filter(e => hush(P, e.t)).map(e => Object.assign({}, e, { tr: hush(P, e.tr) })), name = L.WGL ? L.WGL.worldName(P) : null;
  const rows = ss.map(s => { const p = window.PLACES2[s.place]; return `<div class="mrow" data-p="${s.place}"><div><b>${esc(p.n)}</b> <span class="mut">${esc(p.r)}</span><small>${esc(s.k)} 소문${s.want.length ? ` · ${esc(s.want.join('·'))} 쪽이 노린다` : ''}</small></div></div>`; }).join('');
  // 다툼이 있는 곳(세계 층의 살아 있는 갈등, 시비 이상): 지도의 엇갈린 칼 표지와 같은 것
  const ARK = { 경계: '경계 다툼', 수탈: '수탈', 후계: '후계 다툼', 피값: '피의 빚' }, AST = ['', '시비', '피를 봄', '결판'];
  const fights = (V.M.arcs || []).filter(seen).map(a => { const p = window.PLACES2[a.place]; return `<div class="mrow" data-p="${a.place}"><div><b>${esc(p.n)}</b> <span class="mut">${esc([a.an, a.bn].filter(Boolean).join('·'))}</span><small>${esc(ARK[a.k] || a.k)} · ${esc(AST[a.st] || '')}${a.tr ? ` — ${esc(a.tr)}` : ''}</small></div></div>`; }).join('');
  return `${fights ? `<div class="h5">다툼이 있는 곳</div>${fights}` : ''}${rows ? `<div class="h5">소문 난 곳</div>${rows}` : ''}${ch.length ? `<details class="h5d"><summary class="h5">이 천하에서 있었던 일${name ? ` · 「${esc(name)}」` : ''}</summary><div class="kv">${ch.map(e => `<span>${esc(L.whenWord(P, e.y))}</span><b>${esc(e.t)}${e.tr ? `<small class="mut"> 속: ${esc(e.tr)}</small>` : ''}</b>`).join('')}</div></details>` : ''}`;
}
let tabView = 'land', tabStage = null, tabBox = null, tabKey = '';
// 옆 판의 지도 칸은 거의 네모다. 칸의 실제 꼴에 맞춰야 땅이 칸을 채운다
const mapAspect = () => { const w = $('pane') ? $('pane').clientWidth : 0; return w > 80 ? Math.max(0.8, Math.min(2, (w - 36) / (window.innerWidth <= 900 ? 260 : 320))) : 1.05; };
function tMap() {
  const P = P_(), M0 = L.mapData(P), key = `${P.seed}|${P.place}|${P.name}|${!!P.road}`; if (!viewsOf(M0).some(x => x[0] === tabView)) tabView = 'land';
  const op = stageOpen(P, M0), auto = stageOf(P, M0); if (tabKey !== key || tabStage && !op[tabStage]) { tabStage = null; tabBox = null; tabKey = key; } if (tMap.auto !== auto) { if (tMap.auto) { tabStage = null; tabBox = null; } tMap.auto = auto; } // 자라서 단계가 넓어지면 지도도 따라 넓어진다
  const stg = tabStage || auto, inn = stg === 'home' || stg === 'vil' || CITY[stg] && tileOn(P), V = mapView(P, { stage: stg, box: tabBox, sel: mapSel, aspect: mapAspect(), view: tabView }), M = V.M, sel = V.sel; mapTabMounted.V = V;
  const hold = L.GO.hold(P), goBtn = p => hold && p !== sel ? '' : WAY.placeBtn(P, p.id);
  const own = sel && sel.own && M.facs[sel.own];
  return `${WAY.strip(P, { quiet: true })}<div class="mp-bar"><b>지금 ${esc(L.atText(P))}</b><span class="mut">· 활동 범위 ${M.range}${rangeWhy(P)}</span><span style="margin-left:auto"></span><button class="mini ghost" id="bigMapBtn" title="지도를 화면 가득 연다">크게</button></div>
    ${stageBar(P, M, stg, 'mp-stg')}${inn ? '' : `<div class="mp-views">${viewsOf(M).map(([k, n]) => `<button class="${tabView === k ? 'on' : ''}" data-tv="${k}">${n}</button>`).join('')}</div>`}
    <div class="mp${V.tile ? ' tile' : ''}">${V.svg}<div class="mp-zoom"><button type="button" data-mz="in" aria-label="가까이">＋</button><button type="button" data-mz="out" aria-label="멀리">－</button></div></div>${inn || tabView === 'land' ? '' : mapLegend(P, V, false, tabView)}
    ${sel && sel.id !== M.here ? `<div class="pend" style="background:#fff;border-color:var(--line)"><b>${esc(sel.n)}</b> <span class="mut">${esc(sel.r)} · ${PLACE_T[sel.t] || ''}</span>${own ? `<div>· ${esc(own.n)}의 땅${own.goal && (!L.CHART || !P.v2 || L.CHART.open(P, sel.id)) ? ` — ${esc(own.goal)}` : ''}</div>` : '<div class="mut">· 쥔 세력이 없다</div>'}${markLines(sel, true)}<div class="mp-go">${goBtn(sel)}</div>${WAY.then(P, sel.id)}${goPlan(P, sel.id)}${(l => l.length ? `<div class="h5">이곳의 인연</div>${more(l.map(x => whoRow(P, M, x)), 5, '나머지 사람')}` : '')((M.people || []).filter(x => x.at === sel.id))}</div>` : ''}
    ${(inn || tabView === 'land') && !(sel && sel.id !== M.here) ? zoneCard(P) : ''}${(M.people || []).length ? whoList(P, M) : ''}<div class="h5">볼일 있는 곳</div>${V.marked.map(p => Object.assign({}, p, { mark: p.mark.filter(m => m.k !== '인연') })).filter(p => p.mark.length).map(p => `<div class="mrow" data-p="${p.id}"><div><b>${esc(p.n)}</b> <span class="mut">${esc(p.r)}</span><small>${p.mark.map(m => `${esc(m.k)}: ${esc(m.t)}`).join(' · ')}</small></div>${goBtn(p)}</div>${goPlan(P, p.id)}`).join('') || '<span class="mut">없다.</span>'}${mapSites(V)}${!inn && tabView === 'land' ? `<details class="h5d"><summary class="h5">그림의 뜻</summary>${mapLegend(P, V, false, tabView)}</details>` : ''}`; // 고른 고을과 사람이 그림 바로 아래에 온다
}
// 지도 탭을 그린 뒤: 글자 크기·겹침 정리, 보기 바꾸기, 범례 칩에 올리면 그 세력만 밝힌다
function mapTabMounted() {
  const host = $('pane').querySelector('.mp'); if (!host || !window.WMAP) return;
  const V = mapTabMounted.V, P = P_(), M = V.M, step = k => { if (!stageOpen(P, M)[k]) return false; tabStage = k; tabBox = null; pane(); }, view = b => { tabBox = b; tabStage = stageAt(M, b.W, V.D); $('pane').querySelectorAll('.mp-stg [data-st]').forEach(x => x.classList.toggle('on', x.dataset.st === tabStage)); };
  if (V.tile) { // 탭 안의 칸 지도. 다시 그려도 보던 자리를 잃지 않게 단계를 바꿀 때만 화면을 새로 잡는다
    const mark = k => { if (tabStage !== k) { tabStage = k; mapTabMounted.kept = k; } $('pane').querySelectorAll('.mp-stg [data-st]').forEach(x => x.classList.toggle('on', x.dataset.st === k)); };
    const go = k => { if (!stageOpen(P, M)[k]) return; if (CITY[k]) { T.stage(k); mark(k); } else step(k); }, T = mapTabMounted.T = tileMount(host, P, M, { id: V.tile, side: true, stage: mapTabMounted.kept === V.stage && mapTabMounted.at === V.tile ? null : V.stage, onStage: mark, onOut: () => step('reg'), onWay: id => { mapSel = id; pane(); }, onPick: r => { const id = r.ward ? 'w:' + r.ward.id : r.spot && r.spot.id; if (!id || !/^[fvwl]:/.test(id)) return; mapSel = null; if (P.age >= 6) WAY.pickSpot(id); if (/^[vw]:/.test(id)) zoneSel = id.slice(2); mapTabMounted.say = r.text; pane(); } });
    mapTabMounted.at = V.tile; mapTabMounted.kept = V.stage; if (mapTabMounted.say) { T.el.querySelector('.tv-say').textContent = mapTabMounted.say; mapTabMounted.say = ''; }
    zoneBind($('pane')); $('pane').querySelectorAll('[data-mz]').forEach(b => b.onclick = () => T.zoom(b.dataset.mz === 'in' ? 1.5 : 1 / 1.5)); $('pane').querySelectorAll('.mp-stg [data-st]').forEach(b => b.onclick = () => go(b.dataset.st)); $('pane').querySelectorAll('.wrow[data-who]').forEach(b => b.onclick = () => { mapSel = b.dataset.who; pane(); $('pane').scrollTop = 0; }); return;
  }
  mapTabMounted.kept = null;
  if (V.D) window.HMAP.mount(host, { D: V.D, wheel: 'side', touch: false, onView: view, onOut: () => step('town'), onSpot: id => { mapSel = null; if (P.age >= 6) WAY.pickSpot(id); if (/^[vw]:/.test(id)) zoneSel = id.slice(2); pane(); } });
  else { WMAP.mount(host, { M, zoom: true, wheel: 'side', touch: false, onView: view, inner: homeAt(P), onIn: () => step(tileOn(P) ? 'town' : 'vil') }); bindInfl($('pane'), host); } zoneBind($('pane'));
  $('pane').querySelectorAll('[data-mz]').forEach(b => b.onclick = () => { const z = host.querySelector('svg')._pz; if (z) z.zoom(b.dataset.mz === 'in' ? 1 / 1.5 : 1.5); });
  $('pane').querySelectorAll('.mp-stg [data-st]').forEach(b => b.onclick = () => step(b.dataset.st));
  $('pane').querySelectorAll('.wrow[data-who]').forEach(b => b.onclick = () => { mapSel = b.dataset.who; pane(); $('pane').scrollTop = 0; });
  $('pane').querySelectorAll('[data-tv]').forEach(b => b.onclick = () => { tabView = b.dataset.tv; if (tabView === 'bond') { tabBox = stageBox(M, mapAspect(), 'bond'); tabStage = stageAt(M, tabBox.W); } pane(); });
  $('pane').querySelectorAll('.flg .fl[data-f]').forEach(c => { c.onmouseenter = () => WMAP.highlight(host, c.dataset.f); c.onmouseleave = () => WMAP.highlight(host, null); });
}

// ---------- 큰 지도 ----------
let bigCity = null; // 큰 지도에서 열어 본 다른 고을. 없으면 내가 있는 고을이다
let bigView = 'land', bigYear = null, bigTab = 'who'; // bigTab: 옆 판의 갈래. who 인연, at 고른 고을, news 소식, key 그림의 뜻(세력 보기에서는 세력)
function closeBigMap() { const el = document.getElementById('bigmap'); if (el) el.remove(); pane(); }
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(() => window.WMAP && WMAP.warm && WMAP.warm(), 2500));
function openBigMap() {
  let el = document.getElementById('bigmap');
  if (!el) { el = document.createElement('div'); el.id = 'bigmap'; document.body.append(el); }
  if (!openBigMap.keys) { openBigMap.keys = true; document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('bigmap')) { e.stopPropagation(); closeBigMap(); } }, true); }
  const P = P_(), M = L.mapData(P); if (!mapSel) mapSel = P.place; if (!viewsOf(M).some(x => x[0] === bigView)) bigView = 'land';
  el.innerHTML = `<div class="bm-box"><div class="bm-map"><div class="bm-svg"></div>
    <div class="bm-top">${stageBar(P, M, '', 'bm-stg')}<div class="bm-views">${viewsOf(M).map(([k, n]) => `<button class="${bigView === k ? 'on' : ''}" data-bv="${k}">${n}</button>`).join('')}</div></div>
    <div class="bm-zoom"><button data-z="in" title="가까이" aria-label="가까이">＋</button><button data-z="out" title="멀리" aria-label="멀리">－</button><button data-z="me" title="내가 있는 곳으로">나</button></div>
    <div class="bm-time"></div><div class="bm-hint"></div></div><div class="bm-side"></div></div>`;
  el.querySelectorAll('[data-bv]').forEach(b => b.onclick = () => { bigView = b.dataset.bv; bigTab = bigView === 'land' || bigView === 'bond' ? 'who' : 'key'; el.querySelectorAll('[data-bv]').forEach(x => x.classList.toggle('on', x === b)); bigTime(); bigDraw(bigView === 'bond' ? 'bond' : undefined); bigSide(); });
  const zoom = f => { if (bigDraw.T) return bigDraw.T.zoom(1 / f); const s = el.querySelector('.bm-svg svg'); if (s && s._pz) s._pz.zoom(f); };
  el.querySelector('[data-z="in"]').onclick = () => zoom(1 / 1.5);
  el.querySelector('[data-z="out"]').onclick = () => zoom(1.5);
  el.querySelector('[data-z="me"]').onclick = () => { bigCity = null; bigStep(bigDraw.stage || stageOf(P, M)); };
  el.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { if (b.dataset.st !== 'town') bigCity = null; bigStep(b.dataset.st); });
  el.onclick = e => { if (e.target === el) closeBigMap(); };
  bigDraw.stage = null; bigCity = null; bigDraw.T = null; bigTab = 'who'; bigStep(tabStage && stageOpen(P, M)[tabStage] ? tabStage : stageOf(P, M)); // 내 나이와 힘에 맞는 넓이로 연다
}
function bigStep(k) { const P = P_(), M = L.mapData(P); if (!stageOpen(P, M)[k]) return false; const was = bigDraw.D; bigDraw(k); if (!!was !== !!bigDraw.D) bigTab = bigDraw.D && L.ZONE && !bigCity ? 'zone' : (M.people || []).length ? 'who' : 'at'; bigTime(); bigSide(); }
// 단계마다의 넓이. 바닷가에 살면 반이 바다가 되지 않게, 보이는 고을 쪽으로 화면을 조금 민다
function stageBox(M, as, st, px) { // px: 지도가 차지하는 너비. 「고을」에서는 성벽 안이 풀려 보일 만큼 당긴다
  if (st === 'bond') { const l = (M.people || []).map(x => window.PLACES2[x.at]).concat(M.places.find(p => p.id === M.here)).filter(q => WMAP.sees(M, q.x, q.y)), X = l.map(q => q.x), Y = l.map(q => q.y), w0 = Math.max(...X) - Math.min(...X), h0 = Math.max(...Y) - Math.min(...Y), W = Math.max(50, w0 * 1.3 + 16, (h0 * 1.4 + 20) * as); return { x0: (Math.min(...X) + Math.max(...X) - W) / 2, y0: (Math.min(...Y) + Math.max(...Y)) / 2 - W / as * 0.52, W, H: W / as }; } // 아는 사람이 모두 들어오게
  if (st === 'all') return WMAP.fitBox(M, true, as); const at = M.places.find(p => p.id === M.here), r = M.sight ? M.sight[0].r : 999;
  const wide = px || ($('pane') && $('pane').clientWidth - 36) || 800, inCity = st === 'town' && WMAP.cityR && WMAP.cityR(M.here);
  const W = st === 'town' ? Math.min(as < 1 ? 30 : 46, inCity ? wide * .044 : 99, Math.max(14, r * 2.2)) : Math.min(as < 1 ? 160 : 290, Math.max(as < 1 ? 100 : 130, r * 2.05 * Math.max(1, as))), H = W / as; let dx = 0, dy = 0; const hill = st === 'town' && WMAP.compound && M.P && (WMAP.compound(M, M.here) || WMAP.realm && WMAP.realm(M.here) && WMAP.realmGreat && { greats: [WMAP.realmGreat(M.here)] }); if (hill) { const g = hill.greats.find(q => M.P.member && q.f && q.f.id === M.P.member.fid) || hill.greats[0]; dx = g.x; dy = g.y - g.h * .5; } // 산에 살면 산 전체가 화면 가운데에 온다
  if (st === 'reg') { const l = M.places.filter(p => WMAP.sees(M, p.x, p.y) && Math.abs(p.x - at.x) < W * 0.62 && Math.abs(p.y - at.y) < H * 0.62); if (l.length) { dx = l.reduce((a, p) => a + p.x - at.x, 0) / l.length; dy = l.reduce((a, p) => a + p.y - at.y, 0) / l.length; } const lim = (v, m) => Math.max(-m, Math.min(m, v)); dx = lim(dx * 1.3, W * 0.24); dy = lim(dy * 1.3, H * 0.2); }
  if (st === 'town' && wide < 600) dy -= W / wide * 30; // 폰에서는 위의 단추 두 줄이 이름을 가리지 않게 조금 내려 세운다
  return { x0: at.x + dx - W / 2, y0: at.y + dy - H / 2, W, H };
}
// fit: 단계의 이름(STAGE), 'sel' 고른 고을, 없으면 지금 보는 범위를 그대로 둔다
function bigDraw(fit) {
  const el = document.getElementById('bigmap'); if (!el) return; if (!fit && bigDraw.T && bigDraw.T.view) return; // 칸 지도는 옆 판만 다시 그리면 된다
  const from = bigDraw.T && bigDraw.T.o ? bigDraw.T.o.id : null, P = P_(), host = el.querySelector('.bm-svg'), r = host.getBoundingClientRect(), old = host.querySelector('svg'), M = L.mapData(P), as = r.width / r.height, was = !!bigDraw.D;
  M.P = P; M.marked = M.places.filter(p => p.mark && p.id !== M.here); if (!old && !fit || fit && fit !== 'sel' && fit !== 'bond' && !stageOpen(P, M)[fit]) fit = stageOf(P, M); if (!fit && was && !window.HMAP.can(P)) fit = 'town';
  const cur = () => { const v = old.viewBox.baseVal; return { x0: v.x, y0: v.y, W: v.width, H: v.height }; }, inn = fit ? fit === 'home' || fit === 'vil' : was, mark = k => { bigDraw.stage = k; el.querySelectorAll('[data-st]').forEach(b => b.classList.toggle('on', b.dataset.st === k)); };
  el.classList.toggle('inn', inn); const hint = el.querySelector('.bm-hint'), why = L.SPHERE && P.v2 && L.SPHERE.why(P); if (hint) hint.textContent = inn ? '더 밀면 고을 지도로 넘어간다' : M.trod ? `${why || (M.sight ? '아직 제 고을 둘레만 안다' : '천하의 이름은 다 들었다')}. 걸어 본 길과 지도를 사 둔 지방만 안개가 걷힌다` : '바퀴나 두 손가락으로 당기고 끌어서 옮긴다';
  const spot = id => { mapSel = P.place; bigTab = 'at'; if (P.age >= 6) WAY.pickSpot(id); bigDraw(); bigSide(); const c = document.querySelector('#bigmap .wy-loc .zc-d'); if (c) c.scrollIntoView({ block: 'nearest' }); };
  { const id = fit === 'sel' ? null : bigCity && fit === 'town' ? bigCity : P.place; // 집·마을·고을은 칸 지도다
    if (bigDraw.T) { bigDraw.T.stop(); bigDraw.T = null; } el.classList.remove('tile');
    if (fit && CITY[fit] && (id === P.place ? tileOn(P) : tileOpen(P, M, id))) { if (id === P.place) bigCity = null; el.classList.add('inn', 'tile'); host.innerHTML = ''; bigDraw.owners = null; bigDraw.M = M; bigDraw.D = { tile: id }; if (hint) hint.textContent = '';
      bigDraw.T = tileMount(host, P, M, { id, stage: fit, onStage: k => mark(id === P.place ? k : 'town'), onOut: () => { const u = window.PLACES2[id], w = stageOpen(P, M).reg ? 'reg' : 'town', b = stageBox(M, as, w === 'reg' ? 'reg' : 'town', r.width); bigDraw.D = null; bigDraw.out = { x0: u.x - b.W * .3, y0: u.y - b.H * .3, W: b.W * .6, H: b.H * .6 }; bigCity = null; bigDraw('out'); bigTime(); bigSide(); }, onWay: to => { mapSel = to; bigTab = 'at'; bigSide(); }, onPick: q => { if (id !== P.place) return; const k = q.ward ? 'w:' + q.ward.id : q.spot && q.spot.id; if (!k || !/^[fvwl]:/.test(k)) return; mapSel = P.place; bigTab = 'at'; if (P.age >= 6) WAY.pickSpot(k); bigSide(); const c = document.querySelector('#bigmap .wy-loc .zc-d'); if (c) c.scrollIntoView({ block: 'nearest' }); } }); return; } }
  if (fit === 'out') { fit = null; host.innerHTML = ''; }
  if (inn) { const D = window.HMAP.data(P, M), box = fit ? window.HMAP.box(D, fit, as) : cur(); bigDraw.owners = null; bigDraw.M = M; bigDraw.D = D; host.innerHTML = window.HMAP.render(D, { box, face: mapFace(P) }); window.HMAP.mount(host, { D, onView: b => mark(stageAt(M, b.W, D)), onOut: () => bigStep('town'), onSpot: spot }); return mark(fit || stageAt(M, box.W, D)); }
  bigDraw.D = null; let box; if (fit === 'sel') { const v = old && !was ? old.viewBox.baseVal.width : 150, q = window.PLACES2[mapSel], W = Math.max(40, Math.min(v, 150)), H = W / as; box = { x0: q.x - W / 2, y0: q.y - H / 2, W, H }; } else box = bigDraw.out || (fit ? stageBox(M, as, fit, r.width) : cur()); bigDraw.out = null; void from;
  let owners = null;
  if (bigYear != null) { owners = L.mapOwnersAt(P, bigYear) || null; if (owners) for (const id of new Set(Object.values(owners))) if (!M.facs[id]) { const f = L.mapFacInfo(P, id); if (f) M.facs[id] = f; } }
  host.innerHTML = WMAP.render(M, { box, view: bigView, sel: mapSel, owners, deep: true, face: mapFace(P), home: homeAt(P) });
  const inCity = v => { const id = tileNear(P, M, v.x0 + v.W / 2, v.y0 + v.H / 2, v.W); if (!id) return false; bigCity = id === P.place ? null : id; mapSel = id; bigTab = 'at'; bigDraw('town'); bigTime(); bigSide(); return true; };
  WMAP.mount(host, { M, zoom: true, min: tileOn(P) ? 30 : 0, inner: homeAt(P), onEnd: inCity, onIn: () => bigStep('vil'), onView: b => mark(stageAt(M, b.W)), onPick: id => { mapSel = id; bigTab = 'at'; bigDraw(); bigSide(); }, onSpot: spot }); mark(fit && fit !== 'sel' && fit !== 'bond' ? fit : stageAt(M, box.W));
  bigDraw.owners = owners; bigDraw.M = M;
}
// 연대 막대: 다섯 해마다 남긴 판도
function bigTime() {
  const el = document.getElementById('bigmap'), P = P_(), M = L.mapData(P), ys = (M.hist || []).concat([P.year]).filter((y, i, a) => a.indexOf(y) === i);
  const box = el.querySelector('.bm-time'); const plain = bigDraw.D || ['land', 'name', 'bond'].includes(bigView); if (plain) bigYear = null; if (ys.length < 2 || plain) { box.style.display = 'none'; return; }
  box.style.display = ''; const i = bigYear == null ? ys.length - 1 : Math.max(0, ys.indexOf(bigYear));
  box.innerHTML = `<span class="bm-y">${bigYear == null ? '올해' : L.whenWord(P, bigYear)} 판도</span><input type="range" min="0" max="${ys.length - 1}" value="${i}" step="1"><span class="bm-ends">${L.whenWord(P, ys[0])} · 올해</span>`;
  const inp = box.querySelector('input');
  inp.oninput = () => { const y = ys[+inp.value]; bigYear = +inp.value === ys.length - 1 ? null : y; box.querySelector('.bm-y').textContent = `${bigYear == null ? '올해' : L.whenWord(P, y)} 판도`; bigDraw(); bigSide(); };
}
function bigSide() {
  const el = document.getElementById('bigmap'); if (!el) return;
  const P = P_(), M = bigDraw.M || L.mapData(P), owners = bigDraw.owners, side = el.querySelector('.bm-side');
  const facs = mapFacList(M, owners).map(f => Object.assign({ color: WMAP.color(f, bigView) }, f)), V = { M, facs };
  const sel = M.places.find(p => p.id === mapSel) || M.places.find(p => p.id === M.here);
  const ownId = sel && !WMAP.hidden(M, sel.id) && (owners ? owners[sel.id] : sel.own), own = ownId && (M.facs[ownId] || L.mapFacInfo(P, ownId));
  const go = p => WAY.placeBtn(P, p.id);
  const rumor = sel ? (M.sites || []).filter(s => s.place === sel.id) : [];
  const card = sel ? `<div class="bm-card">${typeof BLD === 'undefined' || !BLD.town(sel.id) ? '' : BLD.svg(BLD.town(sel.id, true), 'town')}<div class="bm-cn"><b>${esc(sel.n)}</b><span class="mut">${esc(sel.r)} · ${PLACE_T[sel.t] || ''}</span></div>
    ${own ? `<div class="bm-own"><i style="background:${WMAP.color(own, bigView).fill};border-color:${WMAP.color(own, bigView).edge}"></i><span><b>${esc(own.n)}</b>의 땅${own.mine ? ' · 내 소속' : ''}${!owners && own.goal && (!L.CHART || !P.v2 || L.CHART.open(P, sel.id)) ? `<small>${esc(own.goal)}</small>` : ''}</span></div>` : '<div class="mut" style="margin:4px 0">쥔 세력이 없는 땅이다.</div>'}
    ${markLines(sel, true)}${rumor.map(s => `<div class="bm-mk">· ${esc(s.k)} 소문${s.want.length ? ` — ${esc(s.want.join('·'))} 쪽이 노린다` : ''}</div>`).join('')}
    <div class="mp-go">${go(sel)}</div>${sel.id === M.here ? chartCard(P) + WAY.spots(P) : WAY.then(P, sel.id)}${goPlan(P, sel.id)}${(l => l.length ? `<div class="h5">이곳의 인연</div>${more(l.map(x => whoRow(P, M, x)), 4, '나머지 사람')}` : '')((M.people || []).filter(x => x.at === sel.id))}${landCard(P, sel.id) || toldLine(P, sel.id)}</div>` : '';
  const news = owners ? '' : mapSites(V), key = { fac: '세력', rel: '내 편과 적', name: '사람', bond: '그림의 뜻' }[bigView] || '그림의 뜻';
  const T = [bigDraw.D && L.ZONE && ['zone', '우리 동네'], ['who', '인연'], ['at', sel ? sel.n : '고을'], news && ['news', '소식'], !bigDraw.D && ['key', key]].filter(Boolean); if (!T.some(t => t[0] === bigTab)) bigTab = 'at';
  const body = bigTab === 'zone' ? zoneCard(P) : bigTab === 'who' ? whoList(P, M) : bigTab === 'news' ? news : bigTab === 'key' ? `${owners ? `<div class="h5">${L.whenWord(P, bigYear)}의 세력</div>` : ''}${mapLegend(P, V, true, bigView)}` : card;
  side.innerHTML = `<div class="bm-head"><b>지금 ${esc(L.atText(P))}</b><span style="margin-left:auto"></span><button class="mini ghost" id="bmClose">닫기</button></div>${WAY.strip(P, { quiet: true })}<div class="bm-tabs">${T.map(([k, n]) => `<button class="${k === bigTab ? 'on' : ''}" data-bt="${k}">${esc(n)}</button>`).join('')}</div>${body}`; side.scrollTop = bigSide.keep || 0; bigSide.keep = 0;
  side.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => { bigTab = b.dataset.bt; bigSide(); });
  side.querySelectorAll('.wrow[data-who]').forEach(b => b.onclick = () => { const q = window.PLACES2[b.dataset.who]; mapSel = b.dataset.who; if (WMAP.sees(M, q.x, q.y)) bigDraw('sel'); bigTab = 'at'; bigSide(); });
  side.querySelector('#bmClose').onclick = closeBigMap; chartBind(side); if (bigTab === 'zone') zoneBind(side, bigSide);
  side.querySelectorAll('.mrow[data-p]').forEach(b => b.onclick = () => { mapSel = b.dataset.p; bigTab = 'at'; bigDraw('sel'); bigSide(); });
  const host = el.querySelector('.bm-svg'); bindInfl(side, host);
  side.querySelectorAll('.flg .fl[data-f]').forEach(c => {
    c.onmouseenter = () => WMAP.highlight(host, c.dataset.f); c.onmouseleave = () => WMAP.highlight(host, null);
    c.onclick = () => { const f = M.facs[c.dataset.f] || L.mapFacInfo(P, c.dataset.f); if (f && f.home && window.PLACES2[f.home]) { mapSel = f.home; bigTab = 'at'; bigDraw('sel'); bigSide(); } };
  });
}
// 큰 지도에서 길을 고르면 그 자리만 다시 그린다. 떠나기로 했으면 지도를 접고 길을 보여 준다
function bigAfter(w) { const el = document.getElementById('bigmap'); if (!el) return; if (w === 'go' || w === 'visit') return closeBigMap(); { const k = WAY.at(); if (w === 'open' && k) mapSel = k; } const side = el.querySelector('.bm-side'), top = side.scrollTop; bigDraw(); bigSide(); side.scrollTop = top; }
