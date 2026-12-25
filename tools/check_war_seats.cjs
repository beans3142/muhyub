// 대전(1512~1517)이 모든 자리에 닿는지 본다. 자리마다 세상을 그해로 돌려 놓고 어느 장면이 열릴 수 있는지 센다(확률은 1로 친다). 생을 끝까지 굴리지 않아 빠르다.
// 실행: node tools/check_war_seats.cjs [--table]   --table이면 자리 × 장면 × 여는 해 표를 찍는다
// 기준: 자리마다 고를 것이 있는 대전 장면이 셋 이상. 새 장면(v2/data/arcs_war.js)의 짜임(선택지 둘~넷, 화면 글에 숫자 없음, 돌아오는 장면의 앞 장면이 있음)도 함께 본다.
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const TABLE = process.argv.includes('--table'), BIG = V2_WORLD.BIG, bad = [];
// [이름, 시작점, 사는 고을, 소속, 자리, 생업, 경지]
const SEATS = [
  ['섬서 농사꾼', 'jeong', 'changan', null, 0, 'farm', 0], ['하남 장사꾼', 'il', 'luoyang', null, 0, 'merchant', 0], ['하남 광대', 'il', 'kaifeng', null, 0, 'troupe', 0], ['산서 대장장이', 'il', 'taiyuan', null, 0, 'smith', 0],
  ['호북 의원', 'il', 'xiangyang', null, 0, 'doctor', 0], ['사천 약초꾼', 'tang', 'chengdu', null, 0, 'herb', 0], ['사천 어부(당가 방계)', 'tang', 'chengdu', null, 0, 'fisher', 1], ['강남 직조공', 'il_s', 'suzhou', null, 0, 'craft', 0], ['강남 사공', 'river', 'poyang', null, 0, 'fisher', 0],
  ['안휘 도둑', 'namgung', 'hefei', null, 0, 'thief', 1], ['호남 낭인', 'sa', 'changsha', null, 0, null, 2], ['하남 낭인', 'il', 'luoyang', null, 0, null, 3], ['복건 어부', 'il_s', 'quanzhou', null, 0, 'fisher', 0], ['광동 숙수', 'il_s', 'guangzhou', null, 0, 'cook', 0], ['운남 농사꾼', 'tang', 'dali', null, 0, 'farm', 0],
  ['산동 농사꾼', 'il', 'jinan', null, 0, 'farm', 0], ['요동 사냥꾼', 'guan', 'liaodong', null, 0, 'hunter', 0], ['북경 군호의 자식', 'guan', 'beijing', null, 0, null, 1], ['감숙 농사꾼', 'jeong', 'lanzhou', null, 0, 'farm', 0], ['강북 학자', 'il_s', 'yangzhou', null, 0, 'scholar', 0],
  ['화산 제자', 'jeong', 'huashan', 'huashan', 1, null, 2], ['소림 제자', 'shaolin', 'songshan', 'shaolin', 1, null, 2], ['아미 제자', 'tang', 'emei', 'emei', 1, null, 2], ['개방 거지', 'il', 'luoyang', 'gaibang', 1, null, 2], ['남궁 방계', 'namgung', 'hefei', 'namgung', 1, null, 2], ['당가 방계', 'tang', 'chengdu', 'tang', 1, null, 2],
  ['흑수방 행동대원', 'sa', 'wuchang', 'heishui', 1, null, 2], ['녹림 졸개', 'nokrim', 'taihang', 'nokrim', 1, null, 1], ['수로채 졸개', 'river', 'poyang', 'river', 1, null, 1], ['하오문 사람', 'il', 'luoyang', 'haomun', 1, null, 1], ['표사', 'il', 'kaifeng', 'escortunion', 1, null, 2], ['상단 사람', 'il_s', 'yangzhou', 'merchants', 1, null, 0],
  ['천산 교도', 'ma', 'tianshan', 'demon', 1, null, 2], ['교도 마을 사람', 'ma', 'tianshan', null, 0, 'farm', 0], ['빙궁 제자', 'bingung', 'beihai', 'bingung', 1, null, 2], ['얼음 마을 사람', 'bingung', 'beihai', null, 0, 'fisher', 0], ['금의위', 'guan', 'beijing', 'jinyiwei', 1, null, 2],
];
function open(seat, y) { // 그해에 새로 열릴 수 있는 장면 id
  const [, start, place, fid, rank, job, realm] = seat, P = seat.P;
  P.year = y; P.age = y - 1490; P.place = place; P.region = PLACES2[place].r; P.member = fid ? { fid, rank, kind: '문도', since: 1500 } : null; P.career = job; P.realm = realm; P.flags = {}; P.chain = null; P.jail = null; P.captivity = null; P.R = () => 0;
  const X = P.world.v2; X.fired = BIG.filter(b => b.y <= y && !/_alt$/.test(b.id)).map(b => ({ id: b.id, y: b.y, s: b.s })); X.firedSet = Object.fromEntries(X.fired.map(f => [f.id, f.y]));
  const got = []; for (const a of V2.ARCS) { P.v2.arc = Object.assign({}, seat.done); P.v2.queue = []; if (V2.arcEligible(P, X, a)) got.push(a.id); }
  return got;
}
const rows = [];
for (const s of SEATS) { s.P = V2.create({ seed: 7, start: s[1] }); if (!s.P.world) s.P.world = {}; if (!s.P.world.v2) s.P.world.v2 = { people: {}, fired: [], firedSet: {}, skipped: {}, broken: [] }; s.P.v2.went = {}; s.done = {}; const by = {};
  for (let y = 1502; y <= 1524; y++) { s.P.v2.af = Object.fromEntries(V2.ARCS.filter(a => a.sub !== '회수').flatMap(a => (by[a.id] != null ? [[a.id, y], ...[].concat(((a.opts || [])[0] || {}).fx?.flag || []).map(k => [k, y])] : []))); for (const id of open(s, y)) if (by[id] == null) { by[id] = y; } }
  const ask = Object.entries(by).filter(([id]) => (V2.ARC_BY_ID[id].opts || []).length), pre = ask.filter(([, y]) => y < 1512), war = ask.filter(([, y]) => y >= 1512 && y <= 1517), post = ask.filter(([, y]) => y > 1517);
  rows.push([s[0], pre, war, post]); if (war.length < 3) bad.push(`${s[0]}: 대전 장면 ${war.length}`); }
