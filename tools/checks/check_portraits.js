const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..', '..');
const ctx = vm.createContext({ console, Set, localStorage: { getItem: () => null }, document: {addEventListener(){}}, addEventListener(){}, location: { hostname: 'check', search: '', href: '' } }); // ui/account.js가 location.hostname을 본다
ctx.window = ctx;
const html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const [, file] of html.matchAll(/<script src="([^"?]+)/g)) if(!/^ui\/(relationships|statuses|cutscenes|account)\.js$/.test(file))vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename: file });
// 옷 바리에이션 필터(~v1~v3 색, ~t1·t2 짙고 옅음, d 때)는 그림 고르기와 따로 검사한다
const GEN = /[~+](?:v\d|t\d|d|h[ksb]|s[tp]2?)(?=[+]|$)/g;
const plain = x => { if (typeof x !== 'string') return x; let y = x; for (let k = 0; k < 3; k++) y = y.replace(GEN, ''); return y.replace(/~\+/, '~'); };
const run = s => plain(vm.runInContext(s, ctx));
const runRaw = s => vm.runInContext(s, ctx);
const young = `{ age:16, sex:'m', member:{fid:'yaowang',rank:0}, realm:1, flags:{}, arts:[], wealth:60, origin:{wealth:1}, seed:42, traits:[] }`;
// 16세 약왕곡 입문제자: 55세 의원(B27)이 아니라 청년 무복에 약왕곡 색(2026-12-24: 문파 소속은 색을 바꾸는 옷만. 청년 의원 그림은 색을 못 바꾼다)
{ const yid = run(`portrait(${young})`), ym = runRaw('PORTRAIT_META')[yid.split('~')[0]];
  assert(ym && /^P_m2_2_sect~f_herb$/.test(yid), `16세 약왕곡 입문제자는 약왕곡 색 무복: ${yid}`);
  assert.equal(run(`portrait(Object.assign(${young}, {_face:{key:'2|0',id:'B27'}}))`), yid, '이전 저장 캐시의 노년 초상도 교정'); }
assert.equal(run(`npcFace0({name:'어머니',role:'어머니',family:true,martial:false,realm:2,age:43,sex:'f'}, {origin:{wealth:1},age:16})`), 'A23', '중년 일반집안 어머니는 중년 평민 여성');
// 2026-12-24 그림 전수 정리: 만두 찜기 든 사내는 객잔·주막 사람만, 주판·낚싯대 든 그림은 그 일을 하는 사람 먼저, 「길에서 만난 무인」은 무인 그림
{ const M = runRaw('PORTRAIT_META'), pic = o => String(run(`npcFaceOnce(${JSON.stringify(o)}, null)`)).split('~')[0], seen = new Set(), bad = [];
  for (const role of ['동무', '마음에 둔 사람', '동갑내기 맞수', '마을 사람', '이웃 총각', '벗의 사촌', '굶주린 소년', '세도가 자제']) for (const age of [10, 12, 20, 28, 42, 50]) for (let i = 0; i < 12; i++) {
    const id = pic({ name: `소${i}`, role, sex: 'm', age, realm: 0 }); if (/^A08_2/.test(id)) bad.push(`${role} ${age}: ${id}`); if (role === '마을 사람' && age === 42) seen.add(id); }
  assert(!bad.length, `객잔 사람이 아닌데 만두 찜기를 든 그림: ${bad.join(', ')}`);
  // 갓 쓴 그림을 뺀 뒤 도구가 가벼운 중년 평민 사내는 넉 장뿐이다(docs/assets/person-picture-needs.md에서 뽑을 그림 첫째)
  assert(seen.size >= 4 && !seen.has('A20'), `중년 평민 사내가 한 얼굴로 몰리지 않는다: ${[...seen]}`);
  for (let i = 0; i < 12; i++) for (const age of [20, 40, 60]) { const id = pic({ name: `무${i}`, role: '길에서 만난 무인', disguise: true, sex: i % 2 ? 'f' : 'm', age, realm: 2 }); assert.equal(M[id].cls, 'mart', `길에서 만난 무인이 무인 그림: ${id}`); }
  for (const [role, re] of [['어부', /^(A07_3|A08_n1|A13_n1|E07|B04)/], ['서역 고수', /^(C2[56]|M09|M12)/], ['고을 지현', /^(C21|A21|N12|Z_gov_(18|22))/]]) for (let i = 0; i < 6; i++) { const id = pic({ name: `역${i}`, role, sex: 'm', age: 42, realm: 1 }); assert(re.test(id) || M[id].cls === (role === '어부' ? 'fish' : '-'), `${role} 그림: ${id}`); } }
// 2026-12-29 호위·문지기·그림자 호위 자리: 문파·세가의 호위와 문지기는 제 세력 색을 칠한 전용 그림, 여느 제자는 그 그림을 받지 않는다
{ const pic = o => String(runRaw(`npcFaceOnce(${JSON.stringify(o)}, null)`)), POST = /^(K_sect_(hw|gt)[mf]|HW_|GT_|SH_)/;
  for (const fid of ['huashan', 'wudang', 'namgung', 'tang']) for (const [role, re, sex, age] of [['호위무사', /^K_sect_hwm\d(_s\d)?~/, 'm', 28], ['호위무사', /^K_sect_hwf\d(_s\d)?~/, 'f', 27], ['호위대장', /^K_sect_hwm\d(_s\d)?~/, 'm', 47], ['호위무사', /^K_sect_hwf\d(_s\d)?~/, 'f', 44], ['산문 문지기', /^K_sect_gtm\d(_s\d)?~/, 'm', 30]]) { const id = pic({ name: '위무', role, fid, sex, age, realm: 2, martial: true }); assert.match(id, re, `${fid} ${role} ${sex}${age}`); assert(Math.abs(runRaw('PORTRAIT_META')[id.split('~')[0]].age - age) <= 9, `${role} ${age}의 그림 나이: ${id}`); }
  for (const [role, id, sex, age, fid] of [['산문 문지기', /^K_sect_gtf1(_s\d)?~wudang$/, 'f', 28, 'wudang'], ['산문 문지기', /^K_sect_gtm\d(_s4)?~wudang$/, 'm', 62, 'wudang'], ['그림자 호위', 'SH_m1', 'm', 26, 'tang'], ['그림자 무사', 'SH_f1', 'f', 24, null], ['암위대장', 'SH_m2', 'm', 48, 'namgung'], ['그림자 호위', 'SH_f2', 'f', 45, null], ['상단 호위', /^HW_m[134](_s\d)?$/, 'm', 34, null], ['상단 호위', /^HW_f1(_s\d)?$/, 'f', 30, null], ['늙은 호위무사', /^(HW_m2|K_sect_hwm\d_s4~\w+)$/, 'm', 64, null], ['장원 문지기', /^GT_m[12](_s\d)?$/, 'm', 56, null], ['부잣집 문지기', /^GT_m[12](_s\d)?$/, 'm', 23, null], ['기루 문지기', /^GT_m3(_s\d)?$/, 'm', 34, null], ['성문 문지기', /^GT_m4(_s\d)?$/, 'm', 38, null]]) assert.match(pic({ name: '위무', role, fid, sex, age, realm: 1, martial: true }), id instanceof RegExp ? id : new RegExp(`^${id}$`), `${role} ${sex}${age}`);
  // 세력과 옷: 동영 사람은 동영 차림, 물길의 수적은 산적 털옷을 입지 않고, 소림은 황토 승복 하나, 여느 사람은 동영 그림을 받지 않는다
  for (const sex of ['m', 'f']) for (const age of [22, 40, 50]) for (let i = 0; i < 8; i++) { const o = { name: `세${i}`, sex, age, realm: 2, martial: true };
    assert.match(pic({ ...o, role: '낭인', fid: 'dongying' }), /^Z_dongying_/, `동영 ${sex}${age}`);
    assert(!/^(Z_dongying|Z_black_[123]|C15|C15f|C15_n1|C13f_s4)(~|$)/.test(pic({ ...o, role: '졸개', fid: 'river' })), `수적 ${sex}${age}`);
    assert(!/^(N07|M17|C22)(~|$)/.test(pic({ ...o, role: '제자', fid: 'shaolin' })), `소림 ${sex}${age}`);
    assert(!/^Z_dongying/.test(pic({ ...o, role: '떠돌이 무사' })), `떠돌이 ${sex}${age}`); }
  for (const role of ['이대제자', '무사', '당주', '사형', '검객', '장로']) for (const fid of ['huashan', 'namgung', null]) for (const sex of ['m', 'f']) for (const age of [27, 46, 61]) for (let i = 0; i < 6; i++) assert(!POST.test(pic({ name: `여느${i}`, role, fid, sex, age, realm: 2, martial: true })), `${role}가 호위·문지기 그림을 받았다`); }
