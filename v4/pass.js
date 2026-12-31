// 저절로 흐르는 동안과 그 뒤(2026-12-31 플레이 피드백: 「의롭게 열 해 자동은 종료 요약 없이 돌아왔다. 패널을 열어도 시간이 흐른다」)
//  V4.pass.line(P)  남은 동안을 말로 한 줄    V4.pass.step(P)  자동이 켜지고 꺼지는 때를 지켜본다(400ms마다). 장부를 펴면 멈추고 덮으면 다시 흐른다
//  V4.pass.swap()   왼쪽 단추 자리가 바뀌는 순간을 적어 둔다. 누르려던 단추가 사라지며 그 클릭이 땅으로 새거나 새 단추를 누르지 않게 한다
/* global Game, LIFE, cur */
(function (G) {
'use strict';
const V4 = G.V4 = G.V4 || {}, A = V4.pass = {}, life = document.getElementById('life'), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const span = mo => { const y = Math.floor(mo / 12), m = mo % 12, MO = ['', '한 달', '두 달', '석 달', '넉 달', '다섯 달', '여섯 달', '일곱 달', '여덟 달', '아홉 달', '열 달', '열한 달']; return [y ? LIFE.yearsWord(y) : '', MO[m]].filter(Boolean).join(' '); };
A.span = span;
A.line = P => P.autoLeft == null ? '' : P.autoLeft > 0 ? `${span(P.autoLeft)} 남았다` : '';
let on = null, held = false; const now = P => P.year * 12 + (P.month || 1);
// 그사이에 있었던 일. 생의 큰일만 적어 둔 줄(P.events)에서 나이를 떼고, 같은 말은 한 번만
const tale = (P, a) => { const l = [], add = t => { t = LIFE.archFix(P, String(t || '').replace(/^\d+세에 /, '')).replace(/\.$/, ''); if (t && !l.includes(t)) l.push(t); }; for (const e of P.events.slice(a.ev)) add(typeof e === 'string' ? e : e && e.t); const f = P.member && LIFE.facDef(P.member.fid); if ((P.member && P.member.fid) !== a.fid && f && !l.some(t => t.includes(f.n))) add(`${f.n}에 몸담았다`); if (P.place !== a.place) add(`지금은 ${LIFE.atText(P)}에 있다`); return l; };
const show = (P, a) => { const mo = a.end - a.mo; if (mo < 6 || !P.alive) return; const l = tale(P, a), more = l.length > 7, e = document.createElement('div'); e.id = 'v4pass'; e.setAttribute('role', 'dialog'); e.innerHTML = `<div><h3>${esc(span(mo))}이 지났다</h3>${(l.length ? l.slice(-7) : ['별다른 일 없이 흘러갔다']).map(t => `<p>${esc(t)}.</p>`).join('')}${more ? '<p class="s">그 밖의 일은 「나」의 거쳐 온 자리에 있다.</p>' : ''}<button type="button">이어서 산다</button></div>`; e.querySelector('h3').textContent = LIFE._in.J(span(mo), '이가') + ' 지났다';
  const shut = () => { e.remove(); removeEventListener('keydown', key, true); }, key = ev => { if (!/^(Enter| |Escape)$/.test(ev.key)) return; ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) shut(); }; e.addEventListener('click', ev => { ev.stopPropagation(); if (ev.target === e || ev.target.tagName === 'BUTTON') shut(); }); e.addEventListener('pointerdown', ev => ev.stopPropagation()); addEventListener('keydown', key, true); const old = document.getElementById('v4pass'); if (old) old.remove(); life.append(e); e.querySelector('button').focus(); };
A.open = () => !!document.getElementById('v4pass');
A.step = P => { if (!P) return; A.tip(); if (Game.auto) { if (on) on.end = null; if (!on || on.P !== P) on = { P, mo: now(P), ev: P.events.length, fid: P.member && P.member.fid, place: P.place }; const look = life.classList.contains('v4-open') || !!document.getElementById('bigmap'); if (look && !Game.paused) { Game.paused = true; held = true; } else if (!look && held) { Game.paused = false; held = false; } }
  else { if (held) { Game.paused = false; held = false; } if (on && on.end == null) on.end = now(P); if (on && !life.classList.contains('v4-open') && !cur /* 장부나 사건을 덮은 뒤에 보인다 */) { const a = on; on = null; if (a.P === P && !Game.demo) show(P, a); } } };
// 말과 사건을 넘기는 법은 처음 한 번만 귀띔한다(넘기는 동안 다시 뜨지 않는다)
const TIP = 'muhyub.v4.tip'; let tip = 0; try { tip = localStorage.getItem(TIP) ? 2 : 0; } catch (e) { tip = 0; }
A.tip = () => { if (tip || Game.auto || !(typeof cur !== 'undefined' && cur || V4.chat.open) || document.querySelector((V4.chat.open ? '#v4chat [data-c]:not([data-c="9"])' : '#decision .opts [data-i]:not(#contBtn)')) /* 고를 말이 있는 장에서는 아무 데나 눌러도 넘어가지 않는다 */) return; tip = 2; try { localStorage.setItem(TIP, '1'); } catch (e) { /* 못 적으면 다음 판에 한 번 더 뜬다 */ } const e = document.createElement('div'); e.id = 'v4tip'; e.setAttribute('role', 'status'); e.textContent = '아무 곳이나 누르거나 Enter를 치면 다음 말로 넘어간다.'; life.append(e); const off = () => { clearTimeout(t); clearInterval(w); e.remove(); removeEventListener('keydown', off, true); removeEventListener('click', off, true); }, t = setTimeout(off, 9000), w = setInterval(() => { if (!V4.chat.open && !(typeof cur !== 'undefined' && cur)) off(); }, 200); /* 창이 닫히면 함께 사라진다 */ setTimeout(() => { addEventListener('keydown', off, true); addEventListener('click', off, true); }, 900); };
// 단추가 바뀌는 순간의 헛손질
let box = null, t9 = 0; A.swap = () => { const b = document.getElementById('v4bar'); if (!b || b.hidden) return; const r = b.getBoundingClientRect(); if (r.width) { box = [r.left, r.top, r.right, r.bottom]; t9 = performance.now(); } };
document.addEventListener('pointerdown', e => { if (!box || performance.now() - t9 > 420 || e.clientX < box[0] || e.clientX > box[2] || e.clientY < box[1] || e.clientY > box[3]) return; e.stopPropagation(); e.preventDefault(); A.eat = performance.now(); }, true);
document.addEventListener('click', e => { if (A.eat && performance.now() - A.eat < 600) { A.eat = 0; e.stopPropagation(); e.preventDefault(); } }, true);
})(window);
