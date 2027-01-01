// 화면 음향은 생애 난수·저장 상태와 분리한다. 음악 원본/제작 기록: docs/design/systems/v4-audio.md
(G => { 'use strict';
const V4 = G.V4, A = V4.audio = {}, KEY = 'v4.audio', defaults = { master: .7, music: .4, effects: .5, ambience: .3, muted: false };
let settings = { ...defaults }; try { const saved = JSON.parse(localStorage.getItem(KEY)); for (const k in defaults) if (saved && typeof saved[k] === typeof defaults[k]) settings[k] = typeof defaults[k] === 'number' ? Math.max(0, Math.min(1, saved[k])) : saved[k]; } catch (_) { /* 기본값 */ }
let ctx, master, music, effects, ambience, ambient, noise, active = null, wanted = '', serial = 0, pending = '', failed = '', combat = false, dialog, restoreHold, restoreStage, lastP, lastWealth, lastRealm, lastAlive, position, lastStep = 0;
const cache = new Map(), voices = new Set(), clips = { town: 'art/audio/town.ogg', quiet: 'art/audio/quiet.ogg', battle: 'art/audio/battle.ogg' }, recent = new Map();
const P_ = () => typeof Game !== 'undefined' && Game.P, life = () => document.getElementById('life'), playing = () => !!(P_() && life() && !life().classList.contains('hide'));
const duck = () => V4.flow.paused || life() && life().classList.contains('v4-open') || document.querySelector('dialog[open]') ? .3 : 1;
const level = v => v === 0 ? '들리지 않게' : v < .25 ? '아주 작게' : v < .5 ? '작게' : v < .8 ? '보통으로' : '크게';
const smooth = (node, v, seconds = .25) => { if (!node || !ctx) return; node.gain.cancelScheduledValues(ctx.currentTime); node.gain.setTargetAtTime(v, ctx.currentTime, seconds); };
function gains() { if (!ctx) return; smooth(master, settings.muted || document.hidden ? 0 : settings.master); smooth(music, settings.music * duck()); smooth(effects, settings.effects * duck()); smooth(ambience, settings.ambience * duck()); }
function status() { return !ctx ? '처음 누르거나 글쇠를 누르면 소리를 켠다.' : settings.muted ? '모든 소리를 껐다.' : ctx.state !== 'running' ? '소리가 멈춰 있다. 소리 켜기를 눌러 다시 시작한다.' : failed ? '배경음을 불러오지 못했다. 다시 불러올 수 있다.' : '소리가 켜져 있다.'; }
function paint() { if (!dialog) return; dialog.querySelector('[data-audio-status]').textContent = status(); for (const input of dialog.querySelectorAll('[data-audio-level]')) { const v = settings[input.dataset.audioLevel]; input.value = v; input.setAttribute('aria-valuetext', level(v)); input.nextElementSibling.textContent = level(v); } dialog.querySelector('[data-audio-mute]').checked = settings.muted; }
A.configure = patch => { for (const k in defaults) if (typeof patch[k] === typeof defaults[k]) settings[k] = typeof defaults[k] === 'number' ? Math.max(0, Math.min(1, patch[k])) : patch[k]; try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (_) { /* 현재 창에서는 적용 */ } gains(); paint(); return { ...settings }; };
function makeContext() {
  const AC = G.AudioContext || G.webkitAudioContext; if (!AC) { failed = 'unsupported'; paint(); return false; }
  ctx = new AC(); master = ctx.createGain(); music = ctx.createGain(); effects = ctx.createGain(); ambience = ctx.createGain();
  master.gain.value = 0; music.connect(master); effects.connect(master); ambience.connect(master); master.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const data = noise.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(); source.buffer = noise; source.loop = true; filter.type = 'lowpass'; filter.frequency.value = 500; gain.gain.value = 0; source.connect(filter).connect(gain).connect(ambience); source.start(); ambient = { source, filter, gain }; gains(); return true;
}
A.unlock = async () => { try { if (!ctx && !makeContext()) return false; await ctx.resume(); gains(); paint(); A.update(); return ctx.state === 'running'; } catch (_) { failed = 'resume'; paint(); return false; } };
// 실제 입력 처리 중 resume을 시작한다. 시스템 음량은 바꾸지 않는다.
for (const event of ['pointerdown', 'keydown']) document.addEventListener(event, e => { if (e.isTrusted && !document.hidden && (!ctx || ctx.state !== 'running')) A.unlock(); }, { capture: true, passive: true });
function retire(v, seconds = 1.5) { if (!v || v.retired) return; v.retired = true; const at = ctx.currentTime; v.gain.gain.cancelScheduledValues(at); v.gain.gain.setValueAtTime(v.gain.gain.value, at); v.gain.gain.linearRampToValueAtTime(0, at + seconds); v.source.stop(at + seconds + .05); }
function forget(v) { if (v.deleted) return; v.deleted = true; voices.delete(v); v.source.disconnect(); v.gain.disconnect(); if (active === v) active = null; }
async function change(key) {
  wanted = key;
  if (!ctx || ctx.state !== 'running' || pending === key || active && !active.retired && active.key === key || failed === key) return;
  const token = ++serial; pending = key;
  if (!key) { for (const v of voices) retire(v); pending = ''; return; }
  try {
    let buffer = cache.get(key); if (!buffer) { const r = await fetch(clips[key]); if (!r.ok) throw Error('audio'); buffer = await ctx.decodeAudioData(await r.arrayBuffer()); cache.set(key, buffer); }
    if (token !== serial || wanted !== key || document.hidden || !playing()) return;
    // 빠른 왕복에서도 퇴장 중인 소리를 먼저 정리해 음악은 두 겹까지만 둔다.
    for (const v of [...voices]) { if (v.retired) { v.source.stop(); forget(v); } else retire(v); }
    const source = ctx.createBufferSource(), gain = ctx.createGain(), v = { key, source, gain, retired: false }; source.buffer = buffer; source.loop = true; gain.gain.value = 0; source.connect(gain).connect(music); voices.add(v); active = v; source.onended = () => forget(v); source.start(); gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5); failed = '';
  } catch (_) { if (token === serial) failed = key; }
  finally { if (token === serial) pending = ''; paint(); }
}
const FX = { ui: [.035, 1400, .025], step: [.055, 420, .055], stone: [.035, 1100, .05], snow: [.12, 650, .035], roof: [.065, 1800, .04], hoof: [.085, 260, .09], coin: [.12, 3600, .055], door: [.18, 220, .07], strike: [.14, 2200, .12], hit: [.12, 180, .15], evade: [.12, 2400, .06], change: [.4, 700, .08] };
let fxCount = 0;
A.effect = key => { if (!ctx || ctx.state !== 'running' || settings.muted || !settings.effects || document.hidden || typeof Game !== 'undefined' && Game.auto || fxCount >= 6) return false; const now = ctx.currentTime, last = recent.get(key) ?? -100, limit = key === 'ui' ? .08 : .18; if (now - last < limit || !FX[key]) return false; recent.set(key, now);
  const [duration, hz, volume] = FX[key], source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(); source.buffer = noise; filter.type = 'bandpass'; filter.frequency.value = hz; filter.Q.value = 1.4; gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(.0001, now + duration); source.connect(filter).connect(gain).connect(effects); fxCount++; source.onended = () => { fxCount--; source.disconnect(); filter.disconnect(); gain.disconnect(); }; source.start(); source.stop(now + duration); return true;
};
A.update = () => {
  if (!ctx || ctx.state !== 'running') return; gains();
  if (!playing()) { change(''); smooth(ambient.gain, 0); lastP = null; position = null; return; }
  const P = P_(), S = V4.stage, F = V4.flow, hour = V4.folk.hour, night = hour < 6 || hour >= 19, plan = S.plan && S.plan(), quiet = night || !!(P.member && !P.road) || /山|산|사찰/.test(plan && plan.n || '');
  change(combat ? 'battle' : quiet ? 'quiet' : 'town');
  const weather = V4.weather.kind || '맑음', rain = weather === '비', winter = weather === '눈'; ambient.filter.frequency.setTargetAtTime(rain ? 2400 : winter ? 250 : 500, ctx.currentTime, .6); smooth(ambient.gain, combat || F.paused ? 0 : rain ? .12 * (V4.weather.amt || 0) : winter ? .025 : night ? .035 : .045, .8);
  if (P !== lastP) { lastP = P; lastWealth = P.wealth; lastRealm = P.realm; lastAlive = P.alive; position = null; }
  if (P.wealth !== lastWealth) { A.effect('coin'); lastWealth = P.wealth; } if (P.realm !== lastRealm || P.alive !== lastAlive) { A.effect('change'); lastRealm = P.realm; lastAlive = P.alive; }
  const m = S.me, t = performance.now(); if (m && position && position.plan === plan && !F.paused && F.free && !Game.auto && !F.left && !document.querySelector('dialog[open]') && Math.hypot(m.x - position.x, m.y - position.y) > .03 && t - lastStep > (m.ride ? 240 : (m.run || 1) > 1.4 ? 250 : 430)) { A.effect(m.ride ? 'hoof' : V4.foot.on ? 'roof' : winter ? 'snow' : 'step'); lastStep = t; }
  position = m ? { x: m.x, y: m.y, plan } : null;
};
A.inspect = () => ({ settings: { ...settings }, state: ctx ? ctx.state : 'locked', track: active && !active.retired ? active.key : '', voices: voices.size, effects: fxCount, cached: [...cache.keys()], pending, failed, master: master && master.gain.value, music: music && music.gain.value });
A.retry = () => { failed = ''; return A.unlock(); };
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { ++serial; pending = ''; smooth(master, 0, .02); ctx.suspend().catch(() => {}); } else if (!settings.muted) A.unlock(); });
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b) A.effect(b.closest('#v4chat,#decision') ? 'ui' : 'ui'); }, { passive: true });
const combat0 = typeof hooks !== 'undefined' && hooks.onCombat; if (combat0) hooks.onCombat = async function (...args) { combat = true; A.effect('strike'); A.update(); try { return await combat0.apply(this, args); } finally { combat = false; A.update(); } };
A.open = () => {
  if (!dialog) {
    dialog = document.createElement('dialog'); dialog.id = 'v4audio'; dialog.setAttribute('aria-label', '소리 설정'); dialog.innerHTML = `<h2>소리 설정</h2><p>걷는 동안에는 고을과 밤의 분위기에 맞춰 배경음이 바뀐다. 빠르게 넘기는 동안 반복 효과음은 쉬며, 글을 읽거나 멈추면 작아진다.</p><label><input type="checkbox" data-audio-mute> 모든 소리 끄기</label>${[['master','전체 소리'],['music','배경음'],['effects','행동과 알림'],['ambience','바람과 날씨']].map(([k,t]) => `<label>${t}<input type="range" min="0" max="1" step=".05" data-audio-level="${k}" aria-label="${t}"><output></output></label>`).join('')}<p role="status" data-audio-status></p><button type="button" data-audio-retry>소리 켜기와 다시 불러오기</button><button type="button" data-audio-reset>처음 음량으로</button><button type="button" data-audio-close>돌아간다</button>`; document.body.append(dialog);
    dialog.addEventListener('input', e => { if (e.target.dataset.audioLevel) A.configure({ [e.target.dataset.audioLevel]: +e.target.value }); if (e.target.matches('[data-audio-mute]')) A.configure({ muted: e.target.checked }); });
    dialog.addEventListener('click', e => { if (e.target.closest('[data-audio-close]')) dialog.close(); if (e.target.closest('[data-audio-retry]')) A.retry(); if (e.target.closest('[data-audio-reset]')) A.configure(defaults); });
    dialog.addEventListener('close', () => { if (typeof Game !== 'undefined') Game.hold = restoreHold; V4.stage.paused = restoreStage; gains(); });
  }
  if (dialog.open) return; restoreHold = typeof Game !== 'undefined' && Game.hold; restoreStage = V4.stage.paused; if (typeof Game !== 'undefined') Game.hold = true; V4.stage.paused = true; paint(); dialog.showModal(); gains();
};
for (const host of [document.getElementById('introSet'), document.querySelector('#v4pause>div')]) if (host) { const button = document.createElement('button'); button.type = 'button'; button.textContent = '소리 설정'; button.onclick = () => A.open(); host.append(button); }
setInterval(A.update, 250);
})(typeof window !== 'undefined' ? window : globalThis);
