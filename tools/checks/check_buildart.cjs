#!/usr/bin/env node
// 건물 그림(ui/buildart.js) 점검
// ① 모든 세력, 고을, 성 안의 자리, 산채, 마을이 그려지고 깨진 값이 없다 ② 같은 이름은 늘 같은 그림이고, 이름난 세력끼리는 같은 그림이 없다
// ③ 성 안의 자리(LAND.sitesOf)에 그림 없는 갈래가 없다 ④ 그림이 정해 둔 너비를 크게 벗어나지 않고 무겁지 않다 ⑤ 그림에 글자를 넣지 않는다
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'); global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]) || /^ui\/(worldmap|buildart|homemap|mapscene)\.js$/.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); let ok = 0, bad = 0; const yes = (c, m) => { if (c) ok++; else if (++bad < 30) console.log('  ✗ ' + m); };
const good = (b, w, max) => { yes(b && b.art, `${w}: 그림이 없다`); if (!b) return; yes(!/NaN|undefined|Infinity|\[object/.test(b.art), `${w}: 깨진 값`); yes(!/<text/.test(b.art), `${w}: 그림 안에 글자`); yes(b.art.length < max, `${w}: 너무 무겁다 ${b.art.length}`); yes([b.w, b.h, b.low].every(x => Number.isFinite(x) && x > 0), `${w}: 크기가 깨졌다`); yes(BLD.fit(b, 60).includes('scale(') && BLD.svg(b).startsWith('<svg'), `${w}: 틀이 깨졌다`); };
const facs = Object.values(FACTIONS), seen = {}, small = new Set();
for (const f of facs) { const a = BLD.fac(f, true), b = BLD.fac(f); good(a, f.n + ' 온그림', 45000); good(b, f.n + ' 작은 그림', 16000); small.add(b.art); if ((f.prestige || 1) >= 2 && f.lad !== 'gang') { yes(!seen[a.art], `${f.n}과 ${seen[a.art]}의 그림이 같다`); seen[a.art] = f.n; } }
yes(small.size > facs.length * .9, `작은 그림의 가짓수가 적다 ${small.size}/${facs.length}`); for (const id of BLD.sig()) yes(facs.some(f => f.id === id), `없는 세력의 그림 ${id}`);
good(BLD.fac({ id: 'mine-1', n: '내 문파', t: '정' }, true), '새로 세운 문파', 45000);
const P = V2.create({ seed: 7, start: 'village' }); P.auto = true; LIFE.run(P).next(); const kinds = new Set(), towns = new Set(); for (const id in PLACES2) { good(BLD.town(id), PLACES2[id].n, 16000); good(BLD.town(id, true), PLACES2[id].n + ' 온그림', 40000); towns.add(BLD.town(id).art); for (const s of LIFE.LAND.sitesOf(P, id) || []) kinds.add(s.n); }
yes(towns.size > 90, `고을 그림의 가짓수가 적다 ${towns.size}`); for (const k of kinds) yes(BLD.shop(k), `그림 없는 자리: ${k}`); for (const k of BLD.kinds()) for (const x of ['', '가', '나', '다', '라']) { good(BLD.shop(k, x), k, 14000); good(BLD.shop(k, x, true), k + ' 온그림', 30000); }
for (const k of ['산채', '수채']) yes(new Set(['가', '나', '다', '라', '마', '바', '사'].map(x => BLD.camp(k, x).art)).size > 1, `${k}가 한 모양이다`);
for (const z of ['큰 마을', '마을', '작은 마을']) for (const w of ['논밭', '고기잡이', '없는 일']) good(BLD.vil(z, w, z + w), z + ' ' + w, 14000); for (const k of ['t:chengdu', 'f:shaolin', 's:객잔|고정객잔', 'c:수채|흉랑채', 'v:마을|논밭|a']) yes(BLD.of(k) && BLD.of(k).art === BLD.of(k).art, `${k}를 풀지 못한다`);
// 땅마다 마을의 집이 다르고, 성은 크기만큼 지붕이 많고, 산채는 땅에 따라 앉는 꼴이 다르다(2026-12-28)
const D = LAND; for (const k in D.HOUSE) for (const b of D.HOUSE[k]) { yes(D.BIOME[b], `없는 땅의 집 ${b}`); good(BLD.vil('큰 마을', '논밭', 'a', b, 1), b + ' 마을', 16000); }
yes(new Set(Object.keys(D.HOUSE).map(k => BLD.vil('큰 마을', '논밭', 'a', D.HOUSE[k][0]).art)).size === Object.keys(D.HOUSE).length, '땅이 달라도 마을 그림이 같다');
{ const z = {}; for (const id in PLACES2) if (PLACES2[id].t === '성') { const s = LIFE.SETTLE.size(id); (z[s] = z[s] || []).push(BLD.town(id).art.length); good(BLD.of('g:' + id), PLACES2[id].n + ' 문루', 30000); } const m = k => z[k] ? z[k].reduce((a, b) => a + b, 0) / z[k].length : 0; yes(m('큰 도시') > m('도시') * 1.1, `큰 도시가 도시보다 빽빽하지 않다 ${m('큰 도시') | 0} ${m('도시') | 0}`); }
for (const [k, n] of [['산채', 4], ['수채', 2], ['마적 소굴', 2]]) { const l = Array.from({ length: 40 }, (_, i) => BLD.camp(k, '채' + i, 'huashan')); l.forEach(b => good(b, k, 16000)); yes(new Set(l.map(b => b.art.length)).size >= n, `${k}의 꼴이 ${n}가지가 안 된다`); }
// 큰 지도의 풍경(ui/mapscene.js): 깨진 값이 없고, 성은 벽과 문이 서고, 풍경은 길 위에 놓이지 않는다
{ const M = { sight: null, P }, SC = WMAP._scene; for (const id in PLACES2) { const p = PLACES2[id], w = { 성: 1, 관문: 1 }[p.t]; if (!['성', '관문', '진', '새외'].includes(p.t)) continue; const t = SC.town(M, id, p, []); yes(!/NaN|undefined|Infinity/.test(t), `${p.n} 풍경에 깨진 값`); yes(t.length < 160000, `${p.n} 풍경이 무겁다 ${t.length}`); if (w) yes(t.includes('stroke-dasharray=".13 .1"') && /scale\(\.0058\)/.test(t), `${p.n}에 성벽이나 성문이 없다`); }
  for (const g in D.GROUND) { const L = SC.look(g); yes(SC.SH[L.h] && SC.SH[L.t] && L.w.reduce((a, b) => a + b, 0) <= 1 && L.c.concat(L.g, L.f).every(c => /^#[0-9a-f]{6}$/.test(c)), `${g} 풍경의 꼴이 비었다`); }
  for (const id of ['chengdu', 'kunlun', 'dunhuang', 'guilin', 'shenyang', 'taihu']) { const p = PLACES2[id], t = SC.land(M, p.x - 5, p.y - 5, 9, 1.42, .82, []); yes(!/NaN|undefined/.test(t) && t.length < 90000, `${p.n} 들판`); }
  for (const v of Object.values(LIFE.LAND.map().vil)) { const p = PLACES2[v.town], q = WMAP.offWall(v.town, v.x, v.y); yes(q.every(Number.isFinite) && Math.hypot(q[0] - v.x, q[1] - v.y) < 5.5, `${v.n}이 너무 멀리 밀렸다`); } }
console.log(`건물 그림: 맞음 ${ok}, 틀림 ${bad} (세력 ${small.size}가지, 고을 ${towns.size}가지, 자리 ${BLD.kinds().length}갈래)`); process.exit(bad ? 1 : 0);
