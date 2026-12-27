require('../../v2/combat/engine/conditions.js');
// 실행: node tools/checks/check_realm_progression.js — 실제 성장 결산을 통한 경지 순서 회귀 검사.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
global.window = global;
const root = path.join(__dirname, '..', '..'), html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const [, file] of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) {
  if (file === 'engine/life.js') {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    vm.runInThisContext(source.replace('G.LIFE = LIFE;', 'LIFE.testGrowth = { trainYear, birth, breakYear }; G.LIFE = LIFE;'), { filename: file });
  } else require(path.join(root, file));
}
const L = global.LIFE; L.init();
// 일류·절정의 벽은 이끌어 줄 사람이 있어야 넘는다(engine/life.js breakYear, 2026-12-14). 이 검사는 돌파 뒤 숙련 순서만 보므로 길잡이는 있다고 둔다
if (L.T) L.T.guide = () => 2;
// 겪은 것(사문·스승·실전)의 곱(LIFE.T.nurtureMul)은 보통 사람(1)으로 둔다. 바탕 없는 검사 인물은 0.5라 화경 이상의 벽과 관조가 모두 반으로 깎인다(2026-12-14 설계). 바탕의 효과는 아래 「겪은 것이 두터울수록」 검사가 따로 본다
const nurture0 = L.T && L.T.nurtureMul; if (L.T) L.T.nurtureMul = () => 1;
const { birth, breakYear } = L.testGrowth;
function trainYear(P, cnt) {
  L.testGrowth.trainYear(P, cnt);
  if (P._brk) { const g = breakYear(P); let r = g.next(); while (!r.done) r = g.next(0); }
}
function hero(realm = 3, stage = 2) {
  const P = L.create({ seed: 731, noWorld: true, custom: { year: 1450, apt: { 근골: 90, 오성: 90, 심성: 90, 풍모: 90, 기연: 90 } } });
  P.auto = true;
  const g = birth(P); let r = g.next(); while (!r.done) r = g.next(0);
  Object.assign(P, { realm, stage, peak: realm, age: 60, year: 1500, traits: [], hidden: [], qi: 300, pqi: 0, pur: 100, flow: 100, capa: 99999, enl: 5, real: 1000, hurt: 0, wounds: [], trigger: 0, plan: '수련' });
  P.flags = {}; P.gates = {}; P.R = () => 0.97;
  const roles = ['공격', '심법', '경신', '방어'];
  P.arts = roles.map(role => {
    const hasRole = a => (a.roles || [a.role]).includes(role);
    const def = global.ARTS.find(a => hasRole(a) && a.g === '신공') || global.ARTS.find(a => hasRole(a) && a.g === '절세') || global.ARTS.find(hasRole);
    assert(def, role); return { def, sung: L._in.artMax(def) };
  });
  return P;
}
let checks = 0;
function test(name, fn) { fn(); checks++; console.log('pass:', name); }
test('대성공 돌파도 새 경지 초입에서 시작한다', () => {
  const P = hero(); P.gates[4] = true;
  trainYear(P, { 수련: 4, 운기: 4 });
  assert.equal(P.realm, 4); assert.equal(P.stage, 0);
  trainYear(P, { 폐관: 8 }); assert.equal(P.realm, 4); assert.equal(P.stage, 0, '같은 해 중복 결산');
});
test('내공과 깨달음이 넘쳐도 새 경지에서 수행하지 않으면 숙련되지 않는다', () => {
  const P = hero(4, 0); P.qi = 9999;
  trainYear(P, {}); assert.equal(P.realm, 4); assert.equal(P.stage, 0);
  for (let i = 0; i < 4; i++) { P.year++; trainYear(P, {}); }
  assert.equal(P.stage, 0);
});
test('현재 경지의 수련으로 완숙과 극에 순서대로 도달한다', () => {
  const P = hero(4, 0); P.enl = 0; let sawMiddle = false;
  for (let i = 0; i < 60 && P.stage < 2; i++) {
    const before = P.stage; P.year++; trainYear(P, { 수련: 4, 운기: 4 });
    assert(P.stage <= before + 1); if (P.stage === 1) sawMiddle = true;
  }
  assert(sawMiddle); assert.equal(P.stage, 2); assert.equal(P.realm, 4);
});
test('하위 실력 보정은 초입에서도 가능하며 한 해 한 단계만 진행한다', () => {
  const P = hero(1, 0); P.apt.근골 = P.apt.오성 = 150;
  L.paceUp(P);
  assert.equal(P.realm, 2); assert.equal(P.stage, 0);
  L.paceUp(P); assert.equal(P.realm, 2);
});
function prepareFinal() {
  const P = hero(7, 2);
  P.flags.ssRoll = true; P.flags.ssDoor = false; // 예전 3% 추첨에서 실패한 생.
  P.R = () => 0.5; P.st.정신력 = 0;
  return P;
}
function years(P, count, cnt) {
  for (let i = 0; i < count; i++) { P.year++; P.age++; trainYear(P, cnt); }
}
test('추첨에 실패한 백 세 미만 인물도 무학을 통합하고 돌파 실패 후 재도전한다', () => {
  const P = prepareFinal(), arts = P.arts.map(a => a.def.n);
  years(P, 14, { 수련: 4, 운기: 4 });
  assert.equal(P.realm, 7); assert.equal(L.realmProgress(P).transcending.path, '무학의 일원화');
  assert.deepEqual(P.arts.map(a => a.def.n), arts, '통합은 배운 무공의 삭제가 아니다');
  P.gates[8] = true; years(P, 1, { 수련: 4 }); assert.equal(P.realm, 7, '돌파 판정 실패');
  P.R = () => 0.97; P.trigger = 1; P.apt.오성 = 150; P.apt.근골 = 150; P.apt.심성 = 150; P.pillYear = P.year + 1; /* 예순 넘은 나이의 벌점(engine/life.js breakYear)을 영약 한 해로 민다 */ years(P, 1, { 수련: 4 }); // 2026-12-14 문턱을 올린 뒤로는 그릇도 커야 한다. 화경 이상은 계기가 있는 해에만, 생사경 DC 150을 실력으로 넘는다
  assert.equal(P.realm, 8); assert.equal(P.stage, 0); assert.equal(P.flags.transcendedBy, '무학의 일원화');
});
test('생사결의 위기는 회복과 성찰을 거쳐야 하고 중복 부상은 준비량을 주지 않는다', () => {
  const P = prepareFinal(); P.arts = P.arts.filter(a => (a.def.roles || [a.def.role]).includes('공격') || a.def.role === '심법');
  L._in.hurtMe(P, 3, { kind: '외상', lifeTrial: true });
  const t = L.realmProgress(P).transcending;
  trainYear(P, { 수련: 4 }); assert.equal(t.deathInsight, 0); assert.equal(t.path, null);
  P.year++; L._in.hurtMe(P, 3, { kind: '외상', lifeTrial: true }); assert.equal(t.deathInsight, 0);
  P.wounds = []; P.hurt = 0;
  years(P, 8, { 수련: 4, 운기: 4 }); assert.equal(t.path, '생사의 통찰');
});
test('영약 과용이나 현경 이전의 부상은 생사 통찰 재료가 되지 않는다', () => {
  const P = prepareFinal(); L._in.hurtMe(P, 3, { kind: '내상', why: '영약 과용' });
  assert.equal(L.realmProgress(P).transcending.crisisYear, null);
  const Q = hero(6, 2); L._in.hurtMe(Q, 3, { lifeTrial: true }); Q.realm = 7;
  assert.equal(L.realmProgress(Q).transcending.crisisYear, null);
});
test('생사결 없이도 장기 폐관 관조로 생사경의 문을 연다', () => {
  const P = prepareFinal(); P.arts = P.arts.filter(a => (a.def.roles || [a.def.role]).includes('공격') || a.def.role === '심법');
  years(P, 32, { 폐관: 4 });
  assert.equal(P.realm, 7); assert.equal(L.realmProgress(P).transcending.path, '좌망의 관조');
});
test('현경의 충분한 바탕 없이 폐관을 반복해도 생사 통찰은 쌓이지 않는다', () => {
  const P = prepareFinal(); P.enl = 4; P.qi = 0;
  years(P, 3, { 폐관: 4 });
  const t = L.realmProgress(P).transcending;
  assert.equal(t.unity, 0); assert.equal(t.contemplation, 0); assert.equal(t.path, null);
});
test('기존 극 단계는 보존하되 생사경 역시 초입에서 수련해야 한다', () => {
  const P = hero(7, 2); assert.equal(L.realmProgress(P).progress, 100); assert.equal(P.stage, 2);
  const Q = hero(8, 0); years(Q, 2, {}); assert.equal(Q.stage, 0);
  years(Q, 240, { 수련: 4, 운기: 4 }); assert.equal(Q.stage, 2); assert.equal(Q.realm, 8);
  assert(!L.qiWords(P).includes('단전이 아직 비어 있다'));
});
test('겪은 것이 두터울수록 화경 이상의 벽과 관조가 빨라진다', () => {
  const bare = hero(7, 2), rich = hero(7, 2);
  rich.flags.grit = 10; rich.flags.road = 4; // 해마다 목숨을 건 실전과 강호행을 쌓은 사람
  const lo = nurture0(bare), hi = nurture0(rich);
  assert(lo < 1, '바탕 없는 사람 ' + lo); assert(hi >= lo * 1.9, '실전·강호행 ' + hi);
  const a = L.realmProgress(bare).transcending, b = L.realmProgress(rich).transcending;
  L.T.nurtureMul = nurture0; try { trainYear(bare, { 폐관: 4 }); trainYear(rich, { 폐관: 4 }); } finally { L.T.nurtureMul = () => 1; }
  assert(b.contemplation > a.contemplation * 1.5, `관조 ${a.contemplation} → ${b.contemplation}`);
});
test('과거에 이미 열린 생사경의 문은 보존한다', () => {
  const P = hero(7, 2); P.flags.ssDoor = true; P.flags.ssRoll = true;
  assert.equal(L.realmProgress(P).transcending.path, '생사현관의 기연');
  P.gates[8] = true; P.trigger = 1; P.apt.오성 = 150; trainYear(P, { 수련: 4 });
  assert.equal(P.realm, 8); assert.equal(P.stage, 0);
});
test('경지에서 새로 치른 실전만 숙련을 돕고 같은 싸움을 해마다 다시 세지 않는다', () => {
  const P = hero(4, 0); P.enl = 0; P.fights = 500;
  L.realmProgress(P); P.fights++; trainYear(P, {});
  const progress = L.realmProgress(P).progress; assert(progress > 0);
  P.year++; trainYear(P, {}); assert.equal(L.realmProgress(P).progress, progress);
});
test('더 강한 잠긴 무공이 있어도 사용할 수 있는 무공으로 돌파 조건을 판단한다', () => {
  const P = hero(6, 2), attack = P.arts.find(a => (a.def.roles || [a.def.role]).includes('공격'));
  attack.sung = L._in.artMax(attack.def) * 0.95;
  P.arts.push({ def: { ...attack.def, n: '잠긴 비전' }, sung: L._in.artMax(attack.def), lock: '조건 미달' });
  assert.equal(L.nextAxes(P).ok[2], true);
});
test('무공 화면에서 현재 숙련과 생사경의 세 준비 경로를 읽을 수 있다', () => {
  const core = fs.readFileSync(path.join(root, 'ui/core.js'), 'utf8');
  const section = core.slice(core.indexOf('const NEXT_FEEL ='), core.indexOf('// ---------- 지도'));
  const ctx = vm.createContext({ L, esc: s => String(s) }); vm.runInContext(section, ctx);
  const P = prepareFinal(), text = ctx.realmTrainingView(P);
  for (const word of ['경지 수련', '무학 통합', '생사의 통찰', '폐관 관조']) assert(text.includes(word), word);
  assert(html.includes('${realmTrainingView(P)}'), '무공 탭에 실제 연결');
  ctx.P = hero(4, 0); assert.match(vm.runInContext('nextText(P).need', ctx), /수련과 실전/);
});
console.log(`realm progression: ${checks} checks passed`);
