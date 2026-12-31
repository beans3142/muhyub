// (audit_face_aging.js) 같은 사람이 나이 들며 얼굴이 다른 사람으로 바뀌는(역변) 횟수를 센다. 바탕은 audit_npc_faces.js
// 실제 생을 화면 없이 돌려, 사건에서 만난 상대와 인연록 사람의 초상이 나이·성별·직책과 맞는지 센다.
// 실행: node tools/audits/audit_npc_faces.js [생 수=60] [--rows]
//   --rows  어긋난 사람을 한 줄씩 모두 찍는다(없으면 묶어서 센다)
// 보는 것: ① 그림의 나이 단계 ≠ 상대 나이 단계 ② 그림 성별 ≠ 상대 성별 ③ 직책이 말하는 나이와 상대 나이가 크게 다름(엔진 쪽)
//          ④ 직책 묶음(수장·장로·관리·승려·도사·산적·노인·아이…)과 그림 묶음이 다름
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const ctx = vm.createContext({ console, Set, Map, localStorage: { getItem: () => null, setItem() {} }, document: { addEventListener() {} }, addEventListener() {}, location: { hostname: 'check', search: '', href: '' } });
ctx.window = ctx;
const html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const [, file] of html.matchAll(/<script src="([^"?]+)/g)) if (!/^ui\/(relationships|statuses|cutscenes|account)\.js$/.test(file)) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename: file });
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 60), ROWS = args.includes('--rows');
// 그림 설명(로스터 ko)
const desc = {};
for (const f of fs.readdirSync(path.join(root, 'art')).filter(f => /^roster.*\.json$/.test(f)))
  for (const r of JSON.parse(fs.readFileSync(path.join(root, 'art', f), 'utf8'))) desc[r.id] = (r.ko || r.trait || r.kind || '').slice(0, 40);
const stage = a => a < 10 ? 0 : a < 16 ? 1 : a < 35 ? 2 : a < 55 ? 3 : 4;
const STG = ['아이', '소년', '청년', '중년', '노년'];
// 직책 묶음: 역할 이름이 말하는 사람의 종류와 나이 범위
// (2026-12-09) 「동무·또래」는 나이를 말하지 않는다(어릴 적 동무는 지금 스물셋일 수 있다). 「사제·사매」는 師弟라 나이와 무관하다.
//   「총관」은 우두머리가 아니라 간부다. 「두목·우두머리·채주」는 산적이어도 수장 그림이 맞다
const KIND = [
  // 작은 무리의 우두머리(왈패·감방·밀수꾼·패거리)는 수장 그림을 받지 않아도 된다. 세력의 우두머리만 수장으로 본다
  ['수장', /장문|가주|교주|방주|맹주|(?<!부)채주|궁주|곡주|성주|문주|국주|(?<![소부])두목|세력 우두머리|관주|촌장/, [30, 95]],
  ['장로', /장로|태상|원로/, [40, 100]],
  ['관리', /지현|현령|현감|지부|태수|포쾌|포졸|관병|관리|금의위|관원|군관|아전|포두/, [18, 70]],
  ['승려', /스님|승려|노승|비구니|사태|무승|탁발|행각승|파계승|선사|라마|방장/, [12, 95]],
  ['도사', /(?<!전)도사|도인|진인|도장|도고/, [12, 95]], // 사교 「전도사」는 도사가 아니다
  ['산적', /산적|녹림|수적|수채|해적|도적|왈패|강도|흑도/, [15, 65]],
  ['노인', /노인|노파|노승|늙은|할아범|할미|할머니|할아버지/, [55, 100]],
  ['아이', /아이|소년|소녀|어린|꼬마/, [3, 17]],
  ['부모', /^(어머니|아버지|어미|아비|부모)$/, [28, 95]],
  ['젊은이', /규수|아가씨|낭자|소저|공자|도련님|견습|새내기/, [12, 32]],
  ['스승', /사부|스승|훈장|사범/, [25, 95]],
];
const kindOf = role => (KIND.find(([, re]) => re.test(role || '')) || [null])[0];
// 그림 묶음: 그림 표(PORTRAIT_META)의 부류·우두머리·원로·나이로 정한다(설명 글자로 어림하면 키 색 문파 그림이 모두 '평민'으로 잡혔다)
const ART_OK = {
  수장: m => m.lead || m.elder || m.officer || m.cls === 'village', // 우두머리 그림이 없는 부류는 간부·원로 그림으로 메운다. 촌장 그림(E01)은 village 부류
  // 정파 문파 장로는 원로 그림이 있으니 일대제자 무복(sect, 원로 표시 없음)은 어긋남이다
  장로: m => m.elder || m.lead || m.officer || (m.age >= 40 && !['sect', 'civ', 'farm', 'fish', 'inn', 'porter'].includes(m.cls)),
  관리: m => ['gov', 'court'].includes(m.cls),
  승려: m => m.cls === 'monk',
  도사: m => m.cls === 'tao' || m.cls === 'sect',
  산적: m => ['black', 'shady', 'shadow'].includes(m.cls),
  노인: m => m.age >= 50,
  아이: m => m.age < 20,
};
const artKindName = m => !m ? null : m.lead ? '수장' : m.elder ? '장로' : ['gov', 'court'].includes(m.cls) ? '관리' : m.cls === 'monk' ? '승려' : m.cls === 'tao' ? '도사'
  : ['black', 'shady', 'shadow'].includes(m.cls) ? '산적' : m.age >= 55 ? '노인' : m.age < 16 ? '아이' : m.cls;
