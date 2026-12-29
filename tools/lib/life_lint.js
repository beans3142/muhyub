// 한 생의 기록(.txt, tools/qa/v2_lifelog.js 또는 게임의 「기록 내보내기」)을 통째로 읽고 플레이어 글의 깨진 곳을 센다(2026-12-15, docs/design/systems/v3-design.md 11장).
// 잡는 것: 숫자 노출, 원시 토큰·HTML 조각, 낫표 뒤 받침이 틀린 조사, 같은 글이 한 생에 다시 나옴.
// 실행: node tools/lib/life_lint.js <기록 폴더 또는 파일...> [--show N]   (N: 갈래마다 보여 줄 예시 수, 기본 5)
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
const total = { num: 0, tok: 0, part: 0, rep: 0, dead: 0, hurt2: 0, menu: 0 };
// 기록 한 편(줄 배열)을 검사해 갈래별 걸린 줄을 돌려준다. 회귀 시험(tools/checks/test_v3.js)도 이 함수를 쓴다
function lintLines(raw) {
  const bad = { num: [], tok: [], part: [], rep: [], dead: [], hurt2: [], menu: [] }, seen = new Map(), deadAt = new Map(), deadRole = new Map();
  raw.forEach((line, i) => {
    const mo = (line.match(/^(\d{1,2})월 /) || [])[1];
    if (/\[(pick|ask|qtext)\]|^== /.test(line) || (mo && bad._hurtMo && mo !== bad._hurtMo)) bad._lastHurt = null; // 새 갈림길·새 달·새해가 오면 다른 일이다
    if (mo) bad._hurtMo = mo;
    // 메뉴 머리말의 개수(「해 볼 만한 일이 세 가지 있다」)와 바로 아래 [opts]의 일(「하던 대로」 빼고) 개수가 같아야 한다
    { const mh = /해 볼 만한 일이 (하나|두 가지|세 가지|네 가지) 있다/.exec(line), nx = raw[i + 1] || '';
      if (mh && /\[opts\]/.test(nx)) { const want = { 하나: 1, '두 가지': 2, '세 가지': 3, '네 가지': 4 }[mh[1]], got = nx.replace(/^.*\[opts\] /, '').split(' · ').slice(0, -1).length; /* 맨 끝은 늘 「하던 대로」나 그 소속의 일과(행동판) */ if (want !== got) bad.menu.push(`${i + 1}: 「${mh[1]}」인데 ${got}개 보임`); } }
    if (!line.trim() || SKIP.test(line) || i === 0) return;
    const t = line.replace(/^\d+월 /, '').replace(/^\[[a-z]+\] /, '');
    // 기록 머리(== N세)는 내보내기 형식이라 위에서 뺐다. 그 밖의 숫자는 성·층·연대까지 모두 센다(2026-12-25)
    const nums = t.match(/[^\s]*\d[^\s]*/g); if (nums) bad.num.push(`${i + 1}: ${nums.slice(0, 3).join(' ')} | ${t.slice(0, 80)}`);
    { const m = t.match(/[가-힣](며|서)(으로|로)\s(?=보낸|매달린|지낸)/); if (m) bad.part.push(`${i + 1}: ${m[0]} | ${t.slice(0, 100)}`); } // 어미 뒤 조사(「견디며로 보낸」)
    if (/\{[a-z?]|<\/?[a-z]|data-[a-z]+=|undefined|NaN|\[object/.test(t)) bad.tok.push(`${i + 1}: ${t.slice(0, 140)}`);
    for (const m of t.matchAll(/([가-힣])」([가-힣]{1,3})/g)) { const e = particleBad(m[1], m[2]); if (e) bad.part.push(`${i + 1}: ${e} | ${t.slice(Math.max(0, m.index - 30), m.index + 20)}`); }
    // 죽은 사람: 「X이/가 세상을 떠났다·숨을 거두었다」 뒤에 그 이름이 말하거나 움직이면 잡는다. 회상·무덤·위패·꿈·소식은 뺀다
        for (const m of t.matchAll(/(?:^|[\s.])(?:스승 |사부 |사숙 |사형 |사제 |동문 |정인 |벗 |아버지 |어머니 |형님 |언니 |할머니 |할아버지 |이모 |외할아버지 )?([가-힣]{2,3}(?: (?:대사|진인|도장))?)(?:이|가|은|는) (?:끝내 )?(?:화를 면치 못하고 )?(?:세상을 떠났|숨을 거두었|숨을 거뒀)/g)) if (!/^(대사|진인|도장|스승|아버지|어머니|엄마|아빠|사람|아이|할멈|영감|어멈|아저씨|아주머니|아낙|아낙네|처녀|총각|노파|할멈|부인|나그네|길손|주인|점소이|서방|노인네|구석|한쪽|저편|하나|둘|셋|누군가|노인|사내|여인)$|살$/.test(m[1])) deadAt.set(m[1], i + 1);
    for (const [nm, at] of deadAt) if (at < i + 1 && new RegExp("(?<![가-힣])" + nm + "(?:이|가|은|는|의|과|와|에게|도)?(?![가-힣])").test(t) && !/세상을 떠났|먼저 떠난|숨을 거두|생전|무덤|위패|영전|제사|꿈|기억|떠올|넋|혼백|유품|유언|부고|장례|상을 치른|문상|묘|소식|회상|그날|옛|살아 있었|지난|였다며|이었다며|모습이 떠/.test(t) && new RegExp(nm + '[이가은는의]? [^.]{0,30}(?:말했|웃었|물었|건넸|찾아왔|다가왔|고개를|")').test(t)) bad.dead.push(`${i + 1} 「${nm}」(${at}에 죽음): ${t.slice(0, 120)}`);
    // 내 아버지·어머니의 죽음(「아버지가 세상을 떠났다」, 앞에 남의 이름이 없는 꼴) 뒤에 그 사람이 말하거나 무엇을 맡기면 잡는다(v3 감사: 이레 만에 죽은 아버지가 소를 부탁)
    { const md = t.replace(/"[^"]*"/g, '""') /* 따옴표 안은 말하는 사람의 부모다(2026-12-29 제자 허소의 아버지를 내 아버지로 읽었다) */.match(/(?:^|(?<!의)[.\s])(아버지|어머니)(?:가|께서) (?:끝내 )?(?:세상을 떠났|숨을 거두|돌아가셨)/); if (md && !/돌아가셨다는 편지/.test(t) /* 다른 사람 집에서 온 부고(2026-12-26 마철구 곁의 편지를 내 어머니로 읽었다) */ && !deadRole.has(md[1])) deadRole.set(md[1], i + 1); }
    for (const r of ['아버지', '어머니']) if (deadRole.has(r) && deadRole.get(r) < i + 1 && new RegExp(`(?:^|[.\\s])${r}(?:가|께서) (?:[^.]{0,20})(?:말했|웃었|물었|부탁|맡기|건넸|불렀|찾아왔|오시면|장에 가|일어섰|뛰쳐나갔|소리쳤|외쳤|들고|쥐고|데리고|안고)`).test(t.replace(/"[^"]*"/g, '')) && !/[가-힣]의 (아버지|어머니)|(?:아이|그|저|녀석|소년|소녀|처녀|사내|상대|그쪽|남의|그 집|저 집|아이들|두|세|네|양쪽|둘|셋|여러) (아버지|어머니)[가께]|생전|꿈|기억|떠올|무덤|제사|살아 계실 적|그 옛날|옛날/.test(t)) bad.dead.push(`${i + 1} 「${r}」(${deadRole.get(r)}에 죽음): ${t.slice(0, 110)}`);
    // 한 싸움에 상처 둘: 상처 줄이 네 줄 안에 또 나오면 잡는다(v3 감사: 진 싸움 하나에 「한 해 가까이」와 「세 해 가까이」)
    if (/에 상처를 입었다|내상을 입었다/.test(t)) { if (bad._lastHurt != null && i - bad._lastHurt <= 4) bad.hurt2.push(`${i + 1} ~ ${bad._lastHurt + 1}: ${t.slice(0, 90)}`); bad._lastHurt = i; }
    if (t.length >= 40 && !/^\[(muted|opts|trace)\]/.test(line) && !/^\d+월 \[(opts|trace)\]/.test(line) && !/^고를 수 있던 길|이번 달 할 일|· ▸|▸.* · /.test(t)) { const k = t.replace(/[가-힣]{2,4}(?=[이가은는을를의과와에])/g, '□'); if (seen.has(k)) bad.rep.push(`${i + 1} = ${seen.get(k)}: ${t.slice(0, 90)}`); else seen.set(k, i + 1); }
  });
  return bad;
}
module.exports = { lintLines };
for (const f of files) {
  const bad = lintLines(fs.readFileSync(f, 'utf8').split('\n'));
  console.log(`\n# ${path.basename(f)}  숫자 ${bad.num.length} · 토큰 ${bad.tok.length} · 조사 ${bad.part.length} · 같은 글 ${bad.rep.length} · 죽은 사람 ${bad.dead.length} · 상처 겹침 ${bad.hurt2.length}`);
  for (const k of ['dead', 'hurt2', 'menu', 'tok', 'part', 'rep', 'num']) for (const s of bad[k].slice(0, showN)) console.log(`  [${k}] ${s}`);
  for (const k in total) total[k] += bad[k].length;
}
if (files.length) console.log(`\n합계 숫자 ${total.num} · 토큰 ${total.tok} · 조사 ${total.part} · 같은 글 ${total.rep} · 죽은 사람 ${total.dead} · 상처 겹침 ${total.hurt2} · 메뉴 개수 ${total.menu}`);
