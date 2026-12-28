// 땅의 칸, 마을과 도시, 생활권, 세 편의 땅, 사건의 무게(docs/design/world/neighborhood.md 15절).
// 놓는 셈: v2/engine/world/ground.js, settle.js. 자료: v2/data/biome.js, settle.js, zone.js, side.js, where.js. 바이옴, 고장, 속성 한 줄을 더하면 여기서 빠진 칸을 짚는다.
const fs = require('node:fs'), path = require('node:path'); globalThis.window = globalThis; const root = path.join(__dirname, '..', '..'); process.chdir(root);
for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.resolve(m[1])); LIFE.init();
const D = LAND, A = LIFE.LAND, GR = LIFE.GROUND, SE = LIFE.SETTLE, Z = LIFE.ZONE, F = LAND_FIT, bad = [], no = (c, t) => { if (!c) bad.push(t); }, plain = (n, t) => { if (typeof t === 'string' && /[0-9A-Za-z]/.test(t)) bad.push(`${n} 화면 글에 숫자나 로마자: ${t}`); };
// 자료: 한 줄을 더해도 이어진 칸이 다 있는가
for (const b in D.BIOME) { const x = D.BIOME[b]; no(D.GROUND[x.g], `바이옴 ${b} 지도 빛깔 ${x.g}`); no(!x.up || D.BIOME[x.up], `바이옴 ${b} 어버이 ${x.up}`); plain(b, x.look); for (const id of x.at || []) no(PLACES2[id], `바이옴 ${b} 없는 고을 ${id}`); }
for (const g in D.GROUND_OF) { no(D.GROUND[g], `빛깔의 갈래 ${g}가 빛깔 표에 없다`); no(D.GROUND[D.GROUND_OF[g]] && !D.GROUND_OF[D.GROUND_OF[g]], `빛깔 ${g}의 큰 갈래 ${D.GROUND_OF[g]}`); } for (const k in D.HOUSE) for (const b of D.HOUSE[k]) no(D.BIOME[b], `집 ${k} 없는 바이옴 ${b}`);
for (const k in D.BELT) { const b = D.BELT[k]; no(D.WORK[b.work], `고장 ${k} 없는 일 ${b.work}`); no(b.at || b.r, `고장 ${k} 자리가 없다`); for (const id of (b.at || []).concat(b.not || [])) no(PLACES2[id], `고장 ${k} 없는 고을 ${id}`); for (const [, w] of b.buy) no(D.BELT[w], `고장 ${k} 사 오는 고장 ${w}`); no(F.BELT[k], `고장 ${k} 사건의 무게가 없다`); plain(k, b.say); }
for (const k in D.ATTR) { const a = D.ATTR[k]; for (const b of a.bio || []) no(D.BIOME[b], `속성 ${k} 없는 바이옴 ${b}`); no(a.only || a.p && a.p.length === 3, `속성 ${k} 몫`); plain(k, a.say.replace(/\{good:이가\}/, '')); }
for (const k in D.WORK) no(D.NEED[k], `하는 일 ${k} 없으면 못 사는 것이 없다`); for (const g in D.GIVE) for (const w of D.GIVE[g]) no(D.WORK[w], `${g} 내는 일 ${w}`); for (const f of D.FEUD) for (const w of f[0]) no(D.WORK[w], `다툼 ${f[1]} 없는 일 ${w}`);
for (const k in D.SECRET) for (const b of D.SECRET[k].bio || []) no(D.BIOME[b], `비경 ${k} 없는 바이옴 ${b}`);
const tags = new Set([...Object.keys(TOWN_TAG), ...Object.keys(F.TAG)]); for (const t of ['SIDE', 'BELT', 'SIZE', 'ATTR', 'WARD']) for (const k in F[t]) { for (const g in F[t][k]) no(tags.has(g), `사건의 무게 ${t} ${k} 없는 낱말 ${g}`); if (t === 'BELT') no(D.BELT[k], `없는 고장 ${k}`); if (t === 'ATTR') no(D.ATTR[k], `없는 속성 ${k}`); if (t === 'WARD') no(D.WARD[k] || D.QUARTER_IN[k], `없는 동네 ${k}`); if (t === 'SIZE') no(k === '없음' || D.SIZE[k], `없는 크기 ${k}`); }
const T0 = Date.now(), ids = Object.keys(A.map().at); let vils = 0, zones = 0, secrets = 0; const share = {};
for (const seed of [5, 901]) for (const id of ids) {
  const T = SE.town({ seed, world: { v2: { seed } } }, id), P = { seed }, names = new Set(), z9 = new Set(); vils += T.vil.length; if (T.secret) secrets++; no(T.vil.length >= 5, `${id} 마을이 다섯이 안 된다`);
  for (const v of T.vil) { no(GR.dry(v.x, v.y), `${v.id} ${v.n} 물 위에 있다`); no(D.VILL.includes(v.size), `${v.id} 크기 ${v.size}`); no(!names.has(v.n), `${id} 같은 이름 ${v.n}`); names.add(v.n); for (const a of v.attr) no(D.ATTR[a], `${v.id} 없는 속성 ${a}`); no(v.zone, `${v.id} 생활권이 없다`); plain(v.id, v.n); share[v.size] = (share[v.size] || 0) + 1; }
  for (let i = 0; i < T.vil.length; i++) for (let j = i + 1; j < T.vil.length; j++) if (!(T.vil[i].old && T.vil[j].old) && Math.hypot(T.vil[i].x - T.vil[j].x, T.vil[i].y - T.vil[j].y) < 0.45) bad.push(`${T.vil[i].id} ${T.vil[j].id} 겹친다`);
  for (const z of T.zones) { zones++; const [lo, hi] = D.ZONE_N; no(z.vil.length >= lo && z.vil.length <= hi, `${z.id} 마을 ${z.vil.length}곳`); no(z.vil.filter(k => T.by[k].attr.includes('장터')).length === 1, `${z.id} 장터가 하나가 아니다`); no(z.lone.some(x => x.n === '의원 집'), `${z.id} 의원 집이 없다`); for (const k of z.vil) { no(!z9.has(k), `${k} 두 생활권에 든다`); z9.add(k); no(z.line.some(e => e.k === 'kin' && (e.a === k || e.b === k)), `${k} 사돈 마을이 없다`); }
    for (const e of z.line) no(e.a !== e.b && z.vil.includes(e.a) && z.vil.includes(e.b), `${z.id} 줄이 밖으로 나간다`); }
  if (T.size) { no(T.ward && T.ward.length >= 4, `${id} 동네가 모자란다`); for (const w of T.ward) no(D.WARD[w.k] || D.QUARTER_IN[w.k], `${w.id} 없는 동네 ${w.k}`); }
}
const each = secrets / 2; no(each >= 30 && each <= 110, `비경 ${each}곳`);
{ // 같은 씨앗이면 어느 차례로 물어도 같다
  const W = { seed: 77, world: { v2: { seed: 77 } } }, a = JSON.stringify(SE.town(W, 'luoyang').vil); for (const id of ids.slice().reverse()) SE.town({ seed: 78, world: { v2: { seed: 78 } } }, id); no(JSON.stringify(SE.town(W, 'luoyang').vil) === a, '같은 씨앗인데 마을이 다르다'); }
{ // 세 편이 저마다 땅을 갖고, 마교는 대전 때 커졌다가 물러난다. 옛 저장도 열린다
  for (const s of V2_WORLD.LAND.step) for (const l of [s.take, s.lose]) for (const f in l || {}) { no((FACTIONS || []).some(x => x.id === f), `세 편의 땅 없는 세력 ${f}`); for (const id of [].concat(l[f])) no(id === '*' || PLACES2[id], `세 편의 땅 없는 고을 ${id}`); }
  const P = V2.create({ seed: 7, start: 'village' }); LIFE.run(P).next(); const n = { 정: 0, 사: 0, 마: 0 }; for (const id of ids) { const k = (A.side(P, id) || {}).k; if (n[k] != null) n[k]++; } no(n.정 > n.사 && n.사 >= 30 && n.마 >= 6, `처음의 세 편 ${JSON.stringify(n)}`);
  const far = ids.filter(id => (A.side(P, id) || {}).k === '마'), near = ids.filter(id => (A.side(P, id) || {}).k === '정'), at = P.place, avg = (l, k) => l.reduce((a, id) => { P.place = id; return a + LIFE.TOWN.often(P, k); }, 0) / l.length; no(avg(far, '마교') > avg(near, '마교') * 3, '마교 땅에서 마교의 일이 잦지 않다'); no(avg(near, '무관') > avg(far, '무관'), '정파 땅에서 무관의 일이 잦지 않다'); P.place = at;
  no(Z.home(P) && Z.tell(P), '우리 동네가 없다'); for (const d of TRIFLE_DAY.filter(d => d.z)) for (const id of ids.slice(0, 80)) { P.place = id; let t = ''; try { if (d.if(P)) t = d.t(P); } catch (e) { bad.push(`소일 ${d.id} ${e.message}`); break; } if (/undefined|null|NaN|\{/.test(t)) { bad.push(`소일 ${d.id} ${t}`); break; } plain(d.id, t); } P.place = at;
  const O = V2.create({ seed: 9, start: 'village' }); LIFE.run(O).next(); delete O.v2.zone; delete O.v2.land; try { no(Z.home(O), '옛 저장에 우리 동네가 없다'); no(!SE.lairs(O).length, '옛 저장의 산채가 옮겨졌다'); A.vil(O, A.map().at[O.place].vil[0]); LIFE.TOWN.table(O); } catch (e) { bad.push('옛 저장 ' + e.message); }
  console.log(`처음의 고을: 정 ${n.정}, 사 ${n.사}, 마 ${n.마}`); }
console.log(`마을 ${vils / 2}, 생활권 ${zones / 2}, 비경 ${each}, 크기 ${JSON.stringify(share)}, ${Date.now() - T0}ms`);
if (bad.length) { console.log([...new Set(bad)].slice(0, 40).join('\n')); process.exit(1); } console.log('이상 없음');
