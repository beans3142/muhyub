// 싸움 소리. 파일 없이 그 자리에서 합성한다. 병기 갈래가 치는 소리를, 재질이 뒤에 남는 소리를 정한다(2026-12-28 사용자: 타격감 사운드).
// 같은 소리가 되풀이되지 않게 높낮이를 조금씩 흔든다. 화면의 「소리」 단추로 끄며, 끈 것은 이 브라우저에 남는다.
window.SFX = (() => {
  const KEY = 'muhyub-sfx'; let A = null, out = null, nz = null, on = true; try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* 저장을 못 읽으면 켠다 */ }
  const R = (a, b) => a + Math.random() * (b - a);
  function boot() {
    if (!on || A) { if (A && A.state === 'suspended') A.resume().catch(() => {}); return !!A && on; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    A = new C(); const cp = A.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; cp.attack.value = .002; cp.release.value = .16; out = A.createGain(); out.gain.value = .5; out.connect(cp); cp.connect(A.destination);
    nz = A.createBuffer(1, A.sampleRate * 1.5, A.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return true;
  }
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  // 바람·부서짐: 걸러 낸 잡음
  function noise(at, d, v, f0, f1, { q = 1, type = 'bandpass', a = .004 } = {}) { const t = A.currentTime + at, s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = nz; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + a + d); env(g, t, a, v, d); s.connect(f); f.connect(g); g.connect(out); s.start(t, R(0, .8)); s.stop(t + a + d + .05); }
  function tone(at, d, v, f0, f1, type = 'sine', a = .002) { const t = A.currentTime + at, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(25, f1), t + d); env(g, t, a, v, d); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + .05); }
  const metal = (at, v, f, d) => { const k = R(.95, 1.06); [1, 1.51, 2.36, 3.17, 4.43, 5.8].forEach((m, i) => tone(at, d / (1 + i * .5), v / (1 + i * .7), f * k * m, f * k * m * .995, 'sine')); noise(at, .03, v * 1.6, 5200, 3000, { type: 'highpass' }); };
  const thud = (at, v, f = 130) => { tone(at, .2, v, f * R(.92, 1.08), 38, 'sine'); noise(at, .07, v * .8, 900, 200, { type: 'lowpass' }); };
  const whoosh = (at, v, d, lo, hi) => { noise(at, d * .6, v, lo, hi, { q: 1.4, a: d * .4 }); };
  const FAM = {
    edge: (h, p) => { whoosh(0, .35, .16, 900, 5200); noise(h, .09, .5 + p * .5, 6500, 1400, { type: 'highpass' }); noise(h, .14, .35 + p * .4, 1600, 300, { q: 1.5 }); thud(h, .3 + p * .5, 110); },
    fist: (h, p) => { whoosh(0, .22, .1, 400, 1200); thud(h, .9 + p * .4, 150); noise(h, .05, .8, 2400, 500, { q: .8 }); },
    palm: (h, p) => { whoosh(0, .4, .2, 200, 900); thud(h, .95 + p * .4, 95); noise(h, .32, .4, 700, 120, { type: 'lowpass' }); },
    finger: (h, p) => { tone(0, .09, .22, 2600, 900, 'triangle'); noise(h, .04, .6, 5000, 2200, { q: 3 }); thud(h, .3 + p * .3, 190); },
    claw: (h, p) => { for (let i = 0; i < 4; i++) noise(h + i * .017, .07, .34 + p * .2, 4200 - i * 500, 1200, { q: 2.5 }); thud(h, .4 + p * .3, 140); },
    kick: (h, p) => { whoosh(0, .5, .2, 300, 1500); thud(h, 1 + p * .3, 120); noise(h, .06, .55, 1700, 400); },
    spear: (h, p) => { whoosh(0, .45, .12, 1200, 6000); noise(h, .06, .6, 3400, 900, { q: 2 }); thud(h, .5 + p * .4, 170); metal(h, .05, 1500, .25); },
    staff: (h, p) => { whoosh(0, .45, .2, 250, 1000); thud(h, 1 + p * .3, 105); tone(h, .1, .5, 420, 210, 'triangle'); },
    whip: (h) => { whoosh(0, .35, .2, 700, 3800); noise(h, .035, 1.1, 7000, 3000, { type: 'highpass', a: .001 }); noise(h + .012, .1, .4, 2500, 700); },
    dart: (h, p, n) => { for (let i = 0; i < Math.min(n || 1, 7); i++) { noise(i * .05, .06, .24, 6500, 2800, { q: 3 }); tone(h + i * .05, .05, .3, 900 * R(.9, 1.1), 260, 'triangle'); } },
    poison: () => { noise(0, .5, .35, 1200, 260, { q: 1.2, a: .06 }); for (let i = 0; i < 8; i++) { const f = R(260, 640); tone(R(0, .55), .06, .16, f, f * 1.9, 'sine'); } },
    sound: () => { [220, 331, 442, 660].forEach((f, i) => tone(i * .03, .9, .22, f, f * .985, 'sine', .01)); noise(0, .4, .2, 600, 2400, { q: 4, a: .1 }); },
  };
  const MAT = {
    iron: h => metal(h, .12, 1250, .5), gold: h => metal(h, .12, 760, .9), frost: h => { for (let i = 0; i < 7; i++) tone(h + R(0, .22), .16, .07, R(2800, 6200), 2600, 'sine'); noise(h, .1, .2, 8000, 4500, { type: 'highpass' }); }, moon: h => [1320, 1980, 2640].forEach((f, i) => tone(h + i * .04, .6, .06, f, f)),
    fire: h => { noise(h, .5, .45, 420, 1300, { q: .7, a: .05 }); for (let i = 0; i < 6; i++) noise(h + R(.05, .4), .015, .3, 3500, 2000); }, bolt: h => { for (let i = 0; i < 5; i++) noise(h + i * .03, .025, .7, R(2500, 7500), 900, { q: 2, a: .001 }); tone(h, .22, .16, 95, 60, 'sawtooth'); thud(h + .02, .6, 70); },
    venom: h => FAM.poison(h), blood: h => noise(h + .03, .2, .4, 900, 180, { q: 1.6 }), demon: h => { tone(h, .7, .35, 62, 41, 'sawtooth', .04); noise(h, .5, .2, 300, 120, { type: 'lowpass', a: .08 }); }, shade: h => tone(h, .6, .24, 82, 52, 'triangle', .05), ghost: h => { tone(h, .6, .09, 540, 380, 'sine', .1); tone(h, .6, .08, 556, 372, 'sine', .1); },
    wind: h => whoosh(h, .4, .4, 500, 2200), water: h => { noise(h, .35, .4, 500, 1600, { q: .8, a: .05 }); for (let i = 0; i < 4; i++) tone(h + R(0, .25), .05, .1, R(500, 900), 1300); }, earth: h => { thud(h, .9, 62); noise(h, .35, .4, 300, 80, { type: 'lowpass' }); }, plum: h => [1047, 1319, 1568, 2093].forEach((f, i) => tone(h + i * .05, .5, .06, f, f)), taiji: h => { tone(h, .9, .2, 196, 196, 'sine', .08); tone(h, .9, .14, 294, 294, 'sine', .08); },
  }; MAT.sun = MAT.fire; MAT.red = MAT.fire; MAT.cloud = MAT.wind; MAT.black = MAT.shade;
  const go = f => { try { if (boot()) f(); } catch (e) { /* 소리가 안 나도 싸움은 이어진다 */ } };
  // q: VFX.paint가 돌려준 값
  const strike = q => go(() => { const sp = window.BOUT_SPEED || 1, h = (q.hit || 0) / 1000 / sp; if (q.spar && !q.power) { whoosh(0, .3, .18, 700, 2600); return; } (FAM[q.fam] || FAM.edge)(h, q.power || 0, q.shape === 'multi' ? 7 : 3); if (MAT[q.mat]) MAT[q.mat](h); if (q.r >= 5) { tone(h, .55, .5, 74, 34, 'sine'); noise(h, .5, .25, 260, 70, { type: 'lowpass' }); } });
  const guard = o => go(() => { if (o.bare) { thud(0, .7, 170); noise(0, .06, .5, 1500, 500); } else if (o.how === 'parry') { metal(0, .13, 1750, .45); noise(0, .16, .22, 5000, 2600, { q: 2 }); } else { metal(0, .24, 980, .8); thud(0, .5, 130); } });
  const emit = id => go(() => { tone(0, .3, .16, 180, 620, 'sawtooth', .12); whoosh(0, .5, .4, 300, 3600); if (id === 'gang' || id === 'mind') { tone(.18, .8, .8, 90, 30, 'sine'); noise(.18, .6, .5, 500, 70, { type: 'lowpass' }); } });
  const clash = () => go(() => { tone(0, .8, .5, 58, 74, 'sawtooth', .1); noise(0, .7, .3, 250, 900, { q: 1, a: .15 }); }), snap = () => go(() => { metal(0, .32, 1900, .7); noise(0, .12, .9, 6000, 1500, { type: 'highpass', a: .001 }); thud(.02, .6, 150); });
  const b = document.createElement('button'), draw = () => { b.textContent = on ? '소리' : '소리 끔'; b.setAttribute('aria-pressed', String(on)); b.title = '누르면 싸움 소리를 켜고 끈다'; };
  b.type = 'button'; b.className = 'sfx'; b.onclick = e => { e.stopPropagation(); on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (x) { /* 저장이 막혀도 이번 판에는 듣는다 */ } if (!on && A) A.suspend(); else boot(); draw(); }; draw();
  addEventListener('pointerdown', boot, true); addEventListener('keydown', boot, true);
  return { strike, guard, emit, clash, snap, button: b, get on() { return on; } };
})();
