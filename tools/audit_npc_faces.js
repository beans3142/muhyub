// 실제 생을 화면 없이 돌려, 사건에서 만난 상대와 인연록 사람의 초상이 나이·성별·직책과 맞는지 센다.
// 실행: node tools/audit_npc_faces.js [생 수=60] [--rows]
//   --rows  어긋난 사람을 한 줄씩 모두 찍는다(없으면 묶어서 센다)
// 보는 것: ① 그림의 나이 단계 ≠ 상대 나이 단계 ② 그림 성별 ≠ 상대 성별 ③ 직책이 말하는 나이와 상대 나이가 크게 다름(엔진 쪽)
//          ④ 직책 묶음(수장·장로·관리·승려·도사·산적·노인·아이…)과 그림 묶음이 다름
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..');
const ctx = vm.createContext({ console, Set, Map, localStorage: { getItem: () => null, setItem() {} }, document: {} });
ctx.window = ctx;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, file] of html.matchAll(/<script src="([^"?]+)/g)) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename: file });
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 60), ROWS = args.includes('--rows');
// 그림 설명(로스터 ko)
const desc = {};
for (const f of fs.readdirSync(path.join(root, 'art')).filter(f => /^roster.*\.json$/.test(f)))
  for (const r of JSON.parse(fs.readFileSync(path.join(root, 'art', f), 'utf8'))) desc[r.id] = (r.ko || r.trait || r.kind || '').slice(0, 40);
const stage = a => a < 10 ? 0 : a < 16 ? 1 : a < 35 ? 2 : a < 55 ? 3 : 4;
const STG = ['아이', '소년', '청년', '중년', '노년'];
// 직책 묶음: 역할 이름이 말하는 사람의 종류와 나이 범위
const KIND = [
  ['수장', /장문|가주|교주|방주|맹주|채주|궁주|곡주|성주|문주|국주|총관|대두목/, [35, 90]],
  ['장로', /장로|호법|태상|원로/, [45, 95]],
  ['관리', /지현|현령|현감|지부|태수|포쾌|포졸|관병|관리|금의위|관원|군관|아전|포두/, [18, 70]],
  ['승려', /스님|승려|노승|비구니|사태|무승|탁발|행각승|파계승|선사|라마|방장/, [12, 95]],
  ['도사', /도사|도인|진인|도장|도고/, [12, 95]],
  ['산적', /산적|녹림|수적|수채|해적|도적|왈패|강도|흑도/, [16, 60]],
  ['노인', /노인|노파|노승|늙은|할아범|할미|할머니|할아버지/, [55, 100]],
  ['아이', /아이|또래|소년|소녀|어린|꼬마|동무/, [3, 15]],
  ['부모', /어머니|아버지|어미|아비|부모/, [30, 90]],
  ['젊은이', /규수|아가씨|낭자|소저|공자|도련님|사매|사제|견습|새내기|막내/, [12, 30]],
  ['스승', /사부|스승|훈장|관주|사범/, [30, 95]],
];
const kindOf = role => (KIND.find(([, re]) => re.test(role || '')) || [null])[0];
// 그림 묶음: 그림 설명으로 그 그림이 어떤 사람인지 어림한다
const ART_KIND = [
  ['수장', /장문|가주|교주|방주|맹주|채주|수장|궁주|곡주|성주|문주|두목/], ['장로', /장로|호법/],
  ['관리', /관리|포쾌|포졸|관병|금의위|지현|현령|군관|관원|아전|관부/], ['승려', /승려|스님|비구니|소림|아미/], ['도사', /도사|도인|무당|화산|곤륜|청성|종남/],
  ['산적', /산적|녹림|수적|해적|도적|왈패|흑도/], ['노인', /노인|노파|노년|늙은|할머니|할아버지/], ['아이', /아이|소년|소녀|어린/],
];
const artKind = id => { const d = desc[id] || ''; const k = ART_KIND.find(([, re]) => re.test(d)); return k ? k[0] : null; };
const plain = id => String(id || '').split('~')[0];
const seen = new Map();
function look(n, P, where) {
  if (!n || typeof n !== 'object' || !(n.role || n.name)) return;
  const key = (n.name || '') + '|' + (n.role || '') + '|' + (n.age ?? '') + '|' + (n.sex || '');
  if (seen.has(key)) { seen.get(key).cnt++; return; }
  let id; try { id = vm.runInContext('npcFace', ctx)(n, P); } catch (e) { id = 'ERR ' + e.message; }
  const age = vm.runInContext('npcAge', ctx)(n, P), sex = n.sex === 'f' ? 'f' : 'm';
  const art = plain(id), m = ctx.PORTRAIT_META[art] || ctx.PORTRAIT_META[vm.runInContext('artFile', ctx)(art)] || null;
  const role = n.role || '', kind = kindOf(role), ak = artKind(art);
  const issues = [];
  if (!m) issues.push('메타 없음');
  else {
    if (stage(m.age) !== stage(age) && !/^[NM]\d|^P_/.test(art)) issues.push(`그림나이 ${STG[stage(m.age)]}(${m.age}) ≠ ${STG[stage(age)]}(${age})`);
    if (m.sex !== sex) issues.push('성별');
  }
  const K = KIND.find(([k]) => k === kind);
  if (K && n.age != null && (n.age < K[2][0] || n.age > K[2][1])) issues.push(`직책-나이 ${kind} ${n.age}세`);
  if (kind && ['수장', '장로', '관리', '승려', '도사', '산적', '노인', '아이'].includes(kind) && ak !== kind && !/^[NM]\d|^F_/.test(art)) issues.push(`직책 ${kind} → 그림 ${ak || '평민·기타'}`);
  seen.set(key, { cnt: 1, name: n.name || '', role, age, given: n.age, sex, fid: n.fid || '', realm: n.realm ?? '', family: !!n.family, id, art, artAge: m && m.age, artDesc: desc[art] || '', issues, where });
}
const LIFE = ctx.LIFE; LIFE.init && LIFE.init();
for (let i = 0; i < N; i++) {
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
const all = [...seen.values()], bad = all.filter(x => x.issues.length);
console.log(`${N}생, 서로 다른 상대 ${all.length}명, 어긋남 ${bad.length}명 (${(100 * bad.length / all.length).toFixed(1)}%)`);
const tally = {};
for (const x of bad) for (const s of x.issues) { const k = s.replace(/\(\d+\)/g, '').replace(/ \d+세/, ''); tally[k] = (tally[k] || 0) + 1; }
console.log('\n[어긋남 종류]'); for (const [k, v] of Object.entries(tally).sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(5), k);
// 역할 이름(숫자·이름 빼고)별로 묶어 가장 많이 어긋나는 것
const byRole = {};
for (const x of bad) { const k = x.role.replace(/[0-9]/g, '') || '(역할 없음)'; (byRole[k] = byRole[k] || []).push(x); }
console.log('\n[많이 어긋나는 역할 상위 40]');
for (const [k, xs] of Object.entries(byRole).sort((a, b) => b[1].length - a[1].length).slice(0, 40)) {
  const ex = xs[0];
  console.log(`${String(xs.length).padStart(4)}  ${k} | 예: ${ex.sex} ${ex.age}세${ex.fid ? ' ' + ex.fid : ''} → ${ex.art}(${ex.artDesc}, ${ex.artAge}세) | ${ex.issues.join('; ')}`);
}
if (ROWS) { console.log('\n[전부]'); for (const x of bad) console.log(JSON.stringify(x)); }
fs.writeFileSync(path.join(root, '_workspace', 'npc_face_audit.json'), JSON.stringify(bad, null, 1));
