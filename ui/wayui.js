// 찾아가기와 길의 화면(2026-12-26 사용자: 찾아가기가 너무 힘들다, 지도로 옮기는 것도 길을 따라 몇 달 동안). 규칙은 v2/engine/world/journey.js(LIFE.GO)가 맡고 여기서는 묻고 보인다.
//  WAY.act(P, n)    사람 줄 끝의 단추 하나. 같은 고을이면 바로 찾아가고, 멀면 길 고르기를 편다. 안 되면 까닭을 적는다
//  WAY.plan(P, to)  길 고르기: 빠른 길, 싼 길, 편한 길. 「길을 직접 짠다」를 펴면 구간마다 방법을 고르고 함께 갈 사람을 정한다
//  WAY.swap(P)      길 위에서 가는 방법을 바꾸는 칸
//  WAY.strip(P)     지금 걸린 일: 곧 찾아갈 사람, 곧 떠날 길, 걷고 있는 길. 물리거나 되돌아간다
//  WAY.stage(P)     걷는 동안 이야기 자리에 펴는 지도. 달마다 한 걸음씩 길을 따라 움직인다. 시간을 붙들지 않는다
/* global LIFE, WAYS, P_, L, Game, esc, $, pane, tabs, story, cur, portrait, imgTag, PLACES2, WMAP, ageText, moWord, bar, isMobile, setTab, tab, STORY_TAB */
(function (G) {
'use strict';
const W = G.WAY = {}, GO = () => L.GO, nm = id => (PLACES2[id] || {}).n || '', J = (w, j) => L._in.J(w, j);
let open = null; // 길 고르기를 편 사람이나 고을: 'n:번호' | 'p:고을'
W.at = () => { if (!open) return null; if (open[0] === 'p') return open.slice(2); const P = P_(), n = P.bonds.find(b => 'n:' + b.id === open), v = n && L.GO.visit(P, n); return v ? v.at || null : null; }; // 길을 펴 둔 고을
W.opened = k => open === k; W.reset = () => { open = null; ed = null; mates = []; };
let ed = null, mates = [], held = false; // ed 손수 짜는 길 { ids, by, cut 구간이 갈리는 자리, pick 나눌 구간 }, mates 함께 갈 사람, held 고르는 동안 시간을 세워 두었다
const left = P => L.RP.visitsLeft(P), cnt = n => ['', '한', '두', '세', '네'][n] || L.nativeN(n);

// ---------- 단추 ----------
W.act = function (P, n) {
  if (P.rpWant === n.id || P.pendingTravel && P.pendingHow && P.pendingHow.visit === n.id) return `<button type="button" class="wy-b on" data-way="cancel">그만둔다<small>${P.rpWant === n.id ? '곧 찾아간다' : '곧 떠난다'}</small></button>`;
  if (P.road) return P.road.visit === n.id && !P.road.back ? '<span class="wy-no">만나러 가는 길이다</span>' : '<span class="wy-no">지금은 길 위에 있다</span>'; const v = GO().visit(P, n); if (!v.ok) return `<span class="wy-no">${esc(v.why || '지금 어디 있는지 모른다')}</span>`;
  const word = v.foe ? '마주한다' : G.V4 && v.kind === 'near' ? '찾아 나선다' : '찾아간다'; if (v.kind === 'near') return `<button type="button" class="wy-b" data-way="visit" data-n="${n.id}">${word}</button>`;
  const pl = GO().plan(P, v.at, { round: true }), k = 'n:' + n.id; return `<button type="button" class="wy-b far${open === k ? ' on' : ''}" data-way="open" data-k="${k}" aria-expanded="${open === k}">${word}<small>${pl.mo < 1 ? '며칠 길' : `가는 데 ${pl.word}`}</small></button>`;
};
const money = x => esc(L.money(Math.max(1, Math.round(x)))), WY = m => WAYS[m];
const NM = k => k.length > 2 ? '' : { 'fast,cheap': '빠르고 싼 길', 'fast,ease': '빠르고 편한 길', 'cheap,ease': '싸고 편한 길', fast: '빠른 길', cheap: '싼 길', ease: '편한 길' }[k.join()] || '';
const dur = (x, n, on) => { const w = m => m < 1 ? '며칠' : GO().word(m); return on ? `${w(Math.max(1, x.mo))} 더` : n ? x.mo < 1 ? '며칠이면 다녀온다' : `오가는 데 ${w(x.all)}` : w(x.mo); };
const purse = x => x.work ? '품을 팔며' : x.cost >= 0.5 ? money(x.cost) : '돈이 안 든다';
const opt = (P, n) => ({ round: !!n, with: mates.length ? mates : undefined });
function sheet(P, to, n, on) { // 고를 길 세 가지와 손수 짜는 칸. on이면 이미 길 위에 있다
  const o = on ? { with: P.road.with } : opt(P, n), X = on && P.road, now = x => X && x.ids.join() === X.ids.slice(X.k).join() && x.by.join() === X.by.slice(X.k).join(), L3 = GO().plans(P, to, o).filter(x => !now(x)), a = ` data-to="${to}"${n ? ` data-n="${n.id}"` : ''}`, act = on ? 'swap' : 'go', word = on ? '이 길로 바꾼다' : '떠난다';
  const row = x => { const nmx = NM(x.ks) || (L3.length > 1 ? x.n : word); return `<button type="button" class="wy-p" data-way="${act}" data-how="${x.ks[0]}"${a}><b>${esc(nmx)}</b><span>${esc(x.mo < 1 && x.by.every(m => m === 'walk') ? '걸어서' : LIFE.WAYS.say(x))}</span><em>${dur(x, n, on)}<i>${purse(x)}</i></em></button>`; };
  const M = on ? [] : GO().mates(P), kid = !on && P.age < 15;
  return `<div class="wy-ps">${L3.map(row).join('') || '<p class="wy-no">지금 가는 길보다 나은 길이 없다</p>'}</div>${ed ? hand(P, to, n, on, L3) : `<div class="wy-more"><button type="button" class="wy-l" data-way="hand"${a}>길을 직접 짠다</button>${M.length && !kid ? `<span class="wy-ml">함께 갈 사람</span>${M.map(m => `<button type="button" class="wy-c${mates.includes(m.id) ? ' on' : ''}" data-way="mate" data-m="${m.id}" aria-pressed="${mates.includes(m.id)}">${esc(m.name)}</button>`).join('')}` : ''}</div>`}`;
}
const cuts = E => { const c = [0]; for (let i = 1; i < E.by.length; i++) if (E.by[i] !== E.by[i - 1] || E.cut.includes(i)) c.push(i); c.push(E.by.length); return c; };
function hand(P, to, n, on, L3) { // 구간마다 방법을 고른다. 못 고르는 것은 까닭을 적는다
  const o = on ? { with: P.road.with } : opt(P, n), E = ed, c = cuts(E), x = GO().own(P, E.ids, E.by, o), a = ` data-to="${to}"${n ? ` data-n="${n.id}"` : ''}`; let h = '';
  for (let q = 1; q < c.length; q++) { const i = c[q - 1], j = c[q], no = [], on1 = E.by[i], chips = ['walk', 'horse', 'camel', 'cart', 'boat', 'cara', 'light'].map(m => { const w = GO().can(P, E.ids, i, j, m, o); if (w && m !== on1) { if (m !== 'camel') no.push(`${WY(m).n}: ${w}`); return ''; } return `<button type="button" class="wy-c${m === on1 ? ' on' : ''}" data-way="leg" data-i="${i}" data-j="${j}" data-m="${m}" aria-pressed="${m === on1}" title="${esc(WY(m).d)}">${WY(m).n}</button>`; }).join('');
    h += `<div class="wy-leg"><b>${esc(nm(E.ids[i]))}에서 ${esc(nm(E.ids[j]))}까지</b><div>${chips}${j - i > 1 ? `<button type="button" class="wy-l sm" data-way="cut" data-i="${i}">${E.pick === i ? '그만 나눈다' : '나눈다'}</button>` : ''}</div>${E.pick === i && j - i > 1 ? `<div class="wy-cut"><span>어디서 갈아탈까</span>${E.ids.slice(i + 1, j).map((id, k) => `<button type="button" class="wy-c" data-way="cutat" data-i="${i + 1 + k}">${esc(nm(id))}</button>`).join('')}</div>` : ''}${no.length ? `<details><summary>못 고르는 방법</summary>${no.map(esc).join('<br>')}</details>` : ''}</div>`; }
  const base = L3.filter((p, i) => L3.findIndex(z => z.ids.join() === p.ids.join()) === i);
  return `<div class="wy-hand">${base.length > 1 ? `<div class="wy-base"><span>지나는 길</span>${base.map(p => `<button type="button" class="wy-c${p.ids.join() === E.ids.join() ? ' on' : ''}" data-way="base" data-k="${p.ks[0]}"${a}>${esc(nm(p.ids[Math.floor(p.ids.length / 2)]))} 쪽</button>`).join('')}</div>` : ''}${h}
    <div class="wy-sum">${x ? `<span>${dur(x, n, on)}, ${purse(x)}</span>` : '<span>이렇게는 이어지지 않는다</span>'}${x && x.short ? `<span class="wy-no">${money(Math.ceil(x.short))} 모자란다</span>` : x ? `<button type="button" class="wy-b" data-way="${on ? 'swap' : 'go'}" data-how="own"${a}>이대로 ${on ? '바꾼다' : '떠난다'}</button>` : ''}<button type="button" class="wy-l" data-way="hand"${a}>접는다</button></div></div>`;
}
W.plan = function (P, to, n) {
  const why = GO().why(P, to); if (why) return `<div class="wy-plan"><p class="wy-no">${esc(why)}</p></div>`; const kid = P.age < 15 && !(L.VIL && L.VIL.scale && L.VIL.scale(P).k >= 3) && GO().mates(P).length;
  return `<div class="wy-plan"><p>${esc(nm(P.place))}에서 ${esc(nm(to))}까지 가는 길.${kid ? ' 어른을 따라간다.' : ''}${n && GO().plan(P, to).mo ? ' 만나고 나면 온 길로 돌아온다.' : ''}</p>${sheet(P, to, n)}</div>`;
};
W.swap = P => { const X = P.road; if (!X || open !== 'r:' || X.back) return ''; return `<div class="wy-plan road"><p>${esc(nm(P.place))}에서 ${esc(nm(X.to))}까지 남은 길. 바꾸면 다음 달부터 따른다. 쓰지 않은 삯은 절반 넘게 돌려받는다.</p>${sheet(P, X.to, null, true)}</div>`; };
W.placeBtn = function (P, to) { // 지도의 고을 카드
  if (to === P.place && !P.road) return '<span class="wy-no">지금 있는 곳</span>'; if (P.pendingTravel === to && !(P.pendingHow || {}).visit) return `<button type="button" class="wy-b on" data-way="cancel">그만둔다<small>곧 떠난다</small></button>`;
  const why = GO().why(P, to); if (why) return `<span class="wy-no">${esc(why)}</span>${G.V4 && L.AWOL && L.AWOL.can(P) ? '<button type="button" class="wy-b far" data-way="awol">몰래 나선다<small>돌아오면 벌을 받는다</small></button>' : ''}`; const pl = GO().plan(P, to), k = 'p:' + to; return `<button type="button" class="wy-b far${open === k ? ' on' : ''}" data-way="open" data-k="${k}" aria-expanded="${open === k}">떠난다<small>${pl.mo < 1 ? '며칠 길' : pl.word}</small></button>`;
};
// ---------- 지역 안에서 오가기(v2/engine/world/local.js LIFE.LOC) ----------
// W.spots(P)  지금 있는 고을에서 갈 수 있는 곳과 고른 곳의 카드. W.then(P, to)  다른 고을로 떠나며 닿은 뒤 들를 곳을 미리 고른다
let spot = null, then = null;
W.pickSpot = id => { spot = id; };
const KIND = [['문파', '문파의 대문'], ['외딴집', '외딴집'], ['마을', '마을'], ['동네', '성 안의 동네']];
const chip = (s, on, w) => `<button type="button" class="wy-c${on ? ' on' : ''}" data-way="${w}" data-s="${esc(s.id)}" aria-pressed="${on}">${esc(s.n)}</button>`;
const dayWord = s => ['한나절', '하루', '이틀', '사나흘', '이레', '열흘 남짓'][s.day];
W.go = function (P, s) { // 고른 곳 하나: 사이, 거리, 가면 할 일, 가는 방법
  const LC = L.LOC, set = P.outWant && P.outTo && P.outTo.id === s.id; if (set) return `<div class="wy-go"><span class="wy-note">${esc(J(s.n, '으로'))} 가기로 했다. ${when()}</span><button type="button" class="wy-l" data-way="unspot">그만둔다</button></div>`;
  const why = LC.why(P, s), ways = LC.ways(P, s), can = LC.why2(P, s) ? [] : LC.acts(P, s); return `${can.length ? `<div class="zc-r"><span>가면</span><div>${can.map(a => esc(a.t)).join(', ')}</div></div>` : ''}${why ? `<p class="wy-no l">${esc(why)}${/[.]$/.test(why) ? '' : '.'}</p>` : `<div class="wy-go">${ways.map(w => `<button type="button" class="wy-b${w.k === 'walk' ? '' : ' far'}" data-way="local" data-s="${esc(s.id)}" data-k="${w.k}">${ways.length > 1 ? `${esc(w.n)} 간다` : '간다'}<small>${esc(w.day)}${w.cost ? `, ${money1(w.cost)}` : ''}${w.acts === 1 ? ', 한 가지 일만' : ''}</small></button>`).join('')}</div>`}`;
};
const money1 = x => esc(L.money(x));
const face = s => typeof BLD === 'undefined' ? '' : BLD.svg(BLD.fac(s.v, true), 'card', s.n); // 대문의 생김새(ui/buildart.js)
W.spots = function (P, o = {}) { // o.skip: 약도가 이미 보여 주는 갈래
  const LC = L.LOC, l = LC && !P.road ? LC.spots(P) : []; if (!l.length || P.age < 6) return ''; const sel = l.find(s => s.id === spot), load = P.loc && P.loc.load;
  const card = sel && sel.k !== o.skip ? `<div class="zc-d">${sel.k === '문파' ? face(sel) : ''}<b>${esc(sel.n)}</b> <span class="mut">${esc(sel.sub)} · ${dayWord(sel)} 길${LC.famWord(P, sel) ? ` · ${esc(LC.famWord(P, sel))}` : ''}</span>${W.go(P, sel)}</div>` : '';
  const groups = KIND.filter(([k]) => k !== o.skip).map(([k, n]) => [n, l.filter(s => s.k === k), k]).filter(x => x[1].length).map(([n, a, k]) => `<div class="wy-grp"><span>${n}</span><div>${a.map(s => chip(s, spot === s.id, 'spot')).join('')}</div></div>${sel && sel.k === k ? card : ''}`).join(''); // 카드는 고른 갈래 바로 밑에 편다
  return `<div class="wy-loc"><div class="h5">이 고을에서 갈 곳</div>${load ? `<p class="wy-note">${esc(J(load.g, '을를'))} 한 짐 지고 있다. ${esc(load.from)}에서 산 것이다.</p>` : ''}${groups}</div>`;
};
// 지도에서 누른 자리에 뜨는 표(ui/tileview.js). k는 'p:고을'이거나 고을 안의 곳(LIFE.LOC). 갈 수 없는 곳이면 까닭을 적는다
W.pop = function (P, k) {
  if (k.startsWith('p:')) { const to = k.slice(2), p = PLACES2[to]; if (!p || to === P.place) return ''; const head = `<b>${esc(p.n)}</b> <span class="mut">${esc(p.r)}</span>`;
    if (P.age < 6) return head + '<p class="wy-no l">아직 혼자 나가기에는 어리다.</p>'; if (P.pendingTravel === to && !(P.pendingHow || {}).visit) return `${head}<div class="wy-go"><span class="wy-note">곧 떠난다.</span><button type="button" class="wy-l" data-way="cancel">그만둔다</button></div>`;
    const why = GO().why(P, to); return why ? `${head}<p class="wy-no l">${esc(why)}</p>` : `${head}<div class="wy-ps">${GO().plans(P, to, {}).map(x => `<button type="button" class="wy-p" data-way="go" data-how="${x.ks[0]}" data-to="${to}"><b>${esc(NM(x.ks) || '떠난다')}</b><span>${esc(x.mo < 1 && x.by.every(m => m === 'walk') ? '걸어서' : LIFE.WAYS.say(x))}</span><em>${dur(x, null)}<i>${purse(x)}</i></em></button>`).join('')}</div>`; }
  const LC = L.LOC, s = LC && !P.road && LC.spot(P, k); if (!s) return ''; if (P.age < 6) return `<b>${esc(s.n)}</b><p class="wy-no l">아직 혼자 나가기에는 어리다.</p>`; const f = LC.famWord(P, s);
  return `<b>${esc(s.n)}</b> <span class="mut">${esc(s.sub)} · ${dayWord(s)} 길${f ? ` · ${esc(f)}` : ''}</span>${W.go(P, s)}`;
};
W.then = function (P, to) { // 다른 고을 카드: 닿은 뒤 그 안에서 들를 곳
  const LC = L.LOC; if (!LC || to === P.place) return ''; const l = LC.spots(P, to); if (!l.length || GO().why(P, to)) return ''; const pend = P.pendingTravel === to && !(P.pendingHow || {}).visit, on = pend ? (P.pendingHow || {}).then : then && then.to === to ? then.id : null, s = l.find(x => x.id === on);
  return `<div class="wy-loc"><div class="wy-grp"><span>닿은 뒤 들를 곳</span><div>${l.map(x => chip(x, x.id === on, 'then').replace('data-way', `data-to="${to}" data-way`)).join('')}</div></div>${s && s.k === '문파' ? face(s) : ''}${s ? `<p class="wy-note">${esc(J(nm(to), '으로'))} 간 다음 ${dayWord(s)}${esc(J(dayWord(s), '을를').slice(dayWord(s).length))} 더 가 ${esc(s.n)}까지 간다.${pend ? '' : ' 가는 방법은 「떠난다」에서 고른다.'}</p>` : ''}</div>`;
};
const thenWord = P => { const id = P.road ? P.road.then : (P.pendingHow || {}).then, to = P.road ? P.road.to : P.pendingTravel, s = id && L.LOC && L.LOC.spots(P, to).find(x => x.id === id); return s ? ` 닿으면 ${s.n}까지 간다.` : ''; };
const when = W.when = (v = '간다') => Game.paused ? `시간이 멈춰 있다. <button type="button" class="wy-l" data-way="run">흐르게 한다</button>` : cur ? `지금 일을 마치면 ${v}.` : `이달 안에 ${v}.`;
W.strip = function (P, o = {}) {
  const V = GO().view(P); if (V) return `<div class="wy-strip road"><b>${V.back ? `${esc(J(nm(V.to), '으로'))} 돌아가는 길` : V.who ? `${esc(J(V.who.name, '을를'))} 만나러 가는 길` : `${esc(J(nm(V.to), '으로'))} 가는 길`}</b><span>${esc(W.spot(V))}. ${esc(WAYS[V.way].by)} 가는 중이다. 닿기까지 ${V.word}.${V.back ? '' : esc(thenWord(P))}</span>${W.turns(V)}${cur || isMobile() ? W.swap(P) : ''}</div>`; // 이야기 자리가 보이면 고르는 칸은 거기에만 편다
 
  const n = P.bonds.find(b => b.id === (P.rpWant || P.pendingTravel && (P.pendingHow || {}).visit));
  if (P.rpWant && n) return `<div class="wy-strip"><b>${esc(J(n.name, '을를'))} 찾아가기로 했다</b><span>${when()}</span><button type="button" class="wy-l" data-way="cancel">그만둔다</button></div>`;
  if (P.pendingTravel) { const pl = GO().pending(P), mo = pl.mo; return `<div class="wy-strip"><b>${n ? `${esc(J(n.name, '을를'))} 만나러 ` : ''}${esc(J(nm(P.pendingTravel), '으로'))} 떠나기로 했다</b><span>${esc(LIFE.WAYS.say(pl))} ${GO().road(mo)}이다.${esc(thenWord(P))} ${when()}</span><button type="button" class="wy-l" data-way="cancel">그만둔다</button></div>`; }
  if (P.outWant && P.outTo) { const s = L.LOC.spot(P, P.outTo.id); if (s) return `<div class="wy-strip"><b>${esc(J(s.n, '으로'))} 가기로 했다</b><span>${when()}</span><button type="button" class="wy-l" data-way="unspot">그만둔다</button></div>`; }
  const hold = P.age >= 10 && GO().hold(P); if (hold) return `<div class="wy-strip"><b>먼 길은 나서지 못한다</b><span>${esc(hold)}.${GO().visit && !P.jail && !P.captivity && !P.closed && left(P) ? ' 같은 고을 사람은 만날 수 있다.' : ''}</span></div>`; if (o.quiet || P.age < 10) return ''; const k = left(P); return `<div class="wy-strip calm"><span>${k ? `올해 ${cnt(k)} 번 더 찾아갈 수 있다` : '올해는 더 찾아갈 틈이 없다'}</span></div>`;
};
W.soon = function (P) { // 떠나기로 한 뒤 이야기 자리에 적는 한 줄. 휴대폰에서는 인연 탭이 닫히므로 여기서 알린다
  const n = P.bonds.find(b => b.id === (P.rpWant || P.pendingTravel && (P.pendingHow || {}).visit)); if (!P.pendingTravel && !(P.rpWant && n)) return '';
  const t = P.pendingTravel ? `${n ? `${J(n.name, '을를')} 만나러 ` : ''}${J(nm(P.pendingTravel), '으로')} 떠나기로 했다.` : `${J(n.name, '을를')} 찾아가기로 했다.`;
  return `<div class="scene-line">${esc(t)}${Game.paused ? ' 시간이 멈춰 있다.' : ''}</div><div class="wy-ctl">${Game.paused ? '<button type="button" class="wy-l" data-way="run">시간을 흐르게 한다</button>' : ''}<button type="button" class="wy-l" data-way="cancel">그만둔다</button></div>`;
};
W.spot = V => { const a = V.cum[V.k] || 0, b = V.cum[V.k + 1]; return b > a && V.at - a > (b - a) * 0.3 ? `${J(nm(V.place), '을를')} 지나 ${J(nm(V.next), '으로')} 가는 길` : `지금 ${nm(V.place)}`; }; // 고을과 고을 사이에 있으면 그렇게 적는다
W.turns = V => `<span class="wy-t">${V.back ? '' : `<button type="button" class="wy-l${open === 'r:' ? ' on' : ''}" data-way="open" data-k="r:" aria-expanded="${open === 'r:'}">${V.swap ? '바꾸기로 했다' : '가는 방법을 바꾼다'}</button><button type="button" class="wy-l${V.turn === 'back' ? ' on' : ''}" data-way="back">${V.turn === 'back' ? '계속 간다' : '되돌아간다'}</button>`}<button type="button" class="wy-l${V.turn === 'stay' ? ' on' : ''}" data-way="stay">${V.turn === 'stay' ? '계속 간다' : `${esc(nm(V.place))}에 머문다`}</button></span>`;
W.after = w => bigAfter(w); // 큰 지도(ui/mapui.js)
W.gone = () => redraw('visit'); // 다른 화면에서 찾아가기로 했을 때(ui/bagui.js)
const redraw = w => { if ((w === 'go' || w === 'visit') && isMobile() && tab !== STORY_TAB) { if (W.after) W.after(w); return setTab(STORY_TAB); }
  if (document.activeElement && document.activeElement.blur && /INPUT/.test(document.activeElement.tagName)) document.activeElement.blur(); pane(); tabs(); if (!cur) story(); if (W.after) W.after(w);
  if (w === 'spot') document.querySelectorAll('#pane .wy-loc .zc-d, #bigmap .wy-loc .zc-d').forEach(x => BOOK.show(x));
  if (w === 'open' && open) document.querySelectorAll('#pane .wy-plan, #bigmap .wy-plan').forEach(x => BOOK.show(x)); }; // 맨 아래 줄에서 펴도 길 고르기가 보인다
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-way]'); if (!b || typeof Game === 'undefined' || !Game.P) return; e.preventDefault(); e.stopPropagation();
  const P = Game.P, w = b.dataset.way, id = b.dataset.n;
  if (w === 'open') { const k = b.dataset.k; open = open === k ? null : k; ed = null; mates = []; if (k === 'r:') hold(open === k); }
  else if (w === 'visit') { L.RP.want(P, id); open = null; }
  else if (w === 'go') { const o = Object.assign({ k: b.dataset.how, with: mates.slice() }, b.dataset.how === 'own' && ed ? { ids: ed.ids, by: ed.by } : {}); if (id) L.RP.want(P, id, o); else { if (then && then.to === b.dataset.to) o.then = then.id; GO().set(P, b.dataset.to, o); then = null; } W.reset(); }
  else if (w === 'spot') spot = spot === b.dataset.s ? null : b.dataset.s;
  else if (w === 'local') { const s = L.LOC.want(P, b.dataset.s, b.dataset.k); if (!s) redraw('visit'); else redraw(w); return; }
  else if (w === 'unspot') L.LOC.cancel(P);
  else if (w === 'then') { const id = b.dataset.s, to = b.dataset.to; if (P.pendingTravel === to && P.pendingHow) P.pendingHow.then = P.pendingHow.then === id ? null : id; else then = then && then.id === id ? null : { to, id }; }
  else if (w === 'swap') { GO().swap(P, Object.assign({ k: b.dataset.how }, b.dataset.how === 'own' && ed ? { ids: ed.ids, by: ed.by } : {})); W.reset(); hold(false); }
  else if (w === 'hand' || w === 'base') { const n = id && P.bonds.find(x => x.id === +id), l = GO().plans(P, b.dataset.to, P.road ? { with: P.road.with } : opt(P, n)), x = l.find(z => z.ks.includes(b.dataset.k)) || l[0]; ed = ed && w === 'hand' || !x ? null : { ids: x.ids.slice(), by: x.by.slice(), cut: [], pick: null }; }
  else if (w === 'mate') { const m = +b.dataset.m; mates = mates.includes(m) ? mates.filter(x => x !== m) : mates.concat(m).slice(-3); ed = null; }
  else if (w === 'leg' && ed) { const c = cuts(ed); ed.cut = c.slice(1, -1); for (let i = +b.dataset.i; i < +b.dataset.j; i++) ed.by[i] = b.dataset.m; ed.pick = null; }
  else if (w === 'cut' && ed) ed.pick = ed.pick === +b.dataset.i ? null : +b.dataset.i;
  else if (w === 'cutat' && ed) { ed.cut = cuts(ed).slice(1, -1).concat(+b.dataset.i); ed.pick = null; }
  else if (w === 'awol') L.AWOL.go(P);
  else if (w === 'cancel') GO().cancel(P);
  else if (w === 'back' || w === 'stay') GO().turn(P, w);
  else if (w === 'skip') Game.roadSkip = true;
  else if (w === 'run') { Game.paused = false; bar(); if (isMobile() && tab !== STORY_TAB) return setTab(STORY_TAB); }
  redraw(w);
}, true);

