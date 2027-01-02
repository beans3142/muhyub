// 화면 음향은 생애 난수·저장 상태와 분리한다. 음악 원본/제작 기록: docs/design/systems/v4-audio.md
(G => { 'use strict';
const V4 = G.V4, A = V4.audio = {}, KEY = 'v4.audio', defaults = { master: .7, music: .4, effects: .5, ambience: .3, muted: false };
let settings = { ...defaults }; try { const saved = JSON.parse(localStorage.getItem(KEY)); for (const k in defaults) if (saved && typeof saved[k] === typeof defaults[k]) settings[k] = typeof defaults[k] === 'number' ? Math.max(0, Math.min(1, saved[k])) : saved[k]; } catch (_) { /* 기본값 */ }
let ctx, master, music, effects, ambience, ambient, noise, active = null, wanted = '', serial = 0, pending = '', failed = '', combat = false, dialog, restoreHold, restoreStage, lastP, lastWealth, lastRealm, lastAlive, position, lastStep = 0;
const cache = new Map(), voices = new Set(), clips = V4.music.tracks, recent = new Map();
const mediaSlots = [];
let musicError = '', combatSpec = null, birthP = null, bornAt = -Infinity;
const P_ = () => typeof Game !== 'undefined' && Game.P, life = () => document.getElementById('life'), playing = () => !!(P_() && life() && !life().classList.contains('hide'));
const duck = () => V4.flow.paused || (typeof cur !== 'undefined' && cur) || V4.chat.open || life() && life().classList.contains('v4-open') || document.querySelector('dialog[open]') ? .3 : 1;
const level = v => v === 0 ? '들리지 않게' : v < .25 ? '아주 작게' : v < .5 ? '작게' : v < .8 ? '보통으로' : '크게';
const smooth = (node, v, seconds = .25) => { if (!node || !ctx) return; node.gain.cancelScheduledValues(ctx.currentTime); node.gain.setTargetAtTime(v, ctx.currentTime, seconds); };
function gains() { if (!ctx) return; smooth(master, settings.muted || document.hidden ? 0 : settings.master); smooth(music, settings.music * duck()); smooth(effects, settings.effects * duck()); smooth(ambience, settings.ambience * duck()); }
function status() { return !ctx ? '처음 누르거나 글쇠를 누르면 소리를 켠다.' : settings.muted ? '모든 소리를 껐다.' : ctx.state !== 'running' ? '소리가 멈춰 있다. 소리 켜기를 눌러 다시 시작한다.' : failed || sampleErrors.size ? '일부 소리를 불러오지 못했다. 다시 불러올 수 있다.' : '소리가 켜져 있다.'; }
function paint() { if (!dialog) return; dialog.querySelector('[data-audio-status]').textContent = status(); for (const input of dialog.querySelectorAll('[data-audio-level]')) { const v = settings[input.dataset.audioLevel]; input.value = v; input.setAttribute('aria-valuetext', level(v)); input.nextElementSibling.textContent = level(v); } dialog.querySelector('[data-audio-mute]').checked = settings.muted; }
A.configure = patch => { for (const k in defaults) if (typeof patch[k] === typeof defaults[k]) settings[k] = typeof defaults[k] === 'number' ? Math.max(0, Math.min(1, patch[k])) : patch[k]; try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (_) { /* 현재 창에서는 적용 */ } gains(); paint(); return { ...settings }; };
function primeMedia() {
  // 첫 실제 입력 안에서 재생 권한을 얻는 고정 미디어 두 개. 무음은 음악이 아니다.
  while (mediaSlots.length < 2) {
    const el = new Audio(), gain = ctx.createGain(), source = ctx.createMediaElementSource(el);
    gain.gain.value = 0; source.connect(gain).connect(music);
    el.loop = true; el.src = 'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
    mediaSlots.push({ el, source, gain, voice: null });
    el.play().catch(() => {});
  }
  for (const slot of mediaSlots) if (!slot.voice && slot.el.paused && slot.el.getAttribute('src')) slot.el.play().catch(() => {});
}
function makeContext() {
  const AC = G.AudioContext || G.webkitAudioContext; if (!AC) { failed = 'unsupported'; paint(); return false; }
  ctx = new AC(); master = ctx.createGain(); music = ctx.createGain(); effects = ctx.createGain(); ambience = ctx.createGain();
  master.gain.value = 0; music.connect(master); effects.connect(master); ambience.connect(master); master.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const data = noise.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(); source.buffer = noise; source.loop = true; filter.type = 'lowpass'; filter.frequency.value = 500; gain.gain.value = 0; source.connect(filter).connect(gain).connect(ambience); source.start(); ambient = { source, filter, gain }; gains(); return true;
}
A.unlock = async () => { try { if (!ctx && !makeContext()) return false; primeMedia(); await ctx.resume(); gains(); paint(); A.update(); return ctx.state === 'running'; } catch (_) { failed = 'resume'; paint(); return false; } };
// 실제 입력 처리 중 resume을 시작한다. 시스템 음량은 바꾸지 않는다.
for (const event of ['pointerdown', 'keydown']) document.addEventListener(event, e => { if (e.isTrusted && !document.hidden && (!ctx || ctx.state !== 'running')) A.unlock(); }, { capture: true, passive: true });
function stopVoice(v) { if (!v || v.deleted) return; clearTimeout(v.timer); if (v.onError) v.el.removeEventListener('error', v.onError); v.el.pause(); v.el.removeAttribute('src'); v.el.load(); forget(v); }
function retire(v, seconds = 1.5) { if (!v || v.retired) return; v.retired = true; const at = ctx.currentTime; v.gain.gain.cancelScheduledValues(at); v.gain.gain.setValueAtTime(v.gain.gain.value, at); v.gain.gain.linearRampToValueAtTime(0, at + seconds); v.timer = setTimeout(() => stopVoice(v), (seconds + .05) * 1000); }
function forget(v) { if (v.deleted) return; v.deleted = true; voices.delete(v); v.slot.voice = null; if (active === v) active = null; }
async function change(key) {
  wanted = key;
  if (!ctx || ctx.state !== 'running' || key && pending === key || active && !active.retired && active.key === key || key && failed === key) return;
  const token = ++serial; pending = key;
  if (!key) { for (const v of voices) retire(v); pending = ''; return; }
  let v;
  try {
    // 곡 전체를 메모리에 쌓지 않고 브라우저로 스트리밍한다. 음악은 두 겹까지만 둔다.
    for (const old of [...voices]) { if (old.retired) stopVoice(old); else retire(old); }
    const slot = mediaSlots.find(s => !s.voice);
    if (!slot) throw Error('music slots');
    const { el, gain, source } = slot;
    v = { key, el, source, gain, slot, retired: false }; slot.voice = v; gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.value = 0; voices.add(v);
    el.preload = 'auto'; el.loop = true; el.src = clips[key].src;
    const onError = () => { if (wanted === key && !v.retired && !v.deleted) { musicError = el.error && el.error.message || 'media error'; failed = key; paint(); } stopVoice(v); };
    v.onError = onError; el.addEventListener('error', onError);
    await el.play();
    if (token !== serial || wanted !== key || document.hidden || !settings.music || settings.muted) { stopVoice(v); return; }
    active = v; gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5); failed = ''; musicError = '';
    cache.set(key, true); while (cache.size > 3) cache.delete(cache.keys().next().value);
  } catch (error) { const abandoned = v && (v.retired || v.deleted); if (v) stopVoice(v); if (token === serial && !abandoned) { failed = key; musicError = String(error); } }
  finally { if (token === serial) pending = ''; paint(); }
}
const visible = id => { const el = document.getElementById(id); return el && !el.classList.contains('hide'); };
function musicState() {
  const P = P_(), S = V4.stage, F = V4.flow, plan = S.plan && S.plan(), m = S.me;
  if (!P || visible('intro')) return { screen: 'intro' };
  if (visible('end')) return { screen: 'end', alive: P.alive };
  if (!playing()) return { screen: 'intro' };
  if (P !== birthP) { birthP = P; bornAt = performance.now(); }
  const place = (G.PLACES2 || {})[P.place] || {}, hour = V4.folk.hour, night = hour < 6 || hour >= 19;
  const cell = plan && m && plan.at(Math.floor(m.x), Math.floor(m.y)), own = cell && cell.own;
  const territory = own && (own.fac || (/^[fm]$/.test(own.kind) ? own : null));
  const fid = territory ? territory.x && territory.x.f && territory.x.f.id || String(territory.id || '').replace(/^f:/, '').split(':')[0] : '';
  const room = V4.inside.musicState(), hereFid = V4.inside.open && room.fid || fid;
  const fac = hereFid && (G.FACTIONS || []).find(f => f.id === hereFid);
  const q = typeof cur !== 'undefined' && cur, event = !!(q || F.ev), text = q ? [q.q && q.q.ask, q.q && q.q.text, q.r && q.r.title, ...(q.r && q.r.lines || []).map(l => l.t)].filter(Boolean).join(' ') : F.ev && F.ev.word || '';
  const b = combatSpec, meta = b && b.music || {}, n = b && b.npc || {}, foe = b && b.foes && b.foes[0] || {}, nf = (G.FACTIONS || []).find(f => f.id === (meta.fid || n.fid));
  const terrain = [plan && plan.up, plan && plan.bio, place.t, place.n, G.LIFE && LIFE.LAND && LIFE.LAND.biome(P.place)].filter(Boolean).join(' ');
  const weather = V4.weather.kind || '', outside = !V4.inside.open;
  return { screen: 'life', alive: P.alive, title: q && (q.q && q.q.ask || q.r && q.r.title) || F.ev && F.ev.word || '', text: [text, meta.title, meta.why].filter(Boolean).join(' '), event, combat: !combat ? null : { battle: !!meta.battle, beast: !!(meta.beast || n.beast || foe.beast), realm: Number(meta.realm || n.realm || foe.realm || 0), demonic: meta.side === '마' || n.t === '마' || nf && nf.t === '마', lethal: !!b.lethal && !b.spar, enemy: !!meta.enemy, mob: !!foe.mob },
    chase: !!V4.chase.on, inside: V4.inside.open ? [room.name, room.kind].join(' ') : '', home: V4.inside.open && (room.home || /우리 집|내 집|내 처소/.test(room.name)),
    faction: fac || null, night, weather: outside ? weather : '', festival: outside && night && plan && !plan.road && !/비|눈/.test(weather) ? V4.fest.kind(P) : '',
    terrain, road: !!(plan && plan.road), boat: !!(P.road && LIFE.GO.view(P).way === 'boat'), placeType: place.t, large: !!(plan && plan.size), newLife: P.age === 0 && performance.now() - bornAt < 12000,
    grim: !!(P.jail || P.captivity || G.LIFE && LIFE.AIR && /^(탐관|흑도|건달)$/.test(LIFE.AIR.of(P))) };
}
A.musicState = musicState;
const FX = { ui: [.035, 1400, .025], step: [.055, 420, .055], stone: [.035, 1100, .05], snow: [.12, 650, .035], roof: [.065, 1800, .04], hoof: [.085, 260, .09], coin: [.12, 3600, .055], door: [.18, 220, .07], strike: [.14, 2200, .12], hit: [.12, 180, .15], evade: [.12, 2400, .06], change: [.4, 700, .08] };
const samples = new Map(), loading = new Map(), sampleErrors = new Set(), sounding = new Set(), due = new Map();
const sampleNames = new Set('door_open door_close daybirds night dog smith water chicken cat cow bell saw foot_dirt foot_stone foot_grass foot_snow foot_wet foot_gravel foot_wood'.split(' '));
const foreground = () => playing() && !document.hidden && !Game.auto && !V4.flow.left && !V4.folk.lapse && !V4.flow.paused && !(typeof cur !== 'undefined' && cur) && !V4.chat.open && !V4.stage.chart && !document.querySelector('dialog[open], #bigmap') && !combat;
const rangeGain = o => { const m = V4.stage.me, a = o.at; if (!a || !m) return 1; const d = Math.hypot(a.x-m.x,a.y-m.y), r = o.range || 15; return Math.pow(Math.max(0,1-d/r),1.5); };
const panAt = o => { const S = V4.stage; if (!o.at || !S.me) return 0; const a = S.spot({ x:o.at.x,y:o.at.y,z:0,cm:100 }), b = S.spot(S.me); return Math.max(-.8,Math.min(.8,(a[0]-b[0])/350)); };
const stopSample = v => { if (v.stopped) return; v.stopped = true; smooth(v.gain,0,.025); try { v.source.stop(ctx.currentTime+.12); } catch (_) { /* 이미 끝남 */ } };
A.sample = async (key, o = {}) => {
  const channel = o.channel || 'effects';
  if (!sampleNames.has(key) || !ctx || ctx.state !== 'running' || !foreground() || settings.muted || !settings[channel] || !settings.master || rangeGain(o) <= 0 || sampleErrors.has(key)) return false;
  const at = ctx.currentTime, gate = o.group || key; if (at - (recent.get('sample:'+gate) ?? -100) < (o.cooldown ?? .5)) return false; recent.set('sample:'+gate,at);
  const scene = V4.stage.plan(), person = P_(), requested = performance.now();
  try {
    if (!samples.has(key)) { if (!loading.has(key)) loading.set(key,(async()=>{ const r = await fetch('art/audio/fx/'+key+'.ogg'); if (!r.ok) throw Error('sound'); const b = await ctx.decodeAudioData(await r.arrayBuffer()); samples.set(key,b); return b; })().finally(()=>loading.delete(key))); await loading.get(key); }
    if (!foreground() || person !== P_() || scene !== V4.stage.plan() || settings.muted || !settings[channel] || (o.group === 'foot' && performance.now()-requested > 450) || rangeGain(o) <= 0) return false;
    if (o.group === 'foot') for (const v of sounding) if (v.group === 'foot') stopSample(v);
    if (sounding.size >= 6 || channel === 'ambience' && [...sounding].filter(v=>v.channel==='ambience').length >= 3) return false;
    const source = ctx.createBufferSource(), gain = ctx.createGain(), pan = ctx.createStereoPanner(), v = { source,gain,pan,o,scene,person,channel,group:o.group,volume:o.volume ?? .5 };
    source.buffer = samples.get(key); source.playbackRate.value = o.group==='foot' ? .94+Math.random()*.12 : 1; gain.gain.value = v.volume*rangeGain(o); pan.pan.value = panAt(o); source.connect(gain).connect(pan).connect(channel==='ambience'?ambience:effects); sounding.add(v);
    source.onended = () => { sounding.delete(v); source.disconnect(); gain.disconnect(); pan.disconnect(); }; source.start(); return true;
  } catch (_) { sampleErrors.add(key); paint(); return false; }
};
function sampleScene() {
  for (const v of sounding) { if (!foreground() || v.person!==P_() || v.scene!==V4.stage.plan() || v.o.actor && (!V4.stage.folk.includes(v.o.at) || v.o.at.off || v.o.at.bye) || v.channel==='ambience' && V4.inside.open) stopSample(v); else if (!v.stopped) { smooth(v.gain,v.volume*rangeGain(v.o),.15); v.pan.pan.setTargetAtTime(panAt(v.o),ctx.currentTime,.15); } }
  const S=V4.stage,P=P_(); if (!foreground() || V4.inside.open || !S.me || !S.plan() || S.chart || settings.muted || !settings.master || !settings.ambience) return;
  const hour=V4.folk.hour, day=hour>=6&&hour<19, wet=/비|눈/.test(V4.weather.kind||''), now=ctx.currentTime;
  const cue=(key,options,gap) => { if (rangeGain(options)<=0 || (due.get(key)||0)>now) return; due.set(key,now+gap*(.8+Math.random()*.6)); A.sample(key,{channel:'ambience',...options}); };
  const animal = { 개:'dog',고양이:'cat',닭:'chicken',소:'cow',참새:'daybirds',새:'daybirds',산새:'daybirds' }, nearest = new Map();
  for (const m of S.folk) { const key=animal[m.fauna]; if (!key || m.off || m.bye || m.hid || m.a<.3 || !day && !['dog','cat'].includes(key) || wet && ['daybirds','chicken'].includes(key)) continue; const d=Math.hypot(m.x-S.me.x,m.y-S.me.y); if(d<18&&(!nearest.has(key)||d<nearest.get(key).d)) nearest.set(key,{m,d}); }
  for (const [key,{m}] of nearest) cue(key,{at:m,actor:true,range:22,volume:key==='cow'?.35:.28},key==='daybirds'?22:30);
  if (day) for (const shop of V4.town.shops||[]) if (shop.k==='철방'&&shop.open&&shop.m && Math.hypot(shop.m.x-S.me.x,shop.m.y-S.me.y)<16) { cue('smith',{at:shop.m,actor:true,range:20,volume:.5},20); break; }
  if (day) { const worker=S.folk.find(m=>!m.off&&!m.bye&&/목수|목공/.test((m.n||'')+' '+(m.role||'')+' '+(m.vend&&m.vend.job&&(m.vend.job.n||m.vend.job.k)||''))&&Math.hypot(m.x-S.me.x,m.y-S.me.y)<14); if(worker)cue('saw',{at:worker,actor:true,range:18,volume:.35},28); }
  let water=null,green=null; const plan=S.plan(); for(let i=-7;i<=7;i+=2)for(let j=-7;j<=7;j+=2){const x=Math.floor(S.me.x)+i,y=Math.floor(S.me.y)+j;if(x<0||y<0||x>=plan.n||y>=plan.n)continue;const c=plan.at(x,y);if(!c)continue;if(!water&&/강|개울|시내|물|연못/.test(c.t||''))water={x:x+.5,y:y+.5};if(!green&&/풀|숲|나무/.test(c.t||''))green={x:x+.5,y:y+.5};}
  if(water&&!/눈/.test(V4.weather.kind||''))cue('water',{at:water,range:15,volume:.3},12);
  if(!day&&!wet&&green){if(P.month>=4&&P.month<=10)cue('night',{at:green,range:18,volume:.22},20);}
  if((hour>=5&&hour<7||hour>=17&&hour<19)) { const temple=(plan.spots||[]).find(s=>/대웅|법당|종루|사찰/.test(s.n||'')); if(temple)cue('bell',{at:{x:temple.i+(temple.w||1)/2,y:temple.j+(temple.d||1)/2},range:45,volume:.3},90); }
}
let fxCount = 0;
A.effect = key => { if (!ctx || ctx.state !== 'running' || settings.muted || !settings.effects || document.hidden || typeof Game !== 'undefined' && Game.auto || fxCount >= 6) return false; const now = ctx.currentTime, last = recent.get(key) ?? -100, limit = key === 'ui' ? .08 : .18; if (now - last < limit || !FX[key]) return false; recent.set(key, now);
  const [duration, hz, volume] = FX[key], source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(); source.buffer = noise; filter.type = 'bandpass'; filter.frequency.value = hz; filter.Q.value = 1.4; gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(.0001, now + duration); source.connect(filter).connect(gain).connect(effects); fxCount++; source.onended = () => { fxCount--; source.disconnect(); filter.disconnect(); gain.disconnect(); }; source.start(); source.stop(now + duration); return true;
};
A.update = () => {
  if (!ctx || ctx.state !== 'running') return; gains();
  const selected = V4.music.select(musicState());
  change(settings.muted || !settings.music || !settings.master ? '' : selected);
  if (!playing()) { for (const v of sounding) stopSample(v); smooth(ambient.gain, 0); lastP = null; position = null; return; }
  const P = P_(), S = V4.stage, F = V4.flow, hour = V4.folk.hour, night = hour < 6 || hour >= 19, plan = S.plan && S.plan();

  const weather = V4.weather.kind || '맑음', rain = weather === '비', winter = weather === '눈'; ambient.filter.frequency.setTargetAtTime(rain ? 2400 : winter ? 250 : 500, ctx.currentTime, .6); smooth(ambient.gain, combat || F.paused || V4.inside.open ? 0 : rain ? .12 * (V4.weather.amt || 0) : winter ? .025 : night ? .035 : .045, .8);
  if (P !== lastP) { due.clear(); lastP = P; lastWealth = P.wealth; lastRealm = P.realm; lastAlive = P.alive; position = null; }
  if (P.wealth !== lastWealth) { A.effect('coin'); lastWealth = P.wealth; } if (P.realm !== lastRealm || P.alive !== lastAlive) { A.effect('change'); lastRealm = P.realm; lastAlive = P.alive; }
  sampleScene();
  const m = S.me, t = performance.now(), landed = m && position && position.leap && !m.leap;
  if (m && position && position.plan === plan && foreground() && F.free && !V4.inside.open && !m.leap && (landed || Math.hypot(m.x-position.x,m.y-position.y)>.03) && t-lastStep >= (m.ride?230:(m.run||1)>1.4?240:420)) {
    if (m.ride) A.effect('hoof'); else { const c=plan.at(Math.floor(m.x),Math.floor(m.y))||{}, ground=V4.foot.ground(m.x,m.y)[0], slope=Math.abs((m.z||0)-(position.z||0))>.15;
      const key=m.high?'wood':/눈|언바위/.test(ground)?'snow':/젖은/.test(ground)?'wet':/돌|층계|계단|포장/.test(c.t||'')?'stone':/바위|자갈|산길/.test(c.t||'')||slope?'gravel':/풀|초원|잔디/.test(c.t||'')?'grass':'dirt';
      A.sample('foot_'+key,{group:'foot',cooldown:.16,volume:landed?.7:(m.run||1)>1.4?.6:.43}); }
    lastStep=t;
  }
  position=m?{x:m.x,y:m.y,z:m.z,leap:!!m.leap,plan}:null;
};
A.inspect = () => ({ settings: { ...settings }, state: ctx ? ctx.state : 'locked', track: active && !active.retired ? active.key : '', voices: voices.size, effects: fxCount, sampledEffects:sounding.size, effectFiles:samples.size, failedEffects:sampleErrors.size, cached: [...cache.keys()], pending, failed, musicError, master: master && master.gain.value, music: music && music.gain.value });
A.retry = () => { sampleErrors.clear(); failed = ''; return A.unlock(); };
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { ++serial; pending = ''; for (const v of [...voices]) stopVoice(v); smooth(master, 0, .02); ctx.suspend().catch(() => {}); } else if (!settings.muted) A.unlock(); });
document.addEventListener('click', e => { const b = e.target.closest('button'); if (b) A.effect(b.closest('#v4chat,#decision') ? 'ui' : 'ui'); }, { passive: true });
const combat0 = typeof hooks !== 'undefined' && hooks.onCombat; if (combat0) hooks.onCombat = async function (...args) { combatSpec = args[0]; combat = true; A.effect('strike'); A.update(); try { return await combat0.apply(this, args); } finally { combat = false; combatSpec = null; A.update(); } };
A.open = () => {
  if (!dialog) {
    dialog = document.createElement('dialog'); dialog.id = 'v4audio'; dialog.setAttribute('aria-label', '소리 설정'); dialog.innerHTML = `<h2>소리 설정</h2><p>걷는 동안에는 고을과 밤의 분위기에 맞춰 배경음이 바뀐다. 빠르게 넘기는 동안 반복 효과음은 쉬며, 글을 읽거나 멈추면 작아진다.</p><label><input type="checkbox" data-audio-mute> 모든 소리 끄기</label>${[['master','전체 소리'],['music','배경음'],['effects','행동과 알림'],['ambience','주변과 날씨']].map(([k,t]) => `<label>${t}<input type="range" min="0" max="1" step=".05" data-audio-level="${k}" aria-label="${t}"><output></output></label>`).join('')}<p role="status" data-audio-status></p><button type="button" data-audio-retry>소리 켜기와 다시 불러오기</button><button type="button" data-audio-reset>처음 음량으로</button><button type="button" data-audio-close>돌아간다</button>`; document.body.append(dialog);
    dialog.addEventListener('input', e => { if (e.target.dataset.audioLevel) A.configure({ [e.target.dataset.audioLevel]: +e.target.value }); if (e.target.matches('[data-audio-mute]')) A.configure({ muted: e.target.checked }); });
    dialog.addEventListener('click', e => { if (e.target.closest('[data-audio-close]')) dialog.close(); if (e.target.closest('[data-audio-retry]')) A.retry(); if (e.target.closest('[data-audio-reset]')) A.configure(defaults); });
    dialog.addEventListener('close', () => { if (typeof Game !== 'undefined') Game.hold = restoreHold; V4.stage.paused = restoreStage; gains(); });
  }
  if (dialog.open) return; restoreHold = typeof Game !== 'undefined' && Game.hold; restoreStage = V4.stage.paused; if (typeof Game !== 'undefined') Game.hold = true; V4.stage.paused = true; paint(); dialog.showModal(); gains();
};
for (const host of [document.getElementById('introSet'), document.querySelector('#v4pause>div')]) if (host) { const button = document.createElement('button'); button.type = 'button'; button.textContent = '소리 설정'; button.onclick = () => A.open(); host.append(button); }
const pet0=V4.fauna.pat; V4.fauna.pat=function(m){ const key={개:'dog',고양이:'cat',닭:'chicken',소:'cow',참새:'daybirds',새:'daybirds'}[m.fauna]; if(key)A.sample(key,{at:m,actor:true,range:10,volume:.4,cooldown:5}); return pet0.apply(this,arguments); };
setInterval(A.update, 250);
})(typeof window !== 'undefined' ? window : globalThis);
