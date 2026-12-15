// v3 회귀 시험. 한 번 고친 것이 다시 깨지지 않게 묶어 둔다(2026-12-15 사용자: 회귀는 시험으로 고정).
// 두 층으로 본다.
//  1. 단위: 숫자를 말로 바꾸기, 조건 블록, 세력 낱말 사전처럼 글을 만드는 함수의 입력과 출력.
//  2. 생: 열두 출신을 정해진 시드로 끝까지 돌린 기록 전체에 불변식을 건다.
//     - 숫자 노출·원시 토큰·조사 오류·죽은 사람의 말이 하나도 없음
//     - 처지가 그대로면 「앞으로 몇 해」를 다시 묻지 않음(긴 생 한 편에 열여섯 번까지)
//     - 기록 끝에 엔딩이 붙음
// 실행: node tools/test_v3.js [--unit] [--quick]   (--unit: 단위만, --quick: 생은 짧은 시드 하나만)
// 실패하면 무엇이 어디서 깨졌는지 찍고 종료 코드 1로 끝난다.
global.window = global;
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), cp = require('node:child_process');
const root = path.join(__dirname, '..'), args = process.argv.slice(2);
const fails = [];
const eq = (name, got, want) => { if (got !== want) fails.push(`${name}\n    기대: ${want}\n    실제: ${got}`); };
const ok = (name, cond, info = '') => { if (!cond) fails.push(`${name}${info ? ' — ' + info : ''}`); };

