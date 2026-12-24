// 회상 웹툰(docs/p33-endings.md 5장): 한 생의 끝을 세로로 내려 읽는 컷 띠로 보여 준다.
// 태어남 → 큰일 서너 컷 → 시나리오 컷 → 가장 큰 싸움 → 마지막 → 호 → 남은 사람들 → 닿은 결말.
// 컷은 캔버스로 한 번 그린다. 화면에는 그 컷을 띠로 붙이고, 내려받기는 같은 컷을 한 장으로 잇는다(화면과 그림이 어긋나지 않게).
// 새 그림은 쓰지 않는다: 있는 초상(portrait·npcFace)·배경(art/bg)·연출만 쓴다. 숫자는 쓰지 않는다(생몰 연대 한 줄만 기존 엔딩 화면처럼 둔다).
(function () {
const L = window.LIFE;
const RECAP = window.RECAP = { last: null };
const W = 1080, GUT = 34;
const INK = '#1e1712', PAPER = '#f3eadb', RED = '#9c231a', DIM = '#5b4b3c';
const SERIF = '"Gowun Batang", "Noto Serif KR", serif';
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- 그림 불러오기 ----------
// 키 색 그림은 onload에서 팔레트를 바꿔 data: 주소로 갈아 끼운다(ui/core.js palSwap). 바뀔 때까지 잠깐 기다린다
const cache = new Map();
function loadTag(html) {
  if (!html) return Promise.resolve(null);
  if (cache.has(html)) return cache.get(html);
  const p = new Promise(res => {
    const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:-9999px;top:0;width:10px;height:10px;overflow:hidden'; d.innerHTML = html; document.body.append(d);
    const im = d.querySelector('img'); if (!im) { d.remove(); return res(null); }
    let n = 0; const tick = () => { const pal = im.dataset && im.dataset.pal; if (im.complete && im.naturalWidth && (!pal || /^data:/.test(im.src) || n > 14)) { d.remove(); res(im); } else if (n++ > 50) { d.remove(); res(im.naturalWidth ? im : null); } else setTimeout(tick, 80); }; tick();
  });
  cache.set(html, p); return p;
}
const loadSrc = src => src ? loadTag(`<img src="${src}">`) : Promise.resolve(null);
const body = id => id ? loadTag(imgTag(id, '', true)) : Promise.resolve(null);

// 그때 나이의 얼굴. 소속 옷은 그 나이에 몸담고 있었을 때만 입힌다(어린 날 장면에 장년의 무복이 나오지 않게)
// snap: 그때 적어 둔 소속·재산(engine/endarcs.js s.at). 있으면 그 옷으로 그린다
function faceAt(P, age, snap) {
  if (snap) { const o = Object.assign(Object.create(P), { age: Math.min(age, P.age), _face: null, _lk: null, wealth: snap.wealth != null ? snap.wealth : P.wealth, member: snap.fid ? Object.assign({}, P.member || {}, { fid: snap.fid, kind: snap.kind || (P.member && P.member.kind) }) : null }); try { return portrait(o); } catch (e) { return portrait(P); } }
  if (age == null || age >= P.age) return portrait(P);
  const joinAge = (() => { for (const e of P.events || []) { const m = String(e).match(/^(\d+)세에 .*(에 들었다|입문|제자가 되었|입방|입교|행동대원)/); if (m) return +m[1]; } return P.member && P.member.since != null ? P.age - (P.year - P.member.since) : 99; })();
  const kid = Object.assign(Object.create(P), { age, _face: null, _lk: null, member: age >= joinAge ? P.member : null });
  try { return portrait(kid); } catch (e) { return portrait(P); }
}
const ARC_BG = { seat: '사당 대청 연무장', found: '현판 마당', unify: '깃발 진영 대군', peak: '산 정상 결투 절벽', feud: '밤 골목 객잔 칼', demon: '밤 횃불 포위 산', hermit: '산속 초가 계곡' }; // 시나리오 컷 배경을 고르는 낱말(bgOf가 그 곳의 배경 가운데서 고른다)
function bgFor(P, text, place) {
  if (typeof bgOf !== 'function') return null;
  const p0 = P.place; if (place) P.place = place;
  try { return bgOf(P, text ? { q: { text } } : null); } finally { P.place = p0; }
}

// ---------- 그리기 도구 ----------
// 줄바꿈: 글자 단위로 자르되 마침표·닫는 따옴표로 줄을 시작하지 않는다
// 한국어는 띄어쓰기 단위로 끊는다(「화 / 산파」처럼 낱말 가운데서 줄이 갈리지 않게). 한 낱말이 한 줄보다 길 때만 글자 단위로 끊는다
function lines(g, t, w) {
  const out = [];
  const hard = word => { const r = []; let line = ''; for (const ch of word) { const tl = line + ch; if (g.measureText(tl).width > w && line && !/[.,!?…」』"'”’)\]]/.test(ch)) { r.push(line); line = ch; } else line = tl; } r.push(line); return r; };
  for (const para of String(t).split('\n')) {
    let line = '';
    for (const word of para.split(/ +/)) {
      const tl = line ? line + ' ' + word : word;
      if (g.measureText(tl).width <= w) { line = tl; continue; }
      if (line) out.push(line);
      if (g.measureText(word).width <= w) { line = word; continue; }
      const r = hard(word); out.push(...r.slice(0, -1)); line = r[r.length - 1];
    }
    out.push(line);
  }
  return out;
}
function text(g, t, x, y, w, lh, max = 99) { const ls = lines(g, t, w).slice(0, max); ls.forEach((l, k) => g.fillText(l, x, y + k * lh)); return y + ls.length * lh; }
function cover(g, im, x, y, w, h, alpha = 1, filter = '') {
  if (!im) return; const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalAlpha = alpha; if (filter) g.filter = filter;
  g.drawImage(im, x + (w - im.naturalWidth * s) / 2, y + (h - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s); g.restore();
}
function figure(g, im, cx, bottom, h, flip = false, filter = '') {
  if (!im) return; const ww = im.naturalWidth * h / im.naturalHeight;
  g.save(); if (filter) g.filter = filter; if (flip) { g.translate(cx, 0); g.scale(-1, 1); g.translate(-cx, 0); }
  g.drawImage(im, cx - ww / 2, bottom - h, ww, h); g.restore();
}
function frame(g, h, lw = 6) { g.strokeStyle = INK; g.lineWidth = lw; g.strokeRect(lw / 2, lw / 2, W - lw, h - lw); }
// 나레이션 칸: 종이색 상자에 먹선
function narr(g, t, x, y, w, { head = '', size = 30, dark = false } = {}) {
  g.font = `${size}px ${SERIF}`; const ls = lines(g, t, w - 48), lh = size * 1.5, hh = head ? size * 1.55 : 0, bh = 34 + hh + ls.length * lh;
  g.fillStyle = dark ? 'rgba(18,13,9,.86)' : 'rgba(246,238,224,.95)'; g.fillRect(x, y, w, bh); g.strokeStyle = dark ? '#d8c9ae' : INK; g.lineWidth = 3; g.strokeRect(x, y, w, bh);
  let yy = y + 22 + size;
  if (head) { g.fillStyle = dark ? '#e9c58a' : RED; g.font = `700 ${size}px ${SERIF}`; g.fillText(head, x + 24, yy); yy += hh; }
  g.fillStyle = dark ? '#f1e6d2' : INK; g.font = `${size}px ${SERIF}`; ls.forEach((l, k) => g.fillText(l, x + 24, yy + k * lh));
  return y + bh;
}
const narrH = (g, t, w, { head = '', size = 30 } = {}) => { g.font = `${size}px ${SERIF}`; return 34 + (head ? size * 1.55 : 0) + lines(g, t, w - 48).length * size * 1.5; };
// 낙관: 붉은 네모 도장. 글자가 길면 두 줄로
function seal(g, t, cx, cy, { size = 30, rot = -0.06, faded = false, sub = '', fill = false } = {}) {
  g.save(); g.translate(cx, cy); g.rotate(rot); g.font = `700 ${size}px ${SERIF}`;
  // 길면 두 줄로: 가운데에 가장 가까운 띄어쓰기에서 자른다(「나중도문 / 의 문주」처럼 낱말을 가르지 않게)
  let ls = [t];
  if (t.length > 7) { const sp = [...t].map((c, k) => c === ' ' ? k : -1).filter(k => k > 0); const mid = t.length / 2, k = sp.length ? sp.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0] : Math.ceil(mid); ls = [t.slice(0, k).trim(), t.slice(k).trim()]; }
  const tw = Math.max(...ls.map(l => g.measureText(l).width)), bw = tw + size * 1.2, bh = ls.length * size * 1.25 + size * 0.9 + (sub ? size * 0.9 : 0);
  const col = faded ? 'rgba(120,104,88,.75)' : RED;
  g.fillStyle = fill ? RED : faded ? 'rgba(251,246,236,.6)' : 'rgba(251,246,236,.92)'; g.fillRect(-bw / 2, -bh / 2, bw, bh);
  g.strokeStyle = fill ? '#f6ecda' : col; g.lineWidth = faded ? 3 : 5; if (faded) g.setLineDash([10, 7]); g.strokeRect(-bw / 2 + (fill ? 4 : 0), -bh / 2 + (fill ? 4 : 0), bw - (fill ? 8 : 0), bh - (fill ? 8 : 0)); g.setLineDash([]);
  if (!faded && !fill) { g.lineWidth = 1.5; g.strokeRect(-bw / 2 + 7, -bh / 2 + 7, bw - 14, bh - 14); }
  g.fillStyle = fill ? '#f6ecda' : col; g.textAlign = 'center'; let y = -bh / 2 + size * 0.45 + size;
  if (sub) { g.font = `${Math.round(size * 0.62)}px ${SERIF}`; g.fillText(sub, 0, y - size * 0.2); y += size * 0.9; g.font = `700 ${size}px ${SERIF}`; }
  ls.forEach((l, k) => g.fillText(l, 0, y + k * size * 1.25));
  g.restore(); return { w: bw, h: bh };
}
function speed(g, cx, cy, h, col = 'rgba(255,248,232,.22)') { g.strokeStyle = col; g.lineWidth = 2; for (let k = 0; k < 80; k++) { const a = k / 80 * Math.PI * 2, r0 = 90 + (k % 4) * 26; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * 1400, cy + Math.sin(a) * 1400); g.stroke(); } }
// 먹 번짐 느낌의 바탕: 종이색 위에 가장자리를 어둡게
function paper(g, h, dark = false) {
  g.fillStyle = dark ? '#120d0a' : PAPER; g.fillRect(0, 0, W, h);
  const rg = g.createRadialGradient(W / 2, h / 2, Math.min(W, h) * 0.3, W / 2, h / 2, Math.max(W, h) * 0.75);
  rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, dark ? 'rgba(0,0,0,.6)' : 'rgba(90,60,30,.18)'); g.fillStyle = rg; g.fillRect(0, 0, W, h);
}
// 그 나이에 있던 곳(P.log 해마다 카드의 place). 장면 배경을 죽은 곳이 아니라 그 일이 난 곳으로 고른다
const placeAt = (P, age) => { const c = (P.log || []).find(c => c.age === age); return c && c.place; };
const LOSS = /죽|세상을 떠|잃|베었|쓰러|파문|쫓겨|원수/;

// 결말과 업적을 나눈다(2026-12-20 사용자: 「결말과 업적을 분리해야」).
// 결말 = 이 생이 어떻게 끝났나: 대표 결말 하나, 걸어간 시나리오의 결말, 생의 끝 모습(비명횡사·요절·백세 장수 같은 옛 표의 줄).
// 업적 = 무엇을 이뤘나: 옛 엔딩 표에서 닿은 경지·이름·자리·생업의 줄(이룬 이름)과 살며 얻은 업적(P.ach).
const FATE = /^(비명횡사|의로 쓰러진 칼|요절|주화입마|우화등선|백세 장수|복수귀|은거기인|광마\(狂魔\)|가면이 벗겨진 자|가면을 쓴 대협|탈마\(脫魔\))$/;
RECAP.split = function (P, e, info = {}) {
  const newE = new Set(info.newEnds || []), newA = new Set(info.newA || []), seen = new Set([e.name]);
  const main = { n: e.name, g: e.grade, main: true, first: !!info.firstEnd }, arcs = [], fate = [], mile = [];
  for (const a of e.arcs || []) if (!a.under && !seen.has(a.n)) { seen.add(a.n); arcs.push({ n: a.n, g: a.g, id: a.id, arc: a.arc, stage: a.stage, t: a.t, reached: a.reached, first: newE.has(a.n) }); }
  for (const x of e.reached || []) if (!seen.has(x.n)) { seen.add(x.n); (FATE.test(x.n) ? fate : mile).push({ n: x.n, g: x.g, first: newE.has(x.n) }); }
  const miss = (e.arcs || []).filter(a => a.miss && !seen.has(a.miss)).map(a => ({ n: a.miss, stage: a.stage, arc: a.arc }));
  const achs = P ? [...(P.ach || [])].filter(a => !/[0-9]/.test(a)).map(n => ({ n, first: newA.has(n) })).sort((a, b) => b.first - a.first) : [];
  return { ends: [main, ...arcs, ...fate], main, arcs, fate, miss, mile, achs };
};
// 회상 웹툰의 결말 컷과 공유 글이 쓰는 결말 목록(업적은 뺀다)
RECAP.ends = function (e) { const o = RECAP.split(null, e); return { got: o.ends, miss: o.miss }; };
// ---------- 컷 목록 ----------
function cuts(P, e, v3) {
  const out = [], R = L._in && L._in.REALMS || [];
  const sexW = P.sex === 'm' ? '사내아이' : '계집아이';
  // 태어남
  out.push({ k: 'birth', h: 760, async draw(g) {
    paper(g, 760); const bg = await loadSrc(bgFor(P, '', P.home) ? `art/bg/${bgFor(P, '', P.home)}.webp` : null);
    cover(g, bg, 0, 0, W, 760, 0.85, 'sepia(.35) saturate(.8)');
    const kid = await body(faceAt(P, Math.min(P.age, 7))); figure(g, kid, W * 0.72, 760, 560);
    const era = P.startEra ? `${P.startEra.chapter}, ${P.startEra.label}` : '', J = L._in.J;
    narr(g, `${L.atText({ place: P.home })}의 ${P.origin ? P.origin.n : '어느 집'}에서 ${J(sexW, '으로')} 태어났다.`, 40, 40, 560, { head: era || '태어나던 해' });
    frame(g, 760);
  } });
  // 큰일
  (v3.scenes || []).forEach((sc, k) => {
    const left = k % 2 === 1, loss = LOSS.test(sc.t), h = 820;
    out.push({ k: 'scene', h, async draw(g) {
      paper(g, h); const key = bgFor(P, sc.t, placeAt(P, sc.age)); const bg = await loadSrc(key ? `art/bg/${key}.webp` : null);
      cover(g, bg, 0, 0, W, h, 0.92, loss ? 'grayscale(.85) contrast(1.1)' : 'sepia(.15)');
      if (loss) { g.fillStyle = 'rgba(20,14,10,.28)'; g.fillRect(0, 0, W, h); }
      const me = await body(faceAt(P, sc.age)); figure(g, me, left ? W * 0.3 : W * 0.7, h, h * 0.86, left, loss ? 'grayscale(.6)' : '');
      const m = sc.t.match(/^([^,]+?에) (.*)$/), head = m ? m[1] : '', t = m ? m[2] : sc.t;
      narr(g, t, left ? W - 600 : 40, 40, 560, { head, dark: loss });
      frame(g, h);
    } });
  });
  // 시나리오 컷: 닿은 시나리오마다 가장 높은 단계 한 컷
  for (const a of (e.arcs || []).filter(a => a.st >= 0)) {
    const h = 760;
    out.push({ k: 'arc', h, arc: a, async draw(g, o = {}) {
      paper(g, h); const key = bgFor(P, ARC_BG[a.id] || '사당 대청 연무장', a.at && a.at.place); const bg = await loadSrc(key ? `art/bg/${key}.webp` : null);
      cover(g, bg, 0, 0, W, h, 0.9, 'sepia(.25) contrast(1.05)');
      g.fillStyle = 'rgba(243,234,219,.18)'; g.fillRect(0, 0, W, h); speed(g, W * 0.62, h * 0.48, h, 'rgba(255,250,240,.16)');
      const me = await body(faceAt(P, a.at ? a.at.age : P.age, a.at)); figure(g, me, W * 0.64, h, h * 0.9);
      g.save(); g.fillStyle = RED; g.fillRect(40, 40, 300, 64); g.fillStyle = '#f7efe1'; g.font = `700 34px ${SERIF}`; g.fillText(`「${a.stage}」`, 58, 85); g.restore();
      const ny = narr(g, a.t, 40, 130, 520, { size: 30 });
      const sy = Math.min(h - 130, ny + 130); this.sealAt = { x: 300 / W, y: sy / h };
      if (!o.noSeal) seal(g, a.n, 40 + 260, sy, { size: 32, sub: a.g, fill: a.reached });
      frame(g, h);
    } });
  }
  // 가장 큰 싸움: 한 컷 시안(v2/combat/draft/2c-hancut)
  const fl = L.END3 && L.END3.fightLine(P), bf = P.bigFight;
  if (fl) out.push({ k: 'fight', h: 900, async draw(g) {
    const h = 900; g.fillStyle = '#1d1712'; g.fillRect(0, 0, W, h);
    const key = bgFor(P, '싸움', bf && bf.place); const bg = await loadSrc(key ? `art/bg/${key}.webp` : null); cover(g, bg, 0, 0, W, h, 0.5);
    speed(g, W / 2 + 40, h * 0.45, h);
    const me = await body(faceAt(P, bf ? bf.age : P.age));
    g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.56, 0); g.lineTo(W * 0.44, h); g.lineTo(0, h); g.closePath(); g.clip(); figure(g, me, W * 0.25, h, h * 0.92); g.restore();
    const foe = bf && ((P.bonds || []).find(b => bf.id != null && b.id === bf.id) || bf.face);
    if (foe && typeof npcFace === 'function') { const fi = await body(npcFace(foe, P)); g.save(); g.beginPath(); g.moveTo(W * 0.58, 0); g.lineTo(W, 0); g.lineTo(W, h); g.lineTo(W * 0.46, h); g.closePath(); g.clip(); figure(g, fi, W * 0.75, h, h * 0.92, true); g.restore(); }
    g.strokeStyle = '#f4ecdc'; g.lineWidth = 12; g.beginPath(); g.moveTo(W * 0.57, 0); g.lineTo(W * 0.45, h); g.stroke();
    const gk = String((bf && bf.art) || ''), red = 'rgba(214,52,40,.85)', wht = 'rgba(255,248,232,.9)'; g.lineCap = 'round';
    if (/검/.test(gk)) { for (let k = 0; k < 9; k++) { const ox = W * (0.55 + (k % 3) * 0.1), oy = h * (0.18 + k * 0.07); g.strokeStyle = k % 2 ? wht : red; g.lineWidth = 3 + (k % 3); g.beginPath(); g.moveTo(ox - 120, oy - 40); g.lineTo(ox + 120, oy + 40); g.stroke(); } }
    else if (/도|부|창|곤|봉/.test(gk)) { g.strokeStyle = wht; g.lineWidth = 16; g.beginPath(); g.moveTo(W * 0.48, h * 0.1); g.lineTo(W * 0.98, h * 0.85); g.stroke(); g.strokeStyle = red; g.lineWidth = 5; g.stroke(); }
    else if (/권|장|지|각|퇴|주먹/.test(gk)) { const px = W * 0.74, py = h * 0.42; for (let r = 30; r < 170; r += 34) { g.strokeStyle = r === 30 ? red : 'rgba(255,248,232,' + (0.8 - r / 260) + ')'; g.lineWidth = r === 30 ? 10 : 4; g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.stroke(); } }
    else { for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, px = W * 0.52, py = h * 0.45; g.strokeStyle = k % 2 ? red : wht; g.lineWidth = 4; g.beginPath(); g.moveTo(px + Math.cos(a) * 20, py + Math.sin(a) * 20); g.lineTo(px + Math.cos(a) * (70 + k % 3 * 30), py + Math.sin(a) * (70 + k % 3 * 30)); g.stroke(); } }
    g.fillStyle = 'rgba(20,15,10,.82)'; g.fillRect(0, h - 124, W, 124); g.fillStyle = '#f4ecdc'; g.font = `700 30px ${SERIF}`; text(g, fl, 40, h - 76, W - 80, 40, 2);
    frame(g, h);
  } });
  // 마지막
  out.push({ k: 'death', h: 640, async draw(g) {
    const h = 640; paper(g, h, true); const me = await body(portrait(P)); g.globalAlpha = 0.32; figure(g, me, W / 2, h, h * 0.95, false, 'grayscale(1) brightness(.8)'); g.globalAlpha = 1;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h * 0.36, W, 190);
    g.fillStyle = '#efe3cd'; g.font = `700 34px ${SERIF}`; g.textAlign = 'center'; const t = v3.death || '';
    const ls = lines(g, t, W - 200); ls.forEach((l, k) => g.fillText(l, W / 2, h * 0.36 + 80 + k * 50)); g.textAlign = 'left';
    frame(g, h);
  } });
  // 호
  {
    const meas = document.createElement('canvas').getContext('2d'); meas.font = `24px ${SERIF}`;
    meas.font = `700 76px ${SERIF}`; const tl = lines(meas, v3.title, W - 200).length; meas.font = `30px ${SERIF}`; const pl = lines(meas, v3.para, W - 200).length;
    const h = 330 + tl * 90 + pl * 48 + 90;
    out.push({ k: 'title', h, async draw(g) {
      paper(g, h); g.fillStyle = RED; g.font = `700 76px ${SERIF}`; let y = text(g, v3.title, 100, 200, W - 260, 90, 4);
      seal(g, e.grade, W - 130, 150, { size: 40, rot: 0.05 });
      g.fillStyle = DIM; g.font = `28px ${SERIF}`; g.fillText(`${nameText(P)} · ${R[P.peak] || ''} · ${yr(P.start.y)} ~ ${yr(P.start.y + P.age)}`, 100, y + 14); y += 70;
      if (v3.sub) { g.fillText(v3.sub, 100, y); y += 50; }
      g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(100, y); g.lineTo(W - 100, y); g.stroke(); y += 60;
      g.fillStyle = INK; g.font = `30px ${SERIF}`; text(g, v3.para, 100, y, W - 200, 48);
      frame(g, h);
    } });
  }
  // 남은 사람들: 한 사람 한 칸, 두 칸씩
  const ppl = (v3.people || []).slice(0, 6);
  for (let k = 0; k < ppl.length; k += 2) {
    const row = ppl.slice(k, k + 2), h = 560;
    out.push({ k: 'people', h, async draw(g) {
      paper(g, h); const cw = W / row.length;
      for (let j = 0; j < row.length; j++) {
        const x0 = j * cw, p = row[j], b = (P.bonds || []).find(x => x.name === p.name);
        g.save(); g.beginPath(); g.rect(x0, 0, cw, h); g.clip();
        g.fillStyle = p.alive ? '#e9dcc5' : '#cfc6b8'; g.fillRect(x0, 0, cw, h);
        if (b && typeof npcFace === 'function') { const im = await body(npcFace(b, P)); figure(g, im, x0 + cw * 0.5, h, h * 0.78, j === 0, p.alive ? '' : 'grayscale(1)'); }
        g.restore();
        const o = { head: `${p.rel} · ${p.name}`, size: 25 }; narr(g, p.t, x0 + 24, h - 24 - narrH(g, p.t, cw - 48, o), cw - 48, o);
        if (j > 0) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0, h); g.stroke(); }
      }
      frame(g, h);
    } });
  }
  // 닿은 결말: 낙관 도장. 닿지 못한 시나리오 결말은 흐리게
  const { got, miss } = RECAP.ends(e);
  if (got.length) {
    const per = 3, rows = Math.ceil(got.length / per), h = 220 + rows * 230 + (miss.length ? 120 + miss.length * 56 : 0);
    out.push({ k: 'seals', h, async draw(g) {
      paper(g, h); g.fillStyle = INK; g.font = `700 40px ${SERIF}`; g.fillText('이 생의 결말', 70, 110);
      got.forEach((x, k) => { const c = k % per, r = Math.floor(k / per); seal(g, x.n, 70 + (W - 140) / per * (c + 0.5), 280 + r * 230, { size: x.main ? 38 : 32, rot: ((k * 37) % 9 - 4) / 70, sub: x.g, fill: x.main }); });
      if (miss.length) { let y = 220 + rows * 230 + 40; g.fillStyle = DIM; g.font = `700 30px ${SERIF}`; g.fillText('닿지 못한 결말', 70, y); y += 50; g.font = `27px ${SERIF}`; for (const a of miss) { g.fillText(`· ${a.n} — 「${a.stage}」에서 멈췄다`, 90, y); y += 56; } }
      frame(g, h);
    } });
  }
  return out;
}

