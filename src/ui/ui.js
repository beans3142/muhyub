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
  const PAST = window.LIFE && LIFE.PAST, rec0 = () => { try { return rec; } catch (e) { return {}; } }, shut = id => !!(V2.W && V2.W.LOCK_ON && PAST && !PAST.startOpen(rec0(), id));
  box.innerHTML = `<div class="st-row"><span class="st-side">하늘</span><div class="st-names"><button type="button" data-st="village">${V2.STARTS.village.title}</button></div></div>` + groups.map(n => { const ids = V2.START_IDS.filter(id => V2.STARTS[id].n === n);
    return ids.length ? `<div class="st-row"><span class="st-side">${LABEL[n] || n}</span><div class="st-names">${ids.map(id => `<button type="button" data-st="${id}">${V2.STARTS[id].title}</button>`).join('')}</div></div>` : ''; }).join('');
  const draw = () => {
    const s = V2.STARTS[window.V2_START] || V2.STARTS.jeong;
    box.querySelectorAll('[data-st]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.st === window.V2_START)));
    // 바라는 땅: 지난 생에 밟아 본 지역은 다음 생에 바랄 수 있다
    const seen = window.V2_START === 'village' ? Object.keys(SPAWN.REGION).filter(r => PAST && PAST.view(rec0()).any(new RegExp('^' + r + '[을를] 밟다$'))) : [], wish = (rec0().want || {}).land || '';
    const land = window.V2_START !== 'village' ? '' : seen.length ? `<label class="st-wish">바라는 땅 <select id="stWish"><option value="">어디든</option>${seen.map(r => `<option${r === wish ? ' selected' : ''}>${r}</option>`).join('')}</select></label>` : '<small class="st-wish">지난 생에 밟아 본 땅은 다음 생에 바랄 수 있다.</small>';
    document.getElementById('startDesc').innerHTML = `<h2>${s.title}</h2><p>${s.d}</p>${land}<small>어디서 태어나도 같은 해다. 스물두 살 무렵 첫 무림대전이 터지고, 그 뒤 다섯 해가 강호를 바꾼다.</small>`;
    { const w = document.getElementById('stWish'); if (w) w.onchange = () => { const R = rec0(); (R.want = R.want || {}).land = w.value; if (typeof save === 'function') save(); }; }
    const go = document.getElementById('goBtn'), no = shut(window.V2_START); box.querySelectorAll('[data-st]').forEach(b => b.classList.toggle('shut', shut(b.dataset.st))); if (no) document.getElementById('startDesc').insertAdjacentHTML('beforeend', `<p class="st-shut">${PAST_START[window.V2_START][0]} 이 자리에서 태어날 수 있다.</p>`); if (go) go.dataset.shut = no ? '1' : '';
    const bg = bgOf({ place: s.home || 'luoyang' }, null); document.getElementById('introBg').style.backgroundImage = bg ? `url(assets/bg/${bg}.webp)` : '';
  };
  box.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { window.V2_START = b.dataset.st; try { sessionStorage.setItem('v2_start', b.dataset.st); } catch (e) {} draw(); });
  draw(); window.V2_DRAW_START = draw;
  // 펼친 쪽지는 다른 곳을 누르면 닫힌다
  document.addEventListener('click', e => intro.querySelectorAll('.in-more details[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }));
  // 계정 알림(src/ui/account.js)은 화면을 가리지 않는 자리에 앉힌다: 첫 화면은 「태어나기」 밑, 사는 동안은 인물첩 맨 아래, 끝 화면은 구석(제 모양)
  const accBox = document.getElementById('account-records'), life = document.getElementById('life');
  const seat = () => { if (!accBox) return; const at = !intro.classList.contains('hide') ? document.getElementById('acctIntro') : !life.classList.contains('hide') ? document.getElementById('acctLife') : document.body; if (accBox.parentNode !== at) at.append(accBox); };
  const mo = new MutationObserver(seat); for (const el of [intro, life]) mo.observe(el, { attributes: true, attributeFilter: ['class'] });
  seat();
})();
