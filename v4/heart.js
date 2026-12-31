// 성정(2026-12-31 사용자: 성정은 어릴 때 더 크게 영향받는다. 부모·어른·주변이 주는 영향의 정도, 그것을 바꾸는 특성, 마교면 광신, 정파면 의와 협, 사파면 제 이득, 살심과 자비가 복합적으로).
// 설계: docs/design/systems/heart.md. 자료(사람·소속·특성·글): v4/heart_book.js. v4만 읽는다(P.walks). v2의 같은 씨앗 생은 그대로다
//  열셋: 기질 일곱(hot 불같음 cold 냉정 sly 꾀 loyal 의리 proud 자존심 timid 겁 grudge 뒤끝)과 품은 뜻 여섯(just 의협 mercy 자비 greed 사욕 zeal 믿음 kill 살심 play 장난기)
//  값은 P.bent.v 한 곳에 있다(engine/events/bent.js). 여기서는 새 갈래를 더하고, 자라는 길을 바꾼다:
//   ① 해마다 곁에 있는 사람과 소속과 고을에서 물든다  ② 고른 길이 값을 움직인다  ③ 겪은 일이 남는다  ④ 어린 날에 자리 잡은 것이 평생의 바탕(seed)이 된다
//  둘이 함께 높으면 겹친 성정이 된다(HEART_MIX). 숫자는 어디에도 보이지 않는다. 바뀐 해에 글 한 줄로 안다
(function (G) {
'use strict';
const L = G.LIFE, B = L && L.BENT, K = G.HEART; if (!B || !K || !L.SITU) return;
const H = L.HEART = {}, T = L.SITU, I = () => L._in, NEW = ['just', 'mercy', 'greed', 'kill', 'play'];
H.KEYS = [...B.GS, ...NEW];
const hash = s => { let x = 7; for (const c of String(s)) x = (x * 31 + c.charCodeAt(0)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d) >>> 0; return (x ^ x >>> 13) >>> 0; }, U = s => hash(s) % 10000 / 10000, cl = (x, a, b) => Math.max(a, Math.min(b, x));
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ''), names = P => new Set((P.traits || []).map(t => t.n)), key = P => P.seed || P.name;
// 어릴수록 무르다. 어른이 되면 굳는다
H.soft = a => a < 7 ? 2.8 : a < 10 ? 2.4 : a < 13 ? 2 : a < 16 ? 1.6 : a < 20 ? 1.25 : a < 30 ? .9 : a < 45 ? .65 : .45;
H.of = P => {
  const b = B.of(P); if (b.h) return b; b.h = { from: {}, said: {}, mix: {}, y: P.year, last: P.year - 1, kills: P.kills || 0, dead: (P.bonds || []).filter(x => x.alive === false).map(x => x.id) };
  if ((P.age || 0) < 15 && !P.traits.some(t => K.KID.some(k => k[0] === t.n)) && P.traits.length < 9) { const u = U(key(P) + '|물드는 결'); let a = 0; for (const [n, p] of K.KID) if ((a += p) > u) { const t = (G.TRAITS_LIFE || []).find(x => x.n === n); if (t) { P.traits.push(Object.assign({}, t)); if (L.TG && L.TG.onGain) L.TG.onGain(P, t); } break; } }
  const has = names(P); for (const k of H.KEYS) { const own = (K.SEED[k] || []).some(n => has.has(n)) ? 40 : 0, s = Math.max(own, b.seed[k] || 0, Math.round(3 + 17 * U(`${key(P)}|${k}`)) + (k === 'play' && P.age < 12 ? 18 : 0) + (k === 'timid' && P.age < 9 ? 10 : 0)); b.seed[k] = s; b.v[k] = Math.max(b.v[k] || 0, s); }
  return b;
};
H.v = (P, k) => (P.walks ? H.of(P).v[k] || 0 : (P.bent && P.bent.v[k]) || 0);
// 뚜렷한가. 아이는 아직 얕아서 조금만 기울어도 드러난다
H.bar = P => (P.age < 10 ? 34 : P.age < 15 ? 40 : 46);
H.has = (P, k) => H.v(P, k) >= H.bar(P);
// ---------- 겹친 성정 ----------
H.mixes = P => K.MIX.filter(m => m.k.every(k => H.v(P, k) >= H.bar(P) + 2)).map(m => [m, Math.min(...m.k.map(k => H.v(P, k)))]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
H.level = (P, id) => { const m = K.MIX.find(x => x.id === id); return m ? Math.min(...m.k.map(k => H.v(P, k))) + 12 : H.v(P, id); };
// ---------- 움직이기 ----------
const OPP = { kill: [['mercy', .5]], mercy: [['kill', .5], ['cold', .3]], just: [['greed', .4]], greed: [['just', .4]], hot: [['timid', .4]], timid: [['hot', .4], ['proud', .2]], cold: [['mercy', .3], ['play', .2]], loyal: [['greed', .2]], sly: [['just', .15]], grudge: [['mercy', .2]] };
const gain = (P, k, src) => { let m = 1; const has = names(P); for (const [ns, o] of K.SWAY) if (ns.some(n => has.has(n))) { if (o[src] != null) m *= o[src]; if (src !== '선택' && o.곁 != null) m *= o.곁; if (o[k] != null) m *= o[k]; } return m; };
H.push = (P, k, n, src, who) => {
  const b = H.of(P), v0 = b.v[k]; if (v0 == null || !n) return 0; const m = gain(P, k, src); if (n > 0) { n = n * (m < 0 ? .5 : m) * (m < 0 ? -1 : 1); n *= n > 0 ? cl((102 - v0) / 60, .1, 1) : 1; }
  b.v[k] = cl(v0 + n, 0, 100); const d = b.v[k] - v0; if (d > 0) { const f = b.h.from[k] = b.h.from[k] || {}, id = src + (who ? '|' + who : ''); f[id] = (f[id] || 0) * .8 + d; for (const [o, r] of OPP[k] || []) b.v[o] = cl(b.v[o] - d * r * .6, 0, 100); }
  else if (m < 0 && n < 0) for (const [o] of OPP[k] || []) b.v[o] = cl(b.v[o] - n * .6, 0, 100); // 거꾸로 배운다
  return d;
};
// ---------- 고른 길 ---------- 무엇을 했는지는 길의 글에 있다. 「죽이지 않는다」의 죽이는 아니다
const NOT = /[가-힣]+지 (않|말|못)[가-힣]*/g;
H.read = t => { const s = plain(t).replace(NOT, ' ').replace(/["“][^"”]*["”]/g, m => (plain(t).length - m.length < 8 ? m : ' ')), o = {}; for (const [re, f] of K.READ) if (re.test(s)) for (const k in f) o[k] = Math.max(o[k] || 0, f[k]); return o; };
H.pick = (P, t, n, extra) => {
  if (!P.walks || (P.age || 0) < 3) return; const b = H.of(P), o = Object.assign(H.read(t), extra || {}), m = H.soft(P.age); let away = null;
  for (const k in o) { for (const [x] of OPP[k] || []) if (b.v[x] >= 62 && o[k] >= 4) away = [k, x]; H.push(P, k, o[k] * m * .8, '선택', n && n.name); }
  // 품은 뜻과 어긋나는 길을 골랐다: 한 번은 마음에 걸린다
  if (away && !(b.h.off > P.year - 3)) { const l = K.AWAY[away.join('>')]; if (l) { b.h.off = P.year; I().say(P, l[hash(`${P.year}|${t}`) % l.length], 'muted', P.month); } }
};
// ---------- 곁의 사람 ---------- 그 사람이 무엇을 보여 주는가. 결(성미)과 어른마다의 됨됨이와 몸담은 곳에서 나온다
const REL = [['어버이', ['아버지', '어머니', '의부', '의모', '양부', '양모']], ['스승', ['스승', '사부']], ['짝', ['배우자', '정인', '혼약']], ['형제', ['형제자매', '의형제', '사촌']], ['벗', ['벗', '친우', '지기']], ['어른', ['친척', '사문 어른', '사숙', '사백', '사조']], ['동문', ['사형', '사저', '사제', '사매', '동료', '동기']]];
H.rel = n => { const r = n.rels || []; for (const [k, l] of REL) if (r.some(x => l.includes(x))) return k; return (n.bond || 0) >= 45 ? '벗' : null; };
const BY = { 어버이: [1, .9, .6, .3, .12, .05], 스승: [.6, .9, .9, .8, .45, .2], 형제: [.4, .4, .3, .2, .1, .05], 벗: [.2, .4, .65, .5, .25, .12], 어른: [.35, .4, .3, .2, .1, .04], 동문: [.2, .3, .4, .35, .2, .1], 짝: [0, 0, 0, .35, .4, .3], 소속: [.45, .6, .7, .7, .45, .25], 고을: [.3, .3, .2, .12, .06, .03] };
const at = a => a < 7 ? 0 : a < 13 ? 1 : a < 16 ? 2 : a < 20 ? 3 : a < 30 ? 4 : 5;
const side = P => { try { const r = T.me(P).결; if (r) return r; const e = L.LAND && L.LAND.side(P, P.place); return e ? { 정: 'sect', 사: 'gang', 마: 'cult' }[e.k || e.편] || '' : ''; } catch (e) { return ''; } };
H.npc = (P, n) => {
  const o = {}, put = f => { for (const k in f) o[k] = f[k] < 0 ? (o[k] ? o[k] * .7 : f[k]) : Math.max(o[k] || 0, f[k]); }; put(K.PERSONA[L.PS ? L.PS.base(n) : '느긋'] || {});
  const r = H.rel(n), sd = side(P); if (r === '어버이' || r === '스승' || r === '어른') { let l = K.ELDER.map(e => [e, e.w * ((e.in || {})[sd] || 1)]), u = U(`${key(P)}|${n.id || n.name}|됨됨이`) * l.reduce((a, x) => a + x[1], 0); for (const [e, w] of l) if ((u -= w) <= 0) { put(e.f); o.way = e.id; break; } }
  if (n.fid && K.HOUSE[n.fid]) for (const k in K.HOUSE[n.fid]) o[k] = Math.max(o[k] || 0, K.HOUSE[n.fid][k] * .8); return o;
};
H.house = P => { const m = P.member; if (m && K.HOUSE[m.fid]) return K.HOUSE[m.fid]; return K.SIDE[side(P)] || null; };
const word = n => { const r = n.rels || []; return r.includes('아버지') ? '아버지' : r.includes('어머니') ? '어머니' : r.some(x => /스승|사부/.test(x)) ? '스승님' : n.name || '그 사람'; };
// ---------- 해마다 ----------
H.year = P => {
  const b = H.of(P), h = b.h, y = P.year; if (h.last >= y) return; h.last = y; if (P.age < 3) return; const i = at(P.age), m = H.soft(P.age), was = Object.assign({}, b.v), add = {}, tot = {};
  const pull = (f, w, src, who) => { for (const k of H.KEYS) { const t = f[k]; if (t == null) continue; const d = t < 0 ? -b.v[k] * .06 * w * m : w < 0 ? -b.v[k] * .05 * -w * m : Math.max(0, t - b.v[k]) * .085 * w * m; if (!d) continue; (add[k] = add[k] || []).push([d, src, who]); tot[k] = (tot[k] || 0) + Math.abs(d); if (w < 0 && t > 0) for (const [o] of OPP[k] || []) { (add[o] = add[o] || []).push([Math.max(0, 55 - b.v[o]) * .05 * -w * m, '반발', who]); } } };
  for (const n of P.bonds || []) { if (n.alive === false || n.captive || n.missing || n === P) continue; const r = H.rel(n); if (!r) continue; const near = n.apart || n.far ? .15 : r === '벗' || r === '동문' ? .8 : !n.home || n.home === P.place ? 1 : .35, bd = n.bond || 0, tie = bd <= -20 ? -.7 : cl(bd / 55, .15, 1.25); pull(H.npc(P, n), BY[r][i] * near * tie * (r === '어버이' ? .75 : .6), r, word(n)); }
  { const f = H.house(P); if (f) pull(f, BY[P.member ? '소속' : '고을'][i], P.member ? '소속' : '고을', ''); }
  for (const k in add) { const lim = 5.5 * m, s = tot[k] > lim ? lim / tot[k] : 1; for (const [d, src, who] of add[k]) d < 0 ? (b.v[k] = cl(b.v[k] + d * s * Math.abs(gain(P, k, src)), 0, 100)) : H.push(P, k, d * s, src === '짝' || src === '어른' || src === '반발' ? (src === '반발' ? '반발' : '어른') : src, who); }
  // 겪은 일
  { const dk = (P.kills || 0) - (h.kills || 0); h.kills = P.kills || 0; if (dk > 0) { H.push(P, 'kill', Math.min(12, dk * 4), '겪음'); H.push(P, 'cold', Math.min(6, dk * 2), '겪음'); }
    const g = (P.bonds || []).filter(n => n.alive === false && !h.dead.includes(n.id)); for (const n of g) { h.dead.push(n.id); const r = H.rel(n); if (!r || r === '동문' || r === '어른') continue; const hit = /칼|베|죽임|살해|습격|독|맞아|싸움|전쟁/.test(n.cause || ''); if (hit) { H.push(P, 'grudge', 9 * Math.min(2, m), '겪음', word(n)); H.push(P, 'kill', 5 * Math.min(2, m), '겪음', word(n)); } else H.push(P, 'mercy', 4, '겪음', word(n)); }
    if ((P.hurt || 0) >= 2) H.push(P, 'timid', 3, '겪음'); if (P.captivity || P.jail) H.push(P, 'grudge', 7, '겪음'); if (P.age < 15 && (P.wealth || 0) < 1) H.push(P, 'greed', 1.5 * m, '겪음'); }
  // 어린 날에 자리 잡은 것이 바탕이 되고, 어른이 되면 바탕 쪽으로 조금씩 되돌아간다
  const root = P.age < 15 ? .3 : P.age < 20 ? .12 : .03, home = P.age < 15 ? .02 : P.age < 20 ? .05 : .08; for (const k of H.KEYS) { if (k === 'play' && P.age >= 12 && P.age < 20) b.seed[k] = Math.max(8, b.seed[k] - 1.5); b.seed[k] += (b.v[k] - b.seed[k]) * root; b.v[k] += (b.seed[k] - b.v[k]) * home; }
  h.was = h.was || was; traits(P, b); tell(P, b); h.was = Object.assign({}, b.v);
};
// 일흔을 넘으면 그 이름으로 불릴 만한 특성이 붙고, 스물다섯 아래로 식으면 떨어진다. 아이에게는 붙이지 않는다
const traits = (P, b) => { const X = I(), has = names(P); if (P.age < 13) return; let done = b.gaveY > P.year - 3;
  for (const m of H.mixes(P)) if (!done && m.trait && !has.has(m.trait) && Math.min(...m.k.map(k => b.v[k])) >= 62) { if (X.gainTrait(P, m.trait, m.say)) { b.gave.push(m.trait); b.gaveY = P.year; b.h.mix[m.id] = P.year; done = true; } }
  for (const k of H.KEYS) { const rep = K.TRAIT[k] || (G.BENT_TRAIT || {})[k]; if (!rep) continue; if (!done && b.v[k] >= 72 && !has.has(rep[0]) && !(K.SEED[k] || []).some(n => has.has(n))) { if (X.gainTrait(P, rep[0], rep[1])) { b.gave.push(rep[0]); b.gaveY = P.year; b.h.said[k] = P.year; done = true; } } else if (b.v[k] < 25 && b.gave.includes(rep[0]) && has.has(rep[0])) { P.traits = P.traits.filter(t => t.n !== rep[0]); b.gave = b.gave.filter(n => n !== rep[0]); X.say(P, K.COOL[k] || '예전 같으면 참지 못했을 일을 이제는 그냥 넘긴다.', 'muted', P.month); } }
};
// 알리는 글: 새 갈래가 뚜렷해진 해에 한 줄. 누구에게서 왔는지가 글에 있다
const tell = (P, b) => { const h = b.h, bar = H.bar(P); if (P.age < 5 || h.told > P.year - 2) return;
  for (const m of H.mixes(P)) if (!h.mix[m.id] && P.age >= 10) { h.mix[m.id] = P.year; h.told = P.year; I().say(P, m.say, 'muted', P.month); return; }
  const up = H.KEYS.filter(k => b.v[k] >= bar && (h.was[k] || 0) < bar && !(h.said[k] > P.year - 8)).sort((x, y) => b.v[y] - h.was[y] - (b.v[x] - h.was[x])); for (const k of up) { const f = Object.entries(h.from[k] || {}).sort((x, y) => y[1] - x[1])[0]; if (!f) continue; const [src, who] = f[0].split('|'), g = { 스승: '어른', 어버이: '어른', 형제: '어른', 짝: '벗', 동문: '벗', 고을: '소속' }[src] || src, l = (K.LINE[k] || {})[g] || (K.LINE[k] || {}).선택; if (!l) continue; h.said[k] = h.told = P.year; I().say(P, l.replace(/\{n(?:\|([가-힣]+))?\}/g, (x, j) => { const w = who || '그 사람'; return !j ? w : j === '도' ? w + j : I().J(w, j); }), 'muted', P.month); return; }
};
// ---------- 옛 층에 잇기 ---------- 걷는 생에서만 새 길로 자란다
{ const feed0 = B.feed, year0 = B.year; B.feed = function (P, c, n) { if (!P.walks) return feed0.apply(this, arguments); if (P.auto) H.pick(P, c && c.t, n); }; B.year = function (P) { return P.walks ? H.year(P) : year0.apply(this, arguments); }; }
// 처지 조건(engine/events/situ.js): 옛 이름은 특성이나 값 가운데 하나로 열리고, 새 이름을 더한다
{ const C = T.COND, or = (n, f) => { const o = C[n]; C[n] = (P, x) => !!(o && o(P, x)) || !!P.walks && f(P); }; for (const [n, k] of Object.entries({ 나다혈: 'hot', 나냉정: 'cold', 나꾀: 'sly', 나의리: 'loyal', 나오만: 'proud', 나겁: 'timid', 나뒤끝: 'grudge', 나모짊: 'kill', 나정많음: 'mercy', 나의협: 'just', 나자비: 'mercy', 나사욕: 'greed', 나광신: 'zeal', 나살심: 'kill', 나장난: 'play' })) or(n, P => H.has(P, k)); for (const m of K.MIX) C['겹' + m.id] = P => !!P.walks && m.k.every(k => H.v(P, k) >= H.bar(P) + 2); }
// 뽑기의 무게(engine/events/pool.js): 그 길의 뜻이 내 성정에 가까울수록 앞에 선다
{ const O = L.POOL; if (O) { const w0 = O.weight; O.weight = function (P, n, k) { let w = w0.apply(this, arguments); if (P.walks && K.KIND[k]) { const x = Math.max(...K.KIND[k].map(a => H.v(P, a))); w *= x >= H.bar(P) ? 1 + (x - 20) / 28 : 1; } return w; }; } }
// 대응 층(engine/cultivation/repertoire.js)의 뉘앙스가 기대는 갈래. 뚜렷한 성정이면 그 수를 앞세우는 몫
H.fam = (P, f) => { const l = K.FAM[f]; if (!l) return 0; const x = Math.max(...l.map(k => H.v(P, k))); return x >= H.bar(P) ? .4 + (x - 40) / 50 : 0; };
H.top = P => H.KEYS.map(k => [k, H.v(P, k)]).sort((a, b) => b[1] - a[1]);
})(typeof window !== 'undefined' ? window : globalThis);
