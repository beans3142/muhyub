// 싸움의 기본 연출(docs/design/combat/strike-fx.md): 베기, 찌르기, 막기, 튕겨냄, 주고받기, 주먹과 장, 호신강기.
// 한 동작에 굵은 획 하나. 화면의 점마다 가장자리까지의 거리를 셈해(셰이더) 네 톤으로 끊고, 사라질 때는 흐려지지 않고 결을 따라 뜯긴다.
// 셰이더를 못 쓰는 화면에서는 ok()가 거짓이고 strike.js의 붓질이 대신한다.
window.BLADE = (() => {
  const spd = () => window.BOUT_SPEED || 1, R = (a, b) => a + Math.random() * (b - a), cl = v => Math.max(0, Math.min(1, v)), out = (x, k = 3) => 1 - Math.pow(1 - cl(x), k);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, PI = Math.PI;
  const raf = f => document.hidden ? setTimeout(() => f(performance.now()), 30) : requestAnimationFrame(f);
  const VS = 'attribute vec2 v;uniform vec4 box;uniform vec2 res;varying vec2 p;void main(){p=mix(box.xy,box.zw,v);gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.);}';
  const FS = `precision highp float;varying vec2 p;uniform int kind;uniform vec4 A,B,C;uniform vec3 c0,c1,c2,c3;uniform float seed,ero,al;
const float PI=3.14159265;vec4 o;
float hs(vec2 q){q=fract(q*vec2(.1031,.1130)+seed*.013);q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.x*7.13+q.y*3.7);}
float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fb(vec2 q){return .53*vn(q)+.29*vn(q*2.03+17.3)+.18*vn(q*4.1+9.1);}
float hd(float d){return clamp(d+.5,0.,1.);}
void lay(float m,vec3 c){o=mix(o,vec4(c,1.),clamp(m,0.,1.));}
void add(float m,vec3 c){o.rgb+=c*max(m,0.);}
void main(){o=vec4(0.);
if(kind==0){ // 베기: 매끈한 초승달. u는 칼이 지나온 길, v는 앞날에서 안쪽으로 잰 깊이
  vec2 d=p-A.xy;float c=cos(A.z),s=sin(A.z);vec2 q=vec2(d.x*c+d.y*s,(-d.x*s+d.y*c)*C.x+A.w);float r=length(q),u=atan(q.x,q.y)/B.x+.5,v=A.w-r,uu=clamp(u,0.,1.);
  float w=B.y*pow(max(sin(PI*pow(uu,.72)),0.),1.15),n=fb(vec2(u*6.+seed,v/10.)),n2=fb(vec2(u*2.4+seed,v/24.+5.)),q1=v/max(w,1.);
  float inn=w*(.80+.84*(n-.5)*(.3+ero*1.4)),arc=A.w*B.x,m0=min(v+w*.10,inn-v),tl=min((u-B.z)*arc+(n2-.5)*150.*step(.01,B.z),(B.w-u)*arc),e=(n*.6+n2*.4)-(-.05+ero*(.5+.5*clamp(q1,0.,1.)));
  float k=min(m0,tl);if(ero>0.)k=min(k,e*70.);if(u<0.||u>1.)k=-99.;float m=hd(k);
  add(exp(min(k,0.)/11.)*.42*(1.-ero)*step(-90.,k)*(1.-m)*C.y,c2);lay(hd(k+3.5)*.6,c3);lay(m,c2);lay(m*hd((.54-q1+(n-.5)*.35)*w),c1);lay(m*hd((.19-q1+(n2-.5)*.08)*w)*(1.-smoothstep(.45,.8,ero)),c0);
  lay(m*hd((.02-abs(n-.52))*60.)*step(.3,q1)*.5,c3);
}else if(kind==1){ // 찌르기: 길게 뻗는 바늘. 끝이 가장 밝고 뒤는 결로 갈라진다
  vec2 ab=A.zw-A.xy;float L=length(ab);vec2 t=ab/L,d=p-A.xy;float s=dot(d,t)/L,y=dot(d,vec2(-t.y,t.x));float w=mix(B.x,B.y,clamp(s,0.,1.)),hh=(B.w-s)*L;
  w*=pow(clamp(hh/(L*.42),0.,1.),.8);float n=fb(vec2(s*5.+seed,y/max(w,2.)*2.6+seed)),k=min(w-abs(y),min(hh,(s-B.z)*L+(n-.5)*L*.35));k=min(k,(n-(-.05+ero*1.15)-abs(y)/max(w,1.)*.12)*60.+ (ero>0.?0.:99.));
  float m=hd(k),q=abs(y)/max(w,1.),near=smoothstep(-.02,.30,s);
  add(exp(min(k,0.)/10.)*.4*(1.-ero)*(1.-m)*C.y*near*step(0.,hh),c2);lay(hd(k+3.)*.55*near,c3);lay(m*near,c2);lay(m*near*hd((.66-q+(n-.5)*.5)*w),c1);lay(m*near*hd((.30-q)*w)*smoothstep(.25,.6,s)*(1.-smoothstep(.4,.8,ero)),c0);
}else if(kind==2){ // 쇠와 쇠가 닿은 빛: 긴 줄기와 짧은 줄기
  vec2 d=p-A.xy;float c=cos(A.w),s=sin(A.w);vec2 q=vec2(d.x*c+d.y*s,-d.x*s+d.y*c);float L=A.z,r=length(d);
  float a=B.x*pow(max(1.-abs(q.x)/L,0.),2.2)-abs(q.y),b=B.x*.8*pow(max(1.-abs(q.y)/(L*B.y),0.),2.2)-abs(q.x),m=max(hd(a),hd(b));
  add((exp(-r/(L*.13))*.9+exp(-r/(L*.34))*.28)*al,c1);lay(m,c1);lay(max(hd(a-B.x*.25),hd(b-B.x*.2)),c0);
}else if(kind==3){ // 터짐: 길이가 제각각인 가시. 가운데부터 빈다
  vec2 d=p-A.xy;float r=length(d),ph=atan(d.y,d.x)/(2.*PI)+.5,h=0.;
  for(int j=0;j<2;j++){float N=j==0?17.:31.,f=j==0?1.:.62,x=ph*N,i=floor(x);for(int g=-1;g<2;g++){float id=mod(i+float(g),N),z=hs(vec2(id,float(j)*7.+3.));float dd=abs(x-(i+float(g)+.5+(hs(vec2(id,31.))-.5)*.6));h=max(h,f*(.25+.75*pow(z,1.4))*pow(clamp(1.-dd/1.1,0.,1.),1.4));}}
  float n=fb(d/26.+seed),R=A.z*(.42+.72*h),k=min(R-r,r-A.w*(.8+.6*(n-.5)));if(ero>0.)k=min(k,(n-ero*1.02+.04)*70.);float m=hd(k),q=(r-A.w)/max(R-A.w,1.);
  add(exp(min(k,0.)/14.)*.4*(1.-ero)*(1.-m),c2);lay(hd(k+4.)*.55,c3);lay(m,c2);lay(m*hd((.62-q+(n-.5)*.5)*50.),c1);lay(m*hd((.28-q+(n-.5)*.3)*50.)*(1.-smoothstep(.3,.7,ero)),c0);
}else if(kind==4){ // 밀려나는 공기: 한쪽이 짙은 고리
  vec2 d=p-A.xy;float c=cos(B.y),s=sin(B.y);vec2 q=vec2((d.x*c+d.y*s)/B.x,-d.x*s+d.y*c);float r=length(q),n=fb(vec2(atan(q.y,q.x)*2.+seed,2.)),w=A.w*(.35+1.1*n);
  add(exp(-pow((r-A.z)/w,2.))*al*(.35+.65*smoothstep(-.6,1.,q.x/max(r,1.))),c1);
}else if(kind==5){ // 불꽃, 핏방울: 뾰족한 조각 하나
  vec2 d=p-A.xy;float c=cos(A.z),s=sin(A.z),x=d.x*c+d.y*s,y=-d.x*s+d.y*c,L=A.w,t=x>0.?1.-x/(L*.3):1.+x/(L*.7);float m=hd(B.x*max(t,0.)-abs(y));
  if(C.x>.5)add(exp(-length(vec2(x*.35,y))/(B.x*2.6))*.35*al,c1);o=mix(o,vec4(C.x>.5&&t>.45?c0:c1,1.),m*al);
}else if(kind==6){ // 호신강기: 몸을 감싼 기운의 막. 닿은 자리에서 물결이 번지고, 깨지면 그 자리부터 금이 간다
  vec2 q=(p-A.xy)/A.zw;float l=length(q),n=fb(vec2(q.x*2.2,q.y*2.6-B.z*1.4)+seed),n2=fb(q*5.+vec2(B.z*.8,-B.z*2.)),z=sqrt(max(1.-l*l,0.)),in1=smoothstep(1.,.985,l),D=distance(p,B.xy)/A.z,t=B.z;
  float rim=pow(clamp(l,0.,1.),7.),vein=smoothstep(.06,.0,abs(n-.5))*(.25+.75*rim),rp=0.;for(int i=0;i<3;i++){float g=t*2.6-float(i)*.28;rp+=exp(-pow((D-g)/.045,2.))*exp(-g*1.1)*step(0.,g);}
  float hot=.6*exp(-D*6.)*exp(-t*5.),body=.03+.05*n2+rim*.62+vein*.16+rp*.7+hot*.9,open=1.;
  if(C.x>0.){vec2 g=p/(A.z*.17)+seed,i=floor(g);float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y),e=j+vec2(hs(j),hs(j+41.))-g;float k=dot(e,e);if(k<a){b=a;a=k;id=hs(j+7.);}else if(k<b)b=k;}
    float cr=smoothstep(.07,.0,sqrt(b)-sqrt(a))*smoothstep(C.x*3.2,C.x*3.2-.5,D);body+=cr*1.5;open=hd((D-C.y*3.4+(id-.5)*.7)*40.);}
  body*=in1*al*open;vec3 c=mix(c2,c1,clamp(rim*.7+rp+hot,0.,1.));c=mix(c,c0,clamp(hot*1.2+rp*.5+rim*rim*.35,0.,1.));o=vec4(c*body,body*.35);
}
gl_FragColor=kind==4?vec4(o.rgb,0.):o*(kind==0||kind==1||kind==3?al:1.);}`;
  let cv = null, gl = null, U = {}, bad = false, acts = [], marks = [], on = false, last = 0;
  function init() {
    if (gl || bad) return !bad;
    cv = document.createElement('canvas'); gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false }); if (!gl) { bad = true; return false; }
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn('연출 셰이더', gl.getShaderInfoLog(x)); bad = true; } return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (bad || !gl.getProgramParameter(pr, gl.LINK_STATUS)) { bad = true; return false; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'v'); const at = gl.getAttribLocation(pr, 'v'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const n of ['box', 'res', 'kind', 'A', 'B', 'C', 'c0', 'c1', 'c2', 'c3', 'seed', 'ero', 'al']) U[n] = gl.getUniformLocation(pr, n);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); bad = true; acts = []; marks = []; cv.remove(); document.body.classList.remove('signs'); });
    cv.id = 'blade'; cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:14;display:none'; document.body.appendChild(cv); return true;
  }
  const ok = () => init();
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  // 네 톤: 흰 심, 밝은 빛, 제 빛깔, 어두운 테
  const PAL = { steel: ['#ffffff', '#c6d9ee', '#6d8cb8', '#131a2b'], foe: ['#fffaf2', '#ecd2bd', '#a86f5c', '#24100e'], spar: ['#ffffff', '#e6dcc4', '#a3916b', '#241d12'], fist: ['#fffdf0', '#ffdf94', '#d98436', '#38160c'], spark: ['#fffbe8', '#ffc861', '#f0701c', '#4a1a08'], blood: ['#d4212c', '#a80f1b', '#6e0a12', '#2a0508'],
    plum: ['#fffafb', '#f7bccb', '#cf4f72', '#35101d'], frost: ['#ffffff', '#c4eefb', '#4fa3cc', '#0d2436'], fire: ['#fffbe0', '#ffc44d', '#ec5b16', '#420f08'], bolt: ['#ffffff', '#cfcbff', '#6c62e0', '#17123a'], venom: ['#f3ffc0', '#a9dc3c', '#3f8a2c', '#0f2414'], 마공: ['#ffe9e4', '#f0564a', '#9c0f1c', '#22040a'], 정종: ['#fffef2', '#ffe08a', '#c8922c', '#33200a'], 사공: ['#fbffe6', '#c3d873', '#6b8038', '#1b210c'], 청: ['#ffffff', '#b5e6f5', '#4d9dbd', '#0d2431'] };
  for (const k in PAL) PAL[k] = PAL[k].map(rgb); PAL.blood[0] = PAL.blood[1];
  function q(kind, box, A, B, C, pal, { seed = 1, ero = 0, al = 1 } = {}) {
    const W = cv.width, H = cv.height; if (box[2] < 0 || box[3] < 0 || box[0] > W || box[1] > H) return;
    gl.uniform1i(U.kind, kind); gl.uniform4f(U.box, Math.max(0, box[0]), Math.max(0, box[1]), Math.min(W, box[2]), Math.min(H, box[3])); gl.uniform4f(U.A, ...A); gl.uniform4f(U.B, ...B); gl.uniform4f(U.C, ...C);
    for (let i = 0; i < 4; i++) gl.uniform3f(U['c' + i], ...pal[i]); gl.uniform1f(U.seed, seed); gl.uniform1f(U.ero, ero); gl.uniform1f(U.al, al); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const D = {
    arc(x, y, ang, rad, span, w, h0, h1, f, pal, o = {}) { const L = rad * Math.sin(Math.min(PI / 2, span / 2)) + 30, s = rad * (1 - Math.cos(Math.min(PI, span / 2))) + w + 30, c = Math.abs(Math.cos(ang)), n = Math.abs(Math.sin(ang)), bx = L * c + s * n, by = L * n + s * c; q(0, [x - bx, y - by, x + bx, y + by], [x, y, ang, rad], [span, w, h0, h1], [f, o.glow == null ? 1 : o.glow, 0, 0], pal, o); },
    needle(x0, y0, x1, y1, w0, w1, h0, h1, pal, o = {}) { const m = Math.max(w0, w1) + 30; q(1, [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m], [x0, y0, x1, y1], [w0, w1, h0, h1], [0, o.glow == null ? 1 : o.glow, 0, 0], pal, o); },
    star(x, y, L, ang, w, k, pal, al = 1) { q(2, [x - L * 1.2, y - L * 1.2, x + L * 1.2, y + L * 1.2], [x, y, L, ang], [w, k, 0, 0], [0, 0, 0, 0], pal, { al }); },
    burst(x, y, r, hole, pal, o) { const m = r * 1.2 + 20; q(3, [x - m, y - m, x + m, y + m], [x, y, r, hole], [0, 0, 0, 0], [0, 0, 0, 0], pal, o); },
    ring(x, y, r, w, sx, ang, pal, al, seed) { const m = (r + w * 3) * Math.max(1, sx); q(4, [x - m, y - m, x + m, y + m], [x, y, r, w], [sx, ang, 0, 0], [0, 0, 0, 0], pal, { al, seed }); },
    bit(x, y, ang, len, w, pal, al, lit) { const m = len + w * 5; q(5, [x - m, y - m, x + m, y + m], [x, y, ang, len], [w, 0, 0, 0], [lit ? 1 : 0, 0, 0, 0], pal, { al }); },
    shell(x, y, rx, ry, hx, hy, t, crack, open, pal, al, seed) { q(6, [x - rx, y - ry, x + rx, y + ry], [x, y, rx, ry], [hx, hy, t, 0], [crack, open, 0, 0], pal, { al, seed }); },
  };
  function loop(now) {
    const dt = Math.min(50, now - last) * spd(); last = now; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.res, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    acts = acts.filter(a => { a.t += dt; const t = a.t - a.wait; if (t > a.ms) return false; if (t >= 0) a.draw(t, dt); return true; });
    let move = false;
    for (const m of marks) { m.t += dt; const g = calm ? 1 : out((m.t - m.wait) / 320, 2), k = 1 - Math.pow(.985, dt), to = m.hot ? 1 : marks.some(x => x.hot) ? -.55 : 0; m.h += (to - m.h) * k; if (Math.abs(to - m.h) < .02) m.h = to; if (g < 1 || m.h !== to) move = true; if (m.t > m.wait) m.draw(Math.max(.02, g), m.h); }
    cv.style.zIndex = document.getElementById('words') ? (acts.length ? 10 : 8) : 14; // 1:1 화면에서는 획이 아래 글판을 덮지 않는다
    if ((acts.length || move) && !bad) raf(loop); else { on = false; if (!marks.length) cv.style.display = 'none'; }
  }
  function wake() { if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; } if (!on) { on = true; cv.style.display = ''; last = performance.now(); raf(loop); } }
  function act(ms, wait, draw) {
    if (!init()) return; acts.push({ ms, wait, t: 0, draw }); wake();
  }

  // ---------- 기본 동작 ----------
  // 한 획의 때: 60ms에 뻗고, hold 동안 멎고, 남은 동안 뜯긴다
  const beat = (t, hold, off) => { const h = out(t / 62, 2), e = cl((t - 62 - hold) / off); return [h, e * e * (3 - 2 * e) * .98]; };
  function cut(x, y, ang, len, w, { pal = PAL.steel, wait = 0, hold = 90, off = 330, f = 1, span = 1.35, stop = 1.02, glow = 1 } = {}) {
    const seed = R(1, 90), rad = len / (2 * Math.sin(span / 2));
    act(62 + hold + off, wait, t => { const [h, e] = beat(t, hold, off); D.arc(x, y, ang, rad, span, w * (1 - .6 * Math.pow(e, .8)), e ? e * .6 * Math.min(1, stop) : 0, h * stop, f, pal, { seed, ero: e, glow }); });
  }
  function stab(x0, y0, x1, y1, w0, w1, { pal = PAL.steel, wait = 0, hold = 80, off = 260, stop = 1, glow = 1 } = {}) {
    const seed = R(1, 90); act(62 + hold + off, wait, t => { const [h, e] = beat(t, hold, off); D.needle(x0, y0, x1, y1, w0 * (1 - .5 * e), w1 * (1 - .5 * e), e ? e * .75 : 0, h * stop, pal, { seed, ero: e, glow }); });
  }
  const star = (x, y, L, ang, w, { pal = PAL.spark, wait = 0, ms = 190, k = .45 } = {}) => act(ms, wait, t => { const p = t / ms, g = p < .18 ? p / .18 : 1 - Math.pow((p - .18) / .82, .7); D.star(x, y, L * (.35 + .65 * g), ang, w * g, k, pal, g); });
  const ring = (x, y, r, { pal = PAL.spar, wait = 0, ms = 300, sx = .5, ang = 0, w = .06, al = .55 } = {}) => { const s = R(1, 50); act(ms, wait, t => { const p = t / ms; D.ring(x, y, r * (.2 + .8 * out(p)), r * w * (1 + p), sx, ang, pal, al * (1 - p), s); }); };
  // 조각마다 제 길을 간다. 처음에는 길쭉하고 갈수록 점이 된다
  function bits(x, y, dir, n, v, { pal = PAL.spark, wait = 0, spread = .6, g = .0016, life = [180, 460], w = 2, lit = true } = {}) {
    const L = Array.from({ length: n }, () => { const a = dir + R(-spread, spread) * R(.3, 1), s = v * (.3 + .9 * Math.pow(Math.random(), 1.4)); return { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, L: R(...life), w: w * R(.5, 1.25) }; });
    act(life[1], wait, (t, dt) => { for (const b of L) { if (t > b.L) continue; b.x += b.vx * dt; b.y += b.vy * dt; const k = Math.pow(.9965, dt); b.vx *= k; b.vy = b.vy * k + g * dt; const u = 1 - t / b.L; D.bit(b.x, b.y, Math.atan2(b.vy, b.vx), Math.max(b.w * 2, Math.hypot(b.vx, b.vy) * 34 * (.3 + u)), b.w * (.4 + .6 * u), pal, Math.min(1, u * 3), lit); } });
  }
  // 베인 자리: 획이 지나간 뒤 가는 금 하나가 남았다 닫힌다
  const mark = (x, y, ang, len, w, pal, wait) => act(620, wait, t => { const p = t / 620, c = Math.cos(ang) * len / 2, s = Math.sin(ang) * len / 2; D.needle(x - c, y - s, x + c, y + s, w * (1 - p), w * (1 - p), p > .5 ? (p - .5) * 1.2 : 0, 1, pal, { seed: 7, ero: cl((p - .35) / .65) * .95, glow: 0 }); });

  const EL = e => PAL[e === 'blood' ? '마공' : e]; // 피는 튀는 방울에만 쓰고, 핏빛 초식은 심이 밝은 붉은빛으로 그린다
  const palOf = o => o.spar && !o.elem && !(o.lv >= 4) ? PAL.spar : EL(o.elem) || (o.lv >= 4 && PAL[o.way]) || (o.lv >= 5 ? PAL.청 : o.mine === false ? PAL.foe : PAL.steel);
  // 획의 길: 어느 쪽에서 어느 쪽으로 가는가. 초식의 꼴마다 하나다
  const WAY = { swift: [-.62, 1.0, .9, 1.2], crush: [.98, 1.15, 1.5, 1.0], fall: [PI / 2 - .12, 1.25, 1.1, .95], sweep: [.06, 1.35, 1.1, 1.75], flow: [-.28, 1.2, 1.15, 2.1], twist: [2.5, .8, .9, 2.7], wave: [.2, 1.1, .8, 2.3] };
  // 맞은 수. o: strike.js read()의 값 + { x, y, S, dir, spar, mine, lv, way, miss }
  function hit(o) {
    const { x, y, S, shape } = o, mine = o.mine !== false, f = Math.cos(o.dir || 0) < 0 ? -1 : 1, P = palOf(o), pw = o.power || 0, big = o.lv >= 5 ? 1.35 : o.lv >= 4 ? 1.15 : 1, L = S * (.52 + .34 * pw) * big, hold = o.miss ? 10 : 60 + 90 * pw, bl = !o.spar && !o.miss;
    const thin = { sword: .8, blade: 1.35, spear: .8, staff: 1.25, far: .5 }[o.w] || 1, W = S * .072 * thin * (.75 + .5 * pw) * big, gore = (a, t, n = 1) => { if (bl) { bits(x, y, a, Math.round((9 + 18 * pw) * n), S * .0016, { pal: PAL.blood, spread: .5, wait: t, w: S * .0045, g: .0022, life: [260, 620], lit: false }); } };
    if (o.w === 'fist' || o.w === 'palm') {
      const palm = o.w === 'palm', n = shape === 'multi' ? 3 : 1, Q = o.elem || o.lv >= 4 ? P : PAL.fist;
      for (let i = 0; i < n; i++) {
        const X = x + (n > 1 ? (i - 1) * S * .075 : 0), Y = y + (n > 1 ? [.05, -.09, 0][i] * S : 0), w0 = i * 120, r = S * (palm ? .19 : .15) * (.75 + .6 * pw) * big * (n > 1 && i < 2 ? .7 : 1), seed = R(1, 90);
        if (o.miss) { stab(X - Math.cos(o.dir) * S * .3, Y - Math.sin(o.dir) * S * .3, X + Math.cos(o.dir) * S * .2, Y + Math.sin(o.dir) * S * .2, S * .03, S * .02, { pal: PAL.spar, hold: 0, off: 200, wait: w0 }); continue; }
        if (!palm) act(60, w0, t => D.star(X, Y, r * .9, .4, r * .3, 1, Q, 1)); // 하얀 점 하나가 먼저다
        act(palm ? 400 : 430, w0 + (palm ? 0 : 34), t => { const e = cl((t - 70 - hold * .7) / 260); if (palm) { D.ring(X, Y, r * (.5 + .8 * out(t / 260)), r * .17, .62, o.dir, Q, .9 * (1 - t / 400), seed); D.ring(X, Y, r * (.2 + .7 * out(t / 260)), r * .3, .62, o.dir, Q, .6 * (1 - t / 400), seed + 5); } else D.burst(X, Y, r * (.55 + .45 * out(t / 60, 2) + .25 * e), r * (.1 * cl(t / 80) + .75 * e), Q, { seed, ero: e * .95 }); });
        ring(X + Math.cos(o.dir) * S * .05, Y + Math.sin(o.dir) * S * .05, r * (palm ? 2.3 : 1.7), { pal: Q, wait: w0 + 40, ang: o.dir, sx: .55, al: palm ? .7 : .45, ms: palm ? 420 : 300 });
        if (palm) bits(X + Math.cos(o.dir) * S * .1, Y, o.dir, 10, S * .0024, { pal: Q, spread: .35, wait: w0 + 40, w: S * .003, g: 0, life: [140, 300] });
        else bits(X, Y, o.dir, 9 + Math.round(8 * pw), S * .0022, { pal: Q, spread: 1.5, wait: w0 + 40, w: S * .0035 });
      }
      return;
    }
    const pierce = shape === 'pierce' || o.w === 'far' || (o.w === 'spear' && shape !== 'sweep' && shape !== 'fall');
    if (pierce) { // 찌르기: 내 것은 아래에서 급소로 좁아들고, 저쪽 것은 저 몸에서 내 눈앞으로 커진다
      const n = o.w === 'far' ? (shape === 'multi' || shape === 'net' ? 5 : 1) : shape === 'multi' ? 3 : 1, over = o.miss ? 1.18 : 1.06;
      for (let i = 0; i < n; i++) {
        const ox = (n > 1 ? (i - (n - 1) / 2) * .07 : 0) * S, oy = n > 1 ? R(-.1, .1) * S : 0, X = x + ox, Y = y + oy, sx = o.side ? X - f * S * .62 : mine ? X - f * S * .52 : X - f * S * .06, sy = o.side ? Y - S * .06 : mine ? Y + S * .72 : Y - S * .38, ex = sx + (X - sx) * over + (o.miss ? f * S * .12 : 0), ey = sy + (Y - sy) * over, wt = i * 90, a = Math.atan2(ey - sy, ex - sx);
        stab(sx, sy, ex, ey, W * (o.side ? .3 : mine ? .62 : .1), W * (o.side ? .34 : mine ? .26 : .8), { pal: P, wait: wt, hold: hold * .7 });
        if (o.miss) continue;
        star(ex, ey, S * (.16 + .1 * pw) * big, a, S * .010, { pal: [P[0], P[1], P[2], P[3]], wait: wt + 45, ms: 170, k: .5 }); ring(ex, ey, S * (.13 + .1 * pw), { pal: P, wait: wt + 55, ang: a, sx: .42 }); gore(a, wt + 70, 1 / Math.sqrt(n));
      }
      return;
    }
    // 베기: 잔칼질도 많아야 셋이고 마지막이 가장 크다
    const go = (kw, t, k, dx = 0, dy = 0) => { const [a0, len, wd, span] = WAY[kw] || WAY.swift, a = f > 0 ? a0 : PI - a0, X = x + dx * S * f, Y = y + dy * S, last = k >= 1; cut(X, Y, a, L * len * k, W * wd * k, { pal: P, wait: t, span, f: -f, hold: last ? hold : 25, off: last ? 340 : 220 });
      if (!o.miss) { if (last) { star(X, Y, S * (.1 + .1 * pw) * big, a, S * .007, { pal: P, wait: t + 40, ms: 150 }); if (o.w !== 'staff') mark(X, Y, a, L * .5, S * .006, bl ? PAL.blood : P, t + 110); else ring(X, Y, S * .2, { pal: P, wait: t + 40, sx: .8 }); } gore(a, t + 60, last ? 1 : .4); } };
    if (shape === 'multi') { go('swift', 0, .62, -.05, -.10); go('crush', 135, .62, .05, .06); go('sweep', 285, 1); }
    else if (shape === 'net') { go('swift', 0, .95); go('crush', 150, 1); }
    else go(shape, 0, 1);
    if (shape === 'crush' && !o.miss) ring(x, y + S * .12, S * .3, { pal: P, wait: 60, sx: 1.6, ang: 0, al: .3 });
  }

  // 닿은 자리의 쇳빛. bare면 쇠가 아니라 먼지와 공기다
  function spark(x, y, S, ang, k, { wait = 0, bare, back = -PI / 2, spread = 1.1 } = {}) {
    if (bare) { ring(x, y, S * .16 * k, { pal: PAL.fist, wait, sx: .8, ang: back }); star(x, y, S * .1 * k, ang, S * .008, { pal: PAL.fist, wait, ms: 150 }); bits(x, y, back, Math.round(8 * k), S * .0016, { pal: PAL.spar, spread, wait, w: S * .003 }); return; }
    star(x, y, S * .24 * k, ang, S * .012 * k, { wait, ms: 180, k: .4 }); bits(x, y, back, Math.round(20 * k), S * .0030 * Math.sqrt(k), { spread, wait: wait + 12, w: S * .0026, life: [160, 430] });
  }
  // 막은 수. how: block 부딪혀 멈춘다, parry 길이 꺾여 나간다, trade 몇 번을 주고받다 맞물린다. 치는 쪽의 획은 닿은 데서 끊긴다
  function guard(o) {
    const { x, y, S, bare } = o, mine = o.mine !== false, f = Math.cos(o.dir || 0) < 0 ? -1 : 1, big = o.lv >= 5 ? 1.25 : 1, P = o.lv >= 4 && PAL[o.way] || (mine ? PAL.steel : PAL.foe), G = o.gway && o.glv >= 4 && PAL[o.gway] || (mine ? PAL.foe : PAL.steel), W = S * .05 * big;
    // 오는 획이 닿는 데서 멈추고, 받는 획이 엇갈려 선다
    const meet = (X, Y, a, t, k, last) => {
      if (!bare) { cut(X, Y, a, S * .62 * k, W * k * 1.25, { pal: P, wait: t, span: 1.3, stop: .52, hold: last ? 130 : 20, off: last ? 240 : 130, f: -f }); cut(X, Y, a + PI * .5 + .35, S * .40 * k, W * k * .7, { pal: G, wait: t + 8, span: .55, hold: last ? 140 : 25, off: last ? 220 : 120, f }); }
      else stab(X - Math.cos(a) * S * .34 * k, Y - Math.sin(a) * S * .34 * k, X, Y, W * .5 * k, W * .8 * k, { pal: PAL.fist, wait: t, hold: last ? 90 : 15, off: 170 });
      spark(X, Y, S, a + PI / 2, k * (last ? 1.1 : .72) * big, { wait: t + 42, bare, back: a + PI, spread: 1.3 });
    };
    if (o.how === 'parry') { // 들어오던 길이 닿은 자리에서 꺾여 옆으로 빠진다
      const a = o.side ? (f > 0 ? .12 : PI - .12) : mine ? -PI / 2 + .42 * f : PI / 2 - .5 * f, b = a + (o.side ? -.95 : mine ? 1.15 : -1.15) * f, l0 = S * .46, l1 = S * .62, x0 = x - Math.cos(a) * l0, y0 = y - Math.sin(a) * l0, x1 = x + Math.cos(b) * l1, y1 = y + Math.sin(b) * l1, Q = bare ? PAL.fist : P;
      stab(x0, y0, x, y, W * (mine ? .55 : .22), W * .42, { pal: Q, hold: 30, off: 200 }); stab(x, y, x1, y1, W * .5, W * .2, { pal: Q, wait: 66, hold: 40, off: 260 });
      if (!bare) cut(x, y, (a + b) / 2 + PI, S * .34, W * .55, { pal: G, wait: 34, span: 1.7, hold: 70, off: 240, f: -f }); else ring(x, y, S * .16, { pal: PAL.fist, wait: 50, ang: b });
      if (bare) bits(x, y, b, 8, S * .0018, { pal: PAL.spar, spread: .3, wait: 66, w: S * .003 }); else { star(x, y, S * .17, b, S * .009, { wait: 50, ms: 160, k: .3 }); bits(x, y, b, 24, S * .0040, { spread: .24, wait: 62, w: S * .0026, life: [180, 420] }); }
      return 0;
    }
    const n = o.how === 'trade' ? 2 : 0, A = [-.62, .85, .1], at = [[-.13, -.09], [.12, .04]];
    for (let i = 0; i < n; i++) { const a = f > 0 ? A[i] : PI - A[i]; meet(x + at[i][0] * S * f, y + at[i][1] * S, a, i * 190, .72, false); if (window.STRIKE && o.shake) setTimeout(() => STRIKE.shake(o.shake, 4, a), (i * 190 + 45) / spd()); }
    const a = f > 0 ? (n ? .3 : .85) : PI - (n ? .3 : .85); meet(x, y, a, n * 190, 1, true); ring(x, y, S * .22, { pal: bare ? PAL.fist : PAL.spark, wait: n * 190 + 50, sx: .85, al: .35 }); return n * 190;
  }

  // 호신강기: 몸의 한 부위가 아니라 온몸을 감싼다. o: { x, y 가운데, rx, ry, hx, hy 닿은 자리, way, crack }
  function shell(o) {
    const crack = !!o.crack, f = Math.cos(o.dir || 0) < 0 ? -1 : 1; if (o.dir != null) cut(o.hx, o.hy, f > 0 ? -.55 : PI + .55, o.ry * .95, o.ry * .10, { pal: PAL[o.by] || (o.mine === false ? PAL.foe : PAL.steel), wait: 70, stop: crack ? 1.02 : .52, hold: 90, off: 240, f: -f }); // 오던 획은 살에 닿기 전에 막에서 멎는다
    const P = PAL[o.way] || PAL.청, seed = R(1, 60), S = o.ry * 2, hitAt = 130, ms = crack ? 1050 : 1150;
    act(ms, 0, t => {
      const u = (t - hitAt) / 1000, grow = out(t / hitAt, 2), fade = crack ? 1 : 1 - cl((t - 720) / 430); D.shell(o.x, o.y, o.rx * (.9 + .1 * grow), o.ry * (.9 + .1 * grow), o.hx, o.hy, Math.max(0, u), crack && u > 0 ? .12 + out(u / .16) : 0, crack ? cl((u - .22) / .42) : 0, P, grow * fade, seed);
    });
    const a = Math.atan2(o.hy - o.y, (o.hx - o.x) * (o.ry / o.rx)) || -PI / 2; star(o.hx, o.hy, S * .15, a + PI / 2, S * .008, { pal: P, wait: hitAt, ms: 200, k: .6 }); bits(o.hx, o.hy, o.back == null ? a : o.back, 18, S * .0020, { pal: P, wait: hitAt, spread: 1.2, w: S * .0022 });
    if (crack) { ring(o.hx, o.hy, o.rx * 1.7, { pal: P, wait: hitAt + 210, sx: 1, ms: 420, w: .05, al: .7 }); bits(o.x, o.y, -PI / 2, 34, S * .0015, { pal: P, wait: hitAt + 220, spread: PI, w: S * .0040, life: [260, 700], g: .0012 }); }
    return hitAt;
  }
  // 기를 밖으로 낸 획: 날의 꼴 그대로 상대에게 날아간다. gang은 온몸을 덮을 만큼 크다
  function wave(id, o) {
    const [fx, fy] = o.from, P = PAL[o.way] || PAL.청, S = o.S, gang = id === 'gang', n = id === 'ring' ? 3 : id === 'shot' ? 3 : 1, toMe = o.mine === false, k0 = toMe ? .22 : 1, k1 = toMe ? 1.15 : gang ? .95 : .62;
    for (let i = 0; i < n; i++) {
      const seed = R(1, 90), ang = [.35, -.4, .1][i] * (o.x < fx ? -1 : 1), ms = id === 'shot' ? 230 : 290, wt = i * 95, ex = o.x + (n > 1 ? (i - 1) * S * .06 : 0);
      if (id === 'shot') { stab(fx, fy, ex, o.y, S * .012, S * .034, { pal: P, wait: wt, hold: 20, off: 200 }); star(ex, o.y, S * .16, ang, S * .01, { pal: P, wait: wt + 55 }); continue; }
      act(ms + 260, wt, t => { const p = cl(t / ms), e = cl((t - ms) / 260), z = Math.pow(p, 1.6), len = S * (gang ? 1.15 : .8) * (k0 + (k1 - k0) * z) * (id === 'ring' ? .7 + i * .25 : 1), sp = gang ? 1.5 : 1.7; D.arc(fx + (ex - fx) * z, fy + (o.y - fy) * z, ang, len / (2 * Math.sin(sp / 2)), sp, len * (gang ? .26 : .13) * (1 - .5 * e), 0, 1.02, toMe ? 1 : -1, P, { seed, ero: e * .98 }); });
      ring(ex, o.y, S * (gang ? .5 : .28), { pal: P, wait: wt + ms - 30, sx: 1, al: .5 });
    }
    return n > 1 ? 330 : 270;
  }
  // ---------- 고르는 동안의 궤적: 선택지 하나가 획 하나다 ----------
  // 가만히 있을 때는 마른 붓자국처럼 옅고, 짚으면 진해진다. 내 공격은 그 초식이 지나갈 길을, 받는 수는 내 앞에서 내가 할 몸짓을, 호신강기는 나를 두른 원을 그린다
  // s: { kind, x, y, S, st 초식(read), way, f, tone } → 돌려주는 함수를 marks가 부른다
  function signOf(s) {
    const { x, y, S, kind } = s, st = s.st || {}, f = s.f || 1, seed = R(1, 90), my = st.lv >= 4 && PAL[s.way] || (st.lv >= 5 ? PAL.청 : PAL.steel), P = kind === 'threat' ? PAL.마공 : kind === 'atk' ? (EL(st.elem) || my) : kind === 'shell' ? PAL[s.way] || PAL.청 : /^(rest|out)$/.test(kind) ? PAL.spar : PAL.청, FI = st.elem || st.lv >= 4 ? P : PAL.fist;
    const o = (h, k = 1) => ({ seed, ero: h > 0 ? .26 * (1 - h) : .26 - h * .2, al: (h > 0 ? .74 + .26 * h : .74 + h * .9) * k, glow: h > 0 ? .3 + .7 * h : .3 });
    const arc = (g, h, X, Y, a, len, w, span, ff, k = 1) => D.arc(X, Y, a, len / (2 * Math.sin(Math.min(PI / 2, span / 2))), span, w * (1 + .35 * Math.max(0, h)), 0, g * 1.02, ff, P, o(h, k)), line = (g, h, x0, y0, x1, y1, w0, w1, k = 1, Q = P) => D.needle(x0, y0, x1, y1, w0 * (1 + .3 * Math.max(0, h)), w1 * (1 + .3 * Math.max(0, h)), 0, g * 1.02, Q, o(h, k)), ringy = (g, h, r, sx, a, k = 1, Q = P, Y = y) => D.ring(x, Y, r * g, r * .10, sx, a, Q, o(h, k).al, seed);
    const flip = a => f > 0 ? a : PI - a;
    switch (kind) {
      case 'atk': {
        if (s.wave === 'shot') return (g, h) => { for (let i = -1; i < 2; i++) line(g, h, x + i * S * .05 - f * S * .05, y + S * .62, x + i * S * .10, y + Math.abs(i) * S * .05, S * .022, S * .012); };
        if (s.wave) return (g, h) => { arc(g, h, x, y, flip(.35), S * .72, S * .15, 1.6, -f); arc(g, h, x, y + S * .16, flip(.35), S * .5, S * .06, 1.6, -f, .5); };
        if (st.w === 'fist') return (g, h) => { const n = st.shape === 'multi' ? 3 : 1; for (let i = 0; i < n; i++) { const X = x + (n > 1 ? (i - 1) * S * .09 : 0), Y = y + (n > 1 ? [.05, -.07, .02][i] * S : 0), r = S * (n > 1 ? .085 : .13); D.burst(X, Y, r * g, r * .02, FI, o(h)); } if (/crush|fall/.test(st.shape)) line(g, h, x - f * S * .05, y - S * .42, x, y - S * .08, S * .012, S * .03, .7, FI); else if (st.shape === 'sweep') arc(g, h, x, y - S * .02, flip(.1), S * .5, S * .035, 1.7, -f, .7); else line(g, h, x - f * S * .20, y + S * .42, x, y + S * .06, S * .035, S * .015, .7, FI); };
        if (st.w === 'palm') return (g, h) => { ringy(g, h, S * .11, .7, -.4, 1, FI); ringy(g, h, S * .19, .7, -.4, .7, FI); ringy(g, h, S * .27, .7, -.4, .4, FI); };
        if (st.shape === 'pierce' || st.w === 'far' || (st.w === 'spear' && !/sweep|fall/.test(st.shape))) return (g, h) => { const n = st.shape === 'multi' || (st.w === 'far' && st.shape === 'net') ? 3 : 1; for (let i = 0; i < n; i++) { const dx = (i - (n - 1) / 2) * S * .1; line(g, h, x + dx - f * S * .34, y + S * .5, x + dx, y, S * .026, S * .012); } if (g > .9) D.star(x, y, S * (.07 + .05 * Math.max(0, h)), -.9 * f, S * .006, .6, P, o(h).al); };
        const [a, len, wd, span] = WAY[st.shape] || WAY.swift, W = S * .042 * wd * ({ blade: 1.4, staff: 1.3, sword: .9 }[st.w] || 1);
        if (st.shape === 'multi') return (g, h) => { arc(g, h, x - f * S * .05, y - S * .10, flip(-.62), S * .40, W * .6, 1.2, -f, .7); arc(g, h, x + f * S * .05, y + S * .05, flip(.98), S * .40, W * .6, 1.2, -f, .7); arc(g, h, x, y, flip(.06), S * .62, W, 1.7, -f); };
        if (st.shape === 'net') return (g, h) => { arc(g, h, x, y, flip(-.62), S * .55, W, 1.2, -f, .8); arc(g, h, x, y, flip(.98), S * .60, W, 1.0, -f); };
        return (g, h) => arc(g, h, x, y, flip(a), S * .60 * len, W, span, -f);
      }
      case 'threat': return (g, h) => { const al = .62 + h * .3; if (s.w === '찌르기' || s.w === '날리기') line(g, 0, s.x0, s.y0, x, y, S * .005, S * .026, al); else if (s.w === '밀기' || s.w === '잡기') { ringy(g, 0, S * .14, 1, 0, al); ringy(g, 0, S * .22, 1, 0, al * .6); } else { const [a, len] = { 내려치기: [PI / 2 - .15, 1.1], 후리기: [.05, 1.5] }[s.w] || [.9, 1.2]; arc(g, 0, x, y, a, S * .5 * len, S * .03, 1.2, 1, al); } };
      case 'shell': return (g, h) => { D.shell(x, y, S * (.94 + .06 * g), S * (.94 + .06 * g), x, y - S, 9, 0, 0, P, (h > 0 ? .75 + .55 * h : .75 + h * .8) * g, seed); };
      case '세워막기': return (g, h) => s.bare ? (line(g, h, x - S * .13, y + S * .24, x - S * .03, y - S * .16, S * .032, S * .02), line(g, h, x + S * .13, y + S * .24, x + S * .03, y - S * .16, S * .032, S * .02)) : line(g, h, x + S * .03, y + S * .26, x - S * .02, y - S * .22, S * .036, S * .018);
      case '비껴막기': return (g, h) => arc(g, h, x, y, -.42, S * .52, S * .038, .7, -1);
      case '물러막기': return (g, h) => { arc(g, h, x, y - S * .04, 0, S * .46, S * .032, 1.1, -1); arc(g, h, x, y + S * .08, 0, S * .36, S * .018, 1.1, -1, .6); arc(g, h, x, y + S * .16, 0, S * .26, S * .012, 1.1, -1, .4); };
      case '흘려빼기': return (g, h) => { line(Math.min(1, g * 2), h, x - S * .08, y - S * .24, x, y, S * .008, S * .022); line(Math.max(.02, g * 2 - 1), h, x, y, x + S * .30, y + S * .05, S * .024, S * .008); };
      case '파고들기': return (g, h) => { line(Math.min(1, g * 2), h, x + S * .06, y - S * .02, x + S * .28, y + S * .06, S * .018, S * .006, .7); line(g, h, x - S * .10, y + S * .24, x + S * .02, y - S * .24, S * .034, S * .012); };
      case '옆돌기': return (g, h) => { arc(g, h, x, y, PI / 2 + .25, S * .50, S * .040, 2.0, -1); arc(g, h, x + S * .07, y + S * .02, PI / 2 + .25, S * .36, S * .018, 1.9, -1, .55); };
      case '낮추기': return (g, h) => { arc(g, h, x, y, 0, S * .50, S * .038, 1.7, 1); arc(g, h, x, y - S * .06, 0, S * .34, S * .016, 1.6, 1, .5); };
      case '뛰기': return (g, h) => { arc(g, h, x, y, 0, S * .46, S * .040, 2.3, -1); arc(g, h, x, y + S * .08, 0, S * .32, S * .016, 2.1, -1, .5); };
      case '빠지기': case 'out': return (g, h) => { ringy(g, h, S * .26, .34, PI / 2, .45, P, y); ringy(g, h, S * .19, .34, PI / 2, .7, P, y + S * .07); ringy(g, h, S * .12, .34, PI / 2, 1, P, y + S * .13); };
      case '내주기': return (g, h) => { arc(g, h, x - S * .05, y, 2.0, S * .36, S * .03, 1.1, -1, .8); line(g, h, x - S * .06, y + S * .24, x + S * .05, y - S * .22, S * .034, S * .012); };
      default: return (g, h) => { ringy(g, h, S * .15, .4, PI / 2); ringy(g, h, S * .24, .4, PI / 2, .5); }; // 숨 고르기, 자세
    }
  }
  const signs = {
    set(list, keep) { if (!init()) return false; const had = marks; marks = list.map((s, i) => ({ draw: signOf(s), t: keep && had[i] ? 9999 : 0, wait: s.wait || 0, h: 0, hot: false })); document.body.classList.toggle('signs', !!marks.length); wake(); return true; },
    hot(i, v) { if (!marks[i]) return; marks[i].hot = v; wake(); },
    clear() { if (!cv) return; marks = []; document.body.classList.remove('signs'); wake(); },
  };
  return { ok, hit, guard, shell, wave, signs, calm, PAL };
})();
