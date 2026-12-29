// v3 회귀 시험. 한 번 고친 것이 다시 깨지지 않게 묶어 둔다(2026-12-15 사용자: 회귀는 시험으로 고정).
// 두 층으로 본다.
//  1. 단위: 숫자를 말로 바꾸기, 조건 블록, 세력 낱말 사전처럼 글을 만드는 함수의 입력과 출력.
//  2. 생: 열두 출신을 정해진 시드로 끝까지 돌린 기록 전체에 불변식을 건다.
//     - 숫자 노출·원시 토큰·조사 오류·죽은 사람의 말이 하나도 없음
//     - 처지가 그대로면 「앞으로 몇 해」를 다시 묻지 않음(긴 생 한 편에 스무 번까지. 고친 전에는 스물여덟 번까지 나왔다)
//     - 기록 끝에 엔딩이 붙음
// 실행: node tools/checks/test_v3.js [--unit] [--quick]   (--unit: 단위만, --quick: 생은 짧은 시드 하나만)
// 실패하면 무엇이 어디서 깨졌는지 찍고 종료 코드 1로 끝난다.
global.window = global;
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), cp = require('node:child_process');
const root = path.join(__dirname, '..', '..'), args = process.argv.slice(2);
const fails = [];
const eq = (name, got, want) => { if (got !== want) fails.push(`${name}\n    기대: ${want}\n    실제: ${got}`); };
const ok = (name, cond, info = '') => { if (!cond) fails.push(`${name}${info ? ' — ' + info : ''}`); };

