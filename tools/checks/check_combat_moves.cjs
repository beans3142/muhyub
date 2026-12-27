// 싸움 선택지 문구와 합 사이 기억 검사(2026-12-14): 판정 예고 문구가 없고, 막힌 길은 빠졌다가 몇 수 뒤 다시 열린다.
// node tools/checks/check_combat_moves.cjs
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..', '..'), draft = path.join(root, 'v2/combat/draft');
const BOUT = require(path.join(root, 'v2/combat/engine/bout.js'));
const ctx = { window: { BOUT }, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(draft, 'moves.js'), 'utf8'), ctx);
const MOVES = ctx.window.MOVES;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('OK', name); };

// 1. 선택지 화면 코드에 결과를 미리 알리는 말이 남지 않는다
ok('판정 예고 문구 없음', () => {
  const src = ['5-gan/gan.js', 'yeon-play.js', '1-ilhap/ilhap.js'].map(f => fs.readFileSync(path.join(draft, f), 'utf8')).join('\n')
    .split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const bad of ["'결이 맞는다", '결이 어긋난다', "' · 결이 맞는다'", 'c(g).word', 'c.word', '한 번 더 움직일 틈이 난다']) assert(!src.includes(bad), bad);
});

const spec = { seed: 7, p: .5, noCal: true, me: { realm: 3, sty: '쾌', myos: { 평: 0, 쾌: 2, 유: 1, 강: 1 }, forms: [{ n: '독수낙화', pow: .5, sty: '쾌', weapon: '암기' }, { n: '독수섬광', pow: .6, sty: '유', weapon: '암기' }] }, foes: [{ id: 'f1', realm: 3, sty: '강' }] };
const B = BOUT.create(spec), M = MOVES.mem(B, 'f1'), [light, deep] = B.fighters.me.forms;
const has = k => ['평', '쾌', '유', '강'].includes(k);

ok('첫 수는 무엇을 하는지 한 문장, 아랫줄은 얻고 잃는 것만(2026-12-24 선택지 문구 개편)', () => {
  M.begin();
  const l = M.line(light, '쾌', 'wrist');
  assert.match(l.name, /^빠르게 오른 손목 쪽으로 비수를 날린다\.$/);
  assert.match(l.sub, /^얕지만 내 차례가 빨리 돌아온다\. 손목에 맞으면 병기가 무뎌진다\.$/);
  assert(!/처음 꺼낸다|「/.test(l.sub), '아랫줄에 초식 풀이·첫 사용 기록을 붙이지 않는다');
  assert.equal(l.part, '오른팔');
  M.record({ kind: 'atk', form: light, myo: '쾌' }, l, [{ k: 'evade', who: 'me', to: 'f1' }]);
});
ok('막힌 다음 합: 생각 한 줄, 같은 길은 빠진다', () => {
  const t = M.begin();
  assert.equal(t, '오른 손목을 노린 「독수낙화」 — 상대가 몸을 비켰다. 이건 통하기 힘들겠다.');
  assert(M.deadFor('wrist', 'fast'));
  assert.notEqual(M.pickAt('fast', new Set()), 'wrist');
  assert(!/「/.test(M.line(light, '쾌', 'flank').sub), '아랫줄에 초식 이름을 되풀이하지 않는다');
  assert.equal(M.reopens(has, light, deep, new Set()).length, 0, '바로 다시 열지 않는다');
});
ok('몇 수 뒤: 앞의 실패를 딛고 다시 연다', () => {
  M.begin(); M.begin();
  const r = M.reopens(has, light, deep, new Set());
  assert(r.length >= 2, '무겁게·그대로 등 갈래가 둘 이상');
  assert.match(r[0].name, /^이번엔 무겁게 오른 손목 쪽으로 비수를 힘껏 던진다\.$/);
  assert(r.some(x => /^한 번 더 빠르게 오른 손목 쪽으로/.test(x.name)));
  assert.notEqual(r[0].at, r[1].at, '빛 자리는 겹치지 않는다');
  assert.match(r[0].sub, /세 수 전 오른 손목을 노렸을 때 상대가 몸을 비켰다/);
  assert(!M.deadFor('wrist', 'fast'), '다시 연 뒤에는 길이 열린다');
});
ok('받는 법에는 겪은 일만 붙는다', () => {
  const me = B.fighters.me, f = B.fighters.f1, a = BOUT.adaptation(me, f);
  a.guards['강:막기'] = { n: 1, ok: 0, fail: 1 };
  assert.equal(M.guardNote('강', '막기'), '아까 이렇게 받다가 놓쳤다.');
  assert.equal(M.guardNote('강', '흘리기'), '');
});
ok('장면 서술: 어디를 무엇으로 쳤고 무엇이 남았는지, 분류 글자·깨진 조사 없이', () => {
  const meta = M.line(light, '쾌', 'flank');
  const evs = [{ k: 'hit', who: 'me', to: 'f1', art: '독수낙화', dmg: .3, maim: '몸통', wlv: 2 }, { k: 'block', who: 'me', to: 'f1', art: '독수낙화' }];
  M.record({ kind: 'atk', form: light, myo: '쾌' }, meta, evs);
  const a = M.say(evs[0]), b = M.say(evs[1]);
  assert.match(a, /^비수가 옆구리로 (파고들었다|베어 들었다)\..*옆구리에 상처가 남았다\.$/); // 상처 둘째 단계(wlv 2)는 「상처」, 셋째가 「깊은 상처」(999b3b8)
  assert.match(b, /옆구리로 날아든 비수를 쳐 냈다/);
  M.foeLead({ who: 'f1', art: '분광', myo: '변', shown: '변', aim: '오른팔', tell: '' });
  const c = M.say({ k: 'hit', who: 'f1', to: 'me', art: '분광', dmg: .05 }), d = M.say({ k: 'fall', who: 'me' });
  assert.match(c, /^「분광」이 오른팔을 (스쳤다|훑고 지나갔다)\.$/);
  assert(d.length > 0);
  for (const x of [a, b, c, d]) assert(!/undefined|크게 상함가|환\(幻\)다|[가-힣]이가|을를/.test(x), x);
});
console.log(n + ' combat move checks passed');