// 길 위에서 방법을 고르는 동안만 시간을 세운다. 고르거나 접으면 다시 흐른다
function hold(on) { if (on && !Game.paused) { held = true; Game.paused = true; bar(); } else if (!on && held) { held = false; Game.paused = false; bar(); } }

// ---------- 걷는 동안의 지도 ----------
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = null, raf = 0;
W.off = () => { const h = document.getElementById('wayStage'), st = document.getElementById('stage'); if (h) h.remove(); if (st) st.classList.remove('onroad'); S = null; cancelAnimationFrame(raf); };
function at(track, d) { // 길 위의 거리 d에 있는 점
  const { pts, seg } = track; let k = 0; d = Math.max(0, d); while (k < seg.length - 2 && seg[k + 1] <= d) k++; const t = seg[k + 1] > seg[k] ? Math.min(1, (d - seg[k]) / (seg[k + 1] - seg[k])) : 1, l = pts[k], x = t * (l.length - 1), i = Math.min(l.length - 2, Math.floor(x)), u = x - i;
  return [l[i][0] + (l[i + 1][0] - l[i][0]) * u, l[i][1] + (l[i + 1][1] - l[i][1]) * u, k, t];
}
function mark(d) { const [x, y, k, t] = at(S.track, d); { const m = S.by[Math.min(k, S.by.length - 1)], T = S.me.querySelector('.wy-tag text'); if (T && T.textContent !== WAYS[m].n) T.textContent = WAYS[m].n; } S.me.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`); const done = S.track.pts.slice(0, k).flat().concat(S.track.pts[k].slice(0, Math.floor(t * (S.track.pts[k].length - 1)) + 1), [[x, y]]); S.trod.setAttribute('d', 'M' + done.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')); }
W.stage = function (P) { // story()가 부른다. 길 위이고 떠 있는 일이 없을 때만 편다
  const V = GO() && GO().view(P), st = document.getElementById('stage'); if (!V || cur || !st || st.classList.contains('history-open')) { W.off(); return false; }
  const key = V.ids.join() + V.back + V.by.join(), host0 = document.getElementById('wayStage');
  if (!S || S.key !== key || !host0) {
    W.off(); const h = document.createElement('div'); h.id = 'wayStage'; h.setAttribute('role', 'img'); st.prepend(h); st.classList.add('onroad'); const r = h.getBoundingClientRect(), as = Math.max(0.7, (r.width || 800) / (r.height || 420)), M = L.mapData(P), pts = V.ids.map(id => PLACES2[id]);
    for (const l of [M.sight, M.trod]) if (l) for (const p of pts) l.push({ x: p.x, y: p.y, r: 22 }); M.marked = M.places.filter(p => V.ids.includes(p.id)); M.road = null; M.pending = null; M.via = V.ids; M.people = (M.people || []).filter(x => x.at === V.to && V.who && x.n.id === V.who.id);
    const pad = 24, x0 = Math.min(...pts.map(p => p.x)) - pad, x1 = Math.max(...pts.map(p => p.x)) + pad, y0 = Math.min(...pts.map(p => p.y)) - pad, y1 = Math.max(...pts.map(p => p.y)) + pad; const sm = document.getElementById('sceneMessage'), sr = sm && sm.getBoundingClientRect(), low = sr && sr.height && r.height ? Math.max(0, Math.min(0.32, (r.bottom - sr.top) / r.height)) : 0.23, keep = 1 - Math.max(low + 0.05, 0.28); let w = Math.max(90, x1 - x0), H = Math.max(70, y1 - y0) / keep; if (w / H < as) w = H * as; else H = w / as; const mid = y => y - H * keep / 2; // 아래쪽은 글이 덮는다. 가는 곳까지 글 위에 보이게 한다
    h.innerHTML = WMAP.render(M, { box: { x0: (x0 + x1) / 2 - w / 2, y0: mid((y0 + y1) / 2), W: w, H }, view: 'land', quiet: true }); const svg = WMAP.mount(h, {}); if (!svg) return false;
    const track = { pts: WMAP.roadPts(V.ids), seg: V.cum }, all = track.pts.flat();
    svg.insertAdjacentHTML('beforeend', `<g class="wy-over"><path class="wy-r0" d="M${all.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}" vector-effect="non-scaling-stroke"/>${track.pts.map((l, i) => V.by[i] === 'boat' || V.by[i] === 'light' ? `<path class="wy-m ${V.by[i]}" d="M${l.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}" vector-effect="non-scaling-stroke"/>` : '').join('')}<path class="wy-r1" vector-effect="non-scaling-stroke"/><g class="wy-me"><g class="sc"><path d="M0 0L-7 -10H7Z" fill="#c4261a"/><circle cy="-27" r="21" fill="#c4261a"/><foreignObject x="-18" y="-45" width="36" height="36"><div xmlns="http://www.w3.org/1999/xhtml" class="wm-face">${imgTag(portrait(P), '', true)}</div></foreignObject><g class="wy-tag"><rect x="-22" y="4" width="44" height="20" rx="10"/><text y="18.5" text-anchor="middle"></text></g></g></g></g>`);
    S = { key, track, by: V.by, me: svg.querySelector('.wy-me'), trod: svg.querySelector('.wy-r1'), d: Math.max(0, V.at - (V.d / 60)) }; mark(S.d);
  }
  document.getElementById('wayStage').setAttribute('aria-label', `${nm(V.ids[0])}에서 ${nm(V.to)}까지 가는 길. 지금 ${nm(V.place)}`);
  if (S.to !== V.at) { S.to = V.at; const from = S.d, to = V.at, t0 = performance.now(), ms = calm() ? 0 : Math.min(1200, W.month * (Game.auto ? 0.5 : 1) / Math.max(1, Game.speed || 1)); cancelAnimationFrame(raf); if (ms < 60) { S.d = to; mark(to); } else { const step = t => { if (!S) return; const u = Math.max(0, Math.min(1, (t - t0) / ms)); S.d = from + (to - from) * u; mark(S.d); if (u < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); } }
  return true;
};
W.month = 1200; // 길 위의 한 달(한 배에서). ui/core.js 진행기가 이만큼 쉰다. 빠르기를 올리면 그만큼 줄고 「건너뛰기」면 쉬지 않는다
W.line = function (P) { // 대화 자리에 적는 지금 형편
  const V = GO().view(P); if (!V) return ''; const X = V.ids.slice(V.k + 1, -1).map(nm), who = V.who && !V.back;
  return `<div class="scene-kicker">${ageText(P.age)} · ${esc(moWord(P.month))} · ${esc(nm(V.place))}</div><div class="scene-line">${V.back ? `${esc(J(nm(V.to), '으로'))} 돌아가는 길이다.` : who ? `${esc(J(V.who.name, '을를'))} 만나러 ${esc(J(nm(V.to), '으로'))} 가는 길이다.` : `${esc(J(nm(V.to), '으로'))} 가는 길이다.`} ${esc(WAYS[V.way].by)} 간다. 닿기까지 ${V.word}${X.length ? `. 앞으로 ${esc(X.slice(0, 3).join(', '))}${X.length > 3 ? ' 들을' : J(X[X.length - 1], '을를').slice(X[X.length - 1].length)} 지난다` : ''}.</div><div class="wy-ctl">${Game.roadSkip ? '' : '<button type="button" class="wy-l" data-way="skip">건너뛰기</button>'}${W.turns(V)}</div>${W.swap(P)}`;
};
const css = document.createElement('style'); css.textContent = `
.wy-loc{margin:4px 0 14px}.wy-loc .wy-c,.wy-go button,.zc-d .wy-go button{margin:0}.wy-loc .zc-d{margin:0 0 12px}.wy-grp{display:flex;gap:10px;margin:0 0 8px;align-items:flex-start}.wy-grp>span{flex:none;width:74px;padding-top:9px;font:700 12.5px/1.35 "Noto Sans KR",sans-serif;color:#7a6238;word-break:keep-all}.wy-grp>div{flex:1;min-width:0;display:flex;flex-wrap:wrap;gap:6px}.wy-go{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}.wy-note{margin:0 0 8px;font:13.5px/1.55 "Noto Sans KR",sans-serif;color:#5d4f3b;word-break:keep-all}.wy-go .wy-note{margin:0;flex:1}.wy-no.l{text-align:left;margin:8px 0 0}
.wy-b{appearance:none;border:0;border-radius:4px;background:#8f2a1d;color:#fff8ea;font:700 13.5px/1.25 "Noto Sans KR",sans-serif;padding:8px 13px;min-height:40px;cursor:pointer;white-space:nowrap;text-align:center}.wy-b small{display:block;margin-top:2px;font:500 11.5px/1.2 "Noto Sans KR",sans-serif;color:#f1d9c0}
.wy-b.far{background:#3a3126}.wy-b.far small{color:#d9c9a6}.wy-b.on{background:#f3e6c8;color:#5a2a1a;box-shadow:inset 0 0 0 1px #b99565}.wy-b.on small{color:#7a5a3a}.wy-b:not(.on):hover{filter:brightness(1.12)}.wy-b:focus-visible,.wy-l:focus-visible{outline:2px solid #c8961e;outline-offset:2px}
.wy-no{font:500 12.5px/1.45 "Noto Sans KR",sans-serif;color:#7b6c56;word-break:keep-all;text-align:right}
.wy-l{appearance:none;border:1px solid #b9a37c;border-radius:4px;background:#fffaf0;color:#4a3a26;font:600 12.5px/1.2 "Noto Sans KR",sans-serif;padding:7px 11px;min-height:34px;cursor:pointer;white-space:nowrap}.wy-l.on{background:#8f2a1d;border-color:#8f2a1d;color:#fff8ea}
.wy-plan{margin:2px 0 10px;padding:10px 12px;background:#fff8e8;border:1px solid #e0cc9e;border-radius:6px}.wy-plan p{margin:0 0 8px;font:14px/1.6 "Noto Sans KR",sans-serif;color:#4a3d2c;word-break:keep-all;text-align:left}.wy-plan p.wy-no{margin:0}.wy-ps{display:grid;gap:6px}.wy-p{appearance:none;display:grid;grid-template-columns:auto 1fr auto;gap:2px 12px;align-items:center;text-align:left;width:100%;border:1px solid #cdb383;border-radius:5px;background:#fffdf6;color:#3a2e20;padding:9px 12px;min-height:46px;cursor:pointer;font:13.5px/1.4 "Noto Sans KR",sans-serif;word-break:keep-all}.wy-p b{color:#8f2a1d;font-weight:700;white-space:nowrap}.wy-p span{color:#5d4f3b}.wy-p em{font-style:normal;font-weight:700;text-align:right;white-space:nowrap}.wy-p i{display:block;font-style:normal;font-weight:500;font-size:12px;color:#7a6a50}.wy-p:hover{background:#fff3d6;border-color:#a8804a}
.wy-more,.wy-base,.wy-cut,.wy-leg>div,.wy-sum{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.wy-more{margin-top:8px}.wy-ml,.wy-base>span,.wy-cut>span{font:500 12.5px/1.4 "Noto Sans KR",sans-serif;color:#6d5f4a}.wy-ml{margin-left:4px}
.wy-c{appearance:none;border:1px solid #cdb383;border-radius:16px;background:#fffdf6;color:#4a3a26;font:600 12.5px/1.2 "Noto Sans KR",sans-serif;padding:7px 12px;min-height:34px;cursor:pointer}.wy-c.on{background:#3a3126;border-color:#3a3126;color:#fff8ea}.wy-l.sm{padding:6px 9px}
.wy-hand{margin-top:10px;padding-top:10px;border-top:1px solid #e6d5ac;display:grid;gap:10px}.wy-leg>b{display:block;margin-bottom:5px;font:700 13px/1.4 "Noto Sans KR",sans-serif;color:#4a3a26}.wy-leg details{margin-top:4px;font:12.5px/1.6 "Noto Sans KR",sans-serif;color:#7b6c56}.wy-leg summary{cursor:pointer}.wy-cut{margin-top:6px}.wy-sum>span:first-child{font:700 13.5px/1.4 "Noto Sans KR",sans-serif;color:#4a3a26;margin-right:auto}
.wy-plan.road{flex:1 1 100%;order:4;margin:4px 0 0}#sceneMessage .wy-plan{margin-top:10px;max-height:42vh;overflow:auto}.wy-p:focus-visible,.wy-c:focus-visible{outline:2px solid #c8961e;outline-offset:2px}
.wy-strip{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:0 0 10px;padding:9px 12px;background:#fff3d8;border:1px solid #e0c480;border-radius:6px;font:13.5px/1.5 "Noto Sans KR",sans-serif;color:#4a3d2c;word-break:keep-all}.wy-strip b{color:#7a2a1a;flex:1 1 auto}.wy-strip>span{flex:1 1 100%;order:2}.wy-strip>.wy-t{order:3}.wy-strip.calm{background:none;border:0;padding:0 0 4px;margin:0;color:#6d5f4a}
.wy-t{display:flex;gap:6px;flex-wrap:wrap}
#stage.onroad>#sceneArt{display:none}#wayStage{position:absolute;inset:0;z-index:0;overflow:hidden;background:#d8cba6}#wayStage svg.wm{width:100%;height:100%;display:block}
svg.wm .wy-r0{fill:none;stroke:#8e1f14;stroke-width:3;stroke-dasharray:2 8;stroke-linecap:round;opacity:.75}svg.wm .wy-m{fill:none;stroke-width:4;stroke-linecap:round}svg.wm .wy-m.boat{stroke:#2f6d8c}svg.wm .wy-m.light{stroke:#4d7a3a}.wy-tag rect{fill:#fff8ea;stroke:#c4261a}.wy-tag text{font:700 12px "Noto Sans KR",sans-serif;fill:#7a2a1a}svg.wm .wy-r1{fill:none;stroke:#b8321f;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
.mp-go{margin:8px 0 4px}.wrow .wr-a{margin-left:auto;flex:none;max-width:120px;text-align:right}
.wy-ctl{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
@media(max-width:700px){.wy-b{min-height:44px;padding:8px 12px}.wy-l,.wy-c{min-height:42px}.wy-p{grid-template-columns:1fr auto}.wy-p b{grid-column:1}.wy-p span{grid-column:1}.wy-p em{grid-column:2;grid-row:1/3}}`; document.head.append(css);
})(window);
