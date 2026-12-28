// 자동 전투 단추(2026-12-13 사용자: 전투 자동화도 넣어줘).
// 켜면 내 차례의 수는 판정기가 상대와 같은 셈으로 고르고(BOUT.autoChoice), 받는 법도 판정기가 고른다(askReact 없이 step).
// 켠 상태는 다음 싸움에도 이어진다(본편의 자동 진행 중에는 원래 싸움 화면을 열지 않는다: ui/core.js). A 키로도 켜고 끈다.
// 싸움 화면의 작은 단추들은 오른쪽 위 한 줄(#bout-tools)에 모인다: 멈춤(있으면) · 자동 · 빠르기 · 초식(status-ui.js)
window.BOUT_TOOLS = (() => { const t = document.createElement('div'); t.id = 'bout-tools'; document.body.appendChild(t); const p = document.getElementById('pause'); if (p) t.appendChild(p); return t; })();
(function () {
  const KEY = 'muhyub.boutAuto';
  const A = window.BOUT_AUTO = { on: false };
  try { A.on = localStorage.getItem(KEY) === '1'; } catch (e) { }
  const css = document.createElement('style');
  css.textContent = '#bout-tools{position:fixed;right:16px;top:14px;z-index:121;display:flex;gap:8px}#bout-tools button{position:static;border:1px solid #8b7450;border-radius:3px;background:#191410d9;color:#e9dcc0;padding:8px 13px;cursor:pointer;font:15px/1.3 "Gowun Batang",serif;letter-spacing:0;white-space:nowrap}#bout-tools button:hover{color:#fff}#bout-tools button:disabled{opacity:.45;cursor:default}#auto-bout.on{background:#8f2a1d!important;color:#fff8ea!important}@media(max-width:760px){#bout-tools{left:10px;right:10px;top:8px;gap:6px}#bout-tools button{flex:1 1 auto;padding:9px 4px;font-size:13.5px}}';
  document.head.appendChild(css);
  const b = document.createElement('button'); b.id = 'auto-bout'; b.type = 'button';
  const draw = () => { b.textContent = A.on ? '내가 고르기' : '알아서 싸우기'; b.title = A.on ? '다시 내가 수를 고른다' : '수를 고르지 않고 몸에 맡긴다'; b.classList.toggle('on', A.on); b.setAttribute('aria-pressed', String(A.on)); };
  const flip = () => { A.on = !A.on; try { localStorage.setItem(KEY, A.on ? '1' : '0'); } catch (e) { } draw(); if (A.on && window.BOUT_AUTO_NOW) window.BOUT_AUTO_NOW(); };
  b.addEventListener('click', e => { e.stopPropagation(); flip(); });
  addEventListener('keydown', e => { if ((e.key === 'a' || e.key === 'A') && !e.ctrlKey && !e.metaKey && !e.altKey) flip(); });
  window.BOUT_TOOLS.appendChild(b); draw();
})();

// 전투 배속(2026-12-13 사용자: 전투 배속도 추가해). 1·2·3배를 돌려 고른다. S 키로도 바꾼다.
// 화면의 기다림(sleep·wait)은 window.BOUT_SPEED로 나누고, CSS 움직임은 Web Animations playbackRate로 같은 배속을 준다. 고른 배속은 다음 싸움에도 이어진다.
(function () {
  const KEY = 'muhyub.boutSpeed', STEPS = [1, 2, 3];
  let s = 1; try { s = +localStorage.getItem(KEY) || 1; } catch (e) { }
  if (!STEPS.includes(s)) s = 1;
  window.BOUT_SPEED = s;
  const WORD = { 1: '제 빠르기', 2: '빠르게', 3: '더 빠르게' };
  const b = document.createElement('button'); b.id = 'speed-bout'; b.type = 'button';
  const tune = () => { try { for (const a of document.getAnimations()) if (a.playbackRate !== window.BOUT_SPEED) a.playbackRate = window.BOUT_SPEED; } catch (e) { } };
  const draw = () => { const w = WORD[window.BOUT_SPEED] || '더 빠르게'; b.textContent = w; b.title = '누르면 싸움의 빠르기가 바뀐다'; b.classList.toggle('fast', window.BOUT_SPEED > 1); b.setAttribute('aria-label', `싸움 빠르기: ${w}`); };
  const next = () => { window.BOUT_SPEED = STEPS[(STEPS.indexOf(window.BOUT_SPEED) + 1) % STEPS.length]; try { localStorage.setItem(KEY, String(window.BOUT_SPEED)); } catch (e) { } draw(); tune(); };
  b.addEventListener('click', e => { e.stopPropagation(); next(); });
  addEventListener('keydown', e => { if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey && !e.altKey) next(); });
  // 새로 붙는 CSS 움직임에도 배속을 준다
  addEventListener('animationstart', tune, true); addEventListener('transitionrun', tune, true); setInterval(tune, 250);
  window.BOUT_TOOLS.appendChild(b); draw(); if (window.SFX) window.BOUT_TOOLS.appendChild(SFX.button);
})();
