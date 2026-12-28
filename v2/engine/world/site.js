// 바이옴과 구조물을 땅에 놓는다(2026-12-26). 자료 v2/data/biome.js, 땅과 마을과 세력은 v2/engine/world/land.js, 설계 docs/design/world/land.md.
// 늘 같은 것: 지형, 바이옴, 구조물, 힘이 닿지 않는 땅. 생마다 다른 것: 구조물의 주인과 뒷배, 험한 자리의 임자. 셈은 씨앗으로 하고 저장하지 않는다.
// 임자는 네 가지에 답이 나와야 남는다: 왜 여기 있나(kind), 무엇으로 먹고사나(need), 힘 있는 쪽이 왜 두나(let), 마을은 어디까지 아나(know). 답이 없으면 빈자리가 된다
(function (G) {
'use strict';
const D = G.LAND, LIFE = G.LIFE, A = LIFE && LIFE.LAND, R = LIFE && LIFE.REACH; if (!D || !D.SITE || !A || !R) return;
const hash = A.hash, place = id => G.PLACES2[id], of = (l, s) => l[Math.floor(hash(s) * l.length)], J = (a, b) => LIFE.josa(a, b);
const any = (a, b) => a.some(x => b.includes(x));

// ---------- 늘 같은 겹 ----------
A.biome = id => {
  const p = place(id); if (!p) return null; if (D.BIOME_AT[id]) return D.BIOME_AT[id];
  if (p.t === '섬' || id === 'putuo') return '섬'; if (D.PORT_SEA.includes(id)) return '바닷가';
  const b = D.BIOME_OF[p.r] || ['중원들', '바위산']; return p.t === '산' || p.t === '관문' && !['감숙', '요동'].includes(p.r) || p.t === '특수' && p.r !== '하남' ? b[1] : b[0];
};
A.ter = id => { // 고을의 지형. 여럿일 수 있다
  const p = place(id), s = new Set(D.BIOME[A.biome(id)].ter); if (p.t === '물' || D.PORT_RIVER.includes(id)) s.add('강'); if (p.t === '산') s.add('산'); if (D.PORT_SEA.includes(id)) s.add('바다'); return [...s];
};
A.season = (P, id) => D.BIOME[A.biome(id)].year[Math.floor((((P.month || 1) + 10) % 12) / 3)]; // 2·3·4월이 봄
let SITES = null;
const terWork = { 고기잡이: '강', 갯마을: '바다', 산촌: '산', 약초: '산', 나무: '숲', 목장: '초원', 오아시스: '사막', 광산: '산' };
const main = id => { const M = A.map(); return M.at[id].road.some(b => M.main.has(id + '|' + b)); };
A.sites = function () { // {고을: [구조물 이름], 마을: [구조물 이름]}
  if (SITES) return SITES; const M = A.map(), out = {}, big = G.BIG_CITIES || [];
  for (const id in M.at) {
    const p = place(id), T = M.at[id], ter = A.ter(id), bio = A.biome(id), l = [], more = [];
    for (const n in D.SITE) { const s = D.SITE[n]; if (s.in === '마을' || s.small || s.roll) continue;
      if (s.only1 ? !s.only1.includes(id) : s.in === '고을' ? !T.q.includes(s.q) && !(s.q2 && T.q.includes(s.q2)) && !(s.q === '공방골목' && n === '대장간' && T.q.length) : s.t && !s.t.includes(p.t)) continue;
      if (s.big && !big.includes(id) || s.city && p.t !== '성' || s.main && !main(id) || s.holyOnly && !T.holy && !T.spirit || s.ter && !any(s.ter, ter) || s.bio && !s.bio.includes(bio) && !s.bio.includes(D.BIOME[bio].up)) continue;
      if (hash(id + '|' + n) < s.p * (p.t === '성' || s.in !== '고을' ? 1 : 0.75) || s.p === 1) (s.more ? more : l).push([s.p === 1 ? 2 : s.big || s.only1 ? 1.8 : s.p + hash(id + n + '차례') * 0.8, n]); }
    out[id] = l.sort((a, b) => b[0] - a[0]).slice(0, (D.ROOM[p.t] || 2) + (big.includes(id) ? 5 : 0)).concat(more.sort((a, b) => b[0] - a[0]).slice(0, big.includes(id) ? 3 : 2)).map(x => x[1]);
  }
  for (const v in M.vil) { const V = M.vil[v], l = []; for (const n in D.SITE) { const s = D.SITE[n]; if (s.in !== '마을' || s.work && !s.work.includes(V.work)) continue; if (s.p === 1 || hash(v + '|' + n) < s.p) l.push([s.p === 1 ? 2 : hash(v + n + '차례'), n]); } out[v] = l.sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]); }
  return SITES = out;
};
A.terVil = id => { const V = A.map().vil[id], s = new Set(A.ter(V.town)); if (terWork[V.work]) s.add(terWork[V.work]); return [...s]; };

