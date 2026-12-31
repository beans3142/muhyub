#!/usr/bin/env node
// 지도 위에서 소속이 윤곽으로 갈리는가(ui/piece_house.js, docs/design/world/v4-piece-style.md 「소속의 윤곽」)
//  싸우는 세력은 모두 차림이 있거나, 제 그림의 옷(절·관·상단)으로 갈린다. 차림끼리 윤곽이 다르다. 얼굴·수염·나이는 그 사람 것이 남는다. 아이에게 무기를 지우지 않는다
//  여느 사람의 머리빛은 한 빛에 몰리지 않고, 나이별 벌은 같은 사람의 머리빛을 이어받는다
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'), at = p => path.join(root, p); global.window = global;
for (const m of fs.readFileSync(at('v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(at(m[1]));
for (const f of ['art/portrait_meta.js', 'art/piece_data.js', 'ui/pieces.js', 'ui/piece_house.js']) (0, eval)(fs.readFileSync(at(f), 'utf8'));
const PH = window.PIECE_HOUSE, D = window.PIECE_DATA, M = window.PORTRAIT_META, bad = [], no = t => bad.push(t);
// 제 그림의 옷으로 이미 갈리는 세력: 절(민머리와 승복), 관(관복과 갑옷), 장사하는 곳(제 일의 옷)
const OWN = f => f.rel === '불' || f.lad === 'guard' || f.lad === 'info', F = (LIFE.allFacs ? LIFE.allFacs() : typeof FACTIONS !== 'undefined' ? FACTIONS : window.FACTIONS) || [];
if (F.length < 80) no(`세력을 읽지 못했다: ${F.length}`);
for (const f of F) if (!PH.of(f.id) && !OWN(f)) no(`${f.n}(${f.id}): 차림이 없다`);
for (const id of Object.keys(PH.OF)) if (!PH.names.includes(PH.of(id))) no(`${id}: 없는 차림 ${PH.of(id)}`);
// 윤곽: 색을 뺀 항목만 본다
const SHAPE = ['cut', 'hat', 'open', 'long9', 'jag', 'horn', 'flare', 'pelt', 'wolf', 'mantle', 'halfcape', 'stole', 'ribbon', 'flamecap', 'bandol', 'pouch', 'reed', 'netc', 'patchcape', 'slouch', 'sling', 'knots', 'gourd', 'plume', 'wing', 'banner', 'back9', 'front', 'club', 'harpoon', 'epau', 'vestc', 'wsash', 'chest', 'fur', 'ropebelt', 'apron'], sig = d => SHAPE.map(k => k === 'cut' || k === 'hat' ? d[k] || '-' : Array.isArray(d[k]) && typeof d[k][0] === 'string' && !/^#/.test(d[k][0]) ? d[k][0] : d[k] ? 1 : 0).join('');
const base = D.C08 || D.C07, seen = new Map(); if (!base) no('본보기 말이 없다');
for (const n of PH.names) for (let v = 0; v < 3; v++) { const s = sig(PH.dress(base, n, v)); if (seen.has(s) && seen.get(s) !== n) no(`${n}과 ${seen.get(s)}의 윤곽이 같다`); seen.set(s, n); }
const beard = s => (s || '').split(' ').filter(t => /^z/.test(t)).join(), W9 = ['back9', 'front', 'club', 'harpoon', 'arms', 'dagger', 'chest', 'scar']; let n9 = 0;
for (const id in D) { if (/^V/.test(id)) continue; const d = D[id]; for (const n of PH.names) { if ((n9 += 1) % 7) continue; const q = PH.dress(d, n, n9 % 3); if (q.skin !== d.skin || q.head !== d.head) no(`${id} ${n}: 사람이 바뀐다`); if (n !== '녹림' && beard(q.hs) !== beard(d.hs)) no(`${id} ${n}: 수염이 바뀐다 ${beard(d.hs)}→${beard(q.hs)}`); if ((d.head || 1) > 1.05) for (const k of W9) if (q[k] && !d[k]) no(`${id} ${n}: 아이에게 ${k}`); } }
if (!Object.keys(D).some(id => D[id].kin === '녹림') || !Object.keys(D).some(id => D[id].kin === '흑도')) no('무뢰배의 갈래가 없다');
// 부품을 실제로 짜 본다
const PIECES = window.PIECES, kit = () => { const f = () => {}; return { lathe: f, ico: f, limb: f, chain: f, lock: f, shell: f, fold: (L, w) => { if (L.length !== w.length) no(`접는 천의 마디 ${L.length}와 너비 ${w.length}가 다르다`); }, pleat: f, slab: f, tri: f, next: f }; };
for (const n of PH.names) for (let v = 0; v < 3; v++) PH.parts(kit(), PH.dress(base, n, v), { S: { R: () => .16, by: .3, hold: .27 }, hy: .75, hr: .148 }); if (!PIECES || !PIECES.shadeTo) no('물들이기가 없다');
// 여느 사람 머리빛
{ const c = {}, l = Object.keys(D).filter(id => (M[id] || {}).cls === 'civ' && M[id].age > 16 && M[id].age < 35 && !/^(V|P)/.test(id)); for (const id of l) c[D[id].hair] = (c[D[id].hair] || 0) + 1; const top = Math.max(...Object.values(c)); if (top > l.length * .3) no(`여느 사람 머리빛이 한 빛에 몰렸다: ${l.length}명 가운데 ${top}`);
  for (const id in M) if (M[id].of && D[id] && D[M[id].of] && M[id].age < 35 && M[M[id].of].age < 35 && D[id].hair !== D[M[id].of].hair) no(`${id}: 같은 사람인데 머리빛이 ${D[M[id].of].hair}에서 ${D[id].hair}로`); }
// 나이에 안 맞는 머리: 어른의 양갈래, 머리 기른 어른 승려, 젊은 사람의 흰 눈썹
for (const id in M) { const m = M[id], d = D[id]; if (!m.of || !d) continue; if (m.age >= 35 && /(^| )(O|P|L|aa|Y)\d/.test(d.hs)) no(`${id}: ${m.age}살인데 아이 머리(${d.hs})다`); if (m.cls === 'monk' && m.age >= 16 && !(m.tag || []).includes('shaved') && !/^Z_monk_9/.test(id)) no(`${id}: 어른 승려가 머리를 길렀다`); if (m.age < 55 && d.brow === '#efece6') no(`${id}: 젊은데 눈썹이 희다`); }
// 쓰개: 천 쓰개의 빛은 그림에서 잰 표를 따른다. 갈래를 두 군데에 다르게 적으면 그림과 다른 것을 쓴다. 손고침 표에 같은 이름을 두 번 적으면 앞의 것이 버려진다
{ const caps = JSON.parse(fs.readFileSync(at('tools/assets/piece_hat.json'), 'utf8')); for (const id in D) { if (/^V/.test(id)) continue; const d = D[id], h = (/hat:([^:\s]+)/.exec(d.hs || '') || [])[1]; if (!/^(건|두건|수건|머리두건|머릿수건)$/.test(h || d.hat || '')) continue; const of = (M[id] || {}).of, v = caps[id] || of && (caps[of + '_'] || caps[of]) || caps[id.replace(/_s\d(_\w+)?$/, '')]; if (h) no(`${id}: 쓰개를 두 군데에 적었다(${h}, ${d.hat})`); if (!v) no(`${id}: ${d.hat}의 빛을 piece_hat.json에 적지 않았다`); else if (d.hatc !== v.split(':').pop()) no(`${id}: 쓰개 빛이 그림과 다르다(${d.hatc}, ${v})`); }
  const k = [...fs.readFileSync(at('tools/assets/piece_fix.json'), 'utf8').matchAll(/^"([^"]+)":\{/gm)].map(m => m[1]), two = k.filter((x, i) => k.indexOf(x) !== i); if (two.length) no(`piece_fix.json에 두 번 적은 것 ${two.join(' ')}`); }
if (bad.length) { console.error('어긋난 것 ' + bad.length + '\n  ' + bad.slice(0, 30).join('\n  ')); process.exit(1); }
console.log(`소속의 윤곽: 차림 ${PH.names.length}, 세력 ${F.length}, 말 ${Object.keys(D).length}`);
