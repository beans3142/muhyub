// 내 기질·몸·얼굴·나이가 갈림길에 묻어나는지(engine/persona.js) 검사. node tools/check_persona.js
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (m[1] !== 'ui/core.js') require(path.join(root, m[1]));
LIFE.init();
const PS = LIFE.PS;
assert(PS && PS.voice && PS.extra, 'persona module loaded');
let ok = 0;
const mk = (o = {}) => { const P = LIFE.create({ seed: o.seed || 7, noWorld: true, custom: { year: 1450 } }); P.auto = false; Object.assign(P, { age: 25, align: 0, realm: 1, traits: [], flags: {}, year: 30 }); P.apt = Object.assign({ 근골: 50, 오성: 50, 심성: 50, 풍모: 50, 기연: 50 }, o.apt || {}); if (o.traits) P.traits = o.traits.map(n => ({ n })); Object.assign(P, o.set || {}); return P; };
const npc = (o = {}) => Object.assign({ name: '왕삼', role: '왈패', sex: 'm', realm: 1, rels: [] }, o);
const tpl = (s, ch, o = {}) => Object.assign({ id: 'x', n: '시비', src: '유람', s, ch, who: { r: '왈패' } }, o);
const C = (t, c = '풍모', dc = 50) => ({ t, c, dc, ok: [], bad: [] });

