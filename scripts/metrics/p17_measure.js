// 17단계 측정(docs/phases/p17-depth2.md 2-20). 실행: node scripts/metrics/p17_measure.js [생 수] [시작 seed]
// 향년·사인·등급, 판정에 붙은 특성 키, 특성 선택지·사건, 나이 특성, 사건발 떡밥 회수, 일반 결과 문구, 반복 문장
global.window = global;
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(path.join(root, m[1]));
const LIFE = global.LIFE; if (process.env.NOD) LIFE.D = null; if (process.env.DSKIP && LIFE.D) LIFE.D.skip = process.env.DSKIP.split(','); LIFE.init();
const args = process.argv.slice(2).filter(a => /^\d+$/.test(a)).map(Number);
const N = args[0] || 300, S0 = args[1] ?? 1000;
const PERSONA = ['무학 정진', '무공과 생업', '생업 전념', '강호 유람', '협행'];
function live(seed) {
  const P = LIFE.create({ seed, noWorld: true }); P.auto = true;
  const R = P.R, persona = PERSONA[Math.floor(R() * PERSONA.length)];
  const gen = LIFE.run(P); let r = gen.next(), guard = 0;
  while (!r.done && guard++ < 100000) {
    let ans;
    if (r.value && r.value.ask) { const o = r.value.options; const w = o.map(x => /사양|남는다|그만|홀로|숨|피한다|지나/.test(x[0]) ? 0.5 : 1); let t = R() * w.reduce((a, b) => a + b, 0); ans = 0; for (let i = 0; i < w.length; i++) if ((t -= w[i]) <= 0) { ans = i; break; } }
    if (P.age === 16 && !P.flags.persona) { P.flags.persona = 1; if (P.arts.length || persona.startsWith('생업')) P.plan = persona; }
    r = gen.next(ans);
  }
  return P;
}
// 판정 보정 키 전체
const lists = ['TRAITS', 'TRAITS_MINOR', 'TRAITS_ACQ', 'TRAITS_EVENT', 'TRAITS_LIFE', 'TRAITS_AGE', 'TRAITS_COND'];
const allKeys = new Set(); for (const k of lists) for (const t of global[k] || []) for (const c of Object.keys((t.fx && t.fx.check) || {})) allKeys.add(c);
const GEN = ['뜻밖에 크게 풀렸다.', '생각보다 훨씬 잘되었다.', '하늘이 도왔다.', '일이 술술 풀렸다. 이런 날도 있다.', '잘 풀렸다.', '해냈다.', '그럭저럭 잘 넘어갔다.', '마음먹은 대로 되었다.', '한숨 돌렸다.', '뜻대로 되지 않았다.', '일이 꼬였다.', '헛물만 켰다.', '생각처럼 되지 않았다.', '손에 쥔 것 없이 돌아섰다.', '일이 크게 틀어졌다.', '최악으로 흘러갔다.', '하는 일마다 어긋났다.', '돌이킬 수 없이 틀어졌다.', '힘이 닿지 않았다.'];
const ages = [], causes = {}, grade = {}, hit = {}, lines = {}, ageTr = {}, src = {};
let gen = 0, total = 0, tcShown = 0, tcPick = 0, flips = 0, o50 = 0, o50age = 0, o50seed = 0, seedsPaid = 0, seedsSet = 0, epi = 0, jail = 0, blade = 0;
const AGE_NAMES = new Set((global.TRAITS_AGE || []).filter(t => t.age).map(t => t.n));
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  const P = live(S0 + i * 7919);
  ages.push(P.age); causes[P.causeKind || '?'] = (causes[P.causeKind || '?'] || 0) + 1; grade[P.end.grade] = (grade[P.end.grade] || 0) + 1;
  for (const k of Object.keys(P.ckHit || {})) hit[k] = (hit[k] || 0) + 1;
  tcShown += (P.p17 || {}).tcShown || 0; tcPick += (P.p17 || {}).tcPick || 0; flips += (P.flips || []).length;
  for (const [k, v] of Object.entries((P.p17 || {}).src || {})) src[k] = (src[k] || 0) + v;
  if ((P.p17 || {}).comboEp) epi++; if ((P.p17 || {}).jailed) jail++; if (P.blade && P.blade.name) blade++;
  seedsSet += (P.p17 || {}).seeds || 0; seedsPaid += (P.hookPaid || []).filter(k => k === '앙금' || k === '연').length;
  if (P.age >= 50) { o50++; const own = P.traits.filter(t => AGE_NAMES.has(t.n)); if (own.length) o50age++; for (const t of own) ageTr[t.n] = (ageTr[t.n] || 0) + 1; if ((P.hookPaid || []).some(k => k === '앙금' || k === '연')) o50seed++; }
  for (const c of P.log) for (const l of c.lines) { const t = l.t.replace(/<[^>]+>/g, ''); total++; if (t.startsWith('▸')) continue; if (GEN.some(g => t.includes(g))) gen++; const k = t.slice(0, 40); lines[k] = (lines[k] || 0) + 1; }
}
ages.sort((a, b) => a - b);
const pc = (n, d = N) => (100 * n / d).toFixed(1) + '%';
console.log(`${N}생 seed ${S0}+i×7919, ${((Date.now() - t0) / 1000).toFixed(1)}초`);
console.log(`향년 중앙 ${ages[N >> 1]} | 40세 ${pc(ages.filter(a => a >= 40).length)} 50세 ${pc(ages.filter(a => a >= 50).length)} 60세 ${pc(ages.filter(a => a >= 60).length)} 70세 ${pc(ages.filter(a => a >= 70).length)}`);
console.log('사인:', Object.entries(causes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pc(v)}`).join(', '));
console.log('등급:', ['천품', '극품', '상품', '중품', '하품', '범품'].map(g => `${g} ${pc(grade[g] || 0)}`).join(', '));
const hitKeys = [...allKeys].filter(k => hit[k]);
console.log(`판정에 붙은 특성 키: ${hitKeys.length}/${allKeys.size}`);
console.log('안 붙은 키:', [...allKeys].filter(k => !hit[k]).join(' | '));
console.log(`특성 선택지: 보임 ${tcShown}, 고름 ${tcPick} | 특성 뒤집힘 ${flips} | 조합 별호 생 ${epi} | 옥살이 생 ${jail} | 이름 붙은 칼 ${blade}`);
console.log('새 사건 갈래(회):', Object.entries(src).map(([k, v]) => `${k} ${v}`).join(', '));
console.log(`50세 이상 ${o50}생: 나이 특성 1개 이상 ${pc(o50age, o50 || 1)}, 사건발 떡밥 회수 ${pc(o50seed, o50 || 1)} | 떡밥 씨앗 ${seedsSet}, 돌아옴 ${seedsPaid}`);
console.log('나이 특성:', Object.entries(ageTr).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
console.log(`일반 결과 문구 줄 ${gen} / 전체 ${total}`);
console.log('반복 상위(선택 줄 제외):'); for (const [k, v] of Object.entries(lines).sort((a, b) => b[1] - a[1]).slice(0, 10)) console.log(' ', v, k);
