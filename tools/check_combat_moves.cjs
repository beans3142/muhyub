// 싸움 선택지 문구와 합 사이 기억 검사(2026-12-14): 판정 예고 문구가 없고, 막힌 길은 빠졌다가 몇 수 뒤 다시 열린다.
// node tools/check_combat_moves.cjs
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), draft = path.join(root, 'v2/combat/draft');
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

ok('첫 수는 부위·수법·의도를 문장으로, 처음 꺼내는 초식은 무엇인지', () => {
  M.begin();
  const l = M.line(light, '쾌', 'wrist');
  assert.match(l.name, /^상대의 오른 손목으로 빠르게 비수를 날려 .+다\.$/);
  assert.match(l.sub, /「독수낙화」 — 처음 꺼낸다\. 위에서 떨어지듯 내리꽂는 수\./);
  assert.equal(l.part, '오른팔');
  M.record({ kind: 'atk', form: light, myo: '쾌' }, l, [{ k: 'evade', who: 'me', to: 'f1' }]);
});
ok('막힌 다음 합: 생각 한 줄, 같은 길은 빠진다', () => {
  const t = M.begin();
  assert.equal(t, '오른 손목을 노린 「독수낙화」 — 상대가 몸을 비켰다. 이건 통하기 힘들겠다.');
  assert(M.deadFor('wrist', 'fast'));
  assert.notEqual(M.pickAt('fast', new Set()), 'wrist');
  assert.equal(M.line(light, '쾌', 'flank').sub, '「독수낙화」', '한 번 쓴 초식은 설명을 되풀이하지 않는다');
  assert.equal(M.reopens(has, light, deep, new Set()).length, 0, '바로 다시 열지 않는다');
});
ok('몇 수 뒤: 앞의 실패를 딛고 다시 연다', () => {
  M.begin(); M.begin();
  const r = M.reopens(has, light, deep, new Set());
  assert(r.length >= 2, '무겁게·그대로 등 갈래가 둘 이상');
  assert.match(r[0].name, /^아까는 피했지만 이번엔 무겁게 오른 손목으로 비수를 힘껏 던져 본다\.$/);
  assert(r.some(x => /^그대로 빠르게 한 번 더 오른 손목으로/.test(x.name)));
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
console.log(n + ' combat move checks passed');
