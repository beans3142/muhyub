// 성격마다 다른 장면(data/act_tone.js) 검사. node tools/checks/check_tone.cjs [장면 id]
// 여섯 결 × 말씨 셋 × 모든 선택지(됨·안 됨)를 돌려 빈칸·숫자·선택지 수를 보고, 결마다 어느 갈래가 가장 잘 오는지 적는다
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global; const read = f => fs.readFileSync(path.join(root, f), 'utf8');
for (const m of read('v2/index.html').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(read(m[1]), { filename: m[1] });
LIFE.door = () => true; /* 산문 안팎은 여기서 재지 않는다 */ LIFE.init(); LIFE.DIR.enter = () => ({ ok: true, free: true, tier: 4 }); // 이야기 감독의 한 해 예산은 여기서 재지 않는다
const show = process.argv[2], bad = new Set(), I = LIFE._in, plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/\u2060/g, '');
const P = V2.create({ seed: 4000, start: V2.START_IDS[0] }); P.auto = true;
{ const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && P.alive && P.age < 24 && k++ < 9000) { const o = r.value && r.value.options; r = g.next(o ? LIFE.autoPick(P, o, P.R) : null); } }
P.auto = false; P.wealth = 500; P.hurt = 0;
const TEMP = { 밝음: '짓궂다', 거침: '고집이 세다', 무뚝뚝: '무뚝뚝하다', 차가움: '차갑다', 여림: '수줍음이 많다', 욕심: '욕심이 많다' };
const IDS = ['love_road', 'love_moon', 'love_near', 'love_row', 'love_token', 'home_row', 'bd_debt', 'bd_hurt', 'bd_credit', 'bd_seat', 'bd_drink', 'bd_ill', 'px_grudge', 'vow_cold'], rel0 = LIFE.SP.rel, me0 = LIFE.SP.relMe, check0 = I.check; let force = true, total = 0;
I.check = function () { return Object.assign({}, check0.apply(this, arguments), { ok: force, stage: force ? '성공' : '실패' }); };
I.fightAsk = function* () { return { win: force }; }; // 싸움은 이기고 진 뒤의 글만 본다
const MASTER = ['bd_drink', 'bd_ill'], relOf = id => id === 'home_row' || id === 'vow_cold' ? '배우자' : id === 'px_grudge' ? '고향 사람' : MASTER.includes(id) ? '스승' : id.startsWith('bd_') ? '벗' : '정인';
const text = (at, s) => { if (/\{|\}|undefined|NaN|\[object|\|/.test(s)) bad.add(`${at}: 빈칸 ${s.slice(0, 90)}`); if (/\d/.test(s)) bad.add(`${at}: 숫자 ${s.slice(0, 70)}`); };
const seen = new Set(), noop = new Proxy({}, { get: () => function* () {} });
for (const id of IDS) for (const [tn, temper] of Object.entries(TEMP)) { const n = I.makeNpc(P, relOf(id), [0, 0], { martial: true }); Object.assign(n, { temper, persona: '', rels: [relOf(id)], age: MASTER.includes(id) ? 62 : 24, bond: 60 }); const wt = [];
  for (const h of ACTS[id].happen) for (const reg of ['hae', 'hao', 'haeyo']) { LIFE.SP.rel = (...a) => Object.assign({}, rel0(...a), { reg }); LIFE.SP.relMe = (...a) => Object.assign({}, me0(...a), { reg });
    const arg = { n, go: noop, can: true, cost: 2, monk: false, warm: () => force, label: { line: '벗으로 지낸 지 오래되었다.', yrs: '두 해' }, k: 'rooms', who: '예전 그 동네 아이', was: '동네 아이', why: '장마 때 외면한 일', ago: '몇 해 전', years: 4, master: MASTER.includes(id), cost2: 3, doc: true, job: '이웃 고을에 서찰을 전하러 갔다', pay: () => {} };
    const c = ACTS[id].ctx(P, { arg }); c.P = P; c.me = LIFE.ACT.me(P); c.lastOf = () => null; const w = h.w(c); if (reg === 'hae') wt.push([h.id, +w.toFixed(1)]); if (!(w > 0)) continue;
    let nOpt = 1; for (let pick = 0; pick < nOpt; pick++) for (force of [true, false]) { P.actMem = {}; P._actForce = h.id; const at = `${id}/${h.id}#${pick}${force ? 'o' : 'x'}${reg}`, b0 = n.bond, w0 = P.wealth; total++; seen.add(`${id}/${h.id}`);
      try { const g = LIFE.ACT.run(P, { id, n: h.title, arg }, P.month || 1); let r = g.next(), k = 0; if (r.done) bad.add(`${at}: 고를 것이 없다`);
        while (!r.done && k++ < 9) { const v = r.value, os = v.options.map(o => plain(o[0])); [v.ask, v.text, v.gist, ...os].forEach(s => text(at, plain(s))); nOpt = os.length; if (os.length > (LIFE.POOL ? LIFE.POOL.MAX : 4) || (k === 1 && os.length < 2)) bad.add(`${at}: 선택지 ${os.length}`);
          if (show === id && reg === 'hae' && force && !pick && w >= 1) console.log(`\n■ [${tn}] ${h.id}\n  ${plain(v.text)}\n${os.map(o => '   · ' + o).join('\n')}`); r = g.next(Math.min(pick, os.length - 1)); }
        const ls = P.log.flatMap(l => l.lines || []).slice(-3).map(l => plain(l.t)).filter(s => !/^(▸|고를)/.test(s)); ls.forEach(s => text(at, s)); if (show === id && reg === 'hae' && w >= 1) console.log(`   ${pick}${force ? '○' : '×'} ${ls.slice(-1)}`);
      } catch (e) { bad.add(`${at}: ${e.stack.split('\n').slice(0, 3).join(' ')}`); } n.bond = b0; P.wealth = w0; } }
  if (!show) console.log(id, tn, wt.filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join(' · ')); }
console.log(`성격 장면 ${seen.size}편, ${total}번 돌림, 걸린 것 ${bad.size}`); for (const b of [...bad].slice(0, 30)) console.log(' ', b); process.exitCode = bad.size ? 1 : 0;