// 2026-12-26 사람과 그림의 짝: 규칙이 지켜졌는지가 아니라, 그 역할의 사람이 그 일로 보이는 그림을 받는지 본다
// 맞는 그림이 없으면 남의 옷 대신 검은 실루엣(2026-12-26). 맞는 그림이 있는 사람은 실루엣이 되지 않는다
{ const pic = o => run(`npcFaceOnce(${JSON.stringify(o)}, null)`);
  for (const name of ['가', '나', '다', '라', '마', '바', '사', '아']) for (const sex of ['m', 'f']) { const v = pic({ name, role: '탁발 나온 어린 스님', sex, age: 8, realm: 0 }), t = runRaw('PORTRAIT_META')[v.split('~')[0]]; assert.ok(t && t.cls === 'monk' && t.age < 11 && (t.tag || []).includes('shaved'), '어린 스님은 머리 깎은 동자승 그림: ' + v); }
  for (const [role, sex, age] of [['농부', 'm', 40], ['이웃 처녀', 'f', 20], ['떠돌이 무사', 'm', 30], ['객잔 주인', 'm', 50], ['마을 노인', 'm', 88]]) for (let i = 0; i < 8; i++) assert(!/^SIL_/.test(pic({ name: `실${i}`, role, sex, age, realm: 0 })), `${role} ${age}: 맞는 그림이 있는데 실루엣`);
  for (let i = 0; i < 12; i++) assert(!/^A18/.test(pic({ name: `화${i}`, role: '화산의 나무꾼', sex: 'f', age: 39, realm: 0 })), '나무꾼 여인이 비단옷'); }
{ const M = runRaw('PORTRAIT_META'), pic = o => { const id = run(`npcFaceOnce(${JSON.stringify(o)}, null)`); return id ? String(id).split('~')[0] : null; }, bad = [];
  const want = { '정파의 큰 어른': ['mart'], '장경각 지기': ['scholar'], '시회를 연 시인': ['scholar'], '나를 키운 사부': ['mart'], '토벌 장수': ['gov'], '소금 짐을 지는 장수': ['porter', 'escort'], '기루의 문지기': ['black', 'mart'], '보호비 걷는 자': ['shady', 'black'],
    '관아가 부른 지관': ['geo'], '사공정의 옛 원수': ['mart'], '부적을 든 도사': ['tao'], '전당포 주인': ['merchant'], '객잔의 협객': ['mart'], '부단주': ['mart'], '련의 세리': ['scholar', 'gov', 'court'], '고을 서리': ['scholar'], '전도사': ['demon'], '시회의 주인': ['scholar'], '큰돈을 들고 온 손님': ['merchant'], '고을 원님': ['gov'] };
  for (const [role, cls] of Object.entries(want)) for (const age of [40, 46, 52, 62]) for (let i = 0; i < 6; i++) { const id = pic({ name: `짝${i}`, role, sex: 'm', age, realm: 1 }); if (id && !cls.includes(M[id].cls)) bad.push(`${role} ${age}: ${id}(${M[id].cls})`); }
  // 원본 글에 적힌 역할 이름 전부: 들일·땔감 도구를 든 그림은 동네 사람이나 그 일을 하는 사람에게만
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []), roles = new Set();
  for (const f of ['engine', 'data', 'v2'].flatMap(d => walk(path.join(root, d)))) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:makeNpc|npc)\(P, *'([^'$]{1,24})'|\brole: *'([^'$]{1,24})'|\br: *'([가-힣 ]{2,20})', *(?:k|d):/g)) roles.add(m[1] || m[2] || m[3]);
  assert(roles.size > 300, `역할 이름을 원본에서 읽는다: ${roles.size}`);
  const TOOL = runRaw('TOOL_PIC'), WORK = /장인|목수|석공|석수|명장|대목|목공|공방|약초|약방|약재|심마니|농|소작|머슴|일꾼|아낙|촌|마을|이웃|동네|고을|옆집|건넛집|장정|나무|짐|수레|마부|지기|쟁자수|인부|잡역|문지기|낙타|물 긷|불목하니|우물|몰이|마당/;
  for (const role of roles) for (const sex of ['m', 'f']) for (const age of [24, 45, 63]) for (let i = 0; i < 2; i++) { const id = pic({ name: `역${i}`, role, sex, age, realm: 0 }); if (id && TOOL.has(id) && !WORK.test(role)) bad.push(`${role} ${sex}${age}: ${id} 도구`); }
  for (const role of ['지현', '고을 원님']) for (const age of [40, 58, 66]) { const id = pic({ name: '관', role, sex: 'm', age, realm: 0 }); if (!runRaw('CIVIL_GOV').has(id)) bad.push(`${role} ${age}: ${id} 갑옷`); }
  assert(!bad.length, `하는 일과 다른 그림 ${bad.length}: ${[...new Set(bad)].slice(0, 40).join(', ')}`);
  assert.equal(pic({ name: '백호', role: '영물', sex: 'm', age: 40, realm: 3 }) && run(`npcFace({name:'백호',role:'영물',sex:'m',age:40,realm:3}, {})`), null, '영물에게 사람 그림을 붙이지 않는다');
  const aged = (r, a, x) => run(`LIFE.agedRole(${JSON.stringify(r)}, ${a}, '${x}')`);
  assert.deepEqual([aged('어린 자객', 40, 'f'), aged('이웃 처녀', 46, 'f'), aged('고을 아이', 40, 'm'), aged('상복 입은 소년', 43, 'm'), aged('젊은 두목', 60, 'm'), aged('이웃 처녀', 22, 'f'), aged('소년의 누이', 40, 'f')], ['자객', '이웃 여인', '고을 사내', '나에게 아버지를 잃은 사내', '두목', '이웃 처녀', '소년의 누이'], '나이 든 사람의 이름표에 어린 때의 말이 남지 않는다'); }
// art/chars에 넣은 그림은 모두 그림 목록(art/fac_art.js)에 있어야 게임이 쓴다. 목록을 다시 안 만들면 새 그림이 한 번도 안 나온다(2026-12-08, 새 얼굴 28장)
{ const FA = runRaw('FAC_ART'), { charIds, charExt } = require('../assets/charfile.cjs'), miss = charIds().filter(k => !FA.has(k));
  // 확장자가 규칙과 다르면 게임이 그림을 못 찾는다(주연만 PNG, 나머지는 webp). python tools/assets/charfile.py 가 바꿔 준다
  assert.deepEqual(fs.readdirSync(path.join(root, 'art', 'chars')).filter(f => /\.(png|webp)$/.test(f) && !f.startsWith('_') && path.extname(f) !== charExt(f.replace(/\.\w+$/, ''))), [], '확장자가 틀린 그림');
  assert.deepEqual(miss, [], 'art/chars 그림이 art/fac_art.js 목록에 없다. node tools/assets/gen_art_index.js 를 다시 돌릴 것'); }
// 점소이는 만두 찜기 든 점소이 그림, 객잔 손님과 동네 아이는 아니다. 일이 정해진 아이에게 왈패 아이 그림(E04)을 주지 않는다(2026-12-28)
{ const pic = (role, age, i) => String(run(`npcFaceOnce(${JSON.stringify({ name: `점${i}`, role, sex: 'm', age, realm: 0 })}, null)`)).split('~')[0];
  for (let i = 0; i < 12; i++) {
    for (const role of ['점소이', '객잔 점소이']) for (const age of [11, 14, 15]) { const id = pic(role, age, i), m9 = runRaw('PORTRAIT_META')[id]; assert(id === 'A08_2' || m9.cls === 'inn' && Math.abs(m9.age - age) <= 4 && m9.sex === 'm', `${role} ${age}살이 ${id} 그림을 받았다`); }
    for (const role of ['객잔 손님', '마을 아이']) for (const age of [11, 14, 22]) assert(!/^A08_2/.test(pic(role, age, i)), `${role} ${age}살이 만두 찜기를 들었다`);
    for (const role of ['점소이', '하인']) for (const age of [12, 15]) assert(!/^E04/.test(pic(role, age, i)), `${role} ${age}살이 왈패 아이 그림`);
  } }
// ver 2 주연 성장판(art/roster_v2cast.json): 나이에 가장 가까운 판을 쓴다(2026-12-10)
assert.deepEqual([12, 20, 30, 47, 65].map(a => run(`namedStage('V2_wisocheong', ${a})`)), ['V2_wisocheong_s0', 'V2_wisocheong_s1', 'V2_wisocheong', 'V2_wisocheong_s3', 'V2_wisocheong_s4'], '주연 성장판은 나이별로 다른 그림');
// 실제 로스터 프롬프트와 선택된 초상을 교차 검증한다.
const meta = new Map();
for (const file of fs.readdirSync(path.join(root, 'art')).filter(f => /^roster.*\.json$/.test(f))) {
  for (const row of JSON.parse(fs.readFileSync(path.join(root, 'art', file), 'utf8'))) {
    const age = row.age ?? Number((row.prompt.split('Character')[1] || '').match(/\b(\d{1,3})(?:\s+years old)?(?=\s*:|\s+but)/)?.[1]);
    if (Number.isFinite(age) && age > 0) meta.set(row.id, {age, sex:row.sex === 'female' ? 'f' : 'm'});
  }
}
// 그림에 보이는 나이로 고친 값(gen_portrait_meta.js AGE_FIX, 2026-12-09 전수 눈 검사)이 프롬프트 나이보다 앞선다
{ const g = {}; new Function('window', fs.readFileSync(path.join(root, 'art', 'portrait_meta.js'), 'utf8'))(g);
  for (const [k, v] of Object.entries(g.PORTRAIT_META)) if (meta.has(k)) meta.set(k, { age: v.age, sex: v.sex }); }
