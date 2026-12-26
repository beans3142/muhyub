// 어느 고을에서나 날 수 있게 쓴 사건을 지금 있는 고을의 실제 자리에 잇는다(2026-12-26). 자리는 v2/engine/site.js, 설계 docs/land.md 「기존 사건과 자리」.
//  이름    그 고을에 객잔이 서 있으면 그 객잔의 이름으로 나온다. 처음 들르는 자리면 누가 꾸리고 누가 뒤를 보는지 한 줄을 앞에 적는다
//  바꿈    그 자리가 없는 고을이면 작은 고을에 있을 만한 것으로 바뀐다. 받침이 같은 낱말만 써서 뒤의 조사가 틀어지지 않는다
//  막음    물이 없는 고을에서는 나루와 부두의 일이, 기루가 없는 고을에서는 기루의 일이 나지 않는다
(function (G) {
'use strict';
const LIFE = G.LIFE, A = LIFE && LIFE.LAND, DIR = LIFE && LIFE.DIR; if (!A || !A.here || !DIR) return;
const E = LIFE.SITEV = {}, I = () => LIFE._in, place = id => G.PLACES2[id], on = P => P && P.v2 && P.world && P.world.v2 && place(P.place) && A.map().at[P.place];
const st = P => P.v2.sitev = P.v2.sitev || { seen: {}, y: -9 };
const NAMED = ['객잔', '주루', '찻집', '기루', '약방', '무관', '표국', '의방'], SWAP = { 객잔: '주막', 약방: '약장수 집', 도박장: '노름방' };
// 앞말이 이 꼴일 때만 이름을 넣는다. 「낡은 객잔」「어느 객잔」처럼 다른 곳을 꾸미는 말이 앞에 있으면 그대로 둔다
const HEAD = /(^|[.!?"”\n]\s*|(?:나는|고을|장터|장터의|거리의|큰길의|읍내|읍내의|아침|저녁|밤|새벽|날|(?:[가-힣]+(?:이|가|을|를|에|에서|와|과|고|다가|며|서))) )(객잔|주루|찻집|기루|약방|무관|표국)(?=(?:에|에서|의|으로|로|은|는|이|가|을|를|도|앞|뒤|안|문|마당|주인|아래층|이층)|[ ,.])/;
const elsewhere = (P, t) => { const here = place(P.place).n; for (const id in G.PLACES2) { const n = G.PLACES2[id].n; if (n !== here && n.length >= 2 && t.includes(n)) return true; } return false; };
// 고을에 그 자리가 있나. 마을에 딸린 자리까지 본다
const find = (P, n) => A.site(P, P.place, n) || A.map().at[P.place].vil.map(v => A.site(P, v, n)).find(Boolean) || null;
E.find = (P, n) => on(P) ? find(P, n) : null;
const full = s => s.name.endsWith(s.n) ? s.name : `${s.name} ${s.n}`;
function intro(P, s) { // 처음 들르는 자리의 한 줄. 두 해에 한 번을 넘기지 않는다
  const T = st(P), k = s.at + s.n; if (T.seen[k] || !s.run || P.year - T.y < 2) return ''; T.seen[k] = T.y = P.year; const J = I().J;
  return `${J(full(s), '은는')} ${place(s.town).n}에서 ${J(s.run.n, '이가')} 꾸리는 곳이다.${s.by ? ` 뒤는 ${J(s.by.n === '관' ? '관아' : s.by.n, '이가')} 봐준다고 했다.` : s.state ? ` 요즘 ${s.state}고 했다.` : ''}\n`;
}
function bind(P, t) { // 글 하나. {t 바뀐 글, s 이어진 자리}
  let s = null; const m = t.match(HEAD); if (m) { s = find(P, m[2]); if (s && !t.includes(s.name)) { const i = m.index + m[1].length; t = t.slice(0, i) + full(s) + t.slice(i + m[2].length); } }
  for (const n in SWAP) if (t.includes(n) && !find(P, n)) t = t.replace(new RegExp(`(^|[^가-힣])${n}`, 'g'), `$1${SWAP[n]}`);
  return { t, s };
}
E.bind = bind;
E.show = function (P, q) {
  if (!on(P) || !q || q.talk && q.talk.ev /* 주연과 사이드 스토리는 제 무대가 따로 있다 */ || /산 아래 약방|맡은|문중|우리 (객잔|약방|표국|무관)/.test(q.text || '') || q.input || q.notice || q._site || P.jail || P.captivity) return q; const beats = q.talk && q.talk.beats, text = typeof q.text === 'string' ? q.text : null; if (text == null && !beats) return q;
  const all = (text || '') + (beats ? beats.map(b => b && b.t || '').join(' ') : ''); if (!NAMED.some(n => all.includes(n)) && !Object.keys(SWAP).some(n => all.includes(n)) || elsewhere(P, all)) return q;
  const o = Object.assign({}, q, { _site: 1 }); let hit = null; const sw = x => typeof x === 'string' ? Object.keys(SWAP).reduce((a, n) => a.includes(n) && !find(P, n) ? a.replace(new RegExp(`(^|[^가-힣])${n}`, 'g'), `$1${SWAP[n]}`) : a, x) : x;
  if (text != null) { const r = bind(P, text); hit = r.s; const boss = q.who && /주인|행수|관주|국주/.test(q.who.role || '') || /주인 [가-힣]{2,4}[이가은는의]/.test(text); o.text = (hit && !boss ? intro(P, hit) : '') + r.t; }
  if (beats) { let done = false; o.talk = Object.assign({}, q.talk, { beats: beats.map(b => { if (!b || typeof b.t !== 'string') return b; if (done) return Object.assign({}, b, { t: sw(b.t) }); const r = bind(P, b.t); if (r.s) { done = true; hit = hit || r.s; } return r.t === b.t ? b : Object.assign({}, b, { t: r.t }); }) }); }
  if (Array.isArray(q.options)) o.options = q.options.map(x => Array.isArray(x) ? x : x && typeof x.t === 'string' ? Object.assign({}, x, { t: sw(x.t) }) : x);
  if (hit) { st(P).n = (st(P).n || 0) + 1; o.site = hit.n; } return o;
};
const show0 = DIR.show; DIR.show = (P, q) => E.show(P, show0(P, q));

// ---------- 그 땅에서 날 수 없는 일 ----------
const wet = P => A.ter(P.place).some(x => ['강', '호수', '바다'].includes(x)) || A.has(P, P.place, '부두') || !!find(P, '나루터') || !!find(P, '고깃배 나루');
const KEY = new WeakMap(), need = t => { let k = KEY.get(t); if (k == null) { const s = typeof t.s === 'string' ? t.s : Array.isArray(t.s) ? t.s.join(' ') : ''; k = /나루|부두|선착장|포구/.test(s) ? '물' : /기루|기방/.test(s) ? '기루' : ''; KEY.set(t, k); } return k; };
E.ok = (P, t) => { if (!on(P)) return true; const k = need(t); return k === '물' ? wet(P) : k === '기루' ? !!find(P, '기루') : true; };
})(typeof window !== 'undefined' ? window : globalThis);