// 새 장면의 짜임
const NEW = V2.ARCS.filter(a => /^(pre|war)_/.test(a.id) && a.id !== 'war_orphan'), str = f => typeof f === 'function' ? String(f) : JSON.stringify(f || ''), ids = new Set();
for (const a of NEW) { if (ids.has(a.id)) bad.push('겹친 id ' + a.id); ids.add(a.id); const n = (a.opts || []).length; if (n < 2 || (!a.opts.some(o => o.if) && n > 4)) bad.push(`${a.id}: 선택지 ${n}`); if (!a.spot) bad.push(`${a.id}: 자리 없음`);
  const flags = new Set(V2.ARCS.flatMap(x => [x.id, ...(x.opts || []).flatMap(o => [o.fx, o.won, o.lost].filter(Boolean).flatMap(z => [].concat(z.flag || [])))])); for (const k of a.need || []) if (!flags.has(k.replace(/^!/, ''))) bad.push(`${a.id}: 남기는 장면이 없는 표시 ${k}`);
  for (const v of [a.title, a.lead, a.text, ...a.opts.flatMap(o => [o.t, o.h, o.out, o.wonT, o.lostT, o.mem])]) { const lit = typeof v === 'function' ? (str(v).match(/['`][^'`]*['`]/g) || []).filter(x => /[가-힣]/.test(x)).join(' ').replace(/\$\{[^}]*\}/g, '') : str(v); if (/\d/.test(lit)) bad.push(`${a.id}: 숫자 ${lit.match(/.{0,12}\d.{0,8}/)[0]}`); }
  for (const o of a.opts) if (!o.mem) bad.push(`${a.id}: mem 없음 ${o.t}`); }
if (TABLE) for (const [n, pre, war, post] of rows) { const f = l => l.map(([id, y]) => `${id}(${y})`).join(', ') || '-'; console.log(`${n}\n  전야 ${f(pre)}\n  대전 ${f(war)}\n  전후 ${f(post)}`); }
console.log(`자리 ${rows.length}, 대전 장면 가장 적은 자리 ${Math.min(...rows.map(r => r[2].length))}, 새 장면 ${NEW.length}(전야 ${NEW.filter(a => /^pre/.test(a.id)).length}, 전후에 돌아오는 것 ${NEW.filter(a => (a.need || []).length).length})`);
for (const b of bad) console.log('실패 ' + b); console.log(bad.length ? `실패 ${bad.length}` : '통과'); process.exit(bad.length ? 1 : 0);
