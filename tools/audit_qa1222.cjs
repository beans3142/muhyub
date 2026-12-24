// 2026-12-22 자동 삶 QA에서 기록 글로 잡히는 문제를 두 묶음의 생 기록에서 센다.
// 실행: node tools/audit_qa1222.cjs <생 기록 폴더> [다른 폴더 ...]
// 생 기록은 tools/qa_auto_lives.cjs가 남긴 꼴이다. 같은 시드로 다시 돌린 기록과 회차 기록(artifacts/qa-auto/2026-12-22/lives)을 나란히 주면 전후를 비교할 수 있다.
// 글 기록에서 알 수 있는 것만 센다. 상태 칸이 없어 생기는 문제(거처, 식구의 생사, 몸의 부위)는 기록만으로는 다 잡지 못한다.
const fs = require('node:fs'), path = require('node:path');
const dirs = process.argv.slice(2);
if (!dirs.length) { console.error('생 기록 폴더를 주시오'); process.exit(1); }

// 플레이어가 보는 줄인가: 추적 줄과 머리 줄은 빼고, 「N월 [태그]」 머리는 떼어 낸다
const body = l => l.replace(/^\d+월 /, '').replace(/^\[(\w+)\] ?/, '').replace(/^\d+월 /, '');
const shown = l => !/^\[(trace|opts)\]/.test(l) && !/^== /.test(l) && !/^# /.test(l) && !/^(특성|가족)=/.test(l);
// 사용자가 괜찮다고 한 숫자: 「N성」 구결, 「N년 만에」 (2026-12-15)
const OKNUM = /\d+(?:성|층)|\d+년 만(?:에|이|일|입)|^\d{4}년, /g; // 구결 단계, 「N년 만에」 말, 엔딩 첫 줄의 연대는 정해진 예외다

const CHECKS = {
  '숫자 노출': (L, ctx) => L.filter(x => shown(x.l) && x.i > 3).map(x => body(x.l)).filter(t => /\d/.test(t.replace(OKNUM, ''))),
  '시스템 말·판정 사유': (L) => L.filter(x => shown(x.l)).map(x => body(x.l)).filter(t => !/심판|판정한다|판정했다|판정은 판정|판정에 스미|판정이 공정/.test(t) && /면역력|\((?:하품|중품|상품|극품)\)|\([^)]{0,8}(?:이|가) 모자라서\)|판정|능력치/.test(t)),
  '노랫기척(소리 치환)': (L) => L.map(x => body(x.l)).filter(t => /(?:노랫|빗|뱃|종|물|웃음|울음|북|피리|바람|말|쇳|박수)기척/.test(t)),
  '타고난 흠을 새 부상처럼': (L) => {
    // 「다친 몸」 갈림목에 든 흠이 그 앞의 기록에 한 번도 나오지 않았으면 다친 일 없이 타고난 것이다
    const out = [];
    L.forEach((x, k) => { const m = /^\[ask\].*「다친 몸」 「([^」]+)」\. 예전처럼/.exec(x.l); if (!m) return;
      if (!L.slice(4, k).some(y => y.l.includes(m[1]))) out.push(body(x.l)); });
    return out;
  },
  '「의롭게」가 고른 잔인한 길': (L, ctx) => ctx.style !== '의롭게' ? [] : L.filter(x => /^\[opts\] /.test(x.l) && !/고를 수 있던 길/.test(x.l)).map(x => (x.l.match(/▸([^·]+)/) || [])[1] || '').filter(t => /끌고 간|노역에|팔아넘|숨통|목을 벤|매질|협박/.test(t)),
  '「사람을 베지 않는 무인」과 살인': (L) => { const has = L.findIndex(x => /「사람을 베지 않는 무인」/.test(x.l)); if (has < 0) return []; return L.slice(has).map(x => body(x.l)).filter(t => /숨통을 끊|청부를 마쳤|목을 베었|베어 죽였|원수를 베었/.test(t)); },
  '원한을 내려놓은 뒤 복수귀': (L) => { const let_ = L.findIndex(x => /^(?:\d+월 )?\[(pick|act)\].*원한을 내려놓/.test(x.l)); if (let_ < 0) return []; return L.slice(let_).map(x => body(x.l)).filter(t => /「복수귀」/.test(t) && /얻었|붙었|원수만 생각/.test(t)); },
  '엔딩 「가장 오래 함께한 사람」이 피붙이': (L) => L.map(x => body(x.l)).filter(t => /가장 오래 함께한 사람.*(?:형제자매|아버지|어머니|아들|딸)로/.test(t)),
};

const tot = {};
for (const dir of dirs) {
  const res = {}, ex = {};
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort()) {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/), L = raw.map((l, i) => ({ l, i }));
    const ctx = { style: ((raw[0] || '').match(/성향 (\S+)/) || [])[1], traits0: ((raw[2] || '').match(/^특성=(.*)/) || [])[1] };
    for (const [k, fn] of Object.entries(CHECKS)) {
      const hits = fn(L, ctx); if (!hits.length) continue;
      res[k] = res[k] || { lives: 0, lines: 0 }; res[k].lives++; res[k].lines += hits.length;
      (ex[k] = ex[k] || []).push(`${f.slice(0, 3)} ${hits[0].slice(0, 110)}`);
    }
  }
  tot[dir] = { res, ex };
}
for (const k of Object.keys(CHECKS)) {
  console.log(`## ${k}`);
  for (const dir of dirs) { const r = tot[dir].res[k] || { lives: 0, lines: 0 }; console.log(`  ${path.basename(path.dirname(dir))}/${path.basename(dir)}: ${r.lives}생 ${r.lines}줄`); for (const e of (tot[dir].ex[k] || []).slice(0, 3)) console.log('    · ' + e); }
}
