// 한 생의 기록(.txt, tools/v2_lifelog.js 또는 게임의 「기록 내보내기」)을 통째로 읽고 플레이어 글의 깨진 곳을 센다(2026-12-15, docs/v3-design.md 11장).
// 잡는 것: 숫자 노출, 원시 토큰·HTML 조각, 낫표 뒤 받침이 틀린 조사, 같은 글이 한 생에 다시 나옴.
// 실행: node tools/life_lint.js <기록 폴더 또는 파일...> [--show N]   (N: 갈래마다 보여 줄 예시 수, 기본 5)
const fs = require('node:fs'), path = require('node:path');
const args = require.main === module ? process.argv.slice(2) : [], showN = +(args[args.indexOf('--show') + 1] || 5);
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
const total = { num: 0, tok: 0, part: 0, rep: 0, dead: 0 };
// 기록 한 편(줄 배열)을 검사해 갈래별 걸린 줄을 돌려준다. 회귀 시험(tools/test_v3.js)도 이 함수를 쓴다
function lintLines(raw) {
  const bad = { num: [], tok: [], part: [], rep: [], dead: [] }, seen = new Map(), deadAt = new Map();
  raw.forEach((line, i) => {
    if (!line.trim() || SKIP.test(line) || i === 0) return;
    const t = line.replace(/^\d+월 /, '').replace(/^\[[a-z]+\] /, '');
    // 연대(1490년)와 기록 머리의 나이는 내보내기 형식이라 뺀다. 그 밖의 숫자는 모두 센다
    const nums = t.replace(/^\d{4}년, |\((\d{4})\)|\d{4}년 \d+월/g, '').match(/[^\s]*\d[^\s]*/g); if (nums && nums.some(x => !/^\(?\d+(성|층)|\d+년$/.test(x))) bad.num.push(`${i + 1}: ${nums.slice(0, 3).join(' ')} | ${t.slice(0, 80)}`);
    if (/\{[a-z?]|<\/?[a-z]|data-[a-z]+=|undefined|NaN|\[object/.test(t)) bad.tok.push(`${i + 1}: ${t.slice(0, 140)}`);
    for (const m of t.matchAll(/([가-힣])」([가-힣]{1,3})/g)) { const e = particleBad(m[1], m[2]); if (e) bad.part.push(`${i + 1}: ${e} | ${t.slice(Math.max(0, m.index - 30), m.index + 20)}`); }
    // 죽은 사람: 「X이/가 세상을 떠났다·숨을 거두었다」 뒤에 그 이름이 말하거나 움직이면 잡는다. 회상·무덤·위패·꿈·소식은 뺀다
        for (const m of t.matchAll(/(?:^|[\s.])(?:스승 |사부 |사숙 |사형 |사제 |동문 |정인 |벗 |아버지 |어머니 |형님 |언니 |할머니 |할아버지 |이모 |외할아버지 )?([가-힣]{2,3}(?: (?:대사|진인|도장))?)(?:이|가|은|는) (?:끝내 )?(?:화를 면치 못하고 )?(?:세상을 떠났|숨을 거두었|숨을 거뒀)/g)) if (!/^(대사|진인|도장|스승|아버지|어머니|사람|아이|구석|한쪽|저편|하나|둘|셋|누군가|노인|사내|여인)$|살$/.test(m[1])) deadAt.set(m[1], i + 1);
    for (const [nm, at] of deadAt) if (at < i + 1 && new RegExp(nm + "(?:이|가|은|는|의|과|와|에게|도)?(?![가-힣])").test(t) && !/세상을 떠났|숨을 거두|생전|무덤|위패|영전|제사|꿈|기억|떠올|넋|혼백|유품|유언|부고|장례|문상|묘|소식|회상|그날|옛|살아 있었|지난|였다며|이었다며|모습이 떠/.test(t) && new RegExp(nm + '[이가은는의]? [^.]{0,30}(?:말했|웃었|물었|건넸|찾아왔|다가왔|고개를|")').test(t)) bad.dead.push(`${i + 1} 「${nm}」(${at}에 죽음): ${t.slice(0, 120)}`);
    if (t.length >= 40 && !/^\[muted\]/.test(line) && !/^고를 수 있던 길/.test(t)) { const k = t.replace(/[가-힣]{2,4}(?=[이가은는을를의과와에])/g, '□'); if (seen.has(k)) bad.rep.push(`${i + 1} = ${seen.get(k)}: ${t.slice(0, 90)}`); else seen.set(k, i + 1); }
  });
  return bad;
}
module.exports = { lintLines };
for (const f of files) {
  const bad = lintLines(fs.readFileSync(f, 'utf8').split('\n'));
  console.log(`\n# ${path.basename(f)}  숫자 ${bad.num.length} · 토큰 ${bad.tok.length} · 조사 ${bad.part.length} · 같은 글 ${bad.rep.length} · 죽은 사람 ${bad.dead.length}`);
  for (const k of ['dead', 'tok', 'part', 'rep', 'num']) for (const s of bad[k].slice(0, showN)) console.log(`  [${k}] ${s}`);
  for (const k in total) total[k] += bad[k].length;
}
if (files.length) console.log(`\n합계 숫자 ${total.num} · 토큰 ${total.tok} · 조사 ${total.part} · 같은 글 ${total.rep} · 죽은 사람 ${total.dead}`);
