// 연의 공용: 상황 대본(cast.js)을 만화 컷 목록으로 바꾼다. 세 판(쪽·웹툰·한 컷)이 같은 컷을 각자 배치한다.
// 컷 하나 = { k, b, bg, html, sfx:[...], fx(타격 연출 대상), speed, dash, halt, choices }
// 게임이 보낸 싸움(?live)은 명세를 받은 뒤 YEON_MAKE(C)로 만든다. 그림 이름 대신 주소가 오면 그대로 쓴다
window.YEON_MAKE = C => {
const IMG = n => /[/.]/.test(n) ? n : CAST.img(n), BG = n => !n ? '' : /[/.]/.test(n) ? n : CAST.bg(n);
const M = {}; [...C.ally, ...C.foe].forEach(m => M[m.id] = m);
C.beats.forEach(b => { if (b.ally) M[b.ally.id] = b.ally; if (b.foe) M[b.foe.id] = b.foe; });
const isFoe = id => C.foe.some(m => m.id === id) || C.beats.some(b => b.foe && b.foe.id === id);
const named = side => (side === 'ally' ? C.ally : C.foe).filter(m => !m.mob);
const crowd = side => (side === 'ally' ? C.ally : C.foe).find(m => m.mob);
const ME = (C.ally.find(m => m.id === 'me') || {}).img || 'P_m2_2_huashan';

// ---- 그림 조각 (칸 대비 %)
const art = (n, x, y, h, o = {}) => {
  const tf = `${o.flip ? 'scale:-1 1;' : ''}${o.rot ? `rotate:${o.rot}deg;` : ''}`;
  const g = o.ghost ? `<img class="art ghost" src="${IMG(n)}" alt="" style="left:${x - o.ghost}%;top:${y}%;height:${h}%;${tf}"><img class="art ghost" src="${IMG(n)}" alt="" style="left:${x - o.ghost / 2}%;top:${y}%;height:${h}%;opacity:.4;${tf}">` : '';
  return g + `<img class="art${o.cls ? ' ' + o.cls : ''}" src="${IMG(n)}" alt="" style="left:${x}%;top:${y}%;height:${h}%;${tf}">`;
};
const who = (id, x, y, h, o = {}) => {
  const m = id === 'me' ? (M.me && M.me.img ? M.me : { img: ME }) : M[id]; if (!m) return '';
  // 게임이 보낸 키 비율(hs, 가장 큰 사람 1): 발 위치는 두고 키만 줄인다
  if (!m.mob) { const k = m.hs || 1; return art(m.img, x, y + h * (1 - k), h * k, o); }
  const off = [[0, 6, .9], [16, 0, 1], [32, 8, .88], [8, -6, .74], [24, -8, .72]];
  return m.mob.map((n, i) => art(n, x + off[i][0] * h / 100, y + off[i][1], h * off[i][2], { flip: i % 2 ? 0 : o.flip, rot: o.rot })).reverse().join('');
};
const nar = t => `<p class="nar">${t}</p>`;
const bub = (t, x, y, o = {}) => `<p class="bub${o.shout ? ' shout' : ''}" style="--x:${x}%;--y:${y}%;--tx:${o.tx || 30}%">${t}</p>`;
// 효과음: 크기 단계(1 큰 / 2 중간 / 3 작은), 붉은 먹, 늦게 터지기
const sfx = (t, x, y, r = -8, o = {}) => `<b class="sfx s${o.sz || 1}${o.red ? ' red' : ''}${o.out ? ' out' : ''}" style="--x:${x}%;--y:${y}%;--r:${r}deg;--dl:${o.dl || 0}ms">${t}</b>`;
const blood = (x, y, w = 240, rot = -12) => `<i class="blood" style="--bx:${x}%;--by:${y}%;--bw:${w}px;--br:${rot}deg"></i>`;
const qi = deg => `<i class="qi" style="--qa:${deg}deg"></i>`;
const move = (n, s) => `<p class="move">${n}${s ? `<small>${s}</small>` : ''}</p>`;
const fxt = h => `<span class="fxt">${h}</span>`;
const nm = id => id === 'me' ? ((C.ally.find(m => m.id === 'me') || {}).n || '나') : M[id] ? M[id].n : '';

// ---- 효과음 고르기: 무공 갈래와 연출 종류를 따른다
const BLUNT = /[권장지풍]$/;
function sounds(b) {
  const k = b.fx || (BLUNT.test(b.art || '') ? 'fist' : 'slash');
  if (b.soft === 'block') return [['채앵!', 1, 0], ['끼기긱', 3, 0]];
  if (b.soft === 'evade') return [['휙!', 1, 0], ['스윽', 3, 0]];
  if (b.soft === 'parry') return [['차앙—', 1, 0], ['스르륵', 3, 0]];
  if (b.k === 'maim') return [['우드득!', 1, 1], ['크윽…', 3, 0]];
  if (b.k === 'fall') return [['서걱!', 1, 0], ['털썩', 2, 0]];
  if (k === 'split') return [['서걱—', 1, 0], ['촤악!', 2, 1]];
  if (k === 'hole') return [['퍼엉!', 1, 1], ['우직', 3, 0]];
  if (k === 'fist') return [['콰앙!', 1, 0], ['쿠웅', 2, 0]];
  if (k === 'marks') return [['차차창!', 1, 0], ['쉬쉬쉭', 2, 0], ['촥', 3, 1]];
  if (b.k === 'hurt') return [['퍽!', 1, 1], ['윽', 3, 0]];
  return [['쉭!', 1, 0], ['챙', 3, 0]];
}
const SFXS = ss => ss.map((s, i) => sfx(s[0], [36, 70, 8][i] ?? 50, [6, 58, 70][i] ?? 40, [-12, 8, -4][i] ?? 0, { sz: s[1], red: s[2], dl: i * 260 })).join('');

// ---- 사건 한 컷
function cut(b) {
  const bg = C.bg, mobT = M[b.to] && M[b.to].mob, mobA = M[b.who] && M[b.who].mob;
  if (['hit', 'hurt', 'maim', 'fall'].includes(b.k)) {
    const foeAtk = isFoe(b.who), ss = sounds(b);
    let html;
    if (b.k === 'maim') html = fxt(who(b.to, 18, -6, 190, { rot: -6 })) + who(b.who, 58, 4, 130, { flip: 1, cls: 'dim' }) + blood(26, 30, 300, -10);
    else if (b.k === 'fall') html = who(b.who, 6, 2, 136, { rot: -6, ghost: 14 }) + fxt(who(b.to, 52, 34, 92, { flip: 1, rot: 64 })) + blood(56, 36, 280, 18);
    else if (foeAtk) html = fxt(who(b.to, 4, 18, mobT ? 84 : 112, { rot: b.soft ? -4 : -14 })) + who(b.who, mobA ? 40 : 42, mobA ? 18 : 2, mobA ? 90 : 140, { flip: 1, rot: 8, ghost: mobA ? 0 : -12 }) + (b.soft ? '' : blood(16, 30, 260, 14));
    else html = who(b.who, mobA ? 0 : 6, mobA ? 18 : 2, mobA ? 90 : 140, { rot: -8, ghost: mobA ? 0 : 12 }) + fxt(who(b.to, 58, 20, mobT ? 84 : 112, { flip: 1, rot: b.soft ? 4 : 14 })) + (b.soft ? '' : blood(62, 30, 260, -14));
    return { k: b.k, b, bg, dash: b.k === 'hit' || b.k === 'fall', speed: b.k === 'hurt' ? [60, 40] : null, fx: !b.soft, impact: b.soft ? 0 : 1,
      html: html + (b.art ? qi(foeAtk ? 210 : 150) : '') + SFXS(ss) + (b.art ? move(b.art, nm(b.who)) : '') + nar(b.s) };
  }
  if (b.k === 'join' || b.k === 'cut') { const id = (b.ally || b.foe).id, mob = M[id].mob;
    return { k: b.k, b, bg, speed: [50, 50], html: who(id, mob ? 10 : 18, mob ? 14 : 0, mob ? 96 : 150, { flip: b.k === 'cut' ? 1 : 0, ghost: mob ? 0 : 16 }) + sfx(b.k === 'cut' ? '쿠웅!' : '타앗!', 58, 10, -8, { red: b.k === 'cut' }) + sfx(b.k === 'cut' ? '스윽' : '휙', 74, 62, 6, { sz: 3 }) + nar(b.s) }; }
  if (b.k === 'swap') return { k: b.k, b, bg, clip: 'polygon(0 0, 100% 0, 100% 100%, 6% 100%)', html: who(b.who, 4, 4, 120) + who(b.to, 56, 6, 116, { flip: 1 }) + sfx('!!', 46, 6, 0, { red: 1 }) + sfx('스윽', 70, 70, 4, { sz: 3 }) + nar(b.s) };
  if (b.k === 'grow') return { k: b.k, b, speed: [40, 38], html: art(ME, 8, -22, 320) + '<p class="move gold">간파<small>깨달음</small></p>' + sfx('…!', 66, 12, 0, { sz: 2 }) + nar(b.s) };
  if (b.k === 'flee') return { k: b.k, b, bg, speed: [10, 50], html: who(b.who, 30, 14, 110, { ghost: 18 }) + (b.who === 'me' && M.sh ? who('sh', 52, 18, 104, { ghost: 14 }) : '') + sfx('휘이익—', 4, 10, -4) + sfx('타닥 타닥', 62, 72, 4, { sz: 3 }) + nar(b.s) };
  return { k: 'war', b, bg, html: (crowd('ally') ? who(crowd('ally').id, 0, 34, 70) : '') + (crowd('foe') ? who(crowd('foe').id, 56, 34, 70, { flip: 1 }) : '') + (b.who ? who(b.who, 22, 4, 96) : '') + (b.to ? who(b.to, 58, 4, 96, { flip: 1 }) : '') + sfx('둥— 둥—', 36, 6, -6) + sfx('와아아—', 4, 74, -3, { sz: 2 }) + nar(b.s) };
}
// ---- 고비: 이미 싸움 중이므로 공격·방어·회피
function halt(b) {
  const t = nm(b.to), ch = b.k === 'flee'
    ? [['회피', '숲으로 꺾는다', '길을 잃을 수 있다'], ['방어', '돌아서서 막는다', '동료가 먼저 빠진다'], ['회피', '숨어서 지나보낸다', '들키면 끝이다']]
    : [['공격', `${b.art || '칼'} — ${t}`, b.k === 'fall' ? '끝을 낸다' : '빈틈을 친다'], ['방어', '한 수 받아 흘린다', '안전하다 · 얻는 것이 적다'], ['회피', '반 걸음 물러선다', '숨을 고른다']];
  return { k: 'halt', b, bg: C.bg, halt: 1, html: art(ME, 46, -4, 210) + nar(b.k === 'flee' ? '뒤가 비었다. 어떻게 할까.' : `${t}의 숨이 바뀐다. 어떻게 할까.`) + '<b class="halt">고비</b>' + sfx('두근', 8, 44, -6, { sz: 3 }),
    choices: ch.map(c => ({ cat: c[0], t: c[1], s: c[2] })) };
}
// 고른 수에 따라 결과 컷의 첫 문장이 달라진다
function result(b, cat) {
  const c = cut(b); if (cat === '방어') c.html = c.html.replace('<p class="nar">', '<p class="nar">한 수 받아 흘린 뒤 — '); if (cat === '회피' && b.k !== 'flee') c.html = c.html.replace('<p class="nar">', '<p class="nar">반 걸음 물러섰다가 — '); return c;
}
function opening() {
  const fn = named('foe'), fm = crowd('foe'), an = named('ally').filter(m => m.id !== 'me'), am = crowd('ally');
  let w = fn.map((m, i) => who(m.id, (fn.length === 1 ? 40 : 30) + i * 22, 10 + (i % 2) * 6, fn.length === 1 ? 140 : 112, { flip: 1 })).join('');
  if (fm) w = who(fm.id, 52, 30, 74, { flip: 1 }) + w;
  const out = [{ k: 'open', bg: C.bg, wide: 1, html: art(ME, 2, 14, 100) + w + nar(`${C.place}. ${C.line}`) + sfx(fn.length + (fm ? 1 : 0) > 1 ? '와아아—' : '…', 4, 66, -6, { sz: 2 }) + sfx('휘잉', 70, 8, 4, { sz: 3 }) }];
  if (an.length || am) out.push({ k: 'allies', bg: C.bg, html: (am ? who(am.id, 2, 30, 74) : '') + an.map((m, i) => who(m.id, 10 + i * 40, 8, 108, { flip: i % 2 })).join('') + nar(an.map(m => m.n).concat(am ? [am.n] : []).join(', ') + ' — 곁에 선 사람들.') });
  return out;
}
// 대본 순서: 여는 컷 → 사건 컷 … 내 차례는 고비 컷(그 뒤 결과 컷은 고른 뒤에 만든다)
function script() {
  const s = opening().map(c => ({ c }));
  C.beats.forEach(b => { const mine = b.who === 'me' && ['hit', 'fall', 'flee'].includes(b.k); s.push(mine ? { halt: halt(b), b } : { c: cut(b) }); });
  return s;
}
// ---- 기록: 끝난 싸움을 컷 묶음으로 남긴다
const KEY = 'yeonui-log';
const log = { cur: [], add(c) { this.cur.push(c); }, save() { try { const all = JSON.parse(localStorage.getItem(KEY) || '[]'); all.unshift({ t: C.t || (window.CAST && CAST.key) || '', place: C.place, at: new Date().toLocaleString('ko-KR'), cuts: this.cur.map(c => ({ html: c.html, bg: c.bg })) }); localStorage.setItem(KEY, JSON.stringify(all.slice(0, 12))); } catch (e) {} },
  all() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } } };
