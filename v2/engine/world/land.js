// 땅의 겹(2026-12-26 사용자: 마을을 쫙 깔고 그 위에 상회나 소문파 같은 세력을 하나씩 심는다). 자료 v2/data/land.js, 설계 docs/design/world/land.md.
// 붙박이 땅(마을·험한 자리·구역·길)은 어느 생에서나 같다. 누가 힘을 쓰는지는 생의 씨앗으로 셈하므로 저장하지 않는다. 살면서 바뀐 것만 P.v2.land에 남는다.
//   한 겹씩 심는 차례: 땅 → 생업 → 관 → 큰 세력의 직할 → 돈(상회) → 작은 무력(무관·소문파) → 어둠(방회·산채) → 연줄(속가·지부) → 형편과 묵은 일
(function (G) {
'use strict';
const D = G.LAND, LIFE = G.LIFE, V2 = G.V2, R = LIFE && LIFE.REACH; if (!D || !R) return;
const A = LIFE.LAND = {}, I = () => LIFE._in, place = id => G.PLACES2[id];
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { const c = s.codePointAt(i); if (c > 65535) i++; h = Math.imul(h ^ c, 16777619); } h >>>= 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const of = (l, s) => l[Math.floor(hash(s) * l.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
A.hash = hash;
const wof = (o, s) => { const e = Object.entries(o), t = e.reduce((a, x) => a + x[1], 0); let r = hash(s) * t; for (const [k, v] of e) if ((r -= v) < 0) return k; return e[0][0]; };

// ---------- 붙박이 땅 ----------
let MAP = null;
const TOWN = new Set(['성', '진', '관문']);
A.isTown = id => !!place(id) && TOWN.has(place(id).t);
const quarters = id => {
  const p = place(id), q = []; if (!TOWN.has(p.t) && !['새외', '섬'].includes(p.t)) return q;
  q.push('시장거리', '객잔거리', '뒷골목'); if (p.t !== '진') q.push('관아앞');
  for (const [k, l] of [['상가', D.TRADE], ['바다항구', D.PORT_SEA], ['강나루', D.PORT_RIVER], ['기루거리', D.PLEASURE], ['전장거리', D.BANK], ['공방골목', D.CRAFT], ['서원거리', D.SCHOOL], ['군영', D.CAMP]]) if (l.includes(id)) q.push(k);
  if (p.t === '관문' && !q.includes('군영')) q.push('군영'); if (D.HOLY[id] || hash(id + '절') < 0.3) q.push('절앞거리');
  return q;
};
A.map = function () {
  if (MAP) return MAP;
  const vil = {}, wild = {}, at = {}, used = {}, ids = Object.keys(G.PLACES2).filter(k => k !== 'heidian'); // 흑점은 도시마다 하나씩 있는 가게라 땅이 아니다
  for (const id of ids) {
    const p = place(id), T = at[id] = { vil: [], wild: [], q: quarters(id), road: [], spirit: D.SPIRIT.includes(id), holy: D.HOLY[id] || null, dire: D.DIRE.includes(id) }, seen = used[p.r] = used[p.r] || new Set();
    const n = { 성: 4, 진: 3, 관문: 2, 새외: 2, 섬: 3, 산: 2, 물: 2, 특수: 1 }[p.t] || 1, named = D.NAMED[id] || [], base = hash(id + '방위') * 6.283;
    for (let k = 0; k < Math.max(n, named.length); k++) {
      const key = `${id}:v${k}`, h = named[k]; let nm, work, temper, x, y;
      if (h) { [nm, work, temper] = h; x = p.x + h[3]; y = p.y + h[4]; }
      else {
        const wo = Object.assign({}, D.WORK_OF[p.r] || { 논밭: 1 });
        if (p.t === '산') { wo.산촌 = (wo.산촌 || 0) + 3; wo.약초 = (wo.약초 || 0) + 2; delete wo.갯마을; delete wo.누에; } else if (p.t === '물') { wo.고기잡이 = (wo.고기잡이 || 0) + 6; delete wo.산촌; } else if (p.t === '관문') { wo.둔전 = (wo.둔전 || 0) + 3; wo.길목 = (wo.길목 || 0) + 3; }
        if (D.PORT_SEA.includes(id)) wo.갯마을 = (wo.갯마을 || 0) + 5; else if (p.r === '강남' || p.r === '광동') delete wo.갯마을;
        work = k === 0 && TOWN.has(p.t) && p.r !== '서역' && p.r !== '대막' ? (hash(key + '길') < 0.35 ? '길목' : wof(wo, key)) : wof(wo, key); const W = D.WORK[work];
        for (let j = 0; j < 40; j++) { const s = `${key}|${j}`; nm = (hash(s + '성') < 0.42 ? of(D.SUR, s + '씨') + '가' : of(D.HEAD, s)) + of(W.suf, s + '끝'); if (!seen.has(nm)) break; }
        const fit = Object.keys(D.TEMPER).filter(t => D.TEMPER[t].fit.includes(work)); temper = hash(key + '성격') < 0.7 && fit.length ? of(fit, key + '결') : of(Object.keys(D.TEMPER), key + '결');
        const r = 4 + hash(key + '멀리') * 4.5, a = base + k * 6.283 / n + (hash(key + '틀') - 0.5) * 0.9; x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r;
      }
      seen.add(nm); vil[key] = { id: key, n: nm, town: id, r: p.r, work, temper, x, y }; T.vil.push(key);
    }
    const sp = D.SPOTS[id] || [], nw = sp.length || (['산', '새외'].includes(p.t) ? 1 : hash(id + '험지') < 0.55 ? 1 : 0), kinds = D.WILD_OF[p.r] || ['골짜기'];
    for (let k = 0; k < nw; k++) {
      const key = `${id}:w${k}`, kind = sp[k] ? sp[k][1] : kinds[Math.min(kinds.length - 1, Math.floor(hash(key + '결') * kinds.length))], K = D.WILD[kind];
      let nm = sp[k] ? sp[k][0] : null; // 이름난 자리가 아니면 가까운 마을 사람이 부르는 이름
      if (!nm) nm = `${of(['검은', '우는', '붉은', '옛', '늙은', '안개', '까마귀', '범', '귀신', '흰'], key)} ${({ 절벽: '벼랑', 굴: '굴', 골짜기: '골', 깊은숲: '숲', 못: '못', 늪: '늪', 대숲: '대숲', 눈봉우리: '봉우리', 빈마을: '마을 터', 무너진절: '절터', 멸문터: '장원 터', 옛전장: '싸움터', 버려진역참: '역참', 소금땅: '소금밭', 누런언덕: '언덕', 모래언덕: '모래산', 마른강바닥: '마른 강', 묻힌성: '성터', 얼음벌: '얼음벌', 섬바위: '바위섬' })[kind]}`;
      wild[key] = { id: key, n: nm, kind, town: id, r: p.r, why: K.why ? of(K.why, key + '내력') : null, x: p.x + (hash(key + 'x') - 0.5) * 13, y: p.y + (hash(key + 'y') - 0.5) * 13 }; T.wild.push(key);
    }
  }
  // 길: 가까운 세 고을과 이어진다. 물길이 통하는 나루끼리는 조금 더 멀어도 이어진다
  const put = (a, b) => { if (!at[a].road.includes(b)) at[a].road.push(b); if (!at[b].road.includes(a)) at[b].road.push(a); };
  for (const a of ids) { const l = ids.filter(b => b !== a).map(b => [R.dist(a, b) * (D.PORT_RIVER.includes(a) && D.PORT_RIVER.includes(b) ? 0.7 : 1), b]).sort((x, y) => x[0] - y[0]); for (const [, b] of l.slice(0, 3)) put(a, b); }
  const main = new Set(); for (const w of D.HIGHWAY) for (let i = 1; i < w.length; i++) { put(w[i - 1], w[i]); main.add(w[i - 1] + '|' + w[i]); main.add(w[i] + '|' + w[i - 1]); }
  // 외딴 덩어리를 가장 가까운 곳과 잇는다
  for (;;) { const seen = new Set(['luoyang']), st = ['luoyang']; while (st.length) for (const b of at[st.pop()].road) if (!seen.has(b)) { seen.add(b); st.push(b); }
    const rest = ids.filter(k => !seen.has(k)); if (!rest.length) break; let m = [Infinity]; for (const a of rest) for (const b of seen) { const d = R.dist(a, b); if (d < m[0]) m = [d, a, b]; } put(m[1], m[2]); }
  return MAP = { vil, wild, at, main };
};
A.town = id => A.map().at[id] || null;
// 전쟁이 바꾼 땅(D.SCAR, v2/data/milk.js). 그 일이 있은 이듬해부터 고을의 이름과 험한 자리가 바뀐다. 표는 모든 생이 함께 쓰므로 생을 볼 때마다 그 생의 모습으로 맞춘다
A.scar = function (P) {
  const F = (P && P.world && P.world.v2 && P.world.v2.firedSet) || {}, M = A.map(), past = k => F[k] != null && P.year > F[k];
  for (const id in D.SCAR || {}) {
    const s = D.SCAR[id], p = place(id), on = past(s.after); s.old = s.old || p.n; p.n = on ? s.n : s.old;
    s.wild.forEach(([n, kind, why, after], k) => { const key = `${id}:s${k}`, l = M.at[id].wild, i = l.indexOf(key), show = on && (!after || past(after));
      if (show && i < 0) { M.wild[key] = { id: key, n, kind, town: id, r: p.r, why, bare: !!after, x: p.x + [-2.5, 5, -4][k], y: p.y + [4.5, 5.5, 7.5][k] }; l.push(key); } else if (!show && i >= 0) { l.splice(i, 1); delete M.wild[key]; } });
    if (on && P.v2 && !(st(P).scar || {})[id]) { (st(P).scar = st(P).scar || {})[id] = P.year; for (const v of M.at[id].vil) A.change(P, v, { mood: s.mood }); }
  }
};
A.scarred = id => { const s = (D.SCAR || {})[id]; return s && place(id).n === s.n ? s : null; };
A.road = function (a, b) { // 두 고을 사이에 지나는 고을들. a와 b를 넣어 돌려준다
  const at = A.map().at; if (!at[a] || !at[b]) return []; const best = { [a]: 0 }, from = {}, done = new Set();
  for (;;) { let c = null; for (const k in best) if (!done.has(k) && (c == null || best[k] < best[c])) c = k; if (c == null || c === b) break; done.add(c);
    for (const n of at[c].road) { const d = best[c] + R.dist(c, n) * (A.map().main.has(c + '|' + n) ? 0.6 : 1); if (best[n] == null || d < best[n]) { best[n] = d; from[n] = c; } } }
  if (best[b] == null) return []; const out = [b]; while (out[0] !== a) out.unshift(from[out[0]]); return out;
};
// 이 고을은 어느 편의 땅인가. k 정 사 마 중 관, 쥔 쪽이 없으면 null · n 쥔 세력 · vs 마을을 나눠 쥔 맞은편(다투는 땅). 싸움터면 war
A.side = function (P, id) {
  const w = P.world, T = A.town(id); if (!T || !w || !w.F) return null; const o = w.owner && w.owner[id], f = o && w.F[o], S = A.seed(P); const cnt = {}; for (const v of T.vil) { const ch = (st(P).vil[v] || {}).hold, h = ch !== undefined ? ch : S.hold[v]; if (h && ['정', '사', '마'].includes(h.t)) cnt[h.t] = (cnt[h.t] || 0) + 1; }
  const own = f && f.alive && !f.bang ? f : null, top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0], k = own ? own.t : top && top[1] * 2 > T.vil.length ? top[0] : null, vs = Object.keys(cnt).filter(x => x !== k && cnt[x] * 2 >= T.vil.length)[0] || null;
  return { k, n: own ? own.n : null, fid: own ? own.id : null, vs, war: A.war(P, id) };
};
const GREATLAND = id => D.SPIRIT.includes(id) || !!D.HOLY[id];
A.landWord = id => { const t = A.town(id); return !t ? '' : t.holy ? '성지' : t.spirit ? '영산' : t.dire ? '험지' : ''; };

// ---------- 생마다 다른 겹 ----------
const st = P => P.v2.land = P.v2.land || { vil: {}, log: [], done: {} };
A.st = st;
// 가 본 고을. 지도와 소문은 가 본 데만 속사정을 말한다
A.saw = (P, id) => { if (!P.v2) return; const l = st(P).been = st(P).been || []; for (const x of [P.place, id]) if (x && !l.includes(x)) l.push(x); };
A.known = (P, id) => id === P.place || id === P.home || (st(P).been || []).includes(id);
const seedOf = P => (P.world && P.world.v2 && P.world.v2.seed) || P.seed || 1;
const NOSEAT = new Set(['league', 'sado', 'haomun', 'heidian', 'gaibang', 'escortunion', 'merchants', 'smithunion', 'yaowang']);
const alive = (P, f) => { const w = P.world && P.world.F && P.world.F[f.id]; return w ? w.alive && w.state !== '잠적' && w.state !== '멸문' : I().factionAlive(P, f.id); };
const SMALL_T = { 무관: '정', 표국: '중', 산채: '사', 방회: '사', 상회: '중', 전장: '중', 의방: '정', 소문파: '정' };
const smallName = (kind, s, suf) => { const K = G.LOCAL_KINDS[kind], sa = K.t === '사'; return ((['상회', '의방', '전장'].includes(kind) && hash(s + '성씨') < 0.5) ? of(D.SUR, s) + '씨 ' : of(sa ? G.LOCAL_WORDS_SA.concat(D.DARK) : G.LOCAL_WORDS.filter(w => !/흑|혈/.test(w)).concat(D.HEAD), s)) + of(suf || K.suf, s + '끝'); };
const CACHE = new WeakMap();
// 씨앗만으로 정해지는 값은 해마다 다시 셈하지 않는다. 다른 씨앗이 오면 비운다
let MEMO = null; const memo = S => MEMO && MEMO.S === S ? MEMO : MEMO = { S, h: new Map(), nm: new Map(), far: new Map() };
A.seed = function (P) {
  const key = P.world || P, c = CACHE.get(key); if (c && c.y === P.year && c.P === P) return c;
  A.scar(P); const M = A.map(), S = seedOf(P), ME = memo(S), H = s => { let v = ME.h.get(s); if (v === undefined) ME.h.set(s, v = hash(`${S}|땅|${s}`)); return v; }, hold = {}, tie = {}, guan = {}, small = [], names = new Set((G.FACTIONS || []).map(f => f.n));
  const lair = P.v2 && P.v2.zone && P.v2.zone.v && LIFE.GROUND ? LIFE.GROUND.lairs(S) : null; // 무리가 웅크리는 칸(v2/engine/world/ground.js). 2026-12-27 앞에 시작한 생에는 없다
  const nm = (kind, k, suf) => { let n; for (let j = 0; j < 30; j++) { const q = `${k}|${kind}|${j}|${suf ? suf.join() : ''}`; n = ME.nm.get(q); if (n === undefined) ME.nm.set(q, n = smallName(kind, `${S}|${k}|${kind}|${j}`, suf)); if (!names.has(n)) break; } names.add(n); return n; };
  // 관
  for (const v in M.vil) { const V = M.vil[v], p = place(V.town), b = { 성: 2.6, 관문: 2.4, 진: 1.5, 산: 0.3, 물: 0.7, 섬: 0.8 }[p.t] || 0; guan[v] = clamp(Math.round(b - Math.hypot(V.x - p.x, V.y - p.y) / 7 + H(v + '관') * 0.9), 0, 3); }
  // 큰 세력: 산문 바로 아래 마을만 제 땅이다
  const seats = {}; for (const f of G.FACTIONS || []) { if (!f.at || !place(f.at) || NOSEAT.has(f.id) || f.t === '관' || f.town || !alive(P, f)) continue; const w = P.world && P.world.F && P.world.F[f.id], h = w && w.home && place(w.home) ? w.home : f.at; (seats[h] = seats[h] || []).push(f); }
  for (const id in seats) { const l = seats[id].sort((a, b) => (b.prestige || 0) - (a.prestige || 0) || (a.id < b.id ? -1 : 1)); let free = M.at[id].vil.slice(); l.forEach((f, i) => { let n = i ? 1 : clamp(f.prestige || 0, 0, 3); if ((D.NAMED[id] || []).length && !i) n = Math.max(n, 2); while (n-- > 0 && free.length > (id in D.NAMED ? 0 : 1)) hold[free.shift()] = { k: '문파', n: f.n, t: f.t, fid: f.id }; }); }
  // 고을을 쥔 편(v2/data/side.js): 그 편의 큰 세력이 마을 몇을 직접 쥐고, 나머지 마을에 서는 작은 무리의 갈래도 그 편을 따른다
  const W2 = G.V2_WORLD || {}, sideAt = {}, share = lair && W2.SIDE_OWN || {}; if (lair) for (const id in M.at) { const o = P.world.owner && P.world.owner[id], f = o && P.world.F[o]; if (!f || !f.alive || f.bang || !LIFE.facDef(f.id)) continue; sideAt[id] = f.t; const n = share[f.t] || 0; for (const v of M.at[id].vil) if (!hold[v] && H(v + '편') < n) hold[v] = { k: '문파', n: f.n, t: f.t, fid: f.id }; }
  // 돈: 값나가는 물건이 나고 길이 닿는 곳. 어둠: 돈이 지나는데 지키는 손이 없는 곳. 무력: 지킬 것이 있고 관이 먼 곳
  const RICH = { 소금: 1, 누에: 0.9, 차밭: 0.7, 광산: 0.8, 약초: 0.5, 갯마을: 0.4, 나무: 0.4, 목장: 0.4 };
  const rows = []; for (const v in M.vil) { if (hold[v]) continue; const V = M.vil[v], T = M.at[V.town], p = place(V.town), g = guan[v], pass = V.work === '길목' ? 1 : T.road.length / 8, wildish = p.t === '산' || p.t === '관문' || T.dire || T.wild.length > 1, near = (seats[V.town] || []).some(f => f.t === '정' && (f.prestige || 0) >= 2);
    const wealth = (RICH[V.work] || 0.15) + pass * 0.5, port = T.q.includes('강나루') || T.q.includes('바다항구') || p.t === '물';
    const sc = { 상회: wealth * 0.72 + (D.TRADE.includes(V.town) ? 0.3 : 0), 무관: 0.36 + (TOWN.has(p.t) ? 0.16 : 0) + (g <= 1 ? 0.1 : 0), 소문파: (p.t === '산' ? 0.66 : 0.4) + (near ? -0.3 : 0.05),
      방회: (TOWN.has(p.t) || port ? 0.36 : 0.05) + wealth * 0.35 - g * 0.08 - (near ? 0.25 : 0) + (V.temper === '겁많음' ? 0.15 : 0), 산채: wildish && (!lair || lair[v]) ? 0.62 + pass * 0.3 - g * 0.14 - (near ? 0.4 : 0) : -1 };
    const tilt = sideAt[V.town] && W2.SIDE_HOLD[sideAt[V.town]]; if (tilt) for (const k in tilt) if (sc[k] > -1) sc[k] += tilt[k];
    const best = Object.entries(sc).map(([k, x]) => [x + H(v + k) * 0.55, k]).sort((a, b) => b[0] - a[0])[0]; rows.push([best[0], v, best[1]]); }
  rows.sort((a, b) => b[0] - a[0]); const cut = Math.round(rows.length * 0.66); // 나머지 셋에 하나는 힘쓰는 곳이 없다
  rows.slice(0, cut).forEach(([, v, k]) => { const V = M.vil[v], w = k === '산채' && lair && lair[v], h = hold[v] = { k, n: nm(k, v, w ? D.LAIR[w.k].suf : null), t: SMALL_T[k], small: true }; if (w) h.camp = w.k; small.push({ kind: k, n: h.n, vil: v, at: V.town, r: V.r, camp: w ? w.k : null, x: w ? w.c.x : null, y: w ? w.c.y : null }); });
  // 고을에 앉은 작은 곳: 의방·표국·전장은 마을보다 고을에 있다
  for (const id in M.at) { if (!TOWN.has(place(id).t)) continue; for (const [k, p] of [['의방', 0.5], ['표국', 0.4], ['전장', D.BANK.includes(id) ? 0.9 : 0.15], ['무관', 0.4], ['방회', 0.35], ['상회', D.TRADE.includes(id) ? 0.8 : 0.25]]) if (G.LOCAL_KINDS[k].seats.includes(place(id).t) && H(id + k) < p) small.push({ kind: k, n: nm(k, id), vil: null, at: id, r: place(id).r }); }
  // 연줄: 땅을 가리지 않고 점처럼 흩어진다. 속가 제자의 집, 지부, 창고
  const vl = Object.keys(M.vil), pull = f => { const q = f.id + '|' + f.at; let l = ME.far.get(q); if (!l) ME.far.set(q, l = vl.map(v => [R.dist(f.at, M.vil[v].town), H(f.id + v) * 1.6])); return l; }; // 세력마다 마을까지의 거리와 굴림
  for (const f of G.FACTIONS || []) { if (!f.at || !place(f.at) || f.t === '관' || !alive(P, f) || f.town || (f.prestige || 0) < 2 && !['gaibang', 'haomun'].includes(f.id)) continue;
    const many = ['gaibang', 'haomun'].includes(f.id), far = R.fac(f, P) * 1.3, n = many ? 60 : f.t === '마' ? lair ? 14 : 4 : (f.prestige || 1) * 4;
    const pl = pull(f), div = many ? 900 : far, l = []; // 가까운 n곳만 차례대로 들고 간다(값이 같으면 앞선 마을)
    for (let i = 0; i < vl.length; i++) { const v = vl[i], x = pl[i][0] / div + pl[i][1]; if (l.length >= n && !(x < l[l.length - 1][0])) continue; if (hold[v] && hold[v].fid || tie[v] && tie[v].length >= 3 || many && !(guan[v] >= 1)) continue; let j = l.length; while (j > 0 && l[j - 1][0] > x) j--; l.splice(j, 0, [x, v]); if (l.length > n) l.pop(); }
    for (const [, v] of l) (tie[v] = tie[v] || []).push({ fid: f.id, n: f.n, t: f.t, k: many ? (f.id === 'gaibang' ? '분타' : '하오문의 귀') : f.t === '마' ? '숨은 눈' : f.lad === 'clan' ? '사돈집' : f.rel === '불' || f.lad === 'sect' ? '속가 제자의 집' : '지부' }); }
  const r = { y: P.year, P, hold, tie, guan, small, seats }; CACHE.set(key, r); return r;
};
// 알던 이웃이 죽은 성씨. 다른 마을 사람이라도 같은 이름으로 나서면 죽은 이가 말을 거는 것처럼 읽힌다. 그 자리에 살아 있는 이웃이 있으면 그 성씨는 둔다
A.goneSur = (P, id) => { const l = (P.bonds || []).filter(b => /^[가-힣]{1,2}씨$/.test(b.name || '')), here = new Set(l.filter(b => b.alive !== false && b.vil === id).map(b => b.name)); return new Set(l.filter(b => b.alive === false && !here.has(b.name)).map(b => b.name.slice(0, -1))); };
A.vil = function (P, id) { // 마을 한 곳의 표
  const V = A.map().vil[id] || LIFE.SETTLE && LIFE.SETTLE.get(P, id); if (!V) return null; const S = A.seed(P), ch = st(P).vil[id] || {}, h = ch.hold !== undefined ? ch.hold : S.hold[id] || (V.old === undefined && V.zone && LIFE.SETTLE ? LIFE.SETTLE.hold(P, V) : null), s = `${seedOf(P)}|${id}`, W = D.WORK[V.work];
  const base = Math.floor(hash(s + '형편') * 3.1) + (['누에', '소금', '차밭'].includes(V.work) ? 0.6 : 0) + (h && h.k === '방회' ? -0.5 : h && h.k === '산채' ? -0.6 : 0) - (A.war(P, V.town) ? 1 : 0) + (ch.mood || 0);
  // 알던 촌장이나 일꾼이 죽었으면 그 자리는 다른 성씨가 잇는다. 죽은 사람이 부탁을 하러 오지 않게
  const seat = (k, w) => { const n = of(D.SUR, s + w), gone = A.goneSur(P, id); if (!gone.has(n)) return n; const l = D.SUR.filter(x => !gone.has(x) && x !== n); if (!l.length) return n; return l[Math.floor(hash(s + w + '뒤') * l.length)]; };
  const old = of(D.OLD[!h ? '없음' : h.camp && D.OLD[h.camp] ? h.camp : h.fid === 'demon' ? '교' : h.k === '방회' || h.k === '문파' && h.t !== '정' ? '흑도' : D.OLD[h.k] ? h.k : h.k === '소문파' ? '문파' : '없음'], s + '묵은').replace(/\{hold\}(이|가)?/g, (m, j) => h ? j ? I().J(h.n, '이가') : h.n : '').replace(/\{good\}/g, W.good).replace(/\{lease\}/g, D.LEASE[V.work]);
  return Object.assign({}, V, { hold: h, tie: (S.tie[id] || []).filter(t => { const f = LIFE.facDef(t.fid); return f && alive(P, f); }), guan: S.guan[id] != null ? S.guan[id] : V.guan || 0, mood: clamp(Math.round(base), 0, 3), old, good: W.good, feud: W.feud, bg: A.war(P, V.town) ? 'village_war' : W.bg, head: { n: seat('촌장', '촌장') + '씨', k: '촌장' }, man: { n: seat('일', '사람') + '씨', k: W.man }, wild: A.town(V.town).wild.map(w => A.map().wild[w]) });
};
A.around = (P, at = P.place, d = 0) => { const M = A.map(); return Object.keys(M.at).filter(k => k === at || d && R.dist(k, at) <= d).flatMap(k => M.at[k].vil); };
A.smalls = (P, region) => A.seed(P).small.filter(x => x.r === region);
A.war = (P, at) => { const X = P.world && P.world.v2; if (!X) return false; for (const f of ['demon', 'huashan', 'heishui', 'wudang']) { const q = R.front(P, f); if (q && R.dist(q, at) <= 22) return true; } return false; };
A.change = (P, id, o) => { const c = st(P).vil[id] = st(P).vil[id] || {}; for (const k in o) c[k] = k === 'mood' ? clamp((c.mood || 0) + o.mood, -2, 2) : o[k]; };
A.placeOf = (P, id) => { const V = A.map().vil[id] || A.map().wild[id] || LIFE.SETTLE && LIFE.SETTLE.get(P, id), p = place(V ? V.town : id); return V ? `${p.n} ${V.n}` : p.n; };

// ---------- 문 ----------
// 저쪽 사람이 지금 내 앞에 설 까닭이 있는가. 까닭의 낱말을 돌려준다. 없으면 null
//  우리 / 이웃(범위가 닿는다) / 인연 / 원한 / 전선 / 연줄 / 길(내가 고향을 떠나 저쪽 땅 언저리에 있다)
const near = (P, f) => R.dist(P.place, f.at) <= R.fac(f, P) + R.mine(P);
A.tieNear = (P, fid, d = 14) => { const S = A.seed(P); return A.around(P, P.place, d).find(v => (S.tie[v] || []).some(t => t.fid === fid)) || null; };
A.why = function (P, fid, n) {
  const f = fid && LIFE.facDef(fid); if (!f || !f.at || !place(f.at) || !place(P.place)) return '이웃';
  if (P.member && P.member.fid === fid || P.posts && P.posts.some(p => p.fid === fid) || (P.force && P.force.id === fid)) return '우리';
  if (f.t === '관' || f.cat === '연합' && f.t !== '마') return '이웃'; // 관과 맹의 사람은 어느 고을에나 있다
  if (/추격|추살|추적|보복|살수|자객|습격대장/.test((n && n.role) || '')) return '원한'; // 나를 쫓아온 사람은 먼 길도 온다
  if (P.flags && P.flags.heat && P.flags.heat[fid]) return '원한';
  if (n && n.v2id) { if (R.touch(P, n.v2id)) return '이웃'; const T = P.v2.trip; if (T && T.by && T.by[n.v2id] === P.year) return '내길'; if (P.v2.ybY === P.year || P.v2.txY === P.year) return '대회'; }
  const b = n && (P.bonds || []).find(x => x === n || n.v2id && x.v2id === n.v2id);
  if (b && ((b.rels || []).includes('원수') || (b.bond || 0) <= -20)) return '원한';
  if (b && ((b.bond || 0) >= 15 || (b.rels || []).length && !((b.rels || []).length === 1 && b.rels[0] === '아는 사람'))) return '인연';
  if (P.flags && (P.flags.leftSect === fid || P.flags.cultHome === fid)) return '원한';
  const fr = R.front(P, fid); if (fr && R.dist(fr, P.place) <= 40) return '전선';
  if (f.t === '마' && f.lad === 'demon') return R.dist(P.place, f.at) <= R.fac(f, P) ? '이웃' : A.tieNear(P, fid) ? '숨은눈' : null; // 교는 내 이름값이 크다고 가까워지지 않는다
  if (near(P, f)) return '이웃';
  return A.tieNear(P, fid) ? '연줄' : null;
};
// 세계 사람의 사건(engine/world/worldevents.js): 다툼의 자리가 이 근처이거나, 나선 사람 가운데 하나는 이 고을에 올 까닭이 있어야 한다
A.world = function (P, x) {
  if (x.on === 'later') return true; const at = x.s && x.s.place || x.a && x.a.pl; if (at && R.dist(at, P.place) <= (LIFE.VIL && P.age < 15 ? 20 : 35)) return true;
  const l = [x.p, x.p1, x.p2, x.foe, x.pa].filter(p => p && p.fid); return !l.length || l.some(p => !!A.why(P, p.fid));
};
// 여러 세력에서 하나를 고르는 자리에 쓴다. 닿는 곳만 남기고, 하나도 없으면 가장 가까운 셋
A.near = function (P, l) {
  if (!P || !P.v2 || !l.length || !place(P.place)) return l; const ok = l.filter(f => A.why(P, f.id)); if (ok.length) return ok;
  return l.filter(f => place(f.at)).sort((a, b) => R.dist(P.place, a.at) - R.dist(P.place, b.at)).slice(0, 3);
};
LIFE.nearOnly = A.near;
// 먼 데서 온 사람은 첫 줄에 온 길을 적는다. 한 사람에 한 번이다(engine/events/director.js DIR.show)
A.arrive = function (P, q) {
  const n = q && q.who, f = n && typeof n === 'object' && n.fid && LIFE.facDef(n.fid); if (!P.v2 || !f || !f.at || !place(f.at) || q.notice || typeof q.text !== 'string') return q;
  const S = st(P), k = n.id != null ? n.id : n.name; if (S.done['온' + k]) return q; const w = A.why(P, f.id, n), far = R.dist(f.at, P.place), J = I().J, h = place(f.at), from = `${h.n.startsWith(h.r) ? '' : h.r + ' '}${h.n}`;
  let l = null; if (w === '원한' && far > 80 && /추격|추살|추적|보복/.test(n.role || '')) l = `${J(f.n, '은는')} ${from}에 있다. 거기서 여기까지 사람을 보냈다.`;
  else if (w === '연줄') { const v = A.tieNear(P, f.id), t = v && A.seed(P).tie[v].find(x => x.fid === f.id); if (t) l = `${A.map().vil[v].n}에 있는 ${t.k === '하오문의 귀' ? '하오문 사람의 집' : `${t.n} ${t.k}`}에 며칠 전 손님이 들었다고 했다. 그 손님이 이 사람이었다.`; }
  if (!l) return q; S.done['온' + k] = P.year; return Object.assign({}, q, { text: l + '\n' + q.text });
};
})(typeof window !== 'undefined' ? window : globalThis);
