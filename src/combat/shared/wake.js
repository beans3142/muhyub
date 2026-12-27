// 깨달음 연출(2026-12-15 사용자: 싸움 도중 깨달음에 연출을 넣고 싶다).
// 시간이 멎은 듯 화면이 어두워지고, 고요한 수면 같은 금빛 선이 그어진 뒤 물결이 퍼진다.
// 가운데에 그 묘리의 글자(柔·快 …)가 맺히고, 아래에 무엇을 깨쳤는지 한 줄. 돈오는 흰 섬광과 더 큰 물결, 글자 「悟」.
// 간(1:1)·일합(다수) 두 화면이 같이 쓴다. window.WAKE(e) → 끝나면 풀리는 Promise. 배속(window.BOUT_SPEED)을 따른다.
(function () {
  const css = `
#wake{position:fixed;inset:0;z-index:60;pointer-events:none;display:grid;place-items:center;opacity:0}
#wake.on{animation:wkBg calc(3.2s*var(--k)) ease both}
#wake .bg{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(30,21,8,.78),rgba(4,3,2,.94) 70%)}
#wake.dono .bg{background:radial-gradient(ellipse at center,rgba(255,226,150,.35),rgba(20,14,6,.9) 72%)}
#wake .flash{position:absolute;inset:0;background:#fff;opacity:0}
#wake.dono.on .flash{animation:wkFlash calc(.7s*var(--k)) ease-out both}
#wake .line{position:absolute;left:50%;top:50%;width:0;height:1px;background:linear-gradient(90deg,transparent,#f3d58e,transparent);transform:translate(-50%,-50%);box-shadow:0 0 12px #f3d58e}
#wake.on .line{animation:wkLine calc(1.1s*var(--k)) cubic-bezier(.2,.7,.2,1) calc(.15s*var(--k)) both}
#wake .ring{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:2px solid rgba(243,213,142,.8);opacity:0}
#wake.on .ring{animation:wkRing calc(1.8s*var(--k)) cubic-bezier(.15,.6,.3,1) both}
#wake .glyph{position:relative;font:400 min(30vh,240px)/1 'Song Myung','Nanum Myeongjo',serif;color:#f6dc9c;text-shadow:0 0 30px rgba(243,213,142,.85),0 0 80px rgba(243,180,90,.45);opacity:0}
#wake.on .glyph{animation:wkGlyph calc(2.6s*var(--k)) cubic-bezier(.2,.7,.2,1) calc(.45s*var(--k)) both}
#wake .cap{position:absolute;left:0;right:0;top:calc(50% + min(16vh,130px));text-align:center;opacity:0}
#wake.on .cap{animation:wkCap calc(2.2s*var(--k)) ease calc(.9s*var(--k)) both}
#wake .cap small{display:block;font:700 14px/1 'Noto Sans KR',sans-serif;letter-spacing:.5em;color:#c9ad6e;margin-bottom:12px}
#wake .cap b{font:700 26px/1.4 'Nanum Myeongjo',serif;color:#fbefd2;text-shadow:0 0 12px #000}
@keyframes wkBg{0%{opacity:0}12%{opacity:1}86%{opacity:1}100%{opacity:0}}
@keyframes wkFlash{0%{opacity:.9}100%{opacity:0}}
@keyframes wkLine{0%{width:0;opacity:1}70%{width:80vw;opacity:1}100%{width:90vw;opacity:0}}
@keyframes wkRing{0%{transform:scale(.2);opacity:.9}100%{transform:scale(18);opacity:0}}
@keyframes wkGlyph{0%{opacity:0;transform:scale(1.35);filter:blur(10px)}25%{opacity:1;transform:scale(1);filter:none}80%{opacity:1}100%{opacity:0;transform:scale(.96)}}
@keyframes wkCap{0%{opacity:0;transform:translateY(8px)}20%{opacity:1;transform:none}85%{opacity:1}100%{opacity:0}}
@media(max-width:760px){#wake .cap b{font-size:19px;padding:0 16px;display:block}}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const READ = { g: '讀', name: '수읽기' };
  // 2026-12-15 사용자: 고비 연출(삼화취정 같은 이펙트)처럼 싸움 중 깨달음도. 글자 없이 붓선 모션그래픽으로.
  // src/ui/skillfx.js가 있으면 그것으로 그린다: 암전 → 붓선이 모여 그 묘리의 결(쾌 칼바람, 유 물결, 읽기 눈 …)을 이룸 → 터짐.
  // 돈오는 태극과 물결(천인합일과 같은 결), 더 길게. 색은 내 소속의 컨셉 컬러(부모 화면이 spec.theme로 넘긴다).
  let THEME = null;
  addEventListener('message', ev => { const d = ev.data || {}; if (d.type === 'bout-spec' && d.spec && d.spec.theme) THEME = d.spec.theme; });
  const fxKind = e => e.k === 'dono' ? 'heaven' : 'myo-' + (e.myo || '평');
  window.WAKE_FX = fxKind;
  window.WAKE = function (e) {
    if (window.WAKEFX) return new Promise(r => { let done = false; const end = () => { if (!done) { done = true; r(); } }; const sec = window.WAKEFX(e, null, { speed: window.BOUT_SPEED || 1, theme: THEME, onEnd: end }); setTimeout(end, sec * 1000 + 600); }); // 무공별 연출(wakefx.js)
    if (window.SKFX) {
      const spd = window.BOUT_SPEED || 1, sec = window.SKFX(fxKind(e), THEME || (window.SKFX_THEME && window.SKFX_THEME(null)), { fight: true, speed: spd });
      return new Promise(r => setTimeout(r, sec * 1000));
    }
    const B = window.BOUT, M = (B && B.MYO) || {}, dono = e.k === 'dono', read = e.myo === 'read';
    const m = read ? READ : M[e.myo] || { g: '悟', name: '' };
    const glyph = dono ? '悟' : m.g, label = dono ? '돈 오' : '깨 달 음';
    const name = (m.name || '').replace(/\(.*\)/, '');
    const cap = dono ? '익힌 이치가 한꺼번에 이어졌다' : read ? '수와 수 사이의 틈이 보인다' : e.unlock ? `${name}의 묘리를 깨쳤다` : `${name}의 묘리가 한 뼘 깊어졌다`;
    const k = 1 / (window.BOUT_SPEED || 1);
    let w = document.getElementById('wake'); if (w) w.remove();
    w = document.createElement('div'); w.id = 'wake'; if (dono) w.classList.add('dono'); w.style.setProperty('--k', 1); /* CSS 움직임의 배속은 auto.js가 playbackRate로 준다 */
    const rings = (dono ? [0, .2, .4, .6, .85] : [0, .3, .6]).map(d => `<i class="ring" style="animation-delay:${0.5 + d}s"></i>`).join('');
    w.innerHTML = `<div class="bg"></div><div class="flash"></div><div class="line"></div>${rings}<div class="glyph">${glyph}</div><div class="cap"><small>${label}</small><b>${cap}</b></div>`;
    document.body.appendChild(w); void w.offsetWidth; w.classList.add('on');
    return new Promise(r => setTimeout(() => { w.remove(); r(); }, 3300 * k));
  };
})();
