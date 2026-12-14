// ver 2 화면: 시작 화면에 시작점 넷을 고르는 단추를 놓는다.
(function () {
  const intro = document.getElementById('intro'), go = document.getElementById('goBtn');
  if (!intro || !go) return;
  const h1 = intro.querySelector('h1'); if (h1) h1.insertAdjacentHTML('beforeend', ' <small style="font-size:.45em;color:#9a4a3c">v2 (임시)</small>');
  const box = document.createElement('div'); box.id = 'v2start';
  box.style.cssText = 'margin:14px 0 16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;text-align:left';
  const draw = () => {
    box.innerHTML = V2.START_IDS.map(id => { const s = V2.STARTS[id], on = id === window.V2_START;
      return `<button type="button" data-st="${id}" style="padding:10px 12px;border:2px solid ${on ? '#2e251b' : '#d8cbb2'};border-radius:8px;background:${on ? '#2e251b' : '#fff'};color:${on ? '#fff' : '#2e251b'};cursor:pointer;text-align:left"><b>${s.n} · ${s.title}</b><br><small style="opacity:.8">${s.d}</small></button>`; }).join('')
      + '<p style="grid-column:1/-1;margin:4px 0 0;font-size:12.5px;color:#7b6d58">1490년에 태어난다. 1차 무림대전(1512~1517)이 스물두 살부터의 이야기가 된다. <a href="index.html">ver 1로 돌아가기</a></p>';
    box.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { window.V2_START = b.dataset.st; try { sessionStorage.setItem('v2_start', b.dataset.st); } catch (e) {} draw(); });
  };
  draw(); window.V2_DRAW_START = draw;
  go.parentNode.insertBefore(box, go);
})();
