// 소지품(2026-12-26 사용자: 소지품과 상점 화면을 고쳐야 한다). 몸에 지닌 것이 먼저 오고 나머지는 쓰임으로 묶는다.
// 줄마다 무엇에 쓰는지 한마디를 적고, 누르면 펴져서 견줌, 파는 값, 건넬 사람이 나온다. 지금 못 하는 일은 까닭을 적는다. 규칙은 v2/engine/systems/bag.js·economy.js
/* global Game, P_, L, esc, $, pane, tabs, itemTag, itemArt, estateHTML, INV_ICON, WAY, npcFace, imgTag, unkName */
(function (G) {
'use strict';
const U = G.BAGUI = {}, B = () => L.BAG, E = () => L.ECON, J = (w, j) => L._in.J(w, j);
let open = null, give = null;
const GR = [['약', d => ['pill', 'heal', 'cure', 'mend', 'side'].includes(d.use)], ['병기와 갑옷', d => ['arm', 'mail', 'hone'].includes(d.use) || d.ore], ['책', d => d.use === 'read'], ['보물과 물건', () => true]];
// 무엇에 쓰나
const what = (P, it, d) => it.job ? `${it.job.toN} ${it.job.shop}에 전할 짐` : it.broken ? d.use === 'mail' ? '해졌다. 철방에서 기워야 입는다' : '부러졌다. 철방에서 이어야 쓴다' : it.pill ? L.pillOver(P.realm, it.q) >= 1 ? '내공이 되지만 지금 내 그릇에는 세다' : '먹고 다스리면 내공이 된다'
  : { heal: '다친 데를 아물린다', cure: '몸에 든 독을 푼다', mend: '깊은 상처를 다스린다', side: '늙음을 늦춘다고 한다', arm: it.worn ? '손에 드는 병기' : E().versus(P, d, it.lv, it.id), mail: it.worn ? '칼을 덜 깊이 맞는다' : E().versus(P, d, it.lv, it.id), read: it.read ? '다 읽었다' : `읽으면 ${J(d.stat || '학식', '이가')} 는다`, hone: '병기의 날을 세운다' }[d.use] || (d.ore ? '좋은 철방에 맡기면 병기가 된다' : (it.tags || []).includes('귀함') ? '귀한 물건이다. 팔거나 건넨다' : '팔거나 남에게 건넨다');
// 지금 못 쓰는 까닭
const cant = (P, it, d) => it.job ? '' : it.broken ? '' : { heal: '지금은 다친 데가 없다', mend: '지금은 다친 데가 없다', cure: '지금은 몸에 독이 없다', read: it.read ? '' : '글을 몰라 읽지 못한다', hone: P.weapon >= 1 ? '올해는 이미 날을 세웠다' : '세울 만한 병기가 없다' }[d.use] || '';
const pend = P => { const p = String(P.pending || ''); if (p === 'shop') return '곧 가게에 들른다'; const it = /^(bag|shop):/.test(p) && B().get(P, p.replace(/^\w+:/, '')); return !it ? '' : p.startsWith('shop') ? `곧 ${J(it.n, '을를')} 팔러 간다` : `곧 ${J(it.n, '을를')} ${B().verb(P, it) === '벗어 둔다' ? '벗는다' : '쓴다'}`; };
const icon = x => `<span class="bg-i">${itemTag(x.art || itemArt(x.n) || x.alt, '') || `<i>${esc(x.ch || INV_ICON[x.k] || '物')}</i>`}</span>`;
function near(P) { return P.bonds.filter(n => (n.rels || []).length && n.name && !n.beast && n.alive !== false).map(n => ({ n, v: L.GO.visit(P, n) })).filter(x => x.v.ok && x.v.kind === 'near' && !x.v.foe).sort((a, b) => (b.n.bond || 0) - (a.n.bond || 0)); }
function more(P, x, d) {
  const it = x.it, t = E() ? E().takers(P, it) : { why: '' }, no = x.verb ? '' : cant(P, it, d), can = !it.job && !it.worn, sell = 'shop:' + it.id, l = can && give === it.id ? near(P) : [];
  return `<div class="bg-d">${d.d ? `<p>${esc(L.recText(P, d.d))}.</p>`.replace('..', '.') : ''}${it.from && it.from !== '전에 얻은 것' ? `<p class="mut">${esc(it.from)}에서 얻었다.</p>` : ''}${no ? `<p class="mut">${esc(no)}.</p>` : ''}
   <div class="bg-a">${t.key ? `<button type="button" class="wy-b far${P.pending === sell ? ' on' : ''}" data-bag="${sell}">${P.pending === sell ? '그만둔다' : '판다'}<small>${esc(t.n)} · ${esc(L.money(t.v))}</small></button>` : t.why ? `<span class="wy-no">${esc(t.why)}</span>` : ''}${can ? `<button type="button" class="wy-b far${give === it.id ? ' on' : ''}" data-bg-give="${esc(it.id)}" aria-expanded="${give === it.id}">건넨다<small>줄 사람을 고른다</small></button>` : ''}</div>
   ${can && give === it.id ? l.length && L.RP.visitsLeft(P) ? `<div class="bg-g">${l.slice(0, 12).map(({ n }) => `<button type="button" data-bg-to="${n.id}" data-it="${esc(it.id)}">${`<span>${imgTag(npcFace(n, P), '', true)}</span>`}<b>${esc(unkName(n.name) ? '???' : n.name)}</b><small>${esc((n.rels || [])[0] || '')}</small></button>`).join('')}</div>` : `<p class="mut">${esc(P.road ? '길 위에 있다.' : L.RP.visitsLeft(P) ? '같은 고을에 건넬 사람이 없다.' : '올해는 더 찾아갈 틈이 없다.')}</p>` : ''}</div>`;
}
function row(P, x) {
  if (!x.it) return `<div class="bg"><div class="bg-m">${icon(x)}<span class="bg-t"><b>${esc(L.recText(P, x.n))}</b><small>${esc([x.k, x.d && L.recText(P, x.d)].filter(Boolean).join(' · '))}</small></span></div></div>`;
  const it = x.it, d = B().def(it), on = open === it.id, k = 'bag:' + it.id;
  return `<div class="bg${on ? ' open' : ''}"><button type="button" class="bg-m" data-bg="${esc(it.id)}" aria-expanded="${on}">${icon(x)}<span class="bg-t"><b>${esc(L.recText(P, x.n))}</b><small>${esc(what(P, it, d))}</small></span></button>${x.verb ? `<button type="button" class="wy-b${P.pending === k ? ' on' : ''}" data-bag="${esc(k)}">${P.pending === k ? '그만둔다' : esc(x.verb)}</button>` : ''}${on ? more(P, x, d) : ''}</div>`;
}
// 거래 장부(2026-12-28): 주문한 것, 맡긴 쇠, 갚을 외상, 낯이 익은 집. 전에는 어디에서도 볼 수 없었다
const BOOK_CH = { due: '債', order: '訂', work: '鍛', ban: '閉', keep: '店', give: '納' };
function book(P) {
  if (!E() || !E().book || P.age < 10) return ''; const l = E().book(P), s = E().supplyAt(P), or = a => a.map((w, i) => i < a.length - 1 ? w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? '이나' : '나') : w).join(' ');
  if (s && !E().closed(P)) l.unshift({ k: 'give', n: s.done ? '올해 낼 것은 이미 댔다' : s.shop.length ? `${or(s.shop)}에 내 것을 댈 수 있다` : `이 고을에는 내 것을 받을 ${J(or(s.far), '이가')} 없다`, d: s.done ? '이듬해에 다시 받는다' : s.shop.length ? '한 해에 한 번 받는다. 가게에 들러 넘긴다' : '큰 성에 가면 받는 집이 있다' });
  return l.length ? `<section class="bs"><h4>거래 장부</h4>${l.map(x => `<div class="bg bkr${x.hot ? ' hot' : ''}"><div class="bg-m"><span class="bg-i"><i aria-hidden="true">${BOOK_CH[x.k]}</i></span><span class="bg-t"><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span></div>${x.tag ? `<span class="bk-t">${esc(x.tag)}</span>` : ''}</div>`).join('')}</section>` : '';
}
// 독낭: 독을 다루지 않는 사람에게는 접어 둔다
const ills = P => L.STA && L.STA.symptomsHTML ? L.STA.symptomsHTML(P) : ''; // 앓는 데가 있으면 맨 위
function poison(P) { const h = L.STA && L.STA.html ? L.STA.html(P).slice(ills(P).length) : ''; if (!h) return ''; const t = P.toxicology || {}, any = o => Object.values(o || {}).some(n => n > 0), used = String(P.pending || '').startsWith('toxicology') || any(t.stock) || any(t.materials) || (t.samples || []).length || (t.recipes || []).length; return `<details class="bg-x"${(U.pox == null ? used : U.pox) ? ' open' : ''}><summary>독낭과 약재</summary>${h}</details>`; }
U.html = function (P) {
  const inv = L.inventory(P), bag = inv.filter(x => x.it), rest = inv.filter(x => !x.it), worn = bag.filter(x => x.it.worn), job = bag.filter(x => x.it.job), free = bag.filter(x => !x.it.worn && !x.it.job), g = GR.map(([t]) => [t, []]);
  for (const x of free) { const d = B().def(x.it); g[GR.findIndex(y => y[1](d))][1].push(x); }
  const shut = E() ? E().closed(P) : '', p = pend(P), sec = (t, l) => l.length ? `<section class="bs"><h4>${t}</h4>${l.map(x => row(P, x)).join('')}</section>` : '';
  const slot = (t, no, f) => { const x = worn.find(y => f(B().def(y.it), y.it)), idle = !x && free.find(y => f(B().def(y.it), y.it) && !y.it.broken); /* 짐에 넣고 다니는 것과 손에 든 것은 다르다 */ if (idle) no = `${t === '병기' ? '손에 든 것이 없다' : '받쳐 입지 않았다'}. ${J(idle.it.n, '은는')} 짐에 들어 있다`; return x ? row(P, x) : `<div class="bg none"><div class="bg-m"><span class="bg-i"><i aria-hidden="true">空</i></span><span class="bg-t"><b>${t}</b><small>${no}</small></span></div></div>`; };
  return `${ills(P)}<div class="bg-p"><span><small>지닌 돈</small><b>${L.READ ? esc(L.READ.purse(P.wealth)) : L.money(P.wealth)}</b></span>${shut ? `<span class="wy-no">${esc(shut)}</span>` : `<button type="button" class="wy-b${P.pending === 'shop' ? ' on' : ''}" data-bag="shop">${P.pending === 'shop' ? '그만둔다' : E().inHouse(P) ? '사문 창고에 들른다' : '가게에 들른다'}</button>`}</div>
   ${p ? `<div class="wy-strip"><b>${esc(p)}</b><span>${WAY.when('한다')}</span></div>` : ''}
   ${P.age >= 6 ? `<section class="bs"><h4>몸에 지닌 것</h4>${slot('병기', '지닌 것이 없다', (d, it) => it.lv != null || d.use === 'arm')}${slot('속갑', '받쳐 입은 것이 없다', d => d.use === 'mail')}</section>` : ''}
   ${sec('맡은 짐', job)}${book(P)}${g.map(([t, l]) => sec(t, l)).join('')}${bag.length ? '' : '<p class="mut">짐에 든 것이 없다. 가게에서 사거나, 사건에서 얻는다.</p>'}${window.ARTBOOK ? ARTBOOK.kit(P) : ''}${sec('익힌 책과 그 밖의 것', rest)}${estateHTML(P)}${window.ARTBOOK ? '' : poison(P)}`;
};
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-bg],[data-bg-give],[data-bg-to]'); if (!b || !Game.P) return; const P = Game.P;
  if (b.dataset.bg) { open = open === b.dataset.bg ? null : b.dataset.bg; give = null; }
  else if (b.dataset.bgGive) give = give === b.dataset.bgGive ? null : b.dataset.bgGive;
  else if (L.RP.want(P, b.dataset.bgTo)) { P.rpGive = { n: +b.dataset.bgTo, it: b.dataset.it }; give = null; return WAY.gone(); }
  pane();
}, true);
document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('.bg-x')) U.pox = e.target.open; }, true);
const css = document.createElement('style'); css.textContent = `
.bg{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 10px;padding:7px 0;border-bottom:1px solid var(--line,#e3d8c0)}
.bg-m{display:grid;grid-template-columns:48px minmax(0,1fr);gap:11px;align-items:center;min-height:50px;padding:0;border:0;background:none;text-align:left;color:inherit;font:inherit}button.bg-m{cursor:pointer}.bg-m:focus-visible{outline:2px solid #c8961e;outline-offset:2px;border-radius:4px}
.bg-i{display:grid;place-items:center;width:48px;height:48px;border-radius:6px;background:#efe5cc}.bg-i img{max-width:42px;max-height:42px}.bg-i i{font:400 20px var(--serif,"Gowun Batang",serif);color:#8a7552;font-style:normal}
.bg-t{min-width:0;word-break:keep-all}.bg-t b{display:block;font:700 15px/1.35 "Noto Sans KR",sans-serif;color:#2b2218}.bg-t small{display:block;font:400 12.5px/1.45 "Noto Sans KR",sans-serif;color:#5f523f}.bg.none .bg-i{background:none;box-shadow:inset 0 0 0 1px #d8c8a4}.bg.none b{color:#7b6c56;font-weight:600}
.bg-d{grid-column:1/-1;padding:8px 0 4px}.bg-d p{margin:0 0 6px;font:14px/1.6 "Noto Sans KR",sans-serif;color:#4a3d2c;word-break:keep-all}.bg-d p.mut{color:#7b6c56}.bg-d p b{color:#8f2a1d;margin-right:4px}.bg-a{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px}.bg-a .wy-no{text-align:left}
.bg-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px;margin-top:10px}.bg-g button{display:block;padding:8px 4px;border:1px solid #cdb98f;border-radius:5px;background:#fffaf0;cursor:pointer;text-align:center}.bg-g span{display:block;width:44px;height:48px;margin:0 auto 4px;overflow:hidden;border-radius:4px}.bg-g img{width:100%;transform:scale(2.05);transform-origin:50% 5%}.bg-g b{display:block;font:700 13px "Noto Sans KR",sans-serif;color:#2b2218}.bg-g small{font:12px "Noto Sans KR",sans-serif;color:#6d5f4a}
.bk-t{align-self:center;max-width:9em;text-align:right;font:12.5px/1.45 "Noto Sans KR",sans-serif;color:#5f523f;word-break:keep-all}.bkr.hot .bg-t b,.bkr.hot .bk-t{color:#8f2a1d}
.bg-x{margin-top:16px;border-top:1px solid var(--line,#d7c9ae)}.bg-x>summary{padding:12px 0;font:700 15px/1.4 var(--serif,"Gowun Batang",serif);color:#3a2d1e;cursor:pointer}.bg-x .status-card{margin:0;padding:0;border:0;background:none;color:#4a3d2c}.bg-x .status-card>h3{display:none}
.bg-p{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 0 10px;border-bottom:1px solid var(--line,#d7c9ae);margin-bottom:6px}.bg-p small{display:block;font:12.5px "Noto Sans KR",sans-serif;color:#7b6c56}.bg-p b{font:700 18px/1.3 var(--serif,"Gowun Batang",serif);color:#2b2218}`; document.head.append(css);
})(window);
