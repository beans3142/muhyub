#!/usr/bin/env node
// 집 둘레와 마을 그림(ui/homemap.js), 지도의 다섯 단계(ui/mapui.js stageOpen·stageOf) 점검
// ① 어느 태생이든 그려지고 깨진 값이 없다 ② 우리 집이 이웃집보다 훨씬 크고 서로 덮지 않는다 ③ 같은 생은 늘 같은 그림이다
// ④ 글에 숫자가 없다 ⑤ 푯말과 외딴집은 실제로 갈 수 있는 곳이다 ⑥ 어릴 때는 집부터 열리고, 자라고 강해질수록 넓은 단계로 열린다
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..', '..'); global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]) || /^ui\/(worldmap|buildart|homemap|mapscene)\.js$/.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); let bad = 0, ok = 0; const no = m => { bad++; if (bad < 30) console.log('  ✗ ' + m); }, yes = (c, m) => c ? ok++ : no(m);
let CUR = null; Object.assign(global, { L: LIFE, P_: () => CUR, esc: String, $: () => null, mapSel: null, mapAll: false, pane() {}, tabs() {}, PLACE_T: {}, WAY: {} });
vm.runInThisContext(fs.readFileSync(path.join(root, 'ui/mapui.js'), 'utf8') + '\nglobalThis.__ST={stageOpen,stageOf,stageAt,stageBox,STAGE,viewsOf};', { filename: 'ui/mapui.js' }); const ST = __ST, H = HMAP, rank = k => ST.STAGE.findIndex(x => x[0] === k);
const live = (P, g, st, to) => { let n = 0; while (!st.r.done && P.alive && P.age < to && n++ < 60000) { const v = st.r.value; st.r = g.next(v && v.ask ? (v.input ? null : LIFE.autoPick(P, v.options || [], P.R)) : undefined); } };
const part = (process.argv.find(a => a.startsWith('--part=')) || '--part=0/1').slice(7).split('/').map(Number), first = { home: 0, n: 0 }, wide = [], kinds = new Set(), w0 = D => D.name; let walls = 0;
for (let s = 1; s <= 16; s++) { if (s % part[1] !== part[0]) continue; const start = s % 2 ? 'village' : V2.START_IDS[s * 3 % V2.START_IDS.length], P = V2.create({ seed: s * 7, start }); P.auto = true; const g = LIFE.run(P), st = { r: g.next() };
  for (const age of [5, 11, 17, 30]) { live(P, g, st, age); if (!P.alive) break; CUR = P; const M = LIFE.mapData(P), w = `${start} ${s * 7} ${P.name} ${P.age}세`, o = ST.stageOpen(P, M), at = ST.stageOf(P, M);
    yes(o[at], `${w}: 처음 여는 단계(${at})가 닫혀 있다`); if (age === 5) { first.n++; if (at === 'home') first.home++; yes(!o.reg && !o.all, `${w}: 어린아이에게 지역과 천하가 열렸다`); } wide.push([P.age, rank(at)]);
    for (const [k] of ST.STAGE) if (o[k] && !['home', 'vil'].includes(k)) for (const as of [1.1, .84]) { const b = ST.stageBox(M, as, k); yes(Object.values(b).every(Number.isFinite) && b.W >= 10, `${w}: ${k} 넓이가 깨졌다`); }
    if (!H.can(P)) continue; const D = H.data(P, M), home = D.things.find(t => t.home), same = JSON.stringify(H.data(P, M).things) === JSON.stringify(D.things); yes(same, `${w}: 그릴 때마다 달라진다`);
    for (const as of [1.1, .84]) for (const k of ['home', 'vil']) { const box = H.box(D, k, as), t = H.render(D, { box, face: () => '' }); yes(!/NaN|undefined|Infinity|\[object/.test(t), `${w}: ${k} 그림에 깨진 값`); const txt = [...t.matchAll(/<text[^>]*>([^<]*)</g)].map(x => x[1]); yes(!txt.some(x => /[0-9]/.test(x)), `${w}: 이름표에 숫자 ${txt.filter(x => /[0-9]/.test(x))}`); yes(txt.includes('나') && txt.includes(D.home), `${w}: 나와 집의 이름표가 없다`); if (k === 'home') { yes(box.x0 < -D.hw / 2 && box.x0 + box.W > D.mx + 50, `${w}: 집과 내가 화면 밖으로 나간다`); if (as < 1) yes(D.hw / box.W > .5, `${w}: 휴대폰에서 집이 작다`); } }
    for (const t of D.things.filter(t => t.house)) { yes(home.w > t.w * (D.ward ? 1.1 : 1.55), `${w}: 이웃집이 우리 집만 하다`); yes(Math.abs(t.x) >= (home.w + t.w) / 2 || t.y <= home.y - home.h || t.y - t.h >= home.y, `${w}: 이웃집이 우리 집을 덮는다`); }
    const ids = new Set(LIFE.LOC.spots(P).map(x => x.id)); for (const x of D.ways) yes(ids.has(x.id), `${w}: 갈 수 없는 푯말 ${x.n}`); for (const t of D.things) if (t.spot) yes(ids.has(t.spot), `${w}: 갈 수 없는 집 ${t.n}`);
    if (D.wall) { const w = D.wall; walls++; for (const t of D.things) if (t.house && t.y > w.top) yes(Math.abs(t.x) < w.X && t.y < w.bot + 6, `${w0(D)}: 성벽에 걸친 집`); for (const x of D.ways) if (D.ward) yes(Math.abs(x.x) < w.X && x.y > w.top && x.y < w.bot, `${w0(D)}: 성벽 밖의 동네 푯말`); const g = H.render(D, { box: H.box(D, 'vil', 1.4), face: () => '' }); yes(g.length < 900000, `${w0(D)}: 그림이 무겁다 ${g.length}`); }
    if (!D.wet) { const n = D.things.filter(t => (t.x / D.R[0]) ** 2 + ((t.y - t.h / 2) / D.R[1]) ** 2 > 1.3).length; yes(n >= 7, `${w}: 마을 바깥이 비었다 ${n}`); }
    if (D.wet) for (const t of D.things) if (t.house) yes(t.y <= D.shore, `${w}: 물에 잠긴 집`);
  } }
yes(first.home >= first.n * .8, `다섯 살에 집부터 열리는 생이 ${first.home}/${first.n}`); const avg = (a, b) => { const l = wide.filter(x => x[0] >= a && x[0] <= b); return l.reduce((s, x) => s + x[1], 0) / (l.length || 1); }; yes(avg(4, 6) < avg(10, 13) && avg(10, 13) < avg(28, 40), '자라도 지도가 넓어지지 않는다');
yes(walls > 0, '성벽을 두른 그림이 한 번도 없다');
// 땅의 집 갈래(v2/data/biome.js L.HOUSE)마다 그런 땅의 고을 하나에 앉혀 보고, 이웃집이 그 갈래로 서는지 본다. 뽑힌 생이 어디서 나는지에 기대지 않는다
{ const bio = id => LIFE.LAND.biome(id), arts = new Set(); Object.keys(LAND.HOUSE).forEach((hk, i) => { if (i % part[1] !== part[0]) return; const P = V2.create({ seed: 7, start: 'village' }); LIFE.run(P).next(); let hit = null; for (const id in PLACES2) { if (!LAND.HOUSE[hk].includes(bio(id))) continue; P.place = id; CUR = P; if (!H.can(P)) continue; const D = H.data(P, LIFE.mapData(P)); if (D.hk === hk && !D.ward && !D.gate) { hit = D; break; } }
    yes(hit, `${hk} 집이 서는 마을이 없다`); if (!hit) return; kinds.add(hk); const l = hit.things.filter(t => t.house); yes(l.length >= 8, `${hk} 마을에 집이 ${l.length}채뿐이다`); const a = H.render(hit, { box: H.box(hit, 'vil', 1.4), face: () => '' }); yes(!/NaN|undefined|Infinity/.test(a), `${hk} 마을 그림에 깨진 값`); arts.add(l[0].art.replace(/#[0-9a-f]{6}/g, '')); }); yes(arts.size === kinds.size || part[1] > 1, `땅이 달라도 집이 같다 ${arts.size}/${kinds.size}`); }
console.log(`성벽 ${walls}번, 집의 갈래 ${[...kinds].join('·')}`);
console.log(`집 둘레 그림: 맞음 ${ok}, 틀림 ${bad} (처음 여는 단계의 평균: 어릴 때 ${avg(4, 6).toFixed(1)}, 소년 ${avg(10, 13).toFixed(1)}, 서른 ${avg(28, 40).toFixed(1)})`); process.exit(bad ? 1 : 0);