const plain = id => String(id || '').split('~')[0];
const R = name => vm.runInContext(name, ctx);
const seen = new Map(), AG = new Map(); let LIFE_I = 0;
function look(n, P, where) {
  if (!n || typeof n !== 'object' || !(n.role || n.name)) return;
  // 이미 본 사람의 조각(이름만, 성별·나이 없음)은 그 사람 그림을 그대로 쓰므로 따로 따지지 않는다(나이를 몰라 어림 나이로 잘못 셌다)
  const memo = R('FACE_MEMO').get(P);
  if (n.sex == null && n.age == null && n.name && memo && memo.has(n.name)) return;
  let id; try { id = R('npcFace')(n, P); } catch (e) { id = 'ERR ' + e.message; }
  // 그림을 고르는 쪽(npcFace)과 같은 사람을 본다: 이름만 든 조각은 인연록의 온전한 사람으로 채우고, 역할 끝 글자가 말하는 성별·같은 소속을 붙인다
  const e = R('roleSex')(R('withFid')(R('npcResolve')(n, P), P));
  const age = R('npcAge')(e, P), sex = e.sex === 'f' ? 'f' : e.sex === 'm' ? 'm' : null;
  // 이름만 든 조각(성별 없음)과 온전한 사람이 같은 그림이면 한 사람으로 센다
  const key = (e.name || '') + '|' + (e.role || '') + '|' + age + '|' + plain(id);
  if (e.name && id) { const k = LIFE_I + '|' + e.name; const a = AG.get(k) || []; const fam = plain(id).replace(/_(s|n|o)\d+$/, '').replace(/_\d$/, ''); if (!a.length || a[a.length - 1].art !== plain(id)) a.push({ age, art: plain(id), fam, role: e.role || '', fam0: !!e.family }); AG.set(k, a); }
  if (seen.has(key)) { seen.get(key).cnt++; return; }
  const art = plain(id), m = ctx.PORTRAIT_META[art] || ctx.PORTRAIT_META[R('artFile')(art)] || null;
  // 「흑도 방주의 대리인」「장로의 아들」처럼 다른 사람에 딸린 역할은 끝말(대리인·아들)로 본다
  const role = e.role || '', core = role.includes('의 ') ? role.split('의 ').pop() : role, kind = kindOf(core);
  const issues = [];
  if (!m) issues.push('메타 없음');
  else {
    if (stage(m.age) !== stage(age) && !/^[NM]d|^P_/.test(art)) issues.push(`그림나이 ${STG[stage(m.age)]}(${m.age}) ≠ ${STG[stage(age)]}(${age})`);
    // 성별을 엔진이 정하지 않은 사람은 그림이 정한다(어긋남 아님)
    if (sex && m.sex !== sex) issues.push('성별');
  }
  // 엔진 쪽: 역할 끝 글자와 반대 성별을 엔진이 붙였다(그림은 roleSex가 바로잡는다)
  if (n.sex && e.sex !== n.sex) issues.push('엔진:성별 ' + n.sex);
  const K = KIND.find(([k]) => k === kind);
  if (K && e.age != null && (e.age < K[2][0] || e.age > K[2][1])) issues.push(`엔진:직책-나이 ${kind} ${e.age}세`);
  // 엔진이 준 나이가 직책 이름과 어긋나면(어릴 적 이름이 그대로 남은 인연 등) 그림은 실제 나이를 따르므로 직책 묶음은 따지지 않는다
  // 그 부류·성별·나이에 맞는 자리 그림이 아예 없으면 '그림 없음'으로 따로 센다(고르는 쪽이 아니라 그림이 모자란 것)
  // 「어린 제자」라도 열여섯이 넘으면 청년 그림이 맞다
  if (m && ART_OK[kind] && !(kind === '아이' && age >= 16) && !ART_OK[kind](m) && !/^[NM]d|^F_/.test(art) && !issues.some(x => x.startsWith('엔진:직책-나이'))) {
    const has = Object.entries(ctx.PORTRAIT_META).some(([k, x]) => x.cls === m.cls && x.sex === m.sex && stage(x.age) === stage(m.age) && ART_OK[kind](x) && !/^F_|^K_sect_ts/.test(k));
    issues.push(has ? `직책 ${kind} → 그림 ${artKindName(m)}` : `그림 없음: ${kind} ${m.cls} ${m.sex} ${STG[stage(m.age)]}`);
  }
  seen.set(key, { cnt: 1, name: e.name || '', role, age, given: e.age, sex, fid: e.fid || '', realm: e.realm ?? '', family: !!e.family, id, art, artAge: m && m.age, artDesc: desc[art] || '', issues, where });
}
const LIFE = ctx.LIFE; LIFE.init && LIFE.init();
for (let i = 0; i < N; i++) { LIFE_I = i;
  const P = LIFE.create({ seed: 5000 + i * 7919, noWorld: true }); P.auto = true;
  const gen = LIFE.run(P); let r = gen.next(), g = 0;
  while (!r.done && g++ < 100000) {
    const v = r.value || {};
    for (const n of [v.who, v.npc, ...(v.people || [])]) look(n, P, v.ask || '');
    let ans; if (v.ask && v.options) ans = Math.floor(P.R() * v.options.length);
    r = gen.next(ans);
  }
  for (const b of P.bonds || []) look(b, P, '인연록');
}

