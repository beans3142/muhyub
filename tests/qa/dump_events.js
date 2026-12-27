// 사건을 사람이 읽기 좋게 뽑는다(예견 문장을 사건마다 쓸 때 본다).
// 실행: node tests/qa/dump_events.js <시작> <개수> [--missing]   --missing: src/data/events/foresight*.js에 아직 없는 사건만
global.window = global;
const path = require('path');
const html = require('fs').readFileSync(path.join(__dirname, '..', '..', 'scripts', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(path.join(__dirname, '..', '..', m[1]));
const LIFE = global.LIFE; LIFE.init();
const a = process.argv.slice(2), from = +(a[0] || 0), n = +(a[1] || 40), miss = a.includes('--missing');
const F = global.FORESIGHT || {};
const list = LIFE.TPL.filter(t => !miss || !F[t.id]).slice(from, from + n);
const fx = l => (l || []).join(' ');
for (const t of list) {
  const need = Object.entries(t.need || {}).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(' ');
  console.log(`\n## ${t.id} 「${t.n}」 [${t.src}/${LIFE.gradeOf(t)}] ${need}${t.who ? ' who=' + t.who.r : ''}${t.variants ? ' VARIANTS' : ''}`);
  console.log(`  ${t.s}${t.tw && t.tw.length ? '  (반전: ' + t.tw.join(', ') + ')' : ''}${t.inspect ? '  (조사: ' + t.clue + ')' : ''}`);
  t.ch.forEach((c, i) => {
    const r = c.r || {}, o = typeof r.ok === 'string' ? r.ok : r.ok && r.ok.t || (Array.isArray(r.ok) ? (r.ok[0].t || r.ok[0]) : ''), b = typeof r.bad === 'string' ? r.bad : r.bad && r.bad.t || (Array.isArray(r.bad) ? (r.bad[0].t || r.bad[0]) : '');
    console.log(`  ${i}. ${c.t} [${c.c || '없음'}${c.dc ? ' ' + c.dc : ''}] ok: ${fx(c.ok)}${c.crit && c.crit.length ? ' | crit: ' + fx(c.crit) : ''} | bad: ${fx(c.bad)}${c.fum && c.fum.length ? ' | fum: ' + fx(c.fum) : ''}${c.need ? ' (need ' + c.need + ')' : ''}`);
    if (o || b) console.log(`     → ${String(o).slice(0, 90)}${b ? ' / ✗ ' + String(b).slice(0, 70) : ''}`);
  });
}
console.log(`\n${list.length}개 (전체 ${LIFE.TPL.length}, 쓴 것 ${Object.keys(F).length})`);
