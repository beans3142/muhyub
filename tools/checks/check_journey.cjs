// 길을 가는 방법(v2/engine/world/ways.js, v2/engine/world/journey.js)이 땅과 형편에 맞는가. 1분 안에 끝난다
// node tools/checks/check_journey.cjs
global.window = global; const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'), html = fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); const W = LIFE.WAYS, GO = LIFE.GO; let ok = 0, bad = 0; const T = (n, v) => { if (v) ok++; else { bad++; console.log('  어긋남', n); } };
// 자료
for (const l of WATERWAYS) for (const id of l.w) T('뱃길의 고을 ' + id, PLACES2[id]); for (const id of ROUGH.concat(SEA_ONLY)) T('고을 ' + id, PLACES2[id]);
const by = n => Object.keys(PLACES2).find(k => PLACES2[k].n === n), mk = o => { const P = V2.create({ seed: 5, start: V2.START_IDS[0] }); P.year += 25; P.age = 25; P.month = 4; P.hurt = 0; P.wealth = 60; P.realm = 2; P.bonds = []; return Object.assign(P, o); };
const best = (P, a, b, k, o) => { P.place = by(a); return W.best(P, by(b), k, o); }, own = (P, l, m) => W.own(P, l.map(by), l.slice(1).map(() => m)); let P = mk({ wealth: 1e4 });
// 강: 내려가는 배가 거스르는 배보다 빠르다
const river = ['중경', '풍도', '만현', '무산 신녀봉', '삼협', '이릉'], up = river.slice().reverse(); P.place = by('중경'); const dn = own(P, river, 'boat'); P.place = by('이릉'); const u = own(P, up, 'boat'); T('내려가는 배', dn && u && dn.by.every(x => x === 'boat') && dn.T < u.T * 0.6);
// 산: 마차는 못 넘고 까닭이 있다
P.place = by('한중'); T('산의 마차', /못 넘는다/.test(W.can(P, ['한중', '검문관', '성도'].map(by), 0, 1, 'cart') || '')); T('산길에 배', W.can(P, ['한중', '검문관'].map(by), 0, 1, 'boat') === '물길이 없다');
// 겨울 운하
P.month = 12; T('언 운하', W.can(P, ['통주', '창주'].map(by), 0, 1, 'boat') === '물이 얼어 배가 못 다닌다'); P.month = 4; T('봄 운하', W.can(P, ['통주', '창주'].map(by), 0, 1, 'boat') === null);
// 사막: 말 대신 낙타
{ const x = best(P, '돈황', '천산', 'fast'); T('사막의 낙타', x && x.by.includes('camel') && !x.by.includes('horse')); }
// 가난한 사람도 어디든 간다. 돈이 모자라는 길은 내놓지 않는다
{ const ids = Object.keys(PLACES2), Q = mk({ wealth: 0.5, realm: 0 }); let miss = 0, n = 0; for (const a of ['합비', '화산', '돈황', '광주']) { Q.place = by(a); for (const b of ids) { if (b === Q.place) continue; const x = W.best(Q, b, 'cheap'); n++; if (!x || x.cost > Q.wealth + 1e-6) miss++; } } T(`가난한 사람의 길 ${miss}/${n}`, miss === 0); }
// 어느 방법도 늘 이기지 않는다: 여러 길의 빠른 길, 싼 길, 편한 길에 고루 나온다
{ const seen = {}, tw = Object.keys(PLACES2).filter(id => PLACES2[id].t === '성'), Q = mk({ wealth: 80 }); let N = 0; for (let i = 0; i < tw.length; i++) for (let j = 1; j < 5; j++) { Q.place = tw[i]; const to = tw[(i * 7 + j * 11) % tw.length]; if (to === Q.place) continue; for (const k of ['fast', 'cheap', 'ease']) { const x = W.best(Q, to, k), top = x && x.legs.slice().sort((p, q) => q.d - p.d)[0]; if (top) { seen[top.m] = (seen[top.m] || 0) + 1; N++; } } } console.log('  가장 길게 쓴 방법', JSON.stringify(seen)); T('다섯 방법이 두루 쓰인다', ['walk', 'horse', 'cart', 'boat', 'cara'].every(m => seen[m] > N * 0.02) && Math.max(...Object.values(seen)) < N * 0.6); }
// 경공: 익힌 사람만, 다치면 못 쓴다
{ const Q = mk({ realm: 5 }); T('경공이 없는 사람', !!W.light(Q).why); const d = Object.values(ARTS || {}).find(a => a && a.k === '경공'); if (d) { Q.arts = [{ id: d.id, def: d, sung: LIFE._in.artMax(d) * 0.8 }]; Q.capa = Q.qi = 100; const l = W.light(Q); T('경공 고수', !l.why && l.range > 60); if (!l.why) { const x = best(Q, '화산', '무당산', 'fast'), y = best(mk({ realm: 5 }), '화산', '무당산', 'fast'); T('경공이 산길을 줄인다', x.by.includes('light') && x.T < y.T); Q.hurt = 1; T('다친 고수', !!W.light(Q).why); } } }
// 길 위: 떠나고, 도중에 바꾸고, 닿는다
const month = P => { GO.count(P); const g = GO.month(P); let r = g.next(), k = 0; while (!r.done && k++ < 50) r = g.next(0); P.month = P.month % 12 + 1; if (P.month === 1) P.year++; }, start = P => { const g = GO.start(P); let r = g.next(), k = 0; while (!r.done && k++ < 50) r = g.next(0); };
const real = GO.why; GO.why = (P, to) => to === P.place && !P.road ? '지금 있는 곳이다' : null; // 땅과 셈만 본다. 처지의 막음은 다른 검사가 본다
{ const Q = mk({ wealth: 100, place: by('성도') }); GO.set(Q, by('금릉'), { k: 'cheap' }); start(Q); const X0 = Q.road; T('떠남', X0 && X0.to === by('금릉')); while (Q.road && Q.road.k < 2) month(Q); const at = Q.place, left = Q.road.mo - Q.road.done; GO.swap(Q, { k: 'fast' }); month(Q); T('도중에 바꿈', Q.road && Q.road !== X0 && Q.road.ids[0] === at && Q.road.how === 'fast' && Q.road.mo <= left); let k = 0; while (Q.road && k++ < 40) month(Q); T('닿음', Q.place === by('금릉') && Q.wealth >= 0); }
{ const Q = mk({ wealth: 100, place: by('합비') }); GO.set(Q, by('성도'), { k: 'fast' }); start(Q); for (let i = 0; i < 2; i++) month(Q); GO.swap(Q, { k: 'cheap' }); month(Q); T('아직 길 위', !!Q.road); GO.turn(Q, 'back'); let k = 0; while (Q.road && k++ < 40) month(Q); T('바꾼 뒤 되돌아옴', Q.place === by('합비')); }
{ const Q = mk({ place: by('낙양') }), p = GO.path(by('화산'), by('개봉')); p.cum = [0]; for (let i = 1; i < p.ids.length; i++) p.cum.push(p.cum[i - 1] + LIFE.REACH.dist(p.ids[i - 1], p.ids[i])); Q.road = { from: by('화산'), to: by('개봉'), ids: p.ids, cum: p.cum, d: p.d, at: p.cum[1], k: 1, mo: 4, done: 1, horse: true, since: Q.year * 12 + 3, rest: 0, told: 0, turn: null, visit: null, home: null }; T('옛 저장의 화면', GO.view(Q).way === 'horse'); let k = 0; while (Q.road && k++ < 20) month(Q); T('옛 저장의 길', Q.place === by('개봉')); }
GO.why = real; console.log(`이동 방식 검사: 맞음 ${ok}, 어긋남 ${bad}`); process.exit(bad ? 1 : 0);