const stage = a => a < 10 ? 0 : a < 16 ? 1 : a < 35 ? 2 : a < 55 ? 3 : 4;
for (const sex of ['m','f']) for (const age of [6,12,16,25,35,45,55,70]) {
  for (const fid of [null,'yaowang','shaolin','wudang','gaibang']) for (const wealth of [0,60,1500]) {
    const p = {age, sex, member:fid ? {fid,rank:0} : null, realm:2, flags:{}, arts:[], wealth, origin:{wealth:wealth === 0 ? 0 : wealth === 60 ? 1 : 3},seed:43,traits:[]};
    ctx.testP = p;
    const id = run('portrait(testP)'), m = meta.get(id.split('~')[0]);
    assert(m, `${id} 메타데이터 필요`);
    assert.equal(m.sex, sex, `${id} 성별`);
    assert.equal(stage(m.age), age >= 16 && /^F_|^C03/.test(id) && Math.abs(m.age - age) <= 18 ? stage(m.age) : stage(age), `${age}세에게 ${id} (${m.age}세)`);
    assert(run(`hasArt(${JSON.stringify(id)})`), `${id} 파일 존재`);
    assert(require('../assets/charfile.cjs').hasChar(id.split('~')[0]), `${id} 그림 파일`);
  }
}
// 주인공 전용 초상: 풍모 단계·소속에 맞는 옷, 그림이 없는 처지는 NPC 규칙
ctx.testP0 = () => ({ age: 22, sex: 'm', member: null, realm: 1, flags: {}, arts: [], wealth: 60, origin: { wealth: 1 }, seed: 7, traits: [], apt: { 풍모: 50 } });
const pc = (o) => { ctx.testP = Object.assign({ age: 22, sex: 'm', member: null, realm: 1, flags: {}, arts: [], wealth: 60, origin: { wealth: 1 }, seed: 7, traits: [], apt: { 풍모: 50 } }, o); return run('portrait(testP)'); };
assert.equal(pc({}), 'P_m2_2_civ', '22세 평범한 남자 평민');
assert.equal(pc({ sex: 'f', apt: { 풍모: 80 } }), 'P_f3_2_civ', '풍모 80 여자는 상');
assert.equal(pc({ apt: { 풍모: 30 } }), 'P_m1_2_civ', '풍모 30은 하');
assert.equal(pc({ member: { fid: 'kunlun', rank: 0 } }), 'P_m2_2_sect~kunlun', '곤륜 제자는 문파 무복에 곤륜 색');
assert.equal(pc({ member: { fid: 'huashan', rank: 0 } }), 'P_m2_2_huashan', '화산은 전용 옷');
// 특별 그림: 반로환동 > 세력 수장(부수장 포함) > 소속 옷. 나이 단계와 상관없는 것은 P_…_x_…
const artOn = id => require('../assets/charfile.cjs').hasChar(id.split('~')[0]);
// 경국지색 그림은 그 나이 단계 그림이 없으면 다른 단계 그림을 쓴다
const spec = (o, want, why) => { if (/^P_fb\w_[23]_/.test(want) && !artOn(want)) want = want.replace(/^(P_fb\w)_([23])_/, (m, a, t) => `${a}_${5 - t}_`); if (artOn(want)) assert.equal(pc(o), want, why); else console.log('skip (no file):', want); };
// 반로환동은 경국지색 얼굴로 젊어진다: 여자는 처지에 맞는 경국지색 그림(16~34), 남자는 풍모 상 얼굴. 옷 그림이 없는 처지만 반로환동 전용 그림
spec({ age: 90, flags: { rejuv: true } }, 'P_m3_2_civ', '반로환동 남자 평민은 풍모 상');
spec({ age: 90, sex: 'f', flags: { rejuv: true } }, 'P_fbE_2_civ~e_civ', '반로환동 여자 평민은 경국지색');
spec({ age: 90, sex: 'f', flags: { rejuv: true }, member: { fid: 'huashan', rank: 0 } }, 'P_fbB_2_jeong~huashan', '반로환동 여자 화산 제자는 경국지색 정파 옷');
spec({ age: 90, flags: { rejuv: true }, career: 'smith' }, 'P_m2_x_rejuv', '반로환동 생업인은 전용 그림');
spec({ age: 90, sex: 'f', traits: [{ n: '경국지색' }], flags: { rejuv: true }, member: { fid: 'demon', rank: 2 } }, 'P_fbA_2_ma', '반로환동한 경국지색 마교는 16~34 그림으로 돌아간다');
spec({ age: 90, sex: 'f', traits: [{ n: '경국지색' }], flags: { rejuv: true }, career: 'artist', origin: { id: 'gisaeng', wealth: 1 } }, 'P_fbF_2_gisaeng', '반로환동한 경국지색 기녀는 16~34 그림으로 돌아간다');
spec({ age: 90, sex: 'f', traits: [{ n: '경국지색' }], flags: { rejuv: true }, member: { fid: 'liushan', rank: 2 } }, 'P_fbG_2_gwan', '반로환동한 경국지색 관부는 16~34 그림으로 돌아간다');
spec({ age: 50, member: { fid: 'demon', rank: 10 } }, 'P_m2_x_leader_demon', '천마신교 교주');
spec({ age: 50, sex: 'f', member: { fid: 'demon', rank: 9 } }, 'P_f2_x_leader_demon', '부교주도 교주 그림');
spec({ age: 45, member: { fid: 'league', rank: 8 } }, 'P_m2_x_leader_league', '무림맹주');
spec({ age: 45, sex: 'f', member: { fid: 'sado', rank: 7 } }, 'P_f2_x_leader_sado', '사도련주');
// 경국지색 남자, 서른다섯 넘은 여자는 풍모 상 얼굴
spec({ apt: { 풍모: 40 }, traits: [{ n: '경국지색' }] }, 'P_m3_2_civ', '경국지색 남자는 풍모 상 얼굴');
spec({ age: 60, sex: 'f', apt: { 풍모: 40 }, traits: [{ n: '경국지색' }] }, 'P_f3_4_civ', '경국지색 예순 여자는 풍모 상 얼굴');
spec({ age: 45, sex: 'f', traits: [{ n: '경국지색' }] }, 'P_fbE_3_civ~e_civ', '경국지색 마흔다섯 평민');
spec({ age: 45, sex: 'f', traits: [{ n: '경국지색' }], wealth: 1500, origin: { wealth: 3 } }, 'P_fbE_3_rich', '경국지색 마흔다섯 부잣집은 원래 색 비단옷');
spec({ age: 45, sex: 'f', traits: [{ n: '경국지색' }], member: { fid: 'demon', rank: 2 } }, 'P_fbA_3_ma', '경국지색 마흔다섯 마교는 35~54세 그림');
spec({ age: 45, sex: 'f', traits: [{ n: '경국지색' }], member: { fid: 'huashan', rank: 2 } }, 'P_fbB_3_jeong~huashan', '경국지색 마흔다섯 정파도 문파 색');
spec({ age: 45, sex: 'f', traits: [{ n: '경국지색' }], member: { fid: 'liushan', rank: 2 } }, 'P_fbG_3_gwan', '경국지색 마흔다섯 관부');
spec({ age: 42, sex: 'f', traits: [{ n: '경국지색' }], career: 'artist', origin: { id: 'gisaeng', wealth: 1 } }, 'P_fbF_3_gisaeng', '경국지색 마흔둘 기녀(산호 옷 원래 색)');
// 경국지색 여자 16~34세: 처지마다 다른 여섯 미인(A 마교, B 정파, C 사파, G 관부, D 방사, E 평민, F 기녀)
const BF = { sex: 'f', traits: [{ n: '경국지색' }] };
spec({ ...BF }, 'P_fbE_2_civ~e_civ', '경국지색 평민 16~34(수줍은 땋은 머리)');
spec({ ...BF, member: { fid: 'demon', rank: 2 } }, 'P_fbA_2_ma', '경국지색 마교');
spec({ ...BF, member: { fid: 'huashan', rank: 2 } }, 'P_fbB_2_jeong~huashan', '경국지색 정파는 문파 색');
spec({ ...BF, member: { fid: 'namgung', rank: 2 } }, 'P_fbB_2_jeong~f_azure', '경국지색 세가도 세가 색');
spec({ ...BF, member: { fid: 'sado', rank: 2 } }, 'P_fbC_2_sa', '경국지색 사파');
// 정파를 떠난 경국지색 무인은 정파 옷 그림 그대로, 색만 바꾼다(seed 7 % 4 = 3, c_olive)
spec({ ...BF, flags: { ronin: true, apostate: { fid: 'huashan', y: 1 } } }, 'P_fbB_2_jeong~c_olive', '화산을 등진 경국지색은 같은 그림에 떠돌이 색');
spec({ ...BF, flags: { ronin: true }, _exFac: 'wudang' }, 'P_fbB_2_jeong~c_olive', '정파에서 떳떳이 하산해도 같은 그림');
spec({ ...BF, flags: { ronin: true }, _exFac: 'wudang', career: 'artist', origin: { id: 'gisaeng', wealth: 1 } }, 'P_fbF_2_gisaeng', '떠난 뒤 생업을 얻으면 생업 그림');
spec({ ...BF, member: { fid: 'liushan', rank: 2 } }, 'P_fbG_2_gwan', '경국지색 관부');
// 세력을 세운 경국지색도 미인 그림(2026-12-09: 화산파를 나와 장난파를 세우자 일반 우두머리 그림으로 바뀌었다)
spec({ ...BF, flags: { ronin: true }, _exFac: 'huashan', force: { name: '장난파', kind: '문파', men: 20 } }, 'P_fbB_2_jeong~c_olive', '정파 문파를 세운 경국지색은 떠돌 때와 같은 그림');
spec({ ...BF, force: { name: '흑풍채', kind: '산채', men: 20 } }, 'P_fbC_2_sa', '산채를 세운 경국지색은 사파 그림');
spec({ ...BF, force: { name: '혈교', kind: '교단', men: 20 } }, 'P_fbA_2_ma', '교단을 세운 경국지색은 마교 그림');
spec({ ...BF, force: { name: '금화상단', kind: '상단', men: 20 } }, 'P_fbE_2_rich', '상단을 세운 경국지색은 비단옷');
spec({ ...BF, age: 40, member: { fid: 'league', rank: 99 } }, 'P_fbB_3_jeong~f_navy', '맹주가 된 경국지색도 자기 얼굴');
{ ctx.testP = Object.assign({ age: 22, member: null, realm: 3, arts: [], wealth: 60, origin: { wealth: 1 }, seed: 7, apt: { 풍모: 50 } }, BF, { flags: { ronin: true }, _exFac: 'huashan' });
  const before = run('portrait(testP)'); run("testP.force = {name:'장난파', kind:'문파', men:20}"); const after = run('portrait(testP)');
  assert.match(after, /^P_fb/, '세력을 세운 뒤에도 미인 그림: ' + after); assert.equal(after.split('~')[0], before.split('~')[0], '세우기 전과 같은 미인');
  run("testP.career = 'merchant'"); assert.match(run('portrait(testP)'), /^P_fb/, '생업을 얹어도 미인 그림'); }