// ---------- 화면 ----------
async function drawCut(c, o) { const cv = document.createElement('canvas'); cv.width = W; cv.height = c.h; const g = cv.getContext('2d'); try { await c.draw(g, o); } catch (x) { console.warn('회상 컷', c.k, x); paper(g, c.h); frame(g, c.h); } return cv; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
// 한 생의 컷을 차례로 그린다. 시나리오 컷은 도장 없는 판도 하나 더 그린다(하나씩 보여 줄 때 도장이 화면에서 찍힌다)
RECAP.prepare = function (P, e, v3) {
  const token = {}; RECAP.token = token;
  const list = cuts(P, e, v3), canv = new Array(list.length), bare = {};
  const st = RECAP.last = { P, e, v3, list, canv, bare, done: false, token };
  st.ready = (async () => {
    if (document.fonts && document.fonts.load) { try { await Promise.all([document.fonts.load(`700 40px "Gowun Batang"`), document.fonts.load(`30px "Gowun Batang"`)]); } catch (x) {} }
    for (let k = 0; k < list.length; k++) {
      if (RECAP.token !== token) return; // 다른 생의 끝으로 넘어갔다
      if (list[k].k === 'arc') bare[k] = await drawCut(list[k], { noSeal: true });
      canv[k] = await drawCut(list[k]);
    }
    st.done = true;
  })();
  return st;
};
const cutOf = async (st, k, b) => { for (let n = 0; n < 400 && !(b ? st.bare[k] : st.canv[k]) && !st.done; n++) await sleep(50); return b ? st.bare[k] : st.canv[k]; };
// el에 컷 띠를 붙인다(요약 화면). 컷은 그려지는 대로 하나씩 붙고, 화면에 들어올 때 떠오른다. 내려받기·공유는 같은 컷을 쓴다
RECAP.mount = async function (el, st) {
  if (!el || !st) return;
  el.innerHTML = ''; el.setAttribute('aria-label', `${st.v3.title} — 회상`);
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { for (const x of es) if (x.isIntersecting) { x.target.classList.add('shown'); io.unobserve(x.target); } }, { threshold: 0.12 }) : null;
  for (let k = 0; k < st.list.length; k++) {
    const cv = await cutOf(st, k); if (RECAP.last !== st || !cv) return;
    const box = document.createElement('div'); box.className = 'rc-cut rc-' + st.list[k].k; box.append(cv); el.append(box);
    if (io) io.observe(box); else box.classList.add('shown');
  }
};
// 내려받기·공유 버튼(v2/index.html 엔딩 화면)이 부른다. 컷이 다 그려지기 전이면 잠깐 기다린다
const ready = async () => { for (let k = 0; k < 200 && RECAP.last && !RECAP.last.done; k++) await sleep(100); return RECAP.last; };
RECAP.download = async function () { const o = await ready(); if (!o) return ''; dl(RECAP.stripCanvas(o.canv).toDataURL('image/jpeg', 0.9), `muhyub-webtoon-${o.P.start.y}-${o.P.age}.jpg`); return '웹툰을 내려받았다.'; };
RECAP.shareNow = async function () { const o = await ready(); if (!o) return ''; return RECAP.share(o.P, o.e, o.v3, o.canv); };
function dl(url, name) { const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); }
// 컷을 한 장으로: 컷 사이에 흰 여백, 맨 아래에 이름 한 줄
// 내보내는 그림은 폭을 줄여(휴대폰 웹툰 폭) JPEG로 낸다. 원본 폭 PNG는 십몇 메가가 되어 메신저에 올라가지 않는다
const OUT_SCALE = 2 / 3;
RECAP.stripCanvas = function (canv, scale = OUT_SCALE) {
  const H = canv.reduce((s, c) => s + c.height + GUT, GUT) + 70, out = document.createElement('canvas'); out.width = Math.round((W + GUT * 2) * scale); out.height = Math.round(H * scale);
  const g = out.getContext('2d'); g.scale(scale, scale); g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, W + GUT * 2, H);
  let y = GUT; for (const c of canv) { g.drawImage(c, GUT, y); y += c.height + GUT; }
  g.fillStyle = RED; g.font = `700 26px ${SERIF}`; g.fillText('무협 · 한 사람의 일생', GUT, H - 34);
  return out;
};
// ---------- 하나씩 보여 주기(2026-12-20 사용자: 「한 화면에 딱 보이는 게 아니라 전환형 + 반응형으로 하나씩 보여 주고 마지막에 한 번에」) ----------
// 마지막 한 줄 → 태어남 → 큰일 → 시나리오(그 결말 도장이 찍힌다) → 가장 큰 싸움 → 남은 사람들 → 이 생의 결말 → 이룬 것 → 요약 화면.
// 누르거나 넘길 때만 다음으로 간다(저절로 닫히지 않는다). 펼쳐지는 중에 누르면 그 장면을 다 펼친 뒤 멈춘다. 끝나면 opt.done을 부른다.
const SHOW_K = new Set(['birth', 'scene', 'arc', 'fight', 'people']);
const stampHTML = (x, cls = '') => `<span class="es-seal${x.main ? ' main' : ''}${cls}"><small>${esc(x.g)}</small><b>${esc(x.n)}</b>${x.first ? '<i>처음</i>' : ''}</span>`;
RECAP.play = function (st, parts, opt = {}) {
  RECAP.stop();
  const P = st.P, v3 = st.v3, beats = [];
  beats.push({ k: 'last' });
  st.list.forEach((c, k) => { if (SHOW_K.has(c.k)) beats.push({ k: 'cut', i: k, c }); });
  beats.push({ k: 'end' });
  if (parts.mile.length || parts.achs.length) beats.push({ k: 'ach' });
  const root = document.createElement('div'); root.id = 'endShow'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', `${v3.title} — 돌아보기`);
  root.innerHTML = `<div class="es-stage"></div><div class="es-dots">${beats.map(() => '<i></i>').join('')}</div><button class="es-skip" type="button">건너뛰기</button><div class="es-more" aria-hidden="true"></div>`;
  document.body.append(root);
  const stage = root.querySelector('.es-stage'), dots = [...root.querySelectorAll('.es-dots i')];
  let at = -1, busy = false, cur = null, ended = false, lastStep = 0;
  const finish = () => { if (ended) return; ended = true; RECAP.stop(); if (opt.done) opt.done(); };
  const settle = el => { el.classList.add('fin'); busy = false; root.classList.add('wait'); };
  async function render(b, back) {
    const el = document.createElement('div'); el.className = 'es-beat b-' + b.k + (back ? ' back' : '');
    if (b.k === 'last') el.innerHTML = `<div class="es-last"><p>${esc(v3.death || '')}</p><small>${esc(nameText(P))}의 한 생을 돌아본다</small></div>`;
    else if (b.k === 'cut') {
      const isArc = b.c.k === 'arc', src = await cutOf(st, b.i, isArc); if (!src) return null;
      const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; cv.getContext('2d').drawImage(src, 0, 0);
      el.classList.add('k-' + b.c.k); if (b.c.k === 'scene') el.classList.add(beats.indexOf(b) % 2 ? 'from-l' : 'from-r');
      el.innerHTML = '<div class="es-par"><div class="es-cut"></div></div>'; el.querySelector('.es-cut').append(cv);
      if (isArc) { const a = parts.arcs.find(x => x.id === b.c.arc.id) || { n: b.c.arc.n, g: b.c.arc.g }, at = b.c.sealAt || { x: .28, y: .7 }; const s = document.createElement('div'); s.className = 'es-stamp'; s.style.left = (at.x * 100) + '%'; s.style.top = (at.y * 100) + '%'; s.innerHTML = stampHTML(Object.assign({}, a, { main: b.c.arc.reached })); el.querySelector('.es-cut').append(s); }
    } else if (b.k === 'end') {
      const m = parts.main, rest = parts.arcs.concat(parts.fate).filter(x => x.n !== m.n);
      el.innerHTML = `<div class="es-endw"><div class="es-face">${imgTag(portrait(P), '', true)}</div><div class="es-endt">
        <small class="es-cap">이 생의 결말</small>
        <div class="es-ho">${esc(v3.title)}</div>
        <div class="es-big"><span class="es-g">${esc(m.g)}</span><span class="es-n">${esc(m.n)}</span>${m.first ? '<i class="es-first">처음</i>' : ''}</div>
        <p class="es-para">${esc(v3.para || '')}</p>
        ${rest.length ? `<div class="es-row">${rest.map((x, k) => stampHTML(x, '" style="--d:' + k)).join('')}</div>` : ''}
        ${parts.miss.length ? `<ul class="es-miss">${parts.miss.map(x => `<li>닿지 못한 결말 <b>${esc(x.n)}</b> — 「${esc(x.stage)}」에서 멈췄다</li>`).join('')}</ul>` : ''}
      </div></div>`;
    } else if (b.k === 'ach') {
      const firstA = parts.achs.filter(a => a.first), oldAll = parts.achs.filter(a => !a.first), oldA = oldAll.slice(0, firstA.length ? 8 : 14); // 한 화면에 몰아넣지 않는다: 처음 얻은 것을 크게, 전에도 얻은 것은 몇 개만. 나머지는 요약 화면에
      el.innerHTML = `<div class="es-achw"><small class="es-cap">이룬 것</small>
        ${parts.mile.length ? `<div class="es-row">${parts.mile.map((x, k) => stampHTML(x, ' sm" style="--d:' + k)).join('')}</div>` : ''}
        ${firstA.length ? `<div class="es-chips new">${firstA.map((a, k) => `<span style="--d:${k + parts.mile.length}"><i>처음</i>${esc(a.n)}</span>`).join('')}</div>` : ''}
        ${oldA.length ? `<div class="es-chips">${oldA.map((a, k) => `<span style="--d:${k + parts.mile.length + firstA.length}">${esc(a.n)}</span>`).join('')}${oldAll.length > oldA.length ? `<span class="etc" style="--d:${oldA.length + parts.mile.length + firstA.length}">그 밖에 여럿</span>` : ''}</div>` : ''}
      </div>`;
    }
    return el;
  }
  async function go(n) {
    if (ended) return;
    if (n >= beats.length) return finish();
    if (n < 0 || n === at) return;
    const back = n < at; at = n; busy = true; root.classList.remove('wait');
    dots.forEach((d, k) => d.className = k < n ? 'on' : k === n ? 'now' : '');
    const old = cur; if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 450); }
    const el = await render(beats[n], back); if (ended || at !== n) return;
    if (!el) return go(n + (back ? -1 : 1));
    cur = el; stage.append(el);
    requestAnimationFrame(() => el.classList.add('in'));
    const dur = beats[n].k === 'end' ? 2600 : beats[n].k === 'ach' ? 1400 + Math.min(parts.achs.length + parts.mile.length, 24) * 90 : beats[n].k === 'cut' && beats[n].c.k === 'arc' ? 1500 : 900;
    setTimeout(() => { if (cur === el && !el.classList.contains('fin')) settle(el); }, dur);
  }
  const next = () => { if (busy && cur) { settle(cur); return; } go(at + 1); };
  const prev = () => { if (busy && cur) settle(cur); go(at - 1); };
  const onKey = ev => { if (ev.key === 'Escape') { ev.preventDefault(); finish(); } else if ([' ', 'Enter', 'ArrowRight', 'ArrowDown', 'PageDown'].includes(ev.key)) { ev.preventDefault(); next(); } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(ev.key)) { ev.preventDefault(); prev(); } };
  const onWheel = ev => { const t = Date.now(); if (t - lastStep < 650 || Math.abs(ev.deltaY) < 25) return; lastStep = t; ev.deltaY > 0 ? next() : prev(); };
  let tx = null; const onTs = ev => { tx = ev.touches[0].clientX; }, onTe = ev => { if (tx == null) return; const dx = ev.changedTouches[0].clientX - tx; tx = null; if (dx > 60) { prev(); ev.preventDefault(); } else if (dx < -60) { next(); ev.preventDefault(); } };
  const onMove = ev => { const r = root.getBoundingClientRect(); root.style.setProperty('--px', ((ev.clientX - r.left) / r.width - 0.5).toFixed(3)); root.style.setProperty('--py', ((ev.clientY - r.top) / r.height - 0.5).toFixed(3)); };
  root.addEventListener('click', ev => { if (ev.target.closest('.es-skip')) { finish(); return; } next(); });
  root.addEventListener('wheel', onWheel, { passive: true }); root.addEventListener('touchstart', onTs, { passive: true }); root.addEventListener('touchend', onTe); root.addEventListener('mousemove', onMove);
  document.addEventListener('keydown', onKey, true);
  RECAP._stop = () => { document.removeEventListener('keydown', onKey, true); root.remove(); };
  root.tabIndex = -1; root.focus({ preventScroll: true });
  go(0);
};
RECAP.stop = function () { if (RECAP._stop) { const f = RECAP._stop; RECAP._stop = null; f(); } };
RECAP.text = function (P, e, v3) {
  const got = RECAP.ends(e).got.map(x => x.n);
  return [`「${v3.title}」 — ${nameText(P)}, ${yr(P.start.y)} ~ ${yr(P.start.y + P.age)}`, v3.para, v3.death, `결말: ${got.join(' · ')}`, '무협 · 한 사람의 일생'].filter(Boolean).join('\n');
};
// 공유: 파일을 받는 브라우저면 웹툰 그림을, 아니면 글을 복사한다
RECAP.share = async function (P, e, v3, canv) {
  const txt = RECAP.text(P, e, v3);
  try {
    const blob = await new Promise(res => RECAP.stripCanvas(canv).toBlob(res, 'image/jpeg', 0.9));
    const file = blob && new File([blob], `muhyub-webtoon-${P.start.y}-${P.age}.jpg`, { type: 'image/jpeg' });
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: v3.title, text: txt }); return '공유했다.'; }
    if (navigator.share) { await navigator.share({ title: v3.title, text: txt }); return '공유했다.'; }
  } catch (x) { if (x && x.name === 'AbortError') return ''; }
  try { await navigator.clipboard.writeText(txt); return '이 생의 이야기를 글로 복사했다.'; } catch (x) { return '이 브라우저는 공유를 받지 않는다. 웹툰으로 내려받으면 된다.'; }
};
})();
