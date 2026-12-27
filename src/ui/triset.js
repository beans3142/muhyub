// 설정 「하찮은 일도 직접 고르기」(src/engine/events/trifle.js). 이 브라우저에만 남긴다
(() => {
  const T = window.LIFE && LIFE.TRIFLE, b = document.getElementById('triAsk'), K = 'muhyub_tri_ask'; if (!T || !b) return;
  try { b.checked = localStorage.getItem(K) === '1'; } catch (e) { /* 저장을 막아 둔 브라우저 */ }
  T.ask = b.checked;
  b.addEventListener('change', () => { T.ask = b.checked; try { localStorage.setItem(K, b.checked ? '1' : '0'); } catch (e) { /* 이번에만 */ } });
})();
