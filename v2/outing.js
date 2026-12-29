// 나들이 화면. 상태는 v2/engine/activities/outing.js가 { outing } 조각으로 넘기고, 고른 행동을 돌려준다(꼴은 그 파일 머리). 되고 안 되고·따고 잃고는 엔진이 정하고 여기서는 보이고 손놀림만 센다.
// 문패가 걸린 저잣거리(hub), 객잔(inn), 대소(dice), 숨 맞추기(breath), 때 맞추기(range), 종이 한 장(note). 본 화면 오른쪽 아래의 「나선다」 단추도 여기서 붙인다(mount).
// 물음·가게·싸움이 끼어들면 진행기(ui/core.js)가 hide()로 비켜 세우고, 다음 조각이 오면 다시 선다.
(function (G) {
'use strict';
const css = `
#outing{position:fixed;inset:0;z-index:9000;overflow:hidden;background:#1d1a17;color:#f7efdf;font-family:"Gowun Batang",serif;opacity:0;transition:opacity .3s}
#outing.on{opacity:1}
#outing button{font:inherit;color:inherit;cursor:pointer}
#outing button:focus-visible{outline:2px solid #f3e6c8;outline-offset:2px}
#outing p{margin:0;word-break:keep-all;text-wrap:pretty}
#outing .ot-bg{position:absolute;inset:0;background-size:cover;background-position:center 60%}
#outing .ot-shade{position:absolute;inset:0;background:linear-gradient(#14100d80,#14100db3)}
#outing[data-v="inn"] .ot-shade,#outing[data-v="dice"] .ot-shade{background:linear-gradient(90deg,#14100d59,#14100dcc 46%)}
#outing .ot-fig{position:absolute;bottom:0;left:max(1vw,calc(50% - 860px));width:min(36vw,560px);height:min(86vh,940px);display:flex;align-items:flex-end;justify-content:center;pointer-events:none}
#outing .ot-fig img{height:100%;width:auto;filter:drop-shadow(0 12px 26px #0008)}
#outing .ot-box{background:#191410ea;border:1px solid #8b7450;border-radius:4px;box-shadow:inset 0 0 0 4px #191410,inset 0 0 0 5px #5d4c33,0 18px 40px #0009}
#outing .ot-say{position:absolute;left:max(2vw,calc(50% - 860px));bottom:28px;width:min(36vw,560px);min-height:120px;padding:28px 28px 22px}
#outing .ot-say p{font-size:20px;line-height:1.75}
#outing .ot-name{position:absolute;left:22px;top:-21px}#outing .ot-name .vn-name{margin:0;font-size:17px}
#outing .ot-main{position:absolute;right:max(2vw,calc(50% - 860px));top:24px;bottom:28px;width:min(58vw,1080px);display:flex;flex-direction:column;gap:16px}
#outing.wide .ot-main{left:50%;right:auto;transform:translateX(-50%);width:min(1120px,92vw);top:max(24px,5vh)}
#outing .ot-head{display:flex;align-items:center;gap:18px}
#outing h2{margin:0;padding:8px 26px;background:#2a1d13;border:1px solid #a78b5d;box-shadow:inset 0 0 0 3px #2a1d13,inset 0 0 0 4px #6b5535;font-size:25px;font-weight:700;letter-spacing:.1em;white-space:nowrap}
#outing .ot-purse{margin-left:auto;font-size:17px;color:#e6d6b2;text-align:right;padding:4px 12px;border-radius:3px;background:#191410c4}#outing .ot-purse small{display:block;font-size:13px;color:#cdbb97}
#outing .ot-foot{display:flex;gap:10px;justify-content:flex-end;margin-top:auto}
#outing .ot-foot button,#outing .ot-do{padding:11px 22px;border:1px solid #8b7450;border-radius:3px;background:#191410e6;font-size:16px}
#outing .ot-foot button:not(.ot-do):not(:disabled):hover{background:#f3e6c8;color:#241b12}
#outing .ot-foot .ot-do{background:#8f2f22;border-color:#c9694f;font-size:18px;min-width:150px}#outing .ot-foot .ot-do:not(:disabled):hover{background:#a83a2b}
#outing button:disabled{opacity:.42;cursor:default}
#outing .ot-note{padding:14px 20px;background:#191410ea;border-left:3px solid #a78b5d;font-size:18px;line-height:1.7}
/* 문패 */
#outing .ot-tags{flex:1;min-height:0;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:34px 20px;overflow:auto;padding:22px 4px 8px;scrollbar-width:thin;scrollbar-color:#8b7450 #0000}
#outing .ot-tag{position:relative;width:158px;height:352px;padding:26px 12px 14px;display:flex;flex-direction:column;align-items:center;gap:14px;border:1px solid #3c2716;border-radius:3px 3px 5px 5px;background:repeating-linear-gradient(91deg,#0000 0 9px,#2a180a1f 9px 10px,#0000 10px 23px,#fff1 23px 24px),linear-gradient(#8a5a34,#6a4124 60%,#573419);box-shadow:inset 0 0 0 4px #6d4527,inset 0 0 0 5px #b98d52,0 14px 22px #0009;transform-origin:50% -20px;transition:rotate .25s,filter .2s;animation:otHang .5s both}
#outing .ot-tag::before,#outing .ot-tag::after{content:"";position:absolute;top:-22px;width:2px;height:24px;background:#c7a56b;box-shadow:0 0 3px #000}#outing .ot-tag::before{left:28%}#outing .ot-tag::after{right:28%}
#outing .ot-tag b{flex:1;min-height:0;writing-mode:vertical-rl;display:flex;align-items:center;justify-content:center;font-size:29px;font-weight:700;letter-spacing:.14em;line-height:1.35;word-break:keep-all;text-align:center;color:#fff3d6;text-shadow:0 2px 3px #1c0e04}
#outing .ot-tag span{display:grid;place-items:center;min-height:86px;align-self:stretch;padding:8px 8px;background:#1b110acc;border-radius:2px;font-size:14px;line-height:1.55;color:#f0e2c4;word-break:keep-all}
#outing .ot-tag:hover,#outing .ot-tag:focus-visible{rotate:-1.6deg;filter:brightness(1.16)}
#outing .ot-tag.shut{filter:grayscale(.75) brightness(.62)}
@keyframes otHang{from{opacity:0;translate:0 -22px;rotate:3deg}}
/* 객잔 */
#outing .ot-lab{font-size:16px;letter-spacing:.08em;color:#dcc48f;text-shadow:0 1px 3px #000}
#outing .ot-list{min-height:0;display:grid;gap:10px;align-content:start;overflow:auto;scrollbar-width:thin;scrollbar-color:#8b7450 #0000;padding:2px}
#outing .ot-row{display:block;width:100%;padding:15px 22px;border:1px solid #8b7450;border-radius:3px;background:#1d1712ed;text-align:left;font-size:18px;line-height:1.65;word-break:keep-all;animation:otIn .3s both}
#outing .ot-row small{display:block;font-size:15px;color:#cdbb97}#outing .ot-row.talk{border-left:4px solid #b3543f}#outing .ot-row.talk small{color:#e6a98f}
#outing .ot-row:hover{background:#33271b;border-color:#f3e6c8}
#outing .ot-quiet{padding:16px 22px;background:#1d1712cc;font-size:17px;line-height:1.7;color:#d8c9a8}
@keyframes otIn{from{opacity:0;translate:0 8px}}
/* 대소 */
#outing .ot-mat{position:relative;flex:1;min-height:200px;max-height:min(46vh,460px);border:1px solid #6b4b2c;border-radius:6px;background:radial-gradient(ellipse at 50% 55%,#7c2f24,#4a1a15 72%);box-shadow:inset 0 0 0 7px #3a2114,inset 0 0 0 8px #a47b45,0 14px 26px #0008;overflow:hidden}
#outing .ot-dice{position:absolute;left:50%;top:56%;translate:-50% -50%;display:flex;gap:16px}
#outing .ot-die{width:62px;height:62px;padding:9px;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);place-items:center;border-radius:11px;background:linear-gradient(145deg,#fffaf0,#d9cbb0);box-shadow:0 7px 9px #0008,inset 0 -3px 4px #a8946d80}
#outing .ot-die i{width:12px;height:12px;border-radius:50%;background:#1f1a17;box-shadow:inset 0 1px 2px #000}#outing .ot-die.red i{background:#ae2718}#outing .ot-die.one i{width:20px;height:20px}
#outing .ot-die:nth-child(1){rotate:-9deg}#outing .ot-die:nth-child(2){rotate:6deg;translate:0 9px}#outing .ot-die:nth-child(3){rotate:-3deg}
#outing .ot-cup{position:absolute;left:50%;top:50%;width:270px;height:172px;margin:-90px 0 0 -135px;border-radius:46px 46px 16px 16px/58px 58px 18px 18px;background:repeating-linear-gradient(90deg,#0002 0 3px,#0000 3px 20px),linear-gradient(90deg,#24140b,#6d4425 30%,#8f5e35 45%,#4b2c17 78%,#1f1109);box-shadow:0 16px 18px #0009,inset 0 -14px 0 #2b190e,inset 0 -16px 0 #b98d52,inset 0 12px 0 #b98d5240;transition:transform .55s cubic-bezier(.3,.7,.3,1);transform:translate(290px,-8px) scale(.62)}
#outing .ot-mat.shake .ot-cup{transform:none;animation:otShake .26s linear infinite}#outing .ot-mat.down .ot-cup{transform:none;transition-duration:.18s}
#outing .ot-mat.shake .ot-dice,#outing .ot-mat.down .ot-dice{visibility:hidden}
@keyframes otShake{25%{translate:-13px -10px;rotate:-5deg}75%{translate:13px -10px;rotate:5deg}}
#outing .ot-res{min-height:62px;padding:13px 20px;background:#191410ea;border-left:3px solid #8b7450;font-size:18px;line-height:1.7}#outing .ot-res.won{border-color:#e0b85c;color:#ffe9b5}#outing .ot-res.lost{border-color:#a44836}
#outing .ot-bets{display:grid;grid-template-columns:1fr 1fr;gap:14px 18px}
#outing .ot-pick{display:flex;gap:8px;margin-top:8px}#outing .ot-pick button{flex:1;padding:13px 8px;border:1px solid #8b7450;border-radius:3px;background:#1d1712ed;font-size:17px;word-break:keep-all}
#outing .ot-pick button.sel{background:#f3e6c8;color:#241b12;border-color:#fff}#outing .ot-pick button:not(:disabled):not(.sel):hover{background:#33271b}
/* 손놀이 */
#outing .ot-play{flex:1;min-height:0;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;touch-action:manipulation;user-select:none;-webkit-user-select:none;cursor:pointer;padding:18px}
#outing .ot-how{font-size:18px;line-height:1.6;text-align:center;min-height:30px;text-shadow:0 1px 4px #000}
#outing .ot-ring{position:relative;width:min(340px,40vh,74vw);aspect-ratio:1}
#outing .ot-ring .gold{position:absolute;inset:0;border:4px solid #e0b85c;border-radius:50%;box-shadow:0 0 18px #e0b85c55,inset 0 0 18px #e0b85c33;background:#120e0b99}
#outing .ot-ring .air{position:absolute;inset:4px;border-radius:50%;border:5px solid #dff0ea;background:radial-gradient(#cfe9e14d,#8fc3b52e 70%);transform:scale(.4)}
#outing .ot-ring.near .gold{box-shadow:0 0 34px #ffdc85,inset 0 0 26px #ffdc8566}
#outing .ot-ring.hit .air{background:radial-gradient(#ffe7a8b0,#e0b85c55 70%);border-color:#ffe9b5}#outing .ot-ring.miss .air{border-color:#8f8a82;background:#55504a55}
#outing .ot-lamp{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px;border-radius:50%;border:2px solid #a78b5d;background:#191410}
#outing .ot-lamp.lit{border-color:#ffe9b5;background:radial-gradient(#fff6d5,#f0a63c 60%,#b8481c);box-shadow:0 0 16px 5px #f0a63caa}#outing .ot-lamp.out{background:#5c554c;border-color:#5c554c}
#outing .ot-lane{position:relative;width:min(860px,100%);height:min(340px,42vh);border:1px solid #8b7450;border-radius:4px;background:linear-gradient(#2a2119d9,#3b2d1fd9 78%,#5a432ad9 78%);overflow:hidden}
#outing .ot-lane .band{position:absolute;left:42.44%;width:15.12%;top:0;bottom:0;background:linear-gradient(90deg,#e0b85c14,#ffe39a4d,#e0b85c14);border:solid #e0b85c;border-width:0 2px}
#outing .ot-lane .mark{position:absolute;left:50%;top:14%;width:max(18%,88px);aspect-ratio:1;translate:-50% 0}#outing .ot-lane.toho .mark{top:auto;bottom:9%;width:max(14%,84px);aspect-ratio:112/138}
#outing .ot-lane .mark svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 6px 6px #0008)}#outing .ot-lane.dart .mark .face{animation:otSpin 5s linear infinite;transform-origin:50% 50%}
@keyframes otSpin{to{transform:rotate(1turn)}}
#outing .arrow{position:absolute;width:6px;height:92px;margin-left:-3px;background:linear-gradient(#d8d2c6 0 14px,#b98d52 14px 70px,#c9543c 70px);clip-path:polygon(50% 0,100% 14%,70% 14%,70% 74%,100% 80%,100% 100%,50% 92%,0 100%,0 80%,30% 74%,30% 14%,0 14%)}
#outing .toho .arrow{rotate:180deg}#outing .dart .arrow{height:58px;background:linear-gradient(#e9e4da 0 26px,#6b6259 26px 44px,#b3392b 44px)}
#outing .arrow.fly{left:50%;bottom:6px;transition:bottom .16s linear}#outing .toho .arrow.fly{bottom:auto;top:-40px;transition:top .16s linear}
#outing .arrow.lost{opacity:.55}
#outing .ot-quiver{display:flex;gap:14px;height:62px;align-items:center}#outing .ot-quiver .arrow{position:relative;height:58px;margin:0;width:8px;transition:opacity .2s}#outing .ot-quiver .arrow.gone{opacity:.18}
#outing .ot-quiver .arrow.good{opacity:1;filter:drop-shadow(0 0 5px #ffd66e) brightness(1.3)}
#outing .ot-press{padding:15px 40px;border:1px solid #e0b85c;border-radius:3px;background:#8f2f22;font-size:20px;letter-spacing:.1em}
/* 종이 한 장 */
#outing .ot-paper{margin:auto;width:min(620px,100%);max-height:86vh;overflow:auto;padding:44px 48px 34px;color:#2c2118;background:radial-gradient(ellipse at 30% 10%,#fbf3df,#ecdcb9 78%,#dcc697);border-radius:2px;box-shadow:0 24px 50px #000a,inset 0 0 40px #b9935f55;animation:otIn .35s both}
#outing .ot-paper h3{margin:0 0 20px;padding-bottom:14px;border-bottom:1px solid #a7885a;font-size:26px;letter-spacing:.08em}
#outing .ot-paper p{font-size:20px;line-height:1.9}#outing .ot-paper p+p{margin-top:12px}
#outing .ot-paper button{display:block;margin:26px 0 0 auto;padding:10px 26px;border:1px solid #7a2a1e;border-radius:3px;background:#8f2f22;color:#fff6e4;font-size:17px}
/* 본 화면의 단추 */
#outGo{position:fixed;z-index:30;display:none;padding:10px 18px;border:1px solid #b8955a;border-radius:3px;background:#241b13f0;color:#f6ecd8;font:16px/1.3 "Gowun Batang",serif;cursor:pointer;box-shadow:0 4px 14px #0006;white-space:nowrap}
#outGo.on{display:block}#outGo:hover,#outGo:focus-visible{background:#f3e6c8;color:#241b12;outline:0}#outGo.shut{color:#a89a80;border-color:#7a6748}#outGo.shut:hover{background:#33271b;color:#e2d5ba}#outGo.wait{background:#8f2f22;border-color:#c9694f;color:#fff3dc;cursor:default}
#outWhy{position:fixed;z-index:31;display:none;max-width:min(320px,calc(100vw - 24px));padding:11px 16px;border:1px solid #8b7450;border-radius:3px;background:#191410f5;color:#f0e4c9;font:16px/1.6 "Gowun Batang",serif;word-break:keep-all}#outWhy.on{display:block}
@media(min-width:761px){body.out-go #sceneMessage{padding-right:210px!important}}
@media(max-width:900px){
#outing .ot-main,#outing.wide .ot-main{left:10px;right:10px;width:auto;transform:none;top:10px;bottom:calc(10px + env(safe-area-inset-bottom));gap:10px}
#outing h2{font-size:18px;padding:6px 14px}#outing .ot-purse{font-size:14px}#outing .ot-note{font-size:16px;padding:10px 14px;line-height:1.6}
#outing .ot-fig{left:-4vw;width:48vw;height:calc(32vh - 50px);top:56px;bottom:auto;overflow:hidden;align-items:flex-start}#outing .ot-fig img{height:60vh}
#outing[data-v="inn"] .ot-shade,#outing[data-v="dice"] .ot-shade{background:linear-gradient(#14100d59,#14100de6 34%)}
#outing .ot-say{left:40vw;right:12px;top:64px;bottom:auto;width:auto;min-height:0;max-height:23vh;overflow:auto;padding:16px}#outing .ot-name{position:static;margin-bottom:6px}#outing .ot-say p{font-size:16px;line-height:1.6}
#outing[data-v="inn"] .ot-head,#outing[data-v="dice"] .ot-head{height:42px;margin-bottom:calc(32vh - 52px)}
#outing .ot-tags{gap:28px 9px;padding-top:24px}#outing .ot-tag{width:calc((100% - 26px)/3);height:min(272px,34vh);padding:16px 7px 9px;gap:8px}#outing .ot-tag b{font-size:22px;letter-spacing:.08em}#outing .ot-tag span{min-height:92px;padding:5px;font-size:12.5px;line-height:1.45}
#outing .ot-row{padding:12px 15px;font-size:16px}#outing .ot-row small{font-size:14px}
#outing .ot-mat{height:min(170px,21vh);min-height:0;flex:none}#outing .ot-die{width:48px;height:48px;padding:7px;border-radius:9px}#outing .ot-die i{width:9px;height:9px}#outing .ot-die.one i{width:15px;height:15px}#outing .ot-dice{gap:11px;left:44%}#outing .ot-cup{width:206px;height:130px;margin:-70px 0 0 -115px;transform:translate(128px,-14px) scale(.44)}
#outing .ot-res{font-size:16px;padding:10px 14px;min-height:0}#outing .ot-bets{grid-template-columns:1fr;gap:8px}#outing .ot-pick{margin-top:5px}#outing .ot-pick button{padding:11px 4px;font-size:15px}#outing .ot-lab{font-size:14px}
#outing .ot-do{flex:1}#outing .ot-play{padding:8px 0}#outing .ot-how{font-size:17px}
#outing .ot-paper{padding:30px 24px 24px}#outing .ot-paper h3{font-size:22px}#outing .ot-paper p{font-size:18px}}
@media(max-height:620px) and (min-width:901px){#outing .ot-tag{height:270px;padding-top:16px}#outing .ot-tag b{font-size:23px}#outing .ot-say p{font-size:17px}#outing .ot-mat{min-height:130px}#outing .ot-main,#outing.wide .ot-main{top:10px;bottom:10px;gap:9px}}
@media(prefers-reduced-motion:reduce){#outing,#outing *{animation:none!important;transition:none!important}}`;
let el = null, answer = null, off = null, lastKind = '', seen = null, bet = { stake: null, side: null };
const q = s => el.querySelector(s), calm = () => !!(G.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
function style() { if (!document.getElementById('otCss')) { const s = document.createElement('style'); s.id = 'otCss'; s.textContent = css; document.head.append(s); } }
function ensure() {
  if (el) return; style();
  el = document.createElement('div'); el.id = 'outing'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '나들이');
  el.innerHTML = '<div class="ot-bg"></div><div class="ot-shade"></div><div class="ot-fig"></div><div class="ot-say ot-box" aria-live="polite"><div class="ot-name"></div><p></p></div><div class="ot-main"></div>';
  document.body.append(el); requestAnimationFrame(() => el && el.classList.add('on'));
}
function hide() { if (answer) answer(null); const x = el; el = null; seen = null; bet = { stake: null, side: null }; if (x) { x.classList.remove('on'); x.style.pointerEvents = 'none'; setTimeout(() => x.remove(), calm() ? 0 : 320); } }
// 배경은 있는 그림 가운데서 고른다. 장이 서는 고을은 장터 그림, 그 밖은 본 화면과 같은 땅
const HUB = { 성: 'market', 진: 'market', 산: 'market', 물: 'market3' };
function setBg(P, m) {
  const small = !['성', '물'].includes(lastKind), id = m.view === 'hub' ? HUB[m.kind] : m.view === 'inn' ? m.bg || (small ? 'inn2' : 'inn3') : m.view === 'dice' ? 'inn_night' : m.view === 'breath' ? 'manor3' : m.view === 'range' ? (m.kind === 'toho' ? 'market2' : 'sect') : null;
  if (!id && m.view === 'note' && q('.ot-bg').style.backgroundImage) return; // 종이는 방금 있던 자리 위에 놓인다
  const f = id && G.BG_FILES && BG_FILES.has(id) ? id : bgOf(P, null); q('.ot-bg').style.backgroundImage = f ? `url(art/bg/${f}.webp)` : '';
}
function person(P, n, line) {
  const id = n ? npcFace(n, P, { out: true }) : '', f = q('.ot-fig'); if (f.dataset.id !== String(id)) { f.dataset.id = id; f.innerHTML = id ? imgTag(id, '', true) : ''; }
  q('.ot-name').innerHTML = n ? V2_CAST_UI.name(n.name, false) : ''; q('.ot-say').style.display = n && line ? '' : 'none';
  const m = String(line || '').match(/^"([^"]*)"$/); q('.ot-say p').textContent = m ? m[1] : line || ''; // 말은 이름판이 대신하므로 따옴표를 뗀다
}
const head = (t, m) => `<div class="ot-head"><h2>${esc(t)}</h2>${m.purse ? `<div class="ot-purse"><small>지닌 돈</small>${esc(m.purse)}</div>` : ''}</div>`;
const foot = t => `<div class="ot-foot"><button type="button" data-leave>${t}</button></div>`;
const each = (s, f) => q('.ot-main').querySelectorAll(s).forEach(f);

// ---------- 그리기 ----------
const VIEW = {};
VIEW.hub = (P, m, send) => {
  const again = q('.ot-tags') && q('.ot-main').dataset.v === 'hub', keep = again ? q('.ot-tags').scrollTop : 0; el.classList.add('wide'); person(P, null, '');
  q('.ot-main').innerHTML = head(m.town || '바깥', m) + (m.note ? `<p class="ot-note" aria-live="polite">${esc(m.note)}</p>` : '') + `<div class="ot-tags">${m.places.map((x, k) => `<button type="button" class="ot-tag ${x.open ? '' : 'shut'}" data-id="${esc(x.id)}" ${x.open ? '' : `title="${esc(x.why)}"`} style="${again ? 'animation:none' : `animation-delay:${k * 60}ms`}"><b>${esc(x.n)}</b><span>${esc(x.d)}</span></button>`).join('')}</div>` + foot('돌아간다');
  q('.ot-tags').scrollTop = keep;
  each('[data-id]', b => b.onclick = () => send({ a: 'go', id: b.dataset.id }));
};
VIEW.inn = (P, m, send) => {
  person(P, m.who, m.line);
  q('.ot-main').innerHTML = head(m.n || '객잔', m) + `<div class="ot-list"><div class="ot-lab">귀에 들리는 말</div>${m.talks.length ? m.talks.map((x, k) => `<button type="button" class="ot-row talk" data-i="${x.i}" style="animation-delay:${k * 50}ms"><small>${esc(x.who)}</small>${esc(x.t)}</button>`).join('') : `<p class="ot-quiet">${esc(m.quiet)}</p>`}${m.acts.length ? '<div class="ot-lab" style="margin-top:12px">할 일</div>' : ''}${m.acts.map(x => `<button type="button" class="ot-row" data-act="${esc(x.id)}">${esc(x.t)}<small>${esc(x.h)}</small></button>`).join('')}</div>` + foot('일어난다');
  each('[data-i]', b => b.onclick = () => send({ a: 'talk', i: +b.dataset.i })); each('[data-act]', b => b.onclick = () => send({ a: 'act', id: b.dataset.act }));
};
// 눈은 점으로만 보인다. 자리는 아홉 칸 가운데 어디에 찍히는가
const PIP = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];
const die = v => `<div class="ot-die ${v === 1 ? 'one' : ''} ${v === 1 || v === 4 ? 'red' : ''}">${PIP[v].map(c => `<i style="grid-area:${Math.ceil(c / 3)}/${(c - 1) % 3 + 1}"></i>`).join('')}</div>`;
VIEW.dice = (P, m, send) => {
  const L = m.last, roll = L && L !== seen, play = m.stakes.length > 0; seen = L; person(P, m.who, m.line);
  if (!m.stakes.some(x => x.id === bet.stake)) bet.stake = null;
  const opt = (l, k) => l.map(x => `<button type="button" data-${k}="${esc(x.id)}">${esc(x.t)}</button>`).join('');
  q('.ot-main').innerHTML = head('노름방', m) + `<div class="ot-mat"><div class="ot-dice" ${L ? `role="img" aria-label="주사위가 ${L.side === 'big' ? '큰 쪽으로' : L.side === 'small' ? '작은 쪽으로' : '같은 눈 셋으로'} 나왔다"` : 'aria-hidden="true"'}>${(L ? L.dice : [1, 4, 6]).map(die).join('')}</div><div class="ot-cup"></div></div><p class="ot-res ${L ? L.won ? 'won' : 'lost' : ''}" aria-live="polite">${L ? esc(L.t) : play ? '판돈을 고르고 쪽을 고른다.' : ''}</p>${play ? `<div class="ot-bets"><div><div class="ot-lab">판돈</div><div class="ot-pick">${opt(m.stakes, 'stake')}</div></div><div><div class="ot-lab">쪽</div><div class="ot-pick">${opt(m.sides, 'side')}</div></div></div>` : ''}<div class="ot-foot"><button type="button" data-leave>${play ? '그만 일어난다' : '일어난다'}</button>${play ? '<button type="button" class="ot-do" data-bet>건다</button>' : ''}</div>`;
  if (!L && !play) q('.ot-res').remove();
  const mark = () => { each('[data-stake]', b => { b.classList.toggle('sel', b.dataset.stake === bet.stake); b.setAttribute('aria-pressed', b.dataset.stake === bet.stake); }); each('[data-side]', b => { b.classList.toggle('sel', b.dataset.side === bet.side); b.setAttribute('aria-pressed', b.dataset.side === bet.side); }); const d = q('[data-bet]'); if (d) d.disabled = !bet.stake || !bet.side; };
  each('[data-stake]', b => b.onclick = () => { bet.stake = b.dataset.stake; mark(); }); each('[data-side]', b => b.onclick = () => { bet.side = b.dataset.side; mark(); });
  if (play) q('[data-bet]').onclick = () => { if (bet.stake && bet.side) send({ a: 'bet', stake: bet.stake, side: bet.side }); };
  mark(); if (!roll) return;
  // 통이 흔들리고, 엎어지고, 열린다. 그사이에는 지닌 돈과 말을 가려 둔다(결과가 먼저 새지 않게)
  const mat = q('.ot-mat'), hush = [q('.ot-res'), q('.ot-purse'), q('.ot-say p')].filter(Boolean), btns = [...q('.ot-main').querySelectorAll('button')], was = btns.map(b => b.disabled), T = [];
  hush.forEach(x => x.style.visibility = 'hidden'); btns.forEach(b => b.disabled = true); mat.classList.add(calm() ? 'down' : 'shake');
  const open = () => { T.forEach(clearTimeout); mat.onclick = null; mat.classList.remove('shake', 'down'); };
  const tell = () => { hush.forEach(x => x.style.visibility = ''); btns.forEach((b, i) => b.disabled = was[i]); const f = q('[data-bet]') || q('[data-leave]'); if (f) f.focus({ preventScroll: true }); };
  if (!calm()) T.push(setTimeout(() => { mat.classList.replace('shake', 'down'); }, 1050));
  T.push(setTimeout(() => { open(); T.push(setTimeout(tell, calm() ? 0 : 480)); }, calm() ? 600 : 1500));
  mat.onclick = () => { open(); tell(); }; off = () => T.forEach(clearTimeout);
};
VIEW.note = (P, m, send) => {
  el.classList.add('wide'); person(P, null, '');
  q('.ot-main').innerHTML = `<div class="ot-paper"><h3>${esc(m.n)}</h3>${m.lines.map(t => `<p>${esc(t)}</p>`).join('')}<button type="button" data-ok>넘긴다</button></div>`;
  q('[data-ok]').onclick = () => send(true); q('[data-ok]').focus({ preventScroll: true });
};