// 1) 기질이 말투를 바꾼다
const T = tpl('왈패가 길을 막고 시비를 건다.', [C('말린다'), C('거절한다'), C('싸운다', '싸움')]);
const lines = tr => { const out = new Set(); for (let s = 1; s <= 40; s++) { const P = mk({ seed: s, traits: tr }); for (const v of PS.voice(P, T, T.ch, npc()).values()) out.add(v); } return [...out]; };
const rough = lines(['불같음', '잔혹']), mild = lines(['겸손', '온후']), timid = lines(['겁', '새가슴']);
assert(rough.length && mild.length && timid.length, 'voiced lines exist');
assert(!rough.some(l => mild.includes(l)), 'rough and mild speak differently'); ok++;
assert(timid.some(l => /저|요/.test(l)), 'timid speaks timidly'); ok++;
// 2) 아이는 아이 말씨, 어른에게 존댓말
const kid = lines.call(null, []) && (() => { const out = []; for (let s = 1; s <= 30; s++) { const P = mk({ seed: s, set: { age: 9 } }); for (const v of PS.voice(P, T, T.ch, npc({ role: '취한 사내', age: 35 })).values()) out.push(v); } return out; })();
assert(kid.length && kid.every(l => !/하오|하시오|이오\b|겠소/.test(l)), 'kid does not speak 하오체: ' + kid.find(l => /하오|하시오|겠소/.test(l))); ok++;
// 3) 벙어리는 말하지 않는다
{ const P = mk({ traits: ['벙어리'] }); assert.equal(PS.voice(P, T, T.ch, npc()).size, 0); assert.equal(PS.extra(P, T, T.ch, npc()).length, 0); ok++; }
// 4) 길고 구체적인 행동은 대사로 덮지 않는다
{ const t2 = tpl('왈패가 시비를 건다.', [C('매듭을 들고 고을 표국을 찾아가 묻는다'), C('지나친다', '없음', 0)]); let hit = 0; for (let s = 1; s <= 30; s++) { const m = PS.voice(mk({ seed: s }), t2, t2.ch, npc()); if (m.has(t2.ch[0])) hit++; } assert.equal(hit, 0); ok++; }
// 5) 몸과 얼굴이 여는 선택지
const ids = (o, t, n) => { const out = new Set(); for (let s = 1; s <= 60; s++) for (const c of PS.extra(mk(Object.assign({ seed: s }, o)), t, t.ch, n || npc())) out.add(c.psId); return out; };
assert(ids({ apt: { 근골: 85 } }, T).has('muscle'), 'strong body opens muscle'); ok++;
assert(ids({ apt: { 근골: 25 } }, T).has('frail'), 'frail body opens frail'); ok++;
assert(!ids({ apt: { 근골: 25 } }, T).has('muscle'), 'frail body never shows muscle'); ok++;
assert(ids({ apt: { 풍모: 25 } }, T).has('scar'), 'ugly face opens scar'); ok++;
const DEAL = tpl('행상이 값을 부른다. 비싸다.', [C('값을 깎는다', '지략'), C('그냥 산다', '없음', 0)], { who: { r: '행상' } });
assert(ids({ apt: { 풍모: 85 } }, DEAL, npc({ role: '행상', sex: 'f' })).has('charm'), 'beauty haggles'); ok++;
const LAB = tpl('짐이 무거운 행상이 비탈에서 쩔쩔맨다. 수레가 빠졌다.', [C('밀어 준다', '근력'), C('지나친다', '없음', 0)], { who: { r: '행상' } });
assert(ids({ apt: { 근골: 85 } }, LAB, npc({ role: '행상' })).has('brawn'), 'strong body lifts'); ok++;
// 6) 장례·식구 장면에는 붙지 않는다
{ const G2 = tpl('아버지가 숨을 거두었다. 상여가 나간다.', [C('곁을 지킨다'), C('운다')]); assert.equal(ids({ apt: { 근골: 90, 풍모: 90 } }, G2).size, 0); ok++; }
// 7) 성별·정사·나이
const INS = tpl('사내가 "계집이 어딜" 하고 비웃으며 시비를 건다.', [C('말린다'), C('싸운다', '싸움')]);
assert(ids({ set: { sex: 'f' } }, INS).has('woman_strong'), 'woman answers contempt'); ok++;
assert(!ids({ set: { sex: 'm' } }, INS).has('woman_strong'), 'man does not'); ok++;
assert(ids({ set: { age: 60 } }, T, npc({ age: 25 })).has('elder'), 'elder admonishes'); ok++;
// 8) 선택지 풀(engine/choicebook.js): 같은 장면이라도 처지·형제·기질에 따라 다른 길이 열린다
const CB = LIFE.CB;
{ const BUL = tpl('골목대장 아이가 엿을 빼앗고 밀쳐 넘어뜨렸다.', [C('달려든다', '싸움'), C('모른 척한다', '없음', 0)], { n: '골목대장', who: { r: '골목대장 아이' } });
  const bully = npc({ role: '골목대장 아이', age: 11 });
  const cbIds = (o, t, n) => { const out = new Set(); for (let s = 1; s <= 80; s++) { const P = mk(Object.assign({ seed: s }, o)); P.bonds = (o.bonds || []).map(b => Object.assign({ alive: true, met: P.year, rels: [] }, b)); for (const c of CB.options(P, t, t.ch, n)) out.add(c.cbId); } return out; };
  assert.equal(CB.classify(mk({ set: { age: 9 } }), BUL, bully, BUL.ch), 'kid_bully');
  const plain = cbIds({ set: { age: 9 } }, BUL, bully);
  assert(plain.size >= 5, 'bully pool is varied: ' + [...plain]); ok++;
  assert(!plain.has('kb_sib'), 'no sibling, no 형을 부른다'); ok++;
  const withSib = cbIds({ set: { age: 9 }, bonds: [{ name: '왕대', sex: 'm', age: 14, rels: ['형제자매'] }] }, BUL, bully);
  assert(withSib.has('kb_sib'), 'an older sibling opens 형을 부른다'); ok++;
  // 급한 장면에는 「하룻밤 생각해 본다」 같은 느린 길이 붙지 않는다
  const AMB = tpl('복면인들이 길을 막고 칼을 뽑아 든다.', [C('맞서 싸운다', '싸움'), C('달아난다', '순발')], { n: '매복', who: { r: '복면인' } });
  const amb = cbIds({ set: { age: 30, wealth: 20 } }, AMB, npc({ role: '복면인' }));
  assert(!amb.has('ge_think') && !amb.has('tr_sleep') && amb.size >= 3, 'urgent scene gets in-the-moment options: ' + [...amb]); ok++;
  // 아이가 겁나는 일 앞에서는 배움·놀이 길이 아니라 숨기·부르기 같은 길
  const FIRE = tpl('불난 집 앞에 사람들이 몰려 있다. 안에서 아이 울음소리가 들린다.', [C('뛰어든다', '체력'), C('어른들을 부른다', '순발')], { n: '불난 집', who: null });
  assert.equal(CB.classify(mk({ set: { age: 8 } }), FIRE, null, FIRE.ch), 'kid_danger'); ok++;
}
// 9) 실제 생: 오류 없이, 선택지 대사와 처지 선택지가 나오고, 한 물음에 길은 넷을 넘지 않는다
let voiced = 0, extra = 0, cbShown = 0, maxOpt = 0; PS.shown = {};
{ const f0 = CB.options; CB.options = function () { const o = f0.apply(this, arguments); cbShown += o.length; return o; }; }
for (let s = 0; s < 12; s++) {
  const P = LIFE.create({ seed: 500 + s, noWorld: true, custom: { year: 1450 } }); P.auto = false;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 20000) { const q = r.value; let a; if (q && q.ask && !q.input) { maxOpt = Math.max(maxOpt, q.options.length); voiced += q.options.filter(o => /^"/.test(o[0])).length; a = Math.floor(P.R() * q.options.length); } r = g.next(a); }
  assert(r.done && P.end, 'life finished ' + P.seed);
}
extra = Object.values(PS.shown || {}).reduce((a, b) => a + b, 0);
assert(voiced > 50 && extra > 10, `voiced ${voiced}, extra ${extra}`); ok++;
assert(maxOpt <= 4, 'at most four options per question: ' + maxOpt); ok++;
assert(cbShown > 100, 'pool options appear in real lives: ' + cbShown); ok++;
console.log(`check_persona: ${ok} passed (12 lives: voiced options ${voiced}, persona options ${extra}, pool options ${cbShown}, max options ${maxOpt})`);