spec({ ...BF, career: 'geomancer' }, 'P_fbD_2_fangshi', '경국지색 방사');
spec({ ...BF, origin: { id: 'taoistfam', wealth: 1 } }, 'P_fbD_2_fangshi', '화거도사 집에서 난 경국지색은 방사 옷');
spec({ ...BF, seed: 10, career: 'artist', origin: { id: 'gisaeng', wealth: 1 } }, 'P_fbF_2_gisaeng', '경국지색 기녀(seed 0번 색은 원래 색)');
spec({ ...BF, seed: 7, career: 'artist', origin: { id: 'gisaeng', wealth: 1 } }, 'P_fbF_2_gisaeng', '경국지색 기녀는 그린 색 그대로(2026-12-09 새 그림)');
spec({ ...BF, member: { fid: 'riyue', rank: 2 } }, 'P_fbA_2_ma~a_purple', '다른 마도 세력은 마교 옷 색을 바꾼다');
spec({ ...BF, age: 12, origin: { id: 'shaman', wealth: 1 } }, 'P_fbK_1_kid~e_civ', '경국지색 평민 여자아이는 키 색 옷에 평민 색');
spec({ ...BF, age: 12, origin: { wealth: 0 } }, 'P_fbK_1_kid~e_poor', '경국지색 가난한 집 여자아이');
spec({ ...BF, age: 12, origin: { wealth: 3 } }, 'P_f3_1_rich', '경국지색 부잣집 여자아이는 부잣집 아이 그림');
spec({ ...BF, age: 13, member: { fid: 'huashan', rank: 0 } }, 'P_fbK_1_kid~huashan', '경국지색 화산 어린 제자');
spec({ ...BF, age: 13, member: { fid: 'demon', rank: 0 } }, 'P_fbK_1_kid~k_ma', '경국지색 마교 여자아이');
spec({ ...BF, age: 12, origin: { id: 'gisaeng', wealth: 1 } }, 'P_fbK_1_kid~k_gis', '경국지색 기루에서 난 여자아이');
spec({ ...BF, seed: 10, wealth: 1500, origin: { wealth: 3 } }, 'P_fbE_2_rich', '경국지색 넉넉한 집은 비단옷(원래 색)');
spec({ ...BF, member: { fid: 'demon', rank: 10 } }, 'P_fbA_2_ma', '경국지색 젊은 교주도 마교 그림');
spec({ ...BF, member: { fid: 'demon', rank: 8 } }, 'P_fbA_2_ma', '경국지색 젊은 장로');
spec({ ...BF, member: { fid: 'demon', rank: 3 } }, 'P_fbA_2_ma', '경국지색 마교 무사');
spec({ ...BF, age: 40, member: { fid: 'demon', rank: 10 } }, 'P_fbA_3_ma', '경국지색 마흔 교주는 35~54 그림');
spec({ age: 45, sex: 'f', traits: [{ n: '경국지색' }], career: 'geomancer' }, 'P_fbD_3_fangshi', '경국지색 마흔다섯 방사');
spec({ age: 12, apt: { 풍모: 30 }, traits: [{ n: '경국지색' }], origin: { wealth: 1 } }, 'P_m3_1_civ', '경국지색은 어려서부터 풍모 상 얼굴');
assert.notEqual(pc({ member: { fid: 'demon', rank: 3 } }), 'P_m2_x_leader_demon', '평교도는 수장 그림이 아님');
assert.notEqual(run(`npcFaceCandidate({name:'x',role:'비단 장수',martial:false,realm:0,age:40,sex:'m'}, null)`), run(`npcFaceCandidate({name:'x',role:'관군 장수',martial:true,realm:2,age:40,sex:'m'}, null)`), '비단 장수는 장군 그림이 아님');
// 10~15세: 집안 형편·문파·세가로 다섯 가지
spec({ age: 12, origin: { wealth: 0 } }, 'P_m2_1_poor', '가난한 집 아이');
spec({ age: 12, origin: { wealth: 1 } }, 'P_m2_1_civ', '평민 집 아이');
spec({ age: 12, sex: 'f', origin: { wealth: 3 } }, 'P_f2_1_rich', '부잣집 아이');
spec({ age: 13, member: { fid: 'huashan', rank: 0 } }, 'P_m2_1_sect~huashan', '화산 어린 제자는 키 색 무복에 화산 색');
spec({ age: 11, origin: { wealth: 4, f: 'namgung', rank: 1 } }, 'P_m2_1_sect~f_azure', '세가 직계로 난 아이도 색을 바꾸는 무복');
assert.equal(pc({ member: { fid: 'jianke', rank: 0 } }), 'P_m2_2_sect~jeong', '키 색 무복은 늘 문파 색을 칠한다');
assert.equal(pc({ sex: 'f', apt: { 풍모: 80 }, member: { fid: 'namgung', rank: 0 } }), 'P_f3_2_namgung', '남궁세가는 전용 옷');
for (const [o, why] of [[{ member: { fid: 'shaolin', rank: 0 } }, '소림 승려'], [{ age: 40 }, '그림 없는 나이'], [{ career: 'merchant' }, '생업'], [{ wealth: 1500, origin: { wealth: 3 } }, '부자 옷'], [{ age: 7 }, '열 살 아래']])
  assert(!pc(o).startsWith('P_'), `${why}는 NPC 규칙으로`);
// 같은 단계 안에서 소속이 바뀌면 옷만 갈아입는다
ctx.testP = Object.assign({ age: 22, sex: 'm', member: null, realm: 1, flags: {}, arts: [], wealth: 60, origin: { wealth: 1 }, seed: 7, traits: [], apt: { 풍모: 50 } });
assert.equal(run('portrait(testP)'), 'P_m2_2_civ');
run("testP.member = {fid:'wudang', rank:0}");
assert.equal(run('portrait(testP)'), 'P_m2_2_wudang', '입문하면 무복으로');
// 만들어 둔 초상은 모두 어느 처지에선가 쓰인다(안 쓰이는 그림이 없게): 나이를 따로 두지 않은 네임드, 세가 여자 제자, 어린 소림 제자
assert.equal(run(`npcFace({name:'장삼봉', role:'이름난 고수', sex:'f', realm:8}, {age:25,origin:{wealth:1}})`), 'N10', '네임드는 만난 자리의 나이·성별과 상관없이 그 사람 그림');
assert.match(run(`npcFace({name:'아무개', role:'제자', sex:'f', realm:1, fid:'namgung', age:20}, {age:25,origin:{wealth:1}})`), /^K_sect_\w+~f_azure/, '세가 여자 제자도 색을 바꾸는 무복');
assert.equal(pc({ age: 13, member: { fid: 'shaolin', rank: 0 } }), 'F_shaolin_0m', '열세 살 소림 입문제자');
// 같은 그림을 쓰는 사람마다 옷 필터가 고정으로 붙는다
const tags = new Set(); for (let k = 0; k < 40; k++) tags.add(runRaw(`varyTag('A14', 'n${k}')`)); assert.deepEqual([...tags].sort(), ['A14', 'A14~v1', 'A14~v2', 'A14~v3'], '평민 그림 색 바리에이션');
const hairs = new Set(); for (let k = 0; k < 40; k++) hairs.add(runRaw(`hairTag('A14', 'n${k}', 25)`)); assert.deepEqual([...hairs].sort(), ['hb', 'hk', 'hs', null], '머리색은 그대로·아주 검게·연한 검정·갈색 도는 검정(흰색·회색 없음)');
assert(!['hw','hg','ha'].includes(runRaw("hairTag('A14', 'x', 80)")), '흰머리·회색 머리는 쓰지 않는다');
assert.equal(runRaw("hairTag('A26', 'x', 75)"), null, '이미 노인으로 그린 그림은 그대로');
assert.match(runRaw("varyTag('P_m2_2_sect~kunlun', 'x5', 25)"), /^P_m2_2_sect~kunlun(\+h[ksb])?$/, '팔레트 그림에도 머리색은 더한다');
assert.equal(runRaw("varyTag('A14', '김씨')"), runRaw("varyTag('A14', '김씨')"), '같은 사람은 같은 색');
assert.match(runRaw("varyTag('F_gaibang_0m', 'x2')"), /^F_gaibang_0m(~t[12])?$/, '문파 그림은 짙고 옅음만');
assert.equal(runRaw("varyTag('N10', 'x')"), 'N10', '이름난 사람은 그대로');
assert.equal(runRaw("varyTag('P_m2_2_sect~kunlun', 'x')"), 'P_m2_2_sect~kunlun', '팔레트 그림은 옷 색을 더 바꾸지 않는다');
// 피부 톤은 처지로: 볕 아래 일(농부·어부·병졸·가난한 집)은 그을림 st, 서생·기녀·부잣집은 흰 낯 sp, 그 밖은 그대로
assert.equal(runRaw("toneOf('farm', '', 1)"), 'st2', '농부는 짙게 그을린다');
assert.equal(runRaw("toneOf(null, '산적 두목', 1)"), 'st', '산적은 그을린다');
assert.equal(runRaw("toneOf('scholar', '', 1)"), 'sp', '학자는 흰 낯');
assert.equal(runRaw("toneOf(null, '대갓집 아가씨', 2)"), 'sp2', '아가씨는 아주 흰 낯');
assert.equal(runRaw("toneOf(null, '', 0)"), 'st2', '가난한 집 어른은 짙게 그을린다');
const midTones = new Set(); for (let k = 0; k < 60; k++) midTones.add(runRaw(`toneOf('merchant', '', 1, 'm${k}')`));
assert.deepEqual([...midTones].map(String).sort(), ['null', 'sp', 'st'], '보통 사람은 그을림·그대로·흰 낯 중 하나');
assert.equal(runRaw("toneOf('merchant', '', 1, '김씨')"), runRaw("toneOf('merchant', '', 1, '김씨')"), '같은 사람은 같은 톤');
assert.match(runRaw("varyTag('A14', 'k', 30, 'st')"), /[~+]st$/, '톤은 맨 끝에 붙는다');
assert.equal(runRaw("varyTag('N01', 'x', 30, 'st')"), 'N01', '이름난 사람은 톤도 그대로');
assert.ok(!/st/.test(runRaw("varyTag('P_fbE_2_civ', 'x', 25, 'st')") + runRaw("varyTag('P_fbE_2_civ', 'x', 25, 'st2')")), '경국지색은 그을리지 않는다');
assert.ok(!/[~+]s[tp]/.test(runRaw("varyTag('A14', 'x', 8, 'sp')")), '열 살 아래는 톤 없음');
ctx.testP = { age: 25, sex: 'm', member: null, realm: 1, flags: {}, arts: [], wealth: 0, origin: { wealth: 0 }, seed: 9, traits: [], apt: { 풍모: 50 } };
assert.match(runRaw('portrait(testP)'), /^P_m2_2_civ[~+].*d$|^P_m2_2_civ~d$/, '빈털터리 어른 주인공은 평민 옷에 때');
console.log('portrait checks passed (240 age/sex/faction/wealth assignments + regressions)');
// 장면 배경(ui/core.js bgOf): 장소 종류·지역으로 고르고, 사건 글의 밤·전쟁 말로 바꾼다. 없는 그림은 가까운 곳으로
{
  const P = { place: 'fushun' }, bg = (pl, t) => { P.place = pl; return vm.runInContext('bgOf', ctx)(P, t ? { q: { ask: '', text: t } } : null); };
  if (vm.runInContext('window.BG_FILES && BG_FILES.size', ctx)) {
    assert.match(bg('fushun'), /^village[23]?$/, '북쪽 진은 마을');
    assert.equal(bg('beijing'), bg('beijing'), '다른 판이 있어도 곳마다 하나로 고정');
    { const PL = vm.runInContext('PLACES2', ctx), seen = new Set(Object.keys(PL).filter(id => PL[id].t === '성').map(id => bg(id))); assert.ok(seen.size >= 3, '성마다 판이 갈린다: ' + [...seen]); }
    assert.match(bg('fushun', '달빛 아래 밤길'), /^village[23]?_night$/, '밤 글이면 밤 배경');
    assert.equal(bg('fushun', '마을이 불타고 약탈이 벌어졌다'), 'village_war', '전쟁 글이면 전쟁 배경');
    assert.match(bg('wuzhen'), /^village_s[23]?$/, '강남의 진은 물가 마을');
    assert.match(bg('beijing'), /^town[23]?$/, '성은 읍내 거리');
    assert.match(bg('huashan'), /^mountain[23]?$/, '산은 산길');
    assert.match(bg('hainan'), /^coast[23]?$/, '섬은 바닷가');
    assert.ok(vm.runInContext('BG_FILES', ctx).has(bg('beihai')), '없는 지역 그림은 있는 그림으로 대신한다');
    assert.equal(bg('beihai'), 'snow', '북해는 눈벌판');
    assert.match(bg('menggu', '밤하늘에 별빛이'), /^steppe2?_night$/, '몽골 밤은 초원 밤');
    assert.match(bg('fushun', '객잔에 들어서니'), /^inn[23]?$/, '객잔 글이면 객잔 안');
    assert.match(bg('fushun', '한밤 객잔'), /^inn[23]?_night$/, '객잔 밤');
    assert.equal(bg('beijing', '관아에 끌려가'), 'yamen', '관아');
    assert.equal(bg('fushun', '도관에 들러'), 'daoguan', '도관은 도교 사원');
    assert.match(bg('fushun', '장원급제 소식'), /^village[23]?$/, '장원급제는 장원이 아니다');
    assert.equal(bg('beihai', '마을이 불타고 약탈이'), 'snow_war', '눈벌판 전쟁판');
    assert.match(bg('fushun', '전장에 나섰다'), /^battlefield2?$/, '전장 글이면 싸움터');
    assert.match(bg('fushun', '한밤 전장'), /^battlefield2?_night$/, '싸움터 밤');
    const bgAt = (pl, at, t) => { P.place = pl; return vm.runInContext('bgOf', ctx)(P, { q: { ask: '', text: t, at } }); };
    assert.match(bg('fushun', '이웃 고을 전장이 망했다'), /^village[23]?$/, '돈집 전장은 싸움터가 아니다');
    assert.match(bg('fushun', '이 계절에 나는 약초'), /^village[23]?$/, '계절에는 절이 아니다');
    assert.match(bgAt('fushun', '대장간', '관아에서 주문한 칼'), /^village[23]?$/, '대장간 사건은 글에 관아가 나와도 있는 곳');
    assert.match(bgAt('fushun', '관아 앞', '송사'), /^yamen[23]?$/, '장소가 관아 앞이면 관아');
    assert.match(bgAt('fushun', '나루', '관아 나리가 배를'), /^river[23]?$/, '나루는 물가');
    assert.match(bgAt('fushun', '주루', ''), /^inn[23]?$/, '주루는 객잔 안');
    assert.match(bg('fushun', '불타는 객잔'), /^inn[23]?$/, '실내 장면은 전쟁이어도 그 자리');
  }
}
console.log('background checks passed');

