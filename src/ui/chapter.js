// 장(章) 표지: 장이 바뀔 때 화면을 덮는 먹빛 한 장. 조각은 src/engine/activities/chapters.js가 { chapter }로 넘기고 src/ui/core.js 진행기가 여기로 부른다.
// 막 끝난 장의 「이 시절의 나」가 있으면 먼저 보이고, 누르면 새 장의 이름이 뜬다. 한 번 더 누르면 닫힌다.
(function (G) {
'use strict';
const css = `
#chapterCard{position:fixed;inset:0;z-index:9100;display:grid;place-items:center;overflow:auto;cursor:pointer;background:radial-gradient(120% 80% at 72% 18%,#3a332c 0,#211d19 42%,#12100e 100%);color:#efe5d0;font-family:"Gowun Batang",serif;opacity:0;transition:opacity .6s}
#chapterCard.on{opacity:1}
#chapterCard::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(38% 26% at 20% 82%,#0009,transparent 70%),radial-gradient(30% 34% at 86% 70%,#0007,transparent 72%),radial-gradient(26% 16% at 55% 8%,#6b5a4422,transparent 70%)}
#chapterCard .cc-in{position:relative;width:min(760px,88vw);padding:6vh 0;display:flex;flex-direction:row-reverse;gap:clamp(28px,6vw,72px);align-items:center;justify-content:center}
#chapterCard .cc-head{flex:none;writing-mode:vertical-rl;padding:22px 6px 46px;border-top:1px solid #a78b5d88;border-bottom:1px solid #a78b5d88}
#chapterCard .cc-n{margin:0;font-size:clamp(40px,7vw,64px);font-weight:700;line-height:1.2;letter-spacing:.14em;word-spacing:-.42em;color:#f6ecd8;animation:ccIn 1.1s ease both}
#chapterCard .cc-no{margin-left:14px;font-size:18px;letter-spacing:.3em;color:#d17a5f}
#chapterCard .cc-body{max-width:420px;animation:ccUp .9s .35s ease both}
#chapterCard p{margin:0 0 18px;font-size:19px;line-height:1.95;word-break:keep-all;text-wrap:pretty}
#chapterCard .cc-me{color:#c9b793;margin:0}
#chapterCard .cc-past{flex-direction:column;align-items:flex-start;gap:26px;max-width:560px}
#chapterCard .cc-past h2{margin:0;font-size:26px;letter-spacing:.08em;font-weight:700;color:#f6ecd8}
#chapterCard .cc-past h2 small{display:block;margin-bottom:8px;font-size:15px;letter-spacing:.24em;font-weight:400;color:#c96f55}
#chapterCard .cc-past ul{margin:0;padding:0;list-style:none}
#chapterCard .cc-past li{padding:15px 0;border-top:1px solid #a78b5d44;font-size:19px;line-height:1.8;word-break:keep-all;animation:ccUp .7s both}
#chapterCard .cc-go{position:absolute;right:max(24px,calc(50% - 380px));bottom:max(26px,env(safe-area-inset-bottom));padding:9px 20px;border:1px solid #8b7450;border-radius:2px;background:transparent;color:#d9c9a6;font:15px "Gowun Batang",serif;cursor:pointer}
#chapterCard .cc-go:hover,#chapterCard .cc-go:focus-visible{background:#efe5d0;color:#1d1916;outline:0}
@keyframes ccIn{from{opacity:0;filter:blur(7px)}}
@keyframes ccUp{from{opacity:0;translate:0 12px}}
@media(max-width:640px){#chapterCard .cc-in{flex-direction:column;align-items:flex-start;gap:28px;padding:9vh 0 96px}#chapterCard .cc-head{align-self:flex-end}#chapterCard p,#chapterCard .cc-past li{font-size:17px}}
@media(prefers-reduced-motion:reduce){#chapterCard,#chapterCard *{animation:none!important;transition:none!important}}`;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
let shut = null;
function show(seg) {
  if (shut) shut();
  if (!document.getElementById('ccCss')) { const s = make('style'); s.id = 'ccCss'; s.textContent = css; document.head.append(s); }
  return new Promise(res => {
    const el = make('div'); el.id = 'chapterCard'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', `${seg.no} ${seg.n}`);
    const back = document.activeElement, pages = [];
    if (seg.past) pages.push(() => { const d = make('div', 'cc-in cc-past'), h = make('h2'), u = make('ul'); h.append(make('small', '', seg.past.n), '이 시절의 나'); seg.past.lines.forEach((t, k) => { const li = make('li', '', t); li.style.animationDelay = 0.25 + k * 0.25 + 's'; u.append(li); }); d.append(h, u); return d; });
    pages.push(() => { const d = make('div', 'cc-in'), h = make('div', 'cc-head'), b = make('div', 'cc-body'); h.append(make('div', 'cc-no', seg.no), make('h2', 'cc-n', seg.n)); b.append(make('p', '', seg.world), make('p', 'cc-me', seg.me)); d.append(h, b); return d; });
    let i = -1, t0 = 0;
    const done = () => { if (!shut) return; shut = null; document.removeEventListener('keydown', key, true); el.classList.remove('on'); setTimeout(() => el.remove(), 500); if (back && back.focus) back.focus({ preventScroll: true }); res(null); };
    const next = () => { if (Date.now() - t0 < 250) return; t0 = Date.now(); if (++i >= pages.length) return done(); const go = make('button', 'cc-go', i < pages.length - 1 ? '다음 장으로' : '길을 나선다'); go.type = 'button'; go.onclick = e => { e.stopPropagation(); next(); }; el.replaceChildren(pages[i](), go); go.focus({ preventScroll: true }); };
    const key = e => { if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; if ([' ', 'Enter', 'ArrowRight', 'Escape'].includes(e.key) && !e.repeat) next(); if (e.key === 'Tab') return; e.preventDefault(); e.stopImmediatePropagation(); };
    shut = done; el.onclick = next; document.addEventListener('keydown', key, true);
    document.body.append(el); next(); requestAnimationFrame(() => el.classList.add('on'));
  });
}
G.ChapterCard = { show, get open() { return !!shut; } };
})(window);
