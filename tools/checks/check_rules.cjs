// 제작 규칙(docs/rules/) 가운데 기계로 볼 수 있는 것을 본다.
//   node tools/checks/check_rules.cjs              특성(규칙 도입 전 목록과 견주어 새 위반만 실패) + 생 네 번의 물음
//   node tools/checks/check_rules.cjs --lives 0    특성만
//   node tools/checks/check_rules.cjs --lives 3 --from 40   다른 씨앗(나누어 함께 돌릴 때)
//   node tools/checks/check_rules.cjs --save       지금 특성 위반을 기준으로 다시 적는다(고친 뒤 줄일 때만)
// 물음 쪽은 뜬 화면만 센다. 0이라고 규칙을 다 지킨 것은 아니다. 용건·성격·까닭은 사람이 읽어야 안다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global;
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
for (const f of [...read('v2/index.html').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => /^(data|engine|v2\/data|v2\/engine)\//.test(f))) vm.runInThisContext(read(f), { filename: f });
LIFE.init();
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : +process.argv[i + 1]; };
const LIVES = arg('--lives', 4), FROM = arg('--from', 0), BASE = path.join(__dirname, 'rules-baseline.json');
let fail = 0;

// ---------- 특성: T2 복제, T3 뭉뚱그림, T4 너무 작은 효과 ----------
const all = Object.values(TRAITS_ALL_BY_N), sorted = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sorted(o[k])])) : o;
const same = {}; for (const t of all) { const k = JSON.stringify(sorted(t.fx || {})); if (k !== '{}') (same[k] = same[k] || []).push(t.n); }
const nums = (o, p, f) => { if (typeof o === 'number') f(p, o); else if (o && typeof o === 'object') for (const k in o) nums(o[k], p.concat(k), f); };
const tiny = t => { let any = false, big = false; nums(t.fx || {}, [], (p, v) => { any = true; const mul = p[p.length - 1] === 'mul' || p[0] === 'mult' || p[0] === 'mul'; if (mul ? Math.abs(v - 1) > 0.051 : ['check', 'bd', 'add', 'stat'].includes(p[0]) ? Math.abs(v) > 5 : true) big = true; }); return any && !big && !(t.fx || {}).event; };
const wide = t => !['극품', '천품'].includes(t.tier) && /"모두"|"모든 판정"/.test(JSON.stringify(t.fx || {}));
const now = { T2: Object.values(same).filter(l => l.length > 1 && l.join() !== '의리의 사나이,의리의 여걸' /* 같은 특성의 남녀 이름 */).flat().sort(), T3: all.filter(wide).map(t => t.n).sort(), T4: all.filter(tiny).map(t => t.n).sort() };
if (process.argv.includes('--save')) fs.writeFileSync(BASE, JSON.stringify(now, null, 1) + '\n');
const old = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : { T2: [], T3: [], T4: [] };
console.log(`특성 ${all.length}개`);
for (const [k, n] of [['T2', '효과가 똑같은 특성'], ['T3', '극품이 아닌데 모두에 거는 특성'], ['T4', '너무 작은 효과뿐인 특성']]) {
  const add = now[k].filter(x => !old[k].includes(x)); fail += add.length;
  console.log(`  ${k} ${n}: ${now[k].length} (기준 ${old[k].length})${add.length ? ' 새로 생김: ' + add.join(', ') : ''}`);
}