// 배경 낱말의 오해(2026-12-24 전수조사)와 물건 그림
{
  const P = { place: 'fushun', seed: 7, flags: {}, year: 1500 };
  const at = (pl, a, t = '') => { P.place = pl; return vm.runInContext('bgOf', ctx)(P, { q: { ask: '', text: t, at: a } }); };
  const files = vm.runInContext('BG_FILES', ctx);
  assert.doesNotMatch(at('fushun', '', '절벽 끝에 매달렸다'), /^temple/, '절벽은 절이 아니다');
  assert.doesNotMatch(at('fushun', '', '마도관이라는 자가 나타났다'), /^daoguan/, '마도관은 도관이 아니다');
  for (const pl of Object.keys(vm.runInContext('PLACES2', ctx))) for (const t of ['', '한밤', '마을이 불타고 약탈이 벌어졌다']) assert.ok(files.has(at(pl, '', t)), pl + '의 배경 파일이 없다');
  const it = t => vm.runInContext('itemArt', ctx)(t);
  for (const t of ['백호가 병사들을 물렸다', '영호운비가 웃었다', '모용백원이 잔을 들었다', '교룡창술을 펼쳤다', '혈망독대법에 당했다', '금설련이 다가왔다', '소현철이 칼을 뽑았다']) assert.equal(it(t), null, '사람·관직·무공 이름에 물건 그림이 붙는다: ' + t);
  for (const [t, id] of [['천년설련을 캤다', 'xuelian'], ['영지 한 뿌리를 얻었다', 'lingzhi'], ['이무기의 눈이 번뜩였다', 'jiao'], ['만년화리', 'huoli'], ['현철 한 덩이를 얻었다', 'wanniantie'], ['백 년 묵은 백호가 나타났다', 'baihu']]) assert.equal(it(t), id, t);
}
{ // 빨래 바구니를 든 아이는 빨래하는 아이에게 간다(열여섯 아래라 한 번도 안 나오던 문제)
  const nf = vm.runInContext('npcFace', ctx), got = new Set();
  for (let i = 0; i < 60; i++) got.add(String(nf({ name: '갑' + i, role: '빨래하는 아이', sex: 'f', age: 15, realm: 0 }, { age: 30, sex: 'm', year: 1500, seed: i, flags: {}, bonds: [], traits: [], arts: [], place: 'fushun', origin: { wealth: 1 }, apt: {}, log: [] })).split('~')[0]);
  assert.ok(got.has('A11_n1'), '빨래하는 아이 그림: ' + [...got]);
}
{ // 이름칸의 말로 얼굴을 지어내지 않는다(2026-12-25 사용자: 비무 상대가 톱 든 목수, 사부가 약초꾼으로 나왔다)
  const g = k => vm.runInContext(k, ctx), dlg = g('dlg'), sp = g('speakerPerson'), face = g('speakerFace'), dao = g('daoText'), LF = g('LIFE');
  const P = { age: 20, sex: 'f', year: 1505, seed: 5, flags: {}, traits: [], arts: [], place: 'huashan', origin: { wealth: 1 }, apt: {}, log: [], member: { fid: 'huashan', kind: '정식', gen: 3 },
    bonds: [{ name: '학일자', role: '화산파 전공원 원주', sex: 'm', age: 61, realm: 5, rels: ['스승'], fid: 'huashan', org: '화산파', alive: true }] };
  dlg.person = null; dlg.text = '';
  assert.equal(sp(P, '사부', []).name, '학일자', '사부라는 말은 내 스승을 가리킨다');
  for (const w of ['상대', '사람들', '담평', '목소리', '제자']) assert.equal(face(P, sp(P, w, [])), null, `누구인지 모르는 「${w}」에게 얼굴을 지어내지 않는다`);
  const sib = { name: '옥산', secular: '손영명', role: '함께 배우는 이', sex: 'm', age: 23, realm: 0, fid: 'huashan', org: '화산파' };
  assert.equal(sp(P, '상대', [sib]), sib, '「상대」는 이 일의 그 사람');
  assert.match(face(P, sib), /^K_sect_.*~huashan/, '같은 문파에서 배우는 이는 그 문파 옷');
  assert.equal(dao(sib), '도호 옥산 · 손영명');
  const old = LF.SAID; LF.SAID = [{ t: '봐주지 마라. 부탁이다.', who: '옥산', n: sib }];
  const c = { names: [], cnt: { n: 0 }, seq: [] }; dlg('상대는 옥산, 나보다 먼저 들어온 사람이었다. 그는 편한 얼굴이었다. 들릴 듯 말 듯 그가 말했다. "\u2060봐주지 마라. 부탁이다."', c); LF.SAID = old;
  assert.deepEqual([...c.seq], ['옥산'], '대본이 알려 준 화자를 쓴다'); assert.equal(c.person['옥산'], sib);
  const tool = g('TOOL_PIC'), nf = g('npcFace');
  for (let i = 0; i < 150; i++) for (const role of ['맞수', '동료', '길동무', '옛 친구']) { const k = String(nf({ name: '갑' + i, role, sex: i % 2 ? 'f' : 'm', age: 20 + i % 45, realm: 0 }, { ...P, bonds: [], member: null })).split('~')[0]; assert.ok(!tool.has(k), `${role}에게 생업 도구를 든 그림 ${k}`); }
}
console.log('scene word and item picture checks passed');

