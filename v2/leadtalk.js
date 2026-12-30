// 주연과 마주 앉는 장면(2026-12-24 사용자: 미연시나 RPG처럼). 대본은 v2/data/leadev/*.js, 진행은 v2/engine/activities/leadev.js가 { talk } 조각으로 넘긴다.
// 왼쪽에 그 사람, 오른쪽에 나. 말하는 쪽이 앞으로 나온다. 한 박자씩 누르면서 읽고, 갈림길에서는 내 대답을 고른다.
(function (G) {
'use strict';
const css = `
#leadTalk{position:fixed;inset:0;z-index:9000;overflow:hidden;background:#1d1a17;color:#f7efdf;font-family:"Gowun Batang",serif;cursor:pointer;opacity:0;transition:opacity .35s}
#leadTalk.on{opacity:1}
#leadTalk .lt-bg{position:absolute;inset:0;background-size:cover;background-position:center 60%;transition:opacity .5s}
#leadTalk .lt-shade{position:absolute;inset:0;background:linear-gradient(180deg,#0000 45%,#14100dd9 88%)}
#leadTalk .lt-fig{position:absolute;bottom:0;height:min(88vh,980px);transition:filter .3s,transform .35s,opacity .3s;transform-origin:50% 100%;pointer-events:none}
#leadTalk .lt-fig img{height:100%;width:auto;display:block;filter:drop-shadow(0 12px 26px #0008)}
#leadTalk .lt-you,#leadTalk .lt-grp{left:max(2vw,calc(50% - 620px))}
#leadTalk .lt-me{right:max(0vw,calc(50% - 640px));height:min(74vh,820px)}
#leadTalk .lt-oth{right:max(0vw,calc(50% - 640px));height:min(80vh,880px);opacity:0}
#leadTalk .dim{filter:brightness(.5) saturate(.7);transform:scale(.965)}
#leadTalk .away{opacity:0}
#leadTalk .lt-title{position:absolute;left:50%;top:7vh;transform:translateX(-50%);padding:9px 34px;background:#14100db8;border-top:1px solid #d9c08e;border-bottom:1px solid #d9c08e;font-size:24px;letter-spacing:.12em;white-space:nowrap;animation:ltTitle 3s ease both}
@keyframes ltTitle{0%{opacity:0;letter-spacing:.4em}18%{opacity:1;letter-spacing:.12em}78%{opacity:1}100%{opacity:0}}
#leadTalk .lt-box{position:absolute;left:50%;bottom:max(24px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(980px,94vw);min-height:168px;padding:26px 34px 30px;background:#191410ea;border:1px solid #8b7450;border-radius:4px;box-shadow:inset 0 0 0 4px #191410,inset 0 0 0 5px #5d4c33,0 18px 40px #0009}
#leadTalk .lt-name{position:absolute;left:26px;top:-21px}
#leadTalk .lt-name .vn-name{margin:0;font-size:18px}
#leadTalk .lt-dir{font-size:15px;color:#c7b48f;margin:2px 0 6px}
#leadTalk .lt-t{font-size:21px;line-height:1.8;word-break:keep-all;text-wrap:pretty;margin:0}
#leadTalk .nar .lt-t{color:#e2d5ba}
#leadTalk .lt-next{position:absolute;right:22px;bottom:12px;width:12px;height:12px;border-right:2px solid #d9c08e;border-bottom:2px solid #d9c08e;transform:rotate(45deg);animation:ltNext 1.1s infinite}
@keyframes ltNext{50%{translate:0 5px;opacity:.5}}
#leadTalk .lt-opts{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:min(640px,90vw);display:grid;gap:12px}
/* 고르는 동안에는 두 사람이 양옆으로 물러서 선택지가 얼굴과 팔을 가리지 않는다 */
@media(min-width:1100px){#leadTalk.asking .lt-you,#leadTalk.asking .lt-grp{left:max(0px,calc(50% - 900px))}#leadTalk.asking .lt-me,#leadTalk.asking .lt-oth{right:max(-4vw,calc(50% - 900px))}#leadTalk .lt-opts{width:clamp(360px,29vw,560px);left:52%}#leadTalk .lt-you,#leadTalk .lt-grp,#leadTalk .lt-me,#leadTalk .lt-oth{transition:filter .3s,transform .35s,opacity .3s,left .35s,right .35s}}
#leadTalk .lt-opts button{padding:16px 24px;border:1px solid #a78b5d;border-radius:3px;background:#1d1712ed;color:#fbf3e2;font:19px/1.5 "Gowun Batang",serif;word-break:keep-all;cursor:pointer;animation:ltOpt .3s both;transition:background .12s,color .12s}
#leadTalk .lt-opts button:hover,#leadTalk .lt-opts button:focus-visible{background:#f3e6c8;color:#241b12;outline:0}
@keyframes ltOpt{from{opacity:0;translate:0 10px}}
#leadTalk .lt-tools{position:absolute;right:18px;top:16px;display:flex;gap:8px}
#leadTalk .lt-tools button{padding:7px 14px;border:1px solid #8b7450;border-radius:3px;background:#191410c4;color:#e9dcc0;font:14px "Noto Sans KR",sans-serif;cursor:pointer}
#leadTalk .lt-log{position:absolute;inset:0;overflow:auto;background:#14100df2;padding:70px max(6vw,calc(50% - 420px)) 60px;cursor:default}
#leadTalk .lt-log p{font-size:18px;line-height:1.8;margin:0 0 14px;color:#e2d5ba}#leadTalk .lt-log b{color:#e6bfa0;margin-right:10px}#leadTalk .lt-log .pk{color:#b9d3a8}
#leadTalk .warm{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;box-shadow:inset 0 0 160px #e7a07a;animation:ltWarm 1.5s ease both}
#leadTalk .cold{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 180px #35506e;animation:ltWarm 1.5s ease both}
@keyframes ltWarm{0%,100%{opacity:0}40%{opacity:.75}}
@media(max-width:760px){#leadTalk .lt-fig{height:min(64vh,130vw)}#leadTalk .lt-you,#leadTalk .lt-grp{left:-16vw}#leadTalk .lt-me,#leadTalk .lt-oth{right:-22vw;height:min(56vh,112vw)}#leadTalk .lt-fig.dim{opacity:0}#leadTalk .lt-box{padding:22px 20px 26px;min-height:172px;bottom:calc(12px + env(safe-area-inset-bottom))}#leadTalk .lt-t{font-size:18px}#leadTalk .lt-title{font-size:19px;padding:8px 20px}#leadTalk .lt-opts{top:38%}#leadTalk .lt-opts button{font-size:17px;padding:13px 16px}}
/* 폰에서는 고르는 동안 사람을 위로 올리고 선택지를 글 상자 바로 위에 붙인다. 얼굴이 선택지 위로 보인다(--ltb: 글 상자가 차지한 높이) */
@media(max-width:760px) and (min-height:501px){#leadTalk.asking .lt-you,#leadTalk.asking .lt-grp{left:-5vw}#leadTalk.asking .lt-fig{bottom:auto;top:calc(58px + env(safe-area-inset-top));height:min(52vh,112vw)}#leadTalk.asking .lt-title{left:auto;right:10px;transform:none;max-width:50vw;padding:6px 12px;font-size:16px;letter-spacing:.04em;white-space:normal;word-break:keep-all;animation:none}#leadTalk.asking.far .lt-title{left:10px;right:auto}#leadTalk.asking .lt-opts{top:auto;bottom:calc(var(--ltb,190px) + 12px);transform:translateX(-50%);gap:8px;max-height:calc(100vh - var(--ltb,190px) - 24vh);overflow-y:auto}#leadTalk.asking .lt-opts button{padding:10px 14px;font-size:16px}}
@media(max-height:500px){#leadTalk .lt-box{min-height:112px;padding:18px 24px}#leadTalk .lt-t{font-size:17px;line-height:1.6}#leadTalk .lt-opts{gap:7px;top:34%}#leadTalk .lt-opts button{padding:9px 16px;font-size:16px}}
#leadTalk.down{display:none}
#leadTab{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9001;padding:13px 26px;border:1px solid #d9c08e;border-radius:3px;background:#8f2a1d;color:#fff6e4;font:700 16px "Gowun Batang",serif;box-shadow:0 8px 24px #0006;cursor:pointer}
@media(max-width:760px){#leadTalk .lt-tools{right:10px;left:10px;top:calc(10px + env(safe-area-inset-top));justify-content:flex-end;flex-wrap:wrap}#leadTalk .lt-tools button{min-height:40px}}
@media(prefers-reduced-motion:reduce){#leadTalk *,#leadTalk{animation-duration:.01s!important;transition:none!important}}`;
const PEOPLE = {}; for (const p of (G.V2_PEOPLE || []).concat(G.V2_PEERS || [])) PEOPLE[p.name] = PEOPLE[p.name] || p;
let seg0 = null, el = null, hist = [], stop = null, runAuto = null, tab = null;
// 잠시 내리기: 장면은 그대로 두고 화면만 비킨다. 아래의 단추를 누르면 읽던 데서 이어진다
function down(on) { if (!el) return; el.classList.toggle('down', on); if (tab) { tab.remove(); tab = null; } if (!on) return; tab = document.createElement('button'); tab.type = 'button'; tab.id = 'leadTab'; tab.textContent = '이야기로 돌아간다'; tab.onclick = () => down(false); document.body.append(tab); tab.focus({ preventScroll: true }); }
const q = s => el.querySelector(s);
function ensure() {
  if (el) return;
  if (!document.getElementById('ltCss')) { const s = document.createElement('style'); s.id = 'ltCss'; s.textContent = css; document.head.append(s); }
  el = document.createElement('div'); el.id = 'leadTalk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); hist = [];
  el.innerHTML = '<div class="lt-bg"></div><div class="lt-shade"></div><div class="lt-fig lt-oth"></div><div class="lt-fig lt-grp" style="opacity:0"></div><div class="lt-fig lt-me away"></div><div class="lt-fig lt-you away"></div><div class="lt-tools"><button type="button" data-log>지난 말</button><button type="button" data-skip title="고를 자리까지 한 번에 넘긴다">건너뛰기</button><button type="button" data-auto title="남은 이야기를 저절로 흘린다">자동</button><button type="button" data-down title="이야기를 잠시 접어 두고 인연이나 지도를 본다">잠시 내리기</button></div><div class="lt-box nar" aria-live="polite"><div class="lt-name"></div><div class="lt-dir"></div><p class="lt-t"></p></div>';
  document.body.append(el); requestAnimationFrame(() => el && el.classList.add('on'));
}
function close() { const x = el; el = null; if (tab) { tab.remove(); tab = null; } if (!x) return; x.style.pointerEvents = 'none'; /* 닫히는 동안 다시 눌리면 새로 열린 장면이 닫혔다(2026-12-27) */ x.classList.remove('on'); setTimeout(() => x.remove(), 350); }
let bg0; function setBg(P, k) { bg0 = k; const id = k && G.BG_FILES && BG_FILES.has(k) ? k : k && G.BG_FILES && BG_FILES.has(k.replace(/_night$/, '')) ? k.replace(/_night$/, '') : bgOf(P, null); q('.lt-bg').style.backgroundImage = id ? `url(art/bg/${id}.webp)` : ''; }
function put(sel, id) { const f = q(sel); if (f.dataset.id === String(id)) return; f.dataset.id = id; f.innerHTML = id ? imgTag(id, '', true) : ''; if (id && window.CODEX) CODEX.see(id); }
function stage(who) { // who: 'you' | 'me' | 다른 사람 이름 | null 서술
  const you = q('.lt-you'), me = q('.lt-me'), oth = q('.lt-oth');
  // 사이드 스토리에 나오는 사람(v2/engine/activities/side.js)도 말할 때 얼굴이 보인다
  const sn = who && who !== 'you' && who !== 'me' && !PEOPLE[who] && LIFE.SIDE && LIFE.SIDE.byName(Game.P, who), known = sn || who && who !== 'you' && who !== 'me' && PEOPLE[who];
  if (known) { const P = Game.P, id = sn ? npcFace(sn, P) : npcFace({ name: who, sex: known.sex, age: P.year - known.born, v2id: known.id, fid: known.fid, role: known.seat || '' }, P, seg0); put(q('.lt-you').dataset.id ? '.lt-oth' : '.lt-grp', id || ''); }
  const solo = !q('.lt-you').dataset.id; q('.lt-grp').style.opacity = solo && q('.lt-grp').dataset.id ? 1 : 0; q('.lt-grp').classList.toggle('dim', solo && !known);
  oth.style.opacity = known && !solo ? 1 : 0; me.classList.toggle('away', !!known && !solo || !me.dataset.seen && who !== 'me'); if (who === 'me') { me.dataset.seen = 1; me.classList.remove('away'); }
  you.classList.toggle('dim', !!who && who !== 'you'); me.classList.toggle('dim', who !== 'me');
}
function show(P, b) {
  if (b.bg) { setBg(P, b.bg); return false; }
  const box = q('.lt-box'); box.classList.toggle('nar', !b.who);
  q('.lt-name').innerHTML = b.who ? V2_CAST_UI.name(b.who, b.me) : ''; q('.lt-dir').textContent = b.dir || ''; q('.lt-t').textContent = b.t;
  if (b.lead) q('.lt-you').classList.remove('away');
  stage(!b.who ? null : b.lead ? 'you' : b.me ? 'me' : b.nm || b.who); hist.push(b); return true;
}
function you0() { q('.lt-you').classList.add('away'); }
// 한 조각을 보이고, 고를 것이 있으면 고른 번호를, 없으면 null을 돌려준다
function play(seg, P) {
  const mid = !el && !seg.first; ensure(); const L0 = seg0 = seg; // 이야기 가운데 싸움이 끼면 창이 닫혔다 새로 열린다. 그림과 사람도 다시 세운다(2026-12-30 플레이 QA: 까만 화면)
  if (seg.first || mid) { if (seg.npc) { const fid = npcFace(seg.npc, P, seg); put('.lt-you', fid); if (window.CODEX) CODEX.see(fid, seg.npc.name, seg.npc.role); if (seg.here || mid) q('.lt-you').classList.remove('away'); } else { put('.lt-you', ''); you0(); } put('.lt-me', portrait(P)); setBg(P, mid ? bg0 : seg.bg); if (!mid && !q('.lt-title')) { const t = document.createElement('div'); t.className = 'lt-title'; t.textContent = seg.title; el.append(t); setTimeout(() => t.remove(), 3100); } }
  if (seg.bond) { const w = document.createElement('div'); w.className = seg.bond > 0 ? 'warm' : 'cold'; el.append(w); setTimeout(() => w.remove(), 1600); }
  return new Promise(res => {
    let i = -1, asking = false, t0 = Date.now();
    let fin = false; const done = v => { if (fin) return; fin = true; document.removeEventListener('keydown', key, true); if (el) { el.onclick = null; el.classList.remove('asking'); const o = q('.lt-opts'); if (o) o.remove(); } stop = runAuto = null; if (seg.end) close(); res(v); };
    stop = () => { seg.end = true; done(null); };
    runAuto = () => { seg.end = true; done(L0.opts ? LIFE.autoPick(P, L0.opts.map(t => [t, '']), Math.random) : null); }; // 자동을 켜면 남은 갈래는 성향대로 고르고 화면을 거둔다
    const next = () => {
      if (asking) return; const m = q('.lt-next'); if (m) m.remove();
      while (++i < L0.beats.length) if (show(P, L0.beats[i])) { if (!(i === L0.beats.length - 1 && L0.opts)) { const a = document.createElement('i'); a.className = 'lt-next'; q('.lt-box').append(a); return; } break; }
      if (!L0.opts) return done(null);
      asking = true; el.classList.add('asking'); const o = document.createElement('div'); o.className = 'lt-opts';
      L0.opts.forEach((t, k) => { const b = document.createElement('button'); b.textContent = t; b.style.animationDelay = k * 70 + 'ms'; b.onclick = e => { e.stopPropagation(); if (Date.now() - t0 < 250) return; hist.push({ pick: t }); done(k); }; o.append(b); });
      t0 = Date.now(); el.append(o); el.style.setProperty('--ltb', Math.round(innerHeight - q('.lt-box').getBoundingClientRect().top) + (q('.lt-name').textContent.trim() ? 22 : 0) + 'px'); el.classList.toggle('far', q('.lt-oth').style.opacity === '1'); // 이름표 위로 올리고, 제목은 말하는 사람 반대쪽에 둔다
    };
    const logBox = () => { const old = q('.lt-log'); if (old) { old.remove(); return; } const d = document.createElement('div'); d.className = 'lt-log'; d.innerHTML = hist.map(b => b.pick ? `<p class="pk">${esc(b.pick)}</p>` : `<p>${b.who ? `<b>${esc(b.who)}</b>` : ''}${esc(b.t)}</p>`).join(''); d.onclick = e => { e.stopPropagation(); d.remove(); }; el.insertBefore(d, q('.lt-tools')); d.scrollTop = d.scrollHeight; };
    q('[data-log]').onclick = e => { e.stopPropagation(); logBox(); };
    q('[data-skip]').onclick = e => { e.stopPropagation(); if (fin) return; let g = 0, over = false; const d0 = res; res = v => { over = true; d0(v); }; while (!asking && !over && el && g++ < 400) next(); };
    q('[data-auto]').onclick = e => { e.stopPropagation(); autoToggle(); };
    q('[data-down]').onclick = e => { e.stopPropagation(); down(true); };
    const key = e => {
      if (!el || el.classList.contains('down') || document.querySelector('dialog[open]')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (asking && /^[1-6]$/.test(e.key)) { const b = el.querySelectorAll('.lt-opts button')[+e.key - 1]; if (b) b.click(); }
      else if (asking && ['ArrowDown', 'ArrowUp'].includes(e.key)) { const l = [...el.querySelectorAll('.lt-opts button')], k = l.indexOf(document.activeElement); l[(k + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus(); }
      else if (e.key === 'Tab' || asking && e.key === 'Enter' && document.activeElement.closest('.lt-opts')) return;
      else if ([' ', 'Enter', 'ArrowRight'].includes(e.key) && !e.repeat) { if (q('.lt-log')) q('.lt-log').remove(); else next(); }
      else if (e.key === 'Escape' && q('.lt-log')) q('.lt-log').remove();
      e.preventDefault(); e.stopImmediatePropagation();
    };
    document.addEventListener('keydown', key, true);
    el.onclick = next; next();
  });
}
G.LeadTalk = { play, auto: () => { if (runAuto) runAuto(); else close(); }, down, close: () => { if (stop) stop(); else close(); }, get open() { return !!el; } };
})(window);
