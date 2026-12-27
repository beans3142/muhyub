// 뽑기 장면(src/data/scenes/draw/*.js)을 처지를 바꿔 가며 끝까지 편다. 플레이어가 보는 글 그대로다.
// node tests/qa/show_draw.cjs 사건/갈래 [처지,처지;처지…] [씨앗]   처지는 조건 이름(크게다침,동행,곁:정많음,나말재주 …). ;로 여러 벌. 비우면 보통 처지
const X = module.exports = Object.assign(require('../../scripts/lib/draw_lib.cjs'), {}), { S, D, scene, text, lab } = X;
function walk(r, sp, depth, out) {
  const { c } = r, pad = '  '.repeat(depth); out.push(pad + text(c, sp.open)); const l = sp.opts ? sp.opts(c) : []; if (!l.length) return;
  const all = c._draw && c._draw.all && l[0].dr ? c._draw.all.slice() : l, on = new Set(l.map(o => o.id));
  for (const o of all) { const t = lab(c, o.t); out.push(`${pad}${on.has(o.id) ? '▸' : '▹ (이번에는 안 뜸)'} ${t}  <${o.k || '?'}${o.odd ? ' 엉뚱' : ''}>${o.hint ? ` (${lab(c, o.hint)})` : ''}`);
    for (const g of o.c ? [true, false] : [true]) { const d = c._draw, keep = [d.good, new Set(d.tags), new Set(d.took), d.topics]; c.ok = g; let x = {}; try { x = o.res(c, g, g ? '성공' : '실패') || {}; } catch (e) { out.push(pad + '   !! ' + e.message); } out.push(`${pad}   ${o.c ? (g ? '[성공] ' : '[실패] ') : ''}${text(c, x.beats)}  {${(x.fx || []).join(' ')}}${x.go ? ' → 싸움이나 셈으로 이어짐' : ''}`); const nx = typeof x.next === 'function' ? x.next(c) : x.next; if (nx) walk(r, nx, depth + 1, out); d.good = keep[0]; d.tags = keep[1]; d.took = keep[2]; d.topics = keep[3]; } }
}
if (require.main === module) {
  const key = process.argv[2]; for (const st of (process.argv[3] || '').split(';')) { const r = scene(key, { state: st.split(',').filter(Boolean), seed: +process.argv[4] || 11 }), out = []; walk(r, { open: r.h.open, opts: r.h.opts }, 0, out); console.log(`\n──────── ${st || '보통'} ──────── 판 ${r.c._draw && r.c._draw.pan}${r.c._draw && r.c._draw.mate ? ' · 곁 ' + r.c._draw.mate.name : ''}\n${out.join('\n')}`); }
}