// 한 사람은 한 생 동안 같은 그림이다(2026-12-04, 대화 중에 NPC 그림이 바뀌던 문제). 엔진은 사건 줄마다 이름·역할만 든 조각을 넘기기도 한다.
// 같은 이름·같은 성별의 사람이 나이 단계·변장·소속이 그대로인데 그림이 바뀌면 실패. 처음에 나이를 몰랐던 사람(짐작한 나이가 틀린 경우)은 뺀다
{
  const LIFE = ctx.LIFE, MC = runRaw('MARTIAL_CLS'), ncls = runRaw('npcClasses'), mart = (n, P) => { const w = ncls(n, P, runRaw('npcAge')(n, P)) || {}; const t = Object.keys(w).sort((x, y) => w[y] - w[x])[0]; return !!t && MC.has(t); }, face = runRaw('npcFace'), age = runRaw('npcAge'), resolve = runRaw('npcResolve'), stg = runRaw('faceStage'), prop = runRaw('propArt'), fightish = runRaw('fightish');
  let looks = 0; const bad = [], M0 = runRaw('PORTRAIT_META'); // 다른 나이 단계의 그림을 붙들고 있다가 열다섯 해 이상 벌어져 새로 고른 것은 나이 든 것이다(예순 살 그림을 일흔다섯에 바꾼 옛 동문, 2026-12-25)
  for (let i = 0; i < 25; i++) {
    const P = LIFE.create({ seed: 9000 + i * 7919, noWorld: true }); P.auto = true;
    const gen = LIFE.run(P), seen = new Map(); let r = gen.next(), k = 0;
    const look = n => {
      if (!n || typeof n !== 'object' || !n.name) return;
      const b = String(face(n, P) || '').split('~')[0], nr = resolve(n, P), s = stg(age(nr, P)), prev = seen.get(n.name); looks++;
      if (prev && prev.known && prev.s === s && age(nr, P) >= prev.age /* 나이가 줄었으면 이름만 같은 다른 사람이다 */ && prev.dis === !!n.disguise && prev.fac === (nr.fid || nr.org || '') && prev.mart === mart(nr, P) && (prev.sex == null || nr.sex == null || prev.sex === nr.sex) && prev.b !== b && !(M0[prev.b] && Math.abs(M0[prev.b].age - age(nr, P)) >= 15) && !(nr.family && M0[prev.b] && M0[prev.b].wb === 2 && runRaw('personWb')(nr, P) < 2) /* 비단옷 그림은 형편이 기운 집 식구가 내려놓는다 */ && !(fightish(nr) && prop(prev.b)) /* 무공을 익힌 사람은 쟁반이나 만두를 든 그림을 내려놓는다(ui/core.js PROP_LINE) */) bad.push(`${n.name}(${n.role}) ${prev.b} -> ${b}`);
      seen.set(n.name, { b, s, dis: !!n.disguise, sex: nr.sex, known: nr.age != null, fac: nr.fid || nr.org || '', mart: mart(nr, P), age: age(nr, P) }); // 무인이 된 사람(제자로 든 마을 사내)은 무복으로 다시 고르는 게 맞다(ui/core.js npcFace 'off') // 소속이 바뀌면(문파에 든 동무) 옷이 바뀌는 게 맞다(ui/core.js npcFace 'off', 2026-12-15)
    };
    while (!r.done && k++ < 100000) { const v = r.value || {}; for (const n of [v.who, v.npc, ...(v.people || [])]) look(n); r = gen.next(v.ask && v.options ? Math.floor(P.R() * v.options.length) : undefined); }
    for (const b of P.bonds || []) look(b);
  }
  assert.ok(looks > 1000, 'NPC를 충분히 봤다: ' + looks);
  assert.deepEqual(bad, [], 'NPC 그림이 생 도중에 바뀌지 않는다');
  console.log(`portrait stability passed (${looks} NPC looks in 25 lives)`);
}

// 사람 처지와 그림이 맞는지(2026-12-09 사용자: 명문 정파 직계인데 부모가 거지꼴, 정파 사람이 정파로 안 보임, 나이가 안 맞음)
{
  const M = runRaw('PORTRAIT_META'), once = runRaw('npcFaceOnce'), stg = runRaw('faceStage'), O = id => ctx.ORIGINS.find(o => o.id === id);
  const base = id => String(id || '').split('~')[0], meta = id => M[base(id)] || {};
  const kin = (o, role, sex, age, extra = {}) => once(Object.assign({ name: '갑' + role + age, role, sex, age, realm: o.martial ? 2 : 0, martial: !!o.martial, family: true, rels: [role, '가족'], career: o.career }, extra), { age: 20, origin: o, bonds: [] });
  // 1. 형편: 가족은 출신 집안 형편을 따른다
  for (const [oid, why] of [['namgung_155', '남궁세가 직계'], ['general', '장군가'], ['medclanmain', '의가 직계']]) for (const [role, sex] of [['아버지', 'm'], ['어머니', 'f']]) for (const age of [45, 62, 78]) {
    const id = kin(O(oid), role, sex, age), m = meta(id);
    assert(m.wb !== 0 && m.cls !== 'beggar' && !/e_poor|[~+]d(\+|$)/.test(id), `${why} ${role} ${age}세가 가난한 차림: ${id}`);
    assert(!(m.cls === 'civ' && m.wb !== 2), `${why} ${role} ${age}세가 평범한 평민 옷: ${id}`);
    assert.equal(stg(m.age), stg(age), `${why} ${role} ${age}세 그림 나이: ${id}`);
  }
  for (const age of [40, 62]) { const id = kin(O('farmer_강남'), '어머니', 'f', age, { realm: 0, martial: false }), m = meta(id); assert(m.wb !== 2 && !['G03', 'G04'].includes(base(id)), `빈농 어머니 ${age}세가 부잣집 마님: ${id}`); }
  // 2. 무가 출신의 무공 하는 부모는 그 소속 옷(세가는 세가, 정파 문파는 무복, 마교는 마교). 절(소림)의 집안 사람은 속가라 승복이 아니다
  assert.equal(meta(kin(O('namgung_155'), '아버지', 'm', 45)).cls, 'sect', '남궁세가 직계 아버지는 세가 색 무복');
  assert.equal(meta(kin(ctx.ORIGINS.find(o => o.n === '화산파 장로의 손주'), '아버지', 'm', 45)).cls, 'sect', '화산파 장로의 손주 아버지는 문파 무복');
  assert.equal(meta(kin(O('demonelder'), '아버지', 'm', 45)).cls, 'demon', '마교 장로의 손주 아버지는 마교 차림');
  { const o = ctx.ORIGINS.find(x => x.n === '소림사 속가 문파 관주의 집'); for (const [r, s] of [['아버지', 'm'], ['어머니', 'f']]) assert.notEqual(meta(kin(o, r, s, 45)).cls, 'monk', `소림 속가 관주 집 ${r}는 승복이 아니다`); }
  // 3. 키 색 평민 옷: 가난하지 않은 집 사람에게 누더기 색(e_poor)을 칠하지 않는다
  for (let i = 0; i < 40; i++) { const id = once({ name: '을' + i, role: '어머니', sex: 'f', age: 66, realm: 0, martial: false, family: true, rels: ['어머니'] }, { age: 30, origin: Object.assign({}, O('farmer_강남'), { wealth: 2 }), bonds: [] }); assert(!/e_poor/.test(id || ''), `평민 집 어머니에게 누더기 색: ${id}`); }
  // 4. 역할이 형편을 말하면 그 형편: 부호의 아들·직계 사촌은 부잣집 아이, 권세가의 하인은 세가 무사가 아니다, 혼인한 규수는 누더기 노파가 아니다
  for (const role of ['부호의 아들', '직계 사촌']) assert.equal(meta(once({ name: '병' + role, role, sex: 'm', age: 15, realm: 0 }, { age: 30, bonds: [] })).wb, 2, `${role}은 부잣집 아이`);
  assert.notEqual(meta(once({ name: '정', role: '권세가의 하인 무리', sex: 'm', age: 40, realm: 2 }, { age: 30, bonds: [] })).cls, 'clan', '권세가의 하인은 세가 차림이 아니다');
  assert.notEqual(meta(once({ name: '무', role: '혼담이 오간 집 규수', sex: 'f', age: 72, realm: 0, family: true, rels: ['배우자', '가족'] }, { age: 74, _wb: 1, bonds: [] })).wb, 0, '혼인한 규수는 누더기 노파가 아니다');
  // 5. 소속 있는 주인공: 전용 옷이 없는 나이·세력이면 NPC 규칙으로 소속 부류(평민 옷·도가 수장 그림으로 떨어지지 않는다), 나이 단계는 그대로
  for (const [fid, rank, age, sex, want] of [['wudang', 1, 40, 'm', 'sect'], ['namgung', 1, 40, 'm', 'sect'], ['shaolin', 6, 62, 'm', 'monk'], ['huashan', 8, 62, 'f', 'sect'], ['escortunion', 1, 16, 'm', 'escort']]) {
    ctx.testP = { age, sex, member: { fid, rank }, realm: 2, flags: {}, arts: [], wealth: 60, origin: { wealth: 1 }, seed: 5, traits: [], apt: { 풍모: 50 } };
    const id = runRaw('portrait(testP)'), m = meta(id);
    assert.equal(m.cls, want, `${fid} ${age}세 ${sex} 주인공 그림 부류: ${id}`);
    assert.equal(stg(m.age), stg(age), `${fid} ${age}세 주인공 그림 나이: ${id}`);
    if (/^K_sect/.test(id)) assert.match(id, /~[a-z]/, `문파 무복 키 색은 칠한다: ${id}`);
  }
  console.log('status/faction/age fit checks passed');
}

