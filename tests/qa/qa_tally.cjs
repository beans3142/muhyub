// 삶 QA 회차 집계(skills/muhyub-life-qa 0-4, 3장). 생마다 어색함·개선점의 새것·겹침 수와 비율, 자주 겹치는 갈래·이전 발견 번호를 센다.
// 실행: node tests/qa/qa_tally.cjs <폴더>...   (예: artifacts/qa-auto/2026-12-22/reviews artifacts/qa-direct/2026-12-22/lives)
// 발견 줄 꼴: `- [A-07] 갈래 · 장면 · 무엇이 왜 · 겹침: 새것 | L-A012 | 이번 회차 A-03` (개선점은 [I-..]).
// 출력: 표(마크다운)를 표준 출력으로. --json 이면 원자료.
const fs = require('node:fs'), path = require('node:path');
const args = process.argv.slice(2), asJson = args.includes('--json'), dirs = args.filter(a => !a.startsWith('--'));
const lives = [], byCat = {}, byLedger = {};
for (const d of dirs) for (const f of fs.readdirSync(d).filter(x => x.endsWith('.md')).sort()) {
  const txt = fs.readFileSync(path.join(d, f), 'utf8'), row = { file: path.join(d, f), A: { n: 0, dup: 0 }, I: { n: 0, dup: 0 } };
  for (const line of txt.split(/\r?\n/)) {
    const m = line.match(/^\s*[-*]\s*\[(A|I)-?\d*\]\s*(.*)$/); if (!m) continue;
    const kind = m[1], body = m[2], cat = (body.split(/\s*·\s*/)[0] || '').replace(/[*`]/g, '').trim().slice(0, 20) || '(갈래 없음)';
    const ov = (body.match(/겹침\s*[:：]\s*(.*)$/) || [])[1] || '';
    const dup = ov && !/^\s*새것/.test(ov);
    row[kind].n++; if (dup) row[kind].dup++;
    const c = byCat[cat] || (byCat[cat] = { A: 0, I: 0, dup: 0, lives: new Set() }); c[kind]++; if (dup) c.dup++; c.lives.add(f);
    for (const id of ov.match(/L-[AI]\d{3}/g) || []) (byLedger[id] = byLedger[id] || new Set()).add(f);
  }
  lives.push(row);
}
const pct = (a, b) => (b ? Math.round(a / b * 100) : 0) + '%';
if (asJson) { console.log(JSON.stringify({ lives, byCat: Object.fromEntries(Object.entries(byCat).map(([k, v]) => [k, { ...v, lives: v.lives.size }])), byLedger: Object.fromEntries(Object.entries(byLedger).map(([k, v]) => [k, v.size])) }, null, 1)); process.exit(0); }
const out = ['| 생 | 어색함 | 새것 | 겹침 비율 | 개선점 | 새것 | 겹침 비율 |', '|---|---|---|---|---|---|---|'];
let tA = 0, tAd = 0, tI = 0, tId = 0, under = [];
for (const r of lives) {
  tA += r.A.n; tAd += r.A.dup; tI += r.I.n; tId += r.I.dup;
  out.push(`| ${path.basename(r.file, '.md')} | ${r.A.n} | ${r.A.n - r.A.dup} | ${pct(r.A.dup, r.A.n)} | ${r.I.n} | ${r.I.n - r.I.dup} | ${pct(r.I.dup, r.I.n)} |`);
  if (r.A.n - r.A.dup < 5 || r.I.n - r.I.dup < 5 || r.A.dup / (r.A.n || 1) > 0.3 || r.I.dup / (r.I.n || 1) > 0.3) under.push(path.basename(r.file, '.md'));
}
const n = lives.length || 1;
out.push(`| **합계 ${lives.length}생** | ${tA} | ${tA - tAd} | ${pct(tAd, tA)} | ${tI} | ${tI - tId} | ${pct(tId, tI)} |`);
out.push('', `생당 평균: 어색함 ${(tA / n).toFixed(1)}(새것 ${((tA - tAd) / n).toFixed(1)}), 개선점 ${(tI / n).toFixed(1)}(새것 ${((tI - tId) / n).toFixed(1)})`);
out.push('', `기준(새것 다섯 이상, 겹침 30% 이하)에 못 미친 생: ${under.length ? under.join(', ') : '없음'}`);
out.push('', '### 갈래별', '', '| 갈래 | 어색함 | 개선점 | 겹침 | 나온 생 |', '|---|---|---|---|---|');
for (const [k, v] of Object.entries(byCat).sort((a, b) => b[1].lives.size - a[1].lives.size || (b[1].A + b[1].I) - (a[1].A + a[1].I)).slice(0, 40)) out.push(`| ${k} | ${v.A} | ${v.I} | ${v.dup} | ${v.lives.size} |`);
out.push('', '### 자주 겹친 이전 발견', '', '| 이전 발견 | 겹친 생 수 |', '|---|---|');
for (const [k, v] of Object.entries(byLedger).sort((a, b) => b[1].size - a[1].size).slice(0, 30)) out.push(`| ${k} | ${v.size} |`);
console.log(out.join('\n'));
