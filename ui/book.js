// 책장 넘기기. 굴리는 판을 없애고, 넘치는 내용은 쪽으로 나눠 넘긴다(2026-12-29 사용자: 「스크롤 하나도 없게 할 생각」).
// BOOK.set(판, 열쇠, 붙박이)  판의 내용을 쪽으로 나눈다. 붙박이까지의 앞부분은 늘 그대로 두고 그 아래만 넘긴다. 같은 열쇠면 보던 쪽을 잃지 않는다
// BOOK.show(요소)  그 요소가 있는 쪽을 편다. 내용은 그대로 옮기기만 하므로 이미 걸어 둔 손짓이 살아 있다
(G => {
  const B = G.BOOK = {}, at = {}, GAP = 28;
  const css = '.bk{display:flex!important;flex-direction:column;overflow:hidden!important}.bk>*{flex:none}.bk>.bk-b{flex:1 1 0;min-height:120px;overflow:hidden;overflow:clip;position:relative}.bk-in{height:100%;column-fill:auto;column-gap:' + GAP + 'px;transition:transform .16s ease-out}.bk-in>*,.bk-in .kv,.bk-in .chips{-webkit-box-decoration-break:clone;box-decoration-break:clone}.bk-in .h5,.bk-in .trg,.bk-in summary,.bk-in .bm-cn{break-after:avoid;break-inside:avoid}.bk-in :is(.wrow,.mrow,.zc-r,.wy-grp,.bm-mk,.bm-own,.hero,.tiles,.gax,.fl,p,button,svg,figure,img,li,tr){break-inside:avoid}.bk-nav{display:flex;align-items:center;justify-content:center;gap:14px;padding-top:8px}.bk-nav[hidden]{display:none}.bk-nav button{border:1px solid #b79a6a;border-radius:7px;background:#fffaf0;color:#4a3d2c;font-size:13.5px;font-weight:700;padding:6px 16px;cursor:pointer}.bk-nav button:disabled{opacity:.35;cursor:default}.bk-nav i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#d9c9a8;margin:0 3px;cursor:pointer}.bk-nav i.on{background:#8e1f14}';
  const wide = () => G.innerWidth > 900; // 좁은 화면은 화면 짜임이 달라 예전대로 둔다
  B.set = (root, key, fix) => {
    if (!root) return; const old = root.classList.contains('bk'); if (!wide()) { if (old) root.classList.remove('bk'); return; }
    if (!document.getElementById('bkCss')) { const s = document.createElement('style'); s.id = 'bkCss'; s.textContent = css; document.head.append(s); }
    const last = fix && root.querySelector(':scope>' + fix), kids = [...root.childNodes], from = last ? kids.indexOf(last) + 1 : 0, b = document.createElement('div'), t = document.createElement('div'), nav = document.createElement('div'); b.className = 'bk-b'; t.className = 'bk-in'; nav.className = 'bk-nav'; b.append(t); t.append(...kids.slice(from)); root.classList.add('bk'); root.append(b, nav); root.scrollTop = 0;
    const st = root._bk = { b, t, nav, key, n: 1, p: at[key] || 0 };
    const paint = () => { t.style.transform = st.p ? `translateX(${-st.p * (st.w + GAP)}px)` : ''; nav.hidden = st.n < 2; nav.innerHTML = `<button type="button" data-k="-1"${st.p ? '' : ' disabled'}>앞 쪽</button><span>${Array.from({ length: st.n }, (_, i) => `<i class="${i === st.p ? 'on' : ''}" data-i="${i}"></i>`).join('')}</span><button type="button" data-k="1"${st.p < st.n - 1 ? '' : ' disabled'}>다음 쪽</button>`; };
    st.go = p => { st.p = Math.max(0, Math.min(st.n - 1, p)); at[key] = st.p; paint(); };
    st.fit = () => { const w = b.clientWidth; if (!w || !b.clientHeight) return; st.w = w; nav.hidden = false; t.style.columnWidth = w + 'px'; const size = () => Math.max(1, Math.round((t.scrollWidth + GAP) / (w + GAP))); st.n = size(); if (st.n < 2) { nav.hidden = true; st.n = size(); } st.go(st.p); };
    paint(); st.fit(); nav.onclick = e => { const k = e.target.dataset; if (k.k) st.go(st.p + +k.k); else if (k.i) st.go(+k.i); };
    t.addEventListener('toggle', () => st.fit(), true); t.addEventListener('load', () => st.fit(), true); if (G.ResizeObserver) { let h = b.clientHeight + '|' + b.clientWidth; const ro = new ResizeObserver(() => { if (!b.isConnected) return ro.disconnect(); const v = root.clientHeight + '|' + root.clientWidth; if (v === h) return; h = v; st.fit(); }); ro.observe(root); }
    if (!root._bkw) { root._bkw = true; let last9 = 0; root.addEventListener('wheel', e => { const s = root._bk; if (!s || !s.b.isConnected || !s.b.contains(e.target) || Math.abs(e.deltaY) < 4) return; e.preventDefault(); const n = performance.now(); if (n - last9 < 260) return; last9 = n; s.go(s.p + Math.sign(e.deltaY)); }, { passive: false }); }
  };
  B.show = el => { const r = el && el.closest('.bk'), s = r && r._bk; if (!s || !s.t.contains(el)) { if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); return; } const x = el.getBoundingClientRect().left - s.t.getBoundingClientRect().left; s.go(Math.floor((x + 2) / (s.w + GAP))); };
  B.home = key => { delete at[key]; };
})(window);