// 직책과 그림이 맞는지(2026-12-09 사용자: 직책 따라 부자연스러운 것 전부 검증, 정파 주변 사람들). tools/audits/audit_npc_faces.js로 찾은 것
{
  const M = runRaw('PORTRAIT_META'), once = runRaw('npcFaceOnce'), stg = runRaw('faceStage'), fit = runRaw('fitFace'), cand = runRaw('npcFaceCandidate');
  const meta = id => M[String(id || '').split('~')[0]] || {}, P = { age: 25, seed: 3, member: { fid: 'kongtong' }, bonds: [], origin: { wealth: 2 } };
  const see = (role, age, extra = {}, p = P) => once(Object.assign({ name: '직' + role + age, role, sex: 'm', age, realm: 2 }, extra), p);
  // 우두머리: 늙은 문주·이웃 세력 우두머리는 무인 우두머리 그림, 국주는 국주(노년)·간부(중년) 그림
  for (const [role, age] of [['늙은 문주', 68], ['운림검관의 문주', 52], ['이웃 세력 우두머리', 60]]) { const m = meta(see(role, age)); assert(m.lead && m.cls === 'mart', `${role} ${age}세는 무인 우두머리 그림: ${see(role, age)}`); }
  assert(meta(see('국주', 62)).lead, '늙은 국주는 국주 그림(C29_n7)');
  assert(meta(see('국주', 45)).officer, '중년 국주는 표사가 아니라 간부 그림');
  // 열다섯 살 주인공이 본 무관 관주(나이 없는 조각)는 어른이다
  assert(stg(meta(see('무관 관주', undefined, { sex: undefined }, Object.assign({}, P, { age: 15, member: null }))).age) >= 3, '무관 관주는 소년 그림이 아니다');
  // 포졸은 관부 차림
  for (const role of ['포졸', '관문을 지키는 포졸']) assert.equal(meta(see(role, 40, { realm: 0 })).cls, 'gov', `${role}는 관부 차림`);
  // 서당 동문은 마을 글방 동무다. 내 문파 무복이 아니다
  assert.notEqual(meta(see('서당 동문', 21, { realm: 0 })).cls, 'sect', '서당 동문은 문파 무복이 아니다');
  // 장로가 둘이면 둘째 장로도 원로·간부 그림(일대제자 무복으로 내리지 않는다)
  { const n = { name: '을장로', role: '폐관 중인 장로', sex: 'm', age: 50, realm: 3, fid: 'kongtong' }, c = cand(n, P), first = fit(n, P, c);
    ctx.__avoid = new Set([String(first).split('~')[0]]); vm.runInContext('FIT_AVOID = __avoid', ctx);
    try { const m = meta(fit(Object.assign({}, n, { name: '병장로' }), P, c)); assert(m.elder || m.officer || m.lead, '둘째 장로가 졸개 무복: ' + JSON.stringify(m)); } finally { vm.runInContext('FIT_AVOID = null', ctx); } }
  console.log('role/seat fit checks passed');
}

