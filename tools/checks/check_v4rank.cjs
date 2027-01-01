// 지도 화면의 직책: 같은 대 사형제는 나와 같은 해에 항렬이 오르고, 이름난 사람은 나이와 세대에 맞는 자리로 불린다(2027-01-01 사용자)
// 쓰기: node tools/checks/check_v4rank.cjs
const fs = require('fs'), path = require('path'), vm = require('vm'), G = globalThis; G.window = G;
process.chdir(path.join(__dirname, '..', '..'));
const run = f => vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f });
for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(m[1])) run(m[1]);
LIFE.init();
let ok = 0; const bad = [], must = (c, t) => { c ? ok++ : bad.push(t); }, GEN = ['', '일대제자', '이대제자', '삼대제자'];
// 항렬은 새 장문인이 어느 대의 사람이냐로 오른다. 몇 해 만에 바뀌었는지는 따지지 않는다
const S = (l, a, b) => LIFE.genShift({ world: { leaders: { x: l.map(([name, from, b]) => ({ name, from, b })) } } }, 'x', a, b), H0 = ['가', 1480, 1436];
must(S([H0, ['나', 1505, 1446]], 1501, 1520) === 0, '열 살 아래 사제가 이었는데 항렬이 올랐다');
must(S([H0, ['나', 1505, 1455]], 1501, 1520) === 1, '아랫대가 이었는데 항렬이 그대로다');
must(S([H0, ['나', 1505, 1455], ['다', 1510, 1475]], 1501, 1520) === 2, '다섯 해 만에 아랫대가 또 이으면 두 대 올라야 한다');
must(S([H0, ['나', 1505, 1446], ['다', 1510, 1456]], 1501, 1520) === 1, '사제가 이은 뒤 아랫대가 이었는데 오르지 않았다');
must(S([H0, ['나', 1505, 1455]], 1506, 1520) === 0, '들어오기 전의 교체로 항렬이 올랐다');
must(S([H0, ['나', 1505, 1440], ['다', 1506, 1430], ['라', 1507, 1441]], 1501, 1520) === 0, '같은 항렬끼리 자리를 주고받았는데 올랐다');
let same = 0, rose = 0, named = 0;
for (const seed of [33, 44]) {
  const P = V2.create({ seed, start: 'jeong' }); P.walks = 1; const g = LIFE.run(P); let r = g.next(), k = 0, yr = 0, last = 0, leapt = 0, was = 0;
  while (!r.done && k++ < 2e5 && P.alive && P.age < 62) {
    const m = P.member, v = r.value;
    if (v && v.tick === 'month' && P.month === 6 && P.year !== yr) {
      yr = P.year; const my = m && m.kind === '정식' ? LIFE.genOf(m) : 0;
      if (my && last && my < last) { if (LIFE.genShift(P, m.fid, was, P.year)) rose++; else leapt = 1; /* 높은 어른의 제자로 뽑혀 혼자 건너뛰었다. 사형제는 제 항렬에 남는다 */ } last = my; was = P.year;
      for (const b of P.bonds) {
        if (b.alive === false) continue; const t = `${b.role || ''} ${b.title || ''}`;
        must(!/undefined|NaN/.test(t), `${seed}번 ${P.age}세 ${b.name}: 이름표가 깨졌다 「${t}」`);
        if (my && m.rank < 4 && !leapt && !b.v2id && b.g9 && b.g9.f === m.fid && /(사형|사저|사제|사매)$/.test(b.role || '') && /[일이삼]대제자$/.test(b.title || '')) { same++; must(b.title.endsWith(GEN[my]), `${seed}번 ${P.age}세: 나는 ${GEN[my]}인데 ${b.role} ${b.name}은 「${b.title}」`); }
        if (b.v2id && /삼대제자$/.test(b.role || '')) { named++; must((b.age || 0) < 45, `${seed}번 ${P.age}세 ${b.name}: 마흔다섯이 넘어도 「${b.role}」`); }
      }
    }
    const o = v && (v.talk ? v.talk.opts : v.options); r = g.next(o && o.length ? LIFE.autoPick(P, o, P.R) : undefined);
  }
}
must(same >= 40, `같은 대 사형제를 본 횟수가 너무 적다(${same})`); must(rose >= 1, `항렬이 오른 생이 너무 적다(${rose})`); must(named >= 5, `이름난 삼대제자를 본 횟수가 너무 적다(${named})`);
bad.slice(0, 20).forEach(x => console.log('틀림', x));
console.log(`직책: 맞음 ${ok}, 틀림 ${bad.length} (사형제 ${same}, 오른 때 ${rose}, 이름난 사람 ${named})`);
process.exit(bad.length ? 1 : 0);
