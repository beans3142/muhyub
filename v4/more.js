// 대본 장면의 덧길(2026-12-31 사용자. 수를 채우려고 쓰지 않는다: 2027-01-01). 대본에 둘셋만 있던 물음에, 앞뒤 글을 읽고 손으로 쓴 길을 더한다. 글은 v4/more/*.js
// v4만 읽는다. v2의 대본과 같은 씨앗 생은 그대로다. 있던 결을 키운 길 하나에 다른 결 둘 비중으로 쓴다
//   ?표                 물음의 표. 그 물음에 서 있는 길의 글에서 나온다. node tools/maintenance/choice_gaps.cjs가 앞뒤 글과 함께 뽑아 준다
//   * 새 길             아래 줄이 결과다. 대본과 같은 꼴(말, 지문, ~ 값). 끝나면 다른 길들이 모이는 마디로 저절로 이어진다
//   * [조건] 새 길 -> 마디   조건은 대본의 조건에 모짊·꾀·아이·늙은이·고수·윗자리·말단·머리·다혈·겁쟁이·정많음·의협·장난·냉정·사욕·오만·의리·뒤끝·광신을 더 쓴다. 이어질 마디(끝도 된다)를 따로 적을 수 있다
(function (G) {
'use strict';
const L = G.LIFE, LV = L && L.LEV; if (!LV) return;
const M = L.MORE = { T: {} }, CACHE = new WeakMap(), is = (k, ...l) => { LV.COND[k] = c => l.some(x => L.SITU.is(c.P, x, c.n)); };
is('모짊', '내악함', '나모짊'); is('꾀', '나꾀', '나꾀많음'); is('아이', '아이'); is('늙은이', '늙은이'); is('고수', '고수'); is('윗자리', '윗자리', '문주'); is('말단', '말단'); is('머리', '나머리좋음', '나글눈'); is('다혈', '나다혈', '나성급함'); is('겁쟁이', '나겁', '나겁많은몸'); is('정많음', '나정많음'); for (const k of ['의협', '장난', '냉정', '사욕', '오만', '의리', '뒤끝', '광신']) is(k, '나' + k); /* 성정(v4/heart.js) */
M.code = opts => { let x = 7; for (const ch of opts.map(o => o.t).join('|')) x = (x * 31 + ch.charCodeAt(0)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d) >>> 0; return (x >>> 0).toString(36).padStart(5, '0').slice(-5); };
M.add = text => { let q = null, o = null; for (const raw of text.split('\n')) { const l = raw.trim(); if (!l) continue; if (/^\?[0-9a-z]{5}$/.test(l)) { q = M.T[l.slice(1)] = M.T[l.slice(1)] || []; /* 여러 묶음에 나눠 적으면 이어 붙는다 */ o = null; } else if (l[0] === '*') { const m = l.match(/^\*\s*(?:\[([^\]]+)\]\s*)?(.*?)(?:\s*->\s*(\S+))?$/); q.push(o = { cond: m[1] || null, t: m[2], to: m[3] || null, s: [] }); } else o.s.push(l); } };
// 갈라진 길들이 다시 모이는 마디. 모이지 않으면 끝이다
M.meet = (r, ask) => { const cnt = {}; for (const o of ask.opts) { if (o.to === '끝') continue; let to = '끝'; for (let k = r.label[o.to] + 1, g = 0; k < r.out.length && g++ < 200; k++) { const x = r.out[k]; if (x.k === 'go' && !x.cond) { to = x.to; break; } if (x.k === 'label') { to = x.n; break; } if (x.k === 'ask' || x.k === 'fight') { to = null; break; } } if (to) cnt[to] = (cnt[to] || 0) + 1; } const l = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]; return l && l[0] !== '끝' && l[1] * 2 >= ask.opts.length ? l[0] : '끝'; };
// 덧길을 끼운 대본. 없으면 그대로
M.of = src => { let c = CACHE.get(src); if (c) return c; const r = LV.parse(src); let out = null, label = null, n = 0;
  for (let k = 0; k < r.out.length; k++) { const x = r.out[k], add = x.k === 'ask' && M.T[M.code(x.opts)]; if (!add) continue; if (!out) { out = r.out.slice(); out.push({ k: 'go', cond: null, to: '끝' }); label = Object.assign({}, r.label); }
    const meet = M.meet(r, x), l = add.map(o => { const id = `덧${++n}`, b = LV.parse({ id, play: o.s.join('\n') || '//' }).out; label[id] = out.length; out.push({ k: 'label', n: id }, ...b, { k: 'go', cond: null, to: o.to || meet }); return { cond: o.cond, t: o.t, ck: null, to: id, no: null, more: 1 }; });
    out[k] = Object.assign({}, x, { opts: src.v4 ? x.opts.slice(0, -1).concat(l, x.opts.slice(-1)) : x.opts.concat(l) }); }
  c = out ? { out, label } : r; CACHE.set(src, c); return c; };
})(typeof window !== 'undefined' ? window : globalThis);
