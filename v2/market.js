// 가게와 선물 화면. 상태는 v2/engine/systems/economy.js가 { market } 조각으로 넘기고, 고른 행동 { a, i, … }을 돌려준다. 값과 되고 안 되고는 엔진이 정하고 여기서는 보이기만 한다.
// 왼쪽에 주인과 그 사람의 말, 오른쪽에 진열. 가게마다 물건을 놓는 자리가 다르다: 장터 멍석, 약방 약장, 철방 벽걸이, 상회 옻칠 선반, 흑점 검은 천, 창고 궤짝.
(function (G) {
'use strict';
const css = `
#market{position:fixed;inset:0;z-index:9000;overflow:hidden;background:#1d1a17;color:#f7efdf;font-family:"Gowun Batang",serif;opacity:0;transition:opacity .3s}
#market.on{opacity:1}
#market button{font:inherit;color:inherit;cursor:pointer}
#market .mk-bg{position:absolute;inset:0;background-size:cover;background-position:center 60%}
#market .mk-shade{position:absolute;inset:0;background:linear-gradient(90deg,#14100d66,#14100dd9 46%)}
#market .mk-fig{position:absolute;bottom:0;left:max(1vw,calc(50% - 860px));width:min(36vw,560px);height:min(86vh,940px);display:flex;align-items:flex-end;justify-content:center;pointer-events:none}
#market .mk-fig img{height:100%;width:auto;filter:drop-shadow(0 12px 26px #0008)}
#market .mk-say{position:absolute;left:max(2vw,calc(50% - 860px));bottom:28px;width:min(36vw,560px);min-height:132px;padding:26px 28px 22px;background:#191410ea;border:1px solid #8b7450;border-radius:4px;box-shadow:inset 0 0 0 4px #191410,inset 0 0 0 5px #5d4c33,0 18px 40px #0009}
#market .mk-say p{margin:0;font-size:20px;line-height:1.75;word-break:keep-all;text-wrap:pretty}
#market .mk-name{position:absolute;left:22px;top:-21px}#market .mk-name .vn-name{margin:0;font-size:17px}
#market .mk-main{position:absolute;right:max(2vw,calc(50% - 860px));top:24px;bottom:28px;width:min(58vw,1080px);display:flex;flex-direction:column;gap:14px}
#market .mk-head{display:flex;align-items:center;gap:18px}
#market h2{margin:0;padding:8px 26px;background:#2a1d13;border:1px solid #a78b5d;box-shadow:inset 0 0 0 3px #2a1d13,inset 0 0 0 4px #6b5535;font-size:25px;font-weight:700;letter-spacing:.1em;white-space:nowrap}
#market .mk-purse{margin-left:auto;font-size:17px;color:#e6d6b2;text-align:right}#market .mk-purse small{display:block;font-size:13px;color:#b9a783}
#market .mk-tabs{display:flex;gap:8px}
#market .mk-tabs button,#market .mk-foot button{padding:10px 20px;border:1px solid #8b7450;border-radius:3px;background:#191410d9;font-size:16px}
#market .mk-tabs button.on{background:#f3e6c8;color:#241b12}
#market button:not(:disabled):hover,#market button:focus-visible{border-color:#f3e6c8;outline:0}
#market .mk-shelf{flex:1;min-height:0;overflow:auto;padding:22px 20px 8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));grid-auto-rows:min-content;gap:0 10px;align-content:start;border:1px solid #6b5535;border-radius:4px;background:#241a12e6;scrollbar-color:#8b7450 transparent}
#market .mk-it{position:relative;display:flex;flex-direction:column;align-items:center;gap:0;padding:0 4px 20px;border:0;background:none;text-align:center;animation:mkIn .3s both}
@keyframes mkIn{from{opacity:0;translate:0 8px}}
#market .mk-pic{width:104px;height:104px;display:flex;align-items:flex-end;justify-content:center;transition:translate .15s}
#market .mk-pic img{max-width:100%;max-height:100%;filter:drop-shadow(0 5px 5px #0009)}
#market .mk-pic .mk-ch{margin-top:0;width:74px;height:86px;margin-bottom:4px;display:grid;place-items:center;border:1px solid #6d5230;border-radius:3px;background:linear-gradient(#caa877,#a98452);color:#2c1c0e;font-size:36px;font-weight:700;box-shadow:0 5px 8px #0008,inset 0 0 0 3px #b9935f,inset 0 0 0 4px #7d5f38}
#market .mk-plank{align-self:stretch;height:9px;margin:0 -9px 9px;background:linear-gradient(#7a4c2b,#4a2b17);box-shadow:0 5px 7px #0007}
#market .mk-it b{font-size:16px;font-weight:700;line-height:1.35;word-break:keep-all}
#market .mk-it span{margin-top:4px;font-size:14px;color:#e4c98f}
#market .mk-it i{font-style:normal;font-size:13px;color:#d7a583;margin-top:2px}
#market .mk-it.far span{color:#a18f73}
#market .mk-it.gone .mk-pic{opacity:.2;filter:grayscale(1)}#market .mk-it.gone b{color:#a18f73}
#market .mk-it:hover .mk-pic,#market .mk-it.sel .mk-pic{translate:0 -7px}
#market .mk-it.sel b{color:#ffe7b0}#market .mk-it.sel .mk-plank{background:linear-gradient(#d9b873,#8b6a35)}
#market .mk-it.room .mk-pic::before{content:"";position:absolute;top:8px;width:96px;height:96px;border-radius:50%;background:radial-gradient(#e9c98055,#0000 70%)}
#market .mk-lab{grid-column:1/-1;font-size:15px;color:#cdb88c;padding:2px 4px 12px}
#market[data-k="장터"] .mk-shelf{background:repeating-linear-gradient(92deg,#8c744aee 0 7px,#7d663eee 7px 14px)}#market[data-k="장터"] .mk-plank{height:5px;background:#0003;box-shadow:none;border-radius:50%;margin:0 14px 9px}#market[data-k="장터"] .mk-it b{color:#fffaf0;text-shadow:0 1px 3px #000c}#market[data-k="장터"] .mk-it span,#market[data-k="장터"] .mk-it i{color:#fff0c9;text-shadow:0 1px 3px #000c}
#market[data-k="약방"] .mk-shelf{background:#3b2616f0;gap:10px;padding:16px}#market[data-k="약방"] .mk-it{padding:8px 6px 14px;border:1px solid #6e4a2a;border-radius:2px;background:linear-gradient(#54361f,#432a18);box-shadow:inset 0 1px 0 #80583480}#market[data-k="약방"] .mk-plank{width:16px;height:16px;align-self:center;border-radius:50%;margin:5px 0 7px;background:radial-gradient(circle at 35% 30%,#e3c37e,#7b5b28)}#market[data-k="약방"] .mk-it.sel{border-color:#e3c37e}
#market[data-k="철방"] .mk-shelf{background:linear-gradient(#24211ff2,#1a1614f2)}#market[data-k="철방"] .mk-it{padding-top:20px}#market[data-k="철방"] .mk-it::before{content:"";position:absolute;top:0;width:2px;height:24px;background:#8a7f76;box-shadow:0 -3px 0 3px #4d4640}#market[data-k="철방"] .mk-plank{height:1px;background:#5a4f47;box-shadow:none;margin:6px 20px 9px}#market[data-k="철방"] .mk-shade2{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 -160px 200px #c4521a40}
#market[data-k="흑점"] .mk-shelf{background:radial-gradient(ellipse at 50% 0,#33283aee,#0f0c11f5 70%)}#market[data-k="흑점"] .mk-plank{height:3px;background:#4b3a52;box-shadow:none}#market[data-k="흑점"] .mk-bg,#market[data-k="경매"] .mk-bg{filter:brightness(.55)}
#market[data-k="창고"] .mk-plank{height:20px;background:repeating-linear-gradient(90deg,#6b5233 0 30px,#4e3b23 30px 32px)}
#market .mk-det{display:flex;gap:18px;align-items:center;min-height:118px;padding:16px 20px;background:#191410ea;border:1px solid #8b7450;border-radius:4px}
#market .mk-det div{flex:1;min-width:0}#market .mk-det h3{margin:0 0 4px;font-size:19px}#market .mk-det p{margin:0;font-size:16px;line-height:1.6;color:#e2d5ba;word-break:keep-all}#market .mk-det p+p{color:#c3ae83;font-size:15px}
#market .mk-act{flex:none!important;display:grid;grid-template-columns:repeat(2,auto);gap:8px}
#market .mk-act button{padding:11px 18px;border:1px solid #a78b5d;border-radius:3px;background:#33271b;font-size:16px;white-space:nowrap}
#market .mk-act button.mk-do{background:#8f2f22;border-color:#c9694f}#market button:disabled{opacity:.42;cursor:default}
#market .mk-list em i{display:block;font-style:normal;color:#e4c98f}#market .mk-det h3 small{margin-left:10px;font-size:15px;font-weight:400;color:#e4c98f}
#market .mk-short{color:#f0a080;font-weight:700}
#market .mk-foot{display:flex;gap:10px;justify-content:flex-end}
#market .mk-list{flex:1;min-height:0;overflow:auto;scrollbar-width:thin;scrollbar-color:#8b7450 #0000;padding-bottom:2px;display:grid;align-content:start;gap:10px}
#market .mk-list button{display:flex;align-items:center;gap:20px;padding:16px 22px;border:1px solid #8b7450;border-radius:3px;background:#1d1712ed;text-align:left;animation:mkIn .3s both}
#market .mk-list b{font-size:19px;white-space:nowrap}#market .mk-list em{font-style:normal;font-size:16px;color:#cdbb97;word-break:keep-all}#market .mk-list span{margin-left:auto;font-size:16px;color:#e4c98f;white-space:nowrap}
#market.street .mk-shade{background:linear-gradient(#14100d4d,#14100d8c)}#market.street .mk-list{flex:none;max-height:66vh}
#market.street .mk-main{left:50%;right:auto;transform:translateX(-50%);width:min(880px,92vw);top:9vh}
#market.street .mk-list button{padding:18px 26px}#market.street .mk-list b{min-width:9em}#market .shut{opacity:.5}
#market .mk-note{margin:0;padding:14px 20px;background:#191410ea;border-left:3px solid #a78b5d;font-size:17px;line-height:1.6}
@media(max-width:900px){#market .mk-fig{left:-4vw;width:48vw;height:calc(34vh - 50px);top:56px;bottom:auto}#market .mk-fig{overflow:hidden;align-items:flex-start}#market .mk-fig img{height:62vh}#market .mk-shade{background:linear-gradient(#14100d59,#14100df0 34%)}#market .mk-say{left:40vw;right:12px;top:64px;bottom:auto;width:auto;min-height:0;max-height:25vh;overflow:auto;padding:20px 16px 12px}#market .mk-name{position:static;margin-bottom:6px}#market .mk-say p{font-size:16px;line-height:1.6}#market .mk-main{left:10px;right:10px;width:auto;top:10px;bottom:calc(10px + env(safe-area-inset-bottom));gap:9px}#market .mk-head{height:42px;margin-bottom:calc(34vh - 52px)}#market h2{font-size:18px;padding:6px 14px}#market .mk-purse{font-size:14px;margin-left:auto}#market .mk-shelf{grid-template-columns:repeat(3,1fr);padding:14px 8px 4px}#market .mk-pic{width:78px;height:78px}#market .mk-pic .mk-ch{width:58px;height:66px;font-size:27px}#market .mk-it b{font-size:14px}#market .mk-it span,#market .mk-it i{font-size:12.5px}#market .mk-tabs button,#market .mk-foot button{padding:10px 13px;font-size:15px}#market .mk-det{flex-direction:column;align-items:stretch;gap:10px;padding:12px 14px;min-height:0}#market .mk-act{display:flex;flex-wrap:wrap}#market .mk-act button{flex:1;padding:10px 8px;font-size:15px}#market .mk-det p{font-size:15px}#market.street .mk-head{margin-bottom:0}#market.street .mk-main{left:12px;right:12px;width:auto;transform:none;top:16px}#market .mk-list button,#market.street .mk-list button{flex-wrap:wrap;gap:4px 14px;padding:13px 16px}#market .mk-list b{min-width:0!important;white-space:normal;font-size:17px}#market .mk-list em{width:100%;order:3;font-size:14.5px}}
@media(max-height:560px) and (min-width:901px){#market .mk-det{min-height:0;padding:10px 14px}#market .mk-pic{width:76px;height:76px}#market .mk-main{top:10px;bottom:10px;gap:8px}#market .mk-say p{font-size:16px}}
@media(prefers-reduced-motion:reduce){#market *,#market{animation-duration:.01s!important;transition:none!important}}`;
const PLACE = { 장터: 'market', 약방: 'town2', 철방: 'town3', 상회: 'manor2', 헌책방: 'market3', 골동품점: 'manor', 흑점: 'market3_night', 경매: 'palace', 창고: 'sect2' };
const DEAL = { 장터: '먹을거리와 약, 가벼운 선물', 약방: '약과 약재. 상처와 독도 본다', 철방: '병기와 갑옷. 고치고 벼린다', 상회: '먼 곳의 귀한 물건. 값나가는 것도 산다', 헌책방: '책', 골동품점: '보물과 장신구', 흑점: '내력을 묻지 않는 물건', 경매: '이름난 물건', 창고: '공적으로 받는 물건' }; // 어디서 무엇을 다루나
const LABEL = { 약방: '약을 짓는다', 철방: '일을 맡긴다', 상회: '거래 장부' };
let el = null, tab = 'buy', shopKey = '', picked = null, cancel = null;
const q = s => el.querySelector(s), pic = x => (x = { ch: x.ch, art: x.art || itemArt(x.n) || x.alt }).art ? `<img src="art/items/${esc(x.art)}.webp" alt="">` : `<span class="mk-ch">${esc(x.ch || '物')}</span>`;
function ensure() {
  if (el) return;
  if (!document.getElementById('mkCss')) { const s = document.createElement('style'); s.id = 'mkCss'; s.textContent = css; document.head.append(s); }
  el = document.createElement('div'); el.id = 'market'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = '<div class="mk-bg"></div><div class="mk-shade"></div><div class="mk-shade2"></div><div class="mk-fig"></div><div class="mk-say" aria-live="polite"><div class="mk-name"></div><p></p></div><div class="mk-main"></div>';
  document.body.append(el); requestAnimationFrame(() => el && el.classList.add('on'));
}
function close() { const x = el; el = null; cancel = null; tab = 'buy'; shopKey = ''; picked = null; if (x) { x.classList.remove('on'); setTimeout(() => x.remove(), 320); } }
function setBg(P, id) { const f = G.BG_FILES && BG_FILES.has(id) ? id : bgOf(P, null); q('.mk-bg').style.backgroundImage = f ? `url(art/bg/${f}.webp)` : ''; }
function person(P, n, line) {
  const id = n ? n.look || npcFace(n, P, { out: true }) : ''; /* look: v4에서 지도에 선 주인의 얼굴 */ const f = q('.mk-fig'); if (f.dataset.id !== String(id)) { f.dataset.id = id; f.innerHTML = id ? imgTag(id, '', true) : ''; }
  q('.mk-name').innerHTML = n ? V2_CAST_UI.name(n.name, false) : ''; q('.mk-say').style.display = line ? '' : 'none';
  // 따옴표로만 된 말은 이름판이 대신하므로 떼고 보인다
  q('.mk-name').style.visibility = line && !/^["“]/.test(line) ? 'hidden' : ''; /* 몸짓만 적은 줄은 말이 아니다. 이름표를 떼어 둔다 */ const m = String(line || '').match(/^"([^"]*)"$/); q('.mk-say p').textContent = m ? m[1] : line || '';
}
const shelfItem = (x, sel, k) => `<button class="mk-it ${x.empty ? 'gone' : ''} ${x.room ? 'room' : ''} ${sel ? 'sel' : ''} ${x.can === false ? 'far' : ''}" data-i="${esc(x.i != null ? x.i : x.id)}" style="animation-delay:${k * 25}ms"><div class="mk-pic">${pic(x)}</div><div class="mk-plank"></div><b>${esc(x.n)}</b>${x.empty ? '<i>자리만 남았다</i>' : `<span>${esc(String(x.tag).replace('한 냥이 채 안 되는 돈', '한 냥 조금 못 됨'))}</span>${x.note ? `<i>${esc(x.note)}</i>` : ''}`}</button>`;
const head = (t, m) => `<div class="mk-head"><h2>${esc(t)}</h2><div class="mk-purse"><small>지닌 돈</small>${esc(m.purse)}</div></div>`;

function street(P, m, send) {
  el.className = 'on street'; el.dataset.k = ''; setBg(P, 'market'); person(P, null, '');
  q('.mk-main').innerHTML = head(m.town || '창고', m) + (m.note ? `<p class="mk-note">${esc(m.note)}</p>` : '') + `<div class="mk-list">${m.list.map((s, k) => `<button data-i="${s.i}" class="${s.open ? '' : 'shut'}" style="animation-delay:${k * 45}ms"><b>${esc(s.n)}</b><em>${s.open && DEAL[s.k] ? `<i>${DEAL[s.k]}</i> ` : ''}${esc(s.open ? s.sign : s.why || '닫혀 있다')}</em>${s.known ? '<span>낯이 익다</span>' : ''}</button>`).join('')}</div><div class="mk-foot"><button data-leave>돌아간다</button></div>`;
  q('.mk-main').querySelectorAll('[data-i]').forEach(b => b.onclick = () => send({ a: 'go', i: +b.dataset.i })); q('[data-leave]').onclick = () => send({ a: 'leave' });
}
function shop(P, m, send) {
  const key = m.k + m.n + m.town; if (shopKey !== key) { shopKey = key; tab = 'buy'; picked = null; } if (m.pick) { tab = 'bag'; picked = m.pick; }
  const keep = q('.mk-shelf') ? q('.mk-shelf').scrollTop : 0, again = !!keep || q('.mk-main').dataset.key === key + tab; q('.mk-main').dataset.key = key + tab;
  el.className = 'on'; el.dataset.k = m.k; setBg(P, PLACE[m.k] || 'market'); person(P, m.who, m.line);
  m.pick = null; if (tab === 'bag' && !m.bag.length || tab === 'svc' && !m.svc.length) tab = 'buy';
  const tabs = [['buy', m.k === '창고' ? '받는다' : '산다'], m.svc.length ? ['svc', LABEL[m.k] || '맡긴다'] : null, m.bag.length ? ['bag', '판다'] : null].filter(Boolean);
  let body = '', det = '';
  if (tab === 'svc') body = `<div class="mk-list">${m.svc.map(s => `<button data-svc="${esc(s.id)}" ${s.can ? '' : 'disabled'}><b>${esc(s.n)}</b><em>${esc(s.d)}</em><span>${esc(s.tag)}</span></button>`).join('')}</div>`;
  else if (tab === 'bag') { const x = m.bag.find(y => y.id === picked); body = `<div class="mk-shelf">${m.bag.map((y, k) => shelfItem(y, y === x, k)).join('')}</div>`; det = x ? `<div class="mk-det"><div><h3>${esc(x.n)}</h3><p>${x.can ? `${esc(x.tag)}을 쳐주겠다고 한다.`.replace(/(반|개|푼어치)을 /, '$1를 ').replace('반를', '반을') : x.tag === '받지 않는다' ? '이 집에서는 받지 않는다.' : `${esc(x.tag)}. 팔 수 없다.`}</p>${x.d ? `<p>${esc(x.d)}</p>` : ''}</div><div class="mk-act"><button class="mk-do" data-sell ${x.can ? '' : 'disabled'}>넘긴다</button></div></div>` : ''; }
  else { const x = m.items.find(y => y.i === m.sel); body = `<div class="mk-shelf">${m.items.length ? m.items.map((y, k) => shelfItem(y, y === x, k)).join('') : '<div class="mk-lab">남은 물건이 없다.</div>'}</div>`;
    if (x) det = `<div class="mk-det"><div><h3>${esc(x.n)}${x.empty ? '' : ` <small>${esc(x.tag)}</small>`}</h3><p>${esc(x.d)}</p>${x.looked ? `<p>${esc(x.looked)}</p>` : ''}${x.empty ? '' : `<p>${esc(x.use)}${x.short ? `. <b class="mk-short">${esc(x.short)}</b>` : ''}</p>`}</div><div class="mk-act">${x.empty ? (x.order ? '<button class="mk-do" data-a="order">구해 달라고 맡긴다</button>' : '') : `${x.can || !x.credit ? `<button class="mk-do" data-a="buy" ${x.can ? '' : 'disabled'}>${x.merit ? '받는다' : '산다'}</button>` : ''}${x.credit ? '<button class="mk-do" data-a="credit">외상으로 가져간다</button>' : ''}${x.merit ? '' : `<button data-a="haggle" ${x.hag || m.mad ? 'disabled' : ''}>${x.cut ? '깎았다' : '흥정한다'}</button><button data-a="eye" ${x.looked ? 'disabled' : ''}>꼼꼼히 살핀다</button>`}`}</div></div>`; }
  q('.mk-main').innerHTML = head(m.n, m) + `<div class="mk-tabs">${tabs.length > 1 ? tabs.map(t => `<button data-tab="${t[0]}" class="${t[0] === tab ? 'on' : ''}">${t[1]}</button>`).join('') : ''}</div>` + body + det + '<div class="mk-foot">' + (m.solo ? '' : '<button data-back>다른 가게로</button>') + '<button data-leave>돌아간다</button></div>';
  if (again) q('.mk-main').querySelectorAll('.mk-it,.mk-list button').forEach(b => b.style.animation = 'none');
  if (q('.mk-shelf')) q('.mk-shelf').scrollTop = keep;
  const re = () => shop(P, m, send);
  q('.mk-main').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; picked = null; re(); });
  q('.mk-main').querySelectorAll('.mk-it').forEach(b => b.onclick = () => { if (tab === 'bag') { picked = b.dataset.i; re(); } else send({ a: 'look', i: +b.dataset.i }); });
  q('.mk-main').querySelectorAll('[data-svc]').forEach(b => b.onclick = () => send({ a: 'svc', id: b.dataset.svc }));
  q('.mk-main').querySelectorAll('[data-a]').forEach(b => b.onclick = () => send(b.dataset.a === 'credit' ? { a: 'buy', i: m.sel, credit: true } : { a: b.dataset.a, i: m.sel }));
  const s = q('[data-sell]'); if (s) s.onclick = () => { const id = picked; picked = null; send({ a: 'sell', id }); };
  if (!m.solo) q('[data-back]').onclick = () => send({ a: 'back' }); q('[data-leave]').onclick = () => send({ a: 'leave' });
}
function gift(P, m, send) {
  el.className = 'on'; el.dataset.k = '선물'; setBg(P, null); person(P, m.who, m.say ? m.say : m.hint ? `${m.who.name}, ${m.hint}. 그 말을 할 때 눈빛이 달랐던 것을 기억한다.` : '');
  if (m.pick) { picked = m.pick; m.pick = null; }
  const all = m.bag.map(x => Object.assign({ key: 'b' + x.id, own: true }, x)).concat(m.road.map(x => Object.assign({ key: 'r' + x.i }, x))), x = all.find(y => y.key === picked), keep = q('.mk-shelf') ? q('.mk-shelf').scrollTop : 0;
  const cell = (y, k) => shelfItem(Object.assign({}, y, { i: y.key }), y === x, k);
  q('.mk-main').innerHTML = head(m.title || '무엇을 건넬까', m) + `<div class="mk-shelf">${[...new Set(m.bag.map(y => y.lab || '짐에 든 것'))].map(l => `<div class="mk-lab">${esc(l)}</div>` + all.filter(y => y.own && (y.lab || '짐에 든 것') === l).map(cell).join('')).join('')}${m.road.length ? '<div class="mk-lab">가는 길에 살 수 있는 것</div>' + all.filter(y => !y.own).map(cell).join('') : ''}</div>` + (x ? `<div class="mk-det"><div><h3>${esc(x.n)}</h3><p>${esc(x.d)}</p>${x.own ? '' : `<p>${esc(x.from)}에서 산다</p>`}</div><div class="mk-act"><button class="mk-do" data-give>${x.own ? '건넨다' : '사서 건넨다'}</button></div></div>` : '') + '<div class="mk-foot"><button data-leave>그냥 안부만 묻는다</button></div>';
  if (x) q('.mk-main').querySelectorAll('.mk-it').forEach(b => b.style.animation = 'none'); q('.mk-shelf').scrollTop = keep;
  q('.mk-main').querySelectorAll('.mk-it').forEach(b => b.onclick = () => { picked = b.dataset.i; gift(P, m, send); });
  const g = q('[data-give]'); if (g) g.onclick = () => send(x.own ? { a: 'bag', id: x.id } : { a: 'road', i: x.i }); q('[data-leave]').onclick = () => send({ a: 'leave' });
}
function show(m, P) {
  ensure();
  return new Promise(res => {
    let done = false; const send = v => { if (done) return; done = true; document.removeEventListener('keydown', key, true); cancel = null; if (!v || v.a === 'leave' || m.view === 'gift') close(); res(v); };
    const key = e => { if (!el || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape') { e.preventDefault(); send({ a: m.view === 'shop' ? 'back' : 'leave' }); } if (!['Tab', 'Enter', ' '].includes(e.key)) e.preventDefault(); e.stopImmediatePropagation(); };
    cancel = () => send(null); document.addEventListener('keydown', key, true);
    ({ street, shop, gift })[m.view](P, m, send);
  });
}
G.Market = { show, close: () => { if (cancel) cancel(); else close(); }, get open() { return !!el; } };
})(window);