// ---------- 뜬 물음: I1 통성명, O1 선택지, C8 숫자, F1 살수의 말 ----------
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/\u2060/g, ''), label = o => plain(Array.isArray(o) ? o[0] : o && (o.t || o.n) || o);
const VAGUE = /^(받아들인다|거절한다|사양한다|그냥 둔다|그만둔다|따른다|돕는다|무시한다|지나친다|응한다|수락한다)$/;
const R = { I1: {}, I1p: {}, O1: {}, O1n: {}, C8: {}, F1: {} }, ex = {}; let asks = 0, first = 0;
const hit = (k, q, s) => { R[k][plain(q.ask)] = (R[k][plain(q.ask)] || 0) + 1; ex[k + plain(q.ask)] = ex[k + plain(q.ask)] || s; };
// 이름을 알려 주는 글: 말 안에 나오거나, 알아보거나, 적혀 있거나, 소개받은 것
const TOLD = nm => new RegExp(`"[^"]*${nm}[^"]*"|${nm}(이?라[고는]|이?란 |이?라 (했|하|불)|이?래)|(이름은|이름이) ${nm}|「[^」]*」 ${nm}`);
for (let s = FROM; s < FROM + LIVES; s++) {
  const P = V2.create({ seed: 7100 + s * 37, start: V2.START_IDS[s % V2.START_IDS.length] }), g = LIFE.run(P), seen = new Set(); let r = g.next(), k = 0;
  while (!r.done && P.alive && P.age < 45 && k++ < 6000) {
    const q = r.value, o = q && q.options;
    if (q && q.ask && o) {
      asks++; const t = plain(q.text), ls = o.map(label);
      if (o.length > 4 && !/^(이번 달 할 일|앞으로 몇 해|올해|가게|장터|약방|대장간)/.test(plain(q.ask))) hit('O1n', q, ls.length + '개');
      const v = ls.filter(x => VAGUE.test(x)); if (v.length) hit('O1', q, v.join(' / '));
      if (/\d/.test((t + ' ' + ls.join(' ')).replace(/\d+성|\d+년 만/g, ''))) hit('C8', q, (t + ls.join(' ')).match(/.{0,14}\d.{0,14}/)[0]);
      for (const n of new Set([q.who, q.npc, ...(q.people || [])])) {
        if (!n || !n.name || seen.has(n.name)) continue; seen.add(n.name);
        if (P.member && n.fid === P.member.fid || P.log.some(c => c.lines.some(l => plain(l.t).includes(n.name)))) continue; // 한솥밥 먹는 사람, 앞서 이름이 나온 사람
        if (/옆집|이웃|동무|동료|한방|마을|골목대장|우물지기|우리 /.test(n.role || '')) continue; // 한동네·한방 사람은 아는 얼굴이다(I1)
        const nm = n.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), i = t.search(new RegExp(nm)); if (i < 0) continue;
        first++; if (!(n.known || TOLD(nm).test(t) || LIFE.KN && LIFE.KN.isKnown(P, n))) hit(n === (q.who || q.npc) ? 'I1' : 'I1p', q, t.slice(Math.max(0, i - 20), i + 30));
      }
      if (q.who && /살수|자객/.test(q.who.role || '') && /"[^"]+"/.test(t)) hit('F1', q, (t.match(/"[^"]+"/) || [''])[0].slice(0, 50));
    }
    r = g.next(o ? Math.floor(P.R() * o.length) : q && q.input ? '이름' : null);
  }
}
if (LIVES) {
  const sum = x => Object.values(x).reduce((a, b) => a + b, 0);
  console.log(`물음 ${asks}개(${LIVES}생, 마흔다섯까지, 아무거나 고름)`);
  for (const [k, n] of [['I1', `밝히지 않은 이름이 먼저 나온다(이름이 나온 첫 만남 ${first}번 가운데)`], ['I1p', '곁에 선 사람의 이름이 소개 없이 나온다'], ['O1n', '선택지가 넷을 넘는다'], ['O1', '행동이 안 보이는 선택지'], ['C8', '숫자'], ['F1', '살수가 말을 한다']]) {
    console.log(`  ${k} ${n}: ${sum(R[k])}`);
    for (const [a, c] of Object.entries(R[k]).sort((x, y) => y[1] - x[1]).slice(0, arg('--show', 5))) console.log(`      ${c} ${a} — ${ex[k + a]}`);
  }
}
process.exitCode = fail ? 1 : 0;