// ---------- 1. 단위 ----------
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const src = m[1]; if (!/^(data|engine|v2\/data|v2\/engine)\//.test(src)) continue; require(path.join(root, src)); }
LIFE.init();
const L = LIFE, V = L.V3;
{ // 숫자를 말로(0단계)
  eq('numFix 냥', L.numFix('은자 30냥을 받았다.'), `은자 ${L.money(30)}을 받았다.`);
  eq('numFix 나이', L.numFix('그는 23살이었다.'), '그는 스물세 살이었다.');
  ok('numFix 「N년 만」은 그대로', L.numFix('10년 만에 돌아왔다.').includes('10년 만'));
  ok('numFix 「N성」은 그대로', L.numFix('「검법」 3성').includes('3성'));
  ok('numFix 태그 속 숫자는 건드리지 않음', L.numFix('<b data-x="12">12명</b>').includes('data-x="12"'));
  ok('numFix 결 서열', /구결/.test(L.numFix('9결 제자')));
  ok('money 말로', !/\d/.test(L.money(12345)) && !/\d/.test(L.money(3)));
  eq('ageWord', L.ageWord(23), '스물세 살');
  for (const [x, y] of [['12년쯤 지났다.', '십여 년쯤 지났다.'], ['3년 동안', '세 해 동안'], ['5년간', '다섯 해 동안'], ['4년마다', '네 해마다'], ['3년이나', '세 해나'], ['2합째.', '두 합째.'], ['군량 8섬, 철 3짐', '군량 여덟 섬, 철 세 짐']]) eq('numFix ' + x, L.numFix(x), y);
  ok('yearsWord 큰 수', !/\d/.test(L.yearsWord(37)));
}
{ // 조건 블록: 겹친 괄호와 콜론이 든 조건
  const P = V2.create({ seed: 5, start: 'jeong' });
  const r = L.reveal(P, '{?st:근골>=0:굳센 {?male:사내|여인}|약한 몸}이다.');
  ok('reveal 겹친 블록', !/[{}?]/.test(r), r);
}
{ // 세력 낱말 사전(A′)
  const kinds = { shaolin: '불문', huashan: '문파', tang: '세가', heishui: '방회', nokrim: '녹림', river: '수채', demon: '교', jinyiwei: '관', gaibang: '방', merchants: '상단', escortunion: '표국' };
  for (const [id, k] of Object.entries(kinds)) eq(`kindOf ${id}`, V.kindOf(id), k);
  const unk = globalThis.FACTIONS.filter(f => !V.kindOf(f)).map(f => f.id);
  ok('kindOf 모든 세력에 종류가 있음', unk.length === 0, unk.join(','));
  const P = V2.create({ seed: 3, start: 'guan' }); P.member = { fid: 'jinyiwei', rank: 1 };
  eq('selfWords 제 집 낱말', L.archFix(P, '내 목을 노린 자들이 산문 앞에서 막혀 돌아갔다.'), '내 목을 노린 자들이 위소 앞에서 막혀 돌아갔다.');
  eq('selfWords 남의 집은 그대로', L.archFix(P, '모산파의 장문인이 웃었다.'), '모산파의 장문인이 웃었다.');
  eq('selfWords 따옴표 안은 그대로', L.archFix(P, '"장문인께서 찾으십니다." 그가 말했다.'), '"장문인께서 찾으십니다." 그가 말했다.');
  eq('tok 받침 조사', L.archFix(P, '{head}이 {rule}을 어긴 자를 내쳤다.'), '지휘사가 군율을 어긴 자를 내쳤다.');
  P.member = { fid: 'huashan', rank: 1 };
  ok('tok 문파는 장문인', L.archFix(P, '{head}이 웃었다.').startsWith('장문인이'));
  ok('canCast 죽은 사람 거름', V.castWhy(P, { alive: false }) === '죽은 사람');
  ok('canCast 산 사람 통과', V.canCast(P, { alive: true, rels: ['벗'] }, { rel: '벗' }));
}
{ // 값을 치르지 않는 처지 방법은 원래 선택지를 바꿔 보인다(쌍둥이 선택지 금지)
  const P = V2.create({ seed: 9, start: 'sa' }); P.age = 8; P.apt = Object.assign({}, P.apt, { 근골: 90, 오성: 40 }); P.auto = false;
  const W = L.CHX.withVariants(P, { ask: '물놀이', text: '', options: [['장대를 붙잡고 버틴다', ''], ['돌아서서 달아난다', '']] });
  const labs = W ? W.q.options.map(o => o[0]) : [];
  ok('처지 방법: 쌍둥이 없음', !labs.some((l, i) => labs.some((m, j) => i !== j && (l.endsWith(m) || m.endsWith(l)))), labs.join(' / '));
  ok('처지 방법: 힘껏이 원래 자리에', !!W && labs[0].startsWith('힘껏 ') && labs.length === 2, labs.join(' / '));
}
{ // 검사기 자체: 죽은 사람이 다시 말하면 잡아야 한다
  const { lintLines } = require('./life_lint.js');
  const b = lintLines(['머리', '[big] 스승 담등 대사가 세상을 떠났다.', '담등 대사가 웃으며 말했다. "왔느냐."']);
  ok('life_lint 죽은 사람 잡음', b.dead.length === 1, JSON.stringify(b.dead));
  const c = lintLines(['머리', '[big] 담등 대사가 세상을 떠났다.', '담등 대사의 무덤 앞에 섰다.']);
  ok('life_lint 회상은 통과', c.dead.length === 0, JSON.stringify(c.dead));
  ok('life_lint 숫자 잡음', lintLines(['머리', '은자 30냥을 받았다.']).num.length === 1);
}

// ---------- 2. 생 ----------
function lives() {
  if (args.includes('--unit')) return;
  const { lintLines } = require('./life_lint.js');
  const runs = args.includes('--quick') ? [['1215']] : [['1215'], ['2026', '--long']];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muhyub-v3-'));
  const kids = runs.map(r => new Promise(res => {
    const out = path.join(dir, r.join('_'));
    cp.execFile(process.execPath, [path.join(root, 'tools', 'v2_lifelog.js'), out, ...r], { maxBuffer: 1 << 26, timeout: 900000 }, (err, so, se) => res({ r, out, err, se }));
  }));
  return Promise.all(kids).then(rs => {
    for (const { r, out, err, se } of rs) {
      ok(`생 기록이 끝까지 돎 (${r.join(' ')})`, !err, err && String(se || err).split('\n').slice(0, 4).join(' | '));
      if (err) continue;
      const files = fs.readdirSync(out).filter(f => f.endsWith('.txt') && !/^_/.test(f));
      ok(`출신 열둘 (${r.join(' ')})`, files.length >= 12, files.length + '편');
      for (const f of files) {
        const raw = fs.readFileSync(path.join(out, f), 'utf8').split('\n'), b = lintLines(raw), tag = `${r.join(' ')} ${f}`;
        for (const k of ['num', 'tok', 'part', 'dead']) ok(`${tag}: ${k} 없음`, b[k].length === 0, b[k].slice(0, 3).join(' / '));
        const fore = raw.filter(l => /^\[ask\] \d+월 「앞으로 몇 해」/.test(l)).length;
        if (r.includes('--long')) ok(`${tag}: 「앞으로 몇 해」 열여섯 번까지`, fore <= 16, fore + '번');
        ok(`${tag}: 엔딩이 붙음`, raw.some(l => /^== 엔딩/.test(l)));
      }
    }
    fs.rmSync(dir, { recursive: true, force: true });
  });
}
Promise.resolve(lives()).then(() => {
  if (fails.length) { console.log(`실패 ${fails.length}건`); for (const f of fails) console.log('  ✗ ' + f); process.exit(1); }
  console.log('test_v3 통과');
});
