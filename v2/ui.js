// ver 2 화면: 시작 화면에 시작점 넷을 고르는 단추를 놓는다.
(function () {
  const intro = document.getElementById('intro'), go = document.getElementById('goBtn');
  if (!intro || !go) return;
  // 개발용 표시(판 번호·전투 비교 링크)는 주소에 ?dev가 있을 때만 보인다(2026-12-15 감사: 첫 화면에 「v2 (임시)」「전투 방식 6종 비교」가 보였다)
  const DEV = /[?&]dev\b/.test(location.search);
  const h1 = intro.querySelector('h1'); if (h1 && DEV) h1.insertAdjacentHTML('beforeend', ' <small style="font-size:.45em;color:#9a4a3c">v2</small>');
  { const cl = document.getElementById('combatLink'); if (cl && !DEV) cl.style.display = 'none'; }
  const box = document.createElement('div'); box.id = 'v2start';
  box.style.cssText = 'margin:14px 0 16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;text-align:left';
  const draw = () => {
    box.innerHTML = V2.START_IDS.map(id => { const s = V2.STARTS[id], on = id === window.V2_START;
      return `<button type="button" data-st="${id}" style="padding:10px 12px;border:2px solid ${on ? '#2e251b' : '#d8cbb2'};border-radius:8px;background:${on ? '#2e251b' : '#fff'};color:${on ? '#fff' : '#2e251b'};cursor:pointer;text-align:left"><b>${s.n} · ${s.title}</b><br><small style="opacity:.8">${s.d}</small></button>`; }).join('')
      + '<p style="grid-column:1/-1;margin:4px 0 0;font-size:12.5px;color:#7b6d58">모두 같은 해에 태어난다. 스물두 살 무렵 첫 무림대전이 터지고, 그 뒤 다섯 해가 강호를 바꾼다. <a href="index.html">ver 1로 돌아가기</a></p>';
    box.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { window.V2_START = b.dataset.st; try { sessionStorage.setItem('v2_start', b.dataset.st); } catch (e) {} draw(); });
  };
  draw(); window.V2_DRAW_START = draw;
  go.parentNode.insertBefore(box, go);
})();
