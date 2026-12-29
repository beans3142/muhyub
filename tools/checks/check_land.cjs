// 땅에서 난 이야기 검사(2026-12-26): 대본 갈래, 배경 그림, 숫자, 이름 자리, 결말의 뒷일, 선택지 수, 땅의 자료. node tools/checks/check_land.cjs
global.window = global; const fs = require('fs'), path = require('path'), bad = [];
for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.resolve(m[1]));
LIFE.init(); const LV = LIFE.LEV, A = LIFE.LAND, bg = b => !b || fs.existsSync(`art/bg/${b}.webp`), V = 'me man v gate town w ruin head hold good help up fac site own by gang riv army where to from a b foe need next house from boss first t up seen nm two why side hid our king'.split(' ');
const digit = t => /[0-9]/.test(t), names = (id, t) => { for (const m of String(t).matchAll(/\{([a-z]+)(?::[가-힣]+)?\}/g)) if (!V.includes(m[1])) bad.push(`${id} 모르는 이름 자리 ${m[0]}`); if (digit(t)) bad.push(`${id} 숫자: ${t.slice(0, 40)}`); };
const seen = new Set(), homes = {};
for (const s of G_HEAR()) {
  if (seen.has(s.id)) bad.push(s.id + ' 두 번'); seen.add(s.id); if (!bg(s.bg)) bad.push(`${s.id} 배경 ${s.bg}`); if (s.home) homes[s.home] = (homes[s.home] || 0) + 1; names(s.id, s.t);
  if (!s.home && !s.march && !s.by && !s.site && !s.free && !s.sit && !s.front && !s.house && !s.news && !s.fall) bad.push(s.id + ' 날 자리가 없다'); if (s.site && !LAND.SITE[s.site]) bad.push(`${s.id} 없는 자리 ${s.site}`); if (s.free && !LAND.FREE[s.free]) bad.push(`${s.id} 없는 땅 ${s.free}`);
  for (const k in s.by || {}) if (k !== '빈자리' && !LAND.DWELL[k]) bad.push(`${s.id} 없는 임자 ${k}`);
  const outs = new Set();
  for (const k of ['hear', 'go', 'deep']) { if (!s[k]) continue; let r; try { r = LV.parse({ id: s.id + k, play: s[k] }); } catch (e) { bad.push(`${s.id} ${k} ${e.message}`); continue; }
    const lab = r.label, to = x => { if (x && x !== '끝' && lab[x] == null) bad.push(`${s.id} ${k} 갈래 없음 ${x}`); if (x) used.add(x); }, used = new Set(); let asked = false;
    r.out.forEach(x => { if (x.k === 'ask') { asked = true; if (x.opts.filter(o => !o.cond).length > 4) bad.push(`${s.id} 선택지 다섯 이상`); x.opts.forEach(o => { to(o.to); to(o.no); names(s.id, o.t); }); } if (x.k === 'go') to(x.to); if (x.k === 'fight') { to(x.to); to(x.no); to(x.die); } if (x.k === 'fx' && x.fx.out) outs.add(k + ':' + x.fx.out); if (x.t) names(s.id, x.t); if (x.k === 'say' && x.who === '나' && !asked) bad.push(s.id + ' 고르기 전의 내 말'); });
    for (const l in lab) if (!used.has(l)) bad.push(`${s.id} ${k} 닿지 않는 갈래 ${l}`); }
  const o = [...outs].map(x => x.split(':')[1]).filter(x => !['감', '맡김', '흘림', '깊이'].includes(x));
  for (const x in s.end || {}) { if (!o.includes(x)) bad.push(`${s.id} 오지 않는 결말 ${x}`); if (s.end[x][2]) names(s.id, s.end[x][2]); } for (const x of s.clear || []) if (!o.includes(x)) bad.push(`${s.id} 오지 않는 비움 ${x}`);
  if (s.front || s.house || s.news) { for (const x of o) if (!(s.fix || {})[x] || !(s.end || {})[x]) bad.push(`${s.id} 고을에 남지 않는 결말 ${x}`); for (const x in s.fix) if (x !== '흘림' && !o.includes(x)) bad.push(`${s.id} 오지 않는 결말 ${x}`); }
  if (s.sit) { const S = globalThis.TOWN_SIT[s.sit]; if (!S) bad.push(`${s.id} 없는 사정 ${s.sit}`); for (const x of o) if (!(s.fix || {})[x] || !(s.end || {})[x]) bad.push(`${s.id} 땅에 남지 않는 결말 ${x}`); for (const x in s.fix) if (!o.includes(x)) bad.push(`${s.id} 오지 않는 결말 ${x}`); }
  if (s.home && o.some(x => !s.end[x])) bad.push(`${s.id} 뒷일 없는 결말 ${o.filter(x => !s.end[x])}`);
  if (outs.has('hear:맡김') && !s.sent) bad.push(s.id + ' 맡긴 뒷일이 없다'); if (outs.has('hear:감') && !s.go) bad.push(s.id + ' 가 볼 자리가 없다');
  for (const t of Object.values(s.sent || {})) names(s.id, t[0]); for (const t of Object.values(s.pass || {})) if (t) names(s.id, t);
}
function G_HEAR() { return globalThis.HEAR; }
{ // 단천협의 공청석유(v2/data/milk.js): 갈래, 이름 자리, 숫자, 처지마다 고를 길, 바뀌는 땅
  const D = globalThis.MILK, N = 'me town fac up lord man four foe'.split(' '), WAY = ['수장', '명', '련명', '교명', '관명', '소문'], v2 = {}; N.forEach(k => v2[k] = '가');
  const txt = (id, t) => { if (/[0-9]/.test(t)) bad.push(id + ' 숫자'); try { LV.fill({ P: { name: '가' }, vars: v2 }, t); } catch (e) { bad.push(id + ' ' + e.message); } };
  for (const k of ['hear', 'gate', 'deep']) { const s = D[k], r = LV.parse({ id: 'milk' + k, play: s.play }), L = r.label, u = new Set(), to = x => { if (x && x !== '끝') { u.add(x); if (L[x] == null) bad.push('공청석유 갈래 없음 ' + x); } }; (typeof s.bg === 'string' ? [s.bg] : Object.values(s.bg)).forEach(b => { if (!bg(b)) bad.push('공청석유 배경 ' + b); });
    for (const x of r.out) { if (x.t) txt('공청석유 ' + k, x.t); if (x.k === 'go') to(x.to); if (x.k === 'fight') { to(x.to); to(x.no); } if (x.k !== 'ask') continue; x.opts.forEach(o => { txt('공청석유 ' + k, o.t); to(o.to); to(o.no); }); for (const w of WAY) { const tags = new Set([w, ...(/명$/.test(w) ? ['받듦'] : [])]), n = x.opts.filter(o => LV.test({ tags, flag: () => false }, o.cond)).length; if (n < 2 || n > 4) bad.push(`공청석유 ${k} ${w} 선택지 ${n}`); } }
    for (const l in L) if (!u.has(l)) bad.push('공청석유 닿지 않는 갈래 ' + l); }
  Object.values(D.end).concat(D.sentOk, D.sentNo, D.doubt).forEach(t => txt('공청석유 맺음', t));
  const P = V2.create({ seed: 5, start: 'il' }); LIFE.run(P).next(); const F = P.world.v2.firedSet, y0 = P.year; A.scar(P); const n0 = A.map().at.tongguan.wild.length; F.dancheon = 1516; P.year = 1516; A.scar(P); if (PLACES2.tongguan.n !== '동관') bad.push('싸움이 난 해에 벌써 단천협이다'); P.year = 1517; A.scar(P); if (PLACES2.tongguan.n !== '단천협' || A.map().at.tongguan.wild.length !== n0 + 2) bad.push('단천협이 되지 않는다'); F.gongcheong = 1518; P.year = 1519; A.scar(P); if (A.map().at.tongguan.wild.length !== n0 + 3) bad.push('굴이 없다'); delete F.dancheon; P.year = y0; A.scar(P); if (PLACES2.tongguan.n !== '동관' || A.map().at.tongguan.wild.length !== n0) bad.push('새 생이 옛 땅을 물려받는다');
}
for (const k in V2_WORLD.STARTS) if (V2_WORLD.STARTS[k].home /* 이름 없는 마을은 태어날 때 자리가 정해져 고을 이야기가 붙지 않는다 */ && homes[V2_WORLD.STARTS[k].home] !== 3) bad.push(`출발지 ${k}의 사정이 셋이 아니다`);
for (const l of Object.values(globalThis.HEAR_MARCH)) l.forEach(t => names('march', t));
{ // 산에서 나는 약과 짐승(v2/data/boon.js)
  const B = globalThis.BOON, N = LIFE.BOON.NAMES, V2 = {}; N.forEach(k => V2[k] = '가');
  const one = (id, p) => { for (const m of p.matchAll(/\{([a-z]+)(?::[가-힣]+)?\}/g)) if (!N.includes(m[1])) bad.push(`${id} 모르는 이름 자리 ${m[0]}`); if (digit(p.replace(/^(~|!).*$/gm, '').replace(/\([가-힣]+ \d+\)/g, ''))) bad.push(id + ' 숫자');
    let r; try { r = LV.parse({ id, play: p }); } catch (e) { bad.push(id + ' ' + e.message); return; } const L = r.label, u = new Set(), to = x => { if (x && x !== '끝') { u.add(x); if (L[x] == null) bad.push(`${id} 갈래 없음 ${x}`); } };
    r.out.forEach(x => { if (x.k === 'ask') { if (x.opts.filter(o => !o.cond).length > 4) bad.push(id + ' 선택지 다섯 이상'); x.opts.forEach(o => { to(o.to); to(o.no); }); } if (x.k === 'go') to(x.to); if (x.k === 'fight') { to(x.to); to(x.no); if (x.vil) bad.push(id + ' 싸움은 비무로 적는다'); } }); for (const l in L) if (!u.has(l)) bad.push(`${id} 닿지 않는 갈래 ${l}`);
    for (const j of p.matchAll(/\{[^}]*\}/g)) try { LV.fill({ P: { name: '가' }, vars: V2 }, j[0]); } catch (e) { bad.push(`${id} ${e.message}`); } };
  B.HEAR.forEach(h => one('약:' + h.id, h.play)); for (const k of ['MEET', 'SITE', 'FAKE']) for (const x in B[k]) one('약:' + k + x, B[k][x]); ['ROAD', 'HOLD', 'ATE'].forEach(k => one('약:' + k, B[k]));
  for (const x of B.KIND) { if (x.good && !globalThis.GOODS[x.good]) bad.push('없는 물건 ' + x.good); for (const b of x.bio || []) if (!LAND.BIOME[b]) bad.push('없는 바이옴 ' + b); } for (const w in LAND.WILD) if (!B.PLACE[w]) bad.push('캐는 자리가 없는 땅 ' + w);
}
{ // 고을의 사정(v2/data/townyear.js): 글, 이어지는 낱말, 장면, 자가 하나인지
  const S = globalThis.TOWN_SIT; for (const k in S) { const d = S[k]; for (const t of d.tags) if (!globalThis.TOWN_TAG[t] && !globalThis.LAND_FIT.TAG[t]) bad.push(`사정 ${k} 없는 낱말 ${t}`); if (d.fight && !d.mine) bad.push(`사정 ${k} 거든 결말이 없다`); [...d.open, ...Object.values(d.end).map(x => x[0]), ...(d.mine ? [d.mine[0]] : [])].forEach(t => names('사정 ' + k, t)); if (G_HEAR().filter(s => s.sit === k).length !== 1) bad.push(`사정 ${k} 장면이 하나가 아니다`); }
  let n = 0; for (let i = 0; i < 6; i++) { const P = V2.create({ seed: 31 + i, start: Object.keys(V2_WORLD.STARTS)[i * 2] }); LIFE.run(P).next(); for (const id in A.map().at) { P.place = id; const T = LIFE.TOWN.table(P); for (const k in S) { const x = S[k].need(T); if (!x) continue; n++; if (!T.vil.some(v => v.id === x.vil)) bad.push(`사정 ${k} ${id} 남의 마을`); for (const h of [0.2, 0.8]) if (!S[k].end[S[k].auto(T, T.vil[0], h)]) bad.push(`사정 ${k} 없는 결말`); } } }
  console.log(`고을의 사정 ${Object.keys(S).length}가지, 날 수 있는 자리 ${n}`);
}
{ // 넓어지는 세상(v2/engine/world/sphere.js): 자리, 이름, 길, 인연이 저마다 넓힌다
  const P = V2.create({ seed: 77, start: 'il' }); LIFE.run(P).next(); P.age = 25; P.realm = 1; P.bonds = []; P.member = null; P.fame = 0; P.infamy = 0; P.rung = 0; P.v2.land = P.v2.land || {}; P.v2.land.been = [];
  const S = LIFE.SPHERE, r = () => LIFE.mapSight(P)[0].r, base = r(), up = (n, f) => { f(); if (!(r() > base)) bad.push(`${n}이 세상을 넓히지 않는다`); }, reg = id => PLACES2[id].r, far = Object.keys(M_()).filter(id => reg(id) !== reg(P.place)), one = [...new Map(far.map(id => [reg(id), id])).values()];
  function M_() { return A.map().at; }
  up('이름', () => { P.fame = 1e4; }); P.fame = 0; up('다닌 길', () => { P.v2.land.been = one.slice(0, 5); }); P.v2.land.been = [];
  up('인연', () => { P.bonds = one.slice(0, 3).map((id, i) => ({ name: '벗' + '가나다'[i], bond: 60, home: id, alive: true, rels: ['벗'] })); }); if (LIFE.rangeLevel(P) > 2) bad.push('인연만으로 천하가 열린다'); P.bonds = [];
  if (P.year) { P.month = (P.month || 1) % 12 + 1; } if (r() !== base) bad.push('넓이가 되돌아오지 않는다');
}
{ // 머리글의 자리(v2/engine/world/siteev.js E.where): 그 고을에 정말 있는 이름만, 남의 말과 지난 일 속의 자리는 쓰지 않는다
  const P = V2.create({ seed: 91, start: 'il' }); LIFE.run(P).next(); P.age = 25; P.member = null; P.chain = null; let n = 0; const w = t => LIFE.SITEV.where(P, { ask: '시험', text: t, options: [['가', '']] });
  for (const id in A.map().at) { P.place = id; const r = w('객잔에서 사내가 나를 불렀다.'), s = LIFE.SITEV.find(P, '객잔'); if (!!r !== !!s || r && !r.includes(s.name)) bad.push(`${id} 객잔 자리가 어긋난다: ${r}`); if (r) n++; if (w('"객잔에서 봤소." 사내가 말했다.')) bad.push(`${id} 남의 말 속의 자리를 쓴다`); if (w('지난해 객잔에서 만난 사내다.')) bad.push(`${id} 지난 일의 자리를 쓴다`); }
  console.log(`객잔 이름이 붙는 고을 ${n}`);
}
const M = A.map(); for (const id in M.at) if (!M.at[id].vil.length) bad.push('마을 없는 고을 ' + id); for (const id in PLACES2) if (id !== 'heidian' && !LAND.BIOME[A.biome(id)]) bad.push('바이옴 없는 고을 ' + id);
console.log(`땅의 이야기 ${seen.size}편, 고을 ${Object.keys(M.at).length}, 마을 ${Object.keys(M.vil).length}`); if (bad.length) { console.log(bad.join('\n')); process.exit(1); } console.log('이상 없음');