// 전체 보기·기록 창: 지금까지의 컷을 세로로 이어 읽는다. 지난 싸움도 고를 수 있다.
function openLog(tab = 'now') {
  let box = document.querySelector('.ylog'); if (!box) { box = document.createElement('div'); box.className = 'ylog'; document.body.appendChild(box); }
  const past = log.all();
  const list = tab === 'now' ? log.cur : (past[+tab] || { cuts: [] }).cuts;
  box.innerHTML = `<div class="ylog-in"><header><button data-t="now" class="${tab === 'now' ? 'on' : ''}">이번 싸움</button>${past.map((p, i) => `<button data-t="${i}" class="${tab === String(i) ? 'on' : ''}">${p.place} · ${p.at.split(' ').slice(3).join(' ') || p.at}</button>`).join('')}<button class="x" aria-label="닫기">닫기</button></header>
    <div class="ylog-strip">${list.length ? list.map(c => `<div class="panel in ylog-cut">${c.bg ? `<i class="bgart" style="--bg:url(${BG(c.bg)})"></i>` : ''}${c.html.replace(/<div class="choices">[\s\S]*?<\/div>/, '')}</div>`).join('') : '<p class="ylog-none">아직 남은 컷이 없다.</p>'}</div></div>`;
  box.hidden = false; box.querySelector('.x').onclick = () => box.hidden = true;
  box.querySelectorAll('header button[data-t]').forEach(b => b.onclick = () => openLog(b.dataset.t));
}
return { C, M, isFoe, script, cut, halt, result, opening, log, openLog, art, who, sfx, nar, IMG, BG, nm };
};
window.YEON = window.CAST && CAST.cur ? YEON_MAKE(CAST.cur) : null;
