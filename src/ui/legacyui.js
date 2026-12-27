// 지난 생이 남기는 것의 화면(src/engine/world/legacy.js): 첫 화면의 「지난 생이 남긴 것」 쪽지와 끝 화면의 「이 생이 남기는 것」. 숫자 없이 막대와 말로만 보인다
(function () {
'use strict';
const X = window.LIFE && LIFE.PAST; if (!X) return;
const box = document.getElementById('pastKeep'), E = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WORD = [[0.05, '아직 없다'], [0.25, '옅다'], [0.5, '손에 잡힌다'], [0.75, '짙다'], [2, '깊이 배었다']], word = r => WORD.find(w => r <= w[0])[1];
const SRC = { 근골: '이기고 버틴 일', 오성: '배우고 깨친 일', 심성: '참고 살린 일', 기연: '다니고 이룬 일', 풍모: '사람과 맺은 일' };
const bar = r => `<i class="pk-bar"><b style="width:${Math.round(Math.min(1, r) * 100)}%"></b></i>`;
function draw() {
  if (!box) return; const s = X.sum(rec), top = X.sum({ lives: 99, achs: Object.fromEntries(LIFE.ACHS.map(a => [a, 1])), endings: {} });
  if (!s.slots) { box.innerHTML = '<p class="mut">한 생을 마치면 그 생이 다음 생에 무언가를 남긴다. 겪은 일은 타고나는 자질에 배고, 어떤 끝을 보았는가에 따라 갓난아이의 손에 쥐여 줄 유품이 열린다.</p>'; return; }
  rec.relics = (rec.relics || []).filter(i => s.open.includes(i)).slice(0, s.slots);
  const full = rec.relics.length >= s.slots, un = { 1: '하나', 2: '둘', 3: '셋', 4: '넷' };
  const rel = PAST_RELICS.slice().sort((a, b) => s.open.includes(b.id) - s.open.includes(a.id)).map(x => { const op = s.open.includes(x.id), on = rec.relics.includes(x.id);
    return `<button type="button" class="pk-r${op ? '' : ' lock'}" data-relic="${x.id}" aria-pressed="${on}" ${op ? '' : 'disabled'}><b>${op ? E(x.n) : '아직 모르는 유품'}</b><small>${op ? `${E(x.from)}. ${E(x.d)}.` : `${E(x.why)} 열린다.`}</small></button>`; }).join('');
  box.innerHTML = `<h4>쥐고 태어날 유품 <small>${un[s.slots]}까지${full ? '. 다 골랐다' : ''}</small></h4><div class="pk-l">${rel}</div>${s.next ? `<p class="mut">${s.next} 하나를 더 쥘 수 있다.</p>` : ''}
<h4>몸에 밴 자취 <small>타고나는 자질의 바닥과 천장이 함께 오른다</small></h4><dl class="pk-a">${X.APT.map(k => { const r = s.lo[k] / Math.max(1, top.lo[k]); return `<dt>${k}</dt><dd>${bar(r)}<span>${word(r)}</span><small>${SRC[k]}</small></dd>`; }).join('')}</dl>
<h4>여러 끝을 본 덕</h4><dl class="pk-a"><dt>좋은 특성</dt><dd>${bar(s.gift / 1.4)}<span>${word(s.gift / 1.4)}</span><small>드문 재능을 타고나는 일이 잦아진다</small></dd><dt>액막이</dt><dd>${bar(s.turn / 0.55)}<span>${word(s.turn / 0.55)}</span><small>나쁜 버릇이 좋은 버릇으로 바뀌어 태어나기도 한다</small></dd></dl>
<h4>정하고 태어나기</h4><div class="pk-w"><label>이름 ${X.can(rec, 'name') ? `<input id="pkName" maxlength="4" value="${E((rec.want || {}).name || '')}" placeholder="집안에서 지어 준다">` : `<span class="mut">${X.WANT.name[1]} 정할 수 있다</span>`}</label><label>성별 ${X.can(rec, 'sex') ? `<select id="pkSex">${[['', '하늘이 정한다'], ['m', '남자아이'], ['f', '여자아이']].map(o => `<option value="${o[0]}"${((rec.want || {}).sex || '') === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>` : `<span class="mut">${X.WANT.sex[1]} 정할 수 있다</span>`}</label></div>`;
  box.querySelectorAll('[data-relic]').forEach(b => b.onclick = () => { const id = b.dataset.relic, i = rec.relics.indexOf(id); if (i >= 0) rec.relics.splice(i, 1); else { if (rec.relics.length >= s.slots) rec.relics.shift(); rec.relics.push(id); } save(); const y = box.scrollTop; draw(); box.scrollTop = y; });
  const nm = document.getElementById('pkName'), sx = document.getElementById('pkSex'), want = () => (rec.want = rec.want || {});
  if (nm) nm.onchange = () => { const v = nm.value.trim(); want().name = /^[가-힣]{2,4}$/.test(v) ? v : ''; nm.value = want().name; save(); }; if (sx) sx.onchange = () => { want().sex = sx.value; save(); };
}
window.PASTUI = { draw, end(info) { const g = info && info.past; if (!g || !(g.up.length || g.relics.length || g.slot)) return '';
  return `<div class="e-h">이 생이 남기는 것</div><div class="pk-e">${g.relics.map(x => `<p>유품 <b>${E(x.n)}</b><small>${E(x.d)}.</small></p>`).join('')}${g.up.length ? `<p>다음 생의 <b>${g.up.join(', ')}</b>에 자취가 배었다.</p>` : ''}${g.gift ? '<p>좋은 특성을 타고나는 일이 조금 더 잦아진다.</p>' : ''}${g.slot ? '<p>다음 생에는 유품을 하나 더 쥐고 태어날 수 있다.</p>' : ''}<small>첫 화면의 「지난 생이 남긴 것」에서 고른다.</small></div>`; } };
draw();
const mo = new MutationObserver(draw), it = document.getElementById('intro'); if (it) mo.observe(it, { attributes: true, attributeFilter: ['class'] });
})();
