/* global imgTag, Game */
// 말 걸기의 대화창(2026-12-31 사용자: 「말 걸면 그 대화창 띄우는게 나을 것 같고」). 내가 말을 건 사람의 대답은 머리 위 말풍선이 아니라, 사건과 같은 아래 창에 얼굴과 함께 뜬다.
//  V4.chat.arm(m, more)  이 사람에게 말을 건다. 뒤이어 V4.town.put(m, 글, 때, 'say')로 나오는 첫 대답이 창으로 간다. more()는 「더 이야기한다」를 눌렀을 때 부른다
//  V4.chat.show(m, 글, o)  바로 연다. o: { id 얼굴, n 이름, sub 이름 곁의 말, opts: [[글, 할 일]], html 딸린 단추, more }
// 지나가던 사람이 먼저 던지는 말과 둘이 주고받는 말은 그대로 말풍선이다.
(G => { 'use strict'; const V4 = G.V4 = G.V4 || {}, C = V4.chat = { open: false, who: null }, KIND = { kid: '아이', man: '사내', woman: '여인', old: '노인', mart: '무인', monk: '스님', road: '길손', teen: '젊은이' };
  let box = null, armed = null, l = [], at = 0, T0 = 0, held = null; const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  C.arm = (m, o) => { armed = { m, t: Date.now(), o: typeof o === 'function' ? { more: o } : o || {} }; };
  // 이 대답이 창으로 갈 것인가. 갔으면 말풍선은 띄우지 않는다
  C.take = (m, t) => { if (!armed || armed.m !== m || Date.now() - armed.t > 2500 || typeof Game !== 'undefined' && Game.auto) return false; const o = armed.o; armed = null; C.show(m, t, o); return true; };
  const said = new WeakMap();
  C.show = (m, t, o = {}) => { const host = document.getElementById('life'); if (!host) return false; if (!box) { box = document.createElement('div'); box.id = 'v4chat'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-live', 'polite'); host.append(box); box.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { e.stopPropagation(); pick(+b.dataset.c); } else if (e.target.closest('[data-way]')) setTimeout(() => C.shut(), 0); }); }
    const seen = said.get(m) || new Set(), again = seen.has(t); seen.add(t); said.set(m, seen); const id = o.id || String(m.id || ''), n = o.n || m.n || (m.sect || m.guard || m.band ? m.job || m.role || '' : '') || KIND[m.kind] || '';
    l = (o.opts || []).slice(); if (o.more && !again) l.push(['더 이야기한다', o.more, 1]); l.push([again ? '이만 간다' : '그만 이야기한다', null]); at = 0; T0 = performance.now(); C.who = m; C.open = true; if (held && held !== m) held.busy = held.busy9 || 0; if (m.x != null && m !== held && !o.room) { m.busy9 = m.busy; m.busy = 1; held = m; }
    box.innerHTML = `<figure>${id && typeof imgTag === 'function' && !m.fauna ? imgTag(id, '', true) : ''}</figure><div class="in"><b>${esc(n)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ''}<p>${/^[“「]/.test(t) || o.plain ? esc(t) : `“${esc(t)}”`}</p><div class="op">${l.map((x, i) => `<button type="button" data-c="${i}"><u>${i + 1}</u>${esc(x[0])}</button>`).join('')}${o.html || ''}</div></div>`; box.classList.add('on'); mark(); if (V4.stage && V4.stage.dirty) V4.stage.dirty(); return true; };
  const mark = () => box.querySelectorAll('[data-c]').forEach((b, i) => b.classList.toggle('on', i === at));
  C.shut = () => { if (!C.open) return; C.open = false; C.who = null; box.classList.remove('on'); if (held) { held.busy = held.busy9 || 0; held.rest = Math.max(held.rest || 0, 3); held = null; } if (V4.flow) V4.flow.closed = Date.now(); };
  const pick = i => { const x = l[i]; if (!x) return; const m = C.who, f = x[1]; if (!f) return C.shut(); if (x[2]) { C.arm(m, { more: f, keep: 1 }); const was = T0; f(); if (T0 === was) C.shut(); return; } C.shut(); f(); };
  G.addEventListener('keydown', e => { if (!C.open || e.ctrlKey || e.metaKey) return; const k = e.key; if (k === 'Tab') return; e.stopImmediatePropagation(); if (/^[1-9]$/.test(k)) { e.preventDefault(); return pick(+k - 1); } if (/^Arrow(Up|Left)$/.test(k)) { e.preventDefault(); at = (at + l.length - 1) % l.length; return mark(); } if (/^Arrow(Down|Right)$/.test(k)) { e.preventDefault(); at = (at + 1) % l.length; return mark(); } if (k === 'Escape') { e.preventDefault(); return C.shut(); } if (/^[ fFㄹ]$|^Enter$/.test(k)) { e.preventDefault(); if (!e.repeat && performance.now() - T0 > 220) pick(at); } }, true);
})(typeof window !== 'undefined' ? window : globalThis);