// ---------- 생마다 다른 겹 ----------
const TRADE = new Set(['객잔', '주루', '찻집', '기루', '술도가', '전장', '전당포', '경매장', '약방', '의원', '대장간', '비단 공방', '도자기 가마', '표국', '무관', '마방', '거간집', '극단 마당', '책방', '창고', '큰 항구', '배 짓는 터', '도박장']);
const seedOf = P => (P.world && P.world.v2 && P.world.v2.seed) || P.seed || 1, CACHE = new WeakMap(), STATE = ['빚에 몰려 있다', '그럭저럭 꾸려 간다', '장사가 잘된다'];
const layer = P => { const k = P.world || P, S = A.seed(P); let c = CACHE.get(k); if (!c || c.S !== S) CACHE.set(k, c = { S, small: null, dw: null }); return c; };
const smallAt = (P, id) => { const c = layer(P); if (!c.small) { c.small = {}; for (const x of c.S.small) (c.small[x.at] = c.small[x.at] || []).push(x); } return c.small[id] || []; };
A.here = function (P, id) { // 이 생에 여기 서 있는 구조물의 이름
  const V = A.map().vil[id], l = (A.sites()[id] || []).slice(); if (V) return l; const p = place(id), T = A.town(id); if (!T) return [];
  for (const n in D.SITE) { const s = D.SITE[n]; if (s.small && smallAt(P, id).some(x => x.kind === s.small && !x.vil)) l.push(n); else if (s.roll && T.q.includes(s.q) && hash(`${seedOf(P)}|${id}|${n}`) < s.p) l.push(n); }
  return l;
};
// 뒷배: 그 고을에 정말 있는 쪽에서만 고른다
const backer = function (P, id, s, key) {
  const V = A.map().vil[id], town = V ? V.town : id, S = layer(P).S; const l = []; if ((s.by || [])[0] === '관' && s.by.length === 1) return null; // 관의 자리는 뒷배를 따로 두지 않는다
  for (const k of s.by || []) {
    if (k === '관') { if (place(town).t !== '새외') l.push({ k, n: '관', w: 3 }); }
    else if (k === '문파') { const f = (S.seats[town] || [])[0]; if (f) l.push({ k, n: f.n, fid: f.id, w: 2 }); }
    else if (k === '하오문' || k === '개방') { const f = k === '개방' ? 'gaibang' : 'haomun', v = A.town(town).vil.find(x => (S.tie[x] || []).some(t => t.fid === f)); if (v) l.push({ k, n: k, fid: f, w: 2 }); }
    else if (k === '흑점') l.push({ k, n: '흑점', fid: 'heidian', w: 2 });
    else if (k === '연합') l.push({ k, n: '천하표국 연합', fid: 'escortunion', w: 1 });
    else { const x = smallAt(P, town).find(y => y.kind === k && (!V || y.vil === id)) || (!V && smallAt(P, town).find(y => y.kind === k)); if (x) l.push({ k, n: x.n, w: 2 }); }
  }
  const none = s.by && s.by.length ? 1.2 : 1; let r = hash(key + '뒷배') * (l.reduce((a, x) => a + x.w, 0) + none); for (const x of l) if ((r -= x.w) < 0) return x; return null;
};
const runner = (P, id, key) => { const n = of(D.SUR, key + '성'), gone = A.goneSur(P, id); if (!gone.has(n)) return n; const l = D.SUR.filter(x => !gone.has(x)); return l.length ? of(l, key + '다음 성') : n; }; // 죽은 이웃과 같은 이름의 주인이 서지 않게
A.site = function (P, id, n) { // 구조물 하나의 표
  const s = D.SITE[n]; if (!s || !A.here(P, id).includes(n)) return null; const key = `${seedOf(P)}|${id}|${n}`, V = A.map().vil[id], town = V ? V.town : id;
  const x = s.small && smallAt(P, id).find(y => y.kind === s.small && !y.vil), name = x ? x.n : s.in === '고을' && ['객잔', '주루', '찻집', '기루', '약방', '전장'].includes(n) ? nameOf(id, n) : V ? `${V.n} ${n}` : n;
  const by = backer(P, id, s, key), mood = V ? A.vil(P, id).mood : null, state = !TRADE.has(n) ? null : STATE[Math.min(2, Math.floor(hash(key + '형편') * 3))];
  return { n, name, at: id, town, q: s.q || null, run: s.run ? { n: runner(P, id, key) + '씨', k: s.run } : null, by, state, mood, only: s.only, hear: s.hear, door: s.door || null, bg: s.bg, to: links(P, id, s) };
};
const WORDS = { 객잔: ['객잔', '점'], 주루: ['루', '각'], 찻집: ['차방', '다루'], 기루: ['루', '원'], 약방: ['당', '약방'], 전장: ['전장'] }, GI = ['취월', '홍향', '연화', '만춘', '추풍', '벽옥', '은하', '도홍', '청앵', '월하'];
const nameOf = (id, n) => of(n === '기루' ? GI : D.HEAD, id + n + '간판') + of(WORDS[n], id + n + '끝');
// 잇기: 같은 고을에서 먼저 찾고, 없으면 길로 이어진 옆 고을이나 딸린 마을에서 찾는다
// 고을 안의 일은 고을 안에서 끝나고, 물건만 멀리서 온다
const links = function (P, id, s) {
  const M = A.map(), V = M.vil[id], town = V ? V.town : id, near = [id, town, ...M.at[town].vil, ...M.at[town].road, ...M.at[town].road.flatMap(b => M.at[b].vil)], out = [];
  for (const [n, how] of s.to || []) { const at = (!V && s.in === '고을' && D.SITE[n].in === '고을' ? [id] : near).find(x => A.here(P, x).includes(n)); if (at) out.push({ n, at, how }); }
  return out;
};
A.sitesOf = (P, id) => A.here(P, id).map(n => A.site(P, id, n));
A.has = (P, id, n) => A.here(P, id).includes(n);