// 문파 소속은 색을 바꿔 입히는 옷만 입는다(2026-12-24 사용자). 키 색 무복 세력의 모든 직위·나이·성별을 NPC와 주인공으로 돌려 본다.
// 전용 복장을 따로 그린 세력(소림·개방·마교 등, SECT_PAL에 없는 세력)은 빼고, 그 세력만의 전용 그림(OWN_ART)은 허락한다
{
  const M = runRaw('PORTRAIT_META'), SP = runRaw('SECT_PAL'), PAL = runRaw('PAL'), BAND = runRaw('BAND'), wear = runRaw('facWear'), own = runRaw('OWN_ART'), LAD = runRaw('LADDERS'), once = runRaw('npcFaceOnce'), port = runRaw('portrait'), stg = runRaw('faceStage');
  const bad = new Set(); let seen = 0;
  const look = (f, id, age, who) => {
    seen++;
    const [b, rest] = String(id).split('~'), pal = (rest || '').split('+')[0], m = M[b];
    if ((own[f.id] || []).includes(m && m.of || b)) return;
    if (!/^P_/.test(b) && !wear(f, b)) bad.add(`${f.id} ${who} ${age}: 색을 못 바꾸는 옷 ${id}`);
    else if (!/_x_leader_/.test(b) && !PAL[pal] && !BAND[pal]) bad.add(`${f.id} ${who} ${age}: 세력 색이 없음 ${id}`);
    if (m && age < 10 && m.age >= 10) bad.add(`${f.id} ${who} ${age}: 열 살 아래에게 ${m.age}세 그림 ${id}`);
    if (m && age >= 16 && !/^P_/.test(b) && Math.abs(m.age - age) > 20) bad.add(`${f.id} ${who} ${age}: 그림 나이 ${m.age} ${id}`);
  };
  // 무복을 입을 부류인데 색이 정해지지 않은 세력이 없어야 한다. v2 세계에만 있는 세력도 본다(2026-12-24: 열여섯 곳이 빠져 도사 옷·세가 비단옷이 나왔다)
  const FC = runRaw('FAC_CLS'), v2src = fs.readFileSync(path.join(root, 'v2/data/world.js'), 'utf8'), v2f = [...v2src.matchAll(/\{ id: '(\w+)',(?: hand: '[^']*',)? n: '([^']+)', cat: '([^']*)', t: '([^']*)', rel: '([^']*)', lad: '(\w+)'/g)].map(m => ({ id: m[1], n: m[2], cat: m[3], t: m[4], rel: m[5], lad: m[6] }));
  assert.ok(v2f.length > 10, 'v2 세력 목록을 읽었다: ' + v2f.length);
  assert.deepEqual([...runRaw('FACTIONS'), ...v2f].filter(f => !SP[f.id] && ['sect', 'clan', 'monk', 'med', 'foreign'].includes(FC(f)) && f.id !== 'shaolin').map(f => f.id + ' ' + f.n), [], '색을 정하지 않은 문파');
  for (const id of Object.keys(SP)) {
    const f = runRaw('L').facDef(id); if (!f) { if (!v2f.some(x => x.id === id)) bad.add('없는 세력 ' + id); continue; }
    const lad = LAD[f.lad] || LAD.sect;
    for (const sex of ['m', 'f']) for (const age of [7, 12, 18, 30, 42, 60, 74]) {
      lad.forEach((role, r) => {
        const boss = r >= lad.length - 2;
        if (age < 16 && r > 1 || age < 35 && boss || age >= 55 && r < 1) return;
        look(f, once({ name: '차' + id + role + age, role, sex, age, fid: id, realm: age < 16 ? 0 : 2 }, null), age, role);
      });
      for (const rank of age < 16 ? [0] : [1, lad.length - 1]) {
        const P = { age, sex, member: { fid: id, rank }, realm: 2, flags: {}, arts: [], wealth: 60, origin: { wealth: 1 }, seed: age, traits: [], apt: { 풍모: 50 } }, pid = port(P);
        if (!new RegExp(`^P_[mf]\\d_\\d_${id}$`).test(pid.split('~')[0])) look(f, pid, age, '주인공');
      }
    }
  }
  assert.deepEqual([...bad].slice(0, 20), [], '문파 소속의 옷');
  { const id = once({ name: '무명', role: '사천당가의 고수', sex: 'f', age: 52, realm: 4 }, { age: 30, bonds: [] }); assert.match(id, /^K_sect_\w+~tang/, '소속 칸이 비어도 역할이 세력을 말하면 그 세력 무복: ' + id); }
  // 문파를 옮기면 얼굴은 그대로, 옷 색만 새 문파 색
  const P = { age: 40, sex: 'm', member: { fid: 'huashan', rank: 1 }, realm: 2, flags: {}, arts: [], wealth: 60, origin: { wealth: 1 }, seed: 5, traits: [], apt: { 풍모: 50 } }, a = port(P);
  P.member = { fid: 'kunlun', rank: 1 }; const b = port(P);
  assert.equal(a.split('~')[0], b.split('~')[0], '문파를 옮겨도 같은 얼굴'); assert.match(b, /~kunlun/, '새 문파 색: ' + b);
  console.log(`faction wear checks passed (${seen} looks, ${Object.keys(SP).length} factions)`);
}

// 2026-12-26 검수판 전수 검사에서 되풀이된 결함
{
  const once = runRaw('npcFaceOnce');
  const face = (fid, role, sex, age, i) => once({ name: '검' + i + fid, role, sex, age, fid, realm: age < 16 ? 0 : 2 }, { age: 30, origin: ctx.ORIGINS[0], bonds: [] });
  for (const fid of ['gaibang', 'shaolin', 'jinyiwei']) for (const sex of ['m', 'f']) for (const age of [7, 12]) for (let i = 0; i < 6; i++) {
    const id = face(fid, '어린 제자', sex, age, i);
    assert(fid === 'gaibang' ? /^(A01|A04|A07_n1|A10|Z_civ_(27|33|35|36|38|42|50))(~|$)/.test(id) : /^F_shaolin_0m|~f_(ochre|crimson)/.test(id), `${fid} ${sex} ${age}세 아이 옷: ${id}`);
  }
  for (const sex of ['m', 'f']) for (const age of [20, 40, 60]) for (let i = 0; i < 12; i++) {
    const s = face('shaolin', '속가 제자', sex, age, i);
    assert(!/~jeong|^C23f|^C10f_n8/.test(s), `소림 ${sex} ${age}: ${s}`);
    for (const fid of ['huashan', 'league', 'namgung']) assert(!/~v[123]/.test(face(fid, '제자', sex, age, i)), `${fid} 무복 색을 돌렸다`);
  }
  assert(runRaw('PORTRAIT_META').G19.pal, 'G19는 키 색 옷이라 칠해야 한다');
}
console.log('2026-12-26 audit regressions passed');
// 그림 육백예순 장을 역할과 하나씩 대조해 찾은 어긋남(2026-12-28): 손에 든 것과 옷이 하는 일과 다르면 안 된다
{ const pic = (role, sex, age, i) => String(run(`npcFaceOnce(${JSON.stringify({ name: `맞${i}`, role, sex, age, realm: 0 })}, null)`)).split('~')[0], bad = [];
  const never = [
    [['화산 도사', '무당의 도인', '산중 도인', '도사', '화산파 도사'], 'm', /^(C01_n2|B21|M26)/], // 부적 든 노란 옷 퇴마 술사
    [['이름난 선비', '떠돌이 서생', '관아 서리'], 'm', /^B29_n2/], // 투전패 든 노름꾼
    [['맹인 악사', '맹인 금객', '광대패 꼭두쇠', '장구잡이'], 'f', /^(B18$|B18_n2|G05|G06|G14|G15|G16|G23|G26|G27)/], // 기녀 차림
    [['세가의 공자', '세가 가주', '방계 자제'], 'm', /^C05_s[23]/], // 주판 찬 총관
    [['붙잡힌 포달랍궁 의승'], 'f', /^(C25|C26$|C26m$|C26m_n2)/], [['붙잡힌 포달랍궁 의승'], 'm', /^(C25|C26$|C26m$|C26m_n2)/], // 칼 든 서역 무사
    [['부유한 과부', '귀비'], 'f', /^(A17|A22|A10|A16)/], // 기운 옷과 빨래
    [['맹의 전령', '교주의 사자'], 'f', /^D14_n1/], [['맹의 전령', '백발의 충복'], 'm', /^D14_n5/], [['고을 수령'], 'm', /^(B07|E02)/] ];
  for (const [roles, sex, re] of never) for (const role of roles) for (const age of [17, 24, 32, 41, 50, 62]) for (let i = 0; i < 6; i++) { const id = pic(role, sex, age, i); if (re.test(id)) bad.push(`${role} ${sex}${age}: ${id}`); }
  for (const role of ['화산 도사', '화산의 장로', '무당 장로']) for (const age of [24, 41, 62]) { const id = pic(role, 'm', age, 0); if (!/^K_sect/.test(id)) bad.push(`${role} ${age}: 문파 옷이 아니다 ${id}`); }
  assert.deepEqual([...new Set(bad)], [], '손에 든 것이 하는 일과 다른 그림'); }
// 2026-12-31 이름을 떼고 일반 NPC로 돌린 옛 인물 그림: 이름표에 생몰년이 남지 않고, 그림이 있는 것은 모두 부류가 있다. 혁무진만 주연이라 뺀다
{ const M = runRaw('PORTRAIT_META'); for (const r of JSON.parse(fs.readFileSync(path.join(root, 'art/roster_named.json'), 'utf8'))) { if (r.id === 'M25') continue; assert(!/\d/.test(r.ko), `생몰년이 남은 이름표 ${r.id} ${r.ko}`); if (artOn(r.id)) assert(M[r.id].cls, `아무에게도 안 가는 그림 ${r.id}`); }
  for (const [role, sex, age, id] of [['떠돌이 고승', 'm', 58, 'N06'], ['부적 쓰는 방사', 'm', 50, 'M06'], ['여도사', 'f', 60, 'M08'], ['전대 고수', 'm', 62, 'M13']]) assert(Array.from({ length: 90 }, (_, i) => String(run(`npcFaceOnce(${JSON.stringify({ name: '옛' + i, role, sex, age, realm: 0 })}, null)`)).split('~')[0]).includes(id), `${role}에게 ${id}가 안 간다`); }
// 2026-12-31 두 번째로 살린 그림: 새로 넣은 그림은 저마다 어울리는 사람에게 한 번은 나오고, 하는 일이 드러난 그림은 그 일을 하는 사람에게만 간다.
{ const once = runRaw('npcFaceOnce'), P = { seed: 7, year: 1510, age: 30, bonds: [], v2: {}, origin: ctx.ORIGINS[0] }, seen = new Map();
  const go = (roles, sex, ages, x = {}) => { for (const role of [].concat(roles)) for (const age of [].concat(ages)) for (let i = 0; i < 90; i++) { const id = String(once({ realm: 0, name: '새' + i, role, sex, age, ...x }, P)).split('~')[0]; if (!seen.has(id)) seen.set(id, new Set()); seen.get(id).add(role); } };
  for (const o of [{ wealth: 0 }, { wealth: 1 }, { wealth: 3 }]) { P.origin = { ...ctx.ORIGINS[0], ...o }; for (const [sex, ages] of [['m', [6, 8, 10, 11, 13, 14, 15, 17, 20, 24, 34]], ['f', [6, 8, 10, 14, 15, 18, 20, 36, 80]]]) go(['동무', '마을 사람', '부잣집 아이', '소작 집 아이', '하인', '세도가 자제', '굶주린 아이'], sex, ages); }
  go(['기녀', '비파 뜯는 예인'], 'f', [18, 30, 37]); go('루주', 'f', [33, 38]); go(['가난한 집 아이', '거지 아이', '가난한 나무꾼 아이', '가난한 소년'], 'm', [11, 13, 14, 16, 24]); go('상단 주인', 'f', 54); go('어린 비구니', 'f', 13); go(['떠돌이', '길손'], 'm', 34); go(['장군', '토벌 장수'], 'm', 42); go('떠돌이', 'm', [24, 34]); go('촌장', 'm', 72); go(['상인', '전당포 주인', '상단 총관'], 'm', 47); go(['상인', '상단 총관'], 'f', 55); go('도공', 'm', 24); go('부적 쓰는 방사', 'm', 48); go('탁발 도는 고승', 'm', 55); go('무승', 'm', 36);
  go('객잔 주모', 'f', 35); go('어부', 'm', 44); go('고을 지부', 'm', 40); go('포두', 'f', 33); go(['장군', '군관'], 'm', [40, 44, 58]); go('의원', 'm', 28); go('무관 제자', 'f', 17, { realm: 1 }); go('표사', 'm', 30, { realm: 1 }); go('거지 소녀', 'f', 14); go('흑도 무사', 'm', [27, 38], { realm: 2 }); go('살수', 'm', [19, 32], { realm: 2 }); go('살수', 'f', 26, { realm: 2 });
  go('금의위 교위', 'f', 30, { fid: 'jinyiwei', realm: 2 }); go(['산적', '부채주'], 'm', [30, 42], { fid: 'nokrim', realm: 2 }); go('교도', 'm', [23, 27], { fid: 'demon', realm: 2 }); go('교도', 'f', 23, { fid: 'demon', realm: 2 }); go('개방 제자', 'f', 32, { fid: 'gaibang', realm: 2 }); go('개방 장로', 'm', 74, { fid: 'gaibang', realm: 4 }); go('소매치기', 'f', 21);
  for (const fid of ['wudang', 'luofu', 'namgung', 'league']) { go(['삼대제자', '이대제자'], 'm', [18, 21, 26], { fid, realm: 2 }); go(['삼대제자', '이대제자'], 'f', [17, 26], { fid, realm: 2 }); go('일대제자', 'm', 34, { fid, realm: 3 }); go('일대제자', 'f', 34, { fid, realm: 3 }); go('장로', 'm', [57, 68], { fid, realm: 4 }); go('태상장로', 'm', 80, { fid, realm: 5 }); go('태상장로', 'f', 77, { fid, realm: 5 }); }
  go('제자', 'f', 13, { fid: 'emei', realm: 1 });
  const all = [...fs.readFileSync(path.join(root, 'tools/assets/import_revived_1231b.py'), 'utf8').matchAll(/^ {4}\d+: \('([ZK]\w+)'/gm)].map(m => m[1]);
  assert.deepEqual(all.filter(k => !seen.has(k)), [], '두 번째로 살린 그림이 한 번도 안 나온다');
  for (const [k, re] of [['Z_shady_8', /루주/], ['Z_artist_9', /기녀/], ['Z_black_20', /산적|부채주|흑도/], ['Z_black_23', /산적|부채주|흑도/], ['Z_gov_24', /금의위/], ['Z_civ_33', /거지|개방/]]) assert([...seen.get(k)].every(r => re.test(r)), `${k}: ${[...seen.get(k)]}`); }
// 2026-12-31 버린 그림에서 살린 그림과 생김새 등급: 고운 얼굴은 생김새가 그만한 사람에게만, 일이 드러난 그림은 그 일을 하는 사람에게만
{ const once = runRaw('npcFaceOnce'), of = runRaw('LIFE').LK.of, P = { seed: 7, year: 1510, age: 30, bonds: [], v2: {}, origin: ctx.ORIGINS[0] }, bad = [];
  const pic = n => String(once({ realm: 0, ...n }, P)).split('~')[0], seen = new Set();
  const go = (role, sex, age, x = {}) => { for (let i = 0; i < 150; i++) { const n = { name: '살' + i, role, sex, age, ...x }, id = pic(n); seen.add(id); if (/^Z_civ_2[12]$/.test(id) && of(P, n) < 86 || /^Z_civ_(19|20)$/.test(id) && of(P, n) < 72) bad.push(`${role}: 고운 얼굴 ${id}, 생김새 ${of(P, n)}`); if (/^(Z_artist|Z_court|Z_geo_1|Z_foreign_1|Z_tang_1|Z_civ_27)/.test(id) && !/기녀|귀비|무녀|궁주|어린 제자|거지/.test(role)) bad.push(`${role}: ${id}`); } };
  go('이웃 처녀', 'f', 20); go('마을 아낙', 'f', 27); go('세가의 규수', 'f', 22); go('부잣집 아가씨', 'f', 23); go('기녀', 'f', 18); go('기녀', 'f', 24); { const c = {}; for (let i = 0; i < 200; i++) { const k = pic({ name: '기' + i, role: '기녀', sex: 'f', age: 24 }); c[k] = (c[k] || 0) + 1; } assert(Math.max(...Object.values(c)) < 60, '기녀가 한 얼굴로 몰린다 ' + JSON.stringify(c)); } go('무녀', 'f', 28); go('거지 아이', 'm', 8); go('마을 노인', 'm', 80); go('은거 고수', 'm', 80, { realm: 5 }); go('여협', 'f', 24, { realm: 2 });
  go('어린 제자', 'f', 7, { fid: 'tang' }); go('궁주', 'f', 50, { fid: 'bingung', realm: 6 }); go('마을 노파', 'f', 75); go('이웃 할머니', 'f', 72); go('숙수', 'f', 64); go('어촌 여인', 'f', 26); go('동네 골목대장', 'm', 14); go('부잣집 아이', 'f', 7); go('귀비', 'f', 25); go('대장장이', 'm', 66); go('기루 주인', 'f', 38);
  assert.deepEqual([...new Set(bad)], [], '살린 그림이 맞지 않는 사람에게 갔다');
  const want = [...[1, 2, 3, 4, 5, 6].map(i => 'Z_artist_' + i), 'Z_court_1', 'Z_geo_1', 'Z_inn_3', 'Z_fish_4', 'Z_foreign_1', ...[19, 20, 21, 22, 23, 24, 25, 26, 27].map(i => 'Z_civ_' + i), 'Z_shady_7', 'Z_tang_1', 'G08', 'B09_s4'];
  assert.deepEqual(want.filter(k => !seen.has(k)), [], '살린 그림이 한 번도 안 나온다'); }
