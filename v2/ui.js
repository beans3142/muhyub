// ver 2 화면: 시작 화면의 시작점 고르기(대개편 5-1)와 계정 알림의 자리.
(function () {
  const intro = document.getElementById('intro'), box = document.getElementById('v2start');
  if (!intro || !box) return;
  // 개발용 표시(판 번호·전투 비교 링크)는 주소에 ?dev가 있을 때만 보인다(2026-12-15 감사)
  const DEV = /[?&]dev\b/.test(location.search);
  const h1 = intro.querySelector('h1'); if (h1 && DEV) h1.insertAdjacentHTML('beforeend', ' <small style="font-size:.45em">v2</small>');
  { const cl = document.getElementById('combatLink'); if (cl && !DEV) cl.style.display = 'none'; }
  // 편으로 묶는다. 어느 편에도 들지 않는 시작점이 생기면 맨 아래 제 이름으로 붙는다
  const SIDES = ['정', '사', '마', '새외', '관', '일반'], LABEL = { 정: '정파', 사: '사파', 마: '마교', 관: '관부' };
  const groups = SIDES.concat(V2.START_IDS.map(id => V2.STARTS[id].n)).filter((n, i, a) => a.indexOf(n) === i);
  box.innerHTML = groups.map(n => { const ids = V2.START_IDS.filter(id => V2.STARTS[id].n === n);
    return ids.length ? `<div class="st-row"><span class="st-side">${LABEL[n] || n}</span><div class="st-names">${ids.map(id => `<button type="button" data-st="${id}">${V2.STARTS[id].title}</button>`).join('')}</div></div>` : ''; }).join('');
  const draw = () => {
    const s = V2.STARTS[window.V2_START] || V2.STARTS.jeong;
    box.querySelectorAll('[data-st]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.st === window.V2_START)));
    document.getElementById('startDesc').innerHTML = `<h2>${s.title}</h2><p>${s.d}</p><small>어디서 태어나도 같은 해다. 스물두 살 무렵 첫 무림대전이 터지고, 그 뒤 다섯 해가 강호를 바꾼다.</small>`;
    const bg = bgOf({ place: s.home }, null); document.getElementById('introBg').style.backgroundImage = bg ? `url(art/bg/${bg}.webp)` : '';
  };
  box.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { window.V2_START = b.dataset.st; try { sessionStorage.setItem('v2_start', b.dataset.st); } catch (e) {} draw(); });
  draw(); window.V2_DRAW_START = draw;
  // 펼친 쪽지는 다른 곳을 누르면 닫힌다
  document.addEventListener('click', e => intro.querySelectorAll('.in-more details[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }));
  // 계정 알림(ui/account.js)은 화면을 가리지 않는 자리에 앉힌다: 첫 화면은 「태어나기」 밑, 사는 동안은 인물첩 맨 아래, 끝 화면은 구석(제 모양)
  const rec = document.getElementById('account-records'), life = document.getElementById('life');
  const seat = () => { if (!rec) return; const at = !intro.classList.contains('hide') ? document.getElementById('acctIntro') : !life.classList.contains('hide') ? document.getElementById('acctLife') : document.body; if (rec.parentNode !== at) at.append(rec); };
  const mo = new MutationObserver(seat); for (const el of [intro, life]) mo.observe(el, { attributes: true, attributeFilter: ['class'] });
  seat();
})();
