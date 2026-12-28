// 내가 세운 세력의 터: 세력 탭에 지금 모습과 지은 것, 지을 수 있는 것을 보인다(v2/engine/world/estate.js, 그림은 ui/buildart.js)
(function (G) {
'use strict';
const U = G.ESTUI = {}, esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), L = G.LIFE, J = (w, p) => L._in.J(w, p);
let open = null; // 펼쳐 본 건물
U.pic = (P, cls) => BLD.svg(BLD.mine(L.EST.look(P), true), cls, P.force.name);
// 크기 다섯 칸. 지금 어디까지 왔나
const steps = f => { const T = L.FORCE_TIERS[f.kind] || L.FORCE_TIERS.방회, t = Math.min(4, f.tier || 0); return `<ol class="es-step" aria-label="세력의 크기">${T.n.map((n, i) => `<li class="${i < t ? 'past' : i === t ? 'now' : ''}"${i === t ? ' aria-current="step"' : ''}>${esc(n)}</li>`).join('')}</ol>`; };
U.html = function (P) {
  const f = P.force; if (!f || !L.EST || typeof BLD === 'undefined') return ''; const E = L.EST, e = E.of(P), D = G.ESTATE, l = E.list(P), t = f.tier || 0;
  const site = e.s ? D.SITE[e.s].n : '', w = e.w, left = w ? w.due - P.year : 0;
  const done = l.filter(d => E.has(P, d.k)), can = l.filter(d => !E.has(P, d.k) && !(w && w.k === d.k) && d.t <= t), later = l.filter(d => d.t > t).slice(0, 3);
  const row = d => { const why = E.why(P, d.k), on = open === d.k; return `<li class="${why ? 'no' : ''}"><div><b>${esc(d.k)}</b><span>${esc(d.d)}</span><small>${esc(L.money(d.c))} · ${d.y > 1 ? '두 해' : '한 해'}${why && !w ? ` · ${esc(why)}` : ''}</small></div>${why ? '' : on ? `<span class="es-sure"><button type="button" class="wy-b" data-est="go" data-k="${esc(d.k)}">짓기 시작한다</button><button type="button" class="wy-l" data-est="no">그만둔다</button>${E.bare(P, d.k) ? '<em>짓고 나면 곳간이 바닥난다. 사기가 떨어질 수 있다</em>' : ''}</span>` : `<button type="button" class="wy-b" data-est="pick" data-k="${esc(d.k)}">짓는다</button>`}</li>`; };
  return `<div class="es"><figure>${U.pic(P, 'mine')}<figcaption>${site ? `${esc(site)}에 자리 잡은 ${esc(f.name)}` : `아직 빌린 집에서 지낸다. 여름에 터를 정한다`}</figcaption></figure>${steps(f)}
    ${w ? `<p class="es-work"><b>${esc(J(w.k, '을를'))} 짓는 중이다.</b> ${left > 1 ? '내후년이면 다 지어진다.' : left === 1 ? '내년이면 다 지어진다.' : '해가 바뀌기 전에 다 지어진다.'} 그 뒤에 다음 것을 지을 수 있다.</p>` : ''}
    ${done.length ? `<div class="h5">지은 것</div><ul class="es-done">${done.map(d => `<li><b>${esc(d.k)}</b><span>${esc(d.d)}</span></li>`).join('')}</ul>` : ''}
    ${can.length ? `<div class="h5">지을 수 있는 것</div><ul class="es-can">${can.map(row).join('')}</ul>` : ''}
    ${later.length ? `<p class="es-later">${esc(J(E.tierName(f.kind, later[0].t), '이가'))} 되면 ${esc(later.filter(d => d.t === later[0].t).map(d => d.k).join(', '))}도 지을 수 있다.</p>` : ''}</div>`;
};
if (typeof document !== 'undefined') document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-est]'); if (!b || !G.LIFE || typeof Game === 'undefined' || !Game.P) return; const P = Game.P, k = b.dataset.k;
  if (b.dataset.est === 'pick') open = k; else { if (b.dataset.est === 'go') L.EST.start(P, k); open = null; }
  if (typeof pane === 'function') pane(); if (typeof story === 'function' && b.dataset.est === 'go') story(); const n = document.querySelector('.es [data-est="go"], .es [data-est="pick"]'); if (n) n.focus({ preventScroll: true });
});
})(typeof window !== 'undefined' ? window : globalThis);
