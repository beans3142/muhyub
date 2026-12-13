// 자동 전투 단추(2026-12-13 사용자: 전투 자동화도 넣어줘).
// 켜면 내 차례의 수는 판정기가 상대와 같은 셈으로 고르고(BOUT.autoChoice), 받는 법도 판정기가 고른다(askReact 없이 step).
// 켠 상태는 다음 싸움에도 이어진다(본편의 자동 진행 중에는 원래 싸움 화면을 열지 않는다: ui/core.js). A 키로도 켜고 끈다.
(function () {
  const KEY = 'muhyub.boutAuto';
  const A = window.BOUT_AUTO = { on: false };
  try { A.on = localStorage.getItem(KEY) === '1'; } catch (e) { }
  const css = document.createElement('style');
  css.textContent = '#auto-bout{position:fixed;right:12px;top:60px;z-index:121;border:1px solid #aeb990;background:rgba(20,26,22,.82);color:#fff5dd;border-radius:8px;padding:8px 14px;cursor:pointer;font:600 14px/1.2 "Nanum Myeongjo",serif;letter-spacing:.04em}' +
    '#auto-bout.on{background:#8a2f22;border-color:#e3b26a;color:#fff}#auto-bout small{display:block;font-weight:400;font-size:11px;opacity:.75;margin-top:2px}';
  document.head.appendChild(css);
  const b = document.createElement('button'); b.id = 'auto-bout'; b.type = 'button';
  const draw = () => { b.innerHTML = A.on ? '자동 전투 중<small>누르면 직접 싸운다</small>' : '자동 전투<small>판정기에 맡긴다 · A</small>'; b.classList.toggle('on', A.on); b.setAttribute('aria-pressed', String(A.on)); };
  const flip = () => { A.on = !A.on; try { localStorage.setItem(KEY, A.on ? '1' : '0'); } catch (e) { } draw(); if (A.on && window.BOUT_AUTO_NOW) window.BOUT_AUTO_NOW(); };
  b.addEventListener('click', e => { e.stopPropagation(); flip(); });
  addEventListener('keydown', e => { if ((e.key === 'a' || e.key === 'A') && !e.ctrlKey && !e.metaKey && !e.altKey) flip(); });
  document.body.appendChild(b); draw();
})();

// 전투 배속(2026-12-13 사용자: 전투 배속도 추가해). 1·2·3배를 돌려 고른다. S 키로도 바꾼다.
// 화면의 기다림(sleep·wait)은 window.BOUT_SPEED로 나누고, CSS 움직임은 Web Animations playbackRate로 같은 배속을 준다. 고른 배속은 다음 싸움에도 이어진다.
(function () {
  const KEY = 'muhyub.boutSpeed', STEPS = [1, 2, 3];
  let s = 1; try { s = +localStorage.getItem(KEY) || 1; } catch (e) { }
  if (!STEPS.includes(s)) s = 1;
  window.BOUT_SPEED = s;
  const css = document.createElement('style');
  css.textContent = '#speed-bout{position:fixed;right:12px;top:112px;z-index:121;border:1px solid #aeb990;background:rgba(20,26,22,.82);color:#fff5dd;border-radius:8px;padding:6px 14px;cursor:pointer;font:600 14px/1.2 "Nanum Myeongjo",serif;letter-spacing:.04em;min-width:96px}' +
    '#speed-bout.fast{border-color:#e3b26a}#speed-bout small{display:block;font-weight:400;font-size:11px;opacity:.75;margin-top:2px}';
  document.head.appendChild(css);
  const b = document.createElement('button'); b.id = 'speed-bout'; b.type = 'button';
  const tune = () => { try { for (const a of document.getAnimations()) if (a.playbackRate !== window.BOUT_SPEED) a.playbackRate = window.BOUT_SPEED; } catch (e) { } };
  const draw = () => { b.innerHTML = `배속 ×${window.BOUT_SPEED}<small>누르면 바뀐다 · S</small>`; b.classList.toggle('fast', window.BOUT_SPEED > 1); b.setAttribute('aria-label', `전투 배속 ${window.BOUT_SPEED}배`); };
  const next = () => { window.BOUT_SPEED = STEPS[(STEPS.indexOf(window.BOUT_SPEED) + 1) % STEPS.length]; try { localStorage.setItem(KEY, String(window.BOUT_SPEED)); } catch (e) { } draw(); tune(); };
  b.addEventListener('click', e => { e.stopPropagation(); next(); });
  addEventListener('keydown', e => { if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey && !e.altKey) next(); });
  // 새로 붙는 CSS 움직임에도 배속을 준다
  addEventListener('animationstart', tune, true); addEventListener('transitionrun', tune, true); setInterval(tune, 250);
  document.body.appendChild(b); draw();
})();
