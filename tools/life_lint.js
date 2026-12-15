// 한 생의 기록(.txt, tools/v2_lifelog.js 또는 게임의 「기록 내보내기」)을 통째로 읽고 플레이어 글의 깨진 곳을 센다(2026-12-15, docs/v3-design.md 11장).
// 잡는 것: 숫자 노출, 원시 토큰·HTML 조각, 낫표 뒤 받침이 틀린 조사, 같은 글이 한 생에 다시 나옴.
// 실행: node tools/life_lint.js <기록 폴더 또는 파일...> [--show N]   (N: 갈래마다 보여 줄 예시 수, 기본 5)
const fs = require('node:fs'), path = require('node:path');
const args = process.argv.slice(2), showN = +(args[args.indexOf('--show') + 1] || 5);
const files = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--show').flatMap(a => fs.statSync(a).isDirectory() ? fs.readdirSync(a).filter(f => f.endsWith('.txt')).map(f => path.join(a, f)) : [a]);
const hasBatchim = ch => { const c = ch.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 && c % 28 !== 0; };
const rieul = ch => { const c = ch.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 && c % 28 === 8; };
// 받침 있는 말 뒤에 오는 꼴과 없는 말 뒤에 오는 꼴
const PAIRS = [['을', '를'], ['은', '는'], ['이', '가'], ['과', '와'], ['이었다', '였다'], ['이다', '다'], ['으로', '로']];
function particleBad(prev, rest) {
  for (const [b, nb] of PAIRS) {
    const m = rest.startsWith(b) ? b : rest.startsWith(nb) ? nb : null; if (!m) continue;
    if (m === '이' && /^이(?:[가-힣])/.test(rest) && !/^이(?:[\s.,"」]|$)/.test(rest)) continue; // 「…」이라는, 이런 등은 건너뛴다
    if (m === '다' || m === '이다') continue;
    if (b === '으로') { const want = hasBatchim(prev) && !rieul(prev) ? '으로' : '로'; return m === want ? null : `${prev}」${m} → ${want}`; }
    const want = hasBatchim(prev) ? b : nb; return m === want ? null : `${prev}」${m} → ${want}`;
  }
  return null;
}
const SKIP = /^(\[ask\]|\[opts\]|\[trace\]|==|#|\[pick\]|숙명 「)/;
const total = { num: 0, tok: 0, part: 0, rep: 0 };
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8').split('\n'), bad = { num: [], tok: [], part: [], rep: [] }, seen = new Map();
  raw.forEach((line, i) => {
    if (!line.trim() || SKIP.test(line) || i === 0) return;
    const t = line.replace(/^\d+월 /, '').replace(/^\[[a-z]+\] /, '');
    // 연대(1490년)와 기록 머리의 나이는 내보내기 형식이라 뺀다. 그 밖의 숫자는 모두 센다
    const nums = t.replace(/\d{4}년/g, '').match(/[^\s]*\d[^\s]*/g); if (nums && nums.some(x => !/^\(?\d+(성|층)|\d+년$/.test(x))) bad.num.push(`${i + 1}: ${nums.slice(0, 3).join(' ')} | ${t.slice(0, 80)}`);
    if (/\{[a-z?]|<\/?[a-z]|data-[a-z]+=|undefined|NaN|\[object/.test(t)) bad.tok.push(`${i + 1}: ${t.slice(0, 140)}`);
    for (const m of t.matchAll(/([가-힣])」([가-힣]{1,3})/g)) { const e = particleBad(m[1], m[2]); if (e) bad.part.push(`${i + 1}: ${e} | ${t.slice(Math.max(0, m.index - 30), m.index + 20)}`); }
    if (t.length >= 40 && !/^\[muted\]/.test(line) && !/^고를 수 있던 길/.test(t)) { const k = t.replace(/[가-힣]{2,4}(?=[이가은는을를의과와에])/g, '□'); if (seen.has(k)) bad.rep.push(`${i + 1} = ${seen.get(k)}: ${t.slice(0, 90)}`); else seen.set(k, i + 1); }
  });
  console.log(`\n# ${path.basename(f)}  숫자 ${bad.num.length} · 토큰 ${bad.tok.length} · 조사 ${bad.part.length} · 같은 글 ${bad.rep.length}`);
  for (const k of ['tok', 'part', 'rep', 'num']) for (const s of bad[k].slice(0, showN)) console.log(`  [${k}] ${s}`);
  for (const k in total) total[k] += bad[k].length;
}
console.log(`\n합계 숫자 ${total.num} · 토큰 ${total.tok} · 조사 ${total.part} · 같은 글 ${total.rep}`);
