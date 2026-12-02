const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
const ctx = vm.createContext({ console, Set, localStorage: { getItem: () => null }, document: {} });
ctx.window = ctx;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [, file] of html.matchAll(/<script src="([^"?]+)/g)) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename: file });
const run = s => vm.runInContext(s, ctx);
const young = `{ age:16, sex:'m', member:{fid:'yaowang',rank:0}, realm:1, flags:{}, arts:[], wealth:60, origin:{wealth:1}, seed:42, traits:[] }`;
assert.match(run(`portrait(${young})`), /^A1[34](?:_\d)?$/, '16세 약왕곡 입문제자는 55세 의원 대신 청년 평민 초상');
assert.match(run(`portrait(Object.assign(${young}, {_face:{key:'2|0',id:'B27'}}))`), /^A1[34](?:_\d)?$/, '이전 저장 캐시의 노년 초상도 교정');
assert.equal(run(`npcFace0({name:'어머니',role:'어머니',family:true,martial:false,realm:2,age:43,sex:'f'}, {origin:{wealth:1},age:16})`), 'A23', '중년 일반집안 어머니는 중년 평민 여성');
// 실제 로스터 프롬프트와 선택된 초상을 교차 검증한다.
const meta = new Map();
for (const file of fs.readdirSync(path.join(root, 'art')).filter(f => /^roster.*\.json$/.test(f))) {
  for (const row of JSON.parse(fs.readFileSync(path.join(root, 'art', file), 'utf8'))) {
    const age = row.age ?? Number((row.prompt.split('Character')[1] || '').match(/\b(\d{1,3})(?:\s+years old)?(?=\s*:|\s+but)/)?.[1]);
    if (Number.isFinite(age) && age > 0) meta.set(row.id, {age, sex:row.sex === 'female' ? 'f' : 'm'});
  }
}
const stage = a => a < 10 ? 0 : a < 16 ? 1 : a < 35 ? 2 : a < 55 ? 3 : 4;
for (const sex of ['m','f']) for (const age of [6,12,16,25,35,45,55,70]) {
  for (const fid of [null,'yaowang','shaolin','wudang','gaibang']) for (const wealth of [0,60,1500]) {
    const p = {age, sex, member:fid ? {fid,rank:0} : null, realm:2, flags:{}, arts:[], wealth, origin:{wealth:wealth === 0 ? 0 : wealth === 60 ? 1 : 3},seed:43,traits:[]};
    ctx.testP = p;
    const id = run('portrait(testP)'), m = meta.get(id.split('~')[0]);
    assert(m, `${id} 메타데이터 필요`);
    assert.equal(m.sex, sex, `${id} 성별`);
    assert.equal(stage(m.age), stage(age), `${age}세에게 ${id} (${m.age}세)`);
    assert(run(`hasArt(${JSON.stringify(id)})`), `${id} 파일 존재`);
    assert(fs.existsSync(path.join(root, 'art', 'chars', id.split('~')[0] + '.png')), `${id} 그림 파일`);
  }
}
// 주인공 전용 초상: 풍모 단계·소속에 맞는 옷, 그림이 없는 처지는 NPC 규칙
const pc = (o) => { ctx.testP = Object.assign({ age: 22, sex: 'm', member: null, realm: 1, flags: {}, arts: [], wealth: 60, origin: { wealth: 1 }, seed: 7, traits: [], apt: { 풍모: 50 } }, o); return run('portrait(testP)'); };
assert.equal(pc({}), 'P_m2_2_civ', '22세 평범한 남자 평민');
assert.equal(pc({ sex: 'f', apt: { 풍모: 80 } }), 'P_f3_2_civ', '풍모 80 여자는 상');
assert.equal(pc({ apt: { 풍모: 30 } }), 'P_m1_2_civ', '풍모 30은 하');
assert.equal(pc({ member: { fid: 'huashan', rank: 0 } }), 'P_m2_2_sect~huashan', '화산 제자는 문파 무복에 화산 색');
assert.equal(pc({ member: { fid: 'jianke', rank: 0 } }), 'P_m2_2_sect', '색이 정해지지 않은 문파는 키 색 무복');
assert.equal(pc({ sex: 'f', apt: { 풍모: 80 }, member: { fid: 'namgung', rank: 0 } }), 'P_f3_2_namgung', '남궁세가는 전용 옷');
for (const [o, why] of [[{ member: { fid: 'shaolin', rank: 0 } }, '소림 승려'], [{ age: 40 }, '그림 없는 나이'], [{ career: 'merchant' }, '생업'], [{ wealth: 1500, origin: { wealth: 3 } }, '부자 옷'], [{ age: 12 }, '어린 시절']])
  assert(!pc(o).startsWith('P_'), `${why}는 NPC 규칙으로`);
// 같은 단계 안에서 소속이 바뀌면 옷만 갈아입는다
ctx.testP = Object.assign({ age: 22, sex: 'm', member: null, realm: 1, flags: {}, arts: [], wealth: 60, origin: { wealth: 1 }, seed: 7, traits: [], apt: { 풍모: 50 } });
assert.equal(run('portrait(testP)'), 'P_m2_2_civ');
run("testP.member = {fid:'wudang', rank:0}");
assert.equal(run('portrait(testP)'), 'P_m2_2_sect~wudang', '입문하면 무복으로');
console.log('portrait checks passed (240 age/sex/faction/wealth assignments + regressions)');
