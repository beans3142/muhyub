// 몸과 경지(2026-12-26 사용자): 화경의 조건은 내공과 깨달음이고, 들면 환골탈태로 몸이 크게 뛴다. 외공의 극한은 내공 없이 절정과 맞서되 강기(초절정)는 넘지 못한다
global.window = global;
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const I = LIFE._in, EG = LIFE.EG, ok = t => console.log('통과', t), odds = (a, b, r) => I.winP(null, a, b, 1, 1, r);
const npc = (realm, stage, o) => Object.assign({ realm, stage, g: I.COMMON_GRADE[realm], sung: 10, qiK: 1, real: 600, age: 40, edge: [] }, o);
const hard = (r, h) => npc(r, 1, { edge: [{ k: '외공', h }] });
{ const p = odds(I.npcWuwei(hard(3, 1)), I.npcWuwei(npc(4, 1)), 4); assert(p > 0.35 && p < 0.65, `외공 극한 일류 대 절정 ${p}`); ok(`외공 극한 일류가 보통 절정과 비등하다 (${Math.round(p * 100)}%)`); }
{ const p = odds(I.npcWuwei(hard(3, 2)), I.npcWuwei(npc(5, 0)), 5); assert(p < 0.05, String(p)); assert.equal(EG.hardN(hard(4, 1)), 0); ok('몸만으로는 강기의 벽을 넘지 못한다'); }
const hero = apt => { const P = V2.create({ seed: 5, start: V2.START_IDS[0] }); LIFE.run(P).next(); Object.assign(P, { realm: 6, stage: 0, age: 40, qi: 130, capa: 999, pur: 90, flow: 86, enl: 4, hurt: 0, wounds: [], arts: [] }); P.traits = P.traits.filter(t => !(t.fx && (t.fx.add || t.fx.mult || t.fx.stat))); P.apt.근골 = apt; P._aptD = null; LIFE.TG.refreshApt(P); for (const k of Object.keys(LIFE.STAT_BRANCH)) P.st[k] = LIFE.statCap(P, k) * 0.85; return P; };
const body = P => ['근력', '체력', '강골', '순발', '반응'].reduce((a, k) => a + P.st[k], 0) / 5, after = [];
for (const a of [41, 60, 90]) { const P = hero(a), b0 = body(P); LIFE.realmTraits(P); const b1 = body(P); assert(b1 / b0 >= 1.4, `근골 ${a}: ${b0} → ${b1}`); after.push(b1); const s = JSON.stringify(P.st); LIFE.realmTraits(P); assert.equal(JSON.stringify(P.st), s); }
assert(after[0] < after[1] && after[1] < after[2]); ok('환골탈태로 누구나 크게 뛰되 타고난 앞뒤는 남고, 거듭 붙지 않는다');
{ const P = hero(41); P.realm = 5; P.stage = 2; P.flow = 90; P.qi = 300; P.gates[6] = true; P.arts = [{ def: ARTS.find(a => a.k === '심법' && a.g === '절정') || ARTS.find(a => a.k === '심법' && a.yy === '중화'), sung: 10, yrs: 20 }]; for (const k of Object.keys(P.st)) P.st[k] = 10; const ax = LIFE.nextAxes(P); assert(ax.ok.every(Boolean), JSON.stringify(ax)); ok('약한 몸도 내공과 깨달음이 차면 화경의 문이 열린다'); }
{ // 명문의 직계는 방계보다 앞서고, 뒷받침이 없는 곳에서는 아무 일도 없다. 대표 영단은 후계자에게 한 번만
  const C = LIFE.GROW.core, grow = (seat, tier) => { const q = { e: 9, b: 8, q: 8, c: 9 }, en = { cap: 20, apt: [60, 60, 60] }; for (let a = 7; a <= 30; a++) C.house(q, { seat }, Object.assign({ age: a }, en), tier); return q; }, sum = q => q.e + q.b + q.q;
  const heir = grow('독공의 후계', 'clan5'), core = grow('사천당가 직계', 'clan5'), side = grow('사천당가 방계', 'clan5'), none = grow('산채 막내 두목', 'bandit');
  assert(sum(heir) > sum(core) && sum(core) > sum(side) && sum(side) > sum(none) && sum(none) === 25); assert.equal(heir.pill, 5); assert.equal(core.pill, 4); ok('명문의 뒷받침은 후계·직계·방계 순이고 작은 산채에는 없다'); }
{ // 한 사람에게만 있는 특성은 배우는 길을 바꾼다
  const C = LIFE.GROW.core, o = x => Object.assign({ gap: 0, apt: [60, 60, 60], cap: 20, u: () => 0.9 }, x), gain = (traits, x) => { const g = { e: 9, b: 9, q: 9, c: 9, traits }; C.battle(g, o(x)); return g.e - 9; };
  assert(gain(['능소화'], { win: true, real: true }) > gain([], { win: true, real: true }) && gain(['능소화'], { win: true, real: false }) === gain([], { win: true, real: false }));
  assert(gain(['설중매'], { win: false, real: false }) > gain([], { win: false, real: false }) && gain(['설중매'], { win: false, real: false }) < gain(['설중매'], { win: true, real: false }) && gain([], { win: false, real: false }) < gain([], { win: true, real: false }));
  const fed = traits => { const q = { e: 9, b: 9, q: 9, c: 8, traits }; for (let a = 10; a <= 22; a++) C.house(q, { seat: '사천당가 직계' }, { age: a, cap: 20, apt: [60, 60, 60] }, 'clan5'); return q.q + q.b; };
  assert(fed(['독설']) > fed([])); ok('전용 특성: 당소미는 실전, 위소청은 진 싸움, 당설은 약에서 더 얻는다');
  const f = LEAD_WHEN, P = { traits: [] }; assert(f.당설({ P }) > f.당설({ P: { traits: [{ n: '만독불침' }] } })); assert(f.위소청({ P, art: '검', lost: 2 }) > f.위소청({ P, art: '검', lost: 0 })); ok('당설은 독이 안 듣는 상대에게 약하고, 위소청은 진 상대에게 더 단단해져 돌아온다'); }
{ // 살면서 만난 명문 자제도 뒷받침을 받는다. 열 살부터 서른까지 같은 씨앗의 둘을 견준다
  const run = role => { let s = 0; for (let k = 0; k < 24; k++) { const P = { seed: 40 + k, year: 1400, age: 30, realm: 0, stage: 0, R: LIFE.rng(k), bonds: [], flags: {}, log: [], alive: true }, n = { id: 'nb', name: '아이', role, rels: ['옛 동문'], fid: 'namgung', age: 7, realm: 0, stage: 0, martial: true, alive: true, tal: 0.8 }; P.bonds.push(n); for (let y = 0; y < 18; y++) { P.year++; n.age++; LIFE.GROW.year(P); } s += n.gr.c; } return s / 24; };
  const a = run('세가 직계'), b = run('세가 방계'), c = run('세가 무사'); assert(a > c + 0.25 && a > b + 0.25, `${a} ${b} ${c}`); ok(`살면서 만난 명문 직계가 스물다섯에 앞선다 (직계 ${a.toFixed(1)}칸, 방계 ${b.toFixed(1)}, 무사 ${c.toFixed(1)})`); }
