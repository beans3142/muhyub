// 인연이 먼저 찾아오는 자리(data/act_come.js) 검사. node tools/checks/check_come.cjs [all이면 글까지]
// 모든 갈래의 모든 길을 됨·안 됨, 세 말씨로 끝까지 가 보고 빈칸·숫자·선택지 수를 본다
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..'); global.window = global;
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
for (const m of read('v2/index.html').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(read(m[1]), { filename: m[1] });
LIFE.init(); LIFE.DIR.enter = () => ({ ok: true, free: true, tier: 4 }); LIFE.DIR.fresh = () => true; LIFE.door = () => true;
const I = LIFE._in, bad = new Set(), show = process.argv[2] === 'all'; let P, total = 0, force = true;
for (let seed = 4001; seed < 4040; seed++) { P = V2.create({ seed, start: V2.START_IDS[0] }); P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && P.alive && P.age < 24 && k++ < 9000) { const o = r.value && r.value.options; r = g.next(o ? LIFE.autoPick(P, o, P.R) : 0); } if (P.alive && P.age >= 24) break; }
P.auto = false; P.wealth = 500; P.fame = 999;
const rel0 = LIFE.SP.rel, ck = I.check; I.check = (...a) => { const r = ck(...a); r.stage = force ? '성공' : '실패'; r.ok = force; return r; };
const text = (at, s) => { s = String(s || '').replace(/<[^>]+>/g, ''); if (/[{}|]|undefined|NaN|\[object/.test(s)) bad.add(`${at}: 빈칸 ${s.slice(0, 90)}`); if (/\d/.test(s)) bad.add(`${at}: 숫자 ${s.slice(0, 90)}`); };
for (const id of Object.keys(ACTS).filter(k => /^come_/.test(k))) for (const h of ACTS[id].happen) for (const reg of ['hao', 'hae', 'hapsyo']) for (const good of [true, false]) for (let pick = 0, max = 1; pick < max; pick++) {
  force = good; P.actMem = {}; P._actForce = h.id; P.hurt = 0; const n = I.makeNpc(P, '벗', [1, 1], { martial: true }); n.age = h.id === 'write' ? 66 : 20; n.bond = 60; LIFE.SP.rel = (...a) => Object.assign({}, rel0(...a), { reg });
  const w = h.w; h.w = () => 1; const at = `${id}/${h.id}/${reg}/${pick}`, from = P.log.flatMap(l => l.lines || []).length, g = LIFE.ACT.run(P, { id, n: '검사', arg: { n, master: id === 'come_master', cost: 2, up: () => '일류' } }, 3); let r;
  try { r = g.next(); if (r.done) { bad.add(`${at}: 뜨지 않았다`); break; } const q = r.value; max = q.options.length; if (max > 6 || max < 2) bad.add(`${at}: 선택지 ${max}`); text(at, q.head); text(at, q.gist); text(at, q.text); q.options.forEach(o => text(at, o[0])); let k = 0; r = g.next(pick); while (!r.done && k++ < 20) r = g.next(0); total++;
    const lines = P.log.flatMap(l => l.lines || []).slice(from).map(l => l.t); lines.forEach(t => text(at, t)); if (show && reg === 'hae' && good) console.log(`[${at}] ${lines.join('\n   ').replace(/\u2060/g, '')}\n`);
  } catch (e) { bad.add(`${at}: 멈춤 ${e.stack.split('\n').slice(0, 2).join(' ')}`); } h.w = w; }
console.log(`${total}판`); [...bad].slice(0, 40).forEach(b => console.log('  ' + b)); console.log(bad.size ? `틀린 것 ${bad.size}` : '검사 통과'); process.exit(bad.size ? 1 : 0);