// 같은 사람의 얼굴이 바뀐 자리: 같은 그림 집안(_s·_n·_o·_2 변형)이 아니면 다른 사람 얼굴로 바뀐 것(역변)
let people = 0, changed = 0, flips = 0; const pairs = {}, why = {};
for (const [k, a] of AG) {
  people++; let c = 0;
  for (let i = 1; i < a.length; i++) {
    const x = a[i - 1], y = a[i]; if (x.fam === y.fam) continue;
    c++; const st = stage(x.age) === stage(y.age) ? '같은 단계' : `${STG[stage(x.age)]}→${STG[stage(y.age)]}`;
    why[st] = (why[st] || 0) + 1; const pk = `${x.art} → ${y.art} (${st}, ${y.role})`; pairs[pk] = (pairs[pk] || 0) + 1;
  }
  if (c) { changed++; flips += c; }
}
console.log(`${N}생, 이름 있는 상대 ${people}명, 얼굴이 다른 사람으로 바뀐 사람 ${changed}명 (${(100 * changed / people).toFixed(1)}%), 바뀐 횟수 ${flips}`);
console.log('\n[언제 바뀌나]'); for (const [k, v] of Object.entries(why).sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(5), k);
console.log('\n[많이 바뀌는 그림 짝 상위 40]'); for (const [k, v] of Object.entries(pairs).sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(String(v).padStart(5), k);
// 어느 그림에서 어느 나이 단계로 넘어갈 때 다른 얼굴이 되나: 그 그림의 그 단계 판을 그리면 줄어든다
const from = {};
for (const [, a] of AG) for (let i = 1; i < a.length; i++) { const x = a[i - 1], y = a[i]; if (x.fam === y.fam || stage(x.age) === stage(y.age)) continue; const k = `${x.fam} → ${STG[stage(y.age)]}`; from[k] = (from[k] || 0) + 1; }
console.log('\n[그림별 다음 단계 판이 필요한 곳 상위 40]'); for (const [k, v] of Object.entries(from).sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(String(v).padStart(5), k);
fs.mkdirSync(path.join(root, '_workspace'), { recursive: true });
fs.writeFileSync(path.join(root, '_workspace', 'face_aging_from.json'), JSON.stringify(Object.entries(from).sort((a, b) => b[1] - a[1])));
// 바뀐 얼굴이 전 얼굴과 얼마나 닮았나(art/face_graph.js 점수). 닮은 그림으로 바뀌면 역변이 아니라 자란 것으로 본다
{ const G = ctx.FACE_GRAPH || {}; let n = 0, sum = 0, ok = 0;
  const sc = (a, b, age) => { const m = ctx.PORTRAIT_META[b], l = G[a] && m && G[a][stage(age)] && G[a][stage(age)][m.cls]; if (!l) return 0; for (let i = 0; i < l.length; i += 2) if (l[i] === b) return l[i + 1]; return 0; };
  for (const [, a] of AG) for (let i = 1; i < a.length; i++) { const x = a[i - 1], y = a[i]; if (x.fam === y.fam || stage(x.age) === stage(y.age)) continue; const s = sc(x.art, y.art, y.age); n++; sum += s; if (s >= 0.4) ok++; }
  console.log(`\n[단계 넘을 때 바뀐 ${n}번] 그래프 닮음 평균 ${(sum / n).toFixed(2)}, 0.4 이상(닮은 얼굴) ${ok}번 ${(100 * ok / n).toFixed(0)}%`); }
