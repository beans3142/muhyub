#!/usr/bin/env node
// 드러난 강함과 이름의 길(2026-12-31 사용자: 직접 본 사람, 나이 때문에 안 믿는 사람, 감추기, 기감으로 아는 것과 알려지는 것은 별개). 설계 docs/design/systems/known.md
// 쓰는 법: node tools/checks/check_v4known.cjs
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.resolve(__dirname, '../..'), G = globalThis; G.window = G;
{ let z = 11; Math.random = () => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return z / 4294967296; }; }
const run = f => vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) run(m[1]);
const L = G.LIFE; L.init(); G.V4 = { town: { shops: [1, 2, 3, 4] } }; for (const f of ['later', 'more', 'heart_book', 'heart', 'known', 'four', 'four_asks', 'four_me', 'four_mix', 'four_name']) run(`v4/${f}.js`);
const K = L.KNOWN, bad = [], is = (ok, t) => { console.log(ok ? '  맞음' : '  틀림', t); if (!ok) bad.push(t); };
const man = (age, realm, seed = 9) => { const P = G.V2.create({ seed, start: 'jeong' }); P.walks = 1; P.auto = false; L.run(P).next(); P.year += age - P.age; P.age = age; P.realm = realm; P.bonds = []; P.member = null; P.road = null; P.card = null; return P; }, npc = (id, o) => Object.assign({ id, name: '장칠', role: '무사', realm: 1, age: 30, bond: 0, rels: [], alive: true, sex: 'm', qiK: 1 }, o);
const folk = P => Array.from({ length: 400 }, (_, i) => K.view(P, npc('f' + i, { home: P.place, realm: 0 }))), share = (P, h) => folk(P).filter(v => v.how === h).length / 400;
{ // 다섯 살에 절정
  const P = man(5, 4); is(share(P, '모름') === 1, '보인 적이 없으면 아무도 모른다'); is(K.world(P).k === '모름', '고을도 모른다');
  is(K.view(P, npc('great', { realm: 6 })).how === '느낌', '월등히 강한 사람은 느낀다'); is(share(P, '모름') === 1, '느낀 사람이 있어도 퍼지지 않는다');
  K.show(P, 4, 1, '저자'); const a = share(P, '들음'), b = share(P, '못믿음'); is(a > .1 && a < .5 && b > a, `한 번 보이면 믿는 사람 ${a.toFixed(2)}, 안 믿는 사람 ${b.toFixed(2)}`); is(K.world(P).k === '헛소문', '한 번은 헛소문이다');
  K.show(P, 4, 3, '큰 판'); const c = share(P, '들음'); is(c > a + .2 && c < 1, `큰 판까지 보이면 ${c.toFixed(2)}`); for (let i = 0; i < 3; i++) K.show(P, 4, 3, '큰 판'); is(share(P, '들음') > .9 && K.world(P).k === '앎', '여러 번 보이면 다들 안다'); }
{ const y = man(5, 4), o = man(26, 4); for (const P of [y, o]) K.show(P, 4, 1, '저자'); is(share(o, '들음') > share(y, '들음') + .4, `같은 솜씨라도 스물여섯이면 믿는다 ${share(o, '들음').toFixed(2)}`); const P = man(40, 3); is(!K.rare(P), '마흔에 일류는 놀랄 일이 아니다'); }
{ // 겨루기: 누가 보았나, 얼마나 보였나
  const bout = (P, n, o, pick, win = true) => { const g = K.before(P, n, o); let r = g.next(), asked = null; if (!r.done) { asked = r.value; r = g.next(pick); } const f = K.fame(P, 'fame'); L.RP.afterFight(P, n, win, '승', o); return { asked, f }; };
  let P = man(12, 4), n = npc('a1', { realm: 3 }), x = bout(P, n, { spar: true, title: '비무대' }, 0); is(x.asked && x.asked.options.length === 4, '여럿 앞에서 모르는 솜씨를 꺼낼 때 묻는다'); is(n.saw9 && n.saw9.r === 4, '맞선 사람은 제 눈으로 보았다'); is(!P._eye9 && !K.masked(P), '다 보이면 감춘 것이 아니다'); const open = x.f;
  P = man(12, 4); n = npc('a2', { realm: 1 }); x = bout(P, n, { spar: true, title: '비무대' }, 1); is(K.masked(P) && n.saw9.r < 4, '힘을 반만 쓰면 상대도 다는 모른다'); is(x.f < open, '감추면 이름도 덜 난다'); const dad = npc('d', { rels: ['아버지'], realm: 1 }); is(K.view(P, dad).how !== '봄', '감추는 동안은 식구도 모른다'); K.S(P).mask = false; is(K.view(P, dad).how === '봄', '감추지 않으면 식구는 안다');
  P = man(12, 4); n = npc('a3', { realm: 3 }); P.card = { title: '밤의 뒷산', lines: [] }; x = bout(P, n, { lethal: true, title: '싸움' }, 0); is(!x.asked && x.f < .4, '외진 곳에서는 묻지 않고 이름도 거의 안 난다'); is(K.world(P).k === '모름' || K.trust(P, 4, .3) < .5, '맞선 사람 하나의 말로는 안 믿는다'); const w0 = K.S(P).l.reduce((a, e) => a + e.w, 0); n.bond = 30; is(K.canHush(P, n) && K.hush(P, n) && K.S(P).l.reduce((a, e) => a + e.w, 0) < w0, '본 사람의 입을 막는다');
  P = man(12, 4); n = npc('a4', { realm: 3 }); P.card = { title: '밤의 뒷산', lines: [] }; n.alive = false; x = bout(P, n, { lethal: true, title: '싸움' }, 0); is(!K.S(P).l.length, '본 사람이 없으면 아무 말도 돌지 않는다');
  P = man(5, 4); is(!L.KNOWN.before(P, npc('b', { realm: 1 }), { quiet: true }).next().value, '뒤에서 도는 싸움은 묻지 않는다'); }
{ // 말로 옮길 때는 경지 이름이 아니라 본 일을 말한다
  const P = man(12, 4), sword = [{ lv: 5, def: { k: '검' } }], all = []; for (const arts of [[], sword]) for (let r = 1; r <= 7; r++) for (const lay of [false, true]) { P.arts = arts; all.push(K.deed(P, r, lay)); } is(all.every(t => /다$/.test(t) && !/이류|일류|절정|화경|현경|경지|[{}\d]/.test(t)), '경지 이름을 입에 올리지 않는다'); P.arts = sword; is(K.deed(P, 3) === '검에 기를 피워 올렸다' && K.deed(P, 3, true) === '칼날에서 푸른 빛을 냈다', '무공을 모르는 사람은 본 대로만 말한다'); is(!/기를|강기|장풍/.test([1, 2, 3, 4, 5, 6, 7].map(r => K.deed(P, r, true)).join()), '모르는 사람은 기를 말하지 않는다'); }
{ // 소문은 걸어서 간다
  const P = man(12, 4); K.show(P, 4, 1, '저자'); const far = npc('z', { home: Object.keys(G.PLACES2).find(k => G.PLACES2[k].r !== G.PLACES2[P.place].r) }); is(K.view(P, far).how === '모름', '먼 고을은 아직 모른다'); }
{ // 이름의 길
  const Q = { ask: '길목', text: '사내가 내 소매를 잡았다. "가진 것을 다 내놓고 가."', options: [['달라는 대로 준다', ''], ['거절한다', '']] }, ways = f => { const P = man(30, 3); f(P); return L.FOUR.ways(P, Q, Q.options, 0).filter(y => L.FOUR.NAME.includes(y.w)).map(y => y.w.st); };
  is(ways(P => { P.fame = 60000; }).includes('이름'), '이름난 사람의 길'); is(ways(P => { P.infamy = 60000; P.fame = 0; }).includes('악명'), '악명 높은 사람의 길'); is(!ways(P => { P.fame = 0; P.infamy = 0; }).some(s => /이름$|악명/.test(s)), '이름 없는 사람에게 이름의 길이 서지 않는다');
  is(ways(P => { P.age = 12; P.realm = 4; K.S(P).mask = true; }).includes('숨김'), '감추는 사람의 길');
  const F = L.FOUR, acts = new Set(F.ACT.map(a => a[0]).concat('칼')); is(F.NAME.every(w => acts.has(w.grp)), '자리 이름이 맞다'); is(new Set(F.NAME.map(w => w.t)).size === F.NAME.length, '같은 글이 없다'); is(F.NAME.every(w => !/\d/.test(w.t + w.r)), '숫자가 없다'); console.log('  이름의 길', F.NAME.length); }
if (bad.length) { console.log('드러난 강함 실패', bad.length); process.exit(1); } console.log('드러난 강함 통과');