// ---------- 1. 단위 ----------
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const src = m[1]; if (!/^(data|engine|v2\/data|v2\/engine)\//.test(src)) continue; require(path.join(root, src)); }
LIFE.init();
const L = LIFE, V = L.V3;
ok('public particle API keeps the original implementation', L.josa === L._in.J);
{ // 숫자를 말로(0단계)
  eq('numFix 냥', L.numFix('은자 30냥을 받았다.'), `은자 ${L.money(30)}을 받았다.`);
  eq('numFix 나이', L.numFix('그는 23살이었다.'), '그는 스물세 살이었다.');
  eq('numFix 「N년 만」도 말로', L.numFix('10년 만에 돌아왔다.'), '열 해 만에 돌아왔다.'); // 2026-12-25 대개편에서 예외를 없앴다
  eq('numFix 「N성」도 말로', L.numFix('「검법」 3성'), '「검법」 세 성');
  ok('numFix 태그 속 숫자는 건드리지 않음', L.numFix('<b data-x="12">12명</b>').includes('data-x="12"'));
  ok('numFix 결 서열', /구결/.test(L.numFix('9결 제자')));
  ok('money 말로', !/\d/.test(L.money(12345)) && !/\d/.test(L.money(3)));
  eq('ageWord', L.ageWord(23), '스물세 살');
  for (const [x, y] of [['12년쯤 지났다.', '십여 년쯤 지났다.'], ['3년 동안', '세 해 동안'], ['5년간', '다섯 해 동안'], ['4년마다', '네 해마다'], ['3년이나', '세 해나'], ['2합째.', '두 합째.'], ['군량 8섬, 철 3짐', '군량 여덟 섬, 철 세 짐'], ['돌아온 것은 11이었다.', '돌아온 것은 열하나였다.'], ['돈줄이 2곳이다.', '돈줄이 두 곳이다.'], ['32여 명이 몰려온다.', '서른 명 남짓이 몰려온다.'], ['공 2가지를', '공 두 가지를'], ['탄 4짐을 거두었다', '탄 네 짐을 거두었다'], ['1차 무림대전이 끝났다', '첫 무림대전이 끝났다']]) eq('numFix ' + x, L.numFix(x), y);
  ok('yearsWord 큰 수', !/\d/.test(L.yearsWord(37)));
}
{ // 서술 속 연도는 지금 해에서 본 말로, 생몰년 괄호는 뺀다
  const P = { year: 1509 };
  eq('yearFix 지난 해', L.archFix(P, '1499년에도 이런 일이 있었다.'), '열 해 전에도 이런 일이 있었다.');
  eq('yearFix 올해', L.archFix(P, '1509년에 떠났다.'), '올해 떠났다.');
  eq('yearFix 생몰년', L.archFix(P, '고수 카심(1419년~1506년)의 무덤'), '고수 카심의 무덤');
  eq('조사 ㄹ 받침 으로', L._in.J('「쇄옥설도술」', '으로'), '「쇄옥설도술」로');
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
{ // 처지에 따라 선택지 앞에 말을 붙이지 않는다. 「힘껏 장대를 붙잡고 버틴다」처럼 뜻이 같은 길을 새로 만들지 않는다(docs/design/story/scene-craft.md)
  const P = V2.create({ seed: 9, start: 'sa' }); P.age = 8; P.apt = Object.assign({}, P.apt, { 근골: 90, 오성: 40 }); P.auto = false;
  const W = L.LV.dressQ(P, { ask: '물놀이', text: '', options: [['장대를 붙잡고 버틴다', ''], ['돌아서서 달아난다', '']] });
  const labs = W.options.map(o => o[0]);
  ok('처지 방법: 쌍둥이 없음', !labs.some((l, i) => labs.some((m, j) => i !== j && (l.endsWith(m) || m.endsWith(l)))), labs.join(' / '));
  ok('처지 방법: 덧말 없음', labs.length === 2 && labs[0] === '장대를 붙잡고 버틴다', labs.join(' / '));
}
{ // 사실 층: 죽은 아버지·없는 스승이 움직이는 글은 막고, 따옴표 안·남의 식구는 둔다
  const P = { bonds: [{ alive: false, rels: ['아버지'] }, { alive: true, rels: ['어머니'] }] };
  ok('사실: 죽은 아버지', V.factWhy(P, '징이 울렸다. 아버지가 숟가락을 놓았다.') === '아버지 없음');
  ok('사실: 산 어머니', V.factWhy(P, '어머니가 웃었다.') === null);
  ok('사실: 따옴표 안', V.factWhy(P, '진현이 울었다. "우리 아버지가 깎아 준 거야."') === null);
  ok('사실: 남의 아버지', V.factWhy(P, '그 아이의 아버지가 찾아왔다.') === null);
  ok('사실: 스승 없음', V.factWhy(P, '이튿날 사부가 웃었다.') === '사부 없음');
}
{ // 말씨 바꾸기: 묻는 말은 물음으로 남는다
  eq('말씨 해라 물음', L.SP.fit('…무슨 일이오.', 'haera'), '…무슨 일이냐?');
  eq('말씨 합쇼 물음', L.SP.fit('어디로 가오.', 'hapsyo'), '어디로 갑니까?');
  eq('말씨 해라 평서', L.SP.fit('좋은 날이오.', 'haera'), '좋은 날이다.');
}
{ // 떠난 뒤의 수배: 엄한 세력은 높게, 정식 하산은 없음, 견주어 읽기
  const sa = FACTIONS.find(f => V.kindOf(f) === '방회'), cult = FACTIONS.find(f => V.kindOf(f) === '교'), sect = FACTIONS.find(f => V.kindOf(f) === '문파');
  const P = { year: 1510, flags: {}, member: { fid: sa.id } };
  V.watchMember(P); P.year++; P.member = null; P.flags.fledFrom = { fid: sa.id, y: P.year }; V.watchMember(P);
  ok('수배: 방회 도주는 수배', V.heatOf(P, sa.id) === 2, V.heatOf(P, sa.id));
  const Q = { year: 1510, flags: { memLast: cult.id, apostate: { fid: cult.id, y: 1510 } }, member: null }; V.watchMember(Q);
  ok('수배: 교를 등지면 추살', V.heatOf(Q, cult.id) === 3, V.heatOf(Q, cult.id));
  const R = { year: 1510, flags: { memLast: sect.id, leftSect: sect.id }, member: null }; V.watchMember(R);
  ok('수배: 정식으로 나오면 없음', V.heatOf(R, sect.id) === 0);
  const T = { year: 1510, flags: { memLast: sect.id, turncoat: 1510, turncoatFrom: sect.id }, member: { fid: cult.id } }; V.watchMember(T);
  ok('수배: 배신은 고정 악명', V.heatOf(T, sect.id) === 4);
}
{ // 덧말 관문과 메뉴 다시 세기
  const n = { name: '송담' };
  ok('덧말: 묶여 매 맞는 사람', !V.addOnOk({}, n, '짐꾼이 기둥에 묶였다. 묶인 사람은 송담이다.'));
  ok('덧말: 옆집 사람', !V.addOnOk({}, n, '웃는 사람은 옆집 짐꾼 송담이다.'));
  ok('덧말: 처음 보는 사람', V.addOnOk({}, n, '장터에서 송담이라는 약장수가 좌판을 폈다.'));
  eq('메뉴 다시 세기', V.recountMenu({ text: '오후. 해 볼 만한 일이 세 가지 있다. 하나만 고를 수 있다.', options: [['도장 깨기', ''], ['장 보기', ''], ['하던 대로 지낸다', '']] }).text, '오후. 해 볼 만한 일이 두 가지 있다. 하나만 고를 수 있다.');
}
{ // 특성 판정 열쇠: 흔한 낱말로 엉뚱한 판정에 걸리지 않는다
  const P = { arts: [] }, m = (k, label, stat = '순발') => L.ckMatch(P, k, stat, label);
  ok('열쇠: 등선 사건은 경공 이동 사건에 안 걸림', !m('등선 사건', '서당 담 너머 · 경공 이동 사건'));
  ok('열쇠: 북방·겨울 사건은 남방·여름에 안 걸림', !m('북방·겨울 사건', '나루 · 남방·여름 사건'));
  ok('열쇠: 북방·겨울 사건은 겨울 판정에 걸림', m('북방·겨울 사건', '눈길 · 북방·겨울 사건'));
  ok('열쇠: 평판 상한은 상한 음식에 안 걸림', !m('해당 세력 평판 상한', '독사 · 상한 음식·독'));
  ok('열쇠: 사술 간파는 함정 간파에 안 걸림', !m('사술 간파', '산길 · 함정 간파'));
  ok('열쇠: 능력치 이름은 그대로', m('순발', '아무 판정'));
}
{ // 특성 효과 열쇠가 실제로 무언가에 닿는다(2026-12-15 특성 감사)
  const T = (globalThis.TRAITS || []).concat(globalThis.TRAITS_MINOR || []), TPL = L.TPL || [], C = globalThis.CAREERS || L.CAREERS || [];
  const miss = [];
  for (const t of T) for (const x of [].concat((t.fx || {}).event || [])) if (!/채양|채음/.test(x) && !TPL.some(p => p.n.includes(x) || (L.EVENT_RE[x] && L.EVENT_RE[x].test(p.n + ' ' + (p.s || ''))))) miss.push(t.n + ':' + x);
  eq('특성 event가 가리키는 사건', miss.join(', '), '');
  const cm = []; for (const t of T) for (const k of Object.keys((t.fx || {}).career || {})) if (!C.some(c => L.careerIs(k, c))) cm.push(t.n + ':' + k);
  eq('특성 career가 가리키는 생업', cm.join(', '), '');
  const sig = {}, dup = []; for (const t of (globalThis.TRAITS || [])) { if (!t.fx || !Object.keys(t.fx).length) continue; const k = JSON.stringify(t.fx); if (sig[k] && sig[k].tier !== t.tier) dup.push(sig[k].n + '=' + t.n); sig[k] = sig[k] || t; }
  eq('등급만 다르고 효과가 같은 큰 특성', dup.join(', '), '');
}
{ // 무재(등급 층): 등급이 오를수록 깨달음 배율·계기·관문이 커지고, 흠은 줄인다
  const T = L.T, mk = (tier, good) => ({ traits: [{ n: 'x', tier, good, fx: { enlight: { mul: 1.1 } } }], apt: { 오성: 50, 근골: 50, 심성: 50 }, realm: 0, age: 25, flags: {} });
  const g = ['하품', '중품', '상품', '극품', '천품'].map(t => T.gift(mk(t, 1)));
  ok('무재: 등급 순서', g.every((x, i) => i === 0 || x > g[i - 1]));
  ok('무재: 흠은 음수', T.gift(mk('중품', 0)) < 0 && T.giftEnl(mk('중품', 0)) < 1);
  ok('무재: 범품·무관한 특성은 0', T.gift({ traits: [{ tier: '범품', good: 1, fx: { enlight: { mul: 2 } } }, { tier: '극품', good: 1, fx: { stat: { 근골: 5 } } }] }) === 0);
  ok('무재: 상품은 스물하나에 일류 하한', T.paceFloor(Object.assign(mk('상품', 1), { age: 21 })) === 3);
  ok('무재: 중품은 일류를 보장하지 않음', (T.paceFloor(Object.assign(mk('중품', 1), { age: 30 })) || 0) <= 2);
}
{ // 성향 층(engine/events/bent.js)과 천살성(engine/combat/killstar.js)
  const B = L.BENT;
  eq('손: 싸움', B.handOf({ t: '맞선다', c: '싸움' }), '칼');
  eq('손: 물러남', B.handOf({ t: '못 본 척 지나간다', c: '없음' }), '물러남');
  eq('손: 베풂', B.handOf({ t: '밥을 사 준다', c: '없음', ok: ['wealth-1', 'bond+10', 'align+1'] }), '베풂');
  eq('손: 모질게', B.handOf({ t: '겁을 준다', c: '위압', ok: ['infamy+3'] }), '모질게');
  const mk = (align) => { const P = V2.create({ seed: 11, start: 'il' }); P.age = 20; P.align = align; P.alive = true; return P; };
  const base = [{ t: '맞선다', c: '싸움', dc: 50, ok: [], bad: [], r: { ok: '이겼다.' } }, { t: '물러난다', c: '없음', ok: [], bad: [], r: { ok: '물러났다.' } }];
  let sa = 0, je = 0; for (let i = 0; i < 20; i++) { const P1 = mk(-60), P2 = mk(60); const c1 = base.map(c => Object.assign({}, c)), c2 = base.map(c => Object.assign({}, c)); sa += B.choices(P1, { id: 'x' }, c1, { name: '갑' }).length + c1.filter(c => c._src === 'bent').length; je += B.choices(P2, { id: 'x' }, c2, { name: '갑' }).length + c2.filter(c => c._src === 'bent').length; }
  ok('성향: 사·정 구간이 바탕 길을 다시 그린다', sa > 10 && je > 10);
  { const P6 = mk(-60), c6 = base.map(c => Object.assign({}, c)); B.choices(P6, { id: 'x' }, c6, { name: '갑' }); ok('성향: 싸움 길은 덧붙지 않고 바꿔 그린다(싸움 길 수가 늘지 않는다)', c6.filter(c => c.c === '싸움').length === 1); }
  const P3 = mk(-60), c3 = base.map(c => Object.assign({}, c)), v = B.choices(P3, { id: 'x' }, c3, { name: '갑' })[0] || c3.find(c => c._src === 'bent');
  ok('성향: 결과 글에 한 문장이 붙는다', !v || / /.test(String(v.r.ok)) && String(v.r.ok).length > '이겼다.'.length);
  const P4 = mk(0); B.of(P4); for (let i = 0; i < 12; i++) B.feed(P4, { t: '겁을 준다', c: '위압', ok: ['infamy+3'] }, null);
  ok('성향: 모진 길을 거듭 고르면 냉정이 오른다', B.of(P4).v.cold >= 50);
  const P5 = mk(0); P5.traits.push({ n: '천살성', fx: {} }); P5.flags = P5.flags || {}; const r0 = P5.real || 0; L.KS.onKill(P5, { realm: 0 });
  ok('천살성: 살인이 살기와 실전을 쌓는다', P5.flags.ks.sal >= 1 && P5.real > r0 && P5.trigger >= 2);
}
{ // 무협 클리셰 특성 백 가지(data/traits_k50.js, engine/cultivation/growk.js)
  const GK = globalThis.GROWTH_K50 || [];
  ok('클리셰 후천 특성이 실렸다', GK.length >= 40);
  const P = V2.create({ seed: 21, start: 'il' }); P.age = 40; P.realm = 5; P.alive = true;
  let thrown = 0; for (const g of GK) { try { new Function('P', 'c', 'T', 'relPeople', 'mainArt', 'isHead', 'sideOf', 'LIFE', `return (${g.rule});`)(P, P.cnt || {}, () => false, L._in.relPeople, L.mainArt, L._in.isHead, L._in.sideOf, L); } catch (e) { thrown++; } }
  eq('클리셰 후천 특성 조건이 모두 돈다', thrown, 0);
  const all = (globalThis.TRAITS || []).concat(globalThis.TRAITS_MINOR || [], globalThis.TRAITS_ACQ || []).filter(t => /^[bg]_k\d\d$/.test(t.id || ''));
  ok('클리셰 특성 아흔다섯 가지가 목록에 있다', all.length >= 95);
  ok('클리셰 특성마다 한 줄 설명이 있고 숫자가 없다', all.every(t => (globalThis.TRAIT_LINE || {})[t.n] && !/[0-9]/.test(globalThis.TRAIT_LINE[t.n])));
}
{ // 천살성: 붉은 영패를 받으면 두세 해 뒤 값을 받으러 온다
  const P = V2.create({ seed: 31, start: V2.START_IDS[2] }); P.alive = true; P.age = 25; P.realm = 3; P.year = 1520; P.auto = false;
  P.traits.push(globalThis.TRAITS.find(t => t.n === '천살성')); P.flags.ks = { sal: 1, kills: 2, pub: 1517, y: null, held: 0, fed: 0 }; P.flags.ksCourt = { fid: 'demon', y: 1517 }; P.R = () => 0.1;
  const g = L.KS.year(P); let r = g.next(), k = 0, asked = 0; while (!r.done && k++ < 300) { if (r.value && r.value.ask) asked++; r = g.next(r.value && r.value.ask ? 0 : undefined); }
  ok('천살성: 영패의 값을 받으러 온다', asked >= 1 && P.flags.ksCourt.done === 1520 && (P.infamy || 0) > 0);
}
{ // 막 배운 주무공이 싸움 힘을 영으로 끌어내리지 않는다(기초 무공의 바닥)
  const P = V2.create({ seed: 77, start: 'il' }); P.realm = 1; P.stage = 1; P.age = 17;
  const noArt = L.wuwei(P);
  const def = (globalThis.ARTS || G.ARTS || []).find(d => (d.roles || [d.role]).includes('공격') && /삼류/.test(d.g));
  if (def) { P.arts.push({ def, sung: 0.3 }); ok('막 배운 무공이 맨몸보다 약하게 만들지 않는다', L.wuwei(P) >= noArt * 0.99, `${L.wuwei(P)} < ${noArt}`); }
}
{ // 집이 만드는 열 살 무렵: 그 출신에서만 고른다(data/homekid.js)
  const t = L.TPL.find(x => x.id === 'hk_guan_bow');
  const P1 = V2.create({ seed: 3, start: 'guan' }), P2 = V2.create({ seed: 3, start: 'il' }); P1.age = P2.age = 11;
  ok('관 출신 아이 사건은 관 출신에게만', !!t && L._in.tplOk(P1, t) && !L._in.tplOk(P2, t));
}
{ // 특성이 정·기·신에 배율로 실려 백(닦은 끝)을 넘는다(engine/events/edge.js EG.traitAxis)
  const E = L.EG, T = n => (globalThis.TRAITS || []).find(t => t.n === n);
  eq('천무지체는 정·기·신을 모두 두 배로', JSON.stringify(E.traitAxis(T('천무지체'))), JSON.stringify({ 정: 2, 기: 2, 신: 2 }));
  const P = V2.create({ seed: 5, start: 'il' }); P.realm = 5; P.qi = 9999; P.pur = 100; P.real = 1000;
  const a0 = E.axes(P).기; P.traits.push(T('천무지체')); const a1 = E.axes(P).기;
  ok('특성이 있으면 닦은 끝을 넘는다', a0 <= 100 && a1 > 100, a0 + ' → ' + a1);
  ok('끝을 넘은 만큼 싸움에 실린다', E.overMul(P) > 1);
  ok('범품 특성에는 배율이 없다', !(globalThis.TRAITS_MINOR || []).concat(globalThis.TRAITS || []).some(t => t.tier === '범품' && E.traitAxis(t)));
}
{ // 관계마다 다른 동사(engine/relationships/rapport.js REL_ACT)와 「나를 보는 눈」(engine/relationships/relationships.js R.attitude)
  const cases = [['스승', '심부름을 자청한다'], ['스승', '스승의 지난 일을 여쭙는다'], ['벗', '술자리를 연다'], ['의형제', '함께 일거리를 찾아 나선다'],
    ['벗', '진 빚을 갚으러 간다'], ['벗', '내게 진 빚은 잊으라 한다'], ['어머니', '문안을 드린다'], ['아버지', '집에 돈을 보탠다'], ['수하', '넌지시 속을 떠본다']];
  let ran = 0, digits = [];
  for (const [rel, verb] of cases) {
    const P = V2.create({ seed: 9, start: 'il' }); P.age = 25; P.realm = 3; P.wealth = 20; L._curP = P;
    const n = L._in.makeNpc(P, rel, 3); n.rels = [rel]; n.bond = 60; n.realm = 3; n.age = 50; n.owe = 1; n.iowe = 1; n.know = 3; n.id = 990001; P.bonds.push(n);
    P.rpWant = n.id; const flat = () => P.log.flatMap(y => (y.lines || [y]).map(l => String(l.t || l))); const before = flat().length; const g = L.RP.visitNow(P); let r = g.next();
    while (!r.done) { const o = (r.value && r.value.options) || []; const i = o.findIndex(x => (Array.isArray(x) ? x[0] : x) === verb); r = g.next(i < 0 ? 0 : i); }
    const out = flat().slice(before).join(' ');
    if (out.includes('▸ ' + verb)) ran++; if (/[0-9]/.test(out.replace(/[0-9]+성/g, ''))) digits.push(verb + ': ' + out.slice(0, 80));
  }
  eq('관계 동사 아홉 가지가 모두 고를 수 있고 돈다', ran, cases.length);
  ok('관계 동사 글에 숫자가 없다', !digits.length, digits.join(' / '));
  const P = V2.create({ seed: 9, start: 'il' }); P.age = 30; P.realm = 6; const n = L._in.makeNpc(P, '아는 사람', 2); n.realm = 2; n.know = 3; n.bond = 10;
  eq('경지가 크게 앞서면 나를 두려워한다', L.REL.attitude(P, n), '내 무공을 두려워한다');
  n.know = 1; eq('잘 모르는 사람의 속은 보이지 않는다', L.REL.attitude(P, n), '');
}
{ // 방회에서 자란 아이에게 형님 스승과 기초 권각(engine/life.js roughTeacher, v3 설계 5.4)
  const P = V2.create({ seed: 83000, start: 'sa' }); L._curP = P;
  P.member = { fid: 'heishui', rank: 0, kind: '고용', born: true, since: P.year }; P.age = 10;
  ok('열 살에는 아직 맡지 않는다', !L.roughTeacher(P) || !P.flags.roughT);
  P.age = 11; L.roughTeacher(P);
  ok('열한 살이면 방의 형님이 스승이 된다', L._in.relPeople(P, ['스승']).some(n => /형님|교두/.test(n.role)));
  ok('기초 권각·병기술 하나를 배운다', P.arts.some(a => ['태조장권', '장권', '개산도법', '태조곤법'].includes(a.def.n)));
  const n0 = P.arts.length; P.age = 12; L.roughTeacher(P); eq('한 생에 한 번만', P.arts.length, n0);
}
{ // 다른 데서 맺은 스승이 살아 있으면 방은 끼어들지 않고, 그 스승이 죽은 뒤에 맡는다(2026-12-15 정독: 표국 국주가 죽은 뒤 가르칠 사람이 없었다)
  const P = V2.create({ seed: 83001, start: 'sa' }); L._curP = P;
  P.member = { fid: 'heishui', rank: 0, kind: '고용', born: true, since: P.year }; P.age = 11;
  const t = L._in.makeNpc(P, '표국의 국주', [2, 2], {}); L._in.meet(P, t, '스승');
  L.roughTeacher(P);
  ok('바깥 스승이 살아 있으면 방의 형님을 붙이지 않는다', !L._in.relPeople(P, ['스승']).some(n => /형님|교두/.test(n.role)) && !P.flags.roughT);
  t.alive = false; P.age = 12; L.roughTeacher(P);
  ok('그 스승이 죽으면 방의 형님·교두가 맡는다', L._in.relPeople(P, ['스승']).some(n => n.alive !== false && /형님|교두/.test(n.role)));
}
{ // 내공 없는 사람의 삼류~일류 벽은 기운이 아니라 몸과 초식(docs/design/systems/v2-realms.md, engine/life.js breakYear)
  const P = V2.create({ seed: 83002, start: 'sa' }); L._curP = P; L.run(P).next();
  Object.assign(P, { age: 14, realm: 1, stage: 2, qi: 0, auto: false }); P.flags = P.flags || {};
  P._brk = { comp: null, cnt: {}, trig: 0 }; const guide0 = L.T.guide; L.T.guide = () => 2; // 길잡이가 있는 아이
  let q = {}; try { q = L._in.breakYear(P).next().value || {}; } finally { L.T.guide = guide0; }
  ok('몸의 벽: 소주천 대신 몸과 초식', q.text && !/소주천|기운/.test(q.text) && /초식|몸|힘/.test(q.text), q.text);
  ok('몸의 벽 선택지', (q.options || []).some(o => /몸을 고르게|천천히 되풀이/.test(o[0])), JSON.stringify(q.options));
}
{ // 이야기의 사람이 죽으면 그 사람이 산 사람으로 나오는 장은 열리지 않는다(2026-12-15 정독: 죽은 표국 국주가 「6년 만에 보는 스승」으로 표행에)
  const P = V2.create({ seed: 83020, start: 'sa' }); L._curP = P; P.auto = true;
  const G = window; const def = G.SAGAS.find(s => s.id === 'escortFrame');
  const k = L._in.makeNpc(P, '표국의 국주', [2, 2], {}); k.alive = false;
  P.saga = { def, cast: { 국주: k }, flags: {}, chapter: 'c2', lastAge: 12, history: [{ id: 'c1', age: 11, ok: true }], end: null };
  P.saga.alive = x => !!(P.saga.cast[x] && P.saga.cast[x].alive);
  P.age = 17; const it = L._in.sagaYear(P, true); let v = it.next(), asked = false;
  for (let i = 0; i < 20 && !v.done; i++) { if (v.value && v.value.ask) asked = true; v = it.next(0); }
  ok('죽은 국주가 나오는 장은 묻지 않는다', !asked);
  ok('이야기가 그 사람의 죽음으로 멈춘다', P.saga && P.saga.end && /세상을 떠난/.test(P.saga.end.s), JSON.stringify(P.saga && P.saga.end));
}
{ // 깊은 상처가 아물지 않은 몸으로는 스스로 비무대에 오르지 않는다(2026-12-15 정독)
  const P = V2.create({ seed: 83021, start: 'sa' }); L._curP = P;
  const G = window, city = Object.keys(G.PLACES2).find(id => G.PLACES2[id].t === '성'); P.place = city; P.region = G.PLACES2[city].r;
  P.realm = 1; P.age = 16; P.flags.quiet = false; P.member = null;
  let seen = 0, bad = 0;
  for (const hurt of [0, 2]) for (let y = 0; y < 12; y++) {
    P.hurt = hurt; P.year = 1500 + y * 3; const q = L._in.tourneyYear(P).next().value;
    if (q && q.ask === '고을 비무대회') { seen++; if (hurt && q.options.some(o => o[0] === '나간다')) bad++; if (!hurt && !q.options.some(o => o[0] === '나간다')) bad++; }
  }
  ok('고을 비무대회가 열린다', seen > 0, seen);
  ok('다친 몸에는 「나간다」가 없고, 성한 몸에는 있다', bad === 0, bad);
}
{ // 같은 고을에 오래 산 사람에게 「이 동네 처음이지?」가 붙지 않는다(2026-12-15 정독: 무창 부두에서 자란 흑수방 사람에게 뱃사공이)
  const P = V2.create({ seed: 83022, start: 'sa' }); L._curP = P; P.age = 17; P.home = P.place; P.movedY = P.year - 10;
  const bad = [];
  for (let i = 0; i < 60; i++) { const n = L._in.makeNpc(P, '뱃사공', [0, 0], {}); const l = L.V2.first(P, n) || ''; if (/처음이|먼 길|어디서 왔|촌티|처음 왔/.test(l)) bad.push(l); }
  ok('토박이에게 처음 온 사람 인사가 없다', !bad.length, bad.join(' / '));
}
{ // 같은 방의 동료에게 「세 해 만에 보는 동료」는 없다
  const P = V2.create({ seed: 83023, start: 'sa' }); L._curP = P; P.member = { fid: 'heishui', rank: 0, kind: '고용', born: true, since: P.year - 5 };
  const n = L._in.makeNpc(P, '흑수방 부두 행동대', [0, 0], {}); n.fid = 'heishui'; L._in.meet(P, n, '동료'); n.seenY = P.year - 4; n.since = P.year - 4;
  const h = L.ORG.whoNote(P, n);
  ok('같은 방 동료에게 「만에 보는」 머리말이 없다', !/만에 보는/.test(h), h);
}
{ // ㅍ·ㅋ 받침 하오체(싶소·갚소)도 말단계를 바꾼다. 반만 바뀌어 「너는 어떨지 보고 싶소」가 되었다(2026-12-15 정독)
  eq('싶소 해라체', L.SP.fit('그대는 어떨지 보고 싶소.', 'haera'), '너는 어떨지 보고 싶다.');
  eq('갚소 해체', L.SP.fit('빚을 갚소.', 'hae'), '빚을 갚아.');
}
{ // 열셋째 묶음(2026-12-15 마교·여자 출신 생 정독, 달 시계)
  // 한 해 일을 세워 둔 동안 뒤의 달로 적힌 글은 그 달까지 미루고, 앞의 달로 적힌 글은 지금 달로 적는다
  { const P = L.create({ seed: 71 }); const n0 = P.log.length ? P.log[P.log.length - 1].lines.length : 0; P._parkMo = 3; P._sayLater = [];
    L._in.say(P, '구월에 생길 일이다.', 'ng', 9); L._in.say(P, '정월에 생긴 일이다.', 'ng', 1); P._parkMo = 0;
    const c = P.log[P.log.length - 1], last = c.lines[c.lines.length - 1];
    ok('뒤의 달 글은 미루고 앞의 달 글은 지금 달로', P._sayLater.length === 1 && P._sayLater[0].m === 9 && last.t === '정월에 생긴 일이다.' && last.m === 3, JSON.stringify(last)); }
  // 살려 보내며 「고맙다는 말은 끝내 없었다」고 적은 상대는 고맙다 하지 않는다
  { const P = L.create({ seed: 72 }); const n = { name: '막영현', age: 30, sex: 'm', realm: 1, rels: [], spared: P.year, spareCold: P.year };
    ok('말 없이 돌아선 자는 뒷말 없음', L.talkAfter(P, n, true) === ''); }
  // 원수는 이기고 나서 「상처부터 싸매라」 하지 않는다
  { const P = L.create({ seed: 73 }); let bad = '';
    for (let i = 0; i < 40 && !bad; i++) { const t = L.talkAfter(P, { name: '연자걸' + i, temper: '다정', age: 30, sex: 'm', realm: 2, rels: ['원수'] }, false); if (/싸매|묶어라|동여매/.test(t)) bad = t; }
    ok('원수의 승리 뒷말에 걱정 없음', !bad, bad); }
  // 동시는 사내아이만 본다. 칭호는 사람을 부르는 말
  { const t = (L.TPL || []).find(x => x.id === 'hs_exam'); ok("동시는 사내아이만", !!t && /\bmale\b/.test((t.need && t.need.cond) || ""), t && JSON.stringify(t.need));
    ok('동시 칭호는 어린 수재', !t || !JSON.stringify(t).includes('동시 합격')); }
  // 무공 진척 줄은 글자 그대로 같을 때만 줄인다(「4성까지」와 「8성까지」는 다른 줄)
  { const P = L.create({ seed: 74 }); const a = L.V3.ledger(P, '「마라속패진」의 4성까지 몸에 익혔다. 깨친 구결이 손발에 붙었다.', 'art'), b = L.V3.ledger(P, '「마라속패진」의 8성까지 몸에 익혔다. 깨친 구결이 손발에 붙었다.', 'art');
    let rep = 'x'; for (let i = 0; i < 6; i++) rep = L.V3.ledger(P, '사부가 손목을 잡아 다시 그어 보게 했다.', 'art');
    ok('무공 진척 줄은 숫자만 달라도 남김', !!a && !!b); ok('같은 가르침 줄은 줄임', rep === null, rep); }
  // 사람을 가리키는 흔한 낱말(여인·사내·노인…)과 같은 이름은 짓지 않는다
  { const P = L.create({ seed: 75 }); const bad = new Set(); for (let k = 0; k < 4000; k++) { const n = L._in.makeNpc(P, k % 2 ? '젊은 무인' : '사절', [0, 1], { martial: true }); if (/^(여인|사내|노인|부인|주인|하인|소인|대인|무인|도인|은인|연인|미인|장인|상인)$/.test(n.name)) bad.add(n.name); }
    ok('흔한 낱말 이름 없음', !bad.size, [...bad].join(',')); }
}
{ // v3 엔딩(engine/world/endv3.js, 설계 9장)·세력 고유 일(engine/events/kindacts.js, 8.1)·템플릿 분류(data/tplclass.js, 7.3)·사람 카드(V3.card/edge, 3.1·3.2)
  const E3 = L.END3;
  const P = V2.create({ seed: 61, start: 'sa' }); P.age = 40; P.year = 40; L._curP = P; P.causeKind = 'war'; P.cause = '전장에서 쓰러졌다';
  const m = L._in.makeNpc(P, '스승', 3); m.rels = ['스승']; m.name = '정소천'; m.fid = 'heishui'; m.id = 990401; P.bonds.push(m);
  const d = L._in.makeNpc(P, '제자', 1); d.rels = ['제자']; d.name = '우문백'; d.id = 990402; d.age = 20; P.bonds.push(d);
  const v = E3.make(P, { grade: '하품', name: '문파의 제자' });
  ok('엔딩 네 축과 호', v.title && v.para && v.key.length === 4, v.key);
  ok('엔딩 글에 숫자 없음', !/[0-9]/.test([v.title, v.para, v.death, ...v.scenes.map(x => x.t), ...v.people.map(x => x.t)].join(' ')));
  ok('죽음 줄은 죽음 방식대로', /전장/.test(v.death), v.death);
  ok('곁: 살아 있는 제자가 있으면 남음', v.axes.side === 0);
  ok('뒷이야기에 스승과 제자', v.people.some(x => x.rel === '스승') && v.people.some(x => x.rel === '제자'));
  { // 성품은 사람마다 이름으로 뽑고 소속은 기울기만 준다(2026-12-24 engine/relationships/persona.js 한 곳). 그래서 한 사람이 아니라 여럿의 분포로 본다
    const dist = fid => { const c = {}; for (let i = 0; i < 300; i++) { const k = L.BOARD.nature({ name: '사람' + i, fid }); c[k] = (c[k] || 0) + 1; } return c; };
    const sh = dist('shaolin'), hs = dist('heishui'), top = c => Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
    ok('소림 사람은 인선이 가장 많다', top(sh) === '인선', JSON.stringify(sh));
    ok('흑수방 사람은 제 셈·반골이 절반을 넘고 인선은 소림보다 적다', ((hs['유아'] || 0) + (hs['반골'] || 0)) > 150 && (hs['인선'] || 0) < (sh['인선'] || 0), JSON.stringify(hs));
  }
  for (const nm of ['화경의 고수', '흑수방의 수장', '요절', '범부의 일생', '대마두']) ok(`옛 엔딩 이름 ${nm}의 갈래`, !!E3.fromOld(nm));
  P.peak = 6; ok('화경은 덮개', (E3.cover(P) || {}).n === '화경'); P.peak = 0;
  const SPOT = { sa: '부두', ma: '교도', nokrim: '산채', river: '수채', bingung: '빙궁' }, ONLY = L.KIDFIT.ONLY;
  const kids = V2.START_IDS.map(id => [id, L.TPL.filter(t => t.need && t.need.age && t.need.age[0] < 15 && ((t.need.start && t.need.start.includes(id)) || (SPOT[id] && ONLY[t.id] === SPOT[id]))).length]);
  ok('열두 출신 모두 유년 주머니가 여덟 이상', kids.every(([, n]) => n >= 8), JSON.stringify(kids));
  const C = window.TPL_CLASS; ok('템플릿 분류표가 있다', C && Object.keys(C).length >= 2500);
  const Q = V2.create({ seed: 62, start: 'sa' }); Q.age = 25; L._curP = Q; const xt = L.TPL.find(t => t.id === 'x_9_meeting');
  if (xt && Q.member) ok('가둠: 구파 회합은 방회 사람에게 없다', !V.tplClassOk(Q, xt));
  const sib = Object.entries(C).find(([, c]) => c[0] === '합침'); if (sib) { const l = V.mergeSibs()[sib[0]]; Q.used = Q.used || {}; Q.used[l[0]] = 1; ok('합침: 한 줄기는 한 번만', !V.tplClassOk(Q, L.TPL.find(t => t.id === l[1]))); }
  const e = V.edge(Q, { id: 1, rels: ['은인', '벗'], bond: 45 }); ok('관계 기록: 은인은 원장으로', e.ledger.length === 1 && e.ledger[0].debtor === 'me' && e.stage === '정분' && !e.kinds.includes('은인'));
  const R = V2.create({ seed: 63, start: 'guan' }); R.age = 25; L._curP = R; if (R.member) ok('관 소속에게 장부·청탁', L.KA.offers(R).map(o => o.n).join() .includes('장부'));
}
{ // 설계 7.2: 어린 날 출신 주머니가 공용 사건보다 먼저
  let own = 0, com = 0;
  for (let i = 0; i < 40; i++) { const P = V2.create({ seed: 300 + i, start: 'tang' }); L._curP = P; L.run(P).next(); P.age = 10; P.month = 9; const t = L._in.pickTpl ? L._in.pickTpl(P, '놀이') : null; if (t) (t.need && t.need.start ? own++ : com++); }
  if (L._in.pickTpl) ok('당가 열 살 놀이 사건은 출신 것이 먼저(' + own + '/' + com + ')', own > 0 && com === 0);
}
{ // 2026-12-21: 사건이 정한 방침은 기한을 갖고, 지금 처지로 못 하는 방침(생업 기술 없는 생업)이면 하던 일을 잇는다
  const P = V2.create({ seed: 4412, start: 'jeong' }); L._curP = P; L.run(P).next(); P.age = 30; P.career = null; P.plan = '수련'; P.flags.planCtx = 'x'; P.flags.planUntil = P.year + 2;
  L.planSet(P, '생업'); const keep = P.plan === '수련';
  L.planSet(P, '강호 유람'); const set = P.plan === '강호 유람' && P.flags.planUntil > P.year && !!P.flags.planCtx;
  ok('사건 방침: 못 하는 생업은 무시, 유람은 기한과 처지 기록 (' + keep + '/' + set + ')', keep && set);
}
{ // 1배 QA(2026-12-21): 문파 비무에서 점혈로 이긴 사형은 「죽이지 않고 제압한 일」로 은혜를 갚으러 오지 않는다. 모르는 적은 온다
  const P = V2.create({ seed: 4411, start: 'jeong' }); L._curP = P; L.run(P).next(); P.age = 20; P.hooks = [];
  const mk = rel => { const n = L._in.makeNpc(P, rel, [-2, -2]); L._in.meet(P, n, rel); n.realm = 0; return n; };
  const sib = mk('사형'), foe = mk('원수'); P.realm = 6; const pin = { ab: '점혈', art: (P.arts || [])[0] || { def: { n: '점혈수' }, lv: 12 } };
  const R0 = P.R; P.R = () => 0.999; let r1, r2; try { r1 = L._in.abilityTry(P, pin, sib); r2 = L._in.abilityTry(P, pin, foe); } catch (e) { r1 = 'err ' + e.message; } P.R = R0;
  const hk = n => (P.hooks || []).some(h => h.n === n);
  ok('비무로 이긴 사형에게 은혜 떡밥 없음, 모르는 적에겐 있음 (' + r1 + '/' + r2 + ')', r1 === 'win' && !hk(sib) && (r2 !== 'win' || hk(foe)));
}
{ // 1배 QA(2026-12-16): 산문 시험을 치른 뒤에는 「너도 곧 시험 보지?」 사건이 오지 않는다
  const P = V2.create({ seed: 4410, start: 'jeong' }); L._curP = P; L.run(P).next(); P.age = 10; P.member = null; const t = L.TPL.find(x => x.id === 'kp_jeong_retry');
  const before = !!t && L._in.tplOk(P, t); P.flags.sectTried = P.year; ok('입문 시험 전에만 우물가 물지게(전 ' + before + ')', before && !L._in.tplOk(P, t));
}
{ // 1배 QA(2026-12-16): 돈을 쥐여 주고 물린 인신매매 거간은 은혜 입은 이가 아니다
  const P = V2.create({ seed: 4411, start: 'jeong' }); L._curP = P; L.run(P).next(); P.age = 17;
  const t = L.TPL.find(x => x.id === 'sx_mihon') || { src: '흑도', n: 'x' }, rare = Object.assign({}, t, { grade: '드묾' });
  const bad = L.gradeBonus(P, rare, { c: '풍모', ok: ['wealth-1', 'chance:35:mark:payoff'] }, '성공', [], { role: '흑수방의 인신매매 거간', rels: [] });
  const good = L.gradeBonus(P, Object.assign({}, rare, { src: '마을' }), { c: '풍모', ok: [] }, '성공', [], { role: '떠돌이 노인', rels: [] });
  ok('뇌물로 물린 거간에게 은혜 없음, 도운 노인에게는 있음', !bad.some(e => /은혜/.test(e)) && good.some(e => /은혜/.test(e)), JSON.stringify([bad, good]));
}
{ // 1배 QA(2026-12-16): 한참 위 상대에게 「그래도 맞선다」를 고르면 같은 물음이 다시 오지 않는다
  const P = V2.create({ seed: 4412, start: 'jeong' }); L._curP = P; L.run(P).next(); P.age = 30; P.realm = 1; P.auto = false;
  const n = L._in.makeNpc(P, '흉적', [0, 0], { band: [5, 5] }); n.realm = 5; n.capR = 5;
  const g = L._in.fightAsk(P, n, '원수', { noScene: true }); let r = g.next(), asks = [], k = 0;
  while (!r.done && k++ < 50) { const v = r.value || {}; if (v.ask) asks.push(v.ask + ':' + (v.options || []).map(o => o[0]).join('/')); const i = v.options ? v.options.findIndex(o => /그래도 맞선다|평소대로|정면/.test(o[0])) : -1; r = g.next(v.options ? Math.max(0, i) : undefined); }
  const gapQ = asks.filter(x => /고개를 숙인다/.test(x)).length; ok('경지 차 물음은 한 번(' + gapQ + ')', gapQ === 1, JSON.stringify(asks));
}
{ // 1배 QA(2026-12-16): 태생으로만 걸리는 이야기 장면은 고향 땅에 있을 때만(사천으로 피난 간 화산 소작농에게 화산 의관총이 왔다)
  const P = V2.create({ seed: 4413, start: 'jeong' }); L._curP = P; L.run(P).next(); P.member = null; const a = (globalThis.V2_ARCS || (typeof window !== 'undefined' && window.V2_ARCS) || []).find(x => x.id === 'huashan_mourning');
  const home = !!a && V2.arcWhoOk(P, a); P.place = 'chengdu'; const away = !!a && V2.arcWhoOk(P, a); ok('고향에선 오고 사천에선 오지 않는다(' + !!a + '/' + home + '/' + away + ')', !!a && home && !away);
}
{ // 2026-12-16 사용자: 「일류에 올랐다」 연출 뒤 왼쪽 호칭이 이류, 다치거나 늙으면 호칭이 내려갔다. 왼쪽 호칭은 경지 하나만 따른다
  const P = V2.create({ seed: 5150, start: 'jeong' }); L._curP = P; L.run(P).next(); const R = L.REALMS;
  const def = window.ARTS.find(x => x.g === '삼류' && (x.roles || [x.role]).includes('공격')); P.arts = [{ def, sung: 1, prof: 0 }];
  const tiles = []; for (const r of [1, 2, 3]) { P.realm = r; P.stage = 0; P.qi = 0; tiles.push(L.GA.tile(P)); }
  ok('무공이 얕고 내공이 없어도 호칭은 경지대로(' + tiles.join('·') + ')', tiles.join() === [R[1], R[2], R[3]].join());
  P.realm = 3; const tip = L.GA.axis1(P).tip; ok('실력이 모자라면 호칭은 두고 풀이 말로만 알린다(' + tip + ')', /티를 다 벗지 못했다|서툴다/.test(tip) && !/[0-9]/.test(tip));
  P.realm = 0; P.flags.crippled = true; ok('단전이 깨진 폐인은 폐인으로 보인다', L.GA.tile(P) === '폐인'); P.flags.crippled = false;
}
{ // 2026-12-17 사용자: 싸움에서 닳는 내력은 다음 판으로 이어진다. 같은 달 연전은 덜 찬 채, 달이 바뀌면 다시 찬다
  const P = V2.create({ seed: 6161, start: 'jeong' }); L._curP = P; L.run(P).next(); const Q = L.QC;
  P.realm = 3; P.stage = 0; P.wounds = []; delete P.qiLeft; if (L.FOUNDATION) L.FOUNDATION.state(P).formed = true;
  ok('처음 싸움은 가득 찬 채', Q.qiStart(P) === 1);
  Q.qiSpend(P, 0.1); const same = Q.qiStart(P);
  ok('같은 달 연전은 덜 찬 채(' + same.toFixed(2) + ')', same > 0.1 && same < 0.5);
  ok('장면 싸움 판의 내력도 그 값에서 시작', Q.bout(P, L._in.makeNpc(P, '산적', [0, 0])).qi === Math.round(100 * same));
  P.wounds = [{ k: '내상', lv: 2, left: 3 }]; ok('내상이 있으면 더디게 찬다', Q.qiStart(P) < same); P.wounds = [];
  P.month = (P.month % 12) + 1; if (P.month === 1) P.year++; ok('달이 바뀌면 다시 가득', Q.qiStart(P) === 1);
  ok('쉽게 이긴 판보다 밀린 판이 더 쓴다', Q.qiRollSpend('대승') < Q.qiRollSpend('신승') && Q.qiRollSpend('신승', { lethal: true }) > Q.qiRollSpend('신승'));
  Q.qiSpend(P, 0.1); const t = L.GA.axis2(P); ok('왼쪽 내공 칸에 단전이 허한 것이 보이고 숫자가 없다(' + t.s + ')', /단전이/.test(t.s) && !/[0-9]/.test(t.tip));
  P.realm = 0; Q.qiSpend(P, 0.1); ok('범인은 내력을 적지 않는다', P.qiLeft == null);
  // 굴림 싸움에서도 연전은 승산을 깎는다: 같은 상대·같은 씨앗으로 가득 찬 판과 바닥난 판의 승률
  const winRate = left => { let w = 0; for (let k = 0; k < 60; k++) { const Z = V2.create({ seed: 7000 + k, start: 'jeong' }); L._curP = Z; L.run(Z).next(); Z.realm = 3; Z.auto = true; if (L.FOUNDATION) L.FOUNDATION.state(Z).formed = true; if (left != null) Q.qiSpend(Z, left); else delete Z.qiLeft; const n = L._in.makeNpc(Z, '산적', [0, 0]); n.realm = 1; const g = L._in.fight(Z, n, { quiet: true, noGap: true, noScene: true, noBout: true }); let r = g.next(); while (!r.done) r = g.next(0); if (r.value && r.value.win) w++; rec = rec && !!Z.qiLeft && Z.qiLeft.v < 1; } return w; }; let rec = true;
  const full = winRate(null), dry = winRate(0); ok('굴림 싸움: 단전이 마른 채 싸우면 덜 이긴다(' + full + '/' + dry + ')', dry < full); ok('싸운 뒤에는 쓴 내력이 적힌다', rec);
}
{ // 설계 8.2 수배를 내리는 길: 자수·중재·공·(교) 동문 바치기
  const run = (P, o) => { P.auto = true; const g = o.go(); let r = g.next(), k = 0; while (!r.done && k++ < 5000) r = g.next(0); };
  const mk = (fid, lv, seed) => { const P = V2.create({ seed, start: 'il' }); L._curP = P; L.run(P).next(); P.age = 30; P.realm = 3; P.wealth = 50; P.member = null; P.flags.heat = { [fid]: { lv, y: P.year, how: 'flee' } }; P.flags.apostate = { fid, y: P.year }; return P; };
  let P = mk('heishui', 2, 9101); let o = L.KA.heatOffers(P).find(x => /스스로 걸어/.test(x.n)); ok('수배가 있으면 자수 길이 보인다', !!o);
  if (o) { run(P, o); ok('방회 자수: 수배가 풀리고 다시 들 수 있다', !P.flags.heat.heishui && !L.shutOut(P, 'heishui')); }
  P = mk('demon', 2, 9102); o = L.KA.heatOffers(P).find(x => /스스로 걸어/.test(x.n)); if (o) { run(P, o); ok('교 자수: 수배는 풀려도 문은 닫혀 있다', !P.flags.heat.demon && L.shutOut(P, 'demon')); }
  P = mk('demon', 3, 9103); const fo = L._in.makeNpc(P, '동문', [0, 0]); fo.followed = { fid: 'demon', y: P.year }; L._in.meet(P, fo, '동행');
  o = L.KA.heatOffers(P).find(x => /교에 바친다/.test(x.n)); ok('교: 함께 떠난 동문을 바치는 길', !!o);
  if (o) { run(P, o); ok('동문을 바치면 교가 다시 받는다', !L.shutOut(P, 'demon') && fo.alive === false); }
  P = mk('demon', 4, 9104); ok('고정 악명은 내릴 길이 없다', L.KA.heatOffers(P).length === 0);
}
{ // 은혜는 원장(설계 3.2): rel 효과가 방향 있는 한 줄로 적히고, 기억은 글귀 짐작이 아니라 원장으로 정해진다
  const P = V2.create({ seed: 9201, start: 'il' }); L._curP = P; L.run(P).next(); P.age = 25;
  const a = L._in.makeNpc(P, '행인', [0, 0]), b = L._in.makeNpc(P, '약방 노인', [0, 0]);
  L._in.meet(P, a, '은혜 입은 이'); L._in.meet(P, b, '은인');
  ok('내가 베푼 은혜는 cr me', (a.ledger || []).some(x => x.cr === 'me') && a.owe >= 1 && a.rels.includes('은혜 입은 이'));
  ok('받은 은혜는 cr them', (b.ledger || []).some(x => x.cr === 'them') && b.iowe >= 1);
  const e = L.V3.edge(P, a); ok('edge 원장은 방향을 가진다', e.ledger.some(x => x.creditor === 'me' && x.debtor === a.id));
  L.RP.noteEvent(P, a, '시험', '도와준다', true, {}); ok('기억은 원장으로: 도왔다', (a.mem || []).some(m => m.k === 'helped'));
  const c = L._in.makeNpc(P, '행인', [0, 0]); L._in.meet(P, c); L.RP.noteEvent(P, c, '시험', '구해 준다', true, {}); ok('글귀만으로는 도왔다가 되지 않는다', !(c.mem || []).some(m => m.k === 'helped'));
  ok('보은은 빚을 지운다', L.V3.repay(P, a, 'me') && a.ledger.some(x => x.paid));
}
{ // 장면 배역 고정: 한 장면 안에서 같은 자리의 적은 한 사람
  const P = V2.create({ seed: 71, start: 'nokrim' }); P.age = 25; L._curP = P; P._scene = { id: 'x', cast: {} };
  const a = L._in.foeGroup ? L._in.foeGroup(P, '산채 두목', [1, 2], 8) : null, b = a ? L._in.foeGroup(P, '산채 두목', [1, 2], 5) : null;
  if (a) ok('같은 장면의 두목은 같은 사람', a.leader === b.leader && b.men === 5);
  P._scene = null; if (a) ok('장면 밖에서는 새 사람', L._in.foeGroup(P, '산채 두목', [1, 2], 5).leader !== a.leader);
}
{ // 떠날 때 그 안의 사람들(V3.leaveEcho, 설계 8.2)과 스승 카드(BOARD.teacherCard, 설계 5.4)
  const mk = () => { const P = V2.create({ seed: 51, start: 'sa' }); P.age = 22; P.wealth = 30; L._curP = P; return P; };
  const add = (P, rel, bond, temper) => { const n = L._in.makeNpc(P, rel, 2); n.rels = [rel]; n.bond = bond; n.temper = temper; n.fid = 'heishui'; n.age = 30; n.id = 990300 + P.bonds.length; P.bonds.push(n); return n; };
  const P = mk(), friend = add(P, '의형제', 80, '의리가 있다'), snitch = add(P, '아는 사람', -40, '차갑다'), master = add(P, '스승', 50, '고집이 세다');
  P.flags.heat = { heishui: { lv: 3, y: P.year, how: 'flee' } }; V.leaveEcho(P, 'heishui', 'flee');
  ok('지기는 따라 나온다', friend.followed && friend.rels.includes('동행') && friend.fid == null);
  ok('냉담한 사람은 추살대에 선다', snitch.rels.includes('추적자'));
  ok('강직한 스승은 직접 쫓는다', master.rels.includes('추적자') && master.rels.includes('옛 스승') && !master.rels.includes('스승'));
  const Q = mk(), m2 = add(Q, '스승', 50, '다정하다'); Q.flags.heat = { heishui: { lv: 3, y: Q.year, how: 'flee' } }; V.leaveEcho(Q, 'heishui', 'flee');
  ok('인선한 스승은 몰래 놓아준다(수배 한 단계 내림)', Q.flags.heat.heishui.lv === 2 && m2.rels.includes('스승'));
  const R = mk(), f2 = add(R, '의형제', 80, '의리가 있다'); V.leaveEcho(R, 'heishui', 'formal'); ok('정식으로 떠나면 아무 일 없음', !f2.followed);
  const card = L.BOARD.teacherCard(P, Object.assign(L._in.makeNpc(P, '권승', 3), { org: '소림사', realm: 4, temper: '다정하다' }));
  ok('스승 카드는 경지를 말로, 숫자 없이', /검기를 다룬다/.test(card) && !/[0-9]/.test(card), card);
  ok('권승의 손에는 주먹', /주먹이다/.test(card), card);
}
{ // 처지 선택지(engine/events/plight.js, v3 설계 6장): 장면 종류 표, 원한·곁·정보·경지 차 묶음, 묶음 우선순위
  const PL = L.PL; ok('처지 규칙이 실렸다', !!PL && !!globalThis.SCENE_KINDS);
  const n0 = Object.keys(globalThis.SCENE_KINDS).length; ok('장면 종류 표가 사건 절반 가까이를 덮는다', n0 >= L.TPL.length * 0.4, n0 + '/' + L.TPL.length);
  ok('표에 있는 사건은 표를 따른다', (() => { const id = Object.keys(globalThis.SCENE_KINDS)[0], t = L.TPL.find(x => x.id === id); return JSON.stringify(PL.kindsOf(t)) === JSON.stringify(globalThis.SCENE_KINDS[id]); })());
  ok('사건에 적은 kind가 이긴다', PL.kindsOf({ id: 'zz', kind: '축하·장례', s: '칼을 뽑아 들었다' })[0] === '축하·장례');
  const mk = rel => { const P = V2.create({ seed: 41, start: 'il' }); P.age = 30; P.realm = 5; P.fame = 0; L._curP = P; const n = L._in.makeNpc(P, rel, 3); n.rels = [rel]; n.realm = 1; n.age = 35; n.id = 990200; P.bonds.push(n); return [P, n]; };
  const T = { id: 'zz_demand', n: '자릿세', s: '{who}가 좌판 앞을 막아서더니 자릿세를 내놓으라 한다.', ch: [{ t: '돈을 낸다', c: '없음' }, { t: '거절한다', c: '풍모' }] };
  { const [P, n] = mk('원수'); const o = PL.choices(P, T, T.ch.slice(), n); ok('원수가 요구하면 원한을 갚는 길', o.some(c => c._src === 'grudge'), o.map(c => c.t).join('|'));
    ok('두 단계 위면 기세로 누르는 길', o.some(c => c._src === 'gap')); }
  { const [P, n] = mk('아는 사람'); const o = PL.choices(P, T, T.ch.slice(), n); ok('원수가 아니면 원한 길은 없다', !o.some(c => c._src === 'grudge')); }
  { const [P, n] = mk('아는 사람'); n.weakKnown = { y: P.year }; const o = PL.choices(P, T, T.ch.slice(), n); ok('약점을 쥐었으면 정보 길', o.some(c => c._src === 'intel')); }
  { const [P, n] = mk('아는 사람'); const sp = L._in.makeNpc(P, '배우자', 3); sp.rels = ['배우자']; sp.id = 990201; sp.home = P.place; P.bonds.push(sp); P.spouse = sp;
    const W = { id: 'zz_wed', n: '이웃 잔치', s: '이웃집 혼례 잔치에 불려 갔다.', ch: [{ t: '간다', c: '없음' }, { t: '사양한다', c: '없음' }] };
    const o = PL.choices(P, W, W.ch.slice(), n); ok('잔치에 배우자와 함께 맞는 길', o.some(c => c._src === 'side' && c.t.includes(sp.name)), o.map(c => c.t).join('|')); }
  // 묶음 우선순위: 원한이 그 밖(재물)보다 앞선다
  ok('원한 묶음이 재물 묶음보다 앞', PL.tierOf({ _src: 'grudge' }) < PL.tierOf({ _src: 'ctx', t: '쥐여 주고 조용히 끝낸다' }));
  ok('진영이 가장 앞', PL.tierOf({ _src: 'fac' }) === 1);
  // 아이에게는 처지 길이 붙지 않는다
  { const [P, n] = mk('원수'); P.age = 12; ok('열다섯 전엔 처지 묶음 없음', !PL.choices(P, T, T.ch.slice(), n).length); }
}
{ // 행동판(engine/organizations/board.js, v3 설계 4장·5.1·5.2): 네 칸, 사람 칸, 원수 동사, 첫인사
  const B = L.BOARD; ok('행동판이 실렸다', !!B && !!L.RP.canFace);
  const mk = (rel, bond, temper) => { const P = V2.create({ seed: 31, start: 'il' }); P.age = 26; P.realm = 3; P.wealth = 20; L._curP = P; P.rpWant = null;
    const n = L._in.makeNpc(P, rel, 3); n.rels = [rel]; n.bond = bond; n.realm = 2; n.age = 30; n.know = 3; n.temper = temper; n.id = 990100; P.bonds.push(n); return [P, n]; };
  const flat = P => P.log.flatMap(y => (y.lines || [y]).map(l => String(l.t || l)));
  // 첫인사는 관계 단계 × 성품으로 갈린다
  { const [P, a] = mk('벗', 80, '다정하다'), g1 = B.greet(P, a); a.bond = -50; a.temper = '욕심이 많다'; const g2 = B.greet(P, a);
    ok('지기와 냉담의 첫인사가 다르다', g1 !== g2 && /손부터/.test(g1) && /내보내/.test(g2), g1 + ' / ' + g2); }
  // 원수는 찾아가 이야기하지 않고, 원수에게만 있는 동사가 열린다
  { const [P, n] = mk('원수', -60, '고집이 세다'); ok('원수는 찾아가기 대상이 아니다', !L.RP.canVisit(P, n)); ok('원수는 맞설 수 있다', L.RP.canFace(P, n));
    ok('원수가 사람 칸에 오른다', B.people(P).includes(n));
    P.rpWant = n.id; const g = L.RP.visitNow(P); const r = g.next(); const o = (r.value.options || []).map(x => x[0]);
    ok('원수 동사 셋', ['결투장을 보낸다', '화해를 청한다', '뒤를 캔다'].every(t => o.includes(t)) && !o.includes('이야기를 나눈다'), o.join('|'));
    let q = g.next(o.indexOf('뒤를 캔다')); while (!q.done) q = g.next(0);
    ok('뒤를 캔 결과가 남는다', /뒤를 캤|들켰다/.test(flat(P).join(' '))); }
  // 화해가 되면 원수에서 풀린다(인선, 높은 풍모)
  { let freed = 0; for (let s = 0; s < 12; s++) { const [P, n] = mk('원수', -40, '다정하다'); P.seed = s; P.stats = P.stats || {}; P.rpWant = n.id; const g = L.RP.visitNow(P); let r = g.next();
      const o = (r.value.options || []).map(x => x[0]); r = g.next(o.indexOf('화해를 청한다')); while (!r.done) r = g.next(0); if (!n.rels.includes('원수')) freed++; }
    ok('화해가 이뤄질 수 있다', freed > 0, String(freed)); }
  // 제자·배우자·정인에게만 있는 동사
  for (const [rel, verb] of [['제자', '제자를 붙잡고 가르친다'], ['배우자', '집안일을 의논한다'], ['정인', '만나러 간다']]) {
    const [P, n] = mk(rel, 60, '쾌활하다'); P.realm = 4; P.arts = P.arts.length ? P.arts : [{ def: { n: '기초 권법' }, sung: 1 }];
    P.rpWant = n.id; const g = L.RP.visitNow(P); let r = g.next(); const o = (r.value.options || []).map(x => x[0]);
    ok(`${rel}에게 「${verb}」`, o.includes(verb), o.join('|'));
    r = g.next(o.indexOf(verb)); while (!r.done) r = g.next(0);
    const out = flat(P).join(' '); ok(`「${verb}」가 돌고 숫자가 없다`, out.includes('▸ ' + verb) && !/[0-9]/.test(out.replace(/[0-9]+성/g, '')), out.slice(-160));
  }
  // 사람 칸: 사람을 고르면 그 사람의 동사 표가 열린다
  { const [P, n] = mk('의형제', 70, '의리가 있다'); const g = B.personGo(P); let r = g.next(); ok('사람 칸 물음', r.value.ask === '찾아갈 사람' && r.value.options[0][0].startsWith(n.name), JSON.stringify(r.value.options[0]));
    r = g.next(0); ok('사람을 고르면 동사 표', r.value && r.value.ask === '찾아가기', r.value && r.value.ask); }
  // 옥에 갇히면 사람 칸이 비고, 원수에게도 갈 수 없다
  { const [P, n] = mk('원수', -60, '차갑다'); P.jail = { y: P.year }; ok('옥에선 원수에게 못 간다', !L.RP.canFace(P, n) && !B.people(P).length); }
}
{ // 열넷째 묶음(2026-12-16 긴 생 열두 편: 세워 둔 일의 달, 주어 잃은 줄, 짐승, 혼자 먹는 영약)
  // 세워 둔 일이 끝난 뒤 낡은 깊이로 출처 더미를 자르면 빈 칸이 생기지 않는다
  { const P = L.create({ seed: 81 }); L.srcPush(P, 'a'); const n = L.srcPush(P, 'b'); L.srcPop(P, 0); L.srcPop(P, n + 3);
    const S = L.srcOf(P); ok('출처 더미에 빈 칸 없음', S.every(x => typeof x === 'string'), JSON.stringify(S)); }
  // 글 원장은 줄의 첫 문장만 빼고 뒤 문장을 남기지 않는다
  { const P = L.create({ seed: 82 }); let t = ''; for (let i = 0; i < 4; i++) t = L.V3.ledger(P, `사형 장태철이 늦게나마 일류에 올라섰다. 그날 밤 둘이 술을 마셨다.`, 'bond');
    ok('첫 문장 잃은 줄 없음', t === null || /^사형/.test(t), t); }
  // 짐승은 말하지 않는다
  { const P = L.create({ seed: 83 }); const b = { name: '백사', beast: true, age: 99, sex: 'm', realm: 3, rels: [] };
    ok('짐승은 말이 없다', L.talk(P, b, 'foe') === '' && L.talkAfter(P, b, true) === ''); }
  // 혼자 먹기로 한 영약에 호법이 붙지 않는다
  { const P = L.create({ seed: 84 }); P.age = 25; P.realm = 2; const mate = L._in.makeNpc(P, '벗', [3, 3]); mate.name = '왕우'; mate.rels = ['벗']; mate.bond = 80; P.bonds.push(mate);
    const g = L._in.eatPill(P, '중품', { alone: true, name: '시험환' }); let r = g.next(); for (let i = 0; i < 20 && !r.done; i++) r = g.next(0);
    const txt = P.log.flatMap(c => c.lines.map(l => l.t)).join('\n'); ok('혼자 먹으면 문 앞 지킨 사람 없음', !/왕우가 문 앞을 지켰다/.test(txt), txt.slice(-200)); }
  // 죽은 고정 인물 이름이 산 사람 이름의 일부(남궁명 ⊂ 남궁명평)일 때 산 사람을 바꾸지 않는다
  ok('이름 일부는 같은 사람이 아님', V2._nameIn('단주 남궁명평이 손을 들었다.', '남궁명') === false && V2._nameIn('남궁명이 죽었다.', '남궁명') === true && V2._nameIn('남궁청령이었다.', '남궁청') === false && V2._nameIn('사형 학이 왔다.', '학') === true);
  // 처지 층: 진산 수련·관생·폐관이면 담 밖 자리 사건과 찾아가기가 없고, 산적 무리의 사람에게 산적 토벌 부탁이 없다
  { const P = L.create({ seed: 86 }); P.age = 20; P.flags.jinsan = P.year + 3;
    const out = (L.TPL || []).find(t => /객잔|장터/.test(t.at || '')), home = (L.TPL || []).find(t => t.id === 'fl_settled');
    ok('진산 수련 중 담 밖 사건 없음', L.V3.stayWhy(P) === '진산' && out && !L.V3.tplSitOk(P, out));
    P.flags.jinsan = null; ok('수련이 끝나면 다시 나다님', L.V3.canGo(P) && L.V3.tplSitOk(P, out));
    P.member = { fid: (global.FACTIONS || []).find(f => f.lad === 'bandit').id, kind: '정식', rank: 1 };
    ok('산적에게 산적 막아 달라는 부탁 없음', home && !L.V3.tplSitOk(P, home)); }
  // 관계 단계: 정인과의 나들이에 첫 만남의 글이 붙지 않는다
  { const P = L.create({ seed: 87 }); P.age = 25; const n = L._in.makeNpc(P, '아는 사람', [0, 0]); n.rels = ['정인']; n.sex = P.sex === 'm' ? 'f' : 'm'; n.bond = 60; P.bonds.push(n);
    let bad = ''; for (let i = 0; i < 30 && !bad; i++) { n.dateY = null; const g = L._in.loveStep ? L._in.loveStep(P, { cnt: { 연애: 1 } }) : null; if (!g) { bad = "loveStep 없음"; break; } let r = g.next(); for (let k = 0; k < 9 && !r.done; k++) r = g.next(0); const l = P.log.flatMap(c => c.lines).slice(-3).map(x => x.t).join(' '); if (/한 걸음 가까워졌다|처음으로 둘이 크게 웃었다|손끝이 스쳤다/.test(l)) bad = l; }
    ok('정인에게 썸 단계 글 없음', !bad, bad); }
  // 미뤄 둔 글은 처지가 바뀌면(전쟁에 불려 감) 바뀐 뒤의 첫 글보다 먼저, 그 달 글로 나온다
  { const P = L.create({ seed: 85 }); let s = 'a'; P._sitNow = () => s; P._parkMo = 1; P.month = 1; L._in.say(P, '사부가 마당에서 혼자 검을 닦고 있었다.', 'bond', 8); P._parkMo = 0;
    s = 'b'; P.month = 3; L._in.say(P, '사문의 전령이 문을 두드렸다.', 'path', 3); const ls = P.log[P.log.length - 1].lines, a = ls.findIndex(l => /마당에서/.test(l.t)), b = ls.findIndex(l => /전령/.test(l.t));
    ok('처지가 바뀌기 전 일은 먼저 나온다', a >= 0 && a < b && ls[a].m === 3 && !P._sayLater.length, JSON.stringify([a, b, ls[a] && ls[a].m])); P._sitNow = null; }
}
{ // 열두째 묶음(2026-12-15 관 출신 생 정독)
  const I = L._in;
  // 무공 없는 사람([-9,-9])은 역할 폭이 있어도 범인이다
  { const P = L.create({ seed: 61 }); P.realm = 2; const n = I.makeNpc(P, '이웃집 노인', [-9, -9]); ok('[-9,-9]는 범인', n.realm === 0 && !n.martial, n.realm); }
  // 사는 곳을 옮기면 아내와 어린 자식이 함께 간다
  { const P = L.create({ seed: 62 }); const from = P.place; const w = { name: '갑순', rels: ['배우자', '가족'], alive: true, home: from, age: 30 }, k = { name: '을동', rels: ['자식', '가족'], alive: true, home: from, age: 5 }, f = { name: '병수', rels: ['아버지', '가족'], alive: true, home: 'nowhere', age: 60 };
    P.bonds.push(w, k, f); const to = Object.keys(window.PLACES2).find(id => id !== from && window.PLACES2[id].v > 0); I.relocate(P, to);
    ok('옮기면 식구도 함께', P.place === to && w.home === to && k.home === to && f.home === 'nowhere', [w.home, k.home, f.home].join(',')); }
  // 한 부모가 살아 있으면 가산을 나누지 않는다
  { const P = L.create({ seed: 63 }); P.house = { w: 500 }; const m = { name: '모', rels: ['어머니', '가족'], alive: false }, d = { name: '부', rels: ['아버지', '가족'], alive: true }; P.bonds.push(m, d);
    const w0 = P.wealth; I.inheritHouse && I.inheritHouse(P, m); ok('부모 한 분 살아 있으면 가산 그대로', !I.inheritHouse || (P.wealth === w0 && !P.house.split), P.wealth - w0); }
  // 관원은 하졸의 품을 털지 않는다
  { const P = L.create({ seed: 64 }); const w0 = P.wealth; P.member = null; I.loot(P, { name: '유아', role: '탐관오리', realm: 2, t: '관' }, 3, '유아의 무리에게서'); ok('하졸·탐관의 품은 털지 않음', P.wealth === w0, P.wealth - w0); }
  // 금의위 군호 아이의 아버지는 장삿길에 나가지 않는다
  { const P = V2.create({ seed: 65, start: 'guan' }); P.age = 8; L._in.say(P, '아버지는 보름 뒤에나 장삿길에서 돌아온다.', 'ng'); const t = P.log[P.log.length - 1].lines.slice(-1)[0].t; ok('군호 아버지는 번을 선다', !/장삿길/.test(t), t); }
}
{ // 열한째 묶음(2026-12-15 소림 생 정독·회귀 #28)
  // 글 원장은 따옴표 안 문장을 빼지 않는다
  { const P = L.create({ seed: 51 }); const line = '자하각 계단에서 벗 학원 진인이 말을 걸었다. <i class="say-by" data-by="학원 진인"></i>"오늘 집법당 장로님 기분 안 좋으시더라. 조심해."';
    let out = ''; for (let i = 0; i < 5; i++) out = L.V3.ledger(P, line, 'bond');
    ok('글 원장이 대사를 깨뜨리지 않음', out === null || ((out.replace(/<[^>]+>/g, '').match(/"/g) || []).length % 2 === 0 && /장로님 기분/.test(out)), out); }
  // 물에 빠진 아이 어미의 「무슨 사례든」은 매수가 아니다
  ok('구조 애원은 매수 장면 아님', !L.ST._kinds.bribe({ npc: { name: '아이' }, s: '아이가 강물에 휩쓸려 떠내려가고 있었다. "제발요! 무슨 사례든 하겠어요!"' }));
  // 여자 제자에게 「대사형의 어깨」를 붙이지 않는다(옛 이름은 새 이름으로 읽는다)
  ok('대사형의 어깨는 새 이름으로', (window.TRAIT_ALIAS || {})['대사형의 어깨'] === '사제들이 기대는 어깨');
}
{ // 열째 묶음(2026-12-15 정독)
  // 남의 방 조장은 사파 동료의 인사를 하지 않는다
  { const P = L.create({ seed: 41 }); P.age = 20; P.member = { fid: 'heishui', rank: 1, kind: '정식' };
    const outs = []; for (let i = 0; i < 12; i++) outs.push(L.V2.first(P, { name: '왕경', age: 30, sex: 'm', role: '철혈방의 조장', rels: [] }));
    ok('남의 방 조장은 동료 인사를 하지 않음', !outs.some(o => /고생했다|고마웠어요|같이 해도|왔냐|잘 부탁한다|오늘도 깨질|네 몫 남겨/.test(o)), outs.find(o => /고생했다|고마웠어요|같이 해도|왔냐/.test(o))); }
  // 근래 얼굴을 본 형은 「소식이 끊겼다」 귀향으로 오지 않는다
  { const P = L.create({ seed: 42 }); const b = { name: '형', rels: ['형제자매'], lastPhysical: P.year - 2 };
    ok('근래 본 형제는 오래 떠난 귀향이 아님', !L.famFits(P, { id: 'fm_sib_return' }, b) && L.famFits(P, { id: 'fm_sib_return' }, { name: '형', rels: ['형제자매'], lastPhysical: P.year - 6 })); }
}
{ // 아홉째 묶음(2026-12-15 정독)
  const I = L._in;
  // 자리 갈래 이름(도시)이 「무창의 도시 관아 앞」처럼 새지 않는다
  { const P = L.create({ seed: 31 }); P.place = Object.keys(window.PLACES2).find(k => window.PLACES2[k].t !== '특수') || P.place;
    ok('자리 갈래 이름이 글에 새지 않음', !/의 도시$/.test(I.atText ? I.atText(P, '도시') : ''), I.atText && I.atText(P, '도시')); }
  // 내가 도운 표사는 은인이 아니라 은혜 입은 이
  { const t = (L.TPL || []).find(x => x && x.ch && x.ch.some(c => c.t === '약방에서 고약을 구해다 몰래 건넨다'));
    const c = t && t.ch.find(c => c.t === '약방에서 고약을 구해다 몰래 건넨다');
    ok('고약을 건넨 사람은 은혜 입은 이', c && (c.ok || []).includes('rel:은혜 입은 이') && !(c.ok || []).includes('rel:은인'), c && c.ok); }
  // 「그대 하나요」는 꾸밈이 아니다
  { const out = L.SP.fit('아는 사람은 그대 하나요.', 'haera'); ok('그대 하나 → 너 하나', /너 하나/.test(out) && !/네 하나/.test(out), out); }
  // 현상범 앞에서 의뢰의 길이 붙지 않는다
  { const ST = L.ST; ok('현상범은 의뢰 장면이 아님', !ST || !ST._kinds || !ST._kinds.request({ npc: { role: '현상범을 닮은 사내' }, t: { src: '의뢰' }, s: '현상범 그림이 붙었다. 은자 쉰 냥.' })); }
}
{ // 판정을 굴리는 선택지에 성공 장면이 있으면 실패 장면도 있다. 없으면 「…하려 했지만 하는 일마다 어긋났다」 한 줄로 끝났다(2026-12-15 정독)
  const SC = L.SCENES, seen = new Set(), gap = [];
  for (const t of L.TPL || []) { if (!t || seen.has(t.id)) continue; seen.add(t.id); const sc = SC[t.id]; if (!sc || !sc.ch || !t.ch) continue;
    t.ch.forEach((c, i) => { const x = sc.ch[i]; if (!x || !c.c || ['없음', '싸움'].includes(c.c)) return; if (x.ok && !(x.bad || x.fum || (c.r && (c.r.bad || c.r.fum)))) gap.push(t.id + '#' + i); }); }
  ok('성공 장면만 있고 실패 장면이 없는 선택지가 없다', !gap.length, gap.slice(0, 8).join(' '));
}
{ // 검사기 자체: 죽은 사람이 다시 말하면 잡아야 한다
  const { lintLines } = require('../lib/life_lint.js');
  const b = lintLines(['머리', '[big] 스승 담등 대사가 세상을 떠났다.', '담등 대사가 웃으며 말했다. "왔느냐."']);
  ok('life_lint 죽은 사람 잡음', b.dead.length === 1, JSON.stringify(b.dead));
  const c = lintLines(['머리', '[big] 담등 대사가 세상을 떠났다.', '담등 대사의 무덤 앞에 섰다.']);
  ok('life_lint 회상은 통과', c.dead.length === 0, JSON.stringify(c.dead));
  const kin = d => lintLines(['머리', d, '어머니가 웃었다.']).dead.length;
  ok('life_lint 내 어머니의 죽음은 잡고 남의 어머니의 죽음은 넘긴다', kin('[big] 어머니가 돌아가셨다.') === 1 && kin('[bond] 설이 엄마의 어머니가 돌아가셨다.') === 0);
  ok('life_lint 남이 말로 전한 제 어머니의 죽음은 넘긴다', kin('[ng] 허소가 말했다. "강에서 어머니가 돌아가셨습니다."') === 0);
  ok('life_lint 먼저 떠난 사람을 떠올리는 줄은 통과', lintLines(['머리', '[big] 구슬이 끝내 세상을 떠났다.', '먼저 떠난 구슬이 웃었을 자리였다.']).dead.length === 0);
  ok('life_lint 상처 겹침 잡음', lintLines(['머리', '[pick] ▸ 친다', '[ng] 얼굴에 상처를 입었다.', '[ng] 내상을 입었다. 피가 넘어온다.']).hurt2.length === 1);
  ok('life_lint 다른 일의 상처는 통과', lintLines(['머리', '[ng] 얼굴에 상처를 입었다.', '[pick] ▸ 맞춰 본다', '[ng] 등에 상처를 입었다.']).hurt2.length === 0);
  ok('life_lint 메뉴 개수 잡음', lintLines(['머리', '[ask] 3월 「이번 달 할 일」 해 볼 만한 일이 세 가지 있다.', '[opts] 도장 깨기 · ▸하던 대로 지낸다']).menu.length === 1);
  ok('life_lint 메뉴 개수 맞음', lintLines(['머리', '[ask] 3월 「이번 달 할 일」 해 볼 만한 일이 두 가지 있다.', '[opts] 도장 깨기 · 장을 본다 · ▸하던 대로 지낸다']).menu.length === 0);
  ok('life_lint 숫자 잡음', lintLines(['머리', '은자 30냥을 받았다.']).num.length === 1);
}

{ // 시드 배치 층(engine/world/worldgen.js·worldlife.js, 2026-12-16 v3 문명식 세계): 같은 시드는 같은 세계, 큰 세력 보호, 소문·소집·가로채기
  const G = window, WS = G.WORLDSIM, WG = G.WORLDGEN, mk = s => { const w = WS.create({ seed: 20261124, canon: true, named: G.NAMED, wseed: s }); WS.runTo(w, 1520); return w; };
  const a = mk(77), b = mk(77), c = mk(78);
  eq('같은 세계 시드는 같은 이야기', a.wg.lore.map(e => e.t).join('|'), b.wg.lore.map(e => e.t).join('|'));
  ok('다른 세계 시드는 다른 이야기', a.wg.lore.map(e => e.t).join('|') !== c.wg.lore.map(e => e.t).join('|'));
  ok('배치물이 숨어 있다', a.wg.sites.some(s => s.state === 'hidden'));
  ok('쟁탈이 일어난다', a.wg.lore.some(e => e.k === '쟁탈'));
  ok('층 글에 숫자 없음', a.wg.lore.every(e => !e.t || !/\d/.test(e.t)));
  ok('층 글에 원시 토큰 없음', a.wg.lore.every(e => !e.t || !/undefined|null|NaN|\[object/.test(e.t)));
  ok('땅 없는 개방·하오문은 경계를 다투지 않는다', a.wg.arcs.every(x => x.k !== '경계' || ![x.a, x.b].some(id => id === 'gaibang' || id === 'haomun')));
  ok('겉과 속이 갈리는 일이 있다', a.wg.lore.some(e => e.t && e.tr));
  ok('갈등이 단계를 밟아 결판난다', a.wg.arcs.some(x => x.how === '결판' && x.beats.length >= 3));
  ok('속 글에도 숫자·원시 토큰 없음', a.wg.lore.every(e => !e.tr || !/\d|undefined|null|NaN|\[object/.test(e.tr)));
  ok('사람이 지난 일(누구에게 이겼나)을 기억한다', Object.values(a.wg.people).some(p => (p.past || []).some(x => x.k === '이김' && x.over && x.F)));
  ok('성정·지난 일·되풀이로 갈린 글이 나온다', a.wg.lore.some(e => /에 당한|을 꺾은|를 꺾은|다시|또 /.test(e.t || '')));
  { const fs = {}; for (const e of a.wg.lore) if (e.t && e.y >= 1490) { const k = e.t.split('.')[0]; fs[k] = (fs[k] || 0) + 1; } ok('같은 첫 문장이 한 세계에서 열 번 넘게 나오지 않는다', Object.values(fs).every(n => n <= 10), JSON.stringify(Object.entries(fs).filter(x => x[1] > 10))); }
  { const d = WS.create({ seed: 20261124, canon: true, named: G.NAMED, wseed: 31 }); WS.runTo(d, 1580);
    ok('피값의 한쪽이 먼저 죽으면 끝맺는 장면이 있다', d.wg.arcs.some(x => (x.how === '원수 죽음' || x.how === '갚을 이 죽음') && x.beats.length >= 2));
    ok('갈등이 앞선 갈등에서 나온다(뿌리 기록)', d.wg.arcs.filter(x => x.from).length >= 3, d.wg.arcs.filter(x => x.from).length + '건'); }
  { const yr = a.year - 1, live = Object.values(a.wg.people).filter(p => !p.dead && !p.gone);
    ok('무너진 세력의 사람은 명부에서 흩어진다', live.every(p => a.F[p.fid] && a.F[p.fid].alive), live.filter(p => !(a.F[p.fid] && a.F[p.fid].alive)).length + '명');
    { const bad = live.filter(p => p.seat === '후계' && yr - p.born > 61 && !a.wg.arcs.some(x => (!x.done || x.done >= yr) && x.k === '후계' && (x.pa === p.id || x.pb === p.id))); /* 그해에 막 끝난 다툼은 봐준다. 물러앉는 것은 이듬해 첫머리다(worldgen.js syncCast) */ ok('예순 넘은 후계가 다툼 밖에 남지 않는다', bad.length === 0, bad.map(p => p.n + ':' + (yr - p.born) + ':' + p.fixed + ':' + a.F[p.fid].n + ':' + a.F[p.fid].state).join(',')); } }
  ok('앞장선 사람의 욕심이 속으로 붙는다', a.wg.arcs.some(x => x.motive && x.beats.some(e => e.tr)));
  ok('v2가 굴리는 이름난 세력도 세계 층 갈등에 든다(V2WS가 ctx.list에서 빼도)', a.wg.arcs.some(x => ['shaolin', 'wudang', 'huashan', 'namgung', 'nokrim', 'river', 'emei', 'kongtong'].some(id => x.a === id || x.b === id)));
  { const d = WS.create({ seed: 20261124, canon: true, named: G.NAMED, wseed: 31 }); WS.runTo(d, 1580); const K = new Set(d.wg.ties.map(t => t.k));
    ok('세계 사람 사이에 은원·인연이 생긴다(원·의형제·혼인·맹우)', ['원', '의형제', '혼인', '맹우'].every(k => K.has(k)), [...K].join('·'));
    // 한 세계에 평균 두세 번, 드물게 한 번도 없다. 한 씨앗의 운에 맡기지 않고 네 세계를 합쳐 센다(고을 하나를 조금 옮겨도 세계가 갈린다)
    const mend = w => w.wg.lore.filter(e => /의형제였|부부였|맹약을 함께한|정을 나누는/.test((e.t || '') + (e.tr || ''))).length, more = [32, 33, 34].map(s => { const w = WS.create({ seed: 20261124, canon: true, named: G.NAMED, wseed: s }); WS.runTo(w, 1580); return mend(w); }), all = [mend(d), ...more];
    ok('인연 때문에 화해한 갈등이 네 세계에 셋은 있다', all.reduce((x, y) => x + y, 0) >= 3, all.join(' '));
    ok('의형제 사이의 피 단계에서는 죽음이 나지 않는다', !d.wg.arcs.some(a => a.beats.some(e => e.st === 2 && (e.ppl || []).length === 2 && d.wg.people[e.ppl[1]] && d.wg.people[e.ppl[1]].dead === e.y && WG.tieBetween(d, e.ppl[0], e.ppl[1], ['의형제']))));
    ok('세계 사건 정의가 백오십 종 이상이다', (G.WORLDEVENTS || []).length >= 150, (G.WORLDEVENTS || []).length + '종'); }
  ok('세력의 사람은 이름이 있다', Object.values(a.wg.people).every(p => p.n && p.fid));
  const P = V2.create({ seed: 83002, start: 'namgung' }); L._curP = P; L.run(P).next();
  if (P.world && P.member) {
    Object.assign(P, { age: 20, realm: 2, auto: false, hurt: 0 }); P.chain = null; P.captivity = null; P.jail = null; P.closed = null;
    const w = P.world, me = w.F[P.member.fid], foe = Object.values(w.F).find(f => f.alive && f !== me && f.t === '사' && f.places && f.places.length && WG.people(w, f.id).length);
    const pa = WG.people(w, me.id).find(p => p.seat !== '수장') || WG.people(w, me.id)[0], pb = WG.people(w, foe.id)[0];
    const arc = { id: 'atst', k: '경계', a: me.id, b: foe.id, pa: pa.id, pb: pb.id, st: 1, y: P.year, ly: P.year, done: null, beats: [], gen: 0, help: {}, nudge: 0, pl: foe.home, whyT: '나루의 뱃삯' };
    w.wg.arcs.push(arc);
    const e = { id: 'etst', y: P.year, k: '경계', t: '두 쪽 사람들이 장날에 멱살을 잡았다.', arc: 'atst', st: 1, f: me.id, fs: [foe.id], place: foe.home, lay: true };
    const g = L.WGL.year(P, [e]); let q = g.next().value || {};
    while (q && !q.ask && !g.next().done) q = g.next().value;
    // 2026-12-24 강호 사건 다시 쓰기: 시비 단계는 손으로 쓴 장면(data/jh_road.js) 가운데 하나로 온다. 제목은 장면마다 다르다
    ok('내 소속의 시비에 손을 댈지 묻는다', q && q.ask && (q.options || []).length >= 2 && (q.options || []).length <= 4, JSON.stringify(q && q.ask));
    g.next(1);
    ok('고른 길이 갈등에 흔적을 남긴다', arc.nudge !== 0 || (arc.help[me.id] || 0) > 0, JSON.stringify({ nudge: arc.nudge, help: arc.help }));
    const s = WG.KINDS[0], site = { id: 'tst', k: s.k, c: s.c, rumor: s.rumor, place: P.place, state: 'rumor', ry: P.year, seek: [{ fid: foe.id }] };
    w.wg.sites.push(site); P.pills = [];
    const snap = { pills: 0, weapon: P.weapon || 0, books: (P.books || []).length, arts: P.arts.length, treasures: (P.treasures || []).length }; P.pills = [{ g: 1 }];
    L.WGL.ended(P, 'tst', snap, false);
    ok('내가 먼저 거두면 임자가 된다', site.state === 'taken' && site.holder === 'player');
    ok('가로챈 일이 연대기에 남는다', w.wg.lore.some(x => x.site === 'tst' && x.k === '쟁탈'));
    ok('빈손이 된 사파 세력이 나를 기억한다', (P.wgFoes || []).some(x => x.fid === foe.id));
    ok('연대기는 이 생의 해까지만', L.WGL.chronicle(P).every(x => x.y <= P.year));
  } else ok('시험용 생에 세계와 소속이 있다', false);
  ok('영물·영초 소문은 세계 배치물에서만 온다', L.WGL.SITE_RUMORS.has('영물') && L.WGL.SITE_RUMORS.has('천년 영초'));
}
// ---------- 2. 생 ----------
function lives() {
  if (args.includes('--unit')) return;
  const { lintLines } = require('../lib/life_lint.js');
  const runs = args.includes('--quick') ? [['1215']] : [['1215'], ['2026', '--long']];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muhyub-v3-'));
  const kids = runs.map(async r => { const out = path.join(dir, r.join('_')), rs = await Promise.all([0, 1, 2].map(k => require('../lib/slots.js').run(path.join(root, 'tools', 'qa', 'v2_lifelog.js'), [out, ...r, `--part=${k}/3`], { timeout: 900000 }))), { err, se } = rs.find(x => x.err) || rs[0]; return { r, out, err, se }; });
  return Promise.all(kids).then(rs => {
    for (const { r, out, err, se } of rs) {
      ok(`생 기록이 끝까지 돎 (${r.join(' ')})`, !err, err && String(se || err).split('\n').slice(0, 4).join(' | '));
      if (err) continue;
      const files = fs.readdirSync(out).filter(f => f.endsWith('.txt') && !/^_/.test(f));
      ok(`출신 열둘 (${r.join(' ')})`, files.length >= 12, files.length + '편');
      for (const f of files) {
        const raw = fs.readFileSync(path.join(out, f), 'utf8').split('\n'), b = lintLines(raw), tag = `${r.join(' ')} ${f}`;
        for (const k of ['num', 'tok', 'part', 'dead', 'hurt2', 'menu']) ok(`${tag}: ${k} 없음`, b[k].length === 0, b[k].slice(0, 3).join(' / '));
        const fore = raw.filter(l => /^\[ask\] \d+월 「앞으로 몇 해」/.test(l)).length;
        if (r.includes('--long')) ok(`${tag}: 「앞으로 몇 해」 스무 번까지`, fore <= 20, fore + '번');
        ok(`${tag}: 엔딩이 붙음`, raw.some(l => /^== 엔딩/.test(l)));
        { let prev = 0, back = 0, ex = ''; for (const l of raw) { if (/^== /.test(l)) { prev = 0; continue; } const m = l.match(/^(\d+)월 /); if (!m) continue; if (+m[1] < prev) { back++; ex = ex || l.slice(0, 40); } prev = +m[1]; }
          ok(`${tag}: 한 해 기록의 달이 거꾸로 가지 않음`, back <= 2, back + '번 ' + ex); }
        { let y = [], dup = ''; for (const l of raw) { if (/^== /.test(l)) { y = []; continue; } const m = l.match(/명이 내려왔다\. (.{8})/); if (!m || /^\[ask\]/.test(l)) continue; if (y.includes(m[1])) dup = dup || l.slice(0, 50); y.push(m[1]); }
          ok(`${tag}: 같은 출정 명을 두 번 적지 않음`, !dup, dup); } // 2026-12-15: 큰 사건의 명과 전쟁 연계 첫 장이 같은 명을 되풀이했다 // 2026-12-15 달 시계: 한 생에 서른~백여 번이던 것이 0~1번
      }
    }
    fs.rmSync(dir, { recursive: true, force: true });
  });
}
Promise.resolve(lives()).then(() => {
  if (fails.length) { console.log(`실패 ${fails.length}건`); for (const f of fails) console.log('  ✗ ' + f); process.exit(1); }
  console.log('test_v3 통과');
});
