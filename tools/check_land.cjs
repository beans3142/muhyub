// 땅에서 난 이야기 검사(2026-12-26): 대본 갈래, 배경 그림, 숫자, 이름 자리, 결말의 뒷일, 선택지 수, 땅의 자료. node tools/check_land.cjs
global.window = global; const fs = require('fs'), path = require('path'), bad = [];
for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.resolve(m[1]));
LIFE.init(); const LV = LIFE.LEV, A = LIFE.LAND, bg = b => !b || fs.existsSync(`art/bg/${b}.webp`), V = 'me man v town w ruin head hold good help up fac site own by gang riv army where to from'.split(' ');
const digit = t => /[0-9]/.test(t), names = (id, t) => { for (const m of String(t).matchAll(/\{([a-z]+)(?::[가-힣]+)?\}/g)) if (!V.includes(m[1])) bad.push(`${id} 모르는 이름 자리 ${m[0]}`); if (digit(t)) bad.push(`${id} 숫자: ${t.slice(0, 40)}`); };
const seen = new Set(), homes = {};
for (const s of G_HEAR()) {
  if (seen.has(s.id)) bad.push(s.id + ' 두 번'); seen.add(s.id); if (!bg(s.bg)) bad.push(`${s.id} 배경 ${s.bg}`); if (s.home) homes[s.home] = (homes[s.home] || 0) + 1; names(s.id, s.t);
  if (!s.home && !s.march && !s.by && !s.site && !s.free) bad.push(s.id + ' 날 자리가 없다'); if (s.site && !LAND.SITE[s.site]) bad.push(`${s.id} 없는 자리 ${s.site}`); if (s.free && !LAND.FREE[s.free]) bad.push(`${s.id} 없는 땅 ${s.free}`);
  for (const k in s.by || {}) if (k !== '빈자리' && !LAND.DWELL[k]) bad.push(`${s.id} 없는 임자 ${k}`);
  const outs = new Set();
  for (const k of ['hear', 'go', 'deep']) { if (!s[k]) continue; let r; try { r = LV.parse({ id: s.id + k, play: s[k] }); } catch (e) { bad.push(`${s.id} ${k} ${e.message}`); continue; }
    const lab = r.label, to = x => { if (x && x !== '끝' && lab[x] == null) bad.push(`${s.id} ${k} 갈래 없음 ${x}`); if (x) used.add(x); }, used = new Set(); let asked = false;
    r.out.forEach(x => { if (x.k === 'ask') { asked = true; if (x.opts.filter(o => !o.cond).length > 4) bad.push(`${s.id} 선택지 다섯 이상`); x.opts.forEach(o => { to(o.to); to(o.no); names(s.id, o.t); }); } if (x.k === 'go') to(x.to); if (x.k === 'fight') { to(x.to); to(x.no); to(x.die); } if (x.k === 'fx' && x.fx.out) outs.add(k + ':' + x.fx.out); if (x.t) names(s.id, x.t); if (x.k === 'say' && x.who === '나' && !asked) bad.push(s.id + ' 고르기 전의 내 말'); });
    for (const l in lab) if (!used.has(l)) bad.push(`${s.id} ${k} 닿지 않는 갈래 ${l}`); }
  const o = [...outs].map(x => x.split(':')[1]).filter(x => !['감', '맡김', '흘림', '깊이'].includes(x));
  for (const x in s.end || {}) { if (!o.includes(x)) bad.push(`${s.id} 오지 않는 결말 ${x}`); if (s.end[x][2]) names(s.id, s.end[x][2]); } for (const x of s.clear || []) if (!o.includes(x)) bad.push(`${s.id} 오지 않는 비움 ${x}`);
  if (s.home && o.some(x => !s.end[x])) bad.push(`${s.id} 뒷일 없는 결말 ${o.filter(x => !s.end[x])}`);
  if (outs.has('hear:맡김') && !s.sent) bad.push(s.id + ' 맡긴 뒷일이 없다'); if (outs.has('hear:감') && !s.go) bad.push(s.id + ' 가 볼 자리가 없다');
  for (const t of Object.values(s.sent || {})) names(s.id, t[0]); for (const t of Object.values(s.pass || {})) if (t) names(s.id, t);
}
function G_HEAR() { return globalThis.HEAR; }
for (const k in V2_WORLD.STARTS) if (homes[V2_WORLD.STARTS[k].home] !== 3) bad.push(`출발지 ${k}의 사정이 셋이 아니다`);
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
const M = A.map(); for (const id in M.at) if (!M.at[id].vil.length) bad.push('마을 없는 고을 ' + id); for (const id in PLACES2) if (id !== 'heidian' && !LAND.BIOME[A.biome(id)]) bad.push('바이옴 없는 고을 ' + id);
console.log(`땅의 이야기 ${seen.size}편, 고을 ${Object.keys(M.at).length}, 마을 ${Object.keys(M.vil).length}`); if (bad.length) { console.log(bad.join('\n')); process.exit(1); } console.log('이상 없음');
