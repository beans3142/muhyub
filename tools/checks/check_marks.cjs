#!/usr/bin/env node
// 문파의 물건과 세력이 거느린 집(2026-12-30 사용자: 「문파별 특색있게 다듬기 + 밀도 높이기 그리고 상호작용 구조물 15종 일반 구조물 25종 추가」, 「방계들이 지내거나」)
// ① 표에 적은 물건은 모두 그림이 있다 ② 손대는 물건은 모두 그림과 할 일이 있다 ③ 지도에 선 세력마다 제 물건이 하나 이상 선다 ④ 도시의 세가에는 별원이 한 채, 정한 고을에는 속가 도장이 선다 ⑤ 거느린 집의 임자는 있는 세력이다
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'); global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]) || /^ui\/tile\w*\.js$/.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); const S = TILEKIT.stuff.all, OF = TILEKIT.mark.OF, bad = []; let ok = 0; const yes = (c, m) => { if (c) ok++; else bad.push(m); };
for (const k in OF) for (const n of OF[k].split(' ').filter(Boolean)) yes(S[n], `그림이 없는 물건 ${k} ${n}`);
const src = fs.readFileSync(path.join(root, 'v4/marks.js'), 'utf8'), acts = [...src.matchAll(/^X\.([가-힣]+) = \{ w: '/gm)].map(m => m[1]); yes(acts.length >= 15, `손대는 물건이 열다섯보다 적다 ${acts.length}`); for (const n of acts) yes(S[n], `그림이 없는 손댈 물건 ${n}`);
const P = V2.create({ seed: 7, start: 'village' }); LIFE.run(P).next(); let want = 0, got = 0, halls = 0, dojos = 0; const seen = new Set();
for (const id of Object.keys(PLACES2)) { if (!LIFE.LAND.map().at[id]) continue; P.place = id; const o = TILECITY.plan(P, id); if (!o) continue; const big = o.spots.some(s => s.kind === 'x' && (s.n === '큰 집' || s.of) && s.w * s.d >= 30);
  for (const s of o.spots) { if (s.of) { yes(LIFE.facDef(s.of), `임자를 모르는 집 ${id} ${s.n}`); if (/ 별원$/.test(s.n)) halls++; if (/속가 도장$/.test(s.n)) dojos++; }
    const l = TILEKIT.mark.of(s); if (s.kind === 'f' && s.x && s.x.f && s.x.f.lad === 'clan' && !s.x.r && big) yes(o.spots.some(q => q.of === s.x.f.id && / 별원$/.test(q.n)), `별원이 없는 세가 ${id} ${s.n}`);
    if (!l.length || !s.m || s.i == null || s.x.r) continue; const g = new Set((o.stuff || []).filter(q => (o.at(q.i, q.j) || {}).own === s).map(q => q.n)), h = l.filter(n => g.has(n)).length; want += l.length; got += h; if (s.kind === 'f' && !seen.has(s.x.f.id)) { seen.add(s.x.f.id); yes(h, `제 물건이 하나도 없는 문파 ${id} ${s.n}`); } } }
yes(got > want * .95, `놓인 물건 ${got}/${want}`); yes(dojos >= 20, `속가 도장 ${dojos}`);
console.log(`맞음 ${ok} 틀림 ${bad.length} (세력 ${seen.size}, 물건 ${got}/${want}, 별원 ${halls}, 속가 도장 ${dojos}, 손대는 물건 ${acts.length})`); for (const b of bad.slice(0, 30)) console.log(b); process.exit(bad.length ? 1 : 0);
