// 어떤 특성과 상태가 어떤 선택지를 바꾸는지 센다. node scripts/metrics/count_choice_use.cjs [자세히]
// 길 = 그 조건이 있어야 열리거나 닫히는 선택지, 무게 = 나올 확률, 글 = 말이나 결과가 달라지는 줄. 뜻마다의 표(src/data/events/draw_weight.js)는 모든 장면에 듣는다
const { S, D } = require('../lib/draw_lib.cjs'), all = D.parse(), GR = SITU_TRAITS, use = {}, put = (c, k) => { for (let t of c) for (let q of t.replace(/^!/, '').replace(/^(모름|앎):/, '').split(/^[^:]*$/.test(t) ? '/' : '\n')) { q = q.trim(); if (/^(판|나온말|고른|지난|값):/.test(q)) continue; const o = use[q] = use[q] || { 길: 0, 무게: 0, 글: 0, 표: 0 }; o[k]++; } };
let ways = 0, scenes = 0, gated = 0; const slots = l => { for (const s of l || []) { put(s.c, '글'); for (const u of s.l) { put(u.c, '글'); for (const b of u.beats) if (b.c) put(b.c, '글'); } } };
for (const k in all) { const sc = all[k]; scenes++; for (const p of sc.pan) put(p.c, '글'); slots(sc.open.slots); for (const part of [sc, ...Object.values(sc.nodes)]) { if (part !== sc) slots(part.slots); for (const o of part.opts) { ways++; if (o.c.length) gated++; put(o.c, '길'); for (const w of o.w) put(w.c, '무게'); for (const s of o.says) put(s.c, '글'); for (const f of o.fx) put(f.c, '글'); slots(o.slots); for (const a of Object.values(o.after || {})) slots(a.slots); } } }
for (const l of [...Object.values(DRAW_WEIGHT), DRAW_ODD]) for (const [c] of l) put([c], '표');
const names = Object.keys(GR), hit = n => use['나' + n], tot = o => o ? o.길 + o.무게 + o.글 + o.표 : 0, seen = new Set(names.filter(n => tot(hit(n))).flatMap(n => GR[n])), every = [...new Set(names.flatMap(n => GR[n]))];
const pool = new Set(); for (const k of Object.keys(globalThis)) if (/^TRAITS/.test(k)) { const v = globalThis[k]; for (const t of Array.isArray(v) ? v : Object.values(v || {}).flat()) if (t && typeof t.n === 'string') pool.add(t.n); }
console.log(`새 장면 ${scenes} · 길 ${ways} · 조건이 붙은 길 ${gated} (${Math.round(gated / ways * 100)}%)`);
console.log(`특성 묶음 ${names.length} 가운데 쓰이는 것 ${names.filter(n => tot(hit(n))).length} · 묶음에 든 특성 ${every.length} 가운데 선택지나 글을 바꾸는 것 ${seen.size}`);
const un = [...pool].filter(n => !seen.has(n)); console.log(`특성 자료 전체 ${pool.size} 가운데 새 장면에서 아무것도 안 바꾸는 것 ${un.length}${un.length ? ': ' + un.slice(0, process.argv[2] ? 999 : 40).join(', ') : ''}`);
const row = Object.entries(use).sort((a, b) => tot(b[1]) - tot(a[1])), tr = row.filter(([k]) => k[0] === '나' && GR[k.slice(1)]), st = row.filter(([k]) => !(k[0] === '나' && GR[k.slice(1)]));
const show = l => l.map(([k, o]) => `  ${k}  길 ${o.길} · 무게 ${o.무게} · 글 ${o.글} · 표 ${o.표}`).join('\n'), N = process.argv[2] ? 999 : 25;
console.log(`특성 묶음(많이 쓰인 차례)\n${show(tr.slice(0, N))}\n상태와 상대(많이 쓰인 차례)\n${show(st.slice(0, N))}`); const few = tr.filter(([, o]) => o.길 + o.무게 + o.글 < 3).map(x => x[0]); console.log(`장면에서 세 번도 안 쓰인 묶음: ${few.join(' ') || '없음'}`);