// ---------- 손놀이 ----------
// 때는 지나간 시간으로 센다. 화면을 가린 동안에는 흐르지 않는다. 움직임을 줄인 화면에서는 칸 단위로 옮겨 가고, 가운데 칸에 있을 때가 맞는 때다
const WIN = 0.18, RUN = 84; // WIN: 한 숨(한 번 지나감) 가운데 맞는 폭. RUN: 표지가 오가는 너비(칸의 백분율). CSS의 가운데 띠 너비는 둘을 곱한 것이다
function loop(step) { let id = 0, t0 = performance.now(), on = true; const f = t => { if (!on) return; const d = Math.min(120, Math.max(0, t - t0)); t0 = t; step(d); if (on) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => { on = false; cancelAnimationFrame(id); }; }
function stageGame(P, m, send, o) { // 시작 전 한 줄 → 놀이 → 끝. o: { title, how, start, word, html, tick(ms), press(), begin() }
  el.classList.add('wide'); person(P, null, '');
  q('.ot-main').innerHTML = head(o.title, m) + `<p class="ot-note">${esc(m.line)}</p><div class="ot-play">${o.html}<p class="ot-how" aria-live="polite">${esc(o.how)}</p><button type="button" class="ot-press">${esc(o.start)}</button></div>` + foot('그만둔다');
  const pad = q('.ot-play'), btn = q('.ot-press'); let going = false, stop = null, ended = false;
  const say = t => { const h = el && q('.ot-how'); if (h) h.textContent = t; };
  const hit = () => { if (ended) return; if (!going) { going = true; btn.textContent = o.word; say(''); o.begin && o.begin(); stop = loop(o.tick); return; } o.press(); };
  pad.onpointerdown = e => { if (e.button) return; e.preventDefault(); hit(); }; btn.focus({ preventScroll: true });
  off = () => { ended = true; if (stop) stop(); };
  return { say, hit, end(hitN, of, wait = 900) { if (ended) return; ended = true; if (stop) stop(); btn.style.visibility = 'hidden'; const t = setTimeout(() => send({ a: 'done', hit: hitN, of }), wait); off = () => clearTimeout(t); } };
}
let press = null; // 지금 놀이의 누르기(자판이 부른다)
VIEW.breath = (P, m, send) => {
  const span = { slow: 3200, mid: 2600, quick: 2100 }[m.pace] || 2600, N = m.beats, step = calm() ? 6 : 0; let t = 0, beat = 0, used = false, good = 0, hold = 0;
  const lamps = Array.from({ length: N }, (_, k) => `<i class="ot-lamp" style="transform:rotate(${k / N}turn) translateY(calc(min(170px,20vh,37vw) * -1.13))"></i>`).join('');
  const g = stageGame(P, m, send, { title: '운기조식', how: '고리가 금테에 닿을 때 누른다.', start: '숨을 고른다', word: '숨을 맞춘다', html: `<div class="ot-ring" style="margin:26px 0"><div class="gold"></div><div class="air"></div>${lamps}</div>`,
    tick(d) { t += d / span; hold = Math.max(0, hold - d); if (!hold) q('.ot-ring').classList.remove('hit', 'miss');
      if (t >= 1) { if (!used) { mark(false); g.say('숨이 그냥 지나갔다.'); } t -= 1; beat++; used = false; if (beat >= N) { draw(0); g.end(good, N); return; } }
      draw(t); },
    press() { if (used || t < 0.2) return; used = true; const ok = inWin(); good += ok ? 1 : 0; mark(ok); g.say(ok ? '숨이 맞았다.' : t < 0.5 ? '숨이 앞질렀다.' : '숨이 늦었다.'); hold = 420; q('.ot-ring').classList.remove('near'); q('.ot-ring').classList.add(ok ? 'hit' : 'miss'); } });
  const inWin = () => step ? Math.round(t * step) === step / 2 : Math.abs(t - 0.5) <= WIN / 2;
  const mark = ok => { const l = el.querySelectorAll('.ot-lamp')[beat]; if (l) l.classList.add(ok ? 'lit' : 'out'); };
  const draw = v => { const x = step ? Math.round(v * step) / step : v, s = 0.4 + 0.6 * (0.5 - 0.5 * Math.cos(2 * Math.PI * x)); q('.air').style.transform = `scale(${s.toFixed(3)})`; q('.ot-ring').classList.toggle('near', !used && inWin()); };
  press = g.hit;
};
const FACE = {
  toho: '<svg viewBox="0 0 112 138"><path d="M40 4h32v8l-5 8v24c22 8 31 24 31 46 0 26-18 46-42 46S14 116 14 90c0-22 9-38 31-46V20l-5-8z" fill="#6f8f8a" stroke="#25302d" stroke-width="3"/><path d="M24 74c18 9 46 9 64 0M19 96c22 11 52 11 74 0" fill="none" stroke="#d6e4d8" stroke-width="3"/><ellipse cx="56" cy="6" rx="16" ry="5" fill="#14100d" stroke="#25302d" stroke-width="2"/><path d="M41 24c-12-2-16 8-8 14M71 24c12-2 16 8 8 14" fill="none" stroke="#25302d" stroke-width="5"/></svg>',
  bow: '<svg viewBox="0 0 112 112"><path d="M26 84 12 126M86 84l14 42" stroke="#5a3c22" stroke-width="7"/><circle cx="56" cy="56" r="53" fill="#efe2c4" stroke="#2b2018" stroke-width="3"/><circle cx="56" cy="56" r="37" fill="#2b2620"/><circle cx="56" cy="56" r="26" fill="#efe2c4"/><circle cx="56" cy="56" r="13" fill="#ae2f20"/></svg>',
  dart: '<svg viewBox="0 0 112 112"><g class="face"><path d="M56 3 94 18l15 38-15 38-38 15-38-15L3 56l15-38z" fill="#7a4e2b" stroke="#2b190c" stroke-width="3"/><path d="M56 14v84M14 56h84M26 26l60 60M86 26 26 86" stroke="#5a371c" stroke-width="2"/><circle cx="56" cy="56" r="18" fill="none" stroke="#e8d3a4" stroke-width="4"/><circle cx="56" cy="56" r="6" fill="#ae2f20"/></g></svg>',
};
VIEW.range = (P, m, send) => {
  const kind = FACE[m.kind] ? m.kind : 'bow', sweep = { slow: 1900, mid: 1500, quick: 1150 }[m.pace] || 1500, N = m.shots, cells = calm() ? 7 : 0; let t = 0, shot = 0, good = 0, rest = 0, over = false;
  const verb = { toho: '던진다', bow: '쏜다', dart: '날린다' }[kind], thing = { toho: '항아리', bow: '과녁', dart: '나무패' }[kind];
  const g = stageGame(P, m, send, { title: m.n, how: `${thing}${kind === 'bow' ? '이' : '가'} 가운데 금빛 띠에 들어올 때 누른다.`, start: '채비를 마쳤다', word: verb, html: `<div class="ot-lane ${kind}"><div class="band"></div><div class="mark">${FACE[kind]}</div></div><div class="ot-quiver">${'<i class="arrow"></i>'.repeat(N)}</div>`,
    tick(d) { if (rest > 0) { rest -= d; if (rest > 0) return; el.querySelectorAll('.ot-lane .lost').forEach(x => x.remove()); g.say(''); if (shot >= N) { over = true; g.end(good, N, 250); return; } } t += d / sweep; put(); },
    press() { if (over || rest > 0 || shot >= N) return; const x = pos(), ok = Math.abs(x) <= WIN / 2 + 1e-6, i = el.querySelectorAll('.ot-quiver .arrow')[shot]; shot++; good += ok ? 1 : 0; rest = 950; i.classList.add(ok ? 'good' : 'gone'); fly(ok, x); g.say(ok ? { toho: '살이 아가리로 떨어졌다.', bow: '살이 과녁에 꽂혔다.', dart: '날이 나무패에 박혔다.' }[kind] : kind === 'dart' ? '날이 옆으로 흘렀다.' : '살이 옆으로 흘렀다.'); } });
  const raw = () => { const v = t % 2; return (v < 1 ? v : 2 - v) - 0.5; }; // 왼쪽 끝에서 오른쪽 끝까지 고르게 오간다
  const pos = () => cells ? (Math.min(cells - 1, Math.floor((raw() + 0.5) * cells)) - (cells - 1) / 2) / cells : raw();
  const put = () => { q('.mark').style.left = 50 + pos() * RUN + '%'; };
  const fly = (ok, x) => { const lane = q('.ot-lane'), a = document.createElement('i'), H = lane.clientHeight, W = lane.clientWidth; a.className = 'arrow fly'; lane.append(a); void a.offsetWidth;
    const mk = q('.mark'), top = kind === 'toho', to = ok ? top ? mk.offsetTop - 34 : H - mk.offsetTop - mk.offsetHeight / 2 - a.offsetHeight + 6 : top ? H - a.offsetHeight - 8 : H - a.offsetHeight - 4; a.style[top ? 'top' : 'bottom'] = to + 'px';
    if (!ok) { a.classList.add('lost'); return; }
    setTimeout(() => { if (!a.isConnected) return; const dx = -x * RUN / 100 * W * (top ? 0.22 : 1); /* 투호 살은 아가리 안에 선다 */ a.classList.remove('fly'); a.removeAttribute('style'); a.style.left = mk.offsetWidth / 2 + dx + 'px'; a.style.top = (top ? -34 : mk.offsetHeight / 2 - 6) + 'px'; mk.append(a); if (top) mk.prepend(a); }, calm() ? 0 : 170); };
  put(); press = g.hit;
};

function show(m, P) {
  if (answer) answer(null); ensure(); if (m.view === 'hub') lastKind = m.kind;
  return new Promise(res => {
    const send = v => { if (answer !== send) return; answer = null; press = null; if (off) off(); off = null; document.removeEventListener('keydown', key, true); res(v); };
    const leave = () => send(null);
    const key = e => {
      if (!el || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return;
      const on = document.activeElement, own = on && el.contains(on) && on.closest('button');
      if (e.key === 'Escape') { e.preventDefault(); leave(); }
      else if (e.key === ' ' || e.key === 'Enter') { if (press && !(own && own.hasAttribute('data-leave'))) { e.preventDefault(); if (!e.repeat) press(); } else if (e.repeat || !own) { e.preventDefault(); if (m.view === 'note' && !e.repeat) send(true); } }
      else if (/^Arrow/.test(e.key)) { const l = [...el.querySelectorAll('.ot-main button:not(:disabled)')], k = l.indexOf(on), n = l[(k + (/Right|Down/.test(e.key) ? 1 : -1) + l.length) % l.length]; e.preventDefault(); if (n) n.focus(); }
      e.stopImmediatePropagation();
    };
    answer = send; press = null; off = null; el.dataset.v = m.view; el.classList.remove('wide');
    setBg(P, m); (VIEW[m.view] || VIEW.note)(P, Object.assign({ lines: [], n: '' }, m), send); q('.ot-main').dataset.v = m.view;
    const b = q('[data-leave]'); if (b) b.onclick = leave;
    document.addEventListener('keydown', key, true);
  });
}

// ---------- 본 화면의 단추 ----------
let btn = null, why = null, whyT = null;
const held = () => (typeof cur !== 'undefined' && cur) || null; // 본 화면의 대화창(ask 물음 · res 결과와 묶음 요약)
function busy() { // 물음이나 다른 판이 떠 있거나 자동으로 흐르면 숨긴다. 결과를 읽는 동안에는 둔다(물음과 물음 사이가 한숨 참이라 흐르는 동안만으로는 누를 틈이 없다)
  const P = Game.P, life = document.getElementById('life');
  return !P || !P.alive || Game.auto || P.auto || !life || life.classList.contains('hide') || life.classList.contains('sheet') || el || (held() && held().type === 'ask') || G.LeadTalk && LeadTalk.open || G.Market && Market.open || G.ChapterCard && ChapterCard.open || (Game.demo && !Game.demo.hit);
}
function refresh() {
  if (!btn) return; let hid = true; try { hid = !!busy() || !!Game.P.road; } catch (e) { hid = true; } // 본 화면이 다 서기 전
  btn.classList.toggle('on', !hid); document.body.classList.toggle('out-go', !hid && !held()); if (hid) { why.classList.remove('on'); return; }
  const s = LIFE.OUT.state(Game.P); const w = s.wanted ? '나설 채비를 했다' : s.word; if (btn.textContent !== w) btn.textContent = w;
  btn.classList.toggle('wait', s.wanted); btn.classList.toggle('shut', !s.ok && !s.wanted);
  // 자리: 아래 글상자의 오른쪽. 폰이거나 결과를 읽는 동안에는 글상자 바로 위
  const st = document.getElementById('stage'), sm = document.getElementById(held() ? 'decision' : 'sceneMessage'); if (!st || !sm) return;
  const a = st.getBoundingClientRect(), b = sm.getBoundingClientRect(), narrow = innerWidth <= 760, right = Math.max(10, innerWidth - a.right + (narrow ? 12 : 34)), bottom = Math.max(10, innerHeight - (narrow || held() ? Math.max(a.top + 60, b.top - 10) : a.bottom - 26));
  btn.style.right = why.style.right = right + 'px'; btn.style.bottom = bottom + 'px'; why.style.bottom = bottom + btn.offsetHeight + 10 + 'px';
}
function tell(t) { why.textContent = t; why.classList.add('on'); clearTimeout(whyT); whyT = setTimeout(() => why.classList.remove('on'), 3400); }
function mount() {
  if (btn || !G.LIFE || !LIFE.OUT) return; style();
  btn = document.createElement('button'); btn.type = 'button'; btn.id = 'outGo'; why = document.createElement('div'); why.id = 'outWhy'; why.setAttribute('role', 'status');
  btn.onclick = e => { e.stopPropagation(); if (busy()) return; const P = Game.P; if (P.outWant) return tell('일이 손에서 떨어지는 대로 나선다.'); const w = LIFE.OUT.want(P); if (w) tell(w); else { why.classList.remove('on'); if (Game.paused) tell('시간이 다시 흐르면 나선다.'); } refresh(); btn.blur(); };
  btn.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') e.stopPropagation(); };
  document.body.append(btn, why); setInterval(refresh, 150);
}
G.Outing = { show, hide, mount, get open() { return !!el; } };
if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
})(window);