// ---------- 험한 자리의 임자 ----------
const lets = function (P, w, d, x) { // 힘 있는 쪽이 그냥 두는 까닭. 없으면 null
  const S = layer(P).S, p = place(w.town), seat = (S.seats[w.town] || []).some(f => f.t === '정' && (f.prestige || 0) >= 2), lord = (S.seats[w.town] || []).length > 0;
  if (x === '짐승') return '산짐승'; if (x === '몰래 캐는 광부') return p.t === '성' ? '돈' : '관일'; if (!d.harm) return '무해';
  if (seat) return null; if (d.harm >= 2 && lord && !(S.seats[w.town] || []).every(f => f.t === '사')) return null; // 큰 문파가 앉은 산에서는 남을 해치는 무리가 못 버틴다
  if (p.t === '관문') return null; // 군사가 지키는 문 앞이다
  if (p.t === '성' || p.t === '진') return d.pay && hash(`${seedOf(P)}|${w.id}|아전`) < 0.6 ? '돈' : null;
  const other = A.town(w.town).road.some(b => place(b).r !== p.r && R.dist(b, w.town) < 40); return other && hash(w.id + '경계') < 0.4 ? '경계' : '멀다';
};
const eats = function (P, w, d) { // 먹고살 길이 정말 있는가
  const T = A.town(w.town), S = layer(P).S, vs = T.vil; if (d.need === '없음') return true; if (d.need === '길') return main(w.town) || vs.some(v => !(S.hold[v] && S.hold[v].fid));
  if (d.need === '마을') return vs.length > 0; if (d.need === '광산') return vs.some(v => A.map().vil[v].work === '광산'); if (d.need === '항구') return T.q.includes('바다항구') || T.road.some(b => A.town(b).q.includes('바다항구'));
  if (d.need === '장') return A.isTown(w.town) || T.road.some(A.isTown); if (d.need === '굶는마을') return vs.some(v => A.vil(P, v).mood === 0); return true;
};
A.dwell = function (P) { // {험한 자리: 임자의 표 또는 null}
  const c = layer(P); if (c.dw) return c.dw; const M = A.map(), out = {}, st = A.st(P), drop = { let: 0, eat: 0 }, used = {}; c.drop = drop;
  for (const id in M.wild) {
    const w = M.wild[id], key = `${seedOf(P)}|${id}|임자`; out[id] = null; const ch = st.wild && st.wild[id]; if (ch && ch.gone || w.bare) continue; // 이 생에서 비워진 자리
    const l = Object.entries(D.DWELL).filter(([, d]) => d.kind.includes(w.kind)); if (!l.length || hash(key + '빈') < 0.34) continue;
    let r = hash(key) * l.reduce((a, e) => a + e[1].w, 0), pick = null; for (const e of l) if ((r -= e[1].w) < 0) { pick = e; break; } const [k, d] = pick || l[0];
    if (!eats(P, w, d)) { drop.eat++; continue; } const why = lets(P, w, d, k); if (!why) { drop.let++; continue; }
    if (d.harm >= 2 && used[w.town]) continue; if (d.harm >= 2) used[w.town] = 1; // 한 고을에 도적 떼가 둘씩 있지 않는다
    // 가까운 마을과의 사이. 이미 산채가 쥔 마을이 있으면 그 산채가 여기 산다
    const own = k === '도적' && M.at[w.town].vil.find(v => c.S.hold[v] && c.S.hold[v].k === '산채'), v = own || M.at[w.town].vil.slice().sort((a, b) => Math.hypot(M.vil[a].x - w.x, M.vil[a].y - w.y) - Math.hypot(M.vil[b].x - w.x, M.vil[b].y - w.y))[0] || null;
    out[id] = { id, k, n: own ? c.S.hold[own].n : null, eat: d.eat, let: D.LET[why], letK: why, know: d.know, boil: d.boil, harm: d.harm, vil: v, with: v && d.harm >= 2 ? D.WITH[M.vil[v].temper] : null };
  }
  return c.dw = out;
};
// 살면서 비운 자리. 다시 뿌려지지 않는다
A.empty = (P, id) => { const s = A.st(P); (s.wild = s.wild || {})[id] = { gone: P.year }; layer(P).dw = null; };
A.dropped = P => (A.dwell(P), layer(P).drop);
A.free = id => { const o = []; for (const n in D.FREE) { const f = D.FREE[n]; if (!id || f.at[0] === id) o.push(Object.assign({ n, town: f.at[0], x: place(f.at[0]).x + f.at[1], y: place(f.at[0]).y + f.at[2] }, f)); } return o; };
// 이 고을과 그 언저리의 표를 사람이 읽는 글로. 검사와 설계 확인에 쓴다(tools/checks/check_land.cjs)
A.card = function (P, id) {
  const M = A.map(), p = place(id), T = M.at[id], o = [`【${p.n}】 ${p.t} · ${p.r} · 바이옴 ${A.biome(id)} · 지형 ${A.ter(id).join(' ')}${A.landWord(id) ? ' · ' + A.landWord(id) : ''}`];
  for (const s of A.sitesOf(P, id)) o.push(`  ${s.name}${s.name.includes(s.n) ? '' : '(' + s.n + ')'}${s.run ? ' · ' + s.run.k + ' ' + s.run.n : ''}${s.by ? ' · 뒷배 ' + s.by.n : ''}${s.state ? ' · ' + s.state : ''}${s.to.length ? ' · ' + s.to.map(t => `${t.at === id ? '' : A.placeOf(P, t.at) + ' '}${t.n}: ${t.how}`).join(' / ') : ''}`);
  for (const v of T.vil) { const V = A.vil(P, v); o.push(`  - ${V.n}: ${V.work}, ${V.temper}, ${V.hold ? V.hold.n : '힘쓰는 곳 없음'}, ${D.MOOD[V.mood]} [${A.here(P, v).join(', ')}] ${V.old}`); }
  for (const w of T.wild) { const W = M.wild[w], x = A.dwell(P)[w]; o.push(`  ~ ${W.n}(${W.kind})${W.why ? ' ' + W.why : ''}: ${x ? `${x.n || x.k}. ${x.eat}. ${x.let}. ${x.vil ? M.vil[x.vil].n + ': ' + x.know : ''}${x.with ? '. ' + x.with : ''}` : '빈자리'}`); }
  for (const f of A.free(id)) o.push(`  * ${f.n}: ${f.why}. ${f.who}. 법: ${f.law}`);
  return o.join('\n');
};
})(typeof window !== 'undefined' ? window : globalThis);
